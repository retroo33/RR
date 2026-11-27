#!/usr/bin/env python3
"""Generates characters/fah/fah_v2.js from a COPY of meena/meena_v2.js (Meena's files are only read, never written).
Fah v2 = Meena's head/face frame + rig + body proportions; differences: ponytail, narrower eyes, thicker brows, stoic expressions,
navy turtleneck + beige trousers, no apron, no ee mouth. usage: python3 gen_fah_v2.py"""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__)); CH = os.path.dirname(HERE)
s = open(os.path.join(CH, 'meena', 'meena_v2.js'), encoding='utf-8').read()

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

TURTLE = r'''    // --- Fah: navy knit turtleneck (fold collar over the neck), plain hem. No logos ---
    c.save(); torsoPath(c, s); c.clip();
    torsoFrame(c, s, () => { const xv = -s.dir * 3, kx = xv + 1;
      softEllipse(c, kx - sg * 12, 50, 7, 24, 0, COL.shirtSh, .24); softEllipse(c, kx + sg * 8, 20, 6, 9, 0, COL.shirtHi, .14);
      c.strokeStyle = COL.shirtLn; c.globalAlpha = .22; c.lineWidth = .9; for (let y = 22; y < 96; y += 6.5) { c.beginPath(); c.moveTo(kx - 24, y); c.quadraticCurveTo(kx, y + 2.4, kx + 24, y); c.stroke(); } c.globalAlpha = 1; });
    c.restore();
    torsoFrame(c, s, () => { const xv = -s.dir * 3;
      c.beginPath(); c.roundRect(xv - 10.8, -14.5, 21.6, 19, 7); c.fillStyle = COL.ol; c.fill();
      c.beginPath(); c.roundRect(xv - 9.6, -13.4, 19.2, 16.8, 6); c.fillStyle = COL.shirtSh; c.fill();
      c.save(); c.beginPath(); c.roundRect(xv - 9.6, -13.4, 19.2, 16.8, 6); c.clip(); c.translate(LT[0], LT[1]); c.fillStyle = COL.shirt; c.fillRect(xv - 14, -16, 28, 22); c.restore();
      c.strokeStyle = COL.shirtLn; c.globalAlpha = .55; c.lineWidth = 1; c.lineCap = 'round'; c.beginPath(); c.moveTo(xv - 8.4, -5.4); c.quadraticCurveTo(xv, -3.4, xv + 8.4, -5.4); c.stroke(); c.globalAlpha = .26; for (let x = -6; x <= 6; x += 4) { c.beginPath(); c.moveTo(xv + x, -12.4); c.lineTo(xv + x, -6.4); c.stroke(); } c.globalAlpha = 1;
      softEllipse(c, xv + 6.5, -3, 3.4, 6, 0, COL.shirtSh, .4); });
'''
BROW = '''  function brow(c, x, y, inner, arch, os, w) {   // Fah: thick, nearly straight, hard cut head
    const xi = x - os * w * .5, xo = x + os * w * .5, yi = y + inner, yo = y + 1.2, my = (yi + yo) / 2 - arch * 2 - .6, T = 2.5;
    c.fillStyle = '#17131a'; c.beginPath(); c.moveTo(xi, yi - T); c.quadraticCurveTo(x, my - T * .9, xo, yo - .4); c.quadraticCurveTo(x, my + T * .9, xi, yi + T); c.closePath(); c.fill();
  }
'''
EXPR = '''  Object.assign(EXPR, {   // Fah: stoic, held-in. Meena's smiles stay in the table but are not part of Fah's set.
    neutral:     { bl: [-10.4, .5, .1], br: [-10.4, .5, .1], lid: [.14, .04], look: [0, 0], pupil: 1, m: { w: 5, c: .02 }, tense: 0 },
    watchful:    { bl: [-11.8, -1.2, .16], br: [-11.8, -1.2, .16], lid: [.06, .02], look: [.9, -.05], pupil: .86, m: { w: 4.2, c: -.1 }, tense: 1 },
    worried:     { bl: [-11.6, -1.6, .3], br: [-11.6, -1.6, .3], lid: [.2, .08], look: [-.3, .4], pupil: 1, m: { w: 4.8, c: -.16 }, tense: 1 },
    resolveQuiet:{ bl: [-9.4, 3, 0], br: [-9.4, 3, 0], lid: [.22, .06], look: [.1, 0], pupil: .92, m: { w: 5.6, c: -.04 }, tense: 1 }
  });
  const EXPR_NAMES = ['neutral', 'watchful', 'worried', 'resolveQuiet'];'''
