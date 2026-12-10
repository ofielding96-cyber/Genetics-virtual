/**
 * Interactive genetics simulators. Every one calls the same model in js/sim/genetics.js that drives the 3-D scenes,
 * so the Punnett square, the random offspring, the meiosis gametes, the mutated protein and the breeding population
 * agree everywhere. Where a 3-D scene is on screen, changes are mirrored into it with app.envSet.
 */
import { h, slider, select, checkbox, table, fmt, announce } from '../ui/dom.js';
import { graphFigure } from '../ui/graph.js';
import {
  TRAITS, analyseCross, simulateOffspring, mulberry32, complement, BASES, BASE_NAMES, doubleStrandComposition,
  MODEL_GENE, translate, triplets, codonToAA, aa3, AMINO, compareMutation, enzymeOutcome, substitute, insertBase, deleteBase, clean,
  inferPedigree, modelCell, meiosis, MODEL_PAIRS, genotypeOfCell, resetIds, BREEDING_SCENARIOS, runBreeding, heightDataset, histogram, meanOf
} from '../sim/genetics.js';

const simNote = () => h('p', { class: 'sim-note' }, h('strong', {}, 'Simulated data — '), 'produced by a model with random chance, not real measurements.');
const traitOptions = [['flower', 'Pea flower colour (P purple / p white)'], ['seed', 'Pea seed shape (R round / r wrinkled)'], ['height', 'Pea height (T tall / t short)'], ['fur', 'Mouse fur colour (B black / b brown)'], ['cf', 'Cystic fibrosis (F / f)'], ['poly', 'Polydactyly (D / d)']];
const genos = tr => { const T = TRAITS[tr]; return [T.dom + T.dom, T.dom + T.rec, T.rec + T.rec]; };

/* ───────────── Punnett square builder */
function punnettBuilder(app) {
  const o = { trait: 'flower', p1: 'Pp', p2: 'Pp' };
  const out = h('div', { 'aria-live': 'polite' });
  const p1s = h('div'), p2s = h('div');
  const parentSel = () => {
    const g = genos(o.trait); if (!g.includes(o.p1)) o.p1 = g[1]; if (!g.includes(o.p2)) o.p2 = g[1];
    p1s.replaceChildren(select({ label: 'Parent 1', value: o.p1, options: g.map(x => [x, x]), onChange: v => { o.p1 = v; draw(); } }));
    p2s.replaceChildren(select({ label: 'Parent 2', value: o.p2, options: g.map(x => [x, x]), onChange: v => { o.p2 = v; draw(); } }));
  };
  const draw = () => {
    const x = analyseCross(o.p1, o.p2, o.trait); const sq = x.square;
    const grid = h('table', { class: 'data punnett' }, h('caption', {}, `${o.p1} × ${o.p2}: gametes of parent 1 down the side, parent 2 across the top`),
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Gametes'), sq.cols.map(c => h('th', { scope: 'col' }, c)))),
      h('tbody', {}, sq.rows.map((r, i) => h('tr', {}, h('th', { scope: 'row' }, r), sq.cells[i].map(g => h('td', {}, g, h('br'), h('small', {}, x.genotypes.find(z => z.genotype === g).phenotype)))))));
    out.replaceChildren(grid, table('Predictions', ['Genotype', 'Fraction', 'Probability', 'Percentage'], x.genotypes.map(g => [g.genotype, g.fraction, fmt(g.p, 2), g.percent + '%'])),
      h('p', {}, h('strong', {}, 'Genotype ratio: '), x.genotypeRatio, ' · ', h('strong', {}, 'Phenotype ratio: '), x.phenotypes.map(p => p.phenotype).join(' : '), ' = ', x.phenotypeRatio));
    if (['flower', 'seed', 'height'].includes(o.trait)) app.envSet('garden', { trait: o.trait, p1: o.p1, p2: o.p2 });
    app.completeLab('punnettBuilder');
  };
  parentSel(); draw();
  return h('div', { class: 'sim' }, h('p', {}, 'Choose a characteristic and two parents. The square shows every combination of the parents’ gametes; each cell has a probability of 1/4. (Higher Tier: construct the square yourself, then use it to predict.)'),
    select({ label: 'Characteristic (simplified single-gene model)', value: o.trait, options: traitOptions, onChange: v => { o.trait = v; parentSel(); draw(); } }), h('div', { class: 'row' }, p1s, p2s), out);
}

