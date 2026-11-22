// node render_meena_v2.js [outDir] [names...] — MEENA v2 review PNGs, pixel diff vs v1, 3 s walk-loop mp4 (needs ffmpeg), bench
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), cp = require('child_process');
(async () => {
  const out = process.argv[2] || path.join(__dirname, 'png_v2'); fs.mkdirSync(out, { recursive: true });
  const files = { poses: 'meena_v2_A_pose_contact_sheet.png', faces: 'meena_v2_B_expression_mouth_blink_contact_sheet.png', smileCompare: 'meena_v2_B2_smallSmile_vs_partingSmile.png', jointsC1: 'meena_v2_C1_joints_zoom3x_NEAR.png', jointsC2: 'meena_v2_C2_joints_zoom3x_FAR.png', special: 'meena_v2_D_special_checks.png',
    keyStand: 'meena_v2_E1_real_size_stand_vs_natee_1080x1920.png', keyPlace: 'meena_v2_E2_real_size_place_wallet_vs_natee_1080x1920.png', keyLeave: 'meena_v2_E3_real_size_smile_before_leaving_vs_natee_1080x1920.png', breath60: 'meena_v2_F_breathing_option_60pct.png' };
  const only = process.argv.slice(3), want = k => !only.length || only.includes(k); const b = await chromium.launch(); const pg = await b.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.join(__dirname, 'meena_v2_test.html'));
  for (const [k, f] of Object.entries(files)) { if (!want(k)) continue; const r = await pg.evaluate(k2 => window.render(k2), k); fs.writeFileSync(path.join(out, f), Buffer.from(r.png.split(',')[1], 'base64')); console.log('wrote', f, r.info ? JSON.stringify(r.info) : ''); }
  if (want('metrics')) { const m = await pg.evaluate(() => window.metrics()); fs.writeFileSync(path.join(out, 'meena_v2_pixdiff_vs_v1.json'), JSON.stringify(m, null, 1)); const nz = Object.entries(m.pixdiff).filter(([, v]) => v); console.log('pixdiff cases', Object.keys(m.pixdiff).length, 'non-zero', JSON.stringify(nz)); }
  if (want('mp4')) { const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'mw')); for (let i = 0; i < 90; i++) { const d = await pg.evaluate(([n, ph]) => window.frame('w', n, ph), [i, (i % 30) / 30]); fs.writeFileSync(path.join(dir, 'f' + String(i).padStart(3, '0') + '.png'), Buffer.from(d.split(',')[1], 'base64')); }
    cp.execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(dir, 'f%03d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', path.join(out, 'meena_v2_walk_loop_3s_30fps.mp4')]); fs.rmSync(dir, { recursive: true }); console.log('wrote mp4'); }
  if (want('bench')) { const r = await pg.evaluate(() => window.bench()); for (const [k, v] of Object.entries(r)) console.log('bench', k.padEnd(26), v.join(' / '), 'ms'); fs.writeFileSync(path.join(out, 'meena_v2_bench.json'), JSON.stringify(r, null, 1)); }
  if (errs.length) { console.log('ERRORS', errs); process.exitCode = 1; } await b.close();
})();
