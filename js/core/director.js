/**
 * Camera director: guided cinematic framing, specimen inspection and free exploration, built ON the Engine's camera,
 * OrbitControls and flyTo tween (it is not a second camera system: it only decides which pose to fly to, and when).
 *
 * Modes
 *  - 'follow'  (default, "Auto follow"): each environment publishes a camera timeline (env.camera.current) keyed to its
 *              animation state (stage, step, codon…). When the key changes the director flies to a framing computed from
 *              the VISIBLE BOUNDS of that key's specimen. Keys marked `track` are re-framed smoothly as the specimen moves.
 *              Any manual camera input (drag, wheel, pinch, arrow keys) suspends follow → 'inspect'.
 *  - 'inspect' ("Inspect"): orbit / zoom / pan around the specimen centre. Distance and pan are bounded by the
 *              specimen, the camera is kept out of the specimen's box (no flying through solid structures) and a click
 *              on a named structure makes it the centre of rotation.
 *  - 'free'    ("Explore"): only for environments designed for spatial movement (env.camera.roam). WASD / arrows move,
 *              drag looks around, on-screen buttons for touch; movement is bounded and "Return to start" always works.
 *
 * Environment contract (all optional; an environment without env.camera keeps its static views, fitted to the aspect):
 *  env.camera = {
 *    views:   { viewName: key },                 // a stop's view → the specimen key framed when the stop opens
 *    current(viewName) → key | null,             // timeline: the key for the current animation event (read every frame)
 *    target(key) → spec,                         // spec: { objs: () => Object3D[] } | { box: () => Box3 } (+ dir, fill, track, solid, label)
 *    specimen: key | (viewName) → key,           // "Full specimen"
 *    presets: [{ id, label, target, tier?, options?, dir? }],   // inspection presets (e.g. DNA: backbone, base pairs…)
 *    stations: [{ label, view }],                // accessible alternative to spatial movement
 *    roam: { bounds: [x0, z0, x1, z1], y, start: viewName }
 *  }
 * Framing is solved from the visible bounds: hidden objects, sprites (labels), backdrops and objects flagged
 * userData.noFrame are excluded; the usable viewport excludes HUD bands and the camera toolbar.
 */
import * as THREE from '../vendor/three/three.module.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const REF_ASPECT = 1.45; // the static views were composed for a view about this wide (1366 × 768 with the side panel)

