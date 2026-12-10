# Genetic Expedition: The Code of Life

**From chromosomes to characteristics — discover how life stores, inherits and expresses genetic information.**

Expedition 9 of the *Biology Expeditions* series. It is an interactive 3D field trip through inheritance, variation and biotechnology, written for **AQA GCSE Biology 8461** (ages 14–16). It is a static web app: HTML, CSS, JavaScript and a vendored Three.js r170, with no backend, no build step and no external requests.

![Punnett square stop in the inheritance garden](docs/screenshots/c6-punnett.jpg)

## Run it

- **Online:** publish the repository with GitHub Pages (see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)).
- **Locally:** serve the folder with any static server and open `index.html`, for example `npx http-server -p 8080 .` or `python3 -m http.server 8080`. Opening the file directly (`file://`) does not work, because browsers block ES modules there.

## What is in it

| | |
|---|---|
| Checkpoints | 9, each with a badge: The genome · The double helix · Meiosis · Sexual and asexual reproduction · From gene to protein · The inheritance garden · Disorders, sex and variation · Mutation lab · Biotechnology and history |
| Stops | 48 in the full advanced route. Route sizes for foundation and advanced: express 18 / 23, core 35 / 43, full 39 / 48 |
| 3D environments | 13: genome, DNA explorer, meiosis simulator, reproduction, protein synthesis, inheritance garden, clinic, variation beds, mutation lab, breeding field, biotechnology, cloning, history gallery |
| Hotspots | 98, with 62 quick checks |
| Activities and simulators | 17 activities and 10 simulators (Punnett builder, probability, pedigree, base pairing, independent assortment, codon reader, variation chart, mutation lab, selective breeding, hub) |
| Investigations | 6, each with 11 stages from objective to feedback. Data are simulated and labelled as such. This topic has **no AQA required practical**, and none is labelled as one. |
| Assessment | 116 questions (AO1 / AO2 / AO3 ≈ 42 / 38 / 20 % of marks), 9 extended responses with levels mark schemes and self-assessment, a maths-skills set and 9 checkpoint challenges |
| Support | 69-term glossary (syllables and word roots), 29 misconceptions linked to the content, field journal (print and export), certificate |
| Pathways | KS3 bridge, Foundation, Higher (the default: all examinable content) and Advanced Exploration (optional detail beyond GCSE, never needed for marks), each in Express, Core or Full length, in guided or free mode, plus 14 missions |

Tiers are labelled throughout as **Core**, **HT** (Higher Tier only), **Supporting** and **Beyond**. Separate-Biology-only content is marked separately from tier.

### Curriculum scope

- 4.6.1 Reproduction: meiosis, sexual and asexual reproduction, DNA and the genome, DNA structure and protein synthesis, inheritance, inherited disorders, sex determination.
- 4.6.2 Variation, selective breeding, genetic engineering and cloning.
- 4.6.3.3 The development of the understanding of genetics (Mendel).
- Supporting links to 4.1 (cell structure, mitosis).

Mitosis and stem cells are taught in the Cellular Expedition, hormones and IVF in the Neural Expedition, and evolution in a future Evolution Expedition. They appear here only as signposted links. See [docs/CURRICULUM_MATRIX.md](docs/CURRICULUM_MATRIX.md).

## Accessibility

- Full keyboard control. **N** / **P** move to the next or previous stop, **M** opens the map, **H** jumps to hotspots and **Esc** closes panels.
- Settings for reduced motion, high contrast, large text, a dyslexia-friendly font, read-aloud and syllable splitting.
- Every 3D view has a text list of its hotspots. Every graph has a text description.
- Labels (V1.1): each stop shows 3–5 key labels for its one objective; the **🏷 Labels** button cycles Key labels / All labels / Labels off. Labels never overlap, never cover the specimen's centre, and leader lines never cross.
- Camera (V1.2): the camera follows each stage of an animation (**Auto follow**). The toolbar on the right of the 3D view gives **Inspect** (turn, zoom and pan around the specimen; click a structure to centre on it), **Overview**, **Focus**, **Reset**, **Specimen**, inspection views and **Go to…**. The garden, variation beds, breeding field and history gallery also offer **Explore** (W A S D or arrows, drag to look, on-screen buttons, Return to start). Nothing compulsory needs spatial navigation, and auto follow can be switched off in Settings. With Reduce motion on, camera moves are cuts.
- Information is never carried by colour alone (letters, patterns and labels too), and nothing flashes.
- There is a low-graphics mode (`?quality=low` or Settings) and a text-only fallback if WebGL is unavailable.

## URL parameters

| Parameter | Effect |
|---|---|
| `?investigation=dna\|chromosomes\|crosses\|samplesize\|mutation\|breeding` | Opens an investigation at its home stop |
| `?mission=…` | Opens a mission route, for example `?mission=meiosis` |
| `?stop=c6-punnett` | Opens a stop |
| `?pathway=ks3\|foundation\|higher\|advanced`, `?length=`, `?mode=` | Session-only route choices |
| `?quality=low`, `?skipIntro`, `?lab=…` | Low graphics, skip the intro, open a panel |

The full list is in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Storage

Progress and settings stay in the browser's `localStorage` under the `geneticExpedition.*` keys. Nothing leaves the device.

## Project layout

```
index.html            entry point
css/style.css         theme (dark, teal and amber) and components
js/main.js            app shell: routes, stops, controls, settings, intro
js/core/engine.js     renderer, camera, environment lifecycle, quality, stats
js/scenes/            13 environment builders plus shared kits (common, genkit, humanoid)
js/sim/genetics.js    pure simulation core: sequences, code, crosses, pedigrees, meiosis, breeding
js/data/              stops, questions, glossary, misconceptions, strings, curriculum
js/labs/              activities, simulators, investigations, assessment, journal
js/ui/                DOM helpers, labels, graphs, storage
js/vendor/three/      Three.js r170 and three add-ons (MIT)
assets/fonts/         Atkinson Hyperlegible, OpenDyslexic (OFL)
tests/                unit tests and Playwright browser scripts
tools/gen-docs.mjs    regenerates the data-derived docs
docs/                 curriculum, science, QA, testing and deployment documents, screenshots
```

## Tests

```bash
node --test tests/*.test.mjs
```

Browser scripts in `tests/` (`app.mjs`, `modes.mjs`, `a11y.mjs`, `perf.mjs`, `labels.mjs`, `camera-audit.mjs`, `camera-flow.mjs`) need a local server on port 8123 and Playwright. See [docs/TESTING.md](docs/TESTING.md) for how to run them and the results.

## Documents

[Curriculum matrix](docs/CURRICULUM_MATRIX.md) · [Curriculum audit](docs/CURRICULUM_AUDIT.md) · [Scientific design](docs/SCIENTIFIC_DESIGN.md) · [Misconceptions](docs/MISCONCEPTIONS.md) · [Assessment coverage](docs/ASSESSMENT_COVERAGE.md) · [Investigations](docs/INVESTIGATIONS.md) · [Visual acceptance](docs/VISUAL_ACCEPTANCE.md) · [Camera audit](docs/CAMERA_AUDIT.md) · [Camera architecture](docs/CAMERA_ARCHITECTURE.md) · [Testing](docs/TESTING.md) · [Performance](docs/PERFORMANCE.md) · [QA summary](docs/QA_SUMMARY.md) · [Limitations](docs/LIMITATIONS.md) · [Attribution](docs/ATTRIBUTION.md) · [Deployment](docs/DEPLOYMENT.md) · [Changelog](CHANGELOG.md)

AQA is not affiliated with this app. Specification statements are paraphrased for mapping.
