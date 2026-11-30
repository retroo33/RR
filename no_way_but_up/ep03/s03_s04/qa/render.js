// Usage (from ep03/s03_s04):  NODE_PATH=$(npm root -g) node qa/render.js <s03|s04> frames <outDir> t1,t2,...   -> jpg stills (1080x1920, q.92)
//                              ... video <out.mp4> [t0 t1]   -> every frame at 30 fps via renderAt(t) -> ffmpeg (x264 crf 18), silent
//                              ... bench [t0 t1]             -> ms per renderAt(t)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const [scene, mode, a1, a2, a3] = process.argv.slice(2), ROOT = path.resolve(__dirname, '..'), NWBU = path.resolve(ROOT, '..', '..');
const mods = ['characters/natee_v7/natee_v7.js', 'characters/natee_v7/natee_v7_poses.js', 'characters/natee_v7/arm3d.js', 'characters/natee_v8/body3d.js', 'props/hospital_bed.js'].map(p => path.join(NWBU, p));
const srcs = ['common', 'room', scene].map(n => path.join(ROOT, 'src/' + n + '.js'));
fs.mkdirSync(path.join(ROOT, 'build'), { recursive: true });
const page = path.join(ROOT, 'build', scene + '_page.html');   // build output: not committed
fs.writeFileSync(page, '<!doctype html><meta charset="utf-8"><body style="margin:0;background:#000"><canvas id="cv" width="1080" height="1920"></canvas>' + mods.concat(srcs).map(s => `<script src="file://${s}"></script>`).join('') + '<script>window.__ready=true</script>');
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }), errs = [];
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + page); if (process.env.ARMT) await p.evaluate('window.ARMT='+process.env.ARMT); if (process.env.WIPEO) await p.evaluate('window.WIPEO='+process.env.WIPEO); if (process.env.XS) await p.evaluate('window.XS='+process.env.XS); if (process.env.LK) await p.evaluate('window.LK='+process.env.LK); if (process.env.DBG) await p.evaluate('window.DBG=1;window.DBGEYE=1'); await p.waitForFunction('window.__ready===true'); await p.evaluate(() => document.fonts.load('800 58px Loma', 'ก')).catch(() => {});
  if (errs.length) console.log('ERRORS', errs.slice(0, 4)); const DUR = await p.evaluate('window.DUR'), grab = async (ty, q) => Buffer.from((await p.evaluate(([t, q]) => document.getElementById('cv').toDataURL(t, q), [ty, q])).split(',')[1], 'base64');
  if (mode === 'frames') { fs.mkdirSync(a1, { recursive: true }); for (const t of a2.split(',').map(Number)) { await p.evaluate(t => window.renderAt(t), t); fs.writeFileSync(path.join(a1, `${scene}_${t.toFixed(2).padStart(5, '0')}.jpg`), await grab('image/jpeg', .92)); } }
  else if (mode === 'bench') { const t0 = +(a1 || 0), t1 = +(a2 || DUR), ms = []; for (let f = Math.round(t0 * 30); f < Math.round(t1 * 30); f++) { const s = performance.now(); await p.evaluate(t => { window.renderAt(t); cv.getContext('2d').getImageData(0, 0, 1, 1); }, f / 30); ms.push(performance.now() - s); }
    const s = [...ms].sort((x, y) => x - y); console.log(JSON.stringify({ n: s.length, avg: +(s.reduce((x, y) => x + y, 0) / s.length).toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1), max: +s[s.length - 1].toFixed(1) }), '(incl. CDP roundtrip)'); }
  else if (mode === 'video') { const t0 = +(a2 || 0), t1 = +(a3 || DUR), f0 = Math.round(t0 * 30), f1 = Math.round(t1 * 30); fs.mkdirSync(path.dirname(a1), { recursive: true });
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-r', '30', '-crf', '18', '-preset', 'medium', '-movflags', '+faststart', a1], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = f0; f < f1; f++) { await p.evaluate(t => window.renderAt(t), f / 30); const buf = await grab('image/jpeg', .95); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); } ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('wrote', a1, f1 - f0, 'frames'); }
  const RE = await p.evaluate('window.REACHERR'); if (RE !== undefined && RE !== null) console.log('REACHERR max', RE); if (errs.length) { console.log('ERRORS', errs.slice(0, 6)); process.exitCode = 1; } await b.close();
})();
