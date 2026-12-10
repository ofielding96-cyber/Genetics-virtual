# Testing

Everything below was run in the build environment: Linux, Node 22.23, and headless Chromium through Playwright, with WebGL provided by **SwiftShader** (software rendering). **No real-device, real-GPU, screen-reader or classroom testing was possible**, so the app has not been tested with a real screen reader or on a real device (see [LIMITATIONS.md](LIMITATIONS.md)).

## How to run

Unit tests:

```bash
node --test tests/*.test.mjs
```

Browser scripts need a local server on port 8123. Start it from the repository root and leave it running:

```bash
npx http-server -p 8123 -s .
```

Then run the browser scripts (`tests/lab-shots.mjs <dir>` captures the investigation graphs). They need Playwright with Chromium installed.

```bash
node tests/app.mjs
```

```bash
node tests/modes.mjs
```

```bash
node tests/a11y.mjs
```

```bash
node tests/perf.mjs
```

```bash
node tests/stops-shots.mjs docs/screenshots c6-punnett c3-crossing
```

Camera scripts (V1.2). Each takes the viewport size; `camera-flow.mjs` also takes `--panel-closed` and `--video`.

```bash
node tests/camera-audit.mjs 1366 768 docs/camera/audit-1366x768.json
```

```bash
node tests/camera-flow.mjs /tmp/flow 1366 768
```

```bash
node tests/camera-shots.mjs /tmp/shots 1366 768 http://localhost:8123
```

```bash
node tools/gen-camera-audit.mjs
```

`camera-audit.mjs` loads every stop and measures how much of the usable view the principal structure fills, whether it is clipped, and how the V1.1 static pose would have framed it. `camera-flow.mjs` captures begin, middle and end frames of every animation stage and runs the behaviour checks. `camera-shots.mjs` captures the ten before/after views from any build, so it can be pointed at an older version served on another port. `gen-camera-audit.mjs` turns the saved JSON into `docs/CAMERA_AUDIT.md`.

`tests/viewer.html?env=dna` shows a single environment on its own, which is useful for scene work. `node tools/gen-docs.mjs` regenerates the data-derived documents.

## V1.2 results (10 December 2026): camera direction

| Suite | What it checks | Result |
|---|---|---|
| `node --test tests/*.test.mjs` | Unchanged V1.0 and V1.1 unit tests | **29 pass, 0 fail** |
| `tests/camera-audit.mjs` at 1366×768, 1280×800, 1920×1080, 1024×768, 768×1024 | Every one of the 48 stops in guided mode: fill of the usable view, clipping, and the V1.1 static pose measured for comparison | **0 stops clipped at any size**; fill 57–89%; no errors. See [CAMERA_AUDIT.md](CAMERA_AUDIT.md) |
| `tests/camera-flow.mjs` at the same five sizes (1280×800 with the side panel closed) | Beginning, middle and end frames of every stage of meiosis (9), mitosis (5), protein synthesis (8), genetic engineering (7), adult cell cloning (5) and the organisation journey (6), plus behaviour checks | **All checks pass at every size; no errors.** Once the camera has settled, nothing is clipped. The one exception is the middle frame of journey step 2 at 1920×1080, taken while that 1.5 s move was still under way. |
| Behaviour checks (inside `camera-flow.mjs`) | A drag during a camera move cancels it and suspends auto follow. A stage change while suspended does not move the camera. Auto follow resumes on the current stage. Scrubbing keeps the camera on the stage shown. Inspect centres the specimen. A hard zoom never enters the specimen. Panning is bounded. Focus, Overview, Full specimen and Reset frame correctly. Selecting a structure centres it. All DNA, chromosome and protein presets frame without clipping. In each of the four explorable environments, W moves forward, movement stays inside the boundary, Return to start works, movement keys do not trigger app shortcuts, and leaving Explore restores the guided camera. With auto follow off, the camera stays still while the animation plays. | **All pass** |
| `tests/camera-shots.mjs` | The 10 before/after views from V1.1 and V1.2, at 1366×768 and 768×1024 | Captured with **no errors** and inspected; see VISUAL_ACCEPTANCE.md |
| Video (`camera-flow.mjs --video`) | Meiosis and protein synthesis at 1366×768 | [camera/videos/meiosis-and-protein-1366x768.webm](camera/videos/meiosis-and-protein-1366x768.webm) (85 s) |
| `tests/labels.mjs 1366 768` | The V1.1 label rules on all 181 stop views, now with the camera director framing them | **All label rules pass, no errors** |
| `tests/app.mjs`, `tests/modes.mjs`, `tests/a11y.mjs` | Regression: all stops, labs, investigations, challenges, missions, URL modes, shortcuts, tab order, unlabelled controls, mobile overflow | **No errors**; 0 unlabelled form controls (including the camera toolbar selects); 0 px mobile overflow |

Rendering was SwiftShader at about 11 frames per second, so the camera tweens and the damping glide were slower than on a real GPU. The checks wait for the camera to settle rather than for a fixed time. Real-device testing, including touch controls on a tablet, is still outstanding (see LIMITATIONS.md).

## V1.1 results (10 December 2026)

