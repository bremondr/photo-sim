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

def serve(root):
    """Serve another folder (for example a checkout of an older commit) and return its url(name) function."""
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(_Quiet, directory=str(root)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return lambda name='app.html': f'http://127.0.0.1:{srv.server_port}/{name}'

def url(name='app.html'):
    return f'http://127.0.0.1:{_srv.server_port}/{name}'

URL = url('app.html')
SHOTS = pathlib.Path(os.environ.get('PHOTO_SIM_SHOTS') or ROOT / 'shots')
SHOTS.mkdir(parents=True, exist_ok=True)

# Screenshots must be repeatable: switch CSS transitions and animations off (pages still run their own JS timing).
_CALM = "document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}';document.head.appendChild(s)})"

def _calm(browser):
    orig = browser.new_page
    def new_page(*a, **k):
        pg = orig(*a, **k); pg.add_init_script(_CALM); return pg
    browser.new_page = new_page
    return browser

def launch(p):
    return _calm(_launch(p))

def _launch(p):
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
