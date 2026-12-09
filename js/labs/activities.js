/** Sorting, matching, sequencing, Punnett and calculation activities (checked by selection, never by keyword).
 *  sortTask and sequenceTask are reused from Neural / Botanical Expedition; all activity content is new. */
import { h, announce, table, slider, select, checkbox, fmt } from '../ui/dom.js';

/** Generic categorise activity: items → categories via select menus (fully keyboard accessible). */
export function sortTask({ intro, categories, items, id, app, explain }) {
  const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
  const answers = {};
  const rows = items.map((it, i) => {
    const sid = id + 's' + i;
    const s = h('select', { id: sid, onchange: e => answers[i] = e.target.value }, h('option', { value: '' }, 'Choose…'), categories.map(c => h('option', { value: c }, c)));
    return h('div', { class: 'ctrl sort-row' }, h('label', { for: sid }, it.text), s);
  });
  const check = h('button', { class: 'btn primary', onclick: () => {
    let ok = 0;
    rows.forEach((r, i) => { const good = answers[i] === items[i].cat; r.dataset.mark = good ? 'ok' : 'bad'; if (good) ok++; let w = r.querySelector('.why'); if (!w) { w = h('div', { class: 'why' }); r.append(w); } w.textContent = good ? '' : (items[i].why || `Answer: ${items[i].cat}.`); });
    fb.textContent = `${ok} of ${items.length} correct.` + (ok === items.length ? ' Excellent — activity complete.' : ' Look at the rows marked ✗ and try again.');
    if (ok === items.length) app.completeLab(id);
  } }, 'Check answers');
  return h('div', { class: 'activity' }, h('p', {}, intro), h('div', { class: 'sort-list' }, rows), check, fb, explain ? h('details', {}, h('summary', {}, 'Summary'), h('p', {}, explain)) : null);
}
/** Sequencing task with up/down buttons. */
export function sequenceTask({ intro, steps, id, app }) {
  const order = steps.map((s, i) => ({ s, i })).sort((a, b) => ((a.i * 7 + 3) % steps.length) - ((b.i * 7 + 3) % steps.length));
  if (order.every((x, k) => x.i === k)) order.reverse();
  const ol = h('ol', { class: 'method-list' }); const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
  let checked = false;
  const draw = (focusIdx, which) => {
    ol.replaceChildren(...order.map((m, k) => h('li', { 'data-mark': checked ? (m.i === k ? 'ok' : 'bad') : null }, h('span', {}, m.s), h('span', { class: 'mv' },
      h('button', { class: 'icon-btn', 'aria-label': 'Move up: ' + m.s, disabled: k === 0, onclick: () => { [order[k - 1], order[k]] = [order[k], order[k - 1]]; checked = false; draw(k - 1, 0); } }, '▲'),
      h('button', { class: 'icon-btn', 'aria-label': 'Move down: ' + m.s, disabled: k === order.length - 1, onclick: () => { [order[k + 1], order[k]] = [order[k], order[k + 1]]; checked = false; draw(k + 1, 1); } }, '▼')))));
    if (focusIdx != null) ol.children[focusIdx]?.querySelectorAll('button')[which]?.focus();
  };
  draw();
  return h('div', { class: 'activity' }, h('p', {}, intro), ol, h('button', { class: 'btn primary', onclick: () => { checked = true; draw(); const ok = order.filter((m, k) => m.i === k).length; fb.textContent = `${ok} of ${order.length} in the correct position.` + (ok === order.length ? ' Sequence complete!' : ''); if (ok === order.length) app.completeLab(id); } }, 'Check order'), fb);
}



