/**
 * The six investigations, each run in the shared investigation shell (investigation.js, reused from Botanical / Neural
 * Expedition) and each saved to the field journal. There is NO AQA required practical for this content: these are
 * virtual investigations and are never labelled as required practicals.
 *  1 invDna          DNA sequence builder: does every DNA sample follow the base-pairing rule?
 *  2 invChromosomes  Chromosome tracking: how does the number of chromosome pairs affect gamete variety?
 *  3 invCrosses      Genetic crosses: do offspring match Punnett square predictions?
 *  4 invSample       Sample size: how does the number of offspring affect how close results are to 3 : 1?
 *  5 invMutation     Mutation and protein function: how does the type of mutation affect enzyme activity?
 *  6 invBreeding     Selective breeding: how does selection change a characteristic over generations?
 * All data are produced by js/sim/genetics.js (the same model as the 3-D scenes) and are labelled as simulated.
 */
import { h, select, slider, checkbox, fmt, announce } from '../ui/dom.js';
import { runInvestigation, noiseGen, mean } from './investigation.js';
import {
  mulberry32, BASES, complement, baseComposition, simulateOffspring, analyseCross, TRAITS,
  MODEL_GENE, compareMutation, enzymeOutcome, translate, aa3, runBreeding, BREEDING_SCENARIOS
} from '../sim/genetics.js';

