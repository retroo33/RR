# EP10 stage 1 — scene 1 "ประตูกำลังเปิด" (0.0–23.9)

Output: `ep10/build/stranded_ep10_stage1.html` (build: `python3 ep10/build/build_stage1.py`, QA: `node ep10/build/qa/qa_stage1.js`, numbers in `ep10/build/qa/qa_stage1_report.json`).
`engine/` and `reference/` are untouched; the script patches an in-memory copy of the template and fails if any patch does not match exactly once.

## Template lines replaced / changed (line numbers of `engine/stranded_export_template.html`)
| template line | change |
|---|---|
| 6 | `<title>` EP10 stage 1 |
| 87 | `CAPTIONS_EMB` = `ep10/captions/captions_emb_ep10_v1.js` |
| 88 | `RNS9_B64` = 3 SFX .opus (`SFX_ground_rumble_1`, `SFX_rockfall_1`, `SFX_old_lights_1`) |
| 91 | `AUDIO_B64` = `ep10/audio/narration/stranded_ep10_narration_v1.mp3` (script, nothing printed) |
| 307 | `buildArt` also calls `buildEp10Art()` |
| 6346 | `MP3_MD5_ATTACHED` = md5 of the mp3 (0f909cd3625a55a3381544a1fa3a16a7) |
| 7282 | scene names (9 EP10 scenes) |
| 8749 | `drawEndCards` returns at once (end card = placeholder) |
| 9247 | `TOTAL` 252.14 |
| 9251 | `BUILT_SCENES` = 1 |
| 9091–9126 | EP9 `SHOTS` replaced by `ep10/build/src/scene1.js`: 1a/1b/1c + placeholders for scenes 2–9 + end card |
| 9149–9184 | `LOOKS`: one cool blue-grey look |
| 9306 | `drawTitle` returns at once (no cover title yet) |
| 9388–9395 | `RNS9` plan / cfg (3 SFX, level = dB under the narration peak) |
| 9396–9425 | `EV7` = only the 3 SFX events (no EP9 footsteps / birds / rocks) |
| ~9427 | `SFX7.rn` skips the file's lead silence so the first audible sample lands on the event time |
| 9446–9460 | `bedsAt8` returns `{}` (no EP9 ambience / synth beds) |
| 9499–9512 | `initRn9` computes the SFX gain from the real narration peak |
| 9680 | export file name |
