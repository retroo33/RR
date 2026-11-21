/* =====================================================================
   EP.10 STAGE 2 — SCENE 2 "รอยจากด้านใน" (23.90–51.48). Spliced in by ep10/build/build_stage2.py right before the scene 2–9 placeholders
   of scene1.js (scene 1 itself is untouched). Same corridor art / guide lights / lighting helpers / cast as scene 1.
   Camera angles (every cut in a silence, 0.3 s dissolve centred on the cut, every angle >= 4 s):
     2a 23.90–31.30  continues 1c exactly (same camera law, same walk chain): the three follow the pale, uneven guide lights · jack reaction 24.10–27.97 · J3 28.33
     2b 31.30–38.90  wider, a little darker: they walk deeper, the quarantine door is far ahead at the end of the lights · R3 31.70 · J4 34.11
     2c 38.90–47.00  at the door: ajar, a dark slot (nothing in it), long parallel scratches that start inside the slot · slow push-in · J5 39.77 · D3 44.37
     2d 47.00–51.48  the three at the door, Dan pale · R4 47.53 · 49.78 faint tremor, dust from the door frame · holds in silence
   Nothing is ever seen in the slot (static dark). No sparks, no blood, no new objects, radio still broken, Jack's leg still hurts (limp walk).
   ===================================================================== */
