/**
 * CP1 — The genome: from the body to the DNA. Five stations along x, each at its own magnification
 * (the panel and labels state the scale of each one):
 *   body (organism) → a body cell (cell, ~20 µm) → the nucleus with chromatin (~6 µm) → a human karyotype board
 *   (46 chromosomes in 23 pairs, condensed as before division) → packaging ladder (chromosome → coiled fibre →
 *   DNA wound round proteins → double helix).
 * Options: sex ('XX' | 'XY') for the 23rd pair on the karyotype board.
 */
import { THREE, V, curve, backdrop, lightRig, anchors, labelSprite, setLabelText, bioMat, membraneMat, blobGeo, mitochondrion, rng, PAL } from './common.js';
import { buildHumanoid } from './humanoid.js';
import { GPAL, chromatidMesh, buildDNA } from './genkit.js';

/* relative lengths of human chromosomes 1–22, X, Y (approximate, from published lengths in Mb, scaled to chr 1 = 1) */
export const HUMAN_LENGTHS = [1, 0.98, 0.8, 0.77, 0.73, 0.69, 0.64, 0.58, 0.56, 0.54, 0.54, 0.54, 0.46, 0.43, 0.41, 0.36, 0.33, 0.32, 0.24, 0.26, 0.19, 0.2, 0.63, 0.23];
const CENTRO = [0.49, 0.39, 0.46, 0.27, 0.27, 0.35, 0.38, 0.32, 0.33, 0.3, 0.4, 0.27, 0.15, 0.15, 0.17, 0.41, 0.33, 0.21, 0.45, 0.43, 0.27, 0.3, 0.39, 0.22];
const X = { body: -30, cell: -14, nucleus: 0, karyo: 16, pack: 34 };

