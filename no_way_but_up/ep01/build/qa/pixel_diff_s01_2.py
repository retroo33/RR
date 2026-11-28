#!/usr/bin/env python3
"""NWBU EP.01 S01 stage s01_2 — pixel diff against stage s01_1, outside the intended change.
Inputs: two folders of stills rendered at the same times (720x1280, captions on):
  stage 1 page (render_s01.js) and stage 2 page with ?cam=s01_1 (stage 1 framing, so only scene changes remain; the reframe of shots 4–5 is checked separately).
Intended change region (world px): Natee's desk top, laptop and arms = local x -178..+70, y -250..-50 (lap included: the far hand rests on the lap) (S 1.3 at NX 500, GY 1000) -> x 268.6..591, y 675..935,
mapped to the screen with the shot camera (both cameras during a dissolve), grown by 4 px. A pixel 'differs' when any channel differs by more than 6.
Usage: python3 qa/pixel_diff_s01_2.py <dir_stage1> <dir_stage2> <sh.json> <out.json> [<heatmap_dir>]"""
import sys, json, os, numpy as np
from PIL import Image
d1, d2, shf, out = sys.argv[1:5]; hm = sys.argv[5] if len(sys.argv) > 5 else None
SH = json.load(open(shf)); PUSH = .065; W, H = 720, 1280; REG = (268.6, 675, 591, 935)
def cam(i, t):
    s = SH[i]; u = min(1, max(0, (t - s['t0']) / (s['t1'] - s['t0']))); k = u * u * (3 - 2 * u); return s['cx'], s['cy'], s['z'] * (1 + PUSH * k)
def region_mask(t):
    m = np.zeros((H, W), bool)
    for i, s in enumerate(SH):
        if s['t0'] - .16 <= t < s['t1'] + .16:
            cx, cy, z = cam(i, t); x0, y0 = W / 2 + (REG[0] - cx) * z - 4, H / 2 + (REG[1] - cy) * z - 4; x1, y1 = W / 2 + (REG[2] - cx) * z + 4, H / 2 + (REG[3] - cy) * z + 4
            m[max(0, int(y0)):max(0, int(y1) + 1), max(0, int(x0)):max(0, int(x1) + 1)] = True
    return m
rows = []; worst = None
for fn in sorted(os.listdir(d1)):
    t = float(fn[4:-4]); a = np.asarray(Image.open(os.path.join(d1, fn)).convert('RGB'), np.int16); b = np.asarray(Image.open(os.path.join(d2, fn)).convert('RGB'), np.int16)
    dm = np.abs(a - b).max(2) > 6; rm = region_mask(t); outside = dm & ~rm
    r = {'t': t, 'shot': next(i + 1 for i, s in enumerate(SH) if s['t0'] <= t < s['t1']), 'diff_px': int(dm.sum()), 'diff_px_outside_region': int(outside.sum()), 'max_abs_outside': int(np.abs(a - b).max(2)[~rm].max())}
    if dm.any(): ys, xs = np.nonzero(dm); r['diff_bbox_xyxy'] = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
    rows.append(r)
    if hm and (worst is None or r['diff_px'] > worst[0]): worst = (r['diff_px'], fn, dm, rm, b)
if hm and worst:
    os.makedirs(hm, exist_ok=True); _, fn, dm, rm, b = worst; v = (b * .35).astype(np.uint8); v[rm] = (v[rm] * .6 + np.array([0, 60, 120])).astype(np.uint8); v[dm] = [255, 40, 40]
    Image.fromarray(v).save(os.path.join(hm, 'diffmap_' + fn))
per = {}
for r in rows: p = per.setdefault(r['shot'], {'frames': 0, 'frames_with_diff': 0, 'max_diff_px': 0, 'frames_with_diff_outside_region': 0, 'max_diff_px_outside_region': 0}); p['frames'] += 1; p['frames_with_diff'] += r['diff_px'] > 0; p['max_diff_px'] = max(p['max_diff_px'], r['diff_px']); p['frames_with_diff_outside_region'] += r['diff_px_outside_region'] > 0; p['max_diff_px_outside_region'] = max(p['max_diff_px_outside_region'], r['diff_px_outside_region'])
json.dump({'note': __doc__.split('Usage')[0].strip(), 'per_shot': per, 'frames': rows}, open(out, 'w'), indent=1, ensure_ascii=False); print(json.dumps(per, indent=0))
