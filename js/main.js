/**
 * Genetic Expedition — application shell.
 * Route and stops, 3-D environment lifecycle, hotspots, panels, stop controls that drive the scene simulations,
 * activities, persistence, accessibility settings, read-aloud and URL parameters.
 * Structure reused from Neural Expedition (Biology Expeditions #8) and Botanical Expedition (#7); the controls,
 * intro and investigation routing are new for this expedition.
 */
import { Engine, webglAvailable, THREE } from './core/engine.js';
import { CameraDirector } from './core/director.js';
import { ENVIRONMENTS, loadEnvironment } from './scenes/index.js';
import { PARTICLE_KEY } from './scenes/common.js';
import { STOPS, CHECKPOINTS, SCALES, SCALE_LABELS, MISSIONS, stopsFor, levelVisible } from './data/stops.js';
import { GLOSSARY } from './data/glossary.js';
import { MISCONCEPTIONS } from './data/misconceptions.js';
import { LEVELS } from './data/curriculum.js';
import { t, setLang } from './data/strings.js';
import { load, save, clearAll, DEFAULT_PROGRESS, DEFAULT_SETTINGS } from './ui/store.js';
import { h, $, $$, dialog, announce, slider, select, checkbox, topDialog, fmt } from './ui/dom.js';
import { resolveLab } from './labs/index.js';
import { LabelManager } from './ui/labels.js';
import { MEIOSIS_STAGES, MITOSIS_STAGES, stageName } from './scenes/meiosis.js';
import { PROTEIN_STAGES } from './scenes/protein.js';
import { GE_STEPS, geName } from './scenes/biotech.js';
import { ACC_STEPS } from './scenes/cloning.js';
import { JOURNEY } from './scenes/genome.js';
import { MODEL_GENE, TRAITS, BREEDING_SCENARIOS, clean, compareMutation, substitute, insertBase, deleteBase, translate, aa3 } from './sim/genetics.js';

const params = new URLSearchParams(location.search);
setLang(params.get('lang') || 'en');
const state = load('progress', DEFAULT_PROGRESS);
const settings = load('settings', DEFAULT_SETTINGS);
if (settings.reducedMotion == null) settings.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PATHWAYS = ['ks3', 'foundation', 'higher', 'advanced'], LENGTHS = ['express', 'core', 'full'], MODES = ['guided', 'free'];
const missionId = params.get('mission')?.toLowerCase();
const session = {
  pathway: PATHWAYS.includes(params.get('pathway')) ? params.get('pathway') : null,
  length: LENGTHS.includes(params.get('length')) ? params.get('length') : null,
  mode: MODES.includes(params.get('mode')) ? params.get('mode') : null,
  mission: MISSIONS[missionId] ? missionId : null
};
const quality = params.get('quality') === 'low' || settings.lowGraphics ? 'low' : 'high';
const hasGL = params.get('nogl') !== '1' && webglAvailable();

/* ────────────────────────────── app object (API shared with labs) */
let engine = null, env = null, envId = null, route = [], current = null, overrides = new Set(), markerEls = [], speaking = false, saveTimer = null, labels = null;
const app = {
  state, settings,
  get pathway() { return session.pathway || state.pathway; },
  get length() { return session.length || state.length; },
  get mode() { return session.mode || state.mode; },
  get reducedMotion() { return !!settings.reducedMotion; },
  get env() { return env; }, get envId() { return envId; },
  saveProgress() { save('progress', state); },
  saveProgressSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(() => save('progress', state), 400); },
  addJournal(entry) { state.journal.push({ time: Date.now(), ...entry }); app.saveProgress(); announce(t('added')); },
  completeLab(id) { if (!state.labs[id]) { state.labs[id] = Date.now(); app.saveProgress(); } },
  awardBadge(cp) {
    if (state.badges[cp]) return;
    state.badges[cp] = Date.now(); const c = CHECKPOINTS.find(x => x.id === cp);
    state.journal.push({ time: Date.now(), type: 'badge', title: `Badge earned: ${c.badge}`, text: `${c.icon} Checkpoint ${c.n}: ${c.title}` });
    app.saveProgress(); renderCpNav(); announce(`Badge earned: ${c.badge}`);
  },
  hasLab: id => !!resolveLab(id), labTitle: id => resolveLab(id)?.title || id,
  openLab, goto, openQuestion: id => openLab('q:' + id),
  setEnvOption(k, v) { if (!env?.setOption) return; overrides.add(k); env.setOption(k, v); },
  /** Labs push state into a scene, but only if that scene is the one on screen. */
  envSet(name, opts) { if (envId !== name || !env?.setOption) return false; for (const [k, v] of Object.entries(opts)) { overrides.add(k); env.setOption(k, v); } return true; },
  envGet(name, key) { return envId === name ? env?.getState?.()[key] : undefined; },
  focusAnchor, gotoEnv: async id => { await showEnvironment(id, null); },
  say, highlightSpec
};
window.__app = app;

/* ────────────────────────────── settings */
/**
 * Label modes (V1.1 progressive disclosure): 'key' = the stop's principal labels only (default); 'all' = every label the
 * pathway allows (independent exploration); 'off'. The pathway sets the curriculum tier of labels (see js/ui/labels.js).
 */
const LABEL_MODES = ['key', 'all', 'off'];
let director = null, camFrame = null;
const LABEL_MODE_TEXT = { key: 'Key labels', all: 'All labels', off: 'Labels off' };
/** Curriculum tier used by scenes and labels: KS3 and Foundation hide HT detail; only Advanced Exploration shows 'adv'. */
const tierOf = p => (p === 'ks3' ? 'foundation' : p);
function applyLabelContext() {
  const stop = current && stopById(current);
  const view = stop && env?.views?.[stop.view];
  // the camera director's current framing (bounds of the specimen in view) sets the protected focus and the focus area
  const f = camFrame && camFrame.box ? camFrame : null;
  const focus = f ? [f.center.x, f.center.y, f.center.z, Math.max(0.2, f.rx), Math.max(0.2, f.ry)] : view?.focus || null;
  const focusBox = f ? (() => { const s = f.size; return f.box.clone().expandByScalar(Math.max(1.2, Math.max(s.x, s.y, s.z) * 0.45)); })() : null;
  labels?.setContext({ mode: settings.labelMode, tier: tierOf(app.pathway), keys: stop?.labels || [], focus, focusBox });
  if (env && stop) env.setOption?.('tier', tierOf(app.pathway));
  if (markerEls.length) applyMarkerCap();
}
/** At most MAX_MARKERS hotspot markers at once in key-label mode; all of them in 'all' mode (the panel list always has every one). */
const MAX_MARKERS = 3;
function applyMarkerCap() { markerEls.forEach((m, i) => { m.capped = settings.labelMode !== 'all' && i >= MAX_MARKERS && !m.selected; }); }
function applySettings() {
  const b = document.body.classList;
  b.toggle('reduce-motion', !!settings.reducedMotion); b.toggle('high-contrast', !!settings.highContrast);
  if (!LABEL_MODES.includes(settings.labelMode)) settings.labelMode = settings.labels === false ? 'off' : 'key';
  settings.labels = settings.labelMode !== 'off';
  b.toggle('large-text', !!settings.largeText); b.toggle('dyslexia', !!settings.dyslexia); b.toggle('no-labels', !settings.labels);
  if (engine) engine.reducedMotion = !!settings.reducedMotion;
  if (settings.autoFollow == null) settings.autoFollow = true;
  if (director && director.autoFollow !== !!settings.autoFollow) director.setAutoFollow(!!settings.autoFollow);
  env?.setOption?.('labels', !!settings.labels);
  applyLabelContext();
  if (labels) requestAnimationFrame(() => labels.measure());
  const lt = document.getElementById('btn-labels'); if (lt) { lt.setAttribute('aria-pressed', settings.labels ? 'true' : 'false'); lt.querySelector('.tl').textContent = LABEL_MODE_TEXT[settings.labelMode]; }
  save('settings', settings);
}
applySettings();

function settingsDialog() {
  const rows = [
    checkbox({ label: t('settingsReduced'), checked: settings.reducedMotion, onChange: v => { settings.reducedMotion = v; applySettings(); } }),
    checkbox({ label: 'Camera auto follow: the camera follows each stage of an animation (turn off for a still camera you control)', checked: settings.autoFollow !== false, onChange: v => { settings.autoFollow = v; applySettings(); } }),
    checkbox({ label: t('settingsContrast'), checked: settings.highContrast, onChange: v => { settings.highContrast = v; applySettings(); } }),
    checkbox({ label: t('settingsLarge'), checked: settings.largeText, onChange: v => { settings.largeText = v; applySettings(); engine?.resize(); } }),
    checkbox({ label: t('settingsDyslexia'), checked: settings.dyslexia, onChange: v => { settings.dyslexia = v; applySettings(); } }),
    select({ label: t('settingsLabels'), value: settings.labelMode, options: LABEL_MODES.map(m => [m, LABEL_MODE_TEXT[m] + (m === 'key' ? ' (recommended)' : m === 'all' ? ' (independent exploration)' : '')]), onChange: v => { settings.labelMode = v; applySettings(); } }),
    checkbox({ label: t('settingsSyllables'), checked: settings.syllables, onChange: v => { settings.syllables = v; applySettings(); } }),
    slider({ label: t('settingsRate'), min: 0.6, max: 1.4, step: 0.1, value: settings.rate, format: v => v.toFixed(1) + '×', onInput: v => { settings.rate = v; applySettings(); } }),
    checkbox({ label: t('settingsLow'), checked: quality === 'low', onChange: v => { settings.lowGraphics = v; applySettings(); const u = new URL(location.href); u.searchParams.delete('quality'); if (v) u.searchParams.set('quality', 'low'); location.href = u.toString(); } })
  ];
  const pw = select({ label: t('pathway'), value: app.pathway, options: PATHWAYS.map(p => [p, t('pathway_' + p)]), onChange: v => { if (session.pathway) session.pathway = v; else state.pathway = v; app.saveProgress(); buildRoute(); if (current?.env === 'body') env?.setOption?.('pathway', app.pathway); if (current) renderPanel(current); renderCpNav(); } });
  const reset = h('button', { class: 'btn ghost', onclick: () => { if (confirm(t('resetConfirm'))) { clearAll(); location.href = location.pathname; } } }, t('reset'));
  dialog({ title: t('settings'), content: h('div', {}, h('h3', {}, 'Display and reading'), ...rows, h('h3', {}, 'Learning'), pw,
    h('p', { class: 'hint' }, `Graphics: ${quality === 'low' ? 'low' : 'standard'} quality${hasGL ? '' : ' (3D unavailable — text mode)'}. Speech: ${'speechSynthesis' in window ? 'available' : 'not available in this browser'}. Nothing in this expedition flashes.`), reset) });
}

