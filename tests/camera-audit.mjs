// Camera audit: every stop is opened in guided (auto follow) mode; after the camera settles the framed specimen's
// bounds are projected and measured against the usable viewport (the 3-D view minus HUD bands and the toolbar).
// usage: node tests/camera-audit.mjs [W H] [outJson] [shotsDir]   (ONLY=regex limits stops)
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import fs from 'node:fs';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const [W = 1366, H = 768, out = '', shots = ''] = process.argv.slice(2);
const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: +W, height: +H } });
const errs = []; p.on('pageerror', e => errs.push('' + e)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto(`http://localhost:8123/index.html?stop=c1-arrival&skipIntro=1&pathway=higher&length=full&mode=free`);
await p.waitForFunction(() => window.__ready, null, { timeout: 90000 });
const ids = await p.evaluate(() => import('./js/data/stops.js').then(m => m.STOPS.map(s => s.id)));
const rows = [];
for (const id of ids) {
  if (only && !only.test(id)) continue;
  await p.evaluate(id => window.__app.goto(id), id);
  await p.waitForFunction(() => !window.__engine.tween, null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(+(process.env.WAIT || 2600));
  const r = await p.evaluate(() => measure());
  r.stop = id; rows.push(r);
  console.log(id.padEnd(22), (r.key || '(static view)').padEnd(16), r.fill == null ? '' : `fill ${r.fill}% (w ${r.fw}%, h ${r.fh}%)`, r.clipped ? 'CLIPPED' : '', `labels ${r.labels}`);
  if (shots) await p.screenshot({ path: `${shots}/${id}.png` });
}
if (out) fs.writeFileSync(out, JSON.stringify(rows, null, 1));
console.log('errors', errs.length ? errs : 'none'); await b.close();
