/**
 * CP1 — Genetic organisation: a progressive journey  body → cell → nucleus → chromosome → DNA → gene  (V1.1).
 * Stations along x, each at its own magnification (labels and the panel state each scale, qualified as approximate):
 *   body (organism) → a body cell (~20 µm, varies) → the nucleus (~6 µm, varies) with uncondensed chromatin →
 *   karyotype board (46 condensed chromosomes in 23 pairs) → one chromosome → DNA double helix with a gene section.
 * The journey (option `journey`, 0–5) moves a status label to the current station and highlights the gene at step 6;
 * the app flies the camera to JOURNEY[i].view. The optional overview shows the whole hierarchy with five names only.
 *
 * Nucleus (V1.1): chromatin is drawn as fine, irregular threads distributed throughout the nucleus — one thread per
 * chromosome, 46 in all (23 in low-graphics mode, which the label says). Each thread wanders round its own region
 * (a simplified "territory") and the threads intermingle. Option `condense` (0–1) shows each chromosome coiling up
 * into a short, thick, two-chromatid chromosome, as happens before a cell divides.
 * Karyotype: chromosome numbers are hidden unless the chromosome inspector is opened (option `numbers`).
 * Options: journey, condense, numbers, sex ('XX' | 'XY'), tier.
 */
import { THREE, V, curve, backdrop, lightRig, anchors, labelSprite, setLabelText, bioMat, membraneMat, blobGeo, mitochondrion, rng, PAL, clamp } from './common.js';
import { buildHumanoid } from './humanoid.js';
import { GPAL, chromatidMesh, buildDNA } from './genkit.js';

/* relative lengths of human chromosomes 1–22, X, Y (approximate, from published lengths in Mb, scaled to chr 1 = 1) */
export const HUMAN_LENGTHS = [1, 0.98, 0.8, 0.77, 0.73, 0.69, 0.64, 0.58, 0.56, 0.54, 0.54, 0.54, 0.46, 0.43, 0.41, 0.36, 0.33, 0.32, 0.24, 0.26, 0.19, 0.2, 0.63, 0.23];
const CENTRO = [0.49, 0.39, 0.46, 0.27, 0.27, 0.35, 0.38, 0.32, 0.33, 0.3, 0.4, 0.27, 0.15, 0.15, 0.17, 0.41, 0.33, 0.21, 0.45, 0.43, 0.27, 0.3, 0.39, 0.22];
const X = { body: -30, cell: -14, nucleus: 0, karyo: 16, pack: 34 };
const HX = X.pack + 3.7; // the DNA helix at the end of the journey

/** The six steps of the journey: what is enlarged, and how it relates to the step before. */
export const JOURNEY = [
  { id: 'body', view: 'body', name: 'Human body', text: 'Your body is built from about 30 trillion cells.', more: 'Body about 1.7 m tall. Almost every cell contains a full set of genetic instructions. (Mature red blood cells are an exception: they have no nucleus.)' },
  { id: 'cell', view: 'cell', name: 'Cell', text: 'Inside almost every body cell is a nucleus.', more: 'A typical human body cell is roughly 10–30 µm across (about 20 µm here); sizes vary a lot between cell types.' },
  { id: 'nucleus', view: 'nucleus', name: 'Nucleus', text: 'The nucleus holds the genetic material: 46 chromosomes.', more: 'A typical nucleus is about 5–10 µm across (about 6 µm here). Between divisions the chromosomes are long, thin and spread out.' },
  { id: 'chromosome', view: 'chromosome', name: 'Chromosome', text: 'Each chromosome is one very long DNA molecule.', more: 'Shown coiled up (condensed), as it is just before a cell divides: two identical copies joined at the centre. The DNA is wound round proteins and coiled many times.' },
  { id: 'dna', view: 'dna', name: 'DNA', text: 'DNA is a double helix: two strands twisted together.', more: 'About 2 nm wide. Altogether there are about 2 metres of DNA in a typical human diploid nucleus.' },
  { id: 'gene', view: 'gene', name: 'Gene', text: 'A gene is a small section of DNA that codes for a protein.', more: 'The gold section is the gene: part of the same continuous molecule. Real genes are usually thousands of base pairs long.' }
];

