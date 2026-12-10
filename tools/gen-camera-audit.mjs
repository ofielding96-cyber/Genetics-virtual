// Builds docs/CAMERA_AUDIT.md from the stop data, the hand-written audit notes below and the measured camera data
// (docs/camera/audit-<W>x<H>.json from tests/camera-audit.mjs; docs/camera/flow-<W>x<H>.json from tests/camera-flow.mjs).
// usage: node tools/gen-camera-audit.mjs
import fs from 'node:fs';
import { STOPS } from '../js/data/stops.js';
const SIZES = ['1366x768', '1280x800', '1920x1080', '1024x768', '768x1024'];
const A = Object.fromEntries(SIZES.map(s => [s, fs.existsSync(`docs/camera/audit-${s}.json`) ? JSON.parse(fs.readFileSync(`docs/camera/audit-${s}.json`)) : []]));
const byStop = s => Object.fromEntries(A[s].map(r => [r.stop, r]));
const M = Object.fromEntries(SIZES.map(s => [s, byStop(s)]));

/* per stop: [objective, principal structure, behaviour, qualitative problems before (beyond the measured ones), change] */
const N = {
  'c1-arrival': ['Organisation from body to gene, one level at a time', 'the station of the current journey step', 'guided: timeline keyed to the journey step', 'each step reused a hand-placed pose; no scale change between stations; the static pose did not adapt to narrow views', 'each step framed from its station\'s bounds, with the scale-change banner between stations; overview of the whole hierarchy as a preset'],
  'c1-nucleus': ['Chromosomes as long threads in the nucleus; coiling before division', 'nucleus with chromatin', 'guided: framed nucleus', 'static pose', 'framed from the nucleus bounds; Inspect turns round the nucleus centre (the cut-away nucleus is not solid)'],
  'c1-karyotype': ['46 chromosomes in 23 pairs; sex chromosomes', 'karyotype board', 'guided: framed board', 'static pose; board partly under the toolbar area on narrow views', 'framed from the board bounds'],
  'c1-packaging': ['Chromosome → coiled fibre → DNA', 'the packaging station', 'guided: framed station', 'static pose', 'framed from the station bounds'],
  'c1-genome': ['Genome: the whole hierarchy', 'all stations', 'wide context view (intended)', 'none: a deliberately wide view', 'kept static (aspect-fitted); hierarchy preset available'],
  'c2-helix': ['DNA is a double helix', 'the whole molecule', 'guided: framed helix; presets', 'static pose', 'framed on the helix axis (spin does not move the camera); six GCSE presets + three Advanced'],
  'c2-nucleotide': ['A nucleotide: phosphate, sugar, base', 'nucleotide inspector', 'guided: framed inspector', 'static pose', 'framed from the inspector bounds'],
  'c2-pairing': ['Complementary base pairs', 'a run of base pairs', 'guided: close framing', 'static pose', 'framed from the base-pair region; camera kept out of the helix in Inspect'],
  'c2-gene': ['A gene is a section of DNA', 'the gene section and bracket', 'guided: framed gene section', 'static pose', 'framed on the gene section and its bracket'],
  'c3-why': ['Why gametes need half the chromosomes', 'the cell at the current stage', 'guided: timeline keyed to the meiosis stage', 'one fixed pose for all nine stages: after the divisions the four gametes were small and the camera stayed on the parent-cell position', 'each stage framed from that stage\'s cell layout; pulls back as cells divide; chromosome close-up presets'],
  'c3-divisions': ['Copying then two divisions', 'cells at the current stage', 'guided: stage timeline', 'as c3-why', 'as c3-why'],
  'c3-assortment': ['Independent assortment at the equator', 'cell at the equator stage', 'guided: stage timeline, equator angle', 'static pose did not follow when the pupil stepped on to the divisions', 'stage timeline from the equator direction'],
  'c3-crossing': ['Crossing over between a homologous pair', 'homologous pair 1', 'guided: close-up of pair 1, then the stage timeline', 'static close-up stayed on the parent-cell position after the pupil stepped on', 'close-up on pair 1 at the pairing stage, then follows the stages'],
  'c3-compare': ['Mitosis compared with meiosis', 'cells at the current mitosis stage', 'guided: stage timeline (mitosis)', 'fixed pose', 'mitosis stages framed from their cell layouts'],
  'c4-sexual': ['Sexual reproduction: gametes fuse', 'fertilisation bay', 'static, aspect-fitted', 'none significant at 1366×768', 'station selector added'],
  'c4-fertilisation': ['Fertilisation restores the chromosome number', 'fertilisation bay', 'static, aspect-fitted', 'none significant', 'station selector'],
  'c4-asexual': ['Asexual reproduction: runners', 'runners bay', 'static, aspect-fitted', 'none significant', 'station selector'],
  'c4-microbes': ['Asexual reproduction in microbes', 'bacteria bay', 'static, aspect-fitted', 'none significant', 'station selector'],
  'c4-compare': ['Both types of reproduction', 'yeast bay', 'static, aspect-fitted', 'none significant', 'station selector'],
  'c5-code': ['Three bases code for one amino acid', 'one triplet and its amino acid', 'guided: protein timeline (instructions)', 'static pose', 'framed on the highlighted triplet and its amino acid'],
  'c5-synthesis': ['Copying and building a protein', 'copy of the gene, then the ribosome and chain', 'guided: continuous protein timeline', 'one wide pose for the whole process: the ribosome, carriers and amino acids were small, and the nucleus took a third of the view during translation', 'follows the copy out through the pore, then a window of the template that moves on every four triplets (nucleus out of frame), the complete chain, then folding; see-through ribosome; five translation presets'],
  'c5-folding': ['Shape fits function', 'folded protein and examples', 'guided: folding', 'static pose', 'framed on the folded protein and examples; Inspect turns round the protein'],
  'c5-gene-trait': ['Gene → protein → characteristic', 'enzyme and substrate', 'guided: enzyme', 'static pose', 'framed on the enzyme and substrate'],
  'c9-ge': ['Genetic engineering in order', 'the station of the current step', 'guided: step timeline', 'opened on a distant row of seven small stations', 'opens on step 1 at full size; the row is the optional Overview/preset'],
  'c9-ge-steps': ['Isolating the gene and inserting it into a vector', 'current station', 'guided: step timeline', 'the stepper flew to fixed poses', 'each step framed from its station bounds (parts, ring and title)'],
  'c9-gm-crops': ['GM crops', 'GM crop station', 'guided: step timeline', 'static pose', 'framed from the station bounds'],
  'c9-cloning-plants': ['Cloning plants: tissue culture', 'tissue-culture bay', 'guided: framed bay', 'static pose', 'framed from the bay bounds; method presets'],
  'c9-cloning-animals': ['Adult cell cloning, step by step', 'cells / nucleus / embryo / host for the current step', 'guided: step timeline', 'one fixed pose of the whole bay for all five steps', 'each step framed on the cells and nuclei involved, then the embryo, then the embryo in the host mother']
};
const roam = { garden: 'garden', variation: 'variation beds', breeding: 'breeding field', gallery: 'history gallery' };
const fmt = r => !r ? '—' : r.fill == null ? 'static view' : `${r.fill}%${r.clipped ? ' **clipped**' : ''}`;
const before = r => { if (!r?.before) return null; const b = r.before; const p = []; if (b.clipped) p.push('part of the structure out of view'); if (b.fill < 45) p.push(`too small (${b.fill}% of the usable view)`); if (b.fill > 95) p.push(`too large (${b.fill}%)`); if (b.underHud > 5) p.push(`${b.underHud}% under the camera toolbar area`); if (b.offCentre > 18) p.push(`off-centre (${b.offCentre}% of the width)`); return p; };
let out = `# Camera audit\n\nGenerated by \`node tools/gen-camera-audit.mjs\` from the stop data, the audit notes in that script and measurements made in a real browser\n(Chromium, SwiftShader) by \`tests/camera-audit.mjs\` at ${SIZES.join(', ')} (the last two are tablet landscape and portrait).\n\n`;
out += `**How the measurements work.** For every guided stop the app is opened in guided mode (Auto follow) and left to settle. The bounds of the principal structure framed by the camera director are projected to the screen and compared with the *usable view*: the 3-D view minus the HUD bands (title, scale bar, labels button, key) and the camera toolbar. *Fill* is the larger of the specimen's width and height as a share of the usable view (target 60–80%; a wider context view is deliberate where it teaches better). *Before* projects the same structure from the stop's original hand-placed pose (V1.1) at the same viewport.\n\n`;
out += `Problems checked for: too small, clipped, wrong target, empty space, hidden, labels obscuring, disorienting, conflicts with manual input.\n\n`;
out += `## 1. Guided stops\n\n| Stop | Objective | Principal structure | Appropriate behaviour | Problems found (before) | Change made | Final fill 1366×768 / 1280×800 / 1920×1080 / 1024×768 / 768×1024 |\n|---|---|---|---|---|---|---|\n`;
let probs = 0, clippedAfter = 0;
for (const s of STOPS) {
  const n = N[s.id]; const r = M['1366x768'][s.id];
  const measured = [...new Set(SIZES.flatMap(z => (before(M[z][s.id]) || []).map(x => x.replace(/\(.*\)/, '').trim() + ` (${z})`)))];
  const env = s.env;
  const obj = n?.[0] || s.title, prin = n?.[1] || (roam[env] ? `${roam[env]} (stations)` : 'the stop\'s station'), beh = n?.[2] || (roam[env] ? 'static guided view; optional free exploration (Explore) with a station selector' : 'static guided view, aspect-fitted; station selector');
  const q = [n?.[3] && n[3] !== 'none significant' && n[3] !== 'none significant at 1366×768' ? n[3] : null, ...measured.slice(0, 4)].filter(Boolean);
  if (q.length) probs++;
  const fin = SIZES.map(z => fmt(M[z][s.id])).join(' / '); if (SIZES.some(z => M[z][s.id]?.clipped)) clippedAfter++;
  out += `| ${s.id}<br>${s.title} | ${obj} | ${prin} | ${beh} | ${q.join('; ') || 'none found'} | ${n?.[4] || (roam[env] ? 'Explore mode (bounded WASD/arrows, drag to look, touch buttons, Return to start); station selector' : 'aspect fitting for narrow views; station selector')} | ${fin} |\n`;
}
out += `\nStops with a problem found before: ${probs} of ${STOPS.length}. Stops with the framed specimen clipped after the change, at any tested size: **${clippedAfter}**.\n\n`;
// animation stages
const F = SIZES.map(z => [z, fs.existsSync(`docs/camera/flow-${z}.json`) ? JSON.parse(fs.readFileSync(`docs/camera/flow-${z}.json`)) : null]).filter(x => x[1]);
const STAGE_NAMES = {
  meiosis: ['body cell', 'copies made', 'pairs side by side', 'pairs at the middle', 'first division', 'two cells', 'line up in each cell', 'second division', 'four gametes'],
  mitosis: ['body cell', 'copies made', 'line up singly', 'copies separate', 'two identical cells'],
  protein: ['instructions: one triplet', 'copying: copy leaves the nucleus', 'building: first triplets', 'building: triplets 5–8', 'building: triplets 9–12', 'building: last triplet', 'complete chain', 'folding'],
  ge: ['source DNA: the gene', 'gene cut out', 'vector cut open', 'recombinant DNA', 'recipient bacteria', 'expression: insulin', 'GM crop'],
  cloning: ['egg cell, nucleus removed', 'body-cell nucleus inserted', 'electric shock', 'embryo', 'embryo in the host mother'],
  journey: ['body', 'cell', 'nucleus', 'chromosome', 'DNA', 'gene']
};
out += `## 2. Animation stages (beginning, middle and end of every stage)\n\nFrom \`tests/camera-flow.mjs\`: each stage is started, then measured and photographed 0.15 s (beginning), 0.9 s (middle) and 2.6 s (end) later. *Key* is the camera timeline event. Fill is at the end of the stage. *Off-screen at the beginning* means that 0.15 s into a change of stage, while the camera is still flying (about 1.2 s) from the previous subject, the new subject is not yet wholly in view: this is the transition itself, not a framing fault. *Clipped once settled* is the real test. The beginning and middle frames are checked for clipping only (during a change of stage the frame holds both layouts).\n\n`;
for (const [proc, names] of Object.entries(STAGE_NAMES)) {
  out += `### ${proc}\n\n| Stage | Camera key | ${F.map(([z]) => `End fill ${z}`).join(' | ')} | Clipped once settled (middle or end) | Off-screen at the beginning (camera still moving) |\n|---|---|${F.map(() => '---|').join('')}---|---|\n`;
  names.forEach((nm, i) => {
    const cell = F.map(([z, f]) => { const r = f.rows.find(x => x.name === proc && x.stage === i && x.phase === 'end'); return r ? `${r.fill}%` : '—'; });
    const key = F[0]?.[1].rows.find(x => x.name === proc && x.stage === i && x.phase === 'end')?.key || '—';
    const at = ph => F.filter(([, f]) => f.rows.some(x => x.name === proc && x.stage === i && x.clipped && ph(x.phase))).map(([z]) => z);
    const late = at(p => p !== 'begin'), early = at(p => p === 'begin');
    out += `| ${i + 1}. ${nm} | \`${key}\` | ${cell.join(' | ')} | ${late.length ? '**yes** (' + late.join(', ') + ')' : 'no'} | ${early.length ? (early.length === F.length ? 'all sizes' : early.join(', ')) : 'no'} |\n`;
  });
  if (proc === 'journey') out += `\nThe journey's step changes are the longest camera moves (1.5 s, while the scale banner plays). At 1920×1080 the middle frame of step 2 (0.9 s) was taken while the camera was still pulling in on the cell; once settled the cell fills 95% and is not clipped.\n`;
  out += '\n';
}
out += `## 3. Behaviour checks\n\n${F.map(([z, f]) => `- ${z}${f.flags?.length ? ' (' + f.flags.join(' ') + ')' : ''}: ${f.fails.length ? '**' + f.fails.length + ' failed**: ' + f.fails.join('; ') : 'all passed'}; console errors: ${f.errors.length || 'none'}`).join('\n')}\n\n`;
out += `Checked in each run: a manual drag during a camera move cancels the move and suspends auto follow; while suspended, a stage change does not move the camera; Auto follow resumes on the current stage; scrubbing (jumping between stages) keeps the camera on the stage shown; Inspect centres the specimen; hard zooming never puts the camera inside the specimen; panning is bounded; Focus, Overview, Full specimen and Reset; selecting a structure makes it the centre of rotation; every DNA, chromosome and protein preset frames without clipping; in the garden, variation beds, breeding field and history gallery, Explore moves with W, stays inside the boundary, the station selector and Return to start work, movement keys never trigger app shortcuts, and leaving Explore restores the guided camera; with auto follow off the camera stays still while an animation plays.\n\n`;
out += `## 4. Not applicable in this expedition\n\n- **DNA replication environment (A-level)**: there is no replication environment, so no replication timeline was added (§10). The reusable architecture (docs/SCIENTIFIC_DESIGN.md, "Camera direction") is ready for one.\n- **Transcription bubble, RNA polymerase and RNA processing**: not represented in the GCSE model (AQA 4.6.1.4 HT does not require them), so the protein timeline goes from the gene to the copy leaving through the pore.\n- **First-person movement** is offered only in the four outdoor/gallery environments designed for it; never in molecular or cellular environments.\n`;
fs.writeFileSync('docs/CAMERA_AUDIT.md', out); console.log('docs/CAMERA_AUDIT.md written:', STOPS.length, 'stops;', F.length, 'flow runs');
