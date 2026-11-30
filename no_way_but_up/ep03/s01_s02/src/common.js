/* NO WAY BUT UP EP.03 — S05/S06 shared helpers (scene files only; character modules untouched).
   Canvas = 1080x1920 (rendered at full size, no upscale). World coordinates = screen coordinates of the un-zoomed frame;
   each shot applies camera(fx,fy,z). */
'use strict';
const W = 1080, H = 1920, TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const FONT = 'Loma,"Noto Sans Thai","Leelawadee UI",Tahoma,sans-serif';
const N7 = NATEE7, P7 = NATEE7P, B8 = NATEE8BODY;
const SUBCOL = { inner: '#FF9A7A', narr: '#6EC1FF', nurse: '#8ED1C6', natee: '#FFFFFF', mom: '#F4C27A', guard: '#B8B8C8' };

const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/* cached layer: world rect (x0,y0,w,h) rasterised at k x; drawn back at world size */
function layer(x0, y0, w, h, k, fn) { const c = cvs(Math.ceil(w * k), Math.ceil(h * k)), g = c.getContext('2d'); g.scale(k, k); g.translate(-x0, -y0); g.lineJoin = 'round'; g.lineCap = 'round'; fn(g); return { c, x0, y0, w, h, draw(ctx) { ctx.drawImage(c, x0, y0, w, h); } }; }

/* camera: focus (fx,fy) -> frame centre, zoom z */
function camera(c, fx, fy, z) { c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-fx, -fy); }

/* ---- hospital gown override (module untouched: COL is mutated only inside this page) ---- */
function setGown() { const C = N7.COL; C.shirt = '#b9d9ee'; C.shirtSh = '#94bad6'; C.shirtHi = '#d8ecf8'; C.shirtLn = '#6f95b3'; C.pants = '#a6c6df'; C.pantsF = '#98b8d2'; C.pantsSh = '#7f9fba'; C.pantsHi = '#c3dbee'; }
function setShirt() { const C = N7.COL; C.shirt = '#aacdea'; C.shirtSh = '#86aed3'; C.shirtHi = '#c9e1f4'; C.shirtLn = '#5d84a6'; C.pants = '#2b3142'; C.pantsF = '#222737'; C.pantsSh = '#1b1f2c'; C.pantsHi = '#414a61'; }

/* ---- draw Natee (v7 or v8) ---- */
function nat(c, ver, x, fy, sc, st) { if (ver === 8) B8.drawPoseF(c, x, fy, sc, st, {}); else N7.draw(c, x, fy, sc, st); }
/* joint world position from the v7 rig (same x,fy as the draw call) */
function joint(st, name, x, fy, sc) { const s = N7.rig(st); return N7.toWorld(s, s[name], x, fy, sc); }
/* gauze wrap on a forearm (overlay, after the body is drawn) */
function gauze(c, st, x, fy, sc, side) {
  const a = joint(st, 'el' + side, x, fy, sc), b = joint(st, 'wr' + side, x, fy, sc), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, hw = 10.5 * sc;
  const p0 = .18, p1 = .78, seg = (p, w) => [[a[0] + dx * p + nx * w, a[1] + dy * p + ny * w], [a[0] + dx * p - nx * w, a[1] + dy * p - ny * w]];
  c.save(); c.lineJoin = 'round'; const A = seg(p0, hw), Bq = seg(p1, hw * .93);
  c.beginPath(); c.moveTo(A[0][0], A[0][1]); c.lineTo(Bq[0][0], Bq[0][1]); c.lineTo(Bq[1][0], Bq[1][1]); c.lineTo(A[1][0], A[1][1]); c.closePath();
  c.fillStyle = '#f4f1ea'; c.fill(); c.strokeStyle = '#1c2232'; c.lineWidth = 2.2 * sc * .8; c.stroke();
  c.strokeStyle = 'rgba(150,140,125,.55)'; c.lineWidth = Math.max(1, .7 * sc);
  for (let i = 1; i < 5; i++) { const p = lerp(p0, p1, i / 5), q = seg(p, hw * .98); c.beginPath(); c.moveTo(q[0][0] + dx * .02, q[0][1] + dy * .02); c.lineTo(q[1][0] - dx * .02, q[1][1] - dy * .02); c.stroke(); }
  c.restore();
}

/* ---- silhouette of a drawn character (single colour) for cast shadows ---- */
let _sil = null;
function silhouette(drawFn, col) { if (!_sil) _sil = cvs(W, H); const g = _sil.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); drawFn(g); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; return _sil; }

