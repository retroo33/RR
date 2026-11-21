/* =====================================================================
   THE SLEEPER — full-body procedural module, embedded unchanged (shape / scales / head / eye / legs / tail) from test/sleeper_lab.html lines 21–292.
   Wrapped in an IIFE so none of its helpers (clamp, lerp, ss, sm5, frac, mulberry, hash, TAU, PAL, SPR, sprite, blit, dense, limbPath, fillTextured, shade, LEG ...)
   can clash with the engine; the local copies of clamp / lerp / ss / hash / TAU / sm5 shadow the engine's identical ones only inside this IIFE.
   Uses the engine's RS (sprite resolution). Units: 1 unit = 1 px at depth 1, a person = HUMAN9 = 342, creature faces +x, ground y = 0, up = -y.
   Exposed: window.SLP = { drawSleeperFull, legFoot, LEG, tailPts, scaleHint } and window.drawSleeperFull. NO mouth / teeth / blood (the head has none).
   ===================================================================== */
(function () {
'use strict';
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, v) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };
const sm5 = (a, b, v) => { const x = clamp((v - a) / (b - a)); return x * x * x * (x * (x * 6 - 15) + 10); };
const frac = v => v - Math.floor(v);
function mulberry(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/* canon palette (EP9 partial) */
const PAL = { top: '#3a3530', mid: '#272320', low: '#151311', bot: '#090807', tones: ['#35302b', '#292521', '#1e1b18'],
  rim: 'rgba(164,200,214,', eye: '#8aa892', socket: '#151210' };
/* ---------- offscreen sprite cache (static art painted once per RS; everything moving is a function of t) ---------- */
const SPR = {};
function sprite(key, bx, by, bw, bh, res, paint) {
  const k = key + '@' + RS;
  if (!SPR[k]) {
    const c = document.createElement('canvas'), r = res * RS;
    c.width = Math.ceil(bw * r); c.height = Math.ceil(bh * r);
    const x = c.getContext('2d'); x.scale(r, r); x.translate(-bx, -by); paint(x);
    SPR[k] = { c, bx, by, bw, bh };
  }
  return SPR[k];
}
const blit = (c, s) => c.drawImage(s.c, s.bx, s.by, s.bw, s.bh);
/* ---------- sleeperScales: overlapping oval scales, deep dark grooves, seeded RNG (canon recipe, scaled up) ---------- */
function sleeperScales(c, bx, by, bw, bh, seed, o = {}) {
  /* EP9 dome measured: halfW 112 (width 224), scale rx 14.5 / ry 8.4 (x .82-1.18), column pitch ~15, row pitch ~24.8, stagger .42, arch drop 26 at the edges.
     k = body-part width / 224 keeps those ratios (head ~ 990 wide -> k 4.4; the same k is used on every part so scale size is constant over the animal). */
  const R = mulberry(seed), k = o.k || 4.4, rx0 = 14.5 * k, ry0 = 8.4 * k, stepX = 15 * k, stepY = 24.8 * k, arch = bh * .12;
  const g = c.createLinearGradient(0, by, 0, by + bh);
  g.addColorStop(0, PAL.top); g.addColorStop(.32, PAL.mid); g.addColorStop(.7, PAL.low); g.addColorStop(1, PAL.bot);
  c.fillStyle = g; c.fillRect(bx, by, bw, bh);
  const rows = Math.ceil(bh / stepY) + 3, cols = Math.ceil(bw / stepX) + 3;
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
    const u = (q + (r % 2) * .42) * stepX - stepX, nx = (u / bw - .5) * 2, sx = bx + u, sy = by + (r - 1) * stepY + nx * nx * arch + (R() - .5) * 8;
    const mul = (.82 + R() * .36) * lerp(.72, 1, clamp(1 - Math.abs(nx) * .6)) * (o.mul || 1), rx = rx0 * mul, ry = ry0 * mul, tilt = nx * .22 + (R() - .5) * .14 + (o.tilt || 0);
    c.save(); c.translate(sx, sy); c.rotate(tilt);
    c.fillStyle = 'rgba(4,5,6,0.72)'; c.beginPath(); c.ellipse(0, -ry * .48, rx * 1.02, ry * .34, 0, 0, TAU); c.fill();       // deep groove above (canon)
    c.fillStyle = PAL.tones[(r + q) % 3]; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(164,198,210,0.22)'; c.lineWidth = 1.0 * k; c.beginPath(); c.ellipse(0, -ry * .18, rx * .76, ry * .42, 0, Math.PI * 1.12, TAU - .12); c.stroke();   // lit top edge (canon)
    c.restore();
  }
  const nc = Math.round(bw * bh / 160000);     // a few hairline weathering cracks
  for (let i = 0; i < nc; i++) {
    let px = bx + R() * bw, py = by + R() * bh, a = R() * TAU; c.strokeStyle = 'rgba(0,0,0,.38)'; c.lineWidth = 4; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(px, py); for (let t = 0; t < 5; t++) { a += (R() - .5) * 1.1; px += Math.cos(a) * 40; py += Math.sin(a) * 40; c.lineTo(px, py); } c.stroke();
  }
}

