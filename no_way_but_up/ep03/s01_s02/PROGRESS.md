# EP.03 S01 + S02 — progress

| Scene | Shots | Length | Status |
|---|---|---|---|
| S01 ตีสองสี่สิบ | 1-5 | 20.000 s, 1080x1920, 30 fps (600 frames, ffprobe) | done — `nwbu_ep03_s01_silent_v1.mp4` |
| S02 ล้ม | 1-7 | 30.000 s | see below |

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
