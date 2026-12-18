/* Nudges & Follow-ups (#/nudges) — the full record of what the Manager asked SEs to do and whether it happened.
   Reuses existing data and views only: D.nudges (sent nudges + acknowledgement status), D.tasks (follow-up tasks),
   the nudge log and contact log views from Needs attention (P.acViews), and P.sendNudge / the nudge modal.
   Needs attention keeps only escalated nudge issues (unacknowledged high-priority nudges) that need the Manager. */
(function () {
  const P = window.P, D = window.PD; if (!P) return;
  const esc = P.esc;
  const inScope = (se) => !se || !D.seById[se] || P.geoOK(D.seById[se]);
  const ACK = ['Acknowledged', 'Completed'];
  const hsh = (s) => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  // 17 Nov audit: only nudges that asked for acknowledgement count towards Acknowledged % / Awaiting / Overdue.
  // Seeded nudges carry no flag, so one is derived deterministically (broadcasts and call logs never ask).
  const askAck = (n) => (n.ack != null ? !!n.ack : n.source !== 'Broadcast' && n.source !== 'Call' && hsh(n.id) % 4 !== 0);
  const ACK_DUE = { High: 60, Medium: 240, Low: 1440 }; // minutes the SE has to acknowledge
  const scheduled = (n) => !!n.schedule && n.sentAgo <= 0; // scheduled, not yet sent
  const acked = (n) => ACK.includes(n.status);
  const awaiting = (n) => askAck(n) && !acked(n) && !scheduled(n);
  const overdueN = (n) => awaiting(n) && n.sentAgo > (ACK_DUE[n.pri] || 240); // any priority, past its acknowledgement window
  // Seeded "acted on" time for completed nudges (deterministic from the id); new nudges have none until completed
  const actedMin = (n) => (n.actedMin != null ? n.actedMin : n.status === 'Completed' ? 20 + (hsh(n.id + 'a') % 36) * 60 : null);
  // Period window on sentAgo (minutes before the snapshot)
  const winOf = (p) => { const nm = D.nowMin, d = D.now; const dow = (d.getDay() + 6) % 7;
    return p === 'today' ? [0, nm] : p === 'yday' ? [nm, nm + 1440] : p === 'l7' ? [0, 7 * 1440] : p === 'week' ? [0, dow * 1440 + nm] : p === 'mtd' ? [0, (d.getDate() - 1) * 1440 + nm] : [0, Infinity]; };
  const inPer = (n) => { const [a, b] = winOf(P.S.f.period); return n.sentAgo >= a && n.sentAgo <= b; };
  const nsAll = () => D.nudges.filter((n) => inScope(n.se));
  const ns = () => nsAll().filter(inPer);
  // One commitment store: Manager follow-up tasks (D.tasks) + call next-steps agreed with SEs (D.cmTasks, see Communications)
  const cs = () => (P.commitments ? P.commitments() : []).filter((t) => inScope(t.se));
  const ago = (min) => (min < 60 ? min + ' min ago' : min < 1440 ? Math.round(min / 60) + ' h ago' : Math.round(min / 1440) + ' d ago');
  // SEs a nudge reached (broadcasts sent here store their list; seeded broadcasts map deterministically onto in-scope SEs)
  const reachOf = (n) => { if (n.se) return [n.se]; if (n.ses) return n.ses; const all = P.ses().map((s) => s.id).sort(); if (!all.length) return []; const k = Math.min(n.count || 0, all.length), o = hsh(n.id) % all.length; return Array.from({ length: k }, (_, i) => all[(o + i) % all.length]); };

  // Sidebar badge = exactly what the overview lists show: overdue items (nudges not acknowledged in time + overdue commitments)
  P.navNudges = () => nsAll().filter(overdueN).length + cs().filter((t) => t.overdue).length;
  P.nudgeAskAck = askAck; P.nudgeOverdue = overdueN;
  P.L.nudges = (tab) => '#/nudges' + (tab ? '?tab=' + tab : '');

  const TABS = [['overview', 'Overview'], ['history', 'Nudge history'], ['followups', 'Follow-ups']]; // Calls & messages live in Communications
  P.route('nudges', {
    title: 'Nudges & Follow-ups',
    hdr2: true, periodSeg: true, filters: ['cluster', 'city', 'store'],
    actions: () => `<button class="btn primary" data-act="modal" data-n="nudge">${P.ic('send')}Send nudge</button>`, // Products to pitch is a focus-day lever (bxPushOpen stays defined)
    render: (R) => {
      const tab = TABS.some(([k]) => k === R.q.tab) ? R.q.tab : 'overview';
      const tabs = P.tabs(TABS.map(([id, l]) => ({ id, l, c: id === 'followups' ? P.num(cs().filter((t) => t.open).length) : id === 'history' ? P.num(ns().length) : '' })), tab, (id) => P.L.nudges(id === 'overview' ? '' : id));
      let body;
      if (tab === 'history') { const keep = D.nudges; D.nudges = keep.filter(inPer); try { body = P.acViews ? P.acViews.nudges() : ''; } finally { D.nudges = keep; } }
      else body = tab === 'followups' ? followups(R) : overview();
      return `<div class="nf">${tabs}<div class="nf-body">${body}</div></div>`;
    },
  });

  function overview() {
    const N = ns(), C = cs();
    const ask = N.filter((n) => askAck(n) && !scheduled(n)), ack = ask.filter(acked).length;
    const elig = N.filter((n) => n.sentAgo >= 1440 || n.status === 'Completed'), fast = elig.filter((n) => actedMin(n) != null && actedMin(n) <= 1440 && n.sentAgo >= actedMin(n)).length;
    const odN = N.filter(overdueN), odC = C.filter((t) => t.overdue);
    const reached = new Set(N.filter((n) => !scheduled(n)).flatMap(reachOf)).size;
    /* 18 Nov user: KPI cards kept as before the audit; numbers now use the same rules as the lists, tabs and sidebar badge.
       Nudge KPIs follow the period; follow-ups are current state (not period-bound), same as the Follow-ups tab and badge. */
    const wait = N.filter(awaiting).length, done = N.filter((n) => n.status === 'Completed').length;
    const tOpen = C.filter((t) => t.open).length, tDone = C.filter((t) => t.done).length;
    const kpis = `<div class="nf-kpis">
      ${P.kpi({ l: 'Nudges sent', icon: 'send', v: P.num(N.length), sub: `${P.num(N.filter((n) => n.source === 'Broadcast').length)} broadcasts`, href: P.L.nudges('history') })}
      ${P.kpi({ l: 'Acknowledged', icon: 'eye', v: P.num(ack), sub: `${P.pct(ack / Math.max(1, ask.length))} of nudges that asked · ${P.num(done)} completed`, href: P.L.nudges('history') })}
      ${P.kpi({ l: 'Awaiting response', icon: 'clock', v: P.num(wait), d: odN.length ? `<span class="delta dn">${P.num(odN.length)} overdue</span>` : '', sub: 'not yet acknowledged', href: P.L.nudges('history') })}
      ${P.kpi({ l: 'Open follow-ups', icon: 'list', v: P.num(tOpen), d: odC.length ? `<span class="delta dn">${P.num(odC.length)} overdue</span>` : '', sub: `${P.num(tDone)} done`, href: P.L.nudges('followups') })}
    </div>`;
    const rowN = (n) => `<div class="li"><span class="sev ${n.pri === 'High' ? 'critical' : 'warning'}"></span><div class="lm"><div class="lt"><b>${esc(n.text)}</b></div><div class="ls">${n.se ? P.who(n.se) : esc(n.audience)} · sent ${ago(n.sentAgo)}</div></div><button class="btn sm" data-act="modal" data-n="nudge" data-ses="${esc(n.se || '')}" data-text="${esc('Reminder: ' + n.text)}">Resend</button></div>`;
    const rowT = (t) => `<div class="li"><span class="sev critical"></span><div class="lm"><div class="lt"><b>${esc(t.title)}</b></div><div class="ls">${P.who(t.se)} · due ${esc(t.due)}</div></div><button class="btn sm" data-act="nudge" data-se="${esc(t.se)}" data-text="${esc('Follow-up overdue: ' + t.title)}">Nudge</button></div>`;
    const c1 = P.card({ cls: 'nf-ex', t: 'Not acknowledged in time', acts: `<a class="btn sm ghost" href="${P.L.nudges('history')}">View all</a>`,
      body: odN.length ? `<div class="list">${odN.slice(0, 6).map(rowN).join('')}</div>` : P.empty('No overdue responses', 'Every nudge that asked for acknowledgement got one in time.', 'send') });
    const c2 = P.card({ cls: 'nf-ex', t: 'Overdue commitments', acts: `<a class="btn sm ghost" href="${P.L.nudges('followups')}&st=overdue">View all</a>`,
      body: odC.length ? `<div class="list">${odC.slice(0, 6).map(rowT).join('')}</div>` : P.empty('No overdue follow-ups', 'All follow-ups are on time.', 'list') });
    const note = `<div class="note">${P.ic('alert')} Escalated nudges that need your decision appear in <a href="#/actions?tab=spocs&kind=nudgeesc">Needs attention</a>.</div>`;
    return kpis + `<div class="nf-two">${c1}${c2}</div>` + note;
  }

  function followups(R) {
    const T = cs(); const st = R.q.st || 'open';
    const rows = T.filter((t) => (st === 'all' ? true : st === 'overdue' ? t.overdue : st === 'done' ? t.done : t.open));
    const pills = P.pills([['open', 'Open · ' + P.num(T.filter((t) => t.open).length)], ['overdue', 'Overdue · ' + P.num(T.filter((t) => t.overdue).length)], ['done', 'Done · ' + P.num(T.filter((t) => t.done).length)], ['all', 'All']], st, (id) => P.L.nudges('followups') + '&st=' + id);
    const cols = [
      { k: 'title', l: 'Follow-up', v: (t) => t.title, r: (t) => `<b>${esc(t.title)}</b>`, cls: 'wrap' },
      { k: 'src', l: 'Source', v: (t) => t.srcL, r: (t) => esc(t.srcL) },
      { k: 'se', l: 'SE', v: (t) => (D.seById[t.se] || {}).name || '', r: (t) => P.who(t.se) },
      { k: 'due', l: 'Due', v: (t) => t.due, r: (t) => `<span class="${t.overdue ? 'neg b' : ''}">${esc(t.due)}</span>` },
      { k: 'status', l: 'Status', v: (t) => t.status, r: (t) => P.badge(t.overdue ? 'Overdue' : t.status, t.done ? 'pos' : t.overdue ? 'neg' : t.status === 'In progress' ? 'info' : 'out', 1) },
      { k: 'outcome', l: 'Outcome', v: (t) => t.outcome || '', r: (t) => (t.outcome ? esc(t.outcome) : '<span class="muted">—</span>'), cls: 'wrap' },
      { k: 'act', l: '', nosort: 1, r: (t) => (t.open ? `<button class="btn sm" data-act="nudge" data-se="${esc(t.se)}" data-text="${esc('About: ' + t.title)}">Nudge</button>` : '') },
    ];
    return `<div class="nf-fu">` + P.table({ id: 'nf-tasks', title: 'Follow-ups', tools: pills, rows, cols, noun: 'follow-ups', pageSize: 25, search: (t) => t.title + ' ' + ((D.seById[t.se] || {}).name || ''), ph: 'Search follow-up or SE' }) + `</div>`;
  }
  P.css(`.nf-fu .tbar .pills{order:9;margin-left:8px}`);
})();
