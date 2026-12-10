/** Exam practice, checkpoint challenges, extended responses and maths skills. */
import { h, fmt, table, select, announce } from '../ui/dom.js';
import { QUESTIONS, EXTENDED, challengeFor, questionTierOk } from '../data/questions.js';
import { CHECKPOINTS } from '../data/stops.js';
import { MISCONCEPTIONS } from '../data/misconceptions.js';
import { graphFigure } from '../ui/graph.js';

const tierOk = questionTierOk;

/** Render one question item; onAnswer(correct:boolean). */
export function questionCard(q, { onAnswer, n } = {}) {
  const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
  const tags = h('p', { class: 'qtags' }, h('span', { class: 'tag' }, q.ao), h('span', { class: 'tag' }, q.marks + (q.marks === 1 ? ' mark' : ' marks')), q.tier === 'H' ? h('span', { class: 'tag ht' }, 'Higher Tier') : q.tier === 'A' ? h('span', { class: 'tag beyond' }, 'Advanced Exploration (not needed for GCSE marks)') : null, q.sep ? h('span', { class: 'tag sep' }, 'Biology only') : null, ...q.spec.map(s => h('span', { class: 'tag ghost' }, s)));
  const name = 'q_' + q.id;
  let body, getAnswer;
  if (q.type === 'mcq') {
    const order = q.options.map((o, i) => i).sort((a, b) => ((a * 5 + q.id.length) % q.options.length) - ((b * 5 + q.id.length) % q.options.length));
    body = h('fieldset', {}, h('legend', {}, (n ? n + '. ' : '') + q.question), order.map(i => h('div', { class: 'opt' }, h('input', { type: 'radio', name, id: name + i, value: i }), h('label', { for: name + i }, q.options[i]))));
    getAnswer = () => { const c = body.querySelector('input:checked'); return c ? +c.value : null; };
  } else if (q.type === 'multi') {
    body = h('fieldset', {}, h('legend', {}, (n ? n + '. ' : '') + q.question), q.options.map((o, i) => h('div', { class: 'opt' }, h('input', { type: 'checkbox', name, id: name + i, value: i }), h('label', { for: name + i }, o))));
    getAnswer = () => [...body.querySelectorAll('input:checked')].map(c => +c.value);
  } else {
    const inp = h('input', { type: 'text', inputmode: 'decimal', id: name, autocomplete: 'off' });
    body = h('div', {}, h('label', { for: name, class: 'qtext' }, (n ? n + '. ' : '') + q.question), h('div', { class: 'row' }, inp, h('span', { class: 'unit' }, q.unit)));
    getAnswer = () => { const v = parseFloat(inp.value.replace(/[£,\s]/g, '').replace(/[^0-9.\-eE]/g, '')); return Number.isFinite(v) ? v : null; };
  }
  let answered = false;
  const btn = h('button', { class: 'btn', onclick: () => {
    const a = getAnswer();
    if (a == null || (Array.isArray(a) && !a.length)) { fb.textContent = 'Choose or enter an answer first.'; return; }
    let ok;
    if (q.type === 'mcq') ok = a === q.answer;
    else if (q.type === 'multi') ok = a.length === q.answers.length && q.answers.every(x => a.includes(x));
    else ok = Math.abs(a - q.answer) <= q.tolerance + 1e-9;
    fb.dataset.mark = ok ? 'ok' : 'bad';
    const mis = (q.misconceptions || []).map(id => MISCONCEPTIONS.find(m => m.id === id)).filter(Boolean);
    fb.replaceChildren(h('strong', {}, ok ? '✓ Correct. ' : '✗ Not quite. '),
      q.type === 'numeric' ? `Answer: ${q.answer} ${q.unit}. ${q.working}` : q.type === 'multi' ? `Correct: ${q.answers.map(i => q.options[i]).join('; ')}. ${q.explain}` : (ok ? q.explain : `The answer is “${q.options[q.answer]}”. ${q.explain}`),
      !ok && mis.length ? h('div', { class: 'mis' }, 'Common misconception: ', mis.map(m => `“${m.wrong}” — ${m.right}`).join(' ')) : '');
    if (!answered) { answered = true; onAnswer?.(ok); }
  } }, 'Check answer');
  return h('div', { class: 'qcard', 'data-q': q.id }, tags, body, btn, fb);
}

