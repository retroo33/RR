// node render_ep02_chars.js [outDir] [keys...] — EP02 v1 review PNGs + metrics + benchmark (headless Chromium via playwright)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2] || path.join(__dirname, 'png_v1'); fs.mkdirSync(out, { recursive: true });
  const files = { gaze: 'ep02_v1_E_desk_gaze_presets.png', desks: 'ep02_v1_E_desk_poses.png', dk0: 'ep02_v1_E_ton_desk_joints_3x.png', dk1: 'ep02_v1_E_oat_desk_joints_3x.png', dk2: 'ep02_v1_E_fah_desk_joints_3x.png', dk3: 'ep02_v1_E_teamlead_desk_joints_3x.png', lineup: 'ep02_v1_A1_lineup_same_scale_vs_natee_pakin_meena.png', small: 'ep02_v1_A2_lineup_small_size.png', silh: 'ep02_v1_A3_silhouettes.png', faces: 'ep02_v1_B_faces_expressions_mouths.png', poses: 'ep02_v1_C_poses_contact_sheet.png',
    jN0: 'ep02_v1_D_ton_joints_near_3x.png', jF0: 'ep02_v1_D_ton_joints_far_3x.png', jN1: 'ep02_v1_D_oat_joints_near_3x.png', jF1: 'ep02_v1_D_oat_joints_far_3x.png', jN2: 'ep02_v1_D_fah_joints_near_3x.png', jF2: 'ep02_v1_D_fah_joints_far_3x.png', jN3: 'ep02_v1_D_teamlead_joints_near_3x.png', jF3: 'ep02_v1_D_teamlead_joints_far_3x.png' };
  const only = process.argv.slice(3); const b = await chromium.launch(); const pg = await b.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.join(__dirname, 'ep02_chars_test.html'));
  for (const [k, f] of Object.entries(files)) { if (only.length && !only.includes(k)) continue; const d = await pg.evaluate(k2 => window.render(k2), k); fs.writeFileSync(path.join(out, f), Buffer.from(d.split(',')[1], 'base64')); console.log('wrote', f); }
  if (!only.length || only.includes('metrics')) { const m = await pg.evaluate(() => window.metrics()); fs.writeFileSync(path.join(out, 'ep02_v1_metrics.json'), JSON.stringify(m, null, 1)); console.log('metrics', JSON.stringify(m)); }
  if (only.includes('bench')) { const r = await pg.evaluate(() => window.bench()); fs.writeFileSync(path.join(out, 'ep02_v1_bench.json'), JSON.stringify(r, null, 1)); for (const [k, v] of Object.entries(r)) console.log(k.padEnd(56), v.join(' / '), 'ms'); }
  if (errs.length) { console.log('ERRORS', errs); process.exitCode = 1; } await b.close();
})();
