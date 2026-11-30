/* NATEE v8 body3d (step 2): 3D torso (shirt) + pelvis/seat (trousers) rotating 360deg (yaw, small pitch), with the v7 head (nearest of front / 3/4 / side / back by yaw, NO cross-fade) on the v7 neck,
   arm3d arms, and stand-in legs (final legs = step 3). Loft meshes (elliptic sections) -> flat 2-tone with an exact smooth terminator (sub-sample interpolation), one merged thick outline underlay,
   shirt/trouser details as decals conformed to the surface. Light fixed upper-left in the screen. Hip = origin, Y down, Z = front of the body, yaw 0 = facing the camera.
   body3d.draw(ctx, x, floorY, sc, st): st = {yaw, pitch, E, blink, look, handN, handF, abd/el...(arm3d params)} */
(function (root) {
  'use strict';
  const N7 = () => root.NATEE7, D2R = Math.PI / 180, TAU = Math.PI * 2, SEG = 72;
  const L = (() => { const v = [-.5, -.62, .6], l = Math.hypot(...v); return v.map(a => a / l); })(), THR = .2;
  /* sections: y, a (half width), bF (front depth), bB (back depth), zc */
  const SH = [[-108, 14.5, 10.5, 10.5, 1], [-103, 25, 12.5, 11.5, 1], [-96, 40, 14.5, 12.5, 0], [-84, 38, 16.8, 14, 0], [-62, 35, 17, 13.5, 0], [-38, 31, 15.5, 13, 0], [-14, 29.5, 16, 15, 0], [-5, 30.5, 16.8, 16.2, 0]];
  const PV = [[-8, 27.6, 15, 15.4, 0], [0, 28.8, 15.4, 18.8, 0], [10, 29.4, 15.2, 20, 0], [20, 28, 14.6, 17.5, 0], [30, 25.5, 13.5, 13, 0]];
  function secAt(S, y) { let i = 0; while (i < S.length - 2 && y > S[i + 1][0]) i++; const a = S[i], b = S[i + 1], t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))), k = t * t * (3 - 2 * t) * .5 + t * .5; return b.map((v, j) => j ? a[j] + (v - a[j]) * k : y); }
  const surf = (S, th, y) => { const q = secAt(S, y), c = Math.cos(th); return [q[1] * Math.sin(th), y, q[4] + (c > 0 ? q[2] : q[3]) * c]; };
  function buildLoft(S, nr) { const P = [], y0 = S[0][0], y1 = S[S.length - 1][0]; for (let i = 0; i <= nr; i++) { const y = y0 + (y1 - y0) * i / nr, row = []; for (let j = 0; j < SEG; j++) row.push(surf(S, TAU * j / SEG, y)); P.push(row); }
    const Nn = P.map((row, i) => row.map((p, j) => { const pj = row[(j + 1) % SEG], pm = row[(j + SEG - 1) % SEG], pi = P[Math.min(nr, i + 1)][j], pk = P[Math.max(0, i - 1)][j], t1 = [pj[0] - pm[0], pj[1] - pm[1], pj[2] - pm[2]], t2 = [pi[0] - pk[0], pi[1] - pk[1], pi[2] - pk[2]];
      let n = [t1[1] * t2[2] - t1[2] * t2[1], t1[2] * t2[0] - t1[0] * t2[2], t1[0] * t2[1] - t1[1] * t2[0]]; const l = Math.hypot(...n) || 1; n = n.map(v => v / l); if (n[0] * p[0] + n[2] * (p[2] - 0) < 0) n = n.map(v => -v); return n; }));
    return { P, N: Nn, nr, S }; }
  let TORSO = null, PELV = null;
  const cam = (yaw, pitch) => { const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch); return p => { const x = p[0] * cy + p[2] * sy, z0 = -p[0] * sy + p[2] * cy; return [x, p[1] * cp - z0 * sp, p[1] * sp + z0 * cp]; }; };
  const dotL = n => n[0] * L[0] + n[1] * L[1] + n[2] * L[2];

  /* paint one loft: base shade on every visible quad, then the lit region as smooth strips */
  function paintLoft(c, M, T, T0, base, shade, outline) {
    const nr = M.nr, PP = M.P.map(r => r.map(T)), NN = M.N.map(r => r.map(T0));
    if (outline) { c.fillStyle = c.strokeStyle = outline.col; c.lineWidth = outline.w; for (let i = 0; i < nr; i++) for (let j = 0; j < SEG; j++) { const j1 = (j + 1) % SEG; if (NN[i][j][2] < -.12 && NN[i + 1][j][2] < -.12) continue; poly(c, [PP[i][j], PP[i][j1], PP[i + 1][j1], PP[i + 1][j]]); c.fill(); c.stroke(); } return { PP, NN }; }
    c.fillStyle = c.strokeStyle = shade; c.lineWidth = .9;
    for (let i = 0; i < nr; i++) for (let j = 0; j < SEG; j++) { const j1 = (j + 1) % SEG, nz = (NN[i][j][2] + NN[i][j1][2] + NN[i + 1][j][2] + NN[i + 1][j1][2]); if (nz < -.1) continue; poly(c, [PP[i][j], PP[i][j1], PP[i + 1][j1], PP[i + 1][j]]); c.fill(); c.stroke(); }
    // lit arcs per ring
    const arcs = [];
    for (let i = 0; i <= nr; i++) { const f = [], ok = []; for (let j = 0; j < SEG; j++) { f.push(dotL(NN[i][j]) - THR); ok.push(NN[i][j][2]); }
      let st = -1; for (let j = 0; j < SEG; j++) if (!(f[j] > 0 && ok[j] > 0)) { st = j; break; } if (st < 0) st = 0;
      const pts = []; let on = false;
      for (let k = 1; k <= SEG + 1; k++) { const j = (st + k) % SEG, jp = (st + k - 1) % SEG, v1 = Math.min(f[jp], ok[jp]), v2 = Math.min(f[j], ok[j]), in2 = v2 > 0, in1 = v1 > 0;
        if (!in1 && in2) { if (on) break; const t = v1 / (v1 - v2); pts.push(mix(PP[i][jp], PP[i][j], t)); on = true; pts.push(PP[i][j]); }
        else if (in1 && in2) pts.push(PP[i][j]); else if (in1 && !in2) { const t = v1 / (v1 - v2); pts.push(mix(PP[i][jp], PP[i][j], t)); break; } }
      arcs.push(on && pts.length > 1 ? pts : null); }
    c.fillStyle = c.strokeStyle = base;
    for (let i = 0; i < nr; i++) { const A = arcs[i], B = arcs[i + 1]; if (!A || !B) continue; c.beginPath(); A.forEach((p, k) => k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); for (let k = B.length - 1; k >= 0; k--) c.lineTo(B[k][0], B[k][1]); c.closePath(); c.fill(); c.stroke(); }
    return { PP, NN };
  }
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  function poly(c, P) { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }

  /* decal on a loft surface: origin at (theta, y); local x = arc length along the ring, local y = down */
  function decal(S, T, T0, th, y, fn, o) {
    const p = surf(S, th, y), pe = surf(S, th + .01, y), pd = surf(S, th, y + 1), ex = [pe[0] - p[0], pe[1] - p[1], pe[2] - p[2]], l = Math.hypot(...ex) || 1, e1 = T0(ex.map(v => v / l)), e2 = T0([pd[0] - p[0], pd[1] - p[1], pd[2] - p[2]]);
    const q = secAt(S, y), nl = [Math.sin(th) / q[1], 0, Math.cos(th) / (Math.cos(th) > 0 ? q[2] : q[3])], nn = T0(nl.map(v => v / Math.hypot(...nl)));
    if (nn[2] < .16) return null; const pc = T(p); return { z: pc[2] + 1, pc, e1, e2, a: Math.max(0, Math.min(1, (nn[2] - .16) / .26)), fn };
  }

  function draw(c, x, fy, sc, st) {
    const N = N7(), COL = N.COL, O = N.O; st = st || {}; const yaw = (st.yaw || 0) * D2R, pitch = (st.pitch || 0) * D2R, T = cam(yaw, pitch), T0 = T;
    TORSO = TORSO || buildLoft(SH, 28); PELV = PELV || buildLoft(PV, 10);
    const yd = ((st.yaw || 0) % 360 + 360) % 360, hv = yd < 22.5 || yd >= 337.5 ? { view: 'front', front: 1, dir: 0, fw: 1 } : yd < 67.5 ? { dir: .55, fw: 1 } : yd < 112.5 ? { prof: 1, hprof: 1, dir: 1, fw: 1 } : yd < 247.5 ? { view: 'back', front: 1, dir: 0, fw: 1 } : yd < 292.5 ? { prof: 1, hprof: 1, dir: -1, fw: -1 } : { dir: -.55, fw: -1 };
    const hst = Object.assign({ E: 'neutral', hair: 'A', hipH: 163, lean: 0 }, st.head || {}, { E: st.E || 'neutral', blink: st.blink, look: st.look, pitch: st.hpitch }, hv); if (hst.view === undefined) hst.view = 'front';
    c.save(); c.translate(x, fy - 163 * sc); c.scale(sc, sc); c.lineCap = c.lineJoin = 'round';
    const dec = [];
    // ---- arms (arm3d): far one first
    const a3 = Object.assign({ arm3d: true, yaw: st.yaw || 0, abdN: 8, abdF: 8, elN: 8, elF: 8, wrN: 0, wrF: 0, handN: 'relax', handF: 'relax' }, st.arms || {}), fake = { neck: [0, -108], shN: [-46, -96], shF: [46, -96], fw: 1 }, A3 = root.NATEE7ARM3D;
    const near = A3.depth(fake, a3, 'N') >= A3.depth(fake, a3, 'F') ? 'N' : 'F', far = near === 'N' ? 'F' : 'N';
    A3.drawArm(c, fake, far, a3['hand' + far], false, a3);
    // ---- outline underlay (legs, pelvis, torso, neck)
    const ol = { col: COL.ol, w: 3 * O * .65 * 1.15 }; paintLoft(c, PELV, T, T0, null, null, ol); paintLoft(c, TORSO, T, T0, null, null, ol);
    legs(c, T, T0, COL, O, 'outline');
    // ---- fills: legs, pelvis, torso
    legs(c, T, T0, COL, O, 'fill');
    const pv = paintLoft(c, PELV, T, T0, COL.pants, COL.pantsSh), to = paintLoft(c, TORSO, T, T0, COL.shirt, COL.shirtSh);
    // ---- decals
    const Sx = SH, Px = PV, dd = [];
    const front = (S, x, y, fn) => { const q = secAt(S, y); return decal(S, T, T0, Math.asin(Math.max(-.99, Math.min(.99, x / q[1]))), y, fn); };
    const back = (S, x, y, fn) => { const q = secAt(S, y); return decal(S, T, T0, Math.PI - Math.asin(Math.max(-.99, Math.min(.99, -x / q[1]))) , y, fn); };   // back: local +x = body -X (reads left-to-right from behind)
    const line = (g, a, b, col, w, al) => { g.save(); g.globalAlpha = al === undefined ? 1 : al; g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.restore(); };
    dd.push(front(Sx, 0, -103.6, g => {   // neckline V (skin), binding, placket, buttons
      g.fillStyle = COL.skin; g.beginPath(); g.moveTo(-9.1, -4.4 + 3.6); g.lineTo(9.1, -4.4 + 3.6); g.lineTo(1, 9 + 3.6 - 3.6 + 0); g.closePath(); g.fill();
      g.strokeStyle = COL.shirtLn; g.lineWidth = 1.5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-9.4, -.8); g.lineTo(1, 9.3); g.lineTo(9.4, -.8); g.stroke(); g.strokeStyle = COL.shirtHi; g.globalAlpha = .7; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-10.6, 1); g.lineTo(1, 11.2); g.lineTo(10.6, 1); g.stroke(); g.globalAlpha = 1; }));
    dd.push(front(Sx, 1, -94, g => { line(g, [0, 0], [0, 80], COL.shirtSh, 1.1, .9); line(g, [5.2, 0], [5.2, 80], COL.shirtSh, 1.1, .9); }));
    for (let i = 0; i < 5; i++) dd.push(front(Sx, 3.6, -86 + i * 18, g => { g.fillStyle = COL.cream; g.strokeStyle = COL.shirtLn; g.lineWidth = .9; g.beginPath(); g.arc(0, 0, 1.9, 0, TAU); g.fill(); g.stroke(); }));
    dd.push(front(Sx, -19, -65, g => { g.strokeStyle = COL.shirtLn; g.lineWidth = 1.2; g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(-6.4, 0); g.lineTo(6.4, 0); g.lineTo(6.4, 11); g.quadraticCurveTo(0, 15.5, -6.4, 11); g.closePath(); g.fill(); g.stroke(); g.globalAlpha = .6; line(g, [-6.4, 3.2], [6.4, 3.2], COL.shirtLn, 1.2); }));
    dd.push(front(Px, 0, 2, g => { line(g, [0, 0], [0, 16], COL.pantsSh, 1.2, .8); }));
    for (const sx of [-1, 1]) dd.push(front(Px, sx * 21, 4, g => { line(g, [0, 0], [-sx * 2, 16], COL.pantsSh, 1.3, .9); }));
    // back of the shirt
    dd.push(back(Sx, 0, -103, g => { g.strokeStyle = COL.shirtLn; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-10.5, 0); g.quadraticCurveTo(0, 9, 10.5, 0); g.stroke(); g.strokeStyle = COL.shirtHi; g.globalAlpha = .65; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-11, 2); g.quadraticCurveTo(0, 11, 11, 2); g.stroke(); }));
    dd.push(back(Sx, 0, -91, g => { g.strokeStyle = COL.shirtLn; g.globalAlpha = .55; g.lineWidth = 1; g.beginPath(); g.moveTo(-36, 0); g.quadraticCurveTo(0, 5, 36, 0); g.stroke(); }));
    dd.push(back(Sx, 0, -86, g => { line(g, [0, 0], [.6, 78], COL.shirtSh, 1.2, .55); }));
    // back of the trousers: waistband + loops, seam, seat crease, 2 pockets (v7 back detail)
    dd.push(back(Px, 0, -6, g => { g.fillStyle = '#1b2030'; g.fillRect(-29, 0, 58, 7.2); g.fillStyle = COL.pantsHi; g.globalAlpha = .4; g.fillRect(-29, 0, 58, 1.2); g.globalAlpha = 1; for (const lx of [-25, -13, 0, 13, 25]) { g.fillStyle = '#141722'; g.fillRect(lx - 2.2, -1, 4.4, 9.6); g.fillStyle = '#272d40'; g.fillRect(lx - 1.4, -.2, 2.8, 8); } }));
    dd.push(back(Px, 0, 1, g => { line(g, [0, 0], [.4, 31], COL.pantsSh, 1.4, .9); }));
    for (const sx of [-1, 1]) {
      dd.push(back(Px, sx * 13.5, 7, g => { g.beginPath(); g.moveTo(-7.2, 0); g.lineTo(7.2, 0); g.lineTo(7.2, 10.5); g.lineTo(0, 14.2); g.lineTo(-7.2, 10.5); g.closePath(); g.fillStyle = 'rgba(8,10,20,.2)'; g.fill(); g.strokeStyle = '#141722'; g.globalAlpha = .75; g.lineWidth = 1.1; g.stroke(); g.globalAlpha = .45; line(g, [-7.2, 2.6], [7.2, 2.6], '#141722', .9); }));
      dd.push(back(Px, sx * 14, 26, g => { g.strokeStyle = COL.pantsSh; g.globalAlpha = .75; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-sx * 12, 2); g.quadraticCurveTo(0, 6, sx * 12, 1); g.stroke(); }));
    }
    for (const d of dd.filter(Boolean)) { c.save(); c.globalAlpha = d.a; c.transform(d.e1[0], d.e1[1], d.e2[0], d.e2[1], d.pc[0], d.pc[1]); d.fn(c); c.restore(); }
    // ---- head (v7 view nearest to yaw) on the v7 neck, placed on the 3D neck top
    const nk = T([0, -108, 1]), s0 = N.rig(hst); c.save(); c.translate(nk[0] - s0.neck[0], nk[1] - s0.neck[1]); N.drawHeadOnly(c, hst, { neck: true }); c.restore();
    // ---- near arm
    A3.drawArm(c, fake, near, a3['hand' + near], true, a3);
    c.restore();
  }
  function legs(c, T, T0, COL, O, pass) {   // stand-in straight legs (step 3 replaces them)
    const parts = []; for (const sx of [-1, 1]) { const hp = T([sx * 10.5, 14, 0]), kn = T([sx * 10.5, 92, 0]), an = T([sx * 10.5, 148, 0]); parts.push({ z: hp[2], P: [[hp, 17.8, kn, 13.6], [kn, 13.6, an, 10.6]], sh: [T([sx * 10.5, 156, -3]), 7, T([sx * 10.5, 156, 19]), 7.5] }); }
    parts.sort((a, b) => a.z - b.z);
    for (const q of parts) {
      if (pass === 'outline') { c.fillStyle = COL.ol; c.beginPath(); for (const p of q.P.concat([q.sh])) N7().capSub(c, p[0], p[1] + O, p[2], p[3] + O); c.fill(); continue; }
      c.fillStyle = COL.shoe; c.beginPath(); N7().capSub(c, q.sh[0], q.sh[1], q.sh[2], q.sh[3]); c.fill();
      c.save(); c.beginPath(); for (const p of q.P) N7().capSub(c, p[0], p[1], p[2], p[3]); c.fillStyle = COL.pantsSh; c.fill(); c.clip(); c.translate(N7().LT[0], N7().LT[1]); c.fillStyle = COL.pants; c.fill(); c.restore();
    }
  }
  root.NATEE8BODY = { draw, VERSION: 'body-step2' };
})(typeof window !== 'undefined' ? window : globalThis);
