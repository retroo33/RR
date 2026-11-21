# EP10 stage 6 — scene 6 "เปิดตัวเต็มตัว" (135.25–159.01)

Build: `python3 ep10/build/build_stage6.py` → `ep10/build/stranded_ep10_stage6.html` (stage 1–5 files untouched). QA: `node ep10/build/qa/qa_stage6.js` → `qa/qa_stage6_report.json` (NODE_PATH=$(npm root -g)). Frames: `frames/s6_*.png`, head close-up `frames/s6_head_closeup.png`.
`build_stage6.py` reads `build_stage5.py` as text and inserts `PATCH6` after stage 5's patches (same marker), each patch must match exactly once. Patches: OUT name · title · `BUILT_SCENES = 6` · export name · `buildEp60Art()` hook · SFX (`SFX_step_heavy_1` @136.05 and `SFX_step_heavy_2` @138.45 new, both relPeakDb −12; `SFX_breath_big_1` @135.25 a second plan entry of the same file/key as scene 5's @117.11, −14) · scene 6 placeholder row → `...SHOTS60` · `src/sleeper.js` + `src/scene6.js` spliced after scene5.js. Scenes 1–5, CAPTIONS_EMB, AUDIO_B64, earlier SFX, engine/, reference/, test/ unchanged.

## src/sleeper.js (embedded Sleeper, nothing redesigned)
Lines 21–27 (helpers), 29–31 (PAL), 33–45 (sprite cache), 47–292 (sleeperScales … drawSleeperFull) of `test/sleeper_lab.html`, copied with `sed -n` inside one IIFE. Exposes `window.SLP = {drawSleeperFull, legFoot, LEG, tailPts}` and `window.drawSleeperFull`. No mouth / teeth / blood code exists in the module (verified by regex on the source + close-up).
**Name clashes**: module-private `clamp, lerp, ss, sm5, hash, TAU` have identical engine globals (the IIFE keeps its own copies, nothing is overwritten). `HUMAN9` exists in the engine (342, same value) and is not redeclared. `frac, mulberry, PAL, SPR, sprite, blit, dense, limbPath, fillTextured, shade, LEG, legFoot, tailPts, sleeper*` have no engine counterpart and are not global. The engine had no `drawSleeperFull` before (only the word in scene5.js comments). `sleeperClip03` (engine, scene 3 slot) is untouched.

## src/scene6.js
| area | what |
|---|---|
| `X60` | cuts 139.50 / 144.27 / 152.83 / 159.01; wall plane `PX = 0`; creature ground y 300; the three in a nearer lane (feet y 660 / 642 / 626, i.e. ~360 px nearer than the creature) at x 1090 / 1195 / 1300 facing right |
| `calib60`, `SLP60` | scale calibrated once from the engine's own draw calls: alpha-bbox height of drawJack / drawDan / drawNiran (356 / 335 / 350, mean 347) and of the module (shoulder 1408, length 3560 units) → `scale = 4.1 × 347 / 1408 = 1.0104` (length ÷ person = 10.4) |
| `G60`, `pose60`, `x0S60` | gait as a C1 spline whose anchors land the heavy steps exactly at 136.05 and 138.45 (leg 0 near-hind, leg 3 far-fore), feet stay planted after 138.95 (no creeping foot); breath, headTurn .3 (profile, forward = away from the three), eyeLook −.35 (gaze ahead), 3 slow blinks, tailSweep slow; only module pose parameters |
| `EV60`, `dust60`, `trem60` | footfall events from the gait (same crossing rule as the lab's EV), dust + kicked pebbles from the lab's drawDust, camera shake + body tremor on the three |
| `hall60`, `slab60`, `spillFloor60` | hall wall / floor (cool blue-grey), the gate seen side-on: huge wall slab + lintel at the left end, the creature is clipped at the slab edge (x ≥ 0) so it walks out from behind it; pale uneven floor spill (flk) |
| `cast60`, `drawCast60`, `popups60` | the three via the same helpers as scene 5 (jackSt/danSt/niranSt, exprAtT, niranE), flinch on the steps, reaction window 144.82–146.46 Jack's mouth moves (`REACT60`), popups via `glyph30` + `popup()`; popup scale grows when the camera is wide (`.78/zoom`, max 2.2) |
| `shot60`, `ep10S6`, `SHOTS60` | 6a z .14 wide / 6b z .38 pan along the flank / 6c z .8 haze, creature in the background / 6d z .62 low angle (rotation −.02→−.03 rad) on Dan |
| ambience | `amb9W` is wrapped: the `amb4_station` bed dips 80 % at 134.6–135.25 and returns by 139.2 (the mix has no music; the cue_table "ลดดนตรี" is done on the ambience bed) |

Geometry choice: the creature walks out of the doorway to the right (towards the forest side), head forward, eye looking ahead; the three are in a nearer lane on its flank, always ≥ 360 px (world) away in depth, facing/looking up at it. It never turns, never comes toward them.

## Acting table (speaker · emotion · popup · start–end)
| cue | who | emotion (face key) | popup | start–end s |
|---|---|---|---|---|
| J8 141.39–143.72 | Jack (speaks) | baffled, scared question (bfl4) | ? | 141.70–143.23 |
| | Dan | alarmed (alr4) | … | 142.30–143.73 |
| | Niran | taken aback (tak4) | … | 142.70–144.03 |
| reaction 144.82–146.46 | Jack | shock (shk4), mouth moves | ! | 144.95–146.28 |
| | Niran | taken aback (tak4) | ! | 145.30–146.43 |
| | Dan | alarmed (alr4) | sweat | 145.60–146.93 |
| D6 147.63–148.37 | Dan (speaks) | grim, resigned (grm4) | … | 147.70–148.83 |
| | Jack | shock (shk4) | sweat | 148.00–149.23 |
| | Niran | watching Dan (sus4) | ? | 148.10–149.23 |
| R8 150.03–152.14 | Niran (speaks) | accusing (acc4) | ? | 150.30–151.73 |
| | Dan | ashamed, evasive (shm4) | sweat | 150.60–152.13 |
| | Jack | baffled (bfl4) | … | 151.00–152.33 |
| D7 153.52–155.73 | Dan (speaks) | awed, wide-eyed (alr4) | ! | 153.80–155.33 |
| | Jack | worry (wor4) | … | 154.20–155.73 |
| | Niran | taken aback (tak4) | … | 154.40–155.73 |

No Sleeper mouth/teeth/blood, no UNKNOWN SIGNAL, no อรุณ, radio not shown, no forbidden objects, light pale + uneven (flk60), no sparks.
