/* מודול 3: נגזרות ואינטגרלים מתוך התנועה. מיתר→משיק, שיפוע v→a, ושטח חתום→העתק. */
(function () {
  'use strict';
  const { h, ltr, eq, fmt, Plot, Practice, Predict, frac } = Lab;
  const P = Phys;
  const M = P.MINUS;
  const sg = v => (v > 0 ? '+' : v < 0 ? M : '');
  const sv = (v, u, d = 2) => `${sg(v)}${fmt(Math.abs(v), d)}&nbsp;${u}`;
  const BASE = P.KIN_POOL[0], T = 4;
  const xf = t => P.pos(BASE, t), vf = t => P.vel(BASE, t);
  const cell = (a, b) => `<div><b>${a}</b><span>${b}</span></div>`;

  /* ---------- 1. למה ---------- */
  function why(root) {
    const pr = Predict({
      q: 'מהירות ממוצעת מחשבים משתי מדידות: ' + ltr('Δx/Δt') + '. כדי לדעת את המהירות <b>ברגע אחד</b> אין שתי מדידות, ו־Δt הוא אפס. מה אפשר לעשות?',
      options: [{ v: 'divzero', t: 'לחלק באפס ולקבל "אינסוף"' }, { v: 'shrink', t: 'לקחת Δt קטן יותר ויותר ולראות לאן הממוצעת מתקרבת' }, { v: 'impossible', t: 'אי אפשר להגדיר מהירות ברגע אחד' }],
      correct: 'shrink', immediate: true,
      explain: 'זה בדיוק הרעיון של הנגזרת: ' + ltr('v = lim<sub>Δt→0</sub> Δx/Δt = dx/dt') + '. בגרף x(t) הממוצעת היא שיפוע מיתר, והגבול הוא שיפוע המשיק. בשלב הבא מכווצים את המרווח ורואים את זה קורה.',
    });
    root.append(h('div', { class: 'card' }, h('h2', {}, 'שאלה לפני שמגדירים משהו'), pr.el),
      h('div', { class: 'card' }, h('h3', {}, 'שלוש תנועות במבט אחד'), h('p', { html: 'כל השלבים כאן משתמשים באותה עגלה מהשלב הקודם: ' + ltr('x(t) = 2 + 6t − 2t²') + ' במטרים, עם ' + ltr('v(t) = 6 − 4t') + ' ו־' + ltr('a = −4 m/s²') + '.' }),
        h('ul', {}, h('li', {}, 'שיפוע של גרף x(t) נותן מהירות.'), h('li', {}, 'שיפוע של גרף v(t) נותן תאוצה.'), h('li', {}, 'שטח חתום מתחת לגרף v(t) נותן העתק.'))));
  }

  /* ---------- ווידג׳ט מיתר ומשיק ---------- */
  function secantWidget(root, cfg) {
    let t0 = 1, k = 0, tan = true, timer = 0, fn = cfg.fns[0];
    const pl = h('div', {}), tbl = h('div', {}), out = h('div', { class: 'readout' }), note = h('p', {});
    const kLab = h('span', { class: 'ltr sval' });
    const kIn = h('input', { type: 'range', min: 0, max: 10, step: 1, value: 0, 'aria-label': 'מרווח הזמן Δt', oninput() { k = +kIn.value; draw(); } });
    const tIn = h('input', { type: 'range', min: 0, max: 2, step: 0.25, value: 1, 'aria-label': 'נקודת המדידה t₀', oninput() { t0 = +tIn.value; draw(); } });
    const tLab = h('span', { class: 'ltr sval' });
    function draw() {
      const dt = 2 / Math.pow(2, k), y0 = fn.f(t0), y1 = fn.f(t0 + dt), sl = (y1 - y0) / dt, ts = fn.d(t0);
      const p = Plot({ x: [0, T], y: fn.y, xLabel: 't (s)', yLabel: `${cfg.name} (${cfg.unit})`, h: 230, aria: `גרף ${cfg.name}(t) עם מיתר ומשיק`, xStep: 1 });
      p.curve(fn.f, 0, T, 'c' + cfg.cls);
      if (tan) p.line(t0 - 0.9, ts * -0.9 + y0, t0 + 0.9, ts * 0.9 + y0, 'tangent');
      p.line(t0 - 0.5 * 0, y0, t0 + dt, y1, 'chord'); p.dot(t0, y0, 'dot'); p.dot(t0 + dt, y1, 'dot turnpt', 5);
      p.label(t0, y0, 't₀', 'lbl', 'end', -8, -8);
      pl.innerHTML = ''; pl.append(p.svg);
      kLab.textContent = `Δt = ${fmt(dt, 4)} s`; tLab.textContent = `t₀ = ${fmt(t0, 2)} s`;
      out.innerHTML = cell(`שיפוע המיתר (${cfg.slopeName} ממוצעת)`, `${fmt(sl, 4)} ${cfg.slopeUnit}`) + cell(`שיפוע המשיק (${cfg.slopeName} רגעית)`, `${fmt(ts, 4)} ${cfg.slopeUnit}`) + cell('ההפרש', `${fmt(sl - ts, 4)} ${cfg.slopeUnit}`);
      note.innerHTML = cfg.noteFor ? cfg.noteFor(fn, t0, dt, sl, ts) : '';
      tbl.innerHTML = '<table class="tbl"><tr><th>Δt (s)</th><th>שיפוע המיתר (' + cfg.slopeUnit + ')</th></tr>' + [0, 1, 2, 3, 4, 6, 8, 10].map(i => { const d = 2 / Math.pow(2, i), s = (fn.f(t0 + d) - y0) / d; return `<tr class="${i === k ? 'cur' : ''}"><td>${fmt(d, 4)}</td><td>${fmt(s, 4)}</td></tr>`; }).join('') + `<tr><td>→ 0</td><td>${fmt(ts, 4)}</td></tr></table>`;
    }
    const auto = h('button', { class: 'btn', type: 'button', onclick() { clearInterval(timer); k = 0; kIn.value = 0; timer = setInterval(() => { if (k >= 10) { clearInterval(timer); return; } k++; kIn.value = k; draw(); }, 700); draw(); } }, 'כווץ אוטומטית');
    const ctl = h('div', {},
      h('label', { class: 'slider' }, h('span', {}, 'מרווח הזמן'), kIn, kLab),
      h('label', { class: 'slider' }, h('span', {}, 'נקודת המדידה'), tIn, tLab),
      h('div', { class: 'controls' }, h('button', { class: 'btn', type: 'button', onclick() { k = Math.min(10, k + 1); kIn.value = k; draw(); } }, 'כווץ ×½'), auto,
        h('button', { class: 'btn', type: 'button', onclick() { clearInterval(timer); k = 0; kIn.value = 0; draw(); } }, 'איפוס'),
        h('button', { class: 'chip', type: 'button', 'aria-pressed': 'true', onclick(e) { tan = !tan; e.currentTarget.setAttribute('aria-pressed', String(tan)); draw(); } }, 'הצג משיק')));
    const pickers = cfg.fns.length > 1 ? h('div', { class: 'chips' }, cfg.fns.map((f, i) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(i === 0), onclick(e) { fn = f; [...e.currentTarget.parentNode.children].forEach((b, j) => b.setAttribute('aria-pressed', String(j === i))); draw(); } }, f.title))) : null;
    root.append(h('div', { class: 'split' }, h('div', {}, pickers, pl, h('div', { class: 'legend' }, h('span', {}, h('i', { style: { background: 'var(--hl)' } }), 'מיתר'), h('span', {}, h('i', { style: { background: 'var(--ca)' } }), 'משיק'))), h('div', {}, ctl, out, note, tbl)));
    draw();
  }

  function secX(root) {
    const pr = Predict({
      q: 'בגרף x(t) של העגלה, בנקודה t₀ = 1 s, ממקטינים את Δt יותר ויותר. שיפוע המיתר יתקרב ל:',
      options: [{ v: '2', t: '2 m/s' }, { v: '0', t: '0 m/s' }, { v: '6', t: '6 m/s' }, { v: '-2', t: '−2 m/s' }],
      correct: '2', immediate: true,
      explain: 'המשיק בנקודה t₀ = 1 s הוא המהירות הרגעית: ' + ltr('v(1) = 6 − 4·1 = 2 m/s') + '. 6 m/s היא המהירות ההתחלתית ב־t = 0, לא ב־1 s.',
    });
    root.append(h('div', { class: 'card' }, pr.el));
    const f = t => xf(t);
    secantWidget(root, {
      name: 'x', unit: 'm', slopeName: 'v', slopeUnit: 'm/s', cls: 'x',
      fns: [{ title: 'x(t) = 2 + 6t − 2t²', f, d: t => vf(t), y: [-8, 8] }],
      noteFor: (fn, t0, dt) => `אלגברה: ${ltr('הפרש = ½aΔt = ' + fmt(BASE.a / 2 * dt, 4) + ' m/s')}. כלומר שיפוע המיתר שווה ל־${ltr('v(t<sub>0</sub>) + ½aΔt')}, והאיבר השני נעלם כש־Δt → 0. משם ${ltr('v = dx/dt')}.`,
    });
  }

  function secV(root) {
    const pr = Predict({
      q: 'בגרף v(t) ישר, ממקטינים את Δt. שיפוע המיתר:',
      options: [{ v: 'change', t: 'ישתנה וישאף למשיק' }, { v: 'const', t: 'לא ישתנה: תמיד אותו ערך' }, { v: 'zero', t: 'ישאף לאפס' }],
      correct: 'const', immediate: true,
      explain: 'בקו ישר המיתר והמשיק הם אותו קו, ולכן השיפוע קבוע: ' + ltr('a = −4 m/s²') + '. תאוצה קבועה פירושה גרף v(t) ישר. עברו לקו המעוקל (תאוצה משתנה) ותראו התכנסות.',
    });
    root.append(h('div', { class: 'card' }, pr.el));
    secantWidget(root, {
      name: 'v', unit: 'm/s', slopeName: 'a', slopeUnit: 'm/s²', cls: 'v',
      fns: [
        { title: 'תאוצה קבועה: v = 6 − 4t', f: vf, d: () => -4, y: [-12, 8] },
        { title: 'תאוצה משתנה: v = 6 − 4t + ½t²', f: t => 6 - 4 * t + 0.5 * t * t, d: t => -4 + t, y: [-12, 8] },
      ],
      noteFor: (fn, t0, dt, sl, ts) => Math.abs(sl - ts) < 1e-9 ? 'שיפוע המיתר שווה לשיפוע המשיק בכל Δt: התאוצה קבועה.' : 'בגרף המעוקל המיתר שונה מהמשיק, וההפרש קטן עם Δt: זו התאוצה הרגעית ' + ltr('a = dv/dt') + '.',
    });
  }

  /* ---------- שטח חתום ---------- */
  function area(root) {
    let t2 = 2, x0 = 2, known = true;
    const pl = h('div', {}), out = h('div', { class: 'readout' }), msg = h('div', { class: 'prompt' });
    function draw() {
      const m = { x0, v0: BASE.v0, a: BASE.a }, ar = P.signedAreas(vf, 0, t2);
      const p = Plot({ x: [0, T], y: [-12, 8], xLabel: 't (s)', yLabel: 'v (m/s)', h: 240, aria: 'גרף מהירות וזמן עם שטח חתום', xStep: 1 });
      p.fill(vf, 0, t2, 'areapos', 'pos'); p.fill(vf, 0, t2, 'areaneg', 'neg');
      p.curve(vf, 0, T, 'cv'); p.vline(t2, 'cursor'); p.dot(t2, vf(t2), 'dot cv');
      const ts = P.turnTime(BASE);
      if (ar.pos > 0.05) p.label(Math.min(ts, t2) / 2, 1.5, 'A₊', 'lbl');
      if (ar.neg < -0.05) p.label((ts + t2) / 2, -2.5, 'A₋', 'lbl');
      pl.innerHTML = ''; pl.append(p.svg);
      out.innerHTML = cell('שטח מעל הציר A₊', `${sv(ar.pos, 'm')}`) + cell('שטח מתחת לציר A₋', `${sv(ar.neg, 'm')}`) +
        cell('העתק Δx = A₊ + A₋', `${sv(ar.net, 'm')}`) + cell('דרך d = A₊ + |A₋|', `${fmt(ar.total, 2)} m`) +
        cell('מיקום סופי', known ? `x = x₀ + Δx = ${fmt(x0, 1)} ${ar.net < 0 ? M : '+'} ${fmt(Math.abs(ar.net), 2)} = ${fmt(x0 + ar.net, 2)} m` : 'לא ניתן לדעת: חסר x₀');
      msg.innerHTML = known ? `בדיקה מול משוואת המיקום: ${ltr('x(' + fmt(t2, 2) + ') = ' + fmt(P.pos(m, t2), 2) + ' m')} ${Math.abs(P.pos(m, t2) - (x0 + ar.net)) < 0.01 ? '✓ זהה לתוצאה מהשטח' : '✗'}.` : 'מהשטח בלבד אפשר לדעת <b>כמה</b> המיקום השתנה, לא <b>איפה</b> הגוף נמצא. השטח אינו מכיל את המיקום ההתחלתי.';
    }
    const sl = Lab.Slider('זמן סיום T', 0.25, T, 0.05, t2, v => { t2 = v; draw(); }, 's');
    const xs = Lab.Slider('מיקום התחלתי x₀', -5, 5, 1, x0, v => { x0 = v; draw(); }, 'm');
    const pr = Predict({
      q: 'לפני שמזיזים: ההעתק של העגלה בין t = 0 ל־t = 4 s (השטח החתום מתחת ל־v(t)) יהיה:',
      options: [{ v: 'pos', t: 'חיובי' }, { v: 'neg', t: 'שלילי' }, { v: 'zero', t: 'אפס' }], correct: 'neg', immediate: true,
      explain: (() => { const a4 = P.signedAreas(vf, 0, T); return `השטח מעל הציר הוא ${fmt(a4.pos, 1)} m והשטח מתחת לציר הוא ${fmt(-a4.neg, 1)} m. שטח מתחת לציר נספר שלילי: ` + ltr(`Δx = ${fmt(a4.pos, 1)} ${M} ${fmt(-a4.neg, 1)} = ${M}${fmt(Math.abs(a4.net), 1)} m`) + '. כדאי לגרור את T ולראות איך הסכום משתנה.'; })(),
    });
    root.append(h('div', { class: 'card' }, pr.el), h('div', { class: 'split' }, h('div', {}, pl, h('div', { class: 'legend' }, h('span', {}, h('i', { style: { background: 'var(--pos)' } }), 'כחול: שטח חיובי (נע בכיוון החיובי)'), h('span', {}, h('i', { style: { background: 'var(--neg)' } }), 'ורוד: שטח שלילי'))),
      h('div', {}, sl.el, h('div', { class: 'controls' }, h('button', { class: 'chip', type: 'button', 'aria-pressed': 'true', onclick(e) { known = !known; e.currentTarget.setAttribute('aria-pressed', String(known)); draw(); } }, 'נתון x₀'), h('div', { style: { flex: 1 } }, xs.el)), out, msg,
        h('ul', { class: 'note' }, h('li', {}, 'העתק: סוכמים עם סימן. דרך: סוכמים ערכים מוחלטים.'), h('li', {}, 'כדי למצוא מיקום סופי צריך את x₀. בטלו את "נתון x₀" כדי לראות מה חסר.')))));
    draw();
  }

  /* ---------- דוגמה ותרגיל: שטח ← העתק, דרך, מיקום ---------- */
  function areaSol(p, x0) {
    const k = P.kinSummary(p), m = k.m, ts = k.tstar, v0 = p.v0, vT = P.vel(m, p.T);
    const A1 = 0.5 * ts * v0, A2 = 0.5 * (p.T - ts) * vT, f = (v, d = 2) => fmt(v, d);
    return [
      { title: 'קוראים מהגרף מתי v מתאפסת', eq: [`v(t) = ${f(v0, 0)} ${p.a >= 0 ? '+' : M} ${f(Math.abs(p.a), 0)}t`, `t* = ${ltr(frac('−v<sub>0</sub>', 'a'))} = ${f(ts)}&nbsp;s`],
        what: 'מוצאים איפה הגרף חוצה את ציר הזמן.', source: `הנתונים v₀ = ${f(v0, 0)} m/s ו־a = ${f(p.a, 0)} m/s² מנוסח התרגיל.`, why: 'השטח צריך להתפצל בנקודה שבה הגרף עובר מצד אחד של הציר לשני, כי שם הסימן של המהירות משתנה.', check: `t* = ${f(ts)} s בתוך 0 עד ${p.T} s. היחידה שניות: (m/s)/(m/s²) = s ✓.`, mistake: 'לחשב שטח אחד מ־0 עד T בלי לפצל.' },
      { title: 'שטח כל חלק (משולש)', eq: [`A<sub>1</sub> = ½·${f(ts)}·(${f(v0, 0)}) = ${f(A1)}&nbsp;m`, `A<sub>2</sub> = ½·${f(p.T - ts)}·(${f(vT, 0)}) = ${f(A2)}&nbsp;m`],
        what: 'מחשבים ½ · בסיס · גובה, עם הגובה החתום (גובה מתחת לציר שלילי).', source: `הגבהים הם v(0) = ${f(v0, 0)} ו־v(${p.T}) = ${f(vT, 0)}. הבסיסים הם t* ו־${p.T} − t*.`, why: 'מתחת לגרף v(t) בין שתי נקודות תנועה קבועה בתאוצה, השטח הוא משולש, ושטח בין v ל־t הוא מטרים: (m/s)·s = m.', check: 'סימן השטח שווה לסימן v באותו קטע.', mistake: 'לחשב שטח כחיובי תמיד גם מתחת לציר.' },
      { title: 'העתק: סכום חתום', eq: [`Δx = A<sub>1</sub> + A<sub>2</sub> = ${f(A1)} + (${f(A2)}) = ${f(k.dx)}&nbsp;m`], what: 'מחברים את השטחים עם הסימנים שלהם.', source: 'שטחים מצעד 2.', why: 'העתק הוא סכום ההשתנויות הקטנות של המיקום, ולכן סכום חתום.', check: 'שווה ל־x(T) − x(0) לפי משוואת המיקום ✓.', mistake: 'לחבר ערכים מוחלטים ולקבל דרך במקום העתק.' },
      { title: 'דרך: סכום מוחלט', eq: [`d = |A<sub>1</sub>| + |A<sub>2</sub>| = ${f(Math.abs(A1))} + ${f(Math.abs(A2))} = ${f(k.d)}&nbsp;m`], what: 'מחברים את גדלי השטחים.', source: 'שטחים מצעד 2.', why: 'דרך היא כמה מטרים עברו בפועל, ולכן לא תלויה בכיוון.', check: `d ≥ |Δx|: ${f(k.d)} ≥ ${f(Math.abs(k.dx))} ✓.`, mistake: 'לזהות דרך עם העתק כשיש החלפת כיוון.' },
      { title: 'מיקום סופי דורש מיקום התחלתי', eq: [`x(${p.T}) = x<sub>0</sub> + Δx = ${f(x0, 0)} + (${f(k.dx)}) = ${f(x0 + k.dx)}&nbsp;m`], what: 'מוסיפים את ההעתק למיקום ההתחלתי.', source: `x₀ = ${f(x0, 0)} m נתון בתרגיל; Δx מצעד 3.`, why: 'השטח מתאר רק שינוי של המיקום. בלי נקודת התחלה אי אפשר לתרגם שינוי למיקום.', check: 'שווה ל־x(T) ממשוואת המיקום: ' + f(P.pos({ x0, v0, a: p.a }, p.T)) + ' m ✓.', mistake: 'לענות שהשטח הוא המיקום.' },
    ];
  }
  function exSec(root) {
    Practice(root, {
      key: 'calculus-area', title: 'שטח חתום, העתק, דרך ומיקום', startSolved: true,
      gen(i) {
        const p = P.KIN_POOL[i % P.KIN_POOL.length], k = P.kinSummary(p), m = k.m;
        return {
          viz(el) {
            const f = t => P.vel(m, t), lo = Math.min(P.vel(m, 0), P.vel(m, p.T)), hi = Math.max(P.vel(m, 0), P.vel(m, p.T));
            const pl = Plot({ x: [0, p.T], y: Lab.range([lo, hi, 0], 0.2, 4), xLabel: 't (s)', yLabel: 'v (m/s)', h: 220, aria: 'גרף v(t) של התרגיל', xStep: 1 });
            pl.fill(f, 0, p.T, 'areapos', 'pos'); pl.fill(f, 0, p.T, 'areaneg', 'neg'); pl.curve(f, 0, p.T, 'cv'); el.append(pl.svg);
            return { update() {} };
          },
          prompt: `<p>גרף v(t) של גוף על ציר x (חיובי ימינה) הוא קו ישר: ${ltr(`v<sub>0</sub> = ${sv(p.v0, 'm/s', 0)}`)}, ${ltr(`a = ${sv(p.a, 'm/s²', 0)}`)}. המיקום ההתחלתי ${ltr(`x<sub>0</sub> = ${sv(p.x0, 'm', 0)}`)}.</p><p>בעזרת השטח מתחת לגרף בין t = 0 ל־t = ${p.T} s מצאו את ההעתק, הדרך והמיקום הסופי.</p>`,
          fields: [
            { id: 'dx', kind: 'num', label: 'העתק Δx (שטח חתום)', short: 'העתק', unit: 'm', answer: k.dx, tol: 0.02, wrong: v => Math.abs(v - k.d) < 0.03 ? 'סכמתם ערכים מוחלטים: זו הדרך. העתק הוא סכום חתום.' : null },
            { id: 'd', kind: 'num', label: 'דרך d', short: 'דרך', unit: 'm', answer: k.d, tol: 0.02, wrong: v => Math.abs(v - Math.abs(k.dx)) < 0.03 ? 'זה גודל ההעתק. סכמו את גדלי שני השטחים.' : null },
            { id: 'need', kind: 'choice', label: 'בלי לדעת את x₀, מה אפשר לקבוע מהשטח בלבד?', short: 'מה אפשר לקבוע', answer: 'disp', options: [{ v: 'disp', t: 'את ההעתק ואת הדרך' }, { v: 'xT', t: 'את המיקום הסופי' }], wrong: () => 'השטח אומר כמה המיקום השתנה, לא איפה היה בהתחלה.' },
            { id: 'xT', kind: 'num', label: 'מיקום סופי x(T)', short: 'מיקום', unit: 'm', answer: p.x0 + k.dx, tol: 0.02, wrong: v => Math.abs(v - k.dx) < 0.03 ? 'זה ההעתק. הוסיפו את x₀.' : null },
          ],
          hints: ['מתי v מתאפסת? ' + ltr('t* = −v<sub>0</sub>/a') + '.', 'כל חלק הוא משולש: ' + ltr('½ · בסיס · גובה') + ', והגובה מתחת לציר שלילי.', 'העתק: סכום עם סימנים. דרך: סכום ערכים מוחלטים.', 'מיקום סופי: ' + ltr('x = x<sub>0</sub> + Δx') + '.'],
          solution: areaSol(p, p.x0),
        };
      },
    });
  }

  /* חשיפת ההדמיות הקיימות לשימוש בתוך פרקי התיאוריה */
  const asSim = fn => () => { const d = h('div', {}); fn(d); return d; };
  Lab.sims.secX = asSim(secX); Lab.sims.secV = asSim(secV); Lab.sims.areaSigned = asSim(area);

  Lab.register({
    id: 'calculus', title: 'נגזרות ואינטגרלים מתוך התנועה', syllabus: [2],
    blurb: 'מכווצים מרווח זמן ורואים מיתר הופך למשיק, קוראים תאוצה משיפוע v(t), וצובעים שטח חתום שנותן העתק, גם בכיוון השלילי.',
    practice: ['שיפוע מיתר → משיק → מהירות רגעית', 'שיפוע v(t) → תאוצה', 'שטח חתום, דרך כוללת ומתי צריך x₀'],
    sections: [{ title: 'למה?', render: why }, { title: 'מיתר ומשיק (x→v)', render: secX, lab: 'secX' }, { title: 'שיפוע v→a', render: secV, lab: 'secV' }, { title: 'שרשרת x→v→a', render: r => r.append(Lab.sims.diffChain()), lab: 'diffChain' }, { title: 'שטח → העתק', render: area, lab: 'areaSigned' },
      { title: 'צבירת שטחים קטנים', render: r => r.append(Lab.sims.accum()), lab: 'accum' }, { title: 'סכומי רימן', render: r => r.append(Lab.sims.riemann()), lab: 'riemann' }, { title: 'אינטגרציה a→v→x', render: r => r.append(Lab.sims.intChain()), lab: 'intChain' }, { title: 'דוגמה ותרגיל', render: exSec }],
  });
})();
