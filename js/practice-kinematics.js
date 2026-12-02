/* בנק תרגול לקינמטיקה: 8 סוגי שאלות שונים במהותם (הבנה, גרף, הפוכה, נתונים עודפים, בחירת חוק, שני גופים, פרמטרית, משולבת)
   בארבע רמות. הבדלי הרמות הם במבנה השאלה ולא רק במספרים. כל מספר נגזר מהמנוע Phys. */
(function () {
  'use strict';
  const { h, fmt, ltr, Plot, range } = Lab, P = window.Phys;
  const rnd = seed => { let a = (seed * 2654435761 + 12345) >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  const r2 = v => Math.round(v * 100) / 100;
  const st = (title, what, why, check, eq) => ({ title, what, why, check, eq });
  const sol = (steps, short) => steps.concat([st('פתרון קצר בסגנון מבחן', short, 'במבחן כותבים: ציר וכיוון חיובי, נתונים, משוואה, הצבה, תוצאה ובדיקת סבירות.', 'סימן, יחידות וסבירות.')]);
  const num = (id, label, unit, answer, extra = {}) => Object.assign({ id, label, unit, answer: r2(answer), tol: Math.max(0.02, Math.abs(answer) * 0.004), short: label }, extra);
  const choice = (id, label, options, answer, extra = {}) => Object.assign({ id, kind: 'choice', label, options, answer, short: label }, extra);

  /* ---- 1. שאלות הבנה (מושגי) ---- */
  const CONCEPT = [
    [['גוף נע עם v = +4 m/s ו־a = −2 m/s². מה קורה לגודל המהירות?', [['dec', 'קטן (מאט)'], ['inc', 'גדל (מאיץ)'], ['same', 'קבוע']], 'dec', 'v ו־a בסימנים הפוכים: הגוף מאט.'],
      ['בנקודה הגבוהה ביותר בזריקה אנכית (ללא התנגדות אוויר), מהי התאוצה?', [['0', 'אפס'], ['g', 'g כלפי מטה'], ['gu', 'g כלפי מעלה']], 'g', 'התאוצה נשארת g כלפי מטה: רק v מתאפסת.'],
      ['גרף x(t) הוא קו ישר עולה. מה נכון?', [['a', 'v קבועה וחיובית, a = 0'], ['b', 'a קבועה וחיובית'], ['c', 'v = 0']], 'a', 'שיפוע קבוע = מהירות קבועה, ולכן תאוצה אפס.']],
    [['גרף x(t) הוא פרבולה הפתוחה כלפי מטה. מה אפשר להסיק?', [['neg', 'a < 0'], ['pos', 'a > 0'], ['zero', 'a = 0']], 'neg', 'עקמומיות כלפי מטה אומרת ששיפוע (v) יורד, כלומר a שלילית.'],
      ['שטח מתחת לגרף v(t) בין 0 ל־T הוא שלילי. מה זה אומר?', [['d', 'ההעתק שלילי (נטייה לכיוון השלילי)'], ['dist', 'הדרך שלילית'], ['t', 'הזמן שלילי']], 'd', 'השטח החתום הוא ההעתק; דרך אינה שלילית.'],
      ['מהירות ממוצעת של גוף על מסלול שלם היא אפס. מה בהכרח נכון?', [['back', 'הוא חזר לנקודת ההתחלה'], ['stop', 'הוא נשאר במנוחה'], ['v0', 'v = 0 כל הזמן']], 'back', 'Δx = 0, אבל הוא יכול היה לנוע ביניים.']],
    [['שני גופים בתאוצה זהה a וב־v₀ שונות. איך משתנה הפרש המהירויות עם הזמן?', [['const', 'נשאר קבוע'], ['grow', 'גדל'], ['shrink', 'קטן']], 'const', 'v₁ − v₂ = (v₀₁ − v₀₂) כי ה־at מתבטל.'],
      ['אבן A נזרקת כלפי מעלה ואבן B כלפי מטה, באותה מהירות התחלתית ומאותו גובה. איך המהירות בפגיעה בקרקע?', [['same', 'שווה בגודל'], ['A', 'A מהירה יותר'], ['B', 'B מהירה יותר']], 'same', 'A חוזרת לגובה ההתחלה במהירות v₀ כלפי מטה, אז זהה ל־B.'],
      ['גוף במנוחה לרגע (v = 0) ו־a = +3 m/s². מה קורה?', [['move', 'מתחיל לנוע לכיוון החיובי'], ['stay', 'נשאר במנוחה'], ['neg', 'נע לכיוון השלילי']], 'move', 'a ≠ 0 משנה את v מיד.']],
    [['איזו קביעה נכונה? "המשוואות v² = v₀² + 2aΔx"', [['ok', 'נכונות רק כש־a קבועה'], ['all', 'נכונות תמיד'], ['v0', 'נכונות רק כש־v₀ = 0']], 'ok', 'הפיתוח הניח a קבועה.'],
      ['v(t) חוצה את ציר הזמן מלמעלה למטה בזמן t₁. מה קורה לגוף ב־t₁?', [['turn', 'מחליף כיוון, ו־x במקסימום מקומי'], ['stop', 'עוצר לתמיד'], ['acc', 'a = 0']], 'turn', 'שיפוע x עובר מחיובי לשלילי: מקסימום מקומי של x.'],
      ['בגרף x(t) גוף עובר דרך נקודה עם משיק אופקי. מה נכון באותו רגע?', [['v0', 'v = 0'], ['a0', 'a = 0 תמיד'], ['x0', 'x = 0']], 'v0', 'משיק אופקי = שיפוע אפס = v = 0. a אינה חייבת להתאפס.']],
  ];
  function conceptEx(level, i) {
    const [q, opts, ans, why] = CONCEPT[level][i % 3];
    return { prompt: q, fields: [choice('c', 'התשובה', opts.map(([v, t]) => ({ v, t })), ans, { wrong: () => 'חשבו מה v ו־a אומרים בנפרד, ואיך זה נראה בגרף.' })],
      hints: ['נסו לשרטט גרף או לבחור דוגמה מספרית פשוטה.', 'שאלו: מה הגדרת הגודל שנשאל עליו (שיפוע, שטח, סימן)?', 'בדקו כל אפשרות מול ההגדרה, ולא מול האינטואיציה.'], solution: sol([st('מנתחים', q, 'התשובה נובעת מהגדרות ולא מחישוב', 'דוגמה מספרית', why)], why) };
  }

  /* ---- 2. שאלות גרף: v(t) קווי למקוטעין ---- */
  function graphEx(level, i) {
    const r = rnd(i * 17 + level * 31 + 2);
    const v1 = ri(r, 4, 10), w = ri(r, 2, 8), t1 = ri(r, 2, 4), t2 = ri(r, 2, 4), t3 = ri(r, 2, 4), u = ri(r, 2, 6);
    const pts = level === 0 ? [[0, 0], [t1, v1]] : level === 1 ? [[0, v1], [t1, v1], [t1 + t2, 0]] : level === 2 ? [[0, v1], [t1, 0], [t1 + t2, -w], [t1 + t2 + t3, -w]] : [[0, v1], [t1, -w], [t1 + t2, -w], [t1 + t2 + t3, u]];
    const A = P.pwArea(pts), x0 = level === 3 ? ri(r, 2, 8) : 0, T = pts[pts.length - 1][0];
    const aSeg = ri(r, 0, pts.length - 2), sl = P.pwSlope(pts, aSeg);
    const fields = [num('a', `התאוצה בקטע ${aSeg + 1} (בין t = ${pts[aSeg][0]} ל־${pts[aSeg + 1][0]} s)`, 'm/s²', sl, { cat: 'calculus' }), num('d', 'ההעתק הכולל', 'm', A.net, { cat: 'calculus' }), num('s', 'הדרך הכוללת', 'm', A.total, { cat: 'concept' })];
    if (level === 3) fields.push(num('x', `המיקום ב־t = ${T} s אם x₀ = ${x0} m`, 'm', x0 + A.net, { cat: 'calculus' }));
    const viz = el => { const ys = pts.map(p => p[1]).concat(0), pl = Plot({ x: [0, T], y: range(ys), xLabel: 't (s)', yLabel: 'v (m/s)', aria: 'גרף מהירות לפי זמן', h: 190, xStep: 1 }); const f = tt => { for (let k = 0; k < pts.length - 1; k++) if (tt <= pts[k + 1][0]) return pts[k][1] + P.pwSlope(pts, k) * (tt - pts[k][0]); return pts[pts.length - 1][1]; }; pl.curve(f, 0, T, 'cv'); pts.forEach(p => pl.dot(p[0], p[1], 'dot cv')); el.append(pl.svg); return {}; };
    return { viz, prompt: `בגרף מהירות־זמן של גוף על ציר x (קווי למקוטעין) הנקודות הן: ${pts.map(p => ltr(`(${p[0]}, ${p[1]})`)).join(', ')}.` + (level === 3 ? ' ' : ''), fields,
      hints: ['שיפוע הקטע הוא התאוצה, והשטח החתום מתחת לגרף הוא ההעתק.', 'כשהגרף חוצה את ציר הזמן, פצלו לשני משולשים: הדרך מסכמת את הערכים המוחלטים.', 'שטח משולש ½·בסיס·גובה; שטח טרפז ½(v₁+v₂)Δt.'],
      solution: sol([st('שיפוע', 'חישוב (Δv)/(Δt) בקטע', 'תאוצה = שיפוע v(t)', 'סימן מתאים לכיוון הקו', `a = ${fmt(sl, 2)}`), st('העתק', 'סכום שטחים חתומים (טרפזים)', 'שטח מתחת לציר נחשב שלילי', 'אם הגוף חזר, ההעתק קטן מהדרך', `Δx = ${fmt(A.net, 2)}`), st('דרך', A.zeros.length ? `פיצול בחציית אפס ב־t = ${fmt(A.zeros[0], 2)}` : 'אין חציית אפס', 'דרך סוכמת ערכים מוחלטים', 'הדרך ≥ |ההעתק|', `s = ${fmt(A.total, 2)}`)], `a=${fmt(sl, 2)}, Δx=${fmt(A.net, 2)}, s=${fmt(A.total, 2)}.`) };
  }

  /* ---- 3. שאלה הפוכה: מהתוצאה לנתון ---- */
  function inverseEx(level, i) {
    const r = rnd(i * 19 + level * 37 + 3);
    if (level === 0) { const v0 = ri(r, 10, 30), d = ri(r, 20, 80), a = -(v0 * v0) / (2 * d); return { prompt: `מכונית נוסעת ב־${v0} m/s ובולמת עד עצירה בדיוק אחרי ${d} מטר, בתאוצה קבועה. מהי התאוצה?`, fields: [num('a', 'תאוצה', 'm/s²', a, { wrong: v => v > 0 ? 'בבלימה התאוצה הפוכה לכיוון התנועה (שלילית).' : null })], hints: ['נתונים: v₀, v=0, Δx. אין זמן.', 'משוואה בלי t.', `${ltr('v² = v₀² + 2aΔx')}`], solution: sol([st('בוחרים משוואה', 'חסר t, לכן v² = v₀² + 2aΔx', 'לא נתון ולא מבוקש', '—', `0 = ${v0}² + 2a·${d}`), st('מבודדים', 'a = −v₀²/(2Δx)', 'בידוד אלגברי', 'שלילית', `a = ${fmt(a, 2)} m/s²`)], `a = −v₀²/2Δx = ${fmt(a, 2)} m/s².`) }; }
    if (level === 1) { const a = -pick(r, [2, 3, 4, 5]), d = ri(r, 30, 90), v0 = Math.sqrt(-2 * a * d); return { prompt: `קרון בולם בתאוצה ${a} m/s² ועוצר אחרי ${d} מטר. מה הייתה מהירותו ההתחלתית? (תנו גם ב־km/h)`, fields: [num('v', 'מהירות התחלתית', 'm/s', v0), num('k', 'באותה מהירות בקמ״ש', 'km/h', v0 * 3.6, { tol: 0.2 })], hints: ['אותה משוואה, בידוד v₀.', 'v₀ = √(2|a|Δx).', 'המרה: 1 m/s = 3.6 km/h.'], solution: sol([st('משוואה', 'v² = v₀² + 2aΔx עם v=0', 'חסר t', '—', 'v₀² = −2aΔx'), st('מחשבים', 'שורש', 'v₀ חיובית', 'סבירות: מספר בין 10 ל־35 m/s', `v₀ = ${fmt(v0, 2)} m/s = ${fmt(v0 * 3.6, 1)} km/h`)], `v₀ = √(2|a|Δx) = ${fmt(v0, 2)} m/s.`) }; }
    if (level === 2) { const v0 = ri(r, 8, 20), t = ri(r, 3, 6), a = ri(r, 1, 3), x = v0 * t + 0.5 * a * t * t; return { prompt: `גוף יצא מ־x = 0 והגיע ל־x = ${fmt(x, 1)} m אחרי ${t} s בתאוצה קבועה ${a} m/s². מה הייתה מהירותו ההתחלתית?`, fields: [num('v', 'v₀', 'm/s', v0)], hints: ['נתון: Δx, t, a. נעלם: v₀.', 'Δx = v₀t + ½at².', 'בודדו v₀: v₀ = (Δx − ½at²)/t.'], solution: sol([st('משוואה', 'Δx = v₀t + ½at²', 'יש t ו־a, אין v', '—', `${fmt(x, 1)} = v₀·${t} + ½·${a}·${t}²`), st('בידוד', 'v₀ = (Δx − ½at²)/t', 'אלגברה', 'מהירות חיובית וסבירה', `v₀ = ${fmt(v0, 2)} m/s`)], `v₀ = (Δx − ½at²)/t = ${fmt(v0, 2)}.`) }; }
    const v0 = ri(r, 12, 20), tr = pick(r, [0.5, 0.8, 1.0, 1.2]), D = ri(r, 40, 70), a = -(v0 * v0) / (2 * (D - v0 * tr));
    return { prompt: `נהג נוסע ב־${v0} m/s, זמן התגובה שלו ${tr} s (נוסע אז במהירות קבועה), ואז בולם בתאוצה קבועה ועוצר בדיוק ${D} מטר מהנקודה שבה ראה את המכשול. מהי התאוצה? מהי תאוצת הבלימה בזמן אם הוא היה מגיב מיד?`, fields: [num('a', 'תאוצת הבלימה בפועל', 'm/s²', a, { cat: 'law' }), num('b', 'תאוצה נדרשת בלי זמן תגובה (עוצר ב־D)', 'm/s²', -(v0 * v0) / (2 * D))],
      hints: ['שני קטעים: מהירות קבועה ואז תאוצה קבועה. אסור משוואה אחת.', `דרך הבלימה = D − ${ltr('v₀·t_r')}.`, 'לכל קטע משוואה בלי זמן על הדרך שלו.'], solution: sol([st('פיצול', 'קטע 1: x₁ = v₀t_r', 'a אינה קבועה לאורך כל הדרך', '—', `x₁ = ${fmt(v0 * tr, 2)} m`), st('קטע 2', 'דרך בלימה = D − x₁, ואז v² = v₀² + 2aΔx', 'כאן a קבועה', 'שלילית', `a = ${fmt(a, 2)}`), st('השוואה', 'ללא זמן תגובה', 'להבין את מחיר השהיה', 'התאוצה בלי השהיה חלשה יותר', `${fmt(-(v0 * v0) / (2 * D), 2)}`)], `x₁=v₀t_r; a = −v₀²/2(D−x₁) = ${fmt(a, 2)}.`) };
  }

  /* ---- 4. נתונים עודפים ובחירה אילו נתונים רלוונטיים ---- */
  function extraEx(level, i) {
    const r = rnd(i * 23 + level * 41 + 4), m = ri(r, 2, 90), col = pick(r, ['אדומה', 'כחולה', 'ירוקה']), H = ri(r, 10, 80);
    const t = Math.sqrt(2 * H / P.G), v = P.G * t;
    const fields = [choice('n', 'איזה נתון אינו נחוץ לפתרון?', [{ v: 'mass', t: `המסה (${m} ק״ג)` }, { v: 'height', t: `הגובה (${H} מ׳)` }, { v: 'g', t: 'תאוצת הכובד' }], 'mass', { cat: 'law', wrong: () => 'בנפילה חופשית התאוצה אינה תלויה במסה.' }), num('t', 'זמן הנפילה', 's', t), num('v', 'מהירות הפגיעה (גודל)', 'm/s', v)];
    if (level >= 2) fields.push(num('h', `המרחק שעברה בשנייה האחרונה`, 'm', 0.5 * P.G * t * t - 0.5 * P.G * Math.max(0, t - 1) ** 2, { cat: 'algebra' }));
    return { prompt: `כדור ${col} במסה ${m} ק״ג משוחרר ממנוחה מגובה ${H} מטר מעל הקרקע (ללא התנגדות אוויר, g = 9.8 m/s²). ${level >= 3 ? 'הכדור שייך למשחק שנערך ביום שרב.' : ''}`, fields,
      hints: ['שאלו אילו משוואות תנועה תלויות בנתון.', 'נפילה חופשית: a = g, v₀ = 0.', `${ltr('H = ½gt²')}, ${ltr('v = gt')}`], solution: sol([st('בוחרים נתונים', 'המסה והצבע אינם מופיעים במשוואות', 'a = g לכל גוף בנפילה חופשית', '—', 'H = ½gt²'), st('זמן ומהירות', 't = √(2H/g), v = gt', 'משוואות תאוצה קבועה', 'v ≈ 14–40 m/s סביר', `t = ${fmt(t, 2)} s, v = ${fmt(v, 2)} m/s`)], `t = √(2H/g) = ${fmt(t, 2)} s; v = gt = ${fmt(v, 2)} m/s.`) };
  }

  /* ---- 5. בחירת חוק עצמאית ---- */
  function lawEx(level, i) {
    const r = rnd(i * 29 + level * 43 + 5);
    const cases = [
      () => { const v0 = ri(r, 4, 12), a = ri(r, 1, 4), t = ri(r, 3, 8); return { need: 'v', givens: `v₀ = ${v0} m/s, a = ${a} m/s², t = ${t} s`, ask: 'המהירות הסופית', eq: 'v = v₀ + at', ans: v0 + a * t, unit: 'm/s', why: 'אין Δx בנתונים ובמבוקש' }; },
      () => { const v0 = ri(r, 4, 12), a = ri(r, 1, 4), d = ri(r, 20, 60), v = Math.sqrt(v0 * v0 + 2 * a * d); return { need: 'nt', givens: `v₀ = ${v0} m/s, a = ${a} m/s², Δx = ${d} m`, ask: 'המהירות הסופית', eq: 'v² = v₀² + 2aΔx', ans: v, unit: 'm/s', why: 'אין זמן בנתונים ובמבוקש' }; },
      () => { const v0 = ri(r, 4, 12), v = v0 + ri(r, 4, 12), t = ri(r, 3, 8); return { need: 'na', givens: `v₀ = ${v0} m/s, v = ${v} m/s, t = ${t} s`, ask: 'ההעתק', eq: 'Δx = ½(v₀ + v)t', ans: (v0 + v) / 2 * t, unit: 'm', why: 'אין תאוצה בנתונים ובמבוקש' }; },
    ];
    const c = pick(r, cases)();
    const opts = [{ v: 'v', t: 'v = v₀ + at' }, { v: 'x', t: 'Δx = v₀t + ½at²' }, { v: 'nt', t: 'v² = v₀² + 2aΔx' }, { v: 'na', t: 'Δx = ½(v₀ + v)t' }];
    const fields = [choice('l', 'איזו משוואה מתאימה?', opts, c.need, { cat: 'law', wrong: () => 'סמנו אילו משתנים נתונים, מה מבוקש, ואיזה משתנה חסר בשניהם.' }), num('r', c.ask, c.unit, c.ans)];
    return { prompt: `גוף נע בתאוצה קבועה. נתון: ${ltr(c.givens)}. מצאו את ${c.ask}.` + (level >= 2 ? ' (בלי להשתמש במשוואות אחרות מעבר למה שנדרש.)' : ''), fields, sequential: true,
      hints: ['רשמו נתונים, מבוקש, והמשתנה החסר.', 'כל משוואה מחסירה משתנה אחד: בחרו את זו שמחסירה את שאינו מופיע.', c.eq],
      solution: sol([st('בחירת משוואה', c.why, 'משוואה בלי המשתנה החסר חוסכת מציאת נעלם נוסף', 'a קבועה (תנאי שימוש)', c.eq), st('הצבה', 'מציבים נתונים', 'אלגברה', 'יחידות', `${fmt(c.ans, 2)} ${c.unit}`)], `${c.eq} ⇒ ${fmt(c.ans, 2)} ${c.unit}.`) };
  }

  /* ---- 6. שני גופים ---- */
  function meetEx(level, i) {
    const r = rnd(i * 31 + level * 47 + 6);
    const tM = ri(r, 4, 9), vA = ri(r, 0, 4), aA = ri(r, 1, 3), vB = ri(r, 6, 14), tau = level >= 2 ? ri(r, 1, 3) : 0;
    // B נוסע במהירות קבועה ויוצא tau שניות אחרי A ממקום x0B
    const xA = vA * tM + 0.5 * aA * tM * tM, x0B = xA - vB * (tM - tau);
    const A = { x0: 0, v0: vA, a: aA }, B = { x0: x0B - vB * tau, v0: vB, a: 0 };
    const ts = P.meetTimes(A, B).filter(t => t >= tau - 1e-9);
    const firstT = ts[0], xm = P.pos(A, firstT);
    const fields = [num('t', 'זמן המפגש הראשון (מרגע היציאה של A)', 's', firstT), num('x', 'מיקום המפגש', 'm', xm)];
    if (level >= 1) fields.push(num('v', 'מהירות A ברגע המפגש', 'm/s', P.vel(A, firstT)));
    if (level === 3) fields.push(num('d', 'מרחק בין הגופים אחרי עוד 2 s מהמפגש', 'm', Math.abs(P.pos(A, firstT + 2) - (B.x0 + vB * (firstT + 2)))));
    return { prompt: `גוף A יוצא מ־x = 0 במהירות ${vA} m/s ובתאוצה ${aA} m/s². גוף B נע בקבועה ${vB} m/s ${tau ? `ויוצא ${tau} s אחרי A` : 'ויוצא באותו רגע'} מ־x = ${fmt(x0B, 1)} m. מתי ואיפה נפגשים?`, fields,
      hints: ['שעון אחד: t מתחילת התנועה של A.', 'כתבו x_A(t) ו־x_B(t) (עבור B הזמן הוא t − τ), ושוו.', 'התקבלה משוואה ריבועית: בחרו שורש t ≥ τ.'],
      solution: sol([st('מיקומים', `x_A = ${vA}t + ½${aA}t²;  x_B = ${fmt(x0B, 1)} + ${vB}(t − ${tau})`, 'שני גופים, ציר ושעון משותפים', 'B מתחיל בזמן τ', 'תנאי: x_A = x_B'), st('משוואה ריבועית', 'מעבירים אגפים ופותרים', 'מפגש = שוויון מיקום', 'בוחרים t ≥ τ', `t = ${fmt(firstT, 2)} s`), st('בדיקה', 'מציבים בשני הגופים', 'שני הגופים באותו מקום', 'סבירות', `x = ${fmt(xm, 2)} m`)], `x_A=x_B ⇒ t = ${fmt(firstT, 2)} s, x = ${fmt(xm, 2)} m.`) };
  }

  /* ---- 7. פרמטרית ---- */
  function paramEx(level, i) {
    const r = rnd(i * 37 + level * 53 + 7);
    const v0 = ri(r, 6, 20), T = ri(r, 3, 8);
    if (level === 0) { return { prompt: `גוף מתחיל ב־v₀ = ${v0} m/s ויעצור בדיוק אחרי ${T} s בתאוצה קבועה. מהי a?`, fields: [num('a', 'a', 'm/s²', -v0 / T)], hints: ['v(T) = 0.', `0 = v₀ + aT`, `a = −v₀/T`], solution: sol([st('תנאי', 'v(T) = 0', 'עצירה', '—', '0 = v₀ + aT'), st('בידוד', 'a = −v₀/T', 'אלגברה', 'יחידות (m/s)/s = m/s²', `${fmt(-v0 / T, 2)}`)], `a = −v₀/T = ${fmt(-v0 / T, 2)}.`) }; }
    if (level === 1) { const th = P.reversalThreshold(v0, T); return { prompt: `גוף עם v₀ = ${v0} m/s ותאוצה קבועה a (שלילית). מהו הערך הקריטי של a שמעליו (בערך מוחלט) הגוף יחליף כיוון בתוך הקטע 0–${T} s?`, fields: [num('c', 'הערך הקריטי של a', 'm/s²', th), choice('d', 'אם a קטנה (יותר שלילית) מהערך הקריטי הגוף', [{ v: 'rev', t: 'מחליף כיוון בתוך הקטע' }, { v: 'no', t: 'לא מחליף כיוון' }], 'rev')], hints: ['הגוף מחליף כיוון כש־t* < T.', 't* = −v₀/a.', 'השוו t* ל־T.'], solution: sol([st('תנאי', 't* = −v₀/a < T', 'החלפה בתוך הקטע', '—', 'a < −v₀/T'), st('ערך', `−${v0}/${T}`, 'בדיוק בסף: עוצר ב־T ואינו מחליף', 'סימן שלילי', `${fmt(th, 2)}`)], `a < −v₀/T = ${fmt(th, 2)} ⇒ מחליף כיוון.`) }; }
    if (level === 2) { const a = -ri(r, 2, 5), x0 = ri(r, 0, 5), tstar = -v0 / a, xs = x0 + v0 * tstar + 0.5 * a * tstar * tstar, xT = x0 + v0 * T + 0.5 * a * T * T; return { prompt: `גוף נע לאורך ציר: x₀ = ${x0} m, v₀ = ${v0} m/s, a = ${a} m/s². מצאו t* עצירה, x* ואת המיקום ב־T = ${T} s. האם יש החלפת כיוון בתוך הקטע?`, fields: [num('t', 't*', 's', tstar), num('x', 'x*', 'm', xs), num('p', `x(${T})`, 'm', xT), choice('c', 'האם יש החלפת כיוון בקטע?', [{ v: 'y', t: 'כן' }, { v: 'n', t: 'לא' }], tstar < T ? 'y' : 'n')], hints: ['t* = −v₀/a.', 'x* על ידי הצבה ב־x(t).', 'השוו t* ל־T.'], solution: sol([st('עצירה', 't* = −v₀/a', 'v=0', '—', `${fmt(tstar, 2)}`), st('מיקום', 'x(t*)', 'הצבה', 'x* מקסימלי אם v₀>0,a<0', `${fmt(xs, 2)}`)], `t* = ${fmt(tstar, 2)}, x* = ${fmt(xs, 2)}, x(T) = ${fmt(xT, 2)}.`) }; }
    const a = -ri(r, 2, 4), t1 = -v0 / a, d = P.distance({ x0: 0, v0, a }, 0, t1 + 2);
    return { prompt: `גוף עם v₀ = ${v0} m/s ותאוצה ${a} m/s². (א) באיזה ערך של v₀ ישתנה זמן העצירה ל־${T} s אם a נשארת? (ב) מהי הדרך הכוללת ב־${fmt(t1 + 2, 2)} s הראשונות עבור v₀ המקורי?`, fields: [num('v', `v₀ שנותן t* = ${T} s`, 'm/s', -a * T), num('s', 'דרך כוללת', 'm', d)], hints: ['t* = −v₀/a ⇒ v₀ = −at*.', 'פצלו את הדרך: עד העצירה ואחריה.', 'הדרך = |Δx₁| + |Δx₂|.'], solution: sol([st('(א)', 'v₀ = −aT', 'הגדרת עצירה', 'חיובי', `${fmt(-a * T, 2)}`), st('(ב)', 'פיצול ב־t*', 'החלפת כיוון', 'דרך ≥ |העתק|', `${fmt(d, 2)}`)], `v₀ = −aT; דרך = ${fmt(d, 2)}.`) };
  }

  /* ---- 8. משולבת: קינמטיקה + וקטורים ---- */
  function comboEx(level, i) {
    const r = rnd(i * 41 + level * 59 + 8);
    const v1 = ri(r, 4, 10), t1 = ri(r, 2, 5), v2 = ri(r, 4, 10), t2 = ri(r, 2, 5), ang = pick(r, [90, 60, 120, 135, 180]);
    const leg1 = [v1 * t1, 0], leg2 = P.componentsFromAngle(v2 * t2, ang), D = P.vAdd(leg1, leg2), dist = v1 * t1 + v2 * t2, th = P.angleDeg(D[0], D[1]);
    const fields = [num('p', 'הדרך הכוללת', 'm', dist, { cat: 'concept' }), num('d', 'גודל ההעתק', 'm', P.vLen(D), { cat: 'decomp' }), num('v', 'גודל המהירות הממוצעת (|העתק|/זמן)', 'm/s', P.vLen(D) / (t1 + t2), { cat: 'concept' })];
    if (level >= 2) fields.push(num('t', 'כיוון ההעתק מציר +x (נגד כיוון השעון)', '°', th === null ? 0 : th, { cat: 'trig', tol: 0.15 }));
    return { prompt: `מטוס זעיר טס במהירות קבועה ${v1} m/s בכיוון +x במשך ${t1} s, ואז פונה וטס במהירות קבועה ${v2} m/s בזווית ${ang}° מציר +x במשך ${t2} s. חשבו דרך, העתק ומהירות ממוצעת.`, fields,
      hints: ['בכל קטע המהירות קבועה: העתק = v·t כוקטור.', 'חברו וקטורי העתק לפי רכיבים.', 'דרך = סכום האורכים. מהירות ממוצעת וקטורית = העתק/זמן כולל.'], solution: sol([st('העתקי הקטעים', 'Δr = v·t', 'מהירות קבועה: העתק = מהירות כפול זמן', 'כיווני הקטעים', `Δr₁ = (${fmt(leg1[0], 1)}, 0), Δr₂ = (${fmt(leg2[0], 2)}, ${fmt(leg2[1], 2)})`), st('חיבור', 'חיבור רכיבים', 'העתק כולל הוא סכום וקטורי', 'הגודל קטן מהדרך', `|Δr| = ${fmt(P.vLen(D), 2)} m`), st('מהירות ממוצעת', '|Δr|/Δt', 'שונה מגודל מהירות ממוצע (דרך/זמן)', 'v̄ ≤ גודל המהירות הממוצע', `${fmt(P.vLen(D) / (t1 + t2), 2)} m/s`)], `Δr = Δr₁ + Δr₂, |Δr|=${fmt(P.vLen(D), 2)}.`) };
  }

  const TOPICS = [
    { id: 'concept', title: 'שאלות הבנה', gen: conceptEx, cat: 'concept' }, { id: 'graph', title: 'שאלות גרפים', gen: graphEx, cat: 'calculus' }, { id: 'inverse', title: 'שאלות הפוכות (מהתוצאה לנתון)', gen: inverseEx, cat: 'law' },
    { id: 'extra', title: 'נתונים עודפים', gen: extraEx, cat: 'law' }, { id: 'law', title: 'בחירת חוק עצמאית', gen: lawEx, cat: 'law' }, { id: 'meet', title: 'שני גופים', gen: meetEx, cat: 'algebra' },
    { id: 'param', title: 'שאלות פרמטריות', gen: paramEx, cat: 'algebra' }, { id: 'combo', title: 'משולבות: קינמטיקה ווקטורים', gen: comboEx, cat: 'decomp' },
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
      Lab.Practice(holder, { key: `kin-${T.id}-L${lv}`, title: `${T.title} · רמה ${LEVELS[lv]}`, start: 0, gen: i => Object.assign(T.gen(lv, i), { cat: T.cat }) });
    }
    root.append(h('p', {}, 'שמונה סוגי שאלות שונים זה מזה, לא רק במספרים: הבנה, גרפים, הפוכות, נתונים עודפים, בחירת חוק, שני גופים, פרמטרים ושילוב עם וקטורים. כל אחד בארבע רמות. ניסיון ראשון עצמאי; רמזים לפי הצורך; פתרון מלא רק לפי בקשה.'),
      h('p', { class: 'note' }, 'נושא:'), h('div', { class: 'chips' }, tChips), h('p', { class: 'note' }, 'רמה:'), h('div', { class: 'chips' }, lChips), holder);
    mount();
  }

  const u = Lab.units.find(x => x.id === 'kinematics');
  if (u) u.sections.push({ title: 'בנק תרגול מגוון (4 רמות)', render: bankSec });
  Lab.kinBank = { TOPICS, LEVELS };
})();
