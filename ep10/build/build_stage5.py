#!/usr/bin/env python3
"""Build ep10/build/stranded_ep10_stage5.html (scenes 1-5 built) — same mechanism as build_stage4.py / build_stage3.py / build_stage2.py.

build_stage4.py is read as text; its final exec() is replaced by: insert a block of stage-5 patches into the stage-3 text just before the same
exec(s2) marker (after stage 4's patches), then run it. Every patch must match exactly once, else the build stops. engine/ and reference/ are never
modified; stage 1-4 html and scripts are never overwritten. Run from the repo root:
    python3 ep10/build/build_stage5.py
Scenes 1-4 (src/scene1-4.js, their SFX, CAPTIONS_EMB, AUDIO_B64) are used unchanged. src/scene5.js is spliced in after scene4.js; rows 5a-5c replace the
scene 5 placeholder; SFX_gate_open_1 @111.61 and SFX_breath_big_1 @117.11 join the RNS9 SFX list (.opus, -14 dB under the speech peak).
(build_stage4.py re-writes src/scene4_res.js with identical bytes as a side effect.)
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
s4 = (HERE / 'build_stage4.py').read_text(encoding='utf-8')

PATCH5 = r'''
# ======== stage 5 patches (applied to the stage-2 text after stage 4's patches) ========
sub("'ep10/build/stranded_ep10_stage4.html'\", 'OUT')", "'ep10/build/stranded_ep10_stage5.html'\", 'OUT')", 'S5 OUT')
sub("· stage 4 (scenes 1–4)</title>'", "· stage 5 (scenes 1–5)</title>'", 'S5 title')
sub("'\"const BUILT_SCENES = 4;\"'", "'\"const BUILT_SCENES = 5;\"'", 'S5 BUILT_SCENES')
sub("recName = `stranded_ep10_stage4.${ext}`\\\"", "recName = `stranded_ep10_stage5.${ext}`\\\"", 'S5 export name')
sub("buildEp30Art(); buildEp40Art();", "buildEp30Art(); buildEp40Art(); buildEp50Art();", 'S5 art hook')
sub("# stage 4: scene 4 @81.53\\n}\"", "# stage 4: scene 4 @81.53\\n    'SFX_gate_open_1': ROOT / 'ep10/audio/sfx/SFX_gate_open_1.opus',   # stage 5: scene 5 @111.61\\n    'SFX_breath_big_1': ROOT / 'ep10/audio/sfx/SFX_breath_big_1.opus',   # stage 5: scene 5 @117.11\\n}\"", 'S5 SFX dict')
sub("SFX_terminal_1: -14 },\"", "SFX_terminal_1: -14, SFX_gate_open_1: -14, SFX_breath_big_1: -14 },\"", 'S5 relPeakDb')
sub("['SFX_terminal_1', 81.53]],\"", "['SFX_terminal_1', 81.53], ['SFX_gate_open_1', 111.61], ['SFX_breath_big_1', 117.11]],\"", 'S5 plan')
sub("SFX_terminal_1: { pan: 0, gainDb: 0 } },\"", "SFX_terminal_1: { pan: 0, gainDb: 0 }, SFX_gate_open_1: { pan: 0, gainDb: 0 }, SFX_breath_big_1: { pan: 0, gainDb: 0 } },\"", 'S5 cfg')
sub("SFX_terminal_1: 1 } };\"", "SFX_terminal_1: 1, SFX_gate_open_1: 1, SFX_breath_big_1: 1 } };\"", 'S5 restart flag')
sub("  ...SHOTS40,\\n  ...SS10.slice(4).map((s, i) => ({ t0: s, t1: i + 5 < SS10.length ? SS10[i + 5] : VOICE_END10, n: `${i + 5}p placeholder scene ${i + 5}`, f: t => ph10(t, 'ฉาก ' + (i + 5), SCENE_NAMES[i + 4]) })),",
    "  ...SHOTS40,\\n  ...SHOTS50,\\n  ...SS10.slice(5).map((s, i) => ({ t0: s, t1: i + 6 < SS10.length ? SS10[i + 6] : VOICE_END10, n: `${i + 6}p placeholder scene ${i + 6}`, f: t => ph10(t, 'ฉาก ' + (i + 6), SCENE_NAMES[i + 5]) })),", 'S5 placeholder row')
sub("(HERE / 'src/scene4.js').read_text(encoding='utf-8') + '\\n' + MARK, 'splice scene2.js + scene3.js + scene4.js')", "(HERE / 'src/scene4.js').read_text(encoding='utf-8') + '\\n' + (HERE / 'src/scene5.js').read_text(encoding='utf-8') + '\\n' + MARK, 'splice scene2.js + scene3.js + scene4.js + scene5.js')", 'S5 splice')
'''
END = "exec(compile(s3, str(HERE / 'build_stage3.py'), 'exec'), {'__file__': str(HERE / 'build_stage3.py'), '__name__': '__main__'})"
if s4.count(END) != 1:
    sys.exit('STAGE5 PATCH FAILED (final exec line): %d' % s4.count(END))
WRAP = ("MARK5 = \"exec(compile(s2, str(HERE / 'build_stage2.py'), 'exec')\"\n"
        "if s3.count(MARK5) != 1: sys.exit('STAGE5 PATCH FAILED (exec line)')\n"
        "s3 = s3.replace(MARK5, PATCH5 + '\\n' + MARK5)\n" + END)
s4 = s4.replace(END, WRAP)
exec(compile("PATCH5 = " + repr(PATCH5) + "\n" + s4, str(HERE / 'build_stage4.py'), 'exec'), {'__file__': str(HERE / 'build_stage4.py'), '__name__': '__main__'})
