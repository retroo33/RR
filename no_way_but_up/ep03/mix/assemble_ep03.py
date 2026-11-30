#!/usr/bin/env python3
"""NWBU EP03: S01..S06 silent scenes -> picture (dip-to-black 0.15+0.15 at 5 cuts, no overlap, length preserved) -> mux with mix (loudnorm -14 LUFS, TP -1.5, AAC 320k, faststart).
Run from no_way_but_up/:  python3 ep03/mix/assemble_ep03.py [--mix ep03/build/mix/nwbu_ep03_mix_v1.wav] [--out-dir /mnt/project-files/ep03]"""
import argparse, json, re, subprocess, sys, os
SC = [("S01", "nwbu_ep03_s01_silent_v1.mp4", 20), ("S02", "nwbu_ep03_s02_silent_v2.mp4", 30), ("S03", "nwbu_ep03_s03_silent_v2.mp4", 30),
      ("S04", "nwbu_ep03_s04_silent_v3.mp4", 30), ("S05", "nwbu_ep03_s05_silent_v4.mp4", 40), ("S06", "nwbu_ep03_s06_silent_v4.mp4", 25)]
DIP = 0.15; LN_I, LN_TP, LN_LRA = -14.0, -2.0, 11.0  # TP -2.0 pre-encode so the decoded AAC stays <= -1.5 dBTP
ap = argparse.ArgumentParser(); ap.add_argument("--mix", default="ep03/build/mix/nwbu_ep03_mix_v1.wav")
ap.add_argument("--src", default="/mnt/project-files/ep03"); ap.add_argument("--out-dir", default="/mnt/project-files/ep03")
ap.add_argument("--pic", default="ep03/build/nwbu_ep03_picture_v1.mp4"); a = ap.parse_args()
def dur(p): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).decode())
ins = []; chains = []; labels = []
for i, (sid, f, d) in enumerate(SC):
    p = f"{a.src}/{f}"; got = dur(p)
    if abs(got - d) > 0.02: sys.exit(f"{f}: {got} != {d}")
    ins += ["-i", p]; fl = "fps=30,setsar=1,format=yuv420p"
    if i > 0: fl += f",fade=t=in:st=0:d={DIP}"
    if i < len(SC) - 1: fl += f",fade=t=out:st={d - DIP}:d={DIP}"
    chains.append(f"[{i}:v]{fl}[v{i}]"); labels.append(f"[v{i}]")
fc = ";".join(chains) + ";" + "".join(labels) + f"concat=n={len(SC)}:v=1:a=0[v]"
subprocess.check_call(["ffmpeg", "-y", "-v", "error"] + ins + ["-filter_complex", fc, "-map", "[v]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-r", "30", "-vsync", "cfr", a.pic])
print("picture", dur(a.pic))
def meas(path, af):
    return subprocess.run(["ffmpeg", "-nostats", "-i", path, "-af", af, "-f", "null", "-"], capture_output=True, text=True).stderr
j = meas(a.mix, f"loudnorm=I={LN_I}:TP={LN_TP}:LRA={LN_LRA}:print_format=json"); m = json.loads(j[j.rfind("{"):j.rfind("}") + 1])
print("pass1", {k: m[k] for k in ("input_i", "input_tp", "input_lra", "input_thresh", "target_offset")})
af = f"loudnorm=I={LN_I}:TP={LN_TP}:LRA={LN_LRA}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000,apad=whole_dur=175.0"
out = f"{a.out_dir}/nwbu_ep03_final_v1.mp4"
subprocess.check_call(["ffmpeg", "-y", "-v", "error", "-i", a.pic, "-i", a.mix, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-af", af, "-c:a", "aac", "-b:a", "320k", "-t", "175.0", "-movflags", "+faststart", out])
print("final", dur(out))
