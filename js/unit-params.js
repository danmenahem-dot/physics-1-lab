/* מודול 4: תרגול עם פרמטרים x₀, v₀, a. שינוי פרמטר אחד, תאוצה לעצירה, ותנאי להחלפת כיוון. */
(function () {
  'use strict';
  const { h, ltr, fmt, Plot, Practice, Predict, KinGraphs, MotionStage, Slider, frac } = Lab;
  const P = Phys;
  const M = P.MINUS;
  const U = P.PARAM_UNITS;
  const sg = v => (v > 0 ? '+' : v < 0 ? M : '');
  const sv = (v, u, d = 2) => `${sg(v)}${fmt(Math.abs(v), d)}&nbsp;${u}`;
  const uni = u => `<span class="unit">${u}</span>`;

  /* ---------- בדיקת יחידות הפרמטרים (מחושבת, לא כתובה ביד) ---------- */
  function unitsCard() {
    const L = 'm';
    const rows = [
      ['x₀', U.x0, U.x0], ['v₀·t', `${U.v0}·${U.t}`, P.unitStr(P.unitMul(U.v0, U.t))], ['½·a·t²', `${U.a}·${U.t}²`, P.unitStr(P.unitMul(U.a, P.unitMul(U.t, U.t)))],
    ];
    const ok = P.motionUnitsConsistent();
    return h('div', { class: 'card units-check', 'data-ok': String(ok) }, h('h3', {}, 'בדיקת יחידות הפרמטרים'),
      h('p', { class: 'note' }, 'במשוואה x = x₀ + v₀t + ½at² כל איבר חייב להיות באורך (מטר).'),
      h('table', { class: 'tbl', html: '<tr><th>איבר</th><th>יחידות</th><th>מתקבל</th></tr>' + rows.map(([a, b, c]) => `<tr><td>${a}</td><td>${b}</td><td>${c} ${P.unitEq(c, L) ? '✓' : '✗'}</td></tr>`).join('') }),
      h('p', { class: ok ? 'feedback ok' : 'feedback no' }, ok ? 'כל האיברים מתכנסים ל־m: המשוואה עקבית ביחידות.' : 'חוסר עקביות ביחידות!'));
  }

  /* ---------- 1. שינוי פרמטר אחד ---------- */
  const PARAMS = {
    x0: { name: 'x₀', unit: U.x0, min: -6, max: 6, step: 1, graphs: ['x'], why: 'x₀ מזיז את כל גרף x(t) למעלה או למטה; v ו־a לא תלויים במיקום ההתחלתי.' },
    v0: { name: 'v₀', unit: U.v0, min: -10, max: 10, step: 1, graphs: ['x', 'v'], why: 'v₀ מזיז את גרף v(t) אנכית וגם משנה את שיפוע x(t) בהתחלה; a לא משתנה כי היא קצב שינוי המהירות.' },
    a: { name: 'a', unit: U.a, min: -6, max: 6, step: 0.5, graphs: ['x', 'v', 'a'], why: 'a משנה את שיפוע v(t) (קצב השינוי), את עקמומיות x(t) ואת גובה גרף a(t).' },
  };
  function change(root) {
    const T = 6, base = { x0: 1, v0: 4, a: -1 };
    let cur = Object.assign({}, base), param = 'v0', val = 7, pr, after = null;
    const graphs = KinGraphs(T);
    let stage = null;
    stage = MotionStage({ T, models: [{ m: cur, cls: 'main' }], onTime() { if (stage) redraw(); } });
    const sliderBox = h('div', {}), predBox = h('div', {}), result = h('div', {});
    const pbtns = Object.keys(PARAMS).map(k => h('button', { type: 'button', class: 'chip', onclick() { param = k; val = k === 'a' ? -3 : k === 'v0' ? 7 : 4; build(); } }, `${PARAMS[k].name} (${PARAMS[k].unit})`));
    const info = h('p', { class: 'ltr', style: { display: 'block' } });
    function redraw() {
      const models = after ? [{ m: after, cls: 'main' }, { m: cur, cls: 'ghost' }] : [{ m: cur, cls: 'main' }];
      graphs.draw(models, stage.t, { sign: 1 });
    }
    function build() {
      pbtns.forEach((b, i) => b.setAttribute('aria-pressed', String(Object.keys(PARAMS)[i] === param)));
      after = null; stage.setModels([{ m: cur, cls: 'main' }]); stage.setLocked(false);
      const pd = PARAMS[param];
      sliderBox.innerHTML = '';
      const sl = Slider(`ערך חדש ל־${pd.name}`, pd.min, pd.max, pd.step, val, v => { val = v; build2(); }, pd.unit);
      sliderBox.append(sl.el, h('p', { class: 'note' }, `הערך הנוכחי: ${pd.name} = ${fmt(cur[param], 1)} ${pd.unit}`));
      build2(); redraw();
    }
    function build2() {
      const pd = PARAMS[param];
      info.innerHTML = `שינוי אחד: ${pd.name} מ־${fmt(cur[param], 1)} ל־${fmt(val, 1)} ${pd.unit}. שני הפרמטרים האחרים נשארים קבועים.`;
      result.innerHTML = ''; result.className = '';
      predBox.innerHTML = '';
      if (val === cur[param]) { predBox.append(h('p', { class: 'note' }, 'בחרו ערך שונה מהנוכחי כדי להמשיך.')); return; }
      pr = Predict({
        multi: true, q: 'ניבוי: אילו גרפים ישתנו בעקבות השינוי? (אפשר לסמן כמה)', lockLabel: 'נעל ניבוי והחל את השינוי',
        options: [{ v: 'x', t: 'x(t)' }, { v: 'v', t: 'v(t)' }, { v: 'a', t: 'a(t)' }], correct: PARAMS[param].graphs.slice(),
        onLock() { after = Object.assign({}, cur, { [param]: val }); stage.setModels([{ m: after, cls: 'main' }, { m: cur, cls: 'ghost' }]); redraw(); pr.reveal(); },
        explain: (chosen, c) => `השתנו: ${c.map(k => k + '(t)').join(', ')}. ${PARAMS[param].why} הקו המקווקו הוא המצב לפני השינוי; ההפעלה מראה את העגלה לפני ואחרי.`,
        onReveal() { result.append(h('div', { class: 'controls' }, h('button', { class: 'btn primary', type: 'button', onclick() { cur = Object.assign({}, after); param = 'v0'; val = cur.v0 + 2; build(); } }, 'קבעו כבסיס חדש ושנו פרמטר נוסף'), h('button', { class: 'btn', type: 'button', onclick() { cur = Object.assign({}, base); build(); } }, 'איפוס לנתונים המקוריים'))); },
      });
      predBox.append(pr.el);
    }
    root.append(h('div', { class: 'card' }, h('h2', {}, 'משנים פרמטר אחד, חוזים, ומשווים'), h('p', { html: 'התנועה: ' + ltr('x(t) = x<sub>0</sub> + v<sub>0</sub>t + ½at²') + ', עם הפרמטרים x₀ (מיקום התחלתי), v₀ (מהירות התחלתית) ו־a (תאוצה). בחרו פרמטר, קבעו לו ערך חדש, חזו אילו גרפים ישתנו, ואז השוו.' }),
      h('div', { class: 'controls' }, h('span', {}, 'פרמטר לשינוי:'), pbtns), sliderBox, info, predBox, result),
      unitsCard(),
      h('div', { class: 'split' }, h('div', {}, stage.el, h('div', { class: 'legend' }, h('span', {}, h('i', { style: { background: 'var(--dim)' } }), 'מקווקו: לפני השינוי'))), graphs.el));
    build();
  }

  /* ---------- שלד פתרון משותף ---------- */
  const S = (title, eq, what, source, why, check, mistake) => ({ title, eq, what, source, why, check, mistake });

  /* ---------- 2. תאוצה כך שהגוף נעצר ב־T ---------- */
  function stopSol(p) {
    const a = P.stopAccel(p.v0, p.T), f = (v, d = 2) => fmt(v, d);
    const uA = P.unitStr(P.unitDiv(U.v0, U.T));
    return [
      S('מתרגמים "נעצר ברגע T" לתנאי', ['v(T) = 0'], 'בוחרים את התנאי: המהירות הרגעית מתאפסת ב־t = T.', 'מהניסוח: "עוצר ברגע T". המיקום x₀ = ' + f(p.x0, 0) + ' m נתון אבל אינו קשור לעצירה.', 'עצירה פירושה שהמהירות הרגעית אפס. המיקום והתאוצה יכולים להיות כל ערך באותו רגע.', 'התנאי נוגע ל־v בלבד, ולכן מספיק המשוואה של v(t).', 'להשוות x(T) = 0, כלומר להגיע לראשית, וזה אינו עצירה.'),
      S('כותבים את v(T) מהמודל', [`v(T) = v<sub>0</sub> + aT = 0`], 'מציבים t = T במשוואת המהירות.', 'המשוואה v = v₀ + at מדף הנוסחאות לתאוצה קבועה.', 'v₀ ו־T נתונים, ו־a הנעלם היחיד במשוואה אחת: אפשר לפתור.', 'כל האיברים במהירות: (m/s) ו־(m/s²)·s = m/s ✓.', 'להשתמש במשוואת המיקום ולהסתבך בלי צורך.'),
      S('מבודדים את a', [`aT = −v<sub>0</sub>`, `a = ${ltr(frac('−v<sub>0</sub>', 'T'))}`], 'מעבירים את v₀ לאגף שני, ואז מחלקים ב־T.', 'המשוואה מצעד 2.', 'חילוק ב־T חוקי כי T > 0, ולא משנה סימנים.', 'סימן: v₀ חיובי ו־T חיובי, לכן a שלילית: תאוצה נגד כיוון התנועה, כצפוי מעצירה.', 'להפוך סימן בעת העברת האיבר.'),
      S('בודקים את יחידת הפרמטר', [`[a] = ${ltr(frac(U.v0, U.T))} = ${uA}`], 'מחלקים את יחידת v₀ ביחידת T.', 'יחידות הפרמטרים: v₀ במ׳/ש׳ ו־T בשניות.', 'ביטוי שנראה נכון בסימנים עלול להיות שגוי ביחידות; היחידה מגלה טעות אלגברית.', 'm/s² היא יחידת תאוצה ✓. (אילו קיבלנו m/s, ידענו שחילקנו בטעות.)', 'לכתוב m/s כיחידה של תאוצה.'),
      S('מציבים מספרים', [`a = ${ltr(frac(`−(${f(p.v0, 0)}&nbsp;m/s)`, `${f(p.T, 0)}&nbsp;s`))} = ${f(a)}&nbsp;m/s²`], 'מציבים את הנתונים לאחר שנבנה הביטוי הכללי.', `v₀ = ${f(p.v0, 0)} m/s ו־T = ${f(p.T, 0)} s מנוסח התרגיל.`, 'הצבה אחרי בנייה כללית מאפשרת להשתמש שוב בביטוי עם נתונים אחרים.', 'a שלילית ו־|a|·T = v₀ ✓.', 'להציב לפני שבודדים ולטעות בסימן.'),
      S('בודקים בהדמיה', [`v(${f(p.T, 0)}) = ${f(p.v0, 0)} + (${f(a)})·${f(p.T, 0)} = 0`], 'מזינים את a בהדמיה ובודקים שגרף v חוצה את האפס בדיוק ב־T.', 'הערך a מצעד 5.', 'הצבה חוזרת במשוואה המקורית מגלה אם הפתרון באמת עונה על התנאי.', 'v(T) ≈ 0 m/s בהדמיה ✓.', 'להסתפק בחישוב בלי בדיקה.'),
    ];
  }
  function stopViz(p) {
    return function (el, ctx0) {
      const verdict = h('div', { class: 'feedback', role: 'status' });
      const stage = MotionStage({ T: p.T, models: [{ m: { x0: p.x0, v0: p.v0, a: 0 }, cls: 'main' }] }), graphs = KinGraphs(p.T);
      let m = { x0: p.x0, v0: p.v0, a: 0 };
      const redraw = () => graphs.draw([{ m, cls: 'main' }], stage.t, { sign: 1 });
      stage.el.querySelector('input[type=range]').addEventListener('input', redraw);
      const origRedraw = stage.redraw; void origRedraw;
      const btn = h('button', { class: 'btn primary', type: 'button', onclick() {
        const a = P.parseNum(btnCtx.val());
        if (isNaN(a)) { verdict.className = 'feedback no'; verdict.textContent = 'הזינו קודם את התאוצה שחישבתם (בשדה הערך המספרי).'; return; }
        m = { x0: p.x0, v0: p.v0, a }; stage.setModels([{ m, cls: 'main' }]); stage.setT(p.T); redraw();
        const vT = P.vel(m, p.T);
        verdict.className = 'feedback ' + (Math.abs(vT) < 0.01 ? 'ok' : 'no');
        verdict.innerHTML = Math.abs(vT) < 0.01 ? `בהדמיה: ${ltr('v(' + fmt(p.T, 0) + ') = ' + fmt(vT, 2) + ' m/s')}. הגוף נעצר בדיוק ברגע T ✓.` : `בהדמיה: ${ltr('v(' + fmt(p.T, 0) + ') = ' + sv(vT, 'm/s'))}. הגוף לא נעצר ב־T: בדקו סימן, יחידות והצבה.`;
      } }, 'בדקו בהדמיה עם התאוצה שחישבתי');
      const btnCtx = { val: () => '' };
      el.append(h('div', { class: 'controls' }, btn), verdict, stage.el, graphs.el);
      redraw();
      return { update(ctx) { btnCtx.val = () => ctx.input('val'); btn.disabled = !ctx.solvedIds.unit; } };
    };
  }
  function stopSec(root) {
    root.append(h('div', { class: 'card' }, h('p', {}, 'כאן מוצאים פרמטר לא ידוע: איזו תאוצה גורמת לגוף לעצור ברגע מסוים. צעד אחר צעד בוחרים את התנאי, מבודדים את a, בודקים יחידות ומציבים. בסוף בודקים בהדמיה אם חישבתם נכון.')));
    const box = h('div', {}); root.append(box);
    Practice(box, {
      key: 'params-stop', title: 'מצא a שגורמת לעצירה ב־T',
      gen(i) {
        const p = P.STOP_POOL[i % P.STOP_POOL.length], a = P.stopAccel(p.v0, p.T);
        return {
          sequential: true, viz: stopViz(p),
          prompt: `<p>גוף מתחיל במיקום ${ltr(`x<sub>0</sub> = ${sv(p.x0, 'm', 0)}`)} במהירות חיובית ${ltr(`v<sub>0</sub> = ${sv(p.v0, 'm/s', 0)}`)}, ונע בתאוצה קבועה <b>a</b>.</p><p>מצאו איזו תאוצה גורמת לו לעצור ברגע ${ltr(`T = ${fmt(p.T, 0)} s`)}.</p>`,
          fields: [
            { id: 'cond', kind: 'choice', label: 'מהו תנאי העצירה?', short: 'תנאי', answer: 'v', options: [{ v: 'v', t: 'v(T) = 0' }, { v: 'x', t: 'x(T) = 0' }, { v: 'a', t: 'a(T) = 0' }], wrong: () => 'עצירה פירושה שהמהירות הרגעית מתאפסת. המיקום והתאוצה לא נדרשים להתאפס.', explain: 'נכון: v(T) = 0.' },
            { id: 'eqn', kind: 'choice', label: 'מהי המשוואה שמבטאת את התנאי?', short: 'משוואה', answer: 'v0aT', options: [{ v: 'x', t: 'x₀ + v₀T + ½aT² = 0' }, { v: 'v0aT', t: 'v₀ + aT = 0' }, { v: 'half', t: 'v₀ + ½aT = 0' }, { v: 'minus', t: 'v₀ − aT = 0' }], wrong: v => v === 'x' ? 'זו המשוואה של x(T) = 0, לא של עצירה.' : v === 'half' ? 'הגורם ½ שייך למשוואת המיקום, לא למהירות.' : 'הנוסחה היא v = v₀ + at, בלי מינוס.', explain: 'נכון: v = v₀ + at ⟹ v₀ + aT = 0.' },
            { id: 'iso', kind: 'choice', label: 'בודדו את a:', short: 'בידוד', answer: 'right', options: [{ v: 'right', t: 'a = −v₀ / T' }, { v: 'pos', t: 'a = v₀ / T' }, { v: 'mul', t: 'a = −v₀ · T' }, { v: 'inv', t: 'a = −T / v₀' }], wrong: v => v === 'pos' ? 'בהעברת v₀ לאגף השני הסימן מתהפך.' : v === 'mul' ? 'T מחלקים, לא מכפילים: aT = −v₀.' : 'כדי לבודד a מחלקים ב־T, לא ב־v₀.', explain: 'נכון: aT = −v₀ ⟹ a = −v₀/T.' },
            { id: 'unit', kind: 'choice', label: 'מהי יחידת a לפי הביטוי? (בדיקת יחידות)', short: 'יחידה', answer: 'm/s²', options: ['m/s²', 'm/s', 'm', 's²/m'].map(x => ({ v: x, t: x })), wrong: v => `לפי הביטוי (m/s)/s מקבלים ${P.unitStr(P.unitDiv(U.v0, U.T))}. ${v === 'm/s' ? 'זו יחידת מהירות.' : ''}`, explain: `נכון: ${ltr('(m/s)/s = ' + P.unitStr(P.unitDiv(U.v0, U.T)))}.` },
            { id: 'val', kind: 'num', label: 'הציבו מספרים: a = ', short: 'a', unit: 'm/s²', answer: a, tol: 0.01, wrong: v => Math.abs(v + a) < 0.02 ? 'הסימן הפוך. כיוון התאוצה נגד התנועה, ולכן a שלילית.' : 'a = −v₀ / T. בדקו הצבה ויחידות.' },
          ],
          hints: ['מה פירוש "עוצר" על אחד מהגדלים x, v, a?', 'רק v חייבת להתאפס. כתבו את v ברגע T בעזרת v = v₀ + at.', 'העבירו את v₀ לאגף שני ואז חלקו ב־T.', 'בדקו יחידות: (m/s) חלקי s. ואחרי הפתרון, בדקו בהדמיה.'],
          solution: stopSol(p), done: 'התאוצה נכונה. אפשר ללחוץ "בדקו בהדמיה" כדי לראות את הגוף נעצר בדיוק ב־T.',
        };
      },
    });
  }

  /* ---------- 3. מתי הגוף מחליף כיוון ---------- */
  function revSol(p) {
    const c = P.reversalThreshold(p.v0, p.T), f = (v, d = 2) => fmt(v, d);
    return [
      S('מתרגמים "מחליף כיוון" לתנאי', ['יש t* ∈ (0, T) כך ש־v(t*) = 0'], 'דורשים שהמהירות תתאפס בתוך פרק הזמן, ותחליף סימן.', 'מהניסוח: "מחליף כיוון במהלך הפרק". v₀ = ' + f(p.v0, 0) + ' m/s חיובית, T = ' + f(p.T, 0) + ' s.', 'החלפת כיוון = המהירות עוברת דרך אפס. בגרף v(t): הקו חוצה את ציר הזמן בין 0 ל־T.', 'התנאי נוגע לרגע t*, לא ל־T עצמו.', 'לדרוש v(T) < 0: זה לא מספיק לתיאור, גם תנועה שחזרה ואז נעצרה מחליפה כיוון.'),
      S('מוצאים את t*', ['v₀ + at* = 0 ⟹ t* = ' + ltr(frac('−v<sub>0</sub>', 'a'))], 'פותרים את v = 0 עבור הזמן.', 'המשוואה v = v₀ + at.', 't* נותן את מקום החצייה בגרף, ולכן את התנאי האלגברי.', 'יחידות: (m/s)/(m/s²) = s ✓.', 'לחלק ב־v₀ במקום ב־a.'),
      S('תנאי חיוב: t* > 0', ['t* > 0 ⟹ a < 0'], 'מתוך −v₀/a > 0 עם v₀ > 0 מסיקים שהמכנה שלילי.', 'v₀ > 0 נתון.', 'אם a חיובית, הגוף רק מאיץ קדימה ו־v לא מתאפסת בעתיד.', 'a שלילית: תאוצה נגד כיוון התנועה ✓.', 'להתעלם מהסימן של a.'),
      S('תנאי t* < T: זהירות עם הסימן', [`${ltr(frac('−v<sub>0</sub>', 'a'))} < T`, `−v<sub>0</sub> > aT &nbsp; (כופלים ב־a &lt; 0: האי־שוויון מתהפך)`, `a < ${ltr(frac('−v<sub>0</sub>', 'T'))}`], 'מכפילים ב־a ואז מחלקים ב־T (חיובי).', 'a < 0 מצעד 3 הוא שמכתיב את ההיפוך.', 'כפל או חילוק בגודל שלילי הופך את כיוון האי־שוויון.', 'בדיקה: a = −10 גורם ל־t* קטן מ־T (מחליף), ו־a = −0.1 לא: עקבי עם a < סף ✓.', 'לשכוח להפוך את הסימן ולקבל a > −v₀/T.'),
      S('מציבים ובודקים יחידה', [`a < ${ltr(frac(`−${f(p.v0, 0)}&nbsp;m/s`, `${f(p.T, 0)}&nbsp;s`))} = ${f(c)}&nbsp;m/s²`], 'מציבים v₀ ו־T.', `v₀ = ${f(p.v0, 0)} m/s ו־T = ${f(p.T, 0)} s מנוסח התרגיל.`, 'הסף הוא בדיוק התאוצה שעוצרת את הגוף ב־T (התרגיל הקודם).', `היחידה m/s² (${P.unitStr(P.unitDiv(U.v0, U.T))}) ✓. בדיוק בסף t* = T: עוצר ב־T ולא מחליף בתוך הפרק.`, 'לכלול את הסף עצמו: שם אין החלפה בתוך הפרק.'),
    ];
  }
  function revViz(p) {
    return function (el) {
      let a = -3, thrVal = () => '';
      const lo = -6, hi = 2, verdict = h('div', { class: 'feedback', role: 'status' }), plHost = h('div', {});
      const model = () => ({ x0: 0, v0: p.v0, a });
      const stage = MotionStage({ T: p.T, models: [{ m: model(), cls: 'main' }] });
      const yr = Lab.range([p.v0, p.v0 + lo * p.T, p.v0 + hi * p.T, 0], 0.1, 4);
      const sl = Slider('התאוצה a', lo, hi, 0.05, a, v => { a = v; redraw(); }, 'm/s²');
      function redraw() {
        const m = model(), tt = P.turnInside(m, 0, p.T), vT = P.vel(m, p.T);
        stage.setModels([{ m, cls: 'main' }]);
        const pl = Plot({ x: [0, p.T], y: yr, xLabel: 't (s)', yLabel: 'v (m/s)', h: 200, aria: 'גרף מהירות וזמן עם חציית אפס', xStep: p.T > 5 ? 2 : 1 });
        pl.curve(t => P.vel(m, t), 0, p.T, 'cv'); if (tt !== null) { pl.dot(tt, 0, 'dot turnpt', 7); pl.vline(tt, 'turn'); }
        plHost.innerHTML = ''; plHost.append(pl.svg);
        const atEdge = Math.abs(vT) < 0.011 && tt === null;
        verdict.className = 'feedback ' + (tt !== null ? 'ok' : atEdge ? '' : 'no');
        verdict.innerHTML = tt !== null ? `מחליף כיוון ב־${ltr('t* = ' + fmt(tt, 2) + ' s')} בתוך הפרק: הגרף חוצה את האפס.` : atEdge ? `בדיוק בגבול: ${ltr('v(T) = 0')}, עוצר ב־T ולא מחליף כיוון בתוך הפרק.` : `לא מחליף כיוון בפרק (0, ${fmt(p.T, 0)} s): הגרף לא חוצה את האפס לפניו.`;
      }
      const test = (d) => h('button', { class: 'btn', type: 'button', onclick() { const c = P.parseNum(thrVal()); if (isNaN(c)) { verdict.className = 'feedback no'; verdict.textContent = 'הזינו קודם את הסף שחישבתם.'; return; } a = Math.max(lo, Math.min(hi, +(c + d).toFixed(3))); sl.set(a); redraw(); } }, d < 0 ? 'מעט מתחת לסף שלי' : d === 0 ? 'בדיוק בסף שלי' : 'מעט מעל הסף שלי');
      el.append(sl.el, h('div', { class: 'controls' }, test(-0.2), test(0), test(0.2)), verdict, plHost, stage.el);
      redraw();
      return { update(ctx) { thrVal = () => ctx.input('thr'); } };
    };
  }
  function revSec(root) {
    root.append(h('div', { class: 'card' }, h('p', {}, 'כאן מגלים עבור אילו ערכי a הגוף מחליף כיוון בפרק הזמן הנתון. הפתרון האלגברי מתחבר לגרף: מקום החצייה של v(t) בציר הזמן. שימו לב לסימן האי־שוויון כשכופלים בגודל שלילי.')));
    const box = h('div', {}); root.append(box);
    Practice(box, {
      key: 'params-reverse', title: 'עבור אילו a הגוף מחליף כיוון',
      gen(i) {
        const p = P.REV_POOL[i % P.REV_POOL.length], c = P.reversalThreshold(p.v0, p.T);
        return {
          sequential: true, viz: revViz(p),
          prompt: `<p>גוף מתחיל במהירות חיובית ${ltr(`v<sub>0</sub> = ${sv(p.v0, 'm/s', 0)}`)} ונע בתאוצה קבועה <b>a</b>.</p><p>עבור אילו ערכי a הגוף <b>מחליף כיוון</b> בפרק הזמן ${ltr(`0 < t < ${fmt(p.T, 0)} s`)}?</p>`,
          fields: [
            { id: 'cond', kind: 'choice', label: 'מהו תנאי ההחלפה?', short: 'תנאי', answer: 'cross', options: [{ v: 'stopT', t: 'v(T) = 0' }, { v: 'cross', t: 'v מתאפסת ברגע t* בין 0 ל־T' }, { v: 'xneg', t: 'x(T) < 0' }], wrong: v => v === 'stopT' ? 'זו עצירה בקצה הפרק. החלפה פירושה חציית אפס בתוכו.' : 'המיקום אינו קובע החלפת כיוון: המהירות כן.', explain: 'נכון: v חוצה את האפס בתוך הפרק.' },
            { id: 'tstar', kind: 'choice', label: 'מהו t*?', short: 't*', answer: 'r', options: [{ v: 'r', t: 't* = −v₀ / a' }, { v: 'p', t: 't* = v₀ · a' }, { v: 'q', t: 't* = −a / v₀' }], wrong: () => 'פתרו v₀ + at* = 0 עבור t*.', explain: 'נכון: v₀ + at* = 0 ⟹ t* = −v₀/a.' },
            { id: 'sign', kind: 'choice', label: 'כדי ש־t* יהיה חיובי (עם v₀ > 0), מה נדרש ל־a?', short: 'סימן', answer: 'neg', options: [{ v: 'neg', t: 'a < 0' }, { v: 'pos', t: 'a > 0' }], wrong: () => 'מינוס חלקי a חיובי רק כש־a שלילית.', explain: 'נכון: a < 0, תאוצה נגד כיוון התנועה.' },
            { id: 'flip', kind: 'choice', label: 'מכפילים את −v₀/a < T ב־a (שלילי). מה קורה לאי־השוויון?', short: 'היפוך', answer: 'flip', options: [{ v: 'flip', t: 'מתהפך: −v₀ > aT' }, { v: 'keep', t: 'נשאר: −v₀ < aT' }], wrong: () => 'כפל בגודל שלילי הופך את כיוון האי־שוויון.', explain: 'נכון: −v₀ > aT.' },
            { id: 'thr', kind: 'num', label: 'הסף: a < ?', short: 'סף', unit: 'm/s²', answer: c, tol: 0.01, wrong: v => Math.abs(v + c) < 0.02 ? 'הסימן הפוך: הסף שלילי, כי a < 0.' : 'a < −v₀ / T. בדקו הצבה.' },
            { id: 'dir', kind: 'choice', label: 'התשובה היא:', short: 'כיוון האי־שוויון', answer: 'less', options: [{ v: 'less', t: 'a < הסף (תאוצה שלילית גדולה יותר בגודלה)' }, { v: 'more', t: 'a > הסף' }], wrong: () => 'בדקו בהדמיה עם הכפתורים מעל ומתחת לסף.', explain: 'נכון: a < הסף. בדיוק בסף הגוף נעצר ב־T ואינו מחליף בתוך הפרק.' },
            { id: 'unit', kind: 'choice', label: 'מהי יחידת הסף? (בדיקת יחידות)', short: 'יחידה', answer: 'm/s²', options: ['m/s²', 'm/s', 's'].map(x => ({ v: x, t: x })), wrong: () => `הסף הוא תאוצה: (m/s)/s = ${P.unitStr(P.unitDiv(U.v0, U.T))}.`, explain: `נכון: ${ltr(P.unitStr(P.unitDiv(U.v0, U.T)))}.` },
          ],
          hints: ['החלפת כיוון: מה קורה ל־v ברגע ההחלפה, ואיפה זה נראה בגרף v(t)?', 'פתרו v = 0 עבור t* ודרשו 0 < t* < T.', 'כשמכפילים או מחלקים בגודל שלילי, הופכים את סימן האי־שוויון.', 'הסף שווה לתאוצה שעוצרת את הגוף בדיוק ב־T; בדקו בהדמיה משני צדדיו.'],
          solution: revSol(p), done: 'הסף נכון. נסו בהדמיה את הכפתורים "מעט מתחת", "בדיוק" ו"מעט מעל" הסף שלכם.',
        };
      },
    });
  }

  Lab.register({
    id: 'params', title: 'תרגול עם פרמטרים', syllabus: [1, 2],
    blurb: 'משנים את x₀, v₀ ו־a אחד בכל פעם וחוזים מה ישתנה. פותרים תאוצה לא ידועה לעצירה ב־T ומוצאים עבור אילו a הגוף מחליף כיוון.',
    practice: ['שינוי פרמטר אחד וניבוי לפני השוואה', 'מציאת a כך שהגוף נעצר ברגע T, עם בדיקה בהדמיה', 'תנאי להחלפת כיוון וחציית האפס בגרף v(t)', 'בדיקת יחידות הפרמטרים'],
    sections: [{ title: 'שינוי פרמטר אחד', render: change, lab: 'kinGeneral' }, { title: 'a לעצירה ב־T', render: stopSec, lab: 'kinGeneral' }, { title: 'מתי מחליף כיוון', render: revSec, lab: 'kinGeneral' }],
  });
})();
