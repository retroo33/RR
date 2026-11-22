/* =====================================================================
   EP.10 STAGE 9b — SCENE 9 (stage 9 + 4 fixes: Jack's arm on Dan's shoulder / Dan moved right so his face + popup show · D13 face codes worry-only · small irregular splinters on the broken tree (scene 9 only, own caches) · the fade to black starts AFTER the voice ends 243.64, no dissolve) — originally SCENE 9 "หลังชน" (212.89–243.64) + the end card (243.64–252.14). Spliced in by ep10/build/build_stage9.py right after scene8e.js's SHOTS80.
   Same world as stage 8e's last frame (hall60 / forest80 cache / stump80live + upper80 via mainTree80 / slab60), no Sleeper (it is gone into the forest, x ~ 10190 at 212.89, off screen), no dust cloud, no tremor.
   The camera starts on the 8e frame at 212.89 (cx 6976 · cy 300 · z .4324 · rot -.0034) so the dissolve scene 8 -> 9 is between two identical images.
   Characters are the original modules only: jackSt / danSt / niranSt -> drawJack / drawDan / drawNiran through drawCast80 (+ the same exprAtT / niranE / popup / glyph30 systems).
   Everybody faces LEFT (as at the end of 8e). Jack sits at the stump's left flank (seat x 6751.7, y 660), back to the trunk.
     212.89         still: Jack dazed, Dan + Niran have just turned to him (as 8e end)
     213.15-216.70  Dan walks in (firm stride, a glance back at the forest, in FRONT of the stump); 214.05-216.85 Niran follows, loose, a bit behind, ends nearer the camera (y 722)
     214.09-216.60  Jack's pain reaction (S09_jack_3, no caption): hunches, hand to the leg
     217.37 D12 Dan · 219.73 J11 Jack · 224.75 Jack + 225.05 Niran reactions (no caption) · 229.15 R12 Niran (looks to the forest, right) · 232.85 Dan reaction
     235.15-236.05  Dan steps in half a pace (no footstep sounds for people) · 236.10-238.40 Jack stands up (sit -> stand), his near arm over Dan's shoulder, Dan's near arm behind his back (hidden) = supported
     235.78 D13 Dan · 240.05-243.34 J12 Jack (supported, looks back toward the forest) · 243.34-244.3 fade to black · END CARD 244.4-252.14
   Cameras: 9a 212.89-232.30 (one continuous wide shot, push-in <= 9 % per cue window, eased back in the gaps) · cut in the silence at 232.30 · 9b 232.30-243.64 closer two/three-shot, same push-in rule · card.
   ===================================================================== */
