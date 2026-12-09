/**
 * Genetic Expedition — shared simulation core (pure functions, no DOM, no Three.js).
 * Every scene, activity, investigation and assessment answer that involves sequences, chromosomes,
 * crosses or populations is computed here, so the animations, numbers and answer keys always agree.
 * Unit-tested in tests/genetics.test.mjs.
 */

/* ───────────────────────── seeded random numbers */
/** mulberry32: small, fast, reproducible PRNG. Returns a function giving floats in [0, 1). */
export function mulberry32(seed = 1) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Standard normal deviate from a PRNG (Box–Muller). */
export function gauss(rand) { let u = 0; while (u === 0) u = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand()); }

/* ───────────────────────── DNA bases and complementary pairing */
export const BASES = ['A', 'T', 'C', 'G'];
export const BASE_NAMES = { A: 'adenine', T: 'thymine', C: 'cytosine', G: 'guanine', U: 'uracil' };
export const PURINES = new Set(['A', 'G']); // two-ring bases (enrichment)
const DNA_PAIR = { A: 'T', T: 'A', C: 'G', G: 'C' };
const RNA_PAIR = { A: 'U', T: 'A', C: 'G', G: 'C' }; // DNA template base → RNA base
/** Hydrogen bonds per base pair (enrichment): A–T 2, C–G 3. */
export const H_BONDS = { AT: 2, TA: 2, CG: 3, GC: 3 };

export const clean = s => String(s || '').toUpperCase().replace(/[^ACGTU]/g, '');
export const isDNA = s => /^[ACGT]+$/.test(s);
export const isRNA = s => /^[ACGU]+$/.test(s);
/** Complementary DNA strand, base by base, written in the same left-to-right order (aligned under the original). */
export function complement(seq) { return clean(seq).split('').map(b => { if (!DNA_PAIR[b]) throw new Error('Not a DNA base: ' + b); return DNA_PAIR[b]; }).join(''); }
export function reverseComplement(seq) { return complement(seq).split('').reverse().join(''); }
export function pairsCorrectly(a, b) { return DNA_PAIR[a] === b; }
/** Check a learner's bottom strand against a top strand. Returns per-position results and a count. */
export function checkPairs(top, bottom) {
  const t = clean(top), b = clean(bottom);
  const results = t.split('').map((x, i) => ({ i, top: x, bottom: b[i] || '', ok: DNA_PAIR[x] === b[i] }));
  return { results, correct: results.filter(r => r.ok).length, total: t.length };
}
/** Base composition: counts and percentages (1 d.p.). In double-stranded DNA %A = %T and %C = %G (Chargaff). */
export function baseComposition(seq) {
  const s = clean(seq); const n = s.length || 1;
  const counts = { A: 0, T: 0, C: 0, G: 0, U: 0 };
  for (const b of s) counts[b]++;
  const pct = Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, Math.round(v / n * 1000) / 10]));
  return { length: s.length, counts, pct, gc: Math.round((counts.G + counts.C) / n * 1000) / 10 };
}
/** Composition of a double-stranded molecule given one strand. */
export function doubleStrandComposition(strand) { return baseComposition(clean(strand) + complement(strand)); }

/* ───────────────────────── transcription (HT simple description; detail is enrichment) */
/**
 * Conventions used throughout (and printed in the interface):
 *  - coding strand: written 5′→3′; same sequence as the RNA copy except T in DNA ↔ U in RNA.
 *  - template strand: the complementary strand, written aligned underneath (3′→5′ left to right).
 *  - RNA copy (mRNA — the name is beyond the AQA specification): complementary to the template, 5′→3′.
 */
export function transcribeTemplate(template) { return clean(template).split('').map(b => RNA_PAIR[b]).join(''); }
export function codingToRNA(coding) { return clean(coding).replace(/T/g, 'U'); }
export function templateFromCoding(coding) { return complement(coding); }

