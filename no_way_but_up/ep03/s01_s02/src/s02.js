/* NO WAY BUT UP EP.03 — S02 "ล้ม" (30.0 s) — silent picture, embedded subtitle.
   Shots (scene seconds): 0 / 3 / 8 / 12 / 16 / 22 / 26 / 30.  Floor impact 19.2 (= 3.2 s into shot 5), then 2.0 s of stillness 19.2–21.2 (only the cups finish rolling).  Guard sub "คุณ! คุณ!" 27.5–29.07 (#B8B8C8).
   Models: shot 1 v7 sitChair -> v8 stand (same state at the switch) · 2 v8 walk · 4 v8 grab (own finger-release preset) · 5 v8 faintBackAt (pure side) · 6/7 v7 lieBed on the floor. Guard = flat silhouette. Set = office.js + hall below. */
const DUR = 30.0, SHOTS = [0, 3, 8, 12, 16, 22, 26, 30];
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
setShirt();
const E = N7.EXPR, EXH = E.exhausted;
const COX = 1500, COOLER = NWBU_PROPS.waterCooler({ fw: 1, cups: 0, level: .72, body: '#dde5ee', water: '#8fc6ea' });
const CHAIR = NWBU_PROPS.chairOffice({ fw: 1, seatH: 80, color: '#3a4558', variant: 'mesh' }), DCX = 560, DHX = DCX + CHAIR.anchors.hip[0] * SC;
const LIGHT = { x: 960, y: 1050, r: 760, a: .5 };
const ease = u => u * u * (3 - 2 * u);
N7.HK.slideG = { c1: [1.0, 1.0, 1.05, 1.1], c2: [1.1, 1.1, 1.15, 1.2], th: .8, tc: .45, sp: 0 };   // scene-level grab preset (mutated per frame in shot 4: fingers let go one at a time)

