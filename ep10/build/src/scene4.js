/* =====================================================================
   EP.10 STAGE 4 — SCENE 4 "คลิปบันทึกเก่า" (81.03–111.61). Spliced in by ep10/build/build_stage4.py after scene3.js (scenes 1–3 untouched).
   A dark room behind the quarantine door. The ONLY light is the old terminal on the desk (pale, uneven, never periodic, not electric: no sparks).
   Nothing else is visible in the dark (no slot, no shape). Cast: แจ็ค / แดน / นิรัญ drawn with the existing jackSt / danSt / niranSt + drawJack / drawDan / drawNiran (via drawCast40). No Sleeper, no UNKNOWN SIGNAL, no อรุณ.
   The researcher is a recording on the screen: two baked stills (ep10/art, left = calm, right = strained; faces / badge untouched) + effects drawn in code
   (scan lines, vignette, pale green-blue grade, tears, noise, "บันทึก" + abstract timecode). No mouth is ever drawn or moved: the picture trembles / pulses with the loudness (envAt).
   Camera angles (every cut in a silence, 0.3 s dissolve centred on the cut, every angle >= 4 s):
     4a 81.03–85.70  the three in front of the terminal that has just lit: the screen rises slowly (SFX_terminal_1 81.53), Niran steps in and touches the keys · R5 82.11
     4b 85.70–91.35  the screen closer: the clip starts, researcher left still (calm) · K1 86.83
     4c 91.35–97.52  same clip, signal tears at the swap ~91.6 -> right still (strained), slow push-in · K2 91.85
     4d 97.52–105.05 the three react to the screen: Jack asks, Niran turns to Dan · J6 98.42 · R6 102.32
     4e 105.05–111.61 Dan speaks and freezes in silence; the screen behind keeps a frozen, lightly jerking picture to the end · D4 105.93
   ===================================================================== */
