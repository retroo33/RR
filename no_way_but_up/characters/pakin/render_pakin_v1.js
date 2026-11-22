// node render_pakin_v1.js [outDir] [names...] — PAKIN v1 review PNGs (headless Chromium via Playwright)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2] || path.join(__dirname, 'png_v1'); fs.mkdirSync(out, { recursive: true });
  const files = { cmpHalf: 'pakin_v1_A_compare_natee_v6b_halfbody_1080x1920.png', faces: 'pakin_v1_B_face_zoom_4expr.png', sit: 'pakin_v1_C1_sit_1080x1920.png', walk: 'pakin_v1_C2_walk_1080x1920.png', glass: 'pakin_v1_C3_hold_glass_1080x1920.png', waistNeck: 'pakin_v1_D_neck_waist_zoom.png', sitCheck: 'pakin_v1_E_sit_shins_hands_check.png', jointsN: 'pakin_v1_F1_joints_near_3x.png', jointsF: 'pakin_v1_F2_joints_far_3x.png' };
  const only = process.argv.slice(3); const b = await chromium.launch(); const pg = await b.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.join(__dirname, 'pakin_v1_test.html'));
  for (const [k, f] of Object.entries(files)) { if (only.length && !only.includes(k)) continue; const r = await pg.evaluate(k2 => window.render(k2), k); fs.writeFileSync(path.join(out, f), Buffer.from(r.png.split(',')[1], 'base64')); console.log('wrote', f, r.info ? JSON.stringify(r.info) : ''); }
  if (!only.length || only.includes('outline')) { console.log('outline', JSON.stringify(await pg.evaluate(() => window.outlineTable()))); console.log('hairTones', JSON.stringify(await pg.evaluate(() => window.hairTones()))); }
  if (errs.length) { console.log('ERRORS', errs); process.exitCode = 1; } await b.close();
})();
