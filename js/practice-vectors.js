/* בנק תרגול לווקטורים: 6 נושאי חולשה × 4 רמות (בסיסי, בינוני, מתקדם, מבחן).
   כל תרגיל נוצר מזרע (מספר התרגיל), כך ש"תרגיל דומה" נותן נתונים חדשים. לכל תרגיל: שדות, שלושה רמזים, פתרון מלא ופתרון קצר בסגנון מבחן. */
(function () {
  'use strict';
  const { h, fmt, ltr } = Lab, P = window.Phys;
  const rnd = seed => { let a = (seed * 2654435761) >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  const nz = (r, lo, hi) => { let v = 0; while (!v) v = ri(r, lo, hi); return v; };
  const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
  const vt = ([x, y]) => ltr(`(${fmt(x, 1)}, ${fmt(y, 1)})`);
  const st = (title, what, why, check, eq) => ({ title, what, why, check, eq });
  const QN = { 1: 'רביע I', 2: 'רביע II', 3: 'רביע III', 4: 'רביע IV' };
  const quadOpts = Object.entries(QN).map(([v, t]) => ({ v: +v, t }));
  const tolA = 0.1;   // סובלנות לזוויות במעלות
  const sol = (steps, short) => steps.concat([st('פתרון קצר בסגנון מבחן', short, 'בבחינה כותבים רק את המהלך החיוני: שרטוט, נוסחה, הצבה, תוצאה ובדיקה.', 'סימן, יחידות וסבירות.')]);

  /* ---- 1. שוויון וקטורים מול שוויון גדלים ---- */
  function eqEx(level, i) {
    const r = rnd(i * 7 + level * 101 + 1), kind = ri(r, 0, 3);
    let A, B;
    const base = [[3, 4], [5, 12], [6, 8], [4, 3]][ri(r, 0, 3)];
    if (level === 0) { A = [ri(r, 2, 6), 0]; B = kind === 0 ? [A[0], 0] : kind === 1 ? [-A[0], 0] : kind === 2 ? [0, A[0]] : [2 * A[0], 0]; }
    else { A = base; B = kind === 0 ? base.slice() : kind === 1 ? [-base[0], -base[1]] : kind === 2 ? [base[1], base[0]] : [2 * base[0], 2 * base[1]]; }
    if (level >= 2 && kind === 0) B = [base[0] + 0.0, base[1]];
    const sameLen = Math.abs(P.vLen(A) - P.vLen(B)) < 1e-9, eqv = P.vEqual(A, B), rel = P.vRelation(A, B);
    const ans = eqv ? 'eq' : sameLen ? 'len' : rel === 'parallel' ? 'dir' : 'none';
    const opt = [{ v: 'eq', t: 'שווים' }, { v: 'len', t: 'לא שווים: רק הגדלים שווים' }, { v: 'dir', t: 'לא שווים: רק הכיוון זהה' }, { v: 'none', t: 'לא שווים: גם הגודל וגם הכיוון שונים' }];
    const gB = P.vLen(B), gA = P.vLen(A);
    return {
      prompt: `נתונים ${ltr('A = ' + vt(A) + ' m')} ו־${ltr('B = ' + vt(B) + ' m')}. מה הקשר ביניהם?` + (level === 3 ? ' בחרו גם לפי הסבר: מה הבדיקה שהכריעה?' : ''),
      fields: [{ id: 'a', kind: 'choice', label: 'הקשר בין הוקטורים', options: opt, answer: ans, short: 'הקשר', wrong: () => 'שוויון וקטורים דורש גם גודל זהה וגם כיוון זהה. בדקו את שניהם בנפרד.' }],
      hints: ['חשבו קודם את הגודל של כל וקטור, ואחר כך שאלו אם הם מצביעים לאותו כיוון.', 'שוויון דורש שני תנאים בו־זמנית: אותו גודל ואותו כיוון. אם אחד מהם לא מתקיים, הם שונים.', `הגדלים: ${ltr('|A| = √(A_x²+A_y²)')} ו־${ltr('|B|')}. הכיוון זהה אם הרכיבים של האחד הם כפולה חיובית של האחר.`],
      solution: sol([
        st('מחשבים גדלים', 'מפיתגורס לכל וקטור', 'הגודל לבדו עונה רק על חצי מהשאלה', 'הגדלים אינם שליליים', `|A| = ${fmt(gA, 2)},  |B| = ${fmt(gB, 2)}`),
        st('בודקים כיוון', 'משווים סימנים ויחס רכיבים', 'וקטורים באותו כיוון הם כפולה חיובית זה של זה', 'אם יחס הרכיבים שלילי, הכיוון הפוך', `יחס: ${P.vRelation(A, B)}`),
        st('מסקנה', 'משלבים את שתי הבדיקות', 'שוויון דורש גם וגם', 'התוצאה מתיישבת עם השרטוט', { eq: 'שווים', len: 'אותו גודל, כיוון שונה', dir: 'אותו כיוון, גודל שונה', none: 'שונים בגודל ובכיוון' }[ans])], `בודקים |A|, |B| ואת הכיוון. התוצאה: ${{ eq: 'שווים', len: 'רק הגדלים שווים', dir: 'רק הכיוון זהה', none: 'שונים' }[ans]}.`),
    };
  }

  /* ---- 2. מסלול מול העתק ---- */
  function pathEx(level, i) {
    const r = rnd(i * 11 + level * 103 + 2);
    if (level === 0) {
      const a = ri(r, 4, 12), b = ri(r, 2, a - 1);
      return { prompt: `הולכים ${a} מטר ימינה ואז ${b} מטר שמאלה (על קו ישר). ימינה חיובי.`, fields: [
        { id: 'p', label: 'מסלול', unit: 'm', answer: a + b, short: 'מסלול', wrong: v => Math.abs(v - (a - b)) < .01 ? 'זה ההעתק. המסלול סוכם אורכים בלי סימן.' : null },
        { id: 'd', label: 'העתק (עם סימן)', unit: 'm', answer: a - b, short: 'העתק', wrong: v => Math.abs(v - (a + b)) < .01 ? 'זה המסלול. בהעתק הצעד שמאלה נחסר.' : null }],
        hints: ['שאלו: "כמה דרך עברתי?" ו"כמה אני רחוק מנקודת ההתחלה, ולאיזה כיוון?" אלה שתי שאלות שונות.', 'מסלול: מחברים אורכים. העתק: מחברים עם סימנים.', `מסלול ${ltr('= a + b')}, העתק ${ltr('= a − b')}.`],
        solution: sol([st('מסלול', 'מחברים את שני האורכים', 'מסלול סופר דרך שנעברה', 'חיובי תמיד', `${a} + ${b} = ${a + b} m`), st('העתק', 'שמאלה שלילי', 'העתק הוא וקטור, ולכן יש סימן', 'ההעתק קטן מהמסלול', `${a} + (−${b}) = ${a - b} m`)], `מסלול ${a + b} m, העתק ${a - b} m ימינה.`) };
    }
    if (level === 1) {
      const a = ri(r, 4, 10), b = ri(r, 3, 9), c = ri(r, 2, 8), net = a - b + c;
      return { prompt: `על קו ישר: ${a} מטר ימינה, ${b} מטר שמאלה, ${c} מטר ימינה. ימינה חיובי.`, fields: [
        { id: 'p', label: 'מסלול', unit: 'm', answer: a + b + c, short: 'מסלול' }, { id: 'd', label: 'העתק (עם סימן)', unit: 'm', answer: net, short: 'העתק' }],
        hints: ['מסלול מחברים בלי סימנים; העתק עם סימנים.', 'סמנו ימינה +, שמאלה −.', `${ltr('d = a − b + c')}`],
        solution: sol([st('מסלול', 'סכום האורכים', 'דרך אינה מתבטלת', 'חיובי', `${a} + ${b} + ${c} = ${a + b + c}`), st('העתק', 'סכום עם סימנים', 'וקטורים על קו מחברים עם סימן', 'הסימן קובע כיוון', `${a} − ${b} + ${c} = ${net}`)], `מסלול ${a + b + c} m. העתק ${net} m (${net >= 0 ? 'ימינה' : 'שמאלה'}).`) };
    }
    const e = ri(r, 3, 9), n = ri(r, 3, 9), w = level === 2 ? ri(r, 1, e - 1) : ri(r, 1, e + 4);
    const dx = e - w, dy = n, dm = Math.hypot(dx, dy), th = P.angleDeg(dx, dy);
    const fields = [{ id: 'p', label: 'מסלול', unit: 'm', answer: e + n + w, short: 'מסלול' }, { id: 'd', label: 'גודל ההעתק', unit: 'm', answer: r2(dm), tol: .02, short: 'גודל ההעתק' }];
    if (level === 3) fields.push({ id: 't', label: 'כיוון ההעתק, זווית מציר +x (מזרח) נגד כיוון השעון', unit: '°', answer: r2(th), tol: tolA, short: 'כיוון', wrong: v => Math.abs(v - Math.abs(P.refAngle(dx, dy))) < .15 && dx < 0 ? 'זו זווית היחוס. ההעתק ברביע II, לכן יש לתקן ל־180° פחות הזווית.' : null });
    return { prompt: `הולכים ${e} מטר מזרחה, אחר כך ${n} מטר צפונה, ואז ${w} מטר מערבה. מזרח הוא כיוון +x וצפון +y.` + (level === 3 ? ' תנו גם כיוון.' : ''), fields,
      hints: ['שרטטו את שלוש התנועות כשלוש חיצים משורשרים.', 'מסלול הוא סכום אורכים. ההעתק הוא החץ מההתחלה לסוף: חברו רכיבים.', `${ltr('Δx = ' + e + ' − ' + w + ', Δy = ' + n)}`],
      solution: sol([st('מסלול', 'סוכמים אורכים', 'דרך נספרת בלי כיוון', 'חיובי', `${e} + ${n} + ${w} = ${e + n + w} m`), st('רכיבי ההעתק', 'מזרח + מערב ב־x, צפון ב־y', 'ההעתק הוא וקטור', 'מערב שלילי ב־x', `Δx = ${e} − ${w} = ${dx},  Δy = ${n}`), st('גודל וכיוון', 'פיתגורס, ואחר כך זווית עם בדיקת רביע', 'המחשבון לא מתקן רביע', 'הכיוון תואם לשרטוט', `|d| = ${fmt(dm, 2)} m,  θ = ${fmt(th, 2)}°`)], `מסלול ${e + n + w} m. ההעתק (${dx}, ${dy}), גודל ${fmt(dm, 2)} m${level === 3 ? ', זווית ' + fmt(th, 1) + '°' : ''}.`) };
  }

  /* ---- 3. חיבור שלושה וקטורים ---- */
  function addEx(level, i) {
    const r = rnd(i * 13 + level * 107 + 3);
    let vs, text;
    if (level <= 1) {
      const k = level === 0 ? 2 : 3;
      vs = Array.from({ length: k }, () => [nz(r, -6, 6), nz(r, -6, 6)]);
      text = vs.map((v, j) => `${ltr('V' + (j + 1) + ' = ' + vt(v))}`).join(', ') + ' (m)';
    } else {
      const mags = [ri(r, 4, 12), ri(r, 4, 12), ri(r, 4, 12)], angs = [pick(r, [0, 30, 45, 60]), pick(r, [90, 120, 135, 150]), pick(r, [210, 225, 240, 270, 300])];
      vs = mags.map((m, j) => P.componentsFromAngle(m, angs[j]));
      text = mags.map((m, j) => `${ltr('F' + (j + 1) + ' = ' + m + ' N')} בזווית ${angs[j]}°`).join(', ') + ' (מציר +x נגד כיוון השעון)';
    }
    const S = vs.reduce((a, b) => P.vAdd(a, b)), mag = P.vLen(S), th = P.angleDeg(S[0], S[1]);
    const fields = [{ id: 'x', label: 'רכיב x של השקול', answer: r2(S[0]), tol: .06, short: 'Rx' }, { id: 'y', label: 'רכיב y של השקול', answer: r2(S[1]), tol: .06, short: 'Ry' }];
    if (level >= 2) fields.push({ id: 'm', cat: 'algebra', label: 'גודל השקול', answer: r2(mag), tol: .06, short: 'גודל' });
    if (level === 3) { fields.push({ id: 'q', cat: 'sign', kind: 'choice', label: 'באיזה רביע השקול?', options: quadOpts, answer: P.quadrant(S[0], S[1]), short: 'רביע' }); fields.push({ id: 't', label: 'כיוון השקול מציר +x', unit: '°', answer: r2(th), tol: tolA, short: 'כיוון', wrong: v => Math.abs(v - (P.arctanNaive(S[0], S[1]) || 0)) < .2 ? 'זו תוצאת arctan של המחשבון. בדקו את הרביע ותקנו.' : null }); }
    const unit = level >= 2 ? 'N' : 'm';
    const comp = vs.map((v, j) => `${j + 1}: (${fmt(v[0], 2)}, ${fmt(v[1], 2)})`).join('   ');
    return { sequential: false, prompt: `חברו: ${text}. מצאו את השקול ${level === 3 ? 'ואת כיוונו' : ''}.`, fields: fields.map(f => Object.assign({ unit: f.kind === 'choice' ? undefined : (f.id === 't' ? '°' : unit) }, f)),
      hints: ['אל תחברו גדלים. פרקו כל וקטור לרכיבים וחברו כל ציר בנפרד.', level >= 2 ? 'רכיב x הוא גודל כפול cos, ורכיב y הוא גודל כפול sin, עם הזווית מציר +x.' : 'הרכיבים כבר נתונים, אז מחברים אותם בנפרד.', `${ltr('R_x = ΣV_x,  R_y = ΣV_y,  R = √(R_x² + R_y²)')}`],
      solution: sol([st('מפרקים', 'כותבים רכיבים לכל וקטור', 'חיבור וקטורים נעשה בנפרד לכל ציר', 'הסימנים מתאימים לרביע של כל אחד', comp), st('מחברים לפי ציר', 'סכום רכיבי x וסכום רכיבי y', 'חילוף וקיבוץ מאפשרים לסדר מחדש', 'אם רכיב קטן מאוד, ייתכן ביטול', `R = (${fmt(S[0], 2)}, ${fmt(S[1], 2)})`), st('גודל וכיוון', level >= 2 ? 'פיתגורס, זווית יחוס ותיקון רביע' : 'פיתגורס', 'מחזירים וקטור לגודל וכיוון', 'הגודל קטן מסכום הגדלים', `|R| = ${fmt(mag, 2)}${level === 3 ? ',  θ = ' + fmt(th, 2) + '°' : ''}`)], `פירוק, סכום לפי ציר: R=(${fmt(S[0], 2)}, ${fmt(S[1], 2)}), |R|=${fmt(mag, 2)}${level === 3 ? ', θ=' + fmt(th, 1) + '°' : ''}.`) };
  }

  /* ---- 4. sin או cos? ---- */
  function trigEx(level, i) {
    const r = rnd(i * 17 + level * 109 + 4);
    const m = ri(r, 4, 20);
    const bearing = level === 3, fromY = level >= 1 && (level !== 2);
    let ang, text, xFn;
    if (level === 0) { ang = ri(r, 15, 75); text = `זווית ${ang}° מעל ציר +x`; xFn = 'cos'; }
    else if (level === 1) { ang = ri(r, 15, 75); text = `זווית ${ang}° מציר +y לכיוון +x (כלומר ${90 - ang}° מציר x)`; xFn = 'sin'; }
    else if (level === 2) { ang = ri(r, 100, 350); text = `זווית ${ang}° מציר +x נגד כיוון השעון`; xFn = 'cos'; }
    else { ang = ri(r, 100, 350); text = `כיוון ${ang}° במצפן (נמדד מצפון, ציר +y, עם כיוון השעון)`; xFn = 'sin'; }
    const v = (bearing || (fromY && level === 1)) ? P.componentsFromNorth(m, ang) : P.componentsFromAngle(m, ang);
    const fields = [{ id: 'f', cat: 'law', kind: 'choice', label: 'באיזו פונקציה מחשבים את רכיב x?', options: [{ v: 'cos', t: 'cos' }, { v: 'sin', t: 'sin' }], answer: xFn, short: 'בחירת פונקציה', wrong: () => 'הרכיב הסמוך לזווית נחשב עם cos, והמרוחק עם sin. שרטטו איפה הזווית.', explain: xFn === 'cos' ? 'הזווית נמדדת מציר x, ולכן x סמוך לה.' : 'הזווית נמדדת מציר y, ולכן x הוא הרכיב שמולה.' },
      { id: 'x', cat: 'decomp', label: 'רכיב x', unit: 'm', answer: r2(v[0]), tol: .06, short: 'Vx' }, { id: 'y', cat: 'decomp', label: 'רכיב y', unit: 'm', answer: r2(v[1]), tol: .06, short: 'Vy' }];
    return { sequential: true, prompt: `וקטור בגודל ${m} m, ${text}. מצאו את הרכיבים.`, fields,
      hints: ['שרטטו את הווקטור והציבו את הזווית בתמונה. איזה ציר היא נמדדת ממנו?', 'הרכיב שצמוד לצלע שממנה נמדדת הזווית הוא cos. השני sin. הסימן מתקבל אוטומטית כשהזווית מלאה (מעל 90°).', level >= 3 ? `${ltr('V_x = V sin φ,  V_y = V cos φ')}` : level === 1 ? `${ltr('V_x = V sin φ,  V_y = V cos φ')}` : `${ltr('V_x = V cos θ,  V_y = V sin θ')}`],
      solution: sol([st('מזהים מאיזה ציר נמדדת הזווית', text, 'זה קובע איזו פונקציה נותנת איזה רכיב', 'השרטוט מתאים', xFn === 'cos' ? 'מציר x: cos ל־x' : 'מציר y: sin ל־x'), st('מציבים', xFn === 'cos' ? 'x עם cos, y עם sin' : 'x עם sin, y עם cos', 'הסימנים נובעים מהזווית המלאה', 'בדקו סימן לפי הרביע', `V = (${fmt(v[0], 2)}, ${fmt(v[1], 2)}) m`), st('בדיקת סבירות', 'פיתגורס מחזיר את הגודל', 'שני הרכיבים חייבים לשחזר את V', 'סימן הרביע תואם', `√(${fmt(v[0], 2)}² + ${fmt(v[1], 2)}²) = ${fmt(Math.hypot(v[0], v[1]), 2)}`)], `מזהים ציר, ${xFn === 'cos' ? 'Vx=V cos, Vy=V sin' : 'Vx=V sin, Vy=V cos'}: (${fmt(v[0], 2)}, ${fmt(v[1], 2)}).`) };
  }

  /* ---- 5. זיהוי רביע ---- */
  function quadEx(level, i) {
    const r = rnd(i * 19 + level * 113 + 5);
    let prompt, ans, why;
    if (level === 0) { const x = nz(r, -7, 7), y = nz(r, -7, 7); prompt = `באיזה רביע נמצא ${ltr('(' + x + ', ' + y + ')')}?`; ans = P.quadrant(x, y); why = `x ${x > 0 ? 'חיובי' : 'שלילי'}, y ${y > 0 ? 'חיובי' : 'שלילי'}`; }
    else if (level === 1) { const a = ri(r, 10, 350); if ([90, 180, 270].includes(a)) return quadEx(level, i + 50); prompt = `בגודל 5 m, זווית ${a}° מציר +x נגד כיוון השעון. באיזה רביע?`; ans = P.quadrant(...P.componentsFromAngle(5, a)); why = 'הזווית נמצאת בטווח של הרביע שלה: 0–90 I, 90–180 II, 180–270 III, 270–360 IV'; }
    else if (level === 2) { const x = nz(r, -7, 7), y = nz(r, -7, 7); prompt = `${ltr('A = ' + vt([x, y]))}. באיזה רביע נמצא ${ltr('−A')}?`; ans = P.quadrant(-x, -y); why = `היפוך מחליף את שני הסימנים: (${-x}, ${-y})`; }
    else { const A = [nz(r, -7, 7), nz(r, -7, 7)], B = [nz(r, -7, 7), nz(r, -7, 7)]; let S = P.vSub(A, B); if (!S[0] || !S[1]) return quadEx(level, i + 50); prompt = `${ltr('A = ' + vt(A))} ו־${ltr('B = ' + vt(B))}. באיזה רביע נמצא ${ltr('A − B')}?`; ans = P.quadrant(S[0], S[1]); why = `A − B = ${vt(S)}`; }
    return { prompt, fields: [{ id: 'q', kind: 'choice', label: 'רביע', options: quadOpts, answer: ans, short: 'רביע', wrong: () => 'בדקו את הסימנים של שני הרכיבים: ימינה/למעלה חיוביים.' }],
      hints: ['הצביעו על הרכיבים: x קובע ימין או שמאל, y קובע מעלה או מטה.', 'הרביעים: I (+,+)  II (−,+)  III (−,−)  IV (+,−).', 'תחילה חשבו את הרכיבים אם צריך (פעולה על הרכיבים).'],
      solution: sol([st('מוצאים רכיבים', why, 'הרביע נקבע לפי שני סימנים', 'שרטוט קצר מאשר', why), st('מסקנה', QN[ans], 'הסימנים מתאימים לרביע', 'תואם לטבלה', QN[ans])], `${why} ⇒ ${QN[ans]}.`) };
  }

  /* ---- 6. תיקון זווית המחשבון ---- */
  function calcEx(level, i) {
    const r = rnd(i * 23 + level * 127 + 6);
    let x = nz(r, -8, 8), y = nz(r, -8, 8);
    if (level === 0) { x = -Math.abs(x); y = Math.abs(y); }
    else if (level >= 2) { x = r1(x + r() - .5) || 1; y = r1(y + r() - .5) || 1; }
    const q = P.quadrant(x, y), th = P.angleDeg(x, y), naive = P.arctanNaive(x, y), north = P.fromNorth(x, y);
    const fields = [{ id: 'q', cat: 'sign', kind: 'choice', label: 'רביע', options: quadOpts, answer: q, short: 'רביע' },
      { id: 'n', label: 'מה המחשבון נותן ל־arctan(y/x)? (עם סימן)', unit: '°', answer: r2(naive), tol: tolA, short: 'arctan' },
      { id: 't', label: level === 3 ? 'הכיוון כזווית מציר +y עם כיוון השעון (מצפן)' : 'הכיוון הנכון, זווית מציר +x נגד כיוון השעון', unit: '°', answer: r2(level === 3 ? north : th), tol: tolA, short: 'כיוון', wrong: v => Math.abs(v - naive) < .2 ? 'זה הערך של המחשבון בלי תיקון רביע.' : null }];
    return { sequential: true, prompt: `${ltr('A = ' + vt([x, y]) + ' m')}. מצאו את הכיוון.${level === 3 ? ' הזווית נמדדת כמו במצפן.' : ''}`, fields,
      hints: ['שרטטו את הווקטור וקבעו רביע לפי הסימנים.', 'המחשבון מקבל רק את היחס y/x, ולכן הוא מחזיר זווית בין −90° ל־90°. צריך להתאים לרביע.', level === 3 ? `מחשבים θ מציר x ואז ${ltr('φ = 90° − θ')} (מודולו 360°).` : `${ltr('θ = α, 180°−α, 180°+α, 360°−α')} לפי הרביע.`],
      solution: sol([st('רביע', `x ${x > 0 ? '+' : '−'}, y ${y > 0 ? '+' : '−'}`, 'הרביע קובע איך מתקנים את המחשבון', 'שרטוט', QN[q]), st('מה המחשבון נתן', 'arctan(y/x)', 'הוא לא ראה את הסימנים הנפרדים', 'זה יכול להיות הערך הנכון רק ברביע I', `arctan(${fmt(y, 1)}/${fmt(x, 1)}) = ${fmt(naive, 2)}°`), st('תיקון', level === 3 ? 'מחשבים θ ואז מציר y' : 'מוסיפים 180° או 360° לפי הרביע', 'נותן את הכיוון האמיתי', 'הזווית בטווח הרביע', level === 3 ? `φ = ${fmt(north, 2)}°` : `θ = ${fmt(th, 2)}°`)], `${QN[q]}; α=${fmt(P.refAngle(x, y), 2)}°; ${level === 3 ? 'φ=' + fmt(north, 1) : 'θ=' + fmt(th, 1)}°.`) };
  }

  const TOPICS = [
    { id: 'eq', cat: 'concept', title: 'שוויון וקטורים מול שוויון גדלים', gen: eqEx }, { id: 'path', cat: 'concept', title: 'מסלול מול העתק', gen: pathEx }, { id: 'add', cat: 'decomp', title: 'חיבור שלושה וקטורים במישור', gen: addEx },
    { id: 'trig', cat: 'trig', title: 'בחירת sin, cos ו־tan', gen: trigEx }, { id: 'quad', cat: 'sign', title: 'זיהוי רביע לפי סימנים', gen: quadEx }, { id: 'calc', cat: 'trig', title: 'תיקון הזווית של המחשבון', gen: calcEx },
  ];
  const LEVELS = ['בסיסי', 'בינוני', 'מתקדם', 'מבחן'];

  function weakSec(root) {
    let topic = 0, level = 0, mounted = null;
    const holder = h('div', {});
    const tChips = TOPICS.map((t, i) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(i === topic), onclick() { topic = i; mount(); } }, t.title));
    const lChips = LEVELS.map((t, i) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(i === level), onclick() { level = i; mount(); } }, t));
    function mount() {
      tChips.forEach((c, i) => c.setAttribute('aria-pressed', String(i === topic))); lChips.forEach((c, i) => c.setAttribute('aria-pressed', String(i === level)));
      holder.innerHTML = '';
      const T = TOPICS[topic], lv = level;
      Lab.Practice(holder, { key: `vec-${T.id}-L${lv}`, title: `${T.title} · רמה ${LEVELS[lv]}`, start: 0, gen: i => Object.assign(T.gen(lv, i), { cat: T.cat }) });
    }
    root.append(h('p', {}, 'שישה נושאים שבהם קל לטעות, בארבע רמות. הכתיבה הראשונה היא ניסיון עצמאי: רמזים בשלושה שלבים, ופתרון מלא רק לפי בקשה. אחרי כל תרגיל אפשר לקבל תרגיל דומה עם נתונים חדשים.'),
      h('p', { class: 'note' }, 'נושא:'), h('div', { class: 'chips' }, tChips), h('p', { class: 'note' }, 'רמה:'), h('div', { class: 'chips' }, lChips), holder);
    mount();
  }

  const u = Lab.units.find(x => x.id === 'vectors');
  if (u) u.sections.push({ title: 'תרגול נקודות חולשה (4 רמות)', render: weakSec });
  Lab.vectorBank = { TOPICS, LEVELS };
})();
