"""Real-input behaviour check of the Sandbox: every control is driven with real mouse and keyboard events and must
change what it should change. Unlike the pixel and style checks this catches code that is simply not wired up.

  python3 tools/behaviour.py                          check the current app (app.html); exit 1 if a control did nothing
  python3 tools/behaviour.py --root DIR --page NAME   check another checkout, e.g. an older commit (old app = index.html)
  python3 tools/behaviour.py --out f.json             also save the results; compare two runs with: --diff a.json b.json
"""
import sys, json, argparse
import _pw
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--root'); ap.add_argument('--page', default='app.html'); ap.add_argument('--out'); ap.add_argument('--diff', nargs=2)
a = ap.parse_args()
if a.diff:
    x, y = (json.load(open(f)) for f in a.diff); bad = [k for k in x if x[k] != y.get(k)]
    for k in x: print('same ' if k not in bad else 'DIFF ', k, x[k], y.get(k))
    sys.exit(1 if bad else 0)
url = _pw.serve(a.root)(a.page) if a.root else _pw.url(a.page)

STATE = """()=>{const S=__sim.S,q=s=>document.querySelector(s);return JSON.stringify({f:S.f,ai:S.ai,si:S.si,ii:S.ii,place:S.place,cond:S.cond,view:S.view,
 focus:S.focus,cam:S.cam,subj:S.subj,sunAz:Math.round(S.sunAz*10),lightEV:S.lightEV,lightK:S.lightK,handheld:S.handheld,moving:S.moving,
 toast:q('#toast').classList.contains('show')?q('#toast').textContent:'',light:q('#lightPop').classList.contains('open'),menu:q('#menuPop').classList.contains('open'),
 ex:q('#exBody').textContent,badge:q('#shotBadge').textContent,verdict:q('#verdict').textContent,lang:q('#langSeg .on').textContent,fk:document.querySelectorAll('.fk:not([hidden])').length})}"""
