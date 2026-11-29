# Photo Sim – version log

Newest first. The original log with all screenshots lives in Claude.ai (link in the README); this is the copy for the repository. Prototype entries are for `index.html`; wireframe entries are for `docs/wireframe/`.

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