export function buildGenome({ quality = 'high' } = {}) {
  const low = quality === 'low'; const R = rng(23);
  const group = new THREE.Group();
  backdrop(group, '#0d3539', '#020a0b');
  lightRig(group, { sky: 0xeafff8, ground: 0x10282a, keyPos: [6, 12, 14] });
  const fog = new THREE.FogExp2(0x031012, 0.006);
  const S = { sex: 'XX' };
  const lab = (t, p, o) => { const l = labelSprite(t, o); l.position.copy(p); group.add(l); return l; };
  const zoom = (a, b) => { const g = new THREE.BufferGeometry().setFromPoints([a, b]); const l = new THREE.Line(g, new THREE.LineDashedMaterial({ color: 0xf2c14e, dashSize: 0.3, gapSize: 0.2, transparent: true, opacity: 0.6 })); l.computeLineDistances(); group.add(l); };

  /* body */
  const body = new THREE.Group(); body.position.set(X.body, 0.6, 0); body.scale.setScalar(0.42); group.add(body);
  buildHumanoid(body, { low, skinOpacity: 0.3 });
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), new THREE.MeshBasicMaterial({ color: 0xf2c14e, transparent: true, opacity: 0.6 })); hl.position.set(X.body - 1.36, -0.3, 0.25); group.add(hl);
  lab('A human body: about 30 trillion cells', V(X.body, 5.2, 0), { kind: 'title' });
  lab('scale: 1.7 m tall', V(X.body, -5.4, 0), { kind: 'small' });
  zoom(hl.position, V(X.cell - 4.4, 0, 0));

  /* a body cell (cut-away hemisphere at the front), nucleus inside */
  const cell = new THREE.Group(); cell.position.x = X.cell; group.add(cell);
  const cm = new THREE.Mesh(new THREE.SphereGeometry(4, 48, 32, 0, Math.PI * 2, 0, Math.PI), membraneMat(GPAL.membrane, 0.18, 0.5)); cm.userData.pick = 'cell membrane'; cm.renderOrder = 5; cell.add(cm);
  const cyto = new THREE.Mesh(new THREE.SphereGeometry(3.9, 32, 24), new THREE.MeshStandardMaterial({ color: GPAL.cytoplasm, transparent: true, opacity: 0.18, depthWrite: false })); cyto.userData.pick = 'cytoplasm'; cell.add(cyto);
  const nuc = new THREE.Mesh(new THREE.SphereGeometry(1.6, 40, 28), membraneMat(GPAL.envelope, 0.45, 0.45)); nuc.position.set(0.3, 0.2, 0.5); nuc.userData.pick = 'nucleus: contains the genetic material'; cell.add(nuc);
  const mm = { outer: membraneMat(PAL.mito || 0xe39a5a, 0.5, 0.4), inner: bioMat({ color: 0xffc98a, side: THREE.DoubleSide }) };
  [[-2.2, 1.2, 0.8, 0.4], [2.0, -1.6, 1.0, -0.6], [-1.2, -2.2, -0.5, 1.2], [2.3, 1.6, -0.8, 0.9]].forEach(([x, y, z, r]) => { const m = mitochondrion(1.1, mm); m.position.set(x, y, z); m.rotation.set(r, r * 0.5, r * 1.3); m.traverse(o => { o.userData.pick = 'mitochondrion (enrichment: also has a little DNA of its own)'; }); cell.add(m); });
  lab('A body cell (about 20 µm across)', V(X.cell, 4.8, 0), { kind: 'title' });
  zoom(V(X.cell + 1.9, 0.2, 0.5), V(X.nucleus - 4.2, 0, 0));

  /* the nucleus: envelope cut open, chromatin threads (DNA with proteins) in territories, nucleolus */
  const ng = new THREE.Group(); ng.position.x = X.nucleus; group.add(ng);
  const env1 = new THREE.Mesh(new THREE.SphereGeometry(3.6, 48, 32, Math.PI * 0.15, Math.PI * 1.7), membraneMat(GPAL.envelope, 0.35, 0.5)); env1.material.side = THREE.DoubleSide; env1.rotation.y = Math.PI / 2; env1.userData.pick = 'nuclear envelope (double membrane with pores)'; ng.add(env1);
  const nucleolus = new THREE.Mesh(blobGeo(0.75, { seg: 24, amp: 0.15 }), bioMat({ color: 0x8a5a7a, roughness: 0.7 })); nucleolus.position.set(0.8, -0.6, -0.4); nucleolus.userData.pick = 'nucleolus (makes ribosome parts; enrichment)'; ng.add(nucleolus);
  const thr = []; const chromMat = bioMat({ color: GPAL.chromatin, roughness: 0.7, mottle: 0.3 }); const chromMat2 = bioMat({ color: 0x5fb3a3, roughness: 0.7, mottle: 0.3 });
  for (let k = 0; k < (low ? 8 : 14); k++) {
    const c = V(R() - 0.5, R() - 0.5, R() - 0.5).normalize().multiplyScalar(1.4 + R() * 1.0); const pts = [];
    for (let i = 0; i < 40; i++) pts.push(c.clone().add(V(Math.sin(i * 0.9 + k) * 0.6, Math.cos(i * 0.7 + k * 2) * 0.6, Math.sin(i * 0.5 + k * 3) * 0.6)).clampLength(0, 3.2));
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve(pts), low ? 120 : 240, 0.05, 5, false), k % 2 ? chromMat : chromMat2); m.userData.pick = 'chromatin: long, thin chromosomes (DNA + proteins) when the cell is not dividing'; ng.add(m); thr.push(m);
  }
  lab('The nucleus (about 6 µm): 46 long, thin chromosomes', V(X.nucleus, 4.5, 0), { kind: 'title' });
  zoom(V(X.nucleus + 3.6, 0, 0), V(X.karyo - 5.6, 0, 0));

  /* karyotype board: 23 pairs, each chromosome drawn condensed (two sister chromatids) */
  const kb = new THREE.Group(); kb.position.set(X.karyo, 0, 0); group.add(kb);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 8.4), new THREE.MeshStandardMaterial({ color: 0x0c2a2c, roughness: 0.9 })); board.position.z = -0.4; board.userData.pick = 'karyotype: a person\'s chromosomes arranged in pairs'; kb.add(board);
  const kmat = bioMat({ color: 0xd9c9a3, roughness: 0.6, mottle: 0.35, mottleScale: 6 }); const kmatX = bioMat({ color: 0xe7b16a, roughness: 0.6, mottle: 0.35, mottleScale: 6 });
  const slots = []; for (let i = 0; i < 23; i++) { const row = i < 5 ? 0 : i < 12 ? 1 : i < 18 ? 2 : 3; const inRow = [5, 7, 6, 5][row]; const idx = i - [0, 5, 12, 18][row]; slots.push(V((idx - (inRow - 1) / 2) * 1.55, 2.9 - row * 2.1, 0)); }
  const sexPair = [];
  const makeChromo = (len, cen, m) => { const g = new THREE.Group(); const L = 1.5 * len; for (const s of [-1, 1]) { const ct = chromatidMesh({ L, r: 0.08, centromere: cen, low: true, mat: m, segments: [{ from: 0, to: 1, origin: 'M' }] }); ct.material = m; ct.position.x = s * 0.075; ct.rotation.z = -s * 0.06; g.add(ct); } return g; };
  slots.forEach((p, i) => {
    for (const s of [-1, 1]) {
      const isSex = i === 22; const gi = isSex && s > 0 ? 23 : i;
      const g = makeChromo(HUMAN_LENGTHS[gi], CENTRO[gi], isSex ? kmatX : kmat); g.position.copy(p).add(V(s * 0.3, 0.15, 0)); g.traverse(o => { o.userData.pick = isSex ? 'sex chromosomes (pair 23)' : `chromosome pair ${i + 1}`; }); kb.add(g);
      if (isSex) sexPair.push(g);
    }
    const l = labelSprite(i === 22 ? 'XX' : String(i + 1), { kind: 'small' }); l.position.copy(p).add(V(0, -0.85, 0.1)); kb.add(l); if (i === 22) sexPair.push(l);
  });
  const sexX2 = makeChromo(HUMAN_LENGTHS[22], CENTRO[22], kmatX); sexX2.position.copy(slots[22]).add(V(0.3, 0.15, 0)); kb.add(sexX2);
  lab('46 chromosomes = 23 pairs (22 pairs + the sex chromosomes)', V(X.karyo, 4.7, 0), { kind: 'title' });
  const sexLab = lab('', V(X.karyo + 4.3, -4.6, 0), { kind: 'small' });
  zoom(V(X.karyo + 5.8, 0, 0), V(X.pack - 5.5, 0, 0));

  /* packaging ladder: condensed chromosome → coiled fibre → DNA wrapped round proteins → double helix */
  const pk = new THREE.Group(); pk.position.x = X.pack; group.add(pk);
  const big = makeChromo(2.2, 0.38, kmat); big.position.set(-4.2, 0.6, 0); big.traverse(o => { o.userData.pick = 'a chromosome (condensed before division)'; }); pk.add(big);
  const coilPts = []; for (let i = 0; i < 260; i++) { const t = i / 259; const a = t * Math.PI * 2 * 9; coilPts.push(V(-1.6 + Math.cos(a) * 0.32, 2.4 - t * 4.6, Math.sin(a) * 0.32)); }
  const coil = new THREE.Mesh(new THREE.TubeGeometry(curve(coilPts), low ? 300 : 600, 0.09, 6, false), kmat); coil.userData.pick = 'coiled fibre (DNA and proteins)'; pk.add(coil);
  const beads = new THREE.Group(); beads.position.set(1.1, 0, 0); pk.add(beads);
  const histMat = bioMat({ color: 0x9a7ac8, roughness: 0.55 }); const dnaMat = bioMat({ color: 0x6fc6d8, roughness: 0.5 });
  const linker = []; for (let k = 0; k < 6; k++) { const c = V(Math.sin(k * 1.3) * 0.3, 2.0 - k * 0.8, 0); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.3, 18), histMat); h.position.copy(c); h.rotation.x = Math.PI / 2; h.rotation.z = k * 0.6; h.userData.pick = 'proteins that DNA winds around (histones; beyond GCSE)'; beads.add(h); for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI * 3.4; linker.push(c.clone().add(V(Math.cos(a) * 0.32, Math.sin(a) * 0.32, (i / 20 - 0.5) * 0.35))); } }
  const wrap = new THREE.Mesh(new THREE.TubeGeometry(curve(linker), 400, 0.035, 5, false), dnaMat); wrap.userData.pick = 'DNA wound round proteins'; beads.add(wrap);
  const helix = buildDNA({ seq: 'ATGGCTAAAGGCTTCCATGA', quality }); helix.group.position.set(3.7, 0.3, 0); helix.group.scale.setScalar(0.9); pk.add(helix.group);
  lab('chromosome', V(X.pack - 4.2, 2.9, 0), { kind: 'small' }); lab('coiled fibre', V(X.pack - 1.6, 2.9, 0), { kind: 'small' });
  lab('DNA wound round proteins', V(X.pack + 1.1, 2.9, 0), { kind: 'small' }); lab('DNA double helix (2 nm wide)', V(X.pack + 3.7, 4.0, 0), { kind: 'small' });
  lab('Packaging: about 2 m of DNA fits in every nucleus', V(X.pack, 5.0, 0), { kind: 'title' });
  const coneMat = new THREE.MeshBasicMaterial({ color: 0xf2c14e });
  for (const [a, b] of [[-3.6, -2.1], [-1.1, 0.6], [1.6, 3.0]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.4, 10), coneMat); c.position.set(X.pack + (a + b) / 2, -2.8, 0); c.rotation.z = -Math.PI / 2; group.add(c); }

  function applySex() {
    const xy = S.sex === 'XY';
    sexX2.visible = !xy; sexPair[1].visible = xy; // paternal Y replaces the second X
    setLabelText(sexPair[2], S.sex);
    setLabelText(sexLab, xy ? 'XY: male (the Y chromosome is much smaller)' : 'XX: female');
  }
  sexPair[1].visible = false; applySex();
  const env = {
    group, fog, background: 0x031012, minDistance: 2, maxDistance: 90, near: 0.05, far: 400,
    legend: [{ label: 'Chromatin / chromosomes', color: GPAL.chromatin }, { label: 'Nuclear envelope', color: GPAL.envelope }, { label: 'Sex chromosomes on the board', color: 0xe7b16a }, { label: 'Proteins DNA winds around (beyond GCSE)', color: 0x9a7ac8 }],
    legendNote: 'Each station is drawn at a different magnification: body (m) → cell (µm) → nucleus → chromosomes → DNA (nm). The karyotype shows chromosomes condensed, as they are just before a cell divides.',
    views: {
      overview: { pos: [2, 4, 62], target: [2, 0, 0], fov: 50 },
      body: { pos: [X.body, 0.6, 13], target: [X.body, 0.4, 0], fov: 45 },
      cell: { pos: [X.cell + 1, 1.2, 11], target: [X.cell, 0, 0], fov: 45 },
      nucleus: { pos: [X.nucleus + 2.4, 1.2, 9.5], target: [X.nucleus, 0, 0], fov: 45 },
      karyotype: { pos: [X.karyo, 0.2, 12], target: [X.karyo, -0.1, 0], fov: 45 },
      sex: { pos: [X.karyo + 3.6, -3.4, 4.6], target: [X.karyo + 3.6, -3.4, 0], fov: 44 },
      packaging: { pos: [X.pack, 0.6, 11.5], target: [X.pack, 0.4, 0], fov: 45 }
    },
    anchors: anchors({ body: [X.body - 1.36, -0.3, 0.4], cell: [X.cell + 2.9, 2.6, 1.4], membrane: [X.cell - 3.2, -2.2, 1.6], cytoplasm: [X.cell - 2.2, 0.4, 2.4], nucleus: [X.cell + 0.3, 1.9, 0.6], chromatin: [X.nucleus - 1.2, 1.1, 1.3], envelope: [X.nucleus - 3.3, -1.2, 0.8], nucleolus: [X.nucleus + 0.8, -0.6, 0.4],
      karyotype: [X.karyo - 4.6, 2.9, 0.2], pair1: slots[0].clone().add(V(X.karyo, 0.7, 0.2)), sexChromosomes: slots[22].clone().add(V(X.karyo, 0.6, 0.2)), chromosome: [X.pack - 4.2, 1.6, 0.3], fibre: [X.pack - 1.6, 0, 0.4], wound: [X.pack + 1.1, 0.4, 0.4], dna: [X.pack + 3.7, -1.0, 0.8], gene: [X.pack + 3.7, 1.8, 0.8] }),
    update() { },
    setOption(k, v) { if (k === 'sex') { S.sex = v === 'XY' ? 'XY' : 'XX'; applySex(); } },
    getState() { return { sex: S.sex, chromosomes: 46, pairs: 23, autosomePairs: 22, sexChromosomes: S.sex }; },
    dispose() { }
  };
  return env;
}
