#!/usr/bin/env python3
"""Build ep10/build/stranded_ep10_stage7.html (scenes 1-7 built) — same mechanism as build_stage6.py / build_stage5.py / ...

build_stage6.py is read as text; a block of stage-7 patches (PATCH7) is inserted after stage 6's patches (the same marker, so PATCH5 then PATCH6 run first), then it is run. Every patch must match
exactly once, else the build stops. engine/, reference/ and test/ are never modified; stage 1-6 html and scripts are never overwritten. Run from the repo root:
    python3 ep10/build/build_stage7.py
Scenes 1-6 (src/scene1-6.js, src/sleeper.js, their SFX, CAPTIONS_EMB, AUDIO_B64) are used unchanged. src/scene7.js is spliced in after scene6.js; rows 7a-7e replace the scene 7 placeholder;
SFX_sleeper_groan_1 @167.50 (new file, -12 dB under the speech peak) and SFX_deep_pulse_1 @179.04 (same file/key as scene 2's @49.78, -16 dB: embedded once, a second plan entry) join the RNS9
list. BUILT_SCENES = 7.
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
s6 = (HERE / 'build_stage6.py').read_text(encoding='utf-8')

PATCH7 = r'''
# ======== stage 7 patches (applied to the stage-2 text after stage 5's and stage 6's patches) ========
sub("'ep10/build/stranded_ep10_stage6.html'\", 'OUT')", "'ep10/build/stranded_ep10_stage7.html'\", 'OUT')", 'S7 OUT')
sub("· stage 6 (scenes 1–6)</title>'", "· stage 7 (scenes 1–7)</title>'", 'S7 title')
sub("'\"const BUILT_SCENES = 6;\"'", "'\"const BUILT_SCENES = 7;\"'", 'S7 BUILT_SCENES')
sub("recName = `stranded_ep10_stage6.${ext}`\\\"", "recName = `stranded_ep10_stage7.${ext}`\\\"", 'S7 export name')
sub("buildEp50Art(); buildEp60Art();", "buildEp50Art(); buildEp60Art(); buildEp70Art();", 'S7 art hook')
sub("# stage 6: scene 6 @138.45\\n}\"", "# stage 6: scene 6 @138.45\\n    'SFX_sleeper_groan_1': ROOT / 'ep10/audio/sfx/SFX_sleeper_groan_1.opus',   # stage 7: scene 7 @167.50\\n}\"", 'S7 SFX dict')
sub("SFX_step_heavy_2: -12 },\"", "SFX_step_heavy_2: -12, SFX_sleeper_groan_1: -12 },\"", 'S7 relPeakDb')
sub("['SFX_step_heavy_2', 138.45]],\"", "['SFX_step_heavy_2', 138.45], ['SFX_sleeper_groan_1', 167.50], ['SFX_deep_pulse_1', 179.04]],\"", 'S7 plan')
sub("SFX_step_heavy_2: { pan: 0, gainDb: 0 } },\"", "SFX_step_heavy_2: { pan: 0, gainDb: 0 }, SFX_sleeper_groan_1: { pan: 0, gainDb: 0 } },\"", 'S7 cfg')
sub("SFX_step_heavy_2: 1 } };\"", "SFX_step_heavy_2: 1, SFX_sleeper_groan_1: 1 } };\"", 'S7 restart flag')
sub("  ...SHOTS60,\\n  ...SS10.slice(6).map((s, i) => ({ t0: s, t1: i + 7 < SS10.length ? SS10[i + 7] : VOICE_END10, n: `${i + 7}p placeholder scene ${i + 7}`, f: t => ph10(t, 'ฉาก ' + (i + 7), SCENE_NAMES[i + 6]) })),",
    "  ...SHOTS60,\\n  ...SHOTS70,\\n  ...SS10.slice(7).map((s, i) => ({ t0: s, t1: i + 8 < SS10.length ? SS10[i + 8] : VOICE_END10, n: `${i + 8}p placeholder scene ${i + 8}`, f: t => ph10(t, 'ฉาก ' + (i + 8), SCENE_NAMES[i + 7]) })),", 'S7 placeholder row')
sub("(HERE / 'src/scene6.js').read_text(encoding='utf-8') + '\\n' + MARK, 'splice scene2.js + scene3.js + scene4.js + scene5.js + sleeper.js + scene6.js')", "(HERE / 'src/scene6.js').read_text(encoding='utf-8') + '\\n' + (HERE / 'src/scene7.js').read_text(encoding='utf-8') + '\\n' + MARK, 'splice scene2.js + scene3.js + scene4.js + scene5.js + sleeper.js + scene6.js + scene7.js')", 'S7 splice')
'''

def rep(text, a, b, what):
    if text.count(a) != 1:
        sys.exit('STAGE7 PATCH FAILED (%s): %d' % (what, text.count(a)))
    return text.replace(a, b)

s6 = rep(s6, r"""PATCH6 + '\\\\n' + MARK5)""", r"""PATCH6 + '\\\\n' + PATCH7 + '\\\\n' + MARK5)""", 'stage-6 insert point')
s6 = rep(s6, r"""repr(PATCH6) + "\\n" + s4'""", r"""repr(PATCH6) + "\\nPATCH7 = " + repr(PATCH7) + "\\n" + s4'""", 'stage-6 inner exec')
s6 = rep(s6, 'exec(compile("PATCH6 = " + repr(PATCH6) + "\\n" + s5,', 'exec(compile("PATCH7 = " + repr(PATCH7) + "\\nPATCH6 = " + repr(PATCH6) + "\\n" + s5,', 'stage-6 final exec')
exec(compile("PATCH7 = " + repr(PATCH7) + "\n" + s6, str(HERE / 'build_stage6.py'), 'exec'), {'__file__': str(HERE / 'build_stage6.py'), '__name__': '__main__'})
