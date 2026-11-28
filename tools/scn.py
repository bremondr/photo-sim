import pathlib
ROOT=pathlib.Path(__file__).resolve().parents[1]
URL=ROOT.joinpath('index.html').as_uri()
SHOTS=ROOT/'shots'; SHOTS.mkdir(exist_ok=True)
import sys
from playwright.sync_api import sync_playwright
tag=sys.argv[1]
names=["Park · midday","Park · overcast","Street · dusk","Studio · lamp","Night · city"]
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width":1180,"height":820})
    errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(900)
    for i,n in enumerate(names):
        pg.locator("#scenes .chip").nth(i).click(); pg.wait_for_timeout(1500)
        pg.locator("#lcd").screenshot(path=str(SHOTS/f"{tag}_{i}.png"))
    pg.screenshot(path=str(SHOTS/f"{tag}_full.png"))
    print(errs); b.close()
