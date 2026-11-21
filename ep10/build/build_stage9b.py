#!/usr/bin/env python3
"""Build ep10/build/stranded_ep10_stage9b.html (stage 9: scene 9 "หลังชน" 212.89-243.64 + the end card 243.64-252.14) = stage 8e + src/scene9b.js.

stranded_ep10_stage8e.html (and 1-8d) are read only, never overwritten. The 8e page is read as text and patched in memory (every patch must match exactly once, else the build stops):
  title / export name / BUILT_SCENES = 9 · scene-9 placeholder row -> SHOTS90 · end-card placeholder row -> SHOT_CARD10 · drawEndCards -> drawEndCard10 · src/scene9b.js spliced in right after SHOTS80.
No audio / SFX change (scene 9 has no SFX in the placement table; people's footsteps have no sound). Run from the repo root:
    python3 ep10/build/build_stage9b.py
"""
import sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
html = (HERE / 'stranded_ep10_stage8e.html').read_text(encoding='utf-8')
def sub(a, b, what):
    global html
    n = html.count(a)
    if n != 1:
        sys.exit('STAGE9B PATCH FAILED (%s): %r matched %d times (need exactly 1)' % (what, a[:90], n))
    html = html.replace(a, b)
sub('stage 8e (scenes 1–8)</title>', 'stage 9b (scenes 1–9 + end card)</title>', 'title')
sub('stranded_ep10_stage8e.${ext}', 'stranded_ep10_stage9b.${ext}', 'export name')
sub('const BUILT_SCENES = 8;', 'const BUILT_SCENES = 9;', 'BUILT_SCENES')
sub("  ...SS10.slice(8).map((s, i) => ({ t0: s, t1: i + 9 < SS10.length ? SS10[i + 9] : VOICE_END10, n: `${i + 9}p placeholder scene ${i + 9}`, f: t => ph10(t, 'ฉาก ' + (i + 9), SCENE_NAMES[i + 8]) })),",
    "  ...SHOTS90,", 'placeholder row')
sub("  { t0: VOICE_END10, t1: TOTAL10, n: 'card placeholder end card', f: t => ph10(t, 'การ์ดท้ายตอน', 'END TEXT · เรื่องสมมติ · สร้างด้วย AI') },", "  SHOT_CARD10,", 'card row')
sub("function drawEndCards(t) { return;   // EP10 stage 1: end card not built yet (placeholder shot)", "function drawEndCards(t) { drawEndCard10(t); return;   // EP10 stage 9: drawEndCard10 (src/scene9b.js); the EP.9 body below is dead code", 'drawEndCards')
sub('const CUT_H7 = {}, HARD8 = {};', 'const CUT_H7 = {}, HARD8 = {244.54: 1};', 'hard cut 244.54 (the screen is already black there: the fade is drawn by drawEndCard10 over the held shot)')
END8 = "f: t => ep10S8(t, 2) },\n];"
sub(END8, END8 + '\n' + (HERE / 'src/scene9b.js').read_text(encoding='utf-8'), 'splice scene9b.js')
(HERE / 'stranded_ep10_stage9b.html').write_text(html, encoding='utf-8')
print('wrote', HERE / 'stranded_ep10_stage9b.html', len(html))
