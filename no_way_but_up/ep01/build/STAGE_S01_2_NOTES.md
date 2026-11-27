# NWBU EP.01 — stage s01_2: S01 scene-level fixes, round 2 (0.00–22.00 s)

Round 2 request (2026-11-27). Only scene code changed. `characters/`, `engine/` and `template/` were not touched, and no stage 1 file was overwritten. The one exception is `STAGE_S01_1_NOTES.md`, which got an appended section with the user's decisions, as the user asked.

## Files (all new)
| file | what |
|---|---|
| `src/s01_2.js` | A copy of `src/s01.js` with the round 2 changes listed below. |
| `build_s01_stage2.py` | Reads `nwbu_ep01_s01_stage1.html`, swaps the inlined `src/s01.js` for `src/s01_2.js` and changes the `<title>`. Both are exact matches, applied once. It writes the new page and refuses to overwrite. |
| `nwbu_ep01_s01_stage2.html` | Stage page. Apart from the scene code and the title it is byte-identical to s01_1 (checked by diff). |
| `qa/render_s01_2.js` | A copy of `render_s01.js` that defaults to the stage 2 page. Env `PAGE` picks another page, `PFX` sets the still filename prefix and `Q` adds a query. |
| `qa/qa_s01_2_mouth.js` + `qa/qa_s01_stage2_report.json` | Mouth vs cue, captions, cuts and push-in numbers for stage 2. |
| `qa/s01_stage2_bench_rs1.5.json`, `qa/s01_stage2_bench_rs1.json` | ms per frame. |
| `qa/sh_dump_s01_2.js` | Prints the solved camera table. |
| `qa/pixel_diff_s01_2.py` + `qa/s01_stage2_pixel_diff_vs_stage1.json` | Pixel diff against stage 1. |
| `frames/s01_stage2/` | 12 stills at 1080x1920: the stage 1 times plus 20.00. |
| `frames/s01_stage2_docopt/` | Document options A and B at 9.15 and 20.00. |
| `frames/s01_stage2_keyboard/` | Typing alternatives at 1.87 and 3.95, plus the joint positions at 3.95. |
| `frames/s01_stage2_sheets/` | Shots 3/4/5 before and after, the 3x keyboard zoom, and the document options sheet. |
| `preview/nwbu_ep01_s01_stage2_silent.mp4` | 22.0 s, 1080x1920, 30 fps, 660 frames, no sound. |
| `preview/nwbu_ep01_s01_stage2_voice.mp4` | The same picture plus 0–22 s of `nwbu_ep01_narration_v1.mp3`, muxed with ffmpeg only (no new mixing code). |

Test-only query flags, all off by default:
- `?kb=dx,hnx,hny,hfx|lap,hfy,hand[,mid]` tries other typing setups.
- `?docopt=A|B` picks a document option.
- `?cam=s01_1` restores the stage 1 framing; it is used only for the pixel diff.

## 1) Natee typing: hands on the keyboard
The module's `typing` pose puts the wrists about 15 units under the shoulder, so the forearms point up and the hands sit above the keys. I did not edit the module. In the scene code I moved the laptop prop and the hand targets (13 setups tried):
- **Default (D1):**
  - The laptop is 38 units further forward, toward Phakin.
  - The near wrist targets [70, -150], so the forearm is level and the near hand rests on the right end of the keyboard deck.
  - The far hand rests on the lap. That makes it one-hand typing.
- **Problem: the far hand cannot reach the keys cleanly.** With the far hand on the keyboard, the module bends the far elbow down through the desk, and the sleeve shows under the desk top. With the laptop drawn as a `mid` prop, the far fingers poke out at the left of the screen. The 2-hand alternative (`?kb=38,70,-150,135,-150,type,mid`) is in `frames/s01_stage2_keyboard/kb2hand_*` and in the third row of the 3x sheet.
- **Seen at 3x on D1 (3.95):** the near hand's fingertips overlap the lower right corner of the screen frame / hinge. The palm sits on the front edge of the deck, not flat over the key rows.

## 2) Phakin's document in shots 3–5: two options, not chosen
The default is still the stage 1 behaviour: the document is low in the far hand. It stays that way until the user chooses.
- **(A) `?docopt=A`, at chest level:** from the off-screen swap at 5.0, the far hand holds the document flat against the chest and moves with the torso.
- **(B) `?docopt=B`, on Natee's desk:**
  - From the cut into shot 3 (7.03) the document lies on Natee's desk, between the laptop and Natee, and the far hand is empty.
  - Shot 2 is the same as stage 1, so there is a continuity jump across the cut into shot 3.
  - The desk is seen nearly edge-on, so the document shows only as a thin white strip with a red line.

