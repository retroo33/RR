/* NATEE v7 - pose library + blending + anchor helpers (companion of natee_v7.js; global NATEE7P).
   A pose is a plain dict of numbers / [x,y] arrays so any two poses can be blended with blend(a,b,k) (smooth, no pops).
   Axes: all targets are SCREEN axes (+x right, +y down), in character units (height ~325), independent of body rotation:
     hNs/hFs = hand target relative to its SHOULDER      fNw/fFw = ankle target relative to the HIP
   Mirror: pose(name, {fw:-1}) flips a right-facing pose to face left.  Lying poses take {side:+1|-1} = head on the right | left.
   Usage:  const st = P.pose('kneel', {t});  st.E = 'exhausted';  NATEE7.draw(ctx, x, y, sc, st);                                  */
(function (root) {
  'use strict';
  const N = () => root.NATEE7, lerp = (a, b, k) => a + (b - a) * k, ss = u => u * u * (3 - 2 * u), PI = Math.PI;
  const V = (x, y) => [x, y];
  const NUM = ['blink', 'shAN', 'elAN', 'wrAN', 'shAF', 'elAF', 'wrAF', 'rot', 'lean', 'hipH', 'headTilt', 'headFwd', 'headDrop', 'dir', 'front', 'prof', 'hprof'];
  const VEC = ['headW', 'fNw', 'fFw', 'hNs', 'hFs', 'hNw', 'hFw', 'elbowPrefN', 'elbowPrefF', 'kneePrefN', 'kneePrefF', 'look'];

  /* default = relaxed stand, facing right */
  function base() {
    return { fw: 1, rot: 0, lean: 0, hipH: 163, headTilt: 0, headFwd: 0, headDrop: 0, dir: .55, front: 0, prof: 0, hprof: 0, view: 'front',
      fNw: V(-8, 153), fFw: V(9, 153), faN: 0, faF: 0, hNs: V(-4, 98), hFs: V(3, 98), elbowPrefN: V(-.2, 1), elbowPrefF: V(.2, 1), kneePrefN: V(1, -.3), kneePrefF: V(1, -.3),
      handN: 'relax', handF: 'relax', E: 'neutral' };
  }
  /* FK arm values (deg, screen axes, 0 = down, +90 = toward +x): shA upper arm, elA elbow bend (+ = forearm swings toward +x), wrA wrist bend.
     Natural hang (rule): elbow bent >= 8-15 deg and the hand droops a little with gravity. hang(side, fw) returns the 3 values for one arm. */
  const hang = (sd, fw) => { const o = sd === 'N' ? -1 : 1, f = fw || 1; return { ['shA' + sd]: -f * o * 8, ['elA' + sd]: f * o * 7, ['wrA' + sd]: -f * o * 3 }; };
  const FKK = ['shAN', 'elAN', 'wrAN', 'shAF', 'elAF', 'wrAF'];
  const floorY = (hipH, lift) => hipH - (lift === undefined ? 10 : lift);   // ankle y relative to the hip when the ankle is `lift` above the floor

  const POSES = {
    stand: o => Object.assign(base(), hang('N'), hang('F')),
    /* walk-ish stagger (slow / swaying) : use N.POSE.walk* from the engine for cycles; this is the static "unsteady" stand */
    sway: o => Object.assign(base(), { lean: .06, hipH: 158, headTilt: .05, headDrop: 3, hNs: V(8, 96), hFs: V(-10, 94), fNw: V(-14, 148), fFw: V(18, 148), E: 'exhausted' }),

    /* seated on the office chair, leaning forward (hipH = chair.hipH) */
    sitChair: o => Object.assign(base(), { sit: 1, hipH: o.hipH || 80, lean: .16, headTilt: .05, headDrop: 2, dir: .5, fNw: V(58, (o.hipH || 80) - 10), fFw: V(76, (o.hipH || 80) - 10), shAN: 6, elAN: 45, wrAN: -15, shAF: 2, elAF: 40, wrAF: -10, E: 'exhausted' }),

    /* back view (view:'back', symmetric torso, dir 0). Geometry is front/back-symmetric poses only; forward lean is not available from behind */
    standBack: o => Object.assign(base(), { view: 'back', front: 1, dir: 0, fNw: V(-21, 153.5), fFw: V(20, 153.5), kneePrefN: V(0, -1), kneePrefF: V(0, -1) }, hang('N'), hang('F')),
    walkBack: o => { const k = o.k || 0, q = k ? 1 : 0; return Object.assign(POSES.standBack(o), { hipH: 160, fNw: V(-21, 153 - 9 * q), fFw: V(20, 153 - 9 * (1 - q)), shAN: 8 + (q ? 7 : -6), elAN: -7 - (q ? 4 : 0), wrAN: 3, shAF: -8 + (q ? 6 : -7), elAF: 7 + (q ? 0 : 4), wrAF: -3, lean: .0 }); },
    slumpBack: o => Object.assign(POSES.standBack(o), { headW: V(0, -33), headDrop: 0, hipH: 158, shAN: 8, elAN: -9, wrAN: 4, shAF: -8, elAF: 9, wrAF: -4, fNw: V(-21, 148), fFw: V(20, 148), E: 'exhausted' }),
    armOutBack: o => Object.assign(POSES.standBack(o), { shAN: -100, elAN: -30, wrAN: 0, handN: 'grip' }),

    /* hold on to something (hand target set by holdAt / default = a point in front at chest height) */
    grab: o => Object.assign(base(), { lean: .10 + .2 * (o.k || 0), hipH: 158 - 36 * (o.k || 0), headTilt: .05, headDrop: 2, dir: 1, prof: 1, hprof: 1,
      shAN: 35 + 15 * (o.k || 0), elAN: 55, wrAN: 30, shAF: 6, elAF: 25, wrAF: -10, fNw: V(-12, floorY(158 - 36 * (o.k || 0))), fFw: V(10, floorY(158 - 36 * (o.k || 0))), handN: 'grip', handF: 'relax', E: 'exhausted' }),

    /* both knees on the floor, shins behind, body slumped */
    kneel: o => Object.assign(base(), { lean: .14, hipH: 94, headTilt: .22, headDrop: 5, headFwd: 2, dir: 1, prof: 1, hprof: 1, shAN: 8, elAN: 14, wrAN: -8, shAF: 22, elAF: 22, wrAF: -10, fNw: V(-72, 78), fFw: V(-92, 78), faN: PI - .1, faF: PI - .1, kneePrefN: V(1, .1), kneePrefF: V(1, .1), E: 'exhausted' }),

    /* faint / collapse in pure profile (fw=1, dir 1), ends in lieSide(side -1). o.k = 0..1 progress along the 8 keys (use faintEase(u) for gravity timing). Falls AWAY from the facing direction (head ends on the left). */
    fall: o => faintAt(o.k === undefined ? .5 : o.k),

    /* lying on the side (belly toward camera), head on the floor, knees drawn up. side=+1: head on the right */
    lieSide: o => { const sd = o.side || 1, top = V(-sd * 11, -40), bot = V(sd * 150, 48), nTop = sd > 0;   // N shoulder is the upper one when the head is on the right
      return Object.assign(base(), { rot: sd * PI / 2, hipH: 56, front: 1, prof: 0, hprof: 1, dir: -sd, headFwd: sd * 18, headTilt: sd * .12, lean: 0,
      fNw: V(-sd * 100, 40), fFw: V(-sd * 90, 44), faN: PI / 2, faF: PI / 2, kneePrefN: V(0, -1), kneePrefF: V(0, -1),
      hNw: nTop ? top : bot, hFw: nTop ? bot : top, elbowPrefN: V(0, -1), elbowPrefF: V(0, -1), handN: 'relax', handF: 'relax', E: 'exhausted' }); },

    /* hospital bed: supine, head on the pillow (side=-1: head on the left). recline = 0 flat .. 1 sitting-up (back section raised) */
    lieBed: o => { const sd = o.side || -1, rc = o.recline || 0; return Object.assign(base(), { rot: sd * lerp(PI / 2 - .1, PI / 2 - .95, rc), hipH: 30, dir: .95 * -sd * 0 + .95, front: 0, headTilt: -sd * -.1, lean: 0,
      fNw: V(-sd * 146, 28), fFw: V(-sd * 138, 20), kneePrefN: V(0, -1), kneePrefF: V(0, -1), hNw: V(-sd * 4, 2), hFw: V(-sd * 10, -34), elbowPrefN: V(0, 1), elbowPrefF: V(0, -1), handN: 'relax', handF: 'relax', E: 'exhausted' }); },

    /* sit on the floor, back against a wall on the LEFT, knees up (fw=1) */
    sitWall: o => Object.assign(base(), { hipH: 22, lean: -.02, sit: 1, dir: .5, headTilt: .04, hNw: V(48, -70), hFw: V(70, -78), fNw: V(66, 10), fFw: V(82, 10), faN: 0, faF: 0, kneePrefN: V(.4, -1), kneePrefF: V(.4, -1), elbowPrefN: V(0, 1), elbowPrefF: V(0, 1), E: 'exhausted' }),

    /* head down in the arms (arms crossed on top of the knees) */
    hugFace: o => Object.assign(POSES.sitWall(o), { lean: .55, headW: V(16, -6), headTilt: 1.9, shAN: 75, elAN: 85, wrAN: 25, shAF: 85, elAF: 70, wrAF: 20, handN: 'grip', handF: 'grip', E: 'exhausted' }),
    /* arms crossed on the knees, head resting sideways on them (face visible, crying) */
    hugRest: o => Object.assign(POSES.sitWall(o), { lean: .45, headW: V(30, -18), headTilt: 1.4, hNw: V(96, -104), hFw: V(110, -96), elbowPrefN: V(0, 1), elbowPrefF: V(0, 1), handN: 'grip', handF: 'grip', E: 'cry' }),

    /* head back against the wall, crying up at the ceiling */
    sitWallCry: o => Object.assign(POSES.sitWall(o), { lean: -.03, headTilt: -.16, headFwd: -3, headDrop: 2, dir: .6, look: V(0, -.8), E: 'cry' })
  };

  /* ---- faint keys (profile). Arms hang by gravity (FK, slight elbow bend, wrist droop); head/arms lag behind the body (they land last, no bounce) ---- */
  const FA = (sN, eN, wN, sF, eF, wF) => ({ shAN: sN, elAN: eN, wrAN: wN, shAF: sF, elAF: eF, wrAF: wF });
  const fk = (o, kk) => Object.assign(base(), { dir: 1, prof: 1, hprof: 1, handN: 'relax', handF: 'relax', E: 'exhausted', kneePrefN: V(.3, -1), kneePrefF: V(.3, -1) }, o, kk);
  function faintKeys() {
    const L = POSES.lieSide({ side: -1 }); L.blink = 1; L.pose = 'lieSide';
    return [
      fk({ lean: .10, hipH: 156, headTilt: .05, fNw: V(-10, 146), fFw: V(8, 146), blink: 0, handN: 'grip' }, FA(40, 50, 25, 4, 12, -5)),
      fk({ lean: .22, hipH: 134, headTilt: .15, headDrop: 3, fNw: V(-12, 124), fFw: V(8, 124), blink: .3, handN: 'grip' }, FA(30, 40, 20, 6, 14, -6)),
      fk({ lean: .32, hipH: 96, headTilt: .3, headDrop: 7, fNw: V(-30, 86), fFw: V(-8, 86), kneePrefN: V(1, .2), kneePrefF: V(1, .2), blink: .6 }, FA(14, 20, -8, 18, 22, -8)),
      fk({ lean: .35, hipH: 54, rot: -.25, headTilt: .35, headDrop: 8, fNw: V(30, 44), fFw: V(46, 42), blink: 1 }, FA(8, 15, -8, 14, 15, -8)),
      fk({ lean: .30, hipH: 42, rot: -.7, headTilt: .3, headDrop: 8, dir: 1, prof: .75, front: .15, fNw: V(52, 34), fFw: V(64, 32), blink: 1 }, FA(30, 12, -8, 45, 12, -8)),
      fk({ lean: .1, hipH: 46, rot: -1.15, headTilt: .2, headFwd: -4, headDrop: 6, dir: 1, prof: .4, front: .5, fNw: V(86, 40), fFw: V(78, 44), blink: 1 }, FA(58, 10, -8, 68, 10, -8)),
      fk({ lean: 0, hipH: 54, rot: -1.5, headTilt: -.1, headFwd: -9, headDrop: 2, dir: 1, prof: .12, front: .85, fNw: V(100, 42), fFw: V(90, 46), blink: 1 }, FA(76, 8, -8, 84, 8, -8)),
      L
    ];
  }
  let FKEYS = null;
  const HEADK = ['headTilt', 'headFwd', 'headDrop', 'headW', 'shAN', 'elAN', 'wrAN', 'shAF', 'elAF', 'wrAF'];
  /* p in 0..1 along the keys (0 = holding the cooler, 1 = lying on the side). Head and arms follow `lag` later than the body: they hit the floor last. */
  function faintAt(pp, lag) {
    FKEYS = FKEYS || faintKeys(); const n = FKEYS.length - 1, at = q => { q = Math.max(0, Math.min(1, q)) * n; const i = Math.min(n - 1, Math.floor(q)); return blend(FKEYS[i], FKEYS[i + 1], q - i, true); };   // linear inside a segment: the body keeps moving through the keys (no stop-start)
    const st = at(pp), lg = at(pp - (lag === undefined ? .12 : lag)); for (const k of HEADK) if (lg[k] !== undefined) st[k] = lg[k];
    st.t = 0; st.hair = 'A'; return st;
  }
  const faintEase = u => { u = Math.max(0, Math.min(1, u)); return u * u * 0.45 + u * u * u * u * 0.55; };   // slow start, fast near the floor (gravity)

  /* supine fall in PURE SIDE view (no twist to the camera): knees fold -> hips land first -> torso leans back (rot -> -90deg, head left, face up) -> lies on the back, near leg knee bent, near arm resting on the floor. */
  function faintBackKeys() {
    const nr = (a, b, c) => ({ kneePrefN: V(.3, -1), kneePrefF: V(.3, -1) });
    return [
      fk({ lean: .10, hipH: 156, headTilt: .05, fNw: V(-10, 146), fFw: V(8, 146), blink: 0, handN: 'grip' }, FA(40, 50, 25, 4, 12, -5)),
      fk({ lean: .20, hipH: 130, headTilt: .12, headDrop: 2, fNw: V(-12, 120), fFw: V(8, 120), kneePrefN: V(1, .2), kneePrefF: V(1, .2), blink: .3, handN: 'grip' }, FA(30, 40, 20, 6, 14, -6)),
      fk({ lean: .26, hipH: 92, headTilt: .22, headDrop: 5, fNw: V(-26, 82), fFw: V(-6, 82), kneePrefN: V(1, .2), kneePrefF: V(1, .2), blink: .6 }, FA(14, 20, -8, 18, 22, -8)),
      fk({ lean: .20, hipH: 38, rot: -.12, headTilt: .15, headDrop: 4, fNw: V(52, 28), fFw: V(66, 28), kneePrefN: V(0, -1), kneePrefF: V(0, -1), blink: 1 }, FA(10, 15, -8, 14, 15, -8)),
      fk({ lean: .10, hipH: 28, rot: -.55, headTilt: .05, headDrop: 2, fNw: V(70, 20), fFw: V(100, 20), kneePrefN: V(0, -1), kneePrefF: V(0, -1), blink: 1 }, FA(14, 12, -8, 24, 10, -8)),
      fk({ lean: .04, hipH: 23, rot: -1.05, headTilt: -.02, headDrop: 1, fNw: V(78, 15), fFw: V(125, 15), kneePrefN: V(0, -1), kneePrefF: V(0, -1), blink: 1 }, FA(38, 10, 0, 44, 10, -4)),
      fk({ lean: 0, hipH: 20, rot: -1.45, headTilt: -.12, fNw: V(82, 12), fFw: V(140, 12), kneePrefN: V(0, -1), kneePrefF: V(0, -1), blink: 1 }, FA(56, 12, 4, 66, 8, 0)),
      fk({ lean: 0, hipH: 19, rot: -PI / 2, headTilt: -.14, fNw: V(84, 10), fFw: V(150, 10), faN: -1.1, faF: -1.2, kneePrefN: V(0, -1), kneePrefF: V(0, -1), blink: 1 }, FA(64, 16, 6, 86, 6, 0))
    ];
  }
  let BKEYS = null;
  function faintBackAt(pp, lag) {
    BKEYS = BKEYS || faintBackKeys(); const n = BKEYS.length - 1, at = q => { q = Math.max(0, Math.min(1, q)) * n; const i = Math.min(n - 1, Math.floor(q)); return blend(BKEYS[i], BKEYS[i + 1], q - i, true); };
    const st = at(pp), lg = at(pp - (lag === undefined ? .12 : lag)); for (const k of HEADK) if (lg[k] !== undefined) st[k] = lg[k];
    st.t = 0; st.hair = 'A'; return st;
  }

  function mirror(st) {
    st.fw = -1; st.dir = -st.dir; st.rot = -st.rot; for (const k of FKK) if (st[k] !== undefined) st[k] = -st[k];
    for (const k of VEC) if (st[k]) st[k] = [-st[k][0], st[k][1]];
    st.faN = st.faN ? Math.PI - st.faN : 0; st.faF = st.faF ? Math.PI - st.faF : 0;
    return st;
  }
  function pose(name, o) {
    o = o || {}; const f = POSES[name]; if (!f) throw new Error('unknown pose ' + name);
    const st = f(o); st.t = o.t || 0; st.hair = 'A'; st.pose = name;
    if (o.fw === -1) mirror(st);
    return st;
  }
  /* blend two pose dicts: numbers & vectors lerp, hands/E switch at k>.5 (E accepts a mixed expression via exprMix) */
  /* FK angles of an IK pose: read them off the solved rig (so IK and FK poses blend without a pop) */
  function toFK(st, sd) {
    const X = N(), s = X.rig(st), sh = s['sh' + sd], el = s['el' + sd], wr = s['wr' + sd], ang = (p, q) => { const d = X.rotv([q[0] - p[0], q[1] - p[1]], s.rot || 0); return Math.atan2(d[0], d[1]) * 180 / PI; };
    const a1 = ang(sh, el), a2 = ang(el, wr), wrap = v => { while (v > 180) v -= 360; while (v < -180) v += 360; return v; };
    return { ['shA' + sd]: a1, ['elA' + sd]: wrap(a2 - a1), ['wrA' + sd]: st['wrA' + sd] || 0 };
  }
  function blend(a, b, k, lin) {
    for (const sd of ['N', 'F']) { const ha = a['shA' + sd] !== undefined, hb = b['shA' + sd] !== undefined; if (ha !== hb) { if (ha) b = Object.assign({}, b, toFK(b, sd)); else a = Object.assign({}, a, toFK(a, sd)); } }
    const e = lin ? Math.max(0, Math.min(1, k)) : ss(Math.max(0, Math.min(1, k))), o = Object.assign({}, k < .5 ? a : b);
    for (const key of NUM.concat(['pitch', 'faN', 'faF'])) if (a[key] !== undefined && b[key] !== undefined) o[key] = lerp(a[key], b[key], e);
    for (const key of VEC) if (a[key] && b[key]) o[key] = [lerp(a[key][0], b[key][0], e), lerp(a[key][1], b[key][1], e)];
    if (a.E !== b.E && N()) { const X = N(); const ea = typeof a.E === 'string' ? X.EXPR[a.E] : a.E, eb = typeof b.E === 'string' ? X.EXPR[b.E] : b.E; o.E = X.exprMix(ea || X.EXPR.neutral, eb || X.EXPR.neutral, e); }
    o.t = lerp(a.t || 0, b.t || 0, k); o.sit = e > .5 ? b.sit : a.sit; o.fw = b.fw;
    return o;
  }
  /* keyframe sequence: frames=[[time,state],...] -> state at time t (blend between neighbours) */
  function seq(frames, t) {
    if (t <= frames[0][0]) return Object.assign({}, frames[0][1]); const L = frames[frames.length - 1]; if (t >= L[0]) return Object.assign({}, L[1]);
    for (let i = 1; i < frames.length; i++) if (t <= frames[i][0]) { const a = frames[i - 1], b = frames[i]; return blend(a[1], b[1], (t - a[0]) / (b[0] - a[0])); }
  }

  /* ---------- anchors ---------- */
  /* put the hand of `side` ('N'|'F') on a screen point (wx,wy) for a character placed at (x,y,sc). Returns {ok, err}: err>0 = beyond arm reach (hand stops short). */
  function holdAt(st, x, y, sc, side, wx, wy) {
    const X = N(), s = X.rig(st), sh = s['sh' + side], shW = X.toWorld(s, sh, x, y, sc);
    const v = [(wx - shW[0]) / sc, (wy - shW[1]) / sc]; st['h' + side + 's'] = v; delete st['h' + side + 'w']; delete st['shA' + side]; delete st['elA' + side];   // IK for held hands (wrA, if set, still bends the hand)
    const r = X.rig(st), err = r['reachErr' + side]; return { ok: err <= .01, err, shoulder: shW };
  }
  /* hold the hand on a world point with weight w (0..1): IK solves the hand, result is converted to FK angles and mixed, so FK poses keep their elbow/wrist feel */
  function holdBlend(st, x, y, sc, side, wx, wy, w) {
    const a = JSON.parse(JSON.stringify(st)), r = holdAt(a, x, y, sc, side, wx, wy);
    if (st['shA' + side] !== undefined) { const f = toFK(a, side); for (const k of ['shA' + side, 'elA' + side]) st[k] = lerp(st[k], f[k], w); }
    else { const h = 'h' + side + 's', o = st[h] || a[h]; st[h] = [lerp(o[0], a[h][0], w), lerp(o[1], a[h][1], w)]; }
    return r;
  }
  /* hip height (character units) so the pelvis rests on a seat whose top is `seatTop` units above the floor */
  const hipOnSeat = seatTop => seatTop + 6;

  root.NATEE7P = { holdBlend, faintAt, faintBackAt, faintEase, hang, toFK, POSES, pose, blend, seq, mirror, base, holdAt, hipOnSeat, floorY, NAMES: Object.keys(POSES) };
})(typeof window !== 'undefined' ? window : globalThis);
