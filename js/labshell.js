/* מעטפת מעבדה: שתי לשוניות נפרדות.
   "למידה וחקירה חופשית" (ברירת מחדל): ההדמיה כפי שהיא, בלי שאלות ניבוי כתנאי להפעלה, ובלי רישום ניסיונות.
   "בחן את עצמך": בעיות מהבנק (אותו מנוע חישוב) עם רמות, רמזים, פתרון ורישום במחברת הטעויות.
   כל לשונית נבנית בנפרד ושומרת מצב משלה, כך ששינוי פרמטרים באחת אינו משבש את השנייה. */
(function () {
  'use strict';
  const { h } = Lab;
  const PREFIX = { dynBank: 'dyn', kinBank: 'kin', plaBank: 'pla', vectorBank: 'vec', calBank: 'cal' };
  /* הדמיה → בנק תרגול ונושאים מועדפים (בלי topics = כל הנושאים בבנק) */
  Lab.simQuiz = {
    fbd: { bank: 'dynBank', topics: ['concept', 'angle'] }, pulley: { bank: 'dynBank', topics: ['pulley', 'blocks'] },
    elevator: { bank: 'dynBank', topics: ['elev'] }, impulse: { bank: 'dynBank', topics: ['imp'] },
    kinGeneral: { bank: 'kinBank' }, vertical: { bank: 'kinBank' }, meet: { bank: 'kinBank' },
    ballistic: { bank: 'plaBank' }, circular: { bank: 'plaBank' }, river: { bank: 'plaBank' },
    pathDisp: { bank: 'vectorBank' }, addVis: { bank: 'vectorBank' }, compSim: { bank: 'vectorBank' }, quadCalc: { bank: 'vectorBank' }, rotAxes: { bank: 'vectorBank' }, dotCross: { bank: 'vectorBank' },
    diffChain: { bank: 'calBank' }, accum: { bank: 'calBank' }, riemann: { bank: 'calBank' }, intChain: { bank: 'calBank' }, secX: { bank: 'calBank' }, secV: { bank: 'calBank' }, areaSigned: { bank: 'calBank' },
  };

  function quizPane(spec) {
    const B = Lab[spec.bank], pre = PREFIX[spec.bank], root = h('div', { class: 'quiz-pane' });
    if (!B) { root.append(h('p', { class: 'note' }, 'בנק התרגול של הנושא הזה עדיין אינו זמין.')); return root; }
    const topics = B.TOPICS.filter(t => !spec.topics || spec.topics.includes(t.id));
    const list = topics.length ? topics : B.TOPICS;
    let topic = 0, level = 0;
    const holder = h('div', {});
    const tChips = list.map((t, i) => h('button', { class: 'chip', type: 'button', onclick() { topic = i; mount(); } }, t.title));
    const lChips = B.LEVELS.map((t, i) => h('button', { class: 'chip', type: 'button', onclick() { level = i; mount(); } }, t));
    function mount() {
      tChips.forEach((c, i) => c.setAttribute('aria-pressed', String(i === topic)));
      lChips.forEach((c, i) => c.setAttribute('aria-pressed', String(i === level)));
      holder.innerHTML = '';
      const T = list[topic], lv = level;
      Lab.Practice(holder, { key: `${pre}-${T.id}-L${lv}`, title: `${T.title} · רמה ${B.LEVELS[lv]}`, start: 0, gen: i => Object.assign(T.gen(lv, i), { cat: T.cat }) });
    }
    root.append(
      h('p', { class: 'note' }, 'כאן הנתונים והתשובות מוסתרים עד שתנסו. הנתונים בלשונית הלמידה אינם משפיעים על התרגיל, ופעילות שם אינה נרשמת כניסיון. ניסיונות כאן נשמרים במחברת הטעויות.'),
      h('p', { class: 'note' }, 'רמה:'), h('div', { class: 'chips' }, lChips),
      ...(list.length > 1 ? [h('p', { class: 'note' }, 'נושא:'), h('div', { class: 'chips' }, tChips)] : []),
      holder);
    mount();
    return root;
  }

  /* buildLearn(root): ממלא את צומת הלמידה. quizSpec: {bank, topics?} או null (אין תרגול מקושר) */
  Lab.labShell = function (buildLearn, quizSpec) {
    const learnBox = h('div', { class: 'lab-learn', role: 'tabpanel' }), quizBox = h('div', { class: 'lab-quiz', role: 'tabpanel', hidden: true });
    const prev = Lab._learn; Lab._learn = true;
    try { buildLearn(learnBox); } finally { Lab._learn = prev; }
    let quizBuilt = false;
    const tabL = h('button', { type: 'button', role: 'tab', onclick() { show('learn'); } }, 'למידה וחקירה חופשית');
    const tabQ = h('button', { type: 'button', role: 'tab', onclick() { show('quiz'); } }, 'בחן את עצמך');
    function show(m) {
      if (m === 'quiz' && !quizBuilt) { quizBuilt = true; quizBox.append(quizSpec ? quizPane(quizSpec) : h('p', { class: 'note' }, 'עדיין אין תרגול מקושר להדמיה הזו.')); }
      learnBox.hidden = m !== 'learn'; quizBox.hidden = m !== 'quiz';
      tabL.setAttribute('aria-selected', String(m === 'learn')); tabQ.setAttribute('aria-selected', String(m === 'quiz'));
      if (m === 'learn') { tabL.setAttribute('aria-current', 'step'); tabQ.removeAttribute('aria-current'); } else { tabQ.setAttribute('aria-current', 'step'); tabL.removeAttribute('aria-current'); }
    }
    const el = h('div', { class: 'labshell' }, h('div', { class: 'tabs lab-tabs noprint', role: 'tablist', 'aria-label': 'מצב המעבדה' }, tabL, tabQ), learnBox, quizBox);
    show('learn');
    return el;
  };
})();
