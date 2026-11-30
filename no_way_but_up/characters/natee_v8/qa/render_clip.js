// node render_clip.js [outDir]  -> frames -> mp4 (6 s, 1080x1920, 30 fps) + 6 stills. mp4 is NOT committed.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), cp = require('child_process');
(async () => { const out = process.argv[2] || path.join(__dirname, 'frames'); const fdir = path.join(out, 'clipframes'); fs.mkdirSync(fdir, { recursive: true });
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }), errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.join(__dirname, 'clip.html'));
  for (let i = 0; i < 180; i++) { const d = await pg.evaluate(n => window.frame(n), i); fs.writeFileSync(path.join(fdir, 'f' + String(i).padStart(4, '0') + '.jpg'), Buffer.from(d.split(',')[1], 'base64')); }
  fs.writeFileSync(path.join(out, 'v8_step6c_clip_stills6.jpg'), Buffer.from((await pg.evaluate(() => window.stills())).split(',')[1], 'base64'));
  console.log('draw ms/frame (scene+cooler+body, 1080x1920):', JSON.stringify(await pg.evaluate(() => window.avg())));
  cp.execSync(`ffmpeg -y -loglevel error -framerate 30 -i ${fdir}/f%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 20 ${path.join(out, 'v8_step6_fall_side_6s.mp4')}`); console.log('wrote mp4'); fs.rmSync(fdir, { recursive: true });
  if (errs.length) { console.log('ERRORS', errs.slice(0, 5)); process.exitCode = 1; } await b.close(); })();
