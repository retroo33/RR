#!/usr/bin/env python3
"""NWBU EP.02 S02 — test-frame stage (s02_test_1), shots 1..7 coded; only the approved risky test frames are rendered.
Derived from ep02/s08/build/build_s08_test.py (same anchors / engine copy, never written).
Writes a NEW file ep02/s02_s03/build/nwbu_ep02_s02_test1.html (refuses to overwrite; not committed, ~11 MB because the narration is embedded).
Run: python3 no_way_but_up/ep02/s02_s03/build/build_s02_test.py [--overwrite]
LOOKS rows = S02_S03_SCENE_PLAN_CARD.md section 4.1 (Cold Fluorescent), times = S02_SHOT_TIMING_v1.md.
"""
import hashlib, base64, json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent            # no_way_but_up/ep02/s02_s03/build
EP02 = HERE.parent.parent                         # no_way_but_up/ep02
NWBU = EP02.parent                                # no_way_but_up
ENGINE = NWBU / 'engine' / 'stranded_export_template.html'
OUT = HERE / 'nwbu_ep02_s02_test1.html'
CFG = json.loads((EP02 / 'episode_config.json').read_text(encoding='utf-8'))
MP3 = EP02 / 'build' / 'nwbu_ep02_narration_v1.mp3'
CAPJS = EP02 / 'build' / 'captions_emb_nwbu_ep02_v1.js'
MODULES = [NWBU / 'characters/natee/natee_v6b.js', NWBU / 'characters/natee/props_v6b.js',
           NWBU / 'characters/ton/ton_v1.js', NWBU / 'characters/oat/oat_v1.js', NWBU / 'characters/fah/fah_v2.js',
           HERE.parent / 'src' / 'office_shared.js']
SCENE = HERE.parent / 'src' / 's02.js'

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

sub('<title>Stranded EP.9 — The First Movement · stage 1j</title>', '<title>NO WAY BUT UP EP.02 — S02 scene · stage s02_test_1</title>', 'title')
sub('<h2>STRANDED EP.9</h2>', '<h2>NO WAY BUT UP EP.02</h2>', 'loading title')
sub('max="261.66"', 'max="%s"' % TOTAL, 'seek max')
mods = ''.join('<script>\n/* inlined verbatim from no_way_but_up/%s */\n%s\n</script>\n' % (p.relative_to(NWBU), p.read_text(encoding='utf-8')) for p in MODULES)
sub('<script>window.CAPTIONS_EMB={};</script>', mods + '<script>\n' + SCENE.read_text(encoding='utf-8') + '\n</script>\n' + CAPJS.read_text(encoding='utf-8').strip().join(['<script>', '</script>']), 'captions + modules + scene')
sub('<script>window.AUDIO_B64="";</script>', '<script>window.AUDIO_B64="%s";</script>' % base64.b64encode(mp3).decode(), 'audio')
sub("const MP3_MD5_ATTACHED = '438cc7643e32a0a5ba4147a6173dbbc5';", "const MP3_MD5_ATTACHED = '%s';" % md5, 'md5')

# (t0, t1, key, name) — S02_SHOT_TIMING_v1.md
ST = [(50.00, 55.47, 'door', 'S02-1 POV: glass door opens on the long corridor'),
      (55.47, 58.97, 'greet', 'S02-2 Natee smiles hello, heads look up and down'),
      (58.97, 67.14, 'whisper', 'S02-3 Ton / Fah / Oat look over and laugh, stop'),
      (67.14, 72.11, 'point', 'S02-4 Ton points at the corner desk by the bin'),
      (72.11, 79.63, 'squeeze', 'S02-5 Natee walks past the high partitions, walls close in'),
      (79.63, 82.55, 'sit', 'S02-6 sits, puts the badge down, looks at the bin'),
      (82.55, 93.00, 'wide', 'S02-7 wide, high angle: small in the maze')]
BLACK = "f: t => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }"
rows = ["  { t0: 0.0, t1: 50.0, n: 'placeholder: S01 not in this stage (plain black)', %s }," % BLACK]
rows += ["  { t0: %s, t1: %s, n: '%s', f: t => S02E2.draw(t, %d) }," % (a_, b_, n_, i) for i, (a_, b_, k_, n_) in enumerate(ST)]
rows.append("  { t0: 93.0, t1: %s, n: 'placeholder: S03 .. S08 not in this stage (plain black)', %s }," % (TOTAL, BLACK))
SHOTS = "const SHOTS = [   // NWBU EP.02 S02 (stage s02_test_1), times from cue_table (S02_SHOT_TIMING_v1.md)\n" + "\n".join(rows) + "\n];"
sub_block('const SHOTS = [', '\n];', SHOTS, 'SHOTS')

