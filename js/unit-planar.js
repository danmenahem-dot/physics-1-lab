/* יחידה 3: תנועה במישור (וקטורים r, v, a, בליסטיקה, תנועה מעגלית, תנועה יחסית). ההדמיות ב־sims-planar.js, התוכן ב־content-planar.js, הבנק ב־practice-planar.js. */
(function () {
  'use strict';
  const sim = name => root => root.append(Lab.sims[name]());
  Lab.register({
    id: 'planar', title: 'תנועה במישור: בליסטיקה, מעגלית ויחסית', syllabus: [3],
    blurb: 'משגרים קליע וחוקרים טווח, גובה וזווית פגיעה; קוראים תאוצה רדיאלית ומשיקית בתנועה מעגלית; וחוצים נהר מנקודות מבט של הגדה ושל המים.',
    practice: ['מעבדה בליסטית עם יעד ושאלות הפוכות (איזו זווית? איזו מהירות?)', 'תנועה מעגלית: מהירות, תאוצה רדיאלית ומשיקית', 'תנועה יחסית ומעבר בין מערכות ייחוס'],
    sections: [{ title: 'מעבדה בליסטית', render: sim('ballistic'), lab: 'ballistic' }, { title: 'תנועה מעגלית', render: sim('circular'), lab: 'circular' }, { title: 'תנועה יחסית: נהר', render: sim('river'), lab: 'river' }],
  });
})();
