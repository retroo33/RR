/* NATEE (นที) v7 — NO WAY BUT UP EP.03 character module = v6b (UNCHANGED look; v6b file untouched) + body rotation (lying poses), world-axis IK targets, symmetric front/back torso, back view, crying face, anchor helpers. Level-1 build: see NATEE_V7_NOTES.md.
   v6b header: NATEE (นที) v6b — NO WAY BUT UP EP.01 character module: v4 + lower/sloped shoulders, wider V torso, slimmer arms/hands; v2 line + male build, 3 hair options (st.hair 'A'|'B'|'C'). v1/v2/v3 untouched.
   Same interface: NATEE.draw(ctx, x, y, sc, state), NATEE.rig(state). Standalone (no Stranded engine dependency).
   Light: ONE key light from the upper-left in world space for every pose (offset LT). World units ~2/cm, height ~325. */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const ss = u => u * u * (3 - 2 * u);
  const COL = {
    skin: '#ecbb98', skinSh: '#d29b78', skinDk: '#a5694f', skinHi: '#f7d2b3',
    shirt: '#aacdea', shirtSh: '#86aed3', shirtHi: '#c9e1f4', shirtLn: '#5d84a6', cream: '#f3e9d3', creamSh: '#d9cdb0',
    pants: '#2b3142', pantsF: '#222737', pantsSh: '#1b1f2c', pantsHi: '#414a61', belt: '#2f2420', buckle: '#d3ccbc',
    shoe: '#47382f', shoeSh: '#30251f', shoeHi: '#62503f', sole: '#efe5cf', soleLn: '#b8a98a', sock: '#e4ddcc',
    hair: '#16161d', hairLn: '#2d2e3c', hairHi: 'rgba(160,180,215,.55)', ol: '#1c2232', ln: '#47322b',
    eyeW: '#fbf8f2', irisA: '#2a1d17', irisB: '#7a5640', mouth: '#5b2f2b', blush: 'rgba(226,120,110,.30)', sweat: '#cfe7f6'
  };
  const SUB_COLOR = '#9FD3F5';      // provisional subtitle colour (pending user approval)
  const O = 2.6;
  const OLK = { f: .65, h: .65, e: .65 };   // head outline factors (1 = v5f weights; options can be rendered by changing them)
  const FO_W = () => 3 * O * OLK.f, HO_W = () => 2 * O * OLK.h, EO = () => O * OLK.e;   // v6b: head outline weights -35% vs v5f (face contour visible 3.9 -> 2.54, hair/ear 2.6 -> 1.69)                    // OUTER silhouette line weight; inner lines are 1.0-1.9
  const LT0 = [-3.2, -3.6], LT = [-3.2, -3.6];          // key-light offset (light from upper-left): shade = lower-right crescent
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
  const rotv = (v, a) => { const ca = Math.cos(a), sa = Math.sin(a); return [v[0] * ca - v[1] * sa, v[0] * sa + v[1] * ca]; };
  /* v7 rig = v6b rig + (all optional; with none of them set the result is identical to v6b):
       rot        whole-body rotation about the hip (rad, + = clockwise on screen) - lying / falling poses
       front 0..1 symmetric front/back torso (shoulders+hips mirrored) instead of the 3/4 torso
       hNs/hFs    hand target = SHOULDER + [dx,dy] in SCREEN axes (unaffected by rot/lean)
       fNw/fFw    ankle target = HIP + [dx,dy] in SCREEN axes
       elbowPrefN/F, kneePrefN/F   [dx,dy] screen direction the elbow/knee should point to (picks the IK solution) */
  function rig(p) {
    const fw = p.fw || 1, dir = p.dir === undefined ? .55 * fw : p.dir, t = p.t || 0, seed = p.seed || 0, rot = p.rot || 0, fr = p.front || 0;
    const br = Math.sin(t * 2.3 + seed) * 1.6 * (p.breath === undefined ? 1 : p.breath);
    const hipH = p.hipH === undefined ? 163 : p.hipH, walk = p.walk || 0, ph = p.ph || 0, S = p.stride === undefined ? 30 : p.stride;
    let bob = p.bob || 0; if (walk) bob += 3 * Math.cos(4 * Math.PI * ph);
    const hip = [0, -hipH - bob], la = fw * (p.lean || 0);
    const neck = [hip[0] + Math.sin(la) * LEN.torso, hip[1] - Math.cos(la) * LEN.torso - br * .4];
    const ht = fw * (p.headTilt || 0) + Math.sin(t * .9 + seed * 2) * .018;
    const head = [neck[0] + Math.sin(la + ht) * LEN.head + fw * (p.headFwd || 0), neck[1] - Math.cos(la + ht) * LEN.head + (p.headDrop || 0)];
    if (p.headW) { const q = rotv(p.headW, -rot); head[0] = neck[0] + q[0]; head[1] = neck[1] + q[1]; }   // v7: head centre = neck + [dx,dy] in SCREEN axes (overrides the orbit)
    const sp = 24 * (1 - .55 * Math.abs(dir)) + 3, nx = Math.cos(la);
    const wk = 1 - .6 * (Math.abs(dir) - .55), hs = p.sit ? [9, 8] : (walk ? [13, 12] : [16, 15]);
    const s = { fw, dir, t, sp, wk, la, ht, hip, neck, head, r: 28, hair: p.hair || 'A', hsc: p.headScale || 1, hs: (hs[0] + hs[1]) / 2 * wk, rot, fr, view: p.view || 'front' };
    s.prof = p.prof || 0; s.hprof = p.hprof === undefined ? s.prof : p.hprof;   // v7: prof 0..1 = body turns to TRUE profile (shoulders overlap, thin torso); hprof = head profile (default follows prof)
    const spN = lerp(42, 36, fr), spF = lerp(31.5, 36, fr);   // v7: front/back view => symmetric shoulders
    s.shN = [neck[0] - fw * spN * wk * nx, neck[1] + 19 - br * .3];
    s.shF = [neck[0] + fw * spF * wk * nx, neck[1] + 19 - br * .3];
    s.hpN = [hip[0] - fw * hs[0] * wk, hip[1]]; s.hpF = [hip[0] + fw * hs[1] * wk, hip[1]];
    if (s.prof) { const pr = s.prof; s.shN[0] = lerp(s.shN[0], neck[0] - fw * 2 * nx, pr); s.shF[0] = lerp(s.shF[0], neck[0] + fw * 5 * nx, pr); s.hpN[0] = lerp(s.hpN[0], hip[0] - fw * 1.5, pr); s.hpF[0] = lerp(s.hpF[0], hip[0] + fw * 4, pr); s.hs = lerp(s.hs, 4, pr); }
    let fN = p.fN, fF = p.fF, thN = p.faN || 0, thF = p.faF || 0;
    if (walk) {
      const a = footCycle(ph, S, p.lift), b = footCycle(ph + .5, S, p.lift);
      if (!fN) { fN = [a[0], a[1]]; thN = a[2]; } if (!fF) { fF = [b[0], b[1]]; thF = b[2]; }
      s.swingN = a[0]; s.swingF = b[0];
    }
    fN = fN || [-9, -10]; fF = fF || [13, -10];
    const prefPick = pv => { const pl = rotv(pv, -rot); return (c1, c2) => (c1[0] * pl[0] + c1[1] * pl[1] >= c2[0] * pl[0] + c2[1] * pl[1] ? c1 : c2); };
    const kneeDef = (c1, c2) => ((fw * c1[0] - c1[1] * .3) >= (fw * c2[0] - c2[1] * .3) ? c1 : c2);
    const tF = (w, f) => (w ? [hip[0] + rotv(w, -rot)[0], hip[1] + rotv(w, -rot)[1]] : [fw * f[0], f[1]]);
    const kN = ik2(s.hpN, tF(p.fNw, fN), LEN.th, LEN.sh, p.kneePrefN ? prefPick(p.kneePrefN) : kneeDef), kF = ik2(s.hpF, tF(p.fFw, fF), LEN.th, LEN.sh, p.kneePrefF ? prefPick(p.kneePrefF) : kneeDef);
    s.knN = kN.j; s.anN = kN.e; s.knF = kF.j; s.anF = kF.e; s.faN = thN; s.faF = thF;
    s.legReachN = Math.hypot(tF(p.fNw, fN)[0] - s.hpN[0], tF(p.fNw, fN)[1] - s.hpN[1]); s.legReachF = Math.hypot(tF(p.fFw, fF)[0] - s.hpF[0], tF(p.fFw, fF)[1] - s.hpF[1]);
    let hNr = p.hNr, hFr = p.hFr; const hN = p.hN, hF = p.hF, AA = p.armSwing === undefined ? 15 : p.armSwing;
    if (walk && !hN && !hNr && !p.hNs) {
      const ap = p.armPh === undefined ? .1 : p.armPh, sw = footCycle(ph + .5 + ap, S)[0] / S, sw2 = footCycle(ph + ap, S)[0] / S;
      const AL = p.armLift === undefined ? 7 : p.armLift; hNr = [-2 + AA * sw, 96 - Math.max(0, sw) * AL]; hFr = [4 + AA * sw2, 96 - Math.max(0, sw2) * AL];
    }
    const tgtW = (w) => [hip[0] + rotv(w, -rot)[0], hip[1] + rotv(w, -rot)[1]];
    const tgt = (abs, rel, sh, def, shw, hw) => hw ? tgtW(hw) : shw ? [sh[0] + rotv(shw, -rot)[0], sh[1] + rotv(shw, -rot)[1]] : (abs ? [fw * abs[0], abs[1]] : (rel ? [sh[0] + fw * rel[0], sh[1] + rel[1]] : [sh[0] + fw * def[0], sh[1] + def[1]]));
    const elbowDef = (c1, c2) => (p.elbowUp ? (c1[1] <= c2[1] ? c1 : c2) : (c1[1] - fw * c1[0] * .2 >= c2[1] - fw * c2[0] * .2 ? c1 : c2));
    const tN = tgt(hN, hNr, s.shN, [-4, 98], p.hNs, p.hNw), tFF = tgt(hF, hFr, s.shF, [3, 98], p.hFs, p.hFw);
    const aN = ik2(s.shN, tN, LEN.ua, LEN.fa, p.elbowPrefN ? prefPick(p.elbowPrefN) : elbowDef), aF = ik2(s.shF, tFF, LEN.ua, LEN.fa, p.elbowPrefF ? prefPick(p.elbowPrefF) : elbowDef);
    // v7 FK arm: shA (upper-arm angle) + elA (elbow bend) + wrA (wrist bend), degrees, SCREEN axes: 0 = pointing down, +90 = toward +x, 180 = up; forearm = shA+elA, hand = shA+elA+wrA.
    // Used instead of IK when shA and elA are both given for that side (wrA default 0); otherwise the IK result above is kept unchanged.
    const dirA = a => rotv([Math.sin(a * Math.PI / 180), Math.cos(a * Math.PI / 180)], -rot);
    for (const [sd, sh, ik] of [['N', s.shN, aN], ['F', s.shF, aF]]) {
      const A = p['shA' + sd], B = p['elA' + sd], C = p['wrA' + sd] || 0; if (A === undefined || B === undefined) continue;
      const d1 = dirA(A), el = [sh[0] + d1[0] * LEN.ua, sh[1] + d1[1] * LEN.ua], d2 = dirA(A + B), wr = [el[0] + d2[0] * LEN.fa, el[1] + d2[1] * LEN.fa];
      ik.j = el; ik.e = wr; s['hd' + sd] = dirA(A + B + C); s.fk = true;
    }
    for (const [sd, ik] of [['N', aN], ['F', aF]]) {   // wrA alone (IK arm, e.g. after holdAt): hand bends relative to the IK forearm
      if (p['shA' + sd] !== undefined && p['elA' + sd] !== undefined) continue; const C = p['wrA' + sd]; if (C === undefined) continue;
      const u = unit(ik.j, ik.e), us = rotv(u, rot); s['hd' + sd] = dirA(Math.atan2(us[0], us[1]) * 180 / Math.PI + C);
    }
    s.reachErrN = Math.max(0, Math.hypot(tN[0] - s.shN[0], tN[1] - s.shN[1]) - (LEN.ua + LEN.fa - .05)); s.reachErrF = Math.max(0, Math.hypot(tFF[0] - s.shF[0], tFF[1] - s.shF[1]) - (LEN.ua + LEN.fa - .05));   // >0 = target beyond arm reach (hand stops short)
    s.elN = aN.j; s.wrN = aN.e; s.elF = aF.j; s.wrF = aF.e; s.sit = !!p.sit;
    return s;
  }
  /* local (pre-rotation) point -> screen point of this state placed at (x,y,sc) */
  function toWorld(s, pt, x, y, sc) { const q = rotv([pt[0] - s.hip[0], pt[1] - s.hip[1]], s.rot || 0); return [x + (s.hip[0] + q[0]) * (sc || 1), y + (s.hip[1] + q[1]) * (sc || 1)]; }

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
    const mid = add(el, u, LEN.fa * .42), H = handGeom(wr, s['hd' + side] || u, kind || 'relax', fw);
    const skin = [[el, 7.0, wr, 4.7]].concat(H.parts);
    const sleeve = [[sh, 9.4, el, 8.1], [el, 8.1, mid, 7.5]];
    // inner side of the elbow bend (for the shade fold)
    const inner = unit(el, [(sh[0] + wr[0]) / 2, (sh[1] + wr[1]) / 2]);
    return { skin, sleeve, mid, u, nrm, H, inner, sh, el, wr };
  }
  function drawArm(c, s, side, kind, near) {
    if (s.a3 && root.NATEE7ARM3D) return root.NATEE7ARM3D.drawArm(c, s, side, kind, near, s.a3);   // v7 arm3d prototype (opt-in per state: arm3d:true)
    const A = armGeom(s, side, kind), far = side === 'F', shirtHiC = far ? '#9dbfdc' : COL.shirtHi, shirt = far ? COL.shirtSh : COL.shirt, shirtSh = far ? '#7aa2c8' : COL.shirtSh;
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
    // rolled sleeve: 2 layers + wrist-side cuff edge
    const b1 = add(A.mid, A.u, 2.5), b2 = add(A.mid, A.u, -6.5), w = 8.6;
    for (const [pt, ww, col, lw] of [[b2, 4.6, shirt, 1], [b1, 5.2, COL.shirtHi, 1]]) {
      c.save(); c.lineCap = 'butt'; c.strokeStyle = col; c.lineWidth = ww; c.beginPath(); c.moveTo(pt[0] + A.nrm[0] * w, pt[1] + A.nrm[1] * w); c.lineTo(pt[0] - A.nrm[0] * w, pt[1] - A.nrm[1] * w); c.stroke(); c.restore();
    }
    // cuff: soft shadow on the skin under the rolled edge + two small wrinkles on the cuff band
    c.save(); unionPath(c, A.skin); c.clip(); softEllipse(c, add(b1, A.u, 8)[0], add(b1, A.u, 8)[1], w * .8, 2.6, Math.atan2(A.nrm[1], A.nrm[0]), COL.skinDk, .38); c.restore();
    for (const [sd, oo] of [[1, -2.2], [-1, 1.4]]) { const q0 = add(add(b1, A.nrm, sd * (w - 2)), A.u, oo), q1 = add(add(q0, A.nrm, -sd * 3.2), A.u, 1.4); line(c, q0, q1, COL.shirtLn, .8, .45); }
    const e1 = add(b1, A.u, 3.1), e2 = add(b2, A.u, -2.7);
    line(c, add(e1, A.nrm, 8.1), add(e1, A.nrm, -8.1), COL.shirtLn, 1.2, .85);      // cuff edge (wrist side)
    line(c, add(e2, A.nrm, 7.9), add(e2, A.nrm, -7.9), shirtSh, 1.4, .7);          // fold edge of the 2nd layer
    line(c, add(b1, A.nrm, 7.9), add(b1, A.nrm, -7.9), COL.shirtSh, 1.0, .35);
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
  function shoeOutline(c, s, side) { if (s.view === 'back') return shoeBack(c, s, side, 'ol'); const P = shoePaths(); shoeXf(c, s, side, () => { c.strokeStyle = COL.ol; c.lineWidth = 2 * O; c.lineJoin = 'round'; c.stroke(P.upper); c.stroke(P.sole); c.fillStyle = COL.ol; c.fill(P.upper); c.fill(P.sole); }); }
  function shoeFill(c, s, side) {
    if (s.view === 'back') return shoeBack(c, s, side, 'fill');
    const P = shoePaths(), far = side === 'F';
    shoeXf(c, s, side, () => {
      c.fillStyle = COL.sole; c.fill(P.sole);
      c.strokeStyle = COL.soleLn; c.lineWidth = 1; c.beginPath(); c.moveTo(-10.5, 7.6); c.lineTo(30, 7.6); c.stroke();        // midsole centre line
      c.strokeStyle = '#8f7f62'; c.beginPath(); c.moveTo(-9, 9.6); c.lineTo(28, 9.6); c.stroke();
      c.save(); c.clip(P.upper); c.fillStyle = COL.shoeSh; c.fill(P.upper);
      c.translate(LT[0] * .8, LT[1] * .8); c.fillStyle = far ? '#3d3029' : COL.shoe; c.fill(P.upper); c.restore();
      c.save(); c.clip(P.upper); c.fillStyle = COL.shoeHi; c.globalAlpha = .9; c.translate(LT[0] * .6, LT[1] * .6); c.fill(P.toe); c.globalAlpha = 1; c.restore();     // toe cap
      c.fillStyle = COL.shoeSh; c.fill(P.heel);                                                           // heel counter
      c.fillStyle = '#4e3f36'; c.fill(P.tongue);
      c.strokeStyle = '#2a1f1b'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(19, -3.2); c.quadraticCurveTo(20.8, 1.2, 19.8, 5.2); c.stroke();    // toe-cap seam
      c.beginPath(); c.moveTo(-6.4, -4.6); c.quadraticCurveTo(-3.6, 0, -3.2, 5.2); c.stroke();                                                // heel seam
      c.strokeStyle = '#6a574a'; c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke(P.rim);                                                     // padded collar
      c.strokeStyle = '#241a17'; c.lineWidth = 1.0; c.beginPath(); c.moveTo(-9.4, -3.6); c.quadraticCurveTo(-7, -4.9, -4, -6.4); c.quadraticCurveTo(-1, -9.6, 5, -10); c.stroke();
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
    const backV = s.view === 'back';
    if (backV) { for (let i = 0; i < 2; i++) { const y0 = G.kn[1] + 1 + i * 4.4; c.save(); c.lineCap = 'round'; c.strokeStyle = '#141722'; c.globalAlpha = .34 - i * .1; c.lineWidth = 1; c.beginPath(); c.moveTo(G.kn[0] - 8.2 + i, y0); c.quadraticCurveTo(G.kn[0], y0 + 3.4, G.kn[0] + 8.2 - i, y0); c.stroke(); c.restore(); }
      softEllipse(c, G.kn[0], G.kn[1] + 3, 8.4, 5.6, 0, COL.pantsSh, .35); }
    else if (bend > .06) { softEllipse(c, G.kn[0] + inner[0] * 9, G.kn[1] + inner[1] * 9, 5 + bend * 3, 4 + bend * 9, Math.atan2(inner[1], inner[0]) + 1.57, COL.pantsSh, Math.min(.85, bend * 1.6));
      softEllipse(c, G.kn[0] - inner[0] * 4, G.kn[1] - inner[1] * 4, 5, 4.4, 0, COL.pantsHi, Math.min(.45, bend * 1.1)); }
    if (!backV && bend > .13) {   // knee creases: short radial folds at the inner side of the bend (none when the leg is nearly straight)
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
    if (!far && s.view !== 'back') { const q0 = [s.hpN[0] + fw * 10, s.hip[1] + 4], q1 = [s.hpN[0] + fw * 19, s.hip[1] + 24]; c.save(); unionPath(c, G.trou); c.clip(); c.strokeStyle = COL.pantsSh;   // v6b: pocket slit clipped to the trouser leg (it stuck out below the thigh when seated)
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
    const fr = s.fr || 0, cN = [sN[0] + fw * lerp(3, 2.5, fr), sN[1] + 30], cF = [sF[0] - fw * lerp(2, 2.5, fr), sF[1] + 30], wN = [h[0] - fw * lerp(32, 30, fr) * wk, h[1] - 20], wF = [h[0] + fw * lerp(28, 30, fr) * wk, h[1] - 20];
    const mN = mixp(cN, wN, .5), mF = mixp(cF, wF, .5), q1N = mixp(cN, wN, .28), q1F = mixp(cF, wF, .28);
    const P = [
      [nk[0] - fw * 9.4, nk[1] + 1], [nk[0] - fw * lerp(24, 19.5, fr) * wk, nk[1] + 8], [sN[0] - fw * 2, sN[1] - 8.5], cN,
      [q1N[0] - fw * 2.2, q1N[1]], [mN[0] - fw * 1.8, mN[1]], wN, [h[0] - fw * lerp(28.5, 27, fr) * wk, h[1] - 6.5], [h[0] + fw * lerp(25.5, 27, fr) * wk, h[1] - 6.5], wF,
      [mF[0] + fw * 1.8, mF[1]], [q1F[0] + fw * 2.2, q1F[1]], cF, [sF[0] + fw * 2, sF[1] - 8.5], [nk[0] + fw * lerp(15.5, 19.5, fr) * wk, nk[1] + 6], [nk[0] + fw * 9.4, nk[1] + 1]];
    if (s.prof) { const px = [-8, -16, -20, -22, -21, -19, -17, -20, 20, 17, 17, 19, 21, 17, 12, 8], ay = y => nk[0] + (h[0] - nk[0]) * ((y - nk[1]) / ((h[1] - nk[1]) || 1)); P.forEach((q, i) => { q[0] = lerp(q[0], ay(q[1]) + fw * px[i], s.prof); }); }   // v7: true-profile torso (thin, chest forward)
    return P;
  }
  function torsoPath(c, s, keep) { smoothPoly(c, torsoPts(s), keep); }
  function torsoFrame(c, s, fn) { // local frame on the chest: origin = neck base, x across (toward facing), y along the torso (down)
    c.save(); c.translate(s.neck[0] + s.dir * 3, s.neck[1] + 5); c.rotate(s.la); fn(); c.restore();
  }
  function pelvisParts(s) { const r = s.view === 'back' ? 19.6 : 17.4; return [[[s.hip[0] - s.fw * s.hs * .55, s.hip[1] + 1], r, [s.hip[0] + s.fw * s.hs * .55, s.hip[1] + 1], r]]; }   // v7: back view = hips a little wider than the waist
  function drawBody(c, s, E) {
    const fw = s.fw, sg = s.dir >= 0 ? 1 : -1, hip = s.hip;
    const pel = pelvisParts(s), ht = hFade(s), neckP = [[[s.neck[0], s.neck[1] + 6], 9.3, [s.head[0] - sg * 6 * ht, s.head[1] + 8], 8.6]];
    // --- outline pass: one silhouette, no inner lines ---
    fillParts(c, pel, COL.ol, O);
    c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = COL.ol; torsoPath(c, s); c.lineWidth = 2 * O; c.stroke(); c.fill();
    fillParts(c, neckP, COL.ol, O);
    c.save(); c.translate(s.head[0], s.head[1]); c.rotate(s.ht); c.scale(s.hsc, s.hsc);
    if (ht < 1) {
    c.fillStyle = c.strokeStyle = COL.ol; headPath(c, s); c.lineWidth = FO_W(); c.stroke(); c.fill();
    c.beginPath(); c.ellipse(-sg * 25.5, 4.4, 6 + EO(), 8.5 + EO(), 0, 0, TAU); c.fill();
    if (s.fr > .5 || s.view === 'back') { c.beginPath(); c.ellipse(sg * 25.5, 4.4, 6 + EO(), 8.5 + EO(), 0, 0, TAU); c.fill(); }   // v7: both ears in front/back view
    c.save(); hstretch(c); hairPath(c, s); c.lineWidth = HO_W(); c.stroke(); c.restore(); }
    if (ht > 0) profileOutline(c, s);
    c.restore();
    // --- pelvis + belt ---
    shadeParts(c, pel, COL.pants, COL.pantsSh);
    // --- neck + chin shadow (v6b: drawn BEFORE the shirt so the shirt covers the neck's lower cap and the V throat continues the neck cleanly) ---
    { const hx = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), sh = hx(COL.skinSh), ax = (s.neck[0] + s.head[0]) / 2;   // v6b: neck shade = soft gradient on the right edge (was a hard-edged crescent strip)
      c.save(); unionPath(c, neckP); c.clip(); c.fillStyle = COL.skin; c.fillRect(ax - 14, s.head[1], 28, s.neck[1] - s.head[1] + 24);
      const g = c.createLinearGradient(ax - 1, 0, ax + 9.8, 0); g.addColorStop(0, 'rgba(' + sh + ',0)'); g.addColorStop(.55, 'rgba(' + sh + ',.42)'); g.addColorStop(1, 'rgba(' + sh + ',.8)'); c.fillStyle = g; c.fillRect(ax - 14, s.head[1], 28, s.neck[1] - s.head[1] + 24); c.restore(); }
    c.save(); unionPath(c, neckP); c.clip(); softEllipse(c, s.head[0] + s.dir * 4, s.head[1] + 30.5, 15, 6.5, 0, COL.skinSh, .75); c.restore();
    // --- shirt (shoulder mass, chest wider than waist) ---
    c.save(); torsoPath(c, s); c.fillStyle = COL.shirtSh; c.fill(); c.clip();
    c.translate(LT[0] * 1.1, LT[1] * 1.1); torsoPath(c, s); c.fillStyle = COL.shirt; c.fill(); c.translate(-LT[0] * 1.1, -LT[1] * 1.1);
    // soft folds: armpit (near side), side-waist drape, hem
    softEllipse(c, s.shN[0] + fw * 11, s.shN[1] + 22, 3.4, 13, -.1 * fw, COL.shirtSh, .4);
    softEllipse(c, s.shF[0] - fw * 3, s.shF[1] + 36, 4, 18, .08 * fw, COL.shirtSh, .3);
    softEllipse(c, hip[0] - fw * 2, hip[1] - 9, 27 * s.wk, 4, 0, COL.shirtSh, .45);
    
    c.restore();
    // shirt hem / waist folds: short soft creases rising from the hem, more when the body is flexed (sitting / leaning)
    { const flex = s.sit ? 1 : Math.min(1, Math.abs(s.la) * 9), hy = hip[1] - 6.5;
      for (const [x, side] of [[-27, 1], [-21, 1], [-15, 1], [20, -1], [14, -1]]) {
        const xx = hip[0] + fw * x * s.wk, up = 5 + flex * 4 + (side > 0 ? 0 : -1);
        line(c, [xx, hy - .6], [xx + fw * side * 2.6, hy - up], COL.shirtLn, .9, .3 + .4 * flex); line(c, [xx + 1.5, hy - .6], [xx + 1.5 + fw * side * 2.6, hy - up + 1], COL.shirtHi, 1.1, .45); }
      softEllipse(c, hip[0] - fw * 1, hy - 3, 24 * s.wk, 2.6, 0, COL.shirtSh, .35 + .3 * flex); }
    // --- collar, placket, buttons, chest pocket ---
    torsoFrame(c, s, s.view === 'back' ? () => backTorsoDetail(c, s) : (s.prof > .5 ? () => sideTorsoDetail(c, s) : () => {
      const x0 = 0, xv = -s.dir * 3; c.lineJoin = 'round';
      // v6b: no collar. Shallow V neckline (reads as a plain work shirt): skin V + thin fabric binding, placket starts at the apex
      c.fillStyle = COL.skin; c.beginPath(); c.moveTo(xv - 9.1, -4.4); c.lineTo(xv + 9.1, -4.4); c.lineTo(x0 + 1, 9); c.closePath(); c.fill();
      { const shc = [1, 3, 5].map(i => parseInt(COL.skinSh.substr(i, 2), 16)), g = c.createLinearGradient(xv - 1, 0, xv + 9.8, 0);   // v6b: continue the soft right-edge neck shade into the V throat, fading out downward
        g.addColorStop(0, 'rgba(' + shc + ',0)'); g.addColorStop(.55, 'rgba(' + shc + ',.42)'); g.addColorStop(1, 'rgba(' + shc + ',.8)');
        c.save(); c.clip(); c.fillStyle = g; for (let k = 0; k < 6; k++) { c.globalAlpha = 1 - k / 6; c.fillRect(xv - 12, -4.4 + k * 1.5, 24, 1.6); } c.restore(); c.globalAlpha = 1; }
      softEllipse(c, xv + 1, -1, 7, 4, 0, COL.skinSh, .5);
      c.strokeStyle = COL.shirtLn; c.lineWidth = 1.5; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(xv - 9.4, -4.4); c.lineTo(x0 + 1, 9.3); c.lineTo(xv + 9.4, -4.4); c.stroke();
      c.strokeStyle = COL.shirtHi; c.globalAlpha = .7; c.lineWidth = 1.4; c.beginPath(); c.moveTo(xv - 10.6, -2.6); c.lineTo(x0 + 1, 11.2); c.lineTo(xv + 10.6, -2.6); c.stroke(); c.globalAlpha = 1;
      c.strokeStyle = COL.shirtSh; c.lineWidth = 1.1; c.globalAlpha = .9; c.beginPath(); c.moveTo(x0 + 1, 9.5); c.lineTo(x0 + 1, 93); c.moveTo(x0 + 1 + sg * 5.2, 9.5); c.lineTo(x0 + 1 + sg * 5.2, 93); c.stroke(); c.globalAlpha = 1;  // placket edges
      for (let i = 0; i < 5; i++) { const by2 = 17 + i * 18; c.fillStyle = COL.cream; c.strokeStyle = COL.shirtLn; c.lineWidth = .9; c.beginPath(); c.arc(x0 + 1 + sg * 2.6, by2, 1.9, 0, TAU); c.fill(); c.stroke(); c.fillStyle = COL.shirtLn; c.fillRect(x0 + sg * 2.6 - .1, by2 - .9, .6, .6); c.fillRect(x0 + sg * 2.6 - .1, by2 + .4, .6, .6); }
      // chest pocket (one), with flap line and a soft shade
      const px = x0 - sg * 19, py = 38; c.strokeStyle = COL.shirtLn; c.lineWidth = 1.2; c.fillStyle = 'rgba(255,255,255,.08)';
      c.beginPath(); c.moveTo(px - 6.4, py); c.lineTo(px + 6.4, py); c.lineTo(px + 6.4, py + 11); c.quadraticCurveTo(px, py + 15.5, px - 6.4, py + 11); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(px - 6.4, py + 3.2); c.lineTo(px + 6.4, py + 3.2); c.globalAlpha = .6; c.stroke(); c.globalAlpha = 1;
      softEllipse(c, px + 2.4, py + 9, 3.2, 4.5, 0, COL.shirtSh, .35);
    }));
    // --- head ---
    c.save(); c.translate(s.head[0], s.head[1]); c.rotate(s.ht); c.scale(s.hsc, s.hsc); headDispatch(c, s, E); c.restore();
  }
  function frontHead(c, s, E) {
    const sg = s.dir >= 0 ? 1 : -1;
    if (s.view === 'back') { backHead(c, s); return; }
    if (s.fr > .5) { c.fillStyle = COL.skin; c.beginPath(); c.ellipse(sg * 25.5, 4.4, 6, 8.5, 0, 0, TAU); c.fill(); c.fillStyle = COL.skinSh; c.beginPath(); c.ellipse(sg * 25.5 - 1.2, 5.4, 4.6, 6.6, 0, 0, TAU); c.globalAlpha = .55; c.fill(); c.globalAlpha = 1; c.strokeStyle = COL.skinDk; c.lineWidth = 1.0; c.beginPath(); c.arc(sg * 25.5 - sg * 1, 3.6, 3.2, sg > 0 ? -.5 : 1.9, sg > 0 ? 2.4 : 4.5, false); c.stroke(); }   // v7: second ear (front view)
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
    c.strokeStyle = COL.skinDk; c.lineWidth = 1.2; c.globalAlpha = .34; c.beginPath(); c.moveTo(sg * 24, fy(8)); c.quadraticCurveTo(sg * 19 + s.dir * 4, fy(22), s.dir * 4.5 + sg * 7, fy(27)); c.stroke(); c.globalAlpha = 1;
    softEllipse(c, s.dir * 5.5 + 2, fy(26), 7, 2.5, 0, COL.skinHi, .45);
    c.restore();
    if (s.hair === 'A') hairShadowA(c, s);
    c.save(); hstretch(c); c.fillStyle = COL.hair; hairPath(c, s); c.fill(); hairDetail(c, s); c.restore();
    if (s.hair === 'A') { c.save(); hstretch(c); hairPath(c, s); c.clip(); hairRimA(c, sg); c.restore(); }
    face(c, s, E);
  }

  const FK = 1.09, FY = 2, fy = y => FY + (y - FY) * FK;   // v6b: face stretched vertically (oval), width unchanged
  const hstretch = c => { c.translate(0, FY); c.scale(1, FK); c.translate(0, -FY); };
  function headPath(c, s) { const ch = s.dir * 4.5, Y = fy; c.beginPath(); c.moveTo(0, Y(-29)); c.bezierCurveTo(16, Y(-29), 26, Y(-18), 26, Y(-5)); c.bezierCurveTo(26, Y(9), 20, Y(21), ch + 9, Y(27.5)); c.quadraticCurveTo(ch, Y(31.5), ch - 9, Y(27.5)); c.bezierCurveTo(-20, Y(21), -26, Y(9), -26, Y(-5)); c.bezierCurveTo(-26, Y(-18), -16, Y(-29), 0, Y(-29)); c.closePath(); }
  /* ---------- hair: three options on the same head. All coordinates are for a right-facing head and mirrored by sg.
     A = tight sides, longer top swept to the front.  B = short textured crop, graded sides, slight lift.  C = medium, soft waves, side fringe over part of the forehead.
     The fringe edge always stays >= ~3 units above the neutral brow line so eyes/brows remain readable. ---------- */
  const HAIR = {
    A: {
      top: [['M', -27.6, 3], ['C', -32.5, -16, -28.5, -32, -10, -37.5], ['C', 3, -42, 21, -42.5, 28.4, -29.5], ['C', 31, -22, 28.5, -9, 27.6, 3]],
      edge: d => [[26.5, -5], [24.5, -14.5], [15 + d, -21.5], [4 + d, -22.5], [-8 + d, -21], [-19 + d * .5, -15], [-26.6, -3]], sc: 0, crisp: 1,
      strands: [[[-24, -17], [-8, -33], [14, -34]], [[-15, -19], [0, -31], [20, -31]], [[-5, -21], [9, -29], [25, -25]], [[-26, -8], [-25, -14], [-23, -17]]],
      hi: [[-19, -26], [-4, -37], [16, -35]], fade: 0
    },
    B: {
      top: [['M', -27.6, 3], ['L', -28.6, -12], ['Q', -29, -28, -22, -33], ['L', -19, -38], ['L', -13.5, -34], ['L', -8, -40.5], ['L', -2, -35.5], ['L', 5, -41.5], ['L', 10, -35.5], ['L', 17, -39.5], ['L', 20, -33], ['Q', 28.5, -28, 28.6, -12], ['L', 27.6, 3]],
      edge: d => [[26.5, -5], [23, -14], [17 + d, -20], [10 + d, -17], [4 + d, -22], [-3 + d, -18], [-9 + d, -22.5], [-15 + d, -18.5], [-21 + d * .5, -14], [-26.6, -3]], sc: .2,
      strands: [[[-20, -22], [-18, -29], [-19, -36]], [[-10, -24], [-8, -32], [-8, -39]], [[0, -24], [3, -33], [5, -39]], [[12, -22], [15, -30], [17, -37]], [[22, -16], [24, -24], [25, -31]]],
      hi: [[-14, -28], [-3, -33], [8, -30]], fade: .7
    },
    C: {
      top: [['M', -26, 14], ['Q', -33, 11, -30.5, 6], ['C', -37, -12, -31, -34, -10, -39.5], ['C', 5, -45, 25, -42, 30.5, -26], ['C', 33.5, -15, 31.5, 4, 29, 12], ['Q', 27, 4, 27.6, -2]],
      edge: d => [[27.6, -2], [26, -10], [21 + d, -19], [12 + d, -20.5], [3 + d, -22], [-6 + d, -24], [-15 + d * .5, -24], [-24, -14], [-28, -2]], sc: 2.4,
      strands: [[[-22, -17], [-6, -37], [14, -38]], [[-14, -22], [4, -34], [25, -26]], [[3, -22], [14, -30], [27, -20]], [[-30, 0], [-31, -14], [-27, -26]], [[27, -8], [30, -16], [29, -24]]],
      hi: [[-18, -29], [0, -38], [19, -35]], fade: 0
    }
  };
  function edgeSeg(c, E, H) {   // fringe edge: crisp smooth curve (A), straight tufts (B), scalloped waves (C)
    if (H.crisp) { for (let i = 1; i < E.length; i++) { const a = E[i - 1], b = E[i], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (i === 1) c.lineTo(m[0], m[1]); else c.quadraticCurveTo(a[0], a[1], m[0], m[1]); } c.lineTo(E[E.length - 1][0], E[E.length - 1][1]); return; }
    for (let i = 1; i < E.length; i++) { const a = E[i - 1], b = E[i]; if (H.sc < .5) c.lineTo(b[0], b[1]); else c.quadraticCurveTo((a[0] + b[0]) / 2 + (i % 2 ? -1 : 1) * H.sc, (a[1] + b[1]) / 2 + 3.4, b[0], b[1]); }
  }
  function hairPath(c, s, noPath) {
    if (s.view === 'back') return backHairPath(c);
    const H = HAIR[s.hair] || HAIR.A, sg = s.dir >= 0 ? 1 : -1, d = Math.abs(s.dir) * 4, E = H.edge(d); c.save(); c.scale(sg, 1); c.beginPath();
    for (const q of H.top) { if (q[0] === 'M') c.moveTo(q[1], q[2]); else if (q[0] === 'L') c.lineTo(q[1], q[2]); else if (q[0] === 'Q') c.quadraticCurveTo(q[1], q[2], q[3], q[4]); else c.bezierCurveTo(q[1], q[2], q[3], q[4], q[5], q[6]); }
    c.lineTo(E[0][0], E[0][1]);
    edgeSeg(c, E, H);
    c.closePath(); c.restore();
  }
  /* ---------- v6b: hair A in three tones (dark base / mid locks / soft highlights) + cast shadows + rim light ---------- */
  const HT = { mid: '#2b3044', groove: '#090a0f', hi: [168, 188, 224] };
  const lens = (c, a, m, b, t) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0] + nx * t, m[1] + ny * t, b[0], b[1]); c.quadraticCurveTo(m[0] - nx * t, m[1] - ny * t, a[0], a[1]); c.closePath(); };
  const HA_MID = [[[-28, -5], [-31.5, -24], [-14, -37.5], 5.6], [[-22, -16.5], [-12, -35], [10, -38.5], 6.4], [[-12, -19], [4, -34], [24, -34.5], 6.4], [[-1, -21], [14, -30.5], [28.4, -27], 5.6]];
  const HA_HI_L = [[[3, -36.5], [15, -40.5], [27, -33.5], 3.4], [[-1, -30.5], [12, -36], [27.5, -29.5], 2.4], [[22.5, -13], [27.8, -24], [24.5, -33.5], 1.8]];   // facing-left mirror: same upper-left light, placed on the mirrored locks
  const HA_HI = [[[-19, -27], [-5, -38], [15, -36.5], 3.4], [[-15, -22.5], [-1, -32], [19, -30.5], 2.4], [[-27.5, -11], [-30.5, -25], [-18, -33.5], 2.7]];
  function hairToneA(c, sg) {   // local frame, mirrored by sg for the lock flow; highlights are drawn back in screen space so the key light stays upper-left
    for (const [a, m, b, t0] of HA_MID) { const t = t0 * .8; c.globalAlpha = .4; c.fillStyle = HT.mid; lens(c, a, m, b, t + 1.2); c.fill(); c.globalAlpha = .95; lens(c, a, m, b, t); c.fill(); }
    c.globalAlpha = 1; c.strokeStyle = HT.groove; c.lineWidth = 1.1; c.lineCap = 'round';
    for (const [a, m, b, t] of HA_MID) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; c.globalAlpha = .9; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0] + dy / l * t * 1.05, m[1] - dx / l * t * 1.05, b[0], b[1]); c.stroke(); }
    c.globalAlpha = 1;
    c.save(); if (sg > 0) c.scale(sg, 1);
    for (const [a, m, b, t] of (sg > 0 ? HA_HI : HA_HI_L)) for (const [k, al] of [[1.9, .09], [1.3, .2], [.8, .44]]) { c.fillStyle = 'rgba(' + HT.hi + ',' + al + ')'; lens(c, a, m, b, t * k); c.fill(); }
    c.restore();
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
    c.save(); c.scale(sg, 1); c.strokeStyle = H.crisp ? '#0d0f17' : COL.hairLn; c.lineWidth = H.crisp ? 1.9 : 1.1; c.globalAlpha = H.crisp ? 1 : .9; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(E[0][0], E[0][1]);   // hairline edge
    edgeSeg(c, E, H); c.stroke(); c.restore();
  }



  /* ---------- v7: TRUE PROFILE (view 'side': prof/hprof 1, dir = +-1). Torso = thin profile (see torsoPts), head = single eye, one ear, side hair, nose/lips/chin in the silhouette. ---------- */
  const hFade = s => { const h = Math.max(0, Math.min(1, ((s.hprof || 0) - .3) / .4)); return h * h * (3 - 2 * h); };   // 0 = 3/4 head, 1 = profile head, smooth in between (cross-fade)
  let PROF = null;
  function profPaths() {
    return PROF || (PROF = {
      skin: new Path2D('M-26,-3 C-26,-20 -14,-31 2,-31 C16,-31 23.5,-23 24,-14 C24.6,-11 24.8,-9.5 23.2,-6.5 C22.2,-4.4 22.6,-2.2 24.6,0.4 C27.6,3.4 31.2,5.8 30.6,8 C30.2,9.6 27.6,10.2 25.6,10.2 C25.2,11.8 25.8,13.4 26.2,14.4 C25.6,15.6 24.8,16.2 24.4,16.8 C25.4,17.8 26,19 25.4,20.2 C24.2,21.4 23.4,22.4 23.4,24.6 C23.4,28 20,31.2 15,31.8 C9,32.4 4,30.6 -1,27 C-10,24 -18,19 -23,10 C-25.4,5.4 -26,1 -26,-3 Z'),
      hair: new Path2D('M24.2,-13.4 C25.6,-27 14,-35.4 -1,-35.4 C-18,-35.4 -29,-22 -28,-4 C-27.6,8 -24,16.4 -19,21 C-15,17 -12.4,10.4 -9.6,4.4 L-8.6,-1 C-5.4,-3.6 0.6,-5.6 5,-8.4 C11.4,-10.6 18.4,-9.4 24.2,-13.4 Z')
    });
  }
  function profileOutline(c, s) {
    const P = profPaths(), sg = s.dir >= 0 ? 1 : -1; c.save(); c.scale(sg, 1); c.fillStyle = c.strokeStyle = COL.ol; c.lineJoin = 'round';
    c.lineWidth = FO_W(); c.stroke(P.skin); c.fill(P.skin); c.lineWidth = HO_W(); c.stroke(P.hair); c.restore();
  }
  function headDispatch(c, s, E) {
    const t = hFade(s); if (t <= 0) return frontHead(c, s, E); if (t >= 1) return profileHead(c, s, E);
    const m = c.getTransform(), k = Math.hypot(m.a, m.b), R = 64, sz = Math.ceil(2 * R * k);
    for (const [fn, al] of [[frontHead, 1 - t], [profileHead, t]]) {
      const o = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(sz, sz) : Object.assign(document.createElement('canvas'), { width: sz, height: sz }), g = o.getContext('2d');
      g.translate(sz / 2, sz / 2); g.scale(k, k); g.lineCap = 'round'; g.lineJoin = 'round'; fn(g, s, E); c.save(); c.globalAlpha = al; c.drawImage(o, -R, -R, 2 * R, 2 * R); c.restore();
    }
  }
  function profileHead(c, s, E) {
    const P = profPaths(), sg = s.dir >= 0 ? 1 : -1; c.save(); c.scale(sg, 1); c.lineJoin = 'round';
    // skin 2-tone (light upper-left stays in world space: undo the mirror for the offset)
    c.fillStyle = COL.skinSh; c.fill(P.skin); c.save(); c.clip(P.skin); c.translate(LT[0] * sg * .9, LT[1] * .9); c.fillStyle = COL.skin; c.fill(P.skin); c.translate(-LT[0] * sg * .9, -LT[1] * .9);
    softEllipse(c, 8, 22, 17, 5, 0, COL.skinSh, .5); softEllipse(c, 6, 11, 9, 6, 0, COL.skinSh, .28); softEllipse(c, 24, 25, 4, 3, 0, COL.skinHi, .4);
    c.strokeStyle = COL.skinDk; c.lineWidth = 1.1; c.globalAlpha = .4; c.beginPath(); c.moveTo(-14, 19); c.quadraticCurveTo(-3, 24, 7, 27.5); c.stroke(); c.globalAlpha = 1; c.restore();   // jaw line
    c.strokeStyle = COL.ol; c.lineWidth = FO_W(); c.stroke(P.skin);   // keep the face contour crisp over the neck
    // ear (single)
    c.fillStyle = COL.skin; c.beginPath(); c.ellipse(-3.5, 6.5, 5.4, 8, .1, 0, TAU); c.fill(); c.strokeStyle = COL.skinDk; c.lineWidth = 1; c.stroke();
    c.fillStyle = COL.skinSh; c.beginPath(); c.ellipse(-4.4, 7.3, 3.4, 5.6, .1, 0, TAU); c.globalAlpha = .6; c.fill(); c.globalAlpha = 1;
    c.beginPath(); c.arc(-3.4, 6, 2.2, 3.5, 6, false); c.stroke();
    // hair: dark mass, mid locks, soft highlight, crisp hairline
    c.fillStyle = COL.hair; c.fill(P.hair); c.save(); c.clip(P.hair);
    for (const [a, m, b, t0] of [[[-27, -2], [-26, -26], [-4, -35], 5.4], [[-15, -10], [-9, -31], [12, -35], 5.6], [[-4, -8], [8, -29], [24, -14], 5]]) { c.globalAlpha = .95; c.fillStyle = HT.mid; lens(c, a, m, b, t0 * .8); c.fill(); }
    c.globalAlpha = 1; c.strokeStyle = HT.groove; c.lineWidth = 1.1; c.lineCap = 'round';
    for (const q of [[[-22, 14], [-27, -6], [-12, -31]], [[-12, 6], [-18, -14], [2, -34]], [[2, -7], [8, -22], [18, -30]]]) { c.globalAlpha = .8; c.beginPath(); c.moveTo(q[0][0], q[0][1]); c.quadraticCurveTo(q[1][0], q[1][1], q[2][0], q[2][1]); c.stroke(); }
    c.globalAlpha = 1; for (const [a, m, b, t] of [[[-20, -24], [-4, -37], [16, -31], 3]]) for (const [k, al] of [[1.9, .09], [1.3, .2], [.8, .44]]) { c.fillStyle = 'rgba(' + HT.hi + ',' + al + ')'; lens(c, a, m, b, t * k); c.fill(); }
    c.restore(); c.strokeStyle = '#0d0f17'; c.lineWidth = 1.9; c.lineCap = 'round'; c.beginPath(); c.moveTo(5, -8.4); c.bezierCurveTo(11.4, -10.6, 18.4, -9.4, 24.2, -13.4); c.stroke();
    // face features (single eye, brow, nostril, mouth)
    const e = Object.assign({}, E, { look: [(E.look ? E.look[0] : 0) + .9, E.look ? E.look[1] : 0] }), ey = -4 + (E.pitch || 0) * .6; c.save(); c.translate(0, E.pitch || 0);
    if (E.pale) { c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(6, 4, 19, 22, 0, 0, TAU); c.fill(); }
    eye(c, 14.5, ey, .62, e); brow(c, 13.6, ey - 3.5 + E.bl[0] + 2, E.bl[1], E.bl[2], -1, 11);
    if (E.bags) { c.strokeStyle = COL.skinDk; c.lineWidth = 1; c.globalAlpha = .4 * Math.min(1, E.bags); c.beginPath(); c.moveTo(10.5, ey + 10.2); c.quadraticCurveTo(14.5, ey + 12.4, 18.4, ey + 10.2); c.stroke(); c.globalAlpha = 1; }
    if (E.stream) { const k = E.stream, x0 = 15.5, y0 = ey + 9.2, len = 5 + 4 * k; c.lineCap = 'round'; c.strokeStyle = 'rgba(143,176,200,' + (.55 * Math.min(1, k)) + ')'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + 1.2, y0 + len * .5, x0 + .6, y0 + len); c.stroke(); c.strokeStyle = 'rgba(214,236,250,' + (.85 * Math.min(1, k)) + ')'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + 1.2, y0 + len * .5, x0 + .6, y0 + len); c.stroke(); c.fillStyle = 'rgba(220,240,252,.95)'; c.strokeStyle = '#8fb0c8'; c.lineWidth = .8; c.beginPath(); c.ellipse(x0 + .6, y0 + len + 2.2, 2.1, 3, 0, 0, TAU); c.fill(); c.stroke(); }
    c.strokeStyle = COL.skinDk; c.lineWidth = 1; c.globalAlpha = .7; c.lineCap = 'round'; c.beginPath(); c.moveTo(26.8, 8); c.quadraticCurveTo(27.8, 9.6, 25.6, 9.8); c.stroke(); c.globalAlpha = 1;   // nostril
    const m = E.m; softEllipse(c, 21, 26, 7, 2.4, 0, COL.skinSh, .5);
    if (m.cry) { c.fillStyle = COL.mouth; c.strokeStyle = COL.ol; c.lineWidth = 1.4; c.beginPath(); c.moveTo(24.6, 16.6); c.quadraticCurveTo(19, 14.2, 15.8, 19.6); c.quadraticCurveTo(19, 22.6, 25.2, 20.6); c.quadraticCurveTo(23.4, 18.6, 24.6, 16.6); c.fill(); c.stroke(); }
    else if (m.o > 2.5) { c.fillStyle = COL.mouth; c.strokeStyle = COL.ol; c.lineWidth = 1.4; c.beginPath(); c.ellipse(22, 18.2, Math.min(5, m.o * .62 + 1.4), m.o * .8 + .8, 0, 0, TAU); c.fill(); c.stroke(); }
    else { c.strokeStyle = COL.mouth; c.lineWidth = 1.8 + (E.tense || 0) * .25; c.beginPath(); c.moveTo(24.6, 17); c.quadraticCurveTo(22 - (m.w - 6) * .2, 17.2 - (m.c || 0) * 2.5, 24.6 - m.w * 1.05, 17.2 + Math.max(0, -(m.c || 0)) * 2.4 - Math.max(0, m.c || 0) * 2.2); c.stroke(); }
    c.restore(); c.restore();
  }
  function sideTorsoDetail(c, s) {   // inside torsoFrame: front placket edge + buttons at the chest edge, side seam
    const sg = s.dir >= 0 ? 1 : -1; c.lineCap = 'round';
    c.strokeStyle = COL.shirtLn; c.lineWidth = 1.4; c.beginPath(); c.moveTo(sg * 6, -3); c.lineTo(sg * 12.5, 8.4); c.stroke();   // collar notch
    c.strokeStyle = COL.shirtSh; c.lineWidth = 1.2; c.globalAlpha = .9; c.beginPath(); c.moveTo(sg * 13.5, 9); c.lineTo(sg * 15.5, 93); c.stroke(); c.globalAlpha = .5; c.beginPath(); c.moveTo(-sg * 6, 22); c.quadraticCurveTo(-sg * 8, 58, -sg * 6, 92); c.stroke(); c.globalAlpha = 1;
    for (let i = 0; i < 5; i++) { const by = 17 + i * 18; c.fillStyle = COL.cream; c.strokeStyle = COL.shirtLn; c.lineWidth = .9; c.beginPath(); c.ellipse(sg * 14.4, by, 1.2, 1.9, 0, 0, TAU); c.fill(); c.stroke(); }
    softEllipse(c, -sg * 10, 40, 5, 22, 0, COL.shirtSh, .3);
  }

  /* ---------- v7: back view helpers ---------- */
  function backHairPath(c) {   // hair mass seen from behind (local head frame, before hstretch): skull cap + tapered nape
    c.beginPath(); c.moveTo(-27.6, 3); c.bezierCurveTo(-32.5, -16, -28.5, -32, -10, -37.5); c.bezierCurveTo(3, -42, 21, -42.5, 28.4, -29.5); c.bezierCurveTo(31, -22, 28.5, -9, 27.6, 3);
    c.bezierCurveTo(26, 12, 20, 18, 9, 21); c.quadraticCurveTo(0, 23, -9, 21); c.bezierCurveTo(-20, 18, -26, 12, -27.6, 3); c.closePath();
  }
  function backHead(c, s) {
    for (const e of [-1, 1]) {   // ears
      c.fillStyle = COL.skin; c.beginPath(); c.ellipse(e * 25.5, 4.4, 6, 8.5, 0, 0, TAU); c.fill();
      c.fillStyle = COL.skinSh; c.beginPath(); c.ellipse(e * 25.5 - e * 1.4, 5.4, 4.4, 6.6, 0, 0, TAU); c.globalAlpha = .6; c.fill(); c.globalAlpha = 1;
      c.strokeStyle = COL.skinDk; c.lineWidth = 1.0; c.beginPath(); c.arc(e * 25.5 - e * 1.2, 4, 3, e > 0 ? 2.1 : -.9, e > 0 ? 4.2 : 1.2, false); c.stroke();
    }
    headPath(c, s); c.strokeStyle = COL.ol; c.lineWidth = FO_W(); c.lineJoin = 'round'; c.stroke(); headPath(c, s); c.fillStyle = COL.skinSh; c.fill();   // nape / jaw skin under the hair
    c.save(); hstretch(c); backHairPath(c); c.fillStyle = COL.hair; c.fill(); c.save(); backHairPath(c); c.clip();
    for (const [a, m, b, t0] of [[[-28, 0], [-31, -22], [-12, -37], 6], [[-20, 10], [-26, -14], [-6, -36], 6], [[-8, 18], [-12, -10], [4, -35], 5.4], [[8, 18], [14, -8], [4, -33], 5.4], [[20, 10], [27, -12], [10, -35], 6], [[28, 0], [31, -20], [14, -37], 5.6]]) { c.globalAlpha = .9; c.fillStyle = HT.mid; lens(c, a, m, b, t0 * .8); c.fill(); }
    c.globalAlpha = 1; c.strokeStyle = HT.groove; c.lineWidth = 1.1; c.lineCap = 'round';
    for (const q of [[[-14, 18], [-18, -6], [-8, -30]], [[0, 22], [0, -2], [1, -32]], [[14, 18], [18, -6], [8, -30]], [[-24, 8], [-28, -10], [-18, -28]], [[24, 8], [28, -10], [18, -28]]]) { c.globalAlpha = .8; c.beginPath(); c.moveTo(q[0][0], q[0][1]); c.quadraticCurveTo(q[1][0], q[1][1], q[2][0], q[2][1]); c.stroke(); }
    c.globalAlpha = 1; c.beginPath(); c.arc(1, -31, 4.2, .4, 4.9); c.globalAlpha = .7; c.stroke(); c.globalAlpha = 1;   // crown whorl
    for (const [a, m, b, t] of [[[-21, -2], [-24, -22], [-6, -37], 3.2], [[-8, -34], [6, -40], [22, -33], 2.6]]) for (const [k, al] of [[1.9, .09], [1.3, .2], [.8, .44]]) { c.fillStyle = 'rgba(' + HT.hi + ',' + al + ')'; lens(c, a, m, b, t * k); c.fill(); }
    c.restore(); c.restore();
    softEllipse(c, 0, 24, 11, 3.6, 0, COL.skinDk, .35);   // shadow of the hair edge on the nape
  }
  function backTorsoDetail(c, s) {   // inside torsoFrame: no V neck / placket / buttons / pocket
    const w = 40 * s.wk; c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = COL.shirtLn; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-10.5, -3.5); c.quadraticCurveTo(0, 5.5, 10.5, -3.5); c.stroke();   // collar band seen from behind
    c.strokeStyle = COL.shirtHi; c.globalAlpha = .65; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-11, -1.5); c.quadraticCurveTo(0, 7.5, 11, -1.5); c.stroke(); c.globalAlpha = 1;
    c.strokeStyle = COL.shirtLn; c.lineWidth = 1.0; c.globalAlpha = .55; c.beginPath(); c.moveTo(-w, 12); c.quadraticCurveTo(0, 17, w, 12); c.stroke();   // yoke seam
    c.strokeStyle = COL.shirtSh; c.lineWidth = 1.2; c.globalAlpha = .55; c.beginPath(); c.moveTo(0, 17); c.lineTo(0.6, 94); c.stroke(); c.globalAlpha = 1;       // centre-back crease
    softEllipse(c, -w * .55, 52, 5, 22, .08, COL.shirtSh, .25); softEllipse(c, w * .55, 52, 5, 22, -.08, COL.shirtSh, .2);
  }
  function backPantsDetail(c, s) {   // v7 back view: waistband + belt loops, centre seam, seat curve, 2 back pockets (no fly / front shape). Drawn over both legs, below the shirt hem.
    const hx = s.hip[0], hy = s.hip[1]; c.save(); c.beginPath(); c.rect(hx - 60, hy - 6.5, 120, 300); c.clip();
    c.save(); unionPath(c, pelvisParts(s).concat(legGeom(s, 'N').trou, legGeom(s, 'F').trou)); c.clip(); c.lineCap = 'round'; c.lineJoin = 'round';
    softEllipse(c, hx - 11, hy + 14, 11.5, 15, .06, COL.pantsHi, .32); softEllipse(c, hx + 11, hy + 14, 11.5, 15, -.06, COL.pantsHi, .26);    // two seat cheeks
    softEllipse(c, hx, hy + 12, 3, 17, 0, COL.pantsSh, .7);                                                                                       // cleft
    for (const sx of [-1, 1]) { c.strokeStyle = COL.pantsSh; c.globalAlpha = .75; c.lineWidth = 2; c.beginPath(); c.moveTo(hx + sx * 2, hy + 31); c.quadraticCurveTo(hx + sx * 15, hy + 36, hx + sx * 27, hy + 29); c.stroke(); }   // under-seat crease
    c.globalAlpha = .85; c.strokeStyle = COL.pantsSh; c.lineWidth = 1.2; c.beginPath(); c.moveTo(hx, hy - 6); c.lineTo(hx + .4, hy + 28); c.stroke(); c.globalAlpha = 1;       // centre seam
    for (const sx of [-1, 1]) {   // back pockets: pentagon welt with flap line + stitch
      const px = hx + sx * 13.5, py = hy + 6.5; c.beginPath(); c.moveTo(px - 7.2, py); c.lineTo(px + 7.2, py); c.lineTo(px + 7.2, py + 10.5); c.lineTo(px, py + 14.2); c.lineTo(px - 7.2, py + 10.5); c.closePath();
      c.fillStyle = 'rgba(8,10,20,.16)'; c.fill(); c.strokeStyle = '#141722'; c.globalAlpha = .7; c.lineWidth = 1.1; c.stroke(); c.globalAlpha = .45; c.lineWidth = .9; c.beginPath(); c.moveTo(px - 7.2, py + 2.6); c.lineTo(px + 7.2, py + 2.6); c.stroke();
      c.strokeStyle = COL.pantsHi; c.globalAlpha = .5; c.lineWidth = .7; c.setLineDash([1.6, 1.6]); c.beginPath(); c.moveTo(px - 5.6, py + 4.2); c.lineTo(px - 5.6, py + 9.8); c.lineTo(px, py + 12.6); c.lineTo(px + 5.6, py + 9.8); c.lineTo(px + 5.6, py + 4.2); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
    c.fillStyle = '#1b2030'; c.fillRect(hx - 40, hy - 6.5, 80, 7.2); c.fillStyle = COL.pantsHi; c.globalAlpha = .4; c.fillRect(hx - 40, hy - 6.5, 80, 1.2); c.globalAlpha = 1;   // waistband
    c.strokeStyle = '#141722'; c.lineWidth = 1; c.globalAlpha = .8; c.beginPath(); c.moveTo(hx - 40, hy + .7); c.lineTo(hx + 40, hy + .7); c.stroke(); c.globalAlpha = 1;
    for (const lx of [-25, -13, 0, 13, 25]) { c.fillStyle = '#141722'; c.fillRect(hx + lx - 2.2, hy - 7.4, 4.4, 9.6); c.fillStyle = '#272d40'; c.fillRect(hx + lx - 1.4, hy - 6.6, 2.8, 8); }   // belt loops
    c.restore(); c.restore();
  }
  function shoeBack(c, s, side, pass) {   // shoe seen from behind / front: rounded heel block + cream sole
    const an = s['an' + side], far = side === 'F'; c.save(); c.translate(an[0], an[1]); c.lineJoin = 'round';
    if (pass === 'ol') { c.fillStyle = c.strokeStyle = COL.ol; c.lineWidth = 2 * O; c.beginPath(); c.roundRect(-13, -6, 26, 16, 6); c.fill(); c.stroke(); }
    else { c.fillStyle = COL.sole; c.beginPath(); c.roundRect(-12.4, 3.4, 24.8, 6.6, 3); c.fill(); c.strokeStyle = COL.soleLn; c.lineWidth = 1; c.beginPath(); c.moveTo(-11, 6.8); c.lineTo(11, 6.8); c.stroke();
      c.fillStyle = COL.shoeSh; c.beginPath(); c.roundRect(-12, -6, 24, 11, [6, 6, 2, 2]); c.fill(); c.save(); c.clip(); c.translate(LT[0] * .8, LT[1] * .8); c.fillStyle = far ? '#3d3029' : COL.shoe; c.beginPath(); c.roundRect(-12, -6, 24, 11, [6, 6, 2, 2]); c.fill(); c.restore();
      c.strokeStyle = '#6a574a'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-9.4, -4.6); c.quadraticCurveTo(0, -7.2, 9.4, -4.6); c.stroke();   // heel collar (back of the opening)
      c.strokeStyle = '#241a17'; c.lineWidth = 1.1; c.globalAlpha = .75; c.beginPath(); c.moveTo(0, -5.5); c.lineTo(0, 3.2); c.stroke(); c.globalAlpha = 1;   // heel seam
      c.fillStyle = '#5b4a40'; c.beginPath(); c.roundRect(-7.6, -2.2, 15.2, 5.2, 2.4); c.fill(); c.strokeStyle = '#241a17'; c.lineWidth = .8; c.globalAlpha = .6; c.stroke(); c.globalAlpha = 1;   // heel counter (stiffener) panel
      c.strokeStyle = '#9a8a76'; c.lineWidth = .8; c.globalAlpha = .55; c.beginPath(); c.moveTo(-10.4, 3.1); c.lineTo(10.4, 3.1); c.stroke(); c.globalAlpha = 1; }   // welt line above the back edge of the sole
    c.restore();
  }

  /* ---------- expressions ---------- */
  // bl/br: [yOffset, innerDrop (+ = angry, - = worried), arch]; lid:[top,bottom]; look:[x,y]; m: {w,c(curve),o(open),shift}
  const EXPR = {
    neutral:    { bl: [-11, 0, .3], br: [-11, 0, .3], lid: [.14, 0], look: [0, 0], pupil: 1, m: { w: 7, c: 0 } },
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
  Object.assign(EXPR, {   // v6b additions (existing expressions untouched)
    betrayed:   { bl: [-8, -5.6, .4], br: [-8, -5.6, .4], lid: [.2, .12], look: [0, .75], pupil: .88, m: { w: 6.4, c: -.45 }, pale: .7, pitch: 1.5, tense: .5 },
    heldAnger:  { bl: [-6, 4.6, -.25], br: [-6, 4.6, -.25], lid: [.24, .1], look: [.1, .1], pupil: .88, m: { w: 7.8, c: -.08 }, tense: 1, bags: .25 },
    teary:      { bl: [-10, -3.8, .5], br: [-10, -3.8, .5], lid: [.16, .22], look: [0, .35], pupil: 1.12, m: { w: 5.8, c: -.24 }, tear: 1, pitch: 1 },
    forcedSmile:{ bl: [-12.5, -2.4, .45], br: [-12.5, -2.4, .45], lid: [.3, 0], look: [.1, .2], pupil: 1, m: { w: 9.2, c: .5 }, bags: .5, tense: 1 }
  });
  Object.assign(EXPR, {   // v7 additions (level 1): cry = streaming tears + downturned open mouth (no teeth, never reads as a smile)
    cry:        { bl: [-9, -6.4, .3], br: [-9, -6.4, .3], lid: [.36, .3], look: [0, .55], pupil: 1.12, m: { w: 7.4, c: -.8, o: 3.6, cry: 1 }, tear: 1, stream: 1, pitch: 1.6, tense: 1, bags: .7 },
    exhaustedTear: { bl: [-7, -2, -.1], br: [-7, -2, -.1], lid: [.6, .12], look: [0, .9], pupil: 1, m: { w: 6, c: -.2 }, tear: 1, stream: .6, pitch: 3.5, bags: 1 }
  });
  const EXPR_NAMES6 = ['shock', 'betrayed', 'heldAnger', 'teary', 'forcedSmile'];
  const EXPR_NAMES = ['happy', 'doubt', 'shock', 'painHold', 'sadStill', 'exhausted', 'tiredPolite', 'hesitate', 'resolute'];
  function exprMix(a, b, k) {
    const arr = (x, y) => x.map((v, i) => lerp(v, y[i], k)), o = {};
    o.bl = arr(a.bl, b.bl); o.br = arr(a.br, b.br); o.lid = arr(a.lid, b.lid); o.look = arr(a.look, b.look); o.pupil = lerp(a.pupil || 1, b.pupil || 1, k);
    o.wide = lerp(a.wide || 1, b.wide || 1, k); o.pitch = lerp(a.pitch || 0, b.pitch || 0, k); o.bags = lerp(a.bags || 0, b.bags || 0, k);
    o.blush = lerp(a.blush || 0, b.blush || 0, k); o.pale = lerp(a.pale || 0, b.pale || 0, k); o.sweat = k > .5 ? b.sweat : a.sweat; o.tear = lerp(a.tear || 0, b.tear || 0, k); o.stream = lerp(a.stream || 0, b.stream || 0, k); o.tense = lerp(a.tense || 0, b.tense || 0, k);
    const ma = a.m, mb = b.m; o.m = { w: lerp(ma.w, mb.w, k), c: lerp(ma.c || 0, mb.c || 0, k), o: lerp(ma.o || 0, mb.o || 0, k), shift: lerp(ma.shift || 0, mb.shift || 0, k), cry: (k > .5 ? mb.cry : ma.cry) ? 1 : 0 };
    return o;
  }
  const MOUTH = { mm: { w: 6.4, c: -.04, tense: 1 }, ah: { w: 6.4, c: 0, o: 5.2, tongue: 1 }, ee: { w: 9.4, c: 0, o: 3, teeth: 1 }, oh: { w: 3.9, c: 0, o: 4.9, tongue: .6 }, ou: { w: 3.2, c: 0, o: 3.4 } };   // v6b: 5 mouth shapes for speech
  const getE0 = st => { const e = st.E; if (!e) return EXPR.neutral; return typeof e === 'string' ? (EXPR[e] || EXPR.neutral) : e; };
  const getE = st => { let e = getE0(st); if (st.mouth || st.blink || st.pitch !== undefined || st.look) { e = Object.assign({}, e); if (st.mouth) e.m = Object.assign({}, MOUTH[st.mouth]); if (st.blink) e.blink = st.blink; if (st.pitch !== undefined) e.pitch = st.pitch; if (st.look) e.look = st.look; } return e; };

  /* ---------- face (head-local frame). Line weights: silhouette 2.6 > eyelid 2.0 > brow/mouth ~1.8 > nose/ear/crease 1.0-1.2 ---------- */
  const gcache = new WeakMap();
  function irisGrad(c) { let g = gcache.get(c); if (!g) { g = c.createRadialGradient(0, -1.6, .4, 0, 0, 5.8); g.addColorStop(0, COL.irisB); g.addColorStop(.55, '#4d3427'); g.addColorStop(1, COL.irisA); gcache.set(c, g); } return g; }
  function eye(c, x, y, ws, E) {
    const bl = E.blink || 0, lid = bl ? [lerp(E.lid[0], 1, bl), E.lid[1] * (1 - bl)] : E.lid, rx = 7.5 * ws * (E.wide || 1), ry = 8.6 * (E.wide || 1);
    c.save(); c.translate(x, y);
    c.save(); c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.clip();
    c.fillStyle = COL.eyeW; c.fillRect(-12, -12, 24, 24); softEllipse(c, 0, -ry + 1, rx, 3.2, 0, '#c9c4c4', .5);      // sclera + upper-lid shadow
    c.save(); c.translate(E.look[0] * 2.8 * ws, E.look[1] * 3); c.scale(ws, 1);
    c.fillStyle = irisGrad(c); c.beginPath(); c.arc(0, 0, 5.8, 0, TAU); c.fill();
    c.fillStyle = '#0c0a0d'; c.beginPath(); c.ellipse(0, 0, 2.7 * E.pupil, 2.8 * E.pupil, 0, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-1.9, -2.1, 1.5, 0, TAU); c.fill(); c.beginPath(); c.arc(1.8, 1.9, .8, 0, TAU); c.fill();    // 2 highlights
    c.restore();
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
    if (lid[1] > .02) { const ly = ry - 2 * ry * lid[1]; c.moveTo(-rx * .85, ly + 1); c.quadraticCurveTo(0, ly - 14 * lid[1], rx * .85, ly + 1); } else c.ellipse(0, 0, rx, ry, 0, .25, Math.PI - .25);
    c.stroke(); c.globalAlpha = 1;
    if (E.tear > .5) { c.fillStyle = 'rgba(215,236,250,.95)'; c.strokeStyle = '#8fb0c8'; c.lineWidth = .8; c.beginPath(); c.ellipse(rx * .38, ry + 1.6, 1.5, 2.1, 0, 0, TAU); c.fill(); c.stroke(); }
    c.restore();
    if (E.bags) { c.save(); c.strokeStyle = COL.skinDk; c.lineWidth = 1.0; c.globalAlpha = .42 * Math.min(1, E.bags); c.beginPath(); c.moveTo(x - rx * .9, y + ry + 2.2); c.quadraticCurveTo(x, y + ry + 5, x + rx * .9, y + ry + 2.2); c.stroke();
      c.globalAlpha = .16 * Math.min(1, E.bags); c.fillStyle = COL.skinDk; c.beginPath(); c.ellipse(x, y + ry + 3.2, rx * .95, 2.3, 0, 0, TAU); c.fill(); c.restore(); }
  }
  function brow(c, x, y, inner, arch, os, w) {
    const xi = x - os * w * .5, xo = x + os * w * .5, yi = y + inner, yo = y + 1, my = (yi + yo) / 2 - arch * 3.2 - 1;
    c.fillStyle = COL.hair; c.beginPath(); c.moveTo(xi, yi - 1.5); c.quadraticCurveTo(x, my - 1.3, xo, yo - .3); c.quadraticCurveTo(x, my + 1.5, xi, yi + 1.5); c.closePath(); c.fill();
    c.beginPath(); c.arc(xi, yi, 1.5, 0, TAU); c.fill();
  }
  function face(c, s, E) {
    const dir = s.dir, sg = dir >= 0 ? 1 : -1, fx = dir * 7.5, ey = fy(1) + .6 + (E.pitch || 0) * .6;
    c.save(); c.translate(0, E.pitch || 0);
    const xb = fx - sg * 11, xf = fx + sg * 10.2, wf = 1 - .28 * Math.abs(dir);
    if (E.blush) { c.fillStyle = COL.blush; c.beginPath(); c.ellipse(xb - sg, fy(11), 5.2, 3.4, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(xf + sg, fy(11), 5.2 * wf, 3.4, 0, 0, TAU); c.fill(); }
    if (E.pale) { c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(fx, fy(4), 21, 24, 0, 0, TAU); c.fill(); }
    eye(c, xb, ey, 1, E); eye(c, xf, ey, wf, E);
    brow(c, xb, ey - 3.5 + E.bl[0], E.bl[1], E.bl[2], -sg, 14); brow(c, xf, ey - 3.5 + E.br[0], E.br[1], E.br[2], sg, 14 * wf);
    if (E.stream) { const k = E.stream; for (const [ex, sd] of [[xb, -sg], [xf, sg]]) {   // v7: tear track down the cheek + hanging drop
      const x0 = ex + sd * 1.5, y0 = ey + 8.4, len = 5 + 4 * k, bend = sd * 2.2; c.save(); c.lineCap = 'round';
      c.strokeStyle = 'rgba(143,176,200,' + (.55 * Math.min(1, k)) + ')'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + bend, y0 + len * .5, x0 + bend * .6, y0 + len); c.stroke();
      c.strokeStyle = 'rgba(214,236,250,' + (.85 * Math.min(1, k)) + ')'; c.lineWidth = 2.0; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + bend, y0 + len * .5, x0 + bend * .6, y0 + len); c.stroke();
      c.fillStyle = 'rgba(220,240,252,.95)'; c.strokeStyle = '#8fb0c8'; c.lineWidth = .8; c.beginPath(); c.ellipse(x0 + bend * .6, y0 + len + 2.2, 2.1, 3, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); } }
    // nose: mass + shade on the far side from the light + tip highlight + nostril tick (thin)
    const nx = fx + sg * 2.4, ny = ey + 11;
    softEllipse(c, nx + 2.6, ny - 2.5, 2.6, 7, .08, COL.skinSh, .7); softEllipse(c, nx + .8, ny + 1.4, 3.8, 3, 0, COL.skinSh, .5);
    softEllipse(c, nx - 1, ny - .6, 1.7, 1.5, 0, COL.skinHi, .85);
    c.strokeStyle = COL.skinDk; c.lineWidth = 1.0; c.lineCap = 'round'; c.globalAlpha = .75; c.beginPath(); c.moveTo(nx + 3.1, ny - .2); c.quadraticCurveTo(nx + 2.6, ny + 2.8, nx - .6, ny + 2.6); c.stroke(); c.globalAlpha = .3; c.beginPath(); c.moveTo(nx + 2.4, ey + 4); c.lineTo(nx + 2.9, ny - 2); c.stroke(); c.globalAlpha = 1;
    // mouth: one thin line (or small closed-dark oval for shock); symmetrical unless E.m.shift (whole mouth off-centre, never one corner up)
    const m = E.m, my = fy(18.6), mx = fx + sg * 1.5 + (m.shift || 0) * sg;
    softEllipse(c, mx, my + 5.6, m.w * .55 + 1, 2.2, 0, COL.skinSh, .55);      // soft chin-lip shade
    if (m.cry) {   // v7: open downturned mouth (arch), dark inside + tongue, no teeth
      const mw = m.w, up = 5.2, dn = m.o + 3.2; c.fillStyle = COL.mouth; c.strokeStyle = COL.ol; c.lineWidth = 1.5; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(mx - mw, my + 3.2); c.quadraticCurveTo(mx, my - up * 1.5, mx + mw, my + 3.2); c.quadraticCurveTo(mx + mw * .55, my + dn + 1.5, mx, my + dn + 1.8); c.quadraticCurveTo(mx - mw * .55, my + dn + 1.5, mx - mw, my + 3.2); c.closePath(); c.fill(); c.stroke();
      c.save(); c.clip(); c.fillStyle = '#b5605a'; c.beginPath(); c.ellipse(mx, my + dn + .4, mw * .55, 2.6, 0, 0, TAU); c.fill(); c.restore();
    } else if (m.o > 2.5) { c.fillStyle = COL.mouth; c.strokeStyle = COL.ol; c.lineWidth = 1.4; c.beginPath(); c.ellipse(mx, my + 1, m.w, m.o, 0, 0, TAU); c.fill(); c.stroke();
      if (m.teeth || m.tongue) { c.save(); c.beginPath(); c.ellipse(mx, my + 1, m.w - .7, m.o - .7, 0, 0, TAU); c.clip(); if (m.teeth) { c.fillStyle = '#f3efe6'; c.fillRect(mx - m.w, my + 1 - m.o, 2 * m.w, m.o * .85); } if (m.tongue) { c.fillStyle = '#b5605a'; c.beginPath(); c.ellipse(mx, my + 1 + m.o * .85, m.w * .62, m.o * .62 * m.tongue, 0, 0, TAU); c.fill(); } c.restore(); } }
    else { c.strokeStyle = COL.mouth; c.lineWidth = 1.9 + (E.tense || 0) * .25; c.lineCap = 'round'; c.beginPath(); c.moveTo(mx - m.w, my + (m.c < 0 ? -m.c * 1.5 : 0) * .4); c.quadraticCurveTo(mx, my + m.c * 9, mx + m.w, my + (m.c < 0 ? -m.c * 1.5 : 0) * .4); c.stroke(); }
    if (E.sweat) { const sx = fx - sg * 21, sy = fy(-9); c.fillStyle = COL.sweat; c.strokeStyle = COL.ol; c.lineWidth = 1.1; c.beginPath(); c.moveTo(sx, sy - 6); c.quadraticCurveTo(sx + 5, sy + 1, sx, sy + 5); c.quadraticCurveTo(sx - 5, sy + 1, sx, sy - 6); c.fill(); c.stroke(); }
    c.restore();
  }

  /* v8 hook: draw ONLY the v7 head (+ the v7 neck capsule when opts.neck) for the state `st`, in the local frame of rig(st) (caller translates so that rig.neck lands on its 3D neck). */
  function drawHeadOnly(c, st, opts) {
    const s = rig(st), E = getE(st), sg = s.dir >= 0 ? 1 : -1, ht = hFade(s); const lr = rotv(LT0, -(s.rot || 0)); LT[0] = lr[0]; LT[1] = lr[1];
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    if (opts && opts.neck) { const nP = [[[s.neck[0], s.neck[1] + 6], 9.3, [s.head[0] - sg * 6 * ht, s.head[1] + 8], 8.6]]; fillParts(c, nP, COL.ol, O); shadeParts(c, nP, COL.skin, COL.skinSh); }
    c.save(); c.translate(s.head[0], s.head[1]); c.rotate(s.ht); c.scale(s.hsc, s.hsc);
    if (ht < 1) { c.fillStyle = c.strokeStyle = COL.ol; headPath(c, s); c.lineWidth = FO_W(); c.stroke(); c.fill();
      c.beginPath(); c.ellipse(-sg * 25.5, 4.4, 6 + EO(), 8.5 + EO(), 0, 0, TAU); c.fill();
      if (s.fr > .5 || s.view === 'back') { c.beginPath(); c.ellipse(sg * 25.5, 4.4, 6 + EO(), 8.5 + EO(), 0, 0, TAU); c.fill(); }
      c.save(); hstretch(c); hairPath(c, s); c.lineWidth = HO_W(); c.stroke(); c.restore(); }
    if (ht > 0) profileOutline(c, s);
    c.restore();
    c.save(); c.translate(s.head[0], s.head[1]); c.rotate(s.ht); c.scale(s.hsc, s.hsc); headDispatch(c, s, E); c.restore();
    c.restore(); return s;
  }

  /* ---------- public draw ---------- */
  function draw(c, x, y, sc, st) {
    st = st || {}; const s = rig(st), E = getE(st), pr = st.props || {}; if (st.arm3d) s.a3 = st;
    const lr = rotv(LT0, -(s.rot || 0)); LT[0] = lr[0]; LT[1] = lr[1];   // v7: keep the key light upper-left in WORLD space when the body is rotated
    c.save(); c.translate(x, y); c.scale(sc || 1, sc || 1); c.lineCap = 'round'; c.lineJoin = 'round';
    if (s.rot) { c.translate(s.hip[0], s.hip[1]); c.rotate(s.rot); c.translate(-s.hip[0], -s.hip[1]); }
    const run = list => { if (list) for (const f of (Array.isArray(list) ? list : [list])) f(c, s); };
    const k = n => !(st.dbgSkip && st.dbgSkip.includes(n));   // debug/measurement only: st.dbgSkip = ['legF','armF','body','legN','armN']
    let sF = 'F', sN = 'N'; if (s.a3 && root.NATEE7ARM3D && root.NATEE7ARM3D.depth(s, st, 'N') < root.NATEE7ARM3D.depth(s, st, 'F')) { sF = 'N'; sN = 'F'; }   // arm3d: the arm that is farther from the camera goes behind the body
    if (k('legF')) drawLeg(c, s, 'F'); run(pr.F); if (k('armF')) drawArm(c, s, sF, st['hand' + sF], false);
    if (k('body')) drawBody(c, s, E); run(pr.mid);
    const thighUp = unit(s.hpN, s.knN)[1] > .55;   // standing/walking: belt over the leg tops; sitting: the near thigh covers the belt
    /* v6b: belt removed */
    if (k('legN')) drawLeg(c, s, 'N'); if (s.view === 'back' && k('legN')) backPantsDetail(c, s); run(pr.N); if (k('armN')) drawArm(c, s, sN, st['hand' + sN], true); run(pr.top);
    c.restore();
    s.world = p => toWorld(s, p, x, y, sc);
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
    handsEmpty:  t => ({ t, dir: .55, hNr: [40, 52], hFr: [44, 56], fN: [-8, -10], fF: [9, -10] })
  };
  const HANDS = { stand: ['relax', 'relax'], walkPass: ['relax', 'relax'], walkMid: ['relax', 'relax'], walkContact: ['relax', 'relax'], walkBox: ['flat', 'flat'], sitChair: ['relax', 'relax'], sitFloor: ['relax', 'relax'], armRaise: ['open', 'relax'], coffee: ['grip', 'relax'], standStill: ['relax', 'relax'], standBreath: ['relax', 'relax'], standBreath60: ['relax', 'relax'], sipCup: ['grip', 'relax'], sideTurn: ['relax', 'relax'], lookUp: ['relax', 'relax'], lookDown: ['relax', 'relax'], handsEmpty: ['open', 'open'], typing: ['type', 'type'], mouse: ['mouse', 'type'], doc: ['pinch', 'pinch'], phone: ['grip', 'relax'], wallet: ['flat', 'flat'] };

  root.NATEE7 = { toWorld, rotv, OLK, hairMaskA, MOUTH, EXPR_NAMES6, draw, rig, ik2, COL, SUB_COLOR, LEN, JOINTS, EXPR, EXPR_NAMES, exprMix, POSE, HANDS, HK, eye, brow, getE, drawHeadOnly, capSub, softEllipse, O, LT, handGeom, armGeom, legGeom, footCycle, VERSION: '7', HAIR_NAMES: ['A', 'B', 'C'] };
})(typeof window !== 'undefined' ? window : globalThis);
