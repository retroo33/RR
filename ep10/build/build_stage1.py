#!/usr/bin/env python3
"""Build ep10/build/stranded_ep10_stage1.html from engine/stranded_export_template.html (read-only input).

Nothing in engine/ or reference/ is modified. Every patch is an exact-text replacement that must match exactly once.
Run from the repo root:  python3 ep10/build/build_stage1.py
"""
import base64, hashlib, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TPL = ROOT / 'engine/stranded_export_template.html'
CAPS = ROOT / 'ep10/captions/captions_emb_ep10_v1.js'
MP3 = ROOT / 'ep10/audio/narration/stranded_ep10_narration_v1.mp3'
SFX = {  # key in RNS9_B64 -> file
    'SFX_ground_rumble_1': ROOT / 'ep10/audio/sfx/SFX_ground_rumble_1.opus',
    'SFX_rockfall_1': ROOT / 'ep10/audio/sfx/SFX_rockfall_1.opus',
    'SFX_old_lights_1': ROOT / 'ep10/audio/sfx/SFX_old_lights_1.opus',
}
SCENE = ROOT / 'ep10/build/src/scene1.js'
OUT = ROOT / 'ep10/build/stranded_ep10_stage1.html'

src = TPL.read_text(encoding='utf-8')
log = []


def once(old, new, what):
    global src
    n = src.count(old)
    if n != 1:
        sys.exit(f'PATCH FAILED ({what}): expected 1 match, found {n}')
    line = src[:src.index(old)].count('\n') + 1
    src = src.replace(old, new)
    log.append((what, line))


def between(start, end, new, what, keep_end=True):
    """replace [start, end) (end kept) once"""
    global src
    if src.count(start) != 1:
        sys.exit(f'PATCH FAILED ({what}): start marker count {src.count(start)}')
    i = src.index(start)
    j = src.index(end, i)
    line = src[:i].count('\n') + 1
    src = src[:i] + new + src[j:]
    log.append((what, line))


# ---------- data ----------
caps = CAPS.read_text(encoding='utf-8').strip()
assert caps.startswith('window.CAPTIONS_EMB=') and '</script' not in caps
once('<script>window.CAPTIONS_EMB={};</script>', '<script>' + caps + '</script>', 'CAPTIONS_EMB (template line 87)')
mp3 = MP3.read_bytes()
md5 = hashlib.md5(mp3).hexdigest()
once('<script>window.AUDIO_B64="";</script>', '<script>window.AUDIO_B64="' + base64.b64encode(mp3).decode() + '";</script>', 'AUDIO_B64 (template line 91)')
sfx_js = ','.join(f'"{k}":"{base64.b64encode(p.read_bytes()).decode()}"' for k, p in SFX.items())
once('<script>window.RNS9_B64={};</script>', '<script>window.RNS9_B64={' + sfx_js + '};</script>', 'RNS9_B64 = 3 SFX .opus (template line 88)')
once("const MP3_MD5_ATTACHED = '438cc7643e32a0a5ba4147a6173dbbc5';", f"const MP3_MD5_ATTACHED = '{md5}';", 'MP3_MD5_ATTACHED')

# ---------- episode identity ----------
once('<title>Stranded EP.9 — The First Movement · stage 1j</title>', '<title>Stranded EP.10 — The Lower Gate · stage 1 (scene 1)</title>', 'title')
once('const CAP = window.CAPTIONS_EMB; const TOTAL = 261.66;', 'const CAP = window.CAPTIONS_EMB; const TOTAL = 252.14;', 'TOTAL')
once("const BUILT_SCENES = 8;", "const BUILT_SCENES = 1;", 'BUILT_SCENES')
once("const N9 = { scene: ['ความสั่นสะเทือน', 'สัตว์ที่วิ่งหนี', 'คำเตือนของสิ่งที่หลับอยู่', 'ป้ายและแผนผังใต้เกาะ', 'ชายหาด ทีมช่วยเหลือ', 'แผนที่ที่ถูกแก้', 'สัญญาณ', 'การเคลื่อนไหวแรก'] };",
     "const N9 = { scene: ['ประตูกำลังเปิด', 'รอยจากด้านใน', 'ทีมกู้ภัย', 'คลิปบันทึกเก่า', 'ประตูเปิด', 'เปิดตัวเต็มตัว', 'มันไม่ได้มองเรา', 'มันตื่นกลัว', 'หลังชน'] };", 'scene names')
once("recName = `stranded_ep9.${ext}`", "recName = `stranded_ep10_stage1.${ext}`", 'export file name')
once("function drawTitle(t) { // cover: 0.3–2.8 s, top band only (the hook plays underneath)\n", "function drawTitle(t) { return;   // EP10 stage 1: no cover title yet\n", 'drawTitle off')
once("function drawEndCards(t) {   // EP.9 (stage s8)\n", "function drawEndCards(t) { return;   // EP10 stage 1: end card not built yet (placeholder shot)\n", 'drawEndCards off')

# ---------- art hook ----------
once('buildEp9Art();   // EP.9 + EP.8', 'buildEp9Art(); buildEp10Art();   // EP.10 stage 1 corridor art + EP.9 + EP.8', 'buildArt hook')

