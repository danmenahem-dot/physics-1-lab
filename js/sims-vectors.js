/* הדמיות לפרק הווקטורים (נרשמות ב־Lab.sims ונשתלות בתיאוריה דרך { sim: 'שם' }).
   כל מספר, זווית וחץ מחושבים ממצב המשתנים ובעזרת Phys; אין ערכים קבועים בשרטוט. */
(function () {
  'use strict';
  const { h, s, fmt, ltr, Slider } = Lab, P = window.Phys;
  const D2R = Math.PI / 180;

  /* במה: ציר קואורדינטות עם גבולות ±R וכלי ציור */
  function stage(R = 8, size = 380) {
    const svg = s('svg', { viewBox: `0 0 ${size} ${size}`, class: 'vsvg', role: 'img', 'aria-label': 'הדמיית וקטורים' });
    const c = size / 2, k = (size / 2 - 22) / R;
    const X = v => c + v * k, Y = v => c - v * k;
    const api = { svg, X, Y, k, R, c, size };
    api.clear = () => {
      svg.innerHTML = '';
      for (let t = -Math.floor(R); t <= Math.floor(R); t++) {
        svg.append(s('line', { x1: X(t), y1: Y(-R), x2: X(t), y2: Y(R), stroke: 'currentColor', 'stroke-opacity': t === 0 ? .55 : .1, style: { color: 'var(--ink)' } }));
        svg.append(s('line', { x1: X(-R), y1: Y(t), x2: X(R), y2: Y(t), stroke: 'currentColor', 'stroke-opacity': t === 0 ? .55 : .1, style: { color: 'var(--ink)' } }));
      }
      api.text(R - .3, -.7, 'x', 'end'); api.text(.4, R - .2, 'y', 'start');
    };
    api.text = (x, y, t, anchor = 'middle', fill) => svg.append(s('text', { x: X(x), y: Y(y), 'text-anchor': anchor, 'font-size': 13, style: fill ? { fill } : {} }, t));
    api.line = (x1, y1, x2, y2, col, dash, w = 2) => svg.append(s('line', { x1: X(x1), y1: Y(y1), x2: X(x2), y2: Y(y2), stroke: col, 'stroke-width': w, 'stroke-dasharray': dash || null, 'stroke-linecap': 'round' }));
    api.arrow = (x1, y1, x2, y2, col, w = 3.2) => {
      const dx = X(x2) - X(x1), dy = Y(y2) - Y(y1), len = Math.hypot(dx, dy);
      if (len < 2) { svg.append(s('circle', { cx: X(x1), cy: Y(y1), r: 3, fill: col })); return; }
      const ux = dx / len, uy = dy / len, hl = Math.min(13, len * .45), hw = hl * .5;
      const bx = X(x2) - ux * hl, by = Y(y2) - uy * hl;
      svg.append(s('line', { x1: X(x1), y1: Y(y1), x2: bx, y2: by, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round' }),
        s('polygon', { points: `${X(x2)},${Y(y2)} ${bx - uy * hw},${by + ux * hw} ${bx + uy * hw},${by - ux * hw}`, fill: col }));
    };
    api.arc = (r, a0, a1, col) => {
      const p = a => [X(r * Math.cos(a * D2R)), Y(r * Math.sin(a * D2R))], [x0, y0] = p(a0), [x1, y1] = p(a1);
      svg.append(s('path', { d: `M ${x0} ${y0} A ${r * k} ${r * k} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} 0 ${x1} ${y1}`, fill: 'none', stroke: col, 'stroke-width': 2.4 }));
    };
    return api;
  }
  const readout = () => h('div', { class: 'readout' });
  const row = (t, v) => Lab.H(`<div><b>${t}</b><span>${v}</span></div>`);
  const wrap = (...kids) => h('div', {}, ...kids);
  const COL = { A: '#ffa04d', B: '#55aaff', R: '#5fd68c', hl: '#ffd75e' };

  /* 1. מסלול מול העתק על ציר */
  Lab.sims.pathDisp = () => {
    let a = 7, b = 4;
    const st = stage(12, 380), ro = readout();
    const draw = () => {
      st.clear();
      const y1 = 1.2, y2 = -1.2;
      st.arrow(0, y1, a, y1, COL.A); st.text(a / 2, y1 + .8, `צעד ראשון: ${fmt(a, 1)} ימינה`);
      st.arrow(a, y2, a - b, y2, COL.B); st.text(a - b / 2, y2 - 1, `צעד שני: ${fmt(b, 1)} שמאלה`);
      st.arrow(0, 0, a - b, 0, COL.R, 4.2); st.text((a - b) / 2, .8, 'העתק', 'middle', COL.R);
      ro.innerHTML = row('מסלול (סכום האורכים)', `${fmt(a + b, 1)} m`) + row('העתק (סימן = כיוון, ימינה חיובי)', `${fmt(a - b, 1)} m`);
    };
    const sa = Slider('צעד ימינה', 0, 10, 0.5, a, v => { a = v; draw(); }, 'm'), sb = Slider('צעד שמאלה', 0, 10, 0.5, b, v => { b = v; draw(); }, 'm');
    draw();
    return wrap(h('h4', {}, 'מסלול מול העתק'), h('p', { class: 'note' }, 'שנו את שני הצעדים. המסלול תמיד גדל, וההעתק יכול להקטין, לשנות סימן או להתאפס.'), st.svg, sa.el, sb.el, ro);
  };

  /* 2. אותו גודל, וקטורים שונים */
  Lab.sims.compare2 = () => {
    const Av = [3, 4]; let phi = 36.87;
    const st = stage(7, 380), ro = readout();
    const draw = () => {
      st.clear();
      const Bv = P.componentsFromAngle(5, phi);
      st.arrow(0, 0, Av[0], Av[1], COL.A); st.text(Av[0] + .3, Av[1] + .5, 'A', 'start', COL.A);
      st.arrow(0, 0, Bv[0], Bv[1], COL.B); st.text(Bv[0] + .3, Bv[1] + .5, 'B', 'start', COL.B);
      const eqV = P.vEqual(Av, Bv, 0.1);
      ro.innerHTML = row('|A|', `${fmt(P.vLen(Av), 2)}`) + row('|B|', `${fmt(P.vLen(Bv), 2)}`) + row('הגדלים שווים?', 'כן') + row('הווקטורים שווים?', eqV ? 'כן (גודל וגם כיוון)' : 'לא: הכיוון שונה');
    };
    const sl = Slider('הכיוון של B (זווית מ־+x)', 0, 360, 1, phi, v => { phi = v; draw(); }, '°');
    draw();
    return wrap(h('h4', {}, 'אותו גודל, כיוון שונה'), h('p', { class: 'note' }, 'A קבוע: (3, 4). ל־B אותו גודל 5. סובבו את B עד שהוא שווה ל־A, ושימו לב שהגדלים שווים כל הזמן.'), st.svg, sl.el, ro);
  };

  /* 3. חיבור: ראש־זנב ומקבילית, עם החלפת סדר */
  Lab.sims.addVis = () => {
    let a = 4, ta = 20, b = 3, tb = 110, order = 'AB', para = true;
    const st = stage(9, 380), ro = readout();
    const draw = () => {
      st.clear();
      const Av = P.componentsFromAngle(a, ta), Bv = P.componentsFromAngle(b, tb), S = P.vAdd(Av, Bv);
      if (para) { st.line(Av[0], Av[1], S[0], S[1], '#888', '5 4', 1.6); st.line(Bv[0], Bv[1], S[0], S[1], '#888', '5 4', 1.6); }
      const [f, g, fc, gc, fn, gn] = order === 'AB' ? [Av, Bv, COL.A, COL.B, 'A', 'B'] : [Bv, Av, COL.B, COL.A, 'B', 'A'];
      st.arrow(0, 0, f[0], f[1], fc); st.arrow(f[0], f[1], S[0], S[1], gc);
      st.text(f[0] / 2 + .3, f[1] / 2 + .6, fn, 'middle', fc); st.text((f[0] + S[0]) / 2 + .3, (f[1] + S[1]) / 2 + .6, gn, 'middle', gc);
      st.arrow(0, 0, S[0], S[1], COL.R, 4.2);
      ro.innerHTML = row('A + B (רכיבים)', ltr(`(${fmt(S[0], 2)}, ${fmt(S[1], 2)}) m`)) + row('גודל הסכום', `${fmt(P.vLen(S), 2)} m`) +
        row('סכום הגדלים', `${fmt(a + b, 2)} m`) + row('טווח אפשרי', `${fmt(Math.abs(a - b), 2)} עד ${fmt(a + b, 2)}`) + row('הזווית בין A ל־B', `${fmt(P.vAngle(Av, Bv), 1)}°`);
    };
    const sls = [Slider('גודל A', 1, 6, 0.5, a, v => { a = v; draw(); }, 'm'), Slider('כיוון A', 0, 360, 1, ta, v => { ta = v; draw(); }, '°'), Slider('גודל B', 1, 6, 0.5, b, v => { b = v; draw(); }, 'm'), Slider('כיוון B', 0, 360, 1, tb, v => { tb = v; draw(); }, '°')];
    const swap = h('button', { class: 'btn', type: 'button', onclick() { order = order === 'AB' ? 'BA' : 'AB'; draw(); } }, 'החלפת סדר החיבור (A+B / B+A)');
    const pb = h('button', { class: 'btn', type: 'button', 'aria-pressed': 'true', onclick() { para = !para; pb.setAttribute('aria-pressed', para); draw(); } }, 'הצגת המקבילית');
    draw();
    return wrap(h('h4', {}, 'ראש־זנב ומקבילית'), h('p', { class: 'note' }, 'החליפו סדר: הסכום (הירוק) לא משתנה, ואילו הדרך אליו משתנה. אחר כך הגדילו את הזווית בין הוקטורים וראו איך הגודל יורד.'), st.svg, sls.map(x => x.el), h('div', { class: 'controls' }, swap, pb), ro);
  };

  /* 4. רכיבים והיטל, עם בחירת הציר שממנו נמדדת הזווית */
  Lab.sims.compSim = () => {
    let m = 6, th = 35, from = 'x';
    const st = stage(8, 380), ro = readout();
    const draw = () => {
      st.clear();
      const v = from === 'x' ? P.componentsFromAngle(m, th) : P.componentsFromNorth(m, th);
      st.arrow(0, 0, v[0], v[1], COL.A, 4);
      st.line(v[0], 0, v[0], v[1], COL.hl, '5 4'); st.line(0, v[1], v[0], v[1], COL.hl, '5 4');
      st.arrow(0, 0, v[0], 0, COL.B, 3); st.arrow(0, 0, 0, v[1], COL.R, 3);
      if (from === 'x') st.arc(1.6, 0, th, COL.hl); else st.arc(1.6, 90 - th, 90, COL.hl);
      const qd = P.quadrant(v[0], v[1]);
      const fx = from === 'x' ? `${fmt(m, 1)}·cos(${fmt(th, 0)}°)` : `${fmt(m, 1)}·sin(${fmt(th, 0)}°)`, fy = from === 'x' ? `${fmt(m, 1)}·sin(${fmt(th, 0)}°)` : `${fmt(m, 1)}·cos(${fmt(th, 0)}°)`;
      ro.innerHTML = row('A_x', ltr(`${fx} = ${fmt(v[0], 2)}`)) + row('A_y', ltr(`${fy} = ${fmt(v[1], 2)}`)) + row('רביע', typeof qd === 'number' ? qd : qd) +
        row('בדיקה: √(A_x²+A_y²)', `${fmt(Math.hypot(v[0], v[1]), 2)} = ${fmt(m, 2)}`);
    };
    const s1 = Slider('גודל', 1, 8, 0.5, m, v => { m = v; draw(); }, 'm'), s2 = Slider('זווית', 0, 360, 1, th, v => { th = v; draw(); }, '°');
    const b1 = h('button', { class: 'chip', type: 'button', 'aria-pressed': 'true' }, 'הזווית נמדדת מציר x'), b2 = h('button', { class: 'chip', type: 'button', 'aria-pressed': 'false' }, 'הזווית נמדדת מציר y (מצפון, עם כיוון השעון)');
    const sel = f => { from = f; b1.setAttribute('aria-pressed', f === 'x'); b2.setAttribute('aria-pressed', f === 'y'); draw(); };
    b1.onclick = () => sel('x'); b2.onclick = () => sel('y');
    draw();
    return wrap(h('h4', {}, 'פירוק לרכיבים'), h('p', { class: 'note' }, 'שנו זווית ובדקו מתי כל רכיב מתחלף בסימן. אחר כך עברו למדידה מציר y וראו איך sin ו־cos מתחלפים.'), st.svg, s1.el, s2.el, h('div', { class: 'chips' }, b1, b2), ro);
  };

  /* 5. ממחשבון לכיוון: arctan מול התיקון הנכון */
  Lab.sims.quadCalc = () => {
    let x = -3, y = 4;
    const st = stage(7, 380), ro = readout();
    const draw = () => {
      st.clear();
      st.arrow(0, 0, x, y, COL.A, 4);
      const th = P.angleDeg(x, y), naive = P.arctanNaive(x, y), qd = P.quadrant(x, y), al = P.refAngle(x, y);
      if (th !== null) st.arc(1.5, 0, th > 180 ? th : th, COL.hl);
      if (th === null) { ro.innerHTML = row('התוצאה', 'וקטור האפס: אין לו כיוון (לא 0°)'); return; }
      const ok = naive !== null && Math.abs(((naive % 360) + 360) % 360 - th) < 1e-6;
      ro.innerHTML = row('רביע', typeof qd === 'number' ? qd : `על הציר ${qd}`) + row('זווית יחוס α', al === null ? '' : `${fmt(al, 2)}°`) +
        row('arctan(y/x) במחשבון', naive === null ? 'לא מוגדר (x=0)' : `${fmt(naive, 2)}°`) + row('הכיוון הנכון θ', `${fmt(th, 2)}°`) + row('האם המחשבון צדק?', naive === null ? 'יש לקבוע ישירות לפי הציר' : (ok ? 'כן, באקראי: זה רביע I' : 'לא: צריך תיקון לפי הרביע'));
    };
    const sx = Slider(Lab.H('A_x'), -6, 6, 1, x, v => { x = v; draw(); }, 'm'), sy = Slider(Lab.H('A_y'), -6, 6, 1, y, v => { y = v; draw(); }, 'm');
    draw();
    const w = wrap(h('h4', {}, 'מה המחשבון נותן ומה הכיוון האמיתי'), h('p', { class: 'note' }, 'עברו בין הרביעים. ברביעים II ו־III המחשבון מחזיר זווית שגויה. נסו גם x=0, y=0 ו־y=0.'), st.svg, sx.el, sy.el, ro);
    return w;
  };

  /* 5ב. סיבוב צירים: הווקטור קבוע והרכיבים משתנים */
  Lab.sims.rotAxes = () => {
    let phi = 30; const Av = [3, 4];
    const st = stage(7, 380), ro = readout();
    const draw = () => {
      st.clear();
      const c = Math.cos(phi * D2R), sn = Math.sin(phi * D2R), ex = [c, sn], ey = [-sn, c];
      st.line(-7 * ex[0], -7 * ex[1], 7 * ex[0], 7 * ex[1], COL.B, '6 4', 1.6); st.line(-7 * ey[0], -7 * ey[1], 7 * ey[0], 7 * ey[1], COL.R, '6 4', 1.6);
      st.text(6.4 * ex[0], 6.4 * ex[1] - .5, "x′", 'middle', COL.B); st.text(6.4 * ey[0], 6.4 * ey[1], "y′", 'middle', COL.R);
      const nx = Av[0] * c + Av[1] * sn, ny = -Av[0] * sn + Av[1] * c;
      st.arrow(0, 0, Av[0], Av[1], COL.A, 4);
      st.arrow(0, 0, nx * ex[0], nx * ex[1], COL.B, 2.6); st.arrow(0, 0, ny * ey[0], ny * ey[1], COL.R, 2.6);
      ro.innerHTML = row("A_x ו־A_y (צירים מקוריים)", ltr('(3, 4)')) + row("A′_x", fmt(nx, 3)) + row("A′_y", fmt(ny, 3)) +
        row('הגודל לפי הצירים החדשים', fmt(Math.hypot(nx, ny), 3)) + row('הגודל המקורי', fmt(P.vLen(Av), 3));
    };
    const sl = Slider('זווית סיבוב הצירים φ', -180, 180, 5, phi, v => { phi = v; draw(); }, '°');
    draw();
    return wrap(h('h4', {}, 'סיבוב צירים'), h('p', { class: 'note' }, 'הווקטור (הכתום) אינו זז. סובבו את הצירים וראו שהרכיבים משתנים אבל הגודל קבוע. חפשו זווית שבה רכיב אחד מתאפס.'), st.svg, sl.el, ro);
  };

  /* 6. מכפלה סקלרית ווקטורית */
  Lab.sims.dotCross = () => {
    let a = 4, b = 3, ang = 60;
    const st = stage(6, 380), ro = readout();
    const draw = () => {
      st.clear();
      const Av = [a, 0], Bv = P.componentsFromAngle(b, ang);
      const par = [[0, 0], Av, [Av[0] + Bv[0], Av[1] + Bv[1]], Bv];
      st.svg.append(s('polygon', { points: par.map(p => `${st.X(p[0])},${st.Y(p[1])}`).join(' '), fill: '#ffd75e', 'fill-opacity': .15, stroke: 'none' }));
      st.arrow(0, 0, Av[0], 0, COL.A); st.arrow(0, 0, Bv[0], Bv[1], COL.B);
      st.arc(1.1, 0, ang, COL.hl);
      const dot = P.vDot(Av, Bv), cr = P.vCross([Av[0], 0, 0], [Bv[0], Bv[1], 0]);
      ro.innerHTML = row('A·B = AB cos θ', fmt(dot, 2)) + row('היטל B על A', `${fmt(P.vProjScalar(Bv, Av), 2)}`) + row('|A×B| = AB sin θ', fmt(Math.abs(cr[2]), 2)) + row('A×B (רכיב z, יד ימין)', `${fmt(cr[2], 2)} ${cr[2] > 0 ? '(החוצה אל הצופה)' : cr[2] < 0 ? '(פנימה, מהצופה)' : '(אפס)'}`) +
        row('מצב', Math.abs(dot) < 1e-9 ? 'ניצבים: סקלרית אפס' : Math.abs(cr[2]) < 1e-9 ? 'מקבילים: וקטורית אפס' : dot > 0 ? 'זווית חדה: סקלרית חיובית' : 'זווית קהה: סקלרית שלילית');
    };
    const sl = Slider('הזווית בין A ל־B', 0, 360, 5, ang, v => { ang = v; draw(); }, '°'), sm = Slider('גודל B', 1, 5, 0.5, b, v => { b = v; draw(); }, 'm');
    draw();
    return wrap(h('h4', {}, 'מכפלות: מספר מול שטח'), h('p', { class: 'note' }, 'המקבילית הצהובה היא שטח המכפלה הווקטורית. הסקלרית מודדת היטל. הגיעו ל־90°, ל־0° ול־180° וראו מה מתאפס. ב־0° וב־180° המכפלה הווקטורית היא וקטור האפס: אין לו כיוון, והשטח 0 m² (יחידות של שטח, כשהווקטורים במטרים).'), st.svg, sl.el, sm.el, ro);
  };
})();
