// Records draw calls, triangles, geometries and (software-rendered) fps for one stop per environment.
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const STOPS = { genome: 'c1-arrival', dna: 'c2-helix', meiosis: 'c3-assortment', reproduction: 'c4-asexual', protein: 'c5-synthesis', garden: 'c6-probability', clinic: 'c7-cf', variation: 'c7-variation', mutation: 'c8-lab', breeding: 'c9-breeding', biotech: 'c9-ge', cloning: 'c9-cloning-plants', gallery: 'c9-history' };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const q of ['high', 'low']) {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto(`http://localhost:8123/index.html?stop=c1-arrival&skipIntro=1&mode=free&pathway=advanced&length=full${q === 'low' ? '&quality=low' : ''}`);
  await p.waitForFunction(() => window.__ready, null, { timeout: 90000 });
  console.log(`\n${q} quality\n| Environment | Draw calls | Triangles | Geometries | fps (SwiftShader) |\n|---|---:|---:|---:|---:|`);
  for (const [env, id] of Object.entries(STOPS)) {
    await p.evaluate(id => window.__app.goto(id), id); await p.waitForTimeout(3000);
    const s = await p.evaluate(() => window.__engine.stats());
    console.log(`| ${env} | ${s.drawCalls} | ${s.triangles.toLocaleString('en-GB')} | ${s.geometries} | ${s.fps} |`);
  }
  await p.close();
}
await b.close();
