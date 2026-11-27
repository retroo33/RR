# NWBU EP.01 — stage s01_3: S01 round 3 (0.00–22.00 s)

Round 3 follows the user's decisions of 2026-11-27 (the "route A" message replaced the earlier pick of option 3, which the user accepted as impossible: the document is 63 px wide and overlaps the mug). Only scene code changed. `characters/`, `engine/` and `template/` were not touched, and no earlier stage file was overwritten.

## Decisions recorded
- **Typing, S01:** Natee types with one hand (near hand on the right end of the keyboard, far hand on the lap). Accepted for S01, no module change. **S08 uses the `typing` pose again: review this one-hand typing then.**
- **Phakin's document (the user's final choice):** held in shot 1 as before. At the off-screen swap (t = 5.0, in shot 2) it is put down off screen. From then on the far hand hangs, with no document in shots 3–5.
  - Option (A) chest and option (B) on Natee's desk were not chosen. Their stills are kept in `frames/s01_stage2_docopt/` (`optA_*`, `optB_*`) and in `frames/s01_stage2_sheets/docopt_A_9.15_A_20.00_B_9.15_B_20.00.png`. The tests are still in the code (`?docopt=A|B|low`).
- **Mug:** the desk top is drawn 24 units longer on the left (scene code, not the module); the mug base lands at world x 262 (was 290), still at 9.15 (SFX-02), IK error 0.0005 px. Shot 4 is pulled back to z 1.93, cx 400 (as calculated).

## Files (all new)
| file | what |
|---|---|
| `src/s01_3.js` | A copy of `src/s01_2.js` with the round 3 changes. |
| `build_s01_stage3.py` | A patch chain on the stage s01_2 page: swaps `src/s01_2.js` for `src/s01_3.js` and the `<title>`. It writes `nwbu_ep01_s01_stage3.html` and refuses to overwrite. |
| `qa/pixel_diff_s01_3.py` + `qa/s01_stage3_pixel_diff_vs_stage2.json` | Pixel diff against s01_2. |
| `qa/qa_s01_3_mouth.js` + `qa/qa_s01_stage3_report.json` | Mouth vs cue, captions, push-in. |
| `qa/s01_stage3_bench_rs1.5.json`, `_rs1.json` | ms per frame. |
| `frames/s01_stage3/` | 14 stills at 1080x1920. |
| `frames/s01_stage3_sheets/` | Before/after sheet and the desk-end vs Phakin crops. |
| `preview/nwbu_ep01_s01_stage3_silent.mp4`, `_voice.mp4` | 22.0 s, 1080x1920, 30 fps, 660 frames. The voice version is an ffmpeg mux of 0–22 s of the existing narration, with no new mixing code. |

Test-only flags, all off by default: `?cup=s01_2|ext|dx20` (default `ext`), `?docopt=none|low|A|B` (default `none`), `?docA=x,y`, `?kb=…`, and `?cam=s01_1` (stage 1 framing, used for the pixel diff).

## Problems found (reported, not fixed)
1. **The longer desk end overlaps Phakin in shots 1 and 5.** Measured by stubbing Phakin's draw call and intersecting his pixels with the extension area (world x 236..270, y 812..832; the desk end was at x 268.6 in s01_2):

   | shot | time | Phakin pixels in the extension area | Phakin's right-most x in the desk-top rows | overlap with the desk end (x 236) |
   |---|---|---|---|---|
   | 1 | 0.5–3.5 | 222–352 of 874–960 px | 272–273 | about 37 px (world) |
   | 2 | 4.2 | 42 of 160 px | 273 | about 37 px (Phakin is almost off screen) |
   | 2 | 4.8, 6.5 | 0 | – | none |
   | 5 | 17.5–21.8 | 257–339 of 1118–1316 px | 255 | about 19 px (world) |

   - Phakin is drawn after the desk, so he is in front of the desk end.
   - In shot 1 the overlap is the document and his near hand. In shot 5 it is his hanging far hand, which sits next to the mug.
   - Crops: `frames/s01_stage3_sheets/deskend_vs_phakin_shot1_2.50_s01_2_s01_3_shot5_19.50_s01_2_s01_3.png`.
2. **Shot 4, left edge (Phakin visible), px of the 720x1280 frame:**
   - His head: 748 px at 12.0 s, at most 6 px wide at the edge; 37 px at 14.0 s; 0 px from 14.4 s.
   - His body (jacket and far arm): visible up to x 86 at 12.0 s, shrinking to 69 at 16.6 s.
   - Far wrist at x 31 → 10 (12.0 → 16.7 s); far elbow at x 0 → -23.
   - The document is no longer in shot 4.
3. **Far hand, shots 3–5 (the hanging pose, `hFr` [3, 98]):** the wrist is 20–46 px (720 wide) below the hip joint in shot 3, 19–23 px in shot 4 and 13–15 px in shot 5. It is 47 px (shot 5) in front of the hip joint, not at the crotch.
   - At 9.15 (lean), the far hand reaches x 410, on the desk edge near the mug. This is a result of the relative target while Phakin leans.
4. The 33 ms budget is unchanged (see below); export through renderAt was accepted.

## Pixel diff against s01_2
220 frames (every 3rd), both pages rendered with `?cam=s01_1` so the cameras match, 720x1280. A pixel counts as changed when any channel differs by more than 6.

Intended regions (world px, through each shot camera, plus 4 px):
- the desk top, redrawn 24 units longer (x 236..468, y 810..834), plus the old and new mug positions
- Phakin's area in shots 3–5

**Result: 0 changed pixels outside those regions in all 5 shots.**

The redrawn desk top covers the whole top edge, not only the new end, which is why the region is that wide. A first pass with a narrower mask found anti-aliasing differences along the top edge (up to 47 levels, about 150 px per frame), and the mask was then widened. Shots 1–2 changed only inside the desk region. The renders are deterministic.

## Numbers
- **ms per frame** (renderAt + 1 px readback, 660 frames, headless Chromium, cloud container):
  - rs 1.5 (1080x1920): avg 72.9, p95 95.6, max 136.2; 660/660 over 33 ms.
  - rs 1.0 (720x1280): avg 35.2, p95 49.3, max 73.5; 341/660 over 33 ms.
  - For comparison, s01_2 was 70.6 and 34.8 ms. The difference is run-to-run noise on this machine.
- **Mouth open outside the speaker's own cue:** 0 frames for Natee and 0 for Phakin.
- **Push-in:** 6.5 % on every shot. Shot 4: zStart 1.930 → zEnd 2.055; it was 2.050 → 2.183 in s01_2. Shot 5 is unchanged: 1.250 → 1.331.
- **Shot 4, right edge:** Natee's right-most outline pixel is 36–37 px from the right edge at the start of the shot (720 wide), 22 px at 15.0 s and 16 px at the end of the push (16.67 s). The values come from 30 frames, every 5th, 12.0 → 16.67.
- **Mug in shot 4:** its left side is at screen x 61 → 42 px (720 wide).

## Not done
- The overlap between the longer desk end and Phakin in shots 1 and 5 (waiting for the user).
- Music and SFX, end card, S02–S09.

## User decision (2026-11-27, 10:05 Bangkok): S01 passed
The user passed S01 and asks for no further changes. This includes the longer desk end overlapping Phakin in shots 1 and 5 (problem 1 above), which is accepted as it is. S01 is closed at stage s01_3; the S08 review of the one-hand typing still stands.
