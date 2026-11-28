/* =====================================================================
   NO WAY BUT UP EP.02 — S03 "งานที่ไม่มีใครอยากทำ" (93.00–135.00) · TEST-FRAME STAGE (s03_test_1).
   Only the approved risky shots are drawn here: S03-4 (name-plate macro), S03-5 (coffee spill), S03-7 (glass wall + reflection sprite). Other S03 shots: not written yet.
   Reuses the S02 helpers (S02E2.H) and the shared office (OFFICE). Characters are drawn as-is (NATEE6B, OAT1, FAH2); no module edited; no clip on any live character.
   Reflection = a pre-rendered, flipped Natee sprite clipped by the glass pane ONLY (the metal frame is drawn over the clip edge).
   On-screen text: none. Name-plate text [ชื่อสะกดผิด], meeting-room schedule [ตารางห้องประชุม] = placeholders drawn as strokes / blocks.
   ===================================================================== */
const S03E2 = (() => {
  const HX = S02E2.H, { N, NP, OA, FH, O, begin, pk, cl, lerpf, sst, hh, nBase, blinkK, groundShadow, mouthKey, dust, stripBG, windowLight, CA, ensure, seatedSt, SG } = HX;
  const ST = (window.S03E2_STATE = {});
  const SHOTS_T = [[93.00, 97.93, 'tbd1'], [97.93, 100.46, 'tbd2'], [100.46, 110.34, 'tbd3'], [110.34, 111.69, 'plate'], [111.69, 114.34, 'spill'], [114.34, 118.18, 'tbd6'], [118.18, 125.98, 'glass'], [125.98, 135.00, 'tbd8']];
  const OL = O.OL, rr = O.rr, poly = O.poly;
  const NX = O.NATEE_ZONE.nx;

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
  function drawPlate(t) {
    ensure(); const k = pk(t, 110.34, 111.69), z = 1.55 * (1 + .08 * k), cx = 2005, cy = 831;
    // soft layer: strip + staff + Fah/Oat (half-res offscreen, then scaled up = soft); calm, lowered contrast
    const o = offscreen(), oc = o.x; oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, o.c.width, o.c.height); oc.setTransform(RS * .55, 0, 0, RS * .55, 0, 0);
    oc.save(); oc.translate(W / 2, H / 2); oc.scale(z, z); oc.translate(-cx, -cy); oc.drawImage(CA.strip.c, 0, 0, O.SW, O.SH);
    O.drawPeople(oc, CA.strip, t, { x0: cx - 260, x1: cx + 260, nx: null });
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
    const sx = NX + 140, sy = SG - 148; sheet(ctx, sx, sy);
    const stage = t < 112.85 ? 0 : t < 113.12 ? lerpf(.2, 1, (t - 112.85) / .27) : t < 113.4 ? 1 + (t - 113.12) / .28 : t < 113.75 ? 2 + (t - 113.4) / .35 : 3.0; stain(ctx, sx, sy, Math.min(stage, 3), 0, t);
    folders(ctx, NX + 235, SG - 142, .9, 6, 7);
    // Oat: leaning at the desk edge, cup at chest height; speaks O1 (111.89-113.93); the cup tips, then he steps away
    const px = lerpf(OX, OX + 120, away), st0 = OA.POSE.coffee(t), stO = Object.assign({ fw: -1, hair: 'A', blink: blinkK(t, 9) }, st0, { dir: -.55, lean: lerpf(.05, .09, tip), E: 'smug', look: [.85, lerpf(.15, .4, tip)] });
    if (away > .02) { stO.walk = 1; stO.ph = ((t - 113.95) * .9) % 1; stO.stride = 24; stO.fw = 1; stO.dir = .5; stO.hNr = undefined; stO.hFr = undefined; stO.hN = undefined; stO.hF = undefined; delete stO.fN; delete stO.fF; stO.look = [.5, 0]; }
    const mo = mouthKey(t, 'โอ๊ต'); if (mo) stO.mouth = mo;
    groundShadow(px, SG, 80, .22); const rigO = OA.draw(ctx, px, SG, 1, stO);
    if (away < .6) { const w = rigO.world(rigO.wrN || [40, -150]); cup(ctx, w[0] - 4, w[1] + 18 + 52 * .9 * .5, -lerpf(.05, 1.15, tip) * (1 - away), .9);
      // drips along a parabola from the cup rim to the sheet
      for (let i = 0; i < 9; i++) { const u = (t - (112.38 + i * .055)) / .42; if (u < 0 || u > 1) continue; const rx = w[0] - 40 - i * 2, ry = w[1] - 10, ex = sx - 30 + i * 8, ey = sy - 4; const X = lerpf(rx, ex, u), Y = lerpf(ry, ey, u * u * .9 + u * .1) - Math.sin(u * Math.PI) * 14;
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
    for (let i = 0; i < 5; i++) { const x = P.x0 + 52 + i * 62, sd = 11 + i * 5, burst = Math.max(0, Math.sin(t * (3.1 + hh(sd) * .8) + sd * 3)) > .35 ? 1 : 0, jit = laugh * burst * (Math.round(t * 15 + i) % 2 ? 1 : -1) * 2.2;
      c.save(); c.translate(x, 790 + (i % 2) * 6); c.scale(.82, .82); c.fillStyle = '#2f4750'; c.strokeStyle = 'rgba(190,225,225,.30)'; c.lineWidth = 1.4;
      c.beginPath(); c.ellipse(jit, -118 - burst * laugh * 3, 15, 18, 0, 0, 6.3); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-34, 0); c.quadraticCurveTo(-34, -72, jit * .6 - 14, -86); c.lineTo(jit * .6 + 14, -86); c.quadraticCurveTo(34, -72, 34, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    c.fillStyle = '#9fb3b8'; c.fillRect(P.x0, 790, P.x1 - P.x0, 16); c.fillStyle = '#c7d6d8'; c.fillRect(P.x0, 790, P.x1 - P.x0, 4); c.fillStyle = '#8aa0a6'; c.fillRect(P.x0, 806, P.x1 - P.x0, P.y1 - 806);   // table + front
    c.restore();
  }
  function drawGlass(t) {
    const k = pk(t, 118.18, 125.98), z = 1 + .07 * k, S = 1.5, FY = 1008, NXs = 250;
    ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.translate(W / 2, 540); ctx.scale(z, z); ctx.translate(-W / 2, -540);
    // corridor wall + floor (flat, calm: the glass and the screen are the only bright things)
    let g = ctx.createLinearGradient(0, 0, 0, FY); g.addColorStop(0, '#c9d6d8'); g.addColorStop(1, '#b9c9cb'); ctx.fillStyle = g; ctx.fillRect(-40, -40, W + 80, FY + 40); ctx.fillStyle = '#8fa4a7'; ctx.fillRect(-40, FY - 22, W + 80, 22);
    g = ctx.createLinearGradient(0, FY, 0, 1320); g.addColorStop(0, '#a6b8ba'); g.addColorStop(1, '#8da1a4'); ctx.fillStyle = g; ctx.fillRect(-40, FY, W + 80, 340); for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(30,55,60,.05)'; ctx.fillRect(-40, FY + i * 60, W + 80, 60); }
    ctx.fillStyle = 'rgba(30,55,62,.22)'; ctx.fillRect(-40, -40, W + 80, 120);
    // wall screen beside the door: meeting schedule, placeholder blocks, no names
    { const sx = 36, sy = 430, sw = 150, sh = 230; ctx.fillStyle = '#26333b'; rr(ctx, sx - 8, sy - 8, sw + 16, sh + 16, 7); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 2.5; ctx.stroke(); ctx.fillStyle = '#e9f1f4'; ctx.fillRect(sx, sy, sw, sh); ctx.fillStyle = '#2f77b0'; ctx.fillRect(sx, sy, sw, 26);
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(sx + 10, sy + 9, 70, 7);   // header placeholder
      for (let j = 0; j < 5; j++) { const y = sy + 40 + j * 36; ctx.fillStyle = 'rgba(40,52,62,.55)'; ctx.fillRect(sx + 10, y, 30, 9); ctx.fillStyle = j < 3 ? 'rgba(40,52,62,.38)' : 'rgba(40,52,62,.0)'; ctx.fillRect(sx + 50, y, 40 + (j * 29) % 50, 9); ctx.fillStyle = 'rgba(40,52,62,.15)'; ctx.fillRect(sx + 6, y + 19, sw - 12, 1.6); } }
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

  const missing = () => { ctx.fillStyle = '#123'; ctx.fillRect(0, 0, W, H); };
  const DRAW = { plate: drawPlate, spill: drawSpill, glass: drawGlass };
  function draw(t, i) { (DRAW[SHOTS_T[i][2]] || missing)(t); }
  return { draw, SHOTS_T, ST };
})();
window.S03E2 = S03E2;
