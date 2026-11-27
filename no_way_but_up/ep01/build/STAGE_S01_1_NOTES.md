# NWBU EP.01 — stage s01_1: test scene S01 "THE GOOD OLD DAYS" (0.00–22.00 s)

Shot plan: approved by the user on 2026-11-27, with shots 1 and 2 kept apart so the shot numbers match the SFX list. There is no minimum shot length; the only rule is a 5–8 % push-in per shot. fps 30 is approved and recorded in `s01_stage1_config.json`, because `episode_config.json` must not be edited. The temporary subtitle colours are approved for use: Natee #6EC1FF, Phakin #FF8A7A.

## Files (all new)
| file | what |
|---|---|
| `build_s01_stage1.py` | Reads the copy `no_way_but_up/engine/stranded_export_template.html` and patches it in memory. Each anchor must match exactly once. It writes a new page and refuses to overwrite. The anchor list with line numbers is in its docstring. |
| `src/s01.js` | S01 scene code: cached office background, staging of Natee and Phakin, mouth mapping, and the camera per shot. |
| `nwbu_ep01_s01_stage1.html` | Stage page (6.3 MB, including the narration as base64; the narration only drives the mouths). |
| `s01_stage1_config.json` | fps 30, 1080x1920, shots, temporary colours. |
| `qa/render_s01.js` | renderAt(t) frame by frame in headless Chromium: `frames`, `bench`, `video` (JPEG q.95 piped into ffmpeg x264 crf 22) and `zoom` (joint positions). |
| `qa/joint_sheets_s01.py` | 3x joint crop sheets. |
| `qa/qa_s01_mouth.js` + `qa/qa_s01_stage1_report.json` | Numbers for mouths vs cues, captions, cuts, push-in and the mug contact. |
| `qa/s01_stage1_bench_*.json` | ms per frame. |
| `frames/s01_stage1/*.png` | 11 stills at 1080x1920. |
| `frames/s01_stage1_joints/` | 3x joint sheets plus full frames. |
| `preview/nwbu_ep01_s01_stage1_silent.mp4` | 22.0 s, 1080x1920, 30 fps, no sound. |
| `preview/nwbu_ep01_s01_stage1_voice.mp4` | The same picture plus 0–22 s of the existing `nwbu_ep01_narration_v1.mp3`. This is an ffmpeg mux only; no new mixing code was written. |

## Engine parts not touched
The following are untouched: the AudioContext clock, caption drawing, export (MediaRecorder), renderShots and the dissolve (cutHalf7), and the grade code. Only data and anchors were changed:
- SHOTS, LOOKS (Warm Gold), TOTAL 185.2, SCENE_NAMES, SPK_COL, BUILT_SCENES=1, CAPTIONS_EMB, AUDIO_B64 + MD5, and the title/loading text in the UI.
- `drawTitle()` returns at once, because the EP.9 cover title is Stranded text.

## Lip sync
The engine's `mouthAt(t, speaker)` is used unchanged. It is the envelope of the embedded narration, gated to the speaker's own cue. Its value maps to the speech mouths of the locked modules: below 0.10 the mouth stays closed (expression mouth), below 0.32 it is `ou`, below 0.60 it is `oh`, and above that it is `ah`. The `ee` mouth has teeth, so it is not used.

Measured over 660 frames: the mouth is open outside the speaker's own cue in 0 frames for Natee and 0 for Phakin.

