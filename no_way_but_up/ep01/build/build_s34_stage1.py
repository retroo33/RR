#!/usr/bin/env python3
"""NO WAY BUT UP EP.01 — stage s34_1: S03 "THE MEETING" (40.00–56.00 s) + S04 "THE BETRAYAL" (56.00–77.60 s), Cold Blue.
Same anchors as build_s34_stage1.py (see its docstring for the grep -n list); only SHOTS, LOOKS, BUILT_SCENES and the scene file differ.
Reads the COPY no_way_but_up/engine/stranded_export_template.html as text (never written), applies exact-text patches in memory
(each anchor must match exactly once, else the build stops) and writes a NEW file ep01/build/nwbu_ep01_s34_stage1.html.
Refuses to overwrite. Run from anywhere: python3 no_way_but_up/ep01/build/build_s34_stage1.py

Patched anchors (found with grep -n in the copy; line numbers of the copy at 08aa85a):
  6    <title>                          -> NWBU EP.01 title (UI only)
  53   loading <h2>STRANDED EP.9</h2>  -> NO WAY BUT UP EP.01 (UI only)
  64   seek max="261.66"               -> 185.2
  87   window.CAPTIONS_EMB={}          -> ep01/build/captions_emb_nwbu_ep01_v1.js (unchanged content)
  91   window.AUDIO_B64=""             -> base64 of ep01/build/nwbu_ep01_narration_v1.mp3 (used for the mouth envelope; the video export is silent)
  6346 MP3_MD5_ATTACHED                -> md5 of that mp3
  9092 const SHOTS = [ ... ];          -> S01 shots 1–5 + one plain black placeholder 22.0–185.2 (scenes 2–9 not built)
  9149 const LOOKS = [ ... ];          -> Warm Gold look, one row per shot
  9246 const TOTAL = 261.66            -> 185.2 (captions duration)
  9248 SCENE_NAMES = N9.scene          -> episode_config.json scene_names
  9249 SPK_COL                          -> + นที #6EC1FF, ภาคิน #FF8A7A, มีนา #FFD27A (temporary, approved for use 2026-11-27)
  9251 BUILT_SCENES = 8                -> 1
  9302 drawTitle()                      -> returns at once (the EP.9 cover title is Stranded text; NWBU on-screen text needs the user's original)
Inserted before the captions script: the locked character modules (read-only, inlined verbatim) + ep01/build/src/s03_s04.js.
Not touched: AudioContext clock, captions drawing, export, renderShots / dissolve (cutHalf7), grade code.
"""
import hashlib, base64, json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent            # no_way_but_up/ep01/build
NWBU = HERE.parent.parent                         # no_way_but_up
ENGINE = NWBU / 'engine' / 'stranded_export_template.html'
OUT = HERE / 'nwbu_ep01_s34_stage1.html'
CFG = json.loads((HERE.parent / 'episode_config.json').read_text(encoding='utf-8'))
MP3 = HERE / 'nwbu_ep01_narration_v1.mp3'
CAPJS = HERE / 'captions_emb_nwbu_ep01_v1.js'
MODULES = [NWBU / 'characters/natee/natee_v6b.js', NWBU / 'characters/natee/props_v6b.js', NWBU / 'characters/pakin/pakin_v2.js']
SCENE = HERE / 'src' / 's03_s04.js'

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

