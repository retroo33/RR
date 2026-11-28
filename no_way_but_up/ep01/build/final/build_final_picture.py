#!/usr/bin/env python3
"""NWBU EP.01 — final picture page: S01–S09 on ONE timeline 0–185.2 s (picture master, silent).
Nothing is redrawn or re-timed. The page is assembled from the same engine copy + the same patches as the stage builders, and takes
  - the SHOTS rows (verbatim, placeholders dropped) and the LOOKS rows (verbatim) from the finished stage pages,
  - the scene code from ep01/build/src/*.js (each file is asserted to be inside its stage page, i.e. identical to what was approved).
Ownership of time ranges: S01 s01_stage3 | S02,S05 s25 | S03,S04 s34 | S06,S08 s68 | S07,S09 s79.
Only addition vs the stage pages: BUILT_SCENES 8 -> 9 (timeline UI only) and the in-memory S68_ROOM export for S09 (same as build_s79_stage1.py).
Reads the engine COPY as text (never written). Writes NEW file ep01/build/final/nwbu_ep01_final_picture.html, refuses to overwrite.
Run: python3 no_way_but_up/ep01/build/final/build_final_picture.py
"""
import hashlib, base64, json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; BUILD = HERE.parent; NWBU = HERE.parents[2]
ENGINE = NWBU / 'engine' / 'stranded_export_template.html'
OUT = HERE / 'nwbu_ep01_final_picture.html'
CFG = json.loads((BUILD.parent / 'episode_config.json').read_text(encoding='utf-8'))
MP3 = BUILD / 'nwbu_ep01_narration_v1.mp3'; CAPJS = BUILD / 'captions_emb_nwbu_ep01_v1.js'
SRC = BUILD / 'src'
MODULES = [NWBU / 'characters/natee/natee_v6b.js', NWBU / 'characters/natee/props_v6b.js', NWBU / 'characters/pakin/pakin_v2.js',
           NWBU / 'characters/meena/meena_v2.js', NWBU / 'characters/meena/props_v2.js']
# (stage page, scene file, owned [start, end) ranges)
STAGES = [('nwbu_ep01_s01_stage3.html', 's01_3.js', [(0, 22.0)]), ('nwbu_ep01_s25_stage1.html', 's02_s05.js', [(22.0, 40.0), (77.6, 96.6)]),
          ('nwbu_ep01_s34_stage1.html', 's03_s04.js', [(40.0, 77.6)]), ('nwbu_ep01_s68_stage1.html', 's06_s08.js', [(96.6, 120.6), (142.6, 164.6)]),
          ('nwbu_ep01_s79_stage1.html', 's07_s09.js', [(120.6, 142.6), (164.6, 185.2)])]
html = ENGINE.read_text(encoding='utf-8')
def sub(a, b, what):
    global html
    n = html.count(a)
    if n != 1: sys.exit('PATCH FAILED (%s): %r matched %d times (need exactly 1)' % (what, a[:90], n))
    html = html.replace(a, b)
def sub_block(start, end, b, what):
    global html
    if html.count(start) != 1: sys.exit('PATCH FAILED (%s): start matched %d times' % (what, html.count(start)))
    i = html.index(start); j = html.index(end, i) + len(end); html = html[:i] + b + html[j:]
def owned(t, rngs): return any(a - 1e-9 <= t < b - 1e-9 for a, b in rngs)

cap = json.loads(re.sub(r'^window\.CAPTIONS_EMB=|;\s*$', '', CAPJS.read_text(encoding='utf-8').strip())); TOTAL = cap['duration']
mp3 = MP3.read_bytes(); md5 = hashlib.md5(mp3).hexdigest()
shots, looks, scenes = [], [], []
for page, scene, rngs in STAGES:
    p = (BUILD / page).read_text(encoding='utf-8'); sc = (SRC / scene).read_text(encoding='utf-8')
    if scene == 's06_s08.js':
        A = "  return { draw, SH, GY, S, T6, T8, SEAT_X, NB_X, CAB_TOP, BOX_W, MOUSE_X, MOUSE_WR, natee6, natee8 };"
        if sc.count(A) != 1: sys.exit('S68 export anchor')
        sc_use = sc.replace(A, "  window.S68_ROOM = { drawBG, doorLeaf, laptopK, NB_X, BOX_W, SEAT_X };   // in-memory export added by the builder (src/s06_s08.js itself is not edited)\n" + A)
    else: sc_use = sc
    if sc not in p: sys.exit('scene file %s is not inside %s (would differ from the approved stage)' % (scene, page))
    scenes.append(sc_use)
    a = p.index('const SHOTS = ['); b = p.index('\n];', a); 
    for l in p[a:b].split('\n')[1:]:
        m = re.match(r'\s*\{ t0: ([\d.]+),\s*t1: ([\d.]+),\s*n: ', l)
        if m and 'placeholder' not in l and owned(float(m.group(1)), rngs): shots.append((float(m.group(1)), l))
    a = p.index('const LOOKS = ['); b = p.index('\n];', a)
    for l in p[a:b].split('\n')[1:]:
        m = re.match(r'\s*\{ t: ([\d.]+)', l)
        if m and owned(float(m.group(1)), rngs): looks.append((float(m.group(1)), l))
