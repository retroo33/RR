# EP.03 S03 + S04 — progress

| Scene | Shots | Length | Status |
|---|---|---|---|
| S03 เพดานสีขาว | 1-6 | 30.000 s, 1080x1920, 30 fps (900 frames, ffprobe) | done — `nwbu_ep03_s03_silent_v1.mp4` |
| S04 ข้อความที่ไม่ถามอะไร | 1-7 | 30.000 s, 1080x1920, 30 fps (900 frames, ffprobe) | done — `nwbu_ep03_s04_silent_v2.mp4` (v2: only shot 3 re-rendered and spliced — whole bed in frame, raised back section, pillow 35%x9%, body shadow, near hand holds phone at the chest; shots 1/6/7 still use the flat-bed state of v1) |

Mp4 files are in /mnt/project-files/ep03/ (not committed). Stills: `frames/s03_stills_8.jpg`, `frames/s04_stills_8.jpg`.
Render: `NODE_PATH=$(npm root -g) node qa/render.js <s03|s04> video build/out.mp4` (frames / bench modes as in S05/S06). ~20 ms/frame.

## Subtitles (scene seconds; `drawSub` in src/common.js = EP.02 style, no labels)
- S03: inner voice "… ที่ไหน" 6.5-7.81 (#FF9A7A) · nurse "พักก่อนนะคะ หมอบอกห้ามทำงาน" 16.0-19.47 (#8ED1C6)
- S04: inner voice "ไม่มีใครถามเลย…" 9.5-11.54 (#FF9A7A) · Natee "ครับแม่… สบายดีครับ" 22.4-25.64 (#FFFFFF) · mom "ได้ข่าวว่าลูกได้ผลงานดี แม่ภูมิใจนะ" 26.1-29.97 (#F4C27A), small (36 px) at y=.90 H, same style otherwise
- Cues in the picture: S03 phone buzz starts at 25.0 (shot 6 start). S04: boss message pops at 4.3, typing 8.0-12.9 (type / hold / delete / retype / thumb hovers), call screen buzzing from 18.0. Audio SFX themselves are in the mix, not here.

## S03 notes
- Shots: 0 / 5 / 10 / 15 / 21 / 25. Set = `src/room.js` (pale room, teal wainscot, small dark window, curtain at left edge, monitor with slow ECG trace, bedside table, v7 `lieBed` on the hospital-bed prop, IV tube rerouted by the scene along the lower mattress edge so it never crosses the face).
- Shot 1: hall ceiling in perspective, light panels pass at 0.52 Hz; measured whole-frame luminance swing 4.3 % p-p (limit 5 %).
- Shot 4: cut-in on the bill (sheet large: header "ใบสรุปค่ารักษา", last line "รวม 38,420 บาท", number biggest), nurse = sleeve + hand only, then Natee's profile with a flat nurse silhouette at the table (no face).
- Shot 5: extreme close-up of the eye; "38,420" reflected in both eyes; reddening overlay (module has no red-eye state).
- Shot 6: cut to the screen first (boss name only, no extra text), then the phone on the table buzzing.
- Models: v7 only (lying/still), no v8 — nothing walks or turns except the head turn in shot 3 (`dir` .95 -> -.75, v7 yaw).

## S04 notes
- Shots: 0 / 4 / 8 / 13 / 18 / 22 / 26. Night room: lamp over the bed head (warm cone) + monitor glow. Bed is moved to x=700 and the table to x=720 (S03 has the bed at 560, table at 840) so the free hand reaches the phone; reachErr max 0.3 unit (<1 px).
- Phone grip = scene-level drawing (back of the phone seen from the side + `grip` hand preset); no module hand pose exists for phone.
- `smallSmile` is not in v7: override = `forcedSmile` + `tear 1` + `stream` (tear drops drawn).
- Shot 6: far hand holds phone at the ear (phone is hidden behind the head), near hand (the one with the IV) wipes the eye/cheek for ~0.5 s from the very start of the shot.
- On-screen texts = prompt defaults: boss chat "พรุ่งนี้เช้าเข้าได้ไหม", typed "ไม่ไหวครับ" -> delete -> "ได้ครับ", call name "แม่". The chat header "หัวหน้า" is my addition (same as S01).

## Known weak points
- S03-1 near light panels are large pale rectangles; only a blanket edge shows at the bottom (no stretcher rails — they read as stray lines).
- Lying pose = module rotated 80 deg: the face reads as turned toward camera, not a true profile of someone lying on his back; shot 2 eyes look up via the look vector.
- S03-3 head turn uses yaw blend, body widens slightly while turning.
- S04-6 the wiping arm briefly covers the lower-right part of the face (~0.4 s): unavoidable for a face wipe, eyes/mouth stay mostly visible.
- Tear streams are drawn as the module's white drops/tracks — heavy in S04-7 close-up.
- S04-4/5 the thumb/fingers are flat tan capsules (cartoon), not module hands.
- S04-1 the hand reaches a closed fist; the phone appears in it at the grasp.
