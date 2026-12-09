# Visual acceptance

`node tests/app.mjs <dir>` renders all 48 stops, and the investigations, headlessly at 1280×800, using Chromium with SwiftShader software WebGL. The images were reviewed for scientific correctness, legibility, label overlap and theme consistency. A selection of 22 is kept in `docs/screenshots/` as JPEGs.

The supplied reference images (karyotype, helix, nucleotide, meiosis, Punnett square, pedigree, plasmid, tissue culture, Dolly, Mendel and others) were used only to check accuracy. None is included in the app or the repository.

## Gallery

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
