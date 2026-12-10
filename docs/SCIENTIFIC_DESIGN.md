# Scientific design

This document records the modelling decisions behind each environment. The aim is that what students see is accurate at GCSE level. Where a simplification is needed, it is stated in the app, not hidden.

## V1.1: progressive disclosure

- **Labels.** Each scene label has a key and a curriculum tier (`labelSprite(text, { key, tier, data })`). Each stop lists its 3–5 principal keys. The label manager (`js/ui/labels.js`):
  - shows only those keys in Key-labels mode;
  - hides HT labels on Foundation and Advanced labels outside Advanced Exploration;
  - keeps the specimen's projected core clear (`view.focus`);
  - rejects leader lines that cross other leaders or pass through labels.

  Specimen readouts (Punnett entries, allele letters, status lines) are data labels: always shown, never counted in the budget.
- **Genome journey.** One scene with six stations, each at its own scale and labelled so. Chromatin is 46 thin random-walk threads seeded from territory centres. This is a simplified model of chromosome territories, not real 3-D positions. The condensation transition replaces each thread with a copied, condensed chromosome.
- **Nucleotide.** The schematic uses the textbook convention: circle (phosphate), pentagon (sugar), rectangle (base). The detailed dAMP model has correct composition (C10 N5 O6 P, H omitted) and connectivity. Its ribose is a regular pentagon on the N9–C1′ axis and its phosphate a true tetrahedron. Bond lengths are 1.34–1.60 Å and no non-bonded pair is closer than 2.27 Å (unit-tested). The layout is flattened for legibility, so it is not a crystal conformation.
- **Protein synthesis.** The same `translate(MODEL_GENE)` result drives all four stages:
  - 13 triplets code for amino acids, and the 14th codes for none;
  - the readouts state this without the word "codon" (except on Advanced Exploration);
  - the folded shape is schematic, and the scene says it does not predict folding.

## V1.2: camera direction

The camera now directs attention to the biology; the models are unchanged. The design, modes and reusable contract are in [CAMERA_ARCHITECTURE.md](CAMERA_ARCHITECTURE.md). The camera audit is in [CAMERA_AUDIT.md](CAMERA_AUDIT.md).

The scientific points of the camera direction:

- **Scale.** The genome journey frames one station at a time. Each move between magnifications shows the scale-change banner (for example *Whole organism → Cell, zoom in*). The "whole hierarchy" preset is labelled *not to scale*. The camera never implies that the stations are side by side at their real relative sizes.
- **Chromosome identity is kept.** Meiosis framing follows the cell layout of each stage. Every chromatid keeps its own object, colour and alleles, and the close-up presets name a specific pair (pair 1).
- **Translation stays readable.** The ribosome is drawn see-through (a cutaway), so the current triplet, the carrier and the new bond are visible; a preset draws it solid. Amino acids stay visible throughout.
- **GCSE and Advanced Exploration detail stay separate.** Advanced presets (hydrogen bonds, atoms of a nucleotide, grooves) are offered only on the Advanced Exploration pathway.

## One model, many views

Everything that involves a sequence, a chromosome, a cross or a population is computed in **`js/sim/genetics.js`**. That file contains pure functions with no DOM and no Three.js. The 3D scenes, activities, simulators, investigations and answer keys all call the same functions, so an animation can never disagree with the numbers beside it or with the marked answer. The core is unit-tested in `tests/genetics.test.mjs` (17 tests).

Random processes use a seeded generator (mulberry32), so a class can reproduce a run. Random offspring are drawn from the same probability model as the Punnett square. Observed counts are **never** nudged towards the expected ratio, and a test checks this.

## Scale

Each environment states its biological scale in the HUD:

| Scale | Environments |
|---|---|
| Molecule | DNA, protein, mutation, biotech |
| Cell | meiosis, genome, reproduction, clinic |
| Organism | garden, variation, breeding, cloning, gallery |

