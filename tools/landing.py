"""Landing page check: no page errors, no horizontal overflow, main button -> app, EN/CS switch.
Run from repo root: python3 tools/landing.py  (screenshots go to shots/)"""
import sys
from playwright.sync_api import sync_playwright
import _pw
URL = _pw.ROOT.joinpath('landing.html').as_uri()
bad = []
def chk(c, m):
    print(('ok   ' if c else 'FAIL ') + m)
    if not c: bad.append(m)
with sync_playwright() as p:
    b = _pw.launch(p)
    for name, w, h in (('desktop', 1280, 800), ('phone', 390, 844)):
        pg = b.new_page(viewport={'width': w, 'height': h}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.goto(URL)
        chk(not errs, f'{name}: no page errors {errs}')
        chk(pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), f'{name}: no horizontal overflow')
        hrefs = pg.eval_on_selector_all('a.btn[data-i=open]', 'e=>e.map(x=>x.getAttribute("href"))')
        chk(len(hrefs) == 2 and all(h == 'index.html' for h in hrefs), f'{name}: open buttons -> index.html')
        sig = lambda: pg.evaluate("(()=>{const c=document.getElementById('demoCv');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let a=0;for(let i=0;i<d.length;i+=97)a=(a*31+d[i])|0;return a})()")
        s0 = sig(); chk(s0 != 0, f'{name}: demo canvas drawn')
        pg.fill('#shIn', '15'); pg.wait_for_timeout(300)
        chk(sig() != s0 and '1/30' in pg.inner_text('#shOut'), f'{name}: shutter slider changes the picture')
        pg.fill('#shIn', '36'); pg.wait_for_timeout(100)
        pg.screenshot(path=str(_pw.SHOTS / f'landing_{name}_en.png'), full_page=True)
        pg.click('#langSeg button[data-l=cs]')
        chk(pg.inner_text('h1').startswith('Podívejte') and pg.evaluate('document.documentElement.lang')=='cs', f'{name}: CS switch')
        chk(pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), f'{name}: no overflow in CS')
        pg.screenshot(path=str(_pw.SHOTS / f'landing_{name}_cs.png'), full_page=True)
        pg.click('#langSeg button[data-l=en]')
        chk(pg.inner_text('h1').startswith('See what'), f'{name}: back to EN')
        pg.close()
    b.close()
sys.exit(1 if bad else 0)
