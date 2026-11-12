"""Listen to a song and write down roughly what is sung, with times.

This is a HELPER for writing lyrics.txt. It does not touch lyrics.txt or
timings.json - it only writes transcript-draft.txt next to your song, so
you can correct it instead of typing from nothing.
"""
import argparse
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lvcommon as C
import lvmatch as M
import sync as S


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
    if not args.no_demucs:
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
            vocals = v
            C.ok('vocals isolated')

    C.step('Writing down the words')
    model = args.model or cfg.get('whisper_model', 'small')
    words, full = S.transcribe(vocals, model, cfg.get('language', 'hi'))
    if not words:
        C.die('Nothing was heard in this file. Is there singing in it?')
    C.ok('%d words heard' % len(words))

    phrases = M.build_phrases(words)
    out = os.path.join(sd, 'transcript-draft.txt')
    lines = []
    prev_end = None
    for ph in phrases:
        if prev_end is not None and (ph['start'] - prev_end) >= args.gap:
            lines.append('')                      # a music gap: new block
        lines.append(ph['text'].strip())
        prev_end = ph['end']
    with open(out, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines).strip() + '\n')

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
    C.say('  Next: open transcript-draft.txt, correct the words, then copy the')
    C.say('        corrected text into lyrics.txt. Remember:')
    C.say('          - one lyric line per line')
    C.say('          - a blank line between mukhda and each antara')
    C.say('          - write the mukhda ONCE, even if it is sung many times')


if __name__ == '__main__':
    main()
