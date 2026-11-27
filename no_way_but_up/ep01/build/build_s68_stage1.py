#!/usr/bin/env python3
"""NWBU EP.01 stage s68_1 — S06 NOTHING LEFT (96.6–120.6, Muted Grey) + S08 ONE MORE CHANCE (142.6–164.6, Soft Warm).
Same anchors as build_s34_stage1.py (see its docstring for the grep -n list); only SHOTS, LOOKS, the module list and the scene file differ.
Reads the COPY no_way_but_up/engine/stranded_export_template.html as text (never written), applies exact-text patches in memory
(each anchor must match exactly once, else the build stops) and writes a NEW file ep01/build/nwbu_ep01_s68_stage1.html.
Refuses to overwrite. Run from anywhere: python3 no_way_but_up/ep01/build/build_s68_stage1.py
"""
import hashlib, base64, json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent            # no_way_but_up/ep01/build
NWBU = HERE.parent.parent                         # no_way_but_up
ENGINE = NWBU / 'engine' / 'stranded_export_template.html'
OUT = HERE / 'nwbu_ep01_s68_stage1.html'
CFG = json.loads((HERE.parent / 'episode_config.json').read_text(encoding='utf-8'))
MP3 = HERE / 'nwbu_ep01_narration_v1.mp3'
CAPJS = HERE / 'captions_emb_nwbu_ep01_v1.js'
MODULES = [NWBU / 'characters/natee/natee_v6b.js', NWBU / 'characters/natee/props_v6b.js']   # S06/S08: Natee only
SCENE = HERE / 'src' / 's06_s08.js'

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

sub('<title>Stranded EP.9 — The First Movement · stage 1j</title>', '<title>NO WAY BUT UP EP.01 — S06+S08 · stage s68_1</title>', 'title')
sub('<h2>STRANDED EP.9</h2>', '<h2>NO WAY BUT UP EP.01</h2>', 'loading title')
sub('max="261.66"', 'max="%s"' % TOTAL, 'seek max')
mods = ''.join('<script>\n/* inlined verbatim from no_way_but_up/%s */\n%s\n</script>\n' % (p.relative_to(NWBU), p.read_text(encoding='utf-8')) for p in MODULES)
sub('<script>window.CAPTIONS_EMB={};</script>', mods + '<script>\n' + SCENE.read_text(encoding='utf-8') + '\n</script>\n' + CAPJS.read_text(encoding='utf-8').strip().join(['<script>', '</script>']), 'captions + modules + scene')
sub('<script>window.AUDIO_B64="";</script>', '<script>window.AUDIO_B64="%s";</script>' % base64.b64encode(mp3).decode(), 'audio')
sub("const MP3_MD5_ATTACHED = '438cc7643e32a0a5ba4147a6173dbbc5';", "const MP3_MD5_ATTACHED = '%s';" % md5, 'md5')
SH = [(96.60,99.20,'S06-1 wide: door opens, Natee walks in with the box','S06'),(99.20,101.80,'S06-2 medium: box down on the cabinet · SFX-15 at 100.6','S06'),
 (101.80,104.40,'S06-3 wide: walks to the middle, looks round the empty room','S06'),(104.40,106.80,'S06-4 medium wide: walks to the window','S06'),
 (106.80,109.20,'S06-5 phone in hand: rent notification · SFX-18 at 107.4','S06'),(109.20,111.60,'S06-6 phone at the ear, no answer, hangs up · SFX-16 ~109.8 / SFX-17 110.95','S06'),
 (111.60,115.07,'S06-7 close · N12 112.27–114.62','S06'),(115.07,120.60,'S06-8 close · N13 115.53–117.19 · hold in silence to 120.60','S06'),
 (142.60,145.20,'S08-1 wide: morning, seated at the desk, laptop closed','S08'),(145.20,148.00,'S08-2 medium: opens the laptop · SFX-23 at 145.75 · typing (SFX-24 bed)','S08'),
 (148.00,150.40,'S08-3 screen: job page (blank bars, no text)','S08'),(150.40,155.48,'S08-4 close · N16 151.46–153.91 · typing slows and stops','S08'),
 (155.48,159.95,'S08-5 medium: hand to the mouse, hesitates · N17 157.04–159.06','S08'),(159.95,162.20,'S08-6 hand on the mouse: click · SFX-25 at 160.9','S08'),
 (162.20,164.60,'S08-7 screen: check mark (no text) · SFX-26 at 162.5','S08')]
