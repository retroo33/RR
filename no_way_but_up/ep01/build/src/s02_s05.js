/* =====================================================================
   NO WAY BUT UP EP.01 — S02 "A NEW LEVEL" (22.00–40.00, Warm Gold) + S05 "WALKING AWAY" (77.60–96.60, Muted Grey) · stage s25_1
   Shot plan + staging answers approved by the user 2026-11-27. Cuts in the middle of silences, 0.3 s dissolve (engine cutHalf7), push-in 6.5 % per shot.
   Looks: LOOKS rows patched by build_s25_stage1.py. Characters: locked NATEE6B (v6b) + PAKIN (v2) + NATEE_PROPS6B, drawn as-is.
   Location: the S01 office (background, Natee desk, mug, document, plant, shelf reused from src/s01.js; two light modes 'gold' / 'grey').
   Layout (world x, ground GY 1000): Phakin's desk back-left (he sits at x 30, faces right; desk/laptop/chair are module props at his scale),
   Natee's desk front-right (seat x 500, faces left). Engine helpers only (W, H, RS, ctx, camera, clamp, lerp, ss, hash, mouthAt, FONT).
   S02: Natee at the laptop (email list, blank bars) · Phakin types at his own desk, closes the lid after P5, walks out left.
   S05: Natee walks in, tapes the box (on the chair seat), puts the mug and the document in, N11, lifts the box and walks out left.
   ===================================================================== */
