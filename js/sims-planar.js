/* הדמיות יחידה 3, תנועה במישור: מעבדה בליסטית, תנועה מעגלית ותנועה יחסית (חציית נהר).
   כל מספר ווקטור מחושב מהמשתנים בעזרת Phys (js/physics.js); אין ערכים קבועים בשרטוט. הנגן משותף (Lab.player). */
(function () {
  'use strict';
  const { h, s, fmt, Slider, Plot } = Lab, P = window.Phys, M = P.MINUS;
  const D2R = Math.PI / 180;
  const tx = (t, d) => Lab.M.tex(t, !!d);
  const sgn = (v, d = 2) => (v < 0 ? M : '') + fmt(Math.abs(v), d);
  const col = { v: 'var(--cv)', a: 'var(--ca)', r: 'var(--cx)', hl: 'var(--hl)' };

  /* תרשים עם יחס ציר שווה: מקבלים טווחי נתונים ומחזירים Plot בגובה קבוע שבו יחידה על x שווה ליחידה על y */
  function eqPlot(xr, yr, o = {}) {
    const W = Lab.plotWidth(), H = o.h || 300, ml = 58, mr = 14, mt = 16, mb = 38;
    const px = (W - ml - mr), py = (H - mt - mb);
    const sx = Math.max(xr[1] - xr[0], 1e-6), sy = Math.max(yr[1] - yr[0], 1e-6);
    const u = Math.min(px / sx, py / sy), nx = px / u, ny = py / u, cx = (xr[0] + xr[1]) / 2, cy = (yr[0] + yr[1]) / 2;
    const left = o.leftAlign ? xr[0] : cx - nx / 2, bot = o.bottomAlign ? yr[0] : cy - ny / 2;
    return Plot({ x: [left, left + nx], y: [bot, bot + ny], w: W, h: H, xLabel: o.xLabel || 'x (m)', yLabel: o.yLabel || 'y (m)', aria: o.aria || '' });
  }
  function arrow(pl, x, y, dx, dy, color, w = 3, dash) {
    const X0 = pl.X(x), Y0 = pl.Y(y), X1 = pl.X(x + dx), Y1 = pl.Y(y + dy), len = Math.hypot(X1 - X0, Y1 - Y0);
    if (len < 2) return;
    const ang = Math.atan2(Y1 - Y0, X1 - X0), hl = Math.min(11, len * 0.45);
    const g = s('g', { stroke: color, fill: 'none', 'stroke-width': w, 'stroke-linecap': 'round' });
    g.append(s('line', { x1: X0, y1: Y0, x2: X1, y2: Y1, 'stroke-dasharray': dash || null }));
    if (!dash) { g.append(s('line', { x1: X1, y1: Y1, x2: X1 - hl * Math.cos(ang - 0.45), y2: Y1 - hl * Math.sin(ang - 0.45) })); g.append(s('line', { x1: X1, y1: Y1, x2: X1 - hl * Math.cos(ang + 0.45), y2: Y1 - hl * Math.sin(ang + 0.45) })); }
    pl.svg.append(g);
  }
  const rows = (box, list) => { box.innerHTML = ''; list.forEach(([a, b]) => { const d = h('div', {}); d.innerHTML = `<b>${a}</b><span>${b}</span>`; box.append(d); }); };

  /* ---------- 1. מעבדה בליסטית ---------- */
  Lab.sims.ballistic = () => {
    const p = { v0: 20, th: 45, h0: 0, g: 9.8 }, tgt = { X: 30, Y: 0 };
    const plotBox = h('div', {}), graphBox = h('div', {}), out = h('div', { class: 'readout' }), inv = h('div', {}), playerBox = h('div', {});
    let pl = null, Tmax = 1;
    const sl = {};
    const restart = () => {
      const T = P.projFlightTime(p); Tmax = Math.max(0.5, T || 0.5);
      const keep = pl ? Math.min(pl.t, Tmax) : 0;
      playerBox.innerHTML = ''; pl = Lab.player(Tmax, draw, 0.1); playerBox.append(pl.el); pl.setT(keep);
    };
    sl.v0 = Slider('מהירות שיגור <i>v</i><sub>0</sub>', 1, 50, 0.5, p.v0, v => { p.v0 = v; restart(); }, 'm/s');
    sl.th = Slider('זווית שיגור θ', 0, 90, 0.1, p.th, v => { p.th = v; restart(); }, '°');
    sl.h0 = Slider('גובה התחלתי <i>h</i><sub>0</sub>', 0, 40, 1, p.h0, v => { p.h0 = v; restart(); }, 'm');
    sl.g = Slider('תאוצת הכובד <i>g</i>', 1.6, 25, 0.1, p.g, v => { p.g = v; restart(); }, 'm/s²');
    sl.X = Slider('מיקום היעד, אופקי <i>X</i>', 0, 150, 1, tgt.X, v => { tgt.X = v; restart(); }, 'm');
    sl.Y = Slider('מיקום היעד, גובה <i>Y</i>', -10, 60, 1, tgt.Y, v => { tgt.Y = v; restart(); }, 'm');
    const presets = h('div', { class: 'chips' }, [['ירח', 1.62], ['כדור הארץ', 9.8], ['צדק', 24.8]].map(([n, g]) => h('button', { type: 'button', class: 'chip', onclick() { p.g = g; sl.g.set(g); restart(); } }, n)));

    function draw(t) {
      const T = P.projFlightTime(p) || 0, Hh = P.projApexHeight(p), R = P.projRange(p) || 0;
      const tt = Math.min(t, T || t);
      const xmax = Math.max(R, tgt.X, 5) * 1.08, ymax = Math.max(Hh, tgt.Y, p.h0, 2) * 1.12, ymin = Math.min(0, tgt.Y) - 1.5;
      const g1 = eqPlot([0, xmax], [ymin, ymax], { aria: 'מסלול הקליע במישור', leftAlign: true, bottomAlign: true });
      g1.line(0, 0, xmax, 0, 'ref');
      g1.curve(x => P.projTrajY(p, x), 0, Math.max(R, 0.01), 'cx');
      g1.dot(tgt.X, tgt.Y, 'dot turnpt', 7); g1.label(tgt.X, tgt.Y, 'יעד', 'lbl', 'middle', 0, -12);
      const pos = P.projPos(p, tt), vel = P.projVel(p, tt), span = Math.max(xmax, ymax - ymin), sc = span * 0.16 / Math.max(p.v0, 1);
      g1.dot(pos[0], pos[1], 'dot', 7);
      arrow(g1, pos[0], pos[1], vel[0] * sc, 0, col.v, 2.4, '5 4'); arrow(g1, pos[0], pos[1], 0, vel[1] * sc, col.v, 2.4, '5 4');
      arrow(g1, pos[0], pos[1], vel[0] * sc, vel[1] * sc, col.v, 3.6);
      arrow(g1, pos[0], pos[1], 0, -span * 0.12, col.a, 3.6);
      g1.label(pos[0], pos[1] - span * 0.12, 'g', 'lbl', 'middle', 10, 4);
      plotBox.innerHTML = ''; plotBox.append(g1.svg);

      const Tg = Math.max(Tmax, 0.5);
      const gp = Plot({ x: [0, Tg], y: Lab.range([0, R, tgt.X, Hh, P.projPos(p, Tg)[1]], .12, 4), xLabel: 't (s)', yLabel: 'x, y (m)', h: 170, aria: 'מיקום לפי זמן' });
      gp.curve(q => P.projPos(p, q)[0], 0, Tg, 'cx'); gp.curve(q => P.projPos(p, q)[1], 0, Tg, 'ca'); gp.vline(tt, 'ref');
      gp.label(Tg, P.projPos(p, Tg)[0], 'x', 'lbl', 'end', -4, -6); gp.label(Tg * .5, P.projPos(p, Tg * .5)[1], 'y', 'lbl', 'middle', 0, -8);
      const gv = Plot({ x: [0, Tg], y: Lab.range([P.projVel(p, 0)[0], P.projVel(p, 0)[1], P.projVel(p, Tg)[1], 0], .15, 4), xLabel: 't (s)', yLabel: 'v (m/s)', h: 170, aria: 'מהירות לפי זמן' });
      gv.curve(q => P.projVel(p, q)[0], 0, Tg, 'cx'); gv.curve(q => P.projVel(p, q)[1], 0, Tg, 'cv'); gv.vline(tt, 'ref');
      gv.label(Tg, P.projVel(p, 0)[0], 'vx', 'lbl', 'end', -4, -6); gv.label(Tg, P.projVel(p, Tg)[1], 'vy', 'lbl', 'end', -4, -6);
      graphBox.innerHTML = ''; graphBox.append(gp.svg, gv.svg);

      let best = Infinity, bt = 0;
      for (let i = 0; T && i <= 600; i++) { const q = T * i / 600, d = Math.hypot(P.projPos(p, q)[0] - tgt.X, P.projPos(p, q)[1] - tgt.Y); if (d < best) { best = d; bt = q; } }
      rows(out, [
        ['רגע', tx(`t = ${fmt(tt, 2)}\\ \\mathrm{s}`)], ['מקום', tx(`(x,\\,y) = (${sgn(pos[0], 1)},\\ ${sgn(pos[1], 1)})\\ \\mathrm{m}`)],
        ['מהירות', tx(`\\vec{v} = (${sgn(vel[0], 1)},\\ ${sgn(vel[1], 1)})\\ \\mathrm{m/s},\\quad |\\vec{v}| = ${fmt(Math.hypot(...vel), 1)}\\ \\mathrm{m/s}`)],
        ['תאוצה', tx(`\\vec{a} = (0,\\ -${fmt(p.g, 1)})\\ \\mathrm{m/s^2}`)],
        ['זמן טיסה', T ? tx(`T = ${fmt(T, 2)}\\ \\mathrm{s}`) : '—'], ['טווח', T ? tx(`R = ${fmt(R, 1)}\\ \\mathrm{m}`) : '—'], ['גובה מקסימלי', tx(`H = ${fmt(Hh, 1)}\\ \\mathrm{m}`)],
        ['היעד', best < 1 ? `פגיעה (מרחק מינימלי ${fmt(best, 2)} m ברגע ${fmt(bt, 2)} s; נחשב פגיעה כשהמרחק קטן מ־1 m)` : `החטאה: מרחק מינימלי ${fmt(best, 1)} m (פגיעה = מרחק קטן מ־1 m)`],
      ]);
      const ang = P.anglesToHit(p.v0, tgt.X, tgt.Y, p.g, p.h0), vNeed = P.speedToHit(p.th, tgt.X, tgt.Y, p.g, p.h0);
      inv.innerHTML = '';
      inv.append(h('p', { class: 'note', html: '<b>שאלות הפוכות על אותו יעד:</b>' }));
      if (!ang.length) inv.append(h('p', { class: 'note' }, 'במהירות הנוכחית אין זווית שפוגעת ביעד: הוא מחוץ לטווח. הגדילו את v₀.'));
      else inv.append(h('div', { class: 'chips' }, ang.map(a => h('button', { type: 'button', class: 'chip', onclick() { p.th = Math.round(a * 10) / 10; sl.th.set(p.th); restart(); } }, `זווית פוגעת: ${fmt(a, 1)}° (לחצו לקביעה)`))));
      const vtxt = vNeed == null ? 'בזווית הנוכחית אין מהירות שפוגעת ביעד (היעד מעל המסלול האפשרי).' : `בזווית ${fmt(p.th, 0)}° הפגיעה דורשת ${tx(`v_0 = ${fmt(vNeed, 2)}\\ \\mathrm{m/s}`)}.`;
      const vp = h('p', { class: 'note' }); vp.innerHTML = vtxt; inv.append(vp);
      if (vNeed != null) inv.append(h('button', { type: 'button', class: 'btn', onclick() { p.v0 = Math.min(50, Math.max(1, Math.round(vNeed * 2) / 2)); sl.v0.set(p.v0); restart(); } }, 'קבע את המהירות הנדרשת (מעוגל ל־0.5)'));
    }
    const root = h('div', { class: 'card ballistic' }, h('h3', {}, 'מעבדה בליסטית: שיגור בזווית'),
      h('p', { class: 'note' }, 'שנו משתנה אחד בכל פעם וחזו לפני שמסתכלים: מה יקרה לטווח, לזמן הטיסה ולגובה? רכיב ה־x של המהירות קבוע; רכיב ה־y משתנה בקצב g.'),
      h('div', { class: 'controls grid2' }, sl.v0.el, sl.th.el, sl.h0.el, sl.g.el, sl.X.el, sl.Y.el), presets, playerBox, plotBox, out, inv, graphBox);
    restart();
    return root;
  };

  /* ---------- 2. תנועה מעגלית ---------- */
  Lab.sims.circular = () => {
    const c = { r: 2, w0: 2, alpha: 0.5, th0: 0 }, T = 6;
    const plotBox = h('div', {}), out = h('div', { class: 'readout' });
    let pl;
    const sr = Slider('רדיוס <i>r</i>', 0.5, 5, 0.1, c.r, v => { c.r = v; pl.draw(); }, 'm');
    const sw = Slider('מהירות זוויתית התחלתית ω₀', -4, 4, 0.1, c.w0, v => { c.w0 = v; pl.draw(); }, 'rad/s');
    const sa = Slider('תאוצה זוויתית α', -2, 2, 0.1, c.alpha, v => { c.alpha = v; pl.draw(); }, 'rad/s²');
    function draw(t) {
      const R = c.r * 1.6, g = eqPlot([-R, R], [-R, R], { aria: 'תנועה מעגלית', h: 320 });
      g.path(Array.from({ length: 121 }, (_, i) => [c.r * Math.cos(i / 120 * 2 * Math.PI), c.r * Math.sin(i / 120 * 2 * Math.PI)]), 'cx ghost');
      const pos = P.circPos(c, t), w = P.circOmega(c, t), th = P.circAngle(c, t), ar = P.circAr(c, t), at = P.circAt(c), v = P.circSpeed(c, t);
      const er = [Math.cos(th), Math.sin(th)], et = [-Math.sin(th), Math.cos(th)];
      const sv = R * 0.14 / Math.max(Math.abs(v), 1), sa2 = R * 0.14 / Math.max(Math.abs(ar) + Math.abs(at), 1);
      g.dot(0, 0, 'dot', 3); g.dot(pos[0], pos[1], 'dot', 7);
      arrow(g, pos[0], pos[1], et[0] * v * sv, et[1] * v * sv, col.v, 3.6);
      arrow(g, pos[0], pos[1], -er[0] * ar * sa2, -er[1] * ar * sa2, col.a, 3.4);
      arrow(g, pos[0], pos[1], et[0] * at * sa2, et[1] * at * sa2, col.r, 3.4, '5 4');
      plotBox.innerHTML = ''; plotBox.append(g.svg);
      const deg = ((th * 180 / Math.PI) % 360 + 360) % 360;
      rows(out, [
        ['זווית ומהירות זוויתית', tx(`\\theta = ${fmt(deg, 0)}^\\circ,\\quad \\omega = \\omega_0 + \\alpha t = ${sgn(w, 2)}\\ \\mathrm{rad/s}`)],
        ['מהירות קווית (משיקה)', tx(`v = \\omega r = ${sgn(v, 2)}\\ \\mathrm{m/s}`)],
        ['תאוצה רדיאלית (למרכז)', tx(`a_r = \\dfrac{v^2}{r} = \\omega^2 r = ${fmt(ar, 2)}\\ \\mathrm{m/s^2}`)],
        ['תאוצה משיקית', tx(`a_t = \\alpha r = ${sgn(at, 2)}\\ \\mathrm{m/s^2}`)],
        ['תאוצה כוללת', tx(`a = \\sqrt{a_r^2 + a_t^2} = ${fmt(Math.hypot(ar, at), 2)}\\ \\mathrm{m/s^2}`)],
        ['מקרא', 'חץ רציף: מהירות. חץ שני רציף: תאוצה רדיאלית (למרכז). חץ מקווקו: תאוצה משיקית.'],
      ]);
    }
    pl = Lab.player(T, draw, 0.1);
    const root = h('div', { class: 'card circular' }, h('h3', {}, 'תנועה מעגלית: מהירות ותאוצה בכל רגע'),
      h('p', { class: 'note' }, 'אפילו כש־ω קבועה יש תאוצה: הכיוון של המהירות משתנה. כשמעלים α נוספת גם תאוצה משיקית.'),
      h('div', { class: 'controls grid2' }, sr.el, sw.el, sa.el), pl.el, plotBox, out);
    pl.draw();
    return root;
  };

  /* ---------- 3. תנועה יחסית: חציית נהר ---------- */
  Lab.sims.river = () => {
    const c = { vb: 5, u: 3, W: 100, phi: 0 };
    let frame = 'ground', pl, Tcross = 1;
    const plotBox = h('div', {}), out = h('div', { class: 'readout' }), box = h('div', {});
    const ground = () => [c.u - c.vb * Math.sin(c.phi * D2R), c.vb * Math.cos(c.phi * D2R)];
    const water = () => [-c.vb * Math.sin(c.phi * D2R), c.vb * Math.cos(c.phi * D2R)];
    const restart = () => { Tcross = c.W / (c.vb * Math.cos(c.phi * D2R)); const k = pl ? Math.min(pl.t, Tcross) : 0; box.innerHTML = ''; pl = Lab.player(Tcross, draw, Tcross / 20); box.append(pl.el); pl.setT(k); };
    const sv = Slider('מהירות הסירה ביחס למים <i>v</i><sub>b</sub>', 1, 10, 0.5, c.vb, v => { c.vb = v; restart(); }, 'm/s');
    const su = Slider('מהירות הזרם <i>u</i>', 0, 8, 0.5, c.u, v => { c.u = v; restart(); }, 'm/s');
    const sW = Slider('רוחב הנהר <i>W</i>', 20, 200, 10, c.W, v => { c.W = v; restart(); }, 'm');
    const sp = Slider('כיוון ההיגוי φ (0 = ישר לגדה, חיובי = נגד הזרם)', -60, 60, 1, c.phi, v => { c.phi = v; restart(); }, '°');
    const chips = [['ground', 'מערכת הגדה'], ['water', 'מערכת המים']].map(([k, t]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(k === frame), onclick() { frame = k; chips.forEach((b, i) => b.setAttribute('aria-pressed', String(['ground', 'water'][i] === frame))); pl.draw(); } }, t));
    function draw(t) {
      const gv = ground(), wv = water();
      const endX = gv[0] * Tcross, wx = wv[0] * Tcross;
      const xr = [Math.min(0, endX, wx, -c.W * 0.15 - (frame === 'water' ? c.u * Tcross : 0)) - 5, Math.max(0, endX, wx, c.W * 0.7) + 5];
      const g = eqPlot(xr, [-0.1 * c.W, 1.1 * c.W], { aria: 'חציית נהר', h: 300, xLabel: 'לאורך הזרם (m)', yLabel: 'לרוחב (m)' });
      g.svg.append(s('rect', { x: 0, y: g.Y(c.W), width: 4000, height: g.Y(0) - g.Y(c.W), fill: 'var(--cx)', opacity: .12 }));
      g.line(xr[0] - 100, 0, xr[1] + 100, 0, 'axis0'); g.line(xr[0] - 100, c.W, xr[1] + 100, c.W, 'axis0');
      const step = Math.max(10, Math.round(c.W / 5 / 10) * 10), off = frame === 'water' ? -c.u * t : 0;
      for (let i = -60; i <= 60; i++) { const x = i * step + off; if (x > xr[0] && x < xr[1] + 40) { g.dot(x, 0, 'dot cx', 3); g.dot(x, c.W, 'dot cx', 3); } }
      const kx = frame === 'ground' ? gv[0] : wv[0], pts = []; for (let i = 0; i <= 60; i++) { const q = Tcross * i / 60; pts.push([kx * q, gv[1] * q]); }
      g.path(pts, 'cv ghost');
      const px = kx * t, py = gv[1] * t, sc = c.W * 0.22 / Math.max(c.vb, c.u, 1);
      g.dot(px, py, 'dot', 7);
      arrow(g, px, py, wv[0] * sc, wv[1] * sc, col.v, 3);
      if (frame === 'ground') { arrow(g, px, py, c.u * sc, 0, col.r, 3, '5 4'); arrow(g, px, py, gv[0] * sc, gv[1] * sc, col.hl, 3.8); }
      plotBox.innerHTML = ''; plotBox.append(g.svg);
      const rc = P.riverCross(c.vb, c.u, c.W);
      rows(out, [
        ['מהירות הסירה בקרקע', tx(`\\vec{v}_{\\mathrm{G}} = \\vec{v}_{\\mathrm{b}} + \\vec{u} = (${sgn(gv[0], 2)},\\ ${fmt(gv[1], 2)})\\ \\mathrm{m/s}`)],
        ['זמן חציית הנהר', tx(`T = \\dfrac{W}{v_b\\cos\\varphi} = ${fmt(Tcross, 2)}\\ \\mathrm{s}`)],
        ['סחף בגדה השנייה', tx(`\\Delta x = (u - v_b\\sin\\varphi)\\,T = ${sgn(gv[0] * Tcross, 1)}\\ \\mathrm{m}`)],
        ['הגעה מהירה ביותר (φ = 0)', tx(`T = ${fmt(rc.perp.T, 2)}\\ \\mathrm{s},\\quad \\Delta x = ${fmt(rc.perp.drift, 1)}\\ \\mathrm{m}`)],
        ['הגעה לנקודה שממול', rc.straight ? tx(`\\sin\\varphi = \\dfrac{u}{v_b}\\Rightarrow \\varphi = ${fmt(rc.straight.headUpstreamDeg, 1)}^\\circ,\\ T = ${fmt(rc.straight.T, 2)}\\ \\mathrm{s}`) : 'לא אפשרי: הזרם חזק מהסירה (u ≥ v_b).'],
        ['מקרא', 'חץ כחול: מהירות הסירה ביחס למים. חץ מקווקו: מהירות הזרם. חץ עבה: מהירות הסירה ביחס לגדה (סכום וקטורי).'],
      ]);
    }
    const preset = h('div', { class: 'chips' }, h('button', { type: 'button', class: 'chip', onclick() { c.phi = 0; sp.set(0); restart(); } }, 'ישר לגדה (הכי מהר)'),
      h('button', { type: 'button', class: 'chip', onclick() { const r = P.riverCross(c.vb, c.u, c.W).straight; if (r) { c.phi = Math.round(r.headUpstreamDeg * 10) / 10; sp.set(c.phi); restart(); } } }, 'לנקודה שממול'));
    const root = h('div', { class: 'card river' }, h('h3', {}, 'תנועה יחסית: סירה בנהר'),
      h('p', { class: 'note' }, 'אותה תנועה נראית אחרת מכל מערכת ייחוס. במערכת המים הסירה נעה בקו ישר והגדות נסחפות; בגדה הזרם סוחף את הסירה.'),
      h('div', { class: 'controls grid2' }, sv.el, su.el, sW.el, sp.el), preset, h('div', { class: 'chips' }, h('span', { class: 'note' }, 'מערכת ייחוס: '), ...chips), box, plotBox, out);
    restart();
    return root;
  };
})();
