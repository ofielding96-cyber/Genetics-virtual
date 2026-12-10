/**
 * FLAGSHIP — DNA explorer (CP2). A section of B-DNA at molecular scale (1 scene unit = 1 nm).
 *  - two continuous sugar–phosphate backbones outside, complementary bases inside; right-handed; 10.5 bp per turn;
 *    0.34 nm rise; about 2 nm wide; major and minor grooves; antiparallel strands (5′→3′ labels);
 *  - a gene is highlighted as a SECTION OF THE SAME MOLECULE (not a separate object);
 *  - nucleotide inspector, in its OWN view away from the helix (V1.1: never beside the helix by default):
 *    'schematic' (GCSE default): phosphate = circle, sugar = pentagon, base = rectangle, as in textbooks;
 *    'detailed' (optional): a ball-and-stick deoxyadenosine monophosphate (dAMP; correct atoms and bonds) — pupils
 *    never need to identify atoms;
 *  - V1.1 labels: GCSE labels (double helix, backbone, bases, nucleotide, gene; complementary pairs = HT); 5′/3′ ends,
 *    grooves and hydrogen bonds are Advanced Exploration only; scale bars appear only on request (option scale) or
 *    on the Advanced Exploration pathway;
 *  - base-pair builder: the app sets strand 2; mismatches are shown as unpaired bases with a gap (never forced);
 *  - optional hydrogen bonds (2 for A–T, 3 for C–G: Advanced Exploration only).
 * Options: spin, hbonds, gene (bool), part ('all'|'backbone'|'bases'|'phosphate'|'sugar'|'base'), bottom (strand-2 string or null), seq,
 *          nucleotideView ('schematic'|'detailed'), scale (bool), tier ('foundation'|'higher'|'advanced').
 */
import { THREE, V, backdrop, lightRig, anchors, labelSprite, setLabelText, approach, bioMat } from './common.js';
import { buildDNA, buildNucleotide, BDNA, GPAL, bdnaFrame } from './genkit.js';
import { MODEL_GENE, clean } from '../sim/genetics.js';

/** Default molecule: 6 bp of flanking DNA, the model gene (42 bp), 6 bp flanking — 54 bp, just over five turns. */
export const DNA_SEQ = 'TACGTC' + MODEL_GENE + 'GATCCA';
export const GENE_RANGE = [6, 6 + MODEL_GENE.length];

