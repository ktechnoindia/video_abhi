"""Step A: work out when each lyric line is sung.

  1. demucs pulls the singing away from the music
  2. mlx-whisper transcribes the singing with per-word times
  3. the matcher lines that up with the user's own lyrics.txt

Writes timings.json and lyrics.srt into the song folder.
"""
import argparse
import json
import os
import re
import subprocess
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lvcommon as C
import lvtext as T
import lvmatch as M

MODELS = {
    'tiny':   'mlx-community/whisper-tiny-mlx',
    'base':   'mlx-community/whisper-base-mlx',
    'small':  'mlx-community/whisper-small-mlx',
    'medium': 'mlx-community/whisper-medium-mlx',
    'large':  'mlx-community/whisper-large-v3-turbo',
    'turbo':  'mlx-community/whisper-large-v3-turbo',
}


def separate_vocals(audio, workdir, device, segment, model='htdemucs'):
    """Run demucs; return the path to the isolated vocals."""
    out = os.path.join(workdir, 'demucs')
    os.makedirs(out, exist_ok=True)
    cmd = [sys.executable, '-m', 'demucs.separate',
           '-n', model, '--two-stems', 'vocals',
           '--segment', str(segment), '-d', device,
           '-o', out, audio]
    C.dim('    ' + ' '.join(cmd[2:]))
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        tail = (r.stderr or r.stdout or '')[-900:]
        return None, tail
    stem = os.path.splitext(os.path.basename(audio))[0]
    for root, _dirs, files in os.walk(out):
        for f in files:
            if f.startswith('vocals.'):
                return os.path.join(root, f), None
    return None, 'demucs finished but produced no vocals file'


# How the song is listened to - stored with what was heard, so a change
# here means the next run listens again rather than reusing an old answer.
LISTEN_HOW = 'pieces-v3'
PIECE_MAX = 25.0        # seconds of singing the model hears in one go
PIECE_GAP = 1.6         # a pause this long between sung bits may end a piece
PIECE_GOOD = 0.45       # below this a piece is listened to again
# any writing system that is not Devanagari or Latin
LATIN = re.compile(r'[A-Za-z\u00C0-\u024F]')
FOREIGN = re.compile(r'[^\u0000-\u024F\u0900-\u097F\u1CD0-\u1CFF\uA8E0-\uA8FF\u200B-\u206F\u0964\u0965]')