/* ───────────── Probability and sample size */
function probabilitySim(app) {
  const o = { trait: 'flower', p1: 'Pp', p2: 'Pp', n: 10, seed: 1 }; const runs = [];
  const out = h('div', { 'aria-live': 'polite' }); const fig = graphFigure({ title: 'Recessive phenotype in each run', yLabel: '% recessive', bars: [] }, h);
  const run = () => {
    const T = TRAITS[o.trait]; const s = simulateOffspring(o.p1, o.p2, o.n, mulberry32(Date.now() % 100000 + o.seed++), o.trait);
    const rec = s.phenotypes[T.recPh] || 0; const exp = analyseCross(o.p1, o.p2, o.trait).phenotypes.find(p => p.phenotype === T.recPh)?.percent ?? 0;
    runs.push({ n: o.n, pct: 100 * rec / o.n, exp }); if (runs.length > 12) runs.shift();
    out.replaceChildren(h('p', {}, `n = ${o.n}: ${s.phenotypes[T.domPh] || 0} ${T.domPh}, ${rec} ${T.recPh} → ${fmt(100 * rec / o.n, 1)}% recessive (expected ${exp}%).`),
      table('Your runs (most recent last)', ['Run', 'Offspring (n)', '% recessive', 'Expected %', 'Difference (percentage points)'], runs.map((r, i) => [i + 1, r.n, fmt(r.pct, 1), r.exp, fmt(Math.abs(r.pct - r.exp), 1)])));
    fig.redraw({ title: 'Recessive phenotype in each run (expected shown in the table)', yLabel: '% recessive', bars: runs.map((r, i) => ({ label: `${i + 1} (n=${r.n})`, value: r.pct })) });
    if (['flower', 'seed', 'height'].includes(o.trait)) app.envSet('garden', { trait: o.trait, p1: o.p1, p2: o.p2, n: o.n });
    if (runs.length >= 4) app.completeLab('probabilitySim');
    announce(`${fmt(100 * rec / o.n, 1)} percent recessive`);
  };
  return h('div', { class: 'sim' }, h('p', {}, 'Each offspring is a separate chance event. Run small and large samples several times and compare how far each result is from the expected percentage.'), simNote(),
    select({ label: 'Cross', value: 'flower|Pp|Pp', options: [['flower|Pp|Pp', 'Pp × Pp (expected 25% white)'], ['flower|Pp|pp', 'Pp × pp (expected 50% white)'], ['cf|Ff|Ff', 'Ff × Ff carriers (expected 25% with CF)'], ['fur|Bb|bb', 'Bb × bb mice (expected 50% brown)']], onChange: v => { [o.trait, o.p1, o.p2] = v.split('|'); runs.length = 0; } }),
    h('div', { class: 'row' }, [4, 10, 40, 100, 400, 1000].map(n => h('button', { class: 'btn small', onclick: () => { o.n = n; run(); } }, `Breed ${n}`))), out, fig,
    h('p', { class: 'hint' }, 'Small samples often miss the expected ratio by a lot; large samples come much closer. A ratio is a probability, not a promise.'));
}

