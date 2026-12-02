/* יחידה 4: חוקי ניוטון (גוף חופשי, גלגלות, מעלית, תנע ודחף). ההדמיות ב־sims-dynamics.js, התוכן ב־content-dynamics.js, הבנק ב־practice-dynamics.js. */
(function () {
  'use strict';
  const sim = name => root => root.append(Lab.sims[name]());
  Lab.register({
    id: 'dynamics', title: 'חוקי ניוטון ותנע', syllabus: [4],
    blurb: 'בוחרים גוף נחקר, מזהים כוחות ובונים תרשים גוף חופשי; כותבים משוואה לכל ציר ופותרים מערכת; חוקרים גלגלות, מעלית ומשקל מדומה; ועוברים מכוח לדחף ותנע.',
    practice: ['בונה תרשים גוף חופשי עם משוב על כל כוח מיותר או חסר', 'גלגלות: אטווד ועגלה על שולחן, עם מערכת המשוואות', 'מעלית: כוח נורמלי ומשקל מדומה', 'דחף ותנע: שטח מתחת לגרף כוח־זמן'],
    sections: [{ title: 'בונה תרשים גוף חופשי', render: sim('fbd'), lab: 'fbd' }, { title: 'גלגלות', render: sim('pulley'), lab: 'pulley' }, { title: 'מעלית', render: sim('elevator'), lab: 'elevator' }, { title: 'דחף ותנע', render: sim('impulse'), lab: 'impulse' }],
  });
})();
