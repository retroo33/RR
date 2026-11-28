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
  const DOOR = { x0: 120, x1: 340, top: 424 };               // frame; leaf closed part x 120..250, gap 250..340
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
  function sil(c, x, base, s, kind, act, ph, bl) {   // standing silhouette (no face, no hands, nothing held): smooth head+neck, sloped shoulders, tapered torso, legs; act 0..1 = leans toward the next one
    const lean = act * 5 * Math.sin(ph), sh = (kind === 'ton' ? 30 : kind === 'fah' ? 23 : 26) * s, hd = (kind === 'ton' ? 20 : kind === 'fah' ? 18 : 19) * s, ht = (kind === 'ton' ? 322 : kind === 'fah' ? 296 : 282) * s, slump = kind === 'oat' ? 14 : 0;
    const hy = -ht + hd + slump * .4, sy = -ht * .84 + slump, wy = -ht * .52, hw = sh * .78;
    c.save(); c.translate(x, base); c.filter = 'blur(' + (bl || 1.3) + 'px)'; c.fillStyle = kind === 'ton' ? '#1a2130' : kind === 'fah' ? '#212836' : '#272f3d';   // opaque, a slightly different shade each (no overlap seams)
    c.save(); c.filter = 'blur(' + (bl || 1.3) + 'px)'; c.strokeStyle = c.fillStyle; c.lineCap = 'round'; c.lineJoin = 'round'; const lw = 11 * s, kb = 6 * s * (1 + .6 * act);
    for (const sx of [-1, 1]) { c.lineWidth = lw; c.beginPath(); c.moveTo(sx * hw * .34, wy + 4); c.lineTo(sx * hw * .30 + kb * (sx > 0 ? 1 : .6), wy * .5); c.lineTo(sx * hw * .36, -3); c.stroke(); }   // two slim legs, knees eased forward
    c.fillRect(-hw * .62, wy - 2, hw * 1.24, 16 * s); c.restore();                                                          // hips
    c.beginPath(); c.moveTo(-hw * .72, wy + 4); c.quadraticCurveTo(-sh * 1.05 + lean * .5, sy + 26, -sh * 1.02 + lean, sy + 6); c.quadraticCurveTo(-sh * .7 + lean, sy - 6, -hd * .5 + lean, sy - 14);
    c.lineTo(hd * .5 + lean, sy - 14); c.quadraticCurveTo(sh * .7 + lean, sy - 6, sh * 1.02 + lean, sy + 6); c.quadraticCurveTo(sh * 1.05 + lean * .5, sy + 26, hw * .72, wy + 4); c.closePath(); c.fill();   // torso + shoulders
    c.fillRect(-hd * .32 + lean, hy + hd * .6, hd * .64, sy - 12 - hy);                                    // neck
    c.save(); c.translate(lean + 3 * act, hy); c.rotate((kind === 'fah' ? .08 : kind === 'oat' ? .12 : 0) * (.4 + act)); c.beginPath(); c.ellipse(0, 0, hd * .86, hd * 1.06, 0, 0, 6.3); c.fill();
    if (kind === 'fah') { c.beginPath(); c.moveTo(-hd * .7, -hd * .2); c.quadraticCurveTo(-hd * 1.5, hd * 2.2, -hd * .4, hd * 3.1); c.lineTo(hd * .1, hd * 1.4); c.closePath(); c.fill(); }   // fah: long hair mass at the back
    c.restore(); c.restore();
  }
  const SPR = {};   // 3 cached sprites: the real module's standing pose (TON1/FAH2/OAT1 stand), flood-filled one muted violet-grey, soft edge; built once per kind
  const SIL_COL = { ton: '#34344a', fah: '#454560', oat: '#3d3c55' }, SIL_MOD = { ton: () => window.TON1, fah: () => window.FAH2, oat: () => window.OAT1 };
  function silSpr(c, x, base, s, kind, act, ph, f, al) {
    f = f || 1; al = al === undefined ? 1 : al;
    const K = 3, key = kind + s; let sp = SPR[key];
    if (!sp) {
      const M = SIL_MOD[kind](), W = 220, H = 420, a = document.createElement('canvas'); a.width = W * K; a.height = H * K; const g = a.getContext('2d');
      g.scale(K, K); M.draw(g, W / 2, H - 4, s, Object.assign(M.POSE.standBreath(.4), { blink: 0 })); g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'source-in'; g.fillStyle = SIL_COL[kind]; g.fillRect(0, 0, W * K, H * K);   // one colour, no face/hands/detail
      const cv = document.createElement('canvas'); cv.width = W * K; cv.height = H * K; const h = cv.getContext('2d'); h.filter = 'blur(' + (1.6 * K) + 'px)'; h.drawImage(a, 0, 0);
      sp = SPR[key] = cv;
    }
    const lean = act * 5 * Math.sin(ph); c.save(); c.globalAlpha = al; c.translate(x, base); c.rotate(lean * .008); c.translate(lean * .5, 0); c.drawImage(sp, -110 * f, -416 * f, 220 * f, 420 * f); c.restore();
  }
  function door(t, k, shadows, narrow) {   // k = how far the heavy leaf has swung open (0 closed … 1 ajar); drawn in world coords inside begin()
    const gx0 = 340 - 6 - (narrow ? 104 : 132) * k, gx1 = 340 - 6, L = ctx;
    // room interior seen through the gap: cold white, no yellow (card §4); a vertical gradient + a far line
    if (k > 0) { let g = L.createLinearGradient(0, DOOR.top, 0, LY); g.addColorStop(0, '#dfe9f1'); g.addColorStop(1, '#bfcdda'); L.fillStyle = g; L.fillRect(gx0, DOOR.top, gx1 - gx0, LY - DOOR.top);
      if (shadows) { L.save(); L.beginPath(); L.rect(gx0, DOOR.top, gx1 - gx0, LY - DOOR.top); L.clip(); }
      if (shadows) for (const sd of shadows.slice().sort((p, q) => (p.kind === 'ton') - (q.kind === 'ton'))) silSpr(L, sd.x, LY - 4, sd.s, sd.kind, sd.act, sd.ph, sd.f, sd.al);
      if (shadows) L.restore();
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
  function shadowSet(t, i4) {   // positions inside the gap (world x), the one that speaks leans/turns (act); entrances staggered; they leave after O2 (162.26)
    const gap = env(t, 148.60, 163.0, .7), out = 1 - sst(162.3, 162.7, t);
    const sp = [{ kind: 'ton', x: 302, s: .97, a: [151.40, 154.95], enter: 149.0 }, { kind: 'fah', x: 266, s: .92, a: [155.66, 159.00], enter: 149.5 }, { kind: 'oat', x: 232, s: .88, a: [159.82, 162.26], enter: 150.0 }];
    return sp.map((d, i) => { const e = sst(d.enter, d.enter + .5, t) * out, ac = env(t, d.a[0] - .05, d.a[1] + .15, .15); return e < .02 ? null : { kind: d.kind, f: i4 ? .72 : 1, al: i4 ? .65 : 1, x: d.x + (1 - e) * 34 + Math.sin(t * 1.1 + i) * 1.2 + ac * (i === 0 ? 6 : -4), s: d.s, act: ac, ph: t * 7 + i * 2 }; }).filter(Boolean);
  }
  const doorK = t => sst(148.5, 149.7, t) * 1;   // heavy: ~1.2 s to swing ajar; it then stays ajar (S04-5…7 keep the thin light strip)

  /* ---------- props: lunch box (cold rice, no steam) + spoon ---------- */
  function lunchProp() {   // rectangular lunch box on the lap (fixed local position; layer N = in front of the leg, behind the near hand so the hand stays visible on its rim)
    return (c, s) => {
      c.save(); c.translate(46, -70); c.lineWidth = 2.4; c.strokeStyle = OL; c.lineJoin = 'round';
      c.fillStyle = '#cfcab9'; c.beginPath(); c.roundRect(-33, -16, 66, 32, 4); c.fill(); c.stroke();                 // body
      c.fillStyle = '#e4e1d4'; c.beginPath(); c.roundRect(-33, -16, 66, 10, [4, 4, 0, 0]); c.fill(); c.stroke();       // rim / lid edge
      c.fillStyle = '#f4f2ea'; for (let i = 0; i < 8; i++) { c.beginPath(); c.ellipse(-24 + i * 6.6, -17.5 + (i % 2) * .8, 3.4, 2.4, 0, 0, 6.3); c.fill(); }   // cold rice heaped over the rim
      c.fillStyle = '#9b8f7c'; c.beginPath(); c.ellipse(12, -17, 9, 3, 0, 0, 6.3); c.fill();                           // a little side dish
      c.strokeStyle = 'rgba(28,34,50,.4)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-33, 4); c.lineTo(33, 4); c.stroke();   // lid seam
      c.restore(); };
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
  const BOX = [38, -94], CHIN = [24, -172];
  function handsEat(t, k) {   // far hand = spoon, near hand = box; targets inside arm reach
    return { hN: [BOX[0] - 8, BOX[1] - 4], hF: [lerpf(BOX[0] + 6, CHIN[0], k), lerpf(BOX[1] - 12, CHIN[1], k)] };
  }

  /* ---------- S04-1  break room (cached background) + Natee crossing it with the lunch box ---------- */
  const FL = 980;
  function seatSil(c, x, y, s, kind) {   // seated diner seen from the side, no face / hands (head, neck, shoulders, back); drawn behind the table so the lap is hidden
    const hd = 18 * s, lean = kind === 1 ? 10 : kind === 2 ? -5 : 4; c.save(); c.translate(x, y); c.filter = 'blur(1px)'; c.fillStyle = ['#2b3341', '#313a49', '#262e3c'][kind % 3];
    c.beginPath(); c.moveTo(-26 * s, 0); c.quadraticCurveTo(-30 * s + lean, -64 * s, -10 * s + lean, -92 * s); c.lineTo(12 * s + lean, -92 * s); c.quadraticCurveTo(30 * s + lean, -66 * s, 26 * s, 0); c.closePath(); c.fill();
    c.fillRect(-5 * s + lean, -108 * s, 10 * s, 20 * s); c.beginPath(); c.ellipse(lean + 2, -118 * s, hd * .88, hd * 1.08, kind === 2 ? .15 : 0, 0, 6.3); c.fill(); c.restore();
  }
  function buildRoom(k) {
    const cv = document.createElement('canvas'); cv.width = Math.ceil(SW * k); cv.height = Math.ceil(SH * k); const c = cv.getContext('2d'); c.scale(k, k);
    let g = c.createLinearGradient(0, 0, 0, FL); g.addColorStop(0, '#8b9199'); g.addColorStop(1, '#7d838b'); c.fillStyle = g; c.fillRect(0, 0, SW, FL);                       // wall
    for (let i = 0; i < 900; i++) { c.fillStyle = hh(i * 2.7) > .5 ? 'rgba(30,34,40,.05)' : 'rgba(210,214,220,.05)'; c.beginPath(); c.ellipse(hh(i * 3.1) * SW, hh(i * 7.7 + 1) * FL, 2 + hh(i) * 4, 1.5 + hh(i + 4) * 3, 0, 0, 6.3); c.fill(); }
    g = c.createLinearGradient(0, FL, 0, SH); g.addColorStop(0, '#6e737b'); g.addColorStop(1, '#5d626a'); c.fillStyle = g; c.fillRect(0, FL, SW, SH - FL);                   // floor (vinyl)
    c.strokeStyle = 'rgba(20,24,30,.22)'; c.lineWidth = 2; for (let x = 0; x < SW; x += 150) { c.beginPath(); c.moveTo(x, FL); c.lineTo(x - 40, SH); c.stroke(); }
    c.fillStyle = 'rgba(214,220,228,.4)'; c.fillRect(0, FL, SW, 3); c.fillStyle = 'rgba(24,28,34,.25)'; c.fillRect(0, FL - 26, SW, 26);                              // skirting
    for (const x of [60, 480, 900, 1320]) { c.fillStyle = 'rgba(214,226,236,.55)'; c.fillRect(x, 0, 220, 24); c.fillStyle = 'rgba(214,226,236,.12)'; c.beginPath(); c.moveTo(x - 20, 24); c.lineTo(x + 240, 24); c.lineTo(x + 380, 760); c.lineTo(x - 160, 760); c.closePath(); c.fill(); }   // ceiling panels + a faint light fall
    // upper wall: long window band with blinds, light patches, wall cabinets over the counter, pinboard (placeholder cards), clock (no numerals), pendant lamps
    c.fillStyle = '#c9d6e0'; c.strokeStyle = OL; c.lineWidth = 3; for (const x of [470, 760, 1050]) { c.fillRect(x, 230, 250, 190); c.strokeRect(x, 230, 250, 190); c.fillStyle = 'rgba(80,96,112,.35)'; for (let y = 238; y < 416; y += 16) c.fillRect(x + 4, y, 242, 7); c.fillStyle = '#c9d6e0'; c.fillRect(x + 123, 230, 4, 190); }
    c.fillStyle = 'rgba(236,244,250,.10)'; for (const x of [470, 760, 1050]) { c.beginPath(); c.moveTo(x, 420); c.lineTo(x + 250, 420); c.lineTo(x + 360, 880); c.lineTo(x - 90, 880); c.closePath(); c.fill(); }
    c.fillStyle = '#a3a9af'; c.strokeStyle = OL; c.lineWidth = 2.6; for (const x of [40, 140, 240, 340]) { c.fillRect(x, 600, 96, 150); c.strokeRect(x, 600, 96, 150); c.fillStyle = '#7e868e'; c.fillRect(x + 78, 690, 6, 30); c.fillStyle = '#a3a9af'; }   // wall cabinets
    c.fillStyle = '#b9a98a'; c.strokeStyle = OL; c.fillRect(120, 330, 200, 130); c.strokeRect(120, 330, 200, 130); for (const [x, y, w, h, col] of [[134, 344, 54, 40, '#e8e0c8'], [198, 346, 46, 54, '#cfd8c4'], [252, 342, 54, 36, '#e6d2c0'], [140, 404, 60, 40, '#d8d8e4'], [214, 412, 76, 30, '#e8e0c8']]) { c.fillStyle = col; c.fillRect(x, y, w, h); c.strokeRect(x, y, w, h); }   // pinboard
    O_.clockNoNum(c, 420, 300, 34); c.strokeStyle = '#3a414a'; c.lineWidth = 3; for (const x of [560, 860, 1160]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 120); c.stroke(); c.fillStyle = '#e8e4d4'; c.beginPath(); c.ellipse(x, 130, 38, 16, 0, 0, 6.3); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,248,226,.10)'; c.beginPath(); c.moveTo(x - 30, 140); c.lineTo(x + 30, 140); c.lineTo(x + 110, 520); c.lineTo(x - 110, 520); c.closePath(); c.fill(); }
    // mid-wall dressing so the upper half is never bare: wall TV (dark), framed posters (colour blocks, no text), a long shelf with mugs/plants, a second pinboard
    c.strokeStyle = OL; c.lineWidth = 2.6; c.fillStyle = '#242c36'; c.fillRect(780, 470, 170, 100); c.strokeRect(780, 470, 170, 100); c.fillStyle = 'rgba(190,210,230,.10)'; c.fillRect(786, 476, 60, 88);
    for (const [x, y, w, h, col] of [[560, 480, 70, 96, '#c9b99a'], [650, 490, 90, 70, '#aab9b2'], [990, 480, 80, 100, '#b7a7b3'], [1090, 490, 70, 80, '#c9c0a2']]) { c.fillStyle = '#e9e5d9'; c.fillRect(x - 6, y - 6, w + 12, h + 12); c.strokeRect(x - 6, y - 6, w + 12, h + 12); c.fillStyle = col; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x + 6, y + 8, w * .5, h * .3); }
    c.fillStyle = '#8d949b'; c.fillRect(40, 540, 330, 10); c.strokeRect(40, 540, 330, 10); for (const [x, col] of [[60, '#d9d4c4'], [96, '#b9c6cf'], [134, '#d8c3b0'], [200, '#c8d2c4'], [250, '#d9d4c4'], [300, '#b9c6cf']]) { c.fillStyle = col; c.beginPath(); c.roundRect(x, 512, 26, 28, 4); c.fill(); c.stroke(); }
    O_.plant(c, 1180, 560, .5, 7);
    // kitchenette counter + cabinets, microwave (window, no digits), fridge, water cooler
    c.fillStyle = '#9aa0a6'; c.strokeStyle = OL; c.lineWidth = 2.6; c.fillRect(40, 890, 330, FL - 890); c.strokeRect(40, 890, 330, FL - 890); c.fillStyle = '#c8ccd0'; c.fillRect(34, 880, 342, 14); c.strokeRect(34, 880, 342, 14);
    c.strokeStyle = 'rgba(28,34,50,.5)'; c.lineWidth = 2; for (const x of [150, 260]) { c.beginPath(); c.moveTo(x, 894); c.lineTo(x, FL); c.stroke(); }
    c.fillStyle = '#d4d8da'; c.strokeStyle = OL; c.lineWidth = 2.6; c.fillRect(70, 796, 150, 84); c.strokeRect(70, 796, 150, 84); c.fillStyle = '#24303a'; c.fillRect(80, 806, 88, 64); c.fillStyle = 'rgba(190,210,220,.3)'; c.fillRect(84, 810, 26, 56);                         // microwave
    c.fillStyle = '#aab0b6'; c.fillRect(176, 806, 36, 64); c.fillStyle = '#6c747c'; for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(194, 822 + j * 18, 5, 0, 6.3); c.fill(); }   // dials, no digits
    c.fillStyle = '#d7d2c4'; c.strokeStyle = OL; c.lineWidth = 2.2; c.beginPath(); c.roundRect(270, 846, 52, 34, 4); c.fill(); c.stroke(); c.beginPath(); c.roundRect(330, 856, 34, 24, 4); c.fill(); c.stroke();   // somebody's lunch boxes on the counter
    c.fillStyle = '#cdd1d4'; c.strokeStyle = OL; c.lineWidth = 2.8; c.fillRect(392, 660, 78, FL - 660); c.strokeRect(392, 660, 78, FL - 660); c.beginPath(); c.moveTo(392, 790); c.lineTo(470, 790); c.stroke(); c.fillStyle = '#7e868e'; c.fillRect(456, 700, 7, 56); c.fillRect(456, 810, 7, 80);   // fridge (smaller)
    O_.plant(c, 1068, FL, 1.0, 21);
    // far row: a second long table with a full row of seated staff (reused staffSil + seatSil), a little smaller / further back
    for (let j = 0, x = 520; x < 1100; j++, x += 66) { c.fillStyle = '#434b58'; c.fillRect(x - 28, 836, 7, 60); if (j % 2) O_.staffSil(c, x, 862, .82, hh(j) < .4, 2); else seatSil(c, x, 862, .8, j % 3); }
    c.fillStyle = '#8f8472'; c.strokeStyle = OL; c.lineWidth = 2.4; c.fillRect(496, 836, 620, 12); c.strokeRect(496, 836, 620, 12); c.fillStyle = '#a69a86'; c.fillRect(500, 828, 612, 8); c.fillStyle = '#5b5446'; for (const x of [510, 790, 1090]) c.fillRect(x, 848, 9, 50);
    for (const [x, w, col] of [[540, 40, '#d9d4c4'], [640, 36, '#c8d2c4'], [720, 40, '#d6c8b8'], [830, 38, '#cfd4dc'], [930, 40, '#d9d4c4'], [1010, 36, '#c8d2c4']]) { c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 1.8; c.beginPath(); c.roundRect(x, 804, w, 22, 4); c.fill(); c.stroke(); }
    // seated diners (far side of the long table) + chairs, then the table in front of them
    const TX0 = 640, TX1 = 1030, TT = 880; c.lineWidth = 2.4; c.strokeStyle = OL;
    for (const [x, sc, kd] of [[690, 1.0, 1], [770, 1.0, 0], [850, .98, 1], [930, 1.02, 2], [1010, 1.0, 0]]) { c.fillStyle = '#4b5361'; c.fillRect(x - 36, 896, 8, 84); c.fillRect(x - 36, 906, 56, 12); seatSil(c, x, 930, sc, kd); }
    c.fillStyle = '#9b8e7a'; c.strokeStyle = OL; c.lineWidth = 2.6; c.fillRect(TX0, TT, TX1 - TX0, 14); c.strokeRect(TX0, TT, TX1 - TX0, 14); c.fillStyle = '#b3a692'; c.fillRect(TX0 + 4, TT - 8, TX1 - TX0 - 8, 9); c.fillStyle = '#6d6455'; c.fillRect(TX0 + 20, TT + 14, 12, FL - TT - 14); c.fillRect(TX1 - 32, TT + 14, 12, FL - TT - 14);
    for (const [x, w, col] of [[700, 50, '#d9d4c4'], [780, 44, '#c8d2c4'], [860, 54, '#d6c8b8'], [945, 46, '#cfd4dc'], [1015, 4, '#cfd4dc']]) { c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 2; c.beginPath(); c.roundRect(x, TT - 30, w, 24, 4); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 4, TT - 30, w - 8, 6); }   // other people's lunch boxes
    // the one empty chair at the near end of the table, a grey bag on its seat (nobody tells him to sit, nobody tells him to go)
    c.fillStyle = '#505968'; c.strokeStyle = OL; c.lineWidth = 2.6; c.fillRect(556, 900, 8, 80); c.fillRect(556 + 52, 900, 8, 80); c.beginPath(); c.roundRect(552, 884, 66, 16, 4); c.fill(); c.stroke(); c.beginPath(); c.roundRect(546, 780, 12, 108, 4); c.fill(); c.stroke();
    c.fillStyle = '#9aa3ad'; c.beginPath(); c.roundRect(564, 822, 48, 64, 8); c.fill(); c.stroke(); c.fillStyle = '#6a727c'; c.beginPath(); c.roundRect(572, 858, 32, 20, 4); c.fill(); c.stroke(); c.strokeStyle = '#3b424d'; c.lineWidth = 3; c.beginPath(); c.arc(588, 828, 9, Math.PI, 2 * Math.PI); c.stroke();
    { const g2 = c.createRadialGradient(590, 850, 10, 590, 850, 190); g2.addColorStop(0, 'rgba(240,246,252,.5)'); g2.addColorStop(1, 'rgba(236,244,250,0)'); c.fillStyle = g2; c.fillRect(380, 640, 420, 340);   // soft light on the empty chair
      c.fillStyle = 'rgba(236,244,250,.07)'; c.beginPath(); c.moveTo(560, 0); c.lineTo(620, 0); c.lineTo(730, 900); c.lineTo(450, 900); c.closePath(); c.fill(); }
    // steel door to the fire stair (closed) at the right + the exit pictogram
    c.fillStyle = '#58645f'; c.strokeStyle = OL; c.lineWidth = 3; c.fillRect(1120, 500, 130, FL - 500); c.strokeRect(1120, 500, 130, FL - 500); c.fillStyle = '#4a515b'; c.fillRect(1104, 484, 162, 16); c.fillRect(1104, 500, 16, FL - 500); c.fillRect(1250, 500, 16, FL - 500); c.fillStyle = '#2f3733'; c.fillRect(1128, 760, 18, 110);
    c.fillStyle = 'rgba(70,150,112,.78)'; c.fillRect(1156, 410, 56, 56); c.fillStyle = 'rgba(230,246,236,.9)'; c.beginPath(); c.arc(1172, 425, 5, 0, 6.3); c.fill(); c.strokeStyle = 'rgba(230,246,236,.9)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(1172, 431); c.lineTo(1184, 442); c.lineTo(1194, 438); c.moveTo(1178, 436); c.lineTo(1166, 454); c.moveTo(1184, 442); c.lineTo(1180, 458); c.stroke();
    return cv;
  }
  const O_ = window.OFFICE;
  const ROOM = { x0: 230, x1: 470, x2: 700, tA: 135.0, tB: 137.4, tC: 140.0, tD: 142.07 };
  const roomX = t => t < ROOM.tB ? lerpf(ROOM.x0, ROOM.x1, cl((t - ROOM.tA) / (ROOM.tB - ROOM.tA), 0, 1)) : t < ROOM.tC ? ROOM.x1 : lerpf(ROOM.x1, ROOM.x2, cl((t - ROOM.tC) / (ROOM.tD - ROOM.tC), 0, 1));
  const roomDist = t => t < ROOM.tB ? roomX(t) - ROOM.x0 : t < ROOM.tC ? ROOM.x1 - ROOM.x0 : ROOM.x1 - ROOM.x0 + roomX(t) - ROOM.x1;
  function lunchHeld() { return (c, s) => { const a = s.wrN, b = s.wrF; if (!a || !b) return; c.save(); c.translate((a[0] + b[0]) / 2 + 4, Math.min(a[1], b[1]) - 14); c.lineWidth = 2.4; c.strokeStyle = OL; c.fillStyle = '#cfcab9'; c.beginPath(); c.roundRect(-30, -14, 60, 28, 4); c.fill(); c.stroke(); c.fillStyle = '#e4e1d4'; c.beginPath(); c.roundRect(-30, -14, 60, 9, [4, 4, 0, 0]); c.fill(); c.stroke(); c.restore(); }; }
  function drawRoom(t) {
    if (!CA.room || CA.roomRs !== RS) { CA.roomRs = RS; CA.room = buildRoom(RS * 1.4); }
    const nx = roomX(t), moving = (t > ROOM.tA && t < ROOM.tB) || t > ROOM.tC, ph = (roomDist(t) / 112) % 1, kk = pk(t, 135.0, 142.07);
    const NYr = FL + 150, z = 2.0 * (1 + .03 * kk), cx = cl(nx + 70, 330, 880), cy = (NYr - 285) + 102 / z;   begin(cx, cy, z); ctx.drawImage(CA.room, 0, 0, CA.room.width, CA.room.height, 0, 0, SW, SH);   // waist-up framing: bottom edge cuts at the hips (no legs shown)
    const look = t < 137.6 ? [.55, .1] : t < 139.6 ? [.85, .35] : [.4, .75], E = t < 137.6 ? 'tiredPolite' : 'sadStill';
    const base = N.POSE.walkBox(t), st = nBase(t, Object.assign(base, moving ? { walk: 1, ph, stride: 14, lean: .02 } : { walk: 0, ph: 0, lean: 0 }, { dir: .55, E, look, mouth: 'mm', props: { top: [lunchHeld()] } }));
    ctx.save(); ctx.fillStyle = 'rgba(20,26,34,.22)'; ctx.beginPath(); ctx.ellipse(nx + 8, NYr + 4, 62, 8, 0, 0, 6.3); ctx.fill(); ctx.restore();
    const rig = N.draw(ctx, nx, NYr, 1, st);
    ctx.restore(); { const W = ctx.canvas.width, Hh = ctx.canvas.height; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const g3 = ctx.createLinearGradient(0, Hh * .72, 0, Hh * .82); g3.addColorStop(0, 'rgba(22,27,36,0)'); g3.addColorStop(1, 'rgba(22,27,36,.985)'); ctx.fillStyle = g3; ctx.fillRect(0, Hh * .72, W, Hh * .28); ctx.restore(); }   // soft floor-shadow vignette under the subtitle band: the lower body fades out (walk legs never shown)
    dust(t, 8, 20, 300, 680, 700, .16, 83); ST.t = t; ST.shot = 1; ST.rig = rig; ST.cam = { cx, cy, z };
  }

  /* ---------- camera (per shot) + draw ---------- */
  const headW = () => [NX + 4.4, NY - 202];
  function cam(i, t) {
    const hw = headW(), kk = pk(t, SHOTS_T[i][0], SHOTS_T[i][1]);
    switch (i) {
      case 1: return { z: 1.35 * (1 + .06 * kk), cx: 520, cy: 790 };                                  // S04-2 medium, Natee low-right, lots of wall + stair
      case 2: return { z: 1.12 * (1 + .05 * kk), cx: 340, cy: 740 };                                  // S04-3 door + Natee in one frame
      case 3: return { z: 2.0 * (1 + .07 * kk), cx: hw[0] - 66, cy: hw[1] + (.5 - .43) * 1280 / (2.0 * (1 + .07 * kk)) };   // S04-4 face close, head on the 3/4 line, gap at the left edge
      case 4: return { z: 2.1 * (1 + .06 * kk), cx: 478, cy: 842 };                                   // S04-5 hands + face
      case 5: return { z: 3.4 * (1 + .07 * kk), cx: hw[0] + 4, cy: hw[1] + (.5 - .43) * 1280 / (3.4 * (1 + .07 * kk)) };   // S04-6 closest
      case 6: return { z: 3.0 * (1 + .05 * kk), cx: hw[0] + 4, cy: hw[1] + (.5 - .43) * 1280 / (3.0 * (1 + .05 * kk)) };   // S04-7
      default: return { z: 1.45 * (1 + .05 * kk), cx: 520, cy: 800 };                                  // S04-8
    }
  }
  function nState(i, t) {
    const hear = t => Math.max(0, Math.min(1, (t - 148.5) / .2));      // eyes flick back to the door within 0.2 s of the sound
    switch (i) {
      case 1: { const k = eatCycle(t, 142.4, 4.6); return { st: sitStep(t, Object.assign(handsEat(t, k), { E: 'exhausted', look: [lerpf(.45, .1, sst(144.5, 146.5, t)), lerpf(.75, .2, sst(144.5, 146.5, t))], pitch: 3 - 2 * k, props: { N: [lunchProp()], top: [spoonProp()] } })) }; }
      case 2: { const frz = sst(148.5, 148.7, t), E = Object.assign({}, N.exprMix(N.EXPR.neutral, N.EXPR.shock, .30), { pale: .3 });
        const still = { E, mouth: 'mm', breath: lerpf(1, .3, frz), blink: t > 148.4 && t < 149.9 ? 0 : blinkK(t, 5), look: [lerpf(.45, -.9, hear(t)), lerpf(.75, -.05, hear(t))], hN: [BOX[0] - 8, BOX[1] - 4], hF: [BOX[0] + 6, BOX[1] - 12], props: { N: [lunchProp()], top: [spoonProp()] } };
        return { st: sitStep(t, still) }; }
      case 3: { const pk4 = sst(159.8, 162.3, t), E = Object.assign(N.exprMix(N.exprMix(N.EXPR.neutral, N.EXPR.painHold, .55), N.EXPR.sadStill, pk4), { sweat: 0 });
        const lk = t < 151.6 ? [-.9, -.05] : t < 154.95 ? [lerpf(-.9, .15, sst(153.0, 154.0, t)), lerpf(-.05, .7, sst(153.0, 154.0, t))] : [lerpf(.15, -.4, sst(155.7, 155.9, t)) * (t < 159 ? 1 : 1), .7];
        return { st: sitStep(t, { E, look: lk, mouth: 'mm', breath: .5, blink: (t % 4.6) < .12 ? 1 : 0, hN: [BOX[0] - 8, BOX[1] - 4], hF: [BOX[0] + 6, BOX[1] - 12], props: { N: [lunchProp()], top: [spoonProp()] } }) }; }
      case 4: { const hp = Math.sin(t * 2 * Math.PI * 8.6) * .8 + Math.sin(t * 2 * Math.PI * 12.3) * .6, trem = sst(164.2, 164.6, t) * (1 - sst(166.8, 167.6, t));
        const putDown = sst(163.2, 164.2, t), tx = lerpf(CHIN[0], BOX[0] + 2, putDown), ty = lerpf(CHIN[1] + 20, BOX[1] - 14, putDown);
        return { st: sitStep(t, { E: 'sadStill', look: [.3, .95], mouth: 'mm', hN: [BOX[0] - 8 + hp * trem, BOX[1] - 4 + hp * .6 * trem], hF: [tx + hp * trem, ty + hp * .8 * trem], props: { N: [lunchProp()], top: [spoonProp()] }, pitch: 3 }) }; }
      case 5: { const k = sst(169.4, 171.2, t), E = Object.assign(N.exprMix(N.EXPR.sadStill, N.EXPR.teary, k), { tear: .45 * k, bags: 1 });
        ST.pitch = E.pitch || 0; return { st: sitStep(t, { E, look: [.2, .8], mouth: 'mm', breath: .7, blink: (t > 171.6 && t < 171.9) ? Math.sin((t - 171.6) / .3 * Math.PI) : 0, hN: [BOX[0] - 8, BOX[1] - 4], hF: [BOX[0] + 2, BOX[1] - 14], props: { N: [lunchProp()], top: [spoonProp(), redRim(OPT.red * k)] } }) }; }
      case 6: { const k = 1 - .6 * sst(176.8, 177.8, t), E = Object.assign(N.exprMix(N.EXPR.sadStill, N.EXPR.teary, k), { tear: .45 * k, bags: 1 });
        ST.pitch = E.pitch || 0; return { st: sitStep(t, { E, look: [.2, .8], mouth: 'mm', breath: .7, blink: 0, hN: [BOX[0] - 8, BOX[1] - 4], hF: [BOX[0] + 2, BOX[1] - 14], props: { N: [lunchProp()], top: [spoonProp(), redRim(OPT.red * k)] } }) }; }
      default: { const k = t < 181.0 ? eatCycle(t, 178.0, 3.4) : 0, ch = sst(180.3, 180.6, t) * (1 - sst(183.0, 183.2, t)), chew = Math.sin((t - 180.3) * 2 * Math.PI * 1.1) * .6 * ch;   // last bite 179.3-179.7, spoon back in the box by 181.0, then he chews with nothing near his face
        return { st: sitStep(t, Object.assign(handsEat(t, k < .5 ? 0 : k), { E: 'exhausted', look: [.4, .6], mouth: 'mm', pitch: 3 + chew, props: { N: [lunchProp()], top: [spoonProp()] } })) }; }
    }
  }
  function drawShot(t, i) {
    ensure(); if (i === 0) return drawRoom(t); const C = (i === 7 && t >= T_CUT) ? { cx: 1000, cy: 480, z: 2.0 } : cam(i, t); begin(C.cx, C.cy, C.z);
    if (i === 7 && t >= T_CUT) {   // bare concrete wall (the cut when he starts to rise): crop of the cached wall, right of the door, a little light strip
      ctx.drawImage(CA.bg, 0, 0, CA.bg.width, CA.bg.height, 0, 0, SW, SH); ctx.restore(); dust(t, 12, 20, 300, 680, 700, .2, 71); ST.t = t; ST.shot = 8; ST.cam = { cx: C.cx, cy: C.cy, z: C.z }; ST.rig = null; return;
    }
    ctx.drawImage(CA.bg, 0, 0, CA.bg.width, CA.bg.height, 0, 0, SW, SH);
    const dk = i <= 1 ? 0 : doorK(t), sd = (i >= 2 && i <= 3) ? shadowSet(t, i === 3) : null;
    door(t, i <= 1 ? 0 : (i >= 4 ? Math.max(.62, dk * .62) : dk), sd, i === 3);
    const { st } = nState(i, t); ST.pitch = st.pitch || ST.pitch;
    const rig = N.draw(ctx, NX, NY, 1, st); ctx.restore();
    dust(t, 10, 20, 300, 680, 700, .22, 61);
    ST.t = t; ST.shot = i + 1; ST.rig = rig; ST.cam = { cx: C.cx, cy: C.cy, z: C.z };
  }
  const draw = (t, i) => drawShot(t, i);
  return { draw, SHOTS_T, ST, OPT, NX, NY };
})();
window.S04E2 = S04E2;