const X90 = { t0: 212.89, cutB: 232.30, end: 243.64, fadeA: 243.64, fadeB: 244.54 };
const CUES90 = (() => window.CAPTIONS_EMB.cues.filter(c => c.scene === 9).map(c => [c.speaker, c.start, c.end, c.id]))();
const REACT90 = [['แจ็ค', 214.09, 216.60], ['แจ็ค', 224.75, 228.15], ['นิรัญ', 225.05, 228.29], ['แดน', 232.85, 235.36]];   // S09_jack_3 · S09_jack_4 · S09_niran_2 · S09_dan_3 (no caption cues)
window.REACT90 = REACT90;
function mouth90(t, spk) {
  let m = mouthAt(t, spk);
  for (const [s, a, b] of REACT90) if (s === spk && t >= a && t < b) { const gate = Math.min(ramp(t, a, a + .05), 1 - ramp(t, b - .06, b)), e = envAt(t); m = Math.max(m, clamp(gate * (e == null ? .5 : Math.pow(clamp(e * 1.15, 0, 1), .75)), 0, 1)); }
  return m;
}
function spk90(t) {
  let best = { name: null, w: 0, id: null };
  for (const [n, a, b, id] of CUES90) { const w = ss(a - .1, a + .35, t) * (1 - ss(b + .15, b + .9, t)); if (w > best.w) best = { name: n, w, id }; }
  for (const [n, a, b] of REACT90) { const w = ss(a - .1, a + .3, t) * (1 - ss(b + .1, b + .5, t)) * .5; if (w > best.w) best = { name: n, w, id: 'react' }; }
  return best;
}
/* push-in: .09 across every cue / reaction window (eio over the window, eased back in the gaps) */
function zoomK90(t) { let f = 0; for (const [n, a, b] of CUES90.concat(REACT90)) { const u = clamp((t - a) / Math.max(.3, b - a)), v = t < a ? 0 : t <= b ? eio(u) * ss(a, a + .12, t) : 1 - ss(b + .05, b + .95, t); f = Math.max(f, v); } return f; }
const SEAT90 = FALL80.xSeat, YJ90 = X60.YB;
/* ---------- walk-in ---------- */
const W90 = { dX0: 7342, dX1: 6880, dT0: 213.15, dT1: 216.70, nX0: 7248, nX1: 7010, nT0: 214.05, nT1: 216.85, d2X: 6896, d2T0: 235.15, d2T1: 236.05, standT0: 236.10, standT1: 238.40, jStandX: 6778 };
const YD90 = t => 670 + 30 * ss(213.30, 214.00, t) * (1 - ss(215.5, 216.7, t)) - 34 * (1 - ss(213.3, 214.0, t)) * 0 + (626 - 670) * (1 - ss(213.15, 213.60, t));   // Dan: 626 -> in front of the stump (700) -> beside Jack (670)
const YN90 = t => 642 + 80 * ss(214.2, 215.6, t);                                                                                                           // Niran: 642 -> 722 (in front of the stump)
/* what the face does: [t, code] (codes already used in 8e) */
const JACK_E90 = [[212.89, 'dod4'], [213.8, 'wor4'], [214.09, 'shm4'], [216.0, 'wor4'], [217.30, 'shk4'], [218.6, 'wor4'], [219.73, 'bfl4'], [221.2, 'shm4'], [223.0, 'tired'], [224.75, 'shk4'], [226.2, 'shm4'], [228.4, 'wor4'], [229.15, 'wor4'], [231.0, 'tired'], [232.85, 'wor4'], [236.4, 'gulp'], [237.4, 'wor4'], [238.4, 'shm4'], [239.9, 'wor4'], [240.05, 'wor4'], [242.0, 'shk4']];
const DAN_E90 = [[212.89, 'alr4'], [213.5, 'grm4'], [214.2, 'alr4'], [216.2, 'grm4'], [217.30, 'alr4'], [218.9, 'grm4'], [219.73, 'alr4'], [224.2, 'grm4'], [224.75, 'alr4'], [229.15, 'grm4'], [232.85, 'alr4'], [235.4, 'grm4'], [235.78, 'grm4'], [238.4, 'alr4'], [240.05, 'grm4'], [242.5, 'alr4']];
const NIR_E90 = [[212.89, 'cur4'], [213.9, 'tak4'], [214.8, 'cur4'], [217.4, 'tak4'], [219.73, 'cur4'], [222.0, 'tak4'], [225.05, 'cur4'], [227.0, 'tak4'], [229.15, 'acc4'], [231.9, 'tak4'], [233.0, 'cur4'], [235.78, 'tak4'], [240.05, 'cur4'], [242.4, 'acc4']];
/* popups [who, kind, t0, hold]: in .28 s · hold .6–1.2 s · out .25 s; at most one per person per cue / reaction window; none over a caption's text (they sit above the heads) */
const POP90 = [
  ['J', 'sweat', 214.25, 1.0],  // Jack's pain reaction 214.09
  ['D', 'dots', 214.40, .8],    // walking in, worried
  ['N', 'ques', 215.60, .8],
  ['D', 'bang', 217.45, .7],    // D12 217.37
  ['J', 'dots', 220.10, 1.0],   // J11 219.73
  ['N', 'dots', 221.00, .8],
  ['J', 'sweat', 225.00, 1.0],  // Jack's sigh 224.75
  ['N', 'ques', 225.40, .9],    // Niran's breath 225.05
  ['D', 'dots', 225.90, .8],
  ['N', 'bang', 229.35, .8],    // R12 229.15
  ['D', 'ques', 230.05, .8],
  ['J', 'dots', 230.45, .9],
  ['D', 'sweat', 233.05, 1.0],  // Dan's breath 232.85
  ['D', 'bang', 235.95, .7],    // D13 235.78
  ['J', 'sweat', 236.70, .9],   // standing up
  ['J', 'dots', 240.45, 1.1],   // J12 240.05
  ['N', 'ques', 241.00, 1.0],
  ['D', 'dots', 241.70, .9],
];
const popEnd90 = p => p[2] + .53 + p[3];
window.POP90 = POP90;
/* ---------- stage 9b: the broken tree, small irregular splinters (scene 9 only; scene 8 keeps splinters80 / UP80 / BG80.stumpA untouched) ---------- */
let SPL90 = false; const splOrig90 = splinters80; splinters80 = function (up) { return SPL90 ? splinters90(up) : splOrig90(up); };
function splinters90(up) {   // a thin raw-wood band + a few small, uneven slivers leaning along the break (no regular row, nothing tooth-shaped)
  const R = RUN80, x0 = R.XT - R.TW / 2 + 6, x1 = R.XT + R.TW / 2 - 6;
  ctx.save(); ctx.lineJoin = 'round';
  ctx.beginPath(); for (let x = x0; x <= x1; x += 6) ctx.lineTo(x, jag80(x)); for (let x = x1; x >= x0; x -= 6) ctx.lineTo(x, jag80(x) + 4 * up); ctx.closePath(); ctx.fillStyle = 'rgba(150,140,116,.78)'; ctx.fill();
  const xs = [.06, .13, .31, .36, .52, .71, .74, .90];   // uneven: pairs / gaps
  for (let k = 0; k < xs.length; k++) { const x = x0 + xs[k] * (x1 - x0) + (hash(k * 5.1 + 3) - .5) * 8, y = jag80(x), sl = (jag80(x + 6) - jag80(x - 6)) / 12, L = (4 + 9 * hash(k * 2.3 + 1)) * up, lean = sl * 14 * up + (hash(k * 9.1) - .5) * 8, w = 1.6 + 2.2 * hash(k * 7.7);
    ctx.fillStyle = k % 2 ? '#8f836b' : '#a69a7e'; ctx.beginPath(); ctx.moveTo(x - w, y + 2 * up); ctx.lineTo(x + lean, y - L); ctx.lineTo(x + w * .8, y + 2 * up); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle = 'rgba(40,36,28,.5)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = x0; x <= x1; x += 6) ctx.lineTo(x, jag80(x) + 4 * up); ctx.stroke();
  ctx.restore();
}
function upper80b(t) {  /* copy of scene8e.js upper80, spikes removed */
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
    /* 9b: the row of 9 hanging spikes of upper80 is removed (read as fangs); upper90 draws a few tiny uneven slivers instead */ }
  ctx.restore(); window.UPPER80 = { t, th, box };
}
const UP90 = { c: null, fog: null };
function upper90(t) {   // upper80 with its own cache (built with splinters90) and a break face with a few tiny uneven slivers instead of a row of 9 hanging spikes
  if (!UP90.c) { const kc = UP80.c, kf = UP80.fog; UP80.c = null; UP80.fog = null; SPL90 = true; try { upperBuild80(); } finally { SPL90 = false; } UP90.c = UP80.c; UP90.fog = UP80.fog; UP80.c = kc; UP80.fog = kf; }
  const kc = UP80.c, kf = UP80.fog; UP80.c = UP90.c; UP80.fog = UP90.fog; const keepFill = ctx.fill, th = snapTh80(t); 
  try { upper80b(t); } finally { UP80.c = kc; UP80.fog = kf; }
  if (th > .01) { const R = RUN80, rx = R.TW * .5, ry = rx * .42 * Math.sin(th), cy = upperMap80(t, 0)[0] - ry * .2;   // 3 tiny slivers, uneven, leaning with the rim (drawn over the face's lower rim)
    pushCam(1); ctx.fillStyle = 'rgba(126,114,90,.8)'; for (const [u, L, w, lean] of [[-.62, 5, 2, -3], [-.2, 8, 2.4, 2], [.18, 4, 1.6, 4], [.57, 7, 2.2, -2]]) { const x = R.XT + u * rx, yy = cy + ry * Math.sqrt(Math.max(0, 1 - u * u)) - 1, Ls = L * Math.min(1, th * 3); ctx.beginPath(); ctx.moveTo(x - w, yy); ctx.lineTo(x + lean, yy + Ls); ctx.lineTo(x + w * .7, yy); ctx.closePath(); ctx.fill(); } ctx.restore(); }
}
function stump90() {   // the stump from its own cache (built with splinters90)
  if (!BG80.stumpB) { const k = BG80.stumpA; delete BG80.stumpA; SPL90 = true; try { bgBuild80('stumpA'); } finally { SPL90 = false; } BG80.stumpB = BG80.stumpA; if (k) BG80.stumpA = k; else delete BG80.stumpA; }
  const k = BG80.stumpA; BG80.stumpA = BG80.stumpB; try { bgBlit80('stumpA'); } finally { if (k) BG80.stumpA = k; else delete BG80.stumpA; }
}
function cast90(t) {
  const fw = -1, sp = spk90(t), env = envAt(t) || 0, nod = n => (sp.name === n ? env * sp.w : 0), br = (ph, a) => a * Math.sin(2.3 * t + ph), shift = (ph, a) => a * Math.sin(.4 * t + ph);
  const stand = ss(W90.standT0, W90.standT1, t), sup = ss(W90.standT0 + .4, W90.standT1 + .2, t);          // sit -> stand, supported
  const painK = bump80(t, 215.0, .9) * ss(214.0, 214.3, t);
  /* ---- Dan: firm stride, glances back at the forest, steps up beside Jack; later holds him ---- */
  const Wd = walkX6(t, W90.dX0, W90.dX1, W90.dT0, W90.dT1, fw, true), Wd2 = walkX6(t, W90.dX1, W90.d2X, W90.d2T0, W90.d2T1, fw, true);
  const dX = t < W90.d2T0 ? Wd.X : Wd2.X, dLG = t < W90.d2T0 ? Wd.LG : Wd2.LG, dWalking = t < W90.d2T0 ? Wd.walking : Wd2.walking;
  const dBack = bump80(t, 214.4, .55) * .9 + bump80(t, 216.0, .45) * .6;                                                // glances back over his shoulder at the forest (the Sleeper's way)
  const lookAt = (me, base, myX) => { let b = base; if (sp.name && sp.name !== me) { const sx = sp.name === 'แจ็ค' ? jXnow : sp.name === 'แดน' ? dX : nX; b = lerp(b, sx < myX ? .8 : -.6, sp.w * .85); } return b; };
  let jXnow = lerp(SEAT90, W90.jStandX, stand);
  const nW = walkX6(t, W90.nX0, W90.nX1, W90.nT0, W90.nT1, fw, false), nX = nW.X;
  const dIdle = armsAt9(dWalking ? 1 : 0, t, 9, 0, .3), nIdle = armsAt9(nW.walking ? 1 : 0, t, 31, 0, .2), idD = .025 * Math.sin(t * 1.0 + 2), idN = .03 * Math.sin(t * 1.1 + 1.2);
  const dFace = lerp(lookAt('แดน', .75 + .04 * Math.sin(t * 1.1), dX), -.6, Math.max(dBack, 0)) ;
  const dY = t < W90.d2T0 ? YD90(t) : 670, supD = ss(W90.standT0 + .3, W90.standT1, t), reach = ss(217.2, 217.8, t) * (1 - ss(219.0, 219.8, t));
  const dBase = { X: dX, Y: dY, fw, LG: dLG, walk: dWalking ? .8 : 0, lean: .035 + .02 * nod('แดน') + br(.4, .007) + (dWalking ? .03 : 0) + .05 * reach + .04 * supD, hx: shift(.2, 2.6) * (dWalking ? 0 : 1), E: exprAtT(DAN_E90, t), wind: 0, rimA: 0,
    look: dFace, lookY: .1 * reach + .12 * (supD) + .03 * Math.sin(t * .7) + .04 * nod('แดน'), tilt: -.02 + .04 * nod('แดน') + .03 * (dWalking ? Math.sin(t * 6.5) : 0), dir: .45, sc: .97, hN: 'relax' };
  const dPre = danSt(t, Object.assign({}, dBase, { an: [dIdle.an[0] + idD, dIdle.an[1] + idD * 1.4], af: [dIdle.af[0], dIdle.af[1]] }));
  /* Dan's near arm: relaxed -> out toward Jack (D12 "แจ็ค! ขยับได้ไหม?") -> round Jack's back (hidden behind him) while he is held */
  const hold = relT(dPre, jXnow - 6, dY - 150), offer = relT(dPre, jXnow + 70, dY - 90);
  const lerpA = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  let dOpt = Object.assign({}, dBase, { an: [dIdle.an[0] + idD, dIdle.an[1] + idD * 1.4], af: [dIdle.af[0] + .02 * Math.sin(t * 1.2), dIdle.af[1] + .025 * Math.sin(t * 1.5)] });
  if (reach > .01 || supD > .01) { const k = Math.max(reach * (1 - supD), supD), tg = supD > .01 ? lerpA(offer, hold, supD) : offer; dOpt.tN = lerpA([20, 104], tg, k); dOpt.hN = supD > .5 ? 'grip' : 'open'; delete dOpt.an; dOpt.af = [dIdle.af[0], dIdle.af[1]]; }
  const D = danSt(t, dOpt); D.mouth = mouth90(t, 'แดน') * .85; D.up9 = true; D.pale = .5;
  /* ---- Niran: loose stride, behind, in front of the stump; watches the forest on R12 ---- */
  const nY = YN90(t), nBack = bump80(t, 215.2, .6) * .7, nFace = lerp(lookAt('นิรัญ', .72 + .04 * Math.sin(t * 1.4 + 2), nX), -.7, Math.max(nBack, .85 * ss(229.0, 229.5, t) * (1 - ss(231.9, 232.6, t)), .55 * ss(240.8, 241.4, t)));
  const N = niranSt(t, { X: nX, Y: nY, fw, LG: nW.LG, dir: .5, walk: nW.walking ? .8 : 0, lean: .03 + br(2.2, .008) + .02 * nod('นิรัญ') + (nW.walking ? .025 : 0), hx: shift(2.6, 3.2) * (nW.walking ? 0 : 1), NE: niranE(NIR_E90, t), mouth: mouth90(t, 'นิรัญ'),
    look: nFace, lookY: .03 * Math.sin(t * .7) + .03 * nod('นิรัญ'), tilt: .02 + .03 * nod('นิรัญ') + (nW.walking ? .02 * Math.sin(t * 5.1) : 0), wind: 0, rim: .3, rimCol: '#a8d4d0',
    an: [nIdle.an[0] + idN, nIdle.an[1] + idN * 1.4], af: [nIdle.af[0] + .02 * Math.sin(t * 1.2 + .4), nIdle.af[1] + .025 * Math.sin(t * 1.5)], hN: 'relax', hF: 'relax', sc: .98 }); N.pouchFolio = true; N.up9 = true; N.sc = N.sc || .98;
  /* ---- Jack: seated, dazed (the 8e settled pose), then pain, then rises with Dan's help ---- */
  const a = t - X80.hit, settle = 1, sitK = 1 - stand;
  const jLG = lgMix(sitLG(-1, 0, { h: 22, d: 74 }), standLG(-1, .55), stand);
  const idleJ = .03 * Math.sin(t * 1.2);
  const jlook = lerp(lerp(.1, -.55, Math.max(ss(216.9, 217.5, t) * (1 - ss(219.5, 220.1, t)), .5 * sp.w * (sp.name === 'แดน' || sp.name === 'นิรัญ' ? 1 : 0))), -.85, ss(239.4, 240.0, t));   // looks back at Dan when he speaks, then toward the forest (J12)
  const jb = { X: jXnow + (-3 * Math.exp(-(t - 212.89) / .5) + 1.5 * Math.sin((t - 212.89) * 1.5)) * sitK, Y: YJ90, fw, LG: jLG, walk: 0, lean: lerp(-.1 + .02 * Math.sin(a * 2.2) - .12 * painK, .03 + .02 * Math.sin(t * 1.1), stand) + br(1, .008), hx: shift(1.3, 2),
    packBottle: true, armShadow: true, E: exprAtT(JACK_E90, t), mouth: mouth90(t, 'แจ็ค'), wind: 0, rimA: .26, rim: '#a8d4d0', tilt: lerp(.22 + .05 * Math.sin(a * 1.6) + .08 * painK, .04, stand) + .05 * nod('แจ็ค') + .02 * Math.sin(t * .8), look: jlook, lookY: lerp(.26 + .06 * painK + .03 * Math.sin(t * 2), .06, stand), up9: true };
  const jPre = jackSt(t, jb);
  const Dsh = wp(D, 'sN', 0, 0), tgSup = relT(jPre, Dsh[0] - 4, Dsh[1] + 8);
  let jOpt = Object.assign({}, jb);
  const tNsit = [52 + 12 * painK, 88 + 16 * painK], tFsit = [34, 98];   // 8e's settled sit: near hand on the thigh (reaching to the shin in the pain), far hand gripping
  if (sup > .01) { jOpt.tN = lerpA(tNsit, tgSup, sup); jOpt.hN = sup > .5 ? 'grip' : 'relax'; jOpt.tF = lerpA(tFsit, [18, 106], sup); jOpt.hF = 'relax'; }
  else { jOpt.tN = tNsit; jOpt.hN = 'relax'; jOpt.tF = tFsit; jOpt.hF = 'grip'; }
  const J = jackSt(t, jOpt); jackFeet9(J); J.flyAng = 0; J.flyAlpha = 1; J.flyUp = 120; J.flying = false; J.rotAng = 0; J.supported = sup;
  return { J, D, N, spk: sp };
}
function drawCast90(P, t) {
  const sup = P.J.supported || 0, list = [[P.D, 'dan'], [P.N, 'niran'], [P.J, 'jack']];
  list.sort((a, b) => (a[1] === 'jack' && sup > .3 && b[1] === 'dan') ? 1 : (b[1] === 'jack' && sup > .3 && a[1] === 'dan') ? -1 : a[0].Y - b[0].Y);   // while Jack is held, Dan is drawn first (Jack's hand lies on Dan's shoulder, Dan's arm round Jack's back stays hidden)
  pushCam(1);
  for (const [s, k] of list) {
    contactShadow(s.X + 4, s.Y + (k === 'jack' ? 2 : 14), (k === 'niran' ? 140 : 150) * (s.sc || 1), .3);
    if (k === 'jack') drawJack(ctx, s.X, s.Y, s.sc || 1, libSt9(s), true); else if (k === 'dan') drawDan(ctx, s.X, s.Y, s.sc || 1.02, libSt9(s), true); else drawNiran(ctx, s.X, s.Y, s.sc, s);
  }
  ctx.restore();
}
function popups90(t, P) {
  for (const p of POP90) { const t1 = popEnd90(p); if (t < p[2] || t > t1) continue; const st = p[0] === 'J' ? P.J : p[0] === 'D' ? P.D : P.N, h = wp(st, 'head'), sc = st.sc || 1, ps = clamp(.78 / camera.zoom, 1, 2.2);
    pushCam(1); popup(t, p[2], t1, h[0] + st.fw * 6, h[1] - (74 + 22 * (ps - 1)) * sc, u => glyph30(p[1], u), ps); ctx.restore(); }
}
/* ---------- camera ---------- */
function shot90(t, si, P) {
  const f = zoomK90(t), sp = spk90(t);
  if (si === 0) {   // 9a: the 8e frame, then a slow drift toward the three as they gather; push-in per cue
    const z0 = .4324, gx = lerp(6976, 6900, ss(214.5, 219.5, t)), sx = sp.name ? (sp.name === 'แจ็ค' ? P.J.X : sp.name === 'แดน' ? P.D.X : P.N.X) : gx;
    return { cx: lerp(gx, sx, .18 * sp.w), cy: 300, z: z0 * (1 + .09 * f), rot: -.0034 };
  }
  const z0 = .78, gx = lerp(6900, 6888, ss(236, 240, t)), sx = sp.name ? (sp.name === 'แจ็ค' ? P.J.X : sp.name === 'แดน' ? P.D.X : P.N.X) : gx;   // 9b: closer on the three (Dan + Jack in the middle)
  return { cx: lerp(gx, sx, .22 * sp.w), cy: 395, z: z0 * (1 + .09 * f), rot: -.003 };
}
function ep10S9(t, si) {
  calib60(); const Pm = window.CAST90 || { J: { X: SEAT90 }, D: { X: 7000 }, N: { X: 7000 } };
  const P0 = cast90(t), c = shot90(t, si, P0), cam = camOn(c.cx, c.cy, W * .5, H * .5, c.z);
  setCam(t, Object.assign(cam, { shake: .06, rotation: c.rot + .04 * D2R * Math.sin(t * .4) }));
  window.ZK90 = { t, k: zoomK90(t), camZoom: c.z, shot: si ? 'B' : 'A', speaker: spk90(t).name };
  hall60(t, 0); bgBlit80('forest'); bgBlit80('trunkB'); upper90(t); stump90(); slab60(t);
  const P = P0; drawCast90(P, t); leaves80(t);
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.fillStyle = 'rgba(2,4,6,.1)'; ctx.fillRect(0, 0, W, H);
  paleLight80(t); popups90(t, P); window.CAST90 = P; window.CAST80 = P; window.CAST70 = null; window.CAST60 = null; window.CAST10 = null;
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.fillStyle = `rgba(3,6,8,${.04 + .12 * (1 - lightOut80(t)) * (1 - ss(196, 205, t))})`; ctx.fillRect(0, 0, W, H);
  lap('s901');
}
const SHOTS90 = [
  { t0: window.CAPTIONS_EMB.scene_starts[8], t1: X90.cutB, n: '9a ONE wide shot continuing 8e: Jack dazed at the stump, Dan walks in (213.15) and Niran follows (214.05); Jack pain 214.09 · D12 217.37 · J11 219.73 · reactions 224.75 / 225.05 · R12 229.15 · push-in per cue', f: t => ep10S9(t, 0) },
  { t0: X90.cutB, t1: X90.fadeB, n: '9b closer on the three (cut in the silence 231.75–232.85): Dan breath 232.85 · D13 235.78 Dan holds Jack up (236.1–238.4) · J12 240.05 Jack supported, looking toward the forest · fade to black 243.64–244.54 over the held last frame', f: t => ep10S9(t, 1) },
];
/* ---------- the end card (243.64–252.14): black; END TEXT + Thai subtitle + comment prompt, then the disclaimer card. Same layout system as EP.9's drawEndCards (wrap9 / FONT) inside the safe margins ---------- */
const END10 = { dim: [X90.fadeA, X90.fadeB], text: 244.70, card: 248.60, end: 252.14,
  en: ['IT WAS NEVER RUNNING FROM THEM.', 'SOMETHING BELOW THE GATE HAS STARTED MOVING.', 'STRANDED — TO BE CONTINUED.'],
  th: ['มันไม่ได้หนีพวกเขา... มันหนีบางอย่างที่อยู่ลึกกว่านั้น', 'คุณคิดว่าอะไรอยู่ใต้ประตูล่าง? พิมพ์ทฤษฎีไว้ในคอมเมนต์'],
  cardLines: ['เรื่องสมมติ', 'สร้างด้วย AI', 'SEASON 1 · จบบริบูรณ์'] };
