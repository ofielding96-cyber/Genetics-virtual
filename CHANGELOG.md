# Changelog

## v1.1 — 10 December 2026 · GCSE accessibility and cognitive-load refinement

The science is unchanged in depth; the default experience is now a GCSE Higher lesson, with molecular detail moved into an explicitly chosen **Advanced Exploration** pathway.

- **Pathways.** The default pathway is now GCSE Higher (all examinable content). "Advanced" is renamed **Advanced Exploration (beyond GCSE)**. Beyond-GCSE labels, paragraphs, hotspots and questions appear only there, and never count towards GCSE missions, checkpoint challenges or completion.
- **Labels redesigned.**
  - Each stop names 3–5 principal labels for its one objective (`STOP_LABELS` in `js/data/stops.js`).
  - Every scene label has a curriculum tier: core, HT, or Advanced Exploration.
  - Hotspot markers show only their number (at most 3 at once); a hotspot's title appears when it is selected, hovered or focused.
  - New label modes: **Key labels** (default), **All labels**, **Labels off**.
  - The principal specimen's core is protected, leader lines may not cross, and labels stay inside the view.
  - Readouts that belong to the specimen (Punnett entries, gamete alleles, status lines) are always shown, and carry no leader line.
  - The accessible hotspot list is unchanged.
- **Genetic organisation.**
  - A six-step journey: body → cell → nucleus → chromosome → DNA → gene. Each step enlarges the structure, says how it fits the previous one, and has an optional "more detail" panel and a whole-hierarchy overview.
  - Sizes are marked as approximate and variable.
  - The DNA-length statement is corrected to "approximately two metres of DNA in a typical human diploid nucleus".
  - Chromosome numbers are hidden unless the chromosome inspector is opened.
- **Nucleus.**
  - Chromatin is drawn as fine, irregular threads (46 of them; 23 in low-graphics mode, and the label says so). Territories are labelled as a simplified model.
  - An optional transition shows chromosomes condensing before division.
- **DNA.**
  - GCSE labels: double helix, sugar–phosphate backbone, bases A/T/C/G, nucleotide and gene, plus complementary pairs on HT.
  - 5′/3′ ends, grooves and hydrogen bonds are Advanced Exploration only.
  - The scale bars appear only through the scale inspector.
  - The nucleotide has its own view, no longer beside the helix. It has a GCSE schematic (circle = phosphate, pentagon = sugar, rectangle = base) and an optional detailed dAMP model. The dAMP geometry was corrected, with no atom clashes, and is now unit-tested.
- **Protein synthesis in four stages.**
  1. Genetic instructions: one highlighted triplet → one amino acid.
  2. Copying.
  3. Building: only the current triplet and amino acid are named.
  4. Folding: enzyme, hormone and collagen examples, with a note that the model does not predict real folding.

  The claim that the last triplet "codes for" anything was removed: it codes for no amino acid. Codons, start and stop codons, mRNA, tRNA, U-for-T and the code table are Advanced Exploration.
- **Other environments.**
  - Meiosis uses GCSE wording (copy, first division, second division) without chromatid or phase names, and alleles are optional.
  - Genetic engineering follows the AQA sequence: enzymes isolate the gene → vector → insert at an early stage. Restriction enzymes, sticky ends and ligase move to Advanced Exploration.
  - The mutation lab describes outcomes in GCSE words.
- **Reclassified.**
  - `c8-frameshift` moves from Beyond to HT/Separate Biology: AQA lists "modelling insertions and deletions" as a skills opportunity.
  - The ligase/sticky-ends hotspot and the crossing-over question move to Advanced Exploration.
  - Several GCSE questions and hotspots were reworded so that no advanced term is needed: chromatid becomes "two identical copies", "independent assortment" becomes "random lining up", and the "stop triplet" calculation becomes a mid-gene section.
- **Tests.** New `tests/v11.test.mjs` (geometry, label keys, advanced-term audit, assessment tiers, pathway rules), `tests/labels.mjs` (label regression on every stop and pathway) and `tests/v11-shots.mjs` (acceptance screenshots).

## v1.0 — 9 December 2026

First release of **Genetic Expedition: The Code of Life** (Biology Expeditions, Expedition 9).

- **Route and environments.** Nine checkpoints and 48 stops across 13 3D environments. Three of the environments are flagships: the DNA explorer, the meiosis simulator and the inheritance garden.
- **Simulation core.** A pure genetics simulation core (`js/sim/genetics.js`) drives every scene, simulator, investigation and answer key. It covers base pairing, the genetic code, transcription, mutations, Punnett crosses, random offspring, pedigree inference, meiosis with independent assortment and crossing over, fertilisation, and selective breeding.
- **Hands-on work.**
  - 98 hotspots (62 with quick checks).
  - 17 activities and 10 simulators.
  - 6 virtual investigations with simulated data. There is no AQA required practical for this topic, and none is labelled as one.
- **Assessment.**
  - 116 questions, about 42 / 38 / 20 % AO1 / AO2 / AO3 by marks.
  - 9 extended responses with levels mark schemes and self-assessment.
  - A maths-skills set and 9 checkpoint challenges.
- **Support.** A 69-term glossary with syllables and word roots, 29 linked misconceptions, a field journal with print and export, 9 badges and a certificate.
- **Routes.** KS3, Foundation, Higher and Advanced pathways; Express, Core and Full lengths; guided and free modes; 14 missions.
- **URL parameters.** `investigation`, `mission`, `stop`, `lab`, `pathway`, `length`, `mode`, `quality`, `skipIntro`, `nogl` and `lang`.
- **Accessibility.** Keyboard control, reduced motion, high contrast, large text, a dyslexia-friendly font, read-aloud and syllables. Nothing relies on colour alone, and nothing flashes.
- **Robustness.** Low-graphics mode, a no-WebGL fallback and a performance panel.
- **Testing and docs.** Unit tests, Playwright scripts and the documents in `docs/`.
- **Reuse.** Built on the Neural Expedition v1.1.1 framework, with parts from the Cellular, Botanical and Renal Expeditions (see `docs/ATTRIBUTION.md`).
