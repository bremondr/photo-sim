"""Dump the computed style of every element: python3 tools/styles.py out.json ; diff two dumps with: python3 tools/styles.py --diff a.json b.json
A CSS refactor must leave this identical (stronger than a screenshot: it covers states a screenshot does not show)."""
import sys, json
from _pw import URL, launch
from playwright.sync_api import sync_playwright
JS = """()=>{const out={};document.querySelectorAll('body, body *').forEach((e,i)=>{
 const cs=getComputedStyle(e),o={};for(const k of cs)o[k]=cs.getPropertyValue(k);
 const r=e.getBoundingClientRect();o.__box=[r.x,r.y,r.width,r.height].map(v=>Math.round(v*10)/10).join(',');
 out[i+':'+e.tagName+(e.id?'#'+e.id:'')]=o});return out}"""
if sys.argv[1] == '--diff':
    a, b = (json.load(open(f)) for f in sys.argv[2:4]); n = 0
    for k in sorted(k for k in set(a) | set(b) if not k.endswith(':SCRIPT')):
        if k not in a or k not in b: print('ONLY', k); n += 1; continue
        d = [p for p in a[k] if a[k][p] != b[k].get(p)]
        if d: n += 1; print('DIFF', k, [(p, a[k][p], b[k][p]) for p in d[:4]])
    print(len(a), 'elements,', n, 'differ'); sys.exit(1 if n else 0)
with sync_playwright() as p:
    b = launch(p); pg = b.new_page(viewport={"width": 1180, "height": 820}); pg.goto(URL); pg.wait_for_timeout(1200)
    json.dump(pg.evaluate(JS), open(sys.argv[1], 'w')); b.close()
