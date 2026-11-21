# EP10 stage 9b: four fixes to scene 9 (one batch)

Files: `stranded_ep10_stage9b.html` (built by `build_stage9b.py` = stage 8e + `src/scene9b.js`, which is scene9.js + the fixes below), `qa/qa_stage9b.js` → `qa_stage9b_report.json`, `frames/s9b_*.png`. Stage 9, stages 1–8e, sleeper.js, scene8e.js, CAPTIONS_EMB, AUDIO_B64, SFX, engine/, reference/ were not touched.

## 1. The support pose (src/scene9b.js)
- `W90.d2X` 6836 → **6896** (line 34): Dan ends 60 px further right, so Jack's head and Dan's head are 114–120 px apart and Dan's face is not covered.
- `tgSup` (line 141): Jack's near hand targets Dan's near shoulder (`wp(D,'sN')`, −4 / +8 px). Measured 238.5–243: hand to shoulder **9–10 px**; the hand is **7–8 px BELOW the bottom of Dan's head** (never at head/face level). Jack's arm is nearly straight, not folded up.
- Dan's arm round Jack's back target now `jXnow − 6` (was −22); Dan is drawn before Jack while held, as before. His near hand shows low in front of Jack's hip (the reach is clamped), not behind: say if you want it hidden.
- Camera 9b centre `gx` (line 170) 6890→6872 changed to 6900→6888.
- Popup 241.70 (Dan, dots) sits above Dan's head, clear of Jack's arm. Frames: `frames/s9b_236.50 · 238.50 · 240.00 · 241.00 · 243.00.png`.

## 2. Jack's face at D13 (235.78–238.19)  (`JACK_E90`, line 38)
`wor4` = `{eye 1.08, tilt .2, bl −2.2, br −2.2, inner .6, mset 'worry'}`: brows' inner ends up, worry mouth set, not a smile. In frames 235.9 / 237.0 / 238.1 (crops checked) the mouth is a frown. I kept it and replaced the two other codes in the window: `JACK_E90` now 232.85 `wor4` · 236.4 `gulp` (worry mouth, wince while rising) · 237.4 `wor4` · 238.4 `shm4` (worry mouth). `tired` (mouth set 'talk') is no longer used in 232–243. No new face.

## 3. Splinters on the broken tree (scene 9 only, own caches)  (lines 65–110, call sites line 178)
- `splinters90` (stump) replaces `splinters80` only while `SPL90` is set, so scene 8 and the old caches (`BG80.stumpA`, `UP80`) are untouched; scene 9 builds `BG80.stumpB` and `UP90`.
- Old: 13 slivers 14–44 px tall, 10–24 px wide, one per 1/13 of the width, band 9 px. New: 8 slivers **4–13 px** tall, 2.6–4.7 px wide, uneven positions (pairs and gaps), leaning along the break slope, band 4 px.
- The break face of the tipped top: old row of 9 hanging spikes (10–32 px, equal spacing) removed (`upper80b` is a copy of `upper80` without that line); now 4 tiny slivers 4–8 px, uneven, leaning.

## 4. Fade and dissolve into the card (real numbers)  (lines 15, 187, 190, 213 + build_stage9b.py line 26)
- The last voice frame is 243.633 (J12 voice ends 243.64): luminance 49.12, no overlay (`END10_STATE` null). First frame with an overlay: **243.667** (state `dim`, luminance 48.19).
- Fade to black: **243.64 → 244.54** (`END10.dim`), luminance 38.3 @243.9, 15.4 @244.2, 0.01 @244.5; fully black from **244.467**. NOTES for stage 9 said 243.40–244.30: that was wrong, it started before the voice ended.
- The 9b shot is held to 244.54 (under the fade) and the black card shot starts at 244.54 with `HARD8[244.54]`, so `cutHalf7(244.54) = 0`: **no dissolve** into the card (stage 9 had ±0.15 s around 243.64, 243.49–243.79, now gone). The other cut, 232.30, keeps its ±0.15 s (R12 ends 231.75, next audio 232.85).
- END TEXT starts fading in at 244.70 (`END10.text`), disclaimer card 248.60–252.14.

## QA (qa_stage9b_report.json)
Safe margins 0 violations over 922 frames (min head L/R 194/187, head top 550, feet bottom 362, popups L/R/T 228/230/521); mouth open outside cue windows 0; captions within 0.9 frame, colours correct; push-in per cue unchanged (D13 still 2.85 %, open); render avg 52.5 ms, p95 70.4; page errors 0 (1 warning = the QA script's own getImageData).
