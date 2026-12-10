// V1.1 label regression: for every stop on each pathway (key-label mode) — at most 5 principal labels (7 on Advanced
// Exploration), at most 3 hotspot markers, no overlapping labels, no crossing leader lines, everything inside the view,
// and no principal label on the specimen's protected core. Also checks "All labels" mode for overlaps.
// usage: node tests/labels.mjs [W H]
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const W = +(process.argv[2] || 1366), H = +(process.argv[3] || 768);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: W, height: H } });
const errs = []; p.on('pageerror', e => errs.push('pageerror: ' + e)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
const fails = []; let checked = 0;
for (const pathway of ['foundation', 'higher', 'advanced']) {
  await p.goto(`http://localhost:8123/index.html?stop=c1-arrival&skipIntro=1&pathway=${pathway}&length=full&mode=free`);
  await p.waitForFunction(() => window.__ready, null, { timeout: 90000 });
  const ids = await p.evaluate(async pw => (await import('/js/data/stops.js')).stopsFor({ length: 'full', pathway: pw }).map(s => s.id), pathway);
  for (const mode of pathway === 'higher' ? ['key', 'all'] : ['key']) {
    await p.evaluate(m => { window.__labels.setContext({ mode: m }); }, mode);
    for (const id of ids) {
      await p.evaluate(id => window.__app.goto(id), id); await p.evaluate(m => window.__labels.setContext({ mode: m }), mode);
      await p.waitForTimeout(1300);
      const r = await p.evaluate(() => {
        const v = document.querySelector('.view').getBoundingClientRect(); const c = window.__engine.container;
        const rep = window.__labels.report(); const lr = window.__labels.leaderReport();
        const markers = [...document.querySelectorAll('#markers .marker')].filter(m => m.style.display !== 'none').length;
        return { W: c.clientWidth, H: c.clientHeight, rep, lr, markers };
      });
      checked++;
      const tag = `${pathway}/${mode} ${id}`;
      const principal = r.rep.filter(x => x.kind === 'scene' && !x.data);
      const cap = mode === 'all' ? 14 : pathway === 'advanced' ? 7 : 5;
      if (principal.length > cap) fails.push(`${tag}: ${principal.length} principal labels`);
      if (mode === 'key' && r.markers > 3) fails.push(`${tag}: ${r.markers} markers`);
      const R = r.rep; let ov = 0;
      for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const a = R[i], c = R[j]; if (a.x < c.x + c.w - 1 && a.x + a.w - 1 > c.x && a.y < c.y + c.h - 1 && a.y + a.h - 1 > c.y) ov++; }
      if (ov) fails.push(`${tag}: ${ov} overlapping label pair(s)`);
      const out = R.filter(x => x.x < 0 || x.y < 0 || x.x + x.w > r.W + 1 || x.y + x.h > r.H + 1);
      if (out.length) fails.push(`${tag}: ${out.length} label(s) outside the view`);
      const L = r.lr.leaders; const cross = (s, t) => { const o = (a, b, c, d, e, f) => Math.sign((c - a) * (f - b) - (d - b) * (e - a)); if (Math.hypot(s[0] - t[0], s[1] - t[1]) < 1 || Math.hypot(s[2] - t[2], s[3] - t[3]) < 1) return false; return o(...s, t[0], t[1]) * o(...s, t[2], t[3]) < 0 && o(...t, s[0], s[1]) * o(...t, s[2], s[3]) < 0; };
      let cr = 0; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (cross(L[i], L[j])) cr++;
      if (cr) fails.push(`${tag}: ${cr} crossing leader pair(s)`);
      const f = r.lr.focus; if (f) { const on = principal.filter(x => x.x < f.x + f.w - 2 && x.x + x.w - 2 > f.x && x.y < f.y + f.h - 2 && x.y + x.h - 2 > f.y); if (on.length) fails.push(`${tag}: ${on.length} label(s) on the specimen core`); }
    }
  }
}
console.log(`checked ${checked} stop views at ${W}×${H}`);
console.log(fails.length ? fails.join('\n') : 'all label rules pass');
console.log('errors', errs.length ? errs.join('\n') : 'none');
await b.close();
process.exit(fails.length || errs.length ? 1 : 0);