export class CameraDirector {
  constructor(engine, { getInsets = () => ({ top: 0, right: 0, bottom: 0, left: 0 }), onChange = () => {}, onFrame = () => {}, announce = () => {} } = {}) {
    this.engine = engine; this.getInsets = getInsets; this.onChange = onChange; this.onFrameCb = onFrame; this.announce = announce;
    this.mode = 'follow'; this.autoFollow = true;
    this.env = null; this.viewName = null; this.staticView = null; this.key = null; this.info = null;
    this.goal = null; this.trackT = 0; this.selected = null; this.keys = new Set(); this.presetId = null;
    this.tmpBox = new THREE.Box3(); this.tmpSph = new THREE.Sphere();
    const dom = engine.renderer.domElement;
    let down = null;
    dom.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, moved: false }; });
    dom.addEventListener('pointermove', e => { if (down && !down.moved && e.buttons && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 4) { down.moved = true; this.manual(); } });
    dom.addEventListener('pointerup', e => { if (down && !down.moved) this.pick(e); down = null; });
    dom.addEventListener('wheel', () => this.manual(), { passive: true });
    this.ray = new THREE.Raycaster();
    window.addEventListener('keydown', e => this._key(e, true), { capture: true }); window.addEventListener('keyup', e => this._key(e, false), { capture: true });
    window.addEventListener('blur', () => this.keys.clear());
    engine.onFrame((dt, raw) => this.tick(raw));
  }

  get reduced() { return !!this.engine.reducedMotion; }
  get cam() { return this.env?.camera || null; }
  hasRoam() { return !!this.cam?.roam; }
  presets() { return this.cam?.presets || []; }
  stations() { return this.cam?.stations || []; }

  setEnv(env) {
    this.env = env; this.active = false; this.key = null; this.goal = null; this.selected = null; this.presetId = null; this.info = null;
    if (this.mode === 'free' && !this.hasRoam()) this.mode = this.autoFollow ? 'follow' : 'inspect';
    this._limits(); this.onChange(this.state());
  }

  /** A stop opens: returns the pose to fly to. Returns to guided behaviour unless the pupil switched auto follow off. */
  enterStop(viewName, staticView, stop = null) {
    this.stop = stop;
    this.active = true; this.viewName = viewName; this.staticView = staticView; this.selected = null; this.presetId = null; this.goal = null;
    this.mode = this.autoFollow ? 'follow' : 'inspect';
    this._limits();
    const key = this.timelineKey();
    this.key = key;
    const pose = (key && this.poseFor(key)) || this.fitStatic(staticView);
    if (!key) { this.info = null; this.onFrameCb(null); }
    this.onChange(this.state());
    return pose;
  }

  timelineKey() {
    const c = this.cam; if (!c) return null;
    return c.current?.(this.viewName, this.stop) ?? c.views?.[this.viewName] ?? null;
  }

  state() {
    return { mode: this.mode, autoFollow: this.autoFollow, key: this.key, roam: this.hasRoam(), presets: this.presets(), stations: this.stations(), selected: this.selected?.name || null, preset: this.presetId };
  }

  /* ───────────────────────────── framing */
  /** Visible world bounds of a spec. Returns { box, spheres } or null. */
  bounds(spec) {
    if (!spec) return null;
    if (spec.box) { const b = spec.box(); return b && !b.isEmpty() ? { box: b.clone(), spheres: null } : null; }
    const objs = [].concat(spec.objs ? spec.objs() : spec).filter(Boolean);
    const box = new THREE.Box3(); const spheres = [];
    const root = this.env?.group; root?.updateMatrixWorld(true);
    const visibleChain = o => { for (let p = o; p; p = p.parent) { if (!p.visible) return false; if (p === root) break; } return true; };
    for (const top of objs) {
      if (top.isBox3) { box.union(top); continue; }
      if (!visibleChain(top)) continue;
      top.traverseVisible(o => {
        if (o.isSprite || o.userData.noFrame || !(o.isMesh || o.isLine || o.isPoints)) return;
        const g = o.geometry; if (!g) return;
        if (o.isInstancedMesh) { o.computeBoundingBox(); if (!o.boundingBox || o.boundingBox.isEmpty()) return; this.tmpBox.copy(o.boundingBox); o.computeBoundingSphere(); this.tmpSph.copy(o.boundingSphere); }
        else { if (!g.boundingBox) g.computeBoundingBox(); if (!g.boundingSphere) g.computeBoundingSphere(); this.tmpBox.copy(g.boundingBox); this.tmpSph.copy(g.boundingSphere); }
        if (this.tmpBox.isEmpty()) return;
        this.tmpBox.applyMatrix4(o.matrixWorld); this.tmpSph.applyMatrix4(o.matrixWorld);
        box.union(this.tmpBox); spheres.push(this.tmpSph.clone());
      });
    }
    return box.isEmpty() ? null : { box, spheres };
  }

  /** Usable part of the view (fractions and NDC centre), excluding HUD bands and the camera toolbar. */
  usable() {
    const el = this.engine.container; const W = el.clientWidth || 1, H = el.clientHeight || 1;
    const i = this.getInsets(W, H) || {}; const l = i.left || 0, r = i.right || 0, t = i.top || 0, b = i.bottom || 0;
    const uw = Math.max(0.35, (W - l - r) / W), uh = Math.max(0.35, (H - t - b) / H);
    const nx = ((l + (W - l - r) / 2) / W) * 2 - 1, ny = -(((t + (H - t - b) / 2) / H) * 2 - 1);
    return { uw, uh, nx, ny, W, H };
  }

  /**
   * Solve a camera pose that frames spec from direction dir (target → camera). The specimen fills `fill` (≈ 0.7) of the
   * usable viewport in its limiting dimension; the target is offset so the specimen sits in the usable rectangle.
   */
  solve(spec, { dir = null, fov = null, fill = null, centred = false } = {}) {
    const bd = this.bounds(spec); if (!bd) return null;
    const cam = this.engine.camera;
    fov = fov ?? spec.fov ?? this.staticView?.fov ?? cam.fov; fill = fill ?? spec.fill ?? 0.72;
    const d = V(...(spec.dir || dir || this._dirFromStatic() || [0, 0.15, 1])).normalize();
    let up = UP; if (Math.abs(d.dot(UP)) > 0.985) up = V(0, 0, -1);
    const right = V().crossVectors(up, d).normalize(); const u2 = V().crossVectors(d, right).normalize();
    const U = this.usable(); const tanY = Math.tan(fov * Math.PI / 360), tanX = tanY * cam.aspect;
    const tx = tanX * U.uw * fill, ty = tanY * U.uh * fill;
    const c = bd.box.getCenter(V()); const r = V();
    let Dbox = 0, rx = 0, ry = 0, zmax = 0;
    for (let k = 0; k < 8; k++) {
      r.set(k & 1 ? bd.box.max.x : bd.box.min.x, k & 2 ? bd.box.max.y : bd.box.min.y, k & 4 ? bd.box.max.z : bd.box.min.z).sub(c);
      const x = Math.abs(r.dot(right)), y = Math.abs(r.dot(u2)), z = r.dot(d);
      Dbox = Math.max(Dbox, z + Math.max(x / tx, y / ty)); rx = Math.max(rx, x); ry = Math.max(ry, y); zmax = Math.max(zmax, z);
    }
    let D = Dbox;
    if (bd.spheres?.length) { // tighter for round parts: exact fit of each bounding sphere to the frustum planes
      const kx = Math.sqrt(1 + tx * tx) / tx, ky = Math.sqrt(1 + ty * ty) / ty; let Ds = 0;
      for (const s of bd.spheres) { r.copy(s.center).sub(c); Ds = Math.max(Ds, r.dot(d) + Math.max(Math.abs(r.dot(right)) / tx + s.radius * kx, Math.abs(r.dot(u2)) / ty + s.radius * ky)); }
      D = Math.min(D, Ds);
    }
    const size = bd.box.getSize(V());
    D = Math.max(D, zmax + Math.max(0.3, cam.near * 4), this.env?.minDistance ?? 0.2);
    if (this.env?.maxDistance) D = Math.min(D, this.env.maxDistance * 0.98);
    const target = c.clone();
    if (!centred) target.addScaledVector(right, -U.nx * D * tanX).addScaledVector(u2, -U.ny * D * tanY);
    const pos = target.clone().addScaledVector(d, D);
    return { pos: pos.toArray(), target: target.toArray(), fov, center: c, box: bd.box, size, rx, ry, D, solid: spec.solid !== false };
  }

  _dirFromStatic() { const v = this.staticView; if (!v) return null; const d = v.pos.map((p, i) => p - v.target[i]); return Math.hypot(...d) > 1e-6 ? d : null; }

  /** Static (hand-composed) view, fitted to the current aspect: narrower views move back so nothing is cut off at the sides. */
  fitStatic(view) {
    if (!view) return null;
    const a = this.engine.camera.aspect * this.usable().uw;
    if (a >= REF_ASPECT * 0.98) return view;
    const tY = Math.tan((view.fov || 50) * Math.PI / 360);
    const k = Math.min(1.9, (REF_ASPECT * tY) / (a * tY)); // keep the composed horizontal coverage
    let pos = view.pos.map((p, i) => view.target[i] + (p - view.target[i]) * k);
    const dist = Math.hypot(...pos.map((p, i) => p - view.target[i]));
    if (this.env?.maxDistance && dist > this.env.maxDistance * 0.98) { const s = this.env.maxDistance * 0.98 / dist; pos = pos.map((p, i) => view.target[i] + (p - view.target[i]) * s); }
    return { ...view, pos };
  }

  poseFor(key, opts = {}) {
    const spec = this.cam?.target?.(key); if (!spec) return null;
    const pose = this.solve(spec, opts); if (!pose) return null;
    this.info = { key, ...pose, label: spec.label };
    this.onFrameCb(this.info);
    return pose;
  }

  /* ───────────────────────────── actions (toolbar) */
  fly(pose, dur = 1.4) { if (!pose) return Promise.resolve(); return this.engine.flyTo(pose, this.reduced ? 0 : dur); }

  setAutoFollow(on) {
    this.autoFollow = !!on;
    if (on) { this.mode = 'follow'; this.selected = null; this.presetId = null; this._limits(); this.key = this.timelineKey(); const p = this.key ? this.poseFor(this.key) : this.fitStatic(this.staticView); this.fly(p, 1.2); this.announce('Auto follow on: the camera follows the biology.'); }
    else if (this.mode === 'follow') { this.mode = 'inspect'; this._limits(); this.announce('Auto follow off: the camera stays where you put it.'); }
    this.onChange(this.state());
  }
  /** Manual camera input: never fight the pupil. Cancels any camera move and suspends auto follow. */
  manual() {
    if (this.mode === 'free') return;
    this.engine.cancelTween?.(); this.goal = null;
    if (this.mode === 'follow') { this.mode = 'inspect'; this._limits(true); this.announce('Auto follow paused while you move the camera. Choose Auto follow to resume.'); this.onChange(this.state()); }
  }
  inspect() {
    this.engine.cancelTween?.(); this.goal = null;
    this.mode = 'inspect'; this.selected = null;
    const key = this.key || this._specimenKey();
    const p = key ? this.poseFor(key, { centred: true }) : null;
    this._limits(); if (p) this.fly(p, 1.0);
    this.announce('Inspect: drag to turn the specimen, scroll or pinch to zoom, right-drag to pan. Click a structure to centre on it.');
    this.onChange(this.state());
  }
  overview() {
    const v = this.env?.views?.overview; if (!v) return;
    this.mode = 'inspect'; this.selected = null; this.info = null; this.onFrameCb(null); this._limits();
    this.fly(this.fitStatic(v), 1.4); this.announce('Overview of the whole environment. Choose Auto follow to return to the guided view.'); this.onChange(this.state());
  }
  focusCurrent() {
    const key = this.selected?.key || this.key || this._specimenKey();
    const spec = this.selected ? { objs: () => [this.selected.obj] } : null;
    const p = spec ? this.solve(spec, { centred: this.mode !== 'follow' }) : key ? this.poseFor(key, { centred: this.mode !== 'follow' }) : this.fitStatic(this.staticView);
    if (spec && p) { this.info = { key: 'selected', ...p }; this.onFrameCb(this.info); }
    this._limits(); this.fly(p, 1.0); this.announce('Focused on ' + (this.selected?.name || this.info?.label || 'the current structure') + '.');
  }
  reset() {
    this.selected = null; this.presetId = null; this.key = this.timelineKey();
    const p = (this.key && this.poseFor(this.key)) || this.fitStatic(this.staticView);
    if (!this.key) { this.info = null; this.onFrameCb(null); }
    this._limits(); this.fly(p, 1.0); this.announce('View reset.'); this.onChange(this.state());
  }
  fullSpecimen() {
    const key = this._specimenKey();
    const p = key ? this.poseFor(key, { centred: this.mode !== 'follow', fill: 0.78 }) : this.fitStatic(this.staticView);
    if (this.mode === 'follow') { this.mode = 'inspect'; }
    this.selected = null; this._limits(); this.fly(p, 1.2); this.announce('Full specimen view.'); this.onChange(this.state());
  }
  preset(id) {
    const pr = this.presets().find(p => p.id === id); if (!pr) return;
    this.presetId = id; this.mode = 'inspect'; this.selected = null;
    if (pr.options) for (const [k, v] of Object.entries(pr.options)) this.env?.setOption?.(k, v);
    // options may change what is visible: frame on the next frame
    requestAnimationFrame(() => { const p = this.poseFor(pr.target, { dir: pr.dir, centred: true, fill: pr.fill }); this._limits(); this.fly(p, 1.2); });
    this.announce('View: ' + pr.label + '.'); this.onChange(this.state());
  }
  station(i) {
    const s = this.stations()[i]; if (!s) return;
    const v = this.env?.views?.[s.view]; if (!v) return;
    if (this.mode === 'follow') this.mode = 'inspect';
    if (this.mode === 'free') { this.fly(this._roamPose(v), 1.4); } else this.fly(this.fitStatic(v), 1.4);
    this.announce('Point of interest: ' + s.label + '.'); this.onChange(this.state());
  }
  /** Fly to a pose chosen by the pupil (e.g. "Show in 3D" on a point of interest): auto follow is suspended so it stays. */
  takeOver(pose, dur = 1.2) {
    if (this.mode === 'follow') this.mode = 'inspect';
    this.selected = null; this._limits(true); this.fly(pose, dur); this.onChange(this.state());
  }
  /** A guided control changed the animation (stepper, play): in follow mode the timeline flies; otherwise frame it once. */
  guide() {
    if (this.mode === 'follow' || this.mode === 'free') return;
    requestAnimationFrame(() => { const key = this.timelineKey(); this.key = key; const p = key ? this.poseFor(key, { centred: true }) : null; if (p) { this._limits(); this.fly(p, 1.2); } });
  }
  _specimenKey() { const s = this.cam?.specimen; return typeof s === 'function' ? s(this.viewName) : s || null; }

  /* ───────────────────────────── selection (inspect) */
  pick(e) {
    if (this.mode === 'free' || !this.env) return;
    const el = this.engine.renderer.domElement.getBoundingClientRect();
    const m = new THREE.Vector2(((e.clientX - el.left) / el.width) * 2 - 1, -((e.clientY - el.top) / el.height) * 2 + 1);
    this.ray.setFromCamera(m, this.engine.camera);
    const hits = this.ray.intersectObject(this.env.group, true).filter(h => !h.object.isSprite && h.object.material?.side !== THREE.BackSide);
    for (const h of hits) {
      let o = h.object; let vis = true; for (let p = o; p; p = p.parent) if (!p.visible) vis = false; if (!vis) continue;
      while (o && !o.userData.pick && o !== this.env.group) o = o.parent;
      if (!o || !o.userData.pick) continue;
      this.select(o, o.userData.pick); return;
    }
  }
  select(obj, name) {
    this.engine.cancelTween?.(); this.goal = null; this.mode = 'inspect';
    this.selected = { obj, name: String(name).split(':')[0] };
    const p = this.solve({ objs: () => [obj] }, { centred: true, fill: 0.55 });
    if (p) { // centre of rotation moves to the structure; distance kept unless far too far or too close
      const cur = this.engine.camera.position.distanceTo(this.engine.controls.target);
      const D = Math.min(Math.max(cur, p.D * 0.8), p.D * 1.6);
      const dir = this.engine.camera.position.clone().sub(this.engine.controls.target).normalize();
      const tgt = V(...p.target);
      this.info = { key: 'selected', ...p, label: this.selected.name }; this.onFrameCb(this.info); this._limits();
      this.fly({ pos: tgt.clone().addScaledVector(dir, D).toArray(), target: p.target, fov: this.engine.camera.fov }, 0.9);
    }
    this.announce('Selected: ' + this.selected.name + '. The camera now turns around it.');
    this.onChange(this.state());
  }

  /* ───────────────────────────── free exploration */
  setFree(on) {
    if (on && !this.hasRoam()) return;
    if (on) { this.mode = 'free'; this.selected = null; this._limits(); const R = this.cam.roam; const v = this.env.views[R.start] || this.env.views.overview; this.fly(this._roamPose(v), 1.2); this.announce('Explore: W A S D or the arrow keys move, drag to look around. Use Return to start at any time.'); }
    else { this.mode = this.autoFollow ? 'follow' : 'inspect'; this._limits(); this.reset(); }
    this.onChange(this.state());
  }
  returnToStart() { if (!this.hasRoam()) return; const R = this.cam.roam; this.fly(this._roamPose(this.env.views[R.start] || this.env.views.overview), 1.2); this.announce('Back at the start.'); }
  _roamPose(v) {
    const R = this.cam.roam; const [x0, z0, x1, z1] = R.bounds;
    const t = V(...v.target); const p = V(...v.pos);
    p.x = THREE.MathUtils.clamp(p.x, x0, x1); p.z = THREE.MathUtils.clamp(p.z, z0, z1); p.y = R.y ?? 1.7;
    const f = t.clone().sub(p); f.y = Math.max(-0.6 * f.length(), Math.min(0.2 * f.length(), f.y)); f.normalize();
    return { pos: p.toArray(), target: p.clone().addScaledVector(f, 0.6).toArray(), fov: v.fov || 55 };
  }
  _key(e, down) {
    if (this.mode !== 'free') return;
    const tag = document.activeElement?.tagName; if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector('dialog[open]')) return;
    const k = { w: 'f', arrowup: 'f', s: 'b', arrowdown: 'b', a: 'l', arrowleft: 'l', d: 'r', arrowright: 'r' }[e.key.toLowerCase()];
    if (!k) return; e.preventDefault(); e.stopPropagation();
    if (down) this.keys.add(k); else this.keys.delete(k);
  }
  /** Touch / button movement: hold(dir, true|false). */
  hold(k, on) { if (on) this.keys.add(k); else this.keys.delete(k); }
  _move(dt) {
    if (!this.keys.size || this.engine.tween) return;
    const R = this.cam.roam; const cam = this.engine.camera, c = this.engine.controls;
    const f = c.target.clone().sub(cam.position); f.y = 0; if (f.lengthSq() < 1e-8) return; f.normalize();
    const r = V(-f.z, 0, f.x); const m = V();
    if (this.keys.has('f')) m.add(f); if (this.keys.has('b')) m.sub(f); if (this.keys.has('r')) m.add(r); if (this.keys.has('l')) m.sub(r);
    if (m.lengthSq() === 0) return;
    m.normalize().multiplyScalar((R.speed || 4.5) * dt);
    const [x0, z0, x1, z1] = R.bounds;
    const nx = THREE.MathUtils.clamp(cam.position.x + m.x, x0, x1), nz = THREE.MathUtils.clamp(cam.position.z + m.z, z0, z1);
    const dx = nx - cam.position.x, dz = nz - cam.position.z;
    cam.position.x += dx; cam.position.z += dz; c.target.x += dx; c.target.z += dz;
  }

  /* ───────────────────────────── limits */
  /** Controls limits for the mode: inspection is bounded by the specimen; free look orbits a point just ahead. */
  _limits(keepCurrent = false) {
    const c = this.engine.controls, env = this.env; if (!env) return;
    c.enableZoom = true; c.enablePan = true; c.rotateSpeed = 1; c.minPolarAngle = 0; c.maxPolarAngle = Math.PI;
    c.minDistance = env.minDistance ?? 0.2; c.maxDistance = env.maxDistance ?? 80;
    this.inspectBox = null;
    if (this.mode === 'free') { c.enableZoom = false; c.enablePan = false; c.rotateSpeed = -0.35; c.minDistance = 0.3; c.maxDistance = 0.9; c.minPolarAngle = 0.5; c.maxPolarAngle = 2.3; return; }
    if (this.mode === 'inspect' && this.info?.box && !keepCurrent) {
      const D = this.info.D; const s = this.info.size; const big = Math.max(s.x, s.y, s.z);
      c.minDistance = Math.max(env.minDistance ?? 0.2, Math.min(s.x, s.y, s.z) * 0.45, 0.25);
      c.maxDistance = Math.min(env.maxDistance ?? 80, Math.max(D * 2.6, D + big * 2));
      this.inspectBox = this.info.box.clone().expandByScalar(Math.max(0.6, big * 0.35));
      this.solidBox = this.info.solid ? this.info.box.clone().expandByScalar(-Math.min(s.x, s.y, s.z) * 0.04) : null;
    } else if (this.mode === 'inspect' && this.info?.box) {
      const s = this.info.size; const big = Math.max(s.x, s.y, s.z);
      this.inspectBox = this.info.box.clone().expandByScalar(Math.max(1.5, big * 0.8));
      this.solidBox = this.info.solid ? this.info.box.clone().expandByScalar(-Math.min(s.x, s.y, s.z) * 0.04) : null;
    }
  }

  /* ───────────────────────────── per frame */
  tick(dt) {
    if (!this.env || !this.active) return;
    const eng = this.engine, c = eng.controls, cam = eng.camera;
    if (this.mode === 'free') { this._move(dt); return; }
    if (this.mode === 'inspect') {
      if (eng.tween) return;
      if (this.inspectBox && !this.inspectBox.containsPoint(c.target)) { // pan is bounded by the specimen
        const t = this.inspectBox.clampPoint(c.target, V()); const d = t.sub(c.target); c.target.add(d); cam.position.add(d);
      }
      if (this.solidBox && this.solidBox.containsPoint(cam.position)) { // never pass through the specimen
        const dir = cam.position.clone().sub(c.target); const n = dir.length() || 1; dir.divideScalar(n);
        const hit = new THREE.Ray(c.target.clone().addScaledVector(dir, 1e4), dir.clone().negate()).intersectBox(this.solidBox, V());
        if (hit) cam.position.copy(hit).addScaledVector(dir, 0.05); cam.lookAt(c.target);
      }
      return;
    }
    // follow
    const key = this.timelineKey();
    if (key !== this.key) {
      this.key = key; this.goal = null;
      const p = key ? this.poseFor(key) : null;
      if (p) this.fly(p, this.cam?.target?.(key)?.duration ?? 1.5);
      this.onChange(this.state());
      return;
    }
    if (!key || eng.tween) return;
    const spec = this.cam.target(key); if (!spec?.track) return;
    if ((this.trackT += dt) > 0.2) {
      this.trackT = 0;
      const p = this.solve(spec); if (!p) return;
      const cur = this.goal || { pos: cam.position.toArray(), target: c.target.toArray(), D: cam.position.distanceTo(c.target) };
      const moved = V(...p.target).distanceTo(V(...cur.target)), r = Math.max(0.5, Math.hypot(p.rx, p.ry));
      const thr = this.reduced ? 0.6 : 0.12;
      if (moved > thr * r || Math.abs(p.D / cur.D - 1) > (this.reduced ? 0.4 : 0.12)) { this.goal = p; this.info = { key, ...p, label: spec.label }; this.onFrameCb(this.info); if (this.reduced) eng.flyTo(p, 0); }
    }
    if (this.goal && !this.reduced) { // restrained, smoothed approach: no jumps between moving parts
      const k = 1 - Math.exp(-dt * 1.6);
      cam.position.lerp(V(...this.goal.pos), k); c.target.lerp(V(...this.goal.target), k); cam.lookAt(c.target);
      if (cam.position.distanceTo(V(...this.goal.pos)) < 0.01) this.goal = null;
    }
  }
}
