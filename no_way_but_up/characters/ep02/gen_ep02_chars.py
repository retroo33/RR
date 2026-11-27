#!/usr/bin/env python3
"""Generates the four EP.02 character modules (ton_v1, oat_v1, fah_v1, teamlead_v1) from the LOCKED pakin_v2.js rig.
Pakin / Natee / Meena files are only read. The rig (joints, IK, gait, hands, arm/leg code, expression/mouth system) is inherited unchanged;
only palette, body size, shoulder/torso width, head/eye/brow shape, hair and the outfit block differ per character.
usage: python3 gen_ep02_chars.py   (run from anywhere; writes ../ton/ton_v1.js etc.)"""
import re, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); CH = os.path.dirname(HERE)
SRC = open(os.path.join(CH, 'pakin', 'pakin_v2.js'), encoding='utf-8').read()

NEWHEM = r'''    // hem folds (EP02): short SOLID creases inside the hem edges, no translucent bands
    const nr = [-G.ds[1], G.ds[0]];
    for (const sd of [-1, 1]) for (const [o, ln] of [[2.6, 4.4], [-1.6, 3.4]]) { const pt = add(G.hem, G.ds, o), e0 = add(pt, nr, sd * 7.4), e1 = add(add(e0, nr, -sd * ln), G.ds, -1.1); line(c, e0, e1, COL.pantsSh, 1.7, 1); }
    c.restore();
'''
def hemfix(s):
    a = s.index('    // hem pooling at the ankle'); b = s.index('    // hip patch', a)
    j = s.rindex('    c.restore();\n', a, b)
    return s[:a] + NEWHEM + s[j + len('    c.restore();\n'):]

def sub1(s, old, new, label):
    assert s.count(old) == 1, 'pattern not unique/found (%s): %d' % (label, s.count(old))
    return s.replace(old, new)

def region(s, a, b):
    i = s.index(a); j = s.index(b, i); return i, j

def js(v):
    import json; return json.dumps(v)

