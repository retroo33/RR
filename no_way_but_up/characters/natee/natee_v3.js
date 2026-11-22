/* NATEE (นที) v3 — NO WAY BUT UP EP.01. Style pass after the user's reference image (style only; character stays the original Natee spec).
   v1 (natee.js) and v2 (natee_v2.js) are untouched; same joint rig / poses / expression names, new proportions + flat pastel line style.
   Interface: NATEE3.draw(ctx, x, y, sc, state), NATEE3.rig(state). Standalone. Light: one key light from the upper-left. */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ss = u => u * u * (3 - 2 * u);
  const COL = {
    skin: '#f0bf9b', skinDk: '#b9785a', blush: 'rgba(232,130,120,.32)',
    shirt: '#a9c5d9', shirtDk: '#7f9fb8', shirtLn: '#6f8aa0', cuff: '#c9dbe8',
    pants: '#3b4152', pantsF: '#30364a', shoe: '#4b3b33', shoeF: '#3f322b', sole: '#eee4ce', sock: '#e6dfcf',
    hair: '#2a2730', hairLn: '#121017', brow: '#2a2428', ol: '#43352f', eyeW: '#fdfcf8', pupil: '#17141a', mouth: '#6a3f3a', sweat: '#d4e8f4',
    shade: 'rgba(52,70,98,.17)', shadeSk: 'rgba(150,80,50,.16)'
  };
  const SUB_COLOR = '#9FD3F5';
  const OW = 1.05;                     // outline half-growth = visible line ~1.05 units (~0.3% of the 340-unit height => ~3.4 px at 1040 px tall)
  const LEN = { ua: 54, fa: 50, th: 82, sh: 80, torso: 100, head: 37 };
  const JOINTS = ['shoulder', 'elbow', 'wrist', 'hip', 'knee', 'ankle'];
  const unit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };
  const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k];
  const J = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };   // static per-index wobble (same every frame)

  /* ---------- prepared paper/watercolor grain: baked ONCE into per-colour tile patterns (no per-frame noise) ---------- */
  let PAT = null, PATSRC = null;
  function bakePatterns() {
    if (PAT) return PAT; PAT = {}; if (typeof document === 'undefined') return PAT;
    try {
      const S = 192, mk = base => {
        const cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, S, S);
        let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 2600; i++) { const x = rnd() * S, y = rnd() * S; g.fillStyle = rnd() > .5 ? 'rgba(255,255,255,' + (.05 + rnd() * .07) + ')' : 'rgba(70,55,40,' + (.04 + rnd() * .06) + ')'; g.fillRect(x, y, 1 + (rnd() > .85 ? 1 : 0), 1); }
        return cv;
      };
      const g0 = document.createElement('canvas').getContext('2d');
      for (const k of ['skin', 'shirt', 'cuff', 'pants', 'pantsF', 'shoe', 'shoeF', 'sole', 'sock', 'hair']) PAT[k] = g0.createPattern(mk(COL[k]), 'repeat');
    } catch (e) { PAT = {}; }
    return PAT;
  }
  let TEXON = true, PSC = -1;
  function setTex(sc) {   // keep grain ~1 screen pixel regardless of character scale (one DOMMatrix per pattern per draw call)
    if (!TEXON || !PAT || PSC === sc) return; PSC = sc; const m = new DOMMatrix([1 / sc, 0, 0, 1 / sc, 0, 0]);
    for (const k in PAT) if (PAT[k] && PAT[k].setTransform) PAT[k].setTransform(m);
  }
  const F = k => (TEXON && PAT && PAT[k]) ? PAT[k] : COL[k];

  /* ---------- IK ---------- */
  function ik2(R, T, a, b, pick) {
    let dx = T[0] - R[0], dy = T[1] - R[1], d = Math.hypot(dx, dy); const max = a + b - .05, min = Math.abs(a - b) + .05;
    if (d > max) { const k = max / d; dx *= k; dy *= k; d = max; } if (d < min) { if (d < 1e-6) { dx = min; dy = 0; } else { const k = min / d; dx *= k; dy *= k; } d = min; }
    const base = Math.atan2(dy, dx), al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    const c1 = [R[0] + Math.cos(base + al) * a, R[1] + Math.sin(base + al) * a], c2 = [R[0] + Math.cos(base - al) * a, R[1] + Math.sin(base - al) * a];
    return { j: pick(c1, c2), e: [R[0] + dx, R[1] + dy] };
  }
  /* ---------- gait (shoe-aware: heel strike -> flat -> heel rise/toe flex -> swing) ---------- */
  function stance(q, S) {
    const x0 = lerp(S, -S, q / .5); let th = 0; if (q < .1) th = -.3 * (1 - q / .1); else if (q > .34) th = .6 * ss(clamp((q - .34) / .16, 0, 1));
    const pl = th < 0 ? -8 : 26, vx = -pl, vy = -10, ca = Math.cos(th), sa = Math.sin(th);
    return [x0 + pl + vx * ca - vy * sa, vx * sa + vy * ca, th];
  }
  function footCycle(q, S) {
    q = ((q % 1) + 1) % 1; if (q < .5) return stance(q, S);
    const a = stance(.4999, S), b = stance(0, S), u = (q - .5) / .5, e = ss(u);
    return [lerp(a[0], b[0], e), lerp(a[1], b[1], u) - 26 * Math.sin(Math.PI * u), lerp(a[2], b[2], e)];
  }
  /* ---------- rig: new proportions (head ~1/5 of height, tall slim body, long legs, slender arms) ---------- */
  function rig(p) {
    const fw = p.fw || 1, dir = p.dir === undefined ? .3 * fw : p.dir, t = p.t || 0, seed = p.seed || 0;
    const br = Math.sin(t * 2.3 + seed) * 1.3, hipH = p.hipH === undefined ? 170 : p.hipH, walk = p.walk || 0, ph = p.ph || 0, S = p.stride === undefined ? 26 : p.stride;
    let bob = p.bob || 0; if (walk) bob += 2.4 * Math.cos(4 * Math.PI * ph);
    const hip = [0, -hipH - bob], la = fw * (p.lean || 0);
    const neck = [hip[0] + Math.sin(la) * LEN.torso, hip[1] - Math.cos(la) * LEN.torso - br * .4];
    const ht = fw * (p.headTilt || 0) + Math.sin(t * .9 + seed * 2) * .014;
    const head = [neck[0] + Math.sin(la + ht) * LEN.head, neck[1] - Math.cos(la + ht) * LEN.head];
    const sp = 13 * (1 - .45 * Math.abs(dir)) + 5, nx = Math.cos(la);
    const s = { fw, dir, t, sp, la, ht, hip, neck, head, r: 31 };
    s.shN = [neck[0] - fw * sp * nx, neck[1] + 8 - br * .3]; s.shF = [neck[0] + fw * sp * .86 * nx, neck[1] + 8 - br * .3];
    s.hpN = [hip[0] - fw * sp * .42, hip[1]]; s.hpF = [hip[0] + fw * sp * .38, hip[1]];
    let fN = p.fN, fF = p.fF, thN = p.faN || 0, thF = p.faF || 0;
    if (walk) { const a = footCycle(ph, S), b = footCycle(ph + .5, S); if (!fN) { fN = [a[0], a[1]]; thN = a[2]; } if (!fF) { fF = [b[0], b[1]]; thF = b[2]; } }
    fN = fN || [-5, -10]; fF = fF || [7, -10];
    const kneePick = (c1, c2) => ((fw * c1[0] - c1[1] * .3) >= (fw * c2[0] - c2[1] * .3) ? c1 : c2);
    const kN = ik2(s.hpN, [fw * fN[0], fN[1]], LEN.th, LEN.sh, kneePick), kF = ik2(s.hpF, [fw * fF[0], fF[1]], LEN.th, LEN.sh, kneePick);
    s.knN = kN.j; s.anN = kN.e; s.knF = kF.j; s.anF = kF.e; s.faN = thN; s.faF = thF;
    let hNr = p.hNr, hFr = p.hFr; const hN = p.hN, hF = p.hF, AA = p.armSwing === undefined ? 30 : p.armSwing;
    if (walk && !hN && !hNr) { const ap = p.armPh === undefined ? .1 : p.armPh, sw = footCycle(ph + .5 + ap, S)[0] / S, sw2 = footCycle(ph + ap, S)[0] / S; hNr = [-6 + AA * sw, 96 - Math.max(0, sw) * 22]; hFr = [6 + AA * sw2, 96 - Math.max(0, sw2) * 22]; }
    const tgt = (abs, rel, sh, def) => abs ? [fw * abs[0], abs[1]] : (rel ? [sh[0] + fw * rel[0], sh[1] + rel[1]] : [sh[0] + fw * def[0], sh[1] + def[1]]);
    const elbowPick = (c1, c2) => (p.elbowUp ? (c1[1] <= c2[1] ? c1 : c2) : (c1[1] - fw * c1[0] * .2 >= c2[1] - fw * c2[0] * .2 ? c1 : c2));
    const aN = ik2(s.shN, tgt(hN, hNr, s.shN, [-7, 100]), LEN.ua, LEN.fa, elbowPick), aF = ik2(s.shF, tgt(hF, hFr, s.shF, [7, 100]), LEN.ua, LEN.fa, elbowPick);
    s.elN = aN.j; s.wrN = aN.e; s.elF = aF.j; s.wrF = aF.e; s.sit = !!p.sit;
    return s;
  }
  /* ---------- shapes ---------- */
  function capSub(c, a, ra, b, rb) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
    if (d < 1e-3 || d <= Math.abs(ra - rb)) { const big = ra >= rb ? [a, ra] : [b, rb]; c.moveTo(big[0][0] + big[1], big[0][1]); c.arc(big[0][0], big[0][1], big[1], 0, TAU); return; }
    const ang = Math.atan2(dy, dx), ph = Math.acos((ra - rb) / d); c.moveTo(a[0] + ra * Math.cos(ang + ph), a[1] + ra * Math.sin(ang + ph));
    c.arc(a[0], a[1], ra, ang + ph, ang - ph + TAU, false); c.arc(b[0], b[1], rb, ang - ph, ang + ph, false); c.closePath();
  }
  function unionPath(c, parts, g) { c.beginPath(); for (let i = 0; i < parts.length; i++) { const q = parts[i], w = J(i + (g ? 5 : 0)) * .3; capSub(c, q[0], q[1] + (g || 0) + w, q[2], q[3] + (g || 0) + w); } }
  function fillParts(c, parts, col, g) { c.fillStyle = col; unionPath(c, parts, g); c.fill(); }
  function smoothPoly(c, P, wob) {
    const n = P.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], Q = wob ? P.map((q, i) => [q[0] + J(i + wob) * .7, q[1] + J(i + wob + 40) * .7]) : P;
    c.beginPath(); const m0 = mid(Q[n - 1], Q[0]); c.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) { const m = mid(Q[i], Q[(i + 1) % n]); c.quadraticCurveTo(Q[i][0], Q[i][1], m[0], m[1]); } c.closePath();
  }
  function lineS(c, a, b, col, w, al) { c.save(); if (al !== undefined) c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.restore(); }
  function blob(c, x, y, rx, ry, rot, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); c.fill(); }

  /* ---------- hands: smooth palm + one finger mass + clearly separate thumb (no per-finger detail) ---------- */
  const HK = {   // [fingerCurl1, fingerCurl2], thumb [angle, curl]
    relax: { f: [.18, .32], th: [.5, .25] }, grip: { f: [1.0, 1.1], th: [.9, .5] }, flat: { f: [0, .04], th: [.8, .1] }, type: { f: [.3, .45], th: [.65, .2] },
    mouse: { f: [.4, .5], th: [.6, .3] }, point: { f: [.9, 1.1], th: [.8, .4], idx: 1 }, pinch: { f: [.7, .9], th: [.25, .8] }, open: { f: [.05, .1], th: [1.0, .15], spread: .22 }
  }; HK.fist = HK.grip;
  function handGeom(wr, u, kind, fw) {
    const k = HK[kind] || HK.relax, n = [u[1] * fw, -u[0] * fw], sg = -fw, P = (o, m) => [wr[0] + u[0] * o + n[0] * m, wr[1] + u[1] * o + n[1] * m];
    const rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
    const parts = [[P(1.5, 0), 4.9, P(11, 0), 5.5]], b = P(11, -.4), d1 = rot(u, sg * k.f[0]), d2 = rot(u, sg * (k.f[0] + k.f[1]));
    const p1 = add(b, d1, 7.5), p2 = add(p1, d2, 6.2); const body = [[b, 5.3, p1, 4.6], [p1, 4.6, p2, 3.6]]; if (k.spread) { const d3 = rot(u, sg * -k.spread), pp = add(b, d3, 13); body.push([b, 4, pp, 3.2]); }
    const t0 = P(5, 5.2), t1 = add(t0, rot(u, sg * k.th[0]), 7), t2 = add(t1, rot(u, sg * (k.th[0] + k.th[1])), 5.8); const thumb = [[t0, 3.3, t1, 3], [t1, 3, t2, 2.5]];
    const idx = k.idx ? [[b, 2.4, add(b, u, 17), 2.1]] : [];
    return { parts: parts.concat(body, thumb, idx), thumb: [t0, t1, t2], n, p1, p2, b };
  }
  /* ---------- arms ---------- */
  function armGeom(s, side, kind) {
    const sh = s['sh' + side], el = s['el' + side], wr = s['wr' + side], u = unit(el, wr), nrm = [-u[1], u[0]], mid = add(el, u, LEN.fa * .44), H = handGeom(wr, u, kind || 'relax', s.fw);
    const skin = [[el, 5.9, wr, 4.5]].concat(H.parts), sleeve = [[sh, 8, el, 7.6], [el, 7.6, mid, 7]];
    return { skin, sleeve, mid, u, nrm, H, inner: unit(el, [(sh[0] + wr[0]) / 2, (sh[1] + wr[1]) / 2]), sh, el, wr };
  }
  function drawArm(c, s, side, kind, near) {
    const A = armGeom(s, side, kind), far = side === 'F', shirtK = far ? 'shirt' : 'shirt';
    c.lineCap = 'round'; fillParts(c, A.skin.concat(A.sleeve), COL.ol, OW * (far ? .9 : 1.05));
    fillParts(c, A.skin, F('skin'), 0);
    const th = A.H.thumb; lineS(c, add(th[0], A.H.n, -3.1), add(th[1], A.H.n, -2.9), COL.skinDk, .8, .55);       // thumb separation
    fillParts(c, A.sleeve, far ? '#9bb8cd' : F(shirtK), 0);
    // elbow fold: one small flat shade shape on the inside of the bend (gated by bend; never a line across the joint)
    const bend = Math.abs(A.u[0] * unit(A.sh, A.el)[1] - A.u[1] * unit(A.sh, A.el)[0]);
    if (bend > .2) { c.save(); unionPath(c, A.sleeve); c.clip(); blob(c, A.el[0] + A.inner[0] * 6.2, A.el[1] + A.inner[1] * 6.2, 2.2 + bend * 2, 5 + bend * 3, Math.atan2(A.inner[1], A.inner[0]), COL.shade); c.restore(); }
    // rolled cuff: one band with its edge lines
    const e1 = add(A.mid, A.u, 0), w = 7.5; c.save(); c.lineCap = 'butt'; c.strokeStyle = COL.cuff; c.lineWidth = 6; c.beginPath(); c.moveTo(e1[0] + A.nrm[0] * w, e1[1] + A.nrm[1] * w); c.lineTo(e1[0] - A.nrm[0] * w, e1[1] - A.nrm[1] * w); c.stroke(); c.restore();
    for (const o of [-3, 3]) { const q = add(e1, A.u, o); lineS(c, add(q, A.nrm, w), add(q, A.nrm, -w), COL.shirtLn, .9, .9); }
    if (near) { c.save(); torsoPath(c, s); c.clip(); c.fillStyle = F(shirtK); c.beginPath(); c.arc(A.sh[0], A.sh[1], 8.2, 0, TAU); c.fill(); c.restore(); }
  }
  /* ---------- shoes (Path2D once; low-profile, dark brown, cream sole; minimal detail) ---------- */
  let SHOE = null;
  function shoePaths() {
    if (SHOE) return SHOE; const P = d => new Path2D(d);
    return (SHOE = {
      upper: P('M-9,-3 L-10.4,5 L25,5 Q29,4.8 28,2.2 Q25.5,-2.2 18,-3.2 Q12.5,-4 10,-6.2 Q8.6,-8.4 4.8,-9 Q-.8,-8.6 -3.8,-5.8 Q-6.4,-4.2 -9,-3 Z'),
      sole: P('M-10.8,4.7 L27.4,4.7 Q29.2,5.3 28.8,7.2 Q28.2,9.4 26,9.4 L-8.6,9.4 Q-11.4,9.2 -11.2,7 Z'),
      toe: P('M17.2,-3.2 Q19.2,1 18.4,5 L25,5 Q29,4.8 28,2.2 Q25.5,-2.2 18,-3.2 Z'), rim: P('M-8.9,-3.1 Q-6.6,-4.4 -3.8,-5.9 Q-.8,-8.8 4.8,-9.2')
    });
  }
  function shoeXf(c, s, side, fn) { const an = s['an' + side], th = s['fa' + side] || 0; c.save(); c.translate(an[0], an[1]); c.scale(s.fw, 1); c.rotate(th); fn(); c.restore(); }
  function shoeOutline(c, s, side) { const P = shoePaths(); shoeXf(c, s, side, () => { c.strokeStyle = c.fillStyle = COL.ol; c.lineWidth = 2 * OW; c.lineJoin = 'round'; c.stroke(P.upper); c.stroke(P.sole); c.fill(P.upper); c.fill(P.sole); }); }
  function shoeFill(c, s, side) {
    const P = shoePaths(), far = side === 'F';
    shoeXf(c, s, side, () => {
      c.fillStyle = F('sole'); c.fill(P.sole); c.fillStyle = F(far ? 'shoeF' : 'shoe'); c.fill(P.upper);
      c.strokeStyle = COL.ol; c.lineWidth = .9; c.lineCap = 'round'; c.globalAlpha = .85; c.beginPath(); c.moveTo(17.4, -3); c.quadraticCurveTo(19.2, 1, 18.4, 4.8); c.stroke();    // toe-cap seam
      c.beginPath(); c.moveTo(-8.8, -3.1); c.quadraticCurveTo(-6.6, -4.4, -3.8, -5.9); c.quadraticCurveTo(-.8, -8.8, 4.8, -9.2); c.stroke(); c.globalAlpha = 1;                    // collar
      c.strokeStyle = COL.sole; c.lineWidth = 1.2; for (let i = 0; i < 2; i++) { const t = .3 + i * .4, px = lerp(10, 16.6, t), py = lerp(-5.8, -3.6, t); c.beginPath(); c.moveTo(px - 1.8, py - 1.2); c.lineTo(px + 1.4, py + 2.2); c.stroke(); }
    });
  }
  /* ---------- legs ---------- */
  function legGeom(s, side) { const hp = s['hp' + side], kn = s['kn' + side], an = s['an' + side], ds = unit(an, kn), hem = add(an, ds, 21); return { hp, kn, an, ds, hem, trou: [[hp, 11.2, kn, 9.4], [kn, 9.4, hem, 7.4]] }; }
  function pelvisParts(s) { return [[[s.hip[0] - s.fw * s.sp * .2, s.hip[1] + 1], 11.4, [s.hip[0] + s.fw * s.sp * .2, s.hip[1] + 1], 11.4]]; }
  function drawLeg(c, s, side) {
    const G = legGeom(s, side), far = side === 'F', key = far ? 'pantsF' : 'pants', upright = unit(G.hp, G.kn)[1] > .55;
    c.save(); if (upright) { c.beginPath(); c.rect(-4000, s.hip[1] - 1.5, 8000, 8000); c.clip(); }
    const sock = [[add(G.an, G.ds, 16), 4.7, G.an, 4.5]];
    fillParts(c, G.trou.concat(sock), COL.ol, OW); shoeOutline(c, s, side); fillParts(c, sock, F('sock'), 0); shoeFill(c, s, side); fillParts(c, G.trou, F(key), 0);
    // small flat shade shapes only: inside of the knee bend (gated), hem fold
    const inner = unit(G.kn, [(G.hp[0] + G.an[0]) / 2, (G.hp[1] + G.an[1]) / 2]), bend = Math.abs(unit(G.hp, G.kn)[0] * unit(G.kn, G.an)[1] - unit(G.hp, G.kn)[1] * unit(G.kn, G.an)[0]);
    c.save(); unionPath(c, G.trou); c.clip();
    if (bend > .1) blob(c, G.kn[0] + inner[0] * 7, G.kn[1] + inner[1] * 7, 2.4 + bend * 2, 5 + bend * 6, Math.atan2(inner[1], inner[0]), 'rgba(15,18,30,.16)');
    const nr = [-G.ds[1], G.ds[0]]; blob(c, G.hem[0] + G.ds[0] * 3, G.hem[1] + G.ds[1] * 3, 7.3, 1.7, Math.atan2(nr[1], nr[0]), 'rgba(15,18,30,.28)');
    c.restore();
    c.save(); unionPath(c, pelvisParts(s)); c.clip(); c.fillStyle = F(key); c.beginPath(); c.arc(G.hp[0], G.hp[1], 13.6, 0, TAU); c.fill(); c.restore();   // hip patch: erases thigh-top outline inside the pelvis
    c.restore();
  }
  /* ---------- torso ---------- */
  function torsoPts(s) {
    const fw = s.fw, sp = s.sp, sN = s.shN, sF = s.shF, h = s.hip, nk = s.neck;
    return [[nk[0] - fw * 7, nk[1] + 2], [sN[0] - fw * 1, sN[1] - 3], [sN[0] + fw * 1.5, sN[1] + 28], [h[0] - fw * sp * .7, h[1] - 14], [h[0] - fw * sp * .78, h[1] - 1],
      [h[0] + fw * sp * .7, h[1] - 1], [h[0] + fw * sp * .62, h[1] - 14], [sF[0] - fw * 1.5, sF[1] + 28], [sF[0] + fw * 1, sF[1] - 3], [nk[0] + fw * 7, nk[1] + 2]];
  }
  function torsoPath(c, s) { smoothPoly(c, torsoPts(s), 1); }
  function headPath(c, s) {
    const ch = s.dir * 3.5, w = i => J(i + 60) * .6; c.beginPath(); c.moveTo(0, -33); c.bezierCurveTo(18 + w(1), -33, 30, -19 + w(2), 30, -3); c.bezierCurveTo(30, 12 + w(3), 22, 25, ch + 10, 31 + w(4)); c.quadraticCurveTo(ch, 35, ch - 10, 31);
    c.bezierCurveTo(-22, 25, -30, 12 + w(5), -30, -3); c.bezierCurveTo(-30, -19 + w(6), -18 + w(7), -33, 0, -33); c.closePath();
  }
  function hairPath(c, s) {   // big single-colour mass; fringe sweeps over the forehead
    const d = s.dir * 4; c.beginPath(); c.moveTo(-31.5, 6); c.bezierCurveTo(-39, -53, 39, -53, 31.5, 6); c.bezierCurveTo(31, -4, 27, -12, 21, -15 + J(3) * .4);
    c.bezierCurveTo(13 + d, -20, 5 + d, -22.5, -4 + d, -20.5); c.bezierCurveTo(-12 + d, -19.5, -22, -14, -26, -5); c.bezierCurveTo(-28, -1, -30, 2, -31.5, 6); c.closePath();
  }
  function hairStrands(c, s) {
    const d = s.dir * 4; c.strokeStyle = COL.hairLn; c.lineWidth = 1.25; c.lineCap = 'round';
    for (const [a, b, e, f, g, h] of [[-24, -30, -27, -22, -26, -13], [-10, -35, -13, -28, -12, -21], [4, -37, 4 + d * .3, -30, 5 + d, -22.5], [17, -32, 20, -25, 21, -17], [-28, -14, -29, -9, -30, -4]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(e, f, g, h); c.stroke(); }
  }
  function drawBody(c, s, E, st) {
    const fw = s.fw, sg = s.dir >= 0 ? 1 : -1, hip = s.hip, pel = pelvisParts(s), neckP = [[[s.neck[0], s.neck[1] + 4], 8, [s.head[0], s.head[1] + 12], 8]];
    // --- outline pass (single thin dark-brown line around the whole silhouette; wobble is static) ---
    fillParts(c, pel, COL.ol, OW); c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = COL.ol; torsoPath(c, s); c.lineWidth = 2 * OW; c.stroke(); c.fill(); fillParts(c, neckP, COL.ol, OW);
    c.save(); c.translate(s.head[0], s.head[1]); c.rotate(s.ht); c.fillStyle = c.strokeStyle = COL.ol; headPath(c, s); c.lineWidth = 2 * OW; c.stroke(); c.fill();
    c.beginPath(); c.ellipse(-sg * 30, 5, 5 + OW, 7 + OW, 0, 0, TAU); c.fill(); hairPath(c, s); c.lineWidth = 2 * OW; c.stroke(); c.restore();
    // --- pelvis, shirt ---
    fillParts(c, pel, F('pants'), 0);
    c.save(); torsoPath(c, s); c.fillStyle = F('shirt'); c.fill(); c.clip();
    c.fillStyle = COL.shade; c.beginPath(); c.rect(-400, -600, 800, 800); const sh = torsoPts(s); smoothPoly2(c, sh, -2.6, -1.6); c.fill('evenodd');        // light from upper-left => right/bottom sliver in shade
    blob(c, s.shN[0] + fw * 5, s.shN[1] + 20, 2.6, 9, 0, COL.shade);                                                                                      // under-arm
    c.restore();
    // --- neck, chin shade ---
    fillParts(c, neckP, F('skin'), 0); c.save(); unionPath(c, neckP); c.clip(); blob(c, s.head[0] + s.dir * 3, s.head[1] + 31, 11, 4.2, 0, COL.shadeSk); c.restore();
    // --- collar (real wings), single button row, chest pocket ---
    c.save(); c.translate(s.neck[0] + s.dir * 2, s.neck[1] + 4); c.rotate(s.la); c.lineJoin = 'round';
    c.fillStyle = F('skin'); c.beginPath(); c.moveTo(-5, -2); c.lineTo(5, -2); c.lineTo(sg * .4, 8); c.closePath(); c.fill();
    const wing = (k, lead) => { const W = lead ? 13.5 : 10, T = lead ? 11 : 8.5, kk = k * sg; c.beginPath(); c.moveTo(kk * 1.2, -3.6); c.quadraticCurveTo(kk * W * .55, -5, kk * W, 1); c.lineTo(kk * (W - 2), T); c.lineTo(kk * 1.2, 6.6); c.closePath();
      c.fillStyle = lead ? COL.cuff : '#b9cfe0'; c.fill(); c.strokeStyle = COL.ol; c.lineWidth = 1; c.stroke(); };
    wing(-1, false); wing(1, true);
    c.strokeStyle = COL.shirtLn; c.lineWidth = .9; c.beginPath(); c.moveTo(.8, 6.6); c.lineTo(.8, 90); c.stroke();
    for (let i = 0; i < 4; i++) { c.fillStyle = COL.cuff; c.strokeStyle = COL.shirtLn; c.lineWidth = .8; c.beginPath(); c.arc(.8, 17 + i * 18, 1.6, 0, TAU); c.fill(); c.stroke(); }
    const px = -sg * 9, py = 25; c.strokeStyle = COL.shirtLn; c.lineWidth = .9; c.beginPath(); c.moveTo(px - 5, py); c.lineTo(px + 5, py); c.lineTo(px + 5, py + 9); c.quadraticCurveTo(px, py + 12.5, px - 5, py + 9); c.closePath(); c.stroke();
    c.restore();
    // --- head ---
    c.save(); c.translate(s.head[0], s.head[1]); c.rotate(s.ht);
    c.fillStyle = F('skin'); c.beginPath(); c.ellipse(-sg * 30, 5, 5, 7, 0, 0, TAU); c.fill(); c.strokeStyle = COL.skinDk; c.lineWidth = .8; c.beginPath(); c.arc(-sg * 30 + sg * .8, 4.4, 2.2, sg > 0 ? 2 : -.6, sg > 0 ? 4.4 : 2.3); c.stroke();
    headPath(c, s); c.fillStyle = F('skin'); c.fill();
    c.fillStyle = F('hair'); hairPath(c, s); c.fill(); hairStrands(c, s);
    face(c, s, E, st); c.restore();
  }
  function smoothPoly2(c, P, dx, dy) { const Q = P.map(q => [q[0] + dx, q[1] + dy]); const n = Q.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; const m0 = mid(Q[n - 1], Q[0]); c.moveTo(m0[0], m0[1]); for (let i = 0; i < n; i++) { const m = mid(Q[i], Q[(i + 1) % n]); c.quadraticCurveTo(Q[i][0], Q[i][1], m[0], m[1]); } c.closePath(); }

  /* ---------- expressions (same 10 names as v2) ---------- */
  // bl/br [yOffset, innerDrop(+angry/-worried), arch]; lid [topCover,bottomCover]; look [x,y] (-1..1); m {w,c,o,shift}
  const EXPR = {
    neutral:    { bl: [-12, 0, .2], br: [-12, 0, .2], lid: [0, 0], look: [0, 0], pupil: 1, m: { w: 6, c: 0 } },
    happy:      { bl: [-14, -.5, .8], br: [-14, -.5, .8], lid: [0, .12], look: [0, 0], pupil: 1, m: { w: 9, c: .9 }, blush: 1 },
    doubt:      { bl: [-10, 3, .1], br: [-16, -1, .9], lid: [.1, 0], look: [.6, -.3], pupil: 1, m: { w: 4.6, c: -.1, shift: 1.5 } },
    shock:      { bl: [-16, -2, 1], br: [-16, -2, 1], lid: [0, 0], look: [0, 0], pupil: .55, m: { w: 3.6, o: 4.6 } },
    painHold:   { bl: [-11, -3.2, .2], br: [-11, -3.2, .2], lid: [.42, .1], look: [0, .5], pupil: 1, m: { w: 6.5, c: -.28 }, sweat: 1 },
    sadStill:   { bl: [-12, -3, .3], br: [-12, -3, .3], lid: [.34, 0], look: [-.1, .85], pupil: 1, m: { w: 6, c: -.3 }, pitch: 2 },
    exhausted:  { bl: [-8, -1, -.1], br: [-8, -1, -.1], lid: [.58, .06], look: [0, .8], pupil: 1, m: { w: 5.2, c: -.1 }, pitch: 3, bags: 1 },
    tiredPolite:{ bl: [-13, -2.2, .5], br: [-13, -2.2, .5], lid: [.3, .04], look: [.1, .3], pupil: 1, m: { w: 5.6, c: -.07 }, bags: .6 },
    hesitate:   { bl: [-15, -3, .5], br: [-12, -.5, .3], lid: [.06, 0], look: [-.9, .15], pupil: 1, m: { w: 4.2, c: -.14, shift: -2 } },
    resolute:   { bl: [-10, 2.2, -.1], br: [-10, 2.2, -.1], lid: [.1, .03], look: [.15, -.1], pupil: .95, m: { w: 7, c: -.02 } }
  };
  const EXPR_NAMES = ['happy', 'doubt', 'shock', 'painHold', 'sadStill', 'exhausted', 'tiredPolite', 'hesitate', 'resolute'];
  function exprMix(a, b, k) {
    const arr = (x, y) => x.map((v, i) => lerp(v, y[i], k)), o = {}; o.bl = arr(a.bl, b.bl); o.br = arr(a.br, b.br); o.lid = arr(a.lid, b.lid); o.look = arr(a.look, b.look); o.pupil = lerp(a.pupil || 1, b.pupil || 1, k);
    o.pitch = lerp(a.pitch || 0, b.pitch || 0, k); o.bags = lerp(a.bags || 0, b.bags || 0, k); o.blush = lerp(a.blush || 0, b.blush || 0, k); o.sweat = k > .5 ? b.sweat : a.sweat;
    const ma = a.m, mb = b.m; o.m = { w: lerp(ma.w, mb.w, k), c: lerp(ma.c || 0, mb.c || 0, k), o: lerp(ma.o || 0, mb.o || 0, k), shift: lerp(ma.shift || 0, mb.shift || 0, k) }; return o;
  }
  const getE = st => { const e = st.E; if (!e) return EXPR.neutral; return typeof e === 'string' ? (EXPR[e] || EXPR.neutral) : e; };
  /* automatic blink schedule: returns 0..1 eyelid closure at time t (one ~0.16 s blink every ~3.3 s, per-seed offset) */
  function blinkAt(t, seed) { const P = 3.3, u = ((t + (seed || 0) * 1.37) % P); const d = u - (P - .16); if (d < 0) return 0; const k = d / .16; return k < .5 ? k * 2 : (1 - k) * 2; }

  /* ---------- face: big white circles + big black pupils, simple brows, small mouth ---------- */
  function lidCover(c, x, y, Rx, Ry, f, top) {      // fill the top (or bottom) fraction f of the ellipse with skin; line along the chord
    if (f <= .01) return; const y0 = top ? -Ry + 2 * Ry * f : Ry - 2 * Ry * f, dy = clamp(y0 / Ry, -1, 1), a = Math.asin(dy);
    c.beginPath(); if (top) c.ellipse(x, y, Rx, Ry, 0, Math.PI - a, TAU + a); else c.ellipse(x, y, Rx, Ry, 0, a, Math.PI - a);
    c.closePath(); c.fillStyle = F('skin'); c.fill();
    const hw = Rx * Math.sqrt(Math.max(0, 1 - dy * dy)); c.strokeStyle = COL.ol; c.lineWidth = 1.15; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - hw, y + y0 + (top ? .2 : -.2)); c.quadraticCurveTo(x, y + y0 + (top ? (f > .5 ? 1.2 : -.6) : .6), x + hw, y + y0 + (top ? .2 : -.2)); c.stroke();
  }
  function eye(c, x, y, ws, E, lx, ly, bl) {
    const Rx = 7.6 * ws, Ry = 7.8; c.fillStyle = COL.eyeW; c.beginPath(); c.ellipse(x, y, Rx, Ry, 0, 0, TAU); c.fill(); c.strokeStyle = COL.ol; c.lineWidth = 1.05; c.stroke();
    const pr = 4.1 * E.pupil, px = x + lx * (Rx - pr * ws - .6) * .95, py = y + ly * (Ry - pr - .6) * .95; c.fillStyle = COL.pupil; c.beginPath(); c.ellipse(px, py, pr * ws, pr, 0, 0, TAU); c.fill();
    const top = Math.max(E.lid[0], bl || 0); if (top > .02) lidCover(c, x, y, Rx, Ry, Math.min(top, 1), true); if (E.lid[1] > .02) lidCover(c, x, y, Rx, Ry, E.lid[1], false);
    if (E.bags) { c.strokeStyle = COL.skinDk; c.lineWidth = .8; c.globalAlpha = .55 * Math.min(1, E.bags); c.beginPath(); c.moveTo(x - Rx * .8, y + Ry + 2.4); c.quadraticCurveTo(x, y + Ry + 4.4, x + Rx * .8, y + Ry + 2.4); c.stroke(); c.globalAlpha = 1; }
  }
  function brow(c, x, y, inner, arch, os, w) { const xi = x - os * w * .5, xo = x + os * w * .5; c.strokeStyle = COL.brow; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); c.moveTo(xi, y + inner); c.quadraticCurveTo(x, (y + inner + y + 1) / 2 - arch * 2.6 - .8, xo, y + 1); c.stroke(); }
  function face(c, s, E, st) {
    const dir = s.dir, sg = dir >= 0 ? 1 : -1, fx = dir * 8, ey = 2 + (E.pitch || 0) * .6, xb = fx - sg * 11.5, xf = fx + sg * 11.5 * (1 - .14 * Math.abs(dir)), wf = 1 - .18 * Math.abs(dir);
    const lx = st.lookX !== undefined ? st.lookX : E.look[0], ly = st.lookY !== undefined ? st.lookY : E.look[1], bl = st.blink !== undefined ? st.blink : 0;
    c.save(); c.translate(0, E.pitch || 0);
    if (E.blush) { c.fillStyle = COL.blush; c.beginPath(); c.ellipse(xb - sg * 3, 13, 5, 3.3, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(xf + sg * 3, 13, 5 * wf, 3.3, 0, 0, TAU); c.fill(); }
    eye(c, xb, ey, 1, E, lx, ly, bl); eye(c, xf, ey, wf, E, lx, ly, bl);
    brow(c, xb, ey - 4 + E.bl[0], E.bl[1], E.bl[2], -sg, 13); brow(c, xf, ey - 4 + E.br[0], E.br[1], E.br[2], sg, 13 * wf);
    c.strokeStyle = COL.skinDk; c.lineWidth = .9; c.lineCap = 'round'; c.globalAlpha = .8; const nx = fx + sg * 2.2; c.beginPath(); c.moveTo(nx + .6, ey + 9); c.quadraticCurveTo(nx + 2.6, ey + 12.2, nx - .4, ey + 12.6); c.stroke(); c.globalAlpha = 1;
    const m = E.m, my = 22, mx = fx + sg * 1.5 + (m.shift || 0) * sg;
    if (m.o > 2.2) { c.fillStyle = COL.mouth; c.strokeStyle = COL.ol; c.lineWidth = 1; c.beginPath(); c.ellipse(mx, my + 1, m.w, m.o, 0, 0, TAU); c.fill(); c.stroke(); }
    else { c.strokeStyle = COL.mouth; c.lineWidth = 1.35; c.lineCap = 'round'; c.beginPath(); const e = m.c < 0 ? -m.c * 1.2 : 0; c.moveTo(mx - m.w, my + e * .4); c.quadraticCurveTo(mx, my + m.c * 8, mx + m.w, my + e * .4); c.stroke(); }
    if (E.sweat) { const sx = fx - sg * 25, sy = -8; c.fillStyle = COL.sweat; c.strokeStyle = COL.ol; c.lineWidth = .9; c.beginPath(); c.moveTo(sx, sy - 5); c.quadraticCurveTo(sx + 4, sy + 1, sx, sy + 4.4); c.quadraticCurveTo(sx - 4, sy + 1, sx, sy - 5); c.fill(); c.stroke(); }
    c.restore();
  }
  /* ---------- public draw ---------- */
  function draw(c, x, y, sc, st) {
    st = st || {}; sc = sc || 1; bakePatterns(); setTex(sc);
    const s = rig(st), E = getE(st), pr = st.props || {}; if (st.autoBlink && st.blink === undefined) st = Object.assign({}, st, { blink: blinkAt(st.t || 0, st.seed) });
    c.save(); c.translate(x, y); c.scale(sc, sc); c.lineCap = 'round'; c.lineJoin = 'round';
    const run = l => { if (l) for (const f of (Array.isArray(l) ? l : [l])) f(c, s); };
    drawLeg(c, s, 'F'); run(pr.F); drawArm(c, s, 'F', st.handF, false); drawBody(c, s, E, st); run(pr.mid); drawLeg(c, s, 'N'); run(pr.N); drawArm(c, s, 'N', st.handN, true); run(pr.top);
    c.restore(); s.world = p => [x + p[0] * sc, y + p[1] * sc]; return s;
  }
  function setTexture(on) { TEXON = !!on; }
  /* ---------- poses (same names as v2; upright stand, relaxed arms, upright walk) ---------- */
  const POSE = {
    stand:       t => ({ t, dir: .3, hNr: [-8, 100], hFr: [8, 100], fN: [-6, -10], fF: [6, -10] }),
    walkPass:    t => ({ t, walk: 1, ph: .25, lean: .02, dir: .35 }),
    walkMid:     t => ({ t, walk: 1, ph: .13, lean: .02, dir: .35 }),
    walkContact: t => ({ t, walk: 1, ph: 0, lean: .02, dir: .35 }),
    walkBox:     t => ({ t, walk: 1, ph: .25, lean: -.02, dir: .3, hN: [18, -203], hF: [58, -203], stride: 24 }),
    sitChair:    t => ({ t, sit: 1, hipH: 84, lean: .02, fN: [60, -10], fF: [78, -10], hNr: [32, 96], hFr: [24, 100], dir: .3 }),
    sitFloor:    t => ({ t, sit: 1, hipH: 13, lean: -.06, fN: [58, -10], fF: [128, -10], hN: [46, -104], hF: [78, -30], dir: .3 }),
    armRaise:    t => ({ t, hNr: [64, 14], hFr: [8, 100], dir: .35, fN: [-6, -10], fF: [6, -10] }),
    coffee:      t => ({ t, hNr: [42, 62], hFr: [8, 100], dir: .35, fN: [-6, -10], fF: [6, -10] }),
    typing:      t => ({ t, sit: 1, hipH: 84, lean: .07, fN: [60, -10], fF: [78, -10], hN: [56, -160], hF: [76, -160], dir: .3 }),
    mouse:       t => ({ t, sit: 1, hipH: 84, lean: .07, fN: [60, -10], fF: [78, -10], hN: [100, -160], hF: [48, -118], dir: .3 }),
    doc:         t => ({ t, hN: [26, -204], hF: [56, -216], dir: .3, fN: [-6, -10], fF: [6, -10] }),
    phone:       t => ({ t, hNr: [50, 10], hFr: [8, 100], dir: .35, fN: [-6, -10], fF: [6, -10] }),
    wallet:      t => ({ t, hN: [30, -172], hF: [58, -172], dir: .3, fN: [-6, -10], fF: [6, -10] })
  };
  const HANDS = { stand: ['relax', 'relax'], walkPass: ['relax', 'relax'], walkMid: ['relax', 'relax'], walkContact: ['relax', 'relax'], walkBox: ['flat', 'flat'], sitChair: ['relax', 'relax'], sitFloor: ['relax', 'relax'], armRaise: ['open', 'relax'], coffee: ['grip', 'relax'], typing: ['type', 'type'], mouse: ['mouse', 'type'], doc: ['pinch', 'pinch'], phone: ['grip', 'relax'], wallet: ['flat', 'flat'] };
  root.NATEE3 = { draw, rig, ik2, COL, SUB_COLOR, LEN, JOINTS, EXPR, EXPR_NAMES, exprMix, blinkAt, POSE, HANDS, handGeom, armGeom, legGeom, footCycle, setTexture, VERSION: 3 };
})(typeof window !== 'undefined' ? window : globalThis);
