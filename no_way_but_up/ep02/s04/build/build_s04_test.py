#!/usr/bin/env python3
"""NWBU EP.02 S04 — test-frame stage (s04_test_1): fire-stair shots S04-2..8 coded (S04-1 black); S02 src is included only because S04 reuses its helpers (S02E2.H).
Derived from ep02/s08/build/build_s08_test.py (same anchors / engine copy, never written).
Writes a NEW file ep02/s04/build/nwbu_ep02_s04_test1.html (refuses to overwrite; not committed, ~11 MB because the narration is embedded).
Run: python3 no_way_but_up/ep02/s02_s03/build/build_s02_test.py [--overwrite]
LOOKS rows = S02_S03_SCENE_PLAN_CARD.md section 4.1 (Cold Fluorescent), times = S02_SHOT_TIMING_v1.md.
"""
import hashlib, base64, json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent            # no_way_but_up/ep02/s04/build
EP02 = HERE.parent.parent                         # no_way_but_up/ep02
NWBU = EP02.parent                                # no_way_but_up
ENGINE = NWBU / 'engine' / 'stranded_export_template.html'
OUT = HERE / 'nwbu_ep02_s04_test1.html'
CFG = json.loads((EP02 / 'episode_config.json').read_text(encoding='utf-8'))
MP3 = EP02 / 'build' / 'nwbu_ep02_narration_v1.mp3'
CAPJS = EP02 / 'build' / 'captions_emb_nwbu_ep02_v1.js'
MODULES = [NWBU / 'characters/natee/natee_v6b.js', NWBU / 'characters/natee/props_v6b.js',
           NWBU / 'characters/ton/ton_v1.js', NWBU / 'characters/oat/oat_v1.js', NWBU / 'characters/fah/fah_v2.js',
           EP02 / 's02_s03' / 'src' / 'office_shared.js']
SCENE = EP02 / 's02_s03' / 'src' / 's02.js'
SCENE3 = HERE.parent / 'src' / 's04.js'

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

cap = json.loads(re.sub(r'^window\.CAPTIONS_EMB=|;\s*$', '', CAPJS.read_text(encoding='utf-8').strip()))
TOTAL = cap['duration']
mp3 = MP3.read_bytes(); md5 = hashlib.md5(mp3).hexdigest()

sub('<title>Stranded EP.9 — The First Movement · stage 1j</title>', '<title>NO WAY BUT UP EP.02 — S04 scene · stage s04_test_1</title>', 'title')
sub('<h2>STRANDED EP.9</h2>', '<h2>NO WAY BUT UP EP.02</h2>', 'loading title')
sub('max="261.66"', 'max="%s"' % TOTAL, 'seek max')
mods = ''.join('<script>\n/* inlined verbatim from no_way_but_up/%s */\n%s\n</script>\n' % (p.relative_to(NWBU), p.read_text(encoding='utf-8')) for p in MODULES)
sub('<script>window.CAPTIONS_EMB={};</script>', mods + '<script>\n' + SCENE.read_text(encoding='utf-8') + '\n</script>\n<script>\n' + SCENE3.read_text(encoding='utf-8') + '\n</script>\n' + CAPJS.read_text(encoding='utf-8').strip().join(['<script>', '</script>']), 'captions + modules + scene')
sub('<script>window.AUDIO_B64="";</script>', '<script>window.AUDIO_B64="%s";</script>' % base64.b64encode(mp3).decode(), 'audio')
sub("const MP3_MD5_ATTACHED = '438cc7643e32a0a5ba4147a6173dbbc5';", "const MP3_MD5_ATTACHED = '%s';" % md5, 'md5')

ST3 = [(135.00, 142.07, 'room', 'S04-1 break room (not written, black)'), (142.07, 148.31, 'eat', 'S04-2 eats on the step'), (148.31, 151.20, 'freeze', 'S04-3 door ajar, shadows, he freezes'), (151.20, 162.71, 'listen', 'S04-4 face close, voices through the door'),
       (162.71, 169.25, 'spoon', 'S04-5 spoon down, hands tremble'), (169.25, 174.34, 'tears', 'S04-6 red eyes, no tear falls'), (174.34, 178.24, 'inner', 'S04-7 inner voice'), (178.24, 186.00, 'last', 'S04-8 last bite, cut to wall')]
BLACK = "f: t => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }"
rows = ["  { t0: 0.0, t1: 135.0, n: 'placeholder: S01-S03 not in this stage (plain black)', %s }," % BLACK]
rows += ["  { t0: %s, t1: %s, n: '%s', %s }," % (a_, b_, n_, BLACK if i == 0 else "f: t => S04E2.draw(t, %d)" % i) for i, (a_, b_, k_, n_) in enumerate(ST3)]
rows.append("  { t0: 186.0, t1: %s, n: 'placeholder: S05 .. S08 not in this stage (plain black)', %s }," % (TOTAL, BLACK))
SHOTS = "const SHOTS = [   // NWBU EP.02 S02 (stage s02_test_1), times from cue_table (S02_SHOT_TIMING_v1.md)\n" + "\n".join(rows) + "\n];"
sub_block('const SHOTS = [', '\n];', SHOTS, 'SHOTS')

