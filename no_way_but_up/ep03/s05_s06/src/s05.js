/* NO WAY BUT UP EP.03 — S05 "บันไดหนีไฟ" (40.0 s) — silent picture, embedded subtitle.
   Models: v8 = stand/walk/back views, v7 = sit/hug/cry poses (v8 pelvis sinks when seated). Gown colours = override in this page only.
   Shots (scene seconds): 0 / 5 / 10 / 16 / 23 / 27 / 33 / 37.  Silence 24.0–26.0 (inside shot 5).  Inner-voice sub 28.0–31.47. */
const DUR = 40.0, FY = 1500;
const SHOTS = [0, 5, 10, 16, 23, 27, 33, 37, 40];
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
setGown();

/* ---------------- cached stairwell background (landing, back wall + oblique side wall at the left) ---------------- */
const BG = {};
const X0 = -140, Y0 = -200, BW = 1360, BH = 2400, K = 1.1;
function landing() {
  if (BG.land) return BG.land;
  return BG.land = layer(X0, Y0, BW, BH, K, g => {
    // back wall
    let gr = g.createLinearGradient(0, Y0, 0, FY); gr.addColorStop(0, '#3f4a55'); gr.addColorStop(.35, '#5b6873'); gr.addColorStop(1, '#4b5760'); g.fillStyle = gr; g.fillRect(X0, Y0, BW, FY - Y0);
    concrete(g, X0, Y0, BW, FY - Y0, 'rgba(0,0,0,0)', 11, 9000);
    // formwork joints + tie holes
    g.strokeStyle = 'rgba(25,32,40,.30)'; g.lineWidth = 2; for (let y = 150; y < FY; y += 330) { g.beginPath(); g.moveTo(X0, y); g.lineTo(X0 + BW, y); g.stroke(); }
    for (let x = 240; x < X0 + BW; x += 420) { g.beginPath(); g.moveTo(x, Y0); g.lineTo(x, FY); g.stroke(); }
    for (let y = 300; y < FY - 200; y += 330) for (let x = 240 + 210; x < X0 + BW; x += 210) { g.fillStyle = 'rgba(20,26,32,.45)'; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); g.fillStyle = 'rgba(200,215,225,.15)'; g.beginPath(); g.arc(x - 1, y - 1.5, 3, 0, TAU); g.fill(); }
    // water stains
    for (let i = 0; i < 9; i++) { const sx = 60 + hash(i * 3) * 1050, sy = 200 + hash(i + 40) * 700, sl = 200 + hash(i + 7) * 500, sg = g.createLinearGradient(0, sy, 0, sy + sl); sg.addColorStop(0, 'rgba(25,35,40,.0)'); sg.addColorStop(.3, 'rgba(25,35,40,.16)'); sg.addColorStop(1, 'rgba(25,35,40,0)'); g.fillStyle = sg; g.fillRect(sx, sy, 14 + hash(i + 2) * 26, sl); }
    // painted dado (lower wall)
    gr = g.createLinearGradient(0, 1080, 0, FY); gr.addColorStop(0, '#5f7168'); gr.addColorStop(1, '#4d5f58'); g.fillStyle = gr; g.fillRect(X0, 1080, BW, FY - 1080);
    concrete(g, X0, 1080, BW, FY - 1080, 'rgba(0,0,0,0)', 77, 3200);
    g.fillStyle = '#3a4a43'; g.fillRect(X0, 1076, BW, 8); g.fillStyle = 'rgba(210,225,215,.25)'; g.fillRect(X0, 1072, BW, 3);
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(190,200,190,' + (.05 + hash(i) * .08) + ')'; const sx = X0 + hash(i * 5) * BW, sy = 1120 + hash(i + 3) * 340; g.beginPath(); g.ellipse(sx, sy, 20 + hash(i + 9) * 50, 3 + hash(i + 2) * 4, -.1, 0, TAU); g.fill(); }   // scuffs
    // baseboard
    g.fillStyle = '#2c3832'; g.fillRect(X0, FY - 34, BW, 34); g.fillStyle = 'rgba(200,215,205,.22)'; g.fillRect(X0, FY - 34, BW, 3);
    // stair flight going up on the right (stringer + treads + rail)
    const sx0 = 700, steps = 9, rise = 52, run = 54;
    g.fillStyle = '#30393f'; g.beginPath(); g.moveTo(sx0, FY); for (let i = 0; i < steps; i++) { g.lineTo(sx0 + i * run, FY - i * rise); g.lineTo(sx0 + (i + 1) * run, FY - i * rise); } g.lineTo(sx0 + steps * run + 400, FY - steps * rise); g.lineTo(sx0 + steps * run + 400, FY); g.closePath(); g.fill();
    for (let i = 0; i < steps + 7; i++) { const yy = FY - (i + 1) * rise, xx = sx0 + i * run; g.fillStyle = '#6c767e'; g.fillRect(xx, yy, run + 400, 9); g.fillStyle = '#1f262b'; g.fillRect(xx + 1, yy + 9, run + 400, rise - 9); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(xx, yy + 9, run + 400, 8); }
    // handrail (dark green steel) along the flight
    g.strokeStyle = '#142a22'; g.lineWidth = 12; g.beginPath(); g.moveTo(sx0 - 40, FY - 150); g.lineTo(sx0 - 40 + 20 * run, FY - 150 - 20 * rise * 1.0); g.stroke();
    g.strokeStyle = '#2c5a47'; g.lineWidth = 4; g.beginPath(); g.moveTo(sx0 - 40, FY - 156); g.lineTo(sx0 - 40 + 20 * run, FY - 156 - 20 * rise); g.stroke();
    for (let i = 0; i < 12; i++) { const px = sx0 - 40 + i * 108, py = FY - 150 - i * 108 * rise / run; g.strokeStyle = '#142a22'; g.lineWidth = 7; g.beginPath(); g.moveTo(px, py + 6); g.lineTo(px, py + 150 + i * 108 * rise / run - (i * 108 * rise / run) * 0 + 0 > FY ? FY : py + 190); g.stroke(); }
    // exit sign (small, bright green, pictogram only)
    g.fillStyle = '#0d1a14'; rr(g, 905, 430, 150, 74, 8); g.fill(); g.fillStyle = '#35e07a'; rr(g, 912, 437, 136, 60, 5); g.fill(); g.fillStyle = '#0c2a1a'; g.beginPath(); g.arc(950, 456, 7, 0, TAU); g.fill(); g.lineWidth = 6; g.strokeStyle = '#0c2a1a'; g.beginPath(); g.moveTo(950, 463); g.lineTo(944, 483); g.moveTo(950, 465); g.lineTo(966, 474); g.moveTo(950, 465); g.lineTo(938, 472); g.moveTo(944, 483); g.lineTo(932, 490); g.stroke(); g.beginPath(); g.moveTo(985, 484); g.lineTo(1030, 484); g.lineTo(1018, 472); g.moveTo(1030, 484); g.lineTo(1018, 496); g.stroke();
    // floor
    gr = g.createLinearGradient(0, FY, 0, Y0 + BH); gr.addColorStop(0, '#3d464d'); gr.addColorStop(1, '#262d33'); g.fillStyle = gr; g.fillRect(X0, FY, BW, Y0 + BH - FY); concrete(g, X0, FY, BW, Y0 + BH - FY, 'rgba(0,0,0,0)', 31, 9000);
    g.strokeStyle = 'rgba(10,14,18,.5)'; g.lineWidth = 3; for (let i = -3; i < 9; i++) { g.beginPath(); g.moveTo(540 + i * 140, FY); g.lineTo(540 + i * 330, Y0 + BH); g.stroke(); }
    g.beginPath(); g.moveTo(X0, FY + 150); g.lineTo(X0 + BW, FY + 150); g.stroke();
    // cracks
    g.strokeStyle = 'rgba(8,10,12,.7)'; g.lineWidth = 3; const crack = (x, y, a, n, s) => { g.beginPath(); g.moveTo(x, y); for (let i = 0; i < n; i++) { a += (hash(x + i * 3.3 + s) - .5) * 1.1; x += Math.cos(a) * 34; y += Math.sin(a) * 18 + 6; g.lineTo(x, y); } g.stroke(); };
    crack(430, FY + 20, .3, 16, 1); crack(300, FY + 80, .05, 14, 2); crack(760, FY + 60, -.1, 12, 3); crack(560, FY + 200, .5, 9, 4); g.lineWidth = 1.5; crack(430, FY + 20, .9, 7, 8); crack(640, FY + 130, .2, 8, 9);
    g.fillStyle = 'rgba(200,215,225,.06)'; g.fillRect(X0, FY + 6, BW, 4);
    // side wall, oblique (left): darker concrete strip that recedes
    g.fillStyle = '#323b44'; g.beginPath(); g.moveTo(X0, -330); g.lineTo(235, -40); g.lineTo(235, FY + 4); g.lineTo(X0, FY + 280); g.closePath(); g.fill();
    g.save(); g.clip(); concrete(g, X0, Y0, 400, BH, 'rgba(0,0,0,0)', 53, 3500); gr = g.createLinearGradient(X0, 0, 235, 0); gr.addColorStop(0, 'rgba(0,0,0,.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(X0, Y0, 400, BH);
    g.fillStyle = '#42505a'; g.fillRect(X0, 1010, 400, 7); g.restore();
    g.fillStyle = 'rgba(185,205,220,.5)'; g.fillRect(232, -40, 4, FY + 44);   // corner highlight
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(236, -40, 18, FY + 44);        // corner occlusion
    g.fillStyle = '#26313a'; g.beginPath(); g.moveTo(X0, FY + 280); g.lineTo(235, FY + 4); g.lineTo(235, FY + 12); g.lineTo(X0, FY + 300); g.closePath(); g.fill();
  });
}
/* neon tube + light pool, drawn each frame (world) */
function neonLight(c, t, cx, cy, strength) {
  const f = neon(t); c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(cx, cy, 20, cx, cy + 300, 900); g.addColorStop(0, `rgba(200,235,215,${.20 * f * strength})`); g.addColorStop(1, 'rgba(200,235,215,0)'); c.fillStyle = g; c.fillRect(cx - 900, cy - 300, 1800, 2000); c.restore();
  c.fillStyle = '#1b2227'; rr(c, cx - 290, cy - 16, 580, 30, 6); c.fill(); c.fillStyle = `rgba(226,246,236,${.95 * f})`; rr(c, cx - 276, cy - 9, 552, 16, 8); c.fill();
}
function contactShadow(c, x, fy, w, a) { const g = c.createRadialGradient(x, fy, 4, x, fy, w); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.translate(0, fy); c.scale(1, .16); c.translate(0, -fy); c.fillStyle = g; c.fillRect(x - w, fy - w, w * 2, w * 2); c.restore(); }

