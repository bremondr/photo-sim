# Photo Sim – version log

Newest first. The original log with all screenshots lives in Claude.ai (link in the README); this is the copy for the repository. Prototype entries are for `index.html`; wireframe entries are for `docs/wireframe/`.

## Fix – Stage and camera-screen handlers were not loaded after the split

- After the split into modules (PR #7), `js/interactions.js` was imported by nothing, so these did nothing: tap to focus on the camera picture and on the stage, dragging the camera, the subject and the sun on the stage, and scroll-to-zoom on the picture and the stage.
- `js/init.js` now imports it. No visual change: the picture pixels were never affected.
- Not caught earlier because the checks compare pictures and styles but never click. A follow-up adds real-input checks.

## Prototype v6.16 – Street buildings: detail and shadows

- Street buildings are no longer flat blocks: shaded in bands (darker near the street), a cornice and sometimes a rooftop box, a **shop front** on the ground floor (glass bays, striped awning, one door), and upper floors with framed windows, lintel, sill and balconies on some floors. At dusk and night the shop windows glow warm (dimmer than the upper windows).
- Buildings now **cast shadows** across the street (footprint 8 m deep, swept along the shadow direction, as a convex hull): long at dusk, shorter at midday, soft blobs under overcast. They appear in the photo, the map and the 3D views like the other shadows.
- Only the street changed; park and studio are bit-identical on the camera screen. Code is in `js/render/paint.js` and `js/render/shadows.js`.
- Open: the 3D and map views still draw buildings as plain boxes; the park dusk sky; no rim light on the subject.

![Street at midday with detailed facades](screenshots/v616_street_facades.png)
![Street at dusk](screenshots/v616_street_dusk.png)

## Checks that catch unwired code (branch `fix/import-interactions`)

The import fix itself is on `main` (entry above, commit 06f8ba5); this branch adds the checks that would have caught it, plus the audit against the old single-file app. The cause: the split left `js/interactions.js` out of the import graph, so its listeners never ran. On `main` tap-to-focus on the camera picture and on the stage, dragging the camera, subject and sun on the stage, and scroll-to-zoom on the picture did nothing (visible in `tools/explain.py` as "after focus tap frozen: True"). The pixel-hash and style checks cannot see this because they never click.

**What changed**
- The one-line import is already on `main`.
- New checks that fail on this kind of bug: `tools/reach.py` (every `js/` file reachable from `js/init.js`), `tools/listeners.py` with `tools/listeners.expected.json` (the 49 listeners registered while loading, taken from the single-file app before the split), `tools/behaviour.py` (41 checks with real mouse and keyboard input: picture tap and scroll, drag camera/subject/sun, tap subject in all three views, the three strips by drag, tap and key, zoom ring, light panel and compass, balance scale, scene and condition chips, shake and move, placeholder toast, EN/CS, shutter and Explain, feedback menu and F key). `tools/inter.py` and `tools/explain.py` now assert instead of only printing. `tools/check.sh compare` runs all of it and prints ALL CHECKS PASSED or CHECKS FAILED.
- Audit against the single-file app (commit 6361f8a, run with `behaviour.py --root`): all 41 checks pass there and on the fixed code with identical results; the listener lists are identical (49 vs 49). On unfixed `main` exactly the 5 listeners of `interactions.js` were missing (`#lcd` pointerdown and wheel, `#stageCv` pointerdown, pointermove, pointerup) and 8 behaviour checks fail. Nothing else stopped working.
- Camera-canvas hashes, computed styles and screenshots are unchanged against `main`.

![Sandbox after the fix](screenshots/refactor_03_fix.png)

## Refactor – split into files (branch `refactor/split-files`)

Owner's decisions: ES modules (the app is then opened over http, not from disk), the proposed file tree, and non-overlapping parts first. While this step was being done the scenes workshop and the landing demo fix landed on `main`; `main` was merged into the branch and the CSS split redone on top of it, so everything below is measured against the new `main` (places and conditions, `PLACES`/`CONDS`/`setScene`). Behaviour and look do not change.

**Step 1 – tools.** Scripts now serve the repo over http (`tools/_pw.py`). `tools/hash.py --save/--check` hashes the raw camera canvas for all 9 place/condition scenes + 3 settings changes. `tools/styles.py` dumps the computed style and box of every element (161) so a CSS change can be proved identical beyond what a screenshot shows. `tools/compare.py` can allow a few pixels of noise for `tools/states.py` (it differs by 3–6 pixels between two runs of unchanged code).

**Step 2 – CSS out.** The 132 CSS lines moved from `index.html` into `css/` (`base`, `layout`, `stage`, `camera`, `panels`, `responsive`, `menu`); the rule set is identical (sorted line diff is empty). Proof: all 12 canvas hashes identical to `main`; computed styles and boxes of all 161 elements identical; screenshots identical to a fresh run of `main` (the 5 state shots within 6 pixels, which is the run-to-run noise of that script); `explain.py`, `feedback.py`, `landing.py` pass.

**Step 3 – JavaScript into ES modules.** The 880-line inline script (one big function) is now 24 files in `js/` loaded from `js/init.js`; `index.html` is 106 lines of markup. A one-off script cut the original source by statement and added the `import`/`export` lines, so the code inside is the same text. Only values that two modules write (`lang`, current scene, paint state, render cache, `stageDirty`) moved onto one object, `rt` in `js/runtime.js`, because an import is read-only. The app now has to be served over http; opened from disk the page says how (EN/CS note). `tools/check.sh save|compare` repeats all proofs in one command.
Proof against `main` (`tools/check.sh compare`): all 12 canvas hashes (9 scenes + 3 settings changes) identical; computed style and box of every element identical; 28 screenshots identical or within 60 pixels of anti-aliasing on rounded button edges (full-page shots only; the camera canvas shots are exact); `explain.py`, `feedback.py`, `landing.py` pass with no page errors. Also: favicon link added (removes a 404 over http); `README.md` and `CLAUDE.md` describe the new layout, and the single-file rule is replaced.

**Step 4 – formatting.** Prettier (`.prettierrc.json`, width 120) turned the 57 lines over 200 characters (longest 492) into normal code: the 997 lines became about 3800 in 25 files, the largest 363 lines (`render/paint.js`, `explain.js`); `camera3()` moved out of `stage/above.js` into `stage/camera3.js`. `drawAbove` is still one 330-line function; splitting it needs real restructuring and is left for later. Proof as in step 3, same result (12 hashes, 161 styles, exact camera-view shots, scripts pass). A scope check found no undefined name and no unused import in any module.

**Step 5 – entry page.** The site now starts at the landing page: `landing.html` became `index.html` (the root address) and the Sandbox moved from `index.html` to `app.html`; both "Open the Sandbox" buttons point to `app.html`. Tools, README, CLAUDE.md and TESTING.md follow. `main` had no new changes since the last merge. Checked: canvas hashes still identical, root address loads the landing page, its button opens the working app, `landing.py`, `explain.py`, `feedback.py` pass.

**Left for later (owner's decision on the landing page: leave the copy for now).** `landing.html` keeps its own renderer copy. Follow-ups found in the audit: `drawAbove` is one 330-line function; `drawTop`, `drawAbove` and `build` repeat ground and path drawing; `rt` could be grouped (paint state, view state); a few strings are still outside the `I` dictionary (`'EV '`, unit strings, scene labels in tools); `loopState`, `drag` and similar module-level state could be passed explicitly.

![Sandbox after step 4](screenshots/refactor_02_modules.png)

## Landing page v2.2 – Aperture visible in the demo

Owner report: the aperture slider in the mini demo seems to do nothing. Cause: at the demo's 70 mm lens almost everything in the park is near the focus distance, so even f/2 blurred the background by only about 1 to 2 px in the small 480 px picture (mean pixel difference between f/2 and f/16: 0.35 of 255).
- The demo now exaggerates the background blur 6 times (`DEMO_BOKEH` in `landing.html`; demo only, the Sandbox is unchanged). At f/2 the background melts away and the cyclist stays sharp; at f/16 everything is sharp (difference 4.5).
- `tools/landing.py` checks that f/2 and f/16 differ clearly (mean pixel difference of at least 3); it fails on v2.1.

![Demo at f/2](screenshots/landing_v22_f2.png)
![Demo at f/16](screenshots/landing_v22_f16.png)

## Landing page v2.1 – Demo responds along the whole slider, no jumping

Owner report: the live demo "does nothing" and "jumps around". Both reproduced (real mouse drag, 4x slower CPU):
- **Does nothing:** the shutter slider ran from 1/4000 to 1/30, but motion blur only shows from about 1/125, so the first half of the slider changed nothing. The range is now 1/250 to 1/15 (start at 1/250), so every step of the slider changes the picture.
- **Jumps around:** the explanation line under the sliders changed height as its text changed, and the headline (centred beside the demo) moved up to 14 px with it. The text box now has a fixed height, the hero text is top-aligned, and the value labels cannot wrap.
- `tools/landing.py` now drags both sliders with real pointer events (desktop and phone, EN and CS, CPU throttled) and checks that the picture changes on at least 8 of 10 steps, that the headline and demo box do not move, and that layout shift stays below 0.001. These checks fail on v2 and pass now.

![Landing page after the fix](screenshots/landing_v21_desktop.png)

## Landing page v2 (P1) – Live mini demo

The hero picture is now a working mini camera: park scene with the cyclist, an **aperture** slider and a **shutter** slider, and a one-line note on what you see (blurred background, blurred cyclist).
- The renderer is copied from `index.html` (same drawing, depth of field, motion blur and tone code, park + cyclist only, 480×320, fixed camera), so `landing.html` stays one file with no dependencies. If the app's renderer changes, this copy does not follow automatically.
- Brightness is kept balanced automatically in the demo (otherwise most slider positions would be white or black); the Sandbox leaves that to the learner.
- `tools/landing.py` also checks that the canvas draws and that the slider changes the picture.

![Landing page with live demo, desktop](screenshots/landing_v2_desktop.png)
![Demo at f/2 and 1/30, phone](screenshots/landing_v2_phone_demo.png)

## Landing page v1 (P0) – `landing.html`

First working landing page, built from the Wireframe v7.1 decisions: top bar with EN/CS switch, hero, "Try it in 30 seconds" (three steps, each with an inline-drawn UI mock), "What you will understand", "How it works", footer. Dropped blocks (closing call to action, three views) and undecided ones (scene teasers, teachers) are not built.
- Lives next to `index.html` as `landing.html` (decision: no rename of the app file; move to the root later). Both "Open the Sandbox" buttons point to `index.html`.
- Static, one file, no dependencies; same colours and fonts as the app. The hero picture is an inline SVG stand-in for the P1 live demo.
- **Czech text is written by Claude and needs the owner's review.**
- Check: `python3 tools/landing.py` (desktop 1280 and phone 390 px: no page errors, no horizontal overflow, buttons, EN/CS).

![Landing page, desktop](screenshots/landing_v1_desktop.png)
![Landing page, phone](screenshots/landing_v1_phone.png)

## Wireframe v7.1 – Landing page decisions, phone layout adjusted

Decisions made by the owner on the desktop tab:
- **Keep:** top bar, hero, "Try it in 30 seconds", what you will understand, how it works, footer.
- **Keep, phase P1:** live mini demo, placed by the owner on the right half of the hero, so it replaces the hero's still picture (a still screenshot stands in until the demo exists).
- **Drop:** closing call to action, three ways to look at the scene.
- **Note on "Try it in 30 seconds":** add UI screens that explain how to do each step. The three steps now each show a small picture of the control to use (aperture strip, shutter strip with a blurred result, red shutter button with the Explain panel).
- Scene teasers and "for teachers" are still undecided and parked.

Phone tab adjusted to match: the same keep and drop decisions, a new live mini demo block (P1) under the hero, taller "Try it" block with the UI screens, the two dropped blocks parked below the screen.

![Landing page wireframe, phone tab](screenshots/wf71_phone.png)

## Prototype v6.15 – Cyclist and model lit by the scene light

- The rider and the studio model now use the same light as the rest of the scene: each part (jersey, helmet, skin, legs, wheels, frame, shirt, jacket, jeans, hair) is shaded by its facing and the light direction, instead of one flat brightness for the whole subject. Backlit, the subject goes dark; lit from the camera side, it is bright.
- All places changed on purpose (park, street, studio); the old uniform dimming of the subject is gone.
- Open: no rim light or sun-side highlight on the subject yet; street buildings are still flat blocks.

![Rider with the sun behind](screenshots/v615_rider_backlit.png)
![Studio model with the light from the back](screenshots/v615_model_backlit.png)

## Prototype v6.14 – Park dusk, park night and street midday tuned from references

References viewed on Unsplash (not stored): a park at dusk, a lamp-lit park path at night, an empty daytime city street.

- **Park dusk / night:** much darker, greener grass and a greyer path; objects and the rider are dimmed (new per-look `dim`: 0.8 dusk, 0.38 night) so they sit in the dark instead of glowing against the sky.
- **Street midday:** blue-grey asphalt as in the street photo and a paler, greyer-blue sky (this place overrides the shared midday sky).
- Other combos unchanged. Open: the dusk sky is still the orange street-dusk gradient (the park reference is blue to yellow); street buildings are still flat grey blocks.

![Park dusk](screenshots/v614_park_dusk.png)
![Park night](screenshots/v614_park_night.png)
![Street midday](screenshots/v614_street_midday.png)

## Prototype v6.13 – Real lighting in the street and the studio

- The street (midday, overcast, dusk, night) and the studio now use the same lighting as the park: shaded buildings, lamps, bench, plant and stool, plus cast shadows from lamps, bench, plant, stool and the subject. The studio's light is a large soft source (sun height 50°, soft shadows).
- These pictures changed on purpose, so none of the five old scenes is bit-identical to v6.12 any more. Street buildings cast no shadows yet; the model and cyclist are still lit flat.
- Shadows follow the sun in the map and 3D views too.

![Street at midday](screenshots/v613_street_midday.png)
![Studio](screenshots/v613_studio.png)

## Prototype v6.12 – Shadows on the map and 3D views

- The park's cast shadows are now also drawn on the map and in the two 3D views, from the same shared geometry as the photo (`shadowCasters`, `shadowPolys`, `paintShadows`), so dragging the sun moves them in all three places. Overcast shows soft blobs under objects, dusk long soft shadows.
- The photo is bit-identical to v6.11 in all five old scenes (refactor only there). Street and studio have no shadows yet.
- Dappled gaps are only in the photo.

![Map with shadows](screenshots/v612_shadow_map.png)
![3D view with shadows](screenshots/v612_shadow_3d.png)

## Prototype v6.11 – Curved park path

- The park path is straight for the first 10 m, then bends right (`pathX(sc,z)`, shared helper). It is drawn the same way in the photo, the map and the 3D views; the grass blades, the tree line and one tree (moved from x=5 to x=10.5) keep clear of it.
- Other places have no curve and are unchanged (street dusk, street night and the studio stay bit-identical on the camera screen).
- Open: shadows and dapples are not on the map and 3D views.

![Camera view of the curved path](screenshots/v611_curve_cam.png)
![Map view with the curve](screenshots/v611_curve_map.png)

## Prototype v6.10 – Park layout from the reference photos

- The grey office-block backdrop is gone. A tree line of 16 distant trees closes the park, as in the reference photos.
- Trees have thinner, taller trunks and open crowns with sky gaps (fewer leaf clumps).
- At crisp midday light the tree shadows on the grass and path are dappled: small bright gaps punched into the crown shadows.
- Only the park changed; street dusk, street night and the studio are bit-identical.
- Open: path is still straight (references show a curve); shadows and dapples are not on the map and 3D views.

![Park, sun behind the subject](screenshots/v610_park_backlit.png)
![Park overcast](screenshots/v610_park_overcast.png)

## Prototype v6.9 – Park colours from reference photos

Reference photos were viewed on Unsplash (not stored): a sunny paved path under a blue sky, and a paved path under a cloudy sky.

- **Midday:** deeper blue sky, grey paved path (was pinkish tan), yellower-green grass.
- **Overcast:** bright grey-white sky near the horizon, dark grey path, richer green grass, less desaturation (0.75, was 0.5). This also applies to street overcast.
- Street dusk, street night and the studio are unchanged (bit-identical camera screen).
- Open: the park still has a grey office-block backdrop where the references show a tree line; trunks are thicker and crowns denser than in the photos.

![Park midday](screenshots/v69_park_midday.png)
![Park overcast](screenshots/v69_park_overcast.png)

## Prototype v6.8 – Real lighting in the park

- The park now uses a real light direction. The sun azimuth (drag the sun) and a per-condition sun height (midday 55°, dusk 10°, night 40°, overcast sky-lit) shade trees, bushes, lamps, benches and buildings: lit side bright, shade side dark, sky light from above.
- **Cast shadows** fall on the ground and path from trees, bushes, lamps, bench and the rider. They are long and soft at dusk, short and crisp at midday, and point toward the camera when you drag the sun behind the subject.
- **Overcast** is no longer a recoloured midday: soft sky with cloud mottling, almost no directional shading, only faint soft contact shadows.
- Only the park changed. The street (all conditions) and the studio stay bit-identical on the camera screen; the park midday and overcast pictures changed on purpose. Shadows are not yet drawn on the map and 3D views.
- Open: overcast could use an even flatter sky; the rider and model are still lit flat; street and studio do not use the new lighting yet.

![Park midday, sun behind the subject](screenshots/v68_park_backlit.png)
![Park overcast](screenshots/v68_park_overcast_lit.png)

## Prototype v6.7 – Scenes split into place and time/weather

First step of the scenes workshop (branch `feature/scenes-workshop`).

- The scene is now a **place** (Park, Street, Studio) plus a **time/weather** (Midday, Overcast, Dusk, Night; the studio has only its lamp). Two chip rows replace the five scene chips; the second row hides for the studio.
- Scenes are data: `CONDS` (light, sky, haze, exposure start) and `PLACES` (subject, ground and path per condition, objects). The scattered `sc.id===…` checks in `build()`, `drawAbove()` and the drawers are replaced by flags (`clouds`, `stars`, `hills`, `grass`, `lamps`). `__sim.setScene(place,cond)` replaces `S.scene`.
- Four new combinations appear for free: park at dusk and at night, street at midday and in overcast (first drafts with simple colours; lamps on only at dusk and night, windows unlit and no neon by day).
- The five old scenes are unchanged: the camera screen canvas is bit-identical in all five. Tools in `tools/` now pick scenes with `setScene`.

![Street, overcast, with the new place and time rows](screenshots/v67_places_conditions.png)

## Prototype v6.6 – Send feedback

- The ☰ menu chip now opens a small menu with **Send feedback** (also key **F**). It opens the feedback panel from web-kit's `feedback-kit` 2.2.0 (copied to `vendor/feedback-kit/`): a picture of the page to draw on, then a pre-filled GitHub issue in `bremondr/photo-sim` with the label `feedback`.
- The issue carries scene, zoom, aperture, shutter, ISO, white balance, handheld/tripod, subject state, focus, light, view and positions, plus the kit's screen/browser rows. No personal details; no key or token anywhere.
- English and Czech through the `I` dictionary; the panel follows the EN/CS toggle. Offline: the panel still opens and a note says to save the picture and send the issue when online.
- The kit is loaded on first use as ES modules, so it needs the page served over http(s). Opened as a plain file, the menu shows a short message instead. This ends the "one file" rule for this feature (owner's decision); the picture itself is unchanged (camera canvas bit-identical to v6.3 in all five scenes, `tools/hash.py`). `tools/feedback.py` exercises the menu, the F key, the panel, the issue link, Czech, the offline note and the file:// message.

![Feedback panel](screenshots/v66_feedback.png)

## Wireframe v7 – Landing page

Started with the ux-design-loop skill. Wireframe: `docs/wireframe/landing.html` (data in `landing.data.json`, generator `generate_landing_v7.py`). Not built yet.

Decided by the owner (intake): a **separate page** that opens first and leads into the Sandbox, written for **learners and curious beginners**, with **desktop and phone** layouts.

First draft, all blocks undecided: top bar, hero (what it is, one button, a picture), "Try it in 30 seconds" (three steps), what you will understand, how it works, three ways to look at the scene, closing call to action, footer. Parked ideas: live mini demo, scene teasers, a block for teachers.

![Landing page wireframe, desktop tab](screenshots/wf7_landing.png)

## Prototype v6.5 – Placeholder controls look inactive

- The five controls that do nothing yet (Sandbox, Level, Camera, Photo and the menu) now look inactive: flat grey, dashed border, no hover change, "not allowed" cursor, `aria-disabled` and a tooltip "Comes in a later version" (also in Czech). Clicking one still shows that message as a toast.
- Text keeps 5:1 contrast, so it stays readable. Working controls are unchanged.

![Header with inactive placeholder controls](screenshots/v65_inactive.png)

## Prototype v6.4 – Balance scale and Explain stacked vertically

- The balance scale and the Explain panel are stacked vertically again, the scale on top. The Explain panel takes the remaining height (about 290 px on a 1000 px high screen).
- On short screens (under 900 px high, like 1180 by 820) they stay side by side, because stacked the Explain panel would shrink to one line.
- The "What changed" header no longer wraps into three lines when the panel is narrow.

![Stacked layout on a tall screen](screenshots/v64_vertical.png)

## Prototype v6.3 – Wheel strips and a bigger camera screen

- Aperture, shutter and ISO are now three horizontal strips stacked under each other, like the zoom ring: drag sideways (left gives a higher value), tap left or right of the centre value, scroll, or use the arrow keys. Labels sit above each strip.
- The strips are slightly narrower, so the camera screen grows from 354 to 430 px wide (a fifth larger).
- The balance scale and the Explain panel now sit side by side under the camera, so all explanation lines stay visible next to the bigger picture.
- The picture itself is unchanged: the camera screen canvas is bit-identical to the previous version in all five scenes and after a settings change.

![Strips, bigger screen, explanation beside the scale](screenshots/v63_strips.png)
![Blur marked on the frozen shot](screenshots/v63_blur.png)

## Prototype v6.2 – Explain panel contrast

- The "what changed" text was faded to 55% opacity after a setting change, which was hard to read. It now keeps a dark grey (9.1:1 contrast, was about 3:1); the "shot 1 · earlier" label still says it is old.
- The disabled Show button is a flat grey with readable text (4.5:1) instead of a faded one.

![Explain panel after a setting change](screenshots/v62_explain_contrast.png)

## Prototype v6.1 – No white balance at Beginner level

- The white balance slider is hidden at Beginner level. White balance then follows the scene's own light colour, so beginners see no colour cast from it. The Light panel still has the light colour slider.
- Levels are a new `S.level` setting that hides controls through `data-level` on the page. The Level chip is still a placeholder, so the level is always Beginner for now and the slider cannot be shown yet.

![Beginner level without white balance](screenshots/v61_beginner.png)

## Prototype v6 – Shutter and Explain panel

Built from wireframe v6 (`docs/wireframe/explain.html`).

- **Shutter button** in the camera controls (below the aperture/shutter/ISO wheels). It takes a shot: the camera screen freezes, a "SHOT n · frozen" badge appears and the Explain panel says what changed since the previous shot (the first shot compares with the scene start). Any setting change unfreezes the screen and clears the marks; the panel keeps its last text, dimmed.
- **Explain panel** under the balance scale: one sentence per changed dial, main effect first (aperture, shutter, ISO, zoom, white balance, scene light, light colour), then a result line (well exposed, too bright, too dark). English and Czech; numbers come from the physics model.
- **Show on picture**: marks the effect on the frozen shot: blur extent in cm and px (or shake), clipped highlights or crushed shadows with their share, a 4× noise loupe, or the sharp zone as a green tint by distance.
- **Layout (owner's idea)**: the three wheels now sit beside the camera screen, the camera card is wider and shorter (380 px instead of 546), the scene is narrower, and the stage buttons wrap in a narrower scene. This leaves room for all three cards on an 820 px high screen.
- Picture pixels are unchanged: the camera screen canvas is bit-identical to v5.1 for all five scenes and after a settings change. `tools/explain.py` exercises the shutter, the panel, Show, Czech and unfreezing.
- Open: the Examples and Sentences tabs of the wireframe were not reviewed, so sentence wording is a first draft.

![Blur marked on the frozen shot](screenshots/v6_blur.png)
![Noise loupe at ISO 6400](screenshots/v6_noise.png)
![Sharp zone marked in green](screenshots/v6_dof.png)

## Wireframe v6 – Explain the why (Sandbox)

Design round with the ux-design-loop skill. Wireframe: `docs/wireframe/explain.html` (data in `explain.data.json`, generator `generate_explain_v6.py`).

Decided by the owner:
- **Explain panel: keep.** It sits under the balance scale. It is driven by a **shutter button, part of the camera screen and controls (owner comment), that takes a real shot**: the camera screen freezes on the photo and the panel explains what changed since the previous shot, one sentence per changed dial. (First idea was an automatic sentence after every change; dropped because it would flicker while scrolling the wheels.)
- **Highlight in the picture: keep.** A Show button in the panel marks the affected area on the frozen shot (blur extent, clipped highlights, noise loupe, in-focus band). Any setting change unfreezes the screen and clears it.
- Top bar, scene stage and balance scale stay as they are.
- Left out of the sentence: formula on tap and fix-it button (parked, undecided, P1).

Shutter placement: tried right of the wheels (same row) and at the end of the zoom ring row; the first is cleaner and was kept (owner: "use whichever looks cleaner").

Still open: whether the first shot is compared with the scene default or with nothing; whether the frozen shot needs a visible badge; the Examples and Sentences tabs are not reviewed yet.

![Explain wireframe, Sandbox tab](screenshots/wf6_sandbox.png)

## Prototype v5.1 – Code cleanup (no visual change)

- Removed dead code: `makeKnob`, `drawCamView`, `camRect`, an unreachable click branch, unused scene fields (`top`, `em`) and a few arithmetic no-ops.
- Floor colour, haze and path width now come from shared helpers (`groundK`, `groundCol`, `pathCol`, `PATH_W`) used by the photo, the 3D views and the top map, so the three cannot drift apart.
- Toast and compass strings that were hardcoded per language now live in the `I` dictionary.
- Tools: Playwright launch falls back to the pre-installed Chromium (`tools/_pw.py`); new `tools/run_all.sh` and `tools/compare.py`.
- Proof: 28 screenshots from all six tool scripts were taken before and after each step; all are pixel-identical, and the scripted interaction results (zoom, wheels, camera drag, focus) are unchanged.

![Top view after cleanup](screenshots/v5c_top.png)
![Long lens wide open, after cleanup (identical to before)](screenshots/v5c_bokeh.png)

## Prototype v5 – Floors match the photo

- Above-camera and camera-height views draw the same floor as the photo: ground colour by distance, haze, path strip. Grid is much fainter.
- Top view floor uses the scene's ground colour (green park, grey dusk street, bright studio, dark teal night) and draws the path strip. Buildings are footprints in their own colours, studio backdrop is a white strip, labels switch to light text on dark floors.

![Floors in the 3D views](screenshots/v5_floors_3d.png)
![Top view per scene](screenshots/v5_top.png)

## Prototype v4 – Scenes rebuilt from Unsplash references

- Park: deeper tree canopy, more saturated sunlit grass, warmer path, tree shadows on the ground.
- Dusk: sky from blue-violet to orange at the horizon.
- Studio: bright white seamless backdrop with a floor sweep, gold reflector, octagonal softboxes.
- Night: dark teal ambience, red and magenta neon.
- Overcast: unchanged from v3 (no overcast reference found).
- Based on nine candidate photos viewed in a browser; the owner's own selection could not be read.

![Five scenes in v4](screenshots/v4_scenes.png)

## Prototype v3 – Scenes and studio subject

- Studio scene: the subject was missing (a cyclist on a studio set). It is now a standing model; the stool moved beside her; subject motion is slow (0.7 m/s).
- Overcast park: desaturated, cool-tinted colours.
- Studio: seamless paper backdrop; night city: fewer lit windows.

![Five scenes in v3](screenshots/v3_scenes.png)

## Prototype v2 – Comments applied

- Aperture, shutter and ISO are vertical wheels like the zoom ring: drag, tap above or below the centre, scroll, arrow keys.
- Tapping the exposure balance scale sets the shutter (then ISO) so the exposure is balanced; says so when only the aperture can fix it.
- Tapping the camera screen focuses (hint on the screen, focus frame pulses, message shows the distance).
- Above-camera view shows the camera from behind with a live photo on its screen.
- Third view "From camera" became "At camera height": the viewer stands at camera height beside the camera.

![Above the camera](screenshots/pv2_above.png)
![At camera height](screenshots/pv2_eye.png)

## Prototype v1 – Working Sandbox simulator

First working prototype built from wireframe v5: every dial changes the photo through real physics (exposure, depth of field, motion blur, handheld shake, noise, white balance, clipping, histogram from the final image). Five scenes with their own light, a Light panel (sun direction, intensity, colour), handheld/tripod and moving/still switches, EN and CS. Left out: Explain panel, Choose camera modal.

![From the top](screenshots/pv1_top.png)
![Above the camera](screenshots/pv1_above.png)
![Long lens wide open](screenshots/pv1_dof.png)

## Wireframe v1–v5 (summary)

- v1: six tabs and 53 blocks translated from the spec as a dashboard layout.
- v2: camera in a scene, top-down stage with camera on a tripod, draggable sun, field-of-view cone, focus line.
- v3: stage became the largest block; sky/light dock, readouts, lock, compare and separate histogram dropped; mode dial locked on M.
- v4: camera screen and controls merged into one camera body; zoom added.
- v5: zoom became a lens ring, camera in the scene follows its lens, three fixed stage views (no free 3D).
- The wireframe is in `docs/wireframe/index.html`; `generate_wireframe_v5.py` regenerates `photo-sim.data.json`.
