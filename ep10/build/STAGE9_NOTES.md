# EP10 stage 9: scene 9 "หลังชน" (212.89–243.64) + end card (243.64–252.14)

Files: `stranded_ep10_stage9.html` (built by `build_stage9.py` = stage 8e + `src/scene9.js`), `qa/qa_stage9.js` → `qa_stage9_report.json`, `frames/s9_*.png`. Stages 1–8e, sleeper.js, engine/, reference/, audio and SFX were not touched. No SFX in scene 9 (the placement table has none after 210.68; people's footsteps have no sound): `EV7`/plan events after 212.89 = 0.

## What it does
Base = the 8e last frame (camera cx 6976 · cy 300 · z .4324; stump + tipped top from `mainTree80` and the bg cache; no Sleeper (x≈10190, off screen), no dust, no tremor). Everyone faces left, Jack sits at x 6751.7 (y 660).
- 213.15–216.70 Dan walks in (firm stride, glances back at the forest 214.4 / 216.0, in front of the stump); 214.05–216.85 Niran follows, loose, ends nearer the camera (y 722, x 7010).
- 214.09 Jack's pain reaction (hunch, hand toward the shin); D12 217.37 Dan reaches a hand out; J11 219.73; reactions 224.75 / 225.05; R12 229.15 Niran looks to the forest; Dan breath 232.85.
- 235.15–236.05 Dan steps half a pace in; 236.10–238.40 Jack stands (sit→stand), near hand on Dan's shoulder, Dan's arm behind his back (hidden). J12 240.05 Jack supported, looks back at the forest.
- 243.40–244.30 fade to black, END TEXT 244.40–248.60, disclaimer card 248.60–252.14 (text is MY draft, see open questions).
Camera: 9a 212.89–232.30 one wide shot; cut in the silence at 232.30; 9b 232.30–243.64 closer (z .78→); end card. Push-in .09 per cue/reaction window (eased back in the gaps).

## Per cue
| cue | ผู้พูด | หน้า แจ็ค/แดน/นิรัญ (code) | popup | เวลา |
|---|---|---|---|---|
| react1 | แจ็ค | shm4/alr4/tak4 | J:sweat 214.25-215.78; D:dots 214.40-215.73; N:ques 215.60-216.93 | 214.09–216.6 |
| D12 | แดน | shk4/alr4/tak4 | D:bang 217.45-218.68 | 217.37–218.82 |
| J11 | แจ็ค | bfl4/alr4/cur4 | J:dots 220.10-221.63; N:dots 221.00-222.33 | 219.73–224.05 |
| react2 | แจ็ค | shk4/alr4/cur4 | J:sweat 225.00-226.53; N:ques 225.40-226.83; D:dots 225.90-227.23 | 224.75–228.15 |
| react3 | นิรัญ | shk4/alr4/cur4 | J:sweat 225.00-226.53; N:ques 225.40-226.83; D:dots 225.90-227.23 | 225.05–228.29 |
| R12 | นิรัญ | wor4/grm4/acc4 | N:bang 229.35-230.68; D:ques 230.05-231.38; J:dots 230.45-231.88 | 229.15–231.75 |
| react4 | แดน | wor4/alr4/cur4 | D:sweat 233.05-234.58 | 232.85–235.36 |
| D13 | แดน | wor4/grm4/tak4 | D:bang 235.95-237.18; J:sweat 236.70-238.13 | 235.78–238.19 |
| J12 | แจ็ค | wor4/grm4/cur4 | J:dots 240.45-242.08; N:ques 241.00-242.53; D:dots 241.70-243.13 | 240.05–243.34 |

## QA numbers (qa_stage9_report.json)
- Safe margins over 922 frames: 0 violations (min head L/R 208/181 px, head top 550, feet bottom 362, popup L/R/T 254/205/521).
- Mouth open outside cue/reaction windows (±.06 s): 0 frames.
- Captions: first frame vs cue.start·30 within 0.9 frame (all ≤ 1); colours = #7FD1FF / #C9A7F0 / #F2D16B as locked.
- Push-in per cue window (zoom end/start): D12 7.78%, J11 8.88%, R12 8.6%, D13 2.85%, J12 9%, react0 แจ็ค 9%, react1 แจ็ค 6.92%, react2 นิรัญ 8.98%, react3 แดน 9%. D13 only 2.85 % because the push from Dan's reaction 232.85 is still held when D13 starts (one continuous ≈9 % push 232.85→238.19, no release in the 0.4 s gap). 
- Cuts: 232.30 (R12 ends 231.75, next audio 232.85) and the dissolve into the card at 243.64 (half-width .15 s; J12 caption ends 243.34, voice file ends 243.64).
- Render ms/frame: avg 54.9, p95 70.1 (headless; max 444.1 = first frame cache build).
- Console: 0 page errors on seek ×12 and 2.5 s of play; 1 warning came from the QA script's own getImageData.
- End card: text block top 382 px / sides 81 px / bottom margin 308 px; disclaimer card top 405 / bottom margin 463.

## Needs your eyes / ears
1. Jack's sit→stand and the arm-over-shoulder (236–241): check legs/hand placement in `frames/s9_236.50`, `s9_238.50`, `s9_241.00`.
2. Niran's walk and standing pose (knees look bent), Dan/Niran crossing in front of the stump (213–217).
3. The END TEXT / Thai subtitle / comment prompt wording and "ติดตามเพื่อดู EP.11" are drafts I wrote (no EP10 text was in the repo).
4. D13 push-in is under the 6 % rule (see above).