/* ────────────────────────────── route */
function buildRoute() {
  // missions are complete teaching sequences: never filtered by pathway level or by saved progress
  if (session.mission) route = MISSIONS[session.mission].map(id => STOPS.find(s => s.id === id)).filter(Boolean);
  else route = stopsFor({ length: app.length, pathway: app.pathway });
}
const stopById = id => STOPS.find(s => s.id === id);
function routeIndex(s) { return route.findIndex(r => r.id === s?.id); }

/* ────────────────────────────── 3D */
const SCALE_STEP = { organism: 1, organ: 5, tissue: 500, cell: 5000, organelle: 50000, molecule: 5e7 };
async function showEnvironment(id, stop) {
  if (!hasGL) { envId = id; updateHud(id, stop); return; }
  if (envId !== id) {
    const fromScale = envId ? (current && stopById(current)?.scale) || ENVIRONMENTS[envId].scale : null;
    const toScale = stop?.scale || ENVIRONMENTS[id].scale;
    if (fromScale && fromScale !== toScale) playTransition(fromScale, toScale);
    $('#loading').hidden = false;
    try {
      const builder = await loadEnvironment(id);
      const entry = e => { const v = e.views[stop?.view] || e.views.overview; if (!v) return null; if (settings.reducedMotion) return v;
        const p = v.pos.map((c, i) => v.target[i] + (c - v.target[i]) * 1.3); const d = Math.hypot(...p.map((c, i) => c - v.target[i]));
        const k = e.maxDistance && d > e.maxDistance ? e.maxDistance / d : 1; return { ...v, pos: p.map((c, i) => v.target[i] + (c - v.target[i]) * k) }; };
      const built = await engine.setEnvironment(id, builder, {}, { entry });
      if (engine.envId !== id) return;
      env = built; envId = id; overrides = new Set(); legend(env); labels?.setScene(env.group); camFrame = null; director?.setEnv(env);
      env.setOption?.('labels', !!settings.labels);
    } catch (e) {
      console.error(e); $('#loading').textContent = 'This environment could not be loaded. The text and activities still work.'; return;
    }
    $('#loading').hidden = true;
  }
  updateHud(id, stop);
}
function playTransition(from, to) {
  const el = $('#transition'); const fi = SCALES.indexOf(from), ti = SCALES.indexOf(to);
  const ratio = SCALE_STEP[to] / SCALE_STEP[from];
  el.querySelector('.from').textContent = SCALE_LABELS[from]; el.querySelector('.to').textContent = SCALE_LABELS[to];
  el.querySelector('.arr').textContent = ti > fi ? '→ zoom in' : '→ zoom out';
  el.querySelector('.mag').textContent = ratio >= 1 ? `about ×${fmtBig(ratio)}` : `about ÷${fmtBig(1 / ratio)}`;
  el.classList.add('on'); setTimeout(() => el.classList.remove('on'), settings.reducedMotion ? 900 : 1500);
  announce(`Changing scale: ${SCALE_LABELS[from]} to ${SCALE_LABELS[to]}`);
}
const fmtBig = x => x >= 1e6 ? (x / 1e6).toFixed(0) + ' million' : x >= 1000 ? Math.round(x).toLocaleString() : Math.round(x).toString();
function updateHud(id, stop) {
  const E = ENVIRONMENTS[id];
  $('#env-title').textContent = E.title;
  const sc = (director?.key && env?.camera?.scaleOf?.(director.key)) || stop?.scale || E.scale; // the framed station's scale where stations differ
  const btnScale = $('#btn-scale'); if (btnScale) btnScale.querySelector('.tl').textContent = 'Scale: ' + SCALE_LABELS[sc];
  $('#ladder').replaceChildren(...SCALES.map(s => {
    const target = s === sc ? null : scaleTarget(s, stop);
    return h('li', { class: s === sc ? 'on' : '' }, h('button', { 'aria-current': s === sc ? 'true' : null, disabled: s !== sc && !target ? true : null, title: target ? 'Go to: ' + target.title : s === sc ? 'Current scale' : 'No stop at this scale on your route',
      onclick: () => { closeScaleMenu(); if (target) goto(target.id); } }, SCALE_LABELS[s]));
  }));
  const sb = $('#scalebar'); sb.querySelector('.lab').textContent = E.scaleUnits ? E.scaleBar + ' (approx.)' : E.scaleBar;
  if (env && engine) {
    const cam = engine.camera, dist = cam.position.distanceTo(engine.controls.target);
    const px = E.scaleUnits / (2 * dist * Math.tan(cam.fov * Math.PI / 360)) * engine.container.clientHeight;
    sb.querySelector('.bar').style.width = E.scaleUnits ? Math.max(14, Math.min(260, px)) + 'px' : '0px';
  }
  const alt = $('#view-alt'); if (alt && stop) alt.textContent = `3D view: ${E.title}. ${stop.title}. Points of interest: ${visibleHotspots(stop).map(x => x.title).join('; ') || 'none'}. The text panel describes everything shown.`;
}
/** Nearest stop at a given scale: same checkpoint first, then anywhere on the route. */
function scaleTarget(scale, stop) {
  const pool = route.length ? route : STOPS; const i = Math.max(0, pool.findIndex(s => s.id === stop?.id));
  const cands = pool.filter(s => s.scale === scale); if (!cands.length) return null;
  const same = cands.filter(s => s.cp === stop?.cp); const list = same.length ? same : cands;
  return list.reduce((a, b) => Math.abs(pool.indexOf(b) - i) < Math.abs(pool.indexOf(a) - i) ? b : a);
}
function closeScaleMenu() { const l = $('#ladder'), b = $('#btn-scale'); if (!l || l.hidden) return; l.hidden = true; b?.setAttribute('aria-expanded', 'false'); }
function toggleScaleMenu() { const l = $('#ladder'), b = $('#btn-scale'); l.hidden = !l.hidden; b.setAttribute('aria-expanded', l.hidden ? 'false' : 'true'); if (!l.hidden) l.querySelector('button:not([disabled])')?.focus(); }
function applyStopOptions(stop) {
  if (!env?.setOption || !stop.options) return;
  for (const [k, v] of Object.entries(stop.options)) {
    if (k === 'playing' && settings.reducedMotion) { env.setOption(k, false); continue; }
    env.setOption(k, v);
  }
  if (settings.reducedMotion) env.setOption('reduced', true);
}
function focusAnchor(name) {
  if (!env || !engine) return;
  const a = env.anchors?.[name]; if (!a) return;
  const cam = engine.camera, tgt = engine.controls.target;
  const dir = cam.position.clone().sub(tgt); const d = dir.length(); dir.normalize();
  const nd = Math.max(engine.controls.minDistance * 1.5, d * 0.6);
  const pose = { pos: a.clone().add(dir.multiplyScalar(nd)).toArray(), target: a.toArray(), fov: cam.fov };
  if (director) director.takeOver(pose, 1.2); else engine.flyTo(pose, settings.reducedMotion ? 0 : 1.2);
}

/* ────────────────────────────── markers and labels */
/* ────────────────────────────── camera toolbar */
/** Bands of the 3-D view covered by HUD (title, camera toolbar, labels button, key): framing keeps the specimen clear of them. */
function hudInsets(W, H) {
  const view = $('.view'); if (!view) return {}; const vr = view.getBoundingClientRect();
  let top = 8, bottom = 8, right = 8;
  for (const e of view.querySelectorAll('.hud-tl > :not(.scale-menu)')) { if (e.offsetParent === null) continue; const r = e.getBoundingClientRect(); top = Math.max(top, r.bottom - vr.top + 6); }
  const tr = $('#camtools'); if (tr && tr.offsetParent !== null) { const r = tr.getBoundingClientRect(); right = Math.max(right, vr.right - r.left + 6); }
  for (const e of view.querySelectorAll('.hud-br > *, .hud-bl > *, .hud-pad')) { if (e.offsetParent === null) continue; const r = e.getBoundingClientRect(); bottom = Math.max(bottom, Math.min(H * 0.3, vr.bottom - r.top + 6)); }
  return { top: Math.min(top, H * 0.3), bottom, left: 8, right: Math.min(right, W * 0.3) };
}
const CAM_ACTIONS = {
  'cam-follow': () => director.setAutoFollow(director.mode !== 'follow' ? true : false),
  'cam-inspect': () => director.inspect(), 'cam-overview': () => director.overview(), 'cam-focus': () => director.focusCurrent(),
  'cam-reset': () => director.reset(), 'cam-full': () => director.fullSpecimen(),
  'cam-explore': () => director.setFree(director.mode !== 'free'), 'cam-home': () => director.returnToStart(),
  'cam-panel': () => { const on = !document.body.classList.contains('panel-collapsed'); document.body.classList.toggle('panel-collapsed', on); $('#cam-panel').setAttribute('aria-pressed', on ? 'true' : 'false'); $('#cam-panel .tl').textContent = on ? 'Show text' : 'Hide text'; announce(on ? 'Text panel hidden: the 3D view is larger.' : 'Text panel shown.'); }
};
function initCamTools() {
  const bar = $('#camtools'); if (!bar) return; bar.hidden = false;
  for (const [id, fn] of Object.entries(CAM_ACTIONS)) $('#' + id)?.addEventListener('click', () => { if (director) fn(); });
  $('#cam-preset')?.addEventListener('change', e => { if (e.target.value) director.preset(e.target.value); });
  $('#cam-station')?.addEventListener('change', e => { if (e.target.value !== '') director.station(+e.target.value); e.target.value = ''; });
  for (const b of $$('#cam-pad [data-move]')) {
    const k = b.dataset.move; const on = e => { e.preventDefault(); director.hold(k, true); }, off = () => director.hold(k, false);
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); director.hold(k, true); setTimeout(off, 350); } });
  }
}
function syncCamTools(st) {
  const bar = $('#camtools'); if (!bar || !st) return;
  const pr = (id, on) => $('#' + id)?.setAttribute('aria-pressed', on ? 'true' : 'false');
  pr('cam-follow', st.mode === 'follow'); pr('cam-inspect', st.mode === 'inspect'); pr('cam-explore', st.mode === 'free');
  $('#cam-follow .tl').textContent = st.mode === 'follow' ? 'Auto follow' : 'Resume follow';
  bar.dataset.mode = st.mode;
  const tier = tierOf(app.pathway);
  const okTier = p => !p.tier || (p.tier === 'adv' ? tier === 'advanced' : p.tier === 'ht' ? (tier === 'higher' || tier === 'advanced') : true);
  const presets = (st.presets || []).filter(okTier);
  const ps = $('#cam-preset'); if (ps) { ps.hidden = !presets.length; ps.replaceChildren(h('option', { value: '' }, 'Inspection views…'), ...presets.map(p => h('option', { value: p.id, selected: p.id === st.preset ? true : null }, p.label))); }
  const ss = $('#cam-station'); if (ss) { const list = st.stations || []; ss.hidden = !list.length; ss.replaceChildren(h('option', { value: '' }, 'Go to…'), ...list.map((s, i) => h('option', { value: i }, s.label))); }
  $('#cam-explore').hidden = !st.roam; $('#cam-home').hidden = st.mode !== 'free'; $('#cam-pad').hidden = st.mode !== 'free';
  const sel = $('#cam-selected'); if (sel) { sel.hidden = !st.selected; sel.textContent = st.selected ? 'Centred on: ' + st.selected : ''; }
}

