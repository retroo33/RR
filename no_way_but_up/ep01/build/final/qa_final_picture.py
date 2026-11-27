#!/usr/bin/env python3
"""NWBU EP.01 final picture — numeric checks (no judgement of looks). Run from anywhere:
  NODE_PATH=$(npm root -g) python3 qa_final_picture.py
Outputs go to ./qa/ : seam sheets, grade test sheet, luma stats, report JSON."""
import json, os, re, subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; BUILD = HERE.parent; Q = HERE / 'qa'; Q.mkdir(exist_ok=True)
PIC = HERE / 'nwbu_ep01_picture_v1.mp4'; FPS = 30
def sh(*a, **k): return subprocess.run(list(map(str, a)), capture_output=True, text=True, **k)
rep = {}
# --- 6) luma of every frame (signalstats YAVG) ---
r = sh('ffmpeg', '-v', 'error', '-i', PIC, '-vf', 'signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-', '-f', 'null', '-')
Y = [float(m) for m in re.findall(r'YAVG=([\d.]+)', r.stdout)]
rep['frames'] = len(Y)
rep['dark_frames_outside_fade'] = [(i, round(i / FPS, 3), Y[i]) for i in range(len(Y)) if Y[i] < 8 and not (183.3 <= i / FPS <= 185.2)]
rep['zero_luma_frames_outside_fade'] = [x for x in rep['dark_frames_outside_fade'] if x[2] < 1]
rep['fade'] = {str(t): Y[int(round(t * FPS))] for t in (183.0, 183.3, 183.5, 183.8, 184.3, 184.5, 185.0, 185.17)}
rep['first_zero_luma_from'] = next((round(i / FPS, 3) for i in range(int(183.0 * FPS), len(Y)) if Y[i] < 1), None)
rep['min_luma_before_183.3'] = min(Y[:int(183.3 * FPS)])
# jumps: frame-to-frame luma change (flags flashes/blinks)
J = sorted(((abs(Y[i] - Y[i - 1]), round(i / FPS, 3)) for i in range(1, len(Y))), reverse=True)[:12]
rep['largest_luma_jumps'] = [{'t': t, 'delta': round(d, 2)} for d, t in J]
# --- 2) seam sheets: t-0.3, t, t+0.3 ---
SEAMS = [22, 40, 56, 77.6, 96.6, 120.6, 142.6, 164.6]
def frame(t, out, vf='scale=360:640'):
    sh('ffmpeg', '-v', 'error', '-y', '-i', PIC, '-vf', 'select=eq(n\\,%d),%s' % (round(t * FPS), vf), '-frames:v', '1', out)
for half in (0, 1):
    rows = []
    for s in SEAMS[half * 4:half * 4 + 4]:
        fs = []
        for k, dt in enumerate((-0.3, 0, 0.3)):
            f = Q / ('seam_%s_%d.png' % (s, k)); frame(s + dt, f); fs.append(f)
        row = Q / ('row_%s.png' % s); sh('ffmpeg', '-v', 'error', '-y', *sum([['-i', f] for f in fs], []), '-filter_complex', 'hstack=3', row); rows.append(row)
    sh('ffmpeg', '-v', 'error', '-y', *sum([['-i', r_] for r_ in rows], []), '-filter_complex', 'hstack=4', Q / ('seams_%d.png' % (half + 1)))
rep['seam_luma'] = {str(s): [Y[round((s + d) * FPS)] for d in (-0.3, 0, 0.3)] for s in SEAMS}
# --- 5) grade test on 6 frames ---
GR = re.search(r'GRADE_VF = "([^"]+)"', (HERE / 'mux_final.py').read_text()).group(1)
T = [10, 50, 85, 100, 150, 175]   # S01, S03, S05, S06, S08, S09
pairs = []
for t in T:
    a = Q / ('gr_a_%d.png' % t); b = Q / ('gr_b_%d.png' % t)
    sh('ffmpeg', '-v', 'error', '-y', '-ss', t, '-i', PIC, '-frames:v', '1', '-vf', 'scale=360:640', a)
    sh('ffmpeg', '-v', 'error', '-y', '-ss', t, '-i', PIC, '-frames:v', '1', '-vf', GR + ',scale=360:640', b)
    pairs += [a, b]
sh('ffmpeg', '-v', 'error', '-y', *sum([['-i', p] for p in pairs], []), '-filter_complex', 'hstack=6[a];[a]copy', '-map', '[a]', '-frames:v', '1', Q / 'grade_row1.png') if False else None
top = [pairs[i] for i in range(0, 12, 2)]; bot = [pairs[i] for i in range(1, 12, 2)]
sh('ffmpeg', '-v', 'error', '-y', *sum([['-i', p] for p in top + bot], []), '-filter_complex', 'hstack=6[t];[6:v][7:v][8:v][9:v][10:v][11:v]hstack=6[b];[t][b]vstack=2', Q / 'grade_test.png')
# size estimate of the graded encode: 10 s clip at S06, crf 17 veryfast
g = Q / 'grade_clip10s.mp4'; sh('ffmpeg', '-v', 'error', '-y', '-ss', 100, '-t', 10, '-i', PIC, '-vf', GR, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', 17, '-pix_fmt', 'yuv420p', g)
rep['grade'] = {'times': T, 'sheet': 'qa/grade_test.png (top row before, bottom row after)', 'clip10s_crf17_bytes': g.stat().st_size, 'estimated_full_graded_bytes': round(g.stat().st_size * 18.52), 'picture_bytes': PIC.stat().st_size}
g.unlink()
(Q / 'qa_final_picture_report.json').write_text(json.dumps(rep, indent=1)); print(json.dumps(rep, indent=1)[:3500])
