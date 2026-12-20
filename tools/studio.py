"""Lyric Video Studio - the whole thing in a web page.

Runs only on this Mac (127.0.0.1). Nothing is uploaded anywhere.
Start it with:  ./studio.sh
"""
import json
import os
import queue
import re
import shutil
import subprocess
import sys
import threading
import time
import urllib.parse
import webbrowser
import http.server
import socketserver

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lvcommon as C
import lvtext as T
import lvmatch as M

PY_BIN = os.path.join(C.ROOT, 'venv', 'bin', 'python')
SONGS = os.path.join(C.ROOT, 'songs')
SAFE = re.compile(r'^[A-Za-z0-9][A-Za-z0-9 _-]{0,60}$')
DEFAULTS_FILE = os.path.join(C.ROOT, 'studio.json')
URL_FILE = os.path.join(C.ROOT, '.studio-url')

# settings a new song inherits, so you set them once and not per song
INHERITED = ('theme', 'format', 'motion', 'karaoke', 'whisper_model', 'language',
             'background_blur', 'background_dim', 'background_drift',
             'channel_name', 'logo_on_title', 'logo_on_credits',
             'logo_watermark', 'logo_on_thumbnail', 'watermark_corner',
             'watermark_size', 'watermark_opacity', 'credits', 'closing',
             'title_card_seconds', 'credits_seconds',
             'lyrics_font', 'lyrics_size', 'lyrics_color', 'karaoke_color', 'band_opacity')


def read_defaults():
    d = C.read_json(DEFAULTS_FILE) or {}
    return {k: v for k, v in d.items() if k in INHERITED or k == 'logo_source'}


def write_defaults(d):
    C.write_json(DEFAULTS_FILE, {k: v for k, v in d.items()
                                 if k in INHERITED or k == 'logo_source'})
AUDIO_EXT = C.AUDIO_EXT
IMAGE_EXT = ('.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp')


# --------------------------------------------------------------- jobs
class Job:
    _n = 0
    lock = threading.Lock()

    def __init__(self, song, action, args):
        with Job.lock:
            Job._n += 1
            self.id = Job._n
        self.song = song
        self.action = action
        self.args = args
        self.state = 'waiting'      # waiting | running | done | failed | stopped
        self.percent = 0.0
        self.message = 'waiting its turn'
        self.lines = []
        self.started = None
        self.ended = None
        self.proc = None

    def as_dict(self):
        return {'id': self.id, 'song': self.song, 'action': self.action,
                'state': self.state, 'percent': round(self.percent, 1),
                'message': self.message, 'log': self.lines[-14:],
                'started': self.started, 'ended': self.ended}


JOBS = []
QUEUE = queue.Queue()
PCT = re.compile(r'(\d{1,3}\.\d)%')
STRIP = re.compile(r'\x1b\[[0-9;]*m')


def job_command(job):
    sd = os.path.join('songs', job.song)
    if job.action == 'words':
        return [PY_BIN, '-u', os.path.join(C.ROOT, 'tools', 'transcribe.py'), sd]
    if job.action == 'sync':
        cmd = [PY_BIN, '-u', os.path.join(C.ROOT, 'tools', 'sync.py'), sd]
        if job.args.get('refresh'):
            cmd.append('--refresh')
        if job.args.get('careful'):
            cmd += ['--careful', '--refresh']
        return cmd
    if job.action == 'preview':
        return [PY_BIN, '-u', os.path.join(C.ROOT, 'tools', 'render.py'), sd,
                '--preview', str(job.args.get('seconds', 30)),
                '--start', str(job.args.get('start', 0)), '--quality', '88']
    if job.action == 'render':
        return [PY_BIN, '-u', os.path.join(C.ROOT, 'tools', 'render.py'), sd]
    if job.action == 'thumbnail':
        return [PY_BIN, '-u', os.path.join(C.ROOT, 'tools', 'render.py'), sd,
                '--thumbnail-only']
    if job.action == 'selfcheck':
        return ['/bin/bash', os.path.join(C.ROOT, 'test.sh')]
    raise ValueError('unknown action ' + job.action)


