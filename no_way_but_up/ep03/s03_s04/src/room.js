/* NO WAY BUT UP EP.03 — S03/S04 shared hospital room (single room, curtain, bedside table, vitals monitor) + bed/Natee stage.
   World = un-zoomed 1080x1920 frame. Bed floor line BY, bed centre BX, scale BSC. Scene files only; modules untouched. */
const BSC = 2.0, BX = 560, BY = 1560, FLOORY = 1410, BEDZ = .97, MHU = 118 * BEDZ, MH_PX = MHU * BSC, CYB = BY - MH_PX, SINK = 4;   // BEDZ: bed prop size so the mattress is ~118% of Natee's height (384 / 325 units)
let BED = null;
const bedObjOld = ha => { if (!BED) BED = NWBU_PROPS.hospitalBed({ fw: 1, blanket: true, blanketCol: '#cfe2ee', sheet: '#f3f6f7', iv: true, ivLevel: .7, headAngle: ha }); return BED; };

/* ---- phone prop (drawn upright at world pos; screen drawn separately) ---- */
function phoneBody(c, x, y, w, h, ang, fn) { c.save(); c.translate(x, y); c.rotate(ang || 0); c.fillStyle = '#12161d'; rr(c, -w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 40); c.fill(); c.strokeStyle = '#3a4250'; c.lineWidth = 3; c.stroke(); c.save(); rr(c, -w / 2, -h / 2, w, h, 32); c.clip(); c.translate(-w / 2, -h / 2); fn(c, w, h); c.restore(); c.restore(); }

