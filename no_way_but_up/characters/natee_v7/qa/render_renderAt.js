// node render_renderAt.js [outDir]  -> times renderAt() at 1080x1920 and writes 3 downscaled JPEG spot frames
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2] || path.join(__dirname, 'frames'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  await pg.goto('file://' + path.join(__dirname, 'natee_v7_renderAt.html'));
  const ms = await pg.evaluate(() => { const c = document.getElementById('cv').getContext('2d'); const t0 = performance.now(); let n = 0; for (let t = 0; t <= 6; t += 1 / 30) { renderAt(t); c.getImageData(0, 0, 1, 1); n++; } return +((performance.now() - t0) / n).toFixed(1); });
  console.log('renderAt 1080x1920: ' + ms + ' ms/frame (budget 33)');
  for (const t of [1.8, 4.4, 6.0]) { const d = await pg.evaluate(t2 => { renderAt(t2); const s = document.createElement('canvas'); s.width = 540; s.height = 960; s.getContext('2d').drawImage(document.getElementById('cv'), 0, 0, 540, 960); return s.toDataURL('image/jpeg', .85); }, t); fs.writeFileSync(path.join(out, 'v7_renderAt_t' + t.toFixed(1) + '_540x960.jpg'), Buffer.from(d.split(',')[1], 'base64')); }
  if (errs.length) { console.log('ERRORS', errs); process.exitCode = 1; } await b.close();
})();