def worker():
    while True:
        job = QUEUE.get()
        if job.state == 'stopped':
            QUEUE.task_done()
            continue
        job.state = 'running'
        job.started = time.time()
        job.message = 'starting'
        try:
            cmd = job_command(job)
            job.proc = subprocess.Popen(cmd, cwd=C.ROOT, stdout=subprocess.PIPE,
                                        stderr=subprocess.STDOUT, text=True,
                                        bufsize=1, errors='replace')
            for raw in job.proc.stdout:
                line = STRIP.sub('', raw.rstrip('\n')).rstrip()
                if not line.strip():
                    continue
                m = PCT.search(line)
                if m:
                    try:
                        job.percent = float(m.group(1))
                    except ValueError:
                        pass
                    job.message = line.strip()[:120]
                    continue
                job.lines.append(line[:200])
                if len(job.lines) > 400:
                    del job.lines[:200]
                low = line.lower()
                if '==>' in line or ' ok ' in low:
                    job.message = line.replace('==>', '').strip()[:120]
            rc = job.proc.wait()
            if job.state == 'stopped':
                pass
            elif rc == 0:
                job.state = 'done'
                job.percent = 100.0
                job.message = 'finished'
            else:
                job.state = 'failed'
                job.message = 'stopped with an error'
        except Exception as e:
            job.state = 'failed'
            job.message = '%s: %s' % (type(e).__name__, e)
        finally:
            job.ended = time.time()
            job.proc = None
            QUEUE.task_done()


threading.Thread(target=worker, daemon=True).start()


# --------------------------------------------------------------- songs
def disk_usage():
    """How much space the working files are taking."""
    total, per = 0, []
    if os.path.isdir(SONGS):
        for name in sorted(os.listdir(SONGS)):
            w = os.path.join(SONGS, name, '.work')
            if not os.path.isdir(w):
                continue
            n = 0
            for root, _dirs, files in os.walk(w):
                for f in files:
                    try:
                        n += os.path.getsize(os.path.join(root, f))
                    except OSError:
                        pass
            if n:
                per.append({'song': name, 'mb': round(n / 1e6, 1)})
                total += n
    return {'work_mb': round(total / 1e6, 1), 'per_song': per}


def song_list():
    out = []
    if not os.path.isdir(SONGS):
        return out
    for name in sorted(os.listdir(SONGS)):
        d = os.path.join(SONGS, name)
        if not os.path.isdir(d) or name.startswith('.'):
            continue
        files = os.listdir(d)
        audio = next((f for f in sorted(files) if f.lower().endswith(AUDIO_EXT)), None)
        timings = C.read_json(os.path.join(d, 'timings.json')) or {}
        video = next((f for f in files if f.lower().endswith('.mp4')
                      and not f.startswith('preview')), None)
        lyr = os.path.join(d, 'lyrics.txt')
        nlines = 0
        if os.path.exists(lyr):
            with open(lyr, encoding='utf-8') as f:
                # the different lines, however lyrics.txt was written
                nlines = sum(len(b['lines']) for b in
                             T.unique_blocks(T.parse_lyrics(f.read())))
        cfg = {}
        try:
            cfg = C.read_json(os.path.join(d, 'song.json')) or {}
        except Exception:
            pass
        out.append({
            'name': name,
            'title': cfg.get('title') or name,
            'audio': audio,
            'duration': timings.get('duration') or (
                C.audio_duration(os.path.join(d, audio)) if audio else 0),
            'lyric_lines': nlines,
            'placed': len(timings.get('lines') or []),
            'has_timings': bool(timings.get('lines')),
            'video': video,
            'is_template': name == '_sample',
        })
    return out


