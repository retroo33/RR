/* =====================================================================
   NO WAY BUT UP EP.01 — S07 "A STRANGER'S KINDNESS" (120.60–142.60, Soft Warm) + S09 "NO WAY BUT UP" (164.60–185.20, Soft Warm) · stage s79_1
   Shots approved by the user 2026-11-27 (answers 1–8 = option ก; SFX-19 and SFX-20 dropped). Cuts in the middle of silences, 0.3 s dissolve
   (engine cutHalf7), push-in 6.5 % per shot. Looks: LOOKS rows patched by build_s79_stage1.py.
   Characters: locked NATEE6B (v6b) + NATEE_PROPS6B, locked MEENA2 (v2, default module) + MEENA_PROPS2 wallet. Engine helpers only
   (W, H, RS, ctx, camera, clamp, lerp, ss, hash, mouthAt).
   S07: new location, a small café (back wall + window + counter, no signs/text). Natee seated at the window table (chair + table, facing right),
        Meena stands at the table facing left holding the wallet in her FAR hand, places it with the far arm, then turns and walks to the counter.
   S09: Natee's rented room again — the room code of src/s06_s08.js is reused through the S68_ROOM export the builder adds in memory
        (that file is not edited). Phone on the desk (vibrates), notification cards = round orange icon + blank bars (no text). Fade to black after the VO.
   ===================================================================== */
