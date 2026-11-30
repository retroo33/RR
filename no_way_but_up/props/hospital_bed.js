/* PROP: hospital bed + IV stand (NO WAY BUT UP).  Global: NWBU_PROPS.hospitalBed(opts)
   opts: fw (+1 = head of the bed on the LEFT, foot on the right) | size | headAngle (rad the back section is raised, 0 = flat) | blanket (true | false) | blanketCol | sheet | iv (true: stand + bag at the head end) | ivLevel (0..1) | mattressH (default 118)
   Returns { anchors, draw(c,x,y,sc,layer,dyn), world(name,x,y,sc), headAngleForRecline(rc) }.  Origin = floor point under the HINGE of the back section (= where a lying character's hip is).
   Character on the bed:  charX = bedX ; charY = bedY - mattressH*sc ;  use NATEE7P.pose('lieBed',{side:-1 (head left) , recline:rc}); keep bed.headAngle = (PI/2 - |st.rot|) so the back section follows the torso.
   anchors: mattressTop [0,-mattressH] | pillow | headEnd | footEnd | ivBag (bag bottom, tube start) | ivStand | tray (side table top) | rail | floor.
   layers: 'back' = frame, mattress, pillow, IV stand+bag (draw BEFORE the character)   'front' = blanket over the legs (AFTER the character)   'iv' = IV tube from the bag to dyn.ivTo [wx,wy] + tape patch on the forearm (AFTER the character).  */