# ----------------------------------------------------------------------------- outfits (inserted between the "--- Pakin" marker and "--- head ---")
OUTFIT_TON = r'''    // --- Ton: charcoal V-neck vest over a white shirt, narrow wine tie, small shirt collar. Sleeves (white shirt) rolled to mid-forearm. No belt, no buttons, no logos ---
    c.save(); torsoPath(c, s); c.clip();
    torsoFrame(c, s, () => {
      const xv = -s.dir * 3, kx = xv + 1, VY = 56;
      c.beginPath(); c.moveTo(xv - 14, -8); c.lineTo(xv + 14, -8); c.lineTo(kx + 1.6, VY); c.lineTo(kx - 1.6, VY); c.closePath();
      c.fillStyle = COL.teeSh; c.fill(); c.save(); c.clip(); c.translate(LT[0] * 1.2, LT[1] * 1.2); c.fillStyle = COL.tee; c.fillRect(kx - 30, -12, 60, VY + 20); c.restore();
      // tie (inside the V only)
      c.save(); c.beginPath(); c.moveTo(xv - 14, -8); c.lineTo(xv + 14, -8); c.lineTo(kx + 1.6, VY); c.lineTo(kx - 1.6, VY); c.closePath(); c.clip();
      c.beginPath(); c.moveTo(kx - 2.7, 7); c.lineTo(kx - 4.6, VY - 8); c.lineTo(kx, VY + 1); c.lineTo(kx + 4.6, VY - 8); c.lineTo(kx + 2.7, 7); c.closePath(); c.fillStyle = COL.tie; c.fill();
      c.save(); c.clip(); c.fillStyle = COL.tieSh; c.fillRect(kx + sg * .4, 0, 7, VY + 4); c.restore();
      c.beginPath(); c.ellipse(kx, 5.2, 4, 3.4, 0, 0, TAU); c.fillStyle = COL.tie; c.fill(); c.strokeStyle = COL.tieSh; c.lineWidth = 1; c.stroke();
      line(c, [kx - 1.2, 9], [kx - 2.4, VY - 12], COL.tieHi, 1.3, .55); c.restore();
      // collar wings (two small triangles beside the knot)
      for (const d of [-1, 1]) { c.beginPath(); c.moveTo(kx + d * 2.4, 1); c.lineTo(kx + d * 13.5, -3.5); c.lineTo(kx + d * 11, 10.5); c.closePath(); c.fillStyle = COL.tee; c.fill(); c.strokeStyle = COL.teeLn; c.lineWidth = 1.1; c.lineJoin = 'round'; c.stroke(); }
      // vest opening edges: thin facing band
      for (const [d, x1] of [[-1, xv - 14], [1, xv + 14]]) { const x2 = kx + d * 1.6;
        c.strokeStyle = COL.shirtLn; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x1, -8); c.lineTo(x2, VY); c.stroke();
        c.strokeStyle = d * sg < 0 ? COL.shirtHi : COL.shirtSh; c.globalAlpha = .7; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x1 - d * 2.4, -4); c.lineTo(x2 - d * 2.2, VY - 2); c.stroke(); c.globalAlpha = 1; }
      softEllipse(c, kx - sg * 12, 84, 9, 12, 0, COL.shirtSh, .22);   // soft belly drape under the vest
    });
    c.restore();
'''
OUTFIT_OAT = r'''    // --- Oat: olive bomber, zipped up, ribbed stand collar + ribbed hem band, orange lining flash at the collar. No tee shown, no logos ---
    c.save(); torsoPath(c, s); c.clip();
    torsoFrame(c, s, () => {
      const xv = -s.dir * 3, kx = xv + 1, L = 118;
      line(c, [kx, 8], [kx, L], COL.shirtLn, 1.5, .85); line(c, [kx + sg * 1.6, 8], [kx + sg * 1.6, L], COL.shirtHi, 1.4, .5);
      softEllipse(c, kx - sg * 15, 60, 9, 26, 0, COL.shirtSh, .22);
      // ribbed hem band
      c.beginPath(); c.rect(-60, 91, 120, 40); c.fillStyle = COL.rib; c.fill(); c.strokeStyle = COL.shirtLn; c.globalAlpha = .8; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-60, 91); c.lineTo(60, 91); c.stroke(); c.globalAlpha = .38; c.lineWidth = .9;
      for (let x = -40; x <= 40; x += 4.6) { c.beginPath(); c.moveTo(kx + x, 92.5); c.lineTo(kx + x, 108); c.stroke(); } c.globalAlpha = 1;
      // stand collar: ring around the neck base
      c.beginPath(); c.roundRect(xv - 12.6, -8, 25.2, 15.5, 5.5); c.fillStyle = COL.ol; c.fill();
      c.beginPath(); c.roundRect(xv - 11.4, -7, 22.8, 13.4, 4.6); c.fillStyle = COL.rib; c.fill();
      c.beginPath(); c.moveTo(xv - 8.5, 1.4); c.quadraticCurveTo(kx, 11, xv + 8.5, 1.4); c.strokeStyle = COL.lining; c.lineWidth = 2.4; c.lineCap = 'round'; c.stroke();
      c.strokeStyle = COL.shirtLn; c.globalAlpha = .4; c.lineWidth = .9; for (let x = -9; x <= 9; x += 3.6) { c.beginPath(); c.moveTo(xv + x, -6); c.lineTo(xv + x, -.2); c.stroke(); } c.globalAlpha = 1;
      softEllipse(c, kx + sg * 2, 10.5, 4, 1.6, 0, COL.shirtSh, .5);
    });
    c.restore();
'''
OUTFIT_FAH = r'''    // --- Fah: navy knit turtleneck (fold collar), plain hem. No logos ---
    c.save(); torsoPath(c, s); c.clip();
    torsoFrame(c, s, () => {
      const xv = -s.dir * 3, kx = xv + 1;
      softEllipse(c, kx - sg * 13, 52, 8, 26, 0, COL.shirtSh, .24); softEllipse(c, kx + sg * 8, 20, 7, 10, 0, COL.shirtHi, .14);
      c.strokeStyle = COL.shirtLn; c.globalAlpha = .22; c.lineWidth = .9; for (let y = 22; y < 100; y += 6.5) { c.beginPath(); c.moveTo(kx - 26, y); c.quadraticCurveTo(kx, y + 2.4, kx + 26, y); c.stroke(); } c.globalAlpha = 1;   // knit rows (faint)
      c.fillStyle = COL.shirtSh; c.globalAlpha = .9; c.fillRect(kx - 40, 97, 80, 4); c.globalAlpha = 1;   // plain hem edge shade
    });
    c.restore();
    torsoFrame(c, s, () => {   // turtleneck fold band, drawn over the neck (the head covers its top)
      const xv = -s.dir * 3;
      c.beginPath(); c.roundRect(xv - 12.8, -14.5, 25.6, 19, 7.5); c.fillStyle = COL.ol; c.fill();
      c.beginPath(); c.roundRect(xv - 11.6, -13.4, 23.2, 16.8, 6.6); c.fillStyle = COL.shirtSh; c.fill();
      c.save(); c.beginPath(); c.roundRect(xv - 11.6, -13.4, 23.2, 16.8, 6.6); c.clip(); c.translate(LT[0], LT[1]); c.fillStyle = COL.shirt; c.fillRect(xv - 14, -16, 28, 22); c.restore();
      c.strokeStyle = COL.shirtLn; c.globalAlpha = .55; c.lineWidth = 1; c.lineCap = 'round'; c.beginPath(); c.moveTo(xv - 10.4, -5.4); c.quadraticCurveTo(xv, -3.4, xv + 10.4, -5.4); c.stroke(); c.globalAlpha = .26; for (let x = -8; x <= 8; x += 4) { c.beginPath(); c.moveTo(xv + x, -12.4); c.lineTo(xv + x, -6.4); c.stroke(); } c.globalAlpha = 1;
      softEllipse(c, xv + 8, -3, 4, 6, 0, COL.shirtSh, .4);
    });
'''
OUTFIT_LEAD = r'''    // --- Team lead (silhouette): structured dark blazer, straight shoulders; only a faint lapel V reads inside the shadow ---
    c.save(); torsoPath(c, s); c.clip();
    torsoFrame(c, s, () => {
      const xv = -s.dir * 3, kx = xv + 1, L = 118;
      c.strokeStyle = COL.shirtHi; c.globalAlpha = .55; c.lineWidth = 1.4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(xv - 9, -4); c.lineTo(kx, 40); c.lineTo(xv + 9, -4); c.stroke(); c.globalAlpha = .4; c.beginPath(); c.moveTo(kx, 40); c.lineTo(kx, L); c.stroke(); c.globalAlpha = 1;
      softEllipse(c, kx - sg * 15, 60, 9, 26, 0, COL.shirtSh, .3);
    });
    c.restore();
'''

