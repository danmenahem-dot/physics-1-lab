/* הדמיות לפרק הקינמטיקה. כל ערך מחושב מהמשתנים בעזרת Phys, ולא מוקלד בשרטוט. */
(function () {
  'use strict';
  const { h, s, fmt, ltr, Slider, Plot, KinGraphs, MotionStage, Predict, range } = Lab, P = window.Phys;
  const row = (t, v) => Lab.H(`<div><b>${t}</b><span>${v}</span></div>`);

  /* מנגנון הפעלה כללי: הפעלה/עצירה, פריים, מהירות, איפוס, גרירת זמן */
  function animator(T, onTime) {
    let t = 0, playing = false, raf = 0, last = 0, speed = 1;
    const slider = h('input', { type: 'range', min: 0, max: T, step: 0.01, value: 0, 'aria-label': 'זמן', oninput() { pause(); t = +slider.value; draw(); } });
    const playBtn = h('button', { type: 'button', class: 'btn primary', onclick() { playing ? pause() : play(); } }, 'הפעל');
    const speedBtn = h('button', { type: 'button', class: 'btn', onclick() { speed = { 1: 0.5, 0.5: 0.25, 0.25: 2, 2: 1 }[speed]; speedBtn.textContent = `מהירות הצגה ×${speed}`; } }, 'מהירות הצגה ×1');
    const tv = h('span', { class: 'ltr tval' });
    const step = (d, lab, aria) => h('button', { type: 'button', class: 'btn', 'aria-label': aria, onclick() { pause(); t = Math.max(0, Math.min(T, Math.round((t + d) * 1000) / 1000)); draw(); } }, lab);
    function draw() { slider.value = t; tv.textContent = `t = ${fmt(t, 2)} s`; onTime(t); }
    function tick(now) { if (!playing) return; t = Math.min(T, t + (now - last) / 1000 * speed); last = now; draw(); if (t >= T) pause(); else raf = requestAnimationFrame(tick); }
    function play() { if (t >= T) t = 0; playing = true; playBtn.textContent = 'עצור'; last = performance.now(); raf = requestAnimationFrame(tick); }
    function pause() { playing = false; cancelAnimationFrame(raf); playBtn.textContent = t >= T ? 'הפעל שוב' : 'הפעל'; }
    const el = h('div', {}, h('div', { class: 'controls' }, playBtn, step(-0.1, '◀ פריים', 'פריים אחורה'), step(0.1, 'פריים ▶', 'פריים קדימה'), h('button', { type: 'button', class: 'btn', onclick() { pause(); t = 0; draw(); } }, 'איפוס'), speedBtn, tv), h('label', { class: 'slider' }, 'גרירת זמן', slider));
    return { el, draw, get t() { return t; }, setT(v) { t = v; draw(); }, pause };
  }

  /* 1. מעבדה כללית: x0, v0, a, כיוון חיובי, השוואה בין שני מצבים */
  Lab.sims.kinGeneral = () => {
    const T = 6; let m = { x0: 0, v0: 4, a: -2 }, ghost = null, sign = 1;
    const graphs = KinGraphs(T);
    function models() { return [{ m, cls: 'main' }].concat(ghost ? [{ m: ghost, cls: 'ghost' }] : []); }
    function explain(v, a) {
      if (Math.abs(v) < 0.05) return 'הגוף עוצר לרגע (v = 0). אם a ≠ 0 הוא לא נשאר במנוחה: הוא מתחיל לנוע לכיוון התאוצה.';
      if (Math.abs(a) < 1e-9) return 'a = 0: המהירות קבועה, גרף x ישר.';
      return v * a > 0 ? 'v ו־a באותו סימן: הגוף מאיץ (המהירות הסקלרית גדלה).' : 'v ו־a בסימנים הפוכים: הגוף מאט (המהירות הסקלרית קטנה).';
    }
    function liveHtml(t) {
      const x = P.pos(m, t), v = P.vel(m, t);
      return `<div>x(t) = x₀ + v₀t + ½at² = ${fmt(m.x0, 1)} + ${fmt(m.v0, 1)}·${fmt(t, 2)} + ½·${fmt(m.a, 1)}·${fmt(t, 2)}² = <b>${fmt(x, 2)} m</b></div><div>v(t) = v₀ + at = ${fmt(m.v0, 1)} + ${fmt(m.a, 1)}·${fmt(t, 2)} = <b>${fmt(v, 2)} m/s</b></div><div>a = <b>${fmt(m.a, 1)} m/s²</b></div>` +
        `<div style="font-family:var(--font);direction:rtl;text-align:right">${explain(v, m.a)}</div>`;
    }
    const stage = MotionStage({ T, models: [{ m, cls: 'main' }], live: liveHtml, onTime: t => graphs.draw(models(), t, { sign }) });
    const upd = () => { stage.setModels(models()); graphs.draw(models(), stage.t, { sign }); };
    const set = k => v => { m = Object.assign({}, m, { [k]: v }); upd(); };
    const sls = [Slider('מיקום התחלתי x₀', -10, 10, 0.5, m.x0, set('x0'), 'm'), Slider('מהירות התחלתית v₀', -10, 10, 0.5, m.v0, set('v0'), 'm/s'), Slider('תאוצה a', -6, 6, 0.5, m.a, set('a'), 'm/s²')];
    const sgn = h('button', { class: 'chip', type: 'button', 'aria-pressed': 'false', onclick() { sign = -sign; sgn.setAttribute('aria-pressed', String(sign < 0)); stage.setSign(sign); graphs.draw(models(), stage.t, { sign }); } }, 'היפוך כיוון חיובי');
    const cmp = h('button', { class: 'btn', type: 'button', onclick() { ghost = Object.assign({}, m); cmp.textContent = 'המצב השמור מוצג בצל. שנו פרמטר להשוואה'; upd(); } }, 'שמור מצב להשוואה');
    const clr = h('button', { class: 'btn ghost', type: 'button', onclick() { ghost = null; cmp.textContent = 'שמור מצב להשוואה'; upd(); } }, 'נקה השוואה');
    const pred = Predict({ q: 'לפני שמזיזים את המחוון: אם נגדיל את a מ־−2 ל־0, מה יקרה לגרף v(t)?', options: [{ v: 'flat', t: 'יהפוך לקו אופקי' }, { v: 'steeper', t: 'ירד תלול יותר' }, { v: 'up', t: 'יעלה' }], correct: 'flat', immediate: true, lockLabel: 'נעל ניבוי', explain: 'שיפוע גרף v הוא a. כש־a = 0 השיפוע אפס, כלומר המהירות קבועה.' });
    graphs.draw(models(), 0, { sign });
    return Lab.withFullscreen(h('div', { class: 'card' }, h('h4', {}, 'מעבדת תנועה: x(t), v(t), a(t) יחד'), h('p', { class: 'note' }, 'שנו פרמטר אחד, הפעילו או גררו את הזמן, והשוו למצב שנשמר. המשוואות מוצגות עם המספרים בזמן אמת.'), pred.el, stage.el, h('div', { class: 'chips' }, sgn, cmp, clr), sls.map(x => x.el), graphs.el));
  };

  /* 2. זריקה אנכית ונפילה חופשית (y למעלה) */
  Lab.sims.vertical = () => {
    let y0 = 0, v0 = 14.7;
    const W = Math.max(300, Math.min(420, window.innerWidth - 60)), H = 300;
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'track', role: 'img', 'aria-label': 'זריקה אנכית' });
    const graphs = KinGraphs(1), info = h('div', { class: 'readout' }), host = h('div', {});
    const model = () => ({ x0: y0, v0, a: -P.G });
    /* זמן פגיעה: השורש הלא־שלילי הראשון של y0 + v0·t − ½g·t² = 0 (y0 ≥ 0, לכן זה השורש הגדול) */
    const landing = () => Math.max(0, (v0 + Math.sqrt(v0 * v0 + 2 * P.G * y0)) / P.G);
    const Tend = () => Math.max(0.2, landing());
    const yMax = () => { const m = model(), tt = P.turnTime(m); return Math.max(y0, tt !== null && tt > 0 ? P.pos(m, tt) : y0, 5); };
    let an, KG = KinGraphs(Tend());
    function frame(t) {
      const m = model(), top = yMax() * 1.1, Y = y => H - 24 - (y / top) * (H - 48), tL = landing(), tt = P.turnTime(m), tc = Math.min(t, tL);
      svg.innerHTML = '';
      svg.append(s('line', { x1: 30, x2: W - 30, y1: Y(0), y2: Y(0), class: 'axis0' }), s('text', { x: W - 32, y: Y(0) + 16, class: 'axlabel', 'text-anchor': 'end' }, 'y = 0 (הקרקע)'));
      const cy = Math.max(0, P.pos(m, tc));
      svg.append(s('circle', { cx: W / 2, cy: Y(cy), r: 11, fill: '#ffa04d' }));
      const v = P.vel(m, tc), len = Math.max(-70, Math.min(70, v * 4));
      if (Math.abs(len) > 8) svg.append(s('line', { x1: W / 2 + 26, x2: W / 2 + 26, y1: Y(cy), y2: Y(cy) - len, stroke: '#55aaff', 'stroke-width': 3 }), s('polygon', { points: `${W / 2 + 26},${Y(cy) - len} ${W / 2 + 20},${Y(cy) - len + Math.sign(len) * 10} ${W / 2 + 32},${Y(cy) - len + Math.sign(len) * 10}`, fill: '#55aaff' }));
      svg.append(s('text', { x: 10, y: 16, class: 'axlabel' }, 'y חיובי כלפי מעלה'));
      if (tt !== null && tt > 0 && (tL === null || tt < tL)) svg.append(s('line', { x1: W / 2 - 40, x2: W / 2 + 40, y1: Y(P.pos(m, tt)), y2: Y(P.pos(m, tt)), stroke: '#ffd75e', 'stroke-dasharray': '5 4' }));
      KG.draw([{ m, cls: 'main' }], tc, { posLabel: 'y (m)' });
      info.innerHTML = row('t', ltr(`${fmt(tc, 2)} s`) + (t > tL ? ' (פגיעה בקרקע, החישוב נעצר)' : '')) + row('y(t)', ltr(`${fmt(y0, 1)} + ${fmt(v0, 1)}t − 4.9t² = ${fmt(Math.max(0, P.pos(m, tc)), 2)} m`)) + row('v(t)', ltr(`${fmt(v0, 1)} − 9.8t = ${fmt(P.vel(m, tc), 2)} m/s`)) + row('a', ltr('−9.8 m/s² (תמיד, גם בעלייה)')) +
        row('שיא (v=0)', tt !== null && tt > 0 ? `t = ${fmt(tt, 2)} s, y = ${fmt(P.pos(m, tt), 2)} m` : 'אין שיא אחרי t=0') + row('פגיעה בקרקע', `t = ${fmt(tL, 2)} s, v = ${fmt(P.vel(m, tL), 2)} m/s`);
    }
    function reset() { an && an.pause(); KG = KinGraphs(Tend()); an = animator(Tend(), frame); host.innerHTML = ''; host.append(an.el, KG.el); an.draw(); }
    const s1 = Slider('גובה התחלתי y₀', 0, 40, 1, y0, v => { y0 = v; reset(); }, 'm'), s2 = Slider('מהירות התחלתית v₀ (חיובי כלפי מעלה)', -10, 25, 0.5, v0, v => { v0 = v; reset(); }, 'm/s');
    reset();
    return Lab.withFullscreen(h('div', { class: 'card' }, h('h4', {}, 'זריקה אנכית ונפילה חופשית'), h('p', { class: 'note' }, 'נסו v₀ = 0 (נפילה חופשית), ואז v₀ חיובית, ואז שלילית. שימו לב ש־a נשארת −9.8 בכל הנקודות, גם בשיא.'), svg, host, s1.el, s2.el, info));
  };

  /* 3. שני גופים: מתי ואיפה נפגשים */
  Lab.sims.meet = () => {
    let A = { x0: 0, v0: 2, a: 1 }, B = { x0: 40, v0: -3, a: 0 };
    const T = 10, ro = h('div', { class: 'readout' }), box = h('div', {});
    function draw() {
      const ts = P.meetTimes(A, B), pts = Array.isArray(ts) ? ts.filter(t => t <= T) : [];
      const xs = []; for (let i = 0; i <= 40; i++) { xs.push(P.pos(A, T * i / 40), P.pos(B, T * i / 40)); }
      const pl = Plot({ x: [0, T], y: range(xs), xLabel: 't (s)', yLabel: 'x (m)', aria: 'מיקום שני גופים', h: 230, xStep: 1 });
      pl.curve(t => P.pos(A, t), 0, T, 'cx'); pl.curve(t => P.pos(B, t), 0, T, 'cv');
      pts.forEach(t => pl.dot(t, P.pos(A, t), 'dot turnpt', 6));
      box.innerHTML = ''; box.append(pl.svg);
      const eq = `${fmt(A.x0 - B.x0, 1)} + ${fmt(A.v0 - B.v0, 1)}t + ½·${fmt(A.a - B.a, 1)}t² = 0`;
      ro.innerHTML = row('תנאי מפגש', ltr('x_A(t) = x_B(t)')) + row('המשוואה אחרי העברת אגפים', ltr(eq)) +
        row('פתרונות t ≥ 0', ts === 'always' ? 'תמיד (אותה תנועה)' : ts.length ? ts.map(t => `${fmt(t, 2)} s (x = ${fmt(P.pos(A, t), 2)} m)`).join(' ; ') : 'אין מפגש בעתיד') +
        row('מה המשמעות', ts === 'always' ? 'הגופים חופפים' : ts.length === 2 ? 'שני מפגשים: הגוף המאיץ משיג ואחר כך עוקף' : ts.length === 1 ? 'מפגש אחד' : 'המסלולים לא נחתכים בזמנים חיוביים');
    }
    const mk = (nm, get, set, lo, hi, st, u) => Slider(nm, lo, hi, st, get(), v => { set(v); draw(); }, u);
    const sl = [mk('A: מיקום התחלתי', () => A.x0, v => { A = Object.assign({}, A, { x0: v }); }, -20, 60, 1, 'm'), mk('A: מהירות התחלתית', () => A.v0, v => { A = Object.assign({}, A, { v0: v }); }, -10, 10, 0.5, 'm/s'), mk('A: תאוצה', () => A.a, v => { A = Object.assign({}, A, { a: v }); }, -4, 4, 0.5, 'm/s²'),
      mk('B: מיקום התחלתי', () => B.x0, v => { B = Object.assign({}, B, { x0: v }); }, -20, 60, 1, 'm'), mk('B: מהירות התחלתית', () => B.v0, v => { B = Object.assign({}, B, { v0: v }); }, -10, 10, 0.5, 'm/s'), mk('B: תאוצה', () => B.a, v => { B = Object.assign({}, B, { a: v }); }, -4, 4, 0.5, 'm/s²')];
    draw();
    return Lab.withFullscreen(h('div', { class: 'card' }, h('h4', {}, 'שני גופים: מתי נפגשים'), h('p', { class: 'note' }, 'הכתום הוא A והכחול הוא B. מפגש הוא נקודת חיתוך של גרפי המיקום, כלומר פתרון של משוואה ריבועית בזמן.'), box, sl.map(x => x.el), ro));
  };
})();
