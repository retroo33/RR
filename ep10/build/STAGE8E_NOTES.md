# EP10 stage 8e: the middle tree snaps from the tail swat

Files: `stranded_ep10_stage8e.html` (built by `build_stage8e.py` from 7c + `src/scene8e.js`, which is scene8d.js plus the tree code), `synth_tree_sfx.py` → `ep10/audio/sfx/SFX_tree_snap_1.opus`, `SFX_tree_creak_1.opus`, `qa/qa_stage8e.js` → `qa_stage8e_report.json`, `frames/s8e_*.png`. Stages 8, 8b, 8c and 8d, sleeper.js, engine/, reference/, scenes 1–7, CAPTIONS_EMB, AUDIO_B64 and the earlier SFX were not touched. No fall sound was added at ~211.30, because that choice is still waiting on the user.

## Changes in scene8e.js compared with scene8d.js
- Header comment (line 2).
- After `bgBlit80`, the new code: `SNAP80`, `jag80`/`jagPath80`, `splinters80`, `stump80live`, `upperBuild80`/`upper80`, `snapTh80`, `upperMap80`, `crack80`, `mainTree80`, `chips80`, `leaves80`.
- `bgBuild80` now has the cache kinds `trunkB`, `treeA` and `stumpA`; the upper part has its own canvas plus a mist-tinted copy.
- `ep10S8`:
  - The middle trunk is drawn by `mainTree80`.
  - A dust cloud covers the break.
  - `chips80` and `leaves80` were added.

## Sequence
| Time | Event |
|---|---|
| 210.15–210.30 | The real sleeper.js tail crosses the trunk centre at y = 13 → 33 (QA). The break is set at y = 36 (jagged, 22–44). |
| 210.24 | The crack opens. Dust covers the break from 210.21 and hides where the tail meets the trunk. |
| 210.30 | Snap: chips fly out, the upper part drops 5 px, and SFX_tree_snap_1 plays. |
| 210.34 → 211.84 | The upper part tips **backward, away from the camera**, with no sideways lean. It pivots on the back edge of the break and eases in (θ ∝ u^2.6) to 72° over 1.5 s. Under 2.5D it gets shorter, narrower and hazier as it tips. |
| 211.84 → 212.17 | It lodges in the canopy behind with one rebound of 2.6° and is still (within 0.2°) from 212.17. |
| 210.68 | **Jack is thrown into the stump.** The break is 270 px above his head and the top has tipped only 1.5° at that moment. He then slumps at the foot of the stump (seated at 211.37), as in 8c. |

## State at 212.89, for scene 9
- **Stump:** x 6956, base y 702, rough jagged top at y 22–44 (about 669 px tall, 300 px wide), with pale beige and grey splinters.
- **Upper part:** tipped back 72° and still, with a gap of about 125 px over the stump and its pale break face showing.
- **Characters:** Jack sits at the foot of the stump at (6752, 660). Dan is at (7342, 626) and Niran at (7248, 642).

## QA
- **Upper part vs the three:** 0 frames overlap anyone on screen. The closest gap to a head top is 137 world px (51 px on screen).
- **Debris:** the lowest visible chip is at y 169, above every head. There are 0 red pixels.
- **Snap timing:** starts at 210.300 (0 ms off), peaks at 210.312, ends at 210.544. Its level is −13 dB under the speech peak, on the direct bus.
- **Creak timing:** 210.530–211.960 (+30 / −40 ms), at −20 dB, so ≤ −18 dB.
- **Masking:** the whack still starts at 210.25 and peaks at 210.2575. The snap is silent in 210.25–210.30. In 210.30–210.45 the snap is 9 dB below the whack's tail. The snap ends before tree_hit; tree_hit starts at 210.716 with 0 snap residual.
- **Snap duck (duckC):** −3.5 dB on everything except the whoosh, whack and snap, from 210.30 to 210.60. It is 0 dB outside that window.
- **Unchanged checks:** safe margins, subtitles, the walk-down, Dan and Niran's turn (175 ms) and the tail-tip window (210.179–210.321) all match 8d. There are 0 console errors.
- **Render time:** shot 8c with the cache averages 55.8 ms per frame (p95 79 ms) in headless.
- **About the 212.89 frame:** 212.89 is the first frame of the scene-9 placeholder, which fades in. `s8e_212.80.png` is the last clean frame of scene 8.
