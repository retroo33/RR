/* NO WAY BUT UP EP.03 — S06 "เช้าวันถัดไป" (25.0 s) — silent picture, embedded subtitles.
   Shots (scene seconds): 0 / 4 / 9 / 13 / 18 / 22.  Nurse sub 4.3–7.15 (small) · inner-voice sub "ยังไม่พอ" 15.0–16.31 · lift ding 18.0 (SFX in the mix) · end-card 22.0–25.0.
   Models: v8 = walk (back / profile), stand 3/4 · original shirt + gauze (override of nothing: COL default restored by setShirt()). Supporting cast = flat silhouettes only. */
const DUR = 25.0, SHOTS = [0, 4, 9, 13, 18, 22, 25];
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
setShirt();
const V = (x, y) => [x, y];
const GOLD = 'rgba(255,214,140,';

/* ---------- helpers ---------- */
function rim(c, drawFn, a, x0, x1, col) {   // warm rim/back light: the module drawn offscreen, tinted from the lit side (source-atop), then composited
  const s = cvs(W, H), g = s.getContext('2d'); drawFn(g); g.globalCompositeOperation = 'source-atop'; const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, col.replace('A', '0')); gr.addColorStop(1, col.replace('A', String(a))); g.fillStyle = gr; g.fillRect(0, 0, W, H); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(s, 0, 0); c.restore();
}
function dustMotes(c, t, n, x0, y0, w, h, a, seed) {
  for (let i = 0; i < n; i++) { const r = hash(i * 5 + seed), px = x0 + ((r * w + t * (8 + 14 * hash(i + 2)) + Math.sin(t * .6 + i) * 20) % w + w) % w, py = y0 + ((hash(i * 3 + seed + 1) * h - t * (6 + 10 * hash(i + 6))) % h + h) % h, rad = 1.6 + 3 * hash(i + 9);
    c.fillStyle = GOLD + (a * (.4 + .6 * hash(i + 4))) + ')'; c.beginPath(); c.arc(px, py, rad, 0, TAU); c.fill(); }
}
function glassDoor(c, x, y, w, h, off, tint) {   // one glass sliding panel (aluminium frame)
  c.fillStyle = tint; c.fillRect(x + off, y, w, h); c.strokeStyle = '#8f9aa3'; c.lineWidth = 12; c.strokeRect(x + off + 6, y + 6, w - 12, h - 12); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + off + 40, y + h * .1); c.lineTo(x + off + w * .5, y + h * .9); c.stroke();
}
const shirtWalk = (th, A, lift, sway) => {   // profile walk (legs from ankle targets), same recipe as S05 shot 1
  const leg = (o, off) => V(o + A * Math.sin(th + off), 153 - lift * Math.max(0, Math.cos(th + off))), s = Math.sin(th);
  return Object.assign(P7.pose('stand'), { prof: 1, hprof: 1, dir: 1, lean: .02 + sway * .02 * s, hipH: 160 - 2 * Math.abs(Math.cos(th)), headTilt: .02, fNw: leg(-6, 0), fFw: leg(8, Math.PI), kneePrefN: V(1, -.3), kneePrefF: V(1, -.3), E: 'resolute', shAN: 4 + 16 * s, elAN: 12, wrAN: -4, shAF: -4 - 12 * s, elAF: 10, wrAF: 4 });
};

