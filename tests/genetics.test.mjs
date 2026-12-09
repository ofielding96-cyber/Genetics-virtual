// Unit tests for the shared genetics simulation core. Run: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/sim/genetics.js';

test('complementary base pairing A–T, C–G', () => {
  assert.equal(G.complement('ATCCGAGTT'), 'TAGGCTCAA');
  assert.equal(G.reverseComplement('AATTC'), 'GAATT');
  assert.equal(G.checkPairs('ATCG', 'TAGG').correct, 3);
  assert.throws(() => G.complement('AUG')); // U is RNA, not DNA
});
test('Chargaff: in double-stranded DNA %A = %T and %C = %G', () => {
  const c = G.doubleStrandComposition('ATGGCTAAAGGCTTC');
  assert.equal(c.counts.A, c.counts.T); assert.equal(c.counts.C, c.counts.G);
  const s = G.baseComposition('AAGC'); assert.equal(s.pct.A, 50); assert.equal(s.gc, 50);
});
test('genetic code table has 64 codons, 3 stops, 61 sense; spot checks', () => {
  const v = Object.values(G.CODON_TABLE);
  assert.equal(v.length, 64); assert.equal(v.filter(x => x === '*').length, 3);
  assert.equal(G.codonToAA('AUG'), 'M'); assert.equal(G.codonToAA('UGG'), 'W'); assert.equal(G.codonToAA('UGA'), '*');
  assert.equal(G.codonToAA('GAG'), 'E'); assert.equal(G.codonToAA('GUG'), 'V'); // sickle-cell codon change Glu→Val
  assert.equal(G.codonToAA('CAU'), 'H'); assert.equal(G.codonToAA('AAA'), 'K'); assert.equal(G.codonToAA('UUC'), 'F');
  // counts of codons per amino acid (degeneracy)
  const n = a => v.filter(x => x === a).length;
  assert.deepEqual([n('L'), n('S'), n('R'), n('M'), n('W'), n('I')], [6, 6, 6, 1, 1, 3]);
});
test('transcription: RNA from template equals coding strand with U for T', () => {
  const coding = G.MODEL_GENE; const tmpl = G.templateFromCoding(coding);
  assert.equal(G.transcribeTemplate(tmpl), G.codingToRNA(coding));
  assert.ok(!G.codingToRNA(coding).includes('T'));
});
test('model gene translates to the documented protein', () => {
  const t = G.translate(G.MODEL_GENE);
  assert.equal(t.aa.join(''), 'MAKGFHEWLSGRD'); assert.equal(t.stop, 'UAA'); assert.ok(t.complete);
});
test('mutation classification', () => {
  const g = G.MODEL_GENE;
  // GCT → GCC (Ala, silent) at base index 5
  assert.equal(G.compareMutation(g, G.substitute(g, 5, 'C')).kind, 'silent');
  // CAT (His6) → CGT (Arg): missense at the active site
  const m = G.compareMutation(g, G.substitute(g, 16, 'G')); assert.equal(m.kind, 'missense'); assert.equal(m.changes[0].pos, 6);
  assert.equal(G.enzymeOutcome(m).fits, false);
  // TGG (Trp8) → TAG stop: nonsense
  assert.equal(G.compareMutation(g, G.substitute(g, 22, 'A')).kind, 'nonsense');
  // deletion of one base → frameshift; three bases → in-frame
  assert.equal(G.compareMutation(g, G.deleteBase(g, 10)).kind, 'frameshift');
  assert.equal(G.compareMutation(g, G.deleteBase(g, 9, 3)).kind, 'inframe');
  assert.equal(G.compareMutation(g, G.insertBase(g, 10, 'T')).kind, 'frameshift');
  // CTG (Leu9) → ATG (Met): similar hydrophobic, away from the site → enzyme still works
  const s = G.compareMutation(g, G.substitute(g, 24, 'A')); assert.equal(s.kind, 'missense'); assert.ok(s.similar); assert.ok(G.enzymeOutcome(s).fits);
  // loss of start codon
  assert.equal(G.compareMutation(g, G.substitute(g, 0, 'C')).kind, 'startLost');
});
test('frameshift changes the reading frame downstream, not upstream', () => {
  const g = G.MODEL_GENE, d = G.deleteBase(g, 13); // inside codon 5
  const o = G.translate(g).aa, m = G.translate(d).aa;
  assert.deepEqual(m.slice(0, 4), o.slice(0, 4));
  assert.notDeepEqual(m.slice(4, 6), o.slice(4, 6));
});
test('Punnett squares match parental alleles for every standard cross', () => {
  const expect = { 'PP×PP': ['1', '1 : 0'], 'PP×Pp': ['1 : 1', '1'], 'PP×pp': ['1', '1'], 'Pp×Pp': ['1 : 2 : 1', '3 : 1'], 'Pp×pp': ['1 : 1', '1 : 1'], 'pp×pp': ['1', '1'] };
  for (const [a, b] of G.standardCrosses('flower')) {
    const x = G.analyseCross(a, b, 'flower');
    const key = `${a}×${b}`;
    assert.equal(x.genotypeRatio, expect[key][0], key);
    if (key !== 'PP×PP') assert.equal(x.phenotypeRatio, expect[key][1], key);
    // every cell contains one allele from each parent
    x.square.cells.forEach((row, i) => row.forEach((cell, j) => assert.deepEqual([...cell].sort(), [x.square.rows[i], x.square.cols[j]].sort())));
    assert.equal(x.genotypes.reduce((s, g) => s + g.count, 0), 4);
  }
  const het = G.analyseCross('Pp', 'Pp', 'flower');
  assert.deepEqual(het.genotypes.map(g => g.genotype), ['PP', 'Pp', 'pp']);
  assert.equal(het.phenotypes.find(p => p.phenotype === 'white flowers').fraction, '1/4');
});
test('sex determination: XX × XY gives 1 : 1', () => {
  const s = G.sexCross(); assert.equal(s.phenotypeRatio, '1 : 1');
  assert.deepEqual(s.genotypes.map(g => g.genotype).sort(), ['XX', 'XY']);
});
test('random offspring use the same model and are not forced to the ratio', () => {
  const r = G.mulberry32(42);
  const big = G.simulateOffspring('Pp', 'Pp', 20000, r, 'flower');
  const white = big.phenotypes['white flowers'] / 20000;
  assert.ok(Math.abs(white - 0.25) < 0.015, 'large sample close to 1/4: ' + white);
  // small samples vary: over many runs of 4 offspring, not every run is exactly 3:1
  let exact = 0; for (let k = 0; k < 200; k++) { const s = G.simulateOffspring('Pp', 'Pp', 4, r, 'flower'); if ((s.phenotypes['white flowers'] || 0) === 1) exact++; }
  assert.ok(exact > 40 && exact < 160);
  // reproducible with a seed
  assert.deepEqual(G.simulateOffspring('Ff', 'Ff', 50, G.mulberry32(9), 'cf'), G.simulateOffspring('Ff', 'Ff', 50, G.mulberry32(9), 'cf'));
});
test('pedigree inference: two unaffected parents with an affected child are both carriers (recessive)', () => {
  const fam = [{ id: 'm', affected: false, parents: null }, { id: 'f', affected: false, parents: null }, { id: 'c1', affected: true, parents: ['m', 'f'] }, { id: 'c2', affected: false, parents: ['m', 'f'] }];
  const r = G.inferPedigree(fam, 'recessive');
  assert.ok(r.consistent); assert.deepEqual(r.possible.m, ['Aa']); assert.deepEqual(r.possible.f, ['Aa']); assert.deepEqual(r.possible.c1, ['aa']); assert.deepEqual(r.possible.c2, ['AA', 'Aa']);
  // dominant: an affected child with two unaffected parents is impossible
  const d = G.inferPedigree([{ id: 'm', affected: false }, { id: 'f', affected: false }, { id: 'c', affected: true, parents: ['m', 'f'] }], 'dominant');
  assert.equal(d.consistent, false);
});
test('DNA replication doubles chromatids, not chromosome number', () => {
  G.resetIds(); const c = G.modelCell(); const r = G.replicate(c);
  assert.equal(G.counts(c).chromosomes, 6); assert.equal(G.counts(c).chromatids, 6);
  assert.equal(G.counts(r).chromosomes, 6); assert.equal(G.counts(r).chromatids, 12); assert.equal(G.counts(r).dna, 2 * G.counts(c).dna);
});
test('meiosis: homologues separate in I, sisters in II, four haploid gametes, no second replication', () => {
  const m = G.meiosis(G.modelCell(), { orientation: [0, 1, 0] });
  m.afterI.forEach(cell => {
    assert.equal(G.counts(cell).chromosomes, 3); assert.equal(G.counts(cell).chromatids, 6);
    assert.deepEqual(cell.chromosomes.map(c => c.pair).sort(), [1, 2, 3]); // one of each pair
  });
  assert.equal(m.gametes.length, 4);
  m.gametes.forEach(g => { const k = G.counts(g); assert.equal(k.chromosomes, 3); assert.equal(k.chromatids, 3); assert.equal(k.ploidy, 'haploid (n)'); });
  // persistent identity: every original chromosome id appears in exactly two gametes
  const ids = m.gametes.flatMap(g => g.chromosomes.map(c => c.id));
  for (const id of ['1M', '1P', '2M', '2P', '3M', '3P']) assert.equal(ids.filter(x => x === id).length, 2);
  assert.throws(() => G.meiosisII(G.modelCell())); // cannot do meiosis II on unreplicated chromosomes
});
test('crossing over swaps corresponding regions of non-sister chromatids only', () => {
  const r = G.replicate(G.modelCell()); const x = G.crossOver(r, 1, 0.6, 1, 0);
  const m = x.chromosomes.find(c => c.id === '1M'), p = x.chromosomes.find(c => c.id === '1P');
  assert.deepEqual(G.chromatidAlleles(m, m.chromatids[0]), ['A', 'B']); // sister unchanged
  assert.deepEqual(G.chromatidAlleles(m, m.chromatids[1]), ['A', 'b']); // recombinant
  assert.deepEqual(G.chromatidAlleles(p, p.chromatids[0]), ['a', 'B']);
  for (const ct of [m.chromatids[1], p.chromatids[0]]) { // continuous: segments cover 0..1 with no gaps
    assert.equal(ct.segments[0].from, 0); assert.equal(ct.segments.at(-1).to, 1);
    for (let i = 1; i < ct.segments.length; i++) assert.equal(ct.segments[i].from, ct.segments[i - 1].to);
  }
  const g = G.meiosis(G.modelCell(), { orientation: [0, 0, 0], crossover: true }).gametes.map(c => G.genotypeOfCell(c).split('  ')[0]).sort();
  assert.deepEqual(g, ['AB', 'Ab', 'aB', 'ab']);
});
test('fertilisation restores the diploid number; mitosis gives identical diploid cells', () => {
  const m = G.meiosis(G.modelCell());
  const z = G.fertilise(m.gametes[0], m.gametes[3]); assert.equal(G.counts(z).chromosomes, 6); assert.equal(G.counts(z).pairsComplete, 3);
  const mi = G.mitosis(G.modelCell()); assert.equal(G.genotypeOfCell(mi.cells[0]), G.genotypeOfCell(mi.cells[1])); assert.equal(G.counts(mi.cells[0]).chromosomes, 6);
  assert.equal(G.assortmentCombinations(23), 8388608);
});
test('selective breeding raises the mean and reduces diversity faster with fewer parents', () => {
  const a = G.runBreeding({ generations: 10, parents: 40, seed: 5 }), b = G.runBreeding({ generations: 10, parents: 4, seed: 5 }), c = G.runBreeding({ generations: 10, parents: 40, select: false, seed: 5 });
  assert.ok(a.history.at(-1).mean > a.history[0].mean * 1.3);
  assert.ok(b.history.at(-1).diversity < a.history.at(-1).diversity);
  assert.ok(Math.abs(c.history.at(-1).mean - c.history[0].mean) < a.history.at(-1).mean - a.history[0].mean);
});
test('ratios, fractions, histogram', () => {
  assert.deepEqual(G.reduceRatio([705, 224]), [705, 224]); assert.deepEqual(G.reduceRatio([2, 2]), [1, 1]); assert.equal(G.fraction(2, 4), '1/2');
  assert.equal(G.histogram([1, 2, 2, 3, 9], 2, 0).reduce((s, b) => s + b.count, 0), 5);
  assert.equal(+G.percentChange(20, 25).toFixed(1), 25);
});