/* ---------- limb outline helper: dense smooth centreline (Catmull-Rom) with a width profile, round caps ---------- */
function dense(pts, wid, per) {
  const P = [], Wd = [], n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    for (let s = 0; s < per; s++) {
      const t = s / per, t2 = t * t, t3 = t2 * t;
      P.push([0, 1].map(d => .5 * ((2 * p1[d]) + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3)));
      Wd.push(lerp(wid[i], wid[i + 1], t));
    }
  }
  P.push(pts[n - 1].slice()); Wd.push(wid[n - 1]);
  return { P, Wd };
}
function limbPath(c, d) {
  const { P, Wd } = d, n = P.length, L = [], Rr = [];
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    L.push([P[i][0] - ty * Wd[i] / 2, P[i][1] + tx * Wd[i] / 2]); Rr.push([P[i][0] + ty * Wd[i] / 2, P[i][1] - tx * Wd[i] / 2]);
  }
  c.beginPath(); c.moveTo(L[0][0], L[0][1]); for (let i = 1; i < n; i++) c.lineTo(L[i][0], L[i][1]);
  let e = P[n - 1], ang = Math.atan2(L[n - 1][1] - e[1], L[n - 1][0] - e[0]); c.arc(e[0], e[1], Wd[n - 1] / 2, ang, ang - Math.PI, true);
  for (let i = n - 1; i >= 0; i--) c.lineTo(Rr[i][0], Rr[i][1]);
  e = P[0]; ang = Math.atan2(Rr[0][1] - e[1], Rr[0][0] - e[0]); c.arc(e[0], e[1], Wd[0] / 2, ang, ang - Math.PI, true); c.closePath();
}
/* fill a path with a sprite (texture), aligned to an axis so the scales travel with the part */
function fillTextured(c, spr, ox, oy, rot) { c.save(); c.clip(); c.translate(ox, oy); c.rotate(rot); blit(c, spr); c.restore(); }
function shade(c, y0, y1, a0, a1) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(2,3,4,${a0})`); g.addColorStop(1, `rgba(2,3,4,${a1})`); c.fillStyle = g; c.fill(); }

/* ---------- sleeperBody: large curved torso. returns attachment points (follow the breath) ---------- */
function sleeperBody(c, pose) {
  const b = pose.breath || 0, sy = 1 + .02 * b, sx = 1 + .008 * b, PY = -480;
  const bp = (x, y) => [x * sx, PY + (y - PY) * sy];
  c.save(); c.translate(0, PY); c.scale(sx, sy); c.translate(0, -PY);
  c.beginPath();
  c.moveTo(-820, -990);
  c.bezierCurveTo(-800, -1170, -460, -1260, -100, -1300);
  c.bezierCurveTo(150, -1340, 430, -1395, 660, -1330);
  c.bezierCurveTo(840, -1280, 920, -1140, 905, -960);
  c.bezierCurveTo(895, -760, 830, -590, 650, -520);
  c.bezierCurveTo(430, -440, -100, -425, -400, -465);
  c.bezierCurveTo(-650, -500, -830, -640, -850, -800);
  c.bezierCurveTo(-860, -880, -840, -950, -820, -990); c.closePath();
  const sp = sprite('torso', -1000, -1450, 2000, 1100, .55, x => sleeperScales(x, -1000, -1450, 2000, 1100, 1101, {}));
  c.save(); fillTextured(c, sp, 0, 0, 0); c.restore();
  shade(c, -1400, -420, 0, .5);
  const bl = c.createRadialGradient(-100, -1100, 100, -100, -900, 900); bl.addColorStop(0, 'rgba(0,0,0,0)'); bl.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = bl; c.fill();   // body core is darker toward the limbs
  c.save(); c.clip(); sleeperRim(c, -1400, -1000, .55, 4.5); c.restore();
  c.restore();
  return { bp, path: () => 0 };
}

/* cold blue-grey rim light on the upper / right-facing edges (stroke the current path, clipped, with a fading gradient) */
function sleeperRim(c, yTop, yFade, a, lw, ang) {
  c.save(); const g = c.createLinearGradient(0, yTop, 0, yFade); g.addColorStop(0, PAL.rim + a + ')'); g.addColorStop(1, PAL.rim + '0)');
  c.strokeStyle = g; c.lineWidth = lw * 2; c.stroke(); c.restore();
}

/* ---------- sleeperEye: muted pale-green iris, vertical black pupil, deep socket, cold rim (canon eye, scaled s) ---------- */
function sleeperEye(c, x, y, s, open, look, panic, a) {
  const ew = 16.5 * s, eh = Math.max(.8 * s, 9.2 * s * open * (1 + .18 * panic)), tl = -.06, squint = (1 - .35 * look) * (1 - .55 * panic);
  c.save(); c.translate(x, y); c.globalAlpha = a;
  const sg = c.createRadialGradient(0, 2 * s, 2 * s, 0, 2 * s, (ew + 12 * s)); sg.addColorStop(0, '#0d0b0a'); sg.addColorStop(.7, '#151210'); sg.addColorStop(1, 'rgba(21,18,16,0)');
  c.fillStyle = sg; c.beginPath(); c.ellipse(0, 1.5 * s, ew + 9 * s, 14.5 * s, tl, 0, TAU); c.fill();                       // deep socket
  c.strokeStyle = 'rgba(168,202,214,0.34)'; c.lineWidth = 1.4 * s; c.beginPath(); c.ellipse(0, -s, ew + 8.5 * s, 14.2 * s, tl, Math.PI * 1.12, TAU - .12); c.stroke();
  if (open > .05) {
    c.save(); c.beginPath(); c.ellipse(0, 0, ew, eh, tl, 0, TAU); c.clip();
    c.fillStyle = PAL.eye; c.fillRect(-ew, -eh, ew * 2, eh * 2);
    const px = -look * 4.2 * s;
    c.fillStyle = '#050706'; c.beginPath(); c.ellipse(px, 0, Math.max(1.1 * s, 2.5 * s * squint), Math.max(1.4 * s, eh * .92), 0, 0, TAU); c.fill();   // vertical pupil
    c.fillStyle = 'rgba(226,244,232,.85)'; c.beginPath(); c.arc(px * .5 - 3.2 * s, -eh * .25, 1.8 * s, 0, TAU); c.fill();
    c.restore();
    c.globalCompositeOperation = 'lighter'; const gl = c.createRadialGradient(0, 0, s, 0, 0, 28 * s); gl.addColorStop(0, `rgba(176,218,194,${.34 * open})`); gl.addColorStop(1, 'rgba(176,218,194,0)');
    c.fillStyle = gl; c.beginPath(); c.arc(0, 0, 28 * s, 0, TAU); c.fill();
  }
  c.restore();
}

/* ---------- sleeperHead: thick short neck + broad heavy head. NO mouth, no teeth, no horns: heavy brow + jowl folds only ---------- */
function sleeperHead(c, pose, att) {
  const hl = pose.headLower || 0, ht = pose.headTurn === undefined ? .35 : pose.headTurn, dip = (pose.dip || 0);
  const P0 = att(640, -1090), a1 = .2 + .85 * hl + (pose.neckAdd || 0), len = 440 + 70 * hl;
  const P1 = [P0[0] + Math.cos(a1) * len, P0[1] + Math.sin(a1) * len + dip];
  const away = Math.max(0, -ht), a2 = .28 + .5 * a1 + .45 * hl - .22 * away + (pose.headPitch || 0);
  /* neck */
  const nk = dense([[P0[0] - 150, P0[1] + 60], [(P0[0] + P1[0]) / 2 - 20, (P0[1] + P1[1]) / 2 + 20], P1], [760, 700, 640], 8);
  c.save(); limbPath(c, nk);
  fillTextured(c, sprite('neck', -500, -500, 1100, 1000, .5, x => sleeperScales(x, -500, -500, 1100, 1000, 2202, {})), P0[0], P0[1], a1);
  shade(c, P0[1] - 380, P1[1] + 380, 0, .6); c.save(); c.clip(); sleeperRim(c, P0[1] - 380, P0[1] - 80, .45, 4); c.restore(); c.restore();
  /* head (local: origin at the neck end, +x along the face) */
  c.save(); c.translate(P1[0], P1[1]); c.rotate(a2); c.scale(1.25, 1.25); c.scale(lerp(1, .6, away) * lerp(1, .93, Math.max(0, ht)), 1);
  const hp = () => { c.beginPath(); c.moveTo(-260, -230); c.bezierCurveTo(-120, -330, 120, -345, 250, -270); c.bezierCurveTo(340, -222, 432, -172, 448, -90);
    c.bezierCurveTo(458, -20, 452, 60, 430, 130); c.bezierCurveTo(410, 250, 310, 330, 170, 350); c.bezierCurveTo(40, 385, -170, 380, -260, 290);
    c.bezierCurveTo(-322, 200, -332, -120, -260, -230); c.closePath(); };
  hp(); c.fillStyle = PAL.mid; c.fill();
  fillTextured(c, sprite('head', -400, -400, 900, 820, .8, x => sleeperScales(x, -400, -400, 900, 820, 3303, {})), 0, 0, 0);
  shade(c, -310, 330, 0, .4);
  c.save(); hp(); c.clip();
  /* heavy brow overhang + deep socket */
  const ex = 150, ey = -62, eyeA = 1 - ss(-.3, -.85, ht);
  c.fillStyle = 'rgba(3,4,5,.62)'; c.beginPath(); c.ellipse(ex, ey + 6, 124, 92, -.1, 0, TAU); c.fill();
  sleeperEye(c, ex, ey, 2.7, pose.eyeOpen === undefined ? 1 : pose.eyeOpen, pose.eyeLook || 0, pose.panic || 0, eyeA);
  c.fillStyle = "#1e1a17"; c.beginPath(); c.moveTo(ex - 160, ey - 14); c.bezierCurveTo(ex - 130, ey - 215, ex + 140, ey - 230, ex + 185, ey - 40);
  c.bezierCurveTo(ex + 120, ey - 50, ex - 95, ey - 56, ex - 160, ey - 14); c.closePath(); c.fill();                          // brow ridge
  c.strokeStyle = PAL.rim + '.42)'; c.lineWidth = 5; c.beginPath(); c.moveTo(ex - 140, ey - 62); c.bezierCurveTo(ex - 90, ey - 188, ex + 90, ey - 196, ex + 160, ey - 76); c.stroke();
  /* jowl + cheek folds: short drooping diagonal creases (never one long horizontal line) */
  /* heavy jowl mass: soft shadow volumes only (no stroked lines, so nothing reads as a mouth, jaw or gill) */
  for (const [jx, jy, jr] of [[-80, 230, 190], [120, 250, 150], [-230, 120, 140]]) { const jg = c.createRadialGradient(jx, jy, 10, jx, jy, jr); jg.addColorStop(0, 'rgba(2,3,4,.5)'); jg.addColorStop(1, 'rgba(2,3,4,0)'); c.fillStyle = jg; c.beginPath(); c.arc(jx, jy, jr, 0, TAU); c.fill(); }
  c.restore();
  hp(); c.save(); c.clip(); sleeperRim(c, -320, -120, .55, 4.5); c.restore();
  c.restore();
  return { P0, P1, a1, a2 };
}

/* ---------- sleeperLegs: 4 short thick weight-bearing legs, lateral-sequence walk, feet locked while planted ----------
   Foot position is a pure function of pose.gait (cycles), pose.D (stride length, px), pose.duty -> while a foot is planted it moves back exactly as the body moves forward.
   Order (near hind, near fore, far hind, far fore) = phase 0, .25, .5, .75: one leg in the air at a time in a slow walk. At gait = k/4 all four feet are planted. */
const LEG = [{ hx: -540, near: 1, off: 0 }, { hx: 580, near: 1, off: .25 }, { hx: -540, near: 0, off: .5 }, { hx: 580, near: 0, off: .75 }];
function legFoot(pose, i) {
  const L = LEG[i], duty = pose.duty === undefined ? .75 : pose.duty, D = pose.D || 600, ph = frac((pose.gait || 0) + L.off + .001), amp = duty * D / 2;
  let fx, lift = 0, planted = ph < duty;
  if (planted) fx = amp * (1 - 2 * ph / duty);
  else { const u = (ph - duty) / (1 - duty); fx = -amp + 2 * amp * sm5(0, 1, u); lift = Math.sin(Math.PI * u) * (pose.lift || 130); }
  return { fx, lift, planted, ph, stanceU: planted ? ph / duty : 0 };
}
function sleeperLegs(c, pose, T, far) {
  const out = [], spr = () => sprite('leg', -360, -300, 720, 1300, .5, x => sleeperScales(x, -360, -300, 720, 1300, 4404, { mul: .9 }));
  const seg = (P0, P1, w0, w1, dark, rimA) => {   // textured thick column segment, scales aligned to the segment
    const d = dense([P0, P1], [w0, w1], 4), rot = Math.atan2(P1[1] - P0[1], P1[0] - P0[0]) - Math.PI / 2;
    c.save(); limbPath(c, d); c.fillStyle = PAL.mid; c.fill(); fillTextured(c, spr(), P0[0], P0[1], rot); shade(c, Math.min(P0[1], P1[1]) - 60, 0, .05, .6);
    if (dark) { c.fillStyle = 'rgba(3,4,6,.5)'; c.fill(); } c.strokeStyle = 'rgba(2,3,4,.6)'; c.lineWidth = 9; c.stroke();
    c.save(); c.clip(); sleeperRim(c, Math.min(P0[1], P1[1]), Math.min(P0[1], P1[1]) + 360, rimA, 4); c.restore(); c.restore();
  };
  for (let i = 0; i < 4; i++) {
    const L = LEG[i]; if (!!L.near === !!far) continue;
    const f = legFoot(pose, i), H = T(L.hx, -700), sh = L.near ? 0 : 60, comp = f.planted ? 34 * Math.sin(Math.PI * f.stanceU) : 0;   // loaded leg flexes under the weight
    const hip = [H[0] + sh, H[1] + comp - (L.near ? 0 : 20)], A = [L.hx + f.fx + sh, -62 - f.lift];
    const a = 380, b = 310, dx = A[0] - hip[0], dy = A[1] - hip[1], dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl, d = Math.min(Math.max(dl, 150), a + b - 2);
    const px = (d * d + a * a - b * b) / (2 * d), hh = Math.sqrt(Math.max(0, a * a - px * px)), sg = L.hx > 0 ? -1 : 1;   // fore legs: elbow back; hind legs: knee forward
    const K = [hip[0] + ux * px + uy * hh * sg, hip[1] + uy * px - ux * hh * sg];
    seg(hip, K, 480, 420, !L.near, L.near ? .4 : .18);                        // thick upper segment
    seg(K, A, 400, 390, !L.near, L.near ? .35 : .15);                         // shorter thick lower segment
    c.save(); c.beginPath(); c.ellipse(K[0], K[1], 240, 215, 0, 0, TAU);       // elbow / knee mass
    c.save(); c.clip(); c.translate(K[0], K[1]); blit(c, spr()); c.restore(); c.fillStyle = 'rgba(2,3,4,.12)'; c.fill();
    if (!L.near) { c.fillStyle = 'rgba(3,4,6,.5)'; c.fill(); }
    c.strokeStyle = 'rgba(2,3,4,.55)'; c.lineWidth = 10; c.stroke(); c.strokeStyle = PAL.rim + (L.near ? .3 : .12) + ')'; c.lineWidth = 4; c.beginPath(); c.ellipse(K[0], K[1], 232, 207, 0, Math.PI * 1.15, TAU - .15); c.stroke(); c.restore();
    /* wide flat padded foot: broad slab with low toe mounds (no claws) */
    c.save(); c.translate(A[0] + 25, A[1] + 12); c.rotate(-.22 * Math.min(1, f.lift / 120) * (f.ph > .9 ? 1 : -.4));
    c.fillStyle = L.near ? '#1e1b18' : '#141210'; c.beginPath(); c.moveTo(-210, -52); c.lineTo(190, -52); c.quadraticCurveTo(260, -48, 262, 6); c.quadraticCurveTo(255, 54, 200, 56); c.lineTo(-190, 56); c.quadraticCurveTo(-260, 52, -250, -4); c.quadraticCurveTo(-245, -48, -210, -52); c.closePath(); c.fill();
    for (let k = 0; k < 3; k++) { c.fillStyle = k % 2 ? '#292521' : '#35302b'; c.beginPath(); c.ellipse(150 + k * 38, 6 - k * 4, 62, 44 - k * 4, 0, 0, TAU); c.fill(); }
    c.strokeStyle = PAL.rim + (L.near ? .28 : .12) + ')'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-205, -50); c.lineTo(188, -50); c.stroke(); c.restore();
    out.push({ i, x: A[0] + 25, planted: f.planted, lift: f.lift });
  }
  return out;
}

/* near-side shoulder / haunch masses over the torso (same torso texture, so no seam) — the legs emerge from under them */
function sleeperHaunches(c, pose, T) {
  const sp = SPR['torso@' + RS];
  for (const hx of [-540, 580]) {
    const p = T(hx, -700), f = legFoot(pose, hx < 0 ? 0 : 1), r = hx < 0 ? 330 : 310;
    c.save(); c.beginPath(); c.ellipse(p[0] + 10, p[1] + 10 + (f.planted ? 6 * Math.sin(Math.PI * f.stanceU) : 0), r, r * .9, hx < 0 ? .12 : -.1, 0, TAU);
    c.save(); c.clip(); blit(c, sp); const g = c.createRadialGradient(p[0] - 40, p[1] - 120, 40, p[0], p[1], r * 1.1); g.addColorStop(0, 'rgba(255,255,255,.03)'); g.addColorStop(.7, 'rgba(0,0,0,.06)'); g.addColorStop(1, 'rgba(2,3,4,.5)');
    c.fillStyle = g; c.fillRect(p[0] - r - 20, p[1] - r - 20, r * 2 + 40, r * 2 + 40); c.restore();
    c.strokeStyle = 'rgba(2,3,4,.5)'; c.lineWidth = 12; c.beginPath(); c.ellipse(p[0] + 10, p[1] + 10, r, r * .9, hx < 0 ? .12 : -.1, Math.PI * .1, Math.PI * .95); c.stroke();
    c.strokeStyle = PAL.rim + '.3)'; c.lineWidth = 4; c.beginPath(); c.ellipse(p[0] + 10, p[1] + 10, r - 4, r * .9 - 4, hx < 0 ? .12 : -.1, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    c.restore();
  }
}

/* ---------- sleeperTail: long heavy tapering tail as a delayed chain (each segment follows the one before it a little later) ----------
   Side view: pitch = droop, yaw = swing toward / away from the camera, projected (x shortens, the tail moves down the screen and grows a little as it comes toward us).
   pose.hist(dt) (optional) returns the pose dt seconds ago -> the sweep really is delayed along the chain. */
function tailPts(pose, T) {
  const N = 16, SEG = 74, base = T(-800, -950), P = [], Wd = []; let x = base[0], y = base[1], z = 0;
  for (let i = 0; i <= N; i++) {
    const k = i / N, hs = pose.hist ? pose.hist(i * .05) : pose, hs2 = pose.hist ? pose.hist(i * .05) : pose;
    const sway = .3 * Math.sin(TAU * ((pose.gait || 0) - i * .07)) * (.2 + .8 * k) * (pose.swayAmt === undefined ? 1 : pose.swayAmt);
    const yaw = sway + (hs.tailSweep || 0) * 1.55 * (.25 + .75 * k);
    const pitch = .12 + k * .5 - .1 * (hs2.panic || 0) * k - Math.abs(hs.tailSweep || 0) * .08 * k;
    const w = 100 + 400 * Math.pow(1 - k, 1.1);
    const ys = y + z * .32, zs = 1 + z / 9000;
    P.push([x, Math.min(ys, z * .32 - w * .42)]); Wd.push(w * zs);
    x -= SEG * Math.cos(pitch) * Math.cos(yaw); y += SEG * Math.sin(pitch); z += SEG * Math.cos(pitch) * Math.sin(yaw);
    if (y > -w * .42) y = lerp(y, -w * .42, .6);
  }
  return { P, Wd, zmean: P.length ? 0 : 0, zTip: z, base };
}
function sleeperTail(c, pose, T, tp) {
  const d = dense(tp.P, tp.Wd, 3); c.save(); limbPath(c, d); c.fillStyle = PAL.mid; c.fill();
  const rot = Math.atan2(tp.P[3][1] - tp.P[0][1], tp.P[3][0] - tp.P[0][0]);
  fillTextured(c, sprite('tail', -200, -500, 1500, 1500, .5, x => sleeperScales(x, -200, -500, 1500, 1500, 5505, {})), tp.P[0][0], tp.P[0][1], rot);
  shade(c, -950, 0, .15, .72); c.save(); c.clip(); sleeperRim(c, -1000, -300, .4, 4); c.restore();
  c.strokeStyle = 'rgba(2,3,4,.45)'; c.lineWidth = 8; c.stroke(); c.restore();
}

/* ---------- sleeperShadowAndRim: contact shadows on the ground (body, feet, tail) ---------- */
function sleeperShadowAndRim(c, pose, T, feet, tp) {
  c.save(); const gl = (x, y, rx, ry, a) => { c.save(); c.translate(x, y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(1,2,3,${a})`); g.addColorStop(1, 'rgba(1,2,3,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); };
  gl(-60, 20, 1700, 170, .75);
  for (let i = 0; i < tp.P.length; i += 2) gl(tp.P[i][0], tp.zTip * (i / tp.P.length) * .32 + 12, tp.Wd[i] * .85 + 60, 38 + tp.Wd[i] * .1, .45);
  for (const f of feet) gl(f.x, 10, 260, 46, f.planted ? .7 : .25);
  c.restore();
}

