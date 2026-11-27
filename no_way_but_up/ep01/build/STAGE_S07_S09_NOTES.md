# NWBU EP.01 — stage s79_1: S07 "A STRANGER'S KINDNESS" (120.60–142.60 s, Soft Warm) + S09 "NO WAY BUT UP" (164.60–185.20 s, Soft Warm)

Shot plan approved by the user on 2026-11-27 (questions 1–8 all answered "ก", item 9 acknowledged). **SFX-19 (shop bell) and SFX-20 (wallet on the counter) are removed from S07** (user decision: Natee is already seated in the first frame). Cuts sit in the middle of silences (checked against `cue_table_nwbu_ep01_v1.md`), push-in 6.5 % per shot, 0.3 s dissolve (engine `cutHalf7`, unchanged). No music, SFX or on-screen text. Same method as stage s68_1: the copy `no_way_but_up/engine/stranded_export_template.html` is patched in memory; `episode_config.json` is not touched.

## Files (all new)
| file | what |
|---|---|
| `build_s79_stage1.py` | Same anchors as `build_s68_stage1.py`; differs in SHOTS (black 0–120.6, S07 7 shots, black 142.6–164.6, S09 8 shots to 185.2), LOOKS (Soft Warm only), module list (Natee v6b + props, Meena v2 + props). In memory it also adds one line to the text of `src/s06_s08.js` (`window.S68_ROOM = {drawBG, doorLeaf, laptopK, NB_X, BOX_W, SEAT_X}`) so S09 reuses the rented room; the file on disk is not edited. Refuses to overwrite. |
| `src/s07_s09.js` | Scene code: café background (cached), table + cup, Natee seated, Meena standing / placing the wallet / walking, S09 room scene, phone on the desk, notification cards, fade, camera per shot. |
| `nwbu_ep01_s79_stage1.html` | Stage page (6.3 MB, narration embedded for the mouth envelope only). |
| `qa/render_s79.js` | `frames` / `bench` / `video` / `zoom` (copy of `render_s68.js`; `who` = N or M). |
| `qa/qa_s79_mouth.js` + `qa/qa_s79_stage1_report.json` | Mouth-vs-cue numbers, every frame of S07 and S09. |
| `qa/joint_sheets_s79.py` | 3x joint crops (Natee and Meena). |
| `qa/s79_stage1_bench_S07_rs1.json`, `..._S09_rs1.json` | ms per frame at 720x1280. |
| `frames/s79_stage1/*.png` | Stills (720x1280). |
| `frames/s79_stage1_joints/` | 3x joint sheets: Meena 121.50 (stand, wallet in the far hand), 123.55 (wallet placed); Natee 123.20 (seated, hand on the table), 129.30 (takes the wallet), 140.00 (wallet in hand), 170.50 and 175.50 (phone at the chest), 178.30 (phone down on the desk). |
| `preview/nwbu_ep01_s79_stage1_S07_silent.mp4`, `..._S09_silent.mp4` | 22.0 s / 20.6 s, 1080x1920, 30 fps, no sound (time 0 = 120.6 / 164.6 s of the episode). |
| `preview/nwbu_ep01_s79_stage1_S07_voice.mp4`, `..._S09_voice.mp4` | Same picture + the matching range of the existing `nwbu_ep01_narration_v1.mp3` (ffmpeg mux only). |

Untouched: AudioContext clock, captions drawing, export, `renderShots`/dissolve, grade code, `src/s06_s08.js`, all character modules.

## Shots (as approved)
S07: 1 120.60–122.72 · 2 122.72–125.99 · 3 125.99–128.63 · 4 128.63–130.20 · 5 130.20–135.50 · 6 135.50–138.80 · 7 138.80–142.60.
S09: 1 164.60–167.30 · 2 167.30–169.60 · 3 169.60–171.40 · 4 171.40–173.74 · 5 173.74–177.20 · 6 177.20–180.50 · 7 180.50–183.02 · 8 183.02–185.20 (fade).
SFX points are in the SHOTS names of the stage page: SFX-21 wallet on the table 123.55, SFX-22 café bed whole scene; SFX-27 phone vibrates 164.9–166.3, SFX-28 notifications 169.9 and 171.85, SFX-29 closing sound at 183.3 (fade start).

## Numbers
- **Mouths** (qa_s79_mouth.js, 1278 frames): mouth open outside the speaker's own cue = **0 frames** (Natee 0, Meena 0). Inside cues: Natee ah 49 / oh 18 / ou 22, Meena ah 49 / oh 86 / ou 39; `ee` never used. **S09: 0 open-mouth frames** (N18/N19 are voice-over, so Natee's mouth is deliberately not driven by the cue).
- **ms/frame at 720x1280 (rs 1), once per scene** (renderAt + 1 px getImageData, headless Chromium, cloud CPU, includes the grade):
  - S07 (660 frames, 2 characters): avg 44.6, p95 64.9, max 94.2, 659/660 over 33 ms.
  - S09 (618 frames, 1 character): avg 36.8, p95 48.0, max 104.5, 365/618 over 33 ms.
  - Per-shot figures are in the two JSON files (max = first frame of each scene, when the background cache is built).

