# EP.02 text pass (approved on-screen text)

Texts: S03-7 schedule `10:00 ทีมต้น / 13:00 ทีมฟ้า / 15:00 ทีมโอ๊ต` · S06 button `อัปโหลด`, toast `อัปโหลดสำเร็จ ✓`, headers `ชื่อไฟล์ / ผู้ส่ง / เวลา` (sender column empty) · S07 cover `สรุปผลงานประจำไตรมาส`, maker chip `โอ๊ต` (+ `ผู้จัดทำ`) · S08 wall notes goals 3/4/5 (readable), all other notes strokes only, end-card `EP.03 — ยังไม่พอ`.
Config: subtitle colours ton #8FBF8A, fah #B79AE0, oat #E26F8F, inner #FF9A7A; `pending` no longer lists names/colours/EP.03 end-card. `build/captions_*` patched by colour/note only (cue times, texts, files, scene_starts, duration identical; build_audio not run, mp3 untouched).

## Renders (silent; mp4 kept out of git, in project files `ep02_text_pass/`)
| Scene | Output | Re-rendered range (s) | Frames |
|---|---|---|---|
| S03 | nwbu_ep02_s03_v2_silent_1080.mp4 | 111.733–134.433 (GOP-aligned, spliced into v1) | 1260 = v1 |
| S06 | nwbu_ep02_s05_s06_silent_v5.mp4 | 226.333–255.000 (GOP-aligned, spliced into v4) | 2460 = v4 |
| S07 | nwbu_ep02_s07_v2_silent_1080.mp4 | 268–320 full scene | 1560 |
| S08 | nwbu_ep02_s08_v2_silent_1080.mp4 | 320–366 full scene | 1380 = v1 |

Splice: `text_pass/splice.py` (stream copy of untouched GOPs, new ranges start/end on base keyframes; no frame duplicated or dropped; PTS step 1/30 s everywhere).
Test frames: `text_pass/frames/*.jpg`.
