// QA for ep10/build/stranded_ep10_stage2.html (scene 2, 23.90-51.48) — numbers only. Run from repo root:  node ep10/build/qa/qa_stage2.js   (NODE_PATH=$(npm root -g))
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const HTML = path.resolve(__dirname, '../stranded_ep10_stage2.html'), FR = path.resolve(__dirname, '../frames'), OUT = path.resolve(__dirname, 'qa_stage2_report.json');
const R = {}; const errs = [];
(async () => {
  fs.mkdirSync(FR, { recursive: true });
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox'] });
  const mkPage = async () => { const p = await b.newPage({ viewport: { width: 900, height: 1300 } });
    p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR: ' + e.stack));
    await p.goto('file://' + HTML + '?rs=1'); await p.waitForFunction('window.__ready === true', null, { timeout: 120000 }); return p; };
  let p = await mkPage(); await p.evaluate('window.__hold = true');

  /* 1. captions of scene 2 at start +-1 frame, colour */
  R.cues = await p.evaluate(async () => {
    const out = [], cs = CAP.cues.filter(c => c.scene === 2), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const count = col => { const c = document.getElementById('cv'), x = c.getContext('2d'), y0 = Math.floor(c.height * .62), h = Math.floor(c.height * .18), d = x.getImageData(0, y0, c.width, h).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - col[0]) < 24 && Math.abs(d[i + 1] - col[1]) < 24 && Math.abs(d[i + 2] - col[2]) < 24) n++; return n; };
    for (const c of cs) { const f = Math.ceil(c.start * 30 - 1e-9), tf = f / 30, col = hex(c.color);
      window.renderAt((f - 2) / 30); const before = count(col), aB = activeCue((f - 1) / 30); window.renderAt(tf); const at = count(col), aA = activeCue(tf);
      out.push({ id: c.id, speaker: c.speaker, color: c.color, start: c.start, firstFrameT: +tf.toFixed(4), offsetFrames: +((tf - c.start) * 30).toFixed(2), activeBefore: !!(aB && aB.id === c.id), activeAtFirstFrame: !!(aA && aA.id === c.id), colourPxBefore: before, colourPxAtStart: at }); }
    return out; });

  /* 2. mouths every frame 23.90..51.48 */
  R.mouth = await p.evaluate(async () => {
    const cs = CAP.cues.filter(c => c.scene === 2), W2 = [...cs.map(c => [c.speaker, c.start, c.end]), ...REACT20], tol = 1 / 30 + 1e-6, bad = [], open = { 'แจ็ค': 0, 'แดน': 0, 'นิรัญ': 0 }; let frames = 0;
    for (let f = Math.ceil(23.9 * 30); f < Math.round(51.48 * 30); f++) { const t = f / 30; window.renderAt(t); const P = window.CAST10; if (!P) continue; frames++;
      for (const [k, s] of [['J', 'แจ็ค'], ['D', 'แดน'], ['N', 'นิรัญ']]) { const m = P[k].mouth, ok = W2.some(([sp, a, b]) => sp === s && t >= a - tol && t < b + tol);
        if (m > .02 && !ok) bad.push({ t: +t.toFixed(3), who: s, mouth: +m.toFixed(3) }); if (m > .1 && ok) open[s]++; } }
    return { frames, violations: bad.length, first: bad.slice(0, 8), framesOpen: open, windows: W2.map(([s, a, b]) => `${s} ${a}-${b}`) }; });

  /* 3. cuts + 1c -> 2a continuity at 23.90 (same camera / positions / light) */
  R.cuts = await p.evaluate(() => {
    const cs = CAP.cues.filter(c => c.scene === 2), W2 = [...cs.map(c => [c.speaker, c.start, c.end, c.id]), ...REACT20.map(r => [r[0], r[1], r[2], 'react'])], rows = SHOTS.filter(s => /^2[abcd] /.test(s.n));
    return rows.map(s => { const nx = SHOTS[SHOTS.indexOf(s) + 1], h = nx ? cutHalf7(s.t1) : 0; const hit = nx ? W2.filter(([sp, a, b]) => b > s.t1 - h && a < s.t1 + h).map(w => w.join(' ')) : [];
      return { angle: s.n.split(' ')[0], t0: s.t0, t1: s.t1, length: +(s.t1 - s.t0).toFixed(2), cutAt: s.t1, dissolve: [+(s.t1 - h).toFixed(2), +(s.t1 + h).toFixed(2)], speechOrReactionInDissolve: hit }; }); });
  R.seam = await p.evaluate(() => {
    const snap = () => { const P = window.CAST10, c = camera; return { cam: [c.x, c.y, c.zoom, c.rotation].map(v => +v.toFixed(3)), who: ['J', 'D', 'N'].map(k => [P[k].X, P[k].Y, P[k].lean, P[k].look].map(v => +v.toFixed(3))), lights: [0, 1, 2, 3].map(i => +(flick10(23.9, i) * lightOn10(i, 23.9)).toFixed(3)) }; };
    const t = 23.9; window.renderAt(0); ep10S1(t, 2); const a = snap(); ep10S2(t, 0); const bb = snap();
    let maxdX = 0; a.who.forEach((w, i) => maxdX = Math.max(maxdX, Math.abs(w[0] - bb.who[i][0])));
    const dc = Math.max(...a.cam.map((v, i) => Math.abs(v - bb.cam[i])));
    /* feet / limb pose: render both and compare the canvas */
    window.renderAt(0); ep10S1(t, 2); const c1 = document.getElementById('cv').getContext('2d').getImageData(0, 0, 720, 1280).data.slice(); ep10S2(t, 0); const c2 = document.getElementById('cv').getContext('2d').getImageData(0, 0, 720, 1280).data;
    let diff = 0, n = 0; for (let i = 0; i < c1.length; i += 4) { const d = Math.abs(c1[i] - c2[i]) + Math.abs(c1[i + 1] - c2[i + 1]) + Math.abs(c1[i + 2] - c2[i + 2]); if (d > 24) diff++; n++; }
    return { at1c: a, at2a: bb, maxCharacterXdiffPx: maxdX, maxCameraParamDiff: +dc.toFixed(4), pixelsDifferingOver24: diff, ofTotal: n, fractionDiffering: +(diff / n).toFixed(5) }; });

  /* 4. SFX deep pulse */
  R.sfx = await p.evaluate(async () => {
    const sr = AC.sampleRate, cs = CAP.cues.filter(c => c.scene === 2), all = EV7.slice(), out = [];
    for (const ev of all.filter(e => e[2] === 'SFX_deep_pulse_1')) {
      EV7.length = 0; EV7.push(ev); const off = new OfflineAudioContext(2, Math.ceil(58 * sr), sr), G = buildSession8(off, off.destination, s => s, { t0: 0 }); G.first = true; schedBeds8(G, 0, 58); schedEvents8(G, 0, 58);
      const rb = await off.startRendering(), L = rb.getChannelData(0), Rr = rb.getChannelData(1), t = ev[0], k = ev[2], F = RNS9.files[k], thr = F.peak * F.gain * .01; let i = 0; while (i < L.length && Math.abs(L[i]) < thr && Math.abs(Rr[i]) < thr) i++;
      const meas = i / sr, i1 = Math.min(L.length, Math.floor((t + F.dur + .1) * sr)); let pk = 0, s2 = 0, n = 0; for (let j = Math.floor(t * sr); j < i1; j++) { pk = Math.max(pk, Math.abs(L[j]), Math.abs(Rr[j])); s2 += L[j] * L[j]; n++; }
      const inside = cs.filter(c => t >= c.start && t < c.end).map(c => c.id), endT = t + F.dur;
      out.push({ key: k, scheduledStart: t, fileDurS: +F.dur.toFixed(3), endsAt: +endT.toFixed(2), firstSampleAbove_m40dB: +meas.toFixed(4), errorMs_m40dB: +((meas - t) * 1000).toFixed(1), startInsideCue: inside, cuesNearStart: cs.map(c => ({ id: c.id, start: c.start, end: c.end })).filter(c => Math.abs(c.end - t) < 2 || Math.abs(c.start - t) < 2),
        gainDb: +F.gainDb.toFixed(2), filePeakDb: +(20 * Math.log10(F.peak)).toFixed(2), peakInMixPreDuckDb: +(20 * Math.log10(pk)).toFixed(2), rmsInWindowDb: +(10 * Math.log10(s2 / n)).toFixed(1), narrationPeakInMixDb: +RNS9.speechPeakDb.toFixed(2), dbUnderNarrationPeak: +(RNS9.speechPeakDb - 20 * Math.log10(pk)).toFixed(2) }); }
    EV7.length = 0; all.forEach(e => EV7.push(e)); return out; });

  /* 5. zoom per cue + listeners turning to the speaker (every frame) */
  R.zoom = await p.evaluate(() => {
    const cs = [...CAP.cues.filter(c => c.scene === 2).map(c => [c.id, c.speaker, c.start, c.end]), ['react', 'แจ็ค', 24.10, 27.97]], rows = [], key = { 'แจ็ค': 'J', 'แดน': 'D', 'นิรัญ': 'N' };
    const at = t => { window.renderAt(t); return { z: camera.zoom, zx: window.ZK20 ? window.ZK20.zoomX : null }; };
    for (const [id, sp, a, b] of cs) {
      const z0 = at(a - .4), zs = at(a), zm = at((a + b) / 2), ze = at(b), zr = at(b + .9);
      let zmax = 0, tmax = 0; for (let t = a - .4; t <= b + 1; t += 1 / 30) { const o = at(t); if (o.zx > zmax) { zmax = o.zx; tmax = t; } }
      /* listeners: first frame in [a-.3, a+1.5] where look has covered >= 50 % of the way to the value it holds at a+1.0 */
      const L = []; for (const k of ['J', 'D', 'N']) { if (k === key[sp]) continue; const look = t => { window.renderAt(t); return window.CAST10 ? window.CAST10[k].look : NaN; }, v0 = look(a - .4), v1 = look(Math.min(a + 1.0, b - .05)); let tt = null; if (Math.abs(v1 - v0) > .15) for (let t = a - .3; t <= a + 1.5; t += 1 / 30) { if ((look(t) - v0) / (v1 - v0) >= .5) { tt = t; break; } }
        L.push({ listener: k, lookBefore: +v0.toFixed(2), lookDuring: +v1.toFixed(2), turnedHalfwayAt: tt == null ? null : +tt.toFixed(2), afterCueStartS: tt == null ? null : +(tt - a).toFixed(2) }); }
      rows.push({ cue: id, speaker: sp, start: a, end: b, zoomMult_beforeCue: +(z0.zx).toFixed(4), zoomMult_atStart: +(zs.zx).toFixed(4), zoomMult_mid: +(zm.zx).toFixed(4), zoomMult_atEnd: +(ze.zx).toFixed(4), zoomMult_0p9sAfter: +(zr.zx).toFixed(4), peakPushInPct: +((zmax - 1) * 100).toFixed(2), peakAt: +tmax.toFixed(2),
        cameraZoom: { before: +z0.z.toFixed(3), atStart: +zs.z.toFixed(3), atEnd: +ze.z.toFixed(3), after: +zr.z.toFixed(3) }, listeners: L }); }
    return rows; });

  /* 6. frames + safe area for EVERY frame 23.90..51.48 (heads, bodies, caption box) + PNGs */
  R.safe = await p.evaluate(async () => {
    const S = (x, y) => w2s(x, y, 1), bad = [], c = document.getElementById('cv'), x = c.getContext('2d'); let frames = 0; const mins = { headL: 1e9, headR: 1e9, headT: 1e9, bodyL: 1e9, bodyR: 1e9, feetBottomMargin: 1e9, capL: 1e9, capR: 1e9, capBottom: 1e9 };
    for (let f = Math.ceil(23.9 * 30); f < Math.round(51.48 * 30); f++) { const t = f / 30; window.renderAt(t); const P = window.CAST10; if (!P) continue; frames++;
      for (const [k, nm] of [['J', 'jack'], ['D', 'dan'], ['N', 'niran']]) { const s = P[k], h = wp(s, 'head'), hs = S(h[0], h[1]), z = camera.zoom, fo = S(s.X, s.Y), r = 40 * (s.sc || 1) * z;
        const hL = hs[0], hR = 720 - hs[0], hT = hs[1], bL = fo[0] - r * 1.1, bR = 720 - (fo[0] + r * 1.1), fb = 1280 - fo[1];
        mins.headL = Math.min(mins.headL, hL); mins.headR = Math.min(mins.headR, hR); mins.headT = Math.min(mins.headT, hT); mins.bodyL = Math.min(mins.bodyL, bL); mins.bodyR = Math.min(mins.bodyR, bR); mins.feetBottomMargin = Math.min(mins.feetBottomMargin, fb);
        if (hL < 60 || hR < 60 || hT < 150 || bL < 60 || bR < 60 || fb < 220) bad.push({ t: +t.toFixed(3), who: nm, headX: Math.round(hs[0]), headY: Math.round(hs[1]), bodyLeft: Math.round(bL), bodyRight: Math.round(720 - bR), feetY: Math.round(fo[1]) }); }
      const ac = activeCue(t); if (ac) { const y0 = 760, d = x.getImageData(0, y0, 720, 520).data; let x0 = 720, x1 = 0, y1 = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 238 && d[i + 1] > 238 && d[i + 2] > 238) { const px = (i / 4) % 720, py = Math.floor(i / 4 / 720) + y0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py > y1) y1 = py; }
        if (x1 > 0) { mins.capL = Math.min(mins.capL, x0); mins.capR = Math.min(mins.capR, 720 - x1); mins.capBottom = Math.min(mins.capBottom, 1280 - y1); if (x0 < 60 || 720 - x1 < 60 || 1280 - y1 < 220) bad.push({ t: +t.toFixed(3), caption: ac.id, left: x0, right: x1, bottomY: y1 }); } } }
    return { frames, violations: bad.length, first: bad.slice(0, 12), minMargins: Object.fromEntries(Object.entries(mins).map(([k, v]) => [k, Math.round(v)])), rule: 'head x>=60 from both sides, head y>=150, body x>=60, feet >=220 above bottom, caption box >=60 sides / >=220 bottom' }; });
  R.frames = [];
  for (const t of [24, 28, 34, 40, 45, 49.8, 51.3]) {
    const url = await p.evaluate(t => { window.renderAt(t); return document.getElementById('cv').toDataURL('image/png'); }, t);
    const fn = `s2_${t.toFixed(2).padStart(6, '0')}.png`; fs.writeFileSync(path.join(FR, fn), Buffer.from(url.split(',')[1], 'base64')); R.frames.push('ep10/build/frames/' + fn); }

  /* 7. dissolve out at 51.48 vs R4 */
  R.dissolveOut = await p.evaluate(() => { const h = cutHalf7(51.48), R4 = CAP.cues.find(c => c.id === 'R4'); return { cut: 51.48, half: h, from: +(51.48 - h).toFixed(3), to: +(51.48 + h).toFixed(3), R4end: R4.end, gapAfterR4s: +(51.48 - h - R4.end).toFixed(3) }; });
  await p.close();

  /* 8. real playback 20 -> 52 s + seeks */
  const e0 = errs.length; p = await mkPage();
  R.playback = await p.evaluate(async () => { seek(20); started = true; await play(); const log = [], t0 = performance.now(); while (performance.now() - t0 < 32200) { await new Promise(r => setTimeout(r, 2000)); log.push(+clock().toFixed(2)); } const end = clock(); pause(); return { clockEvery2s: log, clockAtEnd: +end.toFixed(2) }; });
  const seeks = [];
  for (const x of [25, 33, 41, 48]) seeks.push(await p.evaluate(async x => { seek(x); started = true; await play(); await new Promise(r => setTimeout(r, 3000)); const c = clock(); pause(); return { seekTo: x, clockAfter3s: +c.toFixed(2) }; }, x));
  R.seeks = seeks; R.consoleErrorsDuringPlayback = errs.slice(e0); R.consoleErrorsAll = errs;
  fs.writeFileSync(OUT, JSON.stringify(R, null, 1)); console.log(JSON.stringify(R, null, 1).slice(0, 14000));
  await b.close();
})();
