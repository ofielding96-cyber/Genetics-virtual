/**
 * Genetic Expedition scene kit: DNA, nucleotides, chromosomes, plasmids, cells and plants.
 * Built on the shared kit in common.js (Neural Expedition v1.1.1). Origins:
 *  - chromatid tube with a constricted centromere: adapted from Cellular Expedition v1.2 parts.js chromatidGeo/chromosome
 *    (rebuilt on varTubeGeo so each chromatid carries per-segment colours and banding for crossing over);
 *  - circular DNA loop: adapted from Cellular Expedition v1.2 parts.js circularDNA (now a two-stranded ring with a cut site);
 *  - leaflet geometry: Botanical Expedition v1.1 js/scenes/common.js leafletGeometry;
 *  - B-DNA helix and ball-and-stick nucleotide: new for this expedition (geometry documented in docs/SCIENTIFIC_DESIGN.md).
 */
import { THREE, V, curve, bioMat, membraneMat, varTubeGeo, blobGeo, labelSprite } from './common.js';
import { complement } from '../sim/genetics.js';

/* ───────── palette: teal and amber identity; base colours are ALWAYS paired with letters in labels and panels */
export const GPAL = {
  A: 0x3fbf6f, T: 0xe0604f, C: 0x4f8fe0, G: 0xf2c14e, U: 0xb36be0,
  sugar: 0x8fd3ff, phosphate: 0xf29a4a, backbone: 0x6fc6d8, backbone2: 0xd9a35e, gene: 0xffd166,
  maternal: 0x2fb5a5, paternal: 0xe8973c, centromere: 0x3b2a4a,
  membrane: 0x9fe0d6, cytoplasm: 0x163c3e, nucleus: 0x3a6f8a, envelope: 0x7fb7c9, chromatin: 0xc9a46a,
  protein: 0xb88ad8, enzyme: 0x6ad1a8, substrate: 0xf2c14e, ribosome: 0xb0544a, rna: 0xb36be0, carrier: 0x77c7e6,
  plantStem: 0x5d9a3c, leaf: 0x4f9a3a, purple: 0x8e4fc2, white: 0xf3efe6, pod: 0x86b84a, soil: 0x4a3626,
  bacteria: 0xc8b26a, plasmid: 0x2fd0a0, insulin: 0xff9a7a, egg: 0xf3d6c8, sperm: 0xe9e1cf
};
export const ATOM = { C: { c: 0x6f7680, r: 0.34 }, N: { c: 0x4a6de0, r: 0.32 }, O: { c: 0xe04a3f, r: 0.31 }, P: { c: 0xf29a2e, r: 0.4 } };

/* ───────── B-DNA: geometry in nanometres (1 scene unit = 1 nm) */
export const BDNA = { rise: 0.34, bpPerTurn: 10.5, rPhosphate: 0.9, rSugar: 0.6, minorGrooveAngle: 0.4 * Math.PI * 2 };
/**
 * Point on a RIGHT-HANDED helix about +y: x = r cos θ, y, z = −r sin θ. (A rotation of the standard right-handed
 * helix (cos θ, sin θ, kθ) taking z to y; handedness is checked in tests/geometry.test.mjs.)
 */
