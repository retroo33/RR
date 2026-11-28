# NWBU EP.01 — stage s25_1: S02 "A NEW LEVEL" (22.00–40.00 s, Warm Gold) + S05 "WALKING AWAY" (77.60–96.60 s, Muted Grey)

Shot plan and staging questions 1–8 approved by the user on 2026-11-27 (all "as recommended"). There was no detailed shot list in the repo; the shots are drafted from the silences of `cue_table_nwbu_ep01_v1.md` plus the SFX points of the storyboard (SFX-03/04, SFX-11/12/13). Cuts sit in the middle of silences, push-in 6.5 % per shot, 0.3 s dissolve (engine `cutHalf7`, unchanged). No music, SFX or on-screen text. Same method as s34_1 / s68_1: the copy `no_way_but_up/engine/stranded_export_template.html` is patched in memory; `episode_config.json` is not touched.

## Files (all new)
| file | what |
|---|---|
| `build_s25_stage1.py` | Same anchors as `build_s68_stage1.py`; differs in SHOTS (black 0–22, S02 5 shots, black 40–77.6, S05 6 shots, black 96.6–end), LOOKS (Warm Gold for S02, Muted Grey for S05, switch on the black gap 40–77.6), module list (Natee, Natee props, Phakin). `BUILT_SCENES` left at the engine value. Refuses to overwrite. |
| `src/s02_s05.js` | Scene code: the S01 office background (copied from `src/s01.js`, two light modes `gold` / `grey`, cached per mode), Phakin's desk as live module props, email screen, box/tape/mug/document staging, expressions, mouths, camera per shot. |
| `nwbu_ep01_s25_stage1.html` | Stage page (6.3 MB, narration embedded for the mouth envelope only). |
| `qa/render_s25.js` | `frames` / `bench` / `video` / `zoom` (copy of `render_s68.js`; pass t0 t1). |
| `qa/qa_s25_mouth.js` + `qa/qa_s25_stage1_report.json` | Mouth-vs-cue numbers, every frame of S02 and S05. |
| `qa/joint_sheets_s25.py` | 3x joint crops (Natee and Phakin). |
| `qa/s25_stage1_bench_S02_rs1.json`, `..._S05_rs1.json` | ms per frame at 720x1280. |
| `frames/s25_stage1/*.png` | Stills (720x1280, no captions). |
| `frames/s25_stage1_joints/` | 3x joint sheets: Natee 82.00 (tape), 85.50 (mug), 93.00 (lift), 95.00 (walk with box); Phakin 28.00 (typing), 34.80 (lid), 36.00 (rise), 36.60 (turn), 37.50 (walk out). |
| `preview/nwbu_ep01_s25_stage1_S02_silent.mp4`, `..._S05_silent.mp4` | 18.000 s / 19.000 s, 1080x1920, 30 fps, no sound (time 0 = 22.0 / 77.6 s of the episode). |
| `preview/nwbu_ep01_s25_stage1_S02_voice.mp4`, `..._S05_voice.mp4` | Same picture + the matching range of the existing `nwbu_ep01_narration_v1.mp3` (ffmpeg mux only). |

Untouched: AudioContext clock, captions drawing, export, `renderShots`/dissolve, grade code. Characters are the locked NATEE6B (v6b), PAKIN (v2) and NATEE_PROPS6B, drawn as-is.

## Shots (as approved)
S02: 1 22.00–26.11 · 2 26.11–29.87 · 3 29.87–33.60 · 4 33.60–35.40 · 5 35.40–40.00.
S05: 1 77.60–81.20 · 2 81.20–84.60 · 3 84.60–87.60 · 4 87.60–92.20 · 5 92.20–94.20 · 6 94.20–96.60.
SFX points are in the SHOTS names of the stage page: SFX-03 mail 22.10, SFX-04 lid closed 34.97, SFX-11 tape tear 82.20, SFX-12 mug in 86.10 / document in 87.55, SFX-13 footsteps 94.25–96.45.

## Numbers
- **Mouths** (qa_s25_mouth.js, 1110 frames): mouth open outside the speaker's own cue = **0 frames** for Natee and **0** for Phakin. Keys used inside cues: Natee ah 184, oh 41, ou 29; Phakin ah 24, oh 41, ou 32; `ee` is never used.
- **ms/frame at 720x1280 (rs 1), once per scene** (renderAt + 1 px getImageData, headless Chromium, cloud CPU, includes the grade):
  - S02 (540 frames): avg 25.6, p95 36.4, max 64.2, 41/540 over 33 ms.
  - S05 (570 frames): avg 27.7, p95 37.2, max 73.0, 71/570 over 33 ms.
  - Per-shot figures are in the two JSON files (the max is the first frame of the scene, when the background cache is built).