/* ───────────── Pedigree analysis */
const FAMILIES = {
  cf: { title: 'Family A: cystic fibrosis', mode: 'recessive', note: 'Two unaffected parents (1, 2) have an affected child (4).', people: [
    { id: 1, label: 'Father', sex: 'M', gen: 1, affected: false }, { id: 2, label: 'Mother', sex: 'F', gen: 1, affected: false },
    { id: 3, label: 'Son', sex: 'M', gen: 2, affected: false, parents: [1, 2] }, { id: 4, label: 'Daughter', sex: 'F', gen: 2, affected: true, parents: [1, 2] }, { id: 5, label: 'Son', sex: 'M', gen: 2, affected: false, parents: [1, 2] }] },
  poly: { title: 'Family B: polydactyly', mode: 'dominant', note: 'An affected parent (1) and an unaffected parent (2) have affected and unaffected children.', people: [
    { id: 1, label: 'Father', sex: 'M', gen: 1, affected: true }, { id: 2, label: 'Mother', sex: 'F', gen: 1, affected: false },
    { id: 3, label: 'Daughter', sex: 'F', gen: 2, affected: true, parents: [1, 2] }, { id: 4, label: 'Son', sex: 'M', gen: 2, affected: false, parents: [1, 2] }, { id: 5, label: 'Daughter', sex: 'F', gen: 2, affected: false, parents: [1, 2] }] }
};
function pedigreeSvg(f) {
  const g1 = f.people.filter(p => p.gen === 1), g2 = f.people.filter(p => p.gen === 2);
  const X = (i, n) => 60 + i * (300 / Math.max(1, n - 1)); const shape = (p, x, y) => {
    const fill = p.affected ? '#e8973c' : 'none'; const pat = p.affected ? '' : '';
    return (p.sex === 'M' ? `<rect x="${x - 14}" y="${y - 14}" width="28" height="28" fill="${fill}" stroke="currentColor" stroke-width="2"/>` : `<circle cx="${x}" cy="${y}" r="14" fill="${fill}" stroke="currentColor" stroke-width="2"/>`) + `<text x="${x}" y="${y + 32}" font-size="12" text-anchor="middle" fill="currentColor">${p.id}${p.affected ? ' (affected)' : ''}</text>` + pat;
  };
  const p1 = [X(1, 4), 40], p2 = [X(2, 4), 40];
  return `<svg viewBox="0 0 420 190" width="420" role="img" aria-hidden="true"><line x1="${p1[0] + 14}" y1="40" x2="${p2[0] - 14}" y2="40" stroke="currentColor" stroke-width="2"/><line x1="${(p1[0] + p2[0]) / 2}" y1="40" x2="${(p1[0] + p2[0]) / 2}" y2="90" stroke="currentColor" stroke-width="2"/><line x1="${X(0, g2.length)}" y1="90" x2="${X(g2.length - 1, g2.length)}" y2="90" stroke="currentColor" stroke-width="2"/>${g2.map((p, i) => `<line x1="${X(i, g2.length)}" y1="90" x2="${X(i, g2.length)}" y2="116" stroke="currentColor" stroke-width="2"/>`).join('')}${shape(g1[0], p1[0], 40)}${shape(g1[1], p2[0], 40)}${g2.map((p, i) => shape(p, X(i, g2.length), 130)).join('')}</svg>`;
}
function pedigree(app) {
  const wrap = h('div');
  const draw = key => {
    const f = FAMILIES[key]; const sol = inferPedigree(f.people, f.mode); const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const sym = f.mode === 'recessive' ? ['FF', 'Ff', 'ff'] : ['DD', 'Dd', 'dd']; const map = g => g.replace(/A/g, sym[0][0]).replace(/a/g, sym[2][0]);
    const fig = h('figure', { class: 'diagram' }); fig.innerHTML = pedigreeSvg(f);
    fig.append(h('figcaption', {}, 'Squares are males, circles are females. Shaded (and labelled “affected”) = has the disorder. Text: ' + f.people.map(p => `${p.id} ${p.label}, ${p.affected ? 'affected' : 'unaffected'}`).join('; ') + '.'));
    const rows = f.people.map(p => { const s = h('select', { id: 'ped' + p.id }, h('option', { value: '' }, 'Choose…'), sym.map(x => h('option', { value: x }, x)), h('option', { value: '?' }, 'Cannot tell (two are possible)')); return { p, s, row: h('div', { class: 'ctrl sort-row' }, h('label', { for: 'ped' + p.id }, `${p.id}. ${p.label}`), s) }; });
    const mode = h('fieldset', {}, h('legend', {}, 'Is the disorder caused by a dominant or a recessive allele?'), ['dominant', 'recessive'].map(m => h('div', { class: 'opt' }, h('input', { type: 'radio', name: 'pmode', id: 'pm' + m, value: m }), h('label', { for: 'pm' + m }, m))));
    wrap.replaceChildren(h('h4', {}, f.title), h('p', {}, f.note), fig, mode, h('p', {}, `Then work out each person’s genotype (${f.mode === 'recessive' ? 'F = working allele, f = cystic fibrosis allele' : 'D = polydactyly allele, d = usual allele'}).`), h('div', { class: 'sort-list' }, rows.map(r => r.row)),
      h('button', { class: 'btn primary', onclick: () => {
        const m = mode.querySelector('input:checked')?.value; let ok = 0;
        rows.forEach(({ p, s, row }) => { const poss = sol.possible[p.id].map(map); const want = poss.length === 1 ? poss[0] : '?'; const good = s.value === want; row.dataset.mark = good ? 'ok' : 'bad'; if (good) ok++;
          let w = row.querySelector('.why'); if (!w) { w = h('div', { class: 'why' }); row.append(w); } w.textContent = poss.length === 1 ? `Must be ${poss[0]}.` : `Could be ${poss.join(' or ')}.`; });
        fb.textContent = (m === f.mode ? '✓ ' : `✗ It is ${f.mode}. `) + (f.mode === 'recessive' ? 'Unaffected parents with an affected child must both carry a hidden recessive allele. ' : 'Affected people have at least one dominant allele; unaffected people must be dd. ') + `${ok} of ${rows.length} genotypes correct.`;
        if (m === f.mode && ok === rows.length) app.completeLab('pedigree');
      } }, 'Check'), fb);
  };
  draw('cf');
  return h('div', { class: 'sim' }, select({ label: 'Family (fictional)', value: 'cf', options: Object.entries(FAMILIES).map(([k, f]) => [k, f.title]), onChange: draw }), wrap);
}

