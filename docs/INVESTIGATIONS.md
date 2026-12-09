# Investigations

**AQA 8461 sets no required practical for 4.6.** These six investigations are virtual working-scientifically tasks, and none of them is labelled as a required practical. All data are **simulated** from the app's genetics models (`js/sim/genetics.js`), with realistic random variation. Each investigation shows the banner "Simulated data — not real measurements".

## Shared structure

All six use the investigation shell (`js/labs/investigation.js`), which has 11 stages:

1. **Objective**
2. **Prediction**: multiple choice, with an explanation afterwards
3. **Variables**: classify each variable as independent, dependent or control
4. **Method**: put the shuffled steps in order
5. **Experiment**: collect readings with repeats
6. **Results**: table of means; anomalous readings can be excluded
7. **Calculations**: worked answers checked against the student's own data where possible
8. **Graph**: bar chart or line graph with a text description
9. **Conclusion**: choose the best-supported conclusion
10. **Evaluation**: judge statements as valid or not, with reasons
11. **Feedback**

Stages 6–10 stay locked until enough data has been collected. The whole investigation can be saved to the field journal.

Open them from **Tools → Investigations**, or with `?investigation=<key>`.

## Summary

| # | Key (`?investigation=`) | Title | Spec | Tier | Home stop |
|---|---|---|---|---|---|
| 1 | `dna` | DNA sequence builder: do all samples follow the pairing rule? | 4.6.1.4, 4.6.1.5 | Includes HT (complementary pairing); Sep | `c2-pairing` |
| 2 | `chromosomes` | Chromosome tracking: how does the number of pairs affect gamete variety? | 4.6.1.1, 4.6.1.2 | Core | `c3-assortment` |
| 3 | `crosses` | Genetic crosses: do offspring match Punnett square predictions? | 4.6.1.6 | Core (HT for constructing crosses) | `c6-punnett` |
| 4 | `samplesize` | Sample size: how close to 3 : 1? | 4.6.1.6 | Core | `c6-probability` |
| 5 | `mutation` | Mutation and protein function | 4.6.1.5, 4.6.2.1 | HT; Sep | `c8-lab` |
| 6 | `breeding` | Selective breeding over generations | 4.6.2.3 | Core | `c9-breeding` |

HT and Sep investigations appear in the Investigations list only on pathways where that content is shown. A direct link opens them on any pathway.

## Details

### 1. DNA sequence builder

- **Independent variable:** the DNA sample.
- **Dependent variable:** the percentage of each base.
- **Controls:** fragment length (60 bp), the same sequencing method, counting both strands.
- **Model:** random fragments from three samples that differ in A+T content. The composition is counted over both strands.
- **Pattern found:** %A ≈ %T and %C ≈ %G in every sample, while the samples differ from each other. This is Chargaff's pattern, which supports A–T and C–G pairing.
- **Calculations:** the mean percentage of A; HT: if a sample is 22% A, then G = 28%.

### 2. Chromosome tracking

- **Independent variable:** the number of chromosome pairs (1–6).
- **Dependent variable:** the number of different gametes in a sample of 32.
- **Controls:** sample size; no crossing over.
- **Model:** the meiosis function with random orientation of each pair.
- **Pattern found:** more pairs give more distinct gametes, approaching 2ⁿ. A sample of 32 cannot show them all once 2ⁿ is large.
- **Calculations:** 2⁵ = 32; 2²³ ≈ 8.4 million.

### 3. Genetic crosses

- **Independent variable:** the parents' genotypes (PP × pp, Pp × Pp, Pp × pp).
- **Dependent variable:** the percentage of white-flowered offspring.
- **Controls:** 100 offspring per cross, growing conditions, bagged flowers.
- **Model:** random offspring drawn from the same probability model as the Punnett square, never adjusted.
- **Pattern found:** means close to 0%, 25% and 50%, with differences due to chance.

### 4. Sample size

- **Independent variable:** the number of offspring counted.
- **Dependent variable:** the difference from the expected 25% white, in percentage points.
- **Controls:** Pp × Pp; the same model.
- **Pattern found:** larger samples come closer to 3 : 1, and their repeats vary less.
- **Calculations:** 14 white out of 40 = 35%, which is 10 percentage points from 25%.

### 5. Mutation and protein function (HT)

- **Independent variable:** the type and position of the mutation in the model enzyme gene.
- **Dependent variable:** the rate of product formation.
- **Controls:** substrate concentration, temperature and pH, amount of enzyme.
- **Model:** each mutant protein is computed from its sequence. Activity comes from the stated teaching model (active site Phe5–His6–Glu7) plus measurement noise.
- **Pattern found:** silent and similar changes have little or no effect. A changed active-site amino acid, or an early stop, almost abolishes activity.
- **Calculations:** the mutant rate as a percentage of the original.

### 6. Selective breeding

- **Independent variable:** how the parents are chosen (the 20 best, or 20 at random as a control).
- **Dependent variable:** mean grain yield (t/ha) over 10 generations.
- **Controls:** number of parents, population size (200), growing conditions.
- **Model:** the breeding population (10 trait loci, 16 neutral loci, one harmful recessive allele, Mendelian inheritance, no new mutations).
- **Pattern found:** in the selected line the yield rises and then levels off, while the control stays about the same. Diversity falls in both lines because only 20 parents are used each generation.
- **Calculations:** percentage increase in mean yield.

## Testing

`tests/app.mjs` opens each investigation, advances to the Experiment stage, collects readings and checks that the results table fills. All six recorded readings in the last run. Screenshots of the Graph stage are in `docs/screenshots/lab-*.jpg`.