res = {}; errs = []
with sync_playwright() as p:
    b = _pw.launch(p); pg = b.new_page(viewport={"width": 1180, "height": 820})
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.wait_for_timeout(1500)
    st = lambda: pg.evaluate(STATE)
    def box(sel): return pg.locator(sel).bounding_box()
    def check(name, act, keys=None):
        """run act(); passes if the state (only `keys` if given) differs afterwards"""
        before = json.loads(st()); act(); pg.wait_for_timeout(450); after = json.loads(st())
        ks = keys or list(before)
        ch = [k for k in ks if before[k] != after[k]]
        res[name] = bool(ch); print(('ok   ' if ch else 'FAIL ') + name + ('  changed: ' + ','.join(ch) if ch else '  NOTHING CHANGED'))
    def drag(x, y, dx, dy, steps=8):
        pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x + dx, y + dy, steps=steps); pg.mouse.up()
    def top(x, z):   # stage canvas point of world (x, z) in the top view
        s = box('#stageCv'); sc = min(max(s['height'] / 28, 14), 30)
        return s['x'] + s['width'] / 2 + x * sc, s['y'] + s['height'] - (z + 2.2) * sc
    S = lambda: json.loads(st())
    # picture: tap to focus, scroll to zoom
    l = box('#lcd')
    check('picture: tap focuses', lambda: pg.mouse.click(l['x'] + l['width'] * .1, l['y'] + l['height'] * .2), ['focus', 'toast'])
    check('picture: scroll zooms', lambda: (pg.mouse.move(l['x'] + 100, l['y'] + 100), pg.mouse.wheel(0, -300)), ['f'])
    # top view drags
    s0 = S(); cx, cz = top(s0['cam']['x'], s0['cam']['z'])
    check('stage: drag camera', lambda: drag(cx, cz - 32, 50, -60), ['cam'])   # 32 px above: the info bar covers the camera's own spot
    s0 = S(); x, z = top(s0['subj']['x'], s0['subj']['z'])
    check('stage: drag subject', lambda: drag(x, z, 40, 30), ['subj'])
    az = S()['sunAz'] / 10; import math
    sx, sz = top(9.5 * math.sin(math.radians(az)), 11 - 9.5 * math.cos(math.radians(az)))
    check('stage: drag sun', lambda: drag(sx, sz, -60, 40), ['sunAz'])
    pg.evaluate("()=>{__sim.S.focus={mode:'dist',d:3}}"); s0 = S(); x, z = top(s0['subj']['x'], s0['subj']['z'])
    check('stage: tap subject focuses it', lambda: pg.mouse.click(x, z), ['focus', 'toast'])
    # tap an object / ground on the map focuses a distance
    st_ = box('#stageCv'); pg.evaluate("()=>{__sim.S.focus={mode:'subj',d:9}}")
    check('stage: tap ground focuses', lambda: pg.mouse.click(st_['x'] + st_['width'] * .8, st_['y'] + 250), ['focus'])
    # above and eye views: some tap on the stage must hit the subject
    for i, nm in ((1, 'above'), (2, 'eye')):
        check(f'view: {nm} button', lambda i=i: pg.locator('#views button').nth(i).click(), ['view'])
        def scan():
            sb = box('#stageCv')
            for gy in range(1, 9):
                for gx in range(1, 12):
                    pg.evaluate("()=>{__sim.S.focus={mode:'dist',d:3}}")
                    pg.mouse.click(sb['x'] + sb['width'] * gx / 12, sb['y'] + sb['height'] * gy / 10)
                    if S()['focus'] != {'mode': 'dist', 'd': 3}: return
        check(f'stage: tap in {nm} view focuses', scan, ['focus'])
    pg.locator('#views button').nth(0).click()
    # strips and ring: drag, tap, keys
    for sel, key, nm in (('#kAp', 'ai', 'aperture'), ('#kSh', 'si', 'shutter'), ('#kIso', 'ii', 'ISO')):
        k = box(sel); check(f'{nm} strip: drag', lambda k=k: drag(k['x'] + k['width'] / 2, k['y'] + 18, -70, 0), [key])
        k = box(sel); check(f'{nm} strip: tap right', lambda k=k: pg.mouse.click(k['x'] + k['width'] - 8, k['y'] + 18), [key])
        check(f'{nm} strip: arrow key', lambda sel=sel: (pg.locator(sel).focus(), pg.keyboard.press('ArrowLeft')), [key])
    r = box('#ring'); check('zoom ring: drag', lambda: drag(r['x'] + r['width'] / 2, r['y'] + 20, 90, 0), ['f'])
    check('zoom ring: scroll', lambda: (pg.mouse.move(r['x'] + 100, r['y'] + 20), pg.mouse.wheel(0, 300)), ['f'])
    check('zoom ring: arrow key', lambda: (pg.locator('#ring').focus(), pg.keyboard.press('ArrowRight')), ['f'])
    # light panel and compass
    check('light button opens panel', lambda: pg.locator('#lightBtn').click(), ['light'])
    check('light: intensity slider', lambda: pg.locator('#lightEV').fill('1.5'), ['lightEV'])
    check('light: colour slider', lambda: pg.locator('#lightK').fill('4000'), ['lightK'])
    c = box('#compass'); check('compass: drag sets sun', lambda: drag(c['x'] + c['width'] * .8, c['y'] + c['height'] / 2, -30, 40, 5), ['sunAz'])
    pg.locator('#lightBtn').click()
    # exposure balance scale
    pg.evaluate("()=>{const s=__sim.S;s.si=2;__sim.syncExp();__sim.syncKnobs();__sim.invComp()}")
    check('balance scale: tap balances', lambda: pg.locator('#scale').click(), ['ai', 'si', 'ii', 'toast'])
    # chips: scene, condition, shake, move, view labels, later
    check('scene chip: change place', lambda: pg.locator('#scenes .chip').nth(1).click(), ['place'])
    check('condition chip: change time', lambda: pg.locator('#times .chip').nth(1).click(), ['cond'])
    check('handheld/tripod button', lambda: pg.locator('#shakeBtn').click(), ['handheld'])
    check('subject moving/still button', lambda: pg.locator('#moveBtn').click(), ['moving'])
    check('placeholder chip shows toast', lambda: pg.locator('[data-later]').first.click(force=True), ['toast'])
    # language
    check('language: CS', lambda: pg.locator('#langSeg button[data-l=cs]').click(), ['lang', 'ex'])
    check('language: EN', lambda: pg.locator('#langSeg button[data-l=en]').click(), ['lang'])
    # shutter + explain
    check('shutter button: Explain panel', lambda: pg.locator('#shutterBtn').click(), ['badge', 'ex'])
    pg.evaluate("()=>{__sim.S.ai=0;__sim.syncExp();__sim.syncKnobs();__sim.invComp()}")
    check('shutter button: second shot explains change', lambda: pg.locator('#shutterBtn').click(), ['ex'])
    # feedback menu
    check('menu button opens menu', lambda: pg.locator('#menuBtn').click(), ['menu'])
    check('menu: Send feedback opens panel', lambda: (pg.locator('#fbOpen').click(), pg.wait_for_timeout(1500)), ['fk'])
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    check('key F opens feedback panel', lambda: (pg.keyboard.press('f'), pg.wait_for_timeout(1500)), ['fk'])
    b.close()
res['no page errors'] = not errs
print(('ok   ' if not errs else 'FAIL ') + 'no page errors', errs)
if a.out: json.dump(res, open(a.out, 'w'), indent=1)
bad = [k for k, v in res.items() if not v]
print(f'{len(res)} checks, {len(bad)} failed'); sys.exit(1 if bad else 0)
