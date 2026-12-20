"""Checks the parts that decide what you see on screen.

Run with:   ./test.sh

These cover the logic that has actually broken during development:
text matching, line placement, overlaps, ordering and the file formats.
None of them need audio or a render, so the whole suite is quick.
"""
import os
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), 'tools'))

import lvtext as T          # noqa: E402
import lvmatch as M         # noqa: E402

PASS, FAIL = [], []


def check(name, cond, detail=''):
    (PASS if cond else FAIL).append((name, detail))


def words(text, t0, step=0.35):
    out, t = [], t0
    for w in text.split():
        out.append({'word': w, 'start': round(t, 2), 'end': round(t + step - 0.05, 2)})
        t += step
    return out


# ---------------------------------------------------------------- text
def test_text():
    check('Devanagari and Roman reduce to the same skeleton',
          T.skeleton('घोड़ो') == T.skeleton('ghodo') != '')
    check('long and short vowels do not matter',
          T.skeleton('ghoda') == T.skeleton('ghodo'))
    check('जय and jai match',
          T.norm_line('जय बाबा री') == T.norm_line('jai baba ri'))
    check('Marwari spelling variants match',
          T.norm_line('रुणिचा रा धणी') == T.norm_line('runicha ra dhani'))
    check('a section header is recognised',
          T.parse_section_header('[antara 2]') == ('antara', 2))
    check('a Devanagari header is recognised',
          T.parse_section_header('[मुखड़ा]') == ('mukhda', None))
    check('an ordinary lyric line is not mistaken for a header',
          T.parse_section_header('जय जय रूणीचे रा धणिया') is None)

    blocks = T.parse_lyrics('[मुखड़ा]\nपहली\nदूसरी\n\n[अंतरा 1]\nतीसरी\n')
    check('blocks are split on blank lines and headers',
          len(blocks) == 2 and blocks[0]['kind'] == 'mukhda'
          and blocks[1]['num'] == 1 and len(blocks[1]['lines']) == 1,
          repr(blocks))


# ---------------------------------------------------------------- matching
def test_matching():
    blocks = T.parse_lyrics('jai baba ri\nrunicha ra dhani\n\nmhara baba ramdev\nnejo lehrave')
    w = (words('jai baba ri', 2.0) + words('runicha ra dhani', 3.4)
         + words('mhara baba ramdev', 9.0) + words('nejo lehrave', 10.8)
         + words('jai baba ri', 16.0) + words('runicha ra dhani', 17.4))
    inst, sections, report = M.match(blocks, w, 24.0)
    texts = [i['text'] for i in inst]
    check('a mukhda written once is placed every time it is sung',
          texts.count('jai baba ri') == 2, texts)
    check('lines come out in time order',
          all(b['start'] >= a['start'] for a, b in zip(inst, inst[1:])))
    check('confidence never exceeds 100',
          all(i['confidence'] <= 100 for i in inst))


def test_sections():
    """Sections decide the background scenes, so a music gap must never be
    named over a part that is actually sung."""
    blocks = T.parse_lyrics('[mukhda]\njai baba ri\nrunicha ra dhani\n\n'
                            '[antara 1]\nmhara baba ramdev\nnejo lehrave\n')
    # three seconds a line, so each part is long enough to be its own scene
    w = (words('jai baba ri', 2.0) + words('runicha ra dhani', 5.0)
         + words('jai baba ri', 8.0) + words('runicha ra dhani', 11.0)
         + words('mhara baba ramdev', 24.0) + words('nejo lehrave', 27.0)
         + words('mhara baba ramdev', 30.0) + words('nejo lehrave', 33.0)
         + words('jai baba ri', 46.0) + words('runicha ra dhani', 49.0)
         + words('jai baba ri', 52.0) + words('runicha ra dhani', 55.0))
    inst, sections, _r = M.match(blocks, w, 70.0)
    kinds = [s['kind'] for s in sections]
    check('the mukhda and the verse are separate sections',
          'mukhda' in kinds and 'antara' in kinds, kinds)
    check('the music gap between them is a section',
          'break' in kinds, kinds)
    check('sections cover the song with no holes',
          abs(sections[0]['start']) < 0.001
          and abs(sections[-1]["end"] - 70.0) < 0.01
          and all(abs(b['start'] - a['end']) < 0.001
                  for a, b in zip(sections, sections[1:])),
          [(s['kind'], s['start'], s['end']) for s in sections])
    bad = [(s['kind'], l['text']) for s in sections if s['kind'] == 'break'
           for l in inst if l['start'] >= s['start'] and l['end'] <= s['end']]
    check('no sung line sits inside a section marked as a music gap', not bad, bad)

    # a short opening mukhda used to come out named as a music gap
    short = T.parse_lyrics('jai baba ri\n\nmhara baba ramdev\nnejo lehrave\n')
    w2 = (words('jai baba ri', 1.0)
          + words('mhara baba ramdev', 20.0) + words('nejo lehrave', 22.0)
          + words('mhara baba ramdev', 24.0) + words('nejo lehrave', 26.0))
    inst2, sections2, _r2 = M.match(short, w2, 40.0)
    first = sections2[0]
    sung_in_first = [l for l in inst2 if l['start'] < first['end']]
    check('a short opening line keeps its own section name',
          not (sung_in_first and first['kind'] == 'break'),
          (first['kind'], first['start'], first['end']))

    # a line that is in the lyrics but never sung must be reported
    blocks2 = T.parse_lyrics('jai baba ri\nnever sung at all here')
    inst2, _s2, rep2 = M.match(blocks2, words('jai baba ri', 1.0), 10.0)
    check('a line that is never sung is reported as missing',
          'never sung at all here' in rep2['lyric_lines_never_found'],
          rep2['lyric_lines_never_found'])


