# Curriculum audit: AQA GCSE Biology 8461

I checked each statement in scope against the app's stops, hotspots, activities and questions. The stop-by-stop mapping is generated in [CURRICULUM_MATRIX.md](CURRICULUM_MATRIX.md). Statements are paraphrased; see the AQA specification for the exact wording.

**Key**

| Column | Values |
|---|---|
| **Tier** | Core (both tiers), HT (Higher Tier only), Supporting, Beyond (Advanced Exploration pathway only) |
| **Sep** | Biology only: not in Combined Science Trilogy |

Tier and Sep are independent. For example, the description of protein synthesis is both HT and Sep.

## V1.1 recheck (10 December 2026): what was simplified, retained, reclassified or moved

I rechecked 4.6.1.4 and 4.6.1.5 against the AQA specification text. Key points:
- 4.6.1.4 (DNA, chromosomes, genes, genome) is core for both tiers.
- In 4.6.1.5 (Separate Biology), nucleotides, the four bases, the triplet code and the sugar–phosphate backbone are for both tiers.
- Complementary pairing, the simple description of protein synthesis (ribosomes, template, carrier molecules, folding into a unique shape, collagen), mutations and non-coding DNA switching genes on and off are Higher Tier.
- Students are "not expected to know mRNA, tRNA, detailed structure of amino acids or proteins".
- For meiosis, "knowledge of the stages of meiosis is not required".

Five classes are now kept apart in the data:
- **Core:** both tiers.
- **HT:** Higher Tier only.
- **Separate Biology:** the `sep` flag, independent of tier.
- **Supporting:** context from other sections.
- **Beyond:** shown only on the Advanced Exploration pathway.

Beyond content is never part of a GCSE mission, checkpoint challenge, compulsory question, default label or default narration. `tests/v11.test.mjs` checks every GCSE stop text, hotspot and question for 30 advanced terms; a term is allowed only inside an aside marked "beyond GCSE".

| Item | V1.0 | V1.1 | Change |
|---|---|---|---|
| DNA length in a nucleus | "2 m of DNA" | "approximately two metres of DNA in a typical human diploid nucleus" | Corrected |
| Cell and nucleus sizes | single values | "about …; sizes vary" | Qualified |
| Chromosome numbers in the karyotype | always shown | chromosome inspector only | Simplified |
| Chromatin | bundles of thread | fine, irregular threads; territories labelled "simplified model" | Retained, redrawn |
| 5′/3′ ends, grooves, bp per turn, pitch, hydrogen bonds | default labels | Advanced Exploration labels; scale through the inspector | Moved |
| Nucleotide | ball-and-stick beside the helix | GCSE schematic in its own view; detailed dAMP optional | Simplified; detail retained |
| Deoxyribose, purines and pyrimidines | GCSE text | Advanced paragraph | Moved |
| Triplet code | "ATG marks the start; TAA means stop" | "the last triplet codes for no amino acid: it marks the end of the gene" | Simplified; start/stop codons moved |
| "900 bases including the stop triplet → 299" | GCSE check | "a 900-base section from the middle of a gene → 300" | Reworded |
| Codons, mRNA, tRNA, U-for-T, code table | partly GCSE | Advanced Exploration (the code-reader activity gives its key "as in an exam question") | Moved |
| Protein synthesis | 6 steps | 4 GCSE stages; only the current triplet and amino acid are named | Simplified |
| Folding | enzyme only | enzyme, hormone and collagen; "a model, not a prediction of real folding" | Extended (spec examples) |
| Meiosis stage names, chromatid, homologous pair | GCSE wording | Advanced Exploration names; GCSE says "copies", "first/second division", "pairs" | Moved |
| Independent assortment, crossing over | GCSE text and question | "random lining up" (GCSE); crossing over is Beyond, and its question has tier A | Reworded / moved |
| Restriction enzyme, sticky ends, ligase | HT text and check | Advanced Exploration; GCSE: "enzymes isolate the gene … vector … early stage" | Moved |
| Insertions and deletions (`c8-frameshift`) | Beyond | HT, Separate Biology (AQA: "modelling insertions and deletions in chromosomes to illustrate mutations") | Reclassified |
| Mutation-lab outcome names | silent / missense / nonsense / frameshift | GCSE descriptions; technical names on Advanced Exploration | Simplified |
| Punnett squares, probability, genotype and phenotype | unchanged | unchanged | Retained |

No examinable statement was removed. Every 4.6 statement keeps at least one stop, hotspot or question; see the matrix.

## 4.6.1 Reproduction

