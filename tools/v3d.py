from _pw import ROOT, URL, SHOTS, launch
import sys
from playwright.sync_api import sync_playwright
tag=sys.argv[1]
with sync_playwright() as p:
    b = launch(p)
    pg = b.new_page(viewport={"width":1180,"height":820}); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(900)
    for i in (0,2,3,4):
        pg.evaluate("([a,b])=>__sim.setScene(a,b)",[['park','midday'],['park','overcast'],['street','dusk'],['studio','lamp'],['street','night']][i]); pg.wait_for_timeout(500)
        for v,n in ((1,'above'),(2,'eye')):
            pg.locator("text=" + ["From top","Above camera","At camera height"][v]).first.click(); pg.wait_for_timeout(500)
            pg.screenshot(path=str(SHOTS/f"{tag}_{i}_{n}.png"),clip={"x":0,"y":60,"width":780,"height":760})
    print(errs); b.close()
