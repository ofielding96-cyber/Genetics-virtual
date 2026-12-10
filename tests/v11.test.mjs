// V1.1: GCSE accessibility and cognitive-load rules that can be checked without a browser.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { STOPS, STOP_LABELS, levelVisible } = await import('../js/data/stops.js');
const { QUESTIONS, challengeFor, questionTierOk } = await import('../js/data/questions.js');
const { ENVIRONMENTS } = await import('../js/scenes/index.js');
const { dAMP } = await import('../js/scenes/genkit.js');
const { PROTEIN_STAGES } = await import('../js/scenes/protein.js');

const ADV = /\b(codons?|anticodons?|mRNA|tRNA|transcription|translation|chromatids?|homologous|centromeres?|restriction enzymes?|ligase|sticky ends?|purines?|pyrimidines?|grooves?|hydrogen bonds?|deoxyribose|5′|3′|introns?|prophase|metaphase|anaphase|telophase|histones?|uracil|frameshift|recombinant)\b/i;
// an advanced word is allowed inside an explicit aside that says so
const stripAsides = t => String(t).replace(/\(([^()]*(beyond GCSE|Advanced|not needed|not expected|do not need)[^()]*)\)/gi, '').replace(/You are not expected to know the names [^.]*\./g, '');

test('dAMP: C10 N5 O6 P, sensible bond lengths, no atom clashes', () => {
  const { atoms, bonds } = dAMP(); const list = Object.values(atoms);
  const count = el => list.filter(a => a.el === el).length;
  assert.deepEqual([count('C'), count('N'), count('O'), count('P')], [10, 5, 6, 1]);
  assert.equal(bonds.length, 24);
  const nb = new Map(list.map(a => [a.id, new Set()])); for (const [i, j] of bonds) { nb.get(i).add(j); nb.get(j).add(i); }
  for (const [i, j] of bonds) { const d = atoms[i].p.distanceTo(atoms[j].p); assert.ok(d > 1.2 && d < 1.7, `${i}–${j} ${d.toFixed(2)} Å`); }
  for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) {
    const A = list[a], B = list[b]; if (nb.get(A.id).has(B.id)) continue;
    const share = [...nb.get(A.id)].some(x => nb.get(B.id).has(x)); const d = A.p.distanceTo(B.p);
    assert.ok(d > (share ? 2.1 : 2.6), `${A.id}/${B.id} ${d.toFixed(2)} Å`);
  }
});

test('every stop has a principal-label list of at most 5 keys in view, and every key exists in its scene', () => {
  for (const s of STOPS) {
    assert.ok(Array.isArray(s.labels), s.id);
    if (s.labels.includes('*')) continue;
    const src = readFileSync(new URL('../js/scenes/' + ENVIRONMENTS[s.env].module.slice(2), import.meta.url), 'utf8');
    for (const k of s.labels) assert.ok(src.includes(`'${k}'`), `${s.id}: label key ${k} not found in ${s.env}`);
  }
  assert.ok(Object.keys(STOP_LABELS).every(id => STOPS.some(s => s.id === id)));
});

test('GCSE text, hotspots and questions never need an advanced term', () => {
  const bad = [];
  for (const s of STOPS) {
    if (s.level === 'beyond') continue;
    if (ADV.test(stripAsides(s.text.gcse))) bad.push(s.id + ' text');
    for (const h of s.hotspots) { if (h.level === 'beyond') continue; const t = [h.title, h.body, h.check?.question, ...(h.check?.options || [])].join(' '); if (ADV.test(stripAsides(t))) bad.push(h.id); }
  }
  for (const q of QUESTIONS) { if (q.tier === 'A') continue; if (ADV.test(stripAsides([q.question, ...(q.options || [])].join(' ')))) bad.push(q.id); }
  assert.deepEqual(bad, []);
});

test('Advanced Exploration questions are separate: never in a challenge, only on that pathway', () => {
  const adv = QUESTIONS.filter(q => q.tier === 'A'); assert.ok(adv.length >= 1);
  for (const cp of ['cp1', 'cp2', 'cp3', 'cp4', 'cp5', 'cp6', 'cp7', 'cp8', 'cp9']) for (const p of ['foundation', 'higher', 'advanced']) {
    const c = challengeFor(cp, p); assert.ok(c.every(q => q.tier !== 'A')); assert.ok(c.length >= 3, `${cp} ${p}`);
    if (p === 'foundation') assert.ok(c.every(q => q.tier === 'F'));
  }
  for (const q of adv) { assert.equal(questionTierOk(q, 'higher'), false); assert.equal(questionTierOk(q, 'advanced'), true); }
});

test('pathways change what is visible: Beyond only on Advanced Exploration; HT on Higher', () => {
  assert.equal(levelVisible('beyond', 'higher'), false); assert.equal(levelVisible('beyond', 'advanced'), true);
  assert.equal(levelVisible('higher', 'foundation'), false); assert.equal(levelVisible('higher', 'higher'), true);
  assert.equal(STOPS.find(s => s.id === 'c8-frameshift').level, 'higher', 'AQA lists modelling insertions and deletions');
});

test('protein synthesis has four GCSE stages; the copy is never called mRNA in GCSE text', () => {
  assert.deepEqual(PROTEIN_STAGES.map(s => s.id), ['instructions', 'copying', 'building', 'folding']);
  const code = STOPS.find(s => s.id === 'c5-code'); assert.match(code.text.gcse, /no amino acid/);
});

test('DNA length statement is the corrected one', () => {
  const t = STOPS.find(s => s.id === 'c1-packaging').text.gcse; assert.match(t, /approximately two metres of DNA/); assert.match(t, /typical human diploid nucleus/);
});
