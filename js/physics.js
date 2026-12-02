/* מנוע החישוב של המעבדה. עובד בדפדפן (Phys) וב־Node לבדיקות. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Phys = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const EPS = 1e-9;
  const MINUS = '−';

  /* ---------- מספרים ---------- */
  function fmt(n, d = 2) {
    if (!isFinite(n)) return '—';
    let r = parseFloat(n.toFixed(d));
    if (r === 0) r = 0;
    return String(r).replace('-', MINUS);
  }
  function parseNum(str) {
    if (typeof str === 'number') return str;
    const t = String(str).trim().replace(/[−–‒]/g, '-').replace(',', '.').replace(/\s+/g, '');
    if (!t) return NaN;
    const m = /^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/.exec(t);
    if (m) return parseFloat(m[1]) / parseFloat(m[2]);
    return /^-?\d*\.?\d+$/.test(t) ? parseFloat(t) : NaN;
  }

  /* ---------- תנועה חד־ממדית בתאוצה קבועה ---------- */
  const pos = (m, t) => m.x0 + m.v0 * t + 0.5 * m.a * t * t;
  const vel = (m, t) => m.v0 + m.a * t;
  function turnTime(m) { return Math.abs(m.a) < EPS ? null : -m.v0 / m.a; }
  function turnInside(m, t1, t2) {
    const tt = turnTime(m);
    return tt !== null && tt > t1 + EPS && tt < t2 - EPS ? tt : null;
  }
  const displacement = (m, t1, t2) => pos(m, t2) - pos(m, t1);
  function distance(m, t1, t2) {
    const tt = turnInside(m, t1, t2);
    if (tt === null) return Math.abs(displacement(m, t1, t2));
    return Math.abs(pos(m, tt) - pos(m, t1)) + Math.abs(pos(m, t2) - pos(m, tt));
  }
  const avgVel = (m, t1, t2) => displacement(m, t1, t2) / (t2 - t1);
  const avgSpeed = (m, t1, t2) => distance(m, t1, t2) / (t2 - t1);
  const secant = (f, t0, dt) => (f(t0 + dt) - f(t0)) / dt;

  /* שטחים חתומים מתחת לפונקציה: חיובי, שלילי, נטו וכולל */
  function signedAreas(f, a, b, n = 4000) {
    let p = 0, q = 0;
    const h = (b - a) / n;
    let f0 = f(a);
    for (let i = 1; i <= n; i++) {
      const f1 = f(a + i * h);
      if (f0 >= 0 && f1 >= 0) p += (f0 + f1) / 2 * h;
      else if (f0 <= 0 && f1 <= 0) q += (f0 + f1) / 2 * h;
      else {
        const tc = f0 / (f0 - f1), h1 = tc * h, h2 = (1 - tc) * h;
        if (f0 > 0) { p += f0 * h1 / 2; q += f1 * h2 / 2; } else { q += f0 * h1 / 2; p += f1 * h2 / 2; }
      }
      f0 = f1;
    }
    return { pos: p, neg: q, net: p + q, total: p - q };
  }

  /* ---------- עצירה והחלפת כיוון ---------- */
  const stopAccel = (v0, T) => -v0 / T;
  const reversalThreshold = (v0, T) => -v0 / T;
  const reverses = (m, T) => turnInside(m, 0, T) !== null;

  /* ---------- וקטורים ---------- */
  const mag = (x, y) => Math.hypot(x, y);
  function quadrant(x, y) {
    const ax = Math.abs(x) < EPS, ay = Math.abs(y) < EPS;
    if (ax && ay) return 'origin';
    if (ay) return x > 0 ? '+x' : '-x';
    if (ax) return y > 0 ? '+y' : '-y';
    return x > 0 ? (y > 0 ? 1 : 4) : (y > 0 ? 2 : 3);
  }
  function angleDeg(x, y) { let a = Math.atan2(y, x) * 180 / Math.PI; if (a < 0) a += 360; return a; }
  const refAngle = (x, y) => Math.atan2(Math.abs(y), Math.abs(x)) * 180 / Math.PI;
  const angleFromRef = (q, al) => (q === 1 ? al : q === 2 ? 180 - al : q === 3 ? 180 + al : 360 - al);
  function sub1D(a, b) {
    const r = a - b;
    return { value: r, magnitude: Math.abs(r), dir: Math.abs(r) < EPS ? 'zero' : r > 0 ? 'right' : 'left' };
  }

  /* ---------- יחידות (ממדים) ---------- */
  const SUP = { '²': 2, '³': 3, '⁻¹': -1, '⁻²': -2, '⁻³': -3 };
  function parseUnit(str) {
    const out = {};
    const s = String(str).replace(/\s+/g, '').replace(/[·*]/g, '*');
    s.split('/').forEach((part, idx) => {
      const sign = idx === 0 ? 1 : -1;
      part.split('*').filter(Boolean).forEach(f => {
        const m = /^([A-Za-zµ]+)(\^?-?\d+|[²³]|⁻[¹²³])?$/.exec(f);
        if (!m) throw new Error('יחידה לא תקינה: ' + str);
        let e = 1;
        if (m[2]) e = SUP[m[2]] !== undefined ? SUP[m[2]] : parseInt(m[2].replace('^', ''), 10);
        out[m[1]] = (out[m[1]] || 0) + sign * e;
      });
    });
    for (const k of Object.keys(out)) if (out[k] === 0) delete out[k];
    return out;
  }
  function unitOp(a, b, sign) {
    const A = typeof a === 'string' ? parseUnit(a) : a, B = typeof b === 'string' ? parseUnit(b) : b;
    const out = Object.assign({}, A);
    for (const k of Object.keys(B)) { out[k] = (out[k] || 0) + sign * B[k]; if (out[k] === 0) delete out[k]; }
    return out;
  }
  const unitMul = (a, b) => unitOp(a, b, 1);
  const unitDiv = (a, b) => unitOp(a, b, -1);
  function unitEq(a, b) {
    const A = typeof a === 'string' ? parseUnit(a) : a, B = typeof b === 'string' ? parseUnit(b) : b;
    const ka = Object.keys(A), kb = Object.keys(B);
    return ka.length === kb.length && ka.every(k => A[k] === B[k]);
  }
  function unitStr(u) {
    const sup = { 2: '²', 3: '³' };
    const part = (k, e) => k + (e > 1 ? (sup[e] || '^' + e) : '');
    const keys = Object.keys(u).sort();
    const num = keys.filter(k => u[k] > 0).map(k => part(k, u[k]));
    const den = keys.filter(k => u[k] < 0).map(k => part(k, -u[k]));
    if (!num.length && !den.length) return '1';
    return (num.length ? num.join('·') : '1') + (den.length ? '/' + den.join('·') : '');
  }
  const PARAM_UNITS = { x0: 'm', v0: 'm/s', a: 'm/s²', t: 's', T: 's' };
  /* בדיקת ממדים: x0, v0·t ו־½a·t² חייבים להיות כולם באורך */
  function motionUnitsConsistent() {
    const L = parseUnit('m');
    return unitEq(PARAM_UNITS.x0, L) &&
      unitEq(unitMul(PARAM_UNITS.v0, PARAM_UNITS.t), L) &&
      unitEq(unitMul(PARAM_UNITS.a, unitMul(PARAM_UNITS.t, PARAM_UNITS.t)), L);
  }

  /* ---------- בנקי תרגילים ---------- */
  function lcg(seed) { let s = (seed * 9301 + 49297) % 233280; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  const SUB_POOL = [[7, -4], [-5, 3], [6, 9], [-4, -6], [8, -3], [-7, -2]];
  function subPair(i) {
    if (i < SUB_POOL.length) return SUB_POOL[i];
    const r = lcg(i);
    for (let k = 0; k < 50; k++) {
      const a = (r() < .5 ? -1 : 1) * (2 + Math.floor(r() * 8));
      const b = (r() < .5 ? -1 : 1) * (2 + Math.floor(r() * 8));
      if (a !== b) return [a, b];
    }
    return [5, -2];
  }
  const KIN_POOL = [
    { x0: 2, v0: 6, a: -4, T: 4 },
    { x0: 1, v0: 8, a: -4, T: 4 },
    { x0: 3, v0: -6, a: 3, T: 3 },
    { x0: 0, v0: 10, a: -4, T: 4 },
    { x0: -2, v0: 4, a: -2, T: 3 },
  ];
  function kinSummary(p) {
    const m = { x0: p.x0, v0: p.v0, a: p.a }, inside = turnInside(m, 0, p.T);
    return {
      m, T: p.T, tstar: inside, xT: pos(m, p.T), xStar: inside === null ? null : pos(m, inside),
      dx: displacement(m, 0, p.T), d: distance(m, 0, p.T),
      vavg: avgVel(m, 0, p.T), savg: avgSpeed(m, 0, p.T),
      areas: signedAreas(t => vel(m, t), 0, p.T),
    };
  }
  const STOP_POOL = [{ x0: 3, v0: 12, T: 4 }, { x0: 0, v0: 10, T: 4 }, { x0: -2, v0: 15, T: 5 }, { x0: 1, v0: 9, T: 6 }, { x0: 5, v0: 20, T: 8 }];
  const REV_POOL = [{ v0: 6, T: 4 }, { v0: 8, T: 2 }, { v0: 5, T: 5 }, { v0: 10, T: 4 }, { v0: 3, T: 6 }];
  const VEC_POOL = [[-3, 4], [-5, -2], [4, -3], [6, 2], [-4, -4], [2, 5], [5, -4]];
  const randomVec = i => VEC_POOL[i % VEC_POOL.length];

  return {
    EPS, MINUS, fmt, parseNum, pos, vel, turnTime, turnInside, displacement, distance, avgVel, avgSpeed, secant,
    signedAreas, stopAccel, reversalThreshold, reverses, mag, quadrant, angleDeg, refAngle, angleFromRef, sub1D,
    parseUnit, unitMul, unitDiv, unitEq, unitStr, PARAM_UNITS, motionUnitsConsistent,
    SUB_POOL, subPair, KIN_POOL, kinSummary, STOP_POOL, REV_POOL, VEC_POOL, randomVec,
  };
});
