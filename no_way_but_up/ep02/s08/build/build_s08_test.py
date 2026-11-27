#!/usr/bin/env python3
"""NWBU EP.02 S08 — test-frame stage (s08_test_1), shots 1..9 coded, only the approved test frames are rendered. Derived from ep02/s01/build/build_s01_scene.py (same anchors / engine copy, never written).
Writes a NEW file ep02/s08/build/nwbu_ep02_s08_test1.html (refuses to overwrite; not committed, ~11 MB because the narration is embedded). Run: python3 no_way_but_up/ep02/s08/build/build_s08_test.py
"""
import hashlib, base64, json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent            # no_way_but_up/ep02/s08/build
EP02 = HERE.parent.parent                         # no_way_but_up/ep02
NWBU = EP02.parent                                # no_way_but_up
ENGINE = NWBU / 'engine' / 'stranded_export_template.html'
OUT = HERE / 'nwbu_ep02_s08_test1.html'
CFG = json.loads((EP02 / 'episode_config.json').read_text(encoding='utf-8'))
MP3 = EP02 / 'build' / 'nwbu_ep02_narration_v1.mp3'
CAPJS = EP02 / 'build' / 'captions_emb_nwbu_ep02_v1.js'
MODULES = [NWBU / 'characters/natee/natee_v6b.js', NWBU / 'characters/natee/props_v6b.js']   # S06/S08: Natee only
SCENE = HERE.parent / 'src' / 's08.js'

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

sub('<title>Stranded EP.9 — The First Movement · stage 1j</title>', '<title>NO WAY BUT UP EP.02 — S08 scene · stage s08_test_1</title>', 'title')
sub('<h2>STRANDED EP.9</h2>', '<h2>NO WAY BUT UP EP.02</h2>', 'loading title')
sub('max="261.66"', 'max="%s"' % TOTAL, 'seek max')
mods = ''.join('<script>\n/* inlined verbatim from no_way_but_up/%s */\n%s\n</script>\n' % (p.relative_to(NWBU), p.read_text(encoding='utf-8')) for p in MODULES)
sub('<script>window.CAPTIONS_EMB={};</script>', mods + '<script>\n' + SCENE.read_text(encoding='utf-8') + '\n</script>\n' + CAPJS.read_text(encoding='utf-8').strip().join(['<script>', '</script>']), 'captions + modules + scene')
sub('<script>window.AUDIO_B64="";</script>', '<script>window.AUDIO_B64="%s";</script>' % base64.b64encode(mp3).decode(), 'audio')
sub("const MP3_MD5_ATTACHED = '438cc7643e32a0a5ba4147a6173dbbc5';", "const MP3_MD5_ATTACHED = '%s';" % md5, 'md5')
ST = [(320.00,326.10,'back',.80),(326.10,327.44,'ping',.86),(327.44,332.26,'type',.86),(332.26,337.30,'send',.86),(337.30,339.82,'down',.86),(339.82,343.64,'look',.84),(343.64,347.84,'turn',.84),(347.84,355.00,'work',.88),(355.00,362.80,'wide',.84),(362.80,366.00,'card',1.0)]
BLACK = "f: t => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }"
NAMES = {'back':'S08-1 sits on the bed, back to camera','ping':'S08-2 phone buzzes, message from Meena','type':'S08-3 finger over the screen, types and deletes','send':'S08-4 phone screen full frame: types and sends','down':'S08-4b cut back to Natee, phone face down','look':'S08-5 looks up at the wall of notes','turn':'S08-6 whisper, 2 s silence, turns, opens the laptop','work':'S08-7 types faster, eyes','wide':'S08-8 wide, the shadow grows','card':'S08-9 end-card'}
rows = ["  { t0: 0.0, t1: 320.0, n: 'placeholder: S01 .. S07 not in this stage (plain black)', %s }," % BLACK]
rows += ["  { t0: %s, t1: %s, n: '%s', f: t => S08E2.draw(t, %d) }," % (a_, b_, NAMES[k], i) for i, (a_, b_, k, _) in enumerate(ST)]
rows.append("  { t0: 366.0, t1: %s, n: 'tail', %s }," % (TOTAL, BLACK))
SHOTS = "const SHOTS = [   // NWBU EP.02 S08 (stage s08_test_1), times from cue_table after the S08 line_start change (S08_SHOT_TIMING_v2.md)\n" + "\n".join(rows) + "\n];"
sub_block('const SHOTS = [', '\n];', SHOTS, 'SHOTS')
def look(k):
    m=[round(v*k) for v in (226,228,232)]
    return "sat: -0.3, mul: [%d, %d, %d], tint: [150, 156, 168], ta: 0.2, lift: [8, 9, 12], cap: [236, 238, 242], vig: 0.48, con: 0.06, haze: [170, 175, 185], hz: 0.04, grain: 0.5, bloom: 0.1" % tuple(m)
cuts = [(0.0, look(.5))] + [(a_, look(k)) for a_, b_, n_, k in ST]
LOOKS = 'const LOOKS = [   // NWBU EP.02 S08: night, kept dark; scene palette painted in s08.js\n' + ''.join('  { t: %s, a: %s, b: %s, %s },\n' % (c, round(c-.15,2), round(c+.15,2), L) for c, L in cuts) + '];'
sub_block('const LOOKS = [', '\n];', LOOKS, 'LOOKS')
sub('const TOTAL = 261.66;', 'const TOTAL = %s;' % TOTAL, 'TOTAL')
sub('const SCENE_NAMES = N9.scene;', 'const SCENE_NAMES = %s;' % json.dumps(CFG['scene_names'], ensure_ascii=False), 'scene names')
sub("'ผู้บรรยาย': '#E6ECE8' };", "'ผู้บรรยาย': '#E6ECE8', 'นที': '#6EC1FF', 'นที (บรรยาย)': '#6EC1FF', 'นที (เสียงในหัว)': '#D8A7FF' };   // NWBU temporary subtitle colours (user OK 2026-11-27)", 'speaker colours')
sub('function drawTitle(t) { // cover: 0.3–2.8 s, top band only (the hook plays underneath)\n', 'function drawTitle(t) { return;   // NWBU s68_1: the EP.9 cover title is disabled (no on-screen text without the user\'s original)\n', 'drawTitle off')

sub('function drawEndCards(t) {', 'function drawEndCards(t) { return;   // NWBU S08: the EP.9 end cards are disabled (S08 draws its own end-card placeholder)\n', 'endcards off')
sub('function drawRuleCards9(t) {', 'function drawRuleCards9(t) { return;   // NWBU S08: EP.9 rule cards disabled\n', 'rulecards off')
if OUT.exists() and '--overwrite' not in sys.argv: sys.exit('refusing to overwrite existing ' + OUT.name + ' (stage files are never overwritten: pick a new stage id)')
OUT.write_text(html, encoding='utf-8'); print('wrote', OUT, len(html), 'bytes · mp3 md5', md5, '· TOTAL', TOTAL)
