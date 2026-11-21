/* =====================================================================
   EP.10 STAGE 1 — SCENE 1 "ประตูกำลังเปิด" (0.0–23.9) + plain placeholders for scenes 2–9 + end card.
   Spliced in by ep10/build/build_stage1.py in place of the EP.9 SHOTS table. Nothing from the EP.9 scenes is called;
   only engine helpers (setCam / pushCam / camOn / drawCast8 / jackSt / danSt / niranSt / walkX6 / walkLimp9 / standLG / armsAt9 ...).
   Camera angles (every cut in a silence, 0.3 s dissolve centred on the cut, every angle >= 4 s):
     1a 0.00–7.33   the three at the old terminal (it counts up by itself), the floor shakes from frame 1, light dust
     1b 7.33–16.92  Dan pulls the others back · 11.53 the ceiling comes down behind them (nobody is hit) · 14.83 the old guide lights come on one by one
     1c 16.92–23.90 behind the three, walking after the lights; pale, uneven flicker (not electric); the last 1.8 s in silence
   No UNKNOWN SIGNAL / Sleeper / shadow / eyes / sparks in this scene.
   ===================================================================== */
const E10 = {};
const X10 = { termX: 215, floorY: 200, ceilY: -250, lightX0: -305, lightDX: 125, nLights: 10, lightT0: 14.83, lightDT: .47, rockT: 11.53 };
const REACT10 = [['แจ็ค', 11.68, 12.98], ['แจ็ค', 13.03, 14.51], ['นิรัญ', 13.63, 14.70], ['แดน', 14.13, 15.12]];   // reaction sounds in the audio (no caption cue): the mouth moves in these windows only
window.REACT10 = REACT10;
function mouth10(t, spk) {   // cue mouth (engine) or a reaction window of the same speaker, shaped by the real envelope of the narration file
  let m = mouthAt(t, spk);
  for (const [s, a, b] of REACT10) if (s === spk && t >= a && t < b) { const gate = Math.min(ramp(t, a, a + .05), 1 - ramp(t, b - .06, b)), e = envAt(t); m = Math.max(m, clamp(gate * (e == null ? .5 : Math.pow(clamp(e * 1.15, 0, 1), .75)), 0, 1)); }
  return m;
}
/* ---------- shake / state curves (functions of t only) ---------- */
const wob10 = t => .78 + .22 * Math.sin(t * 5.3) * Math.sin(t * 2.1 + 1);
function q10(t) {   // floor tremor: from frame 1, easing out 5.5–7.8, a small residue, the ceiling at 11.53, a faint tail
  return .85 * ss(-.05, .12, t) * (1 - ss(5.5, 7.8, t)) * wob10(t) + .14 * ss(7, 8, t) * (1 - ss(10.6, 11.4, t)) * wob10(t)
    + 1.0 * ss(X10.rockT - .02, X10.rockT + .1, t) * (1 - ss(12.2, 14.6, t)) * (.8 + .2 * Math.sin(t * 7.1)) + .1 * ss(14, 15, t) * (1 - ss(17, 19, t));
}
const pct10 = t => clamp(.16 + .58 * t / 23.9, 0, 1);   // the gate counter on the terminal: it runs by itself, nobody touches it
const lightOn10 = (i, t) => ss(X10.lightT0 + i * X10.lightDT, X10.lightT0 + i * X10.lightDT + .35, t);
function flick10(t, i) {   // pale light, uneven: slow beats of unrelated rates + random dropouts that are never periodic
  const k = Math.floor(t * 5.3 + i * 7.7), f = t * 5.3 + i * 7.7 - k, d = lerp(hash(k * 1.37 + i), hash((k + 1) * 1.37 + i), smooth(f));
  const n = .55 + .22 * Math.sin(t * 6.9 + i * 2.1) * Math.sin(t * 2.3 + i) + .13 * Math.sin(t * 17.3 + i * 5.1);
  return clamp(n * (d < .2 ? .25 + d : 1), .08, 1);
}
/* ---------- baked art (once per RS) ---------- */
function buildEp10Art() {
  let c, x, g; const WL = 2700, WT = -520, WH = 740, X = v => v + 2000, Y = v => v - WT;
  /* back wall + ceiling underside */
  [c, x] = mk(WL, WH); let R = rng(10101);
  g = x.createLinearGradient(0, Y(-520), 0, Y(-250)); g.addColorStop(0, '#080b0e'); g.addColorStop(1, '#1b232a'); x.fillStyle = g; x.fillRect(0, Y(-520), WL, 270);
  for (let bx = -1950; bx < 700; bx += 300) { x.fillStyle = '#0e1318'; x.beginPath(); x.moveTo(X(bx), Y(-250)); x.lineTo(X(bx + 64), Y(-250)); x.lineTo(X(bx + 48), Y(-520)); x.lineTo(X(bx + 16), Y(-520)); x.closePath(); x.fill(); x.fillStyle = 'rgba(130,150,160,.10)'; x.fillRect(X(bx), Y(-250) - 3, 64, 3); }
  g = x.createLinearGradient(0, Y(-250), 0, Y(200)); g.addColorStop(0, '#56646e'); g.addColorStop(.6, '#46525b'); g.addColorStop(1, '#36424a'); x.fillStyle = g; x.fillRect(0, Y(-250), WL, 450);
  for (let px = -2000; px < 700; px += 225) for (let row = 0; row < 2; row++) { const y0 = -250 + row * 225, h = hash(px * .13 + row * 5.1); x.fillStyle = h < .5 ? `rgba(255,255,255,${.015 + .03 * h})` : `rgba(0,0,0,${.03 + .06 * (h - .5)})`; x.fillRect(X(px) + 3, Y(y0) + 3, 219, 219);
    x.fillStyle = 'rgba(8,12,16,.6)'; x.fillRect(X(px), Y(y0), 3, 225); x.fillRect(X(px), Y(y0), 225, 3); x.fillStyle = 'rgba(165,190,205,.09)'; x.fillRect(X(px) + 3, Y(y0) + 3, 1.5, 222); x.fillRect(X(px) + 3, Y(y0) + 3, 222, 1.5);
    for (const [rx, ry] of [[14, 14], [205, 14], [14, 205], [205, 205]]) { x.fillStyle = 'rgba(14,18,22,.7)'; x.beginPath(); x.arc(X(px) + rx, Y(y0) + ry, 3, 0, TAU); x.fill(); } }
  for (const [py, pr] of [[-190, 13], [-156, 9]]) {   // two old pipe runs with joints and brackets
    g = x.createLinearGradient(0, Y(py - pr), 0, Y(py + pr)); g.addColorStop(0, '#5c625f'); g.addColorStop(.3, '#464b49'); g.addColorStop(1, '#1d2123'); x.fillStyle = g; x.fillRect(0, Y(py - pr), WL, pr * 2);
    x.fillStyle = 'rgba(190,205,205,.16)'; x.fillRect(0, Y(py - pr) + 2, WL, 1.6);
    for (let jx = -1900; jx < 700; jx += 380) { x.fillStyle = '#2c3032'; x.fillRect(X(jx), Y(py - pr - 3), 12, pr * 2 + 6); }
    for (let bx = -1950; bx < 700; bx += 190) { x.fillStyle = '#1b1f22'; x.fillRect(X(bx), Y(py - pr - 4), 9, pr * 2 + 8 + 14); } }
  for (let i = 0; i < 46; i++) { const sx = -1990 + R() * 2680, sy = -300 + R() * 440; soft7(x, X(sx), Y(sy), 40 + R() * 120, 30 + R() * 90, i % 3 ? '#5a4a38' : '#0e1317', .10 + .12 * R()); }   // damp / rust blotches
  for (let i = 0; i < 90; i++) { const sx = -1990 + R() * 2680, sy = -190 + (R() - .5) * 20, L = 30 + R() * 130; g = x.createLinearGradient(0, Y(sy), 0, Y(sy + L)); g.addColorStop(0, 'rgba(70,52,34,.4)'); g.addColorStop(1, 'rgba(70,52,34,0)'); x.fillStyle = g; x.fillRect(X(sx), Y(sy), 1.4 + R() * 2.4, L); }   // rust drips under the pipes
  x.fillStyle = '#1f272d'; x.fillRect(0, Y(168), WL, 32); x.fillStyle = 'rgba(150,175,190,.12)'; x.fillRect(0, Y(168), WL, 2); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, Y(196), WL, 4);   // curb / skirting
  for (let i = 0; i < X10.nLights; i++) {   // dark recesses for the guide lights (the glow itself is drawn live)
    const lx = X10.lightX0 - i * X10.lightDX; x.fillStyle = '#080b0d'; x.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + .3, rr = (k % 2 ? 22 : 27) * (.8 + .4 * hash(i * 9 + k)); x[k ? 'lineTo' : 'moveTo'](X(lx) + Math.cos(a) * rr * .85, Y(118) + Math.sin(a) * rr * 1.1); } x.closePath(); x.fill();   // an uneven hollow in the wall (no fitting, no wire)
    x.strokeStyle = 'rgba(150,170,180,.10)'; x.lineWidth = 2; x.stroke();
    x.fillStyle = '#2a3a3c'; x.beginPath(); x.ellipse(X(lx), Y(118), 11, 13, .3, 0, TAU); x.fill(); x.fillStyle = '#3b5252'; x.beginPath(); x.ellipse(X(lx) - 3, Y(114), 5, 6, .3, 0, TAU); x.fill(); }
  x.font = `800 22px ${FONT}`; x.textAlign = 'center'; x.fillStyle = 'rgba(175,190,195,.28)'; x.fillText('LOWER LEVEL', X(X10.termX), Y(-205)); x.font = `700 17px ${FONT}`; x.fillText('ชั้นล่าง', X(X10.termX), Y(-180));   // faded stencil above the terminal
  g = x.createLinearGradient(X(-2000), 0, X(-1450), 0); g.addColorStop(0, 'rgba(4,6,8,.92)'); g.addColorStop(1, 'rgba(4,6,8,0)'); x.fillStyle = g; x.fillRect(X(-2000), 0, 550, WH);
  g = x.createLinearGradient(X(460), 0, X(700), 0); g.addColorStop(0, 'rgba(4,6,8,0)'); g.addColorStop(1, 'rgba(4,6,8,.9)'); x.fillStyle = g; x.fillRect(X(460), 0, 240, WH);
  E10.wall = c;
  /* floor */
  [c, x] = mk(2700, 660); R = rng(10102); const FY = v => v - 200;
  g = x.createLinearGradient(0, 0, 0, 660); g.addColorStop(0, '#222a30'); g.addColorStop(.35, '#2c3439'); g.addColorStop(1, '#171d22'); x.fillStyle = g; x.fillRect(0, 0, 2700, 660);
  for (const [sy, a] of [[40, .2], [92, .24], [158, .28], [246, .32], [366, .36], [520, .4]]) { x.fillStyle = `rgba(6,9,12,${a})`; x.fillRect(0, sy, 2700, 2.4); x.fillStyle = 'rgba(150,170,180,.05)'; x.fillRect(0, sy + 2.4, 2700, 1.4); }
  for (let sx = -2000; sx < 700; sx += 260) { const slope = (sx + 100) * .32 / 660; x.strokeStyle = 'rgba(6,9,12,.3)'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(sx + 2000, 0); x.lineTo(sx + 2000 + slope * 660, 660); x.stroke(); }
  for (let i = 0; i < 34; i++) soft7(x, R() * 2700, R() * 660, 60 + R() * 160, 14 + R() * 30, i % 2 ? '#6f8a94' : '#06090c', .05 + .07 * R());   // wet sheen / grime
  for (let i = 0; i < 220; i++) { x.fillStyle = `rgba(${R() < .5 ? '12,15,18' : '110,118,120'},${.2 + .3 * R()})`; x.beginPath(); x.ellipse(R() * 2700, 6 + R() * 640, 1.5 + R() * 4, 1 + R() * 2.2, R() * 3, 0, TAU); x.fill(); }   // grit
  for (let i = 0; i < 14; i++) { let sx = 2000 - 300 + R() * 900, sy = 20 + R() * 500; x.strokeStyle = 'rgba(4,6,8,.45)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(sx, sy); for (let k = 0; k < 5; k++) x.lineTo(sx += (R() - .3) * 26, sy += 8 + R() * 18); x.stroke(); }   // old floor cracks
  E10.floor = c;
  /* the rubble that closes the way back (world x 300..720, y -260..380) */
  [c, x] = mk(420, 640); R = rng(10103); const RX = v => v - 300, RY = v => v + 260;
  const prof = [[300, 380], [308, 330], [319, 272], [331, 206], [343, 126], [354, 36], [362, -96], [368, -260], [720, -260], [720, 380]];
  x.save(); x.beginPath(); prof.forEach(([px, py], i) => i ? x.lineTo(RX(px), RY(py)) : x.moveTo(RX(px), RY(py))); x.closePath(); x.clip();
  x.fillStyle = '#1a2025'; x.fillRect(0, 0, 420, 640);
  const rocks = []; for (let i = 0; i < 150; i++) rocks.push({ x: 300 + R() * 420, y: -260 + R() * 640, s: 16 + R() * 52, a: R() * 6 }); rocks.sort((a, b) => a.y - b.y);   // upper rocks first, lower ones overlap them
  for (const r of rocks) { const n = 6 + Math.floor(R() * 3), tone = 56 + R() * 40; x.fillStyle = `rgb(${tone},${tone + 3},${tone + 2})`; x.beginPath(); for (let k = 0; k < n; k++) { const a = r.a + k / n * TAU, rr = r.s * (.6 + .4 * R()) * .5; x[k ? 'lineTo' : 'moveTo'](RX(r.x) + Math.cos(a) * rr * 1.25, RY(r.y) + Math.sin(a) * rr); } x.closePath(); x.fill();
    x.strokeStyle = 'rgba(150,165,170,.16)'; x.lineWidth = 1.6; x.stroke(); x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(RX(r.x) + r.s * .12, RY(r.y) + r.s * .2, r.s * .5, r.s * .22, 0, 0, TAU); x.fill(); }
  x.restore(); x.strokeStyle = 'rgba(190,205,210,.2)'; x.lineWidth = 2.4; x.beginPath(); prof.slice(0, 8).forEach(([px, py], i) => i ? x.lineTo(RX(px), RY(py)) : x.moveTo(RX(px), RY(py))); x.stroke();
  E10.pile = c;
  [c, x] = mk(64, 64); g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(172,160,140,.85)'); g.addColorStop(.55, 'rgba(160,148,128,.4)'); g.addColorStop(1, 'rgba(150,140,120,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); E10.dust = c;
}
/* ---------- live scene pieces ---------- */
function termScreen10(t, x0, y0) {   // the terminal screen content (world coords, centre x0 / top y0; 150 x 118)
  const p = pct10(t), nSeg = Math.floor(p * 24), jit = .5 + .5 * Math.sin(t * 31) * Math.sin(t * 7.3), on = 1 - .06 * jit * (hash(Math.floor(t * 12)) < .12 ? 1 : 0);
  ctx.save(); ctx.beginPath(); ctx.rect(x0 - 75, y0, 150, 118); ctx.clip();
  ctx.fillStyle = '#0a1a1b'; ctx.fillRect(x0 - 75, y0, 150, 118);
  ctx.globalAlpha = on; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#62aaa4'; ctx.font = `700 9px ${FONT}`; ctx.fillText('LOWER GATE · STATUS', x0, y0 + 14);
  ctx.fillStyle = '#d8f6ee'; ctx.font = `800 21px ${FONT}`; ctx.fillText('ประตูกำลังเปิด', x0, y0 + 42);
  ctx.fillStyle = '#74b8b0'; ctx.font = `700 9px ${FONT}`; ctx.fillText('GATE OPENING', x0, y0 + 62);
  for (let i = 0; i < 24; i++) { ctx.fillStyle = i < nSeg ? '#9fe6dc' : 'rgba(110,170,166,.2)'; ctx.fillRect(x0 - 66 + i * 5.6, y0 + 74, 4.2, 11); }
  ctx.fillStyle = '#a8ece2'; ctx.font = `700 10px ${FONT}`; ctx.fillText(Math.floor(p * 100) + ' %', x0, y0 + 99);
  if (Math.floor(t * 1.7) % 2 === 0) { ctx.fillStyle = '#9fe6dc'; ctx.fillRect(x0 + 40, y0 + 94, 5, 9); }
  ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 0; y < 118; y += 3) ctx.fillRect(x0 - 75, y0 + y, 150, 1.2);
  const g = ctx.createRadialGradient(x0, y0 + 59, 20, x0, y0 + 59, 100); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); ctx.fillStyle = g; ctx.fillRect(x0 - 75, y0, 150, 118);
  ctx.restore();
}
function terminal10(t) {
  const x0 = X10.termX, yb = 212, q = q10(t); pushCam(1);
  ctx.save(); ctx.translate(q * 1.2 * Math.sin(t * 31), 0);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x0, yb + 6, 110, 10, 0, 0, TAU); ctx.fill();
  let g = ctx.createLinearGradient(x0 - 70, 0, x0 + 70, 0); g.addColorStop(0, '#2b2824'); g.addColorStop(.5, '#383430'); g.addColorStop(1, '#23211e'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x0 - 70, yb - 84, 140, 84, 4); ctx.fill();   // cabinet
  ctx.fillStyle = 'rgba(0,0,0,.4)'; for (let i = 0; i < 6; i++) ctx.fillRect(x0 - 50, yb - 70 + i * 9, 100, 3);
  ctx.fillStyle = '#403b35'; ctx.beginPath(); ctx.moveTo(x0 - 82, yb - 84); ctx.lineTo(x0 + 82, yb - 84); ctx.lineTo(x0 + 96, yb - 106); ctx.lineTo(x0 - 68, yb - 106); ctx.closePath(); ctx.fill();   // keyboard deck
  ctx.fillStyle = 'rgba(0,0,0,.45)'; for (let r = 0; r < 3; r++) for (let k = 0; k < 14; k++) ctx.fillRect(x0 - 62 + k * 10.5 + r * 4, yb - 101 + r * 6, 7, 3.4);
  g = ctx.createLinearGradient(0, yb - 240, 0, yb - 106); g.addColorStop(0, '#3a3631'); g.addColorStop(1, '#2a2723'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x0 - 96, yb - 240, 192, 134, 8); ctx.fill();   // monitor housing
  ctx.strokeStyle = 'rgba(190,180,160,.12)'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#0b0c0c'; ctx.beginPath(); ctx.roundRect(x0 - 82, yb - 228, 164, 126, 8); ctx.fill();
  termScreen10(t, x0, yb - 224);
  ctx.restore(); ctx.restore();
  const fl = .9 + .1 * Math.sin(t * 13.1) * Math.sin(t * 4.7);
  pushCam(1); lightPatch(x0, yb - 165, 250, .34 * fl, '#9fd8d0'); lightPatch(x0 - 40, GROUND + 20, 190, .15 * fl, '#9fd8d0', .35); ctx.restore();
}
function guideLights10(t, front) {   // the old guide lights: pale, uneven, no wires, no sparks — drawn additively
  pushCam(1);
  for (let i = 0; i < X10.nLights; i++) { const on = lightOn10(i, t); if (on <= .003) continue; const lx = X10.lightX0 - i * X10.lightDX, f = flick10(t, i) * on;
    lightPatch(lx, 118, 26, 1 * f, '#d8f4e8'); lightPatch(lx, 118, 100, .45 * f, '#a8dccd'); lightPatch(lx, 118, 230, .18 * f, '#8cc4bc'); lightPatch(lx, GROUND - 10, 150, .1 * f, '#bfe2da', .3); }
  ctx.restore();
}
function lightsNear10(x, t) { let s = 0; for (let i = 0; i < X10.nLights; i++) { const lx = X10.lightX0 - i * X10.lightDX, d = Math.abs(x - lx); s += flick10(t, i) * lightOn10(i, t) * Math.max(0, 1 - d / 380); } return clamp(s, 0, 1.2); }
function ceilingFall10(t) {   // 11.53: the ceiling comes down behind them (x 330..560): chunks fall into a rising heap, dust billows. Nobody is near it.
  const u = t - X10.rockT; if (u < -.6) return; pushCam(1);
  const lvl = u < 0 ? 380 : lerp(380, -262, eo(clamp(u / 1.5)));   // the heap's top edge (world y) rising from the floor to the ceiling
  if (u > 0) { ctx.save(); ctx.beginPath(); ctx.rect(300, lvl, 430, 700); ctx.clip(); ctx.drawImage(E10.pile, 300, -260, 420, 640); ctx.restore(); }
  for (let i = 0; i < 26; i++) { const t0 = X10.rockT + .5 * hash(i * 3.1) * hash(i + 2), x = 312 + 130 * hash(i * 7.7), s = 14 + 40 * hash(i * 5.3), v = Math.max(0, t - t0); if (v <= 0) continue;
    const y = -262 + 2400 * v * v / 2 - 20; if (y > lvl + 6 || y > 330 || v > 1.4) continue; const tone = 62 + 34 * hash(i * 2.3);
    ctx.save(); ctx.translate(x, y); ctx.rotate(v * (3 + 5 * hash(i)) * (i % 2 ? 1 : -1)); ctx.fillStyle = `rgb(${tone},${tone + 3},${tone + 2})`; ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, r = s * (.35 + .25 * hash(i * 11 + k)); ctx[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r * 1.2, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(160,175,180,.2)'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore(); }
  for (let i = 0; i < 20; i++) { const t0 = X10.rockT + .1 + .9 * hash(i * 4.1), v = t - t0; if (v < 0 || v > 7) continue; const r = (40 + 150 * eo(clamp(v / 2.2))) * (.7 + .5 * hash(i * 2.9)), a = .75 * (1 - ss(1.5, 7, v)) * ss(0, .25, v);
    ctx.globalAlpha = a; ctx.drawImage(E10.dust, 320 + 150 * hash(i * 6.3) - 70 * eo(clamp(v / 4)) - r, 90 + 190 * hash(i * 8.1) - 40 * v - r * .8, r * 2, r * 1.6); }
  ctx.globalAlpha = 1; ctx.restore();
}
function blastDust10(t) {   // dust pushed from the right: soft pale-brown puffs sweeping right -> left across the three (screen space)
  const u = t - BL10.t0; if (u < -.05 || u > 2.6) return; ctx.save(); ctx.setTransform(RS, 0, 0, RS, 0, 0);
  for (let i = 0; i < 9; i++) { const d0 = .12 * hash(i * 3.7), v = u - d0; if (v < 0 || v > 2.2) continue; const x = W + 120 - (W + 400) * eo(clamp(v / 1.6)) * (.8 + .2 * hash(i)), y = 420 + 300 * hash(i * 5.1), r = 120 + 110 * hash(i * 2.3);
    ctx.globalAlpha = .34 * (1 - ss(1.0, 2.2, v)) * ss(0, .15, v); ctx.drawImage(E10.dust, x - r, y - r * .7, r * 2, r * 1.4); }
  ctx.globalAlpha = 1; ctx.restore();
}
function grit10(t, q) {   // light grit / dust falling from the ceiling (screen-space, a function of t)
  if (q < .02) return; ctx.save(); ctx.setTransform(RS, 0, 0, RS, 0, 0);
  for (let i = 0; i < 46; i++) { const sp = 90 + 170 * hash(i * 1.9), ph = (t * sp / 900 + hash(i * 3.3)) % 1, x = 10 + (W - 20) * hash(i * 5.7), y = 150 + ph * 760, s = 1.2 + 2.2 * hash(i * 9.1);
    ctx.globalAlpha = Math.min(.7, .55 * q) * (1 - ss(.7, 1, ph)); ctx.fillStyle = hash(i * 2.1) < .5 ? '#a49a88' : '#6d6a62'; ctx.fillRect(x + 3 * Math.sin(t * 2 + i), y, s, s * 1.4); }
  ctx.globalAlpha = 1; ctx.restore();
}
/* ---------- the three ---------- */
const SEG10 = { D: [[-125, -205, 7.50, 9.90], [-205, -455, 19.10, 25.2]], N: [[-30, -110, 7.60, 10.00], [-110, -360, 19.25, 25.2]], J: [[70, -10, 7.70, 10.15], [-10, -260, 19.40, 25.3]] };
function walk10(t, segs, limp, fw) {   // chain of foot-locked walks (Jack's wrapped foot = walkLimp9, the 8c pose); stands between them
  let i = 0; while (i + 1 < segs.length && t >= segs[i + 1][2]) i++; const [X0, X1, t0, t1] = segs[i];
  if (t < t0 && i === 0) return { X: X0, LG: standLG(fw, limp ? .55 : .5), walking: false, D: 0, hitch: 0 };
  return limp ? walkLimp9(t, X0, X1, t0, t1, fw) : walkX6(t, X0, X1, t0, t1, fw, false);
}
/* 11.53: the air pressure + dust from the right push the three a few steps to the LEFT (the way they face): feet-locked stumble 11.53–11.88, back to the spot 12.05–13.0 */
const BL10 = { t0: X10.rockT, t1: X10.rockT + .35, r0: 12.05, r1: 13.0, end: 13.2, dJ: 50, dD: 34, dN: 38 };
function blast10(t, Xb, d, limp, fw) {   // -> null outside the window; else {X, LG, walking, hitch, off}
  if (t < BL10.t0 || t >= BL10.end) return null;
  const W = limp ? walkLimp9(Math.min(t, BL10.r0), Xb, Xb - d, BL10.t0, BL10.t1, fw) : walkX6(Math.min(t, BL10.r0), Xb, Xb - d, BL10.t0, BL10.t1, fw, false);
  if (t < BL10.r0) return { X: W.X, LG: W.LG, walking: W.walking, hitch: W.hitch || 0, off: Xb - W.X };
  const u = eio(clamp((t - BL10.r0) / (BL10.r1 - BL10.r0))), off = d * (1 - u); return { X: Xb - off, LG: W.LG, walking: false, hitch: 0, off };
}
const blastK10 = { push: t => ss(BL10.t0, BL10.t0 + .2, t) * (1 - ss(BL10.t0 + .55, BL10.t0 + 1.2, t)), shield: t => ss(BL10.t0, BL10.t0 + .12, t) * (1 - ss(BL10.t0 + .6, BL10.t0 + 1.0, t)),
  bal: t => ss(BL10.t0 + .3, BL10.t0 + .55, t) * (1 - ss(BL10.t0 + 1.1, BL10.t0 + 1.5, t)), brush: t => ss(12.2, 12.45, t) * (1 - ss(12.95, 13.25, t)) };
function crew10(t, face) {   // face: +1 = 1a (turned to the terminal) · -1 = 1b / 1c (after the turn)
  const q = q10(t), sh = q * Math.sin(t * 9), fw = face;
  const gaze = (a, b, c, d) => lerp(lerp(a, b, ss(10.9, 11.6, t)), lerp(c, d, ss(14.1, 14.8, t)), ss(14.1, 14.8, t));
  let J, D, N;
  if (face > 0) {
    const AJ = armsAt9(0, t, 3, 0, .26), AD = armsAt9(0, t, 9, 0), AN = armsAt9(0, t, 31, 0);
    J = jackSt(t, { X: 70, Y: GROUND, fw, LG: standLG(fw, .55), lean: .1 + .02 * sh, E: exprAtT([[0, 'doubt'], [3.9, 'worry'], [5.0, 'doubt'], [6.6, 'worry']], t), mouth: mouth10(t, 'แจ็ค'), wind: 0, rimA: .3, rim: '#a8d4d0', armShadow: true, packBottle: true, tilt: .03 + .02 * sh, look: .85, lookY: .1, up9: true, an: AJ.an, af: AJ.af, hN: 'relax', hF: 'relax' }); jackFeet9(J);
    D = danSt(t, { X: -125, Y: GROUND - 34, fw, LG: standLG(fw, .4), hx: 1.2 * Math.sin(t * .7), lean: .03 + .02 * sh, E: DAN_E(t > 6.2 ? .72 : .66, { bl: 1.3, br: 1.3 }), wind: 0, rimA: 0, look: .7 + .1 * Math.sin(t * 1.3), lookY: .1, tilt: -.02, dir: .4, sc: .96, an: AD.an, af: AD.af }); D.mouth = mouth10(t, 'แดน') * .85; D.up9 = true;
    N = niranSt(t, { X: -30, Y: GROUND - 18, fw, LG: standLG(fw, .5), hx: .8 * Math.sin(t * .5 + 1), lean: .05 + .02 * sh, NE: niranE([[0, 'wary'], [4.4, 'hard'], [6.8, 'firm']], t), mouth: mouth10(t, 'นิรัญ'), look: .85, lookY: .1, tilt: .02, wind: 0, rim: .35, rimCol: '#a8d4d0', an: AN.an, af: AN.af, hN: 'relax', hF: 'relax' }); N.pouchFolio = true; N.up9 = true;
  } else {
    let Wd = walk10(t, SEG10.D, false, fw), Wn = walk10(t, SEG10.N, false, fw), Wj = walk10(t, SEG10.J, true, fw);
    const B = { D: walk10(t - .06, SEG10.D, false, fw), N: walk10(t - .06, SEG10.N, false, fw), J: walk10(t - .06, SEG10.J, true, fw) };
    const aD = walkF9(Wd, B.D), aN = walkF9(Wn, B.N), aJ = walkF9(Wj, B.J), AD = armsAt9(Wd.D, t, 9, aD), AN = armsAt9(Wn.D, t, 31, aN), AJ = armsAt9(Wj.D, t, 3, aJ, .26);
    const bD = blast10(t, Wd.X, BL10.dD, false, fw), bN = blast10(t, Wn.X, BL10.dN, false, fw), bJ = blast10(t, Wj.X, BL10.dJ, true, fw);
    if (bD) Wd = Object.assign({}, Wd, bD); if (bN) Wn = Object.assign({}, Wn, bN); if (bJ) Wj = Object.assign({}, Wj, bJ);
    const K = blastK10, push = K.push(t), shield = K.shield(t), bal = K.bal(t), brush = K.brush(t), reach = ss(11.6, 11.85, t) * (1 - ss(12.5, 13.0, t));
    const lJ = ss(17.0, 18.3, t), lk = {   // gaze: back at the screen -> back at the heap -> ahead at the lights
      J: lerp(lerp(-.5, -.62, ss(10.9, 11.6, t)), .6, lJ), N: lerp(lerp(-.4, -.62, ss(10.9, 11.6, t)), .85, ss(14.2, 14.9, t)), D: lerp(lerp(.15, -.55, ss(10.9, 11.6, t)), .85, ss(14.6, 15.2, t)) };
    const rise = brush, pull = ss(7.35, 7.7, t) * (1 - ss(10.4, 11.2, t));   // Jack: a hand at the chest at the crash · Dan: the arm that waves them back
    const jb = { X: Wj.X, Y: GROUND, fw, LG: Wj.LG, walk: Wj.walking ? .8 : 0, lean: .05 + .06 * Wj.hitch + .05 * rise + .02 * sh + .14 * push + .12 * bal * (.6 + .4 * Math.sin(t * 9)), E: exprAtT([[0, 'worry'], [11.53, 'shock'], [12.9, 'gulp'], [15.0, 'worry'], [17.4, 'gulp'], [19.2, 'worry']], t), mouth: mouth10(t, 'แจ็ค'), wind: 0, rimA: .28, rim: '#a8d4d0', armShadow: true, packBottle: true, tilt: .03 + .02 * sh + .05 * push, look: lk.J, lookY: .05, up9: true };
    let an = AJ.an, hN = 'relax'; { const k = jackSt(t, Object.assign({}, jb, { tN: [26, 58] })); an = [lerp(an[0], k.an[0], rise), lerp(an[1], k.an[1], rise)]; hN = rise > .5 ? 'open' : 'relax'; }
    let af = AJ.af;
    { const sh2 = jackSt(t, Object.assign({}, jb, { tN: [24, -18], tF: [18, -8] })); an = [lerp(an[0], sh2.an[0], shield), lerp(an[1], sh2.an[1], shield)]; af = [lerp(af[0], sh2.af[0], shield), lerp(af[1], sh2.af[1], shield)]; if (shield > .5) hN = 'open';   // arms up in front of the face
      an = [lerp(an[0], 1.1, bal), lerp(an[1], 1.45, bal)]; af = [lerp(af[0], .75, bal), lerp(af[1], 1.25, bal)]; if (bal > .5) hN = 'open'; }   // both arms out for balance (nearly falls, does not)
    J = jackSt(t, Object.assign({}, jb, { an, af, hN, hF: shield > .5 || bal > .5 ? 'open' : 'relax' })); jackFeet9(J);
    const db = { X: Wd.X, Y: GROUND - 34, fw, LG: Wd.LG, walk: Wd.walking ? .8 : 0, lean: .04 + .02 * sh + .08 * push, E: DAN_E(t < 11 ? .76 : .7, { bl: 1.4, br: 1.4 }), wind: 0, rimA: 0, look: lk.D, lookY: .05, tilt: -.02, dir: .45, sc: .96 };
    let dAn = AD.an, dAf = AD.af, dH = 'relax'; { const k = danSt(t, Object.assign({}, db, { tN: [-40, 44] })); dAn = [lerp(dAn[0], k.an[0], pull), lerp(dAn[1], k.an[1], pull)]; dH = pull > .5 ? 'open' : 'relax';
      const kr = danSt(t, Object.assign({}, db, { tN: [-44, 30] })); dAn = [lerp(dAn[0], kr.an[0], reach), lerp(dAn[1], kr.an[1], reach)]; if (reach > .5) dH = 'open';   // Dan reaches back toward Jack
      const ks = danSt(t, Object.assign({}, db, { tF: [22, -12] })); dAf = [lerp(dAf[0], ks.af[0], shield), lerp(dAf[1], ks.af[1], shield)]; }   // far arm up over the face
    D = danSt(t, Object.assign({}, db, { an: dAn, af: dAf, hN: dH })); D.mouth = mouth10(t, 'แดน') * .85; D.up9 = true;
    N = niranSt(t, { X: Wn.X, Y: GROUND - 18, fw, LG: Wn.LG, walk: Wn.walking ? .8 : 0, lean: .05 + .03 * rise + .02 * sh + .1 * push, NE: niranE([[0, 'hard'], [11.53, 'wary'], [14.6, 'firm'], [17.3, 'tired']], t), mouth: mouth10(t, 'นิรัญ'), look: lk.N, lookY: 0, tilt: .02, wind: 0, rim: .3, rimCol: '#a8d4d0', an: AN.an, af: AN.af, hN: 'relax', hF: 'relax' }); N.pouchFolio = true; N.up9 = true;
    { const ns = niranSt(t, { X: Wn.X, Y: GROUND - 18, fw, LG: Wn.LG, lean: .1, NE: niranE([[0, 'wary']], t), look: -.6, tN: [24, -18], tF: [18, -8] }), nb = niranSt(t, { X: Wn.X, Y: GROUND - 18, fw, LG: Wn.LG, lean: .1, NE: niranE([[0, 'wary']], t), look: -.6, tN: [26, 58] });
      const an = [lerp(N.an[0], ns.an[0], shield), lerp(N.an[1], ns.an[1], shield)], af = [lerp(N.af[0], ns.af[0], shield), lerp(N.af[1], ns.af[1], shield)]; N.an = an; N.af = af; if (brush > .01) N.an = [lerp(N.an[0], nb.an[0], brush), lerp(N.an[1], nb.an[1], brush)]; if (shield > .02) N._s = rig(N); }   // Niran: arm up over his face, then dusts his chest
  }
  return { J, D, N };
}
function lightFaces10(P, t, face) {   // the terminal (1a) or the guide lights light their faces
  const sc = face > 0 ? .2 : 0;
  for (const [s, k] of [[P.J, 1], [P.D, .8], [P.N, .9]]) { const near = lightsNear10(s.X, t), a = sc * k + .14 * near * k + (face < 0 ? .07 * k * (1 - ss(7, 8, t)) : 0); if (a > .01) faceLight8(s, a, face > 0 ? '#a8e4dc' : '#c4e8e0'); }
}
function corridor10(t) {   // wall, floor, pieces behind the cast
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#0a0e11'; ctx.fillRect(0, 0, W, H);
  blitCrop(E10.wall, -2000, -520, 2700, 740, 1);
  pushCam(1.18); for (const bx of [-1500, -700, 100, 900]) { ctx.fillStyle = 'rgba(6,9,12,.92)'; ctx.fillRect(bx, -470, 420, 70); ctx.fillStyle = 'rgba(120,140,150,.1)'; ctx.fillRect(bx, -402, 420, 2); } ctx.restore();   // foreground ducts: a little parallax at the top of the frame
  blitCrop(E10.floor, -2000, 200, 2700, 660, 1);
  fog(t, .6, GROUND - 90, .06 + .1 * ss(X10.rockT, X10.rockT + 1.5, t) * (1 - ss(15, 21, t)), 7, 1.5);
  terminal10(t); guideLights10(t); ceilingFall10(t);
}
function ep10S1(t, si) {
  const q = q10(t), face = si === 0 ? 1 : -1; let cam;
  if (si === 0) { const u = eio(clamp(t / 7.33)); cam = camOn(lerp(90, 82, u), GROUND - 172, W * .5, H * .5, lerp(1.12, 1.2, u)); }
  else if (si === 1) { const u = eio(clamp((t - 12.6) / 4.3)); cam = camOn(lerp(70, 40, u) - 38 * ss(11.3, 11.7, t) * (1 - ss(12.8, 13.6, t)), GROUND - 168, W * .5, H * .5, lerp(.93, .9, eio(clamp((t - 7.33) / 9.6)))); }
  else { const P0 = [SEG10.D, SEG10.N, SEG10.J].map(s => walk10(t, s, false, -1).X); cam = camOn(P0.reduce((a, b) => a + b, 0) / 3 - 30, GROUND - 165, W * .5, H * .48, lerp(1.2, 1.3, clamp((t - 16.92) / 7))); }
  setCam(t, Object.assign(cam, { shake: .15 + .1 * q, rotation: .07 * D2R * Math.sin(t * .4) })); quakeCam9(t, q, 1);
  corridor10(t);
  const P = crew10(t, face);
  drawCast8([{ s: P.D, k: 'dan', sw: 150 }, { s: P.N, k: 'niran', sw: 140 }, { s: P.J, k: 'jack', sw: 150 }]);
  lightFaces10(P, t, face);
  blastDust10(t); grit10(t, q * .9 + .12 * (t < 23.9 ? 1 : 0)); window.CAST10 = P;
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.fillStyle = 'rgba(4,8,10,.12)'; ctx.fillRect(0, 0, W, H);
  lap('s101');
}
/* ---------- placeholders for scenes 2–9 and the end card ---------- */
function ph10(t, label, sub) {
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#0d1319'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(190,205,212,.55)'; ctx.font = `800 40px ${FONT}`; ctx.fillText(label, W / 2, 500); ctx.font = `700 26px ${FONT}`; ctx.fillStyle = 'rgba(190,205,212,.38)'; ctx.fillText(sub, W / 2, 556); ctx.font = `600 20px ${FONT}`; ctx.fillText('placeholder — ยังไม่ทำ', W / 2, 604);
  window.CAST10 = null;
}
const SS10 = (window.CAPTIONS_EMB && window.CAPTIONS_EMB.scene_starts) || [0, 23.9, 51.48, 81.03, 111.61, 135.25, 159.01, 189.38, 212.89], VOICE_END10 = 243.64, TOTAL10 = 252.14;
const SHOTS = [
  { t0: 0, t1: 7.33, n: '1a three at the old terminal: it counts "ประตูกำลังเปิด" by itself · floor shakes from frame 1 · J1 0.39 · R1 4.63', f: t => ep10S1(t, 0) },
  { t0: 7.33, t1: 16.92, n: '1b Dan pulls them back · 11.53 ceiling falls behind them · 14.83 old guide lights on one by one · D1 7.68 · J2 15.25', f: t => ep10S1(t, 1) },
  { t0: 16.92, t1: SS10[1], n: '1c behind the three, walking after the lights · R2 17.34 · D2 19.60 · silence 22.10–23.90 · dissolve into scene 2', f: t => ep10S1(t, 2) },
  ...SS10.slice(1).map((s, i) => ({ t0: s, t1: i + 2 < SS10.length ? SS10[i + 2] : VOICE_END10, n: `${i + 2}p placeholder scene ${i + 2}`, f: t => ph10(t, 'ฉาก ' + (i + 2), SCENE_NAMES[i + 1]) })),
  { t0: VOICE_END10, t1: TOTAL10, n: 'card placeholder end card', f: t => ph10(t, 'การ์ดท้ายตอน', 'END TEXT · เรื่องสมมติ · สร้างด้วย AI') },
];
