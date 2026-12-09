# Performance

## Budget and approach

- **No build step and no network requests** after the page loads. Three.js and the fonts are vendored. Each environment is a separate ES module, loaded the first time a stop needs it (`js/scenes/index.js`).
- **Geometry is generated in code.** There are no model or texture downloads. Repeated objects (wheat plants, cells, nucleotides) use instancing or shared geometry and materials.
- **Disposal.** Leaving an environment disposes its geometries, materials and textures (engine environment lifecycle).
- **Low-graphics mode** (`?quality=low` or Settings → Low graphics):
  - no antialiasing and a pixel ratio of 1;
  - fewer segments in helices, tubes and spheres, and fewer background objects;
  - reduced motion is still respected.
- **Pausing.** The **Pause** button stops animation. Browsers also stop the animation loop in hidden tabs. With reduced motion, continuous animations stop; stepped changes still show.
- **Monitoring.** `window.__engine.stats()` and **Tools → Performance information** show draw calls, triangles, geometries, textures and a rolling fps figure.

## Measurements

`node tests/perf.mjs` loads each environment at 1280×800 and records `stats()` after it settles.

> **Important:** these runs use headless Chromium with **SwiftShader**, a CPU software renderer. The fps column is **not** representative of a real device. It is useful only to compare environments with each other and to compare high with low quality. Draw calls and triangle counts do not depend on the device.

### High quality

| Environment | Draw calls | Triangles | Geometries | fps (SwiftShader) |
|---|---:|---:|---:|---:|
| genome | 172 | 198,054 | 147 | 13 |
| dna | 65 | 57,712 | 20 | 15 |
| meiosis | 40 | 53,728 | 22 | 14 |
| reproduction | 81 | 17,485 | 33 | 15 |
| protein | 15 | 23,412 | 13 | 18 |
| garden | 41 | 28,638 | 38 | 14 |
| clinic | 63 | 8,912 | 68 | 14 |
| variation | 29 | 32,692 | 30 | 15 |
| mutation | 17 | 9,384 | 12 | 22 |
| breeding | 6 | 50,658 | 11 | 17 |
| biotech | 113 | 88,829 | 111 | 16 |
| cloning | 29 | 1,956 | 30 | 22 |
| gallery | 40 | 14,908 | 68 | 19 |

### Low quality

| Environment | Draw calls | Triangles | Geometries | fps (SwiftShader) |
|---|---:|---:|---:|---:|
| genome | 166 | 131,758 | 141 | 20 |
| dna | 65 | 22,712 | 20 | 24 |
| meiosis | 40 | 19,360 | 22 | 17 |
| reproduction | 81 | 15,981 | 33 | 20 |
| protein | 15 | 23,412 | 13 | 22 |
| garden | 41 | 28,638 | 38 | 16 |
| clinic | 63 | 6,512 | 68 | 18 |
| variation | 29 | 32,692 | 30 | 17 |
| mutation | 17 | 6,420 | 12 | 28 |
| breeding | 6 | 50,658 | 11 | 19 |
| biotech | 113 | 66,641 | 111 | 22 |
| cloning | 29 | 1,956 | 30 | 24 |
| gallery | 40 | 14,908 | 68 | 21 |

### Reading the numbers

- The heaviest scene is the **genome** route (about 198k triangles, 172 draw calls). It shows five magnification stations at once, including a full 46-chromosome karyotype. Low quality cuts this to about 132k triangles.
- The **DNA explorer** drops from about 58k to 23k triangles in low quality, and **meiosis** from about 54k to 19k, mostly from helix and capsule segment counts.
- Every environment stays below 200k triangles and 175 draw calls. That is well within the range integrated school laptop GPUs (2018 and later) handle at 60 fps. This is an expectation based on scene size, **not a measured result**: no real-device measurements were possible in the build environment.

## Recommendations for schools

- On older Chromebooks, turn on **Settings → Low graphics** (it is remembered on that device), or add `?quality=low` to the link and close other tabs.
- With a slow projector feed, turn on **Reduced motion** to stop continuous animation.
- If WebGL is unavailable, the 3D view is replaced by a notice. Every stop's text, the hotspot list, activities, investigations and assessments still work.
