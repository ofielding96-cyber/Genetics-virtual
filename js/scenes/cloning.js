/**
 * CP9 — Cloning (biology only). Four bays:
 *  0 cuttings: a piece of a plant grows roots and becomes a clone (gardeners; quick and cheap)
 *  1 tissue culture: small groups of cells from a plant grow on nutrient jelly (agar) into many identical plantlets
 *  2 embryo transplants: cells split apart from a developing animal embryo before they become specialised; the
 *    identical embryos are transplanted into host mothers
 *  3 adult cell cloning: nucleus removed from an unfertilised egg; nucleus from an adult body cell (e.g. skin) put into
 *    the empty egg; an electric shock makes it divide; the embryo is put into the womb of an adult female
 *    → the clone is genetically identical to the animal the body cell came from (not the egg donor or the host)
 * Options: acc (0–4: steps of adult cell cloning).
 */
import { THREE, V, curve, backdrop, lightRig, anchors, labelSprite, setLabelText, bioMat, membraneMat, blobGeo, arrow, clamp } from './common.js';
import { GPAL, leafletGeometry } from './genkit.js';

export const ACC_STEPS = [
  'An unfertilised egg cell is taken; its nucleus is removed',
  'The nucleus from an adult body cell (e.g. skin cell) of the animal to be cloned is inserted into the empty egg',
  'An electric shock stimulates the egg cell to divide to form an embryo',
  'When the embryo is a ball of cells it is inserted into the womb of an adult female (host)',
  'The clone is genetically identical to the animal that gave the body cell'
];
const X = [-21, -8, 5, 19];
export function buildCloning({ quality = 'high' } = {}) {
  const group = new THREE.Group();
  backdrop(group, '#11393a', '#030b0c');
  lightRig(group, { sky: 0xfff7e8, ground: 0x1d2a1c, keyPos: [6, 14, 12] });
  const fog = new THREE.FogExp2(0x041011, 0.008);
  const S = { acc: 0, T: 0 };
  const lab = (t, p, o) => { const l = labelSprite(t, o); l.position.copy(p); group.add(l); return l; };
  const stemMat = bioMat({ color: GPAL.plantStem }), leafMat = bioMat({ color: GPAL.leaf, side: THREE.DoubleSide }), soil = bioMat({ color: GPAL.soil, roughness: 1, mottle: 0.4 });
  const potMat = bioMat({ color: 0xb4643c, roughness: 0.75 });
  const plant = (g, p, sc = 1, roots = false) => { const h = new THREE.Group(); h.position.copy(p); h.scale.setScalar(sc); g.add(h); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.6, 6), stemMat); s.position.y = 0.8; h.add(s); for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(leafletGeometry(0.7, 0.4, 5, 0.1), leafMat); l.position.y = 0.6 + k * 0.3; l.rotation.set(0, k * 2.2, 0.35); h.add(l); } if (roots) for (let k = 0; k < 5; k++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.005, 0.6, 4), bioMat({ color: 0xe8dcc0 })); r.position.set(Math.cos(k) * 0.12, -0.25, Math.sin(k) * 0.12); r.rotation.set(Math.sin(k) * 0.6, 0, Math.cos(k) * 0.6); h.add(r); } return h; };

  /* 0 cuttings */
  const s0 = new THREE.Group(); s0.position.x = X[0]; group.add(s0);
  const parent = plant(s0, V(-2.2, -1.6, 0), 1.8); parent.traverse(o => { o.userData.pick = 'parent plant'; });
  for (let i = 0; i < 3; i++) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.7, 20), potMat); pot.position.set(0.6 + i * 1.2, -1.95, 0); s0.add(pot); const c = plant(s0, V(0.6 + i * 1.2, -1.5, 0), 0.7, true); c.traverse(o => { o.userData.pick = 'cutting: grows roots, a clone of the parent'; }); }
  lab('Cuttings: genetically identical to the parent plant', V(X[0], 3.2, 0), { kind: 'title' });

  /* 1 tissue culture */
  const s1 = new THREE.Group(); s1.position.x = X[1]; group.add(s1);
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xe0f0ff, transparent: true, opacity: 0.25, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false });
  const agar = new THREE.MeshStandardMaterial({ color: 0xe8d890, transparent: true, opacity: 0.6, depthWrite: false });
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 1.7; const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.8, 24, 1, true), glass); jar.position.set(x, -1.3, 0); jar.userData.pick = 'sterile container'; s1.add(jar);
    const ag = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.5, 24), agar); ag.position.set(x, -1.95, 0); ag.userData.pick = 'agar jelly with nutrients and plant hormones'; s1.add(ag);
    if (i === 0) { const lump = new THREE.Mesh(blobGeo(0.2, { seg: 12, amp: 0.3 }), bioMat({ color: 0xc8d890 })); lump.position.set(x, -1.6, 0); lump.userData.pick = 'small group of cells from the parent plant'; s1.add(lump); }
    else { const p = plant(s1, V(x, -1.7, 0), 0.25 + i * 0.15); p.traverse(o => { o.userData.pick = 'plantlet: genetically identical to the parent'; }); }
  }
  lab('Tissue culture: many identical plants from a few cells (rare species, nurseries)', V(X[1], 3.2, 0), { kind: 'title' });
  lab('days → weeks', V(X[1], -3.2, 0.6), { kind: 'small' });

  /* 2 embryo transplants */
  const s2 = new THREE.Group(); s2.position.x = X[2]; group.add(s2);
  const eMat = bioMat({ color: GPAL.egg, roughness: 0.45 });
  const ball = (p, n, r = 0.5) => { const g = new THREE.Group(); g.position.copy(p); s2.add(g); for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, rr = Math.sqrt(1 - y * y), a = i * 2.39996; const c = new THREE.Mesh(new THREE.SphereGeometry(r / Math.cbrt(n) * 1.1, 10, 8), eMat); c.position.set(Math.cos(a) * rr * r * 0.7, y * r * 0.7, Math.sin(a) * rr * r * 0.7); g.add(c); } g.traverse(o => { o.userData.pick = 'embryo (unspecialised cells)'; }); return g; };
  ball(V(-2.8, 1.0, 0), 8, 0.7);
  for (let i = 0; i < 4; i++) { ball(V(-0.4 + i * 1.1, 1.0, 0), 2, 0.4); }
  const cowMat = bioMat({ color: 0x6a4a3a, roughness: 0.8 });
  for (let i = 0; i < 4; i++) { const c = new THREE.Group(); c.position.set(-0.4 + i * 1.1, -1.6, 0); const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.55, 4, 10), cowMat); b.rotation.z = Math.PI / 2; c.add(b); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), cowMat); hd.position.set(0.55, 0.15, 0); c.add(hd); for (const lx of [-0.3, 0.3]) for (const lz of [-0.12, 0.12]) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 5), cowMat); lg.position.set(lx, -0.4, lz); c.add(lg); } c.traverse(o => { o.userData.pick = 'host mother (receives one embryo)'; }); s2.add(c); }
  group.add(arrow(V(X[2] - 2.0, 1.0, 0.5), V(X[2] - 0.9, 1.0, 0.5), 0xf2c14e, 0.04));
  lab('Embryo transplants: cells split apart early, then transplanted into host mothers', V(X[2], 3.2, 0), { kind: 'title' });

  /* 3 adult cell cloning, steps */
  const s3 = new THREE.Group(); s3.position.x = X[3]; group.add(s3);
  const egg = new THREE.Mesh(new THREE.SphereGeometry(1.1, 36, 24), bioMat({ color: GPAL.egg, roughness: 0.45, opacity: 0.85 })); egg.position.set(0, 0.8, 0); egg.userData.pick = 'unfertilised egg cell (from a donor female)'; s3.add(egg);
  const eggNuc = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), bioMat({ color: 0xc86a8a })); eggNuc.userData.pick = 'egg nucleus (removed)'; s3.add(eggNuc);
  const bodyCell = new THREE.Mesh(blobGeo(0.6, { seg: 18, amp: 0.1, sx: 1.4, sy: 0.7 }), membraneMat(0xe8b8a0, 0.6, 0.4)); bodyCell.position.set(-3.0, 2.2, 0); bodyCell.userData.pick = 'adult body cell (skin cell) from the animal to be cloned'; s3.add(bodyCell);
  const bNuc = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), bioMat({ color: 0x4f8fe0 })); bNuc.userData.pick = 'nucleus of the adult body cell: the genes of the clone'; s3.add(bNuc);
  const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.015, 3, 8), new THREE.MeshPhysicalMaterial({ color: 0xe0f0ff, transparent: true, opacity: 0.6 })); needle.rotation.z = 1.2; needle.userData.pick = 'fine glass pipette'; s3.add(needle);
  const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.25), new THREE.MeshBasicMaterial({ color: 0xf2c14e })); spark.position.set(1.4, 1.9, 0.4); spark.userData.pick = 'electric shock: starts cell division'; s3.add(spark);
  const embryo = new THREE.Group(); embryo.position.set(0, 0.8, 0); s3.add(embryo);
  for (let i = 0; i < 12; i++) { const y = 1 - 2 * (i + 0.5) / 12, rr = Math.sqrt(1 - y * y), a = i * 2.39996; const c = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), eMat); c.position.set(Math.cos(a) * rr * 0.7, y * 0.7, Math.sin(a) * rr * 0.7); c.userData.pick = 'embryo: ball of cells (mitosis)'; embryo.add(c); }
  const host = new THREE.Mesh(blobGeo(1, { seg: 28, amp: 0.05, sx: 1.4, sy: 1.6, sz: 0.9 }), membraneMat(0xd88a9a, 0.4, 0.4)); host.position.set(3.0, -1.6, 0); host.userData.pick = 'womb (uterus) of the host mother'; s3.add(host);
  const accLab = lab('', V(X[3], 4.4, 0), { kind: 'status' });
  lab('Adult cell cloning (e.g. Dolly the sheep, 1996)', V(X[3], 5.4, 0), { kind: 'title' });
  let placeAcc = null; // set once the camera boxes exist: the step's status line sits just above the structures framed
  function apply(dt = 0) {
    S.T += dt; const k = S.acc;
    eggNuc.visible = k === 0; eggNuc.position.set(0.4 + (k === 0 ? 0.6 * (0.5 + 0.5 * Math.sin(S.T)) : 0), 1.1, 0.95);
    bNuc.visible = k >= 1 && k <= 2; bNuc.position.set(k >= 1 ? 0 : -3.0, k >= 1 ? 0.9 : 2.2, k >= 1 ? 0.8 : 0.2);
    egg.visible = k <= 2; embryo.visible = k >= 3; embryo.position.copy(k >= 4 ? V(3.0, -1.4, 0.3) : V(0, 0.8, 0)); embryo.scale.setScalar(k >= 4 ? 0.5 : 1);
    needle.visible = k <= 1; needle.position.set(k === 0 ? 1.8 : -1.4, k === 0 ? 1.6 : 1.4, 0.6); needle.rotation.z = k === 0 ? 1.2 : -1.2;
    spark.visible = k === 2; spark.rotation.y = S.T * 3; spark.scale.setScalar(0.8 + 0.3 * Math.abs(Math.sin(S.T * 6)) * (k === 2 ? 1 : 0));
    setLabelText(accLab, `${k + 1}/5 · ${ACC_STEPS[k]}`);
    placeAcc?.(k);
  }
  apply();
  const env = {
    group, fog, background: 0x041011, minDistance: 2, maxDistance: 70, near: 0.05, far: 300,
    legend: [{ label: 'Egg / embryo cells', color: GPAL.egg }, { label: 'Egg nucleus (removed)', color: 0xc86a8a }, { label: 'Body-cell nucleus (from the animal cloned)', color: 0x4f8fe0 }],
    legendNote: 'Not to scale. All four methods produce offspring genetically identical to one parent (clones).',
    views: { overview: { pos: [-1, 3, 46], target: [-1, 0.6, 0], fov: 50 }, cuttings: { pos: [X[0], 0.6, 10], target: [X[0], 0, 0], fov: 46 }, tissue: { pos: [X[1], 0.2, 9], target: [X[1], -0.6, 0], fov: 46 }, embryo: { pos: [X[2], 0.4, 10], target: [X[2], 0, 0], fov: 46 }, adult: { pos: [X[3], 1.4, 13], target: [X[3], 1.2, 0], fov: 46 } },
    anchors: anchors({ parentPlant: [X[0] - 2.2, 1.0, 0.4], cutting: [X[0] + 1.8, -0.6, 0.5], agar: [X[1] - 2.55, -1.8, 0.7], plantlet: [X[1] + 2.55, -0.4, 0.4], earlyEmbryo: [X[2] - 2.8, 1.8, 0.4], split: [X[2] + 0.7, 1.6, 0.3], host: [X[2] + 2.9, -1.3, 0.4], egg: [X[3] - 0.8, 1.7, 0.9], bodyCell: [X[3] - 3.0, 2.8, 0.4], shock: [X[3] + 1.4, 2.3, 0.4], womb: [X[3] + 3.0, -0.4, 0.4] }),
    update(dt) { apply(dt); },
    setOption(k, v) { if (k === 'acc') S.acc = clamp(+v | 0, 0, 4); apply(); },
    getState() { return { acc: S.acc, step: ACC_STEPS[S.acc], cloneIdenticalTo: 'body-cell donor' }; },
    dispose() { }
  };
  /* camera direction: one bay per method; adult cell cloning frames each step (egg and nucleus → body-cell nucleus
     inserted → electric shock → embryo → embryo in the host mother) */
  const box = (...os) => () => { s3.updateMatrixWorld(true); const b = new THREE.Box3(); os.forEach(o => { if (o.visible) b.expandByObject(o); }); return b.expandByScalar(0.45); };
  const ACC = [box(egg, eggNuc, needle), box(egg, bodyCell, needle, bNuc), box(egg, spark), box(embryo), box(embryo, host)];
  const T = { cuttings: { objs: () => [s0], label: 'cuttings' }, tissue: { objs: () => [s1], label: 'tissue culture', solid: false }, embryo: { objs: () => [s2], label: 'embryo transplants' },
    adult: { objs: () => [s3], label: 'adult cell cloning', solid: false }, all: { objs: () => [s0, s1, s2, s3], label: 'all four methods', fill: 0.92 } };
  placeAcc = k => { const b = ACC[k](); if (!b.isEmpty()) accLab.position.set((b.min.x + b.max.x) / 2, b.max.y + 0.35, 0); };
  placeAcc(S.acc);
  ACC.forEach((b, i) => { T['acc' + i] = { box: () => b().union(new THREE.Box3().setFromCenterAndSize(accLab.position, V(0.2, 0.7, 0.2))), label: ACC_STEPS[i], fill: 0.66, solid: false }; });
  env.camera = {
    views: { cuttings: 'cuttings', tissue: 'tissue', embryo: 'embryo' },
    current: view => (view === 'adult' ? 'acc' + S.acc : null),
    target: k => T[k] || null,
    specimen: view => (view === 'adult' ? 'adult' : T[view] ? view : 'all'),
    presets: [{ id: 'all', label: 'All four methods (overview)', target: 'all' }, { id: 'cuttings', label: 'Cuttings', target: 'cuttings' }, { id: 'tissue', label: 'Tissue culture', target: 'tissue' }, { id: 'embryo', label: 'Embryo transplants', target: 'embryo' },
      ...ACC_STEPS.map((t, i) => ({ id: 'acc' + i, label: `Adult cell cloning ${i + 1}: ${['egg cell and its nucleus', 'body-cell nucleus inserted', 'electric shock', 'embryo', 'embryo in the host mother'][i]}`, target: 'acc' + i, options: { acc: i } }))]
  };
  return env;
}
