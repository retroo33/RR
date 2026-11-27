#!/usr/bin/env python3
"""NWBU EP.02 S01 test frames (stage s01_test_1): shot S01-1 (0.00-8.68) and shot S01-3 (18.63-21.90); every other span is a plain black placeholder.
Derived from ep01/build/build_s68_stage1.py (same anchors, same engine copy, never writes the engine). Reads no_way_but_up/engine/stranded_export_template.html as text,
applies exact-text patches in memory (each anchor must match exactly once) and writes a NEW file ep02/s01/build/nwbu_ep02_s01_test1.html. Refuses to overwrite.
Run: python3 no_way_but_up/ep02/s01/build/build_s01_test.py
"""
import hashlib, base64, json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent            # no_way_but_up/ep02/s01/build
EP02 = HERE.parent.parent                         # no_way_but_up/ep02
NWBU = EP02.parent                                # no_way_but_up
ENGINE = NWBU / 'engine' / 'stranded_export_template.html'
OUT = HERE / 'nwbu_ep02_s01_test1.html'
CFG = json.loads((EP02 / 'episode_config.json').read_text(encoding='utf-8'))
MP3 = EP02 / 'build' / 'nwbu_ep02_narration_v1.mp3'
CAPJS = EP02 / 'build' / 'captions_emb_nwbu_ep02_v1.js'
MODULES = [NWBU / 'characters/natee/natee_v6b.js', NWBU / 'characters/natee/props_v6b.js']   # S06/S08: Natee only
SCENE = HERE.parent / 'src' / 's01.js'

html = ENGINE.read_text(encoding='utf-8')
def sub(a, b, what):
    global html
    n = html.count(a)
    if n != 1: sys.exit('PATCH FAILED (%s): %r matched %d times (need exactly 1)' % (what, a[:90], n))
    html = html.replace(a, b)
def sub_block(start, end, b, what):
    """replace text from `start` (unique) up to and including the first `end` after it"""
    global html
    if html.count(start) != 1: sys.exit('PATCH FAILED (%s): start matched %d times' % (what, html.count(start)))
    i = html.index(start); j = html.index(end, i) + len(end); html = html[:i] + b + html[j:]

cap = json.loads(re.sub(r'^window\.CAPTIONS_EMB=|;\s*$', '', CAPJS.read_text(encoding='utf-8').strip()))
TOTAL = cap['duration']
mp3 = MP3.read_bytes(); md5 = hashlib.md5(mp3).hexdigest()

sub('<title>Stranded EP.9 — The First Movement · stage 1j</title>', '<title>NO WAY BUT UP EP.02 — S01 test frames · stage s01_test_1</title>', 'title')
sub('<h2>STRANDED EP.9</h2>', '<h2>NO WAY BUT UP EP.02</h2>', 'loading title')
sub('max="261.66"', 'max="%s"' % TOTAL, 'seek max')
mods = ''.join('<script>\n/* inlined verbatim from no_way_but_up/%s */\n%s\n</script>\n' % (p.relative_to(NWBU), p.read_text(encoding='utf-8')) for p in MODULES)
sub('<script>window.CAPTIONS_EMB={};</script>', mods + '<script>\n' + SCENE.read_text(encoding='utf-8') + '\n</script>\n' + CAPJS.read_text(encoding='utf-8').strip().join(['<script>', '</script>']), 'captions + modules + scene')
sub('<script>window.AUDIO_B64="";</script>', '<script>window.AUDIO_B64="%s";</script>' % base64.b64encode(mp3).decode(), 'audio')
sub("const MP3_MD5_ATTACHED = '438cc7643e32a0a5ba4147a6173dbbc5';", "const MP3_MD5_ATTACHED = '%s';" % md5, 'md5')
SH = [(0.0,8.68,'S01-1 (test) bed from the ceiling, standing pose, eyes open, darkest light','S01'),(18.63,21.90,'S01-3 (test) mirror: the reflection drawn once, not flipped','S01')]
BLACK = "f: t => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }"
rows = []
rows.append("  { t0: 0, t1: 8.68, n: '%s', f: t => S01E2.drawShot1(t, 0, 8.68) }," % SH[0][2])
rows.append("  { t0: 8.68, t1: 18.63, n: 'placeholder: S01-2 not built (plain black)', %s }," % BLACK)
rows.append("  { t0: 18.63, t1: 21.90, n: '%s', f: t => S01E2.drawShot3(t, 18.63, 21.90) }," % SH[1][2])
rows.append("  { t0: 21.90, t1: 30.0, n: 'placeholder: S01-4 .. S08 not built (plain black)', %s }," % BLACK)
rows.append("  { t0: 30.0, t1: 32.0, n: 'CHECK ONLY (not a card shot): predawn room elevation layer', f: t => S01E2.drawRoomCheck(t) },")
rows.append("  { t0: 32.0, t1: %s, n: 'placeholder: not built (plain black)', %s }," % (TOTAL, BLACK))
SHOTS = "const SHOTS = [   // NWBU EP.02 S01 test frames (stage s01_test_1)\n" + "\n".join(rows) + "\n];"
sub_block('const SHOTS = [', '\n];', SHOTS, 'SHOTS')
def look(k):   # Muted Grey scaled by k (k = how much light has come up; shot 1 is the darkest). lift kept low so the dark frame is dark but the face stays readable
    m=[round(v*k) for v in (226,228,232)]
    return "sat: -0.3, mul: [%d, %d, %d], tint: [150, 156, 168], ta: 0.2, lift: [8, 9, 12], cap: [236, 238, 242], vig: 0.48, con: 0.06, haze: [170, 175, 185], hz: 0.04, grain: 0.5, bloom: 0.1" % tuple(m)
cuts = [(0.0, look(.62)), (8.68, look(.62)), (18.63, look(.74)), (21.90, look(.78))]
LOOKS = 'const LOOKS = [   // NWBU EP.02 S01 test: Muted Grey, light coming up (k .62 shot 1 -> .74 shot 3)\n' + ''.join('  { t: %s, a: %s, b: %s, %s },\n' % (c, round(c-.15,2), round(c+.15,2), L) for c, L in cuts) + '];'
sub_block('const LOOKS = [', '\n];', LOOKS, 'LOOKS')
sub('const TOTAL = 261.66;', 'const TOTAL = %s;' % TOTAL, 'TOTAL')
sub('const SCENE_NAMES = N9.scene;', 'const SCENE_NAMES = %s;' % json.dumps(CFG['scene_names'], ensure_ascii=False), 'scene names')
sub("'ผู้บรรยาย': '#E6ECE8' };", "'ผู้บรรยาย': '#E6ECE8', 'นที': '#6EC1FF', 'นที (บรรยาย)': '#6EC1FF', 'นที (เสียงในหัว)': '#D8A7FF' };   // NWBU temporary subtitle colours (user OK 2026-11-27)", 'speaker colours')
sub('function drawTitle(t) { // cover: 0.3–2.8 s, top band only (the hook plays underneath)\n', 'function drawTitle(t) { return;   // NWBU s68_1: the EP.9 cover title is disabled (no on-screen text without the user\'s original)\n', 'drawTitle off')

if OUT.exists() and '--overwrite' not in sys.argv: sys.exit('refusing to overwrite existing ' + OUT.name + ' (stage files are never overwritten: pick a new stage id)')
OUT.write_text(html, encoding='utf-8'); print('wrote', OUT, len(html), 'bytes · mp3 md5', md5, '· TOTAL', TOTAL)