/* ================= shot 1 (B, 4 s): golden light, empty bed ================= */
let BEDO = null;
function shot1(c, u) {
  const z = 1 + .06 * ss(0, 4, u); c.save(); camera(c, 540, 980, z);
  const BGc = BGcache('room', 1060, 1760, g => {   // static room
    let gr = g.createLinearGradient(0, 0, 0, 1500); gr.addColorStop(0, '#d9c7a0'); gr.addColorStop(1, '#c9b48c'); g.fillStyle = gr; g.fillRect(-100, -200, 1300, 1700);
    concrete(g, -100, -200, 1300, 1700, 'rgba(0,0,0,0)', 17, 3000);
    g.fillStyle = '#b99f78'; g.fillRect(-100, 1030, 1300, 470); g.fillStyle = '#a98f68'; g.fillRect(-100, 1026, 1300, 8);   // wall paint dado
    gr = g.createLinearGradient(0, 1500, 0, 2100); gr.addColorStop(0, '#a99a84'); gr.addColorStop(1, '#6f6455'); g.fillStyle = gr; g.fillRect(-100, 1500, 1300, 700);
    g.strokeStyle = 'rgba(60,50,40,.35)'; g.lineWidth = 3; for (let i = -4; i < 12; i++) { g.beginPath(); g.moveTo(540 + i * 120, 1500); g.lineTo(540 + i * 260, 2100); g.stroke(); } g.fillStyle = '#7a6a54'; g.fillRect(-100, 1470, 1300, 30);   // vinyl floor + skirting
    // window (left): sky, far trees, frame
    const WX = 50, WY = 230, WW = 400, WH = 640; gr = g.createLinearGradient(0, WY, 0, WY + WH); gr.addColorStop(0, '#ffe9b8'); gr.addColorStop(.6, '#ffd9a0'); gr.addColorStop(1, '#f4c98a'); g.fillStyle = gr; g.fillRect(WX, WY, WW, WH);
    g.fillStyle = 'rgba(120,110,70,.5)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(WX + 30 + i * 46, WY + WH - 40 + hash(i) * 30, 50 + hash(i + 3) * 30, 0, TAU); g.fill(); }
    g.strokeStyle = '#efe3c8'; g.lineWidth = 16; g.strokeRect(WX, WY, WW, WH); g.lineWidth = 10; g.beginPath(); g.moveTo(WX + WW / 2, WY); g.lineTo(WX + WW / 2, WY + WH); g.moveTo(WX, WY + WH * .45); g.lineTo(WX + WW, WY + WH * .45); g.stroke(); g.fillStyle = '#e4d6b8'; g.fillRect(WX - 20, WY + WH, WW + 40, 18);
    // curtain rail + folded curtain, pull-cord box, wall socket, door at the right
    g.fillStyle = '#e9dcc0'; g.fillRect(WX - 40, WY - 30, WW + 80, 12); g.fillStyle = 'rgba(210,190,150,.9)'; g.beginPath(); g.moveTo(WX - 40, WY - 18); g.lineTo(WX + 70, WY - 18); g.lineTo(WX + 40, WY + WH * .8); g.lineTo(WX - 40, WY + WH * .85); g.closePath(); g.fill(); g.strokeStyle = 'rgba(120,100,70,.4)'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(WX - 30 + i * 18, WY - 18); g.lineTo(WX - 30 + i * 12, WY + WH * .82); g.stroke(); }
    g.fillStyle = '#c8b690'; rr(g, 800, 560, 230, 910, 6); g.fill(); g.strokeStyle = '#8f7e5e'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#9a8a6a'; g.fillRect(820, 590, 190, 120); g.fillStyle = '#d9d0b8'; g.fillRect(820, 590, 190, 120); g.fillStyle = 'rgba(140,170,170,.55)'; g.fillRect(826, 596, 178, 108);
  });
  BGc.draw(c);
  // floor light shafts from the window: skewed parallelograms (gold, additive), slow drift
  c.save(); c.globalCompositeOperation = 'lighter'; const dr = Math.sin(u * .5) * 8;
  for (let i = 0; i < 2; i++) { c.fillStyle = GOLD + (.22 - i * .06) + ')'; c.beginPath(); const bx = 90 + i * 220 + dr; c.moveTo(bx, 1500); c.lineTo(bx + 190, 1500); c.lineTo(bx + 560, 2000); c.lineTo(bx + 330, 2000); c.closePath(); c.fill(); }
  c.fillStyle = GOLD + '.10)'; c.beginPath(); c.moveTo(60, 240); c.lineTo(460, 240); c.lineTo(990, 1010); c.lineTo(560, 1100); c.closePath(); c.fill(); c.restore();
  // bed (fw +1: head on the left under the window light), empty; blanket bunched; IV hangs loose
  const sc = 2.1, bx = 620, by = 1430; if (!BEDO) BEDO = NWBU_PROPS.hospitalBed({ fw: 1, blanket: true, blanketCol: '#bfd5e2', sheet: '#f1ede2', iv: true, ivLevel: .35, headAngle: .2 });
  BEDO.draw(c, bx, by, sc, 'back');
  // crumpled blanket (bunched mounds + folds) over the middle of the mattress
  const mt = by - 118 * sc; c.save(); c.fillStyle = '#b6cfdf'; c.strokeStyle = '#1c2232'; c.lineWidth = 4; c.beginPath(); c.moveTo(bx - 70 * sc, mt + 8); c.bezierCurveTo(bx - 50 * sc, mt - 46 * sc, bx + 10 * sc, mt - 52 * sc, bx + 60 * sc, mt - 30 * sc); c.bezierCurveTo(bx + 110 * sc, mt - 38 * sc, bx + 150 * sc, mt - 8 * sc, bx + 160 * sc, mt + 8); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(70,100,125,.55)'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(bx - 40 * sc + i * 30 * sc, mt + 4); c.quadraticCurveTo(bx - 30 * sc + i * 30 * sc, mt - 26 * sc, bx - 10 * sc + i * 32 * sc, mt - 22 * sc + hash(i) * 8 * sc); c.stroke(); } c.restore();
  BEDO.draw(c, bx, by, sc, 'front', {}); BEDO.draw(c, bx, by, sc, 'iv', { ivTo: [bx - 60 * sc, mt + 120 + 14 * Math.sin(u * 1.1)] });
  c.restore();
  // warm bloom + dust in the beam + vignette
  c.save(); c.globalCompositeOperation = 'lighter'; const gl = c.createRadialGradient(250, 520, 40, 250, 560, 900); gl.addColorStop(0, GOLD + '.34)'); gl.addColorStop(1, GOLD + '0)'); c.fillStyle = gl; c.fillRect(0, 0, W, H); c.restore();
  dustMotes(c, u, 40, 120, 300, 620, 1100, .6, 4); vignette(c, .55);
}
const _bgc = {};
function BGcache(key, w, h, fn) { return _bgc[key] || (_bgc[key] = layer(-100, -200, 1300, 2300, 1.1, fn)); }

