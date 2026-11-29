from _pw import ROOT, URL, SHOTS, launch
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = launch(p)
    pg = b.new_page(viewport={"width":1180,"height":820}); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(900)
    for i in range(5):
        pg.evaluate("([a,b])=>__sim.setScene(a,b)",[['park','midday'],['park','overcast'],['street','dusk'],['studio','lamp'],['street','night']][i]); pg.wait_for_timeout(600)
        pg.screenshot(path=str(SHOTS/f"e_{i}_top.png"),clip={"x":0,"y":60,"width":780,"height":760})
    print(errs); b.close()