/* ───────────── Base-pair builder (HT pairing rule) */
function basePairBuilder(app) {
  let top = 'ATGCCGTA'; const fb = h('div', { class: 'feedback', 'aria-live': 'polite' }); const comp = h('div');
  const inputs = []; const strip = h('div', { class: 'pair-builder' });
  const draw = () => {
    inputs.length = 0;
    strip.replaceChildren(...top.split('').map((b, i) => { const s = h('select', { 'aria-label': `Partner for base ${i + 1}, ${b} (${BASE_NAMES[b]})` }, h('option', { value: '' }, '?'), BASES.map(x => h('option', { value: x }, x))); inputs.push(s); return h('div', { class: 'bp' }, h('span', { class: 'b b' + b }, b), h('span', { class: 'rung', 'aria-hidden': 'true' }, '│'), s); }));
  };
  draw();
  return h('div', { class: 'sim' }, h('p', {}, 'Higher Tier: build the complementary strand. Choose the partner for each base on the top strand. Colours are a code only — letters identify each base.'), strip,
    h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => {
            inputs.forEach((s, i) => s.parentElement.dataset.mark = s.value && complement(top[i]) === s.value ? 'ok' : 'bad');
      const ok = inputs.filter((s, i) => complement(top[i]) === s.value).length;
      fb.textContent = `${ok} of ${top.length} correct. ` + (ok === top.length ? 'A always pairs with T, and C with G.' : 'Remember: A–T and C–G.');
      const c = doubleStrandComposition(top); comp.replaceChildren(table('Base composition of the double strand (top + partner)', ['Base', 'Count', '%'], ['A', 'T', 'C', 'G'].map(b => [b, c.counts[b], fmt(c.pct[b], 1)])));
      if (ok === top.length) { app.completeLab('basePairBuilder'); app.envSet('dna', { bottom: null }); }
    } }, 'Check pairs'), h('button', { class: 'btn ghost', onclick: () => { const r = mulberry32(Date.now() % 9999); top = Array.from({ length: 8 }, () => BASES[Math.floor(r() * 4)]).join(''); draw(); fb.textContent = ''; comp.replaceChildren(); } }, 'New strand')),
    fb, comp, h('p', { class: 'hint' }, 'In any double-stranded DNA, the amount of A equals the amount of T, and C equals G — evidence for complementary pairing.'));
}

