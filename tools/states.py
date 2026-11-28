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
    def st(js,name,view=None):
        pg.evaluate(js); pg.wait_for_timeout(700)
        if view: pg.get_by_role("button", name=view).click(); pg.wait_for_timeout(300)
        pg.screenshot(path=str(SHOTS/f"s_{name}.png"),clip={"x":10,"y":70,"width":1160,"height":740})
    pg.get_by_role("button", name="At camera height").click()
    # wide open + tele
    st("()=>{const s=__sim.S;s.f=200;s.ai=0;s.focus={mode:'subj',d:9};__sim.syncExp();__sim.syncKnobs();__sim.invGeo();}","bokeh")
    # slow shutter motion + shake + overexposed
    st("()=>{const s=__sim.S;s.f=70;s.ai=12;s.si=15;__sim.syncExp();__sim.syncKnobs();__sim.invGeo();}","slow")
    # night
    st("()=>{__sim.S.scene=4;const sc=__sim.SCENES[4];__sim.S.sunAz=sc.az;__sim.S.lightK=sc.K;__sim.S.wb=sc.K;__sim.autoExpose();__sim.S.f=50;__sim.S.ai=0;__sim.S.ii=15;__sim.syncExp();__sim.syncKnobs();__sim.buildChips();__sim.invGeo();}","night")
    st("()=>{__sim.S.scene=3;const sc=__sim.SCENES[3];__sim.S.sunAz=sc.az;__sim.S.lightK=sc.K;__sim.S.wb=5600;__sim.autoExpose();__sim.S.f=85;__sim.syncKnobs();__sim.buildChips();__sim.invGeo();}","studio")
    st("()=>{__sim.S.scene=2;const sc=__sim.SCENES[2];__sim.S.sunAz=sc.az;__sim.S.lightK=sc.K;__sim.S.wb=sc.K;__sim.autoExpose();__sim.S.f=35;__sim.syncKnobs();__sim.buildChips();__sim.invGeo();}","dusk")
    print(errs); b.close()