/* ───────────────────────── the genetic code (standard code, NCBI table 1) */
const ORDER = 'UCAG';
const AA_STRING = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
export const AMINO = {
  A: ['Ala', 'alanine'], R: ['Arg', 'arginine'], N: ['Asn', 'asparagine'], D: ['Asp', 'aspartic acid'], C: ['Cys', 'cysteine'],
  Q: ['Gln', 'glutamine'], E: ['Glu', 'glutamic acid'], G: ['Gly', 'glycine'], H: ['His', 'histidine'], I: ['Ile', 'isoleucine'],
  L: ['Leu', 'leucine'], K: ['Lys', 'lysine'], M: ['Met', 'methionine'], F: ['Phe', 'phenylalanine'], P: ['Pro', 'proline'],
  S: ['Ser', 'serine'], T: ['Thr', 'threonine'], W: ['Trp', 'tryptophan'], Y: ['Tyr', 'tyrosine'], V: ['Val', 'valine'], '*': ['Stop', 'stop signal']
};
/** Broad chemical groups (used to judge whether a substitution is "similar"; a simplification). */
export const AA_CLASS = { A: 'hydrophobic', V: 'hydrophobic', L: 'hydrophobic', I: 'hydrophobic', M: 'hydrophobic', F: 'hydrophobic', W: 'hydrophobic', P: 'special', G: 'special', C: 'special',
  S: 'polar', T: 'polar', N: 'polar', Q: 'polar', Y: 'polar', H: 'positive', K: 'positive', R: 'positive', D: 'negative', E: 'negative' };
export const CODON_TABLE = {};
for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) CODON_TABLE[ORDER[i] + ORDER[j] + ORDER[k]] = AA_STRING[16 * i + 4 * j + k];
export const START = 'AUG';
export const STOPS = ['UAA', 'UAG', 'UGA'];
export function codonToAA(codon) { const c = clean(codon).replace(/T/g, 'U'); const a = CODON_TABLE[c]; if (!a) throw new Error('Not a codon: ' + codon); return a; }
export const aa3 = a => AMINO[a][0];
/** Split into triplets from a given offset. */
export function triplets(seq, offset = 0) { const s = clean(seq); const out = []; for (let i = offset; i + 3 <= s.length; i += 3) out.push(s.slice(i, i + 3)); return out; }
/**
 * Translate an RNA (or coding-strand DNA) sequence.
 * fromStart: begin at the first AUG; otherwise read from position 0.
 * Returns { aa: ['M','A',...] (without the stop), codons, start, stop (codon or null), complete (stop reached) }.
 */
export function translate(seq, { fromStart = true } = {}) {
  const r = clean(seq).replace(/T/g, 'U');
  const start = fromStart ? r.indexOf(START) : 0;
  if (start < 0) return { aa: [], codons: [], start: -1, stop: null, complete: false };
  const aa = [], codons = []; let stop = null;
  for (let i = start; i + 3 <= r.length; i += 3) {
    const c = r.slice(i, i + 3); const a = CODON_TABLE[c];
    if (a === '*') { stop = c; break; }
    aa.push(a); codons.push(c);
  }
  return { aa, codons, start, stop, complete: !!stop };
}
export const aaString = list => list.map(aa3).join('–');

/* ───────────────────────── mutations: changes to the sequence itself */
export function substitute(seq, i, base) { const s = clean(seq); if (i < 0 || i >= s.length) throw new Error('Position out of range'); return s.slice(0, i) + clean(base)[0] + s.slice(i + 1); }
export function insertBase(seq, i, base) { const s = clean(seq); return s.slice(0, i) + clean(base) + s.slice(i); }
export function deleteBase(seq, i, n = 1) { const s = clean(seq); return s.slice(0, i) + s.slice(i + n); }
/**
 * Compare the proteins coded by an original and a mutated coding sequence (both read from their first start codon).
 * kind: 'none' | 'silent' | 'missense' | 'nonsense' | 'frameshift' | 'inframe' | 'startLost' | 'stopLost'
 */
export function compareMutation(original, mutated) {
  const o = translate(original), m = translate(mutated);
  const lenDiff = clean(mutated).length - clean(original).length;
  const changes = [];
  const n = Math.max(o.aa.length, m.aa.length);
  for (let i = 0; i < n; i++) if (o.aa[i] !== m.aa[i]) changes.push({ pos: i + 1, from: o.aa[i] ?? null, to: m.aa[i] ?? null });
  let kind;
  if (clean(original) === clean(mutated)) kind = 'none';
  else if (m.start < 0 || (o.start >= 0 && m.start !== o.start)) kind = 'startLost';
  else if (lenDiff % 3 !== 0) kind = 'frameshift';
  else if (lenDiff !== 0) kind = 'inframe';
  else if (!changes.length) kind = 'silent';
  else if (m.aa.length < o.aa.length && m.complete) kind = 'nonsense';
  else if (!m.complete && o.complete) kind = 'stopLost';
  else kind = 'missense';
  const similar = kind === 'missense' && changes.length === 1 && changes[0].from && changes[0].to && AA_CLASS[changes[0].from] === AA_CLASS[changes[0].to];
  return { kind, original: o, mutated: m, changes, lengthChange: m.aa.length - o.aa.length, similar };
}