def song_detail(name):
    d = os.path.join(SONGS, name)
    cfg = C.load_config(d)
    files = sorted(os.listdir(d))
    lyr = ''
    p = os.path.join(d, 'lyrics.txt')
    if os.path.exists(p):
        with open(p, encoding='utf-8') as f:
            lyr = f.read()
    timings = C.read_json(os.path.join(d, 'timings.json')) or {}
    report = timings.get('report') or {}
    audio_name = next((f for f in files if f.lower().endswith(AUDIO_EXT)), None)
    draft = ''
    dp = os.path.join(d, 'transcript-draft.txt')
    if os.path.exists(dp):
        with open(dp, encoding='utf-8') as f:
            draft = f.read()
    return {
        'name': name, 'config': cfg, 'lyrics': lyr,
        'draft': draft,
        'unsure': (C.read_json(os.path.join(d, '.work', 'draft-unsure.json')) or [])[:40],
        'listening': any(j.song == name and j.action == 'words'
                         and j.state in ('waiting', 'running') for j in JOBS),
        'files': files,
        'audio': audio_name,
        # thumbnail.jpg is generated by the renderer, not a background choice
        'images': [f for f in files if f.lower().endswith(IMAGE_EXT)
                   and not f.lower().startswith('logo.')
                   and f.lower() != 'thumbnail.jpg'],
        'logo': next((f for f in files if f.lower().startswith('logo.')
                      and f.lower().endswith(IMAGE_EXT)), None),
        # before the timing is found there is no timings.json to ask
        'duration': timings.get('duration') or (
            C.audio_duration(os.path.join(d, audio_name)) if audio_name else 0),
        'placed': len(timings.get('lines') or []),
        'sections': timings.get('sections') or [],
        'missing': report.get('lyric_lines_never_found') or [],
        'shifted_by': timings.get('shifted_by', 0),
        'lines': [{'text': l['text'], 'start': l['start'], 'end': l['end'],
                   'confidence': l.get('confidence', 0), 'check': bool(l.get('check')),
                   'how': l.get('how', ''), 'why': l.get('why', '')}
                  for l in (timings.get('lines') or [])],
        'video': next((f for f in files if f.lower().endswith('.mp4')
                       and not f.startswith('preview')), None),
        'preview': 'preview.mp4' if 'preview.mp4' in files else None,
        # the time on the end makes the browser fetch a remade thumbnail
        'thumbnail': ('thumbnail.jpg?v=%d' % os.path.getmtime(os.path.join(d, 'thumbnail.jpg'))
                      if 'thumbnail.jpg' in files else None),
    }


def themes():
    d = os.path.join(C.ROOT, 'themes')
    out = []
    for t in sorted(os.listdir(d)):
        if not os.path.isdir(os.path.join(d, t)):
            continue
        th = C.read_json(os.path.join(d, t, 'theme.json')) or {}
        scenes = []
        for pool in (th.get('assign') or {}).values():
            scenes += [s for s in pool if s not in scenes]
        out.append({'name': t, 'display': th.get('display', t), 'scenes': scenes,
                    'kind': th.get('kind', 'devotional'),
                    'text_color': (th.get('style') or {}).get('textColor', '#FFF8E7'),
                    'karaoke_color': (th.get('style') or {}).get('karaokeColor', '#FFD978'),
                    'thumbnail_scene': th.get('thumbnail_scene', '')})
    return out


