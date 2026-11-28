/* =====================================================================
   NO WAY BUT UP EP.02 — S03 "งานที่ไม่มีใครอยากทำ" (93.00–135.00) · TEST-FRAME STAGE (s03_test_1).
   Only the approved risky shots are drawn here: S03-4 (name-plate macro), S03-5 (coffee spill), S03-7 (glass wall + reflection sprite). Other S03 shots: not written yet.
   Reuses the S02 helpers (S02E2.H) and the shared office (OFFICE). Characters are drawn as-is (NATEE6B, OAT1, FAH2); no module edited; no clip on any live character.
   Reflection = a pre-rendered, flipped Natee sprite clipped by the glass pane ONLY (the metal frame is drawn over the clip edge).
   On-screen text: meeting-room schedule = approved text (S03-7). Name-plate text [ชื่อสะกดผิด] still a placeholder drawn as strokes.
   ===================================================================== */
const S03E2 = (() => {
  const HX = S02E2.H, { N, NP, OA, FH, O, begin, pk, cl, lerpf, sst, hh, nBase, blinkK, groundShadow, mouthKey, dust, stripBG, windowLight, CA, ensure, seatedSt, SG } = HX;
  const ST = (window.S03E2_STATE = {});
  ST.toScreen = (x, y) => [W / 2 + (x - ST.cam.cx) * ST.cam.z, H / 2 + (y - ST.cam.cy) * ST.cam.z];   // world -> frame (joint-zoom QA)
  const SHOTS_T = [[93.00, 97.93, 'bring'], [97.93, 100.46, 'receive'], [100.46, 110.34, 'pile'], [110.34, 111.69, 'plate'], [111.69, 114.34, 'spill'], [114.34, 118.18, 'wipe'], [118.18, 125.98, 'glass'], [125.98, 135.00, 'ret']];
  const OL = O.OL, rr = O.rr, poly = O.poly;
  const NX = O.NATEE_ZONE.nx, T = HX.T, STK = { x: NX + 140, s: .85, n: 10 };
  const staticDesk = c => { c.save(); c.translate(NX, SG); const f = { fw: 1 }; NP.chair()(c, f); NP.desk()(c, f); NP.laptop()(c, f); c.restore(); };   // the same prop art as the rig props, drawn behind Natee (no clip)
  const drawStack = (c, dx, n) => folders(c, STK.x + (dx || 0), SG - 142, STK.s, n == null ? STK.n : n, 7);
  const nSeat = (t, o) => nBase(t, Object.assign(N.POSE.typing(t), { dir: .5, blink: blinkK(t, 5) }, o));
  const tapY = (t, i) => -154 + Math.max(0, Math.sin(t * 6.28 * 1.7 + i)) * 3;

  /* ---------- props ---------- */
  function folders(c, x, y, s, n, seed) {   // a tall stack of folders, base-centre at (x, y)
    c.save(); c.translate(x, y); c.scale(s, s); const cols = ['#d9c48f', '#8fb4d6', '#a9c9a0', '#d8d2c2', '#e0b08a'];
    for (let i = 0; i < n; i++) { const w = 98 + hh(seed + i) * 12, h = 9, ox = (hh(seed + i * 3) - .5) * 10, yy = -(i + 1) * h; c.fillStyle = cols[(i + seed) % 5]; c.strokeStyle = OL; c.lineWidth = 1.6; rr(c, -w / 2 + ox, yy, w, h, 2); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-w / 2 + ox + 4, yy + 1.5, w - 8, 2); if (i % 3 === 0) { c.fillStyle = cols[(i + seed + 2) % 5]; c.fillRect(w / 2 + ox - 26 - (i % 2) * 18, yy - 3, 20, 4); } }
    c.restore();
  }
  function cup(c, x, y, rot, s) {   // plain take-away cup (no brand): lid, kraft sleeve; origin = cup base centre
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 2; c.strokeStyle = OL;
    c.fillStyle = '#f4f1ea'; c.beginPath(); c.moveTo(-14, -52); c.lineTo(14, -52); c.lineTo(10, 0); c.lineTo(-10, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#c79b6b'; c.beginPath(); c.moveTo(-12.6, -38); c.lineTo(12.6, -38); c.lineTo(11, -16); c.lineTo(-11, -16); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#e6e2d8'; rr(c, -16, -60, 32, 9, 3); c.fill(); c.stroke(); c.restore();
  }
  function sheet(c, x, y, a) {   // a document lying on the desk top (flattened), centre (x, y)
    c.save(); c.translate(x, y); c.globalAlpha = a == null ? 1 : a; poly(c, [[-40, -5], [38, -7], [44, 5], [-45, 6]], '#f9fbfa', 'rgba(30,50,56,.7)', 1.6);
    c.strokeStyle = 'rgba(70,110,175,.55)'; c.lineWidth = 1.6; for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(-32 + j * 2, -2 + j * 3 - 1); c.lineTo(24 - j * 4, -3 + j * 3 - 1); c.stroke(); } c.restore();
  }
  function stain(c, x, y, stage, t0, t) {   // coffee stain on the sheet: 4 stages (drop -> spread -> runs to the paper edge -> still); multiply, never touches Natee
    if (stage <= 0) return; c.save(); c.translate(x, y); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(112,78,44,.62)';
    const r1 = lerpf(2, 7, cl(stage, 0, 1)), r2 = stage > 1 ? lerpf(7, 17, cl(stage - 1, 0, 1)) : r1;
    c.beginPath(); c.ellipse(-4, 0, r2 * 1.5, r2 * .42, 0, 0, 6.3); c.fill();
    if (stage > 2) { const k = cl(stage - 2, 0, 1); c.beginPath(); c.ellipse(-4, 0, 17 * 1.5 + 8 * k, 17 * .42 + 2 * k, 0, 0, 6.3); c.fill(); c.fillStyle = 'rgba(96,64,34,.55)'; for (const [dx, ln] of [[-18, 6], [-5, 8], [14, 5]]) c.fillRect(dx, 4, 2.6, ln * k); }
    c.restore();
  }

  /* ---------- S03-4  name-plate macro (110.34–111.69): the plate is in focus in the foreground; Fah and Oat are half-bodied, soft and low-contrast behind ---------- */
  const OFF = {};
  function offscreen() {   // half-resolution layer for the soft background (rebuilt when RS changes)
    if (!OFF.c || OFF.rs !== RS) { OFF.rs = RS; OFF.c = document.createElement('canvas'); OFF.c.width = Math.ceil(W * RS * .55); OFF.c.height = Math.ceil(H * RS * .55); OFF.x = OFF.c.getContext('2d'); }
    return OFF;
  }
  function namePlate(c, x, y, a) {   // placeholder plate: a white acrylic plate on a small base; text = strokes only ([ชื่อสะกดผิด] to come from Bell)
    c.save(); c.translate(x, y); c.globalAlpha = a == null ? 1 : a;
    c.fillStyle = 'rgba(20,34,44,.30)'; c.beginPath(); c.ellipse(20, 6, 270, 22, 0, 0, 6.3); c.fill();
    c.fillStyle = '#c3ccd0'; c.strokeStyle = OL; c.lineWidth = 3; rr(c, -250, -28, 500, 30, 6); c.fill(); c.stroke();      // base
    c.fillStyle = '#f4f8f8'; rr(c, -236, -190, 472, 168, 12); c.fill(); c.stroke();                                         // plate
    c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.moveTo(-210, -184); c.lineTo(-150, -184); c.lineTo(-210, -60); c.closePath(); c.fill();   // acrylic sheen
    c.strokeStyle = 'rgba(40,52,62,.88)'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(-190, -128); c.lineTo(60, -128); c.stroke(); c.beginPath(); c.moveTo(90, -128); c.lineTo(168, -128); c.stroke();   // name (placeholder strokes)
    c.strokeStyle = 'rgba(40,52,62,.55)'; c.lineWidth = 8; c.beginPath(); c.moveTo(-190, -78); c.lineTo(-20, -78); c.stroke();                                // title (placeholder)
    c.restore();
  }
  function wallStuff(c, cx, cy) {   // upper half of the S03-4 macro: ceiling light panels, a cork board with notes, a white board, a clock (no numerals) — in the soft layer
    c.save(); c.translate(cx - 360 / 1.55, cy - 640 / 1.55); c.scale(1 / 1.55, 1 / 1.55);
    c.fillStyle = '#f2f8fb'; for (const x of [30, 300, 560, 820]) { c.fillRect(x, -6, 220, 34); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x, -6, 220, 8); c.fillStyle = '#f2f8fb'; }
    c.fillStyle = '#b8a07a'; rr(c, 70, 300, 290, 190, 6); c.fill(); c.strokeStyle = '#8a7656'; c.lineWidth = 6; c.stroke();     // cork board
    for (let i = 0; i < 7; i++) { const x = 92 + hh(i * 3.1) * 230, y = 322 + hh(i * 5.3) * 130; c.save(); c.translate(x, y); c.rotate((hh(i) - .5) * .3); c.fillStyle = ['#f2d36b', '#f4f7f6', '#8fc7e8', '#f08a8a', '#f4f7f6', '#9fd6a8', '#f2d36b'][i]; c.fillRect(-24, -20, 48, 40); c.fillStyle = 'rgba(60,80,90,.35)'; c.fillRect(-16, -9, 30, 3); c.fillRect(-16, 0, 22, 3); c.restore(); }
    c.fillStyle = '#f7fbfb'; rr(c, 430, 290, 300, 200, 6); c.fill(); c.strokeStyle = '#9fb0b6'; c.lineWidth = 8; c.stroke(); c.strokeStyle = 'rgba(70,110,175,.55)'; c.lineWidth = 6; c.lineCap = 'round';
    for (const [x0, y0, x1, y1] of [[460, 330, 640, 330], [460, 372, 700, 372], [460, 414, 580, 414]]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    c.strokeStyle = 'rgba(200,70,70,.55)'; c.beginPath(); c.arc(690, 440, 20, 0, 6.3); c.stroke(); c.fillStyle = '#d8e1e3'; c.fillRect(470, 484, 90, 10);   // marker tray
    O.clockNoNum(c, 392, 190, 26); c.restore();
  }
  function drawPlate(t) {
    ensure(); const k = pk(t, 110.34, 111.69), z = 1.55 * (1 + .08 * k), cx = 2005, cy = 831;
    // soft layer: strip + staff + Fah/Oat (half-res offscreen, then scaled up = soft); calm, lowered contrast
    const o = offscreen(), oc = o.x; oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, o.c.width, o.c.height); oc.setTransform(RS * .55, 0, 0, RS * .55, 0, 0);
    oc.save(); oc.translate(W / 2, H / 2); oc.scale(z, z); oc.translate(-cx, -cy); oc.drawImage(CA.strip.c, 0, 0, O.SW, O.SH);
    O.drawPeople(oc, CA.strip, t, { x0: cx - 260, x1: cx + 260, nx: null }); wallStuff(oc, cx, cy);
    const fah = Object.assign(seatedSt({ m: FH, ex: 'neutral', ph: 1.7 }, t), { E: 'smallSmile', look: [lerpf(.2, .95, sst(110.45, 110.75, t)), .22], headTilt: .02 }), oat = Object.assign(seatedSt({ m: OA, ex: 'smug', ph: 3.1 }, t), { E: 'smirk', look: [.95, .25], headTilt: -.02 });
    groundShadow(1880, SG, 70, .16); FH.draw(oc, 1880, SG - 22, 1, fah); groundShadow(2130, SG, 70, .16); OA.draw(oc, 2130, SG - 14, 1, oat); oc.drawImage(CA.island, 0, 0, O.SW, 1280);
    oc.restore();
    ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(o.c, 0, 0, W, H);
    ctx.fillStyle = 'rgba(190,210,225,.20)'; ctx.fillRect(0, 0, W, H);   // flatten the background so the plate is the sharpest, brightest thing
    // foreground: Natee's desk top, the plate in focus, the corner of the folder stack
    const Y0 = 930, g = ctx.createLinearGradient(0, Y0, 0, 1280); g.addColorStop(0, '#d6e0e1'); g.addColorStop(1, '#aebcbf'); ctx.fillStyle = g; ctx.fillRect(0, Y0, W, 1280 - Y0);
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(0, Y0, W, 3); ctx.fillStyle = 'rgba(30,52,58,.18)'; ctx.fillRect(0, Y0 - 12, W, 12);
    const zz = 1 + .08 * k; ctx.translate(W / 2, 1010); ctx.scale(zz, zz); ctx.translate(-W / 2, -1010);
    namePlate(ctx, 330, 1075, 1); folders(ctx, 668, 1120, 1.4, 7, 4);
    ctx.restore(); dust(t, 10, 40, 300, 640, 600, .22, 41);
    ST.t = t; ST.shot = 4; ST.cam = { cx, cy, z };
  }

  /* ---------- S03-5  coffee spill (111.69–114.34): Oat leans at Natee's desk with a cup; it tips over the sheet; Natee shocked, then pain-held ---------- */
  function drawSpill(t) {
    ensure(); const k = pk(t, 111.69, 114.34), z = 1.38 * (1 + .05 * k), cx = NX + 62, cy = SG - 262 - 4 * k;
    stripBG(cx, cy, z); O.drawPeople(ctx, CA.strip, t, { x0: cx - 260, x1: cx + 260, nx: null }); windowLight(t, cx, cy);
    const OX = NX + 222, tip = sst(112.20, 112.62, t), shock = sst(112.62, 112.8, t), pain = sst(113.35, 113.75, t), away = sst(113.95, 114.3, t);
    // Natee (seated, hands on the laptop); the sheet lies on the desk to his right
    const tr = (t - 111.69) * 1.7, base = N.POSE.typing(t);
    const stN = nBase(t, Object.assign(base, { dir: .5, props: { F: [NP.chair(), NP.desk(), NP.laptop()] }, E: pain > .5 ? 'painHold' : shock > .5 ? 'shock' : 'tiredPolite', look: [lerpf(.3, .85, sst(111.9, 112.3, t)), lerpf(.1, -.35, sst(111.9, 112.3, t)) + .6 * pain], pitch: 2 * pain, hN: [52, -154], hF: [72, -154], handN: 'type', handF: 'type', blink: blinkK(t, 5) }));
    groundShadow(NX + 30, SG, 150, .2); const rigN = N.draw(ctx, NX, SG, 1, stN);
    drawStack(ctx, 0, 9); const sx = STK.x, sy = SG - 142 - STK.s * 81 - 2; sheet(ctx, sx, sy);
    const stage = t < 112.85 ? 0 : t < 113.12 ? lerpf(.2, 1, (t - 112.85) / .27) : t < 113.4 ? 1 + (t - 113.12) / .28 : t < 113.75 ? 2 + (t - 113.4) / .35 : 3.0; stain(ctx, sx, sy, Math.min(stage, 3), 0, t);
    // Oat: leaning at the desk edge, cup at chest height; speaks O1 (111.89-113.93); the cup tips, then he steps away
    const px = lerpf(OX, OX + 120, away), st0 = OA.POSE.coffee(t), stO = Object.assign({ fw: -1, hair: 'A', blink: blinkK(t, 9) }, st0, { dir: -.55, lean: lerpf(.05, .09, tip), E: 'smug', look: [.85, lerpf(.15, .4, tip)] });
    if (away > .02) { stO.walk = 1; stO.ph = ((t - 113.95) * .9) % 1; stO.stride = 24; stO.fw = 1; stO.dir = .5; stO.hNr = undefined; stO.hFr = undefined; stO.hN = undefined; stO.hF = undefined; delete stO.fN; delete stO.fF; stO.look = [.5, 0]; }
    { const mm = mouthAt(t, 'โอ๊ต'); if (mm >= .1) stO.mouth = mm < .5 ? 'ou' : 'oh'; stO.blink = .32; }   // smug, narrowed eyes, small mouth: never 'ah' (no real shock)
    groundShadow(px, SG, 80, .22); const rigO = OA.draw(ctx, px, SG, 1, stO);
    if (away < .6) { const w = rigO.world(rigO.wrN || [40, -150]); cup(ctx, w[0] - 4, w[1] + 18 + 52 * .9 * .5, -lerpf(.05, 1.15, tip) * (1 - away), .9);
      // drips along a parabola from the cup rim to the sheet
      for (let i = 0; i < 9; i++) { const u = (t - (112.38 + i * .055)) / .42; if (u < 0 || u > 1) continue; const rx = w[0] - 40 - i * 2, ry = w[1] - 10, ex = sx - 24 + i * 6, ey = sy - 4; const X = lerpf(rx, ex, u), Y = lerpf(ry, ey, u * u * .9 + u * .1) - Math.sin(u * Math.PI) * 14;
        ctx.fillStyle = 'rgba(104,70,40,.9)'; ctx.beginPath(); ctx.ellipse(X, Y, 3.2, 4.6, 0, 0, 6.3); ctx.fill(); } }
    ctx.restore(); dust(t, 8, 20, 300, 680, 700, .18, 53); ST.t = t; ST.shot = 5; ST.rig = rigN; ST.rigT = rigO; ST.cam = { cx, cy, z };
  }

  /* ---------- S03-7  glass wall of the meeting room (118.18–125.98): the team laughs inside; Natee's reflection (pre-rendered, flipped sprite) lies over them ---------- */
  const REF = {};
  function reflection(S) {   // Natee, same pose & expression as the shot, rendered once per RS and flipped at draw time
    if (REF.rs === RS && REF.S === S) return REF; REF.rs = RS; REF.S = S; const k = RS * 1.3, w = 300, h = 560; REF.w = w; REF.h = h; const cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k); const c = cv.getContext('2d'); c.scale(k, k);
    N.draw(c, w / 2, h - 30, S, nBase(0, Object.assign(N.POSE.standStill(0), { dir: .55, E: 'sadStill', look: [.7, .1], blink: 0 }))); REF.cv = cv; return REF;
  }
  const PANE = { x0: 400, x1: 720, y0: 300, y1: 1010 };
  function room(c, t) {   // what is behind the glass: a bright meeting room, a long table, five silhouettes laughing (shoulders/heads shake for 2 frames at a time)
    const P = PANE; c.save(); const g = c.createLinearGradient(0, P.y0, 0, P.y1); g.addColorStop(0, '#f1f7f7'); g.addColorStop(1, '#dce8e9'); c.fillStyle = g; c.fillRect(P.x0, P.y0, P.x1 - P.x0, P.y1 - P.y0);
    c.fillStyle = '#c9d8da'; c.fillRect(P.x0, 360, P.x1 - P.x0, 12); c.fillStyle = '#e7f0f0'; for (let i = 0; i < 3; i++) c.fillRect(P.x0 + 20 + i * 110, P.y0 + 8, 86, 12);   // ceiling lights
    c.fillStyle = '#2d3f4a'; rr(c, P.x0 + 70, 420, 190, 112, 6); c.fill(); c.fillStyle = '#b9d6e4'; c.fillRect(P.x0 + 78, 428, 174, 96); c.fillStyle = 'rgba(70,110,175,.5)'; for (let j = 0; j < 4; j++) c.fillRect(P.x0 + 92, 442 + j * 20, 60 + (j * 37) % 70, 7);   // wall screen (placeholder bars)
    const laugh = sst(118.6, 119.0, t) * (1 - sst(125.0, 125.6, t));
    // 6 people, heads + shoulders: a back row (smaller, higher) and a front row; shoulders shake in a steady 2-frame rhythm inside laughing bursts, each person with their own burst timing
    const person = (x, y, sc, sd) => { const burst = Math.max(0, Math.sin(t * (2.2 + hh(sd) * .9) + sd * 2.7)) > .15 ? 1 : 0, ph = Math.round(t * 15 + sd) % 2 ? 1 : -1, sh = laugh * burst * ph * 2.6, hy = laugh * burst * (ph > 0 ? 1.6 : 0);
      c.save(); c.translate(x, y); c.scale(sc, sc); c.fillStyle = '#2f4750'; c.strokeStyle = 'rgba(190,225,225,.30)'; c.lineWidth = 1.4;
      c.beginPath(); c.ellipse(sh * .25, -118 - hy, 15, 18, 0, 0, 6.3); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-36, 0); c.quadraticCurveTo(-36 + sh, -70 + sh, -14, -88 - sh * .6); c.lineTo(14, -88 + sh * .6); c.quadraticCurveTo(36 + sh, -70 - sh, 36, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); };
    for (let i = 0; i < 3; i++) person(P.x0 + 62 + i * 100, 742 + (i % 2) * 5, .7, 21 + i * 4);          // back row
    c.fillStyle = 'rgba(160,180,186,.55)'; c.fillRect(P.x0, 752, P.x1 - P.x0, 4);                          // a far table edge
    for (let i = 0; i < 3; i++) person(P.x0 + 26 + i * 112 + (i === 1 ? 14 : 0), 806 + (i % 2) * 5, .92, 11 + i * 5);   // front row (3 more: 6 in all)
    // table, laptops (lid backs with a faint glow), a mug or two
    c.fillStyle = '#9fb3b8'; c.fillRect(P.x0, 806, P.x1 - P.x0, 18); c.fillStyle = '#c7d6d8'; c.fillRect(P.x0, 806, P.x1 - P.x0, 4); c.fillStyle = '#8aa0a6'; c.fillRect(P.x0, 824, P.x1 - P.x0, P.y1 - 824);
    for (const x of [P.x0 + 30, P.x0 + 150, P.x0 + 262]) { c.fillStyle = '#c3ccd3'; rr(c, x, 772, 54, 34, 3); c.fill(); c.strokeStyle = 'rgba(40,60,70,.6)'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 4, 776, 46, 3); }
    c.fillStyle = '#f4f1ea'; c.fillRect(P.x0 + 98, 788, 12, 18); c.fillRect(P.x0 + 220, 790, 12, 16);
    c.restore();
  }
  function drawGlass(t) {
    const k = pk(t, 118.18, 125.98), z = 1 + .07 * k, S = 1.5, FY = 1008, NXs = 250;
    ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.translate(W / 2, 540); ctx.scale(z, z); ctx.translate(-W / 2, -540);
    // corridor wall + floor (flat, calm: the glass and the screen are the only bright things)
    let g = ctx.createLinearGradient(0, 0, 0, FY); g.addColorStop(0, '#c9d6d8'); g.addColorStop(1, '#b9c9cb'); ctx.fillStyle = g; ctx.fillRect(-40, -40, W + 80, FY + 40); ctx.fillStyle = '#8fa4a7'; ctx.fillRect(-40, FY - 22, W + 80, 22);
    g = ctx.createLinearGradient(0, FY, 0, 1320); g.addColorStop(0, '#a6b8ba'); g.addColorStop(1, '#8da1a4'); ctx.fillStyle = g; ctx.fillRect(-40, FY, W + 80, 340); for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(30,55,60,.05)'; ctx.fillRect(-40, FY + i * 60, W + 80, 60); }
    ctx.fillStyle = 'rgba(30,55,62,.22)'; ctx.fillRect(-40, -40, W + 80, 120);
    // wall screen beside the door: meeting schedule, approved text (10:00 ทีมต้น / 13:00 ทีมฟ้า / 15:00 ทีมโอ๊ต), no names
    { const sx = 36, sy = 430, sw = 150, sh = 230; ctx.fillStyle = '#26333b'; rr(ctx, sx - 8, sy - 8, sw + 16, sh + 16, 7); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 2.5; ctx.stroke(); ctx.fillStyle = '#e9f1f4'; ctx.fillRect(sx, sy, sw, sh); ctx.fillStyle = '#2f77b0'; ctx.fillRect(sx, sy, sw, 26);
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(sx + 10, sy + 9, 70, 7);   // header placeholder
      const ROWS = [['10:00', 'ทีมต้น'], ['13:00', 'ทีมฟ้า'], ['15:00', 'ทีมโอ๊ต']]; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ROWS.forEach((r, j) => { const y = sy + 40 + j * 62; ctx.fillStyle = '#26333b'; ctx.font = `700 24px ${FONT}`; ctx.fillText(r[0], sx + 12, y + 10); ctx.fillStyle = '#2f4f66'; ctx.font = `700 20px ${FONT}`; ctx.fillText(r[1], sx + 12, y + 38); ctx.fillStyle = 'rgba(40,52,62,.18)'; ctx.fillRect(sx + 6, y + 56, sw - 12, 1.5); }); }
    // glass pane: room behind, reflection over it (clip = the pane only), reflected ceiling strips; metal frame over the clip edge
    room(ctx, t);
    const R = reflection(S); ctx.save(); ctx.beginPath(); ctx.rect(PANE.x0, PANE.y0, PANE.x1 - PANE.x0, PANE.y1 - PANE.y0); ctx.clip();
    const xr = 2 * PANE.x0 - NXs, br = 1 + .006 * Math.sin(t * 1.5 + 1);   // mirror about the pane plane; breath is a small independent scaleY
    ctx.save(); ctx.translate(xr, FY); ctx.scale(-1, br); ctx.globalAlpha = .34; ctx.drawImage(R.cv, -R.w / 2, -(R.h - 30), R.w, R.h); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .07; ctx.drawImage(R.cv, -R.w / 2, -(R.h - 30), R.w, R.h); ctx.restore();
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(235,248,252,.16)'; for (const [x, w] of [[430, 22], [520, 10], [640, 34]]) { ctx.beginPath(); ctx.moveTo(x, PANE.y0); ctx.lineTo(x + w, PANE.y0); ctx.lineTo(x + w - 190, PANE.y1); ctx.lineTo(x - 190, PANE.y1); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = '#aab8bd'; ctx.strokeStyle = OL; ctx.lineWidth = 2.4;   // frame rails and posts (drawn over the clip edge)
    for (const [x, y, w, h] of [[PANE.x0 - 14, PANE.y0 - 14, 14, PANE.y1 - PANE.y0 + 28], [PANE.x0 - 14, PANE.y0 - 16, 360, 16], [PANE.x0 - 14, PANE.y1, 360, 14], [PANE.x0 + 252, PANE.y0, 9, PANE.y1 - PANE.y0], [PANE.x1 - 8, PANE.y0, 12, PANE.y1 - PANE.y0]]) { ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h); }
    ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(PANE.x0 - 14, PANE.y0 - 16, 360, 3);
    ctx.fillStyle = '#7f8e94'; ctx.fillRect(PANE.x0 + 238, 640, 6, 110);   // door pull
    ctx.fillStyle = '#26333b'; rr(ctx, 360, 580, 22, 44, 3); ctx.fill(); ctx.fillStyle = (Math.floor(t * 1.25) % 2) ? '#e85a4a' : '#6b2c28'; ctx.beginPath(); ctx.arc(371, 596, 3.2, 0, 6.3); ctx.fill();   // card reader, red LED blinking
    // Natee, standing 3/4 toward the glass, looking at the team in it (mouth closed; the reflection is a separate sprite)
    const stN = nBase(t, Object.assign(N.POSE.standBreath(t), { dir: .55, E: 'sadStill', look: [.7, .1], blink: blinkK(t, 5) })); groundShadow(NXs, FY, 80, .22);
    const rig = N.draw(ctx, NXs, FY, S, stN); ctx.restore(); dust(t, 8, 30, 250, 660, 700, .16, 61);
    ST.t = t; ST.shot = 7; ST.rig = rig; ST.cam = { z };
  }

  /* ---------- shared bits for the desk shots (the desk, chair and laptop are the Natee props drawn statically behind him: same art as the rig props) ---------- */
  function deskScene(t, cx, cy, z) { ensure(); stripBG(cx, cy, z); O.drawPeople(ctx, CA.strip, t, { x0: cx - 300, x1: cx + 300, nx: null }); windowLight(t, cx, cy); staticDesk(ctx); groundShadow(NX + 30, SG, 150, .2); }

  /* ---------- S03-1  Ton puts the stack of folders on Natee's desk (lands ~93.32, before T2 starts 93.43); T2 "... อ้อ นายว่างอยู่แล้วนี่" (smirk from 95.8) ---------- */
  function drawBring(t) {
    const k = pk(t, 93.0, 97.93), z = 1.38 * (1 + .06 * k), cx = NX + 62, cy = SG - 262; deskScene(t, cx, cy, z);
    const look = sst(93.3, 93.75, t), stN = nSeat(t, { E: 'tiredPolite', look: [lerpf(.1, .85, look), lerpf(.5, -.3, look)], hN: [52, tapY(t, 0) * (1 - look) + -154 * look], hF: [72, tapY(t, 2)], handN: 'type', handF: 'type', lean: .09 });
    const rigN = N.draw(ctx, NX, SG, 1, stN);
    const TX = NX + 235, c0 = 1 - sst(93.10, 93.42, t);
    const stT = Object.assign({ fw: -1, hair: 'A', blink: blinkK(t, 9) }, T.POSE.stand(t), { dir: -.55, lean: .05 * c0, E: t < 95.8 ? 'fakeSmile' : 'smirk', look: [-.85, .25], hNr: [lerpf(-4, 68, c0), lerpf(98, 55, c0)], hFr: [lerpf(3, 108, c0), lerpf(98, 55, c0)], handN: c0 > .3 ? 'flat' : 'relax', handF: c0 > .3 ? 'flat' : 'relax' });
    const mt = mouthKey(t, 'ต้น'); if (mt) stT.mouth = mt;
    groundShadow(TX, SG, 80, .22); const rigT = T.draw(ctx, TX, SG, 1, stT);
    // the stack leaves his hands and lands on the desk
    const hw = rigT.world([(rigT.wrN[0] + rigT.wrF[0]) / 2, (rigT.wrN[1] + rigT.wrF[1]) / 2]), u = sst(93.0, 93.32, t), by = lerpf(hw[1] + 4, SG - 142, u) - Math.sin(u * Math.PI) * 8, bx = lerpf(hw[0], STK.x, u), sq = 1 - .05 * Math.max(0, 1 - Math.abs(t - 93.34) / .08);
    ctx.save(); ctx.translate(bx, by); ctx.scale(1, sq); ctx.translate(-bx, -by); folders(ctx, bx, by, STK.s, STK.n, 7); ctx.restore();
    ctx.restore(); dust(t, 8, 20, 300, 680, 700, .18, 53); ST.t = t; ST.shot = 1; ST.rig = rigN; ST.rigT = rigT; ST.cam = { cx, cy, z };
  }

  /* ---------- S03-2  Natee looks up, smiles (forcedSmile), touches the corner of the stack (N6 98.32-100.09) ---------- */
  function drawReceive(t) {
    const k = pk(t, 97.93, 100.46), z = 1.85 * (1 + .07 * k), cx = NX + 70, cy = SG - 184; deskScene(t, cx, cy, z);
    const r = sst(98.15, 98.6, t), up = sst(97.95, 98.3, t);
    const stN = nSeat(t, { E: 'forcedSmile', look: [lerpf(.2, .8, up), lerpf(.4, -.35, up)], pitch: -2 * up, hN: [lerpf(52, 108, r), lerpf(-154, -200, r)], hF: [72, tapY(t, 2) * (1 - r) - 154 * r], handN: r > .5 ? 'pinch' : 'type', handF: 'type', lean: lerpf(.09, .22, r) });
    const mo = mouthKey(t, 'นที'); if (mo) stN.mouth = mo;
    const rigN = N.draw(ctx, NX, SG, 1, stN); drawStack(ctx);
    ctx.restore(); dust(t, 8, 20, 300, 680, 700, .18, 57); ST.t = t; ST.shot = 2; ST.rig = rigN; ST.cam = { cx, cy, z };
  }

  /* ---------- S03-3  (9.88 s) the stack stands in the foreground and hides his lower face; the eyes stay clear; slow typing, a little life (the pile sways, shoulders breathe) ---------- */
  function drawPile(t) {
    const k = pk(t, 100.46, 110.34), z = 1.95 * (1 + .05 * k), cx = NX + 50, cy = SG - 190; deskScene(t, cx, cy, z);
    const br = Math.sin(t * 1.35) * .5 + .5, stN = nSeat(t, { E: 'exhausted', look: [.15 + .1 * Math.sin(t * .5), .55], pitch: 2 + br, bob: br * 1.2, hN: [52, tapY(t * .6, 0)], hF: [72, tapY(t * .6, 2)], handN: 'type', handF: 'type', lean: .1 });
    const rigN = N.draw(ctx, NX, SG, 1, stN); ctx.restore();
    // foreground: the near edge of the desk and the pile (screen space). Pile top ≈ just under the eyes; sway ±1.4 px
    const Y0 = 770, sw = Math.sin(t * .8) * 1.4; ctx.save(); const g = ctx.createLinearGradient(0, Y0, 0, 1280); g.addColorStop(0, '#d2dcdc'); g.addColorStop(1, '#9fb1b4'); ctx.fillStyle = g; ctx.fillRect(0, Y0, W, 1280 - Y0); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(0, Y0, W, 3); ctx.fillStyle = 'rgba(30,52,58,.2)'; ctx.fillRect(0, Y0 + 3, W, 12);
    for (const [x, y, w] of [[120, 905, 50], [470, 1010, 70], [610, 870, 60]]) { ctx.save(); ctx.translate(x, y); ctx.rotate((x % 7 - 3) * .03); ctx.fillStyle = '#f7fbfa'; ctx.strokeStyle = 'rgba(30,50,56,.6)'; ctx.lineWidth = 2; ctx.fillRect(-w, -w * .6, w * 2, w * 1.2); ctx.strokeRect(-w, -w * .6, w * 2, w * 1.2); ctx.strokeStyle = 'rgba(70,110,175,.5)'; ctx.lineWidth = 3; for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.moveTo(-w + 10, -w * .4 + j * w * .3); ctx.lineTo(w - 12 - j * 6, -w * .4 + j * w * .3); ctx.stroke(); } ctx.restore(); }
    ctx.fillStyle = '#f6f1e6'; ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.fillRect(300, 930, 46, 56); ctx.strokeRect(300, 930, 46, 56); ctx.beginPath(); ctx.arc(352, 958, 14, -1.4, 1.4); ctx.stroke(); ctx.fillStyle = 'rgba(30,52,58,.2)'; ctx.beginPath(); ctx.ellipse(323, 992, 40, 7, 0, 0, 6.3); ctx.fill();
    folders(ctx, 300 + sw, Y0 + 4, 2.0, 10, 7); folders(ctx, 600 - sw * .6, Y0 + 4, 1.5, 6, 11); ctx.restore(); dust(t, 10, 20, 300, 680, 700, .2, 59);
    ST.t = t; ST.shot = 3; ST.rig = rigN; ST.cam = { cx, cy, z };
  }

  /* ---------- S03-6  he wipes the stained sheet with a tissue (I3 114.74-117.81, mouth closed): painHold, eyes on the paper ---------- */
  function drawWipe(t) {
    const k = pk(t, 114.34, 118.18), z = 1.7 * (1 + .06 * k), cx = NX + 40, cy = SG - 196; deskScene(t, cx, cy, z);
    const w = t * 6.2, hp = sst(114.4, 114.9, t), sheetP = [74, -172];
    const stN = nSeat(t, { E: 'painHold', look: [.75, .6], pitch: 3, hN: [lerpf(52, sheetP[0] + 10 + 7 * Math.cos(w), hp), lerpf(-154, sheetP[1] + 4 + 5 * Math.sin(w * 1.1), hp)], hF: [lerpf(72, sheetP[0] - 18, hp), lerpf(-154, sheetP[1] + 22, hp)], handN: 'pinch', handF: 'pinch', lean: .11 });
    const rigN = N.draw(ctx, NX, SG, 1, stN); drawStack(ctx);
    ctx.save(); ctx.translate(NX + sheetP[0], SG + sheetP[1]); ctx.rotate(-.1); ctx.lineWidth = 2.4; ctx.strokeStyle = OL; ctx.fillStyle = '#fbf8ef'; rr(ctx, -24, -32, 48, 64, 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#9aa3b2'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-16, -22 + i * 9); ctx.lineTo(i % 3 === 2 ? 4 : 16, -22 + i * 9); ctx.stroke(); }
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(112,78,44,.55)'; ctx.beginPath(); ctx.ellipse(-4, 6, 17, 20, .2, 0, 6.3); ctx.fill(); ctx.fillStyle = 'rgba(96,64,34,.5)'; for (const [dx, ln] of [[-12, 12], [0, 15], [10, 10]]) ctx.fillRect(dx, 14, 2.6, ln); ctx.restore();
    const tp = [NX + sheetP[0] + 10 + 7 * Math.cos(w), SG + sheetP[1] + 4 + 5 * Math.sin(w * 1.1)]; if (hp > .2) { ctx.fillStyle = '#fbfbf8'; ctx.strokeStyle = 'rgba(60,70,80,.55)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(tp[0] - 2, tp[1] - 3, 9, 7, .3, 0, 6.3); ctx.fill(); ctx.stroke(); }
    ctx.restore(); dust(t, 8, 20, 300, 680, 700, .16, 63); ST.t = t; ST.shot = 6; ST.rig = rigN; ST.cam = { cx, cy, z };
  }

  /* ---------- S03-8  he walks back (tight, waist-up, sliding layers: the legs never show), the camera eases out, he sits, opens the first folder, starts to work (B12 126.34-133.25, quiet to 135.00) ---------- */
  function nBand(u, Y0) {
    ctx.save(); const PER = 1500, ox = ((u * 260) % PER + PER) % PER, g = ctx.createLinearGradient(0, Y0, 0, 1280); g.addColorStop(0, '#8aa0a2'); g.addColorStop(1, '#6a8184'); ctx.fillStyle = g; ctx.fillRect(0, Y0, 720, 1280 - Y0);
    ctx.fillStyle = '#dbe7e5'; ctx.fillRect(0, Y0 - 14, 720, 14); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(0, Y0 - 14, 720, 3); ctx.fillStyle = 'rgba(30,52,58,.35)'; ctx.fillRect(0, Y0, 720, 12);
    for (let i = -1; i < 4; i++) { const x = i * 520 - ox % 520; ctx.fillStyle = 'rgba(40,64,70,.45)'; ctx.fillRect(x, Y0 - 14, 7, 1280 - Y0 + 14); }
    for (const [p0, kd] of [[160, 'mug'], [520, 'doc'], [900, 'plant'], [1250, 'doc']]) { const x = ((p0 - ox) % PER + PER) % PER - 80; if (x > 760 || x < -90) continue; const y = Y0 - 14;
      if (kd === 'mug') { ctx.fillStyle = '#f6f1e6'; ctx.fillRect(x, y - 30, 26, 30); ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.strokeRect(x, y - 30, 26, 30); } else if (kd === 'doc') { ctx.fillStyle = '#f7fbfa'; ctx.fillRect(x - 4, y - 8, 68, 8); } else O.plant(ctx, x + 20, y, .55, 3); }
    ctx.restore();
  }
  function drawReturn(t) {
    ensure(); const A = 127.95, uW = (t - 125.98) / (A - 125.98), xs = NX - 190, x = t < A ? xs + 190 * (1 - Math.pow(1 - cl(uW, 0, 1), 1.5)) : NX, bl = sst(127.55, 128.45, t);
    const z = lerpf(2.6, 1.45, bl) * (1 + .04 * pk(t, 129.5, 135)), cy = lerpf(SG - 235, SG - 262, bl), cxN = lerpf(x - 20 / z, NX + 62, bl), cxB = lerpf(NX - 60 - (A - Math.min(t, A)) * 38, NX + 62, bl);
    // background strip (slow parallax while he walks), people, desk
    stripBG(cxB, cy, z); O.drawPeople(ctx, CA.strip, t, { x0: cxB - 300, x1: cxB + 300, nx: null }); windowLight(t, cxB, cy); ctx.restore();
    if (bl < 1) { const PER = 1150, a = 1 - bl, uu = t - 125.98; ctx.save(); ctx.globalAlpha = a; for (const [p0, wf] of [[0, 1.0], [340, 1.35], [610, .85], [880, 1.2]]) { const w = 170 * wf, xx = ((p0 - uu * 120) % PER + PER) % PER - 260; if (xx > 740 || xx + w < -20) continue; ctx.drawImage(CA.slab, xx, 0, w, 1280); } ctx.restore(); }
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cxN, -cy);
    staticDesk(ctx); groundShadow(NX + 30, SG, 150, .2 * bl); groundShadow(x, SG, 78, .22 * (1 - bl));
    // Natee: walk -> stand -> sit -> open folder -> work
    const sit = sst(128.6, 129.9, t), walk = t < A, ph = ((t - 125.98) * .8) % 1;
    const sitB = N.POSE.sitChair(t), openT = sst(130.55, 131.05, t), pull = sst(129.95, 130.35, t), work = sst(131.1, 131.5, t);
    let st;
    if (walk) st = nBase(t, { walk: 1, ph, stride: 26 * (1 - sst(127.4, 127.95, t)), lift: 38, lean: .02, dir: .55, E: 'exhausted', look: [.5, .1], headTilt: .01 });
    else st = nBase(t, Object.assign({}, sitB, { dir: .5, sit: sit, hipH: lerpf(163, 80, sit), lean: lerpf(.02, .11, sit) + .1 * Math.sin(Math.PI * sit), fN: [lerpf(-8, 58, sit), -10], fF: [lerpf(9, 76, sit), -10], hNr: undefined, hFr: undefined,
      hN: [lerpf(lerpf(-52, 52, sit), lerpf(52, 98, pull) - 14 * openT + 40 * work * 0, Math.max(pull, 0)), lerpf(lerpf(-155, -154, sit), -150, pull)], hF: [lerpf(lerpf(-46, 72, sit), 72, 1), lerpf(lerpf(-155, -154, sit), -154, 1)], handN: pull > .2 && work < .5 ? 'flat' : 'type', handF: 'type',
      E: work > .3 ? 'resolute' : 'exhausted', look: [lerpf(.5, .7, sit), lerpf(.1, .55, sit)], pitch: 2 * sit, blink: blinkK(t, 5) }));
    if (work > .5) { st.hN[1] = tapY(t, 0) - 0; st.handN = 'type'; st.hN[0] = 52; }
    const rigN = N.draw(ctx, x, SG, 1, st);
    // the stack on the desk; the top folder slides to him and opens
    if (t >= 129.9) { drawStack(ctx, 0, 9); const fx = lerpf(STK.x, NX + 98, pull), fy = SG - 142 - (1 - pull) * STK.s * 81 - 3 * pull;
      ctx.save(); ctx.translate(fx, fy); const f = openT; ctx.lineWidth = 2; ctx.strokeStyle = OL; ctx.fillStyle = '#d9c48f';
      poly(ctx, [[-42, -2], [-42 + 84 * (1 - f) , -2], [-38 + 84 * (1 - f), 5], [-46, 5]], '#d9c48f', OL, 1.6);   // cover (hinges open to the left)
      if (f > .02) { poly(ctx, [[-42 - 36 * f, -2], [-42 + 2, -2], [-46, 6], [-48 - 36 * f, 6]], '#e5d6a8', OL, 1.6); poly(ctx, [[-40, -3], [42, -3], [46, 6], [-44, 6]], '#fbf8ef', OL, 1.4); ctx.strokeStyle = 'rgba(70,110,175,.55)'; ctx.lineWidth = 1.4; for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.moveTo(-28, -1 + j * 2.5); ctx.lineTo(20 - j * 6, -1 + j * 2.5); ctx.stroke(); } }
      ctx.restore(); } else drawStack(ctx);
    ctx.restore();
    if (bl < 1) nBand(t - 125.98, lerpf(815, 1380, bl));
    ctx.restore ? 0 : 0; dust(t, 8, 20, 300, 680, 700, .16, 67); ST.t = t; ST.shot = 8; ST.rig = rigN; ST.cam = { cx: cxN, cy, z };
  }

  const missing = () => { ctx.fillStyle = '#123'; ctx.fillRect(0, 0, W, H); };
  const DRAW = { bring: drawBring, receive: drawReceive, pile: drawPile, plate: drawPlate, spill: drawSpill, wipe: drawWipe, glass: drawGlass, ret: drawReturn };
  function draw(t, i) { (DRAW[SHOTS_T[i][2]] || missing)(t); }
  return { draw, SHOTS_T, ST };
})();
window.S03E2 = S03E2;
