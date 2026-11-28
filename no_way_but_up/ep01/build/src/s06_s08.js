/* =====================================================================
   NO WAY BUT UP EP.01 — S06 "NOTHING LEFT" (96.60–120.60, Muted Grey) + S08 "ONE MORE CHANCE" (142.60–164.60, Soft Warm) · stage s68_1
   Shots approved by the user 2026-11-27 (answers 1–8 = option ก). Cuts in the middle of silences, 0.3 s dissolve (engine cutHalf7),
   push-in 6.5 % per shot. Looks: LOOKS rows patched by build_s68_stage1.py.
   Character: locked NATEE6B (v6b) + NATEE_PROPS6B, drawn as-is. Engine helpers only (W, H, RS, ctx, camera, clamp, lerp, ss, hash, mouthAt).
   New location: Natee's rented room (one background, two light modes 'rain' / 'morning'; reusable for S09).
   Layout (world x, ground GY): door 24–128 (back wall, far left) · shoe cabinet beside it · single bed · window + desk on the right.
   S06: Natee walks in (walkBox), puts the box on the cabinet, stands in the room, walks to the window, phone (rent notification), call, N12, N13.
   S08: days later (light only), seated at the desk (chair + desk + laptop as in S01), opens the laptop, types one-handed (S01 set-up),
        mouse, click, confirmation. Screens show icons and blank bars only (no text).
   ===================================================================== */
