/**
 * CP9 — The history gallery (biology only, 4.6.3.3: Mendel and the development of understanding of genetics).
 * A hall of plinths, each with an original object model (no portraits or copied figures):
 *  1 Mendel's pea experiments (published 1866): pea plants, pods, counts 705 purple : 224 white (about 3 : 1)
 *  2 late 19th century: chromosomes seen in dividing cells (behaviour of chromosomes during division)
 *  3 early 20th century: chromosomes and Mendel's "units" behave in similar ways → units (genes) are on chromosomes
 *  4 mid-20th century: the structure of DNA (1953; X-ray evidence from Rosalind Franklin and Maurice Wilkins' groups;
 *    model by James Watson and Francis Crick) and how genes work
 *  5 the genetic code and the Human Genome Project (completed 2003): many scientists working together
 * Timeline floor strip runs along the hall.
 */
import { THREE, V, backdrop, lightRig, anchors, labelSprite, bioMat, blobGeo, canvasTexture } from './common.js';
import { GPAL, peaPlant, buildDNA, chromatidMesh } from './genkit.js';

const X = [-16, -8, 0, 8, 16];
export function buildGallery({ quality = 'high' } = {}) {
  const low = quality === 'low';
  const group = new THREE.Group();
  backdrop(group, '#1a3236', '#04090a');
  lightRig(group, { sky: 0xfff4e4, ground: 0x2a2420, keyPos: [4, 14, 10], key: 0xffecd0 });
  const fog = new THREE.FogExp2(0x060c0d, 0.012);
  const lab = (t, p, o) => { const l = labelSprite(t, o); l.position.copy(p); group.add(l); return l; };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(44, 16), bioMat({ color: 0x2a2622, roughness: 0.85, mottle: 0.15 })); floor.rotation.x = -Math.PI / 2; floor.userData.pick = 'gallery floor'; group.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(44, 9), bioMat({ color: 0x173033, roughness: 0.95 })); wall.position.set(0, 4.5, -4); group.add(wall);
  // timeline strip
  const tl = canvasTexture(2048, 64, (c, w, h) => { c.fillStyle = '#0e2629'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2a541'; c.fillRect(0, h / 2 - 3, w, 6); c.font = 'bold 30px sans-serif'; c.fillStyle = '#e8f6f3'; c.textAlign = 'center'; [['1866', 0.136], ['1880s', 0.318], ['1900s', 0.5], ['1953', 0.682], ['2003', 0.864]].forEach(([t, f]) => { c.fillText(t, f * w, h / 2 - 10); c.beginPath(); c.arc(f * w, h / 2, 9, 0, 7); c.fill(); }); });
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(44, 1.4), new THREE.MeshBasicMaterial({ map: tl })); strip.rotation.x = -Math.PI / 2; strip.position.set(0, 0.02, 3.2); strip.userData.pick = 'timeline'; group.add(strip);
  const plinthMat = bioMat({ color: 0xd8d0c0, roughness: 0.6 });
  X.forEach(x => { const p = new THREE.Mesh(new THREE.BoxGeometry(3, 1.2, 2.2), plinthMat); p.position.set(x, 0.6, 0); p.userData.pick = 'display plinth'; group.add(p); const glassCase = new THREE.Mesh(new THREE.BoxGeometry(3, 3.4, 2.2), new THREE.MeshPhysicalMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.08, roughness: 0.05, depthWrite: false })); glassCase.position.set(x, 2.9, 0); group.add(glassCase); });

  /* 1 Mendel */
  const purple = peaPlant({ flower: 'purple', low, seedN: 4 }); purple.position.set(X[0] - 0.7, 1.2, 0); purple.scale.setScalar(0.85); group.add(purple);
  const white = peaPlant({ flower: 'white', low, seedN: 5 }); white.position.set(X[0] + 0.7, 1.2, 0); white.scale.setScalar(0.85); group.add(white);
  lab('Gregor Mendel: pea crosses (published 1866)', V(X[0], 5.2, 0), { kind: 'title' });
  lab('F2: 705 purple : 224 white ≈ 3 : 1', V(X[0], 4.6, 0.4), { kind: 'small' });
  lab('"units" passed on unchanged', V(X[0], 0.9, 1.3), { kind: 'small' });

  /* 2 chromosomes seen in dividing cells */
  const cellM = new THREE.Mesh(new THREE.SphereGeometry(1.0, 32, 22), new THREE.MeshStandardMaterial({ color: 0xc8e8e0, transparent: true, opacity: 0.25, depthWrite: false })); cellM.position.set(X[1], 2.7, 0); cellM.userData.pick = 'a dividing cell, as seen with a light microscope'; group.add(cellM);
  const stain = bioMat({ color: 0x6a3a8a, roughness: 0.6 });
  for (let i = 0; i < 6; i++) { const c = chromatidMesh({ L: 0.6 + (i % 3) * 0.15, r: 0.05, centromere: 0.4, low: true, mat: stain }); c.material = stain; c.position.set(X[1] + (i - 2.5) * 0.18, 2.7, 0.2); c.rotation.z = (i % 2 - 0.5) * 0.3; group.add(c); }
  lab('Late 1800s: chromosomes observed in dividing cells', V(X[1], 5.2, 0), { kind: 'title' });

  /* 3 units on chromosomes */
  for (const s of [-1, 1]) { const c = chromatidMesh({ L: 2.2, r: 0.16, centromere: 0.4, segments: [{ from: 0, to: 1, origin: s < 0 ? 'M' : 'P' }] }); c.position.set(X[2] + s * 0.4, 2.8, 0); group.add(c); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.12, 16), new THREE.MeshBasicMaterial({ color: 0xffffff })); band.position.set(X[2] + s * 0.4, 3.2, 0); band.userData.pick = 'a gene locus: Mendel\'s "unit" is on a chromosome'; group.add(band); }
  lab('Early 1900s: Mendel\'s "units" (genes) are on chromosomes', V(X[2], 5.2, 0), { kind: 'title' });
  lab('genes in pairs, like chromosomes', V(X[2], 1.5, 1.2), { kind: 'small' });

  /* 4 DNA structure */
  const xr = canvasTexture(256, 256, (c, w, h) => { c.fillStyle = '#0a0a0a'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8e8e8'; for (let k = -6; k <= 6; k++) { if (!k) continue; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(w / 2 + s * k * 9, h / 2 + k * 15, 5, 3, 0, 0, 7); c.fill(); } } c.beginPath(); c.arc(w / 2, h / 2, 6, 0, 7); c.fill(); });
  const xray = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ map: xr })); xray.position.set(X[3] - 0.8, 2.6, 0.6); xray.userData.pick = 'X-ray diffraction pattern (stylised): an X shape suggests a helix'; group.add(xray);
  const dna = buildDNA({ seq: 'ATGCGTACGTTAGCCATGCA', quality: 'low' }); dna.group.position.set(X[3] + 0.8, 2.8, 0); dna.group.scale.setScalar(0.38); group.add(dna.group);
  lab('1953: DNA is a double helix', V(X[3], 5.2, 0), { kind: 'title' });
  lab('Franklin & Wilkins (X-ray data) · Watson & Crick (model)', V(X[3], 4.6, 0.4), { kind: 'small' });

  /* 5 code and genome */
  const shelf = new THREE.Group(); shelf.position.set(X[4], 1.2, 0); group.add(shelf);
  const cols = [0x3fbf6f, 0xe0604f, 0x4f8fe0, 0xf2c14e];
  for (let i = 0; i < 24; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9 + (i % 5) * 0.08, 0.7), bioMat({ color: cols[i % 4], roughness: 0.7 })); b.position.set(-1.3 + i * 0.112, 0.5 + (i % 5) * 0.04, 0); b.userData.pick = 'the human genome: about 3 billion base pairs (one volume per chromosome, in this display)'; shelf.add(b); }
  const codon = labelSprite('AUG UUC CAU…', { kind: 'small' }); codon.position.set(X[4], 3.2, 0.3); group.add(codon);
  lab('1960s: the genetic code · 2003: Human Genome Project', V(X[4], 5.2, 0), { kind: 'title' });
  lab('many scientists in many countries working together', V(X[4], 4.6, 0.4), { kind: 'small' });
  const env = {
    group, fog, background: 0x060c0d, minDistance: 2, maxDistance: 50, near: 0.05, far: 300,
    legend: [{ label: 'Timeline (floor)', color: 0xf2a541 }],
    legendNote: 'Objects are original models made for this expedition; no historical photographs or figures are reproduced.',
    views: { overview: { pos: [0, 4.5, 26], target: [0, 2.4, 0], fov: 50 }, mendel: { pos: [X[0], 3, 7], target: [X[0], 2.6, 0], fov: 46 }, chromosomes: { pos: [X[1], 3, 6.5], target: [X[1], 2.7, 0], fov: 46 }, genes: { pos: [X[2], 3, 7], target: [X[2], 2.8, 0], fov: 46 }, dna: { pos: [X[3], 3, 7], target: [X[3], 2.8, 0], fov: 46 }, genome: { pos: [X[4], 3, 7], target: [X[4], 2.6, 0], fov: 46 } },
    anchors: anchors({ mendel: [X[0] - 1.2, 3.4, 0.6], ratio: [X[0] + 0.7, 2.2, 0.6], chromosomesSeen: [X[1] + 0.7, 3.4, 0.6], genesOnChromosomes: [X[2] + 0.4, 3.2, 0.3], xray: [X[3] - 0.8, 3.1, 0.7], doubleHelix: [X[3] + 0.8, 3.8, 0.4], genome: [X[4] - 1.0, 2.4, 0.5], timeline: [0, 0.1, 3.4] }),
    update() { },
    setOption() { },
    getState() { return { exhibits: 5 }; },
    dispose() { }
  };
  /* camera direction: an environment designed for free exploration (optional: every station is also one choice away) */
  env.camera = { roam: { bounds: [-20, 0.8, 20, 9], y: 1.7, start: 'overview', speed: 4.5 }, stations: [{ label: 'The whole gallery', view: 'overview' }, { label: 'Mendel', view: 'mendel' }, { label: 'Chromosomes seen', view: 'chromosomes' }, { label: 'Genes on chromosomes', view: 'genes' }, { label: 'The double helix', view: 'dna' }, { label: 'The human genome', view: 'genome' }] };
  return env;
}
