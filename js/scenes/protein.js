/**
 * CP5 — Protein synthesis (biology only; the description of the process is HT). Driven by translate(MODEL_GENE):
 * the SAME gene, codons and amino acids appear in the panel, the activities and the mutation lab.
 *  0 the gene is a section of DNA in the nucleus
 *  1 a template (copy) of the gene is made from its base sequence — the copy uses U in place of T
 *    (the name messenger RNA, mRNA, is beyond GCSE)
 *  2 the template moves out of the nucleus into the cytoplasm to a ribosome
 *  3 the ribosome reads the template three bases (one triplet) at a time; carrier molecules bring the matching amino
 *    acid for each triplet (the name transfer RNA, tRNA, is beyond GCSE); amino acids join in the order of the triplets
 *  4 a stop triplet ends the chain; 5 the chain folds into a specific shape: here an enzyme with an active site
 * Options: step (0–5 target), codon (jump), playing, labels.
 */
import { THREE, V, curve, backdrop, lightRig, anchors, labelSprite, setLabelText, bioMat, membraneMat, blobGeo, clamp, smooth, rng } from './common.js';
import { GPAL, buildDNA } from './genkit.js';
import { MODEL_GENE, translate, codingToRNA, triplets, aa3, AA_CLASS } from '../sim/genetics.js';

export const PROTEIN_STEPS = [
  { id: 'gene', name: 'The gene: a section of DNA inside the nucleus' },
  { id: 'template', name: 'A template (copy) of the gene is made, using U in place of T' },
  { id: 'move', name: 'The template moves out of the nucleus to a ribosome in the cytoplasm' },
  { id: 'translate', name: 'The ribosome reads each triplet; carrier molecules bring the matching amino acid' },
  { id: 'stop', name: 'A stop triplet: the chain of amino acids is complete' },
  { id: 'fold', name: 'The chain folds into a specific shape: an enzyme with an active site' }
];
const CLASS_COL = { hydrophobic: 0xd9b45a, polar: 0x6fc6d8, positive: 0x5a7ae0, negative: 0xe0605a, special: 0xb88ad8 };

