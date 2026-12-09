// Screenshots of each investigation's Graph stage (after varying the independent variable) and three simulators.
// usage: node tests/lab-shots.mjs outDir   (needs the local server on port 8123)
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const out = process.argv[2];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
const errs=[]; p.on('pageerror', e => errs.push(String(e)));
await p.goto('http://localhost:8123/index.html?stop=c6-punnett&skipIntro=1&pathway=advanced&length=full&mode=free');
await p.waitForFunction(() => window.__ready, null, { timeout: 90000 });
for (const id of ['invDna','invCrosses','invSample','invMutation','invBreeding','invChromosomes']) {
  await p.evaluate(id => window.__app.openLab(id), id); await p.waitForTimeout(200);
  for (let k = 0; k < 4; k++) await p.evaluate(() => document.querySelector('.dlg .inv-foot .btn.primary')?.click());
  for (let k = 0; k < 24; k++) { await p.evaluate(k => {
      const exp = document.querySelector('.dlg .exp'); if (!exp) return;
      const sel = exp.querySelector('select'), rng = exp.querySelector('input[type=range]');
      if (sel) { sel.selectedIndex = Math.floor(k / 3) % sel.options.length; sel.dispatchEvent(new Event('change', { bubbles: true })); }
      if (rng) { const lo = +rng.min, hi = +rng.max; rng.value = lo + Math.floor(k / 3) % (hi - lo + 1); rng.dispatchEvent(new Event('input', { bubbles: true })); rng.dispatchEvent(new Event('change', { bubbles: true })); }
      exp.querySelector('.btn.primary')?.click(); }, k); await p.waitForTimeout(30); }
  for (let k = 0; k < 3; k++) await p.evaluate(() => document.querySelector('.dlg .inv-foot .btn.primary')?.click());
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}/lab-${id}.png` });
  await p.evaluate(async () => { const d = await import('/js/ui/dom.js'); while (d.topDialog()) d.topDialog().close(); });
}
for (const id of ['punnettBuilder','mutationLab','pedigree']) {
  await p.evaluate(id => window.__app.openLab(id), id); await p.waitForTimeout(400);
  await p.screenshot({ path: `${out}/sim-${id}.png` });
  await p.evaluate(async () => { const d = await import('/js/ui/dom.js'); while (d.topDialog()) d.topDialog().close(); });
}
console.log('errors', errs); await b.close();
