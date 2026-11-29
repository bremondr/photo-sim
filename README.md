# Photo Sim

A touch-first web app that teaches photography parameters. The learner changes aperture, shutter speed, ISO, focal length, white balance and light, and watches a physically grounded image respond: exposure, depth of field, motion blur, noise.

This repository holds the **Sandbox prototype**: plain HTML, CSS and JavaScript (ES modules) with no build step and no network use at runtime.

- Live demo (after enabling GitHub Pages, see below): `https://bremondr.github.io/photo-sim/`
- Author: Ondřej Brém (teacher at a Czech university, Prague)
- Status: prototype for first user tests. Only the Sandbox exists; Lesson, Challenge and Phone layouts are in the wireframe only.

## Try it

The entry page is the landing page, `index.html`; its buttons lead into the Sandbox, `app.html`. The app needs a web server, because the code is split into ES modules (a browser blocks them when a page is opened from disk). In this folder run `python3 -m http.server` and open `http://localhost:8000/` (the landing page; the Sandbox is `app.html`) in Chrome, Edge, Safari or Firefox. GitHub Pages works as it is.

What to try:

1. Drag the **aperture / shutter / ISO strips** sideways (or tap left or right of the centre value, scroll, or use the arrow keys).
2. Drag the **zoom ring**; the camera in the scene changes its lens.
3. Tap the **picture on the camera screen** to focus.
4. Press the red **shutter button** to take a shot. The **Explain panel** under the balance scale says what changed since the previous shot; **Show on picture** marks it (blur, clipped highlights, noise, sharp zone). Changing any setting unfreezes the screen.
5. Tap the **exposure balance scale** to let the app balance the exposure.
6. Switch the **stage view** (From top, Above camera, At camera height), drag the camera, the subject and the sun.
7. Switch **scenes** (park midday, park overcast, street dusk, studio lamp, night city), **Handheld / Tripod**, **Subject moving / still**, **EN / CS**.

Feedback questions for testers are in [docs/TESTING.md](docs/TESTING.md).

## Publish it on GitHub Pages

Settings → Pages → Source: Deploy from a branch → Branch: `main`, folder `/ (root)`. The page is then served at the address above within a minute or two.

## Repository layout

| Path | What it is |
|---|---|
| `index.html` | Landing page (static, EN/CS), the entry page, leads into the Sandbox |
| `app.html` | The Sandbox page: markup only |
| `css/` | Styles (base, layout, stage, camera, panels, responsive, menu) |
| `js/` | The code as ES modules, entry point `js/init.js` (see `CLAUDE.md` for the file list) |
| `CLAUDE.md` | Handover for Claude Code: how the code works, conventions, next steps |
| `docs/SPEC.md` | Spec and feature sheet (goals, physics model, scenes, learning design, UI) |
| `docs/VERSION_LOG.md` | What changed in each prototype version, with screenshots |
| `docs/wireframe/` | Interactive wireframe (open `index.html`), its data and generator script |
| `docs/screenshots/` | Screenshots referenced by the version log |
| `tools/` | Playwright scripts that screenshot and exercise the prototype |

## Run the screenshot tools (optional)

```powershell
pip install playwright
playwright install chromium
python tools/scn.py a      # LCD render of every scene -> shots/a_*.png
python tools/vtop.py       # top view of every scene
python tools/v3d.py d      # above-camera and camera-height views
python tools/explain.py    # shutter, Explain panel, marks, Czech
tools/check.sh save ref      # before a refactor: record canvas hashes, styles, screenshots
tools/check.sh compare ref   # after: prove nothing changed
```

## Original artifacts

The work was done in Claude.ai artifacts. These links belong to the author's account and may not open for others; their contents are copied into this repository.

- Prototype: https://claude.ai/artifact/14o3pBTYRayPZWXBj8CEb4
- Version log: https://claude.ai/artifact/CGnxefyoVGeHQ6FCVfbwpb
- Wireframe: https://claude.ai/artifact/8bw3miWdjYWwW3hxjnrDbs
- Spec: https://claude.ai/artifact/7s6DT9CdwHjzK2riGKzwJ8