/* ================= shot 2 (B, 5 s): lobby, Natee walks out (back), tiny nurse runs after him ================= */
function lobbyBG() {
  return BGcache('lobby', 0, 0, g => {
    const VX = 540, VY = 830; let gr = g.createLinearGradient(0, VY - 700, 0, VY); gr.addColorStop(0, '#cfc9bb'); gr.addColorStop(1, '#e8e2d2'); g.fillStyle = gr; g.fillRect(-100, -200, 1300, 2300);
    // ceiling (trapezoid) with light panels
    g.fillStyle = '#dcd6c6'; g.beginPath(); g.moveTo(-100, -200); g.lineTo(1180, -200); g.lineTo(VX + 230, VY - 190); g.lineTo(VX - 230, VY - 190); g.closePath(); g.fill();
    for (let i = 0; i < 6; i++) { const k = Math.pow(.62, i), y = VY - 190 - (VY - 190 + 200) * k * .5, w = 380 * k, h = 90 * k * .5; g.fillStyle = '#fff7e6'; g.fillRect(VX - w / 2, y, w, h + 6); g.strokeStyle = 'rgba(80,70,50,.4)'; g.lineWidth = 2; g.strokeRect(VX - w / 2, y, w, h + 6); }
    // side walls
    g.fillStyle = '#c9c1ac'; g.beginPath(); g.moveTo(-100, -200); g.lineTo(VX - 230, VY - 190); g.lineTo(VX - 230, VY + 150); g.lineTo(-100, 1700); g.closePath(); g.fill();
    g.fillStyle = '#d3ccb8'; g.beginPath(); g.moveTo(1180, -200); g.lineTo(VX + 230, VY - 190); g.lineTo(VX + 230, VY + 150); g.lineTo(1180, 1700); g.closePath(); g.fill();
    for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const k = Math.pow(.6, i), x = VX + sd * (230 + 650 * k), top = VY - 190 - (VY + 100) * k * 0, w = 70 * k; g.fillStyle = '#b9b19c'; g.fillRect(x - w / 2, VY - 190 - 400 * k * 1.0, w, 600 * k + 400 * k); }
    // far glass entrance: blown-out daylight with tree silhouettes
    g.fillStyle = '#fffdf3'; g.fillRect(VX - 230, VY - 190, 460, 340); g.fillStyle = 'rgba(170,185,150,.5)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(VX - 190 + i * 76, VY + 70 + hash(i) * 20, 40 + hash(i + 2) * 22, 0, TAU); g.fill(); }
    g.strokeStyle = '#9aa2aa'; g.lineWidth = 7; g.strokeRect(VX - 230, VY - 190, 460, 340); g.beginPath(); g.moveTo(VX, VY - 190); g.lineTo(VX, VY + 150); g.stroke();
    // floor: glossy tile with converging joints and a long reflection of the entrance light
    gr = g.createLinearGradient(0, VY + 150, 0, 2100); gr.addColorStop(0, '#cfc7b4'); gr.addColorStop(1, '#948a76'); g.fillStyle = gr; g.beginPath(); g.moveTo(-100, 1700); g.lineTo(VX - 230, VY + 150); g.lineTo(VX + 230, VY + 150); g.lineTo(1180, 1700); g.lineTo(1180, 2100); g.lineTo(-100, 2100); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(70,60,45,.3)'; g.lineWidth = 2.5; for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(VX + i * 48, VY + 150); g.lineTo(VX + i * 330, 2100); g.stroke(); } for (let j = 1; j < 9; j++) { const y = VY + 150 + (2100 - VY - 150) * Math.pow(j / 9, 1.7); g.beginPath(); g.moveTo(-100, y); g.lineTo(1180, y); g.stroke(); }
    g.fillStyle = 'rgba(255,250,225,.38)'; g.beginPath(); g.moveTo(VX - 140, VY + 150); g.lineTo(VX + 140, VY + 150); g.lineTo(VX + 330, 2100); g.lineTo(VX - 330, 2100); g.closePath(); g.fill();
    // reception desk (left, near): dark counter block + lamp, no readable text
    g.fillStyle = '#7a6a54'; g.beginPath(); g.moveTo(-100, 1000); g.lineTo(330, 1030); g.lineTo(330, 1700); g.lineTo(-100, 1900); g.closePath(); g.fill(); g.fillStyle = '#a59272'; g.beginPath(); g.moveTo(-100, 1000); g.lineTo(330, 1030); g.lineTo(330, 1060); g.lineTo(-100, 1034); g.closePath(); g.fill();
    // waiting chairs row (right)
    for (let i = 0; i < 4; i++) { const k = Math.pow(.78, i), x = 760 + i * 70 * k, y = 1230 - i * 18, w = 150 * k; g.fillStyle = '#5f7f96'; rr(g, x, y - 90 * k, w, 80 * k, 8); g.fill(); g.fillStyle = '#4c677a'; rr(g, x, y - 10 * k, w, 24 * k, 6); g.fill(); }
  });
}
function shot2(c, u) {
  const th = TAU * .8 * u * .52, z = 1 + .06 * ss(0, 5, u); c.save(); camera(c, 540, 980, z); lobbyBG().draw(c);
  // nurse: far, small, running toward him from the left corridor (flat silhouette, small)
  const nx = lerp(250, 380, ss(0, 5, u)), nyy = 1075 + 40 * ss(0, 5, u); personSil(c, nx, nyy, lerp(190, 240, ss(0, 5, u)), { kind: 'nurse', run: u * 11, dir: 1, col: '#3b3a44' });
  // Natee from behind, walking toward the entrance (v8 back view)
  const sc = 2.35, fy = 1640, ph = u * 1.7, k = Math.sin(TAU * ph) > 0 ? 1 : 0, st = Object.assign(P7.pose('walkBack', { k }), { E: 'resolute', hipH: 160 - 2 * Math.abs(Math.sin(TAU * ph)) }), x = 540 + 8 * Math.sin(u * 1.2);
  // soft contact + long reflection on the glossy floor
  c.save(); c.globalAlpha = .08; c.translate(x, fy); c.scale(1, -.2); c.translate(-x, -fy); nat(c, 8, x, fy, sc, st); c.restore();
  contactShadow(c, x, fy + 8, 110, .35); nat(c, 8, x, fy, sc, st); gauze(c, st, x, fy, sc, 'N');
  c.restore(); vignette(c, .4);
  drawSub(c, 'คุณนที! ยังไม่ได้ออกนะคะ!', SUBCOL.nurse, u, .3, 3.15, { small: true });
}
function contactShadow(c, x, fy, w, a) { const g = c.createRadialGradient(x, fy, 4, x, fy, w); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.translate(0, fy); c.scale(1, .16); c.translate(0, -fy); c.fillStyle = g; c.fillRect(x - w, fy - w, w * 2, w * 2); c.restore(); }

