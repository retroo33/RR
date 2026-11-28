#!/usr/bin/env python3
"""NWBU EP.02 S07 — test-frame stage (s07_test_1): skeleton + 5 test shots (S07-2, 5, 6, 7, 9); other shots plain black.
Derived from ep02/s04/build/build_s04_test.py (same engine copy, never written).
Writes a NEW file ep02/s07/build/nwbu_ep02_s07_test1.html (refuses to overwrite; NOT committed, ~11 MB because the narration is embedded).
Run: python3 no_way_but_up/ep02/s07/build/build_s07_test.py [--overwrite]
LOOKS rows = S07_SCENE_PLAN_CARD.md section 4 (starting values), times = S07_SHOT_TIMING_v1.md.
"""
import hashlib, base64, json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent            # no_way_but_up/ep02/s04/build
EP02 = HERE.parent.parent
NWBU = EP02.parent                                # no_way_but_up
ENGINE = NWBU / 'engine' / 'stranded_export_template.html'
OUT = HERE / 'nwbu_ep02_s07_test1.html'
CFG = json.loads((EP02 / 'episode_config.json').read_text(encoding='utf-8'))
MP3 = EP02 / 'build' / 'nwbu_ep02_narration_v1.mp3'
CAPJS = EP02 / 'build' / 'captions_emb_nwbu_ep02_v1.js'
MODULES = [NWBU / 'characters/natee/natee_v6b.js', NWBU / 'characters/natee/props_v6b.js',
           NWBU / 'characters/ton/ton_v1.js', NWBU / 'characters/oat/oat_v1.js', NWBU / 'characters/fah/fah_v2.js', NWBU / 'characters/teamlead/teamlead_v1.js',
           EP02 / 's02_s03' / 'src' / 'office_shared.js']
SCENE = EP02 / 's02_s03' / 'src' / 's02.js'
SCENE3 = HERE.parent / 'src' / 's07.js'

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

sub('<title>Stranded EP.9 — The First Movement · stage 1j</title>', '<title>NO WAY BUT UP EP.02 — S07 scene · stage s07_test_1</title>', 'title')
sub('<h2>STRANDED EP.9</h2>', '<h2>NO WAY BUT UP EP.02</h2>', 'loading title')
sub('max="261.66"', 'max="%s"' % TOTAL, 'seek max')
mods = ''.join('<script>\n/* inlined verbatim from no_way_but_up/%s */\n%s\n</script>\n' % (p.relative_to(NWBU), p.read_text(encoding='utf-8')) for p in MODULES)
sub('<script>window.CAPTIONS_EMB={};</script>', mods + '<script>\n' + SCENE.read_text(encoding='utf-8') + '\n</script>\n<script>\n' + SCENE3.read_text(encoding='utf-8') + '\n</script>\n' + CAPJS.read_text(encoding='utf-8').strip().join(['<script>', '</script>']), 'captions + modules + scene')
sub('<script>window.AUDIO_B64="";</script>', '<script>window.AUDIO_B64="%s";</script>' % base64.b64encode(mp3).decode(), 'audio')
sub("const MP3_MD5_ATTACHED = '438cc7643e32a0a5ba4147a6173dbbc5';", "const MP3_MD5_ATTACHED = '%s';" % md5, 'md5')

ST3 = [(268.00, 273.06, 'S07-1 walk in'), (273.06, 278.80, 'S07-2 slide'), (278.80, 281.62, 'S07-3 shock'), (281.62, 285.55, 'S07-4 Oat presents'), (285.55, 287.41, 'S07-5 Ton+Fah glance'),
       (287.41, 294.05, 'S07-6 half-raised hand'), (294.05, 301.67, 'S07-7 wide from outside'), (301.67, 304.67, 'S07-8 silence'), (304.67, 311.12, 'S07-9 two-shot'), (311.12, 320.00, 'S07-10 zoom to glass')]
