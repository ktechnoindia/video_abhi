"""Shared paths, config loading and small helpers."""
import json
import re
import os
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Bump this whenever something changes, and write what changed in
# CHANGELOG.md. It is printed by every command and shown in the Studio, so
# if a video ever comes out wrong you can tell which version made it.
VERSION = '1.2'
# Homebrew is not always on the PATH of a plain shell, and some libraries
# (mlx-whisper among them) shell out to a bare "ffmpeg". Make sure the
# folder holding ffmpeg is on the PATH for us and for everything we start.
for _d in ('/opt/homebrew/bin', '/usr/local/bin'):
    if os.path.isdir(_d) and _d not in os.environ.get('PATH', '').split(os.pathsep):
        os.environ['PATH'] = _d + os.pathsep + os.environ.get('PATH', '')

FFMPEG = shutil.which('ffmpeg') or '/opt/homebrew/bin/ffmpeg'
FFPROBE = shutil.which('ffprobe') or '/opt/homebrew/bin/ffprobe'
AUDIO_EXT = ('.mp3', '.wav', '.m4a', '.aac', '.flac', '.aiff', '.aif', '.ogg', '.opus')

C_OK, C_WARN, C_ERR, C_DIM, C_B, C_END = '\033[92m', '\033[93m', '\033[91m', '\033[90m', '\033[1m', '\033[0m'


def say(msg):      print(msg, flush=True)
def ok(msg):       print(C_OK + '  OK  ' + C_END + msg, flush=True)
def warn(msg):     print(C_WARN + ' NOTE ' + C_END + msg, flush=True)
def step(msg):     print('\n' + C_B + '==> ' + msg + C_END, flush=True)
def dim(msg):      print(C_DIM + msg + C_END, flush=True)


def die(msg):
    print(C_ERR + '\nPROBLEM: ' + C_END + msg, file=sys.stderr, flush=True)
    sys.exit(1)


def song_dir(arg):
    """Accept 'songs/mysong', 'mysong', or a full path."""
    cands = [arg, os.path.join(ROOT, arg), os.path.join(ROOT, 'songs', arg)]
    for c in cands:
        if os.path.isdir(c):
            return os.path.abspath(c)
    die("I cannot find the song folder '%s'.\n"
        "       Expected something like ~/LyricVideo/songs/%s/" % (arg, os.path.basename(arg)))


def find_audio(sd):
    files = sorted(os.listdir(sd))
    # prefer a file actually called song.*
    for f in files:
        if f.lower().startswith('song') and f.lower().endswith(AUDIO_EXT):
            return os.path.join(sd, f)
    for f in files:
        if f.lower().endswith(AUDIO_EXT) and not f.startswith('.'):
            return os.path.join(sd, f)
    die('No audio file in %s.\n       Put your song there as song.mp3 (or .wav / .m4a).' % sd)


DEFAULT_CONFIG = {
    'title': '',
    'subtitle': '',
    'singer': '',
    'credits': [],
    'theme': 'baba-ramdev',
    'format': 'youtube',
    'karaoke': True,
    'closing': '',
    'title_card_seconds': 4.0,
    'credits_seconds': 6.0,
    'motion': 'calm',        # calm | still | full
    'background_image': '',  # '' = use the drawn scenes; or "photo.jpg"; or a list
    'background_blur': 24,   # 0 = sharp, 40 = very soft
    'background_dim': 0.32,  # 0 = full brightness, 1 = black
    'background_zoom': 1.06, # how much to crop in, so blur has no soft edge
    'background_drift': True,# very slow drift so a photo is not frozen
    'logo_image': '',        # your channel logo, a file in the song folder
    'channel_name': '',      # e.g. @abiprk
    'logo_on_title': True,   # show it on the opening card
    'logo_on_credits': True, # show it on the closing card
    'logo_watermark': True,  # small mark in a corner all the way through
    'logo_on_thumbnail': True,
    'watermark_corner': 'top-right',   # top-right | top-left | bottom-right | bottom-left
    'watermark_size': 0.075, # fraction of the frame width
    'watermark_opacity': 0.55,
    # how the words look - '' means "what the theme does"
    'lyrics_font': '',       # LVMukta | LVNotoSans | LVNotoSerif | LVTiro
    'lyrics_size': 1.0,      # 0.8 smaller ... 1.3 bigger
    'lyrics_color': '',      # the words, e.g. "#FFF8E7" (cream)
    'karaoke_color': '',     # a word once it is sung, e.g. "#FFD978" (gold)
    'band_opacity': 0.84,    # the dark strip behind the words; 0 = none
    # the YouTube thumbnail - '' / None means "what the theme does"
    'thumbnail_scene': '',   # which drawn scene (ignored with a photo background)
    'thumbnail_title': '',   # words on it; '' = the song title
    'thumbnail_title_y': None,  # 0.1 near the top ... 0.85 near the bottom
    'thumbnail_dim': None,   # 0 bright ... 0.7 dark
    'whisper_model': 'turbo',   # measured best on sung Hindi / Marwari - see sync.transcribe
    'language': 'hi',
}


