# QA summary

Release: **v1.0** (9 December 2026). For details of each test, see [TESTING.md](TESTING.md).

## Against the brief

| Requirement | Target | Delivered | Status |
|---|---|---|---|
| Checkpoints | 9 | 9, each with a badge | ✅ |
| Stops | about 35–45 | 48 (full advanced); routes from 18 to 48 | ⚠️ above range (see LIMITATIONS) |
| Hotspots | 65–80 | 98 (62 with quick checks) | ⚠️ above range (see LIMITATIONS) |
| Questions | ≥ 90 | 116 | ✅ |
| AO balance | about 40 / 40 / 20 | 42 / 38 / 20 % of marks | ✅ |
| Extended responses | ≥ 8, mark schemes, self-assessment, no keyword marking | 9 | ✅ |
| Investigations | 6, full stage set, no RP label | 6 × 11 stages, simulated data labelled | ✅ |
| Misconceptions | 27+ | 29, all linked | ✅ |
| Missions | 14 named | 14 | ✅ |
| Pathways and lengths | 4 and 3 | KS3, Foundation, Higher, Advanced × Express, Core, Full | ✅ |
| URL parameters | `investigation`, `quality=low`, `stop`, `skipIntro`, `pathway` | All of them, plus `mission`, `lab`, `length`, `mode`, `nogl`, `lang` | ✅ |
| Badges and certificate | 9 + certificate | ✅ | ✅ |
| Accessibility settings | keyboard, reduced motion, contrast, large text, dyslexia font, read-aloud, syllables | All present; script-checked | ✅ (no screen-reader test) |
| Storage namespace | `geneticExpedition.*` | ✅ | ✅ |
| WebGL fallback, low-graphics mode | ✅ | Both tested | ✅ |
| Reference images not bundled | — | None in the repository | ✅ |
| Docs | README, CHANGELOG + 13 docs | All present | ✅ |

## Test results (last run)

- **Unit tests:** 22 pass, 0 fail (17 for the genetics core, 5 for data integrity).
- **App walk-through** (`tests/app.mjs`): 48 stops, 41 panels and the 9 challenges open; all hotspots are anchored; all 6 investigations record data. No errors. The only warnings were from the SwiftShader renderer.
- **Modes** (`tests/modes.mjs`): all 14 missions and the URL modes open correctly, with no errors.
- **Accessibility script** (`tests/a11y.mjs`): shortcuts and tab order work; there are 0 unlabelled controls; settings apply; there is no mobile overflow.
- **Performance** (`tests/perf.mjs`): every environment is under 200k triangles and 175 draw calls. fps was not measured on real hardware.
- **Visual review:** all stops rendered and reviewed; 22 screenshots kept.

## Fixed during QA

- **App could not load:** a syntax error left over in `assessment.js`.
- **Duplicate question id** (`q-carrier`).
- **Wrong fields in two readouts:** DNA composition, and the parents' Punnett cells.
- **Meiosis button label** did not match the text.
- **Intro statement:** "every cell" became "almost every cell".
- **Cloning view:** the title and step label were off-screen.
- **Pedigree family A:** the parents were labelled "Grandfather/Grandmother".
- **Investigation 1 graph:** overlapping bar labels were replaced by short labels with a key.
- **Neural theme leftovers:** violet backgrounds were re-themed to teal.

## Not done

Real-device, cross-browser, screen-reader and classroom testing (see [LIMITATIONS.md](LIMITATIONS.md)).
