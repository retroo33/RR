#!/usr/bin/env python3
"""Build ep10/build/stranded_ep10_stage8.html (scenes 1-8 built) from the merged stage-7c page.

stranded_ep10_stage7c.html (and stage 1-7 / 7b) are read only, never overwritten. The stage-7c page is read as text and patched in memory (every patch must match exactly once, else the build stops):
  title / export name / BUILT_SCENES = 8 · scene 8 placeholder row -> SHOTS80 · src/scene8.js spliced in right after scene 7's code ·
  SFX (6 .opus, new RNS9 keys, scene 8 only): SFX_alarm_far_1 @189.38 · SFX_deep_pulse_1_s8 @189.88 (same file as scene 2/7's, own key) · SFX_sleeper_panic_1 @195.77 · SFX_sleeper_run_1 @198.38 ·
  SFX_run_panic_1 @198.38 · SFX_tree_hit_1 @210.68 (file _SFX_tree_hit_1.opus). Scenes 1-7, CAPTIONS_EMB, AUDIO_B64, earlier SFX, src/sleeper.js, engine/, reference/, test/ are not touched. Run from the repo root:
    python3 ep10/build/build_stage8.py
"""
import sys, base64
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
html = (HERE / 'stranded_ep10_stage7c.html').read_text(encoding='utf-8')

def sub(a, b, what):
    global html
    n = html.count(a)
    if n != 1:
        sys.exit('STAGE8 PATCH FAILED (%s): %r matched %d times (need exactly 1)' % (what, a[:90], n))
    html = html.replace(a, b)

SFX8 = {   # key -> (file, t, relPeakDb under the speech peak)  gains: quieter than -12 where the file overlaps speech (reported in STAGE8_NOTES.md)
    'SFX_alarm_far_1':     ('SFX_alarm_far_1.opus',     189.38, -18),
    'SFX_deep_pulse_1_s8': ('SFX_deep_pulse_1.opus',    189.88, -16),
    'SFX_sleeper_panic_1': ('SFX_sleeper_panic_1.opus', 195.77, -14),
    'SFX_sleeper_run_1':   ('SFX_sleeper_run_1.opus',   198.38, -14),
    'SFX_run_panic_1':     ('SFX_run_panic_1.opus',     198.38, -16),
    'SFX_tree_hit_1':      ('_SFX_tree_hit_1.opus',     210.68, -12),
}
sfx_js = ','.join('"%s":"%s"' % (k, base64.b64encode((ROOT / 'ep10/audio/sfx' / v[0]).read_bytes()).decode()) for k, v in SFX8.items())
sub('window.RNS9_B64={', 'window.RNS9_B64={' + sfx_js + ',', 'RNS9_B64')
sub('SFX_sleeper_groan_1: -12 },   // initial peak', 'SFX_sleeper_groan_1: -12, ' + ', '.join('%s: %d' % (k, v[2]) for k, v in SFX8.items()) + ' },   // initial peak', 'relPeakDb')
sub("['SFX_deep_pulse_1', 179.04]],", "['SFX_deep_pulse_1', 179.04], " + ', '.join("['%s', %.2f]" % (k, v[1]) for k, v in SFX8.items()) + '],', 'plan')
sub('SFX_sleeper_groan_1: { pan: 0, gainDb: 0 } },', 'SFX_sleeper_groan_1: { pan: 0, gainDb: 0 }, ' + ', '.join('%s: { pan: 0, gainDb: 0 }' % k for k in SFX8) + ' },', 'cfg')
sub('SFX_sleeper_groan_1: 1 } };', 'SFX_sleeper_groan_1: 1, ' + ', '.join('%s: 1' % k for k in SFX8) + ' } };', 'restart flag')
sub('stage 7c (scenes 1–7)</title>', 'stage 8 (scenes 1–8)</title>', 'title')
sub('stranded_ep10_stage7c.${ext}', 'stranded_ep10_stage8.${ext}', 'export name')
sub('const BUILT_SCENES = 7;', 'const BUILT_SCENES = 8;', 'BUILT_SCENES')
sub("  ...SHOTS70,\n  ...SS10.slice(7).map((s, i) => ({ t0: s, t1: i + 8 < SS10.length ? SS10[i + 8] : VOICE_END10, n: `${i + 8}p placeholder scene ${i + 8}`, f: t => ph10(t, 'ฉาก ' + (i + 8), SCENE_NAMES[i + 7]) })),",
    "  ...SHOTS70,\n  ...SHOTS80,\n  ...SS10.slice(8).map((s, i) => ({ t0: s, t1: i + 9 < SS10.length ? SS10[i + 9] : VOICE_END10, n: `${i + 9}p placeholder scene ${i + 9}`, f: t => ph10(t, 'ฉาก ' + (i + 9), SCENE_NAMES[i + 8]) })),", 'placeholder row')
END7 = "f: t => ep10S7(t, 4) },\n];"
sub(END7, END7 + '\n' + (HERE / 'src/scene8.js').read_text(encoding='utf-8'), 'splice scene8.js')
(HERE / 'stranded_ep10_stage8.html').write_text(html, encoding='utf-8')
print('wrote', HERE / 'stranded_ep10_stage8.html', len(html))