# ---------------------------------------------------------------- tidying
def test_tidy():
    lines = [
        {'text': 'one two three', 'start': 1.0, 'end': 5.0},
        {'text': 'four five', 'start': 2.0, 'end': 6.0},      # overlaps
        {'text': 'six', 'start': 7.0, 'end': 7.01},           # too short
    ]
    out = M.tidy_lines(lines, 20.0)
    check('tidying removes every overlap',
          all(b['start'] >= a['end'] - 0.001 for a, b in zip(out, out[1:])),
          [(l['start'], l['end']) for l in out])
    check('tidying never makes a line end before it starts',
          all(l['end'] > l['start'] for l in out))

    # the no-overlap rule must win over the minimum time on screen
    tight = [{'text': 'aaa bbb', 'start': 1.0, 'end': 3.0},
             {'text': 'ccc', 'start': 1.2, 'end': 2.0}]
    out2 = M.tidy_lines(tight, 10.0)
    check('a minimum display time never creates an overlap',
          out2[0]['end'] <= out2[1]['start'] + 0.001,
          [(l['start'], l['end']) for l in out2])


def test_impossible():
    lines = [
        {'text': 'a b c d e', 'start': 1.0, 'end': 1.2, 'confidence': 70},   # 0.04s/word
        {'text': 'good line here', 'start': 3.0, 'end': 5.0, 'confidence': 90},
    ]
    keep, dropped = M.drop_impossible(lines)
    check('a line too short to be sung is dropped',
          len(dropped) == 1 and dropped[0]['text'] == 'a b c d e')
    check('a sensible line is kept', len(keep) == 1)


def test_order():
    lyric = [{'index': i, 'text': 't%d' % i, 'block': 0} for i in range(8)]
    good = [{'line_index': 4, 'text': 't4', 'start': 1.0, 'end': 1.8, 'confidence': 90},
            {'line_index': 2, 'text': 't2', 'start': 2.0, 'end': 2.6, 'confidence': 50},
            {'line_index': 5, 'text': 't5', 'start': 3.0, 'end': 3.8, 'confidence': 90}]
    out, dropped = M.enforce_order(good, lyric)
    check('a line that interrupts a run is removed',
          len(dropped) == 1 and dropped[0]['line_index'] == 2)

    # a genuine verse repeat must NOT be removed
    repeat = [{'line_index': 6, 'text': 't6', 'start': 1.0, 'end': 2.0, 'confidence': 95},
              {'line_index': 0, 'text': 't0', 'start': 9.0, 'end': 10.0, 'confidence': 95},
              {'line_index': 1, 'text': 't1', 'start': 11.0, 'end': 12.0, 'confidence': 95}]
    out2, dropped2 = M.enforce_order(repeat, lyric)
    check('a verse starting again is not mistaken for an error',
          not dropped2, dropped2)


def test_labels():
    lines = [
        {'text': 'a b c', 'start': 1.0, 'end': 2.5, 'confidence': 95, 'aligned': True},
        {'text': 'd e f', 'start': 3.0, 'end': 4.5, 'confidence': 40, 'aligned': True},
        {'text': 'g h i', 'start': 5.0, 'end': 6.5, 'confidence': 90},
    ]
    M.label_confidence(lines)
    check('a confident aligned line is not flagged', not lines[0]['check'])
    check('a low score is flagged', lines[1]['check'] and 'low match' in lines[1]['why'])
    check('a line that was never aligned is flagged', lines[2]['check'])


