// node regress_v6b.js  -> pixel diff between natee_v6b.js and natee_v7.js for UNROTATED v6b states (must be 0: v7 keeps the v6b look) + draw timing
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage(); await pg.setContent('<canvas id=a width=700 height=700></canvas><canvas id=b width=700 height=700></canvas>');
  for (const f of ['../natee/natee_v6b.js', '../natee_v7/natee_v7.js']) await pg.addScriptTag({ path: path.join(__dirname, '..', f) });
  const r = await pg.evaluate(() => { const A = NATEE6B, B = NATEE7, ca = document.getElementById('a').getContext('2d'), cb = document.getElementById('b').getContext('2d'), out = {};
    const cases = [['standStill', {}], ['sitChair', {}], ['walkPass', {}], ['coffee', {}], ['sipCup', {}], ['lookDown', {}], ['sideTurn', {}], ['sitFloor', {}], ['armRaise', {}]];
    for (const [n, extra] of cases) for (const E of ['neutral', 'shock', 'teary', 'exhausted']) { const mk = () => Object.assign(A.POSE[n](.4), { E, hair: 'A', handN: (A.HANDS[n] || ['relax'])[0], handF: (A.HANDS[n] || ['relax', 'relax'])[1] });
      for (const c of [ca, cb]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 700, 700); c.fillStyle = '#b9c6d3'; c.fillRect(0, 0, 700, 700); }
      A.draw(ca, 350, 640, 1.6, mk()); B.draw(cb, 350, 640, 1.6, mk()); const da = ca.getImageData(0, 0, 700, 700).data, db = cb.getImageData(0, 0, 700, 700).data; let d = 0; for (let i = 0; i < da.length; i++) if (da[i] !== db[i]) d++; out[n + '/' + E] = d; }
    const st = B.POSE.walkPass(0); st.E = 'happy'; const c = cb; for (let i = 0; i < 20; i++) B.draw(c, 540, 1700, 2.6, st); const t0 = performance.now(); for (let i = 0; i < 100; i++) { st.t = i / 30; B.draw(c, 540, 1700, 2.6, st); c.getImageData(0, 0, 1, 1); } out.msPerDraw_walk = +((performance.now() - t0) / 100).toFixed(2); return out; });
  const bad = Object.entries(r).filter(([k, v]) => k.indexOf('/') > 0 && v); console.log(bad.length ? 'DIFF: ' + JSON.stringify(bad) : 'v6b == v7: 0 differing channel values in ' + Object.keys(r).filter(k => k.indexOf('/') > 0).length + ' states', '| ms/draw walk @2.6 =', r.msPerDraw_walk); await b.close();
})();
