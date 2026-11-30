# EP.03 S01 + S02 — progress

| Scene | Shots | Length | Status |
|---|---|---|---|
| S01 ตีสองสี่สิบ | 1-5 | 20.000 s, 1080x1920, 30 fps (600 frames, ffprobe) | done — `nwbu_ep03_s01_silent_v1.mp4` |
| S02 ล้ม | 1-7 | 30.000 s, 1080x1920, 30 fps | done — `nwbu_ep03_s02_silent_v2.mp4` (v2: guard silhouette rebuilt from the v8 module, boxy cap head, belt torch+keys; only shot 7 re-rendered and spliced) |

Subtitles = EP.02 caption style (`drawSub` in `src/common.js`, same as S05/S06): S01 inner voice "อีกนิดเดียว" 10.0-12.27 (#FF9A7A). S02 guard "คุณ! คุณ!" 27.5-29.07 (#B8B8C8). No bracket labels.
Mp4 files are in /mnt/project-files/ep03/ (not committed).

## S01 notes
- Set (`src/office.js`): night office, city window, half-dead ceiling lights, desk with laptop/mouse/papers/empty cups/empty noodle cup, wall clock 02:40 (second hand ticks 1 Hz; no light flicker).
- Model: v7 `sitChair` on the `chairOffice` prop for every shot (seated, small motion). Hands: scene-level presets `keys` / `mouseH` (negative curl = fingers bend down onto the keys; module untouched).
- On-screen text (defaults from the prompt): chat header "หัวหน้า" + bubble "พรุ่งนี้เช้าต้องส่ง" + "02:40" timestamp. Header name is my addition to read as a boss chat — change if unwanted.
- Shot 1 sweat drop falls in slow motion (0.3-2.7 s) and splashes on the keys; tremor grows then freezes at 2.75 s.

## Known weak points (S01)
- Laptop screen is a skewed quad (cheat perspective), not a real 3D laptop.
- Arms reach the keys/mouse almost straight (reach limit of the module); shot 5 mouse hand is stiff.
- Sleeve wipe (shot 3) crosses the brow/forehead; eyes and mouth stay visible.
- Shock face uses the module mouth (small round "oh").

## S02 notes
- Shots (scene s): 0 / 3 / 8 / 12 / 16 / 22 / 26. Impact at 19.2; 19.2-21.2 verified from the mp4: only the cup region (x 764-1080, y 1163-1232 px) differs, cups settle by ~21.15 s, everything else is frame-identical.
- Models: shot 1 v7 sitChair blended to v7 `grab`, switched to v8 at 2.3 s (same state); 2 v8 pure-side walk, waist-up, tunnel vignette closes slowly; 4 v8 grab with a scene-level finger-release preset (`slideG`, pinky first, thumb last); 5 v8 `faintBackAt` (pure side every frame, chest never toward camera; starts from the crouch that shot 4 ends on); 6/7 v7 `lieBed` on the floor (no bed). The prompt's shot-5/6 "v7" vs the later "falls = v8" rule conflicted: used v8 for the fall, v7 for the lying pose.
- Shot 3 POV: blur + hue shift + two ghost images + slow sine warp (<=0.3 Hz, no luminance flicker).
- Cups: own clear plastic cups on a tray bolted to the cooler (the prop's built-in cup holder is turned off); they spill during the fall and roll under a deterministic integrator.
- Guard = flat silhouette + flashlight beam (additive, soft, kept off the face so it stays readable).

## Known weak points (S02)
- Shot 6/7 "high angle" is the side-view module on a perspective floor, not a true top view; chest shows slightly to camera in the lying pose.
- Shot 7 guard silhouette is a stick-like figure; his run cycle is simple.
- Shot 4 hand is in front of the cooler panel (near-side arm), thumb is tucked but still reads like a hook; fingers release one by one but there is no finger-level detail on the cooler edge.
- Shot 2 walk is the simple ankle-target gait (stiff arms); neck/chin outline artifact of the v7 profile head is visible in close shots.
- Cooler prop is front-on while the person is pure profile (module design).
