/* מסך יחידות וניווט. מוסיפים יחידה חדשה בעזרת Lab.register בקובץ יחידה והוספת script ל־index.html. */
(function () {
  'use strict';
  const { h } = Lab;
  const app = document.getElementById('app'), crumbs = document.getElementById('crumbs');

  /* 13 יחידות הסילבוס (תשפ״ו). has מסמן יחידה שיש לה מודול במעבדה */
  const SYLLABUS = [
    'מבוא, SI, ממדים ותחילת קינמטיקה', 'מהירות רגעית, נגזרות, אינטגרלים ווקטורים', 'תנועה במישור, בליסטית ומעגלית',
    'חוקי ניוטון, מתקף ותנע קווי', 'כוחות מגע, הוק, חיכוך וגרר', 'עבודה ואנרגיה קינטית', 'אנרגיה פוטנציאלית וכבידה',
    'שימור אנרגיה מכנית', 'מערכות חלקיקים, מרכז מסה והתנגשויות', 'גוף קשיח, מומנט כוח, מומנט התמד ותנע זוויתי',
    'חוקי שימור וגלגול ללא החלקה', 'שיווי משקל סטטי, אלסטיות ופיתול', 'תנודות פשוטות, מרוסנות ומאולצות ותהודה',
  ];

  function home() {
    crumbs.textContent = '';
    const all = Lab.units;
    const covered = new Set(all.flatMap(u => u.syllabus));
    app.innerHTML = '';
    const last = Lab.store.get('last', null);
    app.append(
      h('h1', {}, 'מעבדת פיזיקה 1'),
      last && last.hash && last.hash !== '#/' ? h('div', { class: 'resume' }, 'המשך מהמקום האחרון בדפדפן הזה: ', h('a', { href: last.hash, onclick() { setTimeout(() => window.scrollTo(0, last.y || 0), 60); } }, last.title || last.hash)) : null,
      h('p', {}, 'בכל מודול: שאלה שמראה למה צריך את הרעיון, ניבוי או ניסיון, הדמיה לשחק בה, רמזים מדורגים ופתרון מלא לפי בקשה. אחרי כל דוגמה יש תרגיל דומה עם נתונים אחרים.'),
      h('div', { class: 'grid-units' }, all.map((u, i) => h('a', { class: 'ucard', href: `#/${u.id}` },
        h('div', { class: 'tag' }, `מודול ${i + 1} · יחידת סילבוס ${u.syllabus.join(', ')}`), h('h3', {}, u.title), h('p', { class: 'note' }, u.blurb),
        h('ul', { class: 'note' }, u.practice.map(p => h('li', {}, p)))))),
      h('h2', {}, 'מפת הקורס (13 יחידות הסילבוס)'),
      h('p', { class: 'note' }, 'מסומנות יחידות שיש להן מודול. השאר יתווספו בהמשך לפי תוכנית הקורס. קיום מודול אינו אומר שהחומר נלמד או נשלט.'),
      h('div', { class: 'sylrow' }, SYLLABUS.map((n, i) => h('div', { class: covered.has(i + 1) ? 'has' : '' }, `${i + 1}. ${n}`))),
      Lab.testMode ? null : h('div', { class: 'card' }, h('h3', {}, 'יומן ניסיונות'),
        h('p', { class: 'note' }, 'היומן נשמר רק בדפדפן הזה ואינו נשלח לשום מקום. אפשר לייצא אותו לקובץ.'),
        h('button', { class: 'btn', type: 'button', onclick: exportLog }, 'ייצוא יומן (JSON)')));
  }
  function exportLog() {
    const data = localStorage.getItem('physlab.log.v1') || '[]';
    const a = h('a', { href: URL.createObjectURL(new Blob([data], { type: 'application/json' })), download: 'physlab-log.json' });
    document.body.append(a); a.click(); a.remove();
  }

  function unitView(u, mode, arg) {
    crumbs.textContent = u.title;
    app.innerHTML = '';
    const has = !!Lab.content[u.id];
    const labIdx = /^\d+$/.test(mode) ? parseInt(mode, 10) : null;
    const cur = labIdx !== null || mode === 'lab' ? 'lab' : mode;
    const mk = (id, t, href) => h('a', { href, 'aria-current': cur === id ? 'page' : null }, t);
    const modes = h('nav', { class: 'modes', 'aria-label': 'מצבי לימוד' },
      has ? mk('theory', 'תיאוריה', `#/${u.id}/theory`) : null, mk('lab', 'מעבדה ותרגול', `#/${u.id}/0`),
      has ? [mk('notes', 'המחברת', `#/${u.id}/notes/deep`), mk('formulas', 'נוסחאות', `#/${u.id}/formulas`)] : null);
    app.append(h('h1', {}, u.title), modes);
    const body = h('div', { id: 'sec' });
    if (cur === 'lab') {
      const sec = Math.min(Math.max(labIdx || 0, 0), u.sections.length - 1);
      app.append(h('p', { class: 'note' }, u.blurb), h('div', { class: 'tabs', role: 'tablist' }, u.sections.map((s, i) => h('button', { type: 'button', 'aria-current': i === sec ? 'step' : null, onclick() { location.hash = `#/${u.id}/${i}`; } }, `${i + 1}. ${s.title}`))), body);
      const scn = u.sections[sec];
      if (scn.lab) body.append(Lab.labShell(r => scn.render(r), typeof scn.lab === 'string' ? Lab.simQuiz[scn.lab] : scn.lab)); else scn.render(body);
      app.append(h('div', { class: 'controls' },
        sec > 0 ? h('button', { class: 'btn', type: 'button', onclick() { location.hash = `#/${u.id}/${sec - 1}`; } }, 'השלב הקודם') : null,
        sec < u.sections.length - 1 ? h('button', { class: 'btn primary', type: 'button', onclick() { location.hash = `#/${u.id}/${sec + 1}`; } }, 'לשלב הבא') : h('a', { class: 'btn', href: '#/' }, 'חזרה למסך היחידות')));
      Lab.trackPosition(`${u.title}: ${u.sections[sec].title}`);
    } else {
      app.append(body);
      if (cur === 'theory') { Lab.book.theoryView(u, body); Lab.trackPosition(u.title + ': תיאוריה'); if (arg) setTimeout(() => { const el = document.getElementById('t-' + arg); if (el) el.scrollIntoView(); }, 0); }
      else if (cur === 'notes') { Lab.book.notesView(u, body, arg); Lab.trackPosition(u.title + ': מחברת'); }
      else if (cur === 'formulas') Lab.book.formulasView(u, body);
    }
  }

  function route() {
    const [, id, a, b] = location.hash.split('/');
    window.scrollTo(0, 0);
    if (id === 'notebook') { crumbs.textContent = 'המחברת שלי'; app.innerHTML = ''; return a === 'all' ? Lab.book.notebookAll(app, b) : Lab.book.notebookHome(app); }
    if (id === 'formulas') { crumbs.textContent = 'נוסחאות'; app.innerHTML = ''; return Lab.book.formulasView(null, app, decodeURIComponent(a || '')); }
    if (id === 'mistakes') { crumbs.textContent = 'מחברת הטעויות'; app.innerHTML = ''; return Lab.book.mistakesView(app); }
    if (id === 'search') { crumbs.textContent = 'חיפוש'; app.innerHTML = ''; return Lab.book.searchView(app, a); }
    const u = Lab.units.find(x => x.id === id);
    if (!u) return home();
    unitView(u, a || '0', b);
  }
  window.addEventListener('hashchange', route);
  let wide = window.innerWidth > 860;
  window.addEventListener('resize', () => { const w = window.innerWidth > 860; if (w !== wide) { wide = w; route(); } });

  let fs = parseInt(localStorage.getItem('physlab.fs') || '19', 10);
  const setFs = v => { fs = Math.max(15, Math.min(26, v)); document.documentElement.style.setProperty('--fs', fs + 'px'); try { localStorage.setItem('physlab.fs', fs); } catch (e) { /* ignore */ } };
  document.getElementById('fontUp').onclick = () => setFs(fs + 2);
  document.getElementById('fontDown').onclick = () => setFs(fs - 2);
  const applyTheme = t => document.documentElement.setAttribute('data-theme', t);
  let theme = Lab.store.get('theme', matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  applyTheme(theme);
  document.getElementById('themeBtn').onclick = () => { theme = theme === 'light' ? 'dark' : 'light'; applyTheme(theme); Lab.store.set('theme', theme); };
  const gs = document.getElementById('gsearch');
  gs.onkeydown = e => { if (e.key === 'Enter' && gs.value.trim()) location.hash = '#/search/' + encodeURIComponent(gs.value.trim()); };
  if (!Lab.testMode) setFs(fs);
  route();
})();
