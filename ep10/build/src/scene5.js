/* =====================================================================
   EP.10 STAGE 5 — SCENE 5 "ประตูเปิด" (111.61–135.25). Spliced in by ep10/build/build_stage5.py after scene4.js (scenes 1–4 untouched).
   The three (drawJack / drawDan / drawNiran via the same cast helpers as scene 4) stand in front of the lower gate: a tall double gate (about 4 x a person)
   whose two leaves slide open by themselves, slowly (111.61 -> 119.6). Dust falls from the lintel, the floor trembles, a pale uneven light spills out of the slot.
   Behind the slot: dark. At 117.11 ONE pale-green eye (same colours / vertical pupil as the sleeper eye in test/sleeper_lab.html: iris #8aa892, pupil #050706,
   socket #151210, highlight, soft glow) opens in the dark, with a solid dark mass around it: a feathered blob with NO outline, no rim light, no mouth / teeth / body shape.
   No Sleeper full body (drawSleeperFull is never called here). No UNKNOWN SIGNAL, no อรุณ, the radio stays broken (not shown).
   Camera angles (every cut in a silence, 0.3 s dissolve centred on the cut, every angle >= 4 s):
     5a 111.61–120.07  wide: the gate opens, dust, tremor, the eye at 117.11, Jack flinches (reaction voice 117.81–119.45)
     5b 120.07–128.91  the three: Jack withdraws his words (J7 120.70) and steps back, Niran freezes then speaks (R7 126.31), Dan stands rigid; the dark mass breathes
     5c 128.91–135.25  Dan raises a hand (D5 129.62), the camera pushes slowly toward the eye, everything still; dissolve out into scene 6 at 135.25
   ===================================================================== */
