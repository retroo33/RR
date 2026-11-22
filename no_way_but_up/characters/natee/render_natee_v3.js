// node render_natee_v3.js [outDir]  — v2 PNG sheets (headless Chromium via Playwright)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2] || path.join(__dirname, 'png_v3'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.join(__dirname, 'natee_v3_test.html'));
  const files = { poses: 'natee_v3_A_poses.png', expr: 'natee_v3_B_expressions.png', joints: 'natee_v3_C_joints_zoom3x.png', detail: 'natee_v3_D_detail_zoom.png', full: 'natee_v3_E1_fullbody_1080x1920.png', half: 'natee_v3_E2_halfbody_1080x1920.png', exprReal: 'natee_v3_E3_expressions_realsize.png' };
  for (const [k, f] of Object.entries(files)) { const d = await pg.evaluate(k2 => window.render(k2), k); fs.writeFileSync(path.join(out, f), Buffer.from(d.split(',')[1], 'base64')); console.log('wrote', f); }
  if (errs.length) { console.log('ERRORS', errs); process.exitCode = 1; } await b.close();
})();
