// NWBU EP.02 S01 test frames: PNG stills via renderAt(t) in headless Chromium (no MediaRecorder).
// Usage (from no_way_but_up/): NODE_PATH=$(npm root -g) node ep02/s01/qa/render_s01.js <outDir> <rs> <cc 0|1> t1,t2,...
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const PAGE = path.resolve(__dirname, '..', 'build', 'nwbu_ep02_s01_test1.html');
const [out, rsS, cc, ts] = process.argv.slice(2); const rs = +(rsS || 1);
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1200, height: 2100 } }); const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR: ' + e.stack));
  await p.goto('file://' + PAGE + '?rs=' + rs); await p.waitForFunction('window.__ready === true', null, { timeout: 120000 }); await p.evaluate('window.__hold = true');
  fs.mkdirSync(out, { recursive: true }); await p.evaluate(on => { ccOn = on; }, cc !== '0');
  for (const t of ts.split(',').map(Number)) {
    await p.evaluate(t => window.renderAt(t), t);
    const d = await p.evaluate(() => document.getElementById('cv').toDataURL('image/png')); fs.writeFileSync(path.join(out, 's01_' + t.toFixed(2).padStart(5, '0') + '.png'), Buffer.from(d.split(',')[1], 'base64'));
    console.log(JSON.stringify(await p.evaluate(() => { const s = window.S01E2_STATE, o = { t: s.t, shot: s.shot, cam: s.cam, layout: s.layout }; return o; })));
  }
  if (errs.length) console.log('ERRORS:\n' + errs.join('\n')); await b.close();
})();