POSES = '''  Object.assign(POSE, {   // generic poses on the Meena rig (same joint model as Pakin/Natee): sit, glass, turn, look up
    stand:     t => Object.assign({ t, dir: .55 }, ST),
    sitChair:  t => ({ t, sit: 1, hipH: 80, lean: .03, fN: [58, -10], fF: [76, -10], hNr: [34, 90], hFr: [14, 92], dir: .5 }),
    sipCup:    t => ({ t, dir: .55, hNr: [62, 12], hFr: [3, 96], fN: [-7, -10], fF: [8, -10] }),
    holdGlass: t => ({ t, dir: .55, hNr: [38, 60], hFr: [3, 96], fN: [-7, -10], fF: [8, -10] }),
    sideTurn:  t => ({ t, dir: .95, fw: 1, hNr: [-3, 96], hFr: [3, 96], fN: [-7, -10], fF: [8, -10] }),
    typing:    t => ({ t, sit: 1, hipH: 80, lean: .09, fN: [58, -10], fF: [76, -10], hN: [52, -154], hF: [72, -154], dir: .45 }),
    mouse:     t => ({ t, sit: 1, hipH: 80, lean: .09, fN: [58, -10], fF: [76, -10], hN: [96, -154], hF: [44, -112], dir: .45 }),
    deskLook:    t => ({ t, sit: 1, hipH: 80, lean: .02, fN: [58, -10], fF: [76, -10], hN: [52, -154], hF: [72, -154], dir: .5, pitch: -4, headDrop: 1.5, headFwd: -1.5, headTilt: -.05, look: [0, -.8] }),   // EP02: hands rest on keyboard, head up
    lookUp:    t => Object.assign({ t, dir: .55, pitch: -3, headTilt: -.05, look: [0, -.8] }, ST)
  });
  const TABLE_WALLET'''

i = s.index('(function (root)')
s = ('/* FAH (ฟ้า, working name) v2 — EP.02 character module (NO WAY BUT UP). Role: sees and keeps quiet, speaks only S04 shot 4.\n'
     '   Built from a COPY of meena_v2.js (same head/face frame, rig, joints, body proportions); meena_v2.js is untouched. Differences: high-back ponytail (no loose hair, no face lock),\n'
     '   narrower eyes, thicker brows, stoic expressions, navy turtleneck + beige trousers, no apron. Speech mouths: mm ah oh ou (no ee). Global: FAH2. Generated by gen_fah_v2.py. */\n') + s[i:]