/* ---------------- helpers ---------------- */
const V = (x, y) => [x, y];
const headW = (st, x, fy, sc) => joint(st, 'head', x, fy, sc);
/* camera that puts the head at (hx, hy) fraction of the frame at zoom z */
function frameHead(c, st, x, fy, sc, z, hx, hy) { const h = headW(st, x, fy, sc); camera(c, h[0] + (.5 - hx) * W / z, h[1] + (.5 - hy) * H / z, z); }
function wallShadow(c, cam, fn, dx, dy, a) {   // cast shadow on the back wall: the real module drawn flat (single colour), offset
  const s = silhouette(g => { g.save(); cam(g); fn(g); g.restore(); }, '#070b10'); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(s, dx, dy); c.restore();
}
function dust(c, t, n, sp, a, seed) {   // wind-blown specks (screen space)
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < n; i++) { const r = hash(i * 7 + seed), x = ((r * W * 1.4 - t * sp * (.6 + hash(i + 3 + seed)) * 400) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * .2, y = H * (.1 + .8 * hash(i * 3 + 1 + seed)) + Math.sin(t * 1.3 + i) * 12; c.fillStyle = `rgba(225,235,235,${a * (.4 + .6 * hash(i + 9))})`; c.beginPath(); c.ellipse(x, y, 7 + 14 * hash(i + 5), 1.6, 0, 0, TAU); c.fill(); } c.restore();
}
function wind(c, t, a) {   // long faint wind streaks
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const sp = .5 + hash(i) * .6, x = (((1 - ((t * sp * .55 + hash(i + 4)) % 1))) * 1500) - 200, y = 200 + hash(i * 3 + 2) * 1500, L = 140 + hash(i + 7) * 220; c.strokeStyle = `rgba(215,230,230,${a * (.5 + .5 * hash(i + 11))})`; c.lineWidth = 2 + hash(i) * 3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + L / 2, y + 10 * Math.sin(t + i), x + L, y); c.stroke(); } c.restore();
}
const cryE = k => Object.assign({}, N7.EXPR.cry, { stream: k, tear: 1 });
const SIT_X = 420, SC = 2.7;

