/* =====================================================================
   EP.10 STAGE 6 — SCENE 6 "เปิดตัวเต็มตัว" (135.25–159.01). Spliced in by ep10/build/build_stage6.py after scene5.js (scenes 1–5 untouched).
   FIRST scene with the full-body Sleeper (src/sleeper.js, embedded unchanged: no mouth / teeth / blood). It walks OUT of the lower gate (seen side-on now: a massive wall
   slab at the left end of the frame, a lintel, the creature emerges from behind the slab edge) and goes right, towards the forest side: head forward, eye looking ahead, NEVER
   turned to the three. The three (drawJack / drawDan / drawNiran, same helpers as scene 5) stand in the foreground lane (ground y 660 vs the creature's 300 = 360 px nearer the camera),
   in front of its hind legs, facing right / looking up at it; it never comes near them.
   One world: the creature's scale is calibrated ONCE against the characters as drawn by the engine (offscreen alpha bbox): shoulder = 4.1 x the mean person height, length ~10.4 x.
   Camera (every cut in a silence, 0.3 s dissolve centred on the cut, every angle >= 4 s):
     6a 135.25–139.50 wide: the whole creature, the three tiny; heavy steps 136.05 and 138.45 (SFX_step_heavy_1/2) = footfall dust + floor tremble (EV60, same scheme as the lab's EV)
     6b 139.50–144.27 closer, slow pan along the flank: the three look up, J8 141.39
     6c 144.27–152.83 the three react (Jack's reaction voice 144.82–146.46, D6 147.63, R8 150.03), the creature a dark mass in the background, breathing
     6d 152.83–159.01 low angle on Dan (D7 153.52): the creature towers behind/above the three, still; dissolve into scene 7 at 159.01
   ===================================================================== */