/* ───────────── Independent assortment (model cell, 3 pairs) */
function assortment(app) {
  const out = h('div', { 'aria-live': 'polite' }); const seen = new Map(); let crossover = false;
  const make = () => {
    resetIds(); const r = mulberry32((Date.now() + seen.size * 7919) % 2147483647);
    const res = meiosis(modelCell(), { crossover, rand: r });
    for (const g of res.gametes) { const key = genotypeOfCell(g).join(' '); seen.set(key, (seen.get(key) || 0) + 1); }
    out.replaceChildren(h('p', {}, `Line-up: ${res.orientation.map((x, i) => `pair ${i + 1} ${x ? 'maternal left' : 'maternal right'}`).join('; ')}.`),
      h('p', {}, 'Gametes from this cell: ', res.gametes.map(g => genotypeOfCell(g).join(' ')).join(' · ')),
      table(`Different gametes found so far: ${seen.size}${crossover ? '' : ' (maximum 2³ = 8 without crossing over)'}`, ['Gamete alleles', 'Times made'], [...seen.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, v])));
    app.envSet('meiosis', { reroll: true }); if (seen.size >= 6) app.completeLab('assortment');
  };
  return h('div', { class: 'sim' }, h('p', {}, `The model cell has 3 pairs of chromosomes, each pair with a gene (${MODEL_PAIRS.map(p => p.loci.map(l => l.gene || l.name).join(', ')).join('; ')}). Each pair lines up at random, so different cells make different gametes.`),
    checkbox({ label: 'Crossing over (beyond GCSE): makes even more combinations', checked: false, onChange: v => { crossover = v; seen.clear(); out.replaceChildren(); } }),
    h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: make }, 'Run meiosis in one cell'), h('button', { class: 'btn', onclick: () => { for (let i = 0; i < 10; i++) make(); } }, 'Run 10 cells')), out,
    h('p', { class: 'hint' }, 'With n pairs there are 2ⁿ possible line-up combinations: 2²³ ≈ 8.4 million for the 23 human pairs — before crossing over.'));
}

/* ───────────── Codon reader */
function codonReader(app) {
  const tri = triplets(MODEL_GENE); const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
  const table3 = table('Key, given to you as in an exam question (you do not need to learn it)', ['Triplet of bases', 'Amino acid'], [...new Set(tri)].map(c => { const a = codonToAA(c); return [c, a === '*' ? 'end of gene: no amino acid' : `${aa3(a)} (${AMINO[a][1]})`]; }));
  const ask = [1, 3, 4, 6].map(i => ({ i, c: tri[i], a: aa3(codonToAA(tri[i])) }));
  const rows = ask.map(q => { const s = h('select', { id: 'cr' + q.i }, h('option', { value: '' }, 'Choose…'), [...new Set(tri.slice(0, -1).map(c => aa3(codonToAA(c))))].map(x => h('option', { value: x }, x))); return { q, s, row: h('div', { class: 'ctrl sort-row' }, h('label', { for: 'cr' + q.i }, `Triplet ${q.i + 1}: ${q.c}`), s) }; });
  return h('div', { class: 'sim' }, h('p', {}, `The model gene: ${tri.join(' ')}. A sequence of three bases codes for one amino acid. Use the key to work out the amino acid for each triplet below (an AO2 skill: applying a given key).`), table3, h('div', { class: 'sort-list' }, rows.map(r => r.row)),
    h('button', { class: 'btn primary', onclick: () => { let ok = 0; rows.forEach(r => { const g = r.s.value === r.q.a; r.row.dataset.mark = g ? 'ok' : 'bad'; if (g) ok++; }); fb.textContent = `${ok} of ${rows.length} correct. The whole protein: ${translate(MODEL_GENE).aa.map(aa3).join('–')}.`; if (ok === rows.length) app.completeLab('codonReader'); } }, 'Check'), fb,
    h('p', { class: 'hint' }, 'GCSE does not require you to learn the code or the names of amino acids. Several triplets can code for the same amino acid, which is why some mutations have no effect. Advanced Exploration: the triplets of the copy are called codons, and the last one is a stop codon.'));
}

