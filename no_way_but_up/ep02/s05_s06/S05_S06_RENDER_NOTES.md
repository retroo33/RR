# EP.02 S05+S06 — full silent render, round 2

- Video: 186.00–268.00 s = 82.00 s, 2460 frames, 720x1280, 30 fps, silent (mp4 23.5 MB, kept out of git; in project files `ep02_s05_s06_render1/`).
- Round-2 fixes: lamp head+beam aligned, fingers on keys, ceiling vents/panels/partitions/2nd far exit sign/floor reflection, temple massage + slow blink (eyes never closed), slump (head lower, far arm on desk, exhale sag), smile k=.26 + curved mouth + relaxed lids/brows, lift detail (panels, leaf seams/insets, rail, light strip, lit ▲▼ indicator, faint Natee reflection), S06-1/2/4 completed (mouse hand, cursor click ≈235.35, new row + tick toast, head-of-team flat silhouette, folder list with empty sender column; placeholder tokens only).
- Darkness layer cached as a sprite.
- Bench (headless cloud CPU, rs 1): avg 33.9 ms, p95 44.1, max 85.2; 1306/2460 frames over 33 ms. Still over budget on this container (S05-2/3 worst, ~40–42 ms avg); not optimised further yet.
- Not done / weak: S05-4 massage hand sits beside the head (IK elbow limits it); S05-3 pen and S05-7 wallet and S06-7 lobby only seen in the video, not stills-checked; silhouette is hand-drawn bust, not from the LEAD1 module; audio/subtitle sync not re-verified beyond cue timings.

## Round 3
- Lift reflection of Natee removed from all shots; S06-5/7 now show a real space beyond the doors (receding walls, floor lines, gold window glare / lobby glass doors).
- S05 coffee: per-cup level (full + faint steam on arrival, drains slowly, empty before the next cup lands; cup 4 empty by 208.4, before S05-5); empty = ring at the bowl bottom + a thin run on the side.
- Re-rendered 198–231 and 248–268, spliced into the earlier mp4 → `nwbu_ep02_s05_s06_silent_v2.mp4` (82.00 s, 2460 frames, project files only).

## Round 4 (concept change: no lift)
- S06-5 = concrete wall breaks open in 3 pulses (249.0/249.9/250.9), person-sized hole, rebar, debris away from Natee, dust, gold light. S06-6 = quiet small smile facing the opening (no reflection). S06-7 = one-colour silhouette flattened from the real Natee module pose (standBreath), slow drift + small sway toward/through the hole, shrinking, closes on a smooth gold light fade (264.8–267.7). Lift code removed from the build path (no reflection anywhere).
- Re-rendered 248–268 and spliced → `nwbu_ep02_s05_s06_silent_v3.mp4` (82.00 s, 2460 frames; project files only). Coffee levels per cup are included (round 3).
- Not re-benched after the concept change.

## Round 5
- S06-7 changed again: Natee stands still at the opening (real module, standBreath 3/4, waist-up, head y≈.40), slow breath, gold light on face/shoulder, dust motes drifting in the light, slow push-in 6.5 %, closing gold-light fade 265.40–267.90 (monotonic, no flicker). No silhouette, no walking. Re-rendered 255–268 and spliced → `nwbu_ep02_s05_s06_silent_v4.mp4` (82.00 s, 2460 frames; project files only).
