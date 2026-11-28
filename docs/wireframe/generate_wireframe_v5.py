import json, sys
out = sys.argv[1]

def B(id, title, tag, phase, g, desc, q, html):
    return dict(id=id, title=title, tag=tag, phase=phase, g=g, desc=desc, q=q, html=html)

def chips(*xs): return '<div class="row">' + ''.join(f'<span class="chip">{x}</span>' for x in xs) + '</div>'
def tss(*xs): return '<div class="row">' + ''.join(f'<span class="ts">{x}</span>' for x in xs) + '</div>'
def btns(*xs): return '<div class="row">' + ''.join(f'<span class="btnlike">{x}</span>' for x in xs) + '</div>'
def ph(t): return f'<div class="ph">{t}</div>'
def card(t): return f'<div class="card">{t}</div>'
LN = '<div class="ln m"></div><div class="ln s"></div>'

# ---------- camera-in-scene mock helpers ----------
def stage(h=300, rich=False):
    extra = ''
    if rich:
        extra = ('<div style="position:absolute;left:8px;top:6px;display:flex;gap:4px;flex-wrap:wrap">' + ''.join('<span class="chip" style="background:#fff">%s</span>' % x for x in ('Park · midday','Park · overcast','Street · dusk','Studio · lamp','Night · city')) + '</div>'
          + '<div style="position:absolute;right:8px;bottom:8px;display:flex;gap:4px"><span class="chip" style="background:#222;color:#fff">▣ from top</span><span class="chip" style="background:#fff">◩ above camera</span><span class="chip" style="background:#fff">◉ from camera</span></div>'
          + '<div style="position:absolute;right:8px;top:34px;width:176px;background:#fff;border:1px solid #888;border-radius:4px;padding:6px;font-size:10px;line-height:1.5"><b>Light: sun</b><br>direction · drag light<br>size ▬●▬▬ (hard ↔ soft)<br>intensity EV 12<br>colour 5600 K</div>')
    return ('<div style="flex:1;position:relative;min-height:%dpx;border-radius:4px;overflow:hidden;background:linear-gradient(#cfe3f2 0%%,#e8f0e2 50%%,#b7c8a0 50%%,#a6b98f 100%%)">' % h
      # sun handle
      + '<div style="position:absolute;left:8%;top:7%;width:24px;height:24px;border-radius:50%;background:#f3c240;box-shadow:0 0 0 7px rgba(243,194,64,.28)"></div>'
      + '<span style="position:absolute;left:8%;top:21%;font-size:10px;color:#6a5a1c">light · drag</span>'
      # far subjects
      + '<div style="position:absolute;left:14%;top:26%;width:70px;height:46px;background:#9aa7b3;border-radius:2px"></div>'
      + '<div style="position:absolute;left:78%;top:24%;width:30px;height:30px;border-radius:50%;background:#6f9a63"></div>'
      # field of view cone
      + '<div style="position:absolute;left:22%;top:8%;width:56%;height:82%;background:rgba(50,100,200,.13);clip-path:polygon(50% 100%,0 0,100% 0)"></div>'
      # depth of field band
      + '<div style="position:absolute;left:33%;width:34%;top:40%;height:24%;background:rgba(40,160,90,.30);border-top:2px dashed #2a8a5a;border-bottom:2px dashed #2a8a5a"></div>'
      + '<span style="position:absolute;left:68%;top:41%;font-size:10px;color:#1d6a43">in focus 3.2–7.8 m</span>'
      # subject in focus
      + '<div style="position:absolute;left:47%;top:50%;width:26px;height:26px;border-radius:50%;background:#d8704a;border:2px solid #fff"></div>'
      + '<span style="position:absolute;left:47%;top:60%;font-size:10px">cyclist · tap = focus</span>'
      # near subject
      + '<div style="position:absolute;left:30%;top:68%;width:22px;height:22px;border-radius:50%;background:#7a6fb0"></div>'
      # camera on tripod
      + '<div style="position:absolute;left:46%;top:86%;width:42px;height:24px;background:#222;border-radius:4px"></div>'
      + '<div style="position:absolute;left:calc(46% + 10px);top:calc(86% - 34px);width:22px;height:36px;background:#333;border:2px solid #111;border-radius:3px 3px 0 0"></div>'
      + '<div style="position:absolute;left:calc(46% + 7px);top:calc(86% - 39px);width:28px;height:6px;background:#9bb7d4;border-radius:2px"></div>'
      + '<span style="position:absolute;left:30%;top:94%;font-size:10px">camera with 70–200 zoom lens (barrel extends when zooming) · drag to move</span>'
      + extra + '</div>')

