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
 * V1.1 — four GCSE stages (option pStage 0–3), each with one objective:
 *  1 Genetic instructions: the order of bases (in triplets) sets the order of amino acids     (internal steps 0)
 *  2 Copying: a copy (template) of the gene's base sequence leaves the nucleus                (steps 1–2)
 *  3 Building: carriers bring amino acids; ONLY the current triplet and amino acid are named   (step 3; 4 = chain complete)
 *  4 Folding: shape → function, with enzyme, hormone and structural-protein examples          (step 5)
 * Codons, anticodons, start/stop signals, mRNA/tRNA and the U-for-T detail are named only on Advanced Exploration.
 * The fold is a schematic: it shows THAT a chain folds into a specific shape; it does not predict real folding.
 * Options: pStage (0–3), step (0–5 target), jump, codon, playing, labels, tier, reduced.
 */
import { THREE, V, curve, backdrop, lightRig, anchors, labelSprite, setLabelText, bioMat, membraneMat, blobGeo, clamp, smooth, rng } from './common.js';
import { GPAL, buildDNA } from './genkit.js';
import { MODEL_GENE, translate, codingToRNA, triplets, aa3, AA_CLASS } from '../sim/genetics.js';

export const PROTEIN_STAGES = [
  { id: 'instructions', step: 0, name: 'Genetic instructions: three bases code for one amino acid' },
  { id: 'copying', step: 2, name: 'Copying: a copy of the gene leaves the nucleus' },
  { id: 'building', step: 3, name: 'Building: carriers bring amino acids in the right order' },
  { id: 'folding', step: 5, name: 'Folding: the chain folds into a shape that fits its job' }
];
const stageOf = s => (s < 0.6 ? 0 : s < 2.6 ? 1 : s < 4.5 ? 2 : 3);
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
  const S = { step: 0, target: 0, codon: 0, playing: false, T: 0, labels: true, tier: 'higher', cutaway: true };
  const lab = (t, p, o) => { const l = labelSprite(t, o); l.position.copy(p); group.add(l); return l; };

  // ── nucleus (cut-away) with the DNA lying horizontally
  const NX = -9;
  const nucleus = new THREE.Mesh(new THREE.SphereGeometry(5, 48, 32, Math.PI * 0.1, Math.PI * 1.8), membraneMat(GPAL.envelope, 0.28, 0.5)); nucleus.material.side = THREE.DoubleSide; nucleus.rotation.y = Math.PI / 2; nucleus.position.set(NX, 0, -1); nucleus.userData.pick = 'nucleus'; group.add(nucleus);
  const pore = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.12, 8, 24), bioMat({ color: 0x9fd0dc })); pore.position.set(NX + 4.9, -0.6, -0.4); pore.rotation.y = Math.PI / 2; pore.userData.pick = 'nuclear pore'; group.add(pore);
  const seq = 'GATC' + MODEL_GENE + 'CTAG';
  const dna = buildDNA({ seq, gene: [4, 4 + MODEL_GENE.length], quality: 'low' });
  dna.group.rotation.z = -Math.PI / 2; dna.group.scale.setScalar(0.5); dna.group.position.set(NX, 1.4, 0); group.add(dna.group);
  lab('gene: a section of DNA', V(NX, 2.4, 0.5), { key: 'gene', priority: 4 });
  // stage 1: one triplet of the gene highlighted, and the one amino acid it codes for
  const tripBox = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.15, 1.15), new THREE.MeshBasicMaterial({ color: GPAL.gene, transparent: true, opacity: 0.28, depthWrite: false })); tripBox.userData.noOcclude = true; group.add(tripBox);
  const tripAA = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 12), bioMat({ color: 0xd9b45a, roughness: 0.45 })); tripAA.userData.pick = 'one amino acid'; group.add(tripAA);
  const tripArrow = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 10), new THREE.MeshBasicMaterial({ color: GPAL.gene })); group.add(tripArrow);
  const tripLab = lab('', V(), { key: 'triplet', priority: 6 });
  const tripAALab = lab('', V(), { key: 'aa', priority: 5 });

  // ── template strand: a row of base tiles (U in place of T), coloured by base, grouped in triplets
  const tileGeo = new THREE.BoxGeometry(0.17, 0.32, 0.12);
  const tiles = new THREE.InstancedMesh(tileGeo, bioMat({ color: 0xffffff, roughness: 0.5 }), rna.length); tiles.frustumCulled = false; tiles.userData.pick = 'template (copy of the gene): mRNA — the name is beyond GCSE';
  const tBack = new THREE.Mesh(new THREE.BoxGeometry(1, 0.06, 0.08), bioMat({ color: GPAL.rna, roughness: 0.5 })); tBack.userData.pick = tiles.userData.pick;
  const tmpl = new THREE.Group(); tmpl.add(tiles, tBack); group.add(tmpl);
  const col = new THREE.Color(); const baseCol = { A: GPAL.A, U: GPAL.U, C: GPAL.C, G: GPAL.G };
  const L = rna.length * 0.2; tBack.scale.x = L; tBack.position.set(L / 2 - 0.1, -0.18, 0);
  for (let i = 0; i < rna.length; i++) { const M = new THREE.Matrix4().makeTranslation(i * 0.2 + Math.floor(i / 3) * 0.06, 0, 0); tiles.setMatrixAt(i, M); tiles.setColorAt(i, col.set(baseCol[rna[i]])); }
  const codonX = k => k * 0.66 + 0.3;
  const curBox = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.5, 0.3), new THREE.MeshBasicMaterial({ color: GPAL.gene, transparent: true, opacity: 0.35, depthWrite: false })); curBox.userData.noOcclude = true; tmpl.add(curBox);
  const tmplLab = labelSprite('copy of the gene (template)', { key: 'template', priority: 5 }); tmplLab.position.set(L * 0.35, -0.55, 0.1); tmpl.add(tmplLab);
  const TMPL_IN = V(NX - 3.6, -0.6, 0.6), TMPL_OUT = V(-2.8, -1.6, 0);

  // ── ribosome (two subunits), carrier molecules, amino-acid chain
  const ribo = new THREE.Group(); group.add(ribo);
  const rMat = bioMat({ color: GPAL.ribosome, roughness: 0.6, mottle: 0.3 });
  // cutaway (camera direction): the ribosome is drawn see-through so the triplet, carrier and new bond stay visible
  const applyCutaway = () => { rMat.transparent = S.cutaway; rMat.opacity = S.cutaway ? 0.42 : 1; rMat.depthWrite = !S.cutaway; rMat.needsUpdate = true; };
  const big = new THREE.Mesh(blobGeo(0.9, { seg: 28, amp: 0.08, sx: 1.3, sy: 0.8 }), rMat); big.position.y = 0.75; const small = new THREE.Mesh(blobGeo(0.6, { seg: 24, amp: 0.08, sx: 1.3, sy: 0.6 }), rMat); small.position.y = -0.45;
  [big, small].forEach(m => { m.userData.pick = 'ribosome: joins amino acids in the order set by the template'; ribo.add(m); });
  const carrierGeo = (() => { const g = new THREE.CylinderGeometry(0.12, 0.16, 0.9, 8); g.translate(0, 0.45, 0); return g; })();
  const carrierMat = bioMat({ color: GPAL.carrier, roughness: 0.5 });
  const carriers = [0, 1].map(i => { const g = new THREE.Group(); const body = new THREE.Mesh(carrierGeo, carrierMat); body.userData.pick = 'carrier molecule: brings a specific amino acid (tRNA: beyond GCSE)'; g.add(body); const aa = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), bioMat({ color: 0xffffff })); aa.position.y = 1.05; g.add(aa); g.userData.aa = aa; const l = labelSprite('', { key: i === 0 ? 'carrier' : null, priority: 6 }); l.position.set(0.35, 0.4, 0); g.add(l); g.userData.l = l; group.add(g); return g; });
  const riboLab = labelSprite('ribosome', { key: 'ribosome', priority: 5 }); riboLab.position.set(0, 1.5, 0); ribo.add(riboLab);
  const beadGeo = new THREE.SphereGeometry(0.22, low ? 12 : 18, low ? 8 : 12);
  const beads = tr.aa.map((a, j) => { const m = new THREE.Mesh(beadGeo, bioMat({ color: CLASS_COL[AA_CLASS[a]] || 0xcccccc, roughness: 0.45 })); m.userData.pick = `amino acid ${j + 1}: ${aa3(a)}`; group.add(m); const l = labelSprite('', { key: 'chain', priority: 4 }); l.position.set(0, 0.34, 0); m.add(l); m.userData.l = l; return m; });
  const bondGeo = new THREE.BufferGeometry(); bondGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nAA * 2 * 3), 3));
  const bonds = new THREE.LineSegments(bondGeo, new THREE.LineBasicMaterial({ color: 0xe8f6f3 })); bonds.frustumCulled = false; group.add(bonds);
  // folded positions: a compact cluster with an active-site cleft (amino acids 5–7 line it)
  const FC = V(6.5, 3.0, 0);
  const folded = tr.aa.map((a, j) => { const t = j / (nAA - 1); const ang = t * Math.PI * 3.3; const r = 0.75 + 0.25 * Math.sin(j * 1.7); return FC.clone().add(V(Math.cos(ang) * r, (t - 0.5) * 1.5, Math.sin(ang) * r * 0.9)); });
  [4, 5, 6].forEach((j, k) => { folded[j] = FC.clone().add(V(-0.3 + k * 0.3, 0.95, 0.55)); });
  const envelope = new THREE.Mesh(blobGeo(1.35, { seg: 32, amp: 0.1, sy: 1.0 }), bioMat({ color: GPAL.enzyme, opacity: 0.35, roughness: 0.5, depthWrite: false })); envelope.position.copy(FC); envelope.userData.pick = 'enzyme: a protein with a specific shape'; group.add(envelope);
  const substrate = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32), bioMat({ color: GPAL.substrate, roughness: 0.4 })); substrate.position.copy(FC).add(V(0, 1.6, 0.6)); substrate.userData.pick = 'substrate: fits the active site'; group.add(substrate);
  const siteLab = labelSprite('enzyme: its active site fits one substrate', { key: 'enzyme', priority: 6 }); siteLab.position.copy(FC).add(V(0.0, 1.3, 0.9)); group.add(siteLab);
  // stage 4: two more examples of shape → function (schematic shapes, not predicted structures)
  const examples = new THREE.Group(); group.add(examples);
  const HC = FC.clone().add(V(4.2, 0.4, 0));
  const hormone = new THREE.Mesh(blobGeo(0.42, { seg: 24, amp: 0.12, seed: 5 }), bioMat({ color: 0xe8a0c8, roughness: 0.45 })); hormone.position.copy(HC).add(V(0, 0.75, 0)); hormone.userData.pick = 'hormone (a protein, e.g. insulin): its shape fits a receptor'; examples.add(hormone);
  const memb = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.22, 1.0), bioMat({ color: GPAL.membrane, roughness: 0.6, opacity: 0.8 })); memb.position.copy(HC).add(V(0, -0.55, 0)); memb.userData.pick = 'cell membrane of a target cell'; examples.add(memb);
  const rec = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.14, 10, 24, Math.PI), bioMat({ color: 0x77c7e6, roughness: 0.45 })); rec.rotation.z = Math.PI; rec.position.copy(HC).add(V(0, -0.05, 0)); rec.userData.pick = 'receptor: the hormone fits it'; examples.add(rec);
  const CC = FC.clone().add(V(2.0, -2.7, 0));
  const colMat = bioMat({ color: 0xf0e2b8, roughness: 0.5 });
  for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i <= 60; i++) { const t = i / 60; const a = t * Math.PI * 6 + k * 2 * Math.PI / 3; pts.push(V(-2 + 4 * t, Math.cos(a) * 0.16, Math.sin(a) * 0.16)); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.07, 8), colMat); m.position.copy(CC); m.userData.pick = 'collagen: a structural protein made of three twisted chains'; examples.add(m); }
  const exLab = (t, p, key) => { const l = labelSprite(t, { key, priority: 6 }); l.position.copy(p); examples.add(l); return l; };
  exLab('hormone (e.g. insulin): fits receptors on target cells', HC.clone().add(V(0, 1.3, 0)), 'hormone');
  exLab('structural protein (collagen): strong fibres', CC.clone().add(V(0, -0.5, 0)), 'collagen');
  exLab('A model: it shows that chains fold into specific shapes; it does not predict real folding', FC.clone().add(V(2.0, -4.0, 0)), 'fold-note');
  const status = lab('', V(-1, 5.4, 0), { kind: 'status' });
  let placeStatus = null; // set once the camera targets exist
  const readout = lab('', V(3.5, -3.6, 0), { kind: 'small', data: true, free: true });
  lab('Nucleus', V(NX, 5.4, 0), { kind: 'title', key: 'nucleus-t' }); lab('Cytoplasm', V(4.5, 5.0, 0), { kind: 'title', key: 'cyto-t' });
  const adv = () => S.tier === 'advanced';
  const dnaTrips = MODEL_GENE.match(/.{3}/g);

  const tmp = V();
  function chainPos(j, k) { // j-th amino acid while the ribosome is at codon k (chain trails up and back from the ribosome)
    const rib = V(TMPL_OUT.x + codonX(k), TMPL_OUT.y + 1.7, 0); const back = k - 1 - j;
    return rib.clone().add(V(-0.2 - back * 0.32, 0.25 + back * 0.28, Math.sin(back * 1.3) * 0.25));
  }
  function apply(dt = 0) {
    if (S.playing) { S.T += dt; if (S.step >= 2.99 && S.step < 3.01 && S.codon < nAA + 1) S.codon = Math.min(nAA + 1, S.codon + dt * 1.2); }
    if (Math.abs(S.step - S.target) > 1e-3) S.step += Math.sign(S.target - S.step) * Math.min(Math.abs(S.target - S.step), dt * 0.6);
    if (S.playing && S.step >= 3 && S.codon >= nAA + 1 && S.target < 4) S.target = 4;
    if (S.playing && S.step >= 3.999 && S.target < 5 && S.lock !== 2) S.target = 5;
    const s = S.step;
    // template: appears (1), travels out (2), stays in the cytoplasm
    const make = smooth(0.2, 1, s), move = smooth(1.2, 2, s);
    tmpl.visible = s > 0.2 && s < 4.6; tmpl.scale.set(Math.max(0.02, make), 1, 1);
    tmpl.position.copy(TMPL_IN).lerp(TMPL_OUT, move);
    // ribosome sits over the codon being read
    const k = s < 3 ? 0 : s < 4 ? Math.min(nAA, Math.floor(S.codon)) : nAA;
    ribo.visible = s > 1.6 && s < 4.8; ribo.position.set(TMPL_OUT.x + codonX(k), TMPL_OUT.y + 0.6, 0);
    const made = s < 3 ? 0 : s >= 4 ? nAA : Math.min(nAA, Math.floor(S.codon));
    const fold = smooth(4.2, 5, s);
    beads.forEach((b, j) => {
      b.visible = j < made || (s >= 3 && j === made && s < 4);
      const free = chainPos(j, Math.max(made, j + 1)); tmp.copy(free).lerp(folded[j], fold); b.position.copy(tmp);
      // only the newest amino acid is named (never the whole chain at once)
      const newest = j === made - 1 && s < 4.2; b.userData.l.visible = S.labels && newest;
      if (newest) setLabelText(b.userData.l, `chain of amino acids: ${made} joined`);
    });
    // stage 1: one triplet of the gene → one amino acid
    const st1 = s < 0.6; tripBox.visible = tripAA.visible = tripArrow.visible = st1; tripLab.visible = tripAALab.visible = st1 && S.labels;
    if (st1) {
      const kT = 1; // the second triplet (GCT → Ala): an ordinary triplet, not the start
      dna.group.updateMatrixWorld(true);
      const pA = dna.group.localToWorld(dna.anchorFor(4 + kT * 3 + 1).clone());
      tripBox.position.copy(pA); tripBox.rotation.set(0, 0, 0);
      tripArrow.position.copy(pA).add(V(0, -1.0, 0)); tripArrow.rotation.z = Math.PI;
      tripAA.position.copy(pA).add(V(0, -1.6, 0));
      setLabelText(tripLab, adv() ? `triplet ${dnaTrips[kT]} (codon ${cods[kT]} in the copy)` : `three bases: ${dnaTrips[kT].split('').join(' ')}`);
      tripLab.position.copy(pA).add(V(0, 0.75, 0.3));
      setLabelText(tripAALab, `code for one amino acid (${aa3(tr.aa[kT])})`); tripAALab.position.copy(tripAA.position).add(V(0.0, -0.4, 0.3));
    }
    // the triplet being read: highlighted on the template (stage 3 only)
    const readingNow = s >= 2.99 && s < 4 && k < nAA;
    curBox.visible = readingNow; if (readingNow) curBox.position.set(codonX(k) - 0.06, -0.05, 0);
    tmplLab.visible = S.labels && s > 0.6 && s < 2.99;
    examples.visible = fold > 0.95;
    const pos = bondGeo.attributes.position; for (let j = 0; j < nAA - 1; j++) { const a = beads[j], b = beads[j + 1]; const on = a.visible && b.visible; pos.setXYZ(2 * j, a.position.x, a.position.y, a.position.z); pos.setXYZ(2 * j + 1, on ? b.position.x : a.position.x, on ? b.position.y : a.position.y, on ? b.position.z : a.position.z); } pos.needsUpdate = true;
    // carriers: one arriving with the next amino acid, one leaving
    const reading = s >= 2.99 && s < 4 && k < nAA;
    carriers.forEach((c, i) => {
      c.visible = reading; if (!reading) return;
      const f = S.codon - Math.floor(S.codon); const kk = i === 0 ? k : Math.max(0, k - 1);
      const x = TMPL_OUT.x + codonX(kk); const yIn = i === 0 ? 3.0 - 2.4 * smooth(0, 0.6, f) : 0.6 + 2.6 * smooth(0, 1, f);
      c.position.set(x + (i === 0 ? 0.25 : -0.4), TMPL_OUT.y + yIn - 0.6, 0.6); c.rotation.z = Math.PI;
      const a = tr.aa[kk]; c.userData.aa.visible = i === 0; c.userData.aa.material.color.set(CLASS_COL[AA_CLASS[a]] || 0xcccccc);
      setLabelText(c.userData.l, i === 0 ? (adv() ? `codon ${cods[kk]} → ${aa3(a)} (tRNA carrier)` : `carrier brings amino acid ${kk + 1}: ${aa3(a)}`) : '');
    });
    envelope.visible = fold > 0.6; envelope.material.opacity = 0.35 * smooth(0.6, 1, fold); substrate.visible = fold > 0.9; siteLab.visible = fold > 0.9;
    const g = stageOf(s);
    setLabelText(status, `Stage ${g + 1} of 4 · ${PROTEIN_STAGES[g].name}`);
    placeStatus?.(); // the stage caption sits just above whatever the camera is framing
    readout.position.copy(fold > 0.5 ? FC.clone().add(V(0, -1.9, 0)) : V(3.5, -3.6, 0));
    setLabelText(readout, s < 3 ? `Model gene: ${MODEL_GENE.length} bases = ${cods.length} triplets: ${nAA} code for amino acids, the last marks the end`
      : made >= nAA ? `Chain complete: ${nAA} amino acids. The last triplet codes for no amino acid: it ends the chain${adv() ? ' (stop codon UAA)' : ''}.` : `Amino acids joined: ${made} of ${nAA}`);
  }
  apply(); applyCutaway();
  const env = {
    group, fog, background: 0x031012, minDistance: 2, maxDistance: 50, near: 0.05, far: 300,
    legend: [{ label: 'Copy of the gene (template)', color: GPAL.U }, { label: 'Ribosome', color: GPAL.ribosome }, { label: 'Carrier molecule (tRNA: beyond GCSE)', color: GPAL.carrier }, { label: 'Amino acids (bead colour = type; names shown)', color: 0xd9b45a }, { label: 'Enzyme (folded protein)', color: GPAL.enzyme }],
    legendNote: 'Schematic, not to scale: a ribosome is about 25 nm across. Real proteins are usually hundreds of amino acids long; this model gene codes for 13. At GCSE, call the copy a "template" and the tRNA a "carrier molecule".',
    views: {
      overview: { pos: [-1.5, 1.6, 21], target: [-1.5, 0.6, 0], fov: 50 },
      nucleus: { pos: [NX + 1, 1.2, 10], target: [NX, 0.4, 0], fov: 46 },
      ribosome: { pos: [1.2, 0.6, 7], target: [1.2, 0.2, 0], fov: 46 },
      chain: { pos: [3.5, 1.8, 8], target: [3, 1.2, 0], fov: 46 },
      enzyme: { pos: [6.5, 3.6, 5.2], target: [6.5, 3.1, 0], fov: 44, focus: [6.5, 3.0, 0, 1.3] },
      folding: { pos: [8.6, 1.6, 12.5], target: [8.6, 1.4, 0], fov: 46, focus: [6.5, 3.0, 0, 1.4] },
      instructions: { pos: [NX + 0.5, 0.6, 8.5], target: [NX + 0.5, 0.6, 0], fov: 46 }
    },
    anchors: anchors({ nucleus: [NX - 3.4, 3.2, 1.5], gene: [NX - 1, 1.4, 0.8], pore: [NX + 4.9, -0.6, -0.2], template: [-1.6, -1.6, 0.4], ribosome: [1.0, 0.0, 0.9], carrier: [0.8, 2.0, 0.8], chain: [1.4, 2.6, 0.4], enzyme: [6.5, 1.8, 1.2], activeSite: [6.5, 4.1, 0.9] }),
    update(dt) { apply(dt); },
    setOption(k, v) {
      if (k === 'pStage') { const g = clamp(Math.round(+v), 0, 3); S.lock = g; const st = PROTEIN_STAGES[g].step;
        if (g === 2) { S.step = S.target = 3; S.codon = S.reduced ? 5 : 0; S.playing = !S.reduced; }
        else if (g === 1) { S.playing = false; S.codon = 0; S.step = S.reduced ? 2 : 0.7; S.target = 2; }
        else { S.playing = false; S.step = S.target = st; S.codon = st > 3 ? nAA + 1 : 0; } }
      else if (k === 'tier') S.tier = v;
      else if (k === 'step' || k === 'jump') S.lock = null;
      if (k === 'pStage' || k === 'tier') { /* handled */ }
      else if (k === 'step') { S.target = clamp(+v, 0, 5); if (S.target >= 3 && S.codon === 0 && !S.playing) S.codon = S.target > 3 ? nAA + 1 : 0; if (S.reduced) S.step = S.target; }
      else if (k === 'jump') { S.step = S.target = clamp(+v, 0, 5); S.codon = S.step > 3 ? nAA + 1 : S.codon; }
      else if (k === 'codon') { S.step = S.target = 3; S.codon = clamp(+v, 0, nAA + 1); }
      else if (k === 'playing') { S.playing = !!v; if (S.playing && S.step >= 5) { S.step = S.target = 0; S.codon = 0; } if (S.playing && S.target < 3) S.target = 3; }
      else if (k === 'labels') S.labels = !!v;
      else if (k === 'cutaway') { S.cutaway = !!v; applyCutaway(); }
      else if (k === 'reduced') S.reduced = !!v;
      apply();
    },
    getState() {
      const made = S.step < 3 ? 0 : S.step >= 4 ? nAA : Math.min(nAA, Math.floor(S.codon));
      return { pStage: stageOf(S.step), stageId: PROTEIN_STAGES[stageOf(S.step)].id, stageCount: 4, step: Math.round(S.step), stepId: PROTEIN_STEPS[clamp(Math.round(S.step), 0, 5)].id, gene: MODEL_GENE, template: rna, codons: cods, protein: tr.aa.map(aa3), aminoAcidsJoined: made, complete: made >= nAA, stopCodon: cods[cods.length - 1] };
    },
    dispose() { }
  };
  /* camera direction: the camera follows the process — the gene's triplet in the nucleus → the copy being made and
     leaving through the pore → translation in the cytoplasm (a window of the template that moves on every four
     triplets: stable targets, restrained movement; the nucleus is out of frame) → the complete chain → folding. */
  const B = (x0, y0, z0, x1, y1, z1) => new THREE.Box3(V(x0, y0, z0), V(x1, y1, z1));
  const objBox = (...os) => { const b = new THREE.Box3(); os.flat().forEach(o => { if (o && o.visible !== false) b.expandByObject(o); }); return b; };
  const madeNow = () => (S.step < 3 ? 0 : S.step >= 4 ? nAA : Math.min(nAA, Math.floor(S.codon)));
  const kNow = () => (S.step < 3 ? 0 : S.step < 4 ? Math.min(nAA, Math.floor(S.codon)) : nAA);
  const winBox = w => { const x = TMPL_OUT.x; return B(x + codonX(4 * w) - 2.4, TMPL_OUT.y - 0.9, -0.9, x + codonX(4 * w + 4) + 1.0, TMPL_OUT.y + 3.4, 1.2); };
  const T = {
    instructions: { box: () => { group.updateMatrixWorld(true); const p = tripBox.position; return B(p.x - 3.0, p.y - 2.1, -1, p.x + 3.0, p.y + 1.4, 1); }, label: 'one triplet of the gene' },
    copying: { box: () => { const b = objBox(pore); if (tmpl.visible) b.union(objBox(tmpl)); if (S.step < 1.3) b.union(B(NX - 4, -1.2, -1, NX + 1, 2.2, 1)); return b; }, track: true, label: 'the copy of the gene leaving the nucleus' },
    chain: { box: () => objBox(beads.filter(b => b.visible), ribo.visible ? ribo : null), track: true, label: 'the complete chain' },
    folding: { box: () => { const b = objBox(envelope, substrate, beads); if (examples.visible) b.union(objBox(examples)); return b; }, track: true, solid: false, label: 'the folded protein and its job' },
    enzyme: { box: () => objBox(envelope, substrate), label: 'the enzyme and its substrate', fill: 0.6 },
    ribo: { box: () => objBox(ribo, carriers, curBox).union(B(ribo.position.x - 1.4, TMPL_OUT.y - 0.5, -0.4, ribo.position.x + 1.4, TMPL_OUT.y + 0.3, 0.4)), label: 'the ribosome', fill: 0.6 },
    codon: { box: () => { const x = TMPL_OUT.x + codonX(kNow()); return B(x - 0.75, TMPL_OUT.y - 0.45, -0.3, x + 0.95, TMPL_OUT.y + 1.6, 1.0); }, label: 'a triplet and its carrier', fill: 0.78 },
    bond: { box: () => { const m = madeNow(); return objBox(beads.slice(Math.max(0, m - 2), m + 1).filter(b => b.visible)).expandByScalar(0.35); }, label: 'the bond joining two amino acids', fill: 0.7 },
    growing: { box: () => objBox(beads.filter(b => b.visible), ribo), track: true, label: 'the growing chain' }
  };
  for (let w = 0; w < 5; w++) T['build' + w] = { box: () => winBox(w), label: 'the ribosome reading the template', duration: 1.8 };
  placeStatus = () => { const t = T[env.camera?.current?.() ?? '']; const b = t?.box?.(); if (b && !b.isEmpty()) status.position.set((b.min.x + b.max.x) / 2, b.max.y + 0.55, 0); };
  env.camera = {
    current: view => {
      const s = S.step;
      if (s < 0.6) return 'instructions';
      if (s < 2.6) return 'copying';
      if (s < 4) return 'build' + Math.min(4, Math.floor(kNow() / 4));
      if (s < 4.5) return 'chain';
      return view === 'enzyme' ? 'enzyme' : 'folding';
    },
    target: k => T[k] || null,
    specimen: () => (S.step >= 4.5 ? 'folding' : S.step >= 2.6 ? 'growing' : 'copying'),
    presets: [
      { id: 'ribo', label: 'Ribosome overview', target: 'ribo', options: { pStage: 2, playing: false, codon: 4, cutaway: true } },
      { id: 'codon', label: 'Triplet and carrier close-up', target: 'codon', options: { pStage: 2, playing: false, codon: 5.3, cutaway: true } },
      { id: 'bond', label: 'Amino acids joining (bond) close-up', target: 'bond', options: { pStage: 2, playing: false, codon: 6.5, cutaway: true } },
      { id: 'growing', label: 'Growing chain', target: 'growing', options: { pStage: 2, playing: false, codon: 9.5, cutaway: true } },
      { id: 'complete', label: 'Completed chain', target: 'chain', options: { jump: 4, playing: false } },
      { id: 'fold', label: 'Folded protein (turn it to inspect)', target: 'enzyme', options: { pStage: 3 } },
      { id: 'solid', label: 'Ribosome drawn solid', target: 'ribo', options: { cutaway: false } }
    ]
  };
  return env;
}
