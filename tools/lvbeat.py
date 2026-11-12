"""Find the beat of the song, so the pictures can move in time with it."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))


def analyse(audio_path, max_seconds=None):
    """Returns {'bpm': float, 'beats': [seconds...], 'downbeats': [...]}"""
    import numpy as np
    import librosa

    y, sr = librosa.load(audio_path, sr=22050, mono=True,
                         duration=max_seconds)
    # percussive part carries the dholak/tabla pulse
    y_perc = librosa.effects.percussive(y, margin=3.0)
    onset = librosa.onset.onset_strength(y=y_perc, sr=sr, aggregate=np.median)
    tempo, beats = librosa.beat.beat_track(onset_envelope=onset, sr=sr,
                                           trim=False, units='time')
    tempo = float(np.atleast_1d(tempo)[0])
    beats = [round(float(b), 3) for b in beats]

    # strength of each beat, so a scene can lean on the strong ones
    times = librosa.times_like(onset, sr=sr)
    strengths = []
    if len(onset):
        o = onset / (np.max(onset) or 1.0)
        for b in beats:
            i = int(np.searchsorted(times, b))
            i = min(max(i, 0), len(o) - 1)
            strengths.append(round(float(o[i]), 3))

    # a bar is usually 4 beats; mark every 4th as a downbeat
    downbeats = beats[::4] if len(beats) > 8 else []
    return {'bpm': round(tempo, 2), 'beats': beats,
            'beat_strength': strengths, 'downbeats': downbeats}


if __name__ == '__main__':
    import json
    import lvcommon as C
    sd = C.song_dir(sys.argv[1])
    audio = C.find_audio(sd)
    r = analyse(audio)
    print('bpm: %.1f   beats: %d   first few: %s'
          % (r['bpm'], len(r['beats']), r['beats'][:8]))
