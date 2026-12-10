# Visual acceptance

`node tests/app.mjs <dir>` renders all 48 stops, and the investigations, headlessly at 1280×800, using Chromium with SwiftShader software WebGL. The images were reviewed for scientific correctness, legibility, label overlap and theme consistency. A selection of 22 is kept in `docs/screenshots/` as JPEGs.

The supplied reference images (karyotype, helix, nucleotide, meiosis, Punnett square, pedigree, plasmid, tissue culture, Dolly, Mendel and others) were used only to check accuracy. None is included in the app or the repository.

## V1.2 camera before and after (10 December 2026)

I captured these with `node tests/camera-shots.mjs <dir> W H <baseUrl>` at 1366×768 and 768×1024 (tablet portrait). The same stop and animation state was loaded from V1.1 (commit c0c51a5, served on a second port) and from V1.2, and I inspected every image myself. Side-by-side sheets: [before-after-1](screenshots/v1.2/before-after-1.jpg), [before-after-2](screenshots/v1.2/before-after-2.jpg). Begin, middle and end frames of every animation stage are in `screenshots/v1.2/stages/`. A recording of the meiosis and protein-synthesis runs is in `camera/videos/`. The measurements for every stop are in [CAMERA_AUDIT.md](CAMERA_AUDIT.md).

| View | Before | After | Checked for | Result |
|---|---|---|---|---|
| Organisation journey, step 2 (cell) | [V1.1](screenshots/v1.2/before/01-journey-cell.jpg) | [V1.2](screenshots/v1.2/after/01-journey-cell.jpg) | The cell station is framed from its bounds and fills the usable view, so it is no longer a hand-placed pose. Moving between steps plays the scale banner (Whole organism → Cell, about ×5,000). | Pass |
| DNA: a gene is a section of DNA | [V1.1](screenshots/v1.2/before/02-dna-gene.jpg) | [V1.2](screenshots/v1.2/after/02-dna-gene.jpg) | Before: a close pose with part of the gene section out of view (181% of the view). After: the whole gene section and its bracket are framed. | Pass |
| Meiosis, first division | [V1.1](screenshots/v1.2/before/03-meiosis-first-division.jpg) | [V1.2](screenshots/v1.2/after/03-meiosis-first-division.jpg) | The camera follows the stage, framing both daughter cells and the spindle. The view is no longer fixed on the parent-cell position. | Pass |
| Meiosis, four gametes | [V1.1](screenshots/v1.2/before/04-meiosis-gametes.jpg) | [V1.2](screenshots/v1.2/after/04-meiosis-gametes.jpg) | Before: the four gametes were small at the edges of a pose made for one cell. After: the camera pulls back to all four products. | Pass |
| Protein synthesis, copying | [V1.1](screenshots/v1.2/before/05-protein-copying.jpg) | [V1.2](screenshots/v1.2/after/05-protein-copying.jpg) | The camera follows the copy from the gene through the nuclear pore. | Pass |
| Protein synthesis, building the chain | [V1.1](screenshots/v1.2/before/06-protein-translation.jpg) | [V1.2](screenshots/v1.2/after/06-protein-translation.jpg) | Before: the nucleus dominated, with the ribosome small. After: the ribosome, current triplet and growing chain fill the view. The cutaway ribosome shows the triplet inside. | Pass |
| Genetic engineering, first step | [V1.1](screenshots/v1.2/before/07-ge-opening.jpg) | [V1.2](screenshots/v1.2/after/07-ge-opening.jpg) | Before: a distant row of six small stations (17% fill). After: the current station fills the view. The row is still available through Overview. | Pass |
| Genetic engineering, gene inserted into the vector | [V1.1](screenshots/v1.2/before/08-ge-recombinant.jpg) | [V1.2](screenshots/v1.2/after/08-ge-recombinant.jpg) | Framed on the plasmid and the gene being inserted, with the step caption in view. | Pass |
| Adult cell cloning, step 5 | [V1.1](screenshots/v1.2/before/09-cloning-host.jpg) | [V1.2](screenshots/v1.2/after/09-cloning-host.jpg) | Before: the host was off-centre (48% fill). After: it is centred with its caption above it. | Pass |
| Independent assortment | [V1.1](screenshots/v1.2/before/10-assortment.jpg) | [V1.2](screenshots/v1.2/after/10-assortment.jpg) | Before: a clipped close-up of part of the cell (212%). After: the whole cell at the equator stage. | Pass |

