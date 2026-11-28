/* =====================================================================
   NO WAY BUT UP EP.02 — S07 "ประชุมเช้า" (268.00–320.00) · TEST-FRAME STAGE (s07_test_1).
   Approved card: ep02/s07/S07_SCENE_PLAN_CARD.md (decisions 1-4 = option ก). Timing: S07_SHOT_TIMING_v1.md.
   Coded here (skeleton + the 5 test shots): the glass meeting room seen from INSIDE (cached), the room seen from OUTSIDE the glass (S07-7),
   the projector beam + slide (with the owner chip + struck-through ghost chip), silhouettes = real modules flattened to one colour (never hand-drawn),
   shots S07-2, S07-5, S07-6, S07-7, S07-9. Other shots are black in this stage. No SFX. Slide cover text = approved ('สรุปผลงานประจำไตรมาส', maker chip 'โอ๊ต' / 'ผู้จัดทำ'); the rest of the slide stays placeholder blocks. No clip on any live character.
   Projection: oblique "elevation". Depth axis (north) = (-0.80, -0.16) per world unit; the glass wall is the far (north) wall, the screen is on the EAST end wall (seen as a parallelogram on the right).
   Facing: everyone faces EAST (right) toward the screen; Natee sits apart at the WEST end facing right (fw 1). Ton turns LEFT (fw -1) to speak to him (S07-9).
   Reuses helpers of S02E2.H. Character modules are drawn as-is (NATEE6B, TON1, OAT1, FAH2, LEAD1); nothing edited.
   ===================================================================== */
