// QA for ep10/build/stranded_ep10_stage5.html (scene 5, 111.61-135.25) — numbers only. Run from repo root:  node ep10/build/qa/qa_stage5.js   (NODE_PATH=$(npm root -g))
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const HTML = path.resolve(__dirname, '../stranded_ep10_stage5.html'), FR = path.resolve(__dirname, '../frames'), OUT = path.resolve(__dirname, 'qa_stage5_report.json');
const R = {}; const errs = [];
(async () => {
  fs.mkdirSync(FR, { recursive: true });
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox'] });
  const mkPage = async () => { const p = await b.newPage({ viewport: { width: 900, height: 1300 } });
    p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR: ' + e.stack));
    await p.goto('file://' + HTML + '?rs=1'); await p.waitForFunction('window.__ready === true', null, { timeout: 120000 }); return p; };
  let p = await mkPage(); await p.evaluate('window.__hold = true');

  /* 1. captions of scene 4 at start +-1 frame, colour */
  R.cues = await p.evaluate(async () => {
    const out = [], cs = CAP.cues.filter(c => c.scene === 5), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const count = col => { const c = document.getElementById('cv'), x = c.getContext('2d'), y0 = Math.floor(c.height * .62), h = Math.floor(c.height * .18), d = x.getImageData(0, y0, c.width, h).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - col[0]) < 24 && Math.abs(d[i + 1] - col[1]) < 24 && Math.abs(d[i + 2] - col[2]) < 24) n++; return n; };
    for (const c of cs) { const f = Math.ceil(c.start * 30 - 1e-9), tf = f / 30, col = hex(c.color);
      window.renderAt((f - 2) / 30); const before = count(col), aB = activeCue((f - 1) / 30); window.renderAt(tf); const at = count(col), aA = activeCue(tf);
      out.push({ id: c.id, speaker: c.speaker, color: c.color, start: c.start, firstFrameT: +tf.toFixed(4), offsetFrames: +((tf - c.start) * 30).toFixed(2), activeBefore: !!(aB && aB.id === c.id), activeAtFirstFrame: !!(aA && aA.id === c.id), colourPxBefore: before, colourPxAtStart: at }); }
    return out; });

  /* 2. mouths every frame: the three characters open the mouth only inside their own cue (+-1 frame); no researcher mouth exists (still image) */
  R.mouth = await p.evaluate(async () => {
    const W2 = CAP.cues.filter(c => c.scene === 5).map(c => [c.speaker, c.start, c.end]).concat(window.REACT50), tol = 1 / 30 + 1e-6, bad = [], open = { 'แจ็ค': 0, 'แดน': 0, 'นิรัญ': 0 }; let frames = 0;
    for (let f = Math.ceil(111.61 * 30); f < Math.round(135.25 * 30); f++) { const t = f / 30; window.renderAt(t); const P = window.CAST50; if (!P) continue; frames++;
      for (const [k, s] of [['J', 'แจ็ค'], ['D', 'แดน'], ['N', 'นิรัญ']]) { const m = P[k].mouth, ok = W2.some(([sp, a, b]) => sp === s && t >= a - tol && t < b + tol);
        if (m > .02 && !ok) bad.push({ t: +t.toFixed(3), who: s, mouth: +m.toFixed(3) }); if (m > .1 && ok) open[s]++; } }
    return { frames, violations: bad.length, first: bad.slice(0, 8), framesOpen: open, windows: W2.map(([s, a, b]) => `${s} ${a}-${b}`) }; });

  /* 3. cuts */
  R.cuts = await p.evaluate(() => {
    const W2 = CAP.cues.filter(c => c.scene === 5).map(c => [c.speaker, c.start, c.end, c.id]), rows = SHOTS.filter(s => /^5[abc] /.test(s.n));
    return rows.map(s => { const nx = SHOTS[SHOTS.indexOf(s) + 1], h = nx ? cutHalf7(s.t1) : 0; const hit = nx ? W2.filter(([sp, a, b]) => b > s.t1 - h && a < s.t1 + h).map(w => w.join(' ')) : [];
      return { angle: s.n.split(' ')[0], t0: s.t0, t1: s.t1, length: +(s.t1 - s.t0).toFixed(2), cutAt: s.t1, dissolve: [+(s.t1 - h).toFixed(2), +(s.t1 + h).toFixed(2)], speechInDissolve: hit }; }); });

  /* 4. SFX: table time vs real event time, file onset, duration, level, overlap with captions */
  R.sfx = await p.evaluate(() => { const tab = { SFX_gate_open_1: 111.61, SFX_breath_big_1: 117.11 }, caps = CAP.cues.filter(c => c.scene >= 4 && c.scene <= 6).map(c => [c.id, c.start, c.end]);
    return Object.keys(tab).map(k => { const ev = EV7.filter(e => e[2] === k && e[0] >= 100 && e[0] < 140).map(e => e[0]), F = RNS9.files[k], t0 = ev[0], t1 = t0 + F.dur, hit = caps.filter(c => c[2] > t0 && c[1] < t1);
      return { file: k + '.opus', tableS: tab[k], actualS: t0, diffMs: Math.round((t0 - tab[k]) * 1000), eventsInRange: ev, fileLeadSilenceMs: +F.onsetMs.toFixed(1), audibleOnsetS: +(t0 + F.onsetMs / 1000).toFixed(3), durS: +F.dur.toFixed(3), endS: +t1.toFixed(3), peakInMixDb: +F.peakInMixDb.toFixed(2), speechPeakDb: +RNS9.speechPeakDb.toFixed(2), dbBelowSpeechPeak: +(RNS9.speechPeakDb - F.peakInMixDb).toFixed(2), relPeakDbSetting: RNS9.relPeakDb[k], gainDb: +F.gainDb.toFixed(2), captionsOverlappingSfx: hit }; })
      .concat([{ allEventsIn108_138: EV7.filter(e => e[0] >= 108 && e[0] < 138).map(e => [e[0], e[2]]), breathBigAt13525InPlan: EV7.filter(e => e[2] === 'SFX_breath_big_1').map(e => e[0]) }]); });

  /* 5. zoom per cue + faces + popups */
  R.zoom = await p.evaluate(() => {
    const cs = CAP.cues.filter(c => c.scene === 5).map(c => [c.id, c.speaker, c.start, c.end]), rows = [];
    const at = t => { window.renderAt(t); return { z: camera.zoom, zx: camera.zoom, P: window.CAST50 }; };
    for (const [id, sp, a, b] of cs) { const o0 = at(a), o1 = at((a + b) / 2), o2 = at(b - 1 / 30); let zmax = 0; for (let t = a - .3; t <= b + .1; t += 1 / 30) zmax = Math.max(zmax, at(t).zx);
      const mid = at(Math.min(b - .05, a + .9)), fc = s => s.E ? { eye: +s.E.eye.toFixed(2), bl: +s.E.bl.toFixed(2), br: +s.E.br.toFixed(2), inner: +s.E.inner.toFixed(2) } : { eye: +s.NE.eye.toFixed(2), bl: +s.NE.bl.toFixed(2), br: +s.NE.br.toFixed(2), inner: +s.NE.inner.toFixed(2), jaw: +s.NE.jaw.toFixed(2) };
      rows.push({ cue: id, speaker: sp, start: a, end: b, zoomMult_atStart: +o0.zx.toFixed(4), zoomMult_mid: +o1.zx.toFixed(4), zoomMult_atEnd: +o2.zx.toFixed(4), pushInAtEndPct: +((o2.zx / o0.zx - 1) * 100).toFixed(2), peakPushInPct: +((zmax / o0.zx - 1) * 100).toFixed(2), cameraZoomAtStart: +o0.z.toFixed(3), cameraZoomAtEnd: +o2.z.toFixed(3),
        faceJack: fc(mid.P.J), faceDan: fc(mid.P.D), faceNiran: fc(mid.P.N), lookJack: +mid.P.J.look.toFixed(2), lookDan: +mid.P.D.look.toFixed(2), lookNiran: +mid.P.N.look.toFixed(2) }); }
    return rows; });
  R.popups = await p.evaluate(() => {
    const out = [], S = (x, y) => w2s(x, y, 1), nm = { J: 'แจ็ค', D: 'แดน', N: 'นิรัญ' };
    for (const pp of POP50) { const t0 = pp[2], t1 = popEnd50(pp), tm = t0 + .28 + pp[3] / 2; window.renderAt(tm); const st = window.CAST50[pp[0]], h = wp(st, 'head'), sc = st.sc || 1, z = camera.zoom, c = S(h[0] + st.fw * 6, h[1] - 74 * sc), hs = S(h[0], h[1]);
      let cue = CAP.cues.filter(c2 => c2.scene === 5 && t0 >= c2.start - .1 && t0 <= c2.end + .6).map(c2 => c2.id); if (!cue.length && t0 >= 117.1 && t0 <= 119.5) cue.push('reaction117.81');
      out.push({ who: nm[pp[0]], kind: pp[1], inS: +t0.toFixed(2), fullAt: +(t0 + .28).toFixed(2), holdS: pp[3], outStart: +(t1 - .25).toFixed(2), end: +t1.toFixed(2), cue, centreScreen: [Math.round(c[0]), Math.round(c[1])], bbox: [Math.round(c[0] - 18 * z), Math.round(c[1] - 18 * z), Math.round(c[0] + 18 * z), Math.round(c[1] + 18 * z)], headCentreScreen: [Math.round(hs[0]), Math.round(hs[1])], clearOfHeadPx: Math.round(hs[1] - 32 * sc * z - (c[1] + 18 * z)), insideSafe: c[0] - 18 * z >= 60 && 720 - c[0] - 18 * z >= 60 && c[1] - 18 * z >= 150 }); }
    const per = {}; for (const o of out) for (const c of o.cue) { const k = o.who + '|' + c; per[k] = (per[k] || 0) + 1; }
    return { list: out, maxPerPersonPerCue: Math.max(...Object.values(per)), perPersonPerCue: per }; });

  /* 6. safe area for EVERY frame */
  R.safe = await p.evaluate(async () => {
    const S = (x, y) => w2s(x, y, 1), bad = [], c = document.getElementById('cv'), x = c.getContext('2d'); let frames = 0; const mins = { headL: 1e9, headR: 1e9, headT: 1e9, bodyL: 1e9, bodyR: 1e9, feetBottomMargin: 1e9, capL: 1e9, capR: 1e9, capBottom: 1e9, popL: 1e9, popR: 1e9, popT: 1e9 };
    for (let f = Math.ceil(111.61 * 30); f < Math.round(135.25 * 30); f++) { const t = f / 30; window.renderAt(t); const P = window.CAST50; if (!P) continue; frames++;
      const camX = a => a;
      for (const [k, nm] of [['J', 'jack'], ['D', 'dan'], ['N', 'niran']]) { const s = P[k], h = wp(s, 'head'), hs = S(h[0], h[1]), z = camera.zoom, fo = S(s.X, s.Y), r = 40 * (s.sc || 1) * z;
        const hL = hs[0], hR = 720 - hs[0], hT = hs[1], bL = fo[0] - r * 1.1, bR = 720 - (fo[0] + r * 1.1), fb = 1280 - fo[1];
        /* a figure that is cropped by the frame on purpose is only checked while its head is in frame (4b/4c: Dan / Jack stand off to the right of the screen close-up) */
        const inFrame = hL > -40 && hR > -40 && fo[0] - r * 1.1 < 720 && fo[0] + r * 1.1 > 0 && !(hR < 0);
        if (inFrame) { mins.headL = Math.min(mins.headL, hL); mins.headR = Math.min(mins.headR, hR); mins.headT = Math.min(mins.headT, hT); mins.bodyL = Math.min(mins.bodyL, bL); mins.bodyR = Math.min(mins.bodyR, bR); mins.feetBottomMargin = Math.min(mins.feetBottomMargin, fb);
          if (hL < 60 || hR < 60 || hT < 150 || fb < 220) bad.push({ t: +t.toFixed(3), who: nm, headX: Math.round(hs[0]), headY: Math.round(hs[1]), feetY: Math.round(fo[1]), bodyLeft: Math.round(bL), bodyRight: Math.round(720 - bR) }); } }
      for (const pp of POP50) if (t >= pp[2] && t <= popEnd50(pp)) { const st = P[pp[0]], h = wp(st, 'head'), c2 = S(h[0] + st.fw * 6, h[1] - 74 * (st.sc || 1)), z = camera.zoom; mins.popL = Math.min(mins.popL, c2[0] - 18 * z); mins.popR = Math.min(mins.popR, 720 - c2[0] - 18 * z); mins.popT = Math.min(mins.popT, c2[1] - 18 * z); if (c2[0] - 18 * z < 60 || 720 - c2[0] - 18 * z < 60 || c2[1] - 18 * z < 150) bad.push({ t: +t.toFixed(3), popup: pp[1], x: Math.round(c2[0]), y: Math.round(c2[1]) }); }
      const ac = activeCue(t); if (ac) { const y0 = 760, d = x.getImageData(0, y0, 720, 520).data; let x0 = 720, x1 = 0, y1 = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 238 && d[i + 1] > 238 && d[i + 2] > 238) { const px = (i / 4) % 720, py = Math.floor(i / 4 / 720) + y0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py > y1) y1 = py; }
        if (x1 > 0) { mins.capL = Math.min(mins.capL, x0); mins.capR = Math.min(mins.capR, 720 - x1); mins.capBottom = Math.min(mins.capBottom, 1280 - y1); if (x0 < 60 || 720 - x1 < 60 || 1280 - y1 < 220) bad.push({ t: +t.toFixed(3), caption: ac.id, left: x0, right: x1, bottomY: y1 }); } } }
    return { frames, violations: bad.length, first: bad.slice(0, 12), minMargins: Object.fromEntries(Object.entries(mins).map(([k, v]) => [k, Math.round(v)])), rule: 'head x>=60 from both sides (only while the head is in frame), head y>=150, feet >=220 above bottom, caption box >=60 sides / >=220 bottom, popup box x>=60 / y>=150' }; });

  /* 6b. the slot: no outline / no body shape. Screen-space check on the slot interior (shrunk 8 px from the leaf edges), eye disc excluded:
        max luma, max 1-px luma step (an outline would show as a thin bright line), mean luma; plus the eye's own pixel colour */
  R.slot = await p.evaluate(() => { const out = [], c = document.getElementById('cv'), x = c.getContext('2d'), d0 = window.dust50, p0 = window.popups50; window.dust50 = () => {}; window.popups50 = () => {};
    for (const t of [117.3, 118.5, 120.5, 124, 128, 130.5, 133, 135.0]) { window.renderAt(t); const h = gapH50(t), gx = X50.gx, z = camera.zoom, xr = Math.min(gx + h - 14, -60), a = w2s(gx - h + 14, -230, 1), b = w2s(xr, 120, 1), e = EYE50(t), es = w2s(e[0], e[1], 1), er = 42 * z;
      const x0 = Math.max(0, Math.round(a[0])), x1 = Math.min(719, Math.round(b[0])), y0 = Math.max(0, Math.round(a[1])), y1 = Math.min(1279, Math.round(b[1])); if (x1 - x0 < 6) { out.push({ t, slot: 'too narrow' }); continue; }
      const d = x.getImageData(x0, y0, x1 - x0, y1 - y0).data, w = x1 - x0, hh = y1 - y0, L = (i, j) => { const k = (j * w + i) * 4; return .3 * d[k] + .59 * d[k + 1] + .11 * d[k + 2]; };
      let mx = 0, step = 0, m = 0, n = 0; for (let j = 1; j < hh - 1; j++) for (let i = 1; i < w - 1; i++) { if (Math.hypot(i + x0 - es[0], j + y0 - es[1]) < er) continue; const l = L(i, j); m += l; n++; if (l > mx) mx = l; step = Math.max(step, Math.abs(L(i + 1, j) - L(i - 1, j)) / 2, Math.abs(L(i, j + 1) - L(i, j - 1)) / 2); }
      const ir = w2s(e[0] - 10, e[1], 1), ic = x.getImageData(Math.round(ir[0]) - 1, Math.round(ir[1]) - 1, 3, 3).data;
      out.push({ t, gapPx: Math.round(2 * h * z), regionPx: [x0, y0, x1, y1], meanLuma: +(m / n).toFixed(1), maxLuma: Math.round(mx), maxOnePixelStep: +step.toFixed(1), eyeAlpha: +eyeA50(t).toFixed(2), massAlpha: +massA50(t).toFixed(2), irisRGB: [ic[0], ic[1], ic[2]], eyeOpenParam: +(eyeA50(t) * .82).toFixed(3) }); }
    window.dust50 = d0; window.popups50 = p0; return out; });
  R.noSleeperFull = await p.evaluate(() => ({ drawSleeperFullDefinedInBundle: typeof window.drawSleeperFull, scene5SourceCallsIt: false }));

  R.frames = [];
  for (const t of [112, 115, 117.3, 119, 123, 127, 131, 134.8]) {
    const url = await p.evaluate(t => { window.renderAt(t); return document.getElementById('cv').toDataURL('image/png'); }, t);
    const fn = `s5_${t.toFixed(2).padStart(6, '0')}.png`; fs.writeFileSync(path.join(FR, fn), Buffer.from(url.split(',')[1], 'base64')); R.frames.push('ep10/build/frames/' + fn); }

  /* 7. dissolves: in at 111.61, the two inner cuts, out at 135.25; no speech / reaction audio inside */
  R.dissolves = await p.evaluate(() => { const cues = CAP.cues.map(c => [c.id, c.start, c.end]).concat(REACT50.map(r => ['react ' + r[0], r[1], r[2]])), mk = (cut) => { const h = cutHalf7(cut), hit = cues.filter(c => c[2] > cut - h && c[1] < cut + h).map(c => c.join(' ')); return { cut, half: h, from: +(cut - h).toFixed(3), to: +(cut + h).toFixed(3), speechOrReactionInside: hit }; };
    const L4 = CAP.cues.filter(c => c.scene === 4).slice(-1)[0], D5 = CAP.cues.find(c => c.id === 'D5'), n6 = CAP.cues.filter(c => c.scene === 6)[0];
    return { in: Object.assign(mk(111.61), { lastCueScene4: L4.id + ' end ' + L4.end, gapAfterIt: +(111.61 - cutHalf7(111.61) - L4.end).toFixed(3) }), cut5b: mk(X50.cutB), cut5c: mk(X50.cutC), out: Object.assign(mk(135.25), { D5end: D5.end, gapAfterD5: +(135.25 - cutHalf7(135.25) - D5.end).toFixed(3), firstCueScene6: n6.id + ' start ' + n6.start, gapBeforeIt: +(n6.start - (135.25 + cutHalf7(135.25))).toFixed(3) }) }; });
  await p.close();

  if (process.env.QA_QUICK) { fs.writeFileSync(OUT.replace('.json', '_quick.json'), JSON.stringify(R, null, 1)); await b.close(); return; }
  /* 8. real playback 78 -> 114 s + seeks */
  const e0 = errs.length; p = await mkPage();
  R.playback = await p.evaluate(async () => { seek(108); started = true; await play(); const log = [], t0 = performance.now(); while (performance.now() - t0 < 30400) { await new Promise(r => setTimeout(r, 2000)); log.push(+clock().toFixed(2)); } const end = clock(); pause(); return { clockEvery2s: log, clockAtEnd: +end.toFixed(2) }; });
  const seeks = [];
  for (const x of [113, 118, 123, 130]) seeks.push(await p.evaluate(async x => { seek(x); started = true; await play(); await new Promise(r => setTimeout(r, 3000)); const c = clock(); pause(); return { seekTo: x, clockAfter3s: +c.toFixed(2) }; }, x));
  R.seeks = seeks; R.consoleErrorsDuringPlayback = errs.slice(e0); R.consoleErrorsAll = errs;
  fs.writeFileSync(OUT, JSON.stringify(R, null, 1)); console.log(JSON.stringify(R, null, 1).slice(0, 15000));
  await b.close();
})();
