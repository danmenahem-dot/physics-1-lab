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
  /* מרווח זמן אפס: ממוצעת אינה מוגדרת (null), לא אינסוף */
  const avgVel = (m, t1, t2) => (Math.abs(t2 - t1) < EPS ? null : displacement(m, t1, t2) / (t2 - t1));
  const avgSpeed = (m, t1, t2) => (Math.abs(t2 - t1) < EPS ? null : distance(m, t1, t2) / (t2 - t1));
  const secant = (f, t0, dt) => (Math.abs(dt) < EPS ? null : (f(t0 + dt) - f(t0)) / dt);
  /* היכן נמצא רגע ההחלפה ביחס לפרק הזמן: 'inside' | 'edge' | 'outside' | 'none' */
  function turnPlace(m, t1, t2) {
    const tt = turnTime(m);
    if (tt === null) return 'none';
    if (Math.abs(tt - t1) < 1e-9 || Math.abs(tt - t2) < 1e-9) return 'edge';
    return tt > t1 && tt < t2 ? 'inside' : 'outside';
  }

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
  /* לווקטור האפס אין כיוון: מחזירים null ולא 0° */
  function angleDeg(x, y) {
    if (Math.abs(x) < EPS && Math.abs(y) < EPS) return null;
    let a = Math.atan2(y, x) * 180 / Math.PI; if (a < 0) a += 360;
    return a >= 360 - 1e-9 ? 0 : a;
  }
  const refAngle = (x, y) => (Math.abs(x) < EPS && Math.abs(y) < EPS ? null : Math.atan2(Math.abs(y), Math.abs(x)) * 180 / Math.PI);
  /* תיקון תוצאת arctan של מחשבון: arctan(y/x) נותן זווית בין −90° ל־90° בלבד */
  function arctanNaive(x, y) { return Math.abs(x) < EPS ? null : Math.atan(y / x) * 180 / Math.PI; }
  function fixArctan(x, y) {
    const n = arctanNaive(x, y);
    if (n === null) return angleDeg(x, y);
    return x > 0 ? (n < 0 ? n + 360 : n) : n + 180;
  }
  const angleFromRef = (q, al) => (q === 1 ? al : q === 2 ? 180 - al : q === 3 ? 180 + al : q === 4 ? 360 - al : null);
  /* זווית שנמדדת מציר +y (לדוגמה "מהצפון") לעומת זווית מציר +x */
  const fromNorth = (x, y) => { const a = angleDeg(x, y); if (a === null) return null; let b = 90 - a; if (b < 0) b += 360; return b; };
  const componentsFromAngle = (r, thetaDeg) => [r * Math.cos(thetaDeg * Math.PI / 180), r * Math.sin(thetaDeg * Math.PI / 180)];
  const componentsFromNorth = (r, phiDeg) => [r * Math.sin(phiDeg * Math.PI / 180), r * Math.cos(phiDeg * Math.PI / 180)];

  /* ---------- פעולות על וקטורים (2D/3D כמערכים) ---------- */
  const vAdd = (a, b) => a.map((v, i) => v + b[i]);
  const vSub = (a, b) => a.map((v, i) => v - b[i]);
  const vScale = (a, k) => a.map(v => v * k);
  const vLen = a => Math.hypot(...a);
  const vDot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  const vCross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const vIsZero = a => vLen(a) < EPS;
  const vEqual = (a, b, tol = 1e-9) => vSub(a, b).every(v => Math.abs(v) < tol);
  /* זווית בין שני וקטורים (מעלות); לא מוגדרת אם אחד מהם אפס */
  function vAngle(a, b) {
    if (vIsZero(a) || vIsZero(b)) return null;
    // atan2(|a×b|, a·b) יציב מספרית גם ליד 0° ו־180° (acos לא)
    const c = vCross([a[0], a[1], a[2] || 0], [b[0], b[1], b[2] || 0]);
    return Math.atan2(Math.hypot(c[0], c[1], c[2]), vDot(a, b)) * 180 / Math.PI;
  }
  /* היטל סקלרי של a על כיוון b */
  const vProjScalar = (a, b) => (vIsZero(b) ? null : vDot(a, b) / vLen(b));
  /* 'parallel' | 'antiparallel' | 'none' | 'zero' */
  function vRelation(a, b) {
    if (vIsZero(a) || vIsZero(b)) return 'zero';
    const c = vCross([...a, 0].slice(0, 3), [...b, 0].slice(0, 3));
    if (vLen(c) > 1e-9 * vLen(a) * vLen(b)) return 'none';
    return vDot(a, b) > 0 ? 'parallel' : 'antiparallel';
  }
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

  /* גרף v(t) קווי למקוטעין: pts = [[t0,v0],[t1,v1],...]. מחזיר שטח חתום (העתק), שטח מוחלט (דרך) ורגעי חציית אפס */
  function pwArea(pts) {
    let net = 0, total = 0; const zeros = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [t0, v0] = pts[i], [t1, v1] = pts[i + 1], dt = t1 - t0;
      net += (v0 + v1) / 2 * dt;
      if (v0 * v1 >= 0) total += Math.abs(v0 + v1) / 2 * dt;
      else { const tz = t0 + dt * v0 / (v0 - v1); zeros.push(tz); total += Math.abs(v0) * (tz - t0) / 2 + Math.abs(v1) * (t1 - tz) / 2; }
    }
    for (let i = 1; i < pts.length - 1; i++) { let a = i - 1, b = i + 1; while (a > 0 && pts[a][1] === 0) a--; while (b < pts.length - 1 && pts[b][1] === 0) b++; if (Math.abs(pts[i][1]) < EPS && pts[a][1] * pts[b][1] < 0) zeros.push(pts[i][0]); }
    zeros.sort((p, q) => p - q);
    return { net, total, zeros };
  }
  /* שיפוע (תאוצה) של קטע בגרף למקוטעין */
  const pwSlope = (pts, i) => (pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]);

  /* תאוצת הכובד בקורס (g = 9.8 m/s², כלפי מטה) */
  const G = 9.8;
  /* זמני מפגש של שני גופים עם תאוצה קבועה: x_A(t) = x_B(t). מחזיר מערך זמנים t>=0 (ממוין), או 'always' אם הם זהים */
  function meetTimes(A, B) {
    const a = (A.a - B.a) / 2, b = A.v0 - B.v0, c = A.x0 - B.x0;
    if (Math.abs(a) < EPS) {
      if (Math.abs(b) < EPS) return Math.abs(c) < EPS ? 'always' : [];
      const t = -c / b; return t >= -EPS ? [Math.max(0, t)] : [];
    }
    const d = b * b - 4 * a * c;
    if (d < -EPS) return [];
    if (Math.abs(d) <= EPS) { const t = -b / (2 * a); return t >= -EPS ? [Math.max(0, t)] : []; }
    const r = Math.sqrt(d);
    return [(-b - r) / (2 * a), (-b + r) / (2 * a)].sort((p, q) => p - q).filter(t => t >= -EPS).map(t => Math.max(0, t));
  }

  /* ---------- חשבון אינפיניטסימלי: סכומי רימן, נגזרת מספרית, תנועה עם תאוצה ליניארית בזמן a = a0 + j·t ---------- */
  function riemann(f, a, b, n, mode) {
    const w = (b - a) / n; let s = 0;
    for (let i = 0; i < n; i++) {
      const l = a + i * w, r = l + w;
      s += mode === 'left' ? f(l) : mode === 'right' ? f(r) : mode === 'mid' ? f((l + r) / 2) : (f(l) + f(r)) / 2;
    }
    return s * w;
  }
  const deriv = (f, t, e = 1e-5) => (f(t + e) - f(t - e)) / (2 * e);
  const posJ = (m, t) => m.x0 + m.v0 * t + 0.5 * m.a0 * t * t + m.j * t * t * t / 6;
  const velJ = (m, t) => m.v0 + m.a0 * t + 0.5 * m.j * t * t;
  const accJ = (m, t) => m.a0 + m.j * t;
  /* זמני אפס של v(t) = v0 + a0 t + ½ j t² (t ≥ 0) */
  function velZerosJ(m) {
    return quadRoots(0.5 * m.j, m.a0, m.v0);
  }
  function quadRoots(a, b, c) {
    if (Math.abs(a) < 1e-12) return Math.abs(b) < 1e-12 ? [] : [-c / b].filter(t => t >= -EPS);
    const d = b * b - 4 * a * c; if (d < -EPS) return [];
    const r = Math.sqrt(Math.max(0, d));
    return [...new Set([(-b - r) / (2 * a), (-b + r) / (2 * a)].map(t => Math.round(t * 1e9) / 1e9))].sort((p, q) => p - q).filter(t => t >= -EPS);
  }

  /* ---------- יחידה 3: תנועה במישור (בליסטית, מעגלית, יחסית) ---------- */
  const D2R = Math.PI / 180;
  /* p = { v0, th (מעלות), h0, g } ; ציר y חיובי למעלה, g חיובי */
  const projPos = (p, t) => [p.v0 * Math.cos(p.th * D2R) * t, p.h0 + p.v0 * Math.sin(p.th * D2R) * t - 0.5 * p.g * t * t];
  const projVel = (p, t) => [p.v0 * Math.cos(p.th * D2R), p.v0 * Math.sin(p.th * D2R) - p.g * t];
  const projSpeed = (p, t) => Math.hypot(...projVel(p, t));
  const projApexTime = p => Math.max(0, p.v0 * Math.sin(p.th * D2R) / p.g);
  const projApexHeight = p => p.h0 + Math.pow(p.v0 * Math.sin(p.th * D2R), 2) / (2 * p.g);
  /* זמן הגעה לגובה y: השורש החיובי הגדול (זמן נחיתה כש־y = 0) */
  function projTimeAtY(p, y) {
    const vy = p.v0 * Math.sin(p.th * D2R), r = quadRoots(0.5 * p.g, -vy, y - p.h0).filter(t => t >= -EPS);
    return r.length ? r[r.length - 1] : null;
  }
  const projFlightTime = p => projTimeAtY(p, 0);
  const projRange = p => { const T = projFlightTime(p); return T === null ? null : p.v0 * Math.cos(p.th * D2R) * T; };
  const projTrajY = (p, x) => { const c = Math.cos(p.th * D2R); return p.h0 + x * Math.tan(p.th * D2R) - p.g * x * x / (2 * p.v0 * p.v0 * c * c); };
  /* זווית פגיעה ביחס לאופק (מעלות, חיובית כלפי מטה) */
  const projImpactAngle = p => { const T = projFlightTime(p); if (T === null) return null; const v = projVel(p, T); return Math.atan2(-v[1], v[0]) / D2R; };
  /* זוויות שיגור (מעלות) שפוגעות בנקודה (X, Y) במהירות v0; מערך ריק אם אין */
  function anglesToHit(v0, X, Y, g, h0 = 0) {
    const K = g * X * X / (2 * v0 * v0);
    const d = X * X - 4 * K * ((Y - h0) + K); if (d < -EPS) return [];
    const r = Math.sqrt(Math.max(0, d));
    return [...new Set([(X - r) / (2 * K), (X + r) / (2 * K)].map(v => Math.round(Math.atan(v) / D2R * 1e6) / 1e6))].sort((a, b) => a - b);
  }
  /* מהירות שיגור הנדרשת בזווית נתונה כדי לפגוע ב־(X, Y); null אם בלתי אפשרי */
  function speedToHit(thDeg, X, Y, g, h0 = 0) {
    const c = Math.cos(thDeg * D2R), den = 2 * c * c * (X * Math.tan(thDeg * D2R) - (Y - h0));
    if (den <= EPS) return null; return Math.sqrt(g * X * X / den);
  }
  /* תנועה מעגלית: ω(t) = ω0 + αt ; r רדיוס */
  const circOmega = (c, t) => c.w0 + c.alpha * t;
  const circAngle = (c, t) => c.th0 + c.w0 * t + 0.5 * c.alpha * t * t;
  const circSpeed = (c, t) => circOmega(c, t) * c.r;
  const circAr = (c, t) => Math.pow(circOmega(c, t), 2) * c.r;
  const circAt = c => c.alpha * c.r;
  const circAcc = (c, t) => Math.hypot(circAr(c, t), circAt(c));
  const circPos = (c, t) => [c.r * Math.cos(circAngle(c, t)), c.r * Math.sin(circAngle(c, t))];
  const circPeriod = (v, r) => 2 * Math.PI * r / v;
  /* חציית נהר: סירה במהירות vb יחסית למים, זרם u, רוחב W */
  function riverCross(vb, u, W) {
    const perp = { T: W / vb, drift: u * W / vb, vGround: Math.hypot(vb, u) };
    const straight = vb > u ? { T: W / Math.sqrt(vb * vb - u * u), headUpstreamDeg: Math.asin(u / vb) / D2R, vGround: Math.sqrt(vb * vb - u * u) } : null;
    return { perp, straight };
  }

  /* ---------- דינמיקה (יחידה 4): חוקי ניוטון, גלגלות, מעלית, תנע ודחף ---------- */
  /* פותר מערכת ליניארית A·x = b (אלימינציה גאוסית עם ציר חלקי). מחזיר null אם הסינגולרית. */
  function solveLinear(A, b) {
    const n = b.length, M = A.map((r, i) => r.concat([b[i]]));
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      if (Math.abs(M[p][c]) < 1e-12) return null;
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
    }
    return M.map((r, i) => r[n] / r[i]);
  }
  /* אטווד: m2 יורדת כש־m2 > m1. a חיובית = m2 יורדת. */
  const atwood = (m1, m2, g = G) => ({ a: (m2 - m1) * g / (m1 + m2), T: 2 * m1 * m2 * g / (m1 + m2) });
  /* אטווד כמערכת משוואות: m1·a = T − m1 g ; m2·a = m2 g − T (נעלמים a, T) */
  const atwoodSystem = (m1, m2, g = G) => { const s = solveLinear([[m1, -1], [m2, 1]], [-m1 * g, m2 * g]); return s && { a: s[0], T: s[1] }; };
  /* עגלה על שולחן חלק מחוברת בחוט דרך גלגלת למשקולת תלויה */
  const tablePulley = (mTable, mHang, g = G) => ({ a: mHang * g / (mTable + mHang), T: mTable * mHang * g / (mTable + mHang) });
  /* מעלית: תאוצה a חיובית כלפי מעלה. N = m(g + a) */
  const elevatorNormal = (m, a, g = G) => m * (g + a);
  /* דוחפים כוח F את m1 שדוחפת את m2 (משטח חלק): כוח המגע על m2 */
  const pushBlocks = (F, m1, m2) => ({ a: F / (m1 + m2), contact: F * m2 / (m1 + m2) });
  /* מושכים בכוח F את הגוף הקדמי mF שמחובר בחוט לגוף האחורי mB: מתיחות החוט */
  const towBlocks = (F, mF, mB) => ({ a: F / (mF + mB), T: F * mB / (mF + mB) });
  /* דחף: אינטגרל כוח־זמן (טרפז), F פונקציה של t */
  const impulseOf = (F, t0, t1, n = 4000) => { const h = (t1 - t0) / n; let s = 0.5 * (F(t0) + F(t1)); for (let i = 1; i < n; i++) s += F(t0 + i * h); return s * h; };
  const velAfterImpulse = (m, v0, J) => v0 + J / m;
  /* כוח ממוצע בהתנגשות: F = Δp / Δt */
  const avgForce = (m, v0, v1, dt) => m * (v1 - v0) / dt;

  return {
    solveLinear, atwood, atwoodSystem, tablePulley, elevatorNormal, pushBlocks, towBlocks, impulseOf, velAfterImpulse, avgForce,
    projPos, projVel, projSpeed, projApexTime, projApexHeight, projTimeAtY, projFlightTime, projRange, projTrajY, projImpactAngle, anglesToHit, speedToHit,
    circOmega, circAngle, circSpeed, circAr, circAt, circAcc, circPos, circPeriod, riverCross,
    riemann, deriv, posJ, velJ, accJ, velZerosJ, quadRoots,
    EPS, G, meetTimes, pwArea, pwSlope, MINUS, fmt, parseNum, pos, vel, turnTime, turnInside, displacement, distance, avgVel, avgSpeed, secant,
    signedAreas, stopAccel, reversalThreshold, reverses, mag, quadrant, angleDeg, refAngle, angleFromRef, sub1D,
    arctanNaive, fixArctan, fromNorth, componentsFromAngle, componentsFromNorth, turnPlace,
    vAdd, vSub, vScale, vLen, vDot, vCross, vIsZero, vEqual, vAngle, vProjScalar, vRelation,
    parseUnit, unitMul, unitDiv, unitEq, unitStr, PARAM_UNITS, motionUnitsConsistent,
    SUB_POOL, subPair, KIN_POOL, kinSummary, STOP_POOL, REV_POOL, VEC_POOL, randomVec,
  };
});