/* ───────────────────────── a representative gene and its enzyme (fictional model for learning) */
/**
 * "Model enzyme" gene: a short fictional coding sequence (real enzymes are hundreds of amino acids long).
 * Codons (coding strand, 5′→3′): ATG GCT AAA GGC TTC CAT GAA TGG CTG TCT GGT CGC GAC TAA
 * Protein:                     Met Ala Lys Gly Phe His Glu Trp Leu Ser Gly Arg Asp (stop)
 * In the model, Phe5, His6 and Glu7 line the active site; the rest hold the shape.
 */
export const MODEL_GENE = 'ATGGCTAAAGGCTTCCATGAATGGCTGTCTGGTCGCGACTAA';
export const ACTIVE_SITE = [5, 6, 7]; // amino-acid positions (1-based)
/**
 * Model consequence for the enzyme. Explicitly a teaching model: real effects cannot be predicted this simply.
 * Returns { activity: 0–1, shape: 'normal'|'slightly changed'|'changed'|'none', fits: bool, text }.
 */
export function enzymeOutcome(cmp) {
  const k = cmp.kind;
  if (k === 'none' || k === 'silent') return { activity: 1, shape: 'normal', fits: true, text: k === 'none' ? 'Unchanged sequence: normal enzyme.' : 'Silent: a different codon for the same amino acid, so the protein is identical and the enzyme works normally.' };
  if (k === 'startLost') return { activity: 0, shape: 'none', fits: false, text: 'The start codon is lost in this model, so this protein is not made.' };
  if (k === 'frameshift') return { activity: 0, shape: 'none', fits: false, text: 'Frameshift: every codon after the change is read differently, so the amino-acid sequence changes from that point (often reaching an early stop). The protein cannot fold into the working shape.' };
  if (k === 'nonsense') return { activity: 0, shape: 'none', fits: false, text: 'A new stop codon ends the chain early. The short chain cannot fold into the working shape.' };
  if (k === 'stopLost') return { activity: 0.3, shape: 'changed', fits: false, text: 'The stop codon is lost, so extra amino acids are added; in this model the shape is disrupted.' };
  if (k === 'inframe') return { activity: 0.3, shape: 'changed', fits: false, text: 'Whole codons were added or removed: the reading frame is kept, but amino acids are gained or lost, changing the shape in this model.' };
  // missense
  const c = cmp.changes[0];
  const atSite = cmp.changes.some(x => ACTIVE_SITE.includes(x.pos));
  if (atSite) return { activity: 0.05, shape: 'changed', fits: false, text: `${aa3(c.from)}${c.pos} → ${aa3(c.to)}: this amino acid lines the active site in the model, so the active site changes shape and the substrate no longer fits.` };
  if (cmp.similar) return { activity: 0.95, shape: 'normal', fits: true, text: `${aa3(c.from)}${c.pos} → ${aa3(c.to)}: a similar amino acid away from the active site. In this model the shape and activity are hardly affected.` };
  return { activity: 0.55, shape: 'slightly changed', fits: true, text: `${aa3(c.from)}${c.pos} → ${aa3(c.to)}: a different kind of amino acid away from the active site. In this model the shape changes slightly and the enzyme works less well.` };
}

