/* NATEE (นที) — NO WAY BUT UP EP.01 character module.
   Standalone (no dependency on the Stranded engine). Interface shape mirrors the engine's
   drawXxx(ctx, x, y, scale, state): NATEE.draw(ctx, x, y, sc, st). x,y = ground point under the feet.
   World units: ~2 units/cm, standing height ~325. y is down. See DESIGN_NOTES.md. */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const COL = {
    skin: '#ebb995', skinSh: '#d39c7a', shirt: '#a9cdeb', shirtSh: '#8db5d8', cream: '#f3e9d3',
    pants: '#2b3142', pantsHi: '#3a4157', shoe: '#3d312d', sole: '#efe5cf', hair: '#16161d', ol: '#1c2232',
    eyeW: '#fbf8f2', iris: '#3a2a22', mouth: '#3a1c22', blush: 'rgba(226,120,110,.30)', sweat: '#cfe7f6'
  };
  const SUB_COLOR = '#9FD3F5';      // provisional subtitle colour (pending user approval)
  const O = 2.6;                    // outline thickness (world units)
  const LEN = { ua: 52, fa: 48, th: 78, sh: 76, torso: 108, head: 32 };
  const JOINTS = ['shoulder', 'elbow', 'wrist', 'hip', 'knee', 'ankle'];

  /* ---------- two-bone IK ---------- */
  function ik2(R, T, a, b, pick) {
    let dx = T[0] - R[0], dy = T[1] - R[1], d = Math.hypot(dx, dy);
    const max = a + b - .05, min = Math.abs(a - b) + .05;
    if (d > max) { const k = max / d; dx *= k; dy *= k; d = max; }
    if (d < min) { if (d < 1e-6) { dx = min; dy = 0; } else { const k = min / d; dx *= k; dy *= k; } d = min; }
    const base = Math.atan2(dy, dx), al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    const c1 = [R[0] + Math.cos(base + al) * a, R[1] + Math.sin(base + al) * a];
    const c2 = [R[0] + Math.cos(base - al) * a, R[1] + Math.sin(base - al) * a];
    return { j: pick(c1, c2), e: [R[0] + dx, R[1] + dy] };
  }

  /* ---------- rig: every joint position the scene code may need ----------
     p: fw(+1/-1 facing), dir(-1..1 head/body turn), t, seed, hipH, lean, headTilt, bob,
        ph/walk/stride (procedural walk) or fN,fF (ankle targets), hN,hF (absolute wrist targets) or hNr,hFr (relative to shoulder).
     All x are "forward positive" and get multiplied by fw. N = near limbs (drawn in front), F = far limbs (behind). */
  function rig(p) {
    const fw = p.fw || 1, dir = p.dir === undefined ? .55 * fw : p.dir, t = p.t || 0, seed = p.seed || 0;
    const br = Math.sin(t * 2.3 + seed) * 1.6;
    let hipH = p.hipH === undefined ? 160 : p.hipH;
    let ph = p.ph || 0, walk = p.walk || 0, S = p.stride === undefined ? 34 : p.stride;
    let bob = p.bob || 0;
    if (walk) bob += 2.6 * Math.cos(4 * Math.PI * ph);
    const hip = [0, -hipH - bob];
    const la = fw * (p.lean || 0);
    const neck = [hip[0] + Math.sin(la) * LEN.torso, hip[1] - Math.cos(la) * LEN.torso - br * .4];
    const ht = fw * (p.headTilt || 0) + Math.sin(t * .9 + seed * 2) * .018;
    const head = [neck[0] + Math.sin(la + ht) * LEN.head, neck[1] - Math.cos(la + ht) * LEN.head];
    const sp = 24 * (1 - .55 * Math.abs(dir)) + 3;
    const nx = Math.cos(la), ny = Math.sin(la);   // shoulder line direction (leans with torso)
    const s = { fw, dir, t, sp, la, ht, hip, neck, head, r: 28 };
    s.shN = [neck[0] - fw * sp * nx - fw * 0, neck[1] + 9 - fw * sp * ny * 0];
    s.shN = [neck[0] - fw * sp * nx, neck[1] + 9 - br * .3 + fw * sp * ny * -1 * 0];
    s.shF = [neck[0] + fw * sp * .62 * nx, neck[1] + 9 - br * .3];
    s.hpN = [hip[0] - fw * sp * .45, hip[1]]; s.hpF = [hip[0] + fw * sp * .4, hip[1]];
    // ankle targets
    let fN = p.fN, fF = p.fF, aN, aF;
    const AY = -10;
    if (walk) {
      const leg = q => { q = ((q % 1) + 1) % 1; if (q < .5) return [lerp(S, -S, q / .5), AY, 0]; const u = (q - .5) / .5; return [lerp(-S, S, .5 - .5 * Math.cos(Math.PI * u)), AY - 22 * Math.sin(Math.PI * u), u]; };
      const a = leg(ph), b = leg(ph + .5);
      fN = fN || [a[0], a[1]]; fF = fF || [b[0], b[1]];
      s.swingN = a[0]; s.swingF = b[0];
    }
    fN = fN || [-9, AY]; fF = fF || [13, AY];
    const kneePick = (c1, c2) => ((fw * c1[0] - c1[1] * .3) >= (fw * c2[0] - c2[1] * .3) ? c1 : c2);
    const kN = ik2(s.hpN, [fw * fN[0], fN[1]], LEN.th, LEN.sh, kneePick), kF = ik2(s.hpF, [fw * fF[0], fF[1]], LEN.th, LEN.sh, kneePick);
    s.knN = kN.j; s.anN = kN.e; s.knF = kF.j; s.anF = kF.e;
    s.faN = p.faN !== undefined ? p.faN : clamp((AY - s.anN[1]) * -.012, -.3, .5) * 0 + Math.max(0, -(s.anN[1] - AY)) * .014;
    s.faF = p.faF !== undefined ? p.faF : Math.max(0, -(s.anF[1] - AY)) * .014;
    // wrist targets
    let hNr = p.hNr, hFr = p.hFr, hN = p.hN, hF = p.hF;
    if (walk && !hN && !hNr) {
      const sw = (s.swingF || 0) / S, sw2 = (s.swingN || 0) / S;   // arm opposes same-side leg
      hNr = [8 + 16 * sw, 96 - Math.max(0, sw) * 14]; hFr = [8 + 16 * sw2, 96 - Math.max(0, sw2) * 14];
    }
    const tgt = (abs, rel, sh, def) => abs ? [fw * abs[0], abs[1]] : (rel ? [sh[0] + fw * rel[0], sh[1] + rel[1]] : [sh[0] + fw * def[0], sh[1] + def[1]]);
    const elbowPick = (c1, c2) => (p.elbowUp ? (c1[1] <= c2[1] ? c1 : c2) : (c1[1] - fw * c1[0] * .2 >= c2[1] - fw * c2[0] * .2 ? c1 : c2));
    const aN2 = ik2(s.shN, tgt(hN, hNr, s.shN, [6, 96]), LEN.ua, LEN.fa, elbowPick), aF2 = ik2(s.shF, tgt(hF, hFr, s.shF, [8, 96]), LEN.ua, LEN.fa, elbowPick);
    s.elN = aN2.j; s.wrN = aN2.e; s.elF = aF2.j; s.wrF = aF2.e;
    s.sit = !!p.sit;
    return s;
  }

  /* ---------- soft-capsule helpers (tapered; unioned fills => no seams) ---------- */
  function capPath(c, a, ra, b, rb) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
    c.beginPath();
    if (d < 1e-3 || d <= Math.abs(ra - rb)) { const big = ra >= rb ? [a, ra] : [b, rb]; c.arc(big[0][0], big[0][1], big[1], 0, TAU); return; }
    const ang = Math.atan2(dy, dx), ph = Math.acos((ra - rb) / d);
    c.arc(a[0], a[1], ra, ang + ph, ang - ph + TAU, false);
    c.arc(b[0], b[1], rb, ang - ph, ang + ph, false);
    c.closePath();
  }
  function fillParts(c, parts, col, g) { c.fillStyle = col; for (const q of parts) { capPath(c, q[0], q[1] + g, q[2], q[3] + g); c.fill(); } }
  const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k];
  const unit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };

  /* ---------- hands (parts are skin capsules; same colour as forearm => wrist is seamless) ---------- */
  function handParts(wr, u, kind, fw) {
    const n = [-u[1] * fw, u[0] * fw];  // thumb side
    const P = (o, r, o2, r2) => [add(add(wr, u, o[0]), n, o[1]), r, add(add(wr, u, o2[0]), n, o2[1]), r2];
    switch (kind) {
      case 'grip': return [P([8, 0], 10.5, [15, 0], 10), P([7, 8.5], 4, [17, 7], 4)];
      case 'fist': return [P([8, 0], 10, [14, 0], 9.5), P([8, 8], 4, [16, 6], 4)];
      case 'flat': return [P([5, 0], 8.6, [20, 0], 7.6), P([20, 0], 7.4, [28, 0], 5.6), P([7, 8], 3.8, [19, 9], 3.4)];
      case 'point': return [P([8, 0], 10, [14, 0], 9), P([14, -3], 3.6, [31, -3], 3.4), P([8, 8], 4, [17, 6], 4)];
      case 'type': return [P([6, 0], 8.4, [18, 0], 7), P([18, 0], 6.6, [26, 1], 4.8), P([6, 8], 3.8, [16, 8], 3.4)];
      case 'pinch': return [P([7, 0], 9.5, [14, 0], 8.5), P([8, 8], 3.8, [20, 5], 3.2), P([16, -4], 3.4, [22, 0], 3.2)];
      case 'open': return [P([6, 0], 8.8, [17, 0], 8), P([16, -6], 3.6, [29, -8], 3.2), P([17, -2], 3.6, [31, -1], 3.2), P([17, 3], 3.6, [29, 5], 3.2), P([7, 8], 3.8, [19, 12], 3.2)];
      default: return [P([5, 0], 8.4, [16, 0], 7.6), P([16, 0], 7, [24, 2], 5.4), P([7, 8], 3.8, [18, 9], 3.4)];   // relax
    }
  }

  /* ---------- arm / leg part lists ---------- */
  function armParts(s, side, kind) {
    const sh = s['sh' + side], el = s['el' + side], wr = s['wr' + side], fw = s.fw;
    const u = unit(el, wr), mid = add(el, u, LEN.fa * .42);
    const skin = [[el, 8.4, wr, 6.2]].concat(handParts(wr, u, kind || 'relax', fw));
    const sleeve = [[sh, 12.5, el, 11], [el, 11, mid, 10.2]];
    const nrm = [-u[1], u[0]];
    const cuff = { a: add(mid, nrm, 10.6), b: add(mid, nrm, -10.6) };
    return { skin, sleeve, cuff, u };
  }
  function legParts(s, side) {
    const hp = s['hp' + side], kn = s['kn' + side], an = s['an' + side], fw = s.fw, fa = s['fa' + side] || 0;
    const trou = [[hp, 16.5, kn, 12.2], [kn, 12.2, an, 9.4]];
    const cf = Math.cos(fa * fw), sf = Math.sin(fa * fw);
    const heel = [an[0] - fw * 6.5 * cf, an[1] + 4 - 6.5 * sf * 0 - fa * 3], toe = [an[0] + fw * 21 * cf, an[1] + 7 + 21 * sf * 1.0 * 1];
    const shoe = [[heel, 9, toe, 7.4]];
    const sole = [[[heel[0], heel[1] + 6.2], 3, [toe[0], toe[1] + 5], 2.6]];
    return { trou, shoe, sole };
  }

  /* ---------- expressions ---------- */
  // bl/br: [yOffset, innerDrop (+ = angry, - = worried), arch]; lid:[top,bottom] cover fraction; look:[x,y]; mouth {w,c,o,sk,y}
  const EXPR = {
    neutral:  { bl: [-11, 0, .3], br: [-11, 0, .3], lid: [.08, 0], look: [0, 0], pupil: 1, m: { w: 7, c: 0, sk: 0 } },
    happy:    { bl: [-13.5, -1, .9], br: [-13.5, -1, .9], lid: [0, .2], look: [0, 0], pupil: 1.05, m: { w: 10.5, c: .95, sk: 0 }, blush: 1 },
    doubt:    { bl: [-9, 3.5, .1], br: [-14.5, -1.5, 1], lid: [.2, 0], look: [.5, -.35], pupil: 1, m: { w: 5.5, c: -.15, sk: 2.2 } },
    shock:    { bl: [-16.5, -2.5, 1.2], br: [-16.5, -2.5, 1.2], lid: [0, 0], look: [0, 0], pupil: .62, wide: 1.12, m: { w: 4.6, o: 5.4 }, pale: 1 },
    painHold: { bl: [-10, -3.6, .2], br: [-10, -3.6, .2], lid: [.42, .12], look: [0, .5], pupil: 1, m: { w: 8, c: -.28, sk: -1.6 }, sweat: 1, tense: 1 },
    sadStill: { bl: [-11, -3, .3], br: [-11, -3, .3], lid: [.36, 0], look: [-.15, .85], pupil: 1, m: { w: 7, c: -.34, sk: 0 }, pitch: 2.5, bags: .5 },
    exhausted:{ bl: [-7, -1, -.1], br: [-7, -1, -.1], lid: [.62, .05], look: [0, .9], pupil: 1, m: { w: 6, c: -.12, sk: 0.4 }, pitch: 3.5, bags: 1 },
    tiredPolite:{ bl: [-12, -1.6, .5], br: [-12, -1.6, .5], lid: [.38, 0], look: [.1, .25], pupil: 1, m: { w: 7.5, c: .2, sk: 0 }, bags: .8 },
    hesitate: { bl: [-14, -3, .6], br: [-11, -.5, .3], lid: [.1, 0], look: [-.9, .15], pupil: 1, m: { w: 5.5, c: -.05, sk: 1.8, pucker: 1 } },
    resolute: { bl: [-9, 2.2, -.1], br: [-9, 2.2, -.1], lid: [.12, .04], look: [.15, -.1], pupil: .95, m: { w: 8.2, c: -.05, sk: 0 }, tense: .6 }
  };
  const EXPR_NAMES = ['happy', 'doubt', 'shock', 'painHold', 'sadStill', 'exhausted', 'tiredPolite', 'hesitate', 'resolute'];
  function exprMix(a, b, k) {  // blend two presets (numbers only; flags from b when k>.5)
    const m = (x, y) => (typeof x === 'number' && typeof y === 'number') ? lerp(x, y, k) : (k > .5 ? y : x);
    const arr = (x, y) => x.map((v, i) => lerp(v, y[i], k));
    const o = {};
    o.bl = arr(a.bl, b.bl); o.br = arr(a.br, b.br); o.lid = arr(a.lid, b.lid); o.look = arr(a.look, b.look); o.pupil = lerp(a.pupil || 1, b.pupil || 1, k);
    o.wide = lerp(a.wide || 1, b.wide || 1, k); o.pitch = lerp(a.pitch || 0, b.pitch || 0, k); o.bags = lerp(a.bags || 0, b.bags || 0, k);
    o.blush = lerp(a.blush || 0, b.blush || 0, k); o.pale = lerp(a.pale || 0, b.pale || 0, k); o.sweat = k > .5 ? b.sweat : a.sweat; o.tense = lerp(a.tense || 0, b.tense || 0, k);
    const ma = a.m, mb = b.m; o.m = { w: lerp(ma.w, mb.w, k), c: lerp(ma.c || 0, mb.c || 0, k), sk: lerp(ma.sk || 0, mb.sk || 0, k), o: lerp(ma.o || 0, mb.o || 0, k), pucker: k > .5 ? mb.pucker : ma.pucker };
    return o;
  }
  const getE = st => { const e = st.E; if (!e) return EXPR.neutral; return typeof e === 'string' ? (EXPR[e] || EXPR.neutral) : e; };

  /* ---------- face (drawn in head-local frame, rotated by head tilt) ---------- */
  function eye(c, x, y, ws, E, sgn, right) {
    const lid = E.lid, rx = 7.5 * ws * (E.wide || 1), ry = 8.6 * (E.wide || 1);
    c.save();
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.clip();
    c.fillStyle = COL.eyeW; c.fillRect(x - 12, y - 12, 24, 24);
    const ix = x + E.look[0] * 2.8 * ws, iy = y + E.look[1] * 3;
    c.fillStyle = COL.iris; c.beginPath(); c.ellipse(ix, iy, 4.9 * ws * (E.wide ? 1.0 : 1), 5.1, 0, 0, TAU); c.fill();
    c.fillStyle = '#0c0a0d'; c.beginPath(); c.ellipse(ix, iy, 2.9 * ws * E.pupil, 3 * E.pupil, 0, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(ix - 1.6 * ws, iy - 1.9, 1.35, 0, TAU); c.fill();
    // lids (skin coloured covers)
    c.fillStyle = COL.skin;
    if (lid[0] > 0) { const ly = y - ry + 2 * ry * lid[0]; c.fillRect(x - 12, y - 14, 24, ly - (y - 14)); }
    if (lid[1] > 0) { const ly = y + ry - 2 * ry * lid[1]; c.beginPath(); c.moveTo(x - 12, y + 14); c.lineTo(x - 12, ly + 1); c.quadraticCurveTo(x, ly - 3.5 * lid[1] * 4, x + 12, ly + 1); c.lineTo(x + 12, y + 14); c.closePath(); c.fill(); }
    c.restore();
    c.strokeStyle = COL.ol; c.lineCap = 'round';
    c.lineWidth = 1.7; c.beginPath();    // lid line: upper edge of the visible eye
    if (lid[0] > 0) { const ly = y - ry + 2 * ry * lid[0]; c.moveTo(x - rx * .95, ly + .6); c.quadraticCurveTo(x, ly - 1.4, x + rx * .95, ly + .6); c.lineWidth = 2.1; }
    else { c.ellipse(x, y, rx, ry, 0, Math.PI * 1.12, Math.PI * 1.88); }
    c.stroke();
    if (lid[1] > 0.02) { const ly = y + ry - 2 * ry * lid[1]; c.lineWidth = 1.3; c.globalAlpha = .6; c.beginPath(); c.moveTo(x - rx * .85, ly + 1); c.quadraticCurveTo(x, ly - 3.5 * lid[1] * 4, x + rx * .85, ly + 1); c.stroke(); c.globalAlpha = 1; }
  }
  function brow(c, x, y, inner, arch, outerSign, w, E) {
    // outerSign: direction (-1/+1 in local x) pointing to the outer end of this brow
    const xi = x - outerSign * w * .5, xo = x + outerSign * w * .5, yi = y + inner, yo = y;
    c.strokeStyle = COL.hair; c.lineWidth = 2.8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(xi, yi); c.quadraticCurveTo(x, (yi + yo) / 2 - arch * 3.2 - 1, xo, yo + 1); c.stroke();
  }
  function face(c, s, E) {
    const dir = s.dir, sg = dir >= 0 ? 1 : -1, fx = dir * 7.5, ey = 1 + (E.pitch || 0) * .6;
    c.save(); c.translate(0, (E.pitch || 0));
    const xb = fx - sg * 11, xf = fx + sg * 10.2, wf = 1 - .28 * Math.abs(dir);
    // cheeks / blush / bags
    if (E.blush) { c.fillStyle = COL.blush; c.beginPath(); c.ellipse(xb - sg * 1, 11, 5.2, 3.4, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(xf + sg * 1, 11, 5.2 * wf, 3.4, 0, 0, TAU); c.fill(); }
    if (E.pale) { c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(fx, 4, 21, 22, 0, 0, TAU); c.fill(); }
    if (E.bags) { c.strokeStyle = COL.skinSh; c.lineWidth = 1.8; c.globalAlpha = .75 * Math.min(1, E.bags); for (const [bx, bw] of [[xb, 1], [xf, wf]]) { c.beginPath(); c.moveTo(bx - 6 * bw, ey + 10.5); c.quadraticCurveTo(bx, ey + 13.2, bx + 6 * bw, ey + 10.5); c.stroke(); } c.globalAlpha = 1; }
    eye(c, xb, ey, 1, E, sg), eye(c, xf, ey, wf, E, sg);
    // brows (back brow outer end points away from facing direction)
    brow(c, xb, ey - 3.5 + E.bl[0], E.bl[1], E.bl[2], -sg, 14, E);
    brow(c, xf, ey - 3.5 + E.br[0], E.br[1], E.br[2], sg, 14 * wf, E);
    // nose (small tick, not a mouth)
    c.strokeStyle = '#c4896a'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(fx + sg * 1.5, ey + 7); c.quadraticCurveTo(fx + sg * 4, ey + 11, fx + sg * 1.2, ey + 11.8); c.stroke();
    // mouth
    const m = E.m, my = 18.5, mx = fx + sg * 1.5;
    if (m.o > 2.5) {        // shock: small open mouth, no teeth/tongue
      c.fillStyle = COL.mouth; c.strokeStyle = COL.ol; c.lineWidth = 1.6; c.beginPath(); c.ellipse(mx, my + 1, m.w, m.o, 0, 0, TAU); c.fill(); c.stroke();
    } else {
      c.strokeStyle = COL.ol; c.lineWidth = 2.2 + (E.tense || 0) * .3; c.lineCap = 'round';
      c.beginPath();
      if (m.pucker) { c.moveTo(mx - m.w, my + 1); c.bezierCurveTo(mx - m.w * .3, my - 1.8, mx + m.w * .1, my + 2.6, mx + m.w, my - 1); }
      else { c.moveTo(mx - m.w, my + m.sk * .5); c.quadraticCurveTo(mx, my + m.c * 9, mx + m.w, my - m.sk * .5); }
      c.stroke();
      if (m.o > 0) { c.lineWidth = 1.6; c.beginPath(); c.moveTo(mx - m.w * .5, my + 2 + m.c * 3); c.quadraticCurveTo(mx, my + 3 + m.o + m.c * 3, mx + m.w * .5, my + 2 + m.c * 3); c.stroke(); }
      if (E.tense) { c.strokeStyle = COL.skinSh; c.lineWidth = 1.5; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(mx + k * (m.w + 2.5), my - 3.5); c.quadraticCurveTo(mx + k * (m.w + 4), my, mx + k * (m.w + 2.5), my + 3.5); c.stroke(); } }
    }
    if (E.sweat) { const sx = fx - sg * 21, sy = -9; c.fillStyle = COL.sweat; c.strokeStyle = COL.ol; c.lineWidth = 1.2; c.beginPath(); c.moveTo(sx, sy - 6); c.quadraticCurveTo(sx + 5, sy + 1, sx, sy + 5); c.quadraticCurveTo(sx - 5, sy + 1, sx, sy - 6); c.fill(); c.stroke(); }
    c.restore();
  }
  function hairPath(c, s) {   // short, flat, un-styled black hair (head-local)
    const sg = s.dir >= 0 ? 1 : -1, d = s.dir * 4;
    c.beginPath(); c.moveTo(-27.5, 2);
    c.bezierCurveTo(-33, -38, 33, -41, 27.5, 2);
    c.bezierCurveTo(26.5, -11, 20, -19, 9 + d, -21);
    c.bezierCurveTo(-1 + d, -17.5, -14 + d, -19.5, -20, -10);
    c.bezierCurveTo(-23, -5, -26, -2, -27.5, 2);
    c.closePath();
  }

  /* ---------- body ---------- */
  function torsoPoly(s) {
    const fw = s.fw, sp = s.sp, wN = [s.hip[0] - fw * sp * .78, s.hip[1] - 4], wF = [s.hip[0] + fw * sp * .7, s.hip[1] - 4];
    return [s.shN, [s.neck[0], s.neck[1] + 4], s.shF, wF, wN];
  }
  function polyPath(c, pts) { c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); }
  function drawArm(c, s, side, kind, patch) {
    const A = armParts(s, side, kind), col = side === 'F' ? COL.shirtSh : COL.shirt;
    fillParts(c, A.skin.concat(A.sleeve), COL.ol, O);
    fillParts(c, A.skin, COL.skin, 0);
    fillParts(c, A.sleeve, col, 0);
    c.save(); c.lineCap = 'butt'; c.strokeStyle = COL.cream; c.lineWidth = 5.5; c.beginPath(); c.moveTo(A.cuff.a[0], A.cuff.a[1]); c.lineTo(A.cuff.b[0], A.cuff.b[1]); c.stroke(); c.restore();
    // sleeve inner shade line (cloth fold, not a joint line)
    if (patch) { c.save(); polyPath(c, torsoPoly(s)); c.lineWidth = 18; c.lineJoin = 'round'; c.clip(); c.fillStyle = col; c.beginPath(); c.arc(s['sh' + side][0], s['sh' + side][1], 12.2, 0, TAU); c.fill(); c.restore(); }
  }
  function drawLeg(c, s, side) {
    const L2 = legParts(s, side), col = side === 'F' ? '#232838' : COL.pants;
    fillParts(c, L2.trou.concat(L2.shoe, L2.sole), COL.ol, O);
    fillParts(c, L2.shoe, COL.shoe, 0); fillParts(c, L2.sole, COL.sole, 0);
    fillParts(c, L2.trou, col, 0);
    // hip patch: erases the thigh-start outline arc inside the pelvis (seamless hip)
    c.save(); capPath(c, s.hpN, 17, s.hpF, 17); c.clip(); c.fillStyle = side === 'F' ? '#232838' : COL.pants; c.beginPath(); c.arc(s['hp' + side][0], s['hp' + side][1], 16.8, 0, TAU); c.fill(); c.restore();
  }
  function drawCore(c, s, E) {
    const pel = [[s.hpN, 17, s.hpF, 17]];
    const neckP = [[[s.neck[0], s.neck[1] + 6], 11, [s.head[0], s.head[1] + 8], 10]];
    const T = torsoPoly(s);
    // outline pass (whole silhouette, no inner lines)
    fillParts(c, pel, COL.ol, O);
    c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = COL.ol; polyPath(c, T); c.lineWidth = 18 + 2 * O; c.stroke(); c.fill();
    fillParts(c, neckP, COL.ol, O);
    c.save(); c.translate(s.head[0], s.head[1]); c.rotate(s.ht);
    const sg = s.dir >= 0 ? 1 : -1;
    c.fillStyle = COL.ol; c.beginPath(); c.ellipse(0, 0, 26 + O, 29 + O, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(-sg * 25, 4, 6 + O, 8 + O, 0, 0, TAU); c.fill();                  // back ear
    c.save(); c.lineWidth = 2 * O; c.strokeStyle = COL.ol; hairPath(c, s); c.stroke(); c.restore();
    c.restore();
    // fills
    fillParts(c, pel, COL.pants, 0);
    c.fillStyle = c.strokeStyle = COL.shirt; polyPath(c, T); c.lineWidth = 18; c.stroke(); c.fill();
    // soft shade on the far side of the shirt + cream placket/collar
    c.save(); polyPath(c, T); c.lineWidth = 18; c.clip();
    c.fillStyle = COL.shirtSh; c.globalAlpha = .55; c.beginPath(); c.moveTo(s.shF[0] - s.fw * 6, s.shF[1] - 12); c.lineTo(s.shF[0] + s.fw * 30, s.shF[1] - 12); c.lineTo(s.hip[0] + s.fw * 40, s.hip[1]); c.lineTo(s.hip[0] + s.fw * (s.sp * .2), s.hip[1]); c.closePath(); c.fill(); c.globalAlpha = 1;
    c.restore();
    fillParts(c, neckP, COL.skin, 0);
    // collar (cream) + button placket
    c.fillStyle = COL.cream; c.strokeStyle = COL.ol; c.lineWidth = 1.4; c.lineJoin = 'round';
    const nk = [s.neck[0] + s.dir * 4, s.neck[1] + 6];
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(nk[0] + k * 2, nk[1] - 3); c.lineTo(nk[0] + k * 15, nk[1] + 3); c.lineTo(nk[0] + k * 7, nk[1] + 12); c.closePath(); c.fill(); }
    c.strokeStyle = COL.shirtSh; c.lineWidth = 2; c.beginPath(); c.moveTo(nk[0] + s.dir * 1, nk[1] + 11); c.lineTo(s.hip[0] + s.dir * 6 + (nk[0] - s.hip[0]) * .1, s.hip[1] - 8); c.stroke();
    // head
    c.save(); c.translate(s.head[0], s.head[1]); c.rotate(s.ht);
    c.fillStyle = COL.skin;
    c.beginPath(); c.ellipse(-sg * 25, 4, 6, 8, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(0, 0, 26, 29, 0, 0, TAU); c.fill();
    c.fillStyle = COL.skinSh; c.globalAlpha = .5; c.beginPath(); c.ellipse(-sg * 25, 4, 3, 4.6, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
    c.fillStyle = COL.hair; hairPath(c, s); c.fill();
    face(c, s, E);
    c.restore();
  }

  /* ---------- public draw ---------- */
  function draw(c, x, y, sc, st) {
    st = st || {}; const s = rig(st), E = getE(st);
    c.save(); c.translate(x, y); c.scale(sc || 1, sc || 1); c.lineCap = 'round'; c.lineJoin = 'round';
    const pr = st.props || {};
    const run = (list) => { if (list) for (const f of (Array.isArray(list) ? list : [list])) f(c, s); };
    drawLeg(c, s, 'F'); run(pr.F); drawArm(c, s, 'F', st.handF, false);
    drawCore(c, s, E);
    run(pr.mid);
    drawLeg(c, s, 'N'); run(pr.N); drawArm(c, s, 'N', st.handN, true);
    run(pr.top);
    c.restore();
    s.world = (p) => [x + p[0] * (sc || 1), y + p[1] * (sc || 1)];
    return s;
  }

  /* ---------- pose library (rig parameter sets; extend per scene) ---------- */
  const POSE = {
    stand:     (t) => ({ t, dir: .55 }),
    walkPass:  (t) => ({ t, walk: 1, ph: .25, lean: .03, dir: .6 }),
    walkContact: (t) => ({ t, walk: 1, ph: 0, lean: .03, dir: .6 }),
    walkBox:   (t) => ({ t, walk: 1, ph: .25, lean: -.03, dir: .5, hN: [20, -198], hF: [60, -198], stride: 28 }),
    sitChair:  (t) => ({ t, sit: 1, hipH: 80, lean: .03, fN: [58, -10], fF: [76, -10], hNr: [34, 90], hFr: [26, 96], dir: .5, bob: 0 }),
    sitFloor:  (t) => ({ t, sit: 1, hipH: 12, lean: -.08, fN: [56, -10], fF: [122, -10], hN: [44, -98], hF: [74, -28], dir: .5 }),
    armRaise:  (t) => ({ t, hNr: [62, 12], dir: .55 }),
    coffee:    (t) => ({ t, hNr: [40, 58], dir: .55 }),
    typing:    (t) => ({ t, sit: 1, hipH: 80, lean: .09, fN: [58, -10], fF: [76, -10], hN: [60, -146], hF: [80, -146], dir: .45 }),
    mouse:     (t) => ({ t, sit: 1, hipH: 80, lean: .09, fN: [58, -10], fF: [76, -10], hN: [92, -146], hF: [38, -100], dir: .45 }),
    doc:       (t) => ({ t, hN: [28, -196], hF: [58, -208], dir: .5 }),
    phone:     (t) => ({ t, hNr: [48, 8], hFr: [8, 96], dir: .55, elbowUp: false }),
    wallet:    (t) => ({ t, hN: [32, -168], hF: [60, -168], dir: .5 })
  };
  const HANDS = { stand: ['relax', 'relax'], walkPass: ['relax', 'relax'], walkContact: ['relax', 'relax'], walkBox: ['flat', 'flat'], sitChair: ['relax', 'relax'], sitFloor: ['relax', 'relax'], armRaise: ['open', 'relax'], coffee: ['grip', 'relax'], typing: ['type', 'type'], mouse: ['point', 'relax'], doc: ['pinch', 'pinch'], phone: ['grip', 'relax'], wallet: ['flat', 'flat'] };

  root.NATEE = { draw, rig, ik2, COL, SUB_COLOR, LEN, JOINTS, EXPR, EXPR_NAMES, exprMix, POSE, HANDS, handParts, armParts, legParts };
})(typeof window !== 'undefined' ? window : globalThis);
