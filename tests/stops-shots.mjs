// usage: node tests/stops-shots.mjs outDir stopId [stopId …]   (env: Q extra query, W/H viewport, LAB lab to open after)
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const [dir, ...ids] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: +(process.env.W || 1280), height: +(process.env.H || 800) } });
const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto(`http://localhost:8123/index.html?stop=${ids[0]}&skipIntro=1&pathway=advanced&length=full&mode=free${process.env.Q || ''}`);
await p.waitForFunction(() => window.__ready, null, { timeout: 90000 });
for (const id of ids) {
  await p.evaluate(id => window.__app.goto(id), id); await p.waitForTimeout(+(process.env.WAIT || 3500));
  if (process.env.LAB) { await p.evaluate(l => window.__app.openLab(l), process.env.LAB); await p.waitForTimeout(600); }
  await p.screenshot({ path: `${dir}/${id}.png` });
}
console.log(errs.join('\n') || 'no errors'); await b.close();
