#!/usr/bin/env python3
"""NWBU EP.01 S01 stage s01_3 — pixel diff against stage s01_2, outside the intended change.
Both pages are rendered with ?cam=s01_1 (identical cameras for all five shots: shot 4 cx 455 z 2.05, shot 5 cx 330 z 1.38), 720x1280, captions on, every 3rd frame.
Intended-change regions (world px, mapped through the shot camera(s) — both cameras inside a dissolve — and grown by 4 px):
  all shots : desk top, redrawn 24 units longer (x 236..468, y 810..834) + mug old/new position (x 238..322, y 765..832)
  shot 3, 4 : Phakin area x 60..470, y 560..1010 (his arms, mug in hand, document)
  shot 5    : Phakin area x 60..330, y 560..1010 (far hand / document)
  shots 1,2 : nothing else (the swap at t = 5.0 happens off screen in shot 2)
A pixel counts as changed when any channel differs by more than 6.
Usage: python3 qa/pixel_diff_s01_3.py <dir_stage2> <dir_stage3> <sh.json> <out.json>"""
import sys, json, os, numpy as np
from PIL import Image
d1, d2, shf, out = sys.argv[1:5]; SH = json.load(open(shf)); PUSH = .065; W, H = 720, 1280
BASE = [(236, 810, 468, 834), (238, 765, 322, 832)]; PHK = {2: (60, 560, 470, 1010), 3: (60, 560, 470, 1010), 4: (60, 560, 330, 1010)}   # desk top (redrawn 24 units longer) · mug old/new · Phakin silhouette area (his far arm / document / mug arm changed)
def cam(i, t):
    s = SH[i]; u = min(1, max(0, (t - s['t0']) / (s['t1'] - s['t0']))); k = u * u * (3 - 2 * u); return s['cx'], s['cy'], s['z'] * (1 + PUSH * k)
def mask(t):
    m = np.zeros((H, W), bool)
    for i, s in enumerate(SH):
        if s['t0'] - .16 <= t < s['t1'] + .16:
            cx, cy, z = cam(i, t)
            for r in BASE + ([PHK[i]] if i in PHK else []):
                x0, y0, x1, y1 = W / 2 + (r[0] - cx) * z - 4, H / 2 + (r[1] - cy) * z - 4, W / 2 + (r[2] - cx) * z + 4, H / 2 + (r[3] - cy) * z + 4
                m[max(0, int(y0)):max(0, int(y1) + 1), max(0, int(x0)):max(0, int(x1) + 1)] = True
    return m
rows = []
for fn in sorted(os.listdir(d1)):
    t = float(fn[4:-4]); a = np.asarray(Image.open(os.path.join(d1, fn)).convert('RGB'), np.int16); b = np.asarray(Image.open(os.path.join(d2, fn)).convert('RGB'), np.int16)
    dd = np.abs(a - b).max(2); dm = dd > 6; rm = mask(t)
    rows.append({'t': t, 'shot': next(i + 1 for i, s in enumerate(SH) if s['t0'] <= t < s['t1']), 'diff_px': int(dm.sum()), 'diff_px_outside': int((dm & ~rm).sum()), 'max_abs_outside': int(dd[~rm].max())})
per = {}
for r in rows: p = per.setdefault(r['shot'], {'frames': 0, 'frames_with_diff': 0, 'frames_with_diff_outside': 0, 'max_diff_px_outside': 0}); p['frames'] += 1; p['frames_with_diff'] += r['diff_px'] > 0; p['frames_with_diff_outside'] += r['diff_px_outside'] > 0; p['max_diff_px_outside'] = max(p['max_diff_px_outside'], r['diff_px_outside'])
json.dump({'note': __doc__.split('Usage')[0].strip(), 'per_shot': per, 'frames': rows}, open(out, 'w'), indent=1); print(json.dumps(per))