(function (root) {
  'use strict';
  const OL = '#1c2232', P = root.NWBU_PROPS = root.NWBU_PROPS || {};
  function hospitalBed(o) {
    o = o || {}; const fw = o.fw || 1, z = o.size || 1, mh = (o.mattressH || 118), ha = o.headAngle || 0, blanket = o.blanket !== false, bc = o.blanketCol || '#a9cbe0', sheet = o.sheet || '#eef3f6', iv = o.iv !== false;
    const A = (x, y) => [fw * x * z, y * z];
    const anchors = { floor: [0, 0], mattressTop: A(0, -mh), pillow: A(-150, -mh - 8), headEnd: A(-208, -mh), footEnd: A(208, -mh), ivStand: A(-228, 0), ivBag: A(-228, -330), tray: A(120, -mh - 14), rail: A(-60, -mh - 40) };
    function ivLine(c, x, y, sc, to) {   // layer 'iv': tube from the bag outlet to the forearm (screen point `to`) + tape patch; draw AFTER the character
      const p0 = [x + (-228 * fw * z) * sc, y - 296 * z * sc], sg = to[0] > p0[0] ? 1 : -1;
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; const path = () => { c.beginPath(); c.moveTo(p0[0], p0[1]); c.bezierCurveTo(p0[0], p0[1] + 130 * sc, to[0] - sg * 40 * sc, to[1] - 40 * sc, to[0], to[1]); };
      c.strokeStyle = OL; c.lineWidth = 3.8 * sc; path(); c.stroke(); c.strokeStyle = 'rgba(232,244,250,.9)'; c.lineWidth = 1.8 * sc; path(); c.stroke();
      c.fillStyle = '#f4f1e8'; c.strokeStyle = OL; c.lineWidth = 1.6 * sc; c.beginPath(); c.roundRect(to[0] - 9 * sc, to[1] - 4.5 * sc, 18 * sc, 9 * sc, 2 * sc); c.fill(); c.stroke(); c.restore();
    }
    function draw(c, x, y, sc, layer, dyn) {
      if (layer === 'iv') { if (dyn && dyn.ivTo && iv) ivLine(c, x, y, sc, dyn.ivTo); return; }
      c.save(); c.translate(x, y); c.scale(sc * fw * z, sc * z); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = OL; c.lineWidth = 2.8;
      const rr = (a, b, w, h, r) => { c.beginPath(); c.roundRect(a, b, w, h, r); };
      if (layer === 'back') {
        // floor shadow
        c.fillStyle = 'rgba(0,0,0,.16)'; c.beginPath(); c.ellipse(0, 1, 236, 8, 0, 0, 7); c.fill();
        // IV stand (behind the bed, at the head end) + bag
        if (iv) { const sx = -228; c.strokeStyle = OL; c.lineWidth = 7.4; c.beginPath(); c.moveTo(sx, -14); c.lineTo(sx, -352); c.stroke(); c.strokeStyle = '#a9b3bf'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(sx, -14); c.lineTo(sx, -352); c.stroke();
          c.strokeStyle = OL; c.lineWidth = 6.4; c.beginPath(); c.moveTo(sx - 22, -352); c.lineTo(sx + 22, -352); c.stroke(); c.strokeStyle = '#a9b3bf'; c.lineWidth = 3; c.beginPath(); c.moveTo(sx - 22, -352); c.lineTo(sx + 22, -352); c.stroke();
          c.strokeStyle = OL; c.lineWidth = 6.4; c.beginPath(); c.moveTo(sx - 30, -10); c.lineTo(sx + 30, -10); c.stroke(); c.strokeStyle = '#a9b3bf'; c.lineWidth = 3; c.beginPath(); c.moveTo(sx - 30, -10); c.lineTo(sx + 30, -10); c.stroke();
          for (const cx of [sx - 30, sx + 30]) { c.fillStyle = OL; c.beginPath(); c.arc(cx, -5, 6, 0, 7); c.fill(); c.fillStyle = '#39414f'; c.beginPath(); c.arc(cx, -5, 3.2, 0, 7); c.fill(); }
          c.strokeStyle = OL; c.lineWidth = 2.4; c.beginPath(); c.moveTo(sx, -352); c.lineTo(sx, -344); c.stroke();
          c.fillStyle = 'rgba(214,236,246,.82)'; c.lineWidth = 2.6; c.strokeStyle = OL; rr(sx - 17, -342, 34, 48, 8); c.fill(); c.stroke(); const lv = o.ivLevel === undefined ? .6 : o.ivLevel; c.save(); rr(sx - 17, -342, 34, 48, 8); c.clip(); c.fillStyle = 'rgba(150,200,230,.8)'; c.fillRect(sx - 18, -342 + 48 * (1 - lv), 36, 50); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(sx - 12, -336, 4, 34); c.restore();
          c.fillStyle = '#d8dee5'; rr(sx - 6, -296, 12, 8, 2.4); c.fill(); c.lineWidth = 1.8; c.stroke(); }
        // base frame + casters
        c.strokeStyle = OL; c.lineWidth = 9; c.beginPath(); c.moveTo(-176, -34); c.lineTo(176, -34); c.stroke(); c.strokeStyle = '#8b95a3'; c.lineWidth = 5; c.beginPath(); c.moveTo(-176, -34); c.lineTo(176, -34); c.stroke();
        for (const lx of [-176, 176]) { c.strokeStyle = OL; c.lineWidth = 8.6; c.beginPath(); c.moveTo(lx, -34); c.lineTo(lx, -14); c.stroke(); c.strokeStyle = '#8b95a3'; c.lineWidth = 4.4; c.beginPath(); c.moveTo(lx, -34); c.lineTo(lx, -14); c.stroke(); c.fillStyle = OL; c.beginPath(); c.arc(lx, -8, 9, 0, 7); c.fill(); c.fillStyle = '#39414f'; c.beginPath(); c.arc(lx, -8, 5.2, 0, 7); c.fill(); c.fillStyle = '#7f8b98'; c.beginPath(); c.arc(lx, -8, 1.6, 0, 7); c.fill(); }
        // head board + foot board
        c.fillStyle = '#bfc8d2'; rr(-216, -(mh + 48), 10, 120, 4); c.fill(); c.stroke(); rr(204, -(mh + 8), 10, 82, 4); c.fill(); c.stroke();
        // platform (foot section, fixed) + back section (raised by headAngle about the hinge at x=-24)
        c.fillStyle = '#9aa5b1'; rr(-26, -(mh - 26), 236, 14, 3); c.fill(); c.stroke();
        c.save(); c.translate(-24, -(mh - 26));
        // back section: rotates about the hinge; drawn pointing toward the head end (-x)
        c.save(); c.rotate(ha); c.fillStyle = '#9aa5b1'; rr(-180, -2, 182, 14, 3); c.fill(); c.stroke();
        c.fillStyle = sheet; rr(-186, -26, 190, 26, 9); c.fill(); c.stroke(); c.save(); rr(-186, -26, 190, 26, 9); c.clip(); c.fillStyle = 'rgba(120,140,160,.25)'; c.fillRect(-186, -8, 192, 10); c.fillStyle = '#fff'; c.globalAlpha = .6; c.fillRect(-182, -25, 180, 3); c.globalAlpha = 1; c.restore();
        // pillow on the back section
        c.fillStyle = '#f8fafb'; rr(-178, -46, 78, 22, 11); c.fill(); c.stroke(); c.save(); rr(-178, -46, 78, 22, 11); c.clip(); c.fillStyle = 'rgba(130,150,170,.28)'; c.fillRect(-178, -32, 80, 12); c.restore();
        c.restore(); c.restore();
        // seat part of the mattress (fixed, hip to foot)
        c.fillStyle = sheet; rr(-32, -(mh), 244, 26, 9); c.fill(); c.stroke(); c.save(); rr(-32, -(mh), 244, 26, 9); c.clip(); c.fillStyle = 'rgba(120,140,160,.25)'; c.fillRect(-32, -(mh - 18), 246, 10); c.fillStyle = '#fff'; c.globalAlpha = .6; c.fillRect(-28, -(mh - 1), 236, 3); c.globalAlpha = 1; c.restore();
      } else if (layer === 'front') {
        if (blanket) {   // blanket over the legs from the hips to the feet: soft bumps for knees/feet, folded cuff at the top edge
          const t = -(mh + 2); c.fillStyle = bc; c.strokeStyle = OL; c.lineWidth = 2.8; c.beginPath(); c.moveTo(10, t); c.bezierCurveTo(20, t - 30, 50, t - 38, 78, t - 40); c.bezierCurveTo(108, t - 42, 130, t - 34, 160, t - 34); c.bezierCurveTo(188, t - 34, 206, t - 30, 208, t - 4); c.lineTo(208, t + 24); c.lineTo(10, t + 24); c.closePath(); c.fill(); c.stroke();
          c.save(); c.clip(); c.fillStyle = 'rgba(40,80,110,.22)'; c.fillRect(8, t + 2, 204, 30); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(8, t - 50, 204, 5); c.restore();
          c.strokeStyle = 'rgba(28,34,50,.45)'; c.lineWidth = 1.4; for (const [a, b, cc] of [[60, t - 34, 70], [140, t - 28, 150]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(cc, b + 14, a + 14, t + 10); c.stroke(); }
          c.fillStyle = sheet; c.strokeStyle = OL; c.lineWidth = 2.4; c.beginPath(); c.moveTo(8, t + 2); c.bezierCurveTo(14, t - 26, 24, t - 32, 34, t - 34); c.lineTo(42, t - 24); c.bezierCurveTo(32, t - 20, 26, t - 8, 24, t + 4); c.closePath(); c.fill(); c.stroke();   // folded cuff
        }
      }
      c.restore();
    }
    const world = (n, x, y, sc) => [x + anchors[n][0] * sc, y + anchors[n][1] * sc];
    return { name: 'hospitalBed', anchors, draw, world, fw, size: z, mattressH: mh * z, headAngle: ha, headAngleForRecline: rc => rc * .85 + .1 - .1 };
  }
  P.hospitalBed = hospitalBed;
})(typeof window !== 'undefined' ? window : globalThis);
