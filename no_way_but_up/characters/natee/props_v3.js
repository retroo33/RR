/* Test props for NATEE (simple shapes; scene art replaces them). Each returns fn(c, s) drawn at a joint of the rig. */
(function (root) {
  'use strict';
  const OL = '#1c2232';
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const hold = (side, off) => (s) => { const w = s['wr' + side], el = s['el' + side]; const d = Math.hypot(w[0] - el[0], w[1] - el[1]) || 1; const u = [(w[0] - el[0]) / d, (w[1] - el[1]) / d]; return [w[0] + u[0] * off[0] + u[1] * -off[1] * s.fw, w[1] + u[1] * off[0] + u[0] * off[1] * s.fw]; };
  const P = {
    cup(side) { return (c, s) => { const p = hold(side, [8, -15])(s); c.save(); c.translate(p[0], p[1]); c.lineWidth = 2.4; c.strokeStyle = OL; c.fillStyle = '#f6f1e6';
      rr(c, -12, -15, 24, 28, 5); c.fill(); c.stroke(); c.fillStyle = '#7a4a2a'; rr(c, -10, -13, 20, 5, 2); c.fill();
      c.beginPath(); c.arc(-s.fw * 13, 0, 7, -1.3, 1.3, s.fw < 0); c.stroke(); c.restore(); }; },
    doc() { return (c, s) => { const a = s.wrN, b = s.wrF, cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2 - 8; c.save(); c.translate(cx, cy); c.rotate(-.05 * s.fw); c.lineWidth = 2.4; c.strokeStyle = OL; c.fillStyle = '#fbf8ef';
      rr(c, -22, -30, 44, 58, 2); c.fill(); c.stroke(); c.strokeStyle = '#9aa3b2'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-15, -20 + i * 8); c.lineTo(i % 3 === 2 ? 4 : 15, -20 + i * 8); c.stroke(); } c.restore(); }; },
    phone(side) { return (c, s) => { const p = hold(side, [13, 0])(s); c.save(); c.translate(p[0], p[1]); c.rotate(-.12 * s.fw); c.lineWidth = 2.4; c.strokeStyle = OL; c.fillStyle = '#20242e'; rr(c, -9, -19, 18, 36, 4); c.fill(); c.stroke(); c.fillStyle = '#3d5f86'; rr(c, -6.5, -15.5, 13, 29, 2); c.fill(); c.restore(); }; },
    wallet() { return (c, s) => { const a = s.wrN, b = s.wrF, cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2 - 3; c.save(); c.translate(cx, cy); c.lineWidth = 2.4; c.strokeStyle = OL; c.fillStyle = '#6a4b36';
      rr(c, -20, -12, 40, 24, 4); c.fill(); c.stroke(); c.strokeStyle = '#9b7452'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-15, -4); c.lineTo(15, -4); c.stroke(); c.fillStyle = '#e9dfc8'; c.strokeStyle = OL; c.lineWidth = 1.6; rr(c, -12, -17, 22, 9, 1.5); c.fill(); c.stroke(); c.restore(); }; },
    box() { return (c, s) => { const a = s.wrN, b = s.wrF, cx = (a[0] + b[0]) / 2, cy = Math.min(a[1], b[1]) - 24; c.save(); c.translate(cx, cy); c.lineWidth = 2.6; c.strokeStyle = OL; c.fillStyle = '#c9a272';
      rr(c, -36, -24, 72, 48, 3); c.fill(); c.stroke(); c.fillStyle = '#b48a5c'; c.fillRect(-34, -22, 68, 9); c.strokeStyle = '#e9d9b8'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -22); c.lineTo(0, -12); c.stroke(); c.restore(); }; },
    chair() { return (c, s) => { c.save(); c.lineWidth = 2.6; c.strokeStyle = OL; c.fillStyle = '#5a6578'; const f = s.fw; const X = x => x * f;
      c.fillStyle = '#4a5365'; for (const lx of [-26, 30]) { c.beginPath(); c.moveTo(X(lx), -66); c.lineTo(X(lx + (lx < 0 ? -3 : 3)), 0); c.lineWidth = 5; c.stroke(); } c.lineWidth = 2.6;
      c.fillStyle = '#6a768b'; c.beginPath(); c.roundRect(Math.min(X(-34), X(38)), -74, 72, 9, 3); c.fill(); c.stroke();
      c.beginPath(); c.roundRect(X(-34) - (f > 0 ? 0 : 9), -142, 9, 70, 3); c.fill(); c.stroke(); c.restore(); }; },
    desk() { return (c, s) => { c.save(); const f = s.fw; c.lineWidth = 2.6; c.strokeStyle = OL; c.fillStyle = '#8a7358';
      c.beginPath(); c.roundRect(f > 0 ? 28 : -178, -142, 150, 9, 2); c.fill(); c.stroke();
      c.fillStyle = '#6f5c46'; c.beginPath(); c.roundRect(f > 0 ? 112 : -126, -133, 8, 133, 2); c.fill(); c.stroke(); c.restore(); }; },
    /* laptop drawn in a 3/4 view so it reads as a laptop (open lid with screen + keyboard deck + trackpad), not a black bar */
    laptop() { return (c, s) => { c.save(); const f = s.fw; c.translate(f * 34, -142); c.scale(f, 1); c.lineJoin = 'round'; c.lineWidth = 2.4; c.strokeStyle = OL;
      // screen (face toward the viewer side, leaning back)
      c.fillStyle = '#9aa3b0'; c.beginPath(); c.moveTo(10, -6); c.lineTo(66, -6); c.lineTo(76, -68); c.lineTo(22, -68); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#1f2430'; c.beginPath(); c.moveTo(13.5, -8.5); c.lineTo(63, -8.5); c.lineTo(72.2, -65.5); c.lineTo(24.5, -65.5); c.closePath(); c.fill();
      const g = c.createLinearGradient(20, -64, 70, -10); g.addColorStop(0, '#6f9fd0'); g.addColorStop(1, '#3d5f8a'); c.fillStyle = g; c.beginPath(); c.moveTo(16.5, -11); c.lineTo(61, -11); c.lineTo(69.5, -62.5); c.lineTo(26.8, -62.5); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.78)'; for (const [x0, y0, w, h] of [[22, -54, 22, 6], [24, -44, 30, 3], [25, -38, 26, 3], [26, -32, 18, 3]]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + w, y0); c.lineTo(x0 + w + .5, y0 + h); c.lineTo(x0 + .5, y0 + h); c.closePath(); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(16.5, -11); c.lineTo(34, -11); c.lineTo(46, -62.5); c.lineTo(26.8, -62.5); c.closePath(); c.fill();
      // base: top deck (parallelogram), front edge, side edge
      c.fillStyle = '#c4cad3'; c.beginPath(); c.moveTo(0, -2); c.lineTo(64, -2); c.lineTo(82, -10); c.lineTo(18, -10); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#6d7686'; c.lineWidth = 1; for (let r = 0; r < 3; r++) { const y = -4.2 - r * 2.1; c.beginPath(); c.moveTo(7 + r * 3.2, y); c.lineTo(56 + r * 3.2 + 2, y); c.stroke(); } c.lineWidth = 2.4; c.strokeStyle = OL;
      c.fillStyle = '#aab1bd'; c.beginPath(); c.moveTo(0, -2); c.lineTo(64, -2); c.lineTo(64, 2.6); c.lineTo(0, 2.6); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#8c94a2'; c.beginPath(); c.moveTo(64, -2); c.lineTo(82, -10); c.lineTo(82, -5.4); c.lineTo(64, 2.6); c.closePath(); c.fill(); c.stroke(); c.restore(); }; },
    mouse() { return (c, s) => { c.save(); const f = s.fw; c.lineWidth = 2.2; c.strokeStyle = OL; c.fillStyle = '#394055'; c.beginPath(); c.roundRect(f * 96 - 12, -150.5, 24, 8.5, 4); c.fill(); c.stroke(); c.restore(); }; },
    floor() { return (c) => { c.save(); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(40, 2, 150, 8, 0, 0, Math.PI * 2); c.fill(); c.restore(); }; }
  };
  const wrap = f => (...a) => { const g = f(...a); return (c, s) => { c.save(); c.scale(1.05, 1.05); g(c, s); c.restore(); }; };
  for (const k of ['chair', 'desk', 'laptop', 'mouse', 'floor']) P[k] = wrap(P[k]);
  root.NATEE_PROPS3 = P;
})(window);
