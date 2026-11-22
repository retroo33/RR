// node render_pakin_v1c.js [outDir] [names...] — PAKIN v1c review PNGs + metrics (before/after numbers, pixel diff v1b vs v1c)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2] || path.join(__dirname, 'png_v1c'); fs.mkdirSync(out, { recursive: true });
  const files = { cmpHalf: 'pakin_v1c_A_compare_v1b_v1c_natee_halfbody_1080x1920.png', faces: 'pakin_v1c_B_faces_realsize_5expr.png', eyes: 'pakin_v1c_C_eyes_brows_zoom.png', jaw: 'pakin_v1c_D_jaw_chin_neck_zoom.png', allExpr: 'pakin_v1c_E_all_expressions_mouths_blink.png' };
  const only = process.argv.slice(3); const b = await chromium.launch(); const pg = await b.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.join(__dirname, 'pakin_v1c_test.html'));
  for (const [k, f] of Object.entries(files)) { if (only.length && !only.includes(k)) continue; const r = await pg.evaluate(k2 => window.render(k2), k); fs.writeFileSync(path.join(out, f), Buffer.from(r.png.split(',')[1], 'base64')); console.log('wrote', f, r.info ? JSON.stringify(r.info) : ''); }
  if (!only.length || only.includes('metrics')) console.log('metrics', JSON.stringify(await pg.evaluate(() => window.metrics())));
  if (errs.length) { console.log('ERRORS', errs); process.exitCode = 1; } await b.close();
})();
