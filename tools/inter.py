from _pw import ROOT, URL, SHOTS, launch
from playwright.sync_api import sync_playwright
fails = []
def must(ok, msg):
    print(("ok   " if ok else "FAIL ") + msg)
    if not ok: fails.append(msg)
with sync_playwright() as p:
    b = launch(p)
    pg = b.new_page(viewport={"width":1180,"height":820}); errs=[]
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(800)
    print(pg.evaluate("()=>{const a=performance.now();__sim.build(true);const b=performance.now();__sim.compose();return [b-a,performance.now()-b]}"))
    # drag zoom ring left (zoom in)
    r=pg.locator("#ring").bounding_box(); cx=r['x']+r['width']/2; cy=r['y']+r['height']/2
    pg.mouse.move(cx,cy); pg.mouse.down(); pg.mouse.move(cx-120,cy,steps=8); pg.mouse.up(); pg.wait_for_timeout(500)
    f1 = pg.evaluate("__sim.S.f"); print("f", f1); must(f1 > 70, "zoom ring drag zooms in")
    # rotate aperture knob: circular drag
    k=pg.locator("#kAp").bounding_box(); kx=k['x']+k['width']/2; ky=k['y']+k['height']/2
    import math
    pg.mouse.move(kx,ky-25); pg.mouse.down()
    for a in range(0,100,10):
        pg.mouse.move(kx+25*math.sin(math.radians(a)),ky-25*math.cos(math.radians(a)))
    pg.mouse.up(); ai = pg.evaluate("[__sim.S.N,__sim.S.ai]"); print("ai", ai); must(ai[1] != 6, "aperture knob drag changes aperture")
    # tap right half of ISO knob
    k=pg.locator("#kIso").bounding_box(); pg.mouse.click(k['x']+k['width']-8,k['y']+k['height']/2); iso = pg.evaluate("__sim.S.iso"); print("iso", iso); must(iso != 100, "ISO strip tap changes ISO")
    # drag camera in top view
    sb=pg.locator("#stageCv").bounding_box()
    cam=pg.evaluate("()=>({x:__sim.S.cam.x,z:__sim.S.cam.z})")
    # camera screen position: bottom center
    px=sb['x']+sb['width']/2; py=sb['y']+sb['height']-(0+2.2)*min(max(sb['height']/28,14),30)-32  # 32 px up: the info bar covers the camera's own spot
    pg.mouse.move(px,py); pg.mouse.down(); pg.mouse.move(px+60,py-80,steps=6); pg.mouse.up(); pg.wait_for_timeout(600)
    cam2 = pg.evaluate("({x:__sim.S.cam.x,z:__sim.S.cam.z})"); print("cam", cam2); must(cam2 != cam, "dragging the camera in the top view moves it")
    pg.get_by_role("button", name="Light").click(); pg.wait_for_timeout(300)
    pg.screenshot(path=str(SHOTS/"s_inter.png"),clip={"x":10,"y":70,"width":1160,"height":740})
    # tap LCD to focus on far area
    l=pg.locator("#lcd").bounding_box(); pg.mouse.click(l['x']+l['width']*.1,l['y']+l['height']*.2); pg.wait_for_timeout(500)
    foc = pg.evaluate("__sim.S.focus"); print("focus", foc); must(foc["mode"] == "dist", "tapping the camera picture focuses on a distance")
    must(not errs, f"no page errors {errs}"); b.close()
import sys; sys.exit(1 if fails else 0)
