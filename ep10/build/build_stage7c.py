#!/usr/bin/env python3
"""Build ep10/build/stranded_ep10_stage7c.html — stage 7b revision 2 (UNKNOWN SIGNAL HUD card removed; the signal is only a faint, uneven pale light on the wall / floor + the floor tremor).
stranded_ep10_stage7.html / stage7b.html (merged) are NOT touched.

build_stage7.py is read as text, its output names are changed to stage7c (html, export name, title) in memory (every patch must match exactly once) and it is run; the only source that differs from stage 7b is src/scene7.js. Run from the repo root:
    python3 ep10/build/build_stage7c.py
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
s7 = (HERE / 'build_stage7.py').read_text(encoding='utf-8')

def rep(text, a, b):
    n = text.count(a)
    if n != 1:
        sys.exit('STAGE7C PATCH FAILED: %r matched %d times (need exactly 1)' % (a, n))
    return text.replace(a, b)

s7 = rep(s7, "stranded_ep10_stage7.html'", "stranded_ep10_stage7c.html'")
s7 = rep(s7, 'stranded_ep10_stage7.${ext}', 'stranded_ep10_stage7c.${ext}')
s7 = rep(s7, '· stage 7 (scenes 1–7)</title>', '· stage 7c (scenes 1–7)</title>')
exec(compile(s7, str(HERE / 'build_stage7.py'), 'exec'), {'__file__': str(HERE / 'build_stage7.py'), '__name__': '__main__'})
