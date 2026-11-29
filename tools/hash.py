"""Hash the raw camera canvas in every scene: python tools/hash.py [page.html ...] (default: index.html). Equal output = same picture."""
import sys, hashlib, pathlib
from _pw import ROOT, launch
from playwright.sync_api import sync_playwright
pages = [pathlib.Path(a).resolve() for a in sys.argv[1:]] or [ROOT / 'index.html']
with sync_playwright() as p:
    b = launch(p)
    for f in pages:
        pg = b.new_page(viewport={"width": 1180, "height": 820}); pg.goto(f.as_uri()); pg.wait_for_timeout(800)
        out = []
        for i in range(5):
            pg.evaluate(f"()=>{{__sim.S.scene={i};__sim.invGeo();}}"); pg.wait_for_timeout(1200)
            d = pg.evaluate("()=>document.querySelector('#lcd').toDataURL()")
            out.append(hashlib.md5(d.encode()).hexdigest()[:10])
        print(f.name, out); pg.close()
    b.close()