export const helixPoint = (r, theta, y, out = new THREE.Vector3()) => out.set(r * Math.cos(theta), y, -r * Math.sin(theta));
/** Positions for base pair i: sugars of strand 1 and strand 2, the phosphate after nucleotide i on each strand. */
export function bdnaFrame(i, y0 = 0) {
  const tw = 2 * Math.PI / BDNA.bpPerTurn, th = i * tw, y = y0 + i * BDNA.rise, d = BDNA.minorGrooveAngle;
  return {
    theta: th, y,
    s1: helixPoint(BDNA.rSugar, th, y), s2: helixPoint(BDNA.rSugar, th + d, y),
    p1: helixPoint(BDNA.rPhosphate, th + tw / 2, y + BDNA.rise / 2), p2: helixPoint(BDNA.rPhosphate, th + d - tw / 2, y - BDNA.rise / 2)
  };
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _x = new THREE.Vector3(1, 0, 0);
/**
 * Simplified but geometrically faithful B-DNA model: two continuous sugar–phosphate backbones outside, bases inside,
 * complementary pairs bridging the strands, right-handed, 10.5 base pairs per turn, 0.34 nm rise, major and minor grooves.
 * opts: seq (strand 1, read upwards, 5′→3′), bottom (strand 2; defaults to the complement; '' leaves a gap),
 * gene: [from, to) highlights a gene as a section of the same molecule, quality.
 * Returns { group, frames, setPairs(top, bottom), setGene(range), anchorFor(i) }.
 */
export function buildDNA({ seq, bottom = null, gene = null, quality = 'high', y0 = null, hbonds = false } = {}) {
  const low = quality === 'low';
  const n = seq.length; const group = new THREE.Group();
  const yStart = y0 ?? -(n - 1) * BDNA.rise / 2;
  const frames = Array.from({ length: n }, (_, i) => bdnaFrame(i, yStart));
  // bases: one instanced mesh per base type (shared geometry); purines are longer than pyrimidines
  const baseGeo = new THREE.BoxGeometry(1, 0.11, 0.3);
  const baseMats = Object.fromEntries(['A', 'T', 'C', 'G'].map(b => [b, bioMat({ color: GPAL[b], roughness: 0.45, mottle: 0.05, rimStrength: 0.2 })]));
  const baseMeshes = Object.fromEntries(['A', 'T', 'C', 'G'].map(b => { const m = new THREE.InstancedMesh(baseGeo, baseMats[b], 2 * n); m.count = 0; m.userData.pick = `${({ A: 'adenine', T: 'thymine', C: 'cytosine', G: 'guanine' })[b]} (${b})`; m.frustumCulled = false; group.add(m); return [b, m]; }));
  const sugarMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 5), bioMat({ color: GPAL.sugar, roughness: 0.5 }), 2 * n); sugarMesh.userData.pick = 'deoxyribose sugar';
  const phosMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, low ? 8 : 14, low ? 6 : 10), bioMat({ color: GPAL.phosphate, roughness: 0.4 }), 2 * (n - 1)); phosMesh.userData.pick = 'phosphate group';
  const hbMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.035, 0.12), new THREE.MeshBasicMaterial({ color: 0xe8f6f3 }), 3 * n); hbMesh.count = 0; hbMesh.visible = hbonds; hbMesh.userData.pick = 'hydrogen bonds (enrichment)';
  [sugarMesh, phosMesh, hbMesh].forEach(m => { m.frustumCulled = false; group.add(m); });
  // sugars + phosphates
  const col = new THREE.Color();
  frames.forEach((f, i) => {
    for (const [k, s] of [[0, f.s1], [1, f.s2]]) { _q.setFromAxisAngle(V(0, 1, 0), f.theta + (k ? BDNA.minorGrooveAngle : 0)); _m.compose(s, _q, _s.set(1, 1, 1)); sugarMesh.setMatrixAt(2 * i + k, _m); }
    if (i < n - 1) { _m.compose(f.p1, _q.identity(), _s.set(1, 1, 1)); phosMesh.setMatrixAt(2 * i, _m); _m.compose(frames[i + 1].p2, _q, _s); phosMesh.setMatrixAt(2 * i + 1, _m); }
  });
  // continuous backbones: sugar → phosphate → sugar … (one tube per strand, vertex-coloured so a gene can be highlighted)
  const bbMats = [0, 1].map(() => bioMat({ color: 0xffffff, vertexColors: true, roughness: 0.5, rimStrength: 0.18 }));
  const strandPts = k => { const pts = []; frames.forEach((f, i) => { pts.push(k ? f.s2 : f.s1); if (i < n - 1) pts.push(k ? frames[i + 1].p2 : f.p1); }); return pts; };
  const curves = [0, 1].map(k => new THREE.CatmullRomCurve3(strandPts(k), false, 'centripetal'));
  const tubes = curves.map((c, k) => { const g = varTubeGeo(c, () => 0.055, { seg: Math.max(40, n * (low ? 4 : 8)), radial: low ? 6 : 8 }); const m = new THREE.Mesh(g, bbMats[k]); m.userData.pick = 'sugar–phosphate backbone'; group.add(m); return m; });
  function colourBackbones(range) {
    tubes.forEach((m, k) => {
      const uv = m.geometry.attributes.uv; const cols = new Float32Array(uv.count * 3);
      for (let v = 0; v < uv.count; v++) { const bp = uv.getX(v) * (n - 1); const inGene = range && bp >= range[0] - 0.5 && bp < range[1] - 0.5; col.set(inGene ? GPAL.gene : (k ? GPAL.backbone2 : GPAL.backbone)); cols.set([col.r, col.g, col.b], v * 3); }
      m.geometry.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    });
  }
  const mismatch = [];
  function setPairs(top, bot) {
    const t = top.toUpperCase(), b = bot == null ? complement(t) : bot.toUpperCase();
    for (const m of Object.values(baseMeshes)) m.count = 0;
    let hb = 0; mismatch.length = 0;
    frames.forEach((f, i) => {
      const chord = _p.copy(f.s2).sub(f.s1); const L = chord.length(); const dir = chord.clone().normalize();
      _q.setFromUnitVectors(_x, dir);
      const a = t[i], c = b[i] || '';
      const pur = x => x === 'A' || x === 'G';
      const ok = c && ({ A: 'T', T: 'A', C: 'G', G: 'C' })[a] === c;
      // fraction of the chord taken by the strand-1 base (purines are about 1.2× longer than pyrimidines)
      const fa = pur(a) && !pur(c) ? 0.56 : !pur(a) && pur(c) ? 0.44 : 0.5;
      const gap = ok ? 0.02 : 0.12; // a mismatched or missing partner leaves a visible gap: no pairing
      const add = (base, from, len) => { const m = baseMeshes[base]; if (!m) return; const ctr = f.s1.clone().addScaledVector(dir, from + len / 2); _m.compose(ctr, _q, _s.set(Math.max(0.02, len), 1, 1)); m.setMatrixAt(m.count++, _m); };
      add(a, 0.1, L * fa - 0.1 - gap / 2);
      if (c) add(c, L * fa + gap / 2, L * (1 - fa) - 0.1 - gap / 2);
      if (!ok) mismatch.push(i);
      if (ok) { const nb = (a === 'C' || a === 'G') ? 3 : 2; for (let k = 0; k < nb; k++) { const ctr = f.s1.clone().addScaledVector(dir, L * fa); const off = (k - (nb - 1) / 2) * 0.09; const side = V(0, 1, 0).cross(dir).normalize(); ctr.addScaledVector(side, off); ctr.y += 0.07; const qq = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), dir); _m.compose(ctr, qq, _s.set(1, 1, 1)); hbMesh.setMatrixAt(hb++, _m); } }
    });
    for (const m of Object.values(baseMeshes)) m.instanceMatrix.needsUpdate = true;
    hbMesh.count = hb; hbMesh.instanceMatrix.needsUpdate = true;
  }
  sugarMesh.instanceMatrix.needsUpdate = true; phosMesh.instanceMatrix.needsUpdate = true;
  setPairs(seq, bottom); colourBackbones(gene);
  const anchorFor = (i, what = 'pair') => { const f = frames[Math.max(0, Math.min(n - 1, i))]; if (what === 's1') return f.s1.clone(); if (what === 's2') return f.s2.clone(); if (what === 'p1') return f.p1.clone(); return f.s1.clone().lerp(f.s2, 0.5); };
  return { group, frames, setPairs, setGene: colourBackbones, anchorFor, mismatch, tubes, baseMeshes, sugarMesh, phosMesh, hbMesh, setHBonds: v => { hbMesh.visible = !!v; } };
}

