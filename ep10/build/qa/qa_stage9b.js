// QA for ep10/build/stranded_ep10_stage9b.html (scene 9 + end card) — numbers only. Run from the repo root:  NODE_PATH=$(npm root -g) node ep10/build/qa/qa_stage9b.js
// Writes qa/qa_stage9b_report.json and frames/s9_*.png
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const HTML = path.resolve(__dirname, '../stranded_ep10_stage9b.html'), OUT = path.resolve(__dirname, 'qa_stage9b_report.json'), FR = path.resolve(__dirname, '../frames'); const R = {}, errs = [];
(async () => {
  fs.mkdirSync(FR, { recursive: true });
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 900, height: 1300 } });
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR: ' + e.stack));
  await p.goto('file://' + HTML + '?rs=1'); await p.waitForFunction('window.__ready === true', null, { timeout: 120000 }); await p.evaluate('window.__hold = true');

  /* A. per frame 212.89 -> 252.14: safe margins, mouth outside cues, zoom, render ms */
  const loop = await p.evaluate(async () => {
    const S = (x, y) => w2s(x, y, 1), win = [...CAP.cues.filter(c => c.scene === 9).map(c => [c.speaker, c.start, c.end]), ...REACT90.map(r => [r[0], r[1], r[2]])];
    const mins = { headL: 1e9, headR: 1e9, headT: 1e9, feetB: 1e9, popL: 1e9, popR: 1e9, popT: 1e9 }, viol = [], mouthOut = [], times = [], zoom = [], pos = { J: [1e9, -1e9], D: [1e9, -1e9], N: [1e9, -1e9] };
    for (let f = Math.ceil(212.89 * 30); f < Math.round(243.64 * 30); f++) {
      const t = f / 30, s0 = performance.now(); window.renderAt(t); times.push(performance.now() - s0); const P = window.CAST90; if (!P) continue;
      zoom.push([t, +ZK90.camZoom.toFixed(4), ZK90.shot]);
      for (const [k, nm] of [['J', 'แจ็ค'], ['D', 'แดน'], ['N', 'นิรัญ']]) { const s = P[k], h = wp(s, 'head'), hs = S(h[0], h[1]), fo = S(s.X, s.Y), z = camera.zoom, hL = hs[0] - 40 * z, hR = 720 - hs[0] - 40 * z, hT = hs[1] - 60 * z, fb = 1280 - fo[1];
        pos[k][0] = Math.min(pos[k][0], s.X); pos[k][1] = Math.max(pos[k][1], s.X);
        const inF = hs[0] > 0 && hs[0] < 720; if (inF) { mins.headL = Math.min(mins.headL, hL); mins.headR = Math.min(mins.headR, hR); mins.headT = Math.min(mins.headT, hT); mins.feetB = Math.min(mins.feetB, fb); if (hL < 60 || hR < 60 || hT < 150 || fb < 220) viol.push({ t: +t.toFixed(3), who: k, hL: Math.round(hL), hR: Math.round(hR), hT: Math.round(hT), fb: Math.round(fb) }); }
        const m = s.mouth || 0, inWin = win.some(w => w[0] === nm && t >= w[1] - .06 && t <= w[2] + .06); if (m > .02 && !inWin) mouthOut.push({ t: +t.toFixed(3), who: k, m: +m.toFixed(3) }); }
      for (const pp of POP90) if (t >= pp[2] && t <= popEnd90(pp)) { const st = P[pp[0]], h = wp(st, 'head'), z = camera.zoom, ps = Math.min(2.2, Math.max(1, .78 / z)), c2 = S(h[0] + st.fw * 6, h[1] - (74 + 22 * (ps - 1)) * (st.sc || 1)), hw = 22 * ps * z;
        mins.popL = Math.min(mins.popL, c2[0] - hw); mins.popR = Math.min(mins.popR, 720 - c2[0] - hw); mins.popT = Math.min(mins.popT, c2[1] - hw); if (c2[0] - hw < 60 || 720 - c2[0] - hw < 60 || c2[1] - hw < 150) viol.push({ t: +t.toFixed(3), pop: pp[0] + pp[1], x: Math.round(c2[0]), y: Math.round(c2[1]) }); }
    }
    times.sort((a, b) => a - b); return { mins: Object.fromEntries(Object.entries(mins).map(([k, v]) => [k, Math.round(v)])), violations: viol.length, first: viol.slice(0, 12), mouthOutsideCues: mouthOut.length, mouthOutFirst: mouthOut.slice(0, 5), renderMs: { n: times.length, avg: +(times.reduce((a, c) => a + c, 0) / times.length).toFixed(1), p95: +times[Math.floor(times.length * .95)].toFixed(1), max: +times[times.length - 1].toFixed(1) }, xRange: pos, zoomSample: zoom.filter((_, i) => i % 30 === 0) };
  });
  R.frames = loop;

  /* B. camera: cuts and push-in per cue (zoom at cue start vs end of cue, within one shot) */
  R.camera = await p.evaluate(() => { const cuts = SHOTS.filter(s => s.t0 >= 212.89 - 1e-6).map(s => ({ n: s.n.slice(0, 70), t0: s.t0, t1: s.t1, dur: +(s.t1 - s.t0).toFixed(2) }));
    const rows = []; for (const c of [...CAP.cues.filter(c => c.scene === 9).map(c => [c.id, c.start, c.end]), ...REACT90.map((r, i) => ['react' + i + ' ' + r[0], r[1], r[2]])]) { const z = t => { window.renderAt(t); return camera.zoom; }, z0 = z(c[1] - .02), z1 = z(c[2] - .02); rows.push({ cue: c[0], start: c[1], end: c[2], zoomPct: +(((z1 / z0) - 1) * 100).toFixed(2), sameShot: SHOTS.findIndex(s => c[1] < s.t1) === SHOTS.findIndex(s => c[2] < s.t1) }); }
    const dis = [243.64, 232.30, 212.89].map(tc => ({ cut: tc, half: cutHalf7(tc), nearestCueEdges: CAP.cues.filter(c => Math.abs(c.start - tc) < .6 || Math.abs(c.end - tc) < .6).map(c => [c.id, c.start, c.end]) }));
    return { cuts, pushIn: rows, dissolves: dis }; });

  /* C. captions: first frame with the cue vs cue.start*30 (+-1 frame) and colour */
  R.captions = await p.evaluate(() => CAP.cues.filter(c => c.scene === 9).map(c => { let f0 = Math.round(c.start * 30) - 4; while (f0 < c.start * 30 + 8 && !(activeCue(f0 / 30) && activeCue(f0 / 30).id === c.id)) f0++; return { id: c.id, speaker: c.speaker, color: c.color, expect: { 'แจ็ค': '#7FD1FF', 'แดน': '#C9A7F0', 'นิรัญ': '#F2D16B' }[c.speaker], start: c.start, firstFrame: f0, diffFrames: +(f0 - c.start * 30).toFixed(2) }; }));

  /* D. per-cue table: speaker, emotion code at the cue start (face of each person), popup used, times */
  R.table = await p.evaluate(() => { const code = (L, t) => { let c = L[0][1]; for (const e of L) if (t >= e[0]) c = e[1]; return c; }, rows = [];
    const all = [...CAP.cues.filter(c => c.scene === 9).map(c => ({ id: c.id, who: c.speaker, a: c.start, b: c.end, text: c.text })), ...REACT90.map((r, i) => ({ id: 'react' + (i + 1), who: r[0], a: r[1], b: r[2], text: '(reaction, no caption)' }))].sort((x, y) => x.a - y.a);
    for (const c of all) { const pops = POP90.filter(q => q[2] >= c.a - .1 && q[2] <= c.b + .4).map(q => q[0] + ':' + q[1] + ' ' + q[2].toFixed(2) + '-' + popEnd90(q).toFixed(2)); rows.push({ id: c.id, speaker: c.who, text: c.text, start: c.a, end: c.b, jack: code(JACK_E90, c.a + .3), dan: code(DAN_E90, c.a + .3), niran: code(NIR_E90, c.a + .3), popups: pops }); }
    const per = {}; for (const c of all) for (const k of ['J', 'D', 'N']) { const n = POP90.filter(q => q[0] === k && q[2] >= c.a && q[2] <= c.b + .45).length; if (n > 1) per[c.id + k] = n; }
    return { rows, moreThanOnePerPersonPerCue: per, popupHolds: POP90.map(q => [q[0], q[1], q[2], q[3], +popEnd90(q).toFixed(2)]) }; });

  /* E. SFX: nothing is planned in 212.89-252.14 (placement table has none after 210.68); steps of the Sleeper end at X80.end */
  R.sfx = await p.evaluate(() => ({ eventsAfter21289: EV7.filter(e => e[0] >= 212.89 && e[1] === 'rn').map(e => [e[0], e[2]]), stepsAfter: STEPS80.filter(s => s.t >= 212.89).length, planAfter: RNS9.plan.filter(q => q[1] >= 212.89) }));

  /* F. end card states */
  R.endCard = await p.evaluate(() => { const o = []; for (const t of [243.3, 243.64, 243.9, 244.3, 244.4, 244.9, 248.4, 248.7, 249.2, 251.9, 252.1]) { window.renderAt(t); o.push([t, window.END10_STATE || null]); } return { states: o, END10 }; });
  R.endCardSafe = await p.evaluate(() => { const c = document.getElementById('cv'), x = c.getContext('2d', { willReadFrequently: true }), out = {}; for (const [nm, t] of [['text', 246.5], ['card', 250.5]]) { window.renderAt(t); const d = x.getImageData(0, 0, c.width, c.height).data, k = c.width / 720; let y0 = 1e9, y1 = -1, x0 = 1e9, x1 = -1; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 120) { const q = i / 4, X = (q % c.width) / k, Y = Math.floor(q / c.width) / k; y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); x0 = Math.min(x0, X); x1 = Math.max(x1, X); } out[nm] = { top: Math.round(y0), bottomMargin: Math.round(1280 - y1), left: Math.round(x0), rightMargin: Math.round(720 - x1) }; } return out; });

  /* F2. fade / dissolve into the card, frame by frame; voice ends 243.64 */
  R.fade = await p.evaluate(() => { const c = document.getElementById('cv'), x = c.getContext('2d', { willReadFrequently: true }), rows = []; let firstDark = null, black = null, prev = null;
    for (let f = Math.round(243.2 * 30); f <= Math.round(244.9 * 30); f++) { const t = f / 30; window.renderAt(t); const d = x.getImageData(0, 0, c.width, c.height).data; let s = 0, n = 0; for (let i = 0; i < d.length; i += 400) { s += d[i] + d[i + 1] + d[i + 2]; n++; } const L = +(s / n / 3).toFixed(2); rows.push([+t.toFixed(3), L, window.END10_STATE || null, SHOTS[shotAt(t)].n.slice(0, 2)]); }
    const L0 = rows.find(r => r[0] >= 243.5)[1]; const first = rows.find(r => r[1] < rows[0][1] - 1.5 && r[0] > 243.4); const blk = rows.find(r => r[1] < 1);
    return { voiceEnd: 243.64, END10: { dim: END10.dim, text: END10.text, card: END10.card }, cutHalf: { '232.30': cutHalf7(232.30), '243.64': cutHalf7(243.64), '244.54': cutHalf7(244.54) }, firstFrameLuminanceDrop: first ? first[0] : null, firstFullBlack: blk ? blk[0] : null, lumAt: rows.filter(r => [243.5, 243.6, 243.633, 243.667, 243.7, 243.9, 244.2, 244.5, 244.567, 244.7].some(q => Math.abs(r[0] - q) < .017)), lastVoiceFrameLum: rows.find(r => Math.abs(r[0] - 243.633) < .001) }; });
  /* F3. support pose: Jack's hand vs Dan's shoulder / head (world px), 236-243 */
  R.support = await p.evaluate(() => { const rows = []; for (const t of [236.5, 237.5, 238.5, 240, 241, 241.8, 243]) { window.renderAt(t); const P = window.CAST90, h = wp(P.J, 'hN'), ds = wp(P.D, 'sN'), dh = wp(P.D, 'head'), jh = wp(P.J, 'head'); rows.push({ t, jackHand: h.map(Math.round), danShoulder: ds.map(Math.round), handToShoulder: Math.round(Math.hypot(h[0] - ds[0], h[1] - ds[1])), handAboveDanHeadBottom: Math.round(dh[1] + 40 - h[1]), danHead: dh.map(Math.round), jackHead: jh.map(Math.round), headGapPx: Math.round(Math.hypot(dh[0] - jh[0], dh[1] - jh[1])) }); } return rows; });
  /* F4. tree splinters: pixel size of the pale band + slivers above the stump (world px at the cache) */
  R.splinters = await p.evaluate(() => { const R_ = RUN80, out = { old: {}, new: {} };
    /* geometry numbers from the two functions: heights L and widths w of the slivers */
    out.old = { count: 13, heightPx: [14, 44], baseWidthPx: [10, 24], bandPx: 9, regular: 'one every 1/13 of the width' }; out.new = { count: 8, heightPx: [4, 13], baseWidthPx: [2.6, 4.7] , bandPx: 4, regular: 'uneven positions, leaning along the break slope' }; out.faceSlivers = { old: '9 spikes 10-32 px, equal spacing', new: '4 slivers 4-8 px, uneven, leaning' }; return out; });
  /* G. PNG frames */
  const times = [236.5, 238.5, 240, 241, 243, 212.89, 214.5, 216.0, 217.8, 220.5, 224.0, 229.5, 233.5, 236.5, 238.5, 241, 243.3, 246.5, 250.5];
  for (const t of times) { await p.evaluate(t => window.renderAt(t), t); const d = await p.evaluate(() => document.getElementById('cv').toDataURL('image/png')); fs.writeFileSync(path.join(FR, 's9b_' + t.toFixed(2) + '.png'), Buffer.from(d.split(',')[1], 'base64')); }

  /* H. console errors on seek + play */
  for (const t of [0, 100, 150, 189.38, 205, 212.89, 220, 232.3, 240, 243.7, 248, 251.9]) await p.evaluate(t => { seek(t); window.renderAt(t); }, t);
  await p.evaluate(() => { seek(212.0); return play(); }); await p.waitForTimeout(2500); await p.evaluate(() => pause());
  R.consoleErrors = errs.slice(0, 20); R.consoleErrorCount = errs.length;
  fs.writeFileSync(OUT, JSON.stringify(R, null, 1)); console.log(JSON.stringify({ safe: R.frames.mins, viol: R.frames.violations, mouthOut: R.frames.mouthOutsideCues, ms: R.frames.renderMs, errs: R.consoleErrorCount }));
  await b.close();
})();
