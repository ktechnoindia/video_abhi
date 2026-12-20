"""Checks the themes, the pages and the commands are all present and sane.

Catches the kind of breakage that only shows up when you press Render:
a theme with a missing scene, a page with a piece cut out of it, or a
command file that lost permission to run.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, 'tools'))

PASS, FAIL = [], []


def check(name, cond, detail=''):
    (PASS if cond else FAIL).append((name, detail))


HEX = re.compile(r'^#[0-9A-Fa-f]{3,8}$')

# The look has to stay Hindu devotional. None of these may be DRAWN - but
# the themes are full of comments saying "never a crescent", which is the
# rule being written down, not broken, so comments are stripped first.
BANNED = ('crescent', 'hilal', 'minaret', 'drawDome', 'drawCrescent')
MOODS = open(os.path.join(ROOT, 'lib', 'art-moods.js'), encoding='utf-8').read()
ANIMS = ('rise', 'fade', 'blur', 'pop', 'slide', 'type', 'wave', 'flicker', 'drop')


def strip_comments(js):
    js = re.sub(r'/\*.*?\*/', ' ', js, flags=re.S)
    js = re.sub(r'(?m)//.*$', ' ', js)
    return js


def test_themes():
    td = os.path.join(ROOT, 'themes')
    check('the themes folder exists', os.path.isdir(td))
    if not os.path.isdir(td):
        return
    names = [n for n in sorted(os.listdir(td))
             if os.path.isdir(os.path.join(td, n)) and not n.startswith('.')]
    check('there are themes to choose from', len(names) >= 4, names)

    for n in names:
        d = os.path.join(td, n)
        tag = 'theme %s:' % n
        jp = os.path.join(d, 'theme.json')
        check(tag + ' has its settings file', os.path.exists(jp))
        if not os.path.exists(jp):
            continue
        try:
            cfg = json.load(open(jp, encoding='utf-8'))
        except Exception as e:
            check(tag + ' settings file is readable', False, str(e))
            continue
        check(tag + ' settings file is readable', True)
        check(tag + ' has a name to show in the menu', bool(cfg.get('display')))
        check(tag + ' says which font to use', bool(cfg.get('font')))

        # the scene files it lists must all be there, and they must load
        files = cfg.get('files') or []
        check(tag + ' lists its scene files', bool(files))
        missing = [f for f in files if not os.path.exists(os.path.join(d, 'scenes', f))]
        check(tag + ' every scene file it lists really exists', not missing, missing)

        body = ''
        for f in files:
            fp = os.path.join(d, 'scenes', f)
            if os.path.exists(fp):
                body += open(fp, encoding='utf-8').read()
        scenes = re.findall(r"LV\.(?:scene|moodScene)\(\s*['\"]([^'\"]+)['\"]", body)
        song = cfg.get('kind') == 'song'
        # a devotional theme tells a story across many pictures; a song
        # theme is one mood in four variations (opening, chorus, verse, break)
        check(tag + ' has enough scenes for a whole song', len(scenes) >= (4 if song else 8), len(scenes))
        check(tag + ' no two scenes share a name',
              len(scenes) == len(set(scenes)),
              [x for x in set(scenes) if scenes.count(x) > 1])

        # THE important one: every scene the theme asks for by name must exist,
        # or that part of the song renders as a blank background
        assign = cfg.get('assign') or {}
        check(tag + ' says which scene to use for each part of a song', bool(assign))
        for part in ('intro', 'mukhda', 'antara', 'break', 'outro'):
            check(tag + ' has a scene for the %s' % part, bool(assign.get(part)), part)
        asked = sorted({x for v in assign.values() for x in (v if isinstance(v, list) else [v])})
        gone = [x for x in asked if x not in scenes]
        check(tag + ' every scene it asks for by name exists', not gone, gone)

        th = cfg.get('thumbnail_scene')
        if th:
            check(tag + ' the thumbnail scene exists', th in scenes, th)

        fonts_css = open(os.path.join(ROOT, 'lib', 'fonts.css'), encoding='utf-8').read()
        check(tag + ' its lettering is one of the bundled fonts',
              ("'%s'" % cfg.get('font')) in fonts_css, cfg.get('font'))

        if song:
            # a layer with a misspelt type draws nothing at all, silently
            used = sorted(set(re.findall(r'"type":\s*"([A-Za-z]+)"', body)))
            unknown = [u for u in used if ('L.%s = function' % u) not in MOODS]
            check(tag + ' every background layer it uses exists', not unknown, unknown)
            st = cfg.get('style') or {}
            check(tag + ' says how its lyrics look', bool(st.get('anim')))
            check(tag + ' the lyric animation is one that exists',
                  st.get('anim') in ANIMS, st.get('anim'))
            check(tag + ' leaves the Om off the title card', st.get('om') is False)
            continue

        low = strip_comments(body).lower()
        hits = [b for b in BANNED if b.lower() in low]
        check(tag + ' nothing that reads as the wrong faith', not hits, hits)

        colours = re.findall(r'#[0-9A-Fa-f]{3,8}', body)
        check(tag + ' uses warm devotional colours', len(colours) >= 10, len(colours))


def test_pages():
    lib = os.path.join(ROOT, 'lib')
    needed = {
        'stage.html': ['stage.js', 'lyrics.js', '<canvas'],
        'preview.html': ['/api/project', 'renderFrame'],
        'editor.html': ['function save', 'nudgeWord', 'paintWords',
                        'sendBeacon'],
        'studio.html': ['/api/songs', 'renameBtn', 'setBtn'],
        'stage.js': ['LV.scene', 'drawScene', '__loadBackgrounds'],
        'lyrics.js': ['drawLyrics', 'drawWatermark', 'drawTitleCard', 'drawCredits'],
    }
    for f, bits in needed.items():
        p = os.path.join(lib, f)
        check('%s is there' % f, os.path.exists(p))
        if not os.path.exists(p):
            continue
        body = open(p, encoding='utf-8').read()
        missing = [b for b in bits if b not in body]
        check('%s still has all its parts' % f, not missing, missing)
        if f.endswith('.html'):
            check('%s brackets balance' % f,
                  body.count('{') == body.count('}'),
                  (body.count('{'), body.count('}')))


def test_tools():
    """Every tool must at least load - a typo here breaks a render."""
    for m in ('lvcommon', 'lvtext', 'lvmatch', 'lvonset', 'lvalign', 'lvbeat',
              'sync', 'render', 'studio', 'new_theme', 'transcribe', 'editor',
              'check', 'doctor'):
        try:
            __import__(m)
            check('the %s tool loads' % m, True)
        except Exception as e:
            check('the %s tool loads' % m, False, '%s: %s' % (type(e).__name__, e))


def test_commands():
    for sh in ('sync.sh', 'fix.sh', 'preview.sh', 'make.sh', 'new_theme.sh',
               'studio.sh', 'test.sh'):
        p = os.path.join(ROOT, sh)
        check('the %s command is there' % sh, os.path.exists(p))
        if os.path.exists(p):
            check('the %s command is allowed to run' % sh, os.access(p, os.X_OK))
    check('the README is there', os.path.exists(os.path.join(ROOT, 'README.md')))


def main():
    for fn in (test_themes, test_pages, test_tools, test_commands):
        try:
            fn()
        except Exception as e:
            FAIL.append((fn.__name__ + ' raised', '%s: %s' % (type(e).__name__, e)))
    for n, _d in PASS:
        print('  ok    %s' % n)
    for n, d in FAIL:
        print('  FAIL  %s%s' % (n, ('   -> %s' % (d,)) if d else ''))
    print('\n%d passed, %d failed' % (len(PASS), len(FAIL)))
    return 1 if FAIL else 0


if __name__ == '__main__':
    sys.exit(main())