A scale bar is drawn only where the scene really is to scale: DNA (1 nm), variation beds (10 cm), garden (20 cm), breeding field and gallery (1 m). Elsewhere the bar reads "not to scale" with the real size, for example "cell about 15 µm" or "ribosome about 25 nm". Scenes that combine scales say "each station has its own scale".

## Checkpoint 1: the genome

- The route runs from body to cell to nucleus to chromosomes to DNA. Each station gives its own size: body about 1.7 m, cell about 20 µm, nucleus about 6 µm, chromosome a few µm, DNA 2 nm wide.
- The human karyotype shows 23 pairs, with 22 autosomal pairs and XX or XY. Homologues are drawn the same length with matching banding.
- Packaging (Supporting) shows DNA wound round proteins and coiled into a chromosome. Each chromosome is one continuous DNA molecule.
- The genome is "about 3 billion base pairs per set". The intro says *almost* every cell carries it; mature red blood cells have no nucleus.

## Checkpoint 2: DNA explorer (flagship)

- B-DNA at 1 scene unit = 1 nm: right-handed, 10.5 base pairs per turn, 0.34 nm rise per pair (so one turn is about 3.6 nm), about 2 nm wide.
  - It has major and minor grooves and antiparallel strands labelled 5′→3′.
  - The sugar–phosphate backbones are on the outside and the bases on the inside.
- The nucleotide inspector shows a real deoxyadenosine monophosphate: correct atoms and bonds, laid out flat, magnified 10× relative to the helix. Phosphate, sugar and base can each be highlighted.
- The gene is highlighted as a **section of the same molecule**, never as a separate object. The model gene is 42 base pairs. The app says that real genes are usually thousands of base pairs long.
- Complementary pairing (A–T, C–G) is HT. Hydrogen bonds (2 and 3) are Beyond.
- The base-pair builder never forces a mismatch to pair: it shows an unpaired base with a gap.

## Checkpoint 3: meiosis simulator (flagship)

The model cell has three homologous pairs (2n = 6), and the app keeps reminding students that humans have 2n = 46.

- Each chromatid has a persistent identity ("1M-a" and so on) and carries a list of DNA segments with their parental origin. Crossing over can therefore be tracked into the gametes.
- The stages:
  1. The DNA replicates once: 6 chromosomes become 12 chromatids, and the chromosome number does not change.
  2. Homologues pair.
  3. Pairs line up at the equator. Each pair's orientation is random: this is independent assortment.
  4. Homologues separate.
  5. Two cells form.
  6. Chromosomes line up again, **with no second replication**.
  7. Sister chromatids separate.
  8. The result is four haploid gametes, all genetically different.
- Crossing over (Beyond) exchanges corresponding regions between **non-sister** chromatids only.
- Mitosis is shown only for comparison (Supporting): two identical diploid cells.
- Colour is never the only cue. Maternal chromosomes are teal and plain; paternal ones are amber and banded.

## Checkpoint 4: reproduction

- Gametes: the sperm and egg carry 23 chromosomes each, and the zygote has 46. In flowering plants the gametes are pollen and egg.
- Asexual reproduction is shown with a strawberry runner and a daffodil bulb. Yeast budding is included (Supporting).
- Bacterial binary fission is explicitly *not* mitosis, because bacteria have no nucleus.
- The comparison stop covers the malaria parasite, fungi and plants, the organisms that reproduce both ways (Sep).

## Checkpoint 5: protein synthesis

- The model gene `ATG GCT AAA GGC TTC CAT GAA TGG CTG TCT GGT CGC GAC TAA` codes for Met-Ala-Lys-Gly-Phe-His-Glu-Trp-Leu-Ser-Gly-Arg-Asp, followed by a stop.
  - Translation uses the full standard genetic code: 64 codons, 3 stops (unit-tested).
  - Conventions: the coding strand is 5′→3′; the template strand is aligned beneath it; the RNA copy matches the coding strand with U in place of T.
