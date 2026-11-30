/* NO WAY BUT UP EP.03 — night office set shared by S01 / S02 (scene files only; character + prop modules untouched).
   World = 1080x1920 un-zoomed frame; each shot applies camera(fx,fy,z).  Floor line FY, character scale SC (seated/standing, v7/v8). */
'use strict';
const FY = 1560, SC = 2.6, OL = '#1c2232';
const V = (x, y) => [x, y];
const trem = (a, t, f) => a * (Math.sin(t * (f || 31)) * .6 + Math.sin(t * (f || 31) * 1.7 + 1.3) * .4);   // tremor (px/unit), no light flicker involved
function contactShadow(c, x, fy, w, a) { const g = c.createRadialGradient(x, fy, 4, x, fy, w); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.translate(0, fy); c.scale(1, .16); c.translate(0, -fy); c.fillStyle = g; c.fillRect(x - w, fy - w, w * 2, w * 2); c.restore(); }

/* module drawn offscreen under the current camera, then tinted (source-atop) by ambient + screen light + window rim, composited back in screen space */
function drawLit(c, drawFn, o) {
  o = o || {}; const s = cvs(W, H), g = s.getContext('2d'); g.setTransform(c.getTransform()); drawFn(g);
  const m = cvs(W, H), q = m.getContext('2d'); q.setTransform(c.getTransform()); const BIG = 6000;   // light layer (blend modes), masked back to the figure
  q.globalCompositeOperation = 'source-over'; q.fillStyle = `rgba(${o.amb || '10,18,44'},${o.ambA === undefined ? .30 : o.ambA})`; q.fillRect(-BIG, -BIG, 2 * BIG, 2 * BIG);
  q.globalCompositeOperation = 'screen';
  if (o.light) { const L = o.light, r = q.createRadialGradient(L.x, L.y, 10, L.x, L.y, L.r); r.addColorStop(0, `rgba(${L.col || '120,170,230'},${L.a})`); r.addColorStop(1, `rgba(${L.col || '120,170,230'},0)`); q.fillStyle = r; q.fillRect(-BIG, -BIG, 2 * BIG, 2 * BIG); }
  if (o.rim) { const R = o.rim, r = q.createLinearGradient(R.x0, 0, R.x1, 0); r.addColorStop(0, `rgba(${R.col || '80,120,190'},${R.a})`); r.addColorStop(1, `rgba(${R.col || '80,120,190'},0)`); q.fillStyle = r; q.fillRect(-BIG, -BIG, 2 * BIG, 2 * BIG); }
  q.globalCompositeOperation = 'destination-in'; q.setTransform(1, 0, 0, 1, 0, 0); q.drawImage(s, 0, 0);          // keep light only where the figure is
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.drawImage(m, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(s, 0, 0); c.restore();
}

/* ---------------- static background (cached) ---------------- */
function skyline(g, x0, y0, w, h, seed, warm) {
  let gr = g.createLinearGradient(0, y0, 0, y0 + h); gr.addColorStop(0, '#080d1c'); gr.addColorStop(.55, '#1b2140'); gr.addColorStop(1, warm ? '#5a3a4a' : '#3a3a58'); g.fillStyle = gr; g.fillRect(x0, y0, w, h);
  g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
  for (let i = 0; i < 70; i++) { const px = x0 + hash(seed + i) * w, py = y0 + hash(seed + i * 2 + 1) * h * .55, r = .8 + hash(seed + i + 9) * 1.4; g.fillStyle = `rgba(230,236,255,${.2 + hash(seed + i + 3) * .5})`; g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill(); }   // stars/haze specks
  g.fillStyle = 'rgba(255,150,110,.10)'; g.fillRect(x0, y0 + h * .55, w, h * .45);
  for (let layer = 0; layer < 3; layer++) {   // 3 depth rows of towers, lit windows
    const base = y0 + h - 10, cols = ['#0d1226', '#141a33', '#1d2440'][layer]; let x = x0 - 20; let n = 0;
    while (x < x0 + w) { const bw = 50 + hash(seed + layer * 50 + n) * 90, bh = (90 + layer * -10 + hash(seed + layer * 30 + n * 3) * (240 - layer * 55)) * (h / 800); g.fillStyle = cols; g.fillRect(x, base - bh, bw, bh + 10);
      const wc = Math.floor(bw / 14), wr = Math.floor(bh / 20); for (let a = 0; a < wc; a++) for (let b = 0; b < wr; b++) if (hash(seed + layer * 99 + n * 17 + a * 5 + b * 3) > .62) { const wl = hash(a * 7 + b + n + layer);
        g.fillStyle = wl > .8 ? 'rgba(150,220,255,.75)' : wl > .35 ? 'rgba(255,205,120,.8)' : 'rgba(255,240,200,.7)'; g.fillRect(x + 5 + a * 14, base - bh + 8 + b * 20, 7, 9); }
      x += bw + 4 + hash(n + layer) * 12; n++; }
  }
  g.restore();
}
const _bg = {};
function officeBG() {
  return _bg.office || (_bg.office = layer(-100, -200, 1300, 2300, 1.4, g => {
    let gr = g.createLinearGradient(0, -200, 0, 1500); gr.addColorStop(0, '#0a1019'); gr.addColorStop(1, '#17202f'); g.fillStyle = gr; g.fillRect(-100, -200, 1300, 1720);
    concrete(g, -100, -200, 1300, 1720, 'rgba(0,0,0,0)', 31, 700);
    // ceiling band with fluorescent fixtures: near ones off, far/right ones on (dim, steady)
    g.fillStyle = '#0c121b'; g.fillRect(-100, -200, 1300, 330); g.strokeStyle = 'rgba(70,86,108,.35)'; g.lineWidth = 3; for (let i = -1; i < 6; i++) { g.beginPath(); g.moveTo(i * 260, -200); g.lineTo(i * 260, 130); g.stroke(); } g.beginPath(); g.moveTo(-100, 40); g.lineTo(1200, 40); g.stroke();
    for (let i = 0; i < 4; i++) { const fx = -40 + i * 330, on = i >= 2; g.fillStyle = on ? 'rgba(170,200,225,.32)' : '#151c28'; g.fillRect(fx, 52, 250, 30); g.strokeStyle = on ? 'rgba(210,230,250,.6)' : '#222c3b'; g.lineWidth = 3; g.strokeRect(fx, 52, 250, 30);
      if (on) { const gl = g.createRadialGradient(fx + 125, 70, 8, fx + 125, 70, 230); gl.addColorStop(0, 'rgba(170,210,240,.22)'); gl.addColorStop(1, 'rgba(170,210,240,0)'); g.fillStyle = gl; g.fillRect(fx - 120, -120, 500, 440); } }
    g.fillStyle = '#1a2231'; g.fillRect(-100, 130, 1300, 10);
    // big window (city night)
    const WX = 60, WY = 300, WW = 660, WH = 860; skyline(g, WX, WY, WW, WH, 5, true);
    g.fillStyle = 'rgba(160,200,255,.05)'; g.beginPath(); g.moveTo(WX + 80, WY); g.lineTo(WX + 250, WY); g.lineTo(WX + 60, WY + WH); g.lineTo(WX - 90, WY + WH); g.closePath(); g.fill();   // glass reflection streak
    g.strokeStyle = '#1c2636'; g.lineWidth = 18; g.strokeRect(WX, WY, WW, WH); g.lineWidth = 12; for (const mx of [WX + 220, WX + 440]) { g.beginPath(); g.moveTo(mx, WY); g.lineTo(mx, WY + WH); g.stroke(); } g.beginPath(); g.moveTo(WX, WY + 520); g.lineTo(WX + WW, WY + 520); g.stroke();
    g.strokeStyle = 'rgba(120,150,190,.28)'; g.lineWidth = 3; g.strokeRect(WX + 9, WY + 9, WW - 18, WH - 18);
    g.fillStyle = '#2a3447'; g.fillRect(WX - 24, WY + WH, WW + 48, 22); g.fillStyle = 'rgba(160,190,230,.25)'; g.fillRect(WX - 24, WY + WH, WW + 48, 4);
    // right: fabric partition + pinned notes (no readable text) + wall below window
    gr = g.createLinearGradient(740, 0, 1200, 0); gr.addColorStop(0, '#1e2a3b'); gr.addColorStop(1, '#141c29'); g.fillStyle = gr; g.fillRect(740, 300, 460, 1220);
    g.strokeStyle = 'rgba(90,110,140,.14)'; g.lineWidth = 2; for (let y = 320; y < 1500; y += 14) { g.beginPath(); g.moveTo(740, y); g.lineTo(1200, y); g.stroke(); }
    g.fillStyle = '#2d394c'; g.fillRect(736, 296, 8, 1224);
    const notes = [['#c9b86a', 790, 620, -.06], ['#b9708a', 880, 700, .05], ['#6aa0b9', 980, 600, .03], ['#d8d1b0', 1060, 740, -.04]]; for (const [col, nx, ny, r] of notes) { g.save(); g.translate(nx, ny); g.rotate(r); g.fillStyle = col; g.globalAlpha = .55; g.fillRect(-26, -26, 54, 54); g.globalAlpha = 1; g.strokeStyle = 'rgba(20,24,34,.4)'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-18, -14 + k * 11); g.lineTo(18 - k * 3, -14 + k * 11); g.stroke(); } g.restore(); }
    // distant desk row (blurred, low contrast, one standby LED each)
    g.save(); g.filter = 'blur(5px)'; for (let i = 0; i < 3; i++) { const dx = 780 + i * 160; g.fillStyle = '#0d141f'; g.fillRect(dx, 1010, 120, 80); g.fillStyle = '#151e2c'; g.fillRect(dx - 10, 1090, 140, 14); g.fillStyle = 'rgba(120,190,255,.5)'; g.fillRect(dx + 56, 1070, 4, 3); } g.restore();
    // floor (dark carpet tiles + window glow) and skirting
    g.fillStyle = '#242c37'; g.fillRect(-100, 1500, 1300, 24); g.fillStyle = '#18202b'; g.fillRect(-100, 1496, 1300, 5);
    gr = g.createLinearGradient(0, 1524, 0, 2100); gr.addColorStop(0, '#1b222c'); gr.addColorStop(1, '#0d1219'); g.fillStyle = gr; g.fillRect(-100, 1524, 1300, 700);
    g.strokeStyle = 'rgba(60,76,98,.35)'; g.lineWidth = 2.5; for (let i = -6; i < 14; i++) { g.beginPath(); g.moveTo(540 + i * 110, 1524); g.lineTo(540 + i * 330, 2200); g.stroke(); } for (let k = 1; k < 5; k++) { const y = 1524 + 60 * k * k / 1.4; g.beginPath(); g.moveTo(-100, y); g.lineTo(1200, y); g.stroke(); }
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(90,120,180,.07)'; g.beginPath(); g.moveTo(80, 1524); g.lineTo(700, 1524); g.lineTo(960, 2150); g.lineTo(-120, 2150); g.closePath(); g.fill(); g.restore();
  }));
}

