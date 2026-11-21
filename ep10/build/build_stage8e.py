#!/usr/bin/env python3
"""Build ep10/build/stranded_ep10_stage8e.html (stage 8e: + the middle tree snaps, SFX_tree_snap_1 @210.30 direct bus / SFX_tree_creak_1 @210.50 sfx bus, a 3.5 dB duck of everything else 210.30-210.60 (duckC)) = stage 8 + the Sleeper footstep SFX (SFX_step_heavy_1/2 under new keys SFX_step8_a/b, one event per module footfall, per-event gain/rate) + per-step camera impulses (src/scene8e.js).

stranded_ep10_stage7c.html (and stage 1-7 / 7b) are read only, never overwritten. The stage-7c page is read as text and patched in memory (every patch must match exactly once, else the build stops):
  title / export name / BUILT_SCENES = 8 · scene 8 placeholder row -> SHOTS80 · src/scene8e.js spliced in right after scene 7's code ·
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

SFXS = {'SFX_step8_a': 'SFX_step_heavy_1.opus', 'SFX_step8_b': 'SFX_step_heavy_2.opus', 'SFX_tail_whoosh_1': 'SFX_tail_whoosh_1.opus', 'SFX_tail_whack_1': 'SFX_tail_whack_1.opus', 'SFX_tree_snap_1': 'SFX_tree_snap_1.opus', 'SFX_tree_creak_1': 'SFX_tree_creak_1.opus'}   # same files as scene 6, embedded again, no new files
SFX8 = {   # key -> (file, t, relPeakDb under the speech peak)  gains: quieter than -12 where the file overlaps speech (reported in STAGE8_NOTES.md)
    'SFX_alarm_far_1':     ('SFX_alarm_far_1.opus',     189.38, -18),
    'SFX_deep_pulse_1_s8': ('SFX_deep_pulse_1.opus',    189.88, -16),
    'SFX_sleeper_panic_1': ('SFX_sleeper_panic_1.opus', 195.77, -14),
    'SFX_sleeper_run_1':   ('SFX_sleeper_run_1.opus',   198.38, -14),
    'SFX_run_panic_1':     ('SFX_run_panic_1.opus',     198.38, -16),
    'SFX_tree_hit_1':      ('_SFX_tree_hit_1.opus',     210.68, -12),
}
sfx_js = ','.join('"%s":"%s"' % (k, base64.b64encode((ROOT / 'ep10/audio/sfx' / v[0]).read_bytes()).decode()) for k, v in SFX8.items())
sfx_js += ',' + ','.join('"%s":"%s"' % (k, base64.b64encode((ROOT / 'ep10/audio/sfx' / f).read_bytes()).decode()) for k, f in SFXS.items())
sub('window.RNS9_B64={', 'window.RNS9_B64={' + sfx_js + ',', 'RNS9_B64')
sub('SFX_sleeper_groan_1: -12 },   // initial peak', 'SFX_sleeper_groan_1: -12, ' + ', '.join('%s: %d' % (k, v[2]) for k, v in SFX8.items()) + ', SFX_step8_a: -12, SFX_step8_b: -12, SFX_tail_whoosh_1: -14, SFX_tail_whack_1: -9, SFX_tree_snap_1: -13, SFX_tree_creak_1: -20 },   // initial peak', 'relPeakDb')
sub("['SFX_deep_pulse_1', 179.04]],", "['SFX_deep_pulse_1', 179.04], " + ', '.join("['%s', %.2f]" % (k, v[1]) for k, v in SFX8.items()) + '],', 'plan')
sub('SFX_sleeper_groan_1: { pan: 0, gainDb: 0 } },', 'SFX_sleeper_groan_1: { pan: 0, gainDb: 0 }, ' + ', '.join('%s: { pan: 0, gainDb: 0 }' % k for k in list(SFX8) + list(SFXS)) + ' },', 'cfg')
sub('SFX_sleeper_groan_1: 1 } };', 'SFX_sleeper_groan_1: 1, ' + ', '.join('%s: 1' % k for k in list(SFX8) + list(SFXS)) + ' } };', 'restart flag')
sub("for (const [k, t] of RNS9.plan) out.push([t, 'rn', k]);", "for (const [k, t] of RNS9.plan) out.push([t, 'rn', k]);\n  for (const s of (window.STEPS80 || [])) out.push([s.t, 'rn', s.key, s.gdb, s.rate]);\n  out.push([210.08, 'rn', 'SFX_tail_whoosh_1', 0, 1, 1], [210.25, 'rn', 'SFX_tail_whack_1', 0, 1, 1], [210.30, 'rn', 'SFX_tree_snap_1', 0, 1, 1], [210.50, 'rn', 'SFX_tree_creak_1', 0, 1, 0]);   /* 8e: the tree snap (direct bus, -13 dB under the speech peak) + the creak (sfx bus, -20 dB) */   // the tail swat: files routed past the sfx duck (G.out), whack peak -9 dB under the speech peak   // stage 8e: Sleeper footsteps, [time, 'rn', key, gain dB (<= 0, under the -12 dB cap), playback rate]", 'EV7 steps')
sub("g.gain.value = F.gain; const pn = CX.createStereoPanner();\n    const at = WHEN, now", "g.gain.value = F.gain * (e[3] ? Math.pow(10, e[3] / 20) : 1); if (e[4]) src.playbackRate.value = e[4]; const pn = CX.createStereoPanner();\n    const at = WHEN, now", 'rn gain/rate')
sub("G.sfx.connect(G.sfxDuck); G.roar.connect(G.roarDuck); G.sfxDuck.connect(G.out); G.roarDuck.connect(G.out);", "G.sfx.connect(G.sfxDuck); G.roar.connect(G.roarDuck); G.duckB = cx.createGain(); G.sfxDuck.connect(G.duckB); G.roarDuck.connect(G.duckB); G.duckC = cx.createGain(); G.duckB.connect(G.duckC); G.duckC.connect(G.out);   /* duckC (8e): -3.5 dB on everything but the direct-bus files (tail whoosh / whack, tree snap) while the snap sounds, 210.30-210.60 */   /* duckB: the 4-6 dB duck of the tail swat (210.15-210.70); tail whoosh / whack go straight to G.out */", 'duckB node')
sub("CX = G.cx; WHEN = G.at(e[0]); EVT = e[0]; BUS = G.sfx; try { SFX7.rn(e); }", "CX = G.cx; WHEN = G.at(e[0]); EVT = e[0]; BUS = e[5] ? G.out : G.sfx; try { SFX7.rn(e); }", 'catchup bus')
sub("BUS = isR ? G.roar : G.sfx; VERBX = G.verb;", "BUS = isR ? G.roar : (e[1] === 'rn' && e[5]) ? G.out : G.sfx; VERBX = G.verb;", 'event bus')
sub("  for (const [a, b] of SPEECH8) { if (a > t0 && a <= t1) { set(G.sfxDuck, .5,", "  { const C0 = 210.30, C1 = 210.60, dk = Math.pow(10, -3.5 / 20), sc = (v, a, tau) => G.duckC.gain.setTargetAtTime(v, Math.max(now, a), tau);   /* 8e: the snap duck */\n    if (init) G.duckC.gain.setValueAtTime(t0 > C0 + .01 && t0 < C1 ? dk : 1, Math.max(now, G.at(t0))); if (C0 > t0 && C0 <= t1) sc(dk, G.at(C0 - .012), .005); if (C1 > t0 && C1 <= t1) sc(1, G.at(C1), .015); }\n  { const D0 = 210.15, D1 = 210.70, dk = Math.pow(10, -5 / 20), sb = (v, a, tau) => G.duckB.gain.setTargetAtTime(v, Math.max(now, a), tau);   // the swat duck: -5 dB on everything but the two tail files\n    if (init) G.duckB.gain.setValueAtTime(t0 > D0 + .03 && t0 < D1 ? dk : 1, Math.max(now, G.at(t0))); if (D0 > t0 && D0 <= t1) sb(dk, G.at(D0 - .03), .012); if (D1 > t0 && D1 <= t1) sb(1, G.at(D1), .06); }\n  for (const [a, b] of SPEECH8) { if (a > t0 && a <= t1) { set(G.sfxDuck, .5,", 'duck schedule')
sub('stage 7c (scenes 1–7)</title>', 'stage 8e (scenes 1–8)</title>', 'title')
sub('stranded_ep10_stage7c.${ext}', 'stranded_ep10_stage8e.${ext}', 'export name')
sub('const BUILT_SCENES = 7;', 'const BUILT_SCENES = 8;', 'BUILT_SCENES')
sub("  ...SHOTS70,\n  ...SS10.slice(7).map((s, i) => ({ t0: s, t1: i + 8 < SS10.length ? SS10[i + 8] : VOICE_END10, n: `${i + 8}p placeholder scene ${i + 8}`, f: t => ph10(t, 'ฉาก ' + (i + 8), SCENE_NAMES[i + 7]) })),",
    "  ...SHOTS70,\n  ...SHOTS80,\n  ...SS10.slice(8).map((s, i) => ({ t0: s, t1: i + 9 < SS10.length ? SS10[i + 9] : VOICE_END10, n: `${i + 9}p placeholder scene ${i + 9}`, f: t => ph10(t, 'ฉาก ' + (i + 9), SCENE_NAMES[i + 8]) })),", 'placeholder row')
END7 = "f: t => ep10S7(t, 4) },\n];"
sub(END7, END7 + '\n' + (HERE / 'src/scene8e.js').read_text(encoding='utf-8'), 'splice scene8.js')
(HERE / 'stranded_ep10_stage8e.html').write_text(html, encoding='utf-8')
print('wrote', HERE / 'stranded_ep10_stage8e.html', len(html))