def stage_above(h=260):
    return ('<div style="flex:1;position:relative;min-height:%dpx;border-radius:4px;overflow:hidden;background:linear-gradient(#cfe3f2 0%%,#e8f0e2 38%%,#b9caa2 38%%,#a4b78d 100%%)">' % h
      + '<div style="position:absolute;left:8%;top:6%;width:22px;height:22px;border-radius:50%;background:#f3c240;box-shadow:0 0 0 6px rgba(243,194,64,.28)"></div>'
      + '<div style="position:absolute;left:16%;top:26%;width:54px;height:32px;background:#9aa7b3"></div>'
      + '<div style="position:absolute;left:76%;top:26%;width:22px;height:22px;border-radius:50%;background:#6f9a63"></div>'
      + '<div style="position:absolute;left:18%;top:38%;width:64%;height:58%;background:rgba(50,100,200,.13);clip-path:polygon(50% 100%,0 0,100% 0)"></div>'
      + '<div style="position:absolute;left:30%;top:52%;width:40%;height:18%;background:rgba(40,160,90,.32);clip-path:polygon(8% 0,92% 0,100% 100%,0 100%)"></div>'
      + '<span style="position:absolute;left:72%;top:53%;font-size:10px;color:#1d6a43">in focus zone</span>'
      + '<div style="position:absolute;left:47%;top:55%;width:22px;height:22px;border-radius:50%;background:#d8704a;border:2px solid #fff"></div>'
      + '<div style="position:absolute;left:32%;top:74%;width:30px;height:30px;border-radius:50%;background:#7a6fb0"></div>'
      + '<div style="position:absolute;left:calc(50%% - 33px);top:86%%;width:66px;height:34px;background:#222;border-radius:6px"></div>'
      + '<div style="position:absolute;left:calc(50%% - 15px);top:calc(86%% - 24px);width:30px;height:30px;background:#333;border:2px solid #111;border-radius:4px 4px 0 0"></div>'
      + '<span style="position:absolute;left:8px;bottom:6px;font-size:10px">behind and slightly above the camera</span></div>').replace('%%','%')

def stage_cam(h=260):
    return ('<div style="flex:1;position:relative;min-height:%dpx;border-radius:4px;overflow:hidden;background:linear-gradient(#cfe3f2 0%%,#e8f0e2 46%%,#b9caa2 46%%,#a4b78d 100%%)">' % h
      + '<div style="position:absolute;left:8%;top:8%;width:22px;height:22px;border-radius:50%;background:#f3c240;box-shadow:0 0 0 6px rgba(243,194,64,.28)"></div>'
      + '<div style="position:absolute;left:10%;top:20%;width:100px;height:90px;background:#9aa7b3"></div>'
      + '<div style="position:absolute;left:76%;top:22%;width:44px;height:44px;border-radius:50%;background:#6f9a63"></div>'
      + '<div style="position:absolute;left:0;right:0;top:58%;height:18%;background:rgba(40,160,90,.28);border-top:2px dashed #2a8a5a;border-bottom:2px dashed #2a8a5a"></div>'
      + '<span style="position:absolute;left:6px;top:58%;font:10px monospace;color:#1d6a43">near 3.2 m</span><span style="position:absolute;left:6px;top:73%;font:10px monospace;color:#1d6a43">far 7.8 m</span>'
      + '<div style="position:absolute;left:46%;top:56%;width:44px;height:44px;border-radius:50%;background:#d8704a;border:3px solid #fff"></div>'
      + '<div style="position:absolute;left:24%;top:80%;width:52px;height:52px;border-radius:50%;background:#7a6fb0"></div>'
      + '<div style="position:absolute;left:8%;right:8%;top:8%;bottom:8%;border:1px dashed rgba(255,255,255,.9)"></div>'
      + '<span style="position:absolute;right:10px;bottom:10px;font-size:10px">through the camera · dashed = photo frame</span></div>')

