// Data integrity: ids, cross-links, glossary coverage and challenge pools.
import { test } from 'node:test'; import assert from 'node:assert/strict';
const { STOPS, CHECKPOINTS, MISSIONS } = await import('../js/data/stops.js');
const { QUESTIONS, EXTENDED } = await import('../js/data/questions.js');
const { MISCONCEPTIONS } = await import('../js/data/misconceptions.js');
const { GLOSSARY } = await import('../js/data/glossary.js');
const stopIds = new Set(STOPS.map(s => s.id));
const hsIds = STOPS.flatMap(s => s.hotspots.map(h => h.id));
const qIds = [...QUESTIONS, ...EXTENDED].map(q => q.id);

test('stop, hotspot and question ids are unique', () => {
  assert.equal(stopIds.size, STOPS.length);
  assert.equal(new Set(hsIds).size, hsIds.length);
  assert.equal(new Set(qIds).size, qIds.length);
});
test('every misconception link and stop reference resolves', async () => {
  const { LAB_IDS } = await import('../js/labs/index.js').catch(() => ({ LAB_IDS: null }));
  const known = new Set([...stopIds, ...hsIds, ...qIds, ...(LAB_IDS || [])]);
  for (const m of MISCONCEPTIONS) for (const l of m.links) if (LAB_IDS || !/^[a-z]+[A-Z]/.test(l)) assert.ok(known.has(l), `${m.id} → ${l}`);
  const mIds = new Set(MISCONCEPTIONS.map(m => m.id));
  for (const s of STOPS) for (const m of s.misconceptions || []) assert.ok(mIds.has(m), `${s.id} → ${m}`);
  for (const q of QUESTIONS) for (const m of q.misconceptions || []) assert.ok(mIds.has(m), `${q.id} → ${m}`);
});
test('every stop term has a glossary entry', () => {
  const keys = new Set(Array.isArray(GLOSSARY) ? GLOSSARY.map(g => g.id || g.key) : Object.keys(GLOSSARY));
  for (const s of STOPS) for (const t of s.terms || []) assert.ok(keys.has(t), `${s.id} term ${t}`);
});
test('missions and checkpoints point at real stops; each checkpoint has ≥ 5 non-HT questions', () => {
  for (const [k, ids] of Object.entries(MISSIONS)) for (const id of ids) assert.ok(stopIds.has(id), `${k} → ${id}`);
  for (const cp of CHECKPOINTS) assert.ok(QUESTIONS.filter(q => q.cp === cp.id && q.tier !== 'H').length >= 5, cp.id);
});
test('no investigation or stop is labelled as a required practical', () => {
  const txt = JSON.stringify(STOPS) + JSON.stringify(QUESTIONS);
  assert.ok(!/required practical\s*\d|RP\d/i.test(txt));
});
