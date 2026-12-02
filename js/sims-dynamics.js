/* הדמיות יחידה 4, חוקי ניוטון: בונה תרשים גוף חופשי, גלגלות (אטווד ועגלה על שולחן), מעלית ומשקל מדומה, דחף ותנע.
   כל מספר מחושב מהמשתנים בעזרת Phys (js/physics.js). נוסחאות ב־LaTeX מפורש (tx). */
(function () {
  'use strict';
  const { h, s, fmt, Slider, Plot } = Lab, P = window.Phys, M = P.MINUS, g0 = 9.8;
  const tx = (t, d) => Lab.M.tex(t, !!d);
  const inl = t => String(t).replace(/\$([^$]+)\$/g, (m, x) => Lab.M.tex(x, false));
  const rows = (box, list) => { box.innerHTML = ''; list.forEach(([a, b]) => { const d = h('div', {}); d.innerHTML = `<b>${a}</b><span>${b}</span>`; box.append(d); }); };
  const col = { W: '#b45309', N: '#2563eb', T: '#7c3aed', F: '#dc2626', C: '#0f766e', v: 'var(--cv)' };
  function arrow(svg, x, y, dx, dy, color, w = 3.5) {
    const len = Math.hypot(dx, dy); if (len < 3) return;
    const ang = Math.atan2(dy, dx), hl = Math.min(12, len * 0.45), x1 = x + dx, y1 = y + dy;
    const gr = s('g', { stroke: color, fill: 'none', 'stroke-width': w, 'stroke-linecap': 'round' });
    gr.append(s('line', { x1: x, y1: y, x2: x1, y2: y1 }), s('line', { x1, y1, x2: x1 - hl * Math.cos(ang - 0.45), y2: y1 - hl * Math.sin(ang - 0.45) }), s('line', { x1, y1, x2: x1 - hl * Math.cos(ang + 0.45), y2: y1 - hl * Math.sin(ang + 0.45) }));
    svg.append(gr);
  }
  const txt = (svg, x, y, t, cls = 'lbl', anchor = 'middle') => svg.append(s('text', { x, y, class: cls, 'text-anchor': anchor }, t));
  const wid = () => Math.min(Lab.plotWidth(), 460);

  /* ---------- 1. בונה תרשים גוף חופשי ---------- */
  const SC = [
    { id: 'table', title: 'גוף על שולחן חלק, נמשך בחוט אופקי', body: 'הגוף',
      params: [{ k: 'm', label: 'מסה <i>m</i>', min: 0.5, max: 10, step: 0.5, v: 2, u: 'kg' }, { k: 'F', label: 'כוח משיכה <i>F</i>', min: 0, max: 40, step: 1, v: 10, u: 'N' }],
      forces: [
        { id: 'W', label: 'כוח הכובד $m\\vec g$ (הפועל מהארץ)', dir: [0, -1], ok: true, mag: p => p.m * g0, tex: 'W' },
        { id: 'N', label: 'כוח נורמלי $\\vec N$ (הפועל מהשולחן)', dir: [0, 1], ok: true, mag: p => p.m * g0, tex: 'N' },
        { id: 'F', label: 'כוח המשיכה של החוט $\\vec F$', dir: [1, 0], ok: true, mag: p => p.F, tex: 'F' },
        { id: 'mv', label: '"כוח התנועה" ימינה', dir: [1, 0], ok: false, why: 'אין כוח כזה. תנועה אינה כוח: כל כוח חייב להיות מופעל על ידי גוף אחר (שולחן, חוט, כדור הארץ). הכוח השקול קובע את התאוצה, לא את כיוון התנועה: גוף יכול לנוע ימינה כשהכוח השקול שמאלה (הוא אז מאט), או לנוע במהירות קבועה כשהשקול אפס. אין להוסיף חץ נוסף על התנועה.' },
        { id: 'Nr', label: 'הכוח שהגוף מפעיל על השולחן', dir: [0, -1], ok: false, why: 'זה כוח הפועל על השולחן (זוג פעולה־תגובה של $\\vec N$). בתרשים גוף חופשי מציירים רק כוחות הפועלים על הגוף הנחקר.' },
      ],
      eqs: p => { const a = p.F / p.m; return [String.raw`\sum F_x = F = m\,a \;\Rightarrow\; a = \dfrac{F}{m} = \dfrac{${fmt(p.F, 1)}}{${fmt(p.m, 1)}} = ${fmt(a, 2)}\ \mathrm{m/s^2}`, String.raw`\sum F_y = N - m g = 0 \;\Rightarrow\; N = m g = ${fmt(p.m * g0, 1)}\ \mathrm{N}`]; } },
    { id: 'elev', title: 'אדם במעלית מאיצה', body: 'האדם',
      params: [{ k: 'm', label: 'מסת האדם <i>m</i>', min: 40, max: 100, step: 1, v: 70, u: 'kg' }, { k: 'a', label: 'תאוצת המעלית <i>a</i> (חיובי = כלפי מעלה)', min: -8, max: 8, step: 0.5, v: 2, u: 'm/s²' }],
      forces: [
        { id: 'W', label: 'כוח הכובד $m\\vec g$', dir: [0, -1], ok: true, mag: p => p.m * g0, tex: 'W' },
        { id: 'N', label: 'כוח נורמלי $\\vec N$ מרצפת המעלית', dir: [0, 1], ok: true, mag: p => P.elevatorNormal(p.m, p.a, g0), tex: 'N' },
        { id: 'ma', label: '"כוח התאוצה" $m\\vec a$ כלפי מעלה', dir: [0, 1], ok: false, why: '$m\\vec a$ הוא לא כוח. הוא הצד הימני של המשוואה $\\sum\\vec F = m\\vec a$. מציירים רק כוחות מאינטראקציה.' },
        { id: 'cable', label: 'מתיחות הכבל $\\vec T$', dir: [0, 1], ok: false, why: 'הכבל מחובר למעלית, לא לאדם. הנחקר הוא האדם, ולכן הכבל לא פועל עליו ישירות. (אם היינו חוקרים את המעלית עם האדם, הכבל היה נכלל.)' },
      ],
      eqs: p => [String.raw`\text{ציר } y \text{ כלפי מעלה: }\ \sum F_y = N - m g = m\,a`, String.raw`N = m\,(g + a) = ${fmt(p.m, 0)}\cdot(9.8 + (${fmt(p.a, 1)})) = ${fmt(P.elevatorNormal(p.m, p.a, g0), 0)}\ \mathrm{N}`] },
    { id: 'push', title: 'שני גושים נדחפים: מה פועל על הגוף האחורי?', body: 'הגוף האחורי',
      params: [{ k: 'm1', label: 'מסה <i>m</i><sub>1</sub> (הקדמי)', min: 1, max: 8, step: 0.5, v: 2, u: 'kg' }, { k: 'm2', label: 'מסה <i>m</i><sub>2</sub> (האחורי, הנחקר)', min: 1, max: 8, step: 0.5, v: 4, u: 'kg' }, { k: 'F', label: 'כוח הדחיפה <i>F</i> על <i>m</i><sub>1</sub>', min: 0, max: 40, step: 1, v: 12, u: 'N' }],
      forces: [
        { id: 'C', label: 'כוח מגע $\\vec C$ מ־$m_1$ על $m_2$', dir: [1, 0], ok: true, mag: p => P.pushBlocks(p.F, p.m1, p.m2).contact, tex: 'C' },
        { id: 'W', label: 'כוח הכובד על $m_2$', dir: [0, -1], ok: true, mag: p => p.m2 * g0, tex: 'W' },
        { id: 'N', label: 'כוח נורמלי על $m_2$ מהשולחן', dir: [0, 1], ok: true, mag: p => p.m2 * g0, tex: 'N' },
        { id: 'F', label: 'הכוח החיצוני $\\vec F$ (הדחיפה)', dir: [1, 0], ok: false, why: '$\\vec F$ מופעל על $m_1$ ולא על $m_2$. הוא משפיע על $m_2$ רק דרך כוח המגע $\\vec C$. בוחרים את הגוף הנחקר ורק אז סופרים כוחות עליו.' },
        { id: 'Wm1', label: 'כוח הכובד על $m_1$', dir: [0, -1], ok: false, why: 'זה כוח הפועל על $m_1$, גוף אחר. על $m_2$ פועלים רק כוחות שמופעלים עליו.' },
      ],
      eqs: p => { const r = P.pushBlocks(p.F, p.m1, p.m2); return [String.raw`\text{כל המערכת: }\ F = (m_1 + m_2)\,a \;\Rightarrow\; a = \dfrac{${fmt(p.F, 0)}}{${fmt(p.m1 + p.m2, 1)}} = ${fmt(r.a, 2)}\ \mathrm{m/s^2}`, String.raw`m_2:\ \sum F_x = C = m_2\,a = ${fmt(p.m2, 1)}\cdot ${fmt(r.a, 2)} = ${fmt(r.contact, 2)}\ \mathrm{N}`, String.raw`\text{בדיקה: } C = F\,\dfrac{m_2}{m_1 + m_2} = ${fmt(r.contact, 2)}\ \mathrm{N}`]; } },
    { id: 'atw', title: 'אטווד: מה פועל על המסה הקלה?', body: 'המסה הקלה',
      params: [{ k: 'm1', label: 'מסה קלה <i>m</i><sub>1</sub>', min: 0.5, max: 5, step: 0.5, v: 2, u: 'kg' }, { k: 'm2', label: 'מסה כבדה <i>m</i><sub>2</sub>', min: 5.5, max: 9, step: 0.5, v: 6, u: 'kg' }],
      forces: [
        { id: 'T', label: 'מתיחות החוט $\\vec T$', dir: [0, 1], ok: true, mag: p => P.atwood(p.m1, p.m2, g0).T, tex: 'T' },
        { id: 'W', label: 'כוח הכובד $m_1\\vec g$', dir: [0, -1], ok: true, mag: p => p.m1 * g0, tex: 'W' },
        { id: 'W2', label: 'כוח הכובד $m_2\\vec g$', dir: [0, -1], ok: false, why: 'זה כוח על $m_2$. מסה אחרת מצטרפת רק דרך החוט: המתיחות $T$ משדרת את ההשפעה.' },
        { id: 'T2', label: 'מתיחות שנייה, שונה, מהצד של $m_2$', dir: [0, 1], ok: false, why: 'בחוט אידיאלי (קל, ללא חיכוך בגלגלת) המתיחות זהה לאורך כל החוט. יש רק $T$ אחד על $m_1$.' },
      ],
      eqs: p => { const r = P.atwood(p.m1, p.m2, g0); return [String.raw`m_1\ (\text{עולה}):\ \ T - m_1 g = m_1\,a`, String.raw`m_2\ (\text{יורדת}):\ \ m_2 g - T = m_2\,a`, String.raw`a = \dfrac{m_2 - m_1}{m_1 + m_2}\,g = ${fmt(r.a, 2)}\ \mathrm{m/s^2},\qquad T = \dfrac{2 m_1 m_2}{m_1 + m_2}\,g = ${fmt(r.T, 2)}\ \mathrm{N}`]; } },
  ];
  Lab.sims.fbd = () => {
    let sc = SC[0], pick = new Set(), params = {}, checked = false;
    const svgBox = h('div', {}), listBox = h('div', { class: 'chips' }), fb = h('div', { class: 'feedback', role: 'status' }), eqBox = h('div', { class: 'eqbox' }), slBox = h('div', { class: 'controls grid2' });
    const scChips = SC.map((c, i) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(i === 0), onclick() { setSc(c); } }, c.title));
    function clearFb() { checked = false; fb.textContent = ''; fb.className = 'feedback'; eqBox.innerHTML = ''; }
    function setSc(c) {
      sc = c; pick = new Set(); params = {};
      scChips.forEach((b, i) => b.setAttribute('aria-pressed', String(SC[i] === c)));
      slBox.innerHTML = ''; c.params.forEach(q => { params[q.k] = q.v; slBox.append(Slider(q.label, q.min, q.max, q.step, q.v, v => { params[q.k] = v; redraw(); if (checked && fb.classList.contains('ok')) showEq(); }, q.u).el); });
      listBox.innerHTML = '';
      c.forces.forEach(f => { const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', onclick() { pick.has(f.id) ? pick.delete(f.id) : pick.add(f.id); b.setAttribute('aria-pressed', String(pick.has(f.id))); clearFb(); redraw(); } }); b.innerHTML = inl(f.label); listBox.append(b); });
      clearFb(); redraw();
    }
    function redraw() {
      const W = wid(), Hh = 300, svg = s('svg', { viewBox: `0 0 ${W} ${Hh}`, width: '100%', role: 'img', 'aria-label': 'תרשים גוף חופשי', style: 'max-width:560px;display:block;margin:0 auto' }), cx = W / 2, cy = Hh / 2;
      svg.append(s('rect', { x: cx - 36, y: cy - 28, width: 72, height: 56, rx: 6, fill: 'var(--panel)', stroke: 'var(--ink)', 'stroke-width': 2 }));
      txt(svg, cx, cy + 5, sc.body, 'lbl');
      const mx = Math.max(...sc.forces.filter(f => f.ok).map(f => f.mag(params)), 1), sclen = 90 / mx;
      sc.forces.forEach(f => {
        if (!pick.has(f.id)) return;
        const L = f.mag ? Math.max(34, Math.min(85, f.mag(params) * sclen)) : 55, c = f.ok ? (col[f.tex] || col.F) : '#dc2626';
        const sx = cx + f.dir[0] * 38, sy = cy - f.dir[1] * 30 + (f.dir[1] ? 0 : 0);
        arrow(svg, sx, sy, f.dir[0] * L, -f.dir[1] * L, c, 3.6);
        txt(svg, sx + f.dir[0] * (L + 14) + (f.dir[1] ? 16 : 0), sy - f.dir[1] * (L + 6) + (f.dir[0] ? -8 : 0), (f.tex === 'W' ? 'mg' : f.tex) || '?', 'lbl');
      });
      svgBox.innerHTML = ''; svgBox.append(svg);
    }
    function showEq() { eqBox.innerHTML = ''; sc.eqs(params).forEach(e => eqBox.append(h('div', { html: Lab.M.tex(e, true) }))); }
    const check = h('button', { type: 'button', class: 'btn primary', onclick() {
      checked = true;
      const need = sc.forces.filter(f => f.ok).map(f => f.id), extra = [...pick].filter(i => !need.includes(i)), miss = need.filter(i => !pick.has(i));
      const bad = extra.map(i => sc.forces.find(f => f.id === i));
      if (!extra.length && !miss.length) { fb.className = 'feedback ok'; fb.innerHTML = 'תרשים נכון: בדיוק הכוחות שפועלים על ' + sc.body + '. עכשיו בוחרים צירים וכותבים משוואה לכל ציר (אפשר לשנות את הסליידרים):'; showEq(); }
      else {
        fb.className = 'feedback no'; eqBox.innerHTML = '';
        fb.innerHTML = (bad.length ? '<b>כוחות מיותרים:</b><ul>' + bad.map(f => `<li>${inl(f.label)}: ${inl(f.why)}</li>`).join('') + '</ul>' : '') + (miss.length ? `<b>חסרים כוחות:</b> עברו על כל גוף שנוגע בגוף הנחקר ועל הכבידה. חסר${miss.length > 1 ? 'ים' : ''} ${miss.length}.` : '');
      }
    } }, 'בדוק את התרשים');
    const root = h('div', { class: 'card fbd' }, h('h3', {}, 'בונה תרשים גוף חופשי'),
      h('p', { class: 'note', html: inl('<b>נוהל:</b> (1) בוחרים את הגוף הנחקר. (2) עוברים על כל גוף שנוגע בו ועל הכבידה, ושואלים "מי מפעיל כוח, ועל מי". (3) מסמנים רק כוחות הפועלים <u>על</u> הגוף. (4) בוחרים צירים. (5) כותבים $\\sum\\vec F = m\\vec a$ לכל ציר.') }),
      h('div', { class: 'chips' }, scChips), slBox, h('p', { class: 'note' }, 'סמנו את הכוחות שפועלים על הגוף הנחקר בלבד (יש גם הצעות שגויות):'), listBox, svgBox, check, fb, eqBox);
    setSc(SC[0]);
    return root;
  };

  /* ---------- 2. גלגלות: אטווד ועגלה על שולחן ---------- */
  Lab.sims.pulley = () => {
    const p = { m1: 2, m2: 3, mode: 'atw' };
    const box = h('div', {}), out = h('div', { class: 'readout' }), eqBox = h('div', { class: 'eqbox' }), playerBox = h('div', {});
    let pl = null;
    const res = () => (p.mode === 'atw' ? P.atwood(p.m1, p.m2, g0) : P.tablePulley(p.m1, p.m2, g0));
    const stopT = () => Math.max(0.5, Math.min(4, Math.sqrt(2 * 1.2 / (Math.abs(res().a) || 0.001))));
    const restart = () => { const T = stopT(), keep = pl ? pl.t : 0; playerBox.innerHTML = ''; pl = Lab.player(T, draw, 0.1); playerBox.append(pl.el); pl.setT(Math.min(keep, T)); };
    const s1 = Slider('מסה <i>m</i><sub>1</sub> (באטווד: אחת התלויות; בעגלה: על השולחן)', 0.5, 8, 0.5, p.m1, v => { p.m1 = v; restart(); }, 'kg');
    const s2 = Slider('מסה תלויה <i>m</i><sub>2</sub>', 0.5, 8, 0.5, p.m2, v => { p.m2 = v; restart(); }, 'kg');
    const chips = [['atw', 'אטווד: שתי מסות תלויות'], ['tab', 'עגלה על שולחן חלק + משקולת תלויה']].map(([id, t]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(id === p.mode), onclick() { p.mode = id; chips.forEach((c, i) => c.setAttribute('aria-pressed', String(i === (id === 'atw' ? 0 : 1)))); restart(); } }, t));
    function draw(t) {
      const r = res(), a = r.a, d = Math.min(1.2, 0.5 * Math.abs(a) * t * t), W = wid(), Hh = 300, ppm = 60, atw = p.mode === 'atw';
      const svg = s('svg', { viewBox: `0 0 ${W} ${Hh}`, width: '100%', role: 'img', 'aria-label': 'גלגלת' });
      const px = p.mode === 'atw' ? W / 2 : W * 0.72, py = atw ? 62 : 40, bw = m => 34 + 5 * m;
      svg.append(s('circle', { cx: px, cy: py, r: atw ? 50 : 16, fill: 'var(--panel)', stroke: 'var(--ink)', 'stroke-width': 2 }));
      const box0 = (x, y, w, n) => { svg.append(s('rect', { x: x - w / 2, y, width: w, height: w * 0.8, rx: 4, fill: 'var(--panel)', stroke: 'var(--ink)', 'stroke-width': 2 })); txt(svg, x, y + w * 0.5, n); };
      if (p.mode === 'atw') {
        const lx = px - 50, rx = px + 50, down2 = p.m2 >= p.m1, y1 = 140 + (down2 ? -d : d) * ppm, y2 = 140 + (down2 ? d : -d) * ppm;
        svg.append(s('line', { x1: lx, y1: py, x2: lx, y2: y1, stroke: 'var(--ink)', 'stroke-width': 2 }), s('line', { x1: rx, y1: py, x2: rx, y2: y2, stroke: 'var(--ink)', 'stroke-width': 2 }));
        box0(lx, y1, bw(p.m1), 'm₁'); box0(rx, y2, bw(p.m2), 'm₂');
        const L = Math.min(60, 12 + r.T * 2.2); arrow(svg, lx, y1 - 2, 0, -L, col.T, 3); arrow(svg, rx, y2 - 2, 0, -L, col.T, 3);
      } else {
        const tableY = 170, w = bw(p.m1), bx = 70 + d * ppm, hy = 110 + d * ppm, w2 = bw(p.m2), rxp = px + 16;
        svg.append(s('rect', { x: 10, y: tableY, width: px + 24, height: 12, fill: 'var(--ink)' }), s('line', { x1: bx + w / 2, y1: tableY - w * 0.4, x2: px, y2: tableY - w * 0.4, stroke: 'var(--ink)', 'stroke-width': 2 }), s('line', { x1: px, y1: tableY - w * 0.4, x2: px, y2: py, stroke: 'var(--ink)', 'stroke-width': 2 }), s('line', { x1: rxp, y1: py, x2: rxp, y2: hy, stroke: 'var(--ink)', 'stroke-width': 2 }));
        box0(bx, tableY - w * 0.8, w, 'm₁'); box0(rxp, hy, w2, 'm₂');
        arrow(svg, bx + w / 2, tableY - w * 0.4, Math.min(60, 14 + r.T * 2.2), 0, col.T, 3);
      }
      box.innerHTML = ''; box.append(svg);
      rows(out, [['תאוצה', tx(`a = ${fmt(a, 2)}\\ \\mathrm{m/s^2}`)], ['מתיחות', tx(`T = ${fmt(r.T, 2)}\\ \\mathrm{N}`)], ['מהירות עכשיו', tx(`v = ${fmt(Math.abs(a) * Math.min(t, stopT()), 2)}\\ \\mathrm{m/s}`)], ['בדיקה', tx(p.mode === 'atw' ? `m_1 a = T - m_1 g:\\ ${fmt(p.m1 * a, 2)} = ${fmt(r.T - p.m1 * g0, 2)}` : `m_1 a = T:\\ ${fmt(p.m1 * a, 2)} = ${fmt(r.T, 2)}`)]]);
      eqBox.innerHTML = '';
      (p.mode === 'atw'
        ? [String.raw`m_1 a = T - m_1 g,\qquad m_2 a = m_2 g - T`, String.raw`a = \dfrac{m_2 - m_1}{m_1 + m_2}\,g,\qquad T = \dfrac{2 m_1 m_2}{m_1 + m_2}\,g`]
        : [String.raw`m_1:\ \ T = m_1 a\qquad\qquad m_2:\ \ m_2 g - T = m_2 a`, String.raw`a = \dfrac{m_2}{m_1 + m_2}\,g,\qquad T = \dfrac{m_1 m_2}{m_1 + m_2}\,g`]).forEach(e => eqBox.append(h('div', { html: Lab.M.tex(e, true) })));
    }
    const root = h('div', { class: 'card pulley' }, h('h3', {}, 'גלגלות: אטווד ועגלה על שולחן'),
      h('p', { class: 'note' }, 'חוט קל, גלגלת ללא חיכוך. חזו לפני שמזיזים: מה יקרה לתאוצה כשמגדילים את המסה התלויה? ומה כשהעגלה על השולחן כבדה יותר?'),
      h('div', { class: 'chips' }, chips), h('div', { class: 'controls grid2' }, s1.el, s2.el), playerBox, box, out, eqBox);
    restart();
    return root;
  };

  /* ---------- 3. מעלית ומשקל מדומה ---------- */
  Lab.sims.elevator = () => {
    const p = { m: 70, a: 2 };
    const box = h('div', {}), out = h('div', { class: 'readout' });
    const sm = Slider('מסת האדם <i>m</i>', 40, 100, 1, p.m, v => { p.m = v; draw(); }, 'kg');
    const sa = Slider('תאוצת המעלית <i>a</i> (חיובי = כלפי מעלה)', -12, 8, 0.2, p.a, v => { p.a = v; draw(); }, 'm/s²');
    const presets = [['במנוחה / מהירות קבועה', 0], ['מאיצה למעלה', 2], ['מאיצה למטה', -2], ['נפילה חופשית', -9.8]].map(([n, a]) => h('button', { type: 'button', class: 'chip', onclick() { p.a = a; sa.set(a); draw(); } }, n));
    function draw() {
      const lost = p.a < -g0 - 1e-9, N = lost ? 0 : P.elevatorNormal(p.m, p.a, g0), Wt = p.m * g0, W = wid(), Hh = 250, svg = s('svg', { viewBox: `0 0 ${W} ${Hh}`, width: '100%', role: 'img', 'aria-label': 'מעלית' }), cx = W / 2;
      svg.append(s('rect', { x: cx - 70, y: 20, width: 140, height: 210, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 3, rx: 4 }));
      svg.append(s('circle', { cx, cy: 90, r: 14, fill: 'var(--panel)', stroke: 'var(--ink)', 'stroke-width': 2 }), s('line', { x1: cx, y1: 104, x2: cx, y2: 170, stroke: 'var(--ink)', 'stroke-width': 3 }), s('line', { x1: cx, y1: 170, x2: cx - 14, y2: 215, stroke: 'var(--ink)', 'stroke-width': 3 }), s('line', { x1: cx, y1: 170, x2: cx + 14, y2: 215, stroke: 'var(--ink)', 'stroke-width': 3 }));
      const sc = 80 / Math.max(Wt, N, 1);
      arrow(svg, cx + 36, 150, 0, -N * sc, col.N, 4.2); txt(svg, cx + 52, 150 - N * sc, 'N', 'lbl');
      arrow(svg, cx - 36, 150, 0, Wt * sc, col.W, 4.2); txt(svg, cx - 52, 150 + Wt * sc, 'mg', 'lbl');
      if (Math.abs(p.a) > 0.05) { arrow(svg, cx + 100, 125, 0, -p.a * 7, col.v, 3.6); txt(svg, cx + 112, 125 - p.a * 7, 'a', 'lbl'); }
      box.innerHTML = ''; box.append(svg);
      if (lost) { rows(out, [['מצב', 'אובדן מגע: המעלית מאיצה כלפי מטה מהר יותר מ־g'], ['מה קורה לאדם', tx(String.raw`N = 0,\quad a_{\mathrm{person}} = -g`)], ['למה', 'הרצפה לא יכולה למשוך כלפי מטה, ולכן האדם נשאר בנפילה חופשית והרצפה זזה מתחתיו; משוואת N = m(g + a) תקפה רק כל עוד יש מגע, כלומר a ≥ −g']]); return; }
      const kind = N < 1e-6 ? 'חוסר משקל: הרצפה לא לוחצת (נפילה חופשית)' : p.a > 0.05 ? 'מרגישים כבדים יותר' : p.a < -0.05 ? 'מרגישים קלים יותר' : 'מרגישים משקל רגיל';
      rows(out, [['משוואה', tx(String.raw`N - m g = m a \;\Rightarrow\; N = m\,(g + a)`)], ['הצבה', tx(`N = ${fmt(p.m, 0)}\\cdot(9.8 ${p.a < 0 ? '-' : '+'} ${fmt(Math.abs(p.a), 1)}) = ${fmt(N, 0)}\\ \\mathrm{N}`)], ['משקל רגיל', tx(`mg = ${fmt(Wt, 0)}\\ \\mathrm{N}`)], ['המשקל "המורגש"', tx(`${fmt(N / g0, 1)}\\ \\mathrm{kg}`)], ['מה מרגישים', kind]]);
    }
    const root = h('div', { class: 'card elevator' }, h('h3', {}, 'מעלית: מה מראה המשקל?'),
      h('p', { class: 'note', html: inl('המשקל מודד את הכוח הנורמלי $N$, לא את $mg$. חזו: מה יראה כשהמעלית מאיצה כלפי מעלה? כשהיא עולה במהירות קבועה? כשהכבל נקרע?') }),
      h('div', { class: 'chips' }, presets), h('div', { class: 'controls grid2' }, sm.el, sa.el), box, out);
    draw();
    return root;
  };

  /* ---------- 4. דחף ותנע ---------- */
  Lab.sims.impulse = () => {
    const p = { shape: 'tri', Fp: 100, dt: 0.1, m: 0.5, v0: 0 };
    const box = h('div', {}), out = h('div', { class: 'readout' });
    const F = t => { const T = p.dt; if (t < 0 || t > T) return 0; return p.shape === 'rect' ? p.Fp : p.shape === 'tri' ? p.Fp * (1 - Math.abs(2 * t / T - 1)) : p.Fp * Math.sin(Math.PI * t / T); };
    const msg = h('p', { class: 'note', role: 'status' });
    const sF = Slider('כוח שיא <i>F</i><sub>max</sub>', 1, 2000, 1, p.Fp, v => { p.Fp = v; draw(); }, 'N');
    const sT = Slider('משך הפעולה <i>Δt</i>', 0.005, 0.5, 0.005, p.dt, v => { p.dt = v; draw(); }, 's');
    const sm = Slider('מסה <i>m</i>', 0.1, 5, 0.1, p.m, v => { p.m = v; draw(); }, 'kg');
    const sv = Slider('מהירות התחלתית <i>v</i><sub>0</sub>', -20, 20, 0.5, p.v0, v => { p.v0 = v; draw(); }, 'm/s');
    const ids = ['rect', 'tri', 'sin'];
    const shapes = [['rect', 'מלבן (כוח קבוע)'], ['tri', 'משולש'], ['sin', 'חצי גל סינוס']].map(([id, t]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(id === p.shape), onclick() { p.shape = id; shapes.forEach((c, i) => c.setAttribute('aria-pressed', String(ids[i] === id))); draw(); } }, t));
    const same = h('button', { type: 'button', class: 'btn', onclick() {
      /* הדחף נשמר בדיוק: אותו מכפלה F_max·Δt (עד קבוע הצורה). הכוח לא מעוגל; העיגול רק בתצוגה. */
      const f = 3, newDt = p.dt * f, newFp = p.Fp / f;
      if (newDt > 0.5 + 1e-12 || newFp < 1 - 1e-12) { msg.textContent = 'אי אפשר להאריך פי 3 ולשמור על אותו דחף בטווח המחוונים (Δt ≤ 0.5 s, F ≥ 1 N). הקטינו קודם את Δt או הגדילו את F.'; return; }
      msg.textContent = ''; p.dt = newDt; p.Fp = newFp; sF.set(p.Fp); sT.set(p.dt); draw();
    } }, 'הארך את זמן המגע פי 3 ושמור על אותו דחף (כמו כרית אוויר)');
    function draw() {
      const T = p.dt, Tg = T * 1.5, J = P.impulseOf(F, 0, T), vf = P.velAfterImpulse(p.m, p.v0, J), Fav = J / T;
      const g1 = Plot({ x: [0, Tg], y: [0, Math.max(p.Fp * 1.15, 1)], xLabel: 't (s)', yLabel: 'F (N)', h: 190, aria: 'כוח לפי זמן' });
      g1.fill(F, 0, T, 'areapos', 'pos'); g1.curve(F, 0, Tg, 'ca', 200);
      g1.line(0, Fav, T, Fav, 'ref'); g1.label(T, Fav, 'F ממוצע', 'lbl', 'start', 4, -4);
      const vt = t => p.v0 + P.impulseOf(F, 0, Math.min(t, T), 800) / p.m;
      const g2 = Plot({ x: [0, Tg], y: Lab.range([p.v0, vf, 0], .12, 4), xLabel: 't (s)', yLabel: 'v (m/s)', h: 170, aria: 'מהירות לפי זמן' });
      g2.curve(vt, 0, Tg, 'cv', 120);
      box.innerHTML = ''; box.append(g1.svg, g2.svg);
      rows(out, [['דחף', tx(`J = \\int F\\,dt = ${fmt(J, 2)}\\ \\mathrm{N\\cdot s}`)], ['שינוי תנע', tx(`\\Delta p = J = ${fmt(J, 2)}\\ \\mathrm{kg\\,m/s}`)], ['מהירות סופית', tx(`v = v_0 + \\dfrac{J}{m} = ${fmt(vf, 2)}\\ \\mathrm{m/s}`)], ['כוח ממוצע', tx(`F_{avg} = \\dfrac{J}{\\Delta t} = ${fmt(Fav, 1)}\\ \\mathrm{N}`)], ['יחס שיא/ממוצע', tx(`F_{max}/F_{avg} = ${fmt(p.Fp / Fav, 2)}`)]]);
    }
    const root = h('div', { class: 'card impulse' }, h('h3', {}, 'דחף ותנע: השטח מתחת לגרף כוח־זמן'),
      h('p', { class: 'note', html: inl('השטח הצבוע הוא הדחף $J$, והוא שווה לשינוי התנע. חזו: אם מכפילים את $\\Delta t$ ושומרים על $F_{max}$, מה קורה למהירות הסופית? ואם רוצים אותה מהירות סופית בכוח קטן יותר?') }),
      h('div', { class: 'chips' }, shapes), h('div', { class: 'controls grid2' }, sF.el, sT.el, sm.el, sv.el), same, msg, box, out);
    draw();
    return root;
  };
})();
