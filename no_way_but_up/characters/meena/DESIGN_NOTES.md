# Meena (มีนา) — summary (read this first)

Status: **v1 design LOCKED; v2 S07 mini set reviewed and approved by the user. Prepared for merge of PR #31 (not merged by Claude).**
Role: kind coffee-shop staff, appears only in S07 (returns Natee's wallet, slight smile, polite speech, walks back to work). Voice "beam". Scene tone Soft Warm.

- **Default module = `meena_v2.js`** → global `MEENA` (same object as `MEENA2`). `meena_v1.js` (`MEENA1`) is kept untouched for history. Design changes are not allowed; report problems first.
- Breathing: default `standBreath` / `standBreathEx|Mid|In` (breath 2.2). The **+60% option is a separate opt-in file** `meena_v2_breath60_option.js` (adds `standBreath60`, `...Ex`, `...In`); it is not loaded by default.
- Size vs Natee v6b: height **x0.931** (336 vs 361 units), shoulder joints **x0.901**, torso width at the shoulders x0.909.
- Subtitle colour: **#E8B53A** (mustard yellow; Natee #9FD3F5, Pakin #C8643C).
- The wallet is placed with the **FAR arm** (a near-arm reach crosses the whole torso in 3/4 view); she carries it in the near hand while walking in, so the animation needs a hand swap (or the far hand from the start).
- Poses: standStill, standBreath (+Ex/Mid/In), walk8 / walk8Left (Natee v6 values armSwing 15, armLift 7, stride 27, lift 16), holdWallet, placeStart/Mid/Done, turnAway, handsEmpty. Expressions: neutral, softSmile, gentleConcern, smallSmile, partingSmile; mouths mm/ah/ee/oh/ou; blink 0/.4/.75/1/.5.
- Known limits: see "Problems found" in the v2 section below (far-shoulder double outline arc, ~2-3 px notch at the far hip in place mid, blink .75-1 smudge by the nose, `ee` teeth strip, faint smallSmile, `turnAway` = 3/4 limit) plus the v1 limits (3/4 view only, hair does not move).
- Final numbers (v2, full 1080x1920 frame, 3 runs): Meena alone 13.4-21.3 ms; Meena + Natee 25.9-28.1 ms (place + Natee), 26.4-27.5 ms (walk + Natee walk). Pixel diff v1 vs v2 = 0 in 34/34 cases.
- Joints zoom 3x (C1 near, C2 far) were looked at frame by frame; see the v2 section for what was and was not clean.

---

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

---

# v2 — S07 mini set (design = v1, LOCKED; no design change)

Files (new; v1 untouched): `meena_v2.js` (global `MEENA2`, also exported as the default `MEENA`), `meena_v2_breath60_option.js` (opt-in +60% breathing), `props_v2.js` (test table + wallet), `meena_v2_test.html`, `render_meena_v2.js`, `png_v2/`.
Render everything: `node render_meena_v2.js png_v2` (also pixel diff vs v1, 3 s mp4 via ffmpeg, bench).
`meena_v2.js` is `meena_v1.js` plus data only: new poses/hands, one new expression (`partingSmile`), `TABLE_WALLET`. Geometry, colours, outlines, hair, apron, face are the v1 code.

## Contents
- Poses: `standStill`, `standBreath` + `standBreathEx/Mid/In` (exhale / mid / inhale), `walk8(k)` / `walk8Left(k)` (8-frame cycle, Natee v6 values armSwing 15, armLift 7, stride 27, lift 16), `holdWallet` (near hand at waist), `placeStart` / `placeMid` / `placeDone` (far arm reaches forward-down; the wallet is carried, then lies on the table), `turnAway` (3/4 facing left, ready to leave), `handsEmpty`. Old v1 poses kept.
- Expressions: neutral, softSmile, gentleConcern, smallSmile (all four v1 values untouched) + `partingSmile` (my reading of "smile before leaving": a little wider, lower lids raised, eyes toward the customer). Speech mouths mm/ah/ee/oh/ou, blink 0 / .4 / .75 / 1 / .5.
- Breathing option +60% (NOT default, separate file `meena_v2_breath60_option.js`, opt-in): `standBreath60` (+ `standBreath60Ex/In`), breath 3.52 vs 2.2. Shoulder joint travel 4.58 -> 7.33 units (x1.60; 14.7 -> 23.5 px at scale 3.2). Sheet `meena_v2_F_breathing_option_60pct.png`.

## Checks done on the rendered frames
- Pixel diff v1 vs v2 (stand still, stand left, standBreath, lookDown, 4 expressions, mouth ah, blink, 8 walk frames; at scale 3.2 and 5.5 = 34 cases): **0 changed pixels in all 34**.
- Joints zoom 3x (C1 near, C2 far; walk 2/8, walk 6/8, place mid, place done): near side shows no seam at shoulder / elbow / wrist / hip / knee / ankle. Far side: see problems below.
- Apron: stays attached under the waist tie in all 8 walk frames (right and left) and the 3 place frames; it never floats, and sits over the trousers / under the near hand. Shirt hem is hidden under the apron on the front; at the side the hem line over the trousers is one clean edge.
- Hair tuck: ear outline and tucked lock stay intact at head tilt -.12 / 0 / +.12 / +.2, facing right and left. Neck: soft gradient + under-chin ellipse, no hard band, at all tilts and lookDown.

## Timing (full 1080x1920 frame, 3 runs x 120 frames)
stand 14.0-14.6, walk 13.4-15.0, walk left 13.6-14.4, holdWallet 14.1-15.8, place + table 14.0-16.5, half body 20.7-21.3, place + Natee 25.9-28.1, walk + Natee walk 26.4-27.5 ms (re-run after the final edit). All under 33 ms.

## Problems found (reported, NOT fixed — v1 is locked)
1. Far side shoulder/upper arm (C2): the far sleeve overlaps the torso edge with two stacked outline arcs and a small dark wedge at the top. Same limit as Natee ("far-side patch is only done for the near side"). Reads as a normal overlap at real size.
2. Far hip, place mid: a ~1 unit (about 2-3 px at real size) background-coloured notch between the far forearm sleeve and the far leg top (the leg clip at hip-14). Inherited from v1/Natee clip.
3. Blink .75 and 1: the far closed lid fades into the nose shading and reads as a small smudge (same as Pakin v2 note).
4. `ee` mouth draws a white teeth strip (inherited from Natee v6b speech shapes); `ah` / `oh` show a tongue. All five were never tuned for Meena.
5. `smallSmile` is faint at real size (mouth curve .34); `partingSmile` is only a little stronger. If a clearer read is needed, the fix is expression data only (raise `m.c`), which changes a locked v1 expression, so it needs approval.
6. `turnAway` is the module's 3/4 limit (`dir -1`): it is not a true turn toward the viewer; shoulders and hips barely change vs walk-left.
7. Hand switch: she walks in with the wallet in the NEAR hand (`holdWallet`) but the place sequence uses the FAR hand (a near-arm reach would cross the whole torso in 3/4 view). Needs a hand swap in the animation, or the wallet carried in the far hand from the start.
8. `handsEmpty`: far hand is mostly behind the torso; only the near hand reads clearly.
