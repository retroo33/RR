/* =====================================================================
   NO WAY BUT UP EP.01 — S03 "THE MEETING" (40.00–56.00) + S04 "THE BETRAYAL" (56.00–77.60) · stage s34_1
   Shots approved by the user 2026-11-27 (Natee enters in S03 shot 1). Cuts in the middle of each silence, 0.3 s dissolve (engine cutHalf7),
   push-in 6.5 % per shot. Look: Cold Blue (LOOKS rows patched by build_s03_s04_stage1.py).
   Characters: locked NATEE6B (v6b) + PAKIN (v2), drawn as-is. Engine helpers only (W, H, RS, ctx, camera, clamp, lerp, ss, hash, mouthAt, FONT).
   Staging: Phakin sits at the left end of the table (faces right), Natee at the right end (faces left, 3/4). Door in the back wall, far left.
   ===================================================================== */
const S34 = (() => {
  const N = window.NATEE6B, P = window.PAKIN, NP = window.NATEE_PROPS6B;
  const GY = 1000, S = 1.3, PS2 = S * 1.09;
  const NX = 625, PX = 175;                 // seated positions (Natee faces left, Phakin faces right)
  const DT = GY - 142 * S;                  // table top, near edge (world y)
  const TD = 26;                            // visible depth of the table top (far edge = DT - TD)
  const TX0 = 232, TX1 = 560;               // table x range
  const DOOR = { x0: 6, x1: 112, y0: 430 }; // doorway in the back wall (far left)
  const OL = '#1b2434';
  const FOLD_X0 = 304, FOLD_X1 = 520;       // folder: rests in front of Phakin, slides to Natee's side
  const DOC_REST_X = 512;                   // where Natee puts the document down (S04 shot 6)
  const T = { slideA: 48.20, slideB: 49.55, take: [49.85, 50.45], lower: [71.55, 72.15], put: 72.15,
              rise: [75.00, 75.65], turn: [75.35, 75.8], exit: [75.65, 76.5], close: [76.45, 77.0],
              nEnter: [40.0, 42.55], nTurn: [42.6, 43.15], nSit: [43.3, 44.3] };
  let INIT = false;

  const blinkK = (t, seed) => { const per = 3.2 + hash(seed) * 1.5, ph = (t + hash(seed * 7.1) * per) % per; return ph < .07 ? ph / .07 : ph < .15 ? 1 - (ph - .07) / .08 : 0; };
  const mouthKey = (t, spk) => { const m = mouthAt(t, spk); return m < .1 ? null : m < .32 ? 'ou' : m < .6 ? 'oh' : 'ah'; };   // 'ee' (teeth) never used
  const MOUTH_LOG = (window.S34_MOUTH = window.S34_MOUTH || {});
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const L2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

  /* ---------- background: Cold Blue meeting room (static, cached once per RS at 2x for push-in headroom) ---------- */
  const BG = { rs: 0, c: null, x0: -120, y0: -80, w: 960, h: 1500, k: 2 };
  function buildBG() {
    const k = BG.k * RS, c = document.createElement('canvas'); c.width = Math.ceil(BG.w * k); c.height = Math.ceil(BG.h * k);
    const x = c.getContext('2d'); x.scale(k, k); x.translate(-BG.x0, -BG.y0); x.lineJoin = 'round'; x.lineCap = 'round';
    let g = x.createLinearGradient(0, -80, 0, GY); g.addColorStop(0, '#7f93ad'); g.addColorStop(.6, '#9db0c6'); g.addColorStop(1, '#8da0b8'); x.fillStyle = g; x.fillRect(BG.x0, BG.y0, BG.w, GY - BG.y0);
    // cold light from the right window wall (soft)
    g = x.createRadialGradient(560, 330, 40, 560, 360, 640); g.addColorStop(0, 'rgba(210,228,250,.45)'); g.addColorStop(1, 'rgba(210,228,250,0)'); x.fillStyle = g; x.fillRect(BG.x0, BG.y0, BG.w, GY - BG.y0);
    // wainscot + skirting
    x.fillStyle = '#6e8199'; x.fillRect(BG.x0, 780, BG.w, GY - 780); x.fillStyle = '#5b6d84'; x.fillRect(BG.x0, 776, BG.w, 8); x.fillStyle = '#46566b'; x.fillRect(BG.x0, GY - 18, BG.w, 18);
    x.strokeStyle = 'rgba(30,44,64,.3)'; x.lineWidth = 2; for (let px = BG.x0 + 40; px < BG.x0 + BG.w; px += 100) { x.beginPath(); x.moveTo(px, 790); x.lineTo(px, GY - 22); x.stroke(); }
    // floor (grey-blue carpet tiles)
    g = x.createLinearGradient(0, GY, 0, BG.y0 + BG.h); g.addColorStop(0, '#53627a'); g.addColorStop(1, '#394659'); x.fillStyle = g; x.fillRect(BG.x0, GY, BG.w, BG.y0 + BG.h - GY);
    x.strokeStyle = 'rgba(20,30,46,.35)'; x.lineWidth = 2; for (let py = GY + 30, i = 0; py < BG.y0 + BG.h; py += 34 + i * 8, i++) { x.beginPath(); x.moveTo(BG.x0, py); x.lineTo(BG.x0 + BG.w, py); x.stroke(); }
    // doorway (dark corridor) + frame
    const d = DOOR; g = x.createLinearGradient(d.x0, d.y0, d.x1, d.y0); g.addColorStop(0, '#0f1622'); g.addColorStop(1, '#1d2736'); x.fillStyle = g; x.fillRect(d.x0, d.y0, d.x1 - d.x0, GY - 18 - d.y0);
    x.strokeStyle = '#33425a'; x.lineWidth = 12; x.beginPath(); x.moveTo(d.x0 - 6, GY - 18); x.lineTo(d.x0 - 6, d.y0 - 6); x.lineTo(d.x1 + 6, d.y0 - 6); x.lineTo(d.x1 + 6, GY - 18); x.stroke();
    // large window on the right-hand wall (cold overcast sky, blinds)
    const WX = 420, WY = 250, WW = 290, WH = 320;
    g = x.createLinearGradient(0, WY, 0, WY + WH); g.addColorStop(0, '#d4e2f2'); g.addColorStop(1, '#a9bdd6'); x.fillStyle = g; x.fillRect(WX, WY, WW, WH);
    x.fillStyle = 'rgba(110,132,162,.55)'; for (const [bx, bw, bh] of [[WX + 8, 54, 130], [WX + 70, 44, 96], [WX + 122, 66, 170], [WX + 196, 52, 110], [WX + 252, 34, 140]]) x.fillRect(bx, WY + WH - bh, bw, bh);
    x.strokeStyle = 'rgba(70,88,114,.5)'; x.lineWidth = 3; for (let by = WY + 14; by < WY + WH; by += 22) { x.beginPath(); x.moveTo(WX, by); x.lineTo(WX + WW, by); x.stroke(); }
    x.strokeStyle = '#3d4d66'; x.lineWidth = 12; x.strokeRect(WX, WY, WW, WH);
    // wall clock (for SFX-07), no numerals, hands fixed
    const cx = 300, cy = 330; x.fillStyle = '#e8eef6'; x.strokeStyle = OL; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, 36, 0, Math.PI * 2); x.fill(); x.stroke();
    x.lineWidth = 3; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + 2, cy - 22); x.moveTo(cx, cy); x.lineTo(cx + 17, cy + 6); x.stroke();
    x.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; x.beginPath(); x.moveTo(cx + Math.sin(a) * 29, cy - Math.cos(a) * 29); x.lineTo(cx + Math.sin(a) * 33, cy - Math.cos(a) * 33); x.stroke(); }
    // whiteboard (blank, no text) behind the table
    x.fillStyle = '#e6ecf3'; x.strokeStyle = '#4a5a72'; x.lineWidth = 6; rr(x, 140, 270, 130, 150, 3); x.fill(); x.stroke();
    x.fillStyle = '#4a5a72'; x.fillRect(150, 421, 110, 8);
    // floor shadow under the table
    x.fillStyle = 'rgba(14,22,36,.32)'; x.beginPath(); x.ellipse((TX0 + TX1) / 2, GY + 6, (TX1 - TX0) / 2 + 20, 11, 0, 0, Math.PI * 2); x.fill();
    BG.c = c; BG.rs = RS;
  }
  function drawBG() { if (BG.rs !== RS || !BG.c) buildBG(); ctx.drawImage(BG.c, BG.x0, BG.y0, BG.w, BG.h); }

  /* ---------- table (top band drawn before the characters; front panel after, so it hides legs but not hands/arms) ---------- */
  function tableTop() {
    const g = ctx.createLinearGradient(0, DT - TD, 0, DT); g.addColorStop(0, '#9a7e62'); g.addColorStop(1, '#876b52');
    ctx.fillStyle = g; ctx.strokeStyle = OL; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(TX0 + 12, DT - TD); ctx.lineTo(TX1 - 12, DT - TD); ctx.lineTo(TX1, DT); ctx.lineTo(TX0, DT); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(TX0 + 40, DT - TD + 4, (TX1 - TX0) - 80, 3);
  }
  function tableFront() {
    ctx.fillStyle = '#6d563f'; ctx.strokeStyle = OL; ctx.lineWidth = 2.6; rr(ctx, TX0, DT, TX1 - TX0, 12, 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4e3d2c'; rr(ctx, TX0 + 10, DT + 12, TX1 - TX0 - 20, GY - DT - 12 - 2, 2); ctx.fill(); ctx.stroke();   // modesty panel: hides knees and feet
    ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(TX0 + 14, DT + 16, TX1 - TX0 - 28, 4);
  }
  // flat objects lying on the table top (top-down squash). cx = world x, y = depth line on the band
  function flat(cx, kind) {
    ctx.save(); ctx.translate(cx, DT - 12); ctx.lineWidth = 2.2; ctx.strokeStyle = OL;
    if (kind === 'folder') { ctx.fillStyle = '#5d7ea6'; ctx.beginPath(); ctx.moveTo(-36, -7); ctx.lineTo(34, -7); ctx.lineTo(40, 8); ctx.lineTo(-42, 8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#7b9cc2'; ctx.fillRect(-30, -6, 20, 3); }
    else { ctx.fillStyle = '#f2f1ec'; ctx.beginPath(); ctx.moveTo(-30, -7); ctx.lineTo(28, -7); ctx.lineTo(33, 8); ctx.lineTo(-35, 8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#9aa7b8'; ctx.lineWidth = 1.4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-22, -3 + i * 4); ctx.lineTo(22, -3 + i * 4); ctx.stroke(); } }
    ctx.restore();
  }
  const folderX = t => t < T.slideA ? FOLD_X0 : t < T.slideB ? lerp(FOLD_X0, FOLD_X1, ss(T.slideA + .1, T.slideB, t)) : FOLD_X1;
  function chair(x, fw, sc, dx) { ctx.save(); ctx.translate(x + (dx || 0), GY); ctx.scale(sc, sc); NP.chair()(ctx, { fw }); ctx.restore(); }

  /* ---------- door leaf ---------- */
  function doorLeaf(t) {
    const w = DOOR.x1 - DOOR.x0, open = t < T.close[0] ? (t < 40.4 ? lerp(.55, .8, ss(40.0, 40.4, t)) : .8) : lerp(.8, 0, ss(T.close[0], T.close[1], t));
    const lw = w * (1 - open * .82), h = GY - 18 - DOOR.y0;
    ctx.save(); ctx.fillStyle = '#58698a'; ctx.strokeStyle = OL; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(DOOR.x0, DOOR.y0); ctx.lineTo(DOOR.x0 + lw, DOOR.y0 + open * 14); ctx.lineTo(DOOR.x0 + lw, GY - 18 - open * 14); ctx.lineTo(DOOR.x0, GY - 18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c8d2e0'; ctx.beginPath(); ctx.arc(DOOR.x0 + lw - 12, DOOR.y0 + h * .52, 4, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }

  /* ---------- Natee ---------- */
  const NSIT = (fw) => ({ sit: 1, hipH: 80, fw, fN: [58, -10], fF: [76, -10], lean: .03 });
  const N_EX = [[0, 'neutral'], [40.4, 'doubt'], [42.9, 'neutral'], [45.7, 'hesitate'], [47.9, 'doubt'], [50.5, 'shock'], [53.3, 'shock'], [56.0, 'shock'], [56.3, 'heldAnger'], [61.4, 'betrayed'], [69.4, 'teary'], [72.6, 'sadStill']];
  const P_EX = [[0, 'neutral'], [43.2, 'neutral'], [48.0, 'coldStare'], [50.3, 'neutral'], [58.9, 'tiredPolite'], [64.2, 'coldStare'], [69.4, 'neutral'], [72.2, 'sadStill'], [74.8, 'neutral']];
  const N_LOOK_P = [-.55, -.1];            // screen-left = toward Phakin
  function nateeState(t) {
    const pos = { x: NX, vis: 1, clipDoor: false };
    let st;
    if (t < T.nTurn[0]) {                    // walking in from the door (hidden behind the door frame at the start, clip x > door edge)
      const u = ss(T.nEnter[0], T.nEnter[1], t), x = lerp(48, NX, u);
      st = { t, walk: 1, ph: (u * 5.2) % 1, stride: 36, lean: .02, fw: 1, dir: .6, hair: 'A', E: 'neutral' }; pos.x = x; pos.clipDoor = x < DOOR.x1 + 70;
    } else if (t < T.nSit[0]) {              // at the chair: turn round (dir passes through 0 and fw flips there)
      const k = ss(T.nTurn[0], T.nTurn[1], t), d = lerp(.6, -.5, k);
      st = { t, dir: d, fw: d >= 0 ? 1 : -1, hNr: [-4, 98], hFr: [3, 98], fN: [-8, -10], fF: [9, -10], lean: .02, hair: 'A' };
    } else {                                 // sit down (legs hidden by the table panel only partly; off screen in shot 2) then seated
      const k = ss(T.nSit[0], T.nSit[1], t);
      st = Object.assign(NSIT(-1), { t, hipH: lerp(163, 80, k), fN: L2([-8, -10], [58, -10], k), fF: L2([9, -10], [76, -10], k), dir: -.5, hair: 'A' });
      if (t >= T.nSit[1]) { st.hipH = 80; }
      // hands: on the table edge, reading the document later
      const rest = [[74, -150], [92, -150]];
      st.hN = L2(L2([-4 * -1, 98], rest[0], k), rest[0], 1); st.hF = rest[1]; st.handN = 'relax'; st.handF = 'relax';
      delete st.hN; delete st.hF; st.hNr = L2([-4, 98], [34, 90], k); st.hFr = L2([3, 98], [14, 92], k);   // arms: stand -> sitChair resting hands while sitting down
      if (t >= T.nSit[1]) {
        const tk = ss(T.take[0], T.take[1], t), low = ss(T.lower[0], T.lower[1], t), hold = [[48, -166], [66, -176]];
        const tab = [[74, -150], [92, -150]];                          // on the table (hands over the document)
        const grab = [[(NX - FOLD_X1) / S + 8, -150], [(NX - FOLD_X1) / S - 6, -150]];
        let a = tab[0], b = tab[1];
        if (t < T.take[0]) { a = L2(tab[0], grab[0], ss(T.slideB, T.slideB + .5, t) * 0 + ss(T.take[0] - .35, T.take[0], t)); b = L2(tab[1], grab[1], ss(T.take[0] - .3, T.take[0], t)); }
        else if (t < T.lower[0]) { a = L2(grab[0], hold[0], tk); b = L2(grab[1], hold[1], tk); }
        else { a = L2(hold[0], [86, -152], low); b = L2(hold[1], [72, -152], low); }
        if (t < T.slideB && t < T.take[0] - .35) { a = tab[0]; b = tab[1]; }
        if (t >= T.put) { const back = ss(T.put + .15, T.put + .75, t); a = L2([86, -152], [74, -150], back); b = L2([72, -152], [92, -150], back); }
        delete st.hNr; delete st.hFr; st.hN = a; st.hF = b;
        const holding = t >= T.take[0] + .25 && t < T.put;
        st.handN = holding ? 'pinch' : 'flat'; st.handF = holding ? 'pinch' : 'flat';
        st.holding = holding;
      }
    }
    st.blink = blinkK(t, 3);
    st.E = nExpr(t);
    const talk = mouthKey(t, 'นที'); MOUTH_LOG['นที'] = talk; if (talk) st.mouth = talk;
    // gaze: toward Phakin once seated, down to the document while he holds it (except when speaking to Phakin)
    const seated = t >= T.nSit[1] - .2;
    if (seated) { const reading = t >= T.take[0] + .3 && t < 52.4 ? 1 : 0; st.look = L2(N_LOOK_P, [-.2, .85], reading * (1 - ss(51.9, 52.4, t))); if (t > 52.6) st.look = N_LOOK_P; }
    return { st, pos };
  }
  const nExpr = t => { const E = N.EXPR; let i = 0; while (i + 1 < N_EX.length && t >= N_EX[i + 1][0]) i++; const cur = N_EX[i][1], prev = i ? N_EX[i - 1][1] : cur, k = i ? ss(N_EX[i][0], N_EX[i][0] + .3, t) : 1;
    return k >= 1 ? (E[cur] ? cur : 'neutral') : N.exprMix(E[prev] || E.neutral, E[cur] || E.neutral, k); };
  const pExpr = t => { const E = P.EXPR; let i = 0; while (i + 1 < P_EX.length && t >= P_EX[i + 1][0]) i++; const cur = P_EX[i][1], prev = i ? P_EX[i - 1][1] : cur, k = i ? ss(P_EX[i][0], P_EX[i][0] + .3, t) : 1;
    return k >= 1 ? (E[cur] ? cur : 'neutral') : P.exprMix(E[prev] || E.neutral, E[cur] || E.neutral, k); };

  /* ---------- Phakin ---------- */
  function phakinState(t) {
    const pos = { x: PX, vis: 1, clipDoor: false, chairDx: 0 };
    let st = Object.assign(NSIT(1), { t, dir: .5, hair: 'A', blink: blinkK(t, 11) });
    // hands on the folder (near hand pushes it across the table at 48.2–49.0)
    const fx = folderX(t), hx = (fx - PX) / PS2 - 14, hy = -(142 * S) / PS2 - 8;
    const push = ss(T.slideA, T.slideA + .35, t) * (1 - ss(T.slideA + .4, T.slideA + 1.0, t));
    const handsOnTable = t < T.rise[0] || true;
    st.hN = [lerp(hx, hx + 26, push), hy]; st.hF = [hx + 16, hy]; st.handN = 'flat'; st.handF = 'flat';
    if (t >= T.slideA + .4) { const back = ss(T.slideA + .4, T.slideA + 1.1, t); st.hN = L2([hx + 26, hy], [58, hy], back); st.hF = L2([hx + 26, hy], [76, hy], back); }
    // P8 looks away, P9 gives eye contact, P10 head down
    st.look = [.42, .0];
    if (t > 58.9 && t < 61.4) st.look = [.18, .8];
    if (t > 69.4 && t < 74.8) st.look = [.3, .55];
    if (t > T.rise[0]) st.look = L2(st.look, [-.45, .0], ss(T.rise[0], T.rise[0] + .4, t));
    if (t >= T.rise[0]) {                     // rise from the chair (legs hidden by the table panel while he is still seated), turn, walk out to the door
      const r = ss(T.rise[0], T.rise[1], t), tr = ss(T.turn[0], T.turn[1], t), ex = ss(T.exit[0], T.exit[1], t);
      pos.chairDx = -22 * r;
      if (t < T.turn[1]) {
        const d = lerp(.5, -.6, tr);
        st = Object.assign(st, { sit: 1, hipH: lerp(80, 163, r), fN: L2([58, -10], [-8, -10], r), fF: L2([76, -10], [9, -10], r), dir: d, fw: d >= 0 ? 1 : -1, lean: lerp(.03, .1, r) * (1 - tr) });
        st.hN = L2(st.hN, [(.2) * 0 + 30, -100], r * .0);
        const hnr = L2([30, 98], [-4, 98], r); delete st.hN; delete st.hF; st.hNr = L2([34, 90], [-4, 98], r); st.hFr = L2([14, 92], [3, 98], r); st.handN = 'relax'; st.handF = 'relax';
      } else {
        const u = ex;
        pos.x = lerp(PX, 70, u); pos.clipDoor = pos.x < DOOR.x1 + 70;
        st = { t, walk: 1, ph: (u * 2.4) % 1, stride: 34, lean: .02, fw: -1, dir: -.6, hair: 'A', blink: blinkK(t, 11), look: [-.45, 0] };
      }
    }
    st.E = pExpr(t);
    const talk = mouthKey(t, 'ภาคิน'); MOUTH_LOG['ภาคิน'] = talk; if (talk) st.mouth = talk;
    return { st, pos };
  }

  /* ---------- camera (push-in 6.5 % per shot, eased) ---------- */
  const PUSH = .065;
  // head: 'N' / 'P' -> cy places the speaker's head at y ≈ 0.43 of the frame; dx = look-room offset of the camera centre from the head
  const SH = [
    { t0: 40.00, t1: 42.97, cx: 360, cy: 740, z: 1.0 },               // S03-1 wide: Natee enters, P/N
    { t0: 42.97, t1: 45.40, head: 'P', dx: 70, z: 1.75 },             // S03-2 Phakin P6
    { t0: 45.40, t1: 47.74, head: 'N', dx: -70, z: 1.75 },            // S03-3 Natee seated N6
    { t0: 47.74, t1: 50.21, head: 'P', dx: 120, z: 1.3 },             // S03-4 Phakin slides the document P7
    { t0: 50.21, t1: 56.00, head: 'N', dx: -60, z: 1.95 },            // S03-5 Natee close, shocked, silence
    { t0: 56.00, t1: 58.65, head: 'N', dx: -60, z: 1.9 },             // S04-1 N8
    { t0: 58.65, t1: 61.12, head: 'P', dx: 60, z: 1.9 },              // S04-2 P8
    { t0: 61.12, t1: 64.07, head: 'N', dx: -60, z: 2.05 },            // S04-3 N9
    { t0: 64.07, t1: 69.21, head: 'P', dx: 60, z: 1.9 },              // S04-4 P9
    { t0: 69.21, t1: 72.01, head: 'N', dx: -60, z: 2.1 },             // S04-5 N10
    { t0: 72.01, t1: 75.00, cx: 395, cy: 790, z: 1.18 },              // S04-6 two-shot: document down, P10
    { t0: 75.00, t1: 77.60, cx: 360, cy: 740, z: 1.0 }                // S04-7 wide: Phakin rises, leaves, door closes, hold
  ];
  const headW = (who, t) => { const o = who === 'N' ? nateeState(t) : phakinState(t); const s = (who === 'N' ? N : P).rig(o.st), sc = who === 'N' ? S : PS2; return [o.pos.x + s.head[0] * sc, GY + s.head[1] * sc]; };
  function initCam() { INIT = true; for (const s of SH) if (s.head) { const ref = s.head === 'N' ? Math.max(s.t0 + 1, 46) : s.t0 + 1, h = headW(s.head, Math.min(ref, 74)), zm = s.z * (1 + PUSH / 2); s.cx = h[0] + s.dx; s.cy = h[1] + (.5 - .43) * H / zm; } }
  function camFor(i, t) { if (!INIT) initCam(); const s = SH[i], u = clamp((t - s.t0) / (s.t1 - s.t0)), k = u * u * (3 - 2 * u), z = s.z * (1 + PUSH * k);
    camera.x = s.cx; camera.y = s.cy; camera.zoom = z; camera.rotation = 0; camera.sx = 0; camera.sy = 0; return { cx: s.cx, cy: s.cy, z }; }

  /* ---------- draw one shot ---------- */
  const STATE = (window.S34_STATE = {});
  function drawChar(M, o, x, sc, clipDoor) {
    ctx.save(); if (clipDoor) { ctx.beginPath(); ctx.rect(DOOR.x1 - 6, 0, 1500, 2000); ctx.clip(); }
    const rig = M.draw(ctx, x, GY, sc, o.st); ctx.restore(); return rig;
  }
  function draw(t, i) {
    const C = camFor(i, t);
    ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2); ctx.scale(C.z, C.z); ctx.translate(-C.cx, -C.cy);
    drawBG(); doorLeaf(t);
    const nst = nateeState(t), pst = phakinState(t), walkingIn = t < T.nSit[0];
    chair(NX, -1, S);
    const drawN = () => { if (nst.st.holding) nst.st.props = { N: [NP.doc()] }; return drawChar(N, nst, nst.pos.x, S, nst.pos.clipDoor); };
    let nRig; if (walkingIn) nRig = drawN();           // behind the table: the table top and panel are drawn over his legs
    tableTop();
    if (t < T.take[0] + .25) flat(folderX(t), 'folder');
    if (t >= T.put) flat(DOC_REST_X, 'doc');
    if (!walkingIn) nRig = drawN();
    chair(PX, 1, PS2, pst.pos.chairDx);
    const pRig = drawChar(P, pst, pst.pos.x, S, pst.pos.clipDoor);
    tableFront();
    ctx.restore();
    STATE.t = t; STATE.shot = i + 1; STATE.cam = C; STATE.nRig = nRig; STATE.pRig = pRig; STATE.nMouth = nst.st.mouth || null; STATE.pMouth = pst.st.mouth || null;
    STATE.nX = nst.pos.x; STATE.pX = pst.pos.x;
    STATE.toScreen = (wx, wy) => [W / 2 + (wx - C.cx) * C.z, H / 2 + (wy - C.cy) * C.z];
    STATE.nW = p => [STATE.nX + p[0] * S, GY + p[1] * S]; STATE.pW = p => [STATE.pX + p[0] * PS2, GY + p[1] * PS2];
  }
  return { draw, SH, NX, PX, GY, S, PS2, T, DT, nateeState, phakinState };
})();
window.S34 = S34;
