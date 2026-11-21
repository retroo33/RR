/* =====================================================================
   EP.10 STAGE 8e — SCENE 8 (stage 8d + the middle tree (tree80 @ RUN80.XT) SNAPS where the tail swat passes it: crack 210.24, snap 210.30 at the tail's height, the upper part leans slowly AWAY from the camera (backward, never toward Jack / Dan / Niran) 210.34-211.84 and lodges in the canopy behind; a tall rough stump stays, Jack hits the STUMP at 210.68 and slumps at its foot; procedural stump / upper layers (snap80 / stump80 / upper80), cached offscreen; SFX_tree_snap_1 @210.30 + SFX_tree_creak_1 210.5-212.0.
   Stage 8d: stage 8c with the Sleeper WALKING down toward the camera 206.52-210.25 on its own footfall rhythm instead of a fast dip; stage 8b + Jack falls and sits against the trunk, Dan / Niran turn at the swat, a smooth push-in 210.0-212.89, the real sleeper.js tail swings down to Jack; stage 8 / 8b files are untouched) "มันตื่นกลัว / โดนชน" (189.38–212.89). Spliced in by ep10/build/build_stage8.py after scene7.js (scenes 1–7, CAPTIONS_EMB, AUDIO_B64, earlier SFX untouched).
   Same world as scenes 6/7 (hall60 / slab60 / calib60 / SLP60, Sleeper scale 1.0104 via window.drawSleeperFull, pose parameters only — no mouth / teeth / blood, never turns on the three).
   189.38 starts on the LAST frame of 7e (camera, cast, Sleeper all the same). The long hall (pillars every 308 px, same wall as scene 6) runs right to a CAVE MOUTH (the wall ends in a rock edge + overhang);
   outside: a procedural forest edge (cool blue-grey mist, dark brown trunks), one big trunk right behind the mouth = the tree Jack hits. New items: forest80 / mouth80 / tree80 / dust80 only (procedural, same colours).
   Sequence (the plan, see STAGE8_NOTES.md):
     8a 189.38–195.30 medium on the three, the Sleeper a shuddering mass behind them: alarm_far 189.38 (the pale light dips = lights out), deep_pulse 189.88, Dan's gasp 190.38, R10 192.54 (Niran)
     8b 195.30–206.52 ONE continuous tracking shot (cut in the silence 194.67–197.04 at 195.30, next cut in the silence 206.18–206.86 at 206.52): wide; sleeper_panic 195.77 (rears, eyes wide, head up and
        away), D11 "วิ่ง!" 197.04, the three run right 197.3→ (Jack limping, last), run 198.38 the Sleeper bolts to the mouth (one gait phase, foot-locked, dust per footfall), J10 202.83–206.18
     8c 206.52–212.89 ONE continuous action shot: Dan + Niran run past the camera and stop beyond the tree (R11 206.86), Jack arrives last; the Sleeper's rear (its tail) is leaving the mouth;
        210.25 a dust cloud covers Jack (the Sleeper is behind it, never in contact on screen), 210.38–210.68 Jack only as a shadow in the dust, 210.68 he hits the trunk (tree_hit), leans on it, dazed,
        the Sleeper runs off right into the forest while Dan + Niran look back.
   ===================================================================== */
const X80 = { t0: 189.38, cutB: 195.30, cutC: 206.52, end: 212.89, alarm: 189.38, pulse: 189.88, panic: 195.77, run: 198.38, swat: 210.25, fl0: 210.38, fl1: 210.68, hit: 210.68, D: 640, duty: .75 };
const CUES80 = (() => window.CAPTIONS_EMB.cues.filter(c => c.scene === 8).map(c => [c.speaker, c.start, c.end, c.id]))();
const REACT80 = [['แดน', 190.38, 191.87], ['แดน', 198.38, 200.89], ['นิรัญ', 198.58, 201.35], ['แจ็ค', 198.68, 202.65], ['นิรัญ', 203.55, 204.96], ['แจ็ค', 207.01, 208.58], ['แจ็ค', 209.08, 210.78], ['แจ็ค', 210.68, 212.09]];   // reaction voices (cue_table "ตำแหน่งเสียงปฏิกิริยา")
window.REACT80 = REACT80;
function mouth80(t, spk) {
  let m = mouthAt(t, spk);
  for (const [s, a, b] of REACT80) if (s === spk && t >= a && t < b) { const gate = Math.min(ramp(t, a, a + .05), 1 - ramp(t, b - .06, b)), e = envAt(t); m = Math.max(m, clamp(gate * (e == null ? .5 : Math.pow(clamp(e * 1.15, 0, 1), .75)), 0, 1)); }
  return m;
}
function spk80(t) {
  let best = { name: null, w: 0, id: null };
  for (const [n, a, b, id] of CUES80) { const w = ss(a - .1, a + .35, t) * (1 - ss(b + .15, b + .9, t)); if (w > best.w) best = { name: n, w, id }; }
  for (const [n, a, b] of REACT80) { const w = ss(a - .1, a + .3, t) * (1 - ss(b + .1, b + .5, t)) * .5; if (w > best.w) best = { name: n, w, id: 'react' }; }
  return best;
}
const bump80 = (t, c, w) => Math.exp(-Math.pow((t - c) / w, 2));
/* push-in 9 % across each cue / reaction window in the static shot 8a (same rule as scenes 6/7) */
function zoomK80(t) { let f = 0; for (const [n, a, b] of CUES80.concat(REACT80)) { if (a > 195) continue; const u = clamp((t - a) / Math.max(.3, b - a)), v = t < a ? 0 : t <= b ? eio(u) * ss(a, a + .12, t) : 1 - ss(b + .05, b + .95, t); f = Math.max(f, v); } return f; }
/* ---------- the run: distance tables (numeric integral of a speed profile) ---------- */
function integ80(vf, t0) { const dt = 1 / 240, N = Math.ceil((216 - t0) / dt) + 2, D = new Float64Array(N); let s = 0; for (let i = 1; i < N; i++) { s += vf(t0 + i * dt) * dt; D[i] = s; } return t => { if (t <= t0) return 0; const f = (t - t0) / dt, i = Math.min(N - 2, Math.floor(f)); return D[i] + (D[i + 1] - D[i]) * (f - i); }; }
const RUN80 = (function () {
  const R = { jT0: 197.46, vJ: 440, dT0: 197.30, nT0: 197.36, dTs: 209.40, nTs: 209.20, TW: 300 };
  const vJ = t => R.vJ * ss(R.jT0, R.jT0 + .84, t) * (1 - .22 * ss(203, 206.5, t));
  R.DJ = integ80(vJ, R.jT0);
  R.XJ0 = X60.jX + R.DJ(X80.fl0);                      // Jack's x when the dust closes over him
  R.XM = R.XJ0 + 170; R.XT = R.XJ0 + 700;              // mouth (rock edge) / the tree's trunk centre
  R.XJR = R.XT - R.TW / 2 - 92;                         // where Jack ends: leaning on the trunk
  R.XD1 = R.XT + 360; R.XN1 = R.XT + 270;               // Dan / Niran stop beyond the tree
  const trap = (t0, tS, L, ru, rd) => { const vc = L / ((tS - t0) - (ru + rd) / 2), f = t => vc * ss(t0, t0 + ru, t) * (1 - ss(tS - rd, tS, t)); f.vc = vc; return f; };
  R.vD = trap(R.dT0, R.dTs, R.XD1 - X60.dX, .7, .8); R.vN = trap(R.nT0, R.nTs, R.XN1 - X60.nX, .75, .8);
  R.DD = integ80(R.vD, R.dT0); R.DN = integ80(R.vN, R.nT0);
  /* the Sleeper: one gait phase from the distance travelled; its tail tip meets Jack's x at the swat (210.25) */
  const ru = 2.4, shape = t => ss(X80.run, X80.run + ru, t), I1 = integ80(shape, X80.run)(X80.swat);
  R.vmaxS = (R.XJ0 + 70) / I1;
  const vS = t => R.vmaxS * shape(t) * (1 + .55 * ss(210.7, 212.2, t));
  R.S = integ80(vS, X80.run); R.vS = vS;
  return R;
})();
window.RUN80 = RUN80;
const x0S80 = t => x0S70(X80.t0) + RUN80.S(t);
const SC80 = 1.0104403409090907, X0C80 = 1830.2433431818179;   // calibrated Sleeper scale / origin x at 189.38 (SLP60.scale, x0S70(189.38) after calib60): constants so the footfall times exist at load (audio plan); QA asserts they equal the live values
const G80 = t => G70(X80.t0) + RUN80.S(t) / (X80.D * SC80);
const GAIT0_80 = G70(X80.t0);
/* footfall events of the run: same scheme as EV60 / the lab: a foot lands when (gait + off) crosses an integer */
const EV80 = []; (function () {
  const L = [{ hx: -540, near: 1, off: 0 }, { hx: 580, near: 1, off: .25 }, { hx: -540, near: 0, off: .5 }, { hx: 580, near: 0, off: .75 }]; let id = 300;
  for (let t = X80.run; t <= 214; t += 1 / 480) for (let i = 0; i < 4; i++) { const o = L[i].off + .001 + .75 * 0, g0 = G80(t - 1 / 480), g1 = G80(t);
    if (Math.floor(g1 + o) > Math.floor(g0 + o)) EV80.push({ id: id++, t, i, near: L[i].near, hx: L[i].hx, w: 1.0 * (L[i].hx > 0 ? 1.1 : 1) }); }
})();
const evX80 = e => x0S80(e.t) + SLP60.scale * (e.hx + (e.near ? 0 : 60) + X80.duty * X80.D / 2);
function trem80(t, cam) {   // cam = camera shake: the footfalls and the tree hit are impulses there (impulse80), not part of this envelope
  let s = 0; if (!cam) for (const e of EV80) { const a = t - e.t; if (a >= 0 && a < 1.2) s += .3 * e.w * Math.exp(-a / .3); }
  const imp = (t0, w, tau, len) => { const a = t - t0; if (a >= 0 && a < len) s += w * Math.exp(-a / tau); };
  imp(X80.alarm, .15, .4, 1.5); imp(X80.pulse, 1.0, .5, 2.2); imp(X80.panic, .8, .7, 2.5); imp(X80.run, .7, .6, 2.0); imp(X80.swat, 1.1, .35, 1.5); if (!cam) imp(X80.hit, 1.6, .45, 1.8);
  return Math.min(1.7, s);
}
const lightOut80 = t => 1 - .55 * ss(189.38, 189.9, t) * (1 - .55 * ss(197.5, 205, t));   // alarm_far: the pale light dips (lights out), a little daylight comes back toward the mouth
/* ---------- the Sleeper: pose parameters only ---------- */
function pose80(t) {
  const g = G80(t), run = ss(X80.run, X80.run + 1.4, t), pn1 = ss(189.9, 195.4, t), pn2 = ss(X80.panic, X80.panic + .35, t), rear = pn2 * (1 - ss(X80.run - .3, X80.run + .6, t)), bl = Math.max(bump80(t, 191.6, .1), bump80(t, 194.2, .1)) * (1 - pn2);
  const g7 = pose70(Math.min(t, X80.t0)), whip = bump80(t, X80.swat + .02, .16) + .45 * bump80(t, X80.swat + .5, .3);
  const sh = pn1 * (1 - pn2 * .0) * Math.sin(t * 23) * 1.0;
  return { gait: g, D: X80.D, duty: X80.duty, lift: 120 + 90 * run, breath: g7.breath + 1.4 * pn1 + 1.6 * pn2 + Math.sin(t * 6) * .6 * run, headTurn: lerp(g7.headTurn, -.28, pn2), headLower: g7.headLower - .07 * pn1 - .12 * rear + .12 * run, dip: 0,
    bob: 6 * Math.sin(t * 1.3) + 3 * sh + 46 * bump80(t, X80.panic + .22, .14) + 6 * rear * Math.sin(t * 6) + 14 * run * Math.sin(TAU * g * 2), pitch: -.03 * rear + .035 * run + .003 * sh,
    eyeOpen: clamp((.8 + .34 * pn1 + .2 * pn2) * (1 - .93 * bl), 0, 1.45), eyeLook: lerp(-.35, -.9, pn2), panic: .5 * pn1 + .5 * pn2, tailSweep: lerp(.1 * Math.sin(t * .45 + 1) + .25 * pn1 * Math.sin(t * 4.1) + .35 * pn2 * Math.sin(t * 5.3) + 1.25 * whip, lerp(-.68 + .05 * Math.sin(t * 5.3), .3, ss(210.03, X80.swat, t)) + 1.4 * ss(210.32, 210.95, t), ss(206.6, 207.6, t) * (1 - ss(211.1, 211.7, t))), swayAmt: .5 + .6 * run };   // 8d: while it walks down the tail is held up and away (-0.68: tip ~300-400 px above Jack's head; not lower than -0.73 so the drawn length stays >= 9.4x a person, inside 10.4x +-10 %), then ONE flick 210.03-210.25 down-diagonally through Jack's position, then it swings out
}
/* 8d: the Sleeper walks down toward the camera (2.5D: lower on screen = nearer) from the start of shot 8c (206.52) to the swat (210.25), ground line 300 -> 940, then drifts back up (into the forest) 210.5-212.89 to 540.
   Speed = an ease-in/out envelope x a footfall rhythm: the descent slows to 45 % at every footfall (EV80 phases: gait + off crossing an integer, off = 0/.25/.5/.75) and is fastest mid-swing, so each push lands on a step.
   Integrated once at load (1/480 s) and normalised: no warp, no jump, scale unchanged (proportions stay as calibrated). */
