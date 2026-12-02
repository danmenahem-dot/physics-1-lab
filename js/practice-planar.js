/* בנק תרגול ליחידה 3 (תנועה במישור): שבעה סוגי שאלות בארבע רמות, כולל שאלות הפוכות. כל תשובה מחושבת ממנוע Phys; הרמות נבדלות במבנה השאלה, לא רק במספרים. */
(function () {
  'use strict';
  const { h, fmt } = Lab, P = window.Phys;
  const T = s => Lab.M.tex(s, false);
  const rnd = seed => { let a = (seed * 2654435761 + 12345) >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const r2 = v => Math.round(v * 100) / 100;
  const st = (title, what, why, check) => ({ title, what, why, check });
  const sol = (steps, short) => steps.concat([st('פתרון קצר בסגנון מבחן', short, 'במבחן כותבים: צירים, נתונים לכל ציר, משוואה, תנאי פיזיקלי, הצבה, תוצאה ובדיקה.', 'יחידות, סימן וסדר גודל.')]);
  const num = (id, label, unit, answer, extra = {}) => Object.assign({ id, label, unit, answer: r2(answer), tol: Math.max(0.03, Math.abs(answer) * 0.006), short: label, cat: 'planar' }, extra);
  const choice = (id, label, options, answer, extra = {}) => Object.assign({ id, kind: 'choice', label, options, answer, short: label, cat: 'concept' }, extra);
  const D = 180 / Math.PI, co = k => (k === 1 ? '' : k);
  const U = { m: '\\ \\mathrm{m}', s: '\\ \\mathrm{s}', ms: '\\ \\mathrm{m/s}', ms2: '\\ \\mathrm{m/s^2}' };

  /* ---- 1. שיגור אופקי ---- */
  function horiz(level, i) {
    const r = rnd(i * 17 + level * 31 + 1);
    const g = level === 0 ? 10 : 9.8, h0 = level === 0 ? pick(r, [5, 20, 45, 80]) : ri(r, 3, 60), v0 = ri(r, 3, 30);
    const p = { v0, th: 0, h0, g }, Tt = P.projFlightTime(p), Rg = P.projRange(p), vf = P.projVel(p, Tt), sp = Math.hypot(...vf), ang = Math.atan2(-vf[1], vf[0]) * D;
    const base = { hints: ['נפילה אנכית: ' + T('h = \\tfrac{1}{2}gT^2') + '. הזמן לא תלוי ב־' + T('v_0') + '.', 'בציר ' + T('x') + ' המהירות קבועה: ' + T('R = v_0 T') + '.', 'מהירות הפגיעה: ' + T('v_y = -gT') + ' ואז פיתגורס.'] };
    if (level <= 1) {
      const fields = [num('T', 'זמן הטיסה', 's', Tt), num('R', 'הטווח האופקי', 'm', Rg)]; if (level === 1) fields.push(num('v', 'מהירות הפגיעה (גודל)', 'm/s', sp), num('ang', 'זווית הפגיעה מתחת לאופק', '°', ang));
      return Object.assign(base, { prompt: `כדור נזרק אופקית במהירות ${T('v_0 = ' + v0 + U.ms)} מגובה ${T('h = ' + h0 + U.m)} מעל קרקע אופקית (${T('g = ' + g + U.ms2)}, בלי התנגדות אוויר). מצאו את זמן הטיסה ואת הטווח${level === 1 ? ', ואת גודל וכיוון מהירות הפגיעה' : ''}.`, fields,
        solution: sol([st('זמן נפילה', T(`T = \\sqrt{2h/g} = \\sqrt{2\\cdot ${h0}/${g}} = ${fmt(Tt, 3)}${U.s}`), 'בציר ' + 'y' + ' תנועה בתאוצה קבועה מהמנוחה האנכית', 'יחידות: ' + T('\\sqrt{\\mathrm{m}/(\\mathrm{m/s^2})} = \\mathrm{s}')), st('טווח', T(`R = v_0T = ${v0}\\cdot ${fmt(Tt, 3)} = ${fmt(Rg, 2)}${U.m}`), 'בציר x אין תאוצה', 'הטווח גדל עם v0 ועם h')].concat(level === 1 ? [st('מהירות פגיעה', T(`v_y = -gT = ${fmt(vf[1], 2)},\\ |\\vec v| = ${fmt(sp, 2)}${U.ms},\\ \\varphi = ${fmt(ang, 1)}^\\circ`), 'פיתגורס על הרכיבים', 'גודל גדול מ־v0')] : []), `T = ${fmt(Tt, 2)} s, R = ${fmt(Rg, 2)} m.`) });
    }
    if (level === 2) {
      const Rt = ri(r, 10, 60), h2 = ri(r, 5, 40), T2 = Math.sqrt(2 * h2 / 9.8), v2 = Rt / T2, a2 = Math.atan2(9.8 * T2, v2) * D;
      return Object.assign(base, { prompt: `כדור נזרק אופקית מגובה ${T('h = ' + h2 + U.m)} ונוחת במרחק אופקי ${T('R = ' + Rt + U.m)} (${T('g = 9.8' + U.ms2)}). מה הייתה מהירות הזריקה? באיזו זווית מתחת לאופק הוא פוגע בקרקע?`,
        fields: [num('v0', 'מהירות הזריקה', 'm/s', v2), num('ang', 'זווית הפגיעה מתחת לאופק', '°', a2)],
        solution: sol([st('זמן מהגובה', T(`T = \\sqrt{2h/g} = ${fmt(T2, 3)}${U.s}`), 'הזמן נקבע על ידי h בלבד', 'T חיובי'), st('מהירות מהטווח', T(`v_0 = R/T = ${Rt}/${fmt(T2, 3)} = ${fmt(v2, 2)}${U.ms}`), 'בודדים את v0 מ־R = v0T', 'סדר גודל הגיוני'), st('זווית', T(`\\tan\\varphi = v_y/v_x = gT/v_0 \\Rightarrow \\varphi = ${fmt(a2, 1)}^\\circ`), 'יחס הרכיבים', 'זווית בין 0 ל־90')], `v0 = ${fmt(v2, 2)} m/s.`) });
    }
    const v3 = ri(r, 4, 20), h3 = ri(r, 10, 60), p3 = { v0: v3, th: 0, h0: h3, g: 9.8 }, T3 = P.projFlightTime(p3), xh = v3 * T3 / 2, tHalf = xh / v3, yHalf = P.projPos(p3, tHalf)[1];
    return Object.assign(base, { prompt: `כדור נזרק אופקית במהירות ${T('v_0 = ' + v3 + U.ms)} מגובה ${T('h = ' + h3 + U.m)} (${T('g = 9.8' + U.ms2)}). באיזה גובה מעל הקרקע יהיה הכדור כשהוא עובר מחצית מהטווח האופקי, ומהי מהירותו (גודל) ברגע הזה?`,
      fields: [num('T', 'זמן הטיסה הכולל', 's', T3), num('y', 'הגובה כשעבר חצי מהטווח', 'm', yHalf), num('v', 'גודל המהירות באותו רגע', 'm/s', P.projSpeed(p3, tHalf))],
      solution: sol([st('זמן כולל', T(`T = ${fmt(T3, 3)}${U.s}`), 'מהגובה', 'חיובי'), st('חצי טווח', T(`x = R/2 \\Rightarrow t = T/2 = ${fmt(tHalf, 3)}${U.s}`), 'בציר x המהירות קבועה ולכן חצי מרחק = חצי זמן', 'חצי מהזמן'), st('גובה ומהירות', T(`y = h - \\tfrac{1}{2}gt^2 = ${fmt(yHalf, 2)}${U.m},\\ v = \\sqrt{v_0^2 + (gt)^2} = ${fmt(P.projSpeed(p3, tHalf), 2)}${U.ms}`), 'הצבת t במשוואות', 'הגובה בין 0 ל־h')], `y = ${fmt(yHalf, 2)} m.`) });
  }

  /* ---- 2. שיגור בזווית ---- */
  function oblique(level, i) {
    const r = rnd(i * 23 + level * 37 + 2);
    const g = level === 0 ? 10 : 9.8, th = level === 0 ? pick(r, [30, 45, 60]) : ri(r, 20, 70), v0 = ri(r, 8, 40), h0 = level >= 2 ? ri(r, 3, 30) : 0;
    const p = { v0, th, h0, g }, Tt = P.projFlightTime(p), Rg = P.projRange(p), Hh = P.projApexHeight(p);
    const base = { hints: ['מפרקים: ' + T('v_{0x} = v_0\\cos\\theta,\\ v_{0y} = v_0\\sin\\theta') + '.', 'בשיא ' + T('v_y = 0') + '. בנחיתה ' + T('y = 0') + (h0 ? ' (משוואה ריבועית ב־t)' : ' (T = 2v0y/g)') + '.', 'הטווח הוא ' + T('v_{0x}T') + '.'] };
    if (level <= 1) {
      return Object.assign(base, { prompt: `קליע משוגר מהקרקע במהירות ${T('v_0 = ' + v0 + U.ms)} בזווית ${T('\\theta = ' + th + '^\\circ')} מעל האופק (${T('g = ' + g + U.ms2)}). מצאו זמן טיסה, גובה מקסימלי וטווח.`,
        fields: [num('T', 'זמן הטיסה', 's', Tt), num('H', 'הגובה המקסימלי', 'm', Hh), num('R', 'הטווח', 'm', Rg)],
        solution: sol([st('רכיבים', T(`v_{0x} = ${fmt(v0 * Math.cos(th / D), 2)},\\ v_{0y} = ${fmt(v0 * Math.sin(th / D), 2)}${U.ms}`), 'פירוק לפי הזווית', 'סכום ריבועים = v0²'), st('זמן וגובה', T(`T = 2v_{0y}/g = ${fmt(Tt, 3)}${U.s},\\ H = v_{0y}^2/2g = ${fmt(Hh, 2)}${U.m}`), 'שיא: vy = 0; נחיתה: סימטרי', 'H > 0'), st('טווח', T(`R = v_{0x}T = ${fmt(Rg, 2)}${U.m}`), 'x קבועה', 'R = v0² sin2θ / g')], `T = ${fmt(Tt, 2)} s, H = ${fmt(Hh, 2)} m, R = ${fmt(Rg, 2)} m.`) });
    }
    if (level === 2) {
      const vf = P.projVel(p, Tt), sp = Math.hypot(...vf), ang = Math.atan2(-vf[1], vf[0]) * D;
      return Object.assign(base, { prompt: `כדור נבעט מגג בגובה ${T('h_0 = ' + h0 + U.m)} במהירות ${T('v_0 = ' + v0 + U.ms)} בזווית ${T('\\theta = ' + th + '^\\circ')} מעל האופק (${T('g = 9.8' + U.ms2)}). הוא נוחת על הקרקע. מצאו את זמן הטיסה (הפתרון החיובי של משוואה ריבועית), את הטווח, ואת גודל מהירות הפגיעה.`,
        fields: [num('T', 'זמן הטיסה', 's', Tt), num('R', 'הטווח', 'm', Rg), num('v', 'גודל מהירות הפגיעה', 'm/s', sp), num('ang', 'זווית הפגיעה מתחת לאופק', '°', ang)],
        solution: sol([st('משוואת נחיתה', T(`0 = ${h0} + ${fmt(v0 * Math.sin(th / D), 2)}\\,t - 4.9\\,t^2`), 'y = 0 בנחיתה', 'משוואה ריבועית'), st('פתרון', T(`T = ${fmt(Tt, 3)}${U.s}`), 'נוסחת השורשים; הפתרון השלילי נפסל', 'T > 0'), st('טווח ומהירות', T(`R = ${fmt(Rg, 2)}${U.m},\\ v = ${fmt(sp, 2)}${U.ms},\\ \\varphi = ${fmt(ang, 1)}^\\circ`), 'פיתגורס על vx ו־vy בנחיתה', 'המהירות גדולה מ־v0 כי הגוף ירד מתחת לגובה השיגור')], `T = ${fmt(Tt, 2)} s.`) });
    }
    const tq = Math.round(Tt * 0.3 * 10) / 10 || 0.5, pos = P.projPos(p, tq), vel = P.projVel(p, tq), ys = Math.round((h0 + (Hh - h0) * 0.6) * 10) / 10, roots = P.quadRoots(0.5 * g, -v0 * Math.sin(th / D), ys - h0).filter(t => t >= 0);
    return Object.assign(base, { prompt: `קליע משוגר מגובה ${T('h_0 = ' + h0 + U.m)} במהירות ${T('v_0 = ' + v0 + U.ms)} בזווית ${T('\\theta = ' + th + '^\\circ')} (${T('g = ' + g + U.ms2)}). (א) מצאו מקום ומהירות ברגע ${T('t = ' + tq + U.s)}. (ב) באילו שני רגעים הקליע נמצא בגובה ${T('y = ' + ys + U.m)}?`,
      fields: [num('x', 'x ברגע t', 'm', pos[0]), num('y', 'y ברגע t', 'm', pos[1]), num('vy', 'v_y ברגע t', 'm/s', vel[1]), num('t1', 'הרגע המוקדם (עולה)', 's', roots[0]), num('t2', 'הרגע המאוחר (יורד)', 's', roots[roots.length - 1])],
      solution: sol([st('מקום ומהירות', T(`x = ${fmt(pos[0], 2)},\\ y = ${fmt(pos[1], 2)},\\ v_y = ${fmt(vel[1], 2)}`), 'הצבת t במשוואות הצירים', 'סימן v_y מעיד אם עולה או יורד'), st('גובה נתון', T(`${ys} = ${h0} + v_{0y}t - \\tfrac{1}{2}gt^2`), 'משוואה ריבועית ב־t', 'שני פתרונות חיוביים: בעלייה ובירידה'), st('פתרון', T(`t_1 = ${fmt(roots[0], 3)},\\ t_2 = ${fmt(roots[roots.length - 1], 3)}`), 'נוסחת השורשים', 'סכום הזמנים = 2·t_שיא')], `t1 = ${fmt(roots[0], 2)}, t2 = ${fmt(roots[roots.length - 1], 2)}.`) });
  }

  /* ---- 3. שאלות הפוכות: פגיעה ביעד ---- */
  function hit(level, i) {
    const r = rnd(i * 29 + level * 41 + 3);
    const g = level === 0 ? 10 : 9.8, v0 = ri(r, 12, 40);
    const base = { hints: ['מציבים את היעד במשוואת המסלול, או (ליעד על הקרקע) ב־' + T('R = v_0^2\\sin2\\theta/g') + '.', 'זוויות משלימות נותנות אותו טווח: ' + T('\\theta_1 + \\theta_2 = 90^\\circ') + '.', 'לבדיקה: מציבים בחזרה את הזווית ומחשבים y בטווח X.'] };
    if (level === 0) {
      const th1 = ri(r, 15, 40), X = r2(P.projRange({ v0, th: th1, h0: 0, g }));
      const A = P.anglesToHit(v0, X, 0, g);
      return Object.assign(base, { prompt: `יעד על הקרקע במרחק ${T('X = ' + fmt(X, 2) + U.m)}. קליע משוגר מהקרקע במהירות ${T('v_0 = ' + v0 + U.ms)} (${T('g = ' + g + U.ms2)}). מצאו את שתי זוויות השיגור (בתחום 0 עד 90 מעלות) שפוגעות ביעד.`,
        fields: [num('a1', 'הזווית הקטנה', '°', A[0], { tol: 0.15 }), num('a2', 'הזווית הגדולה', '°', A[A.length - 1], { tol: 0.15 })],
        solution: sol([st('משוואת הטווח', T(`\\sin 2\\theta = \\dfrac{gX}{v_0^2} = ${fmt(g * X / (v0 * v0), 4)}`), 'מבודדים sin2θ', 'הערך בין 0 ל־1 (אחרת היעד מחוץ לטווח)'), st('שני פתרונות', T(`\\theta_1 = ${fmt(A[0], 2)}^\\circ,\\ \\theta_2 = ${fmt(A[A.length - 1], 2)}^\\circ`), 'sin x = sin(180° − x)', 'הסכום 90°')], `θ = ${fmt(A[0], 1)}° או ${fmt(A[A.length - 1], 1)}°.`) });
    }
    if (level === 1) {
      const th = ri(r, 25, 65), X = ri(r, 20, 90), vv = P.speedToHit(th, X, 0, g);
      return Object.assign(base, { prompt: `יעד על הקרקע במרחק ${T('X = ' + X + U.m)}. קליע משוגר מהקרקע בזווית ${T('\\theta = ' + th + '^\\circ')} (${T('g = 9.8' + U.ms2)}). איזו מהירות שיגור נדרשת? כמה זמן יימשך הטיסה?`,
        fields: [num('v0', 'מהירות השיגור הנדרשת', 'm/s', vv), num('T', 'זמן הטיסה', 's', P.projFlightTime({ v0: vv, th, h0: 0, g }))],
        solution: sol([st('בידוד המהירות', T(`v_0^2 = \\dfrac{gX}{\\sin 2\\theta} = ${fmt(vv * vv, 2)}`), 'מהטווח R = X', 'חיובי'), st('מהירות וזמן', T(`v_0 = ${fmt(vv, 2)}${U.ms},\\ T = 2v_0\\sin\\theta/g`), 'שורש ואז זמן טיסה', 'T = X/(v0 cosθ)')], `v0 = ${fmt(vv, 2)} m/s.`) });
    }
    if (level === 2) {
      const th = ri(r, 30, 60), X = ri(r, 20, 60), Y = ri(r, 2, 15), vv = P.speedToHit(th, X, Y, g);
      if (vv == null) return hit(level, i + 997);
      return Object.assign(base, { prompt: `יעד בגובה ${T('Y = ' + Y + U.m)} ובמרחק אופקי ${T('X = ' + X + U.m)} מנקודת השיגור (על הקרקע). הקליע משוגר בזווית ${T('\\theta = ' + th + '^\\circ')} (${T('g = 9.8' + U.ms2)}). מצאו את מהירות השיגור הנדרשת, ואת זמן ההגעה ליעד.`,
        fields: [num('v0', 'מהירות השיגור הנדרשת', 'm/s', vv), num('t', 'זמן ההגעה ליעד', 's', X / (vv * Math.cos(th / D)))],
        solution: sol([st('מציבים את היעד במסלול', T(`Y = X\\tan\\theta - \\dfrac{gX^2}{2v_0^2\\cos^2\\theta}`), 'משוואת המסלול', 'Y מתחת לפרבולה'), st('מבודדים את v0', T(`v_0 = \\sqrt{\\dfrac{gX^2}{2\\cos^2\\theta\\,(X\\tan\\theta - Y)}} = ${fmt(vv, 2)}${U.ms}`), 'העברת איברים וחלוקה', 'המכנה חייב להיות חיובי'), st('זמן', T(`t = \\dfrac{X}{v_0\\cos\\theta}`), 'x קבועה במהירות vx', 'חיובי')], `v0 = ${fmt(vv, 2)} m/s.`) });
    }
    let X, Y, A;
    for (let k = 0; k < 40; k++) { X = ri(r, 25, 70); Y = ri(r, 3, 20); A = P.anglesToHit(v0, X, Y, g); if (A.length === 2 && A[0] > 0 && A[1] < 89) break; r(); }
    if (!A || A.length < 2) return hit(level, i + 991);
    return Object.assign(base, { prompt: `יעד בגובה ${T('Y = ' + Y + U.m)} ובמרחק אופקי ${T('X = ' + X + U.m)}. מהירות השיגור ${T('v_0 = ' + v0 + U.ms)} (${T('g = 9.8' + U.ms2)}, שיגור מהקרקע). מצאו את שתי זוויות השיגור שפוגעות ביעד. (הדרכה: מציבים ${T('u = \\tan\\theta')} ומקבלים משוואה ריבועית.)`,
      fields: [num('a1', 'הזווית הקטנה', '°', A[0], { tol: 0.2 }), num('a2', 'הזווית הגדולה', '°', A[1], { tol: 0.2 })],
      solution: sol([st('משוואת המסלול עם u = tanθ', T(`K u^2 - X u + (Y + K) = 0,\\ K = \\dfrac{gX^2}{2v_0^2} = ${fmt(9.8 * X * X / (2 * v0 * v0), 3)}`), 'זהות 1/cos² = 1 + tan²', 'משוואה ריבועית'), st('שורשים', T(`u = \\dfrac{X \\pm \\sqrt{X^2 - 4K(Y+K)}}{2K}`), 'נוסחת השורשים', 'דיסקרימיננטה חיובית: שתי זוויות'), st('זוויות', T(`\\theta = ${fmt(A[0], 2)}^\\circ,\\ ${fmt(A[1], 2)}^\\circ`), 'arctan של כל שורש', 'בדיקה: הצבה במסלול נותנת y = Y')], `θ = ${fmt(A[0], 1)}° או ${fmt(A[1], 1)}°.`) });
  }

  /* ---- 4. תנועה מעגלית ---- */
  function circ(level, i) {
    const r = rnd(i * 19 + level * 43 + 4);
    const base = { hints: ['קשרים: ' + T('v = \\omega r,\\ \\omega = 2\\pi/T,\\ a_r = v^2/r = \\omega^2 r') + '.', 'התאוצה הרדיאלית מכוונת למרכז.', 'כש־ω משתנה יש גם ' + T('a_t = \\alpha r') + ', ומחברים בפיתגורס.'] };
    if (level === 0) {
      const rr = ri(r, 1, 8) / 2, Tp = ri(r, 2, 10) / 2, w = 2 * Math.PI / Tp, v = w * rr;
      return Object.assign(base, { prompt: `גוף נע בתנועה מעגלית קצובה ברדיוס ${T('r = ' + rr + U.m)} וזמן מחזור ${T('T = ' + Tp + U.s)}. מצאו מהירות זוויתית, מהירות קווית ותאוצה רדיאלית.`,
        fields: [num('w', 'מהירות זוויתית', 'rad/s', w), num('v', 'מהירות קווית', 'm/s', v), num('a', 'תאוצה רדיאלית', 'm/s²', v * v / rr)],
        solution: sol([st('מהירות זוויתית', T(`\\omega = 2\\pi/T = ${fmt(w, 3)}\\ \\mathrm{rad/s}`), 'סיבוב שלם הוא 2π', 'rad/s'), st('קווית ותאוצה', T(`v = \\omega r = ${fmt(v, 3)}${U.ms},\\ a_r = v^2/r = ${fmt(v * v / rr, 2)}${U.ms2}`), 'v = ωr; a = v²/r', 'כיוון: למרכז')], `ω = ${fmt(w, 2)}, v = ${fmt(v, 2)}, a = ${fmt(v * v / rr, 2)}.`) });
    }
    if (level === 1) {
      const v = ri(r, 5, 30), rr = ri(r, 10, 100), a = v * v / rr, Tp = 2 * Math.PI * rr / v;
      return Object.assign(base, { prompt: `מכונית נוסעת במהירות קבועה ${T('v = ' + v + U.ms)} בעיקול מעגלי ברדיוס ${T('r = ' + rr + U.m)}. מהי התאוצה הרדיאלית (ביחידות m/s² ובמכפלות של g = 9.8)? כמה זמן לוקח מעגל שלם (אילו המשיכה)?`,
        fields: [num('a', 'תאוצה רדיאלית', 'm/s²', a), num('g', 'באיזו מכפלה של g', '', a / 9.8), num('T', 'זמן מחזור', 's', Tp)],
        solution: sol([st('תאוצה', T(`a_r = v^2/r = ${fmt(a, 2)}${U.ms2}`), 'נוסחת התאוצה הרדיאלית', 'למרכז'), st('מחזור', T(`T = 2\\pi r/v = ${fmt(Tp, 2)}${U.s}`), 'היקף חלקי מהירות', 'חיובי')], `a = ${fmt(a, 2)} m/s².`) });
    }
    if (level === 2) {
      const rr = ri(r, 20, 120), am = pick(r, [2, 3, 4, 5]), v = Math.sqrt(am * rr);
      return Object.assign(base, { prompt: `בעיקול ברדיוס ${T('r = ' + rr + U.m)} מותר להגיע לתאוצה רדיאלית לכל היותר ${T('a_{max} = ' + am + U.ms2)}. (א) מהי המהירות המקסימלית בעיקול? (ב) ברגע שהמכונית במהירות זו היא גם מאיצה בתאוצה משיקית ${T('a_t = ' + am + U.ms2)}. מהי התאוצה הכוללת, ובאיזו זווית היא נמצאת ביחס למשיק (למהירות)?`,
        fields: [num('v', 'מהירות מקסימלית', 'm/s', v), num('a', 'התאוצה הכוללת', 'm/s²', am * Math.SQRT2), num('ang', 'הזווית בין התאוצה הכוללת למשיק', '°', 45)],
        solution: sol([st('מהירות', T(String.raw`v = \sqrt{a_{max} r} = ${fmt(v, 2)}${U.ms}`), 'a = v²/r מבודדים את v', 'חיובי'), st('תאוצה כוללת', T(String.raw`a = \sqrt{a_r^2 + a_t^2} = ${fmt(am * Math.SQRT2, 2)}${U.ms2}`), 'רכיבים מאונכים', 'גדולה מכל רכיב'), st('זווית', T(String.raw`\tan\psi = a_r/a_t = 1 \Rightarrow \psi = 45^\circ`), 'שני הרכיבים שווים', '45° בדיוק')], `v = ${fmt(v, 2)} m/s.`) });
    }
    const rr = ri(r, 1, 5), w0 = ri(r, 1, 4), al = ri(r, 1, 4) / 2, t = ri(r, 1, 4), w = w0 + al * t, v = w * rr, ar = w * w * rr, at = al * rr;
    return Object.assign(base, { prompt: `גוף במסלול מעגלי ברדיוס ${T('r = ' + rr + U.m)} מתחיל במהירות זוויתית ${T('\\omega_0 = ' + w0 + '\\ \\mathrm{rad/s}')} ומאיץ בתאוצה זוויתית קבועה ${T('\\alpha = ' + al + '\\ \\mathrm{rad/s^2}')}. ברגע ${T('t = ' + t + U.s)} מצאו: מהירות קווית, תאוצה רדיאלית, תאוצה משיקית ותאוצה כוללת.`,
      fields: [num('v', 'מהירות קווית', 'm/s', v), num('ar', 'תאוצה רדיאלית', 'm/s²', ar), num('at', 'תאוצה משיקית', 'm/s²', at), num('a', 'תאוצה כוללת', 'm/s²', Math.hypot(ar, at))],
      solution: sol([st('מהירות זוויתית', T(`\\omega = \\omega_0 + \\alpha t = ${fmt(w, 2)}\\ \\mathrm{rad/s}`), 'תאוצה זוויתית קבועה', 'rad/s'), st('מהירות קווית', T(`v = \\omega r = ${fmt(v, 2)}${U.ms}`), 'v = ωr', 'm/s'), st('רדיאלית ומשיקית', T(`a_r = \\omega^2 r = ${fmt(ar, 2)},\\ a_t = \\alpha r = ${fmt(at, 2)}${U.ms2}`), 'שני הרכיבים', 'מאונכים'), st('כוללת', T(`a = \\sqrt{a_r^2 + a_t^2} = ${fmt(Math.hypot(ar, at), 2)}${U.ms2}`), 'פיתגורס', 'גדולה מכל רכיב')], `a = ${fmt(Math.hypot(ar, at), 2)} m/s².`) });
  }

  /* ---- 5. תנועה יחסית ---- */
  function rel(level, i) {
    const r = rnd(i * 13 + level * 47 + 5);
    const base = { hints: ['מחברים וקטורית: ' + T('\\vec v_G = \\vec v_b + \\vec u') + '. מפרקים לצירים.', 'זמן חצייה נקבע לפי המהירות בציר החוצה.', 'סחף = מהירות לאורך הזרם כפול זמן.'] };
    if (level === 0) {
      const vb = ri(r, 3, 8), u = ri(r, 1, 6), W = ri(r, 4, 20) * 10, c = P.riverCross(vb, u, W).perp;
      return Object.assign(base, { prompt: `סירה שומרת על כיוון ניצב לגדות, במהירות ${T('v_b = ' + vb + U.ms)} ביחס למים. רוחב הנהר ${T('W = ' + W + U.m)} ומהירות הזרם ${T('u = ' + u + U.ms)}. מצאו זמן חצייה, סחף לאורך הגדה ומהירות הסירה ביחס לגדה.`,
        fields: [num('T', 'זמן חצייה', 's', c.T), num('d', 'הסחף', 'm', c.drift), num('v', 'מהירות ביחס לגדה', 'm/s', c.vGround)],
        solution: sol([st('זמן', T(`T = W/v_b = ${fmt(c.T, 2)}${U.s}`), 'הזרם לא משפיע על הציר החוצה', 'חיובי'), st('סחף', T(`\\Delta x = uT = ${fmt(c.drift, 2)}${U.m}`), 'בציר הזרם הסירה נעה כמו הזרם', 'כיוון הזרם'), st('מהירות', T(`v = \\sqrt{v_b^2 + u^2} = ${fmt(c.vGround, 2)}${U.ms}`), 'חיבור וקטורים מאונכים', 'גדולה מכל אחד')], `T = ${fmt(c.T, 2)} s.`) });
    }
    if (level === 1) {
      const vb = ri(r, 5, 10), u = ri(r, 1, vb - 1), W = ri(r, 4, 20) * 10, c = P.riverCross(vb, u, W).straight;
      return Object.assign(base, { prompt: `סירה במהירות ${T('v_b = ' + vb + U.ms)} ביחס למים חוצה נהר ברוחב ${T('W = ' + W + U.m)} עם זרם ${T('u = ' + u + U.ms)}. הסירה צריכה להגיע בדיוק לנקודה שממול. באיזו זווית מהניצב (נגד הזרם) יש להיגרות, מה מהירותה ביחס לגדה, וכמה זמן החצייה?`,
        fields: [num('phi', 'הזווית מהניצב', '°', c.headUpstreamDeg, { tol: 0.1 }), num('v', 'מהירות ביחס לגדה', 'm/s', c.vGround), num('T', 'זמן חצייה', 's', c.T)],
        solution: sol([st('תנאי סחף אפס', T(`u = v_b\\sin\\varphi \\Rightarrow \\varphi = ${fmt(c.headUpstreamDeg, 2)}^\\circ`), 'רכיב הזרם מבוטל', 'u < v_b'), st('מהירות וזמן', T(`v_G = v_b\\cos\\varphi = ${fmt(c.vGround, 2)}${U.ms},\\ T = W/v_G = ${fmt(c.T, 2)}${U.s}`), 'רק רכיב החציה נשאר', 'איטי מהחצייה הניצבת')], `φ = ${fmt(c.headUpstreamDeg, 1)}°.`) });
    }
    if (level === 2) {
      const va = ri(r, 150, 300), w = ri(r, 20, 80), vg = Math.hypot(va, w), ang = Math.atan2(w, va) * D, Dd = ri(r, 3, 9) * 100;
      return Object.assign(base, { prompt: `מטוס מכוון צפונה במהירות אוויר ${T('v = ' + va + '\\ \\mathrm{km/h}')} ורוח מזרחית (נושבת מזרחה) ${T('w = ' + w + '\\ \\mathrm{km/h}')}. מהי מהירות המטוס ביחס לקרקע, באיזו זווית מזרחה מהצפון הוא נע, וכמה זמן (בשעות) ייקח לעבור ${T(Dd + '\\ \\mathrm{km}')} לאורך הכיוון שבו הוא נע?`,
        fields: [num('v', 'מהירות בקרקע', 'km/h', vg), num('ang', 'זווית מזרחה מהצפון', '°', ang), num('t', 'זמן למרחק', 'h', Dd / vg)],
        solution: sol([st('חיבור', T(`\\vec v_G = (${w},\\ ${va})\\ \\mathrm{km/h}`), 'מזרח וצפון', 'ציר x מזרחה'), st('גודל וזווית', T(`v_G = ${fmt(vg, 1)},\\ \\tan\\psi = w/v \\Rightarrow \\psi = ${fmt(ang, 1)}^\\circ`), 'פיתגורס וזווית', 'זווית קטנה'), st('זמן', T(`t = ${Dd}/${fmt(vg, 1)} = ${fmt(Dd / vg, 3)}\\ \\mathrm{h}`), 'מרחק חלקי מהירות', 'חיובי')], `v = ${fmt(vg, 1)} km/h.`) });
    }
    const va = ri(r, 150, 300), w = ri(r, 20, 80), phi = Math.asin(w / va) * D, vg = va * Math.cos(phi / D), Dd = ri(r, 3, 9) * 100;
    return Object.assign(base, { prompt: `מטוס צריך לטוס בדיוק צפונה, אבל נושבת רוח מזרחית ${T('w = ' + w + '\\ \\mathrm{km/h}')}. מהירות האוויר של המטוס ${T('v = ' + va + '\\ \\mathrm{km/h}')}. באיזו זווית מערבה מהצפון עליו להיגרות, מהי מהירותו בקרקע, וכמה זמן (בשעות) לוקח לעבור ${T(Dd + '\\ \\mathrm{km}')} צפונה?`,
      fields: [num('phi', 'זווית היגוי מערבה מהצפון', '°', phi, { tol: 0.1 }), num('v', 'מהירות בקרקע', 'km/h', vg), num('t', 'זמן', 'h', Dd / vg)],
      solution: sol([st('תנאי', T(`v\\sin\\varphi = w \\Rightarrow \\varphi = ${fmt(phi, 2)}^\\circ`), 'רכיב מזרחה מתאפס', 'w < v'), st('מהירות', T(`v_G = v\\cos\\varphi = ${fmt(vg, 1)}\\ \\mathrm{km/h}`), 'רק רכיב צפון נשאר', 'קטנה מ־v'), st('זמן', T(`t = ${Dd}/${fmt(vg, 1)} = ${fmt(Dd / vg, 3)}\\ \\mathrm{h}`), 'מרחק חלקי מהירות', 'חיובי')], `φ = ${fmt(phi, 1)}°.`) });
  }

  /* ---- 6. וקטורי r, v, a ---- */
  function vecEx(level, i) {
    const r = rnd(i * 11 + level * 53 + 6);
    const base = { hints: ['מהירות = נגזרת המקום, תאוצה = נגזרת המהירות, רכיב אחרי רכיב.', 'גודל וקטור: ' + T('\\sqrt{x^2 + y^2}') + '.', 'אינטגרציה דורשת תנאי התחלה לכל רכיב.'] };
    const a1 = ri(r, 1, 5), b1 = ri(r, 1, 6), c1 = ri(r, 1, 3), t0 = ri(r, 1, 3);
    if (level <= 1) {
      const rx = t => a1 * t + (level ? c1 * t * t : 0), ry = t => b1 * t - c1 * t * t, vx = level ? a1 + 2 * c1 * t0 : a1, vy = b1 - 2 * c1 * t0, ax = level ? 2 * c1 : 0, ay = -2 * c1;
      return Object.assign(base, { prompt: `וקטור המקום של גוף: ${T(`\\vec r(t) = (${level ? `${a1}t + ${co(c1)}t^2` : a1 + 't'},\\ ${co(b1)}t - ${co(c1)}t^2)\\ \\mathrm{m}`)}. מצאו ברגע ${T('t = ' + t0 + U.s)} את המהירות (רכיבים וגודל) ואת התאוצה.`,
        fields: [num('vx', 'v_x', 'm/s', vx), num('vy', 'v_y', 'm/s', vy), num('v', 'גודל המהירות', 'm/s', Math.hypot(vx, vy)), num('ay', 'a_y', 'm/s²', ay)],
        solution: sol([st('גוזרים', T(`v_x = ${level ? `${a1} + ${2 * c1}t` : a1},\\ v_y = ${b1} - ${2 * c1}t`), 'נגזרת כל רכיב', 'יחידות m/s'), st('מציבים', T(`v_x = ${vx},\\ v_y = ${vy},\\ |\\vec v| = ${fmt(Math.hypot(vx, vy), 2)}`), 'הצבת t', 'פיתגורס'), st('תאוצה', T(`\\vec a = (${ax},\\ ${ay})${U.ms2}`), 'גוזרים שוב', 'קבועה')], `|v| = ${fmt(Math.hypot(vx, vy), 2)} m/s.`) });
    }
    if (level === 2) {
      const ax = ri(r, 1, 4), ay = -ri(r, 1, 4), v0x = ri(r, 0, 5), v0y = ri(r, 1, 6), x0 = ri(r, 0, 4), y0 = ri(r, 0, 4), t = ri(r, 2, 4);
      const vx = v0x + ax * t, vy = v0y + ay * t, x = x0 + v0x * t + 0.5 * ax * t * t, y = y0 + v0y * t + 0.5 * ay * t * t;
      return Object.assign(base, { prompt: `תאוצת גוף קבועה ${T(`\\vec a = (${ax},\\ ${ay})${U.ms2}`)}. ברגע ${T('t = 0')} הוא ב־${T(`(${x0},\\ ${y0})${U.m}`)} עם מהירות ${T(`(${v0x},\\ ${v0y})${U.ms}`)}. מצאו מהירות ומקום ברגע ${T('t = ' + t + U.s)} (רכיבים).`,
        fields: [num('vx', 'v_x', 'm/s', vx), num('vy', 'v_y', 'm/s', vy), num('x', 'x', 'm', x), num('y', 'y', 'm', y)],
        solution: sol([st('מהירות', T(`v = v_0 + at = (${vx},\\ ${vy})`), 'אינטגרציה של a עם תנאי התחלה', 'יחידות'), st('מקום', T(`r = r_0 + v_0t + \\tfrac{1}{2}at^2 = (${x},\\ ${y})`), 'אינטגרציה נוספת', 'בדיקה: נגזרת נותנת v')], `r = (${x}, ${y}) m.`) });
    }
    const k = ri(r, 1, 3), tt = 5 / (2 * k), ymax = 5 * tt - k * tt * tt;
    return Object.assign(base, { prompt: `${T(`\\vec r(t) = (${a1 + 1}t,\\ 5t - ${co(k)}t^2)\\ \\mathrm{m}`)}. (א) מתי המהירות אופקית (${T('v_y = 0')})? (ב) מהו הגובה ${T('y')} אז? (ג) מה גודל המהירות באותו רגע?`,
      fields: [num('t', 'רגע המהירות האופקית', 's', tt), num('y', 'y באותו רגע', 'm', ymax), num('v', 'גודל המהירות', 'm/s', a1 + 1)],
      solution: sol([st('מהירות', T(`v_y = 5 - ${2 * k}t`), 'נגזרת y', 'v_y = 0 בשיא'), st('רגע ושיא', T(`t = ${fmt(tt, 3)}${U.s},\\ y = ${fmt(ymax, 3)}${U.m}`), 'הצבה', 'שיא'), st('מהירות בשיא', T(`|\\vec v| = v_x = ${a1 + 1}${U.ms}`), 'רק הרכיב האופקי נשאר', 'שווה ל־v_x')], `t = ${fmt(tt, 2)} s.`) });
  }

  /* ---- 7. הבנה ---- */
  const CONCEPT = [
    [['שני כדורים: אחד נזרק אופקית ואחד נופל חופשית, מאותו גובה ובאותו רגע. איזה מגיע לקרקע ראשון?', [['same', 'שניהם יחד'], ['free', 'הנופל חופשית'], ['hor', 'הנזרק אופקית']], 'same', 'התנועה האנכית זהה: אותה תאוצה, אותה מהירות אנכית התחלתית (אפס).'],
     ['מה התאוצה של קליע בשיא המסלול (בלי התנגדות אוויר)?', [['g', 'g כלפי מטה'], ['0', 'אפס'], ['gh', 'g אופקית']], 'g', 'רק המהירות האנכית מתאפסת. התאוצה אינה תלויה במקום במסלול.'],
     ['בתנועה מעגלית קצובה, לאן מכוונת התאוצה?', [['c', 'למרכז'], ['t', 'משיקית'], ['o', 'החוצה']], 'c', 'a = −ω²r: למרכז.']],
    [['בשיגור בגובה שונה מהקרקע, האם הנוסחה R = v0² sin2θ / g נכונה?', [['no', 'לא, צריך לפתור y = 0'], ['yes', 'כן תמיד'], ['avg', 'רק בשיא']], 'no', 'הנוסחה נובעת מ־T = 2v0y/g, ונכונה רק כשנוחתים בגובה השיגור.'],
     ['איזו זווית נותנת טווח מקסימלי (בלי התנגדות אוויר, אותו גובה)?', [['45', '45°'], ['30', '30°'], ['60', '60°']], '45', 'sin2θ מקסימלי כשהוא שווה 1.'],
     ['מה קורה לזמן חציית נהר כשהזרם מתחזק והסירה ממשיכה לכוון ניצב?', [['same', 'לא משתנה'], ['up', 'גדל'], ['down', 'קטן']], 'same', 'הזרם בציר ניצב לחצייה ולכן לא משפיע על הזמן; רק הסחף גדל.']],
    [['קליע משוגר עם v0 בזווית θ. מה נכון לגבי הרכיב האופקי של המהירות?', [['const', 'קבוע לאורך כל הדרך'], ['dec', 'קטן עד השיא'], ['inc', 'גדל בירידה']], 'const', 'a_x = 0.'],
     ['למה תאוצה רדיאלית אינה משנה את גודל המהירות?', [['perp', 'היא ניצבת למהירות'], ['zero', 'היא אפס'], ['par', 'היא מקבילה']], 'perp', 'כוח או תאוצה ניצבים משנים רק כיוון.'],
     ['שתי זוויות שיגור שונות נותנות אותו טווח. מה הקשר?', [['comp', 'הן משלימות ל־90°'], ['eq', 'שוות'], ['dbl', 'אחת כפולה מהשנייה']], 'comp', 'sin2θ = sin(180° − 2θ).']],
    [['מה ההבדל בין המסלול של קליע במערכת הקרקע לבין מערכת שנעה אופקית באותה מהירות אופקית של הקליע?', [['vert', 'במערכת הנעה הוא נע אנכית בלבד'], ['same', 'זהה'], ['none', 'אין מסלול']], 'vert', 'v_x\' = 0 בה, ונשארת רק תנועה אנכית.'],
     ['האם תאוצת קליע זהה בשתי מערכות שנעות זו ביחס לזו במהירות קבועה?', [['yes', 'כן'], ['no', 'לא'], ['dep', 'תלוי במהירות']], 'yes', 'גלילאו: מהירות קבועה לא משנה תאוצה.'],
     ['בתנועה מעגלית כש־ω גדלה, מה נכון?', [['both', 'יש תאוצה רדיאלית ומשיקית'], ['r', 'רק רדיאלית'], ['t', 'רק משיקית']], 'both', 'הכיוון משתנה וגם הגודל.']],
  ];
  function conceptEx(level, i) {
    const [q, opts, ans, why] = CONCEPT[level][i % 3];
    return { prompt: q, fields: [choice('c', 'התשובה', opts.map(([v, t]) => ({ v, t })), ans, { wrong: () => 'חזרו לעיקרון אי־התלות של הצירים ולכיוון התאוצה.' })], hints: ['חשבו על כל ציר בנפרד.'], solution: sol([st('הסבר', why, 'עיקרון אי־התלות / כיוון התאוצה', 'סבירות')], why) };
  }

  const TOPICS = [
    { id: 'concept', title: 'שאלות הבנה', gen: conceptEx, cat: 'concept' }, { id: 'vec', title: 'וקטורי r, v, a', gen: vecEx, cat: 'planar' }, { id: 'horiz', title: 'שיגור אופקי', gen: horiz, cat: 'planar' },
    { id: 'oblique', title: 'שיגור בזווית', gen: oblique, cat: 'planar' }, { id: 'hit', title: 'פגיעה ביעד (הפוכות)', gen: hit, cat: 'algebra' }, { id: 'circ', title: 'תנועה מעגלית', gen: circ, cat: 'planar' }, { id: 'rel', title: 'תנועה יחסית', gen: rel, cat: 'planar' },
  ];
  const LEVELS = ['בסיסי', 'בינוני', 'מתקדם', 'מבחן'];

  function bankSec(root) {
    let topic = 0, level = 0;
    const holder = h('div', {});
    const tChips = TOPICS.map((t, i) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(i === topic), onclick() { topic = i; mount(); } }, t.title));
    const lChips = LEVELS.map((t, i) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(i === level), onclick() { level = i; mount(); } }, t));
    function mount() {
      tChips.forEach((c, i) => c.setAttribute('aria-pressed', String(i === topic))); lChips.forEach((c, i) => c.setAttribute('aria-pressed', String(i === level)));
      holder.innerHTML = ''; const Tp = TOPICS[topic], lv = level;
      Lab.Practice(holder, { key: `pla-${Tp.id}-L${lv}`, title: `${Tp.title} · רמה ${LEVELS[lv]}`, start: 0, gen: i => Object.assign(Tp.gen(lv, i), { cat: Tp.cat }) });
    }
    root.append(h('p', {}, 'שבעה סוגי שאלות בארבע רמות, כולל שאלות הפוכות (באיזו זווית או מהירות פוגעים ביעד?). כל ניסיון נשמר רק בדפדפן שלכם.'),
      h('p', { class: 'note' }, 'נושא:'), h('div', { class: 'chips' }, tChips), h('p', { class: 'note' }, 'רמה:'), h('div', { class: 'chips' }, lChips), holder);
    mount();
  }

  const u = Lab.units.find(x => x.id === 'planar');
  if (u) u.sections.push({ title: 'בנק תרגול מגוון (4 רמות)', render: bankSec });
  Lab.plaBank = { TOPICS, LEVELS };
})();