/* ───────── ball-and-stick nucleotide: deoxyadenosine monophosphate (dAMP), hydrogens omitted */
/**
 * Heavy atoms and bonds of dAMP. Connectivity is correct; the layout follows the textbook drawing
 * (phosphate–sugar–base), with bond lengths about 1.4–1.6 Å and gentle puckering. 1 unit = 1 Å.
 * part: 'phosphate' | 'sugar' | 'base'.
 */
/** Direction (±1) in which the sugar pentagon is drawn; +1 keeps O4′ clear of the base. */
export let DAMP_ROT = 1;
export function dAMP(rot = DAMP_ROT) {
  const a = 1.4, atoms = {}, P = (id, el, x, y, z, part) => { atoms[id] = { id, el, p: V(x, y, z), part }; };
  // adenine: hexagon N1 C2 N3 C4 C5 C6 (C6 at top), fused pentagon C4 C5 N7 C8 N9 on the left (mirrored textbook layout)
  const hx = ang => [-a * Math.cos(ang * Math.PI / 180), a * Math.sin(ang * Math.PI / 180)];
  const bx = 2.2, by = 2.4;
  const ring6 = { C5: 30, C6: 90, N1: 150, C2: 210, N3: 270, C4: 330 };
  for (const [id, ang] of Object.entries(ring6)) { const [x, y] = hx(ang); P(id, id[0], bx + x, by + y, 0, 'base'); }
  const xe = -a * Math.cos(Math.PI / 6), d = a / (2 * Math.tan(36 * Math.PI / 180)), Rp = a / (2 * Math.sin(36 * Math.PI / 180));
  const pc = [xe - d, 0]; let ang0 = Math.atan2(a / 2, xe - pc[0]);
  ['C5', 'N7', 'C8', 'N9', 'C4'].forEach((id, k) => { if (k === 0 || k === 4) return; const ang = ang0 + k * 72 * Math.PI / 180; P(id, id[0], bx + pc[0] + Rp * Math.cos(ang), by + pc[1] + Rp * Math.sin(ang), 0, 'base'); });
  const c6 = atoms.C6.p; P('N6', 'N', c6.x, c6.y + 1.34, 0, 'base');
  // deoxyribose and phosphate, built from ideal bond lengths and angles in the drawing plane (a textbook layout):
  // the N9–C1′ bond points away from the imidazole ring; the sugar is a regular pentagon (side 1.45 Å) whose centre lies
  // along that bond; C5′–O5′–P is a zig-zag (120° drawn angles); P carries three oxygens (two in plane, one out of it).
  // `rot` picks which way round the pentagon runs (±1). Checked: every non-bonded pair ≥ 2.4 Å (see tests/data.test.mjs).
  const rot2 = (v, deg) => { const c = Math.cos(deg * Math.PI / 180), s2 = Math.sin(deg * Math.PI / 180); return V(v.x * c - v.y * s2, v.x * s2 + v.y * c, 0); };
  const n9 = atoms.N9.p, imC = ['C4', 'C5', 'N7', 'C8', 'N9'].reduce((acc, k) => acc.add(atoms[k].p), V()).multiplyScalar(1 / 5);
  const u = n9.clone().sub(imC).setZ(0).normalize();
  const c1 = n9.clone().add(u.clone().multiplyScalar(1.47)); const Rs = 1.45 / (2 * Math.sin(Math.PI / 5)); const sc = c1.clone().add(u.clone().multiplyScalar(Rs));
  const order = ["C1'", "O4'", "C4'", "C3'", "C2'"]; const from = c1.clone().sub(sc);
  const pucker = { "C1'": 0.1, "C2'": -0.35, "C3'": 0.2, "C4'": 0.05, "O4'": 0 };
  order.forEach((id, k) => { const q = rot2(from, rot * 72 * k); P(id, id[0], sc.x + q.x, sc.y + q.y, pucker[id], 'sugar'); });
  const out = id => atoms[id].p.clone().sub(sc).setZ(0).normalize();
  const c4 = atoms["C4'"].p, c3 = atoms["C3'"].p, dd = out("C4'");
  P("C5'", 'C', c4.x + dd.x * 1.51, c4.y + dd.y * 1.51, 0.1, 'sugar');
  const d3 = out("C3'"); P("O3'", 'O', c3.x + d3.x * 1.43, c3.y + d3.y * 1.43, 0.2, 'sugar');
  const zz = rot2(dd, -rot * 60), c5 = atoms["C5'"].p; P("O5'", 'O', c5.x + zz.x * 1.43, c5.y + zz.y * 1.43, 0.1, 'phosphate');
  const o5 = atoms["O5'"].p; P('P', 'P', o5.x + dd.x * 1.60, o5.y + dd.y * 1.60, 0, 'phosphate');
  // phosphate oxygens: a true tetrahedron about P (O5′ is the fourth corner), so every O–P–O angle is 109.5°
  const pp = atoms.P.p, nrm = rot2(dd, 90), Z = V(0, 0, 1);
  ['OP1', 'OP2', 'OP3'].forEach((id, k) => { const a = k * 2 * Math.PI / 3; const q = dd.clone().multiplyScalar(1 / 3).add(nrm.clone().multiplyScalar(0.9428 * Math.cos(a))).add(Z.clone().multiplyScalar(0.9428 * Math.sin(a))); P(id, 'O', pp.x + q.x * 1.5, pp.y + q.y * 1.5, pp.z + q.z * 1.5, 'phosphate'); });
  const bonds = [['N1', 'C2'], ['C2', 'N3'], ['N3', 'C4'], ['C4', 'C5'], ['C5', 'C6'], ['C6', 'N1'], ['C5', 'N7'], ['N7', 'C8'], ['C8', 'N9'], ['N9', 'C4'], ['C6', 'N6'],
    ['N9', "C1'"], ["C1'", "C2'"], ["C2'", "C3'"], ["C3'", "C4'"], ["C4'", "O4'"], ["O4'", "C1'"], ["C4'", "C5'"], ["C3'", "O3'"], ["C5'", "O5'"], ["O5'", 'P'], ['P', 'OP1'], ['P', 'OP2'], ['P', 'OP3']];
  return { atoms, bonds };
}
export function buildNucleotide({ quality = 'high' } = {}) {
  const { atoms, bonds } = dAMP(); const low = quality === 'low';
  const group = new THREE.Group(); const parts = { phosphate: new THREE.Group(), sugar: new THREE.Group(), base: new THREE.Group() };
  Object.values(parts).forEach(g => group.add(g));
  const sg = new THREE.SphereGeometry(1, low ? 12 : 20, low ? 8 : 14);
  const mats = Object.fromEntries(Object.entries(ATOM).map(([el, d]) => [el, bioMat({ color: d.c, roughness: 0.35, mottle: 0, rimStrength: 0.15 })]));
  for (const at of Object.values(atoms)) { const m = new THREE.Mesh(sg, mats[at.el]); m.position.copy(at.p); m.scale.setScalar(ATOM[at.el].r); m.userData.pick = `${at.el} atom (${at.id}) in the ${at.part}`; parts[at.part].add(m); }
  const bondMat = bioMat({ color: 0xd8e2e0, roughness: 0.5, mottle: 0 });
  const cg = new THREE.CylinderGeometry(0.09, 0.09, 1, low ? 6 : 10);
  for (const [i, j] of bonds) { const A = atoms[i].p, B = atoms[j].p; const m = new THREE.Mesh(cg, bondMat); m.position.copy(A).lerp(B, 0.5); m.scale.set(1, A.distanceTo(B), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize()); (atoms[i].part === atoms[j].part ? parts[atoms[i].part] : parts.sugar).add(m); }
  const centre = p => { const box = new THREE.Box3().setFromObject(parts[p]); return box.getCenter(V()); };
  return { group, parts, atoms, bonds, centre };
}