/* ───────────────────────── single-gene inheritance */
/** Trait definitions: alleles, which is dominant and phenotype names. Simplified single-gene models (stated in the UI). */
export const TRAITS = {
  flower: { name: 'Pea flower colour', gene: 'flower colour', dom: 'P', rec: 'p', domPh: 'purple flowers', recPh: 'white flowers', organism: 'pea plant' },
  seed: { name: 'Pea seed shape', gene: 'seed shape', dom: 'R', rec: 'r', domPh: 'round seeds', recPh: 'wrinkled seeds', organism: 'pea plant' },
  height: { name: 'Pea plant height', gene: 'stem length', dom: 'T', rec: 't', domPh: 'tall', recPh: 'short (dwarf)', organism: 'pea plant' },
  fur: { name: 'Mouse fur colour', gene: 'fur colour', dom: 'B', rec: 'b', domPh: 'black fur', recPh: 'brown fur', organism: 'mouse' },
  cf: { name: 'Cystic fibrosis', gene: 'CFTR (simplified)', dom: 'F', rec: 'f', domPh: 'does not have cystic fibrosis', recPh: 'has cystic fibrosis', organism: 'human', disorder: 'recessive' },
  poly: { name: 'Polydactyly', gene: 'digit number (simplified)', dom: 'D', rec: 'd', domPh: 'has polydactyly', recPh: 'five digits on each hand and foot', organism: 'human', disorder: 'dominant' }
};
/** Normalise a two-allele genotype: dominant (upper case) first; X before Y for sex chromosomes. */
export function normGenotype(a, b) {
  const rank = x => x === 'Y' ? 3 : x === 'X' ? 2 : x === x.toUpperCase() ? 0 : 1;
  return rank(a) <= rank(b) ? a + b : b + a;
}
export function alleles(genotype) { const g = String(genotype); if (g.length !== 2) throw new Error('Genotype must be two alleles: ' + genotype); return [g[0], g[1]]; }
/** Gametes from one parent: each gamete gets ONE allele of the pair, each with probability ½. Returns [{allele, p}]. */
export function gametes(genotype) {
  const [a, b] = alleles(genotype);
  return a === b ? [{ allele: a, p: 1 }] : [{ allele: a, p: 0.5 }, { allele: b, p: 0.5 }];
}
export function isHomozygous(g) { const [a, b] = alleles(g); return a === b; }
export function phenotypeOf(genotype, trait) {
  const t = typeof trait === 'string' ? TRAITS[trait] : trait;
  if (t === 'sex' || trait === 'sex') return genotype.includes('Y') ? 'male (XY)' : 'female (XX)';
  return genotype.includes(t.dom) ? t.domPh : t.recPh;
}
/** Punnett square built from the parents' alleles (always 2 × 2 with the alleles shown, as in GCSE diagrams). */
export function punnett(p1, p2) {
  const rows = alleles(p1), cols = alleles(p2);
  const cells = rows.map(r => cols.map(c => normGenotype(r, c)));
  return { rows, cols, cells };
}
export function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }
export function reduceRatio(nums) { const g = nums.filter(x => x > 0).reduce((a, b) => gcd(a, b), 0) || 1; return nums.map(x => x / g); }
export function fraction(k, n) { if (k === 0) return '0'; if (k === n) return '1'; const g = gcd(k, n); return `${k / g}/${n / g}`; }
/**
 * Full analysis of a single-gene cross. trait: key of TRAITS or 'sex'.
 * Returns genotype and phenotype outcomes with counts out of 4, ratios, fractions, percentages and probabilities.
 */
export function analyseCross(p1, p2, trait) {
  const sq = punnett(p1, p2);
  const flat = sq.cells.flat();
  const gCounts = {}; for (const g of flat) gCounts[g] = (gCounts[g] || 0) + 1;
  const order = Object.keys(gCounts).sort((a, b) => normRank(a) - normRank(b));
  const genotypes = order.map(g => ({ genotype: g, count: gCounts[g], fraction: fraction(gCounts[g], 4), percent: gCounts[g] / 4 * 100, p: gCounts[g] / 4, phenotype: phenotypeOf(g, trait) }));
  const pCounts = {}; for (const g of flat) { const ph = phenotypeOf(g, trait); pCounts[ph] = (pCounts[ph] || 0) + 1; }
  const phenotypes = Object.entries(pCounts).sort((a, b) => b[1] - a[1]).map(([ph, c]) => ({ phenotype: ph, count: c, fraction: fraction(c, 4), percent: c / 4 * 100, p: c / 4 }));
  return {
    square: sq, genotypes, phenotypes,
    genotypeRatio: reduceRatio(genotypes.map(g => g.count)).join(' : '),
    phenotypeRatio: reduceRatio(phenotypes.map(p => p.count)).join(' : '),
    parentPhenotypes: [phenotypeOf(normGenotype(...alleles(p1)), trait), phenotypeOf(normGenotype(...alleles(p2)), trait)],
    gametes: [gametes(p1), gametes(p2)]
  };
}
function normRank(g) { const [a, b] = alleles(g); const r = x => x === 'Y' ? 3 : x === 'X' ? 2 : x === x.toUpperCase() ? 0 : 1; return r(a) + r(b) * 0.5; }
/** Every standard parental combination for one trait (used by tests and Investigation 3). */
export function standardCrosses(trait) {
  const t = TRAITS[trait]; const D = t.dom, r = t.rec;
  return [[D + D, D + D], [D + D, D + r], [D + D, r + r], [D + r, D + r], [D + r, r + r], [r + r, r + r]];
}
/**
 * Random offspring from the SAME probability model as the Punnett square: each parent passes on one of its two
 * alleles at random (probability ½ each). Observed frequencies are never adjusted to match the expected ratio.
 */