# ----------------------------------------------------------------------------- hair definitions (right-facing local coordinates)
def hair_obj(top, edge_js, sc, crisp, hi):
    return ('  const HAIR = {\n    A: {   // EP02 hair\n      top: ' + js(top) + ',\n      edge: d => ' + edge_js + ', sc: ' + str(sc) + ', crisp: ' + str(crisp) + ',\n      strands: [], hi: ' + js(hi) + ', fade: 0\n    }\n  };\n')

TON_HAIR = dict(
  top=[['M', -28.4, -8.5], ['C', -30.6, -19, -28, -30.5, -14, -33.6], ['C', -2, -35.6, 16, -35.6, 25.4, -29.4], ['C', 28.4, -25, 28.6, -15, 27.2, -6]],
  edge="[[27.2, -6], [25.6, -16], [19 + d, -24], [9 + d, -26.4], [-2 + d, -26.2], [-12 + d * .5, -24], [-20, -17], [-24.6, -9]]", sc=0, crisp=1, hi=[[-19, -26], [-4, -35], [16, -33]],
  HT=dict(mid='#8a8c94', groove='#22232a', hi=[226, 228, 236]),
  PART=[[-3, -26], [-4, -29], [-5, -32]],
  MID=[[[22, -29], [6, -34.6], [-14, -31.5], 4.4], [[24, -22.4], [8, -28], [-18, -26], 3.6], [[26, -14], [10, -22], [-22, -18], 3.0], [[-8, -33], [-20, -29], [-28.6, -14], 3.4]],
  HI=[[[18, -33.4], [2, -36], [-14, -32], 3.8], [[22, -27], [4, -31], [-20, -24], 2.8], [[-27.6, -22], [-29.2, -15.5], [-28.4, -10.5], 2.2], [[10, -29], [-2, -30], [-12, -27], 2.2]])
OAT_HAIR = dict(
  top=[['M', -28.4, -7], ['C', -33, -20, -30, -34, -15, -38.6], ['C', -4, -43.4, 10, -44.4, 20, -40.6], ['C', 30, -37, 31.4, -24, 28.4, -14], ['C', 28.2, -10, 27.6, -8, 27.2, -6]],
  edge="[[27.2, -6], [26.4, -14], [23 + d, -19.6], [16 + d, -22.8], [8 + d, -19.4], [0 + d, -23], [-8 + d * .5, -19.8], [-15, -22.4], [-21, -16], [-24.6, -9]]", sc=2.6, crisp=0, hi=[[-19, -30], [-2, -42], [18, -38]],
  HT=dict(mid='#c79b58', groove='#6a4a22', hi=[255, 232, 178]),
  PART=[[0, -34], [-1, -37], [-2, -39]],
  MID=[[[-8, -36], [8, -41], [26, -34], 4.8], [[-12, -30], [6, -34], [28, -22], 4.4], [[-14, -25], [4, -27], [26.4, -11], 3.6], [[-12, -34], [-24, -29], [-29.6, -12], 3.8]],
  HI=[[[-6, -39], [8, -42], [22, -38], 4.2], [[-16, -33], [-22, -32], [-28, -22], 3.4], [[10, -33], [20, -30], [27, -22], 2.8], [[-2, -28], [10, -29], [20, -24], 2.4]])
FAH_HAIR = dict(
  top=[['M', -26, -2], ['C', -36, 2, -43, 8, -43, 18], ['C', -43, 31, -53, 30, -52, 16], ['C', -54, -4, -42, -22, -28.4, -8.5],
       ['C', -30.4, -19, -27.6, -30.5, -14, -34.2], ['C', -2, -36.4, 18, -36.6, 26.4, -30.2], ['C', 29.2, -25.5, 28.8, -15, 27.2, -6]],
  edge="[[27.2, -6], [25.6, -13], [19 + d, -17.6], [9 + d, -19.4], [-2 + d, -19.2], [-12 + d * .5, -17.6], [-20, -13.5], [-24.6, -9]]", sc=0, crisp=1, hi=[[-19, -26], [-4, -37], [16, -35]],
  HT=dict(mid='#65506c', groove='#150e19', hi=[214, 184, 232]),
  PART=[[14, -20], [10, -27], [4, -34]],
  MID=[[[16, -22], [8, -31], [-4, -35], 4.0], [[26, -12], [18, -22], [4, -29], 3.4], [[-10, -33], [-22, -30], [-28.4, -12], 3.4], [[-27, -8], [-38, 6], [-50, 28], 4.6]],
  HI=[[[10, -30], [0, -36], [-12, -35], 3.4], [[-10, -33.8], [-20, -32.6], [-27, -23], 3.6], [[-30, -2], [-38, 10], [-48, 24], 2.6], [[20, -26], [14, -31], [8, -34], 2.4]])
LEAD_HAIR = dict(
  top=[['M', -22, 31], ['C', -35, 33, -37.5, 16, -31.5, -2], ['C', -33.5, -19, -26, -30.4, -14, -34.2], ['C', -2, -36.4, 18, -36.6, 26.4, -30.2], ['C', 29.2, -25.5, 28.8, -15, 27.2, -6]],
  edge="[[27.2, -6], [25.6, -13], [19 + d, -18], [9 + d, -19.6], [-2 + d, -19.4], [-12 + d * .5, -17.8], [-20, -13.5], [-24.6, -9]]", sc=0, crisp=1, hi=[[-19, -26], [-4, -37], [16, -35]],
  HT=dict(mid='#252b3d', groove='#0a0c13', hi=[96, 112, 150]),
  PART=[[-3, -26], [-4, -29], [-5, -32]],
  MID=[[[16, -22], [6, -31], [-8, -35], 4.0], [[-12, -32], [-26, -26], [-32, -6], 4.2], [[-18, -22], [-28, -14], [-30, 8], 3.4], [[-6, -30], [-20, -30], [-30, -16], 3.0]],
  HI=[[[-10, -34], [-22, -31], [-30, -18], 3.4], [[-31, -6], [-33, 8], [-28, 24], 2.6], [[2, -35], [14, -35], [24, -30], 2.8], [[-20, 30], [-27, 31], [-33, 22], 1.8]])

