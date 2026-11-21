"""Build test/cutout_compare.png: source crops | keyed cut-outs | rendered video frames.  usage: python3 make_cutout_compare.py <frames_dir(ALL=1)> <out.png>"""
import sys, os
from PIL import Image, ImageDraw
fr, out = sys.argv[1], sys.argv[2]; A = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cutout', 'assets')
items = [('pom_front', 'Pom front', '252 px wide in shot 1 (0.8x)'), ('pom_scared', 'Pom scared', 'about 560-650 px wide (1.9-2.2x)'),
         ('pui_hungry', 'Pui hungry', '480-640 px wide (1.2-1.5x)'), ('pui_angry', 'Pui angry', '560-700 px wide (1.25-1.55x)'),
         ('radio_front', 'Radio front', '520 px wide (0.86x)'), ('skewer', 'Skewer (action pose)', '560 px long (1.6x)')]
CH, CW, PAD = 250, 280, 10
sheet = Image.new('RGB', (len(items) * (CW + PAD) + PAD, 3 * (CH + 54) + 560 + 30), (28, 28, 32)); d = ImageDraw.Draw(sheet)
def fit(im, w, h, bg):
    im = im.copy(); im.thumbnail((w, h), Image.LANCZOS); c = Image.new('RGB', (w, h), bg)
    c.paste(im, ((w - im.width) // 2, (h - im.height) // 2), im if im.mode == 'RGBA' else None); return c
for k, (n, lab, disp) in enumerate(items):
    x = PAD + k * (CW + PAD); src = Image.open(f'{A}/{n}_src.png').convert('RGB'); keyed = Image.open(f'{A}/{n}_native.png')
    d.text((x, 6), f'SOURCE {lab}: {src.width}x{src.height}px', fill=(235, 235, 235)); sheet.paste(fit(src, CW, CH, (225, 229, 232)), (x, 20))
    d.text((x, CH + 26), f'KEYED on magenta (shown {disp})', fill=(235, 235, 235)); sheet.paste(fit(keyed, CW, CH, (190, 40, 90)), (x, CH + 40))
y0 = 2 * (CH + 54) - 6
shots = [(18, 'S1 t=0.6'), (50, 'S2 t=1.7'), (78, 'S3 t=2.6'), (105, 'S4 t=3.5'), (132, 'S5 t=4.4'), (146, 'S5b t=4.85')]
FW, FH = 280, 498
for k, (i, lab) in enumerate(shots):
    x = PAD + k * (CW + PAD); d.text((x, y0), f'RENDER {lab}', fill=(235, 235, 235))
    im = Image.open(f'{fr}/f{i:04d}.png').convert('RGB').resize((FW, FH), Image.LANCZOS); sheet.paste(im, (x, y0 + 14))
sheet = sheet.crop((0, 0, sheet.width, y0 + 14 + FH + 10)); sheet.save(out); print(sheet.size)