export function buildProtein({ quality = 'high' } = {}) {
  const low = quality === 'low'; const R = rng(31);
  const group = new THREE.Group();
  backdrop(group, '#0f3437', '#020a0b');
  lightRig(group, { sky: 0xeafff9, ground: 0x10282a, keyPos: [6, 12, 14] });
  const fog = new THREE.FogExp2(0x031012, 0.01);
  const tr = translate(MODEL_GENE); const rna = codingToRNA(MODEL_GENE); const cods = triplets(rna); const nAA = tr.aa.length; // 13 amino acids + stop
  const S = { step: 0, target: 0, codon: 0, playing: false, T: 0, labels: true };
  const lab = (t, p, o) => { const l = labelSprite(t, o); l.position.copy(p); group.add(l); return l; };

  // ── nucleus (cut-away) with the DNA lying horizontally
  const NX = -9;
  const nucleus = new THREE.Mesh(new THREE.SphereGeometry(5, 48, 32, Math.PI * 0.1, Math.PI * 1.8), membraneMat(GPAL.envelope, 0.28, 0.5)); nucleus.material.side = THREE.DoubleSide; nucleus.rotation.y = Math.PI / 2; nucleus.position.set(NX, 0, -1); nucleus.userData.pick = 'nucleus'; group.add(nucleus);
  const pore = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.12, 8, 24), bioMat({ color: 0x9fd0dc })); pore.position.set(NX + 4.9, -0.6, -0.4); pore.rotation.y = Math.PI / 2; pore.userData.pick = 'nuclear pore'; group.add(pore);
  const seq = 'GATC' + MODEL_GENE + 'CTAG';
  const dna = buildDNA({ seq, gene: [4, 4 + MODEL_GENE.length], quality: 'low' });
  dna.group.rotation.z = -Math.PI / 2; dna.group.scale.setScalar(0.5); dna.group.position.set(NX, 1.4, 0); group.add(dna.group);
  lab('gene (DNA)', V(NX, 2.4, 0.5), { kind: 'small' });

  // ── template strand: a row of base tiles (U in place of T), coloured by base, grouped in triplets
  const tileGeo = new THREE.BoxGeometry(0.17, 0.32, 0.12);
  const tiles = new THREE.InstancedMesh(tileGeo, bioMat({ color: 0xffffff, roughness: 0.5 }), rna.length); tiles.frustumCulled = false; tiles.userData.pick = 'template (copy of the gene): mRNA — the name is beyond GCSE';
  const tBack = new THREE.Mesh(new THREE.BoxGeometry(1, 0.06, 0.08), bioMat({ color: GPAL.rna, roughness: 0.5 })); tBack.userData.pick = tiles.userData.pick;
  const tmpl = new THREE.Group(); tmpl.add(tiles, tBack); group.add(tmpl);
  const col = new THREE.Color(); const baseCol = { A: GPAL.A, U: GPAL.U, C: GPAL.C, G: GPAL.G };
  const L = rna.length * 0.2; tBack.scale.x = L; tBack.position.set(L / 2 - 0.1, -0.18, 0);
  for (let i = 0; i < rna.length; i++) { const M = new THREE.Matrix4().makeTranslation(i * 0.2 + Math.floor(i / 3) * 0.06, 0, 0); tiles.setMatrixAt(i, M); tiles.setColorAt(i, col.set(baseCol[rna[i]])); }
  const codonX = k => k * 0.66 + 0.3;
  const codonLabels = cods.map((c, k) => { const l = labelSprite(c, { kind: 'small' }); l.position.set(codonX(k), -0.6, 0.1); tmpl.add(l); return l; });
  const TMPL_IN = V(NX - 3.6, -0.6, 0.6), TMPL_OUT = V(-2.8, -1.6, 0);

  // ── ribosome (two subunits), carrier molecules, amino-acid chain
  const ribo = new THREE.Group(); group.add(ribo);
  const rMat = bioMat({ color: GPAL.ribosome, roughness: 0.6, mottle: 0.3 });
  const big = new THREE.Mesh(blobGeo(0.9, { seg: 28, amp: 0.08, sx: 1.3, sy: 0.8 }), rMat); big.position.y = 0.75; const small = new THREE.Mesh(blobGeo(0.6, { seg: 24, amp: 0.08, sx: 1.3, sy: 0.6 }), rMat); small.position.y = -0.45;
  [big, small].forEach(m => { m.userData.pick = 'ribosome: joins amino acids in the order set by the template'; ribo.add(m); });
  const carrierGeo = (() => { const g = new THREE.CylinderGeometry(0.12, 0.16, 0.9, 8); g.translate(0, 0.45, 0); return g; })();
  const carrierMat = bioMat({ color: GPAL.carrier, roughness: 0.5 });
  const carriers = [0, 1].map(() => { const g = new THREE.Group(); const body = new THREE.Mesh(carrierGeo, carrierMat); body.userData.pick = 'carrier molecule: brings a specific amino acid (tRNA: beyond GCSE)'; g.add(body); const aa = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), bioMat({ color: 0xffffff })); aa.position.y = 1.05; g.add(aa); g.userData.aa = aa; const l = labelSprite('', { kind: 'small' }); l.position.set(0.35, 0.4, 0); g.add(l); g.userData.l = l; group.add(g); return g; });
  const beadGeo = new THREE.SphereGeometry(0.22, low ? 12 : 18, low ? 8 : 12);
  const beads = tr.aa.map((a, j) => { const m = new THREE.Mesh(beadGeo, bioMat({ color: CLASS_COL[AA_CLASS[a]] || 0xcccccc, roughness: 0.45 })); m.userData.pick = `amino acid ${j + 1}: ${aa3(a)}`; group.add(m); const l = labelSprite(aa3(a), { kind: 'small' }); l.position.set(0, 0.34, 0); m.add(l); m.userData.l = l; return m; });
  const bondGeo = new THREE.BufferGeometry(); bondGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nAA * 2 * 3), 3));
  const bonds = new THREE.LineSegments(bondGeo, new THREE.LineBasicMaterial({ color: 0xe8f6f3 })); bonds.frustumCulled = false; group.add(bonds);
  // folded positions: a compact cluster with an active-site cleft (amino acids 5–7 line it)
  const FC = V(6.5, 3.0, 0);
  const folded = tr.aa.map((a, j) => { const t = j / (nAA - 1); const ang = t * Math.PI * 3.3; const r = 0.75 + 0.25 * Math.sin(j * 1.7); return FC.clone().add(V(Math.cos(ang) * r, (t - 0.5) * 1.5, Math.sin(ang) * r * 0.9)); });
  [4, 5, 6].forEach((j, k) => { folded[j] = FC.clone().add(V(-0.3 + k * 0.3, 0.95, 0.55)); });
  const envelope = new THREE.Mesh(blobGeo(1.35, { seg: 32, amp: 0.1, sy: 1.0 }), bioMat({ color: GPAL.enzyme, opacity: 0.35, roughness: 0.5, depthWrite: false })); envelope.position.copy(FC); envelope.userData.pick = 'enzyme: a protein with a specific shape'; group.add(envelope);
  const substrate = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32), bioMat({ color: GPAL.substrate, roughness: 0.4 })); substrate.position.copy(FC).add(V(0, 1.6, 0.6)); substrate.userData.pick = 'substrate: fits the active site'; group.add(substrate);
  const siteLab = labelSprite('active site', { kind: 'small' }); siteLab.position.copy(FC).add(V(0.0, 1.3, 0.9)); group.add(siteLab);
  const status = lab('', V(-1, 5.4, 0), { kind: 'status' });
  const readout = lab('', V(3.5, -3.6, 0), { kind: 'small' });
  lab('Nucleus', V(NX, 5.4, 0), { kind: 'title' }); lab('Cytoplasm', V(4.5, 5.0, 0), { kind: 'title' });

  const tmp = V();
  function chainPos(j, k) { // j-th amino acid while the ribosome is at codon k (chain trails up and back from the ribosome)
    const rib = V(TMPL_OUT.x + codonX(k), TMPL_OUT.y + 1.7, 0); const back = k - 1 - j;
    return rib.clone().add(V(-0.2 - back * 0.32, 0.25 + back * 0.28, Math.sin(back * 1.3) * 0.25));
  }
  function apply(dt = 0) {
    if (S.playing) { S.T += dt; if (S.step >= 2.99 && S.step < 3.01 && S.codon < nAA + 1) S.codon = Math.min(nAA + 1, S.codon + dt * 1.2); }
    if (Math.abs(S.step - S.target) > 1e-3) S.step += Math.sign(S.target - S.step) * Math.min(Math.abs(S.target - S.step), dt * 0.6);
    if (S.playing && S.step >= 3 && S.codon >= nAA + 1 && S.target < 4) S.target = 4;
    if (S.playing && S.step >= 3.999 && S.target < 5) S.target = 5;
    const s = S.step;
    // template: appears (1), travels out (2), stays in the cytoplasm
    const make = smooth(0.2, 1, s), move = smooth(1.2, 2, s);
    tmpl.visible = s > 0.2; tmpl.scale.set(Math.max(0.02, make), 1, 1);
    tmpl.position.copy(TMPL_IN).lerp(TMPL_OUT, move);
    codonLabels.forEach(l => { l.visible = S.labels && s > 1.6; });
    // ribosome sits over the codon being read
    const k = s < 3 ? 0 : s < 4 ? Math.min(nAA, Math.floor(S.codon)) : nAA;
    ribo.visible = s > 1.6 && s < 4.8; ribo.position.set(TMPL_OUT.x + codonX(k), TMPL_OUT.y + 0.6, 0);
    const made = s < 3 ? 0 : s >= 4 ? nAA : Math.min(nAA, Math.floor(S.codon));
    const fold = smooth(4.2, 5, s);
    beads.forEach((b, j) => {
      b.visible = j < made || (s >= 3 && j === made && s < 4);
      const free = chainPos(j, Math.max(made, j + 1)); tmp.copy(free).lerp(folded[j], fold); b.position.copy(tmp);
      b.userData.l.visible = S.labels && fold < 0.5;
    });
    const pos = bondGeo.attributes.position; for (let j = 0; j < nAA - 1; j++) { const a = beads[j], b = beads[j + 1]; const on = a.visible && b.visible; pos.setXYZ(2 * j, a.position.x, a.position.y, a.position.z); pos.setXYZ(2 * j + 1, on ? b.position.x : a.position.x, on ? b.position.y : a.position.y, on ? b.position.z : a.position.z); } pos.needsUpdate = true;
    // carriers: one arriving with the next amino acid, one leaving
    const reading = s >= 2.99 && s < 4 && k < nAA;
    carriers.forEach((c, i) => {
      c.visible = reading; if (!reading) return;
      const f = S.codon - Math.floor(S.codon); const kk = i === 0 ? k : Math.max(0, k - 1);
      const x = TMPL_OUT.x + codonX(kk); const yIn = i === 0 ? 3.0 - 2.4 * smooth(0, 0.6, f) : 0.6 + 2.6 * smooth(0, 1, f);
      c.position.set(x + (i === 0 ? 0.25 : -0.4), TMPL_OUT.y + yIn - 0.6, 0.6); c.rotation.z = Math.PI;
      const a = tr.aa[kk]; c.userData.aa.visible = i === 0; c.userData.aa.material.color.set(CLASS_COL[AA_CLASS[a]] || 0xcccccc);
      setLabelText(c.userData.l, i === 0 ? `${cods[kk]} → ${aa3(a)}` : '');
    });
    envelope.visible = fold > 0.6; envelope.material.opacity = 0.35 * smooth(0.6, 1, fold); substrate.visible = fold > 0.9; siteLab.visible = fold > 0.9;
    const stepI = clamp(Math.round(s), 0, 5);
    setLabelText(status, `${stepI + 1}/6 · ${PROTEIN_STEPS[stepI].name}`);
    setLabelText(readout, s < 3 ? `Gene: ${MODEL_GENE.length} bases = ${cods.length} triplets` : `Triplets read: ${Math.min(made, nAA)}${made >= nAA ? ' + stop (UAA)' : ''} · amino acids joined: ${made}`);
  }
  apply();
  const env = {
    group, fog, background: 0x031012, minDistance: 2, maxDistance: 50, near: 0.05, far: 300,
    legend: [{ label: 'Template bases: A, U (in place of T), C, G — letters shown', color: GPAL.U }, { label: 'Ribosome', color: GPAL.ribosome }, { label: 'Carrier molecule (tRNA: beyond GCSE)', color: GPAL.carrier }, { label: 'Amino acids (bead colour = type; names shown)', color: 0xd9b45a }, { label: 'Enzyme (folded protein)', color: GPAL.enzyme }],
    legendNote: 'Schematic, not to scale: a ribosome is about 25 nm across. Real proteins are usually hundreds of amino acids long; this model gene codes for 13. At GCSE, call the copy a "template" and the tRNA a "carrier molecule".',
    views: {
      overview: { pos: [-1.5, 1.6, 21], target: [-1.5, 0.6, 0], fov: 50 },
      nucleus: { pos: [NX + 1, 1.2, 10], target: [NX, 0.4, 0], fov: 46 },
      ribosome: { pos: [1.2, 0.6, 7], target: [1.2, 0.2, 0], fov: 46 },
      chain: { pos: [3.5, 1.8, 8], target: [3, 1.2, 0], fov: 46 },
      enzyme: { pos: [6.5, 3.6, 5.2], target: [6.5, 3.1, 0], fov: 44 }
    },
    anchors: anchors({ nucleus: [NX - 3.4, 3.2, 1.5], gene: [NX - 1, 1.4, 0.8], pore: [NX + 4.9, -0.6, -0.2], template: [-1.6, -1.6, 0.4], ribosome: [1.0, 0.0, 0.9], carrier: [0.8, 2.0, 0.8], chain: [1.4, 2.6, 0.4], enzyme: [6.5, 1.8, 1.2], activeSite: [6.5, 4.1, 0.9] }),
    update(dt) { apply(dt); },
    setOption(k, v) {
      if (k === 'step') { S.target = clamp(+v, 0, 5); if (S.target >= 3 && S.codon === 0 && !S.playing) S.codon = S.target > 3 ? nAA + 1 : 0; if (S.reduced) S.step = S.target; }
      else if (k === 'jump') { S.step = S.target = clamp(+v, 0, 5); S.codon = S.step > 3 ? nAA + 1 : S.codon; }
      else if (k === 'codon') { S.step = S.target = 3; S.codon = clamp(+v, 0, nAA + 1); }
      else if (k === 'playing') { S.playing = !!v; if (S.playing && S.step >= 5) { S.step = S.target = 0; S.codon = 0; } if (S.playing && S.target < 3) S.target = 3; }
      else if (k === 'labels') S.labels = !!v;
      else if (k === 'reduced') S.reduced = !!v;
      apply();
    },
    getState() {
      const made = S.step < 3 ? 0 : S.step >= 4 ? nAA : Math.min(nAA, Math.floor(S.codon));
      return { step: Math.round(S.step), stepId: PROTEIN_STEPS[clamp(Math.round(S.step), 0, 5)].id, gene: MODEL_GENE, template: rna, codons: cods, protein: tr.aa.map(aa3), aminoAcidsJoined: made, complete: made >= nAA, stopCodon: cods[cods.length - 1] };
    },
    dispose() { }
  };
  return env;
}