def lcd(h=180, hud="f/2.8 · 1/250 · ISO 400"):
    bars = ''.join('<div style="width:5px;background:#ddd;height:%dpx"></div>' % x for x in (6,10,18,26,30,24,16,12,8,5))
    return ('<div style="flex:1;position:relative;min-height:%dpx;background:#171717;border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:5px">' % h
      + '<div style="flex:1;position:relative;border-radius:4px;background:linear-gradient(#9db8c9,#b9c7a8);display:grid;place-items:center;color:#35424c;font-size:11px">photo as the camera sees it'
      + '<span style="position:absolute;left:6px;top:5px;font:600 10px monospace;color:#fff;text-shadow:0 0 3px #000">%s</span>' % hud
      + '<div style="position:absolute;left:46%;top:44%;width:26px;height:20px;border:2px solid #fff"></div>'
      + '<div style="position:absolute;right:6px;bottom:6px;display:flex;align-items:flex-end;gap:2px;background:rgba(0,0,0,.5);padding:4px;border-radius:3px">' + bars + '</div></div>'
      + '<div style="font:10px monospace;color:#bbb">meter  −3 ··· −1 ··· 0 ··· +1 ··· +3  ▲</div></div>')

def wheel(val, lab, locked=False):
    st = 'border:4px dotted %s' % ('#555' if locked else '#aaa')
    op = ';opacity:.45' if locked else ''
    return ('<div style="text-align:center%s"><div style="width:54px;height:54px;border-radius:50%%;%s;display:grid;place-items:center;font:600 11px monospace;color:#eee">%s</div><div style="font-size:9px;color:#aaa">%s</div></div>' % (op, st, val, lab))

def plate(locked=(False,False,False)):
    return ('<div style="flex:1;display:flex;gap:14px;align-items:center;justify-content:center;background:#2b2b2b;border-radius:10px;padding:8px;min-height:90px">'
      + '<div style="text-align:center"><div style="width:60px;height:60px;border-radius:50%;border:3px solid #666;display:grid;place-items:center;font-weight:700;color:#999">M 🔒</div><div style="font-size:9px;color:#aaa">manual only</div></div>'
      + wheel("f/2.8","aperture",locked[0]) + wheel("1/250","shutter",locked[1]) + wheel("ISO 400","ISO",locked[2]) + '</div>')

def lens(h=80):
    return ('<div style="flex:1;display:flex;gap:12px;align-items:center;min-height:%dpx">' % h
      + '<div style="width:74px;height:74px;border-radius:50%;background:#1d1d1d;display:grid;place-items:center;flex:none"><div style="width:52px;height:52px;border-radius:50%;background:#333;display:grid;place-items:center"><div style="width:26px;height:26px;border-radius:50%;background:#9bb7d4"></div></div></div>'
      + '<div><div class="row"><span class="chip">85 mm portrait ▾</span><span class="chip">f/1.4–16</span></div><div class="row" style="margin-top:4px"><span class="chip">Full frame 36×24 ▾</span><span class="chip">keep FOV ☐</span></div><div class="ts" style="margin-top:4px">iris opening shown to scale</div></div></div>')

def scale():
    return ('<div style="flex:1;position:relative;min-height:110px">'
      + '<div style="position:absolute;left:8%;right:8%;top:42%;height:5px;background:#777;border-radius:3px;transform:rotate(-5deg)"></div>'
      + '<div style="position:absolute;left:46%;top:44%;width:0;height:0;border-left:9px solid transparent;border-right:9px solid transparent;border-bottom:26px solid #888"></div>'
      + '<span class="card" style="position:absolute;left:4%;top:10%">scene light<br>EV 12</span>'
      + '<span class="card" style="position:absolute;right:4%;top:22%">f/2.8 · 1/250<br>ISO 400</span>'
      + '<span class="ts" style="position:absolute;left:30%;bottom:2px">+0.3 stop: slightly bright</span></div>')

