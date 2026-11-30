/* NATEE v8 head3d (prototype, step 4): 3D head that rotates 360deg (yaw) with a little pitch. Skull = ellipsoid quad mesh (skin), hair = same mesh outset above a 3D hairline, nose/ears/chin = small ellipsoids,
   neck = cylinder. Face (eyes, brows, mouth, cheeks, tears) = v7 drawings mapped as DECALS onto the skull surface at their 3D positions (flatten with the surface slope, vanish behind the limb).
   Flat 2-tone fills (light fixed upper-left in the screen), ONE merged thick outline underlay (all pieces' polygons expanded), same v7 colours. Expressions = v7 EXPR (st.E).
   head3d.draw(ctx, x, y, sc, {yaw, pitch, E, blink, look}) ; yaw 0 = facing the camera, 90 = faces screen-right, 180 = back. */
(function (root) {
  'use strict';
  const N7 = () => root.NATEE7, D2R = Math.PI / 180, TAU = Math.PI * 2;
  const R = { x: 26, y: 30, z: 26, cy: .5 }, HAIR_OUT = 1.065, LAT = 14, LON = 30;
  const Lg = (() => { const v = [-.5, -.62, .6], l = Math.hypot(...v); return v.map(a => a / l); })();   // key light in camera space (upper-left, toward the viewer)
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  /* ---- static mesh: unit-sphere directions + hair classification ---- */
  let MESH = null;
  function hairline(dx, dy, dz) {   // true = hair. dz = front(+)/back(-), dx = side, dy = down(+)
    const th = dz < -.3 ? .6 : dz < .3 ? -.05 + (-(dz - .3) / .6) * .65 : dz < .8 ? -.05 - sstep(.3, .8, dz) * .3 : -.35;
    const side = .5 * Math.max(0, Math.abs(dx) - .72) * (dz > -.3 ? 1 : 0), sweep = .08 * dx * sstep(.2, .9, dz);
    return dy < th + side + sweep;
  }
  function mesh() {
    if (MESH) return MESH; const V = [], Q = [];
    for (let i = 0; i <= LAT; i++) { const la = -Math.PI / 2 + Math.PI * i / LAT; for (let j = 0; j <= LON; j++) { const lo = TAU * j / LON; V.push([Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)]); } }   // lat: -90 top .. +90 bottom ; lon 0 = front
    const id = (i, j) => i * (LON + 1) + j;
    for (let i = 0; i < LAT; i++) for (let j = 0; j < LON; j++) { const a = [id(i, j), id(i, j + 1), id(i + 1, j + 1), id(i + 1, j)], cx = a.reduce((t, k) => t + V[k][0], 0) / 4, cyy = a.reduce((t, k) => t + V[k][1], 0) / 4, cz = a.reduce((t, k) => t + V[k][2], 0) / 4;
      if (cyy > .72) continue; Q.push({ v: a, hair: hairline(cx, cyy, cz), c: [cx, cyy, cz] }); }   // lower cap (under the chin) is covered by the neck/jaw
    return (MESH = { V, Q });
  }

  function cam(yaw, pitch) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    return p => { const x = p[0] * cy + p[2] * sy, z0 = -p[0] * sy + p[2] * cy, y = p[1] * cp - z0 * sp, z = p[1] * sp + z0 * cp; return [x, y, z]; };   // + pitch: head tips toward the viewer (we see more of the top)
  }
  const ell = (u, k) => [u[0] * R.x * k, u[1] * R.y * k + R.cy, u[2] * R.z * k];
  const nrmE = u => [u[0] / R.x, u[1] / R.y, u[2] / R.z].map((a, i) => a / (i === 0 ? R.x : i === 1 ? R.y : R.z));   // ellipsoid normal direction for a unit-sphere dir

  /* generic small ellipsoid piece (nose, ears, chin): returns polygons */
  function blob(items, o, T, tag, col) {
    const la = 6, lo = 10, V = [];
    for (let i = 0; i <= la; i++) { const a = -Math.PI / 2 + Math.PI * i / la; for (let j = 0; j <= lo; j++) { const b = TAU * j / lo, u = [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)]; V.push({ u, p: T([o.c[0] + u[0] * o.r[0], o.c[1] + u[1] * o.r[1], o.c[2] + u[2] * o.r[2]]) }); } }
    for (let i = 0; i < la; i++) for (let j = 0; j < lo; j++) { const q = [i * (lo + 1) + j, i * (lo + 1) + j + 1, (i + 1) * (lo + 1) + j + 1, (i + 1) * (lo + 1) + j].map(k => V[k]);
      const cu = q.reduce((t, w) => [t[0] + w.u[0], t[1] + w.u[1], t[2] + w.u[2]], [0, 0, 0]), nn = T0([cu[0] / o.r[0], cu[1] / o.r[1], cu[2] / o.r[2]]);
      items.push({ pts: q.map(w => w.p), n: nn, z: q.reduce((t, w) => t + w.p[2], 0) / 4, tag, col }); }
  }
  let T0 = null;

  function draw(c, x, y, sc, st) {
    const N = N7(), COL = N.COL, O = N.O; st = st || {}; const yaw = (st.yaw || 0) * D2R, pitch = (st.pitch || 0) * D2R, T = cam(yaw, pitch);
    T0 = p => { const q = T(p); return q; };   // rotation only (directions)
    const E = N.getE(Object.assign({ E: 'neutral' }, st)), M = mesh(), items = [], decals = [];
    const Vs = M.V.map(u => T(ell(u, 1))), Vh = M.V.map(u => T(ell(u, HAIR_OUT)));
    // --- skull / hair quads
    for (const q of M.Q) { const nu = [q.c[0] / R.x, q.c[1] / R.y, q.c[2] / R.z], n = T0(nu), ln = Math.hypot(n[0], n[1], n[2]) || 1, nn = [n[0] / ln, n[1] / ln, n[2] / ln]; if (nn[2] < -.14) continue;
      const P = (q.hair ? Vh : Vs), pts = q.v.map(k => P[k]); items.push({ pts, n: nn, z: pts.reduce((t, p) => t + p[2], 0) / 4, tag: q.hair ? 'hair' : 'skin' }); }
    // --- neck (cylinder under the skull, along the head's Y axis)
    { const ring = (yy, r) => { const o = []; for (let j = 0; j < 12; j++) { const a = TAU * j / 12; o.push([Math.sin(a) * r, yy, Math.cos(a) * r - 3]); } return o; }, r0 = ring(20, 9.4).map(T), r1 = ring(52, 9.6).map(T);
      for (let j = 0; j < 12; j++) { const k = (j + 1) % 12, a = TAU * (j + .5) / 12, n = T0([Math.sin(a), 0, Math.cos(a)]); items.push({ pts: [r0[j], r0[k], r1[k], r1[j]], n, z: (r0[j][2] + r1[k][2]) / 2 - 2, tag: 'neck' }); } }
    // --- nose, ears, chin
    const SK = 'skin2';
    blob(items, { c: [0, 8.6, 26], r: [3.6, 8.6, 4.4] }, T, SK); blob(items, { c: [0, 14.8, 28.2], r: [4.6, 3.8, 4.6] }, T, SK);
    blob(items, { c: [-25.4, 5, -1.5], r: [3.2, 8.4, 5.2] }, T, SK); blob(items, { c: [25.4, 5, -1.5], r: [3.2, 8.4, 5.2] }, T, SK); blob(items, { c: [0, 25, 17], r: [8.5, 6.2, 8] }, T, SK);
    // --- face decals (v7 drawings) conformed to the skull surface
    const pt3 = (fx, fy) => { const ux = fx / R.x, uy = (fy - R.cy) / R.y, rr = 1 - ux * ux - uy * uy; if (rr <= 0) return null; return [fx, fy, Math.sqrt(rr) * R.z]; };
    const E7 = Object.assign({}, E), pitchY = (E.pitch || 0);
    const place = (fx, fy, fn, grow) => {
      const p = pt3(fx, fy + pitchY * .6); if (!p) return; const nu = [p[0] / (R.x * R.x), (p[1] - R.cy) / (R.y * R.y), p[2] / (R.z * R.z)], ln = Math.hypot(...nu), n3 = nu.map(a => a / ln);
      const proj = e => { const d = e[0] * n3[0] + e[1] * n3[1] + e[2] * n3[2]; return T0([e[0] - d * n3[0], e[1] - d * n3[1], e[2] - d * n3[2]]); };
      const ex = proj([1, 0, 0]), ey = proj([0, 1, 0]), pc = T(p), nc = T0(n3); if (nc[2] < .16) return;
      decals.push({ z: pc[2] + 1.2 + (grow || 0), pc, ex, ey, a: sstep(.16, .42, nc[2]), fn });
    };
    const sgE = E.look ? 1 : 1, eyeY = 1.4, eyeX = 10.8;
    for (const sd of [-1, 1]) {
      place(sd * eyeX, eyeY, (g, a) => { eyeFn(g, E, sd, a); });
      place(sd * eyeX, eyeY - 3.5 + (sd < 0 ? E.bl[0] : E.br[0]), (g) => { const b = sd < 0 ? E.bl : E.br; N.brow(g, 0, 0, b[1], b[2], sd, 14); }, .4);
      if (E.blush) place(sd * (eyeX + 1.5), 12, g => { g.fillStyle = COL.blush; g.beginPath(); g.ellipse(0, 0, 5.2, 3.4, 0, 0, TAU); g.fill(); }, .1);
    }
    if (E.pale) place(0, 4, g => { g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.ellipse(0, 0, 21, 24, 0, 0, TAU); g.fill(); }, .05);
    place(0, 20.6, g => mouthFn(g, E, COL), .6);
    place(0, 15.5, g => { N.softEllipse(g, 0, 3.2, 6, 2.2, 0, COL.skinSh, .5); }, .3);   // soft shade under the nose/lip
    if (E.sweat) place(-21, -9, g => { g.fillStyle = COL.sweat; g.strokeStyle = COL.ol; g.lineWidth = 1.1; g.beginPath(); g.moveTo(0, -6); g.quadraticCurveTo(5, 1, 0, 5); g.quadraticCurveTo(-5, 1, 0, -6); g.fill(); g.stroke(); }, .8);
    function eyeFn(g, E, sd) {
      N.eye(g, 0, 0, 1, E);
      if (E.stream) { const k = E.stream, x0 = sd * 1.5, y0 = 8.4, len = 5 + 4 * k, bend = sd * 2.2; g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(143,176,200,' + (.55 * Math.min(1, k)) + ')'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + bend, y0 + len * .5, x0 + bend * .6, y0 + len); g.stroke();
        g.strokeStyle = 'rgba(214,236,250,' + (.85 * Math.min(1, k)) + ')'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + bend, y0 + len * .5, x0 + bend * .6, y0 + len); g.stroke();
        g.fillStyle = 'rgba(220,240,252,.95)'; g.strokeStyle = '#8fb0c8'; g.lineWidth = .8; g.beginPath(); g.ellipse(x0 + bend * .6, y0 + len + 2.2, 2.1, 3, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); }
    }
    function mouthFn(g, E, COL) {   // same mouth family as v7 face(): line / small dark oval / open cry arch
      const m = E.m, my = 0, mx = (m.shift || 0); g.lineCap = 'round'; g.lineJoin = 'round';
      if (m.cry) { const mw = m.w, up = 5.2, dn = m.o + 3.2; g.fillStyle = COL.mouth; g.strokeStyle = COL.ol; g.lineWidth = 1.5; g.beginPath(); g.moveTo(mx - mw, my + 3.2); g.quadraticCurveTo(mx, my - up * 1.5, mx + mw, my + 3.2); g.quadraticCurveTo(mx + mw * .55, my + dn + 1.5, mx, my + dn + 1.8); g.quadraticCurveTo(mx - mw * .55, my + dn + 1.5, mx - mw, my + 3.2); g.closePath(); g.fill(); g.stroke(); }
      else if (m.o > 2.5) { g.fillStyle = COL.mouth; g.strokeStyle = COL.ol; g.lineWidth = 1.4; g.beginPath(); g.ellipse(mx, my + 1, m.w, m.o, 0, 0, TAU); g.fill(); g.stroke(); }
      else { g.strokeStyle = COL.mouth; g.lineWidth = 1.9 + (E.tense || 0) * .25; g.beginPath(); g.moveTo(mx - m.w, (m.c < 0 ? -m.c * 1.5 : 0) * .4); g.quadraticCurveTo(mx, m.c * 9, mx + m.w, (m.c < 0 ? -m.c * 1.5 : 0) * .4); g.stroke(); }
    }

    // --- draw
    c.save(); c.translate(x, y); c.scale(sc || 1, sc || 1); c.lineCap = 'round'; c.lineJoin = 'round';
    const lit = n => n[0] * Lg[0] + n[1] * Lg[1] + n[2] * Lg[2];
    const col = it => { const d = lit(it.n); if (it.tag === 'hair') return d > .86 ? '#46506d' : d > .42 ? '#2b3044' : d > .1 ? COL.hair : '#0f1016'; if (it.tag === 'neck') return d > .2 ? COL.skinSh : '#b9876a'; return d > .22 ? COL.skin : COL.skinSh; };
    // outline underlay: everything expanded (one silhouette)
    c.fillStyle = c.strokeStyle = COL.ol; c.lineWidth = 3 * O * .65 * 1.15;
    for (const it of items) { c.beginPath(); it.pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); c.stroke(); }
    // fills + decals, far to near
    const list = items.map(it => ({ z: it.z, it })).concat(decals.map(d => ({ z: d.z, d })));
    list.sort((a, b) => a.z - b.z);
    for (const e of list) {
      if (e.it) { const it = e.it, f = col(it); c.fillStyle = c.strokeStyle = f; c.lineWidth = .9; c.beginPath(); it.pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); c.stroke(); }
      else { const d = e.d; c.save(); c.globalAlpha = d.a; c.transform(d.ex[0], d.ex[1], d.ey[0], d.ey[1], d.pc[0], d.pc[1]); d.fn(c); c.restore(); }
    }
    c.restore();
  }
  root.NATEE8HEAD = { draw, VERSION: 'head-proto1' };
})(typeof window !== 'undefined' ? window : globalThis);
