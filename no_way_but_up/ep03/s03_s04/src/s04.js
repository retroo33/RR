/* NO WAY BUT UP EP.03 — S04 "ข้อความที่ไม่ถามอะไร" (30.0 s). Silent picture, embedded subtitles (drawSub, EP.02 style, no labels).
   Shots (scene s): 0 / 4 / 8 / 13 / 18 / 22 / 26.  Subs: inner "ไม่มีใครถามเลย…" 9.5–11.54 · Natee "ครับแม่… สบายดีครับ" 22.4–25.64 · mom 26.1–29.97 (small, lower corner).
   Cues (audio, not here): tick 4.0 · typing/delete 8.0–12.9 · ringtone 18.0. */
const DUR = 30.0, SHOTS = [0, 4, 8, 13, 18, 22, 26, 30];
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
setGown();
const V = (x, y) => [x, y];
const SBX = 700, TBX = 720, PH_X = 765, PH_Y = 1190;   // table left edge (moved in so the free hand reaches it) + phone resting spot
const SMALL = Object.assign({}, N7.EXPR.forcedSmile, { tear: 1, stream: 1, m: { w: 8.6, c: .5 }, pitch: 1, bags: .9 });   // override: smallSmile + tear (>=.5 draws drops)
function nightRoom(c, t) { roomLayer(1).draw(c); table(c, TBX, 1520, 1); tableTop(c, TBX, 1190); monitorLive(c, t, 1); }
function lieSt(rc, st) { return Object.assign(P7.pose('lieBed', { side: -1, recline: rc }), st || {}); }
function cyOf() { return BY - 118 * BSC; }
function frameOn(c, st, z, hx, hy) { frameHead(c, st, SBX, cyOf(), BSC, z, hx, hy); }
/* bed + Natee (night), phone drawing hook between body and blanket handled by caller via o.after */
function nightBed(c, st, rc, ivTo, fix) { const bed = bedObj4(!!fix); const cy = BY - bed.mattressH * BSC; bed.draw(c, SBX, BY, BSC, 'back'); if (fix) bedFix(c, st, bed, cy); N7.draw(c, SBX, cy + (fix ? 5 : 0), BSC, st); bed.draw(c, SBX, BY, BSC, 'front'); const wr = joint(st, 'wrN', SBX, cy, BSC); ivTube(c, SBX, BY, BSC, ivTo || wr, bed.mattressH * BSC); return { bed, cy }; }
/* generic held phone (seen from the back, dark) at a world point with angle; glow = cool screen light on the user's side */
function heldPhone(c, p, ang, glow, scl) { c.save(); c.translate(p[0], p[1]); c.rotate(ang); c.scale(scl || 1, scl || 1); c.fillStyle = '#12161d'; c.strokeStyle = '#3a4250'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(-14, -58, 28, 58, 4); c.fill(); c.stroke(); c.fillStyle = '#2a313c'; c.beginPath(); c.arc(-6, -50, 2.6, 0, TAU); c.fill(); c.restore(); }
function phoneGlow(c, p, a) { const g = c.createRadialGradient(p[0], p[1], 6, p[0], p[1], 260); g.addColorStop(0, `rgba(150,185,255,${.16 * a})`); g.addColorStop(1, 'rgba(150,185,255,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(p[0] - 280, p[1] - 280, 560, 560); c.restore(); }


/* S04: bed with its back section raised to match recline .5 (headAngle = PI/2 - |rot|) */
const BED4 = {};
function bedObj4(raised) { const k = raised ? 'r' : 'f'; return BED4[k] || (BED4[k] = NWBU_PROPS.hospitalBed({ fw: 1, blanket: true, blanketCol: '#cfe2ee', sheet: '#f3f6f7', iv: true, ivLevel: .7, headAngle: raised ? Math.PI / 2 - Math.abs(lieSt(.5).rot) : 0 })); }
const wrOf = (st, side) => joint(st, 'wr' + side, SBX, cyOf(), BSC);
const mixE = (a, b, k) => N7.exprMix(N7.EXPR[a] || a, N7.EXPR[b] || b, k);
function bedAt(c, st, o) { o = o || {}; const bed = bedObj4(0), mh = bed.mattressH * BSC; return { cy: BY - mh }; }
/* arm helper: IK the free (far) hand to a world target. returns err (>0 = beyond reach) */
function armF(st, wx, wy) { const mh = bedObj4(0).mattressH * BSC, r = P7.holdAt(st, SBX, BY - mh, BSC, 'F', wx, wy); window.REACHERR = Math.max(window.REACHERR || 0, r.err); return r.err; }
function armN(st, wx, wy) { const mh = bedObj4(0).mattressH * BSC, r = P7.holdAt(st, SBX, BY - mh, BSC, 'N', wx, wy); window.REACHERR = Math.max(window.REACHERR || 0, r.err); return r.err; }
/* S04-3 only: pillow at 35% x 9% of body height on the raised back section, soft dent + contact shadow under the body */
function bedFix(c, st, bed, cy) {
  const ha = bed.headAngle, mh = bedObj4(0).mattressH;
  c.save(); c.translate(SBX, BY); c.scale(BSC, BSC); c.translate(-24, -(mh - 26)); c.rotate(ha); c.fillStyle = '#f8fafb'; c.strokeStyle = '#1c2232'; c.lineWidth = 2.8; c.beginPath(); c.roundRect(-186, -56, 114, 30, 14); c.fill(); c.stroke();
  c.fillStyle = 'rgba(130,150,170,.3)'; c.beginPath(); c.roundRect(-182, -40, 106, 12, 6); c.fill(); c.restore();
  const sil = silhouette(g => { N7.draw(g, SBX, cy + 5, BSC, st); }, 'rgba(20,34,50,1)'); c.save(); c.globalAlpha = .3; c.drawImage(sil, 4, 9); c.restore();
  c.save(); c.fillStyle = 'rgba(40,60,80,.22)'; c.beginPath(); c.ellipse(SBX - 20 * BSC, BY - mh * BSC + 4, 88 * BSC, 7, 0, 0, TAU); c.fill(); c.restore();
}
function nightStage(c, st, u, o) {   // world: room + (optional pre-body layer) + bed/body + lamp cone; o.back(c) draws before the body, o.front(c) after
  nightRoom(c, u); if (o && o.back) o.back(c); const r = nightBed(c, st, .5, o && o.ivTo, o && o.fix); if (o && o.front) o.front(c, r); lampCone(c, 1); curtain(c, 1);
}
function nightFin(c, a) { lightOverlay(c, 1, 440, 900, true); vignette(c, a === undefined ? .5 : a); }

/* ---------- shot 1 (B, 4 s): the free (far) hand reaches for the phone on the table, takes it, brings it back ---------- */
function shot1(c, u) {
  const k1 = ss(.4, 2.3, u), k2 = ss(2.8, 3.9, u), br = .5 - .5 * Math.cos(TAU * u / 4.2), E = Object.assign({}, N7.EXPR.exhausted, { look: [.8, .3] });
  const st = lieSt(.5, { E, headTilt: -.02, hipH: 30 + .8 * br, handF: k1 > .9 ? 'grip' : 'relax' });
  const mh = bedObj4(0).mattressH * BSC, rest = joint(st, 'wrF', SBX, BY - mh, BSC), ph = [PH_X + 4, PH_Y - 34], chest = [rest[0] - 30, rest[1] - 90];
  let tgt = [lerp(rest[0], ph[0], k1) + lerp(0, chest[0] - ph[0], k2), lerp(rest[1], ph[1], k1) - 50 * Math.sin(Math.PI * k1) + lerp(0, chest[1] - ph[1], k2)];
  armF(st, tgt[0], tgt[1]); const w = joint(st, 'wrF', SBX, BY - mh, BSC);
  c.save(); camera(c, 640, 1280, 1.5 * (1 + .06 * ss(0, 4, u)));
  nightStage(c, st, u, { front: () => { if (k1 > .92) heldPhone(c, [w[0] + 8, w[1] + 22], -.25 + .3 * k2, 0, 1.15); } }); phoneOnTableDraw(c, k1 <= .92); c.restore(); nightFin(c);
}
function phoneOnTableDraw(c, show) { if (!show) return; c.save(); c.translate(PH_X, PH_Y); c.rotate(-.2); c.scale(1.4, 1.4); c.fillStyle = '#12161d'; c.strokeStyle = '#3a4250'; c.lineWidth = .6; c.beginPath(); c.roundRect(-14, -60, 28, 60, 3); c.fill(); c.stroke(); c.fillStyle = '#1b2740'; c.beginPath(); c.roundRect(-12.5, -58.5, 25, 57, 2); c.fill(); c.restore(); }

/* ---------- phone UIs (screen space, drawn into a w x h canvas context) ---------- */
function chatBase(g, w, h) {
  g.fillStyle = '#e6edf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#7f93b5'; g.fillRect(0, 0, w, h * .1); g.fillStyle = '#fff'; g.font = `800 ${w * .06}px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('หัวหน้า', w * .16, h * .05);
  g.fillStyle = '#c3cfe3'; g.beginPath(); g.arc(w * .08, h * .05, w * .035, 0, TAU); g.fill();
}
function bubbleBoss(g, w, h, pop) { const k = pop, s = k * (1 + .08 * Math.sin(k * Math.PI)); g.save(); g.translate(w * .06, h * .3); g.scale(s, s); g.fillStyle = '#fff'; g.shadowColor = 'rgba(30,50,90,.25)'; g.shadowBlur = 24; rr(g, 0, 0, w * .86, h * .13, w * .05); g.fill(); g.shadowBlur = 0; g.strokeStyle = 'rgba(43,75,130,.45)'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#1b2538'; g.font = `800 ${w * .078}px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('พรุ่งนี้เช้าเข้าได้ไหม', w * .06, h * .065); g.restore(); }
function msgScreen(g, w, h, u) {
  chatBase(g, w, h); for (let i = 0; i < 2; i++) { g.fillStyle = 'rgba(70,86,112,.18)'; rr(g, w * (.06 + (i ? .3 : 0)), h * (.16 + i * .06), w * (.5 - i * .1), h * .03, 16); g.fill(); }
  bubbleBoss(g, w, h, ss(.2, .45, u)); g.fillStyle = '#c8d3e3'; rr(g, w * .04, h * .88, w * .92, h * .07, h * .035); g.fill();
}
const CL1 = ['ไ', 'ม่', 'ไ', 'ห', 'ว', 'ค', 'รั', 'บ'], CL2 = ['ไ', 'ด้', 'ค', 'รั', 'บ'];
function typeScreen(g, w, h, u, ft) {
  chatBase(g, w, h); bubbleBoss(g, w, h, 1);
  let n1, n2; if (u < 1.5) { n1 = Math.floor(u / 1.5 * (CL1.length + .99)); n2 = 0; } else if (u < 2.1) { n1 = CL1.length; n2 = 0; } else if (u < 3.0) { n1 = Math.max(0, CL1.length - Math.floor((u - 2.1) / .9 * (CL1.length + .99))); n2 = 0; } else { n1 = 0; n2 = Math.min(CL2.length, Math.floor((u - 3.0) / .8 * (CL2.length + .99))); }
  const txt = n1 ? CL1.slice(0, Math.min(n1, CL1.length)).join('') : CL2.slice(0, n2).join('');
  g.fillStyle = '#fff'; rr(g, w * .04, h * .62, w * .76, h * .09, h * .045); g.fill(); g.strokeStyle = 'rgba(43,75,130,.45)'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#1b2538'; g.font = `800 ${w * .085}px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(txt, w * .09, h * .665); const tw = g.measureText(txt).width; if (Math.floor(u * 2) % 2 === 0) g.fillRect(w * .09 + tw + 6, h * .632, 5, h * .066);
  g.fillStyle = '#3f7be0'; g.beginPath(); g.arc(w * .89, h * .665, w * .075, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(w * .86, h * .66); g.lineTo(w * .92, h * .665); g.lineTo(w * .86, h * .672); g.closePath(); g.lineWidth = w * .012; g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.stroke(); g.fill();
  g.fillStyle = '#c3cfe3'; g.fillRect(0, h * .75, w, h * .25); g.fillStyle = '#dbe3f0'; for (let r = 0; r < 3; r++) for (let q = 0; q < 8 - (r === 2 ? 2 : 0); q++) { rr(g, w * (.02 + q * .12 + (r === 2 ? .07 : r * .03)), h * (.77 + r * .07), w * .1, h * .055, 10); g.fill(); }
}
function momScreen(g, w, h, t) {
  let gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2b2236'); gr.addColorStop(1, '#14101c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h * .3, p = .5 - .5 * Math.cos(TAU * .4 * t);
  for (let i = 0; i < 3; i++) { g.strokeStyle = `rgba(255,200,150,${.16 - i * .04 + .04 * p})`; g.lineWidth = w * .008; g.beginPath(); g.arc(cx, cy, w * (.2 + i * .07 + .01 * p), 0, TAU); g.stroke(); }
  g.fillStyle = '#b08a78'; g.beginPath(); g.arc(cx, cy, w * .17, 0, TAU); g.fill(); g.fillStyle = '#f1d7c6'; g.beginPath(); g.arc(cx, cy - w * .04, w * .06, 0, TAU); g.fill(); g.beginPath(); g.ellipse(cx, cy + w * .13, w * .11, w * .075, 0, Math.PI, 0); g.fill();
  g.fillStyle = '#fff'; g.font = `800 ${w * .17}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('แม่', cx, h * .5);
  for (const [sx, col] of [[.26, '#e5483b'], [.74, '#3fcf6a']]) { g.fillStyle = col; g.beginPath(); g.arc(w * sx, h * .82, w * .105, 0, TAU); g.fill(); g.save(); g.translate(w * sx, h * .82 + (sx < .5 ? -w * .012 : w * .012)); if (sx < .5) g.rotate(Math.PI); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = w * .034; g.lineCap = 'round'; g.beginPath(); g.arc(0, -w * .02, w * .052, .12 * Math.PI, .88 * Math.PI); g.stroke(); for (const sd of [-1, 1]) { g.save(); g.translate(sd * w * .05, -w * .004); g.rotate(sd * .35); g.beginPath(); g.roundRect(-w * .016, -w * .03, w * .032, w * .045, w * .008); g.fill(); g.restore(); } g.restore(); }
}
function skin(c, fn) { c.save(); c.lineJoin = c.lineCap = 'round'; fn(c); c.restore(); }
const SK = '#e2b58f', OLN = '#1c2232';
function fingerCap(c, x1, y1, x2, y2, wd) { c.strokeStyle = OLN; c.lineWidth = wd + 8; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = SK; c.lineWidth = wd; c.stroke(); }
function nightBlurBG(c, t) { let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d2638'); g.addColorStop(1, '#0e1320'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.save(); c.globalCompositeOperation = 'lighter'; const r = c.createRadialGradient(240, 300, 20, 240, 300, 800); r.addColorStop(0, 'rgba(255,170,90,.45)'); r.addColorStop(1, 'rgba(255,170,90,0)'); c.fillStyle = r; c.fillRect(0, 0, W, H); c.restore(); }
/* phone full-frame in a hand (bottom palm + fingers on the right edge + thumb on the left edge); buzz = [dx,dy] */
function phoneInHand(c, fn, buzz, z, thumb) {
  c.save(); c.translate(W / 2 + buzz[0] * 8, H * .47 + buzz[1] * 8); c.scale(z, z);
  skin(c, g => { g.fillStyle = SK; g.strokeStyle = OLN; g.lineWidth = 8; g.beginPath(); g.roundRect(-380, 560, 760, 430, 120); g.fill(); g.stroke(); });
  phoneBody(c, 0, 0, 760, 1480, 0, fn);
  skin(c, g => { for (const [y, L] of [[-120, 150], [60, 170], [240, 160], [410, 130]]) fingerCap(g, 392, y, 392 - L * .35, y + 70, 70); const tx = thumb ? thumb[0] : -400, ty = thumb ? thumb[1] : 380; fingerCap(g, -420, 700, tx, ty, 78); });
  c.restore();
}
/* ---------- shot 2 (B, 4 s): the boss message on the screen ---------- */
function shot2(c, u) { nightBlurBG(c, u); const z = 1 + .06 * ss(0, 4, u); c.save(); c.translate(W / 2, H / 2); c.scale(z, z); phoneBody(c, 0, 0, 930, 1700, 0, (g, w, h) => msgScreen(g, w, h, u)); c.restore(); vignette(c, .4); }
/* ---------- shot 3 (A, 5 s): reads it again, lips tremble (anger / hurt); inner voice 1.5 s in ---------- */
function readSt(u, wob) {
  const k = ss(.5, 3, u), E = mixE('betrayed', 'heldAnger', .25 + .5 * ss(1.2, 3.2, u)), tr = Math.sin(u * 36) * .5 + Math.sin(u * 23 + 1) * .5;
  E.m = Object.assign({}, E.m, { c: -.32 + .1 * tr * ss(1, 1.6, u), w: 6.4 + .5 * tr * ss(1, 1.6, u) }); E.look = [.85 + .12 * Math.sin(u * 2.2), .25 + .1 * Math.sin(u * 1.3)]; E.tear = .3 * ss(2.6, 4.5, u);
  const br = .5 - .5 * Math.cos(TAU * u / 3.8);
  return lieSt(.5, { E, headTilt: -.03 + .012 * br, hipH: 30 + .8 * br, handF: 'grip' });
}
function shot3(c, u) {
  const st = readSt(u), z = 1.0 * (1 + .06 * ss(0, 5, u)), mh = bedObj4(0).mattressH * BSC, hd = joint(st, 'head', SBX, BY - mh, BSC), WT = window.ARMT || [145, 72];
  st.handN = 'grip'; delete st.handF; st.handF = 'relax';
  const tgt = [hd[0] + WT[0], hd[1] + WT[1] + 2 * Math.sin(u * 1.7)]; armN(st, tgt[0], tgt[1]); const w = joint(st, 'wrN', SBX, BY - mh, BSC), pp = [w[0] + 4, w[1] + 20];
  c.save(); camera(c, 620, 1330, z); nightStage(c, st, u, { fix: true, front: () => heldPhone(c, pp, -.55, 0, 1.0) }); phoneGlow(c, [pp[0] - 24, pp[1] - 14], .9 + .1 * Math.sin(u * 2)); c.restore(); nightFin(c, .55);
  drawSub(c, 'ไม่มีใครถามเลย…', SUBCOL.inner, u + 8, 9.5, 11.54);
}
/* ---------- shot 4 (B, 5 s): typing on the screen: "ไม่ไหวครับ" -> delete -> "ได้ครับ", thumb hovers over send ---------- */
function shot4(c, u) {
  nightBlurBG(c, u); const z = 1 + .06 * ss(0, 5, u), hov = ss(3.9, 4.3, u), sh = (u > 3.9 ? Math.sin(u * 9) * 3 : 0), tap = (u > 2.1 && u < 3.0 && Math.floor((u - 2.1) / .1) % 2 === 0) ? 14 : 0;
  c.save(); c.translate(W / 2, H / 2); c.scale(z, z); phoneBody(c, 0, 0, 930, 1700, 0, (g, w, h) => typeScreen(g, w, h, u));
  // thumb: comes from the lower right; taps keys during typing, then hovers above the send button
  const sx = 930 * .39 - 0, sy = -1700 / 2 + 1700 * .665 - 40 + 930 * 0; const kx = lerp(160, sx - 60, hov), ky = lerp(560 + (tap ? -14 : 0), sy + 60 + sh, hov);
  skin(c, g => { g.globalAlpha = 1; fingerCap(g, kx + 300, ky + 500, kx + 24, ky - 10, 112); g.fillStyle = '#f3d3b4'; g.beginPath(); g.ellipse(kx + 8, ky - 12, 40, 26, -.3, 0, TAU); g.fill(); });
  c.restore(); vignette(c, .4);
}
/* ---------- shot 5 (B, 4 s): the incoming call "แม่", phone buzzing in his hand ---------- */
function shot5(c, u) { nightBlurBG(c, u); const b = buzz(u); phoneInHand(c, (g, w, h) => momScreen(g, w, h, u), b, 1 + .05 * ss(0, 4, u), null); vignette(c, .4); }
/* ---------- shots 6/7: phone to the ear, forced smile + silent tears ---------- */
function earPose(u, o) {
  const st = lieSt(.5, Object.assign({ handF: 'grip' }, o)), mh = bedObj4(0).mattressH * BSC, hd = joint(st, 'head', SBX, BY - mh, BSC);
  return { st, mh, hd };
}
function drawSubSmall(c, text, col, t, t0, t1) {   // same EP.02 caption style, smaller (36px), lower corner (y = .90 H)
  if (t < t0 || t >= t1) return; const a = t - t0, pop = .9 + .1 * (1 - Math.pow(1 - clamp(a / .16), 3));
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); let fs = 36; c.font = `800 ${fs}px ${FONT}`; c.translate(W * .5, H * .9); c.scale(pop, pop); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = fs * .24; c.strokeStyle = '#000'; c.strokeText(text, 0, 0); c.fillStyle = col; c.fillText(text, 0, 0); c.restore();
}
function shot6(c, u) {
  const sp = u > .4 && u < 3.64 ? Math.abs(Math.sin(u * 8.5)) : 0, wipe = ss(0, .25, u) - ss(.6, .95, u), sm = ss(.1, .9, u);
  const E = N7.exprMix(N7.EXPR.betrayed, SMALL, sm); E.m = Object.assign({}, E.m, { o: 1.4 * sp }); E.look = [.5, .3];
  const { st, mh, hd } = earPose(u, { E, headTilt: -.03 }); armF(st, hd[0] + 14, hd[1] - 10 + 2 * Math.sin(u * 1.3));
  const WO = window.WIPEO || [22, -16]; const wp = [hd[0] + WO[0] - 10 * Math.sin(u * 14) * wipe, hd[1] + WO[1] + 10 * Math.sin(u * 20) * wipe]; if (wipe > 0) armN(st, lerp(wrOf(st, 'N')[0], wp[0], wipe), lerp(wrOf(st, 'N')[1], wp[1], wipe));
  const z = 2.4 * (1 + .06 * ss(0, 4, u)), w = joint(st, 'wrF', SBX, BY - mh, BSC);
  c.save(); frameOn(c, st, z, .46, .44); nightStage(c, st, u, { back: () => heldPhone(c, [w[0] - 2, w[1] + 40], .25, 0, 1.15), ivTo: wipe > 0 ? joint(st, 'wrN', SBX, BY - mh, BSC) : undefined }); c.restore(); nightFin(c, .55);
  drawSub(c, 'ครับแม่… สบายดีครับ', SUBCOL.natee, u + 22, 22.4, 25.64);
}
function shot7(c, u) {
  const tear = ss(0, 1, u), E = Object.assign({}, SMALL, { tear: 1, stream: .6 + .4 * ss(0, 1.5, u), m: { w: 8.6 + .3 * Math.sin(u * 20), c: .46 + .06 * Math.sin(u * 14) } }); E.look = [.45, .35];
  const { st, mh, hd } = earPose(u, { E, headTilt: -.03 + .01 * Math.sin(u * 1.1), blink: u > 2.2 && u < 2.45 ? .7 * Math.sin((u - 2.2) / .25 * Math.PI) : 0 }); armF(st, hd[0] + 14, hd[1] - 10);
  const z = 3.3 * (1 + .06 * ss(0, 4, u)), w = joint(st, 'wrF', SBX, BY - mh, BSC);
  c.save(); frameOn(c, st, z, .46, .42); nightStage(c, st, u, { back: () => heldPhone(c, [w[0] - 2, w[1] + 40], .25, 0, 1.15) }); c.restore(); nightFin(c, .55);
  drawSubSmall(c, 'ได้ข่าวว่าลูกได้ผลงานดี แม่ภูมิใจนะ', SUBCOL.mom, u + 26, 26.1, 29.97);
}
const FN = [shot1, shot2, shot3, shot4, shot5, shot6, shot7];
window.DUR = DUR;
window.renderAt = t => { t = clamp(t, 0, DUR - 1e-4); let i = 0; while (i < 6 && t >= SHOTS[i + 1]) i++; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); FN[i](ctx, t - SHOTS[i]); window.S_SHOT = i + 1; };
