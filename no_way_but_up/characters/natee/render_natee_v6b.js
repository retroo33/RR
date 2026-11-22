// node render_natee_v6.js [outDir] [names...] — v6b PNG sheets (headless Chromium via Playwright)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2] || path.join(__dirname, 'png_v6b'); fs.mkdirSync(out, { recursive: true });
  const files = { poses: 'natee_v6b_A_pose_contact_sheet.png', expr: 'natee_v6b_B_expression_contact_sheet.png', jointsN: 'natee_v6b_C1_joints_near_walk_sit_cup.png', jointsF: 'natee_v6b_C2_joints_far_walk_sit_cup.png', real1: 'natee_v6b_D1_realsize_stand_walk.png', real2: 'natee_v6b_D2_realsize_sit_cup.png', cmpSit: 'natee_v6b_E1_sit_before_after_farknee_nearhand.png', cmpNeck: 'natee_v6b_E2_neck_before_after.png', neckMatrix: 'natee_v6b_E3_neck_check_all_poses_expressions.png', breath: 'natee_v6b_F_breathing_current_vs_plus60.png' };
  const only = process.argv.slice(3); const b = await chromium.launch(); const pg = await b.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.join(__dirname, 'natee_v6b_test.html'));
  for (const [k, f] of Object.entries(files)) { if (only.length && !only.includes(k)) continue; const d = await pg.evaluate(k2 => window.render(k2), k); fs.writeFileSync(path.join(out, f), Buffer.from(d.split(',')[1], 'base64')); console.log('wrote', f); }
  if (errs.length) { console.log('ERRORS', errs); process.exitCode = 1; } await b.close();
})();
