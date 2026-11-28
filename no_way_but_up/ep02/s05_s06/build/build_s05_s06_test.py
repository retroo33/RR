#!/usr/bin/env python3
"""NWBU EP.02 S05+S06 — test-frame stage (s05_s06_test_1). Derived from ep02/s04/build/build_s04_test.py (same engine patching, engine never written).
S02 src + office_shared are included because S05/S06 reuse their helpers (S02E2.H, OFFICE). Writes a NEW file ep02/s05_s06/build/nwbu_ep02_s05_s06_test1.html (not committed, ~11 MB: narration embedded).
LOOKS rows = S05_SCENE_PLAN_CARD.md section 4 (navy night) and S06_SCENE_PLAN_CARD.md section 4 (Pre-dawn Gold); times = S05_S06_SHOT_TIMING_v1.md.
Run: python3 no_way_but_up/ep02/s05_s06/build/build_s05_s06_test.py [--overwrite]
"""
import hashlib, base64, json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent            # no_way_but_up/ep02/s05_s06/build
EP02 = HERE.parent.parent                         # no_way_but_up/ep02
NWBU = EP02.parent                                # no_way_but_up
ENGINE = NWBU / 'engine' / 'stranded_export_template.html'
OUT = HERE / 'nwbu_ep02_s05_s06_test1.html'
CFG = json.loads((EP02 / 'episode_config.json').read_text(encoding='utf-8'))
MP3 = EP02 / 'build' / 'nwbu_ep02_narration_v1.mp3'
CAPJS = EP02 / 'build' / 'captions_emb_nwbu_ep02_v1.js'
MODULES = [NWBU / 'characters/natee/natee_v6b.js', NWBU / 'characters/natee/props_v6b.js',
           NWBU / 'characters/teamlead/teamlead_v1.js',
           EP02 / 's02_s03' / 'src' / 'office_shared.js']
SCENE = EP02 / 's02_s03' / 'src' / 's02.js'
SCENE3 = HERE.parent / 'src' / 's05.js'
SCENE4 = HERE.parent / 'src' / 's06.js'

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

sub('<title>Stranded EP.9 — The First Movement · stage 1j</title>', '<title>NO WAY BUT UP EP.02 — S05+S06 scene · stage s05_s06_test_1</title>', 'title')
sub('<h2>STRANDED EP.9</h2>', '<h2>NO WAY BUT UP EP.02</h2>', 'loading title')
sub('max="261.66"', 'max="%s"' % TOTAL, 'seek max')
mods = ''.join('<script>\n/* inlined verbatim from no_way_but_up/%s */\n%s\n</script>\n' % (p.relative_to(NWBU), p.read_text(encoding='utf-8')) for p in MODULES)
sub('<script>window.CAPTIONS_EMB={};</script>', mods + '<script>\n' + SCENE.read_text(encoding='utf-8') + '\n</script>\n<script>\n' + SCENE3.read_text(encoding='utf-8') + '\n</script>\n<script>\n' + SCENE4.read_text(encoding='utf-8') + '\n</script>\n' + CAPJS.read_text(encoding='utf-8').strip().join(['<script>', '</script>']), 'captions + modules + scene')
sub('<script>window.AUDIO_B64="";</script>', '<script>window.AUDIO_B64="%s";</script>' % base64.b64encode(mp3).decode(), 'audio')
sub("const MP3_MD5_ATTACHED = '438cc7643e32a0a5ba4147a6173dbbc5';", "const MP3_MD5_ATTACHED = '%s';" % md5, 'md5')

S5 = [(186.00,192.60),(192.60,194.78),(194.78,198.03),(198.03,209.01),(209.01,213.03),(213.03,218.86),(218.86,226.65),(226.65,231.00)]
S6 = [(231.00,235.73),(235.73,236.91),(236.91,244.60),(244.60,248.04),(248.04,255.00),(255.00,257.61),(257.61,268.00)]
BLACK = "f: t => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }"
rows = ["  { t0: 0.0, t1: 186.0, n: 'placeholder: S01-S04 not in this stage (plain black)', %s }," % BLACK]
rows += ["  { t0: %s, t1: %s, n: 'S05-%d', f: t => S05E2.draw(t, %d) }," % (a_, b_, i+1, i) for i, (a_, b_) in enumerate(S5)]
rows += ["  { t0: %s, t1: %s, n: 'S06-%d', f: t => S06E2.draw(t, %d) }," % (a_, b_, i+1, i) for i, (a_, b_) in enumerate(S6)]
rows.append("  { t0: 268.0, t1: %s, n: 'placeholder: S07 .. S08 not in this stage (plain black)', %s }," % (TOTAL, BLACK))
SHOTS = "const SHOTS = [   // NWBU EP.02 S05+S06 (stage s05_s06_test_1), times from cue_table (S05_S06_SHOT_TIMING_v1.md)\n" + "\n".join(rows) + "\n];"
sub_block('const SHOTS = [', '\n];', SHOTS, 'SHOTS')

