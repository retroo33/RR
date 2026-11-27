#!/usr/bin/env python3
"""NO WAY BUT UP EP.01 — stage s01_1: test scene S01 "THE GOOD OLD DAYS" (0.00–22.00 s).
Reads the COPY no_way_but_up/engine/stranded_export_template.html as text (never written), applies exact-text patches in memory
(each anchor must match exactly once, else the build stops) and writes a NEW file ep01/build/nwbu_ep01_s01_stage1.html.
Refuses to overwrite. Run from anywhere: python3 no_way_but_up/ep01/build/build_s01_stage1.py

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
Inserted before the captions script: the locked character modules (read-only, inlined verbatim) + ep01/build/src/s01.js.
Not touched: AudioContext clock, captions drawing, export, renderShots / dissolve (cutHalf7), grade code.
"""
import hashlib, base64, json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent            # no_way_but_up/ep01/build
NWBU = HERE.parent.parent                         # no_way_but_up
ENGINE = NWBU / 'engine' / 'stranded_export_template.html'
OUT = HERE / 'nwbu_ep01_s01_stage1.html'
CFG = json.loads((HERE.parent / 'episode_config.json').read_text(encoding='utf-8'))
MP3 = HERE / 'nwbu_ep01_narration_v1.mp3'
CAPJS = HERE / 'captions_emb_nwbu_ep01_v1.js'
MODULES = [NWBU / 'characters/natee/natee_v6b.js', NWBU / 'characters/natee/props_v6b.js', NWBU / 'characters/pakin/pakin_v2.js']
SCENE = HERE / 'src' / 's01.js'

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
SHOTS = '''const SHOTS = [   // NWBU EP.01 S01 (stage s01_1) — shot plan approved by the user 2026-11-27; cuts in the middle of the silences
  { t0: 0,     t1: 3.74,  n: 'S01-1 wide office, two desks, Phakin holds the CLIENT APPROVED document · P1 0.36–3.32', f: t => S01.draw(t, 0) },
  { t0: 3.74,  t1: 7.03,  n: 'S01-2 Natee typing on the laptop, then turns to Phakin · N1 4.16–6.72 · SFX-01 typing', f: t => S01.draw(t, 1) },
  { t0: 7.03,  t1: 11.74, n: 'S01-3 Phakin sets the coffee mug on Natee desk (contact 9.15) · P2 7.34–11.39 · SFX-02', f: t => S01.draw(t, 2) },
  { t0: 11.74, t1: 16.95, n: 'S01-4 Natee seated, laughs softly · N2 12.08–16.62', f: t => S01.draw(t, 3) },
  { t0: 16.95, t1: 22.0,  n: 'S01-5 two-shot · P3 17.27–19.16 · hold in silence to 22.00', f: t => S01.draw(t, 4) },
  { t0: 22.0,  t1: %s, n: 'placeholder: scenes 2–9 not built (plain black)', f: t => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); } },
];''' % TOTAL
sub_block('const SHOTS = [', '\n];', SHOTS, 'SHOTS')
WARM = "sat: 0.04, mul: [255, 238, 206], tint: [255, 196, 110], ta: 0.22, lift: [22, 15, 8], cap: [255, 244, 222], vig: 0.42, con: 0.08, haze: [255, 214, 150], hz: 0.035, grain: 0.45, bloom: 0.2"
rows = [('t: 0', None)] + [('t: %s, a: %s, b: %s' % (c, round(c - .15, 2), round(c + .15, 2)), c) for c in (3.74, 7.03, 11.74, 16.95, 22.0)]
LOOKS = 'const LOOKS = [   // NWBU S01 Warm Gold (one row per shot, same values; the last row is the black placeholder)\n' + ''.join('  { %s, %s },\n' % (r, WARM) for r, _ in rows) + '];'
sub_block('const LOOKS = [', '\n];', LOOKS, 'LOOKS')
sub('const TOTAL = 261.66;', 'const TOTAL = %s;' % TOTAL, 'TOTAL')
sub('const SCENE_NAMES = N9.scene;', 'const SCENE_NAMES = %s;' % json.dumps(CFG['scene_names'], ensure_ascii=False), 'scene names')
sub("'ผู้บรรยาย': '#E6ECE8' };", "'ผู้บรรยาย': '#E6ECE8', 'นที': '#6EC1FF', 'ภาคิน': '#FF8A7A', 'มีนา': '#FFD27A' };   // NWBU temporary subtitle colours (user OK 2026-11-27)", 'speaker colours')
sub('const BUILT_SCENES = 8;', 'const BUILT_SCENES = 1;', 'BUILT_SCENES')
sub('function drawTitle(t) { // cover: 0.3–2.8 s, top band only (the hook plays underneath)\n', 'function drawTitle(t) { return;   // NWBU s01_1: the EP.9 cover title is disabled (no on-screen text without the user\'s original)\n', 'drawTitle off')

if OUT.exists() and '--overwrite' not in sys.argv: sys.exit('refusing to overwrite existing ' + OUT.name + ' (stage files are never overwritten: pick a new stage id)')
OUT.write_text(html, encoding='utf-8'); print('wrote', OUT, len(html), 'bytes · mp3 md5', md5, '· TOTAL', TOTAL)
