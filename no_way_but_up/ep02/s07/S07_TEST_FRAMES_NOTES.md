# S07 Phase 2 round 2 - test frames notes (skeleton, NOT final)
Frames (local, not committed): S07-2 @277.5, S07-6 @289.4, S07-7 @298.0, S07-9 @306.8.

## Done this round
- S07-9: z 1.15, both Natee (left) and Ton (right) in frame, faces/hands clear of subtitle. Natee is a cached colour sprite until 309.8, live for N7 (plan a).
- S07-2: Oat not cropped, arms down (no hand across torso), hands above the subtitle band. Ghost chip (blue, red strike) read in a close crop: readable but small, because the screen is foreshortened.
- S07-6: half-raised open hand forward at chest height (hand target 96,20), above the subtitle, clear of the face. NOTE card 0.2 said k<=.5; this uses a more forward target.
- S07-7: Natee clearer (lighter shadow pocket + soft light rim), no figure reflection.
- Big caches are now blitted only for the visible camera rect.
- Waveform: S07_narr_4 speech ends 7.145 s into a 7.314 s file (cue end 301.55); S07_ton_1 speech ends 4.288 s (T4 ends ~308.96). Cut 7->8 at 301.67 is clear. Word-level timing of the raised hand inside B29 is still an estimate.

## Not done / known
- ms shot 9 (RS 1.5, software Chromium): avg ~129, p95 ~161 (target <=80). Sprite plan (a) + visible-rect blit did not move it; the cost is elsewhere (engine post-process / LOOKS bloom or live-character draw) and is not found yet.
- passer() (corridor silhouette) only visible when it is in the crop; not confirmed in any frame yet.
- S07-1/3/4/8/10 are black placeholders.
