// node render_sheets.js [outDir] [poses|expr|views|strips|joints ...]  -> JPEG sheets in qa/frames/ (headless Chromium via Playwright)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2] || path.join(__dirname, 'frames'); fs.mkdirSync(out, { recursive: true });
  const files = { poses: 'v7_sheet1_poses_34.jpg', expr: 'v7_sheet2_expressions.jpg', views: 'v7_sheet3_back_front.jpg', strips: 'v7_sheet4_strips.jpg', joints: 'v7_joint_zoom_3x.jpg', arms: 'v7_sheet5_arm_FK_before_after.jpg', faint: 'v7_sheet6_faint_profile.jpg', turn: 'v7_sheet7_turnaround_4angles.jpg', side: 'v7_sheet8_fall_pure_side_8f.jpg', backzoom: 'v7_sheet9_back_zoom_3x.jpg', arm3d: 'v7_sheet10_arm3d.jpg', a3hand: 'v7_sheet11_arm3d_cuff_hand_3x.jpg' };
  const only = process.argv.slice(3); const b = await chromium.launch(); const pg = await b.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.join(__dirname, 'natee_v7_sheets.html'));
  for (const [k, f] of Object.entries(files)) { if (only.length && !only.includes(k)) continue; const d = await pg.evaluate(k2 => window.render(k2), k); fs.writeFileSync(path.join(out, f), Buffer.from(d.split(',')[1], 'base64')); console.log('wrote', f); }
  if (!only.length || only.includes('arm3d')) console.log('timing ms/frame @1080x1920 (full figure)', JSON.stringify(await pg.evaluate(() => window.timeA3())));
  if (errs.length) { console.log('ERRORS', errs); process.exitCode = 1; } await b.close();
})();
