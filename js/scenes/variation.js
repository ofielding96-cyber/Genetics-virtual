/**
 * CP7 — Variation: genetic, environmental or both. Three beds of plants whose heights come from heightDataset():
 *   clones in sun · the SAME clones' siblings in shade (genetically identical: differences between beds are
 *   environmental) · seedlings in sun (genetically different: wider spread in the same conditions).
 * A 3-D bar chart (histogram) of the chosen bed stands behind the beds. Discontinuous examples are on a plaque.
 * Options: show ('clonesSun'|'clonesShade'|'seedsSun').
 */
import { THREE, V, backdrop, lightRig, anchors, labelSprite, setLabelText, bioMat } from './common.js';
import { GPAL } from './genkit.js';
import { heightDataset, histogram, meanOf } from '../sim/genetics.js';

const BEDS = [['clonesSun', 'Clones in full sun', -7], ['clonesShade', 'Clones in shade', 0], ['seedsSun', 'Seedlings in full sun', 7]];
export function buildVariation({ quality = 'high' } = {}) {
  const group = new THREE.Group();
  backdrop(group, '#144640', '#030c0b');
  lightRig(group, { sky: 0xfff6e2, ground: 0x2a3a1c, keyPos: [6, 16, 10], key: 0xfff0d0 });
  const fog = new THREE.FogExp2(0x061412, 0.01);
  const data = heightDataset(); const S = { show: 'seedsSun' };
  const lab = (t, p, o) => { const l = labelSprite(t, o); l.position.copy(p); group.add(l); return l; };
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), bioMat({ color: 0x2f5a2a, roughness: 0.95, mottle: 0.35, mottleScale: 0.4 })); grass.rotation.x = -Math.PI / 2; grass.position.y = -0.02; group.add(grass);
  const soil = bioMat({ color: GPAL.soil, roughness: 1, mottle: 0.4 });
  const stemGeo = new THREE.CylinderGeometry(0.03, 0.045, 1, 6); stemGeo.translate(0, 0.5, 0);
  const leafGeo = new THREE.SphereGeometry(0.16, 8, 6); leafGeo.scale(1.6, 0.3, 0.9);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = V(), Sc = V();
  const shade = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.08, 4.6), new THREE.MeshStandardMaterial({ color: 0x1a2a2a, transparent: true, opacity: 0.6 })); shade.position.set(0, 4.2, 0); shade.userData.pick = 'shade netting'; group.add(shade);
  for (const x of [-2.7, 2.7]) for (const z of [-2.2, 2.2]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.2, 6), bioMat({ color: 0x8a7a5a })); p.position.set(x, 2.1, z); group.add(p); }
  BEDS.forEach(([key, name, x]) => {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.25, 4.2), soil); bed.position.set(x, 0.1, 0); bed.userData.pick = name; group.add(bed);
    const vals = data[key]; const stems = new THREE.InstancedMesh(stemGeo, bioMat({ color: GPAL.plantStem }), vals.length), leaves = new THREE.InstancedMesh(leafGeo, bioMat({ color: key === 'clonesShade' ? 0x6f9a4a : GPAL.leaf }), vals.length * 3);
    vals.forEach((h, i) => { const px = x - 2.2 + (i % 8) * 0.63, pz = -1.6 + Math.floor(i / 8) * 0.8; const H = h / 10; M.compose(P.set(px, 0.22, pz), Q.identity(), Sc.set(1, H, 1)); stems.setMatrixAt(i, M); for (let k = 0; k < 3; k++) { Q.setFromAxisAngle(V(0, 1, 0), k * 2.1 + i); M.compose(P.set(px, 0.22 + H * (0.4 + k * 0.25), pz), Q, Sc.setScalar(1)); leaves.setMatrixAt(i * 3 + k, M); } });
    stems.userData.pick = leaves.userData.pick = `${name} (height recorded)`; group.add(stems, leaves);
    lab(`${name}: mean ${meanOf(vals).toFixed(1)} cm`, V(x, 3.4, 2.4), { priority: 4 });
  });
  // histogram bars
  const chart = new THREE.Group(); chart.position.set(0, 0.2, -5.5); group.add(chart);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(14, 6.5), new THREE.MeshStandardMaterial({ color: 0x0c2626, roughness: 0.9 })); back.position.set(0, 3.1, -0.3); back.userData.pick = 'histogram'; chart.add(back);
  const barMat = bioMat({ color: 0xf2a541, roughness: 0.5 }); let bars = []; const tickL = [];
  const title = labelSprite('', { kind: 'title', data: true }); title.position.set(0, 6.8, 0); chart.add(title);
  const axisX = labelSprite('height / cm', { kind: 'small', data: true }); axisX.position.set(0, -0.5, 0); chart.add(axisX);
  const axisY = labelSprite('number of plants', { kind: 'small', data: true }); axisY.position.set(-7.2, 3, 0); chart.add(axisY);
  function draw() {
    bars.forEach(b => chart.remove(b)); tickL.forEach(l => chart.remove(l)); bars = []; tickL.length = 0;
    const bins = histogram(data[S.show], 2, 8); const w = 12 / bins.length;
    bins.forEach((b, i) => { const h = b.count * 0.3; const m = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, Math.max(0.01, h), 0.4), barMat); m.position.set(-6 + w * (i + 0.5), h / 2, 0); m.userData.pick = `${b.from}–${b.to} cm: ${b.count} plants`; chart.add(m); bars.push(m); if (i % 2 === 0) { const l = labelSprite(String(b.from), { kind: 'small' }); l.position.set(-6 + w * i, -0.15, 0.3); chart.add(l); tickL.push(l); } });
    setLabelText(title, `Histogram: ${BEDS.find(b => b[0] === S.show)[1]} (continuous variation)`);
  }
  draw();
  lab('Discontinuous variation: e.g. blood group, pea flower colour, eye colour (in categories)', V(11.5, 1.6, -2), { kind: 'small' });
  const env = {
    group, fog, background: 0x061412, minDistance: 2, maxDistance: 50, near: 0.05, far: 300,
    legend: [{ label: 'Plant beds: heights from the dataset', color: GPAL.leaf }, { label: 'Histogram bars', color: 0xf2a541 }],
    legendNote: 'Model data (generated): clones are genetically identical, so differences between the sun and shade beds are environmental. Seedlings differ genetically, so their heights vary more in the same conditions.',
    views: {
      overview: { pos: [0, 7, 17], target: [0, 1.8, -1.5], fov: 50 },
      beds: { pos: [0, 4.5, 11], target: [0, 1.0, 0], fov: 50 },
      chart: { pos: [0, 3.4, 6], target: [0, 3.2, -5.5], fov: 50 }
    },
    anchors: anchors({ clonesSun: [-7, 2.8, 1.2], clonesShade: [0, 2.2, 1.2], seedsSun: [7, 3.1, 1.2], shade: [2.2, 4.3, 1.8], chart: [-5.5, 5.4, -5.3] }),
    update() { },
    setOption(k, v) { if (k === 'show' && data[v]) { S.show = v; draw(); } },
    getState() { const r = k => ({ mean: +meanOf(data[k]).toFixed(2), min: Math.min(...data[k]), max: Math.max(...data[k]), n: data[k].length }); return { show: S.show, clonesSun: r('clonesSun'), clonesShade: r('clonesShade'), seedsSun: r('seedsSun') }; },
    dispose() { }
  };
  /* camera direction: an environment designed for free exploration (optional: every station is also one choice away) */
  env.camera = { roam: { bounds: [-16, -3.5, 16, 15], y: 1.7, start: 'overview', speed: 4.5 }, stations: [{ label: 'Overview', view: 'overview' }, { label: 'The three beds', view: 'beds' }, { label: 'Histogram', view: 'chart' }] };
  return env;
}
