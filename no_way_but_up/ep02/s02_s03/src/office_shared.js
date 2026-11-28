/* =====================================================================
   NO WAY BUT UP EP.02 — OFFICE_SHARED (open-plan office used by S02 "ออฟฟิศใหม่" and S03 "งานที่ไม่มีใครอยากทำ").
   Card: ep02/s02_s03/S02_S03_SCENE_PLAN_CARD.md (approved 28 Nov; section 2.1 = what is built once and shared).
   One floor plan (OFFICE.PLAN) is projected three ways: a 1-point perspective corridor (POV), a flat elevation strip (eye level, side-on) and a high 3/4 map.
   Everything is drawn into offscreen canvases once per RS (cache k = RS x headroom); per frame only sprites / light / dust are composited.
   No text anywhere: signs are icons, notes are strokes, clock has no numerals. No clip rect is ever applied to a character.
   Engine helpers (W, H, RS, ctx, clamp, lerp, ss) are used lazily (they do not exist at module load).
   ===================================================================== */
const OFFICE = (() => {
  'use strict';
  const OL = '#2a3a41';
  const C = { wall: '#e2ece9', wallLo: '#ccdad7', part: '#b4c6c4', partLt: '#c5d4d2', partDk: '#9db2b2', trim: '#7e9699', trimLt: '#d3dfdd', carpA: '#98abac', carpB: '#9fb2b2', desk: '#d9e1df', deskDk: '#b3c0bf', mon: '#1d2c34', glow: '#86dcd8', ceil: '#edf3f1', panel: '#fbfefd', seat: '#46585f', dark: '#2b3b43' };
  const hh = n => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
  const lerpc = (a, b, k) => a + (b - a) * k;
  const lay = (w, h, k, fn) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const x = c.getContext('2d'); x.scale(k, k); x.lineJoin = 'round'; x.lineCap = 'round'; fn(x); return c; };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const poly = (c, pts, fill, stroke, lw) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); } };
  const mix = (a, b, k) => { const pa = a.match(/\w\w/g).map(h => parseInt(h, 16)), pb = b.match(/\w\w/g).map(h => parseInt(h, 16)); return '#' + pa.map((v, i) => Math.round(lerpc(v, pb[i], k)).toString(16).padStart(2, '0')).join(''); };

  /* ---------- the floor plan (data only): aisle along depth, cubicles both sides; same for every view ---------- */
  const PLAN = {
    bayL: 1.6, bays: 11, z0: 1.3,                 // metres: bay length along the aisle, count, first bay start
    // per side per bay: 'solid' partition or 'open' cubicle with occupant {k: 'typist'|'tidy'|'messy'|'empty', s: seed}
    L: ['solid', 'open', 'open', 'solid', 'open', 'solid', 'open', 'open', 'solid', 'open', 'solid'],
    R: ['solid', 'open', 'solid', 'open', 'open', 'solid', 'open', 'solid', 'open', 'open', 'solid'],
    cluster: { side: 'L', bay: 6, who: ['ton', 'fah', 'oat'] },   // the three of them
    natee: { side: 'R', bay: 9 },                              // the empty corner desk beside the bin
  };

  /* ---------- little shared drawers (all take a canvas context c) ---------- */
  function sticky(c, x, y, w, h, col, rot) { c.save(); c.translate(x, y); c.rotate(rot || 0); c.fillStyle = col; c.fillRect(-w / 2, -h / 2, w, h); c.strokeStyle = 'rgba(40,60,66,.35)'; c.lineWidth = .8; c.strokeRect(-w / 2, -h / 2, w, h); c.strokeStyle = 'rgba(40,60,66,.45)'; c.lineWidth = .8; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-w * .34, -h * .24 + i * h * .24); c.lineTo(w * (i === 2 ? .05 : .32), -h * .24 + i * h * .24); c.stroke(); } c.restore(); }
  function plant(c, x, y, s, seed) {   // potted plant, base at (x, y)
    c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 2; c.strokeStyle = OL;
    c.fillStyle = '#c9d3d2'; c.beginPath(); c.moveTo(-18, -34); c.lineTo(18, -34); c.lineTo(13, 0); c.lineTo(-13, 0); c.closePath(); c.fill(); c.stroke();
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .34 + (hh(seed + i) - .5) * .2, L = 52 + hh(seed + i * 3) * 34; c.fillStyle = i % 2 ? '#5f9a7e' : '#74ad8f'; c.beginPath(); c.moveTo(0, -34); c.quadraticCurveTo(Math.cos(a - .28) * L * .6, -34 + Math.sin(a - .28) * L * .6, Math.cos(a) * L, -34 + Math.sin(a) * L); c.quadraticCurveTo(Math.cos(a + .28) * L * .6, -34 + Math.sin(a + .28) * L * .6, 0, -34); c.fill(); c.stroke(); }
    c.restore();
  }
  function bin(c, x, y, s) {   // office waste bin, base at (x, y): grey cylinder, dark liner top, a crumpled paper and a cup
    c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 2.2; c.strokeStyle = OL;
    c.fillStyle = '#7d8e92'; c.beginPath(); c.moveTo(-26, -70); c.lineTo(26, -70); c.lineTo(21, 0); c.lineTo(-21, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#5d6e73'; c.beginPath(); c.ellipse(0, -70, 26, 7, 0, 0, 6.3); c.fill(); c.stroke();
    c.fillStyle = '#2b3b43'; c.beginPath(); c.ellipse(0, -70, 21, 4.6, 0, 0, 6.3); c.fill();
    c.fillStyle = '#eef2f0'; c.beginPath(); c.moveTo(-9, -72); c.lineTo(-2, -82); c.lineTo(7, -75); c.lineTo(3, -69); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#f6f1e6'; c.beginPath(); c.moveTo(9, -71); c.lineTo(19, -78); c.lineTo(22, -72); c.lineTo(14, -68); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-17, -62); c.lineTo(-14, -8); c.stroke();
    c.restore();
  }
  function monitor(c, x, y, w, h, hue, seed) {   // monitor facing the viewer, bottom-centre at (x, y)
    c.save(); c.translate(x, y); c.lineWidth = 1.8; c.strokeStyle = OL; c.fillStyle = C.mon; rr(c, -w / 2, -h, w, h * .86, 2.5); c.fill(); c.stroke();
    c.fillStyle = C.deskDk; c.fillRect(-w * .09, -h * .14, w * .18, h * .14); c.fillRect(-w * .24, -h * .03, w * .48, h * .035);
    const g = c.createLinearGradient(0, -h, 0, -h * .2); g.addColorStop(0, hue || '#79c8d6'); g.addColorStop(1, mix(hue || '#79c8d6', '#2d5b6b', .55)); c.fillStyle = g; c.fillRect(-w / 2 + 3, -h + 3, w - 6, h * .86 - 6);
    c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 4; i++) { const ww = w * (.22 + hh(seed + i) * .46); c.fillRect(-w / 2 + 7, -h + 8 + i * h * .15, ww, 2.4); }
    c.restore();
  }
  function exitSign(c, x, y, s) {   // green running-figure pictogram, NO letters
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#31b878'; c.strokeStyle = OL; c.lineWidth = 2; rr(c, -26, -15, 52, 30, 3); c.fill(); c.stroke();
    c.fillStyle = '#f2fff8'; c.beginPath(); c.arc(-4, -7, 3.6, 0, 6.3); c.fill();
    c.strokeStyle = '#f2fff8'; c.lineWidth = 3.2; c.beginPath(); c.moveTo(-5, -2); c.lineTo(-10, 8); c.moveTo(-5, -2); c.lineTo(2, 4); c.lineTo(9, 1); c.moveTo(-4, 1); c.lineTo(-1, 9); c.lineTo(4, 11); c.stroke();
    c.beginPath(); c.moveTo(12, 0); c.lineTo(20, 0); c.moveTo(17, -4); c.lineTo(21, 0); c.lineTo(17, 4); c.lineWidth = 2.4; c.stroke();
    c.restore();
  }
  function clockNoNum(c, x, y, r) { c.save(); c.translate(x, y); c.fillStyle = '#f4f8f6'; c.strokeStyle = OL; c.lineWidth = 2.2; c.beginPath(); c.arc(0, 0, r, 0, 6.3); c.fill(); c.stroke(); c.strokeStyle = 'rgba(40,60,66,.55)'; c.lineWidth = 1.4; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(Math.cos(a) * r * .82, Math.sin(a) * r * .82); c.lineTo(Math.cos(a) * r * .94, Math.sin(a) * r * .94); c.stroke(); } c.strokeStyle = OL; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(r * .42, -r * .3); c.moveTo(0, 0); c.lineTo(-r * .06, r * .62); c.stroke(); c.restore(); }
  function cooler(c, x, y, s) {   // water dispenser: base at (x,y)
    c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 2; c.strokeStyle = OL; c.fillStyle = '#e9efee'; rr(c, -22, -96, 44, 96, 4); c.fill(); c.stroke();
    c.fillStyle = '#9bd6e6'; c.beginPath(); c.roundRect(-16, -150, 32, 56, [12, 12, 3, 3]); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-10, -142, 5, 38);
    c.fillStyle = '#5aa2d8'; c.fillRect(-12, -78, 9, 7); c.fillStyle = '#e07a6a'; c.fillRect(3, -78, 9, 7); c.fillStyle = '#bccbc9'; c.fillRect(-14, -46, 28, 5); c.restore();
  }
  function printer(c, x, y, s) {   // base at (x,y); tray + a few sheets, a tiny status light (static here)
    c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 2; c.strokeStyle = OL;
    c.fillStyle = '#d3dcdb'; rr(c, -40, -52, 80, 52, 4); c.fill(); c.stroke(); c.fillStyle = '#e6eceb'; rr(c, -40, -64, 80, 14, 4); c.fill(); c.stroke();
    c.fillStyle = '#4b5d64'; c.fillRect(-26, -36, 52, 6); c.fillStyle = '#f7faf9'; c.fillRect(-20, -34, 38, 22); c.strokeRect(-20, -34, 38, 22); c.fillStyle = '#5fe0a0'; c.fillRect(28, -58, 5, 4); c.restore();
  }
  function deskItems(c, kind, seed, x, y, s) {   // personal clutter on a desk top, base-centre (x,y); tells the person's habits (all text-free)
    c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 1.6; c.strokeStyle = OL;
    if (kind === 'tidy') {   // Ton: framed photo, small cup trophy, a tie over the monitor edge
      c.fillStyle = '#e9efee'; rr(c, -62, -34, 24, 30, 2); c.fill(); c.stroke(); c.fillStyle = '#9fb7c0'; c.fillRect(-58, -30, 16, 14);
      c.fillStyle = '#d6b85a'; c.beginPath(); c.moveTo(34, -4); c.lineTo(46, -4); c.lineTo(44, -14); c.lineTo(50, -26); c.lineTo(30, -26); c.lineTo(36, -14); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#8a2f45'; c.beginPath(); c.moveTo(20, -46); c.lineTo(28, -46); c.lineTo(30, -20); c.lineTo(24, -14); c.lineTo(18, -20); c.closePath(); c.fill(); c.stroke();
    } else if (kind === 'tidyF') {   // Fah: colour-tabbed folders, little plant, headphones
      for (let i = 0; i < 4; i++) { c.fillStyle = ['#7aa3d6', '#b99fe0', '#e6b36b', '#8bc9a6'][i]; rr(c, -64 + i * 7, -30 - i * 1, 9, 30, 1.5); c.fill(); c.stroke(); }
      plant(c, 46, 0, .34, seed + 5);
      c.strokeStyle = '#42525a'; c.lineWidth = 3; c.beginPath(); c.arc(8, -22, 14, Math.PI, 0); c.stroke(); c.fillStyle = '#42525a'; rr(c, -8, -24, 7, 12, 3); c.fill(); rr(c, 15, -24, 7, 12, 3); c.fill();
    } else if (kind === 'messy') {   // Oat: cans, sticky chaos, crumpled sheets, sneaker
      for (const [cx, cy] of [[-58, 0], [-44, 0], [52, 0]]) { c.fillStyle = '#9bb7c4'; rr(c, cx - 6, cy - 22, 12, 22, 2); c.fill(); c.stroke(); c.fillStyle = '#e6edf0'; c.fillRect(cx - 5, cy - 15, 10, 5); }
      c.fillStyle = '#f2f6f4'; for (const [px, py, r] of [[-20, -4, .3], [20, -3, -.4], [4, -8, .1]]) { c.save(); c.translate(px, py); c.rotate(r); rr(c, -14, -8, 28, 10, 2); c.fill(); c.stroke(); c.restore(); }
      sticky(c, 38, -30, 12, 12, '#f2d36b', .2); sticky(c, -2, -36, 12, 12, '#f08a8a', -.15);
    } else if (kind === 'mugs') {
      c.fillStyle = '#f6f1e6'; rr(c, -48, -16, 14, 16, 2); c.fill(); c.stroke(); rr(c, -26, -14, 12, 14, 2); c.fill(); c.stroke(); c.fillStyle = '#a8d2e6'; c.beginPath(); c.roundRect(34, -26, 12, 26, 4); c.fill(); c.stroke();
    } else if (kind === 'toy') {
      c.fillStyle = '#e6b36b'; c.beginPath(); c.arc(-40, -14, 9, 0, 6.3); c.fill(); c.stroke(); c.fillStyle = '#f2f6f4'; rr(c, 24, -24, 22, 24, 2); c.fill(); c.stroke();
    }
    c.restore();
  }
  function staffSil(c, x, y, s, up, lean) {   // seated staff silhouette (head+shoulders+arm), seat-top at (x,y); no face, deep teal
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#2f4750'; c.strokeStyle = 'rgba(190,225,225,.30)'; c.lineWidth = 1.4;
    const hy = up ? -118 : -104, hx = (lean || 0);
    c.beginPath(); c.ellipse(hx, hy, 15, 18, 0, 0, 6.3); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-34, 0); c.quadraticCurveTo(-34, -72, hx - 14, -86); c.lineTo(hx + 14, -86); c.quadraticCurveTo(34, -72, 34, 0); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }

  /* ================= 1-POINT PERSPECTIVE CORRIDOR (S02-1; the ceiling/floor/partitions are the same plan) ================= */
  const VP = [360, 570], F = 640, YE = { floor: 1.55, ceil: -1.15, top: -0.42, desk: 0.80 }, AISLE = 1.0, ZEND = 16;
  const pj = (X, Y, z) => [VP[0] + X * F / z, VP[1] + Y * F / z];
  function buildCorridor(k) {
    return lay(720, 1280, k, c => {
      const bg = c.createLinearGradient(0, 0, 0, 1280); bg.addColorStop(0, '#dfeae8'); bg.addColorStop(1, '#cfdcda'); c.fillStyle = bg; c.fillRect(0, 0, 720, 1280);
      const z0 = 0.9, zA = z0, zB = ZEND;
      // end wall (open-plan far wall, blinds window with light strips, exit sign, cooler, plant)
      { const a = pj(-7.5, YE.ceil, zB), b = pj(7.5, YE.floor, zB); c.fillStyle = C.wall; c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
        const w0 = pj(-3.4, -0.7, zB), w1 = pj(3.4, 0.5, zB); c.fillStyle = '#eaf6f6'; c.fillRect(w0[0], w0[1], w1[0] - w0[0], w1[1] - w0[1]);
        c.strokeStyle = 'rgba(120,150,156,.55)'; c.lineWidth = 1.1; for (let y = w0[1]; y < w1[1]; y += 4.2) { c.beginPath(); c.moveTo(w0[0], y); c.lineTo(w1[0], y); c.stroke(); }
        c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 6; i++) c.fillRect(w0[0] + 8 + i * (w1[0] - w0[0]) / 6, w0[1], 7, w1[1] - w0[1]);
        c.strokeStyle = OL; c.lineWidth = 1.6; c.strokeRect(w0[0], w0[1], w1[0] - w0[0], w1[1] - w0[1]);
        const sc = F / zB / 150, e0 = pj(0, -0.9, zB - .05); exitSign(c, e0[0], e0[1], sc * 1.1);
        const q = pj(-0.62, YE.floor, zB - .05); cooler(c, q[0], q[1], sc * .8); const r = pj(0.7, YE.floor, zB - .05); plant(c, r[0], r[1], sc * .75, 3);
        const ck = pj(2.4, -.95, zB - .05); clockNoNum(c, ck[0], ck[1], 8); }
      // ceiling: tiles with unequal panel tints
      for (let iz = 0; iz < 22; iz++) { const za = z0 + iz * 0.82, zb = za + 0.82; if (zb > zB + 0.001) break; for (let ix = -6; ix < 6; ix++) {
        const xa = ix * 1.25, xb = xa + 1.25, p = [pj(xa, YE.ceil, za), pj(xb, YE.ceil, za), pj(xb, YE.ceil, zb), pj(xa, YE.ceil, zb)];
        const lit = (ix + iz) % 2 === 0; const tint = [[236, 252, 246], [238, 250, 252], [244, 252, 244], [232, 246, 250]][Math.floor(hh(ix * 7 + iz * 13) * 4)];
        poly(c, p, lit ? `rgb(${tint[0]},${tint[1]},${tint[2]})` : '#cfdcda', 'rgba(110,140,146,.40)', .8);
        if (lit) { const q = [pj(xa + .16, YE.ceil, za + .12), pj(xb - .16, YE.ceil, za + .12), pj(xb - .16, YE.ceil, zb - .12), pj(xa + .16, YE.ceil, zb - .12)]; poly(c, q, '#ffffff', null); }
      } }
      // perimeter side walls above the partitions: window blinds with light strips
      for (const sd of [-1, 1]) { const X = sd * 6.2; for (let iz = 0; iz < 9; iz++) { const za = z0 + iz * 2.1, zb = Math.min(za + 2.1, zB);
        const p = [pj(X, YE.ceil, za), pj(X, YE.ceil, zb), pj(X, YE.top + .05, zb), pj(X, YE.top + .05, za)]; poly(c, p, iz % 2 ? '#e3eeec' : '#dce8e6', null);
        const w = [pj(X, -.95, za + .25), pj(X, -.95, zb - .25), pj(X, -.4, zb - .25), pj(X, -.4, za + .25)]; poly(c, w, '#f1fbfb', OL, 1.2);
        c.strokeStyle = 'rgba(110,145,152,.6)'; c.lineWidth = .9; for (let j = 0; j < 6; j++) { const y = lerpc(-.95, -.4, j / 6); const a = pj(X, y, za + .25), b = pj(X, y, zb - .25); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } } }
      // floor: carpet tiles, worn centre path, light strips
      for (let iz = 0; iz < 40; iz++) { const za = z0 + iz * 0.5, zb = za + 0.5; if (zb > zB + .001) break; for (let ix = -2; ix < 2; ix++) { const xa = ix * 0.5, xb = xa + 0.5, p = [pj(xa, YE.floor, za), pj(xb, YE.floor, za), pj(xb, YE.floor, zb), pj(xa, YE.floor, zb)];
        poly(c, p, (ix + iz) % 2 ? C.carpA : C.carpB, 'rgba(70,95,100,.10)', .6); } }
      { const a = [pj(-0.35, YE.floor, z0), pj(0.35, YE.floor, z0), pj(0.35, YE.floor, zB), pj(-0.35, YE.floor, zB)]; poly(c, a, 'rgba(210,225,224,.22)', null); }
      for (let i = 0; i < 5; i++) { const za = 11 + i * 1.5; poly(c, [pj(-.9, YE.floor, za), pj(.9, YE.floor, za), pj(.9, YE.floor, za + .45), pj(-.9, YE.floor, za + .45)], 'rgba(255,255,255,.2)', null); }
      // partitions both sides, far to near (painter order)
      const PL = PLAN, n = PL.bays; const bays = []; for (let b = 0; b < n; b++) bays.push(b);
      for (const b of bays.slice().reverse()) for (const sd of [-1, 1]) {
        const za = PL.z0 + b * PL.bayL - 0.4, zb = za + PL.bayL; if (za > ZEND) continue; const X = sd * AISLE, kind = (sd < 0 ? PL.L : PL.R)[b], sd2 = b * 5 + (sd < 0 ? 0 : 3);
        const dep = Math.min(1, za / 14), fab = mix(C.part, C.wall, dep * .5);
        if (kind === 'solid') {
          poly(c, [pj(X, YE.top, za), pj(X, YE.top, zb), pj(X, YE.floor, zb), pj(X, YE.floor, za)], fab, null);
          // fabric panel lines + top trim + base trim
          poly(c, [pj(X, YE.top, za), pj(X, YE.top, zb), pj(X, YE.top + .09, zb), pj(X, YE.top + .09, za)], C.trim, null);
          poly(c, [pj(X, YE.floor - .08, za), pj(X, YE.floor - .08, zb), pj(X, YE.floor, zb), pj(X, YE.floor, za)], C.partDk, null);
          const sq = (u0, u1, v0, v1, col, st) => poly(c, [pj(X, v0, lerpc(za, zb, u0)), pj(X, v0, lerpc(za, zb, u1)), pj(X, v1, lerpc(za, zb, u1)), pj(X, v1, lerpc(za, zb, u0))], col, st || null, .8);
          sq(.06, .94, -.3, 1.3, mix(fab, '#ffffff', .06), 'rgba(80,110,116,.28)');
          if (hh(sd2 + 1) < .8) for (let i = 0; i < 4; i++) { const u = .18 + hh(sd2 + i * 3) * .6, v = -.18 + hh(sd2 + i * 5) * .75; sq(u, u + .09, v, v + .16, ['#f2d36b', '#f08a8a', '#8fc7e8', '#9fd6a8'][Math.floor(hh(sd2 + i) * 4)], 'rgba(60,80,86,.4)'); }
          if (hh(sd2 + 9) < .45) { sq(.18, .78, -.12, .5, '#f6faf9', 'rgba(60,80,86,.55)'); for (let j = 0; j < 3; j++) sq(.24, .24 + .34 * hh(sd2 + j), .0 + j * .13, .03 + j * .13, 'rgba(70,110,170,.5)'); }
          for (const u of [0, 1]) { const z = lerpc(za, zb, u), a = pj(X, YE.top, z), d = pj(X, YE.floor, z); c.strokeStyle = 'rgba(60,85,92,.7)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(d[0], d[1]); c.stroke(); }
        } else {   // open cubicle: see the desk, monitor glow, a silhouette
          const dp = 1.7, XB = sd * (AISLE + dp);
          poly(c, [pj(XB, YE.top, za), pj(XB, YE.top, zb), pj(XB, YE.floor, zb), pj(XB, YE.floor, za)], mix('#a9bdbc', C.wall, dep * .4), null);   // back panel
          poly(c, [pj(X, YE.floor, za), pj(XB, YE.floor, za), pj(XB, YE.floor, zb), pj(X, YE.floor, zb)], '#93a7a8', null);                         // floor inside
          // side panels (the cubicle's own walls, facing the aisle direction)
          for (const z of [za, zb]) poly(c, [pj(X, YE.top, z), pj(XB, YE.top, z), pj(XB, YE.floor, z), pj(X, YE.floor, z)], mix(C.partDk, C.wall, dep * .4), null);
          // desk top
          const dx0 = sd * (AISLE + .15), dx1 = sd * (AISLE + dp - .05); poly(c, [pj(dx0, YE.desk, za + .1), pj(dx1, YE.desk, za + .1), pj(dx1, YE.desk, zb - .1), pj(dx0, YE.desk, zb - .1)], C.desk, 'rgba(60,85,92,.5)', .8);
          // monitor on the back panel + chair + person
          const mid = pj(XB * .95, YE.desk - .12, (za + zb) / 2), mz = (za + zb) / 2, ms = F / mz;
          const who = hh(sd2 + 17); const occupied = who < .75;
          monitor(c, mid[0], mid[1] , .62 * ms, .42 * ms, ['#7fd2dc', '#86d6c0', '#8fc3ea'][Math.floor(who * 9) % 3], sd2);
          if (occupied) { const p = pj(sd * (AISLE + dp * .6), YE.desk + .02, mz); c.save(); staffSil(c, p[0], p[1] + .24 * ms, ms / 150, who < .2 && hh(sd2 + 4) < .5, 0); c.restore(); }
          // soft monitor glow on the desk
          { const g0 = pj(sd * (AISLE + dp * .55), YE.desk, mz), gr = c.createRadialGradient(g0[0], g0[1], 1, g0[0], g0[1], .8 * ms); gr.addColorStop(0, 'rgba(150,230,235,.28)'); gr.addColorStop(1, 'rgba(150,230,235,0)'); c.fillStyle = gr; c.fillRect(g0[0] - .8 * ms, g0[1] - .8 * ms, 1.6 * ms, 1.6 * ms); }
          // partition end posts
          for (const z of [za, zb]) { const a = pj(X, YE.top, z), d = pj(X, YE.floor, z); c.strokeStyle = 'rgba(60,85,92,.75)'; c.lineWidth = 2.4 * Math.min(1.6, 5 / (z * .7)); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(d[0], d[1]); c.stroke(); }
          poly(c, [pj(X, YE.top, za), pj(X, YE.top, zb), pj(X, YE.top + .09, zb), pj(X, YE.top + .09, za)], C.trim, null);
          // plant / clutter at the entrance side for some
          if (hh(sd2 + 21) < .35) { const p = pj(sd * (AISLE + .35), YE.desk, za + .3); plant(c, p[0], p[1], F / (za + .3) / 330, sd2); }
        }
      }
      // atmosphere: distance haze toward the vanishing point
      const hz = c.createRadialGradient(VP[0], VP[1], 10, VP[0], VP[1], 520); hz.addColorStop(0, 'rgba(236,248,246,.55)'); hz.addColorStop(.55, 'rgba(228,242,240,.16)'); hz.addColorStop(1, 'rgba(228,242,240,0)'); c.fillStyle = hz; c.fillRect(0, 0, 720, 1280);
    });
  }

  /* ================= EYE-LEVEL ELEVATION STRIP (S02-2,3,4,5,6): side-on partition row, same plan as the corridor ================= */
  const SW = 3250, SH = 1500, SG = 1000, PT = 540, PB = 968;   // strip width, character floor line, partition top y (above a standing head ~655), partition base y
  const CLUSTER = { x0: 1500, x1: 2260, cx: [1630, 1880, 2130] };   // ton / fah / oat desks face the aisle (they are the open, visible group)
  const NATEE_ZONE = { x0: 2700, x1: 3250, nx: 2840, bin: 2742 };   // the corner desk beside the bin (rig origin of Natee when seated)
  function buildStrip(k) {
    const info = { SW, SG, PT, PB, openings: [], panels: [], CLUSTER, NATEE_ZONE };
    // partition layout: lay out solid panels (230) and cubicle openings (190) left to right, skipping the cluster island and the corner zone
    const items = []; let x = -40, i = 0;
    while (x < SW) {
      if (x >= CLUSTER.x0 - 10 && x < CLUSTER.x1) { x = CLUSTER.x1; continue; }
      if (x >= NATEE_ZONE.x0 - 20) break;
      const open = (i % 2 === 1); const w = open ? 192 : 232; items.push({ x, w, open, i }); x += w; i++;
    }
    info.items = items;
    info.c = lay(SW, SH, k, c => {
      let g = c.createLinearGradient(0, 0, 0, SG); g.addColorStop(0, '#ecf4f2'); g.addColorStop(1, '#d6e3e0'); c.fillStyle = g; c.fillRect(0, 0, SW, SH);
      // ceiling band: light panels edge-on, unequal tint
      c.fillStyle = '#cfdcda'; c.fillRect(0, 0, SW, 112); c.fillStyle = 'rgba(100,130,138,.5)'; c.fillRect(0, 111, SW, 2.4);
      for (let px = 20; px < SW; px += 188) { const t = [[246, 253, 249], [240, 250, 253], [250, 253, 246], [236, 248, 250]][Math.floor(hh(px) * 4)]; c.fillStyle = `rgb(${t[0]},${t[1]},${t[2]})`; rr(c, px, 40, 150, 48, 3); c.fill(); c.strokeStyle = 'rgba(100,130,138,.5)'; c.lineWidth = 1.5; c.stroke(); }
      // windows with blinds, pillars
      for (let wx = 70; wx < SW; wx += 400) {
        c.fillStyle = '#f2fbfb'; c.fillRect(wx, 150, 300, 330); c.strokeStyle = 'rgba(112,148,156,.7)'; c.lineWidth = 1.4;
        for (let y = 152; y < 480; y += 9) { c.beginPath(); c.moveTo(wx, y); c.lineTo(wx + 300, y); c.stroke(); }
        c.fillStyle = 'rgba(255,255,255,.5)'; for (let j = 0; j < 4; j++) c.fillRect(wx + 18 + j * 74, 150, 22, 330);
        c.strokeStyle = OL; c.lineWidth = 3; c.strokeRect(wx, 150, 300, 330); c.fillStyle = '#c9d8d6'; c.fillRect(wx - 10, 480, 320, 12);
        if (hh(wx) < .5) { c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(wx + 40, 492); c.lineTo(wx + 150, 492); c.lineTo(wx + 150 - 90, 540); c.lineTo(wx - 20, 540); c.closePath(); c.fill(); }
      }
      for (const px of [1100, 2400]) { c.fillStyle = '#c4d3d1'; c.fillRect(px, 112, 66, PB - 112); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(px + 4, 112, 5, PB - 112); c.strokeStyle = 'rgba(60,85,92,.55)'; c.lineWidth = 1.6; c.strokeRect(px, 112, 66, PB - 112); }
      // far-end office furniture on the perimeter wall (printer, cooler, plant, exit pictogram, clock)
      exitSign(c, 700, 140, 1.0); clockNoNum(c, 2330, 205, 30);
      // floor
      g = c.createLinearGradient(0, PB, 0, SH); g.addColorStop(0, '#a9bbbb'); g.addColorStop(1, '#8da1a2'); c.fillStyle = g; c.fillRect(0, PB, SW, SH - PB);
      const rows = [PB, 996, 1030, 1072, 1124, 1190, 1280, 1400, 1500]; for (let r = 0; r < rows.length - 1; r++) { const ya = rows[r], yb = rows[r + 1], tw = 120 + r * 38; for (let tx = -((r * 53) % tw); tx < SW; tx += tw) { c.fillStyle = ((Math.floor(tx / tw) + r) % 2) ? 'rgba(255,255,255,.07)' : 'rgba(30,55,60,.06)'; c.fillRect(tx, ya, tw, yb - ya); } c.fillStyle = 'rgba(70,95,100,.18)'; c.fillRect(0, ya, SW, 1.4); }
      c.fillStyle = '#7e9599'; c.fillRect(0, PB - 8, SW, 8);   // baseboard
      c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0, PB + 4, SW, 18);
      // partition panels (solid) and cubicles (open)
      for (const it of items) {
        const x0 = it.x, w = it.w, sd = it.i * 11 + 5, fab = (it.i % 2) ? C.part : C.partLt;
        if (!it.open) {
          c.fillStyle = fab; c.fillRect(x0, PT, w, PB - PT); c.fillStyle = mix(fab, '#ffffff', .1); c.fillRect(x0 + 8, PT + 22, w - 16, PB - PT - 40);
          c.strokeStyle = 'rgba(70,98,104,.32)'; c.lineWidth = 1.4; c.strokeRect(x0 + 8, PT + 22, w - 16, PB - PT - 40);
          c.fillStyle = C.trim; c.fillRect(x0, PT, w, 20); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x0, PT, w, 4);
          c.fillStyle = '#869da0'; c.fillRect(x0, PB - 14, w, 14);
          if (hh(sd + 2) < .55) { const bx = x0 + 34 + hh(sd) * 40, by = PT + 80 + hh(sd + 1) * 40; c.fillStyle = '#f7fbfa'; c.fillRect(bx, by, 124, 86); c.strokeStyle = 'rgba(50,75,82,.65)'; c.lineWidth = 2; c.strokeRect(bx, by, 124, 86); c.strokeStyle = 'rgba(70,110,175,.6)'; c.lineWidth = 3; for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(bx + 12, by + 22 + j * 20); c.lineTo(bx + 12 + 40 + hh(sd + j) * 56, by + 22 + j * 20); c.stroke(); } }
          for (let j = 0; j < 3 + Math.floor(hh(sd + 8) * 4); j++) sticky(c, x0 + 24 + hh(sd + j * 3) * (w - 48), PT + 50 + hh(sd + j * 5 + 1) * 250, 22, 22, ['#f2d36b', '#f08a8a', '#8fc7e8', '#9fd6a8', '#e8b3e0'][Math.floor(hh(sd + j) * 5)], (hh(sd + j * 2) - .5) * .4);
          if (hh(sd + 4) < .4) { c.fillStyle = '#f6faf9'; c.save(); c.translate(x0 + w - 70, PT + 300); c.rotate(.05); c.fillRect(0, 0, 44, 58); c.strokeStyle = 'rgba(60,80,86,.5)'; c.lineWidth = 1.3; c.strokeRect(0, 0, 44, 58); c.restore(); }
        } else {
          c.fillStyle = mix(C.partDk, '#9fb4b6', .5); c.fillRect(x0, PT, w, PB - PT); c.fillStyle = 'rgba(40,64,70,.20)'; c.fillRect(x0, PT, w, 44);   // cubicle back panel, ceiling shadow
          c.fillStyle = C.trim; c.fillRect(x0, PT, w, 20);
          // cubicle side walls (thin posts) and desk
          c.fillStyle = '#8ea4a8'; c.fillRect(x0, PT, 10, PB - PT); c.fillRect(x0 + w - 10, PT, 10, PB - PT);
          c.fillStyle = C.desk; c.fillRect(x0 + 10, 856, w - 20, 12); c.fillStyle = C.deskDk; c.fillRect(x0 + 10, 868, w - 20, 8); c.fillRect(x0 + 18, 876, 8, PB - 876); c.fillRect(x0 + w - 26, 876, 8, PB - 876);
          monitor(c, x0 + w * .30, 854, 70, 52, ['#7fd2dc', '#86d6c0', '#8fc3ea'][it.i % 3], sd); monitor(c, x0 + w * .72, 854, 70, 52, ['#8fc3ea', '#7fd2dc', '#86d6c0'][it.i % 3], sd + 4);
          deskItems(c, ['mugs', 'toy', 'mugs'][it.i % 3], sd, x0 + w * .5, 856, .9);
          c.fillStyle = '#34454c'; rr(c, x0 + w * .5 - 30, 780, 60, 100, 8); c.fill();   // chair back
          info.openings.push({ x0, x1: x0 + w, cx: x0 + w * .5, seat: 912, seed: sd, i: it.i });
        }
        c.fillStyle = 'rgba(40,64,70,.55)'; c.fillRect(x0 - 1, PT, 2.4, PB - PT);   // post line between items
      }
      // the three of them: open island facing the aisle (desks + dual monitors seen from behind + personal items); chairs behind
      { c.fillStyle = 'rgba(0,0,0,0)'; const kinds = ['tidy', 'tidyF', 'messy'];
        // low shared back screen (shoulder height) so the island reads as a group
        c.fillStyle = 'rgba(190,208,208,.9)'; c.fillRect(CLUSTER.x0, 700, CLUSTER.x1 - CLUSTER.x0, PB - 700); c.fillStyle = C.trim; c.fillRect(CLUSTER.x0, 700, CLUSTER.x1 - CLUSTER.x0, 14);
        for (let j = 0; j < 3; j++) { const cx = CLUSTER.cx[j]; c.fillStyle = '#35474e'; rr(c, cx - 52, 770, 104, 150, 10); c.fill(); }   // chair backs
        info.islandBack = true; }
      // corner zone: the last desk, tucked against the end wall, with the bin beside it (the empty seat that is left over)
      { const z0 = NATEE_ZONE.x0, zw = SW - z0;
        c.fillStyle = mix(C.partDk, '#9fb4b6', .35); c.fillRect(z0, PT + 10, zw, PB - PT - 10); c.fillStyle = C.trim; c.fillRect(z0, PT, zw, 20);
        c.fillStyle = 'rgba(30,55,62,.22)'; c.fillRect(z0, PT + 20, zw, 60);   // shadow under the top trim
        c.fillStyle = '#8ea4a8'; c.fillRect(z0, PT, 12, PB - PT); c.fillRect(SW - 12, PT, 12, PB - PT);
        c.fillStyle = 'rgba(255,255,255,.10)'; c.fillRect(z0 + 14, PT + 40, zw - 28, PB - PT - 70);
        c.fillStyle = '#e8f0ee'; c.fillRect(z0 + 40, 620, 74, 60); c.strokeStyle = 'rgba(60,80,86,.5)'; c.lineWidth = 1.4; c.strokeRect(z0 + 40, 620, 74, 60);   // one bare note card: not his
        c.fillStyle = 'rgba(40,64,70,.5)'; c.fillRect(z0 - 1, PT, 2.4, PB - PT);
        bin(c, NATEE_ZONE.bin, PB + 32, 1.2);
        plant(c, SW - 44, PB + 6, .62, 17); }
      // plant + printer + cooler on the wall line (readable at the ends of the row)
      plant(c, 70, PB, 1.1, 2); printer(c, 2330, PB - 0, 1.2); cooler(c, 2398, PB, 1.1); plant(c, CLUSTER.x1 + 40, PB, 1.0, 9);
    });
    return info;
  }
  function buildIslandFront(k) {   // desks drawn IN FRONT of the seated three (prop layer, not a clip): front panels, dual-monitor backs, items
    return lay(SW, 1280, k, c => {
      const kinds = ['tidy', 'tidyF', 'messy'];
      for (let j = 0; j < 3; j++) { const cx = CLUSTER.cx[j];
        c.lineWidth = 2; c.strokeStyle = OL;
        for (const dx of [-98, 98]) { c.fillStyle = '#26363d'; rr(c, cx + dx - 42, 770, 84, 62, 3); c.fill(); c.stroke(); c.fillStyle = '#3a4b52'; c.fillRect(cx + dx - 6, 832, 12, 22); }
        c.fillStyle = C.desk; rr(c, cx - 130, 852, 260, 14, 3); c.fill(); c.stroke(); c.fillStyle = C.deskDk; c.fillRect(cx - 126, 866, 252, SG - 866); c.strokeRect(cx - 126, 866, 252, SG - 866);
        c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(cx - 120, 874, 240, 8);
        deskItems(c, kinds[j], 40 + j * 9, cx, 852, 1.15); }
    });
  }
  function drawPeople(c, info, t, o) {   // per-frame: the seated staff in the openings (silhouette, back to the aisle) typing / looking up; o = {x0,x1 (visible world range), nx (Natee x or null), resume, up:{[i]:amount}}
    o = o || {};
    for (const op of info.openings) {
      if (op.x1 < o.x0 || op.x0 > o.x1) continue; const s = op.seed;
      if (hh(s + 17) > .78) continue;   // some desks are empty
      const amp = typingAmp(op.i, t, o.nx == null ? null : Math.abs(op.cx - o.nx), o.resume), beat = typeBeat(op.i, t) * amp;
      const up = (o.up && o.up[op.i]) || 0;
      c.save(); c.translate(op.cx, op.seat); const sc = 1.28;
      staffSil(c, 0, 0, sc, up > .01 || hh(s + 3) < .25, up * 4 + (amp > .5 ? Math.sin(t * 1.1 + s) * 1.2 : 0));
      c.strokeStyle = '#2f4750'; c.lineWidth = 11; c.lineCap = 'round'; for (const dx of [-26, 26]) { c.beginPath(); c.moveTo(dx, -66 * sc * .6); c.lineTo(dx * .8, -26 - beat * (dx < 0 ? 4 : 2) * 1.0); c.stroke(); }
      c.restore();
    }
  }

  /* ================= HIGH 3/4 MAP (S02-7): the same plan seen from above and in front — a maze of tall partitions, Natee tiny in the corner ================= */
  const MAP = { SY0: 262, K: .62, H: 60, pitch: 200, depth: 140, rows: 7, cols: [[50, 190], [190, 330], [390, 530], [530, 670]], aisleX: [330, 390], island: { row: 3, xs: [112, 222, 332] }, natee: { row: 6, col: 3 } };
  const msy = (v, h) => MAP.SY0 + MAP.K * v - (h || 0);
  function buildMap(k) {
    const M = MAP, info = { people: [], desks: [], M };
    info.c = lay(720, 1280, k, c => {
      // back wall + side walls
      let g = c.createLinearGradient(0, 0, 0, msy(0)); g.addColorStop(0, '#e9f2f0'); g.addColorStop(1, '#d4e2df'); c.fillStyle = g; c.fillRect(0, 0, 720, msy(0) + 4);
      for (let wx = 60; wx < 700; wx += 150) { c.fillStyle = '#f2fbfb'; c.fillRect(wx, 52, 112, 130); c.strokeStyle = 'rgba(112,148,156,.7)'; c.lineWidth = 1; for (let y = 54; y < 182; y += 6) { c.beginPath(); c.moveTo(wx, y); c.lineTo(wx + 112, y); c.stroke(); } c.strokeStyle = OL; c.lineWidth = 2; c.strokeRect(wx, 52, 112, 130); c.fillStyle = 'rgba(255,255,255,.5)'; for (let j = 0; j < 3; j++) c.fillRect(wx + 12 + j * 34, 52, 9, 130); }
      c.fillStyle = '#c2d2d0'; c.fillRect(0, 196, 720, 14); exitSign(c, 20 + 330, 30, .8); clockNoNum(c, 660, 236, 18); cooler(c, 36, 262, .62); printer(c, 604, 262, .62); plant(c, 100, 262, .5, 4); plant(c, 560, 262, .5, 8);
      c.fillStyle = 'rgba(30,55,62,.28)'; c.fillRect(0, 244, 720, 18);
      // floor
      g = c.createLinearGradient(0, msy(0), 0, 1280); g.addColorStop(0, '#a3b6b6'); g.addColorStop(1, '#93a7a8'); c.fillStyle = g; c.fillRect(0, msy(0), 720, 1280 - msy(0));
      for (let v = 0; v < 2200; v += 56) { c.fillStyle = (v / 56) % 2 ? 'rgba(255,255,255,.04)' : 'rgba(30,55,60,.04)'; c.fillRect(0, msy(v), 720, MAP.K * 56); }
      c.fillStyle = 'rgba(214,230,229,.30)'; c.fillRect(M.aisleX[0], msy(0), M.aisleX[1] - M.aisleX[0], 1280 - msy(0));   // the worn main aisle
      for (let r = 0; r < M.rows; r++) { const v = r * M.pitch + 160; c.fillStyle = 'rgba(214,230,229,.22)'; c.fillRect(40, msy(v + 40), 640, MAP.K * 54); }   // cross aisles
      c.fillStyle = 'rgba(40,64,70,.30)'; c.fillRect(0, msy(0), 40, 1280 - msy(0)); c.fillRect(680, msy(0), 40, 1280 - msy(0));   // side walls (shadowed)
      // sun strips from the back-wall windows, falling down the floor
      c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 5; i++) { const x = 50 + i * 140; c.fillStyle = 'rgba(224,246,246,.12)'; c.beginPath(); c.moveTo(x, msy(0)); c.lineTo(x + 70, msy(0)); c.lineTo(x + 250, 1280); c.lineTo(x + 170, 1280); c.closePath(); c.fill(); } c.restore();
      // cubicles back to front: floor items, then partitions of the row
      const box = (u0, u1, v0, v1, h, fcol, tcol) => { poly(c, [[u0, msy(v1, 0)], [u1, msy(v1, 0)], [u1, msy(v1, h)], [u0, msy(v1, h)]], fcol, null); poly(c, [[u0, msy(v0, h)], [u1, msy(v0, h)], [u1, msy(v1, h)], [u0, msy(v1, h)]], tcol, 'rgba(60,88,94,.30)', .8); };
      for (let r = 0; r < M.rows; r++) {
        const v0 = r * M.pitch + 30, v1 = v0 + M.depth; const isl = r === M.island.row, nat = r === M.natee.row;
        for (let ci = 0; ci < M.cols.length; ci++) {
          const [u0, u1] = M.cols[ci]; if (isl && ci < 2) continue; const sd = r * 7 + ci * 3;
          // desk along the back partition, monitor, chair, items
          if (!(nat && ci === M.natee.col)) {
            const dx0 = u0 + 14, dx1 = u1 - 14; box(dx0, dx1, v0 + 8, v0 + 52, 20, C.deskDk, C.desk);
            monitor(c, (dx0 + dx1) / 2 - 20, msy(v0 + 30, 20) + 2, 34, 24, ['#7fd2dc', '#86d6c0', '#8fc3ea'][(r + ci) % 3], sd); monitor(c, (dx0 + dx1) / 2 + 20, msy(v0 + 30, 20) + 2, 34, 24, ['#8fc3ea', '#7fd2dc', '#86d6c0'][(r + ci) % 3], sd + 4);
            c.fillStyle = 'rgba(30,55,62,.28)'; c.beginPath(); c.ellipse((u0 + u1) / 2, msy(v0 + 92, 0), 18, 10, 0, 0, 6.3); c.fill();   // chair shadow
            c.fillStyle = '#3a4d55'; c.beginPath(); c.ellipse((u0 + u1) / 2, msy(v0 + 92, 10), 18, 10, 0, 0, 6.3); c.fill();
            info.people.push({ x: (u0 + u1) / 2, y: msy(v0 + 92, 14), seed: sd, row: r, col: ci, on: hh(sd + 17) < .86 });
          }
        }
        // partitions (back, sides) — drawn after floor items of this row; back partition tall (h), the island has a low screen instead
        for (let ci = 0; ci < M.cols.length; ci++) { const [u0, u1] = M.cols[ci]; const low = isl && ci < 2; if (!low) { const fv = hh(r * 13 + ci * 5); box(u0, u1, v0, v0 + 7, M.H + (fv > .8 ? 10 : 0), mix(fv < .35 ? '#a9bfbe' : fv < .7 ? C.part : '#bccdc9', C.wall, .08), C.partLt); } }
        const edges = [50, 190, 330, 390, 530, 670];
        for (const u of edges) { if (isl && (u === 190 || u === 330)) continue; if ((u === 330 || u === 390) && r % 2 === 1 && !isl) { /* a passage through to the main aisle */ } box(u - 3.5, u + 3.5, v0, v1, M.H, mix(C.part, C.wall, .05), C.partLt); }
        if (isl) { box(50, 330, v0, v0 + 6, 22, C.part, C.partLt);
          M.island.xs.forEach((ux, j) => { box(ux - 46, ux + 46, v0 + 14, v0 + 56, 20, C.deskDk, C.desk); monitor(c, ux - 24, msy(v0 + 34, 20) + 2, 32, 22, ['#7fd2dc', '#86d6c0', '#8fc3ea'][j], 70 + j); monitor(c, ux + 24, msy(v0 + 34, 20) + 2, 32, 22, ['#8fc3ea', '#7fd2dc', '#86d6c0'][j], 74 + j); c.fillStyle = '#3a4d55'; c.beginPath(); c.ellipse(ux, msy(v0 + 96, 10), 17, 9, 0, 0, 6.3); c.fill(); }); }
        if (nat) { const [u0, u1] = M.cols[M.natee.col]; c.fillStyle = 'rgba(30,55,62,.2)'; c.beginPath(); c.ellipse((u0 + u1) / 2 - 10, msy(v0 + 94, 0), 60, 16, 0, 0, 6.3); c.fill(); bin(c, u0 + 14, msy(v1 + 12, 0), .34); }
        // notes on the tall back partitions (readable as "people live here")
        for (let ci = 0; ci < M.cols.length; ci++) { const [u0, u1] = M.cols[ci]; if (isl && ci < 2) continue; for (let j = 0; j < 3; j++) sticky(c, u0 + 22 + hh(r * 11 + ci * 5 + j) * (u1 - u0 - 44), msy(v0 + 7, 0) - 14 - hh(r + ci + j * 3) * 26, 10, 10, ['#f2d36b', '#f08a8a', '#8fc7e8', '#9fd6a8'][(r + ci + j) % 4], (hh(j + r) - .5) * .4); }
      }
      // small desk items (mug, plant, papers, lamp) so every desk tells a little
      for (let r = 0; r < M.rows; r++) { const v0 = r * M.pitch + 30; if (r === M.island.row) continue; for (let ci = 0; ci < M.cols.length; ci++) { if (r === M.natee.row && ci === M.natee.col) continue; const [u0, u1] = M.cols[ci], sd = r * 17 + ci * 5, kind = hh(sd) ; const x = u0 + 22 + hh(sd + 1) * (u1 - u0 - 44), y = msy(v0 + 30, 22);
          if (kind < .3) { c.fillStyle = '#f6f1e6'; c.fillRect(x, y - 6, 7, 7); c.strokeStyle = OL; c.lineWidth = .8; c.strokeRect(x, y - 6, 7, 7); } else if (kind < .5) plant(c, x + 4, y + 2, .13, sd); else if (kind < .75) { c.fillStyle = '#f7fbfa'; c.save(); c.translate(x, y - 2); c.rotate(hh(sd + 2) - .5); c.fillRect(-7, -4, 14, 8); c.restore(); } } }
      // clutter in the cross aisles and along the side walls: cabinets, boxes, plants, a recycling bin, a printer table
      for (let r = 0; r < M.rows - 1; r++) { const v = r * M.pitch + 168, sd = r * 29;
        if (hh(sd) < .6) { box(8, 34, v, v + 20, 36, '#9fb0b2', '#c3d0d0'); c.fillStyle = 'rgba(60,88,94,.5)'; c.fillRect(12, msy(v + 20, 24), 18, 1.4); c.fillRect(12, msy(v + 20, 12), 18, 1.4); }
        if (hh(sd + 1) < .5) plant(c, 360 + (hh(sd + 2) - .5) * 14, msy(v + 12, 0), .26, sd);
        if (hh(sd + 3) < .45) { box(642, 676, v + 4, v + 24, 22, '#b89c78', '#d3b88f'); box(648, 668, v + 6, v + 22, 36, '#c4a982', '#dec59c'); }
        if (hh(sd + 5) < .35) bin(c, 40 + hh(sd + 6) * 30, msy(v + 20, 0), .26); }
      printer(c, 688, msy(2 * M.pitch + 10, 0) + 8, .42); cooler(c, 24, msy(4 * M.pitch + 10, 0) + 6, .4);
      // near wall with the glass entrance door (where the corridor shot began)
      { const y0 = msy(M.rows * M.pitch + 10); c.fillStyle = '#cfdcda'; c.fillRect(0, y0, 720, 1280 - y0); c.fillStyle = '#7e9699'; c.fillRect(0, y0, 720, 10); c.fillStyle = 'rgba(30,55,62,.22)'; c.fillRect(0, y0 + 10, 720, 22);
        c.fillStyle = 'rgba(214,236,238,.55)'; c.fillRect(250, y0 + 14, 220, 1280 - y0 - 14); c.strokeStyle = OL; c.lineWidth = 3; c.strokeRect(250, y0 + 14, 220, 1280 - y0 - 14); c.beginPath(); c.moveTo(360, y0 + 14); c.lineTo(360, 1280); c.stroke(); c.fillStyle = '#aebcc0'; c.fillRect(346, y0 + 70, 5, 40); c.fillRect(369, y0 + 70, 5, 40); }
      // distance fade toward the back wall
      const gg = c.createLinearGradient(0, msy(0), 0, 700); gg.addColorStop(0, 'rgba(226,240,238,.38)'); gg.addColorStop(1, 'rgba(226,240,238,0)'); c.fillStyle = gg; c.fillRect(0, msy(0) - 40, 720, 700 - msy(0) + 40);
    });
    return info;
  }
  function miniPerson(c, x, y, s, amp, beat, seed, up) {   // top/back-view seated person in the map: shoulders, head, two arms to the desk (no face)
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#2f4750'; c.strokeStyle = 'rgba(190,225,225,.28)'; c.lineWidth = 1.2;
    const lean = amp > .5 ? Math.sin(c.__t * 1.1 + seed) * 1.0 : 0;
    c.beginPath(); c.ellipse(0, -2, 26, 12, 0, 0, 6.3); c.fill(); c.stroke(); c.beginPath(); c.ellipse(lean, -26 - (up ? 3 : 0), 11, 12, 0, 0, 6.3); c.fill(); c.stroke();
    c.strokeStyle = '#2f4750'; c.lineWidth = 7; c.lineCap = 'round'; for (const dx of [-17, 17]) { c.beginPath(); c.moveTo(dx, -6); c.lineTo(dx * .75, -30 - 12 - beat * 3 * (dx < 0 ? 1 : .6)); c.stroke(); }
    c.restore();
  }

  /* ---------- typing gate: fingers keep a rhythm and stop while Natee passes (S02-5), resume after he has sat down (S02-7) ---------- */
  function typingAmp(i, t, dist, resumeT) { // dist = |x_i - x_natee| in world px (or null), resumeT = time the lull ends
    const near = dist == null ? 0 : 1 - Math.min(1, Math.max(0, (dist - 90) / 170));
    const lull = resumeT == null ? 0 : (t < resumeT ? 1 : Math.max(0, 1 - (t - resumeT - i * .35) / .6));
    return Math.max(0, 1 - Math.max(near, lull));
  }
  const typeBeat = (i, t) => { const per = .34 + hh(i * 3.1) * .2, u = (t / per + hh(i * 7.7)) % 1; return Math.max(0, Math.sin(u * 6.28 * 2)) > .3 ? 1 : 0; };   // quantised key taps, irregular per person

  return { C, OL, PLAN, YE, VP, F, AISLE, ZEND, pj, hh, lay, rr, poly, mix, sticky, plant, bin, monitor, exitSign, clockNoNum, cooler, printer, deskItems, staffSil, buildCorridor, buildStrip, buildIslandFront, buildMap, miniPerson, MAP, msy, drawPeople, SW, SH, SG, PT, PB, CLUSTER, NATEE_ZONE, typingAmp, typeBeat };
})();
window.OFFICE = OFFICE;
