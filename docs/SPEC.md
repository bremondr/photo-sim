# Photo Simulator – Spec & Feature Sheet

2026-11-28 · Ondřej Brém

A touch-first web app where learners change camera, lens and light settings and watch a physically grounded image respond, so they build intuition for exposure, depth of field, focal length, white balance and light.

## Goals and decisions

| Topic | Decision |
|---|---|
| Audience | Mixed levels: beginner, enthusiast, student; content tagged by level |
| Topics in v1 | Exposure, depth of field and focal length, white balance and color, light and composition |
| Image engine | Two switchable modes: Photo (real photos with depth maps) and 3D (synthetic scene) |
| Learning formats | Free sandbox, guided lessons, challenges |
| Platform | Responsive web, touch-first (iPad and desktop browser), delivered as an artifact |
| Camera realism | Visually simplified body, real physics underneath; sensor size and lens type configurable |
| Languages | English and Czech, all strings externalised |
| Progress | Saved locally in the browser only, no accounts |
| Signature ideas in v1 | Light as a fourth exposure variable (balance-scale view); live histogram and light meter |
| Parked for later | Predict-then-reveal quizzes; myth-buster cards |

Success means a learner can answer "what happens if I change X?" correctly after a short session, and can reach a target look in the challenges without trial and error.

## Research: what exists and where it falls short

Existing simulators cover the exposure triangle well but treat light as fixed and stop short of focal length, white balance and composition as one system. That is the opening for this app.

| Tool | What it does | Gap for us |
|---|---|---|
| CameraSim (iPad, iPhone) | One designed scene; exposure triangle, lighting, focal length, parallax, camera shake, subject motion blur, priority modes; aimed at newbies and instructors | Single scene, native app, no sensor-size model, no light or color lessons beyond exposure |
| Exposure Contraption | Shows exposure as a physical scale that balances light, so scene brightness enters the equation | Exposure only; good idea to borrow as the "light as 4th variable" view |
| Interactive Exposure Tool (Tony Catalano) | Web tool for shutter, aperture, ISO with depth-of-field change and priority modes | Single scene; limited feedback beyond the image |
| Virtual DSLR Simulator | Learn section plus shooting modes (shutter priority, aperture priority, manual) | Lesson text separate from the sandbox |
| Stanford CS178 DoF applet | Ray diagram of circle of confusion, depth of focus and depth of field | Optics diagram only, no photo result |

### Teaching pitfalls to design around

- **The exposure triangle is incomplete.** Critics note it ignores scene light and implies a geometric "balance" that does not exist (Amateur Photographer, Fstoppers). Our answer: scene brightness is a fourth, visible input, and a meter shows the result of all four.
- **Depth of field myths.** The 1/3 in front, 2/3 behind rule is wrong; the split approaches 1:1 as you focus closer, open up or use longer lenses (PhotographyLife). Compute near and far limits from the formulas rather than hard-coding a ratio.
- **Focal length versus perspective.** Perspective depends on camera position, not focal length; zooming from one spot only crops (RedShark). The sim must let the learner move the camera and zoom independently so this becomes visible.
- **Light has three teachable properties:** intensity, quality (size of source relative to subject) and direction (Lensrentals, ASC).
- **Typical curriculum order** in beginner courses: camera parts, exposure, focus and lenses, composition, light, then special topics like low light and long exposure (OLLI syllabus, LinkedIn Learning path). Lesson order below follows it.

Note: sources above were read from search results, not fetched in full; formulas in the next section are standard optics.

## Camera and physics model

One shared model (a plain JavaScript module, no UI) drives both image modes, the meter, the histogram and the lesson checks, so what the learner reads always matches what they see.

### Inputs

| Group | Parameter | Range and steps |
|---|---|---|
| Camera | Sensor preset | Medium format, full frame, APS-C, Micro Four Thirds, 1-inch, phone (see below) |
| Lens | Lens preset | Wide zoom, 35 mm prime, 50 mm prime, 85 mm portrait, 70-200 zoom, 100-400 tele, macro |
| Exposure | Aperture N | Limited by lens; 1/3-stop steps, f/1.2 to f/32 |
| Exposure | Shutter t | 30 s to 1/8000 s, 1/3-stop steps |
| Exposure | ISO | 100 to 25600, 1/3-stop steps |
| Exposure | Mode | Manual, aperture priority, shutter priority, program |
| Focus | Focus distance s | Min focus of lens to infinity |
| Framing | Focal length f, camera position | Zoom range of lens; camera moves along the view axis |
| Light | Scene brightness | EV100 from -2 (night) to 16 (bright sun) |
| Light | Source size, distance, direction | Sliders per scene (soft versus hard light) |
| Color | Illuminant and white balance | 2500 K to 10000 K, tint |

