#!/usr/bin/env python3
"""NWBU EP.01 stage s79_1 — S07 A STRANGER'S KINDNESS (120.6–142.6) + S09 NO WAY BUT UP (164.6–end), both Soft Warm.
Same anchors as build_s34_stage1.py (see its docstring for the grep -n list); only SHOTS, LOOKS, the module list and the scene file differ.
Reads the COPY no_way_but_up/engine/stranded_export_template.html as text (never written), applies exact-text patches in memory
(each anchor must match exactly once, else the build stops) and writes a NEW file ep01/build/nwbu_ep01_s79_stage1.html.
Refuses to overwrite. Run from anywhere: python3 no_way_but_up/ep01/build/build_s79_stage1.py
"""
import hashlib, base64, json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent            # no_way_but_up/ep01/build
NWBU = HERE.parent.parent                         # no_way_but_up
ENGINE = NWBU / 'engine' / 'stranded_export_template.html'
OUT = HERE / 'nwbu_ep01_s79_stage1.html'
CFG = json.loads((HERE.parent / 'episode_config.json').read_text(encoding='utf-8'))
MP3 = HERE / 'nwbu_ep01_narration_v1.mp3'
CAPJS = HERE / 'captions_emb_nwbu_ep01_v1.js'
MODULES = [NWBU / 'characters/natee/natee_v6b.js', NWBU / 'characters/natee/props_v6b.js', NWBU / 'characters/meena/meena_v2.js', NWBU / 'characters/meena/props_v2.js']   # S07: Natee + Meena (default v2); S09: Natee
SCENE68 = HERE / 'src' / 's06_s08.js'; SCENE = HERE / 'src' / 's07_s09.js'

html = ENGINE.read_text(encoding='utf-8')
SCENE68_TXT = SCENE68.read_text(encoding='utf-8')
_A = "  return { draw, SH, GY, S, T6, T8, SEAT_X, NB_X, CAB_TOP, BOX_W, MOUSE_X, MOUSE_WR, natee6, natee8 };"
if SCENE68_TXT.count(_A) != 1: sys.exit('PATCH FAILED (S68 room export): anchor matched %d times' % SCENE68_TXT.count(_A))
SCENE68_TXT = SCENE68_TXT.replace(_A, "  window.S68_ROOM = { drawBG, doorLeaf, laptopK, NB_X, BOX_W, SEAT_X };   // in-memory export added by build_s79_stage1.py (src/s06_s08.js itself is not edited)\n" + _A)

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

sub('<title>Stranded EP.9 — The First Movement · stage 1j</title>', '<title>NO WAY BUT UP EP.01 — S07+S09 · stage s79_1</title>', 'title')
sub('<h2>STRANDED EP.9</h2>', '<h2>NO WAY BUT UP EP.01</h2>', 'loading title')
sub('max="261.66"', 'max="%s"' % TOTAL, 'seek max')
mods = ''.join('<script>\n/* inlined verbatim from no_way_but_up/%s */\n%s\n</script>\n' % (p.relative_to(NWBU), p.read_text(encoding='utf-8')) for p in MODULES)
sub('<script>window.CAPTIONS_EMB={};</script>', mods + '<script>\n' + SCENE68_TXT + '\n</script>\n<script>\n' + SCENE.read_text(encoding='utf-8') + '\n</script>\n' + CAPJS.read_text(encoding='utf-8').strip().join(['<script>', '</script>']), 'captions + modules + scene')
sub('<script>window.AUDIO_B64="";</script>', '<script>window.AUDIO_B64="%s";</script>' % base64.b64encode(mp3).decode(), 'audio')
sub("const MP3_MD5_ATTACHED = '438cc7643e32a0a5ba4147a6173dbbc5';", "const MP3_MD5_ATTACHED = '%s';" % md5, 'md5')
SH = [(120.60,122.72,'S07-1 two-shot wide: Meena at the table holding the wallet · M1 121.11–122.32','S07'),(122.72,125.99,'S07-2 two-shot medium: she places the wallet (far arm) · SFX-21 at 123.55 · N14 123.13–125.58','S07'),
 (125.99,128.63,'S07-3 close Meena · M2 126.44–128.19','S07'),(128.63,130.20,'S07-4 close Natee, takes the wallet · N15 129.07–129.78','S07'),
 (130.20,135.50,'S07-5 close Meena · M3 130.62–133.79 · parting smile','S07'),(135.50,138.80,'S07-6 wide: she turns and walks to the counter','S07'),
 (138.80,142.60,'S07-7 Natee alone with the wallet, looks out of the window · SFX-22 café bed runs through the scene','S07'),
 (164.60,167.30,'S09-1 room wide: phone on the desk vibrates · SFX-27 at 164.9','S09'),(167.30,169.60,'S09-2 medium: walks to the desk, picks up the phone','S09'),
 (169.60,171.40,'S09-3 phone insert: notification 1 (icon + blank bars) · SFX-28 at 169.9','S09'),(171.40,173.74,'S09-4 phone insert: notification 2 · SFX-28 at 171.85','S09'),
 (173.74,177.20,'S09-5 close Natee reads · VO N18 173.74–176.78 (no lip sync)','S09'),(177.20,180.50,'S09-6 medium: phone face down on the desk · VO N19 177.67–183.02','S09'),
 (180.50,183.02,'S09-7 close Natee, looks out of the window','S09'),(183.02,TOTAL,'S09-8 hold + fade to black 183.3–184.3 · SFX-29 at 183.3 · black to the end','S09')]
