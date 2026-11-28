/* =====================================================================
   NO WAY BUT UP EP.02 — S08 "ข้อความตอนกลางคืน" · TEST-FRAME STAGE (s08_test_1). Whole scene code is here, but only the approved test frames are rendered.
   Card: ep02/s08/S08_SCENE_PLAN_CARD.md (approved 27 Nov; decisions in section 11). Timing: ep02/s08/S08_SHOT_TIMING_v2.md (cue_table after the line_start change).
   Character: locked NATEE6B (v6b) + NATEE_PROPS6B, drawn as-is, ONE N.draw per frame in every shot except shot 1, where he is a flat back-lit silhouette
   drawn here (v6b has no back view; approved option A). The big wall shadow is a silhouette built from the N.rig joints at 1/4 resolution (technique 1).
   Mouths: closed throughout (inner voice + narration only, no spoken cue in S08). No clip rect is ever applied to the character (S01 lesson); the only clip is the
   wall-shadow layer (stops at the skirting). Engine helpers only (W, H, RS, ctx, camera, clamp, lerp, ss, hash, FONT), used lazily (they do not exist at load).
   On-screen text: phone chat (real text from the storyboard patch), second typing = [พิมพ์ครั้งที่ 2], wall notes: goals 3/4/5 readable (approved text), others strokes only; end-card 'EP.03 — ยังไม่พอ' (approved text).
   Layers cached in offscreen canvases (k = 2 x RS): ROOM 'night', NOTES (wall of old notes), glow sprite. Per frame: Natee, shadow (1/4 res), phone/laptop, fan, light, dust.
   ===================================================================== */
