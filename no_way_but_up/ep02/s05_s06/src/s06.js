/* =====================================================================
   NO WAY BUT UP EP.02 — S06 "ทะลุเล็ก" (231.00–268.00) · TEST-FRAME STAGE (s05_s06_test_1).
   Approved card: ep02/s05_s06/S06_SCENE_PLAN_CARD.md (Bell: lift floor indicator = icons only, no numerals; option A = Natee stays in the lift to the end).
   Coded: dawn office (S06-1/2/3/4), the lift set (S06-5/6/7). Natee = NATEE6B (module untouched), head-of-team = LEAD1 flat silhouette (S06-4).
   S06-1/2/4 UI = approved real text (button 'อัปโหลด', toast 'อัปโหลดสำเร็จ ✓', header 'ชื่อไฟล์ / ผู้ส่ง / เวลา'; sender column empty). S06-6 smallSmile = exprMix(neutral, happy, k) then blush/bags/lid tweaks (no module change).
   Stage option: window.S06E2_OPT = { k: .26 } (query ?k=.22 .. .30) — strength of the small smile.
   Reuses S02E2.H helpers + the S05 desk geometry (NATEE_PROPS6B chair/desk/laptop). No clip on any live character (the metal panel of S06-6 fills the whole frame).
   ===================================================================== */