export function examPractice(app) {
  const f = { cp: 'all', ao: 'all', sep: app.state.sepScience !== false };
  const list = h('div', {}); const summary = h('div', { class: 'score', 'aria-live': 'polite' });
  const score = { asked: 0, right: 0, ao: { AO1: [0, 0], AO2: [0, 0], AO3: [0, 0] } };
  const draw = () => {
    const qs = QUESTIONS.filter(q => (f.cp === 'all' || q.cp === f.cp) && (f.ao === 'all' || q.ao === f.ao) && tierOk(q, app.pathway) && (f.sep || !q.sep));
    const aoCount = ['AO1', 'AO2', 'AO3'].map(a => `${a}: ${qs.filter(q => q.ao === a).reduce((s, q) => s + q.marks, 0)} marks`).join(' · ');
    list.replaceChildren(h('p', { class: 'hint' }, `${qs.length} questions (${aoCount}).`), ...qs.map((q, i) => questionCard(q, { n: i + 1, onAnswer: ok => {
      score.asked++; if (ok) score.right++; score.ao[q.ao][1]++; if (ok) score.ao[q.ao][0]++;
      app.state.exam[q.id] = ok; app.saveProgress();
      summary.textContent = `Score this session: ${score.right} / ${score.asked}. ` + Object.entries(score.ao).filter(([, v]) => v[1]).map(([k, v]) => `${k} ${v[0]}/${v[1]}`).join(' · ');
    } })));
  };
  draw();
  return h('div', {}, h('p', {}, 'Exam-style questions tagged by assessment objective: AO1 knowledge and understanding, AO2 application, AO3 analysis and evaluation. Higher Tier items appear on the Higher and Advanced pathways.'),
    h('div', { class: 'row filters' },
      select({ label: 'Checkpoint', value: 'all', options: [['all', 'All checkpoints'], ...CHECKPOINTS.map(c => [c.id, `${c.n}. ${c.title}`])], onChange: v => { f.cp = v; draw(); } }),
      select({ label: 'Assessment objective', value: 'all', options: [['all', 'All AOs'], ['AO1', 'AO1 knowledge'], ['AO2', 'AO2 application'], ['AO3', 'AO3 analysis/evaluation']], onChange: v => { f.ao = v; draw(); } }),
      select({ label: 'Course', value: f.sep ? 'sep' : 'comb', options: [['sep', 'Biology (separate science)'], ['comb', 'Combined Science (hide Biology-only)']], onChange: v => { f.sep = v === 'sep'; app.state.sepScience = f.sep; app.saveProgress(); draw(); } })),
    summary, list, h('h3', {}, 'Extended responses (levels-marked, self-assessed)'), extendedList(app));
}

export function checkpointChallenge(cpId, app) {
  const qs = challengeFor(cpId, app.pathway);
  const res = {}; const out = h('div', { class: 'score', 'aria-live': 'polite' });
  const cp = CHECKPOINTS.find(c => c.id === cpId);
  const finish = () => {
    const n = Object.keys(res).length; const right = Object.values(res).filter(Boolean).length;
    out.textContent = `${right} / ${qs.length} correct${n < qs.length ? ` (${qs.length - n} still to answer)` : ''}.`;
    if (n === qs.length) {
      app.state.challenges[cpId] = { right, total: qs.length, time: Date.now() };
      const passed = right >= Math.ceil(qs.length * 0.6);
      if (passed) app.awardBadge(cpId);
      out.textContent += passed ? ` Badge earned: ${cp.icon} ${cp.badge}!` : ' Score 60% or more to earn the badge — review the stops and try again.';
      app.saveProgress();
    }
  };
  return h('div', {}, h('p', {}, `${cp.summary} Answer all ${qs.length} questions. 60% or more earns the ${cp.badge} badge.`), ...qs.map((q, i) => questionCard(q, { n: i + 1, onAnswer: ok => { res[q.id] = ok; finish(); } })), out,
    h('button', { class: 'btn ghost', onclick: () => app.openLab('challenge:' + cpId) }, 'Restart challenge'));
}

