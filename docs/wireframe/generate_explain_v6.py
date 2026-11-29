import json
def lcd(over='', cap='', h=150):
    base=('<div style="flex:1;position:relative;min-height:@Hpx;border-radius:6px;overflow:hidden;background:linear-gradient(#9db8c9 0 48%,#8fae6a 48%)">'
          '<div style="position:absolute;left:44%;top:38%;width:15%;height:36%;background:#c8403a;border-radius:6px"></div>'
          '<div style="position:absolute;left:38%;top:62%;width:11%;height:16%;border:3px solid #222;border-radius:50%"></div>'
          '<div style="position:absolute;left:52%;top:62%;width:11%;height:16%;border:3px solid #222;border-radius:50%"></div>'
          '@OVER@CAP</div>')
    return base.replace('@H',str(h)).replace('@OVER',over).replace('@CAP',cap)
def tagline(t): return '<span style="position:absolute;left:6px;top:5px;font:600 10px monospace;color:#fff;text-shadow:0 0 3px #000">%s</span>' % t
def card(sentence, chips):
    return ('<div class="card" style="font-size:13px;line-height:1.35">%s</div><div class="row">%s</div>' %
            (sentence, ''.join('<span class="chip">%s</span>'%c for c in chips)))
import os
SH='<span class="btnlike" style="background:#c8403a;border-color:#fff;color:#fff;flex:none">● Shutter</span>'
W3='<span class="card" style="color:#222">f/2.8</span><span class="card" style="color:#222">1/30</span><span class="card" style="color:#222">ISO 100</span>'
ZR='<span class="card" style="flex:1;color:#222;text-align:center">zoom ring · 24 ─ 70 ─ 200</span>'
VAR=os.environ.get('SHUTTER','A')
CONTROLS=('<div class="row" style="align-items:center;justify-content:space-between">'+W3+(SH if VAR=='A' else '')+'</div>'
          '<div class="row" style="align-items:center">'+ZR+(SH if VAR=='B' else '')+'</div>')
def blk(id,title,tag,phase,desc,q,html,g): return dict(id=id,title=title,tag=tag,phase=phase,desc=desc,q=q,html=html,g=g)

blur_hl='<div style="position:absolute;left:36%;top:34%;width:34%;height:46%;border:2px dashed #ff9a1f;border-radius:4px"></div><span style="position:absolute;left:36%;top:22%;background:#ff9a1f;color:#111;font:600 10px monospace;padding:0 4px;border-radius:2px">blur ≈ 17 cm → 22 px</span>'
clip_hl='<div style="position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(214,69,69,.55) 0 4px,transparent 4px 9px);clip-path:polygon(0 0,100% 0,100% 46%,0 46%)"></div><span style="position:absolute;left:6px;top:46%;background:#d64545;color:#fff;font:600 10px monospace;padding:0 4px;border-radius:2px">clipped sky</span>'
noise_hl='<div style="position:absolute;left:5%;bottom:6%;width:38%;height:34%;border:2px solid #fff;border-radius:3px;background:repeating-conic-gradient(#555 0 25%,#777 0 50%) 0 0/4px 4px"></div><span style="position:absolute;left:5%;bottom:42%;background:#fff;color:#111;font:600 10px monospace;padding:0 4px;border-radius:2px">noise ×4 loupe</span>'
dof_hl='<div style="position:absolute;left:0;right:0;top:36%;height:40%;background:rgba(46,200,110,.28);border-top:2px dashed #2ec86e;border-bottom:2px dashed #2ec86e"></div><span style="position:absolute;right:6px;top:30%;background:#2ec86e;color:#06210f;font:600 10px monospace;padding:0 4px;border-radius:2px">sharp 8.4–9.7 m</span>'