| Ref | Requirement (paraphrased) | Tier / Sep | Where it is covered | Status |
|---|---|---|---|---|
| 4.6.1.1 | Sexual reproduction is the fusion of gametes (sperm and egg; pollen and egg) and mixes genetic information, giving variety. Gametes are made by meiosis. Asexual reproduction has one parent, no fusion of gametes, and gives clones; it involves only mitosis. | Core | `c4-sexual`, `c4-fertilisation`, `c4-asexual`, `c3-compare`; activity `reproSort`; questions in cp4 | Covered |
| 4.6.1.2 | Meiosis: genetic information is copied, the cell divides twice to give four gametes, each with a single set of chromosomes, all genetically different. Fertilisation restores the normal number; the zygote divides by mitosis and cells differentiate. | Core | Meiosis simulator (`c3-why` to `c3-compare`), `c4-fertilisation`; `meiosisSequence`, `mitosisMeiosisSort`; Investigation 2; `er-meiosis` | Covered |
| 4.6.1.3 | Advantages and disadvantages of sexual and asexual reproduction. Organisms that do both: malaria parasites, many fungi, plants (strawberry runners, daffodil bulbs). | Core, Sep | `c4-compare` (malaria parasite, fungi, strawberry runners, daffodil bulbs), `c4-asexual`; `reproProsCons`. Budding in yeast and binary fission (`c4-microbes`) are Supporting. | Covered |
| 4.6.1.4 | DNA is a polymer of two strands in a double helix, in chromosomes. A gene codes for a sequence of amino acids to make a specific protein. The genome, and why studying it matters (disease genes, inherited disorders, human migration). | Core | `c1-arrival` to `c1-genome`, `c2-helix`, `c2-gene`; `genomeUses`, `chromosomeCount` | Covered |
| 4.6.1.5 | DNA is a polymer of nucleotides (sugar, phosphate, one of four bases). Three bases code for one amino acid. HT: complementary pairs A–T and C–G; a simple description of protein synthesis (template, ribosome, carrier molecules, folding); how a change in DNA can change the protein; variants in coding and non-coding DNA. Most mutations do not change the protein, or change it only slightly. | Core + HT, Sep | `c2-nucleotide`, `c2-pairing`, `c5-code` to `c5-gene-trait`, `c8-lab` to `c8-noncoding`; `nucleotideBuilder`, `proteinSequence`, codon reader, mutation lab; Investigations 1 and 5; `er-protein`, `er-mutation` | Covered. Base pairing is marked HT where AQA marks it. The name mRNA is marked as Beyond. |
| 4.6.1.6 | Inheritance vocabulary (gamete, chromosome, gene, allele, dominant, recessive, homozygous, heterozygous, genotype, phenotype). Most characteristics are controlled by several genes; a few by one gene (for example fur colour in mice, red-green colour blindness). Complete a Punnett square; HT: construct a cross and predict outcomes with probability, ratio and percentage. | Core + HT | Inheritance garden (`c6-terms` to `c6-many-genes`), `c7-family`; Punnett builder, probability simulator, `termsMatch`, `mendelRatio`; Investigations 3 and 4 | Covered |
| 4.6.1.7 | Inherited disorders: polydactyly (dominant) and cystic fibrosis (recessive). Evaluate embryo screening, with its economic, social and ethical issues. | Core | `c7-cf`, `c7-poly`, `c7-family`, `c7-screening`; pedigree simulator, `cfCross`, `screeningDebate`; `er-cf`, `er-screening` | Covered. Gene therapy is mentioned as being researched, not as a treatment in routine use. |
| 4.6.1.8 | 23 pairs of chromosomes: 22 control characteristics only, one pair determines sex (XX female, XY male). Sex-determination cross. | Core | `c1-karyotype`, `c7-sex`; `sexCross` | Covered |

## 4.6.2 Variation, selective breeding, genetic engineering and cloning

| Ref | Requirement (paraphrased) | Tier / Sep | Where it is covered | Status |
|---|---|---|---|---|
| 4.6.2.1 | Variation is caused by genes, environment, or both. There is usually extensive genetic variation within a population. Mutations happen continuously; very rarely one gives a new phenotype, and if it suits the environment it can spread rapidly. | Core | `c7-variation`, `c7-mutation-variants`; variation chart; `er-variation` (real-model dataset) | Covered. The spread of variants is only signposted to the Evolution Expedition. |
| 4.6.2.2 | Evolution | — | Not in scope (future Evolution Expedition) | Signposted only |
| 4.6.2.3 | Selective breeding: process, purposes and examples, and the risk of inbreeding. | Core | `c9-breeding`, `c9-inbreeding`; breeding simulator; Investigation 6; `er-sb-ge` | Covered |
| 4.6.2.4 | Genetic engineering: a gene from another organism; GM crops, insulin from bacteria; benefits and concerns; gene therapy potential. HT: enzymes cut out the gene, a vector (plasmid or virus) carries it, and it is inserted at an early stage of development. | Core + HT | `c9-ge`, `c9-ge-steps`, `c9-gm-crops`; `geSequence`, `gmDebate`; `er-ge-insulin`, `er-sb-ge` | Covered |
| 4.6.2.5 | Cloning: tissue culture, cuttings, embryo transplants, adult cell cloning; benefits and risks. | Core, Sep | `c9-cloning-plants`, `c9-cloning-animals`; `cloningSequence`; `er-cloning` | Covered |

## 4.6.3.3 The understanding of genetics

| Ref | Requirement (paraphrased) | Tier / Sep | Where it is covered | Status |
|---|---|---|---|---|
| 4.6.3.3 | Mendel's work and why its importance was not recognised at first. In the late 19th century chromosomes were observed; in the early 20th century genes were found on chromosomes; in the mid-20th century the structure of DNA was determined and the mechanism of gene function worked out. | Core, Sep | `c6-mendel` (Mendel's real counts), `c9-history` gallery; `historyTimeline` | Covered |

## Supporting content (4.1)

The cell, nucleus and chromosome scales (4.1.1, 4.1.2.1) support checkpoint 1. Mitosis (4.1.2.2) appears only as a comparison with meiosis, with a pointer to the Cellular Expedition. Stem cells, hormones and IVF are not taught here.

## Required practicals

There is **no AQA required practical** in 4.6. The six investigations are virtual working-scientifically tasks with simulated data. None is labelled as a required practical. The field journal says so explicitly.

## Accuracy checks made during the audit

- Chromosome numbers (46, 23 pairs, 22 autosomal pairs) and the genome size (about 3 billion base pairs per set) are stated with the right qualifiers. Not every cell has a nucleus: the app notes that red blood cells have none.
- Mendel's counts are his published F2 results (for example 5474 round : 1850 wrinkled), not idealised numbers.
- Random offspring in the simulators come from the same probability model as the Punnett square and are never adjusted towards the expected ratio. A unit test checks this.
- Single-gene trait models are stated to be simplifications.
- The model enzyme gene and its "activity" are labelled as a teaching model.
