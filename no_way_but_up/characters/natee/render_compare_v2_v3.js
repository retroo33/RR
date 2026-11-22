// node render_compare_v2_v3.js out.png — v2 vs v3 side by side (stand, tiredPolite / painHold / resolute) at real size
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage(); await pg.goto('file://' + path.join(__dirname, 'natee_compare_v2_v3.html'));
  const d = await pg.evaluate(() => window.render()); fs.writeFileSync(process.argv[2] || 'natee_v3_F_compare_v2_v3.png', Buffer.from(d.split(',')[1], 'base64')); await b.close(); })();
