#!/usr/bin/env python3
"""NWBU EP.01 stage s25_1 — S02 A NEW LEVEL (22.0–40.0, Warm Gold) + S05 WALKING AWAY (77.6–96.6, Muted Grey).
Same anchors as build_s68_stage1.py / build_s34_stage1.py (see their docstrings for the grep -n list); only SHOTS, LOOKS, the module list and the scene file differ.
Reads the COPY no_way_but_up/engine/stranded_export_template.html as text (never written), applies exact-text patches in memory
(each anchor must match exactly once, else the build stops) and writes a NEW file ep01/build/nwbu_ep01_s25_stage1.html.
Refuses to overwrite. Run from anywhere: python3 no_way_but_up/ep01/build/build_s25_stage1.py
"""
import hashlib, base64, json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent            # no_way_but_up/ep01/build
NWBU = HERE.parent.parent                         # no_way_but_up
ENGINE = NWBU / 'engine' / 'stranded_export_template.html'
OUT = HERE / 'nwbu_ep01_s25_stage1.html'
CFG = json.loads((HERE.parent / 'episode_config.json').read_text(encoding='utf-8'))
MP3 = HERE / 'nwbu_ep01_narration_v1.mp3'
CAPJS = HERE / 'captions_emb_nwbu_ep01_v1.js'
MODULES = [NWBU / 'characters/natee/natee_v6b.js', NWBU / 'characters/natee/props_v6b.js', NWBU / 'characters/pakin/pakin_v2.js']   # Natee + Phakin
SCENE = HERE / 'src' / 's02_s05.js'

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

sub('<title>Stranded EP.9 — The First Movement · stage 1j</title>', '<title>NO WAY BUT UP EP.01 — S02+S05 · stage s25_1</title>', 'title')
sub('<h2>STRANDED EP.9</h2>', '<h2>NO WAY BUT UP EP.01</h2>', 'loading title')
sub('max="261.66"', 'max="%s"' % TOTAL, 'seek max')
mods = ''.join('<script>\n/* inlined verbatim from no_way_but_up/%s */\n%s\n</script>\n' % (p.relative_to(NWBU), p.read_text(encoding='utf-8')) for p in MODULES)
sub('<script>window.CAPTIONS_EMB={};</script>', mods + '<script>\n' + SCENE.read_text(encoding='utf-8') + '\n</script>\n' + CAPJS.read_text(encoding='utf-8').strip().join(['<script>', '</script>']), 'captions + modules + scene')
sub('<script>window.AUDIO_B64="";</script>', '<script>window.AUDIO_B64="%s";</script>' % base64.b64encode(mp3).decode(), 'audio')
sub("const MP3_MD5_ATTACHED = '438cc7643e32a0a5ba4147a6173dbbc5';", "const MP3_MD5_ATTACHED = '%s';" % md5, 'md5')
SH = [(22.00,26.11,'S02-1 medium: Natee at the laptop, new mail row (blank bars) · SFX-03 at 22.10 · N3 22.38–25.75'),
 (26.11,29.87,'S02-2 medium: Phakin at his desk · P4 26.47–29.52'),
 (29.87,33.60,'S02-3 close: Natee · N4 30.21–33.26'),
 (33.60,35.40,'S02-4 medium: Phakin · P5 33.93–34.63 · closes the laptop, SFX-04 at 34.97'),
 (35.40,40.00,'S02-5 wide: Phakin gets up and walks out left, Natee alone · hold in silence to 40.00'),
 (77.60,81.20,'S05-1 wide: grey office, Natee walks in to his desk'),
 (81.20,84.60,'S05-2 medium: tears the tape on the box · SFX-11 at 82.20'),
 (84.60,87.60,'S05-3 close on the hands: mug into the box SFX-12 at 86.10, document SFX-12 at 87.55'),
 (87.60,92.20,'S05-4 close face · N11 88.69–91.87'),
 (92.20,94.20,'S05-5 medium: lifts the box, looks at the empty desk'),
 (94.20,96.60,'S05-6 wide: walks out left with the box · SFX-13 footsteps 94.25–96.45')]
BLACK = "f: t => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }"
rows = ["  { t0: 0,  t1: 22.0, n: 'placeholder: scene 1 not built in this stage (plain black)', %s }," % BLACK]
for k,(a,b,n) in enumerate(SH):
    rows.append("  { t0: %s, t1: %s, n: '%s', f: t => S25.draw(t, %d) }," % (a,b,n,k))
    if k == 4: rows.append("  { t0: 40.0, t1: 77.6, n: 'placeholder: scenes 3-4 not built in this stage (plain black)', %s }," % BLACK)
rows.append("  { t0: 96.6, t1: %s, n: 'placeholder: scenes 6-9 not built in this stage (plain black)', %s }," % (TOTAL, BLACK))
SHOTS = "const SHOTS = [   // NWBU EP.01 S02+S05 (stage s25_1) — shot plan approved by the user 2026-11-27\n" + "\n".join(rows) + "\n];"
sub_block('const SHOTS = [', '\n];', SHOTS, 'SHOTS')
GREY = "sat: -0.3, mul: [226, 228, 232], tint: [150, 156, 168], ta: 0.2, lift: [14, 14, 16], cap: [236, 238, 242], vig: 0.48, con: 0.06, haze: [170, 175, 185], hz: 0.04, grain: 0.5, bloom: 0.1"
WARM = "sat: 0.04, mul: [255, 238, 206], tint: [255, 196, 110], ta: 0.22, lift: [22, 15, 8], cap: [255, 244, 222], vig: 0.42, con: 0.08, haze: [255, 214, 150], hz: 0.035, grain: 0.45, bloom: 0.2"
cuts = [(0.0, WARM), (22.0, WARM)] + [(x[0], WARM) for x in SH[1:5]] + [(40.0, WARM), (77.6, GREY)] + [(x[0], GREY) for x in SH[6:]] + [(96.6, GREY)]
LOOKS = 'const LOOKS = [   // NWBU S02 Warm Gold / S05 Muted Grey (one row per cut; the switch sits on the black placeholder 40.0–77.6)\n' + ''.join('  { t: %s, a: %s, b: %s, %s },\n' % (c, round(c-.15,2), round(c+.15,2), L) for c, L in cuts) + '];'
sub_block('const LOOKS = [', '\n];', LOOKS, 'LOOKS')
sub('const TOTAL = 261.66;', 'const TOTAL = %s;' % TOTAL, 'TOTAL')
sub('const SCENE_NAMES = N9.scene;', 'const SCENE_NAMES = %s;' % json.dumps(CFG['scene_names'], ensure_ascii=False), 'scene names')
sub("'ผู้บรรยาย': '#E6ECE8' };", "'ผู้บรรยาย': '#E6ECE8', 'นที': '#6EC1FF', 'ภาคิน': '#FF8A7A', 'มีนา': '#FFD27A' };   // NWBU temporary subtitle colours (user OK 2026-11-27)", 'speaker colours')
sub('function drawTitle(t) { // cover: 0.3–2.8 s, top band only (the hook plays underneath)\n', 'function drawTitle(t) { return;   // NWBU s25_1: the EP.9 cover title is disabled (no on-screen text without the user\'s original)\n', 'drawTitle off')

if OUT.exists() and '--overwrite' not in sys.argv: sys.exit('refusing to overwrite existing ' + OUT.name + ' (stage files are never overwritten: pick a new stage id)')
OUT.write_text(html, encoding='utf-8'); print('wrote', OUT, len(html), 'bytes · mp3 md5', md5, '· TOTAL', TOTAL)