/* ───────── chromosomes: chromatids with persistent identity and per-segment origin */
/** Colours and patterns: maternal = teal, solid; paternal = amber with darker bands (so colour is never the only cue). */
export function originColour(origin, u, out = new THREE.Color()) {
  out.set(origin === 'M' ? GPAL.maternal : GPAL.paternal);
  if (origin === 'P' && Math.floor(u * 16) % 2 === 0) out.multiplyScalar(0.62);
  return out;
}
/**
 * One chromatid along +y, length L, centred so the CENTROMERE sits at the origin. Radius narrows at the centromere.
 * segments: [{from, to, origin}] (0 = top end, 1 = bottom end). Returns a mesh with vertex colours.
 */
export function chromatidMesh({ L = 1.6, r = 0.13, centromere = 0.4, segments = [{ from: 0, to: 1, origin: 'M' }], bend = 0, low = false, mat = null } = {}) {
  const top = centromere * L, pts = [];
  for (let i = 0; i <= 8; i++) { const u = i / 8, y = top - u * L; const d = Math.abs(u - centromere); pts.push(V(bend * d * d * 2, y, 0)); }
  const crv = new THREE.CatmullRomCurve3(pts);
  const geo = varTubeGeo(crv, u => r * (1 - 0.45 * Math.exp(-(((u - centromere) / 0.05) ** 2))), { seg: low ? 24 : 48, radial: low ? 8 : 12, capStart: true, capEnd: true });
  colourChromatid(geo, segments);
  const m = new THREE.Mesh(geo, mat || bioMat({ color: 0xffffff, vertexColors: true, roughness: 0.55, mottle: 0.25, mottleScale: 9, rimStrength: 0.2 }));
  m.userData.segments = segments; return m;
}
export function colourChromatid(geo, segments) {
  const uv = geo.attributes.uv; const cols = new Float32Array(uv.count * 3); const c = new THREE.Color();
  for (let v = 0; v < uv.count; v++) { const u = uv.getX(v); const s = segments.find(x => u >= x.from && u < x.to) || segments[segments.length - 1]; originColour(s.origin, u, c); cols.set([c.r, c.g, c.b], v * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
}

/* ───────── plasmid: a closed, double-stranded DNA ring (optionally cut, with a gene inserted) */
/**
 * Ring in the x–y plane. gap: [a0, a1] angle range removed (a cut by a restriction enzyme; the two strands are cut at
 * offset positions to leave short single-stranded "sticky ends"). insert: [a0, a1] angle range drawn in the gene colour.
 */
export function plasmidRing({ R = 1, tube = 0.045, gap = null, insert = null, marker = [2.3, 2.9], low = false } = {}) {
  const g = new THREE.Group(); const sep = tube * 2.6; const seg = low ? 90 : 180;
  const mats = { a: bioMat({ color: GPAL.plasmid, roughness: 0.5 }), b: bioMat({ color: 0x1f9e7a, roughness: 0.5 }), gene: bioMat({ color: GPAL.gene, roughness: 0.45 }), marker: bioMat({ color: 0xd8574a, roughness: 0.5 }) };
  const inR = (a, r) => r && a >= r[0] && a <= r[1];
  for (const [k, r] of [[0, R + sep / 2], [1, R - sep / 2]]) {
    // each strand is cut at a slightly different angle → sticky ends
    const stagger = gap ? (k ? 0.05 : -0.05) : 0;
    let run = [], kind = null;
    const flush = () => { if (run.length > 1) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(run), Math.max(4, run.length * 2), tube, low ? 5 : 8, false), mats[kind]); m.userData.pick = kind === 'gene' ? 'inserted gene (recombinant DNA)' : kind === 'marker' ? 'marker gene (e.g. antibiotic resistance; enrichment)' : 'plasmid DNA strand'; g.add(m); } run = []; };
    for (let i = 0; i <= seg; i++) {
      const a = i / seg * Math.PI * 2;
      if (gap && a > gap[0] + stagger && a < gap[1] - stagger) { flush(); kind = null; continue; }
      const kd = inR(a, insert) ? 'gene' : inR(a, marker) ? 'marker' : k ? 'b' : 'a';
      if (kd !== kind && run.length) { const last = run[run.length - 1]; flush(); run.push(last); }
      kind = kd; run.push(V(Math.cos(a) * r, Math.sin(a) * r, 0));
    }
    flush();
  }
  // rungs (base pairs, schematic) every few degrees, skipped in the gap
  const rungG = new THREE.CylinderGeometry(tube * 0.45, tube * 0.45, sep, 4); const rm = bioMat({ color: 0xe6efe9, roughness: 0.6 });
  const nR = low ? 40 : 80, rungs = new THREE.InstancedMesh(rungG, rm, nR); let c = 0;
  for (let i = 0; i < nR; i++) { const a = i / nR * Math.PI * 2; if (gap && a > gap[0] - 0.06 && a < gap[1] + 0.06) continue; _m.compose(V(Math.cos(a) * R, Math.sin(a) * R, 0), _q.setFromAxisAngle(V(0, 0, 1), a - Math.PI / 2), _s.set(1, 1, 1)); rungs.setMatrixAt(c++, _m); }
  rungs.count = c; rungs.userData.pick = 'base pairs (schematic)'; g.add(rungs);
  return g;
}

