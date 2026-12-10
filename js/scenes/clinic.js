/**
 * CP7 — Inherited disorders, screening and sex determination. Stations:
 *  0 cystic fibrosis: airway lining cells with CFTR channel proteins in the cell membrane. Normal: channels in the
 *    membrane move chloride ions out and the mucus stays thin. CF (two recessive alleles, ff): the faulty protein
 *    does not reach / work in the membrane, so the mucus is thick and sticky (lungs, pancreas). Simplified.
 *  1 polydactyly (dominant allele D): a hand with an extra digit.
 *  2 embryo screening (as in IVF): one cell removed from an 8-cell embryo for a genetic test.
 *  3 sex determination: XX × XY → gametes → 2 × 2 board (1 : 1).
 * Options: cf ('FF'|'Ff'|'ff'), poly (bool).
 */
import { THREE, V, curve, backdrop, lightRig, anchors, labelSprite, setLabelText, bioMat, membraneMat, blobGeo, rng } from './common.js';
import { GPAL } from './genkit.js';
import { phenotypeOf, analyseCross } from '../sim/genetics.js';

const X = [-18, -4, 8, 20];
export function buildClinic({ quality = 'high' } = {}) {
  const low = quality === 'low'; const R = rng(41);
  const group = new THREE.Group();
  backdrop(group, '#123a3c', '#030b0c');
  lightRig(group, { sky: 0xfff2ea, ground: 0x1c2526, keyPos: [6, 14, 12] });
  const fog = new THREE.FogExp2(0x041011, 0.008);
  const S = { cf: 'FF', poly: false, T: 0 };
  const lab = (t, p, o) => { const l = labelSprite(t, o); l.position.copy(p); group.add(l); return l; };

  /* 0 — airway lining (5 cells), channels, chloride ions, mucus layer */
  const s0 = new THREE.Group(); s0.position.x = X[0]; group.add(s0);
  const cellMat = bioMat({ color: 0xe8b8b0, roughness: 0.7, mottle: 0.25 });
  for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(1.9, 3.2, 2.2), cellMat); c.position.set((i - 2) * 2.0, -1.8, 0); c.userData.pick = 'cell lining the airway'; s0.add(c); const n = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), bioMat({ color: 0x7a5aa0 })); n.position.set((i - 2) * 2.0, -2.4, 1.0); s0.add(n);
    for (let k = 0; k < 9; k++) { const ci = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.5, 4), bioMat({ color: 0xf0d6c8 })); ci.position.set((i - 2) * 2.0 + (k - 4) * 0.2, 0.05, (k % 3 - 1) * 0.5); ci.userData.pick = 'cilia'; s0.add(ci); } }
  const chGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.5, 10, 1, true);
  const chMat = bioMat({ color: 0x4fbf9f, roughness: 0.4, side: THREE.DoubleSide }); const badMat = bioMat({ color: 0x9a6a5a, roughness: 0.6 });
  const channels = [], faulty = [];
  for (let i = 0; i < 5; i++) {
    const ch = new THREE.Mesh(chGeo, chMat); ch.position.set((i - 2) * 2.0 + 0.55, -0.2, 0.9); ch.userData.pick = 'CFTR channel protein in the cell membrane (lets chloride ions out)'; s0.add(ch); channels.push(ch);
    const bad = new THREE.Mesh(blobGeo(0.22, { seg: 12, amp: 0.3, seed: i }), badMat); bad.position.set((i - 2) * 2.0 + 0.3, -1.1, 0.95); bad.userData.pick = 'faulty CFTR protein: wrong shape, does not work in the membrane'; s0.add(bad); faulty.push(bad);
  }
  const NI = low ? 30 : 60; const ions = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshStandardMaterial({ color: 0x8fe08f, emissive: 0x3a8a3a, emissiveIntensity: 0.4 }), NI); ions.frustumCulled = false; ions.userData.pick = 'chloride ions'; s0.add(ions);
  const ionData = Array.from({ length: NI }, () => ({ ch: Math.floor(R() * 5), ph: R(), sp: 0.3 + R() * 0.4, dx: R() - 0.5, dz: R() - 0.5 }));
  const mucus = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1, 2.4), new THREE.MeshStandardMaterial({ color: 0xcfe0a0, transparent: true, opacity: 0.3, roughness: 0.2, depthWrite: false })); mucus.userData.pick = 'mucus'; s0.add(mucus);
  const cfLab = lab('', V(X[0], 2.9, 0), { kind: 'status' });
  lab('Airway lining: cystic fibrosis (a recessive disorder of cell membranes)', V(X[0], 4.0, 0), { kind: 'title' });

  /* 1 — hand */
  const s1 = new THREE.Group(); s1.position.x = X[1]; group.add(s1);
  const skin = bioMat({ color: 0xe0b090, roughness: 0.6 });
  const palm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 0.7, 4, 4, 2), skin); palm.geometry = new THREE.BufferGeometry().copy(palm.geometry); palm.userData.pick = 'hand'; s1.add(palm);
  const finger = (x, len, rot, name) => { const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, len, 4, 10), skin); f.position.set(x, 1.2 + len / 2 + 0.1, 0); f.rotation.z = rot; f.userData.pick = name; s1.add(f); return f; };
  [[-0.8, 1.3], [-0.27, 1.6], [0.27, 1.7], [0.8, 1.45]].forEach(([x, l]) => finger(x, l, 0, 'finger'));
  const thumb = finger(-1.35, 1.0, 0.75, 'thumb'); thumb.position.set(-1.55, 0.1, 0);
  const extra = finger(1.3, 0.9, -0.35, 'extra digit (polydactyly, caused by a dominant allele)'); extra.position.set(1.35, 1.35, 0);
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 1.6, 20), skin); wrist.position.y = -2.0; s1.add(wrist);
  const polyLab = lab('', V(X[1], 4.4, 0), { kind: 'status' });
  lab('Polydactyly: extra fingers or toes (dominant allele)', V(X[1], 5.4, 0), { kind: 'title' });

  /* 2 — embryo screening */
  const s2 = new THREE.Group(); s2.position.x = X[2]; group.add(s2);
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 0.4, 48, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xdfefff, transparent: true, opacity: 0.25, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false })); dish.position.y = -1.6; dish.userData.pick = 'dish (in the laboratory)'; s2.add(dish);
  const eMat = bioMat({ color: GPAL.egg, roughness: 0.45 }); const emb = new THREE.Group(); emb.scale.setScalar(1.6); s2.add(emb);
  for (let i = 0; i < 8; i++) { const y = 1 - 2 * (i + 0.5) / 8, rr = Math.sqrt(1 - y * y), a = i * 2.39996; const c = new THREE.Mesh(blobGeo(0.3, { seg: 14, amp: 0.05, seed: i }), eMat); c.position.set(Math.cos(a) * rr * 0.4, y * 0.4, Math.sin(a) * rr * 0.4); c.userData.pick = 'embryo: 8 cells'; emb.add(c); }
  const removed = new THREE.Mesh(blobGeo(0.3, { seg: 14, amp: 0.05, seed: 9 }), eMat); removed.position.set(1.9, 0.6, 0.2); removed.scale.setScalar(1.6); removed.userData.pick = 'one cell removed: its DNA is tested for the faulty allele'; s2.add(removed);
  const pip = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.05, 4, 10), new THREE.MeshPhysicalMaterial({ color: 0xe0f0ff, transparent: true, opacity: 0.45, roughness: 0.1 })); pip.position.set(3.4, 1.1, 0.2); pip.rotation.z = 1.25; pip.userData.pick = 'fine glass pipette'; s2.add(pip);
  lab('Embryo screening: a cell is tested before an embryo is chosen', V(X[2], 3.6, 0), { kind: 'title' });
  lab('ethical, social and economic issues: see the panel', V(X[2], -2.6, 0), { kind: 'small' });

  /* 3 — sex determination board */
  const s3 = new THREE.Group(); s3.position.x = X[3]; group.add(s3);
  const sx = analyseCross('XX', 'XY', 'sex');
  const xMat = bioMat({ color: 0xe7b16a, roughness: 0.6 }), yMat = bioMat({ color: 0x6fc6d8, roughness: 0.6 });
  const chromo = (type, p, sc = 1) => { const g = new THREE.Group(); const L = type === 'X' ? 1.2 : 0.45; for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, L, 4, 8), type === 'X' ? xMat : yMat); c.position.x = s * 0.1; c.rotation.z = -s * 0.25; g.add(c); } g.position.copy(p); g.scale.setScalar(sc); g.traverse(o => { o.userData.pick = `${type} chromosome`; }); s3.add(g); return g; };
  chromo('X', V(-3.6, 2.6, 0)); chromo('X', V(-3.0, 2.6, 0)); chromo('X', V(3.0, 2.6, 0)); chromo('Y', V(3.6, 2.4, 0));
  lab('mother: XX', V(X[3] - 3.3, 3.8, 0), { kind: 'small' }); lab('father: XY', V(X[3] + 3.3, 3.8, 0), { kind: 'small' });
  const T = 1.1; const board = new THREE.Mesh(new THREE.BoxGeometry(3 * T + 0.3, 3 * T + 0.3, 0.08), bioMat({ color: 0x0f2c2c })); board.position.set(0, 0.2, -0.1); s3.add(board);
  const sq = sx.square;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    if (!r && !c) continue; const p = V((c - 1) * T, 0.2 + (1 - r) * T, 0);
    const t = new THREE.Mesh(new THREE.BoxGeometry(T - 0.08, T - 0.08, 0.05), bioMat({ color: r && c ? (sq.cells[r - 1][c - 1] === 'XY' ? 0x2d5a6a : 0x6a4a2a) : 0x2a5856 })); t.position.copy(p); s3.add(t);
    const l = labelSprite(!r ? sq.cols[c - 1] : !c ? sq.rows[r - 1] : `${sq.cells[r - 1][c - 1]} ${sq.cells[r - 1][c - 1] === 'XY' ? 'boy' : 'girl'}`, { kind: 'small', priority: 6, data: true }); l.position.copy(p).add(V(0, 0, 0.1)); s3.add(l);
  }
  lab('Sex determination: 23rd pair · probability of a boy = 1/2', V(X[3], 5.0, 0), { kind: 'title' });

  const M = new THREE.Matrix4(), P = V(), Q = new THREE.Quaternion(), Sc = V(1, 1, 1);
  function apply(dt = 0) {
    S.T += dt; const cf = S.cf === 'ff';
    channels.forEach(c => { c.visible = !cf; }); faulty.forEach(f => { f.visible = cf; });
    mucus.scale.y = cf ? 1.6 : 0.35; mucus.position.y = 0.3 + mucus.scale.y * 0.5; mucus.material.opacity = cf ? 0.75 : 0.28; mucus.material.color.set(cf ? 0xb8c870 : 0xdfeec0);
    for (let i = 0; i < NI; i++) { const d = ionData[i]; const t = (d.ph + S.T * d.sp) % 1; const x = (d.ch - 2) * 2.0 + 0.55; P.set(x + d.dx * 0.25 * t, cf ? -1.2 + d.dx * 0.6 : -1.3 + t * 2.0, 0.9 + d.dz * 0.3); M.compose(P, Q, Sc.setScalar(1)); ions.setMatrixAt(i, M); }
    ions.instanceMatrix.needsUpdate = true;
    const ph = phenotypeOf(S.cf, 'cf');
    setLabelText(cfLab, `${S.cf}: ${ph}${S.cf === 'Ff' ? ' (a carrier)' : ''} · ${cf ? 'thick, sticky mucus: no working channels' : 'working channels: thin mucus'}`);
    extra.visible = S.poly; setLabelText(polyLab, S.poly ? 'Dd or DD: polydactyly (6 digits)' : 'dd: five digits');
  }
  apply();
  const env = {
    group, fog, background: 0x041011, minDistance: 2, maxDistance: 80, near: 0.05, far: 300,
    legend: [{ label: 'Working CFTR channel protein', color: 0x4fbf9f }, { label: 'Faulty protein (CF)', color: 0x9a6a5a }, { label: 'Chloride ions', color: 0x8fe08f }, { label: 'X chromosome', color: 0xe7b16a }, { label: 'Y chromosome', color: 0x6fc6d8 }],
    legendNote: 'Simplified: in CF the faulty protein usually does not reach the membrane, so chloride ions (and water) are not moved out of cells and the mucus becomes thick. Stations are at different scales.',
    views: {
      overview: { pos: [1, 3, 40], target: [1, 0.5, 0], fov: 50 },
      cf: { pos: [X[0], 0.4, 11], target: [X[0], -0.4, 0], fov: 46 },
      channel: { pos: [X[0] + 1.4, -0.3, 4.4], target: [X[0] + 0.6, -0.5, 0.9], fov: 44 },
      hand: { pos: [X[1], 1.6, 9], target: [X[1], 1.2, 0], fov: 46 },
      screening: { pos: [X[2], 0.8, 9], target: [X[2], 0.2, 0], fov: 46 },
      sex: { pos: [X[3], 1.6, 10], target: [X[3], 1.2, 0], fov: 46 }
    },
    anchors: anchors({ mucus: [X[0] - 3.5, 1.2, 1.2], channel: [X[0] + 0.55, -0.2, 1.1], cell: [X[0] - 4.0, -2.6, 1.1], ion: [X[0] + 2.55, 0.3, 0.9], hand: [X[1] - 1.0, -0.4, 0.4], extra: [X[1] + 1.6, 2.2, 0.3], embryo: [X[2] - 0.6, 0.8, 0.5], removed: [X[2] + 1.9, 1.0, 0.4], dish: [X[2] - 2.6, -1.5, 0.8], mother: [X[3] - 3.3, 2.6, 0.2], father: [X[3] + 3.3, 2.6, 0.2], board: [X[3] + 1.2, -1.3, 0.1] }),
    update(dt) { apply(dt); },
    setOption(k, v) { if (k === 'cf') S.cf = ['FF', 'Ff', 'ff'].includes(v) ? v : 'FF'; else if (k === 'poly') S.poly = !!v; apply(); },
    getState() { return { cf: S.cf, cfPhenotype: phenotypeOf(S.cf, 'cf'), carrier: S.cf === 'Ff', poly: S.poly, sexRatio: sx.phenotypeRatio, pBoy: 0.5 }; },
    dispose() { }
  };
  env.camera = { stations: [{ label: 'Overview', view: 'overview' }, { label: 'Cystic fibrosis', view: 'cf' }, { label: 'The faulty channel', view: 'channel' }, { label: 'Polydactyly', view: 'hand' }, { label: 'Embryo screening', view: 'screening' }, { label: 'Sex determination', view: 'sex' }] };
  return env;
}