const DY80 = (function () {
  const dt = 1 / 480, seg = (a, b, D) => { const v = []; let sum = 0; for (let t = a; t <= b + 1e-9; t += dt) { const u = (t - a) / (b - a), env = 30 * u * u * (1 - u) * (1 - u), rh = 1 - .55 * (.5 + .5 * Math.cos(TAU * 4 * (G80(t) + .001))); const w = env * rh; v.push(sum); sum += w * dt; } return { a, b, dt, v: v.map(x => x / sum * D), sum }; };
  return { down: seg(206.52, X80.swat, 640), up: seg(210.5, X80.end, -400) };
})();
const dyAt80 = (S, t) => { if (t <= S.a) return 0; if (t >= S.b) return S.v[S.v.length - 1]; const f = (t - S.a) / S.dt, i = Math.floor(f), k = f - i; return S.v[i] + (S.v[Math.min(i + 1, S.v.length - 1)] - S.v[i]) * k; };
const dyS80 = t => dyAt80(DY80.down, t) + dyAt80(DY80.up, t);
window.DY80 = DY80;
function creature80(t) {
  const sc = SLP60.scale; pushCam(1);
  ctx.save(); ctx.beginPath(); ctx.rect(X60.PX, -4000, 22000, 6000); ctx.clip();
  const DBp = window.DBG80 || {}; window.drawSleeperFull(ctx, Object.assign(pose80(t), DBp.pose || {}, { x: x0S80(t), y: X60.GS + (DBp.dy !== undefined ? DBp.dy : dyS80(t)), scale: sc }), t);
  ctx.restore(); ctx.restore();
}
/* ---------- the world: hall (scene 6's wall) → rock edge / overhang → forest edge, trunks ---------- */
const edge80 = y => RUN80.XM + 70 * Math.sin(y * .0031 + 1) + 40 * Math.sin(y * .011);
function tree80(x, baseY, w, seed, a) {   // a procedural trunk: tapering, bark streaks, a root flare, moss patches, cool rim on the left
  const top = -9000, GS = X60.GS, wAt = y => w * (1 + 1.1 * ss(baseY - 380, baseY, y)), xl = y => x - wAt(y) / 2 + 7 * Math.sin(y * .012 + seed), xr = y => x + wAt(y) / 2 + 7 * Math.sin(y * .01 + seed * 2);
  ctx.save(); ctx.globalAlpha = a === undefined ? 1 : a;
  ctx.beginPath(); ctx.moveTo(xl(top), top); for (let y = top; y <= baseY; y += 180) ctx.lineTo(xl(y), y); ctx.lineTo(xl(baseY), baseY);
  ctx.quadraticCurveTo(x - w * 1.3, baseY + 22, x - w * 1.5, baseY + 26); ctx.lineTo(x + w * 1.5, baseY + 26); ctx.quadraticCurveTo(x + w * 1.3, baseY + 22, xr(baseY), baseY);
  for (let y = baseY; y >= top; y -= 180) ctx.lineTo(xr(y), y); ctx.closePath();
  const g = ctx.createLinearGradient(x - w * .6, 0, x + w * .6, 0); g.addColorStop(0, '#53656b'); g.addColorStop(.18, '#34332b'); g.addColorStop(.6, '#201e19'); g.addColorStop(1, '#12110e'); ctx.fillStyle = g; ctx.fill();
  ctx.clip();
  for (let k = 0; k < 16; k++) { const ox = (hash(seed * 7 + k) - .5) * wAt(baseY - 300) * .9, ph = hash(seed * 3 + k) * 6; ctx.strokeStyle = `rgba(6,6,5,${.22 + .2 * hash(k + seed)})`; ctx.lineWidth = 3 + 5 * hash(k * 3 + seed); ctx.beginPath();
    for (let y = baseY; y >= top; y -= 160) { const xx = x + ox + 10 * Math.sin(y * .006 + ph); if (y === baseY) ctx.moveTo(xx, y); else ctx.lineTo(xx, y); } ctx.stroke(); }
  for (let k = 0; k < 7; k++) { const my = baseY - 140 - hash(seed + k * 5) * 1500, mx = x + (hash(seed * 2 + k) - .5) * w * .8; ctx.fillStyle = 'rgba(88,104,92,.16)'; ctx.beginPath(); ctx.ellipse(mx, my, 30 + 40 * hash(k + seed), 70 + 90 * hash(k * 2 + seed), 0, 0, TAU); ctx.fill(); }
  const gl = ctx.createLinearGradient(x - w * .6, 0, x - w * .3, 0); gl.addColorStop(0, 'rgba(150,176,184,.22)'); gl.addColorStop(1, 'rgba(150,176,184,0)'); ctx.fillStyle = gl; ctx.fillRect(x - w * 1.6, top, w * 1.4, baseY - 420 - top);
  ctx.restore();
}
function forest80(t, haze) {
  const GS = X60.GS, XM = RUN80.XM; pushCam(1);
  ctx.save(); ctx.beginPath(); ctx.moveTo(edge80(-9000), -9000); for (let y = -9000; y <= GS + 8000; y += 250) ctx.lineTo(edge80(y), y); ctx.lineTo(16000, GS + 8000); ctx.lineTo(16000, -9000); ctx.closePath(); ctx.clip();
  let g = ctx.createLinearGradient(0, -7000, 0, GS); g.addColorStop(0, '#0b1519'); g.addColorStop(.45, '#2a3f48'); g.addColorStop(.85, '#58727a'); g.addColorStop(1, '#6f898f'); ctx.fillStyle = g; ctx.fillRect(XM - 400, -9000, 16400, 9000 + GS);
  for (let k = 0; k < 70; k++) { const x = XM + 60 + k * 170 + (hash(k * 3.1) - .5) * 80, w = 38 + hash(k * 1.7) * 52; ctx.fillStyle = `rgba(40,58,64,${.34 + .2 * hash(k)})`; ctx.fillRect(x, -9000, w, 9000 + GS);   // far trunks
    ctx.fillStyle = 'rgba(130,160,168,.08)'; ctx.fillRect(x - 5, -9000, 6, 9000 + GS); }
  g = ctx.createLinearGradient(0, GS - 1400, 0, GS); g.addColorStop(0, 'rgba(110,138,146,0)'); g.addColorStop(1, 'rgba(118,146,152,.34)'); ctx.fillStyle = g; ctx.fillRect(XM - 400, GS - 1400, 16400, 1400);   // mist
  for (let k = 0; k < 30; k++) { const x = XM + 340 + k * 410 + (hash(k * 5.3) - .5) * 160; tree80(x, GS + 70, 120 + hash(k * 2.3) * 70, k * 3.7 + 1, .86); }
  g = ctx.createLinearGradient(0, -4200, 0, -2300); g.addColorStop(0, 'rgba(5,10,12,.9)'); g.addColorStop(1, 'rgba(5,10,12,0)'); ctx.fillStyle = g; ctx.fillRect(XM - 400, -9000, 16400, 6800);   // canopy shadow
  g = ctx.createLinearGradient(0, GS - 4, 0, GS + 1300); g.addColorStop(0, '#3e4339'); g.addColorStop(.25, '#2a2c24'); g.addColorStop(1, '#0c0e0b'); ctx.fillStyle = g; ctx.fillRect(XM - 400, GS, 16400, 8000);   // forest floor
  ctx.fillStyle = 'rgba(170,190,180,.1)'; ctx.fillRect(XM - 400, GS - 2, 16400, 3);
  for (let k = 0; k < 160; k++) { const x = XM + hash(k * 2.9) * 9000, y = GS + 30 + Math.pow(hash(k * 4.1), 1.7) * 1100; ctx.fillStyle = `rgba(${44 + 30 * hash(k)},${40 + 22 * hash(k + 2)},28,${.35 + .3 * hash(k * 9)})`; ctx.beginPath(); ctx.ellipse(x, y, 18 + 26 * hash(k + 1), 5 + 7 * hash(k + 3), hash(k) * 3, 0, TAU); ctx.fill(); }   // leaf litter
  if (haze > .001) { g = ctx.createLinearGradient(0, GS - 1500, 0, GS + 40); g.addColorStop(0, 'rgba(16,28,34,0)'); g.addColorStop(1, `rgba(34,52,60,${haze})`); ctx.fillStyle = g; ctx.fillRect(XM - 400, GS - 1500, 16400, 1540); }
  ctx.restore();
  /* the mouth: rock face to the left of the edge (inside), an overhang above; cold daylight on the floor */
  g = ctx.createLinearGradient(XM - 520, 0, XM, 0); g.addColorStop(0, 'rgba(2,4,6,0)'); g.addColorStop(1, 'rgba(2,4,6,.42)'); ctx.fillStyle = g; ctx.fillRect(XM - 520, -9000, 540, 9000 + GS + 8000);
  ctx.beginPath(); ctx.moveTo(XM - 700, -9000); ctx.lineTo(XM + 1250, -9000); ctx.lineTo(XM + 1250, GS - 3050); ctx.lineTo(XM + 760, GS - 2780); ctx.lineTo(XM + 420, GS - 2330); ctx.lineTo(XM + 150, GS - 2130); ctx.lineTo(XM - 120, GS - 2060); ctx.lineTo(XM - 700, GS - 2000); ctx.closePath();
  g = ctx.createLinearGradient(0, GS - 3100, 0, GS - 2000); g.addColorStop(0, '#1b262c'); g.addColorStop(1, '#33444c'); ctx.fillStyle = g; ctx.fill(); ctx.fillStyle = 'rgba(190,210,218,.1)'; ctx.fillRect(XM - 120, GS - 2066, 270, 5);
  ctx.beginPath(); ctx.moveTo(XM - 700, GS - 2000); ctx.lineTo(XM - 120, GS - 2060); ctx.lineTo(XM + 150, GS - 2130); ctx.lineTo(XM + 420, GS - 2330); ctx.lineTo(XM + 760, GS - 2780); ctx.lineTo(XM + 1250, GS - 3050); ctx.lineTo(XM + 1250, GS - 2780); ctx.lineTo(XM + 800, GS - 2450); ctx.lineTo(XM + 500, GS - 2060); ctx.lineTo(XM, GS - 1820); ctx.lineTo(XM - 700, GS - 1820); ctx.closePath(); ctx.fillStyle = 'rgba(2,4,6,.4)'; ctx.fill();
  lightPatch(XM + 380, GS + 80, 1300, .13, '#b8d4dc', .26); lightPatch(XM + 650, GS - 500, 900, .05, '#b8d4dc');
  ctx.restore();
}
function hall80(t, haze) { hall60(t, haze); forest80(t, haze); }
/* ---------- 8c render-time cache (shot 8c only): forest80 (haze 0) and the two trunks never change, so they are rasterised ONCE into world-space canvases (0.5 px per world px x RS, >= the largest 8c zoom) and blitted per frame with the camera transform. window.DBG80.nocache = true draws the live version (QA compares the two). ---------- */
const BG80 = { X0: 4800, Y0: -1900, WW: 4400, HH: 4200 };
function bgBuild80(kind) {
  if (BG80[kind]) return BG80[kind];
  const sc = .5 * RS, c = document.createElement('canvas'); c.width = Math.ceil(BG80.WW * sc); c.height = Math.ceil(BG80.HH * sc); const x = c.getContext('2d');
  const keepCtx = ctx, keepCam = Object.assign({}, camera); ctx = x;
  Object.assign(camera, { x: BG80.X0 + (W / 2) / sc, y: BG80.Y0 + (H / 2) / sc, zoom: sc, sx: 0, sy: 0, rotation: 0, orbit: 0 });
  try { if (kind === 'forest') forest80(0, 0); else { const R = RUN80, base = X60.YB + 42; pushCam(1); if (kind === 'trunkB') tree80(R.XT + 1250, base + 60, 260, 23, 1); else if (kind === 'treeA') tree80(R.XT, base, R.TW, 11, 1); else stump80live(); ctx.restore(); } }
  finally { ctx = keepCtx; Object.assign(camera, keepCam); }
  return BG80[kind] = c;
}
function bgBlit80(kind) { const c = bgBuild80(kind); pushCam(1); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, BG80.X0, BG80.Y0, BG80.WW, BG80.HH); ctx.restore(); }
/* ---------- 8e: the middle tree snaps at the tail's height ----------
   SNAP80.by = the world y where the real sleeper.js tail crosses the trunk centre (x = RUN80.XT) at 210.25-210.30 (QA re-measures it from SLP.tailPts: ~35, i.e. ~270 px above every head).
   One jagged break line (jag80) splits the trunk: the STUMP (below; static after the snap, cached) and the UPPER part (above; its own tall cached canvas, 2 tints).
   The upper part rotates about the break's back edge AWAY from the camera (2.5D: drawn in 56 horizontal strips; a point s px above the break goes to
   y' = by - f (s cos th + kd s sin th), x' = XT + (x - XT) f, f = 1 / (1 + s sin th / Dc): shorter, narrower and hazier as it tips back), never sideways: it stays in the trunk's own column, above the break. */
