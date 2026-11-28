# S07 Phase 2 — test frames notes (skeleton, NOT final)
Frames rendered locally (not committed): S07-2 @276.5, S07-5 @286.4, S07-6 @289.4/291.5, S07-7 @298.0, S07-9 @306.8.
Build: `build/build_s07_test.py` (writes html, do not commit). Render: `qa/render_s07_test.js`.

## Known problems
- S07-2: Oat's hand still reads as arm/hand across the torso (hNr [66,40] crosses the arm); Oat is cropped at the left edge. Ghost chip (blue + red strike) not yet verified with a close crop.
- S07-6: raised hand at 289.4–291.5 still reads near the chest/knee; "half-raised hand" pose needs a different hand target or a different shot framing. Timing of the gesture inside B29 not yet verified with a waveform.
- S07-7: no Natee reflection (OK); Natee is small and faint in the shadow pocket; silhouettes look like plain busts (no stick legs, no hat-like heads seen).
- S07-9: Ton wide of face/subtitle OK; Natee not yet in frame at 306.8.
- ms bench shot 9 (RS 1.5, software Chromium, 60 frames): avg 124 ms, p95 171, max 511 — far over the 33 ms budget. Needs caching work; not solved.
- `passer()` corridor silhouette added but not visually checked. B30 waveform check not done.
