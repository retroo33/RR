// node render_natee_v5e.js [outDir] [names...] — v5d PNG sheets (headless Chromium via Playwright)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2] || path.join(__dirname, 'png_v5e'); fs.mkdirSync(out, { recursive: true });
  const files = { compareFull: 'natee_v5e_A1_compare_v5d_v5e_fullbody.png', compareHalf: 'natee_v5e_A2_compare_v5d_v5e_halfbody.png', moves: 'natee_v5e_B_walkContact_sitChair_realsize.png', joints: 'natee_v5e_C1_zoom3x_shoulder_elbow_wrist.png', jointsLow: 'natee_v5e_C2_zoom3x_hip_knee_ankle.png', exprA: 'natee_v5e_D_tiredPolite_painHold_resolute_hairA.png', poses: 'natee_v5e_F_poses_check.png', details: 'natee_v5e_E_detail_zoom.png' };
  const only = process.argv.slice(3); const b = await chromium.launch(); const pg = await b.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.join(__dirname, 'natee_v5e_test.html'));
  for (const [k, f] of Object.entries(files)) { if (only.length && !only.includes(k)) continue; const d = await pg.evaluate(k2 => window.render(k2), k); fs.writeFileSync(path.join(out, f), Buffer.from(d.split(',')[1], 'base64')); console.log('wrote', f); }
  if (errs.length) { console.log('ERRORS', errs); process.exitCode = 1; } await b.close();
})();
