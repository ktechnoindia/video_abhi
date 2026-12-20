"""Step D: render the video.

Deterministic, frame by frame - NOT a screen recording. Headless
Chromium draws renderFrame(t) for every frame and each frame is piped
straight into FFmpeg, so nothing big is ever written to disk.
"""
import argparse
import base64
import functools
import http.server
import urllib.parse
import json
import os
import socketserver
import subprocess
import sys
import threading
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lvcommon as C


# --------------------------------------------------------------- local server
class _Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def start_server(root):
    handler = functools.partial(_Quiet, directory=root)
    httpd = socketserver.ThreadingTCPServer(('127.0.0.1', 0), handler)
    httpd.daemon_threads = True
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, httpd.server_address[1]


# --------------------------------------------------------- build the project
MAX_SCENE = 32.0     # no single picture holds longer than this


def assign_scenes(sections, theme, max_scene=MAX_SCENE):
    """Give every section a fitting scene, avoiding two in a row.

    A section can run for a minute and a half. Sitting on one picture that
    long looks static however much small motion it has, so long sections
    are split into several shots.
    """
    assign = theme.get('assign', {})
    pool_default = assign.get('mukhda') or list(assign.values())[0]
    counters = {}
    last = None
    out = []
    for s in sections:
        pool = [p for p in (assign.get(s['kind']) or pool_default)] or ['runicha-dawn']
        length = s['end'] - s['start']
        shots = max(1, int(round(length / max_scene))) if length > max_scene * 1.35 else 1
        shots = min(shots, max(1, len(pool)))
        for k in range(shots):
            i = counters.get(s['kind'], 0)
            pick = pool[i % len(pool)]
            if pick == last and len(pool) > 1:
                i += 1
                pick = pool[i % len(pool)]
            counters[s['kind']] = i + 1
            last = pick
            d = dict(s)
            d['start'] = s['start'] + length * k / shots
            d['end'] = s['start'] + length * (k + 1) / shots
            d['scene'] = pick
            out.append(d)
    return out


def snap_to_beat(shots, beat, window=1.1):
    """Move each scene change onto the nearest beat.

    A cut that lands a fraction off the beat feels accidental; landing it
    on the beat is what makes a music video feel cut TO the song. Strong
    beats (the start of a bar) win over ordinary ones.
    """
    beats = (beat or {}).get('beats') or []
    if len(shots) < 2 or not beats:
        return shots
    downs = set((beat or {}).get('downbeats') or [])

    def nearest(t):
        best, bd = None, 1e9
        for b in beats:
            d = abs(b - t)
            if d > window:
                if b > t + window:
                    break
                continue
            # prefer a downbeat even if it is slightly further away
            score = d - (0.25 if b in downs else 0)
            if score < bd:
                best, bd = b, score
        return best

    for i in range(1, len(shots)):
        b = nearest(shots[i]['start'])
        if b is None:
            continue
        prev_len = b - shots[i - 1]['start']
        this_len = shots[i]['end'] - b
        if prev_len < 2.0 or this_len < 2.0:
            continue
        shots[i - 1]['end'] = round(b, 3)
        shots[i]['start'] = round(b, 3)
    return shots