def camera():
    marks = ''.join('<span style="position:absolute;left:calc(%s%% - %dpx);top:8px;font:600 10px monospace;color:#fff;background:#222;padding:0 2px">%s</span>' % (p, (8 if p>90 else 0), t) for t,p in (("70",2),("85",11.5),("100",23),("135",50),("200",92)))
    zoom = ('<div style="display:flex;align-items:center;gap:8px;background:#2b2b2b;border-radius:10px;padding:7px 10px;color:#ddd;font:10px monospace">'
      '<span>zoom ring</span>'
      '<div style="flex:1;position:relative;height:32px;border-radius:7px;border:2px solid #666;background:repeating-linear-gradient(90deg,#3c3c3c 0 3px,#1f1f1f 3px 6px)">' + marks +
      '<div style="position:absolute;left:11.5%;top:-7px;width:3px;height:44px;background:#e24a3a"></div></div>'
      '<span class="chip" style="background:#fff;color:#222">85 mm</span></div>')
    return ('<div style="flex:1;display:flex;flex-direction:column;gap:6px;background:#242424;border-radius:16px;padding:8px">'
      + lcd(190) + plate().replace('flex:1;','flex:none;',1) + zoom + '</div>')

# ---------- Tab 1: Sandbox (iPad landscape) ----------
sandbox = [
 B("sb_top","Top bar","New","p0",[10,10,1160,60],
   "Mode (Sandbox, Lessons, Challenges), level, the camera chip that opens the camera picker, Photo/3D switch, language, menu to lessons and settings.",
   "Which of these belong in the top bar and which in the settings drawer?",
   chips("Sandbox ▾","Level: Beginner ▾","Camera: Full frame · 85 mm ▾","Photo | 3D","EN | CS","☰")),
 B("sb_stage","Scene stage","New","p0",[10,80,760,730],
   "The scene seen from above with several scenes to choose from (light conditions are part of the scene choice). Camera on a tripod, subjects at their distances, the light as a draggable object; tap the light to adjust direction, size, intensity and colour. Field-of-view cone, focus line, in-focus zone and distances are drawn in the scene. Zooming widens or narrows the field-of-view cone, and the camera drawn in the scene follows the chosen lens (long barrel for a tele zoom, short for a wide prime). Three views, switched in the corner: from the top, behind and slightly above the camera, and from the camera (see the Stage views tab). No free 3D rotation for now. Tap a subject to focus.",
   "Which view is the default? Which scenes first (park midday, overcast, street dusk, studio lamp, night city)?",
   stage(560, rich=True)),
 B("sb_camera","Camera: screen, controls and zoom","New","p0",[780,80,390,480],
   "One camera body: the photo on the back screen (HUD, histogram, exposure meter scale, clipping marks, focus point) with the controls directly below it as part of the same object. Manual only for now: mode dial locked on M, three dial wheels for aperture, shutter and ISO with 1/3-stop clicks, and a zoom ring drawn like a lens ring with focal-length marks that changes the focal length within the chosen lens's range; fixed on primes. Camera shake would later show as movement of the screen image.",
   "Ring dragged sideways as drawn, or a round ring around the lens graphic; also pinch on the stage? Should the controls be drawn on the screen edge like a touch camera UI?",
   camera()),
 B("sb_scale","Exposure balance scale","New","p0",[780,570,390,120],
   "Scene light on one side, aperture, time and ISO on the other; the scale tips with over- or underexposure.",
   "Scale replaces the triangle entirely, or shown next to a classic triangle for comparison?",
   scale()),
 B("sb_explain","Explain panel","New","p0",[780,700,390,110],
   "One plain sentence about what just changed and why; tap for the formula and values behind it.",
   "Always visible, or only on request in Enthusiast and Advanced?",
   card("You opened the aperture 1 stop: the photo is 1 stop brighter and the green focus zone got shorter.") + chips("show formula ▸","glossary")),
 # parked candidates (below viewport)
 B("sb_noise","Noise inspector","New","p1",[10,830,280,90],"Zoom to a 100 percent crop to see noise at current ISO and sensor.","Separate tool or part of the camera screen zoom?",ph("100% crop")),
 B("sb_shake","Shake and safe shutter","New","p1",[300,830,280,90],"Camera shake simulated as movement of the back-screen image, with a safe-shutter hint.","How should the hint appear?",chips("handheld ▾","safe ≥ 1/100")),
 B("sb_sensors","Sensor comparison","New","p1",[590,830,280,90],"Same field of view and aperture shown across sensor presets side by side.","Side-by-side tiles or flip between?",chips("FF","APS-C","M4/3","phone")),
 B("sb_paths","Equal-exposure paths","New","p1",[880,830,290,90],"Other aperture/shutter/ISO combinations that give the same brightness and what each one costs.","Table, or draggable path on the scale?",card("f/2.8 · 1/250 · 400 → f/5.6 · 1/60 · 400")),
 B("sb_guides","Composition guides","New","p1",[10,930,280,90],"Thirds, centre, leading lines, golden ratio overlays on the camera screen.","Which guides in the first version?",chips("thirds","centre","golden")),
 B("sb_meter","Metering modes","Idea","p2",[300,930,280,90],"Spot, centre-weighted, matrix; shows how the meter reads a backlit scene.","Worth it before auto modes are proven?",chips("spot","centre","matrix")),
 B("sb_bokeh","Bokeh shape","Idea","p2",[590,930,280,90],"Round or polygon aperture, highlights as discs.","Cosmetic only, or a lesson?",chips("round","hexagon")),
 B("sb_orbit","Free 3D orbit","Idea","p2",[10,1030,280,90],"Rotate the scene freely in 3D instead of the three fixed views.","Only if the three views turn out too limiting?",chips("orbit","tilt","reset view")),
 B("sb_long","Long exposure scenes","Idea","p2",[880,930,290,90],"Tripod scenes with water or lights for slow shutters.","Needs its own scene; when?",ph("water · lights")),
]

