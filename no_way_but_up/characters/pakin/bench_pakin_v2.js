// node bench_pakin_v2.js (PAKIN v2) — ms per FULL 1080x1920 frame (background fill + character(s) + getImageData), headless Chromium software raster.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage(); await pg.goto('file://' + path.join(__dirname, 'pakin_v2_test.html'));
  const r = await pg.evaluate(() => { const c = (cv.width = 1080, cv.height = 1920, cv.getContext('2d')), out = {};
    const cases = { 'pakin stand @3.2': [[K, 'standBreath', 3.2, 540]], 'pakin walk @3.2': [[K, 'walk', 3.2, 540]], 'pakin half-body @5.5': [[K, 'standBreath', 5.5, 540, 2250]], 'pakin sit @3.2': [[K, 'sitChair', 3.2, 440]], 'pakin glass @3.2': [[K, 'holdGlass', 3.2, 540]], 'pakin sip @3.2': [[K, 'sipCup', 3.2, 540]], 'pakin smirk @5.5': [[K, 'standBreath', 5.5, 540, 2250, 'smirk']], 'pakin + natee walk @3.2': [[K, 'walk', 3.2, 700], [NT, 'walk', 3.2, 330]] };
    for (const [name, list] of Object.entries(cases)) { const run = i => { c.fillStyle = BG; c.fillRect(0, 0, 1080, 1920); for (const [M, pn, sc, x, y, E] of list) { const st = pn === 'walk' ? Object.assign(walkSt(0, { ph: (i % 30) / 30 })) : stateFor(M, pn, E || 'neutral'); st.t = i / 30; M.draw(c, x, y || 1640, sc, st); } c.getImageData(0, 0, 1, 1); };
      for (let i = 0; i < 20; i++) run(i); const res = []; for (let k = 0; k < 3; k++) { const t0 = performance.now(), n = 120; for (let i = 0; i < n; i++) run(i); res.push(+((performance.now() - t0) / n).toFixed(2)); } out[name] = res; } return out; });
  for (const [k, v] of Object.entries(r)) console.log(k.padEnd(26), v.join(' / '), 'ms'); await b.close();
})();
