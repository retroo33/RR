// NWBU S01 stage s01_1 — mouth vs cue check (numbers only). Usage from no_way_but_up/: NODE_PATH=$(npm root -g) node ep01/build/qa/qa_s01_mouth.js <report.json>
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: 1200, height: 2100 } }); const errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.resolve(__dirname, '..', 'nwbu_ep01_s01_stage1.html') + '?rs=1'); await p.waitForFunction('window.__ready === true', null, { timeout: 120000 }); await p.evaluate('window.__hold = true');
  const R = await p.evaluate(() => { const o = { frames: 0, natee: { open: 0, outsideCue: 0 }, phakin: { open: 0, outsideCue: 0 }, perCue: {}, shapes: {}, captions: [] };
    for (let f = 0; f < 660; f++) { const t = f / 30; window.renderAt(t); const S = window.S01_STATE, c = activeCue(t); o.frames++;
      for (const [k, spk, m] of [['natee', 'นที', S.nMouth], ['phakin', 'ภาคิน', S.pMouth]]) if (m) { o[k].open++; o.shapes[m] = (o.shapes[m] || 0) + 1; if (!c || c.speaker !== spk) o[k].outsideCue++; else o.perCue[c.id] = (o.perCue[c.id] || 0) + 1; } }
    for (const c of CAP.cues.filter(c => c.scene === 1)) { let f0 = Math.round(c.start * 30) - 4; while (f0 < c.start * 30 + 8 && !(activeCue(f0 / 30) && activeCue(f0 / 30).id === c.id)) f0++; o.captions.push({ id: c.id, speaker: c.speaker, color: c.color, start: c.start, end: c.end, firstFrame: f0, diffFrames: +(f0 - c.start * 30).toFixed(2), mouthOpenFrames: o.perCue[c.id] || 0, cueFrames: Math.round((c.end - c.start) * 30) }); }
    o.cuts = SHOTS.slice(0, 5).map(s => ({ n: s.n.slice(0, 6), t0: s.t0, t1: s.t1, dur: +(s.t1 - s.t0).toFixed(2), dissolveHalf: cutHalf7(s.t1) }));
    o.push = window.S01.SH.map((s, i) => { window.renderAt(s.t0 + .001 + (i ? .2 : 0)); const z0 = camera.zoom; window.renderAt(s.t1 - .2); const z1 = camera.zoom; return { shot: i + 1, zStart: +z0.toFixed(4), zEnd: +z1.toFixed(4), pushPct: +((s.z * 1.065 / s.z - 1) * 100).toFixed(2), headYframe: s.headRef ? +(((s.headRef[1] - s.cy) * s.z * 1.0325 + H / 2) / H).toFixed(3) : null }; });
    o.mug = { contactTarget: window.S01.CUP_T, solveErrorWorldPx: +(window.S01_MUG.err || 0).toFixed(2) }; return o; });
  R.errors = errs; fs.writeFileSync(process.argv[2], JSON.stringify(R, null, 1)); console.log(JSON.stringify(R)); await b.close(); })();
