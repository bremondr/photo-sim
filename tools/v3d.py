import pathlib
ROOT=pathlib.Path(__file__).resolve().parents[1]
URL=ROOT.joinpath('index.html').as_uri()
SHOTS=ROOT/'shots'; SHOTS.mkdir(exist_ok=True)
import sys
from playwright.sync_api import sync_playwright
tag=sys.argv[1]
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width":1180,"height":820}); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(900)
    for i in (0,2,3,4):
        pg.locator("#scenes .chip").nth(i).click(); pg.wait_for_timeout(500)
        for v,n in ((1,'above'),(2,'eye')):
            pg.locator("text=" + ["From top","Above camera","At camera height"][v]).first.click(); pg.wait_for_timeout(500)
            pg.screenshot(path=str(SHOTS/f"{tag}_{i}_{n}.png"),clip={"x":0,"y":60,"width":780,"height":760})
    print(errs); b.close()