# the fonts bundled in fonts/ that can carry Devanagari lyrics
LYRIC_FONTS = ('LVMukta', 'LVNotoSans', 'LVNotoSerif', 'LVTiro', 'LVKalam', 'LVAmita',
               'LVYatra', 'LVRozha', 'LVLaila', 'LVBaloo', 'LVTeko', 'LVPoppins', 'LVEczar')


def load_config(sd):
    cfg = dict(DEFAULT_CONFIG)
    p = os.path.join(sd, 'song.json')
    if os.path.exists(p):
        try:
            with open(p, encoding='utf-8') as f:
                user = json.load(f)
        except Exception as e:
            die('song.json in %s is not valid JSON.\n       %s\n'
                "       Tip: every name needs \"quotes\", and no comma after the last line." % (sd, e))
        cfg.update({k: v for k, v in user.items() if v is not None})
    else:
        warn('No song.json found - using defaults. Copy songs/_sample/song.json to change the title.')
    if not cfg['title']:
        cfg['title'] = os.path.basename(sd).replace('-', ' ').replace('_', ' ').title()
    if cfg.get('motion') not in ('calm', 'still', 'full'):
        die('song.json: motion must be "calm", "still" or "full", not %r' % cfg.get('motion'))
    if cfg.get('lyrics_font') and cfg['lyrics_font'] not in LYRIC_FONTS:
        warn('song.json: lyrics_font %r is not one of %s - using the theme\'s font.'
             % (cfg['lyrics_font'], ', '.join(LYRIC_FONTS)))
        cfg['lyrics_font'] = ''
    for k in ('lyrics_color', 'karaoke_color'):
        if cfg.get(k) and not re.match(r'^#[0-9A-Fa-f]{6}$', str(cfg[k])):
            warn('song.json: %s should look like "#FFD978", not %r - using the usual colour.'
                 % (k, cfg[k]))
            cfg[k] = ''
    if cfg['format'] not in ('youtube', 'shorts'):
        die("song.json: format must be \"youtube\" (wide) or \"shorts\" (tall), not %r" % cfg['format'])
    return cfg


def frame_size(fmt):
    return (1080, 1920) if fmt == 'shorts' else (1920, 1080)


def audio_duration(path):
    try:
        out = subprocess.run(
            [FFPROBE, '-v', 'error', '-show_entries', 'format=duration',
             '-of', 'default=nw=1:nk=1', path],
            capture_output=True, text=True, check=True).stdout.strip()
        return float(out)
    except Exception as e:
        die('Could not read the length of %s with ffprobe.\n       %s' % (path, e))


def load_theme(name):
    p = os.path.join(ROOT, 'themes', name, 'theme.json')
    if not os.path.exists(p):
        have = sorted(d for d in os.listdir(os.path.join(ROOT, 'themes'))
                      if os.path.isdir(os.path.join(ROOT, 'themes', d)))
        die("Theme '%s' does not exist. Themes you have: %s" % (name, ', '.join(have) or '(none)'))
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def read_json(path, default=None):
    if not os.path.exists(path):
        return default
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def write_json(path, obj):
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)
    os.replace(tmp, path)


def human_time(sec):
    sec = int(round(sec))
    return '%d:%02d' % (sec // 60, sec % 60)


def cleanup(path):
    """Remove a temp dir/file, quietly."""
    try:
        if os.path.isdir(path):
            shutil.rmtree(path, ignore_errors=True)
        elif os.path.exists(path):
            os.remove(path)
    except Exception:
        pass


def read_text(path, default=''):
    try:
        with open(path, encoding='utf-8') as f:
            return f.read().strip()
    except Exception:
        return default


def write_text(path, text):
    with open(path, 'w', encoding='utf-8') as f:
        f.write(str(text))