## Staging choices (not in the approved shot text)
- **Positions:** Natee sits at his desk facing left. Phakin stands at the left end of that desk facing right. Phakin's desk (the second desk) stands further back on the left.
- **Shot 1:**
  - Phakin raises the document "CLIENT APPROVED" in his near hand (text from the user's brief).
  - He holds the coffee mug low in his far hand.
  - Natee types. His eyes go to Phakin at 0.40–0.56, within 0.2 s of P1 at 0.36, while his hands keep typing.
- **Shot 2:**
  - Natee keeps typing until 4.25.
  - Between 4.15 and 4.60 he turns from the typing pose to `sitChair`.
  - Off screen in shot 2 (t = 5.0), Phakin swaps hands: the mug goes to the near hand and the document to the far hand.
- **Shot 3:**
  - Phakin leans forward (lean up to 0.5) to reach the desk.
  - The mug touches the desk at 9.15, which is the SFX-02 hit point. It is released at 9.35 and stays on the desk.
  - The mug position was solved with IK so the base lands on the desk with 0 px error.
- **Shot 4:** Natee is in `sitChair` with a small shoulder bounce at 12.1–13.3 for "[laughs softly]".
- **Shot 5:** Two-shot, held in silence until 22.00.
- **Typing SFX (SFX-01):** Natee is visibly typing from 0.00 to 4.25. Only 3.74–4.25 of that falls inside shot 2.

## Problems found (reported, not fixed)
1. **The 33 ms budget is exceeded at 1080x1920.** The scene alone fits; the engine's grade does not. Figures are renderAt + a 1 px readback, over 660 frames, headless Chromium on a 4-CPU cloud container:

   | run | avg | p95 | max (ms) | frames over 33 ms |
   |---|---|---|---|---|
   | rs 1.5 (1080x1920) | 72.4 | 95.1 | 131.8 | 660/660 |
   | rs 1.5 with `?grade=0` | 31.3 | 49.4 | 83.6 | 219/660 |
   | rs 1.0 (720x1280) | 33.7 | 49.6 | 73.5 | 312/660 |

   Sampled split at rs 1.5: grade ≈ 47 ms, scene ≈ 26 ms (Natee ≈ 11, Phakin ≈ 11, cached background ≈ 4), captions 0.3 ms. The frame-by-frame export is not affected (renderAt is not real time), but the project budget is not met.
2. **Far shoulder of both characters (3x, far side):** the outline of the upper arm shows where it meets the torso.
   - Natee at 3.95 (typing): the far arm comes in front of the body. DESIGN_NOTES already warns about this ("the shoulder/hip patch covers the near side only").
   - Phakin at 1.50, 9.15 and 20.00.
3. **Natee near shoulder at 3.95:** there is a small step in the sleeve shading.
4. **Phakin fist:** there is a small dark notch on the fist (near wrist at 9.15, far wrist at 1.50). It is similar to the "dark wedge on the near fist in sipCup" already noted in DESIGN_NOTES.
5. **Phakin's far hand (shots 3–5):** it shows in front of the near thigh at crotch height, with the document.
6. **Poses outside the locked lists:** `typing` is not in the approved pose lists of v6b/v2. It is used as the module defines it, together with the module's desk/laptop props. The hands sit just above the right end of the keyboard.
7. **Shot 5 framing:** at 20.00, Phakin's near elbow touches the left frame edge.
8. **Shot 4 framing:** the mug is cut by the left frame edge.
9. **Fade at the end:** at 21.85–22.15 the end of S01 dissolves into the black placeholder of scene 2, which is not built. The last frame (21.95) is therefore darker.
10. **Turning:** 3/4 is enough for every S01 shot, so no full profile is needed. Both characters face each other.

## Not done
- Music and SFX mixing (SFX-01, SFX-02) and the end card. S02–S09 are not built.
- Lowering the grade cost, which is pipeline code.

## User decisions (added in round 2, 2026-11-27)
- **Joint marks, problems 2–4 above** (the far upper-arm edge over the torso, the step in Natee's near shoulder sleeve shading, the small dark notch on Phakin's fist): ผู้ใช้ยอมรับเมื่อ 27 พ.ย. 2026 ตรวจซ้ำถ้าเห็นชัดบนมือถือ
- **ms, problem 1 above:** the user accepts export with renderAt (frame by frame, not real time); the grade is not touched. The live preview at 720x1280 averages 33.7 ms.