### Core formulas

Exposure value of the camera settings, referenced to ISO 100:

Over- or underexposure in stops, compared with the scene brightness (positive means too bright):

Circle of confusion limit and hyperfocal distance (c = sensor diagonal / 1500):

Near and far limits of acceptable sharpness for focus distance s (far is infinite when s is at least H):

Blur disc on the sensor for a point at distance d when focused at s. This drives the per-pixel blur in both image modes:

Field of view and crop factor:

### Secondary effects

- **Motion blur:** blur length on the sensor = image-plane speed of the subject times t. Subject speed is set per scene object.
- **Camera shake:** handheld angular shake gives blur of about f times tan(shake angle times t). Shake amplitude is a setting (tripod = 0); the default makes 1/(equivalent focal length) the borderline speed.
- **Noise:** signal collected scales with scene light, t, sensor area and 1/N². Shot noise grows as the square root of the signal; ISO amplifies after capture, so a dark scene at high ISO is noisy while a bright scene at high ISO is just overexposed. Small sensors collect less light, so they look noisier at the same settings.
- **Diffraction (stretch goal):** Airy disc about 2.44 times wavelength times N, so very small apertures soften the image, more on small sensors.
- **Clipping:** highlights above 0 stops clip to white, shadows more than about 6 stops below mid-grey crush to black; dynamic range shown per sensor.
- **White balance:** illuminant temperature converted to RGB channel gains; camera WB setting applies the inverse gains, so a mismatch shows as an orange or blue cast.
- **Light:** intensity falls with the square of source distance; softness comes from the angle the source covers as seen from the subject, 2 arctan(source size / (2 times distance)).

### Sensor presets

Sizes are nominal; the sim uses them for crop factor, circle of confusion and light collection.

| Preset | Size (mm) | Crop factor | Notes |
|---|---|---|---|
| Medium format | 44 x 33 | 0.79 | Shallowest DoF per field of view |
| Full frame | 36 x 24 | 1.0 | Reference |
| APS-C | 23.5 x 15.6 | 1.5 |  |
| Micro Four Thirds | 17.3 x 13 | 2.0 |  |
| 1-inch | 13.2 x 8.8 | 2.7 |  |
| Phone main camera | about 9.8 x 7.4 | about 3.5 | Approximate; deep DoF, more noise |

Switching sensor offers a toggle: keep the same focal length (field of view changes) or keep the same field of view (focal length scales by the crop factor). The second makes the depth-of-field difference between formats visible.

## Scene and rendering

Both image modes produce the same two buffers, a sharp colour image and a depth map in metres, and one shared post-process pipeline turns them into the final photo. The modes differ only in where the buffers come from.

### Image sources

| Mode | Source of colour and depth | Strength | Limit |
|---|---|---|---|
| Photo | Real photographs, deep-focus, each with a depth map and a mask of moving objects | Realism and emotional appeal | Depth maps are approximate, so blur edges can halo; camera position can only shift slightly |
| 3D | Synthetic scene rendered in the browser with true geometry | Exact depth, free camera movement, true perspective change | Less photographic look |

Each scene ships with metadata: scene brightness in EV, object distances, which objects move and how fast, the light source (size, direction, colour temperature) and the intended lesson tags.

### Effect pipeline (per frame)

- Convert scene brightness and camera settings to relative exposure in stops, then apply the exposure to linear light.
- Compute per-pixel blur radius from depth with the blur-disc formula; apply a variable-radius gather blur with the aperture shape (round, optional hexagon), foreground and background handled separately so a blurred foreground overlaps sharp subjects.
- Apply motion blur along each moving object's screen-space direction, and a global shake blur from the shake setting.
- Add sensor noise based on collected light and ISO, with a coarser, more colourful pattern for small sensors.
- Apply white balance mismatch as RGB gains.
- Tone-map and clip; highlights above the range go to white, deep shadows go to black.
- Update histogram, meter and overlays from the same linear data.