const S68 = (() => {
  const N = window.NATEE6B, NP = window.NATEE_PROPS6B;
  const GY = 1000, S = 1.3, OL = '#1c2232';
  const DOOR = { x0: 24, x1: 128, y0: 430 };
  const NB_X = 205;                       // where Natee stands to put the box down
  const MID_X = 420, WIN_X = 560;         // middle of the room / by the window
  const SEAT_X = 610;                     // desk chair (S08 seated, faces right = toward the desk)
  const WIN = { x0: 640, x1: 860, y0: 250, y1: 560 };
  const BED = { x0: 335, x1: 565 };
  const LAP_DX = 38, TYPE_HN = [70, -150];  // S01 (s01_2/3) typing set-up: laptop 38 units forward, near wrist on the keys, far hand on the lap
  const PUSH = .065;
  const T6 = { door: [96.6, 97.0], w1: [96.75, 98.9], place: [99.45, 100.55], rel: 100.6, back: [100.65, 101.3], w2: [101.95, 103.35], look: [103.5, 104.4],
               w3: [104.55, 105.75], notif: 107.4, ear: [109.25, 109.75], hang: [110.95, 111.45], down: [111.6, 112.2], win: [118.0, 118.8] };
  const T8 = { reach: [145.35, 145.75], lift: [145.75, 146.15], open: [145.75, 146.55], toKeys: [146.15, 146.8], typeOn: [146.8, 147.0], typeOff: [151.6, 152.4],
               toMouse: [155.6, 156.2], click: [160.85, 161.05], done: [162.5, 162.9] };
  let INIT = false;

  const blinkK = (t, seed) => { const per = 3.2 + hash(seed) * 1.5, ph = (t + hash(seed * 7.1) * per) % per; return ph < .07 ? ph / .07 : ph < .15 ? 1 - (ph - .07) / .08 : 0; };
  const mouthKey = (t, spk) => { const m = mouthAt(t, spk); return m < .1 ? null : m < .32 ? 'ou' : m < .6 ? 'oh' : 'ah'; };   // 'ee' (teeth) never used
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const L2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const bump = (a, b, t) => ss(a, (a + b) / 2, t) * (1 - ss((a + b) / 2, b, t));

  /* ---------- reference wrists from the locked poses (absolute, forward-positive, fw = 1) ---------- */
  const R_STAND = N.rig(N.POSE.stand(.4)), R_SIT = N.rig(N.POSE.sitChair(.4)), R_MOUSE = N.rig(N.POSE.mouse(.4));
  const STAND_W = { N: R_STAND.wrN.slice(), F: R_STAND.wrF.slice() }, SIT_W = { N: R_SIT.wrN.slice(), F: R_SIT.wrF.slice() };
  const BOX_CARRY = { N: [20, -198], F: [60, -198] }, BOX_PLACE = { N: [44, -150], F: [76, -150] };   // walkBox hands (module) -> on the cabinet (reach-limited by the rig)
  const MOUSE_T = N.POSE.mouse(.4).hN;                         // module mouse pose near-hand target [96,-154]
  const MOUSE_WR = R_MOUSE.wrN.slice();                        // where the rig actually puts that wrist (reach limit)
  const MOUSE_X = MOUSE_WR[0] + 8;                             // mouse prop centre placed under the reach-limited hand (module prop centre = 96)
  // box on the cabinet = the box as held at the release frame (computed once from the rig)
  const placeSt = () => ({ t: T6.rel, fw: 1, dir: .5, fN: [-8, -10], fF: [9, -10], lean: .18, hN: BOX_PLACE.N, hF: BOX_PLACE.F, hair: 'A' });
  const R_PLACE = N.rig(placeSt());
  const BOX_W = { N: R_PLACE.wrN.slice(), F: R_PLACE.wrF.slice() };
  const CAB_TOP = GY + Math.min(BOX_W.N[1], BOX_W.F[1]) * S;    // cabinet top = box bottom at release
  const BOX_CX = NB_X + (BOX_W.N[0] + BOX_W.F[0]) / 2 * S;
  const CAB = { x0: BOX_CX - 62, x1: BOX_CX + 62 };

  /* ---------- background: rented room (static, cached once per RS and mode at 2x for push-in headroom) ---------- */
  const BG = { rs: 0, mode: '', c: null, x0: -120, y0: -80, w: 1120, h: 1500, k: 2 };
  function buildBG(mode) {
    const k = BG.k * RS, c = document.createElement('canvas'); c.width = Math.ceil(BG.w * k); c.height = Math.ceil(BG.h * k);
    const x = c.getContext('2d'); x.scale(k, k); x.translate(-BG.x0, -BG.y0); x.lineJoin = 'round'; x.lineCap = 'round';
    const X0 = BG.x0, X1 = BG.x0 + BG.w, warm = mode === 'morning';
    // wall (plain painted plaster)
    let g = x.createLinearGradient(0, -80, 0, GY); g.addColorStop(0, warm ? '#a49c90' : '#8b8a87'); g.addColorStop(.7, warm ? '#b5ac9e' : '#9a9995'); g.addColorStop(1, warm ? '#a8a092' : '#8e8d89');
    x.fillStyle = g; x.fillRect(X0, BG.y0, BG.w, GY - BG.y0);
    // light from the window
    g = x.createRadialGradient((WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, 30, (WIN.x0 + WIN.x1) / 2, 480, 620);
    g.addColorStop(0, warm ? 'rgba(255,226,180,.42)' : 'rgba(200,206,214,.30)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(X0, BG.y0, BG.w, GY - BG.y0);
    // stain patches + a crack line (cheap rented room), skirting
    x.fillStyle = 'rgba(70,64,56,.08)'; for (const [ex, ey, rx, ry] of [[190, 230, 60, 26], [470, 170, 80, 22], [930, 300, 50, 40]]) { x.beginPath(); x.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2); x.fill(); }
    x.strokeStyle = 'rgba(60,56,50,.28)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(300, 110); x.lineTo(312, 150); x.lineTo(306, 176); x.lineTo(318, 214); x.stroke();
    x.fillStyle = '#6c665d'; x.fillRect(X0, GY - 16, BG.w, 16);
    // floor (worn wooden boards)
    g = x.createLinearGradient(0, GY, 0, BG.y0 + BG.h); g.addColorStop(0, warm ? '#7c6450' : '#615448'); g.addColorStop(1, warm ? '#5d4a3a' : '#463c34'); x.fillStyle = g; x.fillRect(X0, GY, BG.w, BG.y0 + BG.h - GY);
    x.strokeStyle = 'rgba(30,22,16,.35)'; x.lineWidth = 2; for (let py = GY + 26, i = 0; py < BG.y0 + BG.h; py += 30 + i * 9, i++) { x.beginPath(); x.moveTo(X0, py); x.lineTo(X1, py); x.stroke(); }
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
    if (warm) { g.addColorStop(0, '#f3dcb6'); g.addColorStop(1, '#e7c9a0'); } else { g.addColorStop(0, '#6f7680'); g.addColorStop(1, '#5a616b'); }
    x.fillStyle = g; x.fillRect(WIN.x0, WIN.y0, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0);
    x.fillStyle = warm ? 'rgba(170,140,112,.55)' : 'rgba(52,58,66,.7)';   // neighbouring buildings (plain blocks)
    for (const [bx, bw, bh] of [[WIN.x0 + 6, 60, 120], [WIN.x0 + 72, 48, 170], [WIN.x0 + 126, 52, 96], [WIN.x0 + 184, 34, 140]]) x.fillRect(bx, WIN.y1 - bh, bw, bh);
    x.strokeStyle = '#5e574d'; x.lineWidth = 12; x.strokeRect(WIN.x0, WIN.y0, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0);
    x.lineWidth = 7; x.beginPath(); x.moveTo((WIN.x0 + WIN.x1) / 2, WIN.y0); x.lineTo((WIN.x0 + WIN.x1) / 2, WIN.y1); x.stroke();
    x.fillStyle = '#6a6256'; x.fillRect(WIN.x0 - 14, WIN.y1 + 4, WIN.x1 - WIN.x0 + 28, 10);   // sill
    // floor shadows (bed, cabinet, desk)
    x.fillStyle = 'rgba(20,16,12,.28)'; for (const [cx, rx] of [[(BED.x0 + BED.x1) / 2, (BED.x1 - BED.x0) / 2 + 14], [(CAB.x0 + CAB.x1) / 2, 70], [SEAT_X + 125, 110]]) { x.beginPath(); x.ellipse(cx, GY + 5, rx, 9, 0, 0, Math.PI * 2); x.fill(); }
    BG.c = c; BG.rs = RS; BG.mode = mode;
  }
  function drawBG(mode) { if (BG.rs !== RS || BG.mode !== mode || !BG.c) buildBG(mode); ctx.drawImage(BG.c, BG.x0, BG.y0, BG.w, BG.h); }
  // rain on the window (S06): streaks drawn per frame, clipped to the glass
  function rain(t) {
    ctx.save(); ctx.beginPath(); ctx.rect(WIN.x0 + 6, WIN.y0 + 6, WIN.x1 - WIN.x0 - 12, WIN.y1 - WIN.y0 - 12); ctx.clip();
    ctx.strokeStyle = 'rgba(200,208,218,.38)'; ctx.lineWidth = 1.6; ctx.beginPath();
    const hgt = WIN.y1 - WIN.y0 + 80;
    for (let i = 0; i < 44; i++) { const sx = WIN.x0 + hash(i * 3.1) * (WIN.x1 - WIN.x0), sp = 620 + hash(i * 5.7) * 380, len = 26 + hash(i * 9.3) * 30, y = WIN.y0 - 40 + ((t * sp + hash(i * 1.7) * hgt) % hgt);
      ctx.moveTo(sx, y); ctx.lineTo(sx - len * .12, y + len); }
    ctx.stroke(); ctx.restore();
  }

  /* ---------- door leaf (opens at the start of S06, stays ajar; closed in S08) ---------- */
  function doorLeaf(open) {
    const w = DOOR.x1 - DOOR.x0, lw = w * (1 - open * .82), h = GY - 16 - DOOR.y0;
    ctx.save(); ctx.fillStyle = '#857766'; ctx.strokeStyle = OL; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(DOOR.x0, DOOR.y0); ctx.lineTo(DOOR.x0 + lw, DOOR.y0 + open * 14); ctx.lineTo(DOOR.x0 + lw, GY - 16 - open * 14); ctx.lineTo(DOOR.x0, GY - 16); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d6cdbd'; ctx.beginPath(); ctx.arc(DOOR.x0 + lw - 12, DOOR.y0 + h * .52, 4, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }

  /* ---------- laptop: the module prop when open (k = 1); closed / opening lid drawn with the same base geometry ---------- */
  function laptopK(k) { return (c, s) => {
    if (k >= 1) { c.save(); c.translate(s.fw * LAP_DX, 0); NP.laptop()(c, s); c.restore(); return; }
    c.save(); const f = s.fw; c.translate(f * (34 + LAP_DX), -142); c.scale(f, 1); c.lineJoin = 'round'; c.lineWidth = 2.4; c.strokeStyle = OL;
    // base (same coordinates as NATEE_PROPS6B.laptop)
    c.fillStyle = '#c4cad3'; c.beginPath(); c.moveTo(0, -2); c.lineTo(64, -2); c.lineTo(82, -10); c.lineTo(18, -10); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#aab1bd'; c.beginPath(); c.moveTo(0, -2); c.lineTo(64, -2); c.lineTo(64, 2.6); c.lineTo(0, 2.6); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#8c94a2'; c.beginPath(); c.moveTo(64, -2); c.lineTo(82, -10); c.lineTo(82, -5.4); c.lineTo(64, 2.6); c.closePath(); c.fill(); c.stroke();
    // lid: hinge from the deck's back edge to the open hinge line; top edge from the deck front (closed) up to the open screen top
    const h0 = [lerp(18, 10, k), lerp(-12, -6, k)], h1 = [lerp(82, 66, k), lerp(-12, -6, k)];
    const a = Math.min(1, k * 1.15), t0 = [lerp(0, 22, a), lerp(-5, -68, a)], t1 = [lerp(64, 76, a), lerp(-5, -68, a)];
    c.fillStyle = '#9aa3b0'; c.beginPath(); c.moveTo(h0[0], h0[1]); c.lineTo(h1[0], h1[1]); c.lineTo(t1[0], t1[1]); c.lineTo(t0[0], t0[1]); c.closePath(); c.fill(); c.stroke();
    if (a > .3) { const on = ss(.3, 1, a); c.globalAlpha = on; c.fillStyle = '#1f2430'; const i0 = L2(h0, t0, .06), i1 = L2(h1, t1, .06), j0 = L2(h0, t0, .95), j1 = L2(h1, t1, .95);
      c.beginPath(); c.moveTo(i0[0] + 3, i0[1]); c.lineTo(i1[0] - 3, i1[1]); c.lineTo(j1[0] - 3, j1[1]); c.lineTo(j0[0] + 3, j0[1]); c.closePath(); c.fill(); c.globalAlpha = 1; }
    c.restore(); }; }
  // screen content (inside the module laptop's inner screen quad), unit square, v down: 'job' (blank bars, scroll) or 'done' (check mark). No text.
  function screenPage(mode, scroll, doneK) { return (c, s) => {
    c.save(); const f = s.fw; c.translate(f * (34 + LAP_DX), -142); c.scale(f, 1);
    c.beginPath(); c.moveTo(16.5, -11); c.lineTo(61, -11); c.lineTo(69.5, -62.5); c.lineTo(26.8, -62.5); c.closePath(); c.clip();
    c.transform(42.7, 0, -10.3, 51.5, 26.8, -62.5);   // (u, v) -> screen quad (top-left origin)
    c.fillStyle = '#eef0f2'; c.fillRect(-.3, 0, 1.6, 1);
    if (mode === 'job' || doneK < 1) {
      c.save(); c.globalAlpha = 1 - doneK; c.translate(0, -scroll);
      c.fillStyle = '#5b7fa8'; c.fillRect(-.3, 0, 1.6, .1);                              // top bar
      c.fillStyle = '#d7dce3'; c.fillRect(.08, .16, .2, .17);                            // logo block
      c.fillStyle = '#9aa3b0'; c.fillRect(.34, .18, .5, .05); c.fillRect(.34, .27, .32, .035);
      c.fillStyle = '#c3c9d2'; for (let i = 0; i < 9; i++) c.fillRect(.08, .42 + i * .075, i % 3 === 2 ? .5 : .82, .03);
      c.fillStyle = '#4f8f6a'; c.fillRect(.56, 1.12, .34, .09);                           // send button (blank)
      c.restore();
    }
    if (mode === 'done' && doneK > 0) {
      c.save(); c.globalAlpha = doneK; c.translate(.5, .5); const sc = lerp(.7, 1, doneK); c.scale(sc * .8, sc);
      c.fillStyle = '#5aa37a'; c.beginPath(); c.arc(0, 0, .2, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#ffffff'; c.lineWidth = .05; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-.09, .0); c.lineTo(-.02, .07); c.lineTo(.1, -.07); c.stroke(); c.restore();
    }
    c.restore(); }; }
  const mouseP = () => (c, s) => { c.save(); c.translate(s.fw * (MOUSE_X - 96), 0); NP.mouse()(c, s); c.restore(); };   // module mouse prop, moved under the reachable hand
  // rent notification on the phone screen (S06 shot 5): slides in at T6.notif; icon (house) + two blank bars, no text
  const notif = k => (c, s) => {
    const w = s.wrN, el = s.elN, d = Math.hypot(w[0] - el[0], w[1] - el[1]) || 1, u = [(w[0] - el[0]) / d, (w[1] - el[1]) / d];
    const p = [w[0] + u[0] * 13, w[1] + u[1] * 13];   // same anchor as NATEE_PROPS6B.phone('N') (hold offset [13, 0])
    c.save(); c.translate(p[0], p[1]); c.rotate(-.12 * s.fw); rr(c, -6.5, -15.5, 13, 29, 2); c.clip();
    c.translate(0, lerp(-9, 0, k)); c.fillStyle = '#e8ebef'; rr(c, -5.6, -14.6, 11.2, 7.4, 1.4); c.fill();
    c.fillStyle = '#c0553f'; c.beginPath(); c.moveTo(-4.6, -11); c.lineTo(-2.9, -12.8); c.lineTo(-1.2, -11); c.lineTo(-1.2, -9.1); c.lineTo(-4.6, -9.1); c.closePath(); c.fill();   // house icon
    c.fillStyle = '#9aa3b0'; c.fillRect(.0, -12.6, 4.4, 1.1); c.fillRect(.0, -10.4, 3.0, 1.0); c.restore(); };

  /* ---------- expressions ---------- */
  const N6_EX = [[0, 'exhausted'], [101.0, 'sadStill'], [108.4, 'hesitate'], [111.1, 'sadStill'], [112.0, 'exhausted'], [115.3, 'sadStill']];
  const N8_EX = [[0, 'hesitate'], [145.4, 'neutral'], [151.3, 'doubt'], [154.2, 'hesitate'], [156.9, 'resolute']];
  const nExpr = (t, L) => { const E = N.EXPR; let i = 0; while (i + 1 < L.length && t >= L[i + 1][0]) i++; const cur = L[i][1], prev = i ? L[i - 1][1] : cur, k = i ? ss(L[i][0], L[i][0] + .3, t) : 1;
    return k >= 1 ? (E[cur] ? cur : 'neutral') : N.exprMix(E[prev] || E.neutral, E[cur] || E.neutral, k); };

  /* ---------- walking helper: constant speed, stride eases to 0 over the last 0.3 s ---------- */
  function walkSt(t, seg, x0, x1, stride, extra) {
    const u = clamp((t - seg[0]) / (seg[1] - seg[0])), dist = Math.abs(x1 - x0), cyc = Math.max(.5, Math.round(dist / 111 * 2) / 2);
    return { x: lerp(x0, x1, u), st: Object.assign({ t, walk: 1, ph: (u * cyc) % 1, stride: stride * (1 - ss(seg[1] - .3, seg[1], t)), lean: .02, fw: 1, dir: .6, hair: 'A' }, extra || {}) };
  }
  const standSt = t => ({ t, fw: 1, dir: .55, fN: [-8, -10], fF: [9, -10], lean: .02, hair: 'A' });

  /* ---------- Natee S06 ---------- */
  function natee6(t) {
    let x = NB_X, st, clip = false, props = null, boxHeld = false;
    if (t < T6.w1[1]) { const w = walkSt(t, T6.w1, 20, NB_X, 28, { lean: -.03, dir: .5, hN: BOX_CARRY.N, hF: BOX_CARRY.F }); x = w.x; st = w.st; clip = x < DOOR.x1 + 70; boxHeld = true; st.handN = st.handF = 'flat'; }
    else if (t < T6.rel) { const k = ss(T6.place[0], T6.place[1], t); st = Object.assign(standSt(t), { dir: .5, lean: lerp(-.03, .18, k), hN: L2(BOX_CARRY.N, BOX_PLACE.N, k), hF: L2(BOX_CARRY.F, BOX_PLACE.F, k) }); st.handN = st.handF = 'flat'; boxHeld = true; }
    else if (t < T6.w2[0]) { const k = ss(T6.back[0], T6.back[1], t); st = Object.assign(standSt(t), { dir: lerp(.5, .55, k), lean: lerp(.18, .02, k), hN: L2(BOX_W.N, STAND_W.N, k), hF: L2(BOX_W.F, STAND_W.F, k) }); st.handN = st.handF = k < .5 ? 'flat' : 'relax';
      st.look = [.35, .7]; }
    else if (t < T6.w2[1]) { const w = walkSt(t, T6.w2, NB_X, MID_X, 30); x = w.x; st = w.st; st.look = [.3, .2]; }
    else if (t < T6.w3[0]) { x = MID_X; st = standSt(t); const k = ss(T6.look[0], T6.look[1], t); st.look = [lerp(-.6, .55, k), lerp(-.15, .05, k)]; st.headTilt = lerp(-.02, .02, k); }
    else if (t < T6.w3[1]) { const w = walkSt(t, T6.w3, MID_X, WIN_X, 28); x = w.x; st = w.st; st.look = [.5, -.1]; }
    else {
      x = WIN_X; st = standSt(t);
      if (t < 106.8) { st.look = [.6, -.35]; st.headTilt = -.03; }
      else {
        const PH_CHEST = [42, 34], PH_EAR = N.POSE.phone(.4).hNr, PH_SIDE = [-4, 98];
        let h = PH_CHEST;
        if (t >= T6.ear[0]) h = L2(PH_CHEST, PH_EAR, ss(T6.ear[0], T6.ear[1], t));
        if (t >= T6.hang[0]) h = L2(PH_EAR, PH_CHEST, ss(T6.hang[0], T6.hang[1], t));
        if (t >= T6.down[0]) h = L2(PH_CHEST, PH_SIDE, ss(T6.down[0], T6.down[1], t));
        st.hNr = h; st.hFr = [3, 98]; st.handN = 'grip';
        const reading = t < T6.ear[0] + .1 ? 1 : 0;
        if (reading) { st.pitch = 5; st.headDrop = 2.5; st.headFwd = 2; st.look = [.25, .85]; }
        else if (t < T6.down[0]) st.look = [.35, .05];
        else st.look = t < T6.win[0] ? [.15, .35] : L2([.15, .35], [.6, -.3], ss(T6.win[0], T6.win[1], t));
        props = t < T6.ear[0] ? { top: [NP.phone('N'), notif(ss(T6.notif, T6.notif + .25, t))] } : { N: [NP.phone('N')] };   // shot 5: phone drawn over the hand so the screen faces the viewer (module grip would cover it)
      }
    }
    if (boxHeld) props = { mid: [NP.box()] };
    st.blink = blinkK(t, 3); st.E = nExpr(t, N6_EX); if (props) st.props = props;
    const talk = mouthKey(t, 'นที'); if (talk) st.mouth = talk;
    return { st, x, clip, boxDown: t >= T6.rel };
  }

  /* ---------- Natee S08 (seated at the desk; S01 one-hand typing set-up) ---------- */
  function natee8(t) {
    const kT = ss(T8.reach[0], T8.reach[0] + .45, t);
    const st = { t, sit: 1, hipH: 80, fw: 1, fN: [58, -10], fF: [76, -10], lean: lerp(.03, .09, kT), dir: lerp(.5, .45, kT), hair: 'A' };
    const LID0 = [72, -156], LID1 = [78, -172];
    let hN = SIT_W.N, hand = 'relax';
    if (t >= T8.reach[0]) { hN = L2(SIT_W.N, LID0, ss(T8.reach[0], T8.reach[1], t)); hand = 'flat'; }
    if (t >= T8.lift[0]) hN = L2(LID0, LID1, ss(T8.lift[0], T8.lift[1], t));
    if (t >= T8.toKeys[0]) { hN = L2(LID1, TYPE_HN, ss(T8.toKeys[0], T8.toKeys[1], t)); hand = 'type'; }
    const tap = t >= T8.typeOn[0] ? ss(T8.typeOn[0], T8.typeOn[1], t) * (1 - ss(T8.typeOff[0], T8.typeOff[1], t)) : 0;
    if (t >= T8.toKeys[0] && t < T8.toMouse[0]) hN = [hN[0] + 1.6 * Math.sin(t * 19) * tap, hN[1] + 2.2 * Math.max(0, Math.sin(t * 23)) * tap];   // S01 tap jitter
    if (t >= T8.toMouse[0]) { hN = L2(TYPE_HN, MOUSE_T, ss(T8.toMouse[0], T8.toMouse[1], t)); hand = t >= T8.toMouse[0] + .3 ? 'mouse' : 'type';
      hN = [hN[0], hN[1] - 2.5 * bump(156.6, 157.1, t) - 2 * bump(158.0, 158.5, t) + 1.6 * bump(T8.click[0], T8.click[1], t)]; }
    st.hN = hN; st.hF = SIT_W.F; st.handN = hand; st.handF = 'relax';
    const farKb = new URLSearchParams(location.search).get('farkb');   // TEST ONLY (report item 4): far hand on the keyboard, not used in the previews
    if (farKb) { const v = farKb.split(',').map(Number); st.hF = [v[0], v[1]]; st.handF = 'type'; }
    // gaze: laptop -> screen; down to the mouse while the hand moves there
    st.look = t < T8.toKeys[0] ? [.55, .5] : [.6, .3];
    if (t >= T8.toMouse[0]) st.look = L2([.6, .3], [.5, .6], bump(T8.toMouse[0], T8.toMouse[1] + .2, t));
    st.blink = blinkK(t, 3); st.E = nExpr(t, N8_EX);
    const talk = mouthKey(t, 'นที'); if (talk) st.mouth = talk;
    const lapK = t < T8.open[0] ? 0 : ss(T8.open[0], T8.open[1], t);
    const F = [NP.chair(), NP.desk(), laptopK(lapK)];
    if (lapK >= 1) F.push(screenPage(t >= T8.done[0] ? 'done' : 'job', lerp(0, .25, ss(148.2, 150.0, t)), ss(T8.done[0], T8.done[1], t)));
    F.push(mouseP());
    st.props = { F };
    return { st, x: SEAT_X, clip: false };
  }

  /* ---------- camera (push-in 6.5 % per shot, eased) ---------- */
  const SH = [
    { t0: 96.60, t1: 99.20, cx: 360, cy: 740, z: 1.0 },              // S06-1 wide: door opens, Natee walks in with the box
    { t0: 99.20, t1: 101.80, cx: 250, cy: 770, z: 1.8 },             // S06-2 medium: box down on the cabinet (SFX-15 at 100.6)
    { t0: 101.80, t1: 104.40, cx: 400, cy: 735, z: 1.15 },           // S06-3 wide: walks to the middle, looks round the empty room
    { t0: 104.40, t1: 106.80, cx: 590, cy: 735, z: 1.2 },            // S06-4 medium wide: walks to the window
    { t0: 106.80, t1: 109.20, ins: 'phone', z: 2.7 },                // S06-5 phone in hand: rent notification (SFX-18 at 107.4)
    { t0: 109.20, t1: 111.60, head: 6, ref: 110.2, dx: 50, z: 2.1 }, // S06-6 phone at the ear, no answer, hangs up (SFX-16/17)
    { t0: 111.60, t1: 115.07, head: 6, ref: 113.0, dx: 45, z: 2.6 }, // S06-7 close: N12
    { t0: 115.07, t1: 120.60, head: 6, ref: 116.0, dx: -35, z: 2.3 },// S06-8 close: N13, hold
    { t0: 142.60, t1: 145.20, cx: 600, cy: 740, z: 1.0 },            // S08-1 wide: morning, seated, laptop closed
    { t0: 145.20, t1: 148.00, cx: SEAT_X + 95, cy: GY - 195 * S, z: 1.85 },   // S08-2 medium: opens the laptop (SFX-23 at 145.75), types
    { t0: 148.00, t1: 150.40, ins: 'screen', z: 8 },                // S08-3 screen: job page (blank bars)
    { t0: 150.40, t1: 155.48, head: 8, ref: 152.0, dx: 55, z: 2.5 }, // S08-4 close: N16, typing slows and stops
    { t0: 155.48, t1: 159.95, cx: SEAT_X + 90, cy: GY - 195 * S, z: 1.75 },   // S08-5 medium: hand to the mouse, hesitates, N17
    { t0: 159.95, t1: 162.20, ins: 'mouse', z: 4 },                // S08-6 hand on the mouse: click (SFX-25 at 160.9)
    { t0: 162.20, t1: 164.60, ins: 'screen', z: 8 }                 // S08-7 screen: check mark (SFX-26 at 162.5)
  ];
  const headW = (sc, t) => { const o = sc === 6 ? natee6(t) : natee8(t), r = N.rig(o.st); return [o.x + r.head[0] * S, GY + r.head[1] * S]; };
  function initCam() {
    INIT = true;
    for (const s of SH) {
      const zm = s.z * (1 + PUSH / 2);
      if (s.head) { const h = headW(s.head, s.ref); s.cx = h[0] + s.dx; s.cy = h[1] + (.5 - .43) * H / zm; }
      else if (s.ins === 'phone') { const o = natee6(108.0), r = N.rig(o.st), h = [o.x + r.head[0] * S, GY + r.head[1] * S], w = [o.x + r.wrN[0] * S, GY + r.wrN[1] * S]; s.cx = (h[0] + w[0]) / 2 + 10; s.cy = (h[1] + w[1]) / 2; }
      else if (s.ins === 'screen') { s.cx = SEAT_X + (34 + LAP_DX + 43) * S; s.cy = GY + (-142 - 37) * S; }
      else if (s.ins === 'mouse') { s.cx = SEAT_X + MOUSE_X * S + 6; s.cy = GY - 150 * S; }
    }
  }
  function camFor(i, t) { if (!INIT) initCam(); const s = SH[i], u = clamp((t - s.t0) / (s.t1 - s.t0)), k = u * u * (3 - 2 * u), z = s.z * (1 + PUSH * k);
    camera.x = s.cx; camera.y = s.cy; camera.zoom = z; camera.rotation = 0; camera.sx = 0; camera.sy = 0; return { cx: s.cx, cy: s.cy, z }; }

  /* ---------- draw one shot ---------- */
  const STATE = (window.S68_STATE = {});
  function standaloneProp(fn, x, fw) { ctx.save(); ctx.translate(x, GY); ctx.scale(S, S); fn(ctx, { fw }); ctx.restore(); }
  function draw(t, i) {
    const C = camFor(i, t), s06 = i < 8;
    ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2); ctx.scale(C.z, C.z); ctx.translate(-C.cx, -C.cy);
    drawBG(s06 ? 'rain' : 'morning'); if (s06) rain(t);
    doorLeaf(s06 ? (t < T6.door[0] ? 0 : lerp(0, .8, ss(T6.door[0], T6.door[1], t))) : 0);
    const o = s06 ? natee6(t) : natee8(t);
    if (!s06 || o.boxDown) { ctx.save(); ctx.translate(NB_X, GY); ctx.scale(S, S); NP.box()(ctx, { wrN: BOX_W.N, wrF: BOX_W.F }); ctx.restore(); }   // box on the cabinet
    if (s06) { standaloneProp(NP.chair(), SEAT_X, 1); standaloneProp(NP.desk(), SEAT_X, 1); standaloneProp(laptopK(0), SEAT_X, 1); }   // desk set (laptop closed); S08 draws it as Natee's props like S01
    ctx.save(); if (o.clip) { ctx.beginPath(); ctx.rect(DOOR.x1 - 6, 0, 2000, 2000); ctx.clip(); }
    const rig = N.draw(ctx, o.x, GY, S, o.st); ctx.restore();
    ctx.restore();
    STATE.t = t; STATE.shot = i + 1; STATE.cam = C; STATE.nRig = rig; STATE.nMouth = o.st.mouth || null; STATE.nX = o.x;
    STATE.toScreen = (wx, wy) => [W / 2 + (wx - C.cx) * C.z, H / 2 + (wy - C.cy) * C.z];
    STATE.nW = p => [STATE.nX + p[0] * S, GY + p[1] * S];
  }
  return { draw, SH, GY, S, T6, T8, SEAT_X, NB_X, CAB_TOP, BOX_W, MOUSE_X, MOUSE_WR, natee6, natee8 };
})();
window.S68 = S68;
