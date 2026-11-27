/* =====================================================================
   NO WAY BUT UP EP.02 — S01 "เช้าวันแรก" · TEST FRAMES ONLY (stage s01_test_1): shot S01-1 and shot S01-3. Nothing else is built.
   Card: ep02/s01/S01_SCENE_PLAN_CARD.md (approved 27 Nov, decisions in section 7 and 10). Shot times: ep02/s01/S01_SHOT_TIMING_v1.md (from cue_table).
   Character: locked NATEE6B (v6b) + NATEE_PROPS6B, drawn as-is, one draw per frame (the mirror reflection IS the drawing: not flipped, not drawn twice).
   Mouths: ou/oh/ah/mm only (never ee). Engine helpers only (W, H, RS, ctx, camera, clamp, lerp, ss, hash, mouthAt). On-screen text: none.
   Room: the rented room of EP.01 (ep01/build/src/s06_s08.js, buildBG) re-lit as mode 'predawn' (copied here, EP.01 files untouched).
   Layers cached in offscreen canvases (k = 2 x RS): TOPBED (shot 1, bed seen from the ceiling), PREDAWN (room elevation, same geometry as EP.01; not used by the two
   test frames but built here so the mode exists for the full scene), MIRROR (shot 3: frame + opposite wall + sheen). Per frame: Natee, window-light alpha.
   ===================================================================== */