### Performance and technical constraints

- Single self-contained page, no network access at run time; assets embedded or generated.
- Render on the GPU (WebGL2 shaders); target 30 frames per second on a recent iPad, with a half-resolution preview while a dial is being dragged and full resolution on release.
- Photo assets must be small (about 1600 px long edge) and licensed for reuse; the prototype can start with two or three scenes.
- The physics module is pure functions and unit-testable without the renderer.

### Open questions

- Where do the real photos and their depth maps come from? Options: your own wildlife or landscape shots with depth estimated offline, or free-licence stock; the 3D mode needs none of this and can ship first.

## Feature sheet

Priority: P0 is in the first prototype, P1 follows right after, P2 is later. Level: B beginner, E enthusiast, A advanced.

### Core (always on)

| ID | Feature | What the learner sees | Level | Pri |
|---|---|---|---|---|
| C1 | Camera dials | Aperture, shutter, ISO dials with 1/3-stop clicks; tap a value to type or pick | B | P0 |
| C2 | Mode switch | Manual, A, S, P; in auto modes the camera chooses the missing value and shows it | B | P0 |
| C3 | Sensor and lens pickers | Presets from the physics section; lens limits the dials | E | P0 |
| C4 | Live photo | Image updates as dials move | B | P0 |
| C5 | Meter and histogram | Exposure needle in stops, live luminance histogram with clipping flags | B | P0 |
| C6 | Scene picker | Switch between scenes and between Photo and 3D mode | B | P0 |
| C7 | Explain panel | Plain-language line saying what just changed and why, with the formula behind it on tap | B | P0 |
| C8 | Lock exposure | Hold exposure constant while changing one dial, showing the automatic compensation by the others | B | P1 |

### Exposure and light as a fourth variable

| ID | Feature | What the learner sees | Level | Pri |
|---|---|---|---|---|
| E1 | Balance-scale view | A scale with scene light on one side and aperture, time and ISO on the other; tipping shows over- or underexposure | B | P0 |
| E2 | Scene brightness slider | Sun, shade, overcast, indoor, night; EV shown | B | P0 |
| E3 | Motion strip | Subject moving through the frame; blur length changes with shutter | B | P0 |
| E4 | Shake meter | Handheld versus tripod; shows safe shutter speed for the focal length | E | P1 |
| E5 | Noise inspector | Zoom to 100 percent crop to see noise at the current ISO and sensor | E | P1 |
| E6 | Equal-exposure paths | Shows other aperture, shutter and ISO combinations giving the same brightness and what each costs | E | P1 |
| E7 | Long exposure | Slow shutter on water or lights with tripod | A | P2 |

### Depth of field and focal length

| ID | Feature | What the learner sees | Level | Pri |
|---|---|---|---|---|
| D1 | Tap to focus | Tap the image to set focus distance; focus plane shown as an overlay | B | P0 |
| D2 | DoF bar | Strip showing near limit, focus point and far limit in metres along the scene | E | P0 |
| D3 | Top-down view | Small bird's-eye diagram of camera, subjects, field of view and focus zone | E | P0 |
| D4 | Focal length slider | Zoom with the camera fixed, then move the camera instead; compare perspective | E | P0 |
| D5 | Same-framing mode | Keep subject size constant by moving the camera while changing focal length | E | P1 |
| D6 | Sensor comparison | Same field of view and aperture across sensor presets | E | P1 |
| D7 | Hyperfocal helper | Set focus for maximum sharpness in landscape scenes | A | P1 |
| D8 | Bokeh shape | Round or polygon aperture, highlights as discs | A | P2 |

### White balance and colour

| ID | Feature | What the learner sees | Level | Pri |
|---|---|---|---|---|
| W1 | Illuminant slider | Scene light from candle to blue shade in kelvin | B | P0 |
| W2 | Camera WB control | Presets, kelvin and tint; mismatch shows as a cast | B | P0 |
| W3 | Grey-card picker | Tap a neutral object to correct the cast | E | P1 |
| W4 | Mixed light | Two sources of different colour in one scene | A | P2 |

### Light and composition

