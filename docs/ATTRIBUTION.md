# Attribution and licences

## Third-party assets (bundled locally)

| Asset | Source | Licence |
|---|---|---|
| three.js r170 (`js/vendor/three/three.module.js`) and the OrbitControls, RoundedBoxGeometry and BufferGeometryUtils add-ons | https://threejs.org | MIT. See `js/vendor/three/LICENSE`. |
| Atkinson Hyperlegible font (400 and 700, latin subset, woff2) | Braille Institute of America, via the @fontsource package | SIL Open Font License 1.1. See `assets/fonts/AtkinsonHyperlegible-LICENSE.txt`. |
| OpenDyslexic font (400 and 700, latin subset, woff2) | Abbie Gonzalez, via the @fontsource package | SIL Open Font License 1.1. See `assets/fonts/OpenDyslexic-LICENSE.txt`. |

## Code reused from earlier Biology Expeditions

These come from the same author's earlier expedition repositories. Each reused file says where it came from in its header comment.

| Reused | From | Changes |
|---|---|---|
| App shell structure (`js/main.js`), `index.html`, stylesheet, `js/core/engine.js`, `js/ui/dom.js`, `js/ui/store.js`, `js/ui/graph.js`, `js/ui/labels.js`, `js/data/strings.js` | Neural Expedition v1.1.1 (itself built on Botanical Expedition v1.1) | Rebranded and re-themed from violet to teal and amber. The body simulation and its controls were removed. New genetics controls: steppers, play buttons, mutation editor, parent pickers, breeding and accessibility controls. New intro, missions and investigation links. |
| Investigation shell (`js/labs/investigation.js`); `sortTask` and `sequenceTask` in `js/labs/activities.js`; journal, assessment and glossary views | Neural Expedition v1.1.1 / Botanical Expedition v1.1 | All content is new. The investigation graph gained short bar labels with a key. The maths set and the extended-response data figures are new. |
| Shared scene kit (`js/scenes/common.js`) | Neural Expedition v1.1.1. That kit combines `bioMat`, `membraneMat`, `blobGeo` and textures from **Cellular Expedition v1.2**; `flowAlong`, `labelSprite`, `arrow` and `varTubeGeo` from **Renal Expedition v1.2**; and `backdrop`, `rng` and `instanced` from **Botanical Expedition v1.1** | Used unchanged, apart from the default key. |
| Chromatid tube with centromere, circular DNA loop (`js/scenes/genkit.js`) | Cellular Expedition v1.2 | Rebuilt so that each chromatid carries per-segment colour and banding (for crossing over). The loop became a two-stranded plasmid with a cut site. |
| Leaflet geometry (`js/scenes/genkit.js`) | Botanical Expedition v1.1 | Used for pea plants and wheat. |
| Human figure (`js/scenes/humanoid.js`) | Neural Expedition v1.1.1 (ported from Renal Expedition v1.2) | Used unchanged in the genome route. |
| Test-script pattern (`tests/shoot.mjs`, `tests/viewer.html`), `tools/gen-docs.mjs` approach | Neural and Botanical Expeditions | Rewritten for this app's data. |

No code from the Immune Expedition was needed.

**Everything else is original to this project.** That covers:

- the genetics simulation core (`js/sim/genetics.js`);
- all 13 environments, including the B-DNA helix, the nucleotide model, the meiosis simulator, the inheritance garden, the clinic, the breeding field, the biotechnology lab, the cloning bays and the history gallery;
- every stop, hotspot, question, extended response, glossary entry, misconception, activity, simulator and investigation.

All geometry and textures are generated in code at run time. There are no image or 3D model files.

## Data sources

- **Mendel's counts.** The F2 results are from Gregor Mendel, *Versuche über Pflanzen-Hybriden* (1866), the paper on experiments in plant hybridisation, which is in the public domain. Values used: 5474 : 1850 seed shape, 6022 : 2001 seed colour, 705 : 224 flower colour, 882 : 299 pod shape, 787 : 277 stem length.
- **Standard genetic code.** The standard codon table (public scientific knowledge).
- **Human chromosome facts.** 46 chromosomes, 23 pairs, about 3 billion base pairs per haploid set. Standard textbook values.
- **Dolly the sheep.** Born 1996; one lamb from 277 reconstructed eggs (Wilmut et al., *Nature*, 1997). Stated in the app as enrichment.
- **Simulated data.** All investigation readings, DNA samples, families, patients and populations are simulated or fictional, and are labelled as such in the app.

## Reference images

The brief supplied 24 reference images: karyotype, double helix, nucleotide, meiosis, Punnett square, pedigree, plasmid, tissue culture, Dolly, Mendel's portrait and others. They were used only to check accuracy and composition. **None is included** in the app or the repository, and nothing was traced from them.

## Curriculum wording

AQA specification statements are paraphrased for curriculum mapping. AQA is not affiliated with this app.
