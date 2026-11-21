#!/usr/bin/env python3
"""Build ep10/build/stranded_ep10_stage2.html (scene 1 + scene 2 built) — same mechanism as build_stage1.py.

build_stage1.py is read as text and run with a handful of exact-text patches (each must match exactly once, else the build stops);
engine/ and reference/ are never modified, stage 1's html / script are never overwritten. Run from the repo root:
    python3 ep10/build/build_stage2.py
Scene 1 (src/scene1.js, its three SFX, CAPTIONS_EMB, AUDIO_B64) is used unchanged; src/scene2.js is spliced in and rows 2a-2d replace the scene 2 placeholder.
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
s1 = (HERE / 'build_stage1.py').read_text(encoding='utf-8')


def sub(old, new, what):
    global s1
    n = s1.count(old)
    if n != 1:
        sys.exit(f'STAGE2 PATCH FAILED ({what}): expected 1 match, found {n}')
    s1 = s1.replace(old, new)


# ---- output + SFX list (scene 1's three stay as they are; one new, key SFX_deep_pulse_1) ----
sub("OUT = ROOT / 'ep10/build/stranded_ep10_stage1.html'", "OUT = ROOT / 'ep10/build/stranded_ep10_stage2.html'", 'OUT')
sub("    'SFX_old_lights_1': ROOT / 'ep10/audio/sfx/SFX_old_lights_1.opus',\n}", "    'SFX_old_lights_1': ROOT / 'ep10/audio/sfx/SFX_old_lights_1.opus',\n    'SFX_deep_pulse_1': ROOT / 'ep10/audio/sfx/SFX_deep_pulse_1.opus',   # stage 2: scene 2 @49.78\n}", 'SFX dict')
sub("SFX_old_lights_1: -12 },", "SFX_old_lights_1: -12, SFX_deep_pulse_1: -16 },", 'relPeakDb')
sub("['SFX_old_lights_1', 14.83]],", "['SFX_old_lights_1', 14.83], ['SFX_deep_pulse_1', 49.78]],", 'plan')
sub("SFX_old_lights_1: { pan: 0, gainDb: 0 } },", "SFX_old_lights_1: { pan: 0, gainDb: 0 }, SFX_deep_pulse_1: { pan: 0, gainDb: 0 } },", 'cfg')
sub("SFX_old_lights_1: 1 } };", "SFX_old_lights_1: 1, SFX_deep_pulse_1: 1 } };", 'sleeper flag')
# ---- identity ----
sub("'<title>Stranded EP.10 — The Lower Gate · stage 1 (scene 1)</title>'", "'<title>Stranded EP.10 — The Lower Gate · stage 2 (scenes 1–2)</title>'", 'title')
sub('"const BUILT_SCENES = 1;"', '"const BUILT_SCENES = 2;"', 'BUILT_SCENES')
sub("recName = `stranded_ep10_stage1.${ext}`\"", "recName = `stranded_ep10_stage2.${ext}`\"", 'export name')
sub("buildEp9Art(); buildEp10Art();   // EP.10 stage 1 corridor art + EP.9 + EP.8'", "buildEp9Art(); buildEp10Art(); buildEp20Art();   // EP.10 stage 1 corridor art + stage 2 door art + EP.9 + EP.8'", 'art hook')

# ---- scene text: scene1.js unchanged except the scene 2 placeholder row, scene2.js spliced in before the placeholders ----
OLD_PH = "  ...SS10.slice(1).map((s, i) => ({ t0: s, t1: i + 2 < SS10.length ? SS10[i + 2] : VOICE_END10, n: `${i + 2}p placeholder scene ${i + 2}`, f: t => ph10(t, 'ฉาก ' + (i + 2), SCENE_NAMES[i + 1]) })),"
NEW_PH = "  ...SHOTS20,\n  ...SS10.slice(2).map((s, i) => ({ t0: s, t1: i + 3 < SS10.length ? SS10[i + 3] : VOICE_END10, n: `${i + 3}p placeholder scene ${i + 3}`, f: t => ph10(t, 'ฉาก ' + (i + 3), SCENE_NAMES[i + 2]) })),"
MARK = "/* ---------- placeholders for scenes 2–9 and the end card ---------- */"


def compose():
    t = (HERE / 'src/scene1.js').read_text(encoding='utf-8')
    for old, new, w in [(OLD_PH, NEW_PH, 'scene 2 placeholder row'), (MARK, (HERE / 'src/scene2.js').read_text(encoding='utf-8') + '\n' + MARK, 'splice scene2.js')]:
        if t.count(old) != 1:
            sys.exit(f'STAGE2 PATCH FAILED ({w}): expected 1 match, found {t.count(old)}')
        t = t.replace(old, new)
    return t


sub("SCENE.read_text(encoding='utf-8')", "compose_scene()", 'scene text')
exec(compile(s1, str(HERE / 'build_stage1.py'), 'exec'), {'__file__': str(HERE / 'build_stage1.py'), '__name__': '__main__', 'compose_scene': compose})