# LOOKS: Cold Fluorescent, per shot (card 4.1); fields: sat mul tint ta lift cap vig con haze hz grain bloom
L = {
 'door':    (0.10, [236,248,244], [140,220,205], .20, [12,20,20], [240,252,248], 0.30, 0.06, [200,232,226], .07, .40, .30),
 'greet':   (0.12, [232,246,242], [140,220,205], .20, [12,20,20], [238,250,246], 0.35, 0.06, [200,232,226], .06, .40, .24),
 'whisper': (0.14, [226,242,238], [135,214,200], .20, [12,20,20], [236,248,244], 0.38, 0.08, [196,228,222], .06, .42, .22),
 'point':   (0.12, [230,245,241], [140,220,205], .20, [12,20,20], [238,250,246], 0.36, 0.06, [200,232,226], .06, .40, .24),
 'squeeze': (0.16, [220,238,234], [130,208,196], .22, [10,16,17], [232,246,242], 0.50, 0.12, [190,224,218], .05, .45, .20),
 'sit':     (0.18, [214,230,228], [126,200,190], .22, [10,16,17], [228,242,240], 0.45, 0.10, [186,220,214], .05, .45, .18),
 'wide':    (0.14, [226,240,238], [135,214,200], .20, [12,20,20], [236,248,244], 0.55, 0.08, [196,228,222], .08, .42, .22),
}
def row(k):
    s, m, ti, ta, lf, cp, vg, cn, hz_, hzz, gr, bl = L[k]
    return "sat: %s, mul: %s, tint: %s, ta: %s, lift: %s, cap: %s, vig: %s, con: %s, haze: %s, hz: %s, grain: %s, bloom: %s" % (s, m, ti, ta, lf, cp, vg, cn, hz_, hzz, gr, bl)
cuts = [(0.0, row('door'))] + [(a_, row(k_)) for a_, b_, k_, n_ in ST] + [(93.0, row('wide'))]
LOOKS = 'const LOOKS = [   // NWBU EP.02 S02: Cold Fluorescent (card 4.1); starting values, tuned by eye\n' + ''.join('  { t: %s, a: %s, b: %s, %s },\n' % (c, round(c-.15,2), round(c+.15,2), Lr) for c, Lr in cuts) + '];'
sub_block('const LOOKS = [', '\n];', LOOKS, 'LOOKS')
sub('const TOTAL = 261.66;', 'const TOTAL = %s;' % TOTAL, 'TOTAL')
sub('const SCENE_NAMES = N9.scene;', 'const SCENE_NAMES = %s;' % json.dumps(CFG['scene_names'], ensure_ascii=False), 'scene names')
SP = CFG['speakers']
sub("'ผู้บรรยาย': '#E6ECE8' };", "'ผู้บรรยาย': '#E6ECE8', 'นที': '#6EC1FF', 'นที (บรรยาย)': '#6EC1FF', 'นที (เสียงในหัว)': '#D8A7FF', 'ต้น': '%s', 'โอ๊ต': '%s' };   // NWBU temporary subtitle colours (episode_config speakers)" % (SP['ton'][1], SP['oat'][1]), 'speaker colours')
sub('function drawTitle(t) { // cover: 0.3–2.8 s, top band only (the hook plays underneath)\n', 'function drawTitle(t) { return;   // NWBU: the EP.9 cover title is disabled (no on-screen text without the user\'s original)\n', 'drawTitle off')
sub('function drawEndCards(t) {', 'function drawEndCards(t) { return;   // NWBU S02: the EP.9 end cards are disabled\n', 'endcards off')
sub('function drawRuleCards9(t) {', 'function drawRuleCards9(t) { return;   // NWBU S02: EP.9 rule cards disabled\n', 'rulecards off')
if OUT.exists() and '--overwrite' not in sys.argv: sys.exit('refusing to overwrite existing ' + OUT.name + ' (stage files are never overwritten: pick a new stage id, or pass --overwrite while iterating)')
OUT.write_text(html, encoding='utf-8'); print('wrote', OUT, len(html), 'bytes · mp3 md5', md5, '· TOTAL', TOTAL)
