// Loads each URL mode and reports console errors and what is on screen.
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const dir = process.argv[2];
const CASES = ['', 'mission=meiosis', 'mission=inheritance&stop=c6-punnett', 'investigation=mutation', 'investigation=breeding', 'nogl=1&stop=c3-assortment', 'quality=low&stop=c6-probability', 'pathway=ks3&stop=c2-helix&skipIntro=1', 'lab=exam&stop=c1-arrival', 'practical=invSample',
  ...['chromosomes','dna','reproduction','proteins','disorders','sexdetermination','variation','mutation','breeding','engineering','cloning','history'].map(m => 'mission=' + m)];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const q of CASES) {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.evaluate?.(() => 0).catch(() => {});
  await p.goto(`http://localhost:8123/index.html?${q}`); await p.waitForFunction(() => window.__ready, null, { timeout: 90000 }).catch(() => errs.push('timeout'));
  await p.waitForTimeout(1200);
  const info = await p.evaluate(() => ({ start: !document.getElementById('start').hidden, title: document.getElementById('stop-title')?.textContent, crumb: document.querySelector('#panel .crumb')?.textContent, dlg: document.querySelector('.dlg h2')?.textContent, nogl: !document.getElementById('nogl').hidden }));
  console.log(`[${q || 'start'}]`, JSON.stringify(info), errs.join(' | '));
  if (dir) await p.screenshot({ path: `${dir}/${(q || 'start').replace(/[^a-z0-9]+/gi, '_')}.png` });
  await p.close();
}
await b.close();