| Suite | What it checks | Result |
|---|---|---|
| `node --test tests/*.test.mjs` | The V1.0 genetics and data tests, plus `tests/v11.test.mjs`. The new file checks dAMP composition, bond lengths and clashes; that every stop's label keys exist in its scene; that no GCSE stop text, hotspot or question needs one of 30 advanced terms; that Advanced Exploration questions are never in a challenge; pathway visibility; the four protein stages; and the corrected DNA-length statement. | **29 pass, 0 fail** |
| `node tests/labels.mjs [W H]` | Label regression on 181 stop views: Foundation, Higher and Advanced Exploration, plus Higher in All-labels mode | **All label rules pass, no errors** (1366×768) |
| `node tests/v11-shots.mjs <dir> [W H]` | The 14 acceptance views (organisation, nucleus, DNA ×3, nucleotide ×2, protein ×4, meiosis, inheritance, genetic engineering) | Captured at 1366×768, 1280×800, 1536×864 and 1920×1080 with **no errors**. Inspected; see VISUAL_ACCEPTANCE.md |

**Pathway checks.** `tests/v11-shots.mjs` and `tests/labels.mjs` both show that changing the pathway changes what is shown. On `c2-helix`, Foundation shows the GCSE labels only, while Advanced Exploration adds ends, grooves, scale bars and the Advanced paragraph. The meiosis and genetic-engineering steppers switch between GCSE and technical wording. `challengeFor()` excludes tier-A questions on every pathway, and `questionTierOk()` hides them outside Advanced Exploration.

**Preserved.** Simulations, investigations, missions, accessibility settings and saved progress are unchanged. The storage keys are the same, and the old `labels: true/false` setting migrates to `labelMode`.

## V1.0 results (9 December 2026)

| Suite | What it checks | Result |
|---|---|---|
| `tests/genetics.test.mjs` (17 tests) | Base pairing; Chargaff's rule; genetic code (64 codons, 3 stops); transcription; the model gene's protein; mutation classes; frameshift only downstream; Punnett squares for every standard cross; XX × XY 1 : 1; random offspring use the same model and are not forced to the ratio; pedigree inference; replication; meiosis I and II; crossing over between non-sisters only; fertilisation and mitosis; selective breeding (mean up, diversity down faster with fewer parents); ratios, fractions, histogram | **17 pass, 0 fail** |
| `tests/data.test.mjs` (5 tests) | Unique stop, hotspot and question ids; every misconception link (to stops, hotspots, questions and labs) resolves; every stop and question misconception id exists; every stop term has a glossary entry; missions point at real stops; each checkpoint has ≥ 5 non-HT challenge questions; nothing is labelled as a required practical | **5 pass, 0 fail** |
| `tests/app.mjs` | Visits all 48 stops in the full advanced route and checks every hotspot has a 3D anchor. Opens all 41 labs and panels. Runs the Experiment stage of all 6 investigations and checks the results table fills. Opens the 9 checkpoint challenges. Collects console errors and warnings. | All stops and labs open; every hotspot is anchored; all 6 investigations recorded readings. **No errors.** The only warnings came from SwiftShader ("GPU stall due to ReadPixels") and Three.js ("KHR_parallel_shader_compile not supported"), both caused by the software renderer. |
| `tests/modes.mjs` | Start screen; all 14 missions; `investigation=mutation`, `investigation=breeding`; `nogl=1` fallback; `quality=low`; `pathway=ks3`; `lab=exam`; `practical=invSample` | All open the right stop or panel, with **no errors** |
| `tests/a11y.mjs` | N/P shortcuts; M opens the route map; Esc closes it; H focuses the hotspot list and Enter opens the inspector; tab order; unlabelled form controls; settings classes; mobile overflow on an iPhone 13 viewport | Shortcuts work; tab order is logical (panel, then stop navigation, then 3D view controls); **0 unlabelled controls**; reduce-motion, high-contrast, large-text and dyslexia classes apply; **0 px** horizontal overflow on mobile; **no errors** |
| Progress and badges (scripted check) | Intro shows and Skip works; a correct checkpoint 1 challenge awards the badge; storage keys | Pass. Keys are `geneticExpedition.progress` and `geneticExpedition.settings` |
| `tests/perf.mjs` | Draw calls, triangles and geometries per environment, high and low quality | See [PERFORMANCE.md](PERFORMANCE.md) |
| Screenshots | 48 stops plus labs captured and reviewed; 22 kept in `docs/screenshots/` (investigation graphs via a script that varies each independent variable) | See [VISUAL_ACCEPTANCE.md](VISUAL_ACCEPTANCE.md) |

## Bugs found by testing and fixed

- A stray line in `assessment.js` stopped the app from loading. It was found by the first `app.mjs` run.
- A duplicate question id (`q-carrier`) was renamed to `q-carrier-mol`.
- The DNA composition readout used the wrong field (`percent` instead of `pct`).
- The parents readout in the garden used the Punnett square object instead of its cells.
- The meiosis button label did not match the stop text. It now reads "New random arrangement".
- The opening line of the intro overstated that *every* cell holds the genome. It now says *almost* every cell.
- In the cloning stop, the "Adult cell cloning" title and step label sat above the camera's view. The camera was pulled back.
- In pedigree family A, the parents were labelled "Grandfather" and "Grandmother". They are now "Father" and "Mother".
- In Investigation 1, the 12 bar labels on the graph overlapped. They now use short labels with a key.

## Not tested

- Real GPUs, tablets and Chromebooks: frame rates are unknown.
- Screen readers (NVDA, JAWS, VoiceOver). ARIA roles and labels were checked by script only.
- Safari and Firefox. Only Chromium was available. The code uses standard ES modules and WebGL 2 (required by Three.js r170), but this is unverified.
- Read-aloud voice output: the Web Speech API is not available headlessly.
- Printing the field journal and its text/JSON export.
- Use with students.