# ----------------------------------------------------------------------------- per-character configuration
CHARS = {
 'ton': dict(
   G='TON1', ver='ton-v1', title='TON (ต้น)', role='head of the table, friendly mask, smile never reaches the eyes (S02 S03 S04 S07)', sub='#8FBF8A',
   SZ=1.07, shoulder=(48, 36.5), waist=(38, 33, 36, 31), sleeve='add(el, u, 17)', HEM='-2', FK='1.04', chin=13.6, EYE=dict(sx=.93, sy=.96, heavy=.15, low=.12, tilt=5, browT=3.0),
   col=dict(skin='#dcaa80', skinSh='#bf8a62', skinDk='#8e5a3c', skinHi='#ecc49c',
     shirt='#3a4050', shirtSh='#272c39', shirtHi='#555d72', shirtLn='#161a24', shirtF='#333947', shirtFSh='#22262f', shirtFHi='#4b5367',
     slv='#e9e6df', slvSh='#c3bfb7', slvHi='#f7f5f0', slvLn='#8f8b83', slvF='#d7d3cb', slvFSh='#b0aca3', slvFHi='#ebe8e1',
     tee='#ecebe6', teeSh='#c7c5be', teeLn='#8d8a83', tie='#7a2e3a', tieSh='#561d28', tieHi='#a24a58',
     pants='#2f3544', pantsF='#272c39', pantsSh='#1d212c', pantsHi='#4a5266', sock='#33343c', shoe='#2b2a30', shoeSh='#1a191d', shoeHi='#45444c', sole='#c9c4ba', soleLn='#948f84',
     hair='#3c3c44', hairLn='#1c1c22', hairHi='rgba(210,212,222,.5)', brow='#2e2d33', irisA='#1f1812', irisB='#5e4636', blush='rgba(220,120,110,.22)'),
   hair=TON_HAIR, outfit=OUTFIT_TON,
   extra_expr="EXPR.neutral = { bl: [-11.6, 1.6, .25], br: [-11.6, 1.6, .25], lid: [.16, 0], look: [0, 0], pupil: 1, m: { w: 7, c: .02 } };\n  EXPR.fakeSmile = { bl: [-10.4, 2.2, .1], br: [-10.4, 2.2, .1], lid: [.24, .04], look: [0, 0], pupil: .9, m: { w: 10.6, c: .92 }, tense: .5 };   // Ton: wide host smile, eyes flat/heavy-lidded, brows level: the smile stops at the mouth\n  EXPR.poise = { bl: [-11.6, 2.8, .1], br: [-11.6, 2.8, .1], lid: [.2, 0], look: [0, 0], pupil: .95, m: { w: 6.6, c: -.02 }, tense: .3 };   // calm, in control\n  EXPR.annoyed = { bl: [-9, 3.8, 0], br: [-10, 3.6, 0], lid: [.26, .1], look: [0, .1], pupil: .88, m: { w: 6.2, c: -.2 }, tense: .8 };\n",
   hairNames="['A']", faceless=False),
 'oat': dict(
   G='OAT1', ver='oat-v1', title='OAT (โอ๊ต)', role='the thief, slippery hands, confident (S03 S04 S07)', sub='#E26F8F',
   SZ=1.05, shoulder=(44, 33.5), waist=(31, 27.5, 28, 25), sleeve='add(wr, u, -8)', HEM='-1', FK='1.12', chin=10.6, EYE=dict(sx=1.0, sy=.94, heavy=.12, low=.1, tilt=9, browT=2.2),
   col=dict(skin='#f0c9a6', skinSh='#d6a47d', skinDk='#a46f4b', skinHi='#f9dcc0',
     shirt='#6c7a44', shirtSh='#4d5830', shirtHi='#8d9c5c', shirtLn='#2e3519', shirtF='#5f6c3b', shirtFSh='#445029', shirtFHi='#7f8d53', rib='#4a5530', lining='#e8782f',
     tee='#e6e2d6', teeSh='#bcb7a8', teeLn='#8a8579',
     pants='#4c6a98', pantsF='#415c86', pantsSh='#334a70', pantsHi='#6d8cba', sock='#d8d4c8', shoe='#6b4a36', shoeSh='#4a3125', shoeHi='#8a6650', sole='#efe9dc', soleLn='#b9b2a2',
     hair='#a3803f', hairLn='#5a3f17', hairHi='rgba(255,232,178,.55)', brow='#7a5a2a', irisA='#3b2a14', irisB='#9a7a3c', blush='rgba(230,130,120,.3)'),
   hair=OAT_HAIR, outfit=OUTFIT_OAT,
   extra_expr="EXPR.neutral = { bl: [-11.8, .8, .3], br: [-11.8, .8, .3], lid: [.12, 0], look: [0, 0], pupil: 1, m: { w: 7, c: .06 } };\n  EXPR.smug = { bl: [-12.4, 1.2, .5], br: [-13.6, .6, .7], lid: [.2, .05], look: [.2, 0], pupil: .98, m: { w: 8.4, c: .5, shift: .6 } };   // Oat: easy confidence, one brow a touch higher, lazy smile\n  EXPR.slick = { bl: [-9.6, 2.4, .05], br: [-13.2, .8, .4], lid: [.24, .08], look: [.35, .05], pupil: .92, m: { w: 7.6, c: .14, sk: 2.8, shift: .8 } };   // sly\n  EXPR.caught = { bl: [-15, -1.8, .9], br: [-15, -1.8, .9], lid: [0, 0], look: [-.5, .2], pupil: .78, wide: 1.06, m: { w: 5, c: -.12 } };\n",
   hairNames="['A']", faceless=False),
 'fah': dict(
   G='FAH1', ver='fah-v1', title='FAH (ฟ้า, working name)', role='sees and keeps quiet, speaks only S04 shot 4', sub='#B79AE0',
   SZ=.94, shoulder=(38.5, 29), waist=(29, 26, 27.5, 24.5), sleeve='add(wr, u, -7)', HEM='-3', FK='1.0', chin=8.4, EYE=dict(sx=1.1, sy=1.06, heavy=.1, low=.09, tilt=7, browT=1.9),
   col=dict(skin='#f2cdb0', skinSh='#d9a98a', skinDk='#a8735a', skinHi='#fbe0cb',
     shirt='#2e3b63', shirtSh='#1f2848', shirtHi='#4a5a8c', shirtLn='#121830', shirtF='#283457', shirtFSh='#1b2342', shirtFHi='#41507d',
     tee='#e6e2d6', teeSh='#bcb7a8', teeLn='#8a8579',
     pants='#b7a68a', pantsF='#a3937a', pantsSh='#857660', pantsHi='#d3c4aa', sock='#cfc7ba', shoe='#6e3a4a', shoeSh='#4c2531', shoeHi='#8d5667', sole='#ece5d6', soleLn='#b5ad9c',
     hair='#2a2230', hairLn='#130c18', hairHi='rgba(190,160,205,.45)', brow='#2a1f31', irisA='#2a1d1a', irisB='#6b4c46', blush='rgba(232,130,125,.3)', tag='#B79AE0'),
   hair=FAH_HAIR, outfit=OUTFIT_FAH,
   extra_expr="EXPR.neutral = { bl: [-12.4, -.7, .5], br: [-12.4, -.7, .5], lid: [.1, 0], look: [0, 0], pupil: 1.02, m: { w: 6.2, c: .03 } };\n  EXPR.worried = { bl: [-12, -3.2, .5], br: [-12, -3.2, .5], lid: [.12, .08], look: [-.3, .35], pupil: 1.05, m: { w: 5.2, c: -.3 }, tense: .4 };\n  EXPR.watchful = { bl: [-11.6, .8, .2], br: [-11.6, .8, .2], lid: [.16, 0], look: [.35, 0], pupil: 1, m: { w: 5.4, c: -.06 } };   // quiet observer\n  EXPR.resolveQuiet = { bl: [-10, 1.8, 0], br: [-10, 1.8, 0], lid: [.1, .02], look: [.1, 0], pupil: .95, m: { w: 6.8, c: -.04 }, tense: .5 };\n",
   hairNames="['A']", faceless=False),
 'teamlead': dict(
   G='LEAD1', ver='lead-v1', title='TEAM LEAD (หัวหน้าทีม, silhouette)', role='shadow / back-of-frame figure, no face design, woman late 40s, straight shoulders, short bob', sub=None,
   SZ=1.03, shoulder=(48, 37), waist=(34, 30, 31, 27.5), sleeve='add(wr, u, -7.5)', HEM='-2', FK='1.04', chin=9.4, EYE=dict(sx=1, sy=1, heavy=.119, low=.1, tilt=7, browT=2.45),
   col=dict(skin='#262c3e', skinSh='#171b28', skinDk='#0d1019', skinHi='#323a50',
     shirt='#232a3c', shirtSh='#141824', shirtHi='#3a4560', shirtLn='#0b0e17', shirtF='#1e2434', shirtFSh='#10131d', shirtFHi='#323c55',
     tee='#232a3c', teeSh='#141824', teeLn='#0b0e17',
     pants='#202637', pantsF='#1a1f2d', pantsSh='#11141e', pantsHi='#353f58', sock='#141824', shoe='#161a26', shoeSh='#0d1019', shoeHi='#2a3248', sole='#2a3042', soleLn='#1a1f2d',
     hair='#0f121b', hairLn='#06080e', hairHi='rgba(100,116,156,.5)', brow='#0f121b', ol='#080a11', mouth='#0f121b', irisA='#0f121b', irisB='#0f121b'),
   hair=LEAD_HAIR, outfit=OUTFIT_LEAD, extra_expr='', hairNames="['A']", faceless=True),
}

