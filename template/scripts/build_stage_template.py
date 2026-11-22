#!/usr/bin/env python3
"""TEMPLATE stage builder (patch chain). Copy this file to <story>/build/build_stageN.py for every new stage; NEVER edit an old stage file.
Mechanism (EP10 build_stage1..9c): stage 1 reads the engine template html as TEXT and applies exact-text patches; every later stage reads the PREVIOUS stage's html as text and patches it
(sub(a, b) must match exactly once, else the build stops). Old stage html/py/scene files are read-only; a fix after a merge = new stage id (9 -> 9b -> 9c).
Usage (from repo root): python3 <story>/build/build_stageN.py

VARIABLES TO CHANGE (fill the CONFIG block): PREV, THIS, STAGE_LABEL, BUILT_SCENES, scene file(s), new SFX (key -> file, time, relPeakDb), TOTAL seconds, scene names.
STRANDED-BOUND, found by grep in the originals: the literal strings matched in the title / `BUILT_SCENES` / `recName` / `N9 = { scene: [...] }` names / `const TOTAL = 261.66` (EP9 value, replaced by 252.14 in EP10 stage 1)
are the *engine template's* text (its last user was EP9) -> for a new story, stage 1 must re-read the engine and update these anchors (grep for them first: `grep -n "const TOTAL\|BUILT_SCENES\|recName\|MP3_MD5_ATTACHED" engine/...`).
"""
import sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
# ---------------- CONFIG ----------------
PREV, THIS = 'story_stage8.html', 'story_stage9.html'          # read-only previous page / page to write
PREV_LABEL, THIS_LABEL = 'stage 8 (scenes 1–8)', 'stage 9 (scenes 1–9)'   # text inside <title>
PREV_EXPORT, THIS_EXPORT = 'story_stage8', 'story_stage9'        # recording file name inside the page (recName)
SCENE_OLD, SCENE_NEW = None, 'src/scene9.js'                      # block to splice (None = splice before PLACEHOLDER_MARK)
PLACEHOLDER_MARK = None                                           # exact text of the placeholder row/marker that this stage replaces
# ----------------------------------------
html = (HERE / PREV).read_text(encoding='utf-8')
def sub(a, b, what):
    global html
    n = html.count(a)
    if n != 1: sys.exit('PATCH FAILED (%s): %r matched %d times (need exactly 1)' % (what, a[:90], n))
    html = html.replace(a, b)
sub(PREV_LABEL + '</title>', THIS_LABEL + '</title>', 'title')
sub(PREV_EXPORT + '.${ext}', THIS_EXPORT + '.${ext}', 'export name')
# sub('const BUILT_SCENES = 8;', 'const BUILT_SCENES = 9;', 'BUILT_SCENES')
# new SFX: add key to the SFX dict (build_stage1.py pattern), to RNS9.relPeakDb / plan / cfg / flags (see build_stage2.py), peak under speech peak <= -12 dB (quieter where it overlaps speech)
if SCENE_OLD is None and PLACEHOLDER_MARK:
    sub(PLACEHOLDER_MARK, (HERE / SCENE_NEW).read_text(encoding='utf-8') + '\n' + PLACEHOLDER_MARK, 'splice scene')
elif SCENE_OLD:
    sub((HERE / SCENE_OLD).read_text(encoding='utf-8'), (HERE / SCENE_NEW).read_text(encoding='utf-8'), 'scene old -> new')
out = HERE / THIS
if out.exists() and '--overwrite' not in sys.argv: sys.exit('refusing to overwrite existing ' + out.name + ' (stage files are never overwritten: pick a new stage id)')
out.write_text(html, encoding='utf-8'); print('wrote', out, len(html))