/** Rectangles (relative to the 3-D view) that labels must keep clear of: every HUD element that is showing. */
function getHudRects() {
  const view = $('.view'); if (!view) return []; const vr = view.getBoundingClientRect();
  return [...view.querySelectorAll('.hud > *, .hud-tr > *, #loading, #cinematic')].filter(e => !e.hidden && e.offsetParent !== null).map(e => {
    const r = e.getBoundingClientRect(); return { x: r.left - vr.left, y: r.top - vr.top, w: r.width, h: r.height, hud: true };
  }).filter(r => r.w > 0 && r.h > 0);
}
function visibleHotspots(stop) { return (stop.hotspots || []).filter(hs => session.mission || (hs.level || 'core') === (stop.level || 'core') || levelVisible(hs.level, app.pathway)); }
function buildMarkers(stop) {
  const layer = $('#markers'); layer.replaceChildren(); markerEls = [];
  if (!env) return;
  const hsl = [];
  visibleHotspots(stop).forEach((hs, i) => {
    const anchor = env.anchors?.[hs.anchor]; if (!anchor) return;
    const open = () => openHotspot(stop, hs, true);
    const b = h('button', { class: 'marker' + (state.hotspots[hs.id] ? ' seen' : ''), 'aria-label': `Point of interest ${i + 1}: ${hs.title}`, tabindex: '-1', onclick: open },
      h('span', { class: 'dot ' + hs.level, 'aria-hidden': 'true' }, i + 1));
    const lbl = h('span', { class: 'lbl hs-lbl', 'aria-hidden': 'true', onclick: open }, hs.title);
    layer.append(b, lbl); markerEls.push({ el: b, lbl, anchor, id: hs.id, name: hs.anchor });
    hsl.push({ id: hs.id, anchor, el: lbl, dot: b });
  });
  labels?.setHotspots(hsl); applyMarkerCap();
}
function updateMarkers() {
  if (!engine) return;
  const w = engine.container.clientWidth, hgt = engine.container.clientHeight;
  for (const m of markerEls) {
    const p = engine.project(m.anchor);
    const vis = !m.capped && p.visible && p.x > 8 && p.x < w - 8 && p.y > 8 && p.y < hgt - 8 && !env?.anchorHidden?.(m.name);
    m.el.style.display = vis ? '' : 'none';
    if (vis) m.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`, m.el.style.left = '0', m.el.style.top = '0';
  }
  labels?.update(engine);
}

/* ────────────────────────────── panel */
function stopText(stop) {
  const p = app.pathway, T = stop.text;
  const parts = [];
  if (p === 'ks3') parts.push(h('p', {}, T.ks3 || T.gcse));
  else {
    parts.push(h('p', {}, T.gcse));
    if (T.higher && (p === 'higher' || p === 'advanced' || session.mission)) parts.push(h('p', { class: 'extra' }, h('span', { class: 'tag higher' }, 'HT'), ' ', T.higher));
    if (T.advanced && p === 'advanced') parts.push(h('p', { class: 'extra adv' }, h('span', { class: 'tag beyond' }, 'Advanced Exploration'), ' ', T.advanced));
  }
  return parts;
}
function levelTag(level, sep) {
  return [level && level !== 'core' ? h('span', { class: 'tag ' + level }, LEVELS[level].label) : h('span', { class: 'tag' }, LEVELS.core.label), sep ? h('span', { class: 'tag sep' }, t('sep')) : null];
}
function renderPanel(stopId) {
  const stop = stopById(stopId); const cp = CHECKPOINTS.find(c => c.id === stop.cp);
  const idx = routeIndex(stop);
  const panel = $('#panel');
  const say1 = h('button', { class: 'btn ghost small', id: 'btn-read', 'aria-pressed': 'false', onclick: () => toggleRead(stop) }, '🔊 ' + t('readAloud'));
  const terms = h('div', { class: 'terms' }); const pop = h('div', { 'aria-live': 'polite' });
  for (const k of stop.terms || []) {
    const g = GLOSSARY[k]; if (!g) continue;
    terms.append(h('button', { class: 'term', 'aria-expanded': 'false', onclick: e => {
      const open = e.currentTarget.getAttribute('aria-expanded') === 'true';
      $$('.term', terms).forEach(b => b.setAttribute('aria-expanded', 'false'));
      if (open) { pop.replaceChildren(); return; }
      e.currentTarget.setAttribute('aria-expanded', 'true');
      pop.replaceChildren(h('div', { class: 'termpop' }, h('strong', {}, g.word), settings.syllables ? h('span', { class: 'syl' }, ` (${g.syl})`) : null, h('button', { class: 'icon-btn say', 'aria-label': 'Say ' + g.word, onclick: () => say(g.word + '. ' + g.def) }, '🔊'), h('br'), g.def, g.root ? h('div', { class: 'hint' }, 'Word root: ' + g.root) : null));
    } }, g.word));
  }
  const controls = (stop.controls || []).map(k => controlFor(k, stop)).filter(Boolean);
  const mis = (stop.misconceptions || []).map(id => MISCONCEPTIONS.find(m => m.id === id)).filter(Boolean);
  const hsList = h('ul', { class: 'hs-list', id: 'hs-list' });
  const inspector = h('div', { id: 'inspector' });
  visibleHotspots(stop).forEach((hs, i) => hsList.append(h('li', {}, h('button', { class: state.hotspots[hs.id] ? 'seen' : '', 'aria-expanded': 'false', 'aria-controls': 'inspector', 'data-hs': hs.id, onclick: () => openHotspot(stop, hs, false) }, h('span', { class: 'n' }, i + 1), h('span', {}, hs.title), hs.level !== 'core' ? h('span', { class: 'tag ' + hs.level }, LEVELS[hs.level].short) : null))));
  const labIds = [...new Set([stop.lab, ...(stop.labs || []), ...visibleHotspots(stop).map(x => x.lab)].filter(Boolean))];
  const labs = h('div', { class: 'row' }, labIds.map(id => h('button', { class: 'btn', onclick: () => openLab(id) }, (state.labs[id] ? '✓ ' : '') + (resolveLab(id)?.title || id))),
    h('button', { class: 'btn primary', onclick: () => openLab('challenge:' + stop.cp) }, `${cp.icon} ${t('challenge')} ${cp.n}${state.badges[cp.id] ? ' ★' : ''}`));
  const prev = h('button', { class: 'btn', id: 'btn-prev', disabled: idx <= 0, onclick: () => step(-1) }, '← ' + t('prev'));
  const next = h('button', { class: 'btn primary', id: 'btn-next', onclick: () => step(1) }, idx >= route.length - 1 ? '📓 Finish: field journal' : t('next') + ' →');
  panel.replaceChildren(
    h('p', { class: 'crumb' }, `${t('checkpoint')} ${cp.n}: ${cp.title}`, idx >= 0 ? ` · ${t('stop')} ${idx + 1} / ${route.length}` : ' · outside your route', session.mission ? h('span', { class: 'tag' }, 'Mission: ' + session.mission) : null),
    h('h2', { id: 'stop-title', tabindex: '-1' }, stop.title),
    h('p', { class: 'crumb' }, ...levelTag(stop.level, stop.sep), ...(stop.spec || []).map(s => h('span', { class: 'tag ghost' }, 'AQA ' + s)), h('span', { class: 'tag ghost' }, SCALE_LABELS[stop.scale])),
    h('div', { class: 'row' }, say1),
    h('div', { class: 'stop-text', id: 'stop-text' }, stopText(stop)),
    terms.childNodes.length ? h('div', {}, h('h3', { class: 'sr-only' }, t('keyTerms')), terms, pop) : null,
    controls.length ? h('div', { class: 'sect' }, h('h3', {}, 'Controls'), controls) : null,
    mis.length && app.pathway !== 'ks3' ? h('div', { class: 'callout' }, h('strong', {}, 'Watch out: '), mis.map(m => h('div', {}, `✗ “${m.wrong}” ✓ ${m.right}`))) : null,
    visibleHotspots(stop).length ? h('div', { class: 'sect' }, h('h3', { id: 'hs-h' }, t('hotspots')), hsList, inspector) : null,
    h('div', { class: 'sect' }, h('h3', {}, t('labs')), labs),
    h('div', { class: 'nav-row' }, prev, next)
  );
}

/* ────────────────────────────── controls (one per key used by the stops) */
/** Live read-out polled from the scene's getState while it is on screen. */
function liveDL(envName, rowsFn, ms = 350) {
  const out = h('dl', { class: 'readout' });
  const tick = () => { if (!out.isConnected) return; const st = envId === envName && env?.getState?.(); if (st) out.replaceChildren(...rowsFn(st).filter(Boolean).flatMap(([k, v]) => [h('dt', {}, k), h('dd', {}, v)])); setTimeout(tick, ms); };
  setTimeout(tick, 60); return out;
}
/** Play / pause button for scenes with a `playing` option. */
function playButton(stop, { label = 'Play', key = 'playing', initial } = {}) {
  let on = settings.reducedMotion ? false : (initial ?? !!stop.options?.[key]);
  const b = h('button', { class: 'btn small', 'aria-pressed': 'false' });
  const draw = () => { b.textContent = on ? '⏸ Pause' : '▶ ' + label; b.setAttribute('aria-pressed', on ? 'true' : 'false'); };
  b.onclick = () => { on = !on; app.setEnvOption(key, on); draw(); }; draw();
  return b;
}
/** A stepper for a staged scene: ◀ select ▶, keeping the select in step with the scene. */
function stepper({ label, names, value, onSet: set0, getStep }) {
  const onSet = v => { set0(v); director?.guide(); };
  const sel = select({ label, value, options: names.map((n, i) => [i, `${i + 1}. ${n}`]), onChange: v => onSet(+v) });
  const selEl = sel.querySelector('select');
  const move = d => { const cur = getStep?.() ?? +selEl.value; const nv = Math.max(0, Math.min(names.length - 1, cur + d)); selEl.value = nv; onSet(nv); announce(`Step ${nv + 1}: ${names[nv]}`); };
  const sync = () => { if (!sel.isConnected) return; const s = getStep?.(); if (s != null && +selEl.value !== s && document.activeElement !== selEl) selEl.value = s; setTimeout(sync, 400); };
  setTimeout(sync, 400);
  return h('div', { class: 'stage-stepper' }, sel, h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: () => move(-1) }, '◀ Back'), h('button', { class: 'btn small primary', onclick: () => move(1) }, 'Next ▶')));
}
const GENOTYPES = t => { const T = TRAITS[t]; return [T.dom + T.dom, T.dom + T.rec, T.rec + T.rec]; };
const pct = (a, n) => n ? Math.round(100 * a / n) + '%' : '—';

function controlFor(k, stop) {
  const o = stop.options || {};
  const set = (key, val) => app.setEnvOption(key, val);
  switch (k) {
    /* genome: the organisation journey (V1.1) */
    case 'journey': {
      const fly = v => { if (envId !== 'genome') return; if (v === 'overview') { director ? director.overview() : env?.views?.overview && engine.flyTo(env.views.overview, settings.reducedMotion ? 0 : 1.4); return; } director?.guide(); };
      const more = h('details', { class: 'more' }, h('summary', {}, 'More detail about this step'), h('p', { id: 'journey-more' }, JOURNEY[o.journey ?? 0].more));
      const go = v => { set('journey', v); fly(JOURNEY[v].view); const mp = more.querySelector('p'); mp.textContent = JOURNEY[v].more; };
      return h('div', {}, stepper({ label: 'Journey', names: JOURNEY.map(j => j.name), value: o.journey ?? 0, onSet: go, getStep: () => envId === 'genome' ? env?.getState?.().journey : null }),
        liveDL('genome', st => [['Now', st.journeyStep], ['How it fits', st.journeyText]]), more,
        h('div', { class: 'row' }, h('button', { class: 'btn small ghost', onclick: () => { set('gene', true); fly('overview'); announce('Overview: the whole hierarchy from body to gene.'); } }, '🔭 Show the whole hierarchy')));
    }
    case 'condense': {
      let on = false; const b = h('button', { class: 'btn small', 'aria-pressed': 'false' }, '▶ Show chromosomes condensing before division');
      b.onclick = () => { on = !on; set('condense', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? '↺ Back to long, thin chromatin' : '▶ Show chromosomes condensing before division'; };
      return h('div', {}, b, h('p', { class: 'hint' }, 'Between divisions, chromosomes are long and thin (chromatin). Before a cell divides, each one is copied and coils up into a short, thick chromosome.'));
    }
    case 'chrNumbers': return h('div', {}, checkbox({ label: 'Chromosome inspector: show the chromosome numbers', checked: !!o.numbers, onChange: v => { set('numbers', v); labels?.setContext({ keys: [...(stopById(current)?.labels || []), ...(v ? ['chrNum'] : [])] }); labels?.measure(); } }),
      h('p', { class: 'hint' }, 'Chromosomes are numbered roughly from largest (1) to smallest; pair 23 is the sex chromosomes.'));
    /* genome */
    case 'sex': return h('div', {}, select({ label: 'Sex chromosomes', value: o.sex ?? 'XX', options: [['XX', 'XX (female)'], ['XY', 'XY (male)']], onChange: x => set('sex', x) }),
      liveDL('genome', st => [['Chromosomes', `${st.chromosomes} (${st.pairs} pairs)`], ['Pairs that only control characteristics', st.autosomePairs], ['Sex chromosomes', st.sexChromosomes]]));
    /* DNA */
    case 'dnaSpin': return checkbox({ label: 'Rotate the helix', checked: settings.reducedMotion ? false : o.spin !== false, onChange: v => set('spin', v) });
    case 'dnaPart': return select({ label: 'Highlight', value: o.part ?? 'all', options: [['all', 'Everything'], ['backbone', 'Sugar–phosphate backbones'], ['bases', 'Bases (pairs across the middle)'], ['phosphate', 'Phosphate groups'], ['sugar', 'Sugars']], onChange: x => set('part', x) });
    case 'hbonds': return h('div', {}, app.pathway === 'advanced' ? checkbox({ label: 'Advanced Exploration: show the hydrogen bonds between paired bases (2 for A–T, 3 for C–G)', checked: !!o.hbonds, onChange: v => set('hbonds', v) }) : null,
      h('p', { class: 'hint' }, 'Try the Base-pair builder activity to make the second strand yourself.'));
    case 'nucleotideView': return h('div', {}, select({ label: 'Nucleotide model', value: o.nucleotideView ?? 'schematic', options: [['schematic', 'Simple model (GCSE): phosphate, sugar, base'], ['detailed', 'Detailed molecular model (optional, beyond GCSE)']], onChange: x => set('nucleotideView', x) }),
      h('p', { class: 'hint' }, 'For GCSE you need to know that a nucleotide is a sugar, a phosphate group and one of four bases. You never need to identify atoms.'));
    case 'dnaScale': return checkbox({ label: 'Scale inspector: show the width of the helix and one complete turn', checked: !!o.scale, onChange: v => set('scale', v) });
    case 'geneToggle': return h('div', {}, checkbox({ label: 'Mark the gene', checked: o.gene !== false, onChange: v => set('gene', v) }),
      liveDL('dna', st => [['Length shown', `${st.bp} base pairs`], ['Model gene', `${st.geneLength} base pairs → ${st.geneLength / 3} triplets`], ['Real genes', 'usually thousands of base pairs']]));
    /* meiosis */
    case 'meiosisStep': {
      const names = () => (env?.getState?.().mode === 'mitosis' || o.mode === 'mitosis' ? MITOSIS_STAGES : MEIOSIS_STAGES).map(s => stageName(s, tierOf(app.pathway)));
      return h('div', {}, stepper({ label: 'Stage', names: names(), value: o.jump ?? 0, onSet: v => set('stage', v), getStep: () => envId === 'meiosis' ? env?.getState?.().stage : null }),
        h('div', { class: 'row' }, playButton(stop, { label: 'Play all stages' }), h('button', { class: 'btn small ghost', onclick: () => set('replay', true) }, '↺ Replay')),
        liveDL('meiosis', st => [['Stage', `${st.stage + 1} of ${st.stages}: ${st.stageName}`], ['What happens', st.text], ['Cells', st.cells], ['Chromosomes per cell', st.chromosomesPerCell], app.pathway === 'advanced' ? ['Chromatids per cell', st.chromatidsPerCell] : null, ['Sets of chromosomes', st.ploidy],
          st.stageId === 'gametes' ? ['Gametes (alleles)', st.gameteAlleles.join(' · ')] : null, st.stageId === 'gametes' ? ['Different gametes', `${st.distinctGametes} of 4`] : null]));
    }
    case 'reroll': return h('div', {}, h('button', { class: 'btn small', onclick: () => { set('reroll', true); announce('New random line-up'); } }, '🎲 New random arrangement'),
      liveDL('meiosis', st => [['Line-up (which side the maternal chromosome faces)', st.orientation.map((x, i) => `pair ${i + 1}: ${x ? 'left' : 'right'}`).join(', ')], ['Possible line-ups for 3 pairs', '2 × 2 × 2 = 8'], ['For 23 human pairs', '2²³ ≈ 8.4 million']]));
    case 'alleles': return checkbox({ label: 'Show the alleles on each chromosome', checked: !!o.alleles, onChange: v => set('alleles', v) });
    case 'crossover': return checkbox({ label: 'Crossing over (Advanced Exploration, beyond GCSE)', checked: o.crossover !== false, onChange: v => set('crossover', v) });
    case 'meiosisMode': return select({ label: 'Division', value: o.mode ?? 'meiosis', options: [['meiosis', 'Meiosis (makes gametes)'], ['mitosis', 'Mitosis (for comparison)']], onChange: x => { set('mode', x); if (current) renderPanel(current); } });
    /* reproduction */
    case 'fert': return h('div', {}, select({ label: 'Fertilisation', value: o.fert ?? 0, options: [[0, '1. Sperm swim towards the egg in the oviduct'], [1, '2. One sperm nucleus enters the egg'], [2, '3. Nuclei fuse: a zygote with 46 chromosomes']], onChange: x => set('fert', +x) }),
      liveDL('reproduction', st => [['Now', st.text], ['Egg', `${st.eggN} chromosomes`], ['Sperm', `${st.spermN} chromosomes`], ['Zygote', `${st.zygote2n} chromosomes (23 pairs)`], ['Where', 'oviduct (not the uterus)']]));
    /* protein */
    case 'proteinStep':
    case 'proteinStage': return h('div', {}, stepper({ label: 'Stage', names: PROTEIN_STAGES.map(s => s.name), value: o.pStage ?? 0, onSet: v => set('pStage', v), getStep: () => envId === 'protein' ? env?.getState?.().pStage : null }),
      liveDL('protein', st => [['Stage', `${st.pStage + 1} of 4`], ['Amino acids joined', `${st.aminoAcidsJoined} of ${st.protein.length}`], st.complete ? ['Protein (amino acid order)', st.protein.join('–')] : null]));
    case 'proteinPlay': return h('div', { class: 'row' }, playButton(stop, { label: 'Play: build the chain' }), h('button', { class: 'btn small ghost', onclick: () => set('codon', 0) }, '↺ Restart reading'));
    /* garden */
    case 'parents': {
      const tr = o.trait ?? 'flower'; const g = GENOTYPES(tr); const T = TRAITS[tr];
      const ph = x => x.includes(T.dom) ? T.domPh : T.recPh;
      return h('div', {}, select({ label: 'Characteristic', value: tr, options: [['flower', 'Flower colour (P purple, p white)'], ['seed', 'Seed shape (R round, r wrinkled)'], ['height', 'Height (T tall, t short)']], onChange: x => { set('trait', x); } }),
        h('div', { class: 'row' }, select({ label: 'Parent 1', value: o.p1 ?? 'Pp', options: g.map(x => [x, x]), onChange: x => set('p1', x) }), select({ label: 'Parent 2', value: o.p2 ?? 'Pp', options: g.map(x => [x, x]), onChange: x => set('p2', x) })),
        liveDL('garden', st => [['Trait', st.traitName], ['Parents', `${st.p1} × ${st.p2}`], ['Punnett square', st.square.cells.map(r => r.join(' ')).join(' | ')], ['Expected genotypes', st.genotypeRatio], ['Expected phenotypes', st.phenotypeRatio]]),
        h('p', { class: 'hint' }, `Genotype = the alleles (e.g. ${g[1]}). Phenotype = the characteristic (e.g. ${ph(g[1])}).`));
    }
    case 'offspring': {
      const n = h('input', { type: 'number', min: 1, max: 1000, value: 64, id: 'off-n', style: { width: '6em' } });
      return h('div', {}, h('div', { class: 'row' }, h('label', { for: 'off-n' }, 'Number of offspring '), n,
        h('button', { class: 'btn small primary', onclick: () => { set('n', Math.max(1, Math.min(1000, +n.value || 1))); announce('New offspring generated'); } }, '🌱 Grow offspring'),
        h('button', { class: 'btn small ghost', onclick: () => set('generate', true) }, '🎲 Repeat with new chance')),
        h('div', { class: 'row' }, [4, 10, 100, 1000].map(x => h('button', { class: 'btn small ghost', onclick: () => { n.value = x; set('n', x); } }, `n = ${x}`))),
        liveDL('garden', st => { const T = TRAITS[st.trait]; return [['Offspring', `${st.n}${st.n > st.shown ? ` (first ${st.shown} shown in 3D)` : ''}`], ['Expected', st.phenotypeRatio], ['Observed', `${st.obsDom} ${T.domPh} : ${st.obsRec} ${T.recPh}`], ['Observed ratio', st.observedRatio ? `${st.observedRatio} : 1` : st.obsRec ? '—' : 'no recessive offspring'], ['Recessive phenotype', `${pct(st.obsRec, st.n)} observed`]]; }),
        h('p', { class: 'hint' }, t('simulated') + ' Small samples vary by chance; large samples come closer to the expected ratio.'));
    }
    /* clinic */
    case 'cf': return h('div', {}, select({ label: 'Genotype', value: o.cf ?? 'ff', options: [['FF', 'FF (two working alleles)'], ['Ff', 'Ff (carrier)'], ['ff', 'ff (cystic fibrosis)']], onChange: x => set('cf', x) }),
      liveDL('clinic', st => [['Phenotype', st.cfPhenotype], ['Carrier?', st.carrier ? 'yes — one working allele is enough; no symptoms' : 'no'], ['Channel protein', st.cf === 'ff' ? 'faulty: chloride does not move out, so mucus is thick and sticky' : 'working proteins in the membrane']]));
    case 'poly': return h('div', {}, checkbox({ label: 'Has the dominant allele D (polydactyly)', checked: o.poly !== false, onChange: v => set('poly', v) }),
      liveDL('clinic', st => [['Genotype (example)', st.poly ? 'Dd (one copy is enough)' : 'dd'], ['Phenotype', st.poly ? 'an extra finger' : 'five fingers']]));
    /* variation */
    case 'variationShow': return h('div', {}, select({ label: 'Histogram shows', value: o.show ?? 'seedsSun', options: [['seedsSun', 'Seedlings from many parents (sun)'], ['clonesSun', 'Cuttings of one plant (sun)'], ['clonesShade', 'Cuttings of one plant (shade)']], onChange: x => set('show', x) }),
      liveDL('variation', st => [['Group', { seedsSun: 'Seedlings, sun', clonesSun: 'Clones, sun', clonesShade: 'Clones, shade' }[st.show]], ['Mean height', fmt(st[st.show].mean, 1) + ' cm'], ['Range', `${fmt(st[st.show].min, 1)}–${fmt(st[st.show].max, 1)} cm`], ['Plants', st[st.show].n]]),
      h('p', { class: 'hint' }, t('simulated')));
    /* mutation */
    case 'mutate': return mutateControl(stop);
    /* breeding */
    case 'breed': {
      return h('div', {}, select({ label: 'Breeding for', value: o.scenario ?? 'wheat', options: Object.entries(BREEDING_SCENARIOS).map(([id, s]) => [id, s.label]), onChange: x => set('scenario', x) }),
        slider({ label: 'Parents chosen each generation', min: 2, max: 60, step: 1, value: 20, onInput: v => set('parents', v) }),
        checkbox({ label: 'Choose the best (selection on); off = choose at random', checked: true, onChange: v => set('select', v) }),
        h('div', { class: 'row' }, h('button', { class: 'btn small primary', onclick: () => set('breed', 1) }, '+1 generation'), h('button', { class: 'btn small', onclick: () => set('breed', 5) }, '+5 generations'), h('button', { class: 'btn small ghost', onclick: () => set('reset', true) }, '↺ Start again')),
        liveDL('breeding', st => { const l = st.latest; const first = st.history[0]; return [['Generation', l.gen], ['Mean', `${fmt(l.mean, 2)} ${st.unit} (started at ${fmt(first.mean, 2)})`], ['Reaching the target', `${fmt(l.reachTarget, 0)}%`], ['Genetic variation (diversity)', `${Math.round(100 * l.diversity / first.diversity)}% of the starting level`], ['Showing an inherited defect (two harmful recessive alleles)', `${fmt(l.affected, 1)}%`]]; }),
        h('button', { class: 'btn small ghost', onclick: () => openLab('breedingSim') }, '📈 Open the breeding simulator with graphs'),
        h('p', { class: 'hint' }, t('simulated')));
    }
    /* biotech and cloning */
    case 'geStep': return h('div', {}, stepper({ label: 'Step', names: GE_STEPS.map(s => geName(s, tierOf(app.pathway))), value: o.step ?? 0, onSet: v => { set('step', v); if (director) director.guide(); else { const vw = env?.views?.[GE_STEPS[v].id]; if (vw && engine) engine.flyTo(vw, settings.reducedMotion ? 0 : 1.2); } }, getStep: () => envId === 'biotech' ? env?.getState?.().step : null }));
    case 'acc': return h('div', {}, stepper({ label: 'Adult cell cloning', names: ACC_STEPS, value: o.acc ?? 0, onSet: v => set('acc', v), getStep: () => envId === 'cloning' ? env?.getState?.().acc : null }),
      h('p', { class: 'hint' }, 'The clone gets its nucleus (its genes) from the body cell donor — not from the egg donor or the host mother.'));
  }
  console.warn('No control for', k); return null;
}

/** Mutation lab control: choose a base, a change, apply; compare protein; reset. */
function mutateControl(stop) {
  let seq = clean(stop.options?.seq || MODEL_GENE);
  const tri = h('div', { class: 'seq-strip', role: 'group', 'aria-label': 'Gene: choose a base to mutate' });
  const out = h('div', { 'aria-live': 'polite' });
  let pos = 13;
  const posSel = h('select', { id: 'mut-pos' });
  const kind = select({ label: 'Change', value: 'sub', options: [['sub', 'Substitution (swap one base)'], ['ins', 'Insertion (add one base): modelling, HT'], ['del', 'Deletion (remove one base): modelling, HT']] });
  const baseSel = select({ label: 'New base', value: 'G', options: ['A', 'T', 'C', 'G'].map(b => [b, b]) });
  const drawSeq = () => {
    posSel.replaceChildren(...seq.split('').map((b, i) => h('option', { value: i, selected: i === pos ? true : null }, `Base ${i + 1} (${b}) in triplet ${Math.floor(i / 3) + 1}`)));
    tri.replaceChildren(...(seq.match(/.{1,3}/g) || []).map((c, j) => h('span', { class: 'trip' + (Math.floor(pos / 3) === j ? ' on' : '') }, c)));
    const cmp = compareMutation(MODEL_GENE, seq); const tr = translate(seq);
    out.replaceChildren(h('dl', { class: 'readout' }, ...[['Original protein', translate(MODEL_GENE).aa.map(aa3).join('–')], ['This protein', tr.aa.map(aa3).join('–') || '—'], ['Type of change', { none: 'no change', silent: 'no change to the protein (same amino acid)', missense: 'one amino acid changed', nonsense: 'early stop: shorter chain', frameshift: 'reading frame shifted: many amino acids changed', inframe: 'amino acid(s) added or removed' }[cmp.kind] || cmp.kind]].flatMap(([a, b]) => [h('dt', {}, a), h('dd', {}, b)])));
  };
  posSel.onchange = () => { pos = +posSel.value; drawSeq(); };
  const apply = () => {
    const k = kind.querySelector('select').value, b = baseSel.querySelector('select').value;
    try { seq = k === 'sub' ? substitute(seq, pos, b) : k === 'ins' ? insertBase(seq, pos, b) : deleteBase(seq, pos); } catch (e) { announce(e.message); return; }
    seq = seq.slice(0, 60); pos = Math.min(pos, seq.length - 1);
    app.setEnvOption('seq', seq); drawSeq(); const st = env?.getState?.(); if (st?.text) announce(st.text);
  };
  drawSeq();
  return h('div', {}, tri, h('label', { for: 'mut-pos' }, 'Base to change'), posSel, h('div', { class: 'row' }, kind, baseSel),
    h('div', { class: 'row' }, h('button', { class: 'btn small primary', onclick: apply }, '🧬 Apply mutation'), h('button', { class: 'btn small ghost', onclick: () => { seq = MODEL_GENE; pos = 13; app.setEnvOption('seq', seq); drawSeq(); } }, '↺ Original gene')),
    out, liveDL('mutation', st => [['Enzyme', st.text], ['Substrate fits?', st.fits ? 'yes' : 'no'], ['Activity (model)', Math.round(st.activity * 100) + '%']]),
    h('button', { class: 'btn small ghost', onclick: () => openLab('mutationLab') }, '🔬 Open the full mutation investigation'));
}

function openHotspot(stop, hs, fromMarker) {
  state.hotspots[hs.id] = Date.now(); app.saveProgressSoon();
  $$('#hs-list button').forEach(b => { const on = b.dataset.hs === hs.id; b.setAttribute('aria-expanded', on ? 'true' : 'false'); if (on) b.classList.add('seen'); });
  markerEls.forEach(m => { m.selected = m.id === hs.id; m.el.classList.toggle('on', m.selected); m.lbl?.classList.toggle('on', m.selected); if (m.selected) m.el.classList.add('seen'); });
  labels?.select(hs.id); applyMarkerCap();
  const ins = $('#inspector'); if (!ins) return;
  const parts = [h('h4', { tabindex: '-1' }, hs.title), h('p', { class: 'crumb' }, ...levelTag(hs.level, hs.sep), ...(hs.spec || []).map(s => h('span', { class: 'tag ghost' }, s))), h('p', {}, hs.body)];
  if (hs.check) parts.push(miniCheck(hs));
  const mis = (hs.misconceptions || []).map(id => MISCONCEPTIONS.find(m => m.id === id)).filter(Boolean);
  if (mis.length) parts.push(h('p', { class: 'hint' }, 'Misconception: ', mis.map(m => `“${m.wrong}” → ${m.right}`).join(' ')));
  const row = h('div', { class: 'row' });
  if (env?.anchors?.[hs.anchor]) row.append(h('button', { class: 'btn ghost small', onclick: () => focusAnchor(hs.anchor) }, 'Show in 3D'));
  if (hs.lab) row.append(h('button', { class: 'btn small', onclick: () => openLab(hs.lab) }, 'Open: ' + (resolveLab(hs.lab)?.title || hs.lab)));
  if (hs.action?.type === 'goto') row.append(h('button', { class: 'btn small primary', onclick: () => goto(hs.action.stop) }, 'Go: ' + stopById(hs.action.stop).title + ' →'));
  row.append(h('button', { class: 'btn ghost small', onclick: e => { app.addJournal({ type: 'specimen', title: hs.title, text: hs.body }); e.currentTarget.textContent = '✓ ' + t('added'); e.currentTarget.disabled = true; } }, t('addJournal')));
  parts.push(row);
  ins.replaceChildren(h('div', { class: 'inspector', role: 'region', 'aria-label': 'Specimen inspector: ' + hs.title }, ...parts));
  if (fromMarker) { ins.scrollIntoView({ block: 'nearest', behavior: settings.reducedMotion ? 'auto' : 'smooth' }); }
  ins.querySelector('h4').focus({ preventScroll: !fromMarker });
}
function miniCheck(hs) {
  const c = hs.check, name = 'hc-' + hs.id, fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
  const order = c.options.map((_, i) => i).sort((a, b) => ((a * 3 + hs.id.length) % c.options.length) - ((b * 3 + hs.id.length) % c.options.length));
  const fs = h('fieldset', {}, h('legend', {}, `Quick check (${c.ao}): ${c.question}`), order.map(i => h('div', { class: 'opt' }, h('input', { type: 'radio', name, id: name + i, value: i }), h('label', { for: name + i }, c.options[i]))));
  return h('div', {}, fs, h('button', { class: 'btn small', onclick: () => {
    const sel = fs.querySelector('input:checked'); if (!sel) { fb.textContent = 'Choose an answer.'; return; }
    const ok = +sel.value === c.answer; fb.dataset.mark = ok ? 'ok' : 'bad'; fb.textContent = (ok ? '✓ ' : '✗ ' + c.options[c.answer] + '. ') + c.explain;
    state.checks[hs.id] = ok; app.saveProgressSoon();
  } }, t('check')), fb);
}

/* ────────────────────────────── navigation */
async function goto(stopId, { fly = true } = {}) {
  const stop = stopById(stopId); if (!stop) return;
  stopReading();
  while (topDialog()) topDialog().close();
  current = stop.id; state.visited[stop.id] = Date.now();
  if (!session.mission) state.current = stop.id;
  app.saveProgress();
  if (stop.env !== envId) { $('#markers').replaceChildren(); markerEls = []; labels?.setHotspots([]); labels?.setScene(null); }
  overrides = new Set();
  renderPanel(stop.id); renderCpNav();
  const u = new URL(location.href); if (u.searchParams.get('stop') !== stop.id && !session.mission) { u.searchParams.set('stop', stop.id); history.replaceState(null, '', u); }
  $('#panel').scrollTop = 0; $('#stop-title').focus({ preventScroll: true });
  announce(`${stop.title}. ${CHECKPOINTS.find(c => c.id === stop.cp).title}.`);
  await showEnvironment(stop.env, stop);
  if (current !== stop.id) return;
  if (env) {
    applyStopOptions(stop); applyLabelContext();
    const view = env.views[stop.view] || env.views.overview;
    const pose = director ? director.enterStop(stop.view, view, stop) || view : view;
    if (fly) await engine.flyTo(pose, settings.reducedMotion ? 0 : 1.6); else engine.flyTo(pose, 0);
    buildMarkers(stop); applyLabelContext(); updateHud(stop.env, stop);
  }
}
function step(d) {
  const i = routeIndex(stopById(current));
  if (d > 0 && i >= route.length - 1) { openLab('journal'); return; }
  const target = i < 0 ? route[0] : route[Math.max(0, Math.min(route.length - 1, i + d))];
  if (target) goto(target.id);
}
function renderCpNav() {
  const nav = $('#cpnav'); const cur = stopById(current)?.cp;
  nav.replaceChildren(...CHECKPOINTS.map(c => {
    const first = route.find(s => s.cp === c.id) || STOPS.find(s => s.cp === c.id && levelVisible(s.level, app.pathway));
    return h('button', { class: (c.id === cur ? 'on ' : '') + (state.badges[c.id] ? 'badge' : ''), 'aria-current': c.id === cur ? 'true' : null, title: `Checkpoint ${c.n}: ${c.title}${state.badges[c.id] ? ' (badge earned)' : ''}`, 'aria-label': `Checkpoint ${c.n}: ${c.title}${state.badges[c.id] ? ', badge earned' : ''}`, onclick: () => first && goto(first.id) }, c.n);
  }));
}
function highlightSpec(ref) {
  $$('#cpnav button').forEach((b, i) => b.classList.toggle('lit', !!ref && STOPS.some(s => s.cp === CHECKPOINTS[i].id && ((s.spec || []).includes(ref) || (s.hotspots || []).some(x => (x.spec || []).includes(ref))))));
}
function routeMap() {
  let ref = '';
  const all = session.mission ? route : STOPS.filter(s => levelVisible(s.level, app.pathway));
  const firstUnvisited = route.find(s => !state.visited[s.id]);
  const list = h('ul', { class: 'route' });
  const draw = () => list.replaceChildren(...CHECKPOINTS.filter(c => all.some(s => s.cp === c.id)).map(c => h('li', { class: 'cp' }, h('h3', {}, `${c.icon} ${c.n}. ${c.title}`, state.badges[c.id] ? ' ★' : ''),
    h('ol', {}, all.filter(s => s.cp === c.id).map(s => {
      const inRoute = routeIndex(s) >= 0;
      const locked = app.mode === 'guided' && !session.mission && inRoute && !state.visited[s.id] && s !== firstUnvisited;
      const match = ref && ((s.spec || []).includes(ref) || (s.hotspots || []).some(x => (x.spec || []).includes(ref)));
      return h('li', {}, h('button', { class: [state.visited[s.id] ? 'visited' : '', s.id === current ? 'cur' : '', match ? 'match' : ''].join(' '), disabled: locked || (!inRoute && app.mode === 'guided'), 'aria-current': s.id === current ? 'step' : null, onclick: () => goto(s.id) },
        state.visited[s.id] ? '✓ ' : '', s.title, s.level !== 'core' ? h('span', { class: 'tag ' + s.level }, LEVELS[s.level].short) : null, !inRoute ? h('span', { class: 'tag ghost' }, 'extra') : null, match ? h('span', { class: 'sr-only' }, '(matches filter)') : null));
    })))));
  draw();
  const filt = select({ label: 'Highlight stops for specification point', value: '', options: [['', 'None'], ...[...new Set(STOPS.flatMap(s => s.spec || []))].sort().map(r => [r, r])], onChange: v => { ref = v; draw(); highlightSpec(v); } });
  dialog({ title: t('map'), wide: true, content: h('div', {}, h('p', {}, session.mission ? `Mission “${session.mission}”: ${route.length} stops.` : app.mode === 'guided' ? 'Guided mode: revisit any stop you have seen, or continue to the next one.' : 'Free explore: jump to any stop.', ' Route: ', h('strong', {}, `${route.length} stops`), session.mission ? '' : ` (${t('length_' + app.length)}, ${t('pathway_' + app.pathway)}).`),
    filt, list, h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: () => openLab('curriculum') }, t('curriculum')), h('button', { class: 'btn ghost', onclick: () => { stopReading(); showStart(true); } }, 'Change pathway / length / mode'))) });
}

/* ────────────────────────────── labs */
function openLab(id) {
  const lab = resolveLab(id); if (!lab) { console.warn('Unknown lab', id); return; }
  stopReading();
  let content;
  try { content = lab.render(app); } catch (e) { console.error(e); content = h('p', {}, 'This activity could not be opened.'); }
  const label = lab.level === 'higher' ? 'Higher Tier' : (lab.spec ? 'AQA ' + lab.spec.join(', ') : null);
  return dialog({ title: lab.title, content, wide: !!lab.wide, label, onClose: () => content.cleanup?.() });
}

/* ────────────────────────────── read aloud */
function say(text) {
  if (!('speechSynthesis' in window)) { announce('Speech is not available in this browser.'); return; }
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = settings.rate; speechSynthesis.speak(u);
}
function toggleRead(stop) {
  const b = $('#btn-read');
  if (speaking) { stopReading(); return; }
  if (!('speechSynthesis' in window)) { announce('Speech is not available in this browser.'); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(stop.title + '. ' + $('#stop-text').innerText); u.lang = 'en-GB'; u.rate = settings.rate;
  u.onend = u.onerror = () => { speaking = false; if (b) { b.setAttribute('aria-pressed', 'false'); b.textContent = '🔊 ' + t('readAloud'); } };
  speechSynthesis.speak(u); speaking = true; b.setAttribute('aria-pressed', 'true'); b.textContent = '⏹ ' + t('stopReading');
}
function stopReading() { if ('speechSynthesis' in window) speechSynthesis.cancel(); speaking = false; const b = $('#btn-read'); if (b) { b.setAttribute('aria-pressed', 'false'); b.textContent = '🔊 ' + t('readAloud'); } }

/* ────────────────────────────── pause */
function setPaused(p) {
  if (engine) engine.paused = p; app.paused = p;
  const b = $('#btn-pause'); b.setAttribute('aria-pressed', String(p)); b.querySelector('.tl').textContent = p ? t('play') : t('pause'); b.querySelector('[aria-hidden]').textContent = p ? '▶' : '⏸';
  announce(p ? 'Animation paused' : 'Animation playing');
}

/* ────────────────────────────── tools menu & shortcuts */
const TOOLS = [['simulator', '🧬 Genetics simulators'], ['practicals', '🧪 Investigations (6)'], ['exam', '📝 Exam practice'], ['maths', '➗ Maths skills'], ['glossary', '📖 Glossary'], ['misconceptions', '❓ Misconception checker'], ['curriculum', '🎯 Curriculum filter'], ['journal', '📓 Field journal & badges'], ['#shortcuts', '⌨️ Keyboard shortcuts'], ['#perf', '📊 Performance information']];
function toolsMenu() {
  const m = $('#tools-menu'), b = $('#btn-tools');
  m.replaceChildren(...TOOLS.map(([id, l]) => h('li', { role: 'none' }, h('button', { role: 'menuitem', onclick: () => { closeMenu(); id === '#shortcuts' ? shortcutsDialog() : id === '#perf' ? perfDialog() : openLab(id); } }, l))));
  const closeMenu = () => { m.hidden = true; b.setAttribute('aria-expanded', 'false'); };
  b.addEventListener('click', () => { const open = m.hidden; m.hidden = !open; b.setAttribute('aria-expanded', String(open)); if (open) m.querySelector('button').focus(); });
  m.addEventListener('keydown', e => {
    const items = $$('button', m); const i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    if (e.key === 'Escape') { closeMenu(); b.focus(); }
    if (e.key === 'Tab') closeMenu();
  });
  document.addEventListener('click', e => { if (!m.hidden && !m.contains(e.target) && !b.contains(e.target)) closeMenu(); });
}
const SHORTCUTS = [['N', 'Next stop'], ['P', 'Previous stop'], ['M', 'Route map'], ['L', 'Labels: key / all / off'], ['J', 'Field journal'], ['G', 'Glossary'], ['S', 'Genetics simulators'], ['R', 'Read aloud / stop'], ['H', 'Jump to points of interest'], ['K', 'Pause / play animation'], ['1–9', 'Go to checkpoint'], ['V', 'Focus the 3D view; then arrow keys rotate and + / − zoom'], ['Esc', 'Close a dialog or menu'], ['?', 'This list']];
function shortcutsDialog() { dialog({ title: t('shortcuts'), content: h('table', { class: 'data' }, h('tbody', {}, SHORTCUTS.map(([k, d]) => h('tr', {}, h('th', { scope: 'row' }, h('kbd', {}, k)), h('td', {}, d))))) }); }
export function rendererInfo(renderer) {
  try { const gl = renderer.getContext(); const ext = gl.getExtension('WEBGL_debug_renderer_info'); const name = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    return { name: String(name), software: /swiftshader|llvmpipe|software|softpipe|basic render/i.test(String(name)) }; } catch { return { name: 'unknown', software: false }; }
}
function perfDialog() {
  const s = engine ? engine.stats() : null; const ri = engine ? rendererInfo(engine.renderer) : null;
  dialog({ title: 'Performance information', content: h('div', {}, s ? h('table', { class: 'data' }, h('tbody', {}, Object.entries({ 'Frames per second': s.fps, 'Draw calls': s.drawCalls, 'Triangles': s.triangles.toLocaleString(), 'Geometries in memory': s.geometries, 'Textures in memory': s.textures, 'Graphics quality': quality, 'Graphics renderer': ri.name + (ri.software ? ' (software rendering)' : '') }).map(([k, v]) => h('tr', {}, h('th', { scope: 'row' }, k), h('td', {}, String(v)))))) : h('p', {}, '3D is not running.'),
    ri?.software ? h('p', { class: 'callout' }, 'This browser is drawing 3D graphics in software (no graphics card acceleration). Frame rates here are much lower than on a typical school laptop or tablet with hardware acceleration, so they are not a measure of real-device performance.') : null,
    h('p', { class: 'hint' }, 'If the frame rate is low, turn on low graphics mode in Settings (or add ?quality=low to the address).')) });
}
function onKey(e) {
  if (topDialog() || e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = document.activeElement?.tagName;
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
  if ($('#app').hidden) return;
  const k = e.key.toLowerCase();
  const view = document.activeElement === $('.view');
  if (view && engine && ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', '+', '=', '-', '_'].includes(k)) { e.preventDefault(); orbitKey(k); return; }
  const act = { n: () => step(1), p: () => step(-1), m: routeMap, l: () => $('#btn-labels').click(), j: () => openLab('journal'), g: () => openLab('glossary'), s: () => openLab('simulator'), r: () => current && toggleRead(stopById(current)), h: () => { const f = $('#hs-list button'); if (f) f.focus(); }, k: () => setPaused(!app.paused), v: () => $('.view').focus(), '?': shortcutsDialog }[k];
  if (act) { e.preventDefault(); act(); return; }
  if (/^[1-9]$/.test(k)) { const c = CHECKPOINTS[+k - 1]; const s = route.find(x => x.cp === c.id) || STOPS.find(x => x.cp === c.id); if (s && (app.mode === 'free' || session.mission || state.visited[s.id])) goto(s.id); else announce('Guided mode: that checkpoint is ahead on your route.'); }
}
function orbitKey(k) {
  director?.manual();
  const c = engine.controls, cam = engine.camera; const off = cam.position.clone().sub(c.target);
  const sph = new THREE.Spherical().setFromVector3(off);
  if (k === 'arrowleft') sph.theta -= 0.12; if (k === 'arrowright') sph.theta += 0.12;
  if (k === 'arrowup') sph.phi = Math.max(0.1, sph.phi - 0.1); if (k === 'arrowdown') sph.phi = Math.min(Math.PI - 0.1, sph.phi + 0.1);
  if (k === '+' || k === '=') sph.radius = Math.max(c.minDistance, sph.radius * 0.88); if (k === '-' || k === '_') sph.radius = Math.min(c.maxDistance, sph.radius * 1.14);
  cam.position.copy(c.target).add(new THREE.Vector3().setFromSpherical(sph)); c.update();
}

/* ────────────────────────────── start screen & intro */
function choiceGroup(fs, name, values, cur) {
  fs.querySelectorAll('div').forEach(n => n.remove());
  values.forEach(v => fs.append(h('div', {}, h('input', { type: 'radio', name, id: name + '-' + v, value: v, checked: v === cur }), h('label', { for: name + '-' + v }, h('strong', {}, t(name + '_' + v)), h('span', {}, t(name + '_' + v + '_d'))))));
}
function showStart() {
  while (topDialog()) topDialog().close();
  $('#start').hidden = false; $('#app').hidden = true;
  choiceGroup($('#f-pathway'), 'pathway', PATHWAYS, app.pathway);
  choiceGroup($('#f-length'), 'length', LENGTHS, app.length);
  choiceGroup($('#f-mode'), 'mode', MODES, app.mode);
  const resumable = state.started && state.current;
  $('#btn-resume').hidden = !resumable; $('#btn-reset').hidden = !state.started;
  if (resumable) $('#btn-resume').textContent = `${t('resume')}: ${stopById(state.current)?.title || ''}`;
  $('#start-title').focus?.();
}
function readStartForm() {
  const f = new FormData($('#start-form'));
  state.pathway = f.get('pathway') || 'higher'; state.length = f.get('length') || 'core'; state.mode = f.get('mode') || 'guided';
  session.pathway = session.length = session.mode = null; session.mission = null;
}
async function enterApp(firstStop, { intro = false, lab = null } = {}) {
  $('#start').hidden = true; $('#app').hidden = false;
  if (hasGL && !engine) {
    engine = new Engine($('#gl'), { quality, reducedMotion: !!settings.reducedMotion });
    labels = new LabelManager($('#labels'), { getHudRects }); applyLabelContext(); window.__labels = labels;
    let lastScale = null, lastEnv = null;
    const onCam = st => { // an explicit scale change when the camera moves between stations drawn at different magnifications
      const sc = st.key && env?.camera?.scaleOf?.(st.key);
      if (lastEnv === envId && sc && lastScale && sc !== lastScale && director.mode === 'follow') playTransition(lastScale, sc);
      if (sc) lastScale = sc; lastEnv = envId; syncCamTools(st);
    };
    director = new CameraDirector(engine, { getInsets: hudInsets, onChange: onCam, announce,
      onFrame: info => { camFrame = info; applyLabelContext(); } });
    director.autoFollow = settings.autoFollow !== false; director.mode = director.autoFollow ? 'follow' : 'inspect';
    window.__director = director; initCamTools();
    // test/audit helper: how the current framing sits in the usable view
    window.measure = () => {
      const d = director, e = engine, info = d.info; const el = e.container; const W = el.clientWidth, H = el.clientHeight; const ins = hudInsets(W, H);
      const res = { mode: d.mode, key: d.key, labels: labels?.report?.().length ?? 0, view: [W, H] };
      if (!info?.box) return res;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const b = info.box;
      for (let k = 0; k < 8; k++) { const v = new THREE.Vector3(k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z); const q = e.project(v); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
      const uw = W - ins.left - ins.right, uh = H - ins.top - ins.bottom;
      res.fw = Math.round(100 * (x1 - x0) / uw); res.fh = Math.round(100 * (y1 - y0) / uh); res.fill = Math.max(res.fw, res.fh);
      res.clipped = x0 < -2 || y0 < -2 || x1 > W + 2 || y1 > H + 2; res.rect = [x0, y0, x1, y1].map(Math.round); res.usable = [ins.left, ins.top, W - ins.right, H - ins.bottom].map(Math.round);
      // the same specimen seen from the stop's original hand-placed view (before the camera direction update)
      const stop = stopById(current); const v = env?.views?.[stop?.view];
      if (v) {
        const cam = e.camera, sp = cam.position.clone(), st = e.controls.target.clone(), sf = cam.fov;
        cam.position.set(...v.pos); cam.fov = v.fov || 50; cam.updateProjectionMatrix(); cam.lookAt(new THREE.Vector3(...v.target)); cam.updateMatrixWorld(true);
        let a0 = 1e9, b0 = 1e9, a1 = -1e9, b1 = -1e9, behind = false;
        for (let k = 0; k < 8; k++) { const q = new THREE.Vector3(k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z).project(cam); if (q.z > 1) behind = true; const px = (q.x * 0.5 + 0.5) * W, py = (-q.y * 0.5 + 0.5) * H; a0 = Math.min(a0, px); a1 = Math.max(a1, px); b0 = Math.min(b0, py); b1 = Math.max(b1, py); }
        cam.position.copy(sp); cam.fov = sf; cam.updateProjectionMatrix(); cam.lookAt(st); cam.updateMatrixWorld(true);
        const cxs = Math.max(0, Math.min(a1, W) - Math.max(a0, 0)), cys = Math.max(0, Math.min(b1, H) - Math.max(b0, 0));
        res.before = { fw: Math.round(100 * (a1 - a0) / uw), fh: Math.round(100 * (b1 - b0) / uh), clipped: behind || a0 < -2 || b0 < -2 || a1 > W + 2 || b1 > H + 2,
          underHud: Math.round(100 * Math.max(0, Math.min(a1, W) - Math.max(a0, W - ins.right)) * cys / Math.max(1, (a1 - a0) * (b1 - b0))),
          offCentre: Math.round(100 * Math.hypot((a0 + a1) / 2 - (ins.left + uw / 2), (b0 + b1) / 2 - (ins.top + uh / 2)) / uw), visibleShare: Math.round(100 * cxs * cys / Math.max(1, (a1 - a0) * (b1 - b0))) };
        res.before.fill = Math.max(res.before.fw, res.before.fh);
      }
      return res;
    };
    engine.onFrame(dt => { updateMarkers(); if (current && env) updateScaleBarThrottled(); });
    $('.view').setAttribute('tabindex', '0'); $('.view').setAttribute('aria-describedby', 'env-title view-alt');
    window.__engine = engine;
  } else if (!hasGL && !app._simTimer) {
    const nogl = $('#nogl'); nogl.hidden = false; nogl.replaceChildren(h('div', {}, h('h2', {}, '3D view unavailable'), h('p', {}, t('noWebGL'))));
    app._simTimer = true;
  }
  legend(); buildRoute(); renderCpNav();
  if (intro && hasGL && !params.has('skipIntro')) await cinematic();
  await goto(firstStop, { fly: !intro });
  if (lab) openLab(lab);
  window.__ready = true;
}
let sbT = 0; function updateScaleBarThrottled() { if (++sbT % 15 === 0) updateHud(envId, stopById(current)); }
async function cinematic() {
  const cin = $('#cinematic'); cin.hidden = false;
  const cap = cin.querySelector('.cap');
  let skipped = false; const skipBtn = $('#skip-intro');
  const skip = () => { skipped = true; }; skipBtn.onclick = skip; skipBtn.focus();
  const keySkip = e => { if (e.key === 'Escape' || e.key === 'Enter') skip(); }; document.addEventListener('keydown', keySkip);
  await showEnvironment('genome', stopById('c1-arrival'));
  if (!env) { cin.hidden = true; document.removeEventListener('keydown', keySkip); return; }
  engine.flyTo(env.views.overview, 0);
  const lines = [
    'Almost every cell in your body carries the same instructions: two sets of about 3 billion DNA base pairs each, packed into a nucleus far smaller than a full stop.',
    'Inside the nucleus, the DNA is divided into 46 chromosomes. Half came from your mother, half from your father.',
    'Each chromosome is one long DNA molecule carrying hundreds or thousands of genes: codes for making proteins.',
    'Your expedition: from chromosomes to characteristics. Discover how life stores, inherits and expresses genetic information. Begin.'];
  const wait = ms => new Promise(r => { const t0 = performance.now(); const tick = () => (skipped || performance.now() - t0 > ms) ? r() : requestAnimationFrame(tick); tick(); });
  const fly = (v, d) => engine.flyTo(env.views[v] || env.views.overview, settings.reducedMotion ? 0 : d);
  for (let i = 0; i < lines.length && !skipped; i++) {
    cap.textContent = lines[i];
    if (i === 0) fly('cell', 4);
    if (i === 1) fly('karyotype', 4);
    if (i === 2) fly('packaging', 4);
    if (i === 3) fly('overview', 3);
    await wait(settings.reducedMotion ? 2600 : 4400);
  }
  document.removeEventListener('keydown', keySkip);
  cin.hidden = true;
}
/** Key: an environment may supply its own entries ({label, color}) and note; otherwise the series-wide key is shown.
 *  Swatches always sit beside a text label, so the key never relies on colour alone. */
function legend(e = null) {
  const hex = c => '#' + c.toString(16).padStart(6, '0');
  const items = e?.legend || PARTICLE_KEY;
  const l = $('#legend'); l.querySelector('ul').replaceChildren(...items.map(p => h('li', {},
    p.gradient ? h('span', { class: 'sw grad', style: { background: `linear-gradient(90deg, ${p.gradient.map(hex).join(', ')})` } })
      : h('span', { class: 'sw', style: { background: hex(p.color) } }), p.label)));
  l.querySelector('.hint').textContent = e?.legendNote || t('legendNote');
}

/* ────────────────────────────── boot */
function wire() {
  $('#btn-map').addEventListener('click', routeMap);
  $('#btn-scale').addEventListener('click', toggleScaleMenu);
  $('#ladder').addEventListener('keydown', e => { if (e.key === 'Escape') { closeScaleMenu(); $('#btn-scale').focus(); } });
  document.addEventListener('pointerdown', e => { if (!e.target.closest?.('.scale-menu')) closeScaleMenu(); });
  $('#btn-labels').addEventListener('click', () => { settings.labelMode = LABEL_MODES[(LABEL_MODES.indexOf(settings.labelMode) + 1) % LABEL_MODES.length]; applySettings(); announce({ key: 'Key labels: the main labels for this stop', all: 'All labels shown', off: 'Labels hidden' }[settings.labelMode]); });
  $('#btn-journal').addEventListener('click', () => openLab('journal'));
  $('#btn-settings').addEventListener('click', settingsDialog);
  $('#btn-pause').addEventListener('click', () => setPaused(!app.paused));
  $('#start-settings').addEventListener('click', e => { e.preventDefault(); settingsDialog(); });
  toolsMenu();
  document.addEventListener('keydown', onKey);
  $('#start-form').addEventListener('submit', e => { e.preventDefault(); readStartForm(); state.started = true; state.current = null; app.saveProgress(); buildRoute(); enterApp(route[0].id, { intro: true }); });
  $('#btn-resume').addEventListener('click', () => { readStartForm(); buildRoute(); enterApp(state.current); });
  $('#btn-reset').addEventListener('click', () => { if (confirm(t('resetConfirm'))) { clearAll(); location.href = location.pathname; } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopReading(); });
}
/** The six investigations: URL name → activity id and the stop it opens on (used by ?investigation= and ?practical=). */
export const INVESTIGATIONS = { dna: ['invDna', 'c2-pairing'], chromosomes: ['invChromosomes', 'c3-assortment'], crosses: ['invCrosses', 'c6-punnett'], samplesize: ['invSample', 'c6-probability'], mutation: ['invMutation', 'c8-lab'], breeding: ['invBreeding', 'c9-breeding'] };
const PRACTICAL_HOME = Object.fromEntries(Object.values(INVESTIGATIONS));
function boot() {
  wire();
  buildRoute();
  const inv = INVESTIGATIONS[(params.get('investigation') || '').toLowerCase()];
  const practical = inv ? inv[0] : params.get('practical'); const labParam = params.get('lab'); const stopParam = params.get('stop');
  if (session.mission) { enterApp(stopParam && route.some(s => s.id === stopParam) ? stopParam : route[0].id, { lab: labParam }); return; }
  if (practical && resolveLab(practical)) { enterApp(stopParam && stopById(stopParam) ? stopParam : PRACTICAL_HOME[practical] || route[0].id, { lab: practical }); return; }
  if (stopParam && stopById(stopParam)) { if (!state.started) { state.started = true; app.saveProgress(); } enterApp(stopParam, { lab: labParam }); return; }
  if (labParam && resolveLab(labParam)) { enterApp(state.current || route[0].id, { lab: labParam }); return; }
  if (params.has('skipIntro') && state.started && state.current) { enterApp(state.current); return; }
  showStart();
  window.__ready = true;
}
boot();