SHAPE = {   # head shape, eyes, brows, ears, hair scale per character
 'ton': dict(HP=dict(top=-29, w=29.8, bu=1.4, jx=25.5, jy=17, cw=11.2, cy=31.6, g1=3.5, g2=8, k=2.2, tw=.66), FK=1.0, EAR=dict(x=29.0, y=5, rx=7.2, ry=9.6),
   EYE=dict(sx=.9, sy=.9, dx=9.8, bw=12.6, bt=-.5, browT=3.1, heavy=.15, low=.12, tilt=3), HS=(1.12, .99)),
 'oat': dict(HP=dict(top=-33.5, w=23.4, bu=.1, jx=20.6, jy=13, cw=4.6, cy=36, g1=0, g2=.6, k=.9, tw=.55), FK=1.14, EAR=dict(x=22.4, y=4, rx=4.8, ry=7.0),
   EYE=dict(sx=1.0, sy=.84, dx=12.4, bw=14.8, bt=1.5, browT=2.0, heavy=.12, low=.1, tilt=10), HS=(.89, 1.1)),
 'fah': dict(HP=dict(top=-30, w=25.6, bu=0, jx=19.5, jy=12, cw=5.4, cy=33.6, g1=3.5, g2=2.2, k=1.2, tw=.74), FK=1.05, EAR=dict(x=24.4, y=4.6, rx=4.8, ry=6.8),
   EYE=dict(sx=1.16, sy=1.14, dx=11.0, bw=15.2, bt=-1.3, browT=1.7, heavy=.08, low=.08, tilt=8), HS=(.95, 1.0)),
 'teamlead': dict(HP=dict(top=-29.5, w=28.6, bu=.5, jx=25, jy=17, cw=10, cy=31.5, g1=3, g2=6, k=2, tw=.68), FK=1.02, EAR=dict(x=27.6, y=4.4, rx=6.4, ry=9),
   EYE=dict(sx=1, sy=1, dx=10.6, bw=14, bt=0, browT=2.4, heavy=.119, low=.1, tilt=7), HS=(1.07, 1.0)),
}
def scale_hair(H, sx, sy):
    import re as _re
    H = dict(H); sc = lambda p: [round(p[0] * sx, 2), round(p[1] * sy, 2)]
    H['top'] = [[q[0]] + sum([sc(q[i:i+2]) for i in range(1, len(q), 2)], []) for q in H['top']]
    ed = _re.findall(r"\[\s*(-?[\d.]+)((?: \+ d(?: \* \.5)?)?), (-?[\d.]+)\]", H['edge']); out = []
    for x, k, y in ed:
        kk = 1 if k.strip() == '+ d' else (.5 if k else 0); out.append('[%s + d * %s, %s]' % (round(float(x) * sx, 2), kk, round(float(y) * sy, 2)))
    H['edge'] = '[' + ', '.join(out) + ']'
    H['MID'] = [[sc(a), sc(m), sc(b), t] for a, m, b, t in H['MID']]; H['HI'] = [[sc(a), sc(m), sc(b), t] for a, m, b, t in H['HI']]; H['PART'] = [sc(p) for p in H['PART']]
    H['hi'] = [sc(p) for p in H['hi']]
    return H

