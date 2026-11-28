/* =====================================================================
   NO WAY BUT UP EP.02 — S04 "พักเที่ยง" (135.00–186.00) · TEST-FRAME STAGE (s04_test_1).
   Approved card: ep02/s04/S04_SCENE_PLAN_CARD.md (decisions 1-4 = option ก). Timing: S04_SHOT_TIMING_v1.md.
   Coded here: the fire-stair set (cached background), the sit-on-a-step pose (override of NATEE6B.POSE.sitChair, module untouched), the lunch box + spoon,
   the hand-drawn door-gap shadows (3 standing silhouettes, NOT drawn from the Ton/Fah/Oat modules), shots S04-2 … S04-8.
   Shot S04-1 (break room) is NOT written yet (black). No SFX, no on-screen text. No clip on any live character.
   Reuses helpers of S02E2.H (begin, pk, cl, lerpf, sst, hh, nBase, blinkK, dust).
   Facing: Natee faces RIGHT (fw 1, dir .5); the steel door is BEHIND him on the left; he hears it, his eyes flick back (look.x < 0), the head never turns (v6b has no back view).
   Stage options (test only): window.S04E2_OPT = { red: 0|.12|.22 }  -> strength of the "red eye rim" layer in S04-6/7 (decision 2).
   ===================================================================== */
