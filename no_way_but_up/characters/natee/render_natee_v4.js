// node render_natee_v4.js [outDir] [names...] — v4 PNG sheets (headless Chromium via Playwright)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2] || path.join(__dirname, 'png_v4'); fs.mkdirSync(out, { recursive: true });
  const files = { compare: 'natee_v4_A_compare_v2_v4.png', hairs: 'natee_v4_B_hair_ABC_neutral.png', joints: 'natee_v4_C1_zoom3x_shoulder_elbow_wrist.png', jointsLow: 'natee_v4_C2_zoom3x_hip_knee_ankle.png', hairsExprs: 'natee_v4_D_tiredPolite_painHold_resolute_ABC.png', hairExprAll: 'natee_v4_E_all_expressions_ABC.png', poses: 'natee_v4_F_poses.png', expr: 'natee_v4_G_expressions.png', full: 'natee_v4_H1_fullbody_1080x1920.png', half: 'natee_v4_H2_halfbody_1080x1920.png' };
  const only = process.argv.slice(3); const b = await chromium.launch(); const pg = await b.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.join(__dirname, 'natee_v4_test.html'));
  for (const [k, f] of Object.entries(files)) { if (only.length && !only.includes(k)) continue; const d = await pg.evaluate(k2 => window.render(k2), k); fs.writeFileSync(path.join(out, f), Buffer.from(d.split(',')[1], 'base64')); console.log('wrote', f); }
  if (errs.length) { console.log('ERRORS', errs); process.exitCode = 1; } await b.close();
})();