Stills: `frames/s01_stage2_docopt/optA_09.15.png`, `optA_20.00.png`, `optB_09.15.png`, `optB_20.00.png`, and `frames/s01_stage2_sheets/docopt_A_9.15_A_20.00_B_9.15_B_20.00.png`.

## 3) Reframing (push-in kept at 6.5 % per shot)
| shot | stage 1 | stage 2 | zStart → zEnd | push |
|---|---|---|---|---|
| 4 | cx 455, z 2.05 | cx 430, z 2.05 | 2.050 → 2.183 | 6.5 % |
| 5 | cx 330, z 1.38 | cx 315, z 1.25 | 1.250 → 1.331 | 6.5 % |

Shots 1–3 are unchanged (1.080 → 1.150, 1.950 → 2.075 and 1.550 → 1.650, each 6.5 %). The speaker's head stays at y 0.43.
- **Shot 4:** the mug's left side is about 26 px inside the left edge at the end of the push (1080 wide) and about 57 px at the start. Stage 1 cut the mug.
- **Shot 5:** Phakin's near elbow joint is about 91 px from the left edge at the end of the push (1080 wide); the sleeve outline sits a little closer to the edge than the joint. Natee's near elbow joint is about 78 px from the right edge.

## 4) Pixel diff against stage 1
220 frames (every 3rd), 720x1280, captions on. The stage 2 page was rendered with `?cam=s01_1`, so that only scene changes remain. A pixel counts as changed when any channel differs by more than 6.

The intended region is Natee's desk top, laptop, arms and lap, mapped through each shot's camera and grown by 4 px:
- Natee's local x -178..+70 and y -250..-50
- world x 268.6..591 and y 675..935

Result: **0 changed pixels outside that region in all 5 shots.** Inside it, every frame changes because the laptop moved. Shot 2 at 4.5 s also changes, because the turn from typing starts from the new hand positions.

The reframe of shots 4–5 changes the whole frame on purpose, so it is not part of this diff.

The renders are deterministic: rendering the same t twice gives identical files.

## 5) Numbers
- **ms per frame** (renderAt + 1 px readback, 660 frames, headless Chromium, cloud container):

  | run | avg | p95 | max (ms) | over 33 ms |
  |---|---|---|---|---|
  | rs 1.5 (1080x1920) | 70.6 | 92.3 | 145.8 | 660/660 |
  | rs 1.0 (720x1280) | 34.8 | 45.5 | 71.6 | 406/660 |

  Stage 1 was 72.4 and 33.7 ms (rs 1.5 and rs 1.0). The scene code did not get heavier; the differences are within run-to-run noise on this machine. The export goes through renderAt, as the user accepted.
- **Mouth open outside the speaker's own cue:** 0 frames for Natee and 0 for Phakin.
- **Caption start offsets:** 0.2–0.9 frame.
- **Mug contact:** solve error 0 px, contact at 9.15.

## Problems found (reported, not fixed)
1. **Mug and laptop overlap (new, caused by the laptop move).** From 9.35 the mug stands on the desk at the same place as in stage 1. The laptop is now 38 units further forward, so in shot 4 the mug's handle overlaps the left corner of the laptop. The mug is drawn in front. Possible fixes, waiting for the user:
   - move the laptop less, which puts the hands less on the keys
   - move the mug's contact point and solve the IK again, which changes the stage 1 contact framing
2. **Natee's far hand cannot type** within the module (see 1 above). D1 is one-hand typing.
3. **D1 fingertips** overlap the screen frame / hinge corner at 3x.
4. **Option B continuity:** the document jumps from Phakin's hand (shot 2) to the desk (shot 3) across the cut, and it is only a thin strip on the desk.
5. **Option A:** at 9.15, while Phakin leans, the document is against his chest above the near forearm that holds the mug.
6. The 33 ms budget is still not met at 1080x1920. This is unchanged and accepted for export through renderAt.

## Not done
- The choice between document options A and B (waiting for the user).
- The mug/laptop overlap (waiting for the user).
- Music, SFX, end card, and S02–S09.