BLACK = "f: t => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }"
rows = ["  { t0: 0,  t1: 120.6, n: 'placeholder: scenes 1–6 not built in this stage (plain black)', %s }," % BLACK]
for k,(a,b,n,_) in enumerate(SH):
    rows.append("  { t0: %s, t1: %s, n: '%s', f: t => S79.draw(t, %d) }," % (a,b,n,k))
    if k == 6: rows.append("  { t0: 142.6, t1: 164.6, n: 'placeholder: scene 8 not built in this stage (plain black)', %s }," % BLACK)
SHOTS = "const SHOTS = [   // NWBU EP.01 S07+S09 (stage s79_1) — shot plan approved by the user 2026-11-27\n" + "\n".join(rows) + "\n];"
sub_block('const SHOTS = [', '\n];', SHOTS, 'SHOTS')
SOFT = "sat: 0.0, mul: [255, 242, 226], tint: [250, 205, 160], ta: 0.16, lift: [18, 14, 10], cap: [255, 246, 232], vig: 0.38, con: 0.06, haze: [255, 225, 190], hz: 0.035, grain: 0.4, bloom: 0.18"
cuts = [(0.0, SOFT), (120.6, SOFT)] + [(x[0], SOFT) for x in SH[1:7]] + [(142.6, SOFT), (164.6, SOFT)] + [(x[0], SOFT) for x in SH[8:]]
LOOKS = 'const LOOKS = [   // NWBU S07 + S09 Soft Warm (one row per cut)\n' + ''.join('  { t: %s, a: %s, b: %s, %s },\n' % (c, round(c-.15,2), round(c+.15,2), L) for c, L in cuts) + '];'
sub_block('const LOOKS = [', '\n];', LOOKS, 'LOOKS')
sub('const TOTAL = 261.66;', 'const TOTAL = %s;' % TOTAL, 'TOTAL')
sub('const SCENE_NAMES = N9.scene;', 'const SCENE_NAMES = %s;' % json.dumps(CFG['scene_names'], ensure_ascii=False), 'scene names')
sub("'ผู้บรรยาย': '#E6ECE8' };", "'ผู้บรรยาย': '#E6ECE8', 'นที': '#6EC1FF', 'ภาคิน': '#FF8A7A', 'มีนา': '#FFD27A' };   // NWBU temporary subtitle colours (user OK 2026-11-27)", 'speaker colours')
sub('function drawTitle(t) { // cover: 0.3–2.8 s, top band only (the hook plays underneath)\n', 'function drawTitle(t) { return;   // NWBU s79_1: the EP.9 cover title is disabled (no on-screen text without the user\'s original)\n', 'drawTitle off')

if OUT.exists() and '--overwrite' not in sys.argv: sys.exit('refusing to overwrite existing ' + OUT.name + ' (stage files are never overwritten: pick a new stage id)')
OUT.write_text(html, encoding='utf-8'); print('wrote', OUT, len(html), 'bytes · mp3 md5', md5, '· TOTAL', TOTAL)