export function simulateOffspring(p1, p2, n, rand, trait) {
  const a = alleles(p1), b = alleles(p2);
  const genotypes = {}, phenotypes = {}; const list = [];
  for (let i = 0; i < n; i++) {
    const g = normGenotype(a[rand() < 0.5 ? 0 : 1], b[rand() < 0.5 ? 0 : 1]);
    genotypes[g] = (genotypes[g] || 0) + 1;
    const ph = phenotypeOf(g, trait); phenotypes[ph] = (phenotypes[ph] || 0) + 1;
    if (i < 64) list.push(g); // representative individuals for rendering
  }
  return { n, genotypes, phenotypes, sample: list };
}
/** Probability that a child of two parents shows the dominant / recessive phenotype. */
export function childProbabilities(p1, p2, trait) { const x = analyseCross(p1, p2, trait); return Object.fromEntries(x.phenotypes.map(p => [p.phenotype, p.p])); }

/* ───────────────────────── family trees (pedigrees) */
/**
 * people: [{ id, sex: 'M'|'F', affected: bool, parents: [idA, idB] | null }]
 * mode: 'recessive' | 'dominant'. Alleles written 'A' (dominant) and 'a' (recessive).
 * Returns { possible: { id: ['AA','Aa'] ... }, consistent: bool } by checking EVERY assignment of genotypes
 * against the phenotypes and Mendelian transmission (each child gets one allele from each parent).
 */
export function inferPedigree(people, mode = 'recessive') {
  const G = ['AA', 'Aa', 'aa'];
  const fits = (g, affected) => mode === 'recessive' ? (g === 'aa') === affected : (g !== 'aa') === affected;
  const opts = people.map(p => G.filter(g => fits(g, p.affected)));
  const idx = Object.fromEntries(people.map((p, i) => [p.id, i]));
  const canMake = (child, m, f) => { const [x, y] = [m, f].map(alleles); return [[x[0], y[0]], [x[0], y[1]], [x[1], y[0]], [x[1], y[1]]].some(([u, v]) => normGenotype(u, v) === child); };
  const possible = people.map(() => new Set());
  const cur = new Array(people.length);
  let found = 0;
  const rec = i => {
    if (i === people.length) {
      for (let k = 0; k < people.length; k++) { const p = people[k]; if (p.parents && !canMake(cur[k], cur[idx[p.parents[0]]], cur[idx[p.parents[1]]])) return; }
      found++; cur.forEach((g, k) => possible[k].add(g)); return;
    }
    for (const g of opts[i]) { cur[i] = g; rec(i + 1); }
  };
  rec(0);
  return { consistent: found > 0, possible: Object.fromEntries(people.map((p, i) => [p.id, [...possible[i]].sort()])) };
}

/* ───────────────────────── chromosomes, replication, meiosis, mitosis, fertilisation */
/**
 * Model organism: 2n = 6 (three homologous pairs). Each chromosome has a persistent id such as "1M"
 * (pair 1, maternal homologue) and "1P" (paternal). Each chromatid has an id ("1M-a", "1M-b"), and its DNA is
 * a list of segments [{ from, to, origin }] so recombinant chromatids can be tracked after crossing over.
 * Gene loci (position along the chromosome, 0–1) with maternal / paternal alleles:
 */
export const MODEL_PAIRS = [
  { pair: 1, length: 1.0, centromere: 0.38, loci: [{ gene: 'A', pos: 0.18, M: 'A', P: 'a' }, { gene: 'B', pos: 0.82, M: 'B', P: 'b' }] },
  { pair: 2, length: 0.74, centromere: 0.5, loci: [{ gene: 'D', pos: 0.25, M: 'D', P: 'd' }] },
  { pair: 3, length: 0.5, centromere: 0.3, loci: [{ gene: 'E', pos: 0.7, M: 'E', P: 'e' }] }
];
export const HUMAN = { diploid: 46, haploid: 23, pairs: 23, autosomePairs: 22 };
let cellSeq = 0;
const cellId = p => `${p}${++cellSeq}`;
export function resetIds() { cellSeq = 0; }
const chromatid = (chrId, suffix, origin) => ({ id: `${chrId}-${suffix}`, segments: [{ from: 0, to: 1, origin }] });
/** A diploid body cell before DNA replication: 6 chromosomes, each a single chromatid. */
export function modelCell(pairs = MODEL_PAIRS) {
  const chromosomes = [];
  for (const p of pairs) for (const origin of ['M', 'P']) {
    const id = `${p.pair}${origin}`;
    chromosomes.push({ id, pair: p.pair, origin, chromatids: [chromatid(id, 'a', origin)] });
  }
  return { id: cellId('cell'), ploidy: 'diploid', chromosomes };
}
const clone = x => JSON.parse(JSON.stringify(x));
/** DNA replication: every chromosome becomes two identical sister chromatids. Chromosome number is unchanged. */
export function replicate(cell) {
  const c = clone(cell); c.id = cellId('cell');
  for (const chr of c.chromosomes) { if (chr.chromatids.length !== 1) throw new Error('Already replicated: ' + chr.id); const s = chr.chromatids[0]; chr.chromatids = [{ ...clone(s), id: `${chr.id}-a` }, { ...clone(s), id: `${chr.id}-b` }]; }
  return c;
}
/** Counts. Chromosome number = number of centromeres. DNA content is relative to an unreplicated haploid set (1 = "1c"). */
export function counts(cell, pairs = MODEL_PAIRS) {
  const chromatids = cell.chromosomes.reduce((s, c) => s + c.chromatids.length, 0);
  const n = pairs.length;
  return { chromosomes: cell.chromosomes.length, chromatids, dna: chromatids / n, pairsComplete: pairs.filter(p => cell.chromosomes.filter(c => c.pair === p.pair).length === 2).length, ploidy: cell.chromosomes.length === 2 * n ? 'diploid (2n)' : cell.chromosomes.length === n ? 'haploid (n)' : 'other' };
}
/** Split one chromatid's segments at a point; returns [left, right]. */
function splitSegments(segs, x) {
  const L = [], R = [];
  for (const s of segs) { if (s.to <= x) L.push({ ...s }); else if (s.from >= x) R.push({ ...s }); else { L.push({ ...s, to: x }); R.push({ ...s, from: x }); } }
  return [L, R];
}
const mergeSegs = segs => segs.reduce((out, s) => { const last = out[out.length - 1]; if (last && last.origin === s.origin && Math.abs(last.to - s.from) < 1e-9) last.to = s.to; else out.push({ ...s }); return out; }, []);
/**
 * Crossing over (enrichment) between NON-SISTER chromatids of a homologous pair in a replicated cell.
 * The corresponding regions beyond `point` are exchanged, so each chromatid stays one continuous molecule.
 */
