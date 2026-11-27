#!/usr/bin/env python3
"""NWBU EP.02 S01 — whole scene picture (stage s01_scene_1), 0.00–50.00 s, silent. Derived from build_s01_test.py (same anchors / engine copy, never written).
Writes a NEW file ep02/s01/build/nwbu_ep02_s01_scene1.html (refuses to overwrite; not committed, ~11 MB because the narration is embedded). Run: python3 no_way_but_up/ep02/s01/build/build_s01_scene.py
"""
import hashlib, base64, json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent            # no_way_but_up/ep02/s01/build
EP02 = HERE.parent.parent                         # no_way_but_up/ep02
NWBU = EP02.parent                                # no_way_but_up
ENGINE = NWBU / 'engine' / 'stranded_export_template.html'
OUT = HERE / 'nwbu_ep02_s01_scene1.html'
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

sub('<title>Stranded EP.9 — The First Movement · stage 1j</title>', '<title>NO WAY BUT UP EP.02 — S01 scene · stage s01_scene_1</title>', 'title')
sub('<h2>STRANDED EP.9</h2>', '<h2>NO WAY BUT UP EP.02</h2>', 'loading title')
sub('max="261.66"', 'max="%s"' % TOTAL, 'seek max')
mods = ''.join('<script>\n/* inlined verbatim from no_way_but_up/%s */\n%s\n</script>\n' % (p.relative_to(NWBU), p.read_text(encoding='utf-8')) for p in MODULES)
sub('<script>window.CAPTIONS_EMB={};</script>', mods + '<script>\n' + SCENE.read_text(encoding='utf-8') + '\n</script>\n' + CAPJS.read_text(encoding='utf-8').strip().join(['<script>', '</script>']), 'captions + modules + scene')
sub('<script>window.AUDIO_B64="";</script>', '<script>window.AUDIO_B64="%s";</script>' % base64.b64encode(mp3).decode(), 'audio')
sub("const MP3_MD5_ATTACHED = '438cc7643e32a0a5ba4147a6173dbbc5';", "const MP3_MD5_ATTACHED = '%s';" % md5, 'md5')
ST = [(0.00,8.68,'bed',.62),(8.68,18.63,'iron',.66),(18.63,21.90,'mir3',.74),(21.90,25.99,'mir4a',.76),(25.99,30.05,'mir4b',.78),(30.05,33.97,'mir4c',.80),(33.97,40.21,'mir5',.80),(40.21,44.38,'wallet',.84),(44.38,48.00,'door',.88),(48.00,50.00,'wall',.90)]
BLACK = "f: t => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }"
NAMES = {'bed':'S01-1 bed from the ceiling','iron':'S01-2 ironing, macro on the cuff','mir3':'S01-3 mirror, inner voice','mir4a':'S01-4 take 1','mir4b':'S01-4 take 2','mir4c':'S01-4 take 3','mir5':'S01-5 mirror, the smile drops','wallet':'S01-6 wallet','door':'S01-7a leaves, door','wall':'S01-7b solid front wall'}
rows = ["  { t0: %s, t1: %s, n: '%s', f: t => S01E2.draw(t, %d) }," % (a_, b_, NAMES[k], i) for i, (a_, b_, k, _) in enumerate(ST)]
rows.append("  { t0: 50.0, t1: %s, n: 'placeholder: S02 .. S08 not built (plain black)', %s }," % (TOTAL, BLACK))
SHOTS = "const SHOTS = [   // NWBU EP.02 S01 scene (stage s01_scene_1), times from cue_table (S01_SHOT_TIMING_v1.md)\n" + "\n".join(rows) + "\n];"
sub_block('const SHOTS = [', '\n];', SHOTS, 'SHOTS')
def look(k):
    m=[round(v*k) for v in (226,228,232)]
    return "sat: -0.3, mul: [%d, %d, %d], tint: [150, 156, 168], ta: 0.2, lift: [8, 9, 12], cap: [236, 238, 242], vig: 0.48, con: 0.06, haze: [170, 175, 185], hz: 0.04, grain: 0.5, bloom: 0.1" % tuple(m)
cuts = [(a_, look(k)) for a_, b_, n_, k in ST] + [(50.0, look(.9))]
LOOKS = 'const LOOKS = [   // NWBU EP.02 S01: Muted Grey, light coming up shot by shot (k .62 -> .90)\n' + ''.join('  { t: %s, a: %s, b: %s, %s },\n' % (c, round(c-.15,2), round(c+.15,2), L) for c, L in cuts) + '];'
sub_block('const LOOKS = [', '\n];', LOOKS, 'LOOKS')
sub('const TOTAL = 261.66;', 'const TOTAL = %s;' % TOTAL, 'TOTAL')
sub('const SCENE_NAMES = N9.scene;', 'const SCENE_NAMES = %s;' % json.dumps(CFG['scene_names'], ensure_ascii=False), 'scene names')
sub("'ผู้บรรยาย': '#E6ECE8' };", "'ผู้บรรยาย': '#E6ECE8', 'นที': '#6EC1FF', 'นที (บรรยาย)': '#6EC1FF', 'นที (เสียงในหัว)': '#D8A7FF' };   // NWBU temporary subtitle colours (user OK 2026-11-27)", 'speaker colours')
sub('function drawTitle(t) { // cover: 0.3–2.8 s, top band only (the hook plays underneath)\n', 'function drawTitle(t) { return;   // NWBU s68_1: the EP.9 cover title is disabled (no on-screen text without the user\'s original)\n', 'drawTitle off')

if OUT.exists() and '--overwrite' not in sys.argv: sys.exit('refusing to overwrite existing ' + OUT.name + ' (stage files are never overwritten: pick a new stage id)')
OUT.write_text(html, encoding='utf-8'); print('wrote', OUT, len(html), 'bytes · mp3 md5', md5, '· TOTAL', TOTAL)
