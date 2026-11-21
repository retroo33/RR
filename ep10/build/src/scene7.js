/* =====================================================================
   EP.10 STAGE 7 — SCENE 7 "มันไม่ได้มองเรา" (159.01–189.38). Spliced in by ep10/build/build_stage7.py after scene6.js (scenes 1–6, CAPTIONS_EMB, AUDIO_B64 untouched).
   Same world as scene 6 (hall60 / slab60 / spillFloor60 / drawCast60 / calib60 / SLP60, same Sleeper scale, same creature + cast positions): the scene starts on the LAST frame of 6d
   (cx 1260 cy 300 z .62 rot -.03, low angle on Dan) and pulls out to a wide. The Sleeper (window.drawSleeperFull, pose parameters only) never turns to the three: head forward / slightly away,
   eye ahead. Niran (middle, x 1195) lifts a palm-size team tablet; it shows UNKNOWN SIGNAL (abstract rings / jittery wave / dots / depth gauge, same style as scene 3, no shape).
   When the signal flares (166.4–167.5) the Sleeper groans (SFX_sleeper_groan_1 @167.50: torso / shoulders / belly swell, head dips a little, NO mouth), hesitates, steps BACK once (gait runs
   backwards .2535 -> -.0035: the module's own gait phase, one foot lands at 169.95), then stands still and breathes. deep_pulse @179.04: the floor shakes, the screen beats.
   Camera (every cut in a silence, 0.3 s dissolve centred on the cut by the engine, every angle >= 4 s):
     7a 159.01–164.00 pull-out from 6d's last frame to a wide (whole Sleeper, the three small) · R9 162.16
     7b 164.00–168.00 medium on the three (Dan speaks D8 165.00; they look at the screen, then at the Sleeper) · groan 167.50
     7c 168.00–175.50 closer, tablet + Niran + Jack, Sleeper's hind legs behind: the back-step · Jack reaction 169.50 · J9 171.89
     7d 175.50–183.67 low angle, the Sleeper towers over the three, still · D9 176.83 · deep_pulse 179.04 · D10 180.56
     7e 183.67–189.38 tighter on Dan · Dan reaction 184.19, held to the dissolve into scene 8 at 189.38
   ===================================================================== */