export function crossOver(cell, pair, point = 0.6, mIndex = 1, pIndex = 0) {
  const c = clone(cell);
  const m = c.chromosomes.find(x => x.pair === pair && x.origin === 'M'), p = c.chromosomes.find(x => x.pair === pair && x.origin === 'P');
  if (!m || !p) throw new Error('Homologous pair not found');
  if (m.chromatids.length !== 2 || p.chromatids.length !== 2) throw new Error('Crossing over needs replicated chromosomes');
  const cm = m.chromatids[mIndex], cp = p.chromatids[pIndex];
  const [mL, mR] = splitSegments(cm.segments, point), [pL, pR] = splitSegments(cp.segments, point);
  cm.segments = mergeSegs([...mL, ...pR]); cp.segments = mergeSegs([...pL, ...mR]);
  cm.recombinant = true; cp.recombinant = true;
  return c;
}
export function originAt(chromatidObj, pos) { const s = chromatidObj.segments.find(x => pos >= x.from && pos < x.to) || chromatidObj.segments[chromatidObj.segments.length - 1]; return s.origin; }
/** Alleles carried by one chromatid of a chromosome, e.g. ['A','b']. */
export function chromatidAlleles(chr, chromatidObj, pairs = MODEL_PAIRS) {
  const p = pairs.find(x => x.pair === chr.pair); return p.loci.map(l => l[originAt(chromatidObj, l.pos)]);
}
/**
 * First meiotic division: homologous chromosomes separate into two cells; sister chromatids stay together.
 * orientation[pairIndex] = 0 → maternal homologue goes to cell 0; 1 → it goes to cell 1 (independent assortment).
 */
