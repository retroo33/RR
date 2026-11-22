# PAKIN (ภาคิน) — design draft v1 (NO WAY BUT UP)

Status: **DRAFT v1, waiting for the user's review. Not locked, not merged into any scene.**
Role: Natee's close friend who betrays him. Voice: "pape". Subtitle colour: `PAKIN1.SUB_COLOR = #C8643C` (brick orange, final on approval).

## Files
- `pakin_v1.js` — module, global `PAKIN1`. Same interface as Natee v6b: `PAKIN1.draw(ctx, x, y, sc, state)`, `PAKIN1.rig(state)`, `POSE`, `HANDS`, `EXPR`, `MOUTH`.
  Built from a copy of the locked `natee/natee_v6b.js` (Natee files are untouched; only read for the comparison sheet).
- `props_v1.js` — test props: `glass('N')` (clear tumbler with water), `chair()`.
- `pakin_v1_test.html` + `render_pakin_v1.js` — review sheets: `node render_pakin_v1.js png_v1` (also prints the outline table and the hair tone split).
- `bench_pakin_v1.js` — full-frame timing: `node bench_pakin_v1.js`.
- `png_v1/` — review PNGs (A compare with Natee, B faces, C1-C3 sit/walk/glass, D neck+waist, E sit shins check, F1/F2 joints 3x).

## Design (v1)
- Size: uniform `SZ = 1.09` on the whole body. Measured standing height 395 vs Natee 361 units (x1.094, hair included).
  Shoulders broader (joint offset 47 / 35.5 vs Natee 42 / 31.5), chest wider, neck thicker (10.6 vs 9.3). Silhouette width x1.18 at the same scale.
- Face: square jaw (straight cheeks to a jaw corner, broad flat chin), thicker and flatter brows, slightly narrower eyes. Same eye/mouth system as Natee (mouth = one line, no teeth except the speech shapes already in v6b).
- Hair: chestnut, set and swept back, lifted front, high clean hairline (forehead open). Three tones lit from the upper left with soft lens-shaped locks:
  measured share of hair pixels dark / mid / highlight = **50.7 / 34.1 / 15.2 %** (facing right), **52.7 / 31.4 / 15.9 %** (facing left).
- Outfit: light-grey crew-neck tee under an open brick-orange casual jacket; jacket sleeves to just above the wrist with a plain cuff band;
  one thin hip welt line on the jacket, no chest pocket, no buttons, **no collar, no belt**. Jacket hem is loose and straight and forms ONE clean edge over the trousers.
  Dark-grey trousers, dark-grey casual shoes. No logos, no brands.

## Lessons from Natee applied from the start
- Hair 3 tones, upper-left key light, soft edges (wide faint lens under each lock core; grooves at 55% alpha).
- No belt, no complex collar; crew neck is one clean curve. Jacket hem over trousers: the leg clip from v6b keeps the thigh top under the hem.
- Under-chin / neck shade = radial soft ellipse + horizontal gradient on the neck; no hard rectangular strip.
- Sit pose: far hand rests behind the near thigh (same target as Natee v6b). Checked in `pakin_v1_E_sit_shins_hands_check.png`: no fingertips between the shins.
- Outline weights: `O = 2.6 / SZ`, so after the 1.09 body scale every outline has the SAME pixel weight as Natee at the same camera scale.

## Face outline thickness vs Natee (visible px, measured on the rendered frame; theory = 2.535 units x scale)
| camera scale | theory | Natee jaw edge | Pakin jaw edge | Natee chin | Pakin chin |
|---|---|---|---|---|---|
| 3.2 (full body) | 8.1 | 8 | 7 | 7 | 8 |
| 4.0 | 10.1 | 11 | 10 | 10 | 10 |
| 5.5 (half body) | 13.9 | 15 | 13 | 13 | 13 |
Differences of 1-2 px come from anti-aliasing and the jaw angle at the sampled row, not from different line weights.

## Timing (full 1080x1920 frame incl. background fill + getImageData, headless software raster, 3 runs)
| case | ms/frame |
|---|---|
| Pakin stand @3.2 | 13.2 / 13.5 / 13.1 |
| Pakin walk @3.2 | 13.6 / 13.8 / 13.8 |
| Pakin half body @5.5 | 18.2 / 18.7 / 20.4 |
| Pakin sit @3.2 | 11.8 / 10.9 / 10.0 |
| Pakin hold glass @3.2 | 11.7 / 13.6 / 11.0 |
| Pakin + Natee walking together @3.2 | 23.0 / 22.9 / 23.6 |
All under the 33 ms budget.

