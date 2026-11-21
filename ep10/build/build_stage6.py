#!/usr/bin/env python3
"""Build ep10/build/stranded_ep10_stage6.html (scenes 1-6 built) — same mechanism as build_stage5.py / build_stage4.py / ...

build_stage5.py is read as text; a block of stage-6 patches (PATCH6) is inserted after stage 5's patches (the same marker, so PATCH5 runs first), then it is run. Every patch must match exactly
once, else the build stops. engine/, reference/ and test/ are never modified; stage 1-5 html and scripts are never overwritten. Run from the repo root:
    python3 ep10/build/build_stage6.py
Scenes 1-5 (src/scene1-5.js, their SFX, CAPTIONS_EMB, AUDIO_B64) are used unchanged. src/sleeper.js (the Sleeper module from test/sleeper_lab.html, in an IIFE) and src/scene6.js are spliced in after
scene5.js; rows 6a-6d replace the scene 6 placeholder; SFX_step_heavy_1 @136.05 and SFX_step_heavy_2 @138.45 (new, -12 dB under the speech peak) and a second SFX_breath_big_1 @135.25 (same
file/key as scene 5's @117.11, -14 dB) join the RNS9 list. BUILT_SCENES = 6.
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
s5 = (HERE / 'build_stage5.py').read_text(encoding='utf-8')

PATCH6 = r'''
# ======== stage 6 patches (applied to the stage-2 text after stage 5's patches) ========
sub("'ep10/build/stranded_ep10_stage5.html'\", 'OUT')", "'ep10/build/stranded_ep10_stage6.html'\", 'OUT')", 'S6 OUT')
sub("· stage 5 (scenes 1–5)</title>'", "· stage 6 (scenes 1–6)</title>'", 'S6 title')
sub("'\"const BUILT_SCENES = 5;\"'", "'\"const BUILT_SCENES = 6;\"'", 'S6 BUILT_SCENES')
sub("recName = `stranded_ep10_stage5.${ext}`\\\"", "recName = `stranded_ep10_stage6.${ext}`\\\"", 'S6 export name')
sub("buildEp30Art(); buildEp40Art(); buildEp50Art();", "buildEp30Art(); buildEp40Art(); buildEp50Art(); buildEp60Art();", 'S6 art hook')
sub("# stage 5: scene 5 @117.11\\n}\"", "# stage 5: scene 5 @117.11\\n    'SFX_step_heavy_1': ROOT / 'ep10/audio/sfx/SFX_step_heavy_1.opus',   # stage 6: scene 6 @136.05\\n    'SFX_step_heavy_2': ROOT / 'ep10/audio/sfx/SFX_step_heavy_2.opus',   # stage 6: scene 6 @138.45\\n}\"", 'S6 SFX dict')
sub("SFX_breath_big_1: -14 },\"", "SFX_breath_big_1: -14, SFX_step_heavy_1: -12, SFX_step_heavy_2: -12 },\"", 'S6 relPeakDb')
sub("['SFX_breath_big_1', 117.11]],\"", "['SFX_breath_big_1', 117.11], ['SFX_breath_big_1', 135.25], ['SFX_step_heavy_1', 136.05], ['SFX_step_heavy_2', 138.45]],\"", 'S6 plan')
sub("SFX_breath_big_1: { pan: 0, gainDb: 0 } },\"", "SFX_breath_big_1: { pan: 0, gainDb: 0 }, SFX_step_heavy_1: { pan: 0, gainDb: 0 }, SFX_step_heavy_2: { pan: 0, gainDb: 0 } },\"", 'S6 cfg')
sub("SFX_breath_big_1: 1 } };\"", "SFX_breath_big_1: 1, SFX_step_heavy_1: 1, SFX_step_heavy_2: 1 } };\"", 'S6 restart flag')
sub("  ...SHOTS50,\\n  ...SS10.slice(5).map((s, i) => ({ t0: s, t1: i + 6 < SS10.length ? SS10[i + 6] : VOICE_END10, n: `${i + 6}p placeholder scene ${i + 6}`, f: t => ph10(t, 'ฉาก ' + (i + 6), SCENE_NAMES[i + 5]) })),",
    "  ...SHOTS50,\\n  ...SHOTS60,\\n  ...SS10.slice(6).map((s, i) => ({ t0: s, t1: i + 7 < SS10.length ? SS10[i + 7] : VOICE_END10, n: `${i + 7}p placeholder scene ${i + 7}`, f: t => ph10(t, 'ฉาก ' + (i + 7), SCENE_NAMES[i + 6]) })),", 'S6 placeholder row')
sub("(HERE / 'src/scene5.js').read_text(encoding='utf-8') + '\\n' + MARK, 'splice scene2.js + scene3.js + scene4.js + scene5.js')", "(HERE / 'src/scene5.js').read_text(encoding='utf-8') + '\\n' + (HERE / 'src/sleeper.js').read_text(encoding='utf-8') + '\\n' + (HERE / 'src/scene6.js').read_text(encoding='utf-8') + '\\n' + MARK, 'splice scene2.js + scene3.js + scene4.js + scene5.js + sleeper.js + scene6.js')", 'S6 splice')
'''
A = "PATCH5 + '\\\\n' + MARK5)\\n\""
B = "PATCH5 + '\\\\n' + PATCH6 + '\\\\n' + MARK5)\\n\""
if s5.count(A) != 1:
    sys.exit('STAGE6 PATCH FAILED (stage-5 insert point): %d' % s5.count(A))
s5 = s5.replace(A, B)
C = '"PATCH5 = " + repr(PATCH5) + "\\n" + s4'
D = '"PATCH5 = " + repr(PATCH5) + "\\nPATCH6 = " + repr(PATCH6) + "\\n" + s4'
if s5.count(C) != 1:
    sys.exit('STAGE6 PATCH FAILED (stage-5 final exec): %d' % s5.count(C))
s5 = s5.replace(C, D)
exec(compile("PATCH6 = " + repr(PATCH6) + "\n" + s5, str(HERE / 'build_stage5.py'), 'exec'), {'__file__': str(HERE / 'build_stage5.py'), '__name__': '__main__'})
