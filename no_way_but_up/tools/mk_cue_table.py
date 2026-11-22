#!/usr/bin/env python3
"""TEMPLATE copy of tools/mk_table.py (cue table markdown from captions + placement json).
Usage: python3 mk_cue_table.py <captions.json> <placement.json> <out.md> <episode_config.json>
CHANGED vs original: paths + scene names + title come from argv / episode config (original hard-coded /home/claude/out/..., EP10 scene names and Thai headings);
the optional reaction-file list is read from episode_config["reaction_files"] instead of regex over an addon .md.
STRANDED-BOUND: Thai headings (kept as the house format; translate if the new story is not Thai).
"""
import json, sys
cap = json.load(open(sys.argv[1])); pl = json.load(open(sys.argv[2])); cfg = json.load(open(sys.argv[4]))
names = cfg['scene_names']; react = set(cfg.get('reaction_files', []))
L = [f"# {cfg['title']} — ตาราง cue (v{cfg.get('version', 1)})",
     f"ไฟล์เสียงรวม: `{cap['audio']}` | ความยาวรวม {cap['duration']} วิ ({int(cap['duration']//60)}:{cap['duration']%60:05.2f}) | เสียงพูดจบที่ {pl['placed'][-1]['end']} วิ แล้วตามด้วยการ์ดท้ายตอน {cfg.get('end_tail', 8.5)} วิ", "",
     "## จุดเริ่มฉาก (scene_starts)"]
for i, s in enumerate(cap['scene_starts']): L.append(f"- ฉาก {i+1} {names[i]}: {s:.2f} วิ")
L += ["", f"## ตาราง cue (บทพูด {len(cap['cues'])} บรรทัด)", "| ฉาก | id | start | end | ผู้พูด | ข้อความ | ไฟล์ |", "|---|---|---|---|---|---|---|"]
for c in cap['cues']: L.append(f"| {c['scene']} | {c['id']} | {c['start']:.2f} | {c['end']:.2f} | {c['speaker']} | {c['text']} | {c['file']} |")
L += ["", "## ตำแหน่งเสียงปฏิกิริยา (อยู่ในไฟล์เสียงรวมแล้ว ไม่มีซับ)", "| ไฟล์ | start | end |", "|---|---|---|"]
for p in pl['placed']:
    if p['f'] in react: L.append(f"| {p['f']} | {p['start']:.2f} | {p['end']:.2f} |")
L += ["", "## จุดวาง SFX ที่เสนอ", "| SFX | t (วิ) | หมายเหตุ |", "|---|---|---|"]
for s in sorted(pl['sfx_marks'], key=lambda x: x['t']): L.append(f"| {s['sfx']} | {s['t']:.2f} | {s['note']} |")
open(sys.argv[3], 'w', encoding='utf-8').write("\n".join(L) + "\n"); print(len(L), "lines")
