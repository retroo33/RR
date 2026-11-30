/* NO WAY BUT UP EP.03 — S01 "ตีสองสี่สิบ" (20.0 s) — silent picture, embedded subtitle.
   Shots (scene seconds): 0 / 4 / 9 / 14 / 17 / 20.  Inner-voice sub "อีกนิดเดียว" 10.0–12.27 (#FF9A7A, EP.02 caption style).  Notification SFX at 14.0 is in the mix, not here.
   Model: v7 sitChair (seated, small motion) on the office-chair prop; set = office.js. */
const DUR = 20.0, SHOTS = [0, 4, 9, 14, 17, 20];
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
setShirt();
const CHAIR = NWBU_PROPS.chairOffice({ fw: 1, seatH: 80, color: '#3a4558', variant: 'mesh' }), CX = 560, HX = CX + CHAIR.anchors.hip[0] * SC;
/* scene-level hand preset (module untouched): fingers bend DOWN onto the keys (negative curl = clockwise for a right-pointing hand), no spread */
N7.HK.mouseH = { c1: [-.2, -.26, -.32, -.4], c2: [-.3, -.34, -.4, -.5], th: .3, tc: .15, sp: 0 };
N7.HK.keys = { c1: [-.38, -.44, -.5, -.56], c2: [-.4, -.46, -.52, -.58], th: .35, tc: .15, sp: 0 };
const E = N7.EXPR, em = (a, b, k) => N7.exprMix(E[a] || a, E[b] || b, k);
const LIGHT = { x: 960, y: 1050, r: 760, a: .5 };

/* seated pose: hands on laptop keys (IK to world points).  o: typ (0..1 finger tapping), tr (tremor amp, units), lean, E */
function seated(o) {
  o = o || {}; const t = o.t || 0, st = Object.assign(P7.pose('sitChair', { hipH: CHAIR.hipH }), { lean: o.lean === undefined ? .2 : o.lean, headTilt: o.headTilt === undefined ? .1 : o.headTilt, headDrop: o.headDrop === undefined ? 3 : o.headDrop, dir: o.dir === undefined ? .55 : o.dir, E: o.E || 'exhausted', handN: 'keys', handF: 'keys', elbowPrefN: V(0, 1), elbowPrefF: V(0, 1) });
  const ty = o.typ ? Math.sin(t * 42) * 2.4 * o.typ : 0, tx = o.typ ? Math.sin(t * 29 + 1) * 3 * o.typ : 0, tr = o.tr || 0, nx = o.nx === undefined ? 688 : o.nx, ny = o.ny === undefined ? 1194 : o.ny;
  P7.holdAt(st, HX, FY, SC, 'N', nx + tx + trem(tr * SC, t, 37), ny + ty + trem(tr * SC, t, 43));
  P7.holdAt(st, HX, FY, SC, 'F', nx + 52 - tx + trem(tr * SC, t, 41), ny - 10 - ty * .6 + trem(tr * SC, t, 47));
  st.wrAN = o.wrN === undefined ? -20 : o.wrN; st.wrAF = o.wrF === undefined ? -20 : o.wrF;
  if (o.mouse) { st.handN = 'mouse'; }
  return st;
}
const natLit = (c, st, extra) => drawLit(c, g => nat(g, 7, HX, FY, SC, st), Object.assign({ light: LIGHT, rim: { x0: HX - 260, x1: HX + 60, a: .28 } }, extra));