tabs=[]
# ---- tab 1: sandbox
sb=[
 blk('sx_top','Top bar','Existing','p0','Unchanged in this round.','',
     '<div class="row"><span class="chip">Sandbox ▾</span><span class="chip">Level: Beginner ▾</span><span class="chip">Camera ▾</span><span class="ts">… EN / CS ☰</span></div>',[10,10,1160,50]),
 blk('sx_stage','Scene stage','Existing','p0','Unchanged. Views, scenes, light and drag handles stay as in prototype v5.1.','',
     '<div class="ph" style="min-height:300px">scene stage · top / above / camera height</div>',[10,70,760,740]),
 blk('sx_camera','Camera screen, controls and shutter','Changed','p0',
     'The shutter button is part of the camera, next to the wheels and zoom ring. Pressing it takes a shot and the screen freezes on it. Pressing Show in the Explain panel marks the affected area on it: motion blur extent, clipped highlights, noise loupe or the in-focus band. Any setting change unfreezes the screen and clears the highlight.',
     'Does the frozen shot need a visible badge (SHOT 2)? (Shutter placement settled: right of the wheels, same row.)',
     '<div style="flex:1;display:flex;flex-direction:column;gap:6px;background:#242424;border-radius:14px;padding:8px">'+lcd(blur_hl+tagline('f/2.8 · 1/30 · ISO 100')+'<span style="position:absolute;right:6px;top:5px;font:600 10px monospace;color:#111;background:#fff;padding:0 4px;border-radius:2px">SHOT 2 · frozen</span>','',200)+
     ''+CONTROLS+'</div>',[780,70,390,330]),
 blk('sx_scale','Exposure balance scale','Existing','p0','Unchanged.','',
     '<div class="row"><span class="card">scene EV 12</span><span class="ts">▲ balance</span><span class="card">camera EV 9.0</span></div>',[780,410,390,90]),
 blk('sx_explain','Explain panel','New','p0',
     'Fixed panel under the balance scale. After each shot taken with the shutter button on the camera, the panel explains what changed since the previous shot, one sentence per changed dial with the main effect first. Show marks the effect on the frozen photo. The next setting change unfreezes the screen and clears the highlight.',
     'Is the first shot compared with the scene default, or with nothing?',
     '<div class="row"><span class="chip">Show on picture ▸</span><span class="ts">shot 2 vs shot 1</span></div>'+
     card('Shutter 1/250 → 1/30: the shutter stays open 8× longer, 3 stops more light, and the cyclist moves about 17 cm while it is open, so he blurs.',
          ['brighter +3 EV','motion blur ↑','shake risk ↑'])+
     '<div class="ts">Changing a setting unfreezes the screen and clears the highlight.</div>',[780,510,390,300]),
 blk('sx_formula','Formula on tap','Idea','p1','A "show formula" chip in the Explain panel expands the formula with the current numbers filled in (EV, blur disc, hyperfocal).',
     'Needed in Beginner, or only from Enthusiast?',
     '<div class="card" style="font-family:monospace">EV = log2(N²/t) − log2(ISO/100)<br>= log2(7.84 × 30) − 0 = 7.9</div>',[10,830,380,90]),
 blk('sx_fixit','Fix-it button','Idea','p1','A suggested remedy as a button, for example "Faster shutter 1/500, ISO up to keep the exposure".',
     'Does a ready fix defeat the learning, or does it help beginners get unstuck?',
     '<div class="row"><span class="btnlike">Freeze the cyclist: 1/500 s</span><span class="ts">exposure kept via ISO</span></div>',[400,830,380,90]),
 blk('sx_history','Change history','Idea','p1','A short list of the last changes with their sentences; tap one to see it again.',
     'Worth the screen space, or is the dimmed last sentence enough?',
     '<div class="row"><span class="card">1/250 → 1/30</span><span class="card">f/4 → f/2.8</span><span class="card">ISO 400 → 100</span></div>',[790,830,380,90]),
]
tabs.append(dict(id='sandbox',label='Sandbox',kind='page',variant='tablet',viewport=dict(w=1180,h=820),
    context=[dict(k='Round',v='Explain the why'),dict(k='Decided',v='automatic sentence after each change; panel under the scale; sentence + highlight')],blocks=sb))
# ---- tab 2: examples
ex=[
 blk('ex_blur','Moving subject blurs','Example','p0','Slow shutter against a moving cyclist.','Is the blur length in cm and px clear, or only px?',
     '<div style="flex:1;display:flex;flex-direction:column;gap:6px">'+lcd(blur_hl+tagline('1/30 s'),'',150)+card('At 1/30 s the cyclist moves 17 cm while the shutter is open, so he blurs.',['shutter'])+'</div>',[10,10,280,330]),
 blk('ex_clip','Too bright: highlights clip','Example','p0','Overexposure shown on the picture.','Zebra stripes, or a flat red tint like the histogram edge?',
     '<div style="flex:1;display:flex;flex-direction:column;gap:6px">'+lcd(clip_hl+tagline('f/2.8 · 1/125'),'',150)+card('The sky is 2 stops too bright: it clipped to pure white and the detail is lost.',['exposure','histogram'])+'</div>',[300,10,280,330]),
 blk('ex_noise','High ISO adds noise','Example','p0','Noise shown as a magnified loupe of the shadows.','Loupe in the corner, or noise made visible over the whole picture?',
     '<div style="flex:1;display:flex;flex-direction:column;gap:6px">'+lcd(noise_hl+tagline('ISO 6400'),'',150)+card('ISO 6400 amplifies the signal 64×, and the grain with it. Shadows suffer most.',['ISO'])+'</div>',[590,10,280,330]),
 blk('ex_dof','Open aperture, shallow focus','Example','p0','The sharp zone shown as a band on the picture and as before on the stage.','Band on the picture, or only in the stage as now?',
     '<div style="flex:1;display:flex;flex-direction:column;gap:6px">'+lcd(dof_hl+tagline('135 mm · f/2'),'',150)+card('At f/2 and 135 mm only 8.4–9.7 m is sharp; the background melts away.',['aperture','zoom'])+'</div>',[880,10,290,330]),
 blk('ex_multi','Several changes at once','Question','p0','When the Auto-balance tap or a scene switch changes several dials together, one sentence cannot name them all.',
     'Which sentence wins: the biggest visible effect, the last dial touched, or a combined line ("3 things changed")?',
     '<div class="row"><span class="chip">biggest effect</span><span class="chip">last dial</span><span class="chip">combined line</span></div>',[10,350,1160,80]),
]
tabs.append(dict(id='examples',label='Examples',kind='state',variant='tablet',viewport=dict(w=1180,h=440),
    context=[dict(k='Shows',v='what the highlight and the sentence look like for four typical changes')],blocks=ex))
