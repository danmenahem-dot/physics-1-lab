/* מודול 1: וקטורים. חיבור וחיסור, רכיבים, רביע ואז זווית. */
(function () {
  'use strict';
  const { h, s, ltr, eq, q, fmt, Plot, plotWidth, Practice, Predict, Slider } = Lab;
  const P = Phys;
  const sg = v => (v > 0 ? '+' : P.MINUS);
  const side = v => (v > 0 ? 'ימינה' : 'שמאלה');
  const sval = (v, u = 'm') => `${v > 0 ? '+' : P.MINUS}${Math.abs(v)}&nbsp;${u}`;

  /* חץ SVG עם ראש משולש (בלי תלות ב־marker) */
  function arrow(parent, x1, y1, x2, y2, cls, head = 11) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    if (L < 2) return;
    const ux = dx / L, uy = dy / L, bx = x2 - ux * head, by = y2 - uy * head;
    parent.append(s('line', { x1, y1, x2: bx + ux * 2, y2: by + uy * 2, class: 'vec ' + cls }),
      s('polygon', { points: `${x2},${y2} ${bx - uy * head * 0.5},${by + ux * head * 0.5} ${bx + uy * head * 0.5},${by - ux * head * 0.5}`, class: cls, style: { fill: 'currentColor' } }));
  }
  const colorOf = cls => ({ vA: '#ffa04d', vB: '#55aaff', vR: '#ffd75e' }[cls.split(' ')[0]] || '#e9eef5');
  function arr(parent, x1, y1, x2, y2, cls) {
    const g = s('g', { style: { color: colorOf(cls) } }); arrow(g, x1, y1, x2, y2, cls); parent.append(g);
  }
  const txt = (parent, x, y, t, cls, anchor) => parent.append(s('text', { x, y, class: cls || 'lbl', 'text-anchor': anchor || 'middle' }, String(t).replace(/&nbsp;/g, ' ')));
  function arcPath(cx, cy, r, a0, a1, full) {
    let d = a1 - a0;
    if (!full) { while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; }
    const sweep = full ? 0 : (d > 0 ? 0 : 1), large = full && a1 - a0 > Math.PI ? 1 : 0;
    return `M${cx + r * Math.cos(a0)} ${cy - r * Math.sin(a0)} A${r} ${r} 0 ${large} ${sweep} ${cx + r * Math.cos(a1)} ${cy - r * Math.sin(a1)}`;
  }

  /* ---------- 1. למה צריך וקטור ---------- */
  function why(root) {
    let phi = 90;
    const W = plotWidth(), sc = Math.min(44, (W - 40) / 9), H = 250, ox = 24 + sc * 1.5, oy = H - 50;
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'vsvg', role: 'img', 'aria-label': 'הליכה של 3 מטר ואחריה 4 מטר בזווית משתנה' });
    const out = h('div', { class: 'readout' });
    function draw() {
      svg.innerHTML = '';
      const X = x => ox + x * sc, Y = y => oy - y * sc, r = phi * Math.PI / 180;
      const A = [3, 0], B = [4 * Math.cos(r), 4 * Math.sin(r)], R = [A[0] + B[0], A[1] + B[1]];
      svg.append(s('line', { x1: X(-1.5), x2: X(8), y1: Y(0), y2: Y(0), class: 'axis0' }));
      arr(svg, X(0), Y(0), X(A[0]), Y(A[1]), 'vA'); arr(svg, X(A[0]), Y(A[1]), X(R[0]), Y(R[1]), 'vB');
      svg.append(s('line', { x1: X(0), y1: Y(0), x2: X(R[0]), y2: Y(R[1]), class: 'vec vR dash' }));
      txt(svg, X(1.5), Y(0) + 22, 'A = 3 m', 'lbl'); txt(svg, X(A[0] + B[0] / 2) + 14, Y(B[1] / 2) - 8, 'B = 4 m', 'lbl');
      const len = P.mag(R[0], R[1]);
      out.innerHTML = `<div><b>זווית בין B לכיוון של A</b><span>${phi}°</span></div><div><b>המרחק מההתחלה</b><span>${fmt(len, 2)} m</span></div>`;
    }
    const sl = Slider('זווית של ההליכה השנייה', 0, 180, 1, phi, v => { phi = v; draw(); }, '°');
    const preds = Predict({
      q: 'הלכנו 3 מטר, ואחר כך עוד 4 מטר. כמה רחוק נהיינו מנקודת ההתחלה?',
      options: [{ v: '7', t: 'בדיוק 7 מטר' }, { v: '1', t: 'בדיוק 1 מטר' }, { v: '5', t: 'בדיוק 5 מטר' }, { v: 'range', t: 'תלוי בכיוונים: בין 1 ל־7 מטר' }],
      correct: 'range', immediate: true,
      explain: 'שני הגדלים (3 ו־4) לא קובעים את התוצאה. באותו כיוון מקבלים 7, בכיוונים מנוגדים 1, ובזווית ישרה 5. כדי לתאר מעבר צריך גודל וכיוון יחד, וזה וקטור. נסו בהדמיה למטה.',
    });
    root.append(h('div', { class: 'card' }, h('h2', {}, 'שאלה לפני שמגדירים משהו'), preds.el),
      h('div', { class: 'split' }, h('div', {}, svg), h('div', {},
        h('h3', {}, 'שחקו: שנו את הכיוון של ההליכה השנייה'), sl.el, out,
        h('div', { class: 'controls' }, [0, 90, 180].map(v => h('button', { class: 'btn', type: 'button', onclick() { phi = v; sl.set(v); draw(); } }, `${v}°`))),
        h('p', {}, 'שימו לב: הגדלים נשארו 3 ו־4 מטר, והתוצאה השתנתה בין 1 ל־7 מטר. אותו גודל, כיוון אחר, העתק אחר.'),
        h('p', { class: 'note' }, 'ההגדרה: סקלר הוא גודל שמספיק בשבילו מספר ויחידה (מסה, זמן). וקטור הוא גודל שצריך לתת לו גם כיוון (העתק, מהירות, תאוצה).'))));
    draw();
  }

  /* ---------- 2. A − B על ציר ---------- */
  function sol1D(a, b) {
    const r = P.sub1D(a, b), A = Math.abs(a), B = Math.abs(b);
    const opp = a * b < 0;
    return [
      { title: 'בוחרים ציר וכותבים כל וקטור עם סימן', eq: [`A = ${sval(a)}`, `B = ${sval(b)}`],
        what: 'מגדירים +x ימינה וכותבים כל וקטור כגודל עם סימן.',
        source: `מהניסוח: A הוא ${A} מטר ${side(a)}, ולכן סימנו ${sg(a)}. B הוא ${B} מטר ${side(b)}, ולכן סימנו ${sg(b)}.`,
        why: 'חיסור וקטורים עוסק בכיוונים. על ציר אחד הכיוון הוא הסימן, ולכן חייבים לרשום אותו כדי לא לאבד אותו.',
        check: 'שני הערכים ביחידות מטר. מה שמצביע שמאלה מקבל מינוס.', mistake: 'לרשום רק גדלים (' + A + ' ו־' + B + ') ולאבד את הכיוון.' },
      { title: 'הופכים חיסור לחיבור של ההפוך', eq: ['A − B = A + (−B)', `−B = ${sval(-b)}`],
        what: 'מחליפים את B בוקטור הפוך לו: אותו גודל, כיוון מנוגד.',
        source: `את ערך B לקחנו מצעד 1. ההפוך שלו הוא ${sval(-b)}.`,
        why: 'חיבור ראש לזנב אנחנו כבר יודעים לצייר. חיסור הוא בדיוק חיבור של ההפוך (שלבים 2 ו־3 בהדמיה).',
        check: `−B מצביע ${side(-b)}, הפוך ל־B שמצביע ${side(b)}.`, mistake: 'להפוך גם את A, או לשכוח שהסימן של B כבר נמצא בתוך הערך שלו.' },
      { title: 'מציבים ומחשבים', eq: [`A − B = (${sval(a, '')}) − (${sval(b, '')})`, `= ${sval(a, '')} + (${sval(-b, '')}) = ${sval(r.value)}`],
        what: 'מציבים את הערכים עם הסימנים ומחברים.',
        source: 'הערכים A ו־B מצעד 1, וההפוך מצעד 2.',
        why: 'חיבור ראש לזנב על ציר הוא חיבור אלגברי של הערכים המסומנים.',
        check: `יחידות: מטר. הסימן ${sg(r.value)} אומר שהתוצאה מצביעה ${side(r.value)}.`, mistake: `לחשב ${A} − ${B} = ${A - B}: זה חיסור גדלים בלי סימנים.` },
      { title: 'גודל וכיוון', eq: [`|A − B| = ${r.magnitude}&nbsp;m, כיוון: ${r.value > 0 ? '+x (ימינה)' : '−x (שמאלה)'}`],
        what: 'קוראים גודל מהערך המוחלט וכיוון מהסימן.',
        source: 'מהתוצאה בצעד 3.', why: 'גודל וקטור אינו שלילי; הסימן שייך לכיוון.',
        check: opp ? 'A ו־B בכיוונים הפוכים, לכן הגדלים מצטרפים: ' + A + ' + ' + B + ' = ' + (A + B) + ' ✓.' : 'A ו־B באותו כיוון, לכן הגדלים מתחסרים: ||' + A + ' − ' + B + '|| = ' + Math.abs(A - B) + ' ✓.',
        mistake: 'לענות "11" בלי כיוון, או לתת מינוס כגודל.' },
    ];
  }

  function viz1D(a, b) {
    return function (root) {
      const W = plotWidth(), H = 232, lim = Math.max(12, Math.ceil(Math.abs(a - b)) + 2, Math.abs(a) + 2, Math.abs(b) + 2);
      const X = x => W / 2 + x * (W / 2 - 24) / lim;
      let manual = 0, hintStage = 0, solShown = false;
      const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'vsvg', role: 'img', 'aria-label': 'חיסור וקטורים על ציר' });
      const names = ['1. A ו־B', '2. הופכים את B', '3. ראש לזנב', '4. התוצאה'];
      const btns = names.map((n, i) => h('button', { type: 'button', class: 'btn', onclick() { manual = i; draw(); } }, n));
      function draw() {
        const st = Math.max(manual, hintStage, solShown ? 3 : 0);
        btns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === st)));
        svg.innerHTML = '';
        const base = 206;
        svg.append(s('line', { x1: 8, x2: W - 8, y1: base, y2: base, class: 'axis0' }));
        for (let x = -lim; x <= lim; x += 2) { svg.append(s('line', { x1: X(x), x2: X(x), y1: base - 5, y2: base + 5, class: 'axis0' })); txt(svg, X(x), base + 20, fmt(x, 0), 'tick'); }
        txt(svg, W - 10, base - 10, '+x (m)', 'axlabel', 'end');
        svg.append(s('line', { x1: X(0), x2: X(0), y1: 14, y2: base, class: 'grid' }));
        arr(svg, X(0), 36, X(a), 36, 'vA'); txt(svg, X(a / 2), 26, `A = ${sval(a)}`, 'lbl');
        const bGhost = st >= 1;
        const gB = s('g', { style: { opacity: bGhost ? 0.35 : 1 } }); arr(gB, X(0), 80, X(b), 80, 'vB'); svg.append(gB);
        txt(svg, X(b / 2), 70, `B = ${sval(b)}`, 'lbl');
        if (st === 1) { arr(svg, X(0), 120, X(-b), 120, 'vB dash'); txt(svg, X(-b / 2), 110, `−B = ${sval(-b)}`, 'lbl'); }
        if (st >= 2) {
          svg.append(s('line', { x1: X(a), x2: X(a), y1: 36, y2: 120, class: 'comp', stroke: '#9aa9bf' }));
          arr(svg, X(a), 120, X(a - b), 120, 'vB dash'); txt(svg, X(a - b / 2 * 1) + 0, 110, `−B`, 'lbl');
        }
        if (st >= 3) { arr(svg, X(0), 162, X(a - b), 162, 'vR'); txt(svg, X((a - b) / 2), 152, `A − B = ${sval(a - b)}`, 'lbl'); }
      }
      draw(); root.append(svg, h('div', { class: 'controls' }, btns), h('p', { class: 'note' }, 'אפשר לעבור בין השלבים ידנית; הרמזים מקדמים אותם בעצמם.'));
      return { update(ctx) { hintStage = ctx.hint >= 4 ? 3 : ctx.hint >= 3 ? 1 : 0; solShown = ctx.solution; draw(); } };
    };
  }

  function sub1Dsec(root) {
    Practice(root, {
      key: 'vectors-sub1d', title: 'חיסור וקטורים על ציר',
      gen(i) {
        const [a, b] = P.subPair(i), r = P.sub1D(a, b), A = Math.abs(a), B = Math.abs(b);
        const mk = viz1D(a, b);
        return {
          prompt: `<p>ציר x חיובי ימינה. <b>A</b> הוא ${A} מטר ${side(a)} ו־<b>B</b> הוא ${B} מטר ${side(b)}.</p><p>מצאו את הגודל ואת הכיוון של ${ltr('A − B')}.</p>`,
          fields: [
            { id: 'mag', kind: 'num', label: 'גודל ' + ltr('|A − B|'), short: 'גודל', unit: 'm', answer: r.magnitude, tol: 0.01,
              wrong: v => Math.abs(v - Math.abs(a + b)) < 0.01 ? 'חישבתם A + B. חיסור הוא חיבור של ההפוך: A + (−B).' : Math.abs(v - Math.abs(A - B)) < 0.01 ? 'חיסרתם גדלים בלי סימנים. הסימן של B כבר מכיל את הכיוון שלו.' : null },
            { id: 'dir', kind: 'choice', label: 'כיוון התוצאה', short: 'כיוון', answer: r.dir, options: [{ v: 'right', t: 'ימינה (+x)' }, { v: 'left', t: 'שמאלה (−x)' }],
              wrong: () => 'בדקו את הסימן של A − B אחרי ההצבה. סימן חיובי הוא ימינה.' },
          ],
          hints: ['כתבו כל וקטור עם סימן לפי הציר: מה הסימן של A ומה הסימן של B?', 'חיסור הוא חיבור של ההפוך: ' + ltr('A − B = A + (−B)') + '.', 'מה כיוון ' + ltr('−B') + '? הפכו את B (שלב 2 בהדמיה).', 'חברו ראש לזנב: מראש A הוסיפו את ' + ltr('−B') + ' (שלב 3). התוצאה היא החץ מהראשית לראש ' + ltr('−B') + '.'],
          solution: sol1D(a, b), viz: root2 => mk(root2),
          done: `נכון: ${ltr(`A − B = ${sval(r.value)}`)}. אפשר לפתוח את הפתרון המלא לבדוק את הדרך, או לעבור לתרגיל דומה.`,
        };
      },
    });
  }

  /* ---------- 3. גרירת וקטורים ורכיבים ---------- */
  function drag(root) {
    let A = [4, 3], B = [-3, 1], op = '-', showComp = true, showNegB = true, answered = false;
    const W = plotWidth(), sc = W / 26, H = sc * 16, ox = W / 2, oy = H / 2;
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'vsvg', role: 'img', 'aria-label': 'מישור עם וקטורים A ו־B שאפשר לגרור' });
    const X = x => ox + x * sc, Y = y => oy - y * sc;
    const read = h('div', { class: 'readout' }), gate = h('div', {}), fb = h('div', { class: 'feedback', role: 'status' });
    let dragging = null;
    svg.addEventListener('pointerdown', e => {
      const t = e.target.closest && e.target.closest('[data-h]');
      if (!t) return; dragging = t.getAttribute('data-h') === 'A' ? A : B; svg.setPointerCapture(e.pointerId); e.preventDefault();
    });
    svg.addEventListener('pointermove', e => {
      if (!dragging) return; const rc = svg.getBoundingClientRect();
      const px = (e.clientX - rc.left) * W / rc.width, py = (e.clientY - rc.top) * H / rc.height;
      dragging[0] = Math.max(-12, Math.min(12, Math.round((px - ox) / sc * 2) / 2)); dragging[1] = Math.max(-8, Math.min(8, Math.round((oy - py) / sc * 2) / 2));
      answered = false; fb.className = 'feedback'; fb.textContent = ''; draw();
    });
    const endDrag = () => { dragging = null; };
    svg.addEventListener('pointerup', endDrag); svg.addEventListener('pointercancel', endDrag);
    const R = () => (op === '-' ? [A[0] - B[0], A[1] - B[1]] : [A[0] + B[0], A[1] + B[1]]);
    function comps(v, cls) {
      svg.append(s('path', { d: `M${X(0)} ${Y(0)} L${X(v[0])} ${Y(0)} L${X(v[0])} ${Y(v[1])}`, class: 'comp', stroke: colorOf(cls) }));
    }
    function draw() {
      const r = R();
      svg.innerHTML = '';
      for (let x = -12; x <= 12; x++) svg.append(s('line', { x1: X(x), x2: X(x), y1: 0, y2: H, class: x === 0 ? 'axis0' : 'grid' }));
      for (let y = -8; y <= 8; y++) svg.append(s('line', { x1: 0, x2: W, y1: Y(y), y2: Y(y), class: y === 0 ? 'axis0' : 'grid' }));
      txt(svg, W - 8, Y(0) - 8, 'x (m)', 'axlabel', 'end'); txt(svg, X(0) + 8, 14, 'y (m)', 'axlabel', 'start');
      if (showComp) { comps(A, 'vA'); comps(B, 'vB'); comps(r, 'vR'); }
      arr(svg, X(0), Y(0), X(A[0]), Y(A[1]), 'vA'); arr(svg, X(0), Y(0), X(B[0]), Y(B[1]), 'vB');
      if (op === '-' && showNegB) { arr(svg, X(0), Y(0), X(-B[0]), Y(-B[1]), 'vB dash'); arr(svg, X(A[0]), Y(A[1]), X(r[0]), Y(r[1]), 'vB dash'); txt(svg, X(-B[0]) + 4, Y(-B[1]) - 8, '−B', 'lbl'); }
      if (op === '+' && showNegB) arr(svg, X(A[0]), Y(A[1]), X(r[0]), Y(r[1]), 'vB dash');
      arr(svg, X(0), Y(0), X(r[0]), Y(r[1]), 'vR');
      txt(svg, X(A[0]) + 10, Y(A[1]) - 10, 'A', 'lbl'); txt(svg, X(B[0]) + 10, Y(B[1]) - 10, 'B', 'lbl'); txt(svg, X(r[0]) + 12, Y(r[1]) + 18, op === '-' ? 'A−B' : 'A+B', 'lbl');
      [[A, 'vA', 'A'], [B, 'vB', 'B']].forEach(([v, cls, nm]) => {
        const c = s('circle', { cx: X(v[0]), cy: Y(v[1]), r: 17, class: 'handle', tabindex: 0, 'aria-label': `ידית של ${nm}` });
        c.setAttribute('data-h', nm);
        c.addEventListener('keydown', e => { const d = { ArrowLeft: [-.5, 0], ArrowRight: [.5, 0], ArrowUp: [0, .5], ArrowDown: [0, -.5] }[e.key]; if (d) { v[0] += d[0]; v[1] += d[1]; e.preventDefault(); answered = false; draw(); } });
        svg.append(c);
      });
      const cell = (t, v) => `<div><b>${t}</b><span>${v}</span></div>`;
      const mm = (v, d = 1) => `${fmt(v, d)}`;
      read.innerHTML = cell('A (רכיבים)', `(${mm(A[0])}, ${mm(A[1])}) m`) + cell('B (רכיבים)', `(${mm(B[0])}, ${mm(B[1])}) m`) +
        cell(op === '-' ? 'A − B (רכיבים)' : 'A + B (רכיבים)', `(${mm(r[0])}, ${mm(r[1])}) m`) + cell('גודל התוצאה', `${fmt(P.mag(r[0], r[1]), 2)} m`) +
        (answered && P.angleDeg(r[0], r[1]) !== null ? cell('זווית מ־+x נגד כיוון השעון', `${fmt(P.angleDeg(r[0], r[1]), 1)}°`) : cell('זווית', 'מוסתרת עד שבוחרים רביע'));
      gate.innerHTML = '';
      const qd = P.quadrant(r[0], r[1]);
      if (qd === 'origin') gate.append(h('p', { class: 'note' }, 'התוצאה היא וקטור האפס: אין לו כיוון.'));
      else if (!answered) {
        const opts = [[1, 'רביע I'], [2, 'רביע II'], [3, 'רביע III'], [4, 'רביע IV'], ['axis', 'על ציר']];
        gate.append(h('p', {}, 'לפני שחושפים את הזווית: באיזה רביע נמצאת התוצאה?'), h('div', { class: 'chips' }, opts.map(([v, t]) => h('button', { class: 'chip', type: 'button', onclick() {
          const truth = typeof qd === 'number' ? qd : 'axis';
          if (v === truth) { answered = true; fb.className = 'feedback ok'; fb.textContent = 'נכון. עכשיו הזווית נחשפת ואפשר לבדוק אותה מול השרטוט.'; draw(); } else { fb.className = 'feedback no'; fb.textContent = 'בדקו את הסימנים של שני הרכיבים של התוצאה ואז נסו שוב.'; }
        } }, t))));
      }
      if (answered && typeof qd === 'number') {
        const th = P.angleDeg(r[0], r[1]) * Math.PI / 180, rad = 34;
        svg.append(s('path', { d: arcPath(X(0), Y(0), rad, 0, th, true), class: 'comp', stroke: '#ffd75e', style: { strokeDasharray: 'none', strokeWidth: 3 } }));
      }
    }
    const presets = [['הדוגמה מהציר: A=7, B=−4', () => { A = [7, 0]; B = [-4, 0]; op = '-'; }], ['רביע שני', () => { A = [-4, 3]; B = [2, -2]; op = '+'; }], ['רביע שלישי', () => { A = [-2, -1]; B = [3, 4]; op = '-'; }]];
    const ctl = h('div', { class: 'controls' },
      h('button', { class: 'chip', type: 'button', 'aria-pressed': 'true', id: 'opm', onclick(e) { op = '-'; sync(); } }, 'A − B'),
      h('button', { class: 'chip', type: 'button', 'aria-pressed': 'false', id: 'opp', onclick() { op = '+'; sync(); } }, 'A + B'),
      h('button', { class: 'chip', type: 'button', 'aria-pressed': 'true', id: 'tc', onclick() { showComp = !showComp; sync(); } }, 'רכיבים'),
      h('button', { class: 'chip', type: 'button', 'aria-pressed': 'true', id: 'tn', onclick() { showNegB = !showNegB; sync(); } }, 'ראש לזנב'));
    function sync() {
      ctl.querySelector('#opm').setAttribute('aria-pressed', String(op === '-')); ctl.querySelector('#opp').setAttribute('aria-pressed', String(op === '+'));
      ctl.querySelector('#tc').setAttribute('aria-pressed', String(showComp)); ctl.querySelector('#tn').setAttribute('aria-pressed', String(showNegB)); answered = false; fb.className = 'feedback'; fb.textContent = ''; draw();
    }
    root.append(h('div', { class: 'split' }, h('div', {}, svg, h('p', { class: 'note' }, 'גררו את העיגולים (או בחרו ידית ולחצו על החצים במקלדת). הקצוות קופצים בצעדים של חצי מטר.')),
      h('div', {}, h('h3', {}, 'מה לנסות'), ctl, h('div', { class: 'controls' }, presets.map(([t, f]) => h('button', { class: 'btn', type: 'button', onclick() { f(); sync(); } }, t))), read, gate, fb,
        h('ul', { class: 'note' }, h('li', {}, 'רכיב x הוא ההטלה על ציר x: חיובי ימינה, שלילי שמאלה.'), h('li', {}, 'שימו לב איך רכיבי A − B הם הפרש הרכיבים: x עם x, y עם y.'), h('li', { html: 'הגודל מחושב מהרכיבים: ' + ltr('√(R<sub>x</sub>² + R<sub>y</sub>²)') + '.' })))));
    draw();
  }

  /* ---------- 4. רביע ואז זווית ---------- */
  const QN = ['', 'I', 'II', 'III', 'IV'];
  const QRULE = ['', 'θ = α', 'θ = 180° − α', 'θ = 180° + α', 'θ = 360° − α'];
  function quadViz(x, y) {
    return function (root) {
      const W = plotWidth(), sc = Math.min(28, (W - 20) / 18), H = sc * 16, ox = W / 2, oy = H / 2;
      const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'vsvg', role: 'img', 'aria-label': 'וקטור במישור עם רכיביו' });
      const X = v => ox + v * sc, Y = v => oy - v * sc, qd = P.quadrant(x, y), al = P.refAngle(x, y), th = P.angleDeg(x, y);
      let k = 0;
      function draw() {
        svg.innerHTML = '';
        if (k >= 1) svg.append(s('rect', { x: qd === 1 || qd === 4 ? X(0) : 0, y: qd <= 2 ? 0 : Y(0), width: W / 2, height: H / 2, fill: '#ffd75e', 'fill-opacity': 0.12 }));
        for (let i = -9; i <= 9; i++) { svg.append(s('line', { x1: X(i), x2: X(i), y1: 0, y2: H, class: i === 0 ? 'axis0' : 'grid' })); }
        for (let i = -8; i <= 8; i++) svg.append(s('line', { x1: 0, x2: W, y1: Y(i), y2: Y(i), class: i === 0 ? 'axis0' : 'grid' }));
        svg.append(s('path', { d: `M${X(0)} ${Y(0)} L${X(x)} ${Y(0)} L${X(x)} ${Y(y)}`, class: 'comp', stroke: '#9aa9bf' }));
        txt(svg, X(x / 2), Y(0) + (y > 0 ? 18 : -8), `R<tspan>x</tspan> = ${sval(x, '')}`.replace('<tspan>x</tspan>', 'ₓ'), 'lbl');
        txt(svg, X(x) + (x > 0 ? 8 : -8), Y(y / 2), `R_y = ${sval(y, '')}`.replace('R_y', 'Rᵧ'), 'lbl', x > 0 ? 'start' : 'end');
        arr(svg, X(0), Y(0), X(x), Y(y), 'vR'); txt(svg, X(x) + (x > 0 ? 10 : -10), Y(y) + (y > 0 ? -8 : 18), 'R', 'lbl', x > 0 ? 'start' : 'end');
        if (k >= 2) {
          const sx = x > 0 ? 1 : -1, r0 = 40, a0 = x > 0 ? 0 : Math.PI, a1 = Math.atan2(y, x);
          svg.append(s('path', { d: arcPath(X(0), Y(0), r0, a0, a1, false), class: 'comp', stroke: '#5fd68c', style: { strokeDasharray: 'none', strokeWidth: 3 } }));
          txt(svg, X(0) + sx * (r0 + 22), Y(0) + (y > 0 ? -10 : 22), 'α', 'lbl');
        }
        if (k >= 3) {
          const t = th * Math.PI / 180, r1 = 62;
          svg.append(s('path', { d: arcPath(X(0), Y(0), r1, 0, t, true), class: 'comp', stroke: '#ffd75e', style: { strokeDasharray: 'none', strokeWidth: 3 } }));
          txt(svg, X(0) + 70, Y(0) - 14, 'θ', 'lbl', 'start');
        }
      }
      draw(); root.append(svg, h('p', { class: 'note' }, 'האזור המסומן מופיע אחרי שבחרתם רביע; α אחרי שחישבתם אותה; θ רק אחרי הסיום.'));
      return { update(ctx) { k = ctx.solvedIds.quad ? (ctx.solvedIds.ref ? (ctx.solvedIds.theta ? 3 : 2) : 1) : 0; draw(); } };
    };
  }
  function quadSolution(x, y) {
    const qd = P.quadrant(x, y), al = P.refAngle(x, y), th = P.angleDeg(x, y);
    return [
      { title: 'קוראים את סימני הרכיבים ומזהים רביע', eq: [`R<sub>x</sub> = ${sval(x, 'm')}, &nbsp; R<sub>y</sub> = ${sval(y, 'm')}`, `רביע ${QN[qd]}`],
        what: 'בודקים את הסימן של x ושל y לפני כל חישוב זווית.', source: 'הרכיבים נקראים מהשרטוט: הקצה נמצא ' + (x > 0 ? 'מימין' : 'משמאל') + ' לציר y ו' + (y > 0 ? 'מעל' : 'מתחת') + ' לציר x.',
        why: 'הרביע קובע לאיזה טווח זוויות הווקטור שייך, וזה מה שהמחשבון לא יודע.', check: 'רביע I: (+,+) · II: (−,+) · III: (−,−) · IV: (+,−).', mistake: 'להתחיל מחישוב arctan ולהניח שהתוצאה היא הזווית הסופית.' },
      { title: 'מחשבים זווית ייחוס חדה α', eq: [`α = arctan( ${frac2('|R<sub>y</sub>|', '|R<sub>x</sub>|')} ) = arctan( ${frac2(Math.abs(y), Math.abs(x))} ) = ${fmt(al, 1)}°`],
        what: 'משתמשים בערכים מוחלטים של הרכיבים.', source: 'הרכיבים מצעד 1; |R<sub>y</sub>| הוא הצלע הניצבת ו־|R<sub>x</sub>| הצמודה במשולש ישר זווית.',
        why: 'עם ערכים מוחלטים מתקבלת זווית חדה בלבד, בלי תלות ברביע. אותה זווית משמשת כל הרביעים.', check: 'α חדה: בין 0° ל־90°. היחידה מעלות.', mistake: 'arctan(R<sub>y</sub>/R<sub>x</sub>) ישירות: מחזיר זווית ברביע שגוי כשהווקטור ברביע II או III.' },
      { title: 'מתאימים לרביע ומקבלים את הזווית θ', eq: [QRULE[qd], `θ = ${fmt(th, 1)}°`],
        what: 'בוחרים את הכלל של הרביע ומודדים מ־+x נגד כיוון השעון.', source: 'α מצעד 2 והרביע מצעד 1.',
        why: 'כל רביע ממוקם בטווח אחר: I (0–90), II (90–180), III (180–270), IV (270–360).', check: `θ = ${fmt(th, 1)}° נמצאת בטווח של רביע ${QN[qd]} ✓.`, mistake: 'להשאיר את α כתשובה, או להשתמש בכלל של רביע אחר.' },
    ];
  }
  const frac2 = (n, d) => Lab.frac(n, d);
  function quadSec(root) {
    Practice(root, {
      key: 'vectors-quadrant', title: 'רביע, זווית ייחוס וזווית',
      gen(i) {
        const [x, y] = P.randomVec(i), qd = P.quadrant(x, y), al = P.refAngle(x, y), th = P.angleDeg(x, y);
        return {
          sequential: true, viz: quadViz(x, y),
          prompt: `<p>וקטור <b>R</b> נתון ברכיבים: ${ltr(`R<sub>x</sub> = ${sval(x)}`)} ו־${ltr(`R<sub>y</sub> = ${sval(y)}`)}.</p><p>מצאו את הזווית θ הנמדדת מציר +x נגד כיוון השעון (0° עד 360°). שלב אחר שלב, והזווית נחשפת רק בסוף.</p>`,
          fields: [
            { id: 'quad', kind: 'choice', label: 'באיזה רביע נמצא R?', short: 'רביע', answer: qd, options: [1, 2, 3, 4].map(v => ({ v, t: `רביע ${QN[v]}` })), wrong: () => 'הסתכלו על הסימנים: ימין/שמאל לפי x, מעל/מתחת לפי y.', explain: 'נכון: הסימנים קובעים רביע ' + QN[qd] + '.' },
            { id: 'ref', kind: 'num', label: `זווית הייחוס ${ltr('α = arctan(|R<sub>y</sub>|/|R<sub>x</sub>|)')}`, short: 'α', unit: '°', answer: al, tol: 0.6, wrong: v => Math.abs(v - th) < 0.7 ? 'זו כבר הזווית המלאה; כאן מבקשים רק את החדה α.' : 'חשבו arctan של היחס בין הערכים המוחלטים.' },
            { id: 'theta', kind: 'num', label: 'הזווית θ מ־+x נגד כיוון השעון', short: 'θ', unit: '°', answer: th, tol: 0.6, wrong: v => Math.abs(v - al) < 0.7 ? 'זו α. התאימו אותה לרביע: ' + QRULE[qd].replace('θ = ', '') + '.' : 'בדקו שהתוצאה בטווח של רביע ' + QN[qd] + '.' },
          ],
          hints: ['מה הסימן של ' + ltr('R<sub>x</sub>') + ' ומה הסימן של ' + ltr('R<sub>y</sub>') + '?', 'רביע I: (+,+) · II: (−,+) · III: (−,−) · IV: (+,−).', 'זווית הייחוס α חדה ונקבעת מהערכים המוחלטים בלבד.', 'כללים: I: θ = α · II: θ = 180° − α · III: θ = 180° + α · IV: θ = 360° − α.'],
          solution: quadSolution(x, y),
        };
      },
    });
  }

  Lab.register({
    id: 'vectors', title: 'וקטורים', syllabus: [2],
    blurb: 'מנקודת העצירה: A הוא 7 מטר ימינה ו־B הוא 4 מטר שמאלה. מוצאים את A − B, גוררים וקטורים ורואים רכיבים.',
    practice: ['חיסור וקטורים על ציר, עם רמזים והדמיה של ההיפוך', 'גרירת A ו־B וקריאת רכיבים', 'בחירת רביע לפני חשיפת הזווית'],
    sections: [{ title: 'למה וקטור?', render: why }, { title: 'A − B על ציר', render: sub1Dsec, lab: 'pathDisp' }, { title: 'גרירה ורכיבים', render: drag, lab: 'compSim' }, { title: 'רביע ואז זווית', render: quadSec, lab: 'quadCalc' }],
  });
})();