BLACK = "f: t => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }"
rows = ["  { t0: 0,  t1: 96.6, n: 'placeholder: scenes 1–5 not built in this stage (plain black)', %s }," % BLACK]
for k,(a,b,n,_) in enumerate(SH):
    rows.append("  { t0: %s, t1: %s, n: '%s', f: t => S68.draw(t, %d) }," % (a,b,n,k))
    if k == 7: rows.append("  { t0: 120.6, t1: 142.6, n: 'placeholder: scene 7 not built in this stage (plain black)', %s }," % BLACK)
rows.append("  { t0: 164.6, t1: %s, n: 'placeholder: scene 9 not built in this stage (plain black)', %s }," % (TOTAL, BLACK))
SHOTS = "const SHOTS = [   // NWBU EP.01 S06+S08 (stage s68_1) — shot plan approved by the user 2026-11-27\n" + "\n".join(rows) + "\n];"
sub_block('const SHOTS = [', '\n];', SHOTS, 'SHOTS')
GREY = "sat: -0.3, mul: [226, 228, 232], tint: [150, 156, 168], ta: 0.2, lift: [14, 14, 16], cap: [236, 238, 242], vig: 0.48, con: 0.06, haze: [170, 175, 185], hz: 0.04, grain: 0.5, bloom: 0.1"
SOFT = "sat: 0.0, mul: [255, 242, 226], tint: [250, 205, 160], ta: 0.16, lift: [18, 14, 10], cap: [255, 246, 232], vig: 0.38, con: 0.06, haze: [255, 225, 190], hz: 0.035, grain: 0.4, bloom: 0.18"
cuts = [(0.0, GREY), (96.6, GREY)] + [(x[0], GREY) for x in SH[1:8]] + [(120.6, GREY), (142.6, SOFT)] + [(x[0], SOFT) for x in SH[9:]] + [(164.6, SOFT)]
LOOKS = 'const LOOKS = [   // NWBU S06 Muted Grey / S08 Soft Warm (one row per cut; the switch sits on the black placeholder 120.6–142.6)\n' + ''.join('  { t: %s, a: %s, b: %s, %s },\n' % (c, round(c-.15,2), round(c+.15,2), L) for c, L in cuts) + '];'
sub_block('const LOOKS = [', '\n];', LOOKS, 'LOOKS')
sub('const TOTAL = 261.66;', 'const TOTAL = %s;' % TOTAL, 'TOTAL')
sub('const SCENE_NAMES = N9.scene;', 'const SCENE_NAMES = %s;' % json.dumps(CFG['scene_names'], ensure_ascii=False), 'scene names')
sub("'ผู้บรรยาย': '#E6ECE8' };", "'ผู้บรรยาย': '#E6ECE8', 'นที': '#6EC1FF', 'ภาคิน': '#FF8A7A', 'มีนา': '#FFD27A' };   // NWBU temporary subtitle colours (user OK 2026-11-27)", 'speaker colours')
sub('function drawTitle(t) { // cover: 0.3–2.8 s, top band only (the hook plays underneath)\n', 'function drawTitle(t) { return;   // NWBU s68_1: the EP.9 cover title is disabled (no on-screen text without the user\'s original)\n', 'drawTitle off')

if OUT.exists() and '--overwrite' not in sys.argv: sys.exit('refusing to overwrite existing ' + OUT.name + ' (stage files are never overwritten: pick a new stage id)')
OUT.write_text(html, encoding='utf-8'); print('wrote', OUT, len(html), 'bytes · mp3 md5', md5, '· TOTAL', TOTAL)
