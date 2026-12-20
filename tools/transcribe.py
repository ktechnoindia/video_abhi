"""Listen to a song and write down roughly what is sung, with times.

This is a HELPER for writing lyrics.txt. It always writes
transcript-draft.txt next to your song. If lyrics.txt is still empty -
a song just added - the draft goes into lyrics.txt too, under a note
saying it is a draft to correct, so the words box in the Studio is filled
in for you. Words you have already written are never touched.

What it hears is saved in .work/ the same way ./sync.sh saves it, so
finding the timing afterwards does not listen to the song all over again.
"""
import argparse
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lvcommon as C
import lvmatch as M
import sync as S


# The first line of a draft put into lyrics.txt. A line starting with # is
# never shown in the video, and the Studio recognises this one.
DRAFT_NOTE = ('# कच्चा मसौदा - गाने से सुनकर लिखा गया। शब्द ठीक करें, फिर यह पंक्ति हटा दें। '
              '(Rough draft heard from the song: correct the words, then delete this line.)')


UNSURE = 0.45           # below this confidence a heard word is worth checking
BREATH = 0.40           # a pause this long ends a lyric line
LONG_LINE = 8           # no draft line runs longer than this many words


def draft_lines(words, gap):
    """Lay the heard words out as lyric lines, with a blank line where the
    music plays between passages.

    The model puts sung words end to end and its word times are rough, so
    where a sung line ends cannot be heard reliably (a held note and a dip
    in the voice were both tried, and both cut lines in the middle). This
    keeps to what is dependable: a real pause, the full stop or comma the
    model itself writes at the end of a phrase, and a cap on length. The
    line breaks are a starting point - the words are what matter.
    """
    lines, cur, prev = [], [], None
    for w in words:
        if prev is not None:
            pause = w['start'] - prev['end']
            ended = prev['word'].rstrip().endswith(('।', ',', '.', '?', '!'))
            if pause >= gap:
                lines += [' '.join(cur), '']
                cur = []
            elif cur and (pause >= BREATH or ended or len(cur) >= LONG_LINE):
                lines.append(' '.join(cur))
                cur = []
        cur.append(w['word'].strip(' ,।'))
        prev = w
    if cur:
        lines.append(' '.join(cur))
    return '\n'.join(l for l in lines).strip() + '\n'


