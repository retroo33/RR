// node render_meena_v1.js [outDir] [names...] — MEENA v1 review PNGs + metrics (ratios vs Natee/Pakin, face outline table, hair tone split)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2] || path.join(__dirname, 'png_v1'); fs.mkdirSync(out, { recursive: true });
  const files = { cmpHalf: 'meena_v1_A_compare_meena_natee_pakin_halfbody_1080x1920.png', faces: 'meena_v1_B_faces_4expr_realsize_and_2x.png', hair: 'meena_v1_C_hair_realsize.png',
    poseIdle: 'meena_v1_D1_pose_idle_1080x1920.png', poseWalkIn: 'meena_v1_D2_pose_walk_in_1080x1920.png', posePlace: 'meena_v1_D3_pose_place_wallet_1080x1920.png', poseWalkBack: 'meena_v1_D4_pose_walk_back_1080x1920.png',
    neckWaist: 'meena_v1_E_neck_waist_zoom.png', joints: 'meena_v1_F_joints_zoom3x.png' };
  const only = process.argv.slice(3); const b = await chromium.launch(); const pg = await b.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.join(__dirname, 'meena_v1_test.html'));
  for (const [k, f] of Object.entries(files)) { if (only.length && !only.includes(k)) continue; const r = await pg.evaluate(k2 => window.render(k2), k); fs.writeFileSync(path.join(out, f), Buffer.from(r.png.split(',')[1], 'base64')); console.log('wrote', f, r.info ? JSON.stringify(r.info) : ''); }
  if (!only.length || only.includes('metrics')) { const m = await pg.evaluate(() => window.metrics()); fs.writeFileSync(path.join(out, 'meena_v1_metrics.json'), JSON.stringify(m, null, 1)); console.log('metrics', JSON.stringify(m)); }
  if (errs.length) { console.log('ERRORS', errs); process.exitCode = 1; } await b.close();
})();