export function extendedList(app) {
  const items = EXTENDED.filter(e => tierOk(e, app.pathway));
  return h('div', { class: 'er-list' }, items.map(e => h('button', { class: 'btn ghost er-btn', onclick: () => app.openLab('er:' + e.id) }, `${e.title} — “${e.command}” (${e.marks} marks)${e.tier === 'H' ? ' · HT' : ''}${e.sep ? ' · Biology only' : ''}`)));
}

export function extendedResponse(id, app) {
  const e = EXTENDED.find(x => x.id === id);
  const saved = app.state.er[id] || {};
  const ta = h('textarea', { rows: 10, id: 'er-' + id, 'aria-describedby': 'erg-' + id }, saved.text || '');
  const wc = h('span', { class: 'hint' });
  const updWc = () => { wc.textContent = `${(ta.value.trim().match(/\S+/g) || []).length} words`; };
  ta.addEventListener('input', () => { updWc(); app.state.er[id] = { ...(app.state.er[id] || {}), text: ta.value }; app.saveProgressSoon(); }); updWc();
  const reveal = h('div', { hidden: true });
  const checks = e.indicative.map((p, i) => h('div', { class: 'opt' }, h('input', { type: 'checkbox', id: `ind-${id}-${i}`, checked: saved.points?.includes(i) }), h('label', { for: `ind-${id}-${i}` }, p)));
  const lvlOut = h('p', { class: 'feedback', 'aria-live': 'polite' });
  const suggest = () => {
    const n = checks.filter(c => c.querySelector('input').checked).length;
    const top = Math.max(...e.levels.map(l => l.level)); const frac = n / e.indicative.length;
    const lv = n === 0 ? 0 : Math.max(1, Math.min(top, Math.ceil(frac * top + 0.0001)));
    lvlOut.textContent = `You ticked ${n} indicative points. That suggests Level ${lv} (${e.levels.find(l => l.level === lv).marks} marks) — but levels also depend on how well ideas are linked and explained. Read the descriptors and choose your level below.`;
    return lv;
  };
  checks.forEach(c => c.querySelector('input').addEventListener('change', suggest));
  const lvSel = select({ label: 'My self-assessed level', value: saved.level ?? '', options: [['', 'Choose…'], ...e.levels.map(l => [l.level, `Level ${l.level} (${l.marks} marks)`])], onChange: v => { app.state.er[id] = { ...(app.state.er[id] || {}), level: +v, points: checks.map((c, i) => c.querySelector('input').checked ? i : -1).filter(i => i >= 0) }; app.saveProgress(); } });
  const dataFig = e.id === 'er-variation' ? table('Student results: plant height (cm) — simulated data', ['Group', 'Mean height', 'Range'], [['Cuttings of one plant, sun', '23.7', '20.3–25.9'], ['Cuttings of one plant, shade', '16.8', '13.5–19.2'], ['Seedlings from many parents, sun', '22.9', '12.2–31.8']])
    : e.id === 'er-cf' ? h('p', { class: 'hint' }, 'Family (fictional): Ana (unaffected) × Ben (unaffected) → child 1 has cystic fibrosis.') : null;
  return h('div', { class: 'er' },
    h('p', { class: 'qtags' }, h('span', { class: 'tag' }, e.command), h('span', { class: 'tag' }, e.marks + ' marks'), ...Object.entries(e.ao).map(([k, v]) => h('span', { class: 'tag ghost' }, `${k}: ${v}`)), e.tier === 'H' ? h('span', { class: 'tag ht' }, 'Higher Tier') : null, e.sep ? h('span', { class: 'tag sep' }, 'Biology only') : null),
    h('p', { class: 'lead' }, e.question), dataFig,
    h('p', { id: 'erg-' + id, class: 'hint' }, e.guidance),
    h('details', {}, h('summary', {}, 'Planning support'), h('ul', {}, e.plan.map(p => h('li', {}, p)))),
    h('label', { for: 'er-' + id }, 'Your answer (saved automatically on this device; it is not marked by the computer):'), ta, wc,
    h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => { reveal.hidden = false; reveal.querySelector('h3').focus(); } }, 'Self-assess my answer'),
      h('button', { class: 'btn ghost', onclick: () => { app.addJournal({ type: 'extended', title: 'Extended response: ' + e.title, text: e.question + '\n\nMy answer:\n' + ta.value + (app.state.er[id]?.level != null ? `\n\nSelf-assessed level: ${app.state.er[id].level}` : '') }); } }, 'Save to journal')),
    reveal.appendChild(h('div', {}, h('h3', { tabindex: '-1' }, 'Mark scheme (levels of response)'),
      table('Level descriptors', ['Level', 'Marks', 'Descriptor'], e.levels.map(l => [String(l.level), l.marks, l.descriptor])),
      h('h4', {}, 'Indicative content — tick each point your answer includes'), ...checks, lvlOut, lvSel,
      h('details', {}, h('summary', {}, 'Model answer'), h('p', {}, e.model)),
      e.misconceptions.length ? h('div', { class: 'callout' }, h('strong', {}, 'Avoid: '), e.misconceptions.join('; ') + '.') : '')) && reveal);
}

