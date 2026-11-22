/* Test props for PAKIN v1 (simple shapes; scene art replaces them). fn(c, s) drawn in the character's world frame. */
(function (root) {
  'use strict';
  const OL = '#1c2232';
  const hold = (side, off) => (s) => { const w = s['wr' + side], el = s['el' + side]; const d = Math.hypot(w[0] - el[0], w[1] - el[1]) || 1; const u = [(w[0] - el[0]) / d, (w[1] - el[1]) / d]; return [w[0] + u[0] * off[0] + u[1] * -off[1] * s.fw, w[1] + u[1] * off[0] + u[0] * off[1] * s.fw]; };
  const P = {
    /* clear drinking glass (tumbler) with water; upright regardless of the forearm angle; the grip hand is drawn over it */
    glass(side) { return (c, s) => { const p = hold(side, [7, -12])(s); c.save(); c.translate(p[0], p[1] - 1); c.scale(1.18, 1.18); c.lineJoin = 'round';
      const body = () => { c.beginPath(); c.moveTo(-10.5, -17); c.lineTo(10.5, -17); c.lineTo(8.6, 14); c.quadraticCurveTo(0, 16.4, -8.6, 14); c.closePath(); };
      body(); c.fillStyle = 'rgba(214,232,240,.42)'; c.fill();
      c.save(); body(); c.clip(); c.fillStyle = 'rgba(150,195,214,.55)'; c.fillRect(-12, -3, 24, 20); c.fillStyle = 'rgba(235,246,250,.7)'; c.fillRect(-12, -3.6, 24, 1.4);
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(-7.4, -14); c.lineTo(-5.2, -14); c.lineTo(-4.6, 10); c.lineTo(-6.4, 10); c.closePath(); c.fill(); c.restore();
      c.strokeStyle = OL; c.lineWidth = 2; body(); c.stroke();
      c.strokeStyle = 'rgba(28,34,50,.55)'; c.lineWidth = 1.1; c.beginPath(); c.ellipse(0, -17, 10.5, 2.2, 0, 0, Math.PI * 2); c.stroke(); c.restore(); }; },
    chair() { return (c, s) => { c.save(); c.lineWidth = 2.6; c.strokeStyle = OL; const f = s.fw; const X = x => x * f;
      c.fillStyle = '#4a5365'; for (const lx of [-26, 30]) { c.beginPath(); c.moveTo(X(lx), -66); c.lineTo(X(lx + (lx < 0 ? -3 : 3)), 0); c.lineWidth = 5; c.stroke(); } c.lineWidth = 2.6;
      c.fillStyle = '#6a768b'; c.beginPath(); c.roundRect(Math.min(X(-34), X(38)), -74, 72, 9, 3); c.fill(); c.stroke();
      c.beginPath(); c.roundRect(X(-34) - (f > 0 ? 0 : 9), -142, 9, 70, 3); c.fill(); c.stroke(); c.restore(); }; }
  };
  root.PAKIN_PROPS1 = P;
})(window);
