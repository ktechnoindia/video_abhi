"""Check that every part of the lyric-video maker still works."""
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lvcommon as C

def main():
    good = True
    C.step('Checking your setup')

    def check(label, fn):
        nonlocal good
        try:
            detail = fn()
            C.ok('%-34s %s' % (label, detail or ''))
        except Exception as e:
            good = False
            print(C.C_ERR + ' FAIL ' + C.C_END + '%-34s %s' % (label, e))

    check('FFmpeg (makes the video)', lambda: subprocess.run(
        [C.FFMPEG, '-version'], capture_output=True, text=True, check=True
    ).stdout.splitlines()[0].split(' Copyright')[0])
    check('Python', lambda: sys.version.split()[0])

    def t_torch():
        import torch
        return 'torch %s, Apple GPU: %s' % (torch.__version__,
                                            'yes' if torch.backends.mps.is_available() else 'no (will use CPU)')
    check('demucs engine (torch)', t_torch)
    check('demucs (separates singing)', lambda: __import__('demucs').__name__ and 'ready')
    check('mlx-whisper (hears words)', lambda: __import__('mlx_whisper').__name__ and 'ready')
    check('rapidfuzz (matches lyrics)', lambda: 'v' + __import__('rapidfuzz').__version__)
    check('Devanagari transliteration', lambda: (
        'ok' if __import__('lvtext').skeleton('घोड़ो') ==
        __import__('lvtext').skeleton('ghodo') else 'MISMATCH'))

    def t_fonts():
        d = os.path.join(C.ROOT, 'fonts')
        n = [f for f in os.listdir(d) if f.endswith('.ttf')]
        if not n:
            raise RuntimeError('no .ttf files in fonts/')
        return '%d bundled (%s)' % (len(n), ', '.join(sorted(x.split('-')[0] for x in n)[:3]) + ' ...')
    check('Devanagari fonts (offline)', t_fonts)

    def t_browser():
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            b = pw.chromium.launch()
            v = b.version
            b.close()
        return 'Chromium ' + v
    check('Chromium (draws the frames)', t_browser)

    def t_themes():
        d = os.path.join(C.ROOT, 'themes')
        ts = sorted(x for x in os.listdir(d) if os.path.isdir(os.path.join(d, x)))
        out = []
        for t in ts:
            th = C.read_json(os.path.join(d, t, 'theme.json')) or {}
            out.append('%s(%d files)' % (t, len(th.get('files', []))))
        return ', '.join(out) or 'none'
    check('Themes', t_themes)

    def t_songs():
        d = os.path.join(C.ROOT, 'songs')
        ss = sorted(x for x in os.listdir(d) if os.path.isdir(os.path.join(d, x)))
        return '%d folder(s): %s' % (len(ss), ', '.join(ss))
    check('Songs', t_songs)

    print('')
    if good:
        C.ok('Everything is working.')
    else:
        C.warn('Something above needs attention - tell Claude what it says.')
    return 0 if good else 1


if __name__ == '__main__':
    sys.exit(main())