# ---------------------------------------------------------------- files
def test_second_opinion():
    """The two timing methods are compared, but only a big disagreement
    counts - they routinely differ by about a second."""
    lines = [{'line_index': 0, 'text': 'a b', 'start': 10.0, 'end': 11.0},
             {'line_index': 1, 'text': 'c d', 'start': 20.0, 'end': 21.0},
             {'line_index': 2, 'text': 'e f', 'start': 30.0, 'end': 31.0},
             {'line_index': 0, 'text': 'a b', 'start': 50.0, 'end': 51.0}]
    first = [{'line_index': 0, 'start': 11.2},     # 1.2s - normal, ignore
             {'line_index': 1, 'start': 28.0},     # 8s   - flag
             {'line_index': 2, 'start': 95.0},     # 65s  - never found, ignore
             {'line_index': 0, 'start': 49.8}]
    n = M.second_opinion(lines, first)
    check('a normal second-or-so difference is not flagged',
          not lines[0].get('disagree'), lines[0].get('agree'))
    check('a line put somewhere else entirely is flagged',
          lines[1].get('disagree') is True, lines[1].get('agree'))
    check('a line the first pass never found is not called a disagreement',
          not lines[2].get('disagree'), lines[2].get('agree'))
    check('a repeated line is compared with its nearest match, not the first',
          abs(lines[3]['agree'] - 0.2) < 0.001, lines[3].get('agree'))
    check('only the bad one is counted', n == 1, n)

    M.label_confidence(lines)
    check('the disagreement is explained in plain words',
          'apart' in lines[1]['why'], lines[1]['why'])
    check('the second opinion never changes a timing',
          lines[1]['start'] == 20.0 and lines[1]['end'] == 21.0)


def test_files():
    lines = [{'text': 'जय बाबा री', 'start': 1.5, 'end': 3.25,
              'words': [{'w': 'जय', 'start': 1.5, 'end': 2.0},
                        {'w': 'बाबा', 'start': 2.0, 'end': 2.6},
                        {'w': 'री', 'start': 2.6, 'end': 3.25}]}]
    with tempfile.TemporaryDirectory() as d:
        srt = os.path.join(d, 'x.srt')
        M.write_srt(srt, lines)
        body = open(srt, encoding='utf-8').read()
        check('the subtitle file has the right timestamps',
              '00:00:01,500 --> 00:00:03,250' in body, body)
        check('the subtitle file keeps Devanagari', 'जय बाबा री' in body)

        lrc = os.path.join(d, 'x.lrc')
        M.write_lrc(lrc, lines, {'title': 'T', 'singer': 'S'})
        body2 = open(lrc, encoding='utf-8').read()
        check('the lrc has a line timestamp', '[00:01.50]' in body2, body2)
        check('the lrc has word timings', '<00:02.00>' in body2, body2)


def test_onsets():
    import lvonset
    lines = [{'text': 'a b', 'start': 1.00, 'end': 2.0, 'words':
              [{'w': 'a', 'start': 1.0, 'end': 1.4}, {'w': 'b', 'start': 1.4, 'end': 2.0}]},
             {'text': 'c d', 'start': 5.00, 'end': 6.0, 'words': []}]
    onsets = [1.12, 4.90, 30.0]
    out, moved = lvonset.snap([dict(l) for l in lines], onsets)
    check('a line is pulled onto a nearby vocal onset',
          abs(out[0]['start'] - 1.12) < 0.001, out[0]['start'])
    check('word timings move with the line',
          abs(out[0]['words'][0]['start'] - 1.12) < 0.001)
    check('a line is not dragged to a distant onset',
          abs(out[1]['start'] - 4.90) < 0.001, out[1]['start'])

    far = [{'text': 'x', 'start': 10.0, 'end': 11.0}]
    out2, moved2 = lvonset.snap(far, [12.0])
    check('an onset outside the window is ignored', moved2 == 0)

    shift, agree = lvonset.measure_offset(
        [{'start': 1.0}, {'start': 2.0}, {'start': 3.0}, {'start': 4.0}, {'start': 5.0}],
        [1.2, 2.2, 3.2, 4.2, 5.2])
    check('a consistent offset across the song is detected',
          abs(shift - 0.2) < 0.02 and agree >= 4, (shift, agree))


