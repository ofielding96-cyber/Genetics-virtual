/**
 * FLAGSHIP — Meiosis simulator (CP3). A model cell with 3 homologous pairs (2n = 6; humans have 2n = 46).
 * Every visible chromatid is one object with a persistent id ("1M-a" …) and every position is derived from the
 * SAME simulation output (js/sim/genetics.js meiosis()/mitosis()): the orientation of each pair at the equator
 * (independent assortment) and the segments exchanged by crossing over decide what each gamete receives.
 * Stages (meiosis): 0 body cell → 1 DNA replicated (6 chromosomes, 12 chromatids) → 2 homologues pair (crossing
 * over may happen) → 3 pairs line up at the equator → 4 homologues pulled apart → 5 two cells, 3 chromosomes each →
 * 6 chromosomes line up → 7 sister chromatids pulled apart → 8 four haploid gametes, all genetically different.
 * Mitosis comparison: 0 → 1 replicated → 2 chromosomes line up singly → 3 sister chromatids separate → 4 two identical diploid cells.
 * Options: mode ('meiosis'|'mitosis'), stage (target, float), playing, speed, crossover, orientation ([0|1,…] or null = random),
 * reroll, alleles (show gene loci and alleles), replay.
 */
import { THREE, V, backdrop, lightRig, anchors, labelSprite, setLabelText, membraneMat, bioMat, clamp, smooth } from './common.js';
import { GPAL, chromatidMesh, colourChromatid } from './genkit.js';
import { MODEL_PAIRS, modelCell, meiosis, mitosis, counts, chromatidAlleles, originAt, mulberry32, resetIds } from '../sim/genetics.js';

/** name: the full description (Advanced Exploration); gcse: the GCSE wording (no stage or phase names needed: AQA 4.6.1.2). */
export const stageName = (stg, tier) => (tier === 'advanced' ? stg.name : stg.gcse || stg.name);
export const MEIOSIS_STAGES = [
  { id: 'start', gcse: 'A body cell with 3 pairs of chromosomes', name: 'A body cell: 3 pairs of chromosomes (2n = 6)', text: 'One chromosome of each pair came from the mother (teal, plain) and one from the father (amber, banded).' },
  { id: 'replicate', gcse: 'Copies of the genetic information are made', name: 'DNA is copied: each chromosome now has two identical sister chromatids', text: 'Still 6 chromosomes, but now 12 chromatids. The copies stay joined at the centromere.' },
  { id: 'pair', gcse: 'Chromosomes line up beside their partners', name: 'Homologous chromosomes pair up', text: 'Each maternal chromosome lies beside its paternal partner. With crossing over on, matching sections are exchanged between non-sister chromatids (beyond GCSE).' },
  { id: 'alignI', gcse: 'First division: the pairs line up in the middle', name: 'Meiosis I: the pairs line up across the middle of the cell', text: 'Which side each maternal chromosome faces is random for every pair: independent assortment.' },
  { id: 'separateI', gcse: 'First division: one chromosome from each pair goes to each end', name: 'Meiosis I: chromosomes of each pair are pulled to opposite ends', text: 'Whole chromosomes (still two chromatids each) move apart. Sister chromatids stay together.' },
  { id: 'twoCells', gcse: 'Two cells: the chromosome number has halved', name: 'Two cells, each with 3 chromosomes: one from each pair', text: 'The chromosome number has halved. There is no DNA replication before the second division.' },
  { id: 'alignII', gcse: 'Second division: chromosomes line up in each cell', name: 'Meiosis II: chromosomes line up in each cell', text: 'Each cell has one chromosome from each pair, made of two chromatids.' },
  { id: 'separateII', gcse: 'Second division: the copies of each chromosome separate', name: 'Meiosis II: sister chromatids are pulled apart', text: 'The chromatids of each chromosome separate to opposite ends of each cell.' },
  { id: 'gametes', gcse: 'Four gametes, each with a single set of chromosomes: all different', name: 'Four haploid gametes (n = 3): one chromosome from each pair', text: 'Without crossing over, the two gametes from each cell of meiosis I are identical, but the two cells differ. With crossing over, all four are different. Across many cells, independent assortment alone gives 2³ = 8 combinations (2²³ in humans). In humans each gamete has 23 chromosomes.' }
];
export const MITOSIS_STAGES = [
  { id: 'start', gcse: 'Mitosis (for comparison): a body cell with 3 pairs', name: 'Mitosis (for comparison): a body cell, 2n = 6', text: 'Mitosis makes body cells for growth and repair (Cellular Expedition).' },
  { id: 'replicate', gcse: 'Copies of the genetic information are made', name: 'DNA is copied: 6 chromosomes, 12 chromatids', text: 'The same first step as meiosis.' },
  { id: 'align', gcse: 'Chromosomes line up one by one in the middle', name: 'Chromosomes line up one by one (no pairing of homologues)', text: 'Homologous chromosomes do not pair up and there is no crossing over.' },
  { id: 'separate', gcse: 'The copies of each chromosome separate', name: 'Sister chromatids are pulled apart', text: 'One division only.' },
  { id: 'twoCells', gcse: 'Two identical body cells, each with pairs of chromosomes', name: 'Two genetically identical diploid cells (2n = 6)', text: 'Each daughter cell has the same chromosomes as the parent cell.' }
];

