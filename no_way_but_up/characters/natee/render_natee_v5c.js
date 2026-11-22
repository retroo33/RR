// node render_natee_v5c.js [outDir] [names...] — v5c PNG sheets (headless Chromium via Playwright)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2] || path.join(__dirname, 'png_v5c'); fs.mkdirSync(out, { recursive: true });
  const files = { compareFull: 'natee_v5c_A1_compare_v4_v5b_v5c_fullbody.png', compareHalf: 'natee_v5c_A2_compare_v4_v5b_v5c_halfbody.png', moves: 'natee_v5c_B_walkContact_sitChair_realsize.png', joints: 'natee_v5c_C1_zoom3x_shoulder_elbow_wrist.png', jointsLow: 'natee_v5c_C2_zoom3x_hip_knee_ankle.png', exprA: 'natee_v5c_D_tiredPolite_painHold_resolute_hairA.png', poses: 'natee_v5c_F_poses_check.png', headAlt: 'natee_v5c_G_head_x1_vs_x1.05.png' };
  const only = process.argv.slice(3); const b = await chromium.launch(); const pg = await b.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.join(__dirname, 'natee_v5c_test.html'));
  for (const [k, f] of Object.entries(files)) { if (only.length && !only.includes(k)) continue; const d = await pg.evaluate(k2 => window.render(k2), k); fs.writeFileSync(path.join(out, f), Buffer.from(d.split(',')[1], 'base64')); console.log('wrote', f); }
  if (errs.length) { console.log('ERRORS', errs); process.exitCode = 1; } await b.close();
})();