const REACT20 = [['แจ็ค', 24.10, 27.97]];   // reaction sound in the audio (no caption cue): Jack's mouth moves in this window only
window.REACT20 = REACT20;
function mouth20(t, spk) {   // cue mouth (engine) or the reaction window, shaped by the real envelope of the narration file
  let m = mouthAt(t, spk);
  for (const [s, a, b] of REACT20) if (s === spk && t >= a && t < b) { const gate = Math.min(ramp(t, a, a + .05), 1 - ramp(t, b - .06, b)), e = envAt(t); m = Math.max(m, clamp(gate * (e == null ? .5 : Math.pow(clamp(e * 1.15, 0, 1), .75)), 0, 1)); }
  return m;
}
const X20 = { doorX: -1560, doorHW: 100, pulseT: 49.78, cut2b: 31.30, cut2c: 38.90, cut2d: 47.00, stop: { D: 38.30, N: 38.45, J: 38.60 }, stopXD: -1400 };
/* the walk of scene 1c carried on: SAME start, SAME speed (v from the original last segment), only the end moves later -> positions and gait are identical to 1c at 23.90 */
function ext20(seg, tEnd) { const [X0, X1, t0, t1] = seg, v = Math.abs(X1 - X0) / stopD(t1, t0, 1, t1); return [X0, X0 - v * stopD(tEnd, t0, 1, tEnd), t0, tEnd]; }
const SEG20 = { D: [SEG10.D[0], ext20(SEG10.D[1], X20.stop.D)], N: [SEG10.N[0], ext20(SEG10.N[1], X20.stop.N)], J: [SEG10.J[0], ext20(SEG10.J[1], X20.stop.J)] };
const OFF2B = X20.stopXD - SEG20.D[1][1];   // 2b is a different stretch of the same corridor: the position is shifted once, inside the dissolve (no light / pose jumps inside a shot)
/* tremor: scene 1 residue (0 here) + the faint deep pulse at 49.78 (a little shake, not a quake) */
const q20 = t => q10(t) + .42 * ss(X20.pulseT - .05, X20.pulseT + .22, t) * (1 - ss(X20.pulseT + .5, X20.pulseT + 1.9, t)) * (.8 + .2 * Math.sin(t * 7.1));
const dim20 = t => .28 * ss(24, 31, t) + .22 * ss(31, 38.9, t);   // the corridor darkens as they go deeper
/* ---------- baked art: the quarantine door ---------- */
function buildEp20Art() {
  let c, x, g; const HW = X20.doorHW, DW = HW * 2 + 120, DH = 470, DX = v => v - (X20.doorX - HW - 60), DY = v => v + 235, R = rng(20201);   // world x doorX-HW-60 .. , y -235 .. 235
  [c, x] = mk(DW, DH);
  /* frame */
  x.fillStyle = '#10161a'; x.fillRect(DX(X20.doorX - HW - 26), DY(-218), 2 * HW + 52, 432);
  g = x.createLinearGradient(0, DY(-218), 0, DY(214)); g.addColorStop(0, '#2a343a'); g.addColorStop(1, '#1d262b'); x.fillStyle = g; x.fillRect(DX(X20.doorX - HW - 26), DY(-218), 26, 432); x.fillRect(DX(X20.doorX + HW), DY(-218), 26, 432); x.fillRect(DX(X20.doorX - HW - 26), DY(-218), 2 * HW + 52, 26);
  x.fillStyle = 'rgba(160,185,195,.12)'; x.fillRect(DX(X20.doorX - HW - 26), DY(-218), 2 * HW + 52, 2); x.fillRect(DX(X20.doorX - HW - 26), DY(-218), 2, 432);
  /* dark slot (static, nothing in it): the leaves have slid apart, left leaf  doorX-HW .. doorX-24, right leaf doorX+22 .. doorX+HW */
  const SL = X20.doorX - 24, SR = X20.doorX + 22;
  g = x.createLinearGradient(DX(SL), 0, DX(SR), 0); g.addColorStop(0, '#020304'); g.addColorStop(.5, '#000101'); g.addColorStop(1, '#030405'); x.fillStyle = g; x.fillRect(DX(SL), DY(-192), SR - SL, 400);
  g = x.createLinearGradient(0, DY(160), 0, DY(214)); g.addColorStop(0, 'rgba(18,24,28,0)'); g.addColorStop(1, 'rgba(18,24,28,.5)'); x.fillStyle = g; x.fillRect(DX(SL), DY(160), SR - SL, 54);   // the sill, a little lighter
  /* leaves */
  for (const [a, b, left] of [[X20.doorX - HW, SL, true], [SR, X20.doorX + HW, false]]) {
    g = x.createLinearGradient(DX(a), 0, DX(b), 0); g.addColorStop(0, left ? '#323d43' : '#3a464d'); g.addColorStop(1, left ? '#3a464d' : '#323d43'); x.fillStyle = g; x.fillRect(DX(a), DY(-192), b - a, 400);
    x.fillStyle = 'rgba(0,0,0,.28)'; for (let py = -176; py < 200; py += 94) x.fillRect(DX(a) + 8, DY(py), b - a - 16, 2.4);
    x.fillStyle = 'rgba(165,190,200,.09)'; for (let py = -176; py < 200; py += 94) x.fillRect(DX(a) + 8, DY(py) + 2.4, b - a - 16, 1.4);
    for (let i = 0; i < 16; i++) soft7(x, DX(a) + R() * (b - a), DY(-192 + R() * 400), 14 + R() * 34, 20 + R() * 60, i % 3 ? '#5a4a38' : '#0e1317', .08 + .1 * R());   // grime / rust
    for (let py = -170; py < 200; py += 94) for (const rx of [10, b - a - 10]) { x.fillStyle = 'rgba(12,16,20,.7)'; x.beginPath(); x.arc(DX(a) + rx, DY(py + 6), 2.6, 0, TAU); x.fill(); } }
  /* the edge faces of the leaves (the thickness, a little lighter) */
  x.fillStyle = '#4b585f'; x.fillRect(DX(SL) - 9, DY(-192), 9, 400); x.fillRect(DX(SR), DY(-192), 9, 400);
  x.fillStyle = 'rgba(190,210,218,.18)'; x.fillRect(DX(SL) - 9, DY(-192), 1.6, 400); x.fillRect(DX(SR), DY(-192), 1.6, 400);
  /* the scratches: five long parallel grooves, spaced wider than a hand (~34 px at this scale), they start INSIDE the slot (cut by its edge) and run out across the right leaf */
  x.save(); x.beginPath(); x.rect(DX(SR) - 140, DY(-192), 140 + 9 + (X20.doorX + HW - SR), 400); x.rect(DX(SL) - 70, DY(-192), 70, 400); x.clip();
  const sc = [[-120, 250], [-92, 210], [-150, 290], [-70, 170], [-130, 240]], ang = .20;   // [start y, length]
  for (let i = 0; i < 5; i++) { const sx = DX(SR) - 26 + i * 34, [sy, L] = sc[i], ex = sx + Math.sin(ang) * L * .55, ey = DY(sy) + L;
    x.lineCap = 'round'; x.strokeStyle = 'rgba(4,6,8,.75)'; x.lineWidth = 3.6; x.beginPath(); x.moveTo(sx, DY(sy)); x.lineTo(ex + 1.5, ey + 2); x.stroke();   // groove
    x.strokeStyle = 'rgba(176,192,198,.62)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(sx - 1.5, DY(sy)); x.lineTo(ex - .5, ey); x.stroke();   // bright bare metal at the edge
    for (let k = 0; k < 3; k++) { const f = .15 + .7 * R(); x.strokeStyle = 'rgba(176,192,198,.28)'; x.lineWidth = 1; x.beginPath(); x.moveTo(sx + (ex - sx) * f + 3, DY(sy) + (ey - DY(sy)) * f); x.lineTo(sx + (ex - sx) * (f + .12) + 3, DY(sy) + (ey - DY(sy)) * (f + .12)); x.stroke(); } }   // little scuffs beside them
  x.restore();
  E10.door = c;
  [c, x] = mk(300, 120); x.font = `800 22px ${FONT}`; x.textAlign = 'center'; x.fillStyle = 'rgba(175,190,195,.30)'; x.fillText('LOWER LEVEL', 150, 40); x.font = `700 17px ${FONT}`; x.fillText('ชั้นล่าง', 150, 70); E10.doorSign = c;   // same stencil as scene 1
}
/* ---------- live pieces ---------- */
function door20(t) {   // the door (baked) + its soft edge light; the slot stays still and black
  pushCam(1); const DX0 = X20.doorX - X20.doorHW - 60;
  ctx.drawImage(E10.door, DX0, -235, X20.doorHW * 2 + 120, 470); ctx.drawImage(E10.doorSign, X20.doorX - 150, -218 - 62 + 8, 300, 120);
  const hz = .34 * (1 - ss(31.3, 38.9, t)); if (hz > .005) { ctx.fillStyle = `rgba(8,12,16,${hz})`; ctx.fillRect(DX0, -235, X20.doorHW * 2 + 120, 470); }   // far away at first: hazed, clearer as they come closer
  lightPatch(X20.doorX + 110, 60, 220, .1 * (.7 + .3 * flick10(t, 3)), '#a8dccd'); lightPatch(X20.doorX + 80, GROUND - 40, 190, .1, '#a8dccd', .3); ctx.restore();   // spill of the last guide lights on the leaf / floor
}
function dustDoor20(t) {   // 49.78: faint tremor -> a little dust and grit loosen from the top edge of the frame and fall; nothing else
  const u = t - X20.pulseT; if (u < -.05 || u > 3.4) return; pushCam(1);
  for (let i = 0; i < 24; i++) { const t0 = X20.pulseT + .05 + .9 * hash(i * 3.7), v = t - t0; if (v < 0 || v > 2.4) continue; const x = X20.doorX - X20.doorHW - 20 + (2 * X20.doorHW + 40) * hash(i * 5.3), y = -214 + 120 * v * v + 60 * v, s = 1.6 + 2.8 * hash(i * 2.9);
    if (y > 196) continue; ctx.globalAlpha = .75 * (1 - ss(1.6, 2.4, v)); ctx.fillStyle = hash(i) < .5 ? '#a49a88' : '#6d6a62'; ctx.fillRect(x + 4 * Math.sin(v * 5 + i), y, s, s * 1.5); }
  for (let i = 0; i < 9; i++) { const t0 = X20.pulseT + .1 + .5 * hash(i * 4.1), v = t - t0; if (v < 0 || v > 3.2) continue; const r = (36 + 70 * eo(clamp(v / 2.2))) * (.7 + .5 * hash(i * 2.9)), a = .3 * (1 - ss(1.2, 3.2, v)) * ss(0, .3, v);
    ctx.globalAlpha = a; ctx.drawImage(E10.dust, X20.doorX - X20.doorHW + 2 * X20.doorHW * hash(i * 6.3) - r, -200 + 70 * hash(i * 8.1) + 40 * v - r * .8, r * 2, r * 1.6); }
  ctx.globalAlpha = 1; ctx.restore();
}
/* ---------- acting: who is speaking / who listens, glances, flinches (only existing jackSt / danSt / niranSt parameters) ---------- */
const CUES20 = (() => { const o = window.CAPTIONS_EMB.cues.filter(c => c.scene === 2).map(c => [c.speaker, c.start, c.end, c.id]); for (const r of REACT20) o.push([r[0], r[1], r[2], 'react']); return o; })();
function spk20(t) {   // strongest speaker window: w rises just before the cue starts, falls just after it ends
  let best = { name: null, w: 0, id: null };
  for (const [n, a, b, id] of CUES20) { const w = ss(a - .1, a + .35, t) * (1 - ss(b + .15, b + .9, t)); if (w > best.w) best = { name: n, w, id }; }
  return best;
}
const zoomK20 = t => { let f = 0; for (const [n, a, b] of CUES20) f = Math.max(f, ss(Math.max(a - .35, 24.0), a + .6, t) * (1 - ss(b, b + .7, t))); return f; };   // 0..1 push-in amount (9 % of the zoom at 1)
const bump20 = (t, c, w) => Math.exp(-Math.pow((t - c) / w, 2));
const pulse20 = t => ss(X20.pulseT - .05, X20.pulseT + .18, t) * (1 - ss(X20.pulseT + .45, X20.pulseT + 1.6, t));   // 49.78 faint tremor: all three flinch
const swayP20 = t => t < X20.pulseT ? 0 : Math.sin((t - X20.pulseT) * 15) * Math.exp(-(t - X20.pulseT) * 2.4);
function crew20(t, off) {
  const q = q20(t), sh = q * Math.sin(t * 9), fw = -1, W_ = (segs, limp) => [walk10(t, segs, limp, fw), walk10(t - .06, segs, limp, fw)];
  const [Wd, Bd] = W_(SEG20.D, false), [Wn, Bn] = W_(SEG20.N, false), [Wj, Bj] = W_(SEG20.J, true);
  const walkG = ss(24.5, 27, t) * (1 - ss(36, 38.3, t));   // spacing drifts a little while they walk (zero at the seam 23.90 and once they stop)
  const dxD = 7 * Math.sin(.29 * t + .4) * walkG, dxN = 9 * Math.sin(.23 * t + 2.1) * walkG, dxJ = 11 * Math.sin(.37 * t + 4.0) * walkG;
  const jFix = (walk10(t, SEG10.J, true, fw).X - Wj.X) * (1 - ss(23.9, 25.4, t));   // Jack's limp amplitude depends on the segment length: the old value is blended out over 1.5 s (max ~1.7 px) so 1c -> 2a does not step
  const XD = Wd.X + off + dxD, XN = Wn.X + off + dxN, XJ = Wj.X + off + dxJ + (off ? 0 : jFix);
  const AD = armsAt9(Wd.D, t, 9, walkF9(Wd, Bd), .3), AN = armsAt9(Wn.D, t, 31, walkF9(Wn, Bn), .2), AJ = armsAt9(Wj.D, t, 3, walkF9(Wj, Bj), .26);   // Niran: hands loose at his sides, small swing
  const pale = ss(46.7, 48.6, t), sp = spk20(t), pu = pulse20(t), sw = swayP20(t), walking = 1 - ss(38.3, 38.9, t);
  const posOf = { 'แจ็ค': XJ, 'แดน': XD, 'นิรัญ': XN }, ev = envAt(t), env = ev == null ? 0 : ev;
  const lookAt = (me, base) => { if (!sp.name || sp.name === me) return base; const tgt = posOf[sp.name] < posOf[me] ? .85 : -.55; return lerp(base, tgt, sp.w); };   // listeners turn toward the speaker (left = ahead, right = back toward the others)
  const toDoor = ss(X20.pulseT - .05, X20.pulseT + .3, t);   // at the tremor everybody looks at the door
  const fin = (me, base) => lerp(lookAt(me, base), .85, toDoor);
  const idle = (ph, a) => a * Math.sin(.42 * t + ph) * (1 - walking);   // weight shifts while standing
  const brea = ph => .008 * Math.sin(2.4 * t + ph) * ss(24.2, 25.2, t);   // breathing
  const nod = me => (sp.name === me ? env * sp.w : 0);   // the head follows his own speech
  /* Jack: limp with a clear weight shift, looks around often; flinches at 24.10; stops short at the scratches (J5) and points; braces at 49.78 */
  const g0 = ss(24.2, 25.2, t), gl = clamp(Math.sin(t * 2.1) * Math.sin(t * .9 + 1) * 2.4, 0, 1) * walking * g0, rr = ss(24.1, 24.2, t) * (1 - ss(27.8, 27.97, t));
  const jBase = lerp(lerp(.6, -.6, gl), .75 * Math.sin((t - 24.1) * 2.7) - .1, rr);
  const fl = ss(24.1, 24.18, t) * (1 - ss(24.35, 24.95, t)), pt = ss(39.95, 40.45, t) * (1 - ss(42.4, 43.0, t)), hitch = ss(39.77, 39.9, t) * (1 - ss(40.0, 40.5, t));
  const jb = { X: XJ, Y: GROUND, fw, LG: Wj.LG, walk: Wj.walking ? .8 : 0, lean: .05 + .06 * Wj.hitch + .02 * sh - .07 * fl - .05 * hitch + .05 * pu + .04 * sw + brea(1), hx: idle(1.3, 3) + 6 * sw * (1 - walking),
    E: exprAtT([[23.9, 'worry'], [24.1, 'shock'], [25.6, 'worry'], [39.5, 'doubt'], [43.6, 'worry'], [X20.pulseT, 'shock'], [51.0, 'gulp']], t), mouth: mouth20(t, 'แจ็ค'), wind: 0, rimA: .28, rim: '#a8d4d0', armShadow: true, packBottle: true,
    tilt: .03 + .02 * sh + .03 * Math.sin(t * 2.1) * walking * g0 + .05 * nod('แจ็ค') + .03 * sw, look: fin('แจ็ค', jBase), lookY: .05 + .12 * pt + .08 * rr * Math.sin((t - 24.1) * 1.9), up9: true };
  let an = AJ.an, af = AJ.af, hN = 'relax', hF = 'relax';
  { const sh1 = jackSt(t, Object.assign({}, jb, { tN: [24, -18], tF: [18, -8] })), k = .4 * pu;   // tremor: hands come up a little toward the chest (the 24.10 flinch is posture / head / face only)
    an = [lerp(an[0], sh1.an[0], k), lerp(an[1], sh1.an[1], k)]; af = [lerp(af[0], sh1.af[0], k), lerp(af[1], sh1.af[1], k)]; if (k > .25) { hN = 'open'; hF = 'open'; }
    const pk = jackSt(t, Object.assign({}, jb, { tN: [82, 14] })); an = [lerp(an[0], pk.an[0], pt), lerp(an[1], pk.an[1], pt)]; if (pt > .5) hN = 'open'; }   // J5: the near hand reaches out toward the scratches
  const J = jackSt(t, Object.assign({}, jb, { an, af, hN, hF })); jackFeet9(J);
  /* Dan: steady, controlled steps, glances back; pale from 46.7 */
  const dBack = (bump20(t, 26.6, .5) + bump20(t, 33.4, .55) + bump20(t, 36.6, .5)) * walking, dBase = lerp(.85, -.55, clamp(dBack));
  const D = danSt(t, { X: XD, Y: GROUND - 34, fw, LG: Wd.LG, walk: Wd.walking ? .8 : 0, lean: .04 + .02 * sh + .04 * pu + .03 * sw + brea(.4), hx: idle(.2, 2.5) + 5 * sw * (1 - walking), E: exprMix(DAN_E(.7, { bl: 1.4, br: 1.4 }), DAN_E(1.12, { bl: -2.4, br: -2.4 }), pale), wind: 0, rimA: 0,
    look: fin('แดน', dBase), lookY: .05 + .06 * nod('แดน'), tilt: -.02 + .04 * nod('แดน') + .03 * sw, dir: .45, sc: .96, an: [AD.an[0] + .05 * pu, AD.an[1] + .1 * pu], af: AD.af, hN: 'relax' }); D.mouth = mouth20(t, 'แดน') * .85; D.up9 = true; D.pale = pale;
  /* Niran: relaxed, confident stride; flinches at 49.78 */
  const nGl = bump20(t, 30.2, .6) * walking * .5;
  const N = niranSt(t, { X: XN, Y: GROUND - 18, fw, LG: Wn.LG, walk: Wn.walking ? .8 : 0, lean: .045 + .02 * sh + .05 * pu + .03 * sw + brea(2.2), hx: idle(2.6, 3.4) + 5 * sw * (1 - walking), NE: niranE([[23.9, 'tired'], [31.2, 'wary'], [47.3, 'wary']], t), mouth: mouth20(t, 'นิรัญ'),
    look: fin('นิรัญ', .85 - nGl * 1.2), lookY: .03 * Math.sin(t * .7) + .05 * nod('นิรัญ'), tilt: .02 + .035 * nod('นิรัญ') + .03 * sw, wind: 0, rim: .3, rimCol: '#a8d4d0',
    an: [AN.an[0] + .04 * pu, AN.an[1] + .08 * pu], af: AN.af, hN: 'relax', hF: 'relax' }); N.pouchFolio = true; N.up9 = true;
  return { J, D, N, spk: sp };
}
function corridor20(t, off) {   // same wall / floor / lights as scene 1; no terminal, no heap; the door at the end of the lights
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#0a0e11'; ctx.fillRect(0, 0, W, H);
  blitCrop(E10.wall, -2000, -520, 2700, 740, 1);
  pushCam(1.18); for (const bx of [-1500, -700, 100, 900]) { ctx.fillStyle = 'rgba(6,9,12,.92)'; ctx.fillRect(bx, -470, 420, 70); ctx.fillStyle = 'rgba(120,140,150,.1)'; ctx.fillRect(bx, -402, 420, 2); } ctx.restore();
  door20(t);
  blitCrop(E10.floor, -2000, 200, 2700, 660, 1);
  fog(t, .6, GROUND - 90, .07 + .03 * ss(24, 38, t), 7, 1.5);
  guideLights10(t);
}
function ep10S2(t, si) {   // si 0..3 = 2a..2d
  const q = q20(t), off = si === 0 ? 0 : OFF2B; let cam;
  const P0 = [SEG20.D, SEG20.N, SEG20.J].map(s => walk10(t, s, false, -1).X + off), mean = P0.reduce((a, b) => a + b, 0) / 3;
  const sp = spk20(t), spX = sp.name === 'แดน' ? P0[0] : sp.name === 'นิรัญ' ? P0[1] : sp.name === 'แจ็ค' ? P0[2] : mean, fk = zoomK20(t), ZK = .09 * fk;   // push-in on the speaker inside the same angle: zoom x(1 + 0..9 %), the aim leans toward him
  const aim = (wx, wy, sx, sy, z) => camOn(lerp(wx, spX, .38 * fk), wy, sx, sy, z * (1 + ZK));
  if (si === 0) cam = aim(mean - 30, GROUND - 165, W * .5, H * .48, 1.3 - .06 * eio(clamp((t - 23.9) / 7.4)));
  else if (si === 1) { const u = eio(clamp((t - X20.cut2b) / 7.6)); cam = aim(mean - 150, GROUND - 128, W * .5, H * .5, lerp(.94, .98, u)); }
  else if (si === 2) { const u = eio(clamp((t - X20.cut2c) / 8.1)); cam = aim(lerp(-1425, -1445, u), GROUND - 160, W * .5, H * .5, lerp(1.0, 1.16, u)); }
  else { const u = eio(clamp((t - X20.cut2d) / 4.48)); cam = aim(lerp(-1385, -1375, u), GROUND - 190, W * .5, H * .46, lerp(1.28, 1.36, u)); }
  window.ZK20 = { t, k: fk, zoomX: 1 + ZK, speaker: sp.name };
  setCam(t, Object.assign(cam, { shake: .15 + .1 * q, rotation: .07 * D2R * Math.sin(t * .4) })); quakeCam9(t, q, 1);
  corridor20(t, off);
  const P = crew20(t, off);
  drawCast8([{ s: P.D, k: 'dan', sw: 150 }, { s: P.N, k: 'niran', sw: 140 }, { s: P.J, k: 'jack', sw: 150 }]);
  lightFaces10(P, t, -1);
  if (P.D.pale > .01) { pushCam(1); const dh = wp(P.D, 'head'); lightPatch(dh[0] + 6, dh[1] + 4, 46, .14 * P.D.pale, '#dce8f0'); ctx.restore(); }
  dustDoor20(t); grit10(t, q * .9 + .12); window.CAST10 = P;
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.fillStyle = 'rgba(4,8,10,.12)'; ctx.fillRect(0, 0, W, H);
  const dm = dim20(t); if (dm > .005) { ctx.fillStyle = `rgba(2,4,6,${dm})`; ctx.fillRect(0, 0, W, H); }   // darker deeper in (screen space)
  lap('s201');
}
const SHOTS20 = [
  { t0: window.CAPTIONS_EMB.scene_starts[1], t1: X20.cut2b, n: '2a continues 1c: the three follow the pale guide lights · jack reaction 24.10 · J3 28.33', f: t => ep10S2(t, 0) },
  { t0: X20.cut2b, t1: X20.cut2c, n: '2b deeper, darker: the quarantine door far ahead · R3 31.70 · J4 34.11', f: t => ep10S2(t, 1) },
  { t0: X20.cut2c, t1: X20.cut2d, n: '2c at the door: dark slot, long parallel scratches, slow push-in · J5 39.77 · D3 44.37', f: t => ep10S2(t, 2) },
  { t0: X20.cut2d, t1: window.CAPTIONS_EMB.scene_starts[2], n: '2d the three at the door, Dan pale · R4 47.53 · 49.78 faint tremor + dust · silence · dissolve into scene 3', f: t => ep10S2(t, 3) },
];