export function buildDNAScene({ quality = 'high' } = {}) {
  const low = quality === 'low';
  const group = new THREE.Group();
  backdrop(group, '#0d3236', '#020a0b');
  lightRig(group, { sky: 0xe8fff9, ground: 0x10282a, keyPos: [8, 12, 14] });
  const fog = new THREE.FogExp2(0x031012, 0.012);
  const S = { seq: DNA_SEQ, bottom: null, spin: true, angle: 0, hbonds: false, gene: true, part: 'all', builder: false, nucleotideView: 'schematic', scale: false, tier: 'higher' };

  // ── the helix, centred on y = 0 and tilted slightly so the grooves read at a glance
  const helixHolder = new THREE.Group(); group.add(helixHolder);
  let dna = null;
  const labs = [];
  const lab = (text, p, opts) => { const l = labelSprite(text, opts); l.position.copy(p); helixHolder.add(l); labs.push(l); return l; };
  function rebuild() {
    if (dna) { helixHolder.remove(dna.group); dna.group.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    dna = buildDNA({ seq: S.seq, bottom: S.bottom, gene: S.gene ? GENE_RANGE : null, quality, hbonds: S.hbonds });
    helixHolder.add(dna.group);
  }
  rebuild();
  const n = S.seq.length;
  const f0 = bdnaFrame(0, -(n - 1) * BDNA.rise / 2), fN = bdnaFrame(n - 1, -(n - 1) * BDNA.rise / 2);
  const yTop = fN.y, yBot = f0.y;
  // end labels (Advanced Exploration): strand 1 runs 5′→3′ upwards; strand 2 runs the other way (antiparallel)
  const adv = { kind: 'small', key: 'ends', tier: 'adv' };
  lab("strand 1: 5′ end", f0.s1.clone().add(V(0.2, -0.5, 0)), adv);
  lab("strand 1: 3′ end", fN.s1.clone().add(V(0.2, 0.5, 0)), adv);
  lab("strand 2: 3′ end", f0.s2.clone().add(V(-0.2, -0.5, 0)), adv);
  lab("strand 2: 5′ end", fN.s2.clone().add(V(-0.2, 0.5, 0)), adv);

  const fixedG = new THREE.Group(); group.add(fixedG);
  const flab = (text, p, opts) => { const l = labelSprite(text, opts); l.position.copy(p); fixedG.add(l); return l; };
  // GCSE labels: fixed anchors on the helix surface/axis (the helix spins through them, so occlusion is not tested)
  const fix = (key, prio, tier = 'core') => ({ key, priority: prio, tier, occlude: false });
  flab('double helix: two strands twisted together', V(1.0, yTop - 1.6, 0.4), fix('helix', 6));
  flab('sugar–phosphate backbone (outside)', V(-0.95, -2.0, 0.3), fix('backbone', 5));
  flab('bases: A, T, C and G (inside)', V(0.0, -3.2, 0.5), fix('bases', 5));
  flab('complementary pairs: A with T, C with G', V(0.0, -1.7, 0.5), fix('pairs', 7, 'ht'));
  // scale information: only on request (option scale) or on the Advanced Exploration pathway
  const scaleG = new THREE.Group(); fixedG.add(scaleG);
  const slab = (text, p) => { const l = labelSprite(text, { kind: 'small', data: true }); l.position.copy(p); scaleG.add(l); return l; };
  const scaleMat = new THREE.MeshBasicMaterial({ color: 0xf2c14e });
  const bar = (a, b) => { const d = b.clone().sub(a); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, d.length(), 6), scaleMat); m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.userData.pick = 'scale bar'; scaleG.add(m); return m; };
  const turnY0 = bdnaFrame(14, yBot).y, turnY1 = turnY0 + BDNA.bpPerTurn * BDNA.rise;
  bar(V(1.75, turnY0, 0), V(1.75, turnY1, 0)); bar(V(1.6, turnY0, 0), V(1.9, turnY0, 0)); bar(V(1.6, turnY1, 0), V(1.9, turnY1, 0));
  slab('one complete turn ≈ 10.5 base pairs ≈ 3.6 nm', V(2.0, (turnY0 + turnY1) / 2, 0));
  const wy = yBot - 0.9; bar(V(-1, wy, 0), V(1, wy, 0)); slab('about 2 nm wide', V(0, wy - 0.25, 0));
  scaleG.visible = false;

  // gene bracket
  const gA = bdnaFrame(GENE_RANGE[0], yBot).y - 0.15, gB = bdnaFrame(GENE_RANGE[1] - 1, yBot).y + 0.15;
  const geneBar = new THREE.Group(); fixedG.add(geneBar);
  { const m = new THREE.MeshBasicMaterial({ color: GPAL.gene }); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, gB - gA, 6), m); s.position.set(-1.6, (gA + gB) / 2, 0); geneBar.add(s); for (const y of [gA, gB]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 6), m); t.rotation.z = Math.PI / 2; t.position.set(-1.45, y, 0); geneBar.add(t); } }
  flab('non-coding DNA: can switch genes on and off', V(-0.9, bdnaFrame(2, yBot).y, 0.3), { key: 'noncoding', priority: 7, tier: 'ht', occlude: false });
  const geneLab = flab('a gene: a section of this DNA molecule', V(-1.6, (gA + gB) / 2, 0), { key: 'gene', priority: 8, occlude: false });

  // ── nucleotide inspector: its own place and view, well away from the helix (never on screen with the overview)
  const NX = 40, NY = 0.2;
  const nucArea = new THREE.Group(); nucArea.position.set(NX, NY, 0); group.add(nucArea);
  const plateMat = new THREE.MeshBasicMaterial({ color: 0x0f3436, transparent: true, opacity: 0.55, depthWrite: false });
  const plate = new THREE.Mesh(new THREE.CircleGeometry(3.3, 48), plateMat); plate.position.set(0, 0, -0.8); plate.userData.pick = 'nucleotide inspector (magnified)'; nucArea.add(plate);
  // (a) detailed molecular model (optional): dAMP in Å, scaled 0.33 so it fits the plate
  const nuc = buildNucleotide({ quality }); const detailed = new THREE.Group(); detailed.add(nuc.group); detailed.scale.setScalar(0.33); nucArea.add(detailed);
  const nucBox = new THREE.Box3().setFromObject(nuc.group); const nucC = nucBox.getCenter(V()); nuc.group.position.sub(nucC);
  // (b) GCSE schematic (default): textbook shapes, joined by short links
  const schematic = new THREE.Group(); nucArea.add(schematic);
  const flat = (shape, color, pick) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: low ? 16 : 32 }), bioMat({ color, roughness: 0.45, mottle: 0.05 })); m.position.z = -0.09; m.userData.pick = pick; return m; };
  const sParts = { phosphate: new THREE.Group(), sugar: new THREE.Group(), base: new THREE.Group() };
  Object.values(sParts).forEach(g => schematic.add(g));
  { const c = new THREE.Shape(); c.absarc(0, 0, 0.55, 0, Math.PI * 2); const m = flat(c, GPAL.phosphate, 'phosphate (circle in the simple model)'); m.position.set(-1.75, 0.95, -0.09); sParts.phosphate.add(m); }
  { const p = new THREE.Shape(); for (let k = 0; k < 5; k++) { const a = Math.PI / 2 + k * 2 * Math.PI / 5; const x = 0.68 * Math.cos(a), y = 0.68 * Math.sin(a); k ? p.lineTo(x, y) : p.moveTo(x, y); } p.closePath(); const m = flat(p, GPAL.sugar, 'sugar (pentagon in the simple model)'); m.position.set(0, 0, -0.09); sParts.sugar.add(m); }
  { const r = new THREE.Shape(); r.moveTo(-0.75, -0.42); r.lineTo(0.75, -0.42); r.lineTo(0.75, 0.42); r.lineTo(-0.75, 0.42); r.closePath(); const m = flat(r, GPAL.A, 'base (rectangle in the simple model): one of A, T, C or G'); m.position.set(1.95, -0.25, -0.09); sParts.base.add(m); }
  const linkMat = bioMat({ color: 0xd8e2e0, roughness: 0.5, mottle: 0 });
  const stick = (a, b, part) => { const d = b.clone().sub(a); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, d.length(), 10), linkMat); m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); sParts[part].add(m); };
  stick(V(-1.3, 0.62, 0), V(-0.55, 0.3, 0), 'phosphate'); stick(V(0.62, -0.15, 0), V(1.2, -0.22, 0), 'base');
  const nucParts = mode => (mode === 'detailed' ? nuc.parts : sParts);
  // labels: same keys for both models; only the visible model's labels are shown
  const nl = (holder, t, p, o) => { const l = labelSprite(t, o); l.position.copy(p); holder.add(l); return l; };
  nl(schematic, 'phosphate', V(-1.75, 0.95, 0.2), { key: 'n-phosphate', priority: 4 });
  nl(schematic, 'sugar', V(0, 0, 0.2), { key: 'n-sugar', priority: 4 });
  nl(schematic, 'base (A, T, C or G)', V(1.95, -0.25, 0.2), { key: 'n-base', priority: 4 });
  nl(schematic, 'One nucleotide (simple model)', V(0, 2.55, 0), { kind: 'title', key: 'n-title' });
  group.updateMatrixWorld(true);
  const partCentre = p => { const b = new THREE.Box3().setFromObject(nuc.parts[p]); return b.getCenter(V()); };
  const pcD = { phosphate: partCentre('phosphate'), sugar: partCentre('sugar'), base: partCentre('base') };
  const toArea = w => nucArea.worldToLocal(w.clone());
  nl(nucArea, 'phosphate group', toArea(pcD.phosphate), { key: 'n-phosphate', priority: 4 }).userData.model = 'detailed';
  nl(nucArea, 'sugar (deoxyribose)', toArea(pcD.sugar), { key: 'n-sugar', priority: 4 }).userData.model = 'detailed';
  nl(nucArea, 'base: adenine (A)', toArea(pcD.base), { key: 'n-base', priority: 4 }).userData.model = 'detailed';
  nl(nucArea, 'Detailed model (optional): one real nucleotide, H atoms not shown. You do not need to identify atoms.', V(0, 2.75, 0), { kind: 'title', key: 'n-title' }).userData.model = 'detailed';
  const detailedLabels = nucArea.children.filter(o => o.userData.model === 'detailed');
  const pc = { phosphate: V(NX - 1.75, NY + 0.95, 0.2), sugar: V(NX, NY, 0.2), base: V(NX + 1.95, NY - 0.25, 0.2) };
  function applyNucView() {
    const d = S.nucleotideView === 'detailed'; detailed.visible = d; schematic.visible = !d; detailedLabels.forEach(l => { l.visible = d; });
    if (d) { pc.phosphate.copy(pcD.phosphate); pc.sugar.copy(pcD.sugar); pc.base.copy(pcD.base); }
    else { pc.phosphate.set(NX - 1.75, NY + 0.95, 0.2); pc.sugar.set(NX, NY, 0.2); pc.base.set(NX + 1.95, NY - 0.25, 0.2); }
    applyPart();
  }
  // in the helix: a ring marks one nucleotide (sugar + phosphate + base) of strand 1
  const pickI = 20;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.012, 6, 32), new THREE.MeshBasicMaterial({ color: 0xf2c14e })); ring.userData.noOcclude = true; helixHolder.add(ring);
  const nucLab = labelSprite('one nucleotide: sugar + phosphate + base', { key: 'nucleotide', priority: 4, occlude: false }); group.add(nucLab);

  // ── part highlight: dim the parts not selected (helix and inspector), so phosphate/sugar/base can be picked out
  function applyPart() {
    const p = S.part; const dimH = (m, on) => { m.material.transparent = !on; m.material.opacity = on ? 1 : 0.18; m.material.depthWrite = on; };
    if (!dna) return;
    const all = p === 'all';
    const phos = all || p === 'phosphate' || p === 'backbone', sug = all || p === 'sugar' || p === 'backbone', bas = all || p === 'base' || p === 'bases';
    dimH(dna.phosMesh, phos); dimH(dna.sugarMesh, sug);
    Object.values(dna.baseMeshes).forEach(m => dimH(m, bas));
    dna.tubes.forEach(t => dimH(t, phos || sug));
    const on = { phosphate: phos, sugar: sug, base: bas };
    for (const parts of [nuc.parts, sParts]) for (const [k, g] of Object.entries(parts)) g.traverse(o => { if (o.material) { if (!o.userData.ownMat) { o.material = o.material.clone(); o.userData.ownMat = true; } o.material.transparent = !on[k]; o.material.opacity = on[k] ? 1 : 0.15; } });
  }
  // grooves: anchors on the helix surface (minor groove lies between the backbones on the side the sugars face)
  const gpt = (i, major) => { const f = dna.frames[i]; const a = f.theta + BDNA.minorGrooveAngle / 2 + (major ? Math.PI : 0); return V(Math.cos(a) * 0.95, f.y, -Math.sin(a) * 0.95); };
  const minorP = gpt(31, false), majorP = gpt(24, true);
  const groovePts = { minor: minorP, major: majorP };
  lab('minor groove', minorP.clone().multiplyScalar(1.15), { kind: 'small', key: 'grooves', tier: 'adv' });
  lab('major groove', majorP.clone().multiplyScalar(1.15), { kind: 'small', key: 'grooves', tier: 'adv' });

  // a status label for the base-pair builder
  const status = labelSprite('', { kind: 'status' }); status.position.set(0, yTop + 1.0, 0); helixHolder.add(status);

  applyNucView();
  helixHolder.rotation.z = -0.08;
  const anchorWorld = local => helixHolder.localToWorld(local.clone());
  const env = {
    group, fog, background: 0x031012, minDistance: 1.2, maxDistance: 40, near: 0.02, far: 300,
    legend: [
      { label: 'A adenine (pairs with T)', color: GPAL.A }, { label: 'T thymine (pairs with A)', color: GPAL.T },
      { label: 'C cytosine (pairs with G)', color: GPAL.C }, { label: 'G guanine (pairs with C)', color: GPAL.G },
      { label: 'Sugar (deoxyribose)', color: GPAL.sugar }, { label: 'Phosphate', color: GPAL.phosphate },
      { label: 'Gold backbone: the gene section of the molecule', color: GPAL.gene }
    ],
    legendNote: 'Molecular scale: 1 grid unit ≈ 1 nm. Simplified model: each base is drawn as a slab; real bases are flat rings of atoms (see the nucleotide). Colours are a key only — every base is also named by its letter.',
    views: {
      overview: { pos: [0.2, 0.4, 25], target: [0, 0, 0], fov: 45, focus: [0, 0, 0, 1.0, 9.2] },
      helix: { pos: [0.6, 1.0, 8.6], target: [0, 0.6, 0], fov: 45, focus: [0, 0.6, 0, 1.0, 3.5] },
      pairs: { pos: [0.4, -2.0, 4.2], target: [0, -2.4, 0], fov: 46, focus: [0, -2.4, 0, 1.0, 1.5] },
      top: { pos: [0.01, 13, 0.01], target: [0, 0, 0], fov: 40, focus: [0, 0, 0, 1.0] },
      grooves: { pos: [4.2, 2.6, 3.6], target: [0, 2.4, 0], fov: 46 },
      gene: { pos: [-3.2, 0.4, 13], target: [-0.6, 0.2, 0], fov: 46, focus: [0, 0.2, 0, 1.0, 7.5] },
      nucleotide: { pos: [NX, NY + 0.2, 7.4], target: [NX, NY, 0], fov: 44, focus: [NX, NY, 0, 2.2, 1.3] }
    },
    anchors: anchors({}),
    update(dt) {
      if (S.spin) S.angle += dt * 0.25;
      helixHolder.rotation.y = S.angle;
      ring.position.copy(dna.frames[pickI].s1); ring.lookAt(helixHolder.worldToLocal(V(0, 0, 50)));
      nucLab.position.copy(anchorWorld(dna.frames[pickI].s1));
      nucArea.rotation.y = S.spin ? Math.sin(performance.now() / 4000) * 0.2 : 0;
    },
    setOption(k, v) {
      if (k === 'spin') S.spin = !!v;
      else if (k === 'angle') S.angle = +v;
      else if (k === 'hbonds') { S.hbonds = !!v; dna.setHBonds(S.hbonds); }
      else if (k === 'gene') { S.gene = !!v; dna.setGene(S.gene ? GENE_RANGE : null); geneBar.visible = S.gene; geneLab.visible = S.gene; }
      else if (k === 'part') { S.part = v; applyPart(); }
      else if (k === 'nucleotideView') { S.nucleotideView = v === 'detailed' ? 'detailed' : 'schematic'; applyNucView(); }
      else if (k === 'scale' || k === 'tier') { if (k === 'scale') S.scale = !!v; else S.tier = v; scaleG.visible = S.scale || S.tier === 'advanced'; }
      else if (k === 'bottom') { S.bottom = v == null || v === '' ? null : String(v); dna.setPairs(S.seq, S.bottom); dna.setHBonds(S.hbonds);
        const mm = dna.mismatch.length; setLabelText(status, S.bottom == null ? '' : mm ? `${mm} position${mm > 1 ? 's' : ''} do not pair: shown with a gap` : 'Every base pairs: A–T and C–G'); }
      else if (k === 'seq') { S.seq = clean(v).slice(0, n).padEnd(n, 'A'); dna.setPairs(S.seq, S.bottom); }
    },
    getState() {
      return { bp: n, turns: +(n / BDNA.bpPerTurn).toFixed(2), riseNm: BDNA.rise, bpPerTurn: BDNA.bpPerTurn, widthNm: 2, handed: 'right', geneRange: GENE_RANGE, geneLength: GENE_RANGE[1] - GENE_RANGE[0],
        mismatches: dna.mismatch.slice(), part: S.part, hbonds: S.hbonds, spin: S.spin, seq: S.seq,
        nucleotideView: S.nucleotideView, scaleShown: scaleG.visible, tier: S.tier, nucleotideBesideHelix: false };
    },
    dispose() { }
  };
  // anchors are evaluated from live helix positions each time the app asks (the helix spins)
  const liveAnchors = {
    helix: () => anchorWorld(V(1.1, 3.5, 0)),
    backbone: () => anchorWorld(dna.frames[40].p1),
    basepair: () => anchorWorld(dna.anchorFor(12)),
    strand: () => anchorWorld(dna.frames[3].s1),
    minor: () => anchorWorld(groovePts.minor),
    major: () => anchorWorld(groovePts.major),
    gene: () => V(-1.45, (gA + gB) / 2, 0),
    end5: () => anchorWorld(f0.s1),
    turn: () => V(1.75, (turnY0 + turnY1) / 2, 0),
    nucleotide: () => anchorWorld(dna.frames[pickI].s1),
    inspector: () => V(NX, NY, 0.6),
    phosphate: () => pc.phosphate.clone(),
    sugar: () => pc.sugar.clone(),
    base: () => pc.base.clone()
  };
  // anchors are persistent Vector3s (the app keeps references) refreshed every frame as the helix spins
  /* camera direction: the helix is a ~2 nm cylinder; framing boxes are taken along its axis (it spins, its bounds do not) */
  const hb = (y0, y1, x0 = -1.15, x1 = 1.15) => () => new THREE.Box3(V(x0, y0, -1.15), V(x1, y1, 1.15));
  const T = {
    whole: { box: hb(yBot - 0.4, yTop + 0.4), label: 'the whole DNA molecule' },
    turns: { box: hb(0.6 - 3.6, 0.6 + 3.6), label: 'two turns of the double helix' },
    backbone: { box: hb(-4.2, 1.8), label: 'the sugar–phosphate backbone' },
    pairs: { box: hb(-3.9, -0.9), label: 'base pairs', fill: 0.78 },
    top: { box: hb(yBot, yTop), label: 'the helix seen end-on', dir: [0.001, 1, 0.001] },
    gene: { box: () => new THREE.Box3(V(-2.0, gA - 0.2, -1.15), V(1.15, gB + 0.2, 1.15)), label: 'the gene section' },
    hbonds: { box: hb(-2.6, -0.6), label: 'hydrogen bonds between base pairs', fill: 0.8 },
    nucleotide: { box: () => new THREE.Box3(V(NX - 3.0, NY - 1.6, -0.9), V(NX + 3.0, NY + 2.9, 0.9)), label: 'one nucleotide', fill: 0.78 },
    grooves: { box: hb(0.4, 4.4), label: 'the major and minor grooves', dir: [0.75, 0.05, 0.66] }
  };
  env.camera = {
    views: { overview: 'whole', helix: 'turns', pairs: 'pairs', top: 'top', gene: 'gene', nucleotide: 'nucleotide', grooves: 'grooves' },
    target: k => T[k] || null,
    specimen: view => (view === 'nucleotide' ? 'nucleotide' : 'whole'),
    presets: [
      { id: 'helix', label: 'Complete double helix', target: 'whole', options: { part: 'all', hbonds: false } },
      { id: 'backbone', label: 'Sugar–phosphate backbone', target: 'backbone', options: { part: 'backbone', hbonds: false } },
      { id: 'pairs', label: 'Base pairs', target: 'pairs', options: { part: 'bases', hbonds: false } },
      { id: 'gene', label: 'Gene region', target: 'gene', options: { part: 'all', gene: true } },
      { id: 'nucleotide', label: 'One nucleotide', target: 'nucleotide', options: { nucleotideView: 'schematic', part: 'all' } },
      { id: 'top', label: 'End-on view', target: 'top', options: { part: 'all' } },
      { id: 'hbonds', label: 'Hydrogen bonds (Advanced Exploration)', tier: 'adv', target: 'hbonds', options: { part: 'all', hbonds: true } },
      { id: 'detailed', label: 'Atoms of a nucleotide (Advanced Exploration)', tier: 'adv', target: 'nucleotide', options: { nucleotideView: 'detailed', part: 'all' } },
      { id: 'grooves', label: 'Major and minor grooves (Advanced Exploration)', tier: 'adv', target: 'grooves', options: { part: 'all' } }
    ]
  };
  const refresh = () => { group.updateMatrixWorld(true); for (const [k, f] of Object.entries(liveAnchors)) (env.anchors[k] ||= V()).copy(f()); };
  refresh();
  const upd = env.update; env.update = dt => { upd(dt); refresh(); };
  return env;
}
