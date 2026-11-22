// node bench.js [natee.js|natee_v2.js]  — ms per Natee draw (headless Chromium, software raster; relative numbers matter)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const mod = process.argv[2] || 'natee.js'; const b = await chromium.launch(); const pg = await b.newPage();
  await pg.setContent('<canvas id=c width=1080 height=1920></canvas>'); await pg.addScriptTag({ path: path.join(__dirname, mod) });
  const r = await pg.evaluate(() => { const N = window.NATEE6B || window.NATEE6 || window.NATEE5H || window.NATEE5G || window.NATEE5F || window.NATEE5E || window.NATEE5D || window.NATEE5C || window.NATEE5B || window.NATEE5 || window.NATEE4 || window.NATEE3 || window.NATEE, c = document.getElementById('c').getContext('2d'); const out = {};
    for (const [name, sc] of [['stand', 2.6], ['walkPass', 2.6], ['stand-far', 1.2], ['stand', 3.2]]) { const st = N.POSE[name === 'stand-far' ? 'stand' : name](0); st.E = 'happy';
      for (let i = 0; i < 20; i++) N.draw(c, 540, 1700, sc, st); const t0 = performance.now(); const n = 200; for (let i = 0; i < n; i++) { st.t = i / 30; N.draw(c, 540, 1700, sc, st); c.getImageData(0, 0, 1, 1); } out[name + '@' + sc] = +((performance.now() - t0) / n).toFixed(2); } return out; });
  console.log(mod, JSON.stringify(r)); await b.close();
})();
