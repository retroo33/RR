// quick frame grabber: node shot.js "t1,t2,..." outdir [rs]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const times = process.argv[2].split(',').map(Number), out = process.argv[3], rs = process.argv[4] || '1';
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 900, height: 1300 } });
  const errs = []; p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR: ' + e.stack));
  await p.goto('file://' + path.resolve(__dirname, '../stranded_ep10_stage7b.html') + '?rs=' + rs);
  try { await p.waitForFunction('window.__ready === true', null, { timeout: 40000 }); } catch (e) { console.log('NOT READY; errors:\n' + errs.join('\n')); await b.close(); return; }
  await p.evaluate('window.__hold = true');
  for (const t of times) {
    await p.evaluate(t => { window.renderAt(t); }, t);
    const url = await p.evaluate(() => document.getElementById('cv').toDataURL('image/png'));
    fs.writeFileSync(path.join(out, 's7b_' + t.toFixed(2).padStart(6, '0') + '.png'), Buffer.from(url.split(',')[1], 'base64'));
  }
  console.log('errors:', errs.length ? errs.join('\n') : 'none');
  await b.close();
})();