const S07E2 = (() => {
  let VIEW = null; const begin = (cx, cy, z) => { VIEW = { cx, cy, z }; return S02E2.H.begin(cx, cy, z); };
  const HX = S02E2.H, { N, NP, T, OA, FH, O, pk, cl, lerpf, sst, hh, nBase, blinkK, mouthKey, dust } = HX, LD = window.LEAD1;
  const ST = (window.S07E2_STATE = {});
  ST.toScreen = (x, y) => [W / 2 + (x - ST.cam.cx) * ST.cam.z, H / 2 + (y - ST.cam.cy) * ST.cam.z];
  const OL = '#1c2232';
  const SHOTS_T = [[268.00, 273.06, 'walk'], [273.06, 278.80, 'slide'], [278.80, 281.62, 'shock'], [281.62, 285.55, 'present'], [285.55, 287.41, 'glance'], [287.41, 294.05, 'hand'], [294.05, 301.67, 'wide'], [301.67, 304.67, 'silence'], [304.67, 311.12, 'two'], [311.12, 320.00, 'glass']];
  const OPT = (window.S07E2_OPT = window.S07E2_OPT || {});
  try { const qs = new URLSearchParams(location.search); for (const k of ['ghost']) if (qs.get(k) != null) OPT[k] = +qs.get(k); } catch (e) {}

  /* ---------- room geometry (inside view; world units = module units, a seated head top is ~330 above the floor) ---------- */
  const RW = 2500, RH = 1450;
  const DX = -.80, DY = -.16;                       // depth axis per unit toward the NORTH (far)
  const GT = 190, BL = 860;                         // glass top / wall base (far wall)
  const XG = 1500, XE = 2300;                       // east wall: far edge x (north end) and near edge x (south end)
  const EH = BL - GT, EDY = (XE - XG) / -DX * -DY * -1; // east wall drop (near edge lower by 160)
  const FY = 915;                                   // floor line under the north-side attendees (their feet)
  const TB = { x0: 500, x1: 1400, yTop: FY + 5 - 148, depth: 130 };   // table far-edge y = 772
  TB.dx = -DX * TB.depth, TB.dy = -DY * TB.depth;   // near edge shifted right/down
  TB.yNear = TB.yTop + TB.dy;
  const SEAT = { natee: 330, staffA: 650, ton: 760, fah: 900, staffB: 1040, lead: 1180, oatSeat: 1320 };
  const NATEE_FY = 930;
  const wallPt = (u, v) => [XG + (XE - XG) * u, BL + (XE - XG) / (-DX) * (-DY) * u - v * EH];   // u 0 far..1 near, v 0 floor..1 ceiling line
  const wallDrop = () => wallPt(1, 0)[1] - BL;
  const SCR = { u0: .30, u1: .70, v0: .34, v1: .72 };
  const scrQuad = () => ({ tl: wallPt(SCR.u0, SCR.v1), tr: wallPt(SCR.u1, SCR.v1), bl: wallPt(SCR.u0, SCR.v0), br: wallPt(SCR.u1, SCR.v0) });
  const LENS = [820, 150];                          // projector lens (ceiling mount above the west third of the table)

  /* ---------- small drawing helpers ---------- */
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const poly = (c, pts) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); };
  const mk = (w, h, k) => { const cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k); const c = cv.getContext('2d'); c.scale(k, k); c.lineJoin = 'round'; c.lineCap = 'round'; return [cv, c]; };

  /* ---------- the slide (cached, placeholder blocks only; owner chip = Oat green, struck-through ghost chip = Natee blue) ---------- */
  function buildSlide(k, ghost) {
    const SWd = 1280, SHt = 800, [cv, c] = mk(SWd, SHt, k);
    let g = c.createLinearGradient(0, 0, 0, SHt); g.addColorStop(0, '#f7fafe'); g.addColorStop(1, '#e6eef9'); c.fillStyle = g; c.fillRect(0, 0, SWd, SHt);
    c.fillStyle = '#1f3b66'; c.fillRect(0, 0, 46, SHt); c.fillStyle = '#3f6ab0'; c.fillRect(46, 0, 8, SHt);
    // geometric logo block (not a real brand): circle + triangle
    c.fillStyle = '#3f6ab0'; c.beginPath(); c.arc(1170, 100, 34, 0, 6.3); c.fill(); c.fillStyle = '#e8eef8'; c.beginPath(); c.moveTo(1170, 78); c.lineTo(1192, 118); c.lineTo(1148, 118); c.closePath(); c.fill();
    // title block: approved title text (cover slide); the lines under it stay placeholder bars
    c.fillStyle = '#1f3b66'; rr(c, 110, 96, 760, 70, 12); c.fill(); c.fillStyle = '#fff'; c.font = `700 44px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('สรุปผลงานประจำไตรมาส', 134, 134);
    c.fillStyle = '#7d93b8'; rr(c, 110, 188, 520, 24, 6); c.fill(); c.fillStyle = '#aebcd6'; rr(c, 110, 226, 360, 18, 6); c.fill();
    // bullets
    for (let i = 0; i < 3; i++) { const y = 322 + i * 74; c.fillStyle = '#3f6ab0'; c.beginPath(); c.arc(128, y, 11, 0, 6.3); c.fill(); c.fillStyle = '#51668c'; rr(c, 160, y - 12, [430, 360, 300][i], 24, 6); c.fill(); c.fillStyle = '#9db0cf'; rr(c, 160, y + 20, [330, 260, 220][i], 14, 5); c.fill(); }
    // bar chart + trend line
    c.strokeStyle = '#8fa3c4'; c.lineWidth = 3; c.beginPath(); c.moveTo(720, 300); c.lineTo(720, 600); c.lineTo(1190, 600); c.stroke();
    c.strokeStyle = 'rgba(143,163,196,.45)'; c.lineWidth = 1.6; for (const y of [380, 460, 540]) { c.beginPath(); c.moveTo(722, y); c.lineTo(1190, y); c.stroke(); }
    const hs = [90, 150, 130, 215, 260]; hs.forEach((h, i) => { c.fillStyle = i === 4 ? '#e0a23a' : '#3f6ab0'; c.fillRect(750 + i * 90, 598 - h, 56, h); });
    c.strokeStyle = '#1f3b66'; c.lineWidth = 5; c.beginPath(); hs.forEach((h, i) => { const x = 778 + i * 90, y = 560 - h * .95; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); c.fillStyle = '#1f3b66'; hs.forEach((h, i) => { c.beginPath(); c.arc(778 + i * 90, 560 - h * .95, 8, 0, 6.3); c.fill(); });
    // footer: the owner chip. GHOST (Natee blue, offset, struck through) under the new Oat-green chip = "the name was replaced", readable without reading letters
    const chip = (x, y, col, ink, al, lab) => { c.save(); c.globalAlpha = al; c.fillStyle = col; c.beginPath(); c.arc(x + 34, y + 34, 34, 0, 6.3); c.fill(); c.fillStyle = ink; c.beginPath(); c.arc(x + 34, y + 25, 11, 0, 6.3); c.fill(); c.beginPath(); c.ellipse(x + 34, y + 58, 20, 13, 0, Math.PI, 0); c.fill();
      c.fillStyle = ink; if (lab) { c.font = `700 34px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(lab[0], x + 86, y + 20); c.font = `700 20px ${FONT}`; c.globalAlpha = al * .75; c.fillText(lab[1], x + 88, y + 52); } else { rr(c, x + 86, y + 12, 230, 24, 7); c.fill(); c.globalAlpha = al * .55; rr(c, x + 86, y + 44, 150, 14, 5); c.fill(); } c.restore(); };
    const gx = 110, gy = 640;
    if (ghost) { chip(gx + 30, gy + 26, '#8fc9f2', '#4f7fae', .7); c.save(); c.strokeStyle = 'rgba(205,50,50,.92)'; c.lineWidth = 8; c.beginPath(); c.moveTo(gx + 30 + 70, gy + 26 + 46); c.lineTo(gx + 30 + 350, gy + 26 + 24); c.stroke(); c.restore(); }
    chip(gx, gy, '#7bd08a', '#24553a', 1, ['โอ๊ต', 'ผู้จัดทำ']);
    c.fillStyle = '#9db0cf'; c.beginPath(); c.arc(1170, 730, 7, 0, 6.3); c.fill();
    return cv;
  }

  /* ---------- cached background: the room from INSIDE ---------- */
  const CA = { rs: 0 };
  function buildInside(k) {
    const [cvA, cA] = mk(RW, RH, k), [cvB, cB] = mk(RW, RH, k); let c = cA;
    // ceiling (above the far wall) + panels
    let g = c.createLinearGradient(0, 0, 0, GT); g.addColorStop(0, '#dfe8f2'); g.addColorStop(1, '#c9d6e4'); c.fillStyle = g; c.fillRect(-200, 0, RW + 200, GT);
    // far wall: glass. frame + corridor behind + frosted band + stickers + prints (drawn below)
    // corridor behind the glass (dimmer, cooler than the room)
    g = c.createLinearGradient(0, GT, 0, BL); g.addColorStop(0, '#a9b9cc'); g.addColorStop(1, '#8c9db2'); c.fillStyle = g; c.fillRect(-200, GT, XG + 200, BL - GT);
    c.fillStyle = 'rgba(70,86,108,.35)'; c.fillRect(-200, GT + 70, XG + 200, 6);                         // far-corridor ceiling line
    for (const x of [60, 560, 1060]) { c.fillStyle = '#b7c6d8'; c.fillRect(x, GT + 76, 300, BL - GT - 76); c.fillStyle = 'rgba(40,56,80,.25)'; c.fillRect(x + 296, GT + 76, 6, BL - GT - 76); }   // office partitions far side
    for (const x of [180, 700, 1180]) { c.fillStyle = 'rgba(214,230,246,.55)'; c.fillRect(x, GT + 10, 150, 14); }                                   // ceiling strip highlights
    O.plant(c, 1040, BL - 4, 1.35, 7); O.exitSign(c, 460, GT + 70, 1.15);
    c = cB;   // ---- everything from here on is in FRONT of the corridor passers ----
    // frosted film band (hides legs of corridor passers; heads above)
    const FB0 = 600; g = c.createLinearGradient(0, FB0, 0, BL); g.addColorStop(0, 'rgba(236,244,252,.80)'); g.addColorStop(1, 'rgba(214,226,240,.88)'); c.fillStyle = g; c.fillRect(-200, FB0, XG + 200, BL - FB0);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-200, FB0, XG + 200, 4);
    // anti-collision stickers: dots/squares at eye line on the clear part, never a row of white slots at mouth height
    for (const x of [140, 600, 1060, 1320]) { for (let j = 0; j < 4; j++) { c.fillStyle = 'rgba(244,248,252,.78)'; c.beginPath(); c.arc(x + j * 22 + (j % 2) * 4, 520 + (j % 3) * 10, 6, 0, 6.3); c.fill(); } }
    // fingerprints + wipe streaks
    c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 3; for (let i = 0; i < 16; i++) { const x = hh(i * 3.3) * XG, y = 330 + hh(i * 5.1) * 200; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40 + hh(i) * 50, y - 22); c.stroke(); }
    for (let i = 0; i < 22; i++) { const x = hh(i * 7.7 + 2) * XG, y = 380 + hh(i * 2.9) * 160; c.fillStyle = 'rgba(255,255,255,.10)'; c.beginPath(); c.ellipse(x, y, 7, 9, 0, 0, 6.3); c.fill(); }
    // metal frame: top rail, mullions, bottom rail, a thicker centre post, glass door at the west end
    c.fillStyle = '#6f7d90'; c.strokeStyle = OL; c.lineWidth = 3; c.fillRect(-200, GT - 4, XG + 204, 16); for (const x of [40, 520, 1000, 1480]) { c.fillStyle = '#7a889b'; c.fillRect(x - 7, GT, 14, BL - GT); c.strokeRect(x - 7, GT, 14, BL - GT); }
    c.fillStyle = '#6f7d90'; c.fillRect(-200, BL - 24, XG + 204, 24); c.fillStyle = 'rgba(214,226,240,.5)'; c.fillRect(-200, BL - 24, XG + 204, 3);
    c.fillStyle = '#8c9aad'; c.fillRect(1000 - 12, GT, 24, BL - GT);
    // door (west end): handle bar + card reader + room sign (placeholder block)
    c.fillStyle = '#2f3b4c'; c.fillRect(150, 420, 8, 180); c.fillStyle = '#c4d0de'; c.fillRect(152, 424, 3, 172);
    c.fillStyle = '#e8eef6'; rr(c, 232, 470, 26, 56, 4); c.fill(); c.strokeStyle = OL; c.lineWidth = 2; c.stroke(); c.fillStyle = '#52c97e'; c.beginPath(); c.arc(245, 484, 4, 0, 6.3); c.fill();
    c.fillStyle = '#d6dee8'; rr(c, 300, 300, 96, 50, 4); c.fill(); c.stroke(); c.fillStyle = '#7a8ca8'; rr(c, 312, 312, 60, 10, 3); c.fill(); rr(c, 312, 330, 40, 8, 3); c.fill();   // [ป้ายห้อง] placeholder
    // glass reflections (light only, no figures): diagonal gloss bands + frame glint
    c.save(); c.globalCompositeOperation = 'screen'; for (const [x, w, a] of [[360, 70, .12], [470, 22, .09], [1130, 90, .10]]) { c.fillStyle = `rgba(230,242,255,${a})`; c.beginPath(); c.moveTo(x, GT); c.lineTo(x + w, GT); c.lineTo(x + w - 150, BL - 24); c.lineTo(x - 150, BL - 24); c.closePath(); c.fill(); } c.restore();
    // ---- east wall (parallelogram) ----
    const ew = [wallPt(0, 1), wallPt(1, 1), wallPt(1, 0), wallPt(0, 0)]; g = c.createLinearGradient(XG, 0, XE, 0); g.addColorStop(0, '#d4dde9'); g.addColorStop(1, '#c2cddc'); c.fillStyle = g; poly(c, ew); c.fill(); c.strokeStyle = OL; c.lineWidth = 3; c.stroke();
    const onWall = (u0, u1, v0, v1) => [wallPt(u0, v1), wallPt(u1, v1), wallPt(u1, v0), wallPt(u0, v0)];
    // whiteboard with erase marks
    poly(c, onWall(.06, .24, .32, .66)); c.fillStyle = '#f2f6fa'; c.fill(); c.strokeStyle = '#5a6a80'; c.lineWidth = 4; c.stroke();
    c.save(); poly(c, onWall(.06, .24, .32, .66)); c.clip(); c.strokeStyle = 'rgba(120,140,170,.22)'; c.lineWidth = 9; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = wallPt(.07 + hh(i) * .06, .36 + i * .05), b = wallPt(.17 + hh(i + 5) * .05, .38 + i * .05 + .02); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    c.strokeStyle = 'rgba(70,110,190,.35)'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { const a = wallPt(.09, .5 + i * .035), b = wallPt(.14 + i * .02, .5 + i * .035); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } c.restore();
    // clock (no numerals) above the screen
    { const p = wallPt(.5, .86); c.fillStyle = '#eef3f8'; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.ellipse(p[0], p[1], 20, 28, 0, 0, 6.3); c.fill(); c.stroke(); c.lineWidth = 2.4; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 2, p[1] - 17); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 8, p[1] + 6); c.stroke(); }
    // A/C cassette + vent grill on the ceiling edge of the east wall
    { const a = wallPt(.12, 1), b = wallPt(.36, 1); c.fillStyle = '#e8eef5'; c.strokeStyle = OL; c.lineWidth = 2.4; c.fillRect(a[0], a[1] - 40, b[0] - a[0], 40); c.strokeRect(a[0], a[1] - 40, b[0] - a[0], 40); c.strokeStyle = 'rgba(70,86,108,.5)'; c.lineWidth = 2; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(a[0] + i * (b[0] - a[0]) / 6, a[1] - 36); c.lineTo(a[0] + i * (b[0] - a[0]) / 6, a[1] - 4); c.stroke(); } }
    // screen: case at the top + black frame + matte-white fabric (the slide is drawn per frame over this)
    const q = scrQuad(); poly(c, [[q.tl[0] - 10, q.tl[1] - 22], [q.tr[0] + 10, q.tr[1] - 22], [q.tr[0] + 10, q.tr[1]], [q.tl[0] - 10, q.tl[1]]]); c.fillStyle = '#d8dee6'; c.fill(); c.strokeStyle = OL; c.lineWidth = 2.6; c.stroke();
    poly(c, [[q.tl[0] - 8, q.tl[1] - 8], [q.tr[0] + 8, q.tr[1] - 8], [q.br[0] + 8, q.br[1] + 8], [q.bl[0] - 8, q.bl[1] + 8]]); c.fillStyle = '#1b2230'; c.fill();
    poly(c, [q.tl, q.tr, q.br, q.bl]); c.fillStyle = '#f2f6fb'; c.fill();
    // ceiling (above) light panels as parallelograms along the depth axis, the row over the screen switched off
    for (let i = 0; i < 6; i++) { const x = 100 + i * 260, off = i === 4 || i === 5; c.fillStyle = off ? 'rgba(150,164,184,.7)' : 'rgba(246,250,255,.9)'; poly(c, [[x, 36], [x + 150, 36], [x + 150 + 40, 98], [x + 40, 98]]); c.fill(); c.strokeStyle = 'rgba(70,86,108,.6)'; c.lineWidth = 2; c.stroke(); }
    // floor: carpet tiles with lines along the depth axis
    g = c.createLinearGradient(0, BL, 0, RH); g.addColorStop(0, '#6d7e96'); g.addColorStop(1, '#46566e'); c.fillStyle = g; poly(c, [[-200, BL], [XG, BL], [XE, BL + wallDrop()], [RW, BL + wallDrop() + 80], [RW, RH], [-200, RH]]); c.fill();
    c.strokeStyle = 'rgba(20,30,48,.26)'; c.lineWidth = 2; for (let x = -400; x < RW + 400; x += 150) { c.beginPath(); c.moveTo(x, BL); c.lineTo(x + (RH - BL) * (DX / DY), RH); c.stroke(); }   // tile lines along the depth axis
    for (let i = 0; i < 9; i++) { const y = BL + 36 + i * 52 + i * i * 6; if (y > RH) break; c.beginPath(); c.moveTo(-200, y); c.lineTo(RW, y); c.stroke(); }
    c.fillStyle = 'rgba(214,226,244,.22)'; c.fillRect(-200, BL, XG + 200, 3);
    // baseboard shadow where the glass meets the floor
    g = c.createLinearGradient(0, BL, 0, BL + 60); g.addColorStop(0, 'rgba(14,22,38,.38)'); g.addColorStop(1, 'rgba(14,22,38,0)'); c.fillStyle = g; c.fillRect(-200, BL, XG + 200, 60);
    // plant (fake) in the far-east corner, bin by Natee's chair
    // solid pillar in the glass wall (west third): wall clock (no numerals), air vent, a notice plate; plant in the west corner
    { const px0 = 596, px1 = 716; let g2 = c.createLinearGradient(px0, 0, px1, 0); g2.addColorStop(0, '#d2dae6'); g2.addColorStop(1, '#bcc7d6'); c.fillStyle = g2; c.fillRect(px0, GT, px1 - px0, BL - GT - 24); c.strokeStyle = OL; c.lineWidth = 3; c.strokeRect(px0, GT, px1 - px0, BL - GT - 24);
      c.fillStyle = '#eef3f8'; c.beginPath(); c.arc(656, 330, 30, 0, 6.3); c.fill(); c.stroke(); c.lineWidth = 2.6; c.beginPath(); c.moveTo(656, 330); c.lineTo(659, 308); c.moveTo(656, 330); c.lineTo(670, 338); c.stroke();
      c.fillStyle = '#e4eaf1'; c.fillRect(614, 232, 84, 22); c.strokeRect(614, 232, 84, 22); c.strokeStyle = 'rgba(70,86,108,.5)'; c.lineWidth = 2; for (let i = 1; i < 7; i++) { c.beginPath(); c.moveTo(614 + i * 12, 236); c.lineTo(614 + i * 12, 250); c.stroke(); }
      c.fillStyle = '#f4f1e4'; c.strokeStyle = OL; c.lineWidth = 2; c.fillRect(630, 420, 52, 64); c.strokeRect(630, 420, 52, 64); c.fillStyle = '#9aa7bb'; for (let i = 0; i < 4; i++) c.fillRect(638, 430 + i * 12, 34 - (i % 2) * 8, 4); }
    O.plant(c, 1456, BL + 20, 1.5, 11); O.plant(c, 52, BL + 22, 1.4, 4); O.bin(c, 150, BL + 82, 1.3);
    return [cvA, cvB];
  }

  /* ---------- table: back part (surface, before the people) and front part (apron + items, after the people) ---------- */
  function buildTableBack(k) {
    const [cv, c] = mk(RW, RH, k);
    const q = [[TB.x0, TB.yTop], [TB.x1, TB.yTop], [TB.x1 + TB.dx, TB.yNear], [TB.x0 + TB.dx, TB.yNear]];
    let g = c.createLinearGradient(0, TB.yTop, 0, TB.yNear); g.addColorStop(0, '#c9ccd2'); g.addColorStop(1, '#aab0ba'); c.fillStyle = g; poly(c, q); c.fill(); c.strokeStyle = OL; c.lineWidth = 3; c.stroke();
    c.save(); c.globalCompositeOperation = 'screen'; g = c.createLinearGradient(TB.x1, 0, TB.x0, 0); g.addColorStop(0, 'rgba(236,246,255,.55)'); g.addColorStop(.6, 'rgba(236,246,255,.08)'); g.addColorStop(1, 'rgba(236,246,255,0)'); c.fillStyle = g; poly(c, q); c.fill(); c.restore();   // screen light on the surface
    return cv;
  }
  function buildTableFront(k) {
    const [cv, c] = mk(RW, RH, k);
    const fy = FY + 5 + TB.depth * (-DY);                           // floor y at the near edge
    // apron / modesty panel (hides laps and feet: no leg issues)
    let g = c.createLinearGradient(0, TB.yNear, 0, fy); g.addColorStop(0, '#8e95a2'); g.addColorStop(1, '#6d7686'); c.fillStyle = g; c.beginPath(); c.rect(TB.x0 + TB.dx, TB.yNear, TB.x1 - TB.x0, fy - TB.yNear - 14); c.fill(); c.strokeStyle = OL; c.lineWidth = 3; c.stroke();
    c.fillStyle = 'rgba(14,22,38,.18)'; c.fillRect(TB.x0 + TB.dx, TB.yNear + 8, TB.x1 - TB.x0, 8);
    c.fillStyle = '#e3e8ef'; c.fillRect(TB.x0 + TB.dx, TB.yNear, TB.x1 - TB.x0, 6);   // lit table edge
    // cable grommet + cable, scuffs, a small label plate (no letters)
    c.fillStyle = '#2a3140'; c.beginPath(); c.ellipse(TB.x0 + TB.dx + 330, TB.yNear + 40, 16, 7, 0, 0, 6.3); c.fill(); c.strokeStyle = '#1d2433'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(TB.x0 + TB.dx + 330, TB.yNear + 44); c.bezierCurveTo(TB.x0 + TB.dx + 330, TB.yNear + 110, TB.x0 + TB.dx + 380, TB.yNear + 120, TB.x0 + TB.dx + 400, fy - 20); c.stroke();
    c.strokeStyle = 'rgba(214,226,240,.16)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = TB.x0 + TB.dx + 40 + hh(i * 3.7) * (TB.x1 - TB.x0 - 80), y = TB.yNear + 30 + hh(i * 5.3) * 70; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30 + hh(i) * 40, y - 6); c.stroke(); }
    // table leg + shadow on the floor
    c.fillStyle = 'rgba(14,22,38,.30)'; c.beginPath(); c.ellipse((TB.x0 + TB.x1) / 2 + TB.dx, fy - 6, (TB.x1 - TB.x0) / 2 + 30, 14, 0, 0, 6.3); c.fill();
    return cv;
  }
  // things lying on the table (static, drawn over the surface band before the people): laptops, cups, bottles, papers, pens
  function tableItems(c) {
    const y0 = TB.yTop + 10, base = (x, d) => [x + TB.dx * d, y0 + TB.dy * d];
    const laptop = (x, d, s, col) => { const [px, py] = base(x, d); c.save(); c.translate(px, py); c.scale(s, s); c.lineWidth = 2; c.strokeStyle = OL; c.fillStyle = '#b9c2cf'; c.beginPath(); c.moveTo(0, 0); c.lineTo(62, 0); c.lineTo(72, 8); c.lineTo(10, 8); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#d3dae4'; c.beginPath(); c.moveTo(6, -2); c.lineTo(56, -2); c.lineTo(64, -42); c.lineTo(14, -42); c.closePath(); c.fill(); c.stroke(); c.fillStyle = col; c.beginPath(); c.moveTo(10, -6); c.lineTo(53, -6); c.lineTo(60, -38); c.lineTo(18, -38); c.closePath(); c.fill(); c.restore(); };
    const cup = (x, d, s) => { const [px, py] = base(x, d); c.save(); c.translate(px, py); c.scale(s, s); c.lineWidth = 2; c.strokeStyle = OL; c.fillStyle = '#f6f1e6'; rr(c, -9, -24, 18, 24, 3); c.fill(); c.stroke(); c.fillStyle = '#7a4a2a'; rr(c, -7.5, -22, 15, 4, 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(-9, -26, 18, 3); c.restore(); };
    const bottle = (x, d, s, lie) => { const [px, py] = base(x, d); c.save(); c.translate(px, py); c.scale(s, s); if (lie) c.rotate(1.45); c.lineWidth = 1.8; c.strokeStyle = 'rgba(28,34,50,.85)'; c.fillStyle = 'rgba(190,220,240,.62)'; rr(c, -7, -34, 14, 34, 4); c.fill(); c.stroke(); c.fillStyle = 'rgba(120,180,225,.7)'; c.fillRect(-6, -18, 12, 17); c.fillStyle = '#eef3f8'; rr(c, -3.5, -40, 7, 7, 2); c.fill(); c.stroke(); c.restore(); };
    const paper = (x, d, rot) => { const [px, py] = base(x, d); c.save(); c.translate(px, py); c.transform(1, 0, -DX * .0, 1, 0, 0); c.rotate(rot); c.fillStyle = '#f7f6f0'; c.strokeStyle = 'rgba(28,34,50,.7)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(46, -3); c.lineTo(52, 12); c.lineTo(6, 15); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = 'rgba(120,130,150,.6)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(8, 3 + i * 3.4); c.lineTo(38, 1 + i * 3.4); c.stroke(); } c.restore(); };
    const pen = (x, d, rot) => { const [px, py] = base(x, d); c.save(); c.translate(px, py); c.rotate(rot); c.lineWidth = 3; c.strokeStyle = '#2d3b57'; c.beginPath(); c.moveTo(0, 0); c.lineTo(26, 0); c.stroke(); c.strokeStyle = '#d0d6e0'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(2, -1); c.lineTo(24, -1); c.stroke(); c.restore(); };
    laptop(660, .55, 1.0, '#7fa6d6'); laptop(1010, .5, .95, '#5f86bb'); laptop(1250, .55, 1.0, '#8cb2de');
    cup(760, .45, 1); cup(900, .62, 1); cup(1130, .48, 1); cup(1340, .66, .95);
    bottle(850, .55, 1, 0); bottle(1190, .6, 1, 1); bottle(700, .72, .95, 0);
    paper(740, .78, -.05); paper(1060, .74, .06); paper(1290, .8, -.08); paper(930, .86, .0);
    pen(880, .82, .2); pen(1100, .8, -.3); pen(1420 - 60, .9, .1);
    // projector remote lying on the table (static; nobody holds it) + cable
    { const [px, py] = base(1000, .9); c.save(); c.translate(px, py); c.rotate(-.12); c.fillStyle = '#2a3140'; c.strokeStyle = OL; c.lineWidth = 1.6; rr(c, 0, 0, 42, 11, 3); c.fill(); c.stroke(); c.fillStyle = '#c04b4b'; c.beginPath(); c.arc(8, 5.5, 2.2, 0, 6.3); c.fill(); c.restore();
      c.strokeStyle = '#1d2433'; c.lineWidth = 3.2; c.beginPath(); const [ax, ay] = base(1030, .55); c.moveTo(ax, ay); c.bezierCurveTo(ax + 60, ay + 20, ax + 110, ay - 8, 1500 + TB.dx - 120, TB.yTop + 6); c.stroke(); }
  }

  /* ---------- sprites: real modules flattened to one colour (never hand-drawn) ---------- */
  const SPR = {};
  const SIL_COL = '#33486e', SIL_RIM = '#9cc2f0';
  const MODS = { lead: () => LD, ton: () => T, fah: () => FH, oat: () => OA, natee: () => N };
  function seatedState(kind, v) {
    const M = MODS[kind]();
    if (v.pose === 'stand') { const sd = Object.assign(M.POSE.standBreath(.4), { fw: v.fw === undefined ? 1 : v.fw, dir: .55, E: 'neutral', mouth: 'mm', blink: 0 }); if (kind !== 'fah') sd.hair = v.hair || 'A'; return sd; }
    const st = Object.assign(M.POSE.sitChair(0), { fw: v.fw === undefined ? 1 : v.fw, dir: v.dir === undefined ? .5 : v.dir, E: 'neutral', mouth: 'mm', blink: 0, pitch: v.pitch || 0, props: { F: [NP.chair()] } });
    if (kind !== 'fah') st.hair = v.hair || 'A';
    if (v.hN) { st.hNr = v.hN; st.hFr = v.hF || v.hN; }
    return st;
  }
  function silSprite(kind, v, scale) {
    const key = [kind, v.fw, v.pitch || 0, v.hair || '', v.pose || '', v.hN ? v.hN.join(',') + (v.hF || []).join(',') : '', scale].join('|') + '@' + RS, K = Math.max(2, RS * 1.6); let sp = SPR[key]; if (sp) return sp;
    const Wc = 320, Hc = 460, [cv, g] = mk(Wc, Hc, K), M = MODS[kind]();
    g.save(); M.draw(g, Wc / 2, Hc - 20, scale, seatedState(kind, v)); g.restore();
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = SIL_COL; g.fillRect(0, 0, Wc * K, Hc * K);
    const [c2, h] = mk(Wc, Hc, K); h.filter = 'blur(1px)'; h.setTransform(1, 0, 0, 1, 0, 0); h.drawImage(cv, 0, 0);
    const [rim, r] = mk(Wc, Hc, K); r.setTransform(1, 0, 0, 1, 0, 0); r.drawImage(cv, 0, 0); r.globalCompositeOperation = 'source-in'; r.fillStyle = SIL_RIM; r.fillRect(0, 0, Wc * K, Hc * K);
    sp = SPR[key] = { body: c2, rim, Wc, Hc }; return sp;
  }
  function drawSil(c, kind, x, y, v, o) {   // feet/floor point at (x, y)
    o = o || {}; const sc = o.scale || 1, sp = silSprite(kind, v, sc), a = o.alpha === undefined ? 1 : o.alpha;
    c.save(); c.globalAlpha = a; c.translate(x, y); if (o.rot) c.rotate(o.rot); c.translate(0, o.dy || 0);
    c.globalAlpha = a * .55; c.drawImage(sp.rim, -sp.Wc / 2 + 2.6 * (v.fw || 1), -(sp.Hc - 20), sp.Wc, sp.Hc);
    c.globalAlpha = a; c.drawImage(sp.body, -sp.Wc / 2, -(sp.Hc - 20), sp.Wc, sp.Hc); c.restore();
  }
  // a real-colour cached sprite of Natee (far shot, S07-7)
  function nateeSprite(scale, ex, tag) {
    const key = 'nat' + scale + (tag || '') + '@' + RS, K = Math.max(2, RS * 1.6); let sp = SPR[key]; if (sp) return sp;
    const Wc = 320, Hc = 460, [cv, g] = mk(Wc, Hc, K); N.draw(g, Wc / 2, Hc - 20, scale, nBase(0, Object.assign(N.POSE.sitChair(0), { dir: .5, E: N.exprMix(N.EXPR.sadStill, N.EXPR.betrayed, .4), look: [.1, .8], blink: 0, mouth: 'mm', props: { F: [NP.chair()] } }, ex || {})));
    return (SPR[key] = { cv, Wc, Hc });
  }

  /* ---------- dynamic light ---------- */
  function beam(c, t, a) {   // projector cone: lens -> screen quad (cool white, screen-blended)
    const q = scrQuad(); c.save(); c.globalCompositeOperation = 'screen';
    const g = c.createLinearGradient(LENS[0], LENS[1], (q.tl[0] + q.br[0]) / 2, (q.tl[1] + q.br[1]) / 2); g.addColorStop(0, `rgba(222,238,255,${.50 * a})`); g.addColorStop(1, `rgba(200,224,252,${.14 * a})`); c.fillStyle = g;
    poly(c, [[LENS[0] + 26, LENS[1] + 2], [LENS[0] + 52, LENS[1] + 2], q.br, q.bl]); c.fill();
    poly(c, [[LENS[0] + 26, LENS[1] + 2], [LENS[0] + 52, LENS[1] + 2], q.tr, q.tl]); c.fillStyle = `rgba(210,230,255,${.10 * a})`; c.fill(); c.restore();
  }
  function projector(c, on) {   // ceiling mount: bracket, body, lens, vents, status LED
    c.save(); c.translate(LENS[0], LENS[1]); c.strokeStyle = '#6f7d90'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, -150); c.lineTo(0, -22); c.stroke(); c.fillStyle = '#5c6a7e'; c.fillRect(-26, -156, 52, 10);
    c.fillStyle = '#e9eef4'; c.strokeStyle = OL; c.lineWidth = 3; rr(c, -62, -26, 124, 44, 12); c.fill(); c.stroke(); c.fillStyle = 'rgba(70,86,108,.55)'; for (let i = 0; i < 5; i++) c.fillRect(-48 + i * 9, -17, 4, 18);
    c.fillStyle = '#1b2230'; c.beginPath(); c.arc(38, -4, 15, 0, 6.3); c.fill(); c.fillStyle = on ? 'rgba(236,246,255,.95)' : '#2a3448'; c.beginPath(); c.arc(38, -4, 9, 0, 6.3); c.fill();
    c.fillStyle = '#52c97e'; c.beginPath(); c.arc(-48, 8, 3.2, 0, 6.3); c.fill(); c.restore();
  }
  const shadowCast = (c, a) => { const g = c.createLinearGradient(LENS[0] - 80, 0, LENS[0] + 140, 0); g.addColorStop(0, `rgba(10,18,36,0)`); g.addColorStop(.3, `rgba(10,18,36,${a})`); g.addColorStop(.75, `rgba(10,18,36,${a})`); g.addColorStop(1, 'rgba(10,18,36,0)'); c.fillStyle = g; };

  function buildBlur(k) {   // soft background for the close faces: the west end (glass, film, pillar, staff behind the glass) blurred once
    const BW = 900, [cv, c] = mk(BW, RH, k * .5); c.filter = 'blur(4px)'; const sc = c; sc.save(); sc.setTransform(k * .5, 0, 0, k * .5, 0, 0);
    sc.drawImage(CA.insideA, 0, 0, CA.insideA.width * BW / RW, CA.insideA.height, 0, 0, BW, RH);
    for (const [kd, x, fw, hv] of [['lead', 440, -1, 'A'], ['fah', 250, 1, 'A'], ['ton', 560, -1, 'A']]) drawSil(sc, kd, x, BL - 6, { fw, pose: 'stand', hair: hv }, { scale: 1.12, alpha: .7 });
    sc.drawImage(CA.insideB, 0, 0, CA.insideB.width * BW / RW, CA.insideB.height, 0, 0, BW, RH); sc.restore(); return cv;
  }
  function drawBlurBack(a) { ctx.save(); ctx.globalAlpha = a === undefined ? 1 : a; ctx.drawImage(CA.blur, 0, 0, CA.blur.width, CA.blur.height, 0, 0, 900, RH); ctx.restore(); }
  // cool projector light as soft layers on the back wall + a slow shaft (screen blend; never over the face)
  function wallLight(t, a, k) { ctx.save(); ctx.globalCompositeOperation = 'screen'; let g = ctx.createRadialGradient(760, 520, 30, 760, 520, 520); g.addColorStop(0, `rgba(226,240,255,${.42 * a})`); g.addColorStop(.55, `rgba(206,226,252,${.18 * a})`); g.addColorStop(1, 'rgba(206,226,252,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 900, RH);
    const sh = .06 * a * (1 + (k || 0) * .05 * Math.sin(t * Math.PI)); ctx.fillStyle = `rgba(230,242,255,${sh})`; ctx.beginPath(); ctx.moveTo(560, 200); ctx.lineTo(700, 200); ctx.lineTo(430, 940); ctx.lineTo(250, 940); ctx.closePath(); ctx.fill(); ctx.restore(); }
  function ensure() {
    if (CA.rs === RS) return; CA.rs = RS; const t0 = performance.now(), k = RS * 1.25;
    [CA.insideA, CA.insideB] = buildInside(k); CA.tback = buildTableBack(k); CA.tfront = buildTableFront(k); CA.slide = buildSlide(RS * 1.1, OPT.ghost !== 0); CA.slide0 = buildSlide(RS * 1.1, false); CA.blur = buildBlur(k);
    ST.buildMs = Math.round(performance.now() - t0);
  }
  const viewRect = () => { if (!VIEW) return [0, 0, RW, RH]; const hw = 360 / VIEW.z + 90, hh2 = 640 / VIEW.z + 90, x0 = Math.max(0, VIEW.cx - hw), y0 = Math.max(0, VIEW.cy - hh2), x1 = Math.min(RW, VIEW.cx + hw), y1 = Math.min(RH, VIEW.cy + hh2); return [x0, y0, x1 - x0, y1 - y0]; };   // only the visible part of a big cache is blitted
  const blit = (cv) => { const [x, y, w, h] = viewRect(), kx = cv.width / RW, ky = cv.height / RH; if (w > 0 && h > 0) ctx.drawImage(cv, x * kx, y * ky, w * kx, h * ky, x, y, w, h); };
  const drawCached = blit;

  function drawSlide(c, ghost) {   // slide cached canvas mapped onto the screen parallelogram (affine; verticals stay vertical)
    const q = scrQuad(), cv = ghost === false ? CA.slide0 : CA.slide; c.save();
    c.transform((q.tr[0] - q.tl[0]) / 1280, (q.tr[1] - q.tl[1]) / 1280, (q.bl[0] - q.tl[0]) / 800, (q.bl[1] - q.tl[1]) / 800, q.tl[0], q.tl[1]); c.drawImage(cv, 0, 0, cv.width, cv.height, 0, 0, 1280, 800); c.restore();
    // matte light fall-off on the fabric
    c.save(); poly(c, [q.tl, q.tr, q.br, q.bl]); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(q.tl[0], q.tl[1], q.br[0], q.br[1]); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fill(); c.restore();
  }
  function screenGlow(c, a) {   // light from the screen onto the east end of the room (wall, table, floor), screen-blended
    const q = scrQuad(), cx = (q.tl[0] + q.br[0]) / 2, cy = (q.tl[1] + q.br[1]) / 2; c.save(); c.globalCompositeOperation = 'screen';
    const g = c.createRadialGradient(cx, cy + 60, 30, cx, cy + 60, 760); g.addColorStop(0, `rgba(214,232,255,${.34 * a})`); g.addColorStop(.5, `rgba(190,214,248,${.12 * a})`); g.addColorStop(1, 'rgba(190,214,248,0)'); c.fillStyle = g; c.fillRect(0, 0, RW, RH); c.restore();
  }
  const nearlyDark = (c, a) => { c.save(); const g = c.createLinearGradient(0, FY, 0, RH); g.addColorStop(0, 'rgba(10,18,36,0)'); g.addColorStop(1, `rgba(10,18,36,${a})`); c.fillStyle = g; c.fillRect(0, FY, RW, RH - FY); c.restore(); };

  /* ---------- people (live + sprites) ---------- */
  const seatedLive = (mod, t, extra) => { const st = Object.assign(mod.POSE.sitChair(t), { dir: .5, E: 'neutral', mouth: 'mm', blink: blinkK(t, 5), props: { F: [NP.chair()] } }, extra); if (mod !== FH) st.hair = st.hair || 'A'; return nBase(t, st); };
  function natee(t, extra, x) { const st = nBase(t, Object.assign(N.POSE.sitChair(t), { dir: .5, hipH: 80, lean: .03, E: 'neutral', mouth: 'mm', blink: blinkK(t, 5), props: { F: [NP.chair()] } }, extra)); return N.draw(ctx, x === undefined ? SEAT.natee : x, NATEE_FY, 1, st); }
  const IDLE = { fw: 1, dir: .5 };
  function farPeople(t, who) {   // silhouettes for everyone who is not live in this shot (breath = a tiny scaleY, one lean now and then)
    const list = [['lead', SEAT.lead, { fw: 1 }, 'lead'], ['lead', SEAT.staffB, { fw: 1, hair: 'B' }, 'staffB'], ['ton', SEAT.ton, { fw: 1 }, 'ton'], ['fah', SEAT.fah, { fw: 1 }, 'fah'], ['oat', SEAT.staffA, { fw: 1, hair: 'A' }, 'staffA']];
    for (const [k, x, v, id] of list) { if (who && who.includes(id)) continue; const br = 1 + .006 * Math.sin(t * 1.5 + x), lean = Math.sin(t * .16 + x) > .92 ? 1 : 0; ctx.save(); ctx.translate(x, FY); ctx.scale(1, br); drawSil(ctx, k === 'lead' && id === 'staffB' ? 'lead' : k, 0, 0, Object.assign({ pitch: lean * 2 }, v), { scale: id === 'staffB' ? .97 : id === 'staffA' ? 1.0 : 1 }); ctx.restore(); }
  }

  /* ---------- cameras + shots ---------- */
  const zFor = (head, zoom, frac) => head + (.5 - frac) * 1280 / zoom;   // cy so that world y 'head' lands at frame fraction 'frac' (0 top .. 1 bottom)
  function lights(t, a) { screenGlow(ctx, a); }

  function passer(t, p) {   // a staff member walks along the corridor behind the glass: head + shoulders above the frosted band (real module, flattened, glides; the film hides the legs). p = [t0, t1, x0, x1]
    if (!p || t < p[0] || t > p[1]) return; const u = (t - p[0]) / (p[1] - p[0]); drawSil(ctx, 'lead', lerpf(p[2], p[3], u), BL - 4, { fw: p[3] > p[2] ? 1 : -1, pose: 'stand' }, { scale: .92, alpha: .5 });
  }
  function motes(c, t) {   // slow dust in the projector cone (world coords, soft, no flicker)
    const q = scrQuad(), p0 = [LENS[0] + 39, LENS[1] + 2], p1 = [(q.tl[0] + q.br[0]) / 2, (q.tl[1] + q.br[1]) / 2], dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    c.save(); for (let i = 0; i < 70; i++) { const u = (hh(i * 1.7) + t * .004 * (1 + hh(i))) % 1, sp = (hh(i * 3.1) - .5) * u * 300 + Math.sin(t * .3 + i) * 6, x = p0[0] + dx * u + nx * sp, y = p0[1] + dy * u + ny * sp + Math.sin(t * .22 + i * 2) * 8; c.fillStyle = `rgba(236,246,255,${.34 * (.6 + .4 * Math.sin(t * .6 + i))})`; c.beginPath(); c.arc(x, y, 1.6 + hh(i * 5) * 2, 0, 6.3); c.fill(); } c.restore();
  }
  function drawInsideBase(t, o) {
    ensure(); drawCached(CA.insideA); passer(t, o && o.passer); drawCached(CA.insideB); const on = o && o.on !== undefined ? o.on : 1;
    // slide + glare
    drawSlide(ctx, o && o.ghost); beam(ctx, t, on); motes(ctx, t); projector(ctx, on);
    blit(CA.tback); tableItems(ctx);
  }
  function drawInsideFront(t) {
    blit(CA.tfront);
    // cups/bottles standing on the near edge are drawn here (in front of the apron top) - kept off faces
    lights(t, 1); nearlyDark(ctx, .18);
  }

  /* S07-2  slide: Oat beside the screen, the new owner chip + struck-through ghost chip */
  function shot2(t) {
    const k = pk(t, 273.06, 278.80), z = 1.5 * (1 + .05 * k), q = scrQuad(), ox = q.bl[0] - 215, oy = q.bl[1] + 255, cxs = ox + 150, cys = (q.tl[1] + q.bl[1]) / 2 + 190;
    begin(cxs, cys, z); drawInsideBase(t, { on: sst(273.4, 273.9, t), ghost: true });
    // Oat stands west of the screen, turned to it (right): he has just opened the first slide; open palm toward the slide, below the chin
    const so = nBase(t, Object.assign(OA.POSE.standBreath(t), { fw: 1, dir: .5, E: OA.exprMix(OA.EXPR.neutral, OA.EXPR.smug, .6), look: [.7, -.05], mouth: 'mm', blink: blinkK(t, 8), hair: 'A' }));
    OA.draw(ctx, ox, oy, 1, so); drawInsideFront(t); ctx.restore(); dust(t, 12, 20, 300, 680, 700, .18, 31); ST.t = t; ST.shot = 2; ST.cam = { cx: cxs, cy: cys, z };
  }
  /* S07-5  Ton + Fah glance left toward Natee (2 live) */
  function shot5(t) {
    const k = pk(t, 285.55, 287.41), z = 2.35 * (1 + .04 * k), cx = (SEAT.fah + SEAT.ton) / 2 - 20, head = FY - 228, cy = zFor(head, z, .43);
    begin(cx, cy, z); drawInsideBase(t);
    farPeople(t, ['ton', 'fah']);
    FH.draw(ctx, SEAT.fah, FY, 1, seatedLive(FH, t, { fw: -1, dir: .5, E: FH.exprMix(FH.EXPR.watchful, FH.EXPR.smallSmile, .62), look: [-.9, .1], hFr: [14, 92] }));
    T.draw(ctx, SEAT.ton, FY, 1, seatedLive(T, t, { fw: -1, dir: .5, E: T.exprMix(T.EXPR.neutral, T.EXPR.fakeSmile, .68), look: [-.9, .15] }));
    drawInsideFront(t); ctx.restore(); dust(t, 10, 20, 300, 680, 700, .20, 41); ST.t = t; ST.shot = 5; ST.cam = { cx, cy, z };
  }
  /* S07-6  Natee, half-raised hand */
  const H6X = +(OPT.hx || 96), H6Y = +(OPT.hy || 20);
  function shot6(t) {
    const k = pk(t, 287.41, 294.05), z = 1.85 * (1 + .06 * k), head = NATEE_FY - 228, cx = SEAT.natee + 70, cy = zFor(head, z, .42);
    begin(cx, cy, z); drawInsideBase(t); farPeople(t);
    const up = sst(288.4, 289.6, t) * (1 - sst(290.4, 291.6, t)), E = N.exprMix(N.exprMix(N.EXPR.tiredPolite, N.EXPR.betrayed, sst(289.0, 292.0, t)), N.EXPR.painHold, .15 * sst(290.4, 291.8, t));
    const hand = [lerpf(34, H6X, up), lerpf(90, H6Y, up)];
    natee(t, { E, look: [lerpf(.4, .2, sst(291.6, 292.6, t)), lerpf(.3, .8, sst(290.8, 292.2, t))], hNr: hand, handN: up > .15 ? 'open' : 'relax', pitch: 2 * sst(291, 293, t) });
    drawInsideFront(t); ctx.restore(); dust(t, 10, 20, 300, 680, 700, .20, 51); ST.t = t; ST.shot = 6; ST.cam = { cx, cy, z };
  }
  /* S07-9  two-shot: Ton (right, faces left) + Natee (left, faces right) */
  function shot9(t) {
    const k = pk(t, 304.67, 311.12), z = 1.15 * (1 + .05 * k), tonX = SEAT.ton, cx = (SEAT.natee + tonX) / 2 + 10, cy = zFor(FY - 228, z, .435);
    begin(cx, cy, z); drawInsideBase(t); farPeople(t, ['ton', 'staffA']);
    const turn = sst(304.7, 304.95, t), mt = mouthKey(t, 'ต้น'), mn = (t >= 310.04 && t < 310.52) ? 'ah' : (t >= 310.52 && t < 310.72) ? 'mm' : null;
    // plan (a): Natee is a cached colour sprite during T4, live only for N7 (and the breath of a sprite is a tiny scaleY)
    if (t >= 309.8) natee(t, { E: N.exprMix(N.EXPR.tiredPolite, N.EXPR.betrayed, .4), look: [.7, .1], mouth: mn || 'mm' });
    else { const sp = nateeSprite(1, { E: N.exprMix(N.EXPR.tiredPolite, N.EXPR.betrayed, .4), look: [.7, .1] }, 's9'); ctx.save(); ctx.translate(SEAT.natee, NATEE_FY); ctx.scale(1, 1 + .005 * Math.sin(t * 1.6)); ctx.drawImage(sp.cv, -sp.Wc / 2, -(sp.Hc - 20), sp.Wc, sp.Hc); ctx.restore(); }
    T.draw(ctx, tonX, FY, 1, seatedLive(T, t, { fw: turn > .5 ? -1 : 1, dir: .5, E: T.exprMix(T.EXPR.poise, T.EXPR.fakeSmile, .5), look: [-.5, .1], mouth: mt || 'mm' }));
    drawInsideFront(t); ctx.restore(); dust(t, 10, 20, 300, 680, 700, .20, 61); ST.t = t; ST.shot = 9; ST.cam = { cx, cy, z };
  }

  /* S07-7  wide from OUTSIDE the glass: room seen through the pane; screen on the LEFT; Natee small in the projector's shadow; no figure reflections */
  function buildOutside(k) {
    const OW = 900, OH = 1450, [cv, c] = mk(OW, OH, k);
    // corridor foreground: ceiling, floor, partition edge (blurred) so the glass reads as a wall we look through
    let g = c.createLinearGradient(0, 0, 0, OH); g.addColorStop(0, '#9fb0c4'); g.addColorStop(1, '#7c8da4'); c.fillStyle = g; c.fillRect(0, 0, OW, OH);
    // room behind the glass (bright): far wall, whiteboard + clock, screen on the west... here the screen is on the LEFT
    const RX0 = 70, RX1 = 830, RY0 = 250, RY1 = 1040;   // pane opening
    g = c.createLinearGradient(0, RY0, 0, RY1); g.addColorStop(0, '#f4f8fd'); g.addColorStop(1, '#dbe6f2'); c.fillStyle = g; c.fillRect(RX0, RY0, RX1 - RX0, RY1 - RY0);
    c.fillStyle = '#c3d0de'; c.fillRect(RX0, 930, RX1 - RX0, RY1 - 930);
    return { cv, RX0, RX1, RY0, RY1, OW, OH };
  }
  function shot7(t) {
    ensure(); const k = pk(t, 294.05, 301.67), z = 1.0 * (1 + .05 * k), cx = 450, cy = 735;
    begin(cx, cy, z); const c = ctx, RX0 = 40, RX1 = 860, RY0 = 230, RY1 = 1010, FLR = 940;
    // corridor side (we stand here): dim ceiling + wall + floor
    let g = c.createLinearGradient(0, -300, 0, 1800); g.addColorStop(0, '#8fa0b6'); g.addColorStop(.6, '#7d8ea6'); g.addColorStop(1, '#5f7088'); c.fillStyle = g; c.fillRect(-300, -300, 1500, 2100);
    c.fillStyle = 'rgba(214,226,244,.20)'; c.fillRect(-300, 1060, 1500, 3); c.strokeStyle = 'rgba(20,30,48,.22)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { const y = 1090 + i * i * 7 + i * 20; c.beginPath(); c.moveTo(-300, y); c.lineTo(1200, y); c.stroke(); }
    // ----- inside the room (seen through the pane) -----
    g = c.createLinearGradient(0, RY0, 0, RY1); g.addColorStop(0, '#f6faff'); g.addColorStop(1, '#dde8f4'); c.fillStyle = g; c.fillRect(RX0, RY0, RX1 - RX0, RY1 - RY0);
    c.fillStyle = '#c8d4e2'; c.fillRect(RX0, FLR, RX1 - RX0, RY1 - FLR);
    for (let i = 0; i < 6; i++) { c.fillStyle = i === 0 || i === 1 ? 'rgba(150,164,184,.7)' : 'rgba(255,255,255,.95)'; c.fillRect(RX0 + 40 + i * 130, RY0 + 6, 90, 12); }   // ceiling panels (the two over the screen are off)
    // screen on the LEFT end wall (foreshortened) with the slide + case
    const sx0 = RX0 + 12, sy0 = 360, sw = 170, sh = 270; c.fillStyle = '#d8dee6'; c.fillRect(sx0 - 6, sy0 - 22, sw + 12, 20); c.save(); c.transform(sw / 1280, -.10 * sw / 1280, 0, sh / 800, sx0, sy0); c.drawImage(CA.slide, 0, 0, CA.slide.width, CA.slide.height, 0, 0, 1280, 800); c.restore();
    c.strokeStyle = OL; c.lineWidth = 3; c.strokeRect(sx0 - 4, sy0 - 4, sw + 8, sh + 8);
    // far (south) wall: whiteboard with erase marks, clock, A/C
    c.fillStyle = '#eef3f8'; c.fillRect(300, 400, 120, 90); c.strokeStyle = '#6a7a90'; c.lineWidth = 3; c.strokeRect(300, 400, 120, 90); c.strokeStyle = 'rgba(120,140,170,.25)'; c.lineWidth = 8; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(310, 418 + i * 18); c.lineTo(380 + i * 8, 412 + i * 18); c.stroke(); }
    c.fillStyle = '#eef3f8'; c.beginPath(); c.arc(520, 330, 24, 0, 6.3); c.fill(); c.strokeStyle = OL; c.lineWidth = 3; c.stroke(); c.lineWidth = 2.4; c.beginPath(); c.moveTo(520, 330); c.lineTo(522, 314); c.moveTo(520, 330); c.lineTo(530, 336); c.stroke();
    c.fillStyle = '#e8eef5'; c.fillRect(600, RY0 + 24, 150, 22); c.strokeRect(600, RY0 + 24, 150, 22);
    // projector (ceiling, right = west end) + visible cone to the screen
    const L7 = [640, 292]; g = c.createLinearGradient(L7[0], L7[1], sx0 + sw, sy0 + sh / 2); g.addColorStop(0, 'rgba(236,246,255,.85)'); g.addColorStop(1, 'rgba(206,226,252,.34)');
    c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = g; poly(c, [[L7[0] - 34, L7[1] + 4], [L7[0] - 24, L7[1] + 4], [sx0 + sw, sy0 + sh], [sx0 + sw, sy0]]); c.fill(); c.restore();
    // people (silhouettes from real modules) facing the screen (LEFT, fw -1): far row (south side, smaller) then near row (north side)
    const SC = .62, row = (list, y, sc) => { for (const [kd, x, hairV] of list) { c.save(); c.translate(x, y); c.scale(1, 1 + .006 * Math.sin(t * 1.5 + x)); drawSil(c, kd, 0, 0, { fw: -1, hair: hairV }, { scale: sc }); c.restore(); } };
    row([['lead', 215, 'A'], ['oat', 320, 'A'], ['ton', 425, 'A']], 862, SC * .92);
    row([['fah', 262, 'A'], ['lead', 372, 'B'], ['ton', 482, 'A']], 905, SC);
    // Natee, small, in real colour (a cached sprite of NATEE6B), in the projector's shadow pocket at the west end (right of the frame)
    { const sp = nateeSprite(SC); c.save(); c.shadowColor = 'rgba(255,255,255,.55)'; c.shadowBlur = 14; c.translate(715, 905); c.scale(-1, 1); c.drawImage(sp.cv, -sp.Wc / 2, -(sp.Hc - 20), sp.Wc, sp.Hc); c.restore(); }
    // soft shadow pocket from the projector body/bracket: a gradient well over his seat and the wall behind (never a hard box)
    c.save(); g = c.createRadialGradient(715, 760, 20, 715, 760, 230); g.addColorStop(0, 'rgba(14,26,50,.20)'); g.addColorStop(.7, 'rgba(14,26,50,.09)'); g.addColorStop(1, 'rgba(14,26,50,0)'); c.fillStyle = g; c.fillRect(440, 420, 420, 600); c.restore();
    projector7(c, L7);
    // frosted film over the lower part (semi-transparent: table, legs and chairs only as faint shapes)
    g = c.createLinearGradient(0, 800, 0, RY1); g.addColorStop(0, 'rgba(232,240,250,.80)'); g.addColorStop(1, 'rgba(210,222,238,.93)'); c.fillStyle = g; c.fillRect(RX0, 800, RX1 - RX0, RY1 - 800);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(RX0, 800, RX1 - RX0, 3);
    // glass: frame, mullions, stickers, prints, reflections (light only; NO figure is reflected; keep-out zone around Natee)
    c.fillStyle = '#6f7d90'; c.strokeStyle = OL; c.lineWidth = 3; c.fillRect(RX0 - 24, RY0 - 24, RX1 - RX0 + 48, 28); c.fillRect(RX0 - 24, RY1 - 6, RX1 - RX0 + 48, 30); c.fillRect(RX0 - 24, RY0 - 24, 24, RY1 - RY0 + 54); c.fillRect(RX1, RY0 - 24, 24, RY1 - RY0 + 54);
    for (const x of [RX0 + 270, RX0 + 540]) { c.fillStyle = '#7a889b'; c.fillRect(x - 8, RY0, 16, RY1 - RY0); c.strokeRect(x - 8, RY0, 16, RY1 - RY0); }
    for (const x of [140, 420, 640]) for (let j = 0; j < 4; j++) { c.fillStyle = 'rgba(246,250,254,.85)'; c.beginPath(); c.arc(x + j * 18, 330 + (j % 2) * 8, 5.2, 0, 6.3); c.fill(); }   // sticker dots on the clear part, above everyone's eye line
    c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 3; for (let i = 0; i < 16; i++) { const x = RX0 + hh(i * 3.3) * (RX1 - RX0), y = 260 + hh(i * 5.1) * 520; if (x > 560 && y > 380) continue; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40 + hh(i) * 40, y - 20); c.stroke(); }
    c.save(); c.globalCompositeOperation = 'screen'; for (const [x, w, a] of [[170, 60, .13], [330, 18, .10], [560, 70, .09]]) { c.fillStyle = `rgba(232,244,255,${a})`; c.beginPath(); c.moveTo(x, RY0); c.lineTo(x + w, RY0); c.lineTo(x + w - 160, RY1); c.lineTo(x - 160, RY1); c.closePath(); c.fill(); } c.restore();
    // foreground corridor: a blurred partition edge + the plant at the lower-left corner for depth
    c.save(); c.filter = 'blur(6px)'; c.fillStyle = 'rgba(70,88,112,.55)'; c.fillRect(-300, 1060, 330, 700); c.restore(); O.plant(c, 6, 1420, 1.9, 5);
    ctx.restore(); dust(t, 12, 20, 300, 680, 700, .16, 71); ST.t = t; ST.shot = 7; ST.cam = { cx, cy, z };
  }
  function projector7(c, L) { c.save(); c.translate(L[0], L[1]); c.strokeStyle = '#6f7d90'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -60); c.lineTo(0, -14); c.stroke(); c.fillStyle = '#e9eef4'; c.strokeStyle = OL; c.lineWidth = 2.6; rr(c, -44, -14, 88, 30, 9); c.fill(); c.stroke(); c.fillStyle = '#1b2230'; c.beginPath(); c.arc(-30, 0, 9, 0, 6.3); c.fill(); c.fillStyle = 'rgba(236,246,255,.95)'; c.beginPath(); c.arc(-30, 0, 5.4, 0, 6.3); c.fill(); c.fillStyle = '#52c97e'; c.beginPath(); c.arc(34, 8, 2.6, 0, 6.3); c.fill(); c.restore(); }


  /* ---------- S07-1, 3, 4, 8, 10 ---------- */
  const standChair = (c, x, y, col, rot) => { c.save(); c.translate(x, y); c.rotate(rot || 0); c.translate(-x, -y); c.strokeStyle = OL; c.lineWidth = 3; c.fillStyle = col || '#6a778a'; c.beginPath(); c.moveTo(x - 24, y); c.lineTo(x - 28, y - 82); c.moveTo(x + 24, y); c.lineTo(x + 28, y - 82); c.stroke(); rr(c, x - 38, y - 96, 78, 15, 5); c.fill(); c.stroke(); rr(c, x - 44, y - 200, 12, 108, 5); c.fill(); c.stroke(); c.restore(); };
  const nat = (t, st, x, y) => N.draw(ctx, x, y === undefined ? NATEE_FY : y, 1, nBase(t, st));
  const bump = (t, a, b, c2, d) => sst(a, b, t) * (1 - sst(c2, d, t));
  /* S07-1  wide: Natee walks in with a coffee cup, stops beside the pulled-out chair; team (shadows) face the screen, nobody looks */
  function shot1(t) {   // plan (a): the shot opens with Natee already standing beside his brown chair, cup in hand; a small weight shift, then he looks down at the chair
    const k = pk(t, 268.0, 273.06), z = 1.15 * (1 + .05 * k), cx = 400, cy = 640;
    begin(cx, cy, z); drawInsideBase(t, { on: 1, ghost: false }); farPeople(t);
    drawSil(ctx, 'oat', 565, FY + 12, { fw: 1, hair: 'B' }, { scale: .98 });
    standChair(ctx, 468, FY + 36, '#7c8798', .16); standChair(ctx, 1010, FY + 40, '#7c8798', -.10);
    standChair(ctx, 392, NATEE_FY + 4, '#9a7b5c');
    const E = N.exprMix(N.exprMix(N.EXPR.tiredPolite, N.EXPR.neutral, .5), N.EXPR.happy, .09), dn = sst(270.4, 271.5, t) * (1 - sst(272.2, 272.9, t)), sway = Math.sin((t - 268) * 1.1);
    nat(t, Object.assign(N.POSE.standBreath(t), { fw: 1, dir: .55, lean: .035 + .02 * sway, E, look: [lerpf(.7, .45, dn), lerpf(.1, .9, dn)], pitch: 3 * dn, mouth: 'mm', blink: blinkK(t, 3), hNr: [40, 74], handN: 'grip', props: { N: [NP.cup('N')] } }), 275);
    drawInsideFront(t); ctx.restore(); dust(t, 12, 20, 300, 680, 700, .16, 11); ST.t = t; ST.shot = 1; ST.cam = { cx, cy, z };
  }
  /* S07-3 / S07-8 / S07-10 shared: Natee seated, face close (head at ~.42), screen light as a soft screen-blend wash from the right */
  function faceLight(t, a) { const q = scrQuad(); ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createLinearGradient(SEAT.natee + 150, 0, SEAT.natee - 40, 0); g.addColorStop(0, `rgba(216,234,255,${a})`); g.addColorStop(1, 'rgba(216,234,255,0)'); ctx.fillStyle = g; ctx.fillRect(SEAT.natee - 120, NATEE_FY - 420, 300, 330); ctx.restore(); }
  function shot3(t) {
    const k = pk(t, 278.8, 281.62), z = 3.0 * (1 + .06 * k), head = NATEE_FY - 228, cx = SEAT.natee + 28, cy = zFor(head, z, .42);
    begin(cx, cy, z); ensure(); drawBlurBack(); wallLight(t, 1, k);
    const sh = sst(278.85, 279.05, t), E = N.exprMix(N.exprMix(N.EXPR.tiredPolite, N.EXPR.shock, .88 * sh), N.EXPR.betrayed, .25 * sst(279.6, 281.5, t));
    natee(t, { E, look: [.8, .05], mouth: 'mm', blink: 0, hNr: [34, 90] });
    faceLight(t, .2); ctx.restore(); dust(t, 16, 20, 300, 680, 700, .28, 31); ST.t = t; ST.shot = 3; ST.cam = { cx, cy, z };
  }
  function shot8(t) {   // 3.00 s of silence: nothing reacts; light breathes <= 0.6 Hz, depth <= 5%, no flicker
    const k = pk(t, 301.67, 304.67), z = 2.9 * (1 + .05 * k), head = NATEE_FY - 228, cx = SEAT.natee + 28, cy = zFor(head, z, .42);
    begin(cx, cy, z); ensure(); drawBlurBack(); wallLight(t, 1 + .05 * Math.sin(t * 2 * Math.PI * .5), 0);
    const bl = Math.max(0, 1 - Math.abs(t - 303.25) / .14), E = N.exprMix(N.EXPR.sadStill, N.EXPR.betrayed, .55);
    natee(t, { E, look: [-.15, .7], mouth: 'mm', blink: bl, hNr: [34, 90] });
    faceLight(t, .16 * (1 + .05 * Math.sin(t * 2 * Math.PI * .5))); ctx.restore(); dust(t, 18, 20, 300, 680, 700, .30, 81); ST.t = t; ST.shot = 8; ST.cam = { cx, cy, z };
  }
  function shot10(t) {
    const k = pk(t, 311.12, 317.8), p = sst(317.8, 319.85, t), z = lerpf(2.9 * (1 + .07 * k), 1.75, p), head = NATEE_FY - 228, cx = lerpf(SEAT.natee + 28, SEAT.natee + 82, p), cy = zFor(head, z, lerpf(.42, .5, p));
    begin(cx, cy, z); drawInsideBase(t, { on: 1, ghost: true }); drawBlurBack(1 - sst(317.5, 318.8, t)); wallLight(t, 1 - .6 * p, 0);
    const smile = .22 * bump(t, 312.9, 313.4, 313.5, 314.1), E = N.exprMix(N.exprMix(N.EXPR.tiredPolite, N.EXPR.betrayed, .35 + .3 * sst(313.5, 317, t)), N.EXPR.forcedSmile || N.EXPR.happy, smile);
    natee(t, { E, look: [lerpf(.25, .95, sst(317.8, 318.5, t)), lerpf(.55, .08, sst(317.8, 318.5, t))], mouth: 'mm', blink: blinkK(t, 9), hNr: [34, 90] });
    faceLight(t, .17 * (1 - .5 * p)); drawInsideFront(t); ctx.restore(); dust(t, 16, 20, 300, 680, 700, .26, 101); ST.t = t; ST.shot = 10; ST.cam = { cx, cy, z };
  }
  /* S07-4  Oat presents with confidence; the boss (shadow) nods twice at the right; shadows start clapping after 285.38 with different phases */
  function shot4(t) {
    const q = scrQuad(), ox = q.bl[0] - 215, oy = q.bl[1] + 255, k = pk(t, 281.62, 285.55), z = 1.8 * (1 + .05 * k), cx = ox + 20, cy = zFor(oy - 350, z, .42);
    begin(cx, cy, z); drawInsideBase(t, { on: 1, ghost: true });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; { const g = ctx.createRadialGradient(ox + 150, oy - 420, 30, ox + 150, oy - 420, 520); g.addColorStop(0, 'rgba(228,242,255,.34)'); g.addColorStop(.6, 'rgba(206,226,252,.12)'); g.addColorStop(1, 'rgba(206,226,252,0)'); ctx.fillStyle = g; ctx.fillRect(ox - 380, oy - 900, 900, 1000); ctx.fillStyle = 'rgba(232,244,255,.07)'; ctx.beginPath(); ctx.moveTo(ox - 100, oy - 900); ctx.lineTo(ox + 120, oy - 900); ctx.lineTo(ox + 40, oy - 120); ctx.lineTo(ox - 200, oy - 120); ctx.closePath(); ctx.fill(); } ctx.restore();
    const nod = Math.max(0, Math.sin((t - 283.0) * 5.2)) * (t > 283.0 && t < 284.2 ? 1 : 0), clap = t > 285.38;
    const sil = (kind, x, v, ph) => { const cph = Math.floor((t - 285.38 - ph) * 4.4) % 2 === 0; drawSil(ctx, kind, x, FY + 12, clap && t > 285.38 + ph ? Object.assign({}, v, cph ? { hN: [50, 50], hF: [30, 50] } : { hN: [70, 40], hF: [70, 40] }) : v, { scale: 1 }); };
    sil('lead', SEAT.oatSeat + 10, { fw: 1, pitch: nod > .5 ? 3 : 0 }, 0); 
    const mo = mouthKey(t, 'โอ๊ต'), so = nBase(t, Object.assign(OA.POSE.standBreath(t), { fw: 1, dir: .5, E: OA.exprMix(OA.EXPR.neutral, OA.EXPR.smug, .6), look: [.7, -.05], mouth: mo || 'mm', blink: blinkK(t, 8), hair: 'A', hFr: [86, 52], handF: 'open' }));
    OA.draw(ctx, ox, oy, 1, so); drawInsideFront(t); ctx.restore(); dust(t, 12, 20, 300, 680, 700, .18, 41); ST.t = t; ST.shot = 4; ST.cam = { cx, cy, z };
  }

  const DRAWS = { 0: shot1, 1: shot2, 2: shot3, 3: shot4, 4: shot5, 5: shot6, 6: shot7, 7: shot8, 8: shot9, 9: shot10 };
  function draw(t, i) {
    const f = DRAWS[i]; if (f) return f(t); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ST.t = t; ST.shot = i + 1;
  }
  return { draw, SHOTS_T, ST, OPT };
})();
window.S07E2 = S07E2;
