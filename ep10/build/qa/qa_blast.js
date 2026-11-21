// QA for the 1b ceiling-fall blast pass. node ep10/build/qa/qa_blast.js
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const HTML = path.resolve(__dirname, '../stranded_ep10_stage1.html'), FR = path.resolve(__dirname, '../frames'), errs = [];
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox'] }), R = {};
  let p = await b.newPage({ viewport: { width: 900, height: 1300 } }); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(e.stack));
  await p.goto('file://' + HTML + '?rs=1'); await p.waitForFunction('window.__ready===true', null, { timeout: 120000 }); await p.evaluate('window.__hold=true');
  R.blast = await p.evaluate(() => {
    const base = {}, tr = { J: [], D: [], N: [] }, SAFE = { x0: 60, x1: 660, y0: 150, y1: 1060 }, out = { unsafeFrames: [], mouthViolations: 0 }, cs = CAP.cues.filter(c => c.scene === 1), W1 = [...cs.map(c => [c.speaker, c.start, c.end]), ...REACT10], tol = 1 / 30 + 1e-6, nm = { J: 'แจ็ค', D: 'แดน', N: 'นิรัญ' };
    window.renderAt(11.0); for (const k of 'JDN') base[k] = CAST10[k].X;
    for (let f = Math.round(10 * 30); f <= Math.round(16 * 30); f++) { const t = f / 30; window.renderAt(t); const P = CAST10;
      for (const k of 'JDN') { const s = P[k], off = base[k] - s.X; tr[k].push([t, off]); const h = wp(s, 'head'), hs = w2s(h[0], h[1], 1), fe = w2s(s.X, s.Y, 1), r = 40 * (s.sc || 1) * camera.zoom;
        if (!(hs[0] > SAFE.x0 && hs[0] < SAFE.x1 && hs[1] > SAFE.y0 && fe[1] <= SAFE.y1 && fe[0] - r >= SAFE.x0 && fe[0] + r <= SAFE.x1)) out.unsafeFrames.push({ t: +t.toFixed(2), who: k, headX: Math.round(hs[0]), left: Math.round(fe[0] - r) });
        const ok = W1.some(([sp, a, bb]) => sp === nm[k] && t >= a - tol && t < bb + tol); if (s.mouth > .02 && !ok) out.mouthViolations++; } }
    out.push = {}; for (const k of 'JDN') { const a = tr[k], mx = a.reduce((m, x) => x[1] > m[1] ? x : m, [0, -1e9]), back = a.find(x => x[0] > mx[0] && x[1] < 1); out.push[k] = { maxPushPx: +mx[1].toFixed(1), atT: +mx[0].toFixed(2), backWithin1pxAt: back ? +back[0].toFixed(2) : null, offsetAt14_5: +a.find(x => x[0] >= 14.5)[1].toFixed(2) }; }
    return out; });
  for (const t of [11.4, 11.7, 12.2, 13.0, 14.5]) { const u = await p.evaluate(t => { window.renderAt(t); return document.getElementById('cv').toDataURL('image/png'); }, t); fs.writeFileSync(path.join(FR, 'blast_' + t.toFixed(2).padStart(5, '0') + '.png'), Buffer.from(u.split(',')[1], 'base64')); }
  await p.close(); p = await b.newPage({ viewport: { width: 900, height: 1300 } }); p.on('console', m => { if (m.type() === 'error') errs.push('pb:' + m.text()); }); p.on('pageerror', e => errs.push('pb:' + e.stack));
  await p.goto('file://' + HTML + '?rs=1'); await p.waitForFunction('window.__ready===true', null, { timeout: 120000 });
  R.play = await p.evaluate(async () => { seek(10); started = true; await play(); await new Promise(r => setTimeout(r, 6200)); const c = clock(); pause(); return { from10_clockAfter6_2s: +c.toFixed(2) }; });
  R.seeks = []; for (const x of [11.6, 12.5, 14]) R.seeks.push(await p.evaluate(async x => { seek(x); started = true; await play(); await new Promise(r => setTimeout(r, 2500)); const c = clock(); pause(); return { seekTo: x, clockAfter2_5s: +c.toFixed(2) }; }, x));
  R.consoleErrors = errs; fs.writeFileSync(path.join(__dirname, 'qa_blast_report.json'), JSON.stringify(R, null, 1)); console.log(JSON.stringify(R, null, 1)); await b.close();
})();
