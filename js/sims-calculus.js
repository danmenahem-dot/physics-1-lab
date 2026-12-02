/* הדמיות לפרק הנגזרות והאינטגרלים: שרשרת x→v→a, צבירת שטחים קטנים, סכומי רימן ואינטגרציה a→v→x עם תנאי התחלה.
   כל מספר מחושב מהמשתנים בעזרת Phys, ולא מוקלד בשרטוט. */
(function () {
  'use strict';
  const { h, s, fmt, ltr, Slider, Plot, Predict, range } = Lab, P = window.Phys, M = P.MINUS;
  const row = (t, v) => { const d = h('div', {}); d.innerHTML = Lab.H(`<b>${t}</b><span>${v}</span>`); return d; };
  const sg = v => (v > 0 ? '+' : v < 0 ? M : '');
  const sn = (v, d = 2) => `${sg(v)}${fmt(Math.abs(v), d)}`;
  const term = (v, rest, first) => (Math.abs(v) < 1e-12 ? '' : `${first ? (v < 0 ? M : '') : (v < 0 ? ` ${M} ` : ' + ')}${Math.abs(v) === 1 && rest ? '' : fmt(Math.abs(v), 2)}${rest}`);
  /* ביטוי טקסטואלי של פולינום: מקדמים מהקבוע כלפי מעלה, ובסיס t */
  function poly(cs, v = 't') {
    const parts = []; cs.forEach((c, k) => { if (Math.abs(c) < 1e-12) return; const rest = k === 0 ? '' : k === 1 ? v : `${v}<sup>${k}</sup>`; const first = parts.length === 0; const body = k === 0 ? fmt(Math.abs(c), 2) : (Math.abs(c) === 1 ? rest : `${fmt(Math.abs(c), 2)}${rest}`); parts.push(first ? `${c < 0 ? M : ''}${body}` : `${c < 0 ? ` ${M} ` : ' + '}${body}`); });
    return parts.length ? parts.join('') : '0';
  }
  const mk = (o, n = 120) => { const a = [], b = o.T; for (let i = 0; i <= n; i++) a.push(b * i / n); return a; };
  const rng = (fs, T, pad = 0.18) => { const vals = [0]; fs.forEach(f => mk({ T }).forEach(t => vals.push(f(t)))); return range(vals, pad, 4); };

  /* ---------- מנגנון הפעלה (הפעל/עצור/פריים/איפוס) ---------- */
  function player(T, onTime, stepDt = 0.1) {
    let t = 0, playing = false, raf = 0, last = 0;
    const slider = h('input', { type: 'range', min: 0, max: T, step: 0.01, value: 0, 'aria-label': 'זמן', oninput() { pause(); t = +slider.value; draw(); } });
    const tv = h('span', { class: 'ltr tval' });
    const playBtn = h('button', { type: 'button', class: 'btn primary', onclick() { playing ? pause() : play(); } }, 'הפעל');
    function draw() { slider.value = t; tv.textContent = `t = ${fmt(t, 2)} s`; onTime(t); }
    function tick(now) { if (!playing) return; t = Math.min(T, t + (now - last) / 1000); last = now; draw(); if (t >= T) pause(); else raf = requestAnimationFrame(tick); }
    function play() { if (t >= T) t = 0; playing = true; playBtn.textContent = 'עצור'; last = performance.now(); raf = requestAnimationFrame(tick); }
    function pause() { playing = false; cancelAnimationFrame(raf); playBtn.textContent = t >= T ? 'הפעל שוב' : 'הפעל'; }
    const stp = (d, lab, aria) => h('button', { type: 'button', class: 'btn', 'aria-label': aria, onclick() { pause(); t = Math.max(0, Math.min(T, Math.round((t + d) * 1000) / 1000)); draw(); } }, lab);
    const el = h('div', {}, h('div', { class: 'controls' }, playBtn, stp(-stepDt, '◀ פריים', 'פריים אחורה'), stp(stepDt, 'פריים ▶', 'פריים קדימה'), h('button', { type: 'button', class: 'btn', onclick() { pause(); t = 0; draw(); } }, 'איפוס')), h('label', { class: 'slider' }, h('span', {}, 'הזמן'), slider, tv));
    return { el, draw, get t() { return t; }, setT(v) { t = v; draw(); }, pause };
  }

  Lab.player = player;   // לשימוש חוזר בהדמיות של יחידות אחרות
  /* ---------- 1. שרשרת הגזירה x → v → a ---------- */
  Lab.sims.diffChain = () => {
    const T = 4; let m = { x0: 2, v0: 6, a0: -4, j: 0 };
    const lanes = h('div', {}), eqs = h('div', { class: 'eq-live' }), out = h('div', { class: 'readout' }), note = h('p', { class: 'note' });
    const pl = player(T, draw);
    function draw(t = pl.t) {
      const X = tt => P.posJ(m, tt), V = tt => P.velJ(m, tt), A = tt => P.accJ(m, tt);
      const defs = [
        { f: X, name: 'x', unit: 'm', cls: 'cx', slope: V(t), lab: 'שיפוע המשיק = v' },
        { f: V, name: 'v', unit: 'm/s', cls: 'cv', slope: A(t), lab: 'שיפוע המשיק = a' },
        { f: A, name: 'a', unit: 'm/s²', cls: 'ca', slope: m.j, lab: 'שיפוע = קצב שינוי התאוצה' },
      ];
      lanes.innerHTML = '';
      defs.forEach(d => {
        const p = Plot({ x: [0, T], y: rng([d.f], T), xLabel: 't (s)', yLabel: `${d.name} (${d.unit})`, h: 150, aria: `גרף ${d.name}(t)`, xStep: 1 });
        p.curve(d.f, 0, T, d.cls); p.vline(t, 'cursor'); p.dot(t, d.f(t), 'dot ' + d.cls);
        const y = d.f(t), dx = 0.8; p.line(t - dx, y - d.slope * dx, t + dx, y + d.slope * dx, 'tangent');
        lanes.append(p.svg);
      });
      eqs.innerHTML = '';
      eqs.append(h('div', { class: 'eq', html: [
        `<div>x(t) = ${poly([m.x0, m.v0, m.a0 / 2, m.j / 6])}</div>`,
        `<div>v(t) = dx/dt = ${poly([m.v0, m.a0, m.j / 2])}</div>`,
        `<div>a(t) = dv/dt = ${poly([m.a0, m.j])}</div>`].join('') }));
      out.innerHTML = '';
      out.append(row('המיקום x(t)', `${fmt(X(t), 2)} m`), row('המהירות v = שיפוע x', `${sn(V(t))} m/s`), row('התאוצה a = שיפוע v', `${sn(A(t))} m/s²`));
      note.innerHTML = Math.abs(V(t)) < 0.06 ? 'המשיק לגרף x אופקי: v = 0. הגוף עוצר לרגע (נקודת קיצון של x). שימו לב שהתאוצה אינה בהכרח אפס.' : (V(t) > 0 ? 'גרף x עולה: v חיובית.' : 'גרף x יורד: v שלילית.');
    }
    const sx = Slider('מיקום התחלתי x₀', -5, 8, 1, m.x0, v => { m.x0 = v; draw(); }, 'm');
    const sv = Slider('מהירות התחלתית v₀', -8, 10, 1, m.v0, v => { m.v0 = v; draw(); }, 'm/s');
    const sa = Slider('תאוצה התחלתית a₀', -6, 6, 0.5, m.a0, v => { m.a0 = v; draw(); }, 'm/s²');
    const sj = Slider('קצב שינוי התאוצה j (אפס = תאוצה קבועה)', -3, 3, 0.5, m.j, v => { m.j = v; draw(); }, 'm/s³');
    const pr = Predict({
      q: 'לפני שמשנים משהו: אם מזיזים את x₀ (הגרף העליון עולה כולו למעלה), מה יקרה לגרף v(t) שמתחתיו?',
      options: [{ v: 'same', t: 'לא ישתנה' }, { v: 'up', t: 'יעלה גם הוא' }, { v: 'flat', t: 'יהפוך לשטוח' }], correct: 'same', immediate: true,
      explain: 'v היא שיפוע של x. הזזת כל הגרף למעלה לא משנה שיפועים, ולכן v(t) נשאר זהה. בנגזרת, הקבוע x₀ נעלם: ' + ltr('d(x₀)/dt = 0') + '. נסו לגרור את x₀ ולראות.',
    });
    window.requestAnimationFrame(() => draw(0));
    const root = h('div', { class: 'card' }, h('h4', {}, 'שרשרת הגזירה: מיקום → מהירות → תאוצה'), h('p', { class: 'note' }, 'בכל גרף המשיק בנקודה הכתומה מראה את השיפוע, והשיפוע הוא הערך בגרף שמתחתיו. הגדילו את j כדי לראות תאוצה משתנה.'), pr.el,
      h('div', { class: 'split' }, h('div', {}, lanes, pl.el), h('div', {}, sx.el, sv.el, sa.el, sj.el, eqs, out, note)));
    draw(0);
    return Lab.withFullscreen(root);
  };

  /* ---------- 2. צבירת שטחים קטנים: Δx ≈ Σ v·Δt ---------- */
  Lab.sims.accum = () => {
    const T = 4, m = { x0: 2, v0: 6, a0: -4, j: 0 }; let dt = 0.5;
    const V = t => P.velJ(m, t), X = t => P.posJ(m, t);
    const top = h('div', {}), bot = h('div', {}), out = h('div', { class: 'readout' }), note = h('p', { class: 'note' });
    const pl = player(T, draw);
    function draw(t = pl.t) {
      const nFull = Math.floor(t / dt + 1e-9), tEnd = nFull * dt;
      const p1 = Plot({ x: [0, T], y: rng([V], T), xLabel: 't (s)', yLabel: 'v (m/s)', h: 200, aria: 'גרף מהירות עם פסי שטח קטנים', xStep: 1 });
      let sum = 0;
      for (let i = 0; i < nFull; i++) {
        const l = i * dt, vv = V(l), a = vv * dt; sum += a;
        p1.svg.append(s('path', { d: `M${p1.X(l)} ${p1.Y(0)} L${p1.X(l)} ${p1.Y(vv)} L${p1.X(l + dt)} ${p1.Y(vv)} L${p1.X(l + dt)} ${p1.Y(0)} Z`, class: vv >= 0 ? 'areapos' : 'areaneg', stroke: 'currentColor', 'stroke-width': 0.6 }));
      }
      p1.curve(V, 0, T, 'cv'); p1.vline(t, 'cursor');
      const stair = []; for (let i = 0; i <= nFull; i++) { let acc = 0; for (let k = 0; k < i; k++) acc += V(k * dt) * dt; stair.push([i * dt, m.x0 + acc]); }
      const p2 = Plot({ x: [0, T], y: rng([X], T), xLabel: 't (s)', yLabel: 'x (m)', h: 190, aria: 'מיקום מדויק מול מיקום מצטבר מפסים', xStep: 1 });
      p2.curve(X, 0, T, 'cx ghost'); if (stair.length > 1) p2.path(stair, 'curve ca'); p2.dot(tEnd, m.x0 + sum, 'dot ca'); p2.dot(tEnd, X(tEnd), 'dot cx', 4);
      top.innerHTML = ''; top.append(p1.svg); bot.innerHTML = ''; bot.append(p2.svg);
      const exact = X(tEnd) - m.x0;
      out.innerHTML = ''; out.append(row('מספר הפסים', `${nFull} (כל אחד Δt = ${fmt(dt, 2)} s)`), row('סכום השטחים Σ vΔt', `${sn(sum)} m`), row('ההעתק המדויק x(t) − x₀', `${sn(exact)} m`), row('ההפרש', `${sn(sum - exact)} m`));
      note.innerHTML = 'כל פס הוא העתק קטן: מהירות כפול זמן קצר. הסכום המצטבר בונה את x(t) צעד אחר צעד (הקו הכתום). ככל ש־Δt קטן יותר הקו הכתום מתקרב לקו הכחול המקווקו, שהוא המיקום המדויק.';
    }
    const sd = Slider('רוחב פס Δt', 0.05, 1, 0.05, dt, v => { dt = v; draw(); }, 's');
    const pr = Predict({
      q: 'העגלה מאטה (v יורדת). בפסים שגובהם נלקח בתחילת כל קטע (v בקצה השמאלי), הסכום יהיה:',
      options: [{ v: 'over', t: 'גדול מההעתק האמיתי' }, { v: 'under', t: 'קטן מההעתק האמיתי' }, { v: 'eq', t: 'שווה בדיוק' }], correct: 'over', immediate: true,
      explain: 'v יורדת, ולכן הערך בתחילת כל קטע גדול מהממוצע בקטע: הפסים עודפים. כשהקטעים מתקצרים, ההפרש שואף לאפס. זה הרעיון של האינטגרל. (בחלק שבו v שלילית הכיוון הפוך: הסכום החתום הוא מספר שלילי, וההשוואה היא לפי גודל הערך המדויק ולפי סימן ההפרש בטבלה.)',
    });
    draw(0);
    return Lab.withFullscreen(h('div', { class: 'card' }, h('h4', {}, 'צבירת שטחים קטנים: איך העתקים קטנים נבנים למיקום'), pr.el, h('div', { class: 'split' }, h('div', {}, top, bot, pl.el), h('div', {}, sd.el, out, note))));
  };

  /* ---------- 3. סכומי רימן ---------- */
  const RFN = [
    { title: 'v = t², מ־0 עד 3', f: t => t * t, a: 0, b: 3, F: t => t ** 3 / 3 },
    { title: 'v = 9 − t², מ־0 עד 3', f: t => 9 - t * t, a: 0, b: 3, F: t => 9 * t - t ** 3 / 3 },
    { title: 'v = 6 − 4t, מ־0 עד 4 (חוצה את ציר הזמן)', f: t => 6 - 4 * t, a: 0, b: 4, F: t => 6 * t - 2 * t * t },
    { title: 'v = 4·sin t, מ־0 עד π', f: t => 4 * Math.sin(t), a: 0, b: Math.PI, F: t => -4 * Math.cos(t) },
  ];
  const MODES = [['left', 'שמאלי'], ['right', 'ימני'], ['mid', 'אמצע'], ['trap', 'טרפז']];
  Lab.sims.riemann = () => {
    let fn = RFN[0], n = 4, mode = 'left';
    const pl = h('div', {}), out = h('div', { class: 'readout' }), tbl = h('div', {}), note = h('p', { class: 'note' });
    const nOut = h('span', { class: 'ltr sval' });
    const nIn = h('input', { type: 'range', min: 1, max: 100, step: 1, value: n, 'aria-label': 'מספר הקטעים n', oninput() { n = +nIn.value; draw(); } });
    function draw() {
      const { a, b, f } = fn, w = (b - a) / n, ex = fn.F(b) - fn.F(a), sum = P.riemann(f, a, b, n, mode);
      const ys = []; for (let i = 0; i <= 80; i++) ys.push(f(a + (b - a) * i / 80));
      const p = Plot({ x: [a, b], y: range(ys.concat(0), 0.15, 4), xLabel: 't (s)', yLabel: 'v (m/s)', h: 230, aria: 'גרף מהירות עם מלבנים של סכום רימן', xStep: b - a > 3.5 ? 1 : (b - a) / 6 > 0.45 ? 0.5 : 0.5 });
      for (let i = 0; i < n; i++) {
        const l = a + i * w, r = l + w;
        let d, y0 = p.Y(0), hy;
        if (mode === 'trap') { d = `M${p.X(l)} ${y0} L${p.X(l)} ${p.Y(f(l))} L${p.X(r)} ${p.Y(f(r))} L${p.X(r)} ${y0} Z`; hy = (f(l) + f(r)) / 2; }
        else { const yv = mode === 'left' ? f(l) : mode === 'right' ? f(r) : f((l + r) / 2); d = `M${p.X(l)} ${y0} L${p.X(l)} ${p.Y(yv)} L${p.X(r)} ${p.Y(yv)} L${p.X(r)} ${y0} Z`; hy = yv; }
        p.svg.append(s('path', { d, class: hy >= 0 ? 'areapos' : 'areaneg', stroke: 'currentColor', 'stroke-width': n > 40 ? 0.2 : 0.7 }));
      }
      p.curve(f, a, b, 'cv'); pl.innerHTML = ''; pl.append(p.svg);
      nOut.textContent = `n = ${n}, Δt = ${fmt(w, 3)} s`;
      out.innerHTML = ''; out.append(row('הסכום הקירובי', `${sn(sum, 4)} m`), row('הערך המדויק (אינטגרל)', `${sn(ex, 4)} m`), row('שגיאה (קירוב − מדויק)', `${sn(sum - ex, 4)} m`));
      const mono = fn.title.startsWith('v = t²') ? 'inc' : fn.title.startsWith('v = 9') ? 'dec' : fn.title.startsWith('v = 6') ? 'dec' : null;
      note.innerHTML = mode === 'trap' ? 'טרפז: ממוצע שני הצדדים בכל קטע. מדויק לגמרי כשהגרף ישר.' : mode === 'mid' ? 'אמצע: הגובה נלקח במרכז הקטע. השגיאה קטנה מאוד, כי העודף והחסר בכל קטע כמעט מתבטלים.' :
        (mono === 'inc' ? (mode === 'left' ? 'הגרף עולה: הערך בקצה השמאלי הוא הקטן בקטע, ולכן הסכום השמאלי חסר (קטן מהאמיתי).' : 'הגרף עולה: הערך בקצה הימני הוא הגדול בקטע, ולכן הסכום הימני עודף.') : mono === 'dec' ? (mode === 'left' ? 'הגרף יורד: הערך בקצה השמאלי הוא הגדול בקטע, ולכן הסכום השמאלי עודף (בערך המוחלט של החלק החיובי).' : 'הגרף יורד: הערך בקצה הימני הוא הקטן בקטע, ולכן הסכום הימני חסר.') : 'בגרף עם עליות וירידות העודף והחסר משתנים מקטע לקטע, אבל השגיאה הכוללת שואפת לאפס כש־n גדל.');
      const ns = [1, 2, 4, 8, 16, 32, 64, 100];
      tbl.innerHTML = '<table class="tbl"><tr><th>n</th>' + MODES.map(x => `<th>${x[1]}</th>`).join('') + '</tr>' + ns.map(k => `<tr class="${k === n ? 'cur' : ''}"><td>${k}</td>` + MODES.map(x => `<td>${fmt(P.riemann(f, a, b, k, x[0]), 4)}</td>`).join('') + '</tr>').join('') + `<tr><td>→ ∞</td><td colspan="4">${fmt(ex, 4)} (אינטגרל)</td></tr></table>`;
    }
    const pickers = h('div', { class: 'chips' }, RFN.map((f, i) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(i === 0), onclick(e) { fn = f; [...e.currentTarget.parentNode.children].forEach((b, j) => b.setAttribute('aria-pressed', String(j === i))); draw(); } }, f.title)));
    const modeChips = h('div', { class: 'chips' }, MODES.map(([k, t]) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(k === mode), onclick(e) { mode = k; [...e.currentTarget.parentNode.children].forEach((b, j) => b.setAttribute('aria-pressed', String(MODES[j][0] === k))); draw(); } }, t)));
    let timer = 0;
    const dbl = h('button', { class: 'btn', type: 'button', onclick() { n = Math.min(100, n * 2); nIn.value = n; draw(); } }, 'הכפל n');
    const auto = h('button', { class: 'btn', type: 'button', onclick() { clearInterval(timer); n = 1; nIn.value = 1; draw(); timer = setInterval(() => { if (n >= 64) { clearInterval(timer); return; } n = Math.min(100, n * 2); nIn.value = n; draw(); }, 800); } }, 'הכפל אוטומטית');
    const pr = Predict({
      q: 'בגרף v = t² (עולה) לוקחים את הגובה של כל מלבן בקצה השמאלי של הקטע. הסכום יהיה:',
      options: [{ v: 'under', t: 'קטן מהשטח האמיתי' }, { v: 'over', t: 'גדול מהשטח האמיתי' }, { v: 'eq', t: 'שווה לו' }], correct: 'under', immediate: true,
      explain: 'בגרף עולה, הקצה השמאלי הוא הנקודה הנמוכה בכל קטע, ולכן כל מלבן נמוך מהשטח שמעליו. הסכום חסר. ככל ש־n גדל, החסר קטן ושואף לאפס.',
    });
    draw();
    return Lab.withFullscreen(h('div', { class: 'card' }, h('h4', {}, 'סכומי רימן: מלבנים שמתכנסים לאינטגרל'), pr.el,
      h('div', { class: 'split' }, h('div', {}, pickers, pl), h('div', {}, h('p', { class: 'note' }, 'שיטה:'), modeChips, h('label', { class: 'slider' }, h('span', {}, 'מספר הקטעים'), nIn, nOut), h('div', { class: 'controls' }, dbl, auto), out, note, tbl))));
  };

  /* ---------- 4. אינטגרציה a → v → x עם תנאי התחלה ---------- */
  Lab.sims.intChain = () => {
    const T = 4; let m = { x0: 0, v0: 4, a0: -2, j: 0 }, ghost = null;
    const lanes = h('div', {}), out = h('div', { class: 'readout' }), eqs = h('div', {}), note = h('p', { class: 'note' });
    const pl = player(T, draw);
    function draw(t = pl.t) {
      const defs = [
        { n: 'a', u: 'm/s²', f: tt => P.accJ(m, tt), g: ghost && (tt => P.accJ(ghost, tt)), cls: 'ca', shade: 'a' },
        { n: 'v', u: 'm/s', f: tt => P.velJ(m, tt), g: ghost && (tt => P.velJ(ghost, tt)), cls: 'cv', shade: 'v' },
        { n: 'x', u: 'm', f: tt => P.posJ(m, tt), g: ghost && (tt => P.posJ(ghost, tt)), cls: 'cx' },
      ];
      lanes.innerHTML = '';
      defs.forEach(d => {
        const fs = [d.f].concat(d.g ? [d.g] : []);
        const p = Plot({ x: [0, T], y: rng(fs, T), xLabel: 't (s)', yLabel: `${d.n} (${d.u})`, h: 150, aria: `גרף ${d.n}(t)`, xStep: 1 });
        if (d.shade && t > 0) { p.fill(d.f, 0, t, 'areapos', 'pos'); p.fill(d.f, 0, t, 'areaneg', 'neg'); }
        if (d.g) p.curve(d.g, 0, T, d.cls + ' ghost');
        p.curve(d.f, 0, T, d.cls); p.vline(t, 'cursor'); p.dot(t, d.f(t), 'dot ' + d.cls);
        lanes.append(p.svg);
      });
      const dv = P.velJ(m, t) - m.v0, dx = P.posJ(m, t) - m.x0;
      eqs.innerHTML = ''; eqs.append(h('div', { class: 'eq', html: [
        `<div>a(t) = ${poly([m.a0, m.j])}</div>`,
        `<div>v(t) = v₀ + ∫a dt = ${fmt(m.v0, 2)} + (${poly([m.a0, m.j / 2].length ? [0, m.a0, m.j / 2] : [0])})</div>`,
        `<div>x(t) = x₀ + ∫v dt = ${fmt(m.x0, 2)} + (${poly([0, m.v0, m.a0 / 2, m.j / 6])})</div>`].join('') }));
      out.innerHTML = ''; out.append(row('שטח a(t) עד t = Δv', `${sn(dv)} m/s`), row('v(t) = v₀ + Δv', `${fmt(m.v0, 2)} ${sg(dv) || '+'} ${fmt(Math.abs(dv), 2)} = ${sn(P.velJ(m, t))} m/s`), row('שטח v(t) עד t = Δx', `${sn(dx)} m`), row('x(t) = x₀ + Δx', `${fmt(m.x0, 2)} ${sg(dx) || '+'} ${fmt(Math.abs(dx), 2)} = ${sn(P.posJ(m, t))} m`));
      note.innerHTML = ghost ? 'הקו המקווקו הוא המצב השמור. שימו לב מה קורה כשמשנים רק תנאי התחלה: a(t) זהה, אבל v(t) ו־x(t) מוזזים. התאוצה לבדה אינה קובעת תנועה אחת.' : 'שטח מתחת ל־a(t) הוא שינוי המהירות, ושטח מתחת ל־v(t) הוא ההעתק. את המהירות ואת המיקום עצמם מקבלים רק אחרי הוספת תנאי ההתחלה v₀ ו־x₀.';
    }
    const sx = Slider('x₀ (קבוע האינטגרציה השני)', -6, 6, 1, m.x0, v => { m.x0 = v; draw(); }, 'm');
    const sv = Slider('v₀ (קבוע האינטגרציה הראשון)', -8, 8, 1, m.v0, v => { m.v0 = v; draw(); }, 'm/s');
    const sa = Slider('a₀', -6, 6, 0.5, m.a0, v => { m.a0 = v; draw(); }, 'm/s²');
    const sj = Slider('j (קצב שינוי התאוצה)', -3, 3, 0.5, m.j, v => { m.j = v; draw(); }, 'm/s³');
    const save = h('button', { class: 'btn', type: 'button', onclick() { ghost = Object.assign({}, m); draw(); } }, 'שמור מצב להשוואה');
    const clr = h('button', { class: 'btn', type: 'button', onclick() { ghost = null; draw(); } }, 'נקה השוואה');
    const pr = Predict({
      q: 'שתי עגלות מתחילות עם אותה תאוצה a(t) בדיוק, אבל עם מהירות התחלתית שונה. מה זהה בין שתי התנועות?',
      options: [{ v: 'a', t: 'רק התאוצה a(t)' }, { v: 'av', t: 'התאוצה והמהירות v(t)' }, { v: 'avx', t: 'התאוצה, המהירות והמיקום' }], correct: 'a', immediate: true,
      explain: 'אינטגרל מוסיף קבוע: ' + ltr('v(t) = v₀ + ∫a dt') + '. אותה a עם v₀ שונה נותנת מהירויות שונות (בהפרש קבוע), ולכן גם מיקומים שונים. שמרו מצב, שנו את v₀ וראו.',
    });
    draw(0);
    return Lab.withFullscreen(h('div', { class: 'card' }, h('h4', {}, 'אינטגרציה: מתאוצה למהירות ולמיקום'), pr.el, h('div', { class: 'split' }, h('div', {}, lanes, pl.el), h('div', {}, sx.el, sv.el, sa.el, sj.el, h('div', { class: 'controls' }, save, clr), eqs, out, note))));
  };

  /* חשיפה של ווידג׳טי המיתר והשטח הקיימים כהדמיות לשימוש בתיאוריה */
  Lab.simsCalc = true;
})();
