/* Test props for NATEE (simple shapes; scene art replaces them). Each returns fn(c, s) drawn at a joint of the rig. */
(function (root) {
  'use strict';
  const OL = '#1c2232';
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const hold = (side, off) => (s) => { const w = s['wr' + side], el = s['el' + side]; const d = Math.hypot(w[0] - el[0], w[1] - el[1]) || 1; const u = [(w[0] - el[0]) / d, (w[1] - el[1]) / d]; return [w[0] + u[0] * off[0] + u[1] * -off[1] * s.fw, w[1] + u[1] * off[0] + u[0] * off[1] * s.fw]; };
  const P = {
    cup(side) { return (c, s) => { const p = hold(side, [10, -9])(s); c.save(); c.translate(p[0], p[1]); c.lineWidth = 2.4; c.strokeStyle = OL; c.fillStyle = '#f6f1e6';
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
      c.fillStyle = '#6f5c46'; c.beginPath(); c.roundRect(f > 0 ? 112 : -126, -133, 8, 133, 2); c.fill(); c.stroke();
      c.fillStyle = '#2d3342'; c.beginPath(); c.roundRect(f * 62 - 26, -148, 52, 6, 2); c.fill(); c.stroke();   // keyboard
      c.fillStyle = '#394055'; c.beginPath(); c.roundRect(f * 112 - 11, -151, 22, 9, 4); c.fill(); c.stroke();    // mouse
      c.fillStyle = '#20242e'; c.beginPath(); c.roundRect(f * 120 - (f > 0 ? 0 : 8), -250, 8, 100, 2); c.fill(); c.stroke(); c.restore(); }; },
    floor() { return (c) => { c.save(); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(40, 2, 150, 8, 0, 0, Math.PI * 2); c.fill(); c.restore(); }; }
  };
  root.NATEE_PROPS = P;
})(window);
