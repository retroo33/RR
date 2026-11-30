# NATEE v8 (prototype status)
Files: `body3d.js` (torso/pelvis lofts, legs, 3-piece shoes, arm3d arms, v7 head by nearest view, `fromV7(st)` converter), uses `../natee_v7/arm3d.js`. v6b/v7 untouched except additive exports (`eye, brow, getE, drawHeadOnly, HK, capSub, ...`).
Use: `NATEE8BODY.draw(c,x,floorY,sc,{yaw})` turnaround; `NATEE8BODY.drawPoseF(c,x,floorY,sc,v7state,{yaw})` any v7 pose. `NATEE8_MUSCLE = 0|1` toggles muscle profiles.
QA: `qa/render_body.js` (sheets), `qa/render_clip.js` (6 s test clip; mp4 is not committed), regress `../natee_v7/qa/regress_v6b.js` must print 0.
Known issues: sitting poses sink the pelvis below the floor; lieSide head/placement unverified; sleeve chain segments show faint ridges; mouth decal missing from the v7 head in v8 views is not an issue of v7 (head drawn by v7) but the profile mouth is small; shoe heel counter only drawn from behind.

## Final round (supine side fall + sneakers)
- `NATEE7P.faintBackAt(p)`: pure-side fall, knees fold -> hips land -> torso leans back -> supine (rot -90deg), near leg knee bent, near arm resting on the floor. Head profile in every frame.
- Sneaker rebuilt: heel collar, cream toe cap, 3 laces (hidden from behind), thin cream sole, short sock hidden under the hem (hem 11 above ankle). Same size as v7.
- QA: `qa/final_sheet.html` + `qa/render_final.js`. Regress v6b/v7 = 0 (36 states). ~9.7 ms/frame for the clip scene (max 15.7).
- Sit/hug/bed remain v7 (v8 sits sink below the floor; not fixed by request).

## Which model per shot (v7 vs v8) - READY TO MERGE PR #57
| Pose / angle | Model | Note |
|---|---|---|
| stand, walk (any yaw, incl. back / side / 3-4) | **v8** | 8-angle turnaround verified |
| grab cooler (flat supporting hand) | **v8** | `handN='flat'`, `palmN='down'` |
| kneel | **v8** | |
| fall, pure side (`faintBackAt`) incl. supine end pose | **v8** | torso stays in profile (no buttons/pocket to camera) in frames 5-6 of the test clip, so no switch to v7 was needed |
| fall / lie with the chest twisted to camera (`lieSide`) | v7 | v8 head/placement not signed off |
| sit on floor / chair, hug, hospital bed (`lieBed`) | **v7** | v8 pelvis sinks below the floor when sitting |
| close-up faces / expressions | v7 head (v8 reuses the v7 head) | |
Colours/shoes: v8 uses the same COL palette and the v7 sneaker size, but the v8 sneaker is new (collar, toe cap, laces). If a shot cuts v8 -> v7 on the same action, check the shoe at the cut.

## Muscle (medium) - actual numbers
Radius bumps (fraction of radius, at full flex +~35-45%): upper arm deltoid .14 + biceps/triceps .20, forearm skin .19, rolled sleeve .12, thigh .20 + .28 wide, calf .22. So max about +14-22% at rest (+~20-30% on a bent elbow/knee). On screen at normal zoom this reads as soft shaping, NOT clearly muscular; clearest on the forearm and calf at 3x. Not changed this round.
