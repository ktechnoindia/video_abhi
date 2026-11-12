"""Checks the songs you actually have in the studio.

This does not need audio or a render - it reads the timings that are already
saved and makes sure nothing in them could show wrongly on screen.
Songs with no timings yet are skipped.
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, 'tools'))
SONGS = os.path.join(ROOT, 'songs')

PASS, FAIL, SKIP = [], [], []


def check(name, cond, detail=''):
    (PASS if cond else FAIL).append((name, detail))


def main():
    names = []
    if os.path.isdir(SONGS):
        names = [n for n in sorted(os.listdir(SONGS))
                 if os.path.isdir(os.path.join(SONGS, n)) and not n.startswith(('.', '_'))]
    if not names:
        print('  no songs yet - nothing to check')
        return 0

    for name in names:
        d = os.path.join(SONGS, name)
        tp = os.path.join(d, 'timings.json')
        if not os.path.exists(tp):
            SKIP.append(name)
            continue
        t = json.load(open(tp, encoding='utf-8'))
        lines = t.get('lines') or []
        dur = float(t.get('duration') or 0)
        tag = '%s:' % name

        check(tag + ' has lines', bool(lines))
        if not lines:
            continue
        check(tag + ' every line has words on it',
              all((l.get('text') or '').strip() for l in lines))
        check(tag + ' every line ends after it starts',
              all(l['end'] > l['start'] for l in lines),
              [l['text'] for l in lines if l['end'] <= l['start']][:3])
        check(tag + ' lines are in time order',
              all(b['start'] >= a['start'] for a, b in zip(lines, lines[1:])))
        overlaps = [(a['text'], b['text']) for a, b in zip(lines, lines[1:])
                    if b['start'] < a['end'] - 0.001]
        check(tag + ' no two lines are on screen at once', not overlaps, overlaps[:3])
        if dur:
            check(tag + ' no line runs past the end of the song',
                  all(l['end'] <= dur + 0.05 for l in lines),
                  [(l['text'], l['end'], dur) for l in lines if l['end'] > dur + 0.05][:3])
        short = [l['text'] for l in lines if l['end'] - l['start'] < 0.4]
        check(tag + ' no line flashes by too fast to read', not short, short[:3])

        secs = t.get('sections') or []
        if secs:
            check(tag + ' sections cover the song with no holes',
                  abs(secs[0]['start']) < 0.01
                  and all(abs(b['start'] - a['end']) < 0.01
                          for a, b in zip(secs, secs[1:])),
                  [(s['kind'], s['start'], s['end']) for s in secs])
            inside = [(s['kind'], l['text']) for s in secs if s['kind'] == 'break'
                      for l in lines if l['start'] >= s['start'] and l['end'] <= s['end']]
            check(tag + ' no sung line sits inside a music gap', not inside, inside[:3])

        for l in lines:
            ws = l.get('words') or []
            if not ws:
                continue
            check(tag + ' word timings stay inside their line',
                  ws[0]['start'] >= l['start'] - 0.06 and ws[-1]['end'] <= l['end'] + 0.06,
                  (l['text'], ws[0]['start'], l['start'], ws[-1]['end'], l['end']))
            check(tag + ' words are in order',
                  all(b['start'] >= a['start'] - 0.001 for a, b in zip(ws, ws[1:])),
                  l['text'])
            break           # one line per song is enough to catch a shape error

        flagged = [l for l in lines if l.get('check')]
        print('  ...   %s: %d lines, %d to check by ear, %s'
              % (name, len(lines), len(flagged),
                 '%d:%02d long' % (int(dur // 60), int(dur % 60)) if dur else 'length unknown'))

    for n, _d in PASS:
        print('  ok    %s' % n)
    for n, d in FAIL:
        print('  FAIL  %s%s' % (n, ('   -> %s' % (d,)) if d else ''))
    for n in SKIP:
        print('  --    %s: no timings yet, skipped' % n)
    print('\n%d passed, %d failed' % (len(PASS), len(FAIL)))
    return 1 if FAIL else 0


if __name__ == '__main__':
    sys.exit(main())