/* ───────────── Variation chart */
function variationChart(app) {
  const d = heightDataset(); const out = h('div');
  const groups = { clonesSun: 'Cuttings of one plant, full sun', clonesShade: 'Cuttings of one plant, shade', seedsSun: 'Seedlings from many parents, full sun' };
  const draw = key => {
    const bins = histogram(d[key], 2, 8);
    const fig = graphFigure({ title: `Height of ${groups[key].toLowerCase()} (n = ${d[key].length})`, yLabel: 'Number of plants', bars: bins.map(b => ({ label: `${b.from}–${b.to}`, value: b.count })) }, h);
    out.replaceChildren(fig, table('Summary', ['Group', 'Mean (cm)', 'Range (cm)'], Object.entries(groups).map(([k, n]) => [n, fmt(meanOf(d[k]), 1), `${fmt(Math.min(...d[k]), 1)}–${fmt(Math.max(...d[k]), 1)}`])));
    app.envSet('variation', { show: key });
  };
  draw('seedsSun');
  const q = h('fieldset', {}, h('legend', {}, 'Which comparison shows the effect of the ENVIRONMENT alone?'), [['a', 'Cuttings in sun vs cuttings in shade'], ['b', 'Seedlings in sun vs cuttings in sun'], ['c', 'Seedlings vs cuttings in shade']].map(([v, l]) => h('div', { class: 'opt' }, h('input', { type: 'radio', name: 'vq', id: 'vq' + v, value: v }), h('label', { for: 'vq' + v }, l))));
  const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
  return h('div', { class: 'sim' }, simNote(), select({ label: 'Histogram', value: 'seedsSun', options: Object.entries(groups), onChange: draw }), out, q,
    h('button', { class: 'btn', onclick: () => { const v = q.querySelector('input:checked')?.value; const ok = v === 'a'; fb.textContent = ok ? '✓ The cuttings are clones (identical genes), so differences between sun and shade must be environmental.' : '✗ Compare groups that differ ONLY in environment: the two groups of clones.'; if (ok) app.completeLab('variationChart'); } }, 'Check'), fb,
    h('p', { class: 'hint' }, 'Height is continuous variation, so it is shown as a histogram with no gaps between the bars. Blood group would be discontinuous: use a bar chart.'));
}