def build_project(sd, cfg, timings, fps, fmt_override=None, scale=1.0):
    theme = C.load_theme(cfg['theme'])
    fmt = fmt_override or cfg['format']
    W, H = C.frame_size(fmt)
    if scale and abs(scale - 1.0) > 0.001:
        # keep both sides even; H.264 needs that
        W = int(round(W * scale / 2)) * 2
        H = int(round(H * scale / 2)) * 2
    dur = timings['duration']
    motion = cfg.get('motion', 'calm')
    base = timings.get('sections') or [{'kind': 'mukhda', 'label': 'All',
                                        'start': 0.0, 'end': dur}]
    # In calm mode the picture changes only where the song changes section:
    # no splitting long sections into extra shots, no cutting on the beat.
    sections = assign_scenes(base, theme,
                             max_scene=MAX_SCENE if motion == 'full' else 1e9)
    if motion == 'full':
        sections = snap_to_beat(sections, timings.get('beat'))
    tc_hold = float(cfg.get('title_card_seconds') or 0)
    cr_sec = float(cfg.get('credits_seconds') or 0)
    info = {
        'title': cfg['title'],
        'subtitle': cfg.get('subtitle') or '',
        'singer': cfg.get('singer') or '',
        'credits': cfg.get('credits') or [],
        'closing': cfg.get('closing') or theme.get('closing') or '',
    }
    # ---- optional photo background instead of the drawn scenes ----
    bg = cfg.get('background_image') or ''
    bg_list = [bg] if isinstance(bg, str) else list(bg)
    bg_list = [b for b in bg_list if str(b).strip()]
    bg_urls = []
    for name in bg_list:
        path = name if os.path.isabs(name) else os.path.join(sd, name)
        if not os.path.exists(path):
            C.die('song.json names a background image that is not there:\n'
                  '       %s\n'
                  '       Put the picture in %s and use just its file name.'
                  % (path, sd))
        rel = os.path.relpath(path, C.ROOT).replace(os.sep, '/')
        if rel.startswith('..'):
            C.die('Background images must live inside %s' % C.ROOT)
        bg_urls.append('/' + urllib.parse.quote(rel))

    # ---- channel logo / name ----
    logo_url = ''
    lg = (cfg.get('logo_image') or '').strip()
    if lg:
        lp = lg if os.path.isabs(lg) else os.path.join(sd, lg)
        if not os.path.exists(lp):
            C.warn('song.json names a logo that is not there: %s' % lp)
        else:
            rel = os.path.relpath(lp, C.ROOT).replace(os.sep, '/')
            if not rel.startswith('..'):
                logo_url = '/' + urllib.parse.quote(rel)

    proj = {
        'W': W, 'H': H, 'fps': fps, 'duration': dur,
        'theme': cfg['theme'],
        'font': cfg.get('lyrics_font') or theme.get('font', 'LVMukta'),
        # a song theme's look - colours, strip, animation - see themes/*/theme.json
        'style': theme.get('style') or {},
        'lyricsSize': float(cfg.get('lyrics_size') or 1.0),
        'textColor': cfg.get('lyrics_color') or None,
        'karaokeColor': cfg.get('karaoke_color') or None,
        'bandOpacity': (None if cfg.get('band_opacity') is None
                        else float(cfg['band_opacity'])),
        'karaoke': bool(cfg.get('karaoke', True)),
        'motion': motion,
        'brand': {
            'logo': logo_url,
            'name': cfg.get('channel_name') or '',
            'onTitle': bool(cfg.get('logo_on_title', True)),
            'onCredits': bool(cfg.get('logo_on_credits', True)),
            'watermark': bool(cfg.get('logo_watermark', True)),
            'corner': cfg.get('watermark_corner', 'top-right'),
            'size': float(cfg.get('watermark_size', 0.075) or 0.075),
            'opacity': float(cfg.get('watermark_opacity', 0.55) or 0.55),
        },
        'background': {
            'urls': bg_urls,
            'blur': float(cfg.get('background_blur', 24) or 0),
            'dim': float(cfg.get('background_dim', 0.32) or 0),
            'zoom': float(cfg.get('background_zoom', 1.06) or 1.0),
            'drift': bool(cfg.get('background_drift', True)),
        },
        'crossfade': 1.0,
        'info': info,
        'lines': timings.get('lines', []),
        'sections': sections,
        'beat': timings.get('beat') or {},
    }
    if tc_hold > 0:
        proj['titleCard'] = {'in': 0.8, 'hold': tc_hold, 'out': 1.2}
        if bg_urls:
            # keep the title clear of a deity's face in a photo background
            proj['titleY'] = float(cfg.get('title_y', 0.80))
            proj['titleOm'] = bool(cfg.get('title_om', False))
    if cr_sec > 0 and dur > cr_sec + 4:
        proj['creditsCard'] = {'start': dur - cr_sec, 'in': 1.2}
    return proj, theme


# ------------------------------------------------------------------ rendering
class Shooter:
    """Grab frames straight from Chromium. Playwright's own element
    screenshot does extra work we do not need and costs 3x as much."""

    def __init__(self, page, fmt='jpeg', quality=95):
        self.cdp = page.context.new_cdp_session(page)
        self.args = {'format': fmt, 'captureBeyondViewport': False}
        if fmt == 'jpeg':
            self.args['quality'] = quality

    def shot(self):
        return base64.b64decode(self.cdp.send('Page.captureScreenshot', self.args)['data'])


