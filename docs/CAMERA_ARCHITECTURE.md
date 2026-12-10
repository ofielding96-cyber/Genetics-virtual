# Camera architecture (reusable across Biology Expeditions)

The camera is directed by `js/core/director.js` (`CameraDirector`). It extends the existing engine: the director
**decides which pose to fly to, and when**, and it moves the camera only through the engine's own camera, its
OrbitControls and `engine.flyTo`. It is not a second camera system. Any expedition with the same engine can use it.
It needs one optional `env.camera` block per environment and the toolbar markup.

## Layers

| Layer | File | Responsibility |
|---|---|---|
| Engine | `js/core/engine.js` | Renderer, camera and OrbitControls, plus the `flyTo` tween (ease-in-out, an instant cut in reduced motion). New in this update: `cancelTween()`, so manual input always wins over a camera move; a `ResizeObserver`, so collapsing the text panel re-sizes the view; and a new `flyTo` resolves the previous move's promise. |
| Director | `js/core/director.js` | The camera modes, bounds-based framing, animation timelines, inspection limits, selection, presets, stations and free exploration. |
| Environment | `js/scenes/*.js` → `env.camera` | Declares what to frame and when: specimen targets, the timeline, presets, stations and the roam area. It holds no camera code. |
| App shell | `js/main.js`, `index.html`, `css/style.css` | The toolbar, HUD insets, label focus, the scale-change banner, settings, and the `window.measure()` test helper. |

## Modes

- **Auto follow** (guided, the default). Each frame, the director reads the environment's timeline key, `env.camera.current(view, stop)`.
  - When the key changes, the director flies (1.5 s, or an instant cut in reduced motion) to a framing solved from that key's specimen bounds.
  - Keys marked `track` are re-framed every 0.2 s. The director approaches the new framing with exponential smoothing, and only when the specimen has moved more than 12% of its size or the distance has changed by more than 12%. The camera never jumps from particle to particle.
  - The key is computed from the environment's state. Pause, restart, playback speed and scrubbing therefore all stay in step with the camera.
- **Inspect.** Entered with the Inspect button, by clicking a named structure, or automatically on any manual input (drag, wheel, pinch, arrow or ± keys). Manual input during a move cancels it at once, and auto follow is announced as paused.
  - The centre of rotation is the specimen centre, or the selected structure.
  - Zoom limits come from the specimen size.
  - Pan is clamped to the specimen's expanded box.
  - The camera is kept out of a `solid` specimen's box, so it never passes through it. Hollow, cut-away structures are marked `solid: false`.
- **Explore** (free). Available only where `env.camera.roam` exists: the outdoor and gallery environments designed for spatial movement.
  - W A S D or the arrow keys move the camera within the `bounds` rectangle at eye height `y`, and dragging looks around.
  - On-screen buttons give touch movement.
  - Return to start is always available, and the station selector is an equivalent that needs no movement.
  - Movement keys are captured, so they never trigger app shortcuts.

## Bounds-based framing (`CameraDirector.solve`)

1. **Specimen bounds.**
   - The director unions the world-space bounds of every visible mesh, line and points object in the target. An object only counts if its whole parent chain is visible.
   - Sprites (labels), backdrops and objects flagged `userData.noFrame` are skipped. Hidden objects, distant stations and unrelated geometry are excluded by construction.
   - A target may instead give an explicit `box`. This is used for stable stage layouts, and for a spinning helix whose bounds do not change.
2. **Direction.** The direction is taken from the stop's hand-composed view, or from the preset or spec (`dir`). The composition designers chose is kept, and only the distance and centre are solved.
3. **Usable viewport.**
   - The view minus the HUD bands (title and scale button at the top; scale bar, labels button and key at the bottom) and the camera toolbar on the right (`hudInsets()` in main.js).
   - The text panel and the inspector inside it are outside the view, so collapsing the panel enlarges the usable view, and the framing follows.
4. **Distance.** For each box corner, and for each part's bounding sphere, the director finds the smallest distance at which it lies inside the frustum. The frustum is narrowed to `fill` (default 0.72) of the usable width and height. The sphere fit is exact for round parts; the corner fit is conservative. The director takes the tighter of the two, then clamps it to the environment's distance limits.
5. **Centre.** The target is offset so that the specimen sits in the centre of the usable rectangle, not of the whole canvas. Inspect, presets and selection centre exactly on the specimen, so the orbit is meaningful.
6. **Static views** (environments or stops without a target) are aspect-fitted. On views narrower than the composition aspect (1.45), the camera moves back so that the composed horizontal coverage is kept.

## Environment contract

```js
env.camera = {
  views:    { viewName: key },              // a stop's view → the specimen framed when the stop opens
  current:  (viewName, stop) => key | null, // timeline: the key for the current biological event
  target:   key => ({                        // what to frame for a key
    objs: () => Object3D[]   /* or */ box: () => Box3,
    dir, fill, fov, track, solid, label, duration, scale }),
  specimen: key | (viewName => key),         // "Full specimen"
  scaleOf:  key => 'cell' | 'molecule' | …,  // optional: shows the scale-change banner when the key's scale changes
  presets:  [{ id, label, target, tier: 'ht'|'adv', options, dir, fill }],
  stations: [{ label, view }],               // accessible "Go to…" list (no movement needed)
  roam:     { bounds: [x0, z0, x1, z1], y, start: viewName, speed }
};
```

Rules that kept the timelines restrained:

- Key on **stable layouts**, not moving particles. Meiosis frames each stage from that stage's cell layout. Protein translation uses a template window that moves on every four triplets, not the ribosome itself.
- While a stage is changing, frame the **union** of the old and new layouts with `track`, then settle. Cells never leave the picture.
- Make keys out of the **target state** (for example `S.target`), so the camera starts moving with the biology rather than after it.

## Labels

- Each framing sets the label manager's protected focus from the framed bounds: the specimen's half-extents along the camera axes.
- A `focusBox` hides principal labels anchored outside the framed area in Key-labels mode. Labels therefore follow the camera, the stop, the animation stage and the pathway.
- Specimen readouts (data labels) are always kept.

## Reduced motion

- With **Reduce motion** on, camera moves are instant cuts. Tracking only re-frames on large changes (more than 60% of the specimen's size or 40% of the distance), and then as a cut.
- **Camera auto follow** (in Settings) can be switched off. The camera then stays still while animations play.
- All compulsory learning stays available through the text panel, the steppers, the hotspot list and the station selector, with no spatial navigation and no animated camera movement.

## Adding the director to another expedition

1. Copy `js/core/director.js`, and apply the engine additions (`cancelTween`, `ResizeObserver`, and resolving the previous `flyTo` promise).
2. Add the toolbar markup (`#camtools`, `#cam-pad`) and the CSS block "camera toolbar (director)".
3. In the app shell, do the following:
   - create the director after the engine;
   - call `director.setEnv(env)` when an environment is built;
   - fly to `director.enterStop(stop.view, view, stop)` in `goto`;
   - call `director.manual()` from keyboard orbiting;
   - call `director.guide()` from steppers;
   - call `director.takeOver(pose)` for "Show in 3D".
4. Give each environment an `env.camera` block. With no block, an environment keeps its static, aspect-fitted views.
5. Run `tests/camera-audit.mjs` and `tests/camera-flow.mjs` at the target viewports, then `node tools/gen-camera-audit.mjs`.
