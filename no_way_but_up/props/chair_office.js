/* PROP: office chair (NO WAY BUT UP, shared across episodes).  Global: NWBU_PROPS.chairOffice(opts)
   opts: fw (+1 faces right, -1 left) | seatH (seat top above floor, default 74) | color (seat/back fabric) | variant 'padded'|'mesh' | size (scales the whole chair) | tilt (backrest lean, rad)
   Returns { anchors, draw(c,x,y,sc,layer), world(name,x,y,sc), hipH }.  Coordinates: prop units = character units, origin = floor point under the gas lift, y up = negative.
   layers: 'back' = draw BEFORE the character (base, seat, backrest, far armrest)   'front' = draw AFTER (nothing yet; reserved for a near armrest/swivel cover).
   Anchors (already multiplied by fw/size): seat [x,y] seat-top centre | hip [x,y] where the pelvis centre should be | backTop | floor | gas.
   Place a seated character with:  charX = chairX + anchors.hip[0]*sc ; charY = chairY ; hipH = chair.hipH (pass as st.hipH). */
(function (root) {
  'use strict';
  const OL = '#1c2232', P = root.NWBU_PROPS = root.NWBU_PROPS || {};
  function chairOffice(o) {
    o = o || {}; const fw = o.fw || 1, z = o.size || 1, seatH = (o.seatH || 74) * z, col = o.color || '#566176', variant = o.variant || 'padded', tilt = o.tilt === undefined ? .1 : o.tilt;
    const shade = '#3f4859', hi = '#7a869b', metal = '#7e8795', metalDk = '#59616f';
    const anchors = { floor: [0, 0], gas: [0, -seatH * .6], seat: [fw * 4 * z, -seatH], hip: [fw * -1 * z, -(seatH + 6)], backTop: [fw * (-34 - 70 * Math.sin(tilt)) * z, -(seatH + 70 * Math.cos(tilt) + 10) * 1] };
    function draw(c, x, y, sc, layer) {
      if (layer !== 'back') return;
      c.save(); c.translate(x, y); c.scale(sc * fw * z, sc * z); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = OL; c.lineWidth = 2.6;
      const sH = seatH / z;
      // five-star base: two far legs, gas lift, two near legs, hub
      const leg = (ex, dark) => { c.strokeStyle = OL; c.lineWidth = 8.4; c.beginPath(); c.moveTo(0, -16); c.lineTo(ex, -9); c.stroke(); c.strokeStyle = dark ? metalDk : metal; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -16); c.lineTo(ex, -9); c.stroke(); };
      const caster = (ex, dark) => { c.fillStyle = OL; c.beginPath(); c.arc(ex, -5.4, 6.4, 0, 7); c.fill(); c.fillStyle = dark ? '#262c38' : '#39414f'; c.beginPath(); c.arc(ex, -5.4, 3.8, 0, 7); c.fill(); };
      leg(-38, 1); leg(40, 1); caster(-38, 1); caster(40, 1);
      c.strokeStyle = OL; c.lineWidth = 12; c.beginPath(); c.moveTo(0, -12); c.lineTo(0, -(sH - 10)); c.stroke(); c.strokeStyle = metal; c.lineWidth = 7.2; c.beginPath(); c.moveTo(0, -12); c.lineTo(0, -(sH - 10)); c.stroke();
      c.strokeStyle = metalDk; c.lineWidth = 1.2; c.beginPath(); c.moveTo(2.4, -14); c.lineTo(2.4, -(sH - 12)); c.stroke();
      leg(-12, 0); leg(26, 0); caster(-12, 0); caster(26, 0);
      c.fillStyle = metalDk; c.strokeStyle = OL; c.lineWidth = 2.2; c.beginPath(); c.roundRect(-9, -24, 18, 12, 4); c.fill(); c.stroke();
      // far armrest (support post + pad)
      c.strokeStyle = OL; c.lineWidth = 7.4; c.beginPath(); c.moveTo(-16, -(sH - 2)); c.lineTo(-16, -(sH + 24)); c.stroke(); c.strokeStyle = metal; c.lineWidth = 3.8; c.beginPath(); c.moveTo(-16, -(sH - 2)); c.lineTo(-16, -(sH + 24)); c.stroke();
      c.fillStyle = '#3a4252'; c.strokeStyle = OL; c.lineWidth = 2.4; c.beginPath(); c.roundRect(-32, -(sH + 31), 50, 9, 4.5); c.fill(); c.stroke();
      // backrest: post + curved slab (leans back by tilt)
      c.save(); c.translate(-30, -(sH - 3)); c.rotate(-tilt);
      c.strokeStyle = OL; c.lineWidth = 8.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -36); c.stroke(); c.strokeStyle = metal; c.lineWidth = 4.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -36); c.stroke();
      c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 2.8; c.beginPath(); c.roundRect(-9, -88, 17, 64, 8); c.fill(); c.stroke();
      c.save(); c.beginPath(); c.roundRect(-9, -88, 17, 64, 8); c.clip(); c.fillStyle = shade; c.fillRect(2, -90, 8, 70); c.fillStyle = hi; c.globalAlpha = .55; c.fillRect(-9, -88, 3, 64); c.globalAlpha = 1;
      if (variant === 'mesh') { c.strokeStyle = 'rgba(20,24,34,.45)'; c.lineWidth = 1; for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(-9, -86 + k * 7.4); c.lineTo(8, -86 + k * 7.4); c.stroke(); } } else { c.strokeStyle = 'rgba(20,24,34,.4)'; c.lineWidth = 1; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(-5, -82); c.lineTo(-5, -30); c.stroke(); c.setLineDash([]); }
      c.restore(); c.restore();
      // seat: thick cushion, light on the upper-left
      c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 2.8; c.beginPath(); c.roundRect(-34, -(sH + 1), 78, 14, 6); c.fill(); c.stroke();
      c.save(); c.beginPath(); c.roundRect(-34, -(sH + 1), 78, 14, 6); c.clip(); c.fillStyle = shade; c.fillRect(-34, -(sH - 8), 80, 10); c.fillStyle = hi; c.globalAlpha = .5; c.fillRect(-32, -(sH + 1), 74, 3); c.globalAlpha = 1; c.restore();
      c.restore();
    }
    const world = (n, x, y, sc) => [x + anchors[n][0] * sc, y + anchors[n][1] * sc];
    return { name: 'chairOffice', anchors, draw, world, hipH: seatH + 6, seatH, fw, size: z };
  }
  P.chairOffice = chairOffice;
})(typeof window !== 'undefined' ? window : globalThis);