# LOOKS: Cold Fluorescent, per shot (card 4.1); fields: sat mul tint ta lift cap vig con haze hz grain bloom
G = (-0.30, [226,228,232], [150,156,168], .20, [14,14,16], [236,238,242], 0.48, 0.06, [170,175,185], .04, .50, .10)   # EP.01 S06 GREY base row
def mg(sat, mul, tint, lift, cap, vig, con, hz_c, hz, grain, bloom): return (sat, mul, tint, .22 if sat != -0.30 else .20, lift, cap, vig, con, hz_c, hz, grain, bloom)
L = {   # Muted Grey (card section 4)
 'a': G,
 'b': mg(-0.34, [214,218,224], [146,154,168], [12,13,16], [230,234,240], 0.54, 0.08, [164,172,184], .045, .50, .08),
 'c': mg(-0.34, [206,212,220], [144,152,168], [10,12,16], [228,234,242], 0.56, 0.10, [162,172,186], .05, .50, .14),
 'd': mg(-0.34, [204,210,218], [144,152,168], [10,12,15], [228,232,240], 0.58, 0.10, [160,170,184], .05, .52, .12),
 'e': mg(-0.36, [208,212,220], [146,154,168], [12,13,16], [230,234,240], 0.56, 0.08, [164,172,184], .045, .52, .08),
 'f': mg(-0.40, [200,206,214], [142,150,166], [10,11,14], [226,230,238], 0.62, 0.10, [158,168,182], .05, .52, .08),
 'g': mg(-0.40, [198,204,212], [142,150,166], [10,11,14], [226,230,238], 0.62, 0.10, [158,168,182], .05, .54, .08),
 'h': mg(-0.38, [202,208,216], [144,152,166], [12,12,15], [228,232,240], 0.60, 0.08, [162,170,184], .045, .50, .08),
}
LK = {0: 'a', 1: 'b', 2: 'c', 3: 'd', 4: 'e', 5: 'f', 6: 'g', 7: 'h'}
def row(k):
    s, m, ti, ta, lf, cp, vg, cn, hz_, hzz, gr, bl = L[k]
    return "sat: %s, mul: %s, tint: %s, ta: %s, lift: %s, cap: %s, vig: %s, con: %s, haze: %s, hz: %s, grain: %s, bloom: %s" % (s, m, ti, ta, lf, cp, vg, cn, hz_, hzz, gr, bl)
cuts = [(0.0, row('a'))] + [(a_, row(LK[i])) for i, (a_, b_, k_, n_) in enumerate(ST3)] + [(186.0, row('h'))]
LOOKS = 'const LOOKS = [   // NWBU EP.02 S02: Muted Grey (S04 card section 4); starting values, tuned by eye\n' + ''.join('  { t: %s, a: %s, b: %s, %s },\n' % (c, round(c-.15,2), round(c+.15,2), Lr) for c, Lr in cuts) + '];'
sub_block('const LOOKS = [', '\n];', LOOKS, 'LOOKS')
sub('const TOTAL = 261.66;', 'const TOTAL = %s;' % TOTAL, 'TOTAL')
sub('const SCENE_NAMES = N9.scene;', 'const SCENE_NAMES = %s;' % json.dumps(CFG['scene_names'], ensure_ascii=False), 'scene names')
SP = CFG['speakers']
sub("'ผู้บรรยาย': '#E6ECE8' };", "'ผู้บรรยาย': '#E6ECE8', 'นที': '#6EC1FF', 'นที (บรรยาย)': '#6EC1FF', 'นที (เสียงในหัว)': '#D8A7FF', 'ต้น': '%s', 'ฟ้า': '%s', 'โอ๊ต': '%s' };   // NWBU temporary subtitle colours (episode_config speakers)" % (SP['ton'][1], SP['fah'][1], SP['oat'][1]), 'speaker colours')
sub('function drawTitle(t) { // cover: 0.3–2.8 s, top band only (the hook plays underneath)\n', 'function drawTitle(t) { return;   // NWBU: the EP.9 cover title is disabled (no on-screen text without the user\'s original)\n', 'drawTitle off')
sub('function drawEndCards(t) {', 'function drawEndCards(t) { return;   // NWBU S02: the EP.9 end cards are disabled\n', 'endcards off')
sub('function drawRuleCards9(t) {', 'function drawRuleCards9(t) { return;   // NWBU S02: EP.9 rule cards disabled\n', 'rulecards off')
if OUT.exists() and '--overwrite' not in sys.argv: sys.exit('refusing to overwrite existing ' + OUT.name + ' (stage files are never overwritten: pick a new stage id, or pass --overwrite while iterating)')
OUT.write_text(html, encoding='utf-8'); print('wrote', OUT, len(html), 'bytes · mp3 md5', md5, '· TOTAL', TOTAL)
