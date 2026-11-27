#!/usr/bin/env python3
"""EP02 voice check (analysis only). Usage: python3 check_ep02_voice.py <ep02_dir> <out_audio_report.json>
Reads docs/NO_WAY_BUT_UP_EP02_VOICE_SFX_v2.txt, episode_config.json, STORYBOARD_EP02_v2.md and the mp3s in <ep02_dir> (or <ep02_dir>/audio if present).
Writes a list of {f, dur} (same keys as ep01 audio_report) + prints the scene table and checks. Does not touch mp3s or config."""
import os, re, sys, json, subprocess, math
ep, out = sys.argv[1], sys.argv[2]
vd = os.path.join(ep, "audio") if any(f.endswith(".mp3") for f in os.listdir(os.path.join(ep, "audio"))) else ep
tbl = open(os.path.join(ep, "docs/NO_WAY_BUT_UP_EP02_VOICE_SFX_v2.txt"), encoding="utf-8").read()
cfg = json.load(open(os.path.join(ep, "episode_config.json")))
sb = open(os.path.join(ep, "STORYBOARD_EP02_v2.md"), encoding="utf-8").read()
rows = {}
for m in re.finditer(r'^\|\s*(S(\d\d)_(\w+?)_(\d+)\.mp3)\s*\|\s*([^|]*?)\s*\|\s*(.+?)\s*$', tbl, re.M):
    f, sc, spk, n, who, rest = m.groups()
    t = re.match(r'[^:]*:\s*(?:\[[^\]]*\]\s*)?(.+)$', rest)
    rows[f] = dict(scene=int(sc), spk=spk, n=int(n), who=who, text=t.group(1).strip() if t else None)
exp = list(rows)
have = sorted(f for f in os.listdir(vd) if f.endswith(".mp3"))
rep = []
for f in have:
    p = os.path.join(vd, f)
    d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout.strip())
    rep.append(dict(f=f, dur=round(d, 2), bytes=os.path.getsize(p), in_voice_pack=f in rows))
json.dump(rep, open(out, "w"), ensure_ascii=False, indent=1)
dur = {r["f"]: r["dur"] for r in rep}
print("voice_dir used:", vd, "| expected", len(exp), "| found", len(have))
print("missing:", [f for f in exp if f not in dur]); print("extra:", [f for f in have if f not in rows])
LEAD, GAP = 0.30, 0.45
sil = {1: 0, 5: 4.0, 7: 3.0, 8: 2.0}   # from script: S05 shot8 4s (end), S07 shot8 3s, S08 shot6 2s
bud = cfg["scene_budgets"]
print("scene lines sum budget diff  min_voice(LEAD+sum+GAP*(n-1)+silence) ")
for sc in range(1, 9):
    fs = [f for f in exp if rows[f]["scene"] == sc]; s = sum(dur.get(f, 0) for f in fs)
    mv = LEAD + s + GAP * (len(fs) - 1) + sil.get(sc, 0)
    print(sc, len(fs), round(s, 2), bud[sc-1], round(bud[sc-1] - s, 2), round(mv, 2))
print("total sum", round(sum(dur.values()), 2), "budget total", sum(bud))
print("--- config speakers vs voice pack")
for k, v in cfg["speakers"].items(): print(k, v, "files:", sum(1 for f in exp if rows[f]["spk"] == k))
print("speaker keys in pack not in config:", sorted({r["spk"] for r in rows.values()} - set(cfg["speakers"])))
print("--- voice pack text vs storyboard (verbatim)")
sbn = re.sub(r'\s+', '', sb)
for f in exp:
    t = rows[f]["text"]; ok = t and re.sub(r'\s+', '', t) in sbn
    if not ok: print("NOT verbatim in storyboard:", f, t)
