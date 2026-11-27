// NWBU EP.01 S01 stage s01_2 (copy of render_s01.js; page = env PAGE or nwbu_ep01_s01_stage2.html; env Q = extra query, e.g. docopt=A) — frame renderer / bench / video (renderAt(t) frame by frame in headless Chromium; no MediaRecorder).
// Usage (from no_way_but_up/):
//   NODE_PATH=$(npm root -g) node ep01/build/qa/render_s01.js frames <outDir> <rs> <cc 0|1> t1,t2,...    PNG stills
//   NODE_PATH=$(npm root -g) node ep01/build/qa/render_s01.js bench  <report.json> <rs> [t0] [t1]        ms per renderAt(t), every frame at 30 fps
//   NODE_PATH=$(npm root -g) node ep01/build/qa/render_s01.js video  <out.mp4> <rs> [t0] [t1]            JPEG q.95 frames piped to ffmpeg (x264 crf 22), silent
//   NODE_PATH=$(npm root -g) node ep01/build/qa/render_s01.js zoom   <outDir> 1 <t> <who N|P> <x3>        3x crops at the joints (near + far side)
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), { spawn } = require('child_process');
const PAGE = path.resolve(__dirname, '..', process.env.PAGE || 'nwbu_ep01_s01_stage2.html'), FPS = 30;
const [mode, out, rsS, a4, a5, a6] = process.argv.slice(2); const rs = +(rsS || 1);
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1200, height: 2100 } }); const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR: ' + e.stack));
  await p.goto('file://' + PAGE + '?rs=' + rs + (process.env.Q ? '&' + process.env.Q : '')); await p.waitForFunction('window.__ready === true', null, { timeout: 120000 }); await p.evaluate('window.__hold = true');
  const grab = async (type, q) => { const d = await p.evaluate(([ty, qq]) => document.getElementById('cv').toDataURL(ty, qq), [type, q]); return Buffer.from(d.split(',')[1], 'base64'); };
  if (mode === 'frames') {
    fs.mkdirSync(out, { recursive: true }); await p.evaluate(on => { ccOn = on; }, a4 !== '0');
    for (const t of a5.split(',').map(Number)) { await p.evaluate(t => window.renderAt(t), t); fs.writeFileSync(path.join(out, (process.env.PFX || 's01_') + t.toFixed(2).padStart(5, '0') + '.png'), await grab('image/png')); }
  } else if (mode === 'bench') {
    const t0 = +(a4 || 0), t1 = +(a5 || 22);
    for (let f = 0; f < 15; f++) await p.evaluate(t => window.renderAt(t), f / FPS);   // warm-up (background cache, gradients)
    const R = await p.evaluate(([a, b]) => { const ms = [], per = {}; for (let f = Math.round(a * 30); f < Math.round(b * 30); f++) { const t = f / 30, s = performance.now(); window.renderAt(t); ctx.getImageData(0, 0, 1, 1); const d = performance.now() - s; ms.push(d); const sh = window.S01_STATE.shot; (per[sh] = per[sh] || []).push(d); }
      const st = v => { const s = [...v].sort((x, y) => x - y); return { n: s.length, avg: +(s.reduce((x, y) => x + y, 0) / s.length).toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1), max: +s[s.length - 1].toFixed(1), over33: s.filter(x => x > 33.3).length }; };
      const o = { all: st(ms), perShot: {} }; for (const k in per) o.perShot[k] = st(per[k]); return o; }, [t0, t1]);
    R.rs = rs; R.canvas = await p.evaluate(() => [cv.width, cv.height]); R.note = 'ms = renderAt(t) + 1px getImageData (forces the GPU/raster flush); headless Chromium on the cloud container CPU'; R.errors = errs;
    fs.writeFileSync(out, JSON.stringify(R, null, 1)); console.log(JSON.stringify(R.all), JSON.stringify(R.perShot));
  } else if (mode === 'video') {
    const t0 = +(a4 || 0), t1 = +(a5 || 22), [w, h] = await p.evaluate(() => [cv.width, cv.height]);
    const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-vf', `scale=${w}:${h}`, out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = Math.round(t0 * FPS); f < Math.round(t1 * FPS); f++) { await p.evaluate(t => window.renderAt(t), f / FPS); const buf = await grab('image/jpeg', .95); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('video', out, w + 'x' + h);
  } else if (mode === 'zoom') {
    // 3x crops around each joint of one character at time t (no captions), near and far side, from a 1080x1920 frame
    fs.mkdirSync(out, { recursive: true }); const t = +a4, who = a5; await p.evaluate(() => { ccOn = false; });
    await p.evaluate(t => window.renderAt(t), t); const png = await grab('image/png');
    const pts = await p.evaluate(who => { const S = window.S01_STATE, r = who === 'N' ? S.nRig : S.pRig, w = who === 'N' ? S.nW : S.pW, o = {};
      for (const k of ['shN', 'shF', 'elN', 'elF', 'wrN', 'wrF', 'hpN', 'hpF', 'knN', 'knF', 'anN', 'anF']) if (r[k]) { const q = S.toScreen(...w(r[k])); o[k] = [q[0] * RS, q[1] * RS]; } return o; }, who);
    fs.writeFileSync(path.join(out, `full_${who}_${t.toFixed(2)}.png`), png); fs.writeFileSync(path.join(out, `joints_${who}_${t.toFixed(2)}.json`), JSON.stringify(pts));
    console.log(JSON.stringify(pts));
  }
  if (errs.length) console.log('ERRORS:\n' + errs.join('\n')); await b.close();
})();