const X60 = { t0: 135.25, cutB: 139.50, cutC: 144.27, cutD: 152.83, end: 159.01, PX: 0, GS: 300, YB: 660, dX: 1090, nX: 1195, jX: 1300, hide: 290, D: 640, duty: .75, steps: [136.05, 138.45] };
const ZMAX60 = .09;
const CUES60 = (() => window.CAPTIONS_EMB.cues.filter(c => c.scene === 6).map(c => [c.speaker, c.start, c.end, c.id]))();
const REACT60 = [['แจ็ค', 144.82, 146.46]];   // reaction voice (no caption cue): Jack's mouth moves in this window only
window.REACT60 = REACT60;
function mouth60(t, spk) {
  let m = mouthAt(t, spk);
  for (const [s, a, b] of REACT60) if (s === spk && t >= a && t < b) { const gate = Math.min(ramp(t, a, a + .05), 1 - ramp(t, b - .06, b)), e = envAt(t); m = Math.max(m, clamp(gate * (e == null ? .5 : Math.pow(clamp(e * 1.15, 0, 1), .75)), 0, 1)); }
  return m;
}
function spk60(t) {
  let best = { name: null, w: 0, id: null };
  for (const [n, a, b, id] of CUES60) { const w = ss(a - .1, a + .35, t) * (1 - ss(b + .15, b + .9, t)); if (w > best.w) best = { name: n, w, id }; }
  for (const [n, a, b] of REACT60) { const w = ss(a - .1, a + .3, t) * (1 - ss(b + .1, b + .5, t)) * .7; if (w > best.w) best = { name: n, w, id: 'react' }; }
  return best;
}
/* push-in: grows slowly across the whole cue (max 9 %), relaxes in the silence after it */
function zoomK60(t) { let f = 0; for (const [n, a, b] of CUES60) { const u = clamp((t - a) / Math.max(.3, b - a)), v = t < a ? 0 : t <= b ? eio(u) * ss(a, a + .12, t) : 1 - ss(b + .05, b + .95, t); f = Math.max(f, v); } return f; }
/* ---------- the acting plan (existing EXV / NE keys incl. the stage-4/5 ones) ---------- */
const JACK_E60 = [[135.25, 'wor4'], [136.1, 'shk4'], [138.5, 'wor4'], [141.2, 'bfl4'], [143.9, 'wor4'], [144.8, 'shk4'], [146.5, 'wor4'], [147.9, 'shk4'], [150.0, 'bfl4'], [153.4, 'wor4']];
const DAN_E60 = [[135.25, 'grm4'], [136.1, 'alr4'], [139.0, 'grm4'], [141.4, 'alr4'], [143.9, 'grm4'], [145.0, 'alr4'], [147.4, 'grm4'], [149.9, 'shm4'], [153.4, 'alr4'], [156.4, 'grm4']];
const NIR_E60 = [[135.25, 'cur4'], [136.1, 'tak4'], [139.0, 'cur4'], [141.4, 'tak4'], [144.0, 'sus4'], [145.2, 'tak4'], [147.4, 'sus4'], [150.0, 'acc4'], [152.4, 'sus4'], [153.4, 'tak4']];
/* popups: [who, kind, t0, hold]  in .28 s · hold .6–1.2 s · out .25 s ; at most one per person per cue / reaction window */
const POP60 = [
  ['J', 'ques', 141.70, 1.0],   // J8 Jack "?"
  ['D', 'dots', 142.30, .9],    // J8 Dan "…"
  ['N', 'dots', 142.70, .8],    // J8 Niran "…"
  ['J', 'bang', 144.95, .8],    // reaction Jack "!"
  ['N', 'bang', 145.30, .6],    // reaction Niran "!"
  ['D', 'sweat', 145.60, .8],   // reaction Dan sweat drop
  ['D', 'dots', 147.70, .6],    // D6 Dan "…"
  ['J', 'sweat', 148.00, .7],   // D6 Jack sweat drop
  ['N', 'ques', 148.10, .6],    // D6 Niran "?"
  ['N', 'ques', 150.30, .9],    // R8 Niran "?"
  ['D', 'sweat', 150.60, 1.0],  // R8 Dan sweat drop
  ['J', 'dots', 151.00, .8],    // R8 Jack "…"
  ['D', 'bang', 153.80, 1.0],   // D7 Dan "!"
  ['J', 'dots', 154.20, 1.0],   // D7 Jack "…"
  ['N', 'dots', 154.40, .8],    // D7 Niran "…"
];
const popEnd60 = p => p[2] + .53 + p[3];
/* ---------- the Sleeper in the engine: calibration, gait, footfall events ---------- */
const SLP60 = { scale: 1.013, human: 348, shoulder: 1408, length: 3564, tipLocal: -1944, headLocal: 1620, x00: 0, ready: false };
window.SLP60 = SLP60;
function bbox60(draw, W0, H0, ox, oy, cs) {
  const m = document.createElement('canvas'); m.width = W0; m.height = H0; const x = m.getContext('2d'); x.translate(ox, oy); x.scale(cs, cs); draw(x);
  const d = x.getImageData(0, 0, W0, H0).data; let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
  for (let j = 0; j < H0; j++) for (let i = 0; i < W0; i++) if (d[(j * W0 + i) * 4 + 3] > 200) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
  return { x0: (x0 - ox) / cs, x1: (x1 - ox) / cs, y0: (y0 - oy) / cs, y1: (y1 - oy) / cs };
}
function charHeights60(P) {   // drawn height (px, world) of each person: alpha bbox of the engine's own draw call at the scene's pose
  const out = {};
  for (const [k, fn] of [['J', (x, s) => drawJack(x, 0, 0, s.sc || 1, libSt9(s), true)], ['D', (x, s) => drawDan(x, 0, 0, s.sc || 1.02, libSt9(s), true)], ['N', (x, s) => drawNiran(x, 0, 0, s.sc, s)]]) {
    const s = Object.assign({}, P[k], { X: 0, Y: 0 }), b = bbox60(x => fn(x, s), 700, 800, 350, 600, 1); out[k] = b.y1 - b.y0; }
  return out;
}
const G60A = [[135.25, -.2509, 0], [136.05, -.0009, .05], [136.55, .0035, 0], [137.60, .0035, 0], [138.45, .2491, .05], [138.95, .2535, 0]];   // gait (cycles): lands the heavy steps EXACTLY at 136.05 / 138.45, then the feet stay planted
function G60(t) {
  const A = G60A; if (t <= A[0][0]) return A[0][1]; if (t >= A[A.length - 1][0]) return A[A.length - 1][1];
  let i = 0; while (t > A[i + 1][0]) i++; const a = A[i], b = A[i + 1], h = b[0] - a[0], u = (t - a[0]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * h * a[2] + (-2 * u3 + 3 * u2) * b[1] + (u3 - u2) * h * b[2];
}
const bump60 = (t, c, w) => Math.exp(-Math.pow((t - c) / w, 2));
const rate60 = t => (G60(t + .02) - G60(t - .02)) / .04;
const x0S60 = t => SLP60.x00 + SLP60.scale * X60.D * (G60(t) - G60(X60.t0));   // world x of the creature origin
function pose60(t) {
  const g = G60(t), mv = clamp(Math.abs(rate60(t)) / .25), bl = Math.max(bump60(t, 141.0, .12), bump60(t, 150.9, .12), bump60(t, 156.3, .12));
  return { gait: g, D: X60.D, duty: X60.duty, lift: 120, breath: Math.sin(TAU * t / 4.6 + .6), headTurn: .3 + .05 * Math.sin(t * .35), headLower: .05 + .03 * Math.sin(t * .27 + 1), dip: 0,
    bob: 34 * (bump60(t, X60.steps[0], .14) + bump60(t, X60.steps[1], .14)) + 6 * Math.sin(t * 1.3), pitch: .012 * mv * Math.sin(TAU * g) + .004 * Math.sin(t * .5),
    eyeOpen: clamp((.8 + .04 * Math.sin(t * .9)) * (1 - .93 * bl), 0, 1.25), eyeLook: -.35, panic: 0, tailSweep: .1 * Math.sin(t * .45 + 1) * ss(139, 141, t), swayAmt: .5 + .5 * mv };
}
/* footfall events (same scheme as the lab's EV): a foot lands when (gait + off) crosses an integer; x = world x where it lands */
const EV60 = []; (function () {
  const L = [{ hx: -540, near: 1, off: 0 }, { hx: 580, near: 1, off: .25 }, { hx: -540, near: 0, off: .5 }, { hx: 580, near: 0, off: .75 }]; let id = 0;
  for (let t = X60.t0 + 1 / 480; t <= X60.end; t += 1 / 480) for (let i = 0; i < 4; i++) { const o = L[i].off + .001, g0 = G60(t - 1 / 480), g1 = G60(t);
    if (Math.floor(g1 + o) > Math.floor(g0 + o)) EV60.push({ id: id++, t, i, near: L[i].near, hx: L[i].hx, w: 1.25 * (L[i].hx > 0 ? 1.1 : 1) }); }
})();
const evX60 = e => x0S60(e.t) + SLP60.scale * (e.hx + (e.near ? 0 : 60) + X60.duty * X60.D / 2);
function calib60() {
  if (SLP60.ready) return; SLP60.ready = true;
  const P = cast60(X60.t0), Hc = charHeights60(P); SLP60.heights = Hc; SLP60.human = (Hc.J + Hc.D + Hc.N) / 3;
  const pz = { noShadow: 1, gait: G60(X60.t0), breath: 0, headTurn: .3, tailSweep: 0, D: X60.D, duty: X60.duty };
  const S = bbox60(x => window.drawSleeperFull(x, pz, 0), 1400, 700, 800, 600, .25);
  SLP60.shoulder = -S.y0; SLP60.length = S.x1 - S.x0; SLP60.tipLocal = S.x0; SLP60.headLocal = S.x1; SLP60.scale = 4.1 * SLP60.human / SLP60.shoulder;
  SLP60.x00 = X60.PX - X60.hide - S.x0 * SLP60.scale;
}
function buildEp60Art() { }   // (art is procedural; calibration + sprite warm-up run lazily on the first frame)
/* ---------- timing helpers ---------- */
const flk60 = t => 1 - .17 * (hash(Math.floor(t * 11.7) + 3) < .17 ? 1 : 0) - .07 * (.5 + .5 * Math.sin(t * 19) * Math.sin(t * 4.7 + 2)) - .06 * (hash(Math.floor(t * 3.7) + 11) < .22 ? 1 : 0);
const lightB60 = t => (.55 + .45 * ss(X60.t0, X60.t0 + 2, t)) * flk60(t);
function trem60(t) { let s = 0; for (const e of EV60) { const a = t - e.t; if (a >= 0 && a < 1.6) s += e.w * Math.exp(-a / .35); } return Math.min(1.6, s); }
/* ---------- the hall: wall, floor, the gate slab (side-on), lintel ---------- */
function hall60(t, haze) {
  const P = X60.PX, GS = X60.GS;
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#04070a'; ctx.fillRect(0, 0, W, H);
  pushCam(1);
  let g = ctx.createLinearGradient(0, -7000, 0, GS); g.addColorStop(0, '#0c161b'); g.addColorStop(.5, '#1d2d35'); g.addColorStop(1, '#3a4f58'); ctx.fillStyle = g; ctx.fillRect(-5000, -9000, 15000, 9000 + GS);
  for (let px = -4900; px <= 9900; px += 308) { ctx.fillStyle = 'rgba(0,0,0,.34)'; ctx.fillRect(px, -9000, 8, 9000 + GS); ctx.fillStyle = 'rgba(170,195,205,.08)'; ctx.fillRect(px + 8, -9000, 4, 9000 + GS); }
  for (let py = -8800; py < GS; py += 520) { ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(-5000, py, 15000, 10); }
  g = ctx.createLinearGradient(3600, 0, 7200, 0); g.addColorStop(0, 'rgba(70,96,106,0)'); g.addColorStop(1, 'rgba(70,96,106,.22)'); ctx.fillStyle = g; ctx.fillRect(3600, -9000, 6400, 9000 + GS);   // the forest side: a little colder / lighter
  g = ctx.createLinearGradient(0, GS - 4, 0, GS + 1300); g.addColorStop(0, '#2a3b43'); g.addColorStop(.25, '#1b282e'); g.addColorStop(1, '#070b0e'); ctx.fillStyle = g; ctx.fillRect(-5000, GS, 15000, 8000);
  ctx.fillStyle = 'rgba(170,195,205,.12)'; ctx.fillRect(-5000, GS - 2, 15000, 3);
  for (let k = 0; k < 9; k++) { ctx.fillStyle = 'rgba(0,0,0,.26)'; ctx.fillRect(-5000, GS + 40 + k * k * 11 + k * 30, 15000, 3); }
  if (haze > 0.001) { g = ctx.createLinearGradient(0, GS - 1500, 0, GS + 40); g.addColorStop(0, 'rgba(16,28,34,0)'); g.addColorStop(1, `rgba(24,38,46,${haze})`); ctx.fillStyle = g; ctx.fillRect(-5000, GS - 1500, 15000, 1540); }
  ctx.restore();
}
function slab60(t) {   // the lower gate seen side-on: a massive wall slab with the doorway lintel; the creature comes out from behind its right edge
  pushCam(1); const P = X60.PX, GS = X60.GS, x0 = P - 4800, top = -9000, bot = GS + 8000;
  let g = ctx.createLinearGradient(x0, 0, P, 0); g.addColorStop(0, '#2a363e'); g.addColorStop(.55, '#42525c'); g.addColorStop(.93, '#52636e'); g.addColorStop(1, '#202a31'); ctx.fillStyle = g; ctx.fillRect(x0, top, P - x0, bot - top);
  for (let k = 0; k < 60; k++) { const rx = x0 + 40 + k * 78; ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(rx, top, 8, bot - top); ctx.fillStyle = 'rgba(170,195,205,.07)'; ctx.fillRect(rx + 8, top, 4, bot - top); }
  for (let by = -8800; by < GS; by += 430) { g = ctx.createLinearGradient(0, by, 0, by + 40); g.addColorStop(0, '#3a474f'); g.addColorStop(1, '#1b242a'); ctx.fillStyle = g; ctx.fillRect(x0, by, P - x0, 40); ctx.fillStyle = 'rgba(190,210,218,.13)'; ctx.fillRect(x0, by, P - x0, 4);
    for (let k = 0; k < 6; k++) { ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.arc(P - 60 - k * 90, by + 20, 8, 0, TAU); ctx.fill(); } }
  for (let i = 0; i < 40; i++) { const sx = P - 4700 + hash(i * 2.7) * 4660, sy = -8000 + hash(i * 9.1) * 7600, sw = 14 + hash(i * 5.3) * 40, sh = 400 + hash(i * 3.3) * 900;
    g = ctx.createLinearGradient(0, sy, 0, sy + sh); g.addColorStop(0, 'rgba(78,56,40,0)'); g.addColorStop(.3, `rgba(78,56,40,${.12 + .12 * hash(i + 4)})`); g.addColorStop(1, 'rgba(78,56,40,0)'); ctx.fillStyle = g; ctx.fillRect(sx, sy, sw, sh); }
  /* the doorway: lintel block projecting past the slab edge, dark reveal under it, shadow on the creature's side of the edge */
  g = ctx.createLinearGradient(0, GS - 1900, 0, GS - 1690); g.addColorStop(0, '#5a6c78'); g.addColorStop(1, '#303d46'); ctx.fillStyle = g; ctx.fillRect(P - 40, GS - 1900, 330, 210);
  ctx.fillStyle = 'rgba(190,210,218,.15)'; ctx.fillRect(P - 40, GS - 1900, 330, 5); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(P - 40, GS - 1690, 330, 18);
  g = ctx.createLinearGradient(P, 0, P + 360, 0); g.addColorStop(0, 'rgba(1,3,4,.85)'); g.addColorStop(1, 'rgba(1,3,4,0)'); ctx.fillStyle = g; ctx.fillRect(P, GS - 1690, 360, 1690);
  ctx.fillStyle = '#10181d'; ctx.fillRect(x0 - 40, GS - 8, P - x0 + 120, 30);   // the sill
  ctx.restore();
}
function spillFloor60(t) {   // pale uneven light from the doorway onto the floor (never periodic, no sparks)
  const b = lightB60(t), P = X60.PX, GS = X60.GS; pushCam(1);
  lightPatch(P + 450, GS + 30, 900, .2 * b, '#a9d8d0', .26); lightPatch(P + 160, GS - 300, 700, .07 * b, '#a9d8d0'); lightPatch(P + 1400, GS + 60, 1100, .05 * b, '#b7e6dd', .25);
  ctx.restore();
}
function dust60(t) {   // footfall dust + kicked pebbles (lab's drawDust on the engine's EV60 events), clipped nowhere: it is on the creature's lane
  pushCam(1); const GS = X60.GS, sc = SLP60.scale;
  for (const e of EV60) {
    const a = t - e.t; if (a < 0) break; if (a > 2.4) continue; const ex = evX60(e);
    for (let j = 0; j < 8; j++) {
      const h1 = hash(e.id * 13 + j), h2 = hash(e.id * 29 + j * 3), h3 = hash(e.id * 41 + j * 5), k = 1 - Math.exp(-a * 1.7), vx = ((h1 - .5) * 420 * e.w + 70) * sc, vy = -(70 + h2 * 150) * e.w * sc;
      const r = (60 + h3 * 90) * (.7 + .3 * e.w) * (1 + a * 1.2) * sc, al = .32 * Math.min(1, e.w) * Math.pow(clamp(1 - a / 2.4), 1.4) * ss(0, .06, a); if (al < .005) continue;
      const x = ex + (h2 - .5) * 220 * sc + vx * k / 1.7, y = GS - 20 * sc + vy * k / 1.7 * .6, g = ctx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(122,130,128,${al})`); g.addColorStop(1, 'rgba(122,130,128,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, r * 1.35, r * .8, 0, 0, TAU); ctx.fill();
    }
    if (a < 1.5) for (let j = 0; j < 6; j++) { const h1 = hash(e.id * 17 + j * 7), h2 = hash(e.id * 23 + j * 11), vx = (h1 - .5) * 700 * sc, vy = -(260 + h2 * 520) * Math.min(1.3, e.w) * sc;
      const x = ex + vx * a, y = Math.min(GS, GS + vy * a + 1300 * sc * a * a); ctx.fillStyle = `rgba(53,48,43,${.9 * (1 - a / 1.5)})`; ctx.beginPath(); ctx.ellipse(x, y - 6 * sc, (16 + h2 * 20) * sc, (11 + h1 * 12) * sc, a * 6, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
}
function creature60(t) {
  const sc = SLP60.scale; pushCam(1);
  ctx.save(); ctx.beginPath(); ctx.rect(X60.PX, -4000, 12000, 6000); ctx.clip();   // everything left of the slab edge is still inside the gate
  window.drawSleeperFull(ctx, Object.assign(pose60(t), { x: x0S60(t), y: X60.GS, scale: sc }), t);
  ctx.restore(); ctx.restore();
}
/* ---------- acting ---------- */
const gK60 = (t, a, b) => ss(a - .15, a + .35, t) * (1 - ss(b - .2, b + .45, t));
function cast60(t) {
  const fw = 1, sp = spk60(t), env = envAt(t) || 0, nod = n => (sp.name === n ? env * sp.w : 0), tr = trem60(t);
  const SG = X => ({ X, LG: standLG(fw, .5), walking: false, D: 0 }), Wd = SG(X60.dX), Wn = SG(X60.nX), Wj = SG(X60.jX);
  const AJ = armsAt9(0, t, 3, 0, .26), AD = armsAt9(0, t, 9, 0, .3), AN = armsAt9(0, t, 31, 0, .2);
  const br = (ph, a) => a * Math.sin(2.3 * t + ph), shift = (ph, a) => a * Math.sin(.4 * t + ph), tremX = (ph, a) => tr * a * Math.sin(t * 9.5 + ph);
  const lookTo = (me, base, myX) => { if (!sp.name || sp.name === me) return base; const sx = sp.name === 'แจ็ค' ? X60.jX : sp.name === 'แดน' ? X60.dX : X60.nX, tgt = sx > myX ? .85 : -.55; return lerp(base, tgt, sp.w * .8); };
  const up = ss(135.25, 135.6, t) * (1 - sp.w * .8);   // gaze rests on the creature (up, ahead) while nobody speaks; turns to the speaker during a cue
  const f1 = bump60(t, X60.steps[0] + .08, .28), f2 = bump60(t, X60.steps[1] + .08, .28), flinch = f1 + f2 * .8, rea = bump60(t, 145.2, .45);
  /* Jack: edgy shifting, flinch on the heavy steps, recoil in the reaction window (144.82–146.46) */
  const jl = lookTo('แจ็ค', .85 + .04 * Math.sin(t * 1.3), X60.jX);
  const jb = { X: Wj.X, Y: X60.YB, fw, LG: Wj.LG, walk: 0, lean: .04 + .02 * Math.sin(t * 1.1) - .09 * rea - .05 * flinch + br(1, .008), hx: shift(1.3, 3) - 5 * flinch + 6 * rea + tremX(1, 1.2), packBottle: true, armShadow: true,
    E: exprAtT(JACK_E60, t), mouth: mouth60(t, 'แจ็ค'), wind: 0, rimA: .26, rim: '#a8d4d0', tilt: .03 + .05 * nod('แจ็ค') - .05 * rea + .02 * Math.sin(t * .8), look: jl, lookY: -.16 * up + .04 * Math.sin(t * .6), up9: true };
  const HANG = [-4, 104], gp = gK60(t, 144.9, 146.4), g8 = gK60(t, 141.4, 143.7), tgJ = HANG.slice(); let kJ = 0, hnJ = 'relax';
  for (const [k, tg, hh] of [[gp, [26, 14], 'grip'], [g8, [32, 32], 'open']]) if (k > .001) { tgJ[0] += k * (tg[0] - HANG[0]); tgJ[1] += k * (tg[1] - HANG[1]); kJ += k; if (k > .5) hnJ = hh; }
  const idJ = .03 * Math.sin(t * 1.2) * (1 - Math.min(1, kJ));
  const J = jackSt(t, Object.assign({}, jb, kJ > .001 ? { tN: tgJ } : { an: [AJ.an[0] + idJ, AJ.an[1] + idJ * 1.4] }, { af: [AJ.af[0] + .025 * Math.sin(t * 1.1 + 1), AJ.af[1] + .03 * Math.sin(t * 1.5)], hN: hnJ, hF: 'relax' })); jackFeet9(J);
  /* Dan: steady, rigid on the steps, hand lifts a little on D6 / D7 */
  const dK = Math.max(gK60(t, 147.6, 148.5), gK60(t, 153.6, 155.7)), tgD = HANG.slice(); tgD[0] += dK * (30 - HANG[0]); tgD[1] += dK * (30 - HANG[1]);
  const idD = .025 * Math.sin(t * 1.0 + 2) * (1 - dK), dl = lookTo('แดน', .85 + .04 * Math.sin(t * 1.1), X60.dX);
  const D = danSt(t, Object.assign({ X: Wd.X, Y: X60.YB - 34, fw, LG: Wd.LG, walk: 0, lean: .035 + .02 * flinch + br(.4, .007) + .02 * nod('แดน') - .015 * dK, hx: shift(.2, 2.6) - 3 * flinch + tremX(.4, .9), E: exprAtT(DAN_E60, t), wind: 0, rimA: 0,
    look: dl, lookY: -.2 * up + .05 * nod('แดน'), tilt: -.02 + .04 * nod('แดน'), dir: .45, sc: .96, af: [AD.af[0] + .02 * Math.sin(t * 1.2), AD.af[1] + .025 * Math.sin(t * 1.5)], hN: dK > .5 ? 'open' : 'relax' }, dK > .001 ? { tN: tgD } : { an: [AD.an[0] + idD, AD.an[1] + idD * 1.4] })); D.mouth = mouth60(t, 'แดน') * .85; D.up9 = true; D.pale = .5;
  /* Niran: relaxed, then stiff; looks up at it, turns to the speaker */
  const nl = lookTo('นิรัญ', .85 + .04 * Math.sin(t * 1.4 + 2), X60.nX), idN = .03 * Math.sin(t * 1.1 + 1.2);
  const N = niranSt(t, { X: Wn.X, Y: X60.YB - 18, fw, LG: Wn.LG, walk: 0, lean: .03 + br(2.2, .008) + .02 * nod('นิรัญ') + .02 * flinch, hx: shift(2.6, 3.2) - 3 * flinch + tremX(2.6, .9), NE: niranE(NIR_E60, t), mouth: mouth60(t, 'นิรัญ'),
    look: nl, lookY: -.14 * up + .03 * Math.sin(t * .7) + .03 * nod('นิรัญ'), tilt: .02 + .03 * nod('นิรัญ'), wind: 0, rim: .3, rimCol: '#a8d4d0', an: [AN.an[0] + idN, AN.an[1] + idN * 1.4], af: [AN.af[0] + .02 * Math.sin(t * 1.2 + .4), AN.af[1] + .025 * Math.sin(t * 1.5)], hN: 'relax', hF: 'relax' }); N.pouchFolio = true; N.up9 = true;
  return { J, D, N, spk: sp };
}
function drawCast60(P) {
  const list = [[P.D, 'dan'], [P.N, 'niran'], [P.J, 'jack']].sort((a, b) => a[0].Y - b[0].Y); pushCam(1);
  for (const [s, k] of list) { contactShadow(s.X + 4, s.Y + (k === 'jack' ? 2 : 14), (k === 'niran' ? 140 : 150) * (s.sc || 1), .3);
    if (k === 'jack') drawJack(ctx, s.X, s.Y, s.sc || 1, libSt9(s), true); else if (k === 'dan') drawDan(ctx, s.X, s.Y, s.sc || 1.02, libSt9(s), true); else drawNiran(ctx, s.X, s.Y, s.sc, s); }
  ctx.restore();
}
function popups60(t, P) {
  for (const p of POP60) { const t1 = popEnd60(p); if (t < p[2] || t > t1) continue; const st = p[0] === 'J' ? P.J : p[0] === 'D' ? P.D : P.N, h = wp(st, 'head'), sc = st.sc || 1, ps = clamp(.78 / camera.zoom, 1, 2.2);
    pushCam(1); popup(t, p[2], t1, h[0] + st.fw * 6, h[1] - (74 + 22 * (ps - 1)) * sc, u => glyph30(p[1], u), ps); ctx.restore(); }
}
/* camera */
function shot60(t, si) {   // si 0..3 = 6a..6d -> {cx, cy, z, haze, rot}
  const T = X60;
  if (si === 0) { const u = eio(clamp((t - T.t0) / (T.cutB - T.t0))); return { cx: lerp(1850, 1870, u), cy: -250, z: .14, haze: 0, rot: 0 }; }
  if (si === 1) { const u = eio(clamp((t - T.cutB) / (T.cutC - T.cutB))); return { cx: lerp(1450, 1700, u), cy: -80, z: .38, haze: 0, rot: 0 }; }
  if (si === 2) { const u = clamp((t - T.cutC) / (T.cutD - T.cutC)); return { cx: lerp(1215, 1245, u), cy: 360, z: .8, haze: .32, rot: 0 }; }
  const u = eio(clamp((t - T.cutD) / (T.end - T.cutD))); return { cx: lerp(1300, 1260, u), cy: 300, z: .62, haze: 0, rot: lerp(-.02, -.03, u) };
}
function ep10S6(t, si) {
  calib60(); const fk = zoomK60(t), ZK = ZMAX60 * fk, c = shot60(t, si), z = c.z * (1 + ZK), sp = spk60(t);
  window.ZK60 = { t, k: fk, zoomX: 1 + ZK, speaker: sp.name, camZoom: z, shot: 'ABCD'[si] };
  const cam = camOn(c.cx, c.cy, W * .5, H * .5, z), sh = trem60(t);
  setCam(t, Object.assign(cam, { shake: .08 + 3.0 * sh * Math.min(1, .5 / z), rotation: c.rot + .04 * D2R * Math.sin(t * .4) }));
  hall60(t, c.haze); creature60(t); slab60(t); dust60(t);
  const P = cast60(t); drawCast60(P);
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.fillStyle = 'rgba(2,4,6,.1)'; ctx.fillRect(0, 0, W, H);
  spillFloor60(t);
  const gb = lightB60(t); for (const [s, k] of [[P.N, .9], [P.D, 1.0], [P.J, .85]]) faceLight8(s, .16 * gb * k, '#a8e4dc');
  popups60(t, P); window.CAST60 = P; window.CAST10 = null;
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.fillStyle = 'rgba(3,6,8,.04)'; ctx.fillRect(0, 0, W, H);
  lap('s601');
}
/* ambience: the room bed dips to almost nothing under the first breath (135.25 SFX_breath_big_1), then comes back by ~139 — no music exists in the mix (note in cue_table: "ลดดนตรี เหลือเสียงหายใจ") */
(function () { const o = amb9W; amb9W = (k, t) => o(k, t) * (k === 'amb4_station' ? 1 - .8 * ss(134.6, 135.25, t) * (1 - ss(136.6, 139.2, t)) : 1); })();
const SHOTS60 = [
  { t0: window.CAPTIONS_EMB.scene_starts[5], t1: X60.cutB, n: '6a wide: the whole Sleeper comes out of the lower gate, heavy steps 136.05 / 138.45, dust + tremor, the three tiny', f: t => ep10S6(t, 0) },
  { t0: X60.cutB, t1: X60.cutC, n: '6b closer, slow pan along its flank: the three look up · J8 141.39', f: t => ep10S6(t, 1) },
  { t0: X60.cutC, t1: X60.cutD, n: '6c the three react (Jack reaction 144.82 · D6 147.63 · R8 150.03), the Sleeper a breathing mass behind', f: t => ep10S6(t, 2) },
  { t0: X60.cutD, t1: window.CAPTIONS_EMB.scene_starts[6], n: '6d low angle on Dan (D7 153.52), it towers over the three, still · dissolve into scene 7', f: t => ep10S6(t, 3) },
];
