# EP10 stage 5 — scene 5 "ประตูเปิด" (111.61–135.25)

Build: `python3 ep10/build/build_stage5.py` → `ep10/build/stranded_ep10_stage5.html` (stage 1–4 files untouched). QA: `node ep10/build/qa/qa_stage5.js` → `qa/qa_stage5_report.json`. Frames: `frames/s5_*.png`.
`build_stage5.py` reads `build_stage4.py` as text, swaps its final exec for one that first inserts the stage-5 patches after stage 4's (each must match exactly once), then runs it. Patches: OUT name · title · `BUILT_SCENES = 5` · export name · `buildEp50Art()` hook · SFX (`SFX_gate_open_1` @111.61, `SFX_breath_big_1` @117.11, both relPeakDb −14) · scene 5 placeholder row → `...SHOTS50` · `src/scene5.js` spliced after scene4.js. Scenes 1–4, CAPTIONS_EMB, AUDIO_B64, earlier SFX, engine/, reference/ unchanged.

## src/scene5.js
| area | what |
|---|---|
| `X50`, `mouth50`, `spk50`, `zoomK50` | constants; reaction window jack 117.81–119.45 moves the mouth (envelope-shaped); push-in max 9 % per cue |
| `JACK_E50/DAN_E50/NIR_E50`, `POP50` | faces from existing EXV/NE keys (incl. stage-4 keys), popups via `glyph30` + `popup()` |
| `buildEp50Art` | baked gate leaf + frame |
| `gate50` / `room50` | slot (dark, soft feathered mass, no outline), sliding leaves, frame; opening 111.61→119.6 |
| `eye50` / `eyePass50` | one eye, same colours / vertical pupil / socket as `sleeperEye` in test/sleeper_lab.html (iris #8aa892, pupil #050706, socket #151210), opens 117.11, no blink |
| `spill50`, `dust50`, `trem50` | pale uneven light on floor (`flk5`), falling dust, floor tremble (camera shake + body tremor) |
| `cast50` / `drawCast50` | drawJack / drawDan / drawNiran via the same helpers as scene 4; Jack steps back 120.85–121.7 |
| `ep10S5`, `SHOTS50` | 5a / 5b / 5c cameras |

No `drawSleeperFull`, no Sleeper body/mouth/teeth, no UNKNOWN SIGNAL, no อรุณ.
