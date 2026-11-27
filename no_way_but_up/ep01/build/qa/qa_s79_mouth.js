// NWBU EP.01 s79_1: mouth vs cue check (renderAt every frame of S07 120.6–142.6 and S09 164.6–185.2). Usage (from no_way_but_up/): node ep01/build/qa/qa_s79_mouth.js <report.json>
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1200, height: 2100 } });
  await p.goto('file://' + path.resolve(__dirname, '..', 'nwbu_ep01_s79_stage1.html') + '?rs=0.5'); await p.waitForFunction('window.__ready === true', null, { timeout: 120000 }); await p.evaluate('window.__hold = true');
  const R = await p.evaluate(() => { const cues = CAPTIONS_EMB.cues.filter(c => c.scene === 7 || c.scene === 9), o = { frames: 0, openOutside: { 'นที': 0, 'มีนา': 0 }, openInsideFrames: { 'นที': 0, 'มีนา': 0 }, s09OpenFrames: 0, cues: cues.map(c => [c.id, c.speaker, c.start, c.end]), mouths: {} };
    for (const [a, z] of [[3618, 4278], [4938, 5556]]) for (let f = a; f < z; f++) { const t = f / 30; window.renderAt(t); o.frames++; const S = window.S79_STATE, act = cues.find(c => t >= c.start && t <= c.end);
      for (const [who, v] of [['นที', S.nMouth], ['มีนา', S.mMouth]]) if (v) { if (t >= 164.6) o.s09OpenFrames++; if (act && act.speaker === who && t < 164.6) { o.openInsideFrames[who]++; o.mouths[who + ':' + v] = (o.mouths[who + ':' + v] || 0) + 1; } else o.openOutside[who]++; } }
    return o; });
  fs.writeFileSync(process.argv[2], JSON.stringify(R, null, 1)); console.log(JSON.stringify({ frames: R.frames, openOutside: R.openOutside, openInsideFrames: R.openInsideFrames, s09OpenFrames: R.s09OpenFrames, mouths: R.mouths })); await b.close();
})();
