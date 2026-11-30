// node render_head.js [outDir]  -> head sheet jpg (headless Chromium via Playwright)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => { const out = process.argv[2] || path.join(__dirname, 'frames'); fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch(), pg = await b.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.join(__dirname, 'body_sheet.html')); const d = await pg.evaluate(() => window.sheet()); fs.writeFileSync(path.join(out, 'v8_step3_legs_turnaround.jpg'), Buffer.from(d.split(',')[1], 'base64')); console.log('wrote sheet');
  console.log('body ms/frame @1080x1920 (full figure, cry, scale 2.6):', await pg.evaluate(() => window.timeBody())); if (errs.length) { console.log('ERRORS', errs); process.exitCode = 1; } await b.close(); })();