/* ───────── cells and simple organisms */
export function cellShell(R, { color = GPAL.membrane, opacity = 0.2, seg = 40 } = {}) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(R, seg, Math.round(seg * 0.7)), membraneMat(color, opacity, 0.55)); m.userData.pick = 'cell membrane'; m.renderOrder = 4; return m;
}
/** A simple rod bacterium with its main circular chromosome loop and plasmids (adapted from Cellular Expedition). */
export function bacterium({ L = 3, R = 0.7, plasmids = 2, low = false, seed = 1 } = {}) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(R, L - 2 * R, low ? 4 : 8, low ? 10 : 20), membraneMat(GPAL.bacteria, 0.35, 0.5)); body.rotation.z = Math.PI / 2; body.userData.pick = 'bacterial cell (no nucleus)'; body.renderOrder = 4; g.add(body);
  let s = seed; const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const pts = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; const k = 1 + 0.28 * Math.sin(a * 5 + seed); pts.push(V(Math.cos(a) * L * 0.25 * k, Math.sin(a * 2) * R * 0.18, Math.sin(a) * R * 0.45 * k)); }
  const chr = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 120, 0.035, 5, true), bioMat({ color: 0xe8b04a, roughness: 0.6 })); chr.userData.pick = 'main chromosome: one long loop of DNA (not in a nucleus)'; g.add(chr);
  const pl = [];
  for (let i = 0; i < plasmids; i++) { const p = plasmidRing({ R: R * 0.2, tube: 0.022, low: true, marker: null }); p.position.set((i ? -1 : 1) * L * 0.34, (r() - 0.5) * R * 0.5, (r() - 0.5) * R * 0.6); p.rotation.set(r() * 3, r() * 3, 0); p.userData.pick = 'plasmid (small ring of DNA)'; g.add(p); pl.push(p); }
  return { group: g, body, chromosome: chr, plasmids: pl };
}
export function leafletGeometry(length = 1, width = 0.45, teeth = 7, curl = 0.12) {
  const shape = new THREE.Shape(); const pts = []; const N = teeth * 2;
  for (let i = 0; i <= N; i++) { const t = i / N; const w = Math.sin(Math.PI * Math.pow(t, 0.85)) * width * 0.5 * (i % 2 ? 1.0 : 0.86); pts.push([t * length, w]); }
  shape.moveTo(0, 0); pts.forEach(([x, y]) => shape.lineTo(x, y)); for (let i = N; i >= 0; i--) { const [x, y] = pts[i]; shape.lineTo(x, -y); }
  const g = new THREE.ShapeGeometry(shape, 3); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, -curl * Math.abs(z) * 3 + 0.08 * Math.sin(x / length * Math.PI) - 0.1 * (x / length) ** 2); }
  g.computeVertexNormals(); return g;
}
/**
 * A pea plant (simplified): stem, paired leaflets, tendrils, flowers (purple or white) and pods with round or wrinkled seeds.
 * phen: { flower: 'purple'|'white', tall: bool, seed: 'round'|'wrinkled' }.
 */
