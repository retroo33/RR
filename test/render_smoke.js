// Smoke test: render frames via renderAt(t) in headless Chromium (Playwright). usage: node render_smoke.js <outdir> [frames] [fps]
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2], N = +(process.argv[3] || 30), FPS = +(process.argv[4] || 10);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 800, height: 1400 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message)); p.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text()));
  await p.goto('file://' + path.resolve(__dirname, '../engine/stranded_export_template.html') + '?rs=1');
  await p.waitForFunction('window.__ready === true', null, { timeout: 15000 });
  console.log('canvas', await p.evaluate(() => cv.width + 'x' + cv.height), 'TOTAL', await p.evaluate(() => TOTAL));
  const t0 = Date.now();
  for (let i = 0; i < N; i++) {
    await p.evaluate(t => renderAt(t), i / FPS);
    const d = await p.evaluate(() => cv.toDataURL('image/png').split(',')[1]);
    require('fs').writeFileSync(`${out}/f${String(i).padStart(4, '0')}.png`, Buffer.from(d, 'base64'));
  }
  console.log('render_ms', Date.now() - t0, 'frames', N); await b.close();
})();