Measured across all 48 stops at five sizes (1366×768, 1280×800, 1920×1080, 1024×768, 768×1024): no stop is clipped, and the principal structure fills 57–89% of the usable view, that is, the area left after the side panel, the camera toolbar and the HUD. The lowest values are deliberate: crossing over (59%) keeps both chromosomes of the pair in view, and the gene-to-trait view (57%) keeps the gene and its protein together.

Known camera compromises:
- **Large membranes.** At the pairing and lining-up stages, the camera frames the chromosomes, not the whole cell, so the membrane runs off the edge of the view.
- **Neighbouring stations at the edges.** In the GE and cloning bays, parts of the neighbouring stations can appear at the edge of the view. They are not framed and are not labelled.

## V1.1 before and after (10 December 2026)

I captured these with `node tests/v11-shots.mjs <dir> W H` at 1366×768, 1280×800, 1536×864 and 1920×1080. Each view was loaded fresh on its pathway in the default Key-labels mode, and I inspected every image myself. The before images are V1.0 (commit 39f1160). Side-by-side sheets: [before-after-1](screenshots/v1.1/before-after-1.jpg), [before-after-2](screenshots/v1.1/before-after-2.jpg). Samples at the other sizes are in `screenshots/v1.1/viewports/`.

| View | Before | After | Checked for | Result |
|---|---|---|---|---|
| Organisation journey, step 1 (body) | [V1.0](screenshots/v1.1/before/01-organisation.jpg) | [V1.1](screenshots/v1.1/after/01-organisation.jpg) | Previously 16 labels across 6 stations in one view. Now one station fills the view, with 1 label and 1 marker. Steps go body → cell → nucleus → chromosome → DNA → gene through the Journey control. Sizes are marked approximate. | Pass |
| Nucleus | [V1.0](screenshots/v1.1/before/02-nucleus.jpg) | [V1.1](screenshots/v1.1/after/02-nucleus.jpg) | Fine, irregular chromatin threads through the whole nucleus, not 6 bundles. Labels: nucleus, chromosomes as long thin threads, nuclear envelope. The condense control is offered. | Pass |
| DNA, Foundation | [V1.0](screenshots/v1.1/before/03-dna-foundation.jpg) | [V1.1](screenshots/v1.1/after/03-dna-foundation.jpg) | Previously 15 labels, including 5′/3′ ends, scale bars and a nucleotide beside the helix. Now 4 GCSE labels (double helix, gene, backbone, bases) plus the nucleotide ring. No nucleotide inset, no scale bars. | Pass |
| DNA, Higher (pairing) | [V1.0](screenshots/v1.1/before/04-dna-higher.jpg) | [V1.1](screenshots/v1.1/after/04-dna-higher.jpg) | Adds the HT label "complementary pairs: A with T, C with G". The gold gene bracket no longer cuts across the close-up. | Pass |
| DNA, Advanced Exploration | [V1.0](screenshots/v1.1/before/05-dna-advanced.jpg) | [V1.1](screenshots/v1.1/after/05-dna-advanced.jpg) | Adds 5′/3′ ends, the major groove, and the turn and width scale bars. The Advanced Exploration paragraph is shown. | Pass |
| Nucleotide, simple model (GCSE) | [V1.0](screenshots/v1.1/before/06-nucleotide-simple.jpg) | [V1.1](screenshots/v1.1/after/06-nucleotide-simple.jpg) | Circle, pentagon and rectangle (phosphate, sugar, base) in their own view. No atoms. | Pass |
| Nucleotide, detailed model (optional) | [V1.0](screenshots/v1.1/before/07-nucleotide-detailed.jpg) | [V1.1](screenshots/v1.1/after/07-nucleotide-detailed.jpg) | Corrected dAMP: ring sugar on the N9–C1′ axis and a tetrahedral phosphate. The title says no atom identification is needed. | Pass |
| Protein stage 1 | [V1.0](screenshots/v1.1/before/08-protein-1-instructions.jpg) | [V1.1](screenshots/v1.1/after/08-protein-1-instructions.jpg) | One highlighted triplet (G C T) → one amino acid (Ala). No codon table. | Pass |
| Protein stage 2 | [V1.0](screenshots/v1.1/before/09-protein-2-copying.jpg) | [V1.1](screenshots/v1.1/after/09-protein-2-copying.jpg) | A copy of the gene leaves the nucleus. Only template, ribosome and compartment labels. | Pass |
| Protein stage 3 | [V1.0](screenshots/v1.1/before/10-protein-3-building.jpg) | [V1.1](screenshots/v1.1/after/10-protein-3-building.jpg) | Only the current triplet is highlighted, the newest amino acid is named and the carrier gives "amino acid 5: Phe". Previously every codon was labelled. | Pass |
| Protein stage 4 | [V1.0](screenshots/v1.1/before/11-protein-4-folding.jpg) | [V1.1](screenshots/v1.1/after/11-protein-4-folding.jpg) | Enzyme, hormone and collagen examples. The "model, not a prediction" note is shown. The template and ribosome are hidden. | Pass |
| Meiosis | [V1.0](screenshots/v1.1/before/12-meiosis.jpg) | [V1.1](screenshots/v1.1/after/12-meiosis.jpg) | GCSE wording ("Copies of the genetic information are made"). Allele letters are off by default and there are no chromatid or phase names. Previously 17 labels. | Pass |
| Punnett square | [V1.0](screenshots/v1.1/before/13-inheritance.jpg) | [V1.1](screenshots/v1.1/after/13-inheritance.jpg) | Parent gametes and the PP/Pp/pp entries are kept as specimen readouts. The hotspot text appears only on selection. | Pass |
| Genetic engineering | [V1.0](screenshots/v1.1/before/14-genetic-engineering.jpg) | [V1.1](screenshots/v1.1/after/14-genetic-engineering.jpg) | "Enzymes are used to isolate (cut out) the gene". Sticky ends and restriction enzyme appear only on Advanced Exploration. | Pass |