BLACK = "f: t => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }"
rows = ["  { t0: 0.0, t1: 268.0, n: 'placeholder: S01-S06 not in this stage (plain black)', %s }," % BLACK]
rows += ["  { t0: %s, t1: %s, n: '%s', %s }," % (a_, b_, n_, "f: t => S07E2.draw(t, %d)" % i) for i, (a_, b_, n_) in enumerate(ST3)]
rows.append("  { t0: 320.0, t1: %s, n: 'placeholder: S08 not in this stage (plain black)', %s }," % (TOTAL, BLACK))
SHOTS = "const SHOTS = [   // NWBU EP.02 S07 (stage s07_test_1), times from cue_table (S07_SHOT_TIMING_v1.md)\n" + "\n".join(rows) + "\n];"
sub("const CUT_H7 = {}, HARD8 = {};", "const CUT_H7 = {}, HARD8 = {285.55: 1, 287.41: 1, 301.67: 1, 304.67: 1};", 'hard cuts')
sub_block('const SHOTS = [', '\n];', SHOTS, 'SHOTS')

# LOOKS: Cold Blue, projector-bright (card section 4); fields: sat mul tint ta lift cap vig con haze hz grain bloom
Lk = [  # (t, sat, mul, tint, ta, lift, cap, vig, con, haze, hz, grain, bloom)
 (268.00, -0.10, [218,232,255], [100,148,228], .22, [9,15,28], [228,240,255], 0.48, 0.10, [160,190,238], .045, .42, .20),
 (273.06, -0.12, [226,238,255], [104,154,232], .20, [10,16,30], [234,244,255], 0.44, 0.12, [176,204,244], .06, .42, .32),
 (278.80, -0.18, [220,232,252], [100,146,226], .22, [8,14,28], [230,240,255], 0.56, 0.14, [168,196,240], .05, .45, .24),
 (281.62, -0.10, [226,238,255], [104,154,232], .20, [10,16,30], [234,244,255], 0.44, 0.12, [176,204,244], .06, .42, .30),
 (285.55, -0.16, [220,232,252], [100,148,228], .22, [9,15,28], [230,240,255], 0.48, 0.12, [168,196,240], .05, .44, .26),
 (287.41, -0.22, [214,226,248], [98,144,222], .24, [8,14,26], [226,238,252], 0.54, 0.12, [160,190,236], .05, .46, .22),
 (294.05, -0.12, [222,236,255], [102,150,230], .22, [10,16,30], [232,242,255], 0.46, 0.10, [172,200,244], .07, .42, .26),
 (301.67, -0.26, [212,224,246], [98,142,220], .24, [8,13,26], [224,236,252], 0.58, 0.12, [160,188,234], .05, .46, .22),
 (304.67, -0.20, [216,228,250], [100,146,226], .22, [9,14,27], [228,238,254], 0.50, 0.12, [164,194,238], .05, .44, .24),
 (311.12, -0.26, [212,224,246], [98,142,220], .24, [8,13,26], [224,236,252], 0.56, 0.12, [160,188,234], .05, .46, .22)]
def lrow(r):
    _, sat, mul, tint, ta, lift, cap, vig, con, haze, hz_, grain, bloom = r
    return "sat: %s, mul: %s, tint: %s, ta: %s, lift: %s, cap: %s, vig: %s, con: %s, haze: %s, hz: %s, grain: %s, bloom: %s" % (sat, mul, tint, ta, lift, cap, vig, con, haze, hz_, grain, bloom)
cuts = [(0.0, lrow(Lk[0]))] + [(r[0], lrow(r)) for r in Lk] + [(320.0, lrow(Lk[-1]))]
LOOKS = 'const LOOKS = [   // NWBU EP.02 S07: Cold Blue projector-bright (S07 card section 4); starting values, tuned by eye\n' + ''.join('  { t: %s, a: %s, b: %s, %s },\n' % (c, round(c-.15,2), round(c+.15,2), Lr) for c, Lr in cuts) + '];'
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
