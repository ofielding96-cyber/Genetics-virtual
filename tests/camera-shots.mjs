// Camera before/after views. usage: node tests/camera-shots.mjs outDir [W H] [baseUrl]
// The same stops and animation states are captured from any build (e.g. V1.1 served on another port) for comparison.
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import fs from 'node:fs';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const [dir, W = 1366, H = 768, base = 'http://localhost:8123'] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
const VIEWS = [
  ['01-journey-cell', 'c1-arrival', [['journey', 1]]],
  ['02-dna-gene', 'c2-gene', []],
  ['03-meiosis-first-division', 'c3-divisions', [['jump', 5]]],
  ['04-meiosis-gametes', 'c3-divisions', [['jump', 8]]],
  ['05-protein-copying', 'c5-synthesis', [['pStage', 1]]],
  ['06-protein-translation', 'c5-synthesis', [['pStage', 2], ['playing', false], ['codon', 6.5]]],
  ['07-ge-opening', 'c9-ge', []],
  ['08-ge-recombinant', 'c9-ge-steps', [['step', 3]]],
  ['09-cloning-host', 'c9-cloning-animals', [['acc', 4]]],
  ['10-assortment', 'c3-assortment', []]
];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errs = [];
for (const [name, stop, opts] of VIEWS) {
  const p = await b.newPage({ viewport: { width: +W, height: +H } });
  p.on('pageerror', e => errs.push(name + ': ' + e));
  await p.goto(`${base}/index.html?stop=${stop}&skipIntro=1&pathway=higher&length=full&mode=guided`);
  await p.waitForFunction(() => window.__ready, null, { timeout: 90000 });
  for (const [k, v] of opts) { await p.evaluate(([k, v]) => window.__app.setEnvOption(k, v), [k, v]); await p.waitForTimeout(200); }
  // V1.1 had no camera director: replay its own camera behaviour for stepper changes (GE flew to the step's view)
  await p.evaluate(() => { if (!window.__director && window.__engine?.env?.views) { const e = window.__engine.env; const st = e.getState?.(); const v = st?.stepId && e.views[st.stepId]; if (v) window.__engine.flyTo(v, 0); } });
  await p.waitForTimeout(4200); await p.evaluate(() => document.activeElement?.blur());
  await p.screenshot({ path: `${dir}/${name}.jpg`, quality: 78 }); await p.close();
}
console.log('errors', errs.length ? errs : 'none'); await b.close();
