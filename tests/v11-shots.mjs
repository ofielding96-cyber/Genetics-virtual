// V1.1 acceptance views (before/after). usage: node tests/v11-shots.mjs outDir [W H]
// Each view loads the app fresh in the named pathway (guided mode), goes to the stop, applies scene options, waits for the camera.
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const [dir, W = 1366, H = 768] = process.argv.slice(2);
const VIEWS = [
  ['01-organisation', 'c1-arrival', 'higher'],
  ['02-nucleus', 'c1-nucleus', 'higher'],
  ['03-dna-foundation', 'c2-helix', 'foundation'],
  ['04-dna-higher', 'c2-pairing', 'higher'],
  ['05-dna-advanced', 'c2-helix', 'advanced'],
  ['06-nucleotide-simple', 'c2-nucleotide', 'higher'],
  ['07-nucleotide-detailed', 'c2-nucleotide', 'advanced', { nucleotideView: 'detailed' }],
  ['08-protein-1-instructions', 'c5-code', 'higher'],
  ['09-protein-2-copying', 'c5-synthesis', 'higher', { pStage: 1 }],
  ['10-protein-3-building', 'c5-synthesis', 'higher', { pStage: 2 }],
  ['11-protein-4-folding', 'c5-folding', 'higher', { pStage: 3 }],
  ['12-meiosis', 'c3-divisions', 'higher'],
  ['13-inheritance', 'c6-punnett', 'higher'],
  ['14-genetic-engineering', 'c9-ge-steps', 'higher'],
];
const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errs = [];
for (const [name, stop, pathway, opts] of VIEWS) {
  if (only && !only.test(name)) continue;
  const p = await b.newPage({ viewport: { width: +W, height: +H } });
  p.on('pageerror', e => errs.push(name + ': ' + e)); p.on('console', m => { if (m.type() === 'error') errs.push(name + ': ' + m.text()); });
  await p.goto(`http://localhost:8123/index.html?stop=${stop}&skipIntro=1&pathway=${pathway}&length=full&mode=guided`);
  await p.waitForFunction(() => window.__ready, null, { timeout: 90000 });
  if (opts) for (const [k, v] of Object.entries(opts)) await p.evaluate(([k, v]) => window.__app.setEnvOption?.(k, v), [k, v]);
  await p.waitForTimeout(+(process.env.WAIT || 3500));
  await p.evaluate(() => document.activeElement?.blur());
  const n = await p.evaluate(() => ({ labels: window.__labels?.report?.().length, markers: [...document.querySelectorAll('#markers .marker')].filter(m => m.style.display !== 'none').length }));
  console.log(name, JSON.stringify(n));
  await p.screenshot({ path: `${dir}/${name}.png` }); await p.close();
}
console.log('errors', errs.length ? errs : 'none'); await b.close();