/* ---------------- live props ---------------- */
function wallClock(c, x, y, r, t) {   // 02:40, second hand ticking once per second (no light change)
  c.save(); c.translate(x, y); c.fillStyle = '#10161f'; c.beginPath(); c.arc(0, 0, r * 1.08, 0, TAU); c.fill(); c.fillStyle = '#d7dde4'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = OL; c.lineWidth = r * .045; c.stroke();
  const sh = c.createRadialGradient(-r * .3, -r * .3, r * .1, 0, 0, r); sh.addColorStop(0, 'rgba(255,255,255,.35)'); sh.addColorStop(1, 'rgba(30,40,60,.25)'); c.fillStyle = sh; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  c.strokeStyle = '#2a3140'; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, big = i % 5 === 0; c.lineWidth = r * (big ? .045 : .018); c.beginPath(); c.moveTo(Math.sin(a) * r * (big ? .8 : .88), -Math.cos(a) * r * (big ? .8 : .88)); c.lineTo(Math.sin(a) * r * .94, -Math.cos(a) * r * .94); c.stroke(); }
  const hand = (ang, len, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(-Math.sin(ang) * len * .12, Math.cos(ang) * len * .12); c.lineTo(Math.sin(ang) * len, -Math.cos(ang) * len); c.stroke(); };
  hand((2 + 40 / 60) / 12 * TAU, r * .5, r * .075, '#1c2232'); hand(40 / 60 * TAU, r * .76, r * .05, '#1c2232'); hand(Math.floor(t) % 60 / 60 * TAU, r * .82, r * .018, '#b3402f');
  c.fillStyle = '#1c2232'; c.beginPath(); c.arc(0, 0, r * .05, 0, TAU); c.fill(); c.restore();
}