function drawSleeperFull(c, pose, t) {
  c.save(); c.translate(pose.x || 0, pose.y || 0); const sc = pose.scale || 1; c.scale(sc, sc);
  const bob = pose.bob || 0, pit = pose.pitch || 0, cs = Math.cos(pit), sn = Math.sin(pit);
  const T = (x, y) => { const dy = y + 700; return [x * cs - dy * sn, x * sn + dy * cs - 700 + bob]; };
  const tp = tailPts(pose, T), front = tp.zTip > 260;
  const feetProbe = [0, 1, 2, 3].map(i => { const f = legFoot(pose, i); return { x: LEG[i].hx + f.fx, planted: f.planted }; });
  if (!pose.noShadow) sleeperShadowAndRim(c, pose, T, feetProbe, tp);
  if (!front) sleeperTail(c, pose, T, tp);
  sleeperLegs(c, pose, T, true); const feet = sleeperLegs(c, pose, T, false);
  c.save(); c.translate(0, bob); c.translate(0, -700); c.rotate(pit); c.translate(0, 700);
  const b = sleeperBody(c, pose); const hd = sleeperHead(c, pose, b.bp); c.restore();
  if (front) sleeperTail(c, pose, T, tp);
  c.restore(); return { feet, head: hd };
}

window.SLP = { drawSleeperFull, legFoot, LEG, tailPts };
window.drawSleeperFull = drawSleeperFull;
})();
