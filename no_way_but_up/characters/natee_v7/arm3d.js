/* NATEE v7 arm3d (prototype): one 3D arm+hand rig (shoulder -> elbow -> wrist -> hand, x,y,z) projected to 2D at any view yaw, depth-sorted capsules,
   merged into ONE thick outline + flat 2-tone fills (same v7 style). Enabled per state with `arm3d:true` (states without it render exactly as before).
   Body frame: X = body right (screen +x at yaw 0, N arm at -X, F arm at +X), Y down, Z = front of the body (toward the camera at yaw 0).
   View yaw (deg, st.yaw): 0 front, 90 = body faces screen-right (side), 180 back, 270 faces left.  screen.x = X cos y + Z sin y ; depth = -X sin y + Z cos y (larger = nearer).
   Per-arm params (X = N | F), all degrees: abdX (spread out from the body, +out)  flX (raise forward, +)  elX (elbow bend 0..150)  twX (elbow plane: 0 = bends forward, 90 = bends inward/ toward body)
   wrX (wrist flex, + toward palm)  wdX (wrist sideways deviation)  rlX (forearm roll: hand rotates about the forearm axis, 0 = palm toward the thigh).  Missing abd/el/wr fall back to shA/elA/wrA.
   Hand presets: st.handN / st.handF (relax, grip, open, flat, point, ...) as in v7. */