# ---------- Tab 1b: Choose camera (modal from the top bar) ----------
camera = [
 B("cm_sensor","Camera and sensor","New","p0",[10,10,610,140],
   "Choose the camera body by sensor size: medium format, full frame, APS-C, Micro Four Thirds, 1-inch, phone. Shows crop factor and what it means for depth of field and noise.",
   "Pictures of camera bodies, or just sensor sizes drawn to scale?",
   chips("Medium format","Full frame ✓","APS-C","M4/3","1-inch","Phone") + tss("36 × 24 mm","crop 1.0","reference")),
 B("sb_lens","Lens","New","p0",[10,160,610,160],
   "Lens barrel with the iris drawn to scale; presets from wide zoom to 100-400 tele and macro; limits the aperture range. The camera in the scene is redrawn to match: barrel length, zoom extension, size of the front element.",
   "Lens list as chips or a carousel of lens pictures?",
   lens(90)),
 B("cm_focal","Focal length and framing","New","p0",[10,330,610,80],
   "Zoom range of the chosen lens and the toggle keep focal length or keep field of view when the sensor changes. The zoom control itself is on the camera.",
   "Keep-FOV toggle here, or only in the sensor comparison idea?",
   tss("zoom range 70–200 mm") + chips("keep same FOV ☐")),
 B("cm_done","Apply","New","p0",[10,420,610,60],
   "Use this camera, or cancel; the scene keeps its place.",
   "Apply immediately on each choice, or with a button?",
   btns("use this camera","cancel")),
]

views = [
 B("sv_top","From the top","New","p0",[10,10,380,340],"Shows distances and the focus zone best; camera drawn with its lens; drag camera and light.","Is this the default view?",stage(250)),
 B("sv_above","Behind and slightly above the camera","New","p0",[400,10,380,340],"Looks like standing behind the camera: perspective ground, depth reads naturally, camera seen from behind with its lens.","Can the camera and light still be dragged here?",stage_above(250)),
 B("sv_cam","From the camera","New","p0",[790,10,380,340],"What the camera sees, unprocessed, with the focus zone and distances overlaid and the photo frame marked.","Needed next to the camera screen, or only as a toggle for learning DoF?",stage_cam(250)),
 B("sv_switch","View switch","New","p0",[10,360,1160,60],"Three chips in the stage corner; the choice is remembered. Camera and light stay where they are when switching.","Remember per scene or globally?",chips("▣ from top","◩ above camera","◉ from camera") + tss("no free 3D rotation for now")),
]