## Known limits (v1)
- Same 3/4 view limits as Natee v6b (no full profile / back view).
- `lookDown` brings the mouth close to the jaw line because the square chin is flatter (29.6 vs Natee 31.5): check by eye.
- Hold-glass: cartoon grip (fist over the glass), the glass is drawn behind the hand; the forearm is fairly horizontal.
- Full expression set (shock, betrayed, heldAnger, ...) and speech mouths are inherited from Natee v6b values and were NOT reviewed for Pakin yet (only the 4 requested).
- No full set made, per instruction.

---

# v1b — new hairstyle ONLY (short layered cut, neat side part)

Files (new; v1 untouched): `pakin_v1b.js` (global `PAKIN1B`), `pakin_v1b_test.html`, `render_pakin_v1b.js`, `bench_pakin_v1b.js`, `png_v1b/`.
Only the hair silhouette, hair tone groups and hair detail drawing changed. Body, jacket, tee, trousers, face, face outline, proportions and `SZ` are identical to v1.

## Hair
- Flat, low top. Hair height above the forehead hairline: v1 18.3 -> v1b 11.4 units (**-38%**); above the skull top 13.5 -> 6.6 (-51%).
- Side part at ~30/70 of the forehead width, always on the SCREEN-LEFT (lock groups are mirrored across the forehead for the facing-left view). The bigger side is swept across smoothly.
- 4 lock groups flowing from the part (3 on the big side to the front temple, 1 on the small side down to the back).
- Short, tight sides and back: the hair now ends ABOVE the ear with a clean line, the ear is fully visible. Forehead hairline is the same sharp line as v1, no fringe.
- Same chestnut colours. Measured share of hair pixels, dark / mid / highlight: **51.1 / 32.6 / 16.3 %** facing right, **55.4 / 29.8 / 14.7 %** facing left.
- Hair outline weight: same formula as v1 (= Natee v6b pixel weight). Hairline edge stroke 1.5 x SZ = 1.64 units, thinner than Natee's 1.9.
- Forehead cast shadow: unchanged method (4 soft strokes of skinDk at 3.4% each): max 12.9% opacity, about 5.5% darker than the skin (limit 15%).

## Height vs Natee (standing, measured silhouette incl. hair)
| | units | ratio |
|---|---|---|
| Natee v6b | 361 | 1.000 |
| Pakin v1 | 395 | x1.094 |
| Pakin v1b | 387 | **x1.072** |
Not compensated. Options if a bigger gap is wanted: (a) keep x1.072; (b) `SZ` 1.09 -> 1.11 gives about x1.09 (whole body grows 1.8%); (c) +2 units of hair volume on top gives about x1.078.

## Pixel diff v1 vs v1b (scale 3.2, 9 states: stand, stand facing left, walk, sit, glass, tiredPolite, painHold, resolute, lookDown)
Changed pixels OUTSIDE (hair mask of v1 U v1b incl. cast-shadow bands and ear, dilated 8 px for the hair outline) = **0 in all 9 states**.
Changed pixels inside the hair area: 16,122 - 16,760 per state.

## Timing (full 1080x1920 frame, 3 runs)
Pakin v1b alone 11.3 - 19.9 ms (stand 12.6-13.7, walk 12.6-15.6, half body 16.9-19.9, sit 11.3-12.8, glass 13.1-13.5); Pakin + Natee walking 23.8 - 25.0 ms. Under 33 ms.

---

# v1c — new EYES, BROWS and JAW/CHIN only (colder, sharper villain read)

Files (new; v1 / v1b untouched): `pakin_v1c.js` (global `PAKIN1C`), `pakin_v1c_test.html`, `render_pakin_v1c.js`, `bench_pakin_v1c.js`, `png_v1c/`.
Everything else (hair v1b, skin colours, nose, mouth, ear, outfit, body, joints, outline weights, subtitle colour) is the same code as v1b.

## Before / after (face units; eye/brow values computed from the drawing parameters, face widths measured on the head path, outline measured in px)
| item | v1b | v1c | change |
|---|---|---|---|
| eye open height (neutral, at the centre) | 13.59 | 10.19 | -25% |
| outer-corner tilt | 0 deg | 7 deg | positive tilt |
| lower lid | round arc | flatter raised line | |
| eye highlights (radius) | 1.5 / 0.8 | 1.2 / 0.64 | -20% |
| socket shade (max darkening vs skin) | none | 18.2% | soft, <= 20% |
| brow thickness (max) | 3.8 | 4.9 (tail 1.37) | +29% |
| brow-to-lid gap (brow lower edge to lid line) | 6.64 | 4.64 | -30% |
| brow head angle, neutral | -4.1 deg (head up) | +9.7 deg (head down-in) | |
| cheekbone width | 53.1 | 53.2 | same |
| jaw width at the jaw angle | 43.2 (at y 25.5) | 47.8 (at y 21.4, higher, under the ear) | |
| jaw / cheekbone ratio | 0.814 | 0.899 | +10.4% |
| chin length (mouth line to chin bottom) | 12.75 | 13.95 | +9.4% |
| cheek hollow under the cheekbone (max darkening) | none | 10.8% near / 7.5% far | <= 15% |
| face outline px at scale 5.5 (cheek / jaw / chin) | 13 / 14 / 13 | 13 / 14 / 13 | same |
Jaw angle = first row where the contour turns past dx/dy 0.6, same rule for both versions.