const S04E2 = (() => {
  const HX = S02E2.H, { N, begin, pk, cl, lerpf, sst, hh, nBase, blinkK, dust } = HX;
  const OPT = (window.S04E2_OPT = window.S04E2_OPT || { red: .12 });
  try { const qs = new URLSearchParams(location.search); if (qs.get('red') != null) OPT.red = +qs.get('red'); } catch (e) {}
  const ST = (window.S04E2_STATE = {});
  ST.toScreen = (x, y) => [W / 2 + (x - ST.cam.cx) * ST.cam.z, H / 2 + (y - ST.cam.cy) * ST.cam.z];
  const OL = '#1c2232';
  // ---- world (720 x 1280 frame; the set is ~1500 wide): landing at the LEFT (door), steps descend to the RIGHT ----
  const LY = 880, STEP_H = 46, TW = 150, X0 = 340;           // landing top y, riser, tread width, first tread starts here
  const tread = k => ({ x0: X0 + (k - 1) * TW, x1: X0 + k * TW, y: LY + k * STEP_H });
  const NX = 446, NY = tread(2).y;                          // Natee origin (feet on tread 2); his seat = tread 1
  const DOOR = { x0: 120, x1: 340, top: 500 };               // frame; leaf closed part x 120..250, gap 250..340
  const SHOTS_T = [[135.00, 142.07, 'room'], [142.07, 148.31, 'eat'], [148.31, 151.20, 'freeze'], [151.20, 162.71, 'listen'], [162.71, 169.25, 'spoon'], [169.25, 174.34, 'tears'], [174.34, 178.24, 'inner'], [178.24, 186.00, 'last']];
  const T_CUT = 184.10;                                        // S04-8: hard cut to the bare concrete wall as he starts to rise (the rise itself is never shown; B17 ends 184.00)

  /* ---------- cached background: concrete stair well (world coords; built once per RS) ---------- */
  const CA = { rs: 0 };
  const SW = 1500, SH = 1300;
  function buildBG(k) {
    const cv = document.createElement('canvas'); cv.width = Math.ceil(SW * k); cv.height = Math.ceil(SH * k); const c = cv.getContext('2d'); c.scale(k, k);
    // wall: rough concrete, cool grey, darker toward the top
    let g = c.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, '#6d7279'); g.addColorStop(.55, '#8b9097'); g.addColorStop(1, '#797e85'); c.fillStyle = g; c.fillRect(0, 0, SW, SH);
    for (let i = 0; i < 2600; i++) { const x = hh(i * 3.1) * SW, y = hh(i * 7.7 + 1) * SH, r = 1 + hh(i * 1.9) * 3.4, a = .05 + hh(i * 5.3) * .09; c.fillStyle = hh(i * 2.3) > .5 ? `rgba(30,34,40,${a})` : `rgba(205,210,216,${a * .8})`; c.beginPath(); c.ellipse(x, y, r * 1.6, r, 0, 0, 6.3); c.fill(); }
    c.strokeStyle = 'rgba(40,44,52,.28)'; c.lineWidth = 2; for (const y of [300, 640]) { c.beginPath(); c.moveTo(0, y); c.lineTo(SW, y + 4); c.stroke(); } for (const x of [180, 520, 900, 1260]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 3, SH); c.stroke(); }   // panel joints
    // stains: water runs, a dark patch, a faint footprint-height scuff band
    for (const [x, y, w, h] of [[430, 120, 36, 520], [770, 260, 28, 380], [610, 700, 90, 60]]) { g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(36,40,46,0)'); g.addColorStop(.3, 'rgba(36,40,46,.20)'); g.addColorStop(1, 'rgba(36,40,46,0)'); c.fillStyle = g; c.fillRect(x, y, w, h); }
    c.fillStyle = 'rgba(30,34,40,.16)'; c.fillRect(0, LY - 70, SW, 60);
    // slit window high on the wall + its light (diagonal bars falling on wall and steps)
    c.fillStyle = '#b9c8d6'; c.strokeStyle = OL; c.lineWidth = 3; c.fillRect(640, 150, 62, 250); c.strokeRect(640, 150, 62, 250); c.strokeStyle = 'rgba(28,34,50,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(671, 150); c.lineTo(671, 400); c.stroke();
    c.save(); c.globalCompositeOperation = 'screen'; for (const [dx, a] of [[0, .20], [90, .14]]) { c.fillStyle = `rgba(190,208,226,${a})`; c.beginPath(); c.moveTo(640 + dx, 400); c.lineTo(702 + dx, 400); c.lineTo(960 + dx, 1100); c.lineTo(840 + dx, 1100); c.closePath(); c.fill(); } c.restore();
    // wall handrail (pipe, parallel to the flight, behind the sitter)
    const hr = (x, y) => y - 168, ax = X0 - 10, bx = X0 + 6 * TW; c.lineCap = 'round';
    for (const [w, col] of [[11, '#2a2f38'], [6, '#566170']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(ax, LY - 168); c.lineTo(X0, LY - 168); c.lineTo(bx, LY - 168 + 6 * STEP_H); c.stroke(); }
    c.fillStyle = '#3a414c'; for (let i = 0; i <= 5; i++) { const x = X0 + i * TW * 1.15, y = LY - 168 + i * STEP_H * 1.15; c.fillRect(x - 4, y - 2, 8, 30); }
    // landing floor + steps (concrete), nosing highlight, riser shade
    c.fillStyle = '#7b8088'; c.fillRect(0, LY, X0, SH - LY); c.fillStyle = 'rgba(210,216,224,.35)'; c.fillRect(0, LY, X0, 3);
    for (let k = 1; k <= 7; k++) { const s = tread(k); c.fillStyle = k % 2 ? '#838890' : '#7d828a'; c.fillRect(s.x0, s.y, TW + 2, SH - s.y); c.fillStyle = 'rgba(214,220,228,.5)'; c.fillRect(s.x0, s.y, TW + 2, 3); c.fillStyle = 'rgba(24,28,34,.34)'; c.fillRect(s.x0 - 7, s.y - STEP_H + 3, 7, STEP_H); c.fillStyle = 'rgba(26,30,36,.18)'; c.fillRect(s.x0, s.y + 3, TW, 10); }
    // exit pictogram (no letters) on the wall above the door, dim green
    c.fillStyle = 'rgba(70,150,112,.78)'; c.fillRect(190, 392, 56, 56); c.fillStyle = 'rgba(230,246,236,.9)'; c.beginPath(); c.arc(206, 407, 5, 0, 6.3); c.fill(); c.strokeStyle = 'rgba(230,246,236,.9)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(206, 413); c.lineTo(218, 424); c.lineTo(228, 420); c.moveTo(212, 418); c.lineTo(200, 436); c.moveTo(218, 424); c.lineTo(214, 440); c.stroke();
    // door frame (the leaf and the gap are per-frame)
    c.fillStyle = '#4a515b'; c.fillRect(DOOR.x0 - 16, DOOR.top - 16, DOOR.x1 - DOOR.x0 + 32, 16); c.fillRect(DOOR.x0 - 16, DOOR.top, 16, LY - DOOR.top); c.fillRect(DOOR.x1, DOOR.top, 16, LY - DOOR.top);
    return cv;
  }
  function ensure() { if (CA.rs !== RS) { CA.rs = RS; const t0 = performance.now(); CA.bg = buildBG(RS * 1.4); ST.buildMs = Math.round(performance.now() - t0); } }

  /* ---------- door gap + hand-drawn silhouettes (decision 1 = A) ---------- */
  const env = (t, a, b, f) => sst(a, a + f, t) * (1 - sst(b - f, b, t));
  function sil(c, x, base, s, kind, act, ph) {   // standing silhouette (no face, no hands, nothing held): smooth head+neck, sloped shoulders, tapered torso, legs; act 0..1 = leans toward the next one
    const lean = act * 5 * Math.sin(ph), sh = (kind === 'ton' ? 30 : kind === 'fah' ? 23 : 26) * s, hd = (kind === 'ton' ? 20 : kind === 'fah' ? 18 : 19) * s, ht = (kind === 'ton' ? 322 : kind === 'fah' ? 296 : 282) * s, slump = kind === 'oat' ? 14 : 0;
    const hy = -ht + hd + slump * .4, sy = -ht * .84 + slump, wy = -ht * .52, hw = sh * .78;
    c.save(); c.translate(x, base); c.fillStyle = kind === 'ton' ? '#1a2130' : kind === 'fah' ? '#212836' : '#272f3d';   // opaque, a slightly different shade each (no overlap seams)
    c.beginPath(); c.moveTo(-hw * .8, 0); c.lineTo(-hw * .72, wy); c.lineTo(hw * .72, wy); c.lineTo(hw * .8, 0); c.lineTo(hw * .08, 0); c.lineTo(0, wy + 40); c.lineTo(-hw * .08, 0); c.closePath(); c.fill();          // legs (a small gap between)
    c.beginPath(); c.moveTo(-hw * .72, wy + 4); c.quadraticCurveTo(-sh * 1.05 + lean * .5, sy + 26, -sh * 1.02 + lean, sy + 6); c.quadraticCurveTo(-sh * .7 + lean, sy - 6, -hd * .5 + lean, sy - 14);
    c.lineTo(hd * .5 + lean, sy - 14); c.quadraticCurveTo(sh * .7 + lean, sy - 6, sh * 1.02 + lean, sy + 6); c.quadraticCurveTo(sh * 1.05 + lean * .5, sy + 26, hw * .72, wy + 4); c.closePath(); c.fill();   // torso + shoulders
    c.fillRect(-hd * .32 + lean, hy + hd * .6, hd * .64, sy - 12 - hy);                                    // neck
    c.save(); c.translate(lean + 3 * act, hy); c.rotate((kind === 'fah' ? .08 : kind === 'oat' ? .12 : 0) * (.4 + act)); c.beginPath(); c.ellipse(0, 0, hd * .86, hd * 1.06, 0, 0, 6.3); c.fill();
    if (kind === 'fah') { c.beginPath(); c.moveTo(-hd * .7, -hd * .2); c.quadraticCurveTo(-hd * 1.5, hd * 2.2, -hd * .4, hd * 3.1); c.lineTo(hd * .1, hd * 1.4); c.closePath(); c.fill(); }   // fah: long hair mass at the back
    if (kind === 'ton') { c.beginPath(); c.ellipse(hd * .1, -hd * .55, hd * .95, hd * .62, 0, Math.PI, 2 * Math.PI); c.fill(); }
    c.restore(); c.restore();
  }
  function door(t, k, shadows) {   // k = how far the heavy leaf has swung open (0 closed … 1 ajar); drawn in world coords inside begin()
    const gx0 = 340 - 6 - 90 * k, gx1 = 340 - 6, L = ctx;
    // room interior seen through the gap: cold white, no yellow (card §4); a vertical gradient + a far line
    if (k > 0) { let g = L.createLinearGradient(0, DOOR.top, 0, LY); g.addColorStop(0, '#dfe9f1'); g.addColorStop(1, '#bfcdda'); L.fillStyle = g; L.fillRect(gx0, DOOR.top, gx1 - gx0, LY - DOOR.top);
      if (shadows) for (const sd of shadows) sil(L, sd.x, LY - 4, sd.s, sd.kind, sd.act, sd.ph);
      L.fillStyle = 'rgba(255,255,255,.18)'; L.fillRect(gx0, DOOR.top, 5, LY - DOOR.top); }
    // heavy steel leaf (dull green-grey, dents, edge guard, push bar, hinges) over the closed part: painter's order, no clip
    L.fillStyle = '#58645f'; L.strokeStyle = OL; L.lineWidth = 3; L.fillRect(DOOR.x0, DOOR.top, gx0 - DOOR.x0, LY - DOOR.top); L.strokeRect(DOOR.x0, DOOR.top, gx0 - DOOR.x0, LY - DOOR.top);
    L.fillStyle = 'rgba(214,226,220,.14)'; L.fillRect(DOOR.x0 + 6, DOOR.top + 6, 14, LY - DOOR.top - 12); L.fillStyle = 'rgba(20,26,24,.22)'; L.fillRect(gx0 - 14, DOOR.top, 14, LY - DOOR.top);
    L.fillStyle = '#2f3733'; L.fillRect(gx0 - 20, DOOR.top + 150, 20, 120); L.fillStyle = '#6a746f'; L.fillRect(gx0 - 22, 745, 22, 16); for (const y of [DOOR.top + 40, DOOR.top + 180, LY - 90]) { L.fillStyle = '#2b312e'; L.fillRect(DOOR.x0 - 4, y, 10, 40); }
    L.fillStyle = 'rgba(0,0,0,.12)'; for (const [x, y, r] of [[170, 700, 22], [200, 560, 14]]) { L.beginPath(); L.ellipse(x, y, r, r * .8, 0, 0, 6.3); L.fill(); }
    // light spilling on the landing / first treads (cool white, alpha rises with the gap) + the cast shadows of the three
    if (k > 0) { L.save(); L.globalCompositeOperation = 'screen'; L.fillStyle = `rgba(216,230,242,${.22 * k})`; L.beginPath(); L.moveTo(gx0, LY); L.lineTo(gx1, LY); L.lineTo(gx1 + 250, LY + 4); L.lineTo(gx0 + 20, LY + 4); L.closePath(); L.fill(); L.restore();
      if (shadows) { L.save(); L.fillStyle = 'rgba(30,36,46,.30)'; for (const sd of shadows) { const w = 22 * sd.s; L.beginPath(); L.moveTo(sd.x - w, LY); L.lineTo(sd.x + w, LY); L.lineTo(sd.x + 160 + sd.act * 24, LY + 6); L.lineTo(sd.x + 120, LY + 6); L.closePath(); L.fill(); } L.restore(); } }
  }
  function shadowSet(t) {   // positions inside the gap (world x), the one that speaks leans/turns (act); entrances staggered; they leave after O2 (162.26)
    const gap = env(t, 148.60, 163.0, .7), out = 1 - sst(162.3, 162.7, t);
    const sp = [{ kind: 'ton', x: 296, s: 1.0, a: [151.40, 154.95], enter: 149.0 }, { kind: 'fah', x: 276, s: .94, a: [155.66, 159.00], enter: 149.5 }, { kind: 'oat', x: 316, s: .9, a: [159.82, 162.26], enter: 150.0 }];
    return sp.map((d, i) => { const e = sst(d.enter, d.enter + .5, t) * out, ac = env(t, d.a[0] - .05, d.a[1] + .15, .15); return e < .02 ? null : { kind: d.kind, x: d.x + (1 - e) * 34 + Math.sin(t * 1.1 + i) * 1.2 + ac * (i === 0 ? 6 : -4), s: d.s, act: ac, ph: t * 7 + i * 2 }; }).filter(Boolean);
  }
  const doorK = t => sst(148.5, 149.7, t) * 1;   // heavy: ~1.2 s to swing ajar; it then stays ajar (S04-5…7 keep the thin light strip)

  /* ---------- props: lunch box (cold rice, no steam) + spoon ---------- */
  function lunchProp(spoonTo) {
    return (c, s) => { const a = s.wrN, b = s.wrF; if (!a || !b) return;
      const cx = (a[0] + b[0]) / 2 + 6, cy = Math.max(a[1], b[1]) - 4;
      c.save(); c.translate(cx, cy); c.scale(1.3, 1.3); c.lineWidth = 2.2; c.strokeStyle = OL; c.fillStyle = '#d9d4c4'; c.beginPath(); c.roundRect(-26, -22, 52, 24, 5); c.fill(); c.stroke();    // box body
      c.fillStyle = '#eceae0'; c.beginPath(); c.ellipse(0, -21, 23, 5, 0, 0, 6.3); c.fill(); c.stroke(); c.fillStyle = '#f4f2ea'; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(-14 + i * 4.6, -23 + (i % 2), 3, 2.2, 0, 0, 6.3); c.fill(); }   // cold rice
      c.fillStyle = '#9b8f7c'; c.beginPath(); c.ellipse(10, -22, 8, 3.4, 0, 0, 6.3); c.fill(); c.restore(); };
  }
  function spoonProp() {   // the spoon follows the far hand; handle in the fist, bowl pointing up/forward
    return (c, s) => { const w = s.wrF; if (!w) return; c.save(); c.translate(w[0], w[1]); c.rotate(1.05); c.lineWidth = 2; c.strokeStyle = OL; c.fillStyle = '#c9ced6';
      c.beginPath(); c.roundRect(-3, -34, 6, 30, 3); c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, -40, 7, 9, 0, 0, 6.3); c.fill(); c.stroke(); c.restore(); };
  }
  const redRim = k => (c, s) => {   // decision 2: faint rose rim around the eye + a lower-lid band (scene layer; the module has no red-eye parameter). Position = head centre + eye offsets (measured from test frames)
    if (!(k > .005)) return; const h = s.head; if (!h) return; const sg = s.dir >= 0 ? 1 : -1, fx = s.dir * 7.5, ey = 2.2 + (ST.pitch || 0) * .6;
    for (const [ex, ws] of [[fx - sg * 11, 1], [fx + sg * 10.2, 1 - .28 * Math.abs(s.dir)]]) { c.save(); c.translate(h[0] + ex, h[1] + ey); const rx = 7.5 * ws, ry = 8.6;
      c.strokeStyle = `rgba(206,84,102,${Math.min(.6, k * 2.4)})`; c.lineWidth = 2.0; c.beginPath(); c.ellipse(0, -.5, rx + .4, ry * .72, 0, .12 * Math.PI, .88 * Math.PI); c.stroke();                       // lower-lid rim
      c.fillStyle = `rgba(214,96,110,${Math.min(.5, k * 2.0)})`; c.beginPath(); c.ellipse(0, ry * .42, rx * .86, 2.4, 0, 0, 6.3); c.fill(); c.restore(); }
  };

  /* ---------- Natee: sit-on-a-step pose (override of POSE.sitChair; NATEE6B untouched) ---------- */
  const HIP = 52;
  function sitStep(t, o) {
    return nBase(t, Object.assign(N.POSE.sitChair(t), { hipH: HIP, lean: .06, fN: [58, -10], fF: [76, -10], dir: .5, handN: 'grip', handF: 'grip', blink: blinkK(t, 5), E: 'exhausted', look: [.45, .75], mouth: 'mm' }, o));
  }
  const eatCycle = (t, t0, per) => { const u = (((t - t0) % per) + per) % per / per; return u < .38 ? sst(0, .38, u) : u < .5 ? 1 : 1 - sst(.5, .86, u); };   // 0 = spoon in the box, 1 = spoon at chin level (never in front of the eyes / nose)
  const BOX = [44, -82], CHIN = [24, -172];
  function handsEat(t, k) {   // far hand = spoon, near hand = box; targets inside arm reach
    return { hN: [BOX[0] - 8, BOX[1] - 4], hF: [lerpf(BOX[0] + 6, CHIN[0], k), lerpf(BOX[1] - 12, CHIN[1], k)] };
  }

  /* ---------- camera (per shot) + draw ---------- */
  const headW = () => [NX + 4.4, NY - 202];
  function cam(i, t) {
    const hw = headW(), kk = pk(t, SHOTS_T[i][0], SHOTS_T[i][1]);
    switch (i) {
      case 1: return { z: 1.35 * (1 + .06 * kk), cx: 520, cy: 790 };                                  // S04-2 medium, Natee low-right, lots of wall + stair
      case 2: return { z: 1.12 * (1 + .05 * kk), cx: 340, cy: 740 };                                  // S04-3 door + Natee in one frame
      case 3: return { z: 2.5 * (1 + .07 * kk), cx: hw[0] - 58, cy: hw[1] + (.5 - .43) * 1280 / (2.5 * (1 + .07 * kk)) };   // S04-4 face close, head on the 3/4 line, gap at the left edge
      case 4: return { z: 2.1 * (1 + .06 * kk), cx: 478, cy: 842 };                                   // S04-5 hands + face
      case 5: return { z: 3.4 * (1 + .07 * kk), cx: hw[0] + 4, cy: hw[1] + (.5 - .43) * 1280 / (3.4 * (1 + .07 * kk)) };   // S04-6 closest
      case 6: return { z: 3.0 * (1 + .05 * kk), cx: hw[0] + 4, cy: hw[1] + (.5 - .43) * 1280 / (3.0 * (1 + .05 * kk)) };   // S04-7
      default: return { z: 1.45 * (1 + .05 * kk), cx: 520, cy: 800 };                                  // S04-8
    }
  }
  function nState(i, t) {
    const hear = t => Math.max(0, Math.min(1, (t - 148.5) / .2));      // eyes flick back to the door within 0.2 s of the sound
    switch (i) {
      case 1: { const k = eatCycle(t, 142.4, 4.6); return { st: sitStep(t, Object.assign(handsEat(t, k), { E: 'exhausted', look: [lerpf(.45, .1, sst(144.5, 146.5, t)), lerpf(.75, .2, sst(144.5, 146.5, t))], pitch: 3 - 2 * k, props: { top: [lunchProp(), spoonProp()] } })) }; }
      case 2: { const frz = sst(148.5, 148.7, t), E = Object.assign({}, N.exprMix(N.EXPR.neutral, N.EXPR.shock, .30), { pale: .3 });
        const still = { E, mouth: 'mm', breath: lerpf(1, .3, frz), blink: t > 148.4 && t < 149.9 ? 0 : blinkK(t, 5), look: [lerpf(.45, -.9, hear(t)), lerpf(.75, -.05, hear(t))], hN: [BOX[0] - 8, BOX[1] - 4], hF: [BOX[0] + 6, BOX[1] - 12], props: { top: [lunchProp(), spoonProp()] } };
        return { st: sitStep(t, still) }; }
      case 3: { const pk4 = sst(159.8, 162.3, t), E = Object.assign(N.exprMix(N.exprMix(N.EXPR.neutral, N.EXPR.painHold, .55), N.EXPR.sadStill, pk4), { sweat: 0 });
        const lk = t < 151.6 ? [-.9, -.05] : t < 154.95 ? [lerpf(-.9, .15, sst(153.0, 154.0, t)), lerpf(-.05, .7, sst(153.0, 154.0, t))] : [lerpf(.15, -.4, sst(155.7, 155.9, t)) * (t < 159 ? 1 : 1), .7];
        return { st: sitStep(t, { E, look: lk, mouth: 'mm', breath: .5, blink: (t % 4.6) < .12 ? 1 : 0, hN: [BOX[0] - 8, BOX[1] - 4], hF: [BOX[0] + 6, BOX[1] - 12], props: { top: [lunchProp(), spoonProp()] } }) }; }
      case 4: { const hp = Math.sin(t * 2 * Math.PI * 8.6) * .8 + Math.sin(t * 2 * Math.PI * 12.3) * .6, trem = sst(164.2, 164.6, t) * (1 - sst(166.8, 167.6, t));
        const putDown = sst(163.2, 164.2, t), tx = lerpf(CHIN[0], BOX[0] + 2, putDown), ty = lerpf(CHIN[1] + 20, BOX[1] - 14, putDown);
        return { st: sitStep(t, { E: 'sadStill', look: [.3, .95], mouth: 'mm', hN: [BOX[0] - 8 + hp * trem, BOX[1] - 4 + hp * .6 * trem], hF: [tx + hp * trem, ty + hp * .8 * trem], props: { top: [lunchProp(), spoonProp()] }, pitch: 3 }) }; }
      case 5: { const k = sst(169.4, 171.2, t), E = Object.assign(N.exprMix(N.EXPR.sadStill, N.EXPR.teary, k), { tear: .45 * k, bags: 1 });
        ST.pitch = E.pitch || 0; return { st: sitStep(t, { E, look: [.2, .8], mouth: 'mm', breath: .7, blink: (t > 171.6 && t < 171.9) ? Math.sin((t - 171.6) / .3 * Math.PI) : 0, hN: [BOX[0] - 8, BOX[1] - 4], hF: [BOX[0] + 2, BOX[1] - 14], props: { top: [lunchProp(), spoonProp(), redRim(OPT.red * k)] } }) }; }
      case 6: { const k = 1 - .6 * sst(176.8, 177.8, t), E = Object.assign(N.exprMix(N.EXPR.sadStill, N.EXPR.teary, k), { tear: .45 * k, bags: 1 });
        ST.pitch = E.pitch || 0; return { st: sitStep(t, { E, look: [.2, .8], mouth: 'mm', breath: .7, blink: 0, hN: [BOX[0] - 8, BOX[1] - 4], hF: [BOX[0] + 2, BOX[1] - 14], props: { top: [lunchProp(), spoonProp(), redRim(OPT.red * k)] } }) }; }
      default: { const k = eatCycle(t, 178.0, 3.4), ch = sst(179.2, 179.5, t) * (1 - sst(183.0, 183.2, t)), chew = Math.sin((t - 179.2) * 2 * Math.PI * 1.1) * .6 * ch;
        return { st: sitStep(t, Object.assign(handsEat(t, k < .5 ? 0 : k), { E: 'exhausted', look: [.4, .6], mouth: 'mm', pitch: 3 + chew, props: { top: [lunchProp(), spoonProp()] } })) }; }
    }
  }
  function drawShot(t, i) {
    ensure(); const C = cam(i, t); begin(C.cx, C.cy, C.z);
    if (i === 7 && t >= T_CUT) {   // bare concrete wall (the cut when he starts to rise): crop of the cached wall, right of the door, a little light strip
      ctx.drawImage(CA.bg, 0, 0, CA.bg.width, CA.bg.height, 0, 0, SW, SH); ctx.restore(); dust(t, 12, 20, 300, 680, 700, .2, 71); ST.t = t; ST.shot = 8; ST.cam = { cx: C.cx, cy: C.cy, z: C.z }; ST.rig = null; return;
    }
    ctx.drawImage(CA.bg, 0, 0, CA.bg.width, CA.bg.height, 0, 0, SW, SH);
    const dk = i <= 1 ? 0 : doorK(t), sd = (i >= 2 && i <= 3) ? shadowSet(t) : null;
    door(t, i <= 1 ? 0 : (i >= 4 ? Math.max(.62, dk * .62) : dk), sd);
    const { st } = nState(i, t); ST.pitch = st.pitch || ST.pitch;
    const rig = N.draw(ctx, NX, NY, 1, st); ctx.restore();
    dust(t, 10, 20, 300, 680, 700, .22, 61);
    ST.t = t; ST.shot = i + 1; ST.rig = rig; ST.cam = { cx: C.cx, cy: C.cy, z: C.z };
  }
  const draw = (t, i) => drawShot(t, i);
  return { draw, SHOTS_T, ST, OPT, NX, NY };
})();
window.S04E2 = S04E2;
