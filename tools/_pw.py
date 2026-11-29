"""Shared setup for the Playwright scripts: paths and browser launch.

PHOTO_SIM_SHOTS   output folder (default: <repo>/shots, git-ignored)
PHOTO_SIM_CHROMIUM path to a Chromium binary (default: Playwright's own,
                   falling back to /opt/pw-browsers/chromium if present)
"""
import os, pathlib, functools, threading, http.server
ROOT = pathlib.Path(__file__).resolve().parents[1]

class _Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

# The app is served over http (ES modules do not load from file://). One server per script run, repo root as web root.
_srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(_Quiet, directory=str(ROOT)))
threading.Thread(target=_srv.serve_forever, daemon=True).start()

def url(name='index.html'):
    return f'http://127.0.0.1:{_srv.server_port}/{name}'

URL = url('index.html')
SHOTS = pathlib.Path(os.environ.get('PHOTO_SIM_SHOTS') or ROOT / 'shots')
SHOTS.mkdir(parents=True, exist_ok=True)

def launch(p):
    exe = os.environ.get('PHOTO_SIM_CHROMIUM')
    args = ['--no-sandbox']
    if exe:
        return p.chromium.launch(executable_path=exe, args=args)
    try:
        return p.chromium.launch(args=args)
    except Exception:
        fb = '/opt/pw-browsers/chromium'
        if os.path.exists(fb):
            return p.chromium.launch(executable_path=fb, args=args)
        raise