/* ---- generic person silhouette (supporting cast: flat fill, no face). h = standing height px. kind: 'nurse' | 'worker' ---- */
function personSil(c, x, fy, h, o) {
  o = o || {}; const col = o.col || '#10151f', ph = o.run || 0, dir = o.dir || 1, u = h / 100; c.save(); c.translate(x, fy); c.scale(dir, 1); c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
  const hipY = -46 * u, shY = -80 * u, sw = Math.sin(ph) * 14 * u;
  c.lineWidth = 8 * u; c.beginPath(); c.moveTo(-3 * u, hipY); c.lineTo(-3 * u + sw, hipY + 24 * u); c.lineTo(-3 * u + sw * 1.3, 0); c.moveTo(3 * u, hipY); c.lineTo(3 * u - sw, hipY + 24 * u); c.lineTo(3 * u - sw * 1.2, 0); c.stroke();
  c.beginPath(); if (o.kind === 'nurse') { c.moveTo(-10 * u, shY); c.lineTo(10 * u, shY); c.lineTo(13 * u, hipY + 14 * u); c.lineTo(-13 * u, hipY + 14 * u); } else { c.moveTo(-10 * u, shY); c.lineTo(10 * u, shY); c.lineTo(9 * u, hipY + 4 * u); c.lineTo(-9 * u, hipY + 4 * u); } c.closePath(); c.fill();
  c.lineWidth = 6 * u; c.beginPath(); c.moveTo(-9 * u, shY + 3 * u); c.lineTo(-12 * u - sw * .3, shY + 24 * u); c.moveTo(9 * u, shY + 3 * u); c.lineTo(12 * u + sw * .3, shY + 24 * u); c.stroke();
  c.beginPath(); c.ellipse((o.turn || 0) * 3 * u, -91 * u, 7.4 * u, 8.6 * u, 0, 0, TAU); c.fill(); c.fillRect(-2.5 * u, -86 * u, 5 * u, 7 * u);
  if (o.kind === 'nurse') { c.beginPath(); c.ellipse(-4 * u, -99 * u, 6 * u, 4 * u, 0, 0, TAU); c.fill(); }
  c.restore();
}

/* ---- subtitle (embedded). text, colour, local start/end; y band .668-.746 of the frame ---- */
function drawSub(c, text, col, t, t0, t1, o) {
  /* EP.02 engine caption style (drawCaption): 800 50px, black stroke fs*.24, round join, y=H*.72, pop-in .9->1 over .16 s, shrink to 82% width; no speaker label; fill = speaker colour */
  if (t < t0 || t >= t1) return; const a = t - t0, pop = .9 + .1 * (1 - Math.pow(1 - clamp(a / .16), 3)), yc = H * .72;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); let fs = 50; c.font = `800 ${fs}px ${FONT}`; const mw = c.measureText(text).width; if (mw > W * .82) { fs = Math.floor(fs * W * .82 / mw); c.font = `800 ${fs}px ${FONT}`; }
  c.translate(W / 2, yc); c.scale(pop, pop); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = fs * .24; c.strokeStyle = '#000'; c.strokeText(text, 0, 0); c.fillStyle = col; c.fillText(text, 0, 0); c.restore();
}

/* ---- full-frame overlays ---- */
let _vig = null;
function vignette(c, a) { if (!_vig) { _vig = cvs(W, H); const g = _vig.getContext('2d'), r = g.createRadialGradient(W / 2, H * .46, H * .28, W / 2, H * .5, H * .78); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = r; g.fillRect(0, 0, W, H); }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(_vig, 0, 0); c.restore(); }
/* neon: slow, <=0.5 Hz, depth <=4% (spec: <=0.6 Hz, <=5%) */
const neon = t => 1 - .04 * (.5 - .5 * Math.cos(TAU * .45 * t));

/* ---- concrete noise (seeded) ---- */
function concrete(g, x, y, w, h, base, seed, n) {
  g.fillStyle = base; g.fillRect(x, y, w, h);
  for (let i = 0; i < n; i++) { const px = x + hash(seed + i * 1.7) * w, py = y + hash(seed + i * 2.3 + 9) * h, r = .6 + hash(seed + i * 3.1) * 2.4, d = hash(seed + i * .9) > .5;
    g.fillStyle = d ? 'rgba(20,28,34,' + (.05 + hash(i + seed) * .12) + ')' : 'rgba(210,225,235,' + (.04 + hash(i + seed + 5) * .08) + ')'; g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill(); }
}
