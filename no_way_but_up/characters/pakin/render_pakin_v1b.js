// node render_pakin_v1b.js [outDir] [names...] — PAKIN v1b review PNGs + metrics (hair tones, pixel diff v1 vs v1b)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2] || path.join(__dirname, 'png_v1b'); fs.mkdirSync(out, { recursive: true });
  const files = { cmp3: 'pakin_v1b_A_compare_v1_v1b_natee_1080x1920.png', faces: 'pakin_v1b_B_face_zoom_4expr.png', hairReal: 'pakin_v1b_C_hair_realsize_v1_vs_v1b.png', sit: 'pakin_v1b_D1_sit_1080x1920.png', walk: 'pakin_v1b_D2_walk_1080x1920.png', glass: 'pakin_v1b_D3_hold_glass_1080x1920.png' };
  const only = process.argv.slice(3); const b = await chromium.launch(); const pg = await b.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.join(__dirname, 'pakin_v1b_test.html'));
  for (const [k, f] of Object.entries(files)) { if (only.length && !only.includes(k)) continue; const r = await pg.evaluate(k2 => window.render(k2), k); fs.writeFileSync(path.join(out, f), Buffer.from(r.png.split(',')[1], 'base64')); console.log('wrote', f, r.info ? JSON.stringify(r.info) : ''); }
  if (!only.length || only.includes('metrics')) console.log('metrics', JSON.stringify(await pg.evaluate(() => window.metrics()), null, 1));
  if (errs.length) { console.log('ERRORS', errs); process.exitCode = 1; } await b.close();
})();
