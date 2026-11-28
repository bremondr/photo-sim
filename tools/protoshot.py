import pathlib
ROOT=pathlib.Path(__file__).resolve().parents[1]
URL=ROOT.joinpath('index.html').as_uri()
SHOTS=ROOT/'shots'; SHOTS.mkdir(exist_ok=True)
import sys
from playwright.sync_api import sync_playwright
out=sys.argv[1] if len(sys.argv)>1 else "p1"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width":1180,"height":820}); errs=[]
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append("console:"+m.text) if m.type=="error" else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    t=pg.evaluate("()=>{const t0=performance.now();__sim.build(false);const t1=performance.now();__sim.compose();return [t1-t0,performance.now()-t1]}")
    print("build/compose ms",t)
    pg.screenshot(path=str(SHOTS/f"{out}_top.png"))
    pg.get_by_role("button", name="Above camera").click(); pg.wait_for_timeout(300)
    pg.screenshot(path=str(SHOTS/f"{out}_above.png"))
    pg.get_by_role("button", name="At camera height").click(); pg.wait_for_timeout(300)
    pg.screenshot(path=str(SHOTS/f"{out}_cam.png"))
    print(errs); b.close()
