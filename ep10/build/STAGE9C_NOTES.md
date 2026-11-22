# EP10 stage 9c: end card 2, line 3 "ติดตามเพื่อดู EP.11" -> "SEASON 1 · จบบริบูรณ์"

Files: `stranded_ep10_stage9c.html` (built by `build_stage9c.py` = stage 9b with `src/scene9b.js` replaced by `src/scene9c.js`), `frames/s9c_before_250.50.png` (before, stage 9b) and `frames/s9c_250.50.png` (after).

- Only change: `src/scene9c.js` line 193, `cardLines[2]` = `'SEASON 1 · จบบริบูรณ์'` (was `'ติดตามเพื่อดู EP.11'`). Colour (#9fd3ff), size (700 36px) and position (y=800) unchanged; text is inside the safe margins.
- Times unchanged: card 1 text 244.70, card 2 248.60, end 252.14. Scenes 1-9, captions, audio, SFX, sleeper.js, engine/, reference/ untouched.
- Console: 0 errors / 0 warnings on load + renderAt(250.5) for both 9b and 9c.
- Other "EP.11" in the repo: `src/scene9.js:152` and `src/scene9b.js:193` (old stage sources, read only), `stranded_ep10_stage9b.html` (1 line, the 9b copy) and earlier stage9 html. Not changed.
