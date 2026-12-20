"""Quality check on a finished video: duration, audio, blank frames."""
import argparse
import json
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lvcommon as C


def probe(path):
    out = subprocess.run([C.FFPROBE, '-v', 'error', '-show_streams', '-show_format',
                          '-of', 'json', path], capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def main():
    ap = argparse.ArgumentParser(description='Check a rendered video.')
    ap.add_argument('video', help='the .mp4 file, or the song folder it is in')
    ap.add_argument('--expect', type=float, default=None, help='expected length in seconds')
    args = ap.parse_args()
    if not os.path.exists(args.video):
        C.die('I cannot find "%s".\n'
              '       Check the spelling, and that you typed songs/ in front.'
              % args.video)

    # being given the song folder instead of the video is the usual slip,
    # so find the video inside it rather than failing
    if os.path.isdir(args.video):
        mp4s = sorted(f for f in os.listdir(args.video) if f.endswith('.mp4'))
        if not mp4s:
            C.die('There is no video in "%s" yet.\n'
                  '       Make one first with:  ./make.sh %s'
                  % (args.video, args.video.rstrip('/')))
        # the full video is named after the folder; previews and the
        # Shorts version sit beside it and are not what was meant
        folder = args.video.rstrip('/')
        main_mp4 = os.path.basename(folder) + '.mp4'
        pick = main_mp4 if main_mp4 in mp4s else mp4s[0]
        if args.expect is None:
            try:
                args.expect = C.audio_duration(C.find_audio(folder))
            except BaseException:
                pass
        args.video = os.path.join(folder, pick)
        C.say('       using %s' % pick)

    try:
        info = probe(args.video)
    except Exception:
        C.die('"%s" is not a video file I can read.\n'
              '       If a render was stopped part way, run it again.'
              % os.path.basename(args.video))
    v = next((s for s in info['streams'] if s['codec_type'] == 'video'), None)
    a = next((s for s in info['streams'] if s['codec_type'] == 'audio'), None)
    dur = float(info['format']['duration'])

    C.step('Checking %s' % os.path.basename(args.video))
    problems = []
    if not v:
        problems.append('there is no video track')
    else:
        C.ok('video  %sx%s  %s  %s fps' % (v['width'], v['height'], v['codec_name'],
                                           v.get('r_frame_rate', '?').split('/')[0]))
        if v.get('pix_fmt') != 'yuv420p':
            problems.append('pixel format is %s, YouTube prefers yuv420p' % v.get('pix_fmt'))
    if not a:
        problems.append('THERE IS NO AUDIO in the file')
    else:
        C.ok('audio  %s  %s Hz  %s ch' % (a['codec_name'], a.get('sample_rate'), a.get('channels')))
    C.ok('length %s (%.2f s)' % (C.human_time(dur), dur))
    if args.expect and abs(dur - args.expect) > 0.6:
        problems.append('length is %.2fs but the song is %.2fs' % (dur, args.expect))

    # are any frames blank / almost black?
    r = subprocess.run([C.FFMPEG, '-v', 'error', '-i', args.video,
                        '-vf', 'blackdetect=d=0.3:pix_th=0.10', '-an', '-f', 'null', '-'],
                       capture_output=True, text=True)
    black = [l for l in (r.stderr or '').splitlines() if 'blackdetect' in l]
    if black:
        problems.append('blank/black stretches found: ' + '; '.join(black[:3]))
    else:
        C.ok('no blank frames')

    # average brightness of a few sampled frames
    r2 = subprocess.run([C.FFMPEG, '-v', 'error', '-i', args.video, '-vf',
                         "select='not(mod(n,97))',signalstats,metadata=print:key=lavfi.signalstats.YAVG",
                         '-an', '-f', 'null', '-'], capture_output=True, text=True)
    vals = [float(l.split('=')[1]) for l in (r2.stderr or '').splitlines()
            if 'YAVG' in l and '=' in l]
    if vals:
        lo = min(vals)
        C.ok('brightness of sampled frames: lowest %.0f, average %.0f (0=black, 255=white)'
             % (lo, sum(vals) / len(vals)))
        if lo < 12:
            problems.append('at least one sampled frame is nearly black')

    print('')
    if problems:
        for p in problems:
            C.warn(p)
        return 1
    C.ok('The video looks good.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