# ---------- SHOTS: EP.9 table -> EP.10 scene 1 + placeholders ----------
between('/* ---------------- EP.9 SHOTS', 'const CUT_HALF', SCENE.read_text(encoding='utf-8') + '\n', 'SHOTS = EP10 (template lines 9091-9127)')

# ---------- grade: one look for the corridor ----------
between('const LOOKS = [', '\nconst rgbS', '''const LOOKS = [   // EP10 stage 1: one cool blue-grey / dull brown look (scene 1 corridor); the placeholders share it
  { t: 0, sat: 0.28, mul: [210, 218, 226], tint: [58, 80, 100], ta: 0.28, lift: [14, 18, 22], cap: [240, 228, 212], vig: 0.55, con: 0.12, haze: [120, 130, 138], hz: 0.03, grain: 0.9, bloom: 0.22 },
];
''', 'LOOKS (template 9149-9186)')

# ---------- audio: EP.9 score -> EP.10 SFX ----------
between('const RNS9 = { files: {}, ready: false,', 'const EV7 = (() => {', '''const RNS9 = { files: {}, ready: false,   // EP10 stage 1: three SFX (.opus), same decode / schedule path as the Runner files; keys are the file names
  relPeakDb: { SFX_ground_rumble_1: -14, SFX_rockfall_1: -12, SFX_old_lights_1: -12 },   // initial peak of each file in the mix, dB under the narration PEAK (never above -12)
  plan: [['SFX_ground_rumble_1', 0.0], ['SFX_rockfall_1', 11.53], ['SFX_old_lights_1', 14.83]],
  cfg: { SFX_ground_rumble_1: { pan: 0, gainDb: 0 }, SFX_rockfall_1: { pan: 0, gainDb: 0 }, SFX_old_lights_1: { pan: 0, gainDb: 0 } },
  sleeper: { SFX_ground_rumble_1: 1, SFX_rockfall_1: 1, SFX_old_lights_1: 1 } };   // (engine flag name) = restarted mid-file on a seek
''', 'RNS9 plan/cfg (template 9388-9395)')
between('const EV7 = (() => {', 'Object.assign(SFX7, {\n  rn(e)', '''const EV7 = (() => {   // EP10 stage 1: only the three SFX (no footsteps: no EP10 footstep files yet)
  const out = []; for (const [k, t] of RNS9.plan) out.push([t, 'rn', k]);
  return out.sort((a, b) => a[0] - b[0]);
})();
''', 'EV7 = EP10 events (template 9396-9437)')
once("pn.connect(BUS); src.start(T, skip); },", "pn.connect(BUS); src.start(T, skip + (F.lead || 0)); },   // EP10: the file's lead silence is skipped, so the first audible sample lands on the event time", 'SFX7.rn: skip the lead silence')
between('async function initRn9() {', '\n\n\n\n/* =====================================================================\n   EP.8 final3 SOUND ENGINE', '''async function initRn9() {   // EP10: decode once; the peak of each file in the mix = (narration peak through narrBus) + relPeakDb
  const nd = buffer.getChannelData(0); let np = 0; for (let i = 0; i < nd.length; i++) { const a = Math.abs(nd[i]); if (a > np) np = a; }
  RNS9.speechPeak = np * NARR8; RNS9.speechPeakDb = 20 * Math.log10(RNS9.speechPeak);
  for (const k in (window.RNS9_B64 || {})) { const u = new Uint8Array(b64ToBuf(window.RNS9_B64[k])), buf = await AC.decodeAudioData(u.buffer.slice(0));
    let pk = 0, s = 0, n = 0; for (let ch = 0; ch < buf.numberOfChannels; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > pk) pk = a; s += d[i] * d[i]; n++; } }
    let on = buf.length; for (let ch = 0; ch < buf.numberOfChannels; ch++) { const d = buf.getChannelData(ch); let i = 0; while (i < d.length && Math.abs(d[i]) < pk * .01) i++; on = Math.min(on, i); }   // lead silence = first sample above -40 dB of the file peak (any channel)
    const gainDb = RNS9.speechPeakDb + RNS9.relPeakDb[k] - 20 * Math.log10(pk) + (RNS9.cfg[k].gainDb || 0);
    RNS9.files[k] = { buf, lead: on / buf.sampleRate, dur: buf.duration - on / buf.sampleRate, peak: pk, rmsDb: 10 * Math.log10(s / n), onsetMs: on / buf.sampleRate * 1000, gainDb, gain: Math.pow(10, gainDb / 20), peakInMixDb: 20 * Math.log10(pk) + gainDb }; }   // stereo files: no pan-law factor
  RNS9.ready = true; window.RNS9 = RNS9;
}''', 'initRn9 = EP10 SFX gain (template 9457-9470)')
between('function bedsAt8(t) {', '/* ---------- captions: a long single line is wrapped', 'function bedsAt8(t) { return {}; }   // EP10 stage 1: no synthesised beds / ambience loops yet (the EP.9 ones are not used)\n', 'bedsAt8 = silent')

OUT.write_text(src, encoding='utf-8')
print('wrote', OUT.relative_to(ROOT), len(src), 'bytes; MP3 md5', md5)
for w, l in log:
    print(f'  patched: {w}  [template line ~{l}]')