# ---------- Tab 2: Scene & light drawer ----------
light = [
 B("lt_scene","Scene and image mode","New","p0",[10,10,400,110],"Scene list with thumbnails and the Photo/3D switch.","Show which lessons use each scene?",chips("Park (3D)","Street (3D)","Studio (3D)") + chips("Photo","3D")),
 B("lt_ev","Scene brightness","New","p0",[10,130,400,110],"Presets from night to bright sun with the EV value; slider for fine control.","EV shown as a number for everybody, or only from Enthusiast?",chips("night","indoor","overcast","shade","sun") + tss("EV 12")),
 B("lt_dir","Light direction","New","p0",[10,250,400,150],"Circular control around the subject: front, side, back, top; image updates live.","Dial, or drag the light in the top-down view?",ph("◔ light position around subject")),
 B("lt_soft","Hard versus soft","New","p0",[10,410,400,110],"Source size and distance sliders; shadow edges soften as the source gets larger relative to the subject.","Show a shadow sample next to the sliders?",tss("size ▬▬●▬","distance ▬●▬▬") + card("shadow edge preview")),
 B("lt_wb","Light colour and white balance","New","p0",[10,530,400,140],"Illuminant temperature in kelvin, camera WB presets and kelvin/tint, mismatch shows as a cast.","Presets by name (daylight, tungsten) before kelvin numbers?",chips("light 3200 K","camera WB: Auto ▾","tint 0") + chips("daylight","shade","tungsten","custom")),
 B("lt_card","Grey-card picker","New","p1",[10,680,400,60],"Tap a neutral object in the image to correct the cast.","Where does the picker live: here or in the viewfinder?",chips("pick grey ◎")),
 B("lt_inv","Inverse-square demo","New","p1",[10,750,400,60],"Move the light closer or farther and watch brightness fall with the square of distance.","Separate demo or a readout on the distance slider?",tss("2× distance → ¼ light")),
 B("lt_mixed","Mixed light","Idea","p2",[10,830,400,80],"Two sources with different colour in one scene.","Later, with advanced lessons?",chips("window 6500 K","lamp 2800 K")),
]

# ---------- Tab 3: Lesson ----------
lesson = [
 B("ls_head","Lesson header","New","p0",[10,10,1160,60],"Lesson title, step n of N, progress bar, exit to sandbox.","Show the whole lesson list here or only the current one?",chips("Lesson 5: Background blur","step 2 / 5","▬▬▬▬▭▭","exit ✕")),
 B("ls_step","Step card","New","p0",[10,80,320,190],"Instruction, why it matters, hint. Locks every control except the ones this step needs.","How long can a step text be before it feels like reading, not doing?",card("Open the aperture until the background is blurry.") + chips("hint","glossary")),
 B("ls_explain","Explain and formula","New","p0",[10,280,320,190],"What changed, why, and the formula behind it on tap.","Formula only from Enthusiast level?",card("Blur grows with a bigger opening, longer lens and closer subject.") + chips("show formula ▸")),
 B("ls_check","Live check","New","p0",[10,480,320,120],"Measured goal from the physics model, for example background blur against target; turns green when reached.","Show numbers or only a filling bar?",tss("background blur 14 px","target ≥ 20 px") + '<div class="ln m"></div>'),
 B("ls_nav","Step navigation","New","p0",[10,610,320,60],"Back, next (enabled when the check passes), try in sandbox.","Allow skipping a step that is not completed?",btns("← back","next →") + chips("sandbox")),
 B("ls_stage","Scene stage","Same as Sandbox","p0",[340,80,400,330],"Same scene; only the overlays this lesson needs are shown (focus zone for lesson 5).","Hide unrelated overlays in lessons?",stage(250)),
 B("ls_dock","Light dock (trimmed)","Same as Sandbox","p0",[340,420,400,80],"Only shown in lessons that use light.","Hide or grey out when not needed?",chips("sun","shade","indoor") + chips("EV 12")),
 B("ls_lcd","Camera back screen","Same as Sandbox","p0",[750,80,420,280],"Photo with HUD and histogram, same as sandbox.","Same size as sandbox?",lcd(190)),
 B("ls_body","Camera top plate (locked)","Same as Sandbox","p0",[750,370,420,140],"Only the dial this step uses is active; the others are dimmed with a lock.","Dimmed or hidden altogether?",plate((False,True,True))),
 B("ls_lens","Lens (locked)","Same as Sandbox","p0",[750,520,420,100],"Lens and sensor, locked unless the lesson is about them.","Show at all in lessons 1 to 4?",lens(70)),
 B("ls_predict","Prediction prompt","Idea","p2",[10,830,320,90],"Before the image updates, learner guesses the effect (parked idea).","Add later; keep a slot in step text?",chips("brighter","darker","same")),
]

