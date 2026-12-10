// Camera direction flow test (real browser). usage: node tests/camera-flow.mjs outDir [W H] [--panel-closed] [--video]
// 1. animation timelines: begin / middle / end frame of every stage of meiosis, protein synthesis, genetic engineering,
//    adult cell cloning and the genome journey; each frame records the director key and how the specimen fits the view;
// 2. behaviour: manual input suspends auto follow; Auto follow resumes; Focus / Reset / Full specimen / Overview;
//    scrubbing (jumping stages) keeps the camera in step; inspection presets; free exploration stays in bounds.
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import fs from 'node:fs';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const args = process.argv.slice(2); const flags = args.filter(a => a.startsWith('--')); const [dir, W = 1366, H = 768] = args.filter(a => !a.startsWith('--'));
fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: +W, height: +H }, ...(flags.includes('--video') ? { recordVideo: { dir: dir + '/video', size: { width: +W, height: +H } } } : {}) });
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push('' + e)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto(`http://localhost:8123/index.html?stop=c1-arrival&skipIntro=1&pathway=higher&length=full&mode=free`);
await p.waitForFunction(() => window.__ready, null, { timeout: 90000 });
if (flags.includes('--panel-closed')) await p.click('#cam-panel');
const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
const fails = []; const rows = [];
const check = (ok, msg) => { if (!ok) fails.push(msg); console.log(ok ? '  ✓' : '  ✗', msg); };
const go = async id => { await p.evaluate(id => window.__app.goto(id), id); await p.waitForTimeout(2400); };
const opt = (k, v) => p.evaluate(([k, v]) => window.__app.setEnvOption(k, v), [k, v]);
const m = () => p.evaluate(() => window.measure());
async function frames(name, stop, stages) {
  if (only && !only.test(name)) return;
  console.log('==', name); await go(stop);
  for (const [i, set] of stages.entries()) {
    for (const [k, v] of Object.entries(set)) await opt(k, v);
    for (const [ph, t] of [['begin', 150], ['mid', 900], ['end', 2600]]) {
      await p.waitForTimeout(t - (ph === 'begin' ? 0 : ph === 'mid' ? 150 : 900));
      const r = await m(); rows.push({ name, stage: i, phase: ph, ...r });
      if (ph === 'end') { console.log(`  stage ${i} ${String(r.key).padEnd(14)} fill ${r.fill ?? '-'}% ${r.clipped ? 'CLIPPED' : ''} labels ${r.labels}`); check(r.mode === 'follow' && !r.clipped, `${name} stage ${i}: following, specimen not clipped`); }
      await p.screenshot({ path: `${dir}/${name}-${String(i).padStart(2, '0')}-${ph}.jpg`, quality: 70 });
    }
  }
}
await frames('meiosis', 'c3-divisions', [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => ({ stage: k })));
await frames('mitosis', 'c3-compare', [0, 1, 2, 3, 4].map(k => ({ stage: k })));
await frames('protein', 'c5-synthesis', [{ pStage: 0 }, { pStage: 1 }, { pStage: 2, playing: false, codon: 0.5 }, { codon: 4.5 }, { codon: 8.5 }, { codon: 12.5 }, { jump: 4 }, { pStage: 3 }]);
await frames('ge', 'c9-ge', [0, 1, 2, 3, 4, 5, 6].map(k => ({ step: k })));
await frames('cloning', 'c9-cloning-animals', [0, 1, 2, 3, 4].map(k => ({ acc: k })));
await frames('journey', 'c1-arrival', [0, 1, 2, 3, 4, 5].map(k => ({ journey: k })));