/* ================= shot 1 (B, 5 s, 0–5): fire door opens, Natee staggers out (waist-up, profile) ================= */
function shot1(c, u) {
  const th = TAU * .4 * u * 1.0, A = 13, lift = 11, walkX = 600 + 52 * u, z = 1.45 + .09 * ss(0, 5, u), sc = 2.7, step = Math.sin(th);
  const leg = (o, off) => V(o + A * Math.sin(th + off), 153 - lift * Math.max(0, Math.cos(th + off)));
  const st = Object.assign(P7.pose('stand'), { prof: 1, hprof: 1, dir: 1, lean: .06 + .03 * step, hipH: 156 - 2 * Math.abs(Math.cos(th)), headTilt: .12 + .03 * step, headDrop: 5, fNw: leg(-6, 0), fFw: leg(8, Math.PI), kneePrefN: V(1, -.3), kneePrefF: V(1, -.3), E: 'exhausted', shAN: 4 + 18 * step, elAN: 12, wrAN: -4, shAF: -4 - 14 * step, elAF: 10, wrAF: 4 });
  c.save(); camera(c, 640 + 52 * u * .9, 850, z); const hinge = 380, dw = 360, dt = 480;
  landing().draw(c);
  // doorway: frame + corridor beyond (warm-white fluorescent spill)
  const op = ss(.0, 1.4, u);   // leaf swing 0..1
  c.fillStyle = '#10171b'; rr(c, hinge - 26, dt - 26, dw + 52, FY - dt + 26, 6); c.fill();
  const cg = c.createLinearGradient(0, dt, 0, FY); cg.addColorStop(0, '#e9efe0'); cg.addColorStop(.5, '#cfd9c4'); cg.addColorStop(1, '#8e9b8f'); c.fillStyle = cg; c.fillRect(hinge, dt, dw, FY - dt);
  c.fillStyle = 'rgba(70,90,80,.25)'; c.fillRect(hinge, dt, dw, 60); for (let i = 0; i < 3; i++) { c.fillStyle = 'rgba(255,255,245,.85)'; c.fillRect(hinge + 60 + i * 110, dt + 24, 70, 10); }   // far ceiling tubes
  c.fillStyle = 'rgba(40,52,48,.35)'; c.fillRect(hinge + dw * .5 - 70, dt + 190, 140, FY - dt - 190);   // far corridor door
  c.fillStyle = '#d4ddcf'; c.fillRect(hinge, FY - 60, dw, 60);
  // leaf (steel, green-grey) swung outward at the hinge side: foreshortened slab
  const lw = lerp(dw, 70, op), lx = hinge - 26; c.fillStyle = '#4c5f58'; c.strokeStyle = '#141c19'; c.lineWidth = 5; c.beginPath(); c.moveTo(lx, dt - 8); c.lineTo(lx - lw * .35, dt - 8 - lw * .06); c.lineTo(lx - lw * .35, FY + 10 + lw * .05); c.lineTo(lx, FY); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#6c8077'; c.fillRect(lx - lw * .33, dt + 250, lw * .3, 16);
  // floor spill of corridor light (additive, steady)
  c.save(); c.globalCompositeOperation = 'lighter'; const fg = c.createLinearGradient(0, FY, 0, FY + 420); fg.addColorStop(0, 'rgba(230,240,215,.32)'); fg.addColorStop(1, 'rgba(230,240,215,0)'); c.fillStyle = fg; c.beginPath(); c.moveTo(hinge, FY); c.lineTo(hinge + dw, FY); c.lineTo(hinge + dw + 420, FY + 420); c.lineTo(hinge - 300, FY + 420); c.closePath(); c.fill(); c.restore();
  neonLight(c, u, 640, 40, 1);
  const hip = 1450; contactShadow(c, walkX, FY + 14, 200, .5);
  nat(c, 8, walkX, FY, sc, st); gauze(c, st, walkX, FY, sc, 'N');
  c.restore(); dust(c, u, 14, .5, .25, 3); vignette(c, .9);
}

