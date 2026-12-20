"""Match the user's lyric lines onto a word-level speech transcript.

Bhajans repeat the mukhda many times while lyrics.txt usually lists it
once. So instead of walking the lyrics in order, we cut the TRANSCRIPT
into sung phrases and ask "which lyric line is this?" - a line may win
as many times as it is actually sung. A mild sequential bonus keeps the
ordinary verse-by-verse case honest.
"""
import re
from rapidfuzz import fuzz

import lvtext as T

GAP_SPLIT   = 0.42     # a pause this long ends a sung phrase
MAX_PHRASE  = 8.5      # seconds - force a split in long legato singing
MAX_WORDS   = 16
MIN_SCORE   = 56       # below this, the phrase is humming / music / noise
SEQ_BONUS   = 9
NEAR_BONUS  = 4
BREAK_GAP   = 3.5      # silence this long between lines = music break
MIN_SHOW    = 0.90     # never flash a line for less than this
INTRO_MIN   = 2.5
OUTRO_MIN   = 2.0
MIN_SECTION = 8.0      # shorter than this and the scene would only flash by


def looks_like_babble(text):
    """Speech models loop on instrumental passages and fades, producing
    things like 'prdada prdada prdada ...'. Those are not lyrics."""
    toks = [w for w in re.split(r'\s+', text.strip()) if w]
    if not toks:
        return True
    uniq = set(toks)
    if len(toks) >= 4 and len(uniq) == 1:
        return True
    if len(toks) >= 6 and len(uniq) <= max(2, len(toks) // 5):
        return True
    # one very long run-on "word" is also a loop
    longest = max(toks, key=len)
    if len(longest) > 34:
        return True
    return False


# ----------------------------------------------------------------- phrases
def build_phrases(words):
    """Group transcript words into sung phrases on pauses."""
    phrases, cur = [], []
    for w in words:
        if not str(w.get('word', '')).strip():
            continue
        if cur:
            gap = w['start'] - cur[-1]['end']
            too_long = (w['end'] - cur[0]['start']) > MAX_PHRASE
            if gap >= GAP_SPLIT or len(cur) >= MAX_WORDS or too_long:
                phrases.append(cur)
                cur = []
        cur.append(w)
    if cur:
        phrases.append(cur)
    out = []
    for ws in phrases:
        text = ' '.join(str(w['word']).strip() for w in ws)
        if looks_like_babble(text):
            continue
        if ws[-1]['end'] - ws[0]['start'] < 0.12:
            continue
        out.append({
            'words': ws,
            'text': text,
            'flat': T.flat(text),
            'start': ws[0]['start'],
            'end': ws[-1]['end'],
        })
    return out


# ------------------------------------------------------------------ scoring
def score(phrase_flat, line_flat):
    if not phrase_flat or not line_flat:
        return 0.0
    s = fuzz.ratio(phrase_flat, line_flat)
    if len(phrase_flat) >= 4 and len(line_flat) >= 4:
        # the phrase may be only part of the line, or the other way round
        s = max(s, fuzz.partial_ratio(phrase_flat, line_flat) * 0.90)
    s = max(s, fuzz.token_set_ratio(phrase_flat, line_flat) * 0.92)
    return float(s)


def best_line(phrase, lines, expect):
    best, best_s = None, -1.0
    for L in lines:
        s = score(phrase['flat'], L['flat'])
        if expect is not None:
            if L['index'] == expect:
                s += SEQ_BONUS
            elif abs(L['index'] - expect) <= 2:
                s += NEAR_BONUS
        if s > best_s:
            best, best_s = L, s
    return best, best_s


def try_split(phrase, lines, expect):
    """One phrase may hold two lyric lines sung without a pause.
    Returns [(line, sub_words), ...] or None."""
    ws = phrase['words']
    if len(ws) < 4:
        return None
    base_line, base_s = best_line(phrase, lines, expect)
    best = None
    for cut in range(2, len(ws) - 1):
        a_ws, b_ws = ws[:cut], ws[cut:]
        a = {'flat': T.flat(' '.join(str(w['word']) for w in a_ws))}
        b = {'flat': T.flat(' '.join(str(w['word']) for w in b_ws))}
        la, sa = best_line(a, lines, expect)
        lb, sb = best_line(b, lines, None if la is None else la['index'] + 1)
        if la is None or lb is None or la['index'] == lb['index']:
            continue
        combo = (sa + sb) / 2.0
        if combo > base_s + 7 and min(sa, sb) >= MIN_SCORE:
            if best is None or combo > best[0]:
                best = (combo, [(la, a_ws), (lb, b_ws)])
    return best[1] if best else None


# ------------------------------------------------------------------ matching
def match(lyric_blocks, words, duration, repeat_mode='auto'):
    """Returns (instances, sections, report)."""
    lines, bi = [], 0
    for b_i, blk in enumerate(lyric_blocks):
        for ln in blk['lines']:
            lines.append({
                'index': bi, 'text': ln, 'flat': T.flat(ln),
                'block': b_i, 'block_kind': blk.get('kind'),
                'block_num': blk.get('num'),
            })
            bi += 1
    lines = [L for L in lines if L['flat']]
    if not lines:
        raise SystemExit('lyrics.txt has no usable lines.')

    phrases = build_phrases(words)
    raw = []          # (line, start, end, words, score)
    expect = lines[0]['index']
    skipped = 0
    for ph in phrases:
        parts = try_split(ph, lines, expect)
        if parts:
            for L, ws in parts:
                sub = T.flat(' '.join(str(w['word']) for w in ws))
                raw.append((L, ws[0]['start'], ws[-1]['end'], ws, 100.0, sub))
                expect = L['index'] + 1
            continue
        L, s = best_line(ph, lines, expect)
        if L is None or s < MIN_SCORE:
            skipped += 1
            continue
        raw.append((L, ph['start'], ph['end'], ph['words'], s, ph['flat']))
        expect = L['index'] + 1

    # Merge neighbouring phrases that are the SAME line broken by a breath.
    # But a bhajan refrain is often sung straight through three or four
    # times. Those must stay separate instances, otherwise one short line
    # sits frozen on screen for fifteen seconds. A phrase that scores high
    # against the whole line is a fresh repetition; one that only matches
    # part of it is a continuation.
    merged = []
    for item in raw:
        L_i, st_i, en_i, ws_i, sc_i, flat_i = item
        if merged:
            pL, pstart, pend, pws, ps, pflat = merged[-1]
            if pL['index'] == L_i['index'] and (st_i - pend) < 1.1:
                whole = score(flat_i, L_i['flat'])
                covers = len(flat_i) >= 0.55 * max(1, len(L_i['flat']))
                is_repeat = whole >= 72 and covers
                if not is_repeat:
                    merged[-1] = (pL, pstart, en_i, pws + ws_i,
                                  max(ps, sc_i), pflat + flat_i)
                    continue
        merged.append(item)

    # tidy times
    inst = []
    for i, (L, st, en, ws, s, _flat) in enumerate(merged):
        en = max(en, st + 0.35)
        nxt = merged[i + 1][1] if i + 1 < len(merged) else duration
        en = min(max(en, st + MIN_SHOW), max(st + 0.4, nxt - 0.04))
        inst.append({
            'line_index': L['index'], 'text': L['text'],
            'start': round(st, 3), 'end': round(en, 3),
            'block': L['block'], 'confidence': round(min(100.0, s), 1),
            'words': [{'w': str(w['word']).strip(),
                       'start': round(w['start'], 3),
                       'end': round(w['end'], 3)} for w in ws
                      if str(w['word']).strip()],
        })

    if repeat_mode == 'once':
        seen, keep = set(), []
        for it in inst:
            if it['line_index'] in seen:
                continue
            seen.add(it['line_index'])
            keep.append(it)
        inst = keep

    counts = {}
    for it in inst:
        counts[it['line_index']] = counts.get(it['line_index'], 0) + 1
    unmatched = [L['text'] for L in lines if L['index'] not in counts]

    sections = build_sections(inst, lines, lyric_blocks, duration)
    report = {
        'phrases_found': len(phrases),
        'phrases_unmatched': skipped,
        'lines_in_lyrics': len(lines),
        'line_instances_placed': len(inst),
        'repeat_counts': {str(lines[k]['text'])[:46]: v
                          for k, v in sorted(counts.items()) if v > 1},
        'lyric_lines_never_found': unmatched,
        'mean_confidence': round(sum(i['confidence'] for i in inst) / max(1, len(inst)), 1),
    }
    return inst, sections, report


# ------------------------------------------------------------------ sections
def build_sections(inst, lines, blocks, duration):
    """intro / mukhda / antara N / break / outro, from the placed lines."""
    by_index = {L['index']: L for L in lines}

    # which block is the mukhda? the one whose lines repeat the most
    rep = {}
    for it in inst:
        b = by_index[it['line_index']]['block']
        rep[b] = rep.get(b, 0) + 1
    labelled = {b.get('kind') for b in blocks if b.get('kind')}
    mukhda_block = None
    if 'mukhda' in labelled:
        for bi, b in enumerate(blocks):
            if b.get('kind') == 'mukhda':
                mukhda_block = bi
                break
    elif rep:
        # most-repeated block, counting per unique line so a long verse
        # does not win just by being long
        per = {}
        for b, c in rep.items():
            nlines = max(1, len([L for L in lines if L['block'] == b]))
            per[b] = c / nlines
        mukhda_block = max(per, key=per.get) if max(per.values()) > 1.25 else None

    def kind_of(block_i):
        k = blocks[block_i].get('kind') if block_i < len(blocks) else None
        if k:
            return k
        if mukhda_block is not None and block_i == mukhda_block:
            return 'mukhda'
        return 'antara'

    secs = []
    antara_seen = {}
    for it in inst:
        b = by_index[it['line_index']]['block']
        k = kind_of(b)
        if secs:
            last = secs[-1]
            gap = it['start'] - last['end']
            if last['block'] == b and gap < BREAK_GAP:
                last['end'] = it['end']
                continue
            if gap >= BREAK_GAP:
                secs.append({'kind': 'break', 'block': None,
                             'start': last['end'], 'end': it['start'], 'label': 'Music'})
        secs.append({'kind': k, 'block': b, 'start': it['start'], 'end': it['end'],
                     'label': None})

    # Number the antaras by their ORDER IN lyrics.txt. Numbering by first
    # appearance in the song looks right until one stray mis-matched line
    # shows up early and shifts every number after it.
    antara_order = {}
    for bi, b in enumerate(blocks):
        if kind_of(bi) == 'antara':
            antara_order[bi] = len(antara_order) + 1
    for s in secs:
        if s['kind'] == 'antara' and s['block'] is not None:
            n = blocks[s['block']].get('num') or antara_order.get(s['block'], 1)
            s['label'] = 'Antara %d' % n
        elif s['label'] is None:
            s['label'] = s['kind'].capitalize()

    if not secs:
        return [{'kind': 'intro', 'label': 'Intro', 'start': 0.0, 'end': round(duration, 3)}]

    if secs[0]['start'] >= INTRO_MIN:
        secs.insert(0, {'kind': 'intro', 'label': 'Intro', 'block': None,
                        'start': 0.0, 'end': secs[0]['start']})
    else:
        secs[0]['start'] = 0.0
    if duration - secs[-1]['end'] >= OUTRO_MIN:
        secs.append({'kind': 'outro', 'label': 'Outro', 'block': None,
                     'start': secs[-1]['end'], 'end': round(duration, 3)})
    else:
        secs[-1]['end'] = round(duration, 3)

    # Round, then absorb very short sections. Every section boundary is a
    # scene change with a one-second crossfade, so a four-second section
    # makes the whole background flash to another picture and back.
    out = []
    for s in secs:
        s['start'] = round(max(0.0, s['start']), 3)
        s['end'] = round(min(duration, s['end']), 3)
        out.append({k: s[k] for k in ('kind', 'label', 'start', 'end')})

    # Every section boundary is a scene change with a one-second crossfade,
    # so a four-second section would make the background flash to another
    # picture and straight back. Short sections therefore have to go - but
    # HOW they go decides whether the video looks right:
    #
    #   * These bhajans sing a verse in short bursts with a three-second
    #     instrumental fill between them. Those fills are part of the verse,
    #     not scenes of their own, so a short gap between two pieces of the
    #     same verse is simply shared out between them.
    #   * A short SUNG part must never be swallowed by a gap, an intro or an
    #     outro, because the renderer reads those as "nothing is being sung
    #     here" and picks a background on that basis. It borrows the seconds
    #     it needs from the quiet section beside it instead, so both survive
    #     with the right name.
    SILENT = ('break', 'intro', 'outro')

    def length(x):
        return x['end'] - x['start']

    def sung(x):
        return x['kind'] not in SILENT

    def coalesce(lst):
        """Two sections of the same part of the song, side by side, are one."""
        res = []
        for sec in lst:
            if res and res[-1]['kind'] == sec['kind'] and res[-1]['label'] == sec['label']:
                res[-1]['end'] = sec['end']
                continue
            res.append(sec)
        return res

    def borrow(short, i):
        """Give a short sung section room by taking time from a quiet
        neighbour, without making that neighbour too short in its turn."""
        need = MIN_SECTION - length(short) + 0.001
        prev = out[i - 1] if i > 0 else None
        nxt = out[i + 1] if i + 1 < len(out) else None

        # An intro or an outro is at one end of the song, so a short one
        # cannot flash - it may go down to four seconds. A gap in the middle
        # has a scene either side of it and must stay a proper length.
        def floor(nb):
            return 4.0 if nb['kind'] in ('intro', 'outro') else MIN_SECTION

        for nb, side in ((prev, 'before'), (nxt, 'after')):
            if not nb or sung(nb) or length(nb) - floor(nb) < need:
                continue
            if side == 'before':
                nb['end'] = round(nb['end'] - need, 3)
                short['start'] = nb['end']
            else:
                nb['start'] = round(nb['start'] + need, 3)
                short['end'] = nb['start']
            return True
        if prev and nxt and not sung(prev) and not sung(nxt):
            half = need / 2.0
            if length(prev) - floor(prev) >= half and length(nxt) - floor(nxt) >= half:
                prev['end'] = round(prev['end'] - half, 3)
                short['start'] = prev['end']
                nxt['start'] = round(nxt['start'] + half, 3)
                short['end'] = nxt['start']
                return True
        return False

    def fold(keep, gone):
        """Join two neighbours into `keep`. A music gap never keeps its own
        name over words. A real intro or outro does keep its own name only
        when nothing is sung inside it."""
        if not sung(keep) and sung(gone):
            keep['kind'], keep['label'] = gone['kind'], gone['label']

    guard = 0
    while len(out) > 1 and guard < 400:
        guard += 1
        out = coalesce(out)

        # FIRST, anywhere in the song, a short fill between two sung parts is
        # shared out between them. Doing this before anything else matters:
        # once the pieces of a verse are joined up, the verse is long enough
        # on its own and nothing has to be taken from the intro.
        fill = next((k for k, x in enumerate(out)
                     if length(x) < MIN_SECTION and not sung(x)
                     and 0 < k < len(out) - 1
                     and sung(out[k - 1]) and sung(out[k + 1])), None)
        if fill is not None:
            f = out[fill]
            mid = round((f['start'] + f['end']) / 2.0, 3)
            out[fill - 1]['end'] = mid
            out[fill + 1]['start'] = mid
            out.pop(fill)
            continue

        i = next((k for k, x in enumerate(out) if length(x) < MIN_SECTION), None)
        if i is None:
            break
        s2 = out[i]
        prev = out[i - 1] if i > 0 else None
        nxt = out[i + 1] if i + 1 < len(out) else None

        # a short gap anywhere else: into whichever neighbour is longer
        if not sung(s2):
            if prev is not None and (nxt is None or length(prev) >= length(nxt)):
                prev['end'] = s2['end']
            else:
                nxt['start'] = s2['start']
            out.pop(i)
            continue

        # a short sung part: join it to a sung neighbour if there is one
        # the same part of the song next door: clearly one section
        twin = next((out[k] for k in (i - 1, i + 1)
                     if 0 <= k < len(out) and sung(out[k])
                     and out[k]['label'] == s2['label']), None)
        if twin is not None:
            twin['start'] = min(twin['start'], s2['start'])
            twin['end'] = max(twin['end'], s2['end'])
            out.pop(i)
            continue

        if borrow(s2, i):
            continue

        # a different part of the song next door - joining them loses a real
        # boundary, so this comes after borrowing, and the longer one wins
        other = [out[k] for k in (i - 1, i + 1)
                 if 0 <= k < len(out) and sung(out[k])]
        if other:
            nb = max(other, key=length)
            nb['start'] = min(nb['start'], s2['start'])
            nb['end'] = max(nb['end'], s2['end'])
            out.pop(i)
            continue

        # last resort: merge, and the words keep the name
        if prev is not None:
            fold(prev, s2)
            prev['end'] = s2['end']
            out.pop(i)
        else:
            fold(nxt, s2)
            nxt['start'] = s2['start']
            out.pop(i)

    out = coalesce(out)

    for i in range(len(out) - 1):
        out[i]['end'] = out[i + 1]['start']
    return out


# ------------------------------------------------------------------ subtitles
def srt_time(sec):
    sec = max(0.0, sec)
    h = int(sec // 3600); m = int((sec % 3600) // 60)
    s = int(sec % 60); ms = int(round((sec - int(sec)) * 1000))
    if ms == 1000:
        s, ms = s + 1, 0
    return '%02d:%02d:%02d,%03d' % (h, m, s, ms)


def write_srt(path, inst):
    with open(path, 'w', encoding='utf-8') as f:
        for i, it in enumerate(inst, 1):
            f.write('%d\n%s --> %s\n%s\n\n' % (
                i, srt_time(it['start']), srt_time(it['end']), it['text']))


def rebuild_sections(edited_lines, blocks, duration):
    """After hand-editing in the tap-along editor, work out the sections
    again from the corrected line times."""
    index, lines = {}, []
    i = 0
    for b_i, blk in enumerate(blocks):
        for ln in blk['lines']:
            lines.append({'index': i, 'text': ln, 'flat': T.flat(ln), 'block': b_i,
                          'block_kind': blk.get('kind'), 'block_num': blk.get('num')})
            index.setdefault(T.flat(ln), i)
            i += 1
    inst = []
    for L in sorted(edited_lines, key=lambda x: x['start']):
        f = T.flat(L.get('text', ''))
        li = index.get(f)
        if li is None and lines:                    # nearest by fuzzy skeleton
            best, bs = None, -1
            for c in lines:
                s = score(f, c['flat'])
                if s > bs:
                    best, bs = c, s
            li = best['index'] if best and bs >= 50 else 0
        d = dict(L)
        d['line_index'] = li if li is not None else 0
        inst.append(d)
    if not lines:
        return [{'kind': 'mukhda', 'label': 'All', 'start': 0.0, 'end': round(duration, 3)}]
    return build_sections(inst, lines, blocks, duration)


MIN_ON_SCREEN = 0.60


def tidy_lines(lines, duration):
    """Sort lines, stop them overlapping, and make sure none flashes by.

    The browser editor does this too, but doing it here as well means a
    timings.json edited by hand can never put two lines on screen at once.
    """
    out = sorted((dict(l) for l in lines), key=lambda x: float(x['start']))
    for i, l in enumerate(out):
        st = max(0.0, float(l['start']))
        en = float(l.get('end') or 0)
        nxt = float(out[i + 1]['start']) if i + 1 < len(out) else duration
        if en <= st:
            en = st + 2.0
        en = max(en, st + MIN_ON_SCREEN)
        # never overlap the next line - this rule wins over the minimum
        # time on screen, or two lines print on top of each other
        en = min(en, max(st + 0.12, nxt - 0.04))
        l['start'], l['end'] = round(st, 3), round(en, 3)
        if l.get('words'):
            l['words'] = [w for w in l['words'] if l['start'] - 0.5 <= w['start'] <= l['end'] + 0.5]
    return out


def drop_impossible(lines, log=None):
    """Remove placements nobody could have sung.

    Forced alignment sometimes squeezes a whole line into a fraction of a
    second. Half a second is not enough to sing five words, so such a
    placement is an artefact, not a line.
    """
    keep, dropped = [], []
    for l in lines:
        n = max(1, len(str(l.get('text', '')).split()))
        per = (l['end'] - l['start']) / n
        conf = l.get('confidence', 100)
        if per < 0.16 or (per < 0.26 and conf < 82):
            dropped.append(l)
        else:
            keep.append(l)
    if log and dropped:
        for d in dropped:
            log('dropped an impossible placement at %d:%02d (%.1fs for %d words) - %s'
                % (d['start'] // 60, d['start'] % 60, d['end'] - d['start'],
                   len(str(d['text']).split()), str(d['text'])[:34]))
    return keep, dropped


# Two independent answers to "when is this line sung" are compared at the
# end of a sync: the transcript's (what the listening model thought it heard,
# and when) and the forced aligner's (told the words, it finds them in the
# voice track). They work completely differently, so agreement is real
# evidence.
#
# But they do not agree to the same precision. Measured on a real bhajan, the
# typical distance between them is about a second, because the transcript
# times a whole phrase loosely while the aligner locks onto the attack of the
# voice. Flagging at half a second would therefore mark half the song and
# tell you nothing. What IS worth your ear is a line the two methods put in
# completely different places - several seconds apart - because that means
# the line was matched to the wrong piece of singing, not merely timed
# loosely.
GROSS_LOW = 4.0          # below this, it is just the transcript being coarse
GROSS_HIGH = 20.0        # above this, the first pass never found this repeat
                         # at all, which the "how" label already says


def second_opinion(lines, first_pass, log=None):
    """Compare the two timings and mark the lines that badly disagree.

    This changes no timing at all. It only marks lines for checking.
    """
    before = {}
    for it in first_pass:
        li = it.get('line_index')
        if li is not None:
            before.setdefault(li, []).append(float(it['start']))
    n = 0
    for l in lines:
        li = l.get('line_index')
        opts = before.get(li)
        if li is None or not opts:
            continue
        # a mukhda is sung many times, so compare against the nearest
        # first-pass placement rather than the first one in the list
        gap = min(abs(t - l['start']) for t in opts)
        l['agree'] = round(gap, 3)
        if GROSS_LOW <= gap <= GROSS_HIGH:
            l['disagree'] = True
            n += 1
    if log and n:
        log('Second opinion: %d line(s) placed very differently by the two '
            'methods - marked for you to check.' % n)
    return n


# A different kind of second opinion, for lines laid down by the
# whole-song pass: does what the listening model heard at that moment read
# like the line placed there? It never saw the alignment, so agreement is
# independent evidence. Measured on a real bhajan this agreed on 67 of the
# 72 lines where it heard anything at all; the five it disagreed on were
# the five a person would want to check.
HEARD_BEFORE = 0.6       # the transcript tends to start a word a touch early
HEARD_AFTER = 0.3
HEARD_MIN = 4            # fewer letters than this heard is no evidence
HEARD_BAD = 50           # below this, it heard different words


def witness(lines, words, log=None, more=()):
    """Compare each line with the transcript words heard during it.

    `words` is one listener's transcript; `more` can add others. The best
    agreement among them counts: the large model writes a repeated line
    only once, so at the second and third time it is sung it has heard
    nothing, while the small model writes every repeat.

    Sets 'heard' (0-100, or None when no listener heard anything there) and
    marks a clear disagreement. Changes no timing.
    """
    n = 0
    listeners = [words] + [m for m in more if m]
    want_of = lambda l: T.flat(l.get('text', ''))
    for l in lines:
        st, en = float(l['start']), float(l['end'])
        want = want_of(l)
        best = None
        for ws in listeners:
            got = ''.join(T.flat(w.get('word', '')) for w in ws
                          if st - HEARD_BEFORE <= float(w['start']) <= en + HEARD_AFTER)
            if len(got) < HEARD_MIN or not want:
                continue
            a = fuzz.partial_ratio(want, got) if len(got) >= len(want) else fuzz.ratio(want, got)
            best = a if best is None else max(best, a)
        l['heard'] = None if best is None else round(float(best), 1)
        l.pop('misheard', None)
        if best is not None and best < HEARD_BAD:
            l['misheard'] = True
            n += 1
    if log and n:
        log('Second opinion: at %d line(s) the listening model heard different '
            'words - marked for you to check.' % n)
    return n


def label_confidence(lines):
    """Attach a plain-English quality label to every placed line."""
    for l in lines:
        if l.get('regrouped'):
            how = 'placed by re-laying the lines around it'
        elif l.get('roomed'):
            how = 'placed by moving the next line later'
        elif l.get('filled'):
            how = 'filled into a gap where it had been skipped'
        elif l.get('whole'):
            how = 'laid onto the song in your sung order'
        elif l.get('recovered'):
            how = 'found by alignment (the transcript missed it)'
        elif l.get('aligned'):
            how = 'locked onto the audio'
        else:
            how = 'rough timing only - not locked onto the audio'
        conf = float(l.get('confidence', 0) or 0)
        n = max(1, len(str(l.get('text', '')).split()))
        whole = bool(l.get('whole'))
        per = (l['end'] - l['start']) / n
        reasons = []
        if not l.get('aligned'):
            reasons.append('not locked onto the audio')
        # The one-pass aligner's own score does not tell a right line from
        # a wrong one: on a real song, lines both listeners confirmed word
        # for word scored as low as 0.01. So for those lines what counts is
        # what was heard - and hearing nothing at all is worth a check.
        if whole:
            if l.get('heard', 0) is None:
                reasons.append('nothing was heard here to check it against')
        elif conf < 60:
            reasons.append('low match score')
        if per < 0.26:
            reasons.append('very short for its number of words')
        if per > 2.2:
            reasons.append('stays on screen a long time')
        if l.get('misheard'):
            reasons.append('different words were heard here')
        if l.get('disagree'):
            reasons.append('the two timing methods put this line %.1fs apart'
                           % float(l.get('agree') or 0))
        l['how'] = how
        l['check'] = bool(reasons)
        l['why'] = ', '.join(reasons)
    return lines


def enforce_order(lines, lyric_lines, log=None):
    """Remove a line that interrupts an otherwise smooth run.

    Being cautious here matters. In a bhajan the lyric numbers genuinely
    go backwards every time a verse repeats, so "it went backwards" is
    NOT evidence of a mistake on its own. Only one shape is safe to act
    on: a single line that breaks a run which continues correctly either
    side of it, e.g. 5, 6, 3, 7 - the 3 is wrong, and taking it out
    leaves 5, 6, 7.
    """
    block_of = {L['index']: L.get('block', 0) for L in lyric_lines}
    lines = sorted(lines, key=lambda x: x['start'])
    out, dropped = [], []
    for k, l in enumerate(lines):
        li = l.get('line_index')
        prev = lines[k - 1] if k > 0 else None
        nxt = lines[k + 1] if k + 1 < len(lines) else None
        if li is None or prev is None or nxt is None:
            out.append(l)
            continue
        pi, ni = prev.get('line_index'), nxt.get('line_index')
        if pi is None or ni is None:
            out.append(l)
            continue
        same = (block_of.get(pi) == block_of.get(li) == block_of.get(ni))
        interrupts = (li < pi and ni == pi + 1)      # 5, 3, 6  ->  the 3 is wrong
        close = (nxt['start'] - prev['end']) < 5.0
        weak = l.get('confidence', 100) < 80
        if same and interrupts and close and weak:
            dropped.append(l)
            continue
        out.append(l)
    if log and dropped:
        for d in dropped:
            log('removed a line that interrupted the run at %d:%02d (%s)'
                % (d['start'] // 60, d['start'] % 60, str(d['text'])[:34]))
    return out, dropped


def lrc_time(sec):
    sec = max(0.0, sec)
    m = int(sec // 60)
    rest = sec - m * 60
    return '[%02d:%05.2f]' % (m, rest)


def write_lrc(path, lines, info=None):
    """Write an .lrc file - the format karaoke players and many music
    apps read. Word-level timings go in too where we have them."""
    info = info or {}
    with open(path, 'w', encoding='utf-8') as f:
        if info.get('title'):
            f.write('[ti:%s]\n' % info['title'])
        if info.get('singer'):
            f.write('[ar:%s]\n' % info['singer'])
        f.write('[re:Lyric Video Studio]\n\n')
        for l in sorted(lines, key=lambda x: x['start']):
            words = l.get('words') or []
            if len(words) > 1:
                body = ''.join('<%s>%s ' % (lrc_time(w['start'])[1:-1], w['w'])
                               for w in words).strip()
                f.write('%s%s\n' % (lrc_time(l['start']), body))
            else:
                f.write('%s%s\n' % (lrc_time(l['start']), l['text']))
