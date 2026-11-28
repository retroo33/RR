/* =====================================================================
   NO WAY BUT UP EP.02 — S02 "ออฟฟิศใหม่" (50.00–93.00) · TEST-FRAME STAGE (s02_test_1). Whole scene code is here; only the approved risky test frames are rendered.
   Card: ep02/s02_s03/S02_S03_SCENE_PLAN_CARD.md (approved 28 Nov, decisions 1-5) · timing: S02_SHOT_TIMING_v1.md · shared office: src/office_shared.js (OFFICE).
   Characters (drawn as-is, no module edited): NATEE6B + NATEE_PROPS6B, TON1, OAT1, FAH2. Mouths: ou/oh/ah/mm only (never ee) via the engine mouthAt(t, speaker).
   No clip rect is ever applied to a character. On-screen text: none in S02 shots (badge text = [ข้อความบัตรพนักงาน] placeholder, drawn as lines).
   ===================================================================== */
const S02E2 = (() => {
  const N = window.NATEE6B, NP = window.NATEE_PROPS6B, T = window.TON1, OA = window.OAT1, FH = window.FAH2, O = window.OFFICE;
  const ST = (window.S02E2_STATE = {});
  ST.toScreen = (x, y) => [W / 2 + (x - ST.cam.cx) * ST.cam.z, H / 2 + (y - ST.cam.cy) * ST.cam.z];   // world -> frame (used by the joint-zoom QA)
  const SHOTS_T = [[50.00, 55.47, 'door'], [55.47, 58.97, 'greet'], [58.97, 67.14, 'whisper'], [67.14, 72.11, 'point'], [72.11, 79.63, 'squeeze'], [79.63, 82.55, 'sit'], [82.55, 93.00, 'wide']];
  const GY = 1000;
  const lerpf = (a, b, k) => a + (b - a) * k;
  const cl = (v, a, b) => Math.min(b, Math.max(a, v));
  const sst = (a, b, t) => { const u = cl((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const hh = O.hh;
  const mouthKey = (t, spk) => { const m = mouthAt(t, spk); return m < .1 ? null : m < .32 ? 'ou' : m < .6 ? 'oh' : 'ah'; };   // 'ee' never used
  const blinkK = (t, seed) => { const per = 3.2 + hh(seed) * 1.5, ph = (t + hh(seed * 7.1) * per) % per; return ph < .07 ? ph / .07 : ph < .15 ? 1 - (ph - .07) / .08 : 0; };
  const setCam = (cx, cy, z) => { camera.x = cx; camera.y = cy; camera.zoom = z; camera.rotation = 0; camera.sx = 0; camera.sy = 0; };
  const begin = (cx, cy, z) => { setCam(cx, cy, z); ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy); };
  const pk = (t, t0, t1) => { const u = cl((t - t0) / (t1 - t0), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- caches (rebuilt when RS changes; k = RS x headroom so a push-in of 8 % stays sharp) ---------- */
  const CA = { rs: 0 };
  function ensure() {
    if (CA.rs === RS) return; CA.rs = RS;
    const t0 = performance.now();
    CA.cor = O.buildCorridor(RS * 1.12);
    CA.map = O.buildMap(RS * 1.15); CA.strip = O.buildStrip(RS * 1.5); CA.island = O.buildIslandFront(RS * 1.5); CA.slab = buildSlab(RS * 1.2);
    ST.buildMs = Math.round(performance.now() - t0);
  }

  /* ---------- S02-1  POV: glass door opens on the long corridor ---------- */
  const DOOR = { t0: 50.00, open: .95 };
  function dust(t, n, x0, y0, w, h, a, seed) {
    ctx.save(); ctx.fillStyle = '#ffffff';
    for (let i = 0; i < n; i++) { const s = seed + i * 3.7, px = x0 + hh(s) * w + Math.sin(t * (.3 + hh(s + 1) * .5) + s) * 9, py = y0 + ((hh(s + 2) * h + t * (3 + hh(s + 3) * 5)) % h), tw = .5 + .5 * Math.sin(t * 1.3 + s); ctx.globalAlpha = a * tw; ctx.beginPath(); ctx.arc(px, py, .9 + hh(s + 4) * 1.1, 0, 6.3); ctx.fill(); }
    ctx.restore();
  }
  function flicker(t) {   // one ceiling panel dips a few times per 5 s, <= 10 % luminance, never > 3 per second
    const u = t % 5, f = (u > 1.1 && u < 1.17 ? 1 : 0) + (u > 1.32 && u < 1.37 ? .7 : 0) + (u > 3.6 && u < 3.66 ? .8 : 0); return f * .10;
  }
  function walkerSil(c, x, y, s, t) {   // far silhouette crossing the corridor: head, torso, legs swing
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#2f4750'; c.strokeStyle = 'rgba(190,225,225,.28)'; c.lineWidth = 1.4; const sw = Math.sin(t * 7);
    c.beginPath(); c.ellipse(0, -164, 10, 12, 0, 0, 6.3); c.fill(); c.beginPath(); c.moveTo(-18, -145); c.quadraticCurveTo(-20, -90, -12, -78); c.lineTo(12, -78); c.quadraticCurveTo(20, -90, 18, -145); c.quadraticCurveTo(0, -152, -18, -145); c.fill();
    c.lineWidth = 11; c.strokeStyle = '#2f4750'; c.beginPath(); c.moveTo(-5, -78); c.lineTo(-5 + sw * 11, 0); c.moveTo(5, -78); c.lineTo(5 - sw * 11, 0); c.stroke(); c.restore();
  }
  function drawDoorShot(t) {
    ensure(); const r = t - DOOR.t0, k = pk(t, 50.00, 55.47), z = 1 + .08 * k;
    ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.translate(O.VP[0], O.VP[1]); ctx.scale(z, z); ctx.translate(-O.VP[0], -O.VP[1]);
    ctx.drawImage(CA.cor, 0, 0, 720, 1280);
    const P = (X, Y, zz) => O.pj(X, Y, zz);
    // flicker panel (one tile) + light shaft dust around the far window
    const f = flicker(t); if (f > 0) { const a = P(0, O.YE.ceil, 5.8), b = P(1.25, O.YE.ceil, 5.8), c2 = P(1.25, O.YE.ceil, 6.6), d = P(0, O.YE.ceil, 6.6); ctx.fillStyle = `rgba(70,95,104,${f})`; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c2[0], c2[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill(); }
    const g = ctx.createRadialGradient(360, 600, 5, 360, 600, 260); g.addColorStop(0, 'rgba(255,255,255,.20)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(100, 340, 520, 520);
    dust(t, 16, 230, 470, 260, 260, .34, 11);
    // staff silhouette crossing the far end of the aisle (3.6 s)
    { const u = (t - 51.3) / 3.6; if (u > 0 && u < 1) { const p = P(lerpf(-1.05, 1.05, u), O.YE.floor, 14.4); ctx.save(); ctx.globalAlpha = sst(0, .12, u) * (1 - sst(.88, 1, u)); walkerSil(ctx, p[0], p[1], O.F / 14.4 / 190 * 1.0, t); ctx.restore(); } }
    ctx.restore();
    // front layer: door frame + the glass leaf swinging open (opens away, hinge on the right)
    const e = sst(DOOR.t0 + .05, DOOR.t0 + DOOR.open, t), hx = 704;
    const fx = lerpf(-20, 600, e * e * (3 - 2 * e)), top = lerpf(-30, 190, e), bot = lerpf(1310, 1010, e);
    if (e < .995) { ctx.save(); ctx.beginPath(); ctx.moveTo(fx, top); ctx.lineTo(hx, 20); ctx.lineTo(hx, 1260); ctx.lineTo(fx, bot); ctx.closePath(); ctx.fillStyle = 'rgba(214,236,238,.30)'; ctx.fill(); ctx.strokeStyle = 'rgba(40,58,64,.85)'; ctx.lineWidth = 7; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.30)'; ctx.beginPath(); ctx.moveTo(lerpf(fx, hx, .22), lerpf(top, 20, .22)); ctx.lineTo(lerpf(fx, hx, .30), lerpf(top, 20, .30)); ctx.lineTo(lerpf(fx, hx, .30), lerpf(bot, 1260, .30)); ctx.lineTo(lerpf(fx, hx, .22), lerpf(bot, 1260, .22)); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#aebcc0'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(fx + 26 * (1 - e), lerpf(top, bot, .42)); ctx.lineTo(fx + 26 * (1 - e), lerpf(top, bot, .60)); ctx.stroke(); ctx.restore(); }
    ctx.save(); ctx.fillStyle = '#6f868b'; ctx.fillRect(0, 0, 10, H); ctx.fillRect(W - 10, 0, 10, H); ctx.fillRect(0, 0, W, 18); ctx.fillStyle = 'rgba(225,238,240,.35)'; ctx.fillRect(10, 0, 2.5, H); ctx.restore();
    ST.t = t; ST.shot = 1; ST.cam = { z };
  }

  /* ---------- helpers for the eye-level strip shots ---------- */
  const SG = O.SG;
  function buildSlab(k) {   // a near partition slab (full height): fabric, trim, notes, shaded inner edge; drawn in screen space for S02-5
    return O.lay(170, 1280, k, c => {
      const g = c.createLinearGradient(0, 0, 170, 0); g.addColorStop(0, '#9db2b2'); g.addColorStop(.8, '#a9bcbc'); g.addColorStop(1, '#7d9496'); c.fillStyle = g; c.fillRect(0, 0, 170, 1280);
      c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(14, 60, 120, 1140); c.strokeStyle = 'rgba(60,88,94,.4)'; c.lineWidth = 2; c.strokeRect(14, 60, 120, 1140);
      c.fillStyle = '#6f878a'; c.fillRect(0, 1190, 170, 90); c.fillStyle = 'rgba(40,62,68,.35)'; c.fillRect(156, 0, 14, 1280);
      O.sticky(c, 70, 330, 30, 30, '#f2d36b', .12); O.sticky(c, 100, 372, 26, 26, '#8fc7e8', -.2); O.sticky(c, 52, 420, 26, 26, '#f08a8a', .3);
      c.fillStyle = '#f7fbfa'; c.fillRect(34, 520, 90, 120); c.strokeStyle = 'rgba(50,75,82,.6)'; c.lineWidth = 2; c.strokeRect(34, 520, 90, 120); c.strokeStyle = 'rgba(70,110,175,.55)'; c.lineWidth = 3; for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(44, 545 + j * 24); c.lineTo(44 + 30 + (j * 17) % 40, 545 + j * 24); c.stroke(); }
    });
  }
  const EXP = (name) => name;
  const stand = (t, x) => N.POSE.standBreath(t);
  function nBase(t, extra) { return Object.assign({ fw: 1, hair: 'A', blink: blinkK(t, 5) }, extra); }
  function groundShadow(x, y, w, a) { ctx.save(); ctx.fillStyle = `rgba(30,55,62,${a || .18})`; ctx.beginPath(); ctx.ellipse(x, y + 4, w, w * .12, 0, 0, 6.3); ctx.fill(); ctx.restore(); }
  function stripBG(cx, cy, z) {   // draw the strip with the camera (world coords of the strip == world coords of the scene)
    begin(cx, cy, z); ctx.drawImage(CA.strip.c, 0, 0, O.SW, O.SH);
  }
  function windowLight(t, cx, cy) {   // slow drifting light strips on the partition row (sun through the blinds) + dust
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const x = cx - 380 + ((i * 310 + t * 4) % 1000) - 100; ctx.fillStyle = 'rgba(210,240,240,.05)'; ctx.beginPath(); ctx.moveTo(x, 500); ctx.lineTo(x + 70, 500); ctx.lineTo(x - 90, 960); ctx.lineTo(x - 160, 960); ctx.closePath(); ctx.fill(); } ctx.restore();
    dust(t, 14, cx - 330, 300, 660, 560, .30, 31);
  }

  /* ---------- S02-5  Natee walks past the high partitions; the walls close in; typists stop as he passes ---------- */
  const WALK = { t0: 72.11, t1: 79.63, x0: 330, cyc: .8, stride: 26, gap: 1.5 };
  function nWalk(t, x, extra) {
    const u = t - WALK.t0, st = nBase(t, Object.assign({ walk: 1, ph: (u * WALK.cyc) % 1, stride: WALK.stride, lift: 38, lean: .02, dir: .55, E: 'tiredPolite', look: [.35, .05], headTilt: .01 }, extra));
    return st;
  }
  /* v2 (Bell): tight waist-up framing (legs never visible), slow far parallax, mid-ground partitions sliding past BEHIND him, a foreground desk-edge band sliding fastest
     (it hides everything below the waist, so the walk reads through the bob, the shoulders and the passing layers). Face / hands stay clear of the subtitle band (~y 855-955). */
  const SQ = { z: 2.6, cyUp: 235, ledge: 815, farV: 38, midV: 120, fgV: 260 };
  function drawSqueeze(t) {
    ensure(); const u = t - WALK.t0, k = pk(t, WALK.t0, WALK.t1), z = SQ.z * (1 + .05 * k), cy = SG - SQ.cyUp, cxb = 900 + u * SQ.farV, cx = cxb - 20 / z;
    stripBG(cx, cy, z);
    O.drawPeople(ctx, CA.strip, t, { x0: cx - 330, x1: cx + 330, nx: cxb });
    windowLight(t, cx, cy);
    ctx.restore();
    // mid-ground tall partitions (behind him): irregular spacing, they slide right -> left, some taller notes / papers
    { const PER = 1150, M = [[0, 1.0], [340, 1.35], [610, .85], [880, 1.2]];
      for (const [p0, wf] of M) { const w = 170 * wf, x = ((p0 - u * SQ.midV) % PER + PER) % PER - 260; if (x > 740 || x + w < -20) continue; ctx.drawImage(CA.slab, x, 0, w, 1280); const gsh = ctx.createLinearGradient(x, 0, x + w, 0); gsh.addColorStop(0, 'rgba(24,44,50,.22)'); gsh.addColorStop(.2, 'rgba(24,44,50,0)'); gsh.addColorStop(1, 'rgba(24,44,50,.18)'); ctx.fillStyle = gsh; ctx.fillRect(x, 0, w, 1280); } }
    // Natee (drawn in the same camera as the strip; origin at his floor point; always at the same screen spot)
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy);
    const st = nWalk(t, cxb, { bob: 0 }); const rig = N.draw(ctx, cxb, SG, 1, st); ctx.restore();
    // foreground desk-edge band (fastest layer): fabric front, bright top edge, seams, a few low things; hides the body below the waist
    { const Y0 = SQ.ledge, PER = 1500, ox = ((u * SQ.fgV) % PER + PER) % PER;
      ctx.save(); const g = ctx.createLinearGradient(0, Y0, 0, 1280); g.addColorStop(0, '#8aa0a2'); g.addColorStop(1, '#6a8184'); ctx.fillStyle = g; ctx.fillRect(0, Y0, 720, 1280 - Y0);
      ctx.fillStyle = '#dbe7e5'; ctx.fillRect(0, Y0 - 14, 720, 14); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(0, Y0 - 14, 720, 3); ctx.fillStyle = 'rgba(30,52,58,.35)'; ctx.fillRect(0, Y0, 720, 12);
      for (let i = -1; i < 4; i++) { const x = i * 520 - ox % 520; ctx.fillStyle = 'rgba(40,64,70,.45)'; ctx.fillRect(x, Y0 - 14, 7, 1280 - Y0 + 14); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(x + 7, Y0, 3, 1280 - Y0); }
      const IT = [[130, 'mug'], [380, 'doc'], [690, 'plant'], [930, 'doc'], [1180, 'mug'], [1380, 'plant']];
      for (const [p0, kd] of IT) { const x = ((p0 - ox) % PER + PER) % PER - 80; if (x > 760 || x < -90) continue; const y = Y0 - 14;
        if (kd === 'mug') { ctx.fillStyle = '#f6f1e6'; ctx.fillRect(x, y - 30, 26, 30); ctx.strokeStyle = '#1c2c34'; ctx.lineWidth = 2; ctx.strokeRect(x, y - 30, 26, 30); ctx.beginPath(); ctx.arc(x + 29, y - 17, 8, -1.5, 1.5); ctx.stroke(); }
        else if (kd === 'doc') { ctx.fillStyle = '#f7fbfa'; ctx.save(); ctx.translate(x + 30, y - 4); ctx.rotate(-.04); ctx.fillRect(-34, -8, 68, 8); ctx.restore(); ctx.fillStyle = '#8fbfd9'; ctx.fillRect(x + 4, y - 18, 40, 10); }
        else O.plant(ctx, x + 20, y, .55, 3); }
      const dg = ctx.createLinearGradient(0, Y0 + 12, 0, 1280); dg.addColorStop(0, 'rgba(20,36,42,.0)'); dg.addColorStop(1, 'rgba(20,36,42,.22)'); ctx.fillStyle = dg; ctx.fillRect(0, Y0 + 12, 720, 1280 - Y0 - 12); ctx.restore(); }
    ST.t = t; ST.shot = 5; ST.rig = rig; ST.cam = { cx, cy, z, nx: cxb };
  }


  /* ---------- S02-2  Natee smiles hello (N4 55.80-58.54); heads in the cubicles look up, then down ---------- */
  const bump = (a, b, t) => sst(a, a + .22, t) * (1 - sst(b - .3, b, t));
  function drawGreet(t) {
    ensure(); const k = pk(t, 55.47, 58.97), z = 1.45 * (1 + .06 * k), nx = 520, cx = 540, cy = 752;
    stripBG(cx, cy, z);
    const up = {}; for (const op of CA.strip.openings) { const j = op.i; up[op.i] = bump(56.5 + (j % 3) * .18, 57.55 + (j % 3) * .15, t); }
    O.drawPeople(ctx, CA.strip, t, { x0: cx - 260, x1: cx + 260, nx: null, up });
    windowLight(t, cx, cy);
    groundShadow(nx, SG, 84, .22);
    const e = sst(57.4, 58.4, t);   // the smile slips a little once nobody answers
    const st = nBase(t, Object.assign(N.POSE.standBreath(t), { dir: .55, E: 'forcedSmile', look: [lerpf(.25, .1, e), lerpf(-.05, .3, e)], blink: blinkK(t, 5) }));
    const mk = mouthKey(t, 'นที'); if (mk) st.mouth = mk;
    const rig = N.draw(ctx, nx, SG, 1, st);
    ctx.restore(); ST.t = t; ST.shot = 2; ST.rig = rig; ST.cam = { cx, cy, z };
  }

  /* ---------- S02-3  Ton / Fah / Oat look over and laugh softly; it stops when he gets close (end of B7) ---------- */
  const CL = [{ m: T, x: O.CLUSTER.cx[0], ex: 'smirk', ph: 0 }, { m: FH, x: O.CLUSTER.cx[1], ex: 'watchful', ph: 1.7 }, { m: OA, x: O.CLUSTER.cx[2], ex: 'smug', ph: 3.1 }];
  const STOP3 = 65.6;
  function seatedSt(c, t) {
    const laugh = c.m === FH ? .4 : 1, on = (1 - sst(STOP3, STOP3 + .35, t)) * sst(59.9, 60.6, t) * laugh, off = sst(STOP3 + .15, STOP3 + .7, t);
    const bob = on * (1.6 + 1.1 * Math.abs(Math.sin(t * 8.5 + c.ph)));
    const st = { t, fw: 1, hair: c.m === FH ? undefined : 'A', sit: 1, hipH: 80, lean: .03, fN: [58, -10], fF: [76, -10], hNr: [34, 90], hFr: [14, 92], dir: .22, bob,
      E: off > .5 ? 'neutral' : c.ex, look: off > .3 ? [.2, .75] : [-.45, .15], pitch: 3 * off, headTilt: (.07 * on) * Math.sin(t * 4.2 + c.ph) + .03 * (1 - off) , blink: blinkK(t, 3 + c.ph) };
    if (c.m === FH) { delete st.hair; st.lean = .02; }
    return st;
  }
  function drawWhisper(t) {
    ensure(); const k = pk(t, 58.97, 67.14), z = 1.0 * (.95 + .05 * k), cx = O.CLUSTER.cx[1], cy = 800;
    stripBG(cx, cy, z);
    O.drawPeople(ctx, CA.strip, t, { x0: cx - 400, x1: cx + 400, nx: null });
    for (const c of CL) { groundShadow(c.x, SG, 70, .16); c.rig = c.m.draw(ctx, c.x, SG, 1, seatedSt(c, t)); }
    ctx.drawImage(CA.island, 0, 0, O.SW, 1280);   // desks in front of them (prop layer, no clip)
    windowLight(t, cx, cy);
    ctx.restore(); ST.t = t; ST.shot = 3; ST.rig = CL[0].rig; ST.rigT = CL[1].rig; ST.rigO = CL[2].rig; ST.cam = { cx, cy, z };
  }

  /* ---------- S02-4  Ton walks up and shows the corner desk by the bin; Natee: "ขอบคุณครับ" ---------- */
  function drawPoint(t) {
    ensure(); const k = pk(t, 67.14, 72.11), z = 1.15 * (1 + .06 * k), cx = 2395 + 20 * k, cy = 768;
    stripBG(cx, cy, z);
    O.drawPeople(ctx, CA.strip, t, { x0: cx - 380, x1: cx + 380, nx: null });
    windowLight(t, cx, cy);
    const nx = 2340, w = pk(t, 67.14, 68.5), tx = lerpf(2070, 2200, w), arm = sst(68.6, 69.2, t) * (1 - sst(71.2, 71.8, t));
    // Natee: standing, listening, eyes following Ton's arm; "ขอบคุณครับ" (N5 71.00-71.75) he turns his head to Ton
    const toTon = sst(70.9, 71.2, t);
    groundShadow(nx, SG, 80, .22); groundShadow(tx, SG, 86, .22);
    const stN = nBase(t, Object.assign(N.POSE.standBreath(t), { dir: .5, E: t < 71.0 ? 'forcedSmile' : 'tiredPolite', look: [lerpf(.55, -.7, toTon), .05] , blink: blinkK(t, 5) }));
    const mk = mouthKey(t, 'นที'); if (mk) stN.mouth = mk;
    const rigN = N.draw(ctx, nx, SG, 1, stN);
    const walking = w < 1; const stT = Object.assign({ fw: 1, hair: 'A', E: 'fakeSmile', blink: blinkK(t, 9) },
      walking ? { walk: 1, ph: ((t - 67.14) * .9) % 1, stride: 28 * (1 - sst(68.1, 68.5, t)), lean: .02, dir: .6, look: [.5, 0] } : Object.assign(T.POSE.stand(t), { dir: .55, look: [.55, -.05], hN: [lerpf(-52, 100, arm), lerpf(-155, -238, arm)], handN: 'open' }));
    const mt = mouthKey(t, 'ต้น'); if (mt) stT.mouth = mt;
    const rigT = T.draw(ctx, tx, SG, 1, stT);
    ctx.restore(); ST.t = t; ST.shot = 4; ST.rig = rigN; ST.rigT = rigT; ST.cam = { cx, cy, z, tx };
  }

  /* ---------- S02-6  sits at the corner desk, puts the badge down, looks at the bin (I2 80.00-82.19, mouth closed) ---------- */
  function badge(c, x, y, rot, a) {   // employee badge on its lanyard: photo placeholder + text placeholder lines ([ข้อความบัตรพนักงาน] = strokes only, no text)
    c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = a == null ? 1 : a; c.lineWidth = 2; c.strokeStyle = O.OL; c.fillStyle = '#f7fbfa'; O.rr(c, -15, -22, 30, 44, 3); c.fill(); c.stroke();
    c.fillStyle = '#9fb7c0'; c.fillRect(-9, -14, 18, 16); c.strokeStyle = 'rgba(60,80,86,.7)'; c.lineWidth = 1.6; for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(-9, 8 + j * 5); c.lineTo(j === 2 ? 1 : 9, 8 + j * 5); c.stroke(); }
    c.fillStyle = '#2f77b0'; c.fillRect(-15, -22, 30, 5); c.restore();
  }
  function drawSit(t) {
    ensure(); const k = pk(t, 79.63, 82.55), z = 1.35 * (1 + .06 * k), NX = O.NATEE_ZONE.nx, cx = NX + 60, cy = 790 - 10 * k;
    stripBG(cx, cy, z);
    O.drawPeople(ctx, CA.strip, t, { x0: cx - 300, x1: cx + 300, nx: null });
    windowLight(t, cx, cy);
    groundShadow(NX + 30, SG, 150, .2);
    const sit = sst(79.7, 80.5, t), place = sst(80.45, 81.2, t), look = sst(81.2, 82.0, t);
    const base = N.POSE.sitChair(t);
    const st = nBase(t, Object.assign(base, { dir: .5, sit: sit, hipH: lerpf(163, 80, sit), props: { F: [NP.chair(), NP.desk(), NP.laptop()] }, E: look > .3 ? 'sadStill' : 'tiredPolite', look: [lerpf(.55, -.85, look), lerpf(.1, .55, look)], pitch: 3 * look, headFwd: 1.5 * look, blink: blinkK(t, 5) }));
    const rig = N.draw(ctx, NX, SG, 1, st);
    // badge: leaves the hand, comes to rest on the desk (desk top y = SG - 142)
    const wr = rig.wrN ? [NX + rig.wrN[0], SG + rig.wrN[1]] : [NX + 60, SG - 150], rest = [NX + 128, SG - 142 - 6];
    const bx = lerpf(wr[0] + 10, rest[0], place), by = lerpf(wr[1] + 4, rest[1], place) - Math.sin(place * Math.PI) * 14;
    if (t > 79.9) badge(ctx, bx, by, lerpf(.3, -.08, place), 1);
    ctx.restore(); ST.t = t; ST.shot = 6; ST.rig = rig; ST.cam = { cx, cy, z };
  }

  /* ---------- S02-7  wide, high 3/4 angle: Natee small in the corner of the maze (B9 82.91-91.06, quiet to 93.00) ---------- */
  const QS = new URLSearchParams(location.search), CACHE_CHARS = QS.get('cache') === '1';   // decision 5: sprite cache for static characters ONLY after measuring; default = live
  const SPR = {};
  function cachedChar(key, mod, x, y, S, st) {   // pre-rendered at k = RS x 1.3 (crisp at the 5 % push-in); rebuilt per variant key
    let e = SPR[key + '@' + RS];
    if (!e) { const k = RS * 1.3, w = 360, h = 420, cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k); const c = cv.getContext('2d'); c.scale(k, k); mod.draw(c, w / 2, h - 40, S, st); e = SPR[key + '@' + RS] = { cv, w, h }; }
    ctx.drawImage(e.cv, x - e.w / 2, y - (e.h - 40), e.w, e.h);
  }
  const TRIO = [{ m: T, j: 0, ex: 'neutral' }, { m: FH, j: 1, ex: 'neutral' }, { m: OA, j: 2, ex: 'neutral' }];
  function trioSt(c, t, amp) {
    const beat = O.typeBeat(20 + c.j, t) * amp;
    return { t: 0, fw: 1, hair: c.m === FH ? undefined : 'A', sit: 1, hipH: 80, lean: .05, fN: [58, -10], fF: [76, -10], dir: .3, hNr: [34, 90], hFr: [14, 92], E: 'neutral', look: [.1, .6], pitch: 2 + beat * 1.5, headFwd: beat, blink: 0 };
  }
  function drawWide(t) {
    ensure(); const k = pk(t, 82.55, 93.00), z = 1 + .05 * k, cx = 360 + 17 * k, cy = 640 + 30 * k, M = O.MAP;
    begin(cx, cy, z); ctx.drawImage(CA.map.c, 0, 0, 720, 1280);
    ctx.__t = t; const resume = 83.2;
    CA.map.people.forEach((p, i) => { if (!p.on) return; const amp = O.typingAmp(i, t, null, resume), beat = O.typeBeat(i, t) * amp; O.miniPerson(ctx, p.x, p.y, .62, amp, beat, p.seed, 0); });
    // a staff silhouette walks the main aisle (one per 9 s): cheap sprite-like silhouette
    { const u = ((t - 84.0) % 11) / 11; if (t > 84.0) { const wy = lerpf(msyOf(120), msyOf(1180), u); ctx.save(); ctx.globalAlpha = .9; walkerSil(ctx, 360, wy, .36 * (.55 + .6 * u), t); ctx.restore(); } }
    const S = .42; let lc = 0;
    // the three of them, seated at the island (live by default; ?cache=1 uses pre-rendered sprites per variant)
    TRIO.forEach((c, i) => { const x = M.island.xs[i], y = O.msy(3 * M.pitch + 30 + 96, 12), amp = O.typingAmp(30 + i, t, null, resume + .2), b = O.typeBeat(20 + i, t) * amp > .5 ? 1 : 0, st = trioSt(c, t, amp);
      if (CACHE_CHARS) cachedChar('trio' + i + 'b' + b, c.m, x, y, S, trioSt(c, 0, 0)); else c.m.draw(ctx, x, y, S, st); });
    // Natee: seated at the corner desk, typing slowly; live
    const NXm = 556, NYm = O.msy(6 * M.pitch + 30 + 98, 12), tr = (t - 82.55) * 1.7;
    const base = N.POSE.typing(t), stN = nBase(t, Object.assign(base, { dir: .5, props: { F: [NP.chair(), NP.desk(), NP.laptop()] }, E: 'tiredPolite', look: [.7, .55], hN: [52, -154 + Math.max(0, Math.sin(tr * 6.28)) * 3], hF: [72, -154 + Math.max(0, Math.sin(tr * 6.28 + 2)) * 3], handN: 'type', handF: 'type', blink: blinkK(t, 5) }));
    ctx.save(); ctx.fillStyle = 'rgba(30,55,62,.22)'; ctx.beginPath(); ctx.ellipse(NXm + 30 * S, NYm + 4, 62 * S, 9 * S, 0, 0, 6.3); ctx.fill(); ctx.restore();
    const rig = N.draw(ctx, NXm, NYm, S, stN);
    dust(t, 22, 40, 300, 640, 800, .22, 77);
    ctx.restore(); ST.t = t; ST.shot = 7; ST.rig = rig; ST.cam = { cx, cy, z, cache: CACHE_CHARS };
  }
  const msyOf = v => O.msy(v, 0);

  const DRAW = { door: drawDoorShot, greet: drawGreet, whisper: drawWhisper, point: drawPoint, squeeze: drawSqueeze, sit: drawSit, wide: drawWide };
  const missing = (t) => { ctx.fillStyle = '#123'; ctx.fillRect(0, 0, W, H); };
  function draw(t, i) { (DRAW[SHOTS_T[i][2]] || missing)(t); }
  return { draw, SHOTS_T, ST, H: { N, NP, T, OA, FH, O, begin, pk, cl, lerpf, sst, hh, nBase, blinkK, groundShadow, mouthKey, dust, stripBG, windowLight, CA, ensure, seatedSt, CL, badge, SG } };
})();
window.S02E2 = S02E2;