const S79 = (() => {
  const N = window.NATEE6B, NP = window.NATEE_PROPS6B, M = window.MEENA, PP = window.MEENA_PROPS2, R = window.S68_ROOM;
  const GY = 1000, S = 1.3, OL = '#1c2232', S2 = S * M.SZ;
  const PUSH = .065;
  // ---- S07 layout (world x) ----
  const SX = 330, TX = 464, TR = 98, TOP = GY - 150 * S;      // Natee's seat, table centre / half width, table top (= the lowest wrist height of the rig, -150)
  const MX0 = 500, MX1 = 860;                                  // Meena at the table / at the counter
  const WINC = { x0: 470, x1: 740, y0: 250, y1: 600 }, COUNTER = { x0: 770, x1: 1010 };
  const T7 = { place: [122.85, 123.55], rel: 123.55, back: [123.9, 124.6], pick: [128.62, 129.1], lift: [129.1, 129.9], takeOff: 129.0, turn: 135.5, walk: [135.7, 138.8] };
  // ---- S09 layout ----
  const SEAT_X = R.SEAT_X || 610, DESK_TOP = GY - 142 * S, PH_X = SEAT_X + 66 * S, N9X = [470, 590];   // phone lies on the desk at PH_X; Natee goes from 470 to 590
  const T9 = { vib: [164.9, 166.3], turn: 165.45, walk: [167.4, 168.75], pick: [168.75, 169.05], lift: [169.05, 169.6], card1: 169.9, card2: 171.85, down: [177.55, 178.35], rel: 178.3, back: [178.5, 179.4], fade: [183.3, 184.3] };
  let INIT = false;

  const blinkK = (t, seed) => { const per = 3.2 + hash(seed) * 1.5, ph = (t + hash(seed * 7.1) * per) % per; return ph < .07 ? ph / .07 : ph < .15 ? 1 - (ph - .07) / .08 : 0; };
  const mouthKey = (t, spk) => { const m = mouthAt(t, spk); return m < .1 ? null : m < .32 ? 'ou' : m < .6 ? 'oh' : 'ah'; };   // 'ee' (teeth) never used
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const L2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const bump = (a, b, t) => ss(a, (a + b) / 2, t) * (1 - ss((a + b) / 2, b, t));
  const exprAt = (Lib, mix, t, L) => { let i = 0; while (i + 1 < L.length && t >= L[i + 1][0]) i++; const cur = L[i][1], prev = i ? L[i - 1][1] : cur, k = i ? ss(L[i][0], L[i][0] + .3, t) : 1;
    return k >= 1 ? cur : mix(Lib[prev] || Lib.neutral, Lib[cur] || Lib.neutral, k); };

  /* ---------- reference rigs (computed once) ---------- */
  const SIT = N.POSE.sitChair(.4), R_SIT = N.rig(SIT), SIT_F = R_SIT.wrF.slice();
  const R_STAND = N.rig(N.POSE.stand(.4)), STAND_W = { N: R_STAND.wrN.slice(), F: R_STAND.wrF.slice() };
  const HN_REST = [56, -150], HN_HOLD = [46, -118];
  // Meena: carry state (wallet in the FAR hand at waist), place target, release pose -> where the wallet lies on the table
  const MFW = -1, MDIR = -.55;
  const mBase = t => ({ t, dir: MDIR, fw: MFW, breath: 2.2, hNr: [-3, 96], hFr: [3, 96], fN: [-7, -10], fF: [8, -10], hair: undefined });
  const CARRY_R = [30, 66];
  const fwd = w => [MFW * w[0], w[1]];
  const M_CARRY = fwd(M.rig(Object.assign(mBase(.4), { hFr: CARRY_R })).wrF), M_PLACE = [52, -161], M_HANG = fwd(M.rig(mBase(.4)).wrF);
  const rigRel = M.rig(Object.assign(mBase(.4), { dir: .62 * MFW, lean: .09, headTilt: .07, headFwd: 1.5, hF: M_PLACE, hNr: [-2, 95], fN: [-4, -10], fF: [12, -10], look: [.25, .8], pitch: 2.4 }));
  const WAL_P = (() => { const w = rigRel.wrF, e = rigRel.elF, d = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1; return [w[0] + (w[0] - e[0]) / d * 19, w[1] + (w[1] - e[1]) / d * 19 + 1]; })();
  const WAL_W = [MX0 + WAL_P[0] * S2, GY + WAL_P[1] * S2];            // wallet on the table (world)
  const HN_WAL = [(WAL_W[0] - SX) / S, -150];                          // Natee's wrist target on the wallet (rig units)

  /* ---------- background A: café (static, cached once per RS at 2x) ---------- */
  const BG = { rs: 0, c: null, x0: -120, y0: -80, w: 1160, h: 1500, k: 2 };
  function buildBG7() {
    const k = BG.k * RS, c = document.createElement('canvas'); c.width = Math.ceil(BG.w * k); c.height = Math.ceil(BG.h * k);
    const x = c.getContext('2d'); x.scale(k, k); x.translate(-BG.x0, -BG.y0); x.lineJoin = 'round'; x.lineCap = 'round';
    const X0 = BG.x0, X1 = BG.x0 + BG.w; let g;
    g = x.createLinearGradient(0, -80, 0, GY); g.addColorStop(0, '#d8c3a1'); g.addColorStop(.75, '#e2cfae'); g.addColorStop(1, '#d3bd9a'); x.fillStyle = g; x.fillRect(X0, BG.y0, BG.w, GY - BG.y0);
    // wainscot (lower wall) + rail
    x.fillStyle = '#8b6a4a'; x.fillRect(X0, GY - 250, BG.w, 250); x.strokeStyle = OL; x.lineWidth = 2.6; x.beginPath(); x.moveTo(X0, GY - 250); x.lineTo(X1, GY - 250); x.stroke();
    x.strokeStyle = 'rgba(40,24,12,.35)'; x.lineWidth = 2; for (let px = X0 + 60; px < X1; px += 120) { x.beginPath(); x.moveTo(px, GY - 244); x.lineTo(px, GY - 16); x.stroke(); }
    x.fillStyle = '#6c4f36'; x.fillRect(X0, GY - 16, BG.w, 16);
    // window light + window (daylight, plain blocks outside)
    g = x.createRadialGradient((WINC.x0 + WINC.x1) / 2, (WINC.y0 + WINC.y1) / 2, 30, (WINC.x0 + WINC.x1) / 2, 450, 640); g.addColorStop(0, 'rgba(255,232,190,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(X0, BG.y0, BG.w, GY - BG.y0);
    g = x.createLinearGradient(0, WINC.y0, 0, WINC.y1); g.addColorStop(0, '#f6e6c4'); g.addColorStop(1, '#ead2a6'); x.fillStyle = g; x.fillRect(WINC.x0, WINC.y0, WINC.x1 - WINC.x0, WINC.y1 - WINC.y0);
    x.fillStyle = 'rgba(176,146,112,.5)'; for (const [bx, bw, bh] of [[WINC.x0 + 10, 60, 130], [WINC.x0 + 80, 52, 190], [WINC.x0 + 140, 58, 110], [WINC.x0 + 206, 40, 160]]) x.fillRect(bx, WINC.y1 - bh, bw, bh);
    x.fillStyle = 'rgba(120,150,96,.55)'; x.beginPath(); x.ellipse(WINC.x0 + 60, WINC.y1 - 10, 70, 34, 0, 0, Math.PI * 2); x.fill(); x.beginPath(); x.ellipse(WINC.x1 - 50, WINC.y1 - 6, 64, 28, 0, 0, Math.PI * 2); x.fill();   // street trees (plain blobs)
    x.strokeStyle = '#6a4f38'; x.lineWidth = 12; x.strokeRect(WINC.x0, WINC.y0, WINC.x1 - WINC.x0, WINC.y1 - WINC.y0); x.lineWidth = 7; x.beginPath(); x.moveTo((WINC.x0 + WINC.x1) / 2, WINC.y0); x.lineTo((WINC.x0 + WINC.x1) / 2, WINC.y1); x.stroke();
    x.fillStyle = '#6a4f38'; x.fillRect(WINC.x0 - 14, WINC.y1 + 4, WINC.x1 - WINC.x0 + 28, 10);
    // floor (warm boards) + sun patch
    g = x.createLinearGradient(0, GY, 0, BG.y0 + BG.h); g.addColorStop(0, '#9b7650'); g.addColorStop(1, '#6e5238'); x.fillStyle = g; x.fillRect(X0, GY, BG.w, BG.y0 + BG.h - GY);
    x.strokeStyle = 'rgba(40,26,14,.32)'; x.lineWidth = 2; for (let py = GY + 26, i = 0; py < BG.y0 + BG.h; py += 30 + i * 9, i++) { x.beginPath(); x.moveTo(X0, py); x.lineTo(X1, py); x.stroke(); }
    x.fillStyle = 'rgba(255,224,170,.18)'; x.beginPath(); x.moveTo(WINC.x0 - 20, GY + 20); x.lineTo(WINC.x1 - 20, GY + 20); x.lineTo(WINC.x1 - 150, GY + 230); x.lineTo(WINC.x0 - 190, GY + 230); x.closePath(); x.fill();
    // framed abstract picture (colour blocks, no text) + plant at the left
    x.fillStyle = '#f1e6cf'; x.strokeStyle = OL; x.lineWidth = 2.6; rr(x, 120, 300, 130, 150, 4); x.fill(); x.stroke();
    x.fillStyle = '#c98f4c'; x.fillRect(136, 318, 46, 70); x.fillStyle = '#7c9a86'; x.fillRect(188, 340, 46, 90); x.fillStyle = '#b5614d'; x.fillRect(136, 396, 46, 34);
    x.fillStyle = '#7b5a3e'; x.strokeStyle = OL; rr(x, 18, GY - 90, 60, 74, 5); x.fill(); x.stroke(); x.fillStyle = '#5c8a62';
    for (const [lx, ly, r, a] of [[48, GY - 130, 46, -.5], [30, GY - 120, 40, -1.1], [66, GY - 126, 40, .2], [46, GY - 170, 36, -.2]]) { x.save(); x.translate(lx, ly); x.rotate(a); x.beginPath(); x.ellipse(0, -r * .5, 13, r * .6, 0, 0, Math.PI * 2); x.fill(); x.stroke(); x.restore(); }
    // pendant lamps
    for (const lx of [210, 620, 900]) { x.strokeStyle = OL; x.lineWidth = 2.2; x.beginPath(); x.moveTo(lx, BG.y0); x.lineTo(lx, 120); x.stroke(); x.fillStyle = '#c98f4c'; x.beginPath(); x.moveTo(lx - 34, 170); x.quadraticCurveTo(lx, 90, lx + 34, 170); x.closePath(); x.fill(); x.stroke();
      g = x.createRadialGradient(lx, 176, 4, lx, 176, 120); g.addColorStop(0, 'rgba(255,226,160,.38)'); g.addColorStop(1, 'rgba(255,226,160,0)'); x.fillStyle = g; x.fillRect(lx - 130, 150, 260, 220); }
    // counter (right): wood front, light top, espresso machine (plain box + two group heads), cups, shelf with jars. No text, no signs.
    const C0 = COUNTER.x0, C1 = COUNTER.x1, CT = GY - 280;
    x.fillStyle = '#7a5a3e'; x.strokeStyle = OL; x.lineWidth = 2.6; rr(x, C0, CT + 12, C1 - C0, GY - 16 - CT - 12, 3); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(30,18,8,.4)'; x.lineWidth = 2; for (let px = C0 + 40; px < C1; px += 48) { x.beginPath(); x.moveTo(px, CT + 22); x.lineTo(px, GY - 24); x.stroke(); }
    x.fillStyle = '#d9c4a2'; x.strokeStyle = OL; x.lineWidth = 2.6; rr(x, C0 - 10, CT, C1 - C0 + 20, 14, 3); x.fill(); x.stroke();
    x.fillStyle = '#9ea6b0'; rr(x, C0 + 30, CT - 118, 130, 118, 6); x.fill(); x.stroke(); x.fillStyle = '#7b838e'; rr(x, C0 + 30, CT - 118, 130, 26, 6); x.fill(); x.stroke();
    x.fillStyle = '#4a5160'; for (const gx of [C0 + 62, C0 + 112]) { rr(x, gx, CT - 52, 22, 20, 3); x.fill(); x.stroke(); }
    x.fillStyle = '#2f3540'; rr(x, C0 + 48, CT - 14, 96, 8, 2); x.fill();
    x.fillStyle = '#f6f1e6'; for (const [cx, cy] of [[C0 + 190, CT - 24], [C0 + 216, CT - 24], [C0 + 203, CT - 48]]) { rr(x, cx - 11, cy, 22, 24, 4); x.fill(); x.stroke(); }
    x.fillStyle = '#6a4b36'; rr(x, C0 - 6, 330, C1 - C0 + 12, 12, 2); x.fill(); x.stroke();   // shelf
    for (const [jx, jc] of [[C0 + 14, '#c98f4c'], [C0 + 62, '#b5614d'], [C0 + 110, '#7c9a86'], [C0 + 158, '#d9c4a2'], [C0 + 206, '#c98f4c']]) { x.fillStyle = jc; rr(x, jx, 280, 34, 50, 5); x.fill(); x.stroke(); }
    // floor shadows
    x.fillStyle = 'rgba(30,18,8,.28)'; for (const [cx, rx] of [[TX, 120], [(C0 + C1) / 2, 130], [SX - 4, 52]]) { x.beginPath(); x.ellipse(cx, GY + 5, rx, 9, 0, 0, Math.PI * 2); x.fill(); }
    BG.c = c; BG.rs = RS;
  }
  const drawBG7 = () => { if (BG.rs !== RS || !BG.c) buildBG7(); ctx.drawImage(BG.c, BG.x0, BG.y0, BG.w, BG.h); };
  // café table (round top, one pedestal) + plain white cup with saucer (no logo)
  function table7() {
    ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = OL; ctx.lineWidth = 2.6;
    ctx.fillStyle = '#5c4230'; ctx.beginPath(); ctx.ellipse(TX, GY - 3, 36, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6f5238'; rr(ctx, TX - 6, TOP + 8, 12, GY - TOP - 10, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8a6346'; ctx.beginPath(); ctx.ellipse(TX, TOP + 4, TR, 11, 0, 0, Math.PI); ctx.lineTo(TX - TR, TOP - 2); ctx.lineTo(TX + TR, TOP - 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(TX, TOP + 4, TR, 11, 0, 0, Math.PI); ctx.stroke();
    ctx.fillStyle = '#b48a63'; ctx.beginPath(); ctx.ellipse(TX, TOP - 2, TR, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,215,.25)'; ctx.beginPath(); ctx.ellipse(TX - 14, TOP - 4, TR * .5, 4, 0, 0, Math.PI * 2); ctx.fill();
    // cup + saucer on the table (x 472, right of the wallet)
    const cx = TX + 8, cy = TOP - 4; ctx.fillStyle = '#f6f1e6'; ctx.beginPath(); ctx.ellipse(cx, cy + 1, 22, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    rr(ctx, cx - 14, cy - 28, 28, 28, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#7a4a2a'; ctx.beginPath(); ctx.ellipse(cx, cy - 26, 11, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 15, cy - 15, 8, -1.3, 1.3); ctx.stroke(); ctx.restore();
  }
  const chair7 = () => (c, s) => NP.chair()(c, s);

  /* ---------- Natee S07: seated at the window table ---------- */
  const N7_EX = [[0, 'sadStill'], [122.9, 'tiredPolite'], [128.5, 'sadStill'], [139.3, 'sadStill'], [141.0, 'neutral']];
  function nat7(t) {
    const st = { t, sit: 1, hipH: 80, fw: 1, fN: [58, -10], fF: [76, -10], lean: .03, dir: .5, hair: 'A' };
    let hN = HN_REST, hand = 'relax', props = { F: [chair7()] };
    if (t >= T7.pick[0]) { hN = L2(HN_REST, HN_WAL, ss(T7.pick[0], T7.pick[1], t)); hand = 'flat'; }
    if (t >= T7.lift[0]) { hN = L2(HN_WAL, HN_HOLD, ss(T7.lift[0], T7.lift[1], t)); hand = 'pinch'; }
    if (t >= T7.pick[1]) props = { F: [chair7()], top: [PP.wallet(false, 'N')] };
    st.hN = hN; st.hF = SIT_F; st.handN = hand; st.handF = 'relax';
    // gaze: table -> Meena (turns within 0.2 s of her first word) -> wallet in the hand -> window
    let look = [.5, .55]; const toM = ss(121.11, 121.3, t); look = L2(look, [.62, -.3], toM);
    if (t >= 128.6) look = L2([.62, -.3], [.5, .6], ss(128.6, 129.0, t) * (1 - ss(129.45, 129.75, t))); // down to the wallet while he lifts it, back up to her for "ครับ"
    if (t >= 129.9) look = [.62, -.3];
    if (t >= 138.8) look = L2([.62, -.3], [.4, .85], ss(138.8, 139.3, t));
    if (t >= 140.6) look = L2([.4, .85], [.72, -.2], ss(140.6, 141.3, t));
    st.look = look; if (t >= 138.8 && t < 140.6) { st.pitch = 4; st.headDrop = 2.5; st.headFwd = 2; }
    st.blink = blinkK(t, 3); st.E = exprAt(N.EXPR, N.exprMix, t, N7_EX);
    const talk = mouthKey(t, 'นที'); if (talk) st.mouth = talk;
    st.props = props; return { st, x: SX };
  }

  /* ---------- Meena S07 ---------- */
  const M7_EX = [[0, 'gentleConcern'], [122.9, 'smallSmile'], [130.3, 'softSmile'], [133.2, 'partingSmile'], [135.6, 'smallSmile']];
  function mee7(t) {
    let st, x = MX0, fw = MFW, props = null;
    if (t < T7.turn) {
      st = mBase(t); const kp = ss(T7.place[0], T7.place[1], t), kb = ss(T7.back[0], T7.back[1], t);
      let hF = null;
      if (t < T7.place[0]) { st.hFr = CARRY_R; st.handF = 'pinch'; props = { top: [PP.wallet(false, 'F')] }; }
      else if (t < T7.rel) { hF = L2(M_CARRY, M_PLACE, kp); st.handF = kp > .85 ? 'flat' : 'pinch'; props = { top: [PP.wallet(kp > .7, 'F')] }; }
      else { hF = L2(M_PLACE, M_HANG, kb); st.handF = kb > .5 ? 'relax' : 'flat'; }
      if (hF) { st.hF = hF; delete st.hFr; }
      const lk = bump(T7.place[0] - .1, T7.back[1], t);       // looks down at the table while placing
      st.lean = lerp(.02, .09, lk); st.headTilt = lerp(0, .07, lk); st.headFwd = lerp(0, 1.5, lk); st.pitch = lerp(0, 2.4, lk); if (lk > .02) st.look = L2([-.3, .1], [.25, .8], lk);
      st.handN = 'relax';
    } else {
      fw = 1; const u = clamp((t - T7.walk[0]) / (T7.walk[1] - T7.walk[0])), dist = MX1 - MX0, cyc = Math.max(.5, Math.round(dist / 103 * 2) / 2);
      x = lerp(MX0, MX1, u); const moving = t >= T7.walk[0] && t < T7.walk[1];
      st = { t, walk: moving ? 1 : 0, ph: (u * cyc) % 1, stride: 27 * ss(T7.walk[0], T7.walk[0] + .25, t) * (1 - ss(T7.walk[1] - .3, T7.walk[1], t)), lean: .02, fw: 1, dir: .6, armSwing: 15, armLift: 7 };
      if (!moving) { Object.assign(st, { walk: 0, dir: .6, fw: 1, breath: 2.2, hNr: [-3, 96], hFr: [3, 96], fN: [-7, -10], fF: [8, -10] }); delete st.stride; delete st.ph; delete st.lean; }
    }
    st.blink = blinkK(t, 11); st.E = exprAt(M.EXPR, M.exprMix, t, M7_EX);
    const talk = mouthKey(t, 'มีนา'); if (talk) st.mouth = talk;
    if (props) st.props = props; return { st, x };
  }

  /* ---------- Natee S09: standing in the room ---------- */
  const N9_EX = [[0, 'sadStill'], [166.0, 'hesitate'], [172.6, 'doubt'], [175.0, 'heldAnger'], [179.4, 'sadStill'], [180.9, 'resolute']];
  const CH_REL = [42, 34];                                                     // phone at the chest (S06 shot 5 posture)
  let CH_ABS = null, PICK_ABS = null, DOWN_ABS = null;
  function nat9(t) {
    const kw = ss(T9.walk[0], T9.walk[1], t), x = lerp(N9X[0], N9X[1], kw), walking = t >= T9.walk[0] && t < T9.walk[1] + .1;
    let st;
    if (walking && t < T9.walk[1]) { const u = clamp((t - T9.walk[0]) / (T9.walk[1] - T9.walk[0])), cyc = Math.max(.5, Math.round((N9X[1] - N9X[0]) / 111 * 2) / 2);
      st = { t, walk: 1, ph: (u * cyc) % 1, stride: 28 * ss(T9.walk[0], T9.walk[0] + .25, t) * (1 - ss(T9.walk[1] - .3, T9.walk[1], t)), lean: .02, fw: 1, dir: .55, hair: 'A' }; }
    else st = { t, fw: 1, dir: .55, fN: [-8, -10], fF: [9, -10], lean: .02, hair: 'A' };
    let props = null, hN = null, hand = 'relax';
    const PICK = PICK_ABS, CH = CH_ABS, DOWN = DOWN_ABS;
    if (t >= T9.pick[0]) { hN = L2(STAND_W.N, PICK, ss(T9.pick[0], T9.pick[1], t)); hand = 'flat'; }
    if (t >= T9.pick[1]) { hN = L2(PICK, CH, ss(T9.lift[0], T9.lift[1], t)); hand = ss(T9.pick[1], T9.pick[1] + .1, t) > .5 ? 'grip' : 'flat'; }
    if (t >= T9.lift[1]) { hN = CH; hand = 'grip'; }
    if (t >= T9.down[0]) hN = L2(CH, DOWN, ss(T9.down[0], T9.down[1], t));
    if (t >= T9.rel) { hand = 'flat'; hN = t < T9.back[0] ? DOWN : L2(DOWN, STAND_W.N, ss(T9.back[0], T9.back[1], t)); if (t >= T9.back[1] - .3) hand = 'relax'; }
    if (hN) st.hN = hN, st.handN = hand;
    const inHand = t >= T9.pick[1] && t < T9.rel;
    if (inHand) props = { top: [NP.phone('N'), notif9(t)] };
    // gaze
    let look = [.6, -.3];                                                      // window (right)
    if (t >= T9.turn) look = L2([.6, -.3], [.3, .8], ss(T9.turn, T9.turn + .2, t));   // looks at the phone on the desk
    if (t >= T9.lift[1]) look = [.25, .85];                                    // reading
    if (t >= 173.74) { st.pitch = 5; st.headDrop = 2.5; st.headFwd = 2; }
    if (t >= 177.2) look = L2([.25, .85], [.3, .7], ss(177.2, 177.6, t));
    if (t >= 179.6) look = L2([.3, .7], [.6, -.3], ss(179.6, 180.5, t));
    if (t >= 179.6) { const k = 1 - ss(179.6, 180.4, t); st.pitch = 5 * k; st.headDrop = 2.5 * k; st.headFwd = 2 * k; }
    st.look = look; st.blink = blinkK(t, 5); st.E = exprAt(N.EXPR, N.exprMix, t, N9_EX);
    if (props) st.props = props;
    return { st, x };
  }
  // notification cards on the phone screen (round orange icon + blank bars; no text); same anchor as the S06 notification
  function notif9(t) { const k1 = ss(T9.card1, T9.card1 + .25, t), k2 = ss(T9.card2, T9.card2 + .25, t); return (c, s) => {
    if (k1 <= 0) return;
    const w = s.wrN, el = s.elN, d = Math.hypot(w[0] - el[0], w[1] - el[1]) || 1, u = [(w[0] - el[0]) / d, (w[1] - el[1]) / d], p = [w[0] + u[0] * 13, w[1] + u[1] * 13];
    c.save(); c.translate(p[0], p[1]); c.rotate(-.12 * s.fw); rr(c, -6.5, -15.5, 13, 29, 2); c.clip();
    const card = (y, kk, bars) => { c.save(); c.globalAlpha = kk; c.translate(0, lerp(-6, 0, kk)); c.fillStyle = '#e8ebef'; rr(c, -5.6, y, 11.2, 7.4, 1.4); c.fill();
      c.fillStyle = '#e6a07a'; c.beginPath(); c.arc(-2.9, y + 3.7, 2.2, 0, Math.PI * 2); c.fill(); c.fillStyle = '#9aa3b0'; c.fillRect(.4, y + 1.7, bars[0], 1.1); c.fillRect(.4, y + 4, bars[1], 1.0); c.restore(); };
    card(-14.6, k1, [4.2, 3.0]); if (k2 > 0) card(-6.4, k2, [3.6, 4.4]); c.restore(); }; }
  // phone lying on the desk (S09): vibrates 164.9–166.3 with a thin light ring; after 178.3 it lies face down
  function phoneDesk(t) {
    const vib = t >= T9.vib[0] && t < T9.vib[1], jx = vib ? Math.sin(t * 90) * 1.6 : 0, down = t >= T9.rel, on = t < T9.pick[1];
    if (!on && !down) return; const x = PH_X + jx, y = DESK_TOP;
    ctx.save(); ctx.translate(x, y); ctx.scale(S, S); ctx.lineJoin = 'round'; ctx.lineWidth = 2.2; ctx.strokeStyle = OL;
    ctx.fillStyle = down ? '#2b303c' : '#20242e'; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(18, 0); ctx.lineTo(22, -4.5); ctx.lineTo(-14, -4.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!down) { ctx.fillStyle = vib ? '#9bb8de' : '#3d5f86'; ctx.beginPath(); ctx.moveTo(-15.5, -.9); ctx.lineTo(15.5, -.9); ctx.lineTo(18.5, -3.7); ctx.lineTo(-12.5, -3.7); ctx.closePath(); ctx.fill();
      if (vib) { ctx.globalAlpha = .35 + .25 * Math.sin(t * 40); ctx.strokeStyle = '#ffe3b0'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(2, -2.4, 34, 9, 0, 0, Math.PI * 2); ctx.stroke(); } }
    else { ctx.fillStyle = '#3a4150'; ctx.beginPath(); ctx.arc(8, -2.4, 1.6, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  const standaloneProp = (fn, x, fw) => { ctx.save(); ctx.translate(x, GY); ctx.scale(S, S); fn(ctx, { fw }); ctx.restore(); };

  /* ---------- camera (push-in 6.5 % per shot, eased) ---------- */
  const SH = [
    { t0: 120.60, t1: 122.72, cx: 430, cy: 735, z: 1.0 },                               // S07-1 two-shot wide
    { t0: 122.72, t1: 125.99, two: 123.6, z: 1.55 },                                      // S07-2 two-shot medium: wallet placed
    { t0: 125.99, t1: 128.63, head: 'M', ref: 127.3, dx: -45, z: 2.3 },                   // S07-3 Meena close
    { t0: 128.63, t1: 130.20, head: 'N', ref: 129.3, dx: 45, z: 2.3 },                    // S07-4 Natee close
    { t0: 130.20, t1: 135.50, head: 'M', ref: 132.0, dx: -40, z: 2.3 },                   // S07-5 Meena close
    { t0: 135.50, t1: 138.80, cx: 640, cy: 735, z: 1.0 },                                 // S07-6 wide: she walks to the counter
    { t0: 138.80, t1: 142.60, headN7: 140.0, dx: 60, z: 1.7 },                            // S07-7 Natee alone, medium
    { t0: 164.60, t1: 167.30, cx: 600, cy: 740, z: 1.0 },                                 // S09-1 room wide
    { t0: 167.30, t1: 169.60, cx: 580, cy: 760, z: 1.6 },                                 // S09-2 medium: to the desk, picks up the phone
    { t0: 169.60, t1: 171.40, ins: 'phone', z: 8 },                                       // S09-3 phone insert: card 1
    { t0: 171.40, t1: 173.74, ins: 'phone', z: 8 },                                       // S09-4 phone insert: card 2
    { t0: 173.74, t1: 177.20, head: 'N9', ref: 175.5, dx: 50, z: 2.4 },                   // S09-5 Natee close
    { t0: 177.20, t1: 180.50, cx: 580, cy: 760, z: 1.6 },                                 // S09-6 medium: phone face down
    { t0: 180.50, t1: 183.02, head: 'N9', ref: 181.5, dx: 50, z: 2.4 },                   // S09-7 Natee close, window
    { t0: 183.02, t1: 185.20, hold: 13 }                                                  // S09-8 hold the last frame of shot 7 + fade to black
  ];
  const headOf = (who, t) => { let o, r, X = 0; if (who === 'M') { o = mee7(t); r = M.rig(o.st); return [o.x + r.head[0] * S2, GY + r.head[1] * S2]; }
    o = who === 'N9' ? nat9(t) : nat7(t); r = N.rig(o.st); return [o.x + r.head[0] * S, GY + r.head[1] * S]; };
  function initCam() {
    INIT = true;
    // reference wrists for S09 (absolute, forward-positive) — derived from the module rig, then the phone sits where the hand can reach
    const rest = { t: .4, fw: 1, dir: .55, fN: [-8, -10], fF: [9, -10], lean: .02 };
    CH_ABS = N.rig(Object.assign({}, rest, { hNr: CH_REL })).wrN.slice();
    PICK_ABS = [(PH_X - N9X[1]) / S, -152 - 0]; DOWN_ABS = [(PH_X - N9X[1]) / S + 4, -152];
    for (const s of SH) {
      if (s.hold) continue;
      const zm = s.z * (1 + PUSH / 2);
      if (s.head) { const h = headOf(s.head, s.ref); s.cx = h[0] + s.dx; s.cy = h[1] + (.5 - .43) * H / zm; }
      else if (s.headN7) { const h = headOf('N', s.ref); s.cx = h[0] + s.dx; s.cy = h[1] + (.5 - .40) * H / zm + 60; }
      else if (s.two) { const a = headOf('N', s.two), b = headOf('M', s.two); s.cx = (a[0] + b[0]) / 2; s.cy = (a[1] + b[1]) / 2 + (.5 - .36) * H / zm; }
      else if (s.ins === 'phone') { const o = nat9(170.5), r = N.rig(o.st); s.cx = o.x + (r.wrN[0] + 12) * S; s.cy = GY + (r.wrN[1] - 2) * S; }
    }
    SH[14].cx = SH[13].cx; SH[14].cy = SH[13].cy; SH[14].z = SH[13].z * (1 + PUSH);
  }
  function camFor(i, t) { if (!INIT) initCam(); const s = SH[i]; let z = s.z;
    if (!s.hold) { const u = clamp((t - s.t0) / (s.t1 - s.t0)), k = u * u * (3 - 2 * u); z = s.z * (1 + PUSH * k); }
    camera.x = s.cx; camera.y = s.cy; camera.zoom = z; camera.rotation = 0; camera.sx = 0; camera.sy = 0; return { cx: s.cx, cy: s.cy, z }; }

  /* ---------- draw one shot ---------- */
  const STATE = (window.S79_STATE = {});
  function draw(t, i) {
    const C = camFor(i, t), s07 = i < 7;
    ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2); ctx.scale(C.z, C.z); ctx.translate(-C.cx, -C.cy);
    if (s07) {
      drawBG7(); table7();
      if (t < T7.takeOff) { const flat = t >= T7.rel; if (flat) { ctx.save(); ctx.translate(WAL_W[0], WAL_W[1]); ctx.scale(S2, S2); PP.wallet(true, 'F', [0, 0])(ctx, { fw: 1, wrF: [0, 0], elF: [-1, 0] }); ctx.restore(); } }
      const n = nat7(t), m = mee7(t);
      const nr = N.draw(ctx, n.x, GY, S, n.st), mr = M.draw(ctx, m.x, GY, S, m.st);
      STATE.nRig = nr; STATE.mRig = mr; STATE.nX = n.x; STATE.mX = m.x; STATE.nMouth = n.st.mouth || null; STATE.mMouth = m.st.mouth || null;
    } else {
      R.drawBG('morning'); R.doorLeaf(0);
      ctx.save(); ctx.translate(R.NB_X, GY); ctx.scale(S, S); NP.box()(ctx, { wrN: R.BOX_W.N, wrF: R.BOX_W.F }); ctx.restore();   // the box is still on the cabinet (as in S08)
      standaloneProp(NP.chair(), SEAT_X, 1); standaloneProp(NP.desk(), SEAT_X, 1); standaloneProp(R.laptopK(0), SEAT_X, 1);
      phoneDesk(t);
      const n = nat9(t), nr = N.draw(ctx, n.x, GY, S, n.st);
      STATE.nRig = nr; STATE.mRig = null; STATE.nX = n.x; STATE.mX = 0; STATE.nMouth = n.st.mouth || null; STATE.mMouth = null;
    }
    ctx.restore();
    if (!s07 && t >= T9.fade[0]) { ctx.save(); ctx.globalAlpha = ss(T9.fade[0], T9.fade[1], t); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore(); }   // fade to black after the VO has ended (183.02)
    STATE.t = t; STATE.shot = i + 1; STATE.cam = C;
    STATE.toScreen = (wx, wy) => [W / 2 + (wx - C.cx) * C.z, H / 2 + (wy - C.cy) * C.z];
    STATE.nW = p => [STATE.nX + p[0] * S, GY + p[1] * S]; STATE.mW = p => [STATE.mX + p[0] * S2, GY + p[1] * S2];
  }
  return { draw, SH, GY, S, S2, T7, T9, SX, TX, TOP, MX0, MX1, WAL_W, HN_WAL, PH_X, DESK_TOP, nat7, mee7, nat9 };
})();
window.S79 = S79;
