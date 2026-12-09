// Keyboard and accessibility-mode checks: shortcuts, focus order, settings classes, read-aloud availability, mobile layout.
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium, devices } = require('playwright');
const dir = process.argv[2];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(String(e)));
await p.goto('http://localhost:8123/index.html?stop=c6-terms&skipIntro=1&mode=free'); await p.waitForFunction(() => window.__ready);
const title = () => p.evaluate(() => document.getElementById('stop-title').textContent);
const t0 = await title(); await p.keyboard.press('n'); await p.waitForTimeout(1500); const t1 = await title(); await p.keyboard.press('p'); await p.waitForTimeout(1500); const t2 = await title();
console.log('N/P shortcuts:', t0, '→', t1, '→', t2);
await p.keyboard.press('m'); await p.waitForTimeout(300); console.log('M opens:', await p.evaluate(() => document.querySelector('.dlg h2')?.textContent)); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
console.log('Esc closes:', await p.evaluate(() => !document.querySelector('.dlg')));
await p.keyboard.press('h'); console.log('H focuses:', await p.evaluate(() => document.activeElement?.textContent?.slice(0, 40)));
await p.keyboard.press('Enter'); await p.waitForTimeout(300); console.log('Inspector opened:', await p.evaluate(() => document.querySelector('#inspector h4')?.textContent));
// tab order sample
await p.evaluate(() => document.body.focus()); const order = [];
for (let i = 0; i < 14; i++) { await p.keyboard.press('Tab'); order.push(await p.evaluate(() => { const e = document.activeElement; return (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 24); })); }
console.log('Tab order:', order.join(' › '));
// unlabeled controls
console.log('Unlabelled form controls:', await p.evaluate(() => [...document.querySelectorAll('input, select, textarea, button')].filter(e => e.offsetParent !== null && !(e.labels?.length || e.getAttribute('aria-label') || e.textContent.trim() || e.title)).length));
// settings
for (const cls of ['high-contrast', 'large-text', 'dyslexia', 'reduce-motion']) {
  await p.evaluate(c => { const k = { 'high-contrast': 'highContrast', 'large-text': 'largeText', dyslexia: 'dyslexia', 'reduce-motion': 'reducedMotion' }[c]; window.__app.settings[k] = true; }, cls);
}
await p.evaluate(() => document.getElementById('btn-labels').click()); await p.evaluate(() => document.getElementById('btn-labels').click());
console.log('Body classes after settings:', await p.evaluate(() => document.body.className));
if (dir) await p.screenshot({ path: dir + '/a11y-modes.png' });
await p.close();
const m = await b.newPage({ ...devices['iPhone 13'] }); await m.goto('http://localhost:8123/index.html?stop=c3-assortment&skipIntro=1'); await m.waitForFunction(() => window.__ready); await m.waitForTimeout(2500);
if (dir) await m.screenshot({ path: dir + '/mobile.png' });
console.log('Mobile horizontal overflow px:', await m.evaluate(() => document.documentElement.scrollWidth - innerWidth));
console.log('errors:', errs.join(' | ') || 'none'); await b.close();
