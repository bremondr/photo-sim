# CLAUDE.md – handover for Claude Code

You are taking over **Photo Sim**, a photography teaching simulator, from a Claude.ai chat session. The owner is Ondřej (Ondra) Brém, a university teacher in Prague. Read this file, then `docs/SPEC.md`, then `docs/VERSION_LOG.md`, then open `index.html`.

## Working preferences (from the owner)

- Keep explanations brief and to the point.
- When you need a decision from him, ask in interactive form (multiple-choice question), not as a long text question.
- Focus is **the Sandbox**, plus the landing page (`index.html`, the entry page) that leads into it (`app.html`). Lesson, Challenge, Phone portrait and progress features come later.
- Every time the prototype is reworked, save a screenshot of the new version with a short note of what changed into `docs/VERSION_LOG.md` (newest entry first, screenshots in `docs/screenshots/`).
- Czech and English UI (EN / CS toggle). He writes in English to you.

## What exists

The app is split into files (since `refactor/split-files`; the old rule "everything in one file" no longer applies, by the owner's decision). Canvas 2D, plain JavaScript as **ES modules**, no frameworks, no build step, no network at runtime. Because of the modules the app has to be served over http (`python3 -m http.server`, GitHub Pages); opened from disk, `index.html` shows a note saying so.

`app.html` (the Sandbox) is markup only; the entry page of the site is the landing page `index.html`, which links to it. Styles are in `css/`, code in `js/`. Entry point `js/init.js` (start-up, `window.__sim` for tests). Each module imports what it needs; the import cycles between UI modules are fine because they are only used at call time. Top-level code that runs when a module loads (event listeners, look-up tables) must not use another module's bindings except `$` from `util.js` and `scv` from `stage/view.js`; anything else belongs in `init.js`.

| File | Contents |
|---|---|
| `js/util.js` | `$` (query selector), `clamp`, `lerp` |
| `js/i18n.js` | `I = {en, cs}` dictionary, `T(key)` lookup |
| `js/lists.js` | aperture, shutter, ISO value lists, `SENSOR` |
| `js/scenes.js` | `PLACES` (park, street, studio) × `CONDS` (midday, overcast, dusk, night, lamp), merged by `mkScene` into `SC()`; `sceneObjs(sc)` object lists |
| `js/state.js` | `S` (settings, camera and subject positions, focus, light), helpers `camYaw`, `subjT`, `subjV`, `focusDist`, `autoExpose`, `syncExp` |
| `js/runtime.js` | `rt`: the few mutable values that more than one module writes (an import is read-only): `lang`, `CUR` (current scene), paint mode `GRD PM PG PZ PK HZ HC SUN`, render `cache`, `stageDirty` |
| `js/colour.js` | sRGB LUT, `kRGB(K)` blackbody approximation, seeded `rng` |
| `js/render/paint.js` | `DR{}` object drawers (tree, bush, lamp, bench, building, backdrop, softbox, reflector, plant, stool, neon, bulb, cartail, model, cyclist) and paint helpers |
| `js/render/blur.js`, `shadows.js`, `build.js` | blur stack helpers, cast shadows, `build(low)` |
| `js/compose.js` | per-pixel exposure, depth of field, motion blur, shake, white balance, noise, tone curve, histogram |
| `js/ui.js` | readouts, meter, balance scale |
| `js/explain.js` | `shoot()`, `explainItems()`, `renderExplain()`, `drawHl()`: shutter button, frozen shot, "what changed" panel, marks on the picture |
| `js/stage/` | `view.js` (stage canvas, `drawStage`), `top.js` (`drawTop`), `above.js` (`drawAbove(g, 'above'|'eye')`), `camera3.js` (camera body) |
| `js/loop.js` | render loop (`frame`, `invGeo`, `invComp`), `toast` |
| `js/interactions.js`, `controls.js`, `compass.js` | dragging camera, subject and sun, tap-to-focus; chips, popovers, scene buttons; sun compass |
| `js/wheels.js`, `js/ring.js` | the three horizontal strips (`makeWheel`: aperture, shutter, ISO), balance scale click; the zoom ring |
| `js/feedback.js` | feedback menu and panel (loads `vendor/feedback-kit` on first use) |
| `js/init.js` | start-up order |

The files are an automatic split of the former single script, then formatted with Prettier (`.prettierrc.json`; run `npx prettier@3 --write "js/**/*.js"` after editing, a dev-time tool only, nothing is needed to run the app). The behaviour is unchanged; proof in `docs/VERSION_LOG.md`.

## Landing page

`index.html` (the entry page; live at `https://bremondr.github.io/photo-sim/`; it was `landing.html` before the entry swap) is a separate single file: static, no dependencies, no network, EN / CS switch, same `:root` colours and fonts as the app. Built from the wireframe `docs/wireframe/landing.html`. Both "Open the Sandbox" buttons link to `app.html`; the page is the first thing opened at the root address.

- Blocks built: top bar, hero with the live mini demo, "Try it in 30 seconds" (three steps with inline HTML/SVG UI mocks), "What you will understand", "How it works", footer. Dropped: closing call to action, three views. Parked: scene teasers, for teachers.
- Text is in the `I` dictionary inside the page (`data-i` attributes); the **Czech text was written by Claude and still needs the owner's review**.
- **Live mini demo:** park + cyclist, fixed camera, aperture and shutter sliders. Its renderer is a **copy** of `build()` / `compose()` from the app (`js/render/`, `js/compose.js`) (look for `P1 live demo`); changes to the app's renderer do not carry over, so port them by hand if they matter. Differences on purpose: 480×320, no scene switch, brightness auto-balanced (`S.lightEV` follows the exposure), and the background blur multiplied by `DEMO_BOKEH` (6) so the aperture is visible in a small picture.
- Layout rules learned the hard way: the text under the sliders has a fixed height and the hero is top-aligned, so nothing moves while sliders change; the shutter range (1/250 to 1/15) is chosen so every slider step visibly changes the picture.
- `python3 tools/landing.py` checks desktop and phone (EN and CS): no page errors, no horizontal overflow, buttons point to the app, language switch, and with real pointer drags and a 4x slower CPU: the picture responds to both sliders, nothing shifts (layout shift below 0.001), and f/2 differs clearly from f/16. Run it after any change to `index.html`.

## Physics model (keep consistent)

- `EV_cam = log2(N²/t) − log2(ISO/100)`; scene EV is `scene.ev + lightEV`; difference `Δ = EV_scene − EV_cam`; image gain `2^Δ`.
- Filmic shoulder, then sRGB OETF lookup table.
- Noise σ = crop · 1.6 · sqrt(2.5e-5 · x · isoF + 1e-7 · isoF²), static seeded noise buffer.
- Depth of field: hyperfocal, near and far limits with circle of confusion c = sensor diagonal / 1500. Blur disc `b = f²/(N(s−f)) · |d−s|/d`, converted to pixels (sensor 36 mm wide), combined in quadrature with a diffraction/softness floor (exaggerated `0.0054·N` mm).
- Subject motion blur: lateral speed `subjV()` (5 m/s cyclist, 0.7 m/s studio model); handheld shake `f · 0.12 · t` (exaggerated on purpose so it shows on screen).
- White balance: scene colour temperature against the camera's WB slider via `kRGB`.
- Several effects (noise, shake, diffraction softness) are **deliberately exaggerated** for teaching. Do not "fix" them to be realistic without asking.

## Rendering pipeline

`build(low)` draws, at 720×480 (360×240 while interacting): a colour canvas, an emissive canvas and a depth canvas. The background is converted to linear floats with the light colour baked in, then an 8-level blur stack (`LV = [0,2,4,8,14,24,40,64]` px) is built. The subject and any object nearer than the subject become separate premultiplied RGBA layers, blurred uniformly (the subject also gets motion blur) and composited over. `compose()` interpolates blur levels per pixel by depth, then applies shake, exposure, white balance, noise, tone and the histogram. Low quality renders while the user interacts; full quality renders after 240 ms idle.

The camera auto-aims at the subject (`camYaw`). Depth in the depth canvas is `255·ln(z/0.5)/ln(8000)`.

## Scenes and floors

Each scene (`SC()`, place + condition) has `ev`, `K`, `sky`, `gnd`, `path`, haze values, a shadow strength `ds`, and optional grading (`sat`, `tint`, used by overcast). The ground colour, haze and path strip come from shared helpers (`groundK`, `groundCol`, `pathCol`, `PATH_W`) and are drawn in three places that must stay in step:

1. `build()` – the photo (ground rows, path strip).
2. `drawAbove()` – the 3D views (world-space floor bands plus the path strip).
3. `drawTop()` – the 2D map (flat ground colour, path rectangle, building footprints).

If you change a scene's ground or path, check all three.

The studio scene uses a standing **model** as subject (`subjT()` returns `'model'`); all other scenes use the cyclist.

## Testing

`tools/` has Playwright scripts (`pip install playwright && playwright install chromium`). The page exposes `window.__sim` (state `S`, `SCENES`, `build`, `compose`, `invGeo`, `invComp`, `setFocal`, …) for tests. Run them from the repo root and look at the screenshots in `shots/` (git-ignored). `tools/landing.py` checks the landing page (see Landing page). `tools/explain.py` exercises the shutter and Explain panel. `tools/_pw.py` holds paths and browser launch (set `PHOTO_SIM_CHROMIUM` for a custom browser, `PHOTO_SIM_SHOTS` for the output folder). To prove a change broke nothing: `tools/check.sh save <dir>` on the untouched code, edit, `tools/check.sh compare <dir>` (about 4 minutes; prints ALL CHECKS PASSED or CHECKS FAILED). It runs: `tools/reach.py` (every `js/` file is reachable from `js/init.js`: a module nothing imports never runs, its listeners are silently dead), `tools/listeners.py` (the page registers exactly the listeners in `tools/listeners.expected.json`; regenerate with `--out` when you add one on purpose), `tools/behaviour.py` (every control driven with real mouse and keyboard input must change what it should; also `--root DIR --page NAME` to run it on an older checkout), canvas hashes, computed styles of every element, screenshots, and the explain, feedback and landing scripts. Pixel and style checks never click, so they cannot catch unwired code: the behaviour and listener checks do.

## Known gaps and ideas

- Refactor follow-ups: `drawAbove` is one 330-line function; ground and path drawing is repeated in `build`, `drawTop` and `drawAbove`; `rt` could be grouped; the landing page still has its own renderer copy (owner: leave for now); a few strings are outside `I`.
- Scene lighting: `SUN` (light direction in camera space, set in `build()`), `shadeF`/`sph` shade the drawers; cast shadows come from `shadowCasters`/`shadowPolys` and are drawn in the photo, the map and the 3D views (`paintShadows`). Light height and softness are per condition (`elev`, `soft`); `dim` darkens a look (park dusk and night). The park path is curved (`pathX`) in all three views. Park colours and layout follow Unsplash reference photos (viewed, not stored). Street buildings have shop fronts, framed windows, balconies and cast shadows (`buildingShadow` in `js/render/shadows.js`). Open: the park dusk sky is the orange street gradient; no rim light on the subject; dapples only in the photo.
- Scenes were rebuilt from descriptions and from nine Unsplash reference photos viewed in a browser; the owner may supply better references. Procedural drawing only, no photos are bundled.
- Free 3D rotation of the stage is parked (idea "Free 3D orbit"). The three fixed views are the decision for now.
- The Explain panel (prototype v6) is a first draft: sentences in `I` (keys `s*`, `r*`, `hl*`) are not yet reviewed; formula on tap, fix-it button and change history are parked ideas in `docs/wireframe/explain.html`.
- Left out on purpose: Choose camera modal (the camera chip only shows a "later" note), Photo mode, menu, Level chip. Several chips show a "later" toast.
- Levels: `S.level` (always `'beginner'` for now, the Level chip is a placeholder) sets `data-level` on the page; CSS hides controls per level. At Beginner the white balance slider is hidden and WB follows the scene's light colour.
- Full-frame sensor and 24–200 mm lens only.
- Not yet tested with real users; this is what the repository publication is for. Collect feedback with `docs/TESTING.md`.

## Conventions

- A new file in `js/` must be imported from `js/init.js` (directly or through another module) or it never runs; `tools/reach.py` fails otherwise.
- Plain JavaScript in ES modules, no frameworks, no build step. Keep files small (aim for under about 400 lines). A value that two modules must write goes on `rt` in `js/runtime.js`.
- UI text goes through the `I` dictionary in both languages.
- Touch first: every control must work by touch, mouse and keyboard where it makes sense.
- Commit messages: short imperative summary. Add the screenshot and a log entry in the same commit as the change.
- Do not commit secrets or downloaded photos; Unsplash photos are viewed for reference only and are not stored in the repo.
