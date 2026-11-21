#!/usr/bin/env python3
"""Build ep10/build/stranded_ep10_stage4.html (scenes 1-4 built) — same mechanism as build_stage3.py / build_stage2.py / build_stage1.py.

build_stage3.py is read as text; a block of stage-4 patches is inserted just before its final exec() and applied to the stage-2 text it
patches (every patch must match exactly once, else the build stops). engine/ and reference/ are never modified; stage 1-3 html and
scripts are never overwritten. Run from the repo root:
    python3 ep10/build/build_stage4.py
Scenes 1-3 (src/scene1-3.js, their SFX, CAPTIONS_EMB, AUDIO_B64) are used unchanged. src/scene4.js is spliced in after scene3.js; rows
4a-4e replace the scene 4 placeholder; SFX_terminal_1 @81.53 joins the RNS9 SFX list (key SFX_terminal_1, .opus, -14 dB under the speech peak).
The researcher stills (ep10/art/Gemini_Generated_Image_upm5y2upm5y2upm5.png, 2730x1536, two panels) are cut at x=1365, scaled to 540 px wide,
saved as JPEG and embedded as base64 in src/scene4_res.js (written here, spliced in before scene4.js, never printed).
"""
import base64, io, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ART = ROOT / 'ep10/art/Gemini_Generated_Image_upm5y2upm5y2upm5.png'

# ---------- researcher stills -> src/scene4_res.js ----------
from PIL import Image
im = Image.open(ART).convert('RGB')
assert im.size == (2730, 1536), im.size
halves = [im.crop((0, 0, 1365, 1536)), im.crop((1365, 0, 2730, 1536))]
sizes = []
res = {}
for key, h in zip('LR', halves):
    h = h.resize((540, round(1536 * 540 / 1365)), Image.LANCZOS)
    b = io.BytesIO(); h.save(b, 'JPEG', quality=86, optimize=True); raw = b.getvalue()
    sizes.append(len(raw)); res[key] = 'data:image/jpeg;base64,' + base64.b64encode(raw).decode()
(HERE / 'src/scene4_res.js').write_text('window.RES4={L:"%s",R:"%s"};\n' % (res['L'], res['R']), encoding='utf-8')
print('researcher stills embedded: L %.1f KB, R %.1f KB (JPEG, 540 px wide); base64 total %.1f KB' % (sizes[0] / 1024, sizes[1] / 1024, (len(res['L']) + len(res['R'])) / 1024))

s3 = (HERE / 'build_stage3.py').read_text(encoding='utf-8')

PATCH = r'''
# ======== stage 4 patches (applied to the stage-2 text after stage 3's patches) ========
sub("'ep10/build/stranded_ep10_stage3.html'\", 'OUT')", "'ep10/build/stranded_ep10_stage4.html'\", 'OUT')", 'S4 OUT')
sub("· stage 3 (scenes 1–3)</title>'", "· stage 4 (scenes 1–4)</title>'", 'S4 title')
sub("'\"const BUILT_SCENES = 3;\"'", "'\"const BUILT_SCENES = 4;\"'", 'S4 BUILT_SCENES')
sub("recName = `stranded_ep10_stage3.${ext}`\\\"", "recName = `stranded_ep10_stage4.${ext}`\\\"", 'S4 export name')
sub("buildEp30Art();   // EP.10 stage 1 corridor art + stage 2 door art + stage 3 room art + EP.9 + EP.8'", "buildEp30Art(); buildEp40Art();   // EP.10 stage 1 corridor art + stage 2 door art + stage 3 room art + stage 4 terminal art + EP.9 + EP.8'", 'S4 art hook')
sub("# stage 2: scene 2 @49.78\\n}\"", "# stage 2: scene 2 @49.78\\n    'SFX_terminal_1': ROOT / 'ep10/audio/sfx/SFX_terminal_1.opus',   # stage 4: scene 4 @81.53\\n}\"", 'S4 SFX dict')
sub("SFX_deep_pulse_1: -16 },\"", "SFX_deep_pulse_1: -16, SFX_terminal_1: -14 },\"", 'S4 relPeakDb')
sub("['SFX_deep_pulse_1', 49.78]],\"", "['SFX_deep_pulse_1', 49.78], ['SFX_terminal_1', 81.53]],\"", 'S4 plan')
sub("SFX_deep_pulse_1: { pan: 0, gainDb: 0 } },\"", "SFX_deep_pulse_1: { pan: 0, gainDb: 0 }, SFX_terminal_1: { pan: 0, gainDb: 0 } },\"", 'S4 cfg')
sub("SFX_deep_pulse_1: 1 } };\"", "SFX_deep_pulse_1: 1, SFX_terminal_1: 1 } };\"", 'S4 restart flag')
sub("  ...SHOTS30,\\n  ...SS10.slice(3).map((s, i) => ({ t0: s, t1: i + 4 < SS10.length ? SS10[i + 4] : VOICE_END10, n: `${i + 4}p placeholder scene ${i + 4}`, f: t => ph10(t, 'ฉาก ' + (i + 4), SCENE_NAMES[i + 3]) })),",
    "  ...SHOTS30,\\n  ...SHOTS40,\\n  ...SS10.slice(4).map((s, i) => ({ t0: s, t1: i + 5 < SS10.length ? SS10[i + 5] : VOICE_END10, n: `${i + 5}p placeholder scene ${i + 5}`, f: t => ph10(t, 'ฉาก ' + (i + 5), SCENE_NAMES[i + 4]) })),", 'S4 placeholder row')
sub("(HERE / 'src/scene3.js').read_text(encoding='utf-8') + '\\n' + MARK, 'splice scene2.js + scene3.js')", "(HERE / 'src/scene3.js').read_text(encoding='utf-8') + '\\n' + (HERE / 'src/scene4_res.js').read_text(encoding='utf-8') + '\\n' + (HERE / 'src/scene4.js').read_text(encoding='utf-8') + '\\n' + MARK, 'splice scene2.js + scene3.js + scene4.js')", 'S4 splice')
'''
MARK = "exec(compile(s2, str(HERE / 'build_stage2.py'), 'exec')"
if s3.count(MARK) != 1:
    sys.exit('STAGE4 PATCH FAILED (exec line): %d' % s3.count(MARK))
s3 = s3.replace(MARK, PATCH + '\n' + MARK)
exec(compile(s3, str(HERE / 'build_stage3.py'), 'exec'), {'__file__': str(HERE / 'build_stage3.py'), '__name__': '__main__'})
