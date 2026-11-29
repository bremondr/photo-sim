"""Inventory of every event listener the page registers while loading (addEventListener and on... properties), as a
sorted list of "target:event". Two versions of the app must register the same set.

  python3 tools/listeners.py [--root DIR --page NAME] [--out f.json]     list them
  python3 tools/listeners.py --diff a.json b.json                         compare two lists; exit 1 on a difference"""
import sys, json, argparse
import _pw
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--root'); ap.add_argument('--page', default='app.html'); ap.add_argument('--out'); ap.add_argument('--diff', nargs=2)
a = ap.parse_args()
if a.diff:
    x, y = (set(json.load(open(f))) for f in a.diff)
    for k in sorted(x - y): print('ONLY IN FIRST ', k)
    for k in sorted(y - x): print('ONLY IN SECOND', k)
    print(len(x), 'vs', len(y), 'listeners;', len(x ^ y), 'differ'); sys.exit(1 if x ^ y else 0)
url = _pw.serve(a.root)(a.page) if a.root else _pw.url(a.page)
INIT = """(()=>{window.__L=[];const d=t=>t===document?'document':t===window?'window':t.id?'#'+t.id:(t.tagName||'?').toLowerCase()+(t.className&&t.className.baseVal===undefined?'.'+String(t.className).trim().split(/\\s+/).join('.'):'');
const o=EventTarget.prototype.addEventListener;EventTarget.prototype.addEventListener=function(t,f,c){try{window.__L.push(d(this)+':'+t)}catch(e){}return o.call(this,t,f,c)}})()"""
with sync_playwright() as p:
    b = _pw.launch(p); pg = b.new_page(viewport={"width": 1180, "height": 820}); pg.add_init_script(INIT)
    pg.goto(url); pg.wait_for_timeout(1500)
    got = pg.evaluate("""()=>{const L=[...window.__L];document.querySelectorAll('*').forEach(e=>{for(const k in e)if(k.startsWith('on')&&typeof e[k]==='function'){L.push((e.id?'#'+e.id:e.tagName.toLowerCase()+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\\s+/).join('.'):''))+':'+k)}});return L}""")
    b.close()
res = sorted(got)
if a.out: json.dump(res, open(a.out, 'w'), indent=0)
print(len(res), 'listeners registered during load')