(function (root) {
  'use strict';
  const D2R = Math.PI / 180, TAU = Math.PI * 2, HW = 47.9;   // HW = half shoulder width used for the 3D shoulder anchor
  const N7 = () => root.NATEE7;
  const v3 = (x, y, z) => [x, y, z], add3 = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len3 = a => Math.hypot(a[0], a[1], a[2]) || 1, nrm3 = a => { const l = len3(a); return [a[0] / l, a[1] / l, a[2] / l]; };
  const rotAxis = (v, ax, ang) => { const c = Math.cos(ang), s = Math.sin(ang), k = nrm3(ax), d = dot3(k, v), cr = cross3(k, v); return [v[0] * c + cr[0] * s + k[0] * d * (1 - c), v[1] * c + cr[1] * s + k[1] * d * (1 - c), v[2] * c + cr[2] * s + k[2] * d * (1 - c)]; };
  const perp = (v, w) => { const d = dot3(v, w); return nrm3([w[0] - v[0] * d, w[1] - v[1] * d, w[2] - v[2] * d]); };

  function yawOf(s, st) { return (st.yaw || 0) * D2R * (s.fw < 0 ? -1 : 1); }
  function proj(p, yaw, sh2, sh3) { const c = Math.cos(yaw), sn = Math.sin(yaw); return [sh2[0] + (p[0] - sh3[0]) * c + (p[2] - sh3[2]) * sn, sh2[1] + (p[1] - sh3[1]), -(p[0]) * sn + p[2] * c]; }

  /* solve the arm (3D points relative to the body, shoulder at its 3D anchor) */
  function solve(s, st, side) {
    const sgn = side === 'N' ? -1 : 1, g = k => st[k + side];
    const abd = (g('abd') !== undefined ? g('abd') : (g('shA') !== undefined ? -sgn * g('shA') : 4)) * D2R, fl = (g('fl') || 0) * D2R;
    const el = (g('el') !== undefined ? g('el') : (g('elA') !== undefined ? Math.abs(g('elA')) : 10)) * D2R, tw = (g('tw') || 0) * D2R;
    const wr = (g('wr') !== undefined ? g('wr') : 0) * D2R, wd = (g('wd') || 0) * D2R, rl = (g('rl') || 0) * D2R;
    const S = v3(sgn * HW, 0, 0), L = N7().LEN;
    const d1 = nrm3([sgn * Math.sin(abd) * Math.cos(fl), Math.cos(abd) * Math.cos(fl), Math.sin(fl)]);
    // elbow bend direction: forward (+Z) projected perpendicular to the upper arm, turned about the upper arm by tw toward the body
    let w0 = perp(d1, [0, 0, 1]); w0 = rotAxis(w0, d1, tw * -sgn);
    const E = add3(S, d1, L.ua), d2 = nrm3(add3([0, 0, 0], d1, Math.cos(el)).map((v, i) => v + w0[i] * Math.sin(el))), W = add3(E, d2, L.fa);
    // hand frame: u = finger direction, n = palm normal (neutral: toward the body), v = thumb side
    let n0 = perp(d2, [-sgn, 0, 0]); n0 = rotAxis(n0, d2, rl * sgn);
    const hinge = cross3(d2, n0);   // wrist flexes toward the palm normal
    let u = rotAxis(d2, hinge, -wr), n = rotAxis(n0, hinge, -wr); u = rotAxis(u, n, wd * sgn); const v = [0, 0, 0].map((_, i) => sgn * cross3(u, n)[i]);
    return { S, E, W, d1, d2, u, n, v, sgn, L };
  }

  const bmp = (t, c, w) => Math.exp(-Math.pow((t - c) / w, 2));
  function buildParts(s, st, side, kind, A, yaw, sh2, pjo) {
    const env = N7(), HK = env.HK[kind || 'relax'] || env.HK.relax, parts = [], H = .83, pj = pjo || (p => proj(p, yaw, sh2, A.S));
    const flex = Math.acos(Math.max(-1, Math.min(1, dot3(A.d1, A.d2)))) / 2.6;   // 0..~1 : elbow bend -> slightly fuller biceps/forearm
    const push = (a, ra, b, rb, col, shd, z0, ln) => { const pa = pj(a), pb = pj(b); parts.push({ a: pa, b: pb, ra, rb, col, shd, ln, z: (pa[2] + pb[2]) / 2 + (z0 || 0) }); };
    const SK = [env.COL.skin, env.COL.skinSh, env.COL.skinDk], far = side === 'F', shirt = far ? env.COL.shirtSh : env.COL.shirt, shirtSh = far ? '#7aa2c8' : env.COL.shirtSh;
    const mid = add3(A.E, A.d2, A.L.fa * .42), W = A.W;
    const chain = (a, ra, b, rb, bumps, col, shd, z0, ln, k, hi) => { const n = 8, gid = parts.length + ':' + (z0 || 0); let pp = null; for (let i = 0; i <= n; i++) { const t = i / n; let g = 1; for (const [m, c, w] of bumps) g += (root.NATEE8_MUSCLE === undefined ? 1 : root.NATEE8_MUSCLE) * m * (1 + (k || 0)) * bmp(t, c, w); const q = pj(add3(a, sub3(b, a), t)), r = (ra + (rb - ra) * t) * g;
        if (pp) parts.push({ a: pp[0], b: q, ra: pp[1], rb: r, col, shd, ln, grp: gid, hi, seg: i, z: (pp[0][2] + q[2]) / 2 + (z0 || 0) }); pp = [q, r]; } };
    // muscle mass: radius profile along the bone (deltoid + biceps/triceps on the upper arm, forearm belly near the elbow); max +12% (+ a little more when the elbow bends)
    chain(A.S, 9.4, A.E, 8.1, [[.14, .06, .16], [.2, .38, .22]], shirt, shirtSh, .6, env.COL.shirtLn, flex * .45, env.COL.shirtHi);   // upper sleeve
    chain(A.E, 7.0, W, 4.7, [[.19, .14, .2]], SK[0], SK[1], 0, SK[2], flex * .35, env.COL.skinHi);                                  // forearm skin
    chain(A.E, 8.1, mid, 7.5, [[.12, .1, .2]], shirt, shirtSh, .7, env.COL.shirtLn, flex * .3, env.COL.shirtHi);                    // forearm sleeve (rolled)
    for (const [o0, o1, col, z0] of [[-9.5, -4.5, shirt, .8], [-.5, 4.5, env.COL.shirtHi, .9]]) {   // rolled cuff = 2 FLAT bands wrapped around the forearm (never wider than the sleeve + .5)
      const pa = pj(add3(mid, A.d2, o0)), pb = pj(add3(mid, A.d2, o1)); parts.push({ band: true, a: pa, b: pb, r: 7.9, col, shd: shirtSh, ln: env.COL.shirtLn, z: (pa[2] + pb[2]) / 2 + z0 });
    }
    for (const sg of [-1, 1]) { const q0 = pj(add3(add3(W, A.v, sg * 1.7), A.d2, -10)), q1 = pj(add3(add3(W, A.v, sg * 1.2), A.d2, -1.5)); parts.push({ sep: true, a: q0, b: q1, z: q0[2] + .35, ln: SK[2], tendon: true }); }   // 2 wrist tendons
    // hand
    const u = A.u, n = A.n, v = A.v, P = (o, m) => add3(add3(W, u, o * H), v, m * H);
    push(P(0, 0), 4.9 * H * 1.15, P(3.6, 0), 5.2 * H * 1.15, SK[0], SK[1], .05, SK[2]);              // wrist base
    const offs = [5.6, 1.9, -1.9, -5.6], L1 = [9.5, 10.5, 9.8, 7.8], L2 = [8, 8.8, 8.2, 6.6], rad = [3.9, 3.9, 3.6, 3.3], tips = [];
    for (let i = 0; i < 4; i++) {
      const b = P(16, offs[i]), root = P(4.4, offs[i] * .78); push(root, 3.6 * H, b, rad[i] * H, SK[0], SK[1], .1, SK[2]);      // palm slab strip
      const sp = (1.5 - i) * ((HK.sp || 0) + .07), cr = HK.c1[i], d1 = nrm3([0, 0, 0].map((_, k) => (u[k] * Math.cos(cr) + n[k] * Math.sin(cr)) * Math.cos(sp) + v[k] * Math.sin(sp)));
      const p1 = add3(b, d1, L1[i] * H), cr2 = HK.c1[i] + HK.c2[i], d2 = nrm3([0, 0, 0].map((_, k) => (u[k] * Math.cos(cr2) + n[k] * Math.sin(cr2)) * Math.cos(sp) + v[k] * Math.sin(sp))), p2 = add3(p1, d2, L2[i] * H), r = rad[i] * H;
      push(b, r, p1, r - .2, SK[0], SK[1], .2, SK[2]); push(p1, r - .2, p2, r - .6, SK[0], SK[1], .3, SK[2]);
    }
    const t0 = P(6, 8.6), th = Math.max(HK.th, .5) + .12, tc = HK.tc, td = nrm3([0, 0, 0].map((_, k) => u[k] * Math.cos(th) + v[k] * Math.sin(th) + n[k] * .18)), t1 = add3(t0, td, 8.5 * H),
      td2 = nrm3([0, 0, 0].map((_, k) => u[k] * Math.cos(th + tc) + v[k] * Math.sin(th + tc) + n[k] * Math.sin(tc) * .6)), t2 = add3(t1, td2, 7.5 * H);
    push(P(2, 4), 4.3 * H, t0, 4.4 * H, SK[0], SK[1], .12, SK[2]); push(t0, 4.4 * H, t1, 3.8 * H, SK[0], SK[1], .22, SK[2]); push(t1, 3.8 * H, t2, 3.2 * H, SK[0], SK[1], .32, SK[2]);
    for (let i = 0; i < 3; i++) {   // thin finger separation lines (same idea as v7): between neighbouring fingers, from the knuckle line to the first joint
      const q0 = pj(add3(add3(W, u, 16 * H), v, (offs[i] + offs[i + 1]) / 2 * H)), q1 = pj(add3(add3(W, u, (16 + 9) * H), v, (offs[i] + offs[i + 1]) / 2 * H)); parts.push({ sep: true, a: q0, b: q1, z: q0[2] + .45, ln: SK[2] });
    }
    return parts;
  }

  function capPath(c, p, g) {
    if (p.band) { const dx = p.b[0] - p.a[0], dy = p.b[1] - p.a[1], d = Math.hypot(dx, dy) || 1e-3, ax = dx / d, ay = dy / d, nx = -ay, ny = ax, h = d / 2 + (g || 0) * .5, w = p.r + (g || 0) * .5, cx = (p.a[0] + p.b[0]) / 2, cy = (p.a[1] + p.b[1]) / 2;
      c.moveTo(cx - ax * h - nx * w, cy - ay * h - ny * w); c.lineTo(cx + ax * h - nx * w, cy + ay * h - ny * w); c.lineTo(cx + ax * h + nx * w, cy + ay * h + ny * w); c.lineTo(cx - ax * h + nx * w, cy - ay * h + ny * w); c.closePath(); return; }
    N7().capSub(c, p.a, p.ra + (g || 0), p.b, p.rb + (g || 0)); }
  function wrist2d(s, st, side) { const yaw = yawOf(s, st), A = solve(s, st, side), sh2 = [s.neck[0] + A.S[0] * Math.cos(yaw), s['sh' + side][1]], q = proj(A.W, yaw, sh2, A.S); return [q[0], q[1]]; }
  /* draw one arm (c = local body frame, like drawArm). near/far order is decided by the caller via depth(). */
  function drawArm(c, s, side, kind, near, st) {
    const env = N7(), yaw = yawOf(s, st), A = solve(s, st, side), neckX = s.neck[0], shy = s['sh' + side][1];
    const sh2 = [neckX + A.S[0] * Math.cos(yaw), shy], parts = buildParts(s, st, side, kind, A, yaw, sh2); paint(c, parts); }
  function drawJ(c, A, side, kind, st) { paint(c, buildParts(null, st || {}, side, kind, A, 0, null, p => p)); }   // A = joints already in camera space (x,y screen; z depth): S,E,W,u,n,v,d1,d2,L,sgn
  function paint(c, parts) {
    const env = N7();
    parts.sort((a, b) => a.z - b.z);
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = env.COL.ol; c.beginPath(); for (const p of parts) if (!p.sep) capPath(c, p, env.O); c.fill();   // ONE merged outline
    // group the chain segments of one limb piece: ONE union shape per piece (flat 2-tone) + ONE highlight sheet; no inner lines
    const items = [], G = {}; for (const p of parts) { if (p.grp) { (G[p.grp] = G[p.grp] || { grp: [], z: 0 }).grp.push(p); } else items.push({ z: p.z, p }); }
    for (const k in G) { const g = G[k]; g.z = g.grp.reduce((t, p) => t + p.z, 0) / g.grp.length; items.push({ z: g.z, g }); }
    items.sort((a, b) => a.z - b.z);
    for (const it of items) {
      if (it.g) { const g = it.g, f = g.grp[0], U = () => { c.beginPath(); for (const p of g.grp) capPath(c, p); };
        c.save(); U(); c.fillStyle = f.shd; c.fill(); c.clip(); c.translate(env.LT[0], env.LT[1]); U(); c.fillStyle = f.col; c.fill(); c.translate(-env.LT[0], -env.LT[1]);
        if (f.hi) { const a0 = g.grp[2], a1 = g.grp[5], dx = env.LT[0] * 2.4, dy = env.LT[1] * 2.4; c.globalAlpha = .5; c.fillStyle = f.hi; c.beginPath(); env.capSub(c, [a0.a[0] + dx, a0.a[1] + dy], a0.ra * .34, [a1.b[0] + dx, a1.b[1] + dy], a1.rb * .3); c.fill(); }
        c.restore(); continue; }
      const p = it.p;
      if (p.sep) { c.save(); c.strokeStyle = p.ln; c.globalAlpha = p.tendon ? .38 : .5; c.lineWidth = p.tendon ? .8 : .9; c.beginPath(); c.moveTo(p.a[0], p.a[1]); c.lineTo(p.b[0], p.b[1]); c.stroke(); c.restore(); continue; }
      c.save(); c.beginPath(); capPath(c, p); c.fillStyle = p.shd; c.fill(); c.clip(); c.translate(env.LT[0], env.LT[1]); c.beginPath(); capPath(c, p); c.fillStyle = p.col; c.fill(); c.restore();
      if (p.band) { c.save(); c.beginPath(); capPath(c, p); c.strokeStyle = p.ln; c.globalAlpha = .6; c.lineWidth = .8; c.stroke(); c.restore(); }
    }
    c.restore();
  }
  function depth(s, st, side) { const sgn = side === 'N' ? -1 : 1; return -sgn * HW * Math.sin(yawOf(s, st)); }
  root.NATEE7ARM3D = { drawArm, drawJ, depth, solve, wrist2d, VERSION: 'proto1' };
})(typeof window !== 'undefined' ? window : globalThis);