s = sub1(s, "  const SUB_COLOR = '#E8B53A';", "  Object.assign(COL, { shirt: '#2e3b63', shirtSh: '#1f2848', shirtHi: '#4a5a8c', shirtLn: '#121830', shirtF: '#283457', shirtFSh: '#1b2342', pants: '#b7a68a', pantsF: '#a3937a', pantsSh: '#857660', pantsHi: '#d3c4aa', shoe: '#6e3a4a', shoeF: '#5d303d', shoeSh: '#4c2531', shoeHi: '#8d5667', shoeLn: '#33141d', sole: '#ece5d6', soleLn: '#b5ad9c', sock: '#cfc7ba', irisB: '#5a4038', mouth: '#7a3d3b', hair: '#241c24', hairLn: '#120c14', tag: '#B79AE0' });\n  const SUB_COLOR = '#B79AE0';   // lavender (user-set); Meena is #E8B53A\n  //", 'sub')
s = sub1(s, "if (k('apron')) drawApron(c, s); ", "", 'noapron')
i = s.index('    // --- neckline: plain shallow scoop'); j = s.index('    // --- head ---', i); s = s[:i] + TURTLE + s[j:]
s = sub1(s, "    if (!dbg.noHair) { c.save(); hstretch(c); hairFrontLock(c, s); c.restore(); }\n", "", 'nofrontlock')
s = sub1(s, "const HC = { base: '#17161e', mid: '#35343f', groove: '#08080c', hi: [150, 160, 192] };", "const HC = { base: '#241c24', mid: '#4b3c52', groove: '#0a060b', hi: [196, 168, 212] };", 'HC')
s = re.sub(r"  const BACK = \[\[[^\n]*\n", "  const BACK = [[-14, -37], [-26, -33], [-30, -24], [-37, -21], [-45, -7], [-48, 14], [-46, 34], [-41, 43], [-37, 36], [-37, 16], [-34, 2], [-29, -6], [-22, -16]];   // ponytail hanging from the back of the crown\n", s, count=1)
s = re.sub(r"  const MID_BACK = [^\n]*\n", "  const MID_BACK = [[[-30, -24], [-42, 0], [-44, 30], 4], [[-27, -14], [-34, 12], [-35, 40], 3.2]];\n", s, count=1)
s = re.sub(r"  const HI_BACK = [^\n]*\n", "  const HI_BACK = [[[-34, -18], [-44, 6], [-44, 32], 1.8]];\n", s, count=1)
s = sub1(s, "[22 + d * .2, -13], [14 + d, -19.6], [4 + d, -22.6], [-6 + d * .6, -23], [-14, -20.2], [-19.5, -13.6], [-22, -5]]", "[22 + d * .2, -14.5], [14 + d, -22], [4 + d, -25], [-6 + d * .6, -25.4], [-14, -22.4], [-19.5, -15], [-22, -6]]", 'hairline')
s = sub1(s, "    c.restore(); c.restore();\n  }\n  function capShadow", "    c.save(); c.translate(-31, -19); c.rotate(.5); c.fillStyle = COL.tag; c.beginPath(); c.ellipse(0, 0, 2.6, 5.4, 0, 0, TAU); c.fill(); c.strokeStyle = COL.hairLn; c.lineWidth = .9; c.stroke(); c.restore();   // lavender hair tie\n    c.restore(); c.restore();\n  }\n  function capShadow", 'tie')
s = sub1(s, "    parts.push([t0, 4.4 * H, t1, 3.8 * H], [t1, 3.8 * H, t2, 3.2 * H]);\n", "    parts.push([t0, 4.4 * H, t1, 3.8 * H], [t1, 3.8 * H, t2, 3.2 * H]);\n    if (kind === 'grip' || kind === 'fist') parts.push([t1, 3.9 * H, tips[0][1], 3.7 * H], [t0, 4.2 * H, tips[0][1], 3.6 * H]);   // EP02: fills the dark wedge between thumb and curled fingers\n", 'fist')
s = hemfix(s)
s = sub1(s, 'rx = 6.8 * ws * (E.wide || 1), ry = 7.9 * (E.wide || 1)', 'rx = 7.3 * ws * (E.wide || 1), ry = 5.9 * (E.wide || 1)', 'eyes')
s = sub1(s, "    c.save(); c.translate(x, y);\n    c.save(); c.beginPath(); c.ellipse(0, 0, rx, ry", "    c.save(); c.translate(x, y); c.rotate(-os * .12);\n    c.save(); c.beginPath(); c.ellipse(0, 0, rx, ry", 'tilt')
i = s.index('  function brow(c, x, y'); j = s.index('  function face(c, s, E)', i); s = s[:i] + BROW + s[j:]
s = sub1(s, '-sg, 12.6); brow(c, xf, ey - 3.5 + E.br[0], E.br[1], E.br[2], sg, 12.6 * wf);', '-sg, 13.6); brow(c, xf, ey - 3.5 + E.br[0], E.br[1], E.br[2], sg, 13.6 * wf);', 'browW')
s = sub1(s, ' ee: { w: 7.6, c: .05, o: 2.6, teeth: 1 },', '', 'ee')
s = sub1(s, "  const EXPR_NAMES = ['neutral', 'softSmile', 'gentleConcern', 'smallSmile', 'partingSmile'];", EXPR, 'exprnames')
s = sub1(s, "  const TABLE_WALLET", POSES, 'pose')
s = sub1(s, "  const HANDS = {", "  const HANDS = { stand: ['relax', 'relax'], sitChair: ['relax', 'relax'], sipCup: ['grip', 'relax'], holdGlass: ['grip', 'relax'], sideTurn: ['relax', 'relax'], lookUp: ['relax', 'relax'], typing: ['type', 'type'], mouse: ['mouse', 'type'], deskLook: ['type', 'type'],", 'hands')
i = s.index('  root.MEENA2 =')
s = s[:i] + "  root.FAH2 = { SZ, SHK, OLK, FW, hairMask, MOUTH, MOUTH_SET: ['mm', 'ah', 'oh', 'ou'], draw, rig, ik2, COL, HC, SUB_COLOR, LEN, JOINTS, EXPR, EXPR_NAMES, exprMix, POSE, HANDS, handGeom, armGeom, legGeom, footCycle, VERSION: 'fah-v2' };\n})(typeof window !== 'undefined' ? window : globalThis);\n"
out = os.path.join(CH, 'fah'); os.makedirs(out, exist_ok=True)
open(os.path.join(out, 'fah_v2.js'), 'w', encoding='utf-8').write(s); print('wrote fah/fah_v2.js', len(s))
