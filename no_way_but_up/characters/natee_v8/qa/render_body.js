// node render_body.js [outDir]  -> v8 sheets (muscle before/after + zooms, v7-vs-v8 poses) + timing
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => { const out = process.argv[2] || path.join(__dirname, 'frames'); fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch(), pg = await b.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.join(__dirname, 'body_sheet.html'));
  for (const [fn, f] of [['sheetMuscle', 'v8_step6a_muscle_v2_turnaround_zoom.jpg'], ['sheetLie', 'v8_step6b_lieSide_grab_check.jpg']]) { const d = await pg.evaluate(n => window[n](), fn); fs.writeFileSync(path.join(out, f), Buffer.from(d.split(',')[1], 'base64')); console.log('wrote', f); }
  console.log('body ms/frame @1080x1920 (kneel, 2.6x):', await pg.evaluate(() => window.timeBody())); if (errs.length) { console.log('ERRORS', errs.slice(0, 5)); process.exitCode = 1; } await b.close(); })();
