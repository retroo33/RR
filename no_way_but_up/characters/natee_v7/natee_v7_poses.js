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
  const NUM = ['rot', 'lean', 'hipH', 'headTilt', 'headFwd', 'headDrop', 'dir', 'front'];
  const VEC = ['headW', 'fNw', 'fFw', 'hNs', 'hFs', 'hNw', 'hFw', 'elbowPrefN', 'elbowPrefF', 'kneePrefN', 'kneePrefF', 'look'];

  /* default = relaxed stand, facing right */
  function base() {
    return { fw: 1, rot: 0, lean: 0, hipH: 163, headTilt: 0, headFwd: 0, headDrop: 0, dir: .55, front: 0, view: 'front',
      fNw: V(-8, 153), fFw: V(9, 153), faN: 0, faF: 0, hNs: V(-4, 98), hFs: V(3, 98), elbowPrefN: V(-.2, 1), elbowPrefF: V(.2, 1), kneePrefN: V(1, -.3), kneePrefF: V(1, -.3),
      handN: 'relax', handF: 'relax', E: 'neutral' };
  }
  const floorY = (hipH, lift) => hipH - (lift === undefined ? 10 : lift);   // ankle y relative to the hip when the ankle is `lift` above the floor

  const POSES = {
    stand: o => Object.assign(base(), {}),
    /* walk-ish stagger (slow / swaying) : use N.POSE.walk* from the engine for cycles; this is the static "unsteady" stand */
    sway: o => Object.assign(base(), { lean: .06, hipH: 158, headTilt: .05, headDrop: 3, hNs: V(8, 96), hFs: V(-10, 94), fNw: V(-14, 148), fFw: V(18, 148), E: 'exhausted' }),

    /* seated on the office chair, leaning forward (hipH = chair.hipH) */
    sitChair: o => Object.assign(base(), { sit: 1, hipH: o.hipH || 80, lean: .16, headTilt: .05, headDrop: 2, dir: .5, fNw: V(58, (o.hipH || 80) - 10), fFw: V(76, (o.hipH || 80) - 10), hNs: V(34, 92), hFs: V(14, 92), elbowPrefN: V(0, 1), elbowPrefF: V(0, 1), E: 'exhausted' }),

    /* back view (view:'back', symmetric torso, dir 0). Geometry is front/back-symmetric poses only; forward lean is not available from behind */
    standBack: o => Object.assign(base(), { view: 'back', front: 1, dir: 0, fNw: V(-20, 153), fFw: V(20, 153), hNs: V(-3, 98), hFs: V(3, 98), elbowPrefN: V(-.4, 1), elbowPrefF: V(.4, 1), kneePrefN: V(0, -1), kneePrefF: V(0, -1) }),
    walkBack: o => { const k = o.k || 0, q = k ? 1 : 0; return Object.assign(POSES.standBack(o), { hipH: 160, fNw: V(-20, 153 - 9 * q), fFw: V(20, 153 - 9 * (1 - q)), hNs: V(-4, 98 - 5 * (1 - q) + 2 * q), hFs: V(4, 98 - 5 * q + 2 * (1 - q)), lean: .0 }); },
    slumpBack: o => Object.assign(POSES.standBack(o), { headW: V(0, -33), headDrop: 0, hipH: 158, hNs: V(-8, 96), hFs: V(8, 96), fNw: V(-20, 148), fFw: V(20, 148), E: 'exhausted' }),
    armOutBack: o => Object.assign(POSES.standBack(o), { hNs: V(-70, -36), hFs: V(3, 98), elbowPrefN: V(0, 1), handN: 'grip' }),

    /* hold on to something (hand target set by holdAt / default = a point in front at chest height) */
    grab: o => Object.assign(base(), { lean: .10 + .2 * (o.k || 0), hipH: 158 - 36 * (o.k || 0), headTilt: .05, headDrop: 2, dir: .45,
      hNs: V(97, 22 + 38 * (o.k || 0)), hFs: V(20, 84), elbowPrefN: V(0, 1), fNw: V(-12, floorY(158 - 36 * (o.k || 0))), fFw: V(10, floorY(158 - 36 * (o.k || 0))), handN: 'grip', handF: 'relax', E: 'exhausted' }),

    /* both knees on the floor, shins behind, body slumped */
    kneel: o => Object.assign(base(), { lean: .14, hipH: 94, headTilt: .22, headDrop: 5, headFwd: 2, dir: .45, hNs: V(14, 92), hFs: V(26, 86), fNw: V(-72, 78), fFw: V(-92, 78), faN: PI - .1, faF: PI - .1, kneePrefN: V(1, .1), kneePrefF: V(1, .1), E: 'exhausted' }),

    /* mid fall: hip drops, torso rotating, arms thrown toward the fall side */
    fall: o => { const sd = o.side || 1, k = o.k === undefined ? .5 : o.k; return Object.assign(base(), { rot: sd * lerp(.25, .95, k), lean: .05, hipH: lerp(94, 62, k), headTilt: sd * .1, dir: .3, front: .5 * k, hNs: V(sd * 58, 52), hFs: V(sd * 36, 78), fNw: V(-sd * 56, lerp(80, 50, k)), fFw: V(-sd * 74, lerp(80, 48, k)), faN: PI - .4, faF: PI - .2, kneePrefN: V(0, -1), kneePrefF: V(0, -1), elbowPrefN: V(0, -1), elbowPrefF: V(0, -1), E: 'shock' }); },

    /* lying on the side (belly toward camera), head on the floor, knees drawn up. side=+1: head on the right */
    lieSide: o => { const sd = o.side || 1, top = V(-sd * 11, -40), bot = V(sd * 150, 48), nTop = sd > 0;   // N shoulder is the upper one when the head is on the right
      return Object.assign(base(), { rot: sd * PI / 2, hipH: 56, front: 1, dir: .12 * sd, headFwd: sd * 18, headTilt: sd * .12, lean: 0,
      fNw: V(-sd * 100, 40), fFw: V(-sd * 90, 44), faN: PI / 2, faF: PI / 2, kneePrefN: V(0, -1), kneePrefF: V(0, -1),
      hNw: nTop ? top : bot, hFw: nTop ? bot : top, elbowPrefN: V(0, -1), elbowPrefF: V(0, -1), handN: 'relax', handF: 'relax', E: 'exhausted' }); },

    /* hospital bed: supine, head on the pillow (side=-1: head on the left). recline = 0 flat .. 1 sitting-up (back section raised) */
    lieBed: o => { const sd = o.side || -1, rc = o.recline || 0; return Object.assign(base(), { rot: sd * lerp(PI / 2 - .1, PI / 2 - .95, rc), hipH: 30, dir: .95 * -sd * 0 + .95, front: 0, headTilt: -sd * -.1, lean: 0,
      fNw: V(-sd * 146, 28), fFw: V(-sd * 138, 20), kneePrefN: V(0, -1), kneePrefF: V(0, -1), hNw: V(-sd * 4, 2), hFw: V(-sd * 10, -34), elbowPrefN: V(0, 1), elbowPrefF: V(0, -1), handN: 'relax', handF: 'relax', E: 'exhausted' }); },

    /* sit on the floor, back against a wall on the LEFT, knees up (fw=1) */
    sitWall: o => Object.assign(base(), { hipH: 22, lean: -.02, sit: 1, dir: .5, headTilt: .04, hNw: V(48, -70), hFw: V(70, -78), fNw: V(66, 10), fFw: V(82, 10), faN: 0, faF: 0, kneePrefN: V(.4, -1), kneePrefF: V(.4, -1), elbowPrefN: V(0, 1), elbowPrefF: V(0, 1), E: 'exhausted' }),

    /* head down in the arms (arms crossed on top of the knees) */
    hugFace: o => Object.assign(POSES.sitWall(o), { lean: .55, headW: V(16, -6), headTilt: 1.9, hNw: V(70, -88), hFw: V(96, -92), elbowPrefN: V(-.5, -1), elbowPrefF: V(0, -1), handN: 'grip', handF: 'grip', E: 'exhausted' }),
    /* arms crossed on the knees, head resting sideways on them (face visible, crying) */
    hugRest: o => Object.assign(POSES.sitWall(o), { lean: .45, headW: V(30, -18), headTilt: 1.4, hNw: V(96, -104), hFw: V(110, -96), elbowPrefN: V(0, 1), elbowPrefF: V(0, 1), handN: 'grip', handF: 'grip', E: 'cry' }),

    /* head back against the wall, crying up at the ceiling */
    sitWallCry: o => Object.assign(POSES.sitWall(o), { lean: -.03, headTilt: -.16, headFwd: -3, headDrop: 2, dir: .6, look: V(0, -.8), E: 'cry' })
  };

  function mirror(st) {
    st.fw = -1; st.dir = -st.dir; st.rot = -st.rot;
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
  function blend(a, b, k) {
    const e = ss(Math.max(0, Math.min(1, k))), o = Object.assign({}, k < .5 ? a : b);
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
    const v = [(wx - shW[0]) / sc, (wy - shW[1]) / sc]; st['h' + side + 's'] = v; delete st['h' + side + 'w'];
    const r = X.rig(st), err = r['reachErr' + side]; return { ok: err <= .01, err, shoulder: shW };
  }
  /* hip height (character units) so the pelvis rests on a seat whose top is `seatTop` units above the floor */
  const hipOnSeat = seatTop => seatTop + 6;

  root.NATEE7P = { POSES, pose, blend, seq, mirror, base, holdAt, hipOnSeat, floorY, NAMES: Object.keys(POSES) };
})(typeof window !== 'undefined' ? window : globalThis);