function drawEndCard10(t) {
  if (t < END10.dim[0]) { window.END10_STATE = null; return; }
  ctx.save(); ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.globalCompositeOperation = 'source-over';
  if (t < END10.text) { ctx.globalAlpha = ss(END10.dim[0], END10.dim[1], t); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore(); window.END10_STATE = t < END10.dim[1] ? 'dim' : 'black'; return; }
  ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const fade = ss(END10.text, END10.text + .5, t) * (1 - ss(END10.card - .4, END10.card, t)), fade2 = ss(END10.card, END10.card + .5, t) * (1 - ss(END10.end - .4, END10.end, t));
  if (t < END10.card) {   // END TEXT (English, white / amber) + Thai subtitle + comment prompt
    ctx.globalAlpha = fade; let y = 400; const fE = `800 40px ${FONT}`;
    for (let i = 0; i < END10.en.length; i++) { const lines = wrap9(END10.en[i], i === 2 ? `800 44px ${FONT}` : fE, W - 150); ctx.fillStyle = i === 2 ? '#ffd27a' : '#f2f4f2'; for (const l of lines) { ctx.fillText(l, W / 2, y); y += i === 2 ? 56 : 50; } y += 26; }
    y += 30; ctx.fillStyle = '#d8e0e4'; for (const s of END10.th) { for (const l of wrap9(s, `600 30px ${FONT}`, W - 150)) { ctx.fillText(l, W / 2, y); y += 42; } y += 14; }
    window.END10_STATE = 'text';
  } else {   // disclaimer card
    ctx.globalAlpha = fade2; ctx.fillStyle = '#e6ecea'; ctx.font = `700 34px ${FONT}`; ctx.fillText('STRANDED · EP.10 · THE LOWER GATE', W / 2, 420);
    ctx.fillStyle = '#ffffff'; ctx.font = `800 72px ${FONT}`; ctx.fillText(END10.cardLines[0], W / 2, 560); ctx.fillText(END10.cardLines[1], W / 2, 660);
    ctx.fillStyle = '#9fd3ff'; ctx.font = `700 36px ${FONT}`; ctx.fillText(END10.cardLines[2], W / 2, 800);
    window.END10_STATE = 'card';
  }
  ctx.restore();
}
const SHOT_CARD10 = { t0: X90.fadeB, t1: window.CAPTIONS_EMB.duration, n: 'end card: black (drawEndCard10 draws END TEXT 244.7–248.6, then the disclaimer card 248.6–252.14)', f: t => { ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); window.CAST10 = null; window.CAST80 = null; } };
