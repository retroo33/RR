#!/usr/bin/env python3
"""Splice re-rendered frame ranges into an existing silent mp4 without re-encoding the untouched GOPs.
usage: splice.py base.mp4 base_t0 out.mp4 new1.mp4:a:b [new2.mp4:a:b ...]
  base_t0 = episode second of the base file's first frame; each newN.mp4 holds frames [a,b) (episode seconds, integer frames at 30 fps).
Every [a,b) must start and end on keyframes of the base (copy segments are cut there), so no frame is duplicated or lost."""
import subprocess, sys, os, tempfile, json
base, t0, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]; news = [x.rsplit(':', 2) for x in sys.argv[4:]]
FPS = 30
kf = [round((float(l.strip(','))) * FPS) for l in subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-skip_frame', 'nokey', '-show_entries', 'frame=pts_time', '-of', 'csv=p=0', base], capture_output=True, text=True).stdout.split()]
nb = int(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=nb_frames', '-of', 'csv=p=0', base], capture_output=True, text=True).stdout.split()[0])
f0 = round(t0 * FPS); parts = []; cur = 0
tmp = tempfile.mkdtemp()
def seg(a, b, i):   # copy base frames [a,b) (relative); a,b are keyframes (or end)
    o = os.path.join(tmp, 'c%d.mp4' % i); args = ['ffmpeg', '-loglevel', 'error', '-y', '-ss', '%.6f' % (a / FPS), '-i', base]
    if b < nb: args += ['-frames:v', str(b - a)]
    subprocess.run(args + ['-an', '-c', 'copy', '-avoid_negative_ts', 'make_zero', o], check=True); return o
for i, (p, a, b) in enumerate(sorted(news, key=lambda x: float(x[1]))):
    ra, rb = round(float(a) * FPS) - f0, round(float(b) * FPS) - f0
    assert ra in kf or ra == 0, ('start not on keyframe', ra, kf); assert rb in kf or rb == nb, ('end not on keyframe', rb, kf)
    if ra > cur: parts.append(seg(cur, ra, i))
    parts.append(p); cur = rb
if cur < nb: parts.append(seg(cur, nb, 99))
lst = os.path.join(tmp, 'l.txt'); open(lst, 'w').write(''.join("file '%s'\n" % os.path.abspath(p) for p in parts))
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', '-movflags', '+faststart', out], check=True)
n = int(subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout.split()[0])
print('frames base', nb, 'out', n, 'OK' if n == nb else 'MISMATCH')