const X70 = { t0: 159.01, cutB: 164.00, cutC: 168.00, cutD: 175.50, cutE: 183.67, end: 189.38, groan: 167.50, pulse: 179.04, stepT0: 167.95, stepT1: 170.00 };
const ZMAX70 = .09;
const CUES70 = (() => window.CAPTIONS_EMB.cues.filter(c => c.scene === 7).map(c => [c.speaker, c.start, c.end, c.id]))();
const REACT70 = [['แจ็ค', 169.50, 171.07], ['แดน', 184.19, 186.88]];   // reaction voices (cue_table "ตำแหน่งเสียงปฏิกิริยา"): the mouth moves in these windows only
window.REACT70 = REACT70;
function mouth70(t, spk) {
  let m = mouthAt(t, spk);
  for (const [s, a, b] of REACT70) if (s === spk && t >= a && t < b) { const gate = Math.min(ramp(t, a, a + .05), 1 - ramp(t, b - .06, b)), e = envAt(t); m = Math.max(m, clamp(gate * (e == null ? .5 : Math.pow(clamp(e * 1.15, 0, 1), .75)), 0, 1)); }
  return m;
}
function spk70(t) {
  let best = { name: null, w: 0, id: null };
  for (const [n, a, b, id] of CUES70) { const w = ss(a - .1, a + .35, t) * (1 - ss(b + .15, b + .9, t)); if (w > best.w) best = { name: n, w, id }; }
  for (const [n, a, b] of REACT70) { const w = ss(a - .1, a + .3, t) * (1 - ss(b + .1, b + .5, t)) * .7; if (w > best.w) best = { name: n, w, id: 'react' }; }
  return best;
}
/* push-in 9 % across each cue / reaction window (same rule as scene 6), relaxes in the silence after */
function zoomK70(t) { let f = 0; for (const [n, a, b] of CUES70.concat(REACT70)) { const u = clamp((t - a) / Math.max(.3, b - a)), v = t < a ? 0 : t <= b ? eio(u) * ss(a, a + .12, t) : 1 - ss(b + .05, b + .95, t); f = Math.max(f, v); } return f; }
const bump70 = (t, c, w) => Math.exp(-Math.pow((t - c) / w, 2));
/* ---------- acting plan (existing EXV / NE keys) ---------- */
const JACK_E70 = [[159.01, 'wor4'], [161.9, 'bfl4'], [164.0, 'wor4'], [165.2, 'bfl4'], [167.3, 'shk4'], [169.45, 'shk4'], [171.2, 'wor4'], [171.9, 'bfl4'], [174.9, 'wor4'], [176.9, 'bfl4'], [180.5, 'shk4'], [183.4, 'wor4'], [184.3, 'shk4'], [187.0, 'wor4']];
const DAN_E70 = [[159.01, 'grm4'], [161.8, 'alr4'], [163.6, 'grm4'], [164.9, 'alr4'], [167.3, 'shm4'], [171.0, 'grm4'], [172.0, 'alr4'], [175.0, 'grm4'], [176.7, 'shm4'], [179.0, 'alr4'], [180.5, 'alr4'], [183.4, 'grm4'], [184.2, 'shk4'], [187.0, 'grm4']];
const NIR_E70 = [[159.01, 'tak4'], [161.6, 'cur4'], [163.9, 'sus4'], [165.1, 'sus4'], [167.4, 'tak4'], [171.0, 'sus4'], [171.9, 'tak4'], [174.9, 'sus4'], [176.9, 'sus4'], [179.0, 'tak4'], [180.5, 'tak4'], [183.4, 'sus4'], [184.2, 'hrd4']];
/* popups: [who, kind, t0, hold] in .28 s · hold .6–1.2 s · out .25 s ; at most one per person per cue / reaction / groan window */
const POP70 = [
  ['N', 'ques', 162.35, 1.0],   // R9 Niran "?"
  ['D', 'dots', 162.55, .8],    // R9 Dan "…"
  ['J', 'ques', 162.75, .7],    // R9 Jack "?"
  ['D', 'bang', 165.20, .9],    // D8 Dan "!"
  ['N', 'dots', 165.45, .8],    // D8 Niran "…"
  ['J', 'sweat', 165.65, .7],   // D8 Jack sweat drop
  ['N', 'bang', 167.70, .7],    // groan: Niran "!"
  ['J', 'bang', 169.65, .8],    // Jack reaction "!"
  ['D', 'sweat', 170.00, .8],   // Jack reaction: Dan sweat drop
  ['J', 'ques', 172.15, 1.1],   // J9 Jack "?"
  ['D', 'dots', 172.55, .9],    // J9 Dan "…"
  ['N', 'sweat', 172.95, .8],   // J9 Niran sweat drop
  ['D', 'dots', 177.00, .9],    // D9 Dan "…"
  ['J', 'ques', 177.40, .8],    // D9 Jack "?"
  ['N', 'dots', 177.70, .7],    // D9 Niran "…"
  ['D', 'sweat', 180.80, 1.0],  // D10 Dan sweat drop
  ['J', 'bang', 181.00, .9],    // D10 Jack "!"
  ['N', 'dots', 181.45, .8],    // D10 Niran "…"
  ['D', 'bang', 184.35, 1.0],   // Dan reaction "!"
  ['J', 'sweat', 184.80, 1.0],  // Dan reaction: Jack sweat drop
  ['N', 'dots', 185.15, 1.0],   // Dan reaction: Niran "…"
];
const popEnd70 = p => p[2] + .53 + p[3];
/* ---------- the Sleeper: gait runs BACKWARDS for one slow, hesitant step (module's own gait phase), then stands ---------- */
const G70A = [[X70.stepT0, .2535, 0], [168.45, .2335, 0], [168.85, .2335, 0], [X70.stepT1, -.0035, 0]];   // small hesitation, a pause, then the step; lands (foot-ground crossing) ~169.97
function G70(t) {
  if (t < G70A[0][0]) return G60(Math.min(t, X60.end));
  const A = G70A; if (t >= A[A.length - 1][0]) return A[A.length - 1][1];
  let i = 0; while (t > A[i + 1][0]) i++; const a = A[i], b = A[i + 1], h = b[0] - a[0], u = (t - a[0]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * h * a[2] + (-2 * u3 + 3 * u2) * b[1] + (u3 - u2) * h * b[2];
}
const rate70 = t => (G70(t + .02) - G70(t - .02)) / .04;
const x0S70 = t => SLP60.x00 + SLP60.scale * X60.D * (G70(t) - G60(X60.t0));
const EV70 = [];   // the back-step landing: leg 3 re-enters stance when (gait + off) falls through k + duty (the reverse of the lab's footfall crossing)
(function () { let id = 100; for (let t = X70.stepT0; t <= X70.stepT1 + .5; t += 1 / 480) { const o = .75 + .001, g0 = G70(t - 1 / 480) + o, g1 = G70(t) + o; if (Math.floor(g1 - .75 + 1e-9) < Math.floor(g0 - .75 + 1e-9)) EV70.push({ id: id++, t, hx: 580, near: 0, w: .8 }); } })();
const evX70 = e => x0S70(e.t) + SLP60.scale * (e.hx + (e.near ? 0 : 60) + X60.duty * X60.D / 2);
function trem70(t) {   // deep_pulse (179.04) floor shake + the back-step landing + the groan, decaying
  let s = 0; for (const e of EV70) { const a = t - e.t; if (a >= 0 && a < 1.6) s += e.w * Math.exp(-a / .35); }
  { const a = t - X70.pulse; if (a >= 0 && a < 2.2) s += 1.15 * Math.exp(-a / .5) * (.65 + .35 * Math.sin(a * 7)); }
  { const a = t - X70.groan; if (a >= 0 && a < 1.5) s += .22 * Math.exp(-a / .45); }
  return Math.min(1.6, s);
}
const gbump70 = t => ss(X70.groan, X70.groan + .9, t) * (1 - ss(169.3, 170.4, t));   // groan envelope (SFX file is 2.89 s): body swells, head dips
function pose70(t) {
  const g = G70(t), mv = clamp(Math.abs(rate70(t)) / .25), gb = gbump70(t), pl = bump70(t, X70.pulse + .12, .16),
    bl = Math.max(bump70(t, 161.3, .12), bump70(t, 164.4, .12), bump70(t, 173.2, .12), bump70(t, 178.4, .12), bump70(t, 186.0, .12));
  const turn = lerp(.3 + .05 * Math.sin(t * .35), -.06, ss(159.05, 159.9, t));   // ease from scene 6's value to a clean profile / a hair AWAY from the three: never toward them
  return { gait: g, D: X60.D, duty: X60.duty, lift: 120, breath: Math.sin(TAU * t / 4.6 + .6) + 1.5 * gb + .5 * pl, headTurn: turn - .05 * gb, headLower: .05 + .03 * Math.sin(t * .27 + 1) + .15 * gb, dip: 0,
    bob: 6 * Math.sin(t * 1.3) + 12 * gb + 16 * bump70(t, X70.stepT1, .16) - 10 * pl, pitch: .012 * mv * Math.sin(TAU * g) + .004 * Math.sin(t * .5) + .006 * gb,
    eyeOpen: clamp((.8 + .04 * Math.sin(t * .9)) * (1 - .93 * bl), 0, 1.25), eyeLook: -.35, panic: 0, tailSweep: .1 * Math.sin(t * .45 + 1) + .06 * mv, swayAmt: .5 + .5 * mv };
}
function creature70(t) {
  const sc = SLP60.scale; pushCam(1);
  ctx.save(); ctx.beginPath(); ctx.rect(X60.PX, -4000, 12000, 6000); ctx.clip();
  window.drawSleeperFull(ctx, Object.assign(pose70(t), { x: x0S70(t), y: X60.GS, scale: sc }), t);
  ctx.restore(); ctx.restore();
}
function dust70(t) {   // the landing dust of the back-step (same recipe as scene 6's dust60)
  pushCam(1); const GS = X60.GS, sc = SLP60.scale;
  for (const e of EV70) {
    const a = t - e.t; if (a < 0) break; if (a > 2.4) continue; const ex = evX70(e);
    for (let j = 0; j < 8; j++) {
      const h1 = hash(e.id * 13 + j), h2 = hash(e.id * 29 + j * 3), h3 = hash(e.id * 41 + j * 5), k = 1 - Math.exp(-a * 1.7), vx = ((h1 - .5) * 420 * e.w - 70) * sc, vy = -(70 + h2 * 150) * e.w * sc;
      const r = (60 + h3 * 90) * (.7 + .3 * e.w) * (1 + a * 1.2) * sc, al = .26 * Math.min(1, e.w) * Math.pow(clamp(1 - a / 2.4), 1.4) * ss(0, .06, a); if (al < .005) continue;
      const x = ex + (h2 - .5) * 220 * sc + vx * k / 1.7, y = GS - 20 * sc + vy * k / 1.7 * .6, g = ctx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(122,130,128,${al})`); g.addColorStop(1, 'rgba(122,130,128,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, r * 1.35, r * .8, 0, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}
/* ---------- the tablet + UNKNOWN SIGNAL (abstract only: rings, jittery wave, drifting points, depth gauge; no shape, no sparks, no extra words) ---------- */
function sigK70(t) {   // how strongly the signal is showing: a faint flicker when the tablet comes up, grows, FLARES at 166.4–167.5 (the Sleeper reacts), holds, beats on deep_pulse
  return clamp(.2 * ss(160.3, 161.2, t) + .3 * ss(161.2, 166.2, t) + .5 * ss(166.4, 167.4, t) + .22 * bump70(t, X70.pulse + .1, .35), 0, 1.2);
}
function drawSig70(t, k) {   // virtual screen 270 x 190, origin at its centre
  const fl = flick10(t, 41), A = clamp(k * (.55 + .45 * fl), 0, 1), pl = bump70(t, X70.pulse + .08, .3), B = .5 + .5 * Math.sin(t * 1.3) * Math.sin(t * .53 + 1);
  ctx.fillStyle = '#060d14'; ctx.fillRect(-135, -95, 270, 190);
  ctx.globalAlpha = Math.min(1, A * 1.5); ctx.fillStyle = '#c8d8f2'; ctx.font = `800 21px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('UNKNOWN SIGNAL', 0, -77);
  const gx = -36, gy = 3;
  for (let i = 0; i < 5; i++) { const r = (13 + i * 14) * (1 + (.05 + .03 * i + .09 * pl) * (.55 + .45 * k) * Math.sin(t * (1.1 + .37 * i) + i * 2 + 1.5 * B)), a = (.5 - i * .07) * (.65 + .35 * flick10(t, i + 2)) * A * 1.3;
    ctx.strokeStyle = i % 2 ? `rgba(160,150,225,${a})` : `rgba(120,215,205,${a})`; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(gx, gy, r, 0, TAU); ctx.stroke(); }
  ctx.strokeStyle = `rgba(120,215,205,${.22 * A})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx - 84, gy); ctx.lineTo(gx + 84, gy); ctx.moveTo(gx, gy - 62); ctx.lineTo(gx, gy + 62); ctx.stroke();
  for (let i = 0; i < 7; i++) { const ph = hash(i * 3.3) * TAU, rr = 20 + 52 * hash(i * 1.9), a = ph + t * (.12 + .1 * hash(i * 7.7)) * (i % 2 ? -1 : 1), on = flick10(t, i + 9); ctx.fillStyle = `rgba(210,232,246,${.7 * on * A})`; ctx.beginPath(); ctx.arc(gx + Math.cos(a) * rr, gy + Math.sin(a) * rr * .85, 2 + 1.4 * hash(i), 0, TAU); ctx.fill(); }
  const wy = 66; ctx.strokeStyle = `rgba(200,236,232,${.9 * A})`; ctx.lineWidth = 1.8; ctx.beginPath();
  for (let i = 0; i <= 78; i++) { const px = -126 + i * 3.23, s = Math.floor(t * 9 + i * .5), amp = (hash(s * 1.7 + i) < .12 + .1 * pl ? 16 : 3.4) * (.55 + .45 * k) * (.4 + hash(s * .37 + i * 2.1)) * (1 + .7 * pl), py = wy + (hash(i * 3.7 + s) - .5) * 2 * amp; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
  const gxr = 112; ctx.strokeStyle = `rgba(143,166,198,${.5 * A})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(gxr, -39); ctx.lineTo(gxr, 45); ctx.stroke(); for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(gxr - 4, -39 + i * 16.8); ctx.lineTo(gxr + 4, -39 + i * 16.8); ctx.stroke(); }
  ctx.fillStyle = `rgba(190,170,240,${(.6 + .35 * flick10(t, 4)) * A})`; ctx.fillRect(gxr - 7, 33 + 3 * Math.sin(t * 1.9) + 4 * pl, 14, 5);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(0,0,0,.2)'; for (let y = -95; y < 95; y += 3) ctx.fillRect(-135, y, 270, 1.2);
}
const TAB70 = { w: 92, h: 64, sw: 80, sh: 54 };   // world px (a palm-size field tablet, a little enlarged so the screen reads)
function tablet70(t, N) {   // drawn after the cast, at Niran's near hand; the same hand that lifts it
  const up = ss(159.95, 160.25, t); if (up <= 0) return;
  const open = ss(160.3, 161.3, t), h = wp(N, 'hN'), fw = N.fw, sx = Math.max(.08, open);
  pushCam(1); ctx.translate(h[0] + fw * 20, h[1] - 28); ctx.rotate(-.1 * fw * (1 - open) - .05 * fw); ctx.scale(sx * (.35 + .65 * up), .35 + .65 * up); ctx.globalAlpha = up;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.roundRect(-TAB70.w / 2 + 3, -TAB70.h / 2 + 5, TAB70.w, TAB70.h, 5); ctx.fill();
  ctx.fillStyle = '#10171b'; ctx.beginPath(); ctx.roundRect(-TAB70.w / 2, -TAB70.h / 2, TAB70.w, TAB70.h, 5); ctx.fill(); ctx.strokeStyle = 'rgba(150,185,190,.28)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.rect(-TAB70.sw / 2, -TAB70.sh / 2, TAB70.sw, TAB70.sh); ctx.clip(); const q = TAB70.sw / 270; ctx.scale(q, TAB70.sh / 190); drawSig70(t, sigK70(t)); ctx.restore();
  ctx.restore();
  /* the holding hand: fingers curl over the lower edge of the tablet (drawn after it, same skin as the engine's Niran) */
  pushCam(1); ctx.translate(h[0], h[1]); ctx.globalAlpha = up * ss(160.5, 161.2, t); ctx.fillStyle = NIR.skin; ctx.strokeStyle = 'rgba(84,50,30,.5)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(fw * (3 + i * 9), -3 - i * .6, 5.2, 8.5, .22 * fw, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = NIR.lit; ctx.beginPath(); ctx.ellipse(fw * 2, 8, 12, 7, 0, 0, TAU); ctx.fill(); ctx.restore();
}
/* ---------- acting ---------- */
const SCRL70 = [[160.7, 161.9], [166.3, 167.4], [174.95, 176.6], [178.9, 180.4]];   // windows where the others look at the tablet (otherwise they look up at the Sleeper, or at the speaker)
const scrW70 = t => { let w = 0; for (const [a, b] of SCRL70) w = Math.max(w, ss(a - .2, a + .3, t) * (1 - ss(b - .2, b + .3, t))); return w; };
function cast70(t) {
  const fw = 1, sp = spk70(t), env = envAt(t) || 0, nod = n => (sp.name === n ? env * sp.w : 0), tr = trem70(t), sw = scrW70(t) * (1 - sp.w);
  const SG = X => ({ X, LG: standLG(fw, .5), walking: false, D: 0 }), Wd = SG(X60.dX), Wn = SG(X60.nX), Wj = SG(X60.jX);
  const AJ = armsAt9(0, t, 3, 0, .26), AD = armsAt9(0, t, 9, 0, .3), AN = armsAt9(0, t, 31, 0, .2);
  const br = (ph, a) => a * Math.sin(2.3 * t + ph), shift = (ph, a) => a * Math.sin(.4 * t + ph), tremX = (ph, a) => tr * a * Math.sin(t * 9.5 + ph);
  const lookTo = (me, base, myX) => { let b = base; if (sw > 0 && me !== 'นิรัญ') b = lerp(b, me === 'แดน' ? .9 : -.5, sw); if (!sp.name || sp.name === me) return b; const sx = sp.name === 'แจ็ค' ? X60.jX : sp.name === 'แดน' ? X60.dX : X60.nX, tgt = sx > myX ? .85 : -.55; return lerp(b, tgt, sp.w * .8); };
  const up = ss(135.25, 135.6, t) * (1 - sp.w * .8) * (1 - .55 * sw);   // gaze rests on the Sleeper (up, ahead) while nobody speaks; turns to the speaker during a cue, to the tablet in the SCRL windows
  const f1 = bump70(t, X70.groan + .25, .3), f2 = bump70(t, X70.stepT1 + .05, .3), f3 = bump70(t, X70.pulse + .1, .38), flinch = .5 * f1 + .45 * f2 + f3, rea = bump70(t, 170.3, .5) + bump70(t, 185.4, .6);
  /* Jack: edgy, flinch on the groan / landing / pulse, recoil in the reaction windows */
  const jl = lookTo('แจ็ค', .85 + .04 * Math.sin(t * 1.3), X60.jX);
  const jb = { X: Wj.X, Y: X60.YB, fw, LG: Wj.LG, walk: 0, lean: .04 + .02 * Math.sin(t * 1.1) - .08 * rea - .06 * flinch + br(1, .008), hx: shift(1.3, 3) - 5 * flinch + 5 * rea + tremX(1, 1.3), packBottle: true, armShadow: true,
    E: exprAtT(JACK_E70, t), mouth: mouth70(t, 'แจ็ค'), wind: 0, rimA: .26, rim: '#a8d4d0', tilt: .03 + .05 * nod('แจ็ค') - .05 * rea + .02 * Math.sin(t * .8), look: jl, lookY: -.16 * up + .04 * Math.sin(t * .6) + .05 * sw, up9: true };
  const HANG = [-4, 104], gp = Math.max(ss(169.3, 169.7, t) * (1 - ss(170.9, 171.3, t)), ss(171.9, 172.3, t) * (1 - ss(174.5, 174.9, t)) * .75), tgJ = HANG.slice(); let kJ = 0, hnJ = 'relax';
  { const k = gp, tg = [26, 14]; if (k > .001) { tgJ[0] += k * (tg[0] - HANG[0]); tgJ[1] += k * (tg[1] - HANG[1]); kJ += k; if (k > .5) hnJ = 'grip'; } }
  const idJ = .03 * Math.sin(t * 1.2) * (1 - Math.min(1, kJ));
  const J = jackSt(t, Object.assign({}, jb, kJ > .001 ? { tN: tgJ } : { an: [AJ.an[0] + idJ, AJ.an[1] + idJ * 1.4] }, { af: [AJ.af[0] + .025 * Math.sin(t * 1.1 + 1), AJ.af[1] + .03 * Math.sin(t * 1.5)], hN: hnJ, hF: 'relax' })); jackFeet9(J);
  /* Dan: steady, rigid on the beats; hand lifts a little on D9 / D10 */
  const dK = Math.max(ss(176.9, 177.3, t) * (1 - ss(178.4, 178.9, t)), ss(180.6, 181.0, t) * (1 - ss(183.0, 183.4, t))), tgD = HANG.slice(); tgD[0] += dK * (30 - HANG[0]); tgD[1] += dK * (30 - HANG[1]);
  const idD = .025 * Math.sin(t * 1.0 + 2) * (1 - dK), dl = lookTo('แดน', .85 + .04 * Math.sin(t * 1.1), X60.dX);
  const D = danSt(t, Object.assign({ X: Wd.X, Y: X60.YB - 34, fw, LG: Wd.LG, walk: 0, lean: .035 + .02 * flinch + br(.4, .007) + .02 * nod('แดน') - .015 * dK - .03 * rea * (sp.name === 'แดน' ? 1 : 0), hx: shift(.2, 2.6) - 3 * flinch + tremX(.4, 1.0), E: exprAtT(DAN_E70, t), wind: 0, rimA: 0,
    look: dl, lookY: -.2 * up + .05 * nod('แดน') + .05 * sw, tilt: -.02 + .04 * nod('แดน'), dir: .45, sc: .96, af: [AD.af[0] + .02 * Math.sin(t * 1.2), AD.af[1] + .025 * Math.sin(t * 1.5)], hN: dK > .5 ? 'open' : 'relax' }, dK > .001 ? { tN: tgD } : { an: [AD.an[0] + idD, AD.an[1] + idD * 1.4] })); D.mouth = mouth70(t, 'แดน') * .85; D.up9 = true; D.pale = .5;
  /* Niran: pulls the tablet up (159.9–161.1), looks down at it, then up at the Sleeper; relaxed -> stiff */
  const nl = lookTo('นิรัญ', .85 + .04 * Math.sin(t * 1.4 + 2), X60.nX), idN = .03 * Math.sin(t * 1.1 + 1.2), kN = ss(159.9, 161.1, t), tgN = [lerp(HANG[0], 34, kN), lerp(HANG[1], 44, kN)];
  const tabLook = kN * (1 - ss(166.2, 166.9, t) * (1 - ss(171.5, 172.0, t))) * (1 - sp.w) * (1 - .8 * (1 - sw));   // brief checks of the tablet between lines
  const N = niranSt(t, Object.assign({ X: Wn.X, Y: X60.YB - 18, fw, LG: Wn.LG, walk: 0, lean: .03 + br(2.2, .008) + .02 * nod('นิรัญ') + .025 * flinch, hx: shift(2.6, 3.2) - 3 * flinch + tremX(2.6, .9), NE: niranE(NIR_E70, t), mouth: mouth70(t, 'นิรัญ'),
    look: nl, lookY: -.14 * up + .03 * Math.sin(t * .7) + .03 * nod('นิรัญ') + .1 * tabLook, tilt: .02 + .03 * nod('นิรัญ') + .02 * kN, wind: 0, rim: .3, rimCol: '#a8d4d0', af: [AN.af[0] + .02 * Math.sin(t * 1.2 + .4), AN.af[1] + .025 * Math.sin(t * 1.5)], hN: 'relax', hF: 'relax' },
    kN > .001 ? { tN: tgN } : { an: [AN.an[0] + idN, AN.an[1] + idN * 1.4] })); N.pouchFolio = true; N.up9 = true;
  return { J, D, N, spk: sp };
}
function popups70(t, P) {
  for (const p of POP70) { const t1 = popEnd70(p); if (t < p[2] || t > t1) continue; const st = p[0] === 'J' ? P.J : p[0] === 'D' ? P.D : P.N, h = wp(st, 'head'), sc = st.sc || 1, ps = clamp(.78 / camera.zoom, 1, 2.2);
    pushCam(1); popup(t, p[2], t1, h[0] + st.fw * 6, h[1] - (74 + 22 * (ps - 1)) * sc, u => glyph30(p[1], u), ps); ctx.restore(); }
}
/* ---------- camera ---------- */
const WIDE70 = { cx: 1840, cy: -250, z: .155 };   // the whole Sleeper (tail 36 .. head ~3640) between the 60 px side margins, the three at the left
function shot70(t, si) {   // 0..4 = 7a..7e -> {cx, cy, z, haze, rot}
  const T = X70;
  if (si === 0) { const v = eio(clamp((t - T.t0) / 2.7)), z = Math.exp(lerp(Math.log(.62), Math.log(WIDE70.z), v)); return { cx: lerp(1260, WIDE70.cx, v), cy: lerp(300, WIDE70.cy, v), z, haze: 0, rot: lerp(-.03, 0, v) }; }   // starts EXACTLY on 6d's last frame
  if (si === 1) { const u = eio(clamp((t - T.cutB) / (T.cutC - T.cutB))); return { cx: lerp(1170, 1195, u), cy: 170, z: .72, haze: .1, rot: 0 }; }
  if (si === 2) { const u = clamp((t - T.cutC) / (T.cutD - T.cutC)); return { cx: lerp(1290, 1325, u), cy: 330, z: 1.1, haze: .22, rot: 0 }; }
  if (si === 3) { const u = eio(clamp((t - T.cutD) / (T.cutE - T.cutD))); return { cx: lerp(1620, 1650, u), cy: -150, z: .42, haze: 0, rot: lerp(-.04, -.05, u) }; }
  const u = eio(clamp((t - T.cutE) / (T.end - T.cutE))); return { cx: lerp(1175, 1160, u), cy: 400, z: 1.35, haze: .15, rot: lerp(.01, -.01, u) };
}
function ep10S7(t, si) {
  calib60(); const fk = zoomK70(t), ZK = ZMAX70 * fk, c = shot70(t, si), z = c.z * (1 + ZK), sp = spk70(t);
  window.ZK70 = { t, k: fk, zoomX: 1 + ZK, speaker: sp.name, camZoom: z, shot: 'ABCDE'[si] };
  const cam = camOn(c.cx, c.cy, W * .5, H * .5, z), sh = trem70(t);
  setCam(t, Object.assign(cam, { shake: .08 + 3.0 * sh * Math.min(1, .5 / z), rotation: c.rot + .04 * D2R * Math.sin(t * .4) }));
  hall60(t, c.haze); creature70(t); slab60(t); dust70(t);
  const P = cast70(t); drawCast60(P); tablet70(t, P.N);
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.fillStyle = 'rgba(2,4,6,.1)'; ctx.fillRect(0, 0, W, H);
  spillFloor60(t);
  const gb = lightB60(t), sk = sigK70(t); for (const [s, k] of [[P.N, .9 + .5 * sk], [P.D, 1.0], [P.J, .85]]) faceLight8(s, (.16 * gb + .07 * sk) * k, s === P.N ? '#b4eee6' : '#a8e4dc');
  popups70(t, P); window.CAST70 = P; window.CAST60 = null; window.CAST10 = null;
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.fillStyle = 'rgba(3,6,8,.04)'; ctx.fillRect(0, 0, W, H);
  lap('s701');
}
function buildEp70Art() { }
const SHOTS70 = [
  { t0: window.CAPTIONS_EMB.scene_starts[6], t1: X70.cutB, n: '7a pull-out from 6d\'s last frame to a wide: the whole Sleeper turned away, the three small, the tablet lights · R9 162.16', f: t => ep10S7(t, 0) },
  { t0: X70.cutB, t1: X70.cutC, n: '7b medium on the three: D8 165.00 (Dan) · they look at the screen, then at the Sleeper · groan 167.50', f: t => ep10S7(t, 1) },
  { t0: X70.cutC, t1: X70.cutD, n: '7c closer, tablet + Niran + Jack, the Sleeper behind: hesitates, steps back once · Jack reaction 169.50 · J9 171.89', f: t => ep10S7(t, 2) },
  { t0: X70.cutD, t1: X70.cutE, n: '7d low angle, the Sleeper towers over the three, still · D9 176.83 · deep_pulse 179.04 · D10 180.56', f: t => ep10S7(t, 3) },
  { t0: X70.cutE, t1: window.CAPTIONS_EMB.scene_starts[7], n: '7e tighter on Dan · Dan reaction 184.19 · held to the dissolve into scene 8 at 189.38', f: t => ep10S7(t, 4) },
];