def open_page(pw, proj, theme, port, extra_scale=1):
    browser = pw.chromium.launch(args=[
        '--hide-scrollbars', '--mute-audio', '--disable-lcd-text',
        '--force-color-profile=srgb', '--disable-gpu-vsync',
    ])
    page = browser.new_page(viewport={'width': proj['W'], 'height': proj['H']},
                            device_scale_factor=1)
    page.on('console', lambda m: C.dim('    [browser] ' + m.text) if m.type == 'error' else None)
    page.goto('http://127.0.0.1:%d/lib/stage.html' % port, wait_until='load')
    page.evaluate('([t, f]) => window.__loadTheme(t, f)',
                  [proj['theme'], theme.get('files', [])])
    page.evaluate('() => window.__fontsReady()')
    got = page.evaluate('p => window.__init(p)', proj)
    if proj.get('background', {}).get('urls') or proj.get('brand', {}).get('logo'):
        ready = page.evaluate('() => window.__loadBackgrounds()')
        if not ready or not ready.get('ok'):
            C.die('Could not load the background image(s): %s'
                  % (ready or {}).get('error', 'unknown reason'))
        C.ok('background image ready (%d picture(s), blurred once)' % ready.get('n', 0))
    return browser, page, got


def ffmpeg_cmd(out, fps, audio, dur, W, H, crf, preset, want_audio=True, start=0.0,
               loudness=True, fade_in=0.0, fade_out=0.0, abitrate='192k'):
    cmd = [C.FFMPEG, '-y', '-hide_banner', '-loglevel', 'error',
           '-f', 'image2pipe', '-framerate', str(fps), '-i', '-']
    if want_audio and audio:
        if start > 0:
            cmd += ['-ss', '%.3f' % start]
        cmd += ['-i', audio]
    cmd += ['-c:v', 'libx264', '-preset', preset, '-crf', str(crf),
            '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.2',
            '-g', str(fps * 2), '-movflags', '+faststart',
            '-vf', 'scale=%d:%d:in_range=full:out_range=tv,format=yuv420p' % (W, H),
            '-color_range', 'tv', '-colorspace', 'bt709',
            '-color_primaries', 'bt709', '-color_trc', 'bt709']
    if want_audio and audio:
        cmd += audio_args(dur, loudness, fade_in, fade_out, abitrate)
    cmd += ['-t', '%.3f' % dur, out]
    return cmd


def audio_args(dur, loudness=True, fade_in=0.0, fade_out=0.0, abitrate='192k',
               shortest=True):
    # YouTube normalises everything to about -14 LUFS. Doing it here
    # means your songs all come out at a consistent volume instead of
    # being turned up or down by YouTube on upload.
    af = []
    if loudness:
        af.append('loudnorm=I=-14:TP=-1.5:LRA=11')
    if fade_out and dur > fade_out + 1:
        af.append('afade=t=out:st=%.2f:d=%.2f' % (dur - fade_out, fade_out))
    if fade_in:
        af.append('afade=t=in:st=0:d=%.2f' % fade_in)
    out = ['-af', ','.join(af)] if af else []
    out += ['-c:a', 'aac', '-b:a', str(abitrate), '-ar', '48000', '-ac', '2']
    # -shortest cuts the picture to the AAC encoder's padded ending, which
    # loses the last frame or two; where -t already sets the length, skip it
    return out + (['-shortest'] if shortest else [])


# --------------------------------------------------------- resumable renders
# A full song takes 10-20 minutes. Rendering it as one-minute pieces, each
# kept once it is finished, means a render stopped at 80% (the lid closed,
# Stop pressed, the Mac restarted) carries on from 80% next time instead
# of starting again.
PART = 60.0


