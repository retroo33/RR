#!/usr/bin/env python3
"""Build ep10/build/stranded_ep10_stage7b.html — stage 7 revision (no device in the hands, UNKNOWN SIGNAL as a HUD card). stranded_ep10_stage7.html (merged, PR #16) is NOT touched.

build_stage7.py is read as text, its output names are changed to stage7b (html, export name, title) and it is run; the only source that differs from stage 7 is src/scene7.js. Run from the repo root:
    python3 ep10/build/build_stage7b.py
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
s7 = (HERE / 'build_stage7.py').read_text(encoding='utf-8')

def rep(text, a, b):
    if text.count(a) < 1:
        sys.exit('STAGE7B PATCH FAILED: %r not found' % a)
    return text.replace(a, b)

s7 = rep(s7, 'stranded_ep10_stage7.html', 'stranded_ep10_stage7b.html')
s7 = rep(s7, 'stranded_ep10_stage7.${ext}', 'stranded_ep10_stage7b.${ext}')
s7 = rep(s7, '· stage 7 (scenes 1–7)</title>', '· stage 7b (scenes 1–7)</title>')
exec(compile(s7, str(HERE / 'build_stage7.py'), 'exec'), {'__file__': str(HERE / 'build_stage7.py'), '__name__': '__main__'})
