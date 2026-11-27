# NWBU EP.01 — final picture (S01–S09 on one timeline, silent, no grade)

Output: `nwbu_ep01_picture_v1.mp4` — 1080x1920, 30 fps, 185.200 s (5556 frames), H.264 yuv420p, no audio, 59.7 MB. Encode: JPEG q.95 frames -> x264 `-preset veryfast -crf 22 -g 30` (crf 22 = same quality as the stage previews; crf 16 gave ~500 MB). Subtitles are burned in as in the stage previews (engine export always draws them). No title / end card / extra on-screen text.

## Files (all new; nothing existing edited)
| file | what |
|---|---|
| `build_final_picture.py` | builds `nwbu_ep01_final_picture.html`: engine copy + same patches as the stage builders; SHOTS and LOOKS rows copied verbatim from the five stage pages (black placeholders dropped); scene code asserted to be inside its stage page; only changes vs stage pages: BUILT_SCENES 8->9 (timeline UI), in-memory `S68_ROOM` export for S09 (as in build_s79). |
| `render_final.js` | `frames` / `video` / `stats` / `diff` (final page vs stage page pixel diff). |
| `qa_final_picture.py` | luma per frame, seam sheets, grade test. |
| `mux_final.py` | NOT run. `python3 mux_final.py <mix.wav>` -> `nwbu_ep01_final_v1.mp4`. Grade B values in `GRADE_VF` at the top, `GRADE=off` / `--grade off` = picture stream-copied. |
| `qa/` | `seams_1.png` (22, 40, 56, 77.6), `seams_2.png` (96.6, 120.6, 142.6, 164.6), each seam t-0.3 / t / t+0.3; `grade_test.png`; reports. |

## Method
One combined page, no ffmpeg dissolve: the engine's own dissolve (cutHalf7, 0.3 s) now has the real next shot instead of a black placeholder. Each scene module keeps its own background cache (S25/S68 per mode), so switching scenes needs no extra handling; S08->S09 share the room cache in `morning` mode (no rebuild at 164.6). Render: 4 parallel Chromium workers (1389 frames each, rs 1.5), ~275 s wall each on 4 cores (~5.6 min of rendering for the episode incl. encode), chunks joined with ffmpeg concat (-c copy, GOP 30 at each chunk start).

## Checks (numbers only)
1. Mid-scene pixel diff final page vs stage page (captions off, rs 1.5, same t): S01 14.0, S02 31.5, S03 49.0, S04 66.0, S05 90.0, S06 108.0, S07 133.0, S08 152.5, S09 175.0 -> **0 differing pixels in all 9** (`qa/pixel_diff_vs_stage_pages.jsonl`).
2. Seams: contact sheets above. Mean luma at t-0.3 / t / t+0.3: 22 s 158/158/158 · 40 s 149/130/114 · 56 s 119/119/120 · 77.6 s 117/119/120 · 96.6 s 120/113/105 · 120.6 s 122/128/138 · 142.6 s 130/129/130 · 164.6 s 147/136/129. No black frame at any seam.
3. S01->S02: dissolve is real (frames 21.7 / 22.0 / 22.3 show S01 -> blend -> S02). Luma stays 158 across it.
4. S09 fade: starts 183.3 (luma 142.8 -> 129 at 183.5 -> 83 at 183.8 -> 35.3 at 184.3). **It does not reach pure black: it stays at luma ~35 (Y, limited range; black = 16) from 184.3 to 185.2.** Same value in the stage preview `s79_stage1_S09_silent.mp4` (last frame YAVG 35.0): the black layer is drawn before the Soft Warm look's lift/haze/grain. Not changed (engine grade). Voice ends 183.02, fade starts after it.
5. Grade B test on frames 10 (S01), 50 (S03), 85 (S05), 100 (S06), 150 (S08), 175 (S09): `qa/grade_test.png` (top before, bottom after). **Size problem:** `noise=alls=5:allf=t` + `-crf 17` costs ~7 MB/s: 5 s clip at S06 = 36.1 MB -> full episode ~1.3 GB (picture alone 59.7 MB; without the noise filter crf 17 = 3.0 MB / 5 s ≈ 112 MB total). Same clip with noise: crf 20 = 6.5 MB (~240 MB total), crf 23 = 1.2 MB (~45 MB total). Mux script kept exactly as specified (crf 17); decide crf/noise before running.
6. Frames: 5556, all decoded. Zero-luma frames outside the fade: 0. Darkest frame before 183.3: luma 98. Largest frame-to-frame luma jumps are the fade (≈6) and the 39.97–40.0 gold->blue look switch (5.6–6.0); full list in `qa/qa_final_picture_report.json`. Render time: see Method.

## Not done
- mux_final.py not run (no audio mixed in; PR #38 mix untouched). - No visual/motion judgement made.

## Update — mux_final.py (user decision 2026-11-27)
Grade B without noise (`GRAIN=off` default; `GRAIN=on` / `--grain on` adds `noise=alls=5:allf=t` after the grade), `-crf 18`, and `fade=t=out:st=183.3:d=1.0:color=black` appended as the last filter (only when the grade is on; `GRADE=off` still stream-copies the untouched picture). `nwbu_ep01_picture_v1.mp4` not touched.
Test on the last 10 s (175.2–185.2, same filters, fade start shifted to the clip time 8.1 s): fade starts 183.3 (YAVG 114), pure black (Y max 16 = limited-range black) from 184.33 to the last frame (YAVG 16.0, RGB max 2 in the last decoded frame). Size: 3.2–5.0 MB per 10 s over four samples (20, 100, 150, 175 s) -> about 71 MB video, about 75 MB with AAC 192k.

## Update — grade B-soft (user decision 2026-11-27)
`GRADE_VF` in mux_final.py is now B-soft: `colorbalance=rs=-0.03:gs=0.01:bs=0.06:rh=0.06:gh=0.01:bh=-0.045,eq=contrast=1.04:saturation=0.97:brightness=0.015,vignette=PI/6` (no grain; fade-out unchanged). Comparison sheet: `qa/grade_test_v3.png` (top before, bottom after; frames 10, 50, 85, 100, 150, 175 s). `qa/grade_test.png` / `grade_test_v2.png` show the earlier grade B.