def render_key(sd, proj, args):
    """A fingerprint of everything that changes the picture.

    Pieces made under a different fingerprint are never reused, so a
    re-timed line or a new photo can never leave a stale minute behind.
    """
    import hashlib
    h = hashlib.sha1()
    h.update(json.dumps(proj, sort_keys=True, default=str).encode('utf-8'))
    h.update(json.dumps([args.fps, args.crf, args.preset, args.quality, args.png,
                         float(args.start)]).encode('utf-8'))
    newest = 0.0
    for base in (os.path.join(C.ROOT, 'lib'), os.path.join(C.ROOT, 'themes', proj['theme'])):
        for dp, _dirs, files in os.walk(base):
            for f in files:
                newest = max(newest, os.path.getmtime(os.path.join(dp, f)))
    for f in os.listdir(sd):                   # the photo, logo, song.json ...
        fp = os.path.join(sd, f)
        if os.path.isfile(fp) and not f.endswith('.mp4'):
            newest = max(newest, os.path.getmtime(fp))
    h.update(repr(newest).encode('utf-8'))
    return h.hexdigest()[:12]


def render_video(sd, cfg, timings, args):
    from playwright.sync_api import sync_playwright
    fps = args.fps
    proj, theme = build_project(sd, cfg, timings, fps, args.format,
                                getattr(args, 'scale', 1.0))
    audio = C.find_audio(sd)

    start = float(args.start)
    length = timings['duration'] - start
    if args.preview:
        length = min(length, float(args.preview))
    nframes = max(1, int(round(length * fps)))

    out = args.out or os.path.join(
        sd, ('preview.mp4' if args.preview else '%s.mp4' % os.path.basename(sd)))

    C.step('Rendering %s' % os.path.basename(out))
    C.say('     size %dx%d   %d fps   %s   %d frames'
          % (proj['W'], proj['H'], fps, C.human_time(length), nframes))

    parts_dir = None
    if not args.preview:
        root = os.path.join(sd, '.work', 'render')
        key = render_key(sd, proj, args)
        parts_dir = os.path.join(root, key)
        if os.path.isdir(root):              # pieces of an older version
            for old in os.listdir(root):
                if old != key:
                    C.cleanup(os.path.join(root, old))
        os.makedirs(parts_dir, exist_ok=True)

    httpd, port = start_server(C.ROOT)
    img_type = 'png' if args.png else 'jpeg'
    t0 = time.time()
    written = 0
    try:
        with sync_playwright() as pw:
            browser, page, got = open_page(pw, proj, theme, port)
            if not got or not got.get('scenes'):
                C.die('The theme loaded no scenes. Check themes/%s/theme.json' % cfg['theme'])
            C.dim('     scenes available: %d   sections: %d' % (len(got['scenes']), got['sections']))
            shooter = Shooter(page, 'png' if args.png else 'jpeg', args.quality)
            if parts_dir:
                per = int(PART * fps)
                pieces = [(a, min(nframes, a + per)) for a in range(0, nframes, per)]
            else:
                pieces = [(0, nframes)]
            done = [k for k in range(len(pieces))
                    if parts_dir and os.path.exists(_part(parts_dir, k))]
            if done:
                C.ok('carrying on from where the last render stopped '
                     '(%d of %d minutes already made)' % (len(done), len(pieces)))
            skipped = sum(pieces[k][1] - pieces[k][0] for k in done)
            try:
                for k, (a, b) in enumerate(pieces):
                    if k in done:
                        continue
                    if parts_dir:
                        target = _part(parts_dir, k) + '.tmp.mp4'
                        cmd = ffmpeg_cmd(target, fps, None, (b - a) / fps, proj['W'], proj['H'],
                                         args.crf, args.preset, want_audio=False)
                    else:
                        target = out
                        cmd = ffmpeg_cmd(out, fps, audio, length, proj['W'], proj['H'],
                                         args.crf, args.preset, True, start,
                                         loudness=not args.no_loudness,
                                         fade_in=args.fade_in, fade_out=args.fade_out,
                                         abitrate=args.audio_bitrate)
                    ff = subprocess.Popen(cmd, stdin=subprocess.PIPE,
                                          stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
                    try:
                        for i in range(a, b):
                            t = start + i / fps
                            page.evaluate('tt => window.renderFrame(tt)', t)
                            ff.stdin.write(shooter.shot())
                            written += 1
                            if i % 10 == 0 or i == nframes - 1:
                                el_s = time.time() - t0
                                pct = (i + 1) / nframes * 100
                                eta = (el_s / max(1, written)) * (nframes - i - 1)
                                sys.stdout.write('\r     %5.1f%%  frame %d/%d   elapsed %s  left ~%s   '
                                                 % (pct, i + 1, nframes, C.human_time(el_s),
                                                    C.human_time(eta)))
                                sys.stdout.flush()
                    finally:
                        try:
                            ff.stdin.close()
                        except Exception:
                            pass
                        rc = ff.wait()
                        err = ff.stderr.read().decode('utf-8', 'replace')
                    if rc != 0:
                        C.die('FFmpeg failed:\n%s' % err[-1200:])
                    if parts_dir:
                        os.replace(target, _part(parts_dir, k))
            finally:
                sys.stdout.write('\n')
                browser.close()
    finally:
        httpd.shutdown()

    if parts_dir:
        join_parts(parts_dir, len(pieces), out, audio, start, length, args)
        C.cleanup(os.path.dirname(parts_dir))
    if skipped:
        C.dim('     %d frames reused from the earlier render' % skipped)

    size_mb = os.path.getsize(out) / 1e6
    C.ok('%s  (%.1f MB, %s)' % (out, size_mb, C.human_time(time.time() - t0)))
    return out


def _part(parts_dir, k):
    return os.path.join(parts_dir, 'part_%04d.mp4' % k)


def join_parts(parts_dir, n, out, audio, start, length, args):
    """Put the pieces end to end (no re-encoding) and add the sound."""
    listing = os.path.join(parts_dir, 'pieces.txt')
    with open(listing, 'w') as f:
        for k in range(n):
            f.write("file '%s'\n" % _part(parts_dir, k).replace("'", "'\\''"))
    cmd = [C.FFMPEG, '-y', '-hide_banner', '-loglevel', 'error',
           '-f', 'concat', '-safe', '0', '-i', listing]
    if start > 0:
        cmd += ['-ss', '%.3f' % start]
    cmd += ['-i', audio, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy',
            '-movflags', '+faststart']
    cmd += audio_args(length, not args.no_loudness, args.fade_in, args.fade_out,
                      args.audio_bitrate, shortest=False)
    cmd += ['-t', '%.3f' % length, out]
    C.say('     joining the pieces and adding the sound...')
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        C.die('Could not join the pieces:\n%s' % (r.stderr or '')[-1200:])


def render_thumbnail(sd, cfg, timings, args):
    from playwright.sync_api import sync_playwright
    proj, theme = build_project(sd, cfg, timings, 30, args.format)
    pick = lambda key, dflt: cfg[key] if cfg.get(key) not in (None, '') else theme.get(key, dflt)
    # a scene picked under another theme does not exist in this one
    own = {x for v in (theme.get('assign') or {}).values() for x in (v if isinstance(v, list) else [v])}
    pick_scene = cfg.get('thumbnail_scene') if cfg.get('thumbnail_scene') in own else None
    scene = pick_scene or theme.get('thumbnail_scene') or proj['sections'][0]['scene']
    W, H = (720, 1280) if (args.format or cfg['format']) == 'shorts' else (1280, 720)
    tp = dict(proj)
    tp.update({
        'W': W, 'H': H, 'lines': [],
        'sections': [{'kind': 'mukhda', 'label': 'thumb', 'start': 0, 'end': 9999, 'scene': scene}],
        'titleCard': {'in': 0.0, 'hold': 9999, 'out': 1.0},
        'titleDim': float(pick('thumbnail_dim', 0.45)),
        'thumbnail': True,
        'titleY': float(pick('thumbnail_title_y', 0.22)),
    })
    if cfg.get('thumbnail_title'):
        tp['info'] = dict(tp['info'], title=cfg['thumbnail_title'])
    tp.pop('creditsCard', None)
    tp['brand'] = dict(proj.get('brand') or {})
    tp['brand']['onTitle'] = bool(cfg.get('logo_on_thumbnail', True))
    out = os.path.join(sd, 'thumbnail.jpg')
    httpd, port = start_server(C.ROOT)
    try:
        with sync_playwright() as pw:
            browser, page, _ = open_page(pw, tp, theme, port)
            page.evaluate('tt => window.renderFrame(tt)', float(theme.get('thumbnail_t', 7.3)))
            page.query_selector('#stage').screenshot(path=out, type='jpeg', quality=94)
            browser.close()
    finally:
        httpd.shutdown()
    C.ok('thumbnail: %s  (%dx%d, scene "%s")' % (out, W, H, scene))
    return out


def render_sheet(args):
    """Contact sheet of every scene in a theme, for approval."""
    from playwright.sync_api import sync_playwright
    theme = C.load_theme(args.theme)
    out = args.out or os.path.join(C.ROOT, 'themes', args.theme, 'contact-sheet.png')
    proj = {'W': 1920, 'H': 1080, 'theme': args.theme, 'fps': 30, 'duration': 10,
            'sections': [], 'lines': [], 'info': {}}
    httpd, port = start_server(C.ROOT)
    try:
        with sync_playwright() as pw:
            browser, page, got = open_page(pw, proj, theme, port)
            ids = got['scenes']
            C.say('     %d scenes: %s' % (len(ids), ', '.join(ids)))
            res = page.evaluate('o => window.__renderSheet(o)',
                                {'cols': args.cols, 'cellW': 640, 'cellH': 360,
                                 'title': theme.get('display', args.theme), 't': args.t})
            page.set_viewport_size({'width': min(res['w'], 4000), 'height': min(res['h'], 4000)})
            page.query_selector('#stage').screenshot(path=out, type='png')
            browser.close()
    finally:
        httpd.shutdown()
    C.ok('contact sheet: %s (%dx%d)' % (out, res['w'], res['h']))
    return out


def main():
    ap = argparse.ArgumentParser(description='Render a lyric video.')
    ap.add_argument('song', nargs='?')
    ap.add_argument('--preview', type=float, default=0, help='render only N seconds')
    ap.add_argument('--start', type=float, default=0, help='start at this second')
    ap.add_argument('--fps', type=int, default=30)
    ap.add_argument('--crf', type=int, default=18)
    ap.add_argument('--preset', default='veryfast')
    ap.add_argument('--quality', type=int, default=95, help='jpeg frame quality')
    ap.add_argument('--png', action='store_true', help='lossless frames (slower)')
    ap.add_argument('--format', default=None, choices=['youtube', 'shorts'])
    ap.add_argument('--out', default=None)
    ap.add_argument('--no-loudness', action='store_true',
                    help="do not normalise the volume to YouTube's level")
    ap.add_argument('--fade-in', type=float, default=0.0)
    ap.add_argument('--fade-out', type=float, default=0.0)
    ap.add_argument('--audio-bitrate', default='192k')
    ap.add_argument('--scale', type=float, default=1.0,
                    help='1 = 1080p, 2 = 4K, 0.667 = 720p')
    ap.add_argument('--both', action='store_true',
                    help='render the wide and the tall version in one go')
    ap.add_argument('--no-thumbnail', action='store_true')
    ap.add_argument('--thumbnail-only', action='store_true')
    ap.add_argument('--sheet', action='store_true', help='contact sheet of a theme instead')
    ap.add_argument('--theme', default='baba-ramdev')
    ap.add_argument('--cols', type=int, default=3)
    ap.add_argument('-t', type=float, default=6.5, help='time to freeze scenes at, for the sheet')
    args = ap.parse_args()

    if args.sheet:
        render_sheet(args)
        return
    if not args.song:
        C.die('Which song? e.g.  ./make.sh songs/my-bhajan')

    sd = C.song_dir(args.song)
    cfg = C.load_config(sd)
    tj = os.path.join(sd, 'timings.json')
    timings = C.read_json(tj)
    if not timings:
        audio = C.find_audio(sd)
        C.warn('No timings.json yet - the video will have no lyrics on screen.')
        C.say('       Run  ./sync.sh %s  first.' % args.song)
        timings = {'duration': C.audio_duration(audio), 'lines': [], 'sections': []}

    if args.thumbnail_only:
        render_thumbnail(sd, cfg, timings, args)
        return
    if args.both and not args.preview:
        base = os.path.basename(sd)
        for shape, suffix in (('youtube', ''), ('shorts', '-shorts')):
            args.format = shape
            args.out = os.path.join(sd, '%s%s.mp4' % (base, suffix))
            C.step('Shape %d of 2: %s' % (1 if shape == 'youtube' else 2, shape))
            render_video(sd, cfg, timings, args)
        args.format = 'youtube'
        if not args.no_thumbnail:
            render_thumbnail(sd, cfg, timings, args)
        return

    render_video(sd, cfg, timings, args)
    if not args.preview and not args.no_thumbnail:
        render_thumbnail(sd, cfg, timings, args)


if __name__ == '__main__':
    main()