- The process follows AQA's simple description (HT):
  1. A template copy of the gene leaves the nucleus.
  2. A ribosome reads it three bases at a time.
  3. Carrier molecules bring specific amino acids.
  4. The chain folds into a specific shape.
- The words mRNA and tRNA are marked as Beyond the specification.

## Checkpoint 6: inheritance garden (flagship)

- Two parent pea plants carry visible alleles. A 3D Punnett square is built **from those parents' alleles** every time they change.
- Gametes carry one allele each, with probability ½.
- Offspring plants are drawn at random from the same model.
- The Mendel stop uses his published F2 counts: 5474 round : 1850 wrinkled, 6022 yellow : 2001 green, 705 purple : 224 white, 882 inflated : 299 constricted, 787 tall : 277 dwarf.
- Single-gene traits are stated to be simplified models. The "many genes" stop explains that most characteristics are controlled by several genes.

## Checkpoint 7: disorders, sex and variation

- Cystic fibrosis is recessive (two carriers give a 1 in 4 chance of an affected child). Polydactyly is dominant.
- The pedigree simulator does not guess. It infers genotypes by checking **every** genotype assignment against the phenotypes and Mendelian transmission.
- The sex cross is XX × XY, giving 1 : 1. This is not a "50 : 50 family": each birth is independent.
- The variation beds use one dataset (mean height, cm):

  | Group | Mean | Standard deviation |
  |---|---|---|
  | Cloned plants in sun | 24 | 1.2 |
  | Cloned plants in shade | 17 | 1.2 |
  | Seed-grown plants in sun | 23 | 4.0 |

  So environment changes the mean, while genetic differences widen the spread. Extended response `er-variation` uses the same values.

## Checkpoint 8: mutation lab (HT, Sep)

- Mutations are made in the same model gene, and the change in the protein is computed, not scripted. The classes are:
  - silent;
  - missense;
  - nonsense;
  - frameshift;
  - in-frame;
  - start lost;
  - stop lost.
- The effect on the "model enzyme" (Phe5, His6 and Glu7 line the active site) is a stated teaching model. Real effects cannot be predicted this simply.
- The app stresses that most mutations have no effect, or only a small one, on the protein.
- Non-coding variants are shown changing **how much** protein is made (expression), not its sequence.
- Frameshift is Beyond; the AQA content is substitution and its effect.

## Checkpoint 9: biotechnology and history

- **Selective breeding.** Each of 200 individuals has 10 loci that add to the desired trait, 16 neutral loci (used only to measure diversity) and one rare harmful recessive allele.
  - Offspring get one allele per locus from each parent, chosen at random. There is no new mutation in the model.
  - Selection therefore raises the mean while diversity falls, and it falls faster with fewer parents (unit-tested).
  - Inbreeding raises the share of individuals affected by the harmful recessive allele.
- **Genetic engineering (HT steps).**
  1. Enzymes cut out the human insulin gene.
  2. The same enzyme cuts the plasmid, which has a matching cut site.
  3. The gene is inserted into the plasmid.
  4. The plasmid is taken up by a bacterium.
  5. The bacteria multiply and make insulin.
  - A GM crop and its concerns follow.
- **Cloning.**
  - Tissue culture and cuttings.
  - Embryo transplants: split the embryo before the cells specialise.
  - Adult cell cloning, step by step: an enucleated egg plus a body-cell nucleus, an electric shock, then the embryo is implanted. The cloned animal is genetically identical to the nucleus donor, **not** the egg donor.
- **History gallery.**
  - Mendel's experiments and why they were overlooked.
  - Chromosomes observed in the late 19th century.
  - Genes on chromosomes in the early 20th century.
  - The DNA structure in 1953, with Franklin's X-ray data credited alongside Watson and Crick.

## Investigations

All six investigations generate simulated data from the core models, with realistic random variation. Each one shows the banner "Simulated data — not real measurements". See [INVESTIGATIONS.md](INVESTIGATIONS.md).
