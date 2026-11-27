// NWBU EP.01 S01 stage s01_2 — print the solved camera table (S01.SH after initCam) as JSON. Env PAGE / Q as in render_s01_2.js.
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch({ args: ['--no-sandbox'] }); const p = await b.newPage();
  await p.goto('file://' + path.resolve(__dirname, '..', process.env.PAGE || 'nwbu_ep01_s01_stage2.html') + '?rs=1' + (process.env.Q ? '&' + process.env.Q : ''));
  await p.waitForFunction('window.__ready === true', null, { timeout: 120000 }); await p.evaluate('window.__hold = true; window.renderAt(1)');
  console.log(JSON.stringify(await p.evaluate(() => S01.SH.map(s => ({ t0: s.t0, t1: s.t1, cx: s.cx, cy: +s.cy.toFixed(2), z: s.z }))))); await b.close(); })();