const S01E2 = (() => {
  const N = window.NATEE6B;
  const GY = 1000, S = 1.3, OL = '#1c2232';
  const DOOR = { x0: 24, x1: 128, y0: 430 }, WIN = { x0: 640, x1: 860, y0: 250, y1: 560 }, BED = { x0: 335, x1: 565 };
  const SEAT_X = 610, NB_X = 205, BOX_PLACE = { N: [44, -150], F: [76, -150] };
  // cabinet geometry exactly as EP.01 derives it (ep01/build/src/s06_s08.js lines 42-48): the box as held at the release frame of S06 sets the cabinet top
  const R_PLACE = N.rig({ t: 100.6, fw: 1, dir: .5, fN: [-8, -10], fF: [9, -10], lean: .18, hN: BOX_PLACE.N, hF: BOX_PLACE.F, hair: 'A' });
  const CAB_TOP = GY + Math.min(R_PLACE.wrN[1], R_PLACE.wrF[1]) * S, BOX_CX = NB_X + (R_PLACE.wrN[0] + R_PLACE.wrF[0]) / 2 * S, CAB = { x0: BOX_CX - 62, x1: BOX_CX + 62 };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const blinkK = (t, seed) => { const per = 3.2 + hash(seed) * 1.5, ph = (t + hash(seed * 7.1) * per) % per; return ph < .07 ? ph / .07 : ph < .15 ? 1 - (ph - .07) / .08 : 0; };
  const mouthKey = (t, spk) => { const m = mouthAt(t, spk); return m < .1 ? null : m < .32 ? 'ou' : m < .6 ? 'oh' : 'ah'; };   // 'ee' never used
  const layer = (w, h, k, fn) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const x = c.getContext('2d'); x.scale(k, k); x.lineJoin = 'round'; x.lineCap = 'round'; fn(x); return c; };
  // mottled plaster / grain, deterministic (hash), cheap: only built inside cached layers
  const speckle = (x, X, Y, w, h, n, a) => { for (let i = 0; i < n; i++) { const px = X + hash(i * 1.37) * w, py = Y + hash(i * 2.91 + 5) * h, r = .6 + hash(i * 4.1) * 1.8; x.fillStyle = hash(i * 7.7) > .5 ? `rgba(255,255,255,${a})` : `rgba(20,22,28,${a * 1.4})`; x.beginPath(); x.arc(px, py, r, 0, 6.3); x.fill(); } };

  /* ---------- room: EP.01 rented room re-lit as mode 'predawn' (buildBG of ep01/build/src/s06_s08.js lines 51-95, copied; only the palette lines marked 'pre' differ) ---------- */
  const RM = { rs: 0, mode: '', c: null, x0: -120, y0: -80, w: 1120, h: 1500, k: 2 };
  function buildRoom(mode) {
    const k = RM.k * RS, c = document.createElement('canvas'); c.width = Math.ceil(RM.w * k); c.height = Math.ceil(RM.h * k);
    const x = c.getContext('2d'); x.scale(k, k); x.translate(-RM.x0, -RM.y0); x.lineJoin = 'round'; x.lineCap = 'round';
    const X0 = RM.x0, X1 = RM.x0 + RM.w, warm = false, pre = mode === 'predawn';   // EP.02: no warm mode; 'predawn' = the cold 'rain' palette with the window light of card section 3
    // wall (plain painted plaster)
    let g = x.createLinearGradient(0, -80, 0, GY); g.addColorStop(0, warm ? '#a49c90' : '#8b8a87'); g.addColorStop(.7, warm ? '#b5ac9e' : '#9a9995'); g.addColorStop(1, warm ? '#a8a092' : '#8e8d89');
    x.fillStyle = g; x.fillRect(X0, RM.y0, RM.w, GY - RM.y0);
    // light from the window
    g = x.createRadialGradient((WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, 30, (WIN.x0 + WIN.x1) / 2, 480, 620);
    g.addColorStop(0, pre ? 'rgba(176,192,214,.26)' : 'rgba(200,206,214,.30)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(X0, RM.y0, RM.w, GY - RM.y0);
    // stain patches + a crack line (cheap rented room), skirting
    x.fillStyle = 'rgba(70,64,56,.08)'; for (const [ex, ey, rx, ry] of [[190, 230, 60, 26], [470, 170, 80, 22], [930, 300, 50, 40]]) { x.beginPath(); x.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2); x.fill(); }
    x.strokeStyle = 'rgba(60,56,50,.28)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(300, 110); x.lineTo(312, 150); x.lineTo(306, 176); x.lineTo(318, 214); x.stroke();
    x.fillStyle = '#6c665d'; x.fillRect(X0, GY - 16, RM.w, 16);
    // floor (worn wooden boards)
    g = x.createLinearGradient(0, GY, 0, RM.y0 + RM.h); g.addColorStop(0, warm ? '#7c6450' : '#615448'); g.addColorStop(1, warm ? '#5d4a3a' : '#463c34'); x.fillStyle = g; x.fillRect(X0, GY, RM.w, RM.y0 + RM.h - GY);
    x.strokeStyle = 'rgba(30,22,16,.35)'; x.lineWidth = 2; for (let py = GY + 26, i = 0; py < RM.y0 + RM.h; py += 30 + i * 9, i++) { x.beginPath(); x.moveTo(X0, py); x.lineTo(X1, py); x.stroke(); }
    if (warm) { x.fillStyle = 'rgba(255,214,160,.16)'; x.beginPath(); x.moveTo(WIN.x0 - 40, GY + 20); x.lineTo(WIN.x1 - 40, GY + 20); x.lineTo(WIN.x1 - 160, GY + 210); x.lineTo(WIN.x0 - 200, GY + 210); x.closePath(); x.fill(); }
    // doorway (dark corridor) + frame
    const d = DOOR; g = x.createLinearGradient(d.x0, d.y0, d.x1, d.y0); g.addColorStop(0, '#16140f'); g.addColorStop(1, '#25221c'); x.fillStyle = g; x.fillRect(d.x0, d.y0, d.x1 - d.x0, GY - 16 - d.y0);
    x.strokeStyle = '#5a5248'; x.lineWidth = 12; x.beginPath(); x.moveTo(d.x0 - 6, GY - 16); x.lineTo(d.x0 - 6, d.y0 - 6); x.lineTo(d.x1 + 6, d.y0 - 6); x.lineTo(d.x1 + 6, GY - 16); x.stroke();
    // shoe cabinet beside the door (top at hand height = where the box is put down)
    x.fillStyle = '#7d6b57'; x.strokeStyle = OL; x.lineWidth = 2.6; rr(x, CAB.x0, CAB_TOP, CAB.x1 - CAB.x0, 10, 2); x.fill(); x.stroke();
    x.fillStyle = '#6a5a48'; rr(x, CAB.x0 + 6, CAB_TOP + 10, CAB.x1 - CAB.x0 - 12, GY - CAB_TOP - 12, 2); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(28,34,50,.55)'; x.lineWidth = 2; x.beginPath(); x.moveTo((CAB.x0 + CAB.x1) / 2, CAB_TOP + 16); x.lineTo((CAB.x0 + CAB.x1) / 2, GY - 8); x.stroke();
    x.fillStyle = '#c9bfae'; for (const kx of [-8, 8]) { x.beginPath(); x.arc((CAB.x0 + CAB.x1) / 2 + kx, CAB_TOP + 60, 3, 0, Math.PI * 2); x.fill(); }
    // single bed along the back wall (low frame, grey sheet, pillow at the left end, folded blanket at the foot)
    const BT = GY - 78; x.fillStyle = '#5e4d3d'; x.strokeStyle = OL; x.lineWidth = 2.6; rr(x, BED.x0 - 8, BT - 70, 16, GY - BT + 70, 3); x.fill(); x.stroke();   // headboard post
    rr(x, BED.x0, BT + 22, BED.x1 - BED.x0, GY - BT - 22, 3); x.fill(); x.stroke();   // frame
    x.fillStyle = warm ? '#c8c4bb' : '#a9a7a2'; rr(x, BED.x0 + 4, BT, BED.x1 - BED.x0 - 8, 26, 6); x.fill(); x.stroke();   // mattress + sheet
    x.fillStyle = warm ? '#e7e2d8' : '#c6c4bf'; rr(x, BED.x0 + 12, BT - 16, 62, 20, 9); x.fill(); x.stroke();   // pillow
    x.fillStyle = warm ? '#7f8ea0' : '#68717c'; rr(x, BED.x1 - 78, BT - 8, 70, 12, 4); x.fill(); x.stroke();   // folded blanket
    // window on the back wall (right): frame + sash bar; the view (rain / morning) is drawn here, rain streaks per frame
    g = x.createLinearGradient(0, WIN.y0, 0, WIN.y1);
    if (warm) { g.addColorStop(0, '#f3dcb6'); g.addColorStop(1, '#e7c9a0'); } else { if (pre) { g.addColorStop(0, '#5b6779'); g.addColorStop(1, '#49546a'); } else { g.addColorStop(0, '#6f7680'); g.addColorStop(1, '#5a616b'); } }
    x.fillStyle = g; x.fillRect(WIN.x0, WIN.y0, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0);
    x.fillStyle = warm ? 'rgba(170,140,112,.55)' : 'rgba(52,58,66,.7)';   // neighbouring buildings (plain blocks)
    for (const [bx, bw, bh] of [[WIN.x0 + 6, 60, 120], [WIN.x0 + 72, 48, 170], [WIN.x0 + 126, 52, 96], [WIN.x0 + 184, 34, 140]]) x.fillRect(bx, WIN.y1 - bh, bw, bh);
    x.strokeStyle = '#5e574d'; x.lineWidth = 12; x.strokeRect(WIN.x0, WIN.y0, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0);
    x.lineWidth = 7; x.beginPath(); x.moveTo((WIN.x0 + WIN.x1) / 2, WIN.y0); x.lineTo((WIN.x0 + WIN.x1) / 2, WIN.y1); x.stroke();
    x.fillStyle = '#6a6256'; x.fillRect(WIN.x0 - 14, WIN.y1 + 4, WIN.x1 - WIN.x0 + 28, 10);   // sill
    // floor shadows (bed, cabinet, desk)
    x.fillStyle = 'rgba(20,16,12,.28)'; for (const [cx, rx] of [[(BED.x0 + BED.x1) / 2, (BED.x1 - BED.x0) / 2 + 14], [(CAB.x0 + CAB.x1) / 2, 70], [SEAT_X + 125, 110]]) { x.beginPath(); x.ellipse(cx, GY + 5, rx, 9, 0, 0, Math.PI * 2); x.fill(); }
    RM.c = c; RM.rs = RS; RM.mode = mode;
  }
  function drawRoom(mode) { if (RM.rs !== RS || RM.mode !== mode || !RM.c) buildRoom(mode); ctx.drawImage(RM.c, RM.x0, RM.y0, RM.w, RM.h); }
  // check frame of the elevation room (not a shot of the card): proves the 'predawn' layer builds and draws; the full scene uses it from S01-2 on
  function drawRoomCheck(t) {
    const cx = 450, cy = 740, z = 1.0; camera.x = cx; camera.y = cy; camera.zoom = z; camera.rotation = 0; camera.sx = 0; camera.sy = 0;
    ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy); drawRoom('predawn'); ctx.restore();
  }

  /* ---------- Natee state (one character, front view dir 0; hair A as locked) ---------- */
  const stN = (t, extra) => Object.assign({ t, fw: 1, dir: 0, fN: [-8, -10], fF: [9, -10], lean: 0, hair: 'A', hNr: [-4, 98], hFr: [3, 98] }, extra || {});
  const nowE = N.EXPR;
  function natee1(t) {   // S01-1 (test): standing pose in place of the lying pose, eyes OPEN, looking at the camera (= the ceiling)
    const st = stN(.4); st.E = 'exhausted'; st.blink = 0; st.look = [0, 0];   // exhausted keeps bags 1 (not slept); blink 0 = eyes open (card S01-1)
    return st;
  }
  function natee3(t) {   // S01-3 (test): in the mirror, tiredPolite, inner voice => mouth closed ('mm' not drawn: no mouth key)
    const st = stN(.4); st.E = 'tiredPolite'; st.blink = blinkK(t, 3); return st;
  }

  /* ---------- S01-1 layer: the bed seen from the ceiling (world: x 0 = bed centre line, y 0 = head end of the mattress) ---------- */
  const R0 = N.rig(stN(.4)), HEADY = R0.head[1] * S, FOOTY = Math.max(R0.anN ? R0.anN[1] : 0, R0.anF ? R0.anF[1] : 0) * S;   // rig units * S, y up = negative
  const BODYLEN = FOOTY - HEADY;                                                                                                   // head centre -> ankle (world units)
  const BEDW = 270, BEDL = Math.round(BODYLEN * 1.32), PADT = 70;                                                                  // mattress length / head-end margin
  const TB = { w: 900, h: BEDL + 1000, x0: -450, y0: -PADT - 560, k: 2 };   // y0 high enough that the ceiling camera never sees black above the wall
  const clockY = 60, CLK = { x: 300, y: 40 };                                                                                       // bedside table (right of the pillow)
  let TOPBED = null;
  function buildTopBed() {
    TOPBED = layer(TB.w, TB.h, TB.k * RS, x => {
      x.translate(-TB.x0, -TB.y0);
      // floor: worn boards run along the bed; cold grey-brown
      let g = x.createLinearGradient(TB.x0, 0, TB.x0 + TB.w, 0); g.addColorStop(0, '#3d3731'); g.addColorStop(.5, '#4a433b'); g.addColorStop(1, '#443e37'); x.fillStyle = g; x.fillRect(TB.x0, TB.y0, TB.w, TB.h);
      x.strokeStyle = 'rgba(20,16,12,.38)'; x.lineWidth = 2; for (let bx = TB.x0 + 40; bx < TB.x0 + TB.w; bx += 44 + hash(bx) * 8) { x.beginPath(); x.moveTo(bx, TB.y0); x.lineTo(bx, TB.y0 + TB.h); x.stroke(); }
      x.strokeStyle = 'rgba(20,16,12,.25)'; x.lineWidth = 1.4; for (let i = 0; i < 26; i++) { const bx = TB.x0 + hash(i * 3.3) * TB.w, by = TB.y0 + hash(i * 5.1) * TB.h; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + 1.5, by + 28 + hash(i) * 40); x.stroke(); }
      // wall edge along the head end (top of the frame): skirting + wall base seen from above
      x.fillStyle = '#5f5d58'; x.fillRect(TB.x0, TB.y0, TB.w, -PADT - 28 - TB.y0); x.fillStyle = '#4c4a45'; x.fillRect(TB.x0, -PADT - 28, TB.w, 28);   // wall seen from above + skirting
      // bed frame
      x.fillStyle = '#4f4234'; x.strokeStyle = OL; x.lineWidth = 3; rr(x, -BEDW / 2 - 16, -PADT * .5 - 8, BEDW + 32, BEDL + PADT * .5 + 30, 6); x.fill(); x.stroke();
      // mattress + rumpled sheet (grey), crease lines = a night of not really sleeping
      x.fillStyle = '#a2a19d'; rr(x, -BEDW / 2, -PADT * .5 + 4, BEDW, BEDL + PADT * .5 - 8, 10); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(40,42,48,.30)'; x.lineWidth = 1.8; for (let i = 0; i < 9; i++) { const sy = 120 + hash(i * 2.2) * (BEDL - 160), sx = -BEDW / 2 + 18 + hash(i * 9.1) * (BEDW - 36), l = 40 + hash(i * 4.7) * 70; x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo(sx + l * .5, sy + (hash(i * 3) - .5) * 18, sx + l, sy + (hash(i * 6) - .5) * 10); x.stroke(); }
      x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = 1.4; for (let i = 0; i < 6; i++) { const sy = 140 + hash(i * 8.2) * (BEDL - 200), sx = -BEDW / 2 + 24 + hash(i * 2.9) * (BEDW - 60); x.beginPath(); x.moveTo(sx, sy + 3); x.quadraticCurveTo(sx + 36, sy - 4, sx + 70, sy + 2); x.stroke(); }
      // the side he did not use stays flat: left half smooth already (no creases drawn on x < -BEDW/2 + 20 ... kept light by omission)
      // pillow (one head dent), centred on the head
      x.fillStyle = '#c3c1bb'; x.strokeStyle = OL; x.lineWidth = 3; rr(x, -95, -PADT * .5 + 14, 190, 140, 22); x.fill(); x.stroke();
      x.fillStyle = 'rgba(70,70,76,.22)'; x.beginPath(); x.ellipse(0, -PADT * .5 + 14 + 72, 60, 54, 0, 0, 6.3); x.fill();
      x.strokeStyle = 'rgba(40,42,48,.28)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-76, -PADT * .5 + 40); x.quadraticCurveTo(-34, -PADT * .5 + 62, -80, -PADT * .5 + 100); x.stroke();
      // bedside table (right of the pillow) + twin-bell analogue alarm clock STANDING ON the table (not on the wall): two bells + striker + top button, two legs, no numerals.
      // The face is drawn square to the camera (readable) while the base sits on the table. Time (user rule: no time in the storyboard -> 7:00): alarm pointer at 7, real time 6:50, hour hand near 7.
      const TBL = { x: BEDW / 2 + 14, y: -PADT * .5 + 6, w: 118, h: 190 };
      x.fillStyle = '#5a4a3a'; x.strokeStyle = OL; x.lineWidth = 3; rr(x, TBL.x, TBL.y, TBL.w, TBL.h, 8); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(20,14,10,.35)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(TBL.x + 10, TBL.y + TBL.h - 12); x.lineTo(TBL.x + TBL.w - 10, TBL.y + TBL.h - 12); x.stroke();   // table edge line
      const cx = TBL.x + TBL.w / 2, cy = TBL.y + 104, R = 40;
      x.fillStyle = 'rgba(15,12,10,.35)'; x.beginPath(); x.ellipse(cx + 4, cy + R + 14, R * .9, 8, 0, 0, 6.3); x.fill();            // contact shadow on the table
      x.fillStyle = '#7d8189'; x.strokeStyle = OL; x.lineWidth = 3;
      for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(cx + sx * 20, cy + R - 4); x.lineTo(cx + sx * 34, cy + R + 14); x.lineTo(cx + sx * 24, cy + R + 14); x.lineTo(cx + sx * 12, cy + R - 4); x.closePath(); x.fill(); x.stroke(); }   // legs
      for (const sx of [-1, 1]) { x.beginPath(); x.arc(cx + sx * 31, cy - R + 2, 19, Math.PI, 0); x.closePath(); x.fillStyle = '#9ea3ab'; x.fill(); x.stroke(); }   // two bells
      x.beginPath(); x.moveTo(cx - 6, cy - R - 20); x.lineTo(cx - 3, cy - R - 3); x.moveTo(cx + 6, cy - R - 20); x.lineTo(cx + 3, cy - R - 3); x.stroke();                // bell stands
      x.fillStyle = '#d9dbd8'; x.fillRect(cx - 3, cy - R - 34, 6, 14); x.strokeRect(cx - 3, cy - R - 34, 6, 14); x.beginPath(); x.moveTo(cx - 9, cy - R - 34); x.lineTo(cx + 9, cy - R - 34); x.stroke();   // top button + striker bar
      x.fillStyle = '#8f949c'; x.beginPath(); x.arc(cx, cy, R, 0, 6.3); x.fill(); x.stroke(); x.fillStyle = '#e3e4e0'; x.beginPath(); x.arc(cx, cy, R - 7, 0, 6.3); x.fill(); x.lineWidth = 1.8; x.stroke();
      x.strokeStyle = '#2b3040'; x.lineWidth = 2.2; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, r0 = i % 3 ? R - 15 : R - 19; x.beginPath(); x.moveTo(cx + Math.sin(a) * r0, cy - Math.cos(a) * r0); x.lineTo(cx + Math.sin(a) * (R - 11), cy - Math.cos(a) * (R - 11)); x.stroke(); }
      const hand = (a, l, w, col, tail) => { x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - Math.sin(a) * (tail || 0), cy + Math.cos(a) * (tail || 0)); x.lineTo(cx + Math.sin(a) * l, cy - Math.cos(a) * l); x.stroke(); x.lineCap = 'round'; };
      const A = h => h / 12 * 6.2832;
      hand(A(7.0), 15, 2, '#c9a227', 0);                                  // alarm pointer: set to 7 (thin, short, gold)
      hand(A(6 + 50 / 60), 20, 5.6, '#1d2233', 4);                        // hour hand: 6:50 -> just short of 7 (thick, short, dark navy)
      hand(50 / 60 * 6.2832, 31, 2.6, '#d4552e', 6);                      // minute hand: 50 min (thin, long, orange-red)
      x.fillStyle = '#1d2233'; x.beginPath(); x.arc(cx, cy, 3.6, 0, 6.3); x.fill();
      // window light on the floor, from the right (cool, pale): a slanted patch crossing the foot of the bed
      g = x.createLinearGradient(TB.x0 + TB.w, 240, TB.x0 + TB.w - 380, 360); g.addColorStop(0, 'rgba(176,192,214,.20)'); g.addColorStop(1, 'rgba(176,192,214,0)'); x.fillStyle = g;
      x.beginPath(); x.moveTo(TB.x0 + TB.w, 160); x.lineTo(TB.x0 + TB.w - 420, 330); x.lineTo(TB.x0 + TB.w - 380, 520); x.lineTo(TB.x0 + TB.w, 470); x.closePath(); x.fill();
      speckle(x, TB.x0, TB.y0, TB.w, TB.h, 380, .035);
    });
  }
  // blanket over the lower body: drawn AFTER Natee, from the chest line down (so the face and shoulders stay visible)
  function blanket(x0, y0, w, h) {
    ctx.save(); ctx.fillStyle = '#6d7480'; ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + 6, y0 + 10); ctx.quadraticCurveTo(x0 + w * .3, y0 - 10, x0 + w * .55, y0 + 6); ctx.quadraticCurveTo(x0 + w * .8, y0 + 18, x0 + w - 6, y0 + 4); ctx.lineTo(x0 + w - 2, y0 + h); ctx.lineTo(x0 + 2, y0 + h); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(20,24,34,.30)'; ctx.lineWidth = 2; for (let i = 0; i < 7; i++) { const sy = y0 + 50 + i * ((h - 70) / 7) + hash(i * 3.3) * 14, sx = x0 + 20 + hash(i * 5.1) * 40; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + w * .35, sy + (hash(i) - .5) * 24, sx + w - 40 - hash(i * 2) * 40, sy + (hash(i * 4) - .5) * 14); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x0 + 14, y0 + 16); ctx.quadraticCurveTo(x0 + w * .3, y0 + 4, x0 + w * .55, y0 + 14); ctx.quadraticCurveTo(x0 + w * .8, y0 + 24, x0 + w - 14, y0 + 12); ctx.stroke();
    ctx.restore();
  }
  // ceiling camera: nothing rotates, the camera looks straight down; Natee front view = lying on his back with the head toward the top of the frame
  const T1 = { z: 1.5, push: .065, cx: 45, headY: .20 };   // zoom 1.5 -> 1.6 (push-in 6.5 %), head at y .20 of the frame, camera x shifted so the bed and the bedside table both fit
  function drawShot1(t, t0, t1) {
    if (!TOPBED || TOPBED.rs !== RS) { buildTopBed(); TOPBED.rs = RS; }
    const u = clamp((t - t0) / (t1 - t0)), k = u * u * (3 - 2 * u), z = T1.z * (1 + T1.push * k);
    const headWY = 0, drawGY = headWY - HEADY;                                  // world y of the head centre = 0 (on the pillow)
    const cx = T1.cx, cy = (.5 - T1.headY) * H / T1.z;                         // head (world y 0) sits at T1.headY of the frame at the start of the shot
    camera.x = cx; camera.y = cy; camera.zoom = z; camera.rotation = 0; camera.sx = 0; camera.sy = 0;
    ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(TOPBED, TB.x0, TB.y0, TB.w, TB.h);
    const st = natee1(t); const rig = N.draw(ctx, 0, drawGY, S, st);
    const bY = headWY + (R0.shN ? (R0.shN[1] - R0.head[1]) * S : 150) + 120; blanket(-BEDW / 2 + 8, bY, BEDW - 16, (BEDL - 12) - bY);   // ends inside the mattress (mattress end = BEDL - 4)
    ctx.restore();
    ST.t = t; ST.shot = 1; ST.rig = rig; ST.cam = { cx, cy, z };
  }

  /* ---------- S01-3 layer: the mirror (frame + the opposite wall + sheen), drawn once per RS and cached ---------- */
  const R3 = N.rig(stN(.4)), HEAD3 = GY + R3.head[1] * S;
  const MR = { x0: -128, x1: 128, y0: HEAD3 - 196, y1: HEAD3 + 262, f: 16 };      // mirror glass rect (world), wooden frame f wide outside it
  const MB = { x0: -330, x1: 330, y0: HEAD3 - 420, y1: HEAD3 + 520, k: 2 };
  let MIRRORL = null;
  function buildMirror() {
    const w = MB.x1 - MB.x0, h = MB.y1 - MB.y0;
    MIRRORL = layer(w, h, MB.k * RS, x => {
      x.translate(-MB.x0, -MB.y0);
      // the wall the mirror hangs on (back wall of the room, cold grey, same family as EP.01 'rain' plaster) around the frame
      let g = x.createLinearGradient(0, MB.y0, 0, MB.y1); g.addColorStop(0, '#7a7d82'); g.addColorStop(1, '#6b6e73'); x.fillStyle = g; x.fillRect(MB.x0, MB.y0, w, h);
      speckle(x, MB.x0, MB.y0, w, h, 300, .03);
      // frame
      x.fillStyle = '#5a4a3a'; x.strokeStyle = OL; x.lineWidth = 3; rr(x, MR.x0 - MR.f, MR.y0 - MR.f, MR.x1 - MR.x0 + 2 * MR.f, MR.y1 - MR.y0 + 2 * MR.f, 8); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.10)'; x.lineWidth = 1.6; rr(x, MR.x0 - MR.f + 4, MR.y0 - MR.f + 4, MR.x1 - MR.x0 + 2 * MR.f - 8, MR.y1 - MR.y0 + 2 * MR.f - 8, 6); x.stroke();
      x.fillStyle = 'rgba(30,22,16,.30)'; for (let i = 0; i < 14; i++) { const side = i % 4, fx = side === 0 ? MR.x0 - MR.f + hash(i) * 8 : side === 1 ? MR.x1 + hash(i) * 8 : MR.x0 + hash(i * 2) * (MR.x1 - MR.x0), fy = side < 2 ? MR.y0 + hash(i * 3) * (MR.y1 - MR.y0) : (side === 2 ? MR.y0 - MR.f : MR.y1) + hash(i) * 8; x.fillRect(fx, fy, 3 + hash(i * 5) * 7, 2); }   // flaked paint
      // glass: the reflected room = the opposite wall: solid plaster, no door, no window (card item 7), cool, a little lighter than the wall he faces away from
      x.save(); x.beginPath(); x.rect(MR.x0, MR.y0, MR.x1 - MR.x0, MR.y1 - MR.y0); x.clip();
      g = x.createLinearGradient(MR.x0, 0, MR.x1, 0); g.addColorStop(0, '#74777c'); g.addColorStop(1, '#868a90'); x.fillStyle = g; x.fillRect(MR.x0, MR.y0, MR.x1 - MR.x0, MR.y1 - MR.y0);
      speckle(x, MR.x0, MR.y0, MR.x1 - MR.x0, MR.y1 - MR.y0, 260, .04);
      x.fillStyle = 'rgba(60,56,48,.09)'; x.beginPath(); x.ellipse(MR.x0 + 60, MR.y0 + 90, 54, 30, .2, 0, 6.3); x.fill();   // one water stain, no text
      x.restore();
    });
  }
  function mirrorSheen() {   // soft diagonal window-light sheen on top of the glass (per frame, 1 gradient fill)
    ctx.save(); ctx.beginPath(); ctx.rect(MR.x0, MR.y0, MR.x1 - MR.x0, MR.y1 - MR.y0); ctx.clip();
    const g = ctx.createLinearGradient(MR.x0, MR.y0, MR.x1, MR.y0 + 160); g.addColorStop(0, 'rgba(220,226,236,0)'); g.addColorStop(.42, 'rgba(220,226,236,.0)'); g.addColorStop(.52, 'rgba(220,226,236,.13)'); g.addColorStop(.60, 'rgba(220,226,236,0)'); g.addColorStop(1, 'rgba(220,226,236,0)');
    ctx.fillStyle = g; ctx.fillRect(MR.x0, MR.y0, MR.x1 - MR.x0, MR.y1 - MR.y0); ctx.restore();
  }
  const T3 = { z: 2.1, push: .065 };
  function drawShot3(t, t0, t1) {
    if (!MIRRORL || MIRRORL.rs !== RS) { buildMirror(); MIRRORL.rs = RS; }
    const u = clamp((t - t0) / (t1 - t0)), k = u * u * (3 - 2 * u), z = T3.z * (1 + T3.push * k);
    const cx = 0, cy = HEAD3 + (.5 - .43) * H / z;                          // head ~ y .43 of the frame (card: head on the upper third)
    camera.x = cx; camera.y = cy; camera.zoom = z; camera.rotation = 0; camera.sx = 0; camera.sy = 0;
    ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(MIRRORL, MB.x0, MB.y0, MB.x1 - MB.x0, MB.y1 - MB.y0);
    ctx.save(); ctx.beginPath(); ctx.rect(MR.x0, MR.y0, MR.x1 - MR.x0, MR.y1 - MR.y0); ctx.clip();   // the reflection = Natee drawn ONCE, clipped to the glass, NOT flipped
    const st = natee3(t); const rig = N.draw(ctx, 0, GY, S, st); ctx.restore();
    mirrorSheen();
    ctx.restore();
    ST.t = t; ST.shot = 3; ST.rig = rig; ST.cam = { cx, cy, z };
    ST.toScreen = (wx, wy) => [W / 2 + (wx - cx) * z, H / 2 + (wy - cy) * z];
  }
  const ST = (window.S01E2_STATE = {});
  ST.layout = { BODYLEN, BEDL, HEADY, FOOTY, HEAD3, GY, S, SEAT_X, NB_X, CAB_TOP, CAB, DOOR, WIN, BED };
  return { drawShot1, drawShot3, drawRoom, drawRoomCheck, ST };
})();
window.S01E2 = S01E2;