export function meiosisI(cell, orientation = null, rand = Math.random, pairs = MODEL_PAIRS) {
  if (cell.chromosomes.some(c => c.chromatids.length !== 2)) throw new Error('Meiosis I needs replicated chromosomes');
  const o = orientation || pairs.map(() => (rand() < 0.5 ? 0 : 1));
  const A = { id: cellId('cell'), ploidy: 'haploid', chromosomes: [] }, B = { id: cellId('cell'), ploidy: 'haploid', chromosomes: [] };
  pairs.forEach((p, i) => {
    const m = cell.chromosomes.find(x => x.pair === p.pair && x.origin === 'M'), pa = cell.chromosomes.find(x => x.pair === p.pair && x.origin === 'P');
    (o[i] === 0 ? A : B).chromosomes.push(clone(m)); (o[i] === 0 ? B : A).chromosomes.push(clone(pa));
  });
  return { cells: [A, B], orientation: o };
}
/** Second meiotic division: sister chromatids separate. No DNA replication happens before it. */
export function meiosisII(cell) {
  if (cell.chromosomes.some(c => c.chromatids.length !== 2)) throw new Error('Meiosis II needs chromosomes with two chromatids');
  const A = { id: cellId('gamete'), ploidy: 'haploid', chromosomes: [] }, B = { id: cellId('gamete'), ploidy: 'haploid', chromosomes: [] };
  for (const chr of cell.chromosomes) { A.chromosomes.push({ ...clone(chr), chromatids: [clone(chr.chromatids[0])] }); B.chromosomes.push({ ...clone(chr), chromatids: [clone(chr.chromatids[1])] }); }
  return [A, B];
}
/** Whole meiosis from an unreplicated diploid cell. Returns every intermediate so scenes can animate the SAME data. */
export function meiosis(cell, { orientation = null, crossover = false, rand = Math.random, point = 0.6, pairs = MODEL_PAIRS } = {}) {
  const replicated = replicate(cell);
  const afterCross = crossover ? crossOver(replicated, 1, point) : replicated;
  const I = meiosisI(afterCross, orientation, rand, pairs);
  const II = I.cells.map(c => meiosisII(c));
  return { start: cell, replicated, afterCross, orientation: I.orientation, afterI: I.cells, gametes: II.flat() };
}
/** Mitosis (comparison): replicate, then sister chromatids separate — two genetically identical diploid cells. */
export function mitosis(cell) {
  const r = cell.chromosomes[0].chromatids.length === 2 ? cell : replicate(cell);
  const A = { id: cellId('cell'), ploidy: 'diploid', chromosomes: [] }, B = { id: cellId('cell'), ploidy: 'diploid', chromosomes: [] };
  for (const chr of r.chromosomes) { A.chromosomes.push({ ...clone(chr), chromatids: [clone(chr.chromatids[0])] }); B.chromosomes.push({ ...clone(chr), chromatids: [clone(chr.chromatids[1])] }); }
  return { replicated: r, cells: [A, B] };
}
/** Genetic signature of a haploid or diploid cell: alleles on each chromatid, e.g. "AB D e". */
export function genotypeOfCell(cell, pairs = MODEL_PAIRS) {
  return pairs.map(p => cell.chromosomes.filter(c => c.pair === p.pair).map(c => c.chromatids.map(ct => chromatidAlleles(c, ct, pairs).join('')).join('/')).join(' + ')).join('  ');
}
/** Fertilisation: two haploid gametes fuse; the diploid number is restored. */
export function fertilise(g1, g2) {
  const z = { id: cellId('zygote'), ploidy: 'diploid', chromosomes: [...clone(g1.chromosomes), ...clone(g2.chromosomes)] };
  return z;
}
/** Different combinations of homologues that independent assortment alone can give: 2^n. */
export const assortmentCombinations = n => 2 ** n;

/* ───────────────────────── sex determination */
export function sexCross() { return analyseCross('XX', 'XY', 'sex'); }

/* ───────────────────────── selective breeding (quantitative-genetics teaching model) */
/**
 * Each individual has QTL loci (alleles 0 or 1; 1 = an allele that adds to the desired characteristic),
 * NEUTRAL loci (used only to measure genetic diversity) and one locus for a rare recessive harmful allele ('h').
 * Phenotype = base + effect × (number of '1' alleles) + environmental noise. Offspring receive one randomly chosen
 * allele per locus from each parent (Mendelian). No new mutations arise in the model: selection only changes how
 * common existing alleles are.
 */
