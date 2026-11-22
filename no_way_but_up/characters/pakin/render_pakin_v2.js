// node render_pakin_v2.js [outDir] [names...] — PAKIN v2 full-set PNGs, metrics, and the 3 s walk-loop mp4 (needs ffmpeg)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
(async () => {
  const out = process.argv[2] || path.join(__dirname, 'png_v2'); fs.mkdirSync(out, { recursive: true });
  const files = { poses: 'pakin_v2_A_pose_contact_sheet.png', expr: 'pakin_v2_B_expression_contact_sheet.png', jointsN: 'pakin_v2_C1_joints_near_3x.png', jointsF: 'pakin_v2_C2_joints_far_3x.png',
    realStand: 'pakin_v2_D1_realsize_stand_vs_natee.png', realWalk: 'pakin_v2_D2_realsize_walk_vs_natee.png', realSit: 'pakin_v2_D3_realsize_sit_vs_natee.png', realSip: 'pakin_v2_D4_realsize_raise_glass_vs_natee.png',
    breath: 'pakin_v2_E_breathing_current_vs_plus60_OPTION.png', checks: 'pakin_v2_F_checks_neck_hem_sit_hands.png', kneeOpt: 'pakin_v2_H_walk_knee_swing_OPTION.png' };
  const only = process.argv.slice(3); const b = await chromium.launch(); const pg = await b.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.join(__dirname, 'pakin_v2_test.html'));
  for (const [k, f] of Object.entries(files)) { if (only.length && !only.includes(k)) continue; const d = await pg.evaluate(k2 => window.render(k2), k); fs.writeFileSync(path.join(out, f), Buffer.from(d.split(',')[1], 'base64')); console.log('wrote', f); }
  if (!only.length || only.includes('metrics')) console.log('metrics', JSON.stringify(await pg.evaluate(() => window.metrics())));
  if (!only.length || only.includes('mp4')) { const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'pakinwalk-'));
    for (let i = 0; i < 90; i++) { const d = await pg.evaluate(i2 => window.walkFrame(i2), i); fs.writeFileSync(path.join(tmp, 'f' + String(i).padStart(3, '0') + '.png'), Buffer.from(d.split(',')[1], 'base64')); }
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(tmp, 'f%03d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', path.join(out, 'pakin_v2_G_walk_loop_3s_30fps.mp4')]); fs.rmSync(tmp, { recursive: true }); console.log('wrote pakin_v2_G_walk_loop_3s_30fps.mp4'); }
  if (errs.length) { console.log('ERRORS', errs); process.exitCode = 1; } await b.close();
})();
