#!/usr/bin/env python3
"""3x joint crops (110 px of the 1080x1920 frame -> 330 px, nearest neighbour) for every joints_<who>_<t>.json made by render_s34.js zoom.
Row 1 = near side (shoulder elbow wrist hip knee ankle), row 2 = far side. Usage: python3 ep01/build/qa/joint_sheets_s01.py ep01/build/frames/s01_stage1_joints"""
import json, glob, sys, os
from PIL import Image, ImageDraw, ImageFont
D = sys.argv[1]; names = {'N': 'Natee', 'P': 'Phakin'}
order = ['shN', 'elN', 'wrN', 'hpN', 'knN', 'anN', 'shF', 'elF', 'wrF', 'hpF', 'knF', 'anF']
lab = {'sh': 'shoulder', 'el': 'elbow', 'wr': 'wrist', 'hp': 'hip', 'kn': 'knee', 'an': 'ankle'}
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
except OSError: f = ImageFont.load_default()
for js in sorted(glob.glob(os.path.join(D, 'joints_*.json'))):
    who, t = os.path.basename(js)[7:-5].split('_'); pts = json.load(open(js)); im = Image.open(os.path.join(D, f'full_{who}_{t}.png')).convert('RGB')
    C, Z = 110, 3; cell = C * Z; sheet = Image.new('RGB', (cell * 6, cell * 2 + 60), 'white'); d = ImageDraw.Draw(sheet)
    d.text((10, 15), f'{names[who]} t={t}s  3x crops (110px -> 330px) of the 1080x1920 frame  row1 = NEAR side, row2 = FAR side', fill='black', font=f)
    for i, k in enumerate(order):
        x, y = pts[k]; cr = im.crop((int(x - C / 2), int(y - C / 2), int(x + C / 2), int(y + C / 2))).resize((cell, cell), Image.NEAREST)
        px, py = (i % 6) * cell, 60 + (i // 6) * cell; sheet.paste(cr, (px, py)); d.rectangle([px, py, px + cell - 1, py + cell - 1], outline='black', width=2)
        d.text((px + 6, py + 4), ('near ' if k[2] == 'N' else 'far ') + lab[k[:2]], fill='red', font=f)
    out = os.path.join(D, f'joints3x_{names[who]}_{t}.png'); sheet.save(out); print(out)