const seedNow = () => (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;

/* ───────────── 1. DNA sequence builder */
export const DNA_SAMPLES = { 'Sample 1 (bacterium)': 0.66, 'Sample 2 (plant)': 0.36, 'Sample 3 (human)': 0.41 }; // fraction G + C (fictional samples, realistic values)
export function sampleStrand(gc, n, rand) {
  return Array.from({ length: n }, () => { const r = rand(); return r < gc / 2 ? 'G' : r < gc ? 'C' : r < gc + (1 - gc) / 2 ? 'A' : 'T'; }).join('');
}
const INV_DNA = {
  id: 'invDna', title: 'Investigation 1 — DNA sequence builder: do all samples follow the pairing rule?', spec: ['4.6.1.5', '4.6.1.4'], sep: true, levelTag: 'Includes Higher Tier content',
  objective: 'Sequence fragments of double-stranded DNA from three samples and find out whether the amounts of each base follow a pattern.',
  background: 'DNA contains four bases: A, T, C and G. Higher Tier: on the opposite strand, A is always linked to T and C to G. If that is true, what should you find when you count the bases in a double-stranded fragment? Different species have different amounts of each base overall.',
  equipment: ['Virtual DNA sequencer (reads one strand; the partner strand is built from it)', 'Three DNA samples (fictional, with realistic compositions)', 'Results table and calculator'],
  safety: ['Virtual: no hazards.', 'Real DNA sequencing uses hazardous chemicals and is done by trained staff.', 'Ethics: human DNA samples need consent and must be kept confidential.'],
  prediction: { question: 'In a double-stranded DNA fragment, the percentage of A will be…', options: ['about the same as the percentage of T', 'about the same as the percentage of G', 'always 25%', 'different every time with no pattern'], best: 0, explain: 'Every A on one strand pairs with a T on the other, so the numbers of A and T must be equal (and C and G).' },
  variables: { 'DNA sample': 'IV', 'Percentage of each base': 'DV', 'Fragment length (60 base pairs)': 'CV', 'Same sequencing method for every fragment': 'CV', 'Counting both strands': 'CV' },
  hypothesis: 'Several fragments from each sample let you see whether the pattern is repeatable.',
  method: ['Choose a DNA sample.', 'Sequence one strand of a 60 base pair fragment.', 'Build the partner strand using the pairing rule.', 'Count each base in BOTH strands and calculate each as a percentage.', 'Repeat with at least two more fragments from the same sample.', 'Repeat for the other samples and compare the mean percentages.'],
  table: { seriesLabel: 'Sample', xLabel: 'Base', yLabel: 'Percentage of bases', yShort: '%', unit: '%', dp: 1 },
  minReadings: 24,
  experiment(el, record) {
    let sample = Object.keys(DNA_SAMPLES)[0]; const r = mulberry32(seedNow()); const out = h('div', { 'aria-live': 'polite' });
    const go = h('button', { class: 'btn primary', onclick: () => {
      const top = sampleStrand(DNA_SAMPLES[sample], 60, r); const bottom = complement(top); const c = baseComposition(top + bottom);
      for (const b of ['A', 'T', 'C', 'G']) record(b, c.pct[b], { series: sample });
      out.replaceChildren(h('p', { class: 'mono' }, 'Strand 1: ', top.slice(0, 30), '…'), h('p', { class: 'mono' }, 'Strand 2: ', bottom.slice(0, 30), '…'),
        h('p', {}, `${sample}: A ${c.pct.A}%, T ${c.pct.T}%, C ${c.pct.C}%, G ${c.pct.G}% (120 bases counted).`));
    } }, 'Sequence a 60 bp fragment');
    el.append(select({ label: 'DNA sample (independent variable)', value: sample, options: Object.keys(DNA_SAMPLES).map(k => [k, k]), onChange: v => sample = v }), go, out,
      h('p', { class: 'hint' }, 'Each click records four readings (A, T, C and G). Sequence at least two fragments of each sample.'));
  },
  calc: [
    { question: r => { const a = r.find(x => x.x === 'A'); return a ? `Mean percentage of A in ${a.series} (from ${a.values.length} fragments)?` : 'Collect data first.'; }, answer: r => r.find(x => x.x === 'A')?.mean, tol: 0.15, unit: '%', working: (r, st, a) => `Add the A percentages and divide by the number of fragments: ${fmt(a, 2)}%.` },
    { question: () => 'Higher Tier: a different DNA sample is 22% A. What percentage is G?', answer: () => 28, tol: 0, unit: '%', working: () => 'T = A = 22%, so A + T = 44%. C + G = 56%, and C = G, so G = 28%.' }
  ],
  graph: { title: 'Mean percentage of each base', yLabel: 'Mean percentage (%)', categorical: true, barLabel: x => x.series.replace(/^Sample (\d+).*$/, 'S$1') + ' ' + x.x, note: 'Bar labels: S1 = Sample 1 (bacterium), S2 = Sample 2 (plant), S3 = Sample 3 (human); then the base.' },
  conclusion: { question: 'Which conclusion is best supported?', options: ['In every sample %A ≈ %T and %C ≈ %G, although the samples differ in how much A + T they contain. This supports A pairing with T and C with G.', 'All DNA contains 25% of each base.', 'The bacterium has more DNA than the human.', 'A pairs with C and G pairs with T.'], best: 0, explain: 'Equal amounts are what complementary pairing predicts. The overall composition differs between species.' },
  evaluation: { options: [
    { text: 'Sequencing more fragments from each sample would give more reliable means.', valid: true, why: 'Valid: more repeats reduce the effect of chance differences between fragments.' },
    { text: 'A 60 bp fragment is a tiny part of a genome, so it may not represent the whole sample.', valid: true, why: 'Valid: real genomes are millions to billions of base pairs.' },
    { text: 'The partner strand was built from the pairing rule, so %A = %T will always be found here.', valid: true, why: 'Valid and important: in this model the result follows from the rule. Real evidence came from measuring the bases in DNA chemically (Chargaff, 1950).' },
    { text: 'The bases should have been counted on one strand only.', valid: false, why: 'Not valid: the pattern only holds for double-stranded DNA.' }] },
  keyPoints: ['DNA is a polymer of nucleotides with four bases.', 'HT: A pairs with T, C with G, so %A = %T and %C = %G in double-stranded DNA.', 'Different species have different overall proportions of bases.']
};

/* ───────────── 2. Chromosome tracking */
export function distinctGametes(pairs, n, rand) {
  const s = new Set(); for (let i = 0; i < n; i++) { let k = ''; for (let p = 0; p < pairs; p++) k += rand() < 0.5 ? 'M' : 'P'; s.add(k); } return s.size;
}
const INV_CHROMO = {
  id: 'invChromosomes', title: 'Investigation 2 — Chromosome tracking: how does the number of pairs affect gamete variety?', spec: ['4.6.1.2', '4.6.1.1'],
  objective: 'Track chromosomes through meiosis in model cells with different numbers of chromosome pairs, and count how many genetically different gametes appear in a sample.',
  background: 'In meiosis, one chromosome from each pair goes into each gamete. Which one (from the mother or the father) is random for every pair. More pairs means more possible combinations.',
  equipment: ['Meiosis model (the same model as the 3-D meiosis simulator)', 'Model cells with 1 to 6 chromosome pairs', 'A sample of 32 gametes each time'],
  safety: ['Virtual: no hazards.'],
  prediction: { question: 'As the number of chromosome pairs increases, the number of different gametes in a sample of 32 will…', options: ['increase', 'decrease', 'stay the same', 'always be 4'], best: 0, explain: 'Each extra pair doubles the number of possible combinations (2ⁿ).' },
  variables: { 'Number of chromosome pairs': 'IV', 'Number of different gametes in the sample': 'DV', 'Sample size (32 gametes)': 'CV', 'No crossing over': 'CV' },
  method: ['Choose the number of chromosome pairs in the model cell.', 'Make a sample of 32 gametes by meiosis.', 'Track which chromosome of each pair every gamete received.', 'Count how many different combinations appear.', 'Repeat three times for each number of pairs.', 'Compare with the number of possible combinations, 2ⁿ.'],
  table: { xLabel: 'Chromosome pairs', yLabel: 'Different gametes in a sample of 32', yShort: 'Different', unit: '', dp: 0 },
  minReadings: 12,
  experiment(el, record) {
    let pairs = 1; const r = mulberry32(seedNow()); const out = h('p', { class: 'reading', 'aria-live': 'polite' });
    el.append(slider({ label: 'Chromosome pairs (independent variable)', min: 1, max: 6, value: 1, onInput: v => pairs = +v }),
      h('button', { class: 'btn primary', onclick: () => { const d = distinctGametes(pairs, 32, r); record(pairs, d); out.textContent = `${pairs} pair${pairs > 1 ? 's' : ''}: ${d} different gametes found (${2 ** pairs} possible).`; } }, 'Make 32 gametes'), out,
      h('p', { class: 'hint' }, 'Tip: the 3-D meiosis scene shows the same process for 3 pairs.'));
  },
  calc: [
    { question: () => 'How many different combinations are possible with 5 pairs (2⁵)?', answer: () => 32, tol: 0, unit: 'combinations', working: () => '2 × 2 × 2 × 2 × 2 = 32.' },
    { question: () => 'Humans have 23 pairs. Calculate 2²³ in millions (1 d.p.).', answer: () => 8.4, tol: 0.05, unit: 'million', working: () => '2²³ = 8 388 608 ≈ 8.4 million.' }
  ],
  graph: { title: 'Different gametes in a sample of 32', xLabel: 'Number of chromosome pairs', yLabel: 'Mean number of different gametes', curve: true, xMin: 0 },
  conclusion: { question: 'Which conclusion is best supported?', options: ['More pairs give more different gametes. With few pairs every combination appears; with many pairs a sample of 32 cannot show them all, because the number possible (2ⁿ) grows very fast.', 'The number of different gametes equals the number of pairs.', 'Meiosis makes identical gametes.', 'Gamete variety does not depend on chromosomes.'], best: 0, explain: 'The curve levels off near 32 because the sample size limits the count.' },
  evaluation: { options: [
    { text: 'A sample of only 32 gametes limits how many different gametes can be found.', valid: true, why: 'Valid: with 5 or 6 pairs, there are more possibilities than gametes sampled.' },
    { text: 'The model ignores crossing over, which would make even more combinations.', valid: true, why: 'Valid: crossing over (beyond GCSE) adds further variation.' },
    { text: 'Each chromosome pair was given only one gene, which is unrealistic.', valid: true, why: 'Valid: real chromosomes carry hundreds or thousands of genes.' },
    { text: 'The gametes should all be identical.', valid: false, why: 'Not valid: meiosis makes genetically different gametes.' }] },
  keyPoints: ['Meiosis makes genetically different gametes, each with one chromosome from each pair.', 'With n pairs there are 2ⁿ combinations — about 8.4 million for humans.', 'Fertilisation then combines two gametes, adding more variation.']
};

/* ───────────── 3. Genetic crosses */
const CROSSES = { 'PP × pp': ['PP', 'pp'], 'Pp × Pp': ['Pp', 'Pp'], 'Pp × pp': ['Pp', 'pp'] };
const INV_CROSSES = {
  id: 'invCrosses', title: 'Investigation 3 — Genetic crosses: do offspring match Punnett square predictions?', spec: ['4.6.1.6'],
  objective: 'Cross pea plants with different genotypes and compare the percentage of white-flowered offspring with the Punnett square prediction.',
  background: 'Flower colour in peas is controlled by one gene: P (purple) is dominant and p (white) is recessive. A Punnett square predicts the probability of each genotype.',
  equipment: ['Virtual pea plants with known genotypes', 'Paintbrush for transferring pollen (virtual)', 'Bags to stop unwanted pollination (virtual)', '100 offspring grown from each cross'],
  safety: ['Virtual: no hazards.', 'In a real investigation, wash hands after handling plants and soil.'],
  prediction: { question: 'Which cross will give about 50% white-flowered offspring?', options: ['Pp × pp', 'Pp × Pp', 'PP × pp', 'None of them'], best: 0, explain: 'Pp × pp → Pp, Pp, pp, pp: half white.' },
  variables: { 'Genotypes of the parents': 'IV', 'Percentage of offspring with white flowers': 'DV', 'Number of offspring per cross (100)': 'CV', 'Growing conditions': 'CV', 'Preventing unwanted pollination': 'CV' },
  method: ['Draw a Punnett square for each cross and predict the percentage of white offspring.', 'Transfer pollen from one parent to the other, then cover the flowers with a bag.', 'Collect and plant the seeds.', 'When the plants flower, count purple and white.', 'Calculate the percentage white.', 'Repeat each cross three times and compare the mean with your prediction.'],
  table: { xLabel: 'Cross', yLabel: 'Offspring with white flowers', yShort: '% white', unit: '%', dp: 0 },
  minReadings: 9,
  experiment(el, record, { app }) {
    let cross = 'Pp × Pp'; const r = mulberry32(seedNow()); const out = h('p', { class: 'reading', 'aria-live': 'polite' });
    el.append(select({ label: 'Cross (independent variable)', value: cross, options: Object.keys(CROSSES).map(k => [k, k]), onChange: v => cross = v }),
      h('button', { class: 'btn primary', onclick: () => { const [a, b] = CROSSES[cross]; const s = simulateOffspring(a, b, 100, r, 'flower'); const w = s.phenotypes['white flowers'] || 0; record(cross, w); out.textContent = `${cross}: ${100 - w} purple, ${w} white → ${w}% white.`; app.envSet?.('garden', { trait: 'flower', p1: a, p2: b, n: 100 }); } }, 'Grow 100 offspring'), out);
  },
  calc: [
    { question: () => 'Use a Punnett square: what percentage of the offspring of Pp × Pp are expected to be white?', answer: () => 25, tol: 0, unit: '%', working: () => 'PP, Pp, Pp, pp → 1 in 4 = 25%.' },
    { question: r => { const x = r.find(z => z.x === 'Pp × Pp'); return x ? `Your mean for Pp × Pp was ${fmt(x.mean, 1)}%. Calculate the difference from the expected 25% (percentage points, 1 d.p., always positive).` : 'Collect Pp × Pp data first.'; }, answer: r => { const x = r.find(z => z.x === 'Pp × Pp'); return x ? Math.abs(x.mean - 25) : NaN; }, tol: 0.15, unit: 'points', working: (r, st, a) => `|mean − 25| = ${fmt(a, 1)} percentage points.` }
  ],
  graph: { title: 'Mean percentage of white-flowered offspring', yLabel: 'Mean % white', categorical: true },
  conclusion: { question: 'Which conclusion is best supported?', prompt: r => 'Expected: PP × pp 0%, Pp × Pp 25%, Pp × pp 50%. Your means: ' + r.map(x => `${x.x} ${fmt(x.mean, 1)}%`).join('; ') + '.',
    options: ['The results are close to the Punnett square predictions; differences are small and due to chance.', 'The Punnett square is wrong because the results were not exact.', 'Dominant alleles are more common, so most offspring are purple.', 'Each cross gave exactly the expected numbers.'], best: 0, explain: 'Predictions are probabilities. Small random differences are expected.' },
  evaluation: { options: [
    { text: 'Repeating each cross and using larger numbers of offspring gives more reliable means.', valid: true, why: 'Valid.' },
    { text: 'Covering the flowers prevents pollen from other plants affecting the results.', valid: true, why: 'Valid: it controls an important variable.' },
    { text: 'PP × pp gave 0% white because white alleles were destroyed.', valid: false, why: 'Not valid: the offspring are all Pp; the p allele is hidden, not destroyed.' }] },
  keyPoints: ['Punnett squares predict probabilities, not exact numbers.', 'Pp × Pp → 3 : 1; Pp × pp → 1 : 1; PP × pp → all dominant phenotype (all Pp).']
};

/* ───────────── 4. Sample size */
const SIZES = [4, 10, 40, 100, 400, 1000];
const INV_SAMPLE = {
  id: 'invSample', title: 'Investigation 4 — Sample size: how close to 3 : 1?', spec: ['4.6.1.6'],
  objective: 'Find out how the number of offspring counted affects how close the result of a Pp × Pp cross is to the expected 25% white.',
  background: 'Each offspring is a separate chance event, like tossing a coin. Small samples can be far from the expected ratio by chance.',
  equipment: ['Virtual Pp × Pp pea cross', 'Counter for purple and white offspring'],
  safety: ['Virtual: no hazards.'],
  prediction: { question: 'As the sample size increases, the difference between the observed and expected percentage will…', options: ['get smaller', 'get larger', 'stay the same', 'become zero for every sample over 10'], best: 0, explain: 'Chance effects average out in larger samples.' },
  variables: { 'Number of offspring counted': 'IV', 'Difference from 25% white (percentage points)': 'DV', 'Parents (Pp × Pp)': 'CV', 'Same model and conditions': 'CV' },
  method: ['Choose a sample size.', 'Grow that number of offspring from a Pp × Pp cross.', 'Count the white-flowered offspring and calculate the percentage.', 'Calculate the difference from 25%.', 'Repeat five times for each sample size.', 'Compare the means and the ranges.'],
  table: { xLabel: 'Number of offspring', yLabel: 'Difference from 25% white', yShort: 'Difference', unit: 'percentage points', dp: 1 },
  minReadings: 18,
  experiment(el, record) {
    let n = 10; const r = mulberry32(seedNow()); const out = h('p', { class: 'reading', 'aria-live': 'polite' });
    el.append(select({ label: 'Number of offspring (independent variable)', value: n, options: SIZES.map(x => [x, x]), onChange: v => n = +v }),
      h('button', { class: 'btn primary', onclick: () => { const s = simulateOffspring('Pp', 'Pp', n, r, 'flower'); const w = s.phenotypes['white flowers'] || 0; const pc = 100 * w / n; const d = Math.round(Math.abs(pc - 25) * 10) / 10; record(n, d); out.textContent = `n = ${n}: ${w} white (${fmt(pc, 1)}%) → ${fmt(d, 1)} points from 25%.`; } }, 'Grow offspring'), out);
  },
  calc: [
    { question: () => 'A sample of 40 offspring had 14 white. Calculate the percentage white.', answer: () => 35, tol: 0, unit: '%', working: () => '14 ÷ 40 × 100 = 35%.' },
    { question: () => 'For the same sample, what is the difference from the expected 25%?', answer: () => 10, tol: 0, unit: 'percentage points', working: () => '35 − 25 = 10 percentage points.' }
  ],
  graph: { title: 'Mean difference from the expected 25% white', yLabel: 'Mean difference (percentage points)', categorical: true },
  conclusion: { question: 'Which conclusion is best supported?', options: ['Larger samples give results closer to the expected ratio, and the repeats vary less.', 'Small samples are more accurate.', 'Sample size has no effect on how close the result is.', 'Only samples of exactly 4 show the true ratio.'], best: 0, explain: 'The range between repeats also shrinks as n increases, so large samples are more repeatable.' },
  evaluation: { options: [
    { text: 'Five repeats of each sample size allow the spread of results to be compared.', valid: true, why: 'Valid.' },
    { text: 'The bar chart treats sample size as categories; a log scale would show the trend more clearly.', valid: true, why: 'Valid: sample sizes increase unevenly.' },
    { text: 'A family with 4 children must contain exactly one with the recessive phenotype.', valid: false, why: 'Not valid: that is the misconception this investigation tests.' }] },
  keyPoints: ['Genetic ratios are probabilities.', 'Larger samples are closer to the expected ratio and more repeatable.']
};

/* ───────────── 5. Mutation and protein function */
export const MUTANTS = {
  'Silent (triplet 6, CAT → CAC)': 'ATGGCTAAAGGCTTCCACGAATGGCTGTCTGGTCGCGACTAA',
  'Similar amino acid (triplet 13, Asp → Glu)': 'ATGGCTAAAGGCTTCCATGAATGGCTGTCTGGTCGCGAGTAA',
  'Different amino acid away from site (triplet 11, Gly → Arg)': 'ATGGCTAAAGGCTTCCATGAATGGCTGTCTCGTCGCGACTAA',
  'Different amino acid in the active site (triplet 6, His → Arg)': 'ATGGCTAAAGGCTTCCGTGAATGGCTGTCTGGTCGCGACTAA',
  'Early stop (triplet 8, TGG → TGA)': 'ATGGCTAAAGGCTTCCATGAATGACTGTCTGGTCGCGACTAA'
};
const INV_MUT = {
  id: 'invMutation', title: 'Investigation 5 — Mutation and protein function', spec: ['4.6.1.5', '4.6.2.1'], sep: true, levelTag: 'Higher Tier',
  objective: 'Test how different single-base mutations in the model enzyme gene affect the rate at which the enzyme makes product.',
  background: 'A gene’s base sequence sets the order of amino acids. The chain folds into a shape; the enzyme’s active site must fit its substrate. Rate of reaction is measured as product formed per minute (model).',
  equipment: ['Model enzyme gene (42 bases, 13 amino acids) and four mutants', 'Virtual cells that make each enzyme', 'Substrate solution and a product sensor (model)'],
  safety: ['Virtual: no hazards.', 'Real enzyme work: wear eye protection; some substrates are irritants.'],
  prediction: { question: 'Which mutation is most likely to stop the enzyme working?', options: ['A changed amino acid in the active site', 'A silent mutation', 'A similar amino acid far from the active site', 'All mutations equally'], best: 0, explain: 'The active site’s shape must fit the substrate.' },
  variables: { 'Type and position of the mutation': 'IV', 'Rate of product formation': 'DV', 'Substrate concentration': 'CV', 'Temperature and pH': 'CV', 'Amount of enzyme': 'CV' },
  method: ['Make the enzyme from the original gene and measure the rate of product formation.', 'Make each mutant gene’s enzyme in turn.', 'Keep substrate concentration, temperature, pH and amount of enzyme the same.', 'Measure the rate three times for each enzyme.', 'Calculate the mean rate as a percentage of the original enzyme.'],
  table: { xLabel: 'Enzyme', yLabel: 'Rate of product formation', yShort: 'Rate', unit: 'units/min', dp: 1 },
  minReadings: 12,
  experiment(el, record) {
    const noise = noiseGen(seedNow()); let m = 'Original gene'; const out = h('div', { 'aria-live': 'polite' });
    const opts = [['Original gene', 'Original gene'], ...Object.keys(MUTANTS).map(k => [k, k])];
    el.append(select({ label: 'Enzyme (independent variable)', value: m, options: opts, onChange: v => m = v }),
      h('button', { class: 'btn primary', onclick: () => {
        const seq = MUTANTS[m] || MODEL_GENE; const cmp = compareMutation(MODEL_GENE, seq); const res = enzymeOutcome(cmp);
        const rate = Math.max(0, Math.round((20 * res.activity + noise(0.6)) * 10) / 10); record(m === 'Original gene' ? 'Original' : m.split(' (')[0], rate);
        out.replaceChildren(h('p', {}, `${m}: protein ${translate(seq).aa.map(aa3).join('–')}`), h('p', { class: 'reading' }, `Rate = ${fmt(rate, 1)} units/min. ${res.text}`));
      } }, 'Measure rate'), out);
  },
  calc: [
    { question: r => { const o = r.find(x => x.x === 'Original'); const s = r.find(x => /active site/.test(x.x)); return o && s ? `Calculate the active-site mutant’s mean rate as a percentage of the original (${fmt(s.mean, 2)} ÷ ${fmt(o.mean, 2)} × 100).` : 'Measure the original and the active-site mutant first.'; }, answer: r => { const o = r.find(x => x.x === 'Original'); const s = r.find(x => /active site/.test(x.x)); return o && s ? 100 * s.mean / o.mean : NaN; }, tol: 1, unit: '%', working: (r, st, a) => `≈ ${fmt(a, 0)}% of the original rate.` }
  ],
  graph: { title: 'Mean rate of product formation', yLabel: 'Mean rate (units/min)', categorical: true },
  conclusion: { question: 'Which conclusion is best supported?', options: ['Silent and similar changes had little or no effect; a change in the active site or an early stop almost stopped the enzyme, because its shape no longer fits the substrate.', 'Every mutation stopped the enzyme.', 'Mutations make enzymes work faster.', 'The position of a mutation does not matter.'], best: 0, explain: 'Most mutations have little or no effect; a few change the protein’s shape.' },
  evaluation: { options: [
    { text: 'This is a model: real effects of a mutation depend on the protein and must be measured.', valid: true, why: 'Valid.' },
    { text: 'Three repeats for each enzyme show whether differences are bigger than the variation in measurements.', valid: true, why: 'Valid.' },
    { text: 'A silent mutation changes the amino acid sequence.', valid: false, why: 'Not valid: it changes a triplet but not the amino acid.' }] },
  keyPoints: ['Base sequence → amino acid order → folding → shape → function.', 'Most mutations do not alter the protein, or only slightly; a few change its shape and stop it working.']
};

/* ───────────── 6. Selective breeding */
const INV_BREED = {
  id: 'invBreeding', title: 'Investigation 6 — Selective breeding over generations', spec: ['4.6.2.3'],
  objective: 'Compare the mean grain yield of wheat over ten generations when the best plants are chosen as parents, and when parents are chosen at random (control).',
  background: 'Selective breeding chooses parents with the desired characteristic from a varied population, and repeats over many generations. Yield depends on many genes and the environment.',
  equipment: ['Virtual wheat population (200 plants)', 'Yield measurement for each plant (t/ha)', 'Ten generations of breeding'],
  safety: ['Virtual: no hazards.', 'Ethics: in animal breeding, welfare must be considered (e.g. inherited defects from inbreeding).'],
  prediction: { question: 'Over ten generations, the mean yield of the selected line will…', options: ['increase, then rise more slowly', 'stay the same', 'decrease', 'jump to the maximum in one generation'], best: 0, explain: 'Selection increases the frequency of useful alleles, but variation is used up over time.' },
  variables: { 'Method of choosing parents (selected or random)': 'IV', 'Mean grain yield': 'DV', 'Number of parents chosen (20)': 'CV', 'Population size (200)': 'CV', 'Growing conditions': 'CV' },
  method: ['Measure the yield of every plant in the starting population.', 'Choose the 20 highest-yielding plants as parents.', 'Breed them and grow the offspring.', 'Measure the mean yield of the new generation.', 'Repeat for ten generations.', 'Run a control line where 20 parents are chosen at random.'],
  table: { seriesLabel: 'Line', xLabel: 'Generation', yLabel: 'Mean grain yield', yShort: 'Mean yield', unit: 't/ha', dp: 2 },
  minReadings: 22,
  experiment(el, record) {
    let k = 0; const out = h('p', { class: 'reading', 'aria-live': 'polite' });
    el.append(h('button', { class: 'btn primary', onclick: () => {
      const seed = 100 + k++ * 17;
      const a = runBreeding({ scenario: 'wheat', generations: 10, parents: 20, select: true, seed });
      const b = runBreeding({ scenario: 'wheat', generations: 10, parents: 20, select: false, seed });
      a.history.forEach(x => record(x.gen, Math.round(x.mean * 100) / 100, { series: 'Selected' }));
      b.history.forEach(x => record(x.gen, Math.round(x.mean * 100) / 100, { series: 'Random (control)' }));
      out.textContent = `Run ${k}: selected line ${fmt(a.history[0].mean, 2)} → ${fmt(a.history.at(-1).mean, 2)} t/ha; control ${fmt(b.history[0].mean, 2)} → ${fmt(b.history.at(-1).mean, 2)} t/ha. Diversity in the selected line fell to ${Math.round(100 * a.history.at(-1).diversity / a.history[0].diversity)}% of the start.`;
    } }, 'Breed ten generations (both lines)'), out, h('p', { class: 'hint' }, 'Each run uses a new starting population. Do at least two runs so each generation has repeats.'));
  },
  calc: [
    { question: r => { const g0 = r.find(x => x.series === 'Selected' && +x.x === 0), g10 = r.find(x => x.series === 'Selected' && +x.x === 10); return g0 && g10 ? `Calculate the percentage increase in mean yield of the selected line from generation 0 (${fmt(g0.mean, 2)}) to 10 (${fmt(g10.mean, 2)}), to the nearest whole number.` : 'Breed first.'; }, answer: r => { const g0 = r.find(x => x.series === 'Selected' && +x.x === 0), g10 = r.find(x => x.series === 'Selected' && +x.x === 10); return g0 && g10 ? (g10.mean - g0.mean) / g0.mean * 100 : NaN; }, tol: 1, unit: '%', working: (r, st, a) => `(new − old) ÷ old × 100 = ${fmt(a, 0)}%.` }
  ],
  graph: { title: 'Mean grain yield over generations', xLabel: 'Generation', yLabel: 'Mean yield (t/ha)', curve: true, xMin: 0 },
  conclusion: { question: 'Which conclusion is best supported?', options: ['Choosing the best parents increased mean yield over generations, while the random control stayed about the same; the increase slowed as variation was used up.', 'Random breeding increases yield just as much.', 'Selective breeding creates new alleles for high yield.', 'Yield is not inherited.'], best: 0, explain: 'Selection acts on existing variation. The control shows the change is due to selection, not chance.' },
  evaluation: { options: [
    { text: 'The control line shows that the increase was caused by selection.', valid: true, why: 'Valid: it is a comparison with everything else kept the same.' },
    { text: 'Reduced diversity means a new disease could affect the whole crop.', valid: true, why: 'Valid: a risk of selective breeding.' },
    { text: 'Real breeding programmes take many years per generation for some species.', valid: true, why: 'Valid: the model speeds up time.' },
    { text: 'Selective breeding can add a gene from another species.', valid: false, why: 'Not valid: that needs genetic engineering.' }] },
  keyPoints: ['Selective breeding: choose, breed, repeat over many generations.', 'It reduces genetic variation and can lead to inbreeding, making some breeds prone to disease or inherited defects.']
};

export const INVESTIGATIONS = { invDna: INV_DNA, invChromosomes: INV_CHROMO, invCrosses: INV_CROSSES, invSample: INV_SAMPLE, invMutation: INV_MUT, invBreeding: INV_BREED };
export function openInvestigation(id, app) { return runInvestigation(INVESTIGATIONS[id], app); }
