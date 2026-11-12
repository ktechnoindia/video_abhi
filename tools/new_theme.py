"""Create a new theme folder you can add scenes to."""
import argparse
import json
import os
import re
import shutil
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lvcommon as C

STARTER = '''/* ===== {name} : your scenes =====
   Each scene is a drawing that changes with time.
   t is the time in seconds, W and H are the picture size.
   Everything must be drawn from t alone - no random numbers -
   so the video renders the same way every time.

   Helpers you can use (see lib/art*.js for all of them):
     LV.drawSky(ctx,W,H,'dawn'|'dusk'|'day'|'night',t)
     LV.drawSun / LV.drawFullMoon / LV.drawStars / LV.drawDunes
     LV.drawTemple / LV.drawKalash / LV.drawDiya / LV.drawToran / LV.drawBell
     LV.drawOm / LV.drawSwastik / LV.drawShankh / LV.drawFlag
     LV.drawHuman(ctx,x,groundY,height,t,{{sex:'m'|'f',pose:'walk'|'namaste'|...}})
     LV.drawHorse / LV.drawBabaOnHorse / LV.drawMusician / LV.drawKhejri
     LV.drawPetals / LV.drawDust / LV.drawSmoke / LV.drawWater / LV.vignette
*/
(function () {{
  var LV = window.LV, P = LV.P;

  LV.scene('{slug}-opening', {{
    title: 'Opening scene',
    tags: ['intro', 'mukhda'],
    draw: function (ctx, W, H, t) {{
      LV.drawSky(ctx, W, H, 'dawn', t);
      LV.drawSun(ctx, W * 0.5, H * 0.30, Math.min(W, H) * 0.07, t);
      LV.drawGround(ctx, W, H, H * 0.62);
      LV.drawTemple(ctx, W * 0.5, H * 0.64, Math.min(W, H) / 1080 * 0.7, t, {{ shikhar: 300 }});
      LV.drawHuman(ctx, W * 0.30, H * 0.70, H * 0.14, t, {{ sex: 'm', pose: 'namaste', seed: 1 }});
      LV.drawHuman(ctx, W * 0.70, H * 0.70, H * 0.14, t, {{ sex: 'f', pose: 'namaste', seed: 2 }});
      LV.drawToran(ctx, W, t, -6, {{ spans: 7, sag: H * 0.05, r: Math.min(W, H) * 0.014 }});
      LV.vignette(ctx, W, H, 0.32);
    }}
  }});
}})();
'''


def main():
    ap = argparse.ArgumentParser(description='Make a new theme.')
    ap.add_argument('name', nargs='?', help='short name, e.g. khatu-shyam')
    ap.add_argument('--display', default=None)
    ap.add_argument('--copy-from', default=None, help='start from an existing theme')
    args = ap.parse_args()

    name = args.name
    if not name:
        name = input('Short name for the theme (letters and dashes, e.g. khatu-shyam): ').strip()
    name = re.sub(r'[^a-z0-9-]+', '-', name.lower()).strip('-')
    if not name:
        C.die('A theme needs a name.')
    dest = os.path.join(C.ROOT, 'themes', name)
    if os.path.exists(dest):
        C.die('themes/%s already exists. Pick another name, or edit the files that are there.' % name)

    display = args.display or input('Full name to show (e.g. Khatu Shyam Ji): ').strip() or name

    if args.copy_from:
        src = os.path.join(C.ROOT, 'themes', args.copy_from)
        if not os.path.isdir(src):
            C.die('No theme called %s to copy from.' % args.copy_from)
        shutil.copytree(src, dest)
        cfg = C.read_json(os.path.join(dest, 'theme.json'))
        cfg['name'] = name
        cfg['display'] = display
        C.write_json(os.path.join(dest, 'theme.json'), cfg)
        for junk in ('contact-sheet.png',):
            C.cleanup(os.path.join(dest, junk))
        C.ok('copied %s -> themes/%s' % (args.copy_from, name))
    else:
        os.makedirs(os.path.join(dest, 'scenes'))
        slug = name
        with open(os.path.join(dest, 'scenes', '01-scenes.js'), 'w', encoding='utf-8') as f:
            f.write(STARTER.format(name=display, slug=slug))
        theme = {
            'name': name, 'display': display, 'font': 'LVMukta',
            'closing': '', 'files': ['01-scenes.js'],
            'assign': {k: ['%s-opening' % slug] for k in
                       ('intro', 'mukhda', 'antara', 'break', 'outro', 'credits')},
            'thumbnail_scene': '%s-opening' % slug,
            'notes': '',
        }
        C.write_json(os.path.join(dest, 'theme.json'), theme)
        C.ok('created themes/%s' % name)

    C.say('')
    C.say('  What to do next:')
    C.say('    1. Open  themes/%s/scenes/  and add or change scenes.' % name)
    C.say('       (each scene is one LV.scene(...) block)')
    C.say('    2. List every scene file in themes/%s/theme.json under "files".' % name)
    C.say('    3. Put scene names under "assign" so each part of a song gets a scene.')
    C.say('    4. See them all:   ./scenes.sh %s' % name)
    C.say('    5. Use it: put  "theme": "%s"  in a song.json' % name)


if __name__ == '__main__':
    main()
