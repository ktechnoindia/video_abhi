"""Step A: work out when each lyric line is sung.

  1. demucs pulls the singing away from the music
  2. mlx-whisper transcribes the singing with per-word times
  3. the matcher lines that up with the user's own lyrics.txt

Writes timings.json and lyrics.srt into the song folder.
"""
import argparse
import json
import os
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


def transcribe(path, model_key, language):
    import mlx_whisper
    repo = MODELS.get(model_key, MODELS['small'])
    C.dim('    model: %s   language: %s' % (repo, language))
    # NOTE: do not pin temperature to 0. The tuple below is a fallback
    # ladder: when the model starts looping on an instrumental passage
    # (detected by compression_ratio_threshold) it retries that chunk at a
    # higher temperature. Pinning it to 0 turns that off, and a single
    # looping token can then swallow the last half-minute of a song.
    res = mlx_whisper.transcribe(
        path, path_or_hf_repo=repo, language=language,
        word_timestamps=True, condition_on_previous_text=False,
        temperature=(0.0, 0.2, 0.4, 0.6, 0.8, 1.0),
        compression_ratio_threshold=2.4,
        logprob_threshold=-1.0,
        no_speech_threshold=0.6,
        hallucination_silence_threshold=2.0,
        verbose=None)
    words = []
    dropped = 0
    for seg in res.get('segments', []):
        for w in seg.get('words', []) or []:
            txt = str(w.get('word', '')).strip()
            if not txt:
                continue
            st = float(w.get('start', seg.get('start', 0)))
            en = float(w.get('end', seg.get('end', 0)))
            # a single "word" lasting many seconds, or an absurdly long run-on,
            # is a looping artefact - it would blot out real singing after it
            if en - st > 8.0 or len(txt) > 34:
                dropped += 1
                continue
            words.append({'word': txt, 'start': st, 'end': en})
    if dropped:
        C.warn('ignored %d garbled stretch(es) where the model lost the thread' % dropped)
    if not words:          # fall back to segment-level timing
        for seg in res.get('segments', []):
            txt = str(seg.get('text', '')).strip()
            if txt:
                words.append({'word': txt, 'start': float(seg['start']), 'end': float(seg['end'])})
    return words, res.get('text', '')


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
    nlines = sum(len(b['lines']) for b in blocks)
    if not nlines:
        C.die('lyrics.txt is empty.')

    C.step('Song: %s' % cfg['title'])
    C.say('     audio   : %s  (%s)' % (os.path.basename(audio), C.human_time(dur)))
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
    model = args.model or cfg.get('whisper_model', 'small')
    # The model samples at higher temperatures when it detects itself
    # looping, so two runs on the same song do NOT give the same words.
    # Cache the transcript, so re-running sync (after editing lyrics.txt,
    # say) reuses it and gives a stable, instant result.
    st = os.stat(audio)
    stamp = {'size': st.st_size, 'mtime': int(st.st_mtime), 'model': model,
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
        words, full_text = transcribe(vocals, model, cfg.get('language', 'hi'))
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
            C.warn('Alignment could not run (%s: %s) - keeping the rough timings.'
                   % (type(e).__name__, e))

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
