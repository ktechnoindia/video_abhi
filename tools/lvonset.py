"""Snap lyric lines to the moment a voice actually starts.

Forced alignment gives a time, but it never asks "is there really a voice
starting here?" Singers come in a fraction before or after where the
aligner puts them, which is why lines can feel slightly early or late.

This finds every point in the isolated vocals where a voice begins, and
nudges each line start onto the nearest one - but only when that onset is
close by and the evidence is good, so a correct line is never dragged
somewhere worse.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

SNAP_WINDOW = 0.32      # how far a line may move, in seconds
MIN_STRENGTH = 0.12     # relative to the 95th percentile, not the max


def find_onsets(audio_path, max_seconds=None):
    """Returns (times, strengths) for every vocal onset in the file.

    Note the two calls below. `backtrack=True` moves each onset back to
    the quiet moment just BEFORE the attack, which is exactly where we
    want to place a lyric line - but it is also where the energy is
    lowest, so the strength has to be read from the un-backtracked peak.
    Reading it from the backtracked frame gives zero for almost every
    onset.
    """
    import numpy as np
    import librosa

    y, sr = librosa.load(audio_path, sr=22050, mono=True, duration=max_seconds)
    if y.size == 0:
        return [], []
    env = librosa.onset.onset_strength(y=y, sr=sr, aggregate=np.median)
    peaks = librosa.onset.onset_detect(onset_envelope=env, sr=sr, units='frames')
    backs = librosa.onset.onset_detect(onset_envelope=env, sr=sr, units='frames',
                                       backtrack=True)
    if len(peaks) == 0:
        return [], []
    n = min(len(peaks), len(backs))
    peaks, backs = peaks[:n], backs[:n]
    times = librosa.frames_to_time(backs, sr=sr)
    # judge loudness against a high percentile, not the single loudest
    # moment, or one shout flattens everything else to nothing
    ref = float(np.percentile(env, 95)) or 1.0
    out_t, out_s = [], []
    for f, t in zip(peaks, times):
        f = int(min(max(f, 0), len(env) - 1))
        strength = float(env[f]) / ref
        if strength >= MIN_STRENGTH:
            out_t.append(float(t))
            out_s.append(strength)
    return out_t, out_s


def snap(lines, onsets, window=SNAP_WINDOW, log=None):
    """Move each line start onto the nearest vocal onset, where sensible.

    A line is only moved when:
      * an onset lies within `window` seconds of where it is now, and
      * moving it will not collide with the line before or after.
    Word timings inside the line shift by the same amount, so the karaoke
    highlight stays in step.
    """
    if not onsets or not lines:
        return lines, 0
    lines = sorted(lines, key=lambda l: l['start'])
    moved = 0
    import bisect
    for i, l in enumerate(lines):
        st = float(l['start'])
        j = bisect.bisect_left(onsets, st)
        best, bd = None, window + 1
        for k in (j - 1, j, j + 1):
            if 0 <= k < len(onsets):
                d = abs(onsets[k] - st)
                if d < bd:
                    best, bd = onsets[k], d
        if best is None or bd > window:
            continue
        shift = best - st
        if abs(shift) < 0.012:
            continue
        prev_end = lines[i - 1]['end'] if i > 0 else 0.0
        next_start = lines[i + 1]['start'] if i + 1 < len(lines) else None
        new_start = st + shift
        new_end = float(l['end']) + shift
        if new_start < prev_end + 0.02:
            continue                      # would collide with the line before
        if next_start is not None and new_end > next_start - 0.02:
            new_end = max(new_start + 0.4, next_start - 0.04)
        l['start'] = round(new_start, 3)
        l['end'] = round(new_end, 3)
        for w in (l.get('words') or []):
            w['start'] = round(w['start'] + shift, 3)
            w['end'] = round(w['end'] + shift, 3)
        l['snapped'] = round(shift, 3)
        moved += 1
    if log and moved:
        log('%d line(s) snapped onto the moment the voice starts' % moved)
    return lines, moved


def measure_offset(lines, onsets, window=0.6):
    """Is EVERY line early or late by about the same amount?

    If so the whole song can be shifted in one go instead of line by line.
    Returns (median_shift_seconds, how_many_lines_agree).
    """
    if not onsets or not lines:
        return 0.0, 0
    import bisect
    diffs = []
    for l in lines:
        st = float(l['start'])
        j = bisect.bisect_left(onsets, st)
        best, bd = None, window + 1
        for k in (j - 1, j, j + 1):
            if 0 <= k < len(onsets):
                d = abs(onsets[k] - st)
                if d < bd:
                    best, bd = onsets[k], d
        if best is not None and bd <= window:
            diffs.append(best - st)
    if len(diffs) < 4:
        return 0.0, 0
    diffs.sort()
    median = diffs[len(diffs) // 2]
    # how many agree with that median, within 80 ms
    agree = sum(1 for d in diffs if abs(d - median) <= 0.08)
    return round(median, 3), agree
