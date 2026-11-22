# MEENA (มีนา) — design draft v1 (NO WAY BUT UP)

Status: **DRAFT v1, waiting for the user's review. Not locked, not merged into any scene. No full set made.**
Role: kind coffee-shop staff, appears only in S07 (returns Natee's wallet, slight smile, polite speech, walks back to work). Voice: "beam". Scene tone: Soft Warm.
Subtitle colour: `MEENA1.SUB_COLOR = #E8B53A` (mustard yellow, provisional until approval; differs from Natee `#9FD3F5` and Pakin `#C8643C`).

## Files
- `meena_v1.js` — module, global `MEENA1`. Same interface as Natee v6b / Pakin: `MEENA1.draw(ctx, x, y, sc, state)`, `MEENA1.rig(state)`, `POSE`, `HANDS`, `EXPR`, `MOUTH`, `JOINTS`.
  Built from a copy of the locked `natee/natee_v6b.js` (Natee and Pakin files are untouched; they are only loaded read-only by the test page for the comparison sheet and the outline table).
- `props_v1.js` — test props only: plain café table, Natee's wallet (plain brown bifold, no logo) in the hand / lying flat.
- `meena_v1_test.html` + `render_meena_v1.js` — review sheets: `node render_meena_v1.js png_v1` (also writes `png_v1/meena_v1_metrics.json`).
- `bench_meena_v1.js` — full-frame timing: `node bench_meena_v1.js`.
- `png_v1/` — A compare (Meena | Natee | Pakin), B faces, C hair, D1-D4 key poses, E neck + waist zoom, F joints 3x.

## Design (v1)
- Size: uniform `SZ = 0.93` on the whole body; shoulders a further `SHK = 0.968` (0.93 x 0.968 = 0.90). Outline weights `O = 2.6 / SZ`, so every outline has Natee's pixel weight at the same camera scale.
- Slim frame: narrower waist, slimmer neck (7.6 vs 9.3), sleeves, forearms, trousers and hands (hand x0.76 vs Natee x0.83).
- Face: slender oval (half-width 23.6 vs Natee 26, narrower jaw, softer pointed chin), simple eyes (one upper-lid line + a tiny outer lash flick, no heavy lids), thin arched brows, small nose, thin rosy mouth line (no teeth except the inherited speech shapes).
- Hair: black, shoulder length, worn loose, tucked behind the visible (back-side) ear, so one ear shows. 4 lock groups: crown sweep, soft side-swept fringe, tucked side + back fall behind the ear, face-side fall beside the cheek (stays outside the eye).
  3 tones lit from the upper left (highlight weight is computed in screen space, so it stays upper-left when she faces left).
- Outfit: mustard-yellow long-sleeve top (plain scoop neckline, no collar, no buttons, no pocket; sleeve runs shoulder -> elbow -> just above the wrist as one tube), dark-brown half apron tied at the waist (thin waist tie + small knot and two short tie ends at the back hip; **no neck strap**), dark-grey straight trousers, plain light sneakers. No belt, no logos, no shop name, no brands.

## Lessons from Natee / Pakin applied from the start
- Hair 3 tones, soft lens-shaped locks with feathered edges; grooves at 55% alpha.
- No belt; neckline is one clean curve; the apron's top edge is NOT outlined (it sits under the waist tie), so there is no doubled seam at the waist; the top's hem sits under the apron.
- Neck shade = soft horizontal gradient on the screen-right edge + soft under-chin ellipse; the gradient continues into the neckline as ONE fill (no stepped bands).
- Joints: same rig + two-bone IK + union-of-capsules (outline pass, then fill pass) as Natee; near-shoulder patch and hip patch erase the inner outline arcs.

## Measurements (from `png_v1/meena_v1_metrics.json`)
| | Meena v1 | Natee v6b | Pakin v1c |
|---|---|---|---|
| Standing height (units, top of hair) | 336 (**x0.931**) | 361 | 387 (x1.072) |
| Shoulder joint distance | 66.2 (**x0.901**) | 73.5 | 89.9 (x1.223) |
| Torso width at the shoulder row (arms/hair hidden) | 71.8 (x0.909) | 79.0 | 96.3 (x1.219) |
| Full silhouette width (stand) | 111 (x0.925) | 120 | 141 (x1.175) |

Face outline thickness (visible px on the rendered 1080x1920 frame; theory = 2.535 units x scale; hair hidden for Meena so the scan hits the face line):
| camera scale | theory | Natee cheek / jaw / chin | Meena cheek / jaw / chin |
|---|---|---|---|
| 3.2 (full body) | 8.1 | 8 / 8 / 7 | 8 / 9 / 7 |
| 4.0 | 10.1 | 10 / 11 / 10 | 10 / 11 / 10 |
| 5.5 (half body) | 13.9 | 14 / 15 / 13 | 14 / 15 / 13 |
The 1 px difference at the jaw @3.2 comes from anti-aliasing on the narrower jaw angle, not from a different line weight.

Hair tone share (visible hair pixels at scale 9, thresholds halfway base->mid and mid+16 luminance):
| | dark | mid | highlight |
|---|---|---|---|
| facing right | 53.1 % | 29.2 % | 17.7 % |
| facing left | 53.1 % | 29.8 % | 17.1 % |

## Timing (full 1080x1920 frame incl. background fill + getImageData, headless software raster, 3 runs x 120 frames)
| case | ms/frame |
|---|---|
| idle @3.2 | 14.1 / 13.7 / 13.9 |
| walk in (wallet in hand) @3.2 | 13.9 / 14.6 / 16.7 |
| walk back @3.2 | 14.9 / 19.1 / 18.2 |
| place wallet + table @3.2 | 15.8 / 15.3 / 15.1 |
| half body @5.5 | 21.8 / 20.1 / 20.2 |
| Meena (place) + Natee (stand) @3.2 | 28.4 / 31.3 / 31.4 |
All under 33 ms. The two-character case is close to the budget (Pakin + Natee was 24-26 ms); the extra cost is the long hair (back mass + more lock layers). A cached sprite of the back hair would cut it if needed.

## Poses for S07 (one frame each in png_v1)
- `standBreath` (idle), walk in = `{walk:1, ph, fw:1}` with the wallet in the near hand (`handN:'pinch'`), `placeWallet` (the FAR arm reaches forward from behind the chest to the table top; the near arm would have crossed the whole torso), walk back = `{walk:1, ph, fw:-1}`.
- Walk uses Natee's cycle with stride 27 and a lower swing-foot lift 16 (Natee/Pakin 28) for lighter steps. Arm swing 15 / lift 7 as Natee.

## Known limits (v1)
- Same 3/4-view limits as Natee v6b (no full profile / back view); hair does not move.
- Only the 4 requested expressions are tuned (neutral, softSmile, gentleConcern, smallSmile). Speech mouths are Natee's shapes scaled down, not reviewed. No sit pose (not needed).
- The apron panel follows the thighs with a simple shape (no cloth simulation); in big strides it skews a little toward the front leg.
- Props are test props, not scene art.
