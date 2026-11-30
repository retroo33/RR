/* NATEE v8 body3d (steps 2-3 + muscle mass + step 5 converter): 3D torso/pelvis lofts, legs (muscle-profile chains) + 3-piece shoes, arm3d arms, v7 head (nearest view by yaw) on the v7 neck.
   body3d.draw(ctx, x, floorY, sc, {yaw, ...})            turnaround of a standing body (yaw 0 front .. 90 faces right .. 180 back)
   body3d.drawPose(ctx, x, hipY, sc, v7state, {yaw})      any v7 pose: fromV7(st) lifts the solved v7 2D rig (rot, lean, IK/FK joints, feet) into 3D; yaw = extra camera yaw about the vertical axis through the hip
   Units = v7 units (hip = origin, Y down). Light fixed upper-left in the screen. One merged thick outline underlay, flat 2-tone fills (smooth terminator), decals clipped to the body. */
(function (root) {
  'use strict';
  const N7 = () => root.NATEE7, D2R = Math.PI / 180, TAU = Math.PI * 2, SEG = 72, PI = Math.PI;
  const L = (() => { const v = [-.5, -.62, .6], l = Math.hypot(...v); return v.map(a => a / l); })(), THR = -.32;   // lit threshold: shade = a thin crescent on the lower-right of each form
  const SH = [[-108, 14.5, 10.5, 10.5, 1], [-105, 19.5, 11.5, 11, 1], [-101, 29, 13.5, 12.5, .5], [-97, 42, 15.5, 14, 0], [-92, 49.5, 17.5, 15.5, 0], [-85, 50, 19, 16.5, 0], [-75, 48.5, 20, 16.5, 0], [-62, 45.5, 20, 15.5, 0], [-45, 41.5, 17.5, 14, 0], [-35, 39, 16.5, 13.8, 0], [-20, 40, 17, 15, 0], [-6.5, 37.5, 17, 16.5, 0]];   // trapezius slope neck->shoulder, chest +, scapula width, slight waist
  const PV = [[-8, 32, 15.5, 15.5, 0], [0, 35, 16, 17, 0], [10, 36, 16, 17, 0], [20, 33, 15, 15, 0], [32, 29, 14, 13, 0]]; PV.bump = 6; SH.hem = true;
  function secAt(S, y) { let i = 0; while (i < S.length - 2 && y > S[i + 1][0]) i++; const a = S[i], b = S[i + 1], t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))), k = t * t * (3 - 2 * t) * .5 + t * .5; return b.map((v, j) => j ? a[j] + (v - a[j]) * k : y); }
  const surf = (S, th, y) => { const q = secAt(S, y), c = Math.cos(th), x = q[1] * Math.sin(th); let d = c > 0 ? q[2] : q[3];
    if (S.bump && c < 0) d += S.bump * Math.exp(-Math.pow((Math.abs(x) - 11) / 8, 2)) * Math.exp(-Math.pow((y - 10) / 9, 2));   // two seat lobes with a cleft
    return [x, y, q[4] + d * c]; };
  const hemOff = th => 2.2 * Math.sin(2 * th + .7) + 1.1 * Math.sin(5 * th + 1.3) + (Math.cos(th) < 0 ? 2.6 : -1.4);
  function buildLoft(S, nr) { const P = [], y0 = S[0][0], y1 = S[S.length - 1][0]; for (let i = 0; i <= nr; i++) { const y = y0 + (y1 - y0) * i / nr, row = []; for (let j = 0; j < SEG; j++) { const p = surf(S, TAU * j / SEG, y); if (S.hem) p[1] += Math.pow(i / nr, 5) * hemOff(TAU * j / SEG); row.push(p); } P.push(row); }
    const Nn = P.map((row, i) => row.map((p, j) => { const pj = row[(j + 1) % SEG], pm = row[(j + SEG - 1) % SEG], pi = P[Math.min(nr, i + 1)][j], pk = P[Math.max(0, i - 1)][j], t1 = [pj[0] - pm[0], pj[1] - pm[1], pj[2] - pm[2]], t2 = [pi[0] - pk[0], pi[1] - pk[1], pi[2] - pk[2]];
      let n = [t1[1] * t2[2] - t1[2] * t2[1], t1[2] * t2[0] - t1[0] * t2[2], t1[0] * t2[1] - t1[1] * t2[0]]; const l = Math.hypot(...n) || 1; n = n.map(v => v / l); if (n[0] * p[0] + n[2] * p[2] < 0) n = n.map(v => -v); return n; })); return { P, N: Nn, nr, S }; }
  let TORSO = null, PELV = null;
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const dotL = n => n[0] * L[0] + n[1] * L[1] + n[2] * L[2];
  const rotY = (a) => { const c = Math.cos(a), s = Math.sin(a); return p => [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; };
  const rotZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return p => [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; };
  const rot2 = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
  const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add3 = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], len3 = a => Math.hypot(a[0], a[1], a[2]) || 1, nrm3 = a => { const l = len3(a); return [a[0] / l, a[1] / l, a[2] / l]; };
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const perp3 = (v, w) => { const d = dot3(v, w); return nrm3([w[0] - v[0] * d, w[1] - v[1] * d, w[2] - v[2] * d]); };
  function poly(c, P) { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }

  /* ---- loft painting: shade base on visible quads, lit region as smooth strips (exact terminator by sub-sample interpolation) ---- */
  function paintLoft(c, M, T, T0, base, shade, outline) {
    const nr = M.nr, PP = M.P.map(r => r.map(T)), NN = M.N.map(r => r.map(T0));
    if (outline) { c.fillStyle = c.strokeStyle = outline.col; c.lineWidth = outline.w; for (let i = 0; i < nr; i++) for (let j = 0; j < SEG; j++) { const j1 = (j + 1) % SEG; if (NN[i][j][2] < -.12 && NN[i + 1][j][2] < -.12) continue; poly(c, [PP[i][j], PP[i][j1], PP[i + 1][j1], PP[i + 1][j]]); c.fill(); c.stroke(); } return null; }
    c.fillStyle = c.strokeStyle = shade; c.lineWidth = .9; const clip = new Path2D();
    for (let i = 0; i < nr; i++) for (let j = 0; j < SEG; j++) { const j1 = (j + 1) % SEG, nz = (NN[i][j][2] + NN[i][j1][2] + NN[i + 1][j][2] + NN[i + 1][j1][2]); if (nz < -.1) continue; poly(c, [PP[i][j], PP[i][j1], PP[i + 1][j1], PP[i + 1][j]]); c.fill(); c.stroke();
      if (nz > .35) { clip.moveTo(PP[i][j][0], PP[i][j][1]); clip.lineTo(PP[i][j1][0], PP[i][j1][1]); clip.lineTo(PP[i + 1][j1][0], PP[i + 1][j1][1]); clip.lineTo(PP[i + 1][j][0], PP[i + 1][j][1]); clip.closePath(); } }
    const arcs = [];
    for (let i = 0; i <= nr; i++) { const f = [], ok = []; for (let j = 0; j < SEG; j++) { f.push(dotL(NN[i][j]) - THR); ok.push(NN[i][j][2]); }
      let st = -1; for (let j = 0; j < SEG; j++) if (!(f[j] > 0 && ok[j] > 0)) { st = j; break; } if (st < 0) st = 0; const pts = []; let on = false;
      for (let k = 1; k <= SEG + 1; k++) { const j = (st + k) % SEG, jp = (st + k - 1) % SEG, v1 = Math.min(f[jp], ok[jp]), v2 = Math.min(f[j], ok[j]), in2 = v2 > 0, in1 = v1 > 0;
        if (!in1 && in2) { if (on) break; const t = v1 / (v1 - v2); pts.push(mix(PP[i][jp], PP[i][j], t)); on = true; pts.push(PP[i][j]); } else if (in1 && in2) pts.push(PP[i][j]); else if (in1 && !in2) { const t = v1 / (v1 - v2); pts.push(mix(PP[i][jp], PP[i][j], t)); break; } }
      arcs.push(on && pts.length > 1 ? pts : null); }
    c.fillStyle = c.strokeStyle = base;
    for (let i = 0; i < nr; i++) { const A = arcs[i], B = arcs[i + 1]; if (!A || !B) continue; c.beginPath(); A.forEach((p, k) => k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); for (let k = B.length - 1; k >= 0; k--) c.lineTo(B[k][0], B[k][1]); c.closePath(); c.fill(); c.stroke(); }
    return clip;
  }
  /* decal on a loft: origin at (theta, y) in the LOFT's own frame; TS = loft-frame -> camera */
  function decal(S, TS, TS0, th, y, fn) {
    const p = surf(S, th, y), pe = surf(S, th + .01, y), pd = surf(S, th, y + 1), ex = sub3(pe, p), l = len3(ex), e1 = TS0(ex.map(v => v / l)), e2 = TS0(sub3(pd, p));
    const q = secAt(S, y), nl = [Math.sin(th) / q[1], 0, Math.cos(th) / (Math.cos(th) > 0 ? q[2] : q[3])], nn = TS0(nrm3(nl)); if (nn[2] < .42) return null; const pc = TS(p); return { pc, e1, e2, a: Math.max(0, Math.min(1, (nn[2] - .42) / .25)), fn };
  }

  /* ---- limb chains with a radius profile (muscle mass) ---- */
  const bmp = (t, c, w) => Math.exp(-Math.pow((t - c) / w, 2));
  function chain(a, ra, b, rb, bumps, off, k) { const out = []; let pp = null; for (let i = 0; i <= 8; i++) { const t = i / 8; let g = 1, h = 0; const MU = root.NATEE8_MUSCLE === undefined ? 1 : root.NATEE8_MUSCLE; for (const [m, c, w] of bumps) { g += MU * m * (1 + (k || 0)) * bmp(t, c, w); h += MU * bmp(t, c, w); }
      const q = [a[0] + (b[0] - a[0]) * t + (off ? off[0] * h : 0), a[1] + (b[1] - a[1]) * t + (off ? off[1] * h : 0), a[2] + (b[2] - a[2]) * t + (off ? off[2] * h : 0)], r = (ra + (rb - ra) * t) * g; if (pp) out.push({ a: pp[0], b: q, ra: pp[1], rb: r }); pp = [q, r]; } return out; }

  /* ================= fromV7: lift a v7 state (its solved 2D rig) into a 3D pose in "view space" (x right, y down, z toward the camera) ================= */
  const LAT = { sh: 47.9, el: 46, wr: 44, hp: 20.6, kn: 8.9, an: 8 };
  function fromV7(st) {
    const N = N7(), s = N.rig(st), fw = s.fw < 0 ? -1 : 1, back = s.view === 'back';
    const prof = Math.max(0, Math.min(1, s.prof || 0)), front = Math.max(0, Math.min(1, s.fr || 0));
    const phiDeg = back ? 180 : prof * 90 + (1 - prof) * (1 - front) * 33 * Math.min(1, Math.abs(s.dir) / .55), phi = phiDeg * D2R * fw;
    const hip = s.hip, rot = s.rot || 0, sinP = Math.sin(prof * PI / 2);
    const V = (pt, lat, sd) => { const r = rot2([pt[0] - hip[0], pt[1] - hip[1]], rot); return [r[0], r[1], (sd === 'N' ? 1 : -1) * lat * sinP * fw]; };   // N = near the camera in a profile
    const nkv = rot2([s.neck[0] - hip[0], s.neck[1] - hip[1]], rot), aT = Math.atan2(nkv[0], -nkv[1]);
    const hp = Math.max(0, Math.min(1, s.hprof === undefined ? prof : s.hprof)), psiH = back ? 180 : (s.dir >= 0 ? 1 : -1) * (hp * 90 + (1 - hp) * (Math.abs(s.dir) > .3 ? 45 : 0));   // authored head direction (v7 head asset choice)
    const P = { phi, rot, aT, fw, prof, psiH, hipY: hip[1], s, st, legs: {}, arms: {}, wk: 1 };
    for (const sd of ['N', 'F']) {
      P.legs[sd] = { H: V(s['hp' + sd], LAT.hp, sd), K: V(s['kn' + sd], LAT.kn, sd), A: V(s['an' + sd], LAT.an, sd), fa: s['fa' + sd] === undefined ? (st['fa' + sd] || 0) : s['fa' + sd] };
      const u2 = s['hd' + sd] || (() => { const d = [s['wr' + sd][0] - s['el' + sd][0], s['wr' + sd][1] - s['el' + sd][1]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l]; })(), ur = rot2(u2, rot);
      P.arms[sd] = { S: V(s['sh' + sd], LAT.sh, sd), E: V(s['el' + sd], LAT.el, sd), W: V(s['wr' + sd], LAT.wr, sd), u: [ur[0], ur[1], 0], kind: st['hand' + sd], palm: st['palm' + sd] };
    }
    return P;
  }

  function camT(yaw, pitch) { const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch); return p => { const x = p[0] * cy + p[2] * sy, z0 = -p[0] * sy + p[2] * cy; return [x, p[1] * cp - z0 * sp, p[1] * sp + z0 * cp]; }; }

  function headState(P, totalYawDeg, st) {
    const yd = ((totalYawDeg % 360) + 360) % 360, hv = yd < 22.5 || yd >= 337.5 ? { view: 'front', front: 1, dir: 0, fw: 1, prof: 0, hprof: 0 } : yd < 67.5 ? { view: 'front', dir: .55, fw: 1, front: 0, prof: 0, hprof: 0 } : yd < 112.5 ? { view: 'front', prof: 1, hprof: 1, dir: 1, fw: 1, front: 0 } : yd < 247.5 ? { view: 'back', front: 1, dir: 0, fw: 1, prof: 0, hprof: 0 } : yd < 292.5 ? { view: 'front', prof: 1, hprof: 1, dir: -1, fw: -1, front: 0 } : { view: 'front', dir: -.55, fw: -1, front: 0, prof: 0, hprof: 0 };
    const h = Object.assign({}, st, hv); delete h.rot; delete h.sit; h.lean = st.lean || 0; return h;
  }

  /* ================= the renderer (P = fromV7 result) ================= */
  function render(c, x, hy, sc, P, opts) {
    const N = N7(), COL = N.COL, O = N.O; opts = opts || {}; const camYaw = (opts.yaw || 0) * D2R, T0 = camT(camYaw, (opts.pitch || 0) * D2R), T = T0;
    TORSO = TORSO || buildLoft(SH, 28); PELV = PELV || buildLoft(PV, 10);
    const Rb = rotY(P.phi), Rt = rotZ(P.aT), Rp = rotZ(P.rot);
    const TT = p => T(Rt(Rb(p))), TT0 = TT, TP = p => T(Rp(Rb(p))), TP0 = TP;   // torso / pelvis frame -> camera
    const ff = Rp(Rb([0, 0, 1])), back = T0([-ff[0], -ff[1], -ff[2]]);           // body backward (view space -> camera)
    c.save(); c.translate(x, hy); c.scale(sc, sc); c.lineCap = c.lineJoin = 'round';
    const ol = { col: COL.ol, w: 3 * O * .65 * 1.15 };
    // ---- geometry in camera space
    const cam = j => T(j), legG = {}, armG = {};
    for (const sd of ['N', 'F']) {
      const g = P.legs[sd], H = cam(g.H), K = cam(g.K), A = cam(g.A), bendA = Math.acos(Math.max(-1, Math.min(1, dot3(nrm3(sub3(g.K, g.H)), nrm3(sub3(g.A, g.K)))))), kf = Math.min(1, bendA / 1.6);
      const hemV = nrm3(sub3(K, A)); const hem = add3(A, hemV, 11), sk = add3(A, hemV, 12.5);
      // foot frame in view space: forward f (toe direction), down dn, side
      const f0 = Rz2(g.fa, [Math.sin(P.phi), 0, Math.cos(P.phi)]), dn0 = Rz2(g.fa, [0, 1, 0]);
      const f = T0(f0), dn = T0(dn0), sv = nrm3(cross3(dn, f)), Pf = (o, y, q) => [A[0] + f[0] * o + dn[0] * y + sv[0] * q, A[1] + f[1] * o + dn[1] * y + sv[1] * q, A[2] + f[2] * o + dn[2] * y + sv[2] * q];
      const calfOff = [back[0] * 3.2, back[1] * 3.2, back[2] * 3.2], thighOff = [-back[0] * 1.6, -back[1] * 1.6, -back[2] * 1.6];
      const thigh = chain(H, 17.8, K, 13.6, [[.2, .4, .28]], thighOff, kf * .35), shin = chain(K, 13.6, hem, 10.6, [[.22, .24, .2]], calfOff, kf * .35);
      const cap = (a, ra, b, rb) => ({ a, b, ra, rb }); const ring = y => { const o = []; for (let k = 0; k < 28; k++) { const a = TAU * k / 28; o.push(Pf(9 + 17.5 * Math.cos(a), y, 7.3 * Math.sin(a))); } return o; };
      legG[sd] = { z: H[2], thigh, shin, sock: cap(sk, 6.2, A, 6.1), toeCap: cap(Pf(21.4, 4.2, 0), 5.6, Pf(25, 4.9, 0), 5.0), shoe: [cap(Pf(-6, -1.4, 0), 7.2, Pf(-1, 0.6, 0), 7.2), cap(Pf(-1, .6, 0), 7.4, Pf(10, 1.6, 0), 7.4), cap(Pf(10, 2.2, 0), 6.4, Pf(23, 4.5, 0), 5.6), cap(Pf(-4.5, -4.5, 0), 6.7, Pf(-3.5, -8.4, 0), 6.0)], top: ring(5), bot: ring(10), K, hem, f, Pf, dn };
      const a = P.arms[sd], S = cam(a.S), E = cam(a.E), W = cam(a.W), u = nrm3(T0(a.u)), d2 = nrm3(sub3(W, E)), d1 = nrm3(sub3(E, S)), sgnB = sd === 'N' ? -1 : 1;
      let pn = T0(Rt(Rb([-sgnB, 0, 0]))); if (a.palm === 'down') pn = T0([0, 1, 0]); if (Math.abs(dot3(pn, u)) > .95) pn = T0([0, 0, 1]); const nPalm = perp3(u, pn), vv = nrm3(cross3(u, nPalm).map(q => q * sgnB));
      armG[sd] = { A: { S, E, W, u, n: nPalm, v: vv, d1, d2, L: { ua: len3(sub3(E, S)), fa: len3(sub3(W, E)) }, sgn: sgnB }, z: S[2], kind: a.kind };
    }
    // ---- draw order: far limbs, [outline underlay], far legs, pelvis, near legs, torso, decals, neck+head, near arms
    const legOrder = ['N', 'F'].sort((p, q) => legG[p].z - legG[q].z), armOrder = ['N', 'F'].sort((p, q) => armG[p].z - armG[q].z), A3 = root.NATEE7ARM3D;
    const farArm = armOrder[0], nearArm = armOrder[1];
    A3.drawJ(c, armG[farArm].A, farArm, armG[farArm].kind, P.st);
    // outline underlay
    paintLoft(c, PELV, TP, TP0, null, null, ol); paintLoft(c, TORSO, TT, TT0, null, null, ol);
    c.fillStyle = c.strokeStyle = COL.ol; c.lineWidth = 2 * O; c.lineJoin = 'round';
    for (const sd of ['N', 'F']) { const g = legG[sd]; c.beginPath(); for (const q of g.thigh.concat(g.shin, [g.sock], g.shoe)) N.capSub(c, q.a, q.ra + O, q.b, q.rb + O); c.fill(); for (let k = 0; k < 28; k++) { const k1 = (k + 1) % 28; poly(c, [g.top[k], g.top[k1], g.bot[k1], g.bot[k]]); c.fill(); c.stroke(); } }
    const dotF = n => dotL(n);
    const drawLeg = sd => {
      const g = legG[sd], cp = (gg, q) => N.capSub(gg, q.a, q.ra, q.b, q.rb), two = (qs, base, sh) => { c.save(); c.beginPath(); for (const q of qs) cp(c, q); c.fillStyle = sh; c.fill(); c.clip(); c.translate(N.LT[0], N.LT[1]); c.fillStyle = base; c.fill(); c.restore(); };
      // sole (thin cream band round the shoe): visible side quads, far to near
      const quads = []; const ctr = [0, 1, 2].map(i => g.top.reduce((t, p) => t + p[i], 0) / 28);
      for (let k = 0; k < 28; k++) { const k1 = (k + 1) % 28, a0 = g.top[k], b0 = g.top[k1], a1 = g.bot[k], q = [a0, b0, g.bot[k1], a1]; let n = cross3(sub3(b0, a0), sub3(a1, a0)); const mid = [(a0[0] + b0[0]) / 2 - ctr[0], (a0[1] + b0[1]) / 2 - ctr[1], (a0[2] + b0[2]) / 2 - ctr[2]]; if (dot3(n, mid) < 0) n = [-n[0], -n[1], -n[2]]; n = nrm3(n); if (n[2] > -.05) quads.push({ q, n, z: (a0[2] + b0[2]) / 2 }); }
      quads.sort((a, b) => a.z - b.z); for (const o of quads) { poly(c, o.q); c.fillStyle = c.strokeStyle = dotL(o.n) > THR ? COL.sole : COL.soleLn; c.lineWidth = .8; c.fill(); c.stroke(); }
      // line of the welt on top of the sole + the 3 upper pieces + sock + trousers
      two([g.sock], COL.sock, '#cfc7b4'); two(g.shoe, COL.shoe, COL.shoeSh);
      { c.save(); c.beginPath(); for (const q of g.shoe) cp(c, q); c.clip(); if (g.f[2] > -.3) { c.beginPath(); cp(c, g.toeCap); c.fillStyle = '#ddd3bc'; c.fill(); c.strokeStyle = '#2a1f1a'; c.lineWidth = 1.1; c.stroke(); }   // cream rubber toe cap (clipped to the shoe; not seen from behind)
        const up = [-g.dn[0], -g.dn[1], -g.dn[2]]; c.lineCap = 'round'; c.strokeStyle = '#e9e1cd'; c.lineWidth = 1.4;                               // 3 laces across the instep (not seen from behind)
        if (g.f[2] > -.2) for (const o of [4.5, 8.2, 11.9]) { const a = g.Pf(o, -5.4, -3.2), b = g.Pf(o, -5.4, 3.2); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
        if (g.f[2] > -.2) { const t0 = g.Pf(1.5, -8, 0), t1 = g.Pf(12.5, -5.8, 0); c.strokeStyle = '#2a1f1a'; c.lineWidth = .9; c.beginPath(); c.moveTo(t0[0], t0[1]); c.lineTo(t1[0], t1[1]); c.stroke(); } c.restore(); }
      two(g.thigh.concat(g.shin), COL.pants, COL.pantsSh);
      for (const [seg, i0, i1] of [[g.thigh, 2, 5], [g.shin, 1, 4]]) { const a0 = seg[i0], a1 = seg[i1]; c.save(); c.beginPath(); for (const q of g.thigh.concat(g.shin)) cp(c, q); c.clip(); c.globalAlpha = .3; c.fillStyle = COL.pantsHi; c.beginPath(); N.capSub(c, [a0.a[0] + N.LT[0] * 2.4, a0.a[1] + N.LT[1] * 2.4], a0.ra * .34, [a1.b[0] + N.LT[0] * 2.4, a1.b[1] + N.LT[1] * 2.4], a1.rb * .3); c.fill(); c.restore(); }   // 1 highlight sheet per muscle mass
      // heel counter: ONE collar arc + ONE centre seam, only when the heel faces the camera
      const fz = g.f[2], fx = g.f[0]; if (fz < -.25 || (opts.heel && 0)) { const al = Math.min(1, (-fz - .25) / .4), P0 = g.Pf(-10, -6, -6.4), P1 = g.Pf(-13, -7.6, 0), P2 = g.Pf(-10, -6, 6.4), Q0 = g.Pf(-13.2, -6, 0), Q1 = g.Pf(-13.2, 3, 0);
        c.save(); c.globalAlpha = al; c.lineCap = 'round'; c.strokeStyle = '#6a574a'; c.lineWidth = 2; c.beginPath(); c.moveTo(P0[0], P0[1]); c.quadraticCurveTo(P1[0], P1[1] - 1, P2[0], P2[1]); c.stroke(); c.strokeStyle = '#241a17'; c.lineWidth = 1; c.beginPath(); c.moveTo(Q0[0], Q0[1]); c.lineTo(Q1[0], Q1[1]); c.stroke(); c.restore(); }
      // knee: front cap / back creases; hem folds
      const K = g.K, cfk = Math.cos(P.phi + camYaw) * 0 + (g.f[0] > 0 ? 0 : 0), facing = -back[2];   // facing > 0 : camera sees the front of the leg
      if (facing > .3) N.softEllipse(c, K[0], K[1] - 1, 5.4, 4.6, 0, COL.pantsHi, Math.min(.4, (facing - .3) * .7));
      if (facing < -.3) { const al = Math.min(1, (-facing - .3) / .4); c.save(); c.lineCap = 'round'; c.strokeStyle = '#141722'; for (let i = 0; i < 2; i++) { c.globalAlpha = al * (.38 - i * .1); c.lineWidth = 1; c.beginPath(); c.moveTo(K[0] - 8 + i, K[1] + 1 + i * 4.4); c.quadraticCurveTo(K[0], K[1] + 4.4 + i * 4.4, K[0] + 8 - i, K[1] + 1 + i * 4.4); c.stroke(); } c.restore(); }
      for (const [o, w, col, al, lw] of [[3.4, 9.2, COL.pantsSh, .8, 3.2], [-1.6, 9.9, COL.pantsHi, .65, 2.4]]) { c.save(); c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(g.hem[0] - w, g.hem[1] + o + 4); c.lineTo(g.hem[0] + w, g.hem[1] + o + 4); c.stroke(); c.restore(); }
    };
    const lo0 = legOrder[0], lo1 = legOrder[1];
    drawLeg(lo0);
    const pelClip = paintLoft(c, PELV, TP, TP0, COL.pants, COL.pantsSh); drawLeg(lo1);
    const toClip = paintLoft(c, TORSO, TT, TT0, COL.shirt, COL.shirtSh);
    // ---- decals (clipped to the body silhouette)
    const dd = [], front = (S, TS, x0, y, fn) => { const q = secAt(S, y); return decal(S, TS, TS, Math.asin(Math.max(-.99, Math.min(.99, x0 / q[1]))), y, fn); }, bk = (S, TS, x0, y, fn) => { const q = secAt(S, y); return decal(S, TS, TS, PI - Math.asin(Math.max(-.99, Math.min(.99, -x0 / q[1]))), y, fn); };
    const line = (g, a, b, col, w, al) => { g.save(); g.globalAlpha = al === undefined ? 1 : al; g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.restore(); };
    const tor = [], pel = [];
    tor.push(front(SH, TT, 0, -103.6, g => { g.fillStyle = COL.skin; g.beginPath(); g.moveTo(-10.4, -.8); g.lineTo(10.4, -.8); g.lineTo(1, 10.6); g.closePath(); g.fill(); g.strokeStyle = COL.shirtLn; g.lineWidth = 1.5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-9.4, -.8); g.lineTo(1, 9.3); g.lineTo(9.4, -.8); g.stroke(); g.strokeStyle = COL.shirtHi; g.globalAlpha = .7; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-10.6, 1); g.lineTo(1, 11.2); g.lineTo(10.6, 1); g.stroke(); g.globalAlpha = 1; }));
    tor.push(front(SH, TT, 1, -94, g => { line(g, [0, 0], [0, 80], COL.shirtSh, 1.1, .9); line(g, [5.2, 0], [5.2, 80], COL.shirtSh, 1.1, .9); }));
    for (let i = 0; i < 5; i++) tor.push(front(SH, TT, 3.6, -86 + i * 18, g => { g.fillStyle = COL.cream; g.strokeStyle = COL.shirtLn; g.lineWidth = .9; g.beginPath(); g.arc(0, 0, 1.9, 0, TAU); g.fill(); g.stroke(); }));
    tor.push(front(SH, TT, -19, -65, g => { g.strokeStyle = COL.shirtLn; g.lineWidth = 1.2; g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(-6.4, 0); g.lineTo(6.4, 0); g.lineTo(6.4, 11); g.quadraticCurveTo(0, 15.5, -6.4, 11); g.closePath(); g.fill(); g.stroke(); line(g, [-6.4, 3.2], [6.4, 3.2], COL.shirtLn, 1.2, .6); }));
    tor.push(bk(SH, TT, 0, -103, g => { g.strokeStyle = COL.shirtLn; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-10.5, 0); g.quadraticCurveTo(0, 9, 10.5, 0); g.stroke(); g.strokeStyle = COL.shirtHi; g.globalAlpha = .65; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-11, 2); g.quadraticCurveTo(0, 11, 11, 2); g.stroke(); }));
    tor.push(bk(SH, TT, 0, -91, g => { g.strokeStyle = COL.shirtLn; g.globalAlpha = .55; g.lineWidth = 1; g.beginPath(); g.moveTo(-36, 0); g.quadraticCurveTo(0, 5, 36, 0); g.stroke(); }));
    tor.push(bk(SH, TT, 0, -86, g => { line(g, [0, 0], [.6, 78], COL.shirtSh, 1.2, .55); }));
    pel.push(front(PV, TP, 0, 2, g => { line(g, [0, 0], [0, 16], COL.pantsSh, 1.2, .8); }));
    for (const sx of [-1, 1]) pel.push(front(PV, TP, sx * 24, 4, g => { line(g, [0, 0], [-sx * 2, 16], COL.pantsSh, 1.3, .9); }));
    pel.push(bk(PV, TP, 0, -6, g => { g.fillStyle = '#1b2030'; g.fillRect(-29, 0, 58, 7.2); g.fillStyle = COL.pantsHi; g.globalAlpha = .4; g.fillRect(-29, 0, 58, 1.2); g.globalAlpha = 1; for (const lx of [-25, -13, 0, 13, 25]) { g.fillStyle = '#141722'; g.fillRect(lx - 2.2, -1, 4.4, 9.6); g.fillStyle = '#272d40'; g.fillRect(lx - 1.4, -.2, 2.8, 8); } }));
    pel.push(bk(PV, TP, 0, 1, g => { line(g, [0, 0], [.4, 31], COL.pantsSh, 1.4, .9); }));
    for (const sx of [-1, 1]) { pel.push(bk(PV, TP, sx * 13.5, 7, g => { g.beginPath(); g.moveTo(-7.2, 0); g.lineTo(7.2, 0); g.lineTo(7.2, 10.5); g.lineTo(0, 14.2); g.lineTo(-7.2, 10.5); g.closePath(); g.fillStyle = 'rgba(8,10,20,.2)'; g.fill(); g.strokeStyle = '#141722'; g.globalAlpha = .75; g.lineWidth = 1.1; g.stroke(); g.globalAlpha = .45; line(g, [-7.2, 2.6], [7.2, 2.6], '#141722', .9); }));
      pel.push(bk(PV, TP, sx * 14, 26, g => { g.strokeStyle = COL.pantsSh; g.globalAlpha = .75; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-sx * 12, 2); g.quadraticCurveTo(0, 6, sx * 12, 1); g.stroke(); })); }
    const paintDecals = (list, clip) => { c.save(); if (clip) c.clip(clip); for (const d of list.filter(Boolean)) { c.save(); c.globalAlpha = d.a; c.transform(d.e1[0], d.e1[1], d.e2[0], d.e2[1], d.pc[0], d.pc[1]); d.fn(c); c.restore(); } c.restore(); };
    paintDecals(pel, pelClip); 
    // ---- neck + v7 head on the 3D neck top
    const nk = TT([0, -108, 1]), totYaw = P.psiH + (opts.yaw || 0), hst = headState(P, totYaw, P.st), s0 = N.rig(hst);
    c.save(); c.translate(nk[0], nk[1]); c.rotate(P.rot); c.translate(-s0.neck[0], -s0.neck[1]); N.drawHeadOnly(c, hst, { neck: true }); c.restore();
    paintDecals(tor, toClip);
    A3.drawJ(c, armG[nearArm].A, nearArm, armG[nearArm].kind, P.st);
    c.restore();
  }
  function Rz2(a, v) { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; }

  const STAND = () => { const P0 = root.NATEE7P; const st = P0.pose('stand', {}); Object.assign(st, { front: 1, dir: 0, prof: 0, hprof: 0 }); return st; };
  function draw(c, x, fy, sc, o) { o = o || {}; const st = Object.assign(STAND(), o.st || {}, { E: o.E || 'neutral', blink: o.blink, look: o.look }); const P = fromV7(st); render(c, x, fy - 163 * sc, sc, P, { yaw: o.yaw || 0, pitch: o.pitch }); }
  function drawPose(c, x, hy, sc, st, o) { render(c, x, hy, sc, fromV7(st), o || {}); }
  function drawPoseF(c, x, floorY, sc, st, o) { const P = fromV7(st); render(c, x + P.s.hip[0] * sc, floorY + P.s.hip[1] * sc, sc, P, o || {}); return P; }
  root.NATEE8BODY = { draw, drawPose, drawPoseF, fromV7, VERSION: 'v8-step5' };
})(typeof window !== 'undefined' ? window : globalThis);
