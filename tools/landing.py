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
    # real pointer drag of the shutter slider, CPU throttled 4x, layout shift + picture response
    for name, w, h, touch in (('desktop', 1280, 800, False), ('phone', 390, 844, True)):
        for lang in ('en', 'cs'):
            ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, is_mobile=touch)
            pg = ctx.new_page()
            pg.add_init_script("window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())window.__cls+=e.value}).observe({type:'layout-shift',buffered:true})")
            ctx.new_cdp_session(pg).send('Emulation.setCPUThrottlingRate', {'rate': 4})
            pg.goto(URL); pg.wait_for_timeout(1200)
            if lang == 'cs': pg.click('#langSeg button[data-l=cs]'); pg.wait_for_timeout(200)
            sg = lambda: pg.evaluate("(()=>{const c=document.getElementById('demoCv');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let a=0;for(let i=0;i<d.length;i+=97)a=(a*31+d[i])|0;return a})()")
            pg.wait_for_timeout(300); cls0 = pg.evaluate('window.__cls')
            for sl in ('#shIn', '#apIn'):
                bx = pg.locator(sl).bounding_box(); y = bx['y'] + bx['height'] / 2
                x0, x1 = bx['x'] + 3, bx['x'] + bx['width'] - 3
                pg.mouse.move(x1, y); pg.mouse.down(); pg.wait_for_timeout(150)
                sigs, tops = [sg()], set()
                for i in range(1, 11):
                    pg.mouse.move(x1 + (x0 - x1) * i / 10, y); pg.wait_for_timeout(200)
                    sigs.append(sg()); tops.add(round(pg.evaluate("document.querySelector('h1').getBoundingClientRect().top"))); tops.add(round(pg.evaluate("document.querySelector('.demo').getBoundingClientRect().height")))
                pg.mouse.up()
                steps = [i for i in range(1, 11) if sigs[i] != sigs[i - 1]]
                chk(len(steps) >= 8, f'{name}/{lang}: {sl} drag changes the picture on {len(steps)} of 10 steps')
                chk(len(tops) <= 2, f'{name}/{lang}: {sl} drag does not move headline or demo box {sorted(tops)}')
            cls = pg.evaluate('window.__cls') - cls0
            # aperture must change the picture a lot between wide open and closed down (background blur)
            def pix():
                return pg.evaluate("(()=>{const c=document.getElementById('demoCv');return Array.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data)})()")
            pg.fill('#apIn', '3'); pg.wait_for_timeout(300); pa = pix()
            pg.fill('#apIn', '21'); pg.wait_for_timeout(300); pb = pix()
            md = sum(abs(x - y) for x, y in zip(pa, pb)) / len(pa)
            chk(md >= 3.0, f'{name}/{lang}: f/2 vs f/16 differ clearly (mean pixel difference {md:.2f})')
            chk(cls < 0.001, f'{name}/{lang}: layout shift while dragging {cls:.4f}')
            ctx.close()
sys.exit(1 if bad else 0)