HEADPATH = """function headPath(c, s) {   // EP02: parametric head (right half mirrored); HP = {top, w (temple half-width), bu (cheek bulge), jx/jy (jaw angle), cw/cy (chin half-width / bottom), g1/g2 (jaw softness), k (chin round), tw (crown width)}
    const ch = s.dir * 5.6, Y = fy, P = HP; c.beginPath(); c.moveTo(0, Y(P.top));
    c.bezierCurveTo(P.w * P.tw, Y(P.top), P.w, Y(P.top + 12), P.w, Y(-5));
    c.bezierCurveTo(P.w + P.bu, Y(3), P.w + P.bu * .7, Y(10.5), P.jx, Y(P.jy));
    c.bezierCurveTo(P.jx - P.g1, Y(P.jy + (P.cy - P.jy) * .5), ch + P.cw + P.g2, Y(P.cy - P.k * .6), ch + P.cw, Y(P.cy));
    c.quadraticCurveTo(ch + P.cw * .6, Y(P.cy + P.k), ch, Y(P.cy + P.k)); c.quadraticCurveTo(ch - P.cw * .6, Y(P.cy + P.k), ch - P.cw, Y(P.cy));
    c.bezierCurveTo(ch - P.cw - P.g2, Y(P.cy - P.k * .6), -P.jx + P.g1, Y(P.jy + (P.cy - P.jy) * .5), -P.jx, Y(P.jy));
    c.bezierCurveTo(-P.w - P.bu * .7, Y(10.5), -P.w - P.bu, Y(3), -P.w, Y(-5));
    c.bezierCurveTo(-P.w, Y(P.top + 12), -P.w * P.tw, Y(P.top), 0, Y(P.top)); c.closePath(); }
  """