if (!only || only.test('behaviour')) {
  console.log('== behaviour');
  await go('c3-divisions');
  const box = await p.locator('#gl canvas').boundingBox();
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  await opt('stage', 5); await p.waitForTimeout(300);
  await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx + 60, cy + 10, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(100);
  let st = await p.evaluate(() => ({ mode: __director.mode, tween: !!__engine.tween }));
  check(st.mode === 'inspect' && !st.tween, 'manual drag during a camera move: move cancelled, auto follow paused');
  // wait until the drag's damped glide has stopped (damping decays per frame, so it lasts longer at low frame rates)
  for (let i = 0; i < 40; i++) { const a = await p.evaluate(() => __engine.camera.position.toArray()); await p.waitForTimeout(400); const c = await p.evaluate(() => __engine.camera.position.toArray()); if (Math.hypot(...a.map((v, k) => v - c[k])) < 1e-3) break; }
  const camA = await p.evaluate(() => __engine.camera.position.toArray()); await opt('stage', 8); await p.waitForTimeout(2500);
  const camB = await p.evaluate(() => __engine.camera.position.toArray());
  const moved = Math.hypot(...camA.map((v, i) => v - camB[i]));
  check(moved < 0.05, `while paused, a stage change does not move the camera (moved ${moved.toFixed(3)})`);
  await p.click('#cam-follow'); await p.waitForTimeout(2200); let r = await m();
  check(r.mode === 'follow' && r.key === 'meiosis:8' && !r.clipped, 'Auto follow resumes and frames the current stage (four gametes)');
  await opt('jump', 2); await p.waitForTimeout(200); await opt('jump', 7); await p.waitForTimeout(2400); r = await m();
  check(r.key === 'meiosis:7' && !r.clipped, 'scrubbing (jumping between stages) keeps the camera on the stage shown');
  await p.click('#cam-inspect'); await p.waitForTimeout(1600); r = await m(); check(r.mode === 'inspect' && !r.clipped, 'Inspect centres the specimen');
  await p.mouse.move(cx, cy); await p.mouse.wheel(0, -4000); await p.waitForTimeout(1200);
  const inside = await p.evaluate(() => { const d = __director; return d.solidBox ? d.solidBox.containsPoint(__engine.camera.position) : false; });
  check(!inside, 'zooming in hard never puts the camera inside the specimen');
  await p.mouse.move(cx, cy); await p.mouse.down({ button: 'right' }); await p.mouse.move(cx + 900, cy + 500, { steps: 10 }); await p.mouse.up({ button: 'right' }); await p.waitForTimeout(800);
  const inBox = await p.evaluate(() => { const d = __director; return !d.inspectBox || d.inspectBox.containsPoint(__engine.controls.target); });
  check(inBox, 'panning is bounded: the centre of rotation stays on the specimen');
  await p.click('#cam-focus'); await p.waitForTimeout(1500); r = await m(); check(!r.clipped, 'Focus frames the current structure');
  await p.click('#cam-overview'); await p.waitForTimeout(1800); check((await m()).mode === 'inspect', 'Overview shows the whole environment and keeps auto follow off');
  await p.click('#cam-full'); await p.waitForTimeout(1800); r = await m(); check(!r.clipped && r.fill > 40, 'Full specimen frames the whole specimen');
  await p.click('#cam-reset'); await p.waitForTimeout(1800); r = await m(); check(!r.clipped, 'Reset returns to the stop framing');
  // a click on a structure makes it the centre of rotation
  await p.click('#cam-follow'); await p.waitForTimeout(2000);
  const sel = await p.evaluate(() => { const e = __engine, d = __director; const ch = e.env.group.children.find(o => o.isMesh && o.visible && /chromosome/.test(o.userData.pick || '')); d.select(ch, ch.userData.pick); return d.state().selected; });
  await p.waitForTimeout(1200); check(!!sel && (await m()).mode === 'inspect', 'selecting a structure centres the camera on it: ' + sel);
  await p.screenshot({ path: `${dir}/behaviour-selected.jpg`, quality: 70 });
  // DNA presets
  await go('c2-helix'); const presets = await p.evaluate(() => [...document.querySelectorAll('#cam-preset option')].map(o => o.value).filter(Boolean));
  check(presets.length >= 6, 'DNA inspection presets offered: ' + presets.join(', '));
  for (const id of presets) { await p.selectOption('#cam-preset', id); await p.waitForTimeout(2000); r = await m(); check(!r.clipped && r.fill >= 40, `DNA preset ${id}: fill ${r.fill}%`); await p.screenshot({ path: `${dir}/dna-preset-${id}.jpg`, quality: 70 }); }
  for (const [stop, sel2] of [['c3-crossing', 'meiosis'], ['c5-synthesis', 'protein']]) {
    await go(stop); const ps = await p.evaluate(() => [...document.querySelectorAll('#cam-preset option')].map(o => o.value).filter(Boolean));
    for (const id of ps) { await p.selectOption('#cam-preset', id); await p.waitForTimeout(2200); r = await m(); check(!r.clipped && r.fill >= 30, `${sel2} preset ${id}: fill ${r.fill}%`); await p.screenshot({ path: `${dir}/${sel2}-preset-${id}.jpg`, quality: 70 }); }
  }
  // free exploration
  for (const stop of ['c6-punnett', 'c7-variation', 'c9-breeding', 'c9-history']) {
    await go(stop); const vis = await p.isVisible('#cam-explore'); check(vis, stop + ': Explore offered');
    await p.click('#cam-explore'); await p.waitForTimeout(1500);
    const a = await p.evaluate(() => __engine.camera.position.toArray());
    await p.keyboard.down('w'); await p.waitForTimeout(1200); await p.keyboard.up('w');
    const b2 = await p.evaluate(() => __engine.camera.position.toArray()); check(Math.hypot(a[0] - b2[0], a[2] - b2[2]) > 1, stop + ': W moves forward');
    await p.keyboard.down('a'); await p.keyboard.down('w'); await p.waitForTimeout(9000); await p.keyboard.up('w'); await p.keyboard.up('a');
    const inB = await p.evaluate(() => { const [x0, z0, x1, z1] = __engine.env.camera.roam.bounds; const c = __engine.camera.position; return c.x >= x0 - 1e-6 && c.x <= x1 + 1e-6 && c.z >= z0 - 1e-6 && c.z <= z1 + 1e-6; });
    check(inB, stop + ': movement stays inside the boundary'); await p.screenshot({ path: `${dir}/roam-${stop}.jpg`, quality: 70 });
    const sv = await p.evaluate(() => document.querySelector('#cam-station option:nth-child(3)')?.value); if (sv) { await p.selectOption('#cam-station', sv); await p.waitForTimeout(1800); }
    await p.click('#cam-home'); await p.waitForTimeout(1800);
    const c = await p.evaluate(() => __engine.camera.position.toArray()); check(Math.hypot(c[0] - a[0], c[2] - a[2]) < 0.2, stop + ': Return to start');
    const simKey = await p.evaluate(() => !!document.querySelector('dialog[open]')); check(!simKey, stop + ': movement keys do not trigger app shortcuts');
    await p.click('#cam-explore'); await p.waitForTimeout(800); check((await m()).mode !== 'free', stop + ': leaving Explore restores the guided camera');
  }
  // compulsory learning without spatial navigation: every stop's controls work with auto follow off
  await p.evaluate(() => __director.setAutoFollow(false)); await go('c3-divisions'); await opt('stage', 8); await p.waitForTimeout(2500);
  check((await m()).mode === 'inspect', 'auto follow off: the camera stays still while the animation plays');
  await p.evaluate(() => __director.setAutoFollow(true));
}
fs.writeFileSync(`${dir}/camera-flow.json`, JSON.stringify({ viewport: [+W, +H], flags, fails, errors: errs, rows }, null, 1));
await ctx.close(); await b.close();
console.log('failures', fails.length ? fails : 'none'); console.log('errors', errs.length ? errs : 'none');
