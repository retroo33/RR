#!/usr/bin/env python3
"""Build ep10/build/stranded_ep10_stage9c.html = stage 9b with ONE change: the 2nd end card's 3rd line 'ติดตามเพื่อดู EP.11' -> 'SEASON 1 · จบบริบูรณ์'.

stranded_ep10_stage9b.html (and src/scene9b.js) are read only, never overwritten. The 9b page is read as text; the whole scene9b.js block is replaced by src/scene9c.js (identical but line 193). Every patch must match exactly once. Run from the repo root:
    python3 ep10/build/build_stage9c.py
"""
import sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
html = (HERE / 'stranded_ep10_stage9b.html').read_text(encoding='utf-8')
def sub(a, b, what):
    global html
    n = html.count(a)
    if n != 1:
        sys.exit('STAGE9C PATCH FAILED (%s): %r matched %d times (need exactly 1)' % (what, a[:90], n))
    html = html.replace(a, b)
sub('stage 9b (scenes 1–9 + end card)</title>', 'stage 9c (scenes 1–9 + end card)</title>', 'title')
sub('stranded_ep10_stage9b.${ext}', 'stranded_ep10_stage9c.${ext}', 'export name')
sub((HERE / 'src/scene9b.js').read_text(encoding='utf-8'), (HERE / 'src/scene9c.js').read_text(encoding='utf-8'), 'scene9b.js -> scene9c.js')
(HERE / 'stranded_ep10_stage9c.html').write_text(html, encoding='utf-8')
print('wrote', HERE / 'stranded_ep10_stage9c.html', len(html))
