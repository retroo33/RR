# Stage 8b — Sleeper footsteps + per-step camera shake + tail swat SFX (210.25)

File: `ep10/build/stranded_ep10_stage8b.html` (built by `build_stage8b.py` from stage 7c; scene code `src/scene8b.js` = `src/scene8.js` + the additions below; stage 8 files untouched). New SFX synthesised by `synth_tail_sfx.py` (numpy + ffmpeg libopus, nothing downloaded): `ep10/audio/sfx/SFX_tail_whoosh_1.opus`, `SFX_tail_whack_1.opus`. QA: `qa/qa_stage8b.js` -> `qa/qa_stage8b_report.json`; the stage-8 QA re-run on this file: mouth 0 violations, safe area 0, cue starts <= 0.8 frame.

## What changed
- 52 footfall events (EV80 = the module's gait crossings, 198.63–212.77) -> `SFX_step8_a/b` (= SFX_step_heavy_1/2 embedded again, alternating), per-step gain (distance / speech) and rate (+-5 %), camera impulse (tau .12 s) scaled by on-screen size, kicked pebbles added to the footfall dust. Light continuous rumble while the Sleeper runs; tree_hit @210.68 impulse 18 px (tau .17 s).
- Tail swat @210.25: `SFX_tail_whoosh_1` @210.08 (0.17 s, ends at the swat) + `SFX_tail_whack_1` @210.25 (0.35 s, peak -9 dB under the speech peak, routed past the sfx duck); the sfx/roar buses ducked -5 dB 210.15–210.70 (new node `duckB`); swat camera impulse 14.6 px (tau .095 s); tail tip visible 210.133–210.325 through a low dust surge, >= 110 world px short of Jack's body; one dust burst from the cloud over Jack.

## Step table

| id | t (s) | file | gain dB (re cap -12) | under speech peak dB | shake px | screen x | speech | diff vs EV (frames) | file overlap w/ speech (ms) |
|---|---|---|---|---|---|---|---|---|---|
| 300 | 198.6342 | SFX_step_heavy_1 | -5.22 | 17.22 | 7.38 | 177 | react | 0 | 1917 |
| 301 | 199.6737 | SFX_step_heavy_2 | -5.58 | 17.58 | 9.28 | 408 | react | 0 | 2070 |
| 302 | 200.0758 | SFX_step_heavy_1 | -5.14 | 17.14 | 6.86 | 92 | react | 0 | 1917 |
| 303 | 200.3904 | SFX_step_heavy_2 | -5.49 | 17.49 | 9.47 | 395 | react | 0 | 2070 |
| 304 | 200.6717 | SFX_step_heavy_1 | -5.25 | 17.25 | 6.91 | 92 | react | 0 | 1917 |
| 305 | 200.9446 | SFX_step_heavy_2 | -5.91 | 17.91 | 9.22 | 436 | react | 0 | 1890 |
| 306 | 201.2175 | SFX_step_heavy_1 | -5.14 | 17.14 | 7.27 | 131 | react | 0 | 1737 |
| 307 | 201.4904 | SFX_step_heavy_2 | -6.19 | 18.19 | 9.23 | 445 | react | 0 | 1890 |
| 308 | 201.7633 | SFX_step_heavy_1 | -5.32 | 17.32 | 7.38 | 137 | react | 0 | 1737 |
| 309 | 202.0362 | SFX_step_heavy_2 | -5.7 | 17.7 | 8.94 | 487 | react | 0 | 1890 |
| 310 | 202.3092 | SFX_step_heavy_1 | -5.65 | 17.65 | 7.73 | 178 | react | 0 | 1737 |
| 311 | 202.5821 | SFX_step_heavy_2 | -5.97 | 17.97 | 8.92 | 496 | react | 0 | 1890 |
| 312 | 202.8550 | SFX_step_heavy_1 | -9.12 | 21.12 | 7.87 | 183 | cue | 0 | 1917 |
| 313 | 203.1279 | SFX_step_heavy_2 | -8.13 | 20.13 | 8.62 | 539 | cue | 0 | 2070 |
| 314 | 203.4008 | SFX_step_heavy_1 | -8.8 | 20.8 | 8.17 | 225 | cue | 0 | 1917 |
| 315 | 203.6737 | SFX_step_heavy_2 | -8.67 | 20.67 | 8.56 | 546 | cue | 0 | 2070 |
| 316 | 203.9467 | SFX_step_heavy_1 | -8.09 | 20.09 | 8.25 | 234 | cue | 0 | 1917 |
| 317 | 204.2175 | SFX_step_heavy_2 | -8.58 | 20.58 | 8.19 | 591 | cue | 0 | 1963 |
| 318 | 204.4904 | SFX_step_heavy_1 | -8.56 | 20.56 | 8.61 | 280 | cue | 0 | 1690 |
| 319 | 204.7633 | SFX_step_heavy_2 | -8.68 | 20.68 | 8.09 | 604 | cue | 0 | 1417 |
| 320 | 205.0362 | SFX_step_heavy_1 | -8.73 | 20.73 | 8.73 | 294 | cue | 0 | 1237 |
| 321 | 205.3092 | SFX_step_heavy_2 | -8.01 | 20.01 | 7.66 | 656 | cue | 0 | 1390 |
| 322 | 205.5821 | SFX_step_heavy_1 | -8.68 | 20.68 | 9.14 | 347 | cue | 0 | 1237 |
| 323 | 205.8550 | SFX_step_heavy_2 | -8.97 | 20.97 | 7.5 | 675 | cue | 0 | 1390 |
| 324 | 206.1279 | SFX_step_heavy_1 | -8.2 | 20.2 | 9.19 | 367 | cue | 0 | 1237 |
| 325 | 206.4008 | SFX_step_heavy_2 | -1.14 | 13.14 | 4.5 | 731 | - | 0 | 1611 |
| 326 | 206.6737 | SFX_step_heavy_1 | -0.31 | 12.31 | 10.84 | 398 | - | 0 | 1720 |
| 327 | 206.9467 | SFX_step_heavy_2 | -9.88 | 21.88 | 4.98 | 800 | cue | 0 | 1633 |
| 328 | 207.2196 | SFX_step_heavy_1 | -8.41 | 20.41 | 10.64 | 425 | cue | 0 | 1417 |
| 329 | 207.4925 | SFX_step_heavy_2 | -10.67 | 22.67 | 4.5 | 868 | cue | 0 | 1570 |
| 330 | 207.7633 | SFX_step_heavy_1 | -6.03 | 18.03 | 9.98 | 494 | react | 0 | 1417 |
| 331 | 208.0362 | SFX_step_heavy_2 | -8.43 | 20.43 | 4.34 | 895 | react | 0 | 1570 |
| 332 | 208.3092 | SFX_step_heavy_1 | -5.82 | 17.82 | 9.76 | 521 | react | 0 | 1417 |
| 333 | 208.5821 | SFX_step_heavy_2 | -9.59 | 21.59 | 3.93 | 967 | react | 0 | 1572 |
| 334 | 208.8550 | SFX_step_heavy_1 | -0.23 | 12.23 | 9.16 | 592 | - | 0 | 1692 |
| 335 | 209.1279 | SFX_step_heavy_2 | -9.75 | 21.75 | 3.79 | 1005 | react | 0 | 2070 |
| 336 | 209.4008 | SFX_step_heavy_1 | -5.32 | 17.32 | 9.01 | 623 | react | 0 | 1917 |
| 337 | 209.6737 | SFX_step_heavy_2 | -10.85 | 22.85 | 3.43 | 1083 | react | 0 | 2070 |
| 338 | 209.9467 | SFX_step_heavy_1 | -5.17 | 17.17 | 8.4 | 699 | react | 0 | 1917 |
| 339 | 210.2196 | SFX_step_heavy_2 | -11.15 | 23.15 | 3.29 | 1121 | react | 0 | 1870 |
| 340 | 210.4925 | SFX_step_heavy_1 | -6.3 | 18.3 | 5.18 | 741 | react | 0 | 1598 |
| 341 | 210.7654 | SFX_step_heavy_2 | -13.56 | 25.56 | 2.81 | 1238 | react | 0 | 1325 |
| 342 | 211.0300 | SFX_step_heavy_1 | -7.31 | 19.31 | 4.33 | 871 | react | 0 | 1060 |
| 343 | 211.2737 | SFX_step_heavy_2 | -13.8 | 25.8 | 2.47 | 1333 | react | 0 | 816 |
| 344 | 211.4925 | SFX_step_heavy_1 | -8.6 | 20.6 | 3.77 | 971 | react | 0 | 598 |
| 345 | 211.6946 | SFX_step_heavy_2 | -16.9 | 28.9 | 2 | 1482 | react | 0 | 395 |
| 346 | 211.8821 | SFX_step_heavy_1 | -11.77 | 23.77 | 3.05 | 1121 | react | 0 | 208 |
| 347 | 212.0633 | SFX_step_heavy_2 | -17.87 | 29.87 | 1.73 | 1587 | react | 0 | 27 |
| 348 | 212.2383 | SFX_step_heavy_1 | -7.77 | 19.77 | 2.63 | 1225 | - | 0 | 0 |
| 349 | 212.4154 | SFX_step_heavy_2 | -14.72 | 26.72 | 1.39 | 1736 | - | 0 | 0 |
| 350 | 212.5904 | SFX_step_heavy_1 | -9.47 | 21.47 | 2.13 | 1373 | - | 0 | 0 |
| 351 | 212.7675 | SFX_step_heavy_2 | -15.2 | 27.2 | 1.21 | 1838 | - | 0 | 0 |

Independent recompute of the crossings from `pose80().gait` (1/960 s): max |diff| = 0.031 frame.

## Tail swat (offline render of the real mix path)
```json
{"whack": {"peakLin": 0.23999395966529846, "peakDbUnderSpeech": -9, "onsetT": 210.25, "endT": 210.5877, "tableT": 210.25, "diffMs": 0, "audibleMs": 338, "overlapMs": [["react \u0e41\u0e08\u0e47\u0e04 209.08-210.78", 338]]}, "whoosh": {"peakLin": 0.13479608297348022, "peakDbUnderSpeech": -14.01, "onsetT": 210.0814, "endT": 210.2478, "tableT": 210.08, "diffMs": 1.4, "audibleMs": 166, "overlapMs": [["react \u0e41\u0e08\u0e47\u0e04 209.08-210.78", 166]]}, "duck": [{"win": [210.2, 210.3], "othersDuckedDb": -37.88, "othersNoDuckDb": -32.88, "duckAppliedDb": -5}, {"win": [210.3, 210.5], "othersDuckedDb": -43.44, "othersNoDuckDb": -38.44, "duckAppliedDb": -5}, {"win": [210.5, 210.65], "othersDuckedDb": -48.83, "othersNoDuckDb": -43.83, "duckAppliedDb": -5}], "duckOutsideWindow": [{"win": [209.6, 209.9], "diffDb": 0}, {"win": [210.8, 211.1], "diffDb": -0.22}]}
```

## Shake / safe margins / subtitles / render
```json
{"shakePerShot": {"8a": {"maxPx": 0.733876875255072, "maxAt": 189.9, "maxRotDeg": 0.6652998360776698, "maxImpulsePx": 0, "frames": 177, "baseMaxPx": 0.733876875255072}, "8b": {"maxPx": 8.408740846106086, "maxAt": 201.5, "maxRotDeg": 0.3488513493093635, "maxImpulsePx": 7.753705170411518, "frames": 337, "baseMaxPx": 2.534227146833624}, "8c": {"maxPx": 13.279326435827555, "maxAt": 210.7, "maxRotDeg": 0.41557925170037363, "maxImpulsePx": 13.381746994746296, "frames": 191, "baseMaxPx": 2.1395223343981917}}, "safe": {"minMargins": {"headL": 86, "headR": 68, "headT": 531, "feetB": 247, "popL": 78, "popR": 85, "popT": 399}, "violations": 0, "first": []}, "subtitleIoU": [{"t": 203.3, "activeCue": true, "whitePx": 3714, "iou": 1, "cameraShakePx": 0.41}, {"t": 204, "activeCue": true, "whitePx": 3714, "iou": 1, "cameraShakePx": 5.5}, {"t": 204.9, "activeCue": true, "whitePx": 3714, "iou": 1, "cameraShakePx": 2.86}, {"t": 205.5, "activeCue": true, "whitePx": 3714, "iou": 1, "cameraShakePx": 2.18}, {"t": 206, "activeCue": true, "whitePx": 3714, "iou": 1, "cameraShakePx": 1.74}, {"t": 207.2, "activeCue": true, "whitePx": 848, "iou": 1, "cameraShakePx": 0.46}, {"t": 207.4, "activeCue": true, "whitePx": 848, "iou": 1, "cameraShakePx": 2.52}], "swat": {"frames": [{"f": 6306, "t": 210.2, "impulsePx": 0.98, "peakAmp": 1.02, "cameraTotalPx": 1.2}, {"f": 6307, "t": 210.2333, "impulsePx": 3.11, "peakAmp": 2.93, "cameraTotalPx": 3.3}, {"f": 6308, "t": 210.2667, "impulsePx": 11.14, "peakAmp": 12.28, "cameraTotalPx": 11.74}, {"f": 6309, "t": 210.3, "impulsePx": 1.56, "peakAmp": 8.64, "cameraTotalPx": 1.3}, {"f": 6310, "t": 210.3333, "impulsePx": 6.59, "peakAmp": 6.09, "cameraTotalPx": 6.25}], "swatAmpPx": 14.63, "maxStepAmpPx": 10.84, "hitAmpPx": 18, "decay": [[0, 14.63], [0.1, 5.11], [0.2, 1.78], [0.3, 3.21], [0.4, 1.39], [0.5, 11.92]], "tip": {"visibleFrom": 210.133, "visibleTo": 210.325, "minWorldGapTipToJackCentre": 155, "jackHalfWidthWorld": 45, "gapToBody": 110}, "redPixels": 0, "dustBrightness": {"before210_20": 37.9, "at210_30": 39.6, "at210_40": 41.4, "at210_60": 41.8, "at211_2": 38.1}}, "render": {"frames": 435, "mean": 99.7, "p50": 91.7, "p95": 136.7, "max": 189.7}}
```