const SNAP80 = { crack: 210.24, t: 210.30, lean0: 210.34, lean1: 211.84, pw: 2.6, thEnd: 72 * D2R, by: 36, kd: .32, Dc: 2000, drop: 5, lift: .42 };
window.SNAP80 = SNAP80;
const jag80 = x => { const d = x - RUN80.XT, i = Math.floor((d + 600) / 17), f = (d + 600) / 17 - i, h = k => (hash(k * 3.7 + 41) - .5) * 30 * (1 - .5 * Math.abs(Math.sin(k * 1.3))); return SNAP80.by + 9 * Math.sin(d * .045) + lerp(h(i), h(i + 1), f); };
function jagPath80(below) { const X0 = RUN80.XT - 600, X1 = RUN80.XT + 600; ctx.beginPath(); ctx.moveTo(X0, below ? 4000 : -9500); for (let x = X0; x <= X1; x += 17) ctx.lineTo(x, jag80(x)); ctx.lineTo(X1, below ? 4000 : -9500); ctx.closePath(); }
function splinters80(up) {   // pale wood splinters along the break (beige / grey wood, no red); up = 1 on the stump (spikes point up), -1 under the upper part
  const R = RUN80, x0 = R.XT - R.TW / 2 + 6, x1 = R.XT + R.TW / 2 - 6;
  ctx.save(); ctx.lineJoin = 'round';
  ctx.beginPath(); for (let x = x0; x <= x1; x += 6) ctx.lineTo(x, jag80(x)); for (let x = x1; x >= x0; x -= 6) ctx.lineTo(x, jag80(x) + 9 * up); ctx.closePath(); ctx.fillStyle = 'rgba(176,164,134,.85)'; ctx.fill();   // the raw wood band
  for (let k = 0; k < 13; k++) { const x = x0 + (k + .5) / 13 * (x1 - x0) + (hash(k * 5.1 + (up > 0 ? 3 : 9)) - .5) * 14, y = jag80(x), L = (14 + 30 * hash(k * 2.3 + up)) * up, w = 5 + 7 * hash(k * 7.7);
    ctx.fillStyle = k % 3 ? '#a3967a' : '#c2b596'; ctx.beginPath(); ctx.moveTo(x - w, y + 4 * up); ctx.lineTo(x + (hash(k) - .5) * 8, y - L); ctx.lineTo(x + w, y + 4 * up); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle = 'rgba(40,36,28,.55)'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let x = x0; x <= x1; x += 6) ctx.lineTo(x, jag80(x) + 9 * up); ctx.stroke();
  ctx.restore();
}
function stump80live() { const R = RUN80; ctx.save(); jagPath80(true); ctx.clip(); tree80(R.XT, X60.YB + 42, R.TW, 11, 1); ctx.restore(); splinters80(1); }
const UP80 = { X0: 0, Y0: -9000, WW: 1200, HH: 0, sc: 0, c: null, fog: null };
function upperBuild80() {   // the upper part on its own canvas (x XT-600..XT+600, y -9000..by+60), plus a mist-tinted copy for the depth haze
  if (UP80.c) return UP80; const R = RUN80; UP80.X0 = R.XT - 600; UP80.HH = SNAP80.by + 60 - UP80.Y0; UP80.sc = .5 * RS;
  const mk = () => { const c = document.createElement('canvas'); c.width = Math.ceil(UP80.WW * UP80.sc); c.height = Math.ceil(UP80.HH * UP80.sc); return c; };
  const c = mk(), keepCtx = ctx, keepCam = Object.assign({}, camera); ctx = c.getContext('2d');
  Object.assign(camera, { x: UP80.X0 + (W / 2) / UP80.sc, y: UP80.Y0 + (H / 2) / UP80.sc, zoom: UP80.sc, sx: 0, sy: 0, rotation: 0, orbit: 0 });
  try { pushCam(1); ctx.save(); jagPath80(false); ctx.clip(); tree80(R.XT, X60.YB + 42, R.TW, 11, 1); ctx.restore(); splinters80(-1); ctx.restore(); } finally { ctx = keepCtx; Object.assign(camera, keepCam); }
  const f = mk(), fx = f.getContext('2d'); fx.drawImage(c, 0, 0); fx.globalCompositeOperation = 'source-atop'; fx.fillStyle = '#6f8a91'; fx.fillRect(0, 0, f.width, f.height);
  UP80.c = c; UP80.fog = f; return UP80;
}
const snapTh80 = t => { const S = SNAP80; if (t < S.lean0) return 0; if (t < S.lean1) return S.thEnd * Math.pow((t - S.lean0) / (S.lean1 - S.lean0), S.pw); const a = t - S.lean1; return S.thEnd + 2.6 * D2R * Math.exp(-a / .16) * Math.sin(a * 17);   // ease-in, then it lodges in the canopy behind: one small rebound, still by ~212.3
};
window.snapTh80 = snapTh80;
function upperMap80(t, s) {   // s = world px above the break -> [y', f] (world coords; x' = XT + (x - XT) f)
  const S = SNAP80, th = snapTh80(t), f = 1 / (1 + Math.max(0, s) * Math.sin(th) / S.Dc), drop = S.drop * ss(S.t, S.t + .04, t) - S.lift * RUN80.TW * Math.sin(th);   // lift: hinged at the back edge, the front of the break rises as it tips back (a gap opens above the stump)
  return [S.by + drop - f * s * (Math.cos(th) + S.kd * Math.sin(th)), f];
}
window.upperMap80 = upperMap80;
function upper80(t) {
  const U = upperBuild80(), S = SNAP80, R = RUN80, th = snapTh80(t), sMin = S.by - (U.Y0 + U.HH), sMax = S.by - U.Y0, box = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 };
  pushCam(1); ctx.imageSmoothingEnabled = true;
  const N = 56, sAt = i => sMin + (sMax - sMin) * Math.pow(i / N, 1.8), vTop = camera.y - (H / 2 + 300) / camera.zoom, vBot = camera.y + (H / 2 + 300) / camera.zoom;   // strips, finer near the break
  for (let i = 0; i < N; i++) { const s0 = sAt(i), s1 = sAt(i + 1), [yb, f0] = upperMap80(t, s0), [yt, f1] = upperMap80(t, s1), f = (f0 + f1) / 2; if (yb < vTop || yt > vBot) continue;
    const srcY = (S.by - s1 - U.Y0) * U.sc, srcH = (s1 - s0) * U.sc, dx = R.XT + (U.X0 - R.XT) * f, dw = U.WW * f;
    ctx.globalAlpha = 1; ctx.drawImage(U.c, 0, srcY, U.c.width, srcH, dx, yt - .5, dw, yb - yt + 1);
    const fogA = Math.min(.75, .62 * (1 - f) + .1 * Math.sin(th) * Math.min(1, Math.max(0, s1) / 900)); if (fogA > .01) { ctx.globalAlpha = fogA; ctx.drawImage(U.fog, 0, srcY, U.fog.width, srcH, dx, yt - .5, dw, yb - yt + 1); }
    if (s1 > 0) { box.x0 = Math.min(box.x0, R.XT - R.TW * .6 * f); box.x1 = Math.max(box.x1, R.XT + R.TW * .6 * f); box.y0 = Math.min(box.y0, yt); box.y1 = Math.max(box.y1, yb); } }
  ctx.globalAlpha = 1;
  if (th > .01) {   // the break face of the upper part tips into view (raw pale wood, growth rings in grey-brown)
    const rx = R.TW * .5, ry = rx * .42 * Math.sin(th), cy = upperMap80(t, 0)[0] - ry * .2;
    ctx.fillStyle = '#b1a483'; ctx.beginPath(); ctx.ellipse(R.XT, cy, rx, ry, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(96,86,64,.5)'; ctx.lineWidth = 2; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.ellipse(R.XT + 6, cy, rx * k / 4.2, ry * k / 4.2, 0, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = '#9a8c6c'; for (let k = 0; k < 9; k++) { const x = R.XT - rx + (k + .5) / 9 * 2 * rx, yy = cy + ry * Math.sqrt(Math.max(0, 1 - Math.pow((x - R.XT) / rx, 2))), L = (10 + 22 * hash(k * 3.3)) * Math.min(1, th * 3); ctx.beginPath(); ctx.moveTo(x - 6, yy - 2); ctx.lineTo(x + (hash(k) - .5) * 6, yy + L); ctx.lineTo(x + 6, yy - 2); ctx.closePath(); ctx.fill(); } }
  ctx.restore(); window.UPPER80 = { t, th, box };
}
function crack80(t) {   // 210.24-210.30: the crack opens across the trunk at the break (thin dark line, pale edges); hidden in the swat dust
  const S = SNAP80, k = ss(S.crack, S.t, t); if (k <= 0 || t >= S.t) return; const R = RUN80, x0 = R.XT - R.TW / 2 + 4, x1 = R.XT - R.TW / 2 + 4 + (R.TW - 8) * Math.min(1, k * 1.2);
  pushCam(1); ctx.strokeStyle = `rgba(190,178,148,${.8 * k})`; ctx.lineWidth = 7; ctx.beginPath(); for (let x = x1; x >= x0; x -= 6) ctx.lineTo(x, jag80(x)); ctx.stroke();
  ctx.strokeStyle = `rgba(18,16,12,${.9 * k})`; ctx.lineWidth = 3; ctx.beginPath(); for (let x = x1; x >= x0; x -= 6) ctx.lineTo(x, jag80(x)); ctx.stroke(); ctx.restore();
}
function mainTree80(t, cached) {   // the middle trunk, intact before the snap, stump + upper part after it
  if (t < SNAP80.t) { if (cached) bgBlit80('treeA'); else { pushCam(1); tree80(RUN80.XT, X60.YB + 42, RUN80.TW, 11, 1); ctx.restore(); } crack80(t); return; }
  upper80(t); if (cached) bgBlit80('stumpA'); else { pushCam(1); stump80live(); ctx.restore(); }
}
function chips80(t) {   // wood chips / bark bits from the break at the snap: small, light, thrown up and out, gone in .65 s (well above every head)
  const a = t - SNAP80.t; if (a < 0 || a > .65) return; pushCam(1); const R = RUN80;
  for (let j = 0; j < 18; j++) { const h1 = hash(j * 4.3 + 77), h2 = hash(j * 2.9 + 13), h3 = hash(j * 6.1 + 5), x = R.XT + (h1 - .5) * 240 + (h1 - .5) * 760 * a, y = SNAP80.by + (h2 - .5) * 30 - (180 + 300 * h2) * a + 700 * a * a, al = (1 - ss(.35, .65, a)) * ss(0, .03, a);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a * (6 + 9 * h3) + j); ctx.fillStyle = j % 3 ? `rgba(160,148,118,${al})` : `rgba(44,40,32,${al})`; ctx.fillRect(-(5 + 7 * h3), -(2 + 2 * h2), 2 * (5 + 7 * h3), 2 * (2 + 2 * h2)); ctx.restore(); }
  ctx.restore();
}
function leaves80(t) {   // a few leaves drifting down from the shaken canopy while the top tips back, more when it lodges (211.84); slow, light
  if (t < 210.5) return; pushCam(1); const R = RUN80;
  for (let j = 0; j < 26; j++) { const h1 = hash(j * 3.9 + 201), h2 = hash(j * 5.7 + 7), h3 = hash(j * 1.3 + 99), t0 = j < 14 ? 210.5 + j * .09 : SNAP80.lean1 + (j - 14) * .05, a = t - t0; if (a < 0 || a > 3.2) continue;
    const x = R.XT + (h1 - .5) * 900 + 50 * Math.sin(a * (1.6 + h2) + j), y = -1650 - 120 * h2 + (150 + 90 * h3) * a, al = .75 * ss(0, .2, a) * (1 - ss(2.5, 3.2, a));
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(a * 2.4 + j) * 1.1 + j); ctx.fillStyle = j % 4 ? `rgba(72,88,64,${al})` : `rgba(96,92,58,${al})`; ctx.beginPath(); ctx.ellipse(0, 0, 13 + 6 * h1, 5 + 2 * h2, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
/* ---------- dust: the run's footfalls (same recipe as scene 6), the swat cloud, the trunk puff, bark flecks / leaves ---------- */
function dust80(t) {
  pushCam(1); const sc = SLP60.scale;
  for (const e of EV80) {
    const GS = X60.GS + dyS80(e.t);
    const a = t - e.t; if (a < 0) break; if (a > 2.0) continue; const ex = evX80(e), sxe = w2s(ex, GS, 1)[0]; if (sxe < -500 || sxe > 1220) continue;   // feet far outside the frame: nothing to see
    if (a < 1.3) for (let j = 0; j < 5; j++) { const h1 = hash(e.id * 17 + j * 7), h2 = hash(e.id * 23 + j * 11), vx = (h1 - .3) * 640 * sc, vy = -(220 + h2 * 480) * Math.min(1.3, e.w) * sc;   // kicked pebbles / earth flecks, same recipe as scene 6
      const x = ex + vx * a, y = Math.min(GS, GS + vy * a + 1300 * sc * a * a); { const q = w2s(x, y, 1)[0]; if (q < -60 || q > 780) continue; } ctx.fillStyle = `rgba(53,48,43,${.85 * (1 - a / 1.3)})`; ctx.beginPath(); ctx.ellipse(x, y - 6 * sc, (14 + h2 * 18) * sc, (9 + h1 * 11) * sc, a * 6, 0, TAU); ctx.fill(); }
    for (let j = 0; j < 6; j++) {
      const h1 = hash(e.id * 13 + j), h2 = hash(e.id * 29 + j * 3), h3 = hash(e.id * 41 + j * 5), k = 1 - Math.exp(-a * 1.7), vx = ((h1 - .5) * 420 * e.w - 120) * sc, vy = -(70 + h2 * 150) * e.w * sc;
      const r = (60 + h3 * 90) * (.7 + .3 * e.w) * (1 + a * 1.2) * sc, al = .26 * Math.min(1, e.w) * Math.pow(clamp(1 - a / 2.0), 1.4) * ss(0, .06, a); if (al < .005) continue;
      const x = ex + (h2 - .5) * 220 * sc + vx * k / 1.7, y = GS - 20 * sc + vy * k / 1.7 * .6; { const q = w2s(x, y, 1), rr = r * 1.35 * camera.zoom; if (q[0] + rr < -4 || q[0] - rr > 724 || q[1] + rr * .6 < -4 || q[1] - rr * .6 > 1284) continue; }   // off-screen puffs are skipped (nothing visible changes)
      const g = ctx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(122,130,128,${al})`); g.addColorStop(1, 'rgba(122,130,128,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, r * 1.35, r * .8, 0, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}
function cloud80(t, cx, cy, R, t0, rise, fall, a0, seed) {   // a dust cloud made of soft ellipses; opaque-ish at its core (it HIDES what is inside), grows + drifts right, fades
  const a = t - t0; if (a < -.001 || a > fall + .6) return; const env = ss(0, rise, a) * (1 - ss(fall * .35, fall, a)); if (env < .004) return;
  pushCam(1);
  for (let j = 0; j < 22; j++) { const h1 = hash(seed + j * 3.1), h2 = hash(seed + j * 5.7), h3 = hash(seed + j * 7.3), k = 1 - Math.exp(-a * 2.2), px = cx + (h1 - .45) * R * 1.5 + 260 * k * (.4 + h3), py = cy - h2 * R * .9 * (.4 + k) - 40 * k, r = R * (.32 + .42 * h3) * (.5 + .6 * k + .25 * a);
    const g = ctx.createRadialGradient(px, py, 2, px, py, r); g.addColorStop(0, `rgba(116,112,102,${.78 * env})`); g.addColorStop(.6, `rgba(104,102,96,${.4 * env})`); g.addColorStop(1, 'rgba(100,100,96,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(px, py, r * 1.3, r * .85, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}
const TIP80 = { a: 210.12, b: 210.34 };   // the tail tip swings in from behind the trunk, through the low dust surge, and is swallowed by the swat cloud; it stops >= 100 world px short of Jack (QA measures the gap)
function tip80(t) {
  if (t < TIP80.a || t > TIP80.b) return; const R = RUN80, e = ss(TIP80.a, TIP80.a + .05, t) * (1 - ss(TIP80.b - .07, TIP80.b, t)); if (e < .01) return;
  const u = ss(X80.swat - .11, X80.swat + .02, t), tipx = R.XJ0 + 520 + (150 - 520) * u, yb = X60.YB - 150, L = 400, n = 14; pushCam(1);
  const pts = []; for (let i = 0; i <= n; i++) { const q = i / n; pts.push([tipx + q * L, yb - 40 * Math.sin(q * 2.2) - 26 * q * (1 - u), 7 + 74 * Math.pow(q, .8)]); }
  ctx.globalAlpha = e; ctx.fillStyle = '#2b2723'; ctx.beginPath(); for (let i = 0; i <= n; i++) ctx.lineTo(pts[i][0], pts[i][1] - pts[i][2] / 2); for (let i = n; i >= 0; i--) ctx.lineTo(pts[i][0], pts[i][1] + pts[i][2] / 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4d463f'; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i <= n; i++) ctx.lineTo(pts[i][0], pts[i][1] - pts[i][2] / 2 + 5); ctx.stroke();
  ctx.fillStyle = 'rgba(70,64,58,.55)'; for (let i = 2; i < n; i += 2) { ctx.beginPath(); ctx.ellipse(pts[i][0], pts[i][1], 10 + pts[i][2] * .18, 6 + pts[i][2] * .12, -.2, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1; window.TIP80 = { t, x: tipx, e }; ctx.restore();
}
function burst80(t) {   // one dust burst from where the cloud closes over Jack: a few puffs thrown up and right, growing and fading in .8 s (same colours / gradient recipe as the footfall dust)
  const a = t - (X80.swat - .02); if (a < 0 || a > .85) return; pushCam(1); const R = RUN80, x0 = R.XJ0 + 40, y0 = X60.YB - 30;
  for (let j = 0; j < 9; j++) { const h1 = hash(900 + j * 3.1), h2 = hash(900 + j * 5.3), h3 = hash(900 + j * 7.7), k = 1 - Math.exp(-a * 3.2), x = x0 + (60 + h1 * 520) * k + (h2 - .5) * 120, y = y0 - (80 + h2 * 380) * k, r = (60 + 90 * h3) * (.5 + 1.1 * k), al = .46 * (1 - ss(.15, .85, a)) * ss(0, .05, a);
    const g = ctx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(122,122,114,${al})`); g.addColorStop(1, 'rgba(122,122,114,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, r * 1.25, r * .9, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function flecks80(t) {   // bark flecks + a few leaves shaken down by the hit: small, slow, harmless
  const a = t - X80.hit; if (a < 0 || a > 2.6) return; pushCam(1); const bx = RUN80.XT - RUN80.TW / 2 - 20;
  for (let j = 0; j < 16; j++) { const h1 = hash(j * 3.3 + 5), h2 = hash(j * 7.1 + 2), h3 = hash(j * 1.9), x = bx - 20 + (h1 - .5) * 420 + 30 * Math.sin(a * 2 + j), y = -1100 + h2 * 700 + 260 * a * (.6 + h3) + 40 * Math.sin(a * 3 + j * 2), al = (1 - ss(1.6, 2.6, a)) * ss(0, .15, a) * .8;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a * (1 + h3 * 2) + j); ctx.fillStyle = j % 3 ? `rgba(46,44,30,${al})` : `rgba(78,92,70,${al})`; ctx.beginPath(); ctx.ellipse(0, 0, 18 + 12 * h1, 7 + 5 * h2, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
/* ---------- the three: standing as at the end of scene 7, then running (engine runLegs / runArms) ---------- */
const JACK_E80 = [[189.38, 'wor4'], [189.46, 'shk4'], [191.3, 'wor4'], [192.60, 'bfl4'], [195.2, 'wor4'], [195.85, 'shk4'], [197.60, 'gulp'], [198.4, 'wor4'], [202.83, 'shm4'], [206.4, 'wor4'], [207.0, 'shk4'], [208.7, 'wor4'], [209.08, 'shk4'], [210.38, 'shk4'], [210.68, 'dod4'], [211.5, 'shm4'], [212.4, 'tired']];
const DAN_E80 = [[189.38, 'grm4'], [189.58, 'alr4'], [190.38, 'shk4'], [191.9, 'alr4'], [192.54, 'grm4'], [195.2, 'alr4'], [195.97, 'shk4'], [197.04, 'shk4'], [197.9, 'grm4'], [202.83, 'alr4'], [206.86, 'alr4'], [207.7, 'shk4'], [210.38, 'shk4'], [211.3, 'alr4']];
const NIR_E80 = [[189.38, 'hrd4'], [189.52, 'cur4'], [190.4, 'tak4'], [192.54, 'acc4'], [194.8, 'tak4'], [195.91, 'cur4'], [197.6, 'cur4'], [198.5, 'tak4'], [206.4, 'tak4'], [206.86, 'cur4'], [208.0, 'cur4'], [210.38, 'cur4'], [211.4, 'tak4']];
/* popups [who, kind, t0, hold]: in .28 s · hold .6–1.2 s · out .25 s ; at most one per person per cue / reaction / SFX window */
const POP80 = [
  ['D', 'bang', 190.55, .9],    // Dan's gasp 190.38
  ['N', 'ques', 190.80, .8],
  ['J', 'sweat', 191.00, .8],
  ['N', 'bang', 192.70, .9],    // R10 Niran
  ['D', 'dots', 193.00, .8],
  ['J', 'ques', 193.30, .8],
  ['J', 'bang', 195.95, .8],    // sleeper_panic 195.77
  ['N', 'bang', 196.05, .7],
  ['D', 'dots', 196.25, .5],
  ['D', 'bang', 197.12, .7],    // D11 "วิ่ง!" 197.04
  ['J', 'sweat', 197.35, .7],
  ['N', 'sweat', 197.45, .6],
  ['J', 'sweat', 203.20, 1.2],  // J10 202.83
  ['D', 'dots', 203.80, .9],
  ['N', 'ques', 204.30, .9],
  ['N', 'bang', 206.95, .7],    // R11 206.86
  ['D', 'bang', 207.20, .7],
  ['J', 'dots', 207.70, 1.0],   // Jack's gasp 207.01
  ['J', 'bang', 209.20, .75],   // Jack's shout 209.08
  ['D', 'bang', 210.80, .8],    // the hit 210.68
  ['N', 'bang', 210.90, .8],
  ['J', 'dots', 211.20, 1.0],   // Jack dazed
];
const popEnd80 = p => p[2] + .53 + p[3];
const sfxLag80 = { alarm: [.08, .14, .20], pulse: [.08, .14, .20], panic: [.08, .14, .20], run: [.08, .14, .20], hit: [.08, .14, .20] };   // J, N, D reaction onsets after the Sleeper's SFX (≤ .25 s, .06 apart); every flinch envelope starts AT its lag (no anticipation)
const rx80 = (t, t0, lag, tau) => { const a = t - t0 - lag; return a < 0 ? 0 : (1 - Math.exp(-a / .04)) * Math.exp(-a / tau); };
const flinch80 = (t, k) => .45 * rx80(t, X80.alarm, sfxLag80.alarm[k], .35) + 1.0 * rx80(t, X80.pulse, sfxLag80.pulse[k], .4) + .8 * rx80(t, X80.panic, sfxLag80.panic[k], .5) + .5 * rx80(t, X80.run, sfxLag80.run[k], .3);
window.SFXLAG80 = sfxLag80;
const PUSH80 = t => .15 * ss(210.0, X80.end, t);   // 8c: +15 % (x the shot's own slow .35->.376 creep = ~18 % in total) zoom over 210.0-212.89 (the only shot allowed past the 6-12 % cue rule), smoothstep = no jerk
const easeOutFall80 = (u, v) => 1 - Math.pow(1 - u, 2.2) - .05 * Math.sin(PI * v);   // ease-out slide down the trunk, then one small bounce UP (v = 0..1 just after he lands: hips rise ~7 px and settle)
/* Dan / Niran turn to Jack when the whack lands (trigger = 210.25, the swat: the first thing they hear/see; the tree hit follows .43 s later): head leads, the body yaws through frontal and flips to face left; done <= .2 s after 210.25. They also step half a pace back (+x) over .35 s, no footstep sounds. */
const TURN80 = { N: [.04, .16], D: [.06, .18] };   // [start, end] seconds after 210.25
const turnP80 = (t, L) => ss(X80.swat + L[0], X80.swat + L[1], t);
const FALL80 = { flip: .12, t0: .14, t1: .70, bounce: .18, tumble: .22, xSeat: 0 }; FALL80.xSeat = RUN80.XJR + 38;   // seat x: hips ~ the foot of the trunk's left flank (tuned on frames); he sits facing left, back to the trunk, as scene 9 opens
window.FALL80 = FALL80;
function jackRun80(t) {
  const fw = 1, jx = x => x, D0 = RUN80.DJ(t), a0 = 14 * ss(0, 40, D0), mod = a0 * Math.sin(TAU * D0 / RN.Dc + 1.1), Dm = D0 + mod;
  const run = ss(RUN80.jT0 - .05, RUN80.jT0 + .25, t), R = runLegs(Dm + 20, fw, .55), St = standLG(fw, .5), LG = lgMix(St, R, run), arms = runArms(R), foot = runFoot(Dm + 20, .5), hitch = foot.st ? 1 : 0;
  return { X: X60.jX + Dm, LG, run, an: [lerp(.1, arms[0][0], run), lerp(.3, arms[0][1], run)], af: [lerp(.08, arms[1][0], run), lerp(.25, arms[1][1], run)], hitch };
}
function runner80(t, X0, Dfn, t0, tS, off, seed) {
  const fw = 1, D0 = Dfn(t), run = ss(t0 - .05, t0 + .25, t) * (1 - ss(tS - .15, tS + .35, t)), R = runLegs(D0 + off, fw, .5), St = standLG(fw, .5), LG = lgMix(St, R, run), arms = runArms(R);
  return { X: X0 + D0, LG, run, an: [lerp(.1, arms[0][0], run), lerp(.3, arms[0][1], run)], af: [lerp(.08, arms[1][0], run), lerp(.25, arms[1][1], run)] };
}
function cast80(t) {
  const fw = 1, sp = spk80(t), env = envAt(t) || 0, nod = n => (sp.name === n ? env * sp.w : 0), tr = trem80(t), RN0 = RUN80;
  const AJ = armsAt9(0, t, 3, 0, .26), AD = armsAt9(0, t, 9, 0, .3), AN = armsAt9(0, t, 31, 0, .2);
  const br = (ph, a) => a * Math.sin(2.3 * t + ph), shift = (ph, a) => a * Math.sin(.4 * t + ph), tremX = (ph, a) => tr * a * Math.sin(t * 9.5 + ph);
  const stX = X => X, Wj = jackRun80(t), Wd = runner80(t, X60.dX, RN0.DD, RN0.dT0, RN0.dTs, 40, 1), Wn = runner80(t, X60.nX, RN0.DN, RN0.nT0, RN0.nTs, 110, 2);
  /* looks: up at the Sleeper, then the speaker, then forward (running) with glances back; a SFX makes them look round within .10 / .17 / .24 s */
  const sfxLook = (k, ts) => { let v = 0; for (const [t0, hold] of ts) { const a = t - (t0 + sfxLag80.alarm[k]); v = Math.max(v, ss(0, .2, a) * (1 - ss(hold, hold + .5, a))); } return v; };
  const lookTo = (me, base, myX, k) => { let b = base; if (sp.name && sp.name !== me) { const sx = sp.name === 'แจ็ค' ? Wj.X : sp.name === 'แดน' ? Wd.X : Wn.X; b = lerp(b, sx > myX ? .85 : -.55, sp.w * .8); } return b; };
  const upG = ss(135.25, 135.6, t) * (1 - sp.w * .8) * (1 - .8 * ss(197.2, 197.6, t));
  const fJ = flinch80(t, 0), fN = flinch80(t, 1), fD = flinch80(t, 2), rea = bump80(t, 191.1, .5);
  const back = (k, a, b) => ss(a + sfxLag80.run[k], a + sfxLag80.run[k] + .2, t) * (1 - ss(b - .2, b, t));   // glance back
  /* ---- Jack: edgy, limping, last ---- */
  const jRunK = Wj.run, flying = t >= X80.fl0 && t < X80.fl1, afterHit = t >= X80.fl1;
  const jl0 = .85 + .04 * Math.sin(t * 1.3), jl = lerp(lookTo('แจ็ค', jl0, Wj.X), -.62, Math.max(.8 * back(0, 198.4, 200.4), .85 * (ss(206.8, 207.4, t) * (1 - ss(209.4, 209.9, t))), .9 * ss(209.9, 210.15, t) * (1 - ss(X80.fl0, X80.fl0 + .02, t))));
  const jb = { X: Wj.X, Y: X60.YB, fw, LG: Wj.LG, walk: 0, lean: .04 + .02 * Math.sin(t * 1.1) - .06 * fJ + br(1, .008) + jRunK * (.15 + .07 * Wj.hitch - .03 * ss(203, 206.5, t)), hx: shift(1.3, 3) - 5 * fJ + tremX(1, 1.3) * (1 - jRunK), packBottle: true, armShadow: true,
    E: exprAtT(JACK_E80, t), mouth: mouth80(t, 'แจ็ค'), wind: 0, rimA: .26, rim: '#a8d4d0', tilt: .03 + .05 * nod('แจ็ค') + .04 * jRunK * Math.sin(t * 7) + .02 * Math.sin(t * .8), look: jl, lookY: -.16 * upG + .04 * Math.sin(t * .6) + .05 * jRunK, up9: true };
  const idJ = .03 * Math.sin(t * 1.2);
  let jOpt = Object.assign({}, jb, { an: Wj.an, af: Wj.af, hN: 'relax', hF: 'relax' });
  const jIdle = armsAt9(0, t, 3, 0, .26); if (Wj.run < .5) jOpt = Object.assign(jOpt, { an: [jIdle.an[0] + idJ, jIdle.an[1] + idJ * 1.4], af: [jIdle.af[0] + .025 * Math.sin(t * 1.1 + 1), jIdle.af[1] + .03 * Math.sin(t * 1.5)] });
  let jX = jb.X, jY = jb.Y, jAng = 0, jAlpha = 1, jFw = fw;
  if (flying) {   // 210.38–210.68: only a shadow in the dust: thrown forward, head down, off the ground; the Sleeper is behind the cloud and never touches him on screen
    const u = (t - X80.fl0) / (X80.fl1 - X80.fl0), xr = X60.jX + RN0.DJ(X80.fl0) + 14 * Math.sin(TAU * RN0.DJ(X80.fl0) / RN.Dc + 1.1) * ss(0, 40, RN0.DJ(X80.fl0));
    jX = lerp(xr, RN0.XJR + 10, eio(u)); jY = X60.YB - 170 * Math.sin(PI * u) * (1 - .35 * u); jAng = .62 * Math.sin(PI * Math.min(1, u * .95)) + .12; jAlpha = .5; jOpt.LG = lgMix(standLG(fw, .5), runLegs(110, fw, .55), .9); jOpt.an = [1.0, 1.9]; jOpt.af = [.7, 1.6]; jOpt.lean = .3; jOpt.E = exprAtT(JACK_E80, t);
  } else if (afterHit) {   // 8c: 210.68 hits the trunk (hand on the bark, small bounce) -> .12 s turns round (hidden by the trunk puff) -> .14-.62 s slumps down the trunk (ease-out-back = one small bounce) -> sits with his back to the trunk, dazed, hand on the thigh, till 212.89
    const a = t - X80.hit, FL = FALL80.flip, u = clamp((a - FALL80.t0) / (FALL80.t1 - FALL80.t0)), k = easeOutFall80(u, clamp((a - FALL80.t1) / FALL80.bounce)), bounce = Math.exp(-a / .16) * Math.sin(a * 22) * -9 - 14 * Math.exp(-a / .12), rev = a >= FL;
    const fwJ = rev ? -1 : 1, tgN = rev ? [lerp(86, 52, ss(.14, .7, a)), lerp(12, 88, ss(.14, .7, a))] : [lerp(30, 84, ss(0, .25, a)), lerp(-10, 6, ss(0, .3, a))], tgF = rev ? [lerp(28, 34, ss(.2, .9, a)), lerp(66, 98, ss(.2, .9, a))] : [lerp(10, 18, ss(.3, 1.1, a)), lerp(60, 78, ss(.3, 1.1, a))];
    jFw = fwJ; jX = lerp(RN0.XJR + 10 + bounce, FALL80.xSeat, rev ? k : 0); jY = X60.YB;
    jOpt.fw = fwJ; jOpt.LG = rev ? lgMix(standLG(-1, .55), sitLG(-1, 0, { h: 22, d: 74 }), k) : standLG(fw, .55); jOpt.walk = 0; jOpt.tN = tgN; jOpt.tF = tgF; jOpt.hN = rev ? 'relax' : 'open'; jOpt.hF = 'grip'; delete jOpt.an; delete jOpt.af;
    jAng = rev ? -FALL80.tumble * Math.sin(PI * clamp(u * 1.15)) : 0;   // a small backward tumble while he slides down
    const settle = ss(.7, 1.6, a);
    jOpt.lean = rev ? lerp(.1, -.1, ss(.14, .6, a)) + .02 * Math.sin(a * 2.2) * settle : .1 + .03 * Math.sin(a * 2.2); jOpt.tilt = .16 + .05 * Math.sin(a * 1.6) + (rev ? .06 * settle : 0); jOpt.look = rev ? lerp(.3, .1, settle) : lerp(.5, .2, ss(0, .8, a)); jOpt.lookY = .14 + .12 * settle + .03 * Math.sin(a * 2); jOpt.hx = -3 * Math.exp(-a / .5) + 1.5 * Math.sin(a * 1.5);
  }
  const J = jackSt(t, Object.assign({}, jOpt, { X: jX, Y: jY })); jackFeet9(J); J.flyAng = jAng; J.flyAlpha = jAlpha; J.flyUp = 120; J.flying = flying; J.rotAng = afterHit && !flying ? jAng : 0; J.hipH80 = jOpt.LG ? jOpt.LG.hipH : null;   // QA: the leg pose's hip height (standing ~ 92+, seated 22)
  /* ---- Dan: firm stride, glances back; stops beyond the tree and turns to look ---- */
  const dl = lookTo('แดน', .85 + .04 * Math.sin(t * 1.1), Wd.X, 2), stopD = ss(RN0.dTs - .1, RN0.dTs + .4, t), dLook = lerp(dl, -.55, Math.max(.9 * back(2, 198.4, 201.2), .85 * stopD, .7 * ss(203.6, 204.2, t) * (1 - ss(205.6, 206.2, t)) * (1 - stopD)));
  const dIdle = armsAt9(0, t, 9, 0, .3), idD = .025 * Math.sin(t * 1.0 + 2), hit = rx80(t, X80.hit, sfxLag80.hit[2], .35);
  const pD = turnP80(t, TURN80.D), fwD = pD < .5 ? 1 : -1, bsD = 26 * ss(X80.swat + TURN80.D[0], X80.swat + TURN80.D[0] + .35, t);
  const D = danSt(t, { X: Wd.X + bsD, Y: X60.YB - 34, fw: fwD, LG: pD > 0 ? standLG(fwD, .5) : Wd.LG, walk: 0, lean: .035 + .02 * fD + br(.4, .007) + .02 * nod('แดน') + Wd.run * (.15 - .02 * Math.sin(t * 6)) - .09 * hit * (1 - Wd.run) - .04 * rea * (1 - Wd.run), hx: shift(.2, 2.6) * (1 - Wd.run) - 3 * fD + tremX(.4, 1.0) * (1 - Wd.run) - 6 * hit, E: exprAtT(DAN_E80, t), wind: 0, rimA: 0,
    look: pD >= .5 ? -dLook : dLook, lookY: -.2 * upG * (1 - Wd.run) + .05 * nod('แดน') + .04 * Wd.run, tilt: -.02 + .04 * nod('แดน') + .03 * Wd.run * Math.sin(t * 6.5), dir: .45 * Math.abs(1 - 2 * pD), sc: .96, an: [lerp(dIdle.an[0] + idD, Wd.an[0], Wd.run), lerp(dIdle.an[1] + idD * 1.4, Wd.an[1], Wd.run)], af: [lerp(dIdle.af[0] + .02 * Math.sin(t * 1.2), Wd.af[0], Wd.run), lerp(dIdle.af[1] + .025 * Math.sin(t * 1.5), Wd.af[1], Wd.run)], hN: 'relax' });
  D.mouth = mouth80(t, 'แดน') * .85; D.up9 = true; D.pale = .5;
  /* ---- Niran: loose, easier stride; stops, turns to look ---- */
  const nl = lookTo('นิรัญ', .85 + .04 * Math.sin(t * 1.4 + 2), Wn.X, 1), stopN = ss(RN0.nTs - .1, RN0.nTs + .4, t), nLook = lerp(nl, -.55, Math.max(.9 * back(1, 198.4, 200.9), .85 * stopN, .7 * ss(203.7, 204.3, t) * (1 - ss(205.6, 206.2, t)) * (1 - stopN)));
  const nIdle = armsAt9(0, t, 31, 0, .2), idN = .03 * Math.sin(t * 1.1 + 1.2), hitN = rx80(t, X80.hit, sfxLag80.hit[1], .35);
  const pN = turnP80(t, TURN80.N), fwN = pN < .5 ? 1 : -1, bsN = 22 * ss(X80.swat + TURN80.N[0], X80.swat + TURN80.N[0] + .35, t);
  const N = niranSt(t, { X: Wn.X + bsN, Y: X60.YB - 18, fw: fwN, LG: pN > 0 ? standLG(fwN, .5) : Wn.LG, dir: .5 * Math.abs(1 - 2 * pN), walk: 0, lean: .03 + br(2.2, .008) + .02 * nod('นิรัญ') + .025 * fN + Wn.run * (.11 + .02 * Math.sin(t * 5.4)) - .07 * hitN * (1 - Wn.run), hx: shift(2.6, 3.2) * (1 - Wn.run) - 3 * fN + tremX(2.6, .9) * (1 - Wn.run) - 5 * hitN, NE: niranE(NIR_E80, t), mouth: mouth80(t, 'นิรัญ'),
    look: pN >= .5 ? -nLook : nLook, lookY: -.14 * upG * (1 - Wn.run) + .03 * Math.sin(t * .7) + .03 * nod('นิรัญ'), tilt: .02 + .03 * nod('นิรัญ') + .02 * Wn.run * Math.sin(t * 5.1), wind: 0, rim: .3, rimCol: '#a8d4d0', an: [lerp(nIdle.an[0] + idN, Wn.an[0], Wn.run), lerp(nIdle.an[1] + idN * 1.4, Wn.an[1], Wn.run)], af: [lerp(nIdle.af[0] + .02 * Math.sin(t * 1.2 + .4), Wn.af[0], Wn.run), lerp(nIdle.af[1] + .025 * Math.sin(t * 1.5), Wn.af[1], Wn.run)], hN: 'relax', hF: 'relax' }); N.pouchFolio = true; N.up9 = true;
  return { J, D, N, spk: sp, Wj };
}
function drawCast80(P, t) {
  const list = [[P.D, 'dan'], [P.N, 'niran'], [P.J, 'jack']].sort((a, b) => a[0].Y - b[0].Y); pushCam(1);
  for (const [s, k] of list) {
    if (k === 'jack' && s.flying) { const ox = s.X, oy = s.Y - s.flyUp; ctx.save(); ctx.globalAlpha = s.flyAlpha; ctx.translate(ox, oy); ctx.rotate(s.flyAng); ctx.translate(-ox, -oy); drawJack(ctx, s.X, s.Y, s.sc || 1, libSt9(s), true); ctx.restore(); continue; }
    const air = k === 'jack' ? 0 : 0; contactShadow(s.X + 4, s.Y + (k === 'jack' ? 2 : 14), (k === 'niran' ? 140 : k === 'jack' && s.rotAng ? 190 : 150) * (s.sc || 1), .3);
    if (k === 'jack' && s.rotAng) { const ox = s.X, oy = s.Y - 40; ctx.save(); ctx.translate(ox, oy); ctx.rotate(s.rotAng); ctx.translate(-ox, -oy); drawJack(ctx, s.X, s.Y, s.sc || 1, libSt9(s), true); ctx.restore(); continue; }
    if (k === 'jack') drawJack(ctx, s.X, s.Y, s.sc || 1, libSt9(s), true); else if (k === 'dan') drawDan(ctx, s.X, s.Y, s.sc || 1.02, libSt9(s), true); else drawNiran(ctx, s.X, s.Y, s.sc, s); }
  ctx.restore();
}
function popups80(t, P) {
  for (const p of POP80) { const t1 = popEnd80(p); if (t < p[2] || t > t1) continue; const st = p[0] === 'J' ? P.J : p[0] === 'D' ? P.D : P.N, h = wp(st, 'head'), sc = st.sc || 1, ps = clamp(.78 / camera.zoom, 1, 2.2);
    pushCam(1); popup(t, p[2], t1, h[0] + st.fw * 6, h[1] - (74 + 22 * (ps - 1)) * sc, u => glyph30(p[1], u), ps); ctx.restore(); }
}
/* ---------- pale light: the same uneven patches as scene 7 (dips with the alarm = lights out), no HUD / screen anywhere ---------- */
function paleLight80(t) {
  const k = sigK70(189.38) * lightOut80(t) * (.9 + .25 * flick10(t, 61)); if (k <= .01) return;
  const GS = X60.GS; pushCam(1);
  const P = [[1000, GS - 520, 520, .055, 3, 1], [1330, GS - 760, 600, .045, 8, 1], [1650, GS - 420, 480, .04, 14, 1], [1150, GS + 40, 760, .08, 21, .24], [1500, GS + 70, 900, .07, 27, .22], [2000, GS + 60, 800, .05, 33, .22]];
  for (const [x, y, r, a, i, fl] of P) { const f = flick10(t, i), g = f * (.7 + .3 * flick10(t, i + 40)); lightPatch(x + 14 * Math.sin(t * .31 + i), y, r, a * k * (g + .1), i % 2 ? '#b4c8e6' : '#a9d8d0', fl < 1 ? fl : undefined); }
  ctx.restore();
}
/* ---------- camera ---------- */
const Z8A = 1.35;
function shot80(t, si) {   // 0 = 8a, 1 = 8b, 2 = 8c  ->  {cx, cy, z, haze, rot, kick}
  const R = RUN80;
  if (si === 0) { const u = clamp((t - X80.t0) / (X80.cutB - X80.t0)); return { cx: lerp(1160, 1215, ss(191.9, 192.6, t)) + 6 * Math.sin(t * .5), cy: 400, z: Z8A * (1 + .03 * u), haze: .15, rot: lerp(-.0098, -.012, u) }; }
  const kick = (...ts) => { let k = 0; for (const a of ts) { const d = t - a; if (d >= 0) k = Math.max(k, .009 * Math.exp(-d / .3)); } return k; };
  if (si === 1) {
    const u = clamp((t - X80.cutB) / (X80.cutC - X80.cutB)), z = .27 * (1 + .07 * eio(u)), follow = X60.jX + R.DJ(t) + 170 / z, sm = ss(197.2, 199.6, t);
    return { cx: lerp(2100, follow, sm), cy: 20, z: z * (1 + kick(197.04, 202.83)), haze: 0, rot: .004 * Math.sin(t * .6) };
  }
  const u = clamp((t - X80.cutC) / (X80.end - X80.cutC)), jx = X60.jX + R.DJ(Math.min(t, X80.fl0)), mv = ss(210.2, 211.2, t), zb = lerp(.35, .376, eio(u)), pk = PUSH80(t), z = zb * (1 + pk);
  const cx = lerp(jx + 700 * zb / z, R.XT + 60, mv) - 40 * ss(211.2, 212.9, t);   // follows Jack (he stays at the left third: the offset shrinks with the zoom), then eases (1 s) to the tree; 8c: one smooth push-in 210.0-212.89
  return { cx, cy: 180 + 120 * ss(210.3, 212.4, t), z: z * (1 + kick(206.86, 207.01, 209.08)), haze: 0, rot: -.006 * ss(210.3, 212, t) + .003 * Math.sin(t * .6) };
}
/* ---------- footsteps: one SFX + one camera impulse + the dust, all at the module's own footfall events (EV80 = the gait phase crossings) ---------- */
const STEPS80 = (function () {
  const out = [], spk = t => CUES80.some(c => t >= c[1] - .05 && t < c[2] + .05) ? 'cue' : REACT80.some(r => t >= r[1] - .05 && t < r[2] + .05) ? 'react' : null; let n = 0;
  for (const e of EV80) {
    if (e.t >= X80.end) break;
    const si = e.t < X80.cutB ? 0 : e.t < X80.cutC ? 1 : 2, c = shot80(e.t, si), fx = X0C80 + RUN80.S(e.t) + SC80 * (e.hx + (e.near ? 0 : 60) + X80.duty * X80.D / 2), sx = 360 + (fx - c.cx) * c.z, d = Math.max(0, -sx, sx - 720);
    const inK = d > 0 ? .45 * Math.exp(-d / 700) : 1 - .3 * Math.abs(sx - 360) / 360, A = clamp(32 * c.z, 6, 13) * e.w * inK;     // camera impulse peak (px): bigger Sleeper on screen (zoom) and nearer the middle of the frame = stronger; off frame = soft
    const sp = spk(e.t), att = -Math.min(14, d / 70), red = sp === 'cue' ? -8 : sp === 'react' ? -5 : 0, vary = -1.2 * hash(e.id * 1.7), gdb = Math.max(-30, att + red + vary), rate = 1 + (hash(e.id * 3.1) - .5) * .1;
    e.A = A; e.sx = sx; out.push({ id: e.id, t: e.t, key: (n++ % 2) ? 'SFX_step8_b' : 'SFX_step8_a', gdb: +gdb.toFixed(2), rate: +rate.toFixed(4), A: +A.toFixed(2), screenX: Math.round(sx), speech: sp, att: +att.toFixed(2), red, vary: +vary.toFixed(2) });
  }
  return out;
})();
window.STEPS80 = STEPS80;
const HITAMP80 = Math.max(18, 1.4 * Math.max(...STEPS80.map(s => s.A)));
const SWATAMP80 = +(1.35 * Math.max(...STEPS80.map(s => s.A))).toFixed(2);   // the tail swat @210.25: one level above a normal step (1.35 x the biggest step), below the tree hit
function impulse80(t) {   // sum of decaying camera impulses: every footfall (tau .12 s: ~5 % left at .36 s) + the tree hit (stronger, tau .17 s: ~5 % left at .5 s)
  let sx = 0, sy = 0, rot = 0, pk = 0;
  const add = (t0, A, tau, ph) => { const a = t - t0; if (a < 0 || a > tau * 4.2) return; const k = A * Math.exp(-a / tau); sy += k * Math.cos(a * 31 + ph); sx += .12 * k * Math.cos(a * 22 + 1.3 + ph); rot += k * .0004 * Math.cos(a * 17 + ph); pk = Math.max(pk, k); };
  for (const e of EV80) { if (e.t > t) break; if (e.A !== undefined) add(e.t, e.A, .12, e.id); }
  add(X80.swat, SWATAMP80, .095, 0);   // tau .095 s: 1.2 % left at .42 s
  add(X80.hit, HITAMP80, .17, 2);
  return { sx, sy, rot, pk };
}
function ep10S8(t, si) {
  calib60(); const DB = window.DBG80 || null, c = (DB && DB.cam) || shot80(t, si), fk = si === 0 ? zoomK80(t) : 0, ZK = ZMAX70 * fk, z = c.z * (1 + ZK), sp = spk80(t);
  window.ZK80 = { t, k: fk, zoomX: 1 + ZK, speaker: sp.name, camZoom: z, shot: 'ABC'[si] };
  const cam = camOn(c.cx, c.cy, W * .5, H * .5, z), sh = trem80(t);
  const runB = ss(X80.run, X80.run + 1.2, t) * (1 - ss(212.2, 212.9, t));   // a light continuous rumble while the Sleeper moves
  setCam(t, Object.assign(cam, { shake: .08 + 3.0 * trem80(t, true) * Math.min(1, .5 / z) + 1.1 * runB, rotation: c.rot + .04 * D2R * Math.sin(t * .4) }));
  const im = impulse80(t); camera.sx += im.sx; camera.sy += im.sy; camera.rotation += im.rot; window.SHAKE80 = { t, sx: im.sx, sy: im.sy, peak: im.pk, total: Math.hypot(camera.sx, camera.sy) };
  const R = RUN80, tx = R.XT, base = X60.YB + 42, mk = DB && DB.mask;   // DB.mask = 'sleeper' | 'jack' | 'cloud': QA only (alpha masks of single layers)
  const useBG = si === 2 && !mk && !(DB && DB.nocache) && c.haze === 0;
  if (mk) ctx.clearRect(0, 0, W, H); else if (useBG) { hall60(t, c.haze); bgBlit80('forest'); } else hall80(t, c.haze);
  if (!mk || mk === 'sleeper') creature80(t);
  if (!mk) { if (useBG) bgBlit80('trunkB'); else { pushCam(1); tree80(tx + 1250, base + 60, 260, 23, 1); ctx.restore(); } mainTree80(t, useBG); slab60(t); dust80(t); }   // 8e: the middle trunk = mainTree80 (intact -> stump + upper part)
  const P = cast80(t, si); if (!mk || mk === 'jack') { if (mk === 'jack') { P.D.X = P.N.X = -99999; } drawCast80(P, t); }
  if (!mk || mk === 'cloud') {
  cloud80(t, R.XJ0 + 330, X60.YB - 20, 190, 210.08, .1, .55, .7, 61);   // the low dust surge ahead of the tail
  cloud80(t, R.XJ0 + 40, X60.YB - 30, 330, X80.swat - .1, .12, 1.0, 1, 71);   // the swat: the cloud closes over Jack
  cloud80(t, R.XT - R.TW / 2 - 30, X60.YB - 20, 220, X80.hit - .02, .12, 1.0, 1, 93);   // the trunk puff (Jack hits the stump)
  cloud80(t, R.XT - 40, SNAP80.by + 40, 170, SNAP80.crack - .03, .07, 1.0, .95, 131); }   // 8e: the snap: dust + splinter haze over the break (hides the tail-to-trunk contact)
  if (mk) { window.CAST80 = P; return; }
  burst80(t); flecks80(t); chips80(t); leaves80(t);
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.fillStyle = 'rgba(2,4,6,.1)'; ctx.fillRect(0, 0, W, H);
  if (t < 200) { const gb = lightB60(t) * lightOut80(t); spillFloor60(t); for (const [s, k] of [[P.N, .9], [P.D, 1.0], [P.J, .85]]) faceLight8(s, .16 * gb * k, '#a8e4dc'); }
  paleLight80(t); popups80(t, P); window.CAST80 = P; window.CAST70 = null; window.CAST60 = null; window.CAST10 = null;
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.fillStyle = `rgba(3,6,8,${.04 + .12 * (1 - lightOut80(t)) * (1 - ss(196, 205, t))})`; ctx.fillRect(0, 0, W, H);
  lap('s801');
}
function buildEp80Art() { }
const SHOTS80 = [
  { t0: window.CAPTIONS_EMB.scene_starts[7], t1: X80.cutB, n: '8a medium on the three, the Sleeper a shuddering mass behind: alarm_far 189.38 · deep_pulse 189.88 · Dan gasp 190.38 · R10 192.54', f: t => ep10S8(t, 0) },
  { t0: X80.cutB, t1: X80.cutC, n: '8b ONE wide tracking shot: sleeper_panic 195.77 · D11 197.04 · the three run, the Sleeper bolts 198.38 · J10 202.83', f: t => ep10S8(t, 1) },
  { t0: X80.cutC, t1: window.CAPTIONS_EMB.scene_starts[8], n: '8c ONE continuous action shot at the cave mouth: R11 206.86 · swat 210.25 (dust) · tree_hit 210.68 · the Sleeper runs off into the forest', f: t => ep10S8(t, 2) },
];