/* ================= shot 3 (A, 4 s): doors open, morning floods the frame, he squints ================= */
function shot3(c, u) {
  const open = ss(.7, 2.1, u), glare = ss(.5, 4, u), z = 1.0 + .06 * ss(0, 4, u), sc = 2.9, nx = 330, fy = 1700, r = ss(1.0, 2.8, u);
  // v7 standing 3/4 toward the door/light; natural hang() arm (far), near arm lifts slowly to shade the eyes (FK: elbow bent, wrist upright)
  const st = Object.assign(P7.pose('stand'), { dir: .55, prof: 0, hprof: 0, E: Object.assign({}, N7.EXPR.exhausted), blink: .5 + .12 * ss(1, 3, u), headTilt: -.02 - .04 * glare, headDrop: 1, lean: -.01, hipH: 163,
    handF: r > .3 ? 'flat' : 'relax', wrAF: lerp(-3, -10, r), elbowPrefF: V(1, .5) });
  if (r > 0) { delete st.shAF; delete st.elAF; st.hFs = V(lerp(3, 2, r) + 34 * Math.sin(Math.PI * r), lerp(98, -50, r)); }
  c.save(); camera(c, 540, 1010, z);
  let gr = c.createLinearGradient(0, 0, 0, fy); gr.addColorStop(0, '#d6d1c4'); gr.addColorStop(1, '#bdb6a4'); c.fillStyle = gr; c.fillRect(-100, -200, 1300, fy + 200);
  gr = c.createLinearGradient(0, fy, 0, 2200); gr.addColorStop(0, '#bfb7a3'); gr.addColorStop(1, '#8c8470'); c.fillStyle = gr; c.fillRect(-100, fy, 1300, 600); c.fillStyle = '#8c8470'; c.fillRect(-100, fy - 6, 1300, 10);
  const DX = 520, DW = 560, DY = 380, DH = fy - DY;
  gr = c.createLinearGradient(0, DY, 0, fy); gr.addColorStop(0, '#fffef6'); gr.addColorStop(1, '#fff0c8'); c.fillStyle = gr; c.fillRect(DX, DY, DW, DH);
  c.fillStyle = 'rgba(160,175,130,.45)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(DX + 40 + i * 80, fy - 110 + hash(i) * 40, 60 + hash(i + 3) * 40, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(210,200,170,.6)'; c.fillRect(DX, fy - 60, DW, 60);
  const pw = DW / 2 + 10; glassDoor(c, DX, DY, pw, DH, 0, 'rgba(210,230,235,.38)'); glassDoor(c, DX + DW - pw, DY, pw, DH, open * (DW / 2 - 10), 'rgba(210,230,235,.38)');
  c.fillStyle = '#cdc7b8'; c.fillRect(DX - 220, DY - 40, 220, DH + 40); c.fillStyle = '#8f9aa3'; c.fillRect(DX - 10, DY - 34, DW + 20, 34);
  contactShadow(c, nx + 40, fy + 8, 200, .35);
  const draw = g => { g.save(); camera(g, 540, 1010, z); nat(g, 7, nx, fy, sc, st); gauze(g, st, nx, fy, sc, 'N'); g.restore(); };
  c.restore(); c.save(); draw(c); c.restore(); rim(c, draw, .75 * glare, 120, 700, 'rgba(255,248,225,A)');
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'lighter'; const gx = 780, gy = 900, R = lerp(500, 1900, glare); const bg = c.createRadialGradient(gx, gy, 40, gx, gy, R); bg.addColorStop(0, `rgba(255,252,238,${.6 * glare})`); bg.addColorStop(1, 'rgba(255,245,215,0)'); c.fillStyle = bg; c.fillRect(0, 0, W, H); c.restore();
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(255,250,235,${.2 * ss(2.2, 4, u)})`; c.fillRect(0, 0, W, H); c.restore();
}

/* ================= shot 4 (A, 5 s): in front of the hospital, deep breath, red-eyed but steady ================= */
function hospitalBG() {
  return BGcache('hosp', 0, 0, g => {
    let gr = g.createLinearGradient(0, -200, 0, 1000); gr.addColorStop(0, '#9fd0ee'); gr.addColorStop(1, '#fde9c6'); g.fillStyle = gr; g.fillRect(-100, -200, 1300, 1400);
    // far trees
    for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(${70 + hash(i) * 30},${110 + hash(i + 2) * 30},${70},.75)`; g.beginPath(); g.arc(-20 + i * 110, 1010 + hash(i + 7) * 30, 90 + hash(i + 4) * 50, 0, TAU); g.fill(); }
    // building (right 2/3): pale facade, window grid, entrance canopy, plain green cross (no text)
    g.fillStyle = '#eee7d6'; g.fillRect(380, 150, 800, 1250); g.fillStyle = '#d8d0bd'; g.fillRect(380, 150, 24, 1250);
    for (let r = 0; r < 6; r++) for (let q = 0; q < 4; q++) { const wx = 440 + q * 170, wy = 220 + r * 160; g.fillStyle = '#8fb3c7'; g.fillRect(wx, wy, 120, 100); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.moveTo(wx, wy + 100); g.lineTo(wx + 60, wy); g.lineTo(wx + 100, wy); g.lineTo(wx + 40, wy + 100); g.fill(); g.strokeStyle = '#6f7f88'; g.lineWidth = 6; g.strokeRect(wx, wy, 120, 100); g.fillStyle = '#c6bda6'; g.fillRect(wx - 6, wy + 100, 132, 10); }
    g.fillStyle = '#e9e0cc'; g.fillRect(380, 1180, 800, 20);
    g.fillStyle = '#4f9a6e'; g.fillRect(700, 400, 70, 230); g.fillRect(620, 480, 230, 70); g.strokeStyle = '#2f6a4a'; g.lineWidth = 5; g.strokeRect(700, 400, 70, 230);
    // entrance canopy + glass doors
    g.fillStyle = '#6d7a82'; g.beginPath(); g.moveTo(520, 1040); g.lineTo(1120, 1040); g.lineTo(1160, 1100); g.lineTo(480, 1100); g.closePath(); g.fill(); g.fillStyle = '#9ec3d6'; g.fillRect(560, 1100, 520, 300); g.strokeStyle = '#6f7f88'; g.lineWidth = 8; g.strokeRect(560, 1100, 520, 300); g.beginPath(); g.moveTo(820, 1100); g.lineTo(820, 1400); g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(580, 1390); g.lineTo(690, 1110); g.lineTo(740, 1110); g.lineTo(630, 1390); g.fill();
    // ground: pavement with joints, kerb, low hedge
    gr = g.createLinearGradient(0, 1400, 0, 2100); gr.addColorStop(0, '#d9d2c2'); gr.addColorStop(1, '#a89f8c'); g.fillStyle = gr; g.fillRect(-100, 1400, 1300, 800); concrete(g, -100, 1400, 1300, 800, 'rgba(0,0,0,0)', 3, 2500);
    g.strokeStyle = 'rgba(90,80,65,.4)'; g.lineWidth = 3; for (let i = -6; i < 12; i++) { g.beginPath(); g.moveTo(540 + i * 100, 1400); g.lineTo(540 + i * 300, 2100); g.stroke(); } for (let j = 1; j < 6; j++) { const y = 1400 + 700 * Math.pow(j / 6, 1.6); g.beginPath(); g.moveTo(-100, y); g.lineTo(1180, y); g.stroke(); }
    g.fillStyle = '#7da36a'; for (let i = 0; i < 18; i++) { g.beginPath(); g.arc(-40 + i * 70, 1390, 34 + hash(i) * 12, 0, TAU); g.fill(); }
  });
}
const EYE = [17, -5.5];   // eye centre vs head centre (profile, units) — tuned on close-ups
function redEyes(c, st, x, fy, sc, a) {   // reddened lid rim + sclera tint (module has no red-eye state)
  const h = headW(st, x, fy, sc), ex = h[0] + EYE[0] * sc, ey = h[1] + EYE[1] * sc; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(214,80,80,.16)'; c.beginPath(); c.ellipse(ex, ey, 4.6 * sc, 3.2 * sc, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(200,64,72,.75)'; c.lineWidth = 1.5 * sc; c.beginPath(); c.ellipse(ex, ey + .4 * sc, 5.6 * sc, 4.3 * sc, 0, .2, Math.PI - .2); c.stroke(); c.restore();
}
function shot4(c, u) {
  const z = 1.1 * (1 + .065 * ss(0, 5, u)), sc = 2.8, nx = 470, fy = 1700, br = ss(.2, 1.6, u) - ss(1.8, 3.4, u);   // one deep breath: in 0.2-1.6, out 1.8-3.4
  const E = Object.assign({}, N7.EXPR.resolute, { bags: 1 }), hn = P7.hang('N'), hf = P7.hang('F');
  const st = Object.assign(P7.pose('stand'), { dir: 1, prof: 1, hprof: 1, E, lean: -.01 - .02 * br, headTilt: -.05 * br + .02 * ss(3.4, 4.2, u), headDrop: 2 - 3 * br + 3 * ss(3.4, 3.9, u), hipH: 163 - 2 * br, handN: 'relax', handF: 'relax',
    shAN: hn.shAN + 5 * br, elAN: hn.elAN + 4 * br, wrAN: hn.wrAN, shAF: hf.shAF - 4 * br, elAF: hf.elAF, wrAF: hf.wrAF, blink: u > 3.2 && u < 3.45 ? .8 : 0 });
  const cam = g => frameHead(g, st, nx, fy, sc, z, .28, .42);
  c.save(); cam(c); hospitalBG().draw(c);
  const sil = silhouette(g => { g.save(); cam(g); nat(g, 7, nx, fy, sc, st); g.restore(); }, '#3a2f22');
  c.restore(); c.save(); c.globalAlpha = .28; c.setTransform(1, 0, 0, 1, 0, 0); const hh0 = headW(st, nx, fy, sc), fx = W / 2 + (nx - (hh0[0] + (.5 - .28) * W / z)) * z, fyy = H / 2 + (fy - (hh0[1] + (.5 - .42) * H / z)) * z; c.translate(fx, fyy); c.transform(1, 0, 1.15, -.38, 0, 0); c.drawImage(sil, -fx, -fyy); c.restore();
  c.save(); cam(c); contactShadow(c, nx, fy + 8, 150, .35); nat(c, 7, nx, fy, sc, st); gauze(c, st, nx, fy, sc, 'N'); if (window.DBGEYE) { const h = headW(st, nx, fy, sc); c.fillStyle = '#0f0'; c.beginPath(); c.arc(h[0], h[1], 5, 0, TAU); c.fill(); } redEyes(c, st, nx, fy, sc, .9); c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; const gl = c.createLinearGradient(0, 0, W, 0); gl.addColorStop(0, 'rgba(255,214,150,.30)'); gl.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = gl; c.fillRect(0, 0, W, H); c.restore();
  vignette(c, .5); drawSub(c, 'ยังไม่พอ', SUBCOL.inner, u, 2.0, 3.31);
}
function headW(st, x, fy, sc) { return joint(st, 'head', x, fy, sc); }
function frameHead(c, st, x, fy, sc, z, hx, hy) { const h = headW(st, x, fy, sc); camera(c, h[0] + (.5 - hx) * W / z, h[1] + (.5 - hy) * H / z, z); }

