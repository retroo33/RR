// QA for ep10/build/stranded_ep10_stage8.html (scene 8, 189.38-212.89) — numbers only. Run from the repo root:  node ep10/build/qa/qa_stage8.js   (NODE_PATH=$(npm root -g))
// QA_QUICK=1 skips the real-time playback / seeks. Writes qa/qa_stage8_report.json and frames/s8_*.png
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const HTML = path.resolve(__dirname, '../stranded_ep10_stage8.html'), FR = path.resolve(__dirname, '../frames'), OUT = path.resolve(__dirname, 'qa_stage8_report.json');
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
    const out = [], cs = CAP.cues.filter(c => c.scene === 8), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const count = col => { const c = document.getElementById('cv'), x = c.getContext('2d'), y0 = Math.floor(c.height * .62), h = Math.floor(c.height * .18), d = x.getImageData(0, y0, c.width, h).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - col[0]) < 24 && Math.abs(d[i + 1] - col[1]) < 24 && Math.abs(d[i + 2] - col[2]) < 24) n++; return n; };
    for (const c of cs) { const f = Math.ceil(c.start * 30 - 1e-9), tf = f / 30, col = hex(c.color);
      window.renderAt((f - 2) / 30); const before = count(col), aB = activeCue((f - 1) / 30); window.renderAt(tf); const at = count(col), aA = activeCue(tf);
      out.push({ id: c.id, speaker: c.speaker, color: c.color, text: c.text, start: c.start, end: c.end, firstFrameT: +tf.toFixed(4), offsetFrames: +((tf - c.start) * 30).toFixed(2), activeBefore: !!(aB && aB.id === c.id), activeAtFirstFrame: !!(aA && aA.id === c.id), colourPxBefore: before, colourPxAtStart: at }); }
    return out; });

  /* 2 + 3. one pass over every frame of the scene: mouths (cues + every reaction voice) and the safe area */
  const loop = await p.evaluate(async () => {
    const W2 = CAP.cues.filter(c => c.scene === 8).map(c => [c.speaker, c.start, c.end]).concat(window.REACT80), tol = 1 / 30 + 1e-6, bad = [], open = { 'แจ็ค': 0, 'แดน': 0, 'นิรัญ': 0 }, perWin = {}; let frames = 0;
    const S = (x, y) => w2s(x, y, 1), sb = [], c = document.getElementById('cv'), x = c.getContext('2d'); const mins = { headL: 1e9, headR: 1e9, headT: 1e9, feetBottomMargin: 1e9, capL: 1e9, capR: 1e9, capBottom: 1e9, popL: 1e9, popR: 1e9, popT: 1e9 };
    for (let f = Math.ceil(189.38 * 30); f < Math.round(212.89 * 30); f++) { const t = f / 30; window.renderAt(t); const P = window.CAST80; if (!P) continue; frames++;
      for (const [k, s] of [['J', 'แจ็ค'], ['D', 'แดน'], ['N', 'นิรัญ']]) { const m = P[k].mouth, ok = W2.some(([sp, a, b2]) => sp === s && t >= a - tol && t < b2 + tol);
        if (m > .02 && !ok) bad.push({ t: +t.toFixed(3), who: s, mouth: +m.toFixed(3) }); if (m > .1 && ok) { open[s]++; const w = W2.find(([sp, a, b2]) => sp === s && t >= a - tol && t < b2 + tol); const key = s + ' ' + w[1] + '-' + w[2]; perWin[key] = (perWin[key] || 0) + 1; } }
      for (const [k, nm] of [['J', 'jack'], ['D', 'dan'], ['N', 'niran']]) { const s = P[k], h = wp(s, 'head'), hs = S(h[0], h[1]), z = camera.zoom, fo = S(s.X, s.Y), r = 40 * (s.sc || 1) * z, hL = hs[0], hR = 720 - hs[0], hT = hs[1], fb = 1280 - fo[1];
        const flying = k === 'J' && s.flying, inFrame = !flying && hL > -40 && hR > -40 && fo[0] - r * 1.1 < 720 && fo[0] + r * 1.1 > 0; if (inFrame) { mins.headL = Math.min(mins.headL, hL); mins.headR = Math.min(mins.headR, hR); mins.headT = Math.min(mins.headT, hT); mins.feetBottomMargin = Math.min(mins.feetBottomMargin, fb);
          if (hL < 60 || hR < 60 || hT < 150 || fb < 220) sb.push({ t: +t.toFixed(3), who: nm, headX: Math.round(hs[0]), headY: Math.round(hs[1]), feetY: Math.round(fo[1]) }); } }
      for (const pp of POP80) if (t >= pp[2] && t <= popEnd80(pp)) { const st = P[pp[0]], h = wp(st, 'head'), z = camera.zoom, ps = Math.min(2.2, Math.max(1, .78 / z)), c2 = S(h[0] + st.fw * 6, h[1] - (74 + 22 * (ps - 1)) * (st.sc || 1)), hw = 17 * ps * z;
        mins.popL = Math.min(mins.popL, c2[0] - hw); mins.popR = Math.min(mins.popR, 720 - c2[0] - hw); mins.popT = Math.min(mins.popT, c2[1] - hw); if (c2[0] - hw < 60 || 720 - c2[0] - hw < 60 || c2[1] - hw < 150) sb.push({ t: +t.toFixed(3), popup: pp[0] + pp[1], x: Math.round(c2[0]), y: Math.round(c2[1]) }); }
      const ac = activeCue(t); if (ac) { const y0 = 760, d = x.getImageData(0, y0, 720, 520).data; let x0 = 720, x1 = 0, y1 = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 238 && d[i + 1] > 238 && d[i + 2] > 238) { const px = (i / 4) % 720, py = Math.floor(i / 4 / 720) + y0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py > y1) y1 = py; }
        if (x1 > 0) { mins.capL = Math.min(mins.capL, x0); mins.capR = Math.min(mins.capR, 720 - x1); mins.capBottom = Math.min(mins.capBottom, 1280 - y1); if (x0 < 60 || 720 - x1 < 60 || 1280 - y1 < 220) sb.push({ t: +t.toFixed(3), caption: ac.id, left: x0, right: x1, bottomY: y1 }); } } }
    return { mouth: { frames, violations: bad.length, first: bad.slice(0, 8), framesOpen: open, framesOpenPerWindow: perWin, windows: W2.map(([s, a, b2]) => `${s} ${a}-${b2}`) },
      safe: { frames, violations: sb.length, first: sb.slice(0, 14), minMargins: Object.fromEntries(Object.entries(mins).map(([k, v]) => [k, Math.round(v)])), rule: 'head x>=60 from both sides (only while the head is in frame; Jack\'s shadow in the dust excluded), head y>=150, feet >=220 above bottom, caption box >=60 sides / >=220 bottom, popup box x>=60 / y>=150' } }; });
  R.mouth = loop.mouth; R.safe = loop.safe;

  /* 4. cuts + zoom per shot / per cue */
  R.cuts = await p.evaluate(() => {
    const W2 = CAP.cues.filter(c => c.scene === 8).map(c => [c.speaker, c.start, c.end, c.id]).concat(REACT80.map(r => [r[0], r[1], r[2], 'react'])), rows = SHOTS.filter(s => /^8[abc] /.test(s.n));
    return rows.map((s, i) => { const nx = SHOTS[SHOTS.indexOf(s) + 1], h = nx ? cutHalf7(s.t1) : 0, hit = nx ? W2.filter(([sp, a, b]) => b > s.t1 - h && a < s.t1 + h).map(w => w.join(' ')) : [];
      s.f(s.t0 + .2); const z0 = camera.zoom; s.f(s.t1 - .05); const z1 = camera.zoom; s.f(s.t0 + .2); const c0 = [camera.x, camera.y]; s.f(s.t1 - .05); const c1 = [camera.x, camera.y];
      return { angle: s.n.split(' ')[0], t0: s.t0, t1: s.t1, length: +(s.t1 - s.t0).toFixed(2), cutAt: s.t1, dissolve: [+(s.t1 - h).toFixed(2), +(s.t1 + h).toFixed(2)], speechInDissolve: hit, zoomStart: +z0.toFixed(4), zoomEnd: +z1.toFixed(4), zoomPct: +((z1 / z0 - 1) * 100).toFixed(2), camStartXY: c0.map(v => Math.round(v)), camEndXY: c1.map(v => Math.round(v)) }; }); });
  R.zoomPerCue = await p.evaluate(() => { const rows = [], at = t => { window.renderAt(t); return camera.zoom; };
    for (const c of CAP.cues.filter(c => c.scene === 8).map(c => ({ id: c.id, speaker: c.speaker, start: c.start, end: c.end })).concat(REACT80.map(r => ({ id: 'react ' + r[0] + ' ' + r[1], speaker: r[0], start: r[1], end: r[2] })))) { const a = c.start, b = c.end, z0 = at(a - .02), zk = at(a + .03), z2 = at(b - 1 / 30); let zmax = 0; for (let t = a - .1; t <= b + .1; t += 1 / 30) zmax = Math.max(zmax, at(t));
      rows.push({ cue: c.id, speaker: c.speaker, start: a, end: b, kickAtStartPct: +((zk / z0 - 1) * 100).toFixed(2), pushInAtEndPct: +((z2 / z0 - 1) * 100).toFixed(2), peakPct: +((zmax / z0 - 1) * 100).toFixed(2) }); } return rows; });
  R.silences = await p.evaluate(() => { const W2 = CAP.cues.filter(c => c.scene === 8).map(c => [c.start, c.end, c.id]).concat(REACT80.map(r => [r[1], r[2], 'react ' + r[0] + ' ' + r[1]])).sort((a, b) => a[0] - b[0]), gaps = []; let prev = [189.38, 189.38, 'scene start'];
    for (const w of W2.concat([[212.89, 212.89, 'scene end']])) { if (w[0] > prev[1] + .001) gaps.push({ from: +prev[1].toFixed(2), to: +w[0].toFixed(2), len: +(w[0] - prev[1]).toFixed(2), between: prev[2] + ' → ' + w[2] }); if (w[1] > prev[1]) prev = w; } return { gaps, cuts: [195.30, 206.52], note: 'speech here = the 4 caption cues + all 8 reaction voices of the cue_table' }; });

  /* 5. proportions at t = 190, 194, 198, 203, 208, 212 */
  R.proportions = await p.evaluate(() => { const out = [];
    for (const t of [190, 194, 198, 203, 208, 212]) { window.renderAt(t); const P8 = window.CAST80, Hc = charHeights60(P8), sc = SLP60.scale, pz = Object.assign(pose80(t), { noShadow: 1 });
      const S = bbox60(x => window.drawSleeperFull(x, pz, 0), 1400, 700, 800, 600, .25), sh = -S.y0 * sc, len = (S.x1 - S.x0) * sc, hb = (Hc.J + Hc.D + Hc.N) / 3, hc = SLP60.human, ps = pose80(t);
      out.push({ t, scale: +sc.toFixed(4), personHeightPx_now: { jack: Math.round(Hc.J), dan: Math.round(Hc.D), niran: Math.round(Hc.N), mean: +hb.toFixed(1) }, calibratedStandingHumanPx: +hc.toFixed(1), sleeperShoulderPx: Math.round(sh), sleeperLengthPx: Math.round(len),
        shoulderOverStandingHuman: +(sh / hc).toFixed(2), lengthOverStandingHuman: +(len / hc).toFixed(2), shoulderOverMeanNow: +(sh / hb).toFixed(2), lengthOverMeanNow: +(len / hb).toFixed(2),
        inRange_shoulder_4p1_pm10: sh / hc >= 3.69 && sh / hc <= 4.51, inRange_length_10p4_pm10: len / hc >= 9.36 && len / hc <= 11.44, headLower: +ps.headLower.toFixed(3), headTurn: +ps.headTurn.toFixed(3), gait: +ps.gait.toFixed(3), originX: Math.round(x0S80(t)), cameraZoom: +camera.zoom.toFixed(3) }); }
    return { rows: out, note: 'the scale is one constant (SLP60.scale) at every t; shoulder = highest point of the drawn silhouette (head included while it is raised: 195.8-198.4 only), length = silhouette width; "StandingHuman" = scene 6 calibration (mean of the 3 standing people), "MeanNow" = their drawn height in the current pose (running = lower)' }; });

  /* 6. SFX */
  R.sfx = await p.evaluate(() => { const tab = { SFX_alarm_far_1: 189.38, SFX_deep_pulse_1_s8: 189.88, SFX_sleeper_panic_1: 195.77, SFX_sleeper_run_1: 198.38, SFX_run_panic_1: 198.38, SFX_tree_hit_1: 210.68 },
      caps = CAP.cues.filter(c => c.scene === 8).map(c => [c.id, c.start, c.end]).concat(REACT80.map(r => ['react ' + r[0] + ' ' + r[1], r[1], r[2]]));
    const rows = Object.keys(tab).map(k => { const ev = EV7.filter(e => e[2] === k && Math.abs(e[0] - tab[k]) < .5).map(e => e[0]), F = RNS9.files[k], t0 = ev[0], t1 = t0 + F.dur, hit = caps.filter(c => c[2] > t0 && c[1] < t1);
      return { key: k, tableS: tab[k], actualS: t0, diffMs: Math.round((t0 - tab[k]) * 1000), fileLeadSilenceMs: +F.onsetMs.toFixed(1), audibleOnsetS: +(t0 + F.onsetMs / 1000).toFixed(3), durS: +F.dur.toFixed(3), endS: +t1.toFixed(3), relPeakDbUnderSpeechPeak: RNS9.relPeakDb[k], gainDbApplied: +F.gainDb.toFixed(2), peakInMixDb: +F.peakInMixDb.toFixed(2), speechPeakDb: +RNS9.speechPeakDb.toFixed(2), peakUnderSpeechPeakDb: +(F.peakInMixDb - RNS9.speechPeakDb).toFixed(2),
        overlaps: hit.map(c => ({ with: c[0], overlapMs: Math.round((Math.min(c[2], t1) - Math.max(c[1], t0)) * 1000) })) }; });
    return { rows, allSfxEventsIn186_216: EV7.filter(e => e[0] >= 186 && e[0] < 216).map(e => [e[0], e[2]]), footfallEvents: EV80.length, sleeperFootfalls_first_last: [EV80[0].t, EV80[EV80.length - 1].t] }; });
  R.sfxFiles = ['SFX_alarm_far_1.opus', 'SFX_deep_pulse_1.opus', 'SFX_sleeper_panic_1.opus', 'SFX_sleeper_run_1.opus', 'SFX_run_panic_1.opus', '_SFX_tree_hit_1.opus'].map(f => ({ file: f, exists: fs.existsSync(path.resolve(__dirname, '../../audio/sfx/' + f)), bytes: fs.existsSync(path.resolve(__dirname, '../../audio/sfx/' + f)) ? fs.statSync(path.resolve(__dirname, '../../audio/sfx/' + f)).size : 0 }));

  /* 7. impact: frame of contact with the trunk, Jack in dust / shadow, Sleeper never touching him (screen silhouettes + depth), no mouth lines */
  R.impact = await p.evaluate(async () => {
    const cv = document.getElementById('cv'), x = cv.getContext('2d'), rd = (m, t) => { window.DBG80 = { mask: m }; window.renderAt(t); return x.getImageData(0, 0, cv.width, cv.height).data.slice(); }, a = (m, t, base) => { const d = rd(m, t), o = new Uint8Array(d.length / 4); for (let i = 0; i < o.length; i++) o[i] = (Math.abs(d[i * 4] - base[i * 4]) + Math.abs(d[i * 4 + 1] - base[i * 4 + 1]) + Math.abs(d[i * 4 + 2] - base[i * 4 + 2])) > 24 ? 255 : 0; return o; };
    const rows = []; let tFirstTouch = null;
    for (let f = Math.round(210.0 * 30); f <= Math.round(211.2 * 30); f++) { const t = f / 30; const base = rd('none', t), sl = a('sleeper', t, base), jk = a('jack', t, base), cl = a('cloud', t, base); const P = window.CAST80; let nJ = 0, nOv = 0, nCl = 0, nSl = 0, nNear = 0;
      for (let i = 0; i < jk.length; i++) { if (jk[i] > 40) { nJ++; if (sl[i] > 40) nOv++; if (cl[i] > 110) nCl++; } if (sl[i] > 40) nSl++; }
      const tail = x0S80(t) - 1960, jx = P.J.X, trunkL = RUN80.XT - RUN80.TW / 2; if (tFirstTouch === null && jx >= RUN80.XJR + 8) tFirstTouch = +t.toFixed(3);
      rows.push({ t: +t.toFixed(3), jackPx: nJ, jackPxOverlappingSleeperSilhouette: nOv, jackPxUnderDustCore: nCl, jackFracInDust: nJ ? +(nCl / nJ).toFixed(2) : null, flying: !!P.J.flying, jackAlpha: P.J.flying ? P.J.flyAlpha : 1, jackX: Math.round(jx), jackY: Math.round(P.J.Y), sleeperTailTipX: Math.round(tail), tailTipMinusJackX: Math.round(tail - jx), sleeperLaneY: X60.GS, jackLaneY: X60.YB, jackXtoTrunkEdge: Math.round(trunkL - jx) }); }
    window.DBG80 = null; window.renderAt(0);
    const hitF = Math.round(210.68 * 30), st = rows.filter(r => r.t >= 210.2 && r.t <= 210.76);
    return { rows, firstFrameJackAtTrunk: tFirstTouch, tree_hit_sfx: 210.68, tree_hit_nearestFrame: +(hitF / 30).toFixed(3), diffFrames_contactVsSfx: tFirstTouch === null ? null : +((tFirstTouch - 210.68) * 30).toFixed(2), framesJackFlyingAsShadow: rows.filter(r => r.flying).length, secondsJackFlying: +(rows.filter(r => r.flying).length / 30).toFixed(2),
      framesJackMostlyInDust_ge50pct: rows.filter(r => r.jackFracInDust !== null && r.jackFracInDust >= .5).length, framesJackHiddenOrShadowOrDust: rows.filter(r => r.flying || (r.jackFracInDust !== null && r.jackFracInDust >= .5) || r.jackPx === 0).length,
      framesWithJackSilhouetteTouchingSleeperSilhouette_210_0to211_2: rows.filter(r => r.jackPxOverlappingSleeperSilhouette > 0).length, maxOverlapPx: Math.max(...rows.map(r => r.jackPxOverlappingSleeperSilhouette)), note: 'silhouette overlap = raw screen-space alpha masks of the two layers (Sleeper drawn alone / Jack drawn alone), before the trunk, the cloud and the draw order are applied; the Sleeper lane is 360 px behind Jack (y 300 vs 660) and is drawn BEFORE him and before the trunk, so any overlap is Jack in front of it, never a contact' }; });
  R.noMouth = await p.evaluate(() => { const srcAll = [window.SLP.drawSleeperFull, window.SLP.legFoot].map(String).join(''); return { moduleSourceContainsMouthWord: /mouth|teeth|tooth|fang|blood/i.test(srcAll), sleeperPoseKeysUsedByScene8: Object.keys(pose80(196)).sort(), note: 'pose parameters of the module only (gait D duty lift breath headTurn headLower dip bob pitch eyeOpen eyeLook panic tailSweep swayAmt); the module draws no mouth path at all' }; });

  /* 8. continuity with 7e */
  R.continuity = await p.evaluate(async () => {
    const f7 = SHOTS.find(s => /^7e /.test(s.n)).f, f8 = SHOTS.find(s => /^8a /.test(s.n)).f, cv = document.getElementById('cv'), x = cv.getContext('2d'), snap = () => x.getImageData(0, 0, cv.width, cv.height).data, T = 189.38, diff = (A, B) => { let s = 0, n = 0, mx = 0; for (let i = 0; i < A.length; i += 16) { const d = (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2])) / 3; s += d; n++; if (d > mx) mx = d; } return { meanAbs0to255: +(s / n).toFixed(3), max: +mx.toFixed(1) }; };
    window.renderAt(0); f7(T); const c7 = { x: camera.x, y: camera.y, z: camera.zoom, rot: camera.rotation }, d7 = snap().slice(), P7 = window.CAST70;
    f8(T); const c8 = { x: camera.x, y: camera.y, z: camera.zoom, rot: camera.rotation }, d8 = snap().slice(), P8 = window.CAST80;
    f8(189.6); const d86 = snap().slice(), c86 = { x: camera.x, y: camera.y, z: camera.zoom };
    const pp = (k) => +(Math.hypot(P8[k].X - P7[k].X, P8[k].Y - P7[k].Y)).toFixed(3), hd = k => { const a = wp(P7[k], 'head'), b = wp(P8[k], 'head'); return +(Math.hypot(a[0] - b[0], a[1] - b[1])).toFixed(2); };
    return { camera7eEnd: c7, camera8aStart: c8, camera8aAt189_6: c86, creatureOriginX_7: +x0S70(T).toFixed(3), creatureOriginX_8: +x0S80(T).toFixed(3), originDiffPx: +(x0S80(T) - x0S70(T)).toFixed(3), scaleDiff: 0, poseDiff: ['gait', 'breath', 'headTurn', 'headLower', 'bob', 'eyeOpen'].map(k => [k, +(pose80(T)[k] - pose70(T)[k]).toFixed(4)]),
      castFootPosDiffPx: ['J', 'D', 'N'].map(k => [k, pp(k)]), castHeadPosDiffPx: ['J', 'D', 'N'].map(k => [k, hd(k)]), at189_38_pixel_7e_vs_8a: diff(d7, d8), at189_6_pixel_8a_vs_7eLastFrame: diff(d7, d86), note: 'same t, last frame of 7e vs 8a (1/4 of the pixels sampled); 189.6 = 8a after 0.22 s of its own motion vs the frozen last frame of 7e' }; });
  R.dissolves = await p.evaluate(() => { const cues = CAP.cues.map(c => [c.id, c.start, c.end]).concat(REACT80.map(r => ['react80 ' + r[0] + ' ' + r[1], r[1], r[2]]), REACT70.map(r => ['react70 ' + r[0], r[1], r[2]])), mk = cut => { const h = cutHalf7(cut), hit = cues.filter(c => c[2] > cut - h && c[1] < cut + h).map(c => c.join(' ')); return { cut, dissolveFrom: +(cut - h).toFixed(3), dissolveTo: +(cut + h).toFixed(3), halfS: h, speechInside: hit }; };
    const sfx = EV7.filter(e => Math.abs(e[0] - 189.38) < .2 || Math.abs(e[0] - 212.89) < .3).map(e => [e[0], e[2]]);
    return { in189_38: mk(189.38), cut195_30: mk(195.30), cut206_52: mk(206.52), out212_89: mk(212.89), sfxEventsInsideDissolvesOf189_38_and_212_89: sfx, note: 'a dissolve is picture only (the audio mix is unchanged by it); "speechInside" lists caption cues / reaction voices overlapping the dissolve window' }; });

  /* 9. reactions to the Sleeper's SFX (first frame at which a head / body / face value moves, 1/240 s sampling, straight from cast80) */
  R.reactions = await p.evaluate(() => { const out = [], names = { J: 'แจ็ค', D: 'แดน', N: 'นิรัญ' };
    const val = (P, k) => { const s = P[k], e = s.E || s.NE; return { look: s.look, tilt: s.headTilt, lean: s.lean, hx: s.hx || 0, eye: e.eye, bl: e.bl, mouth: 0 }; };
    for (const [nm, t0, keys] of [['SFX_alarm_far_1 189.38', 189.38, ['look', 'tilt', 'lean', 'hx', 'eye', 'bl']], ['SFX_deep_pulse_1 189.88', 189.88, ['hx']], ['SFX_sleeper_panic_1 195.77', 195.77, ['look', 'tilt', 'lean', 'hx', 'eye', 'bl']], ['SFX_sleeper_run_1 / run_panic 198.38', 198.38, ['look']], ['SFX_tree_hit_1 210.68', 210.68, ['lean', 'hx']]]) {
      const base = cast80(t0 - .02), row = { sfx: nm };
      for (const k of ['J', 'N', 'D']) { const b0 = val(base, k); let on = null, what = null; for (let t = t0; t <= t0 + .6; t += 1 / 240) { const v = val(cast80(t), k); for (const key of keys) { const th = { look: .04, tilt: .01, lean: .004, hx: .4, eye: .02, bl: .1 }[key]; if (Math.abs(v[key] - b0[key]) > th) { on = t; what = key; break; } } if (on !== null) break; }
        row[names[k]] = on === null ? null : { firstMoveAfterSfxS: +(on - t0).toFixed(3), first: what }; }
      out.push(row); }
    const spread = out.map(r => { const v = ['แจ็ค', 'นิรัญ', 'แดน'].map(n => r[n] && r[n].firstMoveAfterSfxS).filter(v => v != null); return { sfx: r.sfx, maxLagS: Math.max(...v), orderJNDGaps: v.slice(1).map((x, i) => +(x - v[i]).toFixed(3)) }; });
    return { rows: out, summary: spread, designedLagsJND: window.SFXLAG80, rule: 'react within ~0.2 s (<= 0.25), staggered by 0.05-0.1 s; flinch envelopes start at the lag (no anticipation)' }; });

  /* 10. popups + acting table */
  R.popups = await p.evaluate(() => {
    const out = [], nm = { J: 'แจ็ค', D: 'แดน', N: 'นิรัญ' }, S = (x, y) => w2s(x, y, 1), win = [['dan_gasp 190.38', 190.28, 191.87 + .6], ['R10 192.54', 192.44, 194.67 + .6], ['panic 195.77', 195.67, 197.0], ['D11 197.04', 197.0, 197.66 + .6], ['J10 202.83', 202.73, 206.18 + .6], ['R11 206.86', 206.76, 207.53 + .6], ['jack_gasp 207.01', 207.5, 208.58 + .5], ['jack_shout 209.08', 209.08, 210.2], ['hit 210.68', 210.6, 212.0]];
    for (const pp of POP80) { const t0 = pp[2], t1 = popEnd80(pp), tm = t0 + .28 + pp[3] / 2; window.renderAt(tm); const st = window.CAST80[pp[0]], h = wp(st, 'head'), sc = st.sc || 1, z = camera.zoom, ps = Math.min(2.2, Math.max(1, .78 / z)), c = S(h[0] + st.fw * 6, h[1] - (74 + 22 * (ps - 1)) * sc), hs = S(h[0], h[1]);
      out.push({ who: nm[pp[0]], kind: pp[1], inS: +t0.toFixed(2), fullAt: +(t0 + .28).toFixed(2), holdS: pp[3], outStart: +(t1 - .25).toFixed(2), end: +t1.toFixed(2), window: win.filter(w => t0 >= w[1] && t0 <= w[2]).map(w => w[0]).join('/'), centreScreen: [Math.round(c[0]), Math.round(c[1])], clearOfHeadPx: Math.round(hs[1] - c[1]) }); }
    const per = {}; for (const o of out) { const k = o.who + '|' + o.window; per[k] = (per[k] || 0) + 1; }
    return { list: out, maxPerPersonPerWindow: Math.max(...Object.values(per)), perPersonPerWindow: per, holdRange: [Math.min(...POP80.map(p => p[3])), Math.max(...POP80.map(p => p[3]))], inS: .28 }; });
  R.faces = await p.evaluate(() => { const rows = [], at = t => { window.renderAt(t); return window.CAST80; }, fc = s => { const e = s.E || s.NE; return { eye: +e.eye.toFixed(2), bl: +e.bl.toFixed(2), br: +e.br.toFixed(2), inner: +e.inner.toFixed(2) }; };
    for (const [id, who, t] of [['dan gasp', 'D', 190.9], ['R10', 'N', 193.2], ['panic', 'J', 196.3], ['D11', 'D', 197.4], ['run J', 'J', 200.0], ['J10', 'J', 204.5], ['R11', 'N', 207.1], ['jack gasp', 'J', 207.8], ['jack shout', 'J', 209.6], ['hit', 'J', 211.3], ['hit', 'D', 211.3], ['hit', 'N', 211.3]]) { const P = at(t); rows.push({ cue: id, who, t, face: fc(P[who]), look: +P[who].look.toFixed(2) }); } return rows; });

  /* 11. render time */
  R.renderMs = await p.evaluate(() => { const o = {}, run = (a, b) => { const v = []; for (let t = a; t < b; t += 1 / 30) { const s = performance.now(); window.renderAt(t); document.getElementById('cv').getContext('2d').getImageData(0, 0, 1, 1); v.push(performance.now() - s); } v.sort((x, y) => x - y); return { frames: v.length, meanMs: +(v.reduce((x, y) => x + y, 0) / v.length).toFixed(2), maxMs: +v[v.length - 1].toFixed(2), p95Ms: +v[Math.floor(v.length * .95)].toFixed(2) }; };
    window.renderAt(190); o['8a 189.38-195.30 (medium, Sleeper = dark mass)'] = run(189.38, 195.3); o['8b-wide 195.30-198.4 (whole Sleeper biggest, panic)'] = run(195.3, 198.4); o['8b-run 198.4-206.5 (whole Sleeper running + footfall dust)'] = run(198.4, 206.5); o['8c 206.52-210.2 (forest + tail)'] = run(206.52, 210.2); o['8c-impact 210.2-212.89 (swat + hit)'] = run(210.2, 212.89); return o; });

  /* 12. frames */
  R.frames = [];
  for (const t of [189.6, 192, 195.8, 197, 198.5, 201, 205, 209, 210.5, 210.8, 211.5, 212.7]) {
    const url = await p.evaluate(t => { window.renderAt(t); return document.getElementById('cv').toDataURL('image/png'); }, t);
    const fn = `s8_${t.toFixed(2).padStart(6, '0')}.png`; fs.writeFileSync(path.join(FR, fn), Buffer.from(url.split(',')[1], 'base64')); R.frames.push('ep10/build/frames/' + fn); }
  { const url = await p.evaluate(() => { const t = 196.4, x0 = x0S80(t), sc = SLP60.scale; window.DBG80 = { cam: Object.assign(camOn(x0 + sc * 1330, X60.GS - 1150, 360, 640, .8), { haze: 0, rot: 0 }) }; window.renderAt(t); const u = document.getElementById('cv').toDataURL('image/png'); window.DBG80 = null; return u; });
    fs.writeFileSync(path.join(FR, 's8_head_closeup_196.40.png'), Buffer.from(url.split(',')[1], 'base64')); R.frames.push('ep10/build/frames/s8_head_closeup_196.40.png'); }
  await p.close();

  if (process.env.QA_QUICK) { fs.writeFileSync(OUT.replace('.json', '_quick.json'), JSON.stringify(R, null, 1)); console.log('quick done; errors:', errs.length); await b.close(); return; }
  /* 13. real playback 186 -> 216 s + seeks */
  const e0 = errs.length; p = await mkPage();
  R.playback = await p.evaluate(async () => { seek(186); started = true; await play(); const log = [], t0 = performance.now(); while (performance.now() - t0 < 30400) { await new Promise(r => setTimeout(r, 2000)); log.push(+clock().toFixed(2)); } const end = clock(); pause(); return { clockEvery2s: log, clockAtEnd: +end.toFixed(2), wallS: 30.4 }; });
  const seeks = [];
  for (const x of [191, 196, 199, 205, 210]) seeks.push(await p.evaluate(async x => { seek(x); started = true; await play(); await new Promise(r => setTimeout(r, 3000)); const c = clock(); pause(); return { seekTo: x, clockAfter3s: +c.toFixed(2) }; }, x));
  R.seeks = seeks; R.consoleErrorsDuringPlayback = errs.slice(e0); R.consoleErrorsAll = errs;
  fs.writeFileSync(OUT, JSON.stringify(R, null, 1)); console.log('done; errors:', errs.length);
  await b.close();
})();
