# EP10 stage 2 — scene 2 "รอยจากด้านใน" (23.90–51.48)

Build: `python3 ep10/build/build_stage2.py` → `ep10/build/stranded_ep10_stage2.html` (stage 1 files untouched). QA: `node ep10/build/qa/qa_stage2.js` → `qa/qa_stage2_report.json`. Frames: `frames/s2_*.png`.
`build_stage2.py` reads `build_stage1.py` as text, applies exact-once patches (stops if one does not match) and runs it; `engine/`, `reference/`, scene 1 (`src/scene1.js`), CAPTIONS_EMB, AUDIO_B64 and scene 1's 3 SFX are unchanged.

## Patches in build_stage2.py
OUT name · SFX list + RNS9 relPeakDb/plan/cfg/flag (+`SFX_deep_pulse_1` @49.78, −16 dB under the narration peak) · title · `BUILT_SCENES = 2` · export name · `buildEp20Art()` hook · scene 2 placeholder row of `scene1.js` replaced by `...SHOTS20` · `src/scene2.js` spliced in before the scene 2–9 placeholders.

## src/scene2.js
| lines | what |
|---|---|
| 18–24 | constants, `SEG20` (1c walk carried on: same start/speed, later end), `q20` (+ faint tremor at 49.78) |
| 27–58 | `buildEp20Art`: door (frame, two leaves, static black slot, 5 parallel scratches that start inside the slot, "ชั้นล่าง" stencil) |
| 60–75 | `door20`, `dustDoor20` (dust/grit from the frame at 49.78) |
| 76–84 | `spk20` (speaker/listener window), `zoomK20` (push-in 0–9 % per cue) |
| 85–123 | `crew20`: gait character, glances, flinch 24.10, point at J5, flinch 49.78, idle |
| 133–153 | `ep10S2`: camera law per angle + speaker push-in |
| 154 | `SHOTS20` 2a–2d |
