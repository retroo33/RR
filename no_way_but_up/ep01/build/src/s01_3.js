/* =====================================================================
   NO WAY BUT UP EP.01 — S01 "THE GOOD OLD DAYS" (0.00–22.00 s) · stage s01_3 (round 3; s01.js / s01_2.js of the earlier stages are kept unchanged)
   s01_3 changes (round 3, user decisions 2026-11-27): Phakin's doc is put down off screen at t = 5.0 and absent in shots 3–5 (?docopt=none, default); mug placement tests ?cup=s01_2|ext|dx20 (default 'ext' = desk top 24 units longer, mug at x 262, shot 4 z 1.93 cx 400; recommended, waiting for the user's pick)
   s01_2 changes: Natee's laptop moved forward + typing wrist targets (hands on the keys), shots 4/5 reframed, Phakin doc options A/B (?docopt=A|B; default = s01_1 behaviour)
   Shots approved by the user (2026-11-27): 1 wide office + P1 · 2 Natee typing -> turns (N1) · 3 Phakin sets the coffee down (P2)
   · 4 Natee laughs softly (N2) · 5 two-shot (P3) hold to 22.00. Cuts in the middle of each silence, 0.3 s dissolve (engine cutHalf7).
   Look: Warm Gold (LOOKS rows patched by build_s01_stage1.py). Characters: locked modules NATEE6B (v6b) + PAKIN (v2), drawn as-is.
   Uses only engine helpers (W, H, RS, ctx, camera, clamp, lerp, ss, hash, mouthAt, FONT). No engine pipeline code is touched.
   ===================================================================== */