- Preview durations: S02 18.000 s, S05 19.000 s (silent and voice).
- Walk speeds (S05, world px/s): walk in 175 (x −70 → 410 in 2.75 s), walk out with the box 214 (x 410 → −60 in 2.2 s). For comparison S06 walk to the middle was 153.
- Reach (rig wrist vs. target, local units): tape 0.7, mug grip 0, mug over box 0, mug in 1.0, document grip 2.0, document in 1.1, lift far hand 2.3, lift near hand 14.5 (target [37.7, −150], rig [30.4, −162.6]), carry 0.

## Staging choices (not in the approved shot text)
- **Office** = the S01 office (wall, window, shelf, plant, floor, Natee's desk shadow). `grey` mode: window sky grey, no sun disc, the whole set dimmed with a cool overlay; the grade does the rest. Phakin's old background desk is not baked in; it is drawn live from module props (chair, desk, laptop) at his scale (x 30, floor line 952, scale 1.04, props x1.09) so the lid can close. His desk faces right, Natee's faces left.
- **S02**: Natee seated as at the end of S01. Email list = blank bars on the module laptop screen, one new row (blue dot) slides in at 22.10. Phakin types (near hand, S01 set-up), looks at Natee within 0.2 s of N3 (22.6) and of N4 (29.95), looks at the screen for P4 and P5; P5 hand goes to the lid, lid closes 34.72–34.97; he rises 35.65, turns (dir passes 0, fw flips), walks out left 36.7–38.55. Natee follows him with his eyes, then back to the screen at 38.9.
- **S05**: no Phakin; his desk is empty (chair pushed in, laptop closed). Natee walks in from the left (fw 1), turns to face left at 80.45–81.05, stands at x 410. The chair is pulled out to x 335 with the **box on its seat**; the mug (x 322) and the document (x 368, lying flat) are on the desk plank. **Natee's laptop is not drawn in S05** (the plank is too short for box + mug + document + laptop inside his reach; nobody carries it). Items used: mug and document only (no binder).
- **Reaching hand in S05 = the far hand.** With the near hand the arm crossed the torso in the 3/4 view. `?reach=N` on the stage page switches back (test only).
- Tape: a strip is pulled from the box top toward the body 81.55–82.20 and tears at 82.20; a short piece stays on the box top.
- Faces (module expressions only): Natee S02 neutral → hopeful (neutral/happy mix .55) → neutral → tiredPolite (N4) → doubt (P5) → sadStill → neutral; Phakin neutral → coldStare during P5 → neutral. S05 Natee sadStill → exhausted (87.7, N11) → sadStill (92.0). N11 has a slow lean + head drop at its start.

## Stills and zooms checked (what I saw, no fixes made after the first render)
Stills: `frames/s25_stage1/` at 22.3, 24.0, 26.8, 28.5, 31.0, 34.4, 34.9, 36.5, 37.5, 39.0 and 78.5, 80.2, 81.9, 82.4, 85.0, 85.5, 86.0, 86.8, 87.45, 90.0, 92.4, 93.0, 93.6, 95.0, 95.6. The face in S05 shot 4 (90.0) is fully inside the frame.
Joint sheets (3x): no seam lines seen at shoulder, elbow, wrist, hip, knee or ankle in Natee 85.50, 93.00, 95.00 and Phakin 28.00, 34.80, 36.00, 36.60. In Phakin 36.00 and 36.60 the near/far crops on the left are black because that part of the body is outside the frame (he leaves through the left edge). Not opened: Natee 82.00 and Phakin 37.50 (same poses as the opened ones, sheets are in the folder).

Findings (reported, not fixed):
1. **Wrist floor**: in the standing pose the rig does not take a wrist lower than about −150 local units. A box on the chair seat (−74) cannot be reached at its base. So the box is scaled **1.1** (rim at −127) and the mug / document stop above the rim and are cut by a clip line 14 units above it (they vanish "into" the box, they do not visibly go below the rim). **The S05 box is 10 % bigger than the S06 box (scale 1.0).**
2. **Box lift (92.2–93.7)**: hands go to the rim, not under the box; the box rises from the seat to carry height while the hands move up. Near hand misses its target by 14.5 units at 92.55.
3. **Phakin lid**: his wrist stops 11–15 units short of the lid top and lid end (want [70.1, −186.6] / [74, −156], rig [58.7, −184.8] / [59.4, −157.6]); the lid closes on its own, as in the accepted opening case.
4. **Phakin typing (28.00)**: the near hand lies over the lower part of the laptop screen (in front of the screen base), not on a visible keyboard deck.
5. **Walk speed** out (214 px/s) is above the S06 walk (153); for the user's preview.
6. **Laptop absent from Natee's desk in S05** (see staging choices).

## Not done
No music/SFX, no on-screen text, S01/S03/S04/S06–S09 are black in this page, no end card. Walk speed, foot contact, the lid motion and the look of the box handling are not judged here; they are for the user's preview.