| ID | Feature | What the learner sees | Level | Pri |
|---|---|---|---|---|
| L1 | Light direction | Move the light around the subject: front, side, back, top | B | P0 |
| L2 | Hard versus soft | Source size and distance sliders change shadow edges | B | P0 |
| L3 | Inverse-square demo | Move the light closer or farther and watch brightness fall | E | P1 |
| L4 | Composition guides | Thirds, centre, leading lines, golden ratio overlays on the viewfinder | B | P1 |
| L5 | Subject placement | Drag the camera and subject; see the framing change | B | P1 |
| L6 | Metering modes | Spot, centre, matrix; shows how the meter reads a backlit scene | E | P2 |

## Learning design

Three ways in, one shared engine: the sandbox for free play, lessons that constrain the sandbox and add narration, and challenges that score the learner against a target.

### Modes

| Mode | How it works | Purpose |
|---|---|---|
| Sandbox | Full camera, every control unlocked for the chosen level; explain panel on request | Exploration, instructors demonstrating live |
| Lessons | 4 to 6 short steps each; a step locks all but the relevant controls and asks the learner to do something ("close the aperture until the background is sharp"); the step completes when the model confirms it | Concept building |
| Challenges | A target look is shown; learner matches it within tolerance, or fixes a bad exposure, or meets a constraint ("freeze the cyclist at ISO 400 or lower"); stars for fewer attempts and efficient settings | Applying the concept |

Step completion and challenge scoring read the physics module (for example blur length below a threshold, DoF limits covering the subject, histogram not clipped), never pixel comparison, so results are stable and explainable.

### Levels

| Level | Controls shown | Language |
|---|---|---|
| Beginner | Aperture, shutter, ISO, scene brightness, focus tap; stops as words (brighter, darker) | Everyday terms, glossary on tap |
| Enthusiast | Adds sensor and lens, focal length, white balance, DoF bar, top-down view | Stops, f-numbers, kelvin |
| Advanced | Adds hyperfocal, diffraction, noise inspector, formulas | Formulas and units |

The learner picks a level at start and can switch any time; lessons and challenges carry level tags.

### Lesson and challenge list

Order follows typical beginner curricula: exposure first, then focus and lenses, then colour and light.

| # | Lesson | Key idea | Linked features | Pri |
|---|---|---|---|---|
| 1 | Letting light in | Aperture changes brightness in stops | C1, E1, E2 | P0 |
| 2 | Time and motion | Shutter freezes or blurs movement | E3, C5 | P0 |
| 3 | Sensitivity and noise | ISO brightens at a quality cost | C1, E5 | P0 |
| 4 | Balancing light | Four variables, one result; equal-exposure paths | E1, E6, C8 | P0 |
| 5 | Background blur | What controls depth of field | D1, D2, D3 | P0 |
| 6 | Focal length and perspective | Zoom crops, moving changes perspective | D4, D5 | P0 |
| 7 | Sensor size | Same shot, different formats | D6, C3 | P1 |
| 8 | Colour of light | White balance and casts | W1, W2, W3 | P0 |
| 9 | Direction and softness | Shaping light with position and size | L1, L2, L3 | P0 |
| 10 | Framing | Guides and placement | L4, L5 | P1 |

Challenges for the prototype (P0): rescue an underexposed indoor photo; freeze a moving subject; shoot a portrait with a blurred background; keep a landscape sharp front to back; neutralise an orange cast; make a hard-lit subject soft.

### Progress and feedback

- Progress per lesson and challenge saved in the browser (local storage, with in-memory fallback); a reset button clears it.
- Challenge feedback names the cause ("too much shake: shutter is slower than 1/focal length") rather than only pass or fail.
- Predict-then-reveal quizzes are parked, but lesson steps should be written so a prediction prompt can be added later.

## UI and interaction

The viewfinder is the hero; controls sit within thumb reach and everything works by touch, with mouse and keyboard as a bonus.

| Area | Landscape (iPad, desktop) | Portrait (phone, narrow) |
|---|---|---|
| Viewfinder | Left two-thirds, with focus overlay, guides and clipping warnings | Top half |
| Camera body | Right column: simplified body with three dials and a mode switch, lens and sensor chips | Bottom sheet, dials in a row |
| Readouts | Under the viewfinder: EV, stops over or under, DoF limits, shutter safety | Collapsible strip |
| Meter and histogram | Overlay in a viewfinder corner, expandable | Same, tap to expand |
| Light and scene panel | Tab beside the camera body: brightness, light direction and size, white balance | Second tab of the bottom sheet |
| Top-down view | Small inset, toggle on or off | Full-screen toggle |
| Lessons and challenges | Drawer from the left with progress | Full-screen page |

