// Render test/rig_test.html via renderAt(t) in headless Chromium, mux to H.264 mp4.
// usage: node render_anim.js <out.mp4> [frames_dir] [fps]   (also dumps PNGs of t=0,1.5,3,4.5 into frames_dir)
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), cp = require('child_process');
(async () => {
  const out = path.resolve(process.argv[2] || 'anim_test.mp4'), dir = path.resolve(process.argv[3] || 'frames'), FPS = +(process.argv[4] || 30);
  fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 720, height: 1280 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message)); p.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text()));
  await p.goto('file://' + path.resolve(__dirname, 'rig_test.html'));
  await p.waitForFunction('window.__ready === true', null, { timeout: 15000 });
  const TOTAL = await p.evaluate(() => TOTAL), N = Math.round(TOTAL * FPS);
  const ff = cp.spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-vcodec', 'png', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'medium', '-crf', '16', '-movflags', '+faststart', out], { stdio: ['pipe', 'ignore', 'inherit'] });
  const t0 = Date.now(); const keep = new Set([0, 1.5, 3, 4.5].map(s => Math.round(s * FPS)));
  for (let i = 0; i < N; i++) {
    await p.evaluate(t => renderAt(t), i / FPS);
    const d = Buffer.from(await p.evaluate(() => cv.toDataURL('image/png').split(',')[1]), 'base64');
    if (keep.has(i) || process.env.ALL) fs.writeFileSync(`${dir}/f${String(i).padStart(4, '0')}.png`, d);
    if (!ff.stdin.write(d)) await new Promise(r => ff.stdin.once('drain', r));
  }
  const ms = Date.now() - t0; ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
  console.log(`frames ${N}  render+encode ${ms} ms  => ${(ms / N).toFixed(1)} ms/frame, ${(ms / TOTAL / 1000).toFixed(2)} s per video second`);
})();