`node tests/labels.mjs` applies the label rules to all 181 stop views: every stop on Foundation, Higher and Advanced Exploration, plus Higher in All-labels mode. The rules are:
- at most 5 principal labels (7 on Advanced Exploration) and at most 3 markers;
- no overlapping labels and no crossing leader lines;
- nothing outside the view;
- no principal label on the specimen's core.

Result: **all pass, no errors**.

Known compromise: some labels sit beside the specimen with a leader that crosses part of it, for example "base" in the simple nucleotide. Crossing the specimen is allowed; covering its core is not.

The V1.0 gallery below shows the V1.0 views. Where V1.1 changed a view, the V1.1 table above takes precedence.

## Gallery (V1.0)

| Image | Checked for | Result |
|---|---|---|
| [c1-karyotype](screenshots/c1-karyotype.jpg) | 23 numbered pairs, roughly ordered by size; homologues match; pair 23 is shown as the sex chromosomes | Pass |
| [c2-helix](screenshots/c2-helix.jpg) | Right-handed, backbones outside, bases inside, 5′/3′ ends labelled antiparallel, major and minor grooves; the gene shown as a section of the same molecule; turn ≈ 10.5 bp ≈ 3.6 nm; about 2 nm wide; 1 nm scale bar; dAMP nucleotide with phosphate, sugar and base | Pass |
| [c3-crossing](screenshots/c3-crossing.jpg) | Homologues paired; exchanged sections between non-sister chromatids; maternal teal and plain, paternal amber and banded; allele letters on the loci; "not to scale (cell about 15 µm)" | Pass |
| [c4-fertilisation](screenshots/c4-fertilisation.jpg) | n = 23 sperm and egg, the zygote, and a readout of 23 + 23 = 46 | Pass |
| [c5-synthesis](screenshots/c5-synthesis.jpg) | Template made in the nucleus with U for T; ribosome and carrier molecules in the cytoplasm; HT and Beyond panels | Pass |
| [c6-punnett](screenshots/c6-punnett.jpg) | Gametes along the top and side come from the parents' alleles; PP, Pp, Pp, pp; phenotype colours paired with letters (not colour alone) | Pass |
| [c7-cf](screenshots/c7-cf.jpg) | Airway cells with the channel protein; the ff state shows thick mucus; genotype control | Pass |
| [c7-variation](screenshots/c7-variation.jpg) | Three beds; means (23.7, 16.8, 22.9 cm) match the dataset used in the extended response; histogram of the seedlings | Pass |
| [c8-frameshift](screenshots/c8-frameshift.jpg) | Triplets re-read after the change; amino acids before it unchanged; model activity shown and labelled as a model | Pass |
| [c9-breeding](screenshots/c9-breeding.jpg) | Generation, mean yield, diversity and share of harmful homozygotes read out; chosen parents ringed | Pass |
| [c9-ge-steps](screenshots/c9-ge-steps.jpg) | Enzyme cuts leave sticky ends; plasmid ring; HT marked | Pass |
| [c9-cloning-animals](screenshots/c9-cloning-animals.jpg) | Egg enucleated, body cell, electric shock, womb; step label 1/5 | **Fixed during QA:** the title and step label sat above the camera's view (the leader line pointed off-screen). The camera was pulled back. |
| [c9-history](screenshots/c9-history.jpg) | Late 1800s chromosomes; early 1900s genes on chromosomes; 1953 DNA with Franklin and Wilkins credited alongside Watson and Crick | Pass |
| [lab-invDna](screenshots/lab-invDna.jpg), [lab-invChromosomes](screenshots/lab-invChromosomes.jpg), [lab-invCrosses](screenshots/lab-invCrosses.jpg), [lab-invSample](screenshots/lab-invSample.jpg), [lab-invMutation](screenshots/lab-invMutation.jpg), [lab-invBreeding](screenshots/lab-invBreeding.jpg) | Graph stage after varying the independent variable: labelled axes, title, values, text description, "Simulated data" banner | Pass. **Fixed during QA:** Investigation 1's 12 bar labels overlapped; they are now short ("S1 A") with a key below. |
| [sim-punnettBuilder](screenshots/sim-punnettBuilder.jpg), [sim-mutationLab](screenshots/sim-mutationLab.jpg), [sim-pedigree](screenshots/sim-pedigree.jpg) | Simulator layout, readouts, tier tag; pedigree symbols (squares male, circles female, shaded and labelled "affected") | Pass. **Fixed during QA:** the parents in pedigree family A were labelled "Grandfather/Grandmother" in a two-generation tree; they are now Father and Mother. |

