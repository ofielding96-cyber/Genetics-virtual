# Deployment

The app is a static site with **no build step, no backend and no external requests**. Three.js r170, its add-ons and both fonts are vendored, and all paths are relative.

## GitHub Pages

1. Push the repository with `index.html` at the top level.
2. In the repository, go to **Settings → Pages → Build and deployment**. Choose **Deploy from a branch**, then the branch `main` and the folder `/ (root)`.
3. After about a minute the site is live at `https://<user>.github.io/<repo>/`.

`.nojekyll` is included so that GitHub Pages serves every file unchanged. The app never loads the `docs/` folder (about 2 MB of screenshots) or `tests/`, so they can be left out of a copy used elsewhere.

## Other hosting or local use

- Any static web server works, for example `npx http-server -p 8080 .` or `python3 -m http.server 8080`.
- Opening `index.html` directly from the file system (`file://`) does **not** work, because browsers block ES modules there. Use a local server.
- The ZIP made for distribution (`genetic-expedition-v1.0.zip`) contains the whole site. Unzip it and serve the folder.

## URL parameters

| Parameter | Values | Effect |
|---|---|---|
| `investigation` | `dna`, `chromosomes`, `crosses`, `samplesize`, `mutation`, `breeding` | Opens that investigation at its home stop. |
| `practical` | `invDna`, `invChromosomes`, `invCrosses`, `invSample`, `invMutation`, `invBreeding` (or any `investigation` key) | Same as `investigation`, by internal id. |
| `mission` | `chromosomes`, `dna`, `meiosis`, `reproduction`, `proteins`, `inheritance`, `disorders`, `sexdetermination`, `variation`, `mutation`, `breeding`, `engineering`, `cloning`, `history` | Opens a mission route directly. Visits are recorded, but the saved resume point is not changed. |
| `stop` | any stop id, for example `c6-punnett` | Opens that stop. |
| `lab` | any panel id, for example `simulator`, `punnettBuilder`, `mutationLab`, `exam`, `maths`, `glossary`, `journal`, `curriculum`, `challenge:cp6`, `er:er-cf` | Opens a panel. |
| `pathway` | `ks3`, `foundation`, `higher`, `advanced` | Session-only pathway; the saved choice is not changed. |
| `length` | `express`, `core`, `full` | Session-only route length. |
| `mode` | `guided`, `free` | Session-only mode. |
| `quality` | `low` | Low-graphics mode. |
| `skipIntro` | (present) | Skips the opening cinematic. |
| `nogl` | `1` | Forces the no-3D fallback (for testing). |
| `lang` | `en` | Interface language. Only English exists at present; all interface strings are in `js/data/strings.js`, ready for translation. |

Examples:

- `index.html?investigation=crosses`
- `index.html?mission=meiosis&pathway=higher`
- `index.html?stop=c2-helix&quality=low`

An investigation's home stop may lie outside the student's current route. For example, the HT mutation investigation sits outside a Foundation Core route. The app opens it anyway and marks the stop "outside your route".

## Storage

Progress and settings are stored only in the browser's `localStorage`, under keys beginning `geneticExpedition.` (`geneticExpedition.progress`, `geneticExpedition.settings`). No data leaves the device. To clear them, use **Reset all progress** in the field journal, or clear the site data. The field journal exports progress as JSON (`genetic-expedition-progress.json`) and the journal as text, and can import a saved file.
