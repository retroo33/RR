# EP.03 S05 + S06 — progress

Both scenes finished (render v2: S05-2, S05-4, S06-3/4/5 reworked; mp4 `*_v2.mp4`). Rebuild: `NODE_PATH=$(npm root -g) node qa/render.js <s05|s06> video out.mp4` (frames mode: `... frames <dir> t1,t2`).

| Scene | Shots | Length | Status |
|---|---|---|---|
| S05 stairwell | 1-8 | 40.000 s, 1080x1920, 30 fps | done |
| S06 next morning | 1-6 | 25.000 s, 1080x1920, 30 fps | done |

Subtitle starts (scene seconds): S05 inner voice 28.0-31.47 "เท่านี้… ยังไม่พออีกเหรอ" (#FF9A7A) · S06 nurse 4.3-7.15 "คุณนที! ยังไม่ได้ออกนะคะ!" (#8ED1C6, small) · S06 inner voice 15.0-16.31 "ยังไม่พอ" (#FF9A7A) · end-card 22.0-25.0 "EP.04 — (ชื่อชั่วคราว)".
S05 silence 24.0-26.0 verified frame-identical (0 px differ). Lift ding 18.0 / paper SFX / music M2 = audio mix, not in the picture.
mp4 files are in /mnt/project-files/ep03/ (not committed).

## Known weak points
- S05-1 walk is a simple ankle-target gait (stiff arms); S05-2 arms read as a wide grip on the rail.
- S05-7 high angle: figure is the side-view module scaled down on a flat platform, not a true top view.
- S05-8 insert: hand/fist is drawn in the scene (no module hand), cartoony.
- S06-3 ends almost fully white by design (bloom), figure faint at the end.
- S06 eyes "red" not drawn (no module support); shirt used from S06-2 on (nurse line implies he dressed himself).
- Cast shadows/rim light are scene overlays of the real module silhouette.
