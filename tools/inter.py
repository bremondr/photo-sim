import pathlib
ROOT=pathlib.Path(__file__).resolve().parents[1]
URL=ROOT.joinpath('index.html').as_uri()
SHOTS=ROOT/'shots'; SHOTS.mkdir(exist_ok=True)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width":1180,"height":820}); errs=[]
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(800)
    print(pg.evaluate("()=>{const a=performance.now();__sim.build(true);const b=performance.now();__sim.compose();return [b-a,performance.now()-b]}"))
    # drag zoom ring left (zoom in)
    r=pg.locator("#ring").bounding_box(); cx=r['x']+r['width']/2; cy=r['y']+r['height']/2
    pg.mouse.move(cx,cy); pg.mouse.down(); pg.mouse.move(cx-120,cy,steps=8); pg.mouse.up(); pg.wait_for_timeout(500)
    print("f",pg.evaluate("__sim.S.f"))
    # rotate aperture knob: circular drag
    k=pg.locator("#kAp").bounding_box(); kx=k['x']+k['width']/2; ky=k['y']+k['height']/2
    import math
    pg.mouse.move(kx,ky-25); pg.mouse.down()
    for a in range(0,100,10):
        pg.mouse.move(kx+25*math.sin(math.radians(a)),ky-25*math.cos(math.radians(a)))
    pg.mouse.up(); print("ai",pg.evaluate("[__sim.S.N,__sim.S.ai]"))
    # tap right half of ISO knob
    k=pg.locator("#kIso").bounding_box(); pg.mouse.click(k['x']+k['width']-8,k['y']+k['height']/2); print("iso",pg.evaluate("__sim.S.iso"))
    # drag camera in top view
    sb=pg.locator("#stageCv").bounding_box()
    cam=pg.evaluate("()=>({x:__sim.S.cam.x,z:__sim.S.cam.z})")
    # camera screen position: bottom center
    px=sb['x']+sb['width']/2; py=sb['y']+sb['height']-(0+2.2)*min(max(sb['height']/28,14),30)
    pg.mouse.move(px,py); pg.mouse.down(); pg.mouse.move(px+60,py-80,steps=6); pg.mouse.up(); pg.wait_for_timeout(600)
    print("cam",pg.evaluate("({x:__sim.S.cam.x,z:__sim.S.cam.z})"))
    pg.get_by_role("button", name="Light").click(); pg.wait_for_timeout(300)
    pg.screenshot(path=str(SHOTS/"s_inter.png"),clip={"x":10,"y":70,"width":1160,"height":740})
    # tap LCD to focus on far area
    l=pg.locator("#lcd").bounding_box(); pg.mouse.click(l['x']+l['width']*.1,l['y']+l['height']*.2); pg.wait_for_timeout(500)
    print("focus",pg.evaluate("__sim.S.focus"))
    print(errs); b.close()
