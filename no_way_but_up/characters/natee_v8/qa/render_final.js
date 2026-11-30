// node render_final.js [outDir] -> final-round sheets
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => { const out = process.argv[2] || path.join(__dirname, 'frames'); fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch(), pg = await b.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.join(__dirname, 'final_sheet.html'));
  for (const [fn, f] of [['sheetStand', 'v8_final_a_stand_8angles_zoom.jpg'], ['sheetFall', 'v8_final_b_side_fall_strip.jpg'], ['sheetShoeLie', 'v8_final_c_shoes_supine.jpg']]) { const d = await pg.evaluate(n => window[n](), fn); fs.writeFileSync(path.join(out, f), Buffer.from(d.split(',')[1], 'base64')); console.log('wrote', f); }
  if (errs.length) { console.log('ERRORS', errs.slice(0, 5)); process.exitCode = 1; } await b.close(); })();
