// TEMPLATE QA (numbers only, no taste judgement). Origin: ep10/build/qa/qa_stage9b.js. Usage from repo root:
//   NODE_PATH=$(npm root -g) node template/scripts/qa_stage_template.js <stage.html> <report.json> <frames_dir> <t0> <t1> [sceneNo]
// Needs playwright + chromium. Output: report json + PNG frames (checked by eye by the person, not by this script).
// ENGINE CONTRACT used (all exist in engine/stranded_export_template.html): window.__ready, window.__hold, window.renderAt(t), CAP (captions), camera.zoom, SHOTS[{t0,t1,n}], activeCue(t), seek/play/pause, #cv canvas.
// VARIABLES TO CHANGE: the safe-area numbers (60 / 150 / 220 px sides/top/bottom) if the new story uses other margins; frame list; cue filter.
// STRANDED-BOUND, NOT in this template (copy from qa_stage9b.js and rewrite for your cast): per-character head/feet positions (w2s, wp, CAST90), mouth-open-outside-cues (needs the cast's `.mouth`),
// popup position checks (POP90/popEnd90), emotion-per-cue table (JACK_E90 etc.), Sleeper / tree / support-pose / splinter checks, end-card checks.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const [HTML, OUT, FR, T0s, T1s, SCs] = process.argv.slice(2), T0 = +T0s, T1 = +T1s, SC = SCs ? +SCs : null, R = {}, errs = [];
(async () => {
  fs.mkdirSync(FR, { recursive: true });
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 900, height: 1300 } });
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR: ' + e.stack));
  await p.goto('file://' + path.resolve(HTML) + '?rs=1'); await p.waitForFunction('window.__ready === true', null, { timeout: 120000 }); await p.evaluate('window.__hold = true');

  /* A. render time per frame (30 FPS budget = 33 ms; EP10 scenes 7-9 were over budget: report, do not hide) */
  R.renderMs = await p.evaluate(([a, b]) => { const t = []; for (let f = Math.ceil(a * 30); f < Math.round(b * 30); f++) { const s = performance.now(); window.renderAt(f / 30); t.push(performance.now() - s); } t.sort((x, y) => x - y);
    return { n: t.length, avg: +(t.reduce((x, y) => x + y, 0) / t.length).toFixed(1), p95: +t[Math.floor(t.length * .95)].toFixed(1), max: +t[t.length - 1].toFixed(1), over33ms: t.filter(x => x > 33.4).length }; }, [T0, T1]);

  /* B. camera: cuts + push-in per cue (zoom at cue end / zoom at cue start - 1, must be 6-12 % when the cue is inside one shot) */
  R.camera = await p.evaluate(([a, b, sc]) => { const z = t => { window.renderAt(t); return camera.zoom; };
    const cues = CAP.cues.filter(c => (sc ? c.scene === sc : c.start >= a && c.end <= b));
    return { shots: SHOTS.filter(s => s.t1 > a && s.t0 < b).map(s => ({ n: s.n, t0: s.t0, t1: s.t1, dur: +(s.t1 - s.t0).toFixed(2) })),
      pushIn: cues.map(c => { const z0 = z(c.start + .02), z1 = z(c.end - .02); return { cue: c.id, start: c.start, end: c.end, zoomPct: +(((z1 / z0) - 1) * 100).toFixed(2), sameShot: SHOTS.findIndex(s => c.start < s.t1) === SHOTS.findIndex(s => c.end < s.t1) }; }) }; }, [T0, T1, SC]);

  /* C. captions: first frame showing each cue vs cue.start*30 (rule: within +-1 frame) */
  R.captions = await p.evaluate(([a, b, sc]) => CAP.cues.filter(c => (sc ? c.scene === sc : c.start >= a && c.end <= b)).map(c => { let f0 = Math.round(c.start * 30) - 4; while (f0 < c.start * 30 + 8 && !(activeCue(f0 / 30) && activeCue(f0 / 30).id === c.id)) f0++;
    return { id: c.id, speaker: c.speaker, color: c.color, start: c.start, firstFrame: f0, diffFrames: +(f0 - c.start * 30).toFixed(2), ok: Math.abs(f0 - c.start * 30) <= 1 }; }), [T0, T1, SC]);

  /* D. safe margins of the caption / any text block are checked in the engine; here: pixel bounding box of non-background content is NOT computed (needs the story's own cast) */

  /* E. PNG frames: one per second inside the window (caller can add more via the engine) */
  for (let t = T0; t <= T1; t += 1) { await p.evaluate(t => window.renderAt(t), t); const d = await p.evaluate(() => document.getElementById('cv').toDataURL('image/png')); fs.writeFileSync(path.join(FR, 'f_' + t.toFixed(2) + '.png'), Buffer.from(d.split(',')[1], 'base64')); }

  /* F. seeks + short playback must not throw */
  for (const t of [T0, (T0 + T1) / 2, T1]) await p.evaluate(t => { seek(t); window.renderAt(t); }, t);
  await p.evaluate(t => { seek(t); return play(); }, T0); await p.waitForTimeout(2500); await p.evaluate(() => pause());
  R.consoleErrors = errs.slice(0, 20); R.consoleErrorCount = errs.length;
  fs.writeFileSync(OUT, JSON.stringify(R, null, 1)); console.log(JSON.stringify({ ms: R.renderMs, capsBad: R.captions.filter(c => !c.ok).length, errs: R.consoleErrorCount })); await b.close();
})();