# LOOKS (fields: sat mul tint ta lift cap vig con haze hz grain bloom); starting values from the cards, tuned by eye
def R(sat, mul, tint, ta, lift, cap, vig, con, haze, hz, grain, bloom): return (sat, mul, tint, ta, lift, cap, vig, con, haze, hz, grain, bloom)
NIGHT0 = [R(-.22,[118,132,168],[40,60,112],.30,[6,8,16],[212,222,240],.66,.12,[34,52,96],.05,.55,.16), R(-.16,[132,144,180],[44,62,114],.28,[8,10,18],[222,228,244],.62,.12,[36,54,98],.045,.55,.22),
 R(-.16,[130,142,178],[44,62,114],.28,[8,10,18],[220,226,242],.60,.12,[36,54,98],.045,.55,.18), R(-.20,[138,150,186],[46,64,116],.28,[8,10,18],[222,228,244],.58,.12,[38,56,100],.05,.55,.16),
 R(-.30,[112,124,160],[36,54,104],.34,[5,7,14],[208,218,238],.70,.12,[32,48,92],.05,.56,.12), R(-.22,[124,136,172],[40,58,108],.30,[7,9,16],[216,224,240],.62,.12,[36,54,98],.045,.55,.18),
 R(-.18,[128,140,176],[42,60,110],.28,[7,9,16],[218,226,242],.60,.12,[36,54,98],.045,.55,.20), R(-.28,[104,116,152],[34,52,100],.34,[5,6,13],[204,214,234],.68,.14,[32,48,92],.05,.56,.22)]
NIGHT = [R(r[0],[min(255,int(v*1.10)) for v in r[1]],r[2],round(r[3]*.62,2),r[4],r[5],r[6],r[7],r[8],r[9],r[10],r[11]) for r in NIGHT0]
GOLD = [R(-.02,[232,226,222],[255,198,134],.14,[14,12,14],[250,242,230],.40,.06,[255,214,170],.05,.46,.20), R(-.02,[232,226,222],[255,198,134],.14,[14,12,14],[250,242,230],.40,.06,[255,214,170],.05,.46,.24),
 R(-.06,[220,216,214],[250,196,140],.16,[14,12,15],[246,240,232],.44,.06,[250,212,172],.05,.46,.22), R(0,[238,232,226],[255,204,146],.18,[15,13,14],[250,244,234],.38,.06,[255,216,174],.055,.45,.26),
 R(-.04,[226,224,222],[255,206,150],.20,[14,13,14],[250,244,236],.42,.07,[255,218,178],.06,.45,.30), R(-.04,[228,224,222],[252,206,156],.16,[14,13,14],[248,242,234],.46,.08,[250,214,176],.05,.46,.20),
 R(.02,[242,236,228],[255,208,150],.22,[16,14,14],[252,246,236],.34,.06,[255,220,176],.06,.44,.34)]
def row(r):
    s, m, ti, ta, lf, cp, vg, cn, hz_, hzz, gr, bl = r
    return "sat: %s, mul: %s, tint: %s, ta: %s, lift: %s, cap: %s, vig: %s, con: %s, haze: %s, hz: %s, grain: %s, bloom: %s" % (s, m, ti, ta, lf, cp, vg, cn, hz_, hzz, gr, bl)
GREY = (-.38,[202,208,216],[144,152,166],.22,[12,12,15],[228,232,240],.60,.08,[162,170,184],.045,.50,.08)   # S04 last row (what S05 dissolves from)
cuts = [(0.0, GREY)] + [(a_, NIGHT[i]) for i, (a_, b_) in enumerate(S5)] + [(a_, GOLD[i]) for i, (a_, b_) in enumerate(S6)] + [(268.0, GOLD[-1])]
LOOKS = 'const LOOKS = [   // NWBU EP.02 S05 (navy night) + S06 (Pre-dawn Gold): card section 4 starting values, tuned by eye\n' + ''.join('  { t: %s, a: %s, b: %s, %s },\n' % (c, round(c-.15,2), round(c+.15,2), row(Lr)) for c, Lr in cuts) + '];'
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