const PAIR_Y = [2.0, -0.5, -2.6];             // pair centres at the metaphase I equator
const PAIR_START = [[-1.4, 0.9, 0.3, 0.5], [1.25, -0.7, -0.4, -0.9], [0.6, 1.3, 0.5, 1.25], [-1.0, -1.2, 0.2, 0.3], [1.7, 1.0, -0.2, -0.35], [-0.3, -0.4, 0.8, 2.0]]; // x, y, z, rotZ per chromosome
const PAIR_PAIRING = [[-1.35, 0.45], [0.35, -0.5], [1.55, 0.6]];
const SPOKE = [Math.PI / 2, Math.PI / 2 + 2.1, Math.PI / 2 + 4.2];
const SIS = 0.17;

export function buildMeiosis({ quality = 'high' } = {}) {
  const low = quality === 'low';
  const group = new THREE.Group();
  backdrop(group, '#0b2f33', '#020a0c');
  lightRig(group, { sky: 0xeafff9, ground: 0x112a2c, keyPos: [6, 10, 12] });
  const fog = new THREE.FogExp2(0x030f11, 0.01);
  const S = { mode: 'meiosis', stage: 0, target: 0, playing: false, speed: 1, crossover: false, orientation: null, seed: 4, alleles: true, hold: 0 };
  let sim = null, mito = null;
  function runSim() {
    resetIds();
    const rand = mulberry32(S.seed);
    sim = meiosis(modelCell(), { orientation: S.orientation, crossover: S.crossover, rand });
    mito = mitosis(modelCell());
  }
  runSim();

  // ── chromatids: one mesh per persistent id
  const chromos = []; // { id, pair, pi, origin, sis, mesh, L, c, rings, labels, coloured }
  const ringGeo = new THREE.CylinderGeometry(0.175, 0.175, 0.05, 16); const ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  MODEL_PAIRS.forEach((p, pi) => {
    for (const origin of ['M', 'P']) for (const sis of ['a', 'b']) {
      const L = 2.0 * p.length, c = p.centromere, id = `${p.pair}${origin}-${sis}`;
      const mesh = chromatidMesh({ L, r: 0.155, centromere: c, segments: [{ from: 0, to: 1, origin }], low });
      mesh.userData.pick = `chromosome ${p.pair}, ${origin === 'M' ? 'from the mother' : 'from the father'} (chromatid ${sis})`;
      group.add(mesh);
      const rings = [], labels = [];
      p.loci.forEach(loc => {
        const y = (c - loc.pos) * L; const r = new THREE.Mesh(ringGeo, ringMat); r.position.y = y; r.userData.noOcclude = true; mesh.add(r); rings.push(r);
        const l = labelSprite(loc[origin], { kind: 'small', data: true }); l.position.set(0, y, 0.2); mesh.add(l); labels.push(l);
      });
      chromos.push({ id, pair: p.pair, pi, origin, sis, mesh, L, c, rings, labels, colouredFor: null });
    }
  });
  const byId = Object.fromEntries(chromos.map(ch => [ch.id, ch]));

  // ── cells (4 overlapping translucent spheres trace the divisions), nuclei, spindle
  const cellMat = membraneMat(GPAL.membrane, 0.16, 0.55);
  const cells = [0, 1, 2, 3].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, low ? 32 : 56, low ? 22 : 40), cellMat); m.renderOrder = 5; m.userData.pick = 'cell membrane'; group.add(m); return m; });
  const nucMat = membraneMat(GPAL.envelope, 0.12, 0.4); nucMat.userData = {};
  const nucleus = new THREE.Mesh(new THREE.SphereGeometry(3.25, 40, 28), nucMat.clone()); nucleus.userData.pick = 'nuclear envelope'; nucleus.renderOrder = 4; group.add(nucleus);
  const smallNuc = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), nucMat.clone()); m.renderOrder = 4; m.userData.pick = 'nucleus of the new cell'; group.add(m); return m; });
  const spGeo = new THREE.BufferGeometry(); spGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(chromos.length * 2 * 3), 3));
  const spMat = new THREE.LineBasicMaterial({ color: 0xbff3ea, transparent: true, opacity: 0.6 });
  const spindle = new THREE.LineSegments(spGeo, spMat); spindle.frustumCulled = false; spindle.userData.pick = 'spindle fibres'; group.add(spindle);
  const poleGeo = new THREE.SphereGeometry(0.12, 12, 8); const poleMat = bioMat({ color: 0xf2c14e, roughness: 0.4 });
  const poles = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(poleGeo, poleMat); m.userData.pick = 'spindle pole'; group.add(m); return m; });

  // ── labels
  const title = labelSprite('', { kind: 'status', priority: 5 }); title.position.set(0, 4.9, 0); group.add(title);
  const gameteLabels = [0, 1, 2, 3].map(() => { const l = labelSprite('', { kind: 'small', priority: 3, data: true }); group.add(l); return l; });
  const cellLabels = [0, 1].map(() => { const l = labelSprite('', { kind: 'small', priority: 2, data: true }); group.add(l); return l; });

  /* ───── layouts: each returns { p: centromere position, q: orientation, s: scale, v: visibility } for a chromatid */
  const qUp = new THREE.Quaternion();
  const qRot = (z) => new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), z);
  const qArm = dir => new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), dir.clone().normalize()); // long arm points along dir
  const sideOf = ch => { const o = sim.orientation[ch.pi]; const cell = ch.origin === 'M' ? o : 1 - o; return cell === 0 ? -1 : 1; };
  const inner = ch => (ch.origin === 'M' ? ch.sis === 'b' : ch.sis === 'a');
  const chrIndex = ch => ch.pi * 2 + (ch.origin === 'M' ? 0 : 1);
  const LEN = pi => 2.0 * MODEL_PAIRS[pi].length, CEN = pi => MODEL_PAIRS[pi].centromere;
  const qSide = qRot(Math.PI / 2); // local +y (short arm) → −x: the chromatid lies horizontally
  /** Vertical rods side by side, each centred on y0 (used for daughter cells and gametes). */
  const besideY = (pi, sc, y0) => y0 - (2 * CEN(pi) - 1) * LEN(pi) * sc / 2;
  /** Horizontal rods laid end to end along the equator of a cell (metaphase II), centromeres on y = 0. */
  const rowX = (() => { const sc = 0.85, gap = 0.3; const L = MODEL_PAIRS.map((p, i) => LEN(i) * sc); const total = L.reduce((a, b) => a + b, 0) + gap * (L.length - 1); let x = -total / 2; return L.map((l, i) => { const cx = x + CEN(i) * l; x += l + gap; return cx; }); })();
  function meiosisPose(ch, k) {
    const s = sideOf(ch), sisSign = ch.sis === 'a' ? -1 : 1;
    if (k <= 1) { // scattered in the nucleus; sisters appear by replication
      const [x, y, z, rz] = PAIR_START[chrIndex(ch)]; const q = qRot(rz);
      const off = V(k === 0 ? 0 : sisSign * SIS, 0, 0).applyQuaternion(q);
      return { p: V(x, y, z).add(off), q, s: 1, v: k === 0 && ch.sis === 'b' ? 0 : 1 };
    }
    if (k === 2 || k === 3 || k === 4) {
      const xo = inner(ch) ? 0.2 : 0.54;
      if (k === 2) { const [cx, cy] = PAIR_PAIRING[ch.pi]; return { p: V(cx + s * (xo - 0.12), cy, 0), q: qUp, s: 1, v: 1 }; }
      if (k === 3) return { p: V(s * xo, PAIR_Y[ch.pi], 0), q: qUp, s: 1, v: 1 };
      return { p: V(s * (2.55 + (inner(ch) ? -SIS : SIS)), PAIR_Y[ch.pi] * 0.92, 0), q: qUp, s: 0.95, v: 1 };
    }
    const cx = s * 3.4, up = ch.sis === 'a' ? 1 : -1; // chromatid a → upper daughter cell, b → lower (the sim gives gamete 2k chromatid [0])
    if (k === 5) return { p: V(cx + rowX[ch.pi] * 0.9, up * SIS + [0.35, -0.3, 0.25][ch.pi], 0), q: qRot(Math.PI / 2 + [0.25, -0.2, 0.3][ch.pi]), s: 0.85, v: 1 };
    if (k === 6) return { p: V(cx + rowX[ch.pi], up * SIS, 0), q: qSide, s: 0.85, v: 1 };
    if (k === 7) return { p: V(cx + rowX[ch.pi] * 0.9, up * 1.55, 0), q: qSide, s: 0.85, v: 1 };
    const sc = 0.7; return { p: V(cx + [-0.62, 0.02, 0.62][ch.pi], besideY(ch.pi, sc, up * 2.55), 0), q: qUp, s: sc, v: 1 };
  }
  // mitosis: chromosomes line up one by one (not in pairs) in a single column, homologues apart
  const MIT_ORDER = ['1M', '2P', '3M', '1P', '2M', '3P'];
  const mitY = (() => { const sc = 0.75, gap = 0.2; const L = MIT_ORDER.map(id => LEN(+id[0] - 1) * sc); const total = L.reduce((a, b) => a + b, 0) + gap * 5; let y = total / 2; return L.map((l, i) => { const pi = +MIT_ORDER[i][0] - 1; const c = y - CEN(pi) * l; y -= l + gap; return c; }); })();
  function mitosisPose(ch, k) {
    const sisSign = ch.sis === 'a' ? -1 : 1; const oi = MIT_ORDER.indexOf(`${ch.pair}${ch.origin}`);
    if (k <= 1) return meiosisPose(ch, k);
    if (k === 2) return { p: V(sisSign * SIS, mitY[oi], 0), q: qUp, s: 0.75, v: 1 };
    if (k === 3) return { p: V(sisSign * 2.5, mitY[oi] * 0.88, 0), q: qUp, s: 0.72, v: 1 };
    const sc = 0.62; return { p: V(sisSign * 3.4 + (oi - 2.5) * 0.42, besideY(ch.pi, sc, 0), 0), q: qUp, s: sc, v: 1 };
  }
  // cells: [x, y, R] for 4 cells; nuclei: big (alpha) and small (alpha, R)
  function cellPose(k, mode) {
    if (mode === 'mitosis') {
      if (k <= 2) return { c: [[0, 0, 4.2], [0, 0, 4.2], [0, 0, 4.2], [0, 0, 4.2]], nuc: k <= 1 ? 1 : 0, small: 0 };
      if (k === 3) return { c: [[-1.7, 0, 3.4], [-1.7, 0, 3.4], [1.7, 0, 3.4], [1.7, 0, 3.4]], nuc: 0, small: 0 };
      return { c: [[-3.4, 0, 2.9], [-3.4, 0, 2.9], [3.4, 0, 2.9], [3.4, 0, 2.9]], nuc: 0, small: 1, smallR: 1.9, smallP: [[-3.4, 0], [-3.4, 0], [3.4, 0], [3.4, 0]] };
    }
    if (k <= 3) return { c: [[0, 0, 4.2], [0, 0, 4.2], [0, 0, 4.2], [0, 0, 4.2]], nuc: k <= 1 ? 1 : 0, small: 0 };
    if (k === 4) return { c: [[-1.75, 0, 3.4], [-1.75, 0, 3.4], [1.75, 0, 3.4], [1.75, 0, 3.4]], nuc: 0, small: 0 };
    if (k === 5 || k === 6) return { c: [[-3.4, 0, 2.9], [-3.4, 0, 2.9], [3.4, 0, 2.9], [3.4, 0, 2.9]], nuc: 0, small: 0 };
    if (k === 7) return { c: [[-3.4, 1.15, 2.45], [-3.4, -1.15, 2.45], [3.4, 1.15, 2.45], [3.4, -1.15, 2.45]], nuc: 0, small: 0 };
    return { c: [[-3.4, 2.55, 1.85], [-3.4, -2.55, 1.85], [3.4, 2.55, 1.85], [3.4, -2.55, 1.85]], nuc: 0, small: 1, smallR: 1.35, smallP: [[-3.4, 2.55], [-3.4, -2.55], [3.4, 2.55], [3.4, -2.55]] };
  }
  const stagesOf = () => (S.mode === 'mitosis' ? MITOSIS_STAGES : MEIOSIS_STAGES);

  // colour each chromatid by the DNA it carries at this point (crossing over is visible from the pairing stage on)
  function recolour(after) {
    for (const ch of chromos) {
      const src = S.mode === 'mitosis' ? mito.replicated : after ? sim.afterCross : sim.replicated;
      const chr = src.chromosomes.find(c => c.id === `${ch.pair}${ch.origin}`); const ct = chr.chromatids.find(x => x.id === ch.id);
      const key = JSON.stringify(ct.segments); if (ch.colouredFor === key) continue; ch.colouredFor = key;
      colourChromatid(ch.mesh.geometry, ct.segments);
      const al = chromatidAlleles(chr, ct); ch.labels.forEach((l, i) => setLabelText(l, al[i]));
    }
  }

  const P = V(), Q = new THREE.Quaternion();
  function apply() {
    const st = stagesOf(); const maxK = st.length - 1;
    const x = clamp(S.stage, 0, maxK); const k0 = Math.floor(x), k1 = Math.min(maxK, k0 + 1); const f = smooth(0, 1, x - k0);
    const pose = S.mode === 'mitosis' ? mitosisPose : meiosisPose;
    recolour(S.mode === 'meiosis' && x >= 1.6);
    for (const ch of chromos) {
      const a = pose(ch, k0), b = pose(ch, k1);
      P.copy(a.p).lerp(b.p, f); Q.copy(a.q).slerp(b.q, f);
      ch.mesh.position.copy(P); ch.mesh.quaternion.copy(Q); ch.mesh.scale.setScalar(a.s + (b.s - a.s) * f);
      const v = a.v + (b.v - a.v) * f; ch.mesh.visible = v > 0.02; ch.mesh.material.opacity = v; ch.mesh.material.transparent = v < 1;
      ch.rings.forEach(r => { r.visible = S.alleles && v > 0.5; }); ch.labels.forEach(l => { l.visible = S.alleles && v > 0.5 && (S.mode === 'mitosis' || x < 7.6 || x > 7.95); });
    }
    const ca = cellPose(k0, S.mode), cb = cellPose(k1, S.mode);
    cells.forEach((m, i) => { const A = ca.c[i], B = cb.c[i]; m.position.set(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, 0); m.scale.setScalar(A[2] + (B[2] - A[2]) * f); });
    const nucA = ca.nuc + (cb.nuc - ca.nuc) * f; nucleus.visible = nucA > 0.02; nucleus.material.opacity = 0.12 * nucA; nucleus.scale.setScalar(0.8 + 0.2 * nucA);
    const sm = ca.small + (cb.small - ca.small) * f;
    smallNuc.forEach((m, i) => { const src = cb.smallP || ca.smallP; m.visible = sm > 0.02 && !!src; if (!src) return; m.position.set(src[i][0], src[i][1], 0); m.scale.setScalar((cb.smallR || ca.smallR) * (0.7 + 0.3 * sm)); m.material.opacity = 0.14 * sm; });
    // spindle fibres: from each centromere to its pole during the separating stages
    const pos = spGeo.attributes.position; let w = 0; const pl = [];
    const meiI = S.mode === 'meiosis' && x > 2.55 && x < 4.6, meiII = S.mode === 'meiosis' && x > 5.55 && x < 7.6, mit = S.mode === 'mitosis' && x > 1.55 && x < 3.6;
    chromos.forEach((ch, i) => {
      let pole = null;
      if (meiI) pole = V(sideOf(ch) * 4.05, 0, 0);
      else if (meiII) pole = V(sideOf(ch) * 3.4, (ch.sis === 'a' ? 1 : -1) * 2.75, 0);
      else if (mit) pole = V((ch.sis === 'a' ? -1 : 1) * 4.05, 0, 0);
      if (pole && ch.mesh.visible) { pos.setXYZ(2 * i, pole.x, pole.y, pole.z); pos.setXYZ(2 * i + 1, ch.mesh.position.x, ch.mesh.position.y, ch.mesh.position.z); w++; if (!pl.some(p => p.distanceTo(pole) < 0.01)) pl.push(pole); }
      else { pos.setXYZ(2 * i, 0, 0, 0); pos.setXYZ(2 * i + 1, 0, 0, 0); }
    });
    pos.needsUpdate = true; spindle.visible = w > 0; poles.forEach((m, i) => { m.visible = !!pl[i]; if (pl[i]) m.position.copy(pl[i]); });
    // labels
    const near = Math.round(x); const stg = st[near];
    setLabelText(title, `${near + 1}/${st.length} · ${stageName(stg, S.tier)}`);
    const gl = S.mode === 'meiosis' && x > 7.8;
    gameteLabels.forEach((l, i) => {
      l.visible = gl; if (!gl) return;
      const g = sim.gametes[i]; const al = g.chromosomes.flatMap(c => chromatidAlleles(c, c.chromatids[0])).join(' ');
      const cx = i < 2 ? -3.4 : 3.4, cy = i % 2 === 0 ? 2.55 : -2.55; l.position.set(cx + (cx < 0 ? -2.6 : 2.6), cy, 0); setLabelText(l, `Gamete ${i + 1}: ${al}`);
    });
    const twoC = (S.mode === 'meiosis' && x > 4.8 && x < 7.2) || (S.mode === 'mitosis' && x > 3.8);
    cellLabels.forEach((l, i) => {
      l.visible = twoC; if (!twoC) return;
      const cell = S.mode === 'mitosis' ? mito.cells[i] : sim.afterI[i]; const c = counts(cell);
      l.position.set(i ? 3.4 : -3.4, -3.3, 0); setLabelText(l, `${c.chromosomes} chromosomes · ${c.ploidy}`);
    });
  }
  apply();

  function stateCounts() {
    const x = Math.round(S.stage);
    if (S.mode === 'mitosis') { const c = x === 0 ? counts(modelCell()) : x <= 3 ? counts(mito.replicated) : counts(mito.cells[0]); return { cells: x >= 4 ? 2 : 1, perCell: c }; }
    if (x === 0) return { cells: 1, perCell: counts(sim.start) };
    if (x <= 4) return { cells: 1, perCell: counts(sim.replicated) };
    if (x <= 7) return { cells: 2, perCell: counts(sim.afterI[0]) };
    return { cells: 4, perCell: counts(sim.gametes[0]) };
  }

  const env = {
    group, fog, background: 0x030f11, minDistance: 3, maxDistance: 40, near: 0.05, far: 300,
    legend: [
      { label: 'From the mother (maternal): teal, plain', color: GPAL.maternal },
      { label: 'From the father (paternal): amber with bands', color: GPAL.paternal },
      { label: 'White rings: gene loci, with the allele on each chromatid', color: 0xffffff },
      { label: 'Spindle fibres and poles', color: 0xf2c14e }
    ],
    legendNote: 'Model cell with 3 pairs of chromosomes (human cells have 23 pairs). Chromosomes are drawn condensed throughout so each one can be followed; in a non-dividing cell they are long and thin. Not to scale (a human cell is about 10–20 µm across).',
    views: {
      overview: { pos: [0, 0.6, 17], target: [0, 0, 0], fov: 45 },
      nucleus: { pos: [0.4, 0.6, 10], target: [0, 0.2, 0], fov: 45 },
      pair: { pos: [1.6, 2.2, 5.4], target: [0, 1.4, 0], fov: 44 },
      equator: { pos: [3.2, 1.5, 10.5], target: [0, 0, 0], fov: 45 },
      plate: { pos: [3.4, 6.4, 8.2], target: [3.4, 0, 0], fov: 44 },
      gametes: { pos: [0, 0.4, 18], target: [0, 0, 0], fov: 45 }
    },
    anchors: anchors({ cell: [3.0, 2.7, 1.2], nucleus: [2.2, -2.0, 1.4], chromosome: [-1.4, 1.9, 0.4], centromere: [0.5, 1.65, 0.3], pair: [0, 2.6, 0.4], equator: [0, -3.4, 0.5], pole: [4.05, 0, 0], gamete: [-3.4, 3.2, 1.2] }),
    update(dt) {
      const maxK = stagesOf().length - 1;
      if (S.playing) {
        if (Math.abs(S.stage - S.target) < 1e-3) { S.hold += dt * S.speed; if (S.hold > 1.6) { S.hold = 0; if (S.target < maxK) S.target += 1; else S.playing = false; } }
      }
      const d = S.target - S.stage; const step = dt * 0.7 * S.speed;
      if (Math.abs(d) > 1e-3) { S.stage += Math.sign(d) * Math.min(Math.abs(d), step); apply(); }
    },
    setOption(k, v) {
      const maxK = () => stagesOf().length - 1;
      if (k === 'stage') { S.target = clamp(+v, 0, maxK()); if (S.reduced) S.stage = S.target; }
      else if (k === 'jump') { S.target = S.stage = clamp(+v, 0, maxK()); }
      else if (k === 'next') { S.target = clamp(Math.round(S.target) + 1, 0, maxK()); }
      else if (k === 'prev') { S.target = clamp(Math.round(S.target) - 1, 0, maxK()); }
      else if (k === 'playing') { S.playing = !!v; if (S.playing && S.target >= maxK()) S.target = S.stage = 0; }
      else if (k === 'speed') S.speed = +v;
      else if (k === 'reduced') S.reduced = !!v;
      else if (k === 'mode') { S.mode = v === 'mitosis' ? 'mitosis' : 'meiosis'; S.stage = S.target = 0; for (const ch of chromos) ch.colouredFor = null; }
      else if (k === 'crossover') { S.crossover = !!v; runSim(); for (const ch of chromos) ch.colouredFor = null; }
      else if (k === 'orientation') { S.orientation = Array.isArray(v) ? v.map(x => (x ? 1 : 0)) : null; runSim(); }
      else if (k === 'reroll') { S.seed = (S.seed * 7 + 13) % 100003; S.orientation = null; runSim(); for (const ch of chromos) ch.colouredFor = null; }
      else if (k === 'alleles') S.alleles = !!v;
      else if (k === 'tier') S.tier = v;
      else if (k === 'replay') { S.stage = S.target = 0; S.playing = true; }
      apply();
    },
    getState() {
      const st = stagesOf(); const k = Math.round(S.stage); const c = stateCounts();
      const gam = sim.gametes.map(g => g.chromosomes.map(ch => ({ id: ch.id, chromatid: ch.chromatids[0].id, alleles: chromatidAlleles(ch, ch.chromatids[0]).join(''), recombinant: !!ch.chromatids[0].recombinant })));
      return { mode: S.mode, stage: k, stageId: st[k].id, stageName: stageName(st[k], S.tier), text: st[k].text, stages: st.length, settled: Math.abs(S.stage - S.target) < 1e-3, playing: S.playing,
        cells: c.cells, chromosomesPerCell: c.perCell.chromosomes, chromatidsPerCell: c.perCell.chromatids, ploidy: c.perCell.ploidy,
        orientation: sim.orientation.slice(), crossover: S.crossover, gametes: gam, gameteAlleles: gam.map(g => g.map(x => x.alleles).join(' ')), distinctGametes: new Set(gam.map(g => g.map(x => x.alleles).join(' '))).size,
        mitosisIdentical: JSON.stringify(mito.cells[0].chromosomes.map(c => c.id)) === JSON.stringify(mito.cells[1].chromosomes.map(c => c.id)) };
    },
    dispose() { }
  };
  /* camera direction: one stable target per stage, taken from the cell layout of that stage (never the particles):
     replication in the parent cell → pairing (close-up on pair 1 at the crossing-over stop) → first division →
     two cells → second division → pull back to all four gametes. While a stage is changing, the frame holds both
     layouts, then settles (track), so cells never leave the picture. */
  const cellsBox = k => { const cp = cellPose(k, S.mode); const b = new THREE.Box3(); for (const [x, y, R] of cp.c) b.union(new THREE.Box3(V(x - R, y - R, -R), V(x + R, y + R, R))); return b; };
  const chrBox = ids => () => { const b = new THREE.Box3(); for (const id of ids) { const m = byId[id].mesh; if (m.visible) b.expandByObject(m); } return b.isEmpty() ? cellsBox(Math.round(S.stage)) : b; };
  const T = {};
  // pairing and lining up (one cell): the chromosomes are the subject, so they are framed (the membrane may run off the
  // edge); otherwise the whole layout of cells for the stage
  const chrStage = k => (S.mode === 'meiosis' ? k === 2 || k === 3 : k === 2);
  const visChr = () => { const b = new THREE.Box3(); for (const ch of chromos) if (ch.mesh.visible) b.expandByObject(ch.mesh); b.expandByScalar(0.9); return title.visible ? b.union(new THREE.Box3().setFromCenterAndSize(title.getWorldPosition(new THREE.Vector3()), V(0.3, 0.7, 0.3))) : b; }; // keep the stage caption in view
  const stageSpec = k => (T['s' + k + S.mode] ||= chrStage(k)
    ? { box: visChr, track: true, solid: false, fill: 0.8, label: stageName(stagesOf()[k], S.tier) }
    : { box: () => cellsBox(k).union(cellsBox(Math.floor(S.stage))).union(cellsBox(Math.ceil(S.stage))), track: true, solid: false, fill: 0.8, label: stageName(stagesOf()[k], S.tier) });
  Object.assign(T, {
    pair1: { box: chrBox(['1M-a', '1M-b', '1P-a', '1P-b']), track: true, fill: 0.6, label: 'one homologous pair' },
    chr: { box: chrBox(['1M-a']), fill: 0.45, label: 'one chromosome' },
    rep: { box: chrBox(['1M-a', '1M-b']), fill: 0.45, label: 'one replicated chromosome' },
    pair: { box: chrBox(['1M-a', '1M-b', '1P-a', '1P-b']), fill: 0.55, label: 'a homologous pair' },
    whole: { box: () => cellsBox(Math.round(S.target)), solid: false, label: 'the whole cell' }
  });
  env.camera = {
    current: view => { const k = Math.round(S.target); return view === 'pair' && S.mode === 'meiosis' && k === 2 ? 'pair1' : `${S.mode}:${k}`; },
    target: key => { if (T[key]) return T[key]; const m = /^(meiosis|mitosis):(\d)$/.exec(key); return m ? stageSpec(+m[2]) : null; },
    specimen: () => `${S.mode}:${Math.round(S.target)}`,
    presets: [
      { id: 'chr', label: 'Complete chromosome (before copying)', target: 'chr', options: { mode: 'meiosis', jump: 0, alleles: false } },
      { id: 'rep', label: 'Replicated chromosome', target: 'rep', options: { mode: 'meiosis', jump: 1, alleles: false } },
      { id: 'sis', label: 'Sister chromatids (the two copies)', target: 'rep', options: { mode: 'meiosis', jump: 1, alleles: false }, fill: 0.85 },
      { id: 'pair', label: 'Homologous pair', target: 'pair', options: { mode: 'meiosis', jump: 2, alleles: false } },
      { id: 'alleles', label: 'Allele locations on a pair', target: 'pair', options: { mode: 'meiosis', jump: 2, alleles: true } },
      { id: 'four', label: 'All four gametes', target: 'whole', options: { mode: 'meiosis', jump: 8 } }
    ]
  };
  return env;
}
