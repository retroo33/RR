#!/usr/bin/env python3
# TEMPLATE copy of tools/analyze_audio.py. Usage: python3 analyze_audio.py <voice_dir> <out_report.json>
# CHANGED vs original: output path is argv[2] (original hard-coded /home/claude/tools/audio_report.json).
# STRANDED-BOUND: nothing. Needs ffmpeg + ffprobe. Per-file: duration, LUFS, true peak, lead/trail silence (-45 dB) -> used by build_audio.py to time captions.
import os, re, subprocess, sys, json
d = sys.argv[1]
rows = []
def run(args):
    return subprocess.run(args, capture_output=True, text=True).stderr
for fn in sorted(os.listdir(d)):
    if not fn.endswith(".mp3"): continue
    p = os.path.join(d, fn)
    dur = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p],capture_output=True,text=True).stdout.strip())
    e = run(["ffmpeg","-nostats","-i",p,"-af","ebur128=peak=true","-f","null","-"])
    I = re.findall(r"I:\s+(-?[\d.]+) LUFS", e); I = float(I[-1]) if I else None
    pk = re.findall(r"Peak:\s+(-?[\d.inf]+) dBFS", e); pk = float(pk[-1]) if pk and pk[-1] not in ("-inf",) else None
    s = run(["ffmpeg","-nostats","-i",p,"-af","silencedetect=noise=-45dB:d=0.04","-f","null","-"])
    starts = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", s)]
    ends = [(float(a),float(b)) for a,b in re.findall(r"silence_end: ([\d.]+) \| silence_duration: ([\d.]+)", s)]
    lead = 0.0; trail = 0.0
    if starts and starts[0] <= 0.01 and ends: lead = ends[0][0]
    if starts and (len(starts) > len(ends)): trail = dur - starts[-1]
    elif ends and abs(ends[-1][0]-dur) < 0.05: trail = ends[-1][1]
    rows.append(dict(f=fn,dur=round(dur,2),lufs=I,peak=pk,lead=round(lead,2),trail=round(trail,2)))
json.dump(rows, open(sys.argv[2],"w"), ensure_ascii=False)
print(len(rows),"files, total",round(sum(r['dur'] for r in rows),1),"s")
