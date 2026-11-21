# EP10 stage 4 — scene 4 "คลิปบันทึกเก่า" (81.03–111.61)

Build: `python3 ep10/build/build_stage4.py` → `ep10/build/stranded_ep10_stage4.html` (stage 1–3 files untouched). QA: `node ep10/build/qa/qa_stage4.js` (`QA_QUICK=1` skips the real playback) → `qa/qa_stage4_report.json`. Frames: `frames/s4_*.png`.
`build_stage4.py` cuts the researcher image (`ep10/art/Gemini_Generated_Image_upm5y2upm5y2upm5.png`, 2730x1536) at x=1365, scales each half to 540 px wide, saves JPEG (about 38 KB each, ~102 KB as base64) into `src/scene4_res.js` (never printed), then reads `build_stage3.py` as text, inserts a block of stage-4 patches before its final `exec` (each patch must match exactly once) and runs it. `engine/`, `reference/`, scenes 1–3, CAPTIONS_EMB, AUDIO_B64 and the 4 earlier SFX are unchanged.

## Patches (build_stage4.py)
OUT name · title · `BUILT_SCENES = 4` · export name · `buildEp40Art()` hook · SFX list + `relPeakDb` (−14 dB under the speech peak) / plan (`SFX_terminal_1` @81.53) / cfg / restart flag · scene 4 placeholder row replaced by `...SHOTS40` (placeholders now start at scene 5) · `src/scene4_res.js` + `src/scene4.js` spliced in after scene3.js.

## src/scene4.js
| lines | what |
|---|---|
| 14–24 | constants `X40` (cuts, screen rect, positions), `spk40`, `zoomK40` (push-in 0–9 % per cue) |
| 25–46 | new EXV / NE entries (same fields) and the per-cue face plans `JACK_E40` / `DAN_E40` / `NIR_E40` |
| 47–60 | `POP40` popup plan (glyphs from `glyph30`, same `popup()` spring) |
| 62–100 | `buildEp40Art`: desk, terminal body, keyboard; bakes the two researcher stills (grayscale + pale green-blue grade) |
| 101–145 | screen: boot (4a), recording (4b–4e): still swap at 91.62, tears, chroma ghost, noise, scan lines, vignette, "บันทึก" + timecode; picture trembles / pulses with `envAt` (no mouth) |
| 146–164 | `room40` (dark), `glow40` (pale uneven light, `flk4`) |
| 165–206 | `cast40` (jackSt / danSt / niranSt) and `drawCast40` |
| 207–239 | `popups40`, `ep10S4` camera per angle, `SHOTS40` 4a–4e |

Notes:
- `drawCast40` calls drawJack / drawDan / drawNiran directly, not drawCast8: EP.9's `face9` / `gest9` are keyed on cue ids (R5, K1, J6, D4 ...) and would override the faces and hands here (seen as a raised arm at ~88 s with drawCast8).
- Jack and Dan stand off to the right in 4b / 4c (screen close-up), fully out of frame, so popups in K1 / K2 are on Niran only; the safe area is kept for everyone in frame.
- No sparks, nothing visible in the dark but the desk, the terminal and the cast.
