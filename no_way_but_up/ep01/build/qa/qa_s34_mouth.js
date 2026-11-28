// NWBU EP.01 s34_1: mouth vs cue check + cut/shot numbers (renderAt every frame 40.0–77.6). Usage (from no_way_but_up/): node ep01/build/qa/qa_s34_mouth.js <report.json>
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1200, height: 2100 } });
  await p.goto('file://' + path.resolve(__dirname, '..', 'nwbu_ep01_s34_stage1.html') + '?rs=0.5'); await p.waitForFunction('window.__ready === true', null, { timeout: 120000 }); await p.evaluate('window.__hold = true');
  const R = await p.evaluate(() => { const cues = CAPTIONS_EMB.cues.filter(c => c.scene === 3 || c.scene === 4), o = { frames: 0, openOutside: { 'นที': 0, 'ภาคิน': 0 }, openInsideFrames: { 'นที': 0, 'ภาคิน': 0 }, cues: cues.map(c => [c.id, c.speaker, c.start, c.end]), mouths: {} };
    for (let f = 1200; f < 2328; f++) { const t = f / 30; window.renderAt(t); o.frames++; const S = window.S34_STATE, act = cues.find(c => t >= c.start && t <= c.end);
      for (const [k, v] of [['นที', S.nMouth], ['ภาคิน', S.pMouth]]) { if (v) { if (act && act.speaker === k) { o.openInsideFrames[k]++; o.mouths[v] = (o.mouths[v] || 0) + 1; } else o.openOutside[k]++; } } }
    return o; });
  fs.writeFileSync(process.argv[2], JSON.stringify(R, null, 1)); console.log(JSON.stringify({ frames: R.frames, openOutside: R.openOutside, openInsideFrames: R.openInsideFrames, mouths: R.mouths })); await b.close();
})();
