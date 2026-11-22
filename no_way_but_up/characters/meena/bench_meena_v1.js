// node bench_meena_v1.js — MEENA v1 ms per FULL 1080x1920 frame (background fill + character(s) + getImageData), headless Chromium software raster, 3 runs x 120 frames.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage(); await pg.goto('file://' + path.join(__dirname, 'meena_v1_test.html'));
  const r = await pg.evaluate(() => { const c = (cv.width = 1080, cv.height = 1920, cv.getContext('2d')), out = {};
    const W = (M, fw) => i => Object.assign(walkSt(M, 0, fw), { ph: (i % 30) / 30 });
    const cases = { 'meena idle @3.2': [[K, i => stateFor(K, 'standBreath', 'softSmile', { t: i / 30 }), 3.2, 540]], 'meena walk in @3.2': [[K, i => Object.assign(W(K)(i), { props: propsFor('walkIn'), handN: 'pinch' }), 3.2, 540]],
      'meena walk back @3.2': [[K, W(K, -1), 3.2, 540]], 'meena place wallet @3.2': [[K, () => stateFor(K, 'placeWallet', 'softSmile'), 3.2, 420]], 'meena half-body @5.5': [[K, i => stateFor(K, 'standBreath', 'neutral', { t: i / 30 }), 5.5, 540, 2150]],
      'meena + natee @3.2': [[K, () => stateFor(K, 'placeWallet', 'softSmile'), 3.2, 360], [NT, i => Object.assign(stateFor(NT, 'standBreath', 'neutral', { t: i / 30 }), { dir: -.55, fw: -1 }), 3.2, 800]] };
    for (const [name, list] of Object.entries(cases)) { const run = i => { c.fillStyle = BG; c.fillRect(0, 0, 1080, 1920); for (const [M, f, sc, x, y] of list) M.draw(c, x, y || 1640, sc, f(i)); c.getImageData(0, 0, 1, 1); };
      for (let i = 0; i < 20; i++) run(i); const res = []; for (let k = 0; k < 3; k++) { const t0 = performance.now(), n = 120; for (let i = 0; i < n; i++) run(i); res.push(+((performance.now() - t0) / n).toFixed(2)); } out[name] = res; } return out; });
  for (const [k, v] of Object.entries(r)) console.log(k.padEnd(28), v.join(' / '), 'ms'); await b.close();
})();
