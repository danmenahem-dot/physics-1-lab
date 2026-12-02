/* בנק תרגול יחידה 4: חוקי ניוטון. שש קבוצות × ארבע רמות, מחולל דטרמיניסטי.
   כל פתרון: (1) איך מזהים את השיטה מנתוני השאלה, (2) צעדים מפורטים עם מעברים אלגבריים וקישורי ארגז כלים,
   (3) פתרון קצר לכתיבה במבחן. LaTeX מפורש בכל נוסחה. */
(function () {
  'use strict';
  const { h, fmt } = Lab, P = window.Phys;
  const T = s => Lab.M.tex(s, false), HT = s => (Lab.H ? Lab.H(s) : s);
  const rnd = seed => { let a = (seed * 2654435761 + 12345) >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const r2 = v => Math.round(v * 100) / 100;
  const D = 180 / Math.PI, g = 9.8;
  const st = (title, what, why, check) => ({ title, what, why, check: HT(check) });
  const mt = (id, label) => `<a href="#/mathtools/theory/${id}">${label}</a>`;
  const sol = (method, steps, short) => [st('איך מזהים את השיטה', method, 'קוראים את הנתונים והמבוקש לפני שכותבים משוואה: הם קובעים איזה כלי מתאים.', 'לפני החישוב: כמה נעלמים וכמה משוואות?')]
    .concat(steps, [st('פתרון קצר לכתיבה במבחן', short, 'במבחן כותבים: גוף נחקר, צירים, משוואת חוק שני לכל ציר, הצבה, תוצאה ויחידות.', 'יחידות, סימן וסדר גודל.')]);
  const num = (id, label, unit, answer, extra = {}) => Object.assign({ id, label, unit, answer: r2(answer), tol: Math.max(0.03, Math.abs(answer) * 0.006), short: label, cat: 'dynamics' }, extra);
  const choice = (id, label, options, answer, extra = {}) => Object.assign({ id, kind: 'choice', label, options, answer, short: label, cat: 'concept' }, extra);
  const U = { m: '\\ \\mathrm{m}', s: '\\ \\mathrm{s}', kg: '\\ \\mathrm{kg}', N: '\\ \\mathrm{N}', ms: '\\ \\mathrm{m/s}', ms2: '\\ \\mathrm{m/s^2}', Ns: '\\ \\mathrm{N\\cdot s}' };
  const q = (sym, v, u) => T(sym + ' = ' + v + (u || ''));

  /* ---- 1. כוח בזווית (גוף נחקר, פירוק, נורמלי) ---- */
  function angle(level, i) {
    const r = rnd(i * 17 + level * 31 + 11);
    const m = ri(r, 4, 9), F = ri(r, 10, 30), th = pick(r, [20, 25, 30, 35, 40, 45]), c = Math.cos(th / D), s = Math.sin(th / D);
    const base = { hints: ['בוחרים גוף אחד ושואלים מי נוגע בו: שולחן (נורמלי), חוט (הכוח המופעל), ועוד כובד.', 'מפרקים את הכוח בזווית: ' + T('F_x = F\\cos\\theta,\\ F_y = F\\sin\\theta') + '.', 'כותבים ' + T('\\sum F = ma') + ' בנפרד לכל ציר. אין תאוצה אנכית, ולכן ' + T('\\sum F_y = 0') + '.'] };
    const dir = (level === 1) ? 'בזווית' : 'בזווית';
    if (level === 0) {
      const a = F * c / m, N = m * g - F * s;
      return Object.assign(base, { prompt: `גוף ${q('m', m, U.kg)} מונח על שולחן אופקי חלק ונמשך בחוט בכוח ${q('F', F, U.N)} ${dir} ${q('\\theta', th, '^\\circ')} מעל האופק (${q('g', g, U.ms2)}). מצאו את התאוצה ואת הכוח הנורמלי.`,
        fields: [num('a', 'התאוצה', 'm/s²', a), num('N', 'הכוח הנורמלי', 'N', N)],
        solution: sol(HT(`נתונים כוחות ומסה, מבוקשת תאוצה: $\\sum F = ma\$ עם תרשים גוף חופשי`), [
          st('פירוק הכוח', T(`F_x = F\\cos\\theta = ${fmt(F * c, 2)}${U.N},\\quad F_y = F\\sin\\theta = ${fmt(F * s, 2)}${U.N}`), 'ליד הזווית cos, מולה sin (' + mt('trig', 'טריגונומטריה') + ').', 'ערכים קטנים מ־F'),
          st('ציר אופקי: תאוצה', T(`\\sum F_x = ma \\Rightarrow a = \\dfrac{F\\cos\\theta}{m} = \\dfrac{${fmt(F * c, 2)}}{${m}} = ${fmt(a, 3)}${U.ms2}`), 'רק הרכיב האופקי מאיץ (' + mt('isolate', 'בידוד משתנה') + ').', 'יחידות N/kg = m/s²'),
          st('ציר אנכי: נורמלי', T(`\\sum F_y = N + F\\sin\\theta - mg = 0 \\Rightarrow N = mg - F\\sin\\theta = ${fmt(m * g, 2)} - ${fmt(F * s, 2)} = ${fmt(N, 2)}${U.N}`), 'החוט מרים חלק מהמשקל, לכן N קטן מ־mg.', 'N חיובי, אחרת הגוף מתרומם')],
          T(`a = F\\cos\\theta/m = ${fmt(a, 2)}${U.ms2},\\ N = mg - F\\sin\\theta = ${fmt(N, 2)}${U.N}`)) });
    }
    if (level === 1) {
      const a = F * c / m, N = m * g + F * s;
      return Object.assign(base, { prompt: `גוף ${q('m', m, U.kg)} נדחף על שולחן אופקי חלק בכוח ${q('F', F, U.N)} שפונה ${q('\\theta', th, '^\\circ')} <b>מתחת</b> לאופק (${q('g', g, U.ms2)}). מצאו את התאוצה ואת הכוח הנורמלי.`,
        fields: [num('a', 'התאוצה', 'm/s²', a), num('N', 'הכוח הנורמלי', 'N', N)],
        solution: sol(HT(`אותה שיטה כמו משיכה, אבל הרכיב האנכי של $F\$ פונה למטה`), [
          st('פירוק', T(`F_x = ${fmt(F * c, 2)}${U.N},\\quad F_y = ${fmt(F * s, 2)}${U.N}\\ (\\text{כלפי מטה})`), 'הדחיפה כלפי מטה מוסיפה לכוח שהשולחן צריך להפעיל.', 'סימן אנכי שלילי'),
          st('ציר אופקי', T(`a = \\dfrac{F\\cos\\theta}{m} = ${fmt(a, 3)}${U.ms2}`), 'רק רכיב אופקי.', 'אותה תאוצה כמו במשיכה בזווית זהה'),
          st('ציר אנכי', T(`N - mg - F\\sin\\theta = 0 \\Rightarrow N = mg + F\\sin\\theta = ${fmt(N, 2)}${U.N}`), 'עכשיו N גדול מ־mg (' + mt('isolate', 'בידוד משתנה') + ').', 'N > mg')],
          T(`a = ${fmt(a, 2)}${U.ms2},\\ N = mg + F\\sin\\theta = ${fmt(N, 2)}${U.N}`)) });
    }
    if (level === 2) {
      const Fl = m * g / s, al = Fl * c / m;
      return Object.assign(base, { prompt: `גוף ${q('m', m, U.kg)} על שולחן חלק נמשך בחוט בזווית ${q('\\theta', th, '^\\circ')} מעל האופק (${q('g', g, U.ms2)}). מהו הכוח המינימלי שבו הגוף מתנתק מהשולחן, ומהי תאוצתו האופקית ברגע הניתוק?`,
        fields: [num('F', 'הכוח המינימלי להתנתקות', 'N', Fl), num('a', 'התאוצה האופקית בניתוק', 'm/s²', al)],
        solution: sol(HT(`"מתנתק" פירושו תנאי גבול: $N = 0\$ (הנורמלי מתאפס)`), [
          st('תנאי הניתוק', T(`N = mg - F\\sin\\theta = 0`), 'כשהשולחן כבר לא דוחף, הנורמלי אפס.', 'N לא יכול להיות שלילי'),
          st('הכוח', T(`F = \\dfrac{mg}{\\sin\\theta} = \\dfrac{${fmt(m * g, 2)}}{${fmt(s, 4)}} = ${fmt(Fl, 2)}${U.N}`), 'מבודדים את F (' + mt('isolate', 'בידוד משתנה') + ').', 'F גדול מ־mg כי רק sinθ ממנו מרים'),
          st('התאוצה', T(`a = \\dfrac{F\\cos\\theta}{m} = \\dfrac{g}{\\tan\\theta} = ${fmt(al, 3)}${U.ms2}`), 'מציבים את F במשוואה האופקית; mg מצטמצם.', 'בזווית 45° התאוצה שווה ל־g')],
          T(`F = mg/\\sin\\theta = ${fmt(Fl, 2)}${U.N},\\ a = g/\\tan\\theta = ${fmt(al, 2)}${U.ms2}`)) });
    }
    const a = r2(F * c / m), N = r2(m * g - F * s), Fx = m * a, Fy = m * g - N, Fr = Math.hypot(Fx, Fy), thr = Math.atan2(Fy, Fx) * D;
    return Object.assign(base, { prompt: `גוף ${q('m', m, U.kg)} נמשך בחוט על שולחן חלק (${q('g', g, U.ms2)}). נמדדו התאוצה ${q('a', a, U.ms2)} והכוח הנורמלי ${q('N', N, U.N)}. מצאו את גודל הכוח שבחוט ואת זווית החוט מעל האופק.`,
      fields: [num('F', 'גודל הכוח בחוט', 'N', Fr), num('th', 'זווית החוט מעל האופק', '°', thr, { tol: 0.15 })],
      solution: sol(HT(`שאלה הפוכה: נתונות התוצאות ($a, N\$), מבוקשים הנתונים ($F, \\theta\$). שתי משוואות לשני נעלמים`), [
        st('שתי משוואות', T(`F\\cos\\theta = ma,\\qquad F\\sin\\theta = mg - N`), 'מאותן משוואות חוק שני, כשהנעלמים הם F ו־θ.', 'שני נעלמים, שתי משוואות'),
        st('רכיבים', T(`F_x = ma = ${fmt(Fx, 3)}${U.N},\\quad F_y = mg - N = ${fmt(Fy, 3)}${U.N}`), 'מחשבים מכל משוואה את הרכיב.', 'שניהם חיוביים'),
        st('גודל וזווית', T(`F = \\sqrt{F_x^2 + F_y^2} = ${fmt(Fr, 2)}${U.N},\\quad \\theta = \\arctan\\dfrac{F_y}{F_x} = ${fmt(thr, 1)}^\\circ`), 'פיתגורס לגודל, ו־tan לזווית (' + mt('trig', 'טריגונומטריה') + ').', 'זווית בין 0 ל־90')],
      T(`F = \\sqrt{(ma)^2 + (mg-N)^2} = ${fmt(Fr, 2)}${U.N},\\ \\theta = ${fmt(thr, 1)}^\\circ`)) });
  }

  /* ---- 2. גופים מחוברים ונדחפים ---- */
  function blocks(level, i) {
    const r = rnd(i * 23 + level * 37 + 12);
    const m1 = ri(r, 1, 6), m2 = ri(r, 2, 8), F = ri(r, 6, 40);
    const base = { hints: ['גופים שנוגעים או מחוברים בחוט נעים באותה תאוצה (בגודל).', 'מערכת כולה: כוחות פנימיים (מגע, מתיחות) לא נכנסים למשוואה.', 'אחר כך גוף אחד לבדו, כדי למצוא את הכוח הפנימי.'] };
    if (level === 0) {
      const o = P.pushBlocks(F, m1, m2);
      return Object.assign(base, { prompt: `כוח ${q('F', F, U.N)} דוחף גוף ${q('m_1', m1, U.kg)} שנוגע בגוף ${q('m_2', m2, U.kg)} על שולחן חלק, כך ש־${T('m_2')} הוא הרחוק מהכוח. מצאו את התאוצה ואת כוח המגע בין הגופים.`,
        fields: [num('a', 'התאוצה', 'm/s²', o.a), num('C', 'כוח המגע בין הגופים', 'N', o.contact)],
        solution: sol(HT(`שני גופים באותה תאוצה: קודם המערכת כולה (נותנת $a\$), אחר כך גוף יחיד (נותן את הכוח הפנימי)`), [
          st('מערכת כולה', T(`F = (m_1 + m_2)\\,a \\Rightarrow a = \\dfrac{F}{m_1 + m_2} = \\dfrac{${F}}{${m1 + m2}} = ${fmt(o.a, 3)}${U.ms2}`), 'כוח המגע פנימי ולכן נעלם (' + mt('isolate', 'בידוד משתנה') + ').', '$a$ קטן מ־$F/m_1$'),
          st('גוף 2 לבדו', T(`C = m_2\\,a = ${m2}\\cdot ${fmt(o.a, 3)} = ${fmt(o.contact, 2)}${U.N}`), 'הכוח היחיד על הגוף הרחוק הוא כוח המגע.', 'C קטן מ־F'),
          st('בדיקה דרך גוף 1', T(`F - C = m_1 a \\Rightarrow ${F} - ${fmt(o.contact, 2)} = ${fmt(m1 * o.a, 2)}`), 'שתי הדרכים חייבות להסכים.', 'שוויון מתקיים')],
          T(`a = F/(m_1+m_2) = ${fmt(o.a, 2)}${U.ms2},\\ C = m_2 a = ${fmt(o.contact, 2)}${U.N}`)) });
    }
    if (level === 1) {
      const o = P.towBlocks(F, m1, m2);
      return Object.assign(base, { prompt: `גוף ${q('m_1', m1, U.kg)} נמשך בכוח ${q('F', F, U.N)} ומושך אחריו בחוט גוף ${q('m_2', m2, U.kg)} על משטח חלק. מצאו את התאוצה ואת מתיחות החוט.`,
        fields: [num('a', 'התאוצה', 'm/s²', o.a), num('T', 'מתיחות החוט', 'N', o.T)],
        solution: sol(HT(`גוף נגרר בחוט: המתיחות היא הכוח היחיד שמאיץ את הגוף האחורי`), [
          st('מערכת כולה', T(`a = \\dfrac{F}{m_1 + m_2} = ${fmt(o.a, 3)}${U.ms2}`), 'המתיחות פנימית.', 'a חיובי'),
          st('הגוף הנגרר', T(`T = m_2\\,a = ${fmt(o.T, 2)}${U.N}`), 'רק החוט פועל עליו אופקית.', 'T קטן מ־F'),
          st('בדיקה', T(`F - T = m_1 a \\Rightarrow ${fmt(F - o.T, 2)} = ${fmt(m1 * o.a, 2)}`), 'הגוף הקדמי: הכוח פחות המתיחות.', 'מתאים')],
          T(`a = F/(m_1+m_2) = ${fmt(o.a, 2)}${U.ms2},\\ T = m_2 a = ${fmt(o.T, 2)}${U.N}`)) });
    }
    if (level === 2) {
      const o = P.pushBlocks(F, m1, m2), Cg = r2(o.contact);
      const Fr = Cg * (m1 + m2) / m2, ar = Fr / (m1 + m2);
      return Object.assign(base, { prompt: `כוח ${q('F', '?', '')} דוחף גוף ${q('m_1', m1, U.kg)} שנוגע בגוף ${q('m_2', m2, U.kg)} על שולחן חלק. נמדד כוח מגע ${q('C', Cg, U.N)} בין הגופים. מצאו את הכוח F ואת התאוצה.`,
        fields: [num('F', 'הכוח F', 'N', Fr), num('a', 'התאוצה', 'm/s²', ar)],
        solution: sol(HT(`שאלה הפוכה: הכוח הפנימי ידוע, מבוקש הכוח החיצוני. מתחילים מהגוף שהכוח הפנימי פועל עליו לבדו`), [
          st('גוף 2 לבדו', T(`C = m_2\\,a \\Rightarrow a = \\dfrac{C}{m_2} = \\dfrac{${Cg}}{${m2}} = ${fmt(ar, 3)}${U.ms2}`), 'מבודדים את a (' + mt('isolate', 'בידוד משתנה') + ').', 'a חיובי'),
          st('מערכת כולה', T(`F = (m_1 + m_2)\\,a = ${m1 + m2}\\cdot ${fmt(ar, 3)} = ${fmt(Fr, 2)}${U.N}`), 'כל המערכת מואצת באותה תאוצה.', 'F גדול מ־C')],
          T(`a = C/m_2 = ${fmt(ar, 2)}${U.ms2},\\ F = (m_1+m_2)a = ${fmt(Fr, 2)}${U.N}`)) });
    }
    const m3 = ri(r, 1, 6), Fm = ri(r, 12, 60), M = m1 + m2 + m3, a3 = Fm / M, T12 = (m2 + m3) * a3, T23 = m3 * a3;
    return Object.assign(base, { prompt: `שלושה גופים ${q('m_1', m1, U.kg)}, ${q('m_2', m2, U.kg)}, ${q('m_3', m3, U.kg)} מחוברים בחוטים בשורה על משטח חלק, וכוח ${q('F', Fm, U.N)} מושך את הראשון. מצאו את התאוצה, את מתיחות החוט בין 1 ל־2, ואת מתיחות החוט בין 2 ל־3.`,
      fields: [num('a', 'התאוצה', 'm/s²', a3), num('T12', 'מתיחות בין 1 ל־2', 'N', T12), num('T23', 'מתיחות בין 2 ל־3', 'N', T23)],
      solution: sol(HT(`כמה גופים בשורה: מערכת כולה לתאוצה, ואז "כל מה שמאחורי החוט" לכל מתיחות`), [
        st('מערכת כולה', T(`a = \\dfrac{F}{m_1 + m_2 + m_3} = \\dfrac{${Fm}}{${M}} = ${fmt(a3, 3)}${U.ms2}`), 'כל המתיחויות פנימיות.', '$a$ קטן מ־$F/m_1$'),
        st('החוט האחרון', T(`T_{23} = m_3\\,a = ${fmt(T23, 2)}${U.N}`), 'רק החוט האחרון מאיץ את הגוף השלישי.', '$T_{23}$ הקטנה ביותר'),
        st('החוט האמצעי', T(`T_{12} = (m_2 + m_3)\\,a = ${fmt(T12, 2)}${U.N}`), 'החוט האמצעי מושך את שני הגופים שמאחוריו.', '$T_{12} > T_{23}$')],
      T(`a = F/\\sum m = ${fmt(a3, 2)},\\ T_{12} = (m_2+m_3)a = ${fmt(T12, 2)}${U.N},\\ T_{23} = m_3 a = ${fmt(T23, 2)}${U.N}`)) });
  }

  /* ---- 3. גלגלות ---- */
  function pulley(level, i) {
    const r = rnd(i * 19 + level * 43 + 13);
    const m1 = ri(r, 1, 6), m2 = m1 + ri(r, 1, 6);
    const base = { hints: ['לכל גוף חוק שני נפרד, בציר בכיוון תנועתו.', 'חוט בלתי מתיחה: אותה תאוצה בגודל. גלגלת אידיאלית: אותה מתיחות.', 'חיבור המשוואות מבטל את T (באטווד); הצבה (בעגלה).'] };
    if (level === 0) {
      const o = P.atwood(m1, m2, g);
      return Object.assign(base, { prompt: `במכונת אטווד תלויות מסות ${q('m_1', m1, U.kg)} ו־${q('m_2', m2, U.kg)} משני צדי גלגלת קלה וחלקה (${q('g', g, U.ms2)}). מצאו את גודל התאוצה ואת מתיחות החוט.`,
        fields: [num('a', 'גודל התאוצה', 'm/s²', o.a), num('T', 'מתיחות החוט', 'N', o.T)],
        solution: sol(HT(`שני גופים תלויים בחוט: משוואה לכל גוף, שני נעלמים ($a, T\$)`), [
          st('חוק שני לכל גוף', T(`T - m_1 g = m_1 a,\\qquad m_2 g - T = m_2 a`), 'ציר חיובי בכיוון התנועה של כל גוף, כך ש־a חיובית בשניהם.', 'שתי משוואות, שני נעלמים'),
          st('חיבור המשוואות', T(`(m_2 - m_1)\\,g = (m_1 + m_2)\\,a \\Rightarrow a = \\dfrac{m_2 - m_1}{m_1 + m_2}\\,g = ${fmt(o.a, 3)}${U.ms2}`), 'T מופיע עם סימנים הפוכים ולכן מתבטל (' + mt('systems', 'מערכת משוואות') + ').', 'a קטן מ־g'),
          st('מציבים לקבל T', T(`T = m_1(g + a) = ${m1}\\cdot(${g} + ${fmt(o.a, 3)}) = ${fmt(o.T, 2)}${U.N}`), 'הצבה במשוואת הגוף הראשון.', '$T$ בין $m_1 g$ ל־$m_2 g$')],
          T(`a = \\dfrac{m_2-m_1}{m_1+m_2}g = ${fmt(o.a, 2)}${U.ms2},\\ T = \\dfrac{2m_1m_2}{m_1+m_2}g = ${fmt(o.T, 2)}${U.N}`)) });
    }
    if (level === 1) {
      const mt1 = ri(r, 2, 8), mh = ri(r, 1, 6), o = P.tablePulley(mt1, mh, g);
      return Object.assign(base, { prompt: `עגלה ${q('m_1', mt1, U.kg)} על שולחן חלק מחוברת בחוט דרך גלגלת קלה למשקולת תלויה ${q('m_2', mh, U.kg)} (${q('g', g, U.ms2)}). מצאו את התאוצה ואת מתיחות החוט.`,
        fields: [num('a', 'התאוצה', 'm/s²', o.a), num('T', 'מתיחות החוט', 'N', o.T)],
        solution: sol(HT(`עגלה אופקית וגוף אנכי: צירים שונים, אותה תאוצה בגודל. הצבה במקום חיבור`), [
          st('חוק שני', T(`\\text{עגלה: } T = m_1 a,\\qquad \\text{משקולת: } m_2 g - T = m_2 a`), 'באופקי רק המתיחות פועלת (השולחן חלק).', 'שני נעלמים'),
          st('הצבה', T(`m_2 g - m_1 a = m_2 a \\Rightarrow a = \\dfrac{m_2}{m_1 + m_2}\\,g = ${fmt(o.a, 3)}${U.ms2}`), 'מציבים T = m_1 a (' + mt('systems', 'מערכת משוואות') + ').', 'a קטן מ־g'),
          st('מתיחות', T(`T = m_1 a = ${fmt(o.T, 2)}${U.N}`), 'מהמשוואה הראשונה.', '$T$ קטן מ־$m_2 g$')],
          T(`a = \\dfrac{m_2}{m_1+m_2}g = ${fmt(o.a, 2)}${U.ms2},\\ T = m_1 a = ${fmt(o.T, 2)}${U.N}`)) });
    }
    if (level === 2) {
      const o = P.atwood(m1, m2, g), t = ri(r, 1, 3), d = 0.5 * o.a * t * t, v = o.a * t;
      return Object.assign(base, { prompt: `במכונת אטווד ${q('m_1', m1, U.kg)} ו־${q('m_2', m2, U.kg)} (${q('g', g, U.ms2)}), והמערכת משוחררת ממנוחה. כמה זז כל גוף, ומה מהירותו, אחרי ${q('t', t, U.s)}?`,
        fields: [num('d', 'המרחק שעבר כל גוף', 'm', d), num('v', 'המהירות אחרי t', 'm/s', v)],
        solution: sol(HT(`דינמיקה נותנת תאוצה, קינמטיקה נותנת תנועה: שני שלבים. התאוצה קבועה ולכן משוואות תאוצה קבועה`), [
          st('תאוצה (דינמיקה)', T(`a = \\dfrac{m_2 - m_1}{m_1 + m_2}\\,g = ${fmt(o.a, 3)}${U.ms2}`), 'מאטווד (חיבור המשוואות).', 'a < g'),
          st('מרחק (קינמטיקה)', T(`d = \\tfrac12 a t^2 = \\tfrac12\\cdot ${fmt(o.a, 3)}\\cdot ${t}^2 = ${fmt(d, 2)}${U.m}`), 'יצאו ממנוחה, ולכן אין איבר v_0 t.', 'ערך הגיוני'),
          st('מהירות', T(`v = a t = ${fmt(v, 2)}${U.ms}`), 'תאוצה קבועה.', 'v² = 2ad מתקיים')],
          T(`a = ${fmt(o.a, 2)}${U.ms2},\\ d = \\tfrac12at^2 = ${fmt(d, 2)}${U.m},\\ v = at = ${fmt(v, 2)}${U.ms}`)) });
    }
    const m1b = ri(r, 2, 6), m2b = m1b + ri(r, 1, 6), a0 = P.atwood(m1b, m2b, g).a, aG = r2(a0), m2r = m1b * (g + aG) / (g - aG), Tr = m1b * (g + aG);
    return Object.assign(base, { prompt: `במכונת אטווד נתונה מסה ${q('m_1', m1b, U.kg)} ונמדדה תאוצה ${q('a', aG, U.ms2)} (${q('g', g, U.ms2)}). מהי המסה השנייה (הכבדה) ומהי מתיחות החוט?`,
      fields: [num('m2', 'המסה השנייה', 'kg', m2r), num('T', 'מתיחות החוט', 'N', Tr)],
      solution: sol(HT(`שאלה הפוכה על אטווד: משתמשים בנוסחת $a\$ ומבודדים את $m_2\$ (אלגברה עם שבר)`), [
        st('נוסחת התאוצה', T(`a = \\dfrac{m_2 - m_1}{m_1 + m_2}\\,g`), 'מאותו חיבור משוואות.', 'שני אגפים חיוביים'),
        st('מבודדים את m_2', T(`a(m_1 + m_2) = (m_2 - m_1)g \\Rightarrow m_2(g - a) = m_1(g + a) \\Rightarrow m_2 = m_1\\,\\dfrac{g + a}{g - a} = ${fmt(m2r, 2)}${U.kg}`), 'מכפילים בכל המכנה, אוספים איברי m_2 בצד אחד (' + mt('fractions', 'שברים אלגבריים') + ' ו' + mt('isolate', 'בידוד משתנה') + ').', '$m_2 > m_1$, ואם $a \to g$ אז $m_2 \to \infty$'),
        st('מתיחות', T(`T = m_1(g + a) = ${m1b}\\cdot(${g} + ${aG}) = ${fmt(Tr, 2)}${U.N}`), 'מהמשוואה של הגוף הקל.', 'בין $m_1 g$ ל־$m_2 g$')],
      T(`m_2 = m_1\\dfrac{g+a}{g-a} = ${fmt(m2r, 2)}${U.kg},\\ T = m_1(g+a) = ${fmt(Tr, 2)}${U.N}`)) });
  }

  /* ---- 4. מעלית ---- */
  function elev(level, i) {
    const r = rnd(i * 29 + level * 41 + 14);
    const m = ri(r, 40, 90), a = ri(r, 1, 30) / 10;
    const base = { hints: ['הגוף הנחקר הוא האדם, לא המעלית. הכוחות עליו: כובד ונורמלי.', 'ציר חיובי כלפי מעלה: ' + T('N - mg = ma') + '.', 'המשקל מראה את N, לא את mg.'] };
    if (level === 0) {
      const N = P.elevatorNormal(m, a, g);
      return Object.assign(base, { prompt: `אדם ${q('m', m, U.kg)} עומד על משקל במעלית שמאיצה <b>כלפי מעלה</b> בתאוצה ${q('a', a, U.ms2)} (${q('g', g, U.ms2)}). מה הכוח שהמשקל מודד, ומה "המסה" שהוא מראה?`,
        fields: [num('N', 'הכוח שהמשקל מודד', 'N', N), num('mm', 'המסה שהמשקל מראה', 'kg', N / g)],
        solution: sol(HT(`מעלית ו"מה המשקל מראה": גוף חופשי על האדם, משוואה בציר האנכי`), [
          st('חוק שני', T(`N - mg = ma \\Rightarrow N = m(g + a)`), 'ציר מעלה בכיוון התאוצה (' + mt('isolate', 'בידוד משתנה') + ').', 'N > mg'),
          st('הצבה', T(`N = ${m}\\cdot(${g} + ${a}) = ${fmt(N, 1)}${U.N}`), 'מציבים.', 'יחידות N'),
          st('מסה מדומה', T(`m_{\\text{מוצג}} = N/g = ${fmt(N / g, 2)}${U.kg}`), 'המשקל מחלק את N ב־g.', 'גדול מ־m')],
          T(`N = m(g+a) = ${fmt(N, 1)}${U.N},\\ m_{\\text{מוצג}} = N/g = ${fmt(N / g, 2)}${U.kg}`)) });
    }
    if (level === 1) {
      const N = P.elevatorNormal(m, -a, g);
      return Object.assign(base, { prompt: `אדם ${q('m', m, U.kg)} עומד על משקל במעלית שמאיצה <b>כלפי מטה</b> בתאוצה ${q('a', a, U.ms2)} (${q('g', g, U.ms2)}). מה הכוח שהמשקל מודד, ומה המסה שהוא מראה?`,
        fields: [num('N', 'הכוח שהמשקל מודד', 'N', N), num('mm', 'המסה שהמשקל מראה', 'kg', N / g)],
        solution: sol(HT(`אותו תרגיל, אבל התאוצה כלפי מטה: משנים את הסימן בציר מעלה`), [
          st('חוק שני', T(`N - mg = m(-a) \\Rightarrow N = m(g - a)`), 'התאוצה בציר מעלה היא ' + T('-a') + '.', 'N < mg'),
          st('הצבה', T(`N = ${m}\\cdot(${g} - ${a}) = ${fmt(N, 1)}${U.N}`), 'מציבים.', 'קטן מ־mg'),
          st('מסה מדומה', T(`N/g = ${fmt(N / g, 2)}${U.kg}`), 'האדם "קל יותר".', 'קטן מ־m')],
          T(`N = m(g-a) = ${fmt(N, 1)}${U.N}`)) });
    }
    if (level === 2) {
      const sg = pick(r, [1, -1]), Nobs = r2(m * (g + sg * a)), ar = Nobs / m - g;
      return Object.assign(base, { prompt: `אדם ${q('m', m, U.kg)} על משקל במעלית. המשקל מודד ${q('N', Nobs, U.N)} (${q('g', g, U.ms2)}). מהי התאוצה של המעלית (חיובי = כלפי מעלה)?`,
        fields: [num('a', 'התאוצה (חיובי = מעלה)', 'm/s²', ar)],
        solution: sol(HT(`שאלה הפוכה: $N\$ ידוע ומבוקשת $a\$. מבודדים מחוק שני בציר מעלה`), [
          st('חוק שני', T(`N - mg = ma`), 'ציר מעלה.', 'שתי המסות זהות'),
          st('בידוד', T(`a = \\dfrac{N}{m} - g = \\dfrac{${Nobs}}{${m}} - ${g} = ${fmt(ar, 3)}${U.ms2}`), 'חלוקה ב־m והעברת g (' + mt('isolate', 'בידוד משתנה') + ').', 'סימן שלילי פירושו תאוצה כלפי מטה')],
          T(`a = N/m - g = ${fmt(ar, 2)}${U.ms2}`)) });
    }
    const M = ri(r, 300, 900), Tc = (M + m) * (g + a), N = m * (g + a);
    return Object.assign(base, { prompt: `מעלית ${q('M', M, U.kg)} ובה אדם ${q('m', m, U.kg)} מואצת כלפי מעלה בתאוצה ${q('a', a, U.ms2)} (${q('g', g, U.ms2)}). מהי מתיחות הכבל, ומהו הכוח שהרצפה מפעילה על האדם?`,
      fields: [num('T', 'מתיחות הכבל', 'N', Tc), num('N', 'הכוח על האדם', 'N', N)],
      solution: sol(HT(`שתי שאלות, שני גופים חופשיים: הכבל מושך את המעלית (עם האדם כמערכת), הרצפה דוחפת את האדם`), [
        st('מערכת מעלית + אדם', T(`T - (M + m)g = (M + m)a \\Rightarrow T = (M + m)(g + a) = ${M + m}\\cdot ${fmt(g + a, 1)} = ${fmt(Tc, 1)}${U.N}`), 'הכוח בין האדם לרצפה פנימי ולכן לא מופיע.', 'T > (M+m)g'),
        st('האדם לבדו', T(`N = m(g + a) = ${fmt(N, 1)}${U.N}`), 'עכשיו הרצפה היא הגוף החיצוני.', 'N קטן מ־T')],
      T(`T = (M+m)(g+a) = ${fmt(Tc, 1)}${U.N},\\ N = m(g+a) = ${fmt(N, 1)}${U.N}`)) });
  }

  /* ---- 5. דחף ותנע ---- */
  function imp(level, i) {
    const r = rnd(i * 13 + level * 47 + 15);
    const base = { hints: ['דחף הוא שינוי התנע: ' + T('J = \\Delta p = m(v_2 - v_1)') + '. התנע וקטורי: בוחרים כיוון חיובי.', 'כשהכוח קבוע ' + T('J = F\\Delta t') + '; כשמשתנה, השטח מתחת לגרף.', 'כוח ממוצע: ' + T('F_{avg} = \\Delta p/\\Delta t') + '.'] };
    if (level === 0) {
      const m = ri(r, 2, 10), F = ri(r, 10, 60), t = ri(r, 1, 5), v0 = ri(r, 0, 5), J = F * t, v1 = v0 + J / m;
      return Object.assign(base, { prompt: `כוח קבוע ${q('F', F, U.N)} פועל ${q('\\Delta t', t, U.s)} על גוף ${q('m', m, U.kg)} שמהירותו ההתחלתית ${q('v_0', v0, U.ms)} בכיוון הכוח. מהו הדחף ומהי המהירות הסופית?`,
        fields: [num('J', 'הדחף', 'N·s', J), num('v', 'המהירות הסופית', 'm/s', v1)],
        solution: sol(HT(`נתון כוח וזמן, מבוקשת מהירות: דחף (או חוק שני וקינמטיקה, אותה תשובה)`), [
          st('דחף', T(`J = F\\,\\Delta t = ${F}\\cdot ${t} = ${J}${U.Ns}`), 'כוח קבוע: שטח מלבן.', 'יחידות N·s'),
          st('מהירות', T(`J = m(v_1 - v_0) \\Rightarrow v_1 = v_0 + \\dfrac{J}{m} = ${v0} + \\dfrac{${J}}{${m}} = ${fmt(v1, 2)}${U.ms}`), 'דחף שווה לשינוי תנע (' + mt('isolate', 'בידוד משתנה') + ').', 'גדולה מ־$v_0$')],
          T(`J = F\\Delta t = ${J}${U.Ns},\\ v_1 = v_0 + J/m = ${fmt(v1, 2)}${U.ms}`)) });
    }
    if (level === 1) {
      const mm = r2(ri(r, 1, 6) * 0.05 + 0.1), v = ri(r, 8, 30), dt = ri(r, 1, 20) / 1000;
      const dp2 = mm * 2 * v, Fa2 = dp2 / dt;
      return Object.assign(base, { prompt: `כדור ${q('m', mm, U.kg)} פוגע בקיר במהירות ${q('v', v, U.ms)} ונהדף באותה מהירות בכיוון ההפוך. זמן המגע ${q('\\Delta t', dt, U.s)}. מהו שינוי התנע ומהו הכוח הממוצע?`,
        fields: [num('dp', 'שינוי התנע (גודל)', 'kg·m/s', dp2), num('F', 'הכוח הממוצע', 'N', Fa2)],
        solution: sol(HT(`"זמן מגע קצר" ו"כוח ממוצע": דחף ותנע. הסימן קריטי כי המהירות מתהפכת`), [
          st('סימנים', T(`v_1 = -${v}${U.ms},\\quad v_2 = +${v}${U.ms}`), 'בוחרים כיוון חיובי: הכיוון אחרי ההתנגשות.', 'המהירות התהפכה'),
          st('שינוי תנע', T(`\\Delta p = m(v_2 - v_1) = ${mm}\\cdot(${v} + ${v}) = ${fmt(dp2, 3)}${U.Ns}`), 'החסרה של שלילי: ' + T('a - (-b) = a + b') + '.', 'שמרני: אם יצא אפס, שכחתם את הסימן'),
          st('כוח ממוצע', T(`F_{avg} = \\dfrac{\\Delta p}{\\Delta t} = \\dfrac{${fmt(dp2, 3)}}{${dt}} = ${fmt(Fa2, 1)}${U.N}`), 'דחף חלקי זמן המגע.', 'גדול בהרבה ממשקל הכדור')],
          T(`\\Delta p = 2mv = ${fmt(dp2, 3)}${U.Ns},\\ F_{avg} = \\Delta p/\\Delta t = ${fmt(Fa2, 1)}${U.N}`)) });
    }
    if (level === 2) {
      const m = ri(r, 2, 8), F0 = ri(r, 10, 50), t1 = ri(r, 1, 3), t2 = t1 + ri(r, 1, 4), J = 0.5 * F0 * t1 + F0 * (t2 - t1), v = J / m;
      return Object.assign(base, { prompt: `על גוף ${q('m', m, U.kg)} במנוחה פועל כוח שגדל ליניארית מ־0 עד ${q('F_0', F0, U.N)} בזמן ${q('t_1', t1, U.s)}, ואז נשאר קבוע עד ${q('t_2', t2, U.s)}. מהו הדחף הכולל ומהי המהירות בסוף?`,
        fields: [num('J', 'הדחף הכולל', 'N·s', J), num('v', 'המהירות הסופית', 'm/s', v)],
        solution: sol(HT(`כוח נתון בגרף ומשתנה בזמן: הדחף הוא השטח מתחת לגרף (משולש ומלבן)`), [
          st('שטח המשולש', T(`J_1 = \\tfrac12 F_0 t_1 = \\tfrac12\\cdot ${F0}\\cdot ${t1} = ${fmt(0.5 * F0 * t1, 2)}${U.Ns}`), 'מ־0 עד t_1 הכוח עולה ליניארית.', 'חצי בסיס כפול גובה'),
          st('שטח המלבן', T(`J_2 = F_0 (t_2 - t_1) = ${F0}\\cdot ${t2 - t1} = ${fmt(F0 * (t2 - t1), 2)}${U.Ns}`), 'כוח קבוע.', 'בסיס כפול גובה'),
          st('סכום ומהירות', T(`J = J_1 + J_2 = ${fmt(J, 2)}${U.Ns},\\quad v = \\dfrac{J}{m} = ${fmt(v, 2)}${U.ms}`), 'מהמנוחה: ' + T('J = mv') + ' (' + mt('integrals', 'אינטגרלים') + ': שטח הוא אינטגרל).', 'v חיובי')],
          T(`J = \\tfrac12F_0t_1 + F_0(t_2-t_1) = ${fmt(J, 2)}${U.Ns},\\ v = J/m = ${fmt(v, 2)}${U.ms}`)) });
    }
    const m = ri(r, 1, 5), F0 = ri(r, 20, 90), tau = ri(r, 1, 4) / 2, J = 2 * F0 * tau / Math.PI, v = J / m, Fa = J / tau;
    return Object.assign(base, { prompt: `על גוף ${q('m', m, U.kg)} במנוחה פועל כוח ${T('F(t) = F_0\\sin(\\pi t/\\tau)')} בטווח ${T('0 \\le t \\le \\tau')} עם ${q('F_0', F0, U.N)} ו־${q('\\tau', tau, U.s)}. מצאו את הדחף, את המהירות הסופית ואת הכוח הממוצע בפרק הזמן.`,
      fields: [num('J', 'הדחף', 'N·s', J), num('v', 'המהירות הסופית', 'm/s', v), num('F', 'הכוח הממוצע', 'N', Fa)],
      solution: sol(HT(`כוח כפונקציה של הזמן: הדחף הוא אינטגרל. אין נוסחת מלבן, ולכן $\\int F\\,dt$`), [
        st('האינטגרל', T(`J = \\int_0^{\\tau} F_0\\sin\\dfrac{\\pi t}{\\tau}\\,dt = F_0\\left[-\\dfrac{\\tau}{\\pi}\\cos\\dfrac{\\pi t}{\\tau}\\right]_0^{\\tau} = \\dfrac{2F_0\\tau}{\\pi}`), 'אנטי־נגזרת של sin היא מינוס cos, עם הגורם של הארגומנט (' + mt('integrals', 'אינטגרלים') + ').', 'חיובי'),
        st('הצבה', T(`J = \\dfrac{2\\cdot ${F0}\\cdot ${tau}}{\\pi} = ${fmt(J, 2)}${U.Ns}`), 'מציבים.', 'קטן מ־$F_0\tau$ (מלבן)'),
        st('מהירות וממוצע', T(`v = \\dfrac{J}{m} = ${fmt(v, 2)}${U.ms},\\qquad F_{avg} = \\dfrac{J}{\\tau} = ${fmt(Fa, 2)}${U.N}`), 'מהמנוחה, ממוצע = דחף לחלק לזמן.', 'ממוצע קטן מ־$F_0$')],
      T(`J = 2F_0\\tau/\\pi = ${fmt(J, 2)}${U.Ns},\\ v = J/m = ${fmt(v, 2)}${U.ms},\\ F_{avg} = J/\\tau = ${fmt(Fa, 2)}${U.N}`)) });
  }

  /* ---- 6. בחירת שיטה (הבנה) ---- */
  const CONCEPT = [
    [['מעלית עולה במהירות קבועה. מה המשקל מראה לאדם?', [['mg', 'mg'], ['more', 'יותר מ־mg'], ['less', 'פחות מ־mg']], 'mg', 'מהירות קבועה: a = 0 ולכן N = mg.', 'חוק ראשון: כוח שקול אפס.'],
     ['מהו הכוח השקול על גוף שנע במהירות קבועה?', [['0', 'אפס'], ['dir', 'כיוון התנועה'], ['mg', 'mg']], '0', 'a = 0 ולכן ΣF = 0.', 'חוק ראשון.'],
     ['אדם דוחף קיר. מה זוג פעולה־תגובה לכוח שהוא מפעיל על הקיר?', [['wall', 'הכוח של הקיר על האדם'], ['g', 'כובד האדם'], ['n', 'הנורמלי מהרצפה']], 'wall', 'חוק שלישי: אותו זוג אינטראקציה.', 'חוק שלישי.']],
    [['נתונות המסות של שלושה גופים מחוברים בחוט וכוח חיצוני. מה הצעד הראשון הנכון למציאת התאוצה?', [['sys', 'כותבים חוק שני לכל המערכת'], ['t', 'מחפשים את כל המתיחויות'], ['v', 'מחשבים מהירות סופית']], 'sys', 'המתיחויות פנימיות ונעלמות במערכת כולה.', 'בחירת גוף נחקר.'],
     ['נתון זמן מגע קצר ומהירות לפני ואחרי, ומבוקש כוח. איזו שיטה?', [['imp', 'דחף: F·Δt = Δp'], ['kin', 'קינמטיקה בלבד'], ['atw', 'נוסחת אטווד']], 'imp', 'הכוח משתנה בזמן המגע ולא ידוע, אבל ההתחלה והסוף ידועים.', 'מילות מפתח.'],
     ['למה בעגלה על שולחן חלק המתיחות קטנה מ־m₂g?', [['acc', 'המשקולת מואצת כלפי מטה'], ['no', 'המתיחות תמיד שווה ל־m₂g'], ['f', 'יש חיכוך']], 'acc', 'ΣF על המשקולת = m₂g − T = m₂a > 0, ולכן T < m₂g.', 'משוואה אנכית.']],
    [['במעלית שמאיצה כלפי מעלה, מה קורה לנורמלי על האדם?', [['up', 'גדול מ־mg'], ['eq', 'שווה ל־mg'], ['down', 'קטן מ־mg']], 'up', 'N − mg = ma עם a חיובי.', 'ציר מעלה.'],
     ['בתרשים גוף חופשי של גוף על שולחן, למה הנורמלי והכובד אינם זוג פעולה־תגובה?', [['same', 'שניהם פועלים על אותו גוף'], ['diff', 'הם שונים בגודל'], ['dir', 'הם בכיוונים שונים']], 'same', 'זוג פעולה־תגובה פועל על שני גופים שונים.', 'חוק שלישי.'],
     ['באיזה מצב N על גוף נמשך בזווית כלפי מעלה על שולחן קטן מ־mg?', [['pull', 'תמיד: רכיב אנכי מרים חלק מהמשקל'], ['never', 'אף פעם'], ['fast', 'רק כשהגוף מהיר']], 'pull', 'N = mg − F sinθ.', 'ציר אנכי.']],
    [['נתון גרף כוח־זמן לא מלבני. איך מוצאים את שינוי המהירות?', [['area', 'שטח מתחת לגרף חלקי m'], ['slope', 'שיפוע הגרף'], ['max', 'הכוח המרבי כפול m']], 'area', 'J = ∫F dt = Δp = mΔv.', 'אינטגרל.'],
     ['כדור נהדף מקיר באותה מהירות. מה שינוי התנע?', [['2mv', '2mv'], ['0', 'אפס'], ['mv', 'mv']], '2mv', 'Δp = m(v − (−v)) = 2mv.', 'סימן.'],
     ['שתי המסות באטווד גדלות באותו גורם. מה קורה לתאוצה?', [['less', 'קטנה'], ['same', 'לא משתנה'], ['more', 'גדלה']], 'same', 'a = (m₂−m₁)g/(m₁+m₂): מכפילים את שתי המסות ב־k, ו־k מצטמצם, ולכן a נשארת.', 'כפל באותו גורם.']],
  ];
  function conceptEx(level, i) {
    const [qq, opts, ans, why, how] = CONCEPT[level][i % 3];
    return { prompt: qq, fields: [choice('c', 'התשובה', opts.map(([v, t]) => ({ v, t })), ans, { wrong: () => 'חזרו לשאלות ההכוונה: מי הגוף הנחקר, מי נוגע בו, מה התאוצה?' })], hints: ['כתבו קודם: גוף נחקר, כוחות עליו, ומה ידוע על התאוצה.'],
      solution: sol(T('\\text{שאלת הבנה: זיהוי החוק לפי הניסוח}'), [st('הסבר', why, how, 'סבירות')], why) };
  }

  const TOPICS = [
    { id: 'concept', title: 'שאלות הבנה ובחירת שיטה', gen: conceptEx, cat: 'concept' },
    { id: 'angle', title: 'כוח בזווית, נורמלי וניתוק', gen: angle, cat: 'dynamics' },
    { id: 'blocks', title: 'גופים נדחפים ומחוברים', gen: blocks, cat: 'dynamics' },
    { id: 'pulley', title: 'גלגלות: אטווד ועגלה', gen: pulley, cat: 'dynamics' },
    { id: 'elev', title: 'מעלית ומשקל מדומה', gen: elev, cat: 'dynamics' },
    { id: 'imp', title: 'דחף ותנע', gen: imp, cat: 'dynamics' },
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
      Lab.Practice(holder, { key: `dyn-${Tp.id}-L${lv}`, title: `${Tp.title} · רמה ${LEVELS[lv]}`, start: 0, gen: i => Object.assign(Tp.gen(lv, i), { cat: Tp.cat }) });
    }
    root.append(h('p', {}, 'שישה סוגי שאלות בארבע רמות. בכל פתרון: איך מזהים את השיטה, צעדים מפורטים עם קישור לארגז הכלים המתמטי, ופתרון קצר לכתיבה במבחן. כל ניסיון נשמר רק בדפדפן שלכם.'),
      h('p', { class: 'note' }, 'נושא:'), h('div', { class: 'chips' }, tChips), h('p', { class: 'note' }, 'רמה:'), h('div', { class: 'chips' }, lChips), holder);
    mount();
  }

  const u = Lab.units.find(x => x.id === 'dynamics');
  if (u) u.sections.push({ title: 'בנק תרגול מגוון (4 רמות)', render: bankSec });
  Lab.dynBank = { TOPICS, LEVELS };
})();
