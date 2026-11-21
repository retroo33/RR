#!/usr/bin/env python3
"""Build ep10/build/stranded_ep10_stage3.html (scenes 1-3 built) — same mechanism as build_stage2.py / build_stage1.py.

build_stage2.py is read as text and run with a handful of exact-text patches (each must match exactly once, else the build stops);
engine/ and reference/ are never modified, stage 1 / 2 html and scripts are never overwritten. Run from the repo root:
    python3 ep10/build/build_stage3.py
Scenes 1-2 (src/scene1.js, src/scene2.js, their SFX, CAPTIONS_EMB, AUDIO_B64) are used unchanged; src/scene3.js is spliced in
after scene 2 and rows 3a-3d replace the scene 3 placeholder. Scene 3 has no SFX of its own (cue_table: none in 51.48-81.03).
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
s2 = (HERE / 'build_stage2.py').read_text(encoding='utf-8')


def sub(old, new, what):
    global s2
    n = s2.count(old)
    if n != 1:
        sys.exit(f'STAGE3 PATCH FAILED ({what}): expected 1 match, found {n}')
    s2 = s2.replace(old, new)


sub("'ep10/build/stranded_ep10_stage2.html'\", 'OUT')", "'ep10/build/stranded_ep10_stage3.html'\", 'OUT')", 'OUT')
sub("· stage 2 (scenes 1–2)</title>'", "· stage 3 (scenes 1–3)</title>'", 'title')
sub("'\"const BUILT_SCENES = 2;\"'", "'\"const BUILT_SCENES = 3;\"'", 'BUILT_SCENES')
sub("recName = `stranded_ep10_stage2.${ext}`\\\"", "recName = `stranded_ep10_stage3.${ext}`\\\"", 'export name')
sub("buildEp20Art();   // EP.10 stage 1 corridor art + stage 2 door art + EP.9 + EP.8'", "buildEp20Art(); buildEp30Art();   // EP.10 stage 1 corridor art + stage 2 door art + stage 3 room art + EP.9 + EP.8'", 'art hook')
# scene 3 placeholder row -> SHOTS30
sub("  ...SHOTS20,\\n  ...SS10.slice(2).map((s, i) => ({ t0: s, t1: i + 3 < SS10.length ? SS10[i + 3] : VOICE_END10, n: `${i + 3}p placeholder scene ${i + 3}`, f: t => ph10(t, 'ฉาก ' + (i + 3), SCENE_NAMES[i + 2]) })),",
    "  ...SHOTS20,\\n  ...SHOTS30,\\n  ...SS10.slice(3).map((s, i) => ({ t0: s, t1: i + 4 < SS10.length ? SS10[i + 4] : VOICE_END10, n: `${i + 4}p placeholder scene ${i + 4}`, f: t => ph10(t, 'ฉาก ' + (i + 4), SCENE_NAMES[i + 3]) })),", 'placeholder row')
sub("(HERE / 'src/scene2.js').read_text(encoding='utf-8') + '\\n' + MARK, 'splice scene2.js')", "(HERE / 'src/scene2.js').read_text(encoding='utf-8') + '\\n' + (HERE / 'src/scene3.js').read_text(encoding='utf-8') + '\\n' + MARK, 'splice scene2.js + scene3.js')", 'splice')

exec(compile(s2, str(HERE / 'build_stage2.py'), 'exec'), {'__file__': str(HERE / 'build_stage2.py'), '__name__': '__main__'})