const X40 = { cutB: 85.70, cutC: 91.35, cutD: 97.52, cutE: 105.05, end: 111.61, lit: 81.53, clip: 85.70, swap: 91.62, scr: { x: -300, y: 20, w: 190, h: 150 }, nX: -50, dX: 118, jX: 196, nFrom: -24 };
const ZMAX40 = .09;
const CUES40 = (() => window.CAPTIONS_EMB.cues.filter(c => c.scene === 4).map(c => [c.speaker, c.start, c.end, c.id]))();
function spk40(t) {
  let best = { name: null, w: 0, id: null };
  for (const [n, a, b, id] of CUES40) { const w = ss(a - .1, a + .35, t) * (1 - ss(b + .15, b + .9, t)); if (w > best.w) best = { name: n, w, id }; }
  return best;
}
/* push-in: grows slowly across the whole cue (max 9 %), relaxes in the silence after it */
function zoomK40(t) { let f = 0; for (const [n, a, b] of CUES40) { const u = clamp((t - a) / Math.max(.3, b - a)), v = t < a ? 0 : t <= b ? eio(u) * ss(a, a + .12, t) : 1 - ss(b + .05, b + .95, t); f = Math.max(f, v); } return f; }
/* ---------- exaggerated faces: new entries of the existing tables (same fields) ---------- */
Object.assign(EXV, {
  cur4: { eye: 1.16, tilt: .08, bl: -2.4, br: -2.4, inner: .2, mset: 'talk', iris: 1, my: 0, mrot: 0 },        // curious, eyes up
  shk4: { eye: 1.42, tilt: 0, bl: -5.2, br: -5.2, inner: 0, mset: 'shock', iris: .62, my: 1, mrot: 0 },      // big shock
  bfl4: { eye: 1.08, tilt: -.08, bl: -3.6, br: 1.4, inner: -.1, mset: 'talk', iris: 1, my: 0, mrot: -.2 },    // baffled question
  wor4: { eye: 1.08, tilt: .2, bl: -2.2, br: -2.2, inner: .6, mset: 'worry', iris: .85, my: 1, mrot: 0 },     // heavy worry
  grm4: { eye: .78, tilt: 0, bl: 1.9, br: 1.9, inner: -.2, mset: 'talk', iris: 1, my: 0, mrot: 0 },           // Dan: grim, shut
  alr4: { eye: 1.2, tilt: .06, bl: -3.0, br: -3.0, inner: .5, mset: 'worry', iris: .75, my: 1, mrot: 0 },     // Dan: caught for a beat
  shm4: { eye: .5, tilt: .1, bl: .9, br: .2, inner: .6, mset: 'worry', iris: .8, my: 1, mrot: 0 },           // Dan: evasive / ashamed
  dod4: { eye: .6, tilt: .08, bl: 1.1, br: .3, inner: .6, mset: 'talk', iris: .8, my: 1, mrot: 0 },          // Dan: speaking, hiding something
});
Object.assign(NE, {
  cur4: { eye: .98, bl: -1.2, br: -.6, smile: .18, inner: .15, jaw: 0 },      // Niran: interested
  hrd4: { eye: .7, bl: 2.3, br: 2.1, smile: 0, inner: -.4, jaw: .6 },         // stern attention
  tak4: { eye: 1.0, bl: -.9, br: -.9, smile: 0, inner: .4, jaw: .3 },         // taken aback
  acc4: { eye: .72, bl: 2.5, br: 2.3, smile: 0, inner: -.45, jaw: .95 },      // accusing
  sus4: { eye: .62, bl: 1.8, br: 1.3, smile: 0, inner: .1, jaw: .5 },         // watching Dan
});
/* ---------- the acting plan: one row per cue ---------- */
const JACK_E40 = [[81.03, 'worry'], [82.0, 'cur4'], [84.9, 'cur4'], [86.7, 'wor4'], [91.7, 'shk4'], [95.0, 'wor4'], [98.3, 'bfl4'], [102.2, 'gulp'], [105.8, 'wor4']];
const DAN_E40 = [[81.03, 'grm4'], [82.0, 'dry'], [86.7, 'grm4'], [91.8, 'alr4'], [93.0, 'grm4'], [98.3, 'shm4'], [102.2, 'alr4'], [105.8, 'dod4'], [109.6, 'shm4']];
const NIR_E40 = [[81.03, 'tired'], [81.9, 'cur4'], [84.6, 'soft'], [86.7, 'hrd4'], [91.8, 'tak4'], [96.6, 'hrd4'], [98.3, 'tak4'], [102.2, 'acc4'], [104.4, 'sus4'], [105.8, 'sus4']];
/* popups: [who, kind, t0, hold]  in .28 s · hold .6–1.2 s · out .25 s ; at most one per person per cue */
const POP40 = [
  ['N', 'bang', 82.30, .9],   // R5 Niran: "!" (the terminal still has light)
  ['N', 'ques', 88.10, .9],   // K1 Niran: "?"  (4b shows only the screen + Niran: Jack / Dan stand off to the right, out of frame)
  ['N', 'bang', 92.90, .9],   // K2 Niran: "!"
  ['J', 'ques', 98.60, .9],   // J6 Jack: "?"
  ['D', 'dots', 99.90, 1.0],  // J6 Dan: "…"
  ['N', 'dots', 100.30, .8],  // J6 Niran: "…" (after Jack's question starts)
  ['N', 'ques', 102.50, .8],  // R6 Niran: "?"
  ['D', 'bang', 103.00, .6],  // R6 Dan: "!"
  ['J', 'dots', 106.60, 1.0], // D4 Jack: "…"
  ['D', 'sweat', 108.60, 1.1],// D4 Dan: sweat drop (the silence after)
];
const popEnd40 = p => p[2] + .53 + p[3];
/* ---------- baked art: desk + the old terminal body; the screen content is live ---------- */
const RX40 = v => v + 440, RY40 = v => v + 60;   // baked world x -440.., y -60..
function buildEp40Art() {
  let c, x, g; const S = X40.scr;
  [c, x] = mk(560, 340);
  /* monitor body */
  x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(RX40(S.x - 12), RY40(S.y + S.h + 22), S.w + 24, 10);
  g = x.createLinearGradient(0, RY40(S.y - 20), 0, RY40(S.y + S.h + 20)); g.addColorStop(0, '#2b363c'); g.addColorStop(1, '#1b2328'); x.fillStyle = g; x.beginPath(); x.roundRect(RX40(S.x - 18), RY40(S.y - 18), S.w + 36, S.h + 40, 9); x.fill();
  x.strokeStyle = 'rgba(170,195,205,.16)'; x.lineWidth = 1.6; x.stroke();
  x.fillStyle = '#05090b'; x.beginPath(); x.roundRect(RX40(S.x - 5), RY40(S.y - 5), S.w + 10, S.h + 10, 5); x.fill();   // screen recess
  x.fillStyle = '#10171b'; x.fillRect(RX40(S.x + S.w / 2 - 22), RY40(S.y + S.h + 22), 44, 14);   // neck
  x.fillStyle = '#1a2227'; x.beginPath(); x.roundRect(RX40(S.x + S.w / 2 - 56), RY40(S.y + S.h + 34), 112, 10, 3); x.fill();   // foot
  x.fillStyle = 'rgba(180,200,208,.1)'; x.fillRect(RX40(S.x - 14), RY40(S.y - 18), S.w + 28, 1.6);
  /* desk */
  const dx0 = -420, dx1 = -62, dTop = 214;
  x.fillStyle = '#080c0e'; x.fillRect(RX40(dx0 + 10), RY40(dTop + 14), dx1 - dx0 - 20, 300 - dTop - 14);
  g = x.createLinearGradient(0, RY40(dTop - 6), 0, RY40(dTop + 14)); g.addColorStop(0, '#46535a'); g.addColorStop(1, '#2a353b'); x.fillStyle = g; x.fillRect(RX40(dx0), RY40(dTop - 6), dx1 - dx0, 20);
  x.fillStyle = 'rgba(190,210,218,.16)'; x.fillRect(RX40(dx0), RY40(dTop - 6), dx1 - dx0, 1.8);
  x.fillStyle = 'rgba(0,0,0,.35)'; for (let k = 0; k < 3; k++) x.fillRect(RX40(dx0 + 24 + k * 110), RY40(dTop + 22), 80, 3);
  /* keyboard slab */
  x.fillStyle = '#0e1418'; x.beginPath(); x.roundRect(RX40(-290), RY40(dTop - 14), 150, 14, 3); x.fill();
  x.fillStyle = 'rgba(160,185,195,.12)'; for (let k = 0; k < 13; k++) x.fillRect(RX40(-284 + k * 11), RY40(dTop - 11), 8, 3.4);
  E10.desk4 = c;
  /* the two stills of the researcher -> baked, desaturated, pale green-blue (faces / badge not edited, only the recording look) */
  E10.clip4 = null;
  const R = window.RES4; if (R) { let n = 0; const out = [];
    [R.L, R.R].forEach((src, i) => { const im = new Image(); im.onload = () => { const cw = 560, ch = Math.round(560 * S.h / S.w), cc = document.createElement('canvas'); cc.width = cw; cc.height = ch; const q = cc.getContext('2d');
      const sw = im.width, sh = Math.min(im.height, sw * S.h / S.w), sy = Math.max(0, Math.min(im.height - sh, im.height * .09));
      try { q.filter = 'grayscale(.62) contrast(.9) brightness(.92)'; } catch (e) {} q.drawImage(im, 0, sy, sw, sh, 0, 0, cw, ch); q.filter = 'none';
      q.globalCompositeOperation = 'multiply'; q.fillStyle = '#a4d8cf'; q.fillRect(0, 0, cw, ch); q.globalCompositeOperation = 'screen'; q.fillStyle = 'rgba(20,56,56,.5)'; q.fillRect(0, 0, cw, ch);
      out[i] = cc; if (++n === 2) { E10.clip4 = out; window.__res4ready = true; } }; im.src = src; }); } else window.__res4ready = true;
}
/* ---------- the screen ---------- */
const flk4 = t => 1 - .15 * (hash(Math.floor(t * 12.3)) < .16 ? 1 : 0) - .06 * (.5 + .5 * Math.sin(t * 23) * Math.sin(t * 5.3 + 1)) - .05 * (hash(Math.floor(t * 4.1) + 7) < .2 ? 1 : 0);   // uneven pale dips, never periodic, never to black
const scrB40 = t => ss(X40.lit, 84.6, t);
const rec40 = t => { const c = activeCue(t); return (c && c.speaker === 'นักวิจัย') ? 1 : 0; };
function scanFinish40(t, a) {
  const S = X40.scr, cx = S.x + S.w / 2, cy = S.y + S.h / 2; ctx.fillStyle = `rgba(0,0,0,${.24 * a})`; for (let y = 0; y < S.h; y += 3) ctx.fillRect(S.x, S.y + y, S.w, 1.2);
  const ry = S.y + ((t * 26) % (S.h + 40)) - 20; const g0 = ctx.createLinearGradient(0, ry - 14, 0, ry + 14); g0.addColorStop(0, 'rgba(200,240,235,0)'); g0.addColorStop(.5, `rgba(200,240,235,${.07 * a})`); g0.addColorStop(1, 'rgba(200,240,235,0)'); ctx.fillStyle = g0; ctx.fillRect(S.x, ry - 14, S.w, 28);   // slow rolling band
  const g = ctx.createRadialGradient(cx, cy, 28, cx, cy, 128); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.62)'); ctx.fillStyle = g; ctx.fillRect(S.x, S.y, S.w, S.h);
}
function noise40(t, n, a) { const S = X40.scr, f = Math.floor(t * 30); for (let i = 0; i < n; i++) { const h1 = hash(f * 13.1 + i * 7.7), h2 = hash(f * 3.9 + i * 11.3 + 2); ctx.fillStyle = `rgba(200,235,230,${a * (.4 + .6 * hash(i + f))})`; ctx.fillRect(S.x + h1 * S.w, S.y + h2 * S.h, 1 + (i % 3 === 0 ? 1 : 0), 1); } }
function screenBoot40(t, b) {   // 4a: the screen rises slowly; rows of dim bars appear one by one, a cursor, then the archive bar fills
  const S = X40.scr, cx = S.x + S.w / 2; ctx.fillStyle = '#05100f'; ctx.fillRect(S.x, S.y, S.w, S.h);
  const hz = ctx.createRadialGradient(cx, S.y + S.h * .5, 6, cx, S.y + S.h * .5, 120); hz.addColorStop(0, `rgba(80,150,142,${.5 * b})`); hz.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = hz; ctx.fillRect(S.x, S.y, S.w, S.h);
  ctx.globalAlpha = b * flk4(t);
  for (let r = 0; r < 8; r++) { const on = ss(82.0 + r * .34, 82.3 + r * .34, t); if (on <= 0) continue; const w = 40 + 100 * hash(r * 2.3 + 4); ctx.fillStyle = `rgba(110,190,182,${.45 * on})`; ctx.fillRect(S.x + 14, S.y + 16 + r * 12, w * on, 3); ctx.fillStyle = `rgba(110,190,182,${.22 * on})`; ctx.fillRect(S.x + 14 + w + 6, S.y + 16 + r * 12, 18 + 30 * hash(r * 5.1), 3); }
  if (Math.floor(t * 1.5) % 2 === 0 && t > 82.4) { ctx.fillStyle = '#a8ece2'; ctx.fillRect(S.x + 14, S.y + 16 + 8 * 12 + 2, 7, 11); }
  const lo = ss(83.95, 84.15, t); if (lo > 0) { ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = `rgba(190,240,232,${.9 * lo})`; ctx.font = `800 15px ${FONT}`; ctx.fillText('บันทึก', S.x + 14, S.y + S.h - 40);
    ctx.fillStyle = 'rgba(110,190,182,.25)'; ctx.fillRect(S.x + 14, S.y + S.h - 24, S.w - 28, 9); ctx.fillStyle = '#a8ece2'; ctx.fillRect(S.x + 14, S.y + S.h - 24, (S.w - 28) * clamp((t - 83.95) / 1.65), 9); }
  ctx.globalAlpha = 1; noise40(t, 18, .35 * b); scanFinish40(t, b);
}
function tears40(t, still, pulse) {   // horizontal tears: random short windows, a long glitch at the swap, a calm trickle after the end of the recording
  const S = X40.scr, f = Math.floor(t * 30), sw = Math.exp(-Math.pow((t - X40.swap) / .13, 2));
  const base = t > 96.63 ? .12 : .06, pr = Math.min(1, base + 1.5 * sw + .12 * pulse);
  for (let k = 0; k < 3; k++) { const on = hash(Math.floor(t * 9) * 1.7 + k * 5.1) < pr * (k ? .45 : 1) || (sw > .25 && k < 2); if (!on) continue;
    const y0 = hash(f * .7 + k * 3.3) * (S.h - 24), h = 5 + hash(f * .3 + k * 9.1) * (sw > .25 ? 34 : 16), dx = (hash(f * 2.1 + k * 4.7) - .5) * (sw > .25 ? 70 : 34);
    ctx.drawImage(still, 0, y0 / S.h * still.height, still.width, h / S.h * still.height, S.x + dx, S.y + y0, S.w, h); }
}
function screenClip40(t, b) {   // 4b–4e: the recording
  const S = X40.scr, cx = S.x + S.w / 2, cy = S.y + S.h / 2, cl = E10.clip4, ru = t - X40.clip, still = cl ? (t >= X40.swap ? cl[1] : cl[0]) : null;
  ctx.fillStyle = '#04100f'; ctx.fillRect(S.x, S.y, S.w, S.h);
  const e = envAt(t), pulse = rec40(t) * (e == null ? 0 : clamp(e * 1.2, 0, 1)), fr = t > 96.63 ? 1 : 0, sh = hash(Math.floor(t * 30) * 1.3), sh2 = hash(Math.floor(t * 30) * 2.9 + 4);
  const jit = (pulse * 2.4 + fr * .8 * (hash(Math.floor(t * 6)) < .25 ? 1 : 0) + .5) * ((sh - .5)), jy = (pulse * 1.4 + .3) * (sh2 - .5);
  ctx.save(); ctx.beginPath(); ctx.rect(S.x, S.y, S.w, S.h); ctx.clip();
  if (still) {
    const zs = 1.04 + .045 * pulse + .012 * Math.sin(t * .9), aw = S.w * zs, ah = S.h * zs, onFrame = Math.min(1, ru / .35);
    ctx.globalAlpha = .6 + .4 * onFrame; ctx.drawImage(still, cx - aw / 2 + jit, cy - ah / 2 + jy, aw, ah);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .1 + .1 * pulse; ctx.drawImage(still, cx - aw / 2 + jit + 3.4, cy - ah / 2 + jy, aw, ah); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;   // pale chroma ghost
    tears40(t, still, pulse);
  }
  ctx.globalAlpha = 1; noise40(t, 34, .45); scanFinish40(t, 1);
  /* abstract timecode + the "บันทึก" tag (small, inside the recess) */
  const k = Math.max(0, ru), mm = Math.floor(k / 60), ss_ = Math.floor(k % 60), ff = Math.floor((k * 30) % 30), tc = `${String(mm).padStart(2, '0')}:${String(ss_).padStart(2, '0')}:${String(ff).padStart(2, '0')}`;
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.font = `800 11px ${FONT}`; ctx.fillStyle = 'rgba(190,240,232,.82)'; ctx.fillText('บันทึก', S.x + 17, S.y + 12);
  ctx.fillStyle = `rgba(150,230,220,${.5 + .4 * (Math.floor(t * 1.2) % 2)})`; ctx.beginPath(); ctx.arc(S.x + 9, S.y + 12, 2.4, 0, TAU); ctx.fill();
  ctx.textAlign = 'right'; ctx.font = `700 10px ${FONT}`; ctx.fillStyle = 'rgba(190,240,232,.7)'; ctx.fillText(tc, S.x + S.w - 8, S.y + 12);
  ctx.restore();
}
function screen40(t) {
  const b = scrB40(t); if (b <= 0.001) return;
  const S = X40.scr; ctx.save(); ctx.globalAlpha = Math.min(1, b * flk4(t)); ctx.beginPath(); ctx.rect(S.x, S.y, S.w, S.h); ctx.clip();
  ctx.globalAlpha = 1; (t < X40.clip ? screenBoot40 : screenClip40)(t, b); ctx.restore();
  ctx.save(); ctx.fillStyle = `rgba(0,0,0,${(1 - b * flk4(t)) * .95})`; ctx.beginPath(); ctx.rect(S.x, S.y, S.w, S.h); ctx.clip(); ctx.fillRect(S.x, S.y, S.w, S.h); ctx.restore();   // brightness ramp / dips
}
/* ---------- the room: dark, only the terminal's pale light shows things ---------- */
function room40(t) {
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#04070a'; ctx.fillRect(0, 0, W, H);
  pushCam(1);
  let g = ctx.createLinearGradient(0, -540, 0, 300); g.addColorStop(0, '#0a1013'); g.addColorStop(1, '#10181c'); ctx.fillStyle = g; ctx.fillRect(-700, -540, 1400, 840);
  for (let px = -690; px <= 690; px += 154) { ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(px, -540, 3, 840); ctx.fillStyle = 'rgba(150,175,185,.07)'; ctx.fillRect(px + 3, -540, 1.6, 840); }   // panel seams: only readable where the screen light reaches
  g = ctx.createLinearGradient(0, 300, 0, 820); g.addColorStop(0, '#12191d'); g.addColorStop(1, '#06090b'); ctx.fillStyle = g; ctx.fillRect(-700, 300, 1400, 520); ctx.fillStyle = 'rgba(150,175,185,.07)'; ctx.fillRect(-700, 292, 1400, 1.6);
  ctx.drawImage(E10.desk4, -440, -60, 560, 340);
  ctx.restore();
}
function glow40(t) {   // the screen's pale light on wall / desk / floor / faces (uneven, never periodic)
  const S = X40.scr, b = scrB40(t) * flk4(t), pl = rec40(t) * clamp((envAt(t) || 0) * 1.2, 0, 1); pushCam(1);
  const cx = S.x + S.w / 2, cy = S.y + S.h / 2, col = '#9fd8d0';
  lightPatch(cx, cy, 300, .34 * b * (1 + .12 * pl), col); lightPatch(cx, 210, 220, .16 * b, col, .35); lightPatch(cx + 40, GROUND + 6, 300, .12 * b, col, .3); lightPatch(cx + 90, GROUND - 120, 380, .05 * b, '#b7e6dd');
  ctx.restore();
}
/* ---------- acting ---------- */
const bump40 = (t, c, w) => Math.exp(-Math.pow((t - c) / w, 2));
const gK40 = (t, a, b) => ss(a - .15, a + .35, t) * (1 - ss(b - .2, b + .45, t));
const N_SEG40 = [[X40.nFrom, X40.nX, 81.95, 82.85]];
function cast40(t) {
  const fw = -1, sp = spk40(t), env = envAt(t) || 0, nod = n => (sp.name === n ? env * sp.w : 0), rec = sp.name === 'นักวิจัย' ? sp.w : 0;
  const Wn = walkSegs(t, N_SEG40, fw), Wnb = walkSegs(t - .06, N_SEG40, fw), SG = (X) => ({ X, LG: standLG(fw, .5), walking: false, D: 0 }), SGJ = { X: X40.jX, LG: standLG(fw, .55), walking: false, D: 0 }, Wd = SG(X40.dX);
  const AN = armsAt9(Wn.D || 0, t, 31, walkF9(Wn, Wnb), .2), AD = armsAt9(0, t, 9, 0, .3), AJ = armsAt9(0, t, 3, 0, .26);
  const br = (ph, a) => a * Math.sin(2.3 * t + ph), shift = (ph, a, wk) => a * Math.sin(.4 * t + ph) * (1 - (wk || 0));
  const walkN = Wn.walking ? 1 : 0;
  const lookTo = (me, base, myX) => { if (!sp.name || sp.name === me) return base; const sx = sp.name === 'นักวิจัย' ? X40.scr.x + X40.scr.w / 2 : sp.name === 'แจ็ค' ? X40.jX : sp.name === 'แดน' ? X40.dX : X40.nX, tgt = sx < myX ? .85 : -.55; return lerp(base, tgt, sp.w); };
  /* ---- Jack: leans in toward the screen, glances back at Dan on K2, asks (J6), looks to Niran/Dan after ---- */
  const jBase = .85 - .3 * bump40(t, 94.9, .45) * 0 + .06 * Math.sin(t * 1.3), toDan = .7 * (bump40(t, 96.9, .5) + ss(102.6, 103.0, t) * (1 - ss(104.2, 104.6, t)) + ss(105.95, 106.3, t) * (1 - ss(109.6, 110.2, t)));
  const jl = lerp(lookTo('แจ็ค', jBase, X40.jX), .55, clamp(toDan));
  const flinchJ = bump40(t, 92.0, .22) + .5 * bump40(t, 87.6, .25);
  const jb = { X: SGJ.X, Y: GROUND, fw, LG: SGJ.LG, walk: 0, lean: .05 + .02 * Math.sin(t * .9) + .04 * rec - .06 * flinchJ + br(1, .008) + .02 * bump40(t, 98.6, .6), hx: shift(1.3, 3), packBottle: true, armShadow: true,
    E: exprAtT(JACK_E40, t), mouth: mouthAt(t, 'แจ็ค'), wind: 0, rimA: .28, rim: '#a8d4d0', tilt: .03 + .05 * nod('แจ็ค') - .04 * flinchJ + .02 * Math.sin(t * .8), look: jl, lookY: .04 * Math.sin(t * .6) + .1 * bump40(t, 98.8, .5), up9: true };
  const pK = gK40(t, 92.2, 94.6) * .6 + gK40(t, 87.0, 89.2) * .4, spk1 = gK40(t, 98.9, 100.8), gs = [[pK, [24, 12], 'grip'], [spk1, [34, -22], 'open']];
  const tgtJ = [AJ.an[0], 0], HANG = [-4, 104], tgJ = HANG.slice(); let kJ = 0, hnJ = 'relax'; for (const [k, tg, h] of gs) if (k > .001) { tgJ[0] += k * (tg[0] - HANG[0]); tgJ[1] += k * (tg[1] - HANG[1]); kJ += k; if (k > .5) hnJ = h; }
  const idJ = .03 * Math.sin(t * 1.2) * (1 - Math.min(1, kJ));
  const J = jackSt(t, Object.assign({}, jb, kJ > .001 ? { tN: tgJ } : { an: [AJ.an[0] + idJ, AJ.an[1] + idJ * 1.4] }, { af: [AJ.af[0] + .025 * Math.sin(t * 1.1 + 1), AJ.af[1] + .03 * Math.sin(t * 1.5)], hN: hnJ, hF: 'relax' })); jackFeet9(J);
  /* ---- Dan: steady, then rigid; shrinks back a little when named (R6); looks at the screen, then away; hand to chin on D4 ---- */
  const backD = bump40(t, 103.4, .5), awayD = ss(98.6, 99.2, t) * (1 - ss(101.4, 101.9, t)) + ss(104.1, 104.6, t) * (1 - ss(105.8, 106.1, t)) + ss(107.2, 107.9, t);
  const dBase = lerp(.85, .15, clamp(awayD)) + .05 * Math.sin(t * 1.1), dl = lerp(lookTo('แดน', dBase, X40.dX), -.35, ss(102.6, 103.0, t) * (1 - ss(104.0, 104.4, t)) * .8);
  const dK = gK40(t, 106.8, 109.9), tgD = HANG.slice(); { tgD[0] += dK * (20 - HANG[0]); tgD[1] += dK * (-22 - HANG[1]); }
  const idD = .025 * Math.sin(t * 1.0 + 2) * (1 - dK);
  const D = danSt(t, Object.assign({ X: Wd.X, Y: GROUND - 34, fw, LG: Wd.LG, walk: 0, lean: .035 - .05 * backD + br(.4, .007) + .02 * nod('แดน'), hx: shift(.2, 2.6) + 6 * backD, E: exprAtT(DAN_E40, t), wind: 0, rimA: 0,
    look: dl, lookY: .06 + .2 * awayD + .06 * nod('แดน') + .1 * ss(109.6, 110.4, t), tilt: -.02 + .04 * nod('แดน') + .05 * awayD, dir: .45, sc: .96, af: [AD.af[0] + .02 * Math.sin(t * 1.2), AD.af[1] + .025 * Math.sin(t * 1.5)], hN: dK > .5 ? 'grip' : 'relax' }, dK > .001 ? { tN: tgD } : { an: [AD.an[0] + idD, AD.an[1] + idD * 1.4] })); D.mouth = mouthAt(t, 'แดน') * .85; D.up9 = true; D.pale = .5;
  /* ---- Niran: steps in to the desk, reaches the keys on R5 (taps 83.85), then folded arms-in-pose; turns to Dan on R6 ---- */
  const reach = ss(82.85, 83.45, t) * (1 - ss(84.15, 84.6, t)), tap = bump40(t, 83.85, .1);
  const toD = ss(102.1, 102.6, t) * (1 - ss(106.0, 106.8, t)), nbase = lerp(.85, -.55, toD) + .04 * Math.sin(t * 1.4 + 2);
  const nl = lerp(lookTo('นิรัญ', nbase, X40.nX), -.55, toD);
  const tgN = HANG.slice(); { tgN[0] += reach * (70 - HANG[0]); tgN[1] += reach * (98 + 4 * tap - HANG[1]); }
  const idN = .03 * Math.sin(t * 1.1 + 1.2) * (1 - reach);
  const N = niranSt(t, Object.assign({ X: Wn.X, Y: GROUND - 18, fw, LG: Wn.LG, walk: Wn.walking ? .8 : 0, lean: (Wn.walking ? .05 : .03) + .05 * reach - .02 * tap + .035 * toD + br(2.2, .008) + .02 * nod('นิรัญ'), hx: shift(2.6, 3.2, walkN), NE: niranE(NIR_E40, t), mouth: mouthAt(t, 'นิรัญ'),
    look: nl, lookY: .03 * Math.sin(t * .7) + .16 * reach * (1 - ss(84.0, 84.5, t)) * 0 + .05 * nod('นิรัญ'), tilt: .02 + .04 * nod('นิรัญ') + .03 * toD, wind: 0, rim: .3, rimCol: '#a8d4d0', af: [AN.af[0] + .02 * Math.sin(t * 1.2 + .4), AN.af[1] + .025 * Math.sin(t * 1.5)], hN: reach > .5 ? 'open' : 'relax', hF: 'relax' },
    reach > .001 ? { tN: tgN } : { an: [AN.an[0] + idN, AN.an[1] + idN * 1.4] })); N.pouchFolio = true; N.up9 = true;
  return { J, D, N, spk: sp };
}
/* drawn with the library calls directly (not drawCast8): EP.9's face9 / gest9 directors are keyed on cue ids (J6 / D4 / R5 / K1..) and would override the faces and hands of this scene */
function drawCast40(P) {
  const list = [[P.D, 'dan'], [P.N, 'niran'], [P.J, 'jack']].sort((a, b) => a[0].Y - b[0].Y); pushCam(1);
  for (const [s, k] of list) { contactShadow(s.X + 4, s.Y + (k === 'jack' ? 2 : 14), (k === 'niran' ? 140 : 150) * (s.sc || 1), .3);
    if (k === 'jack') drawJack(ctx, s.X, s.Y, s.sc || 1, libSt9(s), true); else if (k === 'dan') drawDan(ctx, s.X, s.Y, s.sc || 1.02, libSt9(s), true); else drawNiran(ctx, s.X, s.Y, s.sc, s); }
  ctx.restore();
}
function popups40(t, P) {
  for (const p of POP40) { const t1 = popEnd40(p); if (t < p[2] || t > t1) continue; const st = p[0] === 'J' ? P.J : p[0] === 'D' ? P.D : P.N, h = wp(st, 'head'), sc = st.sc || 1;
    pushCam(1); popup(t, p[2], t1, h[0] + st.fw * 6, h[1] - 74 * sc, u => glyph30(p[1], u), 1.0); ctx.restore(); }
}
function ep10S4(t, si) {   // si 0..4 = 4a..4e
  const fk = zoomK40(t), ZK = ZMAX40 * fk, sp = spk40(t), P0 = cast40(t), scrC = X40.scr.x + X40.scr.w / 2;
  const spX = sp.name === 'นักวิจัย' ? scrC : sp.name === 'แจ็ค' ? P0.J.X : sp.name === 'แดน' ? P0.D.X : sp.name === 'นิรัญ' ? P0.N.X : (P0.J.X + P0.D.X + P0.N.X) / 3;
  const aim = (wx, wy, z, lean) => camOn(lerp(wx, spX, (lean === undefined ? .3 : lean) * fk), wy, W * .5, H * .5, z * (1 + ZK)); let cam;
  if (si === 0) { const u = eio(clamp((t - 81.03) / 4.67)); cam = aim(lerp(-44, -34, u), GROUND - 122, lerp(.98, 1.03, u)); }
  else if (si === 1) { const u = eio(clamp((t - X40.cutB) / 5.65)); cam = aim(lerp(-196, -192, u), GROUND - 150, lerp(1.34, 1.42, u), .1); }
  else if (si === 2) { const u = eio(clamp((t - X40.cutC) / 6.17)); cam = aim(lerp(-200, -180, u), GROUND - 152, lerp(1.36, 1.5, u), .1); }
  else if (si === 3) { const u = eio(clamp((t - X40.cutD) / 7.53)); cam = aim(lerp(66, 76, u), GROUND - 135, lerp(1.1, 1.18, u)); }
  else { const u = eio(clamp((t - X40.cutE) / 6.56)); cam = aim(lerp(44, 56, u), GROUND - 140, lerp(1.16, 1.24, u), .34); }
  window.ZK40 = { t, k: fk, zoomX: 1 + ZK, speaker: sp.name };
  setCam(t, Object.assign(cam, { shake: .08, rotation: .05 * D2R * Math.sin(t * .4) }));
  room40(t);
  const P = cast40(t);
  drawCast40(P);
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.fillStyle = 'rgba(2,4,6,.5)'; ctx.fillRect(0, 0, W, H);   // the room is dark: the figures only get the screen's pale light
  pushCam(1); screen40(t); ctx.restore();
  glow40(t);
  const gb = scrB40(t) * flk4(t); for (const [s, k] of [[P.N, 1.0], [P.D, .8], [P.J, .85]]) faceLight8(s, .24 * gb * k, '#a8e4dc');
  popups40(t, P); window.CAST40 = P; window.CAST10 = null;
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.fillStyle = 'rgba(3,6,8,.1)'; ctx.fillRect(0, 0, W, H);
  lap('s401');
}
const SHOTS40 = [
  { t0: window.CAPTIONS_EMB.scene_starts[3], t1: X40.cutB, n: '4a the three at the old terminal that just lit (81.53), Niran steps in and touches the keys · R5 82.11', f: t => ep10S4(t, 0) },
  { t0: X40.cutB, t1: X40.cutC, n: '4b screen closer: the recording starts, researcher still (calm) · K1 86.83', f: t => ep10S4(t, 1) },
  { t0: X40.cutC, t1: X40.cutD, n: '4c signal tears at the swap, researcher still (strained), slow push-in · K2 91.85', f: t => ep10S4(t, 2) },
  { t0: X40.cutD, t1: X40.cutE, n: '4d the three react: Jack asks, Niran turns to Dan · J6 98.42 · R6 102.32', f: t => ep10S4(t, 3) },
  { t0: X40.cutE, t1: window.CAPTIONS_EMB.scene_starts[4], n: '4e Dan speaks and freezes; the frozen recording keeps jerking behind · D4 105.93 · dissolve into scene 5', f: t => ep10S4(t, 4) },
];
