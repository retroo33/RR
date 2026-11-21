// QA for ep10/build/stranded_ep10_stage3.html (scene 3, 51.48-81.03) — numbers only. Run from repo root:  node ep10/build/qa/qa_stage3.js   (NODE_PATH=$(npm root -g))
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const HTML = path.resolve(__dirname, '../stranded_ep10_stage3.html'), FR = path.resolve(__dirname, '../frames'), OUT = path.resolve(__dirname, 'qa_stage3_report.json');
const R = {}; const errs = [];
(async () => {
  fs.mkdirSync(FR, { recursive: true });
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox'] });
  const mkPage = async () => { const p = await b.newPage({ viewport: { width: 900, height: 1300 } });
    p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR: ' + e.stack));
    await p.goto('file://' + HTML + '?rs=1'); await p.waitForFunction('window.__ready === true', null, { timeout: 120000 }); return p; };
  let p = await mkPage(); await p.evaluate('window.__hold = true');

  /* 1. captions of scene 3 at start +-1 frame, colour */
  R.cues = await p.evaluate(async () => {
    const out = [], cs = CAP.cues.filter(c => c.scene === 3), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const count = col => { const c = document.getElementById('cv'), x = c.getContext('2d'), y0 = Math.floor(c.height * .62), h = Math.floor(c.height * .18), d = x.getImageData(0, y0, c.width, h).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - col[0]) < 24 && Math.abs(d[i + 1] - col[1]) < 24 && Math.abs(d[i + 2] - col[2]) < 24) n++; return n; };
    for (const c of cs) { const f = Math.ceil(c.start * 30 - 1e-9), tf = f / 30, col = hex(c.color);
      window.renderAt((f - 2) / 30); const before = count(col), aB = activeCue((f - 1) / 30); window.renderAt(tf); const at = count(col), aA = activeCue(tf);
      out.push({ id: c.id, speaker: c.speaker, color: c.color, start: c.start, firstFrameT: +tf.toFixed(4), offsetFrames: +((tf - c.start) * 30).toFixed(2), activeBefore: !!(aB && aB.id === c.id), activeAtFirstFrame: !!(aA && aA.id === c.id), colourPxBefore: before, colourPxAtStart: at }); }
    return out; });

  /* 2. mouths every frame 51.48..81.03 */
  R.mouth = await p.evaluate(async () => {
    const cs = CAP.cues.filter(c => c.scene === 3), W2 = [...cs.map(c => [c.speaker, c.start, c.end]), ...REACT30], tol = 1 / 30 + 1e-6, bad = [], open = { 'สมาชิกทีม': 0, 'หัวหน้าทีม': 0 }; let frames = 0;
    for (let f = Math.ceil(51.48 * 30); f < Math.round(81.03 * 30); f++) { const t = f / 30; window.renderAt(t); const P = window.CAST30; if (!P) continue; frames++;
      for (const [k, s] of [['M', 'สมาชิกทีม'], ['L', 'หัวหน้าทีม']]) { const m = P[k].mouth, ok = W2.some(([sp, a, b]) => sp === s && t >= a - tol && t < b + tol);
        if (m > .02 && !ok) bad.push({ t: +t.toFixed(3), who: s, mouth: +m.toFixed(3) }); if (m > .1 && ok) open[s]++; } }
    return { frames, violations: bad.length, first: bad.slice(0, 8), framesOpen: open, windows: W2.map(([s, a, b]) => `${s} ${a}-${b}`) }; });

  /* 3. cuts: angle lengths, silence, dissolve windows */
  R.cuts = await p.evaluate(() => {
    const cs = CAP.cues.filter(c => c.scene === 3), W2 = [...cs.map(c => [c.speaker, c.start, c.end, c.id]), ...REACT30.map(r => [r[0], r[1], r[2], 'react'])], rows = SHOTS.filter(s => /^3[abcd] /.test(s.n));
    return rows.map(s => { const nx = SHOTS[SHOTS.indexOf(s) + 1], h = nx ? cutHalf7(s.t1) : 0; const hit = nx ? W2.filter(([sp, a, b]) => b > s.t1 - h && a < s.t1 + h).map(w => w.join(' ')) : [];
      return { angle: s.n.split(' ')[0], t0: s.t0, t1: s.t1, length: +(s.t1 - s.t0).toFixed(2), cutAt: s.t1, dissolve: [+(s.t1 - h).toFixed(2), +(s.t1 + h).toFixed(2)], speechOrReactionInDissolve: hit }; }); });

  /* 4. SFX inside 51.48-81.03 */
  R.sfx = await p.evaluate(() => ({ eventsInScene3: EV7.filter(e => e[0] >= 51.48 && e[0] < 81.03).map(e => [e[0], e[2]]), allEvents: EV7.map(e => [e[0], e[2]]), cueTableNote: 'cue_table_ep10_v1.md: no SFX in 51.48-81.03 (SFX_deep_pulse_1 49.78 = scene 2, SFX_terminal_1 81.53 = scene 4)' }));

  /* 5. zoom per cue (push-in %), listeners, expressions (CE) per cue, popups */
  R.zoom = await p.evaluate(() => {
    const cs = [...CAP.cues.filter(c => c.scene === 3).map(c => [c.id, c.speaker, c.start, c.end]), ['react-lead', 'หัวหน้าทีม', 64.11, 65.60], ['react-medic', 'สมาชิกทีม', 69.53, 71.25]].sort((a, b) => a[2] - b[2]), rows = [];
    const at = t => { window.renderAt(t); return { z: camera.zoom, zx: window.ZK30.zoomX, M: window.CAST30.M, L: window.CAST30.L }; };
    for (const [id, sp, a, b] of cs) { const o0 = at(a), o1 = at((a + b) / 2), o2 = at(b - 1 / 30); let zmax = 0; for (let t = a - .3; t <= b + .1; t += 1 / 30) zmax = Math.max(zmax, at(t).zx);
      const ce = s => ({ eye: +s.CE.eye.toFixed(2), bl: +s.CE.bl.toFixed(2), br: +s.CE.br.toFixed(2), inner: +s.CE.inner.toFixed(2), jaw: +s.CE.jaw.toFixed(2) }), mid = at(Math.min(b - .05, a + .9));
      rows.push({ cue: id, speaker: sp, start: a, end: b, zoomMult_atStart: +o0.zx.toFixed(4), zoomMult_mid: +o1.zx.toFixed(4), zoomMult_atEnd: +o2.zx.toFixed(4), pushInAtEndPct: +((o2.zx - 1) * 100).toFixed(2), peakPushInPct: +((zmax - 1) * 100).toFixed(2), cameraZoomAtStart: +o0.z.toFixed(3), cameraZoomAtEnd: +o2.z.toFixed(3),
        faceMedic: ce(mid.M), faceLead: ce(mid.L), lookMedic: +mid.M.look.toFixed(2), lookLead: +mid.L.look.toFixed(2) }); }
    return rows; });
  R.popups = await p.evaluate(() => {
    const out = [], S = (x, y) => w2s(x, y, 1);
    for (const pp of POP30) { const t0 = pp[2], t1 = popEnd30(pp), tm = t0 + .28 + pp[3] / 2; window.renderAt(tm); const st = pp[0] === 'M' ? window.CAST30.M : window.CAST30.L, h = wp(st, 'head'), sc = st.sc || 1, z = camera.zoom, c = S(h[0] + st.fw * 6, h[1] - 74 * sc), hs = S(h[0], h[1]);
      const cue = [...CAP.cues.filter(c2 => c2.scene === 3).map(c2 => [c2.id, c2.start, c2.end]), ['react-lead', 64.11, 65.6], ['react-medic', 69.53, 71.25]].filter(c2 => t0 >= c2[1] - .1 && t0 <= c2[2] + .6).map(c2 => c2[0]);
      out.push({ who: pp[0] === 'M' ? 'สมาชิกทีม' : 'หัวหน้าทีม', kind: pp[1], inS: +t0.toFixed(2), fullAt: +(t0 + .28).toFixed(2), holdS: pp[3], outStart: +(t1 - .25).toFixed(2), end: +t1.toFixed(2), cue, centreScreen: [Math.round(c[0]), Math.round(c[1])], bbox: [Math.round(c[0] - 18 * z), Math.round(c[1] - 18 * z), Math.round(c[0] + 18 * z), Math.round(c[1] + 18 * z)], headCentreScreen: [Math.round(hs[0]), Math.round(hs[1])], clearOfHeadPx: Math.round(hs[1] - 32 * sc * z - (c[1] + 18 * z)), insideSafe: c[0] - 18 * z >= 60 && 720 - c[0] - 18 * z >= 60 && c[1] - 18 * z >= 150 }); }
    /* at most one popup per person per cue */
    const per = {}; for (const o of out) for (const c of o.cue) { const k = o.who + '|' + c; per[k] = (per[k] || 0) + 1; }
    return { list: out, maxPerPersonPerCue: Math.max(...Object.values(per)), perPersonPerCue: per }; });

  /* 6. safe area for EVERY frame 51.48..81.03 */
  R.safe = await p.evaluate(async () => {
    const S = (x, y) => w2s(x, y, 1), bad = [], c = document.getElementById('cv'), x = c.getContext('2d'); let frames = 0; const mins = { headL: 1e9, headR: 1e9, headT: 1e9, bodyL: 1e9, bodyR: 1e9, feetBottomMargin: 1e9, capL: 1e9, capR: 1e9, capBottom: 1e9, popL: 1e9, popR: 1e9, popT: 1e9 };
    for (let f = Math.ceil(51.48 * 30); f < Math.round(81.03 * 30); f++) { const t = f / 30; window.renderAt(t); const P = window.CAST30; if (!P) continue; frames++;
      for (const [k, nm] of [['M', 'medic'], ['L', 'lead']]) { const s = P[k], h = wp(s, 'head'), hs = S(h[0], h[1]), z = camera.zoom, fo = S(s.X, s.Y), r = 40 * (s.sc || 1) * z;
        const hL = hs[0], hR = 720 - hs[0], hT = hs[1], bL = fo[0] - r * 1.1, bR = 720 - (fo[0] + r * 1.1), fb = 1280 - fo[1];
        mins.headL = Math.min(mins.headL, hL); mins.headR = Math.min(mins.headR, hR); mins.headT = Math.min(mins.headT, hT); mins.bodyL = Math.min(mins.bodyL, bL); mins.bodyR = Math.min(mins.bodyR, bR); mins.feetBottomMargin = Math.min(mins.feetBottomMargin, fb);
        if (hL < 60 || hR < 60 || hT < 150 || bL < 60 || bR < 60 || fb < 220) bad.push({ t: +t.toFixed(3), who: nm, headX: Math.round(hs[0]), headY: Math.round(hs[1]), bodyLeft: Math.round(bL), bodyRight: Math.round(720 - bR), feetY: Math.round(fo[1]) }); }
      for (const pp of POP30) if (t >= pp[2] && t <= popEnd30(pp)) { const st = pp[0] === 'M' ? P.M : P.L, h = wp(st, 'head'), c2 = S(h[0] + st.fw * 6, h[1] - 74 * (st.sc || 1)), z = camera.zoom; mins.popL = Math.min(mins.popL, c2[0] - 18 * z); mins.popR = Math.min(mins.popR, 720 - c2[0] - 18 * z); mins.popT = Math.min(mins.popT, c2[1] - 18 * z); if (c2[0] - 18 * z < 60 || 720 - c2[0] - 18 * z < 60 || c2[1] - 18 * z < 150) bad.push({ t: +t.toFixed(3), popup: pp[1], x: Math.round(c2[0]), y: Math.round(c2[1]) }); }
      const ac = activeCue(t); if (ac) { const y0 = 760, d = x.getImageData(0, y0, 720, 520).data; let x0 = 720, x1 = 0, y1 = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 238 && d[i + 1] > 238 && d[i + 2] > 238) { const px = (i / 4) % 720, py = Math.floor(i / 4 / 720) + y0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py > y1) y1 = py; }
        if (x1 > 0) { mins.capL = Math.min(mins.capL, x0); mins.capR = Math.min(mins.capR, 720 - x1); mins.capBottom = Math.min(mins.capBottom, 1280 - y1); if (x0 < 60 || 720 - x1 < 60 || 1280 - y1 < 220) bad.push({ t: +t.toFixed(3), caption: ac.id, left: x0, right: x1, bottomY: y1 }); } } }
    return { frames, violations: bad.length, first: bad.slice(0, 12), minMargins: Object.fromEntries(Object.entries(mins).map(([k, v]) => [k, Math.round(v)])), rule: 'head x>=60 from both sides, head y>=150, body x>=60, feet >=220 above bottom, caption box >=60 sides / >=220 bottom, popup box x>=60 / y>=150' }; });
  R.frames = [];
  for (const t of [52, 55, 60, 65, 72, 78, 80.8]) {
    const url = await p.evaluate(t => { window.renderAt(t); return document.getElementById('cv').toDataURL('image/png'); }, t);
    const fn = `s3_${t.toFixed(2).padStart(6, '0')}.png`; fs.writeFileSync(path.join(FR, fn), Buffer.from(url.split(',')[1], 'base64')); R.frames.push('ep10/build/frames/' + fn); }

  /* 7. dissolves at 51.48 (in) and 81.03 (out) vs speech */
  R.dissolves = await p.evaluate(() => { const hi = cutHalf7(51.48), ho = cutHalf7(81.03), prev = CAP.cues.filter(c => c.scene === 2).pop(), t1 = CAP.cues.find(c => c.id === 'T1'), L3 = CAP.cues.find(c => c.id === 'L3'), next = CAP.cues.filter(c => c.scene === 4)[0];
    return { in: { cut: 51.48, half: hi, from: +(51.48 - hi).toFixed(3), to: +(51.48 + hi).toFixed(3), lastCueOfScene2: prev.id + ' end ' + prev.end, gapAfterThatS: +(51.48 - hi - prev.end).toFixed(3), firstCueOfScene3: 'T1 start ' + t1.start, gapBeforeT1S: +(t1.start - (51.48 + hi)).toFixed(3) },
      out: { cut: 81.03, half: ho, from: +(81.03 - ho).toFixed(3), to: +(81.03 + ho).toFixed(3), L3end: L3.end, gapAfterL3S: +(81.03 - ho - L3.end).toFixed(3), firstCueOfScene4: next.id + ' start ' + next.start, gapBeforeItS: +(next.start - (81.03 + ho)).toFixed(3), sceneStarts: CAP.scene_starts.slice(0, 5) } }; });
  await p.close();

  /* 8. real playback 48 -> 84 s + seeks */
  const e0 = errs.length; p = await mkPage();
  R.playback = await p.evaluate(async () => { seek(48); started = true; await play(); const log = [], t0 = performance.now(); while (performance.now() - t0 < 36200) { await new Promise(r => setTimeout(r, 2000)); log.push(+clock().toFixed(2)); } const end = clock(); pause(); return { clockEvery2s: log, clockAtEnd: +end.toFixed(2) }; });
  const seeks = [];
  for (const x of [54, 60, 70, 78]) seeks.push(await p.evaluate(async x => { seek(x); started = true; await play(); await new Promise(r => setTimeout(r, 3000)); const c = clock(); pause(); return { seekTo: x, clockAfter3s: +c.toFixed(2) }; }, x));
  R.seeks = seeks; R.consoleErrorsDuringPlayback = errs.slice(e0); R.consoleErrorsAll = errs;
  fs.writeFileSync(OUT, JSON.stringify(R, null, 1)); console.log(JSON.stringify(R, null, 1).slice(0, 16000));
  await b.close();
})();
