/**
 * CP9 — Genetic engineering: making human insulin in bacteria (HT steps), and a GM crop.
 * Workbench of stations, each a step, joined by arrows:
 *  0 the human insulin gene is a section of DNA from a human cell
 *  1 an enzyme (restriction enzyme) cuts the gene out, leaving short single-stranded "sticky ends"
 *  2 the SAME enzyme cuts open a plasmid (vector) from a bacterium, giving matching sticky ends
 *  3 another enzyme (ligase) joins the gene into the plasmid: recombinant DNA
 *  4 the plasmid is put into a bacterium; bacteria multiply and every copy carries the gene
 *  5 bacteria grown in a fermenter make human insulin, which is purified
 *  6 GM crop (separate example): a gene added to a plant cell at an early stage of development, e.g. pest resistance
 * The inserted gene is the coding sequence only (no introns): bacteria cannot remove introns (beyond GCSE).
 * Options: step (0–6, highlights a station).
 */
import { THREE, V, curve, backdrop, lightRig, anchors, labelSprite, setLabelText, bioMat, membraneMat, blobGeo, arrow, rng } from './common.js';
import { GPAL, plasmidRing, bacterium, leafletGeometry } from './genkit.js';

/** gcse: the AQA conceptual sequence (enzymes isolate the gene → vector → inserted at an early stage); name: Advanced Exploration wording. */
export const GE_STEPS = [
  { id: 'gene', gcse: 'The required gene: human insulin, a section of human DNA', name: 'The human insulin gene: a section of DNA from a human cell' },
  { id: 'cutGene', gcse: 'Enzymes are used to isolate (cut out) the gene', name: 'An enzyme (restriction enzyme) cuts the gene out, leaving sticky ends' },
  { id: 'cutPlasmid', gcse: 'A vector is cut open: a plasmid (a small ring of DNA)', name: 'The same enzyme cuts open a plasmid (the vector), leaving matching sticky ends' },
  { id: 'ligase', gcse: 'The gene is inserted into the vector', name: 'Ligase joins the gene into the plasmid: recombinant DNA' },
  { id: 'insert', gcse: 'The vector carries the gene into bacterial cells, which multiply', name: 'The plasmid is put into a bacterium, which multiplies' },
  { id: 'fermenter', gcse: 'The bacteria make human insulin', name: 'Bacteria in a fermenter make human insulin, which is purified' },
  { id: 'crop', gcse: 'GM crops: genes go into plant cells at an early stage', name: 'GM crops: a gene inserted into plant cells at an early stage, e.g. pest resistance' }
];
export const geName = (st, tier) => (tier === 'advanced' ? st.name : st.gcse);
const X = [-26, -17, -8, 1, 10, 19, 29];
export function buildBiotech({ quality = 'high' } = {}) {
  const low = quality === 'low'; const R = rng(77);
  const group = new THREE.Group();
  backdrop(group, '#103638', '#020a0b');
  lightRig(group, { sky: 0xeafff9, ground: 0x10282a, keyPos: [6, 12, 14] });
  const fog = new THREE.FogExp2(0x031012, 0.007);
  const S = { step: 0, T: 0, tier: 'higher' };
  const lab = (t, p, o) => { const l = labelSprite(t, o); l.position.copy(p); group.add(l); return l; };
  const st = i => { const g = new THREE.Group(); g.position.x = X[i]; group.add(g); return g; };
  const bench = new THREE.Mesh(new THREE.BoxGeometry(66, 0.4, 8), bioMat({ color: 0x1c3a3c, roughness: 0.8 })); bench.position.set(1.5, -2.6, 0); group.add(bench);
  const dnaMat = bioMat({ color: GPAL.backbone, roughness: 0.5 }), geneMat = bioMat({ color: GPAL.gene, roughness: 0.45 });
  const duplex = (g, x0, x1, y, mat, sticky = 0) => { for (const [dz, d] of [[0.12, sticky], [-0.12, -sticky]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, x1 - x0 - Math.abs(d), 8), mat); m.rotation.z = Math.PI / 2; m.position.set((x0 + x1) / 2 + d / 2, y, dz); g.add(m); } };

  /* 0 — human cell with chromosome; gene highlighted */
  const s0 = st(0);
  const hc = new THREE.Mesh(new THREE.SphereGeometry(2.4, 40, 28), membraneMat(GPAL.membrane, 0.2, 0.5)); hc.userData.pick = 'human cell'; s0.add(hc);
  const hn = new THREE.Mesh(new THREE.SphereGeometry(1.1, 28, 20), membraneMat(GPAL.envelope, 0.4, 0.4)); s0.add(hn);
  duplex(s0, -2.8, -1.0, 2.9, dnaMat); duplex(s0, -1.0, 1.0, 2.9, geneMat); duplex(s0, 1.0, 2.8, 2.9, dnaMat);
  lab('human DNA: the insulin gene (gold)', V(X[0], 3.7, 0), { key: 'ge-gene', priority: 4 });

  /* 1 — restriction enzyme cutting out the gene */
  const s1 = st(1);
  duplex(s1, -3.2, -1.25, 0.6, dnaMat, 0.0); duplex(s1, -0.95, 0.95, 0.6, geneMat, 0.3); duplex(s1, 1.25, 3.2, 0.6, dnaMat, 0.0);
  const enzMat = bioMat({ color: 0xe0604f, roughness: 0.5 });
  const enz = [-1.1, 1.1].map(x => { const e = new THREE.Mesh(blobGeo(0.45, { seg: 18, amp: 0.15, seed: x }), enzMat); e.position.set(x, 1.15, 0.2); e.userData.pick = 'restriction enzyme: cuts DNA at a specific base sequence'; s1.add(e); return e; });
  lab('sticky ends: short single-stranded bases', V(X[1], -0.6, 0.3), { kind: 'small', key: 'ge-ends', tier: 'adv' });
  lab('the gene, cut out by enzymes', V(X[1], 1.6, 0.3), { key: 'ge-cut', priority: 4 });

  /* 2 — plasmid cut with the same enzyme */
  const s2 = st(2);
  const pl = plasmidRing({ R: 1.6, tube: 0.06, gap: [-0.35, 0.35], marker: [2.4, 3.0], low }); pl.rotation.z = Math.PI / 2; s2.add(pl);
  const e2 = new THREE.Mesh(blobGeo(0.45, { seg: 18, amp: 0.15, seed: 3 }), enzMat); e2.position.set(0, 2.3, 0.2); e2.userData.pick = 'the same restriction enzyme'; s2.add(e2);
  lab('vector: a plasmid (a small ring of bacterial DNA)', V(X[2], -2.0, 0.3), { key: 'ge-plasmid', priority: 4 });

  /* 3 — ligase joins: recombinant plasmid */
  const s3 = st(3);
  const rp = plasmidRing({ R: 1.6, tube: 0.06, insert: [-0.45, 0.45], marker: [2.4, 3.0], low }); rp.rotation.z = Math.PI / 2; s3.add(rp);
  const lig = new THREE.Mesh(blobGeo(0.4, { seg: 18, amp: 0.12, seed: 8 }), bioMat({ color: 0x5fd6c4 })); lig.position.set(0.75, 1.55, 0.3); lig.userData.pick = 'ligase: joins the DNA backbones'; s3.add(lig);
  lab('the gene inserted into the vector', V(X[3], -2.0, 0.3), { key: 'ge-recomb', priority: 4 });

  /* 4 — bacteria with recombinant plasmid, multiplying */
  const s4 = st(4);
  const bacs = []; for (let i = 0; i < 4; i++) { const b = bacterium({ L: 2.2, R: 0.5, plasmids: 2, low: true, seed: i + 2 }); b.group.position.set((i % 2 - 0.5) * 2.6, (Math.floor(i / 2) - 0.3) * 1.6, 0); b.group.rotation.z = (R() - 0.5) * 0.6; b.plasmids.forEach(p => p.traverse(o => { if (o.material) o.material = geneMat; })); s4.add(b.group); bacs.push(b.group); }
  lab('bacteria with the gene multiply', V(X[4], -1.9, 0.3), { key: 'ge-bact', priority: 4 });

  /* 5 — fermenter */
  const s5 = st(5);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 4, 32, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xd8e8f0, transparent: true, opacity: 0.3, roughness: 0.15, side: THREE.DoubleSide, depthWrite: false })); tank.position.y = 0.0; tank.userData.pick = 'fermenter: bacteria grown in large numbers'; s5.add(tank);
  const broth = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 3.0, 32), new THREE.MeshStandardMaterial({ color: 0xd8c070, transparent: true, opacity: 0.45, depthWrite: false })); broth.position.y = -0.45; s5.add(broth);
  const NB = low ? 40 : 90; const bm = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.06, 0.16, 2, 6), bioMat({ color: GPAL.bacteria }), NB); bm.userData.pick = 'genetically modified bacteria'; bm.frustumCulled = false; s5.add(bm);
  const bd = Array.from({ length: NB }, () => [R() * 6.28, Math.sqrt(R()) * 1.3, R() * 2.8 - 1.9, R()]);
  const vial = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.1, 16), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 })); vial.position.set(2.6, -1.8, 0.6); vial.userData.pick = 'purified human insulin (treats type 1 diabetes)'; s5.add(vial);
  const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.7, 16), bioMat({ color: GPAL.insulin, opacity: 0.8 })); ins.position.set(2.6, -2.0, 0.6); s5.add(ins);
  lab('human insulin', V(X[5] + 2.6, -0.9, 0.6), { key: 'ge-insulin', priority: 4 });

  /* 6 — GM crop */
  const s6 = st(6);
  const stemMat = bioMat({ color: GPAL.plantStem }), leafMat = bioMat({ color: GPAL.leaf, side: THREE.DoubleSide });
  for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set((i - 1) * 1.6, -2.4, 0); s6.add(g); const stm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8), stemMat); stm.position.y = 1.6; g.add(stm); for (let k = 0; k < 5; k++) { const lf = new THREE.Mesh(leafletGeometry(1.2, 0.32, 3, 0.1), leafMat); lf.position.y = 0.6 + k * 0.5; lf.rotation.set(0, k * 2.4, 0.4); g.add(lf); } const cob = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.6, 4, 10), bioMat({ color: 0xf2c14e })); cob.position.set(0.25, 2.0, 0); cob.rotation.z = -0.4; g.add(cob); g.traverse(o => { o.userData.pick = 'GM crop plant (e.g. pest-resistant maize; model)'; }); }
  const pest = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.3, 3, 8), bioMat({ color: 0x8aa04a })); pest.position.set(1.9, 0.6, 0.4); pest.rotation.z = 1.3; pest.userData.pick = 'insect pest'; s6.add(pest);
  lab('benefits and concerns: see the panel', V(X[6], -2.0, 0.6), { key: 'ge-crop', priority: 4 });

  for (let i = 0; i < 5; i++) group.add(arrow(V(X[i] + 3.0, -1.6, 2.0), V(X[i + 1] - 3.0, -1.6, 2.0), 0xf2c14e, 0.05, 0.8));
  const titles = GE_STEPS.map((s, i) => lab(`${i + 1}. ${s.gcse}`, V(X[i], 4.6, 0), { kind: 'small', priority: 2, key: 'ge-title' }));
  const status = lab('', V(1.5, 7.0, 0), { kind: 'status' });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(3.9, 0.04, 6, 64), new THREE.MeshBasicMaterial({ color: 0xf2c14e, transparent: true, opacity: 0.7 })); halo.userData.noOcclude = true; group.add(halo);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = V(), Sc = V(1, 1, 1);
  function apply(dt = 0) {
    S.T += dt;
    halo.position.set(X[S.step], 0.6, -0.4);
    titles.forEach((t, i) => { t.userData.labelPriority = i === S.step ? 30 : 2; });
    setLabelText(status, `Step ${S.step + 1} of 7 · ${geName(GE_STEPS[S.step], S.tier)}`); titles.forEach((l, i) => setLabelText(l, `${i + 1}. ${geName(GE_STEPS[i], S.tier)}`));
    enz.forEach((e, i) => { e.position.y = 1.15 + 0.1 * Math.sin(S.T * 2 + i); });
    bd.forEach(([a, r, y, ph], i) => { P.set(Math.cos(a + S.T * 0.2) * r, y + 0.1 * Math.sin(S.T + ph * 6), Math.sin(a + S.T * 0.2) * r); Q.setFromAxisAngle(V(0, 0, 1), ph * 6 + S.T); M.compose(P, Q, Sc); bm.setMatrixAt(i, M); }); bm.instanceMatrix.needsUpdate = true;
  }
  apply();
  const env = {
    group, fog, background: 0x031012, minDistance: 2, maxDistance: 90, near: 0.05, far: 400,
    legend: [{ label: 'Human insulin gene', color: GPAL.gene }, { label: 'Bacterial plasmid DNA', color: GPAL.plasmid }, { label: 'Marker gene (enrichment)', color: 0xd8574a }, { label: 'Restriction enzyme', color: 0xe0604f }, { label: 'Ligase', color: 0x5fd6c4 }],
    legendNote: 'Schematic and not to scale. The plasmid is the vector here; viruses can also be vectors. Stations are numbered in order.',
    views: Object.fromEntries([['overview', { pos: [1.5, 3, 62], target: [1.5, 0.6, 0], fov: 50 }], ...GE_STEPS.map((s, i) => [s.id, { pos: [X[i], 1.2, 11], target: [X[i], 0.6, 0], fov: 46 }])]),
    anchors: anchors({ humanCell: [X[0] - 1.8, -1.2, 1.4], gene: [X[0], 2.9, 0.3], enzyme: [X[1] - 1.1, 1.6, 0.4], stickyEnd: [X[1] + 0.95, 0.6, 0.3], plasmid: [X[2] - 1.6, 0.2, 0.2], cutSite: [X[2], 1.6, 0.2], ligase: [X[3] + 0.75, 1.9, 0.4], recombinant: [X[3] - 1.6, 0, 0.2], bacteria: [X[4] - 1.3, 1.2, 0.5], fermenter: [X[5] - 1.5, 1.6, 0.2], insulin: [X[5] + 2.6, -1.6, 0.9], crop: [X[6] - 1.6, 1.0, 0.3], pest: [X[6] + 1.9, 0.8, 0.5] }),
    update(dt) { apply(dt); },
    setOption(k, v) { if (k === 'step') S.step = Math.max(0, Math.min(6, +v | 0)); else if (k === 'tier') S.tier = v; apply(); },
    getState() { return { step: S.step, stepId: GE_STEPS[S.step].id, name: geName(GE_STEPS[S.step], S.tier), sameEnzymeBothCuts: true, stickyEndsMatch: true, introns: false }; },
    dispose() { }
  };
  /* camera direction: each step's station fills the view (source DNA → gene cut out → vector → recombinant DNA →
     recipient bacteria → expression; GM crop); the row of stations is the optional Overview */
  const stations = [s0, s1, s2, s3, s4, s5, s6];
  // the whole station: its parts, the highlight ring and the step title above it
  const T = Object.fromEntries(GE_STEPS.map((g, i) => [g.id, { box: () => new THREE.Box3().setFromObject(stations[i]).union(new THREE.Box3(V(X[i] - 3.2, -1.9, -1.2), V(X[i] + 3.2, 4.9, 1.2))), label: geName(g, S.tier), fill: 0.86, solid: false }]));
  T.row = { objs: () => stations, label: 'all seven steps', fill: 0.92 };
  env.camera = {
    current: view => (view === 'overview' || GE_STEPS.some(g => g.id === view) ? GE_STEPS[S.step].id : null),
    target: k => T[k] || null,
    specimen: () => GE_STEPS[S.step].id,
    presets: [{ id: 'row', label: 'All steps in order (overview)', target: 'row' }, ...GE_STEPS.map((g, i) => ({ id: g.id, label: `${i + 1}. ${geName(g, 'higher')}`, target: g.id, options: { step: i } }))]
  };
  return env;
}
