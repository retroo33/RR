"""Build test/compare.png: reference crops (left) vs rig frames (right).
usage: python3 make_compare.py <frames_dir_with_all_pngs> <out.png>   (frames from: ALL=1 node render_anim.js ...)"""
import sys
from PIL import Image, ImageDraw
fr, out = sys.argv[1], sys.argv[2]
K = 1.365  # display(2000px) -> original(2730px)
BG = (225, 229, 232)
pom = Image.open('../bible/characters/pom_v1.png').convert('RGB')
pui = Image.open('../bible/characters/pui_v1.png').convert('RGB')

def ref(im, box, size):
    c = im.crop(tuple(int(v * K) for v in box)); c.thumbnail(size, Image.LANCZOS)
    cv = Image.new('RGB', size, BG); cv.paste(c, ((size[0] - c.width) // 2, (size[1] - c.height) // 2)); return cv

def frame(i, box=None, size=(360, 640)):
    im = Image.open(f'{fr}/f{i:04d}.png').convert('RGB')
    if box: im = im.crop(box)
    im = im.copy(); im.thumbnail(size, Image.LANCZOS)
    cv = Image.new('RGB', size, BG); cv.paste(im, ((size[0] - im.width) // 2, (size[1] - im.height) // 2)); return cv

LW, FW, FH = 560, 360, 640
sheet = Image.new('RGB', (LW + 4 * FW + 5 * 8, FH + 360 + 90), (30, 30, 34)); d = ImageDraw.Draw(sheet)
def put(im, x, y, label):
    sheet.paste(im, (x, y)); d.text((x + 4, y - 14), label, fill=(235, 235, 235))
y0 = 22
# row 1: reference (Pom front | Pui front)  vs  full frames
put(ref(pom, (230, 40, 470, 580), (LW // 2, FH)), 8, y0, 'REF Pom (front)')
put(ref(pui, (110, 90, 480, 540), (LW // 2, FH)), 8 + LW // 2, y0, 'REF Pui (front)')
for k, (i, t) in enumerate([(0, '0.0'), (45, '1.5'), (90, '3.0'), (135, '4.5')]):
    put(frame(i), 8 + LW + 8 + k * (FW + 8), y0, f'RIG t={t}s')
# row 2: expression close-ups (reference vs rig)
y1 = y0 + FH + 38
put(ref(pom, (770, 600, 985, 845), (LW // 2, 360)), 8, y1, 'REF Pom scared')
put(ref(pui, (410, 590, 690, 810), (LW // 2, 360)), 8 + LW // 2, y1, 'REF Pui hungry')
x0 = 8 + LW + 8
put(frame(132, (0, 480, 520, 1000), (FW, 360)), x0, y1, 'RIG Pom flinch t=4.4s')
put(frame(84, (380, 570, 720, 870), (FW, 360)), x0 + (FW + 8), y1, 'RIG Pui hungry t=2.8s')
put(frame(105, (380, 570, 720, 870), (FW, 360)), x0 + 2 * (FW + 8), y1, 'RIG Pui angry t=3.5s')
put(ref(pui, (1010, 570, 1320, 830), (FW, 360)), x0 + 3 * (FW + 8), y1, 'REF Pui angry (spiky)')
sheet.save(out)
print(sheet.size)