# ---------- Tab 4: Challenge ----------
chal = [
 B("ch_head","Challenge header","New","p0",[10,10,1160,60],"Title, attempts, stars, exit.","Show best result from earlier attempts?",chips("Challenge: freeze the cyclist","attempts 3","★★☆","exit ✕")),
 B("ch_target","Target card","New","p0",[10,80,320,230],"Goal in words and as a target image or rule, with the allowed tolerance.","Target as picture, as rules, or both?",ph("target photo") + card("Freeze the cyclist at ISO 400 or lower.")),
 B("ch_rules","Constraints checklist","New","p0",[10,320,320,190],"Live ✓/✗ list from the physics model: blur below x, ISO at most y, exposure within ±½ stop.","Always visible or revealed after the first attempt?",card("✓ exposure within ½ stop") + card("✗ ISO 800 > 400") + card("✓ blur 1 px")),
 B("ch_result","Result and cause","New","p0",[10,520,320,150],"After checking: stars and a sentence naming the cause of any failure.","How specific should the hint be?",card("Not yet: ISO is too high. Open the aperture or add light instead.")),
 B("ch_stage","Scene stage","Same as Sandbox","p0",[340,80,400,330],"Same scene; subject motion arrow shown for motion challenges.","Allow moving the camera in challenges?",stage(250)),
 B("ch_bar","Actions","New","p0",[340,420,400,60],"Check result, hint, reset to start settings, next challenge.","Is a hint penalised with a star?",btns("check","hint","reset","next →")),
 B("ch_lcd","Camera back screen","Same as Sandbox","p0",[750,80,420,280],"Photo, HUD and histogram.","Show the target small in a corner for comparison?",lcd(190)),
 B("ch_body","Camera top plate","Same as Sandbox","p0",[750,370,420,140],"All dials the challenge allows; others locked.","Which controls to lock in challenges?",plate((False,False,True))),
]

# ---------- Tab 5: Lessons & progress drawer ----------
prog = [
 B("pg_level","Level","New","p0",[10,10,440,90],"Beginner, Enthusiast, Advanced; changes which controls and wording are shown.","Ask at first start or default to Beginner?",chips("Beginner","Enthusiast","Advanced")),
 B("pg_lessons","Lessons","New","p0",[10,110,440,330],"Ten lessons with progress ticks; P1 lessons marked.","Show all lessons or only the next three?",card("1 Letting light in ✓") + card("2 Time and motion ✓") + card("3 Sensitivity and noise") + card("… 10 Framing (later)") + '<div class="ln m"></div>'),
 B("pg_chal","Challenges","New","p0",[10,450,440,160],"Six challenges with stars.","Unlock after the matching lesson?",card("Rescue the dark room ★★★") + card("Freeze the cyclist ★★☆") + card("Portrait blur ☆☆☆")),
 B("pg_settings","Settings","New","p0",[10,620,440,130],"Language EN/CS, units metres/feet, theme, reset progress.","Anything else needed?",chips("EN","CS") + chips("m","ft") + chips("auto theme") + chips("reset progress")),
 B("pg_gloss","Glossary","New","p1",[10,760,440,50],"Photography terms in both languages.","Own page or only popovers?",chips("search term…")),
]

