/* מודול 2: קינמטיקה חד־ממדית. דרך והעתק, ממוצעת ורגעית, מהירות ותאוצה. */
(function () {
  'use strict';
  const { h, ltr, eq, q, fmt, Practice, Predict, KinGraphs, MotionStage, hintLadder, frac } = Lab;
  const P = Phys;
  const M = P.MINUS;
  const sg = v => (v > 0 ? '+' : v < 0 ? M : '');
  const sv = (v, u, d = 2) => `${sg(v)}${fmt(Math.abs(v), d)}&nbsp;${u}`;
  const BASE = P.KIN_POOL[0], T0 = 4;

  /* ---------- 1. למה ---------- */
  function why(root) {
    const pr = Predict({
      q: 'עגלה יצאה מנקודה, נסעה, ואחרי 3 שניות חזרה בדיוק לנקודת ההתחלה. מהי המהירות הממוצעת שלה בשלוש השניות האלה?',
      options: [{ v: 'zero', t: 'אפס' }, { v: 'pos', t: 'חיובית, כי היא נעה כל הזמן' }, { v: 'neg', t: 'שלילית, כי היא חזרה' }, { v: 'unk', t: 'אי אפשר לדעת בלי הגרף' }],
      correct: 'zero', immediate: true,
      explain: ltr(frac('Δx', 'Δt')) + ' והעתק ' + ltr('Δx = x<sub>סוף</sub> − x<sub>התחלה</sub> = 0') + '. העגלה נעה כל הזמן, ובכל זאת המהירות הממוצעת (דרך ההעתק) היא אפס. כדי לתאר מה באמת קרה צריך גם את הדרך שעברה, וגם את המהירות בכל רגע. זו הסיבה לארבעת המושגים בשלב הבא.',
    });
    root.append(h('div', { class: 'card' }, h('h2', {}, 'שאלה לפני שמגדירים משהו'), pr.el),
      h('div', { class: 'card' }, h('h3', {}, 'מה נבנה בשלבים הבאים'), h('ul', {},
        h('li', {}, 'דרך לעומת העתק: כמה עברנו לעומת איפה נגמרנו.'), h('li', {}, 'מהירות ממוצעת לעומת רגעית: על פני מרווח לעומת ברגע אחד.'),
        h('li', {}, 'מהירות לעומת תאוצה: לאן נעים לעומת איך משתנה הלאן.'), h('li', {}, 'כיוון חיובי: בחירה שלנו, ולכן כל סימן תלוי בה.'))));
  }

  /* ---------- 2. הדמיה ---------- */
  function sim(root) {
    const LEARN = !!Lab._learn;
    let s = 1, locked = false, stage, graphs, p1, p2, revealed = false;
    const predBox = h('div', {}), desc = h('div', { class: 'prompt' }), read = h('div', { class: 'readout' }), cards = h('div', { class: 'two' });
    const gArea = h('div', {});
    const dirBtns = [[1, 'ימינה'], [-1, 'שמאלה']].map(([v, t]) => h('button', { class: 'chip', type: 'button', onclick() { if (locked) return; s = v; setup(); } }, t));
    const models = () => [{ m: BASE, cls: 'main' }];

    function setup() {
      locked = false; revealed = false;
      dirBtns.forEach((b, i) => b.setAttribute('aria-pressed', String((i === 0) === (s === 1))));
      const side = s === 1 ? 'ימינה' : 'שמאלה';
      desc.innerHTML = `<p>עגלה על מסילה. <b>הכיוון החיובי: ${side}.</b> בזמן t = 0 היא נמצאת ${fmt(Math.abs(BASE.x0), 0)} מ׳ מימין לראשית, נעה ימינה במהירות ${BASE.v0} m/s, ובולם מושך שמאלה בתאוצה קבועה בגודל ${Math.abs(BASE.a)} m/s².</p>` +
        `<p>לפי הכיוון שבחרתם: ${ltr('x<sub>0</sub> = ' + sv(s * BASE.x0, 'm', 0))}, ${ltr('v<sub>0</sub> = ' + sv(s * BASE.v0, 'm/s', 0))}, ${ltr('a = ' + sv(s * BASE.a, 'm/s²', 0))}. אותה תנועה, סימנים אחרים.</p>`;
      const opts2 = [{ v: 'pos', t: 'חיובי' }, { v: 'neg', t: 'שלילי' }, { v: 'zero', t: 'אפס' }];
      p1 = Predict({ learn: LEARN,
        q: 'ניבוי 1: מה תעשה העגלה במשך 4 השניות?', lockLabel: 'נעל ניבוי 1',
        options: [{ v: 'forever', t: 'תמשיך ימינה כל הזמן' }, { v: 'return', t: 'תיעצר, תחליף כיוון ותחזור' }, { v: 'stay', t: 'תיעצר ותישאר במקום' }],
        correct: 'return', onLock: check, explain: 'התאוצה מנוגדת למהירות ההתחלתית, ולכן המהירות קטנה, מתאפסת ב־t = 1.5 s והופכת לסימן ההפוך. שימו לב לנקודה v = 0 בגרף.',
      });
      p2 = Predict({ learn: LEARN,
        q: `ניבוי 2: ההעתק ${ltr('Δx')} בין t = 0 ל־t = 4 s, <b>לפי הכיוון החיובי שבחרתם</b>, יהיה:`, lockLabel: 'נעל ניבוי 2', options: opts2,
        correct: () => { const d = s * P.displacement(BASE, 0, T0); return Math.abs(d) < 1e-9 ? 'zero' : d > 0 ? 'pos' : 'neg'; }, onLock: check,
        explain: () => `${ltr('Δx = x(4) − x(0) = ' + sv(s * BASE.x0 + 0, 'm', 0).replace(/.*/, '') + sv(s * P.pos(BASE, 4), 'm', 0) + ' − (' + sv(s * BASE.x0, 'm', 0) + ') = ' + sv(s * P.displacement(BASE, 0, T0), 'm', 0))}. הסימן תלוי בכיוון החיובי, הגודל לא.`,
      });
      predBox.innerHTML = ''; predBox.append(p1.el, p2.el);
      stage.setSign(s); stage.setT(0); stage.pause(); stage.setLocked(!LEARN); refresh();
    }
    function check() { if (p1.locked && p2.locked) { locked = true; stage.setLocked(false); } else if (p1.locked || p2.locked) locked = true; }
    function onTime(t) {
      if (!graphs) return;
      refresh(t);
      if (t >= T0 - 1e-9 && p1 && p1.locked && p2.locked && !revealed) { revealed = true; p1.reveal(); p2.reveal(); }
    }
    stage = MotionStage({ T: T0, models: models(), onTime, onEnd() { if (p1.locked && p2.locked && !revealed) { revealed = true; p1.reveal(); p2.reveal(); } } });
    graphs = KinGraphs(T0);

    function refresh(t = stage.t) {
      const m = BASE, x = P.pos(m, t), v = P.vel(m, t), dx = x - m.x0, d = P.distance(m, 0, t);
      graphs.draw(models(), t, { sign: s, chord: true });
      const cell = (a, b) => `<div><b>${a}</b><span>${b}</span></div>`;
      read.innerHTML = cell('t', `${fmt(t, 2)} s`) + cell('x(t)', sv(s * x, 'm')) + cell('v(t)', sv(s * v, 'm/s')) + cell('a', sv(s * m.a, 'm/s²', 0));
      const va = t > 0 ? dx / t : null, vs = t > 0 ? d / t : null;
      const moving = Math.abs(v) < 0.05 ? 'עכשיו v = 0: רגע ההחלפה' : (s * v > 0 ? 'נעה בכיוון החיובי' : 'נעה בכיוון השלילי');
      const turned = t > P.turnTime(m);
      const c1 = turned ? (Math.abs(dx) < 0.05 && d > 1 ? 'חזרה בדיוק לנקודת ההתחלה: ההעתק אפס, אבל הדרך גדולה מאפס.' : 'העגלה כבר החליפה כיוון, ולכן הדרך גדולה מגודל ההעתק.') : 'עוד לא הוחלף כיוון: הדרך שווה לגודל ההעתק.';
      const same = Math.abs(v) < 0.05 ? 0 : (v * m.a > 0 ? 1 : -1);
      const c3 = same === 0 ? `v = 0 ברגע זה, אבל a = ${sv(s * m.a, 'm/s²', 0)} עדיין לא אפס: התאוצה היא קצב שינוי המהירות, לא המהירות.` : same > 0 ? 'v ו־a באותו סימן: גודל המהירות גדל (העגלה מאיצה).' : 'v ו־a בסימנים הפוכים: גודל המהירות קטן (העגלה מאטה).';
      cards.innerHTML = '';
      cards.append(
        h('div', { class: 'card' }, h('h3', {}, 'דרך לעומת העתק'), h('div', { class: 'readout', html: cell('העתק (עם סימן)', sv(s * dx, 'm')) + cell('דרך (אף פעם לא שלילית)', sv(d, 'm').replace('+', '')) }), h('p', {}, c1)),
        h('div', { class: 'card' }, h('h3', {}, 'ממוצעת לעומת רגעית'), h('div', { class: 'readout', html: cell('ממוצעת מ־0 עד t', va === null ? '—' : sv(s * va, 'm/s')) + cell('סקלרית ממוצעת', vs === null ? '—' : sv(vs, 'm/s').replace('+', '')) + cell('רגעית v(t)', sv(s * v, 'm/s')) }),
          h('p', {}, 'הממוצעת היא שיפוע המיתר המקווקו בגרף x(t) מ־0 עד t. הרגעית היא שיפוע המשיק בנקודה.' + (va !== null && va * v < 0 ? ' כאן הן אפילו בכיוונים מנוגדים.' : ''))),
        h('div', { class: 'card' }, h('h3', {}, 'מהירות לעומת תאוצה'), h('p', {}, moving + '.'), h('p', {}, c3)));
    }

    root.append(h('div', { class: 'card' }, h('h2', {}, 'בחרו כיוון חיובי, חזו, ואז הפעילו'), h('div', { class: 'controls' }, h('span', {}, 'הכיוון החיובי:'), dirBtns), desc, predBox,
      h('p', { class: 'note' }, 'ההפעלה וגרירת הזמן נפתחות אחרי שננעלו שני הניבויים.')),
      h('div', { class: 'split' }, h('div', {}, stage.el, read, h('div', { class: 'legend' }, h('span', {}, h('i', { style: { background: 'var(--cv)' } }), 'חץ כחול: מהירות'), h('span', {}, h('i', { style: { background: 'var(--ca)' } }), 'חץ ירוק: תאוצה'), h('span', {}, h('i', { style: { background: 'var(--neg)' } }), 'קו אדום: v = 0'))), graphs.el), cards);
    setup();
  }

  /* ---------- 3. דוגמה פתורה ותרגיל ---------- */
  function solKin(p) {
    const k = P.kinSummary(p), m = k.m, tt = k.tstar;
    const T = p.T, f = (v, d = 2) => fmt(v, d);
    return [
      { title: 'כותבים את המודל של התנועה', eq: [`x(t) = ${f(p.x0, 0)} ${p.v0 >= 0 ? '+' : M} ${f(Math.abs(p.v0), 0)}t ${p.a >= 0 ? '+' : M} ${f(Math.abs(p.a) / 2, 1)}t²`, `v(t) = ${f(p.v0, 0)} ${p.a >= 0 ? '+' : M} ${f(Math.abs(p.a), 0)}t`],
        what: 'מציבים את x₀, v₀ ו־a בנוסחאות התאוצה הקבועה.', source: `הנתונים x₀ = ${f(p.x0, 0)} m, v₀ = ${f(p.v0, 0)} m/s, a = ${f(p.a, 0)} m/s² מנוסח התרגיל. הנוסחאות x = x₀ + v₀t + ½at² ו־v = v₀ + at מדף הנוסחאות.`,
        why: 'הנוסחאות האלה נכונות רק כשהתאוצה קבועה, וזה מה שנאמר בתרגיל.', check: 'יחידות: (m/s)·s = m, ו־(m/s²)·s² = m, ולכן כל האיברים באורך.', mistake: 'לשכוח את הסימן של a או של v₀ כשהם שליליים.' },
      { title: 'בודקים אם הגוף מחליף כיוון', eq: [`v(t*) = 0 ⟹ t* = ${ltr(frac('−v<sub>0</sub>', 'a'))} = ${f(tt, 2)}&nbsp;s`],
        what: 'מוצאים את הרגע שבו המהירות מתאפסת.', source: 'המשוואה v(t) מצעד 1.', why: 'הדרך סופרת כל תנועה בלי סימן. אם v מחליפה סימן באמצע, צריך לפצל את התנועה לשני חלקים, אחרת הדרך תצא שגויה.',
        check: `${f(tt, 2)} s בתוך הטווח 0 עד ${T} s, ולכן יש החלפת כיוון.`, mistake: 'לחשב דרך כגודל של ההעתק גם כשיש החלפת כיוון.' },
      { title: 'מחשבים מיקומים בשלוש נקודות', eq: [`x(0) = ${f(p.x0)}&nbsp;m, &nbsp; x(t*) = ${f(k.xStar)}&nbsp;m, &nbsp; x(${T}) = ${f(k.xT)}&nbsp;m`],
        what: 'מציבים t = 0, t = t*, ו־t = T במשוואת המיקום.', source: 'המשוואה x(t) מצעד 1 והזמן t* מצעד 2.', why: 'נקודת ההחלפה היא הקצה של כל חלק, ולכן צריך אותה כדי לחשב כל חלק בנפרד.', check: 'כל התוצאות במטרים.', mistake: 'להציב את t* ביחידות לא נכונות או לשכוח את x₀.' },
      { title: 'העתק', eq: [`Δx = x(${T}) − x(0) = ${f(k.xT)} − (${f(p.x0)}) = ${f(k.dx)}&nbsp;m`],
        what: 'מחסרים את המיקום ההתחלתי מהסופי.', source: 'המיקומים מצעד 3.', why: 'העתק תלוי רק בנקודת ההתחלה והסיום, בלי קשר למה שקרה באמצע.', check: `סימן ${k.dx > 0 ? 'חיובי: התקדמנו בכיוון החיובי' : k.dx < 0 ? 'שלילי: סיימנו בכיוון השלילי ביחס להתחלה' : 'אפס: חזרנו להתחלה'}.`, mistake: 'לחסר בסדר הפוך ולקבל סימן הפוך.' },
      { title: 'דרך כוללת', eq: [`d = |x(t*) − x(0)| + |x(${T}) − x(t*)| = ${f(Math.abs(k.xStar - p.x0))} + ${f(Math.abs(k.xT - k.xStar))} = ${f(k.d)}&nbsp;m`],
        what: 'מחברים את הערכים המוחלטים של שני החלקים.', source: 'המיקומים מצעד 3.', why: 'דרך היא כמה מטרים עברה הגלגל בפועל. כל חלק נספר חיובי.', check: `d = ${f(k.d)} ≥ |Δx| = ${f(Math.abs(k.dx))} ✓.`, mistake: 'לחבר מיקומים עם סימנים במקום ערכים מוחלטים.' },
      { title: 'מהירות ממוצעת וסקלרית ממוצעת', eq: [`v<sub>avg</sub> = ${ltr(frac('Δx', 'Δt'))} = ${f(k.vavg)}&nbsp;m/s, &nbsp; סקלרית = ${ltr(frac('d', 'Δt'))} = ${f(k.savg)}&nbsp;m/s`],
        what: 'מחלקים כל אחד בזמן הכולל.', source: 'Δx ו־d מצעדים 4 ו־5, Δt = ' + T + ' s.', why: 'הממוצעת היא וקטורית: מנוסחת מההעתק. הסקלרית נגזרת מהדרך ואינה מכילה כיוון.', check: `|v<sub>avg</sub>| = ${f(Math.abs(k.vavg))} ≤ ${f(k.savg)} ✓. הסימן של v<sub>avg</sub> הוא כיוון ההעתק.`, mistake: 'לקרוא לסקלרית "ממוצעת" ולצפות לסימן שלילי.' },
    ];
  }
  function exSec(root) {
    Practice(root, {
      key: 'kinematics-dx-d', title: 'העתק, דרך, ממוצעת וסקלרית', startSolved: true,
      gen(i) {
        const p = P.KIN_POOL[i % P.KIN_POOL.length], k = P.kinSummary(p), m = k.m;
        const ghost = () => (el) => {
          const g = KinGraphs(p.T); g.draw([{ m, cls: 'main' }], null, { sign: 1 }); el.append(g.el, h('p', { class: 'note' }, 'גרפים של התרגיל: מיקום, מהירות, תאוצה.')); return { update() {} };
        };
        return {
          viz: ghost(),
          prompt: `<p>גוף נע על ציר x (חיובי ימינה) בתאוצה קבועה: ${ltr(`x<sub>0</sub> = ${sv(p.x0, 'm', 0)}`)}, ${ltr(`v<sub>0</sub> = ${sv(p.v0, 'm/s', 0)}`)}, ${ltr(`a = ${sv(p.a, 'm/s²', 0)}`)}.</p><p>בין t = 0 ל־t = ${p.T} s מצאו את ההעתק, הדרך, המהירות הממוצעת והמהירות הסקלרית הממוצעת.</p>`,
          fields: [
            { id: 'dx', kind: 'num', label: 'העתק Δx', short: 'העתק', unit: 'm', answer: k.dx, tol: 0.02, wrong: v => Math.abs(v - k.d) < 0.03 ? 'זו הדרך. העתק הוא סוף פחות התחלה, עם סימן.' : null },
            { id: 'd', kind: 'num', label: 'דרך d', short: 'דרך', unit: 'm', answer: k.d, tol: 0.02, wrong: v => Math.abs(v - Math.abs(k.dx)) < 0.03 ? 'זה גודל ההעתק. בדקו אם הגוף החליף כיוון באמצע.' : null },
            { id: 'vavg', kind: 'num', label: 'מהירות ממוצעת v<sub>avg</sub>', short: 'ממוצעת', unit: 'm/s', answer: k.vavg, tol: 0.02, wrong: v => Math.abs(v - k.savg) < 0.03 && k.vavg !== k.savg ? 'חילקתם את הדרך. הממוצעת מחלקת את ההעתק.' : null },
            { id: 'savg', kind: 'num', label: 'מהירות סקלרית ממוצעת', short: 'סקלרית', unit: 'm/s', answer: k.savg, tol: 0.02, wrong: v => Math.abs(v - Math.abs(k.vavg)) < 0.03 ? 'חילקתם את גודל ההעתק. הסקלרית מחלקת את הדרך.' : null },
          ],
          hints: ['חשבו קודם מתי המהירות מתאפסת: ' + ltr('t* = −v<sub>0</sub>/a') + '.', 'חשבו את המיקום ב־0, ב־t* וב־T.', 'העתק: סוף פחות התחלה. דרך: סכום ערכים מוחלטים של שני החלקים.', 'ממוצעת = העתק חלקי זמן. סקלרית = דרך חלקי זמן.'],
          solution: solKin(p),
        };
      },
    });
  }

  Lab.register({
    id: 'kinematics', title: 'קינמטיקה על ציר', syllabus: [1, 2],
    blurb: 'עגלה על מסילה שמחליפה כיוון. מבחינים בין דרך להעתק, בין ממוצעת לרגעית ובין מהירות לתאוצה, לצד גרפי x, v, a מסונכרנים.',
    practice: ['בחירת כיוון חיובי וניבוי לפני הפעלה', 'הפעלה, עצירה וגרירת זמן עם גרפים ויחידות', 'דוגמה פתורה ותרגילים דומים'],
    sections: [{ title: 'למה?', render: why }, { title: 'הדמיה', render: sim, lab: 'kinGeneral' }, { title: 'דוגמה ותרגיל', render: exSec }],
  });
})();