/* ───────────── Mutation lab */
const PRESET_MUTATIONS = [
  ['ATGGCTAAAGGCTTCCATGAATGGCTGTCTGGTCGCGACTAA', 'Original gene'],
  ['ATGGCTAAAGGCTTCCACGAATGGCTGTCTGGTCGCGACTAA', 'Substitution, triplet 6: CAT → CAC'],
  ['ATGGCGAAAGGCTTCCATGAATGGCTGTCTGGTCGCGACTAA', 'Substitution, triplet 2: GCT → GCG'],
  ['ATGGCTAAAGGCTTCCATGAATGGCTGTCTGGTCGCGAGTAA', 'Substitution, triplet 13: GAC → GAG'],
  ['ATGGCTAAAGGCTTCCATGAATGGCTGTCTCGTCGCGACTAA', 'Substitution, triplet 11: GGT → CGT'],
  ['ATGGCTAAAGGCTTCCGTGAATGGCTGTCTGGTCGCGACTAA', 'Substitution, triplet 6: CAT → CGT'],
  ['ATGGCTAAAGGCTAACATGAATGGCTGTCTGGTCGCGACTAA', 'Substitution, triplet 5: TTC → TAA (a stop triplet)'],
  ['ATGGCTAAAGGCTTCCATGAATGACTGTCTGGTCGCGACTAA', 'Substitution, triplet 8: TGG → TGA'],
  ['ATGGCTAAAGCTTCCATGAATGGCTGTCTGGTCGCGACTAA', 'Deletion of one base in triplet 4 (modelling a mutation)']
];
function mutationLab(app) {
  const out = h('div', { 'aria-live': 'polite' }); const log = []; const logBox = h('div');
  const show = seq => {
    const cmp = compareMutation(MODEL_GENE, seq); const res = enzymeOutcome(cmp);
    out.replaceChildren(h('dl', { class: 'readout' }, ...[['Gene', triplets(seq).join(' ')], ['Protein', translate(seq).aa.map(aa3).join('–')], ['Amino acids changed', cmp.changes.length ? cmp.changes.map(c => `${c.from ? aa3(c.from) : '—'}${c.pos}→${c.to ? aa3(c.to) : 'stop/none'}`).join(', ') : 'none'], ['Effect (model)', res.text], ['Substrate fits active site?', res.fits ? 'yes' : 'no'], ['Relative activity (model)', Math.round(res.activity * 100) + '%']].flatMap(([a, b]) => [h('dt', {}, a), h('dd', {}, b)])));
    app.envSet('mutation', { seq });
    if (seq !== MODEL_GENE) { log.push([PRESET_MUTATIONS.find(p => p[0] === seq)?.[1] || 'Your mutation', cmp.kind, Math.round(res.activity * 100) + '%']); if (log.length > 10) log.shift(); logBox.replaceChildren(table('Your tests', ['Mutation', 'Type', 'Activity (model)'], log)); }
    if (log.length >= 4) app.completeLab('mutationLab');
  };
  const own = h('input', { type: 'text', id: 'mut-own', value: MODEL_GENE, spellcheck: 'false', style: { width: '100%', fontFamily: 'monospace' } });
  show(MODEL_GENE);
  return h('div', { class: 'sim' }, h('p', {}, 'Higher Tier (Biology only). The model enzyme has 13 amino acids; in the model, Phe5, His6 and Glu7 line the active site. Real enzymes have hundreds. Try each mutation and see what happens to the protein and its shape.'),
    select({ label: 'Choose a mutation', value: MODEL_GENE, options: PRESET_MUTATIONS, onChange: show }),
    h('label', { for: 'mut-own' }, 'Or edit the gene yourself (A, T, C, G only):'), own, h('button', { class: 'btn small', onclick: () => { const s = clean(own.value).replace(/U/g, 'T'); if (s.length < 6) { announce('Type at least two triplets.'); return; } show(s.slice(0, 60)); } }, 'Test my gene'),
    out, logBox, h('p', { class: 'hint' }, 'Most mutations do not change the protein or only change it slightly. A few change its shape: an enzyme may no longer fit its substrate, or a structural protein may lose its strength.'));
}

