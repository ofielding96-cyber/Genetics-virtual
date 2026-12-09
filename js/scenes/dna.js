/**
 * FLAGSHIP — DNA explorer (CP2). A section of B-DNA at molecular scale (1 scene unit = 1 nm).
 *  - two continuous sugar–phosphate backbones outside, complementary bases inside; right-handed; 10.5 bp per turn;
 *    0.34 nm rise; about 2 nm wide; major and minor grooves; antiparallel strands (5′→3′ labels);
 *  - a gene is highlighted as a SECTION OF THE SAME MOLECULE (not a separate object);
 *  - nucleotide inspector: a ball-and-stick deoxyadenosine monophosphate (dAMP; correct atoms and bonds, laid out flat)
 *    with phosphate, sugar and base highlighted, beside the helix (magnified 10× relative to the helix);
 *  - base-pair builder: the app sets strand 2; mismatches are shown as unpaired bases with a gap (never forced);
 *  - optional hydrogen bonds (2 for A–T, 3 for C–G: enrichment).
 * Options: spin, hbonds, gene (bool), part ('all'|'phosphate'|'sugar'|'base'), bottom (strand-2 string or null), seq.
 */
import { THREE, V, backdrop, lightRig, anchors, labelSprite, setLabelText, approach } from './common.js';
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
  const S = { seq: DNA_SEQ, bottom: null, spin: true, angle: 0, hbonds: false, gene: true, part: 'all', builder: false };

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
  // end labels: strand 1 runs 5′→3′ upwards; strand 2 runs the other way (antiparallel)
  lab("strand 1: 5′ end", f0.s1.clone().add(V(0.2, -0.5, 0)), { kind: 'small' });
  lab("strand 1: 3′ end", fN.s1.clone().add(V(0.2, 0.5, 0)), { kind: 'small' });
  lab("strand 2: 3′ end", f0.s2.clone().add(V(-0.2, -0.5, 0)), { kind: 'small' });
  lab("strand 2: 5′ end", fN.s2.clone().add(V(-0.2, 0.5, 0)), { kind: 'small' });

  const fixedG = new THREE.Group(); group.add(fixedG);
  const flab = (text, p, opts) => { const l = labelSprite(text, opts); l.position.copy(p); fixedG.add(l); return l; };
  // scale marks: one turn (10.5 bp = 3.4–3.6 nm) and the 2 nm width
  const scaleMat = new THREE.MeshBasicMaterial({ color: 0xf2c14e });
  const bar = (a, b) => { const d = b.clone().sub(a); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, d.length(), 6), scaleMat); m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.userData.pick = 'scale bar'; fixedG.add(m); return m; };
  const turnY0 = bdnaFrame(14, yBot).y, turnY1 = turnY0 + BDNA.bpPerTurn * BDNA.rise;
  bar(V(1.75, turnY0, 0), V(1.75, turnY1, 0)); bar(V(1.6, turnY0, 0), V(1.9, turnY0, 0)); bar(V(1.6, turnY1, 0), V(1.9, turnY1, 0));
  flab('one complete turn ≈ 10.5 base pairs ≈ 3.6 nm', V(2.0, (turnY0 + turnY1) / 2, 0), { kind: 'small' });
  const wy = yBot - 0.9; bar(V(-1, wy, 0), V(1, wy, 0)); flab('about 2 nm wide', V(0, wy - 0.25, 0), { kind: 'small' });

  // gene bracket
  const gA = bdnaFrame(GENE_RANGE[0], yBot).y - 0.15, gB = bdnaFrame(GENE_RANGE[1] - 1, yBot).y + 0.15;
  const geneBar = new THREE.Group(); fixedG.add(geneBar);
  { const m = new THREE.MeshBasicMaterial({ color: GPAL.gene }); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, gB - gA, 6), m); s.position.set(-1.6, (gA + gB) / 2, 0); geneBar.add(s); for (const y of [gA, gB]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 6), m); t.rotation.z = Math.PI / 2; t.position.set(-1.45, y, 0); geneBar.add(t); } }
  const geneLab = flab('a gene: a short section of this DNA molecule (codes for one protein)', V(-1.6, (gA + gB) / 2, 0), { priority: 4 });

  // ── nucleotide inspector (Å model, scaled so 1 Å = 0.1 nm × 10 magnification → 1 Å = 1 unit × 0.33)
  const nuc = buildNucleotide({ quality }); const nucHolder = new THREE.Group(); nucHolder.add(nuc.group);
  nucHolder.scale.setScalar(0.33); nucHolder.position.set(6.2, 0.2, 0); group.add(nucHolder);
  const nucBox = new THREE.Box3().setFromObject(nuc.group); const nucC = nucBox.getCenter(V()); nuc.group.position.sub(nucC);
  const partCentre = p => { const b = new THREE.Box3().setFromObject(nuc.parts[p]); return b.getCenter(V()); };
  const plateMat = new THREE.MeshBasicMaterial({ color: 0x0f3436, transparent: true, opacity: 0.55, depthWrite: false });
  const plate = new THREE.Mesh(new THREE.CircleGeometry(3.0, 48), plateMat); plate.position.set(6.2, 0.2, -0.8); plate.userData.pick = 'nucleotide inspector (magnified)'; group.add(plate);
  const nlab = (t, p, o) => { const l = labelSprite(t, o); l.position.copy(p); group.add(l); return l; };
  group.updateMatrixWorld(true);
  const pc = { phosphate: partCentre('phosphate'), sugar: partCentre('sugar'), base: partCentre('base') };
  nlab('phosphate', pc.phosphate.clone().add(V(-0.3, 0.7, 0)), { priority: 3 });
  nlab('sugar (deoxyribose)', pc.sugar.clone().add(V(0, -0.9, 0)), { priority: 3 });
  nlab('base (adenine, A)', pc.base.clone().add(V(0.4, 0.9, 0)), { priority: 3 });
  nlab('One nucleotide, magnified (hydrogen atoms not shown)', V(6.2, 2.9, 0), { kind: 'title' });
  // link line from a nucleotide in the helix to the inspector
  const pickI = 20; const linkFrom = dna.frames[pickI].s1.clone();
  const link = new THREE.Line(new THREE.BufferGeometry().setFromPoints([linkFrom, V(3.4, 0.3, 0)]), new THREE.LineDashedMaterial({ color: 0xf2c14e, dashSize: 0.12, gapSize: 0.08, transparent: true, opacity: 0.8 }));
  link.computeLineDistances(); group.add(link);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.012, 6, 32), new THREE.MeshBasicMaterial({ color: 0xf2c14e })); ring.userData.noOcclude = true; helixHolder.add(ring);

  // ── part highlight: dim the parts not selected (helix and inspector), so phosphate/sugar/base can be picked out
  function applyPart() {
    const p = S.part; const dimH = (m, on) => { m.material.transparent = !on; m.material.opacity = on ? 1 : 0.18; m.material.depthWrite = on; };
    if (!dna) return;
    const all = p === 'all';
    dimH(dna.phosMesh, all || p === 'phosphate'); dimH(dna.sugarMesh, all || p === 'sugar');
    Object.values(dna.baseMeshes).forEach(m => dimH(m, all || p === 'base'));
    dna.tubes.forEach(t => dimH(t, all || p === 'phosphate' || p === 'sugar'));
    for (const [k, g] of Object.entries(nuc.parts)) g.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.transparent = !(all || k === p); o.material.opacity = all || k === p ? 1 : 0.15; } });
  }
  // grooves: anchors on the helix surface (minor groove lies between the backbones on the side the sugars face)
  const gpt = (i, major) => { const f = dna.frames[i]; const a = f.theta + BDNA.minorGrooveAngle / 2 + (major ? Math.PI : 0); return V(Math.cos(a) * 0.95, f.y, -Math.sin(a) * 0.95); };
  const minorP = gpt(31, false), majorP = gpt(24, true);
  const groovePts = { minor: minorP, major: majorP };
  const gl1 = lab('minor groove', minorP.clone().multiplyScalar(1.15), { kind: 'small' });
  const gl2 = lab('major groove', majorP.clone().multiplyScalar(1.15), { kind: 'small' });

  // a status label for the base-pair builder
  const status = labelSprite('', { kind: 'status' }); status.position.set(0, yTop + 1.0, 0); helixHolder.add(status);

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
      overview: { pos: [3.0, 0.4, 26], target: [2.6, 0, 0], fov: 45 },
      helix: { pos: [0.6, 1.0, 8.6], target: [0, 0.6, 0], fov: 45 },
      pairs: { pos: [0.4, -2.0, 3.4], target: [0, -2.4, 0], fov: 46 },
      top: { pos: [0.01, 13, 0.01], target: [0, 0, 0], fov: 40 },
      grooves: { pos: [4.2, 2.6, 3.6], target: [0, 2.4, 0], fov: 46 },
      gene: { pos: [-3.2, 0.4, 11], target: [-0.6, 0.2, 0], fov: 46 },
      nucleotide: { pos: [6.2, 0.4, 5.4], target: [6.2, 0.2, 0], fov: 44 }
    },
    anchors: anchors({}),
    update(dt) {
      if (S.spin) S.angle += dt * 0.25;
      helixHolder.rotation.y = S.angle;
      // keep the inspector link pointing at the chosen nucleotide
      const w = anchorWorld(dna.frames[pickI].s1); const pos = link.geometry.attributes.position; pos.setXYZ(0, w.x, w.y, w.z); pos.needsUpdate = true; link.computeLineDistances();
      ring.position.copy(dna.frames[pickI].s1); ring.lookAt(helixHolder.worldToLocal(V(0, 0, 50)));
      nucHolder.rotation.y = Math.sin(performance.now() / 4000) * 0.25;
    },
    setOption(k, v) {
      if (k === 'spin') S.spin = !!v;
      else if (k === 'angle') S.angle = +v;
      else if (k === 'hbonds') { S.hbonds = !!v; dna.setHBonds(S.hbonds); }
      else if (k === 'gene') { S.gene = !!v; dna.setGene(S.gene ? GENE_RANGE : null); geneBar.visible = S.gene; geneLab.visible = S.gene; }
      else if (k === 'part') { S.part = v; applyPart(); }
      else if (k === 'bottom') { S.bottom = v == null || v === '' ? null : String(v); dna.setPairs(S.seq, S.bottom); dna.setHBonds(S.hbonds);
        const mm = dna.mismatch.length; setLabelText(status, S.bottom == null ? '' : mm ? `${mm} position${mm > 1 ? 's' : ''} do not pair: shown with a gap` : 'Every base pairs: A–T and C–G'); }
      else if (k === 'seq') { S.seq = clean(v).slice(0, n).padEnd(n, 'A'); dna.setPairs(S.seq, S.bottom); }
    },
    getState() {
      return { bp: n, turns: +(n / BDNA.bpPerTurn).toFixed(2), riseNm: BDNA.rise, bpPerTurn: BDNA.bpPerTurn, widthNm: 2, handed: 'right', geneRange: GENE_RANGE, geneLength: GENE_RANGE[1] - GENE_RANGE[0],
        mismatches: dna.mismatch.slice(), part: S.part, hbonds: S.hbonds, spin: S.spin, seq: S.seq };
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
    nucleotide: () => V(6.2, 0.2, 0.6),
    phosphate: () => pc.phosphate.clone(),
    sugar: () => pc.sugar.clone(),
    base: () => pc.base.clone()
  };
  // anchors are persistent Vector3s (the app keeps references) refreshed every frame as the helix spins
  const refresh = () => { group.updateMatrixWorld(true); for (const [k, f] of Object.entries(liveAnchors)) (env.anchors[k] ||= V()).copy(f()); };
  refresh();
  const upd = env.update; env.update = dt => { upd(dt); refresh(); };
  return env;
}