shots.sort(); looks.sort()
for (a, _), (b, _) in zip(shots, shots[1:]): pass
ts = [float(re.match(r'\s*\{ t0: ([\d.]+),\s*t1: ([\d.]+)', l).group(2)) for _, l in shots]
t0s = [t for t, _ in shots]
if t0s[0] != 0 or any(abs(ts[i] - t0s[i + 1]) > 1e-9 for i in range(len(ts) - 1)) or abs(ts[-1] - TOTAL) > 1e-9: sys.exit('SHOTS are not contiguous 0..%s: %s' % (TOTAL, list(zip(t0s, ts))))
for t0 in t0s:
    if not any(abs(t - t0) < 1e-9 for t, _ in looks): sys.exit('no LOOKS row for shot at %s' % t0)
SHOTS = "const SHOTS = [   // NWBU EP.01 S01–S09 final picture — rows copied verbatim from the approved stage pages\n" + "\n".join(l.rstrip() for _, l in shots) + "\n];"
LOOKS = "const LOOKS = [   // NWBU EP.01 S01–S09 — rows copied verbatim from the stage pages (S01 Warm Gold, S02 Warm Gold, S03–S04 Cold Blue, S05–S06 Muted Grey, S07–S09 Soft Warm)\n" + "\n".join(l.rstrip() for _, l in looks) + "\n];"

sub('<title>Stranded EP.9 — The First Movement · stage 1j</title>', '<title>NO WAY BUT UP EP.01 — final picture S01–S09</title>', 'title')
sub('<h2>STRANDED EP.9</h2>', '<h2>NO WAY BUT UP EP.01</h2>', 'loading title')
sub('max="261.66"', 'max="%s"' % TOTAL, 'seek max')
mods = ''.join('<script>\n/* inlined verbatim from no_way_but_up/%s */\n%s\n</script>\n' % (p.relative_to(NWBU), p.read_text(encoding='utf-8')) for p in MODULES)
scn = ''.join('<script>\n' + s + '\n</script>\n' for s in scenes)
sub('<script>window.CAPTIONS_EMB={};</script>', mods + scn + CAPJS.read_text(encoding='utf-8').strip().join(['<script>', '</script>']), 'captions + modules + scenes')
sub('<script>window.AUDIO_B64="";</script>', '<script>window.AUDIO_B64="%s";</script>' % base64.b64encode(mp3).decode(), 'audio')
sub("const MP3_MD5_ATTACHED = '438cc7643e32a0a5ba4147a6173dbbc5';", "const MP3_MD5_ATTACHED = '%s';" % md5, 'md5')
sub_block('const SHOTS = [', '\n];', SHOTS, 'SHOTS')
sub_block('const LOOKS = [', '\n];', LOOKS, 'LOOKS')
sub('const TOTAL = 261.66;', 'const TOTAL = %s;' % TOTAL, 'TOTAL')
sub('const SCENE_NAMES = N9.scene;', 'const SCENE_NAMES = %s;' % json.dumps(CFG['scene_names'], ensure_ascii=False), 'scene names')
sub("'ผู้บรรยาย': '#E6ECE8' };", "'ผู้บรรยาย': '#E6ECE8', 'นที': '#6EC1FF', 'ภาคิน': '#FF8A7A', 'มีนา': '#FFD27A' };   // NWBU temporary subtitle colours (user OK 2026-11-27)", 'speaker colours')
sub('const BUILT_SCENES = 8;', 'const BUILT_SCENES = 9;', 'BUILT_SCENES')
sub('function drawTitle(t) { // cover: 0.3–2.8 s, top band only (the hook plays underneath)\n', 'function drawTitle(t) { return;   // NWBU final picture: the EP.9 cover title is disabled (no on-screen text without the user\'s original)\n', 'drawTitle off')
if OUT.exists() and '--overwrite' not in sys.argv: sys.exit('refusing to overwrite ' + OUT.name)
OUT.write_text(html, encoding='utf-8'); print('wrote', OUT, len(html), 'bytes · shots', len(shots), '· looks', len(looks), '· TOTAL', TOTAL)
