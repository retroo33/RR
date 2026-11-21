# EP10 stage 8 — scene 8 "มันตื่นกลัว / โดนชน" (189.38–212.89)

Build: `python3 ep10/build/build_stage8.py` → `ep10/build/stranded_ep10_stage8.html` (patches the merged `stranded_ep10_stage7c.html` as text, every patch matches once; stage 1–7c files untouched). New: `src/scene8.js`. QA: `node ep10/build/qa/qa_stage8.js` (NODE_PATH=$(npm root -g); QA_QUICK=1 skips playback) → `qa/qa_stage8_report.json`, frames `frames/s8_*.png`. `BUILT_SCENES = 8`; scene 9 stays a placeholder. Scenes 1–7, CAPTIONS_EMB, AUDIO_B64, earlier SFX, `src/sleeper.js`, engine/, reference/, test/ unchanged.

## Sequence chosen
No outdoor / cave-mouth backdrop exists in scenes 1–7 (scene 6 is a pillared hall, "forest side" only a tint), so: the hall continues to the right as a long wall; at x = XM the wall ends in a rock edge + overhang (cave mouth); beyond it a procedural forest edge (blue-grey mist, dark-brown trunks). Direction = right (same as the Sleeper's heading since scene 6). The tree = one big trunk 700 px past Jack's position where the dust closes (`RUN80.XT`), so Jack is thrown forward (right), the way everything is already moving. Sizes/positions are computed at load from the run speeds (`RUN80`).
- 8a 189.38–195.30 medium on the three (starts on 7e's last frame): alarm_far (pale light dips = lights out), deep_pulse, Dan gasp 190.38, R10; Sleeper shudders, eyes widen, breath up.
- cut 195.30 (silence 194.67–197.04) → 8b 195.30–206.52 ONE wide tracking shot: sleeper_panic 195.77 (rears, eye wide, head up/away, never toward the three), D11 197.04, the three run right from ~197.3 (Dan, Niran, Jack last, limping), the Sleeper bolts from 198.38, J10.
- cut 206.52 (the only silence, 206.18–206.86, between 198.38 and 209.08) → 8c 206.52–212.89 ONE continuous action shot: camera follows Jack, eases (1 s, 210.2–211.2) to the tree. Dan/Niran run on and stop beyond the tree (R11 206.86). 210.25 a dust cloud closes over Jack (the Sleeper's tail is behind it, far lane, never touching him on screen); 210.38–210.68 (0.30 s) Jack only as a half-transparent shadow in the dust; 210.68 he reaches the trunk (tree_hit), bounces off, leans on it dazed (hand on bark, other hand at the thigh, head down; no blood, no wound). The Sleeper keeps running right and out of frame.
- Run: the Sleeper's single gait phase is derived from the distance travelled (foot-locked, module's `gait/D/duty`), ground speed ≈ 590 px/s (≈ 0.9 cycles/s) — the module's walk speed pushed to the highest foot-locked rate; speed is sold by footfall dust (EV80, same scheme as EV60), floor tremor and camera shake. Its tail tip meets Jack's x at 210.25 by construction. People use the engine's `runLegs/runArms`; Jack = `runLegs` with a limp distortion of the distance (limp rhythm, hitch lean, slower after 203).

## Table per cue / reaction (speaker · emotion · popup · start–end)
| window | who | emotion (keys) | popup in / hold | window |
|---|---|---|---|---|
| Dan gasp 190.38–191.87 | แดน | shock `shk4` | bang 190.55 / .9 | 190.38–191.87 |
| | นิรัญ · แจ็ค | curious `cur4` · shock→worry | ques 190.80 / .8 · sweat 191.00 / .8 | |
| R10 192.54–194.67 | นิรัญ | accusing `acc4` | bang 192.70 / .9 | |
| | แดน · แจ็ค | grim · bemused `bfl4` | dots 193.00 / .8 · ques 193.30 / .8 | |
| sleeper_panic 195.77 | J / N / D | shock (look-round at +.08 / +.14 / +.20 s) | bang 195.95 · bang 196.05 · dots 196.25 | |
| D11 197.04–197.66 | แดน | shout `shk4` | bang 197.12 / .7 | |
| | แจ็ค · นิรัญ | gulp · wide `cur4` | sweat 197.35 · sweat 197.45 | |
| J10 202.83–206.18 | แจ็ค | pleading pain `shm4` | sweat 203.20 / 1.2 | |
| | แดน · นิรัญ | alarmed · tak | dots 203.80 · ques 204.30 | |
| R11 206.86–207.53 | นิรัญ | shocked `cur4` | bang 206.95 / .7 | |
| | แดน | alarmed | bang 207.20 / .7 | |
| Jack gasp 207.01–208.58 | แจ็ค | worry→shock | dots 207.70 / 1.0 | |
| Jack shout 209.08–210.78 | แจ็ค | shock `shk4` | bang 209.20 / .75 | |
| hit 210.68 | แดน · นิรัญ · แจ็ค | shock · shock · dazed `dod4`→`shm4`→tired | bang 210.80 · bang 210.90 · dots 211.20 / 1.0 | |
Popups: in .28 s, hold .5–1.2 s, out .25 s; max 1 per person per window.

## Numbers (qa_stage8_report.json, final run)
- Captions R10/D11/J10/R11 start offset +0.8/+0.8/+0.1/+0.2 frame, active on first frame, colours checked. Mouth open outside its window: 0 frames of 705 (4 cues + 8 reaction voices). `run_panic` = footfall SFX of the fleeing people (cue_table "ฝีเท้าวิ่งหนี"), not a voice.
- Cuts: 195.30 and 206.52 (dissolve 0.3 s, no speech inside), shots 5.92 / 11.22 / 6.37 s. Zoom over the shot: 8a 6.3 % (+7.7–9.9 % push per cue), 8b 7.0 %, 8c 7.4 %; start kicks ≤ +0.93 %.
- Proportions (calibrated standing human): shoulder 4.12–4.44×, length 10.12–10.45× at t = 190/194/198/203/208/212 — all inside ±10 %.
- SFX: all 6 at table time, diff 0 ms. Peak under speech peak: alarm −18 · deep_pulse −16 · panic −14 · run −14 · run_panic −16 · tree_hit −12 dB (quieter than −12 where they overlap speech: alarm/deep_pulse over R10 and Dan's gasp, panic over D11, run over J10 + 3 reaction voices).
- Impact: Jack reaches the trunk at 210.667 (−0.4 frame vs 210.68). Jack only a shadow 9 frames (0.30 s); 28 frames hidden / shadow / ≥50 % in dust. Silhouette of the Sleeper (drawn alone) overlaps Jack's in 24 frames of 210.0–211.2, but the Sleeper is in the far lane (360 px behind) and drawn before him and the trunk, so that is Jack in front of it, not contact (caveat: masks ignore occlusion). Module has no mouth code; head close-up `frames/s8_head_closeup_196.40.png`.
- Continuity with 7e: origin 0 px, scale 0, cast feet 0 px, heads ≤0.13 px, camera x +2.6 px (rot ±0.02°); pixel mean diff 2.7/255 (189.38), 4.4 (189.6).
- Reaction onsets after the SFX: alarm J .087 · N .146 · D .221 s; run look-back D .242 s (≤ .25). Note: pulse / panic / hit show 0 s for `hx` = the shared floor-tremor shake, not the acting; acting onsets are the lags above.
- Console: 0 errors (1 getImageData perf warning). Playback 186→216 clean; seeks to 191/196/199/205/210 play on.
- Safe area: 0 violations (heads ≥ 86/68 px from the sides, feet ≥ 247, captions ≥ 147/343, popups ≥ 78).

## Render time (over the 33 ms budget, as in scene 7)
Mean/max ms: 8a 99/154 · 8b panic wide 93/177 · 8b run 91/223 · 8c forest 126/216 · 8c impact 123/194. Heavy: the Sleeper sprite (as in 7), plus `forest80` (70 far trunks + 30 mid trunks, gradients, leaf litter redrawn every frame) in 8c. Image-neutral fixes: cache forest80 into an offscreen once (it is static), skip far trunks outside the camera window, draw the 22 cloud ellipses only while visible (already gated).

## To look at / listen to yourself
Expressions at 190.9 / 193.2 / 196.3 / 211.3; the swat reading (dust cloud, Jack as a shadow, tail raised behind) — is it "not explicit" enough or too hidden; Jack's limp-run; Sleeper speed (it is a brisk lumber, not a sprint); tree-hit SFX sync at 210.68; alarm_far/deep_pulse level under R10 and the gasp.
