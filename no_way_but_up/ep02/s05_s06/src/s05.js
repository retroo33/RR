/* =====================================================================
   NO WAY BUT UP EP.02 — S05 "กลางคืน" (186.00–231.00) · TEST-FRAME STAGE (s05_s06_test_1).
   Approved card: ep02/s05_s06/S05_SCENE_PLAN_CARD.md (Bell's answers: E = lock the recorded narration (20:00 22:00 00:00 02:00),
   clock = hands only (no numerals), desk lamp + pen approved as new props). Timing: S05_S06_SHOT_TIMING_v1.md.
   One character (NATEE6B, module untouched). No clip on the character. No on-screen text. No SFX.
   Light model: scene drawn flat, then a navy "darkness" layer with a soft hole round the desk (the single warm lamp), then the emissive things
   (city lights, exit sign, screen-saver monitors, lamp head, lamp cone, laptop screen glow). Background layers are cached per RS.
   Reuses S02E2.H helpers (begin, pk, cl, lerpf, sst, hh, nBase, blinkK, dust) and the OFFICE prop drawers (plant, bin, exitSign, monitor, sticky).
   ===================================================================== */
const S05E2 = (() => {
  const HX = S02E2.H, { N, NP, O, begin, pk, cl, lerpf, sst, hh, nBase, blinkK, dust } = HX;
  const ST = (window.S05E2_STATE = {});
  ST.toScreen = (x, y) => [W / 2 + (x - ST.cam.cx) * ST.cam.z, H / 2 + (y - ST.cam.cy) * ST.cam.z];
  const OL = '#141a2a', rr = O.rr;
  const SW = 1100, SH = 1500, GY = 1000, NX = 270;                 // world: Natee's floor line GY, his rig origin x = NX (seated, faces right)
  const DT = GY - 142;                                              // desk top y (NATEE_PROPS6B.desk)
  const LAMP = { x: NX + 440, y: DT };
  const LJ = { x: LAMP.x - 96, y: LAMP.y - 204 }, SHADE = .98;                      // arm joint (where the shade hangs) and the shade axis angle (rad from straight down, towards the left) = the beam direction
  const MOUTH = { x: LJ.x - Math.sin(SHADE) * 28, y: LJ.y + Math.cos(SHADE) * 28 };   // centre of the shade opening: the cone starts here                              // lamp base on the desk, right of the folder stack
  const POOL = { x: NX + 130, y: GY - 215 };                        // centre of the lit area (between Natee's face, laptop and lamp)
  const CLK = { x: 640, y: 470, r: 46 };
  const SHOTS_T = [[186.00, 192.60, 'wide'], [192.60, 194.78, 'wake'], [194.78, 198.03, 'hands'], [198.03, 209.01, 'montage'], [209.01, 213.03, 'stare'], [213.03, 218.86, 'smile'], [218.86, 226.65, 'wallet'], [226.65, 231.00, 'wide2']];
  const T_CLK = [[0, 19.67], [198.4, 20.0], [199.35, 20.0], [199.75, 22.0], [200.55, 22.0], [200.95, 24.0], [201.45, 24.0], [201.85, 26.0]];   // [t, hours (24 = 00:00, 26 = 02:00)] eased between rows
  const clockH = t => { let i = 0; while (i + 1 < T_CLK.length && t >= T_CLK[i + 1][0]) i++; if (i + 1 >= T_CLK.length) return T_CLK[i][1]; const a = T_CLK[i], b = T_CLK[i + 1]; return lerpf(a[1], b[1], sst(a[0], b[0], t)); };
  const cupsAt = t => (t >= 198.9) + (t >= 199.9) + (t >= 201.0) + (t >= 203.2);
  const stackN = t => t < 200.9 ? 7 : t < 202.0 ? 5 : t < 207.0 ? 3 : 1;

  /* ---------- cached background (world coords, built once per RS) ---------- */
  const CA = { rs: 0 };
  const layer = (w, h, k, fn) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const x = c.getContext('2d'); x.scale(k, k); x.lineJoin = 'round'; x.lineCap = 'round'; fn(x); return c; };
  function darkObj(c, x, y, w, h, k, fn, a) {   // draw a daylight OFFICE prop (origin x,y in the world) then pull it into the night palette
    const cv = layer(w, h, k, cx => { cx.translate(-x, -y); fn(cx); cx.globalCompositeOperation = 'source-atop'; cx.fillStyle = 'rgba(14,22,48,' + a + ')'; cx.fillRect(x, y, w, h); });
    c.drawImage(cv, x, y, w, h);
  }
  function buildBG(k) {
    return layer(SW, SH, k, c => {
      // ceiling + wall + floor
      let g = c.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, '#0a0f1c'); g.addColorStop(.2, '#121a2e'); g.addColorStop(1, '#17223a'); c.fillStyle = g; c.fillRect(0, 0, SW, GY - 60);
      g = c.createLinearGradient(0, GY - 60, 0, SH); g.addColorStop(0, '#0f1628'); g.addColorStop(1, '#090d18'); c.fillStyle = g; c.fillRect(0, GY - 60, SW, SH - GY + 60);
      c.strokeStyle = 'rgba(70,92,140,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, GY - 60); c.lineTo(SW, GY - 60); c.stroke();           // skirting line
      c.fillStyle = '#0e1524'; c.fillRect(0, GY - 60, SW, 18);
      for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(28,40,66,.55)'; rr(c, 40 + i * 190, 60, 150, 54, 4); c.fill(); }                        // dead ceiling panels
      for (const vx of [660, 860]) { c.fillStyle = '#0d1424'; rr(c, vx, 22, 150, 26, 3); c.fill(); c.strokeStyle = '#26365a'; c.lineWidth = 1.6; c.stroke(); for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(vx + 8 + i * 14, 27); c.lineTo(vx + 8 + i * 14, 44); c.stroke(); } }   // air-conditioning grilles in the ceiling
      for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(52,68,104,.18)'; c.fillRect(40 + i * 190 + 6, 62, 138, 4); }                                     // panel edges catching the window glow
      for (const px of [10, 150]) { const ph = 150; c.fillStyle = '#131b2e'; c.strokeStyle = OL; c.lineWidth = 2; rr(c, px, GY - 60 - ph, 118, ph, 3); c.fill(); c.stroke(); c.fillStyle = '#1b2640'; c.fillRect(px - 6, GY - 108, 130, 9); }   // two far partitions on the left
      // window (city) x 40..420, y 250..720
      const WX = 40, WY = 250, WW = 380, WH = 470;
      g = c.createLinearGradient(0, WY, 0, WY + WH); g.addColorStop(0, '#070b1a'); g.addColorStop(.7, '#0f1c3a'); g.addColorStop(1, '#1b2f58'); c.fillStyle = g; c.fillRect(WX, WY, WW, WH);
      for (let i = 0; i < 14; i++) { const bw = 26 + hh(i) * 34, bh = 70 + hh(i + 9) * 170, bx = WX + 4 + i * (WW / 14); c.fillStyle = i % 3 ? '#0a1226' : '#0c162e'; c.fillRect(bx, WY + WH - bh, bw, bh); }   // skyline
      c.strokeStyle = '#2a3856'; c.lineWidth = 6; c.strokeRect(WX, WY, WW, WH); c.lineWidth = 4; c.beginPath(); c.moveTo(WX + WW / 2, WY); c.lineTo(WX + WW / 2, WY + WH); c.moveTo(WX, WY + WH * .55); c.lineTo(WX + WW, WY + WH * .55); c.stroke();
      c.fillStyle = '#1a2640'; c.fillRect(WX - 8, WY + WH, WW + 16, 10);                                                                        // sill
      // far partitions + dead desks (right part), monitors are drawn dark here, their glow is emissive per frame
      for (let i = 0; i < 4; i++) {
        const px = 470 + i * 150, ph = 190 + hh(i + 3) * 30; c.fillStyle = '#18233b'; c.strokeStyle = OL; c.lineWidth = 2; rr(c, px, GY - 60 - ph, 128, ph, 3); c.fill(); c.stroke();
        c.fillStyle = '#101a2e'; c.fillRect(px + 4, GY - 60 - ph + 6, 120, 8);
        c.fillStyle = '#212e48'; c.fillRect(px - 6, GY - 110, 140, 10);                                                                         // desk top of the far bay
        c.fillStyle = '#0b1220'; rr(c, px + 36, GY - 200, 56, 44, 3); c.fill(); c.strokeStyle = '#2b3a58'; c.lineWidth = 2; c.stroke();         // monitor (dark)
        c.fillStyle = '#1c2840'; c.fillRect(px + 60, GY - 156, 8, 46);
        O.sticky(c, px + 20 + hh(i) * 60, GY - 190 + hh(i + 2) * 20, 12, 12, ['#a89a52', '#a8667a', '#5e90a8'][i % 3], (hh(i + 5) - .5) * .4);   // note beside the screen (strokes only)
      }
      darkObj(c, 520, GY - 330, 120, 280, k, cx => O.plant(cx, 580, GY - 60, 1.15, 4), .72);                                                    // plant + bin, pulled into the night palette
      darkObj(c, 880, GY - 190, 120, 140, k, cx => O.bin(cx, 940, GY - 60, 1.0), .72);
      // wall details: a poster block + a corkboard of note strokes (no letters)
      c.fillStyle = '#1d2a47'; rr(c, 470, 330, 110, 80, 4); c.fill(); c.strokeStyle = '#2f4066'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#26365a'; for (let i = 0; i < 4; i++) c.fillRect(482, 346 + i * 14, 40 + hh(i) * 44, 5);
      // floor: carpet tile seams + two long soft reflections of the window
      c.strokeStyle = 'rgba(40,58,96,.30)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(0, GY + i * 56); c.lineTo(SW, GY + i * 56); c.stroke(); }
      g = c.createLinearGradient(0, GY - 40, 0, GY + 300); g.addColorStop(0, 'rgba(70,100,170,.16)'); g.addColorStop(1, 'rgba(70,100,170,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(60, GY - 40); c.lineTo(400, GY - 40); c.lineTo(470, GY + 300); c.lineTo(-40, GY + 300); c.closePath(); c.fill();
      // Natee's desk extension (the prop desk is only 150 wide): same top colour, 2nd leg; chair/desk/laptop themselves are drawn per frame
      c.fillStyle = '#8a7358'; c.strokeStyle = OL; c.lineWidth = 2.6; rr(c, NX + 178, DT, 330, 9, 2); c.fill(); c.stroke(); c.fillStyle = '#6f5c46'; rr(c, NX + 494, DT + 9, 8, 133, 2); c.fill(); c.stroke();
      // cable on the floor, a charger lead hanging off the desk edge, an air-vent grille on the wall
      c.strokeStyle = '#0a0f1a'; c.lineWidth = 4; c.beginPath(); c.moveTo(NX + 90, DT + 9); c.bezierCurveTo(NX + 96, DT + 60, NX + 130, DT + 90, NX + 150, GY - 20); c.stroke();
      c.fillStyle = '#0e1626'; rr(c, 790, 250, 150, 30, 3); c.fill(); c.strokeStyle = '#26365a'; c.lineWidth = 2; c.stroke(); for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(800 + i * 16, 256); c.lineTo(800 + i * 16, 274); c.stroke(); }
    });
  }
  function buildLights(k) {   // emissive city lights (window) — drawn with 'lighter' each frame at a time-dependent alpha
    return layer(SW, SH, k, c => {
      const WX = 40, WY = 250, WW = 380, WH = 470;
      for (let i = 0; i < 150; i++) { const x = WX + 10 + hh(i * 1.7) * (WW - 20), y = WY + WH * .35 + hh(i * 2.3) * (WH * .62); if (y > WY + WH - 4) continue; c.fillStyle = hh(i * 5) > .75 ? '#ffd9a0' : hh(i * 5) > .35 ? '#bcd2ff' : '#7aa0e8'; c.globalAlpha = .4 + hh(i * 3) * .5; c.fillRect(x, y, 2 + hh(i) * 2, 2 + hh(i + 1) * 2); }
      c.globalAlpha = 1;
    });
  }
  function ensure() { if (CA.rs !== RS) { CA.rs = RS; CA.dark = null; const t0 = performance.now(); CA.bg = buildBG(RS * 1.5); CA.lights = buildLights(RS * 1.2); ST.buildMs = Math.round(performance.now() - t0); } }

  /* ---------- per-frame set pieces ---------- */
  function clockFace(c, t) {
    const h = clockH(t), ha = (h % 12) / 12 * 6.2832 - 1.5708, ma = (h % 1) * 6.2832 - 1.5708;
    c.save(); c.translate(CLK.x, CLK.y); c.fillStyle = '#c9d3e4'; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, CLK.r, 0, 6.3); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(30,44,80,.7)'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(Math.cos(a) * CLK.r * .82, Math.sin(a) * CLK.r * .82); c.lineTo(Math.cos(a) * CLK.r * .94, Math.sin(a) * CLK.r * .94); c.stroke(); }
    c.strokeStyle = OL; c.lineCap = 'round'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ha) * CLK.r * .5, Math.sin(ha) * CLK.r * .5); c.stroke();
    c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ma) * CLK.r * .78, Math.sin(ma) * CLK.r * .78); c.stroke(); c.fillStyle = OL; c.beginPath(); c.arc(0, 0, 3.4, 0, 6.3); c.fill(); c.restore();
  }
  const CUP_A = [198.9, 199.9, 201.0, 203.2, 208.6];   // cup c arrives at CUP_A[c]; it is drained by the time the next one lands (the 4th is empty before S05-5 at 209.01)
  const cupLevel = (c, t) => 1 - sst(CUP_A[c] + .25 * (CUP_A[c + 1] - CUP_A[c]), CUP_A[c + 1] - (c === 3 ? .2 : 0), t);
  function mug(c, x, y, i, lv, t) {   // plain ceramic mug, base centre (x, y); lv 1..0 = coffee level; empty = only a ring at the bottom + a thin drip on the side
    c.save(); c.translate(x, y); c.lineWidth = 2; c.strokeStyle = OL;
    c.fillStyle = 'rgba(90,60,40,.28)'; c.beginPath(); c.ellipse(0, 1, 20, 4.2, 0, 0, 6.3); c.fill();
    c.fillStyle = ['#e9e4d8', '#d8dfe6', '#eadfce', '#dcd6e0'][i % 4]; c.beginPath(); c.roundRect(-13, -30, 26, 30, [3, 3, 6, 6]); c.fill(); c.stroke();
    c.beginPath(); c.arc(13, -17, 8, -1.2, 1.2); c.lineWidth = 3.2; c.stroke(); c.lineWidth = 2;
    c.fillStyle = '#b9b2a4'; c.beginPath(); c.ellipse(0, -29, 11, 2.8, 0, 0, 6.3); c.fill();                                                     // inside wall of the empty cup
    if (lv > .02) { c.fillStyle = '#4a2c1c'; c.beginPath(); c.ellipse(0, -29 + (1 - lv) * 1.6, 11 * (1 - .06 * (1 - lv)), 2.8 * (1 - .1 * (1 - lv)), 0, 0, 6.3); c.fill(); }
    else { c.strokeStyle = 'rgba(92,58,34,.55)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, -28.4, 8.5, 1.9, 0, .1, 3.0); c.stroke(); }  // dried ring at the bottom of the bowl
    const dr = 1 - lv; if (dr > .3) { c.strokeStyle = 'rgba(92,58,34,' + (.5 * Math.min(1, (dr - .3) / .4)) + ')'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-5, -29); c.quadraticCurveTo(-4, -22, -5.5, -13); c.stroke(); }   // faint coffee run down the side
    if (lv > .35) { c.globalAlpha = .26 * Math.pow((lv - .35) / .65, 1.5); c.strokeStyle = '#e8eef8'; c.lineWidth = 2.6; for (let k = 0; k < 2; k++) { const ph = t * 1.1 + k * 2.1; c.beginPath(); c.moveTo(-3 + k * 6, -32); c.bezierCurveTo(-6 + k * 6 + Math.sin(ph) * 5, -42, -1 + k * 6 + Math.cos(ph) * 5, -50, -4 + k * 6 + Math.sin(ph + 1) * 4, -60); c.stroke(); } }
    c.restore();
  }
  function foldersStack(c, x, y, n) { HX.O && 0; c.save(); c.translate(x, y); const cols = ['#d9c48f', '#8fb4d6', '#a9c9a0', '#d8d2c2', '#e0b08a'];
    for (let i = 0; i < n; i++) { const w = 98 + hh(7 + i) * 12, h = 9, ox = (hh(7 + i * 3) - .5) * 10, yy = -(i + 1) * h; c.fillStyle = cols[(i + 7) % 5]; c.strokeStyle = OL; c.lineWidth = 1.6; rr(c, -w / 2 + ox, yy, w, h, 2); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-w / 2 + ox + 4, yy + 1.5, 24, 3); }
    c.restore(); }
  function sheet(c, x, y) { c.save(); c.translate(x, y); c.fillStyle = '#e6ecf2'; c.strokeStyle = OL; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-30, -2); c.lineTo(30, -2); c.lineTo(40, -9); c.lineTo(-20, -9); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = 'rgba(40,60,90,.5)'; c.lineWidth = 1; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-14 + i * 4, -3 - i * 2); c.lineTo(22 + i * 4, -3 - i * 2); c.stroke(); } c.restore(); }
  function walletClosed(c) { c.save(); c.lineJoin = 'round'; c.lineWidth = 1.8; c.strokeStyle = OL; c.fillStyle = '#6a4b36'; c.beginPath(); c.roundRect(-20, -12, 40, 24, 4); c.fill(); c.stroke(); c.strokeStyle = '#9b7452'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-15, -4); c.lineTo(15, -4); c.stroke(); c.restore(); }
  function penProp() { return (c, s) => { const w = s.wrF; if (!w) return; c.save(); c.translate(w[0], w[1] - 2); c.rotate(-.9); c.lineWidth = 1.8; c.strokeStyle = OL; c.fillStyle = '#2d3f66'; c.beginPath(); c.roundRect(-3, -26, 6, 30, 2.4); c.fill(); c.stroke(); c.fillStyle = '#cfd6e2'; c.beginPath(); c.moveTo(-3, 4); c.lineTo(3, 4); c.lineTo(0, 11); c.closePath(); c.fill(); c.stroke(); c.restore(); }; }
  function lampHead(c, t) {   // emissive: the single warm lamp: base on the desk, two-segment arm up and over, shade hanging from the joint and tilted along the beam (NEW prop approved by Bell)
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; const EL = { x: LAMP.x - 14, y: LAMP.y - 150 };
    c.fillStyle = '#2a3248'; c.strokeStyle = OL; c.lineWidth = 2.4; c.beginPath(); c.ellipse(LAMP.x, LAMP.y - 3, 30, 6, 0, 0, 6.3); c.fill(); c.stroke();
    for (const [col, lw] of [[OL, 9], ['#46506c', 5]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(LAMP.x, LAMP.y - 6); c.lineTo(EL.x, EL.y); c.lineTo(LJ.x, LJ.y); c.stroke(); }
    c.fillStyle = '#7d89a8'; c.strokeStyle = OL; c.lineWidth = 2; for (const q of [EL, LJ]) { c.beginPath(); c.arc(q.x, q.y, 5.5, 0, 6.3); c.fill(); c.stroke(); }          // joints
    c.save(); c.translate(LJ.x, LJ.y); c.rotate(SHADE); c.fillStyle = '#3a4562'; c.strokeStyle = OL; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-11, 0); c.lineTo(11, 0); c.lineTo(34, 30); c.lineTo(-34, 30); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#5a6684'; c.beginPath(); c.moveTo(-11, 0); c.lineTo(-2, 0); c.lineTo(-14, 30); c.lineTo(-34, 30); c.closePath(); c.fill();
    c.fillStyle = '#ffe2b0'; c.beginPath(); c.ellipse(0, 30, 31, 5.5, 0, 0, 6.3); c.fill(); c.restore(); c.restore();
  }
  let GLOWSPR = null;
  function glowSprite() { if (GLOWSPR) return GLOWSPR; return GLOWSPR = layer(700, 700, .6, c => { const g = c.createRadialGradient(350, 350, 6, 350, 350, 340); g.addColorStop(0, 'rgba(255,196,128,.62)'); g.addColorStop(.45, 'rgba(255,172,104,.24)'); g.addColorStop(1, 'rgba(255,172,104,0)'); c.fillStyle = g; c.fillRect(0, 0, 700, 700); }); }
  function lampLight(t, k) {   // additive: glow sprite at the shade opening + a cone along the beam + a warm pool on the floor (steady, no flicker)
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k; const gs = glowSprite(); ctx.drawImage(gs, MOUTH.x - 350, MOUTH.y - 350, 700, 700); ctx.globalAlpha = 1;
    const tx = NX + 70, ty = DT, dx = tx - MOUTH.x, dy = ty - MOUTH.y, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;           // cone edges along the beam (width grows with distance)
    let g = ctx.createLinearGradient(MOUTH.x, MOUTH.y, tx + dx * .25, ty + dy * .25); g.addColorStop(0, 'rgba(255,205,135,' + (.34 * k) + ')'); g.addColorStop(1, 'rgba(255,205,135,0)'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(MOUTH.x + nx * 22, MOUTH.y + ny * 22); ctx.lineTo(MOUTH.x - nx * 22, MOUTH.y - ny * 22); ctx.lineTo(tx + dx * .25 - nx * 150, ty + dy * .25 - ny * 150); ctx.lineTo(tx + dx * .25 + nx * 150, ty + dy * .25 + ny * 150); ctx.closePath(); ctx.fill();
    g = ctx.createRadialGradient(NX + 200, GY + 40, 10, NX + 200, GY + 40, 260); g.addColorStop(0, 'rgba(255,190,120,' + (.20 * k) + ')'); g.addColorStop(1, 'rgba(255,190,120,0)'); ctx.save(); ctx.translate(NX + 200, GY + 40); ctx.scale(1, .22); ctx.translate(-(NX + 200), -(GY + 40)); ctx.fillStyle = g; ctx.fillRect(NX - 80, GY - 260, 560, 560); ctx.restore();   // lamp pool on the floor (flattened)
    ctx.restore();
  }
  function darkness(t, a) {   // navy layer over the whole set with a soft hole around the desk: cached as a low-res sprite (it is only a smooth gradient)
    if (!CA.dark) CA.dark = layer(SW, SH, .35, c => { const g = c.createRadialGradient(POOL.x, POOL.y, 60, POOL.x, POOL.y, 560); g.addColorStop(0, 'rgba(6,10,30,.02)'); g.addColorStop(.38, 'rgba(6,10,30,.34)'); g.addColorStop(1, 'rgba(6,10,30,.74)'); c.fillStyle = g; c.fillRect(0, 0, SW, SH); });
    ctx.drawImage(CA.dark, 0, 0, CA.dark.width, CA.dark.height, 0, 0, SW, SH);
  }
  function emissive(t) {
    const city = lerpf(1, .5, sst(198.0, 209.0, t)) * lerpf(1, .85, sst(226.65, 231.0, t));                                                           // the city thins out as the night goes on
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .75 * city; ctx.drawImage(CA.lights, 0, 0, CA.lights.width, CA.lights.height, 0, 0, SW, SH);
    for (const [i, px] of [[0, 470], [1, 620], [2, 770], [3, 920]]) {                                                                                      // screen-saver monitors "breathe" (±8 %, ~4 s)
      const br = .5 + .5 * Math.sin(t * 1.55 + i * 1.9); ctx.globalAlpha = (.10 + .08 * br) * (i === 3 ? .6 : 1); ctx.fillStyle = '#6fa8e8'; rr(ctx, px + 38, GY - 198, 52, 40, 3); ctx.fill();
      const g = ctx.createRadialGradient(px + 64, GY - 178, 4, px + 64, GY - 178, 90); g.addColorStop(0, 'rgba(100,150,230,.12)'); g.addColorStop(1, 'rgba(100,150,230,0)'); ctx.globalAlpha = .5 + .3 * br; ctx.fillStyle = g; ctx.fillRect(px - 30, GY - 270, 190, 190); }
    ctx.restore();
    ctx.save(); const g = ctx.createRadialGradient(800, 280, 2, 800, 280, 60); g.addColorStop(0, 'rgba(90,230,150,.35)'); g.addColorStop(1, 'rgba(90,230,150,0)'); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(740, 220, 120, 120); ctx.restore();
    O.exitSign(ctx, 800, 300, .8);
    ctx.save(); ctx.globalAlpha = .55; O.exitSign(ctx, 980, 330, .42); ctx.restore();   // a second exit sign, far and faint
  }

  /* ---------- Natee ---------- */
  const slowBlink = t => { const ph = (t % 3.8) / .55; return ph < 1 ? .6 * Math.sin(ph * Math.PI) : 0; };   // slow, never fully closed
  const tap = (t, f, i) => Math.max(0, Math.sin(t * 6.2832 * f + i * 1.7)) * 3.2;
  const seat = (t, o) => nBase(t, Object.assign(N.POSE.typing(t), { dir: .5 }, o));
  const keys = (t, f) => ({ hN: [42, -149 - tap(t, f, 0)], hF: [82, -149 - tap(t, f * 1.13, 1)], handN: 'type', handF: 'type' });
  function nState(i, t) {
    switch (i) {
      case 0: return seat(t, { E: N.exprMix(N.EXPR.exhausted, N.EXPR.resolute, .25), look: [.1, .75], pitch: 3, breath: .8, hN: [42, -148], hF: [80, -148] });                       // S05-1: hands resting on the closed-lid laptop deck
      case 1: { const k = sst(193.0, 194.0, t); return seat(t, Object.assign({ E: N.exprMix(N.EXPR.sadStill, N.EXPR.resolute, k * .6), look: [.2, .4], pitch: 2 }, t > 193.8 ? keys(t, 2.0) : { hN: [42, -148], hF: [80, -148] })); }
      case 2: { const wr = sst(196.4, 196.8, t) * (1 - sst(197.4, 197.7, t)); const o = Object.assign({ E: 'resolute', look: [.25, .55], pitch: 2 }, keys(t, 2.8)); o.hF = [lerpf(o.hF[0], 118, wr), lerpf(o.hF[1], -150 - tap(t, 5, 2) * .5, wr)]; o.props = { top: [penProp()] }; return seat(t, o); }
      case 3: {   // montage: tired typing -> rubs the bridge of the nose with the FAR hand (side on, near eye stays visible) -> back to the pages
        const rub = sst(204.5, 205.0, t) * (1 - sst(206.2, 206.6, t)), ex = N.exprMix(N.exprMix(N.EXPR.tiredPolite, N.EXPR.exhausted, sst(200, 205, t)), N.EXPR.painHold, .12 * rub);
        const o = Object.assign({ E: ex, look: [.2, lerpf(.4, .9, rub)], pitch: lerpf(1, 7, sst(201, 207, t)) }, keys(t, lerpf(2.6, 3.4, sst(198, 202, t))));
        const mc = Math.sin((t - 204.8) * 6.2832 * 1.6); o.hN = [lerpf(o.hN[0], -22 + mc * 2.0, rub), lerpf(o.hN[1], -212 + mc * 2.4, rub)]; o.handN = rub > .5 ? 'relax' : 'type'; o.headDrop = 3 * rub; o.headTilt = .05 * rub; o.blink = slowBlink(t); o.headFwd = 2 * rub; /* near hand to the forehead/brow line (the far hand would hide behind the head); the eye line stays clear */ return seat(t, o); }
      case 4: return seat(t, { E: N.exprMix(N.EXPR.sadStill, N.EXPR.exhausted, .5), look: [.85, -.15], pitch: 1, breath: .4, blink: (t % 2.6) < .12 ? Math.sin((t % 2.6) / .12 * Math.PI) : 0, hN: [42, -148], hF: [80, -148] });
      case 5: { const sh = Math.max(0, Math.sin((t - 214.2) * 2 * Math.PI * 1.3)) * sst(214.0, 214.4, t) * (1 - sst(217.0, 217.8, t)); return seat(t, { E: 'forcedSmile', mouth: 'mm', look: [.15, .55], pitch: 3, breath: 1 + sh * .9, headFwd: sh * .6, hN: [42, -148], hF: [80, -148] }); }
      case 6: { const pick = sst(220.0, 221.2, t) * (1 - sst(224.6, 225.4, t)), look = sst(221.0, 221.8, t) * (1 - sst(224.6, 225.2, t)), o = Object.assign({ E: N.exprMix(N.EXPR.sadStill, N.EXPR.tiredPolite, sst(222, 225, t)), look: [lerpf(.3, .45, look), lerpf(.4, .95, look)], pitch: lerpf(2, 5, look) }, keys(t, 2.4));
        o.hN = [lerpf(o.hN[0], WAL.x - 6, pick), lerpf(o.hN[1], WAL.up - 6, pick)]; o.hF = [lerpf(o.hF[0], WAL.x + 12, pick), lerpf(o.hF[1], WAL.up - 4, pick)]; ST.wal = pick; return seat(t, o); }
      default: return seat(t, Object.assign({ E: 'tiredPolite', look: [.2, .8], pitch: 3, breath: 1 }, keys(t, 2.5)));
    }
  }
  const WAL = { x: 112, up: -152 };   // wallet sits on the desk at rig x 108 (desk top = rig y -142)

  /* ---------- camera ---------- */
  const HEAD = () => [NX + 13, GY - 227];
  const at = (z, hy) => { const h = HEAD(); return { z, cx: h[0] + 26, cy: h[1] + (.5 - hy) * 1280 / z }; };   // head on frame-height hy
  function cam(i, t) {
    const k = pk(t, SHOTS_T[i][0], SHOTS_T[i][1]);
    switch (i) {
      case 0: { const z = 1.22 * (1 + .06 * k); return { z, cx: lerpf(410, 400, k), cy: DT - .07 * 1280 / z }; }
      case 1: return at(2.2 * (1 + .05 * k), .42);
      case 2: return at(2.0 * (1 + .05 * k), .44);
      case 3: { const a = { z: 1.4, cx: 450, cy: 790 }, b = { z: 1.9, cx: NX + 230, cy: GY - 215 }, c = at(2.2, .42); const k1 = sst(201.6, 202.8, t), k2 = sst(203.9, 204.7, t), z = lerpf(lerpf(a.z, b.z, k1), c.z, k2) * (1 + .04 * k);
        return { z, cx: lerpf(lerpf(a.cx, b.cx, k1), c.cx, k2), cy: lerpf(lerpf(a.cy, b.cy, k1), c.cy, k2) }; }
      case 4: return at(2.2 * (1 + .06 * k), .42);
      case 5: return at(2.4 * (1 + .07 * k), .42);
      case 6: return at(1.9 * (1 + .08 * k), .40);
      default: { const z = 1.22 * (1 + .05 * k); return { z, cx: lerpf(410, 400, k), cy: DT - .07 * 1280 / z }; }
    }
  }

  function drawShot(t, i) {
    ensure(); const C = cam(i, t); begin(C.cx, C.cy, C.z);
    ctx.drawImage(CA.bg, 0, 0, CA.bg.width, CA.bg.height, 0, 0, SW, SH);
    clockFace(ctx, t);
    // desk set (prop art of the rig, drawn behind Natee: chair, desk, laptop) + things on the desk
    ctx.save(); ctx.translate(NX, GY); const f = { fw: 1 }; NP.chair()(ctx, f); NP.desk()(ctx, f); ctx.restore();
    sheet(ctx, NX + 104, DT - 1);
    const nc = cupsAt(t); for (let c = 0; c < nc; c++) { const drop = c === nc - 1 ? Math.max(0, 1 - (t - [198.9, 199.9, 201.0, 203.2][c]) / .18) : 0; mug(ctx, NX + 172 + c * 27, DT - drop * 14, c, cupLevel(c, t), t); }
    foldersStack(ctx, NX + 340, DT, stackN(t));
    if (!(i === 6 && (ST.wal || 0) > .5)) { ctx.save(); ctx.translate(NX + WAL.x + (t < 224.6 || i !== 6 ? 0 : 0), DT - 11); if (i === 6 && t > 224.5) ctx.translate(0, 0); walletClosed(ctx); ctx.restore(); }
    ctx.save(); ctx.translate(NX, GY); NP.laptop()(ctx, f); ctx.restore();
    const st = nState(i, t); const wak = i === 0 ? 0 : i === 1 ? sst(192.9, 193.5, t) : 1; ST.wak = wak;
    if (i === 6) { st.props = Object.assign({}, st.props, { top: [(c, s) => { if ((ST.wal || 0) > .5) { const a = s.wrN, b = s.wrF; if (!a || !b) return; c.save(); c.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 3); walletClosed(c); c.restore(); } }] }); }
    const rig = N.draw(ctx, NX, GY, 1, st);
    darkness(t, 1);
    // laptop screen glow on the face/hands (wakes at 192.9)
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gx = NX + 90, gy = GY - 190, gg = ctx.createRadialGradient(gx, gy, 6, gx, gy, 200); gg.addColorStop(0, 'rgba(120,170,255,' + (.30 * wak) + ')'); gg.addColorStop(1, 'rgba(120,170,255,0)'); ctx.fillStyle = gg; ctx.fillRect(gx - 210, gy - 210, 420, 420);
    ctx.globalAlpha = .75 * wak; ctx.fillStyle = '#7aa8e8'; ctx.beginPath(); ctx.moveTo(NX + 34 + 16.5, DT - 11); ctx.lineTo(NX + 34 + 61, DT - 11); ctx.lineTo(NX + 34 + 69.5, DT - 62.5); ctx.lineTo(NX + 34 + 26.8, DT - 62.5); ctx.closePath(); ctx.fill(); ctx.restore();
    emissive(t); lampHead(ctx, t); lampLight(t, 1);
    ctx.restore();
    dust(t, 14, 160, 560, 560, 430, .22, 101); ST.t = t; ST.shot = i + 1; ST.rig = rig; ST.cam = { cx: C.cx, cy: C.cy, z: C.z };
  }
  const draw = (t, i) => drawShot(t, i);
  return { draw, SHOTS_T, ST, NX, GY };
})();
window.S05E2 = S05E2;
