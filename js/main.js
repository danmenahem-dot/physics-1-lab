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
    app.append(
      h('h1', {}, 'מעבדת פיזיקה 1'),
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

  function unitView(u, sec) {
    crumbs.textContent = u.title;
    app.innerHTML = '';
    const body = h('div', { id: 'sec' });
    const tabs = h('div', { class: 'tabs', role: 'tablist' }, u.sections.map((s, i) => h('button', { type: 'button', 'aria-current': i === sec ? 'step' : null, onclick() { location.hash = `#/${u.id}/${i}`; } }, `${i + 1}. ${s.title}`)));
    app.append(h('h1', {}, u.title), h('p', { class: 'note' }, u.blurb), tabs, body);
    u.sections[sec].render(body);
    const nav = h('div', { class: 'controls' },
      sec > 0 ? h('button', { class: 'btn', type: 'button', onclick() { location.hash = `#/${u.id}/${sec - 1}`; } }, 'השלב הקודם') : null,
      sec < u.sections.length - 1 ? h('button', { class: 'btn primary', type: 'button', onclick() { location.hash = `#/${u.id}/${sec + 1}`; } }, 'לשלב הבא') : h('a', { class: 'btn', href: '#/' }, 'חזרה למסך היחידות'));
    app.append(nav);
  }

  function route() {
    const [, id, sec] = location.hash.split('/');
    const u = Lab.units.find(x => x.id === id);
    window.scrollTo(0, 0);
    if (!u) return home();
    unitView(u, Math.min(Math.max(parseInt(sec || '0', 10) || 0, 0), u.sections.length - 1));
  }
  window.addEventListener('hashchange', route);
  let wide = window.innerWidth > 860;
  window.addEventListener('resize', () => { const w = window.innerWidth > 860; if (w !== wide) { wide = w; route(); } });

  let fs = parseInt(localStorage.getItem('physlab.fs') || '19', 10);
  const setFs = v => { fs = Math.max(15, Math.min(26, v)); document.documentElement.style.setProperty('--fs', fs + 'px'); try { localStorage.setItem('physlab.fs', fs); } catch (e) { /* ignore */ } };
  document.getElementById('fontUp').onclick = () => setFs(fs + 2);
  document.getElementById('fontDown').onclick = () => setFs(fs - 2);
  if (!Lab.testMode) setFs(fs);
  route();
})();