const S06E2 = (() => {
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const HX = S02E2.H, { N, NP, O, begin, pk, cl, lerpf, sst, hh, nBase, blinkK, dust } = HX;
  const OPT = (window.S06E2_OPT = window.S06E2_OPT || { k: .26, mb: .15 });
  try { const qs = new URLSearchParams(location.search); if (qs.get('k') != null) OPT.k = +qs.get('k'); if (qs.get('mb') != null) OPT.mb = +qs.get('mb'); } catch (e) {}
  const ST = (window.S06E2_STATE = {});
  ST.toScreen = (x, y) => [W / 2 + (x - ST.cam.cx) * ST.cam.z, H / 2 + (y - ST.cam.cy) * ST.cam.z];
  const OL = '#2a2433', rr = O.rr;
  const SW = 1100, SH = 1500, GY = 1000, NX = 270, DT = GY - 142;
  const SHOTS_T = [[231.00, 235.73, 'upload'], [235.73, 236.91, 'ok'], [236.91, 244.60, 'slump'], [244.60, 248.04, 'boss'], [248.04, 255.00, 'lift_open'], [255.00, 257.61, 'mirror'], [257.61, 268.00, 'down']];
  const layer = (w, h, k, fn) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const x = c.getContext('2d'); x.scale(k, k); x.lineJoin = 'round'; x.lineCap = 'round'; fn(x); return c; };
  const CA = { rs: 0 };

  /* ---------- dawn office (cached) ---------- */
  function buildOffice(k) {
    return layer(SW, SH, k, c => {
      let g = c.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, '#3b3f5e'); g.addColorStop(.5, '#5b5a74'); g.addColorStop(1, '#7d7280'); c.fillStyle = g; c.fillRect(0, 0, SW, GY - 60);
      g = c.createLinearGradient(0, GY - 60, 0, SH); g.addColorStop(0, '#5e5a68'); g.addColorStop(1, '#3a3844'); c.fillStyle = g; c.fillRect(0, GY - 60, SW, SH - GY + 60);
      c.fillStyle = '#57536a'; c.fillRect(0, GY - 60, SW, 18);
      for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(160,150,150,.35)'; rr(c, 40 + i * 190, 60, 150, 54, 4); c.fill(); }
      const WX = 40, WY = 230, WW = 380, WH = 500;                                                      // big window: navy -> gold horizon
      g = c.createLinearGradient(0, WY, 0, WY + WH); g.addColorStop(0, '#26335f'); g.addColorStop(.55, '#7a6f9a'); g.addColorStop(.85, '#f0b46a'); g.addColorStop(1, '#ffd89a'); c.fillStyle = g; c.fillRect(WX, WY, WW, WH);
      for (let i = 0; i < 14; i++) { const bw = 26 + hh(i) * 34, bh = 50 + hh(i + 9) * 130, bx = WX + 4 + i * (WW / 14); c.fillStyle = i % 3 ? '#3a3858' : '#46405e'; c.fillRect(bx, WY + WH - bh, bw, bh); }
      c.strokeStyle = '#4b4560'; c.lineWidth = 6; c.strokeRect(WX, WY, WW, WH); c.lineWidth = 4; c.beginPath(); c.moveTo(WX + WW / 2, WY); c.lineTo(WX + WW / 2, WY + WH); c.moveTo(WX, WY + WH * .55); c.lineTo(WX + WW, WY + WH * .55); c.stroke();
      c.fillStyle = '#6a6278'; c.fillRect(WX - 8, WY + WH, WW + 16, 10);
      for (let i = 0; i < 4; i++) {
        const px = 470 + i * 150, ph = 190 + hh(i + 3) * 30; c.fillStyle = '#6f6b82'; c.strokeStyle = OL; c.lineWidth = 2; rr(c, px, GY - 60 - ph, 128, ph, 3); c.fill(); c.stroke();
        c.fillStyle = '#8a8296'; c.fillRect(px - 6, GY - 110, 140, 10); c.fillStyle = '#2b3146'; rr(c, px + 36, GY - 200, 56, 44, 3); c.fill(); c.strokeStyle = '#4a5270'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#7a8098'; c.fillRect(px + 60, GY - 156, 8, 46);
        O.sticky(c, px + 20 + hh(i) * 60, GY - 190 + hh(i + 2) * 20, 12, 12, ['#d6bf6a', '#d68aa2', '#7ab0c8'][i % 3], (hh(i + 5) - .5) * .4);
      }
      c.fillStyle = '#6a6278'; for (let i = 0; i < 9; i++) c.fillRect(0, GY + i * 56, SW, 1.5);
      c.fillStyle = '#8a7358'; c.strokeStyle = OL; c.lineWidth = 2.6; rr(c, NX + 178, DT, 190, 9, 2); c.fill(); c.stroke(); c.fillStyle = '#6f5c46'; rr(c, NX + 354, DT + 9, 8, 133, 2); c.fill(); c.stroke();
      // the four mugs of S05 still on the desk, folders down to one
      const mug = (x, i) => { c.save(); c.translate(x, DT); c.lineWidth = 2; c.strokeStyle = OL; c.fillStyle = 'rgba(90,60,40,.28)'; c.beginPath(); c.ellipse(0, 1, 20, 4.2, 0, 0, 6.3); c.fill(); c.fillStyle = ['#e9e4d8', '#d8dfe6', '#eadfce', '#dcd6e0'][i]; c.beginPath(); c.roundRect(-13, -30, 26, 30, [3, 3, 6, 6]); c.fill(); c.stroke(); c.beginPath(); c.arc(13, -17, 8, -1.2, 1.2); c.lineWidth = 3.2; c.stroke(); c.restore(); };
      for (let i = 0; i < 4; i++) mug(NX + 196 + i * 34, i);
      O.plant && 0;
    });
  }
  const shafts = (t, a) => {   // gold light shafts from the window across floor + wall (slow drift, additive)
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const x0 = 70 + i * 120 + Math.sin(t * .2 + i) * 6, g = ctx.createLinearGradient(x0, 400, x0 + 300, 1150); g.addColorStop(0, 'rgba(255,200,120,' + (.20 * a) + ')'); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, 330); ctx.lineTo(x0 + 70, 330); ctx.lineTo(x0 + 520, 1180); ctx.lineTo(x0 + 300, 1180); ctx.closePath(); ctx.fill(); }
    const g = ctx.createRadialGradient(230, 640, 20, 230, 640, 420); g.addColorStop(0, 'rgba(255,205,130,' + (.20 * a) + ')'); g.addColorStop(1, 'rgba(255,205,130,0)'); ctx.fillStyle = g; ctx.fillRect(0, 200, 700, 900); ctx.restore();
  };

  /* ---------- Natee at the desk (S06-3 slump) ---------- */
  const slumpState = t => {
    const s = sst(237.2, 239.2, t), ex = sst(239.6, 241.2, t) * (1 - sst(241.2, 243.2, t)), br = 1 + ex * 1.4, sag = sst(239.6, 242.6, t);
    return nBase(t, Object.assign(N.POSE.typing(t), { dir: .5, lean: lerpf(.09, .36, s) + .04 * sag, pitch: lerpf(2, 8, s) + 3 * sag, headDrop: lerpf(0, 12, s) + 3 * sag, headFwd: lerpf(0, 6, s), headTilt: lerpf(0, .12, s), hN: [lerpf(52, 60, s), lerpf(-154, -133, s)], hF: [lerpf(72, 128, s), lerpf(-154, -134, s)], handN: 'flat', handF: 'flat',
      E: N.exprMix(N.exprMix(N.EXPR.exhausted, N.EXPR.sadStill, .4), N.EXPR.tiredPolite, sst(241, 243.5, t) * .5), look: [.3, .9], breath: br, blink: (t % 3.4) < .14 ? Math.sin((t % 3.4) / .14 * Math.PI) : 0, mouth: 'mm' }));
  };

  /* ---------- lift (cached) ---------- */
  function buildLift(k) {
    return layer(SW, SH, k, c => {
      // interior: brushed steel back wall, floor, ceiling strip; the door opening is on the RIGHT (x 520..820)
      let g = c.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, '#6b7280'); g.addColorStop(.5, '#a8b0bc'); g.addColorStop(1, '#8c94a2'); c.fillStyle = g; c.fillRect(0, 0, SW, GY);
      for (let i = 0; i < 210; i++) { c.fillStyle = 'rgba(255,255,255,' + (.03 + hh(i) * .05) + ')'; c.fillRect(i * 5.2, 0, 1.2, GY); c.fillStyle = 'rgba(30,36,50,' + (.02 + hh(i + 3) * .04) + ')'; c.fillRect(i * 5.2 + 2, 0, 1, GY); }   // brushed grain
      g = c.createLinearGradient(0, GY, 0, SH); g.addColorStop(0, '#5a5f6c'); g.addColorStop(1, '#2e313a'); c.fillStyle = g; c.fillRect(0, GY, SW, SH - GY);
      c.strokeStyle = '#3c414e'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, GY); c.lineTo(SW, GY); c.stroke();
      c.fillStyle = '#d9dde6'; rr(c, 120, 120, 380, 34, 6); c.fill(); c.strokeStyle = OL; c.lineWidth = 2; c.stroke();                           // ceiling light strip (steady)
      c.strokeStyle = 'rgba(40,46,60,.6)'; c.lineWidth = 3; for (const x of [250, 520]) { c.beginPath(); c.moveTo(x, 170); c.lineTo(x, GY); c.stroke(); }  // panel seams
      c.strokeStyle = '#59606e'; c.lineWidth = 12; c.beginPath(); c.moveTo(40, GY - 300); c.lineTo(500, GY - 300); c.stroke(); c.strokeStyle = '#cfd6e2'; c.lineWidth = 6; c.beginPath(); c.moveTo(40, GY - 302); c.lineTo(500, GY - 302); c.stroke();   // hand rail
      for (const x of [60, 480]) { c.fillStyle = '#59606e'; c.fillRect(x - 5, GY - 300, 10, 30); }
      // button panel (left) and floor indicator above the door: icons only (no numerals)
      c.fillStyle = '#2c3140'; rr(c, 64, 420, 64, 150, 8); c.fill(); c.strokeStyle = OL; c.lineWidth = 2; c.stroke();
      for (const [i, up] of [[0, 1], [1, 0]]) { c.fillStyle = '#d7dce6'; c.beginPath(); c.arc(96, 462 + i * 62, 20, 0, 6.3); c.fill(); c.stroke(); c.fillStyle = '#2c3140'; c.beginPath(); if (up) { c.moveTo(96, 452); c.lineTo(106, 470); c.lineTo(86, 470); } else { c.moveTo(96, 536); c.lineTo(106, 518); c.lineTo(86, 518); } c.closePath(); c.fill(); }
      for (let x = 0; x < 520; x += 130) { c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(x + 6, 190, 118, GY - 200); c.strokeStyle = 'rgba(30,36,50,.35)'; c.lineWidth = 2; c.strokeRect(x + 6, 190, 118, GY - 200); c.fillStyle = 'rgba(255,255,255,.10)'; c.fillRect(x + 6, 190, 4, GY - 200); }   // brushed-metal wall panels with bevels
      g = c.createLinearGradient(0, 154, 0, 330); g.addColorStop(0, 'rgba(255,240,205,.32)'); g.addColorStop(1, 'rgba(255,240,205,0)'); c.fillStyle = g; c.fillRect(110, 154, 400, 176);   // light strip spill
      // door frame on the right: lintel + jambs (leaves are drawn per frame)
      c.fillStyle = '#4a505e'; c.fillRect(520, 480, 300, 40); c.fillRect(508, 480, 18, GY - 480); c.fillRect(814, 480, 18, GY - 480);
      c.fillStyle = '#1f2330'; rr(c, 620, 436, 100, 34, 6); c.fill(); c.strokeStyle = OL; c.stroke();
      for (const [ax, up, a] of [[650, 1, .35], [690, 0, 1]]) { c.fillStyle = 'rgba(255,190,90,' + a + ')'; c.beginPath(); if (up) { c.moveTo(ax, 442); c.lineTo(ax + 12, 462); c.lineTo(ax - 12, 462); } else { c.moveTo(ax - 12, 444); c.lineTo(ax + 12, 444); c.lineTo(ax, 464); } c.closePath(); c.fill(); }   // lit floor indicator: down arrow bright                                              // floor indicator housing
    });
  }
  function depth(c, floorTop, hz) {   // shared perspective for the space seen through the door (x 526..814, y 520..GY): side walls, floor, ceiling
    const X0 = 526, X1 = 814, Y0 = 520, cx = 670;
    c.fillStyle = 'rgba(70,56,64,.55)'; c.beginPath(); c.moveTo(X0, Y0); c.lineTo(cx - 74, hz - 66); c.lineTo(cx - 74, floorTop); c.lineTo(X0, GY); c.closePath(); c.fill();   // left wall receding
    c.fillStyle = 'rgba(90,70,70,.35)'; c.beginPath(); c.moveTo(X1, Y0); c.lineTo(cx + 74, hz - 66); c.lineTo(cx + 74, floorTop); c.lineTo(X1, GY); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(60,44,50,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(X0, GY); c.lineTo(cx - 74, floorTop); c.moveTo(X1, GY); c.lineTo(cx + 74, floorTop); c.moveTo(X0, Y0); c.lineTo(cx - 74, hz - 66); c.moveTo(X1, Y0); c.lineTo(cx + 74, hz - 66); c.stroke();   // wall/floor/ceiling edges
    c.strokeStyle = 'rgba(120,90,70,.3)'; c.lineWidth = 2; for (let i = 1; i < 5; i++) { const y = floorTop + (GY - floorTop) * Math.pow(i / 5, 1.8); c.beginPath(); c.moveTo(lerpf(cx - 74, X0, (y - floorTop) / (GY - floorTop)), y); c.lineTo(lerpf(cx + 74, X1, (y - floorTop) / (GY - floorTop)), y); c.stroke(); }   // floor tile lines
  }
  function hallway(c, bright) {   // beyond the lift at the office floor: a window-lit corridor, gold light, soft far end
    c.save(); let g = c.createLinearGradient(0, 520, 0, GY); g.addColorStop(0, '#d9c0a0'); g.addColorStop(.55, '#f3d49c'); g.addColorStop(1, '#c79a64'); c.fillStyle = g; c.fillRect(526, 520, 288, GY - 520);
    const hz = 700, fl = 760; c.fillStyle = '#e8c88c'; c.fillRect(596, hz - 66, 148, fl - hz + 66);                                       // far end wall
    g = c.createRadialGradient(670, hz, 6, 670, hz, 120); g.addColorStop(0, 'rgba(255,246,214,.95)'); g.addColorStop(1, 'rgba(255,230,170,0)'); c.fillStyle = g; c.fillRect(526, 560, 288, 340);   // window glare at the far end
    c.fillStyle = 'rgba(110,86,84,.5)'; c.fillRect(636, hz - 40, 18, fl - hz + 40); c.fillRect(690, hz - 40, 18, fl - hz + 40);       // far doorway frames (blurred shapes)
    depth(c, fl, hz); c.fillStyle = 'rgba(255,226,160,.35)'; c.beginPath(); c.moveTo(560, GY); c.lineTo(640, fl); c.lineTo(700, fl); c.lineTo(790, GY); c.closePath(); c.fill();   // gold floor reflection
    c.fillStyle = 'rgba(255,236,190,.5)'; for (const y of [560, 596]) { c.beginPath(); c.ellipse(670, y, 40 - (y - 560) * .4, 5, 0, 0, 6.3); c.fill(); }   // ceiling lights, dim
    c.restore();
  }
  function lobby(c) {   // ground floor: glass doors + morning gold + street, floor + wall edges
    c.save(); let g = c.createLinearGradient(0, 520, 0, GY); g.addColorStop(0, '#fff0c8'); g.addColorStop(.6, '#ffd89a'); g.addColorStop(1, '#d8a66a'); c.fillStyle = g; c.fillRect(526, 520, 288, GY - 520);
    const hz = 720, fl = 800; c.fillStyle = 'rgba(130,100,70,.3)'; c.fillRect(560, fl - 70, 220, 70); c.fillStyle = 'rgba(70,60,70,.4)'; for (let i = 0; i < 5; i++) c.fillRect(572 + i * 42, fl - 80 - hh(i) * 50, 28, 70 + hh(i) * 50);   // blurred street beyond
    g = c.createRadialGradient(670, hz, 6, 670, hz, 150); g.addColorStop(0, 'rgba(255,248,222,.95)'); g.addColorStop(1, 'rgba(255,232,170,0)'); c.fillStyle = g; c.fillRect(526, 540, 288, 380);
    c.strokeStyle = 'rgba(58,63,78,.8)'; c.lineWidth = 7; c.strokeRect(590, 600, 160, fl - 600); c.beginPath(); c.moveTo(670, 600); c.lineTo(670, fl); c.stroke();      // bright glass doors, far
    depth(c, fl, hz); c.fillStyle = 'rgba(255,230,170,.4)'; c.beginPath(); c.moveTo(556, GY); c.lineTo(626, fl); c.lineTo(714, fl); c.lineTo(790, GY); c.closePath(); c.fill();
    c.restore();
  }
  const leaves = (c, open, over) => {   // two steel leaves of the door at x 526..814; open 0..1 slides them into the wall
    const w = 144, o = open * (w - 10);
    for (const [x0, dir] of [[526, -1], [670, 1]]) { const x = x0 + dir * o; c.save(); c.beginPath(); c.rect(526, 520, 288, GY - 520); c.clip(); const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#9aa3b2'); g.addColorStop(.5, '#cdd4df'); g.addColorStop(1, '#8c95a5'); c.fillStyle = g; c.fillRect(x, 520, w, GY - 520); c.strokeStyle = OL; c.lineWidth = 2.4; c.strokeRect(x, 520, w, GY - 520);
      for (let q = 0; q < 26; q++) { c.fillStyle = 'rgba(255,255,255,' + (.05 + hh(q + x) * .06) + ')'; c.fillRect(x + 4 + q * 5.4, 520, 1.2, GY - 520); }
      c.strokeStyle = 'rgba(40,46,60,.5)'; c.lineWidth = 2; c.strokeRect(x + 14, 560, w - 28, 180); c.strokeRect(x + 14, 770, w - 28, 190); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x + 14, 560, w - 28, 5);
      c.fillStyle = 'rgba(255,214,150,' + (.22 * over) + ')'; c.fillRect(x + 20, 540, 30, GY - 600); c.restore(); }
  };
  function ensure() { if (CA.rs !== RS) { CA.rs = RS; const t0 = performance.now(); CA.off = buildOffice(RS * 1.5); CA.wall = buildWall(RS * 1.3); ST.buildMs = Math.round(performance.now() - t0); } }

  /* ---------- placeholder UI (tokens only; sender column left EMPTY on purpose) ---------- */
  function uiPanel(c, x, y, w, h, o) {
    c.save(); c.translate(x, y); c.fillStyle = '#eef1f6'; c.strokeStyle = OL; c.lineWidth = 3; rr(c, 0, 0, w, h, 12); c.fill(); c.stroke(); c.fillStyle = '#d5dae6'; rr(c, 0, 0, w, 44, [12, 12, 0, 0]); c.fill();
    for (let i = 0; i < 3; i++) { c.fillStyle = ['#d98a8a', '#d9c07a', '#8ac49a'][i]; c.beginPath(); c.arc(22 + i * 22, 22, 6, 0, 6.3); c.fill(); }
    c.font = `700 17px ${FONT}`; c.fillStyle = '#4a5368'; c.textBaseline = 'alphabetic'; c.fillText('ชื่อไฟล์', 24, 82); c.fillText('ผู้ส่ง', w * .42, 82); c.fillText('เวลา', w * .72, 82); c.strokeStyle = '#b8c0d0'; c.lineWidth = 2; c.beginPath(); c.moveTo(14, 94); c.lineTo(w - 14, 94); c.stroke();
    const rows = o.rows || 3; for (let i = 0; i < rows; i++) { const ry = 112 + i * 52, nw = i === 0 && o.fresh ? 1 : 1; c.fillStyle = i === 0 && o.fresh ? 'rgba(120,200,150,.22)' : 'rgba(0,0,0,0)'; c.fillRect(10, ry - 8, w - 20, 46);
      c.fillStyle = '#7d9ac8'; rr(c, 24, ry, 22, 26, 3); c.fill(); c.fillStyle = '#9aa6bd'; rr(c, 58, ry + 6, 60 + hh(i) * 40, 12, 3); c.fill(); rr(c, w * .72, ry + 6, 46 + hh(i + 3) * 30, 12, 3); c.fill();
      c.strokeStyle = '#c4ccdc'; c.lineWidth = 1.6; c.setLineDash([4, 5]); c.beginPath(); c.moveTo(w * .42, ry + 22); c.lineTo(w * .42 + 96, ry + 22); c.stroke(); c.setLineDash([]); }       // sender cell (col 2) = empty dashed line
    // o.ok: confirmation is the toast drawn in shot_ui (real text)
    if (o.btn) { const bx = w * .5 - 120, by = h - 92; c.fillStyle = '#3f6fd6'; rr(c, bx, by, 240, 56, 14); c.fill(); c.strokeStyle = OL; c.stroke(); c.fillStyle = '#fff'; c.font = `700 24px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('อัปโหลด', bx + 120, by + 30); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; }
    c.restore();
  }

  const HEAD = () => [NX + 13, GY - 227];
  const at = (z, hy, dx) => { const h = HEAD(); return { z, cx: h[0] + (dx == null ? 26 : dx), cy: h[1] + (.5 - hy) * 1280 / z }; };

  /* ---------- shots ---------- */
  function drawOffice(t, i, C, nst) {
    begin(C.cx, C.cy, C.z); ctx.drawImage(CA.off, 0, 0, CA.off.width, CA.off.height, 0, 0, SW, SH);
    ctx.save(); ctx.translate(NX, GY); const f = { fw: 1 }; NP.chair()(ctx, f); NP.desk()(ctx, f); ctx.restore();
    if (i === 2) { ctx.save(); ctx.translate(NX + 120, DT); ctx.fillStyle = '#aab1bd'; ctx.strokeStyle = OL; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(70, -2); ctx.lineTo(84, -9); ctx.lineTo(14, -9); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#8c94a2'; ctx.fillRect(0, -2, 70, 4); ctx.strokeRect(0, -2, 70, 4); ctx.restore(); } else { ctx.save(); ctx.translate(NX, GY); NP.laptop()(ctx, f); ctx.restore(); }
    let rig = null; if (nst) rig = N.draw(ctx, NX, GY, 1, nst);
    shafts(t, lerpf(.7, 1, pk(t, 231, 268))); ctx.restore();
    dust(t, 16, 120, 420, 520, 520, .26, 91); return rig;
  }
  function drawLift(t, i, C, mode) {
    begin(C.cx, C.cy, C.z); ctx.drawImage(CA.lift, 0, 0, CA.lift.width, CA.lift.height, 0, 0, SW, SH);
    return C;
  }
  function shot_lift(t, i) {
    const k = pk(t, SHOTS_T[i][0], SHOTS_T[i][1]); const LX = 380, hw = [LX, GY - 311];
    let open = 0, scene = 'hall';
    if (i === 4) open = sst(248.2, 249.6, t); else if (i === 5) open = 0; else { open = t < 259.0 ? 0 : t < 262.0 ? 0 : sst(262.2, 263.8, t); scene = 'lobby'; }
    const z = i === 4 ? 1.55 * (1 + .08 * k) : i === 5 ? 2.6 * (1 + .07 * k) : 1.5 * (1 - .04 * k);
    const C = i === 5 ? { z, cx: LX + 10, cy: hw[1] + (.5 - .42) * 1280 / z } : { z, cx: i === 4 ? 520 : 540, cy: hw[1] + (.5 - .42) * 1280 / z };
    begin(C.cx, C.cy, C.z); ctx.drawImage(CA.lift, 0, 0, CA.lift.width, CA.lift.height, 0, 0, SW, SH);
    if (i !== 5) { ctx.save(); if (scene === 'hall') hallway(ctx); else lobby(ctx); ctx.restore(); leaves(ctx, open, i === 4 ? 1 : 0); }
    const E = i === 5 ? (() => { const kk = OPT.k * sst(255.0, 255.8, t); const e = N.exprMix(N.EXPR.neutral, N.EXPR.happy, kk); e.blush = 0; e.bags = .25; const sm = sst(255.0, 255.8, t); e.m.c += OPT.mb * sm; e.lid = [e.lid[0] * (1 - .9 * sm), e.lid[1]]; e.bl = [e.bl[0] - 1.2 * sm, e.bl[1] * (1 - .6 * sm), e.bl[2]]; e.br = [e.br[0] - 1.2 * sm, e.br[1] * (1 - .6 * sm), e.br[2]]; return e; })()
      : i === 4 ? N.exprMix(N.EXPR.tiredPolite, N.EXPR.neutral, .3 * k) : N.exprMix(N.exprMix(N.EXPR.neutral, N.EXPR.happy, OPT.k * (1 - sst(259, 263, t))), N.EXPR.resolute, .3 * sst(259, 264, t));
    const base = N.POSE[i === 5 ? 'standStill' : 'standBreath'](t);
    const st = nBase(t, Object.assign(base, { dir: i === 5 ? .0 : .55, E, mouth: i === 5 ? undefined : 'mm', look: i === 5 ? [0, .05] : [.7, -.05], breath: 1, blink: (t % 3.6) < .13 ? Math.sin((t % 3.6) / .13 * Math.PI) : 0 }));
        ctx.save(); ctx.fillStyle = 'rgba(20,24,34,.25)'; ctx.beginPath(); ctx.ellipse(LX + 10, GY + 4, 70, 9, 0, 0, 6.3); ctx.fill(); ctx.restore();
    const rig = N.draw(ctx, LX, GY, 1, st);
    // gold light pouring in from the door side, a metal sheen on the wall
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(820, 0, 120, 0); g.addColorStop(0, 'rgba(255,205,130,' + (.34 * (i === 4 ? open : i === 5 ? .35 : .25 + .5 * (open > 0 ? open : 0)) + ')')); g.addColorStop(1, 'rgba(255,205,130,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, SW, GY);
    if (i === 5) { const s2 = ctx.createLinearGradient(0, 0, 700, 900); s2.addColorStop(0, 'rgba(255,255,255,0)'); s2.addColorStop(.45, 'rgba(255,240,215,.13)'); s2.addColorStop(.6, 'rgba(255,255,255,0)'); ctx.fillStyle = s2; ctx.fillRect(0, 0, SW, GY); }
    ctx.restore(); ctx.restore();
    dust(t, 10, 120, 420, 520, 520, .22, 77); ST.rig = rig; ST.cam = C; return rig;
  }
  const cursor = (c, x, y, press) => { c.save(); c.translate(x, y); c.scale(1 - .08 * press, 1 - .08 * press); c.fillStyle = '#fff'; c.strokeStyle = OL; c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 30); c.lineTo(8, 23); c.lineTo(14, 36); c.lineTo(20, 33); c.lineTo(14, 21); c.lineTo(24, 21); c.closePath(); c.fill(); c.stroke(); c.restore(); };
  function shot_ui(t, i) {   // S06-1 upload click / S06-2 new row + tick: panel above, Natee's mouse hand below
    const mv = i === 0 ? sst(231.5, 235.0, t) : 1, cl = i === 0 ? sst(235.30, 235.42, t) * (1 - sst(235.50, 235.62, t)) : 0;
    const hx = NX + 96 + 16 * mv, hy = GY - 154, z = 2.2, C = { z, cx: hx - 20, cy: hy - (.60 - .5) * 1280 / z };
    drawOffice(t, i, C, nBase(t, Object.assign(N.POSE.mouse(t), { dir: .45, hN: [96 + 16 * mv - 2 * cl, -154 + 2 * cl], E: 'resolute', look: [.3, .5], breath: 1, blink: (t % 3.2) < .13 ? Math.sin((t % 3.2) / .13 * Math.PI) : 0, mouth: 'mm' })));
    ctx.save(); { const gg = ctx.createLinearGradient(0, 0, 0, H * .42); gg.addColorStop(0, 'rgba(28,22,38,.5)'); gg.addColorStop(1, 'rgba(28,22,38,0)'); ctx.fillStyle = gg; ctx.fillRect(0, 0, W, H * .42); } ctx.restore();
    ctx.save(); uiPanel(ctx, 50, 50, 620, 440, { rows: i === 0 ? 2 : 3, ok: i === 1, fresh: i === 1, btn: i === 0 });
    const bx = 50 + 310, by = 50 + 440 - 64;
    if (i === 0) { const cxp = lerpf(560, bx, mv), cyp = lerpf(240, by, mv); if (cl > 0) { ctx.fillStyle = 'rgba(255,255,255,' + .3 * cl + ')'; rr(ctx, bx - 120, by - 28, 240, 56, 14); ctx.fill(); } cursor(ctx, cxp, cyp, cl); }
    else { cursor(ctx, bx, by, 0); const tk = sst(235.76, 235.98, t); ctx.globalAlpha = tk; ctx.fillStyle = '#2f8a5a'; rr(ctx, 190, 330, 340, 58, 29); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `700 28px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('อัปโหลดสำเร็จ', 218, 361);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(466, 362); ctx.lineTo(482, 377); ctx.lineTo(512, 343); ctx.stroke(); ctx.textBaseline = 'alphabetic'; }
    ctx.restore(); ST.cam = C; ST.rig = null;
  }
  function shot_boss(t, i) {   // S06-4: folder list with an EMPTY sender column + the head of the team as a flat silhouette
    const C = at(1.4, .5, 200); drawOffice(t, i, C, null);
    ctx.save(); ctx.fillStyle = 'rgba(28,22,38,.58)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.save(); uiPanel(ctx, 60, 180, 600, 420, { rows: 4 });
    const pul = .5 + .5 * Math.sin(t * 2.2); ctx.strokeStyle = 'rgba(240,170,90,' + (.45 + .35 * pul) + ')'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); rr(ctx, 60 + 600 * .42 - 14, 180 + 98, 120, 4 * 52 + 20, 10); ctx.stroke(); ctx.setLineDash([]); ctx.restore();   // empty sender column marked
    const k = pk(t, 244.6, 248.04), nod = Math.sin(clamp01((t - 245.4) / 1.6) * Math.PI) * .08, bx = 150, by = 940;   // silhouette: bust, bottom-left, one slow nod
    ctx.save(); ctx.translate(bx, by); ctx.fillStyle = '#1c2236'; ctx.strokeStyle = '#10141f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-120, 0); ctx.bezierCurveTo(-118, -90, -80, -120, -34, -128); ctx.lineTo(-18, -150); ctx.lineTo(18, -150); ctx.lineTo(34, -128); ctx.bezierCurveTo(80, -120, 118, -90, 120, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(0, -150); ctx.rotate(nod); ctx.beginPath(); ctx.ellipse(0, -44, 38, 46, 0, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.restore(); ctx.restore();
    ST.cam = C; ST.rig = null;
  }
  /* ---------- S06-5 (concept change): the solid concrete wall breaks open — raw, rough; three pulses of debris, never a full collapse ---------- */
  const HOLE = { x: 640, y: GY - 215, rx: 118, ry: 215 }, PULSE = [249.0, 249.9, 250.9];
  const holeOpen = t => .34 * sst(PULSE[0], PULSE[0] + .16, t) + .30 * sst(PULSE[1], PULSE[1] + .16, t) + .36 * sst(PULSE[2], PULSE[2] + .16, t);
  function buildWall(k) {
    return layer(SW, SH, k, c => {
      let g = c.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, '#6a6f78'); g.addColorStop(.55, '#8a8f96'); g.addColorStop(1, '#7a7f87'); c.fillStyle = g; c.fillRect(0, 0, SW, GY);
      for (let i = 0; i < 2800; i++) { const x = hh(i * 3.1) * SW, y = hh(i * 7.7 + 1) * GY, r = 1 + hh(i * 1.9) * 3.4, a = .05 + hh(i * 5.3) * .09; c.fillStyle = hh(i * 2.3) > .5 ? 'rgba(30,34,40,' + a + ')' : 'rgba(205,210,216,' + a * .8 + ')'; c.beginPath(); c.ellipse(x, y, r * 1.6, r, 0, 0, 6.3); c.fill(); }
      c.strokeStyle = 'rgba(40,44,52,.28)'; c.lineWidth = 2; for (const y of [300, 640]) { c.beginPath(); c.moveTo(0, y); c.lineTo(SW, y + 4); c.stroke(); } for (const x of [180, 520, 900, 1260]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 3, GY); c.stroke(); }
      for (const [x, y, w, h] of [[430, 120, 36, 520], [820, 260, 28, 380], [260, 600, 90, 60]]) { g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(36,40,46,0)'); g.addColorStop(.3, 'rgba(36,40,46,.20)'); g.addColorStop(1, 'rgba(36,40,46,0)'); c.fillStyle = g; c.fillRect(x, y, w, h); }
      g = c.createLinearGradient(0, GY, 0, SH); g.addColorStop(0, '#5a5e66'); g.addColorStop(1, '#33363e'); c.fillStyle = g; c.fillRect(0, GY, SW, SH - GY); c.fillStyle = '#4a4e57'; c.fillRect(0, GY - 14, SW, 14); c.strokeStyle = '#2f323a'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, GY); c.lineTo(SW, GY); c.stroke();
    });
  }
  const holePath = (c, o) => { const n = 22; c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, R = .8 + .32 * hh(i * 3.3 + 2), d = hh(i * 7.1) * .3, f = sst(d, d + .5, o); const x = HOLE.x + Math.cos(a) * HOLE.rx * R * f, y = Math.min(GY, HOLE.y + Math.sin(a) * HOLE.ry * R * f); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); };
  function drawHoleView(c, t, o) {   // what lies beyond: pre-dawn gold horizon, soft far skyline, sun glow; clipped to the broken opening
    c.save(); holePath(c, o); c.clip();
    let g = c.createLinearGradient(0, HOLE.y - HOLE.ry, 0, GY); g.addColorStop(0, '#d98f58'); g.addColorStop(.55, '#f3bf7c'); g.addColorStop(1, '#f6d092'); c.fillStyle = g; c.fillRect(HOLE.x - 200, HOLE.y - 280, 400, 560);
    c.fillStyle = 'rgba(96,66,78,.62)'; for (let i = 0; i < 8; i++) { const bw = 24 + hh(i) * 30, bh = 40 + hh(i + 4) * 90; c.fillRect(HOLE.x - 190 + i * 48, GY - 90 - bh, bw, bh); }
    g = c.createRadialGradient(HOLE.x + 20, HOLE.y + 90, 4, HOLE.x + 20, HOLE.y + 90, 120); g.addColorStop(0, 'rgba(255,244,214,.9)'); g.addColorStop(1, 'rgba(255,225,160,0)'); c.fillStyle = g; c.fillRect(HOLE.x - 200, HOLE.y - 280, 400, 560); c.restore();
  }
  const CHUNKS = Array.from({ length: 24 }, (_, i) => ({ p: Math.floor(i / 8), a: hh(i * 2.7) * 6.28, r: .85 + hh(i * 4.1) * .2, vx: (hh(i * 5.9) - .15) * 90, w: 22 + hh(i * 8.3) * 44, rot: hh(i * 9.7) * 6, sp: (hh(i * 1.3) - .5) * 6, lx: 520 + hh(i * 6.1) * 270 }));
  function drawChunk(c, x, y, w, rot, lit) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = lit ? '#a29a92' : '#8d8780'; c.strokeStyle = '#2a2433'; c.lineWidth = 2; c.beginPath(); c.moveTo(-w * .5, w * .1); c.lineTo(-w * .2, -w * .45); c.lineTo(w * .35, -w * .35); c.lineTo(w * .55, w * .15); c.lineTo(w * .1, w * .4); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,214,150,.35)'; c.fillRect(-w * .2, -w * .42, w * .5, 3); c.restore(); }
  function wallScene(t, o) {   // everything of the wall + hole + debris + dust in world coords (call inside begin())
    ctx.drawImage(CA.wall, 0, 0, CA.wall.width, CA.wall.height, 0, 0, SW, SH);
    if (o > .01) {
      drawHoleView(ctx, t, o);
      ctx.save(); holePath(ctx, o); ctx.lineJoin = 'round'; ctx.strokeStyle = '#3d3a40'; ctx.lineWidth = 34; ctx.stroke(); ctx.strokeStyle = '#8f877e'; ctx.lineWidth = 16; ctx.stroke(); ctx.strokeStyle = '#2a2433'; ctx.lineWidth = 3.4; ctx.stroke(); ctx.restore();
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + .2, R = 1.05, sx = HOLE.x + Math.cos(a) * HOLE.rx * R, sy = Math.min(GY - 10, HOLE.y + Math.sin(a) * HOLE.ry * R), f = sst(.2, .9, o); ctx.save(); ctx.strokeStyle = 'rgba(34,32,40,.7)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(sx, sy); let px = sx, py = sy; for (let q = 1; q <= 4; q++) { px += Math.cos(a + (hh(i * 7 + q) - .5) * 1.1) * 24 * f; py = Math.min(GY - 6, py + Math.sin(a + (hh(i * 5 + q) - .5) * 1.1) * 24 * f); ctx.lineTo(px, py); } ctx.stroke(); ctx.restore(); }   // fracture lines in the wall around the opening
      if (o > .45) for (let i = 0; i < 7; i++) { const a = (.5 + i) / 7 * 6.28 + .3, R = .86 + .2 * hh(i * 3.3 + 2), len = 70 + hh(i + 12) * 90, ex = HOLE.x + Math.cos(a) * HOLE.rx * R, ey = Math.min(GY - 20, HOLE.y + Math.sin(a) * HOLE.ry * R), ang = a + 3.14 + (hh(i + 3) - .5) * .7; const al = sst(.45, .8, o); ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = '#2a2433'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + Math.cos(ang) * len * .6, ey + Math.sin(ang) * len * .6); ctx.lineTo(ex + Math.cos(ang + .5) * len, ey + Math.sin(ang + .5) * len); ctx.stroke(); ctx.strokeStyle = '#8a766a'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }   // bent rebar stubs
    }
    for (const ch of CHUNKS) {   // chunks fall from the rim in three pulses, land away from Natee, then rest
      const t0 = PULSE[ch.p] + .05; if (t < t0) continue; const sx = HOLE.x + Math.cos(ch.a) * HOLE.rx * ch.r, sy = Math.min(GY - 30, HOLE.y + Math.sin(ch.a) * HOLE.ry * ch.r), tau = t - t0, gr = 1500;
      const fy = GY - 6 - ch.w * .3, tl = Math.sqrt(Math.max(0, 2 * (fy - sy) / gr)), tt = Math.min(tau, tl), x = Math.max(ch.lx - 60, sx + ch.vx * tt), y = sy + .5 * gr * tt * tt, land = tau >= tl; drawChunk(ctx, land ? x + (hh(ch.a) - .5) * 0 : x, land ? fy : y, ch.w, ch.rot + ch.sp * Math.min(tau, tl), true);
    }
    // dust: soft puffs rise from each pulse, fade slowly (lit gold from the opening)
    for (let p = 0; p < 3; p++) { const tau = t - PULSE[p]; if (tau < 0 || tau > 5.5) continue; for (let i = 0; i < 9; i++) { const sd = p * 9 + i, rise = tau * (14 + hh(sd) * 22), spread = 30 + tau * (24 + hh(sd + 5) * 30), x = HOLE.x + (hh(sd + 2) - .5) * 220 - tau * 10 * hh(sd + 7) * 4, y = GY - 80 - hh(sd + 9) * 280 - rise, r = 36 + spread * .9, a = .26 * Math.min(1, tau / .25) * (1 - sst(1.2, 5.4, tau)); const g = ctx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, 'rgba(196,172,140,' + a * 1.5 + ')'); g.addColorStop(1, 'rgba(196,172,140,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fill(); } }
  }
  function shot_wall(t, i) {
    const o = holeOpen(t), k = pk(t, SHOTS_T[i][0], SHOTS_T[i][1]), LX = 380, hw = [LX, GY - 311], z = 1.5 * (1 + .04 * k);
    const sh = Math.max(0, 1 - (t - PULSE[0]) / .35) * (t >= PULSE[0] ? 1 : 0) * 3 + Math.max(0, 1 - (t - PULSE[1]) / .3) * (t >= PULSE[1] ? 1 : 0) * 2 + Math.max(0, 1 - (t - PULSE[2]) / .3) * (t >= PULSE[2] ? 1 : 0) * 2.5;
    const C = { z, cx: 560 + Math.sin(t * 37) * sh * .6, cy: hw[1] + (.5 - .42) * 1280 / z + Math.cos(t * 29) * sh * .6 };
    begin(C.cx, C.cy, C.z); wallScene(t, o);
    const look = sst(249.5, 250.2, t), E = N.exprMix(N.exprMix(N.EXPR.tiredPolite, N.EXPR.neutral, .3 + .5 * look), N.EXPR.shock, .1 * sst(248.9, 249.1, t) * (1 - sst(249.6, 250.4, t)));
    const st = nBase(t, Object.assign(N.POSE.standBreath(t), { dir: .55, E, mouth: 'mm', look: [lerpf(.1, .8, look), lerpf(0, -.12, look)], breath: 1, blink: (t % 3.6) < .13 ? Math.sin((t % 3.6) / .13 * Math.PI) : 0 }));
    ctx.save(); ctx.fillStyle = 'rgba(20,24,34,.25)'; ctx.beginPath(); ctx.ellipse(LX + 10, GY + 4, 70, 9, 0, 0, 6.3); ctx.fill(); ctx.restore();
    const rig = N.draw(ctx, LX, GY, 1, st);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; let g = ctx.createLinearGradient(HOLE.x, 0, 120, 0); g.addColorStop(0, 'rgba(255,205,130,' + .2 * Math.min(1, o * 1.4) + ')'); g.addColorStop(1, 'rgba(255,205,130,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, SW, GY);
    g = ctx.createLinearGradient(HOLE.x, GY - 40, HOLE.x - 560, GY + 20); g.addColorStop(0, 'rgba(255,215,150,' + .2 * Math.min(1, o * 1.3) + ')'); g.addColorStop(1, 'rgba(255,215,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(HOLE.x - 90, GY - 30); ctx.lineTo(HOLE.x + 120, GY - 30); ctx.lineTo(HOLE.x - 200, GY + 120); ctx.lineTo(HOLE.x - 700, GY + 60); ctx.closePath(); ctx.fill();   // gold spill on the floor
    ctx.restore(); ctx.restore(); dust(t, 12, 120, 420, 520, 520, .2, 61); ST.rig = rig; ST.cam = C; return rig;
  }
  function shot_smile(t, i) {   // S06-6: quiet small smile facing the opening; gold light on the face; no reflection, no second Natee
    const LX = 380, hw = [LX, GY - 311], z = 2.2, C = { z, cx: 480, cy: hw[1] + (.5 - .42) * 1280 / z };
    begin(C.cx, C.cy, C.z); wallScene(t, 1);
    const sm = sst(255.0, 255.8, t), kk = OPT.k * sm, e = N.exprMix(N.EXPR.neutral, N.EXPR.happy, kk); e.blush = 0; e.bags = .25; e.m.c += OPT.mb * sm; e.lid = [e.lid[0] * (1 - .9 * sm), e.lid[1]]; e.bl = [e.bl[0] - 1.2 * sm, e.bl[1] * (1 - .6 * sm), e.bl[2]]; e.br = [e.br[0] - 1.2 * sm, e.br[1] * (1 - .6 * sm), e.br[2]];
    const st = nBase(t, Object.assign(N.POSE.standStill(t), { dir: .55, E: e, mouth: undefined, look: [.7, -.08], breath: 1, blink: (t % 3.6) < .13 ? Math.sin((t % 3.6) / .13 * Math.PI) : 0 }));
    const rig = N.draw(ctx, LX, GY, 1, st);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(HOLE.x, 0, 200, 0); g.addColorStop(0, 'rgba(255,205,130,.26)'); g.addColorStop(1, 'rgba(255,205,130,.04)'); ctx.fillStyle = g; ctx.fillRect(0, 0, SW, GY); ctx.restore();
    ctx.restore(); dust(t, 10, 120, 420, 520, 520, .22, 77); ST.rig = rig; ST.cam = C; return rig;
  }
  function silSprite() {   // Natee from the real module (standBreath pose), flattened to one colour
    if (CA.sil && CA.silRs === RS) return CA.sil; const k = RS * 1.3, cv = document.createElement('canvas'); cv.width = Math.ceil(420 * k); cv.height = Math.ceil(560 * k); const c = cv.getContext('2d'); c.scale(k, k); c.translate(210, 500);
    N.draw(c, 0, 0, 1, nBase(.4, Object.assign(N.POSE.standBreath(.4), { dir: .55, E: N.EXPR.neutral, mouth: 'mm', look: [.5, 0], breath: 1, blink: 0 })));
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#241c2c'; c.fillRect(0, 0, cv.width, cv.height); CA.sil = cv; CA.silRs = RS; return cv;
  }
  function shot_exit(t, i) {   // S06-7: Natee stands still at the opening (real module, standBreath, 3/4), slow breath, gold light on face/shoulder, floating dust, slow push-in; closes on gold light (no flicker)
    const k = pk(t, SHOTS_T[i][0], SHOTS_T[i][1]), LX = 380, hw = [LX, GY - 311], z = 2.0 * (1 + .065 * k), C = { z, cx: 455, cy: hw[1] + (.5 - .42) * 1280 / z };
    begin(C.cx, C.cy, C.z); wallScene(t, 1);
    const E = N.exprMix(N.exprMix(N.EXPR.neutral, N.EXPR.happy, OPT.k * (1 - sst(259, 263, t))), N.EXPR.resolute, .3 * sst(259, 264, t));
    const st = nBase(t, Object.assign(N.POSE.standBreath(t), { dir: .55, E, mouth: 'mm', look: [.7, -.05], breath: 1, blink: (t % 4.2) < .14 ? Math.sin((t % 4.2) / .14 * Math.PI) : 0 }));
    const rig = N.draw(ctx, LX, GY, 1, st);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(HOLE.x, 0, 220, 0); g.addColorStop(0, 'rgba(255,205,130,.34)'); g.addColorStop(1, 'rgba(255,205,130,.06)'); ctx.fillStyle = g; ctx.fillRect(0, 0, SW, GY);   // gold on face and shoulder
    for (let q = 0; q < 26; q++) { const ph = hh(q * 3.7), x = 300 + hh(q * 1.9) * 420 + Math.sin(t * .3 + q) * 14, y = GY - 80 - ((hh(q * 5.3) * 420 + t * (6 + 8 * ph)) % 420), a = .5 * Math.sin(((y - (GY - 500)) / 420) * 3.14159) * (.3 + .7 * hh(q)); ctx.fillStyle = 'rgba(255,236,190,' + Math.max(0, a) + ')'; ctx.beginPath(); ctx.arc(x, y, 1.6 + 2.2 * ph, 0, 6.3); ctx.fill(); }   // dust drifting in the light
    ctx.restore(); ctx.restore();
    const fl = sst(265.4, 267.9, t); if (fl > 0) { ctx.save(); ctx.fillStyle = 'rgba(255,226,160,' + fl + ')'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    ST.rig = rig; ST.cam = C; return rig;
  }
  function draw(t, i) {
    ensure(); ST.t = t; ST.shot = i + 1;
    if (i === 2) { const C = at(1.9 * (1 + .05 * pk(t, 236.91, 244.6)), .46); const rig = drawOffice(t, i, C, slumpState(t)); ST.rig = rig; ST.cam = C; return; }
    if (i === 4) return shot_wall(t, i);
    if (i === 5) return shot_smile(t, i);
    if (i === 6) return shot_exit(t, i);
    if (i === 3) return shot_boss(t, i);
    return shot_ui(t, i);
  }
  return { draw, SHOTS_T, ST, OPT, NX, GY };
})();
window.S06E2 = S06E2;
