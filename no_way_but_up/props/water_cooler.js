/* PROP: office water cooler (NO WAY BUT UP).  Global: NWBU_PROPS.waterCooler(opts)
   opts: fw (+1: cup holder on the right) | size | body ('#e6ecf1') | water ('#9fcdea') | level (0..1 water in the jug) | cups (0..6 paper cups in the holder) | spill (0..1 water puddle under the taps)
   Returns { anchors, draw(c,x,y,sc,layer), world(name,x,y,sc), along(a,b,k) }.  Origin = floor, centre of the body.  Body 170 units tall (about a standing character's hip height 163), jug to ~265.
   Anchors (fw applied): topEdgeN (near top corner of the body, hand grip) | topEdgeF | panel (front panel centre) | tapCold | tapHot | sideMid (body edge, hand slides along it)
     | lowEdge (lower body edge) | cupHolder | floor.   along('topEdgeN','lowEdge',k) = point k of the way (sliding hand).
   layers: 'back' (everything) - the cooler is one solid piece; draw before the character unless the character stands in front (then draw it before too: hands are drawn over it). */
(function (root) {
  'use strict';
  const OL = '#1c2232', P = root.NWBU_PROPS = root.NWBU_PROPS || {};
  function waterCooler(o) {
    o = o || {}; const fw = o.fw || 1, z = o.size || 1, W = 64, H = 170, body = o.body || '#e6ecf1', bodyS = '#c3ccd6', water = o.water || '#9fcdea', level = o.level === undefined ? .75 : o.level;
    const A = (x, y) => [fw * x * z, y * z];
    const anchors = { floor: [0, 0], topEdgeN: A(-W / 2 + 2, -H), topEdgeF: A(W / 2 - 2, -H), panel: A(0, -116), tapCold: A(-10, -114), tapHot: A(10, -114), sideMid: A(-W / 2, -112), lowEdge: A(-W / 2, -62), cupHolder: A(W / 2 + 14, -128), trayFront: A(0, -88) };
    function draw(c, x, y, sc, layer) {
      if (layer !== 'back') return;
      c.save(); c.translate(x, y); c.scale(sc * fw * z, sc * z); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = OL; c.lineWidth = 2.8;
      const rr = (a, b, w, h, r) => { c.beginPath(); c.roundRect(a, b, w, h, r); };
      // floor shadow
      c.fillStyle = 'rgba(0,0,0,.16)'; c.beginPath(); c.ellipse(4, 1, W * .72, 6, 0, 0, 7); c.fill();
      // jug (upside-down bottle) with neck into the body
      c.fillStyle = 'rgba(176,214,240,.62)'; rr(-24, -H - 96, 48, 98, 20); c.fill(); c.stroke();
      c.save(); rr(-24, -H - 96, 48, 98, 20); c.clip(); const top = -H - 96 + 98 * (1 - level); c.fillStyle = water; c.globalAlpha = .75; c.fillRect(-26, top, 52, 100); c.globalAlpha = 1; c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-18, -H - 86, 5, 70); c.fillStyle = 'rgba(40,90,130,.22)'; c.fillRect(10, -H - 96, 16, 104); c.restore();
      c.fillStyle = '#7c8794'; rr(-16, -H - 3, 32, 8, 3); c.fill(); c.stroke();
      // body
      c.fillStyle = body; rr(-W / 2, -H, W, H, 7); c.fill(); c.stroke();
      c.save(); rr(-W / 2, -H, W, H, 7); c.clip(); c.fillStyle = bodyS; c.fillRect(W / 2 - 14, -H, 16, H); c.fillStyle = '#fff'; c.globalAlpha = .55; c.fillRect(-W / 2, -H, 4, H); c.globalAlpha = 1;
      c.fillStyle = '#9aa5b1'; c.fillRect(-W / 2, -14, W, 14); c.restore();   // plinth
      c.strokeStyle = 'rgba(28,34,50,.55)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-W / 2 + 4, -62); c.lineTo(W / 2 - 4, -62); c.stroke(); c.lineWidth = 2.8; c.strokeStyle = OL;   // cabinet seam
      // front recess + taps
      c.fillStyle = '#7f8b98'; rr(-22, -150, 44, 62, 5); c.fill(); c.lineWidth = 2; c.stroke(); c.lineWidth = 2.8;
      c.fillStyle = '#3d86c6'; rr(-17, -144, 14, 9, 3); c.fill(); c.lineWidth = 1.6; c.stroke(); c.fillStyle = '#cc5440'; rr(3, -144, 14, 9, 3); c.fill(); c.stroke(); c.lineWidth = 2.8;
      for (const [tx, tc] of [[-10, '#3d86c6'], [10, '#cc5440']]) { c.fillStyle = '#9aa5b1'; rr(tx - 4.2, -126, 8.4, 16, 2.6); c.fill(); c.lineWidth = 1.8; c.stroke(); c.fillStyle = tc; rr(tx - 2.2, -129, 4.4, 4, 1.4); c.fill(); }
      c.lineWidth = 2.8;
      // drip tray
      c.fillStyle = '#566272'; rr(-27, -94, 54, 7, 2.5); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(-22 + k * 8.8, -91.6); c.lineTo(-22 + k * 8.8, -89); c.stroke(); } c.strokeStyle = OL; c.lineWidth = 2.8;
      if (o.spill) { c.fillStyle = 'rgba(150,200,232,' + (.55 * o.spill) + ')'; c.beginPath(); c.ellipse(0, 1, 34 * o.spill + 8, 4, 0, 0, 7); c.fill(); }
      // cup holder on the +x side
      const cups = o.cups === undefined ? 3 : o.cups; c.fillStyle = '#c9d1da'; rr(W / 2 - 1, -152, 26, 56, 5); c.fill(); c.stroke();
      for (let k = 0; k < cups; k++) { c.fillStyle = '#f6f2e8'; c.beginPath(); c.moveTo(W / 2 + 4, -146 + k * 9); c.lineTo(W / 2 + 22, -146 + k * 9); c.lineTo(W / 2 + 20, -138 + k * 9); c.lineTo(W / 2 + 6, -138 + k * 9); c.closePath(); c.fill(); c.lineWidth = 1.6; c.stroke(); }
      c.restore();
    }
    const world = (n, x, y, sc) => [x + anchors[n][0] * sc, y + anchors[n][1] * sc];
    const along = (a, b, k, x, y, sc) => { const p = anchors[a], q = anchors[b]; return [x + (p[0] + (q[0] - p[0]) * k) * sc, y + (p[1] + (q[1] - p[1]) * k) * sc]; };
    return { name: 'waterCooler', anchors, draw, world, along, fw, size: z, width: W * z, height: H * z };
  }
  P.waterCooler = waterCooler;
})(typeof window !== 'undefined' ? window : globalThis);
