/* =====================================================================
   EP.10 STAGE 3 — SCENE 3 "ทีมกู้ภัย" (51.48–81.03). Spliced in by ep10/build/build_stage3.py after scene2.js (scenes 1–2 untouched).
   The rescue team's station room at Site B: closed room, wall screen, console desk, side table, steel door on the right, no window.
   Cast: หัวหน้าทีม = drawCrewUpgraded kind 'lead' (#FF9E6B) · สมาชิกทีมหญิง = kind 'medic' (#9BD0C9). No Jack / Dan / Niran. Drawn with drawCrew directly
   (not drawC) so EP.9's face9 plan, which is keyed on the same cue ids T1/L1.., never overrides the faces: expressions here are crewE keys over CE (+ new CE entries, same 6 fields).
   Camera angles (every cut in a silence, 0.3 s dissolve centred on the cut, every angle >= 4 s):
     3a 51.48–58.93  both in the room, the wall screen reads "ประตูล่าง กำลังเปิด" · medic turns from the screen to report, the lead walks over from the side table · T1 53.68 · L1 57.67
     3b 58.93–68.90  the wall screen closer: the status bar moves by itself, "ไม่มีคำสั่งเข้าระบบ", nobody touches anything · the lead silent, thinking · T2 59.40 · react 64.11 · L2 66.25
     3c 68.90–76.73  both at the screen, it shows UNKNOWN SIGNAL as an abstract graph (rings / jittery wave / dots), no shape · react 69.53 · T3 72.06
     3d 76.73–81.03  the lead picks up the tablet from the side table and orders the walk, both start out of the room, the camera moves along and speeds up · L3 77.39
   No SFX in 51.48–81.03 (cue_table: SFX_deep_pulse_1 49.78 belongs to scene 2, SFX_terminal_1 81.53 to scene 4). No sparks, no hands on the screen, nothing appears by itself.
   ===================================================================== */
