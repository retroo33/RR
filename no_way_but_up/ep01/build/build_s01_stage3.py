#!/usr/bin/env python3
"""NO WAY BUT UP EP.01 — stage s01_3 (S01 round 3: the user's decisions of 2026-11-27). Patch chain: reads the stage s01_2 page
ep01/build/nwbu_ep01_s01_stage2.html (never written) and swaps the inlined scene code src/s01_2.js -> src/s01_3.js (exact match, once),
plus the <title>. Writes the NEW file ep01/build/nwbu_ep01_s01_stage3.html and refuses to overwrite.
Nothing else in the page changes (engine pipeline, captions, audio, grade, character modules are byte-identical to s01_2 / s01_1)."""
import sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
PREV, OUT = HERE / 'nwbu_ep01_s01_stage2.html', HERE / 'nwbu_ep01_s01_stage3.html'
html = PREV.read_text(encoding='utf-8')
def sub(a, b, what):
    global html
    n = html.count(a)
    if n != 1: sys.exit('PATCH FAILED (%s): %r matched %d times (need exactly 1)' % (what, a[:90], n))
    html = html.replace(a, b)
sub('<title>NO WAY BUT UP EP.01 — S01 test · stage s01_2</title>', '<title>NO WAY BUT UP EP.01 — S01 test · stage s01_3</title>', 'title')
sub((HERE / 'src' / 's01_2.js').read_text(encoding='utf-8'), (HERE / 'src' / 's01_3.js').read_text(encoding='utf-8'), 'scene s01_2.js -> s01_3.js')
if OUT.exists() and '--overwrite' not in sys.argv: sys.exit('refusing to overwrite existing ' + OUT.name + ' (stage files are never overwritten: pick a new stage id)')
OUT.write_text(html, encoding='utf-8'); print('wrote', OUT, len(html))
