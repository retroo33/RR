// Clip check: every 2 s over the 46 s scene (320-366 s), render with the shot's clip rects ON and OFF (S08E2_STATE.noclip) and count differing pixels.
// A difference = a clip rect is cutting something drawn by the shot (character or prop). Intended clips (mirror glass, door occlusion) are listed by shot.
// Usage (from no_way_but_up/): NODE_PATH=$(npm root -g) node ep02/s08/qa/check_clip.js [step=2] [rs=1]
const { chromium } = require('playwright'); const path = require('path');
const PAGE = path.resolve(__dirname, '..', 'build', 'nwbu_ep02_s08_test1.html'); const step = +(process.argv[2] || 2), rs = +(process.argv[3] || 1);
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: 1200, height: 2100 } });
  await p.goto('file://' + PAGE + '?rs=' + rs); await p.waitForFunction('window.__ready === true', null, { timeout: 120000 }); await p.evaluate('window.__hold = true');
  const ts = []; for (let t = 320; t < 366; t += step) ts.push(t); ts.push(365.9);
  const R = await p.evaluate(ts => { const cv = document.getElementById('cv'), c = cv.getContext('2d'), S = window.S08E2_STATE, out = [];
    for (const t of ts) { S.noclip = false; window.renderAt(t); const a = c.getImageData(0, 0, cv.width, cv.height).data, shot = S.shot; S.noclip = true; window.renderAt(t); const d = c.getImageData(0, 0, cv.width, cv.height).data; S.noclip = false;
      let n = 0, x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - d[i]) + Math.abs(a[i + 1] - d[i + 1]) + Math.abs(a[i + 2] - d[i + 2]) > 24) { n++; const q = i >> 2, x = q % cv.width, y = (q / cv.width) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      out.push({ t, shot, n, bbox: n ? [x0, y0, x1, y1] : null }); }
    return out; }, ts);
  for (const r of R) console.log(r.t.toFixed(1).padStart(5), String(r.shot).padEnd(5), r.n ? 'CLIP-DIFF ' + r.n + ' px bbox ' + r.bbox : 'ok');
  await b.close();
})();