const peaShared = {};
export function peaPlant({ flower = 'purple', tall = true, seed = 'round', low = false, seedN = 1 } = {}) {
  const sh = peaShared[low ? 'l' : 'h'] ||= {
    stem: bioMat({ color: GPAL.plantStem, roughness: 0.7 }), leaf: bioMat({ color: GPAL.leaf, roughness: 0.65, side: THREE.DoubleSide }),
    purple: bioMat({ color: GPAL.purple, roughness: 0.5, side: THREE.DoubleSide }), white: bioMat({ color: GPAL.white, roughness: 0.55, side: THREE.DoubleSide }),
    pod: bioMat({ color: GPAL.pod, roughness: 0.6 }), seedM: bioMat({ color: 0xc8c06a, roughness: 0.6 }), leafG: leafletGeometry(0.5, 0.3, 4, 0.08),
    petal: new THREE.SphereGeometry(0.13, low ? 8 : 14, low ? 6 : 10), roundSeed: new THREE.SphereGeometry(0.05, 10, 8), wrinkledSeed: blobGeo(0.05, { seg: 12, amp: 0.3, freq: 6, seed: 3 })
  };
  sh.stem.userData.shared = sh.leaf.userData.shared = sh.purple.userData.shared = sh.white.userData.shared = sh.pod.userData.shared = sh.seedM.userData.shared = true;
  [sh.leafG, sh.petal, sh.roundSeed, sh.wrinkledSeed].forEach(gg => { gg.userData.shared = true; });
  const g = new THREE.Group(); const H = tall ? 2.6 : 0.95;
  let s = seedN * 97 + 3; const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const stemPts = Array.from({ length: 7 }, (_, i) => V(Math.sin(i * 1.3 + seedN) * 0.06, i / 6 * H, Math.cos(i * 1.1) * 0.05));
  const stem = new THREE.Mesh(varTubeGeo(curve(stemPts), u => 0.04 * (1 - u * 0.5), { seg: 20, radial: 6 }), sh.stem); stem.userData.pick = 'stem'; g.add(stem);
  const nodes = tall ? 6 : 3;
  for (let k = 0; k < nodes; k++) {
    const y = (k + 0.7) / (nodes + 0.5) * H; const side = k % 2 ? 1 : -1;
    for (const d of [-1, 1]) { const lf = new THREE.Mesh(sh.leafG, sh.leaf); lf.position.set(0, y, 0); lf.rotation.set(0, side * 0.3 + (d > 0 ? 0 : Math.PI), -0.35); lf.userData.pick = 'leaflet'; g.add(lf); }
    if (k >= nodes - 2) {
      const fl = new THREE.Group(); fl.position.set(side * 0.28, y + 0.12, 0.08);
      const mat = flower === 'purple' ? sh.purple : sh.white;
      const banner = new THREE.Mesh(sh.petal, mat); banner.scale.set(1.2, 1.1, 0.35); banner.position.y = 0.06; fl.add(banner);
      for (const w of [-1, 1]) { const wing = new THREE.Mesh(sh.petal, mat); wing.scale.set(0.55, 0.7, 0.45); wing.position.set(w * 0.07, -0.04, 0.06); fl.add(wing); }
      fl.userData.pick = flower + ' flower'; fl.traverse(o => { o.userData.pick = flower + ' flower'; }); g.add(fl);
      const pod = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.32, 4, 8), sh.pod); pod.position.set(-side * 0.25, y - 0.18, 0.1); pod.rotation.z = side * 0.9; pod.userData.pick = 'pod'; g.add(pod);
      for (let q = 0; q < 3; q++) { const sd = new THREE.Mesh(seed === 'round' ? sh.roundSeed : sh.wrinkledSeed, sh.seedM); sd.position.copy(pod.position).add(V(-side * (q - 1) * 0.1 * Math.sin(0.9), (q - 1) * 0.1 * Math.cos(0.9) * side * -1, 0.07)); sd.userData.pick = seed + ' seed'; g.add(sd); }
    }
  }
  // tendril
  const tp = []; for (let i = 0; i < 16; i++) { const a = i * 0.7; tp.push(V(0.15 + Math.cos(a) * 0.05 * (1 + i * 0.05), H * 0.92 + i * 0.015, Math.sin(a) * 0.05)); }
  const tendril = new THREE.Mesh(new THREE.TubeGeometry(curve(tp), 30, 0.008, 4), sh.stem); tendril.userData.pick = 'tendril'; g.add(tendril);
  g.userData.top = H; return g;
}
/** Small labelled anchor helper. */
export function tag(group, text, pos, opts = {}) { const l = labelSprite(text, opts); l.position.copy(pos); group.add(l); return l; }