/* ---------------- hall set (cached): wall, pillars, city window, notice board, plant, glossy floor ---------------- */
function hallBG() {
  return _bg.hall || (_bg.hall = layer(-500, -200, 2800, 2800, 1.0, g => {
    let gr = g.createLinearGradient(0, -200, 0, 1500); gr.addColorStop(0, '#0a1019'); gr.addColorStop(1, '#18212f'); g.fillStyle = gr; g.fillRect(-500, -200, 2800, 1720); concrete(g, -500, -200, 2800, 1720, 'rgba(0,0,0,0)', 77, 1600);
    g.fillStyle = '#0c121b'; g.fillRect(-500, -200, 2800, 330); g.strokeStyle = 'rgba(70,86,108,.3)'; g.lineWidth = 3; for (let i = -2; i < 12; i++) { g.beginPath(); g.moveTo(i * 260, -200); g.lineTo(i * 260, 130); g.stroke(); }
    for (let i = 0; i < 9; i++) { const fx = -300 + i * 330, on = i === 1; g.fillStyle = on ? 'rgba(160,190,215,.20)' : '#141b27'; g.fillRect(fx, 52, 250, 30); g.strokeStyle = on ? 'rgba(200,225,245,.45)' : '#202a39'; g.lineWidth = 3; g.strokeRect(fx, 52, 250, 30); }
    g.fillStyle = '#1a2231'; g.fillRect(-500, 130, 2800, 10);
    // city window strip (left), mullions
    const WX = -380, WY = 300, WW = 1000, WH = 840; skyline(g, WX, WY, WW, WH, 11, true); g.strokeStyle = '#1c2636'; g.lineWidth = 16; g.strokeRect(WX, WY, WW, WH); g.lineWidth = 11; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(WX + i * 250, WY); g.lineTo(WX + i * 250, WY + WH); g.stroke(); } g.beginPath(); g.moveTo(WX, WY + 500); g.lineTo(WX + WW, WY + 500); g.stroke();
    g.fillStyle = '#2a3447'; g.fillRect(WX - 20, WY + WH, WW + 40, 22);
    // pillars
    for (const px of [700, 1960]) { gr = g.createLinearGradient(px, 0, px + 170, 0); gr.addColorStop(0, '#222d3d'); gr.addColorStop(.12, '#2e3b4f'); gr.addColorStop(1, '#141b27'); g.fillStyle = gr; g.fillRect(px, 130, 170, 1370); g.strokeStyle = 'rgba(120,150,190,.22)'; g.lineWidth = 3; g.beginPath(); g.moveTo(px + 6, 130); g.lineTo(px + 6, 1500); g.stroke(); }
    // fabric wall + notice board (blank notes) around the cooler
    gr = g.createLinearGradient(870, 0, 1960, 0); gr.addColorStop(0, '#1d283a'); gr.addColorStop(1, '#151d2b'); g.fillStyle = gr; g.fillRect(870, 300, 1090, 1200); g.strokeStyle = 'rgba(90,110,140,.12)'; g.lineWidth = 2; for (let y = 320; y < 1500; y += 14) { g.beginPath(); g.moveTo(870, y); g.lineTo(1960, y); g.stroke(); }
    g.fillStyle = '#3a2f26'; g.fillRect(1040, 470, 360, 250); g.fillStyle = '#6b5340'; g.fillRect(1052, 482, 336, 226); for (const [col, nx, ny, r] of [['#c9b86a', 1110, 540, -.05], ['#b9708a', 1210, 600, .05], ['#6aa0b9', 1300, 530, .03], ['#d8d1b0', 1150, 650, -.03]]) { g.save(); g.translate(nx, ny); g.rotate(r); g.fillStyle = col; g.globalAlpha = .6; g.fillRect(-28, -28, 58, 58); g.restore(); }
    // fire extinguisher + plant (details)
    g.fillStyle = '#7a2a28'; g.strokeStyle = OL; g.lineWidth = 3; rr(g, 1830, 1130, 48, 150, 18); g.fill(); g.stroke(); g.fillStyle = '#222'; g.fillRect(1844, 1112, 20, 22); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(1838, 1140, 6, 130);
    g.fillStyle = '#243040'; g.strokeStyle = OL; g.lineWidth = 3; rr(g, 1640, 1370, 130, 130, 14); g.fill(); g.stroke(); for (let i = 0; i < 9; i++) { const a = -2.4 + i * .6; g.fillStyle = i % 2 ? '#1d3a34' : '#244a40'; g.beginPath(); g.ellipse(1705 + Math.cos(a) * 52, 1340 + Math.sin(a) * 90 - 40, 22, 64, a + 1.57, 0, TAU); g.fill(); g.stroke(); }
    // far desk row at the left (back), one laptop glowing
    g.save(); g.filter = 'blur(4px)'; for (let i = 0; i < 3; i++) { const dx = -380 + i * 200; g.fillStyle = '#0d141f'; g.fillRect(dx, 1230, 150, 90); g.fillStyle = '#18202e'; g.fillRect(dx - 10, 1320, 170, 14); } g.fillStyle = 'rgba(190,225,255,.9)'; g.fillRect(-100, 1236, 56, 40); const lg = g.createRadialGradient(-72, 1256, 6, -72, 1256, 190); lg.addColorStop(0, 'rgba(150,200,255,.35)'); lg.addColorStop(1, 'rgba(150,200,255,0)'); g.fillStyle = lg; g.fillRect(-300, 1060, 460, 400); g.restore();
    // floor: glossy dark tile, skirting, reflection pools of window light + far laptop
    g.fillStyle = '#242c37'; g.fillRect(-500, 1500, 2800, 24); g.fillStyle = '#18202b'; g.fillRect(-500, 1496, 2800, 5);
    gr = g.createLinearGradient(0, 1524, 0, 2500); gr.addColorStop(0, '#1d2530'); gr.addColorStop(1, '#0b1018'); g.fillStyle = gr; g.fillRect(-500, 1524, 2800, 1200);
    g.strokeStyle = 'rgba(70,88,112,.35)'; g.lineWidth = 2.5; for (let i = -10; i < 30; i++) { g.beginPath(); g.moveTo(i * 130, 1524); g.lineTo(i * 130 + (i * 130 - 800) * 1.2, 2700); g.stroke(); } for (let k = 1; k < 6; k++) { const y = 1524 + 50 * k * k / 1.3; g.beginPath(); g.moveTo(-500, y); g.lineTo(2300, y); g.stroke(); }
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(90,120,180,.09)'; g.beginPath(); g.moveTo(-300, 1524); g.lineTo(560, 1524); g.lineTo(760, 2150); g.lineTo(-500, 2150); g.closePath(); g.fill(); gr = g.createLinearGradient(-72, 1524, -72, 2100); gr.addColorStop(0, 'rgba(170,215,255,.20)'); gr.addColorStop(1, 'rgba(170,215,255,0)'); g.fillStyle = gr; g.fillRect(-150, 1524, 160, 580); g.restore();
  }));
}
function tunnel(c, k) {   // dark closing ring (steady, slow)
  const g = c.createRadialGradient(W / 2, H * .45, H * lerp(.75, .12, k), W / 2, H * .45, H * lerp(1.15, .5, k)); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${lerp(.3, .96, k)})`); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
}
/* glossy floor reflection of whatever fn draws (mirrored about the floor line, fading with depth) */
function reflect(c, fn, fy, a) {
  const s = cvs(W, H), g = s.getContext('2d'); g.setTransform(c.getTransform()); g.translate(0, 2 * fy); g.scale(1, -1); fn(g);
  const tr = c.getTransform(), y0 = tr.f + tr.d * fy; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; const m = g.createLinearGradient(0, y0, 0, y0 + 420 * tr.d); m.addColorStop(0, `rgba(0,0,0,${a})`); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(0, 0, W, H);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(0, y0, W, H); c.clip(); c.drawImage(s, 0, 0); c.restore();
}
const HLIGHT = { x: 300, y: 1250, r: 1500, a: .22 };
const natL = (c, ver, x, fy, sc, st, extra) => drawLit(c, g => nat(g, ver, x, fy, sc, st), Object.assign({ light: HLIGHT, rim: { x0: x - 300, x1: x + 100, a: .22 }, ambA: .30 }, extra));

/* ---------------- plastic cups (clear, with simple physics) ---------------- */
function plasticCup(c, x, y, ang, s) {   // x,y = centre of the cup body
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); c.lineJoin = 'round';
  c.fillStyle = 'rgba(205,228,245,.55)'; c.strokeStyle = 'rgba(28,34,50,.85)'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-18, -26); c.lineTo(18, -26); c.lineTo(13, 26); c.lineTo(-13, 26); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-14, -22, 4, 42); c.fillStyle = 'rgba(120,170,205,.35)'; c.fillRect(7, -24, 8, 46); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -26, 18, 4.4, 0, 0, TAU); c.stroke(); c.restore();
}
/* cup i spills off the tray at t0 (shot-5 seconds); deterministic integration */
const CUPS = [{ x: 1632, t0: .85, vx: 120, w: 2.2 }, { x: 1668, t0: 1.15, vx: 230, w: -3.1 }, { x: 1704, t0: 1.45, vx: 170, w: 2.7 }, { x: 1740, t0: 2.2, vx: 95, w: -1.6 }];
function cupState(cp, t) {
  const TRAY_Y = 1232 - 28, FLOOR = FY - 2 - 18; if (t < cp.t0) return { x: cp.x, y: TRAY_Y, a: 0, rest: true }; let x = cp.x, y = TRAY_Y, vx = cp.vx, vy = -40, a = 0, w = cp.w, t1 = cp.t0, onFloor = false, bounced = 0; const dt = 1 / 240;
  for (; t1 < t; t1 += dt) { if (!onFloor) { vy += 2300 * dt; x += vx * dt; y += vy * dt; a += w * dt; if (y >= FLOOR) { y = FLOOR; if (bounced < 1) { vy = -vy * .32; vx *= .8; w *= .6; bounced++; } else { onFloor = true; vy = 0; } } }
    else { x += vx * dt; vx *= Math.pow(.12, dt * 1); if (Math.abs(vx) < 3) vx = 0; const target = Math.PI / 2 * Math.round(a / (Math.PI / 2)) + (vx !== 0 ? Math.sin((x - cp.x) * .02) * .1 : 0); a += (target - a) * Math.min(1, 6 * dt); } }
  return { x, y, a, rest: false };
}
const coolerLayer = (c, o) => { COOLER.draw(c, COX, FY, SC, 'back'); };
/* cooler side tray (cups shelf) */
function trayShelf(c) { c.save(); c.fillStyle = '#9aa5b1'; c.strokeStyle = OL; c.lineWidth = 3; rr(c, 1606, 1226, 168, 12, 4); c.fill(); c.stroke(); c.fillStyle = '#566272'; rr(c, 1602, 1224, 10, 28, 3); c.fill(); c.restore(); }
function cupsOnTray(c, t) { for (const cp of CUPS) { const s = cupState(cp, t); plasticCup(c, s.x, s.y, s.a, 1); } }

/* full hall stage back-to-front; fig(c) draws the person(s); cups at shot-5 time tc */
function hall(c, o) {
  o = o || {}; hallBG().draw(c);
  contactShadow(c, COX + 20, FY + 14, 200, .5);
  if (!o.noRefl) reflect(c, g => { COOLER.draw(g, COX, FY, SC, 'back'); if (o.fig) o.fig(g, true); }, FY, .22);
  COOLER.draw(c, COX, FY, SC, 'back'); trayShelf(c);
  if (o.tc !== undefined) cupsOnTray(c, o.tc);
  if (o.fig) o.fig(c, false);
}

/* ---------------- desk set for shot 1 ---------------- */
function deskScene(c, u, chairX, st) {
  officeBG().draw(c); wallClock(c, 905, 470, 82, 10 + u); contactShadow(c, 1000, FY + 20, 420, .35); deskBack(c); CHAIR.draw(c, chairX, FY, SC, 'back');
  papers(c, 1010, 1160, 1.15); noodleCup(c, 1160, 1162, 1.05); cup(c, 1110, 1164, .9, { stain: 1 }); cup(c, 600, 1210, .95, { col: '#d9d3c4', stain: 1 }); laptop(c, { t: u });
  c.save(); c.fillStyle = '#2a313c'; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.ellipse(800, 1213, 22, 10, 0, 0, TAU); c.fill(); c.stroke(); c.restore();
}

/* ================= shot 1 (B, 3 s): rises from the chair too slowly, hand on the desk edge ================= */
const seatedS = (o) => Object.assign(P7.pose('sitChair', { hipH: CHAIR.hipH }), { lean: o.lean, headTilt: o.headTilt, headDrop: 3, dir: .55, E: 'exhausted', handN: 'keys', handF: 'keys', elbowPrefN: V(0, 1), elbowPrefF: V(0, 1), wrAN: -20, wrAF: -20 });
function shot1(c, u) {
  const k = ss(1.0, 2.3, u), chairX = DCX - 34 * ss(.9, 2.3, u), z = 1.35 * (1 + .05 * ss(0, 3, u));
  const A = seatedS({ lean: .26, headTilt: .12 }); P7.holdAt(A, DHX, FY, SC, 'N', 640, 1214); P7.holdAt(A, DHX, FY, SC, 'F', 690, 1206);
  const B = Object.assign(P7.pose('grab', { k: .12 }), { E: 'exhausted', handF: 'relax' }), bx = 500; P7.holdAt(B, bx, FY, SC, 'N', 566, 1218); B.shAF = 4; B.elAF = 12; B.wrAF = -3; B.hNs && 0;
  c.save(); camera(c, 640, 1130, z); deskScene(c, u, chairX, null);
  const v7part = u < 2.3, x = lerp(DHX, bx, ss(1.0, 2.3, u)), st = P7.blend(A, B, k);
  contactShadow(c, x + 20, FY + 8, 240, .4);
  const lit = { light: LIGHT, rim: { x0: x - 260, x1: x + 60, a: .26 } };
  drawLit(c, g => { if (v7part) nat(g, 7, x, FY, SC, st); else nat(g, 8, x, FY, SC, st); }, lit);
  c.restore(); vignette(c, .5);
}

/* ================= shot 2 (B, 5 s): v8 profile walk to the cooler, waist-up, tunnel darkens ================= */
const walkS = (th, sway, o) => { const A = 15, lift = 11, s = Math.sin(th), leg = (q, off) => V(q + A * Math.sin(th + off), 153 - lift * Math.max(0, Math.cos(th + off)));
  return Object.assign(P7.pose('stand'), { prof: 1, hprof: 1, dir: 1, lean: .06 + sway * .03 * s, hipH: 160 - 2 * Math.abs(Math.cos(th)), headTilt: .1, headDrop: 3, fNw: leg(-6, 0), fFw: leg(8, Math.PI), kneePrefN: V(1, -.3), kneePrefF: V(1, -.3), E: 'exhausted', shAN: 5 + 12 * s, elAN: 12, wrAN: -4, shAF: -5 - 10 * s, elAF: 10, wrAF: 4, handN: 'relax', handF: 'relax' }, o || {}); };
function shot2(c, u) {
  const v = u / 5, wx = lerp(300, 1180, ease(v) * .35 + v * .65), th = TAU * 2.3 * v, st = walkS(th, 1 + 1.5 * ss(2.5, 5, u), { headTilt: .1 + .06 * ss(2, 5, u), lean: .08 + .08 * ss(2, 5, u) });
  const z = 2.2 * (1 + .06 * ss(0, 5, u)), fx = wx + 120, fy = 1010 + 8 * Math.sin(th * 2);
  c.save(); camera(c, fx, fy, z); hall(c, { fig: (g, r) => { contactShadow(g, wx, FY + 6, 130, .3); if (r) nat(g, 8, wx, FY, SC, st); else natL(g, 8, wx, FY, SC, st); }, noRefl: false }); c.restore(); tunnel(c, ss(0, 5, u));
}

/* ================= shot 3 (A, 4 s): POV — blurred, colour-shifted, double image, cooler warps slowly ================= */
let _pov = null, _povB = null;
function shot3(c, u) {
  if (!_pov) { _pov = cvs(W, H); _povB = cvs(W, H); } const g = _pov.getContext('2d'), z = 2.0 * (1 + .06 * ss(0, 4, u)); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.save(); camera(g, COX + 10, 1150, z); hall(g, { noRefl: false }); g.restore();
  const sway = Math.sin(TAU * .22 * u), sway2 = Math.sin(TAU * .3 * u + 1.2), amp = ss(0, 2.2, u), bl = 3 + 6 * amp, gb = _povB.getContext('2d');
  gb.setTransform(1, 0, 0, 1, 0, 0); gb.filter = `blur(${bl}px) saturate(${1 + .5 * amp}) hue-rotate(${-18 * amp * sway2}deg)`; gb.clearRect(0, 0, W, H); gb.drawImage(_pov, 0, 0); gb.filter = 'none';
  c.fillStyle = '#05080c'; c.fillRect(0, 0, W, H);
  // warped main image: thin slices displaced by a slow travelling sine (smooth, ~0.2 Hz), slight roll + breathing scale
  c.save(); c.translate(W / 2, H / 2); c.rotate(.018 * sway); c.scale(1.07 + .02 * sway2, 1.07 + .02 * sway2); c.translate(-W / 2, -H / 2);
  const S = 6; for (let y = 0; y < H; y += S) { const dx = amp * (18 * Math.sin(y * .006 + u * 1.3) + 9 * Math.sin(y * .015 - u * .8)) * (.6 + .4 * sway); c.drawImage(_povB, 0, y, W, S + 1, dx, y, W, S + 1); }
  c.restore();
  // ghost double (offset, tinted, translucent) — slow drift, no luminance flicker
  for (const [dx, dy, hue, a] of [[-30, 8, 55, .36], [34, -10, -70, .32]]) { c.save(); c.globalAlpha = a * amp; c.filter = `hue-rotate(${hue}deg) saturate(1.5)`; c.translate(W / 2 + dx * (1 + .4 * sway), H / 2 + dy * (1 + .4 * sway2)); c.scale(1 + .04 * sway, 1 + .04 * sway); c.translate(-W / 2, -H / 2); c.drawImage(_povB, 0, 0); c.restore(); }
  c.filter = 'none'; tunnel(c, .55 + .3 * ss(0, 4, u));
}

/* ================= shot 4 (A, 4 s): hand on the cooler corner slides down, fingers let go one by one ================= */
const REL = [2.0, 1.55, 1.1, .65];   // release times per finger (index..pinky): pinky first... then thumb at 2.6 below
function shot4(c, u) {
  const slide = ss(.9, 3.6, u), k = slide, hk = N7.HK.slideG; const rel = (t0, d) => 1 - ss(t0, t0 + .5, u);
  [0, 1, 2, 3].forEach(i => { const r = 1 - ss(REL[i], REL[i] + .55, u); hk.c1[i] = lerp(.02, 1 + .05 * i, r); hk.c2[i] = lerp(.05, 1.1 + .05 * i, r); }); hk.th = lerp(.25, .45, 1 - ss(2.4, 3, u)); hk.tc = lerp(.1, .75, 1 - ss(2.4, 3, u));
  const sg = .12 + .6 * k, sink = k, bx = 1372 + 6 * sink;
  const st = Object.assign(P7.pose('grab', { k: sink * .9 }), { E: 'exhausted', handN: 'slideG', handF: 'relax', shAF: 4, elAF: 14, wrAF: -4 }); delete st.shAF; st.shAF = 4;
  const hh = 158 - 62 * sink; st.hipH = hh; st.fNw = V(-12, P7.floorY(hh)); st.fFw = V(10, P7.floorY(hh)); st.lean = .10 + .36 * sink; st.kneePrefN = V(1, -.2); st.kneePrefF = V(1, -.2);
  const tgt = COOLER.along('topEdgeN', 'sideMid', k, COX, FY, SC);
  window.REACH = P7.holdAt(st, bx, FY, SC, 'N', tgt[0] + 6, tgt[1] + 4); st.wrAN = 10;
  const z = 3.3 * (1 + .06 * ss(0, 4, u)), fy = lerp(1130, 1270, ss(.6, 3.6, u));
  c.save(); camera(c, 1430, fy, z); hall(c, { fig: (g, r) => { if (r) nat(g, 8, bx, FY, SC, st); else natL(g, 8, bx, FY, SC, st); } }); c.restore(); vignette(c, .45);
}

/* ================= shot 5 (A, 6 s): sink, hips land, lean back, supine — pure side; impact 3.2 s; stillness 3.2-5.2 ================= */
function fallState(u) { const p0 = .27, st = P7.faintBackAt(clamp(p0 + (1 - p0) * P7.faintEase(clamp((u - .1) / 3.1)))); st.handN = 'relax'; st.handF = 'relax'; return st; }
function shot5(c, u) {
  const bx = 1300, st = fallState(u), cam = u < 3.2 ? ss(0, 3.2, u) : 1, still = u >= 3.2 && u < 5.2, z = .93 * (1 + .06 * (u < 3.2 ? cam : 1) + (u >= 5.2 ? .01 * ss(5.2, 6, u) : 0));
  c.save(); camera(c, 1325, 1290, z);
  hall(c, { tc: u, fig: (g, r) => { contactShadow(g, bx + 40, FY + 8, 260, .45); if (r) nat(g, 8, bx, FY, SC, st); else natL(g, 8, bx, FY, SC, st); } }); c.restore(); vignette(c, .35);
}

/* ================= shot 6 (B, 4 s): high angle — supine on the dark floor, far laptop glow ================= */
function shot6(c, u) {
  const z = 1.0 * (1 + .06 * ss(0, 4, u)), st = Object.assign(P7.pose('lieBed', { side: -1 }), { E: 'exhausted', blink: 1, t: 0 }), bx = 590, by = 1250;
  c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2);
  let gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0b1018'); gr.addColorStop(.35, '#1a2230'); gr.addColorStop(1, '#0e141d'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
  // floor plane in high perspective: tile grid converging upward, glossy sheen
  c.strokeStyle = 'rgba(80,100,130,.32)'; c.lineWidth = 2.5; for (let i = -10; i < 20; i++) { c.beginPath(); c.moveTo(540 + (i - 4.5) * 40, 360); c.lineTo(540 + (i - 4.5) * 190, H + 40); c.stroke(); } for (let k = 0; k < 16; k++) { const y = 360 + Math.pow(k / 15, 1.7) * (H - 320); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.save(); c.globalCompositeOperation = 'lighter'; gr = c.createRadialGradient(150, 420, 20, 150, 420, 900); gr.addColorStop(0, 'rgba(160,205,255,.34)'); gr.addColorStop(1, 'rgba(160,205,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.restore();
  // far desk + glowing laptop at the top-left
  c.fillStyle = '#0a0f17'; c.fillRect(30, 300, 330, 70); c.fillStyle = '#1a2230'; c.fillRect(20, 366, 350, 12); c.fillStyle = '#10161f'; c.fillRect(110, 220, 130, 84); c.fillStyle = 'rgba(205,232,255,.95)'; c.fillRect(118, 226, 114, 68); c.fillStyle = 'rgba(120,150,190,.5)'; for (let i = 0; i < 4; i++) c.fillRect(128, 238 + i * 14, 70 - i * 8, 5);
  c.fillStyle = '#0a0f17'; rr(c, 560, 250, 360, 90, 8); c.fill();   // another far desk silhouette
  // figure: side-view module on the floor, shadow + soft reflection of the laptop glow
  c.save(); c.translate(bx, by); c.scale(1, .9); c.translate(-bx, -by); contactShadow(c, bx + 40, by + 8, 420, .6);
  drawLit(c, g => nat(g, 7, bx, by, 2.5, st), { light: { x: 150, y: 420, r: 1500, a: .26 }, rim: { x0: 0, x1: 900, a: .12 }, ambA: .32 }); c.restore();
  c.restore(); vignette(c, .55);
}

/* guard silhouette: the real v8 module (walk state) filled one dark colour, ~12% taller / broader than Natee, Natee's head erased and replaced by a boxy uniform-cap head, torch + keys at the belt; thin cool rim light from behind */
function guardFig(c, gx, gfy, gh, ph) {
  const sc = gh * 1.12 / 325, st = walkS(ph, 0, { E: 'neutral', lean: .05, headTilt: 0, headDrop: 0, hipH: 158, kneePrefN: V(1, -.2), kneePrefF: V(1, -.2) }), A = 22; st.fNw = V(-6 + A * Math.sin(ph), 153 - 16 * Math.max(0, Math.cos(ph))); st.fFw = V(8 + A * Math.sin(ph + Math.PI), 153 - 16 * Math.max(0, Math.cos(ph + Math.PI)));
  const s = cvs(W, H), g = s.getContext('2d'), put = (gg) => { gg.setTransform(c.getTransform()); gg.translate(gx, gfy); gg.scale(-1.14, 1); };
  put(g); nat(g, 8, 0, 0, sc, st); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#05070b'; g.fillRect(-4000, -4000, 8000, 8000); g.globalCompositeOperation = 'source-over';
  const h = joint(st, 'head', 0, 0, sc), hp = joint(st, 'hip', 0, 0, sc), u = sc;
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(h[0] - 2 * u, h[1] - 8 * u, 32 * u, 33 * u, 0, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#05070b'; g.beginPath(); g.roundRect(h[0] - 21 * u, h[1] - 18 * u, 42 * u, 52 * u, 6 * u); g.fill();               // square jaw / head
  g.beginPath(); g.roundRect(h[0] - 25 * u, h[1] - 32 * u, 50 * u, 17 * u, [9 * u, 9 * u, 2 * u, 2 * u]); g.fill();                 // flat-top cap crown
  g.beginPath(); g.moveTo(h[0] + 8 * u, h[1] - 20 * u); g.lineTo(h[0] + 46 * u, h[1] - 14 * u); g.lineTo(h[0] + 44 * u, h[1] - 8 * u); g.lineTo(h[0] + 8 * u, h[1] - 12 * u); g.fill();   // brim (faces forward)
  g.save(); g.translate(hp[0] - 14 * u, hp[1] - 6 * u); g.fillRect(-4 * u, 0, 8 * u, 7 * u); g.beginPath(); g.roundRect(-5 * u, 6 * u, 10 * u, 34 * u, 3 * u); g.fill(); g.beginPath(); g.arc(8 * u, 4 * u, 5 * u, 0, TAU); g.fill(); g.restore();   // belt: torch + key ring
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = .75; c.filter = 'brightness(7)'; c.drawImage(s, -3, -2); c.filter = 'none'; c.globalAlpha = 1; c.drawImage(s, 0, 0); c.restore();
}

/* ================= shot 7 (B, 4 s): flashlight from afar, guard silhouette runs in, light reaches his face; guard sub 1.5–3.07 ================= */
function shot7(c, u) {
  const z = 1.0 * (1 + .06 * ss(0, 4, u)), st = Object.assign(P7.pose('lieBed', { side: -1 }), { E: 'exhausted', t: 0 }), sc = 3.0, bx = 880, by = 940, FXp = bx - 480, FYp = by - 130;
  const lit = ss(1.3, 2.3, u), flutter = lit * (.5 - .5 * Math.cos(TAU * 1.4 * (u - 1.8))) * ss(1.6, 1.9, u) * (1 - ss(3.2, 3.6, u));
  st.blink = 1 - .7 * flutter; st.E = N7.exprMix(EXH, E.painHold, .25 * lit);
  c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2);
  let gr = c.createLinearGradient(0, 560, 0, 1920); gr.addColorStop(0, '#0b1018'); gr.addColorStop(1, '#161d28'); c.fillStyle = '#080c13'; c.fillRect(-200, 0, 1500, 1920); c.fillStyle = gr; c.fillRect(-200, 560, 1500, 1400);
  c.strokeStyle = 'rgba(80,100,130,.3)'; c.lineWidth = 2.5; for (let i = -10; i < 22; i++) { c.beginPath(); c.moveTo(540 + (i - 5) * 60, 560); c.lineTo(540 + (i - 5) * 260, 2000); c.stroke(); } for (let k = 0; k < 12; k++) { const y = 560 + Math.pow(k / 11, 1.6) * 1400; c.beginPath(); c.moveTo(-200, y); c.lineTo(1300, y); c.stroke(); }
  // guard: flat silhouette runs in from the far right (grows), holds a flashlight; its beam swings across the floor onto Natee's face
  const gt = ss(.2, 3.3, u), gx = lerp(1180, 640, gt), gh = lerp(190, 620, gt), gfy = lerp(760, by + 420, gt), ph = u * 11, sx = gx - gh * .22, sy = gfy - gh * .46;
  const tx = lerp(700, FXp + 20, ss(.3, 1.9, u)), ty = lerp(800, FYp + 30, ss(.3, 1.9, u));
  const front = gfy > by + 60, guard = () => guardFig(c, gx, gfy, gh, ph * (1 - .6 * ss(2.6, 3.4, u))); if (!front) guard();
  contactShadow(c, bx - 150, by + 6, 640, .55);
  drawLit(c, g => nat(g, 7, bx, by, sc, st), { light: { x: FXp, y: FYp, r: 900, a: .06 + .20 * lit, col: '255,246,215' }, ambA: .34, rim: { x0: 0, x1: 700, a: .05 } });
  c.save(); c.globalCompositeOperation = 'lighter'; const len = Math.hypot(tx - sx, ty - sy), ang = Math.atan2(ty - sy, tx - sx), wd = 90 + 110 * gt, a = Math.min(1, .3 + u * .5);
  const g2 = c.createLinearGradient(sx, sy, tx, ty); g2.addColorStop(0, `rgba(255,248,215,${a * .38})`); g2.addColorStop(1, `rgba(255,248,215,${a * .10})`); c.fillStyle = g2; c.beginPath(); c.moveTo(sx, sy); c.lineTo(tx + Math.cos(ang + 1.57) * wd, ty + Math.sin(ang + 1.57) * wd); c.lineTo(tx - Math.cos(ang + 1.57) * wd, ty - Math.sin(ang + 1.57) * wd); c.closePath(); c.fill();
  const pool = c.createRadialGradient(tx, ty, 10, tx, ty, wd * 1.7); pool.addColorStop(0, `rgba(255,246,210,${a * .12})`); pool.addColorStop(1, 'rgba(255,246,210,0)'); c.fillStyle = pool; c.fillRect(tx - wd * 2, ty - wd * 2, wd * 4, wd * 4); c.restore();
  c.fillStyle = '#cfd5dc'; c.save(); c.translate(sx, sy); c.rotate(ang); c.fillRect(-6, -7, 46, 14); c.fillStyle = '#fff6d8'; c.fillRect(38, -9, 8, 18); c.restore();
  if (front) guard(); c.restore(); vignette(c, .45);
}

const FN = [shot1, shot2, shot3, shot4, shot5, shot6, shot7];
window.DUR = DUR;
window.renderAt = t => { t = clamp(t, 0, DUR - 1e-4); let i = 0; while (i < 6 && t >= SHOTS[i + 1]) i++; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  FN[i](ctx, t - SHOTS[i]); drawSub(ctx, 'คุณ! คุณ!', SUBCOL.guard, t, 27.5, 29.07); window.S02_SHOT = i + 1; };
