// NWBU EP.01 final picture — frame renderer (renderAt(t) frame by frame in headless Chromium; no MediaRecorder, no audio).
// Usage (from anywhere):
//   NODE_PATH=$(npm root -g) node render_final.js frames <outDir> <rs> <cc 0|1> t1,t2,...        PNG stills
//   NODE_PATH=$(npm root -g) node render_final.js video  <out.mp4> <rs> <t0> <t1> [crf] [page]    frames piped to ffmpeg (x264 veryfast), silent; page = html path (default: final page)
//   NODE_PATH=$(npm root -g) node render_final.js stats  <out.json> <rs> <t0> <t1>                 per-frame mean luma + render ms (no encode)
//   NODE_PATH=$(npm root -g) node render_final.js diff   <out.json> <rs> <stagePageName> t1,t2,... pixel diff final page vs a stage page at the same t (captions off)
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), { spawn } = require('child_process');
const FINAL = path.resolve(__dirname, 'nwbu_ep01_final_picture.html'), BUILD = path.resolve(__dirname, '..'), FPS = 30;
const [mode, out, rsS, a4, a5, a6, a7] = process.argv.slice(2); const rs = +(rsS || 1);
async function open(b, page, errs) {
  const p = await b.newPage({ viewport: { width: 1200, height: 2100 } });
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR: ' + e.stack));
  await p.goto('file://' + page + '?rs=' + rs); await p.waitForFunction('window.__ready === true', null, { timeout: 180000 }); await p.evaluate('window.__hold = true'); return p;
}
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox'] }); const errs = [];
  const page = mode === 'video' && a7 ? path.resolve(a7) : FINAL;
  const p = await open(b, page, errs);
  const grab = async (type, q) => { const d = await p.evaluate(([ty, qq]) => document.getElementById('cv').toDataURL(ty, qq), [type, q]); return Buffer.from(d.split(',')[1], 'base64'); };
  if (mode === 'frames') {
    fs.mkdirSync(out, { recursive: true }); await p.evaluate(on => { ccOn = on; }, a4 !== '0');
    for (const t of a5.split(',').map(Number)) { await p.evaluate(t => window.renderAt(t), t); fs.writeFileSync(path.join(out, 'f_' + t.toFixed(2).padStart(6, '0') + '.png'), await grab('image/png')); }
  } else if (mode === 'stats') {
    const t0 = +a4, t1 = +a5;
    const R = await p.evaluate(([a, b]) => { const f = []; const ms = []; const c = document.createElement('canvas'); c.width = 36; c.height = 64; const x = c.getContext('2d', { willReadFrequently: true });
      for (let k = Math.round(a * 30); k < Math.round(b * 30); k++) { const t = k / 30, s = performance.now(); window.renderAt(t); const e = performance.now() - s; x.drawImage(document.getElementById('cv'), 0, 0, 36, 64); const d = x.getImageData(0, 0, 36, 64).data; let L = 0; for (let i = 0; i < d.length; i += 4) L += .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]; f.push([k, +(L / (d.length / 4)).toFixed(3)]); ms.push(e); }
      return { luma: f, ms }; }, [t0, t1]);
    R.errors = errs; fs.writeFileSync(out, JSON.stringify(R)); const m = R.ms; console.log('frames', m.length, 'avg ms', (m.reduce((x, y) => x + y, 0) / m.length).toFixed(1));
  } else if (mode === 'video') {
    const t0 = +a4, t1 = +a5, crf = String(a6 || 17), [w, h] = await p.evaluate(() => [cv.width, cv.height]);
    const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', crf, '-pix_fmt', 'yuv420p', '-g', '30', '-movflags', '+faststart', '-vf', `scale=${w}:${h}`, out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t00 = Date.now();
    for (let f = Math.round(t0 * FPS); f < Math.round(t1 * FPS); f++) { await p.evaluate(t => window.renderAt(t), f / FPS); const buf = await grab('image/jpeg', .95); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('video', out, w + 'x' + h, ((Date.now() - t00) / 1000).toFixed(1) + ' s');
  } else if (mode === 'diff') {
    const q = await open(b, path.join(BUILD, a4), errs); const ts = a5.split(',').map(Number); const res = [];
    for (const t of ts) {
      const cap = async pg => { await pg.evaluate(() => { ccOn = false; }); await pg.evaluate(t => window.renderAt(t), t); return pg.evaluate(() => { const c = document.getElementById('cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; return Array.from(d); }); };
      const A = await cap(p), B = await cap(q); let n = 0, mx = 0; for (let i = 0; i < A.length; i += 4) { const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])); if (d) { n++; if (d > mx) mx = d; } }
      res.push({ t, stage: a4, pixels: A.length / 4, differing_pixels: n, max_channel_diff: mx }); console.log(JSON.stringify(res[res.length - 1]));
    }
    fs.writeFileSync(out, JSON.stringify(res, null, 1));
  }
  if (errs.length) console.log('ERRORS:\n' + errs.join('\n')); await b.close();
})();
