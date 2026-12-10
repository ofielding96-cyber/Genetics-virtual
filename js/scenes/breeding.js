/**
 * CP9 — Selective breeding field. 200 individuals from createPopulation() are drawn as wheat plants (or flowers):
 * the height of each ear/flower and its grain head show its value; the parents chosen for the next generation are
 * marked with a ring. Each "Breed" runs breedGeneration() — the SAME model the panel graph and Investigation 6 use.
 * Inbreeding is shown by the falling diversity and rising share of individuals with two copies of a harmful allele.
 * Options: scenario, parents, select, breed, reset, seed.
 */
import { THREE, V, backdrop, lightRig, anchors, labelSprite, setLabelText, bioMat, clamp } from './common.js';
import { GPAL } from './genkit.js';
import { createPopulation, breedGeneration, popStats, BREEDING_SCENARIOS } from '../sim/genetics.js';

export function buildBreeding({ quality = 'high' } = {}) {
  const group = new THREE.Group();
  backdrop(group, '#1a4a40', '#040e0c');
  lightRig(group, { sky: 0xfff4dc, ground: 0x2a3a1c, keyPos: [8, 16, 10], key: 0xfff0d0 });
  const fog = new THREE.FogExp2(0x061412, 0.01);
  const S = { scenario: 'wheat', parents: 20, select: true, seed: 7, pop: null, history: [], chosen: new Set(), grow: 1 };
  const lab = (t, p, o) => { const l = labelSprite(t, o); l.position.copy(p); group.add(l); return l; };
  const field = new THREE.Mesh(new THREE.PlaneGeometry(26, 18), bioMat({ color: 0x5a4a30, roughness: 1, mottle: 0.4, mottleScale: 0.6 })); field.rotation.x = -Math.PI / 2; field.userData.pick = 'field'; group.add(field);
  const N = 200;
  const stemGeo = new THREE.CylinderGeometry(0.025, 0.035, 1, 5); stemGeo.translate(0, 0.5, 0);
  const headGeo = new THREE.CapsuleGeometry(0.07, 0.3, 3, 8);
  const stems = new THREE.InstancedMesh(stemGeo, bioMat({ color: 0x9ab04a, roughness: 0.7 }), N), heads = new THREE.InstancedMesh(headGeo, bioMat({ color: 0xffffff, roughness: 0.6 }), N);
  const rings = new THREE.InstancedMesh(new THREE.TorusGeometry(0.22, 0.03, 6, 18).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf2c14e }), N);
  const affected = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.12), new THREE.MeshBasicMaterial({ color: 0xe0604f }), N);
  stems.userData.pick = 'plant (one individual)'; heads.userData.pick = 'grain head: bigger = higher yield (model)'; rings.userData.pick = 'chosen as a parent'; affected.userData.pick = 'two copies of a harmful recessive allele (inbreeding)';
  [stems, heads, rings, affected].forEach(m => { m.frustumCulled = false; group.add(m); });
  const pos = Array.from({ length: N }, (_, i) => V(-9.5 + (i % 20) * 1.0 + ((i / 20 | 0) % 2) * 0.5, 0, -4.5 + Math.floor(i / 20) * 1.0));
  const status = lab('', V(0, 5.6, -4), { kind: 'status' });
  const statLab = lab('', V(0, 4.6, -4), { priority: 4, data: true });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = V(), Sc = V(), col = new THREE.Color();
  function choose() { const ranked = [...S.pop.individuals].sort((a, b) => b.value - a.value); S.chosen = new Set(S.select ? ranked.slice(0, S.parents) : []); }
  function reset() { S.pop = createPopulation({ scenario: S.scenario, seed: S.seed }); S.history = [popStats(S.pop)]; choose(); S.grow = 0; draw(); }
  function draw() {
    const sc = S.pop.sc; const vals = S.pop.individuals.map(i => i.value); const maxV = sc.target * 1.25;
    let nr = 0, na = 0;
    S.pop.individuals.forEach((ind, i) => {
      const t = clamp(ind.value / maxV, 0.05, 1.2); const H = (0.8 + 1.6 * t) * S.grow;
      Q.identity(); M.compose(pos[i], Q, Sc.set(1, Math.max(0.01, H), 1)); stems.setMatrixAt(i, M);
      P.copy(pos[i]).add(V(0, H + 0.1, 0)); M.compose(P, Q, Sc.setScalar((0.6 + 0.9 * t) * S.grow)); heads.setMatrixAt(i, M); heads.setColorAt(i, col.set(0xd9b45a).lerp(new THREE.Color(0x9a6a2a), clamp(t, 0, 1) * 0.6));
      if (S.chosen.has(ind)) { M.compose(P.copy(pos[i]).add(V(0, 0.04, 0)), Q, Sc.setScalar(1)); rings.setMatrixAt(nr++, M); }
      if (ind.affected) { M.compose(P.copy(pos[i]).add(V(0, H + 0.55, 0)), Q, Sc.setScalar(1)); affected.setMatrixAt(na++, M); }
    });
    rings.count = nr; affected.count = na; [stems, heads, rings, affected].forEach(m => { m.instanceMatrix.needsUpdate = true; }); heads.instanceColor.needsUpdate = true;
    const st = S.history[S.history.length - 1];
    setLabelText(status, `${sc.label} · generation ${st.gen} · mean ${st.mean.toFixed(1)} ${sc.unit}`);
    setLabelText(statLab, `diversity ${(st.diversity * 100).toFixed(0)}% · with two harmful alleles ${st.affected.toFixed(1)}% · ${S.select ? `${S.parents} best chosen as parents (rings)` : 'parents chosen at random'}`);
  }
  reset();
  const env = {
    group, fog, background: 0x061412, minDistance: 2, maxDistance: 50, near: 0.05, far: 300,
    legend: [{ label: 'Grain heads (larger = higher value)', color: 0xd9b45a }, { label: 'Ring: chosen to breed', color: 0xf2c14e }, { label: '◆ two copies of a harmful recessive allele', color: 0xe0604f }],
    legendNote: 'A simplified model: many genes each add a little to the characteristic, plus environmental variation. Selection changes how common existing alleles are; it does not create new alleles.',
    views: { overview: { pos: [0, 9, 15], target: [0, 0.8, 0], fov: 50 }, close: { pos: [-4, 2.6, 6.5], target: [-4, 1.2, 0], fov: 46 } },
    anchors: anchors({ field: [-8.5, 0.5, 5.2], chosen: [pos[0].x, 1.0, pos[0].z], plant: [4, 2.2, 0.5], harmful: [7, 3.0, -2] }),
    update(dt) { if (S.grow < 1) { S.grow = Math.min(1, S.grow + dt * 1.2); draw(); } },
    setOption(k, v) {
      if (k === 'scenario' && BREEDING_SCENARIOS[v]) { S.scenario = v; reset(); }
      else if (k === 'parents') { S.parents = clamp(+v | 0, 2, 100); choose(); draw(); }
      else if (k === 'select') { S.select = !!v; choose(); draw(); }
      else if (k === 'breed') { const n = Math.max(1, +v || 1); for (let i = 0; i < n; i++) S.history.push(breedGeneration(S.pop, { parents: S.parents, select: S.select })); choose(); S.grow = 0.3; draw(); }
      else if (k === 'reset') reset();
      else if (k === 'seed') { S.seed = +v | 0; reset(); }
    },
    getState() { const st = S.history[S.history.length - 1]; return { scenario: S.scenario, label: S.pop.sc.label, unit: S.pop.sc.unit, target: S.pop.sc.target, gen: st.gen, parents: S.parents, select: S.select, latest: st, history: S.history.map(h => ({ gen: h.gen, mean: +h.mean.toFixed(3), diversity: +h.diversity.toFixed(3), affected: +h.affected.toFixed(2), reachTarget: +h.reachTarget.toFixed(1) })) }; },
    dispose() { }
  };
  /* camera direction: an environment designed for free exploration (optional: every station is also one choice away) */
  env.camera = { roam: { bounds: [-13, -7, 13, 13], y: 1.7, start: 'overview', speed: 4.5 }, stations: [{ label: 'The whole field', view: 'overview' }, { label: 'Close to the plants', view: 'close' }] };
  return env;
}
