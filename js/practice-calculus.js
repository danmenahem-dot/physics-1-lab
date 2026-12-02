/* בנק תרגול לנגזרות ואינטגרלים: 9 סוגי שאלות בארבע רמות. כל מספר נגזר ממנוע Phys; הבדלי הרמות הם במבנה השאלה. */
(function () {
  'use strict';
  const { h, fmt, ltr, Plot, range } = Lab, P = window.Phys, M = P.MINUS;
  const rnd = seed => { let a = (seed * 2654435761 + 12345) >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  const nz = (r, lo, hi) => { let v = 0; while (v === 0) v = ri(r, lo, hi); return v; };
  const r2 = v => Math.round(v * 100) / 100;
  const st = (title, what, why, check, eq) => ({ title, what, why, check, eq });
  const sol = (steps, short) => steps.concat([st('פתרון קצר בסגנון מבחן', short, 'במבחן כותבים: נתונים, כלל (גזירה או אינטגרציה), תנאי התחלה, הצבה, תוצאה ובדיקה.', 'יחידות, סימן וגזירה חוזרת.')]);
  const num = (id, label, unit, answer, extra = {}) => Object.assign({ id, label, unit, answer: r2(answer), tol: Math.max(0.02, Math.abs(answer) * 0.004), short: label }, extra);
  const choice = (id, label, options, answer, extra = {}) => Object.assign({ id, kind: 'choice', label, options, answer, short: label }, extra);
  const sup = ['', '', '²', '³'];
  /* פולינום בזמן, כמחרוזת: מקדמים מהקבוע כלפי מעלה */
  function poly(cs) {
    const parts = [];
    cs.forEach((c, k) => { if (!c) return; const body = k === 0 ? fmt(Math.abs(c), 1).replace(/\.0$/, '') : (Math.abs(c) === 1 ? '' : fmt(Math.abs(c), 2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')) + 't' + sup[k]; parts.push((parts.length ? (c < 0 ? ` ${M} ` : ' + ') : (c < 0 ? M : '')) + (k > 0 && Math.abs(c) === 1 ? 't' + sup[k] : body)); });
    return parts.join('') || '0';
  }
  const evalPoly = (cs, t) => cs.reduce((s, c, k) => s + c * Math.pow(t, k), 0);
  const dPoly = cs => cs.slice(1).map((c, k) => c * (k + 1));
  const iPoly = (cs, c0 = 0) => [c0].concat(cs.map((c, k) => c / (k + 1)));

  /* ---- 1. גזירה ---- */
  function diffEx(level, i) {
    const r = rnd(i * 13 + level * 29 + 1);
    if (level <= 1) {
      const cs = level === 0 ? [ri(r, 1, 9), nz(r, -6, 8), nz(r, -3, 3)] : [ri(r, 0, 9), nz(r, -6, 8), nz(r, -3, 3), nz(r, -2, 2)];
      const t0 = ri(r, 1, 4), vs = dPoly(cs), as = dPoly(vs), v = evalPoly(vs, t0), a = evalPoly(as, t0);
      return { prompt: `המיקום של גוף על ציר x (במטרים, t בשניות) הוא ${ltr('x(t) = ' + poly(cs))}. מצאו את המהירות ואת התאוצה ברגע ${ltr('t = ' + t0 + ' s')}.`,
        fields: [num('v', `v(${t0})`, 'm/s', v, { cat: 'calculus' }), num('a', `a(${t0})`, 'm/s²', a, { cat: 'calculus' })],
        hints: ['v היא הנגזרת של x לפי הזמן: ' + ltr('d(tⁿ)/dt = n·tⁿ⁻¹') + '.', 'קבוע נעלם בגזירה; מכפלה בקבוע נשמרת.', 'a היא הנגזרת של v. רק בסוף מציבים t.'],
        solution: sol([st('גוזרים פעם אחת', `v(t) = ${poly(vs)}`, 'מהירות = dx/dt', 'יחידות m/s', `v(${t0}) = ${fmt(v, 2)}`), st('גוזרים שוב', `a(t) = ${poly(as)}`, 'תאוצה = dv/dt', 'יחידות m/s²', `a(${t0}) = ${fmt(a, 2)}`)], `v = ${fmt(v, 2)} m/s, a = ${fmt(a, 2)} m/s².`) };
    }
    const k = 2, p = ri(r, 1, 3), q = p + ri(r, 1, 3), cs = [0, 3 * k * p * q, -1.5 * k * (p + q), k], vs = dPoly(cs), as = dPoly(vs);
    const T = q + 1, tm = (p + q) / 2, x = t => evalPoly(cs, t), dist = Math.abs(x(p) - x(0)) + Math.abs(x(q) - x(p)) + Math.abs(x(T) - x(q));
    const fields = level === 2 ? [num('p', 'הרגע הראשון שבו הגוף עוצר', 's', p, { cat: 'calculus' }), num('q', 'הרגע השני שבו הגוף עוצר', 's', q, { cat: 'calculus' }), num('d', `ההעתק בין t = 0 ל־t = ${T} s`, 'm', x(T) - x(0), { cat: 'calculus' })] :
      [num('tm', 'הרגע שבו התאוצה מתאפסת', 's', tm, { cat: 'calculus' }), num('vm', 'המהירות באותו רגע', 'm/s', evalPoly(vs, tm), { cat: 'calculus' }), num('dist', `הדרך הכוללת מ־0 עד ${T} s`, 'm', dist, { cat: 'concept' })];
    return { prompt: `${ltr('x(t) = ' + poly(cs))} (m, t בשניות). ${level === 2 ? 'מצאו מתי הגוף עוצר (v = 0) ומהו ההעתק הכולל.' : 'נתחו את התנועה: מתי התאוצה מתאפסת, מה המהירות אז, ומהי הדרך הכוללת (שימו לב להחלפות כיוון).'}`, fields,
      hints: ['גזרו: ' + ltr('v = ' + poly(vs)) + '.', level === 2 ? 'v = 0 היא משוואה ריבועית: פרקו לגורמים.' : 'a = dv/dt. a = 0 נותן את הרגע שבו v קיצונית.', 'לדרך: מפצלים בנקודות שבהן v = 0 ומסכמים ערכים מוחלטים של ההעתקים.'],
      solution: sol([st('מהירות', `v(t) = ${poly(vs)} = ${k * 3}(t − ${p})(t − ${q})`, 'v = dx/dt; פירוק לגורמים נותן את זמני העצירה', `v(${p}) = v(${q}) = 0`, `t = ${p}, ${q}`), st('תאוצה', `a(t) = ${poly(as)}`, 'a = dv/dt', `a(${fmt(tm, 1)}) = 0`, `t = ${fmt(tm, 1)} s`), st('העתקים בקטעים', `x(0)=0, x(${p})=${fmt(x(p), 1)}, x(${q})=${fmt(x(q), 1)}, x(${T})=${fmt(x(T), 1)}`, 'דרך = סכום ערכים מוחלטים של הקטעים בין החלפות כיוון', 'הדרך גדולה או שווה להעתק', `דרך = ${fmt(dist, 1)} m`)], 'מצאתי v, פירקתי, חישבתי העתקים לפי קטעים.') };
  }

  /* ---- 2. אינטגרציה של תאוצה ---- */
  function integEx(level, i) {
    const r = rnd(i * 17 + level * 31 + 2);
    if (level === 0) {
      const v0 = nz(r, -6, 8), a = nz(r, -4, 4), T = ri(r, 2, 6), x0 = ri(r, -4, 6), m = { x0, v0, a };
      return { prompt: `גוף נע בתאוצה קבועה ${ltr('a = ' + fmt(a, 1) + ' m/s²')}. ב־t = 0: ${ltr('v₀ = ' + fmt(v0, 1) + ' m/s')} ו־${ltr('x₀ = ' + fmt(x0, 1) + ' m')}. מצאו את v ו־x ברגע ${ltr('t = ' + T + ' s')} על ידי אינטגרציה של התאוצה.`,
        fields: [num('v', `v(${T})`, 'm/s', P.vel(m, T), { cat: 'calculus' }), num('x', `x(${T})`, 'm', P.pos(m, T), { cat: 'calculus' })],
        hints: ['v = v₀ + ∫a dt. עם a קבועה: ' + ltr('v₀ + at') + '.', 'x = x₀ + ∫v dt: אינטגרל של ' + ltr('v₀ + at') + '.', 'מוסיפים את תנאי ההתחלה בכל אינטגרציה.'],
        solution: sol([st('מהירות', `v = ${fmt(v0, 1)} + (${fmt(a, 1)})t`, 'קבוע האינטגרציה הוא v₀', 'יחידות m/s', `v(${T}) = ${fmt(P.vel(m, T), 2)}`), st('מיקום', `x = ${fmt(x0, 1)} + ${fmt(v0, 1)}t + ½(${fmt(a, 1)})t²`, 'קבוע האינטגרציה השני הוא x₀', 'שווה למשוואה המוכרת', `x(${T}) = ${fmt(P.pos(m, T), 2)}`)], 'v = v₀ + at; x = x₀ + v₀t + ½at².') };
    }
    if (level <= 2) {
      const a0 = nz(r, -6, 6), j = nz(r, -3, 3), v0 = ri(r, -4, 8), x0 = ri(r, -3, 5), T = ri(r, 2, 4), m = { x0, v0, a0, j };
      const fields = level === 1 ? [num('dv', `השינוי במהירות מ־0 עד ${T} s`, 'm/s', P.velJ(m, T) - v0, { cat: 'calculus' }), num('v', `v(${T})`, 'm/s', P.velJ(m, T), { cat: 'calculus' })] : [num('v', `v(${T})`, 'm/s', P.velJ(m, T), { cat: 'calculus' }), num('x', `x(${T})`, 'm', P.posJ(m, T), { cat: 'calculus' })];
      return { prompt: `התאוצה של גוף תלויה בזמן: ${ltr('a(t) = ' + poly([a0, j]) + ' (m/s²)')}. ${ltr('v₀ = ' + fmt(v0, 1) + ' m/s')}${level === 2 ? `, ${ltr('x₀ = ' + fmt(x0, 1) + ' m')}` : ''}. ${level === 1 ? 'מצאו את שינוי המהירות (שטח מתחת ל־a) ואת המהירות הסופית.' : 'מצאו מהירות ומיקום בסוף.'}`, fields,
        hints: ['התאוצה אינה קבועה: אסור להשתמש ב־' + ltr('v₀ + at') + '.', 'v = v₀ + ∫a dt = ' + ltr('v₀ + a₀t + ½jt²') + '.', level === 2 ? 'x = x₀ + ∫v dt.' : 'שינוי המהירות הוא שטח מתחת ל־a(t): טרפז.'],
        solution: sol([st('מהירות', `v(t) = ${fmt(v0, 1)} + ∫(${poly([a0, j])})dt = ${poly([v0, a0, j / 2])}`, 'אינטגרל של a(t) ועוד v₀', 'גוזרים v ומקבלים a ✓', `v(${T}) = ${fmt(P.velJ(m, T), 2)}`)].concat(level === 2 ? [st('מיקום', `x(t) = ${poly([x0, v0, a0 / 2, j / 6])}`, 'אינטגרל של v ועוד x₀', 'גוזרים x ומקבלים v ✓', `x(${T}) = ${fmt(P.posJ(m, T), 2)}`)] : []), `v(${T}) = ${fmt(P.velJ(m, T), 2)} m/s.`) };
    }
    const kk = ri(r, 1, 2), p = ri(r, 1, 2), q = p + ri(r, 1, 3), j = 2 * kk, v0 = kk * p * q, a0 = -kk * (p + q), x0 = ri(r, -4, 4), m = { x0, v0, a0, j };
    return { prompt: `${ltr('a(t) = ' + poly([a0, j]) + ' (m/s²)')}, ${ltr('v₀ = ' + fmt(v0, 1) + ' m/s')}, ${ltr('x₀ = ' + fmt(x0, 1) + ' m')}. מצאו את שני הרגעים שבהם הגוף עוצר, את ההעתק ביניהם, ואת המיקום ברגע העצירה השנייה.`,
      fields: [num('p', 'עצירה ראשונה', 's', p, { cat: 'calculus' }), num('q', 'עצירה שנייה', 's', q, { cat: 'calculus' }), num('d', 'ההעתק בין שתי העצירות', 'm', P.posJ(m, q) - P.posJ(m, p), { cat: 'calculus' }), num('x', 'המיקום בעצירה השנייה', 'm', P.posJ(m, q), { cat: 'calculus' })],
      hints: ['מצאו v(t) באינטגרציה כולל v₀: ' + ltr('v = ' + poly([v0, a0, j / 2])) + '.', 'עצירה: v = 0, משוואה ריבועית.', 'x(t) מאינטגרל של v; ההעתק הוא ההפרש בין שני ערכי x.'],
      solution: sol([st('מהירות', `v = ${poly([v0, a0, j / 2])}`, 'v₀ + ∫a dt', 'v(0) = v₀ ✓', 'v = 0 ⇒ שורשים'), st('עצירות', `t = ${p}, ${q}`, 'פתרון v = 0', 'שני שורשים חיוביים', `${p} s ו־${q} s`), st('מיקום', `x = ${poly([x0, v0, a0 / 2, j / 6])}`, 'x₀ + ∫v dt', 'x(0) = x₀ ✓', `x(${q}) = ${fmt(P.posJ(m, q), 2)}`)], `עצירות ב־${p}, ${q}; Δx = ${fmt(P.posJ(m, q) - P.posJ(m, p), 2)} m.`) };
  }

  /* ---- 3. סכומי רימן ---- */
  function riemannEx(level, i) {
    const r = rnd(i * 19 + level * 37 + 3);
    if (level === 0) {
      const c = ri(r, 1, 3), b = pick(r, [2, 4]), n = 2, f = t => c * t * t, ex = c * b ** 3 / 3;
      return { prompt: `מהירות הגוף היא ${ltr('v(t) = ' + (c === 1 ? '' : c) + 't² (m/s)')}. בעזרת n = ${n} קטעים שווים בין t = 0 ל־t = ${b} s חשבו את סכום רימן השמאלי ואת הימני כקירוב להעתק.`,
        fields: [num('l', 'סכום שמאלי', 'm', P.riemann(f, 0, b, n, 'left'), { cat: 'calculus' }), num('rr', 'סכום ימני', 'm', P.riemann(f, 0, b, n, 'right'), { cat: 'calculus' })],
        hints: ['Δt = (b − a)/n.', 'שמאלי: ' + ltr('Σ v(tᵢ)Δt') + ' בקצה השמאלי של כל קטע. ימני: בקצה הימני.', 'בדקו: שמאלי קטן מימני כי הפונקציה עולה.'],
        solution: sol([st('רוחב קטע', `Δt = ${b}/${n} = ${fmt(b / n, 2)} s`, 'קטעים שווים', 'nΔt = b', 'Δt'), st('חישוב סכומים', `שמאלי: ${fmt(P.riemann(f, 0, b, n, 'left'), 2)}; ימני: ${fmt(P.riemann(f, 0, b, n, 'right'), 2)}`, 'סכום גבהים כפול Δt', `האמיתי ${fmt(ex, 2)} בין השניים ✓`, 'שמאלי חסר, ימני עודף')], `שמאלי ${fmt(P.riemann(f, 0, b, n, 'left'), 2)}, ימני ${fmt(P.riemann(f, 0, b, n, 'right'), 2)}.`) };
    }
    if (level === 1) {
      const c = ri(r, 1, 3), b = pick(r, [2, 4]), n = 4, f = t => c * t * t, ex = c * b ** 3 / 3, trap = P.riemann(f, 0, b, n, 'trap');
      return { prompt: `${ltr('v(t) = ' + (c === 1 ? '' : c) + 't² (m/s)')}, מ־0 עד ${b} s, n = ${n} קטעים. חשבו את קירוב הטרפז ואת האינטגרל המדויק. האם הטרפז מעריך ביתר או בחסר, ולמה?`,
        fields: [num('t', 'קירוב טרפז', 'm', trap, { cat: 'calculus' }), num('e', 'הערך המדויק ∫v dt', 'm', ex, { cat: 'calculus' }), choice('c', 'הטרפז:', [{ v: 'over', t: 'מעריך ביתר' }, { v: 'under', t: 'מעריך בחסר' }], trap > ex ? 'over' : 'under', { cat: 'concept', wrong: () => 'בפונקציה קעורה כלפי מעלה (כמו t²) המיתר נמצא מעל העקום: חשבו מה זה עושה לשטח.' })],
        hints: ['טרפז: ממוצע הסכום השמאלי והימני.', 'אינטגרל: ' + ltr('∫ct² dt = ct³/3') + '.', 'קעירות: המיתר מעל העקום ⇒ שטח הטרפז גדול מהשטח האמיתי.'],
        solution: sol([st('טרפז', `ממוצע שמאלי (${fmt(P.riemann(f, 0, b, n, 'left'), 3)}) וימני (${fmt(P.riemann(f, 0, b, n, 'right'), 3)})`, 'כל קטע מקורב לטרפז', 'בין שמאלי לימני', `${fmt(trap, 3)}`), st('אינטגרל', `${c}·${b}³/3 = ${fmt(ex, 3)}`, 'משפט יסודי', 'ערך המדויק קטן מהטרפז', 'הטרפז עודף')], `טרפז ${fmt(trap, 2)} לעומת מדויק ${fmt(ex, 2)}.`) };
    }
    if (level === 2) {
      const A = ri(r, 12, 20), b = 3, f = t => A - t * t, ex = A * b - b ** 3 / 3, n = 3;
      return { prompt: `${ltr('v(t) = ' + A + ' ' + M + ' t² (m/s)')} בין t = 0 ל־t = ${b} s. חשבו סכום שמאלי וסכום אמצע עם n = ${n}, והשוו לערך המדויק. איזו שיטה קרובה יותר?`,
        fields: [num('l', 'סכום שמאלי', 'm', P.riemann(f, 0, b, n, 'left'), { cat: 'calculus' }), num('m', 'סכום אמצע', 'm', P.riemann(f, 0, b, n, 'mid'), { cat: 'calculus' }), num('e', 'ערך מדויק', 'm', ex, { cat: 'calculus' }), choice('c', 'השיטה הקרובה יותר:', [{ v: 'mid', t: 'אמצע' }, { v: 'left', t: 'שמאלי' }], Math.abs(P.riemann(f, 0, b, n, 'mid') - ex) < Math.abs(P.riemann(f, 0, b, n, 'left') - ex) ? 'mid' : 'left', { cat: 'concept' })],
        hints: ['Δt = 1 s.', 'אמצע: גבהים ב־0.5, 1.5, 2.5.', 'הפונקציה יורדת: השמאלי מעריך ביתר.'],
        solution: sol([st('גבהים', `שמאלי: v(0), v(1), v(2); אמצע: v(0.5), v(1.5), v(2.5)`, 'הצבה בפונקציה', 'v חיובית בכל הקטע', `שמאלי ${fmt(P.riemann(f, 0, b, n, 'left'), 2)}; אמצע ${fmt(P.riemann(f, 0, b, n, 'mid'), 2)}`), st('מדויק', `${A}·${b} − ${b}³/3 = ${fmt(ex, 2)}`, 'אינטגרל', 'האמצע קרוב', 'אמצע קרוב יותר')], `שמאלי ${fmt(P.riemann(f, 0, b, n, 'left'), 2)}, אמצע ${fmt(P.riemann(f, 0, b, n, 'mid'), 2)}, מדויק ${fmt(ex, 2)}.`) };
    }
    const A = ri(r, 4, 8), B = ri(r, 2, 3), T = 4, f = t => A - B * t * 1.0, n = 4, ex = A * T - B * T * T / 2;
    return { prompt: `${ltr('v(t) = ' + A + ' ' + M + ' ' + B + 't (m/s)')} בין t = 0 ל־t = ${T} s. הגרף חוצה את ציר הזמן. חשבו סכומי רימן שמאלי, ימני וטרפז עם n = ${n}, ואת ההעתק המדויק (שטח חתום).`,
      fields: [num('l', 'שמאלי', 'm', P.riemann(f, 0, T, n, 'left'), { cat: 'calculus' }), num('rr', 'ימני', 'm', P.riemann(f, 0, T, n, 'right'), { cat: 'calculus' }), num('t', 'טרפז', 'm', P.riemann(f, 0, T, n, 'trap'), { cat: 'calculus' }), num('e', 'ההעתק המדויק', 'm', ex, { cat: 'calculus', wrong: v => Math.abs(v - P.pwArea([[0, A], [T, A - B * T]]).total) < 0.05 ? 'זו הדרך הכוללת. ההעתק הוא שטח חתום (סכום עם סימנים).' : null })],
      hints: ['בגרף ישר הטרפז מדויק.', 'חשבו את v בכל נקודת חלוקה, כולל ערכים שליליים.', 'ההעתק: שטח חתום, כלומר מחסרים את החלק שמתחת לציר.'],
      solution: sol([st('ערכי v', `v(0..${T}) = ${[0, 1, 2, 3, 4].map(k => fmt(f(k), 1)).join(', ')}`, 'הצבה', 'v יורדת בקצב קבוע', 'טבלת ערכים'), st('סכומים', `שמאלי ${fmt(P.riemann(f, 0, T, n, 'left'), 2)}, ימני ${fmt(P.riemann(f, 0, T, n, 'right'), 2)}, טרפז ${fmt(P.riemann(f, 0, T, n, 'trap'), 2)}`, 'Σ vΔt', 'טרפז = מדויק לגרף ישר', `מדויק ${fmt(ex, 2)}`)], `טרפז = מדויק = ${fmt(ex, 2)} m.`) };
  }

  /* ---- 4. קריאת נתונים מטבלה: קירובים לנגזרת ולאינטגרל ---- */
  function tableEx(level, i) {
    const r = rnd(i * 23 + level * 41 + 4);
    const cs = [ri(r, 0, 6), nz(r, -4, 6), nz(r, -2, 3)], x = t => evalPoly(cs, t), t0 = ri(r, 2, 4);
    const tbl = ts => `<table class="tbl"><tr><th>t (s)</th>${ts.map(t => `<td>${t}</td>`).join('')}</tr><tr><th>x (m)</th>${ts.map(t => `<td>${fmt(x(t), 2)}</td>`).join('')}</tr></table>`;
    if (level === 0) {
      return { prompt: `נמדדו מיקומי גוף:${tbl([t0, t0 + 2])}מהי המהירות הממוצעת בין שני הרגעים?`, fields: [num('v', 'מהירות ממוצעת', 'm/s', (x(t0 + 2) - x(t0)) / 2, { cat: 'calculus' })], hints: ['Δx/Δt.', 'שיפוע המיתר.', 'שימו לב לסימן.'], solution: sol([st('מיתר', `(${fmt(x(t0 + 2), 2)} − ${fmt(x(t0), 2)})/2`, 'מהירות ממוצעת = שיפוע מיתר', 'יחידות m/s', `${fmt((x(t0 + 2) - x(t0)) / 2, 2)}`)], `v̄ = ${fmt((x(t0 + 2) - x(t0)) / 2, 2)} m/s.`) };
    }
    if (level === 1) {
      const c = (x(t0 + 1) - x(t0 - 1)) / 2, fwd = x(t0 + 1) - x(t0), tr = P.velJ({ x0: 0, v0: cs[1], a0: 2 * cs[2], j: 0 }, t0);
      return { prompt: `נמדדו מיקומי גוף:${tbl([t0 - 1, t0, t0 + 1])}הערכו את המהירות הרגעית ב־t = ${t0} s בשתי דרכים: מיתר קדימה (מ־${t0} ל־${t0 + 1}) ומיתר סימטרי (מ־${t0 - 1} ל־${t0 + 1}). איזו קרובה יותר לנגזרת האמיתית ${ltr(fmt(tr, 2) + ' m/s')}?`,
        fields: [num('f', 'מיתר קדימה', 'm/s', fwd, { cat: 'calculus' }), num('c', 'מיתר סימטרי', 'm/s', c, { cat: 'calculus' }), choice('w', 'הקרובה יותר:', [{ v: 'sym', t: 'הסימטרי' }, { v: 'fwd', t: 'קדימה' }], Math.abs(c - tr) <= Math.abs(fwd - tr) ? 'sym' : 'fwd', { cat: 'concept' })],
        hints: ['כל אחד הוא שיפוע מיתר.', 'מיתר סימטרי מתאזן סביב הנקודה.', 'ל־x ריבועית, הסימטרי מדויק.'], solution: sol([st('חישוב', `קדימה: ${fmt(fwd, 2)}; סימטרי: ${fmt(c, 2)}`, 'שיפוע מיתר', 'הסימטרי שווה למשיק בפולינום ריבועי', 'v(t₀)')], `סימטרי ${fmt(c, 2)} = ${fmt(tr, 2)} (מדויק לריבועית).`) };
    }
    if (level === 2) {
      const a2 = x(t0 + 1) - 2 * x(t0) + x(t0 - 1);
      return { prompt: `נמדדו מיקומי גוף במרווחי 1 s:${tbl([t0 - 1, t0, t0 + 1])}הערכו את התאוצה באמצעות שתי מהירויות ממוצעות (בין ${t0 - 1} ל־${t0} ובין ${t0} ל־${t0 + 1}) והשינוי ביניהן.`,
        fields: [num('v1', `מהירות ממוצעת ${t0 - 1}→${t0}`, 'm/s', x(t0) - x(t0 - 1), { cat: 'calculus' }), num('v2', `מהירות ממוצעת ${t0}→${t0 + 1}`, 'm/s', x(t0 + 1) - x(t0), { cat: 'calculus' }), num('a', 'תאוצה מוערכת', 'm/s²', a2, { cat: 'calculus' })],
        hints: ['שתי מהירויות ממוצעות מתאימות לאמצעי הקטעים.', 'תאוצה: השינוי במהירות חלקי הזמן ביניהן.', 'המרווח בין אמצעי הקטעים הוא 1 s.'], solution: sol([st('מהירויות', `${fmt(x(t0) - x(t0 - 1), 2)} ו־${fmt(x(t0 + 1) - x(t0), 2)} m/s`, 'מיתרים סמוכים', 'יחידות m/s', ''), st('תאוצה', `(${fmt(x(t0 + 1) - x(t0), 2)} − ${fmt(x(t0) - x(t0 - 1), 2)})/1`, 'a = Δv/Δt', 'יחידות m/s²', `${fmt(a2, 2)}`)], `a ≈ ${fmt(a2, 2)} m/s².`) };
    }
    const vs = [0, 1, 2, 3, 4].map(t => cs[1] + 2 * cs[2] * t), Vt = t => cs[1] + 2 * cs[2] * t;
    const trap = P.riemann(Vt, 0, 4, 4, 'trap'), exact = x(4) - x(0), vtab = `<table class="tbl"><tr><th>t (s)</th>${[0, 1, 2, 3, 4].map(t => `<td>${t}</td>`).join('')}</tr><tr><th>v (m/s)</th>${vs.map(v => `<td>${fmt(v, 2)}</td>`).join('')}</tr></table>`;
    const crosses = vs.some(v => v > 0) && vs.some(v => v < 0);
    return { prompt: `נמדדה מהירות של גוף:${vtab}העריכו את ההעתק בין 0 ל־4 s בשיטת הטרפז${crosses ? ' (שימו לב: v חוצה את ציר הזמן, אז השטח חתום), ואת הדרך הכוללת בערך (סכום ערכים מוחלטים של הקטעים החלקיים)' : ''}.`,
      fields: [num('d', 'העתק (טרפז)', 'm', trap, { cat: 'calculus' })].concat(crosses ? [num('s', 'דרך מקורבת (טרפז על |v|)', 'm', P.riemann(t => Math.abs(Vt(t)), 0, 4, 4, 'trap'), { cat: 'concept' })] : []),
      hints: ['כל קטע: ממוצע שתי מהירויות כפול 1 s.', 'סכמו עם סימן להעתק.', crosses ? 'לדרך: הערכים המוחלטים של v בנקודות, אז טרפז.' : 'אין חצייה: הדרך שווה להעתק.'], solution: sol([st('טרפזים', vs.slice(0, 4).map((v, k) => `½(${fmt(v, 1)}+${fmt(vs[k + 1], 1)})`).join(' + '), 'שטח טרפז = ממוצע גבהים כפול רוחב', 'טרפז מדויק לגרף ישר', `${fmt(trap, 2)}`)], `Δx ≈ ${fmt(trap, 2)} m (מדויק: ${fmt(exact, 2)}).`) };
  }

  /* ---- 5. תנאי התחלה (שאלות הפוכות) ---- */
  function initialEx(level, i) {
    const r = rnd(i * 29 + level * 43 + 5);
    const v0 = ri(r, -6, 8), a0 = nz(r, -4, 4), j = nz(r, -2, 2), x0 = ri(r, -5, 6), T = ri(r, 2, 4);
    if (level === 0) {
      const m = { x0: 0, v0, a: a0 };
      return { prompt: `גוף נע בתאוצה קבועה ${ltr('a = ' + fmt(a0, 1) + ' m/s²')}. ברגע ${ltr('t = ' + T + ' s')} מהירותו ${ltr(fmt(P.vel(m, T), 1) + ' m/s')}. מהי מהירותו ההתחלתית?`, fields: [num('v0', 'v₀', 'm/s', v0, { cat: 'law' })], hints: ['v = v₀ + at.', 'פתרו עבור v₀.', 'בדקו: v(0) = v₀.'], solution: sol([st('מבודדים', `v₀ = v − at = ${fmt(P.vel(m, T), 1)} − (${fmt(a0, 1)})·${T}`, 'קבוע האינטגרציה הוא v₀', 'הצבה חוזרת', `${fmt(v0, 1)}`)], `v₀ = ${fmt(v0, 1)} m/s.`) };
    }
    if (level === 1) {
      const m = { x0, v0, a0, j };
      return { prompt: `${ltr('a(t) = ' + poly([a0, j]) + ' (m/s²)')}. ברגע ${ltr('t = ' + T + ' s')} המהירות היא ${ltr(fmt(P.velJ(m, T), 2) + ' m/s')}. מהי המהירות ההתחלתית v₀?`, fields: [num('v0', 'v₀', 'm/s', v0, { cat: 'law' })], hints: ['v(t) = v₀ + ∫a dt.', 'חשבו ∫a dt בין 0 ל־T (שטח מתחת ל־a).', 'v₀ = v(T) − שטח.'], solution: sol([st('שטח', `∫₀ᵀ a dt = ${fmt(P.velJ(m, T) - v0, 2)}`, 'שינוי מהירות', 'יחידות m/s', ''), st('מבודדים', `v₀ = ${fmt(P.velJ(m, T), 2)} − ${fmt(P.velJ(m, T) - v0, 2)}`, 'הקבוע', 'v(0) = v₀', `${fmt(v0, 1)}`)], `v₀ = ${fmt(v0, 1)} m/s.`) };
    }
    if (level === 2) {
      const m = { x0, v0, a: a0 };
      return { prompt: `גוף נע בתאוצה קבועה ${ltr('a = ' + fmt(a0, 1) + ' m/s²')} ובמהירות התחלתית ${ltr('v₀ = ' + fmt(v0, 1) + ' m/s')}. ברגע ${ltr('t = ' + T + ' s')} הוא נמצא ב־${ltr('x = ' + fmt(P.pos(m, T), 2) + ' m')}. איפה הוא היה ברגע t = 0?`, fields: [num('x0', 'x₀', 'm', x0, { cat: 'law' })], hints: ['x = x₀ + v₀t + ½at².', 'מבודדים x₀.', 'x₀ הוא קבוע האינטגרציה השני.'], solution: sol([st('מבודדים', `x₀ = x − v₀T − ½aT²`, 'קבוע השלב השני', 'הצבה בחזרה', `x₀ = ${fmt(x0, 1)}`)], `x₀ = ${fmt(x0, 1)} m.`) };
    }
    const m = { x0, v0, a: a0 }, Vt = P.vel(m, T), Xt = P.pos(m, T);
    return { prompt: `גוף נע בתאוצה קבועה ${ltr('a = ' + fmt(a0, 1) + ' m/s²')}. ברגע ${ltr('t = ' + T + ' s')}: ${ltr('v = ' + fmt(Vt, 2) + ' m/s')} ו־${ltr('x = ' + fmt(Xt, 2) + ' m')}. מצאו את תנאי ההתחלה v₀ ו־x₀, ואת המיקום ב־t = ${T + 2} s.`, fields: [num('v0', 'v₀', 'm/s', v0, { cat: 'law' }), num('x0', 'x₀', 'm', x0, { cat: 'law' }), num('xx', `x(${T + 2})`, 'm', P.pos(m, T + 2), { cat: 'algebra' })],
      hints: ['קודם v₀ מהמהירות, ואז x₀ מהמיקום.', 'v₀ = v − aT; x₀ = x − v₀T − ½aT².', 'אחרי שיש תנאי התחלה, מציבים בכל רגע.'], solution: sol([st('v₀', `v₀ = ${fmt(Vt, 2)} − (${fmt(a0, 1)})·${T}`, 'קבוע ראשון', 'v(0)', `${fmt(v0, 1)}`), st('x₀', `x₀ = ${fmt(Xt, 2)} − ${fmt(v0, 1)}·${T} − ½(${fmt(a0, 1)})·${T}²`, 'קבוע שני', 'x(0)', `${fmt(x0, 1)}`), st('מיקום מבוקש', `x(${T + 2})`, 'משוואת מיקום', 'סבירות', `${fmt(P.pos(m, T + 2), 2)}`)], `v₀=${fmt(v0, 1)}, x₀=${fmt(x0, 1)}.`) };
  }

  /* ---- 6. הבנה מושגית ---- */
  const CONCEPT = [
    [['בגרף x(t) שיפוע המשיק בנקודה מסוימת הוא 3 m/s. מה זה?', [['v', 'המהירות הרגעית באותה נקודה'], ['a', 'התאוצה'], ['d', 'ההעתק']], 'v', 'שיפוע המשיק לגרף x(t) הוא המהירות הרגעית.'],
      ['שטח מתחת לגרף v(t) בין שני רגעים הוא:', [['dx', 'ההעתק (חתום)'], ['a', 'התאוצה'], ['x', 'המיקום הסופי']], 'dx', 'שטח מתחת ל־v הוא ההעתק, לא מיקום.'],
      ['מהי היחידה של שטח מתחת לגרף a(t)?', [['v', 'm/s (שינוי מהירות)'], ['m', 'm'], ['a', 'm/s²']], 'v', '(m/s²)·s = m/s.']],
    [['בגרף v(t) שיפוע המשיק שלילי. מה אפשר להסיק?', [['a', 'התאוצה שלילית'], ['v', 'המהירות שלילית'], ['x', 'הגוף מאט']], 'a', 'שיפוע v הוא a. v עצמה יכולה להיות חיובית או שלילית.'],
      ['x(t) = 5 + 3t². מה v(t)?', [['6t', '6t'], ['5+6t', '5 + 6t'], ['3t', '3t']], '6t', 'הקבוע 5 נעלם בגזירה.'],
      ['a(t) = 4 (קבועה), v₀ = 0. v(t) =', [['4t', '4t'], ['4', '4'], ['2t²', '2t²']], '4t', 'v = v₀ + ∫a dt = 4t.']],
    [['a(t) תלויה בזמן. האם v = v₀ + at נכונה?', [['no', 'לא, צריך לאנטגרל'], ['yes', 'כן תמיד'], ['avg', 'כן אם a ממוצעת']], 'no', 'המשוואה מניחה a קבועה. כשהיא משתנה צריך ∫a dt.'],
      ['בגרף x(t) יש מקסימום מקומי. מה נכון שם?', [['v0', 'v = 0'], ['a0', 'a = 0'], ['x0', 'x = 0']], 'v0', 'במקסימום משיק אופקי: v = 0.'],
      ['אינטגרציה של v(t) נותנת x(t) עד כדי:', [['c', 'קבוע (x₀)'], ['v', 'מהירות'], ['t', 'זמן']], 'c', 'לכן צריך מיקום התחלתי.']],
    [['בגרף v(t) הגוף חוצה את ציר הזמן. שטח חתום כולל לעומת דרך:', [['less', 'העתק קטן מהדרך'], ['eq', 'שווים תמיד'], ['more', 'העתק גדול מהדרך']], 'less', 'חיבור עם סימן מקזז, חיבור מוחלט לא.'],
      ['בסכום רימן של פונקציה יורדת, הסכום השמאלי:', [['over', 'גדול מהאמיתי'], ['under', 'קטן מהאמיתי'], ['eq', 'שווה']], 'over', 'בגרף יורד הקצה השמאלי גבוה.'],
      ['מתי המהירות מקסימלית (פנימית) כש־a(t) משתנה?', [['a0', 'כש־a = 0 ועוברת מחיובית לשלילית'], ['v0', 'כש־v = 0'], ['x0', 'כש־x = 0']], 'a0', 'שיפוע v מתאפס במקסימום שלה.']],
  ];
  function conceptEx(level, i) {
    const [q, opts, ans, why] = CONCEPT[level][i % 3];
    return { prompt: q, fields: [choice('c', 'התשובה', opts.map(([v, t]) => ({ v, t })), ans, { wrong: () => 'חזרו להגדרה: נגזרת = שיפוע, אינטגרל = שטח, והקבוע הוא תנאי התחלה.' })], hints: ['נסו דוגמה פשוטה.', 'מה ההגדרה של הגודל?', 'בדקו יחידות.'], solution: sol([st('מנתחים', q, 'התשובה נובעת מהגדרות', 'דוגמה מספרית', why)], why) };
  }

  /* ---- 7. גרף תאוצה לפי זמן ---- */
  function accGraphEx(level, i) {
    const r = rnd(i * 31 + level * 47 + 6);
    const a1 = ri(r, 2, 6), w = ri(r, 1, 4), t1 = ri(r, 2, 4), t2 = ri(r, 2, 4), t3 = ri(r, 2, 3), v0 = ri(r, -4, 6);
    const pts = level === 0 ? [[0, a1], [t1, a1]] : level === 1 ? [[0, a1], [t1, a1], [t1 + t2, 0]] : level === 2 ? [[0, a1], [t1, 0], [t1 + t2, -w]] : [[0, a1], [t1, 0], [t1 + t2, -w], [t1 + t2 + t3, -w]];
    const A = P.pwArea(pts), T = pts[pts.length - 1][0], vT = v0 + A.net;
    const viz = el => { const pl = Plot({ x: [0, T], y: range(pts.map(p => p[1]).concat(0), 0.2, 4), xLabel: 't (s)', yLabel: 'a (m/s²)', aria: 'גרף תאוצה לפי זמן', h: 190, xStep: 1 }); pl.curve(tt => { for (let k = 0; k < pts.length - 1; k++) if (tt <= pts[k + 1][0]) return pts[k][1] + P.pwSlope(pts, k) * (tt - pts[k][0]); return pts[pts.length - 1][1]; }, 0, T, 'ca'); pts.forEach(p => pl.dot(p[0], p[1], 'dot ca')); el.append(pl.svg); return {}; };
    const fields = [num('dv', `שינוי המהירות בין 0 ל־${T} s`, 'm/s', A.net, { cat: 'calculus' }), num('v', `המהירות ב־t = ${T} s`, 'm/s', vT, { cat: 'calculus' })];
    if (level >= 2) fields.push(num('tm', 'הרגע שבו המהירות מקסימלית', 's', t1, { cat: 'calculus' }), num('vm', 'המהירות המקסימלית', 'm/s', v0 + P.pwArea(pts.slice(0, 2)).net, { cat: 'calculus' }));
    return { viz, prompt: `גרף התאוצה של גוף (קווי למקוטעין) עובר דרך הנקודות ${pts.map(p => ltr(`(${p[0]}, ${p[1]})`)).join(', ')}. מהירותו ההתחלתית ${ltr('v₀ = ' + fmt(v0, 1) + ' m/s')}.`, fields,
      hints: ['שטח מתחת ל־a(t) הוא שינוי המהירות.', 'שטחים חתומים: ערכי a שליליים מקטינים את v.', level >= 2 ? 'v מקסימלית כש־a חוצה אפס מחיובית לשלילית.' : 'v(T) = v₀ + השטח.'],
      solution: sol([st('שטח', `Δv = ${fmt(A.net, 2)} m/s`, 'שטחי מלבנים ומשולשים מתחת ל־a', 'יחידות (m/s²)·s = m/s', ''), st('מהירות', `v(T) = ${fmt(v0, 1)} + ${fmt(A.net, 2)}`, 'v = v₀ + ∫a', 'סבירות', `${fmt(vT, 2)}`)], `Δv = ${fmt(A.net, 2)}, v(${T}) = ${fmt(vT, 2)}.`) };
  }

  /* ---- 8. פרמטרים בתאוצה משתנה (שאלות הפוכות) ---- */
  function paramEx(level, i) {
    const r = rnd(i * 37 + level * 53 + 7);
    if (level === 0) {
      const k = ri(r, 1, 4) * 2, T = ri(r, 2, 4), m = { x0: 0, v0: 0, a0: 0, j: k };
      return { prompt: `התאוצה היא ${ltr('a(t) = kt')} כאשר k קבוע לא ידוע, והגוף יוצא ממנוחה ממקור הצירים. ברגע ${ltr('t = ' + T + ' s')} מהירותו ${ltr(fmt(P.velJ(m, T), 1) + ' m/s')}. מצאו את k ואת המיקום ב־t = ${T}.`, fields: [num('k', 'k', 'm/s³', k, { cat: 'algebra' }), num('x', `x(${T})`, 'm', P.posJ(m, T), { cat: 'calculus' })], hints: ['v = ∫kt dt = kt²/2.', 'פתרו עבור k.', 'x = ∫v dt = kt³/6.'], solution: sol([st('מהירות', 'v = kt²/2', 'אינטגרל של kt עם v₀ = 0', 'v(0) = 0', `k = 2v/T² = ${k}`), st('מיקום', 'x = kt³/6', 'אינטגרל נוסף עם x₀ = 0', 'x(0) = 0', `x(${T}) = ${fmt(P.posJ(m, T), 2)}`)], `k = ${k}, x = ${fmt(P.posJ(m, T), 2)} m.`) };
    }
    if (level === 1) {
      const b = nz(r, -2, 3), c = nz(r, -3, 4), V1 = 3 * b + 2 * c, A1 = 6 * b + 2 * c;
      return { prompt: `${ltr('x(t) = bt³ + ct²')} (m), כאשר b ו־c קבועים לא ידועים. נמדד ${ltr('v(1 s) = ' + fmt(V1, 1) + ' m/s')} ו־${ltr('a(1 s) = ' + fmt(A1, 1) + ' m/s²')}. מצאו את b ואת c, ואת המהירות ב־t = 2 s.`, fields: [num('b', 'b', 'm/s³', b, { cat: 'algebra' }), num('c', 'c', 'm/s²', c, { cat: 'algebra' }), num('v2', 'v(2)', 'm/s', 12 * b + 4 * c, { cat: 'calculus' })], hints: ['גזרו: v = 3bt² + 2ct, a = 6bt + 2c.', 'הציבו t = 1: שתי משוואות בשני נעלמים.', 'חסרו כדי לבודד b.'], solution: sol([st('גוזרים', 'v = 3bt² + 2ct, a = 6bt + 2c', 'נגזרות', '', ''), st('מערכת', `3b + 2c = ${fmt(V1, 1)}, 6b + 2c = ${fmt(A1, 1)}`, 'הצבת t = 1', '', `b = ${b}, c = ${c}`), st('מבוקש', `v(2) = 12b + 4c`, 'הצבה', '', `${fmt(12 * b + 4 * c, 2)}`)], `b = ${b}, c = ${c}.`) };
    }
    const T0 = ri(r, 2, 4), a0 = 2 * T0, j = -2, v0 = ri(r, 0, 5), m = { x0: 0, v0, a0, j };
    const vmax = P.velJ(m, T0), tstop = P.velZerosJ(m).filter(t => t > T0 + 1e-6)[0];
    return { prompt: `${ltr('a(t) = ' + poly([a0, j]) + ' (m/s²)')}, ${ltr('v₀ = ' + fmt(v0, 1) + ' m/s')}. מתי המהירות מקסימלית? מה המהירות המקסימלית? ומתי היא מתאפסת לראשונה אחרי המקסימום?`, fields: [num('t', 'זמן המקסימום', 's', T0, { cat: 'calculus' }), num('v', 'מהירות מקסימלית', 'm/s', vmax, { cat: 'calculus' }), num('s', 'זמן העצירה אחרי המקסימום', 's', tstop, { cat: 'calculus' })], hints: ['מקסימום של v: a = 0.', 'v = v₀ + ∫a dt.', 'עצירה: v = 0, משוואה ריבועית; לוקחים את השורש המאוחר.'], solution: sol([st('מקסימום', `a = 0 ⇒ t = ${T0}`, 'שיפוע v מתאפס', 'a חוצה מחיובית לשלילית', ''), st('v המקסימלית', `v(${T0}) = ${fmt(vmax, 2)}`, 'v = v₀ + a₀t + ½jt²', '', ''), st('עצירה', `v = 0 ⇒ t = ${fmt(tstop, 2)}`, 'פתרון ריבועית', 't > t_max', '')], `t_max = ${T0} s, v_max = ${fmt(vmax, 2)} m/s, עצירה ב־${fmt(tstop, 2)} s.`) };
  }

  const TOPICS = [
    { id: 'concept', title: 'שאלות הבנה', gen: conceptEx, cat: 'concept' }, { id: 'diff', title: 'גזירה: x→v→a', gen: diffEx, cat: 'calculus' }, { id: 'integ', title: 'אינטגרציה: a→v→x', gen: integEx, cat: 'calculus' },
    { id: 'riemann', title: 'סכומי רימן', gen: riemannEx, cat: 'calculus' }, { id: 'table', title: 'קירובים מטבלה', gen: tableEx, cat: 'calculus' }, { id: 'initial', title: 'תנאי התחלה (הפוכות)', gen: initialEx, cat: 'law' },
    { id: 'accgraph', title: 'גרף תאוצה', gen: accGraphEx, cat: 'calculus' }, { id: 'param', title: 'פרמטרים בתאוצה משתנה', gen: paramEx, cat: 'algebra' },
  ];
  const LEVELS = ['בסיסי', 'בינוני', 'מתקדם', 'מבחן'];

  function bankSec(root) {
    let topic = 0, level = 0;
    const holder = h('div', {});
    const tChips = TOPICS.map((t, i) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(i === topic), onclick() { topic = i; mount(); } }, t.title));
    const lChips = LEVELS.map((t, i) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(i === level), onclick() { level = i; mount(); } }, t));
    function mount() {
      tChips.forEach((c, i) => c.setAttribute('aria-pressed', String(i === topic))); lChips.forEach((c, i) => c.setAttribute('aria-pressed', String(i === level)));
      holder.innerHTML = ''; const T = TOPICS[topic], lv = level;
      Lab.Practice(holder, { key: `cal-${T.id}-L${lv}`, title: `${T.title} · רמה ${LEVELS[lv]}`, start: 0, gen: i => Object.assign(T.gen(lv, i), { cat: T.cat }) });
    }
    root.append(h('p', {}, 'שמונה סוגי שאלות: הבנה, גזירה, אינטגרציה, סכומי רימן, טבלאות, תנאי התחלה, גרף תאוצה ופרמטרים; כל אחד בארבע רמות. ניסיון ראשון עצמאי; רמזים לפי הצורך; פתרון מלא רק לפי בקשה.'),
      h('p', { class: 'note' }, 'נושא:'), h('div', { class: 'chips' }, tChips), h('p', { class: 'note' }, 'רמה:'), h('div', { class: 'chips' }, lChips), holder);
    mount();
  }

  const u = Lab.units.find(x => x.id === 'calculus');
  if (u) u.sections.push({ title: 'בנק תרגול מגוון (4 רמות)', render: bankSec });
  Lab.calBank = { TOPICS, LEVELS };
})();
