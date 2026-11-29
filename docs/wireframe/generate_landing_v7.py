import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))


def blk(id, title, tag, phase, desc, q, html, g):
    return dict(id=id, title=title, tag=tag, phase=phase, desc=desc, q=q, html=html, g=g)


def card(t):
    return '<div class="card" style="font-size:13px;line-height:1.35">%s</div>' % t


def chips(items):
    return '<div class="row">' + ''.join('<span class="chip">%s</span>' % c for c in items) + '</div>'


def shot(label, h=120):
    base = ('<div style="flex:1;position:relative;min-height:@Hpx;border-radius:6px;overflow:hidden;'
            'background:linear-gradient(#9db8c9 0 48%,#8fae6a 48%)">'
            '<div style="position:absolute;left:44%;top:38%;width:15%;height:36%;background:#c8403a;border-radius:6px"></div>'
            '<div style="position:absolute;left:38%;top:62%;width:11%;height:16%;border:3px solid #222;border-radius:50%"></div>'
            '<div style="position:absolute;left:52%;top:62%;width:11%;height:16%;border:3px solid #222;border-radius:50%"></div>'
            '<span style="position:absolute;left:6px;top:5px;font:600 10px monospace;color:#fff;text-shadow:0 0 3px #000">@L</span></div>')
    return base.replace('@H', str(h)).replace('@L', label)


CTA = '<span class="btnlike">Open the Sandbox</span>'
HEAD = 'See what each camera setting really does.'
SUB = ('Photo Sim is a camera you can play with. Turn the aperture, shutter, ISO and zoom, '
       'watch the picture change, and read why.')
STEPS = [
    ('1', 'Open the aperture wide (small f-number)', 'the background melts away'),
    ('2', 'Slow the shutter to 1/30', 'the cyclist blurs'),
    ('3', 'Press the red shutter', 'the app tells you what changed and why'),
]


def steps_html():
    return ('<div class="row" style="gap:10px;flex-wrap:nowrap;align-items:stretch">' +
            ''.join('<div class="card" style="flex:1"><b>%s</b> %s<br><span class="ts">%s</span></div>' % s for s in STEPS) + '</div>')


def steps_stack():
    return ''.join('<div class="card"><b>%s</b> %s<br><span class="ts">%s</span></div>' % s for s in STEPS)


LEARN = ['Exposure', 'Depth of field', 'Motion blur', 'Noise (ISO)', 'Focal length', 'Light and colour']
HOW = ('A camera standing in a scene, with real optics behind it: your settings change the picture the way they do on a '
       'real camera. Runs in your browser, touch or mouse, English and Czech. Nothing to install.')

desk = [
    blk('ld_nav', 'Top bar', 'New', 'p0', 'Logo, language switch and one button. Nothing else, so the page stays a single path to the app.',
        'Is a Feedback link needed here, or only in the footer?',
        '<div class="row" style="justify-content:space-between"><b>Photo Sim</b><span class="row"><span class="chip">EN</span><span class="chip">CS</span>' + CTA + '</span></div>', [10, 10, 1180, 70]),
    blk('ld_hero', 'Hero: what it is', 'New', 'p0', 'One headline and one sentence that say what the app is, one main button, and a picture of the app.',
        'Headline wording, and a still picture of the Sandbox or a short looping clip?',
        '<div class="row" style="gap:20px;flex-wrap:nowrap;align-items:center"><div style="flex:1;display:flex;flex-direction:column;gap:10px"><b style="font-size:22px;line-height:1.2">' + HEAD +
        '</b><span>' + SUB + '</span><div class="row">' + CTA + '<span class="chip">How it works ↓</span></div></div><div style="flex:1;display:flex">' + shot('f/2.8 · 1/250 · ISO 100', 190) + '</div></div>',
        [10, 90, 1180, 260]),
    blk('ld_try', 'Try it in 30 seconds', 'New', 'p0', 'Three small steps a first-time visitor can follow in the app, each with the visible result.',
        'Are these the right three steps, and should each one open the Sandbox with the setting prepared?',
        '<b>Try it in 30 seconds</b>' + steps_html(), [10, 360, 1180, 200]),
    blk('ld_learn', 'What you will understand', 'New', 'p0', 'The topics the Sandbox makes visible, as plain words.',
        'Plain words or the photographic terms (exposure triangle, bokeh)?',
        '<b>What you will understand</b>' + chips(LEARN), [10, 570, 580, 170]),
    blk('ld_how', 'How it works', 'New', 'p0', 'Two or three sentences: real optics behind a simulated camera, no install, languages, touch.',
        'How much to say about the physics, and mention that it needs no network?',
        '<b>How it works</b>' + card(HOW), [610, 570, 580, 170]),
    blk('ld_view', 'Three ways to look at the scene', 'New', 'p0', 'Three stills of the stage views: from the top, above the camera, at camera height.',
        'Stills, or one screenshot that shows the whole app instead?',
        '<div class="row" style="gap:10px;flex-wrap:nowrap;align-items:stretch">' + ''.join(
            '<div style="flex:1;display:flex;flex-direction:column;gap:4px">' + shot(n, 70) + '<span class="ts">' + n + '</span></div>' for n in ['From the top', 'Above the camera', 'At camera height']) + '</div>',
        [10, 750, 1180, 170]),
    blk('ld_cta', 'Closing call to action', 'New', 'p0', 'The same button again after the explanation, with the feedback invitation.',
        'Repeat the button, or end with the footer only?',
        '<div class="row" style="justify-content:center">' + CTA + '<span class="ts">Tell us what was unclear: Send feedback</span></div>', [10, 930, 1180, 80]),
    blk('ld_foot', 'Footer', 'New', 'p0', 'Who made it and where it lives.',
        'Which links: source repository, feedback, author page?',
        '<div class="row" style="justify-content:space-between"><span class="ts">Made by Ondřej Brém, Prague · Version 6</span><span class="ts">Send feedback · Source · EN / CS</span></div>', [10, 1020, 1180, 70]),
    blk('ld_demo', 'Live mini demo', 'Idea', 'p1', 'A small working camera on the landing page instead of a picture.',
        'Worth the extra code, or does the Open button do the job?', card('live mini camera: one wheel, one picture'), [10, 1120, 380, 90]),
    blk('ld_scenes', 'Scene teasers', 'Idea', 'p1', 'Five thumbnails of the scenes (park, overcast, dusk, studio, night).',
        'Show all five, or keep the page short?', chips(['Park', 'Overcast', 'Dusk', 'Studio', 'Night']), [400, 1120, 380, 90]),
    blk('ld_teach', 'For teachers', 'Idea', 'p2', 'A short block on using the Sandbox in a lesson and asking for feedback.',
        'Only after learners are served, or never on this page?', card('Use it in class: demo exposure and depth of field live.'), [790, 1120, 400, 90]),
]