# ---- tab 3: copy catalogue
def cp(id,title,en,cs,q,g,ph='p0'):
    return blk(id,title,'Copy',ph,'Sentence template; {values} are filled from the live physics.',q,
        '<div class="card">EN: %s</div><div class="card">CS: %s</div>'%(en,cs),g)
cat=[
 cp('cp_ap','Aperture','f/{N}: {±x} stops of light, and the sharp zone becomes {shorter/longer} ({near}–{far} m).','f/{N}: {±x} EV světla a ostrá zóna je {kratší/delší} ({near}–{far} m).','Mention light and sharpness together, or only the larger effect?',[10,10,380,160]),
 cp('cp_sh','Shutter','{t} s: {x}× {longer/shorter} open, {±x} stops of light; the cyclist moves {d} cm, so he {blurs/stays sharp}.','{t} s: závěrka otevřená {x}× {déle/kratší dobu}, {±x} EV; cyklista ujede {d} cm, takže {se rozmaže/zůstane ostrý}.','Also name handheld shake when the time is longer than 1/focal length?',[400,10,380,160]),
 cp('cp_iso','ISO','ISO {n}: signal amplified {x}×, picture {±x} stops brighter, noise {higher/lower}.','ISO {n}: signál zesílen {x}×, obraz o {±x} EV světlejší, šum {vyšší/nižší}.','',[790,10,380,160]),
 cp('cp_zoom','Zoom','{f} mm: field of view {a}°; the subject looks {closer/farther}, the background {blurs more/less}.','{f} mm: zorný úhel {a}°; objekt je {blíž/dál}, pozadí se {více/méně} rozostří.','Say that the camera did not move (perspective unchanged)?',[10,180,380,160]),
 cp('cp_light','Scene light','Scene light {±x} EV: the scene gets {brighter/darker}; the exposure scale moves to {y}.','Světlo scény {±x} EV: scéna je {světlejší/tmavší}; váha expozice ukazuje {y}.','',[400,180,380,160]),
 cp('cp_wb','White balance','WB {K} K against light {L} K: the picture turns {bluer/warmer}.','Vyvážení {K} K při světle {L} K: obraz je {modřejší/teplejší}.','Preset names (daylight, tungsten) in the sentence?',[790,180,380,160]),
 blk('cp_rules','Writing rules','Rules','p0','Keep every sentence to one line pair: dial, effect, cause. No formulas in the sentence.','Max length: 2 lines at 13 px (about 110 characters)?',
     '<div class="row"><span class="chip">dial → effect → cause</span><span class="chip">units with numbers</span><span class="chip">same wording EN/CS</span></div>',[10,350,380,150]),
 blk('cp_fade','Timing','Rules','p0','The sentence appears at once; the panel dims after a pause and keeps the text until the next change.','How long before it dims: 5, 8 or 15 seconds?',
     '<div class="row"><span class="chip">5 s</span><span class="chip">8 s</span><span class="chip">15 s</span></div>',[400,350,380,150]),
 blk('cp_a11y','Screen readers','Rules','p0','The panel is a polite live region so each new sentence is announced once.','Announce every change, or only after the user pauses?',
     '<div class="row"><span class="chip">aria-live polite</span></div>',[790,350,380,150]),
]
tabs.append(dict(id='copy',label='Sentences',kind='state',variant='tablet',viewport=dict(w=1180,h=520),
    context=[dict(k='Languages',v='EN and CS use the same structure'),dict(k='Source',v='numbers come from the physics model, never hand-written')],blocks=cat))

data=dict(title='Photo Sim – Sandbox: Explain the why',
  subtitle='Iteration 6 of the Sandbox. Decided: an automatic one-sentence explanation after every change, in a panel under the balance scale, with a highlight in the picture. Drag, resize, decide keep / later / maybe / drop on each block; the three questions left open are on the blocks.',
  lang='en',stage=dict(w=1180,h=820,grid=10,park=900),storage=dict(doc='wireframe/main'),
  phases=[dict(id='p0',label='P0 this round',milestone='Prototype v6',color='c7'),dict(id='p1',label='P1 next',milestone='',color='c2'),dict(id='p2',label='P2 later',milestone='',color='c5')],
  tabs=tabs)
json.dump(data,open(os.environ.get('OUT',os.path.join(os.path.dirname(os.path.abspath(__file__)),'explain.data.json')),'w'),ensure_ascii=False,indent=1)
print(sum(len(t['blocks']) for t in tabs),'blocks')
