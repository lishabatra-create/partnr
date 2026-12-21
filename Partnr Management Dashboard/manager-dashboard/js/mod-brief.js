/* Morning and Evening Briefing pop-ups (23 Nov 2026, demo states).
   One pop-up shell (the existing .modal), two content hierarchies. Opened only from the Command Centre's Prototype view bar
   ("Briefings" menu), never automatically, so navigating between pages never reopens it.
   Everything is read from existing data and opens existing flows:
   · cases = Action Centre (P.NA.items, its priority order and case drawer)
   · nudges = the existing nudge composer · day close = P.eveningSummary (mod-evening.js) · beat plans = #/beat */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc;
  const S = (P.S.brief = P.S.brief || {});
  const ic = (n, s = 15) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px" `);
  const N = (v) => P.num(Math.round(v)); const pc = (v) => P.pct(v);
  const fn = (s) => String(s.name || '').split(' ')[0];
  const working = (s) => s.att && (s.att.status === 'in' || s.att.status === 'late');
  const onDuty = (s) => s.att && !['leave', 'off'].includes(s.att.status);
  const dateL = (d) => { const x = new Date(D.now); x.setDate(x.getDate() - (d || 0)); return x.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
  const scope = () => (P.scopeLabel ? P.scopeLabel() : 'Your cluster');
  const clock = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

  /* ---------- demo controls: added to the existing Prototype view bar (mod-command.js) ---------- */
  const SCEN = [
    ['m-act', 'Morning', 'Action required'], ['m-clear', 'Morning', 'All clear'], ['m-load', 'Morning', 'Loading'], ['m-stale', 'Morning', 'Stale data'],
    ['e-pend', 'Evening', 'Pending items (today)'], ['e-done', 'Evening', 'Day complete'], ['e-yday', 'Evening', 'Yesterday evening'],
  ];
  P.briefDemo = () => { const op = P.S.pop === 'br-demo';
    const g = (grp) => `<div class="br-dg">${grp === 'Morning' ? 'Show Morning Briefing' : 'Show Evening Briefing'}</div>${SCEN.filter((x) => x[1] === grp).map(([k, , l]) => `<div class="opt" data-act="brShow" data-v="${k}"><span>${esc(l)}</span></div>`).join('')}`;
    return `<span class="br-demo" style="position:relative"><button type="button" class="btn sm" data-act="pop" data-id="${op ? '' : 'br-demo'}" aria-haspopup="true" aria-expanded="${op}">${ic('sparkle', 13)}Briefings${P.ic('down')}</button>${op ? `<div class="pop r br-dpop" data-stop="1"><div class="opts">${g('Morning')}${g('Evening')}</div></div>` : ''}</span>`; };
  P.A.brShow = (d) => {
    P.S.pop = null; P.S.drawer = null; S.v = d.v; S.loading = d.v === 'm-load';
    P.S.modal = { n: d.v[0] === 'm' ? 'brMorning' : 'brEvening', v: d.v };
    if (S.loading) setTimeout(() => { if (P.S.modal && P.S.modal.v === 'm-load') { S.loading = false; P.render(); focusX(); } }, 1400);
    focusX();
  };
  const focusX = () => setTimeout(() => { const b = typeof document !== 'undefined' && document.querySelector('.modal:has(.br) .x'); if (b) b.focus(); }, 30);
  // leave the pop-up for an existing page or flow (the pop-up closes first, so nothing stacks)
  P.A.brGo = (d) => { P.S.modal = null; if (d.href) P.go(d.href); };
  P.A.brCase = (d) => { P.S.modal = null; P.A.naOpen({ id: d.id }); };

  /* 21 Dec user: "give me somewhere minimal for these". One sun icon in the top bar (CM pages), opening a two-line menu */
  P.briefBtn = () => { const op = P.S.pop === 'brief'; const o = (n, i, t) => `<div class="opt" role="menuitem" tabindex="0" data-act="modal" data-n="${n}">${ic(i, 16)}<span>${t}</span></div>`;
    return `<span class="br-top" style="position:relative" data-stop="1"><button type="button" class="icon-btn ${op ? 'on' : ''}" data-act="pop" data-id="brief" aria-haspopup="menu" aria-expanded="${op}" aria-label="Daily briefings" title="Daily briefings">${P.ic('sun')}</button>${op ? `<div class="pop r br-tpop" role="menu"><div class="opts">${o('brMorning', 'sun', 'Morning briefing')}${o('brEvening', 'moon', 'Evening briefing')}</div></div>` : ''}</span>`; };

  /* ---------- shared pieces ---------- */
  const stat = (l, v, of, sub, tone) => `<div class="br-st"><span class="l">${l}</span><b class="num">${v}${of != null ? `<small> / ${of}</small>` : ''}</b><span class="s ${tone || ''}">${sub}</span></div>`;
  const row = (dot, t, why, btn) => `<div class="br-r${dot === 'info' ? ' nd' : ''}">${dot === 'info' ? '' : `<span class="br-dot ${dot}"></span>`}<div class="br-rx"><b><span>${t}</span></b><span>${why}</span></div><span class="br-ra">${btn || ''}</span></div>`;
  const goBtn = (l, href, cls) => `<button type="button" class="btn sm ${cls || ''}" data-act="brGo" data-href="${esc(href)}">${esc(l)}</button>`;
  const upd = (stale) => `<span class="br-upd ${stale ? 'w' : ''}"><i></i>${stale ? `Last updated 06:10 · 2 sources delayed` : `Updated ${esc(D.nowL || clock(D.nowMin))}`}</span>`;
  const shell = (title, sub, body, foot) => ({ title, sub, body: `<div class="br">${body}</div>`, foot, cls: 'br' });

  /* ================= Morning Briefing: what needs my attention today? ================= */
  P.modals.brMorning = (m) => {
    const ses = P.ses(); const v = m.v || 'm-act'; const clear = v === 'm-clear'; const stale = v === 'm-stale';
    const sub = `${esc(dateL(0))} · ${esc(scope())} · ${upd(stale)}`;
    const title = `Good morning, ${esc(fn(D.manager))}`;
    if (S.loading) return shell(title, sub, `<div class="br-sk" aria-busy="true" aria-label="Loading the briefing"><i></i><i></i><i></i><i class="w"></i><i class="w"></i></div>`, '<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Close</button>');
    // B · snapshot: four numbers, each against its own reference
    const g = P.tot(ses, 'gmv', 'today'), gt = P.tot(ses, 'tgt', 'today'); const pace = gt ? g / gt : 0;
    const duty = ses.filter(onDuty), inN = ses.filter(working).length;
    const mapped = P.sum(ses, (s) => (s.mechs || []).length), buy = P.tot(ses, 'buyers', 'mtd');
    const pub = ses.filter((s) => D.beats[s.id] && D.beats[s.id].status === 'published').length;
    const snap = `<div class="br-g">${stat("Today's GMV", P.inr(clear ? Math.max(g, gt * 1.04) : g), null, gt ? (clear || pace >= 1 ? `<span class="pos">${pc(clear ? 1.04 : pace)} of expected pace</span>` : `<span class="neg">${pc(pace)} of expected pace</span>`) : 'No target today')}
      ${stat('Checked in', N(clear ? duty.length : inN), N(duty.length), clear || inN >= duty.length ? '<span class="pos">Everyone on duty</span>' : `<span class="neg">${N(duty.length - inN)} not yet</span>`)}
      ${stat('Buying customers', N(buy), N(mapped), `${pc(buy / Math.max(1, mapped))} of mapped, this month`)}
      ${stat('Beat plans published', N(clear ? ses.length : pub), N(ses.length), clear || pub >= ses.length ? '<span class="pos">All ready</span>' : `<span class="neg">${N(ses.length - pub)} not ready</span>`)}</div>`;
    // C · what needs attention: Action Centre's own priority order, at most three
    const PR = { critical: 0, high: 1, medium: 2, low: 3 };
    const top = clear ? [] : P.NA.items().filter(P.NA.isMine).sort((a, b) => PR[a.pri] - PR[b.pri] || (b.overdue - a.overdue) || (b.ageMin || 0) - (a.ageMin || 0)).slice(0, 3);
    const total = clear ? 0 : P.NA.items().filter(P.NA.isMine).length;
    const att = top.length ? top.map((i) => row(i.pri === 'critical' ? 'crit' : i.pri === 'high' ? 'high' : '', esc(String(i.title).replace(/ · .*$/, '') + (i.title.includes(' · ') ? ' · ' + i.title.split(' · ').slice(1).join(' · ') : '')), esc(i.why || i.sub || ''), `<button type="button" class="btn sm" data-act="brCase" data-id="${esc(i.id)}">${esc(P.NA.nextL ? P.NA.nextL(i) : 'Review')}</button>`)).join('')
      : `<div class="br-ok">${ic('check', 16)}<div><b>Nothing urgent this morning</b><span>No critical or overdue cases. Use the stand-up for this week's focus.</span></div></div>`;
    // D · suggested focus: one or two, grounded in the numbers above
    const red = ses.filter((s) => s.band === 'red'); const ro = P.NA.reorders ? P.NA.reorders().unplanned : [];
    const foc = [];
    if (!clear && red.length) foc.push(row('info', `Follow up with ${N(red.length)} SEs behind pace`, 'Ask each one for today’s plan to close the gap at the stand-up.', `<button type="button" class="btn sm" data-act="brNudge" data-ses="${red.map((s) => s.id).join(',')}" data-text="${esc('You are behind pace this month. Share your plan for today: which shops and what you will pitch.')}"><span>Nudge ${N(red.length)} SEs</span></button>`));
    if (ro.length) foc.push(row('info', `Recover ${N(ro.length)} customers due to reorder`, 'Past their usual reorder gap and not in anyone’s plan yet.', goBtn('See Customers', '#/mechanics?tab=all&opp=reorder')));
    const foot = ''; // 21 Dec user: Publish Agenda and Review Priority Actions removed; the pop-up is for reading
    return shell(title, sub, `${stale ? `<div class="br-stale">${ic('alert', 14)}<span>Orders and visits have not refreshed since 06:10. Numbers may be behind.</span><button type="button" class="btn sm" data-act="dataRefresh">Refresh</button></div>` : ''}
      <section class="br-s">${snap}</section>
      <section class="br-s${top.length ? ' br-att' : ''}"><div class="br-h"><h4>What needs attention</h4>${total > 3 ? `<button type="button" class="linkbtn" data-act="brGo" data-href="#/actions?st=mine">View All</button>` : ''}</div>${att}</section>
      ${foc.length ? `<section class="br-s br-ai"><div class="br-h"><h4><span class="br-sp">${ic('sparkle', 15)}</span>Suggested focus for today</h4></div>${foc.slice(0, 2).join('')}</section>` : ''}`, foot);
  };
  P.A.brNudge = (d) => { P.S.modal = { n: 'nudge', ses: d.ses, text: d.text }; };

  /* ================= Evening Briefing: what needs closing before tomorrow? ================= */
  P.modals.brEvening = (m) => {
    const ses = P.ses(); const v = m.v || 'e-pend'; const done = v === 'e-done'; const yd = v === 'e-yday';
    const title = yd ? 'Evening briefing, yesterday' : 'Evening briefing';
    const sub = `${esc(dateL(yd ? 1 : 0))} · ${esc(scope())} · ${upd(false)}`;
    const key = yd ? 'yday' : 'today'; const E = P.eveningSummary ? P.eveningSummary(ses) : { vis: [], actioned: [], roll: [], rollHigh: [], fu: [], mfu: [], work: [] };
    // B · day-end performance
    const g = P.tot(ses, 'gmv', key), gt = yd ? P.tot(ses, 'tgt', 'yday') : P.sum(ses, (s) => s.target.gmv / Math.max(1, D.monthDays));
    const vP = yd ? P.tot(ses, 'visitsP', 'yday') : E.vis.length, vC = yd ? P.tot(ses, 'visitsC', 'yday') : E.actioned.length;
    const work = ses.filter(working); const out = done || yd ? work : work.filter((s) => s.att.out);
    const fuN = done ? 0 : E.fu.length + E.mfu.length;
    const perf = `<div class="br-g">${stat('GMV', P.inr(done ? Math.max(g, gt) : g), P.inr(gt), gt ? (done || g >= gt ? '<span class="pos">Day target met</span>' : `<span class="neg">${pc(g / gt)} of the day's target</span>`) : '')}
      ${stat('Visits done', N(done ? vP : vC), N(vP), done || vC >= vP ? '<span class="pos">All planned visits done</span>' : `<span class="neg">${N(vP - vC)} not reached</span>`)}
      ${stat('Punched out', N(out.length), N(work.length), out.length >= work.length ? '<span class="pos">Everyone</span>' : `<span class="neg">${N(work.length - out.length)} still out</span>`)}
      ${stat('Follow-ups open', N(fuN), null, fuN ? '<span class="neg">Due today or overdue</span>' : '<span class="pos">None left</span>')}</div>`;
    // C · what didn't get completed (at most three rows, largest impact first)
    const rows = [];
    if (!done && !yd) {
      const still = work.filter((s) => !s.att.out);
      if (still.length) rows.push({ w: 3, h: row('high', `${N(still.length)} SEs haven't punched out`, esc(still.slice(0, 3).map((s) => s.name).join(', ') + (still.length > 3 ? ` and ${still.length - 3} more` : '')), `<button type="button" class="btn sm" data-act="brNudge" data-ses="${still.map((s) => s.id).join(',')}" data-text="${esc('Please punch out and submit today’s end-of-day report before 20:00.')}">Remind</button>`) });
      if (E.roll.length) { const bySe = P.groupBy(E.roll, (x) => x.se); const worst = Object.entries(bySe).sort((a, b) => b[1].length - a[1].length)[0]; const se = worst && D.seById[worst[0]];
        rows.push({ w: E.rollHigh.length ? 4 : 2, h: row(E.rollHigh.length ? 'crit' : 'high', `${N(E.roll.length)} planned visits not reached${E.rollHigh.length ? `, ${N(E.rollHigh.length)} priority` : ''}`, esc(se ? `Most with ${se.name} (${worst[1].length})${worst[1][0].why ? ' · ' + worst[1][0].why : ''}` : 'Across the team'), goBtn('Open Beat Plans', se ? P.L.beat(se.id) : '#/beat')) }); }
      if (fuN) { const f = E.fu[0] || null; const fse = f && D.seById[f.se];
        rows.push({ w: 2, h: row('high', `${N(fuN)} customer follow-ups still open`, esc(fse ? `e.g. ${fse.name}: ${String(f.title).slice(0, 60)}` : 'Promised by SEs for today or earlier'), goBtn('Review', '#/actions?at=sales')) }); }
      const iss = P.NA.items().filter((i) => P.NA.isMine(i) && ['stuck', 'complaint', 'cancel', 'issue', 'war'].includes(i.k));
      if (iss.length) rows.push({ w: 3, h: row('crit', `${N(iss.length)} order or customer issues still open`, esc(iss.slice(0, 2).map((i) => String(i.title).split(' · ')[0]).join(', ')), goBtn('Review', '#/actions?at=issues')) });
    }
    if (yd && !done) { // yesterday: what was left open then, from the day's own numbers
      if (vP > vC) rows.push({ w: 3, h: row('high', `${N(vP - vC)} planned visits not reached`, 'Moved into today’s AI Beat Plan automatically.', goBtn('Open Beat Plans', '#/beat')) });
      if (fuN) rows.push({ w: 2, h: row('high', `${N(fuN)} customer follow-ups still open`, 'Promised by SEs and not closed yet.', goBtn('Review', '#/actions?at=sales')) });
    }
    const nc = rows.sort((a, b) => b.w - a.w).slice(0, 3).map((x) => x.h).join('') || `<div class="br-ok">${ic('check', 16)}<div><b>${yd ? 'Yesterday closed cleanly' : 'Nothing left open today'}</b><span>Every SE punched out and planned visits were covered.</span></div></div>`;
    // D · carry forward: what the system rolls over vs what needs the CM
    const mine = done ? 0 : P.NA.items().filter(P.NA.isMine).length;
    const opp = done ? 0 : P.NA.items().filter((i) => P.NA.isMine(i) && ['reorder', 'intent', 'firstord', 'hvrisk', 'lapse'].includes(i.k)).length;
    const auto = done ? 0 : yd ? Math.max(0, vP - vC) : E.roll.length; const tasks = done ? 0 : E.fu.length;
    const cf = `<div class="br-cf"><div><span class="br-cft">${ic('refresh', 13)}Rolls over automatically</span><ul><li><b class="num">${N(auto)}</b> unreached visits go into ${yd ? 'today' : 'tomorrow'}'s AI Beat Plan</li><li><b class="num">${N(tasks)}</b> open tasks move to tomorrow with the same SE</li></ul></div>
      <div><span class="br-cft">${ic('flag', 13)}Needs your decision</span><ul><li><b class="num">${N(mine)}</b> cases waiting on you in the Action Centre</li><li><b class="num">${N(opp)}</b> customer opportunities still unassigned</li></ul></div></div>`;
    const foot = ''; // 21 Dec user: same as the morning briefing, no buttons at the foot
    return shell(title, sub, `<section class="br-s">${perf}</section>
      <section class="br-s${rows.length ? ' br-att' : ''}"><div class="br-h"><h4>${yd ? 'What was left open' : 'What didn’t get completed'}</h4></div>${nc}</section>
      <section class="br-s"><div class="br-h"><h4>Carry forward to tomorrow</h4></div>${cf}</section>`, foot);
  };
})();
