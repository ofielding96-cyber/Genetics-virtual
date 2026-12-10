/**
 * CP4 — Sexual and asexual reproduction. Stations along x (each at its own magnification):
 *  0 fertilisation in the OVIDUCT (egg tube): haploid egg (n = 23) + haploid sperm (n = 23) → diploid zygote (2n = 46)
 *    (fertilisation is not implantation; implantation in the uterus lining happens days later);
 *  1 strawberry runners (stolons) → plantlets that are clones; 2 potato tubers; 3 yeast budding (asexual; yeast can
 *  also reproduce sexually); 4 bacterial binary fission (NOT mitosis: no nucleus); 5 organisms that use both methods
 *  (malaria parasite, many fungi, many plants).
 * Options: fert (0 approach → 1 fusion → 2 zygote), playing.
 */
import { THREE, V, curve, backdrop, lightRig, anchors, labelSprite, setLabelText, bioMat, membraneMat, blobGeo, varTubeGeo, rng, clamp, smooth } from './common.js';
import { GPAL, leafletGeometry, bacterium, plasmidRing } from './genkit.js';

const X = [-30, -16, -4, 8, 20, 33];

export function buildReproduction({ quality = 'high' } = {}) {
  const low = quality === 'low'; const R = rng(9);
  const group = new THREE.Group();
  backdrop(group, '#11393a', '#030b0c');
  lightRig(group, { sky: 0xfff7e8, ground: 0x1d2a1c, keyPos: [6, 14, 12] });
  const fog = new THREE.FogExp2(0x041011, 0.006);
  const S = { fert: 0, target: 0, playing: true, T: 0 };
  const lab = (t, p, o) => { const l = labelSprite(t, o); l.position.copy(p); group.add(l); return l; };
  const st = i => { const g = new THREE.Group(); g.position.x = X[i]; group.add(g); return g; };

  /* 0 — fertilisation in the oviduct */
  const s0 = st(0);
  const tubeCurve = curve([V(-8, -1.2, -2), V(-3, 0.2, -2.2), V(2, -0.2, -2.1), V(7, 1.0, -2)]);
  const ovi = new THREE.Mesh(varTubeGeo(tubeCurve, () => 3.0, { seg: 60, radial: 40 }), new THREE.MeshStandardMaterial({ color: 0xe8a3a3, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, roughness: 0.7 }));
  ovi.userData.pick = 'oviduct (egg tube): where fertilisation usually happens'; s0.add(ovi);
  const eggMat = bioMat({ color: GPAL.egg, roughness: 0.45, emissive: 0xffe2cc, emissiveIntensity: 0.1 });
  const egg = new THREE.Mesh(new THREE.SphereGeometry(1.2, 40, 28), eggMat); egg.position.set(-0.5, 0, 0); egg.userData.pick = 'egg cell (haploid: 23 chromosomes)'; s0.add(egg);
  const jelly = new THREE.Mesh(new THREE.SphereGeometry(1.45, 32, 22), new THREE.MeshStandardMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.2, depthWrite: false })); jelly.position.copy(egg.position); jelly.userData.pick = 'jelly coat'; s0.add(jelly);
  const eNuc = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 14), bioMat({ color: 0x8a5ab0 })); eNuc.position.set(-0.7, 0.2, 0.9); eNuc.userData.pick = 'egg nucleus (23 chromosomes)'; s0.add(eNuc);
  const sNuc = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), bioMat({ color: 0x4f8fe0 })); sNuc.userData.pick = 'sperm nucleus (23 chromosomes)'; s0.add(sNuc);
  const NS = low ? 10 : 18;
  const headGeo = new THREE.SphereGeometry(0.12, 12, 8); headGeo.scale(0.8, 0.6, 1.5);
  const tailGeo = new THREE.CylinderGeometry(0.018, 0.006, 1.2, 5); tailGeo.translate(0, -0.6, 0); tailGeo.rotateX(Math.PI / 2);
  const heads = new THREE.InstancedMesh(headGeo, bioMat({ color: GPAL.sperm }), NS), tails = new THREE.InstancedMesh(tailGeo, bioMat({ color: GPAL.sperm }), NS);
  heads.userData.pick = tails.userData.pick = 'sperm cells (haploid: 23 chromosomes)'; heads.frustumCulled = tails.frustumCulled = false; s0.add(heads, tails);
  const sp = Array.from({ length: NS }, (_, i) => ({ d: V(0.4 + R() * 0.6, R() - 0.5, R() - 0.5).normalize(), r: 2.4 + R() * 1.6, ph: R() * 6, w: 0.6 + R(), win: i === 0 }));
  const zyg = new THREE.Group(); zyg.position.set(4.2, 0.2, 0); s0.add(zyg);
  const zc = new THREE.Mesh(new THREE.SphereGeometry(0.95, 32, 22), eggMat); zc.userData.pick = 'zygote: fertilised egg (diploid: 46 chromosomes)'; zyg.add(zc);
  const zn = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 12), bioMat({ color: 0x6a74c8 })); zn.position.set(0, 0.1, 0.7); zyg.add(zn);
  const fertLab = lab('', V(X[0], 3.8, 0), { kind: 'status' });
  lab('egg: n = 23', V(X[0] - 0.5, -1.8, 0.4), { kind: 'small' }); lab('sperm: n = 23', V(X[0] - 3.2, 1.6, 0.3), { kind: 'small' });
  const zLab = lab('zygote: 2n = 46', V(X[0] + 4.2, -1.3, 0.4), { kind: 'small' });
  lab('Fertilisation in the oviduct · egg about 0.1 mm across', V(X[0], 4.9, 0), { kind: 'title' });

  /* 1 — strawberry: parent plant with runners and plantlets */
  const s1 = st(1);
  const soilMat = bioMat({ color: GPAL.soil, roughness: 1, mottle: 0.4 }); const leafMat = bioMat({ color: GPAL.leaf, roughness: 0.65, side: THREE.DoubleSide }); const stemMat = bioMat({ color: GPAL.plantStem, roughness: 0.7 });
  const ground = (g, w = 10, d = 6) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.4, d), soilMat); m.position.y = -2.2; m.userData.pick = 'soil'; g.add(m); };
  ground(s1, 11);
  const leafG = leafletGeometry(0.9, 0.7, 9, 0.1);
  const rosette = (g, p, sc, n = 3) => { const r = new THREE.Group(); r.position.copy(p); r.scale.setScalar(sc); g.add(r); for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; const pet = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.1, 5), stemMat); pet.position.set(Math.cos(a) * 0.2, 0.5, Math.sin(a) * 0.2); pet.rotation.set(Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4); r.add(pet); for (const d of [-0.5, 0, 0.5]) { const lf = new THREE.Mesh(leafG, leafMat); lf.position.set(Math.cos(a) * 0.45, 1.02, Math.sin(a) * 0.45); lf.rotation.set(0, -a + d, 0.25); r.add(lf); } } return r; };
  const parent = rosette(s1, V(-3.2, -2.0, 0), 1.3, 5); parent.traverse(o => { o.userData.pick = 'parent strawberry plant'; });
  const berry = new THREE.Mesh(blobGeo(0.28, { seg: 18, amp: 0.1, sy: 1.25 }), bioMat({ color: 0xd8343a, roughness: 0.4 })); berry.position.set(-2.4, -1.6, 0.8); berry.userData.pick = 'strawberry fruit (contains seeds from sexual reproduction)'; s1.add(berry);
  for (const [dir, z] of [[1, 0.6], [1, -1.4]]) {
    const pts = [V(-3.0, -1.95, z * 0.2), V(-0.8, -1.7, z), V(1.2, -1.95, z), V(3.0, -1.7, z * 1.1), V(4.6, -1.95, z * 1.1)];
    const run = new THREE.Mesh(new THREE.TubeGeometry(curve(pts), 50, 0.04, 6), stemMat); run.userData.pick = 'runner (stolon): a sideways stem'; s1.add(run);
    for (const p of [pts[2], pts[4]]) { const pl = rosette(s1, p.clone(), 0.55, 3); pl.traverse(o => { o.userData.pick = 'plantlet: a clone of the parent'; }); const rt = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.35, 6), bioMat({ color: 0xd8c8a8 })); rt.position.copy(p).add(V(0, -0.2, 0)); rt.rotation.x = Math.PI; s1.add(rt); }
  }
  lab('Strawberry runners: new plantlets are clones of the parent', V(X[1], 2.6, 0), { kind: 'title' });

  /* 2 — potato: tubers underground, one sprouting */
  const s2 = st(2); ground(s2, 9);
  const cutSoil = new THREE.Mesh(new THREE.BoxGeometry(7, 3, 0.05), new THREE.MeshStandardMaterial({ color: 0x3a2a1e, transparent: true, opacity: 0.55 })); cutSoil.position.set(0, -3.7, 1.0); s2.add(cutSoil);
  const tuberMat = bioMat({ color: 0xc8a46a, roughness: 0.8, mottle: 0.4 });
  const pstem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.4, 8), stemMat); pstem.position.set(0, -0.8, 0); s2.add(pstem);
  for (let k = 0; k < 6; k++) { const lf = new THREE.Mesh(leafletGeometry(1.0, 0.55, 3, 0.1), leafMat); lf.position.set(0, -0.2 + k * 0.25, 0); lf.rotation.set(0, k * 2.1, 0.35); s2.add(lf); }
  const tubers = [[-1.8, -3.6, 0.2], [1.6, -3.9, 0.1], [0.2, -4.3, 0.3], [2.6, -3.3, 0.2]].map(([x, y, z], i) => { const t = new THREE.Mesh(blobGeo(0.55, { seg: 22, amp: 0.12, sx: 1.4, sy: 0.9, seed: i }), tuberMat); t.position.set(x, y, z); t.userData.pick = 'tuber: a swollen underground stem storing starch'; s2.add(t); const st2 = new THREE.Mesh(new THREE.TubeGeometry(curve([V(0, -2.2, 0), V(x * 0.5, y + 0.6, z), V(x, y, z)]), 20, 0.03, 5), stemMat); s2.add(st2); return t; });
  const sprout = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.6, 6), bioMat({ color: 0xb8d070 })); sprout.position.copy(tubers[3].position).add(V(0.4, 0.5, 0)); sprout.rotation.z = -0.5; sprout.userData.pick = 'shoot growing from an "eye": a new, genetically identical plant'; s2.add(sprout);
  lab('Potato tubers: each can grow into a new, identical plant', V(X[2], 2.6, 0), { kind: 'title' });

  /* 3 — yeast budding (microscopic) */
  const s3 = st(3);
  const yMat = membraneMat(0xe8d49a, 0.55, 0.4); const yNuc = bioMat({ color: 0x8a6ab0 });
  const yeast = new THREE.Mesh(blobGeo(1.5, { seg: 36, amp: 0.04, sy: 1.15 }), yMat); yeast.position.set(-0.8, 0, 0); yeast.userData.pick = 'yeast cell (a single-celled fungus)'; s3.add(yeast);
  const bud = new THREE.Mesh(blobGeo(0.8, { seg: 28, amp: 0.04 }), yMat); bud.position.set(1.15, 0.9, 0); bud.userData.pick = 'bud: grows and separates as a genetically identical cell'; s3.add(bud);
  const n1 = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), yNuc); n1.position.set(-0.4, 0.3, 0.6); s3.add(n1);
  const n2 = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 10), yNuc); n2.position.set(1.1, 0.9, 0.35); s3.add(n2);
  lab('Yeast: budding (asexual) · cell about 5 µm', V(X[3], 2.9, 0), { kind: 'title' });
  lab('Yeast can also reproduce sexually', V(X[3], -2.4, 0), { kind: 'small' });

  /* 4 — binary fission in bacteria: NOT mitosis */
  const s4 = st(4);
  const bA = bacterium({ L: 3.2, R: 0.75, plasmids: 1, low, seed: 3 }); bA.group.position.set(-1.9, 0.4, 0); s4.add(bA.group);
  const bB = bacterium({ L: 3.2, R: 0.75, plasmids: 1, low, seed: 5 }); bB.group.position.set(1.4, 0.4, 0); s4.add(bB.group);
  const pinch = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.05, 8, 32), bioMat({ color: 0xa89040 })); pinch.position.set(-0.25, 0.4, 0); pinch.rotation.y = Math.PI / 2; pinch.userData.pick = 'the cell splits in two'; s4.add(pinch);
  lab('Bacteria: binary fission (not mitosis: bacteria have no nucleus) · about 2 µm', V(X[4], 2.6, 0), { kind: 'title' });
  lab('DNA loop copied, then the cell splits into two identical cells', V(X[4], -1.4, 0), { kind: 'small' });

  /* 5 — organisms that use both */
  const s5 = st(5); ground(s5, 12);
  const capMat = bioMat({ color: 0xb87a4a, roughness: 0.6 });
  const mush = new THREE.Group(); mush.position.set(-3.5, -2.0, 0); s5.add(mush);
  const capG = new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2); const cap = new THREE.Mesh(capG, capMat); cap.scale.set(1, 0.6, 1); cap.position.y = 1.6; mush.add(cap);
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 1.6, 12), bioMat({ color: 0xeedcbc })); stalk.position.y = 0.8; mush.add(stalk);
  mush.traverse(o => { o.userData.pick = 'fungus: spores by sexual reproduction (genetic variation) and by asexual reproduction'; });
  const bulb = new THREE.Group(); bulb.position.set(0.5, -2.0, 0); s5.add(bulb);
  const bulbM = new THREE.Mesh(blobGeo(0.5, { seg: 20, amp: 0.05, sy: 1.2 }), bioMat({ color: 0xd9c08a })); bulbM.position.y = -0.3; bulb.add(bulbM);
  const dstem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.6, 6), stemMat); dstem.position.y = 1.2; bulb.add(dstem);
  const flower = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.6, 12, 1, true), bioMat({ color: 0xf2c14e, side: THREE.DoubleSide })); flower.position.set(0.1, 2.5, 0); flower.rotation.z = 1.2; bulb.add(flower);
  bulb.traverse(o => { o.userData.pick = 'plant (daffodil): seeds by sexual reproduction, new bulbs by asexual reproduction'; });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.05, 8, 48), bioMat({ color: 0xc86a8a })); ring.position.set(4.2, 0.6, 0); ring.userData.pick = 'malaria parasite life cycle'; s5.add(ring);
  lab('Malaria parasite: sexual in the mosquito, asexual in the human host', V(X[5] + 4.2, 2.5, 0), { kind: 'small' });
  lab('mosquito', V(X[5] + 4.2, 2.0, 0), { kind: 'small' }); lab('human', V(X[5] + 4.2, -0.8, 0), { kind: 'small' });
  lab('Some organisms use both sexual and asexual reproduction', V(X[5], 4.0, 0), { kind: 'title' });

  const M = new THREE.Matrix4(), P = V(), Q = new THREE.Quaternion(), Sc = V(1, 1, 1), up = V(0, 0, 1);
  const TEXT = ['A sperm cell reaches the egg in the oviduct', 'The nuclei fuse: 23 + 23 chromosomes', 'A zygote: diploid, 46 chromosomes (23 pairs) · it divides by mitosis to form an embryo'];
  function apply(dt) {
    if (S.playing) S.T += dt;
    if (Math.abs(S.fert - S.target) > 1e-3) S.fert += Math.sign(S.target - S.fert) * Math.min(Math.abs(S.target - S.fert), dt * 0.6);
    const f = S.fert;
    for (let i = 0; i < NS; i++) {
      const s = sp[i]; const reach = s.win ? 1.5 - 0.25 * smooth(0, 1, f) : s.r + 0.3 * Math.sin(S.T * s.w + s.ph);
      P.copy(s.d).multiplyScalar(reach).add(egg.position); const dir = s.d.clone().negate();
      Q.setFromUnitVectors(up, dir).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.sin(S.T * 9 * s.w + s.ph) * 0.25));
      Sc.setScalar(s.win && f > 0.6 ? Math.max(0.001, 1 - (f - 0.6) * 2.5) : 1); M.compose(P, Q, Sc); heads.setMatrixAt(i, M); tails.setMatrixAt(i, M);
    }
    heads.instanceMatrix.needsUpdate = tails.instanceMatrix.needsUpdate = true;
    sNuc.position.copy(egg.position).addScaledVector(sp[0].d, 1.2 - 0.9 * smooth(0.3, 1.2, f)); sNuc.visible = f > 0.3 && f < 1.4;
    eNuc.position.set(-0.7 + 0.15 * smooth(0.6, 1.2, f), 0.2, 0.9);
    zyg.visible = f > 1.2; zyg.scale.setScalar(smooth(1.2, 2, f) * 0.9 + 0.1); zLab.visible = f > 1.5;
    setLabelText(fertLab, TEXT[clamp(Math.round(f), 0, 2)]);
    bud.scale.setScalar(0.85 + 0.15 * Math.sin(S.T * 0.5));
  }
  apply(0);
  const env = {
    group, fog, background: 0x041011, minDistance: 2, maxDistance: 90, near: 0.05, far: 400,
    legend: [{ label: 'Egg / zygote', color: GPAL.egg }, { label: 'Sperm', color: GPAL.sperm }, { label: 'Plants (clones from runners and tubers)', color: GPAL.leaf }, { label: 'Bacterial DNA loop', color: 0xe8b04a }],
    legendNote: 'Stations are at different scales. Asexual reproduction: one parent, no fusion of gametes, offspring genetically identical (clones), produced by mitosis in eukaryotes.',
    views: {
      overview: { pos: [2, 3, 66], target: [2, 0, 0], fov: 50 },
      fertilisation: { pos: [X[0] + 0.8, 0.6, 10], target: [X[0] + 0.6, 0.3, 0], fov: 46 },
      runners: { pos: [X[1], 1.6, 10], target: [X[1], -1.2, 0], fov: 46 },
      tubers: { pos: [X[2], -0.6, 10], target: [X[2], -2.2, 0], fov: 46 },
      yeast: { pos: [X[3], 0.4, 7.5], target: [X[3], 0.2, 0], fov: 46 },
      bacteria: { pos: [X[4], 0.6, 7.5], target: [X[4], 0.4, 0], fov: 46 },
      both: { pos: [X[5], 0.8, 12], target: [X[5], 0.2, 0], fov: 46 }
    },
    anchors: anchors({ oviduct: [X[0] - 5.5, 1.6, -1], egg: [X[0] - 0.5, 1.3, 0.6], sperm: [X[0] - 3.0, 0.8, 0.3], zygote: [X[0] + 4.2, 1.2, 0.3], runner: [X[1] - 0.8, -1.6, 0.7], plantlet: [X[1] + 1.2, -0.9, 0.7], fruit: [X[1] - 2.4, -1.3, 0.9],
      tuber: [X[2] - 1.8, -3.2, 0.7], sprout: [X[2] + 3.0, -2.6, 0.4], yeast: [X[3] - 1.6, 1.0, 1.0], bud: [X[3] + 1.2, 1.7, 0.4], bacterium: [X[4] - 1.9, 1.2, 0.6], fission: [X[4] - 0.25, 1.2, 0], fungus: [X[5] - 3.5, -0.2, 0.6], bulb: [X[5] + 0.5, -2.2, 0.6], malaria: [X[5] + 4.2, 0.6, 0.2] }),
    update(dt) { apply(dt); },
    setOption(k, v) { if (k === 'fert') { S.target = clamp(+v, 0, 2); if (S.reduced) S.fert = S.target; } else if (k === 'playing') S.playing = !!v; else if (k === 'reduced') S.reduced = !!v; apply(0); },
    getState() { const k = clamp(Math.round(S.fert), 0, 2); return { fert: k, text: TEXT[k], eggN: 23, spermN: 23, zygote2n: 46, site: 'oviduct' }; },
    dispose() { }
  };
  env.camera = { stations: [{ label: 'Overview', view: 'overview' }, { label: 'Fertilisation', view: 'fertilisation' }, { label: 'Runners', view: 'runners' }, { label: 'Tubers', view: 'tubers' }, { label: 'Yeast', view: 'yeast' }, { label: 'Bacteria', view: 'bacteria' }, { label: 'Both types', view: 'both' }] };
  return env;
}
