/* MEENA v2 - OPTION: breathing +60% (NOT default, NOT used unless approved). Load AFTER meena_v2.js; adds poses to MEENA2.POSE (and MEENA, same object).
   breath 3.52 vs default 2.2 -> shoulder joint travel 4.58 -> 7.33 units (x1.60; 14.7 -> 23.5 px at scale 3.2). */
(function (root) {
  'use strict';
  const M = root.MEENA2, ST = { hNr: [-3, 96], hFr: [3, 96], fN: [-7, -10], fF: [8, -10] };
  Object.assign(M.POSE, {
    standBreath60:   t => Object.assign({ t, dir: .55, breath: 3.52 }, ST),
    standBreath60Ex: t => Object.assign({ t: -.683, dir: .55, breath: 3.52 }, ST),
    standBreath60In: t => Object.assign({ t: .683, dir: .55, breath: 3.52 }, ST)
  });
  for (const k of ['standBreath60', 'standBreath60Ex', 'standBreath60In']) M.HANDS[k] = ['relax', 'relax'];
})(typeof window !== 'undefined' ? window : globalThis);
