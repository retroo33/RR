# S03 full render v1 (silent, 93.00–135.00)

- Video: `video/nwbu_ep02_s03_v1_silent_1080.mp4` — 1080×1920, 30 fps, 1260 frames = 42.00 s, 11.4 MB. Render time ≈ 3 min 01 s (+ ≈ 1 min 51 s bench).
- Samples every 5 s: `frames/samples_s03_every5s.png`; joint zooms: `frames/s03_zoom/` (shots 1, 2, 3, 6, 8; shot 1 also Ton).
- ms/frame (same machine as S01 baseline 71 ms avg): avg 84.8, p95 111; heaviest S03-4 (102 avg, soft background offscreen) and S03-5 (96). Bench: `qa/bench_s03_final_rs1.5.json`. Not cached further; render-only pipeline.
- Source: `src/s03.js`, `src/office_shared.js`, build `build/build_s03_test.py` (built HTML not committed).

## Not done / limitations
- On-screen texts are placeholder blocks; no SFX; no audio in this file.
- S03-2: hand reaches near stack corner/laptop top (arm reach limit).
- S03-3: foreground pile hides lower face by design; eyes visible.
- S03-8: sit-down has a short crouch before seat contact (~128.8); brief ghosting of fading slabs 127.9–128.4 during camera blend.
- S03-7: team behind glass overlaps the faint reflection.
- Character modules, ep01/, build_audio.py, template/, ep02/audio/ untouched.
