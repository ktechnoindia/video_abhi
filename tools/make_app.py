"""Build "Lyric Video Studio.app" - the Studio as a Mac app you click.

The app is a small launcher: it starts the Studio in the background (no
Terminal window) and opens it in the browser, or simply brings the page
back up if the Studio is already running. Close it with the
"Close Studio" button in the page.

Run with:   ./install_app.sh
"""
import os
import plistlib
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lvcommon as C

NAME = 'Lyric Video Studio'
DEST = '/Applications'

LAUNCHER = r'''#!/bin/bash
# Started by clicking the app. There is no Terminal, so problems are
# shown in a dialog and written to .studio.log.
ROOT="__ROOT__"
URLF="$ROOT/.studio-url"
LOG="$ROOT/.studio.log"
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"

say_problem() {
  osascript -e "display alert \"Lyric Video Studio\" message \"$1\" as critical" >/dev/null 2>&1
}

# already running? then just show it
if [ -f "$URLF" ]; then
  U=$(cat "$URLF")
  if curl -sf -m 2 "${U}api/version" >/dev/null 2>&1; then
    open "$U"; exit 0
  fi
  rm -f "$URLF"
fi

if [ ! -x "$ROOT/venv/bin/python" ]; then
  say_problem "The studio is not set up in $ROOT. The README explains the setup steps."
  exit 1
fi

cd "$ROOT" || exit 1
echo "---- $(date) ----" >> "$LOG"
nohup "$ROOT/venv/bin/python" tools/studio.py --no-open >> "$LOG" 2>&1 &

for _ in $(seq 1 75); do
  if [ -f "$URLF" ] && curl -sf -m 1 "$(cat "$URLF")api/version" >/dev/null 2>&1; then
    open "$(cat "$URLF")"; exit 0
  fi
  sleep 0.2
done
say_problem "The Studio did not start. The details are in $LOG"
exit 1
'''


def make_icon(out_icns):
    """A gold Om on saffron, drawn by the same code that draws the videos."""
    from playwright.sync_api import sync_playwright
    lib = os.path.join(C.ROOT, 'lib')
    page_html = '''<html><head><meta charset="utf-8">
<link rel="stylesheet" href="file://%s/fonts.css"></head><body style="margin:0">
<canvas id="c" width="1024" height="1024"></canvas>
<script src="file://%s/art.js"></script>
<script src="file://%s/art-temple.js"></script>
<script>
document.fonts.load('700 500px LVNotoSerif', '\u0950').then(() => {
const c = document.getElementById('c'), x = c.getContext('2d');
const r = 190, s = 1024;
x.beginPath();
x.moveTo(r + 60, 60); x.arcTo(s - 60, 60, s - 60, s - 60, r);
x.arcTo(s - 60, s - 60, 60, s - 60, r); x.arcTo(60, s - 60, 60, 60, r);
x.arcTo(60, 60, s - 60, 60, r); x.closePath();
const g = x.createLinearGradient(0, 60, 0, s - 60);
g.addColorStop(0, '#F59A2B'); g.addColorStop(1, '#B4300F');
x.fillStyle = g; x.fill();
x.lineWidth = 18; x.strokeStyle = '#FFD978'; x.stroke();
x.shadowColor = 'rgba(60,10,0,0.55)'; x.shadowBlur = 30;
LV.drawOm(x, s / 2, s / 2 + 40, 560, '#FFF1C4');
window.done = true;
});
</script></body></html>''' % (lib, lib, lib)
    with tempfile.TemporaryDirectory() as tmp:
        html = os.path.join(tmp, 'icon.html')
        png = os.path.join(tmp, 'icon.png')
        with open(html, 'w', encoding='utf-8') as f:
            f.write(page_html)
        with sync_playwright() as pw:
            b = pw.chromium.launch()
            pg = b.new_page(viewport={'width': 1024, 'height': 1024})
            pg.goto('file://' + html)
            pg.wait_for_function('window.done === true', timeout=15000)
            pg.locator('#c').screenshot(path=png, omit_background=True)
            b.close()
        iconset = os.path.join(tmp, 'icon.iconset')
        os.makedirs(iconset)
        for px in (16, 32, 128, 256, 512):
            for k, suffix in ((1, ''), (2, '@2x')):
                subprocess.run(['sips', '-z', str(px * k), str(px * k), png, '--out',
                                os.path.join(iconset, 'icon_%dx%d%s.png' % (px, px, suffix))],
                               check=True, capture_output=True)
        subprocess.run(['iconutil', '-c', 'icns', iconset, '-o', out_icns], check=True)


def main():
    app = os.path.join(DEST, NAME + '.app')
    C.step('Making %s' % app)
    if os.path.exists(app):
        shutil.rmtree(app)
    macos = os.path.join(app, 'Contents', 'MacOS')
    res = os.path.join(app, 'Contents', 'Resources')
    os.makedirs(macos)
    os.makedirs(res)

    exe = os.path.join(macos, 'studio-launch')
    with open(exe, 'w') as f:
        f.write(LAUNCHER.replace('__ROOT__', C.ROOT))
    os.chmod(exe, 0o755)

    make_icon(os.path.join(res, 'AppIcon.icns'))
    with open(os.path.join(app, 'Contents', 'Info.plist'), 'wb') as f:
        plistlib.dump({
            'CFBundleName': NAME,
            'CFBundleDisplayName': NAME,
            'CFBundleIdentifier': 'local.lyricvideo.studio',
            'CFBundleVersion': C.VERSION,
            'CFBundleShortVersionString': C.VERSION,
            'CFBundlePackageType': 'APPL',
            'CFBundleExecutable': 'studio-launch',
            'CFBundleIconFile': 'AppIcon',
            'LSMinimumSystemVersion': '12.0',
            # a launcher, not a window: no Dock bounce while it starts
            'LSUIElement': True,
        }, f)
    # tell Finder and the Dock about the new icon
    subprocess.run(['touch', app])
    subprocess.run(['/System/Library/Frameworks/CoreServices.framework/Frameworks/'
                    'LaunchServices.framework/Support/lsregister', '-f', app],
                   capture_output=True)
    C.ok('made %s' % app)
    C.say('     Open it from Applications or Launchpad, or drag it onto your Dock.')


if __name__ == '__main__':
    main()
