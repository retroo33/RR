# EP10 stage 3 — scene 3 "ทีมกู้ภัย" (51.48–81.03)

Build: `python3 ep10/build/build_stage3.py` → `ep10/build/stranded_ep10_stage3.html` (stage 1/2 files untouched). QA: `node ep10/build/qa/qa_stage3.js` → `qa/qa_stage3_report.json`. Frames: `frames/s3_*.png`.
`build_stage3.py` reads `build_stage2.py` as text, applies 7 exact-once patches (stops if one does not match) and runs it. `engine/`, `reference/`, scenes 1–2, CAPTIONS_EMB, AUDIO_B64 and the 4 existing SFX are unchanged. Scene 3 adds no SFX (cue_table: none in 51.48–81.03).

## Patches in build_stage3.py
OUT name · title · `BUILT_SCENES = 3` · export name · `buildEp30Art()` hook · scene 3 placeholder row of stage 2's compose replaced by `...SHOTS30` (+ placeholders now start at scene 4) · `src/scene3.js` spliced in after `scene2.js`.

## src/scene3.js
| lines | what |
|---|---|
| 13–21 | constants `X30`, `REACT30` (reaction windows), `mouth30` |
| 22–36 | new CE entries (alm30 wor30 sup30 dbt30 thk30 spt30 frm30 tns30 att30, same 6 fields) + `MED_E30` / `LEAD_E30` (one key per cue) |
| 37–48 | `POP30` popup plan (kind, in-time, hold) |
| 49–57 | `spk30`, `zoomK30` (push-in grows across the whole cue, max 9 %, relaxes in the silence after) |
| 59–108 | `buildEp30Art`: room (wall, ceiling, floor, screen frame, console desk, side table, steel door, vent) |
| 110–153 | wall screen contents: A status "ประตูล่าง กำลังเปิด" · B "ไม่มีคำสั่งเข้าระบบ" (empty log, idle cursor, bar ticks by itself) · C UNKNOWN SIGNAL (rings, jerky wave, dots, depth gauge; no shape) |
| 155–173 | `room30` (light, uneven flicker), tablet on the side table (lifted 79.52, stowed behind his back 80.30–80.62) |
| 175–186 | `glyph30` / `popups30`: "!" "?" "…" and sweat drop, drawn with paths only, via the engine `popup()` spring |
| 188–231 | `cast30` (lead = kind `lead`, medic = kind `medic`, gaits, gaze, gestures), `drawCast30` (drawCrew directly, so EP9's face9 plan keyed on T1/L1/… never overrides the faces) |
| 232–258 | `ep10S3` camera per angle + `SHOTS30` 3a–3d |

Notes: the engine `sweat()` draws on the head with the Jack/Dan rig, so the sweat drop here is a drawn symbol inside the popup system (same timing). Lead starts at the side table (x 204) so nobody enters from outside the 60 px side margin.
