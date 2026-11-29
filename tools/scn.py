from _pw import ROOT, URL, SHOTS, launch
import sys
from playwright.sync_api import sync_playwright
tag=sys.argv[1]
names=["Park · midday","Park · overcast","Street · dusk","Studio · lamp","Night · city"]
with sync_playwright() as p:
    b = launch(p)
    pg = b.new_page(viewport={"width":1180,"height":820})
    errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(900)
    for i,n in enumerate(names):
        pg.evaluate("([a,b])=>__sim.setScene(a,b)",[['park','midday'],['park','overcast'],['street','dusk'],['studio','lamp'],['street','night']][i]); pg.wait_for_timeout(1500)
        pg.locator("#lcd").screenshot(path=str(SHOTS/f"{tag}_{i}.png"))
    pg.screenshot(path=str(SHOTS/f"{tag}_full.png"))
    print(errs); b.close()
