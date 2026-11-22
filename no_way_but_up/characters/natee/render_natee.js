// node render_natee.js [outDir]  — renders PNG sheets with headless Chromium (Playwright)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2] || path.join(__dirname, 'png'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.join(__dirname, 'natee_test.html'));
  const files = { poses: 'natee_A_poses.png', expr: 'natee_B_expressions.png', joints: 'natee_C_joints_zoom3x.png' };
  for (const [k, f] of Object.entries(files)) { const d = await pg.evaluate(k2 => window.render(k2), k); fs.writeFileSync(path.join(out, f), Buffer.from(d.split(',')[1], 'base64')); console.log('wrote', f); }
  if (errs.length) { console.log('ERRORS', errs); process.exitCode = 1; } await b.close();
})();
