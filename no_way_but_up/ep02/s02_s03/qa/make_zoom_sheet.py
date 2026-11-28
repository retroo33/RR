#!/usr/bin/env python3
"""Joint-seam zoom sheet: 3x crops (90 px source -> 270 px) at shoulders, elbows, wrists, hips, knees, ankles of one character, plus a thumbnail.
Usage: make_zoom_sheet.py <zoomDir> <t> <who> <out.png> <title>   (inputs from render_s02_test.js zoom)"""
import sys, json
from PIL import Image, ImageDraw
d, t, who, out, title = sys.argv[1:6]
im = Image.open('%s/full_%s_%s.png' % (d, who, t)).convert('RGB'); pts = json.load(open('%s/joints_%s_%s.json' % (d, who, t)))
keys = ['shN', 'shF', 'elN', 'elF', 'wrN', 'wrF', 'hpN', 'hpF', 'knN', 'knF', 'anN', 'anF']; R = 45; Z = 3; cell = 2 * R * Z
sheet = Image.new('RGB', (540 + 4 * cell, max(960, 3 * cell + 40)), (20, 26, 30)); th = im.resize((540, 960)); sheet.paste(th, (0, 0)); dr = ImageDraw.Draw(sheet)
dr.text((8, 8), title, fill=(255, 255, 255))
for i, k in enumerate(keys):
    if k not in pts: continue
    x, y = pts[k]; box = (int(x - R), int(y - R), int(x + R), int(y + R)); c = im.crop(box).resize((cell, cell), Image.LANCZOS)
    cx, cy = 540 + (i % 4) * cell, 40 + (i // 4) * cell; sheet.paste(c, (cx, cy)); dr.text((cx + 6, cy + 4), k, fill=(255, 255, 80))
    sx, sy = x / 2, y / 2   # marker on the thumbnail
    dr.ellipse((sx / 1.0 * 0.5 * 2 - 3, sy * 0.5 * 2 - 3, sx + 3, sy + 3), outline=(255, 80, 80))
sheet.save(out)
