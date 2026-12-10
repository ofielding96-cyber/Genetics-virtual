# Limitations

## Testing

- **No real-device testing.** All browser testing used headless Chromium with SwiftShader software WebGL. Frame rates on school laptops, Chromebooks, tablets and interactive whiteboards are unknown. The triangle and draw-call budgets suggest they will be comfortable, but this has not been measured.
- **Chromium only.** Safari and Firefox were not tested.
- **No assistive-technology testing.** Keyboard behaviour, focus order, ARIA labels and the absence of unlabelled controls were checked by script. No screen reader (NVDA, JAWS, VoiceOver) was used. Read-aloud uses the browser's speech synthesis, which was not available headlessly.
- **Camera direction (V1.2) was tested in software rendering only.** Frame rates there are about 10–12 fps, so movement smoothness was judged from begin, middle and end frames and recorded videos, not on real hardware. Touch movement buttons and pinch zoom were not tested on a real touch screen.
- **No classroom trial.** Timing estimates for the route lengths, and how well the activities work with students, are untested.

## Scientific simplifications (stated in the app)

- **Meiosis** uses a model cell with 2n = 6. The app repeatedly states that humans have 2n = 46. Chromosome movements are schematic; spindle fibres are simplified.
- **Model gene.** The gene is 42 bp, and its "enzyme" has 13 amino acids with a three-residue active site. The activity values in the mutation lab and Investigation 5 come from a teaching model. Real mutational effects cannot be predicted this simply.
- **Single-gene traits** (pea flower colour, seed shape, fur colour) are used for crosses. The app says most characteristics are controlled by several genes.
- **Selective breeding** has no new mutations, no linkage and no dominance between trait alleles. Its environment effect is random noise.
- **Protein synthesis** follows the AQA level of description: a template, a ribosome and carrier molecules. RNA processing, introns, tRNA anticodons and post-translational modification are Beyond, or not shown.
- **Chromatin and territories (V1.1)** are a simplified model: random-walk threads around territory centres, not measured positions. Low-graphics mode draws 23 threads and its label says so.
- **Detailed nucleotide (V1.1)** is laid out flat for legibility: correct atoms and bonds, not a measured 3-D conformation. Hydrogen atoms are omitted.
- **Folding (V1.1)** is schematic and does not predict structure. The hormone and collagen shapes are icons.
- **Scales.** Several environments show different scales side by side. They are labelled "not to scale" or "each station has its own scale" rather than given a misleading scale bar.

## Content and scope

- Mitosis and stem cells (Cellular Expedition), hormones and IVF (Neural Expedition) and evolution and speciation (a future Evolution Expedition) are signposted only.
- Some counts exceed the brief's target ranges:
  - **Stops:** 48 in the full advanced route, against a target of about 35–45. The Core route is 35 (Foundation) or 43 (Advanced).
  - **Hotspots:** 98, against a target of 65–80.

  The extra items are mostly HT, Supporting and Beyond material, which is hidden on shorter or lower-tier routes.
- **English only.** All interface strings are in `js/data/strings.js` and the app has a `lang` parameter, but no translation is included. Stop texts and questions live in the data files, not the strings file.
- **Extended responses are not auto-marked.** Students compare their answer with the levels mark scheme and model answer, then self-assess. This is by design: keyword matching is unreliable.

## Known interface issues

- **Key-labels mode (V1.1)** shows at most 5 principal labels (7 on Advanced Exploration) and 3 hotspot markers. Some stops show fewer, because a label with no free slot beside the specimen is hidden rather than overlapped. Use **All labels** or the hotspot list to see everything.
- Station scenes (reproduction, clinic, variation, breeding, cloning, gallery) use the nearest labels of the framed station rather than a hand-picked list.

- **Camera (V1.2).**
  - Stops without a camera target (reproduction, clinic, garden, variation, breeding, gallery, mutation lab) keep their hand-composed views. These views are aspect-fitted, not bounds-framed.
  - Inspect keeps the camera out of the framed specimen's bounding *box*. With long, thin specimens seen at an angle, that box can stop the camera a little short of the surface. Select a smaller structure (click it, or pick a preset) to get closer.
  - Explore is limited to the four outdoor and gallery environments. Its boundary is a rectangle, so it does not collide with objects inside the area.
  - Transcription (RNA polymerase, the transcription bubble), RNA processing and DNA replication have no camera timelines, because they are not modelled at GCSE.
- In the karyotype, the label manager can hide one or two pair numbers at the default camera angle.
- Long option texts in some panel selects are truncated; the full text appears in the readout below.
- Opening a Higher Tier investigation by URL on a Foundation route lands on a stop marked "outside your route". This is intentional, but it may surprise teachers.
- Progress lives in one browser's `localStorage`. Moving between devices needs the journal's export and import.