/** Numeric answer rows: [{q, answer, tol, unit, why}] checked on demand. */
function numberTask({ id, app, intro, rows, after }) {
  const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
  const items = rows.map((r, i) => {
    const iid = `${id}-n${i}`; const inp = h('input', { id: iid, type: 'text', inputmode: 'decimal', autocomplete: 'off', style: { width: '7em' } });
    const row = h('div', { class: 'ctrl sort-row' }, h('label', { for: iid }, r.q), h('span', {}, inp, ' ', r.unit || ''));
    row.check = () => { const v = parseFloat(inp.value.replace(/[^0-9.\-]/g, '')); const ok = Number.isFinite(v) && Math.abs(v - r.answer) <= (r.tol ?? 0); row.dataset.mark = ok ? 'ok' : 'bad'; let w = row.querySelector('.why'); if (!w) { w = h('div', { class: 'why' }); row.append(w); } w.textContent = ok ? (r.why || '') : `Answer: ${r.answer} ${r.unit || ''}. ${r.why || ''}`; return ok; };
    return row;
  });
  return h('div', { class: 'activity' }, h('p', {}, intro), h('div', { class: 'sort-list' }, items),
    h('button', { class: 'btn primary', onclick: () => { const ok = items.filter(r => r.check()).length; fb.textContent = `${ok} of ${items.length} correct.` + (ok === items.length ? ' Activity complete.' : ''); if (ok === items.length) app.completeLab(id); } }, 'Check answers'), fb, after || null);
}
/** A two-allele Punnett square to fill in with selects, then a probability question. */
export function punnettTask({ id, app, intro, p1, p2, options, question, qOptions, qAnswer, explain }) {
  const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
  const a = [p1[0], p1.slice(1)], b = [p2[0], p2.slice(1)];
  const norm = (x, y) => { if (x === 'X' || y === 'X') return x === 'X' ? x + y : y + x; return x === x.toUpperCase() ? x + y : y + x; };
  const cells = []; const sel = (r, c) => { const s = h('select', { 'aria-label': `Offspring from ${a[r]} (parent 1) and ${b[c]} (parent 2)` }, h('option', { value: '' }, '?'), options.map(o => h('option', { value: o }, o))); cells.push({ s, want: norm(a[r], b[c]) }); return s; };
  const grid = h('table', { class: 'data punnett' }, h('caption', {}, `Punnett square: parent 1 (${p1}) gametes down the side, parent 2 (${p2}) gametes across the top`),
    h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Gametes'), b.map(x => h('th', { scope: 'col' }, x)))),
    h('tbody', {}, a.map((x, r) => h('tr', {}, h('th', { scope: 'row' }, x), b.map((_, c) => h('td', {}, sel(r, c)))))));
  const name = id + '-q';
  const q = h('fieldset', {}, h('legend', {}, question), qOptions.map((o, i) => h('div', { class: 'opt' }, h('input', { type: 'radio', name, id: name + i, value: i }), h('label', { for: name + i }, o))));
  return h('div', { class: 'activity' }, h('p', {}, intro), grid, q, h('button', { class: 'btn primary', onclick: () => {
    let ok = 0; cells.forEach(c => { const good = c.s.value === c.want; c.s.parentElement.dataset.mark = good ? 'ok' : 'bad'; if (good) ok++; });
    const ch = q.querySelector('input:checked'); const qok = ch && +ch.value === qAnswer;
    fb.textContent = `Punnett square: ${ok} of 4 cells correct. ` + (ch ? (qok ? '✓ Probability correct. ' : `✗ The answer is ${qOptions[qAnswer]}. `) : 'Choose an answer to the question. ') + explain;
    if (ok === 4 && qok) app.completeLab(id);
  } }, 'Check'), fb);
}
/** Free-text reflection saved to the journal (self-assessed, never keyword-marked). */
function reflect(app, id, title, prompt) {
  const ta = h('textarea', { rows: 4, id: id + '-r' }); const b = h('button', { class: 'btn', onclick: () => { if (!ta.value.trim()) return; app.addJournal({ type: 'reflection', title, text: ta.value.trim() }); b.textContent = '✓ Saved to journal'; } }, 'Save to journal');
  return h('div', {}, h('label', { for: id + '-r' }, prompt), ta, b, h('p', { class: 'hint' }, 'Your writing is saved for you and your teacher to review. It is not marked automatically.'));
}