sub('<title>Stranded EP.9 — The First Movement · stage 1j</title>', '<title>NO WAY BUT UP EP.01 — S01 test · stage s01_1</title>', 'title')
sub('<h2>STRANDED EP.9</h2>', '<h2>NO WAY BUT UP EP.01</h2>', 'loading title')
sub('max="261.66"', 'max="%s"' % TOTAL, 'seek max')
mods = ''.join('<script>\n/* inlined verbatim from no_way_but_up/%s */\n%s\n</script>\n' % (p.relative_to(NWBU), p.read_text(encoding='utf-8')) for p in MODULES)
sub('<script>window.CAPTIONS_EMB={};</script>', mods + '<script>\n' + SCENE.read_text(encoding='utf-8') + '\n</script>\n' + CAPJS.read_text(encoding='utf-8').strip().join(['<script>', '</script>']), 'captions + modules + scene')
sub('<script>window.AUDIO_B64="";</script>', '<script>window.AUDIO_B64="%s";</script>' % base64.b64encode(mp3).decode(), 'audio')
sub("const MP3_MD5_ATTACHED = '438cc7643e32a0a5ba4147a6173dbbc5';", "const MP3_MD5_ATTACHED = '%s';" % md5, 'md5')
SH = [(40.00,42.97,'S03-1 wide: Natee enters through the door and walks to his chair · N5 40.43–42.61','S03'),(42.97,45.40,'S03-2 Phakin seated, hand on the folder · P6 43.32–45.02','S03'),
 (45.40,47.74,'S03-3 Natee seated opposite, uneasy · N6 45.78–47.28','S03'),(47.74,50.21,'S03-4 Phakin slides the document across the table · P7 48.20–49.87 · SFX-06','S03'),
 (50.21,56.00,'S03-5 Natee close, shocked · N7 50.55–52.35 · hold in silence to 56.00','S03'),(56.00,58.65,'S04-1 Natee, low and tense · N8 56.30–58.30','S04'),
 (58.65,61.12,'S04-2 Phakin looks away · P8 59.00–60.71','S04'),(61.12,64.07,'S04-3 Natee leans in · N9 61.52–63.70','S04'),(64.07,69.21,'S04-4 Phakin, cold and steady · P9 64.43–68.85','S04'),
 (69.21,72.01,'S04-5 Natee close, broken · N10 69.56–71.65','S04'),(72.01,75.00,'S04-6 two-shot: Natee puts the document down at 72.15 · P10 72.37–74.51 · SFX-08','S04'),
 (75.00,77.60,'S04-7 wide: Phakin rises, walks out, door closes ~77.0 · SFX-09/10 · silence to 77.60','S04')]
rows = ['  { t0: 0,  t1: 40.0, n: \'placeholder: scenes 1–2 not built in this stage (plain black)\', f: t => { ctx.fillStyle = \'#000\'; ctx.fillRect(0, 0, W, H); } },']
for k,(a,b,n,_) in enumerate(SH): rows.append("  { t0: %s, t1: %s, n: '%s', f: t => S34.draw(t, %d) }," % (a,b,n,k))
rows.append("  { t0: 77.6, t1: %s, n: 'placeholder: scenes 5–9 not built (plain black)', f: t => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); } }," % TOTAL)
SHOTS = "const SHOTS = [   // NWBU EP.01 S03+S04 (stage s34_1) — shot plan approved by the user 2026-11-27\n" + "\n".join(rows) + "\n];"
sub_block('const SHOTS = [', '\n];', SHOTS, 'SHOTS')
COLD = "sat: -0.1, mul: [214, 228, 255], tint: [96, 140, 224], ta: 0.24, lift: [8, 14, 28], cap: [222, 236, 255], vig: 0.5, con: 0.1, haze: [140, 176, 230], hz: 0.035, grain: 0.45, bloom: 0.14"
cuts = [0.0, 40.0] + [x[0] for x in SH[1:]] + [77.6]
LOOKS = 'const LOOKS = [   // NWBU S03+S04 Cold Blue (one row per cut, same values; first and last rows cover the black placeholders)\n' + ''.join('  { t: %s, a: %s, b: %s, %s },\n' % (c, round(c-.15,2), round(c+.15,2), COLD) for c in cuts) + '];'
sub_block('const LOOKS = [', '\n];', LOOKS, 'LOOKS')
sub('const TOTAL = 261.66;', 'const TOTAL = %s;' % TOTAL, 'TOTAL')
sub('const SCENE_NAMES = N9.scene;', 'const SCENE_NAMES = %s;' % json.dumps(CFG['scene_names'], ensure_ascii=False), 'scene names')
sub("'ผู้บรรยาย': '#E6ECE8' };", "'ผู้บรรยาย': '#E6ECE8', 'นที': '#6EC1FF', 'ภาคิน': '#FF8A7A', 'มีนา': '#FFD27A' };   // NWBU temporary subtitle colours (user OK 2026-11-27)", 'speaker colours')
sub('const BUILT_SCENES = 8;', 'const BUILT_SCENES = 4;', 'BUILT_SCENES')
sub('function drawTitle(t) { // cover: 0.3–2.8 s, top band only (the hook plays underneath)\n', 'function drawTitle(t) { return;   // NWBU s34_1: the EP.9 cover title is disabled (no on-screen text without the user\'s original)\n', 'drawTitle off')

if OUT.exists() and '--overwrite' not in sys.argv: sys.exit('refusing to overwrite existing ' + OUT.name + ' (stage files are never overwritten: pick a new stage id)')
OUT.write_text(html, encoding='utf-8'); print('wrote', OUT, len(html), 'bytes · mp3 md5', md5, '· TOTAL', TOTAL)