export const BREEDING_SCENARIOS = {
  wheat: { label: 'Wheat: grain yield', unit: 't/ha', base: 2.0, effect: 0.25, envSd: 0.55, target: 5.0, organism: 'wheat plants' },
  cattle: { label: 'Dairy cattle: milk yield', unit: 'litres per day', base: 12, effect: 1.6, envSd: 3.0, target: 32, organism: 'cows' },
  flowers: { label: 'Ornamental flowers: flower diameter', unit: 'cm', base: 3, effect: 0.45, envSd: 0.9, target: 9, organism: 'plants' }
};
export function createPopulation({ n = 200, qtl = 10, neutral = 16, pStart = 0.3, harmfulFreq = 0.08, seed = 7, scenario = 'wheat' } = {}) {
  const rand = mulberry32(seed); const sc = BREEDING_SCENARIOS[scenario];
  const neutralFreqs = Array.from({ length: neutral }, () => 0.3 + 0.4 * rand());
  const ind = () => ({
    q: Array.from({ length: qtl }, () => [rand() < pStart ? 1 : 0, rand() < pStart ? 1 : 0]),
    n: neutralFreqs.map(f => [rand() < f ? 1 : 0, rand() < f ? 1 : 0]),
    h: [rand() < harmfulFreq ? 1 : 0, rand() < harmfulFreq ? 1 : 0]
  });
  const pop = { scenario, sc, qtl, neutral, rand, gen: 0, individuals: Array.from({ length: n }, ind), n };
  phenotypes(pop); return pop;
}
function phenotypes(pop) {
  const { sc, rand } = pop;
  for (const i of pop.individuals) { const g = i.q.reduce((s, [a, b]) => s + a + b, 0); i.genetic = sc.base + sc.effect * g; i.value = Math.max(0, i.genetic + sc.envSd * gauss(rand)); i.affected = i.h[0] === 1 && i.h[1] === 1; }
}
/** Summary statistics for one generation. */
export function popStats(pop) {
  const v = pop.individuals.map(i => i.value); const N = v.length;
  const mean = v.reduce((a, b) => a + b, 0) / N;
  const sd = Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / N);
  const het = locusList => locusList.reduce((s, k) => { const p = pop.individuals.reduce((a, i) => a + i.n[k][0] + i.n[k][1], 0) / (2 * N); return s + 2 * p * (1 - p); }, 0) / locusList.length;
  const diversity = het([...Array(pop.neutral).keys()]);
  const homoz = pop.individuals.reduce((s, i) => s + i.n.filter(([a, b]) => a === b).length / pop.neutral, 0) / N;
  const qFreq = pop.individuals.reduce((s, i) => s + i.q.reduce((a, [x, y]) => a + x + y, 0), 0) / (2 * N * pop.qtl);
  const harmful = pop.individuals.reduce((s, i) => s + i.h[0] + i.h[1], 0) / (2 * N);
  return { gen: pop.gen, mean, sd, reachTarget: v.filter(x => x >= pop.sc.target).length / N * 100, diversity, homozygosity: homoz, desirableAlleleFreq: qFreq, harmfulAlleleFreq: harmful, affected: pop.individuals.filter(i => i.affected).length / N * 100 };
}
/**
 * One generation of selective breeding: choose the `parents` individuals with the highest values (or random
 * parents if select = false), pair them at random and produce `n` offspring.
 */
export function breedGeneration(pop, { parents = 20, select = true } = {}) {
  const r = pop.rand; const ranked = [...pop.individuals];
  if (select) ranked.sort((a, b) => b.value - a.value); else for (let i = ranked.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ranked[i], ranked[j]] = [ranked[j], ranked[i]]; }
  const chosen = ranked.slice(0, Math.max(2, Math.min(parents, ranked.length)));
  const pick = l => l[r() < 0.5 ? 0 : 1];
  const child = (m, f) => ({ q: m.q.map((x, k) => [pick(x), pick(f.q[k])]), n: m.n.map((x, k) => [pick(x), pick(f.n[k])]), h: [pick(m.h), pick(f.h)] });
  const kids = [];
  for (let i = 0; i < pop.n; i++) { const a = Math.floor(r() * chosen.length); let b = Math.floor(r() * (chosen.length - 1)); if (b >= a) b++; kids.push(child(chosen[a], chosen[b])); }
  pop.individuals = kids; pop.gen++; phenotypes(pop); return popStats(pop);
}
export function runBreeding({ generations = 10, parents = 20, select = true, ...opts } = {}) {
  const pop = createPopulation(opts); const history = [popStats(pop)];
  for (let g = 0; g < generations; g++) history.push(breedGeneration(pop, { parents, select }));
  return { pop, history };
}

/* ───────────────────────── variation datasets (continuous and discontinuous) */
/**
 * Plant heights (cm) for three groups, to separate genetic and environmental causes of variation:
 *  clonesSun / clonesShade: genetically identical plants (runners from one strawberry plant) in different light — any
 *  difference between the groups is environmental; seedsSun: genetically different seedlings in the same conditions.
 */
export function heightDataset(seed = 3, n = 40) {
  const r = mulberry32(seed);
  const cl = (mean, sd) => Array.from({ length: n }, () => Math.round((mean + sd * gauss(r)) * 10) / 10);
  return { clonesSun: cl(24, 1.2), clonesShade: cl(17, 1.2), seedsSun: cl(23, 4.0) };
}
export function histogram(values, binWidth, start = null) {
  const lo = start ?? Math.floor(Math.min(...values) / binWidth) * binWidth; const hi = Math.max(...values);
  const bins = []; for (let x = lo; x <= hi; x += binWidth) bins.push({ from: +x.toFixed(6), to: +(x + binWidth).toFixed(6), count: 0 });
  for (const v of values) { const k = Math.min(bins.length - 1, Math.floor((v - lo) / binWidth)); bins[k].count++; }
  return bins;
}
export const meanOf = a => a.reduce((s, x) => s + x, 0) / a.length;
export const percentChange = (from, to) => (to - from) / from * 100;
