// QA for ep10/build/stranded_ep10_stage7b.html (scene 7, 159.01-189.38) — numbers only. Run from repo root:  node ep10/build/qa/qa_stage7b.js   (NODE_PATH=$(npm root -g))
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const HTML = path.resolve(__dirname, '../stranded_ep10_stage7b.html'), FR = path.resolve(__dirname, '../frames'), OUT = path.resolve(__dirname, 'qa_stage7b_report.json');
const R = {}; const errs = [];
(async () => {
  fs.mkdirSync(FR, { recursive: true });
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox'] });
  const mkPage = async () => { const p = await b.newPage({ viewport: { width: 900, height: 1300 } });
    p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR: ' + e.stack));
    await p.goto('file://' + HTML + '?rs=1'); await p.waitForFunction('window.__ready === true', null, { timeout: 120000 }); return p; };
  let p = await mkPage(); await p.evaluate('window.__hold = true');

  /* 1. captions at start +-1 frame + colour */
  R.cues = await p.evaluate(async () => {
    const out = [], cs = CAP.cues.filter(c => c.scene === 7), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const count = col => { const c = document.getElementById('cv'), x = c.getContext('2d'), y0 = Math.floor(c.height * .62), h = Math.floor(c.height * .18), d = x.getImageData(0, y0, c.width, h).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - col[0]) < 24 && Math.abs(d[i + 1] - col[1]) < 24 && Math.abs(d[i + 2] - col[2]) < 24) n++; return n; };
    for (const c of cs) { const f = Math.ceil(c.start * 30 - 1e-9), tf = f / 30, col = hex(c.color);
      window.renderAt((f - 2) / 30); const before = count(col), aB = activeCue((f - 1) / 30); window.renderAt(tf); const at = count(col), aA = activeCue(tf);
      out.push({ id: c.id, speaker: c.speaker, color: c.color, text: c.text, start: c.start, end: c.end, firstFrameT: +tf.toFixed(4), offsetFrames: +((tf - c.start) * 30).toFixed(2), activeBefore: !!(aB && aB.id === c.id), activeAtFirstFrame: !!(aA && aA.id === c.id), colourPxBefore: before, colourPxAtStart: at }); }
    return out; });

  /* 2. mouths every frame */
  R.mouth = await p.evaluate(async () => {
    const W2 = CAP.cues.filter(c => c.scene === 7).map(c => [c.speaker, c.start, c.end]).concat(window.REACT70), tol = 1 / 30 + 1e-6, bad = [], open = { 'แจ็ค': 0, 'แดน': 0, 'นิรัญ': 0 }, perCue = {}; let frames = 0;
    for (let f = Math.ceil(159.01 * 30); f < Math.round(189.38 * 30); f++) { const t = f / 30; window.renderAt(t); const P = window.CAST70; if (!P) continue; frames++;
      for (const [k, s] of [['J', 'แจ็ค'], ['D', 'แดน'], ['N', 'นิรัญ']]) { const m = P[k].mouth, ok = W2.some(([sp, a, b]) => sp === s && t >= a - tol && t < b + tol);
        if (m > .02 && !ok) bad.push({ t: +t.toFixed(3), who: s, mouth: +m.toFixed(3) }); if (m > .1 && ok) { open[s]++; const w = W2.find(([sp, a, b]) => sp === s && t >= a - tol && t < b + tol); const key = s + ' ' + w[1] + '-' + w[2]; perCue[key] = (perCue[key] || 0) + 1; } } }
    return { frames, violations: bad.length, first: bad.slice(0, 8), framesOpen: open, framesOpenPerWindow: perCue, windows: W2.map(([s, a, b]) => `${s} ${a}-${b}`) }; });

  /* 3. cuts + zoom per cue */
  R.cuts = await p.evaluate(() => {
    const W2 = CAP.cues.filter(c => c.scene === 7).map(c => [c.speaker, c.start, c.end, c.id]).concat(REACT70.map(r => [r[0], r[1], r[2], 'react'])), rows = SHOTS.filter(s => /^7[abcde] /.test(s.n));
    return rows.map(s => { const nx = SHOTS[SHOTS.indexOf(s) + 1], h = nx ? cutHalf7(s.t1) : 0; const hit = nx ? W2.filter(([sp, a, b]) => b > s.t1 - h && a < s.t1 + h).map(w => w.join(' ')) : [];
      return { angle: s.n.split(' ')[0], t0: s.t0, t1: s.t1, length: +(s.t1 - s.t0).toFixed(2), cutAt: s.t1, dissolve: [+(s.t1 - h).toFixed(2), +(s.t1 + h).toFixed(2)], speechInDissolve: hit }; }); });
  R.zoom = await p.evaluate(() => {
    const rows = [], at = t => { window.renderAt(t); return { z: camera.zoom, P: window.CAST70 }; };
    for (const c of CAP.cues.filter(c => c.scene === 7).map(c => ({ id: c.id, speaker: c.speaker, start: c.start, end: c.end })).concat(REACT70.map(r => ({ id: 'react ' + r[0], speaker: r[0], start: r[1], end: r[2] })))) { const a = c.start, b = c.end, o0 = at(a), o2 = at(b - 1 / 30); let zmax = 0; for (let t = a - .3; t <= b + .1; t += 1 / 30) zmax = Math.max(zmax, at(t).z);
      const mid = at(Math.min(b - .05, a + .9)), fc = s => s.E ? { eye: +s.E.eye.toFixed(2), bl: +s.E.bl.toFixed(2), br: +s.E.br.toFixed(2), inner: +s.E.inner.toFixed(2) } : { eye: +s.NE.eye.toFixed(2), bl: +s.NE.bl.toFixed(2), br: +s.NE.br.toFixed(2), inner: +s.NE.inner.toFixed(2) };
      rows.push({ cue: c.id, speaker: c.speaker, start: a, end: b, cameraZoomAtStart: +o0.z.toFixed(4), cameraZoomAtEnd: +o2.z.toFixed(4), pushInAtEndPct: +((o2.z / o0.z - 1) * 100).toFixed(2), peakPushInPct: +((zmax / o0.z - 1) * 100).toFixed(2),
        faceJack: fc(mid.P.J), faceDan: fc(mid.P.D), faceNiran: fc(mid.P.N), lookJack: +mid.P.J.look.toFixed(2), lookDan: +mid.P.D.look.toFixed(2), lookNiran: +mid.P.N.look.toFixed(2) }); }
    return rows; });
  R.silences = await p.evaluate(() => { const W2 = CAP.cues.filter(c => c.scene === 7).map(c => [c.start, c.end, c.id]).concat(REACT70.map(r => [r[1], r[2], 'react ' + r[0]])).sort((a, b) => a[0] - b[0]), gaps = []; let prev = [159.01, 159.01, 'scene start'];
    for (const w of W2.concat([[189.38, 189.38, 'scene end']])) { gaps.push({ from: +prev[1].toFixed(2), to: +w[0].toFixed(2), len: +(w[0] - prev[1]).toFixed(2), between: prev[2] + ' → ' + w[2] }); prev = w[1] > prev[1] ? w : prev; } return gaps; });

  /* 4/5. proportions + head direction at t = 160, 166, 172, 180, 187 */
  R.proportions = await p.evaluate(() => { const out = [];
    for (const t of [160, 166, 172, 180, 187]) { window.renderAt(t); const P = cast60(t), P7 = window.CAST70, Hc = charHeights60(P7), sc = SLP60.scale, pz = Object.assign(pose70(t), { noShadow: 1 });
      const S = bbox60(x => window.drawSleeperFull(x, pz, 0), 1400, 700, 800, 600, .25), sh = -S.y0 * sc, len = (S.x1 - S.x0) * sc, hb = (Hc.J + Hc.D + Hc.N) / 3;
      const ps = pose70(t), hl = ps.headLower, ht = ps.headTurn, a1 = .2 + .85 * hl, away = Math.max(0, -ht), a2 = .28 + .5 * a1 + .45 * hl - .22 * away;
      out.push({ t, scale: +sc.toFixed(4), personHeightPx: { jack: Math.round(Hc.J), dan: Math.round(Hc.D), niran: Math.round(Hc.N), mean: +hb.toFixed(1) }, sleeperShoulderPx: Math.round(sh), sleeperLengthPx: Math.round(len), shoulderOverMean: +(sh / hb).toFixed(2), lengthOverMean: +(len / hb).toFixed(2),
        shoulderOverJack: +(sh / Hc.J).toFixed(2), lengthOverJack: +(len / Hc.J).toFixed(2), shoulderOverDan: +(sh / Hc.D).toFixed(2), lengthOverDan: +(len / Hc.D).toFixed(2), shoulderOverNiran: +(sh / Hc.N).toFixed(2), lengthOverNiran: +(len / Hc.N).toFixed(2),
        inRange_shoulder_4p1_pm10: sh / hb >= 3.69 && sh / hb <= 4.51, inRange_length_10p4_pm10: len / hb >= 9.36 && len / hb <= 11.44, head: { headTurn: +ht.toFixed(3), eyeLook: ps.eyeLook, headLower: +hl.toFixed(3), headAngleDownDeg: +(a2 * 180 / Math.PI).toFixed(1), towardCameraLane: ht > .001, note: 'headTurn > 0 = towards the camera lane (where the three stand); <= 0 = profile or away; the face always points +x (right, away from the three at x 1090-1300 under its body)' }, gait: +ps.gait.toFixed(4), originX: Math.round(x0S70(t)), cameraZoom: +camera.zoom.toFixed(3) }); }
    return { rows: out, calibration: { scale: SLP60.scale, human: SLP60.human } }; });
  R.headTurnRange = await p.evaluate(() => { let mx = -9, mn = 9, mxT = 0; for (let t = 159.01; t <= 189.38; t += 1 / 30) { const h = pose70(t).headTurn; if (h > mx) { mx = h; mxT = t; } if (h < mn) mn = h; } return { maxHeadTurn: +mx.toFixed(3), atT: +mxT.toFixed(2), minHeadTurn: +mn.toFixed(3), headTurnAt159_01: +pose70(159.01).headTurn.toFixed(3), headTurnAt160: +pose70(160).headTurn.toFixed(3), headTurnFrom162_6_max: (() => { let m = -9; for (let t = 162.6; t <= 189.38; t += 1 / 30) m = Math.max(m, pose70(t).headTurn); return +m.toFixed(3); })() }; });

  /* 6. SFX table */
  R.sfx = await p.evaluate(() => { const tab = { SFX_sleeper_groan_1: 167.50, SFX_deep_pulse_1: 179.04 }, caps = CAP.cues.filter(c => c.scene >= 6 && c.scene <= 8).map(c => [c.id, c.start, c.end]).concat(REACT70.map(r => ['react ' + r[0], r[1], r[2]]));
    const rows = Object.keys(tab).map(k => { const ev = EV7.filter(e => e[2] === k && Math.abs(e[0] - tab[k]) < .5).map(e => e[0]), F = RNS9.files[k], t0 = ev[0], t1 = t0 + F.dur, hit = caps.filter(c => c[2] > t0 && c[1] < t1);
      return { file: k + '.opus', tableS: tab[k], actualS: t0, diffMs: Math.round((t0 - tab[k]) * 1000), fileLeadSilenceMs: +F.onsetMs.toFixed(1), audibleOnsetS: +(t0 + F.onsetMs / 1000).toFixed(3), durS: +F.dur.toFixed(3), endS: +t1.toFixed(3), gainDbRelPeak: +F.gainDb, peakInMixDb: +F.peakInMixDb.toFixed(2), speechPeakDb: +RNS9.speechPeakDb.toFixed(2), dbBelowSpeechPeak: +(RNS9.speechPeakDb - F.peakInMixDb).toFixed(2),
        overlaps: hit.map(c => ({ with: c[0], overlapMs: Math.round((Math.min(c[2], t1) - Math.max(c[1], t0)) * 1000) })) }; });
    return { rows, allSfxEventsIn155_192: EV7.filter(e => e[0] >= 155 && e[0] < 192).map(e => [e[0], e[2]]), deepPulseEvents: EV7.filter(e => e[2] === 'SFX_deep_pulse_1').map(e => e[0]), backStepLanding: EV70.map(e => +e.t.toFixed(3)) }; });

  /* 7. popups + acting table + safe area */
  R.popups = await p.evaluate(() => {
    const out = [], S = (x, y) => w2s(x, y, 1), nm = { J: 'แจ็ค', D: 'แดน', N: 'นิรัญ' }, windows = CAP.cues.filter(c => c.scene === 7).map(c => [c.id, c.start - .1, c.end + .6]).concat([['groan167.50', 167.4, 169.3], ['react169.50', 169.4, 171.7], ['react184.19', 184.1, 187.4]]);
    for (const pp of POP70) { const t0 = pp[2], t1 = popEnd70(pp), tm = t0 + .28 + pp[3] / 2; window.renderAt(tm); const st = window.CAST70[pp[0]], h = wp(st, 'head'), sc = st.sc || 1, z = camera.zoom, ps = Math.min(2.2, Math.max(1, .78 / z)), c = S(h[0] + st.fw * 6, h[1] - (74 + 22 * (ps - 1)) * sc), hs = S(h[0], h[1]);
      const cue = windows.filter(w => t0 >= w[1] && t0 <= w[2]).map(w => w[0]);
      out.push({ who: nm[pp[0]], kind: pp[1], inS: +t0.toFixed(2), fullAt: +(t0 + .28).toFixed(2), holdS: pp[3], outStart: +(t1 - .25).toFixed(2), end: +t1.toFixed(2), cue: cue.join('/'), centreScreen: [Math.round(c[0]), Math.round(c[1])], clearOfHeadPx: Math.round(hs[1] - c[1]) }); }
    const per = {}; for (const o of out) { const k = o.who + '|' + o.cue.split('/')[0]; per[k] = (per[k] || 0) + 1; }
    return { list: out, maxPerPersonPerCue: Math.max(...Object.values(per)), perPersonPerCue: per }; });
  R.safe = await p.evaluate(async () => {
    const S = (x, y) => w2s(x, y, 1), bad = [], c = document.getElementById('cv'), x = c.getContext('2d'); let frames = 0; const mins = { headL: 1e9, headR: 1e9, headT: 1e9, feetBottomMargin: 1e9, capL: 1e9, capR: 1e9, capBottom: 1e9, popL: 1e9, popR: 1e9, popT: 1e9, sleeperHeadRightIn7a: 1e9, sleeperTailLeftIn7a: 1e9 };
    for (let f = Math.ceil(159.01 * 30); f < Math.round(189.38 * 30); f++) { const t = f / 30; window.renderAt(t); const P = window.CAST70; if (!P) continue; frames++;
      for (const [k, nm] of [['J', 'jack'], ['D', 'dan'], ['N', 'niran']]) { const s = P[k], h = wp(s, 'head'), hs = S(h[0], h[1]), z = camera.zoom, fo = S(s.X, s.Y), r = 40 * (s.sc || 1) * z, hL = hs[0], hR = 720 - hs[0], hT = hs[1], fb = 1280 - fo[1];
        const inFrame = hL > -40 && hR > -40 && fo[0] - r * 1.1 < 720 && fo[0] + r * 1.1 > 0; if (inFrame) { mins.headL = Math.min(mins.headL, hL); mins.headR = Math.min(mins.headR, hR); mins.headT = Math.min(mins.headT, hT); mins.feetBottomMargin = Math.min(mins.feetBottomMargin, fb);
          if (hL < 60 || hR < 60 || hT < 150 || fb < 220) bad.push({ t: +t.toFixed(3), who: nm, headX: Math.round(hs[0]), headY: Math.round(hs[1]), feetY: Math.round(fo[1]) }); } }
      for (const pp of POP70) if (t >= pp[2] && t <= popEnd70(pp)) { const st = P[pp[0]], h = wp(st, 'head'), z = camera.zoom, ps = Math.min(2.2, Math.max(1, .78 / z)), c2 = S(h[0] + st.fw * 6, h[1] - (74 + 22 * (ps - 1)) * (st.sc || 1)), hw = 17 * ps * z;
        mins.popL = Math.min(mins.popL, c2[0] - hw); mins.popR = Math.min(mins.popR, 720 - c2[0] - hw); mins.popT = Math.min(mins.popT, c2[1] - hw); if (c2[0] - hw < 60 || 720 - c2[0] - hw < 60 || c2[1] - hw < 150) bad.push({ t: +t.toFixed(3), popup: pp[0] + pp[1], x: Math.round(c2[0]), y: Math.round(c2[1]) }); }
      if (t > 161.8 && t < X70.cutB - .2) { const hd = S(x0S70(t) + SLP60.scale * SLP60.headLocal, 0), tl = S(x0S70(t) + SLP60.scale * SLP60.tipLocal, 0); mins.sleeperHeadRightIn7a = Math.min(mins.sleeperHeadRightIn7a, 720 - hd[0]); mins.sleeperTailLeftIn7a = Math.min(mins.sleeperTailLeftIn7a, tl[0]); }
      const ac = activeCue(t); if (ac) { const y0 = 760, d = x.getImageData(0, y0, 720, 520).data; let x0 = 720, x1 = 0, y1 = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 238 && d[i + 1] > 238 && d[i + 2] > 238) { const px = (i / 4) % 720, py = Math.floor(i / 4 / 720) + y0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py > y1) y1 = py; }
        if (x1 > 0) { mins.capL = Math.min(mins.capL, x0); mins.capR = Math.min(mins.capR, 720 - x1); mins.capBottom = Math.min(mins.capBottom, 1280 - y1); if (x0 < 60 || 720 - x1 < 60 || 1280 - y1 < 220) bad.push({ t: +t.toFixed(3), caption: ac.id, left: x0, right: x1, bottomY: y1 }); } } }
    return { frames, violations: bad.length, first: bad.slice(0, 12), minMargins: Object.fromEntries(Object.entries(mins).map(([k, v]) => [k, Math.round(v)])), rule: 'head x>=60 from both sides (only while the head is in frame), head y>=150, feet >=220 above bottom, caption box >=60 sides / >=220 bottom, popup box x>=60 / y>=150; sleeperHead/Tail = distance of the creature tip from the edge in 7a (info)' }; });

  /* 8. render time 7a and 7d */
  R.renderMs = await p.evaluate(() => { const o = {}, run = (a, b) => { const v = []; for (let t = a; t < b; t += 1 / 30) { const s = performance.now(); window.renderAt(t); document.getElementById('cv').getContext('2d').getImageData(0, 0, 1, 1); v.push(performance.now() - s); } return { frames: v.length, meanMs: +(v.reduce((x, y) => x + y, 0) / v.length).toFixed(2), maxMs: +Math.max(...v).toFixed(2), p95Ms: +v.slice().sort((x, y) => x - y)[Math.floor(v.length * .95)].toFixed(2) }; };
    window.renderAt(165); o['7a'] = run(159.01, 164.0); o['7b'] = run(164.0, 168.0); o['7c'] = run(168.0, 175.5); o['7d'] = run(175.5, 183.67); o['7e'] = run(183.67, 189.38); return o; });

  /* 9. no mouth/teeth/blood in the module source, UNKNOWN SIGNAL drawing uses only rings/lines/dots, no forbidden words in scene7 code */
  R.noMouthInModule = await p.evaluate(() => { const srcAll = [window.SLP.drawSleeperFull, window.SLP.legFoot].map(String).join(''); return { containsMouthWord: /mouth|teeth|tooth|fang|blood/i.test(srcAll) }; });
  R.signalDraw = await p.evaluate(() => { const s = String(drawSig70), texts = [...s.matchAll(/fillText\(([^)]*)\)/g)].map(m => m[1]); return { fillTextCalls: texts, primitives: ['arc', 'moveTo/lineTo', 'fillRect'].filter(k => k.split('/').some(a => s.includes(a))), usesPathBeyondRingsWaveDots: /bezier|quadratic|ellipse|polygon|Path2D|drawImage/.test(s) }; });

  /* 10. continuity with 6d: last frame of 6 vs first frame of 7 (same t = 159.01, both shot functions) */
  R.continuity = await p.evaluate(async () => {
    const f6 = SHOTS.find(s => /^6d /.test(s.n)).f, f7 = SHOTS.find(s => /^7a /.test(s.n)).f, cv = document.getElementById('cv'), x = cv.getContext('2d'), snap = () => x.getImageData(0, 0, cv.width, cv.height).data, T = 159.01;
    window.renderAt(0); f6(T); const c6 = { x: camera.x, y: camera.y, z: camera.zoom, rot: camera.rotation }, d6 = snap().slice(); f7(T); const c7 = { x: camera.x, y: camera.y, z: camera.zoom, rot: camera.rotation }, d7 = snap(); let s = 0, n = 0, mx = 0; for (let i = 0; i < d6.length; i += 16) { const d = (Math.abs(d6[i] - d7[i]) + Math.abs(d6[i + 1] - d7[i + 1]) + Math.abs(d6[i + 2] - d7[i + 2])) / 3; s += d; n++; if (d > mx) mx = d; }
    const S6 = { originX: x0S60(T), scale: SLP60.scale }, S7 = { originX: x0S70(T), scale: SLP60.scale }; const P6 = cast60(T), P7 = cast70(T);
    return { camera6dEnd: c6, camera7aStart: c7, creatureOriginX_6: Math.round(S6.originX), creatureOriginX_7: Math.round(S7.originX), creatureOriginDiffPx: +(S7.originX - S6.originX).toFixed(3), creatureScaleDiff: S7.scale - S6.scale, poseDiff: ['gait', 'breath', 'headTurn', 'headLower', 'bob', 'eyeOpen'].map(k => [k, +(pose70(T)[k] - pose60(T)[k]).toFixed(5)]),
      castPosDiffPx: ['J', 'D', 'N'].map(k => [k, +(Math.hypot(P7[k].X - P6[k].X, P7[k].Y - P6[k].Y)).toFixed(3)]), meanAbsPixelDiff_0to255: +(s / n).toFixed(3), maxPixelDiff: +mx.toFixed(1), note: 'same t, frame of 6d vs 7a, 1/4 of the pixels sampled' }; });

  /* 11. frames */
  R.frames = [];
  for (const t of [159.3, 162.5, 166, 168, 172, 178, 179.5, 184.5, 188.9]) {
    const url = await p.evaluate(t => { window.renderAt(t); return document.getElementById('cv').toDataURL('image/png'); }, t);
    const fn = `s7b_${t.toFixed(2).padStart(6, '0')}.png`; fs.writeFileSync(path.join(FR, fn), Buffer.from(url.split(',')[1], 'base64')); R.frames.push('ep10/build/frames/' + fn); }

  /* 12. dissolves */
  R.dissolves = await p.evaluate(() => { const cues = CAP.cues.map(c => [c.id, c.start, c.end]).concat(REACT60.map(r => ['react60 ' + r[0], r[1], r[2]]), REACT70.map(r => ['react70 ' + r[0], r[1], r[2]])), mk = cut => { const h = cutHalf7(cut), hit = cues.filter(c => c[2] > cut - h && c[1] < cut + h).map(c => c.join(' ')); return { cut, half: h, from: +(cut - h).toFixed(3), to: +(cut + h).toFixed(3), speechOrReactionInside: hit }; };
    const D7 = CAP.cues.find(c => c.id === 'D7'), R9 = CAP.cues.find(c => c.id === 'R9'), D10 = CAP.cues.find(c => c.id === 'D10'), R10 = CAP.cues.find(c => c.id === 'R10');
    return { in: Object.assign(mk(159.01), { D7end: D7.end, firstCueScene7: 'R9 start ' + R9.start, gapBeforeR9: +(R9.start - (159.01 + cutHalf7(159.01))).toFixed(3) }), cut7b: mk(X70.cutB), cut7c: mk(X70.cutC), cut7d: mk(X70.cutD), cut7e: mk(X70.cutE), out: Object.assign(mk(189.38), { lastSpeechOfScene7: 'Dan reaction ends 186.88', firstCueScene8: 'R10 start ' + R10.start, gapAfterReaction: +(189.38 - cutHalf7(189.38) - 186.88).toFixed(3) }) }; });
  await p.close();

  if (process.env.QA_QUICK) { fs.writeFileSync(OUT.replace('.json', '_quick.json'), JSON.stringify(R, null, 1)); await b.close(); return; }
  /* 13. real playback 156 -> 192 s + seeks */
  const e0 = errs.length; p = await mkPage();
  R.playback = await p.evaluate(async () => { seek(156); started = true; await play(); const log = [], t0 = performance.now(); while (performance.now() - t0 < 36400) { await new Promise(r => setTimeout(r, 2000)); log.push(+clock().toFixed(2)); } const end = clock(); pause(); return { clockEvery2s: log, clockAtEnd: +end.toFixed(2) }; });
  const seeks = [];
  for (const x of [162, 170, 179, 185]) seeks.push(await p.evaluate(async x => { seek(x); started = true; await play(); await new Promise(r => setTimeout(r, 3000)); const c = clock(); pause(); return { seekTo: x, clockAfter3s: +c.toFixed(2) }; }, x));
  R.seeks = seeks; R.consoleErrorsDuringPlayback = errs.slice(e0); R.consoleErrorsAll = errs;
  fs.writeFileSync(OUT, JSON.stringify(R, null, 1)); console.log('done; errors:', errs.length);
  await b.close();
})();