/* skewed screen: maps local (0..lw, 0..lh) onto quad A(top-left) B(top-right) D(bottom-left) */
function onQuad(c, A, B, D, lw, lh, fn) { c.save(); c.transform((B[0] - A[0]) / lw, (B[1] - A[1]) / lw, (D[0] - A[0]) / lh, (D[1] - A[1]) / lh, A[0], A[1]); fn(c); c.restore(); }
const SCR = { A: V(872, 948), B: V(1006, 930), D: V(872, 1176), lw: 420, lh: 330 };   // laptop screen quad (world); local content size 420x330
function screenDoc(g, t, blur) {   // brightly lit document/spreadsheet, unreadable grey bars (EN/TH text not needed)
  g.fillStyle = '#e8eff8'; g.fillRect(0, 0, 420, 330); g.fillStyle = '#2c4f86'; g.fillRect(0, 0, 420, 34); g.fillStyle = '#c3d0e2'; g.fillRect(0, 34, 70, 296);
  for (let i = 0; i < 12; i++) { g.fillStyle = i % 4 === 0 ? '#3b5f94' : '#6d7f99'; g.fillRect(84, 52 + i * 22, i % 4 === 0 ? 120 : 250 - hash(i) * 90, i % 4 === 0 ? 11 : 8); }
  for (let i = 0; i < 4; i++) { g.fillStyle = ['#d98a5a', '#5aa2d9', '#8cc29a', '#d9c25a'][i]; g.fillRect(300 + (i % 2) * 52, 60 + Math.floor(i / 2) * 60, 40, 44); }
  g.fillStyle = '#1d2433'; g.fillRect(370, 8, 40, 18);
}
function laptop(c, o) {
  o = o || {}; const t = o.t || 0, glow = o.glow === undefined ? 1 : o.glow;
  c.save(); c.translate(756, 1212); c.scale(.66, .66); c.translate(-756, -1212);   // real laptop size next to a 325-unit person
  // base slab: top face (parallelogram, depth toward the camera) + front lip
  c.save(); c.lineJoin = 'round';
  c.fillStyle = '#6d7684'; c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.moveTo(640, 1206); c.lineTo(872, 1206); c.lineTo(904, 1166); c.lineTo(672, 1166); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#3f4855'; c.beginPath(); c.moveTo(640, 1206); c.lineTo(872, 1206); c.lineTo(872, 1216); c.lineTo(640, 1216); c.closePath(); c.fill(); c.stroke();
  // keys (2 rows x 14, skewed), touchpad
  for (let r = 0; r < 4; r++) for (let k = 0; k < 14; k++) { const u0 = k / 14, u1 = (k + .86) / 14, v0 = .1 + r * .2, v1 = v0 + .16, P = (u, v) => [lerp(656, 884, u) - (1 - v) * 0 + (v) * 0 + (1 - v) * 24 * 0, 0]; const X = (u, v) => 650 + u * 232 + (1 - v) * 32 * -1 * -1 - 0; const pt = (u, v) => [650 + u * 222 + (1 - v) * 28 + 0, 1202 - v * 34]; const a = pt(u0, v0), b = pt(u1, v0), cc = pt(u1, v1), d = pt(u0, v1);
    c.fillStyle = '#2a313c'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(cc[0], cc[1]); c.lineTo(d[0], d[1]); c.closePath(); c.fill(); c.fillStyle = 'rgba(160,200,255,.20)'; c.fillRect(d[0], d[1], Math.max(1, b[0] - a[0]), 1.4); }
  c.restore();
  // screen: dark bezel quad + glowing content
  const A = SCR.A, B = SCR.B, D = SCR.D, Cq = [B[0] + D[0] - A[0], B[1] + D[1] - A[1]];
  if (glow > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(940, 1060, 20, 940, 1060, 520); g.addColorStop(0, `rgba(150,200,255,${.30 * glow})`); g.addColorStop(1, 'rgba(150,200,255,0)'); c.fillStyle = g; c.fillRect(300, 560, 1000, 1000); c.restore(); }
  c.fillStyle = '#12161d'; c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.moveTo(A[0] - 8, A[1] - 14); c.lineTo(B[0] + 8, B[1] - 14); c.lineTo(Cq[0] + 8, Cq[1] + 8); c.lineTo(D[0] - 8, D[1] + 8); c.closePath(); c.fill(); c.stroke();
  onQuad(c, A, B, D, SCR.lw, SCR.lh, g => { if (o.screen) o.screen(g, t); else screenDoc(g, t); });
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(A[0] + 50, A[1] - 3); c.lineTo(D[0] + 20, D[1]); c.lineTo(D[0], D[1]); c.closePath(); c.fill(); c.restore();
  c.restore();
}