/* ───────── Maths skills: generated items with worked solutions */
const rnd = (a, b, dp = 0) => +(a + Math.random() * (b - a)).toFixed(dp);
export const MATHS = {
  ratio: { label: 'Simplest ratio', gen: () => { const k = rnd(20, 80), m = [3, 1, 2][rnd(0, 2)]; const a = k * m, b = k; return { q: `A cross gave ${a} tall and ${b} short plants. Write the ratio tall : short in the form x : 1.`, a: m, tol: 0.001, unit: ': 1', work: `${a} ÷ ${b} = ${m}, so ${m} : 1` }; } },
  ratioReal: { label: 'Ratio from real counts', gen: () => { const b = rnd(80, 300); const a = Math.round(b * (2.7 + Math.random() * 0.6)); return { q: `Offspring: ${a} round seeds and ${b} wrinkled. Calculate the ratio round : wrinkled as x : 1 (2 d.p.).`, a: +(a / b).toFixed(2), tol: 0.006, unit: ': 1', work: `${a} ÷ ${b} = ${(a / b).toFixed(2)} → ${(a / b).toFixed(2)} : 1, close to 3 : 1` }; } },
  proportion: { label: 'Direct proportion: expected numbers', gen: () => { const n = [40, 80, 120, 200, 400, 1000][rnd(0, 5)]; const f = [[1, 4, '1/4'], [1, 2, '1/2'], [3, 4, '3/4']][rnd(0, 2)]; return { q: `The probability of an offspring having the recessive phenotype is ${f[2]}. How many of ${n} offspring would you expect to have it?`, a: n * f[0] / f[1], tol: 0.01, unit: 'offspring', work: `${n} × ${f[2]} = ${n * f[0] / f[1]}` }; } },
  percent: { label: 'Probability as a percentage', gen: () => { const c = [['Ff × Ff', 'have cystic fibrosis (ff)', 25], ['Dd × dd', 'have polydactyly', 50], ['Ff × FF', 'have cystic fibrosis', 0], ['Dd × Dd', 'have polydactyly', 75], ['XX × XY', 'be male', 50]][rnd(0, 4)]; return { q: `Parents ${c[0]}. Use a Punnett square: what is the percentage chance that a child will ${c[1]}?`, a: c[2], tol: 0.01, unit: '%', work: `Count the cells of the Punnett square that give this phenotype, out of 4: ${c[2]}%` }; } },
  mean: { label: 'Mean, excluding an anomaly', gen: () => { const v = [rnd(18, 26, 1), rnd(18, 26, 1), rnd(18, 26, 1), rnd(18, 26, 1)]; const anom = rnd(40, 48, 1); const all = [...v.slice(0, 2), anom, ...v.slice(2)]; const m = v.reduce((a, b) => a + b) / 4; return { q: `Seedling heights were ${all.join(', ')} cm. Identify the anomaly, then calculate the mean of the other results (1 d.p.).`, a: +m.toFixed(1), tol: 0.06, unit: 'cm', work: `The anomaly is ${anom} cm. (${v.join(' + ')}) ÷ 4 = ${m.toFixed(2)} ≈ ${m.toFixed(1)} cm` }; } },
  triplets: { label: 'Bases and amino acids', gen: () => { const aa = rnd(30, 400); return Math.random() < 0.5 ? { q: `A protein has ${aa} amino acids. What is the minimum number of bases in the coding part of its gene (ignore the stop signal)?`, a: aa * 3, tol: 0.01, unit: 'bases', work: `${aa} × 3 = ${aa * 3}` } : { q: `The coding part of a gene is ${aa * 3} bases long. How many amino acids can it code for (ignore the stop signal)?`, a: aa, tol: 0.01, unit: 'amino acids', work: `${aa * 3} ÷ 3 = ${aa}` }; } },
  bases: { label: 'Base percentages (HT)', ht: true, gen: () => { const a = rnd(15, 35); return { q: `A DNA sample is ${a}% A. What percentage is C?`, a: (100 - 2 * a) / 2, tol: 0.01, unit: '%', work: `T = A = ${a}%; C + G = 100 − ${2 * a} = ${100 - 2 * a}%; C = G = ${(100 - 2 * a) / 2}%` }; } },
  powers: { label: 'Powers of 2: gamete combinations', gen: () => { const n = rnd(2, 10); return { q: `An organism has ${n} pairs of chromosomes. Ignoring crossing over, how many different combinations of chromosomes can its gametes have (2ⁿ)?`, a: 2 ** n, tol: 0.01, unit: 'combinations', work: `2^${n} = ${2 ** n}` }; } },
  change: { label: 'Percentage change (selective breeding)', gen: () => { const a = rnd(2, 4, 1), b = +(a + rnd(0.5, 2.5, 1)).toFixed(1); const p = (b - a) / a * 100; return { q: `Mean wheat yield rose from ${a} t/ha to ${b} t/ha after ten generations of selective breeding. Calculate the percentage increase (1 d.p.).`, a: +p.toFixed(1), tol: 0.06, unit: '%', work: `(${b} − ${a}) ÷ ${a} × 100 = ${p.toFixed(1)}%` }; } },
  standard: { label: 'Standard form', gen: () => { const m = rnd(1.5, 9.5, 1), e = rnd(6, 9); const val = m * 10 ** e; return { q: `A genome is ${Math.round(val).toLocaleString('en-GB')} base pairs long. Write this in standard form, a × 10^${e}. Enter a.`, a: m, tol: 0.051, unit: `× 10^${e}`, work: `Move the decimal point ${e} places: ${m} × 10^${e}` }; } }
};
export function mathsPractice(app) {
  const wrap = h('div', { class: 'maths' });
  const ht = app.pathway === 'higher' || app.pathway === 'advanced';
  for (const [k, m] of Object.entries(MATHS)) {
    if (m.ht && !ht) continue;
    const box = h('div', { class: 'qcard' });
    const fresh = () => {
      const it = m.gen(); const id = 'm-' + k; const inp = h('input', { id, type: 'text', inputmode: 'decimal', autocomplete: 'off' }); const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
      box.replaceChildren(h('h4', {}, m.label), h('label', { for: id }, it.q), h('div', { class: 'row' }, inp, h('span', { class: 'unit' }, it.unit),
        h('button', { class: 'btn', onclick: () => { const v = parseFloat(inp.value.replace(/[£,\s]/g, '')); const ok = Number.isFinite(v) && Math.abs(v - it.a) <= it.tol; fb.dataset.mark = ok ? 'ok' : 'bad'; fb.textContent = (ok ? '✓ Correct. ' : '✗ ') + 'Working: ' + it.work + '.'; if (ok) { app.state.maths = app.state.maths || {}; app.state.maths[k] = (app.state.maths[k] || 0) + 1; app.saveProgress(); } } }, 'Check'),
        h('button', { class: 'btn ghost', onclick: fresh }, 'New numbers')), fb);
    };
    fresh(); wrap.append(box);
  }
  return h('div', {}, h('p', {}, 'Practise the maths skills used in genetics: ratios, probability, direct proportion, means, percentage change, powers of 2 and standard form. Each “New numbers” button generates a fresh question with a worked solution.'), wrap);
}