/* full set, back to front. items(c) draws things between desk and person (default: items on desk) */
function stage(c, st, o) {
  o = o || {}; const t = o.t || 0;
  officeBG().draw(c);
  wallClock(c, 905, 470, 82, 0 + (o.clockT || 0));
  contactShadow(c, 1000, FY + 20, 420, .35);
  deskBack(c);
  CHAIR.draw(c, CX, FY, SC, 'back');
  // desk items (back row, far side), laptop, near items
  papers(c, 1010, 1160, 1.15); noodleCup(c, 1160, 1162, 1.05); cup(c, 1110, 1164, .9, { stain: 1 }); cup(c, 600, 1210, .95, { col: '#d9d3c4', stain: 1 });
  laptop(c, { t, screen: o.screen });
  c.save(); c.fillStyle = '#2a313c'; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.ellipse(800, 1213, 22, 10, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(160,200,255,.25)'; c.beginPath(); c.ellipse(794, 1210, 11, 3.6, 0, 0, TAU); c.fill(); c.restore();   // mouse
  // pens + sticky note near the laptop
  c.save(); c.strokeStyle = '#2a6aa8'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(930, 1200); c.lineTo(1000, 1190); c.stroke(); c.strokeStyle = '#b8402f'; c.beginPath(); c.moveTo(924, 1210); c.lineTo(992, 1204); c.stroke(); c.restore();
  contactShadow(c, HX + 30, FY + 8, 260, .45);
  natLit(c, st, o.lit);
}

/* ================= shot 1 (A, 4 s): close-up keys — sweat drop falls (slow), fingers tremble, then freeze ================= */
function shot1(c, u) {
  const z = 4.4 * (1 + .06 * ss(0, 4, u)), freeze = u > 2.75, tr = freeze ? 0 : .5 + 1.5 * ss(.8, 2.7, u) * (u > .8 ? 1 : 0), typ = 1 - ss(.45, 1.0, u);
  const kick = u > 2.7 && u < 2.9 ? Math.sin((u - 2.7) / .2 * Math.PI) : 0;
  const st = seated({ t: u, typ, tr: freeze ? 0 : tr, ny: 1188 - 5 * kick, E: 'exhausted' });
  window.HEADPOS = joint(st, 'head', HX, FY, SC); c.save(); camera(c, 818, 1192, z); stage(c, st, { t: u });
  // sweat drop: forms off-frame, falls slowly (ease-in), splashes at 2.7 s
  const ix = 806, iy = 1196, fall = ss(.3, 2.7, u), dy = lerp(860, iy - 6, fall * fall * (3 - 2 * fall) * .0 + Math.pow((u - .3) / 2.4, 2));
  if (u > .3 && u < 2.7) { const st2 = 1 + 2.2 * Math.min(1, (u - .3) / 2.4); c.save(); c.translate(ix, Math.min(dy, iy - 6)); c.scale(1, st2 * .62 + .5); c.fillStyle = 'rgba(190,225,246,.95)'; c.strokeStyle = 'rgba(30,50,80,.8)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -12); c.quadraticCurveTo(7.5, -1, 0, 5); c.quadraticCurveTo(-7.5, -1, 0, -12); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-2.2, -2, 1.5, 2.6, 0, 0, TAU); c.fill(); c.restore(); }
  if (u >= 2.7) { const a = u - 2.7; for (let k = 0; k < 2; k++) { const r = Math.max(0, a - k * .12) * 40; c.strokeStyle = `rgba(200,230,250,${Math.max(0, .6 - a * .5 - k * .15)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(ix, iy, 6 + r, 2.4 + r * .32, 0, 0, TAU); c.stroke(); }
    c.fillStyle = 'rgba(170,215,242,.85)'; c.strokeStyle = 'rgba(30,50,80,.7)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(ix, iy, 6.5, 2.6, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(ix - 2, iy - .8, 2, .8, 0, 0, TAU); c.fill(); }
  c.restore(); vignette(c, .5);
}


/* ---------- shared bits for the face shots ---------- */
const FACE_CAM = (c, z) => camera(c, 740, 1060, z);
const sweatE = (a, b, k) => Object.assign({}, N7.exprMix(E[a], E[b], k), { sweat: 1 });
function blurScreen(amp, ph) { return (g, t) => { g.save(); g.filter = `blur(${2 + amp * 3}px)`; screenDoc(g, t); g.globalAlpha = .6; g.translate(amp * 10 * Math.sin(ph), amp * 5 * Math.cos(ph * .7)); screenDoc(g, t); g.restore(); }; }
const faceStage = (c, u, z, st, o) => { c.save(); FACE_CAM(c, z); stage(c, st, o); c.restore(); };

/* ================= shot 2 (B, 5 s): looks up, blurred doubled text on screen, pale + sweat, eyes wide then still ================= */
function shot2(c, u) {
  const z = 2.3 * (1 + .06 * ss(0, 5, u)), up = ss(.7, 1.7, u), wide = ss(1.2, 2.2, u), breath = Math.sin(TAU * u / 3.2) * .5;
  const st = seated({ t: u, typ: 0, tr: .25 * (1 - ss(2.5, 3.5, u)), lean: lerp(.2, .06, up), headTilt: lerp(.1, -.03, up), headDrop: lerp(3, -1, up) + breath * .5, dir: lerp(.55, .75, up), E: sweatE('exhausted', 'shock', wide) });
  faceStage(c, u, z, st, { t: u, screen: blurScreen(ss(1.0, 2.2, u) * .9 + .1, u * 2.4) }); vignette(c, .45);
}

/* ================= shot 3 (B, 5 s): wipes forehead with the sleeve, turns back to the screen and keeps typing; inner voice 1.0–3.27 ================= */
function shot3(c, u) {
  const z = 2.3 * (1.06 - .06 * ss(0, 5, u) * 0) * (1 + .06 * ss(0, 5, u)), wipe = ss(.15, .6, u) * (1 - ss(1.45, 1.85, u)), sw = Math.sin(TAU * 1.3 * (u - .4));
  const back = ss(1.6, 2.5, u), base = { t: u, lean: lerp(.06, .22, back), headTilt: lerp(-.03, .1, back), headDrop: lerp(-1, 3, back), dir: lerp(.75, .55, back), E: sweatE('exhausted', 'resolute', .65 + .2 * (1 - back)) };
  const st = seated(Object.assign({ typ: ss(2.3, 2.9, u), tr: 0 }, base));
  if (wipe > 0.001) { const h = joint(st, 'head', HX, FY, SC), hx = h[0] + 14 + 20 * sw * wipe, hy = h[1] - 50 + 3 * Math.cos(TAU * 1.3 * (u - .4)); const keyN = st.hNs.slice(), tgt = N7.rig(st); P7.holdAt(st, HX, FY, SC, 'N', lerp(688, hx, wipe), lerp(1194, hy, wipe)); st.handN = 'mouseH'; st.wrAN = lerp(-20, -5, wipe); st.elbowPrefN = V(-1, lerp(1, -.25, wipe)); }
  faceStage(c, u, z, st, { t: u, screen: blurScreen(.5 * (1 - ss(.2, 1.8, u)), u * 2) }); vignette(c, .45);
}

/* ================= shot 4 (B, 3 s): cut to screen — boss chat pops in (0–1.5) — cut back, he swallows ================= */
function chatScreen(c, u) {
  const z = 1 + .06 * ss(0, 1.5, u); c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2);
  c.fillStyle = '#e6ecf4'; c.fillRect(0, 0, W, H); c.fillStyle = '#2b4b82'; c.fillRect(0, 0, W, 210); c.fillStyle = '#c9d5e6'; c.beginPath(); c.arc(130, 120, 52, 0, TAU); c.fill(); c.fillStyle = '#6c7f9c'; c.beginPath(); c.arc(130, 106, 20, 0, TAU); c.fill(); c.beginPath(); c.ellipse(130, 168, 34, 22, 0, Math.PI, 0); c.fill();
  c.fillStyle = '#fff'; c.font = `800 52px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('หัวหน้า', 210, 122);
  // older bubbles (pale blocks, no readable text)
  const old = (x, y, w, h, r, col) => { c.fillStyle = col; rr(c, x, y, w, h, 40); c.fill(); c.fillStyle = 'rgba(70,86,112,.28)'; for (let k = 0; k < Math.round(h / 54); k++) { rr(c, x + 40, y + 36 + k * 48, w - 100 - k * 40, 16, 8); c.fill(); } };
  old(60, 330, 560, 150, 0, '#ffffff'); old(420, 530, 600, 150, 0, '#cfe3ff'); old(60, 740, 480, 150, 0, '#ffffff');
  // new bubble pops in at 0.3 s with a small overshoot
  const k = ss(.3, .55, u), pop = k * (1 + .08 * Math.sin(k * Math.PI)), by = 1010; c.save(); c.translate(80, by + 130); c.scale(pop, pop); c.translate(-80, -(by + 130));
  c.fillStyle = '#ffffff'; c.shadowColor = 'rgba(30,50,90,.25)'; c.shadowBlur = 24; rr(c, 60, by, 900, 260, 52); c.fill(); c.shadowBlur = 0; c.strokeStyle = 'rgba(43,75,130,.5)'; c.lineWidth = 4; c.stroke();
  c.fillStyle = '#1b2538'; c.font = `800 86px ${FONT}`; c.textAlign = 'left'; c.fillText('พรุ่งนี้เช้าต้องส่ง', 120, by + 125); c.restore();
  c.fillStyle = 'rgba(43,75,130,.75)'; c.font = `600 34px ${FONT}`; c.fillText('02:40', 70, by + 330);
  c.fillStyle = '#e24a3b'; c.beginPath(); c.arc(940, 150, 20 * ss(.3, .45, u), 0, TAU); c.fill();   // unread dot
  c.fillStyle = '#c8d3e3'; rr(c, 60, 1500, 960, 120, 60); c.fill();                                   // empty reply field
  c.restore();
  const g = c.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,18,40,.55)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function shot4(c, u) {
  if (u < 1.5) { chatScreen(c, u); return; }
  const v = u - 1.5, z = 2.3 * 1.06 * (1 + .03 * ss(0, 1.5, v)), g = ss(.35, .55, v) * (1 - ss(.55, .85, v)), g2 = ss(.95, 1.1, v) * (1 - ss(1.1, 1.4, v));
  const st = seated({ t: v, typ: 0, tr: .3, lean: .06 + .03 * g, headTilt: -.03 + .06 * g, headDrop: -1 + 3.2 * g + 1.6 * g2, dir: .75, E: sweatE('shock', 'exhausted', .25 + .1 * g) });
  faceStage(c, u, z, st, { t: v, screen: blurScreen(.7, v * 2) }); vignette(c, .45);
}

/* ================= shot 5 (C, 3 s): wall clock 02:40, tilt down to the hand trembling on the mouse ================= */
function shot5(c, u) {
  const k = ss(.7, 2.5, u), z = 2.5 * (1 + .06 * ss(0, 3, u)), fx = lerp(905, 770, k), fy = lerp(470, 1120, k);
  const st = seated({ t: u, typ: 0, tr: .9, nx: 796, ny: 1206, lean: .22, headTilt: .1, headDrop: 3, dir: .55, E: 'exhausted' }); st.handN = 'mouseH'; st.wrAN = -14;
  c.save(); camera(c, fx, fy, z); stage(c, st, { t: u, clockT: 22 + u }); c.restore(); vignette(c, .45);
}

const FN = [shot1, shot2, shot3, shot4, shot5];
window.DUR = DUR;
window.renderAt = t => { t = clamp(t, 0, DUR - 1e-4); if (window.DBGCAM) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.save(); camera(ctx, ...window.DBGCAM); stage(ctx, seated({ t, typ: 0 }), { t }); ctx.restore(); return; } let i = 0; while (i < 4 && t >= SHOTS[i + 1]) i++; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); FN[i](ctx, t - SHOTS[i]); drawSub(ctx, 'อีกนิดเดียว', SUBCOL.inner, t, 10.0, 12.27); window.S01_SHOT = i + 1; };
