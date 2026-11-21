// QA for ep10/build/stranded_ep10_stage1.html — numbers only. Run from repo root:  node ep10/build/qa/qa_stage1.js
// (playwright must resolve: NODE_PATH=$(npm root -g))
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const HTML = path.resolve(__dirname, '../stranded_ep10_stage1.html'), FR = path.resolve(__dirname, '../frames'), OUT = path.resolve(__dirname, 'qa_stage1_report.json');
const R = {}; const errs = [];
(async () => {
  fs.mkdirSync(FR, { recursive: true });
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox'] });
  const mkPage = async () => { const p = await b.newPage({ viewport: { width: 900, height: 1300 } });
    p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR: ' + e.stack));
    await p.goto('file://' + HTML + '?rs=1'); await p.waitForFunction('window.__ready === true', null, { timeout: 120000 }); return p; };
  let p = await mkPage(); await p.evaluate('window.__hold = true');
  R.md5 = await p.evaluate(() => ({ computed: window.MP3_MD5, attached: MP3_MD5_ATTACHED }));

  /* 1. captions: 6 cues of scene 1 appear at start ±1 frame, right colour */
  R.cues = await p.evaluate(async () => {
    const out = [], cs = CAP.cues.filter(c => c.scene === 1), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const count = (col) => { const c = document.getElementById('cv'), x = c.getContext('2d'), y0 = Math.floor(c.height * .62), h = Math.floor(c.height * .18), d = x.getImageData(0, y0, c.width, h).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - col[0]) < 14 && Math.abs(d[i + 1] - col[1]) < 14 && Math.abs(d[i + 2] - col[2]) < 14) n++; return n; };
    for (const c of cs) { const f = Math.ceil(c.start * 30 - 1e-9), tf = f / 30, col = hex(c.color);
      window.renderAt((f - 2) / 30); const before = count(col), aBefore = activeCue((f - 1) / 30); window.renderAt(tf); const at = count(col), aAt = activeCue(tf);
      out.push({ id: c.id, speaker: c.speaker, color: c.color, start: c.start, firstFrameT: +tf.toFixed(4), offsetFrames: +((tf - c.start) * 30).toFixed(2), activeBefore: !!(aBefore && aBefore.id === c.id), activeAtFirstFrame: !!(aAt && aAt.id === c.id), colourPixelsBefore: before, colourPixelsAfter: at }); }
    return out; });

  /* 2. mouths: every frame 0..23.9 */
  R.mouth = await p.evaluate(async () => {
    const cs = CAP.cues.filter(c => c.scene === 1), W1 = [...cs.map(c => [c.speaker, c.start, c.end]), ...REACT10], tol = 1 / 30 + 1e-6, bad = [], open = { 'แจ็ค': 0, 'แดน': 0, 'นิรัญ': 0 }; let frames = 0;
    for (let f = 0; f <= Math.round(23.9 * 30); f++) { const t = f / 30; window.renderAt(t); const P = window.CAST10; if (!P) continue; frames++;
      for (const [k, s] of [['J', 'แจ็ค'], ['D', 'แดน'], ['N', 'นิรัญ']]) { const m = P[k].mouth, ok = W1.some(([sp, a, b]) => sp === s && t >= a - tol && t < b + tol);
        if (m > .02 && !ok) bad.push({ t: +t.toFixed(3), who: s, mouth: +m.toFixed(3) }); if (m > .1 && ok) open[s]++; } }
    return { frames, violations: bad.length, first: bad.slice(0, 8), framesOpen: open, windows: W1.map(([s, a, b]) => `${s} ${a}-${b}`) }; });

  /* 3. camera cuts */
  R.cuts = await p.evaluate(() => {
    const cs = CAP.cues.filter(c => c.scene === 1), W1 = [...cs.map(c => [c.speaker, c.start, c.end, c.id]), ...REACT10.map(r => [r[0], r[1], r[2], 'react'])], rows = SHOTS.filter(s => s.t0 < 23.9 + 1e-6 && s.n.match(/^1[abc]/));
    return rows.map((s, i) => { const nx = SHOTS[SHOTS.indexOf(s) + 1], h = nx ? cutHalf7(s.t1) : 0; const hit = nx ? W1.filter(([sp, a, b]) => b > s.t1 - h && a < s.t1 + h).map(w => w.join(' ')) : [];
      return { angle: s.n.split(' ')[0], t0: s.t0, t1: s.t1, length: +(s.t1 - s.t0).toFixed(2), cutAt: nx ? s.t1 : null, dissolve: nx ? [+(s.t1 - h).toFixed(2), +(s.t1 + h).toFixed(2)] : null, speechOrReactionInDissolve: hit }; }); });

  /* 7. dissolve out at 23.90 vs D2 */
  R.dissolveOut = await p.evaluate(() => { const h = cutHalf7(23.9), D2 = CAP.cues.find(c => c.id === 'D2'); return { cut: 23.9, half: h, from: +(23.9 - h).toFixed(3), to: +(23.9 + h).toFixed(3), D2end: D2.end, gapAfterD2s: +(23.9 - h - D2.end).toFixed(3), nextCueStart: CAP.cues.find(c => c.start > 23.9).start }; });

  /* 6. frames + safe area */
  R.frames = [];
  for (const t of [0, 5, 12, 15, 20, 23.7, 23.9]) {
    const info = await p.evaluate(t => { window.renderAt(t); const P = window.CAST10, S = (x, y) => w2s(x, y, 1), out = { t, faces: [] };
      if (P) for (const [k, nm] of [['J', 'jack'], ['D', 'dan'], ['N', 'niran']]) { const s = P[k], h = wp(s, 'head'), hs = S(h[0], h[1]), z = camera.zoom, f = S(s.X, s.Y), r = 40 * (s.sc || 1) * z; out.faces.push({ who: nm, head: [Math.round(hs[0]), Math.round(hs[1])], feetY: Math.round(f[1]), left: Math.round(f[0] - r), right: Math.round(f[0] + r) }); }
      const tl = S(215 - 82, 212 - 228), br = S(215 + 82, 212 - 102); out.terminalScreen = { x0: Math.round(tl[0]), y0: Math.round(tl[1]), x1: Math.round(br[0]), y1: Math.round(br[1]) };
      out.url = document.getElementById('cv').toDataURL('image/png'); return out; }, t);
    const fn = `f_${t.toFixed(2).padStart(6, '0')}.png`; fs.writeFileSync(path.join(FR, fn), Buffer.from(info.url.split(',')[1], 'base64')); delete info.url; info.file = 'ep10/build/frames/' + fn;
    const SAFE = { x0: 60, x1: 660, y0: 150, y1: 1060 };
    info.faceInsideSafe = info.faces.length ? info.faces.every(f => f.head[0] > SAFE.x0 && f.head[0] < SAFE.x1 && f.head[1] > SAFE.y0 && f.head[1] < SAFE.y1) : null;
    info.bodyInsideSafe = info.faces.length ? info.faces.every(f => f.left >= SAFE.x0 && f.right <= SAFE.x1 && f.feetY <= SAFE.y1) : null;
    info.terminalInsideSafe = info.terminalScreen.x0 >= SAFE.x0 && info.terminalScreen.x1 <= SAFE.x1 ? true : (info.terminalScreen.x1 < 0 || info.terminalScreen.x0 > 720 ? 'off-screen' : false);
    info.minFaceMargins = info.faces.length ? { left: Math.min(...info.faces.map(f => f.head[0])), right: 720 - Math.max(...info.faces.map(f => f.head[0])), top: Math.min(...info.faces.map(f => f.head[1])), bottom: 1280 - Math.max(...info.faces.map(f => f.feetY)) } : null;
    R.frames.push(info); }

  /* 4. SFX: scheduled start, first audible sample in an offline render, level */
  R.sfx = await p.evaluate(async () => {
    const sr = AC.sampleRate, cs = CAP.cues.filter(c => c.scene === 1), out = [], all = EV7.slice();
    for (const ev of all) {   // each SFX rendered alone through the real session path (buildSession8 + schedEvents8), no narration, no duck
      EV7.length = 0; EV7.push(ev); const off = new OfflineAudioContext(2, Math.ceil(24 * sr), sr), G = buildSession8(off, off.destination, s => s, { t0: 0 }); G.first = true; schedBeds8(G, 0, 24); schedEvents8(G, 0, 24);
      const rb = await off.startRendering(), L = rb.getChannelData(0), Rr = rb.getChannelData(1), t = ev[0], k = ev[2], F = RNS9.files[k], thr = F.peak * F.gain * .01; let i = 0; while (i < L.length && Math.abs(L[i]) < thr && Math.abs(Rr[i]) < thr) i++;
      const meas = i / sr, i1 = Math.min(L.length, Math.floor((t + F.dur + .1) * sr)); let pk = 0, s2 = 0, n = 0; for (let j = Math.floor(t * sr); j < i1; j++) { pk = Math.max(pk, Math.abs(L[j]), Math.abs(Rr[j])); s2 += L[j] * L[j]; n++; }
      let fp = 0; for (let j = 0; j < F.buf.length; j++) fp = Math.max(fp, Math.abs(F.buf.getChannelData(0)[j]), Math.abs(F.buf.getChannelData(F.buf.numberOfChannels - 1)[j])); const exp = t; let i60 = 0; { const th = F.peak * F.gain * .001; while (i60 < L.length && Math.abs(L[i60]) < th && Math.abs(Rr[i60]) < th) i60++; }
      const inside = cs.filter(c => t >= c.start && t < c.end).map(c => c.id), near = cs.map(c => ({ id: c.id, startMinusSfx: +(c.start - t).toFixed(2) })).filter(c => Math.abs(c.startMinusSfx) < 1.0);
      out.push({ key: k, scheduledStart: t, fileDurS: +F.dur.toFixed(3), fileLeadSilenceSkippedMs: +(F.lead * 1000).toFixed(1), firstSampleAbove_m40dB: +meas.toFixed(4), errorMs_m40dB: +((meas - exp) * 1000).toFixed(1), firstSampleAbove_m60dB: +(i60 / sr).toFixed(4), errorMs_m60dB: +((i60 / sr - exp) * 1000).toFixed(1),
        startInsideCue: inside, cuesStartingWithin1s: near, gainDb: +F.gainDb.toFixed(2), filePeakDb: +(20 * Math.log10(F.peak)).toFixed(2), peakInMixPreDuckDb: +(20 * Math.log10(pk)).toFixed(2), rmsInWindowDb: +(10 * Math.log10(s2 / n)).toFixed(1), narrationPeakInMixDb: +RNS9.speechPeakDb.toFixed(2), dbUnderNarrationPeak: +(RNS9.speechPeakDb - 20 * Math.log10(pk)).toFixed(2) }); }
    EV7.length = 0; all.forEach(e => EV7.push(e));
    const full = await renderOffline8('full', null, 0, 24); return { items: out, fullMix0to24: { peak: full.peak, over0_9: full.over09, clipSamples: full.clip } }; });

  /* mid-clip seek catch-up: the events that a seek into 5 s would restart mid-file */
  R.seekCatchUp = await p.evaluate(() => [5, 12, 16, 21].map(t => ({ seek: t, midFile: EV7.filter(e => e[1] === 'rn' && e[0] < t && e[0] + RNS9.files[e[2]].dur > t + .02).map(e => e[2]) })));
  await p.close();

  /* 5. real playback: 0 → 24.5 s, then seeks */
  const e0 = errs.length; p = await mkPage();
  const play = await p.evaluate(async () => { started = true; await play(); const log = [], t0 = performance.now(); while (performance.now() - t0 < 24600) { await new Promise(r => setTimeout(r, 1000)); log.push(+clock().toFixed(2)); } const end = clock(); pause(); return { clockEveryS: log, clockAtEnd: +end.toFixed(2), narrSources: NARR_SRC9.size }; });
  R.playback = play; const seeks = [];
  for (const x of [5, 12, 16, 21]) { const r = await p.evaluate(async x => { seek(x); started = true; await play(); await new Promise(r => setTimeout(r, 3500)); const c = clock(); pause(); return { seekTo: x, clockAfter3_5s: +c.toFixed(2), narrSources: NARR_SRC9.size }; }, x); seeks.push(r); }
  R.seeks = seeks; R.consoleErrorsDuringPlayback = errs.slice(e0);
  R.consoleErrorsAll = errs; fs.writeFileSync(OUT, JSON.stringify(R, null, 1)); console.log(JSON.stringify(R, null, 1).slice(0, 12000));
  await b.close();
})();