def test_config():
    import lvcommon as C
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, 'song.json'), 'w').write('{"title": "T", "format": "youtube"}')
        cfg = C.load_config(d)
        check('settings fall back to sensible defaults',
              cfg['theme'] and cfg['motion'] in ('calm', 'still', 'full'))
        check('the title is read', cfg['title'] == 'T')
        open(os.path.join(d, 'song.json'), 'w').write(
            '{"lyrics_font": "Comic Sans", "lyrics_color": "red", "karaoke_color": "#FF6A3D"}')
        cfg = C.load_config(d)
        check('an unknown lettering falls back to the theme\'s own', cfg['lyrics_font'] == '')
        check('a colour that is not #RRGGBB falls back to the usual one', cfg['lyrics_color'] == '')
        check('a proper colour is kept', cfg['karaoke_color'] == '#FF6A3D')
    check('wide and tall sizes are right',
          C.frame_size('youtube') == (1920, 1080) and C.frame_size('shorts') == (1080, 1920))


def test_names():
    """The Studio must refuse names that could escape the songs folder."""
    sys.path.insert(0, os.path.join(os.path.dirname(HERE), 'tools'))
    import re
    SAFE = re.compile(r'^[A-Za-z0-9][A-Za-z0-9 _-]{0,60}$')
    for bad in ('../escape', '/etc/passwd', '..', '.hidden', 'a/b', ''):
        check('rejects the unsafe name %r' % bad, not SAFE.match(bad))
    for good in ('my-song', 'Song 2', 'a_b-c'):
        check('accepts the ordinary name %r' % good, bool(SAFE.match(good)))


# ---------------------------------------------------------------- written out as sung
SUNG = """# जय जय रूणीचे रा धणिया

### [अंतरा 1]
रामा कहूँ के रामदेव
हीरा कहूँ के लाल

### [मुखड़ा / कोरस]
जय जय रूणीचे रा धणिया
मारो हेलो सुणो जी रामा
पीर जी
सुणो जी रामा
पीर जी

### [अंतरा 2]
घर-घर होवे पूजा थारी
गाम-गाम जस गावे जी

जय जय रूणीचे रा धणिया
मारो हेलो सुणो जी रामा
पीर जी
मारो हेलो
"""


def test_sung_order():
    check('a pasted "### [अंतरा 1]" heading is recognised',
          T.parse_section_header('### [अंतरा 1]') == ('antara', 1))
    check('"[मुखड़ा / कोरस]" is recognised as the mukhda',
          T.parse_section_header('[मुखड़ा / कोरस]') == ('mukhda', None))
    blocks = T.parse_lyrics(SUNG)
    every = [ln for b in blocks for ln in b['lines']]
    check('a "# title" line is not put on screen',
          every[0] == 'रामा कहूँ के रामदेव', every[:1])
    order = T.sung_order(blocks)
    check('a song written out as sung is recognised',
          order is not None and len(order) == len(every))
    once = T.parse_lyrics('[मुखड़ा]\nमारो हेलो सुणो जी रामा\nपीर जी\nसुणो जी रामा\nपीर जी\n')
    check('one line said twice inside a mukhda is NOT taken as written out',
          T.sung_order(once) is None)
    check('a file with each line once is left exactly as it is',
          T.unique_blocks(once) == once)
    u = T.unique_blocks(blocks)
    kinds = [(b['kind'], b.get('num')) for b in u]
    check('written out as sung -> one block per section',
          kinds == [('antara', 1), ('mukhda', None), ('antara', 2)], kinds)
    check('each different line appears once',
          sum(len(b['lines']) for b in u) == 9, [b['lines'] for b in u])
    check('a new line inside a repeated mukhda joins the mukhda',
          'मारो हेलो' in u[1]['lines'], u[1]['lines'])