const X30 = { cut3b: 58.93, cut3c: 68.90, cut3d: 76.73, scr: { x: -262, y: -262, w: 284, h: 176 }, tableX: 232, medX: -62, leadStart: 204, leadStop: 66, doorX: 372 };
const REACT30 = [['หัวหน้าทีม', 64.11, 65.60], ['สมาชิกทีม', 69.53, 71.25]];   // reaction sounds (no caption cue): the mouth moves in these windows only
window.REACT30 = REACT30;
function mouth30(t, spk) {   // cue mouth (engine) or the reaction window, shaped by the real envelope of the narration file
  let m = mouthAt(t, spk);
  for (const [s, a, b] of REACT30) if (s === spk && t >= a && t < b) { const gate = Math.min(ramp(t, a, a + .05), 1 - ramp(t, b - .06, b)), e = envAt(t); m = Math.max(m, clamp(gate * (e == null ? .5 : Math.pow(clamp(e * 1.15, 0, 1), .75)), 0, 1)); }
  return m;
}
/* exaggerated team faces: new entries of the existing CE table (same six fields eye / bl / br / smile / inner / jaw), mixed by the existing crewE */
Object.assign(CE, {
  alm30: { eye: 1.12, bl: -2.3, br: -2.3, smile: 0, inner: .35, jaw: 0 },    // alarm
  wor30: { eye: .95, bl: -1.5, br: -1.5, smile: 0, inner: .9, jaw: 0 },      // worry
  sup30: { eye: 1.0, bl: -1.2, br: -2.2, smile: 0, inner: .6, jaw: 0 },      // baffled
  dbt30: { eye: .6, bl: 2.2, br: -1.0, smile: 0, inner: -.3, jaw: .4 },      // suspicion
  thk30: { eye: .52, bl: 1.9, br: 1.0, smile: 0, inner: -.1, jaw: .5 },      // thinking hard
  spt30: { eye: .36, bl: 1.0, br: 1.0, smile: 0, inner: .4, jaw: 0 },        // spent / heavy
  frm30: { eye: .68, bl: 2.3, br: 2.3, smile: 0, inner: -.4, jaw: .8 },      // grim / firm
  tns30: { eye: .92, bl: -.7, br: -.7, smile: 0, inner: .75, jaw: .35 },     // tense
  att30: { eye: 1.0, bl: -.2, br: -.2, smile: 0, inner: .2, jaw: 0 },        // attentive
});
/* ---------- the acting plan: one row per cue ---------- */
const MED_E30 = [[51.48, 'calm'], [53.40, 'alm30'], [57.30, 'wor30'], [59.20, 'sup30'], [63.90, 'wor30'], [66.10, 'frm30'], [69.40, 'alm30'], [71.85, 'tns30'], [77.20, 'frm30']];
const LEAD_E30 = [[51.48, 'look'], [53.55, 'att30'], [57.50, 'dbt30'], [59.30, 'thk30'], [63.95, 'spt30'], [66.15, 'frm30'], [69.35, 'alm30'], [72.00, 'tns30'], [77.30, 'frm30']];
/* popups: [who, kind, t0, hold]  in .28 s (spring) · hold .6–1.2 s · out .25 s ; at most one per person per cue */
const POP30 = [
  ['M', 'bang', 53.75, .9],   // T1 medic: "!"
  ['L', 'ques', 57.72, .6],   // L1 lead: "?"
  ['M', 'sweat', 59.55, 1.1], // T2 medic: sweat drop
  ['L', 'dots', 64.20, 1.0],  // react lead: "…"
  ['L', 'sweat', 66.45, .9],  // L2 lead: sweat drop
  ['M', 'bang', 69.65, .8],   // react medic: "!"
  ['M', 'ques', 72.25, 1.0],  // T3 medic: "?"
  ['L', 'bang', 72.70, .8],   // T3 lead: "!"
  ['M', 'dots', 77.55, .8],   // L3 medic: "…"
];
const popEnd30 = p => p[2] + .53 + p[3];
const CUES30 = (() => { const o = window.CAPTIONS_EMB.cues.filter(c => c.scene === 3).map(c => [c.speaker, c.start, c.end, c.id]); for (const r of REACT30) o.push([r[0], r[1], r[2], 'react']); return o; })();
function spk30(t) {
  let best = { name: null, w: 0, id: null };
  for (const [n, a, b, id] of CUES30) { const w = ss(a - .1, a + .35, t) * (1 - ss(b + .15, b + .9, t)); if (w > best.w) best = { name: n, w, id }; }
  return best;
}
/* push-in: zoom x(1 + 0..9 %) grows slowly across the whole cue (eased), then relaxes in the silence after it */
const ZMAX30 = .09;
function zoomK30(t) { let f = 0; for (const [n, a, b] of CUES30) { const u = clamp((t - a) / Math.max(.3, b - a)), v = t < a ? 0 : t <= b ? eio(u) * ss(a, a + .12, t) : 1 - ss(b + .05, b + .95, t); f = Math.max(f, v); } return f; }
/* ---------- baked art: the room ---------- */
const RX30 = v => v + 460, RY30 = v => v + 540;   // baked world x -460.., y -540..
function buildEp30Art() {
  let c, x, g; const R = rng(30301), S = X30.scr;
  [c, x] = mk(920, 1360);
  /* wall (y -540..300), blue-grey, panel seams */
  g = x.createLinearGradient(0, RY30(-540), 0, RY30(300)); g.addColorStop(0, '#141b20'); g.addColorStop(.5, '#1c262c'); g.addColorStop(1, '#222e35'); x.fillStyle = g; x.fillRect(0, 0, 920, RY30(300));
  for (let px = -460; px <= 460; px += 154) { x.fillStyle = 'rgba(0,0,0,.34)'; x.fillRect(RX30(px), 0, 3, RY30(300)); x.fillStyle = 'rgba(150,175,185,.07)'; x.fillRect(RX30(px) + 3, 0, 1.6, RY30(300)); }
  for (const [py, h] of [[-330, 20], [-60, 14], [170, 10]]) { x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(0, RY30(py), 920, h); x.fillStyle = 'rgba(150,175,185,.08)'; x.fillRect(0, RY30(py) + h, 920, 1.6); }
  for (let i = 0; i < 26; i++) soft7(x, R() * 920, RY30(-520 + R() * 800), 30 + R() * 90, 20 + R() * 70, i % 3 ? '#4a4034' : '#06090b', .06 + .1 * R());   // grime / damp
  /* ceiling beam + dark light fixtures (lit live) */
  x.fillStyle = '#0c1115'; x.fillRect(0, RY30(-540), 920, 150); x.fillStyle = 'rgba(150,175,185,.1)'; x.fillRect(0, RY30(-390), 920, 2);
  for (const lx of [-250, 20, 280]) { x.fillStyle = '#10171b'; x.beginPath(); x.roundRect(RX30(lx - 70), RY30(-398), 140, 14, 4); x.fill(); x.fillStyle = '#6f8f8a'; x.beginPath(); x.roundRect(RX30(lx - 58), RY30(-394), 116, 7, 3); x.fill(); }
  /* floor (y 300..820) */
  g = x.createLinearGradient(0, RY30(300), 0, RY30(820)); g.addColorStop(0, '#1b2227'); g.addColorStop(1, '#0b0f12'); x.fillStyle = g; x.fillRect(0, RY30(300), 920, 520);
  x.fillStyle = '#0c1114'; x.fillRect(0, RY30(286), 920, 14); x.fillStyle = 'rgba(150,175,185,.09)'; x.fillRect(0, RY30(286), 920, 1.6);
  for (let k = 1; k < 8; k++) { x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(0, RY30(300 + 70 * k * k / 3.2), 920, 2); }
  for (let i = 0; i < 12; i++) soft7(x, R() * 920, RY30(310 + R() * 440), 40 + R() * 90, 14 + R() * 26, '#05080a', .12 + .1 * R());
  /* wall screen: frame (the content is live) */
  x.fillStyle = '#0a0f12'; x.beginPath(); x.roundRect(RX30(S.x - 14), RY30(S.y - 14), S.w + 28, S.h + 28, 9); x.fill();
  g = x.createLinearGradient(0, RY30(S.y - 14), 0, RY30(S.y + S.h + 14)); g.addColorStop(0, '#323d43'); g.addColorStop(1, '#222b30'); x.strokeStyle = g; x.lineWidth = 4; x.stroke();
  x.fillStyle = 'rgba(170,195,205,.12)'; x.fillRect(RX30(S.x - 12), RY30(S.y - 14), S.w + 24, 1.6);
  x.fillStyle = '#10161a'; x.fillRect(RX30(S.x + S.w / 2 - 8), RY30(S.y + S.h + 14), 16, 20);   // bracket
  /* console desk under the screen */
  const dx0 = -290, dx1 = 40, dTop = 214;
  x.fillStyle = '#0a0e11'; x.fillRect(RX30(dx0 + 8), RY30(dTop + 14), dx1 - dx0 - 16, 300 - dTop - 14);
  g = x.createLinearGradient(0, RY30(dTop - 6), 0, RY30(dTop + 14)); g.addColorStop(0, '#46535a'); g.addColorStop(1, '#2c373d'); x.fillStyle = g; x.fillRect(RX30(dx0), RY30(dTop - 6), dx1 - dx0, 20);
  x.fillStyle = 'rgba(190,210,218,.16)'; x.fillRect(RX30(dx0), RY30(dTop - 6), dx1 - dx0, 1.8);
  x.fillStyle = 'rgba(0,0,0,.35)'; for (let k = 0; k < 4; k++) x.fillRect(RX30(dx0 + 20 + k * 78), RY30(dTop + 22), 62, 3);
  x.fillStyle = '#12191d'; x.fillRect(RX30(dx0 + 22), RY30(dTop - 22), 124, 16);   // keyboard slab (dark, flat)
  x.fillStyle = 'rgba(160,185,195,.1)'; for (let k = 0; k < 11; k++) x.fillRect(RX30(dx0 + 27 + k * 10.8), RY30(dTop - 19), 7, 3);
  x.fillStyle = '#1a2227'; x.beginPath(); x.roundRect(RX30(dx0 + 190), RY30(dTop - 28), 86, 22, 3); x.fill();   // small monitor stub / control strip
  x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(RX30(dx0 + 190), RY30(dTop - 28), 86, 2);
  /* side table (right) */
  const tx0 = 160, tx1 = 318, tTop = 218;
  x.fillStyle = '#0a0e11'; x.fillRect(RX30(tx0 + 6), RY30(tTop + 12), 7, 300 - tTop - 12); x.fillRect(RX30(tx1 - 13), RY30(tTop + 12), 7, 300 - tTop - 12);
  g = x.createLinearGradient(0, RY30(tTop - 4), 0, RY30(tTop + 12)); g.addColorStop(0, '#454f55'); g.addColorStop(1, '#2a3338'); x.fillStyle = g; x.fillRect(RX30(tx0), RY30(tTop - 4), tx1 - tx0, 16);
  x.fillStyle = 'rgba(190,210,218,.16)'; x.fillRect(RX30(tx0), RY30(tTop - 4), tx1 - tx0, 1.8);
  x.fillStyle = '#4b4636'; x.beginPath(); x.roundRect(RX30(tx0 + 12), RY30(tTop - 20), 46, 18, 3); x.fill(); x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(RX30(tx0 + 12), RY30(tTop - 12), 46, 2);   // a closed case (dull olive)
  /* steel door on the right (closed) */
  const dr = X30.doorX;
  x.fillStyle = '#0a0f12'; x.fillRect(RX30(dr - 12), RY30(-360), 130, 660);
  g = x.createLinearGradient(RX30(dr), 0, RX30(dr + 110), 0); g.addColorStop(0, '#2c373d'); g.addColorStop(1, '#232d33'); x.fillStyle = g; x.fillRect(RX30(dr), RY30(-346), 110, 646);
  x.fillStyle = 'rgba(0,0,0,.3)'; for (let py = -300; py < 280; py += 110) x.fillRect(RX30(dr) + 8, RY30(py), 94, 2.4);
  x.fillStyle = 'rgba(165,190,200,.08)'; x.fillRect(RX30(dr), RY30(-346), 2, 646);
  x.fillStyle = '#3d4a51'; x.fillRect(RX30(dr + 12), RY30(0), 9, 52);   // handle
  x.fillStyle = '#10161a'; x.fillRect(RX30(dr - 4), RY30(-346), 6, 646);
  /* a vent grille, wall */
  x.fillStyle = '#0c1114'; x.fillRect(RX30(120), RY30(-250), 120, 54); x.fillStyle = 'rgba(150,175,185,.12)'; for (let k = 0; k < 6; k++) x.fillRect(RX30(126), RY30(-244 + k * 8.6), 108, 2);
  E10.room = c;
}
/* ---------- the wall screen, three contents (each shot draws its own: no content flips inside a dissolve) ---------- */
function screenFrame30(fn) { const S = X30.scr; ctx.save(); ctx.beginPath(); ctx.rect(S.x, S.y, S.w, S.h); ctx.clip(); ctx.fillStyle = '#071314'; ctx.fillRect(S.x, S.y, S.w, S.h); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; fn(S.x + S.w / 2, S.y, S.w, S.h); ctx.restore(); }
function screenFinish30(t, tint) { const S = X30.scr; ctx.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 0; y < S.h; y += 3) ctx.fillRect(S.x, S.y + y, S.w, 1.2); const cx = S.x + S.w / 2, cy = S.y + S.h / 2, g = ctx.createRadialGradient(cx, cy, 30, cx, cy, 190); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); ctx.fillStyle = g; ctx.fillRect(S.x, S.y, S.w, S.h); }
const flk30 = t => 1 - .08 * (hash(Math.floor(t * 11)) < .14 ? 1 : 0) - .04 * (.5 + .5 * Math.sin(t * 29) * Math.sin(t * 6.1));   // slight uneven dips, never periodic
const gatePct30 = t => .8 + .13 * clamp((t - 51.48) / 29.55);
function segBar30(x0, y0, w, p, n, jit, t) { const sw = w / n; for (let i = 0; i < n; i++) { const on = i < Math.floor(p * n); ctx.fillStyle = on ? (jit && i === Math.floor(p * n) - 1 ? '#d8fff6' : '#9fe6dc') : 'rgba(110,170,166,.2)'; ctx.fillRect(x0 + i * sw, y0, sw - 1.7, 13); } }
function screenA30(t) {   // 3a: the same status screen as scene 1, "ประตูล่าง กำลังเปิด"
  screenFrame30((cx, y0, w, h) => { const p = gatePct30(t); ctx.globalAlpha = flk30(t);
    ctx.fillStyle = '#62aaa4'; ctx.font = `700 12px ${FONT}`; ctx.fillText('LOWER GATE · STATUS', cx, y0 + 22);
    ctx.fillStyle = '#d8f6ee'; ctx.font = `800 31px ${FONT}`; ctx.fillText('ประตูล่าง กำลังเปิด', cx, y0 + 66);
    ctx.fillStyle = '#74b8b0'; ctx.font = `700 12px ${FONT}`; ctx.fillText('GATE OPENING', cx, y0 + 96);
    segBar30(cx - 117, y0 + 112, 234, p, 36, false, t);
    ctx.fillStyle = '#a8ece2'; ctx.font = `700 14px ${FONT}`; ctx.fillText(Math.floor(p * 100) + ' %', cx, y0 + 146);
    if (Math.floor(t * 1.7) % 2 === 0) { ctx.fillStyle = '#9fe6dc'; ctx.fillRect(cx + 38, y0 + 140, 6, 12); } ctx.globalAlpha = 1; });
  screenFinish30(t);
}
function screenB30(t) {   // 3b: the command log is EMPTY and nobody is touching anything — the status bar walks on by itself
  screenFrame30((cx, y0, w, h) => { const p = .86 + .05 * clamp((t - 58.93) / 10), jit = .5 + .5 * Math.sin(t * 31) * Math.sin(t * 7.3), tick = Math.floor(t * 1.35 + .6 * hash(Math.floor(t * 1.35)));
    ctx.globalAlpha = flk30(t) * (1 - .06 * jit * (hash(Math.floor(t * 12)) < .12 ? 1 : 0));
    ctx.fillStyle = '#62aaa4'; ctx.font = `700 12px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('COMMAND LOG', cx - 126, y0 + 16); ctx.textAlign = 'right'; ctx.fillStyle = '#74b8b0'; ctx.fillText('CMD  0', cx + 126, y0 + 16); ctx.textAlign = 'center';
    for (let r = 0; r < 4; r++) { ctx.fillStyle = 'rgba(110,170,166,.22)'; ctx.fillRect(cx - 126, y0 + 30 + r * 13, 252, 8); ctx.fillStyle = 'rgba(110,170,166,.42)'; ctx.fillRect(cx - 124, y0 + 33 + r * 13, 20, 2.4); ctx.fillRect(cx - 94, y0 + 33 + r * 13, 36 + (r * 37) % 60, 2.4); }   // empty rows: time stub + dashes, no entries
    ctx.fillStyle = '#f0e2b4'; ctx.font = `800 25px ${FONT}`; ctx.fillText('ไม่มีคำสั่งเข้าระบบ', cx, y0 + 100);
    ctx.fillStyle = '#b8a878'; ctx.font = `700 11px ${FONT}`; ctx.fillText('NO COMMAND RECEIVED', cx, y0 + 120);
    ctx.fillStyle = '#74b8b0'; ctx.font = `700 11px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('INPUT', cx - 126, y0 + 144); ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(110,170,166,.28)'; ctx.fillRect(cx - 86, y0 + 136, 190, 16); if (Math.floor(t * 1.4) % 2 === 0) { ctx.fillStyle = '#9fe6dc'; ctx.fillRect(cx - 82, y0 + 138, 5, 12); }   // idle cursor, nothing typed
    const n = 36, sw = 252 / n, pos = Math.min(n, Math.floor(p * n) + (tick - Math.floor(58.93 * 1.35 + .6 * hash(Math.floor(58.93 * 1.35)))));   // one more segment lights every ~0.75 s
    for (let i = 0; i < n; i++) { ctx.fillStyle = i < pos ? '#9fe6dc' : 'rgba(110,170,166,.2)'; ctx.fillRect(cx - 126 + i * sw, y0 + 160, sw - 1.7, 11); }
    ctx.fillStyle = '#d8fff6'; ctx.globalAlpha *= .5 + .5 * jit; ctx.fillRect(cx - 126 + (pos - 1) * sw, y0 + 160, sw - 1.7, 11); ctx.globalAlpha = 1; });
  screenFinish30(t);
}
function screenC30(t) {   // 3c / 3d: UNKNOWN SIGNAL — an abstract graph (rings, jittery wave, dots), no shape of any creature
  const k = .55 + .45 * ss(68.9, 75.5, t);
  screenFrame30((cx, y0, w, h) => { ctx.globalAlpha = flk30(t); ctx.fillStyle = '#060d14'; ctx.fillRect(cx - w / 2, y0, w, h);
    ctx.fillStyle = '#c8d8f2'; ctx.font = `800 21px ${FONT}`; ctx.fillText('UNKNOWN SIGNAL', cx, y0 + 18); ctx.fillStyle = '#8fa6c6'; ctx.font = `700 12px ${FONT}`; ctx.fillText('สัญญาณไม่ทราบประเภท', cx, y0 + 38);
    const gx = cx - 36, gy = y0 + 98, B = .5 + .5 * Math.sin(t * 1.3) * Math.sin(t * .53 + 1);   // slow irregular breathing of the rings
    for (let i = 0; i < 5; i++) { const r = (13 + i * 14) * (1 + (.05 + .03 * i) * k * Math.sin(t * (1.1 + .37 * i) + i * 2 + 1.5 * B)), a = (.5 - i * .07) * (.65 + .35 * flick10(t, i + 2)); ctx.strokeStyle = i % 2 ? `rgba(160,150,225,${a})` : `rgba(120,215,205,${a})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(gx, gy, r, 0, TAU); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(120,215,205,.22)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx - 84, gy); ctx.lineTo(gx + 84, gy); ctx.moveTo(gx, gy - 62); ctx.lineTo(gx, gy + 62); ctx.stroke();
    for (let i = 0; i < 7; i++) { const ph = hash(i * 3.3) * TAU, rr = 20 + 52 * hash(i * 1.9), a = ph + t * (.12 + .1 * hash(i * 7.7)) * (i % 2 ? -1 : 1), on = flick10(t, i + 9); ctx.fillStyle = `rgba(210,232,246,${.7 * on})`; ctx.beginPath(); ctx.arc(gx + Math.cos(a) * rr, gy + Math.sin(a) * rr * .85, 1.8 + 1.4 * hash(i), 0, TAU); ctx.fill(); }   // drifting points
    const wy = y0 + 160; ctx.strokeStyle = 'rgba(200,236,232,.9)'; ctx.lineWidth = 1.6; ctx.beginPath();
    for (let i = 0; i <= 78; i++) { const px = cx - 126 + i * 3.23, s = Math.floor(t * 9 + i * .5), amp = (hash(s * 1.7 + i) < .12 ? 16 : 3.4) * k * (.4 + hash(s * .37 + i * 2.1)), py = wy + (hash(i * 3.7 + s) - .5) * 2 * amp; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();   // jerky, never periodic
    /* depth gauge: the marker sits low, under the room */
    const gxr = cx + 112; ctx.strokeStyle = 'rgba(143,166,198,.5)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(gxr, y0 + 56); ctx.lineTo(gxr, y0 + 140); ctx.stroke(); for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(gxr - 4, y0 + 56 + i * 16.8); ctx.lineTo(gxr + 4, y0 + 56 + i * 16.8); ctx.stroke(); }
    ctx.fillStyle = `rgba(190,170,240,${.6 + .35 * flick10(t, 4)})`; ctx.fillRect(gxr - 7, y0 + 128 + 3 * Math.sin(t * 1.9), 14, 5); ctx.fillStyle = '#8fa6c6'; ctx.font = `700 10px ${FONT}`; ctx.fillText('LOWER', gxr - 2, y0 + 150); ctx.globalAlpha = 1; });
  screenFinish30(t);
}
/* ---------- live room pieces ---------- */
const scrMode30 = si => si === 0 ? 0 : si === 1 ? 1 : 2;
function room30(t, si) {
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#090d10'; ctx.fillRect(0, 0, W, H);
  pushCam(1); ctx.drawImage(E10.room, -460, -540, 920, 1360);
  [screenA30, screenB30, screenC30][scrMode30(si)](t); ctx.restore();
  /* pale uneven light: ceiling fixtures (never periodic, no sparks) + the screen's glow on the wall / desk / floor */
  pushCam(1); const S = X30.scr, f = flk30(t), mode = scrMode30(si);
  [-250, 20, 280].forEach((lx, i) => { const fl = flick10(t, 20 + i); lightPatch(lx, -392, 150, .34 * fl, '#a8dccd'); lightPatch(lx, -300, 300, .1 * fl, '#8cc4bc'); lightPatch(lx, GROUND - 20, 250, .075 * fl, '#bfe2da', .3); });
  const gc = mode === 2 ? '#9db4e8' : '#9fd8d0'; lightPatch(S.x + S.w / 2, S.y + S.h / 2, 260, .3 * f, gc); lightPatch(S.x + S.w / 2, 220, 200, .12 * f, gc, .35); lightPatch(S.x + S.w / 2 + 30, GROUND + 14, 240, .11 * f, gc, .3);
  ctx.restore();
}
/* the tablet on the side table: lies there until 79.62, is lifted by the lead's near hand, then slips behind his body into the pack (hidden by it) */
const TAB30 = { x: X30.tableX - 6, y: 211, lift0: 79.52, lift1: 79.98, stow0: 80.30, stow1: 80.62 };
function tablet30(t, st, phase) {   // phase 0: lying / in hand (drawn before the cast) · the stowed part is drawn before the cast too (behind his back)
  let x = TAB30.x, y = TAB30.y, r = 0, a = 1; const lift = ss(TAB30.lift0, TAB30.lift1, t), stow = ss(TAB30.stow0, TAB30.stow1, t);
  if (lift > 0 && st) { const h = wp(st, 'hN'); x = lerp(x, h[0] + 6 * st.fw, lift); y = lerp(y, h[1] + 4, lift); r = -.5 * lift; }
  if (stow > 0 && st) { const sN = wp(st, 'neck'); x = lerp(x, sN[0] - 26 * st.fw, stow); y = lerp(y, sN[1] + 40, stow); r = lerp(r, -.2, stow); }
  pushCam(1); ctx.translate(x, y); ctx.rotate(r); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-19, 2, 40, 4); ctx.fillStyle = '#10171b'; ctx.beginPath(); ctx.roundRect(-20, -3, 40, 6, 2); ctx.fill(); ctx.fillStyle = '#1a3a3c'; ctx.fillRect(-17, -2.4, 34, 2.6); ctx.fillStyle = 'rgba(160,215,208,.3)'; ctx.fillRect(-15, -2, 22, 1.2); ctx.restore();
}
/* ---------- emotion popups, drawn in code only (no text, no emoji) ---------- */
function glyph30(kind, k) {   // origin = centre of the glyph, about 34 px tall
  const c = ctx; c.lineCap = 'round'; c.lineJoin = 'round';
  const dark = (fn, lw) => { c.strokeStyle = 'rgba(8,12,16,.8)'; c.lineWidth = lw + 4; fn(); c.stroke(); };
  if (kind === 'bang') { const fn = () => { c.beginPath(); c.moveTo(0, -15); c.lineTo(0, 4); }; dark(fn, 6); c.strokeStyle = '#f6eccb'; c.lineWidth = 6; fn(); c.stroke(); c.fillStyle = 'rgba(8,12,16,.8)'; c.beginPath(); c.arc(0, 14, 5.8, 0, TAU); c.fill(); c.fillStyle = '#f6eccb'; c.beginPath(); c.arc(0, 14, 3.6, 0, TAU); c.fill(); }
  else if (kind === 'ques') { const fn = () => { c.beginPath(); c.arc(0, -8, 8.5, Math.PI * 1.08, Math.PI * 2.45); c.lineTo(0, 3); }; dark(fn, 5.6); c.strokeStyle = '#e8f0f6'; c.lineWidth = 5.6; fn(); c.stroke(); c.fillStyle = 'rgba(8,12,16,.8)'; c.beginPath(); c.arc(0, 14, 5.4, 0, TAU); c.fill(); c.fillStyle = '#e8f0f6'; c.beginPath(); c.arc(0, 14, 3.4, 0, TAU); c.fill(); }
  else if (kind === 'dots') { for (let i = 0; i < 3; i++) { const by = -3 * Math.sin(k * 7 - i * .9) * Math.min(1, k * 3); c.fillStyle = 'rgba(8,12,16,.8)'; c.beginPath(); c.arc(-14 + i * 14, 4 + by, 6.2, 0, TAU); c.fill(); c.fillStyle = '#e8eef2'; c.beginPath(); c.arc(-14 + i * 14, 4 + by, 4, 0, TAU); c.fill(); } }
  else if (kind === 'sweat') { const fn = () => { c.beginPath(); c.moveTo(0, -15); c.quadraticCurveTo(11, 2, 0, 11); c.quadraticCurveTo(-11, 2, 0, -15); c.closePath(); }; dark(fn, 2); fn(); c.fillStyle = '#bfe6fa'; c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(-3.2, 1.5, 1.8, 3.6, .3, 0, TAU); c.fill(); }
}
function popups30(t, P) {
  for (const p of POP30) { const t1 = popEnd30(p); if (t < p[2] || t > t1) continue; const st = p[0] === 'M' ? P.M : P.L, h = wp(st, 'head'), sc = st.sc || 1;
    pushCam(1); popup(t, p[2], t1, h[0] + st.fw * 6, h[1] - 74 * sc, u => glyph30(p[1], u), 1.0); ctx.restore(); }
}
/* ---------- acting ---------- */
const bump30 = (t, c, w) => Math.exp(-Math.pow((t - c) / w, 2));
const LEAD_WALK30 = [[X30.leadStart, X30.leadStop, 53.50, 57.30]];                         // 3a: from the side table to the medic
const LEAD_OUT30 = [[X30.leadStop, 128, 77.25, 78.95], [128, 292, 78.95, 81.03]];         // 3d: out toward the door, the second stretch faster
const MED_OUT30 = [[X30.medX, 52, 78.10, 80.45]];
function cast30(t, si) {
  const out = si === 3, fw = out ? 1 : -1, sp = spk30(t), env = (envAt(t) || 0), nod = n => (sp.name === n ? env * sp.w : 0);
  const Wl = walkSegs(t, out ? LEAD_OUT30 : LEAD_WALK30, fw), Wlb = walkSegs(t - .06, out ? LEAD_OUT30 : LEAD_WALK30, fw), Wm = out ? walkSegs(t, MED_OUT30, fw) : { X: X30.medX, LG: standLG(fw, .5), walking: false, D: 0 }, Wmb = out ? walkSegs(t - .06, MED_OUT30, fw) : Wm;
  const Xl = out ? Wl.X : (t < 53.5 ? X30.leadStart : Wl.X), Xm = Wm.X;
  const AL = armsAt9(Wl.D, t, 9, walkF9(Wl, Wlb), .3), AM = armsAt9(Wm.D || 0, t, 9, out ? walkF9(Wm, Wmb) : 0, .26);
  const walkL = Wl.walking ? 1 : 0, walkM = Wm.walking ? 1 : 0;
  const breath = (ph, a) => a * Math.sin(2.3 * t + ph), shift = (ph, a) => a * Math.sin(.4 * t + ph) * (1 - walkL);
  const toLead = sp.name === 'หัวหน้าทีม' ? sp.w : 0, toMed = sp.name === 'สมาชิกทีม' ? sp.w : 0;
  /* gaze: a = facing direction (toward the screen on the left in 3a–3c, toward the door in 3d), "back" turns the head over the shoulder toward the other person */
  const medBack = ss(53.45, 53.9, t) * (1 - ss(60.0, 60.4, t)) + .75 * ss(63.8, 64.2, t) * (1 - ss(66.9, 67.3, t));   // she turns to the lead to report; later to the screen again
  /* medic */
  const medLook = out ? lerp(.85, .55, ss(78.0, 78.6, t)) : lerp(lerp(.85, -.7, clamp(medBack)), -.55, toLead * .6 + (t > 57.3 && t < 59.0 ? .5 : 0)) + .06 * Math.sin(t * 1.7);
  const lookYm = .22 * (1 - ss(53.45, 53.9, t)) + .1 * ss(53.9, 54.4, t) * (1 - ss(60.2, 60.8, t)) + .22 * ss(60.4, 61.0, t) * (1 - ss(63.6, 64.2, t)) + .12 * Math.sin(t * .9);
  const mBase = { kind: 'medic', X: Xm, Y: GROUND - 6, fw, LG: Wm.LG, dir: .5, lean: .03 + breath(.4, .007) + .02 * nod('สมาชิกทีม') + (out ? .05 * walkM : 0), hx: shift(.3, 2.6), tilt: -.02 + .05 * nod('สมาชิกทีม') + .02 * Math.sin(t * .7), CE: crewE(MED_E30, t), mouth: mouth30(t, 'สมาชิกทีม'),
    look: medLook, lookY: lookYm, rim: .4, rimCol: '#a8d4d0', wind: 0, rimA: .2, an: AM.an, af: AM.af, hN: 'relax', hF: 'relax' };
  /* her hands: points at the screen on "ประตูล่าง…" (T1), open palm on T2, points down on T3 ("ใต้ห้องล่าง") — only the near arm, and only while the line runs */
  const gK = (a, b) => ss(a - .15, a + .35, t) * (1 - ss(b - .2, b + .45, t));
  const HANG = [-4, 104], pT1 = gK(54.9, 56.5), pT2 = gK(60.0, 62.8), pT3 = gK(73.4, 75.9), gs = [[pT1, [72, -66], 'point'], [pT2, [52, 8], 'open'], [pT3, [60, 70], 'point']];
  const tgtM = HANG.slice(); let kM = 0, hN = 'relax'; for (const [k, tg, h] of gs) if (k > .001) { tgtM[0] += k * (tg[0] - HANG[0]); tgtM[1] += k * (tg[1] - HANG[1]); kM += k; if (k > .5) hN = h; }
  const idleA = .03 * Math.sin(t * 1.3) * (1 - Math.min(1, kM));   // the hands are never frozen
  const M = crewSt(t, Object.assign({}, mBase, kM > .001 ? { tN: tgtM } : { an: [AM.an[0] + idleA, AM.an[1] + idleA * 1.5] }, { af: [AM.af[0] + .025 * Math.sin(t * 1.1 + 1), AM.af[1] + .03 * Math.sin(t * 1.4)], hN }));
  /* lead */
  const hold = 1 - ss(53.3, 53.8, t);   // 51.48–53.5: at the side table, head down over the tablet (reading), then looks up at "หัวหน้าคะ"
  const leadLook = out ? lerp(.85, .9, ss(77.3, 78, t)) : lerp(.85, .85, 0) + (hold > 0 ? -.05 * hold : 0) - .08 * toMed * (t > 59 ? 1 : 0) + .05 * Math.sin(t * 1.3 + 1);
  const lookYl = out ? .02 : (.34 * hold - .12 * ss(53.8, 54.4, t) * (1 - ss(58.4, 59.2, t)) + .3 * ss(59.4, 60.2, t) * (1 - ss(63.9, 64.2, t)) + .2 * ss(64.2, 64.6, t) * (1 - ss(65.8, 66.2, t)) + .22 * ss(68.9, 69.5, t) * (1 - ss(77.0, 77.4, t)));
  const lBase = { kind: 'lead', X: Xl, Y: GROUND - 12, fw, LG: Wl.LG, dir: .45, lean: (Wl.walking ? .06 : .02) + breath(1.7, .007) + .025 * nod('หัวหน้าทีม') + .03 * bump30(t, 64.3, .6) + (out ? .05 * walkL : 0) + .03 * hold, hx: shift(1.9, 3), tilt: .03 * Math.sin(t * .6 + 1) + .05 * nod('หัวหน้าทีม') - .04 * ss(59.4, 60.2, t) * (1 - ss(63.9, 64.2, t)), CE: crewE(LEAD_E30, t), mouth: mouth30(t, 'หัวหน้าทีม'),
    look: leadLook, lookY: lookYl, rim: .4, rimCol: '#a8d4d0', wind: 0, rimA: .2, pack: true, an: AL.an, af: AL.af, hN: 'relax', hF: 'relax' };
  /* his hands: thinking pose (near hand to the chin, far arm folded in) through 3b; a cut-off chop of the hand on L2; reaches the tablet on the table in 3d; hands never frozen */
  const think = ss(59.5, 60.3, t) * (1 - ss(65.9, 66.5, t)), chop = ss(66.3, 66.7, t) * (1 - ss(68.0, 68.5, t)), rd = ss(79.2, 79.55, t) * (1 - ss(80.0, 80.4, t));
  const gl = [[think, [24, -30], 'grip'], [chop, [64, 18], 'open'], [rd, [74, 100], 'grip']], tgtL = HANG.slice(); let kL = 0, hhN = 'relax';
  for (const [k, tg, h] of gl) if (k > .001) { tgtL[0] += k * (tg[0] - HANG[0]); tgtL[1] += k * (tg[1] - HANG[1]); kL += k; if (k > .5) hhN = h; }
  const idleL = .025 * Math.sin(t * 1.1 + 2) * (1 - Math.min(1, kL)) * (1 - walkL);
  const L = crewSt(t, Object.assign({}, lBase, kL > .001 ? { tN: tgtL } : { an: [AL.an[0] + idleL, AL.an[1] + idleL * 1.4] }, { af: [AL.af[0] + .02 * Math.sin(t * 1.3 + .5) * (1 - think), AL.af[1] + .025 * Math.sin(t * 1.6) * (1 - think)], hN: hhN, hF: 'relax' }));
  return { M, L, spk: sp };
}
function drawCast30(P) {
  const list = [P.M, P.L].sort((a, b) => a.Y - b.Y); pushCam(1);
  for (const s of list) { contactShadow(s.X + 4, s.Y + 14, 150 * (s.sc || 1), .3); drawCrew(ctx, s.X, s.Y, s.sc, s); }
  ctx.restore();
}
function ep10S3(t, si) {   // si 0..3 = 3a..3d
  const fk = zoomK30(t), ZK = ZMAX30 * fk, sp = spk30(t); let cam;
  const Pp = cast30(t, si), spX = sp.name === 'สมาชิกทีม' ? Pp.M.X : sp.name === 'หัวหน้าทีม' ? Pp.L.X : (Pp.M.X + Pp.L.X) / 2, mid = (Pp.M.X + Pp.L.X) / 2;
  const aim = (wx, wy, sx, sy, z) => camOn(lerp(wx, spX, .3 * fk), wy, sx, sy, z * (1 + ZK));
  if (si === 0) { const u = eio(clamp((t - 51.48) / 7.45)); cam = aim(lerp(-6, 2, u), GROUND - 112, W * .5, H * .5, lerp(1.12, 1.17, u)); }
  else if (si === 1) { const u = eio(clamp((t - X30.cut3b) / 9.97)); cam = aim(lerp(-62, -50, u), GROUND - 172, W * .5, H * .5, lerp(1.3, 1.38, u)); }
  else if (si === 2) { const u = eio(clamp((t - X30.cut3c) / 7.83)); cam = aim(lerp(-38, -30, u), GROUND - 135, W * .5, H * .5, lerp(1.22, 1.28, u)); }
  else { const u = clamp((t - X30.cut3d) / 4.3), g = u * u * (1.6 - .6 * u) / 1; cam = aim(lerp(6, 168, g), GROUND - 118, W * .5, H * .5, lerp(1.2, 1.27, u)); }   // the track speeds up (quadratic)
  window.ZK30 = { t, k: fk, zoomX: 1 + ZK, speaker: sp.name };
  const q = .03; setCam(t, Object.assign(cam, { shake: .08 + .05 * q, rotation: .05 * D2R * Math.sin(t * .4) }));
  room30(t, si);
  const P = cast30(t, si);
  /* the tablet: before the cast (lying on the table / behind his back once stowed) */
  if (!(t >= TAB30.lift0 && t < TAB30.stow0)) tablet30(t, P.L);
  drawCast30(P);
  if (t >= TAB30.lift0 && t < TAB30.stow0) tablet30(t, P.L);   // in his hand: in front of the body
  faceLights7(P.M, .16, '#a8e0d8'); faceLights7(P.L, .16, '#a8e0d8');
  popups30(t, P); window.CAST30 = P; window.CAST10 = null;
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.fillStyle = 'rgba(4,8,10,.1)'; ctx.fillRect(0, 0, W, H);
  lap('s301');
}
const SHOTS30 = [
  { t0: window.CAPTIONS_EMB.scene_starts[2], t1: X30.cut3b, n: '3a station room: wall screen "ประตูล่าง กำลังเปิด" · the lead walks over from the side table · T1 53.68 · L1 57.67', f: t => ep10S3(t, 0) },
  { t0: X30.cut3b, t1: X30.cut3c, n: '3b wall screen close: "ไม่มีคำสั่งเข้าระบบ", the bar moves by itself · the lead thinking · T2 59.40 · react 64.11 · L2 66.25', f: t => ep10S3(t, 1) },
  { t0: X30.cut3c, t1: X30.cut3d, n: '3c both at the screen: UNKNOWN SIGNAL (abstract graph) · react 69.53 · T3 72.06', f: t => ep10S3(t, 2) },
  { t0: X30.cut3d, t1: window.CAPTIONS_EMB.scene_starts[3], n: '3d the lead picks up the tablet, orders the walk, both start out of the room · L3 77.39 · dissolve into scene 4', f: t => ep10S3(t, 3) },
];
