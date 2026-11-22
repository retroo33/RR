/* MEENA (มีนา) v2 — S07 mini set. DESIGN = v1 (LOCKED, geometry/colours/outline untouched; meena_v1.js stays as is). v2 only ADDS poses, expressions, props hooks.
   (v1 header follows.) MEENA (มีนา) v1 — NO WAY BUT UP: kind coffee-shop staff (S07 only).
   Built from a copy of the locked natee/natee_v6b.js (Natee files untouched). Same interface: MEENA1.draw(ctx, x, y, sc, state), MEENA1.rig(state).
   Same 2.5D method: rig + two-bone IK, union-of-capsules with an outline pass then a fill pass (no seams at shoulder/elbow/wrist/hip/knee/ankle).
   Size: uniform SZ = 0.93 vs Natee (line weights divided by SZ so outlines keep Natee's pixel weight); shoulders a further x0.968 (=> ~x0.90).
   Light: ONE key light from the upper-left in world space (offset LT). */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const ss = u => u * u * (3 - 2 * u);
  const COL = {
    skin: '#f0c4a3', skinSh: '#d8a283', skinDk: '#ab7058', skinHi: '#fad9be',
    shirt: '#d6a23a', shirtSh: '#b5832a', shirtHi: '#e9c063', shirtLn: '#86591c', shirtF: '#c39433', shirtFSh: '#a37424',   // mustard long-sleeve top
    apron: '#4b3427', apronSh: '#37251b', apronHi: '#634738', apronLn: '#2a1b14', tie: '#55392b',                         // dark-brown half apron (waist tie only)
    cream: '#f3e9d3', creamSh: '#d9cdb0',
    pants: '#3a3c42', pantsF: '#303237', pantsSh: '#26282d', pantsHi: '#52555d',                                         // dark-grey trousers
    shoe: '#dedad2', shoeF: '#cfcac1', shoeSh: '#b7b1a6', shoeHi: '#f1eee8', shoeLn: '#8e877b', sole: '#f6f3ec', soleLn: '#bdb6a9', sock: '#e6e0d4',   // plain light sneakers
    hair: '#141319', hairLn: '#2b2a36', ol: '#1c2232', ln: '#47322b',
    eyeW: '#fbf8f2', irisA: '#2a1d17', irisB: '#6e4c38', mouth: '#9a4a45', lip: 'rgba(205,120,110,.22)', blush: 'rgba(230,128,112,.26)', sweat: '#cfe7f6'
  };
  const SUB_COLOR = '#E8B53A';      // mustard yellow (provisional until approval; differs from Natee #9FD3F5 and Pakin #C8643C)
  const SZ = 0.93;                  // Meena body size vs Natee (uniform); outline weights are divided by SZ so they keep Natee's pixel weight
  const SHK = 0.968;                // extra shoulder narrowing: 0.93 x 0.968 = 0.90 of Natee's shoulder width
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
    const s = { fw, dir, t, sp, wk, la, ht, hip, neck, head, r: 28, hair: 'M', hsc: p.headScale || 1, hs: (hs[0] + hs[1]) / 2 * wk };
    s.shN = [neck[0] - fw * 42 * SHK * wk * nx, neck[1] + 19 - br * .3];
    s.shF = [neck[0] + fw * 31.5 * SHK * wk * nx, neck[1] + 19 - br * .3];
    s.hpN = [hip[0] - fw * hs[0] * wk, hip[1]]; s.hpF = [hip[0] + fw * hs[1] * wk, hip[1]];
    let fN = p.fN, fF = p.fF, thN = p.faN || 0, thF = p.faF || 0;
    if (walk) {
      const LF = p.lift === undefined ? 16 : p.lift, a = footCycle(ph, S, LF), b = footCycle(ph + .5, S, LF);   // Meena v1: lighter steps, swing-foot lift 16 (Natee/Pakin 28)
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
    const sg = -fw, P = (o, m) => [wr[0] + (u[0] * o + n[0] * m) * .76, wr[1] + (u[1] * o + n[1] * m) * .76];
    const H = .76, parts = [[P(2, 0), 7.2 * H, P(16, 0), 7.9 * H]], lines = [];   // Meena: slender hand (Natee .83)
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
    const cuff = add(el, u, LEN.fa * .84), H = handGeom(wr, u, kind || 'relax', fw);
    const skin = [[el, 5.6, wr, 3.9]].concat(H.parts);
    const sleeve = [[sh, 8.3, el, 6.9], [el, 6.9, cuff, 5.9]];   // long sleeve: shoulder -> elbow -> just above the wrist (one continuous tube)
    const inner = unit(el, [(sh[0] + wr[0]) / 2, (sh[1] + wr[1]) / 2]);
    return { skin, sleeve, cuff, mid: cuff, u, nrm, H, inner, sh, el, wr };
  }
  function drawArm(c, s, side, kind, near) {
    const A = armGeom(s, side, kind), far = side === 'F', shirt = far ? COL.shirtF : COL.shirt, shirtSh = far ? COL.shirtFSh : COL.shirtSh, shirtHiC = far ? COL.shirt : COL.shirtHi;
    fillParts(c, A.skin.concat(A.sleeve), COL.ol, O);
    shadeParts(c, A.skin, COL.skin, COL.skinSh);
    c.save(); c.lineCap = 'round'; c.strokeStyle = COL.skinDk; c.globalAlpha = .45; c.lineWidth = .8;
    if (!(HK[kind || 'relax'] || HK.relax).c1.every(v => v > .8)) for (const L of A.H.lines) { c.beginPath(); c.moveTo(L[0][0], L[0][1]); c.lineTo(L[1][0], L[1][1]); c.stroke(); }
    const th = A.H.thumb; c.beginPath(); c.moveTo(th[0][0] - A.H.n[0] * 2.5, th[0][1] - A.H.n[1] * 2.5); c.lineTo(th[1][0] - A.H.n[0] * 2.2, th[1][1] - A.H.n[1] * 2.2); c.stroke();
    c.restore();
    // soft shade on the wrist just under the cuff (shape, not a line)
    c.save(); unionPath(c, A.skin); c.clip(); softEllipse(c, add(A.cuff, A.u, 3)[0], add(A.cuff, A.u, 3)[1], 5.6, 2.2, Math.atan2(A.nrm[1], A.nrm[0]), COL.skinDk, .3); c.restore();
    shadeParts(c, A.sleeve, shirt, shirtSh);
    c.save(); unionPath(c, A.sleeve); c.clip();
    const bend = Math.abs(A.u[0] * unit(A.sh, A.el)[1] - A.u[1] * unit(A.sh, A.el)[0]);
    if (bend > .08) { softEllipse(c, A.el[0] + A.inner[0] * 5, A.el[1] + A.inner[1] * 5, 3.4 + bend * 3.6, 2.4 + bend * 4.4, Math.atan2(A.inner[1], A.inner[0]) + 1.57, shirtSh, Math.min(.7, bend * 1.25));
      softEllipse(c, A.el[0] - A.inner[0] * 4, A.el[1] - A.inner[1] * 4, 3.4, 2.4, 0, shirtHiC, Math.min(.45, bend * .8)); }
    if (bend > .1) {   // elbow creases: short soft folds at the inner crook (none when the arm is straight)
      const nC = bend > .45 ? 3 : 2, al = .34 + .36 * Math.min(1, bend * 1.3);
      for (let i = 0; i < nC; i++) { const off = (i - (nC - 1) / 2) * 3.3, b0 = add(add(A.el, A.inner, 5.4 - (i % 2) * .8), A.u, off), b1 = add(b0, A.inner, -(2.6 + bend * 4.8)), mid2 = add(add(b0, A.inner, -1.4), A.u, 1);
        c.save(); c.lineCap = 'round'; c.strokeStyle = COL.shirtLn; c.globalAlpha = al; c.lineWidth = .9; c.beginPath(); c.moveTo(b0[0], b0[1]); c.quadraticCurveTo(mid2[0], mid2[1], b1[0], b1[1]); c.stroke(); c.restore(); } }
    softEllipse(c, A.sh[0] + A.inner[0] * 3 + 1.2, A.sh[1] + 11, 2.5, 6.4, 0, shirtSh, .22);
    // forearm: two faint drape folds (sleeve is loose near the cuff)
    for (const [t, sd] of [[.45, 1], [.68, -1]]) { const q = add(A.el, A.u, LEN.fa * t), q0 = add(q, A.nrm, sd * 5.2), q1 = add(add(q0, A.nrm, -sd * 3.2), A.u, 2.4); line(c, q0, q1, COL.shirtLn, .8, .32); }
    c.restore();
    // cuff: a narrow band at the sleeve end (fabric edge near the wrist, not on the joint)
    const cb = add(A.cuff, A.u, -3.2), w0 = 6.2;
    c.save(); unionPath(c, A.sleeve); c.clip(); c.lineCap = 'butt'; c.strokeStyle = shirtSh; c.globalAlpha = .55; c.lineWidth = 1.1; c.beginPath(); c.moveTo(cb[0] + A.nrm[0] * 8, cb[1] + A.nrm[1] * 8); c.lineTo(cb[0] - A.nrm[0] * 8, cb[1] - A.nrm[1] * 8); c.stroke(); c.restore();
    if (near) {   // shoulder patch: erases the arm-start outline arc where it overlaps the torso (seamless shoulder)
      c.save(); torsoPath(c, s); c.clip(); c.fillStyle = shirt; c.beginPath(); c.arc(A.sh[0], A.sh[1], 8.0, 0, TAU); c.fill();
      const d0 = unit(A.sh, A.el), raise = clamp(1 - d0[1], 0, 1), fw2 = s.fw, P0 = [A.sh[0] + fw2 * 7, A.sh[1] + 17];
      for (let i = 0; i < 2; i++) { const a0 = [P0[0] + fw2 * i * .9, P0[1] + i * 3.6], a1 = [a0[0] + fw2 * (5.6 + i * 1.2), a0[1] + 2.6 + raise * 3.2]; line(c, a0, a1, COL.shirtLn, .85, .2 + .3 * raise); }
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
  function shoeFill(c, s, side) {   // Meena: plain light canvas sneaker (no logo, no stripes), white sole
    const P = shoePaths(), far = side === 'F';
    shoeXf(c, s, side, () => {
      c.fillStyle = COL.sole; c.fill(P.sole);
      c.strokeStyle = COL.soleLn; c.lineWidth = 1; c.beginPath(); c.moveTo(-10.5, 7.6); c.lineTo(30, 7.6); c.stroke();
      c.save(); c.clip(P.upper); c.fillStyle = COL.shoeSh; c.fill(P.upper);
      c.translate(LT[0] * .8, LT[1] * .8); c.fillStyle = far ? COL.shoeF : COL.shoe; c.fill(P.upper); c.restore();
      c.save(); c.clip(P.upper); c.fillStyle = COL.shoeHi; c.globalAlpha = .7; c.translate(LT[0] * .6, LT[1] * .6); c.fill(P.toe); c.globalAlpha = 1; c.restore();
      c.fillStyle = COL.shoeSh; c.globalAlpha = .6; c.fill(P.heel); c.globalAlpha = 1;
      c.fillStyle = COL.shoeSh; c.fill(P.tongue);
      c.strokeStyle = COL.shoeLn; c.lineWidth = 1; c.globalAlpha = .7; c.beginPath(); c.moveTo(19, -3.2); c.quadraticCurveTo(20.8, 1.2, 19.8, 5.2); c.stroke(); c.globalAlpha = 1;
      c.strokeStyle = COL.shoeLn; c.lineWidth = 2.2; c.lineCap = 'round'; c.stroke(P.rim);
      for (let i = 0; i < 3; i++) { const t = .18 + i * .3, px = lerp(10.5, 17.6, t), py = lerp(-6.2, -3.6, t); line(c, [px - 2, py - 1.4], [px + 1.1, py + 2.2], COL.shoeLn, 1.2, .8); }
      softEllipse(c, 22, -1, 3.2, 1.4, -.4, '#fff', .2);
    });
  }

  /* ---------- legs ---------- */
  function legGeom(s, side) {
    const hp = s['hp' + side], kn = s['kn' + side], an = s['an' + side], ds = unit(an, kn), hem = add(an, ds, 24);
    return { hp, kn, an, ds, hem, trou: [[hp, 15.8, kn, 11.8], [kn, 11.8, hem, 9.3]] };   // Meena: slim straight-leg trousers
  }
  function drawLeg(c, s, side) {
    const G = legGeom(s, side), far = side === 'F', base = far ? COL.pantsF : COL.pants, fw = s.fw;
    const upright = unit(G.hp, G.kn)[1] > .55;   // thigh hangs down: keep its top cap from overlapping the shirt hem
    c.save();
    if (upright) {   // v6b (no belt): the leg never paints over the shirt - clip out the torso silhouette so the shirt hem stays one clean line and the thigh top tucks under it
      c.beginPath(); c.rect(-4000, s.hip[1] - 14, 8000, 8000); c.clip();
      c.beginPath(); c.rect(-4000, -4000, 8000, 8000); torsoPath(c, s, true); c.clip('evenodd');
    }
    const sock = [[add(G.an, G.ds, 20), 5.6, add(G.an, [0, 1], 0), 5.3]];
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
      for (let i = 0; i < 3; i++) { const b0 = add(add(G.kn, inner, 8.4 - (i % 2) * .9), t1, (i - 1) * 4.4), b1 = add(b0, inner, -(3.5 + bend * 8)), m2 = add(add(b0, inner, -1.4), t1, 1); c.save(); c.lineCap = 'round'; c.strokeStyle = '#141722'; c.globalAlpha = al; c.lineWidth = 1; c.beginPath(); c.moveTo(b0[0], b0[1]); c.quadraticCurveTo(m2[0], m2[1], b1[0], b1[1]); c.stroke(); c.restore(); line(c, add(b0, t1, 1.6), add(b1, t1, 1.6), COL.pantsHi, 1, .22 + al * .3); } }
    { const t1 = unit(G.hp, G.kn), hangT = t1[1], flexH = clamp((.8 - hangT) / .55, 0, 1);   // thigh creases near the hip when the thigh is flexed (sitting / swing leg)
      if (flexH > .05) { let nT = [-t1[1], t1[0]]; if (nT[1] > 0) nT = [-nT[0], -nT[1]];
        for (let i = 0; i < 3; i++) { const b0 = add(add(G.hp, t1, 15 + i * 5.2), nT, 11.6), b1 = add(add(b0, nT, -(5 + flexH * 3)), t1, 2.2); line(c, b0, b1, '#141722', 1, .18 + .35 * flexH); line(c, add(b0, t1, 1.6), add(b1, t1, 1.6), COL.pantsHi, 1, .2); } } }
    // hem pooling at the ankle (2 stacked folds)
    const nr = [-G.ds[1], G.ds[0]];
    for (const [o, w, col, al, lw] of [[3.6, 8.0, COL.pantsSh, .7, 2.8], [-1.6, 8.6, COL.pantsHi, .55, 2.2]]) { const pt = add(G.hem, G.ds, o); line(c, add(pt, nr, w), add(pt, nr, -w), col, lw, al); }
    { const nr2 = [-G.ds[1], G.ds[0]];   // 3 short wrinkles at the trouser hem edges
      for (let i = 0; i < 3; i++) { const sd = i % 2 ? 1 : -1, st0 = add(add(G.hem, G.ds, -5 + i * 3.4), nr2, sd * 8.1), st1 = add(add(st0, nr2, -sd * 4.6), G.ds, -1.2); line(c, st0, st1, '#141722', 1, .38); line(c, add(st0, G.ds, 1.4), add(st1, G.ds, 1.4), COL.pantsHi, 1, .24); } }
    c.restore();
    // hip patch (erases thigh-start outline arc inside the pelvis => seamless hip)
    c.save(); unionPath(c, pelvisParts(s)); c.clip(); c.fillStyle = base; c.beginPath(); c.arc(G.hp[0], G.hp[1], 18.4, 0, TAU); c.fill(); c.restore();
    // side pocket slit on the near leg, thin
    c.restore();
    if (upright) {   // v6b: restore the shirt-hem outline where the thigh top was drawn right below it (outer half only, same weight as the body outline)
      c.save(); c.beginPath(); c.rect(-4000, s.hip[1] - 14, 8000, 8000); c.clip(); c.beginPath(); c.rect(-4000, -4000, 8000, 8000); torsoPath(c, s, true); c.clip('evenodd');
      c.strokeStyle = COL.ol; c.lineWidth = 2 * O; c.lineJoin = 'round'; torsoPath(c, s); c.stroke(); c.restore(); }
    /* Meena: no pocket slit (the apron covers the front of the hips) */
  }
  function capSub0(c, a, ra, b, rb) { c.beginPath(); capSub(c, a, ra, b, rb); }

  /* ---------- torso ---------- */
  function torsoPts(s) {
    const fw = s.fw, sN = s.shN, sF = s.shF, h = s.hip, nk = s.neck;
    const wk = s.wk, mixp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    // Meena: slim frame. Chest corner -> waist is a gentle bow, narrow waist, hem just below the waist line (top hangs over the trousers)
    const cN = [sN[0] + fw * 2.5, sN[1] + 28], cF = [sF[0] - fw * 2, sF[1] + 28], wN = [h[0] - fw * 25.5 * wk, h[1] - 22], wF = [h[0] + fw * 22.5 * wk, h[1] - 22];
    const mN = mixp(cN, wN, .5), mF = mixp(cF, wF, .5), q1N = mixp(cN, wN, .28), q1F = mixp(cF, wF, .28);
    return [
      [nk[0] - fw * 7.8, nk[1] + 1], [nk[0] - fw * 20 * wk, nk[1] + 8], [sN[0] - fw * 2, sN[1] - 7.5], cN,
      [q1N[0] - fw * 2, q1N[1]], [mN[0] - fw * 1.2, mN[1]], wN, [h[0] - fw * 26.5 * wk, h[1] - 6.5], [h[0] + fw * 23.5 * wk, h[1] - 6.5], wF,
      [mF[0] + fw * 1.2, mF[1]], [q1F[0] + fw * 2, q1F[1]], cF, [sF[0] + fw * 2, sF[1] - 7.5], [nk[0] + fw * 13 * wk, nk[1] + 6], [nk[0] + fw * 7.8, nk[1] + 1]];
  }
  function torsoPath(c, s, keep) { smoothPoly(c, torsoPts(s), keep); }
  function torsoFrame(c, s, fn) { // local frame on the chest: origin = neck base, x across (toward facing), y along the torso (down)
    c.save(); c.translate(s.neck[0] + s.dir * 3, s.neck[1] + 5); c.rotate(s.la); fn(); c.restore();
  }
  function pelvisParts(s) { return [[[s.hip[0] - s.fw * s.hs * .55, s.hip[1] + 1], 15.8, [s.hip[0] + s.fw * s.hs * .55, s.hip[1] + 1], 15.8]]; }
  const neckParts = s => [[[s.neck[0], s.neck[1] + 6], 7.6, [s.head[0], s.head[1] + 8], 7.1]];
  const headXf = (c, s) => { c.translate(s.head[0], s.head[1]); c.rotate(s.ht); c.scale(s.hsc, s.hsc); };
  function drawBody(c, s, E, dbg) {
    const fw = s.fw, sg = s.dir >= 0 ? 1 : -1, hip = s.hip;
    const pel = pelvisParts(s), neckP = neckParts(s);
    // --- back hair (shoulder-length mass behind the neck/shoulders): own outline + 3 tones; the body is drawn over it ---
    if (!dbg.noBackHair) { c.save(); headXf(c, s); hairBack(c, s); c.restore(); }
    // --- outline pass: one silhouette, no inner lines ---
    fillParts(c, pel, COL.ol, O);
    c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = COL.ol; torsoPath(c, s); c.lineWidth = 2 * O; c.stroke(); c.fill();
    fillParts(c, neckP, COL.ol, O);
    c.save(); headXf(c, s);
    c.fillStyle = c.strokeStyle = COL.ol; headPath(c, s); c.lineWidth = FO_W(); c.stroke(); c.fill();
    if (!dbg.noHair) { c.save(); hstretch(c); capPath(c, s); c.lineWidth = HO_W(); c.stroke(); c.restore(); } c.restore();
    shadeParts(c, pel, COL.pants, COL.pantsSh);
    // --- neck: soft gradient on the screen-right edge + soft under-chin shade (no hard strip) ---
    { const sh = rgb(COL.skinSh), ax = (s.neck[0] + s.head[0]) / 2;
      c.save(); unionPath(c, neckP); c.clip(); c.fillStyle = COL.skin; c.fillRect(ax - 14, s.head[1], 28, s.neck[1] - s.head[1] + 24);
      const g = c.createLinearGradient(ax - 1, 0, ax + 8, 0); g.addColorStop(0, 'rgba(' + sh + ',0)'); g.addColorStop(.55, 'rgba(' + sh + ',.4)'); g.addColorStop(1, 'rgba(' + sh + ',.75)'); c.fillStyle = g; c.fillRect(ax - 14, s.head[1], 28, s.neck[1] - s.head[1] + 24);
      softEllipse(c, s.head[0] + s.dir * 4, s.head[1] + 30.5, 13, 6.5, 0, COL.skinSh, .7); c.restore(); }
    // --- top (mustard long-sleeve) ---
    c.save(); torsoPath(c, s); c.fillStyle = COL.shirtSh; c.fill(); c.clip();
    c.translate(LT[0] * 1.1, LT[1] * 1.1); torsoPath(c, s); c.fillStyle = COL.shirt; c.fill(); c.translate(-LT[0] * 1.1, -LT[1] * 1.1);
    softEllipse(c, s.shN[0] + fw * 10, s.shN[1] + 21, 3, 12, -.1 * fw, COL.shirtSh, .36);
    softEllipse(c, s.shF[0] - fw * 3, s.shF[1] + 34, 3.6, 16, .08 * fw, COL.shirtSh, .28);
    softEllipse(c, hip[0] - fw * 2, hip[1] - 9, 24 * s.wk, 3.6, 0, COL.shirtSh, .4);
    c.restore();
    { const flex = s.sit ? 1 : Math.min(1, Math.abs(s.la) * 9), hy = hip[1] - 6.5;   // hem creases (short, soft)
      for (const [x, side] of [[-23, 1], [-17, 1], [18, -1]]) { const xx = hip[0] + fw * x * s.wk, up = 4.4 + flex * 4 + (side > 0 ? 0 : -1);
        line(c, [xx, hy - .6], [xx + fw * side * 2.4, hy - up], COL.shirtLn, .85, .26 + .36 * flex); line(c, [xx + 1.4, hy - .6], [xx + 1.4 + fw * side * 2.4, hy - up + 1], COL.shirtHi, 1, .4); } }
    // --- neckline: plain shallow scoop (one clean curve), no collar, no buttons, no pocket ---
    torsoFrame(c, s, () => {
      const xv = -s.dir * 3, sh = rgb(COL.skinSh);
      c.fillStyle = COL.skin; c.beginPath(); c.moveTo(xv - 8.4, -4.4); c.quadraticCurveTo(xv - 6, 4.6, .6, 5); c.quadraticCurveTo(xv + 6.6, 4.6, xv + 8.4, -4.4); c.closePath(); c.fill();
      { const g = c.createLinearGradient(xv - 1, 0, xv + 8.4, 0); g.addColorStop(0, 'rgba(' + sh + ',0)'); g.addColorStop(.55, 'rgba(' + sh + ',.4)'); g.addColorStop(1, 'rgba(' + sh + ',.75)');
        c.save(); c.clip(); c.fillStyle = g; c.fillRect(xv - 12, -6, 24, 14); c.restore(); }   // the neck's soft edge shade simply continues into the neckline (one gradient, no stepped bands)
      softEllipse(c, xv + 1, -1.5, 6, 3.4, 0, COL.skinSh, .45);
      c.lineCap = 'round'; c.strokeStyle = COL.shirtSh; c.lineWidth = 1.2; c.globalAlpha = .9; c.beginPath(); c.moveTo(xv - 8.6, -4.4); c.quadraticCurveTo(xv - 6.2, 4.9, .6, 5.2); c.quadraticCurveTo(xv + 6.8, 4.9, xv + 8.6, -4.4); c.stroke(); c.globalAlpha = 1;   // plain neckline edge (same fabric, no binding stripe)
    });
    // --- head ---
    c.save(); headXf(c, s);
    headPath(c, s); c.strokeStyle = COL.ol; c.lineWidth = FO_W(); c.lineJoin = 'round'; c.stroke();
    headPath(c, s); c.fillStyle = COL.skinSh; c.fill();
    c.save(); headPath(c, s); c.clip(); c.translate(LT[0] * .9, LT[1] * .9); headPath(c, s); c.fillStyle = COL.skin; c.fill(); c.translate(-LT[0] * .9, -LT[1] * .9);
    c.strokeStyle = COL.skinDk; c.lineWidth = 1.1; c.globalAlpha = .26; c.beginPath(); c.moveTo(sg * 21.5, fy(8)); c.quadraticCurveTo(sg * 17 + s.dir * 4, fy(21), s.dir * 4.5 + sg * 6, fy(27)); c.stroke(); c.globalAlpha = 1;   // soft jaw definition (thin, faint)
    softEllipse(c, s.dir * 5.5 + 2, fy(26.5), 6, 2.2, 0, COL.skinHi, .45);
    c.restore();
    if (!dbg.noHair) { capShadow(c, s); c.save(); hstretch(c); hairCap(c, s); c.restore(); }
    earOver(c, s, dbg.noHair);             // the visible ear sits ON the tucked hair (hair passes behind it)
    face(c, s, E);
    if (!dbg.noHair) { c.save(); hstretch(c); hairFrontLock(c, s); c.restore(); }
    c.restore();
  }

  /* ---------- apron: half apron tied at the waist (no neck strap). Panel covers the front of the hips/thighs; thin waist tie + knot at the back ---------- */
  function apronGeom(s) {
    const fw = s.fw, h = s.hip, wk = s.wk, ty = h[1] - 15;
    const kN = [lerp(s.hpN[0], s.knN[0], .76), lerp(s.hpN[1], s.knN[1], .76)], kF = [lerp(s.hpF[0], s.knF[0], .76), lerp(s.hpF[1], s.knF[1], .76)];
    const front = fw * kN[0] >= fw * kF[0] ? kN : kF, cx = lerp((kN[0] + kF[0]) / 2, front[0], .22), by = Math.min(kN[1], kF[1]) + 4;
    const tN = [h[0] - fw * 22 * wk, ty], tF = [h[0] + fw * 19 * wk, ty], bN = [cx - fw * 22, by + 1.5], bF = [cx + fw * 19, by - 1];
    return { ty, tN, tF, bN, bF, sN: [h[0] - fw * 25 * wk, h[1] + 4], sF: [h[0] + fw * 22 * wk, h[1] + 4], bM: [(bN[0] + bF[0]) / 2, (bN[1] + bF[1]) / 2 + 2.6] };
  }
  function apronPath(c, A) { c.beginPath(); c.moveTo(A.tN[0], A.tN[1]); c.quadraticCurveTo(A.sN[0], A.sN[1], A.bN[0], A.bN[1]); c.quadraticCurveTo(A.bM[0], A.bM[1], A.bF[0], A.bF[1]); c.quadraticCurveTo(A.sF[0], A.sF[1], A.tF[0], A.tF[1]); c.closePath(); }
  function drawApron(c, s) {
    const A = apronGeom(s), fw = s.fw, h = s.hip, wk = s.wk;
    // tie ends at the back of the near hip (behind the panel edge)
    const kx = h[0] - fw * 25.5 * wk, ky = A.ty, tails = [[[kx, ky + 1], [kx - fw * 5, ky + 10], [kx - fw * 4, ky + 19], 2.2], [[kx, ky + 1], [kx - fw * 1, ky + 9], [kx + fw * 1.5, ky + 16], 1.9]];
    for (const [a, m, b, t] of tails) { c.fillStyle = COL.ol; lens(c, a, m, b, t + O * .9); c.fill(); }
    for (const [a, m, b, t] of tails) { c.fillStyle = COL.apronSh; lens(c, a, m, b, t); c.fill(); }
    c.lineJoin = 'round'; c.lineCap = 'butt'; c.strokeStyle = c.fillStyle = COL.ol; apronPath(c, A); c.fill(); c.beginPath(); c.moveTo(A.tN[0], A.tN[1]); c.quadraticCurveTo(A.sN[0], A.sN[1], A.bN[0], A.bN[1]); c.quadraticCurveTo(A.bM[0], A.bM[1], A.bF[0], A.bF[1]); c.quadraticCurveTo(A.sF[0], A.sF[1], A.tF[0], A.tF[1]); c.lineWidth = 2 * O; c.stroke(); c.lineCap = 'round';   // top edge is not stroked: it sits under the waist tie
    c.save(); apronPath(c, A); c.fillStyle = COL.apronSh; c.fill(); c.clip(); c.translate(LT[0] * 1.1, LT[1] * 1.1); apronPath(c, A); c.fillStyle = COL.apron; c.fill(); c.translate(-LT[0] * 1.1, -LT[1] * 1.1);
    const ml = [lerp(A.tN[0], A.tF[0], .38), A.ty], mb = [lerp(A.bN[0], A.bF[0], .4), A.bM[1]];   // two soft vertical drape folds (shapes, not lines)
    softEllipse(c, lerp(ml[0], mb[0], .6), lerp(ml[1], mb[1], .6), 2.6, 16, 0, COL.apronSh, .55); softEllipse(c, lerp(ml[0], mb[0], .6) - fw * 3, lerp(ml[1], mb[1], .55), 2, 13, 0, COL.apronHi, .35);
    softEllipse(c, lerp(A.tN[0], A.tF[0], .78), A.ty + 26, 2.2, 13, 0, COL.apronSh, .4);
    c.restore();
    c.save(); apronPath(c, A); c.clip(); c.strokeStyle = COL.apronHi; c.globalAlpha = .55; c.lineWidth = .9; c.setLineDash([2.2, 2]);   // hem stitch
    c.beginPath(); c.moveTo(A.bN[0] + fw * 2, A.bN[1] - 3.2); c.quadraticCurveTo(A.bM[0], A.bM[1] - 3.2, A.bF[0] - fw * 2, A.bF[1] - 3.2); c.stroke(); c.restore();
    // waist tie: thin band across the waist, clipped to the body silhouette (wraps around), knot at the back
    c.save(); torsoPath(c, s); c.clip();   // the torso silhouette covers the whole band height (hem is 8.5 units below the band)
    c.translate(h[0], A.ty); c.rotate(s.la); c.fillStyle = COL.ol; c.fillRect(-40, -2.9, 80, 5.8); c.fillStyle = COL.tie; c.fillRect(-40, -2.1, 80, 4.2); c.fillStyle = COL.apronHi; c.globalAlpha = .6; c.fillRect(-40, -2.1, 80, 1); c.restore();
    c.fillStyle = COL.ol; c.beginPath(); c.ellipse(kx, ky, 3.4 + O * .9, 2.8 + O * .9, 0, 0, TAU); c.fill(); c.fillStyle = COL.tie; c.beginPath(); c.ellipse(kx, ky, 3.4, 2.8, 0, 0, TAU); c.fill();
    softEllipse(c, kx - 1, ky - 1, 1.6, 1.1, 0, COL.apronHi, .6);
  }

  const FK = 1.09, FY = 2, fy = y => FY + (y - FY) * FK;   // face stretched vertically (oval), width unchanged (same as Natee v6b)
  const hstretch = c => { c.translate(0, FY); c.scale(1, FK); c.translate(0, -FY); };
  const FW = 23.6, EAR = [23.2, 4.4, 5.3, 7.6];   // Meena: slender face (Natee half-width 26), smaller ear
  function headPath(c, s) { const ch = s.dir * 4.2, Y = fy; c.beginPath(); c.moveTo(0, Y(-29)); c.bezierCurveTo(15, Y(-29), FW, Y(-18), FW, Y(-5)); c.bezierCurveTo(FW, Y(9), 16.5, Y(21), ch + 6.8, Y(27.8)); c.quadraticCurveTo(ch, Y(31.8), ch - 6.8, Y(27.8)); c.bezierCurveTo(-16.5, Y(21), -FW, Y(9), -FW, Y(-5)); c.bezierCurveTo(-FW, Y(-18), -15, Y(-29), 0, Y(-29)); c.closePath(); }

  /* ---------- hair: black, shoulder length, worn loose, tucked behind the visible (back-side) ear.
     Local coords are for a right-facing head (x+ = facing side) and mirrored by sg; tone highlights are weighted in SCREEN space so the key light stays upper-left.
     4 lock groups: (1) crown sweep over the top, (2) soft side-swept fringe, (3) tucked side + back fall behind the ear, (4) face-side fall beside the cheek. ---------- */
  const HC = { base: '#17161e', mid: '#35343f', groove: '#08080c', hi: [150, 160, 192] };
  const lens = (c, a, m, b, t) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0] + nx * t, m[1] + ny * t, b[0], b[1]); c.quadraticCurveTo(m[0] - nx * t, m[1] - ny * t, a[0], a[1]); c.closePath(); };
  const BACK = [[-3, -40.5], [-22, -37], [-31.5, -22], [-31, 2], [-30.5, 24], [-32.6, 40], [-31.4, 48.5], [-25, 50.5], [-16, 48], [0, 48.5], [14, 47.5], [22.5, 49.5], [29.2, 44], [28.6, 28], [28.8, 8], [28, -14], [21.5, -32], [10, -40]];
  const CAP = d => [[-24.6, 2.5], [-27.5, -14], [-22, -33.5], [-6, -40.8], [10, -40], [22.5, -31], [26.2, -16], [25.2, -6.5],
    /* hairline (fringe edge) from the face-side temple across the forehead to the part side */ [22 + d * .2, -13], [14 + d, -19.6], [4 + d, -22.6], [-6 + d * .6, -23], [-14, -20.2], [-19.5, -13.6], [-22, -5]];
  const MID_BACK = [[[-27, -18], [-33.5, 12], [-31, 48], 5.4], [[-23, 4], [-27.5, 28], [-22, 49], 4.6], [[-14, 18], [-14, 34], [-8, 48], 4.2], [[24.5, -14], [30, 14], [27.5, 46], 4], [[18, 16], [19, 32], [14, 47], 3.8]];
  const MID_CAP = [[[-6, -40], [-22, -34], [-25.5, -4], 5.4], [[-4, -39], [10, -40.5], [24.5, -18], 6.8], [[-8, -31], [6, -28.5], [22.5, -12], 5], [[-7, -38], [-14, -30], [-18, -15], 3]];
  const HI_CAP = [[[-3, -37.5], [-17, -33], [-23, -12], 2.4], [[-3, -37], [8, -38.2], [20, -25], 2.8], [[-6, -30.5], [5, -29], [16, -20], 1.6]];
  const HI_BACK = [[[-28.5, -6], [-31.8, 14], [-29.8, 36], 1.8], [[26, 0], [28.8, 18], [27, 36], 1.3]];
  const TUCK = [[-14.5, -16.5], [-27, -14], [-30.5, 8], 2.6];   // lock passing over the temple and BEHIND the visible ear (mid tone, soft)
  const FRONT_LOCK = [[23.4, -14], [28.4, 12], [26.6, 42], 3.4];
  const litW = (sg, x, y) => clamp(.34 + .5 * (-(sg * x) / 30) + .45 * (-(y) / 40), .12, 1);   // screen-space light weight (upper-left brighter)
  function toneLocks(c, sg, MID, HI, groove) {
    for (const [a, m, b, t0] of MID) { c.fillStyle = HC.mid; c.globalAlpha = .35; lens(c, a, m, b, t0 * 1.35); c.fill(); c.globalAlpha = .9; lens(c, a, m, b, t0); c.fill(); }
    c.globalAlpha = 1;
    if (groove) { c.strokeStyle = HC.groove; c.lineWidth = 1; c.lineCap = 'round';
      for (const [a, m, b, t] of MID) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; c.globalAlpha = .55; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0] + dy / l * t * 1.05, m[1] - dx / l * t * 1.05, b[0], b[1]); c.stroke(); } c.globalAlpha = 1; }
    for (const [a, m, b, t] of HI) { const w = litW(sg, m[0], m[1]); for (const [k, al] of [[1.9, .08], [1.3, .19], [.8, .42]]) { c.fillStyle = 'rgba(' + HC.hi + ',' + (al * w) + ')'; lens(c, a, m, b, t * k); c.fill(); } }
  }
  function polyPath(c, s, P) { const sg = s.dir >= 0 ? 1 : -1; c.save(); c.scale(sg, 1); smoothPoly(c, P); c.restore(); }
  function backPath(c, s) { polyPath(c, s, BACK); }
  function capPath(c, s) { const d = Math.abs(s.dir) * 3; polyPath(c, s, CAP(d)); }
  function hairBack(c, s) {   // head-local frame (not stretched): back mass incl. outline
    const sg = s.dir >= 0 ? 1 : -1; c.save(); hstretch(c);
    backPath(c, s); c.strokeStyle = c.fillStyle = COL.ol; c.lineWidth = HO_W(); c.lineJoin = 'round'; c.stroke(); c.fill();
    backPath(c, s); c.fillStyle = HC.base; c.fill();
    c.save(); backPath(c, s); c.clip(); c.scale(sg, 1); toneLocks(c, sg, MID_BACK, HI_BACK, true);
    { const [a, m, b, t] = TUCK; c.fillStyle = HC.mid; c.globalAlpha = .45; lens(c, a, m, b, t * 1.5); c.fill(); c.globalAlpha = .95; lens(c, a, m, b, t); c.fill(); c.globalAlpha = 1; }   // tucked lock continues behind the ear
    c.restore(); c.restore();
  }
  function capShadow(c, s) {   // soft cast shadow under the hairline on the forehead (<=15% darker than skin), clipped to the face
    const sg = s.dir >= 0 ? 1 : -1, E = CAP(Math.abs(s.dir) * 3).slice(8);
    c.save(); headPath(c, s); c.clip(); hstretch(c); c.scale(sg, 1); c.strokeStyle = COL.skinDk; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 3.2;
    for (let k = 0; k < 4; k++) { c.save(); c.translate(0, 1.3 + k * 1.2); c.globalAlpha = .034; c.beginPath(); c.moveTo(E[0][0], E[0][1]); for (let i = 1; i < E.length; i++) { const a = E[i - 1], b = E[i], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.quadraticCurveTo(a[0], a[1], m[0], m[1]); } c.stroke(); c.restore(); }
    c.restore();
  }
  function hairCap(c, s) {
    const sg = s.dir >= 0 ? 1 : -1;
    capPath(c, s); c.fillStyle = HC.base; c.fill();
    c.save(); capPath(c, s); c.clip(); c.scale(sg, 1); toneLocks(c, sg, MID_CAP, HI_CAP, true); c.restore();
    c.save(); capPath(c, s); c.clip(); c.scale(sg, 1); { const [a, m, b, t] = TUCK; c.fillStyle = HC.mid; c.globalAlpha = .45; lens(c, a, m, b, t * 1.5); c.fill(); c.globalAlpha = .95; lens(c, a, m, b, t); c.fill(); c.globalAlpha = 1; } c.restore();
    // hairline edge: thin dark line along the fringe only (soft, not a hard cap edge)
    const E = CAP(Math.abs(s.dir) * 3).slice(8); c.save(); c.scale(sg, 1); c.strokeStyle = '#0d0d14'; c.lineWidth = 1.5; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(E[0][0], E[0][1]);
    for (let i = 1; i < E.length; i++) { const a = E[i - 1], b = E[i], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.quadraticCurveTo(a[0], a[1], m[0], m[1]); } c.lineTo(E[E.length - 1][0], E[E.length - 1][1]); c.stroke(); c.restore();
  }
  function hairFrontLock(c, s) {   // group 4: the face-side lock falling beside the cheek to the shoulder (outside the eye; frames the face)
    const sg = s.dir >= 0 ? 1 : -1, [a, m, b, t] = FRONT_LOCK; c.save(); c.scale(sg, 1);
    c.fillStyle = COL.ol; lens(c, a, m, b, t + HO_W() * .5); c.fill(); c.fillStyle = HC.base; lens(c, a, m, b, t); c.fill();
    c.save(); lens(c, a, m, b, t); c.clip(); toneLocks(c, sg, [[[a[0] + .6, a[1] + 3], [m[0] + .5, m[1]], [b[0], b[1] - 4], t * .55]], [[[a[0] + .2, a[1] + 6], [m[0] - .2, m[1] - 2], [b[0] - .5, b[1] - 12], t * .4]], false); c.restore();
    c.restore();
  }
  function earOver(c, s, noHair) {   // visible ear on the back side, drawn over the tucked hair but kept BEHIND the cheek (clipped outside the face)
    const sg = s.dir >= 0 ? 1 : -1, ex = -sg * EAR[0], ey = EAR[1], rx = EAR[2], ry = EAR[3];
    c.save(); c.beginPath(); c.rect(-200, -200, 400, 400); headPath(c, s); c.clip('evenodd');
    c.fillStyle = COL.ol; c.beginPath(); c.ellipse(ex, ey, rx + EO(), ry + EO(), 0, 0, TAU); c.fill();
    c.fillStyle = COL.skin; c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, TAU); c.fill();
    c.fillStyle = COL.skinSh; c.globalAlpha = .5; c.beginPath(); c.ellipse(ex + sg * 1.1, ey + 1, rx * .76, ry * .78, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
    softEllipse(c, ex - sg * 1, ey - 4.5, 6, 3.4, 0, COL.skinDk, .14);    // soft shade of the hair above the ear
    c.strokeStyle = COL.skinDk; c.lineWidth = .95; c.beginPath(); c.arc(ex + sg * 1, ey - .6, 2.9, sg > 0 ? 1.9 : -.5, sg > 0 ? 4.5 : 2.4, false); c.stroke();
    c.beginPath(); c.moveTo(ex - sg * 1, ey - 3); c.quadraticCurveTo(ex + sg * 1.6, ey, ex - sg * .6, ey + 3.6); c.stroke();
    c.restore();
  }
  function hairMask(c, s, part) {   // all hair pixels (for the tone-share measurement): 'back' | 'cap' | 'lock' | undefined = all
    c.save(); headXf(c, s); hstretch(c); c.fillStyle = '#fff';
    if (!part || part === 'back') { backPath(c, s); c.fill(); }
    if (!part || part === 'cap') { capPath(c, s); c.fill(); }
    if (!part || part === 'lock') { const sg = s.dir >= 0 ? 1 : -1, [a, m, b, t] = FRONT_LOCK; c.scale(sg, 1); lens(c, a, m, b, t); c.fill(); }
    c.restore();
  }

  /* ---------- expressions (Meena v1: the 4 needed for S07; neutral already carries a faint, calm upturn) ---------- */
  // bl/br: [yOffset, innerDrop (+ = angry, - = worried), arch]; lid:[top,bottom]; look:[x,y]; m: {w,c(curve),o(open),shift}
  const EXPR = {
    neutral:       { bl: [-11.5, -.4, .6], br: [-11.5, -.4, .6], lid: [.14, .02], look: [0, 0], pupil: 1, m: { w: 5.4, c: .1 } },
    softSmile:     { bl: [-12.6, -1.1, .85], br: [-12.6, -1.1, .85], lid: [.06, .2], look: [0, .05], pupil: 1.04, m: { w: 7.2, c: .52 }, blush: .55 },
    gentleConcern: { bl: [-12.4, -4.2, .35], br: [-12.4, -4.2, .35], lid: [.17, .06], look: [0, .22], pupil: 1.04, m: { w: 5, c: -.1 }, pitch: .8 },
    smallSmile:    { bl: [-12, -.8, .75], br: [-12, -.8, .75], lid: [.1, .14], look: [-.35, .1], pupil: 1, m: { w: 6.2, c: .34 }, blush: .3 },
    // v2 addition: the smile just before she leaves (a little warmer/wider than smallSmile, lower lids raised by the smile, eyes toward the customer). Existing four are untouched.
    partingSmile:  { bl: [-12.8, -1.2, .9], br: [-12.8, -1.2, .9], lid: [.07, .22], look: [-.3, .05], pupil: 1.04, m: { w: 7, c: .5 }, blush: .5 }
  };
  const EXPR_NAMES = ['neutral', 'softSmile', 'gentleConcern', 'smallSmile', 'partingSmile'];
  function exprMix(a, b, k) {
    const arr = (x, y) => x.map((v, i) => lerp(v, y[i], k)), o = {};
    o.bl = arr(a.bl, b.bl); o.br = arr(a.br, b.br); o.lid = arr(a.lid, b.lid); o.look = arr(a.look, b.look); o.pupil = lerp(a.pupil || 1, b.pupil || 1, k);
    o.wide = lerp(a.wide || 1, b.wide || 1, k); o.pitch = lerp(a.pitch || 0, b.pitch || 0, k); o.bags = lerp(a.bags || 0, b.bags || 0, k);
    o.blush = lerp(a.blush || 0, b.blush || 0, k); o.pale = lerp(a.pale || 0, b.pale || 0, k); o.sweat = k > .5 ? b.sweat : a.sweat; o.tense = lerp(a.tense || 0, b.tense || 0, k);
    const ma = a.m, mb = b.m; o.m = { w: lerp(ma.w, mb.w, k), c: lerp(ma.c || 0, mb.c || 0, k), o: lerp(ma.o || 0, mb.o || 0, k), shift: lerp(ma.shift || 0, mb.shift || 0, k) };
    return o;
  }
  const MOUTH = { mm: { w: 5.4, c: -.02, tense: 1 }, ah: { w: 5.4, c: 0, o: 4.4, tongue: 1 }, ee: { w: 7.6, c: .05, o: 2.6, teeth: 1 }, oh: { w: 3.4, c: 0, o: 4.2, tongue: .6 }, ou: { w: 2.8, c: 0, o: 3 } };   // speech shapes (inherited from Natee, scaled down; not reviewed for Meena in v1)
  const getE0 = st => { const e = st.E; if (!e) return EXPR.neutral; return typeof e === 'string' ? (EXPR[e] || EXPR.neutral) : e; };
  const getE = st => { let e = getE0(st); if (st.mouth || st.blink || st.pitch !== undefined || st.look) { e = Object.assign({}, e); if (st.mouth) e.m = Object.assign({}, MOUTH[st.mouth]); if (st.blink) e.blink = st.blink; if (st.pitch !== undefined) e.pitch = (e.pitch || 0) + st.pitch; if (st.look) e.look = st.look; } return e; };

  /* ---------- face (head-local frame). Simple eyes: one upper-lid line + a tiny outer lash flick; thin arched brows; thin rosy mouth line ---------- */
  const gcache = new WeakMap();
  function irisGrad(c) { let g = gcache.get(c); if (!g) { g = c.createRadialGradient(0, -1.4, .4, 0, 0, 5.2); g.addColorStop(0, COL.irisB); g.addColorStop(.55, '#4a3326'); g.addColorStop(1, COL.irisA); gcache.set(c, g); } return g; }
  function eye(c, x, y, ws, E, os) {
    const bl = E.blink || 0, lid = bl ? [lerp(E.lid[0], 1, bl), E.lid[1] * (1 - bl)] : E.lid, rx = 6.8 * ws * (E.wide || 1), ry = 7.9 * (E.wide || 1);
    c.save(); c.translate(x, y);
    c.save(); c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.clip();
    c.fillStyle = COL.eyeW; c.fillRect(-12, -12, 24, 24); softEllipse(c, 0, -ry + 1, rx, 3, 0, '#c9c4c4', .5);
    c.save(); c.translate(E.look[0] * 2.5 * ws, E.look[1] * 2.8); c.scale(ws, 1);
    c.fillStyle = irisGrad(c); c.beginPath(); c.arc(0, 0, 5.3, 0, TAU); c.fill();
    c.fillStyle = '#0c0a0d'; c.beginPath(); c.ellipse(0, 0, 2.5 * E.pupil, 2.6 * E.pupil, 0, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-1.7, -1.9, 1.35, 0, TAU); c.fill(); c.beginPath(); c.arc(1.6, 1.7, .7, 0, TAU); c.fill();
    c.restore();
    c.fillStyle = COL.skin;
    if (lid[0] > 0) c.fillRect(-12, -14, 24, (-ry + 2 * ry * lid[0]) + 14);
    if (lid[1] > 0) { const ly = ry - 2 * ry * lid[1]; c.beginPath(); c.moveTo(-12, 14); c.lineTo(-12, ly + 1); c.quadraticCurveTo(0, ly - 14 * lid[1], 12, ly + 1); c.lineTo(12, 14); c.closePath(); c.fill(); }
    c.restore();
    if (bl > .6) { c.save(); c.globalAlpha = Math.min(1, (bl - .6) * 5); c.fillStyle = COL.skin; c.beginPath(); c.ellipse(0, 0, rx + .9, ry + .9, 0, 0, TAU); c.fill(); c.restore(); }
    c.lineCap = 'round'; c.strokeStyle = '#231a1d';
    c.lineWidth = 2.1; c.beginPath();
    const ly0 = lid[0] > 0 ? -ry + 2 * ry * lid[0] : -ry * .62;
    if (lid[0] > 0) { c.moveTo(-rx * .95, ly0 + .6); c.quadraticCurveTo(0, ly0 - 1.6 + 4.6 * bl, rx * .95, ly0 + .6); } else c.ellipse(0, 0, rx, ry, 0, Math.PI * 1.1, Math.PI * 1.9);
    c.stroke();
    // tiny lash flick at the outer corner (one short tapered stroke, follows the lid)
    { const ex = os * rx * .95, ey = ly0 + .6; c.lineWidth = 1.5; c.beginPath(); c.moveTo(ex - os * 1.2, ey - .2); c.quadraticCurveTo(ex + os * 1.2, ey - .6, ex + os * 2.4, ey - 2.2 + 1.6 * bl); c.stroke(); }
    const topY = lid[0] > 0 ? -ry + 2 * ry * lid[0] : -ry;
    c.strokeStyle = COL.skinDk; c.lineWidth = .85; c.globalAlpha = .22 * (1 - bl); c.beginPath(); c.moveTo(-rx * .75, topY - 2.4); c.quadraticCurveTo(0, topY - 4.8, rx * .75, topY - 2.4); c.stroke();
    c.globalAlpha = .18 * (1 - bl); c.lineWidth = .8; c.strokeStyle = '#3a2a2c'; c.beginPath();
    if (lid[1] > .02) { const ly = ry - 2 * ry * lid[1]; c.moveTo(-rx * .8, ly + 1); c.quadraticCurveTo(0, ly - 14 * lid[1], rx * .8, ly + 1); } else c.ellipse(0, 0, rx, ry, 0, .3, Math.PI - .3);
    c.stroke(); c.globalAlpha = 1;
    c.restore();
  }
  function brow(c, x, y, inner, arch, os, w) {   // thin, gently arched, tapering toward the tail
    const xi = x - os * w * .5, xo = x + os * w * .5, yi = y + inner, yo = y + 1.4, my = (yi + yo) / 2 - arch * 3.4 - 1;
    c.fillStyle = '#1d1a20'; c.beginPath(); c.moveTo(xi, yi - 1.1); c.quadraticCurveTo(x, my - 1, xo, yo - .1); c.quadraticCurveTo(x, my + 1.1, xi, yi + 1.1); c.closePath(); c.fill();
    c.beginPath(); c.arc(xi, yi, 1.1, 0, TAU); c.fill();
  }
  function face(c, s, E) {
    const dir = s.dir, sg = dir >= 0 ? 1 : -1, fx = dir * 7, ey = fy(1) + .8 + (E.pitch || 0) * .6;
    c.save(); c.translate(0, E.pitch || 0);
    const xb = fx - sg * 10.2, xf = fx + sg * 9.4, wf = 1 - .28 * Math.abs(dir);
    if (E.blush) { c.save(); c.globalAlpha = Math.min(1, E.blush); c.fillStyle = COL.blush; c.beginPath(); c.ellipse(xb - sg, fy(11), 4.6, 3, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(xf + sg, fy(11), 4.6 * wf, 3, 0, 0, TAU); c.fill(); c.restore(); }
    eye(c, xb, ey, 1, E, -sg); eye(c, xf, ey, wf, E, sg);
    brow(c, xb, ey - 3.5 + E.bl[0], E.bl[1], E.bl[2], -sg, 12.6); brow(c, xf, ey - 3.5 + E.br[0], E.br[1], E.br[2], sg, 12.6 * wf);
    // nose: small, soft mass + far-side shade + tip highlight + one thin nostril tick
    const nx = fx + sg * 2.2, ny = ey + 10.4;
    softEllipse(c, nx + 2.2, ny - 2.3, 2.2, 6, .08, COL.skinSh, .6); softEllipse(c, nx + .7, ny + 1.2, 3.2, 2.5, 0, COL.skinSh, .45);
    softEllipse(c, nx - .9, ny - .6, 1.5, 1.3, 0, COL.skinHi, .85);
    c.strokeStyle = COL.skinDk; c.lineWidth = .95; c.lineCap = 'round'; c.globalAlpha = .7; c.beginPath(); c.moveTo(nx + 2.6, ny - .2); c.quadraticCurveTo(nx + 2.2, ny + 2.4, nx - .5, ny + 2.2); c.stroke(); c.globalAlpha = 1;
    // mouth: one thin rosy line (open ellipse only for speech shapes); never a one-sided corner
    const m = E.m, my = fy(18.4), mx = fx + sg * 1.4 + (m.shift || 0) * sg;
    softEllipse(c, mx, my + 4.8, m.w * .5 + 1, 1.9, 0, COL.skinSh, .45);
    softEllipse(c, mx, my + 2, m.w * .55, 1.4, 0, '#d98a7e', .22);     // faint lower-lip warmth (soft, no edge)
    if (m.o > 2.5) { c.fillStyle = '#6b2f2c'; c.strokeStyle = COL.ol; c.lineWidth = 1.3; c.beginPath(); c.ellipse(mx, my + 1, m.w, m.o, 0, 0, TAU); c.fill(); c.stroke();
      if (m.teeth || m.tongue) { c.save(); c.beginPath(); c.ellipse(mx, my + 1, m.w - .7, m.o - .7, 0, 0, TAU); c.clip(); if (m.teeth) { c.fillStyle = '#f3efe6'; c.fillRect(mx - m.w, my + 1 - m.o, 2 * m.w, m.o * .85); } if (m.tongue) { c.fillStyle = '#b5605a'; c.beginPath(); c.ellipse(mx, my + 1 + m.o * .85, m.w * .62, m.o * .62 * m.tongue, 0, 0, TAU); c.fill(); } c.restore(); } }
    else { c.strokeStyle = COL.mouth; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); c.moveTo(mx - m.w, my + (m.c < 0 ? -m.c * 1.5 : 0) * .4); c.quadraticCurveTo(mx, my + m.c * 8, mx + m.w, my + (m.c < 0 ? -m.c * 1.5 : 0) * .4); c.stroke(); }
    c.restore();
  }

  /* ---------- public draw ---------- */
  function draw(c, x, y, sc, st) {
    st = st || {}; const s = rig(st), E = getE(st), pr = st.props || {}, S2 = (sc || 1) * SZ;
    c.save(); c.translate(x, y); c.scale(S2, S2); c.lineCap = 'round'; c.lineJoin = 'round';
    const run = list => { if (list) for (const f of (Array.isArray(list) ? list : [list])) f(c, s); };
    const k = n => !(st.dbgSkip && st.dbgSkip.includes(n));   // debug/measurement only: st.dbgSkip = ['legF','armF','body','legN','apron','armN','hairBack']
    if (k('legF')) drawLeg(c, s, 'F'); run(pr.F); if (k('armF')) drawArm(c, s, 'F', st.handF, false);
    if (k('body')) drawBody(c, s, E, { noBackHair: !k('hairBack') || !k('hair'), noHair: !k('hair') }); run(pr.mid);
    if (k('legN')) drawLeg(c, s, 'N'); if (k('apron')) drawApron(c, s); run(pr.N); if (k('armN')) drawArm(c, s, 'N', st.handN, true); run(pr.top);
    c.restore();
    s.world = p => [x + p[0] * S2, y + p[1] * S2];
    return s;
  }

  /* ---------- pose library (S07 needs: idle stand, walk in, place the wallet on the table, walk back) ---------- */
  const ST = { hNr: [-3, 96], hFr: [3, 96], fN: [-7, -10], fF: [8, -10] };
  const POSE = {
    // ---- v1 poses (unchanged) ----
    standStill:  t => Object.assign({ t: .4, dir: .55 }, ST),
    standBreath: t => Object.assign({ t, dir: .55, breath: 2.2 }, ST),   // idle stand, default breathing (shoulders ~4.4 units peak-to-peak)
    walkIn:      t => ({ t, walk: 1, ph: t, lean: .02, dir: .6, fw: 1, stride: 27 }),
    walkBack:    t => ({ t, walk: 1, ph: t, lean: .02, dir: -.6, fw: -1, stride: 27 }),
    placeWallet: t => ({ t: .4, dir: .62, lean: .09, headTilt: .07, headFwd: 1.5, hF: [56, -176], hNr: [-2, 95], fN: [-4, -10], fF: [12, -10], look: [.25, .8], pitch: 2.4 }),
    lookDown:    t => Object.assign({ t, dir: .55, pitch: 4, headDrop: 2, headFwd: 1.5, headTilt: .04, look: [0, .9] }, ST),
    // ---- v2 additions ----
    // breathing, 3 key phases (rig breath = sin(2.3 t) x 1.6 x breath, so t = -0.683 / 0 / +0.683 are exhale / mid / inhale extremes)
    standBreathEx:  t => Object.assign({ t: -.683, dir: .55, breath: 2.2 }, ST),
    standBreathMid: t => Object.assign({ t: 0, dir: .55, breath: 2.2 }, ST),
    standBreathIn:  t => Object.assign({ t: .683, dir: .55, breath: 2.2 }, ST),
    // OPTION (not default, not used unless approved): breathing +60%
    standBreath60:  t => Object.assign({ t, dir: .55, breath: 3.52 }, ST),
    standBreath60Ex: t => Object.assign({ t: -.683, dir: .55, breath: 3.52 }, ST), standBreath60In: t => Object.assign({ t: .683, dir: .55, breath: 3.52 }, ST),
    // walk: {walk:1, ph: k/8, ...} with the Natee v6 values (armSwing 15, armLift 7 are the rig defaults; stride 27 for the smaller body; lift 16)
    walk8:       k => ({ t: .4, walk: 1, ph: k / 8, lean: .02, dir: .6, fw: 1, stride: 27, armSwing: 15, armLift: 7 }),
    walk8Left:   k => ({ t: .4, walk: 1, ph: k / 8, lean: .02, dir: -.6, fw: -1, stride: 27, armSwing: 15, armLift: 7 }),
    // one hand holds the wallet at waist level (near hand), other arm hangs
    holdWallet:  t => ({ t: .4, dir: .55, hNr: [27, 70], hFr: [3, 96], fN: [-7, -10], fF: [8, -10], headTilt: .02 }),
    // place the wallet: FAR arm reaches forward-down (3 frames: start / mid / done). Wallet is carried in the far hand, then lies on the table at TABLE_WALLET.
    placeStart:  t => ({ t: .4, dir: .6, lean: .05, headTilt: .04, headFwd: .8, hF: [32, -146], hNr: [-3, 96], fN: [-5, -10], fF: [10, -10], look: [.15, .6], pitch: 1.2 }),
    placeMid:    t => ({ t: .4, dir: .62, lean: .075, headTilt: .06, headFwd: 1.2, hF: [46, -164], hNr: [-3, 96], fN: [-4, -10], fF: [11, -10], look: [.22, .75], pitch: 2 }),
    placeDone:   t => ({ t: .4, dir: .62, lean: .09, headTilt: .07, headFwd: 1.5, hF: [52, -170], hNr: [-2, 95], fN: [-4, -10], fF: [12, -10], look: [.25, .8], pitch: 2.4 }),
    // turn back 3/4 (facing left, shoulders toward the viewer more than in walk), ready to leave: weight on the back foot, first foot just forward
    turnAway:    t => ({ t: .4, dir: -1, fw: -1, lean: .02, headTilt: -.03, hNr: [-3, 96], hFr: [3, 96], fN: [-3, -10], fF: [16, -10] }),
    // both hands empty, relaxed in front at waist height
    handsEmpty:  t => ({ t: .4, dir: .55, hNr: [26, 74], hFr: [10, 80], fN: [-7, -10], fF: [8, -10] })
  };
  const TABLE_WALLET = [80, -174];   // where the wallet lies on the test table (rig units, x multiplied by facing)
  const HANDS = { standStill: ['relax', 'relax'], standBreath: ['relax', 'relax'], walkIn: ['pinch', 'relax'], walkBack: ['relax', 'relax'], placeWallet: ['relax', 'pinch'], lookDown: ['relax', 'relax'],
    standBreathEx: ['relax', 'relax'], standBreathMid: ['relax', 'relax'], standBreathIn: ['relax', 'relax'], standBreath60: ['relax', 'relax'], standBreath60Ex: ['relax', 'relax'], standBreath60In: ['relax', 'relax'],
    walk8: ['relax', 'relax'], walk8Left: ['relax', 'relax'], holdWallet: ['pinch', 'relax'], placeStart: ['relax', 'pinch'], placeMid: ['relax', 'pinch'], placeDone: ['relax', 'flat'], turnAway: ['relax', 'relax'], handsEmpty: ['open', 'open'] };

  root.MEENA2 = { TABLE_WALLET,  SZ, SHK, OLK, FW, hairMask, MOUTH, draw, rig, ik2, COL, HC, SUB_COLOR, LEN, JOINTS, EXPR, EXPR_NAMES, exprMix, POSE, HANDS, handGeom, armGeom, legGeom, apronGeom, footCycle, VERSION: 'meena-v2' };
})(typeof window !== 'undefined' ? window : globalThis);
