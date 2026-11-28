// node render_cover_v2.js  → cover_ep02_v2.png (1080x1920), plus measurements.json
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 }); const errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.join(__dirname, 'cover_ep02_v2.html')); await pg.waitForFunction('window.READY', null, { timeout: 30000 });
  await pg.locator('canvas').screenshot({ path: path.join(process.argv[2] || __dirname, 'cover_ep02_v2.png') });
  console.log(JSON.stringify(await pg.evaluate('window.R'))); if (errs.length) { console.log('ERRORS', errs); process.exitCode = 1; } await b.close();
})();
