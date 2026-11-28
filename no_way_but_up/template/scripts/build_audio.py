#!/usr/bin/env python3
"""TEMPLATE audio + captions builder. Origin: tools/build_ep10.py (mix + caption-json + placement-json code is the original's; the EP10 timeline is REMOVED).
Usage: python3 build_audio.py <episode_config.json>
Inputs (from the config): voice_dir of per-line mp3s named S<scene>_<speaker>_<n>.mp3, audio_report.json from analyze_audio.py, optional text table (markdown) with the line text.
Outputs: <out_dir>/<slug>_narration_v1.mp3, captions_<slug>_v1.json, captions_emb_<slug>_v1.js (window.CAPTIONS_EMB=...), placement_<slug>_v1.json.
VARIABLES TO CHANGE per episode: everything in the config (slug, title, speakers/colours, end_tail, tape_files) and the TIMELINE block below (the E()/X() calls) = scene order, gaps, SFX marks.
STRANDED-BOUND (rewrite): SPEAKERS comes from config (EP10: jack/dan/niran/leader/team/researcher + colours); TAPE filter (researcher through an old-speaker band-pass) is an EP10 device; the markdown regex for the voice-pack
table (|S01_jack_1.mp3| .. | [tag] text |) assumes the EP10 voice-pack layout, replace if your script file looks different; Thai text.
Rules baked in (generic): gaps are set in the timeline (default 0.45 s between lines), mix is normalised so peak <= 0.89, trimmed clips get an 80 ms fade-out, caption start = clip start + measured lead silence,
caption end = clip end - min(trailing silence, 0.3 s), reaction sounds (grunts/gasps) are placed but get NO caption cue, scene_starts = the time the first line / beat of each scene starts.
"""
import os, re, json, subprocess, sys
import numpy as np
cfg = json.load(open(sys.argv[1])); SR = 44100
V, OUT = cfg['voice_dir'], cfg['out_dir']; os.makedirs(OUT, exist_ok=True)
rep = {x['f']: x for x in json.load(open(cfg['audio_report']))}
END_TAIL = cfg.get('end_tail', 8.5); TAPE = set(cfg.get('tape_files', [])); SLUG = cfg['slug']
AUD = {}
def load(fn):
    if fn in AUD: return AUD[fn]
    af = ["-af", "highpass=f=320,lowpass=f=3600"] if fn in TAPE else []   # example "old speaker" colouring; remove if unused
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(V, fn), *af, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True)
    AUD[fn] = np.frombuffer(p.stdout, dtype=np.float32).copy(); return AUD[fn]
ev, sfx, scene_starts = [], [], []
def E(fn, start, trim=None):          # place a clip; returns its end time
    a = load(fn); n = len(a) if trim is None else min(len(a), int(trim * SR)); ev.append(dict(f=fn, start=start, n=n, trim=trim)); return start + n / SR
def X(name, t, note=""): sfx.append(dict(sfx=name, t=round(t, 2), note=note))   # proposed SFX mark (the build script of the stage embeds it)

# ============ TIMELINE (REWRITE PER EPISODE) — pattern used in EP10 ============
# S = 0.0; scene_starts.append(S)
# e = E("S01_a_1.mp3", 0.3); e = E("S01_b_1.mp3", e + 0.5)       # line, then next line 0.5 s after it ends
# X("SFX_rumble_1", 0.0, "note: what happens on screen")
# end = e + 1.5                                                  # silence before the next scene
# S = end; scene_starts.append(S)  ...
# voice_end = e
raise SystemExit("fill the TIMELINE block (see comments) before running")
# ============ END TIMELINE ============

total = voice_end + END_TAIL
buf = np.zeros(int((total + 0.5) * SR), dtype=np.float32)
for it in ev:
    a = load(it['f'])[:it['n']].copy()
    if it['trim'] is not None: k = int(0.08 * SR); a[-k:] *= np.linspace(1, 0, k, dtype=np.float32)
    s = int(round(it['start'] * SR)); buf[s:s + len(a)] += a
peak = float(np.max(np.abs(buf))); scale = 0.89 / peak if peak > 0.89 else 1.0; buf = (buf * scale)[:int(total * SR)]
raw = os.path.join(OUT, "mix.f32"); buf.tofile(raw); mp3 = os.path.join(OUT, f"{SLUG}_narration_v1.mp3")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", raw, "-c:a", "libmp3lame", "-b:a", "160k", mp3], check=True); os.remove(raw)

# captions: text comes from the voice-pack markdown table (EP10 layout) -- adapt the regex to your script file
pack = open(cfg['text_table'], encoding="utf-8").read(); REACT = set(cfg.get('reaction_files', [])); TXT = {}
for m in re.finditer(r'\|\s*(S\d\d_[a-z]+_\d+\.mp3)[^|]*\|\s*\w\s*\|\s*\[[^\]]*\]\s*(.+?)\s*\|\s*$', pack, re.M): TXT[m.group(1)] = m.group(2)
SPK = {k: tuple(v) for k, v in cfg['speakers'].items()}      # key -> [display name, #RRGGBB, id prefix]
def scene_of(t):
    k = 0
    for i, s in enumerate(scene_starts):
        if t >= s - 1e-6: k = i
    return k + 1
cues, cnt = [], {}
for it in sorted(ev, key=lambda x: x['start']):
    if it['f'] in REACT: continue
    sp = it['f'].split("_")[1]; name, color, pre = SPK[sp]; cnt[pre] = cnt.get(pre, 0) + 1; r = rep[it['f']]
    c = {"scene": scene_of(it['start']), "id": f"{pre}{cnt[pre]}", "start": round(it['start'] + r['lead'], 2),
         "end": round(it['start'] + it['n'] / SR - min(r['trail'], 0.3), 2), "speaker": name, "color": color, "highlight": [], "text": TXT[it['f']], "file": it['f']}
    if it['f'] in TAPE: c["kind"] = "recording"
    cues.append(c)
cap = {"audio": os.path.basename(mp3), "duration": round(total, 2), "scene_starts": [round(x, 2) for x in scene_starts], "note": cfg.get('note', ''), "cues": cues}
json.dump(cap, open(os.path.join(OUT, f"captions_{SLUG}_v1.json"), "w"), ensure_ascii=False, indent=1)
open(os.path.join(OUT, f"captions_emb_{SLUG}_v1.js"), "w", encoding="utf-8").write("window.CAPTIONS_EMB=" + json.dumps(cap, ensure_ascii=False) + ";\n")
json.dump(dict(sfx_marks=sfx, placed=[dict(f=i['f'], start=round(i['start'], 2), end=round(i['start'] + i['n'] / SR, 2)) for i in sorted(ev, key=lambda x: x['start'])]),
          open(os.path.join(OUT, f"placement_{SLUG}_v1.json"), "w"), ensure_ascii=False, indent=1)
print("clips", len(ev), "cues", len(cues), "voice_end", round(voice_end, 2), "total", round(total, 2), "scale", round(scale, 3))