# --------------------------------------------------------------- server
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=C.ROOT, **kw)

    def log_message(self, *a):
        pass

    def _json(self, obj, code=200):
        data = json.dumps(obj, ensure_ascii=False, default=str).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(data)

    def _q(self):
        return urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)

    def _arg(self, k, default=None):
        v = self._q().get(k)
        return v[0] if v else default

    def _body(self):
        n = int(self.headers.get('Content-Length', 0))
        return self.rfile.read(n) if n else b''

    def _safe_song(self):
        name = self._arg('song', '')
        if not SAFE.match(name or '') or not os.path.isdir(os.path.join(SONGS, name)):
            self._json({'error': 'unknown song'}, 404)
            return None
        return name

    # ---------------- GET ----------------
    def do_GET(self):
        p = urllib.parse.urlparse(self.path).path
        if p in ('/', '/index.html'):
            self.path = '/lib/studio.html'
            return super().do_GET()
        if p == '/api/songs':
            return self._json({'songs': song_list(), 'themes': themes()})
        if p == '/api/song':
            # the tap-along editor asks with ?dir=songs/<name>
            dirarg = self._arg('dir')
            if dirarg:
                return self.editor_payload(os.path.basename(dirarg.rstrip('/')))
            name = self._safe_song()
            return None if name is None else self._json(song_detail(name))
        if p == '/api/project':
            return self.project_for_preview()
        if p == '/api/defaults':
            return self._json({'defaults': read_defaults(), 'inherited': list(INHERITED)})
        if p == '/api/version':
            return self._json({'version': C.VERSION})
        if p == '/api/disk':
            return self._json(disk_usage())
        if p == '/api/jobs':
            return self._json({'jobs': [j.as_dict() for j in JOBS[-40:]]})
        # audio files need byte-range support so the player can seek
        if p.lower().endswith(AUDIO_EXT):
            local = self.translate_path(urllib.parse.unquote(p))
            if os.path.isfile(local):
                return self._range(local)
        return super().do_GET()

    def project_for_preview(self):
        """Everything the live preview page needs to draw the real video."""
        name = self._safe_song()
        if name is None:
            return
        d = os.path.join(SONGS, name)
        cfg = C.load_config(d)
        timings = C.read_json(os.path.join(d, 'timings.json'))
        if not timings or not timings.get('lines'):
            return self._json({'error': 'This song has no timings yet - '
                                        'run "Find the timing" first.'}, 400)
        try:
            import render as R
            proj, theme = R.build_project(d, cfg, timings, 30, None)
        except Exception as e:
            return self._json({'error': '%s: %s' % (type(e).__name__, e)}, 500)
        audio = C.find_audio(d)
        rel = os.path.relpath(audio, C.ROOT).replace(os.sep, '/')
        return self._json({
            'project': proj,
            'theme': {'files': theme.get('files', [])},
            'audio_url': '/' + urllib.parse.quote(rel),
            'title': cfg.get('title') or name,
        })

    def editor_payload(self, name):
        """What the tap-along editor needs to load a song."""
        if not SAFE.match(name or '') or not os.path.isdir(os.path.join(SONGS, name)):
            return self._json({'error': 'unknown song'}, 404)
        d = os.path.join(SONGS, name)
        audio = C.find_audio(d)
        timings = C.read_json(os.path.join(d, 'timings.json'))
        if not timings:
            timings = {'duration': C.audio_duration(audio), 'lines': [], 'sections': []}
        lyric_lines = []
        lp = os.path.join(d, 'lyrics.txt')
        if os.path.exists(lp):
            with open(lp, encoding='utf-8') as f:
                for b in T.unique_blocks(T.parse_lyrics(f.read())):
                    lyric_lines.extend(b['lines'])
        rel = os.path.relpath(audio, C.ROOT).replace(os.sep, '/')
        return self._json({
            'song': name,
            'audio_url': '/' + urllib.parse.quote(rel),
            'config': C.load_config(d),
            'timings': timings,
            'lyric_lines': lyric_lines,
        })

    def save_timings(self):
        """Called by the tap-along editor when it saves."""
        body = json.loads(self._body() or b'{}')
        name = os.path.basename(str(body.get('song') or ''))
        if not SAFE.match(name) or not os.path.isdir(os.path.join(SONGS, name)):
            return self._json({'error': 'unknown song'}, 404)
        d = os.path.join(SONGS, name)
        duration = float(body.get('duration') or C.audio_duration(C.find_audio(d)))
        lines = M.label_confidence(M.tidy_lines(body.get('lines', []), duration))
        blocks = []
        lp = os.path.join(d, 'lyrics.txt')
        if os.path.exists(lp):
            with open(lp, encoding='utf-8') as f:
                blocks = T.unique_blocks(T.parse_lyrics(f.read()))
        try:
            sections = M.rebuild_sections(lines, blocks, duration)
        except Exception:
            sections = (C.read_json(os.path.join(d, 'timings.json')) or {}).get('sections', [])
        tj = os.path.join(d, 'timings.json')
        old = C.read_json(tj) or {}
        bk = os.path.join(d, 'timings.autosync.json')
        if os.path.exists(tj) and not os.path.exists(bk):
            try:
                shutil.copy2(tj, bk)
            except Exception:
                pass
        C.write_json(tj, {
            'version': 1, 'song': name, 'audio': os.path.basename(C.find_audio(d)),
            'duration': round(duration, 3), 'generated_by': 'editor',
            'beat': old.get('beat', {}), 'lines': lines, 'sections': sections,
            'report': {'edited_at': time.strftime('%Y-%m-%d %H:%M')},
        })
        M.write_srt(os.path.join(d, 'lyrics.srt'), lines)
        M.write_lrc(os.path.join(d, 'lyrics.lrc'), lines, C.load_config(d))
        return self._json({'ok': True, 'lines': len(lines), 'sections': sections})

    def _range(self, path):
        import mimetypes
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
                status = 206
        length = end - start + 1
        self.send_response(status)
        self.send_header('Content-Type', ctype)
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Length', str(length))
        if status == 206:
            self.send_header('Content-Range', 'bytes %d-%d/%d' % (start, end, size))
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

    # ---------------- POST ----------------
    def do_POST(self):
        p = urllib.parse.urlparse(self.path).path
        try:
            if p == '/api/create':
                return self.create_song()
            if p == '/api/upload':
                return self.upload()
            if p == '/api/config':
                return self.save_config()
            if p == '/api/lyrics':
                return self.save_lyrics()
            if p == '/api/job':
                return self.start_job()
            if p == '/api/job/stop':
                return self.stop_job()
            if p == '/api/defaults':
                return self.save_defaults()
            if p == '/api/library':
                return self.library_action()
            if p == '/api/batch':
                return self.batch()
            if p == '/api/cleanup':
                return self.cleanup_work()
            if p == '/api/shift':
                return self.shift_lines()
            if p == '/api/save':
                return self.save_timings()
            if p == '/api/reveal':
                return self.reveal()
            if p == '/api/delete-file':
                return self.delete_file()
            if p == '/api/quit':
                return self.quit()
        except Exception as e:
            return self._json({'error': '%s: %s' % (type(e).__name__, e)}, 500)
        return self._json({'error': 'unknown'}, 404)

    def create_song(self):
        body = json.loads(self._body() or b'{}')
        name = (body.get('name') or '').strip()
        if not SAFE.match(name):
            return self._json({'error': 'Use letters, numbers, spaces, - and _ only.'}, 400)
        name = name.replace(' ', '-').lower()
        dest = os.path.join(SONGS, name)
        if os.path.exists(dest):
            return self._json({'error': 'A song called "%s" already exists.' % name}, 400)
        shutil.copytree(os.path.join(SONGS, '_sample'), dest)
        for junk in ('READ-ME-FIRST.txt',):
            C.cleanup(os.path.join(dest, junk))
        cfg = C.read_json(os.path.join(dest, 'song.json')) or {}
        cfg.update(read_defaults())          # inherit the studio-wide settings
        cfg['title'] = body.get('title') or name.replace('-', ' ').title()
        C.write_json(os.path.join(dest, 'song.json'), cfg)
        open(os.path.join(dest, 'lyrics.txt'), 'w', encoding='utf-8').write('')
        return self._json({'ok': True, 'name': name})

    def upload(self):
        name = self._safe_song()
        if name is None:
            return
        kind = self._arg('kind', 'audio')
        fname = os.path.basename(self._arg('name', 'file'))
        fname = re.sub(r'[^A-Za-z0-9._-]', '_', fname)
        ext = os.path.splitext(fname)[1].lower()
        d = os.path.join(SONGS, name)
        if kind == 'audio':
            if ext not in AUDIO_EXT:
                return self._json({'error': 'That is not an audio file (%s).' % ext}, 400)
            for f in os.listdir(d):          # only one song per folder
                if f.lower().endswith(AUDIO_EXT):
                    os.remove(os.path.join(d, f))
            fname = 'song' + ext
        elif kind in ('image', 'logo'):
            if ext not in IMAGE_EXT:
                return self._json({'error': 'That is not a picture (%s).' % ext}, 400)
            if kind == 'logo':
                for f in os.listdir(d):
                    if f.lower().startswith('logo.') and f.lower().endswith(IMAGE_EXT):
                        os.remove(os.path.join(d, f))
                fname = 'logo' + ext
        else:
            return self._json({'error': 'unknown kind'}, 400)
        data = self._body()
        if not data:
            return self._json({'error': 'The file arrived empty.'}, 400)
        with open(os.path.join(d, fname), 'wb') as f:
            f.write(data)
        if kind == 'audio':
            C.cleanup(os.path.join(d, '.work'))   # old transcript no longer applies
        if kind == 'logo':
            cp = os.path.join(d, 'song.json')
            cfg = C.read_json(cp) or {}
            cfg['logo_image'] = fname
            C.write_json(cp, cfg)
        return self._json({'ok': True, 'file': fname, 'bytes': len(data)})

    def save_config(self):
        name = self._safe_song()
        if name is None:
            return
        body = json.loads(self._body() or b'{}')
        p = os.path.join(SONGS, name, 'song.json')
        cfg = C.read_json(p) or {}
        cfg.update(body)
        C.write_json(p, cfg)
        return self._json({'ok': True})

    def save_lyrics(self):
        name = self._safe_song()
        if name is None:
            return
        text = self._body().decode('utf-8')
        with open(os.path.join(SONGS, name, 'lyrics.txt'), 'w', encoding='utf-8') as f:
            f.write(text)
        return self._json({'ok': True, 'bytes': len(text)})

    def start_job(self):
        body = json.loads(self._body() or b'{}')
        name = body.get('song')
        action = body.get('action')
        if action == 'selfcheck':
            name = 'the studio'        # not about one song
        elif not SAFE.match(name or '') or not os.path.isdir(os.path.join(SONGS, name)):
            return self._json({'error': 'unknown song'}, 404)
        if action not in ('words', 'sync', 'preview', 'render', 'thumbnail', 'selfcheck'):
            return self._json({'error': 'unknown action'}, 400)
        for j in JOBS:
            if j.song == name and j.action == action and j.state in ('waiting', 'running'):
                return self._json({'error': 'That is already running for this song.'}, 400)
        job = Job(name, action, body.get('args') or {})
        JOBS.append(job)
        QUEUE.put(job)
        return self._json({'ok': True, 'job': job.as_dict()})

    def stop_job(self):
        body = json.loads(self._body() or b'{}')
        jid = body.get('id')
        for j in JOBS:
            if j.id == jid:
                j.state = 'stopped'
                j.message = 'stopped by you'
                if j.proc:
                    try:
                        j.proc.terminate()
                    except Exception:
                        pass
                return self._json({'ok': True})
        return self._json({'error': 'no such job'}, 404)

    def quit(self):
        """Close the Studio from its own page (the app has no Terminal).

        A render still going would be lost, so the page is told about it
        first and has to ask again with force to stop it.
        """
        body = json.loads(self._body() or b'{}')
        busy = [j for j in JOBS if j.state in ('waiting', 'running')]
        if busy and not body.get('force'):
            return self._json({'busy': len(busy),
                               'what': ['%s - %s' % (j.song, j.action) for j in busy]})
        for j in busy:
            j.state = 'stopped'
            j.message = 'stopped when the Studio closed'
            if j.proc:
                try:
                    j.proc.terminate()
                except Exception:
                    pass
        self._json({'ok': True})
        threading.Thread(target=self.server.shutdown, daemon=True).start()

    def save_defaults(self):
        body = json.loads(self._body() or b'{}')
        cur = read_defaults()
        cur.update({k: v for k, v in body.items() if k in INHERITED})
        write_defaults(cur)
        if body.get('apply_to_all'):
            n = 0
            for name in os.listdir(SONGS):
                d = os.path.join(SONGS, name)
                if not os.path.isdir(d) or name == '_sample' or name.startswith('.'):
                    continue
                cp = os.path.join(d, 'song.json')
                cfg = C.read_json(cp) or {}
                cfg.update(cur)
                C.write_json(cp, cfg)
                n += 1
            return self._json({'ok': True, 'applied_to': n})
        return self._json({'ok': True})

    def library_action(self):
        """Rename, duplicate or remove a song folder."""
        body = json.loads(self._body() or b'{}')
        what = body.get('do')
        name = os.path.basename(str(body.get('song') or ''))
        if not SAFE.match(name) or not os.path.isdir(os.path.join(SONGS, name)):
            return self._json({'error': 'unknown song'}, 404)
        src = os.path.join(SONGS, name)

        if what in ('rename', 'duplicate'):
            to = (body.get('to') or '').strip()
            if not SAFE.match(to):
                return self._json({'error': 'Use letters, numbers, spaces, - and _ only.'}, 400)
            to = to.replace(' ', '-').lower()
            dest = os.path.join(SONGS, to)
            if os.path.exists(dest):
                return self._json({'error': 'A song called "%s" already exists.' % to}, 400)
            if what == 'rename':
                os.rename(src, dest)
            else:
                shutil.copytree(src, dest, ignore=shutil.ignore_patterns(
                    '.work', '*.mp4', 'thumbnail.jpg'))
            return self._json({'ok': True, 'name': to})

        if what == 'delete':
            # into the Trash, never a straight delete - it must be recoverable
            trash = os.path.expanduser('~/.Trash')
            dest = os.path.join(trash, name)
            if os.path.exists(dest):
                dest = os.path.join(trash, '%s %s' % (name, time.strftime('%H%M%S')))
            try:
                shutil.move(src, dest)
            except Exception as e:
                return self._json({'error': 'Could not move it to the Trash: %s' % e}, 500)
            return self._json({'ok': True, 'trashed': dest})

        return self._json({'error': 'unknown action'}, 400)

    def batch(self):
        """Queue the same job for many songs at once."""
        body = json.loads(self._body() or b'{}')
        action = body.get('action')
        if action not in ('sync', 'render'):
            return self._json({'error': 'unknown action'}, 400)
        only_needed = bool(body.get('only_needed', True))
        queued, skipped = [], []
        for s2 in song_list():
            if s2['is_template']:
                continue
            if not s2['audio'] or not s2['lyric_lines']:
                skipped.append(s2['name'])
                continue
            if only_needed:
                if action == 'sync' and s2['has_timings']:
                    skipped.append(s2['name'])
                    continue
                if action == 'render' and s2['video']:
                    skipped.append(s2['name'])
                    continue
            if action == 'render' and not s2['has_timings']:
                skipped.append(s2['name'])
                continue
            if any(j.song == s2['name'] and j.action == action
                   and j.state in ('waiting', 'running') for j in JOBS):
                continue
            job = Job(s2['name'], action, {})
            JOBS.append(job)
            QUEUE.put(job)
            queued.append(s2['name'])
        return self._json({'ok': True, 'queued': queued, 'skipped': skipped})

    def cleanup_work(self):
        """Throw away the working files - they are rebuilt when needed."""
        body = json.loads(self._body() or b'{}')
        which = body.get('song')
        freed, cleared = 0, []
        names = [which] if which else [s2['name'] for s2 in song_list()]
        for name in names:
            if not name or not SAFE.match(name):
                continue
            w = os.path.join(SONGS, name, '.work')
            if not os.path.isdir(w):
                continue
            for root, _dirs, files in os.walk(w):
                for f in files:
                    try:
                        freed += os.path.getsize(os.path.join(root, f))
                    except OSError:
                        pass
            C.cleanup(w)
            cleared.append(name)
        return self._json({'ok': True, 'cleared': cleared, 'freed_mb': round(freed / 1e6, 1)})

    def shift_lines(self):
        """Move every line in a song earlier or later by the same amount."""
        body = json.loads(self._body() or b'{}')
        name = os.path.basename(str(body.get('song') or ''))
        if not SAFE.match(name) or not os.path.isdir(os.path.join(SONGS, name)):
            return self._json({'error': 'unknown song'}, 404)
        try:
            by = float(body.get('seconds') or 0)
        except (TypeError, ValueError):
            return self._json({'error': 'bad amount'}, 400)
        if not (-5.0 <= by <= 5.0):
            return self._json({'error': 'that is too big a shift'}, 400)
        d = os.path.join(SONGS, name)
        tj = os.path.join(d, 'timings.json')
        t = C.read_json(tj)
        if not t or not t.get('lines'):
            return self._json({'error': 'this song has no timings yet'}, 400)
        dur = float(t.get('duration') or 0)
        for l in t['lines']:
            l['start'] = round(max(0.0, l['start'] + by), 3)
            l['end'] = round(min(dur or l['end'] + by, l['end'] + by), 3)
            for w in (l.get('words') or []):
                w['start'] = round(max(0.0, w['start'] + by), 3)
                w['end'] = round(w['end'] + by, 3)
        t['lines'] = M.label_confidence(M.tidy_lines(t['lines'], dur))
        t['shifted_by'] = round(float(t.get('shifted_by', 0)) + by, 3)
        C.write_json(tj, t)
        M.write_srt(os.path.join(d, 'lyrics.srt'), t['lines'])
        return self._json({'ok': True, 'shifted_by': t['shifted_by']})

    def reveal(self):
        name = self._safe_song()
        if name is None:
            return
        what = self._arg('what', 'folder')
        d = os.path.join(SONGS, name)
        target = d
        if what != 'folder':
            cand = os.path.join(d, os.path.basename(what))
            if os.path.exists(cand):
                target = cand
        subprocess.Popen(['open', target])
        return self._json({'ok': True})

    def delete_file(self):
        name = self._safe_song()
        if name is None:
            return
        f = os.path.basename(self._arg('file', ''))
        if not f or os.path.splitext(f)[1].lower() not in IMAGE_EXT:
            return self._json({'error': 'only pictures can be removed here'}, 400)
        p = os.path.join(SONGS, name, f)
        if os.path.exists(p):
            os.remove(p)
        return self._json({'ok': True})


def main():
    port = 8800
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    for _ in range(12):
        try:
            httpd = socketserver.ThreadingTCPServer(('127.0.0.1', port), H)
            break
        except OSError:
            port += 1
    else:
        C.die('Could not open a port for the Studio.')
    url = 'http://127.0.0.1:%d/' % port
    # the app reads this to find a Studio that is already running
    C.write_text(URL_FILE, url)
    C.step('Lyric Video Studio')
    C.say('     Open:  %s' % url)
    C.say('')
    C.say('     Everything happens in that page: add a song, type the lyrics,')
    C.say('     choose a picture or a theme, and render.')
    C.say('')
    C.say('     Leave this window open. Press Control+C here to stop the Studio.')
    if '--no-open' not in sys.argv:
        threading.Timer(0.8, lambda: webbrowser.open(url)).start()
    try:
        httpd.serve_forever()
        C.say('\n  Studio closed from its page.')
    except KeyboardInterrupt:
        C.say('\n  Studio stopped.')
    finally:
        C.cleanup(URL_FILE)


if __name__ == '__main__':
    main()