## Expressions
- All 15 expressions + 5 speech mouths + blink render on the new eye frame (`pakin_v1c_E_all_expressions_mouths_blink.png`).
- New `friendlySmile` (relaxed brows, smiling lower lids, soft up-curved mouth). It reads friendly but still a little "knowing" because the heavier lids and lower, thicker brows stay; compare with v1b `happy` in `pakin_v1c_B_faces_realsize_5expr.png`. Not tuned further (user to judge).
- `neutral` brow values changed (head down-in ~10 deg, flatter) for the cold stare; other expressions keep their v1b brow values (only the global lower brow offset applies).
- Narrow states get narrower: `painHold`, `exhausted` are close to slits now; `teary` tear band sits on the raised lower lid.

## Pixel diff v1b vs v1c (scale 3.2, 13 states incl. facing left, walk, sit, glass, lookUp/Down, sideTurn, mouth ah, blink)
Changed pixels OUTSIDE the eye+brow box and the jaw/cheek/chin region (head-local, dilated 8 px) = **0 in all 13 states**. Inside: 9,932 - 11,956.
Mouth box: 30 - 552 changed pixels, all skin shading next to the new jaw contour; mouth-line pixels changed = 0, except 5 px in `lookDown` (anti-aliasing where the mouth end meets the new jaw shade).

## Height
Unchanged by the face edit: 387 vs Natee 361 = **x1.072** (>= 1.07).

## Timing (full 1080x1920 frame, 3 runs)
Pakin v1c alone 9.6 - 20.2 ms; Pakin + Natee walking 23.6 - 26.3 ms. Under 33 ms.

## v2 — full set (design locked = v1c)

Files: `pakin_v2.js` (global `PAKIN2`), `pakin_v2_test.html`, `render_pakin_v2.js`, `bench_pakin_v2.js`, `png_v2/`. v1/v1b/v1c untouched.

Changes vs v1c (expression data only; no geometry, colour or outline change):
- `friendlySmile` made warmer: brows lifted and arched `[-14.2,-2,.85]`, smile-raised lower lid `lid [-.06,.2]`, pupils 1.08, wider smile `w 10.2 c .9`, light cheek warmth `blush .5`.
- New `smirk`: one brow raised, lids half-lowered, look aside, one-sided mouth (`m.sk` lifts only the facing-side corner).
- New `coldStare`: flat low brows, heavy lids, small pupils (.82), flat closed mouth, `tense .5`.
- `HANDS.walk` added; `VERSION 'pakin-v2'`.

Poses: standStill, standBreath (exhale/mid/inhale), walk 8 frames (Natee v6 values armSwing 15, armLift 7, lift 28), sitChair, holdGlass, sipCup, sideTurn, lookUp, lookDown, handsEmpty. Option (not default): `standBreath60`.
Expressions: neutral, tiredPolite, painHold, resolute, shock, betrayed, heldAnger, teary, forcedSmile, friendlySmile, smirk, coldStare; mouths mm/ah/ee/oh/ou; blink 0/.4/.75/1/.5.

| Measurement | Value |
|---|---|
| Pixel diff vs v1c (standStill, facing left, sit, glass, sip, tiredPolite, painHold, resolute, mouth oh, blink; @3.2 and @5.5) | 0 px in all 20 |
| Pixel diff friendlySmile (intended change) | 6,994 px @3.2 / 19,611 px @5.5 |
| Breathing shoulder rise, current / option +60% | 5.38 / 8.60 units (18.8 / 30.0 px @3.2) |
| Knee offset from hip–ankle line, frames 1–8 (lift 28) | 25.3 45.2 51.5 42.4 29.4 46.8 51.0 39.4 (same as Natee v6 in rig units) |
| Same, lift 20 option | 25.3 41.1 46.7 37.8 29.4 42.8 46.2 34.4 (-9%) |
| Same, lift 14 option | 25.3 37.6 42.5 33.7 29.4 39.4 41.9 29.9 (-18%) |
| ms/frame 1080x1920 | stand 13–15, walk 15–17, half-body 17–20, sit 11–12, glass 13, sip 13–15, smirk 19, with Natee 24–25 |
| Walk mp4 | 1080x1920, 30 fps, 90 frames, 3.00 s |