/* ================= shot 2 (B, 5 s, 5–10): hands on the rail, looking down the stair well (back view) ================= */
function wellBG(c, cx, cy, s, t) {   // looking down a square-spiral shaft: concentric floors shrinking toward the bottom
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#46535e'); g.addColorStop(1, '#0a0e12'); c.fillStyle = g; c.fillRect(-300, -900, W + 600, H + 2400);
  for (let i = 0; i < 9; i++) {
    const k = Math.pow(.72, i), w = 1500 * k * s, h = 900 * k * s, x = cx - w / 2 + i * 6 * s, y = cy + i * 90 * s * k * 1.4 - h / 2;
    const shade = 1 - i / 9; c.fillStyle = `rgb(${Math.round(98 * shade + 8)},${Math.round(112 * shade + 10)},${Math.round(120 * shade + 12)})`; rr(c, x, y, w, h, 4 * k); c.fill();
    c.strokeStyle = `rgba(10,18,14,.8)`; c.lineWidth = Math.max(1, 7 * k); c.stroke();
    // tread lines of the flight on the right side + dark green rail
    c.strokeStyle = `rgba(20,30,34,.55)`; c.lineWidth = Math.max(1, 2.4 * k); for (let j = 1; j < 8; j++) { const tx = x + w * .62 + j * w * .045; c.beginPath(); c.moveTo(tx, y + 6 * k); c.lineTo(tx, y + h - 6 * k); c.stroke(); }
    c.strokeStyle = '#1f4a3a'; c.lineWidth = Math.max(1.2, 6 * k); c.beginPath(); c.moveTo(x + w * .6, y + h * .98); c.lineTo(x + w * .98, y + h * .98); c.stroke();
    // ceiling-less fluorescent at this landing (glow)
    if (i > 0) { c.fillStyle = `rgba(210,240,225,${.35 * shade * neon(t + i)})`; rr(c, x + w * .12, y + h * .3, w * .14, Math.max(3, 14 * k), 4); c.fill(); }
  }
  g = c.createRadialGradient(cx, cy + 300 * s, 20, cx, cy + 300 * s, 760 * s); g.addColorStop(0, 'rgba(4,6,8,.85)'); g.addColorStop(1, 'rgba(4,6,8,0)'); c.fillStyle = g; c.fillRect(-100, -100, W + 200, H + 200);
  c.fillStyle = 'rgba(80,230,140,.55)'; c.beginPath(); c.arc(cx + 130 * s, cy + 430 * s, 7 * s, 0, TAU); c.fill();   // a tiny exit sign very far below
}
/* arm3d (FK, 3D) back view: shoulders flexed forward, elbows bent, forearms parallel, fists on the rail ~ shoulder width apart */
function railArms(fl, el) { return { arm3d: true, yaw: 180, abdN: 3, flN: fl, elN: el, twN: 0, wrN: 0, abdF: 3, flF: fl, elF: el, twF: 0, wrF: 0, handN: 'grip', handF: 'grip' }; }
function a3screen(st, x, fy, sc, side, key) {   // screen point of an arm3d joint (back view: screen.x = cx - X, screen.y = cy + Y)
  const r = N7.rig(st), sN = N7.toWorld(r, r.shN, x, fy, sc), sF = N7.toWorld(r, r.shF, x, fy, sc), cx = (sN[0] + sF[0]) / 2, cy = (sN[1] + sF[1]) / 2, A = NATEE7ARM3D.solve(r, st, side), P = A[key];
  return [cx - P[0] * sc, cy + P[1] * sc];
}
function gauzeBelly(c, st, x, fy, sc, side) {   // white wrap on the bare forearm just below the rolled cuff (3D wrist point + straight down to the fist)
  const w = a3screen(st, x, fy, sc, side, 'W'), k = sc / 2.9, hw = 17 * k, y0 = w[1] + 8 * k, y1 = w[1] + 80 * k;
  c.save(); c.lineJoin = 'round'; c.beginPath(); c.moveTo(w[0] - hw, y0); c.lineTo(w[0] + hw, y0); c.lineTo(w[0] + hw * .92, y1); c.lineTo(w[0] - hw * .92, y1); c.closePath(); c.fillStyle = '#f4f1ea'; c.fill(); c.strokeStyle = '#1c2232'; c.lineWidth = 2.2; c.stroke();
  c.strokeStyle = 'rgba(150,140,125,.55)'; c.lineWidth = 1.4; for (let i = 1; i < 5; i++) { const y = lerp(y0, y1, i / 5); c.beginPath(); c.moveTo(w[0] - hw, y); c.lineTo(w[0] + hw, y); c.stroke(); } c.restore();
}
function shot2(c, u) {
  const z = 1.0 + .06 * ss(0, 5, u), sc = 2.9, bx = 540, fy = 1900, br = Math.sin(TAU * u / 2.5), bow = ss(0, 2.2, u);   // breath: 1 cycle / 2.5 s
  const st = Object.assign(P7.pose('standBack'), railArms(30 + 3.5 * br, 30 - 2 * br), { lean: .018 + .006 * br, headW: V(0, -31 - 4 * bow), headDrop: 5 + 4 * bow, hipH: 163 - 1.2 * br, E: 'exhausted' });
  for (const k of ['shAN', 'elAN', 'wrAN', 'shAF', 'elAF', 'wrAF']) delete st[k];
  const hy = headW(st, bx, fy, sc); c.save(); camera(c, 540, hy[1] + (.5 - .40) * H / z + 40, z);
  wellBG(c, 540, 1150, 1.3, u);
  const hw = a3screen(st, bx, fy, sc, 'N', 'W'), railY = hw[1] + 128 * sc / 2.9;
  c.fillStyle = '#0c1c16'; rr(c, -200, railY - 14, W + 400, 30, 14); c.fill(); c.fillStyle = '#2f6a54'; rr(c, -200, railY - 11, W + 400, 8, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(-200, railY - 11, W + 400, 2);
  for (let i = -1; i < 8; i++) { c.fillStyle = '#0f241c'; c.fillRect(i * 170 + 40, railY + 12, 14, 360); } c.fillStyle = '#0f241c'; c.fillRect(-200, railY + 330, W + 400, 12);
  nat(c, 8, bx, fy, sc, st); gauzeBelly(c, st, bx, fy, sc, 'N');
  if (window.DBG) for (const sd of ['N', 'F']) for (const k of ['S', 'E', 'W']) { const q = a3screen(st, bx, fy, sc, sd, k); c.fillStyle = k === 'W' ? '#f0f' : k === 'E' ? '#ff0' : '#0f0'; c.beginPath(); c.arc(q[0], q[1], 8, 0, TAU); c.fill(); }
  c.restore(); wind(c, u, .22); dust(c, u, 16, 1.0, .3, 9); vignette(c, 1);
}

/* ================= wall poses (v7) ================= */
const HUG = { shAF: 80, elAF: -30, wrAF: 0, shAN: 75, elAN: 80 };
const hugP = E => Object.assign(P7.pose('hugFace'), HUG, { E });
const sitW = o => Object.assign(P7.pose('sitWall'), { E: 'exhausted' }, o || {});

/* ================= shot 3 (A, 6 s, 10–16): back-step, knees give, slides down the wall ================= */
function nStep(u) {
  const stand = Object.assign(P7.pose('stand'), { prof: 1, hprof: 1, dir: 1, E: 'exhausted', lean: -.02 });
  const stag = Object.assign(P7.pose('sway'), { prof: 1, hprof: 1, dir: 1, lean: -.10, hipH: 152, headTilt: .12, headDrop: 5, fNw: V(-34, 144), fFw: V(22, 152), E: 'exhausted' });
  const buck = Object.assign(P7.pose('stand'), { prof: 1, hprof: 1, dir: 1, hipH: 112, lean: -.15, headTilt: .16, headDrop: 7, fNw: V(-4, 104), fFw: V(22, 104), kneePrefN: V(1, -.2), kneePrefF: V(1, -.2), E: 'exhausted' });
  const s1 = sitW({ hipH: 58, lean: -.15, fNw: V(66, 50), fFw: V(84, 50), hNw: V(36, 10), hFw: V(52, 8), headTilt: .12, headDrop: 5 }), s2 = sitW({ hipH: 30, lean: -.08, fNw: V(98, 22), fFw: V(116, 22), hNw: V(44, 14), hFw: V(60, 14), headTilt: .1, headDrop: 5 });
  return P7.seq([[0, stand], [1.0, stand], [1.9, stag], [2.7, stag], [3.5, buck], [3.95, s1], [4.35, s2], [5.0, sitW()], [6, sitW()]], u);
}
function shot3(c, u) {
  const st = nStep(u), z = 1.12 + .07 * ss(0, 6, u), sx = SIT_X + lerp(190, 0, ss(1.3, 3.8, u)) - 6 * ss(3.8, 5.2, u);
  const cam = g => camera(g, 600, 1090, z), draw = g => nat(g, 7, sx, FY, SC, st);
  c.save(); cam(c); landing().draw(c); neonLight(c, u + 2.1, 640, 70, 1); contactShadow(c, sx + 20, FY + 12, 240, .5); c.restore();
  wallShadow(c, cam, draw, 95 * z, -10, .22);
  c.save(); cam(c); draw(c); gauze(c, st, sx, FY, SC, 'N'); c.restore(); vignette(c, .9);
}

/* ================= shot 4 (A, 7 s, 16–23): sits against the wall, hammer-fist strikes DOWN low onto the wall at hip level ================= */
const HITS = [2.2, 2.95, 3.7, 4.5, 5.4];                  // strike instants (local s)
const F_REST = V(46, -66), F_UP = V(-50, -60), F_HIT = V(-76, -20), F_RECOIL = V(-68, -30), F_END = V(-76, -20);   // hand rel. hip: rest on knee, wind-up (chest level at most), strike low on wall, recoil, pressed
function fistKeys() { const k = [[0, F_REST], [1.2, F_REST]]; HITS.forEach((h, i) => { k.push([h - (i ? .5 : .85), i ? F_RECOIL : F_REST], [h - .13, F_UP], [h, F_HIT], [h + .06, F_RECOIL]); }); k.push([HITS[4] + .5, F_END], [7, F_END]); return k; }
const FK = fistKeys();
function fistAt(u) {
  let i = 0; while (i + 1 < FK.length && u > FK[i + 1][0]) i++; if (i + 1 >= FK.length) return FK[FK.length - 1][1]; const a = FK[i], b = FK[i + 1], k = clamp((u - a[0]) / (b[0] - a[0])), e = (b[1] === F_HIT) ? k * k * k : k * k * (3 - 2 * k);   // fast, accelerating on the way down
  return V(lerp(a[1][0], b[1][0], e), lerp(a[1][1], b[1][1], e));
}
const imp = u => { let m = 0; for (const h of HITS) if (u >= h) m += Math.exp(-(u - h) / .13); return m; };
function s4state(u) {
  const f = fistAt(u), m = imp(u), end = ss(5.9, 6.6, u), tr = u > 6.0 ? Math.sin(u * 46) * .5 + Math.sin(u * 31 + 1) * .5 : 0, up = clamp((-60 - f[1]) / -30 * -1);   // up: 0 low .. 1 raised
  const raised = ss(-24, -60, f[1]);
  const st = Object.assign(P7.pose('sitWallCry'), { prof: 1, hprof: 1, dir: 1, E: cryE(1), mouth: 'ah', blink: 1, hNw: V(f[0], f[1] + .8 * tr), handN: 'fist', elbowPrefN: V(0, 1), lean: -.03 + .02 * m - .02 * raised + .30 * end, headDrop: 2 + 3 * m + 10 * end, headTilt: lerp(.02 + .06 * m, -.17, raised) + .5 * end + .02 * tr, hFw: V(70, -78) });
  return st;
}
function shot4(c, u) {
  const st = s4state(u), m = imp(u), z = 1.5 * (1 + .03 * ss(0, 7, u)), cam = g => camera(g, 430, FY - 200, z), shake = 3 * m * Math.sin(u * 70);
  c.save(); cam(c); c.translate(shake, 0); landing().draw(c); neonLight(c, u + 3.1, 640, 70, 1); c.restore();
  c.save(); cam(c); contactShadow(c, SIT_X + 70, FY + 12, 260, .5); c.restore();
  const draw = g => nat(g, 7, SIT_X, FY, SC, st); wallShadow(c, cam, draw, 120 * z, -6, .2);
  c.save(); cam(c); draw(c); gauze(c, st, SIT_X, FY, SC, 'N'); c.restore();
  // lime dust at the impact point (fist at the strike key), falling with gravity
  const hitPt = joint(s4state(HITS[0]), 'wrN', SIT_X, FY, SC);
  c.save(); cam(c); for (let h = 0; h < HITS.length; h++) { const a = u - HITS[h]; if (a < 0 || a > 1.0) continue; for (let i = 0; i < 12; i++) { const r1 = hash(h * 40 + i), r2 = hash(h * 40 + i + 7), vx = (r1 - .15) * 60, vy = -10 + r2 * 30, px = hitPt[0] + 4 + vx * a * .8, py = hitPt[1] + vy * a + 220 * a * a * (.4 + r1 * .3), al = (1 - a / 1.0) * .8;
      c.fillStyle = `rgba(205,210,208,${al})`; c.beginPath(); c.arc(px, py, 2 + 3.5 * r2 * (1 - a * .4), 0, TAU); c.fill(); } } c.restore();
  vignette(c, 1);
}

/* ================= shot 5 (A, 4 s, 23–27): looks up, tears, silent scream; absolute stillness 24.0–26.0 (local 1.0–3.0) ================= */
function shot5(c, u) {
  const fromHug = hugP(cryE(.7)), up = Object.assign(P7.pose('sitWallCry'), { mouth: 'ah', E: cryE(1), headTilt: -.2, look: V(0, -.9) });
  const st = P7.blend(fromHug, up, ss(.0, .95, u));
  const stream = u < 1.0 ? 1 : u > 3.0 ? 1 : 1;       // tear track constant (still) — no animation inside the silence
  st.E = cryE(stream);
  // camera: push-in only OUTSIDE the silence (+2.5 % before, +3.5 % after), dead still between
  const zk = 1 + .025 * ss(0, 1, u) + .035 * ss(3.0, 4, u), z = 2.25 * zk, cam = g => frameHead(g, st, SIT_X, FY, SC, z, .5, .44);
  c.save(); cam(c); landing().draw(c); neonLight(c, 2.4, 640, 70, 1); contactShadow(c, SIT_X + 70, FY + 12, 260, .5); c.restore();
  const draw = g => nat(g, 7, SIT_X, FY, SC, st); wallShadow(c, cam, draw, 120 * z, -6, .2);
  c.save(); cam(c); draw(c); gauze(c, st, SIT_X, FY, SC, 'N'); c.restore(); vignette(c, 1.05);
}

/* ================= shot 6 (A, 6 s, 27–33): sound returns — gasping, wind, sub 28.0–31.47 ================= */
function shot6(c, u) {
  const br = Math.sin(u * 7.2) * .5 + Math.sin(u * 3.1 + 1.3) * .5, gasp = Math.max(0, Math.sin(u * 3.6 - .4)) ** 3, hitch = (u > 2.4 && u < 2.8) ? Math.sin((u - 2.4) * 7.85) : 0;
  const opn = Math.max(0, Math.sin(u * 3.6 + 1.0)), mouth = opn > .55 ? 'ah' : opn > .25 ? 'oh' : 'mm';
  const st = Object.assign(P7.pose('sitWallCry'), { mouth, E: Object.assign({}, N7.EXPR.exhaustedTear, { stream: .9, tear: 1 }), headTilt: -.08 + .05 * br, headDrop: 2 + 2 * gasp, lean: -.02 + .03 * gasp - .02 * hitch, look: V(0, -.4 + .3 * gasp) });
  const z = 1.8 * (1 + .06 * ss(0, 6, u)), cam = g => frameHead(g, st, SIT_X, FY, SC, z, .5, .40);
  c.save(); cam(c); landing().draw(c); neonLight(c, 1.2 + u, 640, 70, 1); contactShadow(c, SIT_X + 70, FY + 12, 260, .5); c.restore();
  const draw = g => nat(g, 7, SIT_X, FY, SC, st); wallShadow(c, cam, draw, 100 * z, -6, .2);
  c.save(); cam(c); draw(c); gauze(c, st, SIT_X, FY, SC, 'N'); c.restore();
  wind(c, u, .18 + .22 * ss(0, 3, u)); dust(c, u, 22, 1.5 + ss(0, 3, u), .32, 21); vignette(c, 1.05);
  drawSub(c, 'เท่านี้… ยังไม่พออีกเหรอ', SUBCOL.inner, u, 1.0, 4.47);
}

/* ================= shot 7 (B, 4 s, 33–37): high angle, tiny in the big spiral, long shadow ================= */
function shot7(c, u) {
  const z = 1 + .06 * ss(0, 4, u); c.save(); camera(c, 540, 960, z);
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2d3740'); g.addColorStop(1, '#171d23'); c.fillStyle = g; c.fillRect(-200, -200, W + 400, H + 400);
  const cx = 540, cy = 980;   // square spiral seen from above: concentric flights down to the bottom landing
  for (let i = 0; i < 6; i++) {
    const r = 760 - i * 118, sh = .55 + i * .08; c.fillStyle = `rgb(${50 - i * 5},${60 - i * 6},${68 - i * 6})`; rr(c, cx - r, cy - r * 1.05, r * 2, r * 2.1, 6); c.fill(); c.strokeStyle = '#0d1311'; c.lineWidth = 8; c.stroke();
    c.strokeStyle = 'rgba(8,12,14,.6)'; c.lineWidth = 3; for (let j = 1; j < 9; j++) { const tt = j / 9; c.beginPath(); c.moveTo(cx - r + 14, cy - r * 1.05 + tt * (r * 2.1)); c.lineTo(cx - r + 118 - 20, cy - r * 1.05 + tt * (r * 2.1)); c.stroke(); }
    c.strokeStyle = '#2b5a47'; c.lineWidth = 7; rr(c, cx - r + 104, cy - r * 1.05 + 96, r * 2 - 208, r * 2.1 - 192, 4); c.stroke();   // green rail of the inner shaft
    c.fillStyle = `rgba(210,240,225,${.22 * neon(u + i)})`; rr(c, cx - 40, cy - r + 34, 80, 12, 6); c.fill();
  }
  c.fillStyle = '#0a0e11'; rr(c, cx - 150, cy - 160, 300, 320, 4); c.fill();   // dark bottom
  // landing where he sits (bottom-left of the spiral): concrete platform
  const px = 360, py = 1330; c.fillStyle = '#56626b'; rr(c, px - 270, py - 150, 540, 330, 6); c.fill(); concrete(c, px - 270, py - 150, 540, 330, 'rgba(0,0,0,0)', 61, 900); c.strokeStyle = '#0d1311'; c.lineWidth = 6; c.stroke();
  const sc = 1.25, st = sitW({ E: cryE(.5) });
  // long shadow: the module drawn flat (single colour), sheared away from the neon at the top (floor-projected)
  const fx = px, fy = py + 120, sil = silhouette(g2 => { g2.save(); g2.translate(fx, fy); N7.draw(g2, 0, 0, sc, st); g2.restore(); }, '#06090c');
  c.save(); c.globalAlpha = .55; c.translate(fx, fy); c.transform(1, 0, -1.7, -.55, 0, 0); c.drawImage(sil, -fx, -fy); c.restore();
  c.save(); c.translate(px, py + 120); c.scale(1, .86); N7.draw(c, 0, 0, sc, st); c.restore();
  c.restore(); wind(c, u, .1); vignette(c, 1.1);
}

/* ================= shot 8 (B, 3 s, 37–40): folded paper from the gown pocket, crushed in the fist ================= */
function paperNote(c, cx, cy, s, rot, crush) {
  c.save(); c.translate(cx, cy); c.rotate(rot); c.scale(s, s * (1 - .18 * crush)); const pw = 520, ph = 640;
  c.fillStyle = '#f2ecdd'; c.strokeStyle = '#2a2a30'; c.lineWidth = 4; c.beginPath(); c.moveTo(-pw / 2, -ph / 2); for (let i = 1; i <= 8; i++) c.lineTo(-pw / 2 + pw * i / 8 + (hash(i) - .5) * 24 * crush, -ph / 2 + (hash(i + 4) - .5) * 18 * crush); for (let i = 1; i <= 8; i++) c.lineTo(pw / 2 + (hash(i + 9) - .5) * 24 * crush, -ph / 2 + ph * i / 8 + (hash(i + 2) - .5) * 18 * crush); for (let i = 7; i >= 0; i--) c.lineTo(-pw / 2 + pw * i / 8 + (hash(i + 20) - .5) * 24 * crush, ph / 2 + (hash(i + 14) - .5) * 18 * crush); for (let i = 7; i >= 0; i--) c.lineTo(-pw / 2 + (hash(i + 31) - .5) * 24 * crush, -ph / 2 + ph * i / 8 + (hash(i + 17) - .5) * 18 * crush); c.closePath(); c.fill(); c.stroke();
  c.save(); c.clip(); c.strokeStyle = 'rgba(120,110,90,.35)'; c.lineWidth = 2.5; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(-pw / 2 + hash(i * 2 + 1) * pw, -ph / 2); const a = (hash(i * 5) - .5) * 1.4 * (.3 + crush); c.lineTo(-pw / 2 + hash(i * 2 + 1) * pw + a * ph, ph / 2); c.stroke(); } for (let i = 0; i < 12 * crush + 3; i++) { c.fillStyle = `rgba(90,80,60,${.05 + .08 * hash(i)})`; c.beginPath(); c.moveTo(-pw / 2, -ph / 2 + hash(i + 3) * ph); c.lineTo(pw / 2, -ph / 2 + hash(i + 8) * ph); c.lineTo(pw / 2, -ph / 2 + hash(i + 8) * ph + 22); c.lineTo(-pw / 2, -ph / 2 + hash(i + 3) * ph + 22); c.fill(); }
  c.strokeStyle = 'rgba(80,110,170,.5)'; c.lineWidth = 2; for (let i = 1; i < 12; i++) { c.beginPath(); c.moveTo(-pw / 2, -ph / 2 + i * 54); c.lineTo(pw / 2, -ph / 2 + i * 54); c.stroke(); } c.restore();
  c.fillStyle = '#1d2a55'; c.font = `800 66px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.rotate(-.025); c.fillText('ทำให้พ่อแม่', 0, -40); c.fillText('ภูมิใจ', 0, 56); c.restore();
  c.restore();
}
function shot8(c, u) {
  if (u < 1.25) {   // medium: the hand goes to the chest pocket and brings out a small folded paper
    const k = ss(.1, .85, u), st = sitW({ E: cryE(.35), hNw: V(lerp(60, 14, k), lerp(-70, -66, k)), handN: k > .6 ? 'grip' : 'relax', lean: .02 + .03 * k, headDrop: 4 }), z = 1.5 * (1 + .04 * ss(0, 1.25, u)), cam = g => frameHead(g, sitW(), SIT_X, FY, SC, z, .5, .43);
    c.save(); cam(c); landing().draw(c); neonLight(c, 3.6 + u, 640, 70, 1); contactShadow(c, SIT_X + 70, FY + 12, 260, .5); c.restore();
    const draw = g => nat(g, 7, SIT_X, FY, SC, st); wallShadow(c, cam, draw, 100 * z, -6, .2); c.save(); cam(c); draw(c); gauze(c, st, SIT_X, FY, SC, 'N');
    if (k > .55) { const hw = joint(st, 'wrN', SIT_X, FY, SC); c.save(); c.translate(hw[0] + 14, hw[1] - 4); c.rotate(-.5); c.fillStyle = '#f2ecdd'; c.strokeStyle = '#2a2a30'; c.lineWidth = 3; c.fillRect(-14, -26, 30, 42); c.strokeRect(-14, -26, 30, 42); c.restore(); }
    c.restore(); vignette(c, 1);
  } else {          // insert: the note, big, and a fist closing on it
    const v = (u - 1.25) / 1.75, crush = ss(.3, 1, v); let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a4650'); g.addColorStop(1, '#1b2228'); c.fillStyle = g; c.fillRect(0, 0, W, H); concrete(c, 0, 0, W, H, 'rgba(0,0,0,0)', 5, 900);
    c.save(); const z = 1 + .05 * v; camera(c, 540, 960, z);
    paperNote(c, 540, 840, lerp(1.0, .74, crush), -.05 + .05 * crush, crush);
    // fist (skin) closing from the right: four fingers + thumb over the paper, gown cuff with gauze at the wrist
    const f = ss(.1, .75, v), fx = lerp(1000, 590, f), fy = lerp(1000, 900, f), S = N7.COL, cl = ss(.45, 1, v);
    c.save(); c.translate(fx, fy); c.rotate(-.25); c.lineWidth = 5; c.strokeStyle = S.ol; c.fillStyle = S.skin;
    c.beginPath(); c.ellipse(0, 0, 150, 120, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = S.skinSh; c.beginPath(); c.ellipse(20, 40, 120, 60, 0, 0, Math.PI); c.fill();
    for (let i = 0; i < 4; i++) { c.fillStyle = S.skin; c.strokeStyle = S.ol; c.beginPath(); c.ellipse(lerp(-125, -70, cl) + i * 8, lerp(-78, -82, cl) + i * 52 - cl * 6, lerp(70, 84, cl), lerp(26, 33, cl), -.2 + cl * .1, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = S.skinDk; c.lineWidth = 3; c.beginPath(); c.moveTo(lerp(-150, -120, cl) + i * 8, lerp(-78, -82, cl) + i * 52 - 6); c.lineTo(lerp(-95, -52, cl) + i * 8, lerp(-78, -82, cl) + i * 52 - 6); c.stroke(); c.lineWidth = 5; }
    c.fillStyle = S.skin; c.beginPath(); c.ellipse(-30, -118, 70, 34, .5, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#f4f1ea'; c.strokeStyle = S.ol; c.beginPath(); c.roundRect(120, -92, 130, 188, 14); c.fill(); c.stroke(); c.fillStyle = S.shirt; c.beginPath(); c.roundRect(236, -108, 400, 220, 22); c.fill(); c.stroke(); c.restore();
    c.restore(); vignette(c, .9);
  }
}

/* ---------------- timeline ---------------- */
const FN = [shot1, shot2, shot3, shot4, shot5, shot6, shot7, shot8];
window.DUR = DUR;
window.renderAt = t => { t = clamp(t, 0, DUR - 1e-4); let i = 0; while (i < 7 && t >= SHOTS[i + 1]) i++; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); FN[i](ctx, t - SHOTS[i]); window.S05_SHOT = i + 1; };