const X50 = { cutB: 120.07, cutC: 128.91, end: 135.25, t0: 111.61, openEnd: 119.6, eye: 117.11, gx: -70, gh: 62, lw: 190, top: -540, bot: 252, dX: 10, nX: 98, jX: 182, jBack: 196 };
const ZMAX50 = .09;
const CUES50 = (() => window.CAPTIONS_EMB.cues.filter(c => c.scene === 5).map(c => [c.speaker, c.start, c.end, c.id]))();
const REACT50 = [['แจ็ค', 117.81, 119.45]];   // reaction sound (no caption cue): the mouth moves in this window only
window.REACT50 = REACT50;
function mouth50(t, spk) {   // cue mouth (engine) or the reaction window, shaped by the real envelope of the narration file
  let m = mouthAt(t, spk);
  for (const [s, a, b] of REACT50) if (s === spk && t >= a && t < b) { const gate = Math.min(ramp(t, a, a + .05), 1 - ramp(t, b - .06, b)), e = envAt(t); m = Math.max(m, clamp(gate * (e == null ? .5 : Math.pow(clamp(e * 1.15, 0, 1), .75)), 0, 1)); }
  return m;
}
function spk50(t) {
  let best = { name: null, w: 0, id: null };
  for (const [n, a, b, id] of CUES50) { const w = ss(a - .1, a + .35, t) * (1 - ss(b + .15, b + .9, t)); if (w > best.w) best = { name: n, w, id }; }
  return best;
}
/* push-in: grows slowly across the whole cue (max 9 %), relaxes in the silence after it */
function zoomK50(t) { let f = 0; for (const [n, a, b] of CUES50) { const u = clamp((t - a) / Math.max(.3, b - a)), v = t < a ? 0 : t <= b ? eio(u) * ss(a, a + .12, t) : 1 - ss(b + .05, b + .95, t); f = Math.max(f, v); } return f; }
/* ---------- the acting plan (faces from the existing EXV / NE tables, incl. the stage-4 entries; one key per beat) ---------- */
const JACK_E50 = [[111.61, 'wor4'], [117.3, 'shk4'], [119.6, 'wor4'], [120.6, 'wor4'], [125.4, 'bfl4'], [126.2, 'bfl4'], [128.4, 'wor4'], [129.5, 'shk4']];
const DAN_E50 = [[111.61, 'grm4'], [117.3, 'alr4'], [119.5, 'grm4'], [123.6, 'alr4'], [125.2, 'grm4'], [129.5, 'grm4']];
const NIR_E50 = [[111.61, 'cur4'], [117.3, 'tak4'], [120.6, 'tak4'], [126.2, 'hrd4'], [128.5, 'sus4'], [132.4, 'tak4']];
/* popups: [who, kind, t0, hold]  in .28 s · hold .6–1.2 s · out .25 s ; at most one per person per cue / reaction window */
const POP50 = [
  ['J', 'bang', 117.55, 1.0],   // reaction (no cue): Jack "!"
  ['N', 'bang', 117.95, .8],    // reaction: Niran "!"
  ['D', 'dots', 118.45, 1.0],   // reaction: Dan "…"
  ['J', 'sweat', 121.9, 1.2],   // J7 Jack: sweat drop
  ['D', 'dots', 123.3, 1.0],    // J7 Dan: "…"
  ['J', 'ques', 127.0, .8],     // R7 Jack: "?"
  ['N', 'dots', 126.9, .8],     // R7 Niran: "…"
  ['D', 'sweat', 130.3, 1.0],   // D5 Dan: sweat drop
  ['N', 'bang', 130.8, .7],     // D5 Niran: "!"
];
const popEnd50 = p => p[2] + .53 + p[3];
/* ---------- baked art: gate leaf + gate frame ---------- */
function buildEp50Art() {
  let c, x, g; const LW = X50.lw, LH = X50.bot - X50.top;
  [c, x] = mk(LW, LH);
  g = x.createLinearGradient(0, 0, LW, 0); g.addColorStop(0, '#4a5b66'); g.addColorStop(.7, '#3c4b55'); g.addColorStop(1, '#222d35'); x.fillStyle = g; x.fillRect(0, 0, LW, LH);
  for (let i = 0; i < 5; i++) { const rx = 20 + i * 34; x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(rx, 0, 3, LH); x.fillStyle = 'rgba(170,195,205,.07)'; x.fillRect(rx + 3, 0, 1.5, LH); }
  for (const by of [150, 330, 520, 700]) { g = x.createLinearGradient(0, by, 0, by + 16); g.addColorStop(0, '#3a474f'); g.addColorStop(1, '#1b242a'); x.fillStyle = g; x.fillRect(0, by, LW, 16); x.fillStyle = 'rgba(190,210,218,.14)'; x.fillRect(0, by, LW, 1.5);
    for (let k = 0; k < 6; k++) { x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.arc(14 + k * 33, by + 8, 3.2, 0, TAU); x.fill(); x.fillStyle = 'rgba(170,195,205,.18)'; x.beginPath(); x.arc(13.4 + k * 33, by + 7.4, 1.4, 0, TAU); x.fill(); } }
  for (let i = 0; i < 16; i++) { const sx = hash(i * 2.7) * (LW - 20), sw = 5 + hash(i * 5.3) * 15, sy = hash(i * 9.1) * LH * .72, sh = 90 + hash(i * 3.3) * 280;
    g = x.createLinearGradient(0, sy, 0, sy + sh); g.addColorStop(0, 'rgba(78,56,40,0)'); g.addColorStop(.3, `rgba(78,56,40,${.12 + .12 * hash(i + 4)})`); g.addColorStop(1, 'rgba(78,56,40,0)'); x.fillStyle = g; x.fillRect(sx, sy, sw, sh); }
  g = x.createLinearGradient(0, LH - 120, 0, LH); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.4)'); x.fillStyle = g; x.fillRect(0, LH - 120, LW, 120);
  x.fillStyle = '#070b0e'; x.fillRect(LW - 9, 0, 9, LH); x.fillStyle = 'rgba(170,200,205,.2)'; x.fillRect(LW - 10.5, 0, 1.5, LH);
  E10.leaf5 = c;
  /* frame: lintel + two pillars + sill, baked on x -250..230, y -600..262 */
  const FX = v => v + 250, FY = v => v + 600; [c, x] = mk(480, 862);
  const pil = (x0, x1) => { g = x.createLinearGradient(FX(x0), 0, FX(x1), 0); g.addColorStop(0, '#52636e'); g.addColorStop(.5, '#42525c'); g.addColorStop(1, '#2a363e'); x.fillStyle = g; x.fillRect(FX(x0), FY(-600), x1 - x0, 862);
    x.fillStyle = 'rgba(170,195,205,.14)'; x.fillRect(FX(x0), FY(-600), 1.8, 862); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(FX(x1) - 3, FY(-600), 3, 862);
    for (let k = 0; k < 14; k++) { x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.arc(FX((x0 + x1) / 2), FY(-560 + k * 56), 3.2, 0, TAU); x.fill(); } };
  pil(-250, -200); pil(180, 230);
  g = x.createLinearGradient(0, FY(-600), 0, FY(-540)); g.addColorStop(0, '#5a6c78'); g.addColorStop(1, '#303d46'); x.fillStyle = g; x.fillRect(0, FY(-600), 480, 60);
  x.fillStyle = 'rgba(190,210,218,.16)'; x.fillRect(0, FY(-600), 480, 1.8); x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(FX(-200), FY(-540), 380, 8);
  x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(FX(-200), FY(-540) + 8, 380, 10);
  x.fillStyle = '#1b242a'; x.fillRect(FX(-206), FY(252), 392, 10); x.fillStyle = 'rgba(170,195,205,.14)'; x.fillRect(FX(-206), FY(252), 392, 1.6);
  x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(FX(-200), FY(-540), 7, 792); x.fillRect(FX(173), FY(-540), 7, 792);
  E10.gate5 = c;
}
/* ---------- timing helpers ---------- */
const flk5 = t => 1 - .17 * (hash(Math.floor(t * 11.7) + 3) < .17 ? 1 : 0) - .07 * (.5 + .5 * Math.sin(t * 19) * Math.sin(t * 4.7 + 2)) - .06 * (hash(Math.floor(t * 3.7) + 11) < .22 ? 1 : 0);   // uneven pale dips, never periodic, never to black
const gapH50 = t => 2 + (X50.gh - 2) * eio(clamp((t - X50.t0) / (X50.openEnd - X50.t0)));   // half-width of the slot
const gapF50 = t => clamp((gapH50(t) - 2) / (X50.gh - 2));
const lightB50 = t => ss(X50.t0 + .1, X50.t0 + 2.0, t) * (.3 + .7 * gapF50(t)) * flk5(t);
const eyeA50 = t => ss(X50.eye, X50.eye + .9, t);
const massA50 = t => ss(X50.eye - .5, X50.eye + .5, t);
const breath50 = t => Math.sin(t * 2.05);
const EYE50 = t => [X50.gx - 6, -92 + 1.6 * breath50(t) * massA50(t)];
const trem50 = t => ss(X50.t0, X50.t0 + 1.2, t) * (1 - ss(X50.openEnd - .4, X50.openEnd + 1.4, t)) * (.7 + .3 * Math.sin(t * 1.9));
/* ---------- the room: dark wall + floor ---------- */
function room50(t) {
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#04070a'; ctx.fillRect(0, 0, W, H);
  pushCam(1);
  let g = ctx.createLinearGradient(0, -900, 0, 252); g.addColorStop(0, '#0b1317'); g.addColorStop(1, '#17232a'); ctx.fillStyle = g; ctx.fillRect(-800, -900, 1600, 1152);
  for (let px = -770; px <= 770; px += 154) { ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(px, -900, 3, 1152); ctx.fillStyle = 'rgba(150,175,185,.06)'; ctx.fillRect(px + 3, -900, 1.6, 1152); }
  g = ctx.createLinearGradient(0, 250, 0, 900); g.addColorStop(0, '#141c20'); g.addColorStop(1, '#06090b'); ctx.fillStyle = g; ctx.fillRect(-800, 250, 1600, 650); ctx.fillStyle = 'rgba(150,175,185,.07)'; ctx.fillRect(-800, 248, 1600, 1.6);
  for (let k = 0; k < 7; k++) { ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(-800, 282 + k * k * 9 + k * 14, 1600, 2); }   // floor joints (perspective-ish)
  ctx.restore();
}
/* ---------- the gate: interior (dark, soft mass), leaves, frame; the eye is drawn after the room darkening (eye50 pass) ---------- */
function gate50(t) {
  pushCam(1);
  const gx = X50.gx, h = gapH50(t), top = X50.top, bot = X50.bot, gf = gapF50(t), b = lightB50(t), ma = massA50(t);
  ctx.save(); ctx.beginPath(); ctx.rect(gx - h, top, h * 2, bot - top); ctx.clip();
  ctx.fillStyle = '#020406'; ctx.fillRect(gx - h, top, h * 2, bot - top);
  let g = ctx.createLinearGradient(0, top, 0, bot); g.addColorStop(0, 'rgba(14,26,30,0)'); g.addColorStop(.55, `rgba(22,40,44,${.55 * b})`); g.addColorStop(1, `rgba(60,96,100,${.85 * b})`); ctx.fillStyle = g; ctx.fillRect(gx - h, top, h * 2, bot - top);   // pale haze deep inside (low, uneven)
  /* the mass: a feathered dark blob wider than the slot (no outline, no rim, no shape) */
  if (ma > 0.001) { const by = -74 + 2.2 * breath50(t), sy = 2.2 * (1 + .012 * breath50(t)); ctx.save(); ctx.translate(gx, by); ctx.scale(1, sy); g = ctx.createRadialGradient(0, 0, 0, 0, 0, 96); g.addColorStop(0, '#010203'); g.addColorStop(.7, '#010203'); g.addColorStop(1, 'rgba(1,2,3,0)'); ctx.globalAlpha = ma; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 96, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.restore();
  /* leaves */
  ctx.save(); ctx.beginPath(); ctx.rect(gx - 190, top, 380, bot - top); ctx.clip();
  ctx.drawImage(E10.leaf5, gx - h - X50.lw, top, X50.lw, bot - top);
  ctx.save(); ctx.translate(gx + h, top); ctx.scale(-1, 1); ctx.drawImage(E10.leaf5, -X50.lw, 0, X50.lw, bot - top); ctx.restore();
  ctx.restore();
  ctx.drawImage(E10.gate5, gx - 240, -600, 480, 862);
  ctx.restore();
}
function dust50(t) {   // pale dust falling from the lintel / slot edges: no glow, no sparks
  if (t < X50.t0 - .2 || t > 129) return; pushCam(1); const gx = X50.gx;
  for (let i = 0; i < 48; i++) { const ts = X50.t0 + i * .27, life = 3 + 2 * hash(i), u = (t - ts) / life; if (u < 0 || u > 1) continue;
    const x0 = gx + (hash(i * 3.1) - .5) * 2 * (gapH50(ts) + 90), y = X50.top + 10 + u * (640 + 120 * hash(i * 7.7)), x = x0 + 9 * Math.sin(u * 5 + i) , a = .4 * ss(0, .1, u) * (1 - ss(.7, 1, u)) * (1 - .7 * ss(120, 129, ts + u * life));
    ctx.fillStyle = `rgba(176,188,186,${a})`; ctx.fillRect(x, y, 1.2 + 1.6 * hash(i * 1.9), 1.2 + 1.6 * hash(i * 1.9)); }
  ctx.restore();
}
function eyePass50(t) {   // the eye + its glow, clipped to the slot (drawn on top of the darkened room, under the leaves' edge by the clip)
  const ea = eyeA50(t); if (ea <= .001) return; pushCam(1); const gx = X50.gx, h = gapH50(t);
  ctx.save(); ctx.beginPath(); ctx.rect(gx - h, X50.top, h * 2, X50.bot - X50.top); ctx.clip();
  const [ex, ey] = EYE50(t); eye50(ctx, ex, ey, 1.4, ea * .82, -.55, ea); ctx.restore(); ctx.restore();
}
function eye50(c, x, y, s, open, look, a) {   // same colours / pupil / socket / highlight as sleeperEye (test/sleeper_lab.html), no outline ring, no blink
  const ew = 16.5 * s, eh = Math.max(.8 * s, 9.2 * s * open), tl = -.06, squint = (1 - .35 * look);
  c.save(); c.translate(x, y); c.globalAlpha = a;
  const sg = c.createRadialGradient(0, 2 * s, 2 * s, 0, 2 * s, ew + 12 * s); sg.addColorStop(0, '#0d0b0a'); sg.addColorStop(.7, '#151210'); sg.addColorStop(1, 'rgba(21,18,16,0)');
  c.fillStyle = sg; c.beginPath(); c.ellipse(0, 1.5 * s, ew + 9 * s, 14.5 * s, tl, 0, TAU); c.fill();
  if (open > .05) {
    c.save(); c.beginPath(); c.ellipse(0, 0, ew, eh, tl, 0, TAU); c.clip(); c.fillStyle = '#8aa892'; c.fillRect(-ew, -eh, ew * 2, eh * 2);
    const px = -look * 4.2 * s; c.fillStyle = '#050706'; c.beginPath(); c.ellipse(px, 0, Math.max(1.1 * s, 2.5 * s * squint), Math.max(1.4 * s, eh * .92), 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(226,244,232,.85)'; c.beginPath(); c.arc(px * .5 - 3.2 * s, -eh * .25, 1.8 * s, 0, TAU); c.fill(); c.restore();
    c.globalCompositeOperation = 'lighter'; const gl = c.createRadialGradient(0, 0, s, 0, 0, 28 * s); gl.addColorStop(0, `rgba(176,218,194,${.34 * open})`); gl.addColorStop(1, 'rgba(176,218,194,0)'); c.fillStyle = gl; c.beginPath(); c.arc(0, 0, 28 * s, 0, TAU); c.fill();
  }
  c.restore();
}
function spill50(t) {   // pale light that flows out of the slot onto the floor / the three (uneven, never periodic, not electric)
  const b = lightB50(t), h = gapH50(t), gx = X50.gx, gf = gapF50(t), col = '#a9d8d0'; if (b <= .001) return; pushCam(1);
  const g = ctx.createLinearGradient(0, X50.bot, 0, X50.bot + 330); g.addColorStop(0, `rgba(185,226,218,${.3 * b})`); g.addColorStop(1, 'rgba(185,226,218,0)'); ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(gx - h, X50.bot); ctx.lineTo(gx + h, X50.bot); ctx.lineTo(gx + h + 170 + 120 * gf, X50.bot + 330); ctx.lineTo(gx - h - 90, X50.bot + 330); ctx.closePath(); ctx.fill();
  lightPatch(gx + 40, X50.bot + 12, 330, .2 * b, col, .3); lightPatch(gx, -60, 230, .1 * b * gf, col); lightPatch(gx + 90, 150, 380, .05 * b, '#b7e6dd');
  ctx.restore();
}
/* ---------- acting ---------- */
const bump50 = (t, c, w) => Math.exp(-Math.pow((t - c) / w, 2));
const gK50 = (t, a, b) => ss(a - .15, a + .35, t) * (1 - ss(b - .2, b + .45, t));
const J_SEG50 = [[X50.jX, X50.jBack, 120.85, 121.7]];
function cast50(t) {
  const fw = -1, sp = spk50(t), env = envAt(t) || 0, nod = n => (sp.name === n ? env * sp.w : 0), tr = trem50(t);
  const SG = X => ({ X, LG: standLG(fw, .5), walking: false, D: 0 }), Wd = SG(X50.dX), Wn = SG(X50.nX), Wj = walkSegs(t, J_SEG50, fw), Wjb = walkSegs(t - .06, J_SEG50, fw);
  const AJ = armsAt9(Wj.D || 0, t, 3, walkF9(Wj, Wjb), .26), AD = armsAt9(0, t, 9, 0, .3), AN = armsAt9(0, t, 31, 0, .2);
  const frz = ss(117.2, 117.55, t) * (1 - ss(128.0, 129.0, t));   // 0..1: the stillness after the eye appears
  const br = (ph, a) => a * Math.sin(2.3 * t + ph), shift = (ph, a, wk) => a * Math.sin(.4 * t + ph) * (1 - (wk || 0)) * (1 - .85 * frz), tremX = (ph, a) => tr * a * Math.sin(t * 9.5 + ph);
  const lookTo = (me, base, myX) => { if (!sp.name || sp.name === me) return base; const sx = sp.name === 'แจ็ค' ? X50.jX : sp.name === 'แดน' ? X50.dX : X50.nX, tgt = sx < myX ? .85 : -.55; return lerp(base, tgt, sp.w * .8); };
  const up = a => -a * ss(116.9, 117.6, t);   // gaze lifts to the eye (above their heads) once it opens
  /* ---- Jack: uneasy shifting -> recoil on the eye (117.8) with the reaction voice -> withdraws his words, steps back (limp) ---- */
  const recoil = bump50(t, 118.05, .3), walkJ = Wj.walking ? 1 : 0, limp = walkJ * Math.abs(Math.sin(t * 6.2));
  const jl = lookTo('แจ็ค', .85 + .05 * Math.sin(t * 1.3), X50.jX);
  const jb = { X: Wj.X, Y: GROUND, fw, LG: Wj.LG, walk: walkJ ? .5 : 0, lean: .04 + .02 * Math.sin(t * 1.1) - .1 * recoil - .04 * frz + br(1, .008) + .02 * walkJ, hx: shift(1.3, 3) + 9 * recoil + 3 * limp + tremX(1, .9), packBottle: true, armShadow: true,
    E: exprAtT(JACK_E50, t), mouth: mouth50(t, 'แจ็ค'), wind: 0, rimA: .26, rim: '#a8d4d0', tilt: .03 + .05 * nod('แจ็ค') - .05 * recoil + .02 * Math.sin(t * .8), look: jl, lookY: .04 * Math.sin(t * .6) + up(.05), up9: true };
  const HANG = [-4, 104], pF = gK50(t, 117.7, 120.2), spk1 = gK50(t, 121.0, 123.8), gs = [[pF, [24, 12], 'grip'], [spk1, [32, 32], 'open']];
  const tgJ = HANG.slice(); let kJ = 0, hnJ = 'relax'; for (const [k, tg, hh] of gs) if (k > .001) { tgJ[0] += k * (tg[0] - HANG[0]); tgJ[1] += k * (tg[1] - HANG[1]); kJ += k; if (k > .5) hnJ = hh; }
  const idJ = .03 * Math.sin(t * 1.2) * (1 - Math.min(1, kJ));
  const J = jackSt(t, Object.assign({}, jb, kJ > .001 ? { tN: tgJ } : { an: [AJ.an[0] + idJ, AJ.an[1] + idJ * 1.4] }, { af: [AJ.af[0] + .025 * Math.sin(t * 1.1 + 1), AJ.af[1] + .03 * Math.sin(t * 1.5)], hN: hnJ, hF: 'relax' })); jackFeet9(J);
  /* ---- Dan: steady -> rigid -> raises a palm to hold them still (D5) ---- */
  const dK = gK50(t, 129.4, 133.0), tgD = HANG.slice(); { tgD[0] += dK * (38 - HANG[0]); tgD[1] += dK * (20 - HANG[1]); }
  const idD = .025 * Math.sin(t * 1.0 + 2) * (1 - dK) * (1 - .8 * frz), dBase = .85 + .04 * Math.sin(t * 1.1);
  const D = danSt(t, Object.assign({ X: Wd.X, Y: GROUND - 34, fw, LG: Wd.LG, walk: 0, lean: .035 + .02 * bump50(t, 118.0, .35) + br(.4, .007) + .02 * nod('แดน') - .015 * dK, hx: shift(.2, 2.6) + 4 * bump50(t, 118.0, .35) + tremX(.4, .8), E: exprAtT(DAN_E50, t), wind: 0, rimA: 0,
    look: dBase, lookY: .06 + up(.2) * (1 - .6 * ss(129.3, 130.2, t)) + .05 * nod('แดน'), tilt: -.02 + .04 * nod('แดน') + .02 * frz, dir: .45, sc: .96, af: [AD.af[0] + .02 * Math.sin(t * 1.2), AD.af[1] + .025 * Math.sin(t * 1.5)], hN: dK > .5 ? 'open' : 'relax' }, dK > .001 ? { tN: tgD } : { an: [AD.an[0] + idD, AD.an[1] + idD * 1.4] })); D.mouth = mouthAt(t, 'แดน') * .85; D.up9 = true; D.pale = .5;
  /* ---- Niran: relaxed -> stiffens, still (R7 speaks calmly without moving) ---- */
  const nBase = .85 + .04 * Math.sin(t * 1.4 + 2), nl = lookTo('นิรัญ', nBase, X50.nX);
  const idN = .03 * Math.sin(t * 1.1 + 1.2) * (1 - frz);
  const N = niranSt(t, { X: Wn.X, Y: GROUND - 18, fw, LG: Wn.LG, walk: 0, lean: .03 + br(2.2, .008) + .02 * nod('นิรัญ') + .02 * bump50(t, 118.1, .3), hx: shift(2.6, 3.2) + 4 * bump50(t, 118.1, .3) + tremX(2.6, .8), NE: niranE(NIR_E50, t), mouth: mouthAt(t, 'นิรัญ'),
    look: nl, lookY: .03 * Math.sin(t * .7) + up(.16) + .03 * nod('นิรัญ'), tilt: .02 + .03 * nod('นิรัญ'), wind: 0, rim: .3, rimCol: '#a8d4d0', an: [AN.an[0] + idN, AN.an[1] + idN * 1.4], af: [AN.af[0] + .02 * Math.sin(t * 1.2 + .4), AN.af[1] + .025 * Math.sin(t * 1.5)], hN: 'relax', hF: 'relax' }); N.pouchFolio = true; N.up9 = true;
  return { J, D, N, spk: sp };
}
function drawCast50(P) {
  const list = [[P.D, 'dan'], [P.N, 'niran'], [P.J, 'jack']].sort((a, b) => a[0].Y - b[0].Y); pushCam(1);
  for (const [s, k] of list) { contactShadow(s.X + 4, s.Y + (k === 'jack' ? 2 : 14), (k === 'niran' ? 140 : 150) * (s.sc || 1), .3);
    if (k === 'jack') drawJack(ctx, s.X, s.Y, s.sc || 1, libSt9(s), true); else if (k === 'dan') drawDan(ctx, s.X, s.Y, s.sc || 1.02, libSt9(s), true); else drawNiran(ctx, s.X, s.Y, s.sc, s); }
  ctx.restore();
}
function popups50(t, P) {
  for (const p of POP50) { const t1 = popEnd50(p); if (t < p[2] || t > t1) continue; const st = p[0] === 'J' ? P.J : p[0] === 'D' ? P.D : P.N, h = wp(st, 'head'), sc = st.sc || 1;
    pushCam(1); popup(t, p[2], t1, h[0] + st.fw * 6, h[1] - 74 * sc, u => glyph30(p[1], u), 1.0); ctx.restore(); }
}
/* camera: 5a wide, 5b the three, 5c push-in toward the eye (zoom schedule: +~10 % across D5, then on to the eye) */
function zoom5c(t) { const A = X50.cutC, d0 = 129.62, d1 = 132.07, e = X50.end, z0 = 1.15, z1 = 1.26, z2 = 1.5; if (t < d0) return lerp(z0, z0 + .008, ss(A, d0, t)); if (t < d1) return lerp(z0 + .008, z1, eio((t - d0) / (d1 - d0))); return lerp(z1, z2, eio(clamp((t - d1) / (e - d1)))); }
function ep10S5(t, si) {   // si 0..2 = 5a..5c
  const fk = zoomK50(t), ZK = ZMAX50 * fk, sp = spk50(t), P0 = cast50(t);
  const spX = sp.name === 'แจ็ค' ? P0.J.X : sp.name === 'แดน' ? P0.D.X : sp.name === 'นิรัญ' ? P0.N.X : (P0.J.X + P0.D.X + P0.N.X) / 3;
  let cam, zx = 1;
  if (si === 0) { const u = eio(clamp((t - X50.t0) / (X50.cutB - X50.t0))); cam = camOn(lerp(-35, -30, u), GROUND - 215, W * .5, H * .5, lerp(.82, .9, u)); }
  else if (si === 1) { const u = eio(clamp((t - X50.cutB) / (X50.cutC - X50.cutB))), z = lerp(1.1, 1.14, u) * (1 + ZK); zx = 1 + ZK; cam = camOn(lerp(55, spX, .2 * fk), GROUND - 165, W * .5, H * .5, z); }
  else { const z = zoom5c(t), w = ss(130.2, X50.end - .2, t), cx = lerp(55, 55, w), cy = lerp(GROUND - 165, GROUND - 260, w); cam = camOn(cx, cy, W * .5, H * .5, z); }
  window.ZK50 = { t, k: fk, zoomX: si === 1 ? zx : si === 2 ? zoom5c(t) / 1.15 : 1, speaker: sp.name, camZoom: cam.zoom };
  setCam(t, Object.assign(cam, { shake: .08 + 1.5 * trem50(t), rotation: .05 * D2R * Math.sin(t * .4) }));
  room50(t); gate50(t);
  const P = cast50(t); drawCast50(P);
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.fillStyle = 'rgba(2,4,6,.38)'; ctx.fillRect(0, 0, W, H);   // dark hall: the figures only get the slot's pale light
  eyePass50(t); spill50(t); dust50(t);
  const gb = lightB50(t); for (const [s, k] of [[P.N, .9], [P.D, 1.0], [P.J, .85]]) faceLight8(s, .2 * gb * k, '#a8e4dc');
  popups50(t, P); window.CAST50 = P; window.CAST10 = null;
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.fillStyle = 'rgba(3,6,8,.1)'; ctx.fillRect(0, 0, W, H);
  lap('s501');
}
const SHOTS50 = [
  { t0: window.CAPTIONS_EMB.scene_starts[4], t1: X50.cutB, n: '5a wide: the lower gate opens slowly, dust, tremor, the eye in the dark at 117.11, Jack flinches (reaction 117.81)', f: t => ep10S5(t, 0) },
  { t0: X50.cutB, t1: X50.cutC, n: '5b the three: Jack withdraws his words and steps back (J7 120.70), Niran freezes then speaks (R7 126.31), Dan rigid; the mass breathes', f: t => ep10S5(t, 1) },
  { t0: X50.cutC, t1: window.CAPTIONS_EMB.scene_starts[5], n: '5c Dan raises a hand (D5 129.62), slow push-in toward the eye · dissolve into scene 6', f: t => ep10S5(t, 2) },
];
