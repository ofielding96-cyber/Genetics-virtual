/**
 * CP8 — Mutation lab. The model gene (MODEL_GENE: the same gene as the DNA explorer and protein synthesis) is laid out
 * as base tiles grouped in triplets; below it, the amino-acid chain it codes for; on the right, the enzyme the chain
 * folds into, with its active site and substrate. Every change is computed by compareMutation() + enzymeOutcome():
 * the tiles, the chain, the shape and the panel text always come from the same result.
 * Options: seq (mutated coding sequence, or null to reset), highlight (base index).
 */
import { THREE, V, backdrop, lightRig, anchors, labelSprite, setLabelText, bioMat, blobGeo, clamp } from './common.js';
import { GPAL } from './genkit.js';
import { MODEL_GENE, ACTIVE_SITE, translate, compareMutation, enzymeOutcome, aa3, AA_CLASS, clean } from '../sim/genetics.js';

const CLASS_COL = { hydrophobic: 0xd9b45a, polar: 0x6fc6d8, positive: 0x5a7ae0, negative: 0xe0605a, special: 0xb88ad8 };
const MAXB = 60;
export function buildMutation({ quality = 'high' } = {}) {
  const low = quality === 'low';
  const group = new THREE.Group();
  backdrop(group, '#123638', '#020a0b');
  lightRig(group, { sky: 0xeafff9, ground: 0x10282a, keyPos: [6, 12, 14] });
  const fog = new THREE.FogExp2(0x031012, 0.01);
  const S = { seq: MODEL_GENE, highlight: -1, cmp: null, out: null, shapeT: 1, T: 0, tier: 'higher' };
  const lab = (t, p, o) => { const l = labelSprite(t, o); l.position.copy(p); group.add(l); return l; };

  // gene tiles
  const tileGeo = new THREE.BoxGeometry(0.2, 0.42, 0.14);
  const tiles = new THREE.InstancedMesh(tileGeo, bioMat({ color: 0xffffff, roughness: 0.5 }), MAXB); tiles.frustumCulled = false; tiles.userData.pick = 'gene: base sequence (coding strand)'; group.add(tiles);
  const hi = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 })); hi.userData.noOcclude = true; group.add(hi);
  const changed = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 0.08, 0.16), new THREE.MeshBasicMaterial({ color: 0xff5a5a }), MAXB); changed.count = 0; changed.frustumCulled = false; changed.userData.pick = 'changed base'; group.add(changed);
  const tripLabels = Array.from({ length: 20 }, () => { const l = labelSprite('', { kind: 'small', data: true }); group.add(l); return l; });
  // amino acids
  const beadGeo = new THREE.SphereGeometry(0.24, low ? 12 : 18, low ? 8 : 12);
  const beads = Array.from({ length: 20 }, () => { const m = new THREE.Mesh(beadGeo, bioMat({ color: 0xffffff, roughness: 0.45 })); group.add(m); const l = labelSprite('', { kind: 'small', data: true }); l.position.set(0, -0.42, 0); m.add(l); m.userData.l = l; return m; });
  const ring = new THREE.InstancedMesh(new THREE.TorusGeometry(0.32, 0.03, 6, 20), new THREE.MeshBasicMaterial({ color: 0xff5a5a }), 20); ring.count = 0; ring.frustumCulled = false; group.add(ring);
  // enzyme
  const EC = V(9.4, 0.3, 0);
  const enzMat = bioMat({ color: GPAL.enzyme, roughness: 0.45 });
  const enzyme = new THREE.Mesh(blobGeo(1.5, { seg: 48, amp: 0.06 }), enzMat); enzyme.position.copy(EC); enzyme.userData.pick = 'enzyme (model)'; group.add(enzyme);
  const base0 = enzyme.geometry.attributes.position.array.slice();
  const site = V(0, 1, 0.25).normalize(); // active-site direction (top front)
  const sub = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42), bioMat({ color: GPAL.substrate, roughness: 0.4 })); sub.userData.pick = 'substrate'; group.add(sub);
  const outLab = lab('', V(EC.x, EC.y + 2.9, 0), { kind: 'status' });
  const kindLab = lab('', V(2.0, 3.4, 0), { kind: 'title', data: true });
  lab('gene (DNA)', V(-8.4, 1.6, 0), { kind: 'small' }); lab('amino-acid chain', V(-8.2, 0, 0), { kind: 'small' }); lab('active site', V(EC.x + 0.6, EC.y + 1.75, 0.8), { kind: 'small' });

  const col = new THREE.Color(); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = V(), Sc = V(1, 1, 1);
  const bx = i => -6.4 + i * 0.24 + Math.floor(i / 3) * 0.1;
  function shapeEnzyme(deform, seed) { // deform the region around the active site (0 = normal)
    const p = enzyme.geometry.attributes.position; const v = V();
    for (let i = 0; i < p.count; i++) { v.set(base0[i * 3], base0[i * 3 + 1], base0[i * 3 + 2]); const dir = v.clone().normalize(); const d = dir.dot(site);
      let r = v.length(); if (d > 0.75) r -= 0.55 * (d - 0.75) / 0.25 * (1 - deform); // the cleft (normal shape)
      if (deform > 0) r += deform * 0.35 * Math.sin(dir.x * 7 + seed) * Math.sin(dir.y * 5 + seed * 2) * Math.max(0, d + 0.3);
      v.copy(dir).multiplyScalar(r); p.setXYZ(i, v.x, v.y, v.z); }
    p.needsUpdate = true; enzyme.geometry.computeVertexNormals();
  }
  function rebuild() {
    const s = S.seq; const cmp = compareMutation(MODEL_GENE, s); const out = enzymeOutcome(cmp); S.cmp = cmp; S.out = out;
    const n = Math.min(MAXB, s.length); tiles.count = n; let nc = 0;
    for (let i = 0; i < n; i++) { M.makeTranslation(bx(i), 1.6, 0); tiles.setMatrixAt(i, M); tiles.setColorAt(i, col.set(GPAL[s[i]] || 0xffffff)); if (s[i] !== MODEL_GENE[i]) { M.makeTranslation(bx(i), 1.32, 0); changed.setMatrixAt(nc++, M); } }
    changed.count = nc; tiles.instanceMatrix.needsUpdate = true; tiles.instanceColor.needsUpdate = true; changed.instanceMatrix.needsUpdate = true;
    const tr = translate(s); const orig = translate(MODEL_GENE).aa;
    const trip = []; for (let i = 0; i + 3 <= n && trip.length < 20; i += 3) trip.push(s.slice(i, i + 3));
    tripLabels.forEach((l, k) => { l.visible = k < trip.length; if (k < trip.length) { l.position.set(bx(k * 3 + 1), 2.2, 0.1); setLabelText(l, trip[k]); } });
    let nr = 0;
    beads.forEach((b, j) => {
      const a = tr.aa[j]; b.visible = j < tr.aa.length; if (!b.visible) return;
      b.position.set(bx(j * 3 + 1), 0.0, 0); b.material.color.set(CLASS_COL[AA_CLASS[a]] || 0xcccccc); setLabelText(b.userData.l, aa3(a)); b.userData.pick = `amino acid ${j + 1}: ${aa3(a)}${ACTIVE_SITE.includes(j + 1) ? ' (lines the active site)' : ''}`;
      if (orig[j] !== a) { M.compose(P.set(b.position.x, 0, 0), Q.identity(), Sc.set(1, 1, 1)); ring.setMatrixAt(nr++, M); }
    });
    ring.count = nr; ring.instanceMatrix.needsUpdate = true;
    const names = S.tier === 'advanced'
      ? { none: 'No mutation', silent: 'Substitution: silent (same amino acid)', missense: 'Substitution: missense (one amino acid changed)', nonsense: 'Substitution: nonsense (a new stop codon)', frameshift: 'Insertion or deletion: frameshift', inframe: 'In-frame: whole codon(s) inserted or deleted', startLost: 'Start codon lost', stopLost: 'Stop codon lost' }
      : { none: 'No mutation', silent: 'One base changed: same amino acid (no effect on the protein)', missense: 'One base changed: one amino acid changed', nonsense: 'One base changed: the chain now ends early', frameshift: 'One base added or removed: every triplet after it is read differently', inframe: 'Three bases added or removed: one amino acid added or lost', startLost: 'The start of the gene is changed: no protein made', stopLost: 'The end of the gene is changed: the chain carries on' };
    setLabelText(kindLab, names[cmp.kind] || cmp.kind);
    setLabelText(outLab, `Enzyme activity (model): ${Math.round(out.activity * 100)}% · ${out.fits ? 'substrate fits' : 'substrate does not fit'}`);
    S.shapeT = 0;
  }
  function apply(dt = 0) {
    S.T += dt; S.shapeT = Math.min(1, S.shapeT + dt * 1.5);
    const out = S.out; const deform = out.shape === 'normal' ? 0 : out.shape === 'slightly changed' ? 0.25 : 1;
    if (S.shapeT < 1 || dt === 0) shapeEnzyme(deform * (S.shapeT < 1 ? S.shapeT : 1), 3);
    enzyme.visible = out.shape !== 'none'; enzyme.scale.setScalar(out.shape === 'none' ? 0.01 : 1);
    const dock = EC.clone().addScaledVector(site, 1.25), away = EC.clone().add(V(1.4, 2.4, 1.0));
    sub.position.copy(out.fits ? dock : away).add(V(0, 0.08 * Math.sin(S.T * 2), 0)); sub.rotation.y = S.T * 0.3;
    hi.visible = S.highlight >= 0 && S.highlight < S.seq.length; if (hi.visible) hi.position.set(bx(S.highlight), 1.6, -0.05);
  }
  rebuild(); apply();
  return {
    group, fog, background: 0x031012, minDistance: 2, maxDistance: 40, near: 0.05, far: 300,
    legend: [{ label: 'A', color: GPAL.A }, { label: 'T', color: GPAL.T }, { label: 'C', color: GPAL.C }, { label: 'G', color: GPAL.G }, { label: 'Red mark: changed base · red ring: changed amino acid', color: 0xff5a5a }, { label: 'Enzyme (model)', color: GPAL.enzyme }, { label: 'Substrate', color: GPAL.substrate }],
    legendNote: 'A teaching model: the effect of a real mutation cannot be predicted this simply. Most mutations have no effect or only a slight effect on the protein.',
    views: { overview: { pos: [1.2, 0.8, 18], target: [1.2, 0.8, 0], fov: 48 }, gene: { pos: [-2.5, 1.4, 7.5], target: [-2.5, 1.0, 0], fov: 46 }, enzyme: { pos: [9.4, 1.2, 6], target: [9.4, 0.6, 0], fov: 46 } },
    anchors: anchors({ gene: [-5.9, 2.0, 0.2], triplet: [bx(1), 2.4, 0.1], chain: [-5.0, -0.6, 0.3], enzyme: [EC.x - 1.3, EC.y - 0.9, 0.9], activeSite: [EC.x, EC.y + 1.3, 0.6], substrate: [EC.x + 1.2, EC.y + 2.2, 1.0] }),
    update(dt) { apply(dt); },
    setOption(k, v) { if (k === 'seq') { S.seq = v ? clean(v).replace(/U/g, 'T').slice(0, MAXB) : MODEL_GENE; rebuild(); } else if (k === 'highlight') S.highlight = +v; else if (k === 'tier') S.tier = v; apply(); },
    getState() { return { seq: S.seq, kind: S.cmp.kind, changes: S.cmp.changes, activity: S.out.activity, fits: S.out.fits, shape: S.out.shape, text: S.out.text, protein: translate(S.seq).aa.map(aa3) }; },
    dispose() { }
  };
}
