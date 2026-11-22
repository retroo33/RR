// node render_natee_v6.js [outDir] [names...] — v6 full-set PNG sheets (headless Chromium via Playwright)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2] || path.join(__dirname, 'png_v6'); fs.mkdirSync(out, { recursive: true });
  const files = { poses: 'natee_v6_A_pose_contact_sheet.png', expr: 'natee_v6_B_expression_contact_sheet.png', jointsN: 'natee_v6_C1_joints_near_walk_sit_cup.png', jointsF: 'natee_v6_C2_joints_far_walk_sit_cup.png', real1: 'natee_v6_D1_realsize_stand_walk.png', real2: 'natee_v6_D2_realsize_sit_cup.png' };
  const only = process.argv.slice(3); const b = await chromium.launch(); const pg = await b.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.join(__dirname, 'natee_v6_test.html'));
  for (const [k, f] of Object.entries(files)) { if (only.length && !only.includes(k)) continue; const d = await pg.evaluate(k2 => window.render(k2), k); fs.writeFileSync(path.join(out, f), Buffer.from(d.split(',')[1], 'base64')); console.log('wrote', f); }
  if (errs.length) { console.log('ERRORS', errs); process.exitCode = 1; } await b.close();
})();