/* ---- static room layer (cached). night 0 = evening fluorescent, 1 = night (dim) ---- */
function roomLayer(night) {
  return BGcache('room' + night, 0, 0, g => {
    const wall = night ? ['#8f9ba0', '#7b878d'] : ['#e3ebec', '#d3dedf'], flo = night ? ['#6d726f', '#4a4d4b'] : ['#bdc6c4', '#98a19f'];
    let gr = g.createLinearGradient(0, -200, 0, FLOORY); gr.addColorStop(0, wall[0]); gr.addColorStop(1, wall[1]); g.fillStyle = gr; g.fillRect(-100, -200, 1300, FLOORY + 200);
    concrete(g, -100, -200, 1300, FLOORY + 200, 'rgba(0,0,0,0)', 7, 1800);
    g.fillStyle = night ? '#6c8a8a' : '#a6c9c6'; g.fillRect(-100, 1000, 1300, FLOORY - 1000); g.fillStyle = night ? '#5f7b7b' : '#8fb6b3'; g.fillRect(-100, 996, 1300, 8);   // wainscot band + rail
    g.fillStyle = night ? '#1b2530' : '#2a3544'; g.fillRect(-100, 1000, 1300, 3);
    gr = g.createLinearGradient(0, FLOORY, 0, 2100); gr.addColorStop(0, flo[0]); gr.addColorStop(1, flo[1]); g.fillStyle = gr; g.fillRect(-100, FLOORY, 1300, 1400);
    g.strokeStyle = night ? 'rgba(10,20,20,.35)' : 'rgba(60,70,70,.28)'; g.lineWidth = 2.5; for (let i = -6; i < 14; i++) { g.beginPath(); g.moveTo(540 + i * 90, FLOORY); g.lineTo(540 + i * 250, 2500); g.stroke(); } for (let j = 1; j < 7; j++) { const y = FLOORY + 1090 * Math.pow(j / 7, 1.6); g.beginPath(); g.moveTo(-100, y); g.lineTo(1180, y); g.stroke(); }
    g.fillStyle = night ? '#46544f' : '#7e8b88'; g.fillRect(-100, FLOORY - 22, 1300, 22);   // skirting
    // small dark window (right, high)
    const WX = 720, WY = 300, WW = 260, WH = 330; gr = g.createLinearGradient(0, WY, 0, WY + WH); gr.addColorStop(0, '#12182a'); gr.addColorStop(1, '#232c44'); g.fillStyle = gr; g.fillRect(WX, WY, WW, WH);
    g.fillStyle = 'rgba(255,214,150,.55)'; for (let i = 0; i < 9; i++) { g.fillRect(WX + 20 + hash(i) * 210, WY + 200 + hash(i + 4) * 100, 5, 5); }   // distant city lights
    g.strokeStyle = night ? '#9aa5a7' : '#f4f8f8'; g.lineWidth = 14; g.strokeRect(WX, WY, WW, WH); g.lineWidth = 8; g.beginPath(); g.moveTo(WX + WW / 2, WY); g.lineTo(WX + WW / 2, WY + WH); g.stroke(); g.fillStyle = night ? '#8b9697' : '#e6eded'; g.fillRect(WX - 14, WY + WH, WW + 28, 14);
    // ceiling edge + fluorescent panel (top, partly out of frame)
    g.fillStyle = night ? '#9aa6a8' : '#f2f6f6'; g.fillRect(-100, -200, 1300, 215); g.fillStyle = night ? '#70797b' : '#c9d3d4'; g.fillRect(-100, 15, 1300, 8);
    g.fillStyle = night ? '#d9d6bd' : '#ffffff'; rr(g, 150, -10, 780, 38, 8); g.fill(); g.strokeStyle = '#8c9798'; g.lineWidth = 3; g.stroke();
    // wall monitor bracket + vitals monitor (right of bed head, on the wall)
    g.fillStyle = '#2a3340'; rr(g, 700, 742, 270, 190, 14); g.fill(); g.fillStyle = '#0c1118'; rr(g, 714, 756, 242, 150, 8); g.fill();
    g.strokeStyle = '#59616c'; g.lineWidth = 6; g.beginPath(); g.moveTo(835, 932); g.lineTo(835, 1000); g.stroke();
    if (night) {   // bedside reading lamp on a wall arm over the bed head: arm + shade, light cone is added in lightOverlay
      g.strokeStyle = '#2a3340'; g.lineWidth = 10; g.beginPath(); g.moveTo(330, 700); g.lineTo(330, 760); g.lineTo(440, 760); g.stroke(); g.fillStyle = '#2a3340'; rr(g, 316, 690, 28, 40, 6); g.fill();
      g.fillStyle = '#c9cdd2'; g.strokeStyle = '#1c2232'; g.lineWidth = 4; g.beginPath(); g.moveTo(402, 748); g.lineTo(486, 748); g.lineTo(506, 806); g.lineTo(382, 806); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffd9a0'; g.beginPath(); g.ellipse(444, 806, 62, 9, 0, 0, TAU); g.fill();
    }
    // wall socket, handrail, call button
    g.fillStyle = '#d9e0e0'; rr(g, 1010, 1100, 46, 46, 6); g.fill(); g.strokeStyle = '#8c9798'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#3a4250'; g.fillRect(1022, 1114, 8, 18); g.fillRect(1036, 1114, 8, 18);
    g.strokeStyle = night ? '#7d8788' : '#b4bfbf'; g.lineWidth = 18; g.beginPath(); g.moveTo(-100, 1160); g.lineTo(1180, 1160); g.stroke(); g.strokeStyle = night ? '#98a3a4' : '#d9e3e3'; g.lineWidth = 8; g.beginPath(); g.moveTo(-100, 1156); g.lineTo(1180, 1156); g.stroke();
  });
}
/* curtain divider (left, foreground): ceiling track + pleated cloth, slightly translucent pattern */
function curtain(c, night, drawW) {
  const x1 = drawW || 90; let gr = c.createLinearGradient(0, 0, x1, 0); gr.addColorStop(0, night ? '#7f9c9b' : '#bcd8d6'); gr.addColorStop(1, night ? '#6a8786' : '#a5c6c4');
  c.fillStyle = gr; c.fillRect(-100, 15, x1 + 100, 1450); c.fillStyle = night ? '#516a69' : '#86aaa8'; c.fillRect(-100, 1380, x1 + 100, 85);   // mesh-lower band
  c.strokeStyle = night ? 'rgba(30,50,50,.4)' : 'rgba(70,110,108,.38)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { const x = -60 + i * 30; c.beginPath(); c.moveTo(x, 15); c.bezierCurveTo(x + 6, 400, x - 5, 900, x + 2, 1465); c.stroke(); }
  c.fillStyle = night ? 'rgba(20,30,30,.2)' : 'rgba(60,100,98,.14)'; c.fillRect(x1 - 26, 15, 26, 1450);
  c.fillStyle = night ? '#9aa5a6' : '#cfd9d9'; c.fillRect(-100, 10, 1300, 12); c.fillStyle = '#5b6667'; c.fillRect(-100, 20, 1300, 3);
}
/* bedside table (behind the bed foot area at right): top, drawer, shelf */
function table(c, x, y, night) {   // x = left edge, y = floor
  const w = 240, th = 330; c.save(); c.fillStyle = night ? '#6e6a5e' : '#d8d2c0'; c.strokeStyle = '#1c2232'; c.lineWidth = 4;
  rr(c, x, y - th, w, 22, 5); c.fill(); c.stroke(); c.fillStyle = night ? '#5a574e' : '#c6bfab'; rr(c, x + 8, y - th + 22, w - 16, 100, 4); c.fill(); c.stroke(); c.fillStyle = '#8f99a3'; rr(c, x + w / 2 - 36, y - th + 62, 72, 12, 6); c.fill();
  c.fillStyle = night ? '#5a574e' : '#c6bfab'; rr(c, x + 8, y - th + 132, w - 16, 170, 4); c.fill(); c.stroke(); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x + 20, y - th + 142, w - 40, 140);
  c.fillStyle = '#39414f'; for (const lx of [x + 6, x + w - 18]) { c.fillRect(lx, y - 20, 12, 20); } c.restore();
}
/* water jug + cup on the table top (props that are in the room: plain, no brand) */
function tableTop(c, x, ty) { c.save(); c.strokeStyle = '#1c2232'; c.lineWidth = 3; c.fillStyle = 'rgba(190,225,240,.7)'; rr(c, x + 20, ty - 78, 52, 78, 8); c.fill(); c.stroke(); c.fillStyle = 'rgba(120,180,215,.6)'; c.fillRect(x + 23, ty - 50, 46, 46); c.fillStyle = '#e4ecef'; rr(c, x + 150, ty - 46, 40, 46, 6); c.fill(); c.stroke(); c.restore(); }
/* vitals monitor screen (live): ECG trace scrolling slowly, no flashing */
function monitorLive(c, t, night) {
  c.save(); const x0 = 714, y0 = 756, w = 242, h = 150; c.beginPath(); c.rect(x0, y0, w, h); c.clip();
  c.fillStyle = '#071014'; c.fillRect(x0, y0, w, h); c.strokeStyle = '#46e08a'; c.lineWidth = 3.2; c.shadowColor = '#46e08a'; c.shadowBlur = 8; c.beginPath();
  for (let i = 0; i <= 120; i++) { const px = x0 + i * w / 120, ph = ((i / 120) * 2.4 - t * .9); const q = ph - Math.floor(ph); let v = 0; if (q > .3 && q < .36) v = -26 * Math.sin((q - .3) / .06 * Math.PI) ; else if (q > .36 && q < .4) v = 12; else if (q > .5 && q < .62) v = -7 * Math.sin((q - .5) / .12 * Math.PI); const py = y0 + 50 + v; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
  c.shadowBlur = 0; c.fillStyle = '#46e08a'; c.font = `800 44px ${FONT}`; c.textAlign = 'left'; c.fillText('72', x0 + 16, y0 + 128); c.fillStyle = '#6fd0ff'; c.font = `700 26px ${FONT}`; c.fillText('98', x0 + 150, y0 + 128); c.fillStyle = 'rgba(70,224,138,.5)'; c.font = `600 18px ${FONT}`; c.fillText('bpm', x0 + 76, y0 + 128); c.restore();
}
/* lighting overlay: evening = soft cool overhead; night = dark with a warm lamp pool around (lx,ly) */
function lightOverlay(c, night, lx, ly, lamp) {
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  if (!night) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(1, 'rgba(20,40,60,.14)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  else { c.fillStyle = 'rgba(8,14,34,.36)'; c.fillRect(0, 0, W, H); if (lamp) { c.globalCompositeOperation = 'lighter'; const r = c.createRadialGradient(lx, ly, 30, lx, ly, 820); r.addColorStop(0, 'rgba(255,170,90,.3)'); r.addColorStop(.5, 'rgba(255,140,60,.12)'); r.addColorStop(1, 'rgba(255,140,60,0)'); c.fillStyle = r; c.fillRect(0, 0, W, H); } }
  c.restore();
}
/* ===== THE bed prop (single function used by every shot with a bed, S03 and S04) =====
   Reference (Natee 325 units = 100%): mattress 384 u long (118%), ~12% thick (frame+mattress 39 u), pillow 114x30 u (35% x 9%) flush to the head end,
   IV stand 341 u (105%), bag 33x47 u. Same scale (BSC*BEDZ) in every shot; close-ups = camera zoom only.
   o: { bx, by, sc, rc (recline), st (pose overrides), ivTo, back(c), front(c,r) } */
const _beds = {};
function bedFor(ha) { const k = Math.round(ha * 100); return _beds[k] || (_beds[k] = NWBU_PROPS.hospitalBed({ fw: 1, size: BEDZ, blanket: true, blanketCol: '#cfe2ee', sheet: '#f3f6f7', iv: true, ivLevel: .7, headAngle: ha })); }
function bedScene(c, o) {
  const sc = o.sc || BSC, bx = o.bx === undefined ? BX : o.bx, by = o.by === undefined ? BY : o.by, rc = o.rc || 0;
  const st = Object.assign(P7.pose('lieBed', { side: -1, recline: rc }), o.st || {}), ha = Math.PI / 2 - Math.abs(st.rot), bed = bedFor(ha), mh = bed.mattressH * sc, cy = by - mh + SINK;
  bed.draw(c, bx, by, sc, 'back');
  // pillow (35% x 9%) on the raised back section, flush to the head end
  c.save(); c.translate(bx, by); c.scale(sc * BEDZ, sc * BEDZ); c.translate(-24, -(118 - 26)); c.rotate(ha); c.fillStyle = '#f8fafb'; c.strokeStyle = '#1c2232'; c.lineWidth = 2.8; c.beginPath(); c.roundRect(-186, -54, 114, 30, 14); c.fill(); c.stroke();
  c.fillStyle = 'rgba(130,150,170,.3)'; c.beginPath(); c.roundRect(-182, -38, 106, 11, 5); c.fill(); c.restore();
  if (o.back) o.back(c);
  // contact: soft cast shadow + dent under the body
  const sil = silhouette(g => N7.draw(g, bx, cy, sc, st), 'rgba(20,34,50,1)'); c.save(); c.globalAlpha = .28; c.drawImage(sil, 4, 9); c.restore();
  c.save(); c.fillStyle = 'rgba(40,60,80,.2)'; c.beginPath(); c.ellipse(bx - 20 * sc, by - mh + 6, 88 * sc * BEDZ, 6, 0, 0, TAU); c.fill(); c.restore();
  N7.draw(c, bx, cy, sc, st); const r = { st, bed, cy, bx, by, sc, mh };
  bed.draw(c, bx, by, sc, 'front');
  const wr = joint(st, 'wrN', bx, cy, sc); if (o.iv !== false) ivTube(c, bx, by, sc, o.ivTo || [wr[0], wr[1]], mh);
  if (o.front) o.front(c, r);
  return r;
}
/* IV tube routed along the near mattress edge (never across the face/torso): bag outlet -> down the stand -> along the bed side -> up to the wrist. */
function ivTube(c, bx, by, sc, to, mh) {
  const z = BEDZ, p0 = [bx - 228 * z * sc, by - 296 * z * sc], yb = by - mh + 34 * z * sc, sag = 14 * sc;
  c.save(); c.lineCap = c.lineJoin = 'round'; const path = () => { c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p0[0] + 2, yb - 40 * sc); c.bezierCurveTo(p0[0] + 4, yb + 24 * sc, p0[0] + 70 * sc, yb + sag, (p0[0] + to[0]) / 2, yb + sag); c.bezierCurveTo(to[0] - 20 * sc, yb + sag * .6, to[0] - 8 * sc, to[1] + 30 * sc, to[0], to[1]); };
  c.strokeStyle = '#1c2232'; c.lineWidth = 3.8 * sc; path(); c.stroke(); c.strokeStyle = 'rgba(232,244,250,.92)'; c.lineWidth = 1.8 * sc; path(); c.stroke();
  c.fillStyle = '#f4f1e8'; c.strokeStyle = '#1c2232'; c.lineWidth = 1.6 * sc; c.beginPath(); c.roundRect(to[0] - 9 * sc, to[1] - 4.5 * sc, 18 * sc, 9 * sc, 2 * sc); c.fill(); c.stroke(); c.restore();
}

const _bgc = {};
function BGcache(key, w, h, fn) { return _bgc[key] || (_bgc[key] = layer(-100, -200, 1300, 2800, 1.0, fn)); }
function headW(st, x, fy, sc) { return joint(st, 'head', x, fy, sc); }
function frameHead(c, st, x, fy, sc, z, hx, hy) { const h = headW(st, x, fy, sc); camera(c, h[0] + (.5 - hx) * W / z, h[1] + (.5 - hy) * H / z, z); }
/* the whole hospital room + bed + props in world space for the current light mood (night 0/1) */
function stageRoom(c, night, t, bo) {
  roomLayer(night).draw(c); table(c, 840, 1520, night); tableTop(c, 840, 1520 - 330); monitorLive(c, t, night);
  return bedScene(c, bo);
}

/* warm cone of the bedside lamp (world space, additive): from the shade (304,810) over the pillow/chest */
function lampCone(c, a) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, 810, 0, 1500); g.addColorStop(0, `rgba(255,190,110,${.18 * a})`); g.addColorStop(1, 'rgba(255,170,90,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(402, 810); c.lineTo(486, 810); c.lineTo(780, 1500); c.lineTo(200, 1500); c.closePath(); c.fill(); c.restore(); }

function buzz(u) { const on = ((u * 1.6) % 1) < .62 ? 1 : 0; return on ? [Math.sin(u * 95) * 1, Math.sin(u * 83 + 1)] : [0, 0]; }