const S25 = (() => {
  const N = window.NATEE6B, P = window.PAKIN, NP = window.NATEE_PROPS6B;
  const GY = 1000, S = 1.3, OL = '#3b2a20';
  const NX = 500;                              // Natee's desk seat (S01 value)
  const PXS = 30, PYS = 952, PSC = 1.04, PU = PSC * 1.09;   // Phakin seat x, his floor line, his scale (character), his prop scale (= character x 1.09)
  const DESK_TOP = GY - 142 * S;
  const PUSH = .065;
  const T2 = { mail: 22.10, typeEnd: 26.40, toLid: [34.45, 34.72], lid: [34.72, 34.97], back: [35.05, 35.5], rise: [35.65, 36.35], turn: [36.25, 36.75], exit: [36.7, 38.55] };
  // S05 staging
  const REACH = (new URLSearchParams(location.search).get('reach') || 'F');   // reaching hand in S05: 'F' = far hand (leading side in the 3/4 left view)
  const NSX = 410;                             // Natee stands here (faces left) at the desk
  const BXC = 335;                             // box on the chair seat (centre x)
  const CHAIR_X = 335, MUG_X = 322, DOC_X = 368, KB = 1.1;   // chair, mug and document on the desk plank, box scale
  const SEAT_Y = GY - 74 * S, BOX_TOP = SEAT_Y - 48 * KB * S;
  const T5 = { walk: [77.70, 80.45], turn: [80.45, 81.05], tape: [81.55, 82.75], tear: 82.20,
               mugGo: [84.75, 85.2], mugUp: [85.2, 85.5], mugOver: [85.5, 85.8], mugDown: [85.8, 86.1], mugBack: [86.1, 86.5],
               docGo: [86.55, 86.9], docUp: [86.9, 87.1], docOver: [87.1, 87.3], docDown: [87.3, 87.55], docBack: [87.6, 88.1],
               liftGo: [92.2, 92.55], lift: [92.75, 93.7], out: [94.25, 96.45] };
  let INIT = false;
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const L2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const bump = (a, b, t) => ss(a, (a + b) / 2, t) * (1 - ss((a + b) / 2, b, t));
  const blinkK = (t, seed) => { const per = 3.2 + hash(seed) * 1.5, ph = (t + hash(seed * 7.1) * per) % per; return ph < .07 ? ph / .07 : ph < .15 ? 1 - (ph - .07) / .08 : 0; };
  const mouthKey = (t, spk) => { const m = mouthAt(t, spk); return m < .1 ? null : m < .32 ? 'ou' : m < .6 ? 'oh' : 'ah'; };   // 'ee' (teeth) never used

  /* ---------- background: the S01 office (static, cached once per RS and mode at 2x) ---------- */
  const BG = { rs: 0, mode: '', c: null, x0: -120, y0: -80, w: 960, h: 1500, k: 2 };
  function buildBG(mode) {
    const grey = mode === 'grey';
    const k = BG.k * RS, c = document.createElement('canvas'); c.width = Math.ceil(BG.w * k); c.height = Math.ceil(BG.h * k);
    const x = c.getContext('2d'); x.scale(k, k); x.translate(-BG.x0, -BG.y0); x.lineJoin = 'round'; x.lineCap = 'round';
    // wall
    let g = x.createLinearGradient(0, -80, 0, GY); g.addColorStop(0, '#d9b98a'); g.addColorStop(.55, '#ecd3a6'); g.addColorStop(1, '#e2c493'); x.fillStyle = g; x.fillRect(BG.x0, BG.y0, BG.w, GY - BG.y0);
    // warm light falling from the window (upper-left) across the wall
    g = x.createRadialGradient(150, 360, 40, 150, 380, 620); g.addColorStop(0, 'rgba(255,232,170,.55)'); g.addColorStop(1, 'rgba(255,232,170,0)'); x.fillStyle = g; x.fillRect(BG.x0, BG.y0, BG.w, GY - BG.y0);
    // wainscot + skirting
    x.fillStyle = '#c99c66'; x.fillRect(BG.x0, 760, BG.w, GY - 760); x.fillStyle = '#b5864f'; x.fillRect(BG.x0, 756, BG.w, 8); x.fillStyle = '#8f6238'; x.fillRect(BG.x0, GY - 18, BG.w, 18);
    x.strokeStyle = 'rgba(120,80,40,.35)'; x.lineWidth = 2; for (let px = BG.x0 + 40; px < BG.x0 + BG.w; px += 90) { x.beginPath(); x.moveTo(px, 770); x.lineTo(px, GY - 22); x.stroke(); }
    // floor (wood planks, warm)
    g = x.createLinearGradient(0, GY, 0, BG.y0 + BG.h); g.addColorStop(0, '#9a6a3e'); g.addColorStop(1, '#6f4826'); x.fillStyle = g; x.fillRect(BG.x0, GY, BG.w, BG.y0 + BG.h - GY);
    x.strokeStyle = 'rgba(60,36,18,.35)'; x.lineWidth = 2; for (let py = GY + 26, i = 0; py < BG.y0 + BG.h; py += 30 + i * 6, i++) { x.beginPath(); x.moveTo(BG.x0, py); x.lineTo(BG.x0 + BG.w, py); x.stroke(); }
    // window (upper-left): warm late-afternoon sky, frame, mullions
    const WX = 40, WY = 250, WW = 250, WH = 330;
    g = x.createLinearGradient(0, WY, 0, WY + WH); if (grey) { g.addColorStop(0, '#9aa3ae'); g.addColorStop(.6, '#838c98'); g.addColorStop(1, '#6f7884'); } else { g.addColorStop(0, '#ffe3a1'); g.addColorStop(.6, '#ffc76e'); g.addColorStop(1, '#f2a85a'); } x.fillStyle = g; x.fillRect(WX, WY, WW, WH);
    if (!grey) { x.fillStyle = 'rgba(255,248,220,.55)'; x.beginPath(); x.ellipse(WX + 70, WY + 90, 46, 46, 0, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = 'rgba(214,150,90,.55)'; for (const [bx, bw, bh] of [[WX + 10, 50, 120], [WX + 66, 40, 80], [WX + 112, 60, 150], [WX + 180, 50, 105]]) x.fillRect(bx, WY + WH - bh, bw, bh);   // far rooftops (shapes only)
    x.strokeStyle = '#7a5434'; x.lineWidth = 12; x.strokeRect(WX, WY, WW, WH); x.lineWidth = 7; x.beginPath(); x.moveTo(WX + WW / 2, WY); x.lineTo(WX + WW / 2, WY + WH); x.moveTo(WX, WY + WH * .45); x.lineTo(WX + WW, WY + WH * .45); x.stroke();
    x.fillStyle = '#8a6040'; x.fillRect(WX - 14, WY + WH + 4, WW + 28, 14);
    // soft light shaft from the window to the floor (static)
    x.save(); x.globalCompositeOperation = 'lighter'; g = x.createLinearGradient(WX, WY, 520, GY + 120); g.addColorStop(0, 'rgba(255,214,140,.16)'); g.addColorStop(1, 'rgba(255,214,140,0)'); x.fillStyle = g;
    x.beginPath(); x.moveTo(WX + 20, WY + 10); x.lineTo(WX + WW, WY + 10); x.lineTo(640, GY + 140); x.lineTo(240, GY + 140); x.closePath(); x.fill(); x.restore();
    // shelf with binders (no text) on the right wall
    x.fillStyle = '#8a6040'; x.fillRect(540, 430, 210, 12); x.fillStyle = '#6f4a2e'; x.fillRect(548, 442, 10, 20); x.fillRect(730, 442, 10, 20);
    const bc = ['#7b8f6a', '#b0683f', '#d8b25e', '#6b7d93', '#a35a4a', '#c9a06a']; for (let i = 0; i < 6; i++) { x.fillStyle = bc[i]; x.strokeStyle = OL; x.lineWidth = 2; rr(x, 556 + i * 24, 430 - 62 - (i % 2) * 8, 20, 62 + (i % 2) * 8, 2); x.fill(); x.stroke(); }
    x.fillStyle = '#e9dcc0'; x.strokeStyle = OL; rr(x, 708, 400, 30, 30, 4); x.fill(); x.stroke();   // small box on the shelf
    // plant (pot + leaves) in the right corner
    x.fillStyle = '#b5683c'; x.strokeStyle = OL; x.lineWidth = 2.4; x.beginPath(); x.moveTo(640, GY - 70); x.lineTo(700, GY - 70); x.lineTo(692, GY); x.lineTo(648, GY); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#6f8a4a'; for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .28, L = 70 + (i % 3) * 22; x.save(); x.translate(670, GY - 72); x.rotate(a); x.beginPath(); x.ellipse(L / 2, 0, L / 2, 9, 0, 0, Math.PI * 2); x.fill(); x.stroke(); x.restore(); }
    // Phakin's desk: drawn live as module props (chair/desk/laptop) so S02 can close the lid; only its floor shadow is baked here
    x.fillStyle = 'rgba(60,36,18,.25)'; x.beginPath(); x.ellipse(PXS + 100 * PU, PYS + 3, 120, 8, 0, 0, Math.PI * 2); x.fill();
    // Natee's desk shadow on the floor (the desk itself is drawn with the character, as in the module's tests)
    x.fillStyle = 'rgba(60,36,18,.22)'; x.beginPath(); x.ellipse(NX - 130, GY + 4, 150, 9, 0, 0, Math.PI * 2); x.fill();
    if (grey) { x.fillStyle = 'rgba(92,100,112,.40)'; x.fillRect(BG.x0, BG.y0, BG.w, BG.h); }   // overcast: the whole set dimmed and cooled (the grade does the rest)
    BG.c = c; BG.rs = RS; BG.mode = mode;
  }
  function drawBG(mode) { if (BG.rs !== RS || BG.mode !== mode || !BG.c) buildBG(mode); ctx.drawImage(BG.c, BG.x0, BG.y0, BG.w, BG.h); }

  /* ---------- props drawn in the scene ---------- */
  function mug(c) { c.lineWidth = 2.4; c.strokeStyle = '#1c2232'; c.fillStyle = '#f6f1e6'; rr(c, -12, -30, 24, 30, 5); c.fill(); c.stroke(); c.fillStyle = '#7a4a2a'; rr(c, -10, -28, 20, 5, 2); c.fill();
    c.beginPath(); c.arc(13, -15, 7, -1.3, 1.3); c.stroke(); }
  // document "CLIENT APPROVED" (text from the user's S01 brief), held upright facing the viewer; centre (0,0)
  function docSheet(c, stamp) { c.lineWidth = 2.2; c.strokeStyle = '#1c2232'; c.fillStyle = '#fbf8ef'; rr(c, -24, -32, 48, 62, 2); c.fill(); c.stroke();
    c.strokeStyle = '#9aa3b2'; c.lineWidth = 1.6; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-17, -24 + i * 6); c.lineTo(i % 3 === 2 ? 2 : 17, -24 + i * 6); c.stroke(); }
    if (stamp) { c.save(); c.translate(0, 13); c.rotate(-.12); c.strokeStyle = '#b83a2e'; c.lineWidth = 1.6; rr(c, -21, -8, 42, 16, 2); c.stroke(); c.fillStyle = '#b83a2e'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `800 5.6px ${FONT}`; c.fillText('CLIENT', 0, -3.2); c.fillText('APPROVED', 0, 3.6); c.restore(); } }
  function docFlat(c) { c.lineWidth = 2.2; c.strokeStyle = '#1c2232'; c.fillStyle = '#fbf8ef'; c.beginPath(); c.moveTo(-26, 0); c.lineTo(26, 0); c.lineTo(21, -6); c.lineTo(-21, -6); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#e4ddc8'; c.beginPath(); c.moveTo(-26, 0); c.lineTo(26, 0); c.lineTo(26, 2.2); c.lineTo(-26, 2.2); c.closePath(); c.fill(); c.stroke(); }
  function standalone(fn, x, y, sc, fw) { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); fn(ctx, { fw }); ctx.restore(); }
  // laptop with a lid angle k (1 = module open laptop, 0 = closed); base geometry as NATEE_PROPS6B.laptop (same as s06_s08.js laptopK with no extra offset)
  function laptopK(k) { return (c, s) => {
    if (k >= 1) { NP.laptop()(c, s); return; }
    c.save(); const f = s.fw; c.translate(f * 34, -142); c.scale(f, 1); c.lineJoin = 'round'; c.lineWidth = 2.4; c.strokeStyle = '#1c2232';
    c.fillStyle = '#c4cad3'; c.beginPath(); c.moveTo(0, -2); c.lineTo(64, -2); c.lineTo(82, -10); c.lineTo(18, -10); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#aab1bd'; c.beginPath(); c.moveTo(0, -2); c.lineTo(64, -2); c.lineTo(64, 2.6); c.lineTo(0, 2.6); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#8c94a2'; c.beginPath(); c.moveTo(64, -2); c.lineTo(82, -10); c.lineTo(82, -5.4); c.lineTo(64, 2.6); c.closePath(); c.fill(); c.stroke();
    const h0 = [lerp(18, 10, k), lerp(-12, -6, k)], h1 = [lerp(82, 66, k), lerp(-12, -6, k)];
    const a = Math.min(1, k * 1.15), t0 = [lerp(0, 22, a), lerp(-5, -68, a)], t1 = [lerp(64, 76, a), lerp(-5, -68, a)];
    c.fillStyle = '#9aa3b0'; c.beginPath(); c.moveTo(h0[0], h0[1]); c.lineTo(h1[0], h1[1]); c.lineTo(t1[0], t1[1]); c.lineTo(t0[0], t0[1]); c.closePath(); c.fill(); c.stroke();
    if (a > .3) { const on = ss(.3, 1, a); c.globalAlpha = on; c.fillStyle = '#1f2430'; const i0 = L2(h0, t0, .06), i1 = L2(h1, t1, .06), j0 = L2(h0, t0, .95), j1 = L2(h1, t1, .95);
      c.beginPath(); c.moveTo(i0[0] + 3, i0[1]); c.lineTo(i1[0] - 3, i1[1]); c.lineTo(j1[0] - 3, j1[1]); c.lineTo(j0[0] + 3, j0[1]); c.closePath(); c.fill(); c.globalAlpha = 1; }
    c.restore(); }; }
  // email list on Natee's screen (inside the module laptop's inner screen quad), blank bars only: one new row (blue dot) slides in at T2.mail
  function mailScreen(t) { return (c, s) => {
    c.save(); const f = s.fw; c.translate(f * 34, -142); c.scale(f, 1);
    c.beginPath(); c.moveTo(16.5, -11); c.lineTo(61, -11); c.lineTo(69.5, -62.5); c.lineTo(26.8, -62.5); c.closePath(); c.clip();
    c.transform(42.7, 0, -10.3, 51.5, 26.8, -62.5);
    c.fillStyle = '#eef0f2'; c.fillRect(-.3, 0, 1.6, 1); c.fillStyle = '#5b7fa8'; c.fillRect(-.3, 0, 1.6, .1);
    const k = ss(T2.mail, T2.mail + .3, t), rowH = .15;
    for (let i = 0; i < 6; i++) { const y = .14 + (i + k) * rowH; c.fillStyle = '#c9ced6'; c.fillRect(.08, y + .02, .06, .06); c.fillStyle = '#c3c9d2'; c.fillRect(.2, y + .02, .5 - (i % 3) * .1, .035); c.fillStyle = '#dde1e7'; c.fillRect(.2, y + .08, .7, .025); }
    if (k > 0) { const y = .14 + (k - 1) * rowH; c.save(); c.globalAlpha = k; c.fillStyle = '#dbe7f7'; c.fillRect(0, y, 1, rowH); c.fillStyle = '#3f7fd0'; c.beginPath(); c.arc(.1, y + .05, .035, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#6d7480'; c.fillRect(.2, y + .02, .55, .04); c.fillStyle = '#9aa3b0'; c.fillRect(.2, y + .09, .7, .025); c.restore(); }
    c.restore(); }; }

  /* ---------- expressions ---------- */
  const exOf = (M, name) => name === 'hopeful' ? M.exprMix(M.EXPR.neutral, M.EXPR.happy, .55) : (M.EXPR[name] || M.EXPR.neutral);
  const exprAt = (M, t, L) => { let i = 0; while (i + 1 < L.length && t >= L[i + 1][0]) i++; const cur = L[i][1], prev = i ? L[i - 1][1] : cur, k = i ? ss(L[i][0], L[i][0] + .3, t) : 1;
    return k >= 1 && M.EXPR[cur] ? cur : M.exprMix(exOf(M, prev), exOf(M, cur), k); };
  const N2_EX = [[0, 'neutral'], [22.3, 'hopeful'], [26.7, 'neutral'], [30.0, 'tiredPolite'], [33.8, 'doubt'], [36.2, 'sadStill'], [38.8, 'neutral']];
  const P2_EX = [[0, 'neutral'], [33.9, 'coldStare'], [35.1, 'neutral']];
  const N5_EX = [[0, 'sadStill'], [87.7, 'exhausted'], [92.0, 'sadStill']];

  /* ---------- Natee S02 (seated at his desk, S01 end state) ---------- */
  const N_SIT = N.POSE.sitChair(.4);
  const nSitW = (() => { const s = N.rig(Object.assign({}, N_SIT, { fw: -1, dir: -N_SIT.dir })); return { N: [s.wrN[0] * -1, s.wrN[1]], F: [s.wrF[0] * -1, s.wrF[1]] }; })();
  function natee2(t) {
    const st = { t, sit: 1, hipH: 80, fw: -1, fN: [58, -10], fF: [76, -10], lean: N_SIT.lean, dir: -N_SIT.dir, hN: nSitW.N.slice(), hF: nSitW.F.slice(), hair: 'A', blink: blinkK(t, 3) };
    st.handN = 'relax'; st.handF = 'relax';
    // gaze (screen space, negative x = screen-left): screen -> Phakin within 0.2 s of N3 (22.38) -> hold; follows him out; back to the screen
    const SCR = [-.1, .55], PH = [-.55, -.12], toP = ss(22.2, 22.38, t) * (1 - ss(35.9, 36.1, t)), toScr = ss(38.9, 39.3, t);
    st.look = L2(L2(SCR, PH, toP), SCR, toScr); st.look[0] = lerp(st.look[0], -.6, bump(36.3, 37.6, t) * .5);
    st.pitch = lerp(1.5, 0, toP);
    st.E = exprAt(N, t, N2_EX);
    const mk = mouthKey(t, 'นที'); if (mk) st.mouth = mk;
    st.props = { F: [NP.chair(), NP.desk(), NP.laptop(), mailScreen(t)] };
    return st;
  }

  /* ---------- Phakin S02 (seated at his own desk, types, closes the lid, walks out left) ---------- */
  const P_TYPE = P.POSE.typing(.4), P_SITR = P.POSE.sitChair(.4);
  const P_REST = (() => { const s = P.rig(Object.assign({}, P_SITR, { fw: 1 })); return s.wrN.slice(); })();
  const LID_TOP = [83, -210], LID_END = [74, -156];
  function phakin2(t) {
    const T = T2, pos = { x: PXS, chairDx: 0, walking: false };
    let st = { t, sit: 1, hipH: 80, fw: 1, fN: [58, -10], fF: [76, -10], lean: .09, dir: .45, hair: 'A', blink: blinkK(t, 11), breath: 1 };
    st.hFr = [14, 92]; st.handF = 'relax';
    const tap = t < T.typeEnd ? 1 - ss(T.typeEnd - .25, T.typeEnd, t) : 0;
    let hN = [P_TYPE.hN[0] + 1.6 * Math.sin(t * 19) * tap, P_TYPE.hN[1] + 2.2 * Math.max(0, Math.sin(t * 23)) * tap]; st.handN = 'type';
    const lidK = 1 - ss(T.lid[0], T.lid[1], t);
    if (t >= T.toLid[0]) {
      const a = ss(T.toLid[0], T.toLid[1], t), b = ss(T.lid[0], T.lid[1], t);
      hN = t < T.lid[0] ? L2(P_TYPE.hN, LID_TOP, a) : L2(LID_TOP, LID_END, b); st.handN = 'flat';
      if (t >= T.back[0]) { hN = L2(LID_END, P_REST, ss(T.back[0], T.back[1], t)); }
    }
    st.hN = hN;
    st.lean = lerp(.09, .03, ss(26.3, 26.6, t) * (1 - ss(33.9, 34.2, t)));
    // gaze (fw 1: screen-right positive)
    const SCR = [.3, .7], NA = [.4, .05];
    let look = SCR;
    if (t >= 22.6) look = L2(SCR, NA, ss(22.6, 22.8, t));
    if (t >= 26.3) look = L2(NA, SCR, ss(26.3, 26.5, t));
    if (t >= 29.95) look = L2(SCR, NA, ss(29.95, 30.15, t));
    if (t >= 33.9) look = L2(NA, SCR, ss(33.9, 34.1, t));
    if (t >= 35.1) look = L2(SCR, NA, ss(35.1, 35.3, t));
    if (t >= 35.6) look = L2(NA, [-.45, 0], ss(35.6, 36.0, t));
    st.look = look;
    st.E = exprAt(P, t, P2_EX);
    const mk = mouthKey(t, 'ภาคิน'); if (mk) st.mouth = mk;
    st.lid = lidK; st.props = { F: [NP.desk(), laptopK(lidK)] };
    if (t >= T.rise[0]) {   // rise from the chair, turn, walk out left (as S03: dir passes 0, fw flips there)
      const r = ss(T.rise[0], T.rise[1], t), tr = ss(T.turn[0], T.turn[1], t), ex = ss(T.exit[0], T.exit[1], t);
      pos.chairDx = -22 * r;
      if (t < T.turn[1]) {
        const d = lerp(.45, -.6, tr); st = Object.assign(st, { sit: 1, hipH: lerp(80, 163, r), fN: L2([58, -10], [-8, -10], r), fF: L2([76, -10], [9, -10], r), dir: d, fw: d >= 0 ? 1 : -1, lean: lerp(.03, .1, r) * (1 - tr) });
        delete st.hN; st.hNr = L2(P_REST, [-4, 98], r); st.hFr = L2([14, 92], [3, 98], r); st.handN = 'relax'; st.handF = 'relax';
        // hand: stays on the closed laptop at first (abs) then relaxes (module relative rest)
        if (t < T.rise[0] + .25) { delete st.hNr; st.hN = P_REST.slice(); }
        st.props = { F: [NP.desk(), laptopK(0)] };
      } else {
        pos.x = lerp(PXS, -110, ex); pos.walking = true;
        st = { t, walk: 1, ph: (ex * 1.8) % 1, stride: 34, lean: .02, fw: -1, dir: -.6, hair: 'A', blink: blinkK(t, 11), look: [-.45, 0], E: st.E };
      }
    }
    return { st, pos };
  }

  /* ---------- Natee S05 ---------- */
  const R_STAND = N.rig(N.POSE.stand(.4)), STAND_W = { N: R_STAND.wrN.slice(), F: R_STAND.wrF.slice() };
  const BOX_CARRY = { N: [20, -198], F: [60, -198] };
  const tl = (wx, wy) => [(NSX - wx) / S, (wy - GY) / S];          // world -> forward-positive local (Natee at NSX, faces left)
  const MUG_GRIP = tl(MUG_X, DESK_TOP - 22), MUG_UP = tl(MUG_X, DESK_TOP - 52), MUG_OV = [tl(BXC, 0)[0], -158], MUG_IN = [tl(BXC, 0)[0], -150];
  const DOC_GRIP = tl(DOC_X, DESK_TOP - 9), DOC_UP = tl(DOC_X, DESK_TOP - 50), DOC_OV = [tl(BXC + 6, 0)[0], -160], DOC_IN = [tl(BXC + 6, 0)[0], -150];
  const TAPE_A = [tl(BXC, 0)[0], -150], TAPE_B = [tl(BXC + 38, 0)[0], -152];
  const LIFT_N = [(NSX - (BXC + 26)) / S, -150], LIFT_F = [(NSX - (BXC - 26)) / S, -150];   // hands on the box rim (the rig does not take the wrist lower than about -150), centre = box centre
  const standSt = (t, fw) => ({ t, fw, dir: fw * .55, fN: [-8, -10], fF: [9, -10], lean: .02, hair: 'A' });
  function natee5(t) {
    const T = T5; let x = NSX, st, props = null, boxHeld = false;
    if (t < T.walk[1]) { const u = clamp((t - T.walk[0]) / (T.walk[1] - T.walk[0])); x = lerp(-70, NSX, u); const cyc = Math.round((NSX + 70) / 111 * 2) / 2;
      st = { t, walk: 1, ph: (u * cyc) % 1, stride: 28 * (1 - ss(T.walk[1] - .3, T.walk[1], t)), lean: .02, fw: 1, dir: .6, hair: 'A', look: [.3, .55] }; }
    else if (t < T.turn[1]) { const tr = ss(T.turn[0], T.turn[1], t), d = lerp(.6, -.55, tr); st = Object.assign(standSt(t, d >= 0 ? 1 : -1), { dir: d, look: L2([.3, .55], [-.45, .5], tr) }); }
    else if (t < T.out[0]) {
      st = Object.assign(standSt(t, -1), { look: [-.45, .5] });
      const rest = STAND_W.N; let hN = rest, hand = 'relax';
      // tape: near hand to the top of the box, pulls the tape toward the body, tears at T.tear, back
      if (t >= T.tape[0] && t < 84.7) { const a = ss(T.tape[0], T.tape[0] + .35, t), b = ss(T.tape[0] + .45, T.tear, t), c2 = ss(T.tear + .05, T.tape[1], t);
        hN = L2(L2(L2(rest, TAPE_A, a), TAPE_B, b), rest, c2); hand = 'pinch'; }
      const mugPhase = t >= T.mugGo[0] && t < T.mugBack[1], docPhase = t >= T.docGo[0] && t < T.docBack[1];
      if (mugPhase) { hN = t < T.mugGo[1] ? L2(rest, MUG_GRIP, ss(T.mugGo[0], T.mugGo[1], t)) : t < T.mugUp[1] ? L2(MUG_GRIP, MUG_UP, ss(T.mugUp[0], T.mugUp[1], t)) : t < T.mugOver[1] ? L2(MUG_UP, MUG_OV, ss(T.mugOver[0], T.mugOver[1], t))
        : t < T.mugDown[1] ? L2(MUG_OV, MUG_IN, ss(T.mugDown[0], T.mugDown[1], t)) : L2(MUG_IN, rest, ss(T.mugBack[0], T.mugBack[1], t)); hand = t < T.mugBack[0] ? 'grip' : 'relax'; }
      if (docPhase) { hN = t < T.docGo[1] ? L2(rest, DOC_GRIP, ss(T.docGo[0], T.docGo[1], t)) : t < T.docUp[1] ? L2(DOC_GRIP, DOC_UP, ss(T.docUp[0], T.docUp[1], t)) : t < T.docOver[1] ? L2(DOC_UP, DOC_OV, ss(T.docOver[0], T.docOver[1], t))
        : t < T.docDown[1] ? L2(DOC_OV, DOC_IN, ss(T.docDown[0], T.docDown[1], t)) : L2(DOC_IN, rest, ss(T.docBack[0], T.docBack[1], t)); hand = t < T.docBack[0] ? 'pinch' : 'relax'; }
      if (mugPhase || docPhase || (t >= T.tape[0] && t < 84.7)) { st.look = [-.45, mugPhase || docPhase ? .6 : .5]; const lean = (t >= T.tape[0] && t < 84.7) ? .1 : .16; st.lean = lerp(.02, lean, ss(T.tape[0] - .3, T.tape[0] + .2, t) * (1 - ss(88.0, 88.4, t))) ; }
      // N11: still, a slow sigh (lean + head drop) at the start of the line
      const sigh = bump(88.69, 90.2, t); st.lean = Math.max(st.lean || .02, 0) + .02 * sigh; st.headDrop = 1.5 * sigh;
      if (t >= 87.7 && t < T.liftGo[0]) st.look = [lerp(-.45, -.25, ss(88.0, 89.0, t)), .85];
      // lift the box off the chair seat (two hands at the box front), carry height at 93.6, look at the empty desk
      if (t >= T.liftGo[0]) { const a = ss(T.liftGo[0], T.liftGo[1], t), b = ss(T.lift[0], T.lift[1], t);
        st.hN = L2(L2(rest, LIFT_N, a), BOX_CARRY.N, b); st.hF = L2(L2(STAND_W.F, LIFT_F, a), BOX_CARRY.F, b); st.handN = st.handF = 'flat'; boxHeld = a >= 1;
        st.lean = lerp(.02, .2, ss(T.liftGo[0] - .2, T.liftGo[1], t)) * (1 - b) + -.03 * b; st.look = L2([-.25, .85], [-.5, .15], ss(93.0, 93.8, t)); }
      else { if (REACH === 'F') { st.hF = hN; st.hNr = [-4, 98]; st.handF = hand; st.handN = 'relax'; } else { st.hN = hN; st.hFr = [3, 98]; st.handN = hand; st.handF = 'relax'; } }
      if (mugPhase && t >= T.mugGo[1] && t < T.mugDown[1] + .02) props = { [REACH]: [clipTop(NP.cup(REACH))] };
      if (docPhase && t >= T.docGo[1] && t < T.docDown[1] + .02) props = { [REACH]: [clipTop(docInHand())] };
    } else {
      const u = clamp((t - T.out[0]) / (T.out[1] - T.out[0])); x = lerp(NSX, -60, u); const cyc = Math.round((NSX + 60) / 111 * 2) / 2;
      st = { t, walk: 1, ph: (u * cyc) % 1, stride: 28, lean: -.03, fw: -1, dir: -.5, hair: 'A', hN: BOX_CARRY.N, hF: BOX_CARRY.F, look: [-.5, .15] }; st.handN = st.handF = 'flat'; boxHeld = true;
    }
    if (boxHeld) props = { mid: [boxHeldProp(t >= T.lift[0] ? ss(T.lift[0], T.lift[1], t) : 0)] };
    st.blink = blinkK(t, 3); st.E = exprAt(N, t, N5_EX); if (props) st.props = props;
    const talk = mouthKey(t, 'นที'); if (talk) st.mouth = talk;
    return { st, x };
  }
  // props that vanish below the box top (the item goes into the box): clip to y < box top (character-local, forward-independent)
  function clipTop(fn) { const yTop = (BOX_TOP - GY) / S - 14; return (c, s) => { c.save(); c.beginPath(); c.rect(-3000, -3000, 6000, 3000 + yTop); c.clip(); fn(c, s); c.restore(); }; }
  function docInHand() { return (c, s) => { const w = REACH === 'F' ? s.wrF : s.wrN; c.save(); c.translate(w[0] + 4 * s.fw, w[1] - 6); c.scale(.9, .9); docSheet(c, false); c.restore(); }; }
  function boxHeldProp(b0) { return (c, s) => { const a = s.wrN, b = s.wrF, cx = (a[0] + b[0]) / 2, yb = lerp(-74, Math.min(a[1], b[1]), b0); c.save(); c.translate(cx, yb); c.scale(KB, KB); c.translate(-cx, -yb); NP.box()(c, s); c.restore(); }; }
  function boxOnChair() { ctx.save(); ctx.translate(BXC, SEAT_Y); ctx.scale(S * KB, S * KB); NP.box()(ctx, { wrN: [0, 0], wrF: [0, 0], fw: -1 }); ctx.restore(); }
  function tapeStrip(t, nrig) {
    if (t < T5.tape[0] + .2) return; const a = [BXC, BOX_TOP - 8];
    if (t < T5.tear) { const wr = REACH === 'F' ? nrig.wrF : nrig.wrN, w = [NSX + wr[0] * S, GY + wr[1] * S]; ctx.save(); ctx.strokeStyle = '#d9cba8'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(w[0], w[1]); ctx.stroke(); ctx.restore(); }
    else { ctx.save(); ctx.strokeStyle = '#d9cba8'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0] - 18, a[1] + 2); ctx.lineTo(a[0] + 18, a[1] + 2); ctx.stroke(); ctx.restore(); }
  }

  /* ---------- camera (push-in 6.5 % per shot, eased) ---------- */
  const SH = [
    { t0: 22.00, t1: 26.11, cx: 452, cy: null, z: 1.95, head: 'N2', ref: 24.0 },    // S02-1
    { t0: 26.11, t1: 29.87, cx: 120, cy: null, z: 1.8, head: 'P2', ref: 28.0 },     // S02-2
    { t0: 29.87, t1: 33.60, cx: 445, cy: null, z: 2.1, head: 'N2', ref: 31.5 },     // S02-3
    { t0: 33.60, t1: 35.40, cx: 120, cy: null, z: 1.8, head: 'P2', ref: 34.2 },     // S02-4
    { t0: 35.40, t1: 40.00, cx: 330, cy: 772, z: 1.0 },                             // S02-5
    { t0: 77.60, t1: 81.20, cx: 330, cy: 772, z: 1.0 },                             // S05-1
    { t0: 81.20, t1: 84.60, cx: 365, cy: 820, z: 1.75 },                            // S05-2
    { t0: 84.60, t1: 87.60, cx: 365, cy: 790, z: 2.2 },                             // S05-3
    { t0: 87.60, t1: 92.20, cx: 380, cy: null, z: 2.3, head: 'N5', ref: 90.0 },     // S05-4
    { t0: 92.20, t1: 94.20, cx: 350, cy: 830, z: 1.7 },                             // S05-5
    { t0: 94.20, t1: 96.60, cx: 330, cy: 772, z: 1.0 }                              // S05-6
  ];
  function headW(who, t) {
    if (who === 'N2') { const r = N.rig(natee2(t)); return [NX + r.head[0] * S, GY + r.head[1] * S]; }
    if (who === 'P2') { const o = phakin2(t), r = P.rig(o.st); return [o.pos.x + r.head[0] * PU, PYS + r.head[1] * PU]; }
    const o = natee5(t), r = N.rig(o.st); return [o.x + r.head[0] * S, GY + r.head[1] * S];
  }
  function initCam() { INIT = true; for (const s of SH) if (s.head) { const h = headW(s.head, s.ref), zm = s.z * (1 + PUSH / 2); s.cy = h[1] + (.5 - .43) * H / zm; } }
  function camFor(i, t) { if (!INIT) initCam(); const s = SH[i], u = clamp((t - s.t0) / (s.t1 - s.t0)), k = u * u * (3 - 2 * u), z = s.z * (1 + PUSH * k);
    camera.x = s.cx; camera.y = s.cy; camera.zoom = z; camera.rotation = 0; camera.sx = 0; camera.sy = 0; return { cx: s.cx, cy: s.cy, z }; }

  /* ---------- draw one shot ---------- */
  const STATE = (window.S25_STATE = {});
  function draw(t, i) {
    const C = camFor(i, t), s2 = i < 5;
    ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2); ctx.scale(C.z, C.z); ctx.translate(-C.cx, -C.cy);
    drawBG(s2 ? 'gold' : 'grey');
    let nrig = null, prig = null, nx = NX, px = PXS;
    if (s2) {
      const o = phakin2(t), nst = natee2(t); px = o.pos.x;
      // Phakin's chair (behind him) while seated / rising; desk + laptop are F props while seated, standalone once he walks
      standalone(NP.chair(), PXS + o.pos.chairDx * PU, PYS, PU, 1);
      if (o.pos.walking) { standalone(NP.desk(), PXS, PYS, PU, 1); standalone(laptopK(0), PXS, PYS, PU, 1); }
      prig = P.draw(ctx, px, PYS, PSC, o.st);
      nrig = N.draw(ctx, NX, GY, S, nst);
      STATE.pMouth = o.st.mouth || null; STATE.nMouth = nst.mouth || null;
    } else {
      // Phakin's desk, empty: chair pushed in, closed laptop
      standalone(NP.chair(), PXS + 14 * PU, PYS, PU, 1); standalone(NP.desk(), PXS, PYS, PU, 1); standalone(laptopK(0), PXS, PYS, PU, 1);
      // Natee's desk (no chair, no laptop in S05) with the mug and the document, chair pulled out with the box on its seat
      standalone(NP.desk(), NX, GY, S, -1);
      standalone(NP.chair(), CHAIR_X, GY, S, -1);
      if (t < T5.liftGo[1]) boxOnChair();
      if (t < T5.mugGo[1]) { ctx.save(); ctx.translate(MUG_X, DESK_TOP); ctx.scale(S, S); mug(ctx); ctx.restore(); }
      if (t < T5.docGo[1]) { ctx.save(); ctx.translate(DOC_X, DESK_TOP); ctx.scale(S, S); docFlat(ctx); ctx.restore(); }
      const o = natee5(t); nx = o.x; nrig = N.draw(ctx, nx, GY, S, o.st); STATE.nMouth = o.st.mouth || null; STATE.pMouth = null;
      if (t >= T5.tape[0] && t < 84.7) tapeStrip(t, nrig);
    }
    ctx.restore();
    STATE.t = t; STATE.shot = i + 1; STATE.cam = C; STATE.nRig = nrig; STATE.pRig = prig; STATE.nX = nx; STATE.pX = px; STATE.s2 = s2;
    STATE.toScreen = (wx, wy) => [W / 2 + (wx - C.cx) * C.z, H / 2 + (wy - C.cy) * C.z];
    STATE.nW = p => [STATE.nX + p[0] * S, GY + p[1] * S]; STATE.pW = p => [STATE.pX + p[0] * PU, PYS + p[1] * PU];
  }
  return { draw, SH, T2, T5, natee2, phakin2, natee5, MUG_GRIP, DOC_GRIP, MUG_IN, DOC_IN, LIFT_N, LIFT_F, BOX_TOP, SEAT_Y };
})();
window.S25 = S25;
