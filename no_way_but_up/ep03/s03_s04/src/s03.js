/* NO WAY BUT UP EP.03 — S03 "เพดานสีขาว" (30.0 s). Silent picture, embedded subtitles (drawSub, EP.02 style, no labels).
   Shots (scene s): 0 / 5 / 10 / 15 / 21 / 25.  Subs: inner "… ที่ไหน" 6.5–7.81 · nurse 16.0–19.47 · phone buzz 25.0. */
const DUR = 30.0, SHOTS = [0, 5, 10, 15, 21, 25, 30];
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
setGown();
const V = (x, y) => [x, y];


const LOOK_UP = [1, 0];
/* common lying state: u-time driven expression bits */
function lieSt(o) { return Object.assign({}, o); }
function bedFrame(c, bo, z, hx, hy, night, t, ivon) { const st = Object.assign(P7.pose('lieBed', { side: -1, recline: bo.rc }), bo.st); c.save(); frameHead(c, st, BX, BY - 118 * BSC, BSC, z, hx, hy); const r = stageRoom(c, night, t, bo); c.restore(); return r; }

/* ---------- shot 1 (B, 5 s): stretcher POV, hospital ceiling sliding past ---------- */
function ceilingPOV(c, u) {
  const VX = 540, VY = 330, f = 640, hc = 1, SP = 1.05, SPC = 2;   // light panels every 2 units at 1.05 u/s = 0.52 Hz
  const P = (X, Z) => [VX + f * X / Z, VY + f * hc / Z];
  let gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#cfd8de'); gr.addColorStop(1, '#dde5ea'); c.fillStyle = gr; c.fillRect(-60, -60, W + 120, H + 120);
  // corridor walls far (dark) near the vanishing point
  c.fillStyle = '#a7b4bb'; c.beginPath(); c.moveTo(-60, -60); c.lineTo(W + 60, -60); c.lineTo(W + 60, VY + 300); c.lineTo(VX + 150, VY + 40); c.lineTo(VX - 150, VY + 40); c.lineTo(-60, VY + 300); c.closePath(); c.fill();
  c.fillStyle = '#8795a0'; c.fillRect(VX - 150, VY - 40, 300, 90);   // far end glow door
  gr = c.createRadialGradient(VX, VY + 20, 5, VX, VY + 20, 200); gr.addColorStop(0, 'rgba(255,255,245,.9)'); gr.addColorStop(1, 'rgba(255,255,245,0)'); c.fillStyle = gr; c.fillRect(VX - 220, VY - 190, 440, 420);
  const s = (u * SP) % SPC;
  for (let ix = -4; ix < 4; ix++) for (let iz = 0; iz < 40; iz++) { const Z0 = iz * .6 - (u * SP) % .6; if (Z0 < .3) continue; const a = P(ix * .6, Z0), b = P(ix * .6 + .6, Z0), d = P(ix * .6 + .6, Z0 + .6), e = P(ix * .6, Z0 + .6); c.fillStyle = `rgba(${150 + hash(ix * 13 + iz) * 40|0},170,185,${.05 + .05 * hash(ix + iz * 7)})`; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.fill(); }   // per-tile tone
  // tile grid (acoustic tiles 0.6 x 0.6)
  c.strokeStyle = 'rgba(70,86,98,.28)'; c.lineWidth = 2;
  for (let k = -3; k <= 3; k++) { const a = P(k * .6, 40), b = P(k * .6, .32); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
  for (let z = 0; z < 60; z++) { const Z = z * .6 - (u * SP) % .6 + .0; if (Z < .32) continue; const a = P(-3, Z), b = P(3, Z); c.lineWidth = Math.max(1, 2.5 * 1.2 / Z); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
  // duct beams (shadow) halfway between panels, and light panels
  for (let k = -1; k < 18; k++) {
    const Zb = k * SPC + SPC / 2 + .2 - s, zb0 = Math.max(.34, Zb), zb1 = Zb + .4; if (zb1 > zb0) { const a = P(-3, zb0), b = P(3, zb0), d = P(3, zb1), e = P(-3, zb1); c.fillStyle = 'rgba(120,138,150,.28)'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath(); c.fill(); }
    const Zp = k * SPC + .6 - s, zp0 = Math.max(.34, Zp), zp1 = Zp + 1.2; if (zp1 > zp0) for (const X0 of [-.95, .35]) {
      const a = P(X0, zp0), b = P(X0 + .6, zp0), d = P(X0 + .6, zp1), e = P(X0, zp1); const g2 = c.createLinearGradient(0, d[1], 0, a[1]); g2.addColorStop(0, '#eaf1f6'); g2.addColorStop(1, '#dde7ee');
      c.fillStyle = g2; c.strokeStyle = '#8d9aa4'; c.lineWidth = Math.max(2, 5 / Math.max(zp0, .6)); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath(); c.fill(); c.stroke();
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(190,225,255,.03)'; c.fill(); c.restore(); }
  }
  // sprinkler heads / smoke detector (small discs on the ceiling)
  for (let k = 0; k < 14; k++) { const Z = k * 1.5 + .75 - (u * SP) % 21 + 21; const Zm = ((Z % 21) + 21) % 21 + .4, p = P(k % 2 ? 1.5 : -1.5, Zm); const r = 26 / Zm; c.fillStyle = '#9fb0bb'; c.beginPath(); c.arc(p[0], p[1], r, 0, TAU); c.fill(); c.strokeStyle = '#6f7f8b'; c.lineWidth = Math.max(1, r * .2); c.stroke(); }
}
function shot1(c, u) {
  const z = 1 + .07 * ss(0, 5, u), sx = 7 * Math.sin(u * 1.1), sy = 5 * Math.sin(u * .8 + 1);
  c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2 + sx, -H / 2 + sy); ceilingPOV(c, u); c.restore();
  // stretcher: blanket edge + rails at the bottom, bobbing with the wheels
  const bob = 5 * Math.sin(u * 7) + 3 * Math.sin(u * 3.1);
  c.save(); c.translate(0, bob);
  const bg = c.createLinearGradient(0, 1700, 0, 1960); bg.addColorStop(0, '#d8e8f2'); bg.addColorStop(1, '#b3cbdb'); c.fillStyle = bg; c.strokeStyle = '#1c2232'; c.lineWidth = 6; c.beginPath(); c.moveTo(-40, 1860); c.bezierCurveTo(200, 1790, 380, 1770, 540, 1790); c.bezierCurveTo(720, 1770, 900, 1790, 1120, 1860); c.lineTo(1120, 2000); c.lineTo(-40, 2000); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(70,100,125,.5)'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(160 + i * 240, 1880); c.quadraticCurveTo(190 + i * 240, 1910, 150 + i * 250, 1960); c.stroke(); }
  c.restore(); vignette(c, .55);
}

/* ---------- shot 2 (A, 5 s): eyes open, staring at the ceiling ---------- */
function lieA(u, o2) { o2 = o2 || {}; return Object.assign({ rc: .12, st: {} }, o2); }
function shot2(c, u) {
  const z = 2.3 * (1 + .06 * ss(0, 5, u)), op = ss(.5, 1.5, u), br = .5 - .5 * Math.cos(TAU * u / 4.2);
  const E = Object.assign({}, N7.EXPR.sadStill, { look: LOOK_UP, lid: [.34 - .12 * op, 0] });
  const blink = (1 - op) * .95 + (u > 3.2 && u < 3.5 ? .85 * Math.sin((u - 3.2) / .3 * Math.PI) : 0);
  const bo = lieA(u, { st: { E, blink, headTilt: -.04 + .012 * br, hipH: 30 + .8 * br } });
  bedFrame(c, bo, z, .55, .42, 0, u); lightOverlay(c, 0); vignette(c, .5);
}
/* ---------- shot 3 (B, 5 s): sees the IV on his arm, deep breath, turns his face away ---------- */
function shot3(c, u) {
  const z = 1.9 * (1 + .06 * ss(0, 5, u)), br = ss(1.2, 2.8, u) - ss(3.0, 3.8, u), turn = ss(3.2, 4.4, u);
  const E = Object.assign({}, N7.EXPR.sadStill, { look: LOOK_UP, lid: [.3, 0] }); E.look = [lerp(.55, .9, ss(1, 1.6, u)), lerp(.55, 0, ss(1.6, 3, u))];
  const st = { E, dir: lerp(.95, -.75, turn), headTilt: -.04 + .06 * br + .08 * turn, hipH: 30 + 1.6 * br, blink: u > 2.7 && u < 3.0 ? .8 : 0 };
  c.save(); camera(c, 440, 1300, z); const bo = lieA(u, { rc: .18, st }); stageRoom(c, 0, u, bo); curtain(c, 0); c.restore(); lightOverlay(c, 0); vignette(c, .5);
}

/* ---------- supporting-cast bits (hand / torso only, no face) ---------- */
function nurseHand(c, x, y, o) {   // forearm in a mint sleeve + a hand lying on the paper edge, pointing LEFT. (x,y) = fingertips
  o = o || {}; const SK = '#e2b58f', SKS = '#c99873', OL = '#1c2232', ang = o.ang || 0; c.save(); c.translate(x, y); c.rotate(ang); c.lineJoin = c.lineCap = 'round';
  const fin = [[0, -52, 96], [-8, -24, 108], [-4, 6, 100], [10, 34, 84]];   // [tipX-offset, y, len]
  c.strokeStyle = OL; for (const [dx, fy, L] of fin) { c.lineWidth = 36; c.beginPath(); c.moveTo(dx, fy); c.lineTo(dx + L, fy + 4); c.stroke(); }
  c.strokeStyle = SK; for (const [dx, fy, L] of fin) { c.lineWidth = 30; c.beginPath(); c.moveTo(dx, fy); c.lineTo(dx + L, fy + 4); c.stroke(); }
  c.fillStyle = SK; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.roundRect(80, -84, 190, 150, 36); c.fill(); c.stroke();
  c.fillStyle = SKS; c.beginPath(); c.ellipse(210, 20, 40, 18, .1, 0, TAU); c.fill();
  c.strokeStyle = SK; c.lineWidth = 34; c.beginPath(); c.moveTo(70, 70); c.lineTo(130, 118); c.stroke();   // thumb
  c.fillStyle = '#cfe9e4'; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(250, -92); c.lineTo(900, -150); c.lineTo(900, 120); c.lineTo(250, 80); c.closePath(); c.fill(); c.stroke();   // sleeve
  c.strokeStyle = 'rgba(70,120,115,.5)'; c.lineWidth = 4; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(340 + k * 90, -92 - k * 8); c.quadraticCurveTo(350 + k * 90, -10, 335 + k * 90, 82 - k * 2); c.stroke(); }
  c.fillStyle = '#b6d6d0'; c.fillRect(250, -92, 22, 172); c.strokeRect(250, -92, 22, 172); c.restore();
}
function paperSheet(c, x, y, w, h, rot) {   // billing summary sheet (screen px). Big readable text.
  c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(rot || 0); c.translate(-w / 2, -h / 2);
  c.shadowColor = 'rgba(30,22,10,.35)'; c.shadowBlur = 40; c.shadowOffsetY = 14; c.fillStyle = '#fbfaf5'; c.fillRect(0, 0, w, h); c.shadowColor = 'transparent';
  c.strokeStyle = 'rgba(40,40,30,.25)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); c.fillStyle = '#1b2538'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 72px ${FONT}`; c.fillText('ใบสรุปค่ารักษา', w / 2, 96);
  c.fillStyle = '#1b2538'; c.fillRect(60, 160, w - 120, 4);
  for (let i = 0; i < 6; i++) { const yy = 230 + i * 74; c.fillStyle = 'rgba(70,86,112,.30)'; rr(c, 70, yy, 250 + hash(i) * 120, 22, 11); c.fill(); rr(c, w - 70 - 130 - hash(i + 3) * 40, yy, 130 + hash(i + 3) * 40, 22, 11); c.fill(); }
  c.strokeStyle = 'rgba(27,37,56,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(60, 700); c.lineTo(w - 60, 700); c.stroke();
  c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = '#1b2538'; c.font = `800 60px ${FONT}`; c.fillText('รวม', 56, 830); c.fillStyle = '#b3242c'; c.font = `900 138px ${FONT}`; c.fillText('38,420', 190, 838); const nw = c.measureText('38,420').width; c.fillStyle = '#1b2538'; c.font = `800 60px ${FONT}`; c.fillText('บาท', 190 + nw + 20, 830);
  c.strokeStyle = '#b3242c'; c.lineWidth = 4; c.beginPath(); c.moveTo(190, 870); c.lineTo(190 + nw, 870); c.stroke(); c.beginPath(); c.moveTo(190, 880); c.lineTo(190 + nw, 880); c.stroke(); c.restore();
}
/* ---------- shot 4 (B, 6 s): nurse puts the bill on the table; he stares at the number ---------- */
function shot4(c, u) {
  const sub = () => drawSub(c, 'พักก่อนนะคะ หมอบอกห้ามทำงาน', SUBCOL.nurse, u + 15, 16.0, 19.47);
  if (u < 2.6) {
    c.fillStyle = '#c9bb9f'; c.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${90 + hash(i) * 30|0},70,40,${.05 + .06 * hash(i + 3)})`; c.fillRect(hash(i * 2) * W, hash(i * 5) * H, 120 + hash(i) * 200, 2 + hash(i + 1) * 3); }   // laminate grain
    const k = 1 - Math.pow(1 - ss(0, 1.1, u), 3), px = lerp(1250, 110, k), py = 250, w = 840, h = 960, rel = ss(1.0, 1.5, u), out = ss(1.5, 2.4, u), hx = px + w - 40 + out * 900;
    paperSheet(c, px + 0, py, w, h, lerp(.05, -.015, k)); nurseHand(c, hx - 100 + 70 * (1 - rel), py + 620 + 30 * rel, { ang: .04 }); c.save(); c.globalAlpha = .0; c.restore();
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,.05)'); g.addColorStop(1, 'rgba(10,20,30,.18)'); c.fillStyle = g; c.fillRect(0, 0, W, H); vignette(c, .4); sub(); return;
  }
  const v = u - 2.6, z = 1.15 * (1 + .06 * ss(0, 3.4, v));
  const E = Object.assign({}, N7.EXPR.sadStill, { look: [.4, -.6], lid: [.26, 0] }); const st = { E, dir: .95, headTilt: -.02 + .015 * Math.sin(v * 1.2) };
  c.save(); camera(c, 590, 1400, z); const bo = lieA(u, { rc: .2, st }); roomLayer(0).draw(c); table(c, 840, 1520, 0); tableTop(c, 840, 1190);
  c.save(); c.translate(930, 1190); c.rotate(-.06); c.fillStyle = '#fbfaf5'; c.strokeStyle = '#1c2232'; c.lineWidth = 2; c.fillRect(-46, -5, 120, 5); c.restore();
  personSil(c, 1060, 1520, 640, { kind: 'nurse', col: '#35575c' }); monitorLive(c, u, 0); bedScene(c, bo); curtain(c, 0); c.restore(); lightOverlay(c, 0); vignette(c, .5); sub();
}

/* ---------- shot 5 (A, 4 s): extreme close-up of the eye, the number mirrored in it, eye reddens ---------- */
const EYEO = [[3.9, 2.4], [8.5, -16.4]];   // eye centres vs head joint, in module units (screen axes), lying pose — calibrated on frames
function eyeShot(c, u, st0) {}
function shot5(c, u) {
  const z = 10.5 * (1 + .07 * ss(0, 4, u)), red = ss(.6, 3.6, u), pulse = ss(.5, 1.2, u);
  const E = Object.assign({}, N7.EXPR.betrayed, { look: [.55, .1], lid: [.2, .05], pale: .3 }); const st = { E, dir: .95, headTilt: -.02 + .01 * Math.sin(u * 1.1), blink: u > 2.9 && u < 3.15 ? .6 * Math.sin((u - 2.9) / .25 * Math.PI) : 0 };
  const bo = lieA(u, { rc: .2, st }), full = Object.assign(P7.pose('lieBed', { side: -1, recline: bo.rc }), st);
  c.save(); { const h0 = headW(full, BX, BY - 118 * BSC, BSC); camera(c, h0[0] + 12.4, h0[1] - 14 + .06 * H / z, z); } roomLayer(0).draw(c); bedScene(c, bo);
  const h = headW(full, BX, BY - 118 * BSC, BSC);
  if (window.DBGEYE) { c.fillStyle = '#0f0'; c.beginPath(); c.arc(h[0], h[1], 3, 0, TAU); c.fill(); }
  for (const [ex, ey] of EYEO) {
    const px = h[0] + ex * BSC, py = h[1] + ey * BSC; c.save(); c.beginPath(); c.ellipse(px, py, 6.2 * BSC, 5.6 * BSC, -.5, 0, TAU); c.clip();   // clip = eye opening (reflection/redness only inside the eye)
    c.globalAlpha = .16 + .5 * red; c.fillStyle = 'rgba(205,60,64,.35)'; c.fillRect(px - 20 * BSC, py - 20 * BSC, 40 * BSC, 40 * BSC);
    c.globalAlpha = .85 * pulse; c.fillStyle = '#f4f8ff'; c.font = `800 ${3.7}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('38,420', px, py + .3); c.restore();
  }
  c.restore(); lightOverlay(c, 0); vignette(c, .55);
}