# ---------- Tab 6: Phone portrait ----------
phone = [
 B("ph_top","Top bar","Same as Sandbox","p0",[10,10,370,50],"Mode, scene, menu.","Which items collapse into the menu?",chips("Sandbox ▾","Park ▾","Photo|3D","☰")),
 B("ph_lcd","Camera back screen","Same as Sandbox","p0",[10,70,370,270],"The photo on the camera screen with HUD and histogram; tap to focus. This is the hero on a phone.","Landscape rotation to a full-screen photo?",lcd(190)),
 B("ph_stage","Scene mini-map","Same as Sandbox","p0",[10,350,370,100],"Small top-down scene; tap to enlarge to the full stage and move the camera or light.","Strip, or a full-screen tab next to the camera screen?",stage(60)),
 B("ph_plate","Camera top plate","Same as Sandbox","p0",[10,460,370,130],"Mode dial and three wheels in one row.","Wheels or sliders for thumb use?",plate()),
 B("ph_lens","Lens and sensor","Same as Sandbox","p0",[10,600,370,90],"Lens and sensor chips with the iris to scale.","Behind a tab instead?",lens(60)),
 B("ph_read","Readouts and explain","New","p0",[10,700,370,70],"EV and DoF strip with the one-line explanation.","Which two readouts stay?",tss("EV 12.3","+0.3","DoF 3.2–7.8 m") + '<div class="ts">you opened the aperture 1 stop…</div>'),
 B("ph_nav","Bottom navigation","New","p0",[10,780,370,60],"Sandbox, Lessons, Challenges, Settings.","Is a tab bar right, or a menu button only?",chips("Sandbox","Lessons","Challenges","Settings")),
]

def ctx(*kv): return [dict(k=k, v=v) for k, v in kv]
data = {
 "title": "Photo Simulator wireframe",
 "subtitle": "Concept: a simulated camera standing in a scene. Based on the spec sheet. Drag blocks, resize from the corner, decide keep / later / maybe / drop, set a phase, and park what you do not want on a screen in the area below it. P1 and P2 ideas start parked.",
 "lang": "en",
 "stage": {"w": 1180, "h": 820, "grid": 10, "park": 900},
 "storage": {"doc": "wireframe/main"},
 "phases": [
   {"id": "p0", "label": "P0 first prototype", "milestone": "Prototype 1", "color": "c7"},
   {"id": "p1", "label": "P1 next", "milestone": "Prototype 2", "color": "c2"},
   {"id": "p2", "label": "P2 later", "milestone": "", "color": "c5"},
 ],
 "tabs": [
  {"id":"sandbox","label":"Sandbox","kind":"page","variant":"tablet","viewport":{"w":1180,"h":820},
   "context":ctx(("Concept","A camera standing in a scene: move the camera and the light in the scene, turn the dials on the camera, the photo appears on its screen"),("Device","iPad landscape, touch first")),"blocks":sandbox},
  {"id":"camera","label":"Choose camera","kind":"modal","variant":"tablet","trigger":"Tap the camera chip in the top bar","viewport":{"w":640,"h":500},
   "context":ctx(("Goal","Pick sensor size and lens; the stage and photo update behind it")),"blocks":camera},
  {"id":"views","label":"Stage views","kind":"state","variant":"tablet","viewport":{"w":1180,"h":440},
   "context":ctx(("Goal","Three fixed views of the scene instead of free 3D movement")),"blocks":views},
  {"id":"light","label":"Scene and light","kind":"drawer","variant":"tablet","trigger":"Tap 'more' on the quick strip or the Light tab","viewport":{"w":420,"h":820},
   "context":ctx(("Goal","Light as the fourth variable: brightness, direction, softness, colour")),"blocks":light},
  {"id":"lesson","label":"Lesson","kind":"page","variant":"tablet","viewport":{"w":1180,"h":820},
   "context":ctx(("Goal","Constrained sandbox with narration; the physics model confirms each step")),"blocks":lesson},
  {"id":"challenge","label":"Challenge","kind":"page","variant":"tablet","viewport":{"w":1180,"h":820},
   "context":ctx(("Goal","Match a target or meet constraints; feedback names the cause")),"blocks":chal},
  {"id":"progress","label":"Lessons and progress","kind":"drawer","variant":"tablet","trigger":"Tap the menu in the top bar","viewport":{"w":460,"h":820},
   "context":ctx(("Storage","Progress saved in the browser only")),"blocks":prog},
  {"id":"phone","label":"Phone portrait","kind":"page","variant":"mobile","viewport":{"w":390,"h":844},
   "context":ctx(("Device","Phone portrait, one hand")),"blocks":phone},
 ]
}
json.dump(data, open(out,"w",encoding="utf-8"), ensure_ascii=False, indent=1)
ids=[b["id"] for t in data["tabs"] for b in t["blocks"]]
assert len(ids)==len(set(ids)), "dup ids"
print(len(ids),"blocks")
