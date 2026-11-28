"""Shared setup for the Playwright scripts: paths and browser launch.

PHOTO_SIM_SHOTS   output folder (default: <repo>/shots, git-ignored)
PHOTO_SIM_CHROMIUM path to a Chromium binary (default: Playwright's own,
                   falling back to /opt/pw-browsers/chromium if present)
"""
import os, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
URL = ROOT.joinpath('index.html').as_uri()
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
