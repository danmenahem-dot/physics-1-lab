/* רכיב הפיתוח האלגברי המשותף: Lab.Derivation(spec) ובלוק {deriv: spec}.
   spec = { title, steps:[ step ] }
   step = { kind, say, tex, why, short }
     kind: 'text' | 'general' | 'def' | 'law' | 'subst' | 'algebra' | 'result' | 'units' | 'data' | 'sketch'
     say:  הסבר מילולי (עברית; נוסחה בתוך משפט בין $...$ ב־LaTeX)
     tex:  שורת LaTeX, או מערך שורות (מיושרות לפי & אם קיים)
     why:  { op, rule, mid:[tex...], example, back }  ← "איך הגיעו לשורה הזאת?"
     short: true  ← מופיע גם בפתרון המקוצר (מבחן)
   הדגשות בתוך LaTeX: \chg{..} מה שהשתנה, \sbs{..} מה שהוצב, \cnl{..} מה שמצטמצם. */
(function () {
  'use strict';
  const { h } = Lab;
  const KIND = {
    text: ['', 'text'], data: ['נתונים ויחידות', 'data'], sketch: ['שרטוט וצירים', 'sketch'], general: ['נוסחה כללית', 'general'], def: ['הגדרה מתמטית', 'def'],
    law: ['חוק פיזיקלי', 'law'], subst: ['אחרי הצבה', 'subst'], algebra: ['צעד אלגברי', 'algebra'], result: ['תוצאה סופית', 'result'], units: ['בדיקת יחידות', 'units'],
  };
  const inl = t => Lab.H(t);
  const texLines = t => {
    const arr = [].concat(t);
    const body = arr.length > 1 || /&/.test(arr[0]) ? `\\begin{aligned}${arr.join('\\\\')}\\end{aligned}` : arr[0];
    return body;
  };
  function why(st) {
    const w = st.why; if (!w) return null;
    const rows = [];
    if (w.op) rows.push(h('p', { html: '<b>מה עשינו:</b> ' + inl(w.op) }));
    if (w.rule) rows.push(h('p', { html: '<b>הכלל ולמה מותר:</b> ' + inl(w.rule) }));
    if (w.mid && w.mid.length) rows.push(h('div', { class: 'why-mid' }, h('p', { html: '<b>שלבי ביניים:</b>' }), ...w.mid.map(m => h('div', { html: Lab.M.tex(m, true) }))));
    if (w.example) rows.push(h('p', { class: 'why-ex', html: '<b>דוגמה מספרית פשוטה:</b> ' + inl(w.example) }));
    if (w.back) rows.push(h('p', { html: '<b>חוזרים לביטוי המקורי:</b> ' + inl(w.back) }));
    return h('details', { class: 'why-d' }, h('summary', {}, 'איך הגיעו לשורה הזאת?'), ...rows);
  }
  function stepEl(st, i) {
    const k = KIND[st.kind || (st.tex ? 'algebra' : 'text')] || KIND.text;
    const el = h('section', { class: `dstep k-${k[1]}` });
    el.append(h('div', { class: 'dhead' }, h('span', { class: 'dn' }, String(i + 1)), k[0] ? h('span', { class: 'dk' }, k[0]) : null));
    if (st.say) el.append(h('p', { class: 'dsay', html: inl(st.say) }));
    if (st.tex) el.append(h('div', { html: st.kind === 'result' ? Lab.M.boxed(texLines(st.tex)) : Lab.M.tex(texLines(st.tex), true) }));
    const w = why(st); if (w) el.append(w);
    return el;
  }
  function Derivation(spec) {
    const steps = spec.steps;
    let mode = spec.mode || 'full', shown = 1;
    const root = h('div', { class: 'deriv' }), list = h('div', { class: 'dlist' }), bar = h('div', { class: 'dbar' });
    const vis = () => (mode === 'full' ? steps : steps.filter(s => s.short || s.kind === 'result' || s.kind === 'law'));
    function render() {
      const v = vis(); shown = Math.min(Math.max(shown, 1), v.length);
      list.innerHTML = ''; bar.innerHTML = '';
      v.slice(0, shown).forEach((s, i) => list.append(stepEl(s, i)));
      if (shown < v.length) {
        bar.append(h('button', { type: 'button', class: 'btn', onclick() { shown++; render(); } }, `השורה הבאה (${shown + 1} מתוך ${v.length})`),
          h('button', { type: 'button', class: 'btn ghost', onclick() { shown = v.length; render(); } }, 'הצג את כולו'));
      }
    }
    const mk = (m, t) => h('button', { type: 'button', class: 'btn tg' + (mode === m ? ' on' : ''), 'aria-pressed': mode === m ? 'true' : 'false', onclick() { mode = m; shown = 1; tabs.forEach(b => b.classList.toggle('on', b.dataset.m === mode)); render(); } }, t);
    const tabs = [mk('full', 'פתרון מלא ללימוד'), mk('short', 'פתרון מקוצר למבחן')];
    tabs.forEach((b, i) => { b.dataset.m = i ? 'short' : 'full'; });
    root.append(h('div', { class: 'dtop' }, spec.title ? h('h4', { html: Lab.H(spec.title) }) : null, h('div', { class: 'dtabs' }, ...tabs)), list, bar);
    render();
    return root;
  }
  Lab.Derivation = Derivation;
})();