/* ---------- shot 6 (B, 5 s): bedside phone buzzes — cut to the screen first, then the phone on the table ---------- */
function callScreen(g, w, h, t) {   // incoming call, boss name only (no other text); ring halo pulses slowly (0.4 Hz, soft)
  let gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1b2740'); gr.addColorStop(1, '#0d1220'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h * .3, p = .5 - .5 * Math.cos(TAU * .4 * t);
  for (let i = 0; i < 3; i++) { g.strokeStyle = `rgba(150,180,255,${.16 - i * .04 + .04 * p})`; g.lineWidth = w * .008; g.beginPath(); g.arc(cx, cy, w * (.2 + i * .07 + .01 * p), 0, TAU); g.stroke(); }
  g.fillStyle = '#7e8fb8'; g.beginPath(); g.arc(cx, cy, w * .17, 0, TAU); g.fill(); g.fillStyle = '#c8d3ee'; g.beginPath(); g.arc(cx, cy - w * .04, w * .06, 0, TAU); g.fill(); g.beginPath(); g.ellipse(cx, cy + w * .13, w * .11, w * .075, 0, Math.PI, 0); g.fill();
  g.fillStyle = '#ffffff'; g.font = `800 ${w * .15}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('หัวหน้า', cx, h * .5);
  for (const [sx, col] of [[.26, '#e5483b'], [.74, '#3fcf6a']]) { g.fillStyle = col; g.beginPath(); g.arc(w * sx, h * .82, w * .105, 0, TAU); g.fill(); g.save(); g.translate(w * sx, h * .82 + (sx < .5 ? -w * .012 : w * .012)); if (sx < .5) g.rotate(Math.PI); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = w * .034; g.lineCap = 'round'; g.beginPath(); g.arc(0, -w * .02, w * .052, .12 * Math.PI, .88 * Math.PI); g.stroke(); for (const sd of [-1, 1]) { g.save(); g.translate(sd * w * .05, -w * .004); g.rotate(sd * .35); g.beginPath(); g.roundRect(-w * .016, -w * .03, w * .032, w * .045, w * .008); g.fill(); g.restore(); } g.restore(); }
}
function buzz(u) { const on = ((u * 1.6) % 1) < .62 ? 1 : 0; return on ? [Math.sin(u * 95) * 1, Math.sin(u * 83 + 1)] : [0, 0]; }
function shot6(c, u) {
  const b = buzz(u);
  if (u < 2.4) {
    let gr; c.fillStyle = '#b9ab90'; c.fillRect(0, 0, W, H); gr = c.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1300); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.4)'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    const z = 1 + .06 * ss(0, 2.4, u); c.save(); c.translate(W / 2 + b[0] * 9, H / 2 + b[1] * 9); c.scale(z, z); phoneBody(c, 0, 0, 930, 1700, 0, (g, w, h) => callScreen(g, w, h, u)); c.restore(); vignette(c, .35); return;
  }
  const v = u - 2.4, z = 5.2 * (1 + .06 * ss(0, 2.6, v));
  c.save(); camera(c, 925, 1150, z); roomLayer(0).draw(c); table(c, 840, 1520, 0); tableTop(c, 840, 1190);
  const px = 960 + b[0] * .5, py = 1190 + Math.abs(b[1]) * .15; c.save(); c.translate(px, py); c.rotate(-.2 + b[0] * .004); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(-14, -3, 36, 4);
  c.scale(1.4, 1.4); c.fillStyle = '#12161d'; c.strokeStyle = '#3a4250'; c.lineWidth = .5; c.beginPath(); c.roundRect(-14, -60, 28, 60, 3); c.fill(); c.stroke(); c.save(); c.beginPath(); c.roundRect(-12.5, -58.5, 25, 57, 2); c.clip(); c.translate(-12.5, -58.5); c.scale(25 / 930, 57 / 1700); callScreen(c, 930, 1700, u); c.restore(); c.restore();
  const gl = c.createRadialGradient(px, py - 30, 4, px, py - 30, 120); gl.addColorStop(0, 'rgba(150,180,255,.28)'); gl.addColorStop(1, 'rgba(150,180,255,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = gl; c.fillRect(px - 130, py - 160, 260, 260); c.restore();
  c.restore(); lightOverlay(c, 0); vignette(c, .5);
}
const FN = [shot1, shot2, shot3, shot4, shot5, shot6];
window.DUR = DUR;
window.renderAt = t => { t = clamp(t, 0, DUR - 1e-4); let i = 0; while (i < 5 && t >= SHOTS[i + 1]) i++; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); FN[i](ctx, t - SHOTS[i]); drawSub(ctx, '… ที่ไหน', SUBCOL.inner, t, 6.5, 7.81); if (i === 3) {} window.S_SHOT = i + 1; };