/* ================= shot 5 (B, 4 s): office, lift opens (ding 18.0), he steps in, silhouettes turn ================= */
function officeBG() {
  return BGcache('office', 0, 0, g => {
    let gr = g.createLinearGradient(0, -200, 0, 1500); gr.addColorStop(0, '#dfe5ea'); gr.addColorStop(1, '#c9d1d8'); g.fillStyle = gr; g.fillRect(-100, -200, 1300, 1700);
    g.fillStyle = '#eaf0f4'; for (let i = 0; i < 4; i++) { g.fillRect(40 + i * 280, -10, 200, 40); g.strokeStyle = '#aab4bc'; g.lineWidth = 3; g.strokeRect(40 + i * 280, -10, 200, 40); }
    // window wall (right) with city haze and morning sun; lift wall (left)
    for (let i = 0; i < 3; i++) { const wx = 560 + i * 200; gr = g.createLinearGradient(0, 200, 0, 1000); gr.addColorStop(0, '#cfe6f6'); gr.addColorStop(1, '#f6ecd6'); g.fillStyle = gr; g.fillRect(wx, 200, 180, 800); g.fillStyle = 'rgba(120,140,155,.55)'; for (let k = 0; k < 4; k++) g.fillRect(wx + 8 + k * 40, 900 - hash(i * 4 + k) * 300, 34, 400); g.strokeStyle = '#8f9aa3'; g.lineWidth = 8; g.strokeRect(wx, 200, 180, 800); }
    g.fillStyle = '#7e8a93'; g.fillRect(-100, 1180, 1300, 30);
    gr = g.createLinearGradient(0, 1210, 0, 2100); gr.addColorStop(0, '#9aa4ab'); gr.addColorStop(1, '#6c757c'); g.fillStyle = gr; g.fillRect(-100, 1210, 1300, 900);   // carpet tiles
    g.strokeStyle = 'rgba(40,50,58,.3)'; g.lineWidth = 2.5; for (let i = -8; i < 14; i++) { g.beginPath(); g.moveTo(540 + i * 70, 1210); g.lineTo(540 + i * 240, 2100); g.stroke(); } for (let j = 1; j < 8; j++) { const y = 1210 + 890 * Math.pow(j / 8, 1.7); g.beginPath(); g.moveTo(-100, y); g.lineTo(1180, y); g.stroke(); }
    // desks with monitors (dark), partition panels
    for (let i = 0; i < 3; i++) { const dx = 540 + i * 190, dy = 1090; g.fillStyle = '#8b96a0'; g.fillRect(dx, dy, 170, 14); g.fillStyle = '#6e7a84'; g.fillRect(dx + 8, dy + 14, 10, 90); g.fillRect(dx + 152, dy + 14, 10, 90); g.fillStyle = '#26303a'; rr(g, dx + 40, dy - 80, 90, 66, 5); g.fill(); g.fillStyle = '#4f6b86'; g.fillRect(dx + 46, dy - 74, 78, 52); g.fillStyle = '#26303a'; g.fillRect(dx + 80, dy - 14, 10, 14); g.fillStyle = '#aab4bc'; g.fillRect(dx - 10, dy - 150, 12, 140); }
    // lift (left): steel doors in a surround, arrow indicator (no text)
    g.fillStyle = '#9aa6ae'; g.fillRect(40, 380, 460, 810); g.fillStyle = '#6e7a84'; g.fillRect(40, 380, 460, 30);
    g.fillStyle = '#10181c'; rr(g, 200, 310, 140, 54, 6); g.fill(); g.fillStyle = '#ff8a3a'; g.beginPath(); g.moveTo(270, 322); g.lineTo(300, 352); g.lineTo(240, 352); g.closePath(); g.fill();
  });
}
function shot5(c, u) {
  const z = 1.0 + .06 * ss(0, 4, u), open = ss(.05, .75, u), sc = 2.5, fy = 1640, walk = 1 - ss(3.0, 3.5, u);
  c.save(); camera(c, 540, 1010, z);
  c.save(); c.translate(W, 0); c.scale(-1, 1); officeBG().draw(c);   // office mirrored: lift on the RIGHT, he walks right into it
  const LX = 110, LY = 430, LW = 320, LH = 760; let gr = c.createLinearGradient(0, LY, 0, LY + LH); gr.addColorStop(0, '#f0e6c8'); gr.addColorStop(1, '#b9ad8c'); c.fillStyle = gr; c.fillRect(LX, LY, LW, LH); c.fillStyle = '#7d7358'; c.fillRect(LX, LY + LH - 40, LW, 40); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(LX, LY, 22, LH); c.fillRect(LX + LW - 22, LY, 22, LH);
  c.fillStyle = '#5b6770'; c.fillRect(LX + 20, LY + 30, LW - 40, 14);   // car ceiling strip
  { const dw = LW / 2 * (1 - open) + 6; for (const sd of [0, 1]) { const dx = sd ? LX + LW - dw : LX; const g2 = c.createLinearGradient(dx, 0, dx + dw, 0); g2.addColorStop(0, '#c4ccd2'); g2.addColorStop(.5, '#e9eef1'); g2.addColorStop(1, '#a9b3ba'); c.fillStyle = g2; c.fillRect(dx, LY, dw, LH); c.strokeStyle = '#6e7a84'; c.lineWidth = 4; c.strokeRect(dx, LY, dw, LH); } }
  const turn = ss(.9, 1.9, u); for (let i = 0; i < 3; i++) { const dx = 540 + i * 190 + 85, dy = 1100; personSil(c, dx, dy + 110, 190, { kind: 'worker', dir: -1, turn: lerp(-1, 1, turn * (i === 1 ? .9 : 1)), col: '#252d38' }); }
  personSil(c, 950, 1620, 380, { kind: 'worker', dir: -1, turn: lerp(-1, 1, ss(1.3, 2.3, u)), col: '#202833' });
  c.restore();
  // Natee: v8 pure side profile (dir 1, prof 1), walks right and steps into the lift; hands closed loosely (no spread fingers)
  const th = TAU * .95 * u, A = 17 * walk, lift = 13 * walk, wx = lerp(250, 800, ss(.2, 3.3, u)), sw = Math.sin(th) * walk;
  const leg = (o, off) => V(o + A * Math.sin(th + off), 153 - lift * Math.max(0, Math.cos(th + off)));
  const st = Object.assign(P7.pose('stand'), { prof: 1, hprof: 1, dir: 1, lean: .02 + .012 * sw, hipH: 160 - 2.5 * Math.abs(Math.cos(th)) * walk, headTilt: .02, fNw: leg(-6, 0), fFw: leg(8, Math.PI), kneePrefN: V(1, -.3), kneePrefF: V(1, -.3), E: 'resolute', shAN: 4 + 18 * sw, elAN: 14, wrAN: -4, shAF: -4 - 16 * sw, elAF: 12, wrAF: 4, handN: 'grip', handF: 'grip' });
  contactShadow(c, wx, fy + 6, 130, .3); nat(c, 8, wx, fy, sc, st); gauze(c, st, wx, fy, sc, 'N');
  c.restore(); vignette(c, .35);
}

/* ================= shot 6 (C, 3 s): end card ================= */
function shot6(c, u) {
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#fff'; c.font = `800 74px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EP.04 — (ชื่อชั่วคราว)', W / 2, H / 2); c.restore();
}

const FN = [shot1, shot2, shot3, shot4, shot5, shot6];
window.DUR = DUR;
window.renderAt = t => { t = clamp(t, 0, DUR - 1e-4); let i = 0; while (i < 5 && t >= SHOTS[i + 1]) i++; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); FN[i](ctx, t - SHOTS[i]); window.S06_SHOT = i + 1; };
