# NATEE v8 (prototype status)
Files: `body3d.js` (torso/pelvis lofts, legs, 3-piece shoes, arm3d arms, v7 head by nearest view, `fromV7(st)` converter), uses `../natee_v7/arm3d.js`. v6b/v7 untouched except additive exports (`eye, brow, getE, drawHeadOnly, HK, capSub, ...`).
Use: `NATEE8BODY.draw(c,x,floorY,sc,{yaw})` turnaround; `NATEE8BODY.drawPoseF(c,x,floorY,sc,v7state,{yaw})` any v7 pose. `NATEE8_MUSCLE = 0|1` toggles muscle profiles.
QA: `qa/render_body.js` (sheets), `qa/render_clip.js` (6 s test clip; mp4 is not committed), regress `../natee_v7/qa/regress_v6b.js` must print 0.
Known issues: sitting poses sink the pelvis below the floor; lieSide head/placement unverified; sleeve chain segments show faint ridges; mouth decal missing from the v7 head in v8 views is not an issue of v7 (head drawn by v7) but the profile mouth is small; shoe heel counter only drawn from behind.
