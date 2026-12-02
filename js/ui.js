/* רכיבים משותפים: DOM, גרפים, רמזים, פתרון מדורג, ניבוי, תרגול ובמת תנועה. */
(function () {
  'use strict';
  const P = window.Phys;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const testMode = /[?&]test=1/.test(location.search);

  /* ---------- DOM ---------- */
  function build(node, props, kids) {
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === 'html') node.innerHTML = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(Infinity)) {
      if (c == null || c === false) continue;
      node.append(c.nodeType ? c : document.createTextNode(String(c)));
    }
    return node;
  }
  const h = (tag, props, ...kids) => build(document.createElement(tag), props, kids);
  const s = (tag, props, ...kids) => build(document.createElementNS(SVGNS, tag), props, kids);

  /* ---------- HTML של נוסחאות ---------- */
  const MM = () => (window.Lab && window.Lab.M && window.Lab.M.ok ? window.Lab.M : null);
  const ltr = t => (MM() ? MM().inline(t) : `<span class="ltr">${t}</span>`);
  const frac = (n, d) => (MM() ? `(${n})/(${d})` : `<span class="frac"><span class="n">${n}</span><span class="d">${d}</span></span>`);
  const eq = (...lines) => `<div class="eq">${lines.flat().map(l => (MM() ? MM().display(l) : `<div>${l}</div>`)).join("")}</div>`;
  const q = (v, u, d = 2) => ltr(`${P.fmt(v, d)}&nbsp;${u}`);
  const fmt = P.fmt;

  /* ---------- יומן ניסיונות מקומי (לא נשלח לשום מקום) ---------- */
  function log(evt) {
    if (testMode) return;
    try {
      const key = 'physlab.log.v1';
      const arr = JSON.parse(localStorage.getItem(key) || '[]');
      arr.push(Object.assign({ t: new Date().toISOString() }, evt));
      localStorage.setItem(key, JSON.stringify(arr.slice(-500)));
    } catch (e) { /* אחסון חסום: ממשיכים בלי יומן */ }
  }

  /* ---------- גרף ---------- */
  function niceStep(span, count) {
    const raw = span / count, p = Math.pow(10, Math.floor(Math.log10(raw)));
    for (const m of [1, 2, 2.5, 5, 10]) if (raw <= m * p) return m * p;
    return 10 * p;
  }
  const plotWidth = () => Math.max(320, Math.min(680, window.innerWidth - 36));

  function Plot(o) {
    const W = o.w || plotWidth(), H = o.h || 210;
    const m = Object.assign({ l: 58, r: 14, t: 16, b: 38 }, o.margin);
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'plot', role: 'img', 'aria-label': o.aria || '' });
    const api = {
      svg, W, H,
      X: x => m.l + (x - o.x[0]) / (o.x[1] - o.x[0]) * (W - m.l - m.r),
      Y: y => H - m.b - (y - o.y[0]) / (o.y[1] - o.y[0]) * (H - m.t - m.b),
      invX: px => o.x[0] + (px - m.l) / (W - m.l - m.r) * (o.x[1] - o.x[0]),
    };
    const add = (n, parent) => (parent || svg).append(n) || n;
    api.reset = function () {
      svg.innerHTML = '';
      const xs = o.xStep || niceStep(o.x[1] - o.x[0], 6), ys = o.yStep || niceStep(o.y[1] - o.y[0], 4);
      for (let x = Math.ceil(o.x[0] / xs - 1e-9) * xs; x <= o.x[1] + 1e-9; x += xs) {
        add(s('line', { x1: api.X(x), x2: api.X(x), y1: m.t, y2: H - m.b, class: 'grid' }));
        add(s('text', { x: api.X(x), y: H - m.b + 16, class: 'tick', 'text-anchor': 'middle' }, fmt(x, 2)));
      }
      for (let y = Math.ceil(o.y[0] / ys - 1e-9) * ys; y <= o.y[1] + 1e-9; y += ys) {
        add(s('line', { x1: m.l, x2: W - m.r, y1: api.Y(y), y2: api.Y(y), class: Math.abs(y) < 1e-9 ? 'axis0' : 'grid' }));
        add(s('text', { x: m.l - 7, y: api.Y(y) + 5, class: 'tick', 'text-anchor': 'end' }, fmt(y, 2)));
      }
      if (o.y[0] < 0 && o.y[1] > 0) add(s('line', { x1: m.l, x2: W - m.r, y1: api.Y(0), y2: api.Y(0), class: 'axis0' }));
      add(s('text', { x: W - m.r, y: H - 6, class: 'axlabel', 'text-anchor': 'end' }, o.xLabel || ''));
      add(s('text', { x: m.l + 4, y: 12, class: 'axlabel', 'text-anchor': 'start' }, o.yLabel || ''));
    };
    api.path = (pts, cls) => add(s('path', { d: pts.map((p, i) => (i ? 'L' : 'M') + api.X(p[0]).toFixed(1) + ' ' + api.Y(p[1]).toFixed(1)).join(' '), class: cls || 'curve' }));
    api.curve = (fn, a, b, cls, n = 140) => {
      const pts = []; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; pts.push([t, fn(t)]); } return api.path(pts, cls);
    };
    api.line = (x1, y1, x2, y2, cls) => add(s('line', { x1: api.X(x1), y1: api.Y(y1), x2: api.X(x2), y2: api.Y(y2), class: cls || 'ref' }));
    api.vline = (x, cls) => api.line(x, o.y[0], x, o.y[1], cls);
    api.dot = (x, y, cls, r = 6) => add(s('circle', { cx: api.X(x), cy: api.Y(y), r, class: cls || 'dot' }));
    api.label = (x, y, text, cls, anchor, dx = 0, dy = 0) => add(s('text', { x: api.X(x) + dx, y: api.Y(y) + dy, class: cls || 'lbl', 'text-anchor': anchor || 'middle' }, text));
    api.fill = (fn, a, b, cls, mode, n = 160) => {
      const pts = [[a, 0]];
      for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n, v = fn(t); pts.push([t, mode === 'pos' ? Math.max(v, 0) : Math.min(v, 0)]); }
      pts.push([b, 0]);
      return add(s('path', { d: pts.map((p, i) => (i ? 'L' : 'M') + api.X(p[0]).toFixed(1) + ' ' + api.Y(p[1]).toFixed(1)).join(' ') + 'Z', class: cls }));
    };
    api.pointer = (e) => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    api.reset();
    return api;
  }

  /* ---------- רמזים מדורגים ---------- */
  function hintLadder(hints, opts = {}) {
    let n = 0;
    const list = h('ol', { class: 'hints' });
    const btn = h('button', { type: 'button', class: 'btn', onclick() { if (n < hints.length) { list.append(h('li', { html: hints[n] })); n++; sync(); opts.onLevel && opts.onLevel(n); } } });
    function sync() { btn.disabled = n >= hints.length; btn.textContent = n >= hints.length ? 'אין עוד רמזים' : `רמז ${n + 1} מתוך ${hints.length}`; }
    sync();
    return { el: h('div', { class: 'hint-box' }, btn, list), get level() { return n; } };
  }

  /* ---------- פתרון מדורג: מה, מאיפה, למה, בדיקה ---------- */
  function solutionViewer(steps, opts = {}) {
    let shown = opts.open ? steps.length : 0;
    const body = h('div', { class: 'sol-steps' }), bar = h('div', { class: 'sol-bar' });
    const stepEl = (st, i) => {
      const rows = [['מה עושים', st.what], ['מאיפה הנתון', st.source], ['למה דווקא כך', st.why], ['בדיקת סימן ויחידות', st.check], ['טעות נפוצה', st.mistake, 'mistake']].filter(r => r[1]);
      return h('section', { class: 'step' },
        h('h4', { html: `<span class="num">${i + 1}</span> ${st.title}` }),
        st.eq ? h('div', { html: eq(st.eq) }) : null,
        h('dl', { class: 'fields' }, rows.map(([l, v, c]) => h('div', { class: c || '' }, h('dt', {}, l), h('dd', { html: v })))));
    };
    function render() {
      body.innerHTML = ''; bar.innerHTML = '';
      steps.slice(0, shown).forEach((st, i) => body.append(stepEl(st, i)));
      if (shown === 0) bar.append(h('button', { type: 'button', class: 'btn', onclick() { shown = 1; render(); opts.onShow && opts.onShow(); } }, 'הצג פתרון מלא, צעד אחר צעד'));
      else if (shown < steps.length) {
        bar.append(h('button', { type: 'button', class: 'btn', onclick() { shown++; render(); } }, `הצעד הבא (${shown + 1} מתוך ${steps.length})`),
          h('button', { type: 'button', class: 'btn ghost', onclick() { shown = steps.length; render(); } }, 'הצג את כולו'));
      }
      opts.onChange && opts.onChange(shown > 0);
    }
    render();
    return { el: h('div', { class: 'solution' }, body, bar), get shown() { return shown > 0; } };
  }

  /* ---------- ניבוי ---------- */
  function Predict(cfg) {
    /* במעבדת הלמידה אין שאלות ניבוי כתנאי: מחזירים רכיב ריק שאינו חוסם דבר */
    if (Lab._learn || cfg.learn) return { el: h('div', { hidden: true }), reveal() {}, chosen: null, locked: true, learnStub: true };
    let chosen = cfg.multi ? [] : null, locked = false;
    const fb = h('div', { class: 'feedback', role: 'status' });
    const isOn = v => cfg.multi ? chosen.includes(v) : chosen === v;
    const chips = cfg.options.map(o => h('button', {
      type: 'button', class: 'chip', 'aria-pressed': 'false', onclick() {
        if (locked) return;
        if (cfg.multi) chosen = chosen.includes(o.v) ? chosen.filter(x => x !== o.v) : chosen.concat(o.v); else chosen = o.v;
        sync();
      },
    }, o.t));
    const lockBtn = h('button', { type: 'button', class: 'btn primary', onclick() {
      if (locked || (cfg.multi ? false : chosen == null)) return;
      locked = true; sync();
      if (!cfg.immediate) fb.textContent = 'הניבוי ננעל. ההשוואה תוצג אחרי שתראו מה קורה.';
      cfg.onLock && cfg.onLock(chosen);
      if (cfg.immediate) reveal();
    } }, cfg.lockLabel || 'נעל ניבוי');
    function sync() { chips.forEach((c, i) => { c.setAttribute('aria-pressed', isOn(cfg.options[i].v)); c.disabled = locked; }); lockBtn.disabled = locked; }
    function reveal() {
      const c = typeof cfg.correct === 'function' ? cfg.correct() : cfg.correct;
      const ok = cfg.multi ? [...chosen].sort().join() === [...c].sort().join() : chosen === c;
      fb.className = 'feedback ' + (ok ? 'ok' : 'no');
      fb.innerHTML = (ok ? 'ניבית נכון. ' : 'הניבוי לא התאים. ') + (typeof cfg.explain === 'function' ? cfg.explain(chosen, c) : cfg.explain);
      cfg.onReveal && cfg.onReveal(ok);
    }
    sync();
    const el = h('div', { class: 'predict' }, h('p', { class: 'q', html: cfg.q }), h('div', { class: 'chips', role: 'group' }, chips), lockBtn, fb);
    return { el, reveal, get chosen() { return chosen; }, get locked() { return locked; } };
  }

  /* ---------- תרגול כללי ---------- */
  function Practice(root, cfg) {
    let idx = cfg.start || 0, ex, st;
    const ctxOf = () => ({ hint: st.hint ? st.hint.level : 0, solved: Object.keys(st.solved).length, solvedIds: st.solved, solution: st.sol && st.sol.shown, input: id => (st.inputs[id] ? st.inputs[id]() : '') });
    function load(i) {
      idx = i; ex = cfg.gen(i);
      st = { solved: {}, attempts: 0, inputs: {}, viz: null, hint: null, sol: null, logged: false };
      render();
    }
    function updateViz() { st.viz && st.viz.update && st.viz.update(ctxOf()); }
    function render() {
      root.innerHTML = '';
      const solvedMode = cfg.startSolved && idx === (cfg.start || 0);
      const fbEl = h('div', { class: 'feedback', role: 'status' });
      const fieldsEl = h('div', { class: 'fields-in' });
      const vizEl = h('div', { class: 'viz' });
      st.hint = hintLadder(ex.hints || [], { onLevel: updateViz });
      st.sol = solutionViewer(ex.solution, { open: solvedMode, onShow() { log({ unit: cfg.key, ex: idx, solutionShown: true }); updateViz(); }, onChange: updateViz });
      const visible = () => ex.sequential ? ex.fields.filter((f, i) => i === 0 || st.solved[ex.fields[i - 1].id]) : ex.fields;
      function drawFields() {
        const draft = {};
        Object.keys(st.inputs).forEach(id => { draft[id] = st.inputs[id](); });
        fieldsEl.innerHTML = ''; st.inputs = {};
        visible().forEach(f => {
          const done = st.solved[f.id];
          let getter;
          const row = h('div', { class: 'frow' + (done ? ' done' : '') }, h('label', { html: f.label }));
          if (f.kind === 'choice') {
            let val = done ? f.answer : (draft[f.id] == null ? null : draft[f.id]);
            const btns = f.options.map(o => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(val === o.v), disabled: done, onclick() { val = o.v; btns.forEach((b, i) => b.setAttribute('aria-pressed', String(f.options[i].v === val))); } }, o.t));
            row.append(h('div', { class: 'chips', role: 'group' }, btns)); getter = () => val;
          } else {
            const inp = h('input', { class: 'num', type: 'text', inputmode: 'decimal', dir: 'ltr', autocomplete: 'off', disabled: done, 'aria-label': f.aria || f.label.replace(/<[^>]+>/g, ''), value: done ? P.fmt(f.answer, 3) : (draft[f.id] || '') });
            inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
            row.append(inp, h('span', { class: 'unit', html: f.unit || '' })); getter = () => inp.value;
          }
          if (done && f.explain) row.append(h('div', { class: 'explain', html: f.explain }));
          st.inputs[f.id] = getter; fieldsEl.append(row);
        });
      }
      function check() {
        const msgs = []; let any = false;
        visible().forEach(f => {
          if (st.solved[f.id]) return;
          const raw = st.inputs[f.id](); any = true;
          if (raw == null || raw === '') { msgs.push(`<b>${f.short || 'שדה'}:</b> עוד לא נבחרה/הוזנה תשובה.`); return; }
          let ok, val = raw;
          if (f.kind === 'choice') ok = raw === f.answer;
          else { val = P.parseNum(raw); ok = !isNaN(val) && Math.abs(val - f.answer) <= (f.tol == null ? 0.01 : f.tol); if (isNaN(val)) { msgs.push(`<b>${f.short || 'שדה'}:</b> יש להזין מספר.`); return; } }
          st.attempts++;
          if (!ok) log({ unit: cfg.key, ex: idx, field: f.id, wrong: true, cat: f.cat || ex.cat || 'concept', val: String(raw).slice(0, 24), hintLevel: st.hint.level });
          if (ok) st.solved[f.id] = true; else msgs.push(`<b>${f.short || 'שדה'}:</b> ` + ((f.wrong && f.wrong(val)) || 'לא מדויק. בדקו סימן, יחידות והצבה, או פתחו רמז.'));
        });
        drawFields();
        const all = ex.fields.every(f => st.solved[f.id]);
        fbEl.className = 'feedback ' + (all ? 'ok' : msgs.length ? 'no' : '');
        fbEl.innerHTML = all ? (ex.done || 'כל התשובות נכונות. אפשר לראות את הפתרון להשוואת דרך, או לעבור לתרגיל דומה.') : msgs.join('<br>') || 'התשובות שנבדקו נכונות. ממשיכים.';
        if (all && !st.logged) { st.logged = true; log({ unit: cfg.key, ex: idx, solved: true, attempts: st.attempts, hints: st.hint.level, solutionShown: st.sol.shown }); }
        if (!any) fbEl.textContent = '';
        updateViz();
      }
      drawFields();
      if (ex.viz) { vizEl.append(); st.viz = ex.viz(vizEl, ctxOf()); }
      const head = h('div', { class: 'ex-head' }, h('span', { class: 'badge' }, solvedMode ? 'דוגמה פתורה' : `תרגיל ${idx + 1}`), cfg.title ? h('span', { class: 'ex-title' }, cfg.title) : null);
      const nextBtn = h('button', { type: 'button', class: 'btn' + (solvedMode ? ' primary' : ''), onclick() { load(idx + 1); } }, solvedMode ? 'עכשיו תרגיל דומה, עם נתונים אחרים' : 'תרגיל דומה עם נתונים אחרים');
      const main = h('div', { class: 'ex-main' }, head, h('div', { class: 'prompt', html: ex.prompt }),
        solvedMode ? null : [fieldsEl, h('button', { type: 'button', class: 'btn primary', onclick: check }, 'בדוק'), fbEl, st.hint.el],
        h('h3', {}, solvedMode ? 'הפתרון המלא' : 'פתרון מלא (לפי בקשה)'), st.sol.el, nextBtn);
      root.append(h('div', { class: 'split' }, ex.viz ? h('div', { class: 'viz-col' }, vizEl) : null, main));
      updateViz();
    }
    load(idx);
    return { load, get index() { return idx; } };
  }

  /* ---------- גרפי x(t), v(t), a(t) מסונכרנים ---------- */
  function range(vals, pad = 0.12, minSpan = 4) {
    let lo = Math.min(...vals), hi = Math.max(...vals);
    if (hi - lo < minSpan) { const c = (hi + lo) / 2; lo = c - minSpan / 2; hi = c + minSpan / 2; }
    const p = (hi - lo) * pad, step = niceStep(hi - lo + 2 * p, 4);
    return [Math.floor((lo - p) / step) * step, Math.ceil((hi + p) / step) * step];
  }
  /* models: [{m, cls:'main'|'ghost'}], sign s משנה את ציר המיקום הנבחר */
  function KinGraphs(T, opts = {}) {
    const el = h('div', { class: 'graphs' });
    function draw(models, t, o = {}) {
      const sg = o.sign || 1;
      const xs = [], vs = [], as = [];
      models.forEach(({ m }) => { for (let i = 0; i <= 40; i++) { const tt = T * i / 40; xs.push(sg * P.pos(m, tt)); vs.push(sg * P.vel(m, tt)); } as.push(sg * m.a); });
      const defs = [
        { key: 'x', lab: o.posLabel || 'x (m)', arie: 'גרף מיקום כפונקציה של הזמן', ys: range(xs), fn: m => tt => sg * P.pos(m, tt), cls: 'cx' },
        { key: 'v', lab: 'v (m/s)', arie: 'גרף מהירות כפונקציה של הזמן', ys: range(vs.concat(0)), fn: m => tt => sg * P.vel(m, tt), cls: 'cv' },
        { key: 'a', lab: 'a (m/s²)', arie: 'גרף תאוצה כפונקציה של הזמן', ys: range(as.concat(0), 0.25, 4), fn: m => () => sg * m.a, cls: 'ca' },
      ];
      el.innerHTML = '';
      defs.forEach(d => {
        const pl = Plot({ x: [0, T], y: d.ys, xLabel: 't (s)', yLabel: d.lab, aria: d.arie, h: 170, xStep: T <= 6 ? 1 : 2 });
        models.forEach(({ m, cls }) => pl.curve(d.fn(m), 0, T, `${d.cls} ${cls === 'ghost' ? 'ghost' : ''}`));
        const main = models.find(x => x.cls !== 'ghost') || models[0];
        if (o.turns !== false) {
          const tt = P.turnInside(main.m, 0, T);
          if (tt !== null) { pl.vline(tt, 'turn'); if (d.key === 'v') { pl.dot(tt, 0, 'dot turnpt', 5); pl.label(tt, 0, 'v = 0', 'lbl', 'start', 6, -8); } }
        }
        if (d.key === 'x' && o.chord && t > 0) pl.line(0, sg * P.pos(main.m, 0), t, sg * P.pos(main.m, t), 'chord');
        if (t != null) { pl.vline(t, 'cursor'); pl.dot(t, d.fn(main.m)(t), `dot ${d.cls}`); }
        el.append(pl.svg);
      });
    }
    return { el, draw };
  }

  /* ---------- מסילה עם עגלה, הפעלה והחלקת זמן ---------- */
  function MotionStage(cfg) {
    const T = cfg.T; let t = 0, playing = false, raf = 0, last = 0, speed = 1, models = cfg.models || [], sign = 1;
    const W = plotWidth(), H = 128, m0 = 26;
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'track', role: 'img', 'aria-label': 'מסילה עם עגלה על ציר' });
    const slider = h('input', { type: 'range', min: 0, max: T, step: 0.01, value: 0, 'aria-label': 'זמן', oninput() { t = +slider.value; pause(); redraw(); } });
    const playBtn = h('button', { type: 'button', class: 'btn primary', onclick() { playing ? pause() : play(); } }, 'הפעל');
    const speedBtn = h('button', { type: 'button', class: 'btn', onclick() { speed = { 1: 0.5, 0.5: 0.25, 0.25: 2, 2: 1 }[speed]; speedBtn.textContent = `מהירות הצגה ×${speed}`; } }, 'מהירות הצגה ×1');
    const liveEl = h('div', { class: 'live', 'aria-live': 'off' });
    const stepBtn = (lab, d, aria) => h('button', { type: 'button', class: 'btn', 'aria-label': aria, onclick() { pause(); t = Math.max(0, Math.min(T, Math.round((t + d) * 1000) / 1000)); redraw(); } }, lab);
    const readT = h('span', { class: 'ltr tval' });
    function ext() {
      const xs = []; models.forEach(({ m }) => { for (let i = 0; i <= 40; i++) xs.push(P.pos(m, T * i / 40)); });
      const lim = Math.max(8, Math.ceil(Math.max(...xs.map(Math.abs)) / 2) * 2 + 2); return lim;
    }
    function redraw() {
      const lim = ext(), X = x => m0 + (x + lim) / (2 * lim) * (W - 2 * m0);
      svg.innerHTML = '';
      svg.append(s('line', { x1: m0, x2: W - m0, y1: 84, y2: 84, class: 'axis0' }));
      for (let x = -lim; x <= lim; x += 2) {
        const dx = sign * x; svg.append(s('line', { x1: X(x), x2: X(x), y1: 80, y2: 90, class: 'axis0' }), s('text', { x: X(x), y: 108, class: 'tick', 'text-anchor': 'middle' }, fmt(dx, 0)));
      }
      svg.append(s('text', { x: sign > 0 ? W - 4 : 4, y: 124, class: 'axlabel', 'text-anchor': sign > 0 ? 'end' : 'start' }, 'x (m)'));
      const head = (x1, y, x2, color, w = 3) => {
        const d = x2 > x1 ? 1 : -1;
        svg.append(s('line', { x1, x2: x2 - d * 6, y1: y, y2: y, stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }),
          s('polygon', { points: `${x2},${y} ${x2 - d * 12},${y - 6} ${x2 - d * 12},${y + 6}`, fill: color }));
      };
      head(sign > 0 ? W - 70 : 70, 16, sign > 0 ? W - 20 : 20, '#ffd75e', 2.5);
      svg.append(s('text', { x: sign > 0 ? W - 45 : 45, y: 12, class: 'axlabel', 'text-anchor': 'middle' }, 'כיוון חיובי'));
      models.forEach(({ m, cls }) => {
        const px = X(P.pos(m, t)), main = cls !== 'ghost';
        svg.append(s('rect', { x: px - 17, y: 58, width: 34, height: 22, rx: 4, class: 'cart' + (main ? '' : ' ghost') }));
        if (main) {
          const v = P.vel(m, t), a = m.a, dirv = Math.sign(v) * 1, k = 7;
          const arrow = (val, y, color) => { const len = Math.max(-80, Math.min(80, val * k)); if (Math.abs(len) < 14) return; head(px, y, px + len, color, 3.5); };
          arrow(v, 44, '#55aaff'); arrow(a * 2, 30, '#5fd68c'); void dirv;
        }
      });
      slider.value = t; readT.textContent = `t = ${fmt(t, 2)} s`;
      if (cfg.live) liveEl.innerHTML = cfg.live(t, models, sign);
      cfg.onTime && cfg.onTime(t);
    }
    function tick(now) { if (!playing) return; const dt = (now - last) / 1000; last = now; t = Math.min(T, t + dt * speed); redraw(); if (t >= T) { pause(); cfg.onEnd && cfg.onEnd(); } else raf = requestAnimationFrame(tick); }
    function play() { if (t >= T) t = 0; playing = true; playBtn.textContent = 'עצור'; last = performance.now(); raf = requestAnimationFrame(tick); cfg.onPlay && cfg.onPlay(); }
    function pause() { playing = false; cancelAnimationFrame(raf); playBtn.textContent = t >= T ? 'הפעל שוב' : 'הפעל'; }
    const el = h('div', { class: 'stage' }, svg, h('div', { class: 'controls' }, playBtn, stepBtn('◀ פריים', -0.1, 'פריים אחורה, 0.1 שניות'), stepBtn('פריים ▶', 0.1, 'פריים קדימה, 0.1 שניות'), h('button', { type: 'button', class: 'btn', onclick() { pause(); t = 0; redraw(); } }, 'איפוס'), speedBtn, readT), h('label', { class: 'slider' }, 'גרירת זמן', slider), cfg.live ? liveEl : null);
    redraw();
    return { el, redraw, play, pause, get t() { return t; }, setT(v) { t = v; redraw(); }, setModels(ms) { models = ms; redraw(); }, setSign(sg) { sign = sg; redraw(); }, get playing() { return playing; }, playBtn, slider,
      setLocked(b) { playBtn.disabled = b; slider.disabled = b; el.querySelectorAll('.controls button, .controls input').forEach(c => { c.disabled = b; }); } };
  }

  /* ---------- שורת סליידר ---------- */
  function Slider(label, min, max, step, value, onInput, unitHtml = '') {
    const num = h('input', { type: 'number', class: 'num sval-in', min, max, step, value, 'aria-label': 'ערך מדויק: ' + label.replace(/<[^>]+>/g, ''), inputmode: 'decimal' });
    const out = h('span', { class: 'ltr sval' }, num, h('span', { class: 'sunit', html: ' ' + unitHtml }));
    const inp = h('input', { type: 'range', min, max, step, value, 'aria-label': label.replace(/<[^>]+>/g, '') });
    let exact = null;
    const sync = () => { num.value = String(Math.round((exact !== null ? exact : +inp.value) * 1000) / 1000); };
    inp.addEventListener('input', () => { exact = null; sync(); onInput(+inp.value); });
    const commit = () => { let v = parseFloat(String(num.value).replace(',', '.')); if (!isFinite(v)) { sync(); return; } v = Math.min(+max, Math.max(+min, v)); inp.value = v; exact = v; sync(); onInput(v); };
    num.addEventListener('change', commit);
    num.addEventListener('keydown', e => { if (e.key === 'Enter') commit(); });
    sync();
    return { el: h('label', { class: 'slider' }, h('span', { html: label }), inp, out), input: inp, set(v) { inp.value = v; exact = v; sync(); } };
  }

  /* מסך מלא להדמיה: מוסיף כפתור שמעביר את הצומת למצב מסך מלא (ו־Escape סוגר) */
  function withFullscreen(node) {
    const btn = h('button', { type: 'button', class: 'btn noprint', 'aria-pressed': 'false', onclick() { toggle(); } }, 'מסך מלא');
    const toggle = () => { const on = !node.classList.contains('sim-full'); node.classList.toggle('sim-full', on); btn.setAttribute('aria-pressed', String(on)); btn.textContent = on ? 'סגירת מסך מלא' : 'מסך מלא'; };
    node.addEventListener('keydown', e => { if (e.key === 'Escape' && node.classList.contains('sim-full')) toggle(); });
    node.prepend(h('div', { class: 'controls noprint' }, btn));
    return node;
  }

  window.Lab = { withFullscreen, h, s, ltr, frac, eq, q, fmt, log, Plot, plotWidth, hintLadder, solutionViewer, Predict, Practice, KinGraphs, MotionStage, Slider, range, testMode, units: [], register(u) { this.units.push(u); } };
})();
