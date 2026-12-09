// App smoke test: walks every stop, opens every activity/lab, runs every investigation's experiment stage.
// usage: node tests/app.mjs [shotsDir] [query-extra]
// Uses Playwright Chromium with SwiftShader (software WebGL): checks correctness, not real-device speed.
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const dir = process.argv[2] || ''; const extra = process.argv[3] || '';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
const errs = []; p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => errs.push('pageerror: ' + e));
await p.goto(`http://localhost:8123/index.html?stop=c1-arrival&skipIntro=1&pathway=advanced&length=full&mode=free${extra}`);
await p.waitForFunction(() => window.__ready, null, { timeout: 90000 });
const stops = await p.evaluate(async () => (await import('/js/data/stops.js')).STOPS.map(s => s.id));
let n = 0; const report = [];
for (const id of stops) {
  const before = errs.length;
  await p.evaluate(id => window.__app.goto(id), id);
  await p.waitForTimeout(400);
  const info = await p.evaluate(() => ({ markers: document.querySelectorAll('#markers .marker').length, hs: document.querySelectorAll('#hs-list li').length, ctl: document.querySelectorAll('.sect .ctrl, .sect .stepper').length }));
  if (info.markers < info.hs) report.push(`${id}: ${info.hs - info.markers} hotspot(s) without a 3D anchor`);
  if (dir && n++ % 1 === 0) await p.screenshot({ path: `${dir}/${id}.png` });
  if (errs.length > before) report.push(`${id}: ` + errs.slice(before).join(' | '));
}
const labs = await p.evaluate(async () => (await import('/js/labs/index.js')).LAB_IDS);
for (const id of labs) {
  const before = errs.length;
  await p.evaluate(id => { window.__app.openLab(id); }, id); await p.waitForTimeout(150);
  const txt = await p.evaluate(() => document.querySelector('.dlg')?.innerText.slice(0, 80) || 'NO DIALOG');
  if (/could not be opened|NO DIALOG/.test(txt)) report.push(`lab ${id}: ${txt}`);
  // investigations: go to Experiment stage and click the primary button several times
  if (id.startsWith('inv')) {
    for (let k = 0; k < 4; k++) await p.evaluate(() => document.querySelector('.dlg .inv-foot .btn.primary')?.click());
    for (let k = 0; k < 12; k++) { await p.evaluate(() => document.querySelector('.dlg .exp .btn.primary')?.click()); await p.waitForTimeout(30); }
    const st = await p.evaluate(() => document.querySelector('.dlg .exp-table')?.innerText.split('\n').length || 0);
    for (let k = 0; k < 6; k++) await p.evaluate(() => document.querySelector('.dlg .inv-foot .btn.primary')?.click());
    if (dir) await p.screenshot({ path: `${dir}/lab-${id}.png` });
    report.push(`lab ${id}: table lines ${st}`);
  }
  if (errs.length > before) report.push(`lab ${id}: ` + errs.slice(before).join(' | '));
  await p.evaluate(() => { import('/js/ui/dom.js').then(d => { while (d.topDialog()) d.topDialog().close(); }); });
}
for (const cp of ['cp1','cp2','cp3','cp4','cp5','cp6','cp7','cp8','cp9']) { const before = errs.length; await p.evaluate(cp => window.__app.openLab('challenge:' + cp), cp); await p.waitForTimeout(80); if (errs.length > before) report.push('challenge ' + cp + ': ' + errs.slice(before).join(' | ')); await p.evaluate(() => import('/js/ui/dom.js').then(d => { while (d.topDialog()) d.topDialog().close(); })); }
console.log(`stops ${stops.length}, labs ${labs.length}`); console.log(report.join('\n') || 'no problems'); console.log('total console errors/warnings:', errs.length, errs.slice(0, 8).join('\n'));
await b.close();