/* ───────────── Breeding simulator */
function breedingSim(app) {
  const o = { scenario: 'wheat', parents: 20, gens: 10 }; const out = h('div');
  const fig1 = graphFigure({ title: 'Mean value', xLabel: 'Generation', yLabel: 'Mean', series: [] }, h);
  const fig2 = graphFigure({ title: 'Genetic variation', xLabel: 'Generation', yLabel: 'Diversity (% of start)', series: [] }, h);
  const run = () => {
    const sel = runBreeding({ scenario: o.scenario, parents: o.parents, generations: o.gens, select: true, seed: 11 });
    const rnd = runBreeding({ scenario: o.scenario, parents: o.parents, generations: o.gens, select: false, seed: 11 });
    const sc = BREEDING_SCENARIOS[o.scenario]; const d0 = sel.history[0].diversity;
    fig1.redraw({ title: `${sc.label}: mean (${sc.unit})`, xLabel: 'Generation', yLabel: `Mean (${sc.unit})`, yMin: 0, series: [{ name: 'Selective breeding', points: sel.history.map(x => [x.gen, x.mean]), line: true }, { name: 'Random parents (control)', points: rnd.history.map(x => [x.gen, x.mean]), line: true }] });
    fig2.redraw({ title: 'Genetic variation (diversity at marker genes)', xLabel: 'Generation', yLabel: 'Diversity (% of start)', yMin: 0, series: [{ name: 'Selective breeding', points: sel.history.map(x => [x.gen, 100 * x.diversity / d0]), line: true }, { name: 'Random parents (control)', points: rnd.history.map(x => [x.gen, 100 * x.diversity / d0]), line: true }] });
    const L = sel.history.at(-1), F = sel.history[0];
    out.replaceChildren(table('After selective breeding', ['', 'Generation 0', `Generation ${L.gen}`], [['Mean', `${fmt(F.mean, 2)} ${sc.unit}`, `${fmt(L.mean, 2)} ${sc.unit}`], ['Reaching the target', `${fmt(F.reachTarget, 0)}%`, `${fmt(L.reachTarget, 0)}%`], ['Showing an inherited defect', `${fmt(F.affected, 1)}%`, `${fmt(L.affected, 1)}%`]]));
    app.envSet('breeding', { scenario: o.scenario }); app.completeLab('breedingSim');
  };
  run();
  return h('div', { class: 'sim' }, simNote(), h('p', {}, 'Each generation, the breeder chooses parents with the most desirable characteristic and breeds them. A control line chooses parents at random. Fewer parents means stronger selection but more inbreeding.'),
    select({ label: 'Breeding for', value: o.scenario, options: Object.entries(BREEDING_SCENARIOS).map(([k, v]) => [k, v.label]), onChange: v => { o.scenario = v; run(); } }),
    slider({ label: 'Parents chosen each generation', min: 2, max: 60, value: o.parents, onInput: v => { o.parents = +v; run(); } }),
    slider({ label: 'Generations', min: 2, max: 20, value: o.gens, onInput: v => { o.gens = +v; run(); } }),
    h('div', { class: 'split' }, fig1, fig2), out,
    h('p', { class: 'hint' }, 'Genetic variation falls in BOTH lines because only a few parents breed each generation (try 4 parents, then 60). Selective breeding often uses few, closely related parents, which leads to inbreeding. It uses variation that already exists: it cannot add a gene the species does not have — that needs genetic engineering.'));
}

/* ───────────── Hub */
const HUB = [['punnettBuilder', '🟩 Punnett square builder'], ['probabilitySim', '🎲 Probability and sample size'], ['pedigree', '🌳 Family trees'], ['basePairBuilder', '🧬 Base-pair builder (HT)'], ['assortment', '🔀 Gamete combinations'], ['codonReader', '🔤 Triplet code reader'], ['mutationLab', '🔬 Mutation lab (HT)'], ['variationChart', '📊 Variation histograms'], ['breedingSim', '🌾 Selective breeding']];

export const SIMULATORS = {
  simulator: { title: 'Genetics simulators', spec: ['4.6'], render: app => h('div', { class: 'sim' }, h('p', {}, 'Every simulator uses the same genetics model as the 3-D scenes. If the matching scene is on screen, it updates too.'),
    h('ul', { class: 'lab-list' }, HUB.map(([id, l]) => h('li', {}, h('button', { class: 'btn ghost', onclick: () => app.openLab(id) }, l, app.state.labs[id] ? ' ✓' : '')))) ) },
  punnettBuilder: { title: 'Punnett square builder', spec: ['4.6.1.6'], render: punnettBuilder },
  probabilitySim: { title: 'Probability and sample size', spec: ['4.6.1.6'], render: probabilitySim },
  pedigree: { title: 'Family trees (pedigrees)', spec: ['4.6.1.6', '4.6.1.7'], render: pedigree },
  basePairBuilder: { title: 'Base-pair builder', spec: ['4.6.1.5'], level: 'higher', render: basePairBuilder },
  assortment: { title: 'How many different gametes?', spec: ['4.6.1.2'], render: assortment },
  codonReader: { title: 'Reading the triplet code', spec: ['4.6.1.5'], render: codonReader },
  variationChart: { title: 'Variation: genes or environment?', spec: ['4.6.2.1'], render: variationChart },
  mutationLab: { title: 'Mutation lab', spec: ['4.6.1.5', '4.6.2.1'], level: 'higher', render: mutationLab },
  breedingSim: { title: 'Selective breeding simulator', spec: ['4.6.2.3'], render: breedingSim }
};