mob = [
    blk('lm_nav', 'Top bar', 'New', 'p0', 'Logo, language, menu-free.', '', '<div class="row" style="justify-content:space-between"><b>Photo Sim</b><span class="chip">EN | CS</span></div>', [10, 10, 370, 60]),
    blk('lm_hero', 'Hero: what it is', 'New', 'p0', 'Headline, sentence, button; the picture goes below the button.', 'Picture before or after the button on a phone?',
        '<b style="font-size:20px;line-height:1.2">' + HEAD + '</b><span>' + SUB + '</span>' + CTA + shot('', 80), [10, 70, 370, 330]),
    blk('lm_try', 'Try it in 30 seconds', 'New', 'p0', 'Three steps stacked.', '', '<b>Try it in 30 seconds</b>' + steps_stack(), [10, 410, 370, 250]),
    blk('lm_learn', 'What you will understand', 'New', 'p0', 'Topic chips wrap.', '', '<b>What you will understand</b>' + chips(LEARN), [10, 670, 370, 130]),
    blk('lm_how', 'How it works', 'New', 'p0', 'Short text.', '', '<b>How it works</b>' + card(HOW), [10, 810, 370, 170]),
    blk('lm_view', 'Three ways to look at the scene', 'New', 'p0', 'Stills as a swipe row.', 'Swipe row or a single picture?', shot('From the top', 80), [10, 990, 370, 150]),
    blk('lm_cta', 'Closing call to action', 'New', 'p0', 'Full-width button.', '', '<div class="row" style="justify-content:center">' + CTA + '</div>', [10, 1150, 370, 70]),
    blk('lm_foot', 'Footer', 'New', 'p0', 'Credit and links.', '', '<span class="ts">Made by Ondřej Brém, Prague · Send feedback · Source</span>', [10, 1230, 370, 80]),
]

data = dict(
    title='Photo Sim – Landing page',
    subtitle='A simple landing page that explains what Photo Sim is and sends people into the Sandbox. Decided: a separate page, written for learners and curious beginners, desktop and phone layouts. Drag, resize, and decide keep / later / maybe / drop on each block; the open question of each block is on it.',
    lang='en', stage=dict(w=1200, h=1100, grid=10, park=1180), storage=dict(doc='wireframe/main'),
    phases=[dict(id='p0', label='P0 first landing', milestone='Landing v1', color='c7'), dict(id='p1', label='P1 next', milestone='', color='c2'), dict(id='p2', label='P2 later', milestone='', color='c5')],
    tabs=[
        dict(id='desktop', label='Landing page', kind='page', variant='desktop', viewport=dict(w=1200, h=1100),
             context=[dict(k='Audience', v='learners and curious beginners'), dict(k='Goal', v='explain what it is in 10 seconds, then open the Sandbox')], blocks=desk),
        dict(id='phone', label='Landing page (phone)', kind='page', variant='mobile', viewport=dict(w=390, h=1330),
             context=[dict(k='Same page', v='blocks stacked in one column')], blocks=mob),
    ])
json.dump(data, open(os.path.join(HERE, 'landing.data.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(sum(len(t['blocks']) for t in data['tabs']), 'blocks')