def sung_pieces(path):
    """The stretches where someone is singing, joined into pieces of at
    most PIECE_MAX seconds, cut at pauses. None if that cannot be worked out."""
    try:
        import lvalign as A
        wav = A.load_audio(path)
        times, lvl = A.vocal_activity(wav)
        spans = A.singing_spans(times, lvl, thresh=0.30, min_len=0.6, join=0.9)
    except Exception:
        return None, None
    pieces = []
    for s0, s1 in spans:
        if pieces and s0 - pieces[-1][1] < PIECE_GAP and s1 - pieces[-1][0] < PIECE_MAX:
            pieces[-1][1] = s1
        else:
            pieces.append([s0, s1])
    # A mukhda can be sung for a minute without a real pause. The model
    # hears 30 seconds at a time and loses its place in anything longer,
    # so a long passage is cut into parts at its quietest moments.
    hop = times[1] - times[0] if len(times) > 1 else 0.02
    out = []
    for a, b in pieces:
        n = int((b - a) // PIECE_MAX) + 1
        if n == 1:
            out.append([a, b])
            continue
        cuts = [a]
        for k in range(1, n):
            ideal = a + (b - a) * k / n
            lo, hi = int((ideal - 3.0) / hop), int((ideal + 3.0) / hop)
            seg = lvl[max(0, lo):max(lo + 1, hi)]
            cuts.append(round(max(0, lo) * hop + float(seg.argmin()) * hop, 3))
        cuts.append(b)
        out += [[cuts[i], cuts[i + 1]] for i in range(n)]
    return (out or None), wav[0].numpy()


def _piece_words(res, off, devanagari_only=True):
    """Words from one piece, with junk taken out. Returns (words, dropped)."""
    got, dropped = [], 0
    for seg in res.get('segments', []):
        for w in seg.get('words', []) or []:
            txt = str(w.get('word', '')).strip()
            if not txt:
                continue
            st = off + float(w.get('start', seg.get('start', 0)))
            en = off + float(w.get('end', seg.get('end', 0)))
            # a single "word" lasting many seconds, or an absurdly long
            # run-on, is a looping artefact - it would blot out real
            # singing after it
            if en - st > 8.0 or len(txt) > 34:
                dropped += 1
                continue
            # letters from another writing system (Korean, Chinese, Arabic
            # ...) are never in a Hindi or Marwari song - and nor is a
            # sung Hindi line written out in English letters ("maro hêlo")
            if FOREIGN.search(txt) or (devanagari_only and LATIN.search(txt)):
                dropped += 1
                continue
            # the same word four times running is the model stuck, not singing
            if len(got) >= 3 and all(g['word'] == txt for g in got[-3:]):
                dropped += 1
                continue
            got.append({'word': txt, 'start': round(st, 3), 'end': round(en, 3),
                        'p': round(float(w.get('probability', 1.0)), 3)})
    return got, dropped


def _piece_ok(got):
    """Does a piece look like singing written down, or like the model lost?"""
    if not got:
        return 0.0
    mean_p = sum(g['p'] for g in got) / len(got)
    variety = len({g['word'] for g in got}) / len(got)
    return mean_p * min(1.0, variety * 1.6)


def _latin_share(res):
    """How much of what the model wrote is in English letters."""
    txt = str(res.get('text', ''))
    letters = [c for c in txt if c.isalpha()]
    return sum(1 for c in letters if c.isascii() or '\u00C0' <= c <= '\u024F') / max(1, len(letters))


def transcribe(path, model_key, language, title=None, pieces=True):
    """Write down what is sung, with a time for every word.

    Measured on a real bhajan against its true lyrics, three things each
    helped, and together got 21-22 of its 32 lines spelled exactly right
    where the small model alone got 10:

    * the large-v3-turbo model (small and medium both did worse);
    * listening one sung passage at a time. Over a whole song the model
      now and then gets stuck repeating one syllable for a minute and
      loses everything after it; a piece limits the damage to itself,
      and the music between pieces is never heard at all, so no words
      are invented over it;
    * the song's title as a hint, so the model expects those words and
      that spelling.
    """
    import mlx_whisper
    repo = MODELS.get(model_key, MODELS['turbo'])
    C.dim('    model: %s   language: %s' % (repo, language))
    # the title as a hint - but only a Devanagari one: an English title
    # makes the model write English
    prompt = ('गीत के बोल: %s।' % title.strip()) if title and T.has_devanagari(title) else None
    # one sung passage at a time - or, when asked, the whole song at once:
    # inside a short passage the model writes a repeated line only once,
    # so a listener that must catch every repeat hears the whole song
    pieces, audio = sung_pieces(path) if pieces else (None, None)
    SR = 16000
    if pieces:
        C.dim('    listening to %d sung passage(s) one at a time' % len(pieces))
        clips = [(max(0.0, a - 0.25), audio[max(0, int((a - 0.25) * SR)):int((b + 0.25) * SR)])
                 for a, b in pieces]
    else:
        clips = [(0.0, path)]
    words, texts = [], []
    dropped = retried = 0

    def hear(clip, hint):
        # NOTE: do not pin temperature to 0. The tuple below is a fallback
        # ladder: when the model starts looping (detected by
        # compression_ratio_threshold) it retries that chunk at a higher
        # temperature. Pinning it to 0 turns that off.
        return mlx_whisper.transcribe(
            clip, path_or_hf_repo=repo, language=language,
            word_timestamps=True, condition_on_previous_text=False,
            temperature=(0.0, 0.2, 0.4, 0.6, 0.8, 1.0),
            compression_ratio_threshold=2.4,
            logprob_threshold=-1.0,
            no_speech_threshold=0.6,
            hallucination_silence_threshold=2.0,
            initial_prompt=hint,
            verbose=None)

    hindi = language in ('hi', 'mr', 'ne', 'sa')
    for off, clip in clips:
        res = hear(clip, prompt)
        got, dr = _piece_words(res, off, hindi)
        # a piece that came out as nonsense - or written in English letters -
        # gets one more listen, without the hint (a hint can pull the model
        # off course), and the better of the two is kept
        if _piece_ok(got) < PIECE_GOOD or (hindi and _latin_share(res) > 0.3):
            res2 = hear(clip, None)
            got2, dr2 = _piece_words(res2, off, hindi)
            retried += 1
            if _piece_ok(got2) > _piece_ok(got):
                res, got, dr = res2, got2, dr2
        dropped += dr
        texts.append(' '.join(g['word'] for g in got))
        if not got:          # fall back to segment-level timing
            for seg in res.get('segments', []):
                txt = str(seg.get('text', '')).strip()
                if txt and not FOREIGN.search(txt):
                    got.append({'word': txt, 'start': off + float(seg['start']),
                                'end': off + float(seg['end']), 'p': 0.0})
        words += got
    if retried:
        C.dim('    listened again to %d passage(s) that came out garbled' % retried)
    if dropped:
        C.warn('ignored %d garbled bit(s) where the model lost the thread' % dropped)
    return words, '\n'.join(t for t in texts if t)


def main():
    ap = argparse.ArgumentParser(description='Auto-detect lyric timings for one song.')
    ap.add_argument('song')
    ap.add_argument('--model', default=None, help='tiny|base|small|medium|large')
    ap.add_argument('--device', default='auto', help='mps|cpu|auto')
    ap.add_argument('--segment', type=int, default=7, help='demucs chunk size (smaller = less memory)')
    ap.add_argument('--no-demucs', action='store_true', help='transcribe the full mix (faster, less accurate)')
    ap.add_argument('--repeats', default='auto', choices=['auto', 'once'])
    ap.add_argument('--keep-temp', action='store_true')
    ap.add_argument('--careful', action='store_true',
                    help='slower, cleaner vocal separation for a difficult song')
    ap.add_argument('--no-snap', action='store_true',
                    help='skip snapping lines to vocal onsets')
    ap.add_argument('--no-align', action='store_true',
                    help='skip the forced-alignment step (rough timings only)')
    ap.add_argument('--refresh', action='store_true',
                    help='listen to the song again instead of reusing the saved transcript')
    args = ap.parse_args()

    sd = C.song_dir(args.song)
    cfg = C.load_config(sd)
    audio = C.find_audio(sd)
    dur = C.audio_duration(audio)
    lyr_path = os.path.join(sd, 'lyrics.txt')
    if not os.path.exists(lyr_path):
        C.die('No lyrics.txt in %s.\n       Write one lyric line per line, blank line between sections.' % sd)
    with open(lyr_path, encoding='utf-8') as f:
        blocks = T.parse_lyrics(f.read())
    # lyrics.txt is either each line once, or the whole song written out
    # exactly as it is sung - see unique_blocks() in lvtext.py
    how_written = cfg.get('lyrics_order', 'auto')
    order = None
    if how_written == 'as_sung':
        order = [ln for b in blocks for ln in b['lines'] if T.flat(ln)]
    elif how_written != 'once':
        order = T.sung_order(blocks)
    blocks = T.unique_blocks(blocks)
    nlines = sum(len(b['lines']) for b in blocks)
    if not nlines:
        C.die('lyrics.txt is empty.')

    C.step('Song: %s' % cfg['title'])
    C.say('     audio   : %s  (%s)' % (os.path.basename(audio), C.human_time(dur)))
    if order:
        C.say('     lyrics  : written out as sung - %d sung lines, %d different, %d section(s)'
              % (len(order), nlines, len(blocks)))
    else:
        C.say('     lyrics  : %d lines in %d section(s)' % (nlines, len(blocks)))

    work = os.path.join(sd, '.work')
    os.makedirs(work, exist_ok=True)
    t0 = time.time()

    vocals = audio
    kept_vocals = os.path.join(work, 'vocals.wav')
    vocal_stamp = os.path.join(work, 'vocals.stamp')
    st0 = os.stat(audio)
    want_stamp = '%d:%d:%s' % (st0.st_size, int(st0.st_mtime),
                               'ft' if args.careful else 'std')
    if args.no_demucs:
        C.warn('Skipping vocal separation (--no-demucs).')
    elif (os.path.exists(kept_vocals) and not args.refresh
          and C.read_text(vocal_stamp) == want_stamp):
        vocals = kept_vocals
        C.step('Separating the singing from the music (demucs)')
        C.ok('reusing the vocals separated earlier')
    else:
        C.step('Separating the singing from the music (demucs)')
        C.say('     This is the slow part: roughly 1-3 minutes for a 5-minute song.')
        dev = args.device
        if dev == 'auto':
            try:
                import torch
                dev = 'mps' if torch.backends.mps.is_available() else 'cpu'
            except Exception:
                dev = 'cpu'
        sep_model = 'htdemucs_ft' if args.careful else 'htdemucs'
        if args.careful:
            C.say('     Careful mode: a slower, cleaner separation (about 4x longer).')
        v, err = separate_vocals(audio, work, dev, args.segment, sep_model)
        if v is None and dev == 'mps':
            C.warn('Apple GPU run failed, retrying on the CPU (slower but reliable).')
            C.dim((err or '')[-400:])
            v, err = separate_vocals(audio, work, 'cpu', max(4, args.segment - 2), sep_model)
        if v is None:
            C.warn('Vocal separation did not work; using the full mix instead.')
            C.dim((err or '')[-400:])
        else:
            # keep the isolated vocals: the forced aligner needs them, and
            # it saves re-running the slowest step on every re-sync
            try:
                import shutil
                shutil.copy2(v, kept_vocals)
                C.write_text(vocal_stamp, want_stamp)
                vocals = kept_vocals
            except Exception:
                vocals = v
            C.ok('vocals isolated and kept for re-use')

    C.step('Listening for the words (mlx-whisper)')
    model = args.model or cfg.get('whisper_model', 'turbo')
    # The model samples at higher temperatures when it detects itself
    # looping, so two runs on the same song do NOT give the same words.
    # Cache the transcript, so re-running sync (after editing lyrics.txt,
    # say) reuses it and gives a stable, instant result.
    st = os.stat(audio)
    stamp = {'size': st.st_size, 'mtime': int(st.st_mtime), 'model': model, 'how': LISTEN_HOW,
             'title': cfg.get('title') or '',
             'demucs': not args.no_demucs}
    cache_path = os.path.join(work, 'words.json')
    cached = C.read_json(cache_path)
    words, full_text = None, ''
    if cached and not args.refresh and isinstance(cached, dict) \
            and cached.get('stamp') == stamp:
        words = cached.get('words')
        full_text = cached.get('text', '')
        C.ok('reusing the saved transcript (%d words) - add --refresh to listen again'
             % len(words))
    if not words:
        words, full_text = transcribe(vocals, model, cfg.get('language', 'hi'),
                                      cfg.get('title'))
        if not words:
            C.die('Whisper heard nothing. Is the audio file really a song with singing?')
        C.ok('%d words heard' % len(words))
        C.write_json(cache_path, {'stamp': stamp, 'text': full_text, 'words': words})
    with open(os.path.join(work, 'transcript.txt'), 'w', encoding='utf-8') as f:
        f.write(full_text or '')

    C.step('Matching your lyrics to what was sung')
    inst, sections, report = M.match(blocks, words, dur, repeat_mode=args.repeats)

    # ---- forced alignment: lock the user's own words onto the audio ----
    recovered = []
    if not args.no_align:
        C.step('Locking your words onto the audio (forced alignment)')
        C.say('     The transcript above was only a rough guess. This step takes')
        C.say('     YOUR lyrics and finds exactly where each word falls.')
        try:
            import lvalign as A
            wav = A.load_audio(vocals)
            all_lines = []
            k = 0
            for b in blocks:
                for ln in b['lines']:
                    all_lines.append({'index': k, 'text': ln})
                    k += 1
            for L in all_lines:
                L['block'] = next((bi for bi, b in enumerate(blocks)
                                   if L['text'] in b['lines']), 0)
            # Keep the transcript's own answer before the aligner changes
            # it. Comparing the two at the end is a free second opinion -
            # see second_opinion() in lvmatch.py.
            if order:
                # the song is written out as sung, so lay it all down in
                # one chain - nothing can be skipped or swapped
                index = {T.flat(L['text']): L['index'] for L in all_lines}
                inst = A.align_whole(wav, order, lambda t: index.get(T.flat(t)),
                                     dur, log=C.ok)
                inst = M.tidy_lines(inst, dur)
                inst, _relaid = A.relay_squeezed(wav, inst, dur, log=C.ok)
                inst = M.tidy_lines(inst, dur)
                sections = M.rebuild_sections(inst, blocks, dur)
            else:
                first_pass = [{'line_index': it.get('line_index'),
                               'start': float(it['start'])} for it in inst]
                A.refine(wav, inst, dur, log=C.ok)
                inst, recovered = A.recover(wav, inst, all_lines, dur, log=C.ok)
                # clear out bad guesses from that first broad pass BEFORE the
                # anchored passes run, or they skip the line as already placed
                inst, _stray = A.drop_orphans(inst, all_lines, log=C.warn)
                recovered = [r for r in recovered if r in inst]
                inst, more = A.recover_between(wav, inst, all_lines, dur, log=C.ok)
                recovered = recovered + more
                inst, filled = A.fill_sequence_gaps(wav, inst, all_lines, dur, log=C.ok)
                recovered = recovered + filled
                inst, roomed = A.make_room(wav, inst, all_lines, dur, log=C.ok)
                recovered = recovered + roomed
                # tidy first (that is what squeezes a line into a fraction of a
                # second when another is placed on top of it), then drop the
                # impossible ones, then tidy again
                inst, _ooo = M.enforce_order(inst, all_lines, log=C.warn)
                inst = M.tidy_lines(inst, dur)
                inst, _imp = M.drop_impossible(inst, log=C.warn)
                if _imp:
                    # dropping a bad placement can leave a line with none at
                    # all, so give the anchored passes another go at them
                    inst, again = A.recover_between(wav, inst, all_lines, dur, log=C.ok)
                    inst, roomed2 = A.make_room(wav, inst, all_lines, dur, log=C.ok)
                    inst, regrouped = A.realign_run(wav, inst, all_lines, dur, log=C.ok)
                    recovered = recovered + again + roomed2 + regrouped
                    inst = M.tidy_lines(inst, dur)
                    inst, _imp2 = M.drop_impossible(inst, log=C.warn)
                    if _imp2:
                        inst = M.tidy_lines(inst, dur)
                sections = M.rebuild_sections(inst, blocks, dur)
        except Exception as e:
            C.warn('Alignment could not run (%s: %s) - keeping the rough timings.'
                   % (type(e).__name__, e))
        try:
            report['aligned'] = sum(1 for i in inst if i.get('aligned'))
            kept = {id(x) for x in inst}
            report['recovered'] = [r['text'] for r in recovered if id(r) in kept]
            counts = {}
            for it in inst:
                counts[it.get('line_index')] = counts.get(it.get('line_index'), 0) + 1
            report['line_instances_placed'] = len(inst)
            report['repeat_counts'] = {all_lines[kk]['text'][:46]: v
                                       for kk, v in sorted(counts.items())
                                       if kk is not None and v > 1 and kk < len(all_lines)}
            report['lyric_lines_never_found'] = [
                L['text'] for L in all_lines if L['index'] not in counts]
            report['mean_confidence'] = round(
                sum(i['confidence'] for i in inst) / max(1, len(inst)), 1)
        except Exception as e:
            C.warn('Could not count up the results (%s: %s).' % (type(e).__name__, e))

    # ---- the beat, so the animation can move with the music ----
    beat = {}
    try:
        C.step('Finding the beat')
        import lvbeat
        beat = lvbeat.analyse(audio)
        C.ok('%.0f beats per minute, %d beats found' % (beat['bpm'], len(beat['beats'])))
    except Exception as e:
        C.warn('Could not find the beat (%s) - animation will run at a steady pace.' % type(e).__name__)

    # ---- snap every line onto the moment a voice actually starts ----
    onset_times = []
    if not args.no_align and not args.no_snap:
        try:
            C.step('Checking against the moment each voice starts')
            import lvonset
            onset_times, _str = lvonset.find_onsets(vocals)
            C.ok('%d vocal onsets found in the singing' % len(onset_times))
            shift, agree = lvonset.measure_offset(inst, onset_times)
            if abs(shift) >= 0.06 and agree >= max(4, len(inst) // 3):
                C.warn('Every line looks %s by about %.0f ms - shifting them all.'
                       % ('early' if shift > 0 else 'late', abs(shift) * 1000))
                for it in inst:
                    it['start'] = round(it['start'] + shift, 3)
                    it['end'] = round(it['end'] + shift, 3)
                    for w in (it.get('words') or []):
                        w['start'] = round(w['start'] + shift, 3)
                        w['end'] = round(w['end'] + shift, 3)
            inst, _moved = lvonset.snap(inst, onset_times, log=C.ok)
            inst = M.tidy_lines(inst, dur)
        except Exception as e:
            C.warn('Could not check vocal onsets (%s) - keeping the aligned times.'
                   % type(e).__name__)

    if 'first_pass' in dir():
        M.second_opinion(inst, first_pass, log=C.warn)
    # a second listener for the check: the small model writes down every
    # repeat, which the large one skips (see witness() in lvmatch.py)
    more = []
    if model != 'small' and not args.no_align:
        try:
            sm_stamp = dict(stamp, model='small', how='whole-song')
            sm_path = os.path.join(work, 'words-small.json')
            sm = C.read_json(sm_path) or {}
            if sm.get('stamp') == sm_stamp and sm.get('words') and not args.refresh:
                more = [sm['words']]
            else:
                C.step('A second listen, to check the lines against')
                # the small model over the whole song writes down every
                # repeat - spelt badly, but the check allows for spelling
                sw, stext = transcribe(vocals, 'small', cfg.get('language', 'hi'), None,
                                       pieces=False)
                C.write_json(sm_path, {'stamp': sm_stamp, 'text': stext, 'words': sw})
                more = [sw]
        except Exception as e:
            C.warn('The second listen did not work (%s) - checking with one listener.'
                   % type(e).__name__)
    M.witness(inst, words, log=C.warn, more=more)
    for it in inst:
        # for the one-pass lines, what was heard is the better measure
        if it.get('whole') and it.get('heard') is not None:
            it['confidence'] = it['heard']
    M.label_confidence(inst)
    doubtful = [i for i in inst if i.get('check')]

    # ---- does this lyrics file actually belong to this song? ----
    total_lyric_lines = len(all_lines) if 'all_lines' in dir() else nlines
    found = len({i.get('line_index') for i in inst if i.get('line_index') is not None})
    coverage = found / max(1, total_lyric_lines)
    if coverage < 0.45:
        C.warn('Only %d%% of your lyric lines were found in this audio.' % (coverage * 100))
        C.say('       Is lyrics.txt really the words for this song file?')
        C.say('       If it is, the singing may be too quiet or too busy to follow.')

    timings = {
        'version': 1,
        'song': os.path.basename(sd),
        'audio': os.path.basename(audio),
        'duration': round(dur, 3),
        'generated_by': 'sync',
        'lines': inst,
        'sections': sections,
        'beat': beat,
        'onsets': [round(t, 3) for t in onset_times],
        'report': report,
    }
    C.write_json(os.path.join(sd, 'timings.json'), timings)
    M.write_srt(os.path.join(sd, 'lyrics.srt'), inst)
    M.write_lrc(os.path.join(sd, 'lyrics.lrc'), inst, cfg)

    report['lines_to_check'] = len(doubtful)

    C.step('Result')
    C.say('     lyric lines placed on the timeline : %d' % report['line_instances_placed'])
    if doubtful:
        C.say('     lines worth checking by ear       : %d' % len(doubtful))
    C.say('     average confidence                 : %s%%' % report['mean_confidence'])
    if report.get('recovered'):
        C.say('     recovered by alignment (the transcript missed these):')
        for t in report['recovered']:
            C.say('        %s' % t)
    if report['repeat_counts']:
        C.say('     repeated lines found (mukhda etc.):')
        for k, v in report['repeat_counts'].items():
            C.say('        %-46s x%d' % (k, v))
    if report['lyric_lines_never_found']:
        C.warn('These lyric lines were NOT found in the audio:')
        for t in report['lyric_lines_never_found']:
            C.say('        %s' % t)
        C.say('     Add them by hand in the tap-along editor:  ./fix.sh %s' % args.song)
    C.say('')
    C.say('     sections:')
    for s in sections:
        C.say('        %-10s %5s -> %5s   (%s)'
              % (s['label'], C.human_time(s['start']), C.human_time(s['end']), s['kind']))
    if not args.keep_temp:
        C.cleanup(os.path.join(work, 'demucs'))
    C.say('')
    C.ok('saved timings.json and lyrics.srt in %s' % sd)
    C.say('     took %s' % C.human_time(time.time() - t0))
    C.say('')
    C.say('  Next:  ./fix.sh %s     (listen and correct the timing)' % args.song)
    C.say('         ./preview.sh %s (quick 30-second test video)' % args.song)


if __name__ == '__main__':
    main()
