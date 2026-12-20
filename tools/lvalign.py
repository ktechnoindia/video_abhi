"""Forced alignment: lock the user's OWN lyrics onto the audio.

Transcription asks "what words are being sung?" and can mishear, loop or
skip whole verses. Forced alignment asks the easier question: "here are
the exact words - where does each one fall?" It cannot invent a word and
it cannot drop one, so lines stop going missing and the timing becomes
word-accurate.

The aligner (torchaudio's MMS_FA) works on plain lowercase Roman letters,
so Devanagari is romanised first in a way that matches how that model was
trained.
"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lvtext as T

_BUNDLE = None
_MODEL = None
_TOK = None
_ALIGNER = None
SR = 16000


# ----------------------------------------------------- romanisation
# ITRANS (what the transliterator gives us) -> the plain Roman the
# aligner was trained on. Order matters: two-letter rules come first.
_PRE = [
    ('Ch', '\x01'),            # छ -> ch   (do this before ch -> c)
    ('ch', 'c'),               # च -> c
    ('\x01', 'ch'),
    ('Sh', 'sh'), ('shh', 'sh'),
    ('Th', 'th'), ('Dh', 'dh'),
    ('T', 't'), ('D', 'd'), ('N', 'n'), ('M', 'n'), ('H', 'h'),
    ('RRi', 'ri'), ('RRI', 'ri'), ('LLi', 'li'),
    ('~N', 'n'), ('~n', 'n'), ('.n', 'n'), ('.m', 'n'),
    ('aa', 'a'), ('ii', 'i'), ('uu', 'u'), ('ee', 'e'), ('oo', 'o'),
    ('ai', 'ai'), ('au', 'au'),
]


def roman_for_align(word):
    """One lyric word -> lowercase a-z for the aligner ('' if nothing usable)."""
    s = T.to_roman(word)
    for a, b in _PRE:
        s = s.replace(a, b)
    s = s.lower()
    s = re.sub(r'[^a-z]', '', s)
    s = re.sub(r'(.)\1{2,}', r'\1\1', s)
    return s


def split_words(text):
    return [w for w in re.split(r'\s+', str(text).strip()) if w]


def romanise_line(text):
    """Returns (original_words, roman_words) keeping only alignable ones."""
    orig, rom = [], []
    for w in split_words(text):
        r = roman_for_align(w)
        if r:
            orig.append(w)
            rom.append(r)
    return orig, rom


# ----------------------------------------------------- the model
def _load():
    global _BUNDLE, _MODEL, _TOK, _ALIGNER
    if _MODEL is None:
        from torchaudio.pipelines import MMS_FA
        _BUNDLE = MMS_FA
        _MODEL = MMS_FA.get_model()
        _MODEL.eval()
        _TOK = MMS_FA.get_tokenizer()
        _ALIGNER = MMS_FA.get_aligner()
    return _MODEL, _TOK, _ALIGNER


def load_audio(path):
    """Mono 16 kHz tensor, shape (1, n).

    Read with soundfile rather than torchaudio.load: recent torchaudio
    hands file reading off to a separate package we do not need.
    """
    import numpy as np
    import soundfile as sf
    import torch
    import torchaudio
    data, sr = sf.read(path, dtype='float32', always_2d=True)
    mono = data.mean(axis=1)
    wav = torch.from_numpy(np.ascontiguousarray(mono)).unsqueeze(0)
    if sr != SR:
        wav = torchaudio.functional.resample(wav, sr, SR)
    return wav


def align_span(wav, t0, t1, roman_words):
    """Align `roman_words` inside audio seconds [t0, t1].

    Returns [(start, end, score), ...] in seconds on the ORIGINAL timeline,
    or None if it could not be done.
    """
    import torch
    if not roman_words:
        return None
    a = max(0, int(t0 * SR))
    b = min(wav.size(1), int(t1 * SR))
    if b - a < SR // 4:
        return None
    seg = wav[:, a:b]
    model, tok, aligner = _load()
    try:
        with torch.inference_mode():
            emission, _ = model(seg)
            spans = aligner(emission[0], tok(roman_words))
    except Exception:
        return None
    ratio = seg.size(1) / emission.size(1)
    out = []
    for sp in spans:
        st = a / SR + sp[0].start * ratio / SR
        en = a / SR + sp[-1].end * ratio / SR
        total = sum(s.end - s.start for s in sp) or 1
        score = sum(s.score * (s.end - s.start) for s in sp) / total
        out.append((st, en, float(score)))
    return out


# ----------------------------------------------------- vocal activity
def vocal_activity(wav, hop=0.02):
    """Loudness of the isolated vocals over time -> (times, level 0..1)."""
    import numpy as np
    x = wav[0].numpy()
    n = int(hop * SR)
    if n < 1:
        n = 1
    frames = len(x) // n
    if frames < 2:
        return np.array([0.0]), np.array([0.0])
    rms = np.sqrt(np.maximum(1e-12, (x[:frames * n] ** 2).reshape(frames, n).mean(axis=1)))
    db = 20 * np.log10(rms + 1e-9)
    lo, hi = np.percentile(db, 5), np.percentile(db, 95)
    lvl = np.clip((db - lo) / max(1e-6, hi - lo), 0, 1)
    times = np.arange(frames) * hop
    # smooth over ~0.15 s so single syllables do not flicker
    k = max(1, int(0.15 / hop))
    kern = np.ones(k) / k
    lvl = np.convolve(lvl, kern, mode='same')
    return times, lvl


def singing_spans(times, lvl, thresh=0.42, min_len=1.2, join=0.6):
    """Stretches where someone is actually singing."""
    on = lvl > thresh
    spans, start = [], None
    hop = times[1] - times[0] if len(times) > 1 else 0.02
    for i, v in enumerate(on):
        if v and start is None:
            start = times[i]
        elif not v and start is not None:
            if times[i] - start >= min_len:
                spans.append([start, times[i]])
            start = None
    if start is not None and times[-1] - start >= min_len:
        spans.append([start, times[-1] + hop])
    merged = []
    for s in spans:
        if merged and s[0] - merged[-1][1] <= join:
            merged[-1][1] = s[1]
        else:
            merged.append(s)
    return merged


# ----------------------------------------------------- using it
MAX_WORD = 1.8          # no single sung word is longer than this
PAD = 1.6               # how far either side of the rough guess to look


def _mean(xs):
    xs = list(xs)
    return sum(xs) / len(xs) if xs else 0.0


def _tidy_words(res, orig):
    """Turn raw alignment spans into word timings, trimming the last word.

    CTC alignment tends to stretch the final word to the end of whatever
    audio it was given, so a line can appear to last for ten seconds.
    """
    words = []
    for w, (st, en, sc) in zip(orig, res):
        en = min(en, st + MAX_WORD)
        words.append({'w': w, 'start': round(st, 3), 'end': round(en, 3), 'score': round(sc, 3)})
    for i in range(len(words) - 1):
        words[i]['end'] = min(words[i]['end'], max(words[i]['start'] + 0.05, words[i + 1]['start']))
    return words


def refine(wav, instances, duration, min_score=0.35, log=None):
    """Replace rough transcript timings with exact alignment timings."""
    done = 0
    for it in instances:
        orig, rom = romanise_line(it['text'])
        if not rom:
            continue
        res = align_span(wav, max(0.0, it['start'] - PAD),
                         min(duration, it['end'] + PAD), rom)
        if not res:
            continue
        sc = _mean(r[2] for r in res)
        if sc < min_score:
            continue
        words = _tidy_words(res, orig)
        it['start'] = words[0]['start']
        it['end'] = min(duration, max(words[-1]['end'], words[0]['start'] + 0.6))
        it['words'] = [{'w': w['w'], 'start': w['start'], 'end': w['end']} for w in words]
        it['confidence'] = round(min(100.0, sc * 100), 1)
        it['aligned'] = True
        done += 1
    if log:
        log('%d of %d lines locked onto the audio' % (done, len(instances)))
    return instances


def free_windows(instances, duration, wav, min_len=2.2):
    """Stretches where someone is singing but no lyric line is placed."""
    times, lvl = vocal_activity(wav)
    sing = singing_spans(times, lvl)
    busy = sorted((i['start'], i['end']) for i in instances)
    out = []
    for a, b in sing:
        cur = a
        for s, e in busy:
            if e <= cur or s >= b:
                continue
            if s - cur >= min_len:
                out.append((cur, s))
            cur = max(cur, e)
        if b - cur >= min_len:
            out.append((cur, b))
    return [(a, min(b, duration)) for a, b in out if b - a >= min_len]


def recover(wav, instances, lyric_lines, duration, min_score=0.50, log=None):
    """Place lyric lines the transcript never heard at all.

    For every stretch where singing is happening but nothing is on screen,
    try each unplaced line and keep the one that genuinely fits.
    """
    placed = {i['line_index'] for i in instances if 'line_index' in i}
    missing = [L for L in lyric_lines if L['index'] not in placed]
    if not missing:
        return instances, []
    added = []
    windows = free_windows(instances, duration, wav)
    for (a, b) in windows:
        pool = [L for L in missing if L['index'] not in {x['line_index'] for x in added}]
        cur = a
        while pool and b - cur >= 1.2:
            best = None
            for L in pool:
                orig, rom = romanise_line(L['text'])
                if not rom:
                    continue
                res = align_span(wav, cur, b, rom)
                if not res:
                    continue
                sc = _mean(r[2] for r in res)
                if best is None or sc > best[0]:
                    best = (sc, L, res, orig)
            if not best or best[0] < min_score:
                break
            sc, L, res, orig = best
            words = _tidy_words(res, orig)
            inst = {
                'line_index': L['index'], 'text': L['text'],
                'start': words[0]['start'],
                'end': min(duration, max(words[-1]['end'], words[0]['start'] + 0.8)),
                'confidence': round(min(100.0, sc * 100), 1),
                'words': [{'w': w['w'], 'start': w['start'], 'end': w['end']} for w in words],
                'aligned': True, 'recovered': True,
            }
            added.append(inst)
            instances.append(inst)
            cur = inst['end'] + 0.1
            pool = [x for x in pool if x['index'] != L['index']]
    instances.sort(key=lambda x: x['start'])
    if log and added:
        log('%d line(s) recovered that the transcript never heard' % len(added))
    return instances, added


def drop_orphans(instances, lyric_lines, min_conf=72.0, window=25.0, log=None):
    """Remove a single low-confidence line stranded among a different verse.

    A mis-heard syllable in an instrumental passage can pull in one line
    from a completely different antara. The giveaway is that it sits alone,
    far from every other line of its own verse, and scores poorly.
    """
    block_of = {}
    for L in lyric_lines:
        block_of[L['index']] = L.get('block', 0)
    keep, dropped = [], []
    for i, it in enumerate(instances):
        b = block_of.get(it.get('line_index'))
        if b is None or it.get('confidence', 100) >= min_conf:
            keep.append(it)
            continue
        near = False
        for j, other in enumerate(instances):
            if j == i:
                continue
            if block_of.get(other.get('line_index')) != b:
                continue
            if abs(other['start'] - it['start']) <= window:
                near = True
                break
        if near:
            keep.append(it)
        else:
            dropped.append(it)
    if log and dropped:
        for d in dropped:
            log('dropped a stray line at %d:%02d (%s)'
                % (d['start'] // 60, d['start'] % 60, d['text'][:36]))
    return keep, dropped


def recover_between(wav, instances, lyric_lines, duration, min_score=0.42, log=None):
    """Second pass: place a missing line using its NEIGHBOURS as anchors.

    A short line like 'हो महिमा' is hard to find in a thirty-second window -
    the aligner stretches it over everything. But we know it is sung right
    after the line before it and right before the line after it, so we can
    give the aligner a window of a few seconds instead.
    """
    by_index = {}
    for it in instances:
        by_index.setdefault(it.get('line_index'), []).append(it)
    missing = [L for L in lyric_lines if L['index'] not in by_index]
    added = []
    for L in missing:
        prev_list = by_index.get(L['index'] - 1) or []
        next_list = by_index.get(L['index'] + 1) or []
        windows = []
        for p in prev_list:
            # between this copy of the previous line and whatever follows it
            after = [n['start'] for n in next_list if n['start'] > p['end']]
            end = min(after) if after else min(duration, p['end'] + 9.0)
            lo = max(0.0, p['end'] - 0.25)
            if end - p['end'] > 0.5:
                windows.append((lo, min(duration, end + 0.25)))
            # The line after this one may be in the NEXT verse, forty seconds
            # away, which is too wide to search. Always also try a short
            # window straight after the previous line, where it must be.
            windows.append((lo, min(duration, p['end'] + 11.0)))
        if not windows:
            for n in next_list:
                windows.append((max(0.0, n['start'] - 9.0), n['start'] + 0.25))
        if not windows:
            continue
        orig, rom = romanise_line(L['text'])
        if not rom:
            continue
        best = None
        for (a, b) in windows:
            if b - a < 0.4 or b - a > 26:
                continue
            res = align_span(wav, a, b, rom)
            if not res:
                continue
            sc = _mean(r[2] for r in res)
            if best is None or sc > best[0]:
                best = (sc, res)
        if not best or best[0] < min_score:
            continue
        words = _tidy_words(best[1], orig)
        inst = {
            'line_index': L['index'], 'text': L['text'],
            'start': words[0]['start'],
            'end': min(duration, max(words[-1]['end'], words[0]['start'] + 0.6)),
            'confidence': round(min(100.0, best[0] * 100), 1),
            'words': [{'w': w['w'], 'start': w['start'], 'end': w['end']} for w in words],
            'aligned': True, 'recovered': True,
        }
        instances.append(inst)
        added.append(inst)
        by_index.setdefault(L['index'], []).append(inst)
    instances.sort(key=lambda x: x['start'])
    if log and added:
        log('%d more line(s) placed using the lines around them' % len(added))
    return instances, added


def fill_sequence_gaps(wav, instances, lyric_lines, duration, min_score=0.40,
                       max_gap_lines=4, log=None):
    """Place lines that are skipped in the MIDDLE of a run.

    The lyrics go ...line 5, line 6, line 7... but the video jumps from 5
    straight to 7 because line 6 was never matched in that particular
    repetition. Walk the placed lines in time order and, wherever the
    lyric index jumps forward by more than one within the same verse, try
    to fit the missing lines into the gap between them.
    """
    if len(instances) < 2:
        return instances, []
    by_i = {L['index']: L for L in lyric_lines}
    block_of = {L['index']: L.get('block', 0) for L in lyric_lines}

    instances.sort(key=lambda x: x['start'])
    gaps = []
    for a, b in zip(instances, instances[1:]):
        ia, ib = a.get('line_index'), b.get('line_index')
        if ia is None or ib is None:
            continue
        if block_of.get(ia) != block_of.get(ib):
            continue                        # a different verse, not a skip
        if not (1 < ib - ia <= max_gap_lines + 1):
            continue
        if b['start'] - a['end'] < 0.35:
            continue                        # no room between them
        gaps.append((a['end'] - 0.15, b['start'] + 0.15, list(range(ia + 1, ib))))

    added = []
    for lo, hi, missing in gaps:
        cur = lo
        for mi in missing:
            L = by_i.get(mi)
            if L is None or hi - cur < 0.4:
                continue
            orig, rom = romanise_line(L['text'])
            if not rom:
                continue
            res = align_span(wav, cur, hi, rom)
            if not res:
                continue
            sc = _mean(r[2] for r in res)
            if sc < min_score:
                continue
            words = _tidy_words(res, orig)
            inst = {
                'line_index': mi, 'text': L['text'],
                'start': words[0]['start'],
                'end': min(duration, max(words[-1]['end'], words[0]['start'] + 0.6)),
                'confidence': round(min(100.0, sc * 100), 1),
                'words': [{'w': w['w'], 'start': w['start'], 'end': w['end']}
                          for w in words],
                'aligned': True, 'filled': True,
            }
            instances.append(inst)
            added.append(inst)
            cur = inst['end'] + 0.05

    instances.sort(key=lambda x: x['start'])
    if log and added:
        log('%d skipped line(s) filled back in' % len(added))
    return instances, added


def make_room(wav, instances, lyric_lines, duration, min_score=0.42, log=None):
    """Place a missing line by pushing the following line later.

    The usual reason a line cannot be recovered is not that it is absent
    from the audio - it is that the NEXT line has been placed too early
    and is sitting on top of it, leaving a two-second hole that nothing
    fits in. So align the missing line together with the line after it,
    over a window wide enough for both, and move both.
    """
    by_i = {L['index']: L for L in lyric_lines}
    block_of = {L['index']: L.get('block', 0) for L in lyric_lines}
    added = []

    for L in lyric_lines:
        mi = L['index']
        if any(x.get('line_index') == mi for x in instances):
            continue                      # already placed somewhere
        instances.sort(key=lambda x: x['start'])
        prevs = [x for x in instances if x.get('line_index') == mi - 1]
        nexts = [x for x in instances if x.get('line_index') == mi + 1]
        if not prevs or not nexts:
            continue
        done = False
        for p in prevs:
            if done:
                break
            follow = [n for n in nexts if n['start'] >= p['end'] - 0.5]
            if not follow:
                continue
            nx = min(follow, key=lambda n: n['start'])
            if block_of.get(mi) != block_of.get(nx.get('line_index')):
                continue
            # everything that comes after the blocking line bounds the window
            later = [x['start'] for x in instances if x['start'] > nx['end'] + 0.05]
            hi = min(later) if later else min(duration, nx['end'] + 8.0)
            lo = max(0.0, p['end'] - 0.25)
            hi = min(duration, hi + 0.3)
            if hi - lo < 1.0 or hi - lo > 30:
                continue

            o1, r1 = romanise_line(L['text'])
            o2, r2 = romanise_line(nx['text'])
            if not r1 or not r2:
                continue
            res = align_span(wav, lo, hi, r1 + r2)
            if not res or len(res) != len(r1) + len(r2):
                continue
            a_part, b_part = res[:len(r1)], res[len(r1):]
            sc_a = _mean(x[2] for x in a_part)
            sc_b = _mean(x[2] for x in b_part)
            if min(sc_a, sc_b) < min_score:
                continue

            w1 = _tidy_words(a_part, o1)
            w2 = _tidy_words(b_part, o2)
            inst = {
                'line_index': mi, 'text': L['text'],
                'start': w1[0]['start'],
                'end': min(duration, max(w1[-1]['end'], w1[0]['start'] + 0.6)),
                'confidence': round(min(100.0, sc_a * 100), 1),
                'words': [{'w': w['w'], 'start': w['start'], 'end': w['end']} for w in w1],
                'aligned': True, 'roomed': True,
            }
            instances.append(inst)
            added.append(inst)
            # move the line that was in the way
            nx['start'] = w2[0]['start']
            nx['end'] = min(duration, max(w2[-1]['end'], w2[0]['start'] + 0.6))
            nx['words'] = [{'w': w['w'], 'start': w['start'], 'end': w['end']} for w in w2]
            nx['confidence'] = round(min(100.0, sc_b * 100), 1)
            done = True

    instances.sort(key=lambda x: x['start'])
    if log and added:
        log('%d line(s) placed by making room for them' % len(added))
    return instances, added


def realign_run(wav, instances, lyric_lines, duration, min_score=0.40, log=None):
    """Re-lay a short run of lines so a squeezed-out one gets its share.

    Where make_room pushes only the following line later, this takes the
    line BEFORE, the missing line and the line AFTER, and aligns all three
    as one sequence across the whole span they occupy. The aligner then
    divides the audio between them properly instead of crushing the middle
    one into a fifth of a second.
    """
    block_of = {L['index']: L.get('block', 0) for L in lyric_lines}
    by_i = {L['index']: L for L in lyric_lines}
    added = []

    for L in lyric_lines:
        mi = L['index']
        if any(x.get('line_index') == mi for x in instances):
            continue
        instances.sort(key=lambda x: x['start'])
        prevs = [x for x in instances if x.get('line_index') == mi - 1]
        nexts = [x for x in instances if x.get('line_index') == mi + 1]
        if not prevs or not nexts:
            continue
        placed = False
        for p in prevs:
            if placed:
                break
            after = [n for n in nexts if n['start'] >= p['end'] - 1.0]
            if not after:
                continue
            nx = min(after, key=lambda n: n['start'])
            if block_of.get(mi) != block_of.get(nx.get('line_index')) \
               or block_of.get(mi) != block_of.get(p.get('line_index')):
                continue
            lo = max(0.0, p['start'] - 0.2)
            hi = min(duration, nx['end'] + 0.35)
            if hi - lo < 1.2 or hi - lo > 30:
                continue
            o0, r0 = romanise_line(p['text'])
            o1, r1 = romanise_line(L['text'])
            o2, r2 = romanise_line(nx['text'])
            if not (r0 and r1 and r2):
                continue
            res = align_span(wav, lo, hi, r0 + r1 + r2)
            if not res or len(res) != len(r0) + len(r1) + len(r2):
                continue
            a = res[:len(r0)]
            b = res[len(r0):len(r0) + len(r1)]
            c = res[len(r0) + len(r1):]
            scores = [_mean(x[2] for x in part) for part in (a, b, c)]
            if min(scores) < min_score:
                continue
            wa, wb, wc = _tidy_words(a, o0), _tidy_words(b, o1), _tidy_words(c, o2)
            # the middle one must end up long enough to actually be sung
            if (wb[-1]['end'] - wb[0]['start']) / max(1, len(o1)) < 0.18:
                continue

            def apply(target, words, sc):
                target['start'] = words[0]['start']
                target['end'] = min(duration, max(words[-1]['end'], words[0]['start'] + 0.6))
                target['words'] = [{'w': w['w'], 'start': w['start'], 'end': w['end']}
                                   for w in words]
                target['confidence'] = round(min(100.0, sc * 100), 1)

            apply(p, wa, scores[0])
            apply(nx, wc, scores[2])
            inst = {'line_index': mi, 'text': L['text'], 'aligned': True, 'regrouped': True}
            apply(inst, wb, scores[1])
            instances.append(inst)
            added.append(inst)
            placed = True

    instances.sort(key=lambda x: x['start'])
    if log and added:
        log('%d line(s) placed by re-laying the lines around them' % len(added))
    return instances, added


# ----------------------------------------------------- the whole song at once
CHUNK = 30.0            # seconds of audio the model looks at in one go
CONTEXT = 2.0           # extra either side, so a chunk edge cuts no word


def _emission(wav):
    """The model's letter probabilities for the whole song.

    Worked out 30 seconds at a time - over five minutes at once the model
    would need several GB, more than an 8 GB Mac can spare.
    """
    import torch
    model, _, _ = _load()
    n, ch, ctx = wav.size(1), int(CHUNK * SR), int(CONTEXT * SR)
    parts, pos = [], 0
    with torch.inference_mode():
        while pos < n:
            a, b = max(0, pos - ctx), min(n, pos + ch + ctx)
            em, _ = model(wav[:, a:b])
            fps = em.size(1) / (b - a)
            lo = int(round((pos - a) * fps))
            hi = lo + int(round((min(n, pos + ch) - pos) * fps))
            parts.append(em[0, lo:hi])
            pos += ch
    return torch.cat(parts).unsqueeze(0)


def align_whole(wav, order, index_of, duration, log=None):
    """Lay every sung line onto the song in one pass, in the order given.

    `order` is the song written out as it is sung, repeats and all. Because
    the lines go down as one chain, none can be skipped, swapped with its
    neighbour or put into the wrong repeat - which is what goes wrong when
    each line is looked for on its own. Between lines a wildcard soaks up
    whatever is sung that the lyrics do not mention (an alaap, a shout).

    Returns placed lines in the same shape the rest of sync uses.
    """
    import torch
    import torchaudio
    emission = _emission(wav)
    ratio = wav.size(1) / emission.size(1)
    star = emission.size(2) - 1
    tok = _BUNDLE.get_dict()
    words, owner, origs = [], [], []
    tokens = [star]
    for i, text in enumerate(order):
        orig, rom = romanise_line(text)
        origs.append(orig)
        for w, r in zip(orig, rom):
            ids = [tok[c] for c in r if c in tok]
            if ids:
                words.append((len(tokens), len(ids)))
                owner.append(i)
                tokens.extend(ids)
        tokens.append(star)
    ali, scores = torchaudio.functional.forced_align(
        emission, torch.tensor([tokens], dtype=torch.int32), blank=0)
    spans = torchaudio.functional.merge_tokens(ali[0], scores[0].exp())
    # spans[k] is token k: merge_tokens keeps every non-blank token, in order
    res = [[] for _ in order]
    for (k, ln), o in zip(words, owner):
        sp = spans[k:k + ln]
        tot = sum(s.end - s.start for s in sp) or 1
        sc = sum(s.score * (s.end - s.start) for s in sp) / tot
        res[o].append((sp[0].start * ratio / SR, sp[-1].end * ratio / SR, float(sc)))
    inst = []
    for i, text in enumerate(order):
        if not res[i]:
            continue
        orig = [w for w in origs[i]][:len(res[i])]
        wds = _tidy_words(res[i], orig)
        fit = _mean(r[2] for r in res[i])
        inst.append({
            'line_index': index_of(text),
            'text': text,
            'start': wds[0]['start'],
            'end': round(min(duration, max(wds[-1]['end'], wds[0]['start'] + 0.6)), 3),
            'words': [{'w': w['w'], 'start': w['start'], 'end': w['end']} for w in wds],
            'fit': round(fit, 3),
            # the raw fit runs 0 to about 0.45 on clean singing; this puts
            # it on the same 0-100 footing as the line-by-line scores
            'confidence': round(min(100.0, fit / FIT_GOOD * 100), 1),
            'aligned': True,
            'whole': True,
        })
    if log:
        log('%d sung lines laid onto the song in one pass, in your order' % len(inst))
    return inst


FIT_GOOD = 0.40


SQUEEZED = 0.26         # seconds per word - nobody sings faster than this


def relay_squeezed(wav, inst, duration, log=None):
    """Fix a line the one-pass alignment squeezed into a fraction of a second.

    That happens when the wildcard between lines swallows real singing:
    the line before stretches, and this one is crammed in after it. Laying
    this line and the two before it down again inside the stretch up to
    the next line - with no wildcard this time - leaves the singing nowhere
    to go but onto the words.
    """
    inst = sorted(inst, key=lambda x: x['start'])
    fixed = 0
    for i, it in enumerate(inst):
        n = max(1, len(split_words(it['text'])))
        if (it['end'] - it['start']) / n >= SQUEEZED or i < 1:
            continue
        grp = inst[max(0, i - 2):i + 1]
        t0 = max(0.0, grp[0]['start'] - 0.5)
        t1 = inst[i + 1]['start'] - 0.05 if i + 1 < len(inst) else duration
        parts = [romanise_line(g['text']) for g in grp]
        rom = [r for _, rs in parts for r in rs]
        res = align_span(wav, t0, t1, rom)
        if not res:
            continue
        laid, k = [], 0
        for g, (orig, rs) in zip(grp, parts):
            laid.append((g, orig, res[k:k + len(rs)]))
            k += len(rs)
        new = laid[-1]
        if not new[2] or _mean(r[2] for r in new[2]) < 0.25:
            continue
        if (new[2][-1][1] - new[2][0][0]) / n < SQUEEZED:
            continue
        for g, orig, r in laid:
            if not r:
                continue
            wds = _tidy_words(r, orig)
            g['start'] = wds[0]['start']
            g['end'] = round(min(duration, max(wds[-1]['end'], wds[0]['start'] + 0.6)), 3)
            g['words'] = [{'w': w['w'], 'start': w['start'], 'end': w['end']} for w in wds]
            g['fit'] = round(_mean(x[2] for x in r), 3)
            g['confidence'] = round(min(100.0, g['fit'] / FIT_GOOD * 100), 1)
            g['relaid'] = True
        fixed += 1
        if log:
            log('re-laid a squeezed line at %d:%02d - %s'
                % (g['start'] // 60, g['start'] % 60, it['text'][:34]))
    return sorted(inst, key=lambda x: x['start']), fixed