### Interaction rules

- Dials are drag or swipe wheels with haptic-style tick animation and 1/3-stop snapping; tap a value to type or pick it from a list.
- Minimum touch target 44 px; no hover-only functions.
- Tap the viewfinder to set focus; two-finger pinch changes focal length within the lens range; drag in the top-down view moves the camera or subject.
- Every changed value gets a brief highlight, and the explain panel names what changed in one sentence.
- Before or after compare: hold a button to see the image at the previous settings.
- Light and dark theme follow the system; high-contrast for clipping warnings; all colour-coded info also carries a text or icon cue.

### Language

All text lives in one strings table keyed by ID, with English and Czech filled in; units (m, ft) switchable. Photography terms get a short glossary entry in both languages.

## Prototype scope and acceptance

The first artifact prototype is everything marked P0 in the feature sheet, built 3D-mode first so it needs no photo assets, with Photo mode added once scenes and depth maps exist.

### In the first prototype

- Physics module with unit-tested formulas (EV, DoF limits, blur disc, noise, shake, white balance gains).
- Shared WebGL2 pipeline: exposure, depth-based blur, motion blur, noise, white balance, clipping.
- Two 3D scenes: a street or park with a moving cyclist, near and far subjects (covers exposure, motion, DoF, focal length); a still-life or portrait setup with a movable light (covers light and white balance).
- Features C1 to C7, E1 to E3, D1 to D4, W1 and W2, L1 and L2.
- Lessons 1 to 6, 8 and 9 in Beginner and Enthusiast levels; six challenges.
- English and Czech strings, local progress, touch-first responsive layout.

### Later (P1 and P2)

Photo mode with real scenes, sensor comparison, same-framing, hyperfocal helper, grey-card picker, composition guides, metering modes, bokeh shapes, long exposure, mixed light, Advanced level lessons. Parked ideas: predict-then-reveal quizzes, myth-buster cards, teacher view with shared class results (needs a database).

### Acceptance criteria

| # | Check | Pass when |
|---|---|---|
| 1 | Exposure maths | Sunny-16 settings (f/16, 1/100 s, ISO 100) at EV 15 show a neutral histogram, within about 0.5 stop |
| 2 | Stop behaviour | Opening aperture one full stop or doubling shutter time or doubling ISO each brightens by one stop |
| 3 | DoF | Near and far limits match the formulas; doubling distance or closing two stops widens the zone; the near-to-far split is not fixed at 1:2 |
| 4 | Perspective | Zooming from a fixed position leaves object overlap unchanged; moving the camera changes it |
| 5 | Sensor | With same field of view and aperture, smaller sensors show deeper DoF and more noise |
| 6 | Motion | Subject blur length scales linearly with shutter time |
| 7 | White balance | Mismatching camera and light by 2000 K or more shows a visible cast, correcting it removes it |
| 8 | Performance | Dial drags stay smooth on a recent iPad (about 30 frames per second preview) |
| 9 | Touch | All controls reachable and operable by touch in both orientations |
| 10 | Language | Every visible string exists in English and Czech; switching needs no reload |
| 11 | Progress | Completed lessons and challenge stars survive a page reload (or degrade gracefully if storage is blocked) |

### Open questions

- Photo mode assets: own photos with depth maps, or stock images? Decides when Photo mode lands.
- Should challenges allow a free-text hint system, or stay with the cause-naming feedback only?
- Unit default: metres or feet in the Czech and English versions (assumed metres for both).

## Sources

Read from search results on 2026-11-28; pages were not fetched in full.

- CameraSim and Exposure Contraption
- Interactive Exposure Tool, PetaPixel
- 9 online camera simulators, Adorama and Virtual DSLR Simulator, MakeUseOf
- The exposure triangle issue, Amateur Photographer and Why exposure isn't a setting, Fstoppers
- Depth of field myths, PhotographyLife and Five myths about lenses, RedShark
- Depth of field maths, B&H, Stanford CS178 applet, Wikipedia: depth of field
- Light quality 101, ASC, Three principles of lighting, Lensrentals, Qualities of light, Envato Tuts+
- Course outlines: OLLI Basic Photography, LinkedIn Learning path
- Depth-of-field shader with bokeh, three.js example and Accurate DoF simulation in real time