function deskBack(c) {   // desk top (surface band), front edge, under-desk darkness, legs.  Drawn BEFORE the person / items.
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = '#0a0e15'; c.fillRect(560, 1262, 700, 300);                                 // under the desk (dark)
  c.fillStyle = '#1a212c'; c.fillRect(1060, 1262, 160, 300); c.strokeStyle = OL; c.lineWidth = 4; c.strokeRect(1060, 1262, 160, 300); for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(100,120,150,.3)'; c.strokeRect(1072, 1274 + i * 96, 136, 84); c.fillStyle = '#5a6678'; c.fillRect(1124, 1300 + i * 96, 32, 6); }   // drawer pedestal
  c.fillStyle = '#26303e'; c.fillRect(556, 1262, 14, 300); c.fillStyle = OL; c.fillRect(552, 1262, 4, 300);                   // near leg
  let g = c.createLinearGradient(0, 1150, 0, 1222); g.addColorStop(0, '#6b7686'); g.addColorStop(1, '#4b5666'); c.fillStyle = g; c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.moveTo(520, 1222); c.lineTo(1260, 1222); c.lineTo(1260, 1150); c.lineTo(556, 1150); c.closePath(); c.fill(); c.stroke();   // top surface
  c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 2; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(560 + i * 110, 1224); c.lineTo(590 + i * 110, 1150); c.stroke(); }
  g = c.createLinearGradient(0, 1222, 0, 1264); g.addColorStop(0, '#39434f'); g.addColorStop(1, '#232b36'); c.fillStyle = g; c.beginPath(); c.moveTo(520, 1222); c.lineTo(1260, 1222); c.lineTo(1260, 1264); c.lineTo(520, 1264); c.closePath(); c.fill(); c.stroke();                // front edge
  c.fillStyle = 'rgba(150,200,255,.14)'; c.fillRect(522, 1224, 736, 3);
  c.restore();
}
function cup(c, x, y, s, o) {   // paper/plastic cup standing (x,y = base centre)
  o = o || {}; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.fillStyle = o.col || '#e9e3d4'; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.moveTo(-17, -52); c.lineTo(17, -52); c.lineTo(12, 0); c.lineTo(-12, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = o.band || '#a3563c'; c.beginPath(); c.moveTo(-15.6, -38); c.lineTo(15.6, -38); c.lineTo(13.6, -18); c.lineTo(-13.6, -18); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-14, -50, 4, 46);
  c.fillStyle = '#2a1f1a'; c.beginPath(); c.ellipse(0, -52, 17, 4.4, 0, 0, TAU); c.fill(); c.stroke(); if (o.stain) { c.strokeStyle = 'rgba(70,40,25,.55)'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -52, 14, 3, 0, .1, 3); c.stroke(); } c.restore();
}
function noodleCup(c, x, y, s) {   // empty instant-noodle cup, curled lid, fork
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = OL; c.lineWidth = 3;
  c.fillStyle = '#d65a3e'; c.beginPath(); c.moveTo(-30, -62); c.lineTo(30, -62); c.lineTo(22, 0); c.lineTo(-22, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f2d36a'; c.beginPath(); c.moveTo(-27, -44); c.lineTo(27, -44); c.lineTo(24.6, -22); c.lineTo(-24.6, -22); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-26, -60, 5, 56);
  c.fillStyle = '#3a2a22'; c.beginPath(); c.ellipse(0, -62, 30, 7, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(200,150,70,.7)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(-16 + i * 6.4, -62 + (i % 2) * 2, 3.4, 1.4, .3 * i, 0, TAU); c.fill(); }
  c.fillStyle = '#e9e3d4'; c.beginPath(); c.moveTo(14, -66); c.quadraticCurveTo(44, -92, 52, -52); c.quadraticCurveTo(34, -72, 20, -60); c.closePath(); c.fill(); c.stroke();   // curled lid
  c.strokeStyle = '#aeb6c2'; c.lineWidth = 4; c.beginPath(); c.moveTo(-6, -64); c.lineTo(-22, -100); c.stroke(); c.restore();
}
function papers(c, x, y, s) {   // paper pile with a few loose sheets (grey bars = text)
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = OL; c.lineWidth = 3;
  const sheet = (dx, dy, r, w, h, col) => { c.save(); c.translate(dx, dy); c.rotate(r); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, -4); c.lineTo(w + 6, h - 6); c.lineTo(6, h); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = 'rgba(70,80,100,.45)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(14, 14 + i * 9); c.lineTo(w - 6 - (i % 3) * 10, 12 + i * 9); c.stroke(); } c.strokeStyle = OL; c.lineWidth = 3; c.restore(); };
  sheet(-30, -10, -.05, 120, 40, '#dcd7c9'); sheet(-20, -22, .04, 118, 40, '#e7e3d6'); sheet(0, -32, -.09, 112, 38, '#d3d9e2'); sheet(20, -42, .08, 104, 36, '#ece8dc'); c.restore();
}