## Theme and contrast

The theme is dark teal with amber accents, matching the series. Contrast ratios were computed from the CSS custom properties against the panel (`--paper #0e2629`) or the page background:

| Pair | Ratio |
|---|---|
| Body text on page / panel | 16.1 : 1 / 14.2 : 1 |
| Muted text on panel | 9.1 : 1 |
| Teal accent text on panel | 9.0 : 1 |
| Amber accent on panel | 7.7 : 1 |
| HT tag colour / Sep tag colour on panel | 7.9 : 1 / 9.5 : 1 |
| Correct / incorrect feedback colours | 9.0 : 1 / 7.2 : 1 |
| White on primary button | 4.9 : 1 |
| Graph text on graph background | 14.6 : 1 |
| Focus ring on background | 12.9 : 1 |

All pairs meet WCAG AA (4.5 : 1). High-contrast mode was checked visually.

## Not colour alone

| Feature | How it is shown besides colour |
|---|---|
| Maternal and paternal chromosomes | Plain and banded |
| Bases | Letters, plus the A/T/C/G key |
| Phenotypes in the garden and Punnett square | Genotype letters |
| Correct and incorrect answers | ✓ and ✗ marks with text |
| Graph series | Marker shape and dash pattern |
| Tiers | Text tags ("Higher Tier only", "Separate Biology only", "Beyond GCSE") |

## Known visual compromises

- **Karyotype labels.** The label manager hides labels that would overlap. In the karyotype, one or two pair numbers (for example 13 and 18) can be hidden at the default camera angle. Moving the camera shows them, and the panel text carries the information.
- **Leader lines near the edges.** Some status labels (mutation lab activity, GE step) have leader lines running to anchors near the edge of the view. They are legible but not elegant.
- **Truncated selects.** Long option texts in some control selects (meiosis stage, mutation "Change") are truncated in the 400 px panel. The full text is shown in the readout beneath.
- **Focus outline in screenshots.** The yellow outline on the stop title appears because the app moves focus there for keyboard and screen-reader users. It is intended behaviour.
- **Antialiasing.** SwiftShader renders softer edges than a real GPU.
