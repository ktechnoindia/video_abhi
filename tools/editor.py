"""Step B: the tap-along timing editor.

Starts a small web page on this Mac only (127.0.0.1) and opens it in
the browser. Nothing leaves the machine.
"""
import argparse
import functools
import http.server
import json
import mimetypes
import os
import re
import socketserver
import sys
import threading
import time
import urllib.parse
import webbrowser

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lvcommon as C
import lvtext as T
import lvmatch as M


def make_handler(root, sd, cfg):
    class H(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **kw):
            super().__init__(*a, directory=root, **kw)

        def log_message(self, *a):
            pass

        def _json(self, obj, code=200):
            data = json.dumps(obj, ensure_ascii=False).encode('utf-8')
            self.send_response(code)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(data)))
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            self.wfile.write(data)

        def _serve_media(self, path):
            """Serve audio with HTTP Range support.

            Python's plain file server does not answer Range requests, and
            without them a browser cannot SEEK inside an mp3 - which would
            break "replay this line" and clicking the progress bar.
            """
            size = os.path.getsize(path)
            ctype = mimetypes.guess_type(path)[0] or 'application/octet-stream'
            start, end, status = 0, size - 1, 200
            rng = self.headers.get('Range')
            if rng:
                m = re.match(r'bytes=(\d*)-(\d*)\s*$', rng.strip())
                if m:
                    a, b = m.group(1), m.group(2)
                    if a == '':
                        start = max(0, size - int(b or 0))
                    else:
                        start = int(a)
                        end = int(b) if b else size - 1
                    end = min(end, size - 1)
                    if start > end or start >= size:
                        self.send_response(416)
                        self.send_header('Content-Range', 'bytes */%d' % size)
                        self.send_header('Content-Length', '0')
                        self.end_headers()
                        return
                    status = 206
            length = end - start + 1
            self.send_response(status)
            self.send_header('Content-Type', ctype)
            self.send_header('Accept-Ranges', 'bytes')
            self.send_header('Content-Length', str(length))
            if status == 206:
                self.send_header('Content-Range', 'bytes %d-%d/%d' % (start, end, size))
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            with open(path, 'rb') as f:
                f.seek(start)
                left = length
                while left > 0:
                    chunk = f.read(min(262144, left))
                    if not chunk:
                        break
                    try:
                        self.wfile.write(chunk)
                    except (BrokenPipeError, ConnectionResetError):
                        return
                    left -= len(chunk)

        def do_GET(self):
            p = urllib.parse.urlparse(self.path)
            if p.path.lower().endswith(C.AUDIO_EXT):
                local = self.translate_path(urllib.parse.unquote(p.path))
                if os.path.isfile(local):
                    return self._serve_media(local)
            if p.path == '/api/song':
                audio = C.find_audio(sd)
                timings = C.read_json(os.path.join(sd, 'timings.json'))
                if not timings:
                    timings = {'duration': C.audio_duration(audio), 'lines': [], 'sections': []}
                lyr = os.path.join(sd, 'lyrics.txt')
                lyric_lines = []
                if os.path.exists(lyr):
                    with open(lyr, encoding='utf-8') as f:
                        for b in T.unique_blocks(T.parse_lyrics(f.read())):
                            lyric_lines.extend(b['lines'])
                rel = os.path.relpath(audio, root).replace(os.sep, '/')
                return self._json({
                    'song': os.path.basename(sd),
                    'audio_url': '/' + urllib.parse.quote(rel),
                    'config': cfg, 'timings': timings, 'lyric_lines': lyric_lines,
                })
            return super().do_GET()

        def do_POST(self):
            p = urllib.parse.urlparse(self.path)
            if p.path != '/api/save':
                return self._json({'error': 'unknown'}, 404)
            n = int(self.headers.get('Content-Length', 0))
            body = json.loads(self.rfile.read(n).decode('utf-8'))
            duration = float(body.get('duration') or C.audio_duration(C.find_audio(sd)))
            lines = M.label_confidence(M.tidy_lines(body.get('lines', []), duration))
            blocks = []
            lyr = os.path.join(sd, 'lyrics.txt')
            if os.path.exists(lyr):
                with open(lyr, encoding='utf-8') as f:
                    blocks = T.unique_blocks(T.parse_lyrics(f.read()))
            try:
                sections = M.rebuild_sections(lines, blocks, duration)
            except Exception as e:
                C.warn('could not rebuild sections (%s) - keeping the old ones' % e)
                old = C.read_json(os.path.join(sd, 'timings.json')) or {}
                sections = old.get('sections', [])
            # keep a one-step backup the first time we overwrite
            tj = os.path.join(sd, 'timings.json')
            bk = os.path.join(sd, 'timings.autosync.json')
            if os.path.exists(tj) and not os.path.exists(bk):
                try:
                    import shutil
                    shutil.copy2(tj, bk)
                except Exception:
                    pass
            old_t = C.read_json(os.path.join(sd, 'timings.json')) or {}
            out = {'version': 1, 'song': os.path.basename(sd),
                   'beat': old_t.get('beat', {}),
                   'audio': os.path.basename(C.find_audio(sd)),
                   'duration': round(duration, 3), 'generated_by': 'editor',
                   'lines': lines, 'sections': sections,
                   'report': {'edited_at': time.strftime('%Y-%m-%d %H:%M')}}
            C.write_json(tj, out)
            M.write_srt(os.path.join(sd, 'lyrics.srt'), lines)
            M.write_lrc(os.path.join(sd, 'lyrics.lrc'), lines, cfg)
            C.ok('saved %d lines to timings.json (and lyrics.srt)' % len(lines))
            return self._json({'ok': True, 'lines': len(lines), 'sections': sections})
    return H


