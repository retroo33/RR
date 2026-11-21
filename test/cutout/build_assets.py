"""Key crops out of the bible sheets (real pixels, no redrawing) -> RGBA PNGs in assets/.
usage: python3 build_assets.py   (run from test/cutout/). Needs numpy, scipy, Pillow."""
import numpy as np, os, sys
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
K = 1.365                                    # sheet crop boxes below are in 2000px-wide display coords
HERE = os.path.dirname(os.path.abspath(__file__)); BIB = os.path.join(HERE, '..', '..', 'bible', 'characters')
SRC = {n: Image.open(os.path.join(BIB, n + '_v1.png')).convert('RGB') for n in ('pom', 'pui', 'radio')}

def crop(sheet, box):
    return SRC[sheet].crop(tuple(int(round(v * K)) for v in box))

def key(img, glow=False, extra_mask=None):
    a = np.asarray(img).astype(np.float32); h, w, _ = a.shape
    bg = np.median(np.concatenate([a[:4].reshape(-1, 3), a[-4:].reshape(-1, 3), a[:, :4].reshape(-1, 3), a[:, -4:].reshape(-1, 3)]), axis=0)
    luma = a @ np.array([.299, .587, .114]); bgL = bg @ np.array([.299, .587, .114])
    sat = a.max(2) - a.min(2)
    light = (luma >= bgL - 8) & (sat <= 22)                      # bg, glow, (and enclosed white fur, which flood can't reach)
    lab, n = ndi.label(light)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    outside = np.isin(lab, list(border))
    near = (np.abs(a - bg).max(2) <= 5)                          # enclosed pockets of exact bg colour (holes between limbs)
    l2, n2 = ndi.label(near & ~outside)
    for i in range(1, n2 + 1):
        m = l2 == i
        if m.sum() > 120: outside |= m
    if extra_mask is not None:                                    # e.g. skewer: also drop any pale fur/speed-arc connected to the mask edge
        outside |= ~extra_mask
        pale = ((luma >= 196) & (sat <= 48)) & extra_mask
        lp, npale = ndi.label(pale); edge = ndi.binary_dilation(~extra_mask, iterations=2)
        outside |= np.isin(lp, [i for i in np.unique(lp[edge & pale]) if i])
    inside = ~outside
    inside = ndi.binary_fill_holes(inside) if glow else inside
    lab2, n3 = ndi.label(inside)                                  # drop specks
    if n3 > 1:
        sizes = ndi.sum(inside, lab2, range(1, n3 + 1)); inside = np.isin(lab2, [i + 1 for i, s in enumerate(sizes) if s >= 60])
    # defringe: colours of the 2px edge band come from the nearest solid interior pixel, alpha from how dark it is
    solid = ndi.binary_erosion(inside, iterations=2)
    idx = ndi.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    fill = a[idx[0], idx[1]]
    ring = ndi.binary_dilation(inside, iterations=1) & ~solid
    oL = fill @ np.array([.299, .587, .114])
    a_ring = np.clip((bgL - luma) / np.maximum(bgL - oL, 25), 0, 1)
    a_ring = np.where(inside & ~solid, np.maximum(a_ring, .0), a_ring)
    alpha = np.where(solid, 1.0, np.where(ring, a_ring, 0.0))
    alpha = np.where(ring & inside & ~solid, np.clip(a_ring * 1.15 + .15, 0, 1), alpha)   # keep the outline's outer pixels dense, avoid thin holes
    rgb = np.where(solid[..., None], a, fill)
    key.core = alpha.copy()
    if glow:                                                      # soft glow = how much brighter than the bg the outside pixels are
        g = np.clip(((a - bg) / (255 - bg)).mean(2), 0, 1); g = np.where(outside | ring, g, 0)
        g = ndi.gaussian_filter(g, .8) * 1.0
        gc = np.array([238, 250, 255], np.float32)
        oa = alpha + g * (1 - alpha); oa_s = np.maximum(oa, 1e-4)[..., None]
        rgb = (alpha[..., None] * rgb + (g * (1 - alpha))[..., None] * gc) / oa_s; alpha = oa
    out = np.dstack([np.clip(rgb, 0, 255), np.clip(alpha * 255, 0, 255)]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')

def up(img, f, sharpen=True):
    if f == 1: return img
    big = img.resize((round(img.width * f), round(img.height * f)), Image.LANCZOS)     # PIL premultiplies RGBA for Lanczos
    if sharpen:                                                    # light unsharp on colour only, keeps outlines crisp
        r, g, b, al = big.split(); rgb = Image.merge('RGB', (r, g, b)).filter(ImageFilter.UnsharpMask(radius=1.6, percent=55, threshold=2))
        big = Image.merge('RGBA', (*rgb.split(), al))
    return big

if __name__ == '__main__':
    out = os.path.join(HERE, 'assets'); os.makedirs(out, exist_ok=True)
    spec = {   # name: (sheet, display-box, glow, upscale)
        'pom_front':   ('pom', (238, 38, 466, 580), False, 1),
        'pom_scared':  ('pom', (770, 598, 987, 846), False, 2),
        'pui_hungry':  ('pui', (398, 578, 702, 826), True, 2),
        'pui_angry':   ('pui', (1000, 560, 1330, 838), True, 2),
        'radio_front': ('radio', (98, 84, 542, 497), False, 1),
    }
    for name, (sheet, box, glow, f) in spec.items():
        src = crop(sheet, box); src.save(os.path.join(out, name + '_src.png'))
        k = key(src, glow); k.save(os.path.join(out, name + '_native.png')); up(k, f).save(os.path.join(out, name + '.png'))
        if glow:      # body-only alpha (no glow), used to make the skewer see-through where it overlaps Pui
            c = Image.fromarray((np.clip(key.core, 0, 1) * 255).astype(np.uint8), 'L').resize(up(k, f).size, Image.LANCZOS)
            Image.merge('RGBA', (c, c, c, c)).save(os.path.join(out, name + '_core.png'))
        print(name, 'crop px', src.size, '-> asset', up(k, f).size)
    # skewer from the Pui action-pose crop: colour classification inside a capsule mask (stick + balls), measured in crop px
    box = (1360, 560, 1790, 880); src = crop('pui', box); src.save(os.path.join(out, 'skewer_src.png'))
    h, w = src.height, src.width; yy, xx = np.mgrid[:h, :w]
    def cap(p, q, r):
        p = np.array(p, float); q = np.array(q, float); d = q - p; t = np.clip(((xx - p[0]) * d[0] + (yy - p[1]) * d[1]) / (d @ d), 0, 1)
        return np.hypot(xx - (p[0] + t * d[0]), yy - (p[1] + t * d[1])) <= r
    m = cap((172, 290), (470, 98), 15) | cap((258, 232), (440, 122), 36)
    a = np.asarray(src).astype(np.float32); R, G, B = a[..., 0], a[..., 1], a[..., 2]
    luma = a @ np.array([.299, .587, .114]); sat = a.max(2) - a.min(2)
    pale = (luma >= 192) & (sat <= 50); bluish = (B - R) >= 6
    keep = m & ~pale & ~bluish
    keep = ndi.binary_closing(keep, iterations=2); keep = ndi.binary_fill_holes(keep) & m
    lab, n = ndi.label(keep); sizes = ndi.sum(keep, lab, range(1, n + 1)); keep = np.isin(lab, [i + 1 for i, z in enumerate(sizes) if z >= 150])
    alpha = ndi.gaussian_filter(keep.astype(np.float32), .7)
    solid = ndi.binary_erosion(keep, iterations=2); idx = ndi.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    rgb = np.where(solid[..., None], a, a[idx[0], idx[1]])
    sk = Image.fromarray(np.dstack([rgb, alpha * 255]).astype(np.uint8), 'RGBA')
    ang = np.degrees(np.arctan2(98 - 290, 470 - 172))                  # stick points up-right; rotate it level
    sk = sk.rotate(ang, resample=Image.BICUBIC, expand=True); bb = sk.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox(); sk = sk.crop(bb)
    sk.save(os.path.join(out, 'skewer_native.png')); up(sk, 2).save(os.path.join(out, 'skewer.png')); print('skewer', sk.size)
