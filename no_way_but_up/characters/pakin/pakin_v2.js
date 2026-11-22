/* PAKIN (ภาคิน) v2 — FULL SET on the LOCKED design v1c (design unchanged: hair v1b, eyes/brows/jaw v1c, outfit, body, joints, outline).
   v2 adds expressions only: smirk, coldStare, a warmer friendlySmile, and an asymmetric mouth option (m.sk, used by smirk only).
   v1 / v1b / v1c files are untouched. Global: PAKIN2. Interface: PAKIN2.draw(ctx, x, y, sc, state), PAKIN2.rig(state). */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const ss = u => u * u * (3 - 2 * u);
  const COL = {
    skin: '#e3b08a', skinSh: '#c78f6a', skinDk: '#9a5f43', skinHi: '#f1c9a6',
    // "shirt*" keys = the JACKET (brick orange) so the shared arm/torso code paints the outer layer; tee* = inner light-grey tee
    shirt: '#b85c3c', shirtSh: '#94442a', shirtHi: '#d27a59', shirtLn: '#6c2e1b', shirtF: '#a5502f', shirtFSh: '#7f3922', shirtFHi: '#c06a4a',
    tee: '#d5d7da', teeSh: '#b0b4ba', teeLn: '#868b94', cream: '#ece8de', creamSh: '#cfc9bc',
    pants: '#3b3d43', pantsF: '#323439', pantsSh: '#26282d', pantsHi: '#575a62', belt: '#2f2420', buckle: '#d3ccbc',
    shoe: '#34333a', shoeSh: '#222127', shoeHi: '#4d4c54', sole: '#e6e2da', soleLn: '#b0aaa0', sock: '#4a4c53',
    hair: '#4b2a1a', hairLn: '#2c170d', hairHi: 'rgba(196,132,86,.55)', ol: '#1c2232', ln: '#47322b', brow: '#3a2015',
    eyeW: '#fbf8f2', irisA: '#2a1d17', irisB: '#7a5640', mouth: '#5b2f2b', blush: 'rgba(226,120,110,.30)', sweat: '#cfe7f6'
  };
  const SUB_COLOR = '#C8643C';      // brick orange (requested; final on approval)
  const SZ = 1.09;                  // Pakin body size vs Natee (uniform); line weights are divided by SZ so outlines stay the same pixel weight as Natee
  const O = 2.6 / SZ;
  const OLK = { f: .65, h: .65, e: .65 };   // head outline factors (1 = v5f weights; options can be rendered by changing them)
  const FO_W = () => 3 * O * OLK.f, HO_W = () => 2 * O * OLK.h, EO = () => O * OLK.e;   // v6b: head outline weights -35% vs v5f (face contour visible 3.9 -> 2.54, hair/ear 2.6 -> 1.69)                    // OUTER silhouette line weight; inner lines are 1.0-1.9
  const LT = [-3.2, -3.6];          // key-light offset (light from upper-left): shade = lower-right crescent
  const LEN = { ua: 52, fa: 48, th: 78, sh: 76, torso: 108, head: 40 };
  const JOINTS = ['shoulder', 'elbow', 'wrist', 'hip', 'knee', 'ankle'];
  const unit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };
  const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k];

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

  /* ---------- gait: shoe-aware foot cycle (heel strike -> flat -> heel rise/toe flex -> swing) ----------
     Returns ankle [x(fwd+), y(up-)] and shoe pitch th (+ = toe down). Stance pivots on heel/toe so the shoe never sinks. */
  function stance(q, S) {
    const x0 = lerp(S, -S, q / .5);
    let th = 0; if (q < .1) th = -.3 * (1 - q / .1); else if (q > .34) th = .62 * ss(clamp((q - .34) / .16, 0, 1));
    const pl = th < 0 ? -8 : 27, vx = -pl, vy = -10, ca = Math.cos(th), sa = Math.sin(th);
    return [x0 + pl + vx * ca - vy * sa, vx * sa + vy * ca, th];
  }
  function footCycle(q, S, L) {
    q = ((q % 1) + 1) % 1;
    if (q < .5) return stance(q, S);
    const a = stance(.4999, S), b = stance(0, S), u = (q - .5) / .5, e = ss(u);
    return [lerp(a[0], b[0], e), lerp(a[1], b[1], u) - (L === undefined ? 28 : L) * Math.sin(Math.PI * u), lerp(a[2], b[2], e)];
  }

  /* ---------- rig ---------- */
  function rig(p) {
    const fw = p.fw || 1, dir = p.dir === undefined ? .55 * fw : p.dir, t = p.t || 0, seed = p.seed || 0;
    const br = Math.sin(t * 2.3 + seed) * 1.6 * (p.breath === undefined ? 1 : p.breath);
    const hipH = p.hipH === undefined ? 163 : p.hipH, walk = p.walk || 0, ph = p.ph || 0, S = p.stride === undefined ? 30 : p.stride;
    let bob = p.bob || 0; if (walk) bob += 3 * Math.cos(4 * Math.PI * ph);
    const hip = [0, -hipH - bob], la = fw * (p.lean || 0);
    const neck = [hip[0] + Math.sin(la) * LEN.torso, hip[1] - Math.cos(la) * LEN.torso - br * .4];
    const ht = fw * (p.headTilt || 0) + Math.sin(t * .9 + seed * 2) * .018;
    const head = [neck[0] + Math.sin(la + ht) * LEN.head + fw * (p.headFwd || 0), neck[1] - Math.cos(la + ht) * LEN.head + (p.headDrop || 0)];
    const sp = 24 * (1 - .55 * Math.abs(dir)) + 3, nx = Math.cos(la);
    // v5: broad shoulders (near 60 / far 42 from the neck axis, dir-modulated), joints dropped to neck+19 (v4: +9) so the sleeve top clears the jaw
    const wk = 1 - .6 * (Math.abs(dir) - .55), hs = p.sit ? [9, 8] : (walk ? [13, 12] : [16, 15]);
    const s = { fw, dir, t, sp, wk, la, ht, hip, neck, head, r: 28, hair: p.hair || 'A', hsc: p.headScale || 1, hs: (hs[0] + hs[1]) / 2 * wk };
    s.shN = [neck[0] - fw * 47 * wk * nx, neck[1] + 18 - br * .3];   // Pakin: broader (Natee 42 / 31.5)
    s.shF = [neck[0] + fw * 35.5 * wk * nx, neck[1] + 18 - br * .3];
    s.hpN = [hip[0] - fw * hs[0] * wk, hip[1]]; s.hpF = [hip[0] + fw * hs[1] * wk, hip[1]];
    let fN = p.fN, fF = p.fF, thN = p.faN || 0, thF = p.faF || 0;
    if (walk) {
      const a = footCycle(ph, S, p.lift), b = footCycle(ph + .5, S, p.lift);
      if (!fN) { fN = [a[0], a[1]]; thN = a[2]; } if (!fF) { fF = [b[0], b[1]]; thF = b[2]; }
      s.swingN = a[0]; s.swingF = b[0];
    }
    fN = fN || [-9, -10]; fF = fF || [13, -10];
    const kneePick = (c1, c2) => ((fw * c1[0] - c1[1] * .3) >= (fw * c2[0] - c2[1] * .3) ? c1 : c2);
    const kN = ik2(s.hpN, [fw * fN[0], fN[1]], LEN.th, LEN.sh, kneePick), kF = ik2(s.hpF, [fw * fF[0], fF[1]], LEN.th, LEN.sh, kneePick);
    s.knN = kN.j; s.anN = kN.e; s.knF = kF.j; s.anF = kF.e; s.faN = thN; s.faF = thF;
    let hNr = p.hNr, hFr = p.hFr; const hN = p.hN, hF = p.hF, AA = p.armSwing === undefined ? 15 : p.armSwing;
    if (walk && !hN && !hNr) {
      const ap = p.armPh === undefined ? .1 : p.armPh, sw = footCycle(ph + .5 + ap, S)[0] / S, sw2 = footCycle(ph + ap, S)[0] / S;
      const AL = p.armLift === undefined ? 7 : p.armLift; hNr = [-2 + AA * sw, 96 - Math.max(0, sw) * AL]; hFr = [4 + AA * sw2, 96 - Math.max(0, sw2) * AL];
    }
    const tgt = (abs, rel, sh, def) => abs ? [fw * abs[0], abs[1]] : (rel ? [sh[0] + fw * rel[0], sh[1] + rel[1]] : [sh[0] + fw * def[0], sh[1] + def[1]]);
    const elbowPick = (c1, c2) => (p.elbowUp ? (c1[1] <= c2[1] ? c1 : c2) : (c1[1] - fw * c1[0] * .2 >= c2[1] - fw * c2[0] * .2 ? c1 : c2));
    const aN = ik2(s.shN, tgt(hN, hNr, s.shN, [-4, 98]), LEN.ua, LEN.fa, elbowPick), aF = ik2(s.shF, tgt(hF, hFr, s.shF, [3, 98]), LEN.ua, LEN.fa, elbowPick);
    s.elN = aN.j; s.wrN = aN.e; s.elF = aF.j; s.wrF = aF.e; s.sit = !!p.sit;
    return s;
  }

  /* ---------- shape helpers (tapered capsules unioned => no seams) ---------- */
  function capSub(c, a, ra, b, rb) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
    if (d < 1e-3 || d <= Math.abs(ra - rb)) { const big = ra >= rb ? [a, ra] : [b, rb]; c.moveTo(big[0][0] + big[1], big[0][1]); c.arc(big[0][0], big[0][1], big[1], 0, TAU); return; }
    const ang = Math.atan2(dy, dx), ph = Math.acos((ra - rb) / d);
    c.moveTo(a[0] + ra * Math.cos(ang + ph), a[1] + ra * Math.sin(ang + ph));
    c.arc(a[0], a[1], ra, ang + ph, ang - ph + TAU, false);
    c.arc(b[0], b[1], rb, ang - ph, ang + ph, false);
    c.closePath();
  }
  function unionPath(c, parts, g) { c.beginPath(); for (const q of parts) capSub(c, q[0], q[1] + (g || 0), q[2], q[3] + (g || 0)); }
  function fillParts(c, parts, col, g) { c.fillStyle = col; unionPath(c, parts, g); c.fill(); }
  function shadeParts(c, parts, base, shade) {   // 2-tone: shade everywhere, then base shifted toward the light, clipped
    c.save(); unionPath(c, parts); c.fillStyle = shade; c.fill(); c.clip(); c.translate(LT[0], LT[1]); unionPath(c, parts); c.fillStyle = base; c.fill(); c.restore();
  }
  function smoothPoly(c, P, keep) {
    const n = P.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (!keep) c.beginPath();
    const m0 = mid(P[n - 1], P[0]); c.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) { const m = mid(P[i], P[(i + 1) % n]); c.quadraticCurveTo(P[i][0], P[i][1], m[0], m[1]); }
    c.closePath();
  }
  const rgbC = {};
  function rgb(h) { if (rgbC[h]) return rgbC[h]; let x = h.slice(1); if (x.length === 3) x = x[0] + x[0] + x[1] + x[1] + x[2] + x[2]; return (rgbC[h] = [parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16)]); }
  function softEllipse(c, x, y, rx, ry, rot, col, al) {   // feathered blob (radial gradient) => soft shade, no hard circle edge
    const q = rgb(col), k = q[0] + ',' + q[1] + ',' + q[2]; c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(rx, ry);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(' + k + ',' + al + ')'); g.addColorStop(.5, 'rgba(' + k + ',' + al * .62 + ')'); g.addColorStop(1, 'rgba(' + k + ',0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore();
  }
  function line(c, a, b, col, w, al) { c.save(); if (al !== undefined) c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.restore(); }

  /* ---------- hands: palm + 4 separate fingers + thumb; wrist continuous with forearm (same skin parts) ---------- */
  const HK = {   // curl1,curl2 per finger [index,middle,ring,pinky]; thumb [dirAngle, curl]; spread
    relax: { c1: [.1, .16, .22, .3], c2: [.2, .28, .36, .46], th: .35, tc: .2, sp: .04 },
    grip: { c1: [1, 1.05, 1.1, 1.15], c2: [1.1, 1.15, 1.2, 1.25], th: .85, tc: .5, sp: 0 },
    flat: { c1: [0, 0, 0, 0], c2: [.05, .05, .05, .05], th: .75, tc: .1, sp: .1 },
    type: { c1: [.3, .35, .4, .45], c2: [.5, .55, .6, .65], th: .6, tc: .2, sp: .05 },
    mouse: { c1: [.45, .4, .5, .6], c2: [.55, .5, .7, .8], th: .55, tc: .3, sp: 0 },
    point: { c1: [.0, 1.1, 1.15, 1.2], c2: [.05, 1.2, 1.25, 1.3], th: .8, tc: .4, sp: 0 },
    pinch: { c1: [.7, 1, 1.05, 1.1], c2: [.8, 1.1, 1.15, 1.2], th: .2, tc: .9, sp: 0 },
    open: { c1: [.08, .02, .1, .2], c2: [.1, .05, .12, .22], th: .95, tc: .15, sp: .2 }
  };
  HK.fist = HK.grip;
  function handGeom(wr, u, kind, fw) {
    const k = HK[kind] || HK.relax, n = [u[1] * fw, -u[0] * fw];   // n = thumb side
    const rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
    const sg = -fw, P = (o, m) => [wr[0] + (u[0] * o + n[0] * m) * .83, wr[1] + (u[1] * o + n[1] * m) * .83];
    const H = .83, parts = [[P(2, 0), 7.4 * H, P(16, 0), 8.2 * H]], lines = [];   // v5: hand 17% smaller
    const offs = [4.6, 1.5, -1.6, -4.6], L1 = [9.5, 10.5, 9.8, 7.8], L2 = [8, 8.8, 8.2, 6.6], rad = [3.5, 3.5, 3.3, 3.0];
    const tips = [];
    for (let i = 0; i < 4; i++) {
      const b = P(16, offs[i]), d1 = rot(u, sg * k.c1[i] + (i - 1.5) * -sg * k.sp), d2 = rot(u, sg * (k.c1[i] + k.c2[i]) + (i - 1.5) * -sg * k.sp);
      const p1 = add(b, d1, L1[i] * H), p2 = add(p1, d2, L2[i] * H), r = rad[i] * H;
      parts.push([b, r, p1, r - .2], [p1, r - .2, p2, r - .6]); tips.push([b, p1, p2]);
    }
    for (let i = 0; i < 3; i++) lines.push([add(tips[i][0], n, -1.6 * H), add(tips[i][1], n, -1.6 * H), add(tips[i + 1][0], n, 0)]);
    const t0 = P(6, 7.2), td = rot(u, sg * k.th), t1 = add(t0, td, 8.5 * H), td2 = rot(u, sg * (k.th + k.tc)), t2 = add(t1, td2, 7.5 * H);
    parts.push([t0, 4.4 * H, t1, 3.8 * H], [t1, 3.8 * H, t2, 3.2 * H]);
    return { parts, lines, thumb: [t0, t1, t2], tips, n };
  }

  /* ---------- arms / legs part lists ---------- */
  function armGeom(s, side, kind) {
    const sh = s['sh' + side], el = s['el' + side], wr = s['wr' + side], fw = s.fw, u = unit(el, wr), nrm = [-u[1], u[0]];
    const mid = add(el, u, LEN.fa * .42), H = handGeom(wr, u, kind || 'relax', fw);
    const skin = [[el, 7.0, wr, 4.7]].concat(H.parts);
    const cuffP = add(wr, u, -7.5), sleeve = [[sh, 10.2, el, 8.9], [el, 8.9, cuffP, 7.6]];   // Pakin: jacket sleeve runs to just above the wrist
    // inner side of the elbow bend (for the shade fold)
    const inner = unit(el, [(sh[0] + wr[0]) / 2, (sh[1] + wr[1]) / 2]);
    return { skin, sleeve, mid, u, nrm, H, inner, sh, el, wr, cuffP };
  }
  function drawArm(c, s, side, kind, near) {
    const A = armGeom(s, side, kind), far = side === 'F', shirtHiC = far ? COL.shirtFHi : COL.shirtHi, shirt = far ? COL.shirtF : COL.shirt, shirtSh = far ? COL.shirtFSh : COL.shirtSh;
    fillParts(c, A.skin.concat(A.sleeve), COL.ol, O);
    shadeParts(c, A.skin, COL.skin, COL.skinSh);
    // finger separation lines (thin, inner)
    c.save(); c.lineCap = 'round'; c.strokeStyle = COL.skinDk; c.globalAlpha = .5; c.lineWidth = .9;
    if (!(HK[kind || 'relax'] || HK.relax).c1.every(v => v > .8)) for (const L of A.H.lines) { c.beginPath(); c.moveTo(L[0][0], L[0][1]); c.lineTo(L[1][0], L[1][1]); c.stroke(); }
    const th = A.H.thumb; c.beginPath(); c.moveTo(th[0][0] - A.H.n[0] * 2.8, th[0][1] - A.H.n[1] * 2.8); c.lineTo(th[1][0] - A.H.n[0] * 2.5, th[1][1] - A.H.n[1] * 2.5); c.stroke();
    c.restore();
    shadeParts(c, A.sleeve, shirt, shirtSh);
    // elbow fold: soft shade on the inside of the bend (a shape, not a line)
    c.save(); unionPath(c, A.sleeve); c.clip();
    const bend = Math.abs(A.u[0] * unit(A.sh, A.el)[1] - A.u[1] * unit(A.sh, A.el)[0]);
    if (bend > .08) { softEllipse(c, A.el[0] + A.inner[0] * 6, A.el[1] + A.inner[1] * 6, 3.8 + bend * 4, 2.6 + bend * 5, Math.atan2(A.inner[1], A.inner[0]) + 1.57, shirtSh, Math.min(.75, bend * 1.3));
      softEllipse(c, A.el[0] - A.inner[0] * 4.5, A.el[1] - A.inner[1] * 4.5, 3.8, 2.6, 0, COL.shirtHi, Math.min(.5, bend * .8)); }
    if (bend > .1) {   // elbow creases: short radial folds at the inner crook (stronger the more the elbow bends; none when straight)
      const nC = bend > .45 ? 3 : 2, al = .42 + .4 * Math.min(1, bend * 1.3);
      for (let i = 0; i < nC; i++) { const off = (i - (nC - 1) / 2) * 3.7, b0 = add(add(A.el, A.inner, 6.4 - (i % 2) * .9), A.u, off), b1 = add(b0, A.inner, -(3 + bend * 5.5)), mid2 = add(add(b0, A.inner, -1.6), A.u, 1.1);
        c.save(); c.lineCap = 'round'; c.strokeStyle = COL.shirtLn; c.globalAlpha = al; c.lineWidth = .95; c.beginPath(); c.moveTo(b0[0], b0[1]); c.quadraticCurveTo(mid2[0], mid2[1], b1[0], b1[1]); c.stroke();
        c.strokeStyle = shirtHiC; c.globalAlpha = .5; c.lineWidth = 1.1; const o2 = add(b0, A.u, 1.5), e2 = add(b1, A.u, 1.5); c.beginPath(); c.moveTo(o2[0], o2[1]); c.lineTo(e2[0], e2[1]); c.stroke(); c.restore(); } }
    // sleeve underside shade near the armpit
    softEllipse(c, A.sh[0] + A.inner[0] * 3 + 1.5, A.sh[1] + 12, 2.8, 7, 0, shirtSh, .22);
    c.restore();
    // jacket cuff: a slightly darker band at the sleeve end (a clothing edge above the wrist, NOT at a joint) + soft shadow on the skin below it
    { const cp = A.cuffP, w = 7.6, k0 = add(cp, A.u, -4.2);
      c.save(); unionPath(c, A.sleeve); c.clip(); c.strokeStyle = shirtSh; c.globalAlpha = .55; c.lineCap = 'butt'; c.lineWidth = 4; c.beginPath(); c.moveTo(k0[0] + A.nrm[0] * 9, k0[1] + A.nrm[1] * 9); c.lineTo(k0[0] - A.nrm[0] * 9, k0[1] - A.nrm[1] * 9); c.stroke(); c.restore();
      line(c, add(add(cp, A.u, -6.4), A.nrm, w - .6), add(add(cp, A.u, -6.4), A.nrm, -(w - .6)), COL.shirtLn, 1.0, .55);
      c.save(); unionPath(c, A.skin); c.clip(); softEllipse(c, add(cp, A.u, 9)[0], add(cp, A.u, 9)[1], w * .7, 2.4, Math.atan2(A.nrm[1], A.nrm[0]), COL.skinDk, .32); c.restore(); }
    if (near) {   // shoulder patch: erases the arm-start outline arc where it overlaps the torso (seamless shoulder)
      c.save(); torsoPath(c, s); c.clip(); c.fillStyle = shirt; c.beginPath(); c.arc(A.sh[0], A.sh[1], 9.1, 0, TAU); c.fill();
      const d0 = unit(A.sh, A.el), raise = clamp(1 - d0[1], 0, 1), fw2 = s.fw, P0 = [A.sh[0] + fw2 * 8, A.sh[1] + 19];   // armpit creases on the torso side (more when the arm is raised)
      for (let i = 0; i < 3; i++) { const a0 = [P0[0] + fw2 * i * .9, P0[1] + i * 3.7], a1 = [a0[0] + fw2 * (6.4 + i * 1.3), a0[1] + 3 + raise * 3.5]; line(c, a0, a1, COL.shirtLn, .9, .24 + .34 * raise); line(c, [a0[0], a0[1] + 1.4], [a1[0], a1[1] + 1.4], COL.shirtHi, 1, .3); }
      c.restore();
    }
  }

  /* ---------- shoes (Path2D built once; low-profile casual shoe, dark-brown, cream sole) ---------- */
  let SHOE = null;
  function shoePaths() {
    if (SHOE) return SHOE;
    const P = d => new Path2D(d);
    SHOE = {
      upper: P('M-9.5,-3.5 L-11,5.4 L27,5.4 Q31,5.2 29.8,2.4 Q27,-2.4 19,-3.4 Q13,-4.2 10.5,-6.6 Q9,-9 5,-9.6 Q-1,-9.2 -4,-6.2 Q-7,-4.6 -9.5,-3.5 Z'),
      sole: P('M-11.4,5 L29.6,5 Q31.4,5.6 31,7.6 Q30.4,10 28,10 L-9,10 Q-12,9.8 -11.8,7.4 Z'),
      toe: P('M18.4,-3.4 Q20.5,1 19.6,5.4 L27,5.4 Q31,5.2 29.8,2.4 Q27,-2.4 19,-3.4 Z'),
      heel: P('M-9.5,-3.5 L-11,5.4 L-3.2,5.4 Q-3.8,0 -6.4,-4.6 Z'),
      tongue: P('M2,-8.5 Q5,-12 9.5,-9.6 Q11,-8 10.5,-6.6 Q6,-6 2,-8.5 Z'),
      rim: P('M-9.4,-3.6 Q-7,-4.9 -4,-6.4 Q-1,-9.6 5,-10')
    };
    return SHOE;
  }
  function shoeXf(c, s, side, fn) { const an = s['an' + side], th = s['fa' + side] || 0; c.save(); c.translate(an[0], an[1]); c.scale(s.fw, 1); c.rotate(th); fn(); c.restore(); }
  function shoeOutline(c, s, side) { const P = shoePaths(); shoeXf(c, s, side, () => { c.strokeStyle = COL.ol; c.lineWidth = 2 * O; c.lineJoin = 'round'; c.stroke(P.upper); c.stroke(P.sole); c.fillStyle = COL.ol; c.fill(P.upper); c.fill(P.sole); }); }
  function shoeFill(c, s, side) {
    const P = shoePaths(), far = side === 'F';
    shoeXf(c, s, side, () => {
      c.fillStyle = COL.sole; c.fill(P.sole);
      c.strokeStyle = COL.soleLn; c.lineWidth = 1; c.beginPath(); c.moveTo(-10.5, 7.6); c.lineTo(30, 7.6); c.stroke();        // midsole centre line
      c.strokeStyle = '#8d877c'; c.beginPath(); c.moveTo(-9, 9.6); c.lineTo(28, 9.6); c.stroke();
      c.save(); c.clip(P.upper); c.fillStyle = COL.shoeSh; c.fill(P.upper);
      c.translate(LT[0] * .8, LT[1] * .8); c.fillStyle = far ? '#2c2b31' : COL.shoe; c.fill(P.upper); c.restore();
      c.save(); c.clip(P.upper); c.fillStyle = COL.shoeHi; c.globalAlpha = .9; c.translate(LT[0] * .6, LT[1] * .6); c.fill(P.toe); c.globalAlpha = 1; c.restore();     // toe cap
      c.fillStyle = COL.shoeSh; c.fill(P.heel);                                                           // heel counter
      c.fillStyle = '#3e3d44'; c.fill(P.tongue);
      c.strokeStyle = '#18171b'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(19, -3.2); c.quadraticCurveTo(20.8, 1.2, 19.8, 5.2); c.stroke();    // toe-cap seam
      c.beginPath(); c.moveTo(-6.4, -4.6); c.quadraticCurveTo(-3.6, 0, -3.2, 5.2); c.stroke();                                                // heel seam
      c.strokeStyle = '#55545c'; c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke(P.rim);                                                     // padded collar
      c.strokeStyle = '#141317'; c.lineWidth = 1.0; c.beginPath(); c.moveTo(-9.4, -3.6); c.quadraticCurveTo(-7, -4.9, -4, -6.4); c.quadraticCurveTo(-1, -9.6, 5, -10); c.stroke();
      // laces + eyelets along the vamp slope
      for (let i = 0; i < 3; i++) { const t = .18 + i * .3, px = lerp(10.5, 17.6, t), py = lerp(-6.2, -3.6, t); line(c, [px - 2.2, py - 1.5], [px + 1.2, py + 2.4], COL.cream, 1.5); c.fillStyle = '#1a1412'; c.beginPath(); c.arc(px - 2.4, py - 1.7, .8, 0, TAU); c.fill(); }
      softEllipse(c, 22, -1, 3.2, 1.4, -.4, '#fff', .13);
    });
  }

  /* ---------- legs ---------- */
  function legGeom(s, side) {
    const hp = s['hp' + side], kn = s['kn' + side], an = s['an' + side], ds = unit(an, kn), hem = add(an, ds, 24);
    return { hp, kn, an, ds, hem, trou: [[hp, 17.8, kn, 13.6], [kn, 13.6, hem, 10.6]] };
  }
  function drawLeg(c, s, side) {
    const G = legGeom(s, side), far = side === 'F', base = far ? COL.pantsF : COL.pants, fw = s.fw;
    const upright = unit(G.hp, G.kn)[1] > .55;   // thigh hangs down: keep its top cap from overlapping the shirt hem
    c.save();
    if (upright) {   // v6b (no belt): the leg never paints over the shirt - clip out the torso silhouette so the shirt hem stays one clean line and the thigh top tucks under it
      c.beginPath(); c.rect(-4000, s.hip[1] - 14, 8000, 8000); c.clip();
      c.beginPath(); c.rect(-4000, -4000, 8000, 8000); torsoPath(c, s, true); c.clip('evenodd');
    }
    const sock = [[add(G.an, G.ds, 20), 6.4, add(G.an, [0, 1], 0), 6.1]];
    fillParts(c, G.trou.concat(sock), COL.ol, O); shoeOutline(c, s, side);
    fillParts(c, sock, COL.sock, 0); shoeFill(c, s, side);
    shadeParts(c, G.trou, base, COL.pantsSh);
    c.save(); unionPath(c, G.trou); c.clip();
    // centre crease: soft highlights on thigh and shin that fade out before the knee (no line across the joint)
    const crease = (a, b, t0, t1) => { const p0 = add(a, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]) * t0), p1 = add(a, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]) * t1); line(c, p0, p1, COL.pantsHi, 2.2, far ? .3 : .55); };
    crease(G.hp, G.kn, .24, .66); crease(G.kn, G.hem, .22, .8);
    // knee: soft cap highlight at the front, shade pocket on the inside of the bend
    const inner = unit(G.kn, [(G.hp[0] + G.an[0]) / 2, (G.hp[1] + G.an[1]) / 2]), bend = Math.abs(unit(G.hp, G.kn)[0] * unit(G.kn, G.an)[1] - unit(G.hp, G.kn)[1] * unit(G.kn, G.an)[0]);
    if (bend > .06) { softEllipse(c, G.kn[0] + inner[0] * 9, G.kn[1] + inner[1] * 9, 5 + bend * 3, 4 + bend * 9, Math.atan2(inner[1], inner[0]) + 1.57, COL.pantsSh, Math.min(.85, bend * 1.6));
      softEllipse(c, G.kn[0] - inner[0] * 4, G.kn[1] - inner[1] * 4, 5, 4.4, 0, COL.pantsHi, Math.min(.45, bend * 1.1)); }
    if (bend > .13) {   // knee creases: short radial folds at the inner side of the bend (none when the leg is nearly straight)
      const t1 = unit(G.hp, G.kn), al = (.18 + .4 * Math.min(1, (bend - .13) * 2.2)) * (far ? .8 : 1);
      for (let i = 0; i < 3; i++) { const b0 = add(add(G.kn, inner, 9.6 - (i % 2) * .9), t1, (i - 1) * 4.4), b1 = add(b0, inner, -(3.5 + bend * 8)), m2 = add(add(b0, inner, -1.4), t1, 1); c.save(); c.lineCap = 'round'; c.strokeStyle = '#141722'; c.globalAlpha = al; c.lineWidth = 1; c.beginPath(); c.moveTo(b0[0], b0[1]); c.quadraticCurveTo(m2[0], m2[1], b1[0], b1[1]); c.stroke(); c.restore(); line(c, add(b0, t1, 1.6), add(b1, t1, 1.6), COL.pantsHi, 1, .22 + al * .3); } }
    { const t1 = unit(G.hp, G.kn), hangT = t1[1], flexH = clamp((.8 - hangT) / .55, 0, 1);   // thigh creases near the hip when the thigh is flexed (sitting / swing leg)
      if (flexH > .05) { let nT = [-t1[1], t1[0]]; if (nT[1] > 0) nT = [-nT[0], -nT[1]];
        for (let i = 0; i < 3; i++) { const b0 = add(add(G.hp, t1, 15 + i * 5.2), nT, 13.2), b1 = add(add(b0, nT, -(5 + flexH * 3)), t1, 2.2); line(c, b0, b1, '#141722', 1, .18 + .35 * flexH); line(c, add(b0, t1, 1.6), add(b1, t1, 1.6), COL.pantsHi, 1, .2); } } }
    // hem pooling at the ankle (2 stacked folds)
    const nr = [-G.ds[1], G.ds[0]];
    for (const [o, w, col, al, lw] of [[3.6, 9.2, COL.pantsSh, .8, 3.2], [-1.6, 9.9, COL.pantsHi, .65, 2.4]]) { const pt = add(G.hem, G.ds, o); line(c, add(pt, nr, w), add(pt, nr, -w), col, lw, al); }
    { const nr2 = [-G.ds[1], G.ds[0]];   // 3 short wrinkles at the trouser hem edges
      for (let i = 0; i < 3; i++) { const sd = i % 2 ? 1 : -1, st0 = add(add(G.hem, G.ds, -5 + i * 3.4), nr2, sd * 9.3), st1 = add(add(st0, nr2, -sd * 4.6), G.ds, -1.2); line(c, st0, st1, '#141722', 1, .38); line(c, add(st0, G.ds, 1.4), add(st1, G.ds, 1.4), COL.pantsHi, 1, .24); } }
    c.restore();
    // hip patch (erases thigh-start outline arc inside the pelvis => seamless hip)
    c.save(); unionPath(c, pelvisParts(s)); c.clip(); c.fillStyle = base; c.beginPath(); c.arc(G.hp[0], G.hp[1], 20.6, 0, TAU); c.fill(); c.restore();
    // side pocket slit on the near leg, thin
    c.restore();
    if (upright) {   // v6b: restore the shirt-hem outline where the thigh top was drawn right below it (outer half only, same weight as the body outline)
      c.save(); c.beginPath(); c.rect(-4000, s.hip[1] - 14, 8000, 8000); c.clip(); c.beginPath(); c.rect(-4000, -4000, 8000, 8000); torsoPath(c, s, true); c.clip('evenodd');
      c.strokeStyle = COL.ol; c.lineWidth = 2 * O; c.lineJoin = 'round'; torsoPath(c, s); c.stroke(); c.restore(); }
    if (!far) { const q0 = [s.hpN[0] + fw * 10, s.hip[1] + 4], q1 = [s.hpN[0] + fw * 19, s.hip[1] + 24]; c.save(); unionPath(c, G.trou); c.clip(); c.strokeStyle = COL.pantsSh;   // v6b: pocket slit clipped to the trouser leg (it stuck out below the thigh when seated)
       c.lineWidth = 1.3; c.globalAlpha = .9; c.beginPath(); c.moveTo(q0[0], q0[1]); c.quadraticCurveTo(q0[0] + fw * 8, q0[1] + 8, q1[0], q1[1]); c.stroke(); c.restore(); }
  }
  function drawBelt(c, s) {   // v6b: slimmer belt (6.6 tall, v5d 8) with smaller loops and buckle; still around the whole waist
    const hip = s.hip, sg = s.dir >= 0 ? 1 : -1, xa = Math.min(s.hpN[0], s.hpF[0]) - hip[0] - 16.8, xb = Math.max(s.hpN[0], s.hpF[0]) - hip[0] + 16.8, bx = s.dir * 7;
    c.save(); c.translate(hip[0], hip[1] + .5); c.rotate(s.la); c.lineJoin = 'round';
    c.beginPath(); c.roundRect(xa - .8, -3.9, xb - xa + 1.6, 7.8, 2); c.fillStyle = COL.ol; c.fill();
    c.beginPath(); c.roundRect(xa, -3.3, xb - xa, 6.6, 1.5); c.fillStyle = '#3b2b23'; c.fill();
    c.fillStyle = '#5b473b'; c.fillRect(xa + 1, -3, xb - xa - 2, 1.3); c.fillStyle = '#261b16'; c.fillRect(xa + 1, 1.8, xb - xa - 2, 1.2);
    c.save(); c.strokeStyle = '#8a7260'; c.globalAlpha = .5; c.lineWidth = .6; c.setLineDash([2.4, 2.2]); c.beginPath(); c.moveTo(xa + 2, -.3); c.lineTo(xb - 2, -.3); c.stroke(); c.restore();
    for (const lx of [xa + 4.4, bx - 17, bx + 16, xb - 4.4]) { c.fillStyle = COL.ol; c.beginPath(); c.roundRect(lx - 2.3, -4.6, 4.6, 9.2, 1.1); c.fill(); c.fillStyle = '#1d1511'; c.beginPath(); c.roundRect(lx - 1.5, -3.9, 3, 7.8, .8); c.fill(); c.fillStyle = '#4a3a31'; c.fillRect(lx - 1.5, -3.9, .8, 7.8); }
    c.fillStyle = COL.buckle; c.strokeStyle = COL.ol; c.lineWidth = 1.3; c.beginPath(); c.roundRect(bx - 5.6, -4.8, 11.2, 9.6, 1.8); c.fill(); c.stroke();
    c.fillStyle = '#3b2b23'; c.beginPath(); c.roundRect(bx - 3.2, -2.5, 6.4, 5, 1); c.fill(); c.strokeStyle = '#8c846f'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(bx - 2.5, 0); c.lineTo(bx + 3.6 * sg, 0); c.stroke();
    c.restore();
  }
  function capSub0(c, a, ra, b, rb) { c.beginPath(); capSub(c, a, ra, b, rb); }

  /* ---------- torso ---------- */
  function torsoPts(s) {
    const fw = s.fw, sp = s.sp, sN = s.shN, sF = s.shF, h = s.hip, nk = s.neck;
    const wk = s.wk, mixp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    // v5c: soft V flank. chest corner -> waist is a gently bowed curve (widest at the chest, narrow at the waist), not a straight line
    const cN = [sN[0] + fw * 2, sN[1] + 30], cF = [sF[0] - fw * 1, sF[1] + 30], wN = [h[0] - fw * 34 * wk, h[1] - 18], wF = [h[0] + fw * 30 * wk, h[1] - 18];
    const mN = mixp(cN, wN, .5), mF = mixp(cF, wF, .5), q1N = mixp(cN, wN, .28), q1F = mixp(cF, wF, .28);
    return [
      [nk[0] - fw * 10.4, nk[1] + 1], [nk[0] - fw * 26 * wk, nk[1] + 7], [sN[0] - fw * 2, sN[1] - 9], cN,
      [q1N[0] - fw * 2.2, q1N[1]], [mN[0] - fw * 1.8, mN[1]], wN, [h[0] - fw * 31 * wk, h[1] + HEM], [h[0] + fw * 27.5 * wk, h[1] + HEM], wF,
      [mF[0] + fw * 1.8, mF[1]], [q1F[0] + fw * 2.2, q1F[1]], cF, [sF[0] + fw * 2, sF[1] - 9], [nk[0] + fw * 17 * wk, nk[1] + 5], [nk[0] + fw * 10.4, nk[1] + 1]];
  }
  const HEM = -2;   // jacket hem height vs hip (Natee shirt hem -6.5): loose, straight, sits over the trouser top as ONE clean edge
  function torsoPath(c, s, keep) { smoothPoly(c, torsoPts(s), keep); }
  function torsoFrame(c, s, fn) { // local frame on the chest: origin = neck base, x across (toward facing), y along the torso (down)
    c.save(); c.translate(s.neck[0] + s.dir * 3, s.neck[1] + 5); c.rotate(s.la); fn(); c.restore();
  }
  function pelvisParts(s) { return [[[s.hip[0] - s.fw * s.hs * .55, s.hip[1] + 1], 17.4, [s.hip[0] + s.fw * s.hs * .55, s.hip[1] + 1], 17.4]]; }
  function drawBody(c, s, E) {
    const fw = s.fw, sg = s.dir >= 0 ? 1 : -1, hip = s.hip;
    const pel = pelvisParts(s), neckP = [[[s.neck[0], s.neck[1] + 6], 10.6, [s.head[0], s.head[1] + 8], 9.8]];
    // --- outline pass: one silhouette, no inner lines ---
    fillParts(c, pel, COL.ol, O);
    c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = COL.ol; torsoPath(c, s); c.lineWidth = 2 * O; c.stroke(); c.fill();
    fillParts(c, neckP, COL.ol, O);
    c.save(); c.translate(s.head[0], s.head[1]); c.rotate(s.ht); c.scale(s.hsc, s.hsc);
    c.fillStyle = c.strokeStyle = COL.ol; headPath(c, s); c.lineWidth = FO_W(); c.stroke(); c.fill();
    c.beginPath(); c.ellipse(-sg * 25.5, 4.4, 6 + EO(), 8.5 + EO(), 0, 0, TAU); c.fill();
    c.save(); hstretch(c); hairPath(c, s); c.lineWidth = HO_W(); c.stroke(); c.restore(); c.restore();
    // --- pelvis + belt ---
    shadeParts(c, pel, COL.pants, COL.pantsSh);
    // --- neck + chin shadow (v6b: drawn BEFORE the shirt so the shirt covers the neck's lower cap and the V throat continues the neck cleanly) ---
    { const hx = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), sh = hx(COL.skinSh), ax = (s.neck[0] + s.head[0]) / 2;   // v6b: neck shade = soft gradient on the right edge (was a hard-edged crescent strip)
      c.save(); unionPath(c, neckP); c.clip(); c.fillStyle = COL.skin; c.fillRect(ax - 15, s.head[1], 30, s.neck[1] - s.head[1] + 24);
      const g = c.createLinearGradient(ax - 1, 0, ax + 11, 0); g.addColorStop(0, 'rgba(' + sh + ',0)'); g.addColorStop(.55, 'rgba(' + sh + ',.4)'); g.addColorStop(1, 'rgba(' + sh + ',.78)'); c.fillStyle = g; c.fillRect(ax - 15, s.head[1], 30, s.neck[1] - s.head[1] + 24); c.restore(); }
    c.save(); unionPath(c, neckP); c.clip(); softEllipse(c, s.head[0] + s.dir * 4, s.head[1] + 31, 17, 7.5, 0, COL.skinSh, .72); c.restore();   // soft under-jaw shade (radial, no hard band)
    // --- shirt (shoulder mass, chest wider than waist) ---
    c.save(); torsoPath(c, s); c.fillStyle = COL.shirtSh; c.fill(); c.clip();
    c.translate(LT[0] * 1.1, LT[1] * 1.1); torsoPath(c, s); c.fillStyle = COL.shirt; c.fill(); c.translate(-LT[0] * 1.1, -LT[1] * 1.1);
    // soft folds: armpit (near side), side-waist drape, hem
    softEllipse(c, s.shN[0] + fw * 11, s.shN[1] + 22, 3.4, 13, -.1 * fw, COL.shirtSh, .4);
    softEllipse(c, s.shF[0] - fw * 3, s.shF[1] + 36, 4, 18, .08 * fw, COL.shirtSh, .3);
    softEllipse(c, hip[0] - fw * 2, hip[1] + HEM - 3, 29 * s.wk, 4, 0, COL.shirtSh, .4);
    
    c.restore();
    // shirt hem / waist folds: short soft creases rising from the hem, more when the body is flexed (sitting / leaning)
    { const flex = s.sit ? 1 : Math.min(1, Math.abs(s.la) * 9), hy = hip[1] + HEM;
      for (const [x, side] of [[-28, 1], [-22, 1], [21, -1], [15, -1]]) {
        const xx = hip[0] + fw * x * s.wk, up = 5 + flex * 4 + (side > 0 ? 0 : -1);
        line(c, [xx, hy - .6], [xx + fw * side * 2.6, hy - up], COL.shirtLn, .9, .3 + .4 * flex); line(c, [xx + 1.5, hy - .6], [xx + 1.5 + fw * side * 2.6, hy - up + 1], COL.shirtHi, 1.1, .45); }
      softEllipse(c, hip[0] - fw * 1, hy - 3, 24 * s.wk, 2.6, 0, COL.shirtSh, .35 + .3 * flex); }
    // --- Pakin: open jacket over a light-grey crew-neck tee. No collar, no buttons, no chest pocket, no belt ---
    c.save(); torsoPath(c, s); c.clip();
    torsoFrame(c, s, () => {
      const xv = -s.dir * 3, L = 118, kx = xv + 1;   // tee panel between the two jacket fronts (front opening shifted toward the facing side)
      const fl = (y) => [kx - sg * (10.5 + y * .03), y], fr = (y) => [kx + sg * (9 + y * .035), y];
      c.beginPath(); const a0 = fl(-6), a1 = fl(L), b1 = fr(L), b0 = fr(-6); c.moveTo(a0[0], a0[1]); c.lineTo(a1[0], a1[1]); c.lineTo(b1[0], b1[1]); c.lineTo(b0[0], b0[1]); c.closePath();
      c.fillStyle = COL.teeSh; c.fill(); c.save(); c.clip(); c.translate(LT[0] * 1.2, LT[1] * 1.2); c.fillStyle = COL.tee; c.fillRect(kx - 30, -10, 60, L + 20); c.restore();
      softEllipse(c, kx - sg * 1, 70, 8, 22, 0, COL.teeSh, .25);
      // crew neck: skin dip + ribbed band (one clean curve, no collar)
      c.fillStyle = COL.skin; c.beginPath(); c.moveTo(xv - 10.4, -5); c.quadraticCurveTo(kx, 9.5, xv + 10.4, -5); c.closePath(); c.fill();
      { const shc = [1, 3, 5].map(i => parseInt(COL.skinSh.substr(i, 2), 16)), g = c.createLinearGradient(xv - 1, 0, xv + 11, 0); g.addColorStop(0, 'rgba(' + shc + ',0)'); g.addColorStop(.55, 'rgba(' + shc + ',.4)'); g.addColorStop(1, 'rgba(' + shc + ',.78)');
        c.save(); c.clip(); c.fillStyle = g; for (let k = 0; k < 6; k++) { c.globalAlpha = 1 - k / 6; c.fillRect(xv - 13, -5 + k * 1.6, 26, 1.7); } c.restore(); c.globalAlpha = 1; }
      softEllipse(c, kx, 1, 7, 3.6, 0, COL.skinSh, .45);
      c.lineCap = 'round'; c.strokeStyle = COL.teeLn; c.lineWidth = 1.4; c.beginPath(); c.moveTo(xv - 10.6, -5); c.quadraticCurveTo(kx, 9.8, xv + 10.6, -5); c.stroke();
      c.strokeStyle = COL.cream; c.globalAlpha = .8; c.lineWidth = 2.2; c.beginPath(); c.moveTo(xv - 11.8, -3.2); c.quadraticCurveTo(kx, 12.4, xv + 11.8, -3.2); c.stroke(); c.globalAlpha = 1;
      c.strokeStyle = COL.teeSh; c.lineWidth = .9; c.beginPath(); c.moveTo(xv - 12.6, -1.8); c.quadraticCurveTo(kx, 14, xv + 12.6, -1.8); c.stroke();
      // jacket front edges: a thin facing band along each opening edge (light side lifted, far side shaded)
      for (const [f, sd] of [[fl, -1], [fr, 1]]) { const p0 = f(-4), p1 = f(L);
        c.strokeStyle = COL.shirtLn; c.lineWidth = 1.3; c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke();
        c.strokeStyle = sd * sg < 0 ? COL.shirtHi : COL.shirtSh; c.globalAlpha = .75; c.lineWidth = 2.2; c.beginPath(); c.moveTo(p0[0] + sd * sg * 2.2, p0[1] + 2); c.lineTo(p1[0] + sd * sg * 2.2, p1[1]); c.stroke(); c.globalAlpha = 1; }
      // one hip welt pocket on the near jacket panel (thin line + soft shade), nothing on the chest
      const px = kx - sg * 27, py = 86; c.strokeStyle = COL.shirtLn; c.lineWidth = 1.1; c.globalAlpha = .5; c.beginPath(); c.moveTo(px - 5.5, py + .6); c.lineTo(px + 5, py - .6); c.stroke(); c.globalAlpha = 1;
      softEllipse(c, px, py + 3, 7, 2, -.2, COL.shirtSh, .35);
    });
    c.restore();
    // --- head ---
    c.save(); c.translate(s.head[0], s.head[1]); c.rotate(s.ht); c.scale(s.hsc, s.hsc);
    // ear (back side): inner-ear line + lobe shade
    c.fillStyle = COL.skin; c.beginPath(); c.ellipse(-sg * 25.5, 4.4, 6, 8.5, 0, 0, TAU); c.fill();
    c.fillStyle = COL.skinSh; c.beginPath(); c.ellipse(-sg * 25.5 + 1.2, 5.4, 4.6, 6.6, 0, 0, TAU); c.globalAlpha = .55; c.fill(); c.globalAlpha = 1;
    if (s.hair === 'A') earShadowA(c, s);
    c.strokeStyle = COL.skinDk; c.lineWidth = 1.0; c.beginPath(); c.arc(-sg * 25.5 + sg * 1, 3.6, 3.2, sg > 0 ? 1.9 : -.5, sg > 0 ? 4.5 : 2.4, false); c.stroke();
    c.beginPath(); c.moveTo(-sg * 26.5, 1); c.quadraticCurveTo(-sg * 23.6, 4, -sg * 26, 8); c.stroke();
    // face skin, 2-tone (light upper-left) + jaw/chin definition
    headPath(c, s); c.strokeStyle = COL.ol; c.lineWidth = FO_W(); c.lineJoin = 'round'; c.stroke();   // v6b: re-stroke the face contour after the neck so the chin/jaw line stays crisp over the neck
    headPath(c, s); c.fillStyle = COL.skinSh; c.fill();
    c.save(); headPath(c, s); c.clip(); c.translate(LT[0] * .9, LT[1] * .9); headPath(c, s); c.fillStyle = COL.skin; c.fill(); c.translate(-LT[0] * .9, -LT[1] * .9);
    // shade under the hair, down the cheek (jaw line) and under the nose
    softEllipse(c, s.dir * 2, fy(-19), 24, 4, 0, COL.skinSh, s.hair === 'A' ? .22 : .55);
    c.strokeStyle = COL.skinDk; c.lineWidth = 1.2; c.globalAlpha = .34; c.beginPath(); c.moveTo(sg * 25.2, fy(8)); c.quadraticCurveTo(sg * 24, fy(18), sg * 22.2, fy(19.8)); c.lineTo(s.dir * 5.6 + sg * 11.6, fy(29.6)); c.stroke(); c.globalAlpha = 1;   // v1c: jaw definition follows the straight jaw
    // v1c: soft hollow under the cheekbones (skinDk, max ~12% darker than skin on the near cheek, ~9% far cheek; kept below the eye so lid fills never cut it), feathered edges
    softEllipse(c, sg * 18.2 + s.dir * 2, fy(16.4), 3.2, 6.8, sg * .5, COL.skinDk, .26); softEllipse(c, -sg * 19 + s.dir * 2, fy(16.4), 2.8, 6, -sg * .5, COL.skinDk, .18);
    softEllipse(c, s.dir * 5.5 + 2, fy(26), 7, 2.5, 0, COL.skinHi, .45);
    c.restore();
    if (s.hair === 'A') hairShadowA(c, s);
    c.save(); hstretch(c); c.fillStyle = COL.hair; hairPath(c, s); c.fill(); hairDetail(c, s); c.restore();
    if (s.hair === 'A') { c.save(); hstretch(c); hairPath(c, s); c.clip(); hairRimA(c, sg); c.restore(); }
    face(c, s, E);
    c.restore();
  }

  const FK = 1.09, FY = 2, fy = y => FY + (y - FY) * FK;   // v6b: face stretched vertically (oval), width unchanged
  const hstretch = c => { c.translate(0, FY); c.scale(1, FK); c.translate(0, -FY); };
  function headPath(c, s) {   // v1c: sharp jaw angle under the ear, straight jaw line to a longer, slightly forward, flat-bottomed square chin
    const ch = s.dir * 5.6, Y = fy; c.beginPath(); c.moveTo(0, Y(-29)); c.bezierCurveTo(16, Y(-29), 26.5, Y(-18), 26.5, Y(-5));
    c.bezierCurveTo(26.8, Y(3), 26.3, Y(10), 25, Y(15.5)); c.quadraticCurveTo(25, Y(18.4), 23.9, Y(19.8));        // cheek nearly straight down -> tight jaw angle below the ear
    c.lineTo(ch + 12.2, Y(30.1)); c.quadraticCurveTo(ch + 10.2, Y(31.4), ch + 7.4, Y(31.4)); c.lineTo(ch - 7.4, Y(31.4)); c.quadraticCurveTo(ch - 10.2, Y(31.4), ch - 12.2, Y(30.1));   // straight jaw line, flat chin, small rounded corners
    c.lineTo(-23.9, Y(19.8)); c.quadraticCurveTo(-25, Y(18.4), -25, Y(15.5)); c.bezierCurveTo(-26.3, Y(10), -26.8, Y(3), -26.5, Y(-5)); c.bezierCurveTo(-26.5, Y(-18), -16, Y(-29), 0, Y(-29)); c.closePath(); }
  /* ---------- hair: three options on the same head. All coordinates are for a right-facing head and mirrored by sg.
     A = tight sides, longer top swept to the front.  B = short textured crop, graded sides, slight lift.  C = medium, soft waves, side fringe over part of the forehead.
     The fringe edge always stays >= ~3 units above the neutral brow line so eyes/brows remain readable. ---------- */
  const HAIR = {
    A: {   // Pakin v1b hair
    // v1b: short layered cut, neat side part. Flat top ~40% lower than v1 above the skull; short tight sides/back that stop ABOVE the ear
    // (clean line over the ear, ear fully visible); same forehead hairline as v1 (sharp, no fringe).
      top: [['M', -28.4, -8.5], ['C', -30.4, -19, -27.6, -30.5, -14, -34.2], ['C', -2, -36.4, 18, -36.6, 26.4, -30.2], ['C', 29.2, -25.5, 28.8, -15, 27.2, -6]],
      edge: d => [[27.2, -6], [25.6, -15], [19 + d, -21.8], [9 + d, -24.2], [-2 + d, -24], [-12 + d * .5, -21.6], [-20, -15.5], [-24.6, -9]], sc: 0, crisp: 1,
      strands: [], hi: [[-19, -26], [-4, -37], [16, -35]], fade: 0
    }
  };
  function edgeSeg(c, E, H) {   // fringe edge: crisp smooth curve (A), straight tufts (B), scalloped waves (C)
    if (H.crisp) { for (let i = 1; i < E.length; i++) { const a = E[i - 1], b = E[i], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (i === 1) c.lineTo(m[0], m[1]); else c.quadraticCurveTo(a[0], a[1], m[0], m[1]); } c.lineTo(E[E.length - 1][0], E[E.length - 1][1]); return; }
    for (let i = 1; i < E.length; i++) { const a = E[i - 1], b = E[i]; if (H.sc < .5) c.lineTo(b[0], b[1]); else c.quadraticCurveTo((a[0] + b[0]) / 2 + (i % 2 ? -1 : 1) * H.sc, (a[1] + b[1]) / 2 + 3.4, b[0], b[1]); }
  }
  function hairPath(c, s, noPath) {
    const H = HAIR[s.hair] || HAIR.A, sg = s.dir >= 0 ? 1 : -1, d = Math.abs(s.dir) * 4, E = H.edge(d); c.save(); c.scale(sg, 1); c.beginPath();
    for (const q of H.top) { if (q[0] === 'M') c.moveTo(q[1], q[2]); else if (q[0] === 'L') c.lineTo(q[1], q[2]); else if (q[0] === 'Q') c.quadraticCurveTo(q[1], q[2], q[3], q[4]); else c.bezierCurveTo(q[1], q[2], q[3], q[4], q[5], q[6]); }
    c.lineTo(E[0][0], E[0][1]);
    edgeSeg(c, E, H);
    c.closePath(); c.restore();
  }
  /* ---------- v6b: hair A in three tones (dark base / mid locks / soft highlights) + cast shadows + rim light ---------- */
  const HT = { mid: '#7b4529', groove: '#2a150b', hi: [222, 160, 112] };   // Pakin chestnut: base #4b2a1a (dark) / mid / highlight
  const lens = (c, a, m, b, t) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0] + nx * t, m[1] + ny * t, b[0], b[1]); c.quadraticCurveTo(m[0] - nx * t, m[1] - ny * t, a[0], a[1]); c.closePath(); };
  // v1b side part at ~30/70 of the forehead width, on the SCREEN-LEFT side in both facings. Locks are written for facing right (sg>0);
  // facing left uses the same groups mirrored across the forehead (x -> 3 - x) so the part stays screen-left and the big side still sweeps across.
  const PART = [[-8.6, -22.7], [-9.6, -29], [-11.2, -34.4]];
  const HB_MID = [   // 4 lock groups flowing from the part: 3 on the big side swept across to the front temple, 1 on the small side down to the back
    [[-7.4, -33.6], [8, -36.4], [26, -28.4], 4.2], [[-7, -28.8], [10, -31], [27.4, -18.5], 4.2], [[-6.4, -24.6], [12, -25.6], [26.4, -10], 3.4], [[-11, -32], [-22, -30.4], [-28.4, -12], 3.6]];
  const HB_HI = [[[-10, -33.8], [-20, -32.6], [-27, -23], 4.2], [[-6.4, -33.4], [4, -35.4], [16, -34.4], 3.8], [[-27.6, -22], [-29.2, -15.5], [-28.4, -10.5], 2.2], [[-5, -29.6], [6, -31], [18, -29.4], 2.6]];   // upper-left key light (facing right = back-top)
  const mirX = L => L.map(([a, m, b, t]) => [[3 - a[0], a[1]], [3 - m[0], m[1]], [3 - b[0], b[1]], t]);
  const HB_MID_L = mirX(HB_MID), HB_HI_L = mirX(HB_HI), PART_L = PART.map(p => [3 - p[0], p[1]]);
  function hairToneA(c, sg) {   // local frame (already mirrored by sg); groups chosen per facing so the part is always screen-left and the light upper-left
    const MID = sg > 0 ? HB_MID : HB_MID_L, HI = sg > 0 ? HB_HI : HB_HI_L, PT = sg > 0 ? PART : PART_L;
    for (const [a, m, b, t0] of MID) { c.globalAlpha = .35; c.fillStyle = HT.mid; lens(c, a, m, b, t0 + 1.6); c.fill(); c.globalAlpha = .9; lens(c, a, m, b, t0); c.fill(); }   // soft-edged mid-tone groups
    c.globalAlpha = 1; c.strokeStyle = HT.groove; c.lineWidth = .9; c.lineCap = 'round';
    for (const [a, m, b, t] of MID) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; c.globalAlpha = .5; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0] + dy / l * t * 1.05, m[1] - dx / l * t * 1.05, b[0], b[1]); c.stroke(); }
    // side part: a soft dark groove + a lit lip on the big side (no hard white line)
    c.globalAlpha = .7; c.strokeStyle = HT.groove; c.lineWidth = 1.3; c.beginPath(); c.moveTo(PT[0][0], PT[0][1]); c.quadraticCurveTo(PT[1][0], PT[1][1], PT[2][0], PT[2][1]); c.stroke();
    const o = sg > 0 ? 1.4 : -1.4; c.globalAlpha = .3; c.strokeStyle = 'rgb(' + HT.hi + ')'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(PT[0][0] + o, PT[0][1] - .4); c.quadraticCurveTo(PT[1][0] + o, PT[1][1], PT[2][0] + o, PT[2][1] + .3); c.stroke();
    c.globalAlpha = 1;
    for (const [a, m, b, t] of HI) for (const [k, al] of [[1.9, .09], [1.3, .2], [.8, .44]]) { c.fillStyle = 'rgba(' + HT.hi + ',' + al + ')'; lens(c, a, m, b, t * k); c.fill(); }
  }
  function hairRimA(c, sg) {   // thin soft rim on the screen-right edge of the hair (inside the silhouette)
    const P = sg > 0 ? [[25.4, -3], [28.2, -16], [24.6, -29.5], 1.5] : [[28.6, -2], [31.4, -17], [26.6, -31], 1.5];
    c.save(); for (const [k, al] of [[2.2, .1], [1.4, .2], [.8, .38]]) { c.fillStyle = 'rgba(' + HT.hi + ',' + al + ')'; lens(c, [P[0][0], P[0][1]], [P[1][0], P[1][1]], [P[2][0], P[2][1]], P[3] * k); c.fill(); } c.restore();
  }
  function hairShadowA(c, s) {   // soft cast shadow under the fringe on the forehead (<=15% of skin tone); drawn before the hair so it only shows on skin
    const H = HAIR.A, sg = s.dir >= 0 ? 1 : -1, d = Math.abs(s.dir) * 4, E = H.edge(d);
    c.save(); headPath(c, s); c.clip(); hstretch(c); c.scale(sg, 1); c.strokeStyle = COL.skinDk; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 3.4;
    for (let k = 0; k < 4; k++) { c.save(); c.translate(0, 1.4 + k * 1.3); c.globalAlpha = .034; c.beginPath(); c.moveTo(E[0][0], E[0][1]); edgeSeg(c, E, H); c.stroke(); c.restore(); }
    c.restore();
  }
  function earShadowA(c, s) {    // shadow of the hair side on the ear/temple
    const sg = s.dir >= 0 ? 1 : -1; c.save(); c.beginPath(); c.ellipse(-sg * 25.5, 4.4, 6, 8.5, 0, 0, TAU); c.clip();
    softEllipse(c, -sg * 26.5, 0.5, 8, 5.5, 0, COL.skinDk, .15); c.restore();
  }
  function hairMaskA(c, s, only) {   // all pixels v6b may change: hair silhouette + shadow bands (for the pixel-diff check)
    const H = HAIR.A, sg = s.dir >= 0 ? 1 : -1, d = Math.abs(s.dir) * 4, E = H.edge(d);
    c.save(); c.translate(s.head[0], s.head[1]); c.rotate(s.ht); c.scale(s.hsc, s.hsc); c.fillStyle = '#fff'; c.strokeStyle = '#fff';
    c.save(); hstretch(c); hairPath(c, s); c.fill(); if (only) { c.restore(); c.restore(); return; } c.scale(sg, 1); c.lineWidth = 3.4 + 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(E[0][0], E[0][1]); edgeSeg(c, E, H); c.translate(0, 3.5); c.stroke(); c.beginPath(); c.moveTo(E[0][0], E[0][1]); edgeSeg(c, E, H); c.translate(0, 2.5); c.lineWidth = 8; c.stroke(); c.restore();
    c.beginPath(); c.ellipse(-sg * 25.5, 4.4, 6, 8.5, 0, 0, TAU); c.fill(); c.restore();
  }
  function hairDetail(c, s) {
    const H = HAIR[s.hair] || HAIR.A, sg = s.dir >= 0 ? 1 : -1, d = Math.abs(s.dir) * 4, E = H.edge(d);
    c.save(); hairPath(c, s); c.clip(); c.scale(sg, 1); c.lineCap = 'round';
    if (s.hair === 'A') { hairToneA(c, sg); c.restore(); hairEdgeStroke(c, s, H, E, sg); return; }   // v6b: 3-tone hair with locks, A only
    if (H.fade) { const g = c.createLinearGradient(0, -12, 0, 8); g.addColorStop(0, 'rgba(236,187,152,0)'); g.addColorStop(1, 'rgba(236,187,152,' + (.38 * H.fade) + ')'); c.fillStyle = g; c.fillRect(-34, -12, 68, 24); }   // graded short sides (fade into skin tone)
    c.strokeStyle = COL.hairLn; c.lineWidth = 1.2;
    for (const st of H.strands) { c.beginPath(); c.moveTo(st[0][0], st[0][1]); if (st.length > 2) c.quadraticCurveTo(st[1][0], st[1][1], st[2][0], st[2][1]); else c.lineTo(st[1][0], st[1][1]); c.stroke(); }
    c.strokeStyle = COL.hairHi; c.globalAlpha = .6; c.lineWidth = 3; c.beginPath(); c.moveTo(H.hi[0][0], H.hi[0][1]); c.quadraticCurveTo(H.hi[1][0], H.hi[1][1], H.hi[2][0], H.hi[2][1]); c.stroke();
    c.lineWidth = 1.5; c.globalAlpha = .4; c.beginPath(); c.moveTo(-24, -12); c.quadraticCurveTo(-23, -19, -19, -23); c.stroke(); c.globalAlpha = 1;
    c.restore();
    hairEdgeStroke(c, s, H, E, sg);
  }
  function hairEdgeStroke(c, s, H, E, sg) {
    c.save(); c.scale(sg, 1); c.strokeStyle = H.crisp ? '#2c170d' : COL.hairLn; c.lineWidth = H.crisp ? 1.5 : 1.1; c.globalAlpha = H.crisp ? 1 : .9; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(E[0][0], E[0][1]);   // hairline edge
    edgeSeg(c, E, H); c.stroke(); c.restore();
  }

  /* ---------- expressions ---------- */
  // bl/br: [yOffset, innerDrop (+ = angry, - = worried), arch]; lid:[top,bottom]; look:[x,y]; m: {w,c(curve),o(open),shift}
  const EXPR = {
    neutral:    { bl: [-11, 3.4, .1], br: [-11, 3.4, .1], lid: [.14, 0], look: [0, 0], pupil: 1, m: { w: 7, c: 0 } },   // v1c: brow head down-in ~10 deg, flat
    happy:      { bl: [-13.5, -1, .9], br: [-13.5, -1, .9], lid: [0, .2], look: [0, 0], pupil: 1.05, m: { w: 10.5, c: .95 }, blush: 1 },
    doubt:      { bl: [-8.5, 3.6, .1], br: [-14.5, -1.5, 1], lid: [.2, 0], look: [.55, -.35], pupil: 1, m: { w: 5.2, c: -.16, shift: 1.5 } },
    shock:      { bl: [-16.5, -2.5, 1.2], br: [-16.5, -2.5, 1.2], lid: [0, 0], look: [0, 0], pupil: .62, wide: 1.12, m: { w: 4.6, o: 5.4 }, pale: 1 },
    painHold:   { bl: [-10, -3.6, .2], br: [-10, -3.6, .2], lid: [.42, .12], look: [0, .5], pupil: 1, m: { w: 8, c: -.3 }, sweat: 1, tense: 1 },
    sadStill:   { bl: [-11, -3, .3], br: [-11, -3, .3], lid: [.36, 0], look: [-.15, .85], pupil: 1, m: { w: 7, c: -.34 }, pitch: 2.5, bags: .35 },
    exhausted:  { bl: [-7, -1, -.1], br: [-7, -1, -.1], lid: [.62, .05], look: [0, .9], pupil: 1, m: { w: 6, c: -.14 }, pitch: 3.5, bags: 1 },
    tiredPolite:{ bl: [-13.5, -2.6, .6], br: [-13.5, -2.6, .6], lid: [.3, .05], look: [.1, .3], pupil: 1, m: { w: 7, c: -.07 }, bags: .4 },
    hesitate:   { bl: [-14, -3, .6], br: [-11, -.5, .3], lid: [.1, 0], look: [-.9, .15], pupil: 1, m: { w: 4.8, c: -.2, shift: -2 } },
    resolute:   { bl: [-9, 2.2, -.1], br: [-9, 2.2, -.1], lid: [.12, .04], look: [.15, -.1], pupil: .95, m: { w: 8.2, c: -.05 }, tense: .6 }
  };
  // v2: warmer friendlySmile (brows lifted and arched, smile-raised lower lids, wider open smile line, light cheek warmth) - eye/brow SHAPES unchanged
  EXPR.friendlySmile = { bl: [-14.2, -2, .85], br: [-14.2, -2, .85], lid: [-.06, .2], look: [0, 0], pupil: 1.08, m: { w: 10.2, c: .9 }, blush: .5 };
  EXPR.smirk = { bl: [-9.6, 2.4, .05], br: [-12.8, .8, .35], lid: [.22, .1], look: [.25, .05], pupil: .95, m: { w: 7.4, c: .12, sk: 2.6, shift: .8 } };   // one corner up (facing side), half-lidded, one brow a touch higher
  EXPR.coldStare = { bl: [-10, 3.8, 0], br: [-10, 3.8, 0], lid: [.18, .1], look: [0, 0], pupil: .82, m: { w: 6.6, c: -.03 }, tense: .5 };      // flat mouth, small pupils, brows low and level   // v1c: warm 'fake friend' smile (relaxed brows, smiling lower lids, soft upturned line)
  Object.assign(EXPR, {   // v6b additions (existing expressions untouched)
    betrayed:   { bl: [-8, -5.6, .4], br: [-8, -5.6, .4], lid: [.2, .12], look: [0, .75], pupil: .88, m: { w: 6.4, c: -.45 }, pale: .7, pitch: 1.5, tense: .5 },
    heldAnger:  { bl: [-6, 4.6, -.25], br: [-6, 4.6, -.25], lid: [.24, .1], look: [.1, .1], pupil: .88, m: { w: 7.8, c: -.08 }, tense: 1, bags: .25 },
    teary:      { bl: [-10, -3.8, .5], br: [-10, -3.8, .5], lid: [.16, .22], look: [0, .35], pupil: 1.12, m: { w: 5.8, c: -.24 }, tear: 1, pitch: 1 },
    forcedSmile:{ bl: [-12.5, -2.4, .45], br: [-12.5, -2.4, .45], lid: [.3, 0], look: [.1, .2], pupil: 1, m: { w: 9.2, c: .5 }, bags: .5, tense: 1 }
  });
  const EXPR_NAMES6 = ['shock', 'betrayed', 'heldAnger', 'teary', 'forcedSmile'];
  const EXPR_NAMES = ['happy', 'doubt', 'shock', 'painHold', 'sadStill', 'exhausted', 'tiredPolite', 'hesitate', 'resolute'];
  function exprMix(a, b, k) {
    const arr = (x, y) => x.map((v, i) => lerp(v, y[i], k)), o = {};
    o.bl = arr(a.bl, b.bl); o.br = arr(a.br, b.br); o.lid = arr(a.lid, b.lid); o.look = arr(a.look, b.look); o.pupil = lerp(a.pupil || 1, b.pupil || 1, k);
    o.wide = lerp(a.wide || 1, b.wide || 1, k); o.pitch = lerp(a.pitch || 0, b.pitch || 0, k); o.bags = lerp(a.bags || 0, b.bags || 0, k);
    o.blush = lerp(a.blush || 0, b.blush || 0, k); o.pale = lerp(a.pale || 0, b.pale || 0, k); o.sweat = k > .5 ? b.sweat : a.sweat; o.tense = lerp(a.tense || 0, b.tense || 0, k);
    const ma = a.m, mb = b.m; o.m = { w: lerp(ma.w, mb.w, k), c: lerp(ma.c || 0, mb.c || 0, k), o: lerp(ma.o || 0, mb.o || 0, k), shift: lerp(ma.shift || 0, mb.shift || 0, k), sk: lerp(ma.sk || 0, mb.sk || 0, k) };
    return o;
  }
  const MOUTH = { mm: { w: 6.4, c: -.04, tense: 1 }, ah: { w: 6.4, c: 0, o: 5.2, tongue: 1 }, ee: { w: 9.4, c: 0, o: 3, teeth: 1 }, oh: { w: 3.9, c: 0, o: 4.9, tongue: .6 }, ou: { w: 3.2, c: 0, o: 3.4 } };   // v6b: 5 mouth shapes for speech
  const getE0 = st => { const e = st.E; if (!e) return EXPR.neutral; return typeof e === 'string' ? (EXPR[e] || EXPR.neutral) : e; };
  const getE = st => { let e = getE0(st); if (st.mouth || st.blink || st.pitch !== undefined || st.look) { e = Object.assign({}, e); if (st.mouth) e.m = Object.assign({}, MOUTH[st.mouth]); if (st.blink) e.blink = st.blink; if (st.pitch !== undefined) e.pitch = st.pitch; if (st.look) e.look = st.look; } return e; };

  /* ---------- face (head-local frame). Line weights: silhouette 2.6 > eyelid 2.0 > brow/mouth ~1.8 > nose/ear/crease 1.0-1.2 ---------- */
  const gcache = new WeakMap();
  function irisGrad(c) { let g = gcache.get(c); if (!g) { g = c.createRadialGradient(0, -1.6, .4, 0, 0, 5.8); g.addColorStop(0, COL.irisB); g.addColorStop(.55, '#4d3427'); g.addColorStop(1, COL.irisA); gcache.set(c, g); } return g; }
  const EYE = { heavy: .119, low: .1, tilt: 7 * Math.PI / 180, hiK: .8, browDy: 1.15, browT: 2.45 };   // v1c: heavier upper lid (open height -25% vs v1b), raised lower lid, 7 deg positive canthal tilt, highlights -20%
  function eye(c, x, y, ws, E, outer) {
    const bl = E.blink || 0, L0 = E.lid[0] + (1 - E.lid[0]) * EYE.heavy, L1 = E.lid[1] + (1 - E.lid[1]) * EYE.low, lid = [lerp(L0, 1, bl), L1 * (1 - bl)], rx = 7.3 * ws * (E.wide || 1), ry = 7.9 * (E.wide || 1);
    c.save(); c.translate(x, y); c.rotate(-outer * EYE.tilt);   // outer corner up
    c.save(); c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.clip();
    c.fillStyle = COL.eyeW; c.fillRect(-12, -12, 24, 24); softEllipse(c, 0, -ry + 1, rx, 3.2, 0, '#c9c4c4', .5);      // sclera + upper-lid shadow
    c.save(); c.translate(E.look[0] * 2.8 * ws, E.look[1] * 3); c.scale(ws, 1);
    c.fillStyle = irisGrad(c); c.beginPath(); c.arc(0, 0, 5.8, 0, TAU); c.fill();
    c.fillStyle = '#0c0a0d'; c.beginPath(); c.ellipse(0, 0, 2.7 * E.pupil, 2.8 * E.pupil, 0, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-1.9, -2.1, 1.5 * EYE.hiK, 0, TAU); c.fill(); c.beginPath(); c.arc(1.8, 1.9, .8 * EYE.hiK, 0, TAU); c.fill();    // 2 highlights (v1c: 20% smaller)
    c.restore();
    c.restore(); c.save(); c.beginPath(); c.ellipse(0, 0, rx + 1.2, ry + 1.2, 0, 0, TAU); c.clip();   // v1c: lid skin clipped 1.2 wider than the sclera so no pale anti-alias ring shows around the eye
    c.fillStyle = COL.skin;
    if (lid[0] > 0) c.fillRect(-12, -14, 24, (-ry + 2 * ry * lid[0]) + 14);
    if (lid[1] > 0) { const ly = ry - 2 * ry * lid[1]; c.beginPath(); c.moveTo(-12, 14); c.lineTo(-12, ly + 1); c.quadraticCurveTo(0, ly - 14 * lid[1], 12, ly + 1); c.lineTo(12, 14); c.closePath(); c.fill(); }
    if (E.tear) { const k = E.tear; c.fillStyle = 'rgba(205,230,248,' + (.5 * k) + ')'; c.beginPath(); c.moveTo(-12, 14); c.lineTo(-12, ry * .55); c.quadraticCurveTo(0, ry * .28, 12, ry * .55); c.lineTo(12, 14); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,' + (.9 * k) + ')'; c.beginPath(); c.ellipse(-2.6, ry * .5, 2.8, .9, -.1, 0, TAU); c.fill(); c.beginPath(); c.arc(3.2, ry * .62, .7, 0, TAU); c.fill(); }
    c.restore();
    if (bl > .6) { c.save(); c.globalAlpha = Math.min(1, (bl - .6) * 5); c.fillStyle = COL.skin; c.beginPath(); c.ellipse(0, 0, rx + .9, ry + .9, 0, 0, TAU); c.fill(); c.restore(); }
    c.lineCap = 'round'; c.strokeStyle = '#241a1c';
    c.lineWidth = 2.0; c.beginPath();            // upper lid
    if (lid[0] > 0) { const ly = -ry + 2 * ry * lid[0]; c.moveTo(-rx * .95, ly + .6); c.quadraticCurveTo(0, ly - 1.6 + 4.6 * bl, rx * .95, ly + .6); } else c.ellipse(0, 0, rx, ry, 0, Math.PI * 1.1, Math.PI * 1.9);
    c.stroke();
    const topY = lid[0] > 0 ? -ry + 2 * ry * lid[0] : -ry;      // lid crease above
    c.strokeStyle = COL.skinDk; c.lineWidth = 1.0; c.globalAlpha = .5 * (1 - bl); c.beginPath(); c.moveTo(-rx * .8, topY - 2.6); c.quadraticCurveTo(0, topY - 5.4, rx * .8, topY - 2.6); c.stroke();
    c.globalAlpha = .32 * (1 - bl); c.lineWidth = .9; c.strokeStyle = '#3a2a2c'; c.beginPath();      // thin lower lid line
    { const ly = ry - 2 * ry * Math.max(lid[1], .02); c.moveTo(-rx * .85, ly + 1); c.quadraticCurveTo(0, ly - 14 * Math.max(lid[1], .02), rx * .85, ly + 1); }   // v1c: lower lid always the flatter raised line
    c.stroke(); c.globalAlpha = 1;
    if (E.tear > .5) { c.fillStyle = 'rgba(215,236,250,.95)'; c.strokeStyle = '#8fb0c8'; c.lineWidth = .8; c.beginPath(); c.ellipse(rx * .38, ry + 1.6, 1.5, 2.1, 0, 0, TAU); c.fill(); c.stroke(); }
    { const ly = -ry + 2 * ry * lid[0], ly0 = -ry + 2 * ry * L0; c.save(); c.beginPath(); c.rect(-17, -24, 34, ly0 + 24 - .4); c.clip();   // clip at the OPEN lid line so a blink does not uncover more shade   // v1c: deeper socket - feathered shade between brow and upper lid (skinDk, max ~19% darker than skin), only ABOVE the lid line
      softEllipse(c, 0, Math.min(-5.6, ly0 - 1.2), 9.2 * ws, 4.8, 0, COL.skinDk, .44); c.restore();
      c.strokeStyle = '#241a1c'; c.lineWidth = 2.0; c.lineCap = 'round'; c.beginPath(); c.moveTo(-rx * .95, ly + .6); c.quadraticCurveTo(0, ly - 1.6 + 4.6 * bl, rx * .95, ly + .6); c.stroke(); }   // re-stroke the upper lid over the shade
    c.restore();
    if (E.bags) { c.save(); c.strokeStyle = COL.skinDk; c.lineWidth = 1.0; c.globalAlpha = .42 * Math.min(1, E.bags); c.beginPath(); c.moveTo(x - rx * .9, y + ry + 2.2); c.quadraticCurveTo(x, y + ry + 5, x + rx * .9, y + ry + 2.2); c.stroke();
      c.globalAlpha = .16 * Math.min(1, E.bags); c.fillStyle = COL.skinDk; c.beginPath(); c.ellipse(x, y + ry + 3.2, rx * .95, 2.3, 0, 0, TAU); c.fill(); c.restore(); }
  }
  function brow(c, x, y, inner, arch, os, w) {   // v1c: thicker (+29%), crisp cut head, tapering tail; centreline is the same quadratic as v1b
    const xi = x - os * w * .5, xo = x + os * w * .5, yi = y + inner, yo = y + 1, my = (yi + yo) / 2 - arch * 2.2 - .8, T = EYE.browT;
    const P = u => [(1 - u) * (1 - u) * xi + 2 * u * (1 - u) * x + u * u * xo, (1 - u) * (1 - u) * yi + 2 * u * (1 - u) * my + u * u * yo];
    const th = u => u < .4 ? T : T * (1 - .8 * Math.pow((u - .4) / .6, 1.3));   // full weight over the head 40%, then a long taper to a thin tail
    const top = [], bot = [];
    for (let i = 0; i <= 14; i++) { const u = i / 14, a = P(Math.max(0, u - .02)), b = P(Math.min(1, u + .02)), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d], p = P(u), t = th(u), sgn = n[1] < 0 ? 1 : -1;
      top.push([p[0] + n[0] * t * sgn, p[1] + n[1] * t * sgn]); bot.push([p[0] - n[0] * t * sgn, p[1] - n[1] * t * sgn]); }
    c.fillStyle = COL.brow; c.beginPath(); c.moveTo(top[0][0], top[0][1]); for (const q of top) c.lineTo(q[0], q[1]);
    const tail = P(1); c.quadraticCurveTo(tail[0] + os * 1.2, tail[1], bot[14][0], bot[14][1]); for (let i = 13; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]); c.closePath(); c.fill();
  }
  function face(c, s, E) {
    const dir = s.dir, sg = dir >= 0 ? 1 : -1, fx = dir * 7.5, ey = fy(1) + .6 + (E.pitch || 0) * .6;
    c.save(); c.translate(0, E.pitch || 0);
    const xb = fx - sg * 11, xf = fx + sg * 10.2, wf = 1 - .28 * Math.abs(dir);
    if (E.blush) { c.save(); c.globalAlpha = Math.min(1, E.blush); c.fillStyle = COL.blush; c.beginPath(); c.ellipse(xb - sg, fy(11), 5.2, 3.4, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(xf + sg, fy(11), 5.2 * wf, 3.4, 0, 0, TAU); c.fill(); c.restore(); }
    if (E.pale) { c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(fx, fy(4), 21, 24, 0, 0, TAU); c.fill(); }
    eye(c, xb, ey, 1, E, -sg); eye(c, xf, ey, wf, E, sg);
    brow(c, xb, ey - 3.5 + E.bl[0] + EYE.browDy, E.bl[1], E.bl[2], -sg, 14); brow(c, xf, ey - 3.5 + E.br[0] + EYE.browDy, E.br[1], E.br[2], sg, 14 * wf);
    // nose: mass + shade on the far side from the light + tip highlight + nostril tick (thin)
    const nx = fx + sg * 2.4, ny = ey + 11;
    softEllipse(c, nx + 2.6, ny - 2.5, 2.6, 7, .08, COL.skinSh, .7); softEllipse(c, nx + .8, ny + 1.4, 3.8, 3, 0, COL.skinSh, .5);
    softEllipse(c, nx - 1, ny - .6, 1.7, 1.5, 0, COL.skinHi, .85);
    c.strokeStyle = COL.skinDk; c.lineWidth = 1.0; c.lineCap = 'round'; c.globalAlpha = .75; c.beginPath(); c.moveTo(nx + 3.1, ny - .2); c.quadraticCurveTo(nx + 2.6, ny + 2.8, nx - .6, ny + 2.6); c.stroke(); c.globalAlpha = .3; c.beginPath(); c.moveTo(nx + 2.4, ey + 4); c.lineTo(nx + 2.9, ny - 2); c.stroke(); c.globalAlpha = 1;
    // mouth: one thin line (or small closed-dark oval for shock); symmetrical unless E.m.shift (whole mouth off-centre, never one corner up)
    const m = E.m, my = fy(18.6), mx = fx + sg * 1.5 + (m.shift || 0) * sg;
    softEllipse(c, mx, my + 5.6, m.w * .55 + 1, 2.2, 0, COL.skinSh, .55);      // soft chin-lip shade
    if (m.o > 2.5) { c.fillStyle = COL.mouth; c.strokeStyle = COL.ol; c.lineWidth = 1.4; c.beginPath(); c.ellipse(mx, my + 1, m.w, m.o, 0, 0, TAU); c.fill(); c.stroke();
      if (m.teeth || m.tongue) { c.save(); c.beginPath(); c.ellipse(mx, my + 1, m.w - .7, m.o - .7, 0, 0, TAU); c.clip(); if (m.teeth) { c.fillStyle = '#f3efe6'; c.fillRect(mx - m.w, my + 1 - m.o, 2 * m.w, m.o * .85); } if (m.tongue) { c.fillStyle = '#b5605a'; c.beginPath(); c.ellipse(mx, my + 1 + m.o * .85, m.w * .62, m.o * .62 * m.tongue, 0, 0, TAU); c.fill(); } c.restore(); } }
    else { const e0 = my + (m.c < 0 ? -m.c * 1.5 : 0) * .4, sk = m.sk || 0, yL = e0 + (sg < 0 ? -sk : sk * .15), yR = e0 + (sg > 0 ? -sk : sk * .15);   // v2: m.sk lifts only the facing-side corner (smirk)
      c.strokeStyle = COL.mouth; c.lineWidth = 1.9 + (E.tense || 0) * .25; c.lineCap = 'round'; c.beginPath(); c.moveTo(mx - m.w, yL); c.quadraticCurveTo(mx, my + m.c * 9, mx + m.w, yR); c.stroke(); }
    if (E.sweat) { const sx = fx - sg * 21, sy = fy(-9); c.fillStyle = COL.sweat; c.strokeStyle = COL.ol; c.lineWidth = 1.1; c.beginPath(); c.moveTo(sx, sy - 6); c.quadraticCurveTo(sx + 5, sy + 1, sx, sy + 5); c.quadraticCurveTo(sx - 5, sy + 1, sx, sy - 6); c.fill(); c.stroke(); }
    c.restore();
  }

  /* ---------- public draw ---------- */
  function draw(c, x, y, sc, st) {
    st = st || {}; const s = rig(st), E = getE(st), pr = st.props || {};
    const S2 = (sc || 1) * SZ; c.save(); c.translate(x, y); c.scale(S2, S2); c.lineCap = 'round'; c.lineJoin = 'round';
    const run = list => { if (list) for (const f of (Array.isArray(list) ? list : [list])) f(c, s); };
    const k = n => !(st.dbgSkip && st.dbgSkip.includes(n));   // debug/measurement only: st.dbgSkip = ['legF','armF','body','legN','armN']
    if (k('legF')) drawLeg(c, s, 'F'); run(pr.F); if (k('armF')) drawArm(c, s, 'F', st.handF, false);
    if (k('body')) drawBody(c, s, E); run(pr.mid);
    const thighUp = unit(s.hpN, s.knN)[1] > .55;   // standing/walking: belt over the leg tops; sitting: the near thigh covers the belt
    /* v6b: belt removed */
    if (k('legN')) drawLeg(c, s, 'N'); run(pr.N); if (k('armN')) drawArm(c, s, 'N', st.handN, true); run(pr.top);
    c.restore();
    s.world = p => [x + p[0] * S2, y + p[1] * S2];
    return s;
  }

  /* ---------- pose library ---------- */
  const POSE = {
    stand:       t => ({ t, dir: .55, hNr: [-4, 98], hFr: [3, 98], fN: [-8, -10], fF: [9, -10] }),
    walkPass:    t => ({ t, walk: 1, ph: .25, lean: .02, dir: .6, headTilt: .01 }),
    walkMid:     t => ({ t, walk: 1, ph: .13, lean: .02, dir: .6 }),
    walkContact: t => ({ t, walk: 1, ph: 0, lean: .02, dir: .6 }),
    walkBox:     t => ({ t, walk: 1, ph: .25, lean: -.03, dir: .5, hN: [20, -198], hF: [60, -198], stride: 28 }),
    sitChair:    t => ({ t, sit: 1, hipH: 80, lean: .03, fN: [58, -10], fF: [76, -10], hNr: [34, 90], hFr: [14, 92], dir: .5 }),   // v6b: far hand rests behind the near thigh (v6: [26, 96] poked between the shins)
    sitFloor:    t => ({ t, sit: 1, hipH: 12, lean: -.08, fN: [56, -10], fF: [122, -10], hN: [44, -98], hF: [74, -28], dir: .5 }),
    armRaise:    t => ({ t, hNr: [62, 12], hFr: [3, 98], dir: .55, fN: [-8, -10], fF: [9, -10] }),
    coffee:      t => ({ t, hNr: [40, 58], hFr: [3, 98], dir: .55, fN: [-8, -10], fF: [9, -10] }),
    typing:      t => ({ t, sit: 1, hipH: 80, lean: .09, fN: [58, -10], fF: [76, -10], hN: [52, -154], hF: [72, -154], dir: .45 }),
    mouse:       t => ({ t, sit: 1, hipH: 80, lean: .09, fN: [58, -10], fF: [76, -10], hN: [96, -154], hF: [44, -112], dir: .45 }),
    doc:         t => ({ t, hN: [28, -196], hF: [58, -208], dir: .5, fN: [-8, -10], fF: [9, -10] }),
    phone:       t => ({ t, hNr: [48, 8], hFr: [3, 98], dir: .55, fN: [-8, -10], fF: [9, -10] }),
    wallet:      t => ({ t, hN: [32, -168], hF: [60, -168], dir: .5, fN: [-8, -10], fF: [9, -10] }),
    // ---- v6b additions ----
    standStill:  t => ({ t: .4, dir: .55, hNr: [-4, 98], hFr: [3, 98], fN: [-8, -10], fF: [9, -10] }),   // frozen phase = identical to v5h stand(.4)
    standBreath60: t => ({ t, dir: .55, hNr: [-4, 98], hFr: [3, 98], fN: [-8, -10], fF: [9, -10], breath: 3.84 }),   // OPTION (not default): breathing +60% vs standBreath
    standBreath: t => ({ t, dir: .55, hNr: [-4, 98], hFr: [3, 98], fN: [-8, -10], fF: [9, -10], breath: 2.4 }),
    sipCup:      t => ({ t, hNr: [46, -14], hFr: [3, 98], dir: .55, fN: [-8, -10], fF: [9, -10], headTilt: -.05, headFwd: 1 }),
    sideTurn:    t => ({ t, dir: 1, hNr: [-4, 98], hFr: [3, 98], fN: [-8, -10], fF: [9, -10] }),
    lookUp:      t => ({ t, dir: .55, hNr: [-4, 98], hFr: [3, 98], fN: [-8, -10], fF: [9, -10], pitch: -4, headDrop: 1.5, headFwd: -1.5, headTilt: -.04, look: [0, -.8] }),
    lookDown:    t => ({ t, dir: .55, hNr: [-4, 98], hFr: [3, 98], fN: [-8, -10], fF: [9, -10], pitch: 5, headDrop: 2.5, headFwd: 2, headTilt: .04, look: [0, .9] }),
    handsEmpty:  t => ({ t, dir: .55, hNr: [40, 52], hFr: [44, 56], fN: [-8, -10], fF: [9, -10] }),
    holdGlass:   t => ({ t, dir: .55, hNr: [38, 60], hFr: [3, 98], fN: [-8, -10], fF: [9, -10] })   // Pakin v1: glass held at chest height
  };
  const HANDS = { stand: ['relax', 'relax'], walkPass: ['relax', 'relax'], walkMid: ['relax', 'relax'], walkContact: ['relax', 'relax'], walkBox: ['flat', 'flat'], sitChair: ['relax', 'relax'], sitFloor: ['relax', 'relax'], armRaise: ['open', 'relax'], coffee: ['grip', 'relax'], standStill: ['relax', 'relax'], standBreath: ['relax', 'relax'], standBreath60: ['relax', 'relax'], sipCup: ['grip', 'relax'], sideTurn: ['relax', 'relax'], lookUp: ['relax', 'relax'], lookDown: ['relax', 'relax'], handsEmpty: ['open', 'open'], holdGlass: ['grip', 'relax'], walk: ['relax', 'relax'], typing: ['type', 'type'], mouse: ['mouse', 'type'], doc: ['pinch', 'pinch'], phone: ['grip', 'relax'], wallet: ['flat', 'flat'] };

  root.PAKIN2 = { EYE, headPathDbg: headPath, fyDbg: fy, SZ, OLK, hairMaskA, MOUTH, EXPR_NAMES6, draw, rig, ik2, COL, SUB_COLOR, LEN, JOINTS, EXPR, EXPR_NAMES, exprMix, POSE, HANDS, handGeom, armGeom, legGeom, footCycle, VERSION: 'pakin-v2', HAIR_NAMES: ['A'] };
  // LOCKED default: PAKIN = the approved locked build (design v1c + v2 full set; walk armSwing 15 / armLift 7 / lift 28). Older globals stay for history.
  root.PAKIN = Object.assign(root.PAKIN2, { LOCKED: 'v1c design / v2 set' });
})(typeof window !== 'undefined' ? window : globalThis);
