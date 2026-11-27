# NWBU EP.01 — stage s34_1: S03 "THE MEETING" (40.00–56.00 s) + S04 "THE BETRAYAL" (56.00–77.60 s), Cold Blue

Shot plan approved by the user on 2026-11-27 (Natee enters in S03 shot 1). Cuts sit in the middle of each silence (checked against `cue_table_nwbu_ep01_v1.md`), push-in 6.5 % per shot, 0.3 s dissolve (engine `cutHalf7`, unchanged). No music, SFX or on-screen text. Same method as stage s01_1: the copy `no_way_but_up/engine/stranded_export_template.html` is patched in memory; `episode_config.json` is not touched.

## Files (all new)
| file | what |
|---|---|
| `build_s34_stage1.py` | Same anchors as `build_s01_stage1.py`; differs in SHOTS (placeholder black 0–40, 12 shots, black 77.6–end), LOOKS (Cold Blue, one row per cut), `BUILT_SCENES = 4`. Refuses to overwrite. |
| `src/s03_s04.js` | Scene code: cached meeting-room background, table, door, staging, expressions, mouths, camera per shot. |
| `nwbu_ep01_s34_stage1.html` | Stage page (6.3 MB, narration embedded for the mouth envelope only). |
| `qa/render_s34.js` | `frames` / `bench` / `video` / `zoom` (copy of `render_s01.js`; default range 40–77.6). |
| `qa/qa_s34_mouth.js` + `qa/qa_s34_stage1_report.json` | Mouth-vs-cue numbers, every frame 40.0–77.6. |
| `qa/joint_sheets_s34.py` | 3x joint crops. |
| `qa/s34_stage1_bench_S03_rs1.json`, `..._S04_rs1.json` | ms per frame at 720x1280. |
| `frames/s34_stage1/*.png` | Stills (720x1280). |
| `frames/s34_stage1_joints/` | 3x joint sheets: Natee 41.40, 45.60, 52.00, 72.30; Phakin 44.00, 49.00, 75.30, 75.55, 75.95. |
| `preview/nwbu_ep01_s34_stage1_silent.mp4` | 37.6 s, 1080x1920, 30 fps, no sound (time 0 = 40.0 s of the episode). |
| `preview/nwbu_ep01_s34_stage1_voice.mp4` | Same picture + 40.0–77.6 s of the existing `nwbu_ep01_narration_v1.mp3` (ffmpeg mux only). |

Untouched: AudioContext clock, captions drawing, export, `renderShots`/dissolve, grade code. Characters are the locked NATEE6B (v6b) and PAKIN (v2), drawn as-is.

## Shots (as approved)
S03: 1 40.00–42.97 · 2 42.97–45.40 · 3 45.40–47.74 · 4 47.74–50.21 · 5 50.21–56.00. S04: 1 56.00–58.65 · 2 58.65–61.12 · 3 61.12–64.07 · 4 64.07–69.21 · 5 69.21–72.01 · 6 72.01–75.00 · 7 75.00–77.60. Exact cue ids per shot are in the SHOTS names of the stage page.

## Numbers
- **Mouths** (qa_s34_mouth.js, 1128 frames): mouth open outside the speaker's own cue = **0 frames** for Natee and **0** for Phakin. Mouth keys used inside cues: ah 352, oh 172, ou 117 frame-counts; `ee` is never used.
- **ms/frame at 720x1280 (rs 1), once per scene** (renderAt + 1 px getImageData, headless Chromium on the cloud CPU, includes the colour grade):
  - S03 (480 frames): avg 35.0, p95 48.3, max 81.5, 193/480 over 33 ms.
  - S04 (648 frames): avg 33.1, p95 47.9, max 89.6, 161/648 over 33 ms.
  - Per-shot averages are in the two JSON files. Over-budget from the grade is accepted by the user.
- Preview video durations: both mp4 = 37.600 s.

## Staging choices (not in the approved shot text)
- Phakin sits at the left end of the table facing right, Natee at the right end facing left (3/4 only; no pure side view). Table length 328 px of 720; the table is a plain meeting table drawn with a visible top band and a front panel that hides knees and feet.
- Door in the back wall, far left (x 6–112). Natee comes out of it and walks behind the table to his chair; he is cut by the door frame while stepping out. He turns and sits at 42.6–44.3 (off screen in shot 2). Phakin leaves by the same door; he is cut by the door frame as he goes in, the leaf closes 76.45–77.00.
- New set pieces not in earlier scenes: meeting table, door, wall clock (no numerals), blank whiteboard, window with blinds, and a blue closed folder (a plain prop, no text). Chairs are the existing v6b chair prop; the document is the existing sheet shape (blank lines, no text).
- Folder: lies in front of Phakin, he slides it across at 48.20–49.55 (near hand pushes, SFX-06 point), Natee takes it at 49.85–50.45 and holds it as the document through N7–N10, lowers it to the table and lets go at **72.15** (SFX-08 point), where it stays as a flat sheet.
- Faces (module expressions only): Natee doubt → hesitate → doubt → shock (N7) → heldAnger (N8) → betrayed (N9) → teary (N10) → sadStill; Phakin neutral → coldStare (P7) → tiredPolite (P8) → coldStare (P9) → sadStill (P10). Phakin looks away during P8 and lowers his eyes during P10. Look target of Natee goes to Phakin within the line gaps.
- Phakin's chair slides back 22 px as he rises (75.00–75.65), he turns through 3/4 (dir passes 0, fw flips there) and walks out left.
- `BUILT_SCENES = 4` only so the engine's scene list marks scenes 1–4 as built; S01 and S02 are plain black placeholders in this page (0–40 s).

## Stills checked
Frames: 41, 42, 44, 46, 48.8, 48.9, 49.4, 50, 50.6, 52, 54, 57, 60, 66, 70, 72, 72.3, 75.3, 75.8, 76.2, 77.2 in `frames/s34_stage1/`.
- Seated-at-table and rise/walk-out poses were zoomed at the joints: Natee 52.00 (holding the document), Phakin 44.00 (hand on the folder), Phakin 75.55 and 75.95 (rise, turn, walk). Shoulder, elbow, wrist, hip, knee and ankle show no seam lines at 3x in those sheets.
- Not inspectable: hips, knees and ankles of both seated characters are behind the table panel in every table shot. The sheets for Natee 41.40 (walk in), 45.60 (sit settle), 72.30 (document down) and Phakin 49.00 (slide) were generated but not examined by me.
- In the 72.00 frame the dissolve is mid-way (cut at 72.01), as intended.

## Not done
No music/SFX (SFX-05…10 points are in the shot names only), no on-screen text, S01/S02 not in this page, no end card. Natee's walk-in speed and foot contact on the floor, the hand reach on the folder, and the look of the door/clip entrances are not judged here; they are for the user's preview.