Problems found (reported, not fixed):
1. sipCup: a small dark wedge (~2–3 px at real size) on the near fist over the glass. Inherited from v1c (diff 0).
2. Blink at .75 and 1: the far closed lid fades into the nose shading and reads as a small smudge by the nose bridge. Inherited from v1c.
3. Walk 3/8, 4/8, 7/8: swing knee kicks out clearly. lift 20 / 14 options shown in `pakin_v2_H_walk_knee_swing_OPTION.png`; not applied.
4. sipCup: the glass sits at the near cheek beside the mouth rather than on the lips (same placement as Natee v6b).

# Pakin - LOCKED = v1c design, v2 full set (final, approved)

Module: `pakin_v2.js` → global **`PAKIN`** (the default; same object as `PAKIN2`) + `props_v1.js` (`PAKIN_PROPS1`: `glass(side)`, `chair()`). Earlier versions (`pakin_v1.js`, `pakin_v1b.js`, `pakin_v1c.js`) are kept untouched for history. Design changes are not allowed; problems are reported first.

## Locked decisions
- Design = v1c: v1b hair (short layered cut, side part 30/70, 3 tones), v1c eyes/brows (heavier lid, opening -25%, outer corner +7°, thicker lower brows) and jaw (jaw/cheek 0.899, chin +9.4%). Face outline thin as Natee v5h (`OLK.f` .65).
- Walk = Natee v6 values, module defaults: `armSwing` 15, `armLift` 7, `lift` 28. A plain `{walk:1, ph}` call gives the approved frames (`verify_pakin_default.js`: pixel diff 0 for stand still, breathing x3, walk 8/8 and every other pose on the approved contact sheet).
- Subtitle colour: brick orange (`SUB_COLOR`).

## Proportions vs Natee v6b
| | Pakin | Natee | Ratio |
|---|---|---|---|
| Standing height (top of hair, units) | 387 | 361 | **x1.072** |
| Body scale `SZ` (applied in draw) | 1.09 | 1 | x1.09 |
| Outline weight on screen | same px (`O = 2.6/SZ`) | 2.6 | x1.00 |
| Jaw width / cheekbone width (Pakin only) | 0.899 | | |
Height is lower than the body scale because the v1b hair is ~38% flatter above the hairline.

## Known limits (accepted, deferred)
- Side turn reaches about **3/4 only** (`dir` 1.0). A full profile is not built.
- Look up / look down move eyes, brows, nose and mouth; the head does not rotate.
- Breathing: default `standBreath` (shoulders 5.38 units, ~19 px at scale 3.2). Option `standBreath60` (8.60 units, ~30 px, about +60%) exists but is **NOT used** until approved.
- Walk knee swing 51.5 / 42.4 / 51.0 units at frames 3/8, 4/8, 7/8. Options `lift` 20 (-9%) and `lift` 14 (-18%) exist; **not applied**.
- Inherited from v1c (pixel diff 0, not fixed): a ~2–3 px dark wedge on the near fist in `sipCup`; at blink .75–1 the far closed lid fades into the nose shade; the glass sits by the near cheek, not on the lips (same as Natee).

## Expression caution: friendlySmile
Pakin's sharp v1c eyes and low brows make any smile read "knowing" easily. In v1c the friendlySmile looked slightly sly; v2 warms it only through expression data (brows lifted and arched, lower lids raised by the smile, pupils 1.08, wide open smile line, light blush .5). Keep it that way:
- Use `friendlySmile` for the warm, trustworthy face. Do not mix it with `smirk` or lower its brows/blush in scenes meant to look friendly, or it turns villainous.
- `smirk` (one-sided mouth, one brow up) and `coldStare` are the betrayal faces; don't use them where the audience should still trust him.
- Check friendlySmile at real size in each new scene, because small brow changes flip the read.

## Usage
- Poses: `POSE.standStill`, `standBreath`, `standBreath60` (option), `sitChair`, `coffee`, `holdGlass`, `sipCup`, `sideTurn`, `lookUp`, `lookDown`, `handsEmpty`; walk via `{walk:1, ph:k/8, ...}`.
- Expressions: neutral, tiredPolite, painHold, resolute, shock, betrayed, heldAnger, teary, forcedSmile, friendlySmile, smirk, coldStare (+ older happy, doubt, sadStill, exhausted, hesitate); speech mouths mm/ah/ee/oh/ou (`mouth`), `blink` 0..1.
- Verify: `node render_pakin_v2.js png_v2`, `node verify_pakin_default.js`, bench `node bench_pakin_v2.js` (11–20 ms alone, 24–25 ms with Natee, under 33 ms).