export const ACTIVITIES = {
  /* ── CP1 */
  chromosomeCount: { title: 'Chromosome numbers', spec: ['4.6.1.2', '4.6.1.8'], render: app => numberTask({ id: 'chromosomeCount', app,
    intro: 'Body cells have chromosomes in pairs. Gametes have one chromosome from each pair (a single set). Work out the missing numbers.',
    rows: [
      { q: 'Human body cell: 46 chromosomes. How many pairs?', answer: 23, unit: 'pairs' },
      { q: 'Human egg cell: how many chromosomes?', answer: 23, unit: 'chromosomes' },
      { q: 'Dog body cell: 78. How many in a dog sperm cell?', answer: 39, unit: 'chromosomes' },
      { q: 'Fruit fly gamete: 4. How many in a fruit fly body cell?', answer: 8, unit: 'chromosomes' },
      { q: 'Pea plant pollen nucleus: 7. How many in a pea leaf cell?', answer: 14, unit: 'chromosomes' },
      { q: 'Potato body cell: 48. How many in a potato egg cell?', answer: 24, unit: 'chromosomes', why: 'A potato has more chromosomes than a human, but chromosome number does not show how complex an organism is.' }
    ] }) },
  genomeUses: { title: 'Why study the human genome?', spec: ['4.6.1.4'], render: app => sortTask({ id: 'genomeUses', app,
    intro: 'The specification names three uses of understanding the human genome. Match each example to its use.',
    categories: ['Searching for genes linked to disease', 'Understanding and treating inherited disorders', 'Tracing human migration patterns from the past'],
    items: [
      { text: 'Comparing the DNA of thousands of people with and without type 2 diabetes to find variants that are more common in those with it', cat: 'Searching for genes linked to disease' },
      { text: 'Identifying the exact allele that causes cystic fibrosis so that a family can be tested', cat: 'Understanding and treating inherited disorders' },
      { text: 'Finding that a rare variant is shared by people now living on different continents', cat: 'Tracing human migration patterns from the past' },
      { text: 'Developing a treatment that targets the faulty membrane protein in cystic fibrosis', cat: 'Understanding and treating inherited disorders' },
      { text: 'Using DNA from ancient bones to show when early humans reached a region', cat: 'Tracing human migration patterns from the past' },
      { text: 'Finding genes that increase the risk of some cancers', cat: 'Searching for genes linked to disease' }
    ] }) },
  /* ── CP2 */
  nucleotideBuilder: { title: 'Build a nucleotide', spec: ['4.6.1.5'], render: app => {
    const parts = ['Sugar', 'Phosphate group', 'One base (A, T, C or G)', 'Amino acid', 'Glucose', 'Two bases', 'Fatty acid'];
    const want = new Set([0, 1, 2]); const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const fs = h('fieldset', {}, h('legend', {}, 'Select the THREE parts of one DNA nucleotide.'), parts.map((p, i) => h('div', { class: 'opt' }, h('input', { type: 'checkbox', id: 'nb' + i, value: i }), h('label', { for: 'nb' + i }, p))));
    const order = select({ label: 'Which part is the base attached to?', value: '', options: [['', 'Choose…'], ['sugar', 'The sugar'], ['phosphate', 'The phosphate group'], ['base', 'Another base']] });
    return h('div', { class: 'activity' }, h('p', {}, 'DNA is a polymer: a long chain of repeating units called nucleotides. Use the 3D nucleotide inspector at this stop to help.'), fs, order,
      h('button', { class: 'btn primary', onclick: () => {
        const got = new Set([...fs.querySelectorAll('input:checked')].map(c => +c.value)); const ok1 = got.size === 3 && [...want].every(x => got.has(x)); const ok2 = order.input.value === 'sugar';
        fb.textContent = (ok1 ? '✓ Sugar + phosphate + one base. ' : '✗ A nucleotide is a sugar and a phosphate group with one base. ') + (ok2 ? '✓ The base is attached to the sugar; sugars and phosphates alternate along the backbone.' : '✗ The base is attached to the sugar.');
        if (ok1 && ok2) app.completeLab('nucleotideBuilder');
      } }, 'Check'), fb);
  } },
  /* ── CP3 */
  meiosisSequence: { title: 'Put meiosis in order', spec: ['4.6.1.2'], render: app => sequenceTask({ id: 'meiosisSequence', app,
    intro: 'Arrange the events that make gametes. (You do not need the names of the stages for GCSE.)',
    steps: ['A body cell with chromosomes in pairs', 'Copies of the genetic information are made', 'The cell divides for the first time: one chromosome from each pair goes to each new cell', 'The two cells divide again: the copies separate', 'Four gametes, each with a single set of chromosomes, all genetically different', 'At fertilisation, two gametes fuse to restore the full number'] }) },
  mitosisMeiosisSort: { title: 'Mitosis, meiosis or both?', spec: ['4.6.1.1', '4.6.1.2'], render: app => sortTask({ id: 'mitosisMeiosisSort', app,
    intro: 'Decide whether each statement is true of mitosis, meiosis or both.',
    categories: ['Mitosis', 'Meiosis', 'Both'],
    items: [
      { text: 'Makes gametes', cat: 'Meiosis' }, { text: 'Makes genetically identical cells', cat: 'Mitosis' },
      { text: 'The DNA is copied first', cat: 'Both' }, { text: 'The cell divides twice', cat: 'Meiosis' },
      { text: 'Used for growth and repair', cat: 'Mitosis' }, { text: 'Halves the number of chromosomes', cat: 'Meiosis' },
      { text: 'Used in asexual reproduction', cat: 'Mitosis' }, { text: 'Happens in cells with a nucleus', cat: 'Both' }
    ], explain: 'Mitosis: one division, two identical cells. Meiosis: two divisions, four genetically different gametes with a single set of chromosomes.' }) },
  /* ── CP4 */
  reproSort: { title: 'Sexual or asexual?', spec: ['4.6.1.1', '4.6.1.3'], render: app => sortTask({ id: 'reproSort', app,
    intro: 'Classify each example.',
    categories: ['Sexual reproduction', 'Asexual reproduction'],
    items: [
      { text: 'A strawberry plant grows a runner that roots and forms a new plant', cat: 'Asexual reproduction' },
      { text: 'A pollen nucleus fuses with an egg cell in a flower', cat: 'Sexual reproduction' },
      { text: 'A potato tuber sprouts into a new plant', cat: 'Asexual reproduction' },
      { text: 'A yeast cell grows a bud that breaks off', cat: 'Asexual reproduction' },
      { text: 'A bacterium copies its DNA and splits in two (binary fission — not mitosis)', cat: 'Asexual reproduction', why: 'Asexual: one parent, no gametes. Bacteria have no nucleus, so this is not mitosis.' },
      { text: 'Malarial parasites fuse gametes inside a mosquito', cat: 'Sexual reproduction' },
      { text: 'A mushroom releases spores that grow into identical fungi', cat: 'Asexual reproduction' },
      { text: 'A sperm cell fertilises an egg cell in the oviduct', cat: 'Sexual reproduction' }
    ] }) },
  reproProsCons: { title: 'Advantages of each type of reproduction', spec: ['4.6.1.3'], sep: true, render: app => h('div', {}, sortTask({ id: 'reproProsCons', app,
    intro: 'Which type of reproduction does each statement describe an ADVANTAGE of?',
    categories: ['Sexual reproduction', 'Asexual reproduction'],
    items: [
      { text: 'Produces variation in the offspring', cat: 'Sexual reproduction' },
      { text: 'Only one parent is needed', cat: 'Asexual reproduction' },
      { text: 'If the environment changes, some offspring may survive (natural selection)', cat: 'Sexual reproduction' },
      { text: 'More time- and energy-efficient: no need to find a mate', cat: 'Asexual reproduction' },
      { text: 'Faster', cat: 'Asexual reproduction' },
      { text: 'Humans can speed up natural selection by selective breeding to increase food production', cat: 'Sexual reproduction' },
      { text: 'Many identical offspring when conditions are favourable', cat: 'Asexual reproduction' }
    ] }), reflect(app, 'reproProsCons', 'Why do some organisms use both methods?', 'Explain why a daffodil both makes seeds and grows new bulbs.')) },
  /* ── CP5 */
  proteinSequence: { title: 'Protein synthesis in order', spec: ['4.6.1.5'], level: 'higher', sep: true, render: app => sequenceTask({ id: 'proteinSequence', app,
    intro: 'Higher Tier. Put the steps of protein synthesis in order.',
    steps: ['The gene is a section of DNA in the nucleus', 'A template copy of the gene is made', 'The template leaves the nucleus and reaches a ribosome', 'The ribosome reads the template one triplet at a time', 'Carrier molecules bring specific amino acids in the correct order', 'Amino acids are joined into a chain until the chain is complete', 'The chain folds into a unique shape so the protein can do its job'] }) },
  /* ── CP6 */
  termsMatch: { title: 'Genetic terms', spec: ['4.6.1.6'], render: app => sortTask({ id: 'termsMatch', app,
    intro: 'Match each description to the correct term.',
    categories: ['Gamete', 'Chromosome', 'Gene', 'Allele', 'Dominant', 'Recessive', 'Homozygous', 'Heterozygous', 'Genotype', 'Phenotype'],
    items: [
      { text: 'A sex cell with a single set of chromosomes', cat: 'Gamete' },
      { text: 'A long DNA molecule carrying many genes', cat: 'Chromosome' },
      { text: 'A section of DNA that codes for a protein', cat: 'Gene' },
      { text: 'A different form of the same gene', cat: 'Allele' },
      { text: 'Expressed even if only one copy is present', cat: 'Dominant' },
      { text: 'Only expressed if two copies are present', cat: 'Recessive' },
      { text: 'Two identical alleles, e.g. pp', cat: 'Homozygous' },
      { text: 'Two different alleles, e.g. Pp', cat: 'Heterozygous' },
      { text: 'The alleles present, e.g. Pp', cat: 'Genotype' },
      { text: 'The characteristic expressed, e.g. purple flowers', cat: 'Phenotype' }
    ] }) },
  mendelRatio: { title: 'Mendel’s pea data', spec: ['4.6.3.3', '4.6.1.6'], sep: true, render: app => numberTask({ id: 'mendelRatio', app,
    intro: 'Mendel crossed hybrid pea plants (what we now call heterozygous) and counted the offspring. Calculate each dominant : recessive ratio in the form x : 1, to 2 decimal places (divide the larger number by the smaller). Data: Mendel (1866), Experiments on Plant Hybridization.',
    rows: [
      { q: 'Seed shape: 5474 round, 1850 wrinkled', answer: 2.96, tol: 0.01, unit: ': 1' },
      { q: 'Seed colour: 6022 yellow, 2001 green', answer: 3.01, tol: 0.01, unit: ': 1' },
      { q: 'Flower colour: 705 purple, 224 white', answer: 3.15, tol: 0.01, unit: ': 1' },
      { q: 'Pod shape: 882 inflated, 299 constricted', answer: 2.95, tol: 0.01, unit: ': 1' },
      { q: 'Stem length: 787 tall, 277 short', answer: 2.84, tol: 0.01, unit: ': 1' }
    ],
    after: h('p', { class: 'hint' }, 'All the ratios are close to 3 : 1. Mendel suggested that “units” (now called alleles) are passed on unchanged, one from each parent. His work was not recognised until after his death, because nobody yet knew about chromosomes or genes.') }) },
  /* ── CP7 */
  cfCross: { title: 'Cystic fibrosis: a carrier cross', spec: ['4.6.1.6', '4.6.1.7'], render: app => punnettTask({ id: 'cfCross', app,
    intro: 'Two parents are both carriers of cystic fibrosis (Ff). F = working allele (dominant); f = cystic fibrosis allele (recessive). Complete the Punnett square.',
    p1: 'Ff', p2: 'Ff', options: ['FF', 'Ff', 'ff'],
    question: 'What is the probability that a child of these parents has cystic fibrosis?', qOptions: ['0.25 (1 in 4)', '0.5 (1 in 2)', '0.75 (3 in 4)', '0 — carriers cannot have an affected child'], qAnswer: 0,
    explain: 'Only ff has cystic fibrosis: 1 of 4 outcomes. Ff children (2 of 4, probability 0.5) are carriers like their parents.' }) },
  sexCross: { title: 'Boy or girl?', spec: ['4.6.1.8'], render: app => punnettTask({ id: 'sexCross', app,
    intro: 'Mother XX, father XY. Complete the Punnett square.',
    p1: 'XX', p2: 'XY', options: ['XX', 'XY', 'YY'],
    question: 'What proportion of the children are expected to be male?', qOptions: ['1 : 1 (50%)', '3 : 1 (75%)', '1 : 3 (25%)', 'It depends on the mother'], qAnswer: 0,
    explain: 'Every egg has an X. Half the sperm carry X and half carry Y, so the chance of a boy is 0.5 for every child.' }) },
  screeningDebate: { title: 'Embryo screening: weighing the issues', spec: ['4.6.1.7'], render: app => h('div', {}, sortTask({ id: 'screeningDebate', app,
    intro: 'Embryos produced by IVF can be screened for the alleles that cause genetic disorders. Classify each point as an economic, social or ethical issue.',
    categories: ['Economic', 'Social', 'Ethical'],
    items: [
      { text: 'Screening is expensive, but lifelong treatment for a disorder also costs a lot', cat: 'Economic' },
      { text: 'Some people believe it is wrong to destroy embryos that carry a disorder allele', cat: 'Ethical' },
      { text: 'People with a disorder may feel society sees their lives as less valuable', cat: 'Social' },
      { text: 'Some worry it could lead to choosing embryos for characteristics that are not medical', cat: 'Ethical' },
      { text: 'Families may come under pressure to have screening', cat: 'Social' },
      { text: 'Health services must decide how much funding to give screening', cat: 'Economic' }
    ] }), reflect(app, 'screeningDebate', 'My view on embryo screening', 'Write a short, balanced judgement: give a reason for and a reason against, then your conclusion.')) },
  /* ── CP9 */
  geSequence: { title: 'Genetic engineering: the steps', spec: ['4.6.2.4'], level: 'higher', render: app => sequenceTask({ id: 'geSequence', app,
    intro: 'Higher Tier. Order the steps used to make bacteria that produce human insulin.',
    steps: ['Enzymes are used to isolate (cut out) the human insulin gene', 'The same enzymes cut open a bacterial plasmid (the vector)', 'The gene is inserted into the plasmid', 'The plasmid is put into a bacterial cell', 'The bacteria multiply in a fermenter, each making human insulin', 'The insulin is extracted and purified'] }) },
  gmDebate: { title: 'GM crops: benefits and concerns', spec: ['4.6.2.4'], render: app => h('div', {}, sortTask({ id: 'gmDebate', app,
    intro: 'Classify each statement.',
    categories: ['Benefit', 'Concern or risk'],
    items: [
      { text: 'Crops resistant to insect attack need less insecticide spraying', cat: 'Benefit' },
      { text: 'GM crops generally show increased yields', cat: 'Benefit' },
      { text: 'Effects on populations of wild flowers and insects', cat: 'Concern or risk' },
      { text: 'Some people feel the long-term effects of eating GM crops have not been fully explored', cat: 'Concern or risk' },
      { text: 'Crops can be engineered to resist diseases or give bigger, better fruit', cat: 'Benefit' },
      { text: 'Some people object to moving genes between species', cat: 'Concern or risk' }
    ] }), reflect(app, 'gmDebate', 'Should GM crops be grown?', 'Give your judgement with one benefit, one concern and a reason.')) },
  cloningSequence: { title: 'Cloning methods', spec: ['4.6.2.5'], sep: true, render: app => h('div', {}, sortTask({ id: 'cloningSequence', app,
    intro: 'Name the cloning method described.',
    categories: ['Cuttings', 'Tissue culture', 'Embryo transplants', 'Adult cell cloning'],
    items: [
      { text: 'A gardener cuts a shoot from a plant and plants it', cat: 'Cuttings' },
      { text: 'Small groups of cells are grown on a sterile growth medium to preserve a rare plant', cat: 'Tissue culture' },
      { text: 'Cells are split apart from an early embryo and put into host mothers', cat: 'Embryo transplants' },
      { text: 'A skin-cell nucleus is put into an egg cell whose nucleus has been removed', cat: 'Adult cell cloning' },
      { text: 'A nursery produces thousands of identical orchids', cat: 'Tissue culture' },
      { text: 'An electric shock stimulates the egg cell to divide', cat: 'Adult cell cloning' }
    ] }), sequenceTask({ id: 'cloningSequenceOrder', app, intro: 'Now put the steps of adult cell cloning in order.',
      steps: ['The nucleus is removed from an unfertilised egg cell', 'The nucleus from an adult body cell is inserted into the egg cell', 'An electric shock stimulates the egg cell to divide to form an embryo', 'When it is a ball of cells, the embryo is inserted into the womb of an adult female', 'The clone is genetically identical to the adult that gave the body cell'] })) },
  historyTimeline: { title: 'How our understanding of genetics developed', spec: ['4.6.3.3'], sep: true, render: app => sequenceTask({ id: 'historyTimeline', app,
    intro: 'Put these developments in time order (oldest first).',
    steps: ['Mid-19th century: Mendel’s breeding experiments on pea plants show characteristics are passed on as “units”', 'Late 19th century: the behaviour of chromosomes during cell division is observed', 'Early 20th century: chromosomes and Mendel’s “units” are seen to behave in similar ways — units (genes) are on chromosomes', 'Mid-20th century: the structure of DNA is determined (1953) and how genes work is worked out', '2003: the Human Genome Project completes a reference sequence of the human genome'] }) }
};
