// Sleeper lab renderer: headless Chromium + renderAt(t) frame by frame -> PNGs, then ffmpeg (no realtime MediaRecorder).
// usage: node test/render_lab.js <outdir> [fps=30] [secs=10] [rs=1] [page=sleeper_lab.html] [t0=0]
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2], FPS = +(process.argv[3] || 30), SECS = +(process.argv[4] || 10), RS = +(process.argv[5] || 1),
    page = process.argv[6] || 'sleeper_lab.html', T0 = +(process.argv[7] || 0);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 720 * RS, height: 1280 * RS } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message)); p.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text()));
  await p.goto('file://' + path.resolve(__dirname, page) + '?rs=' + RS);
  await p.waitForFunction('window.__ready === true', null, { timeout: 30000 });
  const N = Math.round(FPS * SECS), t0 = Date.now();
  for (let i = 0; i < N; i++) {
    await p.evaluate(t => renderAt(t), T0 + i / FPS);
    const d = await p.evaluate(() => document.getElementById('cv').toDataURL('image/png').split(',')[1]);
    fs.writeFileSync(`${out}/f${String(i).padStart(4, '0')}.png`, Buffer.from(d, 'base64'));
  }
  const ms = Date.now() - t0; console.log('render_ms', ms, 'frames', N, 'ms_per_video_second', Math.round(ms / SECS)); await b.close();
})();
