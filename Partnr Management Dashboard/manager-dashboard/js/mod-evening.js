/* Item 9 — Evening close-out. The standalone Evening review page and its sidebar item are retired:
   its logic now feeds the Command Centre's Daily briefing (Evening view) through P.eveningSummary.
   `#/evening` is kept as a redirect to `#/command?brief=evening` (see P.legacy in mod-command.js).
   Yesterday's per-SE figures and EOD flags come from P.loop (mod-command.js), seeded per SE. */
(function () {
  'use strict';
  const P = window.P, D = P.D;
  const L = P.loop;
  D.evening = D.evening || { done: false, at: null, rolled: false, notes: '' };

  // How today closes, what rolls over, what is still missing. Everything follows the SE list passed in (current filters).
  P.eveningSummary = (ses) => {
    const ids = new Set(ses.map((s) => s.id));
    const vis = ses.flatMap((s) => D.beats[s.id].visits.map((v) => Object.assign({ se: s.id }, v)));
    const actioned = vis.filter((v) => v.status === 'done' || v.status === 'inprogress');
    const roll = vis.filter((v) => (v.status === 'planned' || v.status === 'missed' || v.status === 'skipped') && !v.rolled);
    const fu = D.tasks.filter((t) => ids.has(t.se) && t.status !== 'Done' && (t.due === 'Today' || t.due === 'Overdue'));
    const mfu = D.mechanics.filter((m) => m.se && ids.has(m.se) && m.followUp && /Today|Overdue/.test(m.followUp.due));
    const work = ses.filter((s) => s.att.status === 'in' || s.att.status === 'late');
    // EOD reports: sample flags (seeded per SE in P.loop) until the SE app sends real submissions
    const noEod = work.filter((s) => !L.yday(s).eod);
    return { vis, actioned, roll, rollHigh: roll.filter((v) => v.prio === 'High'), fu, mfu, work, noEod, rolled: D.evening.rolled };
  };

  P.A.evRoll = () => {
    let n = 0; P.ses().forEach((s) => { const b = D.beats[s.id]; let k = 0; b.visits.forEach((v) => { if ((v.status === 'planned' || v.status === 'missed' || v.status === 'skipped') && !v.rolled) { v.rolled = true; n++; k++; } }); if (k) b.history.push({ v: b.version, at: P.clock(), by: D.manager.name, note: k + ' unactioned visits rolled to tomorrow' }); });
    if (!n) { P.toast('Nothing left to roll over in this scope', { err: 1 }); return; }
    D.evening.rolled = true; P.log('Rolled ' + n + ' unactioned visits to tomorrow'); P.toast(n + ' visits rolled over to tomorrow’s plans');
  };
  P.A.evDone = () => { D.evening.done = true; D.evening.at = P.clock(); P.log('Evening review done'); P.toast('Evening review marked done'); };
  P.A.evUndo = () => { D.evening.done = false; D.evening.at = null; };
})();