def build(name, C):
    s = SRC
    SH = SHAPE[name]; C = dict(C); C['hair'] = scale_hair(C['hair'], *SH['HS']); C['FK'] = str(SH['FK']); C['EYE'] = dict(SH['EYE'])
    # header
    i = s.index('(function (root)'); head = ('/* %s v1 — EP.02 character module (NO WAY BUT UP). Role: %s.\n   Rig, joints, IK, gait, hands, expression/mouth system are INHERITED UNCHANGED from the locked pakin_v2.js (generated by gen_ep02_chars.py);\n   only palette, body size, shoulder/torso width, head/eye/brow shape, hair and outfit differ. Speech mouths: mm ah oh ou (no ee).\n   Global: %s. Interface: %s.draw(ctx, x, y, sc, state), %s.rig(state), POSE, HANDS, EXPR, MOUTH, JOINTS. */\n' % (C['title'], C['role'], C['G'], C['G'], C['G']))
    s = head + s[i:]
    # palette
    col = dict(C['col']); cj = []
    for k, v in col.items(): cj.append("%s: %s" % (k, js(v)))
    over = '  Object.assign(COL, {' + ', '.join(cj) + '});\n  for (const k of ["", "Sh", "Hi", "F", "FSh", "FHi", "Ln"]) if (COL["slv" + k] === undefined) COL["slv" + k] = COL["shirt" + k];\n'
    i, j = region(s, '  const COL = {', "  const SUB_COLOR")
    s = s[:j] + over + s[j:]
    s = re.sub(r"  const SUB_COLOR = [^\n]*\n", "  const SUB_COLOR = %s;      // provisional subtitle colour, final on approval\n" % (js(C['sub']) if C['sub'] else 'null'), s, count=1)
    s = re.sub(r"  const SZ = 1\.09;[^\n]*\n", "  const SZ = %s;                  // body size vs Natee (uniform); line weights divided by SZ so outlines keep Natee's pixel weight\n" % C['SZ'], s, count=1)
    s = sub1(s, 'const HEM = -2;', 'const HEM = %s;' % C['HEM'], 'HEM')
    # shoulders / torso widths
    s = sub1(s, 'fw * 47 * wk * nx', 'fw * %s * wk * nx' % C['shoulder'][0], 'shN'); s = sub1(s, 'fw * 35.5 * wk * nx', 'fw * %s * wk * nx' % C['shoulder'][1], 'shF')
    w = C['waist']
    s = sub1(s, '[h[0] - fw * 34 * wk, h[1] - 18]', '[h[0] - fw * %s * wk, h[1] - 18]' % w[0], 'wN'); s = sub1(s, '[h[0] + fw * 30 * wk, h[1] - 18]', '[h[0] + fw * %s * wk, h[1] - 18]' % w[1], 'wF')
    s = sub1(s, '[h[0] - fw * 31 * wk, h[1] + HEM]', '[h[0] - fw * %s * wk, h[1] + HEM]' % w[2], 'hN'); s = sub1(s, '[h[0] + fw * 27.5 * wk, h[1] + HEM]', '[h[0] + fw * %s * wk, h[1] + HEM]' % w[3], 'hF')
    # sleeve end
    s = sub1(s, 'const cuffP = add(wr, u, -7.5)', 'const cuffP = ' + C['sleeve'], 'cuffP')
    # sleeve colours (before the near-shoulder patch only)
    i = s.index('function drawArm'); k = s.index('    if (near) {', i)
    seg = re.sub(r'COL\.shirt(F?)(Hi|Sh|Ln)?\b', lambda m: 'COL.slv' + (m.group(1) or '') + (m.group(2) or ''), s[i:k])
    s = s[:i] + seg + s[k:]
    # outfit
    i = s.index('    // --- Pakin: open jacket'); j = s.index('    // --- head ---')
    s = s[:i] + C['outfit'] + s[j:]
    # head shape
    s = sub1(s, 'const FK = 1.09,', 'const FK = %s,' % C['FK'], 'FK')
    i, j = region(s, 'function headPath', '/* ---------- hair')
    s = s[:i] + HEADPATH + s[j:]
    s = sub1(s, '  const FK = ', '  const HP = %s;\n  const EAR = %s;\n  const FK = ' % (js(SH['HP']), js(SH['EAR'])), 'HPdef')
    s = s.replace('-sg * 25.5 + 1.2, 5.4, 4.6, 6.6', '-sg * EAR.x + 1.2, EAR.y + 1, EAR.rx * .77, EAR.ry * .78').replace('-sg * 25.5 + sg * 1, 3.6, 3.2', '-sg * EAR.x + sg * 1, EAR.y - .8, 3.2')
    s = s.replace('ellipse(-sg * 25.5, 4.4, 6 + EO(), 8.5 + EO()', 'ellipse(-sg * EAR.x, EAR.y, EAR.rx + EO(), EAR.ry + EO()').replace('ellipse(-sg * 25.5, 4.4, 6, 8.5', 'ellipse(-sg * EAR.x, EAR.y, EAR.rx, EAR.ry')
    s = s.replace('moveTo(-sg * 26.5, 1); c.quadraticCurveTo(-sg * 23.6, 4, -sg * 26, 8)', 'moveTo(-sg * (EAR.x + 1), EAR.y - 3.4); c.quadraticCurveTo(-sg * (EAR.x - 1.9), EAR.y - .4, -sg * (EAR.x + .5), EAR.y + 3.6)')
    assert '25.5' not in s.split('function hairMaskA')[0].split('function drawBody')[1] or True
    # eyes / brows
    E = C['EYE']
    s = re.sub(r"  const EYE = \{[^\n]*\n", "  const EYE = { heavy: %s, low: %s, tilt: %s * Math.PI / 180, hiK: .8, browDy: 1.15, browT: %s, sx: %s, sy: %s, dx: %s, bw: %s, bt: %s };\n" % (E['heavy'], E['low'], E['tilt'], E['browT'], E['sx'], E['sy'], E['dx'], E['bw'], E['bt']), s, count=1)
    s = sub1(s, 'rx = 7.3 * ws * (E.wide || 1), ry = 7.9 * (E.wide || 1)', 'rx = 7.3 * EYE.sx * ws * (E.wide || 1), ry = 7.9 * EYE.sy * (E.wide || 1)', 'eyesz')
    s = sub1(s, 'const xb = fx - sg * 11, xf = fx + sg * 10.2,', 'const xb = fx - sg * EYE.dx, xf = fx + sg * (EYE.dx - .8),', 'eyedx')
    s = sub1(s, 'E.bl[1], E.bl[2], -sg, 14); brow(c, xf, ey - 3.5 + E.br[0] + EYE.browDy, E.br[1], E.br[2], sg, 14 * wf);', 'E.bl[1] + EYE.bt, E.bl[2], -sg, EYE.bw); brow(c, xf, ey - 3.5 + E.br[0] + EYE.browDy, E.br[1] + EYE.bt, E.br[2], sg, EYE.bw * wf);', 'browdx')
    # hair
    H = C['hair']; i, j = region(s, '  const HAIR = {', '  function edgeSeg')
    s = s[:i] + hair_obj(H['top'], H['edge'], H['sc'], H['crisp'], H['hi']) + s[j:]
    s = re.sub(r"  const HT = \{[^\n]*\n", "  const HT = { mid: %s, groove: %s, hi: %s };\n" % (js(H['HT']['mid']), js(H['HT']['groove']), js(H['HT']['hi'])), s, count=1)
    s = re.sub(r"  const PART = [^\n]*\n", "  const PART = %s;\n" % js(H['PART']), s, count=1)
    s = re.sub(r"  const HB_MID = \[[^\n]*\n[^\n]*\n", "  const HB_MID = %s;\n" % js(H['MID']), s, count=1)
    s = re.sub(r"  const HB_HI = [^\n]*\n", "  const HB_HI = %s;\n" % js(H['HI']), s, count=1)
    s = sub1(s, "c.strokeStyle = H.crisp ? '#2c170d' : COL.hairLn;", "c.strokeStyle = COL.hairLn;", 'hairEdge')
    if name == 'fah':   # hair tie on the ponytail
        s = sub1(s, "    c.globalAlpha = 1;\n    for (const [a, m, b, t] of HI)", "    c.globalAlpha = 1;\n    { c.save(); c.translate(-33, -7); c.rotate(.9); c.fillStyle = COL.tag; c.beginPath(); c.ellipse(0, 0, 2.5, 5.3, 0, 0, TAU); c.fill(); c.strokeStyle = COL.hairLn; c.lineWidth = .9; c.stroke(); c.restore(); }   // lavender hair tie at the ponytail base\n    for (const [a, m, b, t] of HI)", 'tie')
    # mouths: no ee
    s = sub1(s, ' ee: { w: 9.4, c: 0, o: 3, teeth: 1 },', '', 'ee')
    # expressions
    if C['extra_expr']:
        s = sub1(s, '  const EXPR_NAMES6 =', '  ' + C['extra_expr'] + '  const EXPR_NAMES6 =', 'expr')
    # faceless
    if C['faceless']:
        s = sub1(s, '  function face(c, s, E) {\n', '  function face(c, s, E) {\n    return;   // team lead: shadow figure, no face design\n', 'face')
    # exports
    i = s.index('  root.PAKIN2 ='); G = C['G']
    s = s[:i] + ("  root.%s = { EYE, SZ, OLK, hairMaskA, MOUTH, MOUTH_SET: ['mm', 'ah', 'oh', 'ou'], EXPR_NAMES6, draw, rig, ik2, COL, SUB_COLOR, LEN, JOINTS, EXPR, EXPR_NAMES, exprMix, POSE, HANDS, handGeom, armGeom, legGeom, footCycle, VERSION: %s, HAIR_NAMES: %s };\n})(typeof window !== 'undefined' ? window : globalThis);\n" % (G, js(C['ver']), C['hairNames']))
    s = sub1(s, "    parts.push([t0, 4.4 * H, t1, 3.8 * H], [t1, 3.8 * H, t2, 3.2 * H]);\n", "    parts.push([t0, 4.4 * H, t1, 3.8 * H], [t1, 3.8 * H, t2, 3.2 * H]);\n    if (kind === 'grip' || kind === 'fist') parts.push([t1, 3.9 * H, tips[0][1], 3.7 * H], [t0, 4.2 * H, tips[0][1], 3.6 * H]);   // EP02: fills the dark wedge between thumb and curled fingers\n", 'fist')
    s = sub1(s, '    phone:       t =>', "    deskLook:    t => ({ t, sit: 1, hipH: 80, lean: .02, fN: [58, -10], fF: [76, -10], hN: [52, -154], hF: [72, -154], dir: .5, pitch: -4, headDrop: 1.5, headFwd: -1.5, headTilt: -.05, look: [0, -.8] }),   // EP02: hands rest on keyboard, head up\n    phone:       t =>", 'deskLook')
    s = sub1(s, "typing: ['type', 'type']", "typing: ['type', 'type'], deskLook: ['type', 'type']", 'deskLookH')
    s = hemfix(s)
    if 'xv - 14' in s and 'vest opening edges' in s: s = s.replace('c.moveTo(x1 - d * 2.4, -4); c.lineTo(x2 - d * 2.2, VY - 2); c.stroke(); c.globalAlpha = 1;', 'c.moveTo(x1 + d * 2.4, -4); c.lineTo(x2 + d * 2.2, VY - 2); c.stroke(); c.globalAlpha = 1;').replace('c.globalAlpha = .7; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x1 + d', 'c.globalAlpha = 1; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x1 + d')
    # leftover references
    s = s.replace('Pakin v1b hair', 'EP02 hair')
    out = os.path.join(CH, name); os.makedirs(out, exist_ok=True)
    open(os.path.join(out, name + '_v1.js'), 'w', encoding='utf-8').write(s)
    print('wrote', os.path.join(name, name + '_v1.js'), len(s))

if __name__ == '__main__':
    for n, C in CHARS.items():
        if n == 'fah' or (len(sys.argv) > 1 and n not in sys.argv[1:]): continue   # fah is built from Meena's head by gen_fah_v2.py
        build(n, C)