const S08E2 = (() => {
  const N = window.NATEE6B;
  const GY = 1000, S = 1.3, OL = '#1c2232';
  const DOOR = { x0: 24, x1: 128, y0: 430 }, WIN = { x0: 640, x1: 860, y0: 250, y1: 560 }, BED = { x0: 335, x1: 565 }, BT = GY - 78;
  const NB_X = 205, BOX_PLACE = { N: [44, -150], F: [76, -150] };
  const R_PLACE = N.rig({ t: 100.6, fw: 1, dir: .5, fN: [-8, -10], fF: [9, -10], lean: .18, hN: BOX_PLACE.N, hF: BOX_PLACE.F, hair: 'A' });   // EP.01 cabinet derivation (as S01)
  const CAB_TOP = GY + Math.min(R_PLACE.wrN[1], R_PLACE.wrF[1]) * S, BOX_CX = NB_X + (R_PLACE.wrN[0] + R_PLACE.wrF[0]) / 2 * S, CAB = { x0: BOX_CX - 62, x1: BOX_CX + 62 };
  const NX = 500, HIP = 68;   // hip x on the bed (world), hip height above the floor (rig units)
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const blinkK = (t, seed) => { const per = 3.2 + hash(seed) * 1.5, ph = (t + hash(seed * 7.1) * per) % per; return ph < .07 ? ph / .07 : ph < .15 ? 1 - (ph - .07) / .08 : 0; };
  const layer = (w, h, k, fn) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const x = c.getContext('2d'); x.scale(k, k); x.lineJoin = 'round'; x.lineCap = 'round'; fn(x); return c; };
  const stN = (t, extra) => Object.assign({ t, fw: 1, dir: 0, fN: [-8, -10], fF: [9, -10], lean: 0, hair: 'A', hNr: [-4, 98], hFr: [3, 98] }, extra || {});
  const sitSt = (t, x) => stN(t, Object.assign({ sit: 1, hipH: HIP, lean: .04, fN: [58, -10], fF: [76, -10], dir: .55, hNr: [34, 90], hFr: [14, 92] }, x || {}));
  const nowE = N.EXPR;
  const L2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const nExpr = (t, L) => { let i = 0; while (i + 1 < L.length && t >= L[i + 1][0]) i++; const cur = L[i][1], prev = i ? L[i - 1][1] : cur, k = i ? ss(L[i][0], L[i][0] + (L[i][2] || .5), t) : 1;
    return k >= 1 ? (nowE[cur] ? cur : 'neutral') : N.exprMix(nowE[prev] || nowE.neutral, nowE[cur] || nowE.neutral, k); };
  const setCam = (cx, cy, z) => { camera.x = cx; camera.y = cy; camera.zoom = z; camera.rotation = 0; camera.sx = 0; camera.sy = 0; };
  const begin = (cx, cy, z) => { setCam(cx, cy, z); ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy); };
  const pk = (t, t0, t1) => { const u = clamp((t - t0) / (t1 - t0)); return u * u * (3 - 2 * u); };
  const W2 = (p) => [NX + p[0] * S, GY + p[1] * S];                  // rig point -> world (Natee drawn at NX, GY, scale S)
  const T0 = 320.00;
  const SHOTS_T = [   // [t0, t1, key]  (absolute episode seconds; ep02/s08/S08_SHOT_TIMING_v2.md)
    [320.00, 326.10, 'back'], [326.10, 327.44, 'ping'], [327.44, 332.26, 'type'], [332.26, 337.30, 'send'], [337.30, 339.82, 'down'], [339.82, 343.64, 'look'],
    [343.64, 347.84, 'turn'], [347.84, 355.00, 'work'], [355.00, 362.80, 'wide'], [362.80, 366.00, 'card']];
  const ST = (window.S08E2_STATE = {});
  const CH = { blue: '122,168,236', amber: '214,152,72' };

  /* ---------- glow sprite (cached radial) ---------- */
  let GLOW = null;
  const glow = (cx, cy, r, a, rgb) => {   // additive blue (or given colour) light, sprite cached once
    if (!GLOW) { GLOW = {}; }
    const key = rgb || CH.blue; if (!GLOW[key]) GLOW[key] = layer(256, 256, 1, x => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, `rgba(${key},1)`); g.addColorStop(.35, `rgba(${key},.42)`); g.addColorStop(1, `rgba(${key},0)`); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp(a, 0, 1); ctx.drawImage(GLOW[key], cx - r, cy - r, r * 2, r * 2); ctx.restore();
  };

  /* ---------- room: EP.01 rented room, mode 'night' 02:10 (geometry = buildBG of ep01/build/src/s06_s08.js, copied; palette dark; street-lamp amber through the window) ---------- */
  const RM = { rs: 0, c: null, notes: null, x0: -120, y0: -80, w: 1120, h: 1500, k: 2 };
  function buildRoom() {
    const k = RM.k * RS, c = document.createElement('canvas'); c.width = Math.ceil(RM.w * k); c.height = Math.ceil(RM.h * k);
    const x = c.getContext('2d'); x.scale(k, k); x.translate(-RM.x0, -RM.y0); x.lineJoin = 'round'; x.lineCap = 'round';
    const X0 = RM.x0, X1 = RM.x0 + RM.w;
    let g = x.createLinearGradient(0, -80, 0, GY); g.addColorStop(0, '#2b3141'); g.addColorStop(.7, '#262c3a'); g.addColorStop(1, '#222836');
    x.fillStyle = g; x.fillRect(X0, RM.y0, RM.w, GY - RM.y0);
    // street-lamp amber leaking through the window onto the wall (faint)
    g = x.createRadialGradient((WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, 30, (WIN.x0 + WIN.x1) / 2, 420, 520);
    g.addColorStop(0, 'rgba(214,152,72,.20)'); g.addColorStop(1, 'rgba(214,152,72,0)'); x.fillStyle = g; x.fillRect(X0, RM.y0, RM.w, GY - RM.y0);
    x.fillStyle = 'rgba(10,12,20,.12)'; for (const [ex, ey, rx, ry] of [[190, 230, 60, 26], [470, 170, 80, 22], [930, 300, 50, 40]]) { x.beginPath(); x.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = '#24222a'; x.fillRect(X0, GY - 16, RM.w, 16);
    g = x.createLinearGradient(0, GY, 0, RM.y0 + RM.h); g.addColorStop(0, '#2a2429'); g.addColorStop(1, '#1d191e'); x.fillStyle = g; x.fillRect(X0, GY, RM.w, RM.y0 + RM.h - GY);
    x.strokeStyle = 'rgba(10,8,12,.45)'; x.lineWidth = 2; for (let py = GY + 26, i = 0; py < RM.y0 + RM.h; py += 30 + i * 9, i++) { x.beginPath(); x.moveTo(X0, py); x.lineTo(X1, py); x.stroke(); }
    x.fillStyle = 'rgba(214,152,72,.10)'; x.beginPath(); x.moveTo(WIN.x0 - 40, GY + 20); x.lineTo(WIN.x1 - 40, GY + 20); x.lineTo(WIN.x1 - 160, GY + 210); x.lineTo(WIN.x0 - 200, GY + 210); x.closePath(); x.fill();   // lamp light on the floor
    const d = DOOR; g = x.createLinearGradient(d.x0, d.y0, d.x1, d.y0); g.addColorStop(0, '#0b0a09'); g.addColorStop(1, '#14120f'); x.fillStyle = g; x.fillRect(d.x0, d.y0, d.x1 - d.x0, GY - 16 - d.y0);
    x.strokeStyle = '#38332d'; x.lineWidth = 12; x.beginPath(); x.moveTo(d.x0 - 6, GY - 16); x.lineTo(d.x0 - 6, d.y0 - 6); x.lineTo(d.x1 + 6, d.y0 - 6); x.lineTo(d.x1 + 6, GY - 16); x.stroke();
    x.fillStyle = '#4a3f36'; x.strokeStyle = OL; x.lineWidth = 2.6; rr(x, CAB.x0, CAB_TOP, CAB.x1 - CAB.x0, 10, 2); x.fill(); x.stroke();
    x.fillStyle = '#3d342c'; rr(x, CAB.x0 + 6, CAB_TOP + 10, CAB.x1 - CAB.x0 - 12, GY - CAB_TOP - 12, 2); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(10,14,24,.6)'; x.lineWidth = 2; x.beginPath(); x.moveTo((CAB.x0 + CAB.x1) / 2, CAB_TOP + 16); x.lineTo((CAB.x0 + CAB.x1) / 2, GY - 8); x.stroke();
    x.fillStyle = '#8c8578'; for (const kx of [-8, 8]) { x.beginPath(); x.arc((CAB.x0 + CAB.x1) / 2 + kx, CAB_TOP + 60, 3, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = '#3a2f27'; x.strokeStyle = OL; x.lineWidth = 2.6; rr(x, BED.x0 - 8, BT - 70, 16, GY - BT + 70, 3); x.fill(); x.stroke();
    rr(x, BED.x0, BT + 22, BED.x1 - BED.x0, GY - BT - 22, 3); x.fill(); x.stroke();
    x.fillStyle = '#4a4d57'; rr(x, BED.x0 + 4, BT, BED.x1 - BED.x0 - 8, 26, 6); x.fill(); x.stroke();
    x.fillStyle = '#6a6c74'; rr(x, BED.x0 + 12, BT - 16, 62, 20, 9); x.fill(); x.stroke();
    x.fillStyle = '#3f4754'; rr(x, BED.x1 - 78, BT - 8, 70, 12, 4); x.fill(); x.stroke();
    // window: night sky, dark blocks, a few lit windows, lamp glow low-left
    g = x.createLinearGradient(0, WIN.y0, 0, WIN.y1); g.addColorStop(0, '#1b2036'); g.addColorStop(1, '#2a2f44');
    x.fillStyle = g; x.fillRect(WIN.x0, WIN.y0, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0);
    x.fillStyle = '#0f121d'; for (const [bx, bw, bh] of [[WIN.x0 + 6, 60, 120], [WIN.x0 + 72, 48, 170], [WIN.x0 + 126, 52, 96], [WIN.x0 + 184, 34, 140]]) x.fillRect(bx, WIN.y1 - bh, bw, bh);
    x.fillStyle = 'rgba(214,152,72,.75)'; for (const [bx, by] of [[WIN.x0 + 22, WIN.y1 - 70], [WIN.x0 + 86, WIN.y1 - 120], [WIN.x0 + 138, WIN.y1 - 60]]) x.fillRect(bx, by, 7, 9);
    g = x.createRadialGradient(WIN.x0 + 20, WIN.y1 - 10, 4, WIN.x0 + 20, WIN.y1 - 10, 120); g.addColorStop(0, 'rgba(214,152,72,.45)'); g.addColorStop(1, 'rgba(214,152,72,0)'); x.fillStyle = g; x.fillRect(WIN.x0, WIN.y0, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0);
    x.strokeStyle = '#3a352f'; x.lineWidth = 12; x.strokeRect(WIN.x0, WIN.y0, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0);
    x.lineWidth = 7; x.beginPath(); x.moveTo((WIN.x0 + WIN.x1) / 2, WIN.y0); x.lineTo((WIN.x0 + WIN.x1) / 2, WIN.y1); x.stroke();
    x.fillStyle = '#403a33'; x.fillRect(WIN.x0 - 14, WIN.y1 + 4, WIN.x1 - WIN.x0 + 28, 10);
    x.fillStyle = 'rgba(6,5,8,.38)'; for (const [cx, rx] of [[(BED.x0 + BED.x1) / 2, (BED.x1 - BED.x0) / 2 + 14], [(CAB.x0 + CAB.x1) / 2, 70]]) { x.beginPath(); x.ellipse(cx, GY + 5, rx, 9, 0, 0, Math.PI * 2); x.fill(); }
    RM.c = c;
    // wall of old notes: ~100 slips, tape, scribble lines (no labels); 3 hero notes (goals 3/4/5) with readable text
    RM.notes = layer(RM.w, RM.h, k, x => {
      x.translate(-RM.x0, -RM.y0);
      const PAP = ['#6b6849', '#66634f', '#6d6858', '#566259', '#6b564a'], no = (px, py, w, h) => !(px + w > WIN.x0 - 26 && px < WIN.x1 + 26 && py + h > WIN.y0 - 26 && py < WIN.y1 + 40) && !(px + w > DOOR.x0 - 10 && px < DOOR.x1 + 10 && py + h > DOOR.y0 - 20) && !(py + h > CAB_TOP - 8 && px + w > CAB.x0 - 10 && px < CAB.x1 + 10) && !(py + h > BT - 80 && px + w > BED.x0 - 20 && px < BED.x1 + 10);
      let n = 0, lab = 0;
      for (let row = 0; row < 15; row++) for (let col = 0; col < 24; col++) {
        const i = row * 24 + col; if (hash(i * 3.17) > .66) continue;
        const w = 34 + hash(i * 1.9) * 16, h = 40 + hash(i * 2.7) * 16, px = -50 + col * 48 + (hash(i * 5.1) - .5) * 20, py = 6 + row * 54 + (hash(i * 6.3) - .5) * 18;
        if (px < RM.x0 + 20 || px + w > RM.x0 + RM.w - 20 || py + h > GY - 30 || !no(px, py, w, h)) continue;
        x.save(); x.translate(px + w / 2, py + h / 2); x.rotate((hash(i * 8.3) - .5) * .34); x.fillStyle = PAP[(i * 7) % PAP.length]; x.strokeStyle = 'rgba(14,16,26,.6)'; x.lineWidth = 1.4;
        x.beginPath(); x.moveTo(-w / 2, -h / 2); x.lineTo(w / 2, -h / 2); x.lineTo(w / 2, h / 2 - 7 * hash(i * 9)); x.lineTo(w / 2 - 8 - 6 * hash(i), h / 2); x.lineTo(-w / 2, h / 2); x.closePath(); x.fill(); x.stroke();   // curled lower corner
        x.fillStyle = 'rgba(205,200,170,.55)'; x.fillRect(-9, -h / 2 - 3, 18, 7);   // tape
        x.strokeStyle = 'rgba(20,20,26,.5)'; x.lineWidth = 1.1;
        if (lab < 12 && hash(i * 4.4) > .55) { lab++; for (const yy of [-6, 2, 10]) { x.beginPath(); x.moveTo(-w / 2 + 6, yy); x.lineTo(w / 2 - 8 - hash(i + yy) * 8, yy); x.stroke(); } }
        else for (let ln = 0, nl = 3 + (i % 3); ln < nl; ln++) { const yy = -h / 2 + 12 + ln * 7.5; x.beginPath(); x.moveTo(-w / 2 + 6, yy); x.lineTo(w / 2 - 6 - hash(i * 2 + ln) * 14, yy); x.stroke(); }
        x.restore(); n++;
      }
      // three readable hero notes (approved texts: old goals 3/4/5), pinned over the dense wall; every other note is strokes only (no label)
      const HERO = [{ x: 316, y: 400, w: 176, h: 124, r: -.05, L: ['เลิกกิน', 'บะหมี่สำเร็จรูป', 'ทุกวัน'] },
                    { x: 474, y: 390, w: 176, h: 108, r: .045, L: ['ไม่ต้องให้ใคร', 'มาดูถูกอีก'] },
                    { x: 392, y: 548, w: 176, h: 108, r: -.03, L: ['ทำให้พ่อแม่', 'ภูมิใจ'] }];
      for (const o of HERO) {
        x.save(); x.translate(o.x, o.y); x.rotate(o.r); x.fillStyle = '#8a8458'; x.strokeStyle = 'rgba(14,16,26,.7)'; x.lineWidth = 2;
        x.beginPath(); x.moveTo(-o.w / 2, -o.h / 2); x.lineTo(o.w / 2, -o.h / 2); x.lineTo(o.w / 2, o.h / 2 - 9); x.lineTo(o.w / 2 - 14, o.h / 2); x.lineTo(-o.w / 2, o.h / 2); x.closePath(); x.fill(); x.stroke();
        x.fillStyle = 'rgba(205,200,170,.6)'; x.fillRect(-14, -o.h / 2 - 5, 28, 11);   // tape
        x.fillStyle = 'rgba(22,20,18,.92)'; x.font = `700 25px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle';
        const lh = 30, y0 = -(o.L.length - 1) * lh / 2 + 2; o.L.forEach((ln, i) => x.fillText(ln, 0, y0 + i * lh));
        x.restore();
      }
    });
    RM.rs = RS;
  }
  function drawRoom() {
    if (RM.rs !== RS || !RM.c) buildRoom(); ctx.drawImage(RM.c, RM.x0, RM.y0, RM.w, RM.h); ctx.drawImage(RM.notes, RM.x0, RM.y0, RM.w, RM.h);
    // ceiling above the wall (only the wide shot 8 sees it): graded, with a cornice; cheap (2 fills)
    const g = ctx.createLinearGradient(0, RM.y0 - 760, 0, RM.y0); g.addColorStop(0, '#0d1018'); g.addColorStop(1, '#1b2030'); ctx.fillStyle = g; ctx.fillRect(RM.x0, RM.y0 - 760, RM.w, 760);
    ctx.fillStyle = '#2a3040'; ctx.fillRect(RM.x0, RM.y0 - 12, RM.w, 12); ctx.fillStyle = 'rgba(214,152,72,.10)'; ctx.fillRect(RM.x0 + 560, RM.y0 - 12, 360, 12);
  }

  /* ---------- wall shadow of Natee: silhouette from N.rig joints at 1/4 resolution, scaled away from a point light (technique 1) ---------- */
  let SHC = null; const SH_Y0 = -840, SH_H = 1840;   // the shadow canvas also covers the ceiling (shot 8: the shadow runs over the ceiling and out of the top of the frame)
  function wallShadow(rig, dx, dy, alpha) {   // Natee's own shadow, scale 1.0, same seated pose, shifted up/back from him (laptop light), soft and translucent
    const Lw = [0, 0], mx = 1, my = 1;
    if (!SHC) { SHC = document.createElement('canvas'); SHC.width = Math.ceil(RM.w / 4); SHC.height = Math.ceil(SH_H / 4); }
    const c = SHC.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, SHC.width, SHC.height);
    c.setTransform(.25 * mx, 0, 0, .25 * my, (dx - RM.x0) * .25, (dy - SH_Y0) * .25);
    c.fillStyle = c.strokeStyle = '#04060c'; c.lineCap = c.lineJoin = 'round';
    const P = W2, seg = (a, b, w) => { const A = P(a), B = P(b); c.lineWidth = w * S; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke(); };
    const hd = P(rig.head); c.beginPath(); c.ellipse(hd[0], hd[1], 24 * S, 28 * S, 0, 0, 6.3); c.fill();
    for (const k of ['anN', 'anF']) { const f = P(rig[k]); c.beginPath(); c.ellipse(f[0] + 8 * S, f[1] + 3 * S, 14 * S, 5 * S, 0, 0, 6.3); c.fill(); }   // feet
    seg(rig.neck, rig.head, 15); seg(rig.neck, rig.hip, 48);
    seg(rig.shN, rig.elN, 15); seg(rig.elN, rig.wrN, 13); seg(rig.shF, rig.elF, 14); seg(rig.elF, rig.wrF, 12);
    seg(rig.hpN, rig.knN, 22); seg(rig.knN, rig.anN, 17); seg(rig.hpF, rig.knF, 21); seg(rig.knF, rig.anF, 16);
    ctx.save(); ctx.beginPath(); ctx.rect(RM.x0, RM.y0, RM.w, GY - 16 - RM.y0); if (!ST.noclip) ctx.clip();   // the shadow lives on the wall only (stops at the skirting); never applied to the character
    ctx.imageSmoothingEnabled = true; ctx.globalAlpha = alpha * .6; ctx.drawImage(SHC, RM.x0, SH_Y0, RM.w, SH_H);
    ctx.globalAlpha = alpha * .25; for (const o of [[-5, -4], [5, 4], [-5, 4], [5, -4]]) ctx.drawImage(SHC, RM.x0 + o[0], SH_Y0 + o[1], RM.w, SH_H);   // soft edge
    ctx.restore();
  }

  const RIGK = ['hip', 'neck', 'head', 'shN', 'shF', 'hpN', 'hpF', 'knN', 'knF', 'anN', 'anF', 'elN', 'elF', 'wrN', 'wrF'];
  const lerpRig = (a, b, k) => { const o = {}; for (const key of RIGK) o[key] = L2(a[key], b[key], k); return o; };
  const standRig = t => N.rig(stN(t, { dir: .55, fN: [-14, -10], fF: [16, -10], hNr: [-24, 96], hFr: [30, 96], lean: 0, hair: 'A' }));   // standing pose with arms and legs apart: the shadow reads as a person standing up
  /* ---------- small props: fan, cold coffee, phone (chat UI), laptop (side view, opening lid) ---------- */
  function fan(t) {
    const fx = (CAB.x0 + CAB.x1) / 2 - 18, fy = CAB_TOP - 6;
    ctx.save(); ctx.translate(fx, fy); ctx.scale(S, S); ctx.lineJoin = 'round'; ctx.lineWidth = 1.8; ctx.strokeStyle = OL;
    ctx.fillStyle = '#4b4d55'; rr(ctx, -14, -3, 28, 5, 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#4b4d55'; ctx.fillRect(-2, -26, 4, 24);                                   // base + neck
    ctx.fillStyle = 'rgba(70,74,84,.55)'; ctx.beginPath(); ctx.arc(0, -42, 22, 0, 6.3); ctx.fill(); ctx.stroke();                                                                  // guard
    ctx.save(); ctx.translate(0, -42); ctx.rotate(t * 5.6); ctx.fillStyle = 'rgba(150,156,170,.8)'; for (let b = 0; b < 4; b++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.ellipse(0, -10, 4.6, 10, 0, 0, 6.3); ctx.fill(); } ctx.restore();   // blades (slow, 0.9 rev/s)
    ctx.fillStyle = '#2f3138'; ctx.beginPath(); ctx.arc(0, -42, 3.4, 0, 6.3); ctx.fill(); ctx.restore();
  }
  function cup() {
    const cx = (CAB.x0 + CAB.x1) / 2 + 30, cy = CAB_TOP - 1;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(S, S); ctx.lineJoin = 'round'; ctx.lineWidth = 1.8; ctx.strokeStyle = OL; ctx.fillStyle = '#c9c4b8'; ctx.beginPath(); ctx.moveTo(-8, -17); ctx.lineTo(8, -17); ctx.lineTo(6, 0); ctx.lineTo(-6, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3a2a22'; ctx.fillRect(-7, -16, 14, 3); ctx.restore();
  }
  const CHARS = (s) => s;   // text is cut by clusters in the timelines below, never char by char (Thai combining marks)
  function typed(arr, k) { let o = ''; for (let i = 0; i < k; i++) o += arr[i]; return o; }
  const T3 = ['ดี', 'มา', 'ก'], T3B = ['ไม่', 'ไห', 'ว', 'แล้', 'ว'], T4 = ['ปก', 'ติ', 'ดี', ' ', 'ขอ', 'บ', 'คุ', 'ณ', 'นะ'];
  function text3(r) {   // r = seconds into shot 3
    if (r < .3) return ''; if (r < 1.2) return typed(T3, Math.min(3, 1 + Math.floor((r - .3) / .3))); if (r < 1.7) return 'ดีมาก';
    if (r < 2.3) return typed(T3, 3 - Math.min(3, Math.floor((r - 1.7) / .2) + 1)); if (r < 2.6) return '';
    if (r < 3.6) return typed(T3B, Math.min(5, 1 + Math.floor((r - 2.6) / .2))); if (r < 4.25) return 'ไม่ไหวแล้ว';   // second draft stays ~0.65 s so it can be read
    if (r < 4.8) return typed(T3B, 5 - Math.min(5, Math.floor((r - 4.25) / .1) + 1)); return '';
  }
  function text4(r) { if (r < .8) return ''; if (r < 3.4) return typed(T4, Math.min(9, 1 + Math.floor((r - .8) / .29))); return 'ปกติดี ขอบคุณนะ'; }
  // phone, drawn in its own units (about 52 x 98), centre at the origin; msgs: mina bubble always (after the ping), input text, sent bubble slides up at sent=0..1
  function phoneUI(c, a) {
    const w = 52, h = 98, sc = a.on;   // screen light 0..1
    c.save(); c.lineJoin = 'round'; c.lineWidth = 2; c.strokeStyle = OL; c.fillStyle = '#0d1017'; rr(c, -w / 2, -h / 2, w, h, 7); c.fill(); c.stroke();
    if (a.back) { c.fillStyle = '#171b25'; rr(c, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 5); c.fill(); c.fillStyle = '#0a0c11'; c.beginPath(); c.arc(-w / 2 + 12, -h / 2 + 12, 4.5, 0, 6.3); c.fill(); c.restore(); return; }
    c.save(); rr(c, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 5); c.clip();
    c.fillStyle = `rgb(${Math.round(18 + 8 * sc)},${Math.round(22 + 12 * sc)},${Math.round(32 + 18 * sc)})`; c.fillRect(-w / 2, -h / 2, w, h);
    c.fillStyle = '#232b3c'; c.fillRect(-w / 2, -h / 2 + 3, w, 14);                           // header
    c.fillStyle = '#5a6578'; c.beginPath(); c.arc(-w / 2 + 11, -h / 2 + 10, 4.6, 0, 6.3); c.fill();     // avatar: plain circle silhouette
    c.fillStyle = '#9aa6bd'; c.beginPath(); c.arc(-w / 2 + 11, -h / 2 + 8.6, 1.7, 0, 6.3); c.fill(); c.beginPath(); c.ellipse(-w / 2 + 11, -h / 2 + 12.8, 3, 2, 0, Math.PI, 0); c.fill();
    c.fillStyle = '#6b7690'; rr(c, -w / 2 + 19, -h / 2 + 8, 16, 3, 1.5); c.fill();               // name bar placeholder
    c.font = `600 7px ${FONT}`; c.textBaseline = 'middle';
    if (a.mina) { c.fillStyle = '#2f384c'; rr(c, -w / 2 + 5, -h / 2 + 22, 33, 11, 4); c.fill(); c.fillStyle = '#e8edf7'; c.textAlign = 'left'; c.fillText('วันนี้เป็นไงบ้าง', -w / 2 + 8, -h / 2 + 27.8); }
    if (a.sent > 0) { const k = a.sent, yy = lerp(h / 2 - 22, -h / 2 + 38, k); c.fillStyle = '#3d6fb8'; rr(c, w / 2 - 47, yy, 42, 11, 4); c.fill(); c.fillStyle = '#f3f7ff'; c.textAlign = 'left'; c.font = `600 6.2px ${FONT}`; c.fillText('ปกติดี ขอบคุณนะ', w / 2 - 44, yy + 5.8); }
    c.fillStyle = '#232b3c'; rr(c, -w / 2 + 4, h / 2 - 17, w - 8, 12, 5); c.fill();                  // input bar
    if (a.text) { c.fillStyle = '#eef2fa'; c.textAlign = 'left'; c.font = `600 6px ${FONT}`; c.fillText(a.text, -w / 2 + 8, h / 2 - 10.6); }
    if (a.caret) { const m = c.measureText(a.text || '').width; c.fillStyle = '#9ec3ff'; c.fillRect(-w / 2 + 8.5 + m, h / 2 - 14.5, .9, 7.4); }
    c.fillStyle = '#3d6fb8'; c.beginPath(); c.arc(w / 2 - 9, h / 2 - 11, 4, 0, 6.3); c.fill();
    c.restore(); c.restore();
  }
  function laptop(c, open) {   // side view, facing right: slim base slab on the lap (keyboard deck), DARK lid hinged at the back (left end) that lifts off the flat base; the screen light leaves the lid's front face toward him
    c.save(); c.lineJoin = 'round'; c.lineWidth = 1.8; c.strokeStyle = OL;
    c.fillStyle = '#6a7388'; rr(c, 0, -5.5, 80, 5.5, 1.5); c.fill(); c.stroke();                       // base (lighter aluminium)
    c.fillStyle = '#2b3040'; c.fillRect(8, -6.6, 62, 1.6);                                              // keyboard deck strip
    if (open > .02) { c.fillStyle = 'rgba(' + CH.blue + ',' + (.55 * open) + ')'; c.fillRect(8, -6.8, 62, 1.2); }   // keys lit from the screen
    c.save(); c.translate(2, -5.5); c.rotate(-open * 1.78);
    c.fillStyle = '#242836'; rr(c, 0, -5.2, 78, 5.2, 1.4); c.fill(); c.stroke();                       // lid back: dark, thick enough to read
    c.fillStyle = 'rgba(160,175,215,.28)'; c.fillRect(3, -5.0, 72, .9);                                  // top edge highlight
    if (open > .05) {                                                                                    // light from the front (screen) face of the lid, spreading toward Natee
      const a = Math.min(1, open * 1.3), g = c.createLinearGradient(0, 0, 0, 90); g.addColorStop(0, 'rgba(' + CH.blue + ',' + (.42 * a) + ')'); g.addColorStop(1, 'rgba(' + CH.blue + ',0)');
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.beginPath(); c.moveTo(1, 0); c.lineTo(77, 0); c.lineTo(112, 90); c.lineTo(-34, 90); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(190,225,255,' + a + ')'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(2, .6); c.lineTo(76, .6); c.stroke(); c.restore();
    }
    c.restore(); c.restore();
  }

  // laptop on his lap, drawn IN FRONT of the thighs: base along the lap, hinge at the far (right) end, dark lid raised away from him, screen face (light) toward him
  function lapDraw(open) { const lp = W2([88, -91]); ctx.save(); ctx.translate(lp[0], lp[1]); ctx.scale(-S * .9, S * .9); laptop(ctx, open); ctx.restore(); }
  /* ---------- shot 1: back view, flat back-lit silhouette (option A) ---------- */
  function silhouetteBack(t, A) {
    const bx = A.x, hy = A.y + (A.slump || 0), br = Math.sin(t * 1.5) * 1.0;
    // right half as points (x offset, y offset from head centre); mirrored for the left half
    const R = [[11, 52], [14, 62], [30, 66 + br], [47, 78 + br], [54, 96], [53, 128], [48, 170], [42, 206]];
    const path = () => {
      ctx.beginPath(); ctx.ellipse(bx, hy, 31, 35, 0, 0, 6.3);                                                       // head
      ctx.moveTo(bx - R[0][0], hy + R[0][1]);
      for (const q of R.slice(1)) ctx.lineTo(bx - q[0], hy + q[1]);                                                  // left side down
      ctx.lineTo(bx + R[7][0], hy + R[7][1]); for (let i = 6; i >= 0; i--) ctx.lineTo(bx + R[i][0], hy + R[i][1]);    // right side up
      ctx.closePath(); ctx.moveTo(bx - 12, hy + 24); ctx.lineTo(bx + 12, hy + 24); ctx.lineTo(bx + 11, hy + 56); ctx.lineTo(bx - 11, hy + 56); ctx.closePath();   // neck
    };
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const sd of [-1, 1]) { ctx.strokeStyle = '#10131b'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(bx + sd * 46, hy + 86); ctx.lineTo(bx + sd * 60, hy + 142); ctx.stroke(); }   // elbows out
    ctx.fillStyle = ctx.strokeStyle = 'rgba(' + CH.blue + ',.5)'; ctx.lineWidth = 5; path(); ctx.stroke();                          // blue rim: phone light in front of him
    ctx.save(); ctx.beginPath(); ctx.rect(bx + 4, hy - 60, 200, 400); ctx.clip(); ctx.strokeStyle = 'rgba(' + CH.amber + ',.5)'; ctx.lineWidth = 5; path(); ctx.stroke(); ctx.restore();   // amber rim: window side (right)
    const g = ctx.createLinearGradient(0, hy - 40, 0, hy + 210); g.addColorStop(0, '#0d1018'); g.addColorStop(1, '#171b26'); ctx.fillStyle = g; path(); ctx.fill();
    // Natee's hair seen from behind (short, dark, side-swept quiff on top, tapered at the nape): a lighter blue-black cap + highlight strokes so it reads as his hair, not a bald head
    ctx.fillStyle = '#18203a'; ctx.beginPath(); ctx.moveTo(bx - 33, hy + 12); ctx.bezierCurveTo(bx - 40, hy - 26, bx - 22, hy - 44, bx + 6, hy - 46); ctx.bezierCurveTo(bx + 30, hy - 46, bx + 42, hy - 24, bx + 33, hy + 12); ctx.bezierCurveTo(bx + 22, hy + 22, bx - 22, hy + 22, bx - 33, hy + 12); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(bx + 10, hy - 42, 22, 8, -.12, 0, 6.3); ctx.fill();   // the quiff on top
    ctx.strokeStyle = 'rgba(118,138,190,.5)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(bx - 2, hy - 2, 31, Math.PI * 1.1, Math.PI * 1.52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx - 6, hy - 36); ctx.quadraticCurveTo(bx + 14, hy - 30, bx + 22, hy - 8); ctx.stroke();   // side parting sweep
    ctx.strokeStyle = 'rgba(8,10,18,.8)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(bx - 1, hy - 20); ctx.quadraticCurveTo(bx + 1, hy - 8, bx - 2, hy + 6); ctx.stroke();   // whorl line
    ctx.fillStyle = '#251b22'; ctx.beginPath(); ctx.moveTo(bx - 12, hy + 20); ctx.lineTo(bx + 12, hy + 20); ctx.lineTo(bx + 11, hy + 40); ctx.lineTo(bx - 11, hy + 40); ctx.closePath(); ctx.fill();   // nape skin below the hairline
    ctx.restore();
  }
  function drawShot1(t) {
    const r = t - 320.00, k = pk(t, 320.00, 326.10), z = 1.55 * (1 + .065 * k), cx = 470, cy = 700;
    begin(cx, cy, z); drawRoom();
    const fl = .93 + .07 * Math.sin(t * 7.3) * Math.sin(t * 2.1);
    glow(470, 690, 360, .62 * fl, CH.blue);                                                    // phone light on the wall in front of him
    const g = ctx.createLinearGradient(0, 860, 0, 1000); g.addColorStop(0, 'rgba(8,10,16,0)'); g.addColorStop(1, 'rgba(8,10,16,.85)'); ctx.fillStyle = g; ctx.fillRect(RM.x0, 820, RM.w, 200);   // the bed mass in front of the wall: dark
    silhouetteBack(t, { x: 470, y: 722, slump: 6 });
    // mattress edge in front of him
    { const mg = ctx.createLinearGradient(0, 925, 0, 1100); mg.addColorStop(0, '#171b26'); mg.addColorStop(1, '#0a0c12'); ctx.fillStyle = mg; ctx.fillRect(RM.x0, 925, RM.w, 400); ctx.fillStyle = 'rgba(' + CH.blue + ',.22)'; ctx.fillRect(RM.x0, 925, RM.w, 2.4); }
    dust(t, 280, 520, 380, 300, 8, .1);
    ctx.restore(); ST.t = t; ST.shot = 1; ST.cam = { cx, cy, z };
  }
  function dust(t, x0, y0, w, h, n, a) { ctx.save(); ctx.fillStyle = `rgba(190,208,236,${a})`; for (let i = 0; i < n; i++) { const px = x0 + ((hash(i * 3.7) * w + t * (5 + hash(i) * 7)) % w), py = y0 + ((hash(i * 5.3) * h - t * (3 + hash(i * 2) * 5) + h * 4) % h), r = 1 + hash(i * 9.1) * 1.5; ctx.beginPath(); ctx.arc(px, py, r, 0, 6.3); ctx.fill(); } ctx.restore(); }

  /* ---------- shot 2: top-down macro of the phone lying on the sheet, buzzes, message lights up ---------- */
  // ---- shots 2-4: the phone screen fills the frame (no Natee), dark phone, blue screen light only. All text sits between ~18% and ~58% of the frame height (clear of the TikTok caption/UI zones).
  function bubble(x, y, w, h, fill, txt, size, tc, a, sc) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x + w / 2, y + h / 2); ctx.scale(sc, sc); ctx.fillStyle = fill; rr(ctx, -w / 2, -h / 2, w, h, 38); ctx.fill();
    ctx.fillStyle = tc; ctx.font = `600 ${size}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(txt, -w / 2 + 34, 3); ctx.restore();
  }
  function fingertip(x, y, press) {   // a finger seen from the camera side: tapered, rounded tip, nail, two knuckle creases, touch ring where it meets the screen (only the tip enters the frame, from the lower right)
    ctx.save(); const dx = x + press * 4, dy = y + press * 14, ux = .64, uy = .77, L = 215, nx = -uy, ny = ux;
    const bxp = dx + ux * L, byp = dy + uy * L, wB = 30, wT = 20;
    if (press > .15) { ctx.strokeStyle = 'rgba(' + CH.blue + ',' + (.55 * press) + ')'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(dx - 4, dy - 4, 44 + 8 * press, 0, 6.3); ctx.stroke(); ctx.fillStyle = 'rgba(' + CH.blue + ',' + (.18 * press) + ')'; ctx.fill(); }
    const path = () => { ctx.beginPath(); ctx.moveTo(bxp + nx * wB, byp + ny * wB); ctx.lineTo(dx + nx * wT, dy + ny * wT); ctx.arc(dx, dy, wT, Math.atan2(ny, nx), Math.atan2(ny, nx) + Math.PI); ctx.lineTo(bxp - nx * wB, byp - ny * wB); ctx.closePath(); };
    path(); ctx.fillStyle = '#d9a583'; ctx.fill(); ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = OL; ctx.stroke();
    ctx.save(); path(); ctx.clip(); ctx.strokeStyle = 'rgba(' + CH.blue + ',.30)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(bxp + nx * (wB - 3), byp + ny * (wB - 3)); ctx.lineTo(dx + nx * (wT - 3), dy + ny * (wT - 3)); ctx.stroke(); ctx.restore();   // screen light on the edge
    ctx.fillStyle = '#efd2bd'; ctx.strokeStyle = 'rgba(80,50,40,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(dx + ux * 20, dy + uy * 20, 13, 19, Math.atan2(uy, ux) - Math.PI / 2 + Math.PI, 0, 6.3); ctx.fill(); ctx.stroke();   // nail
    ctx.strokeStyle = 'rgba(110,70,55,.55)'; ctx.lineWidth = 2; for (const d of [85, 140]) { ctx.beginPath(); ctx.moveTo(dx + ux * d + nx * 15, dy + uy * d + ny * 15); ctx.quadraticCurveTo(dx + ux * (d + 5), dy + uy * (d + 5), dx + ux * d - nx * 15, dy + uy * d - ny * 15); ctx.stroke(); }   // knuckle creases
    ctx.restore();
  }
  function screenFull(t, o) {
    ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0d14'); g.addColorStop(1, '#141a27'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    glow(W / 2, 520, 620, .55 * o.on, CH.blue);
    ctx.translate(o.buzz || 0, 0);
    ctx.fillStyle = '#1c2333'; ctx.fillRect(-20, 130, W + 40, 100);                                                    // header
    ctx.fillStyle = '#5a6578'; ctx.beginPath(); ctx.arc(80, 180, 32, 0, 6.3); ctx.fill(); ctx.fillStyle = '#9aa6bd'; ctx.beginPath(); ctx.arc(80, 170, 11, 0, 6.3); ctx.fill(); ctx.beginPath(); ctx.ellipse(80, 196, 19, 13, 0, Math.PI, 0); ctx.fill();   // avatar placeholder
    ctx.fillStyle = '#6b7690'; rr(ctx, 134, 168, 170, 20, 10); ctx.fill();                                              // name placeholder
    if (o.mina > 0) { const k = o.mina, sc = k < 1 ? .7 + .3 * k + .12 * Math.sin(k * Math.PI) : 1; bubble(40, 330 + 190 * (1 - ss(327.44, 328.1, t)), 640, 150, '#3b4766', 'วันนี้เป็นไงบ้าง', 68, '#f4f7ff', Math.min(1, k * 2), sc); }
    if (o.sent > 0) { const k = o.sent, e = k * k * (3 - 2 * k), yy = lerp(646, 510, e); bubble(60, yy, 620, 140, '#3d6fb8', 'ปกติดี ขอบคุณนะ', 62, '#f3f7ff', 1, 1); }
    ctx.fillStyle = '#1c2333'; rr(ctx, 36, 650, 648, 96, 48); ctx.fill();                                             // input bar
    if (o.text) { ctx.fillStyle = '#eef2fa'; ctx.font = `600 44px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(o.text, 72, 702); }
    if (o.caret) { ctx.font = `600 44px ${FONT}`; const m = ctx.measureText(o.text || '').width; ctx.fillStyle = '#9ec3ff'; ctx.fillRect(74 + m, 676, 3, 52); }
    ctx.fillStyle = '#3d6fb8'; ctx.beginPath(); ctx.arc(636, 698, 32, 0, 6.3); ctx.fill(); ctx.fillStyle = '#e9f1ff'; ctx.beginPath(); ctx.moveTo(624, 712); ctx.lineTo(650, 698); ctx.lineTo(624, 684); ctx.closePath(); ctx.fill();   // send
    ctx.fillStyle = 'rgba(70,82,110,.35)'; for (let rw = 0; rw < 3; rw++) for (let kx = 0; kx < 9 - rw; kx++) { rr(ctx, 28 + kx * 76 + rw * 38, 830 + rw * 96, 64, 80, 12); ctx.fill(); }   // keyboard silhouette, no labels
    if (o.finger) fingertip(o.finger[0], o.finger[1], o.press || 0);
    ctx.restore();
  }
  function drawShot2(t) {
    const r = t - 326.10, on = ss(.1, .22, r), buzz = (r > .2 && r < 1.0) ? Math.sin(r * 140) * 7 * (1 - (r - .2) / .8) : 0;
    screenFull(t, { on, buzz, mina: ss(.18, .5, r) });
    ST.t = t; ST.shot = 2;
  }

  /* ---------- sitting on the bed: shared pose + camera for shots 3..8 ---------- */
  const PS = .30;   // THE one phone-size constant (held, resting, flat on the bed): phone height = 98*PS = ~29 rig units, about one hand length (wrist to fingertip ~27 units) as for a real phone in a real hand
  const HOLD = [66, -126];   // phone centre in rig units while held
  function phoneWorld(c, p, ang, a) { const q = W2(p); c.save(); c.translate(q[0], q[1]); c.rotate(ang); c.scale(S * PS * (a.thin || 1), S * PS); phoneUI(c, a); c.restore(); }
  function holdHand(c, tip, tap, noFinger) {   // fingers of the near hand on the phone's left edge + the far index finger floating over the screen (tip = rig point), drawn over the phone
    c.save(); c.lineJoin = c.lineCap = 'round'; c.scale(1, 1);
    const q = W2([HOLD[0] - 27 * PS, HOLD[1]]); c.fillStyle = '#ecbb98'; c.strokeStyle = OL; c.lineWidth = 1.8 * S; for (const dy of [9, 16, 22]) { const p = [q[0], q[1] + dy * S]; c.beginPath(); c.ellipse(p[0] - 1, p[1], 4.4 * S, 3.4 * S, 0, 0, 6.3); c.fill(); c.stroke(); }
    if (noFinger) { c.restore(); return; }
    const A = W2([tip[0] + 9, tip[1] - 17]), B = W2(tip);
    c.strokeStyle = OL; c.lineWidth = 7.6 * S; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke(); c.strokeStyle = '#ecbb98'; c.lineWidth = 4.6 * S; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke();
    c.restore();
  }
  function drawShot3(t) {
    const r = t - 327.44, txt = text3(r), kd = txt ? Math.max(0, Math.sin(r * 22)) : 0;
    screenFull(t, { on: 1, mina: 1, text: txt, caret: ((r * 2.2) % 1) < .6, finger: [520 + 14 * Math.sin(r * 1.7), 842 - 8 * kd], press: kd });
    ST.t = t; ST.shot = 3;
  }
  function drawShot4(t) {
    const r = t - 332.26, tap = ss(3.9, 4.12, r) * (1 - ss(4.3, 4.5, r)), send = ss(4.15, 4.55, r), txt = text4(r), kd = (r > .8 && r < 3.4) ? Math.max(0, Math.sin(r * 22)) : 0;
    const fx = lerp(520 + 14 * Math.sin(r * 1.7), 632, ss(3.6, 3.95, r)), fy = lerp(842 - 8 * kd, 704, ss(3.6, 3.95, r)), fa = 1 - ss(4.55, 4.9, r);
    screenFull(t, { on: 1, mina: 1, sent: send, text: send > 0 ? '' : txt, caret: send === 0 && txt.length > 0 && r < 4.1 && ((r * 2.2) % 1) < .6, finger: fa > .02 ? [fx, fy + (1 - fa) * 120] : null, press: Math.max(kd, tap) });
    ST.t = t; ST.shot = 4;
  }
  function drawShotDown(t) {
    const r = t - 332.26, k = pk(t, 332.26, 339.82);
    // camera: macro on the phone while typing, pulling back as he puts it down
    const back = ss(5.4, 7.2, r), z = lerp(2.8, 1.55, back) * (1 + .05 * k), cx = lerp(NX + 74 * S, NX + 20, back), cy = lerp(GY - 138 * S, GY - 150 * S, back);
    begin(cx, cy, z); drawRoom();
    const send = 1, down = ss(5.7, 6.9, r), thin = lerp(1, 12 / 52, ss(.4, .85, down)), ang = lerp(-.06, -Math.PI / 2, down);   // ends lying flat, back up, on the mattress surface (rig y -60 = BT), beside his hip, thickness exaggerated a little to stay readable
    const txt = text4(r), onScr = 1 - ss(6.3, 7.3, r), tapK = 0;
    const st = sitSt(t, { dir: .5, lean: .13 - .1 * ss(5.4, 7.0, t - 332.26), E: nExpr(t - 332.26, [[0, 'sadStill']]), blink: blinkK(t, 7), look: [.5, .8], pitch: 4, headDrop: 2, headFwd: 2 });
    // where his near hand can actually reach on the mattress (arm length clamps the target) = where the phone is put down, so the phone never floats away from the hand
    const wE = N.rig(Object.assign({}, st, { lean: .03, hN: [-24, -64], handN: 'flat' })).wrN, PEND = [wE[0] - 3, -60 - 6 * PS], P = L2(HOLD, PEND, down);
    st.hF = [34, -90]; st.handF = 'relax';   // the other hand rests on the lap/knee (no raised hand)
    if (down < .02) { st.hN = [HOLD[0] - 6, HOLD[1] + 20 * PS]; st.handN = 'grip'; }
    else { const hT = [P[0] + 4, P[1] - 4]; st.hN = L2(hT, [44, -86], ss(6.9, 7.8, r)); st.handN = r > 6.9 ? 'relax' : 'flat'; }
    const rig = N.draw(ctx, NX, GY, S, st);
    phoneWorld(ctx, P, ang, { back: true, thin });   // the screen faces Natee: only the back of the phone (camera lens, edge) is seen; no text on screen here
    if (down < .02) holdHand(ctx, [HOLD[0] + 6, HOLD[1] + 4], 0, true);
    const q = W2(P); glow(q[0], q[1] - 24, 230 * (1 - .55 * back), .22 * onScr, CH.blue);
    if (down > .9) { ctx.save(); ctx.fillStyle = 'rgba(' + CH.blue + ',.4)'; ctx.fillRect(q[0] - 15 * S, q[1] + 3.5 * PS * S, 30 * S, 1.6); ctx.restore(); }   // a hair of light under the face-down phone
    ctx.restore(); ST.t = t; ST.shot = 4; ST.rig = rig; ST.cam = { cx, cy, z };
  }
  // shots 5-6 camera: one continuous move (no cut), shadow from the face-down phone / lap light
  const CAM56 = { t0: 339.82, t1: 347.84 };
  function lapLight(t) { return [NX + 24 * S, GY - 92 * S]; }
  function drawShot5(t, six) {
    const k = pk(t, CAM56.t0, CAM56.t1), z = 1.28 * (1 + .075 * k), cx = 470, cy = 790;
    begin(cx, cy, z); drawRoom();
    const lookUp = ss(339.82, 340.5, t) * (1 - ss(345.9, 346.5, t));
    const turn = ss(345.9, 346.8, t), reach = ss(346.3, 346.9, t), lo = ss(346.9, 347.7, t);   // silence of shot 6: head comes down, hands reach the lid, lid opens, light floods the face
    const st = sitSt(t, { dir: lerp(.4, .8, turn), lean: lerp(.04, .5, ss(345.9, 347.0, t)), E: nExpr(t, [[339.82, 'exhausted'], [343.0, 'sadStill'], [346.3, 'resolute']]), blink: blinkK(t, 9), look: [0, lerp(.15, -.5, lookUp)], pitch: -3 * lookUp + 2 * turn, headDrop: 1.5 * lookUp, headFwd: -1.5 * lookUp, headTilt: -.04 * lookUp });
    if (reach > 0) { const pre = N.rig(st); st.hN = L2(pre.wrN, [30, -99], reach); st.hF = L2(pre.wrF, [48, -99], reach); st.handN = st.handF = reach > .5 ? 'type' : 'relax'; }
    const L = lapLight(t);
    // shadow: face-down phone leaks light low on the lap; the shadow is already bigger than him; light of the laptop takes over in shot 6
    const rigPre = N.rig(Object.assign({}, st));
    const grow = 1.55 + .5 * pk(t, 339.82, 345.0) + .35 * lo;
    wallShadow(rigPre, -30 - 8 * lo, -52 - 14 * lo, .34 - .06 * lo);
    fan(t); cup();
    const q = W2([0, -78]); ctx.save(); ctx.translate(NX + 0 * S + 0, GY - 78 * S + 0); ctx.restore();
        const rig = N.draw(ctx, NX, GY, S, st);
    lapDraw(lo);
    // light: dim leak of the phone in shot 5, laptop flood on his face in shot 6
    glow(NX + 12 * S, GY - 82 * S, 120, .16 * (1 - lo), CH.blue);
    glow(NX + 40 * S, GY - 140 * S, 300, .26 * lo, CH.blue);
    dust(t, 300, 480, 380, 380, 7, .09);
    ctx.restore(); ST.t = t; ST.shot = six ? 6 : 5; ST.rig = rig; ST.cam = { cx, cy, z };
  }
  const drawShot6 = t => drawShot5(t, true);
  function drawShot7(t) {
    const r = t - 347.84, zin = ss(2.2, 5.0, r), z = lerp(1.7, 8.6, zin * zin * (3 - 2 * zin)) , tr = (1.5 * r + .35 * r * r) * Math.PI * 2;
    // typing hands: key presses get faster
    const st = sitSt(t, { dir: .8, lean: .5, E: nExpr(t, [[347.84, 'resolute']]), blink: blinkK(t, 11), look: [.55, .55], pitch: 2, headDrop: 1, headFwd: 1.5 });
    st.hN = [30, -100 + Math.max(0, Math.sin(tr)) * 3.2]; st.hF = [48, -100 + Math.max(0, Math.sin(tr + 2.3)) * 3.2]; st.handN = st.handF = 'type';
    const rigPre = N.rig(st), hw = W2(rigPre.head), eye = [hw[0] + 9, hw[1] + 4];
    const cx = lerp(NX + 50 * S, eye[0], zin), cy = lerp(GY - 130 * S, eye[1], zin);
    begin(cx, cy, z); drawRoom();
    wallShadow(rigPre, -34, -58, .34);
    fan(t); cup();
        const rig = N.draw(ctx, NX, GY, S, st);
    lapDraw(1);
    const fl = .9 + .1 * Math.sin(t * 11) * Math.sin(t * 3.1);
    glow(NX + 44 * S, GY - 136 * S, 340, .28 * fl, CH.blue);
    if (zin > .3) { glow(hw[0] + 10, hw[1] + 4, 90 * (1 + zin), .35 * zin, CH.blue); }   // screen light on the eyes
    dust(t, 300, 480, 380, 380, 7, .09);
    ctx.restore(); ST.t = t; ST.shot = 7; ST.rig = rig; ST.cam = { cx, cy, z };
  }
  function drawShot8(t) {
    const r = t - 355.00, k = pk(t, 355.00, 362.80), z = .68 * (1 + .04 * k), cx = 440, cy = 560;
    begin(cx, cy, z); drawRoom();
    const st = sitSt(t, { dir: .8, lean: .5, E: nExpr(t, [[355.0, 'resolute']]), blink: blinkK(t, 13), look: [.55, .4], pitch: 2, headDrop: 1, headFwd: 1.5 });
    const tr = (6.5 * r) * Math.PI * 2; st.hN = [30, -100 + Math.max(0, Math.sin(tr)) * 3.2]; st.hF = [48, -100 + Math.max(0, Math.sin(tr + 2.3)) * 3.2]; st.handN = st.handF = 'type';
    const rigPre = N.rig(st), g = ss(0, 7.8, r);
    wallShadow(rigPre, -34, -58, .36);   // same seated shadow as in shot 7: his own size, no giant
    fan(t); cup();
        const rig = N.draw(ctx, NX, GY, S, st);
    lapDraw(1);
    glow(NX + 44 * S, GY - 120 * S, 300, .55 * (.92 + .08 * Math.sin(t * 9)), CH.blue);
    ctx.restore(); ST.t = t; ST.shot = 8; ST.rig = rig; ST.cam = { cx, cy, z };
  }
  function drawCard(t) {
    const r = t - 362.80, a = ss(.35, 1.0, r) * (1 - ss(2.95, 3.2, r));
    ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = a; ctx.fillStyle = '#e9edf5'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `700 54px ${FONT}`; ctx.fillText('EP.03 — ยังไม่พอ', W / 2, H / 2); ctx.restore(); ST.t = t; ST.shot = 9;
  }
  const DRAW = { back: drawShot1, ping: drawShot2, type: drawShot3, send: drawShot4, down: drawShotDown, look: drawShot5, turn: drawShot6, work: drawShot7, wide: drawShot8, card: drawCard };
  function draw(t, i) { DRAW[SHOTS_T[i][2]](t); }
  ST.layout = { GY, S, NX, HIP, CAB_TOP, CAB, DOOR, WIN, BED };
  return { draw, SHOTS_T, ST };
})();
window.S08E2 = S08E2;
