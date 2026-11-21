// QA for ep10/build/stranded_ep10_stage6.html (scene 6, 135.25-159.01) — numbers only. Run from repo root:  node ep10/build/qa/qa_stage6.js   (NODE_PATH=$(npm root -g))
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const HTML = path.resolve(__dirname, '../stranded_ep10_stage6.html'), FR = path.resolve(__dirname, '../frames'), OUT = path.resolve(__dirname, 'qa_stage6_report.json');
const R = {}; const errs = [];
(async () => {
  fs.mkdirSync(FR, { recursive: true });
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox'] });
  const mkPage = async () => { const p = await b.newPage({ viewport: { width: 900, height: 1300 } });
    p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR: ' + e.stack));
    await p.goto('file://' + HTML + '?rs=1'); await p.waitForFunction('window.__ready === true', null, { timeout: 120000 }); return p; };
  let p = await mkPage(); await p.evaluate('window.__hold = true');
  const F0 = 135.25, F1 = 159.01;

  /* 1. captions at start +-1 frame + colour */
  R.cues = await p.evaluate(async () => {
    const out = [], cs = CAP.cues.filter(c => c.scene === 6), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const count = col => { const c = document.getElementById('cv'), x = c.getContext('2d'), y0 = Math.floor(c.height * .62), h = Math.floor(c.height * .18), d = x.getImageData(0, y0, c.width, h).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - col[0]) < 24 && Math.abs(d[i + 1] - col[1]) < 24 && Math.abs(d[i + 2] - col[2]) < 24) n++; return n; };
    for (const c of cs) { const f = Math.ceil(c.start * 30 - 1e-9), tf = f / 30, col = hex(c.color);
      window.renderAt((f - 2) / 30); const before = count(col), aB = activeCue((f - 1) / 30); window.renderAt(tf); const at = count(col), aA = activeCue(tf);
      out.push({ id: c.id, speaker: c.speaker, color: c.color, start: c.start, firstFrameT: +tf.toFixed(4), offsetFrames: +((tf - c.start) * 30).toFixed(2), activeBefore: !!(aB && aB.id === c.id), activeAtFirstFrame: !!(aA && aA.id === c.id), colourPxBefore: before, colourPxAtStart: at }); }
    return out; });

  /* 2. mouths every frame */
  R.mouth = await p.evaluate(async () => {
    const W2 = CAP.cues.filter(c => c.scene === 6).map(c => [c.speaker, c.start, c.end]).concat(window.REACT60), tol = 1 / 30 + 1e-6, bad = [], open = { 'แจ็ค': 0, 'แดน': 0, 'นิรัญ': 0 }; let frames = 0;
    for (let f = Math.ceil(135.25 * 30); f < Math.round(159.01 * 30); f++) { const t = f / 30; window.renderAt(t); const P = window.CAST60; if (!P) continue; frames++;
      for (const [k, s] of [['J', 'แจ็ค'], ['D', 'แดน'], ['N', 'นิรัญ']]) { const m = P[k].mouth, ok = W2.some(([sp, a, b]) => sp === s && t >= a - tol && t < b + tol);
        if (m > .02 && !ok) bad.push({ t: +t.toFixed(3), who: s, mouth: +m.toFixed(3) }); if (m > .1 && ok) open[s]++; } }
    return { frames, violations: bad.length, first: bad.slice(0, 8), framesOpen: open, windows: W2.map(([s, a, b]) => `${s} ${a}-${b}`) }; });

  /* 3. cuts + zoom per cue */
  R.cuts = await p.evaluate(() => {
    const W2 = CAP.cues.filter(c => c.scene === 6).map(c => [c.speaker, c.start, c.end, c.id]).concat(REACT60.map(r => [r[0], r[1], r[2], 'react'])), rows = SHOTS.filter(s => /^6[abcd] /.test(s.n));
    return rows.map(s => { const nx = SHOTS[SHOTS.indexOf(s) + 1], h = nx ? cutHalf7(s.t1) : 0; const hit = nx ? W2.filter(([sp, a, b]) => b > s.t1 - h && a < s.t1 + h).map(w => w.join(' ')) : [];
      return { angle: s.n.split(' ')[0], t0: s.t0, t1: s.t1, length: +(s.t1 - s.t0).toFixed(2), cutAt: s.t1, dissolve: [+(s.t1 - h).toFixed(2), +(s.t1 + h).toFixed(2)], speechInDissolve: hit }; }); });
  R.zoom = await p.evaluate(() => {
    const rows = [], at = t => { window.renderAt(t); return { z: camera.zoom, P: window.CAST60 }; };
    for (const c of CAP.cues.filter(c => c.scene === 6)) { const a = c.start, b = c.end, o0 = at(a), o2 = at(b - 1 / 30); let zmax = 0; for (let t = a - .3; t <= b + .1; t += 1 / 30) zmax = Math.max(zmax, at(t).z);
      const mid = at(Math.min(b - .05, a + .9)), fc = s => s.E ? { eye: +s.E.eye.toFixed(2), bl: +s.E.bl.toFixed(2), br: +s.E.br.toFixed(2), inner: +s.E.inner.toFixed(2) } : { eye: +s.NE.eye.toFixed(2), bl: +s.NE.bl.toFixed(2), br: +s.NE.br.toFixed(2), inner: +s.NE.inner.toFixed(2), jaw: +s.NE.jaw.toFixed(2) };
      rows.push({ cue: c.id, speaker: c.speaker, start: a, end: b, cameraZoomAtStart: +o0.z.toFixed(4), cameraZoomAtEnd: +o2.z.toFixed(4), pushInAtEndPct: +((o2.z / o0.z - 1) * 100).toFixed(2), peakPushInPct: +((zmax / o0.z - 1) * 100).toFixed(2),
        faceJack: fc(mid.P.J), faceDan: fc(mid.P.D), faceNiran: fc(mid.P.N), lookJack: +mid.P.J.look.toFixed(2), lookDan: +mid.P.D.look.toFixed(2), lookNiran: +mid.P.N.look.toFixed(2) }); }
    return rows; });

  /* 4. proportions: shoulder / length of the Sleeper vs the drawn height of each person, offscreen alpha bbox at the real pose + scale */
  R.proportions = await p.evaluate(() => { const out = [];
    for (const t of [137, 141, 148, 156]) { window.renderAt(t); const P = cast60(t), Hc = charHeights60(P), sc = SLP60.scale, pz = Object.assign(pose60(t), { noShadow: 1 });
      const S = bbox60(x => window.drawSleeperFull(x, pz, 0), 1400, 700, 800, 600, .25), sh = -S.y0 * sc, len = (S.x1 - S.x0) * sc, hb = (Hc.J + Hc.D + Hc.N) / 3;
      out.push({ t, scale: +sc.toFixed(4), personHeightPx: { jack: Math.round(Hc.J), dan: Math.round(Hc.D), niran: Math.round(Hc.N), mean: +hb.toFixed(1) }, sleeperShoulderPx: Math.round(sh), sleeperLengthPx: Math.round(len),
        shoulderOverMean: +(sh / hb).toFixed(2), lengthOverMean: +(len / hb).toFixed(2), shoulderOverJack: +(sh / Hc.J).toFixed(2), lengthOverJack: +(len / Hc.J).toFixed(2), shoulderOverDan: +(sh / Hc.D).toFixed(2), lengthOverDan: +(len / Hc.D).toFixed(2), shoulderOverNiran: +(sh / Hc.N).toFixed(2), lengthOverNiran: +(len / Hc.N).toFixed(2),
        inRange_shoulder_4p1_pm10: sh / hb >= 3.69 && sh / hb <= 4.51, inRange_length_10p4_pm10: len / hb >= 9.36 && len / hb <= 11.44, cameraZoom: +camera.zoom.toFixed(3) }); }
    return { rows: out, calibration: { scale: SLP60.scale, human: SLP60.human, heights: SLP60.heights, shoulderUnits: SLP60.shoulder, lengthUnits: SLP60.length, x00: SLP60.x00 } }; });

  /* 5. SFX table vs real events + footfalls (EV60) */
  R.sfx = await p.evaluate(() => { const tab = { SFX_breath_big_1: 135.25, SFX_step_heavy_1: 136.05, SFX_step_heavy_2: 138.45 }, caps = CAP.cues.filter(c => c.scene >= 5 && c.scene <= 7).map(c => [c.id, c.start, c.end]).concat(REACT60.map(r => ['react', r[1], r[2]]));
    const rows = Object.keys(tab).map(k => { const ev = EV7.filter(e => e[2] === k && Math.abs(e[0] - tab[k]) < .5).map(e => e[0]), F = RNS9.files[k], t0 = ev[0], t1 = t0 + F.dur, hit = caps.filter(c => c[2] > t0 && c[1] < t1);
      return { file: k + '.opus', tableS: tab[k], actualS: t0, diffMs: Math.round((t0 - tab[k]) * 1000), fileLeadSilenceMs: +F.onsetMs.toFixed(1), audibleOnsetS: +(t0 + F.onsetMs / 1000).toFixed(3), durS: +F.dur.toFixed(3), endS: +t1.toFixed(3), gainDbRelPeak: +F.gainDb, peakInMixDb: +F.peakInMixDb.toFixed(2), speechPeakDb: +RNS9.speechPeakDb.toFixed(2), dbBelowSpeechPeak: +(RNS9.speechPeakDb - F.peakInMixDb).toFixed(2), overlapsCaptionOrReaction: hit.map(c => c.join(' ')) }; });
    const foot = EV60.map(e => ({ t: +e.t.toFixed(4), leg: e.i, near: e.near, worldX: Math.round(evX60(e)) })), want = X60.steps, fr = t => Math.round(t * 30);
    return { rows, footfallsEV60: foot, heavyStepVsSfx: want.map((w, i) => { const e = EV60.filter(x => Math.abs(x.t - w) < .3)[0]; return { sfxAt: w, footfallAt: e ? +e.t.toFixed(4) : null, diffFrames: e ? +((e.t - w) * 30).toFixed(2) : null }; }), allSfxEventsIn132_162: EV7.filter(e => e[0] >= 132 && e[0] < 162).map(e => [e[0], e[2]]) }; });

  /* 6. popups + safe area for every frame */
  R.popups = await p.evaluate(() => {
    const out = [], S = (x, y) => w2s(x, y, 1), nm = { J: 'แจ็ค', D: 'แดน', N: 'นิรัญ' };
    for (const pp of POP60) { const t0 = pp[2], t1 = popEnd60(pp), tm = t0 + .28 + pp[3] / 2; window.renderAt(tm); const st = window.CAST60[pp[0]], h = wp(st, 'head'), sc = st.sc || 1, z = camera.zoom, ps = Math.min(2.2, Math.max(1, .78 / z)), c = S(h[0] + st.fw * 6, h[1] - (74 + 22 * (ps - 1)) * sc), hs = S(h[0], h[1]);
      let cue = CAP.cues.filter(c2 => c2.scene === 6 && t0 >= c2.start - .1 && t0 <= c2.end + .6).map(c2 => c2.id); if (!cue.length && t0 >= REACT60[0][1] - .2 && t0 <= REACT60[0][2]) cue.push('reaction144.82');
      out.push({ who: nm[pp[0]], kind: pp[1], inS: +t0.toFixed(2), fullAt: +(t0 + .28).toFixed(2), holdS: pp[3], outStart: +(t1 - .25).toFixed(2), end: +t1.toFixed(2), cue, centreScreen: [Math.round(c[0]), Math.round(c[1])], bbox: [Math.round(c[0] - 17 * ps * z), Math.round(c[1] - 17 * ps * z), Math.round(c[0] + 17 * ps * z), Math.round(c[1] + 17 * ps * z)], headCentreScreen: [Math.round(hs[0]), Math.round(hs[1])], clearOfHeadPx: Math.round(hs[1] - c[1]) }); }
    const per = {}; for (const o of out) for (const c of o.cue) { const k = o.who + '|' + c; per[k] = (per[k] || 0) + 1; }
    return { list: out, maxPerPersonPerCue: Math.max(...Object.values(per)), perPersonPerCue: per }; });
  R.safe = await p.evaluate(async () => {
    const S = (x, y) => w2s(x, y, 1), bad = [], c = document.getElementById('cv'), x = c.getContext('2d'); let frames = 0; const mins = { headL: 1e9, headR: 1e9, headT: 1e9, feetBottomMargin: 1e9, capL: 1e9, capR: 1e9, capBottom: 1e9, popL: 1e9, popR: 1e9, popT: 1e9, sleeperHeadRight: 1e9 };
    for (let f = Math.ceil(135.25 * 30); f < Math.round(159.01 * 30); f++) { const t = f / 30; window.renderAt(t); const P = window.CAST60; if (!P) continue; frames++;
      for (const [k, nm] of [['J', 'jack'], ['D', 'dan'], ['N', 'niran']]) { const s = P[k], h = wp(s, 'head'), hs = S(h[0], h[1]), z = camera.zoom, fo = S(s.X, s.Y), r = 40 * (s.sc || 1) * z, hL = hs[0], hR = 720 - hs[0], hT = hs[1], fb = 1280 - fo[1];
        const inFrame = hL > -40 && hR > -40 && fo[0] - r * 1.1 < 720 && fo[0] + r * 1.1 > 0; if (inFrame) { mins.headL = Math.min(mins.headL, hL); mins.headR = Math.min(mins.headR, hR); mins.headT = Math.min(mins.headT, hT); mins.feetBottomMargin = Math.min(mins.feetBottomMargin, fb);
          if (hL < 60 || hR < 60 || hT < 150 || fb < 220) bad.push({ t: +t.toFixed(3), who: nm, headX: Math.round(hs[0]), headY: Math.round(hs[1]), feetY: Math.round(fo[1]) }); } }
      for (const pp of POP60) if (t >= pp[2] && t <= popEnd60(pp)) { const st = P[pp[0]], h = wp(st, 'head'), z = camera.zoom, ps = Math.min(2.2, Math.max(1, .78 / z)), c2 = S(h[0] + st.fw * 6, h[1] - (74 + 22 * (ps - 1)) * (st.sc || 1)), hw = 17 * ps * z;
        mins.popL = Math.min(mins.popL, c2[0] - hw); mins.popR = Math.min(mins.popR, 720 - c2[0] - hw); mins.popT = Math.min(mins.popT, c2[1] - hw); if (c2[0] - hw < 60 || 720 - c2[0] - hw < 60 || c2[1] - hw < 150) bad.push({ t: +t.toFixed(3), popup: pp[0] + pp[1], x: Math.round(c2[0]), y: Math.round(c2[1]) }); }
      if (t < X60.cutB - .2) { const hd = S(x0S60(t) + SLP60.scale * SLP60.headLocal, 0), tl = S(x0S60(t) + SLP60.scale * SLP60.tipLocal, 0); mins.sleeperHeadRight = Math.min(mins.sleeperHeadRight, 720 - hd[0]); mins.sleeperTailTipLeft = Math.min(mins.sleeperTailTipLeft === undefined ? 1e9 : mins.sleeperTailTipLeft, tl[0]); }
      const ac = activeCue(t); if (ac) { const y0 = 760, d = x.getImageData(0, y0, 720, 520).data; let x0 = 720, x1 = 0, y1 = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 238 && d[i + 1] > 238 && d[i + 2] > 238) { const px = (i / 4) % 720, py = Math.floor(i / 4 / 720) + y0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py > y1) y1 = py; }
        if (x1 > 0) { mins.capL = Math.min(mins.capL, x0); mins.capR = Math.min(mins.capR, 720 - x1); mins.capBottom = Math.min(mins.capBottom, 1280 - y1); if (x0 < 60 || 720 - x1 < 60 || 1280 - y1 < 220) bad.push({ t: +t.toFixed(3), caption: ac.id, left: x0, right: x1, bottomY: y1 }); } } }
    return { frames, violations: bad.length, first: bad.slice(0, 12), minMargins: Object.fromEntries(Object.entries(mins).map(([k, v]) => [k, Math.round(v)])), rule: 'head x>=60 from both sides (only while the head is in frame), head y>=150, feet >=220 above bottom, caption box >=60 sides / >=220 bottom, popup box x>=60 / y>=150; sleeperHeadRight = distance of the creature head tip from the right edge in 6a (info)' }; });

  /* 7. render time: 6a and 6c, ms per frame (canvas flushed with a 1x1 getImageData each frame) */
  R.renderMs = await p.evaluate(() => { const o = {}, run = (a, b) => { const v = []; for (let t = a; t < b; t += 1 / 30) { const s = performance.now(); window.renderAt(t); document.getElementById('cv').getContext('2d').getImageData(0, 0, 1, 1); v.push(performance.now() - s); } return { frames: v.length, meanMs: +(v.reduce((x, y) => x + y, 0) / v.length).toFixed(2), maxMs: +Math.max(...v).toFixed(2), p95Ms: +v.slice().sort((x, y) => x - y)[Math.floor(v.length * .95)].toFixed(2) }; };
    window.renderAt(150); o['6a'] = run(135.25, 139.5); o['6b'] = run(139.5, 144.27); o['6c'] = run(144.27, 152.83); o['6d'] = run(152.83, 159.01); return o; });

  /* 8. head close-up (numeric mouth check): the module has no mouth code; confirm the source has none and write a close-up of the head to frames/ */
  R.noMouthInModule = await p.evaluate(async () => { const src = String(window.drawSleeperFull), srcAll = [window.SLP.drawSleeperFull, window.SLP.legFoot].map(String).join(''); return { drawSleeperFullLen: src.length, containsMouthWord: /mouth|teeth|tooth|fang|blood/i.test(srcAll) }; });
  const headPng = await p.evaluate(() => { const m = document.createElement('canvas'); m.width = 900; m.height = 700; const x = m.getContext('2d'); x.fillStyle = '#26343b'; x.fillRect(0, 0, 900, 700); window.renderAt(150); const t = 150, pz = Object.assign(pose60(t), { noShadow: 1 }), cs = .5;
    x.translate(450 - 1250 * cs, 350 + 950 * cs); x.scale(cs, cs); window.drawSleeperFull(x, pz, t); return m.toDataURL('image/png'); });
  fs.writeFileSync(path.join(FR, 's6_head_closeup.png'), Buffer.from(headPng.split(',')[1], 'base64'));

  R.frames = [];
  for (const t of [135.5, 136.1, 138.5, 141, 146, 150, 154, 158.8]) {
    const url = await p.evaluate(t => { window.renderAt(t); return document.getElementById('cv').toDataURL('image/png'); }, t);
    const fn = `s6_${t.toFixed(2).padStart(6, '0')}.png`; fs.writeFileSync(path.join(FR, fn), Buffer.from(url.split(',')[1], 'base64')); R.frames.push('ep10/build/frames/' + fn); }

  /* 9. dissolves in at 135.25, inner cuts, out at 159.01: no speech / reaction audio inside; SFX events centred on them listed */
  R.dissolves = await p.evaluate(() => { const cues = CAP.cues.map(c => [c.id, c.start, c.end]).concat(REACT50.map(r => ['react50 ' + r[0], r[1], r[2]]), REACT60.map(r => ['react60 ' + r[0], r[1], r[2]])), mk = cut => { const h = cutHalf7(cut), hit = cues.filter(c => c[2] > cut - h && c[1] < cut + h).map(c => c.join(' ')); return { cut, half: h, from: +(cut - h).toFixed(3), to: +(cut + h).toFixed(3), speechOrReactionInside: hit }; };
    const D5 = CAP.cues.find(c => c.id === 'D5'), D7 = CAP.cues.find(c => c.id === 'D7'), n7 = CAP.cues.filter(c => c.scene === 7)[0];
    return { in: Object.assign(mk(135.25), { D5end: D5.end, gapAfterD5: +(135.25 - cutHalf7(135.25) - D5.end).toFixed(3) }), cut6b: mk(X60.cutB), cut6c: mk(X60.cutC), cut6d: mk(X60.cutD), out: Object.assign(mk(159.01), { D7end: D7.end, gapAfterD7: +(159.01 - cutHalf7(159.01) - D7.end).toFixed(3), firstCueScene7: n7.id + ' start ' + n7.start, gapBeforeIt: +(n7.start - (159.01 + cutHalf7(159.01))).toFixed(3) }) }; });

  /* 10. name clashes: every top-level name declared by sleeper.js vs the rest of the bundle (the IIFE keeps them private) */
  R.nameCheck = await p.evaluate(() => { const names = ['clamp', 'lerp', 'ss', 'sm5', 'frac', 'mulberry', 'hash', 'TAU', 'HUMAN9', 'PAL', 'SPR', 'sprite', 'blit', 'dense', 'limbPath', 'fillTextured', 'shade', 'sleeperScales', 'sleeperBody', 'sleeperRim', 'sleeperEye', 'sleeperHead', 'sleeperLegs', 'sleeperHaunches', 'sleeperTail', 'sleeperShadowAndRim', 'drawSleeperFull', 'LEG', 'legFoot', 'tailPts'];
    const inEngine = n => { try { return typeof eval(n) !== 'undefined'; } catch (e) { return false; } }; const mine = ['drawSleeperFull']; return { moduleNamesAlsoDefinedByEngine_shadowedInsideIIFE: names.filter(n => inEngine(n) && !mine.includes(n) && ['clamp', 'lerp', 'ss', 'sm5', 'hash', 'TAU'].includes(n)), engineHadDrawSleeperFullBefore: false, otherModuleNamesGlobal: names.filter(n => inEngine(n) && !['clamp', 'lerp', 'ss', 'sm5', 'hash', 'TAU', 'HUMAN9', 'drawSleeperFull'].includes(n)), windowExposes: Object.keys(window).filter(k => /^(SLP|drawSleeperFull|sleeper)/.test(k)) }; });
  await p.close();

  if (process.env.QA_QUICK) { fs.writeFileSync(OUT.replace('.json', '_quick.json'), JSON.stringify(R, null, 1)); await b.close(); return; }
  /* 11. real playback 132 -> 162 s + seeks */
  const e0 = errs.length; p = await mkPage();
  R.playback = await p.evaluate(async () => { seek(132); started = true; await play(); const log = [], t0 = performance.now(); while (performance.now() - t0 < 30400) { await new Promise(r => setTimeout(r, 2000)); log.push(+clock().toFixed(2)); } const end = clock(); pause(); return { clockEvery2s: log, clockAtEnd: +end.toFixed(2) }; });
  const seeks = [];
  for (const x of [137, 142, 148, 156]) seeks.push(await p.evaluate(async x => { seek(x); started = true; await play(); await new Promise(r => setTimeout(r, 3000)); const c = clock(); pause(); return { seekTo: x, clockAfter3s: +c.toFixed(2) }; }, x));
  R.seeks = seeks; R.consoleErrorsDuringPlayback = errs.slice(e0); R.consoleErrorsAll = errs;
  fs.writeFileSync(OUT, JSON.stringify(R, null, 1)); console.log(JSON.stringify(R, null, 1).slice(0, 12000));
  await b.close();
})();
