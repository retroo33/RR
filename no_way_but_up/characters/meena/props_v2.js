/* MEENA v2 test props (review sheets only, not scene art): plain café table + Natee's wallet (plain brown bifold, no logo).
   wallet(flat, side, pos): follows the wrist of `side`; with `pos` = [x, y] (rig units, x x facing) it lies fixed on the table instead. */
(function (root) {
  'use strict';
  const OL = '#1c2232', rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const P = {
    TABLE_TOP: -170,
    table(x0, rx) { return (c, s) => { const top = P.TABLE_TOP, R = rx || 46; c.save(); c.lineJoin = 'round';
      c.fillStyle = OL; rr(c, x0 - 5.5, top + 4, 11, -top - 8, 3); c.fill(); c.fillStyle = '#6b4a35'; rr(c, x0 - 3.6, top + 4, 7.2, -top - 8, 2); c.fill();
      c.fillStyle = OL; c.beginPath(); c.ellipse(x0, -2, 26, 5.4, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#5a3d2c'; c.beginPath(); c.ellipse(x0, -2.4, 24, 4, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = OL; c.beginPath(); c.ellipse(x0, top + 3, R + 2.4, 11.4, 0, 0, Math.PI * 2); c.fill(); c.fillRect(x0 - R - 2.4, top - 1, 2 * R + 4.8, 6);
      c.fillStyle = '#8a6346'; c.beginPath(); c.ellipse(x0, top + 3, R, 9, 0, 0, Math.PI); c.fill(); c.fillRect(x0 - R, top - 1, 2 * R, 4);
      c.fillStyle = '#b48a63'; c.beginPath(); c.ellipse(x0, top - 1, R, 9, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,240,215,.25)'; c.beginPath(); c.ellipse(x0 - 12, top - 3, R * .5, 3.4, 0, 0, Math.PI * 2); c.fill(); c.restore(); }; },
    wallet(flat, side, pos) { return (c, s) => { const w = s['wr' + (side || 'N')], e = s['el' + (side || 'N')], d = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1, u = [(w[0] - e[0]) / d, (w[1] - e[1]) / d];
      c.save(); if (pos) { c.translate(s.fw * pos[0], pos[1]); c.scale(s.fw, 1); } else c.translate(w[0] + u[0] * (flat ? 19 : 15), w[1] + u[1] * (flat ? 19 : 15) + (flat ? 1 : 0));
      c.lineJoin = 'round';
      if (flat) { c.fillStyle = OL; c.beginPath(); c.moveTo(-13, 3.4); c.lineTo(12, 3.4); c.lineTo(15, -2.6); c.lineTo(-9, -2.6); c.closePath(); c.lineWidth = 2.2; c.strokeStyle = OL; c.stroke(); c.fill();
        c.fillStyle = '#6a4b36'; c.fill(); c.fillStyle = '#563b2a'; c.fillRect(-13, 1.4, 25, 2); c.strokeStyle = '#9b7452'; c.lineWidth = .9; c.beginPath(); c.moveTo(-8, -.6); c.lineTo(12, -.6); c.stroke(); }
      else { c.rotate(Math.atan2(u[1], u[0]) - Math.PI / 2); c.lineWidth = 2.2; c.strokeStyle = OL; c.fillStyle = '#6a4b36'; rr(c, -6.5, -9, 13, 18, 2.2); c.fill(); c.stroke();
        c.strokeStyle = '#9b7452'; c.lineWidth = .9; c.beginPath(); c.moveTo(-4, -4.5); c.lineTo(4, -4.5); c.stroke(); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(1.8, -8, 3.6, 16); }
      c.restore(); }; }
  };
  root.MEENA_PROPS2 = P;
})(typeof window !== 'undefined' ? window : globalThis);
