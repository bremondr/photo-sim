"""Exercise the feedback entry: menu chip, F key, panel, issue link, offline note, Czech.
Serves the repo over http (the kit is loaded as ES modules, which file:// blocks): python tools/feedback.py"""
import http.server, threading, functools
from urllib.parse import urlparse, unquote
from _pw import ROOT, SHOTS, launch
from playwright.sync_api import sync_playwright
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
h.log_message = lambda *a, **k: None
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_port}/index.html"
with sync_playwright() as p:
    b = launch(p)
    ctx = b.new_context(viewport={"width": 1180, "height": 820}); pg = ctx.new_page(); errs = []; reqs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("request", lambda r: reqs.append(r.url) if not r.url.startswith(f"http://127.0.0.1:{srv.server_port}") else None)
    pg.goto(URL); pg.wait_for_timeout(900)
    h0 = pg.evaluate("()=>{const c=document.querySelector('#lcd canvas,canvas#cam,#lcd');return 1}")
    print("menu closed:", not pg.locator("#menuPop.open").count())
    pg.locator("#menuBtn").click(); print("menu open:", pg.locator("#menuPop.open").count() == 1)
    pg.screenshot(path=str(SHOTS / "fb_menu.png"))
    pg.locator("#fbOpen").click(); pg.wait_for_selector(".fk:not([hidden])", timeout=8000); pg.wait_for_timeout(1500)
    print("panel:", pg.locator(".fk:not([hidden])").count() == 1, "| menu closed:", not pg.locator("#menuPop.open").count())
    pg.screenshot(path=str(SHOTS / "fb_panel_en.png"))
    # issue link (popup) carries the context
    with ctx.expect_page() as np_:
        pg.locator(".fk a, .fk button").filter(has_text="GitHub").first.click()
    u = np_.value.url if np_.value else ""
    q = unquote(unquote(u)); print("issue url:", urlparse(u).netloc, urlparse(u).path)
    for k in ("Scene", "ISO", "mm", "f/"): print(" has", k, k in q)
    pg.bring_to_front(); pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
    print("Esc closes:", pg.locator(".fk:not([hidden])").count() == 0)
    # F key opens again, only when no panel is open
    pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
    pg.keyboard.press("f"); pg.wait_for_selector(".fk:not([hidden])", timeout=8000); print("F key opens:", True)
    pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
    # Czech
    pg.get_by_role("button", name="CS", exact=True).click(); pg.locator("#menuBtn").click()
    print("cs menu:", pg.locator("#fbOpen").inner_text().replace("\n", " "))
    pg.locator("#fbOpen").click(); pg.wait_for_selector(".fk:not([hidden])"); pg.wait_for_timeout(1200)
    print("cs panel text has CZ:", "poslat zpětnou vazbu" in pg.locator(".fk:not([hidden])").inner_text().lower())
    pg.screenshot(path=str(SHOTS / "fb_panel_cs.png"))
    pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
    # offline note
    ctx.set_offline(True); pg.locator("#menuBtn").click(); pg.locator("#fbOpen").click(); pg.wait_for_timeout(1200)
    print("offline toast:", pg.locator("#toast").inner_text(), "| panel:", pg.locator(".fk:not([hidden])").count())
    ctx.set_offline(False)
    print("external requests:", [r for r in reqs if not r.startswith("data:")])
    print("errors:", errs); b.close()
    # file:// degrades with a message
    b = launch(p); pg = b.new_page(viewport={"width": 1180, "height": 820}); pg.goto(ROOT.joinpath("index.html").as_uri()); pg.wait_for_timeout(700)
    pg.locator("#menuBtn").click(); pg.locator("#fbOpen").click(); pg.wait_for_timeout(600)
    print("file:// toast:", pg.locator("#toast").inner_text()); b.close()
