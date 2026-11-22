// node measure.js natee_v4_dbg.js natee_v5.js ...  — proportion table in REAL pixels (stand, neutral, scale 3.2, transparent canvas, silhouette alpha>40)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const out = {};
  for (const f of process.argv.slice(2)) {
    const pg = await b.newPage(); if (process.env.HS) await pg.addInitScript(h => { window.__HS = h; }, +process.env.HS); await pg.setContent('<canvas id=c width=1080 height=1920></canvas>'); await pg.addScriptTag({ path: path.resolve(f) });
    out[path.basename(f)] = await pg.evaluate(() => {
      const N = window.NATEE6B || window.NATEE6 || window.NATEE5H || window.NATEE5G || window.NATEE5F || window.NATEE5E || window.NATEE5D || window.NATEE5C || window.NATEE5B || window.NATEE5 || window.NATEE4, c = document.getElementById('c').getContext('2d', { willReadFrequently: true }), SC = 3.2, X = 540, Y = 1640, res = {};
      const render = skip => { const st = N.POSE.stand(.4); st.E = 'neutral'; st.hair = 'A'; st.dbgSkip = skip; if (window.__HS) st.headScale = window.__HS; c.clearRect(0, 0, 1080, 1920); const s = N.draw(c, X, Y, SC, st); return { img: c.getImageData(0, 0, 1080, 1920).data, s }; };
      const row = (img, y) => { let a = -1, z = -1; y = Math.round(y); for (let x = 0; x < 1080; x++) if (img[(y * 1080 + x) * 4 + 3] > 40) { if (a < 0) a = x; z = x; } return a < 0 ? [0, 0, 0] : [a, z, z - a + 1]; };
      const topY = img => { for (let y = 0; y < 1920; y++) if (row(img, y)[2] > 0) return y; };
      const botY = img => { for (let y = 1919; y >= 0; y--) if (row(img, y)[2] > 0) return y; };
      const P = (p) => [X + p[0] * SC, Y + p[1] * SC];
      const body = render(['legF', 'legN', 'armF', 'armN']), s = body.s;
      const hc = P(s.head), neck = P(s.neck), hipp = P(s.hip), sN = P(s.shN), sF = P(s.shF), eN = P(s.elN), wN = P(s.wrN);
      res.headW = row(body.img, hc[1] - 3)[2];
      const chinY = hc[1] + (32.1 + (N.VERSION === '5f' ? 2.47 : 0)) * SC; res.chinY = Math.round(chinY);
      res.chestW = row(body.img, sN[1] + 30 * SC)[2]; res.waistW = row(body.img, hipp[1] - 12 * SC)[2];
      const arms = render(['legF', 'legN', 'body']), a2 = render(['legF', 'legN', 'body', 'armF']), a3 = render(['legF', 'legN', 'body', 'armN']);
      const all = render(['legF', 'legN']);
      let sp = 0; for (let y = Math.round(Math.min(sN[1], sF[1]) - 16 * SC); y < Math.min(sN[1], sF[1]) + 28 * SC; y++) sp = Math.max(sp, row(all.img, y)[2]); res.shoulderSpan = sp;
      res.sleeveTopAboveChin = Math.round(chinY - topY(arms.img)); res.shoulderJointBelowChin = Math.round(sN[1] - chinY);
      const ang = (a, b) => Math.atan2(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      const uaMid = [(sN[0] + eN[0]) / 2, (sN[1] + eN[1]) / 2]; res.upperArmN = Math.round(row(a2.img, uaMid[1])[2] * Math.cos(ang(sN, eN)));
      const faP = [eN[0] + (wN[0] - eN[0]) * .8, eN[1] + (wN[1] - eN[1]) * .8]; res.forearmN = Math.round(row(a2.img, faP[1])[2] * Math.cos(ang(eN, wN)));
      const handTop = wN[1]; let hw = 0, hb = botY(a2.img); for (let y = Math.round(handTop); y <= hb; y++) hw = Math.max(hw, row(a2.img, y)[2]); res.handW = hw; res.handLen = Math.round(hb - handTop);
      const sNear = row(a2.img, sN[1])[2]; res.sleeveAtShoulderN = sNear;
      res.shoulderJointGap = Math.round(Math.abs(sN[0] - sF[0]));
      res.silhouetteTop = Math.round(topY(all.img)); return res; });
    await pg.close();
  }
  console.log(JSON.stringify(out, null, 1)); await b.close();
})();
