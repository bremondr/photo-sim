"""Pixel-hash check of the raw camera canvas (#lcd): the proof that a refactor changed nothing.

  python3 tools/hash.py                    print hashes (every place and condition, plus 3 settings changes)
  python3 tools/hash.py --save before.json record them (run on the untouched code)
  python3 tools/hash.py --check before.json compare; exit 1 on any difference

Output is deterministic (seeded noise), so any difference is real."""
import sys, json, hashlib
from _pw import url, launch
from playwright.sync_api import sync_playwright

# name -> JS run in a fresh page; the canvas is hashed after it settles
SET = "()=>{const s=__sim.S;%s;__sim.syncExp();__sim.syncKnobs();__sim.invGeo();}"
PLACES = {'park': ['midday', 'overcast', 'dusk', 'night'], 'street': ['midday', 'overcast', 'dusk', 'night'], 'studio': ['lamp']}
CASES = [(f"{pl}_{c}", f"()=>__sim.setScene('{pl}','{c}')") for pl, cs in PLACES.items() for c in cs] + [
    ("bokeh",  SET % "s.f=200;s.ai=0;s.focus={mode:'subj',d:9}"),
    ("slow",   SET % "s.f=70;s.ai=12;s.si=15"),
    ("noisy",  SET % "s.ai=24;s.si=36;s.ii=18;s.wb=3200"),
]

def run():
    out = {}
    with sync_playwright() as p:
        b = launch(p)
        for name, js in CASES:
            pg = b.new_page(viewport={"width": 1180, "height": 820}); pg.goto(url('index.html')); pg.wait_for_timeout(800)
            pg.evaluate(js); pg.wait_for_timeout(1200)
            d = pg.evaluate("()=>document.querySelector('#lcd').toDataURL()")
            out[name] = hashlib.md5(d.encode()).hexdigest()[:12]; pg.close()
        b.close()
    return out

if __name__ == '__main__':
    a = sys.argv[1:]
    res = run()
    if a[:1] == ['--check']:
        ref = json.load(open(a[1])); bad = [k for k in ref if ref[k] != res.get(k)]
        for k in ref: print('same ' if k not in bad else 'DIFF ', k, res.get(k))
        print(f'{len(ref)} cases, {len(bad)} differ'); sys.exit(1 if bad else 0)
    for k, v in res.items(): print(k, v)
    if a[:1] == ['--save']: json.dump(res, open(a[1], 'w'), indent=1); print('saved', a[1])
