/* ספר הלימוד: מציג בלוקי תוכן (תיאוריה, מחברת, נוסחאות), חיפוש, סימניות ומיקום קריאה.
   תוכן יחידה נרשם ב־Lab.content[unitId] = { theory:[{id,title,blocks}], notes:{deep:[{title,blocks}], exam:[...]}, formulas:[...] } */
(function () {
  'use strict';
  const { h } = Lab;
  Lab.content = Lab.content || {};
  Lab.sims = Lab.sims || {};   // מפתח → פונקציה שמחזירה צומת DOM של הדמיה

  const store = {
    get(k, d) { if (Lab.testMode) return d; try { const v = localStorage.getItem('physlab.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { if (Lab.testMode) return; try { localStorage.setItem('physlab.' + k, JSON.stringify(v)); } catch (e) { /* אחסון חסום */ } },
  };
  Lab.store = store;

  /* ---------- רינדור בלוקים ---------- */
  const BOX = { def: 'הגדרה', law: 'חוק', assume: 'הנחה / תנאי', model: 'מודל', ident: 'זהות מתמטית', concl: 'מסקנה', warn: 'שימו לב: טעות נפוצה', ex: 'דוגמה', cmp: 'השוואה', why: 'למה צריך את זה?', real: 'מהעולם האמיתי' };
  /* A_x → A עם תחתון x (אינדקס תחתון בכתיב הקורס) */
  const SUBR = t => String(t).replace(/([A-Za-zαθφ])_([A-Za-z0-9א-ת]+)/g, '$1<sub>$2</sub>');
  /* $...$ = נוסחת LaTeX בתוך משפט (מוחזקת בצד כדי שלא תעבור המרת אינדקסים) */
  const H = t => {
    const parts = [];
    const s = String(t).replace(/\$([^$\s][^$]*)\$/g, (m, x) => { parts.push(Lab.M.tex(x, false)); return '\u0001' + (parts.length - 1) + '\u0002'; });
    const s2 = Lab.M.auto(s, x => { parts.push(x); return '\u0001' + (parts.length - 1) + '\u0002'; });
    return SUBR(s2).replace(/\u0001(\d+)\u0002/g, (m, i) => parts[+i]);
  };
  Lab.H = H;
  function blocks(list) {
    const frag = document.createDocumentFragment();
    for (const b of list) {
      if (typeof b === 'string') { frag.append(h('p', { html: H(b) })); continue; }
      if (b.h) frag.append(h('h3', { html: H(b.h) }));
      else if (b.eq) frag.append(h('div', { html: H(Lab.eq(...[].concat(b.eq))) }));
      else if (b.ul) frag.append(h('ul', {}, b.ul.map(t => h('li', { html: H(t) }))));
      else if (b.ol) frag.append(h('ol', {}, b.ol.map(t => h('li', { html: H(t) }))));
      else if (b.table) frag.append(h('table', { class: 'tb' }, h('thead', {}, h('tr', {}, b.table.head.map(c => h('th', { html: H(c) })))), h('tbody', {}, b.table.rows.map(r => h('tr', {}, r.map(c => h('td', { html: H(c) })))))));
      else if (b.box) frag.append(h('div', { class: `box ${b.box}` }, h('div', { class: 'k' }, b.title || BOX[b.box] || ''), blocks([].concat(b.body))));
      else if (b.check) frag.append(h('div', { class: 'checkq' }, h('p', { html: H('<b>בדיקת הבנה.</b> ' + b.check.q) }), h('details', {}, h('summary', {}, 'הצגת תשובה אחרי ניסיון'), h('div', { html: H(b.check.a) }))));
      else if (b.sim) { const mk = Lab.sims[b.sim]; frag.append(h('div', { class: 'card simslot', 'data-sim': b.sim }, mk ? Lab.labShell(r => r.append(mk()), Lab.simQuiz && Lab.simQuiz[b.sim]) : h('p', { class: 'note' }, 'הדמיה לא זמינה: ' + b.sim))); }
      else if (b.tex) { const a = [].concat(b.tex), t = a.length > 1 || /&/.test(a[0]) ? `\\begin{aligned}${a.join('\\\\')}\\end{aligned}` : a[0]; frag.append(h('div', { html: b.boxed ? Lab.M.boxed(t) : Lab.M.tex(t, true) })); }
      else if (b.deriv) frag.append(Lab.Derivation(b.deriv));
      else if (b.html) frag.append(h('div', { html: H(b.html) }));
    }
    return frag;
  }
  Lab.blocks = blocks;

  const plain = list => [].concat(list).map(b => typeof b === 'string' ? b : [b.h, b.title, b.body && plain(b.body), b.ul, b.ol, b.eq, b.check && b.check.q, b.html, b.table && b.table.rows.flat().join(' ')].flat(Infinity).filter(Boolean).join(' ')).join(' ').replace(/<[^>]+>/g, ' ');

  /* ---------- סימניות ומיקום קריאה ---------- */
  function bmButton(title) {
    const hash = location.hash;
    const on = () => store.get('bm', []).some(x => x.hash === hash);
    const b = h('button', { class: 'bm noprint', type: 'button', 'aria-label': 'סימנייה', 'aria-pressed': on(), title: 'סימנייה' }, '★');
    b.onclick = () => { let a = store.get('bm', []); a = on() ? a.filter(x => x.hash !== hash) : a.concat({ hash, title }); store.set('bm', a); b.setAttribute('aria-pressed', on()); };
    return b;
  }
  let lastTimer = null;
  function trackPosition(title) {
    if (Lab.testMode) return;
    clearTimeout(lastTimer);
    const save = () => store.set('last', { hash: location.hash, title, y: Math.round(window.scrollY) });
    window.onscroll = () => { clearTimeout(lastTimer); lastTimer = setTimeout(save, 400); };
    save();
  }
  Lab.trackPosition = trackPosition;

  function printBar(extra) {
    return h('div', { class: 'controls noprint' }, extra,
      h('button', { class: 'btn', type: 'button', onclick() { window.print(); } }, 'הדפסה / שמירה כ־PDF'),
      h('button', { class: 'btn', type: 'button', onclick() { document.body.classList.toggle('focus-read'); } }, 'מצב קריאה נקי'));
  }

  /* ---------- תיאוריה: ספר עם תוכן עניינים ---------- */
  function theoryView(u, root) {
    const c = Lab.content[u.id];
    if (!c || !c.theory) { root.append(h('p', { class: 'note' }, 'עדיין אין תיאוריה מלאה ליחידה הזו.')); return; }
    const toc = h('nav', { class: 'toc', 'aria-label': 'תוכן עניינים' }, h('b', {}, 'תוכן העניינים'), c.theory.map(s => h('a', { href: `#/${u.id}/theory/${s.id}` }, s.title)));
    const prose = h('div', { class: 'prose' }, h('p', { class: 'note' }, 'התיאוריה כתובה בלי תשובות שמוכרחים להקליד. הניסוי והתרגול בלשונית "מעבדה".'));
    c.theory.forEach(sec => {
      const hd = h('h2', { id: `t-${sec.id}` }, sec.title, ' ', bmButton(`${u.title}: ${sec.title}`));
      prose.append(hd, blocks(sec.blocks));
    });
    root.append(printBar(), h('div', { class: 'book' }, toc, prose));
  }

  /* ---------- המחברת שלי ---------- */
  /* סוגי הסיכומים במחברת. deep ו־exam היו מההתחלה; השאר נוספו כדי שכל פרק יהיה מחברת מלאה בפני עצמה */
  const NOTE_MODES = [
    ['deep', 'סיכום מעמיק', 'הסבר ברצף: מושגים, משמעות והקשרים'],
    ['derive', 'פיתוחים מפורטים', 'איך מגיעים לכל נוסחה, צעד אחר צעד'],
    ['examples', 'דוגמאות פתורות', 'תרגילים פתורים עם בחירת חוק ובדיקה'],
    ['compare', 'טבלאות השוואה ודיאגרמות', 'מושגים דומים זה ליד זה ושרטוטים'],
    ['method', 'שיטה וטעויות נפוצות', 'איך מזהים איזה חוק להפעיל, ואיפה טועים'],
    ['ipad', 'העתקה בכתב יד (אייפד)', 'שורות קצרות ומרווחות להעתקה'],
    ['exam', 'דף סיכום למבחן', 'ממוקד, מגובה בהנמקה'],
  ];
  const modesOf = c => NOTE_MODES.filter(([k]) => c.notes && c.notes[k] && c.notes[k].length);
  function noteBody(u, m, titled = true) {
    const c = Lab.content[u.id], list = c.notes[m], label = (NOTE_MODES.find(x => x[0] === m) || [])[1];
    return h('div', { class: m === 'exam' ? 'exam-sheet' : m === 'ipad' ? 'prose ipad-sheet' : 'prose' }, titled ? h('h2', {}, `${u.title}: ${label}`) : null,
      m === 'exam' ? h('p', { class: 'note' }, 'כל שורה כאן מגובה בהנמקה. אם משהו לא ברור, חזרו לתיאוריה לפני שמשננים.') : null,
      m === 'ipad' ? h('p', { class: 'note' }, 'כתבו בכתב יד, בשורות רחבות, ולכל נוסחה צרפו שרטוט קטן. הכתיבה בעצמכם היא חלק מהלמידה.') : null,
      list.map(sec => [h('h3', {}, sec.title), blocks(sec.blocks)]));
  }
  function notesView(u, root, mode) {
    const c = Lab.content[u.id];
    if (!c || !c.notes) { root.append(h('p', { class: 'note' }, 'אין עדיין סיכום ליחידה הזו.')); return; }
    const avail = modesOf(c), m = avail.some(x => x[0] === mode) ? mode : 'deep';
    const sw = h('div', { class: 'chips noprint' }, avail.map(([k, t]) => h('a', { class: 'chip', href: `#/${u.id}/notes/${k}`, 'aria-pressed': m === k }, t)),
      h('a', { class: 'chip', href: `#/notebook/all/${m}` }, 'כל הפרקים ברצף'));
    root.append(printBar(sw), noteBody(u, m));
  }
  /* כל הפרקים ברצף, מסוג סיכום אחד, בלי הדמיות ותרגילים: מתאים לקריאה, להדפסה ולשמירה כ־PDF */
  function notebookAll(root, mode) {
    const units = Lab.units.filter(u => Lab.content[u.id] && Lab.content[u.id].notes);
    const m = NOTE_MODES.some(x => x[0] === mode) ? mode : 'deep';
    const sw = h('div', { class: 'chips noprint' }, NOTE_MODES.map(([k, t]) => h('a', { class: 'chip', href: `#/notebook/all/${k}`, 'aria-pressed': m === k }, t)), h('a', { class: 'chip', href: '#/notebook' }, 'חזרה למחברת'));
    const toc = h('nav', { class: 'toc noprint', 'aria-label': 'תוכן עניינים' }, h('b', {}, 'פרקים'), units.map(u => h('a', { href: `#/notebook/all/${m}`, onclick(e) { e.preventDefault(); const t = document.getElementById('nb-' + u.id); t && t.scrollIntoView(); } }, u.title)));
    const body = h('div', { class: 'notebook-all' }, units.filter(u => Lab.content[u.id].notes[m] && Lab.content[u.id].notes[m].length).map(u => h('section', { id: 'nb-' + u.id, class: 'nb-chapter' }, noteBody(u, m))));
    root.append(h('h1', {}, `המחברת שלי: ${(NOTE_MODES.find(x => x[0] === m) || [])[1]}`), printBar(sw), h('div', { class: 'book' }, toc, body));
  }

  /* ---------- דף נוסחאות חכם ---------- */
  function formulasView(u, root, q0) {
    const all = Object.keys(Lab.content).flatMap(id => (Lab.content[id].formulas || []).map(f => Object.assign({ unitId: id }, f)));
    const list = h('div', {});
    let compact = false;
    const input = h('input', { class: 'srch', type: 'search', placeholder: 'חיפוש לפי נוסחה, מושג או פרק', 'aria-label': 'חיפוש נוסחה', value: q0 || '' });
    const card = (f, hit) => {
      const lines = [h('div', { class: 'nm' }, f.name, ' ', h('span', { class: 'meta' }, `· ${f.chapter}`)), h('div', { html: H(Lab.eq(f.eq)) })];
      if (!compact) lines.push(h('div', { class: 'meta', html: H(`<b>משמעות:</b> ${f.meaning}<br><b>משתנים ויחידות:</b> ${f.vars}<br><b>תנאי תקפות:</b> ${f.cond}<br><b>שגיאות נפוצות ומגבלות:</b> ${f.not}<br><b>קשרים:</b> ${f.rel}<br><b>דוגמה קצרה:</b> ${f.ex}`) }),
        h('div', { class: 'noprint' }, f.link ? h('a', { href: f.link }, 'לשיעור') : null, f.sim ? [' · ', h('a', { href: f.sim }, 'להדמיה')] : null));
      return h('div', { class: 'card fcard' }, lines);
    };
    const draw = () => {
      const q = input.value.trim().toLowerCase();
      list.innerHTML = '';
      const sel = all.filter(f => !q || [f.name, f.chapter, f.meaning, f.vars, f.rel, f.tags || ''].join(' ').replace(/<[^>]+>/g, ' ').toLowerCase().includes(q));
      list.append(h('p', { class: 'note' }, `${sel.length} נוסחאות`), ...sel.map(f => card(f)));
    };
    input.oninput = draw;
    const tog = h('button', { class: 'btn', type: 'button', onclick() { compact = !compact; tog.textContent = compact ? 'תצוגה מפורטת' : 'תצוגה קצרה'; draw(); } }, 'תצוגה קצרה');
    root.append(h('h1', {}, 'דף הנוסחאות'), printBar(), h('div', { class: 'controls noprint' }, input, tog), list);
    draw();
  }

  /* ---------- חיפוש גלובלי ---------- */
  function searchIndex() {
    const out = [];
    Object.keys(Lab.content).forEach(id => {
      const u = Lab.units.find(x => x.id === id), c = Lab.content[id];
      (c.theory || []).forEach(s => out.push({ title: `${u.title} · תיאוריה · ${s.title}`, hash: `#/${id}/theory/${s.id}`, text: s.title + ' ' + plain(s.blocks) }));
      NOTE_MODES.map(x => x[0]).forEach(m => ((c.notes || {})[m] || []).forEach(s => out.push({ title: `${u.title} · מחברת · ${s.title}`, hash: `#/${id}/notes/${m}`, text: s.title + ' ' + plain(s.blocks) })));
      (c.formulas || []).forEach(f => out.push({ title: `${u.title} · נוסחה · ${f.name}`, hash: `#/formulas/${encodeURIComponent(f.name)}`, text: [f.name, f.meaning, f.tags].join(' ') }));
    });
    return out;
  }
  /* תקציר חיפוש קריא: מסיר פקודות LaTeX ומשאיר טקסט פשוט */
  function cleanTex(s) {
    const sym = { cdot: '·', theta: 'θ', Delta: 'Δ', delta: 'δ', omega: 'ω', alpha: 'α', mu: 'μ', pi: 'π', sum: 'Σ', int: '∫', sqrt: '√', to: '→', Rightarrow: '⇒', ne: '≠', approx: '≈', leq: '≤', geq: '≥', pm: '±', vec: '', varphi: 'φ', phi: 'φ', lambda: 'λ', tau: 'τ', rho: 'ρ' };
    let x = String(s).replace(/@tex /g, '');
    x = x.replace(/\^\{?\\circ\}?/g, '°').replace(/\^\{?2\}?/g, '²').replace(/\^\{?3\}?/g, '³');
    for (let k = 0; k < 3; k++) x = x.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)');
    x = x.replace(/\\(left|right|displaystyle|mathrm|mathbf|text|operatorname|boxed|quad|qquad|ldots)(?![A-Za-z]) ?/g, '').replace(/\\([A-Za-z]+)/g, (m, n) => sym[n] !== undefined ? sym[n] : '');
    return x.replace(/\\[,;! ]/g, ' ').replace(/[$\\{}^_]/g, '').replace(/\s+/g, ' ');
  }
  function searchView(root, q) {
    const term = decodeURIComponent(q || '').trim().toLowerCase();
    const input = h('input', { class: 'srch', type: 'search', value: term, 'aria-label': 'חיפוש', placeholder: 'חיפוש בתיאוריה, במחברת ובנוסחאות' });
    input.onkeydown = e => { if (e.key === 'Enter') location.hash = '#/search/' + encodeURIComponent(input.value); };
    const res = h('div', {});
    root.append(h('h1', {}, 'חיפוש'), input, res);
    if (!term) return;
    const hits = searchIndex().filter(r => r.text.toLowerCase().includes(term) || r.title.toLowerCase().includes(term));
    res.append(h('p', { class: 'note' }, `${hits.length} תוצאות`), ...hits.map(r => {
      const ct = cleanTex(r.text), i = ct.toLowerCase().indexOf(term), snip = i < 0 ? '' : '…' + ct.slice(Math.max(0, i - 40), i + 90).replace(/\s+/g, ' ') + '…';
      return h('div', { class: 'card' }, h('a', { href: r.hash }, r.title), h('p', { class: 'note' }, snip));
    }));
  }

  /* ---------- המחברת שלי: עמוד מרכזי ---------- */
  function notebookHome(root) {
    root.append(h('h1', {}, 'המחברת שלי'),
      h('p', {}, 'לכל פרק יש סיכום מעמיק (עם ההנמקות) ודף סיכום ממוקד למבחן שמתאים להדפסה או לשמירה כ־PDF. הסיכומים כתובים כחומר לימוד ולא כרשימת נוסחאות יבשה.'),
      h('div', { class: 'grid-units' }, Lab.units.filter(u => Lab.content[u.id] && Lab.content[u.id].notes).map(u => h('div', { class: 'ucard' }, h('h3', {}, u.title),
        h('div', { class: 'chips' }, modesOf(Lab.content[u.id]).map(([k, t]) => h('a', { class: 'chip', href: `#/${u.id}/notes/${k}` }, t)), h('a', { class: 'chip', href: `#/${u.id}/theory` }, 'תיאוריה'))))),
      h('h2', {}, 'כל הפרקים ברצף (בלי הדמיות ותרגילים)'), h('div', { class: 'chips' }, NOTE_MODES.map(([k, t]) => h('a', { class: 'chip', href: `#/notebook/all/${k}` }, t))),
      h('h2', {}, 'סימניות'),
      (store.get('bm', []).length ? store.get('bm', []).map(b => h('p', {}, h('a', { href: b.hash }, b.title))) : h('p', { class: 'note' }, 'אין סימניות. סמנו כוכב ליד כותרת כדי לשמור מקום. הסימניות נשמרות רק בדפדפן הזה.')),
      h('p', {}, h('a', { href: '#/formulas' }, 'דף הנוסחאות החכם')));
  }


  /* ---------- מחברת טעויות: מבוססת רק על ניסיונות אמיתיים שנרשמו בדפדפן הזה ---------- */
  const CATS = { concept: 'מושג (למשל מסלול/העתק, שוויון)', law: 'בחירת חוק או פונקציה', sign: 'סימנים וכיוונים', axis: 'בחירת צירים', decomp: 'פירוק לרכיבים', trig: 'טריגונומטריה וזוויות', algebra: 'אלגברה וחישוב', calculus: 'חדו״א', units: 'יחידות', sanity: 'חוסר בדיקת סבירות' };
  const readLog = () => { try { return JSON.parse(localStorage.getItem('physlab.log.v1') || '[]'); } catch (e) { return []; } };
  /* מפתח תרגול → בנק, שם היחידה ומסלול חזרה. תחילית: vec/kin/cal */
  const BANKS = { vec: ['vectorBank', 'vectors', 'וקטורים'], kin: ['kinBank', 'kinematics', 'קינמטיקה'], cal: ['calBank', 'calculus', 'נגזרות ואינטגרלים'], pla: ['plaBank', 'planar', 'תנועה במישור'], dyn: ['dynBank', 'dynamics', 'חוקי ניוטון ותנע'] };
  function keyTitle(key) {
    const m = /^(vec|kin|cal|pla|dyn)-([a-z0-9-]+)-L(\d)$/.exec(key || '');
    if (m) { const [bn, , un] = BANKS[m[1]], b = Lab[bn]; const t = b && b.TOPICS.find(x => x.id === m[2]); if (t) return `${un} · ${t.title} · ${b.LEVELS[+m[3]]}`; }
    return key || 'ללא שם';
  }
  function bankLink(key) {
    const m = /^(vec|kin|cal|pla|dyn)-/.exec(key || ''); if (!m) return '';
    const unitId = BANKS[m[1]][1], u = Lab.units.find(x => x.id === unitId); if (!u) return '';
    const idx = u.sections.findIndex(s => /^בנק תרגול/.test(s.title));
    return h('a', { href: `#/${unitId}/${idx >= 0 ? idx : 0}` }, 'לתרגול חוזר');
  }
  function mistakeReport(log) {
    const wrong = log.filter(e => e.wrong), solved = log.filter(e => e.solved);
    const byCat = {}, byKey = {};
    wrong.forEach(e => { byCat[e.cat || 'concept'] = (byCat[e.cat || 'concept'] || 0) + 1; byKey[e.unit] = byKey[e.unit] || { w: 0, s: 0 }; byKey[e.unit].w++; });
    solved.forEach(e => { byKey[e.unit] = byKey[e.unit] || { w: 0, s: 0 }; byKey[e.unit].s++; });
    return { wrong, solved, byCat, byKey };
  }
  function mistakesView(root) {
    const log = readLog(), rep = mistakeReport(log);
    root.append(h('h1', {}, 'מחברת הטעויות'),
      h('p', { class: 'note' }, 'המחברת מתבססת רק על ניסיונות שבוצעו בפועל בדפדפן הזה ונשמרת רק כאן. מספר פתרונות נכונים אינו הוכחה לשליטה, ומספר טעויות אינו הוכחה לחוסר שליטה: זה חומר לחשיבה ולחזרה.'),
      h('div', { class: 'controls noprint' },
        h('button', { class: 'btn', type: 'button', onclick() { exportReport(rep, log); } }, 'ייצוא דוח התקדמות (Markdown)'),
        h('button', { class: 'btn', type: 'button', onclick() { if (confirm('למחוק את כל היסטוריית הניסיונות מהדפדפן הזה?')) { localStorage.removeItem('physlab.log.v1'); location.reload(); } } }, 'מחיקת ההיסטוריה')));
    if (!log.length) { root.append(h('p', {}, 'עדיין אין ניסיונות רשומים. אחרי תרגול במעבדה יופיעו כאן הטעויות לפי סוג.')); return; }
    root.append(h('h2', {}, 'טעויות לפי סוג'), h('table', { class: 'tb' }, h('tbody', {}, Object.entries(rep.byCat).sort((a, b) => b[1] - a[1]).map(([c, n]) => h('tr', {}, h('td', {}, CATS[c] || c), h('td', {}, String(n)))))),
      h('h2', {}, 'לפי תרגיל ורמה'), h('table', { class: 'tb' }, h('thead', {}, h('tr', {}, ['נושא', 'טעויות', 'פתרונות מלאים', 'חזרה'].map(t => h('th', {}, t)))),
        h('tbody', {}, Object.entries(rep.byKey).map(([k, v]) => h('tr', {}, h('td', {}, keyTitle(k)), h('td', {}, String(v.w)), h('td', {}, String(v.s)), h('td', {}, bankLink(k)))))),
      h('h2', {}, 'היסטוריה אחרונה'), h('ul', {}, log.slice(-25).reverse().map(e => h('li', {}, `${(e.t || '').slice(0, 16).replace('T', ' ')} · ${keyTitle(e.unit)} · ${e.wrong ? 'טעות (' + (CATS[e.cat] || e.cat) + ')' : e.solved ? 'נפתר' + (e.solutionShown ? ' אחרי הצגת פתרון' : '') : 'פעולה'}`))));
  }
  function exportReport(rep, log) {
    const L = ['# דוח תרגול מהמעבדה (יוצר ביוזמת המשתמש)', '', `נוצר: ${new Date().toISOString().slice(0, 10)}`, '', '> הדוח מבוסס על ניסיונות שנרשמו בדפדפן בלבד. הוא אינו מעיד על שליטה, ואינו מעדכן את קובצי המעקב.', '', '## טעויות לפי סוג'];
    Object.entries(rep.byCat).sort((a, b) => b[1] - a[1]).forEach(([c, n]) => L.push(`- ${CATS[c] || c}: ${n}`));
    L.push('', '## לפי נושא ורמה', '| נושא | טעויות | פתרונות מלאים |', '|---|---|---|');
    Object.entries(rep.byKey).forEach(([k, v]) => L.push(`| ${keyTitle(k)} | ${v.w} | ${v.s} |`));
    L.push('', `סה״כ אירועים רשומים: ${log.length}`);
    const a = h('a', { href: URL.createObjectURL(new Blob([L.join('\n')], { type: 'text/markdown;charset=utf-8' })), download: 'physlab-report.md' });
    document.body.append(a); a.click(); a.remove();
  }

  Lab.book = { mistakesView, theoryView, notesView, notebookAll, formulasView, searchView, notebookHome, blocks };
})();