def main():
    ap = argparse.ArgumentParser(description='Rough transcript of a song, to help write lyrics.txt')
    ap.add_argument('song')
    ap.add_argument('--model', default=None)
    ap.add_argument('--device', default='auto')
    ap.add_argument('--segment', type=int, default=7)
    ap.add_argument('--no-demucs', action='store_true')
    ap.add_argument('--gap', type=float, default=2.5,
                    help='silence this long starts a new block (seconds)')
    args = ap.parse_args()

    sd = C.song_dir(args.song)
    cfg = C.load_config(sd)
    audio = C.find_audio(sd)
    dur = C.audio_duration(audio)
    work = os.path.join(sd, '.work')
    os.makedirs(work, exist_ok=True)
    t0 = time.time()

    C.step('Listening to: %s  (%s)' % (os.path.basename(audio), C.human_time(dur)))
    C.say('     This writes a ROUGH draft only. It will get words wrong -')
    C.say('     that is expected. You correct it into lyrics.txt.')

    vocals = audio
    kept = os.path.join(work, 'vocals.wav')
    stamp_file = os.path.join(work, 'vocals.stamp')
    st0 = os.stat(audio)
    want = '%d:%d:std' % (st0.st_size, int(st0.st_mtime))      # as sync.py writes it
    if not args.no_demucs and os.path.exists(kept) and C.read_text(stamp_file) == want:
        vocals = kept
        C.step('Separating the singing from the music')
        C.ok('reusing the vocals separated earlier')
    elif not args.no_demucs:
        C.step('Separating the singing from the music')
        dev = args.device
        if dev == 'auto':
            try:
                import torch
                dev = 'mps' if torch.backends.mps.is_available() else 'cpu'
            except Exception:
                dev = 'cpu'
        v, err = S.separate_vocals(audio, work, dev, args.segment)
        if v is None and dev == 'mps':
            C.warn('Apple GPU run failed, falling back to the CPU.')
            v, err = S.separate_vocals(audio, work, 'cpu', max(4, args.segment - 2))
        if v is None:
            C.warn('Could not separate the vocals; using the full mix.')
        else:
            import shutil
            shutil.copy2(v, kept)
            C.write_text(stamp_file, want)
            vocals = kept
            C.cleanup(os.path.join(work, 'demucs'))
            C.ok('vocals isolated')

    C.step('Writing down the words')
    model = args.model or cfg.get('whisper_model', 'turbo')
    stamp = {'size': st0.st_size, 'mtime': int(st0.st_mtime), 'model': model,
             'how': S.LISTEN_HOW, 'title': cfg.get('title') or '',
             'demucs': not args.no_demucs}                      # as sync.py writes it
    cache = os.path.join(work, 'words.json')
    cached = C.read_json(cache) or {}
    if cached.get('stamp') == stamp and cached.get('words'):
        words, full = cached['words'], cached.get('text', '')
        C.ok('reusing what was heard earlier')
    else:
        words, full = S.transcribe(vocals, model, cfg.get('language', 'hi'), cfg.get('title'))
        if not words:
            C.die('Nothing was heard in this file. Is there singing in it?')
        C.write_json(cache, {'stamp': stamp, 'text': full, 'words': words})
    C.ok('%d words heard' % len(words))

    # the words the model itself was least sure of - the Studio lists them
    # so they get checked first
    unsure = [{'word': w['word'], 'start': w['start']} for w in words
              if float(w.get('p', 1.0)) < UNSURE]
    C.write_json(os.path.join(work, 'draft-unsure.json'), unsure)
    if unsure:
        C.say('     %d word(s) it was unsure of - check those first' % len(unsure))

    phrases = M.build_phrases(words)
    out = os.path.join(sd, 'transcript-draft.txt')
    draft = draft_lines(words, args.gap)
    with open(out, 'w', encoding='utf-8') as f:
        f.write(draft)

    # a song just added has no words yet: put the draft where they go
    lyr = os.path.join(sd, 'lyrics.txt')
    have = ''
    if os.path.exists(lyr):
        with open(lyr, encoding='utf-8') as f:
            have = f.read()
    filled = False
    if not [x for x in have.splitlines() if x.strip() and not x.strip().startswith('#')]:
        with open(lyr, 'w', encoding='utf-8') as f:
            f.write(DRAFT_NOTE + '\n\n' + draft)
        filled = True

    C.step('Rough draft (%d phrases)' % len(phrases))
    prev_end = None
    for ph in phrases:
        if prev_end is not None and (ph['start'] - prev_end) >= args.gap:
            C.say('     %s---- music (%.1f s) ----%s'
                  % (C.C_DIM, ph['start'] - prev_end, C.C_END))
        C.say('     %5s  %s' % (C.human_time(ph['start']), ph['text'].strip()))
        prev_end = ph['end']

    C.cleanup(os.path.join(work, 'demucs'))
    C.say('')
    C.ok('saved: %s' % out)
    C.say('     took %s' % C.human_time(time.time() - t0))
    C.say('')
    if filled:
        C.ok('the draft is in lyrics.txt - the words box in the Studio')
        C.say('  Next: correct the words in the Studio (or lyrics.txt). Remember:')
    else:
        C.say('  Your lyrics.txt already had words, so it was left alone.')
        C.say('  Next: open transcript-draft.txt, correct the words, then copy the')
        C.say('        corrected text into lyrics.txt. Remember:')
    C.say('          - one lyric line per line')
    C.say('          - a blank line between mukhda and each antara')
    C.say('          - best of all: write the song out exactly as it is sung,')
    C.say('            every repeat included - then no line can go missing')


if __name__ == '__main__':
    main()