const S01 = (() => {
  const N = window.NATEE6B, P = window.PAKIN, NP = window.NATEE_PROPS6B;
  const GY = 1000;                 // floor line (world px)
  const S = 1.3;                   // character scale (Natee units -> world px); Pakin draws x SZ 1.09 inside his module
  const NX = 500, PX = 172;        // Natee (seated, faces left) / Phakin (standing, faces right)
  const PS2 = S * 1.09;            // Pakin local unit -> world px
  const DESK_TOP = GY - 142 * S;   // top of Natee's desk (NATEE_PROPS6B.desk, -142 units)
  const OL = '#3b2a20';
  const T_TYPE_END = 4.25, T_TURN = [4.15, 4.6];        // Natee stops typing and turns to Phakin as N1 starts (4.16)
  const T_LOOK_UP = [0.40, 0.56];                         // Natee's eyes go to Phakin within 0.2 s of P1 (0.36)
  const CUP_T = { lean: [8.25, 8.85], down: [8.55, 9.15], rel: 9.35, up: [9.35, 10.05] };   // cup touches the desk at 9.15 (SFX-02 hit)
  // s01_3 mug placement test (?cup=): 's01_2' = as s01_2 (x 290, the handle overlaps the moved laptop) · 'ext' = desk top drawn 24 units longer on the left, mug at x 262 ·
  // 'dx20' = laptop moved 20 (not 38) and the near wrist 18 back, mug at x 290
  const CUP_MODE = new URLSearchParams(location.search).get('cup') || 'ext';   // default: 'ext' (recommended, waiting for the user's pick)
  const DESK_EXT = CUP_MODE === 'ext' ? 24 : 0;
  // (A) far-hand target relative to the shoulder (?docA=x,y test override; even at -6,50 the doc's right edge is at world x 251, past the mug's left edge 243 with cup=ext)
  let DOC_A_HFR = [22, 52];
  { const q = new URLSearchParams(location.search).get('docA'); if (q) DOC_A_HFR = q.split(',').map(Number); }
  const CUP_ON_DESK = [DESK_EXT ? NX - 238 : NX - 210, DESK_TOP];   // world point where the mug's base lands (inside Phakin's reach at lean .5)
  let INIT = false;

  /* ---------- small helpers ---------- */
  const blinkK = (t, seed) => { const per = 3.2 + hash(seed) * 1.5, ph = (t + hash(seed * 7.1) * per) % per; return ph < .07 ? ph / .07 : ph < .15 ? 1 - (ph - .07) / .08 : 0; };
  // engine mouthAt (envelope of the embedded narration, gated to the speaker's own cue) -> one of the module's speech mouths. 'ee' (teeth) is not used.
  const mouthKey = (t, spk) => { const m = mouthAt(t, spk); return m < .1 ? null : m < .32 ? 'ou' : m < .6 ? 'oh' : 'ah'; };
  const MOUTH_LOG = (window.S01_MOUTH = window.S01_MOUTH || {});   // last value per speaker (read by the QA script)
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

  /* ---------- background (static, cached once per RS at 2x for push-in headroom) ---------- */
  const BG = { rs: 0, c: null, x0: -120, y0: -80, w: 960, h: 1500, k: 2 };
  function buildBG() {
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
    g = x.createLinearGradient(0, WY, 0, WY + WH); g.addColorStop(0, '#ffe3a1'); g.addColorStop(.6, '#ffc76e'); g.addColorStop(1, '#f2a85a'); x.fillStyle = g; x.fillRect(WX, WY, WW, WH);
    x.fillStyle = 'rgba(255,248,220,.55)'; x.beginPath(); x.ellipse(WX + 70, WY + 90, 46, 46, 0, 0, Math.PI * 2); x.fill();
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
    // Phakin's desk (second desk) further back on the left: plank + legs + a closed laptop + paper tray
    const DY = 952, DT = DY - 142 * 1.04, dx0 = -60, dx1 = 130;
    x.fillStyle = 'rgba(60,36,18,.25)'; x.beginPath(); x.ellipse((dx0 + dx1) / 2, DY + 2, 120, 8, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#7f6650'; x.strokeStyle = OL; x.lineWidth = 2.4; rr(x, dx0, DT, dx1 - dx0, 10, 2); x.fill(); x.stroke();
    x.fillStyle = '#665241'; rr(x, dx1 - 22, DT + 10, 8, DY - DT - 10, 2); x.fill(); x.stroke(); rr(x, dx0 + 14, DT + 10, 8, DY - DT - 10, 2); x.fill(); x.stroke();
    x.fillStyle = '#9aa3b0'; rr(x, 10, DT - 8, 78, 8, 2); x.fill(); x.stroke(); x.fillStyle = '#c4cad3'; rr(x, 14, DT - 12, 70, 5, 2); x.fill(); x.stroke();   // closed laptop
    x.fillStyle = '#f3ecdc'; rr(x, -44, DT - 10, 40, 10, 1); x.fill(); x.stroke(); x.strokeStyle = 'rgba(59,42,32,.5)'; x.lineWidth = 1; for (let i = 1; i < 3; i++) { x.beginPath(); x.moveTo(-42, DT - 10 + i * 3.3); x.lineTo(-6, DT - 10 + i * 3.3); x.stroke(); }
    // Natee's desk shadow on the floor (the desk itself is drawn with the character, as in the module's tests)
    x.fillStyle = 'rgba(60,36,18,.22)'; x.beginPath(); x.ellipse(NX - 130, GY + 4, 150, 9, 0, 0, Math.PI * 2); x.fill();
    BG.c = c; BG.rs = RS;
  }
  function drawBG() { if (BG.rs !== RS || !BG.c) buildBG(); ctx.drawImage(BG.c, BG.x0, BG.y0, BG.w, BG.h); }

  /* ---------- props drawn in the scene (not module props) ---------- */
  // mug: base centre at (0,0), height 30 (character units)
  function mug(c) { c.lineWidth = 2.4; c.strokeStyle = '#1c2232'; c.fillStyle = '#f6f1e6'; rr(c, -12, -30, 24, 30, 5); c.fill(); c.stroke(); c.fillStyle = '#7a4a2a'; rr(c, -10, -28, 20, 5, 2); c.fill();
    c.beginPath(); c.arc(13, -15, 7, -1.3, 1.3); c.stroke(); }
  // document "CLIENT APPROVED" (text from the user's S01 brief), held upright facing the viewer; centre (0,0)
  function docSheet(c, stamp) { c.lineWidth = 2.2; c.strokeStyle = '#1c2232'; c.fillStyle = '#fbf8ef'; rr(c, -24, -32, 48, 62, 2); c.fill(); c.stroke();
    c.strokeStyle = '#9aa3b2'; c.lineWidth = 1.6; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-17, -24 + i * 6); c.lineTo(i % 3 === 2 ? 2 : 17, -24 + i * 6); c.stroke(); }
    if (stamp) { c.save(); c.translate(0, 13); c.rotate(-.12); c.strokeStyle = '#b83a2e'; c.lineWidth = 1.6; rr(c, -21, -8, 42, 16, 2); c.stroke(); c.fillStyle = '#b83a2e'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `800 5.6px ${FONT}`; c.fillText('CLIENT', 0, -3.2); c.fillText('APPROVED', 0, 3.6); c.restore(); } }

  /* ---------- Natee ---------- */
  const N_TYPE = N.POSE.typing(.4), N_SIT = N.POSE.sitChair(.4);
  // s01_2: the module's typing pose keeps its wrists 15 units under the shoulder, so the forearms point up and the hands stand above the keys.
  // Scene fix (no module change): wrists further forward (arm almost extended -> forearm about level) and the laptop prop moved forward to sit under the fingers.
  // default (option D1): laptop 38 units further forward, near wrist at [70,-150] (arm almost straight -> forearm level, hand on the right end of the keyboard),
  // far hand stays on the lap (the far shoulder is too close to the keys: any far-hand target on the keyboard bends the far elbow down through the desk).
  const DOC_OPT = new URLSearchParams(location.search).get('docopt') || 'none';   // s01_3 (user, 2026-11-27, replaces the earlier pick of A): doc held in shot 1 as before, put down off screen at the swap (t = 5.0), NO doc in shots 3–5, far hand hangs. 'low' = s01_2 default, 'A' chest, 'B' on desk (tests)
  //   // s01_2: 'low' (s01_1), 'A' chest, 'B' on Natee's desk
  let LAP_DX = CUP_MODE === 'dx20' ? 20 : 38, TYPE_HN = CUP_MODE === 'dx20' ? [52, -150] : [70, -150], TYPE_HF = 'lap', TYPE_HAND = 'type', LAP_MID = false;
  { const q = new URLSearchParams(location.search).get('kb'); if (q) { const v = q.split(','); LAP_DX = +v[0]; TYPE_HN = [+v[1], +v[2]]; TYPE_HF = v[3] === 'lap' ? 'lap' : [+v[3], +v[4]]; TYPE_HAND = v[5] || 'type'; LAP_MID = v[6] === 'mid'; } }   // ?kb=dx,hnx,hny,hfx,hfy,hand — test override only
  // desk: the module's desk, plus (cup=ext) the top redrawn DESK_EXT units longer on the far-left end (same colours/outline as NATEE_PROPS6B.desk; the leg is not moved)
  const deskP = () => (c, s) => { NP.desk()(c, s); if (!DESK_EXT) return; c.save(); c.lineWidth = 2.6; c.strokeStyle = '#1c2232'; c.fillStyle = '#8a7358'; c.beginPath(); c.roundRect(-178 - DESK_EXT, -142, 150 + DESK_EXT, 9, 2); c.fill(); c.stroke(); c.restore(); };
  const laptopAt = dx => (c, s) => { c.save(); c.translate(s.fw * dx, 0); NP.laptop()(c, s); c.restore(); };
  const nSitW = (() => { const s = N.rig(Object.assign({}, N_SIT, { fw: -1, dir: -N_SIT.dir })); return { N: [s.wrN[0] * -1, s.wrN[1]], F: [s.wrF[0] * -1, s.wrF[1]] }; })();   // sitChair wrists as absolute (forward-positive) targets
  function nateeState(t) {
    const turn = ss(T_TURN[0], T_TURN[1], t), typing = t < T_TYPE_END;
    const tap = typing ? 1 - ss(T_TYPE_END - .15, T_TYPE_END, t) : 0;
    const HF = TYPE_HF === 'lap' ? nSitW.F : TYPE_HF;   // 'lap' = far hand stays on the lap (sitChair far wrist), only the near hand types
    const hN0 = [TYPE_HN[0] + 1.6 * Math.sin(t * 19) * tap, TYPE_HN[1] + 2.2 * Math.max(0, Math.sin(t * 23)) * tap], hF0 = TYPE_HF === 'lap' ? HF : [HF[0] + 1.4 * Math.sin(t * 17 + 1.3) * tap, HF[1] + 2.0 * Math.max(0, Math.sin(t * 21 + .7)) * tap];
    const laugh = ss(12.1, 12.3, t) * (1 - ss(12.9, 13.3, t));   // N2 [laughs softly]: small shoulder bounce at the start of the line
    const st = { t, sit: 1, hipH: 80, fw: -1, fN: [58, -10], fF: [76, -10],
      lean: lerp(N_TYPE.lean, N_SIT.lean, turn) + .018 * laugh * Math.sin(t * 22),
      dir: -lerp(N_TYPE.dir, N_SIT.dir, turn),
      hN: [lerp(hN0[0], nSitW.N[0], turn), lerp(hN0[1], nSitW.N[1], turn)], hF: [lerp(hF0[0], nSitW.F[0], turn), lerp(hF0[1], nSitW.F[1], turn)],
      hair: 'A', blink: blinkK(t, 3) };
    st.handN = turn < .5 ? TYPE_HAND : 'relax'; st.handF = turn < .5 && TYPE_HF !== 'lap' ? TYPE_HAND : 'relax';
    // face: focused on the screen -> eyes up to Phakin at P1 (0.40–0.56) -> happy from the end of P1 (good news) -> N1/N2 happy
    const up = ss(T_LOOK_UP[0], T_LOOK_UP[1], t), joy = ss(3.0, 3.6, t);
    st.E = N.exprMix(N.EXPR.neutral, N.EXPR.happy, joy);
    st.look = [lerp(0, -.55, up), lerp(.55, -.12, up)];   // look x is screen-space in the module: negative = toward Phakin (screen-left) st.pitch = lerp(1.5, 0, up);
    const mk = mouthKey(t, 'นที'); MOUTH_LOG['นที'] = mk; if (mk) st.mouth = mk;
    if (DOC_OPT === 'B' && t >= 7.03) { st.props = LAP_MID ? { F: [NP.chair(), deskP(), docOnDesk()], mid: [laptopAt(LAP_DX)] } : { F: [NP.chair(), deskP(), docOnDesk(), laptopAt(LAP_DX)] }; return st; }
    st.props = LAP_MID ? { F: [NP.chair(), deskP()], mid: [laptopAt(LAP_DX)] } : { F: [NP.chair(), deskP(), laptopAt(LAP_DX)] };   // mid = drawn over the far arm/body, under the near leg/arm
    return st;
  }

  /* ---------- Phakin ---------- */
  const P_STAND = P.POSE.standStill(.4);
  function phakinState(t) {
    const lean = ss(CUP_T.lean[0], CUP_T.lean[1], t) * (1 - ss(CUP_T.up[0], CUP_T.up[1], t));
    const st = { t, fw: 1, dir: .55, fN: [-8, -10], fF: [9, -10], lean: .02 + .48 * lean, breath: 1, hair: 'A', blink: blinkK(t, 11) };
    // hands: shot 1 doc up (near) + mug low (far) · after the off-screen swap (in shot 2): mug in the near hand, doc low in the far hand
    const swapped = t >= 5.0;
    if (!swapped) {
      const show = ss(.15, .55, t);
      st.hN = [lerp(-4 + 0, 40, show), lerp(-150, -212, show)]; st.handN = 'pinch'; st.hFr = [3, 98]; st.handF = 'grip';
      st.props = { F: [mugInHand('F')], top: [docInHand(show)] };
    } else {
      // after the off-screen swap: mug in the near hand at the waist, lowered onto Natee's desk (base touches at CUP_T.down[1] = 9.15), released at CUP_T.rel;
      // doc kept low in the far hand by the thigh (absolute target, so the far hand does not swing forward when he leans)
      if (!MUG.tgt) solveMug(st);
      const dn = ss(CUP_T.down[0], CUP_T.down[1], t), back = ss(CUP_T.up[0] + .1, CUP_T.up[1], t);
      st.hN = t < CUP_T.rel ? [lerp(MUG.hold[0], MUG.tgt[0], dn), lerp(MUG.hold[1], MUG.tgt[1], dn)] : [lerp(MUG.tgt[0], MUG.rest[0], back), lerp(MUG.tgt[1], MUG.rest[1], back)];
      st.handN = t < CUP_T.rel ? 'grip' : 'relax'; st.hF = [2, -150]; st.handF = 'pinch';
      st.props = { F: [docLow()], N: t < CUP_T.rel ? [mugInHand('N')] : [] };
      // s01_2 options for the doc in shots 3–5 (user to choose; ?docopt=A|B, default = s01_1 behaviour above)
      if (DOC_OPT === 'none') { st.hF = undefined; st.hFr = [3, 98]; st.handF = 'relax'; st.props = { N: st.props.N }; }   // s01_3: far hand hangs (same hFr as the shot 1 hanging pose), no doc
      if (DOC_OPT === 'A') { st.hF = undefined; st.hFr = DOC_A_HFR; st.handF = 'pinch'; st.props = { mid: [docChest()], N: st.props.N }; }   // (A) far hand holds the doc flat against the chest (moves with the torso)
      if (DOC_OPT === 'B' && t >= 7.03) { st.hF = undefined; st.hFr = [3, 98]; st.handF = 'relax'; st.props = { N: st.props.N }; }                          // (B) from the cut into shot 3 (7.03) the doc lies on Natee's desk (under the mug), far hand empty
    }
    st.E = 'friendlySmile';
    const lookDesk = ss(8.4, 8.7, t) * (1 - ss(9.5, 9.9, t)); st.look = [lerp(.35, .3, lookDesk), lerp(.05, .75, lookDesk)];
    const mk = mouthKey(t, 'ภาคิน'); MOUTH_LOG['ภาคิน'] = mk; if (mk) st.mouth = mk;
    return st;
  }
  const toPakinLocal = (wx, wy) => [(wx - PX) / PS2, (wy - GY) / PS2];   // fw = 1, so local x is forward-positive
  // mug base point for a rig: the fist centre (wrist + 12 along the forearm) + 15 ahead (fw) + 15 down, so the fist holds the back of the mug and the body shows in front
  const mugBase = (s, side) => { const w = s['wr' + side], e = s['el' + side], d = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1; return [w[0] + (w[0] - e[0]) / d * 12 + 15 * s.fw, w[1] + (w[1] - e[1]) / d * 12 + 15]; };
  function mugInHand(side) { return (c, s) => { const b = mugBase(s, side); c.save(); c.translate(b[0], b[1]); mug(c); c.restore(); }; }
  const MUG = {};
  function solveMug(st0) {   // find the near-hand target that puts the mug base on CUP_ON_DESK with the lean at the contact time (3 fixed-point passes)
    const want = toPakinLocal(CUP_ON_DESK[0], CUP_ON_DESK[1]), lean = .02 + .48 * ss(CUP_T.lean[0], CUP_T.lean[1], CUP_T.down[1]);
    let tg = [want[0] - 27, want[1] - 25];
    for (let i = 0; i < 6; i++) { const s = P.rig(Object.assign({}, st0, { lean, hN: tg, hF: [-14, -152] })), b = mugBase(s, 'N'); tg = [tg[0] + want[0] - b[0], tg[1] + want[1] - b[1]]; }
    const s = P.rig(Object.assign({}, st0, { lean, hN: tg, hF: [-14, -152] })); MUG.err = Math.hypot(...mugBase(s, 'N').map((v, i) => v - want[i])) * PS2;   // world px left over (reach limit)
    MUG.tgt = tg; MUG.hold = [40, -178];
    const r = P.rig(Object.assign({}, st0, { lean: .02, hN: undefined, hNr: [-4, 98] })); MUG.rest = [r.wrN[0], r.wrN[1]];
    window.S01_MUG = MUG;
  }
  function docInHand(show) { return (c, s) => { if (show < .05) return; const w = s.wrN; c.save(); c.translate(w[0] + 4 * s.fw, w[1] - 6); c.globalAlpha = 1; docSheet(c, true); c.restore(); }; }
  function docChest() { return (c, s) => { const w = s.wrF; c.save(); c.translate(w[0] + 2 * s.fw, w[1] - 10); c.rotate(-.06); c.scale(.92, .92); docSheet(c, true); c.restore(); }; }
  // (B) doc lying flat on Natee's desk, between the laptop and Natee (desk spans local x -178..-28, laptop deck -72..-154): parallelogram in the desk's 3/4 view,
  //     drawn after the desk and before the laptop, so the laptop overlaps its far end (Natee's local units, fw = -1)
  function docOnDesk() { return (c, s) => { c.save(); c.translate(-34, -142); c.scale(-1, 1); c.lineJoin = 'round'; c.lineWidth = 2; c.strokeStyle = '#1c2232'; c.fillStyle = '#fbf8ef';
    c.beginPath(); c.moveTo(0, -1); c.lineTo(44, -1); c.lineTo(52, -7); c.lineTo(8, -7); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#b83a2e'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(22, -3); c.lineTo(36, -3); c.stroke(); c.restore(); }; }
  function docLow() { return (c, s) => { const w = s.wrF; c.save(); c.translate(w[0] + 3, w[1] + 4); c.rotate(.5); c.scale(.92, .92); docSheet(c, false); c.restore(); }; }

  /* ---------- camera per shot (push-in 6.5 % over the shot, eased) ---------- */
  const PUSH = .065;
  const SH = [
    { t0: 0, t1: 3.74, cx: 360, cy: 772, z: 1.08 },     // 1 wide office, P1
    { t0: 3.74, t1: 7.03, cx: 452, cy: null, z: 1.95, head: 'N' },   // 2 Natee typing -> turns, N1
    { t0: 7.03, t1: 11.74, cx: 262, cy: null, z: 1.55, head: 'P' },  // 3 Phakin sets the mug down, P2
    { t0: 11.74, t1: 16.95, cx: 430, cy: null, z: 2.05, head: 'N' }, // 4 Natee laughs softly, N2 · s01_2: cx 455 -> 430 so the mug on the desk is inside the left edge
    { t0: 16.95, t1: 22.0, cx: 315, cy: null, z: 1.25, head: 'P' }   // 5 two-shot, P3, hold · s01_2: z 1.38 -> 1.25, cx 330 -> 315 so Phakin's near elbow clears the left edge
  ];
  if (CUP_MODE === 'ext') { SH[3].cx = 400; SH[3].z = 1.93; }   // cup=ext: shot 4 wider so the mug at x 243–292 stays inside the left edge to the end of the push
  if (new URLSearchParams(location.search).get('cam') === 's01_1') { SH[3].cx = 455; SH[3].z = 2.05; SH[4].cx = 330; SH[4].z = 1.38; }   // QA only: stage 1 framing, for the pixel diff against stage 1
  const headW = (who, t) => { if (who === 'N') { const s = N.rig(nateeState(t)); return [NX + s.head[0] * S, GY + s.head[1] * S]; } const s = P.rig(phakinState(t)); return [PX + s.head[0] * PS2, GY + s.head[1] * PS2]; };
  function initCam() { INIT = true; for (const s of SH) if (s.head) { const ref = s.head === 'N' ? (s.t0 < 5 ? 4.9 : s.t0 + 1) : s.t0 + 1.5, h = headW(s.head, ref), zm = s.z * (1 + PUSH / 2); s.cy = h[1] + (.5 - .43) * H / zm; s.headRef = h; } }   // speaker's head at y ≈ 0.43 of the frame (lazy: needs engine mouthAt)
  function camFor(i, t) { if (!INIT) initCam(); const s = SH[i], u = clamp((t - s.t0) / (s.t1 - s.t0)), k = u * u * (3 - 2 * u), z = s.z * (1 + PUSH * k);
    camera.x = s.cx; camera.y = s.cy; camera.zoom = z; camera.rotation = 0; camera.sx = 0; camera.sy = 0; return { cx: s.cx, cy: s.cy, z }; }

  /* ---------- draw one shot ---------- */
  const STATE = (window.S01_STATE = {});
  function draw(t, i) {
    const C = camFor(i, t);
    ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2); ctx.scale(C.z, C.z); ctx.translate(-C.cx, -C.cy);
    drawBG();
    const nst = nateeState(t), pst = phakinState(t);
    const ns = N.draw(ctx, NX, GY, S, nst);
    if (t >= CUP_T.rel) { ctx.save(); ctx.translate(CUP_ON_DESK[0], CUP_ON_DESK[1]); ctx.scale(PS2, PS2); mug(ctx); ctx.restore(); }
    ctx.save(); ctx.fillStyle = 'rgba(60,36,18,.25)'; ctx.beginPath(); ctx.ellipse(PX + 6, GY + 3, 70, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    const ps = P.draw(ctx, PX, GY, S, pst);
    ctx.restore();
    STATE.t = t; STATE.shot = i + 1; STATE.cam = C; STATE.nRig = ns; STATE.pRig = ps; STATE.nMouth = nst.mouth || null; STATE.pMouth = pst.mouth || null;
    STATE.toScreen = (wx, wy) => [W / 2 + (wx - C.cx) * C.z, H / 2 + (wy - C.cy) * C.z];
    STATE.nW = p => [NX + p[0] * S, GY + p[1] * S]; STATE.pW = p => [PX + p[0] * PS2, GY + p[1] * PS2];
  }
  return { draw, SH, NX, PX, GY, S, PS2, CUP_T, nateeState, phakinState };
})();
window.S01 = S01;