def main():
    ap = argparse.ArgumentParser(description='Open the tap-along timing editor.')
    ap.add_argument('song')
    ap.add_argument('--port', type=int, default=8777)
    ap.add_argument('--no-open', action='store_true')
    args = ap.parse_args()

    sd = C.song_dir(args.song)
    cfg = C.load_config(sd)
    C.find_audio(sd)
    rel = os.path.relpath(sd, C.ROOT).replace(os.sep, '/')

    handler = make_handler(C.ROOT, sd, cfg)
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    port = args.port
    for attempt in range(12):
        try:
            httpd = socketserver.ThreadingTCPServer(('127.0.0.1', port), handler)
            break
        except OSError:
            port += 1
    else:
        C.die('Could not open a local port for the editor.')
    url = 'http://127.0.0.1:%d/lib/editor.html?song=%s' % (port, urllib.parse.quote(rel))

    C.step('Tap-along timing editor')
    C.say('     Song   : %s' % cfg['title'])
    C.say('     Open   : %s' % url)
    C.say('')
    C.say('     How to use it:')
    C.say('       1. Press Play.')
    C.say('       2. Each time a new lyric line STARTS being sung, tap the SPACEBAR.')
    C.say('       3. Wrong by a little? Select the line and press the left/right arrow keys.')
    C.say('       4. Click "Save timings" (or press Cmd+S) when you are happy.')
    C.say('')
    C.say('     Your changes save by themselves a few seconds after you stop')
    C.say('     making them - look for "Saved automatically" on the button.')
    C.say('')
    C.say('     Leave this window open while you work. Press Control+C here when finished.')
    if not args.no_open:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        saved = C.read_json(os.path.join(sd, 'timings.json')) or {}
        if saved.get('generated_by') == 'editor':
            C.say('\n  Editor closed. Your edits are saved in timings.json.')
        else:
            C.say('')
            C.warn('Editor closed WITHOUT any edits being saved.')
            C.say('       If you had tapped through the song, that work is not on disk.')
            C.say('       Re-open with the same port to save from the still-open tab:')
            C.say('         ./fix.sh %s --port %d' % (args.song, port))


if __name__ == '__main__':
    main()
