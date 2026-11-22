// node verify_pakin_default.js — the default module (global PAKIN, default walk params) must reproduce the APPROVED v2 images pixel for pixel.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage(); await pg.goto('file://' + path.join(__dirname, 'pakin_v2_test.html'));
  const r = await pg.evaluate(async (approved) => {
    const img = await new Promise(res => { const i = new Image(); i.onload = () => res(i); i.src = approved; });
    const W = img.width, H = img.height, a = document.createElement('canvas'); a.width = W; a.height = H; const ac = a.getContext('2d'); ac.drawImage(img, 0, 0); const A = ac.getImageData(0, 0, W, H).data;
    // re-render the pose sheet with the DEFAULT module and default walk params (no armSwing/armLift/lift passed)
    // PAKIN is the same object as PAKIN2 (checked below), so the sheet already draws with the default module
    window.walkSt = (k, ex) => Object.assign({ t: .4, walk: 1, ph: k / 8, lean: .02, dir: .6, E: 'neutral', hair: 'A', props: {}, handN: 'relax', handF: 'relax' }, ex || {});
    POSES.forEach(p => { if (p[0][0] === 'w') { const k = +p[0].slice(1); p[2] = () => window.walkSt(k); } });
    sheetPoses(); const B = cv.getContext('2d').getImageData(0, 0, W, H).data;
    const cw = 300, ch = 560, cols = 7, per = {};
    POSES.forEach(([n], i) => { const x0 = (i % cols) * cw, y0 = 36 + Math.floor(i / cols) * ch; let d = 0; for (let y = y0; y < y0 + ch; y++) for (let x = x0; x < x0 + cw; x++) { const j = (y * W + x) * 4; if (A[j] !== B[j] || A[j + 1] !== B[j + 1] || A[j + 2] !== B[j + 2]) d++; } per[n] = d; });
    return { same: PAKIN === PAKIN2, version: PAKIN.VERSION, locked: PAKIN.LOCKED, size: [W, H, cv.width, cv.height], per };
  }, 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'png_v2/pakin_v2_A_pose_contact_sheet.png')).toString('base64'));
  console.log(JSON.stringify(r)); await b.close();
})();
