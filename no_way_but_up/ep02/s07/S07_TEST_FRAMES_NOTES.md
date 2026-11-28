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


## Round 3: shots 1, 3, 4, 8, 10 written (all 10 shots now coded)
- S07-1: Natee walks in with a cup (real module walk cycle, hand fixed at the cup) and stops beside a pulled-out chair; team = silhouettes. RISK: the module's walk cycle reads stiff / knee-high in 3 sampled phases (card risk "leg crossing"); no near-side object hides the legs. Fallback if the user rejects it: start the shot with him already standing.
- S07-3: face close (z 3.0, head .42), shock up 278.85-279.05, mouth closed, no blink; hands sit below the subtitle band.
- S07-4: Oat (live) presents with the far hand open toward the screen; boss silhouette nods twice; clap sprites (hands apart/together, alternating) only from 285.38 so barely visible.
- S07-8: face close, 3.00 s silent, one slow blink at ~303.25, light breathing 0.5 Hz at 5% depth, dust; no other motion.
- S07-10: face close with a 0.22 forced-smile bump at ~313.4, then at 317.8-319.85 the camera eases right/back while his eyes turn to the glass; last frame: head fully in frame at about x .25, y .5, glass + frame fill the rest.
- Hard cuts: the engine template dissolves every cut by default (cutHalf7); the build script now sets HARD8 for 285.55, 287.41, 301.67, 304.67 so the card's four hard cuts really are hard (frame at 285.45 no longer blends S07-5).
- passer (corridor silhouette): cut (level C); function left in the source but not called.
- Corner mismatch to know: the room is the oblique 2.5D layout, so S07-1 cannot show a "side of the table" camera with the near-side table hiding legs.

## Round 4 (user review of frames)
- S07-1: camera z 1.15, floor cut to the lower quarter; added a sixth shadow, two uneven empty chairs, Natee's own older brown chair, wall pillar with clock (no numerals) + air vent + notice plate, west-corner plant, bin kept, dust motes in the projector cone. Walk-cycle risk still open.
- S07-3/8/10: cached blurred background (glass, film, pillar, three blurred staff shadows behind the glass) + soft cool wall light + slow shaft + denser dust; S07-10 cross-fades back to the sharp room during the pan. Light breathing in S07-8 is still 0.5 Hz / 5%.
- S07-4: soft light wash and a faint shaft on the wall behind Oat (below the face, no flash).

## Round 5 - full silent render
- S07-1 now follows plan (a): starts with Natee standing beside the brown chair (x about .3 of frame), cup in hand, small weight shift, then looks down at the chair; no walk shown.
- Full render 268.00-320.00: 1560 frames, 30 fps, 1080x1920, RS 1.5, headless Chromium (software), 5 m 49 s wall time = about 224 ms per frame including JPEG grab and x264 encode. mp4 is 14.2 MB; not committed (project rule: no mp4 in PRs).