## New location: café (S07, reusable)
Back wall (cream plaster, wooden wainscot), window with plain blocks outside, counter at the right (wood front, light top, espresso machine as a plain box with two group heads, plain white cups, shelf with coloured jars), pendant lamps, framed picture of colour blocks, plant. **No signs, no text, no logos.** Cached once per RS at 2x (`buildBG7`). Table = one round top on a pedestal (top at the rig's lowest wrist height, -150 units), plain white cup + saucer. Natee's chair = module chair. Natee at x 330 facing right, Meena at x 500 facing left, counter at x 770+.

## Staging choices (not in the approved shot text)
- S07: Meena stands in the frame from the first frame, wallet in her **far** hand at waist (no hand swap). She places it with the far arm 122.85–123.55 (module reach from `placeStart/Mid/Done`, but with the end target at y -161 instead of -170 so the wallet lies on the table top of this scene, which sits at Natee's lowest wrist height); the wallet is a fixed prop on the table from 123.55 to 129.0. Natee's gaze turns to her at 121.11–121.30 (within 0.2 s of M1). He takes the wallet 128.62–129.1, lifts it to the lap by 129.9, looks at it (138.8), then out of the window (140.6). Meena: gentleConcern → smallSmile (from 122.9) → softSmile (130.3) → partingSmile (133.2 to the end of M3) → smallSmile; at the cut 135.50 she is already turned to the right (fw +1) and walks to the counter 135.7–138.8 (8 steps, easing in and out) and stays at x 860.
- Natee S07 faces: sadStill → tiredPolite (from 122.9, N14) → sadStill → neutral (141.0). No unintended smile seen in the stills checked.
- S09: the room is the S06/S08 room in `morning` mode, box still on the cabinet, chair + desk + closed laptop. Natee stands by the window (x 470), the phone lies on the desk and vibrates (small shake + thin light ring), he turns to it, walks to x 590, picks it up with the near hand, holds it at the chest (S06 shot 5 posture, phone drawn over the hand). Notification cards = **round orange icon + two blank bars, no text, no Pakin face** (answer 6 ก); card 2 appears at 171.85. Face: hesitate → doubt → heldAnger (jaw tight, from 175.0) → sadStill → resolute (180.9). Phone goes face down on the desk at 178.3 (no reply), he looks out of the window from 179.6.
- S09 shot 8 holds the final camera of shot 7 (no extra push) so the dissolve at 183.02 joins identical frames and does not touch the VO; fade 183.3–184.3 (answer 8 ก), black until 185.2.
- Phone insert shots (S09-3, S09-4): no face in frame (inserts).
- Scenes 1–6 and 8 are plain black in this page.

## Stills and zooms checked (what I saw, no fixes made)
Stills: `frames/s79_stage1/` at 121.5, 123.0, 123.5, 124.5, 127.3, 129.3, 132.0, 136.5, 140.0, 165.5, 168.0, 170.5, 172.5, 175.5, 178.0, 181.5, 184.5.
Joint sheets (3x), poses not checked before: Meena standing with the wallet at the waist (121.50), Meena placing the wallet (123.55), Natee seated at the café table (123.20, 129.30, 140.00), Natee phone at the chest (170.50, 175.50), Natee hand to the desk (178.30). No seam lines seen at shoulder, elbow, wrist, hip, knee or ankle in the crops opened (Meena 121.50 / 123.55, Natee 129.30 / 178.30). The other sheets were made but not opened one by one.
Close-up shots (S07-3, S07-5 Meena; S07-4 Natee; S09-5, S09-7 Natee): the face of the speaker is fully inside the frame at 127.3, 129.3, 132.0, 175.5, 181.5.

## Findings (reported, not fixed)
1. **Close shots in S07 are not single-person.** S07-3 / S07-5 (Meena close, dx -40/-45): Natee's head is inside the frame at the left edge and **cut by the frame edge** (seen at 132.00). S07-4 (Natee close): Meena's face is **cut by the right edge** (seen at 129.30). The two sit 170 world units apart and the close zoom is 2.3, so they cannot both be avoided without moving the camera off the approved head position (y ≈ 0.43) or changing the staging.
2. **Cost over budget.** S07 averages 44.6 ms and S09 36.8 ms at 720x1280 (2 characters / grade).
3. **Natee's seated near arm is fully extended** to reach the table top (wrist -150 is the rig's lowest reach; same limit as the S08 typing set-up). The wallet position on the table (x 414) is set by this reach.
4. **Table is partly hidden**: in the two-shots the table top is behind Natee's arm and Meena's body; it reads clearly only in S07-7 (cup visible). Meena's torso overlaps the right part of the table top (table drawn behind both characters, as the desk in S08).
5. **Natee seated at x 330 and the café chair**: the module chair is drawn as in S08 (back behind him, one chair only).
6. **S09 standing at the desk**: Natee at x 590 overlaps the chair drawn behind him (as in S06 shot 5 at x 560).
7. **Phone insert (S09-3/4) frames a torso**: the camera is centred on the wrist; the phone is centred, but the shirt fills the rest of the frame.
8. **Meena `placeDone` target** changed from y -170 to -161 (table height); the pose in the module is not edited.
9. **Natee's far hand** in the seated pose is hidden behind the near thigh (as in S08); the far wrist crop shows only trouser.
10. **Turn at the cut 135.50**: Meena turns from facing left to facing right at the shot boundary (shot 5 ends facing left, shot 6 starts facing right); there is no turn animation.
11. **Subtitle colours** are the temporary ones from stage s68_1 (Natee #6EC1FF, Pakin #FF8A7A, Meena #FFD27A); the module's own mustard #E8B53A is not used by the engine.

## Not done
No music/SFX, no on-screen text (the phone screens carry no text; the user adds it), no end card, S01–S06 and S08 are black in this page. Walk speed, foot contact, the wallet hand-off timing and the look of the café are not judged here; they are for the user's preview.