export function buildGenome({ quality = 'high' } = {}) {
  const low = quality === 'low'; const R = rng(23);
  const group = new THREE.Group();
  backdrop(group, '#0d3539', '#020a0b');
  lightRig(group, { sky: 0xeafff8, ground: 0x10282a, keyPos: [6, 12, 14] });
  const fog = new THREE.FogExp2(0x031012, 0.006);
  const S = { sex: 'XX', journey: 0, condense: 0, condenseTarget: 0, numbers: false, tier: 'higher' };
  const lab = (t, p, o) => { const l = labelSprite(t, o); l.position.copy(p); group.add(l); return l; };
  const zoom = (a, b) => { const g = new THREE.BufferGeometry().setFromPoints([a, b]); const l = new THREE.Line(g, new THREE.LineDashedMaterial({ color: 0xf2c14e, dashSize: 0.3, gapSize: 0.2, transparent: true, opacity: 0.6 })); l.computeLineDistances(); group.add(l); };

  /* body */
  const body = new THREE.Group(); body.position.set(X.body, 0.6, 0); body.scale.setScalar(0.42); group.add(body);
  buildHumanoid(body, { low, skinOpacity: 0.3 });
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), new THREE.MeshBasicMaterial({ color: 0xf2c14e, transparent: true, opacity: 0.6 })); hl.position.set(X.body - 1.36, -0.3, 0.25); hl.userData.pick = 'one cell (enlarged in the next step)'; group.add(hl);
  lab('Human body', V(X.body, 5.2, 0), { kind: 'title', key: 'body' });
  lab('about 1.7 m tall', V(X.body, -5.2, 0), { kind: 'small', key: 'body-size' });
  zoom(hl.position, V(X.cell - 4.4, 0, 0));

  /* a body cell (cut-away), nucleus inside */
  const cell = new THREE.Group(); cell.position.x = X.cell; group.add(cell);
  const cm = new THREE.Mesh(new THREE.SphereGeometry(4, 48, 32, 0, Math.PI * 2, 0, Math.PI), membraneMat(GPAL.membrane, 0.18, 0.5)); cm.userData.pick = 'cell membrane'; cm.renderOrder = 5; cell.add(cm);
  const cyto = new THREE.Mesh(new THREE.SphereGeometry(3.9, 32, 24), new THREE.MeshStandardMaterial({ color: GPAL.cytoplasm, transparent: true, opacity: 0.18, depthWrite: false })); cyto.userData.pick = 'cytoplasm'; cell.add(cyto);
  const nuc = new THREE.Mesh(new THREE.SphereGeometry(1.6, 40, 28), membraneMat(GPAL.envelope, 0.45, 0.45)); nuc.position.set(0.3, 0.2, 0.5); nuc.userData.pick = 'nucleus: contains the genetic material'; cell.add(nuc);
  const mm = { outer: membraneMat(PAL.mito || 0xe39a5a, 0.5, 0.4), inner: bioMat({ color: 0xffc98a, side: THREE.DoubleSide }) };
  [[-2.2, 1.2, 0.8, 0.4], [2.0, -1.6, 1.0, -0.6], [-1.2, -2.2, -0.5, 1.2], [2.3, 1.6, -0.8, 0.9]].forEach(([x, y, z, r]) => { const m = mitochondrion(1.1, mm); m.position.set(x, y, z); m.rotation.set(r, r * 0.5, r * 1.3); m.traverse(o => { o.userData.pick = 'mitochondrion'; }); cell.add(m); });
  lab('Body cell', V(X.cell, 4.8, 0), { kind: 'title', key: 'cell' });
  lab('nucleus', V(X.cell + 0.3, 2.2, 0.6), { key: 'cell-nucleus' });
  lab('about 20 µm across (cell sizes vary)', V(X.cell, -4.6, 0), { kind: 'small', key: 'cell-size' });
  zoom(V(X.cell + 1.9, 0.2, 0.5), V(X.nucleus - 4.2, 0, 0));

  /* the nucleus: envelope cut open; fine, irregular chromatin threads distributed throughout (one per chromosome) */
  const ng = new THREE.Group(); ng.position.x = X.nucleus; group.add(ng);
  const env1 = new THREE.Mesh(new THREE.SphereGeometry(3.6, 48, 32, Math.PI * 0.15, Math.PI * 1.7), membraneMat(GPAL.envelope, 0.3, 0.5)); env1.material.side = THREE.DoubleSide; env1.rotation.y = Math.PI / 2; env1.userData.pick = 'nuclear envelope (double membrane with pores)'; ng.add(env1);
  const nucleolus = new THREE.Mesh(blobGeo(0.6, { seg: 24, amp: 0.15 }), bioMat({ color: 0x8a5a7a, roughness: 0.7 })); nucleolus.position.set(0.8, -0.6, -0.4); nucleolus.userData.pick = 'nucleolus (makes ribosome parts; beyond GCSE)'; ng.add(nucleolus);
  const NTHREADS = low ? 23 : 46;
  const shades = [0x7fd3c2, 0x63bfae, 0x9be0cf, 0x55a99a].map(c => bioMat({ color: c, roughness: 0.75, mottle: 0.35, transparent: true, opacity: 1 }));
  const threads = [], condensed = new THREE.Group(); ng.add(condensed);
  const kmatN = bioMat({ color: 0x8fd8c8, roughness: 0.6, mottle: 0.3 });
  for (let k = 0; k < NTHREADS; k++) {
    // territory centre: spread through the whole nucleus (not just near the edge)
    let c; do { c = V(R() * 2 - 1, R() * 2 - 1, R() * 2 - 1).multiplyScalar(2.7); } while (c.length() > 2.7 || c.distanceTo(V(0.8, -0.6, -0.4)) < 0.8);
    const pts = []; let p = c.clone(); let dir = V(R() - 0.5, R() - 0.5, R() - 0.5).normalize();
    const L = 60 + Math.floor(HUMAN_LENGTHS[k % 23] * 50); // longer chromosomes → longer threads
    for (let i = 0; i < L; i++) {
      dir.add(V(R() - 0.5, R() - 0.5, R() - 0.5).multiplyScalar(1.1)).add(c.clone().sub(p).multiplyScalar(0.18)).normalize();
      p = p.clone().add(dir.clone().multiplyScalar(0.16)); if (p.length() > 3.25) p.setLength(3.25);
      pts.push(p);
    }
    const geo = new THREE.TubeGeometry(curve(pts), low ? L : L * 2, low ? 0.026 : 0.02, low ? 3 : 4, false);
    const m = new THREE.Mesh(geo, shades[k % shades.length]); m.userData.pick = 'chromatin: a long, thin chromosome (DNA wound round proteins), spread out between divisions'; ng.add(m); threads.push(m);
    // the same chromosome condensed (two sister chromatids), at the centre of its region; hidden until `condense`
    const len = 0.28 + 0.5 * HUMAN_LENGTHS[k % 23]; const pair = new THREE.Group(); pair.position.copy(c);
    for (const s of [-1, 1]) { const ct = chromatidMesh({ L: len, r: 0.055, centromere: CENTRO[k % 23], low: true, mat: kmatN, segments: [{ from: 0, to: 1, origin: 'M' }] }); ct.material = kmatN; ct.position.x = s * 0.05; ct.rotation.z = -s * 0.1; pair.add(ct); }
    pair.rotation.set(R() * 3, R() * 3, R() * 3); pair.userData.full = 1; pair.traverse(o => { o.userData.pick = 'a condensed chromosome: two identical chromatids (the DNA was copied before division)'; });
    condensed.add(pair);
  }
  condensed.visible = false;
  lab('Nucleus', V(X.nucleus, 4.4, 0), { kind: 'title', key: 'nucleus' });
  lab('chromosomes: long, thin threads', V(X.nucleus - 1.3, 1.3, 1.6), { key: 'chromatin' });
  lab('nuclear envelope', V(X.nucleus - 3.0, -1.6, 1.2), { kind: 'small', key: 'envelope' });
  lab('nucleolus', V(X.nucleus + 0.8, -0.6, 0.3), { kind: 'small', key: 'nucleolus', tier: 'adv' });
  lab('about 6 µm across (varies)', V(X.nucleus, -4.2, 0), { kind: 'small', key: 'nuc-size' });
  lab(low ? 'Simplified model: 23 of the 46 chromosome threads shown, much shorter and thicker than real chromatin' : 'Simplified model: 46 threads, one per chromosome (real chromatin is far finer and longer)', V(X.nucleus, -4.9, 0), { kind: 'small', key: 'nuc-model' });
  const condLab = lab('', V(X.nucleus, 3.7, 0), { kind: 'status', key: 'condense' });
  zoom(V(X.nucleus + 3.6, 0, 0), V(X.karyo - 5.6, 0, 0));

  /* karyotype board: 23 pairs, each chromosome drawn condensed (two sister chromatids) */
  const kb = new THREE.Group(); kb.position.set(X.karyo, 0, 0); group.add(kb);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 8.4), new THREE.MeshStandardMaterial({ color: 0x0c2a2c, roughness: 0.9 })); board.position.z = -0.4; board.userData.pick = 'karyotype: a person\'s chromosomes arranged in pairs'; kb.add(board);
  const kmat = bioMat({ color: 0xd9c9a3, roughness: 0.6, mottle: 0.35, mottleScale: 6 }); const kmatX = bioMat({ color: 0xe7b16a, roughness: 0.6, mottle: 0.35, mottleScale: 6 });
  const slots = []; for (let i = 0; i < 23; i++) { const row = i < 5 ? 0 : i < 12 ? 1 : i < 18 ? 2 : 3; const inRow = [5, 7, 6, 5][row]; const idx = i - [0, 5, 12, 18][row]; slots.push(V((idx - (inRow - 1) / 2) * 1.55, 2.9 - row * 2.1, 0)); }
  const sexPair = []; const numLabels = [];
  const makeChromo = (len, cen, m) => { const g = new THREE.Group(); const L = 1.5 * len; for (const s of [-1, 1]) { const ct = chromatidMesh({ L, r: 0.08, centromere: cen, low: true, mat: m, segments: [{ from: 0, to: 1, origin: 'M' }] }); ct.material = m; ct.position.x = s * 0.075; ct.rotation.z = -s * 0.06; g.add(ct); } return g; };
  slots.forEach((p, i) => {
    for (const s of [-1, 1]) {
      const isSex = i === 22; const gi = isSex && s > 0 ? 23 : i;
      const g = makeChromo(HUMAN_LENGTHS[gi], CENTRO[gi], isSex ? kmatX : kmat); g.position.copy(p).add(V(s * 0.3, 0.15, 0)); g.traverse(o => { o.userData.pick = isSex ? 'sex chromosomes (pair 23)' : `chromosome pair ${i + 1}`; }); kb.add(g);
      if (isSex) sexPair.push(g);
    }
    // chromosome numbers: only when the chromosome inspector is opened (option `numbers`)
    const l = labelSprite(i === 22 ? 'XX' : String(i + 1), { kind: 'small', key: 'chrNum', priority: -5 }); l.position.copy(p).add(V(0, -0.85, 0.1)); kb.add(l); numLabels.push(l); if (i === 22) sexPair.push(l);
  });
  const sexX2 = makeChromo(HUMAN_LENGTHS[22], CENTRO[22], kmatX); sexX2.position.copy(slots[22]).add(V(0.3, 0.15, 0)); kb.add(sexX2);
  lab('46 chromosomes in 23 pairs', V(X.karyo, 4.7, 0), { kind: 'title', key: 'karyotype' });
  const sexLab = lab('', V(X.karyo + 4.3, -4.6, 0), { key: 'sex' });
  lab('one pair', slots[0].clone().add(V(X.karyo - 0.9, 0.9, 0.2)), { kind: 'small', key: 'pair' });
  zoom(V(X.karyo + 5.8, 0, 0), V(X.pack - 5.5, 0, 0));

  /* one chromosome → (coiled fibre → DNA wound round proteins: supporting detail) → DNA double helix with a gene */
  const pk = new THREE.Group(); pk.position.x = X.pack; group.add(pk);
  const big = makeChromo(2.2, 0.38, kmat); big.position.set(-4.2, 0.6, 0); big.traverse(o => { o.userData.pick = 'a chromosome (condensed before division): one DNA molecule, copied, so two chromatids'; }); pk.add(big);
  const coilPts = []; for (let i = 0; i < 260; i++) { const t = i / 259; const a = t * Math.PI * 2 * 9; coilPts.push(V(-1.6 + Math.cos(a) * 0.32, 2.4 - t * 4.6, Math.sin(a) * 0.32)); }
  const coil = new THREE.Mesh(new THREE.TubeGeometry(curve(coilPts), low ? 300 : 600, 0.09, 6, false), kmat); coil.userData.pick = 'coiled fibre (DNA and proteins)'; pk.add(coil);
  const beads = new THREE.Group(); beads.position.set(1.1, 0, 0); pk.add(beads);
  const histMat = bioMat({ color: 0x9a7ac8, roughness: 0.55 }); const dnaMat = bioMat({ color: 0x6fc6d8, roughness: 0.5 });
  const linker = []; for (let k = 0; k < 6; k++) { const c = V(Math.sin(k * 1.3) * 0.3, 2.0 - k * 0.8, 0); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.3, 18), histMat); h.position.copy(c); h.rotation.x = Math.PI / 2; h.rotation.z = k * 0.6; h.userData.pick = 'proteins that DNA winds around (histones: beyond GCSE)'; beads.add(h); for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI * 3.4; linker.push(c.clone().add(V(Math.cos(a) * 0.32, Math.sin(a) * 0.32, (i / 20 - 0.5) * 0.35))); } }
  const wrap = new THREE.Mesh(new THREE.TubeGeometry(curve(linker), 400, 0.035, 5, false), dnaMat); wrap.userData.pick = 'DNA wound round proteins'; beads.add(wrap);
  const GENE = [7, 17];
  const helix = buildDNA({ seq: 'TACATGGCTAAAGGCTTCCATGACG', quality }); helix.group.position.set(3.7, 0.3, 0); helix.group.scale.setScalar(0.9); pk.add(helix.group);
  helix.group.traverse(o => { if (o.isMesh || o.isInstancedMesh) o.userData.pick = o.userData.pick || 'DNA double helix'; });
  lab('Chromosome', V(X.pack - 4.2, 3.4, 0), { kind: 'title', key: 'chromosome' });
  lab('coiled fibre', V(X.pack - 1.6, 2.9, 0), { kind: 'small', key: 'fibre' });
  lab('DNA wound round proteins', V(X.pack + 1.1, 2.9, 0), { kind: 'small', key: 'wound' });
  lab('histone proteins', V(X.pack + 1.6, -2.4, 0), { kind: 'small', key: 'histone', tier: 'adv' });
  lab('DNA double helix', V(HX, 4.0, 0), { kind: 'title', key: 'dna' });
  const geneLab = lab('gene: a section of the DNA', V(HX - 1.3, 0.3 + (GENE[0] + GENE[1] - 25) / 2 * 0.34 * 0.9, 0.4), { key: 'gene' });
  lab('About 2 m of DNA in a typical human diploid nucleus', V(X.pack, 5.0, 0), { kind: 'title', key: 'pack-title' });
  const coneMat = new THREE.MeshBasicMaterial({ color: 0xf2c14e });
  for (const [a, b] of [[-3.6, -2.1], [-1.1, 0.6], [1.6, 3.0]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.4, 10), coneMat); c.position.set(X.pack + (a + b) / 2, -2.8, 0); c.rotation.z = -Math.PI / 2; group.add(c); }

  /* journey status label: moves to the station being enlarged */
  const STATION_TOP = { body: V(X.body, 6.4, 0), cell: V(X.cell, 6.0, 0), nucleus: V(X.nucleus, 5.6, 0), chromosome: V(X.pack - 4.2, 4.6, 0), dna: V(HX, 5.1, 0), gene: V(HX, 5.1, 0) };
  const jLab = lab('', STATION_TOP.body, { kind: 'status', key: 'journey' });

  function applySex() {
    const xy = S.sex === 'XY';
    sexX2.visible = !xy; sexPair[1].visible = xy; // paternal Y replaces the second X
    setLabelText(sexPair[2], S.sex);
    setLabelText(sexLab, xy ? 'XY: male (the Y chromosome is much smaller)' : 'XX: female');
  }
  function applyJourney() {
    const j = JOURNEY[S.journey];
    setLabelText(jLab, `${S.journey + 1}/6 · ${j.text}`); jLab.position.copy(STATION_TOP[j.id]);
    helix.setGene(S.journey === 5 || S.geneAlways ? GENE : null); geneLab.visible = S.journey === 5 || !!S.geneAlways;
  }
  function applyNumbers() { numLabels.forEach(l => { l.visible = S.numbers; }); }
  function applyCondense() {
    const c = S.condense, th = 1 - clamp((c - 0.15) / 0.55, 0, 1);
    shades.forEach(m => { m.opacity = th; m.depthWrite = th > 0.95; });
    threads.forEach(t => { t.visible = th > 0.02; });
    const k = clamp((c - 0.3) / 0.7, 0, 1); condensed.visible = k > 0.01;
    condensed.children.forEach(p => p.scale.setScalar(0.25 + 0.75 * k));
    setLabelText(condLab, S.condenseTarget > 0.5 ? (k > 0.95 ? 'Before division: each chromosome is short and thick (two copies joined)' : 'Chromosomes coiling up…') : '');
  }
  sexPair[1].visible = false; applySex(); applyJourney(); applyNumbers(); applyCondense();
  const env = {
    group, fog, background: 0x031012, minDistance: 2, maxDistance: 90, near: 0.05, far: 400,
    legend: [{ label: 'Chromatin (uncondensed chromosomes)', color: 0x7fd3c2 }, { label: 'Nuclear envelope', color: GPAL.envelope }, { label: 'Condensed chromosomes', color: 0xd9c9a3 }, { label: 'Sex chromosomes on the board', color: 0xe7b16a }, { label: 'Gene section of the DNA', color: GPAL.gene }],
    legendNote: 'Each station is drawn at a different magnification: body (m) → cell (µm) → nucleus → chromosome → DNA (nm). Sizes are approximate and vary between cells.',
    views: {
      overview: { pos: [2, 4, 62], target: [2, 0, 0], fov: 50 },
      body: { pos: [X.body + 1, 0.6, 14], target: [X.body, 0.4, 0], fov: 45, focus: [X.body, 0.4, 0, 3.2] },
      cell: { pos: [X.cell + 1, 1.2, 12], target: [X.cell, 0, 0], fov: 45, focus: [X.cell, 0, 0, 3.4] },
      nucleus: { pos: [X.nucleus + 2.4, 1.2, 10.5], target: [X.nucleus, 0, 0], fov: 45, focus: [X.nucleus, 0, 0, 3.0] },
      karyotype: { pos: [X.karyo, 0.2, 12], target: [X.karyo, -0.1, 0], fov: 45, focus: [X.karyo, 0.3, 0, 3.4] },
      sex: { pos: [X.karyo + 3.6, -3.4, 4.6], target: [X.karyo + 3.6, -3.4, 0], fov: 44 },
      chromosome: { pos: [X.pack - 4.0, 0.8, 7.5], target: [X.pack - 4.2, 0.7, 0], fov: 45, focus: [X.pack - 4.2, 0.6, 0, 1.4] },
      dna: { pos: [HX - 0.6, 0.6, 8.0], target: [HX, 0.4, 0], fov: 45, focus: [HX, 0.3, 0, 1.4] },
      gene: { pos: [HX - 1.6, 0.4, 6.8], target: [HX - 0.4, 0.3, 0], fov: 45, focus: [HX, 0.3, 0, 1.1] },
      packaging: { pos: [X.pack, 0.6, 11.5], target: [X.pack, 0.4, 0], fov: 45 }
    },
    anchors: anchors({ body: [X.body - 1.36, -0.3, 0.4], cell: [X.cell + 2.9, 2.6, 1.4], membrane: [X.cell - 3.2, -2.2, 1.6], cytoplasm: [X.cell - 2.2, 0.4, 2.4], nucleus: [X.cell + 0.3, 1.9, 0.6], chromatin: [X.nucleus - 1.2, 1.1, 1.3], envelope: [X.nucleus - 3.3, -1.2, 0.8], nucleolus: [X.nucleus + 0.8, -0.6, 0.4],
      karyotype: [X.karyo - 4.6, 2.9, 0.2], pair1: slots[0].clone().add(V(X.karyo, 0.7, 0.2)), sexChromosomes: slots[22].clone().add(V(X.karyo, 0.6, 0.2)), chromosome: [X.pack - 4.2, 1.6, 0.3], fibre: [X.pack - 1.6, 0, 0.4], wound: [X.pack + 1.1, 0.4, 0.4], dna: [HX, -1.0, 0.8], gene: [HX, 1.0, 0.8] }),
    update(dt) {
      if (Math.abs(S.condense - S.condenseTarget) > 1e-3) { S.condense += Math.sign(S.condenseTarget - S.condense) * Math.min(Math.abs(S.condenseTarget - S.condense), dt * (S.reduced ? 10 : 0.35)); applyCondense(); }
    },
    setOption(k, v) {
      if (k === 'sex') { S.sex = v === 'XY' ? 'XY' : 'XX'; applySex(); }
      else if (k === 'journey') { S.journey = clamp(+v | 0, 0, JOURNEY.length - 1); applyJourney(); }
      else if (k === 'gene') { S.geneAlways = !!v; applyJourney(); }
      else if (k === 'numbers') { S.numbers = !!v; applyNumbers(); }
      else if (k === 'condense') { S.condenseTarget = v ? 1 : 0; if (S.reduced) { S.condense = S.condenseTarget; applyCondense(); } }
      else if (k === 'reduced') S.reduced = !!v;
      else if (k === 'tier') S.tier = v;
    },
    getState() {
      const j = JOURNEY[S.journey];
      return { sex: S.sex, chromosomes: 46, pairs: 23, autosomePairs: 22, sexChromosomes: S.sex, journey: S.journey, journeyStep: j.name, journeyText: j.text, journeyMore: j.more,
        threadsShown: NTHREADS, condensed: S.condense > 0.95, numbers: S.numbers };
    },
    dispose() { }
  };
  /* camera direction: one specimen per station, each framed on its own (explicit scale change between stations);
     the journey control drives the timeline; 'overview' keeps the whole hierarchy in one view */
  const geneBox = () => { const yc = 0.3 + (GENE[0] + GENE[1] - 25) / 2 * 0.34 * 0.9, hl = (GENE[1] - GENE[0]) * 0.34 * 0.9 / 2 + 0.2; return new THREE.Box3(V(HX - 2.6, yc - hl, -1), V(HX + 1.0, yc + hl, 1)); };
  const T = {
    body: { objs: () => [body], label: 'the human body', scale: 'organism' },
    cell: { objs: () => [cell], label: 'a body cell', scale: 'cell' },
    nucleus: { objs: () => [ng], label: 'the nucleus', scale: 'organelle', solid: false },
    karyotype: { objs: () => [board], label: 'the karyotype', scale: 'organelle', fill: 0.82 },
    sex: { objs: () => [...sexPair.slice(0, 2), sexX2], label: 'the sex chromosomes', scale: 'organelle', fill: 0.5 },
    chromosome: { objs: () => [big], label: 'one chromosome', scale: 'organelle', fill: 0.62 },
    dna: { objs: () => [helix.group], label: 'the DNA double helix', scale: 'molecule' },
    gene: { box: geneBox, label: 'a gene', scale: 'molecule', fill: 0.7 },
    packaging: { objs: () => [pk], label: 'chromosome to DNA', scale: 'organelle' },
    hierarchy: { objs: () => [body, cell, ng, board, pk], label: 'the whole hierarchy', fill: 0.9, dir: [0.03, 0.06, 1] }
  };
  env.camera = {
    views: { body: 'body', cell: 'cell', nucleus: 'nucleus', karyotype: 'karyotype', sex: 'sex', chromosome: 'chromosome', dna: 'dna', gene: 'gene', packaging: 'packaging' },
    current: (view, stop) => (stop?.options?.journey != null ? JOURNEY[S.journey].view : null),
    target: k => T[k] || null,
    specimen: view => (T[view] ? view : 'hierarchy'),
    scaleOf: k => T[k]?.scale || null,
    presets: [
      { id: 'hier', label: 'Whole hierarchy (not to scale)', target: 'hierarchy' },
      ...JOURNEY.map(j => ({ id: j.id, label: j.name, target: j.view })),
      { id: 'karyo', label: 'Karyotype: 23 pairs', target: 'karyotype' }
    ]
  };
  return env;
}
