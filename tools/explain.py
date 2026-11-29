"""Exercise the shutter / Explain panel: python tools/explain.py"""
from _pw import ROOT, URL, SHOTS, launch
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = launch(p)
    pg = b.new_page(viewport={"width": 1180, "height": 820}); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append("console:" + m.text) if m.type == "error" else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    body = lambda: pg.locator("#exBody").inner_text()
    print("empty:", body())
    pg.locator("#shutterBtn").click(); pg.wait_for_timeout(300)
    print("shot1:", body().replace("\n", " | "), "| badge:", pg.locator("#shotBadge").is_visible())
    # slow shutter (moving cyclist) via the wheel
    pg.evaluate("()=>{const s=__sim.S;s.si=15;__sim.syncExp();__sim.syncKnobs();__sim.invComp();}")
    print("unfrozen:", not pg.evaluate("__sim.shot.frozen"), "| dim:", pg.locator("#exBody.dim").count())
    pg.wait_for_timeout(500)
    pg.locator("#shutterBtn").click(); pg.wait_for_timeout(300)
    print("shot2:", body().replace("\n", " | "))
    pg.locator("#exShow").click(); pg.wait_for_timeout(200)
    pg.screenshot(path=str(SHOTS / "x_blur.png"))
    # aperture + ISO + zoom
    pg.evaluate("()=>{const s=__sim.S;s.ai=0;s.ii=14;s.f=135;__sim.syncExp();__sim.syncKnobs();__sim.invGeo();}")
    pg.wait_for_timeout(500)
    pg.locator("#shutterBtn").click(); pg.wait_for_timeout(300)
    print("shot3:", body().replace("\n", " | "))
    pg.locator("#exShow").click(); pg.wait_for_timeout(200)
    pg.screenshot(path=str(SHOTS / "x_multi.png"))
    pg.get_by_role("button", name="CS", exact=True).click(); pg.wait_for_timeout(300)
    print("cs:", body().replace("\n", " | "), "| frozen:", pg.evaluate("__sim.shot.frozen"))
    pg.screenshot(path=str(SHOTS / "x_cs.png"))
    pg.get_by_role("button", name="EN", exact=True).click()
    # tap-to-focus unfreezes
    l = pg.locator("#lcd").bounding_box(); pg.mouse.click(l["x"] + 40, l["y"] + 40); pg.wait_for_timeout(300)
    frozen = pg.evaluate("__sim.shot.frozen"); print("after focus tap frozen:", frozen)
    print("errors:", errs); b.close()
    # a tap on the picture must focus and so unfreeze the shot; a frozen shot here means the pointer listeners are dead
    if frozen or errs:
        print("FAIL: tap-to-focus did not unfreeze the shot, or page errors"); import sys; sys.exit(1)

# ---- screenshots of each mark type (full page) -> shots/x_<type>.png
CASES = {
 "blur":  "()=>{const s=__sim.S;s.si=15;s.ai=24;__sim.syncExp();__sim.syncKnobs();__sim.invComp();}",
 "noise": "()=>{const s=__sim.S;s.ai=24;s.si=36;s.ii=18;__sim.syncExp();__sim.syncKnobs();__sim.invComp();}",
 "dof":   "()=>{const s=__sim.S;s.ai=0;s.f=135;__sim.syncExp();__sim.syncKnobs();__sim.invGeo();}",
}
with sync_playwright() as p:
    b = launch(p)
    for name, js in CASES.items():
        pg = b.new_page(viewport={"width": 1180, "height": 820})
        pg.goto(URL); pg.wait_for_timeout(800)
        pg.locator("#shutterBtn").click(); pg.wait_for_timeout(200)
        pg.evaluate(js)
        pg.wait_for_timeout(700)
        pg.locator("#shutterBtn").click(); pg.wait_for_timeout(300)
        pg.locator("#exShow").click(); pg.wait_for_timeout(300)
        pg.screenshot(path=str(SHOTS / f"x_{name}.png"))
        pg.close()
    b.close()
