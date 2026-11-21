// QA for ep10/build/stranded_ep10_stage4.html (scene 4, 81.03-111.61) — numbers only. Run from repo root:  node ep10/build/qa/qa_stage4.js   (NODE_PATH=$(npm root -g))
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const HTML = path.resolve(__dirname, '../stranded_ep10_stage4.html'), FR = path.resolve(__dirname, '../frames'), OUT = path.resolve(__dirname, 'qa_stage4_report.json');
const R = {}; const errs = [];
(async () => {
  fs.mkdirSync(FR, { recursive: true });
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox'] });
  const mkPage = async () => { const p = await b.newPage({ viewport: { width: 900, height: 1300 } });
    p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR: ' + e.stack));
    await p.goto('file://' + HTML + '?rs=1'); await p.waitForFunction('window.__ready === true', null, { timeout: 120000 }); await p.waitForFunction('window.__res4ready === true', null, { timeout: 30000 }); return p; };
  let p = await mkPage(); await p.evaluate('window.__hold = true');

  /* 1. captions of scene 4 at start +-1 frame, colour */
  R.cues = await p.evaluate(async () => {
    const out = [], cs = CAP.cues.filter(c => c.scene === 4), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const count = col => { const c = document.getElementById('cv'), x = c.getContext('2d'), y0 = Math.floor(c.height * .62), h = Math.floor(c.height * .18), d = x.getImageData(0, y0, c.width, h).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - col[0]) < 24 && Math.abs(d[i + 1] - col[1]) < 24 && Math.abs(d[i + 2] - col[2]) < 24) n++; return n; };
    for (const c of cs) { const f = Math.ceil(c.start * 30 - 1e-9), tf = f / 30, col = hex(c.color);
      window.renderAt((f - 2) / 30); const before = count(col), aB = activeCue((f - 1) / 30); window.renderAt(tf); const at = count(col), aA = activeCue(tf);
      out.push({ id: c.id, speaker: c.speaker, color: c.color, start: c.start, firstFrameT: +tf.toFixed(4), offsetFrames: +((tf - c.start) * 30).toFixed(2), activeBefore: !!(aB && aB.id === c.id), activeAtFirstFrame: !!(aA && aA.id === c.id), colourPxBefore: before, colourPxAtStart: at }); }
    return out; });

  /* 2. mouths every frame: the three characters open the mouth only inside their own cue (+-1 frame); no researcher mouth exists (still image) */
  R.mouth = await p.evaluate(async () => {
    const W2 = CAP.cues.filter(c => c.scene === 4).map(c => [c.speaker, c.start, c.end]), tol = 1 / 30 + 1e-6, bad = [], open = { 'แจ็ค': 0, 'แดน': 0, 'นิรัญ': 0 }; let frames = 0;
    for (let f = Math.ceil(81.03 * 30); f < Math.round(111.61 * 30); f++) { const t = f / 30; window.renderAt(t); const P = window.CAST40; if (!P) continue; frames++;
      for (const [k, s] of [['J', 'แจ็ค'], ['D', 'แดน'], ['N', 'นิรัญ']]) { const m = P[k].mouth, ok = W2.some(([sp, a, b]) => sp === s && t >= a - tol && t < b + tol);
        if (m > .02 && !ok) bad.push({ t: +t.toFixed(3), who: s, mouth: +m.toFixed(3) }); if (m > .1 && ok) open[s]++; } }
    return { frames, violations: bad.length, first: bad.slice(0, 8), framesOpen: open, windows: W2.map(([s, a, b]) => `${s} ${a}-${b}`) }; });

  /* 3. cuts */
  R.cuts = await p.evaluate(() => {
    const W2 = CAP.cues.filter(c => c.scene === 4).map(c => [c.speaker, c.start, c.end, c.id]), rows = SHOTS.filter(s => /^4[abcde] /.test(s.n));
    return rows.map(s => { const nx = SHOTS[SHOTS.indexOf(s) + 1], h = nx ? cutHalf7(s.t1) : 0; const hit = nx ? W2.filter(([sp, a, b]) => b > s.t1 - h && a < s.t1 + h).map(w => w.join(' ')) : [];
      return { angle: s.n.split(' ')[0], t0: s.t0, t1: s.t1, length: +(s.t1 - s.t0).toFixed(2), cutAt: s.t1, dissolve: [+(s.t1 - h).toFixed(2), +(s.t1 + h).toFixed(2)], speechInDissolve: hit }; }); });

  /* 4. SFX terminal: event time, file onset, duration, level vs speech peak, overlap with captions */
  R.sfx = await p.evaluate(() => { const ev = EV7.filter(e => e[2] === 'SFX_terminal_1').map(e => e[0]), F = RNS9.files.SFX_terminal_1, caps = CAP.cues.filter(c => c.scene === 4 || c.scene === 3).map(c => [c.id, c.start, c.end]);
    const t0 = ev[0], t1 = t0 + F.dur, hit = caps.filter(c => c[2] > t0 && c[1] < t1);
    return { events: EV7.filter(e => e[0] >= 78 && e[0] < 115).map(e => [e[0], e[2]]), startS: t0, startsMsFrom8153: Math.round((t0 - 81.53) * 1000), fileLeadSilenceMs: +(F.onsetMs).toFixed(1), audibleStartS: +(t0 + 0).toFixed(3), durS: +F.dur.toFixed(3), endS: +t1.toFixed(3), peakInMixDb: +F.peakInMixDb.toFixed(2), speechPeakDb: +RNS9.speechPeakDb.toFixed(2), dbBelowSpeechPeak: +(RNS9.speechPeakDb - F.peakInMixDb).toFixed(2), relPeakDbSetting: RNS9.relPeakDb.SFX_terminal_1, gainDb: +F.gainDb.toFixed(2), rmsDbFile: +F.rmsDb.toFixed(1), captionsOverlappingSfx: hit }; });

  /* 5. zoom per cue + faces + popups */
  R.zoom = await p.evaluate(() => {
    const cs = CAP.cues.filter(c => c.scene === 4).map(c => [c.id, c.speaker, c.start, c.end]), rows = [];
    const at = t => { window.renderAt(t); return { z: camera.zoom, zx: window.ZK40.zoomX, P: window.CAST40 }; };
    for (const [id, sp, a, b] of cs) { const o0 = at(a), o1 = at((a + b) / 2), o2 = at(b - 1 / 30); let zmax = 0; for (let t = a - .3; t <= b + .1; t += 1 / 30) zmax = Math.max(zmax, at(t).zx);
      const mid = at(Math.min(b - .05, a + .9)), fc = s => s.E ? { eye: +s.E.eye.toFixed(2), bl: +s.E.bl.toFixed(2), br: +s.E.br.toFixed(2), inner: +s.E.inner.toFixed(2) } : { eye: +s.NE.eye.toFixed(2), bl: +s.NE.bl.toFixed(2), br: +s.NE.br.toFixed(2), inner: +s.NE.inner.toFixed(2), jaw: +s.NE.jaw.toFixed(2) };
      rows.push({ cue: id, speaker: sp, start: a, end: b, zoomMult_atStart: +o0.zx.toFixed(4), zoomMult_mid: +o1.zx.toFixed(4), zoomMult_atEnd: +o2.zx.toFixed(4), pushInAtEndPct: +((o2.zx - 1) * 100).toFixed(2), peakPushInPct: +((zmax - 1) * 100).toFixed(2), cameraZoomAtStart: +o0.z.toFixed(3), cameraZoomAtEnd: +o2.z.toFixed(3),
        faceJack: fc(mid.P.J), faceDan: fc(mid.P.D), faceNiran: fc(mid.P.N), lookJack: +mid.P.J.look.toFixed(2), lookDan: +mid.P.D.look.toFixed(2), lookNiran: +mid.P.N.look.toFixed(2) }); }
    return rows; });
  R.popups = await p.evaluate(() => {
    const out = [], S = (x, y) => w2s(x, y, 1), nm = { J: 'แจ็ค', D: 'แดน', N: 'นิรัญ' };
    for (const pp of POP40) { const t0 = pp[2], t1 = popEnd40(pp), tm = t0 + .28 + pp[3] / 2; window.renderAt(tm); const st = window.CAST40[pp[0]], h = wp(st, 'head'), sc = st.sc || 1, z = camera.zoom, c = S(h[0] + st.fw * 6, h[1] - 74 * sc), hs = S(h[0], h[1]);
      const cue = CAP.cues.filter(c2 => c2.scene === 4 && t0 >= c2.start - .1 && t0 <= c2.end + .6).map(c2 => c2.id);
      out.push({ who: nm[pp[0]], kind: pp[1], inS: +t0.toFixed(2), fullAt: +(t0 + .28).toFixed(2), holdS: pp[3], outStart: +(t1 - .25).toFixed(2), end: +t1.toFixed(2), cue, centreScreen: [Math.round(c[0]), Math.round(c[1])], bbox: [Math.round(c[0] - 18 * z), Math.round(c[1] - 18 * z), Math.round(c[0] + 18 * z), Math.round(c[1] + 18 * z)], headCentreScreen: [Math.round(hs[0]), Math.round(hs[1])], clearOfHeadPx: Math.round(hs[1] - 32 * sc * z - (c[1] + 18 * z)), insideSafe: c[0] - 18 * z >= 60 && 720 - c[0] - 18 * z >= 60 && c[1] - 18 * z >= 150 }); }
    const per = {}; for (const o of out) for (const c of o.cue) { const k = o.who + '|' + c; per[k] = (per[k] || 0) + 1; }
    return { list: out, maxPerPersonPerCue: Math.max(...Object.values(per)), perPersonPerCue: per }; });

  /* 6. safe area for EVERY frame */
  R.safe = await p.evaluate(async () => {
    const S = (x, y) => w2s(x, y, 1), bad = [], c = document.getElementById('cv'), x = c.getContext('2d'); let frames = 0; const mins = { headL: 1e9, headR: 1e9, headT: 1e9, bodyL: 1e9, bodyR: 1e9, feetBottomMargin: 1e9, capL: 1e9, capR: 1e9, capBottom: 1e9, popL: 1e9, popR: 1e9, popT: 1e9 };
    for (let f = Math.ceil(81.03 * 30); f < Math.round(111.61 * 30); f++) { const t = f / 30; window.renderAt(t); const P = window.CAST40; if (!P) continue; frames++;
      const camX = a => a;
      for (const [k, nm] of [['J', 'jack'], ['D', 'dan'], ['N', 'niran']]) { const s = P[k], h = wp(s, 'head'), hs = S(h[0], h[1]), z = camera.zoom, fo = S(s.X, s.Y), r = 40 * (s.sc || 1) * z;
        const hL = hs[0], hR = 720 - hs[0], hT = hs[1], bL = fo[0] - r * 1.1, bR = 720 - (fo[0] + r * 1.1), fb = 1280 - fo[1];
        /* a figure that is cropped by the frame on purpose is only checked while its head is in frame (4b/4c: Dan / Jack stand off to the right of the screen close-up) */
        const inFrame = hL > -40 && hR > -40 && fo[0] - r * 1.1 < 720 && fo[0] + r * 1.1 > 0 && !(hR < 0);
        if (inFrame) { mins.headL = Math.min(mins.headL, hL); mins.headR = Math.min(mins.headR, hR); mins.headT = Math.min(mins.headT, hT); mins.bodyL = Math.min(mins.bodyL, bL); mins.bodyR = Math.min(mins.bodyR, bR); mins.feetBottomMargin = Math.min(mins.feetBottomMargin, fb);
          if (hL < 60 || hR < 60 || hT < 150 || fb < 220) bad.push({ t: +t.toFixed(3), who: nm, headX: Math.round(hs[0]), headY: Math.round(hs[1]), feetY: Math.round(fo[1]), bodyLeft: Math.round(bL), bodyRight: Math.round(720 - bR) }); } }
      for (const pp of POP40) if (t >= pp[2] && t <= popEnd40(pp)) { const st = P[pp[0]], h = wp(st, 'head'), c2 = S(h[0] + st.fw * 6, h[1] - 74 * (st.sc || 1)), z = camera.zoom; mins.popL = Math.min(mins.popL, c2[0] - 18 * z); mins.popR = Math.min(mins.popR, 720 - c2[0] - 18 * z); mins.popT = Math.min(mins.popT, c2[1] - 18 * z); if (c2[0] - 18 * z < 60 || 720 - c2[0] - 18 * z < 60 || c2[1] - 18 * z < 150) bad.push({ t: +t.toFixed(3), popup: pp[1], x: Math.round(c2[0]), y: Math.round(c2[1]) }); }
      const ac = activeCue(t); if (ac) { const y0 = 760, d = x.getImageData(0, y0, 720, 520).data; let x0 = 720, x1 = 0, y1 = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 238 && d[i + 1] > 238 && d[i + 2] > 238) { const px = (i / 4) % 720, py = Math.floor(i / 4 / 720) + y0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py > y1) y1 = py; }
        if (x1 > 0) { mins.capL = Math.min(mins.capL, x0); mins.capR = Math.min(mins.capR, 720 - x1); mins.capBottom = Math.min(mins.capBottom, 1280 - y1); if (x0 < 60 || 720 - x1 < 60 || 1280 - y1 < 220) bad.push({ t: +t.toFixed(3), caption: ac.id, left: x0, right: x1, bottomY: y1 }); } } }
    return { frames, violations: bad.length, first: bad.slice(0, 12), minMargins: Object.fromEntries(Object.entries(mins).map(([k, v]) => [k, Math.round(v)])), rule: 'head x>=60 from both sides (only while the head is in frame), head y>=150, feet >=220 above bottom, caption box >=60 sides / >=220 bottom, popup box x>=60 / y>=150' }; });

  /* 6b. screen light / dark checks: nothing but the cast, the monitor and the desk is lit. mean luma of the top 18 % of the frame + the left strip, at several times */
  R.darkRoom = await p.evaluate(() => { const out = []; const c = document.getElementById('cv'), x = c.getContext('2d');
    for (const t of [81.1, 82, 85, 88, 93, 100, 104, 108, 111.3]) { window.renderAt(t); const d = x.getImageData(0, 0, 720, 230).data; let m = 0, mx = 0; for (let i = 0; i < d.length; i += 4) { const l = .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; m += l; if (l > mx) mx = l; } out.push({ t, topBandMeanLuma: +(m / (d.length / 4)).toFixed(1), topBandMaxLuma: Math.round(mx) }); } return out; });

  /* 6c. clip: which still, tear windows, image jitter */
  R.clip = await p.evaluate(() => ({ stillsBaked: !!E10.clip4, still: E10.clip4 ? E10.clip4.map(c => [c.width, c.height]) : null, swapAt: X40.swap, scr: X40.scr, base64KB: Math.round((window.RES4.L.length + window.RES4.R.length) * 3 / 4 / 1024 * 10) / 10 }));

  R.frames = [];
  for (const t of [82, 85, 88, 93, 100, 104, 108, 111.3]) {
    const url = await p.evaluate(t => { window.renderAt(t); return document.getElementById('cv').toDataURL('image/png'); }, t);
    const fn = `s4_${t.toFixed(2).padStart(6, '0')}.png`; fs.writeFileSync(path.join(FR, fn), Buffer.from(url.split(',')[1], 'base64')); R.frames.push('ep10/build/frames/' + fn); }

  /* 7. dissolves */
  R.dissolves = await p.evaluate(() => { const hi = cutHalf7(81.03), ho = cutHalf7(111.61), L3 = CAP.cues.find(c => c.id === 'L3'), R5 = CAP.cues.find(c => c.id === 'R5'), D4 = CAP.cues.find(c => c.id === 'D4'), nx = CAP.cues.filter(c => c.scene === 5)[0];
    return { in: { cut: 81.03, half: hi, from: +(81.03 - hi).toFixed(3), to: +(81.03 + hi).toFixed(3), L3end: L3.end, gapAfterL3S: +(81.03 - hi - L3.end).toFixed(3), firstCueOfScene4: 'R5 start ' + R5.start, gapBeforeR5S: +(R5.start - (81.03 + hi)).toFixed(3) },
      out: { cut: 111.61, half: ho, from: +(111.61 - ho).toFixed(3), to: +(111.61 + ho).toFixed(3), D4end: D4.end, gapAfterD4S: +(111.61 - ho - D4.end).toFixed(3), firstCueOfScene5: nx.id + ' start ' + nx.start, gapBeforeItS: +(nx.start - (111.61 + ho)).toFixed(3), sceneStarts: CAP.scene_starts.slice(2, 6) } }; });
  await p.close();

  if (process.env.QA_QUICK) { fs.writeFileSync(OUT.replace('.json', '_quick.json'), JSON.stringify(R, null, 1)); await b.close(); return; }
  /* 8. real playback 78 -> 114 s + seeks */
  const e0 = errs.length; p = await mkPage();
  R.playback = await p.evaluate(async () => { seek(78); started = true; await play(); const log = [], t0 = performance.now(); while (performance.now() - t0 < 36200) { await new Promise(r => setTimeout(r, 2000)); log.push(+clock().toFixed(2)); } const end = clock(); pause(); return { clockEvery2s: log, clockAtEnd: +end.toFixed(2) }; });
  const seeks = [];
  for (const x of [83, 88, 94, 100, 107]) seeks.push(await p.evaluate(async x => { seek(x); started = true; await play(); await new Promise(r => setTimeout(r, 3000)); const c = clock(); pause(); return { seekTo: x, clockAfter3s: +c.toFixed(2) }; }, x));
  R.seeks = seeks; R.consoleErrorsDuringPlayback = errs.slice(e0); R.consoleErrorsAll = errs;
  fs.writeFileSync(OUT, JSON.stringify(R, null, 1)); console.log(JSON.stringify(R, null, 1).slice(0, 15000));
  await b.close();
})();