def test_witness():
    lines = [{'text': 'जो कोई लेवे नाम धणी रो', 'start': 10.0, 'end': 12.0},
             {'text': 'मनचाहा फल पावे जी', 'start': 20.0, 'end': 22.0},
             {'text': 'हे रामसा पीर थारी', 'start': 30.0, 'end': 32.0}]
    heard = (words('जो कोई लेवे आम धणी रो', 10.0) + words('घर घर होवे पूजा थारी', 20.0))
    n = M.witness(lines, heard)
    check('words heard that match the line count as agreement',
          (lines[0]['heard'] or 0) >= 70 and not lines[0].get('misheard'), lines[0])
    check('different words heard there are marked',
          lines[1].get('misheard') is True and n == 1, lines[1])
    check('nothing heard is no evidence either way',
          lines[2]['heard'] is None and not lines[2].get('misheard'), lines[2])
    # the large listener skipped a repeat that the second listener heard
    rep = [{'text': 'मारो हेलो सुणो जी रामा', 'start': 40.0, 'end': 42.0, 'whole': True, 'aligned': True, 'confidence': 1.0}]
    M.witness(rep, [], more=[words('मारो हेलो सुनो जी रामा', 40.0)])
    M.label_confidence(rep)
    check('a repeat heard only by the second listener still counts as heard',
          (rep[0]['heard'] or 0) >= 70 and not rep[0]['check'], rep[0])
    check('a one-pass line is not flagged just for a low aligner score',
          'low match score' not in rep[0]['why'], rep[0]['why'])
    alone = [{'text': 'जय रामदेव', 'start': 60.0, 'end': 61.0, 'whole': True, 'aligned': True}]
    M.witness(alone, [], more=[[]])
    M.label_confidence(alone)
    check('a line nobody heard at all is put on the list to check',
          alone[0]['check'] and 'nothing was heard' in alone[0]['why'], alone[0].get('why'))
    M.label_confidence(lines)
    check('a misheard line is put on the list to check',
          lines[1]['check'] and 'different words' in lines[1]['why'], lines[1].get('why'))


def test_listening():
    import sync as S
    import transcribe as TR
    # what the model returns for one piece, as mlx-whisper shapes it
    res = {'segments': [{'start': 0, 'end': 9, 'words': [
        {'word': ' रामा', 'start': 0.0, 'end': 0.5, 'probability': 0.9},
        {'word': ' कहूं', 'start': 0.5, 'end': 1.0, 'probability': 0.9},
        {'word': ' 맞는', 'start': 1.0, 'end': 1.5, 'probability': 0.2},
        {'word': ' maro', 'start': 1.5, 'end': 2.0, 'probability': 0.3},
        {'word': ' के', 'start': 2.0, 'end': 2.4, 'probability': 0.8}]}]}
    got, dropped = S._piece_words(res, 10.0)
    check('Korean letters in a Hindi song are dropped', all('맞' not in g['word'] for g in got))
    check('a Hindi line written in English letters is dropped', all(g['word'] != 'maro' for g in got))
    check('the piece\'s words are put back at their place in the song',
          got and got[0]['start'] == 10.0, got[:1])
    check('two junk words dropped, three kept', dropped == 2 and len(got) == 3, (dropped, len(got)))
    loop = {'segments': [{'start': 0, 'end': 9, 'words': [
        {'word': ' द', 'start': i * 0.3, 'end': i * 0.3 + 0.2, 'probability': 0.3} for i in range(20)]}]}
    lg, _ = S._piece_words(loop, 0)
    check('a syllable repeated over and over is cut to three', len(lg) == 3, len(lg))
    check('a looping piece is recognised as garbled', S._piece_ok(lg) < S.PIECE_GOOD, S._piece_ok(lg))
    check('a good piece is not', S._piece_ok(got) >= S.PIECE_GOOD, S._piece_ok(got))

    ws = [{'word': w, 'start': t, 'end': t + 0.4} for w, t in
          [('रामा', 0), ('कहूं', 0.4), ('के', 0.8), ('रामदेव।', 1.2),
           ('हीरा', 1.6), ('कहूं', 2.0), ('के', 2.4), ('लाल', 2.8),
           ('जाणे', 9.0), ('मिलिया', 9.4)]]
    d = TR.draft_lines(ws, 2.5).split('\n')
    check('a draft line ends where the model ended the phrase', d[0] == 'रामा कहूं के रामदेव', d[:2])
    check('a music gap in the draft leaves a blank line', '' in d and d[-2] == 'जाणे मिलिया', d)


def main():
    for fn in (test_text, test_matching, test_sections, test_tidy, test_impossible, test_order,
               test_labels, test_second_opinion, test_files, test_onsets, test_config, test_names,
               test_sung_order, test_witness, test_listening):
        try:
            fn()
        except Exception as e:
            FAIL.append((fn.__name__ + ' raised', '%s: %s' % (type(e).__name__, e)))

    for name, _d in PASS:
        print('  ok    %s' % name)
    for name, d in FAIL:
        print('  FAIL  %s%s' % (name, ('   -> %s' % (d,)) if d else ''))
    print('\n%d passed, %d failed' % (len(PASS), len(FAIL)))
    return 1 if FAIL else 0


if __name__ == '__main__':
    sys.exit(main())
