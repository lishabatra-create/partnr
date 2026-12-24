/* My Team (new) · #/team?nv=1 — 18 Nov 2026, second version after the user's review of the first.
   User: keep the original My Team KPIs, Team composition, the tabs (All SEs · Territory summary · Performance insights ·
   Attendance) and the leaderboard; keep the new "Needs you today". So this page IS the original My Team (same route,
   so its styles, filters and tabs all apply) with three changes, made only when ?nv=1 is in the address:
     1 "Recommended actions" is replaced by "Needs you today" (exceptions grouped by reason, each with its lever);
     2 the "Needs attention" KPI shows the same count as that list, so the two never disagree;
     3 the Attendance tab's "Needs a nudge today" card is dropped (it is now part of "Needs you today").
   Without ?nv=1 the original page renders exactly as before. */
/* 18 Nov user: "if lakhs is L, thousands should be K" — every amount from ₹1,000 to ₹99,999 reads as ₹92.7 K (app-wide;
   lakhs and crores unchanged; o.full still gives the exact figure). */
(function () { const P = window.P; if (!P || !P.inr || P._inrK) return; P._inrK = 1; const inr0 = P.inr;
  P.inr = function (n, o) { o = o || {}; if (n == null || isNaN(n)) return '—'; const a = Math.abs(n);
    if (!o.full && a >= 1e3 && a < 1e5) { const v = a / 1e3; return (n < 0 ? '−' : '') + '₹' + (v >= 10 ? v.toFixed(1) : v.toFixed(2)).replace(/\.?0+$/, '') + ' K'; }
    return inr0.apply(this, arguments); }; })();
/* 18 Nov user: "remove my team module, my team (new) is the final one". Every My Team and SE address now opens the new
   version (the ?nv=1 switch is always on), the sidebar has one "My Team" entry, and the old version is no longer reachable. */
(function () { const P = window.P; if (!P || !P.parse || P._nvAlways) return; P._nvAlways = 1; const op = P.parse;
  P.parse = function () { const r = op.apply(this, arguments); if (r && (r.name === 'team' || r.name === 'se') && r.q) r.q.nv = '1'; return r; }; })();
(function () {
  'use strict';
  const P = window.P, D = window.PD; if (!P || !D) return;
  const rc = P.routes && P.routes.team; if (!rc || rc._nv) return; rc._nv = 1;
  const esc = P.esc;
  const S = (P.S.tm2 = P.S.tm2 || { open: {} });
  const ic = (n, s = 14) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px" `);
  const away = (s) => s.att.status === 'leave' || s.att.status === 'off';
  const sum = (xs, f) => xs.reduce((a, x) => a + (f(x) || 0), 0);
  const first = (s) => s.name.split(' ')[0];
  const mtd = (s, m) => P.pv(s, m, 'mtd');
  const seL = (id, tab) => '#/se/' + id + '?nv=1' + (tab ? '&tab=' + tab : ''); // the new SE page (original SE page untouched)

  /* Needs you today. One definition of "behind" everywhere on this page: under 90% of the pace expected by now (month to date).
     Groups are checked in priority order and an SE sits in the first group that matches, so every SE is counted once.
     Every group states its share of the scheduled SEs in the same format. */
  const BEH = 0.9, FAR = 0.7; // behind = under 90% of pace (KPI); far behind = under 70% (needs you today, client's 'far behind' escalation)
  const pc = (a, b) => (b > 0 ? a / b : null);
  // value against its target: main number red when behind, the total grey and smaller (18 Nov review, every table)
  /* a count against its target, both whole: the target rounds up when rounding would hide that the SE is behind */
  const vn = (a, b) => { const x = Math.round(a); let t = Math.round(b); if (b > 0 && a / b < BEH && x >= t) t = x + 1; return `<span class="t2-vt${b > 0 && a / b < BEH ? ' neg' : ''}"><b>${P.num(x)}</b><small>/ ${P.num(t)}</small></span>`; };
  const vt = (a, b, f) => `<span class="t2-vt${b > 0 && a / b < BEH ? ' neg' : ''}"><b>${f(a)}</b><small>/ ${f(b)}</small></span>`;
  const newExp = (s) => ((s.target && s.target.newc) || 0) * ((D.elapsedDays || 1) / (D.monthDays || 25));
  const cancels = () => { const m = {}, t = {}; (D.orders || []).forEach((o) => { if (!o.se || o.daysAgo >= 7) return; t[o.se] = (t[o.se] || 0) + 1; if (o.status === 'Cancelled') m[o.se] = (m[o.se] || 0) + 1; }); m._t = t; return m; }; // 'repeated' = 3+ cancellations AND 15%+ of the SE's orders this week
  const absentRun = (s) => { const h = P.spAttHist ? P.spAttHist(s) : []; let n = 0; for (let d = 0; d < 10; d++) { const st = (h[d] || {}).st; if (st === 'off' || st === 'leave') continue; if (st === 'absent' || (st === 'nci' && (d > 0 || (D.nowMin || 0) >= 630))) n++; else break; } return n; };
  function groups(ses) {
    const now = D.nowMin || 0; const work = ses.filter((s) => !away(s)); const N = Math.max(1, work.length); const cx = cancels();
    const conv = (s) => (mtd(s, 'visitsC') ? mtd(s, 'orders') / mtd(s, 'visitsC') : null);
    const cs = work.map(conv).filter((x) => x != null).sort((a, b) => a - b); const medConv = cs.length ? cs[Math.floor(cs.length / 2)] : 0;
    const paceTxt = (a, e, fmt) => `${fmt(a)} of ${fmt(e)} expected by now (${P.pct(pc(a, e))})`;
    const defs = [
      { k: 'absent', crit: 1, sh: 'Absent 3+ days', t: 'Absent 3+ days in a row', test: (s) => absentRun(s) >= 3, fig: (s) => `${absentRun(s)} working days without a check-in`,
        why: () => 'No check-in for 3 or more working days. Call to find out why.', msg:'I haven’t seen you check in for a few days. Please call me today and tell me when you’ll be back.' },
      { k: 'nci', crit: 1, sh: 'Not checked in', t: 'Not checked in after 10:30', test: (s) => s.att.status === 'nci' && now >= 630, fig: (s) => `${P.num(P.pv(s, 'visitsP', 'today'))} planned visits waiting`,
        why: (xs) => `Today’s beat hasn’t started, so ${P.num(sum(xs, (s) => P.pv(s, 'visitsP', 'today')))} planned visits are waiting.`, msg: 'You haven’t checked in yet today. Please check in now, or reply if you can’t work today.' },
      { k: 'quiet', sh: 'Nothing logged', t: 'Checked in, nothing logged yet', test: (s) => (s.att.status === 'in' || s.att.status === 'late') && now >= 720 && !P.pv(s, 'visitsC', 'today') && !P.pv(s, 'calls', 'today'),
        fig: (s) => `In at ${esc(s.att.time || '—')} · 0 of ${P.num(P.pv(s, 'visitsP', 'today'))} visits`, why: () => 'In for the day, but no visit or call logged since check-in.', msg: 'I can’t see a visit or call from you yet today. Please start your planned visits and log them in the app.' },
      { k: 'cancel', sh: 'Cancellations', t: 'Repeated cancellations this week', test: (s) => (cx[s.id] || 0) >= 3 && cx[s.id] / Math.max(1, cx._t[s.id] || 0) >= 0.15, fig: (s) => `${cx[s.id]} of ${cx._t[s.id]} orders cancelled (${P.pct(cx[s.id] / cx._t[s.id])})`,
        why: () => 'Many of their orders were cancelled this week. Ask what went wrong.', msg: 'Several of your orders were cancelled this week. Please call those customers and tell me what went wrong.' },
      { k: 'gmv', sh: 'GMV behind', t: 'GMV far behind pace', test: (s) => mtd(s, 'tgt') > 0 && pc(mtd(s, 'gmv'), mtd(s, 'tgt')) < FAR, fig: (s) => vt(mtd(s, 'gmv'), mtd(s, 'tgt'), P.inr) + ' <small class="t2-dim">expected by now</small>',
        why: () => 'Under 70% of the GMV expected by now this month.', msg: 'Your sales are behind pace this month. Let’s talk about which customers can order this week.' },
      { k: 'partnr', sh: 'Partnr behind', t: 'Partnr GMV far behind pace', test: (s) => mtd(s, 'ptgt') > 0 && pc(mtd(s, 'partnr'), mtd(s, 'ptgt')) < FAR, fig: (s) => vt(mtd(s, 'partnr'), mtd(s, 'ptgt'), P.inr) + ' <small class="t2-dim">expected by now</small>',
        why: () => 'Under 70% of the Partnr sales expected by now this month.', msg: 'Your Partnr sales are behind pace this month. Please open every visit with the Partnr offer.' },
      { k: 'newc', sh: 'New customers behind', t: 'New customers far behind pace', test: (s) => newExp(s) >= 1 && pc(mtd(s, 'newc'), newExp(s)) < FAR, fig: (s) => vt(mtd(s, 'newc'), Math.round(newExp(s)), (v) => P.num(v, 0)) + ' <small class="t2-dim">expected by now</small>',
        why: () => 'Under 70% of the new customers expected by now this month.', msg: 'You’re behind on new customers this month. Please visit the never-ordered shops on your list this week.' },
      { k: 'conv', sh: 'Low conversion', t: 'Visits aren’t converting', test: (s) => mtd(s, 'visitsC') >= 10 && conv(s) < medConv * 0.6, fig: (s) => `Visit → order ${P.pct(conv(s))}`,
        why: () => 'They visit, but few visits end in an order.', msg: 'You’re visiting well, but few visits end in an order. Ask for the order before you leave and pitch the offer.' },
    ];
    const out = defs.map((d) => ({ ...d, xs: [] }));
    work.forEach((s) => { const g = out.find((d) => d.test(s)); if (g) g.xs.push(s); });
    let list = out.filter((g) => g.xs.length).map((g) => Object.assign(g, { share: g.xs.length / N })).slice(0, 3); // 18 Nov user: only the top 3 reasons for now
    // 24 Nov user: "Needs your attention" is the same hand-off list as Nudges (same SEs, same reasons, same count, 10 or fewer)
    let total = null, critN = null;
    if (P.ngNeed) { const ids = new Set(work.map((s) => s.id)); const H = P.ngNeed().filter((x) => ids.has(x.se)); const by = {};
      H.forEach((x) => { const g = (by[x.code] = by[x.code] || { k: 'ng-' + x.code, code: x.code, crit: x.pri === 'C', t: x.t, sh: x.t, xs: [], why: () => x.why, fig: (s) => esc((H.find((h) => h.se === s.id) || {}).ev || ''), msg: x.msg }); g.xs.push(D.seById[x.se]); });
      list = Object.values(by).sort((a, b) => (b.crit ? 1 : 0) - (a.crit ? 1 : 0)); total = H.length; critN = H.filter((x) => x.pri === 'C').length; }
    // team line: the accountable number furthest behind pace across the whole team (only when it is behind)
    const T = [['GMV', sum(work, (s) => mtd(s, 'gmv')), sum(work, (s) => mtd(s, 'tgt')), 'gmv', P.inr], ['Partnr GMV', sum(work, (s) => mtd(s, 'partnr')), sum(work, (s) => mtd(s, 'ptgt')), 'partnr', P.inr], ['New customers', sum(work, (s) => mtd(s, 'newc')), sum(work, newExp), 'newc', (v) => P.num(v, 0)]]
      .map(([l, a, e, k, f]) => ({ l, a, e, k, f, p: pc(a, e) })).filter((x) => x.p != null && x.p < BEH).sort((x, y) => x.p - y.p)[0];
    const team = T ? Object.assign(T, { xs: work.filter((s) => { const a = T.k === 'newc' ? mtd(s, 'newc') : mtd(s, T.k), e = T.k === 'newc' ? newExp(s) : mtd(s, T.k === 'gmv' ? 'tgt' : 'ptgt'); return e > 0 && pc(a, e) < BEH; }) }) : null;
    const tags = {}; work.forEach((s) => { tags[s.id] = out.filter((d) => d.test(s)); });
    return { list, total, team, N, tags, crit: critN != null ? critN : out.filter((g) => g.crit).reduce((a, g) => a + g.xs.length, 0), behindGmv: work.filter((s) => mtd(s, 'tgt') > 0 && pc(mtd(s, 'gmv'), mtd(s, 'tgt')) < BEH).length, farGmv: work.filter((s) => mtd(s, 'tgt') > 0 && pc(mtd(s, 'gmv'), mtd(s, 'tgt')) < FAR).length, all: out, work };
  }
  const actBtns = (s, msg) => `<span class="t2-acts" data-stop="1"><button type="button" class="t2-ib" data-act="call" data-se="${s.id}" title="Call ${esc(first(s))}" aria-label="Call ${esc(s.name)}">${ic('phone', 15)}</button><button type="button" class="t2-ib" data-act="modal" data-n="nudge" data-ses="${s.id}" data-text="${esc(msg || '')}" title="Send ${esc(first(s))} a nudge" aria-label="Send ${esc(s.name)} a nudge">${ic('send', 15)}</button></span>`;
  // SE cell: photo, name (links to the new SE page) and one grey line under it
  const who = (s, sub) => `<a class="who t2-who" href="${seL(s.id)}">${P.av(s.name, s.photo, 'sm')}<span><b>${esc(s.name)}</b>${sub ? `<small>${sub}</small>` : ''}</span></a>`;
  // tag colour by kind (18 Nov user: tags must not all look the same): critical red · activity amber · targets blue-grey · conversion violet
  const tgK = (d) => (d.crit ? 'crit' : d.k === 'quiet' || d.k === 'cancel' ? 'act' : d.k === 'conv' ? 'conv' : 'tgt');
  const faces = (xs) => `<span class="t2-fp">${xs.slice(0, 4).map((s) => P.av(s.name, s.photo, 'sm')).join('')}${xs.length > 4 ? `<em>+${xs.length - 4}</em>` : ''}</span>`; /* 24 Nov user: My Team keeps the SEs' photos on the attention card */
  const nudgeAll = (xs, msg, lbl) => `<button type="button" class="btn sm" data-act="modal" data-n="nudge" data-ses="${xs.map((s) => s.id).join(',')}" data-text="${esc(msg)}">${ic('send', 14)}${lbl || (xs.length === 1 ? 'Nudge ' + esc(first(xs[0])) : 'Nudge all')}</button>`;
  function needsYou(G) {
    const n = G.list.reduce((a, g) => a + g.xs.length, 0);
    const team = G.team ? `<div class="t2-team"><b>${esc(G.team.l)} is at ${P.pct(G.team.p)} of pace across the team</b><span>${G.team.f(G.team.a)} of ${G.team.f(G.team.e)} expected by now · month to date</span>
      <div class="t2-gf">${faces(G.team.xs)}${nudgeAll(G.team.xs, 'Our ' + G.team.l + ' is behind pace this month. Please make it the first thing you pitch on every visit this week.', 'Nudge all behind')}</div></div>` : '';
    const rows = G.list.slice(0, 2).map((g) => `<div class="t2-g" role="button" tabindex="0" data-act="modal" data-n="t2g" data-k="${g.k}" aria-label="${esc(g.t)}: see the SEs">
        <div class="t2-gt"><b>${esc(g.t)}</b>${ic('right', 14)}</div>
        <div class="t2-gw">${esc(g.why(g.xs))}</div>
        <div class="t2-gf">${faces(g.xs)}${g.code === 'x5' ? `<button type="button" class="btn sm" data-act="modal" data-n="call" data-se="${esc(g.xs[0].id)}">${ic('phone', 14)}Call${g.xs.length > 1 ? ' ' + esc(first(g.xs[0])) : ''}</button>` : nudgeAll(g.xs, g.msg)}</div></div>`).join('');
    return `<section class="card tm5-c t2-needs"><div class="tm5-ch"><div><h3>Needs your attention</h3></div></div>
      ${rows || P.empty('No one needs you right now', 'Every SE is checked in, active and on pace.', 'check')}${G.list.length > 2 ? `<a class="cc-va t2-more" href="#/actions?tab=spocs">View all ${P.num(G.list.length)}</a>` : ''}</section>`; /* 3 Dec user: the card no longer scrolls for a little overflow; two groups, the rest one click away */
  }
  // a group opens in a centred pop-up: each SE with their own figure and Call / Send nudge
  P.modals.t2g = (m) => {
    const G = groups(P.ses()); const g = G.list.find((x) => x.k === m.k); if (!g) return { title: 'Needs your attention', body: P.empty('No one here any more', 'This group cleared since the page loaded.', 'check') };
    return { title: esc(g.t), sub: `${P.num(g.xs.length)} SEs · ${esc(g.why(g.xs))}`, wide: true,
      body: `<div class="t2-mt"><table class="t2-tbl"><thead><tr><th>SE</th><th>Detail</th><th>Action</th></tr></thead><tbody>${g.xs.map((s) => `<tr><td>${who(s, esc(P.storeName(s.store)))}</td><td>${g.fig(s)}</td><td class="act">${actBtns(s, g.msg)}</td></tr>`).join('')}</tbody></table></div>`,
      foot: `<div class="t2-mf">${nudgeAll(g.xs, g.msg, g.xs.length === 1 ? null : `Nudge all ${g.xs.length}`).replace('class="btn sm"', 'class="btn primary"')}</div>` };
  };

  // cut one <section …> (with nested sections) out of an html string, starting at index a
  const sectionEnd = (h, a) => { let depth = 0; const re = /<section\b|<\/section>/g; re.lastIndex = a; let m;
    while ((m = re.exec(h))) { depth += m[0] === '</section>' ? -1 : 1; if (!depth) return m.index + 10; } return -1; };
  const swapSection = (h, marker, repl) => { const a = h.indexOf(marker); if (a < 0) return h; const b = sectionEnd(h, a); return b < 0 ? h : h.slice(0, a) + repl + h.slice(b); };

  /* Team composition (cohort split) on the four accountable numbers, each against the pace expected by now in the
     selected period: GMV, Partnr GMV, new customers, and unique ordering customers out of assigned customers. */
  const COH = { Yellow: ['#8a6a00', '#fbf3d2', '#e2b714'], Orange: ['#a04a12', '#fde9dc', '#e0782f'], Blue: ['#1d4fc4', '#e3ecfd', '#3b6fe0'], Green: ['#1f6b3a', '#e1f3e7', '#3a9b5c'] };
  // unique ordering customers = distinct assigned customers with a non-cancelled, non-KAM order in the period (same count as Territory and All SEs)
  const TXW = () => ({ today: [0, 0], yday: [1, 1], l7: [0, 6], week: [0, D.week ? D.week.day - 1 : 6], mtd: [0, D.now.getDate() - 1], lm: [D.now.getDate(), D.now.getDate() + 29] });
  // 24 Nov user: unique ordering customers is a target KPI everywhere; target = last month's buyers + 8% (as Overview), scaled like the GMV target for the period
  const buyT = (s) => { const m = ((s.p.lm || {}).buyers || (s.target.orders || 0) * 0.6) * 1.08; const f = P.per().cur === 'mtd' && P.uExp ? P.uExp([s]) /* 7 Dec audit: last month's curve */ : s.target.gmv ? P.pv(s, 'tgt', P.per().cur) / s.target.gmv : 1; return Math.max(1, Math.round(m * f)); };
  const reactT = (s) => { const f = s.target.gmv ? P.pv(s, 'tgt', P.per().cur) / s.target.gmv : 1; return Math.max(0, Math.round((s.target.react || 0) * f * 10) / 10); };
  /* 10 Dec user: the five target KPIs are total sales, Partnr sales, qualifying orders (₹1,500+), new customers, reactivated customers.
     My call: the data has an orders target, not a qualifying-orders one, so the qualifying target is the orders target × the SE's
     share of qualifying orders last month (team ≈ 65%), spread like the GMV target. */
  const qT = (s) => { const lm = s.p.lm || {}; const sh = lm.orders ? (lm.qorders || 0) / lm.orders : 0.65; const f = s.target.gmv ? P.pv(s, 'tgt', P.per().cur) / s.target.gmv : 1; return Math.max(0, Math.round((s.target.orders || 0) * sh * f)); };
  const newT = (s) => { const f = s.target.gmv ? P.pv(s, 'tgt', P.per().cur) / s.target.gmv : 1; return Math.max(0, Math.round((s.target.newc || 0) * f * 10) / 10); };
  const aovOf = (s) => { const o = P.pv(s, 'orders', P.per().cur); return o ? Math.round(P.pv(s, 'gmv', P.per().cur) / o) : 0; };
  const win = () => TXW()[P.per().key] || TXW().mtd;
  const durOf = (s, type) => { const w = win(); const xs = (D.interactions || []).filter((i) => i.se === s.id && i.type === type && (i.day || 0) >= w[0] && (i.day || 0) <= w[1] && (type === 'visit' || i.outcome !== 'No answer') && i.dur); return xs.length ? Math.round(P.sum(xs, (i) => i.dur) / xs.length) : 0; };
  const retOf = (s) => { const w = win(); const os = (D.orders || []).filter((o) => o.se === s.id && !o.kam && o.daysAgo >= w[0] && o.daysAgo <= w[1] && o.status !== 'Cancelled'); const r = os.filter((o) => o.status === 'Returned' || o.status === 'Returning').length; return { n: os.length, r, p: os.length ? r / os.length : 0 }; };
  const txm = (s) => { const w = TXW()[P.per().key] || TXW().mtd; const set = new Set(s.mechs || []); const u = new Set(); (D.orders || []).forEach((o) => { if (o.se === s.id && !o.kam && o.status !== 'Cancelled' && o.daysAgo >= w[0] && o.daysAgo <= w[1] && set.has(o.mech)) u.add(o.mech); }); return u.size; };
  /* 3 Dec user: Team composition shows the actual only (red when far behind); the target is on hover */
  const vtA = (a, b, f) => `<span class="t2-vt${b > 0 && a / b < BEH ? ' neg' : ''}"><b>${f(a)}</b></span>`;
  function compTable(ses) {
    const pr = P.per(); const k = pr.cur; const isM = k === 'mtd';
    const nExp = (s) => ((s.target && s.target.newc) || 0) * ((D.periodDays[k] || 0) / (D.monthDays || 25));
    const rExp = (s) => ((s.target && s.target.react) || 0) * ((D.periodDays[k] || 0) / (D.monthDays || 25));
    const by = {}; ses.forEach((s) => { (by[s.cohort] = by[s.cohort] || []).push(s); });
    // value with its pace inline (no second line): grey on pace, amber a little behind, red far behind
    const st = (p) => (p == null ? '' : p < FAR ? 'neg' : p < BEH ? 'warn' : p >= 1 ? 'pos' : '');
    // 18 Nov comment: no percentages; value / target expected by now (target grey and smaller, value red when behind), as in All SEs
    const cell = (v, sub) => `<span role="cell" class="num"${sub ? ` title="${esc(sub)}"` : ''}>${v}</span>`;
    const order = ['Yellow', 'Orange', 'Blue', 'Green'].filter((c) => by[c]).concat(Object.keys(by).filter((c) => !COH[c]));
    const rows = order.map((c) => { const xs = by[c]; const t = (m) => sum(xs, (s) => P.pv(s, m, k));
      const g = t('gmv'), ge = t('tgt'), pt = t('partnr'), pe = t('ptgt'), nc = t('newc'), ne = sum(xs, nExp), rc = t('react'), re = sum(xs, rExp), b = sum(xs, txm), as = sum(xs, (s) => (s.mechs || []).length); const col = COH[c] || ['#33405e', '#eef1f6', '#9aa3b8'];
      return `<a class="tm14-cr" role="row" href="#/team?nv=1&amp;view=all&amp;cohort=${encodeURIComponent(c)}" data-act="modal" data-n="tmCohM" data-c="${esc(c)}" aria-label="See the ${esc(c)} SEs">
        <span role="cell"><span class="tm14-coh" style="color:${col[0]};background:${col[1]}"><i style="background:${col[2]}"></i>${esc(c)}</span></span>
        <span role="cell" class="num"><b>${P.num(xs.length)}</b></span>
        ${cell(vtA(g, ge, P.inr), `${P.inr(ge)} expected by now` + (isM ? ` · month target ${P.inr(sum(xs, (s) => s.target.gmv))}` : ''))}
        ${cell(vtA(pt, pe, P.inr), `${P.inr(pe)} expected by now` + (isM ? ` · month target ${P.inr(sum(xs, (s) => s.target.partnr))}` : ''))}
        ${cell(vtA(nc, Math.round(ne), (v) => P.num(v, 0)), `${P.num(ne, 0)} expected by now`)}
        ${cell(vtA(rc, Math.round(re), (v) => P.num(v, 0)), `${P.num(re, 0)} expected by now`)}
        ${cell(vtA(b, sum(xs, buyT), (v) => P.num(v, 0)), `${P.num(sum(xs, buyT), 0)} expected by now · ${P.num(as)} customers assigned`)}</a>`; }).join('');
    return `<div class="tm14-ct t2-ct6" role="table" aria-label="Team composition by cohort · ${esc(pr.label)}"><div class="tm14-cr hd" role="row"><span role="columnheader">Cohort</span><span role="columnheader">SEs</span><span role="columnheader" title="GMV, and the % of the GMV expected by now">GMV</span><span role="columnheader" title="Partnr brand GMV, and the % of the Partnr GMV expected by now">Partnr GMV</span><span role="columnheader" title="First-time ordering customers, and the % of the new customers expected by now">New customers</span><span role="columnheader" title="Lapsed customers who ordered again, and the reactivations expected by now">Reactivated customers</span><span role="columnheader" title="Unique customers who ordered in the period">Unique customers</span></div>${rows}</div>`;
  }
  // the SEs of a territory row or card (dark store, city or cluster, whichever the page is grouped by)
  const terrSes = (id) => P.ses().filter((s) => s.store === id || s.city === id || s.cluster === id);
  P.modals.t2terr = (m) => {
    const xs = terrSes(m.id); const G = groups(P.ses()); const k = P.per().cur; const v = (s, x) => P.pv(s, x, k);
    const nExp = (s) => Math.round(((s.target && s.target.newc) || 0) * ((D.periodDays[k] || 0) / (D.monthDays || 25)));
    const bad = xs.filter((s) => (G.tags[s.id] || []).length); const nm = D.storeById[m.id] ? P.storeName(m.id) : ((D.cityById || {})[m.id] || {}).name || m.id;
    return { title: `${esc(nm)} · ${P.num(bad.length)} of ${P.num(xs.length)} SEs need attention`, sub: `${esc(P.per().label)} · against the target expected by now`, wide: true,
      body: bad.length ? `<div class="t2-mt"><table class="t2-tbl"><thead><tr><th>SE</th><th>Needs attention</th><th>GMV</th><th>Partnr GMV</th><th>New customers</th><th>Action</th></tr></thead><tbody>${bad.map((s) => `<tr><td>${who(s, esc(P.storeName(s.store).replace(/ \(.*\)/, '')))}</td><td><span class="t2-tgs" title="${esc(G.tags[s.id].map((d) => d.sh).join(', '))}">${G.tags[s.id].slice(0, 1).map((d) => `<span class="t2-tg ${tgK(d)}">${esc(d.sh)}</span>`).join('')}${G.tags[s.id].length > 1 ? `<span class="t2-more">+${G.tags[s.id].length - 1}</span>` : ''}</span></td><td>${vt(v(s, 'gmv'), v(s, 'tgt'), P.inr)}</td><td>${vt(v(s, 'partnr'), v(s, 'ptgt'), P.inr)}</td><td>${vt(v(s, 'newc'), nExp(s), P.num)}</td><td class="act">${actBtns(s, '')}</td></tr>`).join('')}</tbody></table></div>` : P.empty('Everyone here is on track', 'No SE in this territory needs attention right now.', 'check') };
  };
  // Territory: "SEs checked in" counts against the SEs scheduled today (leave and weekly offs excluded), like the KPI
  function fixTerritory(h) {
    h = h.replace(/<b class="num( neg)?">([\d,]+) \/ ([\d,]+)<\/b>/g, '<b class="num$1">$2<small class="t2-tot"> / $3</small></b>'); // x / total: the total grey and smaller
    h = h.replace(/<i class="navy" style="width:([\d.]+)%"><\/i><u style="left:([\d.]+)%"/g, (m0, w, l) => (+w < 0.9 * +l ? m0.replace('class="navy"', 'class="navy t2-bad"') : m0));
    // cards: "x of y SEs need attention" by this page's reasons, and it opens a pop-up that explains it
    h = h.replace(/(<div class="ts9-card[^"]*" data-act="tmTerrOpen" data-id="([^"]+)"[\s\S]*?)<div class="ts9-why"[^>]*>[\s\S]*?<\/div>/g, (m0, pre, id) => { const xs = terrSes(id); const G = groups(P.ses()); const n = xs.filter((x) => (G.tags[x.id] || []).length).length;
      return pre + (n ? `<button type="button" class="t2-tw" data-stop="1" data-act="modal" data-n="t2terr" data-id="${esc(id)}"><b>${P.num(n)} of ${P.num(xs.length)}</b> SEs need attention${ic('right', 13)}</button>` : `<div class="t2-tw ok">All ${P.num(xs.length)} SEs on track</div>`); });
    const sched = {}; let tot = 0; P.ses().forEach((s) => { if (away(s)) return; const nm = P.storeName(s.store).replace(/ \(.*\)/, ''); sched[nm] = (sched[nm] || 0) + 1; tot++; });
    return h.replace(/<tr\b[\s\S]*?<\/tr>/g, (tr) => {
      tr = tr.replace(/(data-act="tmTerrOpen" data-id="([^"]+)"[\s\S]*?)<span class="ts9-why"[^>]*>[\s\S]*?need attention<\/span>/, (m0, pre, id) => { const xs = terrSes(id); const G = groups(P.ses()); const n = xs.filter((x) => (G.tags[x.id] || []).length).length;
        return pre; }); /* 3 Dec user: never three items in a cell (name, city, need attention); the row tint already shows who needs attention */
      tr = tr.replace(/<i class="navy" style="width:([\d.]+)%"><\/i><u style="left:([\d.]+)%"/, (m0, w, l) => (+w < 0.9 * +l ? m0.replace('class="navy"', 'class="navy t2-bad"') : m0));
      const m = tr.match(/class="ts7-nm"><b>([^<]+)<\/b>/); const isTot = /<b>Total · /.test(tr);
      if (!m && !isTot) return tr; const n = isTot ? tot : sched[m[1]]; if (n == null) return tr;
      tr = tr.replace(/(<b class="[^"]*">\d+<\/b><span class="muted"> \/ )\d+(<\/span>)/, `$1${n}$2`);
      return tr;
    });
  }

  /* All SEs: the AI names the 3 SEs to act on first (same reasons and order as "Needs you today"), each with why and Call */
  function top3(G) {
    const picks = []; G.all.forEach((g) => g.xs.forEach((s) => { if (picks.length < 3 && !picks.some((x) => x.s.id === s.id)) picks.push({ s, g }); }));
    if (!picks.length) return '';
    return `<div class="t2-top3">${ic('sparkle', 15)}<div class="t2-t3b"><b>Act on these ${picks.length} first</b><div class="t2-t3l">${picks.map(({ s, g }) => `<span class="t2-t3i"><a href="${seL(s.id)}">${esc(s.name)}</a><em>${esc(g.t.charAt(0).toLowerCase() + g.t.slice(1)).replace('gMV', 'GMV').replace('partnr', 'Partnr')}</em><button type="button" class="t2-ib" data-act="call" data-se="${s.id}" title="Call ${esc(first(s))}" aria-label="Call ${esc(s.name)}">${ic('phone', 14)}</button></span>`).join('')}</div></div></div>`;
  }
  // AI lines on Performance insights: keep only the cause ("Why: …") and the action; the numbers are already on the card
  function shortenAI(h) {
    let i = 0; const open = '<span class="pi3-t">';
    while ((i = h.indexOf(open, i)) >= 0) {
      const a = i + open.length; let depth = 1, j = a; const re = /<span\b|<\/span>/g; re.lastIndex = a; let m;
      while ((m = re.exec(h))) { depth += m[0] === '</span>' ? -1 : 1; if (!depth) { j = m.index; break; } }
      const parts = h.slice(a, j).split(' · '); const why = parts[parts.length - 1].replace(/^\s+/, '');
      const rep = `<b>Why:</b> ${why}`; h = h.slice(0, a) + rep + h.slice(j); i = a + rep.length;
    }
    return h;
  }
  /* Team effectiveness → "Why the team is behind": the four drivers of GMV, plain words, SEs on track out of SEs it applies to,
     weakest driver marked with one action. Same rules as before (85% of planned visits; 75% of the typical conversion;
     95% of last period's ordering customers; win-backs on pace), period-driven. */
  let LASTWHY = null;
  function whyCard() {
    const pr = P.per(); const k = pr.cur, kc = pr.cmp; const ses = P.ses(); const today = k === 'today';
    const work = today ? ses.filter((s) => !away(s)) : ses; const v = (s, m, kk) => P.pv(s, m, kk || k);
    const conv = (s) => (v(s, 'visitsC') ? v(s, 'orders') / v(s, 'visitsC') : null);
    const cs = work.map(conv).filter((x) => x != null).sort((a, b) => a - b); const med = cs.length ? cs[Math.floor(cs.length / 2)] : 0;
    const rExp = (s) => ((s.target && s.target.react) || 0) * ((D.periodDays[k] || 0) / (D.monthDays || 25));
    const rows = [
      { k: 'vis', l: 'Finishing their planned visits', el: (s) => v(s, 'visitsP') >= 3, ok: (s) => v(s, 'visitsC') / Math.max(1, v(s, 'visitsP') * (today ? Math.min(1, D.dayProgress || 1) : 1)) >= 0.85, msg: 'You are finishing too few of your planned visits. Please complete today’s plan before adding anything else.' },
      { k: 'conv', l: 'Turning visits into orders', el: (s) => v(s, 'visitsC') >= 5, ok: (s) => conv(s) >= 0.75 * med, msg: 'Your visits aren’t ending in orders. Ask for the order on every visit and pitch the current offer.' },
      { k: 'keep', l: 'Keeping customers ordering', el: (s) => v(s, 'buyers', kc) >= 3, ok: (s) => v(s, 'buyers') >= 0.95 * v(s, 'buyers', kc), msg: 'Fewer of your customers are ordering than last time. Please call the regulars who haven’t ordered yet.' },
      { k: 'win', l: 'Winning back lapsed customers', el: (s) => rExp(s) >= 1, ok: (s) => v(s, 'react') >= rExp(s), msg: 'You’re behind on win-backs. Visit the lapsed customers on your list this week.' },
    ].map((r) => { const el = work.filter(r.el); const bad = el.filter((s) => !r.ok(s)); return Object.assign(r, { n: el.length, good: el.length - bad.length, bad }); });
    const scored = rows.filter((r) => r.n); const worst = scored.slice().sort((a, b) => a.good / a.n - b.good / b.n)[0];
    LASTWHY = { rows, worst };
    // 18 Nov user: tell me in one or two lines, with the Send nudge right there (no per-driver rows)
    const PH = { vis: 'finishing their planned visits', conv: 'turning visits into orders', keep: 'keeping as many customers ordering as last period', win: 'winning back lapsed customers on pace' };
    const nxt = scored.slice().sort((a, b) => a.good / a.n - b.good / b.n)[1];
    const txt = worst ? `<p class="t2-wt">Only <b>${P.num(worst.good)} of ${P.num(worst.n)}</b> SEs are ${PH[worst.k]}, the weakest of the four things that drive GMV.${nxt ? ` Next is ${esc(nxt.l.toLowerCase())}: <b>${P.num(nxt.good)} of ${P.num(nxt.n)}</b>.` : ''}</p>` : '<p class="t2-wt">Every driver of GMV is on track.</p>';
    const nb = worst && worst.bad.length ? `<button type="button" class="btn sm" data-act="modal" data-n="nudge" data-ses="${worst.bad.map((s) => s.id).join(',')}" data-text="${esc(worst.msg)}">${ic('send', 14)}Send nudge to ${P.num(worst.bad.length)}</button>` : '';
    return `<section class="cc5 s6 pi2-eff t2-why t2-why2"><div class="pi2-ch"><div class="pi2-cht"><h3>What is holding sales back</h3></div></div>${txt}<div class="t2-wf">${nb}</div></section>`;
  }
  /* Performance insights: one card reads all the graphs for the CM. 18 Nov user: easier to digest, so one line and three numbers */
  // the biggest cause, from the four drivers (was the "Why the team is behind" card), with its nudge
  function whyLine() { const W = LASTWHY && LASTWHY.worst; if (!W) return '';
    const PH = { vis: 'finishing their planned visits', conv: 'turning visits into orders', keep: 'keeping as many customers ordering as last period', win: 'winning back lapsed customers on pace' };
    return `<div class="t2-swhy"><p>Only <b>${P.num(W.good)} of ${P.num(W.n)}</b> SEs are ${PH[W.k]}, the weakest driver of GMV.</p>${W.bad.length ? `<button type="button" class="btn sm" data-act="modal" data-n="nudge" data-ses="${W.bad.map((x) => x.id).join(',')}" data-text="${esc(W.msg)}">${ic('send', 14)}Send nudge to ${P.num(W.bad.length)}</button>` : ''}</div>`; }
  // 24 Nov user ("what the numbers say should help me understand the graphs, not repeat numbers; no Why label"): an AI card in words
  function sumCard(h) {
    const k = P.per().cur; const ses = P.ses(); const t = (m) => sum(ses, (x) => P.pv(x, m, k));
    const g = t('gmv'), ge = t('tgt'), pt = t('partnr'), pe = t('ptgt'); const gp = pc(g, ge), pp = pc(pt, pe);
    const tr = h.match(/pi2-trend[\s\S]*?<div class="pi2-hero2"><b class="num">(\d+)%<\/b>[\s\S]*?<span class="pi2-dl ([a-z]*)">([^<]*)<\/span>/);
    const W = LASTWHY && LASTWHY.worst; const PH = { vis: 'finishing their planned visits', conv: 'turning visits into orders', keep: 'keeping their regular customers ordering', win: 'winning back lapsed customers' };
    const why = W ? `, mostly because <b>${P.num(W.n - W.good)} of ${P.num(W.n)}</b> SEs are not ${PH[W.k]}` : ''; // 2 Dec user: the AI says why, briefly (verdict + cause in one sentence)
    /* 23 Dec, Figma "AI card" (at most two AI insights): each insight has a title that says the finding, one line of reason and
       one button. The trend line is not repeated here; the graph beside it shows it. */
    const why2 = W ? `Mostly because ${P.num(W.n - W.good)} of ${P.num(W.n)} SEs are not ${PH[W.k]}.` : 'Every driver of GMV is on track.';
    const i1 = gp == null ? null : { t: gp >= 1 ? 'Sales are on or ahead of where they should be' : gp >= 0.9 ? 'Sales are a little behind where they should be' : 'Sales are well behind where they should be', w: why2,
      b: W && W.bad.length ? `<button type="button" class="btn" data-act="modal" data-n="nudge" data-ses="${W.bad.map((x) => x.id).join(',')}" data-text="${esc(W.msg)}">Nudge the ${P.num(W.bad.length)} SEs</button>` : '' };
    const i2 = pp != null && gp != null && pp < gp - 0.03 ? { t: 'Partnr products are the main drag', w: `Partnr sales are at ${P.pct(pp)} of where they should be, against ${P.pct(gp)} for all sales.`, b: '<a class="btn" href="#/products2">See Partnr sales</a>' }
      : tr ? { t: /up|pos/.test(tr[2]) ? 'The trend is improving' : 'The gap is growing', w: /up|pos/.test(tr[2]) ? 'More SEs are on pace than last period.' : 'Fewer SEs are on pace than last period.', b: '' } : null;
    return `<section class="cc5 s6 t2-sum t2-sum3 ds-ai-card tf-ai"><div class="t2-s3h"><h3>${ic('sparkle', 20)}What the numbers say</h3></div><div class="t2-s3l">${[i1, i2].filter(Boolean).map((x) => `<div class="t2-s3i tf-aii"><span class="tf-ait"><b>${esc(x.t)}</b><span>${esc(x.w)}</span></span>${x.b}</div>`).join('')}</div></section>`;
  }
  // Cohort pop-up on the new page: a plain list of the cohort's SEs, "Behind" tag where it applies, AI names the 3 who need help
  const cohOrig = P.modals.tmCohM;
  P.modals.tmCohM = function (m) {
    if (!(P.R && P.R.q && P.R.q.nv === '1')) return cohOrig ? cohOrig.apply(this, arguments) : { title: 'Cohort', body: '' };
    const c = m.c; const ses = P.ses().filter((s) => s.cohort === c); const k = P.per().cur;
    const gp = (s) => pc(P.pv(s, 'gmv', k), P.pv(s, 'tgt', k)), pp = (s) => pc(P.pv(s, 'partnr', k), P.pv(s, 'ptgt', k));
    const rows = ses.map((s) => ({ s, g: gp(s), p: pp(s) })).sort((a, b) => (a.g ?? 9) - (b.g ?? 9));
    const help = rows.filter((r) => r.g != null && r.g < BEH).slice(0, 3);
    // the target that hurts most, as value / target (Partnr far behind → visits not finished → GMV)
    const why = (r) => { const v = (m) => P.pv(r.s, m, k);
      if (r.p != null && r.p < FAR) return ['Partnr GMV', vt(v('partnr'), v('ptgt'), P.inr)];
      if (v('visitsP') && v('visitsC') / v('visitsP') < 0.6) return ['Visits done', vt(v('visitsC'), v('visitsP'), P.num)];
      return ['GMV', vt(v('gmv'), v('tgt'), P.inr)]; };
    const card = (r) => { const [l, val] = why(r); return `<div class="t2-hc">${P.av(r.s.name, r.s.photo, 'md')}<div class="t2-hcb"><a href="${seL(r.s.id)}"><b>${esc(r.s.name)}</b></a><small>${esc(P.storeName(r.s.store))}</small></div><div class="t2-hcv"><span>${l}</span>${val}</div>${actBtns(r.s, 'Let’s talk about your pace this month.')}</div>`; };
    return { title: `${esc(c)} cohort`, sub: `${P.num(ses.length)} SEs · ${esc(P.per().label)}`, wide: true,
      body: `${help.length ? `<div class="t2-help"><div class="t2-hh">${ic('sparkle', 15)}<b>These ${help.length} need help</b><span>Furthest behind the pace expected by now</span></div><div class="t2-hcs">${help.map(card).join('')}</div></div>` : ''}
        <div class="t2-mt"><table class="t2-tbl"><thead><tr><th>SE</th><th>Status</th><th>GMV</th><th>Partnr GMV</th><th>Action</th></tr></thead><tbody>${rows.map((r) => { const v = (m) => P.pv(r.s, m, k); return `<tr><td>${who(r.s, esc(P.storeName(r.s.store)))}</td><td>${r.g != null && r.g < BEH ? '<span class="t2-tag">Behind</span>' : '<span class="t2-tag ok">On pace</span>'}</td><td>${vt(v('gmv'), v('tgt'), P.inr)}</td><td>${vt(v('partnr'), v('ptgt'), P.inr)}</td><td class="act">${actBtns(r.s, 'Let’s talk about your pace this month.')}</td></tr>`; }).join('')}</tbody></table></div>` };
  };


  /* All SEs (18 Nov review): one plain table. SE with the cohort under the name · Dark store · GMV and Partnr GMV as
     value / target expected by now (main number red when behind) · Unique customers x / assigned · Visits · Calls (numbers
     only) · Needs attention as short tags (several allowed, red only for the critical ones) · Action. Same rows, search,
     filters and paging as the original; only the columns change, and only on ?nv=1. */
  const tblOrig = P.table;
  const isNV = () => !!(P.R && P.R.name === 'team' && P.R.q && P.R.q.nv === '1');
  const sv = (s, m) => P.pv(s, m, P.per().cur);
  const ratio = (a, b) => (b > 0 ? a / b : 9);
  /* 11 Dec user: "one column for progress, which covers progress of all metrics, not just GMV". Pace = the average, over the five
     KPIs that have a target, of actual ÷ target expected by now (each capped at 150% so one big number can't hide the rest).
     The same measure and the same cell in All SEs and Territory performance, in the same place (right after the five KPIs). */
  const PACE_TIP = 'All five KPIs against the targets expected by now, averaged (GMV, Partnr GMV, qualifying orders, new customers, reactivated). Behind: under 60% · Slightly behind: 60 to 90% · On pace: 90% or more';
  const paceOf = (pairs) => { const xs = pairs.filter(([, b]) => b > 0); return xs.length ? xs.reduce((a, [v, b]) => a + Math.min(1.5, v / b), 0) / xs.length : null; };
  const sePace = (s) => paceOf([[sv(s, 'gmv'), sv(s, 'tgt')], [sv(s, 'partnr'), sv(s, 'ptgt')], [sv(s, 'qorders'), qT(s)], [sv(s, 'newc'), newT(s)], [sv(s, 'react'), reactT(s)]]);
  const paceBand = (p) => { const r = p == null ? null : Math.round(p * 100) / 100; return r == null ? ['neu', 'No target'] : r < 0.6 ? ['crit', 'Behind'] : r < BEH ? ['warn', 'Slightly behind'] : ['pos', 'On pace']; };
  const PWC = { crit: '#c0322a', warn: '#a35a00', pos: '#0b7a47', neu: '#687083' };
  const paceCell2 = (p) => { const [t, l] = paceBand(p); return `<span class="t4-pc"><span class="t4-pcr">${P.dsBar(p)}<b>${p == null ? 'N/A' : P.pct(p)}</b></span><small style="color:${PWC[t]}">${l}</small></span>`; };
  P.t4pace = { paceOf, sePace, cell: paceCell2, tip: PACE_TIP };
  function rosterCols() {
    const G = groups(P.ses()); const T = P.t4tags ? P.t4tags() : G.tags; /* 10 Dec user: the same four reasons as Needs your attention */
    const tagCell = (s) => { if (away(s)) return `<span class="t4-tag off">${s.att.status === 'leave' ? 'On leave' : 'Week off'}</span>`;
      const xs = T[s.id] || []; return xs.length ? `<span class="t4-tags">${xs.map((d) => `<span class="t4-tag ${tgK(d)}">${esc(d.sh)}</span>`).join('')}</span>` : '<span class="t2-dim">—</span>'; }; /* 10 Dec user: every tag, compact, no dot */
    const sev = (s) => { const xs = T[s.id] || []; return xs.reduce((a, d) => a + (d.crit ? 10 : 1), 0); };
    /* 18 Nov user: the first page should show every kind of SE, not only the ones that need attention. Default order is a
       repeating pattern: 2 critical · 3 needs attention · 2 behind pace · 2 on pace · 1 ahead (an empty bucket is skipped). */
    const gr = (s) => sePace(s) || 0; /* 11 Dec: ordered by the all-KPI pace */
    const B = { crit: [], att: [], beh: [], on: [], top: [], away: [] };
    P.ses().forEach((s) => { const xs = T[s.id] || []; const r = gr(s);
      B[away(s) ? 'away' : xs.some((d) => d.crit) ? 'crit' : xs.length ? 'att' : r < BEH ? 'beh' : r < 1 ? 'on' : 'top'].push(s); });
    B.crit.sort((a, b) => sev(b) - sev(a)); B.att.sort((a, b) => sev(b) - sev(a) || gr(a) - gr(b)); B.beh.sort((a, b) => gr(a) - gr(b)); B.on.sort((a, b) => gr(b) - gr(a)); B.top.sort((a, b) => gr(b) - gr(a));
    const MIX = new Map(); let i = 0; /* 24 Nov user: strict order, every SE with an issue comes before every SE without one */
    ['crit', 'att', 'beh', 'on', 'top'].forEach((k) => B[k].forEach((s) => MIX.set(s.id, i++)));
    B.away.forEach((s) => MIX.set(s.id, i++));
    const cohDot = (s) => `<span class="t2-coh"><i style="background:${(COH[s.cohort] || [])[2] || '#9aa3b8'}"></i>${esc(s.cohort === 'None' ? 'No target' : s.cohort)}</span>`;
    return [
      { k: 'name', l: 'SE', w: '192px', v: (s) => s.name, r: (s) => who(s, esc(P.storeName(s.store).replace(/ \(.*\)/, ''))) /* 11 Dec user: no cohort name, the photo ring shows it */ }, // 24 Nov: dark store sits under the name, to make room for the new columns
      { k: 'sales', l: 'GMV', num: 1, w: '120px', v: (s) => ratio(sv(s, 'gmv'), sv(s, 'tgt')), r: (s) => vt(sv(s, 'gmv'), sv(s, 'tgt'), P.inr), tip: 'GMV / the target expected by now (red when under 90%)' },
      { k: 'pgmv', l: 'Partnr GMV', num: 1, w: '120px', v: (s) => ratio(sv(s, 'partnr'), sv(s, 'ptgt')), r: (s) => vt(sv(s, 'partnr'), sv(s, 'ptgt'), P.inr), tip: 'Partnr GMV / the Partnr target expected by now (red when under 90%)' },
      { k: 'qord', l: 'Qualifying', num: 1, w: '96px', v: (s) => ratio(sv(s, 'qorders'), qT(s)), r: (s) => vt(sv(s, 'qorders'), qT(s), (v) => P.num(v, 0)), tip: 'Orders of ₹1,500 or more, not cancelled or returned / target expected by now' },
      // 24 Nov user: New customers (a target KPI), AOV, visit and call time, returns and projected incentive (feature list CM-70)
      { k: 'newc', l: 'New', num: 1, w: '96px', v: (s) => sv(s, 'newc'), r: (s) => vn(sv(s, 'newc'), newT(s)), tip: 'First-time customers in the period / target expected by now' },
      // 24 Nov user: reactivation is a target too
      { k: 'react', l: 'Reactivated', num: 1, w: '96px', v: (s) => sv(s, 'react'), r: (s) => vn(sv(s, 'react'), reactT(s)), tip: 'Lapsed customers who ordered again in the period / target expected by now' },
      { k: 'pace', l: 'Pace', v: (s) => { const p = sePace(s); return p == null ? 9 : p; }, r: (s) => paceCell2(sePace(s)), tip: PACE_TIP, w: '150px' },
      /* 10 Dec user: Needs attention sits last, before Action, and is wide */ { k: 'flag', l: 'Needs attention', v: (s) => -(MIX.get(s.id) ?? 999), r: tagCell, w: '188px', tip: 'Critical first, then needs attention, behind pace, on pace and ahead' },
      { k: 'menu', l: '', nosort: 1, r: (s) => (away(s) ? '' : actBtns(s, '')) }, /* 23 Dec Figma: no header over the call and nudge buttons */
    ];
  }
  P.table = function (cfg) {
    if (cfg && cfg.id === 'tm-roster' && isNV()) { cfg = Object.assign({}, cfg, { cols: rosterCols() }); const st = P.S.t['tm-roster']; if (st) { st.hid = {}; if (!cfg.cols.some((c) => c.k === st.s)) { st.s = 'flag'; st.d = -1; } } }
    return tblOrig.apply(this, arguments.length ? [cfg].concat([].slice.call(arguments, 1)) : arguments);
  };

  // card figures: the same five as the All SEs list (period-driven)
  function cardFigs(s) {
    const f = (l, v) => `<div><span>${l}</span>${v}</div>`;
    return `<div class="t2-cf">${f('GMV', vt(sv(s, 'gmv'), sv(s, 'tgt'), P.inr))}${f('Partnr GMV', vt(sv(s, 'partnr'), sv(s, 'ptgt'), P.inr))}${f('Qualifying orders', vt(sv(s, 'qorders'), qT(s), (v) => P.num(v, 0)))}${f('Visits', `<span class="t2-n">${P.num(sv(s, 'visitsC'))}</span>`)}${f('Calls', `<span class="t2-n">${P.num(sv(s, 'calls'))}</span>`)}</div>`;
  }
  // the KPI-card insight (mod-kpiai) anchored on an SE card: page blurs, the card lifts, the AI paragraph opens under it
  P.A.t2kai = (d, el) => { if (!P.A.kaiOpen || !el || !el.closest) return false; const card = el.closest('.tmx'); return P.A.kaiOpen(d, { closest: () => card }); };
  // 24 Nov user: team health by parameter, in Territory summary · which of the 13 health parameters the team is weakest on, and who
  const hpRows = () => { const xs = P.ses().filter((x) => !away(x)); if (!P.seHealth || !P.HS_W || !xs.length) return [];
    const HS = xs.map((x) => [x, P.seHealth(x)]);
    return P.HS_W.map(([k, l, w], i) => { const vs = HS.map(([x, h]) => [x, h.PAR[i].v, h.PAR[i].d]); const avg = P.sum(vs, (v) => v[1]) / vs.length; const low = vs.filter((v) => v[1] < 0.5).sort((a, b) => a[1] - b[1]); return { k, l, w, avg, low }; }).sort((a, b) => a.avg - b.avg); };
  const hpSection = () => { const rows = hpRows(); if (!rows.length) return '';
    return `<section class="card t2-hp t2-hp2"><div class="t2-hph"><h3 title="Month to date · average health score of the team on each parameter, weakest first · click a row for the SEs">Team health by parameter</h3></div>
      <div class="t2-hpl">${rows.map((x) => `<button type="button" class="t2-hpr" data-act="modal" data-n="t2hp" data-k="${x.k}"><span class="l" title="Weight ${x.w} in the health score">${esc(x.l)}</span><span class="b"><i class="${x.avg < 0.55 ? 'r' : x.avg < 0.72 ? 'w' : 'g'}" style="width:${Math.round(x.avg * 100)}%"></i></span><b class="num">${Math.round(x.avg * 100)}</b><span class="n">${x.low.length ? `<span class="t2-hpt">${x.low.length} SE${x.low.length === 1 ? '' : 's'} low</span>` : '<span class="t2-hpt ok">None low</span>'}</span></button>`).join('')}</div></section>`; };
  P.modals.t2hp = (m) => { const x = hpRows().find((r) => r.k === m.k); if (!x) return { title: 'Team health', body: '' };
    return { title: esc(x.l), sub: `${x.low.length} SE${x.low.length === 1 ? '' : 's'} below 50 on this parameter · month to date`, wide: true,
      body: x.low.length ? `<div class="t2-mt"><table class="t2-tbl"><thead><tr><th>SE</th><th>Score</th><th>Detail</th></tr></thead><tbody>${x.low.map(([s0, v, d]) => `<tr class="click" data-act="go" data-href="${esc(P.L.se(s0.id))}"><td>${who(s0, esc(s0.cohort) + ' · ' + esc(P.storeName(s0.store)))}</td><td class="num"><b>${Math.round(v * 100)}</b></td><td>${esc(d)}</td></tr>`).join('')}</tbody></table></div>` : P.empty('No one is low here', 'Every SE scores 50 or more on this parameter.', 'check') }; };
  // 24 Nov user: coaching list back (CM-40) · SEs consistently behind (central rule: 2+ weeks in a row under 80% of target),
  // with the pattern (their two weakest health parameters) and a coaching status the CM sets
  const CO = (P.S.coach = P.S.coach || {});
  const coachRows = () => { const wk = +(P.cfg ? P.cfg('pip_flag_wk') : 2) || 2; const pct = +(P.cfg ? P.cfg('pip_pct') : 0.8) || 0.8;
    return P.ses().filter((x) => !away(x)).filter((x) => { const lw = x.p.lweek || {}, tw = x.p.week || {}; const a = lw.tgt ? lw.gmv / lw.tgt : 1, b = tw.tgt ? tw.gmv / tw.tgt : 1; return wk <= 2 ? a < pct && b < pct && (x.pace || 1) < pct : a < pct && b < pct; })
      .map((x) => { const H = P.seHealth ? P.seHealth(x) : { PAR: [] }; const weak = H.PAR.slice().sort((p1, p2) => p1.v - p2.v).slice(0, 2); return { s: x, weak, st: CO[x.id] || 'flagged', pace: x.pace || 0 }; }).sort((p1, p2) => p1.pace - p2.pace); };
  const coachSection = () => { const xs = coachRows(); const L = { flagged: 'Flagged', planned: 'Coaching planned', improved: 'Improved' };
    return `<section class="card t2-co"><div class="t2-hph"><h3 title="Under ${P.pct(+(P.cfg ? P.cfg('pip_pct') : 0.8) || 0.8)} of target ${+(P.cfg ? P.cfg('pip_flag_wk') : 2) || 2} weeks in a row · ${xs.length} SE${xs.length === 1 ? '' : 's'}">Coaching list</h3></div>
      ${xs.length ? `<div class="t2-mt"><table class="t2-tbl"><thead><tr><th>SE</th><th>Month pace</th><th>Pattern</th><th>Status</th><th>Action</th></tr></thead><tbody>${xs.map((r) => `<tr><td>${who(r.s, esc(P.storeName(r.s.store)))}</td><td class="num"><b class="${r.pace < 0.7 ? 'neg' : ''}">${P.pct(r.pace)}</b></td><td>${r.weak.length ? 'Weakest on ' + r.weak.map((w) => esc(w.l.toLowerCase())).join(' and ') : '—'}</td><td><span class="t2-cst ${r.st}">${L[r.st]}</span></td><td class="act">${r.st === 'flagged' ? `<button type="button" class="btn sm" data-act="t2coach" data-se="${r.s.id}" data-v="planned">Plan coaching</button>` : r.st === 'planned' ? `<button type="button" class="btn sm" data-act="t2coach" data-se="${r.s.id}" data-v="improved">Mark improved</button>` : `<button type="button" class="btn sm" data-act="t2coach" data-se="${r.s.id}" data-v="flagged">Reopen</button>`}</td></tr>`).join('')}</tbody></table></div>` : P.empty('No one to coach right now', 'No SE has been behind target two weeks in a row.', 'check')}</section>`; };
  P.A.t2coach = (d) => { CO[d.se] = d.v; P.toast(d.v === 'planned' ? 'Coaching planned · it shows on the SE profile' : d.v === 'improved' ? 'Marked improved' : 'Back on the coaching list'); };
  // 24 Nov user: reassign a deactivated SE's customers (CM-39) · the one reassignment the client lets the CM make.
  // Sample: one SE deactivated 2 days ago; each customer gets a suggested SE (same dark store, lightest book); an override needs a reason.
  const RA = (P.S.reas = P.S.reas || { done: false, pick: {}, why: {} });
  const deact = () => { const st = (D.stores || []).find((x) => P.ses().some((y) => y.store === x.id && !away(y))) || {}; const pool = (D.mechanics || []).filter((m) => m.store === st.id).slice(0, 12);
    const team = P.ses().filter((y) => y.store === st.id && !away(y)).sort((a1, b1) => (a1.mechs || []).length - (b1.mechs || []).length);
    return { name: 'Vikram Sethi', id: 'SE-0399', store: st.id, since: 2, cust: pool.map((m, i) => ({ m, sug: team[i % Math.max(1, team.length)] })), team }; };
  const reasCard = () => { if (RA.done) return ''; const X = deact(); if (!X.cust.length) return '';
    return `<section class="card t2-ra"><div><b>${esc(X.name)} was deactivated ${X.since} days ago</b><span>${X.cust.length} customers in ${esc(P.storeName(X.store))} have no SE. Unassigned for over 48 hours goes to the VP.</span></div><button type="button" class="btn primary sm" data-act="modal" data-n="t2ra">Reassign ${X.cust.length} customers</button></section>`; };
  P.modals.t2ra = () => { const X = deact(); const opts = (cur) => X.team.map((y) => `<option value="${y.id}" ${y.id === cur ? 'selected' : ''}>${esc(y.name)} · ${(y.mechs || []).length} customers</option>`).join('');
    return { title: `Reassign ${esc(X.name)}'s customers`, sub: `${X.cust.length} customers · suggested SE is in the same dark store with the lightest book · a change needs a reason`, wide: true,
      body: `<div class="t2-mt"><table class="t2-tbl"><thead><tr><th>Customer</th><th>Suggested SE</th><th>Reason if changed</th></tr></thead><tbody>${X.cust.map((c) => { const cur = RA.pick[c.m.id] || (c.sug || {}).id; const chg = c.sug && cur !== c.sug.id;
        return `<tr><td><b>${esc(c.m.name)}</b><div class="small muted">${c.m.lastOrderDays == null ? 'Never ordered' : 'Last order ' + c.m.lastOrderDays + ' d ago'}</div></td><td><select class="inp" data-ch="t2raP" data-m="${c.m.id}">${opts(cur)}</select></td><td>${chg ? `<input class="inp" data-in="t2raW" data-m="${c.m.id}" placeholder="Why this SE?" value="${esc(RA.why[c.m.id] || '')}">` : '<span class="muted">Not needed</span>'}</td></tr>`; }).join('')}</tbody></table></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="t2raGo">Confirm reassignment</button>` }; };
  P.C.t2raP = (v, el) => { RA.pick[el.dataset.m] = v; };
  P.I.t2raW = (v, el) => { RA.why[el.dataset.m] = v; return false; };
  P.A.t2raGo = () => { const X = deact(); const miss = X.cust.filter((c) => c.sug && RA.pick[c.m.id] && RA.pick[c.m.id] !== c.sug.id && !String(RA.why[c.m.id] || '').trim()); if (miss.length) { P.toast(`Add a reason for ${miss.length} changed SE${miss.length === 1 ? '' : 's'}`, { err: 1 }); return false; }
    RA.done = true; P.S.modal = null; P.toast(`${X.cust.length} customers reassigned · each SE is told in the app`); };
  const orig = rc.render;
  rc.render = function (R) {
    const html = orig.apply(this, arguments);
    if (!(R && R.q && R.q.nv === '1')) return html;
    let h = html;
    if (R.q.view === 'attendance') { try { const i = h.indexOf('<div class="tm-stick'); let e = -1; if (i >= 0) { const re = /<div\b|<\/div>/g; re.lastIndex = i; let dpt = 0, mm; while ((mm = re.exec(h))) { dpt += mm[0] === '</div>' ? -1 : 1; if (!dpt) { e = mm.index + 6; break; } } } /* 25 Nov user: reassigning a deactivated SE's customers lives only in Customers › Open Pool */ void e; } catch (e2) { /* keep the page */ } }
    if (R.q.view === 'compare') { try { h = h + coachSection(); } catch (e) { /* keep the page */ } }
    if (R.q.view === 'summary') { try { const i = h.indexOf('<div class="tbl-wrap tm-tbl ts7-tbl'); let e = -1; if (i >= 0) { const re = /<div\b|<\/div>/g; re.lastIndex = i; let dpt = 0, mm; while ((mm = re.exec(h))) { dpt += mm[0] === '</div>' ? -1 : 1; if (!dpt) { e = mm.index + 6; break; } } } h = e > 0 ? h.slice(0, e) + hpSection() + h.slice(e) : h + hpSection(); } catch (e) { /* keep the page */ } }
    try {
      const G = groups(P.ses()); const n = G.list.reduce((a, g) => a + g.xs.length, 0);
      h = swapSection(h, '<section class="card tm5-c ts7-rec', needsYou(G));
      h = swapSection(h, '<section class="card av-iv av3', '');
      h = swapSection(h, '<section class="cx-aid cx-oi av3', '');
      // "Needs attention" KPI = the list's count
      const k = h.indexOf('Needs attention</span>');
      if (k > 0) { const b = h.indexOf('<b class="num">', k); const e = b > 0 ? h.indexOf('</b>', b) : -1;
        if (b > 0 && e > 0) h = h.slice(0, b) + `<b class="num">${P.num(n)}` + h.slice(e);
        const f = h.indexOf('<div class="c5-pace">', k); const fe = f > 0 ? h.indexOf('</div>', f) : -1;
        if (f > 0 && fe > 0) h = h.slice(0, f) + `<div class="c5-pace"><span class="${G.crit ? 'tm-neg' : ''}">Critical · <b>${P.num(G.crit)}</b></span>` + h.slice(fe); }
      const kb = h.indexOf('Behind expected pace</span>');
      if (kb > 0) { const b = h.indexOf('<b class="num">', kb); const e = b > 0 ? h.indexOf('</b>', b) : -1;
        if (b > 0 && e > 0) h = h.slice(0, b) + `<b class="num">${P.num(G.behindGmv)}` + h.slice(e);
        const f = h.indexOf('<div class="c5-pace">', kb); const fe = f > 0 ? h.indexOf('</div>', f) : -1;
        if (f > 0 && fe > 0) h = h.slice(0, f) + `<div class="c5-pace"><span class="${G.farGmv ? 'tm-neg' : ''}">Far behind · <b>${P.num(G.farGmv)}</b></span>` + h.slice(fe); }
      // Team composition on the four accountable numbers (the stacked cohort bar above it stays)
      const ca = h.indexOf('<div class="tm14-ct tm-ct5'); if (ca > 0) { const se = sectionEnd(h, h.lastIndexOf('<section', ca)); if (se > ca) h = h.slice(0, ca) + compTable(P.ses()) + '</section>' + h.slice(se); }
      // Territory check-ins out of scheduled SEs
      { const m = h.match(/<div class="ai-sum tm-ins"[\s\S]*?<\/div>/); const tp = h.indexOf('<h2>Territory performance</h2>');
        if (m && tp > 0) { const tw = h.indexOf('<div class="tbl-wrap', tp); if (tw > 0 && m.index < tp) { h = h.slice(0, tw) + m[0] + h.slice(tw); h = h.slice(0, m.index) + h.slice(m.index + m[0].length); } } } // AI line under the header row, above the table
      h = h.replace(/(<div class="ai-sum tm-ins"[\s\S]*?)<button class="linkbtn tm-ins-l" (data-act="modal" data-n="nudge"[^>]*)>[\s\S]*?<\/button><button class="linkbtn tm-ins-l"[\s\S]*?<\/button>/, '$1<button type="button" class="btn sm t2-ins-cta" $2>Take action</button>');
      const ta = h.indexOf('Territory performance'); if (ta > 0) { const ts = h.lastIndexOf('<section', ta); const te = sectionEnd(h, ts); if (ts > 0 && te > ts) h = h.slice(0, ts) + fixTerritory(h.slice(ts, te)) + h.slice(te); }
      // Total SEs: leave and weekly off named separately
      const kt = h.indexOf('Total SEs</span>');
      if (kt > 0) { const f = h.indexOf('<div class="c5-pace">', kt); const fe = f > 0 ? h.indexOf('</div>', f) : -1; const ss = P.ses();
        const lv = ss.filter((s) => s.att.status === 'leave').length, off = ss.filter((s) => s.att.status === 'off').length;
        if (f > 0 && fe > 0) h = h.slice(0, f) + `<div class="c5-pace"><span>Working · <b>${P.num(ss.length - lv - off)}</b></span>` + h.slice(fe); }
      // All SEs: no "+N more"; the AI names the 3 to act on first, above the table
      h = h.replace(/ · \+\d+ more/g, '');
      // Performance insights: one-line "Why:" AI, and Team effectiveness rebuilt as the four drivers
      h = shortenAI(h);
      { const te = h.indexOf('<h3>Team effectiveness</h3>'); const tr0 = h.indexOf('<section class="cc5 s6 pi2-trend');
        if (te > 0 && tr0 > 0) { const ts = h.lastIndexOf('<section', te); const tend = sectionEnd(h, ts);
          if (ts > tr0 && tend > ts) { whyCard(); h = h.slice(0, ts) + h.slice(tend);
            // 18 Nov user: "why the team is behind" folds into "What the numbers say"; that card and Team GMV share the first row,
            // the two other graphs the second row
            const ga = h.indexOf('<section class="cc5 s6 pi2-gmv'); let gmv = ''; if (ga > 0) { const ge = sectionEnd(h, ga); if (ge > ga) { gmv = h.slice(ga, ge); h = h.slice(0, ga) + h.slice(ge); } }
            const tr1 = h.indexOf('<section class="cc5 s6 pi2-trend'); h = h.slice(0, tr1) + sumCard(h) + gmv + h.slice(tr1); } }
        // graph AI lines open on click (✦ in the card header; the page blurs), not printed under the graph
        h = h.replace(/(<section class="cc5 s6 (?:pi2-trend|pi2-tgt|pi2-gmv)[\s\S]*?<div class="pi2-cht"><h3>[\s\S]*?<\/h3>)([\s\S]*?)<div class="c5-ai c5-ai-foot pi2-ai pi3-ai">([\s\S]*?)<\/div>/g, (m0, head, mid, inner) => { const t = (inner.match(/<span class="pi3-t">([\s\S]*?)<\/span><span class="pi3-r">/) || [])[1]; return t && P.kai ? head + P.kai(t) + mid : head + mid; }); }
      h = h.replace(/<span class="tmx-pri [a-z]+ pi3-tag">Below half the team<\/span>/g, '');
      // 18 Nov user: tags must say what they compare with; the trend card's bare "Behind" compares with nothing
      h = h.replace(/(<section class="cc5 s6 pi2-trend[\s\S]*?)<span class="tmx-pri [a-z]+ pi3-tag">[^<]*<\/span>/, '$1');
      // leaderboard AI titles in plain words (18 Nov user: "bottom five are short on conversion … should be a little better")
      h = h.replace(/Bottom (\d+) are short on conversion/g, '$1 SEs rarely turn visits into orders').replace(/Bottom (\d+) are short on visits/g, '$1 SEs finish too few of their visits')
        .replace(/Learn from ([^<]+?)(<\/b>)/g, '$1 is the one to learn from$2').replace(/Review bottom (\d+)/g, 'See the $1');
      h = h.replace(/(<div class="pi3-lbc"><b>[\s\S]*?<\/b>)<p>[\s\S]*?<\/p>/g, '$1'); // leaderboard AI: the headline only, no subtext
      // SE cards (18 Nov user): the list's figures are back on every card; the AI line is no longer printed on the card,
      // it opens on click (✦ Why?) with the page blurred, the same interaction as the KPI cards
      h = h.replace(/<article class="tmx"[\s\S]*?<\/article>/g, (art) => {
        const m = art.match(/data-href="#\/se\/(SE-\d+)/); const s = m && D.seById[m[1]]; if (!s) return art;
        const ai = art.match(/<div class="tmx-ai ai">[\s\S]*?<div><b>([^<]*)<\/b>(?:<span>([^<]*)<\/span>)?<\/div><\/div>/);
        art = art.replace(/<div class="tmx-ai[^"]*">[\s\S]*?<div>[\s\S]*?<\/div><\/div>/, '');
        art = art.replace('</header>', '</header>' + cardFigs(s));
        if (ai && P.kaiKey) { const k = P.kaiKey(`<b>${ai[1]}</b>${ai[2] ? ' · ' + ai[2] : ''}`, seL(s.id));
          art = art.replace('<footer class="tmx-f"><span class="sp"></span>', `<footer class="tmx-f"><button type="button" class="btn sm t2-aib" data-act="t2kai" data-k="${k}" title="Why ${esc(first(s))} needs attention">${ic('sparkle', 14)}Why?</button><span class="sp"></span>`); }
        return art; });
      // visit tracking: no View profile button; the SE's name links to the profile
      { const m = h.match(/<a class="btn sm" href="#\/se\/(SE-\d+)[^"]*">View Profile<\/a>/); if (m) { h = h.replace(m[0], '').replace(/(<div class="bx-tkh">[\s\S]*?<div class="who">[\s\S]*?<div>)<b>([^<]*)<\/b>/, `$1<a class="t2-tkn" href="${seL(m[1])}">$2</a>`); } }
      // keep every link and tab on the new page
      h = h.replace(/(["'])#\/team\?(?!nv=1)/g, '$1#/team?nv=1&').replace(/(["'])#\/team\1/g, '$1#/team?nv=1$1');
      h = h.replace(/(["'])#\/se\/(SE-\d+)\?(?!nv=1)/g, '$1#/se/$2?nv=1&').replace(/(["'])#\/se\/(SE-\d+)\1/g, '$1#/se/$2?nv=1$1');
    } catch (e) { return html; }
    if (typeof document !== 'undefined') setTimeout(() => { try { document.querySelectorAll('.nav a').forEach((a) => { const hr = a.getAttribute('href'); if (hr === '#/team') a.classList.add('on'); }); } catch (e) { /* headless */ } }, 0);
    return `<div class="t2v">${h}</div>`;
  };

  /* ===== 10 Dec user: My Team rework =====
     · KPIs: Checked in · Not checked in · On leave · Behind expected pace. Today and Yesterday are that day's counts; Last 7
       days, Week and MTD are the average per working day (Mon to Sat, the days the monthly target is spread over), with the
       day that stood out named under the number. Every card opens the day-by-day breakdown.
     · Team by cohort (40%): donut + cohort rows; the selected cohort shows its four target KPIs against the pace expected by now.
     · Needs your attention (60%): every reason, critical first, scrolling inside the card; View All on the title line;
       a group opens its SEs (Call / Nudge per row), the group button acts on the whole group.
     · All SEs: Needs attention moves next to Action and shows every tag (compact, no dot).
     · Territory summary: one rebuilt table on the table spacing system; Team health by parameter removed.
     · Performance insights: Team GMV and Sales vs target removed (they live in Sales Analytics); What the numbers say 35% beside
       SEs on expected pace; new Team by city card.
     · Attendance & availability tab removed (Live Tracking covers it); its address opens All SEs. */
  {
    const S4 = (P.S.tm4 = P.S.tm4 || { coh: null, tg: 'store' });
    const PK = () => { const k = P.per().key; return ['today', 'yday', 'l7', 'week', 'mtd'].includes(k) ? k : 'mtd'; };
    const DOM = () => D.now.getDate();
    const rng = (a, b) => { const xs = []; for (let d = a; d <= b; d++) xs.push(d); return xs; };
    const dDate = (d) => new Date(D.now.getTime() - d * 864e5);
    const isSun = (d) => dDate(d).getDay() === 0;
    const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dLbl = (d) => (d === 0 ? 'Today' : d === 1 ? 'Yesterday' : DOW[dDate(d).getDay()] + ' ' + dDate(d).getDate());
    const daysOf = (k) => (k === 'today' ? [0] : k === 'yday' ? [1] : k === 'l7' ? rng(0, Math.min(6, DOM() - 1)) : k === 'week' ? rng(0, Math.max(0, ((D.week && D.week.day) || 1) - 1)) : rng(0, DOM() - 1));
    // a day's attendance: P on time · L late · A not checked in · LV leave · WO weekly off (today from the live status)
    const dSt = (s, d) => { if (!d) { const a = s.att.status; return a === 'in' ? 'P' : a === 'late' ? 'L' : a === 'leave' ? 'LV' : a === 'off' ? 'WO' : 'A'; } return (s.att30 || [])[29 - d] || 'WO'; };
    // a day's GMV per SE: the order records of that day, scaled so the month adds up to the SE's month-to-date GMV
    let GC = null;
    const gmvDay = (s, d) => { if (!d) return P.pv(s, 'gmv', 'today');
      if (!GC || GC.n !== (D.orders || []).length) { GC = { n: (D.orders || []).length, m: {} }; const n = DOM();
        (D.orders || []).forEach((o) => { if (!o.se || o.kam || o.status === 'Cancelled' || o.daysAgo < 1 || o.daysAgo >= n) return; const a = (GC.m[o.se] = GC.m[o.se] || new Array(n).fill(0)); a[o.daysAgo] += o.amount || 0; });
        Object.keys(GC.m).forEach((id) => { const s = D.seById[id]; const a = GC.m[id]; const t = a.reduce((x, y) => x + y, 0); const sc = s && t ? Math.max(0, P.pv(s, 'gmv', 'mtd') - P.pv(s, 'gmv', 'today')) / t : 0; GC.m[id] = a.map((x) => x * sc); }); }
      return ((GC.m[s.id] || [])[d]) || 0; };
    const hasT = (s) => !!(s.target && s.target.gmv) && s.band !== 'new';
    // behind on a day: under 90% of the GMV due that day (today: due by now; earlier days: the monthly target ÷ working days)
    const behindOn = (s, d) => { if (!d) { const t = P.pv(s, 'tgt', 'today'); return t > 0 && P.pv(s, 'gmv', 'today') / t < BEH; } return gmvDay(s, d) < BEH * (s.target.gmv / (D.monthDays || 25)); };
    const dayAgg = (ses, d) => { const c = { d, sch: 0, cin: 0, late: 0, nci: 0, lv: 0, wo: 0, beh: 0, behN: 0, sun: d > 0 && isSun(d) };
      ses.forEach((s) => { const x = dSt(s, d); if (x === 'WO') { c.wo++; return; } if (x === 'LV') { c.lv++; return; } c.sch++;
        if (x === 'P' || x === 'L') { c.cin++; if (x === 'L') c.late++; } else c.nci++;
        if (!c.sun && hasT(s) && behindOn(s, d)) c.beh++; });  /* 10 Dec user: behind counts everyone scheduled to work, checked in or not */
      return c; };
    const perAgg = (ses, k) => { const all = daysOf(k).map((d) => dayAgg(ses, d)); const multi = all.length > 1; const ds = multi ? all.filter((x) => !x.sun) : all; const avg = (f) => (ds.length ? ds.reduce((a, x) => a + f(x), 0) / ds.length : 0);
      return { k, ds, multi, sch: avg((x) => x.sch), cin: avg((x) => x.cin), late: avg((x) => x.late), nci: avg((x) => x.nci), lv: avg((x) => x.lv), wo: avg((x) => x.wo), beh: avg((x) => x.beh), behN: avg((x) => x.behN) }; };
    /* 24 Dec user: "why is it 1.8 not checked in, how is it even possible": people are whole numbers everywhere, also as a daily average */
    const fa = (v) => P.num(Math.round(v));
    /* checked in / scheduled as whole people: red never sits next to a full count (2.5 of 2.8 reads 2 / 3) */
    const inOf = (A) => { const t = Math.round(A.sch); let c = Math.min(t, Math.round(A.cin)); if (t && c === t && A.cin / A.sch < BEH) c = t - 1; return [c, t]; };
    const PERL = { today: 'Today', yday: 'Yesterday', l7: 'Last 7 days', week: 'This week', mtd: 'Month to date' };

    /* ---- KPI row ---- */
    const KD = {
      cin: { l: 'Checked in', icon: 'clock', f: (x) => x.cin, lo: true, t: 'SEs who checked in, on time or late, out of the SEs scheduled to work (leave and weekly off not counted)' },
      nci: { l: 'Not checked in', icon: 'alert', f: (x) => x.nci, t: 'Scheduled to work, no check-in (leave and weekly off not counted)' },
      lv: { l: 'On leave', icon: 'calendar', f: (x) => x.lv, t: 'SEs on approved leave' },
      beh: { l: 'Behind expected pace', icon: 'trenddn', f: (x) => x.beh, t: 'SEs scheduled to work (checked in or not) whose GMV is under 90% of the GMV due that day (today: due by now). New SEs and SEs without a target are never counted as behind' },
    };
    /* 10 Dec user (2nd review): value / total with the total small and grey, no subtext. Checked in, Not checked in and Behind are
       out of the SEs scheduled to work (leave and weekly off not counted); On leave is out of the whole team. Longer periods show the
       daily average, said in the label. */
    const kpiRow = (ses) => { const k = PK(); const A = perAgg(ses, k); const m = A.multi;
      /* checked in + not checked in always add up to the scheduled SEs */
      const [ci, sc] = [Math.round(A.cin), Math.round(A.sch)]; const show = { cin: ci, nci: Math.max(0, sc - ci), lv: Math.round(A.lv), beh: Math.round(A.beh) };
      const of = { cin: A.sch, nci: A.sch, lv: ses.length, beh: A.sch };
      const card = (key) => { const v = KD[key].f(A); const tone = (key === 'nci' || key === 'beh') && v >= 0.5 ? 'crit' : '';
        /* 23 Dec, Figma "Final · My Team" (Main KPI): value / total, a progress bar and an On pace / Behind pace line. Longer periods
           still show the daily average (said in the tooltip and the pop-up), without "a day" beside the number. */
        const sh = of[key] > 0 ? v / of[key] : 0; const ok = key === 'cin' ? sh >= BEH : sh <= 0.1;
        return P.kpiCard({ l: KD[key].l, icon: KD[key].icon, v: `${P.num(show[key])}<small class="t4-of">/ ${fa(of[key])}</small>`, foot: [], tone, t: `${KD[key].t}. ${m ? 'Average per working day (Mon to Sat), ' + PERL[k].toLowerCase() : PERL[k]}. Click to see the SEs.` })
          .replace('<div class="c5-pace"></div>', `<span class="tg2-cb" hidden><i style="width:${(Math.min(1, sh) * 100).toFixed(1)}%"></i></span><span class="ov-kw" hidden>${ok ? 'On pace' : 'Behind pace'}</span>${m ? '<span class="t4-avg" hidden>Daily average</span>' : ''}`)
          .replace(/^<div class="cc5 c5-kpi s3 c5-kpi-static/, `<div role="button" tabindex="0" data-act="modal" data-n="t4k" data-k="${key}" class="cc5 c5-kpi s3 c5-kpi-static t4-kc`); };
      return `<div class="c5-row tm-kpis6 tm12-kpis t4-kpis">${['cin', 'nci', 'lv', 'beh'].map(card).join('')}</div>`; };
    /* 24 Dec, Figma "Pop-up content/My Team": every row keeps its call and nudge buttons, also when the SE is on leave or off today */
    P.modals.t4k = (m) => { const key = KD[m.k] ? m.k : 'cin'; const k = PK(); const ses = P.ses(); const A = perAgg(ses, k);
      if (!A.multi) { const d = A.ds[0] ? A.ds[0].d : 0;
        const xs = ses.filter((s) => { const x = dSt(s, d); return key === 'cin' ? x === 'P' || x === 'L' : key === 'nci' ? x === 'A' : key === 'lv' ? x === 'LV' : x !== 'WO' && x !== 'LV' && hasT(s) && !(d && isSun(d)) && behindOn(s, d); });
        const det = (s) => { const x = dSt(s, d); if (key === 'beh') { const due = d ? s.target.gmv / (D.monthDays || 25) : P.pv(s, 'tgt', 'today'); return vt(gmvDay(s, d), due, P.inr) + ` <small class="t2-dim">due ${d ? 'that day' : 'by now'}</small>`; }
          if (key === 'cin') return x === 'L' ? '<span class="t4-tag act">Late</span>' : 'On time'; if (key === 'lv') return 'On leave'; return d ? 'No check-in' : 'Not checked in yet'; };
        return { title: `${KD[key].l} · ${esc(dLbl(d))}`, sub: `${P.num(xs.length)} SE${xs.length === 1 ? '' : 's'}`, wide: true,
          body: xs.length ? `<div class="t2-mt"><table class="t2-tbl"><thead><tr><th>SE</th><th>Detail</th><th>Action</th></tr></thead><tbody>${xs.map((s) => `<tr><td>${who(s, esc(P.storeName(s.store).replace(/ \(.*\)/, '')))}</td><td>${det(s)}</td><td class="act">${actBtns(s, '')}</td></tr>`).join('')}</tbody></table></div>` : P.empty('No one here', 'No SE matches this on that day.', 'check') }; }
      /* 24 Dec user: "clicking on each should open a list of people checked in / not checked in etc, based on the KPI": longer periods list
         every SE it happened to, with how many of their working days and which days. (It was a day-by-day table; Team attendance has the days.) */
      const hitOn = (s, x) => { const st = dSt(s, x.d); return key === 'cin' ? st === 'P' || st === 'L' : key === 'nci' ? st === 'A' : key === 'lv' ? st === 'LV' : st !== 'WO' && st !== 'LV' && hasT(s) && !x.sun && behindOn(s, x.d); };
      const rows = ses.map((s) => { const hit = A.ds.filter((x) => hitOn(s, x)).map((x) => x.d); const w = A.ds.filter((x) => { const st = dSt(s, x.d); return st !== 'WO' && st !== 'LV'; }).length; return { s, hit, w, late: A.ds.filter((x) => dSt(s, x.d) === 'L').length }; }).filter((x) => x.hit.length)
        .sort((a, b) => (key === 'cin' ? a.hit.length / a.w - b.hit.length / b.w : b.hit.length - a.hit.length) || a.s.name.localeCompare(b.s.name));
      const days = (xs) => { const l = xs.slice(0, 4).map(dLbl).join(', '); return `<span title="${esc(xs.map(dLbl).join(', '))}">${esc(l)}${xs.length > 4 ? ` +${xs.length - 4} more` : ''}</span>`; };
      const now = (s) => ({ P: 'Checked in', L: 'Checked in late', A: 'Not checked in', LV: 'On leave', WO: 'Week off' })[dSt(s, 0)];
      const COL = { cin: ['Days checked in', 'Late days', (r) => (r.late ? P.num(r.late) : 'None')], nci: ['Days not checked in', 'Which days', (r) => days(r.hit)], lv: ['Days on leave', 'Which days', (r) => days(r.hit)], beh: ['Days behind pace', 'GMV so far', (r) => vt(sv(r.s, 'gmv'), sv(r.s, 'tgt'), P.inr)] }[key];
      const n = (r) => (key === 'lv' ? `<span class="t2-vt"><b>${P.num(r.hit.length)}</b></span>` : `<span class="t2-vt"><b>${P.num(r.hit.length)}</b><small>/ ${P.num(r.w)}</small></span>`);
      const avg = key === 'nci' ? Math.max(0, Math.round(A.sch) - Math.round(A.cin)) : Math.round(KD[key].f(A));
      const did = { cin: 'checked in', nci: 'missed check-in', lv: 'were on leave', beh: 'were behind pace' }[key];
      return { title: `${KD[key].l} · ${esc(PERL[k])}`, sub: `${P.num(rows.length)} SE${rows.length === 1 ? '' : 's'} ${did} on at least one of ${A.ds.length} working days · daily average ${P.num(avg)}`, wide: true,
        body: rows.length ? `<div class="t2-mt"><table class="t2-tbl t4-pl"><thead><tr><th>SE</th><th>${COL[0]}</th><th>${COL[1]}</th><th>Today</th><th>Action</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${who(r.s, esc(P.storeName(r.s.store).replace(/ \(.*\)/, '')))}</td><td>${n(r)}</td><td>${COL[2](r)}</td><td>${now(r.s)}</td><td class="act">${actBtns(r.s, '')}</td></tr>`).join('')}</tbody></table></div>` : P.empty('No one here', 'No SE matches this in the period.', 'check') }; };

    /* ---- Team by cohort ---- */
    const cohKs = (xs) => [
      { l: 'GMV', a: sum(xs, (s) => sv(s, 'gmv')), e: sum(xs, (s) => sv(s, 'tgt')), f: P.inr },
      { l: 'Partnr GMV', a: sum(xs, (s) => sv(s, 'partnr')), e: sum(xs, (s) => sv(s, 'ptgt')), f: P.inr },
      { l: 'Qualifying orders', a: sum(xs, (s) => sv(s, 'qorders')), e: sum(xs, qT), f: (v) => P.num(Math.round(v)) },
      { l: 'New customers', a: sum(xs, (s) => sv(s, 'newc')), e: sum(xs, newT), f: (v) => P.num(Math.round(v)) },
      { l: 'Reactivated', a: sum(xs, (s) => sv(s, 'react')), e: sum(xs, reactT), f: (v) => P.num(Math.round(v)) },
    ].map((x) => Object.assign(x, { p: x.e > 0 ? x.a / x.e : null }));
    /* 10 Dec user (2nd review): a bigger donut whose slices are the cohort switch (hover shows a cohort, click keeps it); the
       cohort's five targets as tiles (label, value / expected by now, one bar), not long bar rows. */
    /* 11 Dec user: the design-system progress bar everywhere on My Team (component 41:24): 8 tall, 2px corners, #edf1f7 track,
       gradient state fill by pace: green 90%+, amber 60 to 90%, red under 60% */
    P.dsBar = (p, t) => { const r = p == null ? null : Math.round(p * 100) / 100; const k = r == null ? 'n' : r < 0.6 ? 'r' : 'b'; /* 21 Dec user: blue, and red only when behind pace; orange, yellow and green are cohort colours here */
      return `<span class="ds-pbar ${k}"${t ? ` title="${esc(t)}"` : ''}><i style="width:${p == null ? 0 : (Math.min(1, p) * 100).toFixed(1)}%"></i></span>`; };
    const stC = (p) => (p == null ? '#c3cad6' : rp(p) < 0.6 ? '#d9443a' : rp(p) < BEH ? '#e8833a' : '#2fa36b');
    /* 11 Dec user: each cohort slice is a gradient of its colour; the chosen slice sits further out and the rest fade, so the choice shows */
    const tint = (hex, k) => { const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16); const m = (c) => Math.round(c + (255 - c) * k); return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255)})`; };
    const donut4 = (rows, N, sel) => { const R = 90, W = 24, C = 100; let a0 = -Math.PI / 2; const gap = rows.length > 1 ? 0.025 : 0;
      const arc = (a1, a2, ro, ri) => { const p = (r, a) => [(C + r * Math.cos(a)).toFixed(2), (C + r * Math.sin(a)).toFixed(2)]; const lg = a2 - a1 > Math.PI ? 1 : 0; const [x1, y1] = p(ro, a1), [x2, y2] = p(ro, a2), [x3, y3] = p(ri, a2), [x4, y4] = p(ri, a1);
        return `M${x1} ${y1}A${ro} ${ro} 0 ${lg} 1 ${x2} ${y2}L${x3} ${y3}A${ri} ${ri} 0 ${lg} 0 ${x4} ${y4}Z`; };
      const defs = rows.map((r, i) => `<linearGradient id="t4g${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${tint(r.col, 0.45)}"/><stop offset="1" stop-color="${r.col}"/></linearGradient>`).join('');
      const paths = rows.map((r, i) => { const sw = (r.n / Math.max(1, N)) * Math.PI * 2; const a1 = a0 + gap / 2, a2 = a0 + Math.max(sw - gap / 2, gap); a0 += sw; const on = r === sel; const ro = R, ri = R - W; /* 23 Dec Figma: same width; the chosen cohort solid, the rest pale */
        const d = rows.length === 1 ? `M${C} ${C - ro}A${ro} ${ro} 0 1 1 ${C - 0.01} ${C - ro}L${C - 0.01} ${C - ri}A${ri} ${ri} 0 1 0 ${C} ${C - ri}Z` : arc(a1, a2, ro, ri);
        return `<path d="${d}" fill="${on ? r.col : tint(r.col, 0.62)}" class="t4-sl${on ? ' sel' : ''}" data-act="t4coh" data-c="${esc(r.c)}" data-l="${esc(r.l)}" data-n="${r.n}" data-sh="${Math.round((r.n / Math.max(1, N)) * 100)}%" tabindex="0" role="radio" aria-checked="${on}" aria-label="${esc(r.l)}: ${r.n} SEs"></path>`; }).join('');
      return `<svg class="t4-dsvg" viewBox="0 0 200 200" width="184" height="184" role="radiogroup" aria-label="Cohorts"><defs>${defs}</defs>${paths}</svg>`; };
    /* 23 Dec, Figma "Final · My Team" (Progress row): name, bar with the due-by-now line, value / expected by now, percent.
       The bar is the share of the month's target done; the dark line is where it should be by now. */
    const cohTiles = (r) => { const fr = Math.max(0.05, Math.min(1, (D.elapsedDays || 1) / (D.monthDays || 25)));
      const tn = (p) => (p == null ? '' : rp(p) < 0.6 ? 'bad' : rp(p) < BEH ? 'warn' : 'good');
      return `<div class="t4-cp tf-cp" data-cp="${esc(r.c)}"><div class="t4-cph"><b>${esc(r.l)}${r.c === 'None' ? '' : ' cohort'}</b><span>${P.num(r.n)} SEs · against what’s expected by now</span></div>
        <div class="tf-prs">${r.ks.map((x) => `<div class="tf-pr" title="${esc(x.l)}: ${esc(x.f(x.a))} of ${esc(x.f(x.e))} expected by now"><span class="tf-prl">${esc(x.l)}</span>
          <span class="tf-prb"><span class="tf-prt"><i class="${tn(x.p)}" style="width:${x.p == null ? 0 : (Math.min(1, x.p * fr) * 100).toFixed(1)}%"></i></span><span class="tf-prd" style="left:${(fr * 100).toFixed(1)}%"></span></span>
          <span class="tf-prv"><b>${x.f(x.a)}</b><small>/ ${x.f(x.e)}</small></span><b class="tf-prp ${tn(x.p)}">${x.p == null ? 'N/A' : P.pct(x.p)}</b></div>`).join('')}</div></div>`; };
    const cohCard = (ses) => {
      const rows = ['Yellow', 'Orange', 'Blue', 'Green', 'None'].map((c) => { const xs = ses.filter((s) => s.cohort === c); const ks = cohKs(xs); const ps = ks.map((x) => x.p).filter((x) => x != null);
        return { c, l: c === 'None' ? 'No target' : c, xs, n: xs.length, col: c === 'None' ? '#c3cad6' : (D.cohorts[c] || {}).color || '#9aa3b8', ks, avg: ps.length ? ps.reduce((a, b) => a + b, 0) / ps.length : 9 }; }).filter((r) => r.n);
      if (!rows.length) return `<section class="card t4-coh"><div class="t4-h"><h3>Team by cohort</h3></div>${P.empty('No SEs match these filters', 'Clear a page filter to see the cohorts.', 'users')}</section>`;
      const sel = rows.find((r) => r.c === S4.coh) || rows.filter((r) => r.c !== 'None').sort((a, b) => a.avg - b.avg)[0] || rows[0];
      const N = ses.length; const sh = (n) => Math.round((n / Math.max(1, N)) * 100) + '%';
      return `<section class="card t4-coh"><div class="t4-h"><h3>Team by cohort</h3></div>
        <div class="t4-cb"><div class="t4-dn">${donut4(rows, N, sel)}<span class="t4-dc" data-def="${P.num(N)}|SEs"><b>${P.num(N)}</b><small>SEs</small></span></div>
          <div class="t4-cl" role="radiogroup" aria-label="Cohort">${rows.map((r) => `<button type="button" class="t4-cr${r === sel ? ' on' : ''}" role="radio" aria-checked="${r === sel}" data-act="t4coh" data-c="${esc(r.c)}" style="--c:${r.col}"><i class="t4-sw"></i><span>${esc(r.l)}${r.c === 'None' ? '' : ' cohort'}</span><span class="tf-sp"></span><b class="cn">${P.num(r.n)}</b><small class="cs">${sh(r.n)}</small></button>`).join('')}</div></div>
        <div class="t4-cps">${cohTiles(sel)}</div></section>`; };
    // 10 Dec user (3rd): a cohort is chosen by clicking its slice; hovering only names it in the centre of the donut
    if (!P._t4hov2) { P._t4hov2 = 1;
      const lab = (dc, l, n, sh) => { if (dc) dc.innerHTML = l == null ? `<b>${esc(dc.dataset.def.split('|')[0])}</b><small>${esc(dc.dataset.def.split('|')[1])}</small>` : `<b>${esc(n)}</b><small>${esc(l)} · ${esc(sh)}</small>`; };
      document.addEventListener('mouseover', (e) => { const el = e.target && e.target.closest && e.target.closest('.t4-coh .t4-sl'); if (el) lab(el.closest('.t4-dn').querySelector('.t4-dc'), el.dataset.l, el.dataset.n, el.dataset.sh); });
      document.addEventListener('mouseout', (e) => { const el = e.target && e.target.closest && e.target.closest('.t4-coh .t4-sl'); if (el && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.t4-sl'))) lab(el.closest('.t4-dn').querySelector('.t4-dc')); }); }
    P.A.t4coh = (d) => { S4.coh = d.c; };

    /* ---- Needs your attention (every reason) ---- */
    /* 10 Dec user (2nd review): only the four team problems: absent 3+ days, no work for 4 hours, check-in not done, checked in
       with nothing logged. No target, incentive or reminder reasons here or in the All SEs column. */
    const KEEP = { x5: 'Absent 3+ days', n4: 'No work 4 hrs', n1: 'Not checked in' };
    const attn = () => { const G = groups(P.ses());
      let L = G.list.filter((g) => g.code && KEEP[g.code]).map((g) => Object.assign({}, g, { sh: KEEP[g.code], pri: 'C', crit: 1 }));
      if (!L.length && !P.ngNeed) L = G.all.filter((d) => d.k === 'absent' || d.k === 'nci').map((d) => Object.assign({}, d, { k: 'x-' + d.k, xs: G.work.filter((s) => d.test(s)), pri: 'C' })).filter((g) => g.xs.length);
      const order = ['x5', 'n4', 'n1']; L.sort((a, b) => order.indexOf(a.code) - order.indexOf(b.code));
      const q = G.all.find((d) => d.k === 'quiet'); const qx = q ? G.work.filter((s) => q.test(s)) : []; if (qx.length) L.push(Object.assign({}, q, { k: 'x-quiet', xs: qx, pri: 'H', crit: 0 }));
      return L; };
    P.t4tags = () => { const m = {}; attn().forEach((g) => g.xs.forEach((s) => { (m[s.id] = m[s.id] || []).push({ k: g.k === 'x-quiet' ? 'quiet' : g.k, sh: g.sh, crit: g.pri === 'C' ? 1 : 0, t: g.t }); })); return m; };
    const grpCta = (g) => { const n = g.xs.length; const call = g.code === 'x5' || g.k === 'absent';
      if (n === 1) return call ? `<button type="button" class="btn sm" data-act="modal" data-n="call" data-se="${esc(g.xs[0].id)}">${ic('phone', 14)}Call ${esc(first(g.xs[0]))}</button>` : nudgeAll(g.xs, g.msg);
      return call ? `<button type="button" class="btn sm" data-act="modal" data-n="t4g" data-k="${esc(g.k)}">${ic('phone', 14)}Call ${P.num(n)} SEs</button>` : nudgeAll(g.xs, g.msg, `Nudge all ${P.num(n)}`); };
    const needsCard = () => { const L = attn(); const ids = new Set(); L.forEach((g) => g.xs.forEach((s) => ids.add(s.id)));
      /* 23 Dec, Figma "Needs attention card" + "Needs attention item": alert icon, title, one line of why, one button. No tags,
         no photos and no View All (Figma). The row still opens the group's SEs. */
      const rows = L.map((g) => `<div class="t4-g tf-na" role="button" tabindex="0" data-act="modal" data-n="t4g" data-k="${esc(g.k)}" aria-label="${esc(g.t)}: see the SEs">
          <span class="tf-nai">${ic('alert', 18)}</span><span class="tf-nat"><b>${esc(g.t)}</b><span>${esc(g.why(g.xs))}</span></span>
          <span class="tf-nab" data-stop="1">${grpCta(g).replace(/<svg[\s\S]*?<\/svg>/, '')}</span></div>`).join('');
      void ids;
      return `<section class="card t4-needs tf-needs"><div class="t4-h tf-nah">${ic('alert', 24)}<h3>Needs your attention</h3></div>
        <div class="t4-gl">${rows || P.empty('No one needs you right now', 'Every SE is checked in, active and on pace.', 'check')}</div></section>`; };
    P.modals.t4g = (m) => { const g = attn().find((x) => x.k === m.k); if (!g) return { title: 'Needs your attention', body: P.empty('No one here any more', 'This group cleared since the page loaded.', 'check') };
      return { title: esc(g.t), sub: `${P.num(g.xs.length)} SE${g.xs.length === 1 ? '' : 's'} · ${esc(g.why(g.xs))}`, wide: true,
        body: `<div class="t2-mt"><table class="t2-tbl"><thead><tr><th>SE</th><th>Detail</th><th>Action</th></tr></thead><tbody>${g.xs.map((s) => `<tr><td>${who(s, esc(P.storeName(s.store).replace(/ \(.*\)/, '')))}</td><td>${g.fig(s)}</td><td class="act">${actBtns(s, g.msg)}</td></tr>`).join('')}</tbody></table></div>`,
        foot: g.xs.length > 1 ? `<div class="t2-mf">${nudgeAll(g.xs, g.msg, `Nudge all ${g.xs.length}`).replace('class="btn sm"', 'class="btn primary"')}</div>` : '' }; };

    /* ---- Territory performance (rebuilt) ---- */
    const rp = (p) => (p == null ? null : Math.round(p * 100) / 100);
    const band = (p) => (p = rp(p), p == null ? ['neu', 'No target'] : p < 0.6 ? ['crit', 'Behind'] : p < BEH ? ['warn', 'Slightly behind'] : ['pos', 'On pace']);
    const terrRows4 = (ses, g) => Object.entries(P.groupBy(ses, (s) => (g === 'city' ? s.city : s.store))).map(([id, xs]) => {
      const A = perAgg(xs, PK()); const sm = (f) => sum(xs, f);
      return { id, xs, n: xs.length, name: g === 'city' ? (D.cityById[id] || {}).name || id : P.storeName(id).replace(/ \(.*\)/, ''), sub: g === 'city' ? `${new Set(xs.map((s) => s.store)).size} dark stores · ${xs.length} SE${xs.length === 1 ? '' : 's'}` : `${(D.cityById[xs[0].city] || {}).name || ''} · ${xs.length} SE${xs.length === 1 ? '' : 's'}`,
        A, gmv: sm((s) => sv(s, 'gmv')), tgt: sm((s) => sv(s, 'tgt')), pg: sm((s) => sv(s, 'partnr')), pt: sm((s) => sv(s, 'ptgt')), q: sm((s) => sv(s, 'qorders')), qt: sm(qT), nw: sm((s) => sv(s, 'newc')), nt: sm(newT), rc: sm((s) => sv(s, 'react')), rt: sm(reactT) }; })
      .map((r) => Object.assign(r, { p: paceOf([[r.gmv, r.tgt], [r.pg, r.pt], [r.q, r.qt], [r.nw, r.nt], [r.rc, r.rt]]) }));
    const cinCell = (A) => `<span class="t2-vt${A.sch && A.cin / A.sch < BEH ? ' neg' : ''}" title="${A.multi ? 'Average per working day' : 'That day'}: checked in / scheduled"><b>${P.num(inOf(A)[0])}</b><small>/ ${P.num(inOf(A)[1])}</small></span>`;
    const achCell = (p) => `<span class="t4-ach"><span class="t4-bar"><i style="width:${p == null ? 0 : (Math.min(1, p) * 100).toFixed(1)}%"></i></span><b class="num${p != null && rp(p) < BEH ? ' neg' : ''}">${p == null ? 'N/A' : P.pct(p)}</b></span>`;
    const stCell = (p) => { const [t, l] = band(p); return `<span class="t4-tag ${t}">${l}</span>`; };
    const nf = (v) => P.num(Math.round(v));
    const WC = { crit: '#c0322a', warn: '#a35a00', pos: '#0b7a47', neu: '#687083' };
    const paceCell = (p) => { const [t, l] = band(p); return `<span class="t4-pc"><span class="t4-pcr">${P.dsBar(p)}<b>${p == null ? 'N/A' : P.pct(p)}</b></span><small style="color:${WC[t]}">${l}</small></span>`; };
    const terrCard = (ses, ai) => { const g = S4.tg === 'city' ? 'city' : 'store'; const rows = terrRows4(ses, g); const noun = g === 'city' ? 'City' : 'Dark store';
      const cols = [
        { k: 'name', l: noun, v: (r) => r.name, r: (r) => `<span class="t4-nm${r.p != null && rp(r.p) < 0.6 ? ' beh' : ''}"><b>${esc(r.name)}</b><small>${esc(r.sub)}</small></span>`, w: '200px' },
        { k: 'cin', l: 'SEs checked in', num: 1, v: (r) => (r.A.sch ? r.A.cin / r.A.sch : 0), r: (r) => cinCell(r.A), tip: 'Checked in / scheduled to work (an average per working day for longer periods)' },
        { k: 'gmv', l: 'GMV', num: 1, v: (r) => r.gmv, r: (r) => vt(r.gmv, r.tgt, P.inr), tip: 'GMV / the target expected by now' },
        { k: 'pg', l: 'Partnr GMV', num: 1, v: (r) => r.pg, r: (r) => vt(r.pg, r.pt, P.inr), tip: 'Partnr GMV / the Partnr target expected by now' },
        { k: 'q', l: 'Qualifying orders', num: 1, v: (r) => r.q, r: (r) => vn(r.q, r.qt), tip: 'Orders of ₹1,500 or more, not cancelled or returned / target expected by now' },
        { k: 'nw', l: 'New customers', num: 1, v: (r) => r.nw, r: (r) => vn(r.nw, r.nt), tip: 'First-time customers / target expected by now' },
        { k: 'rc', l: 'Reactivated', num: 1, v: (r) => r.rc, r: (r) => vn(r.rc, r.rt), tip: 'Customers who ordered again after a long gap / target expected by now' },
        { k: 'p', l: 'Pace', v: (r) => (r.p == null ? 9 : r.p), r: (r) => paceCell(r.p), tip: PACE_TIP, w: '150px' },
      ];
      const seg = `<span class="pseg t4-seg" role="tablist" aria-label="Rows">${[['store', 'Dark store'], ['city', 'City']].map(([v, l]) => `<button type="button" role="tab" aria-selected="${g === v}" class="${g === v ? 'on' : ''}" data-act="t4tg" data-v="${v}">${l}</button>`).join('')}</span>`;
      let t = P.table({ id: 'tm-t4terr-' + g, title: '<h3>Territory performance</h3>', cols, rows, sort: { k: 'p', d: 1 }, search: (r) => r.name + ' ' + r.sub, ph: `Search ${noun.toLowerCase()}`, tools: seg, noCols: true, exportIcon: true,
        rowGo: g === 'store' ? (r) => '#/tstore/' + encodeURIComponent(r.id) : null, rowAct: g === 'city' ? { act: 'modal', args: (r) => ({ n: 't4city', c: r.id }) } : null, empty: { t: 'No match', s: 'Try another name.' } });
      const T = rows.length ? (() => { const A = perAgg(ses, PK()); const o = { A, gmv: sum(rows, (r) => r.gmv), tgt: sum(rows, (r) => r.tgt), pg: sum(rows, (r) => r.pg), pt: sum(rows, (r) => r.pt), q: sum(rows, (r) => r.q), qt: sum(rows, (r) => r.qt), nw: sum(rows, (r) => r.nw), nt: sum(rows, (r) => r.nt), rc: sum(rows, (r) => r.rc), rt: sum(rows, (r) => r.rt) }; o.p = paceOf([[o.gmv, o.tgt], [o.pg, o.pt], [o.q, o.qt], [o.nw, o.nt], [o.rc, o.rt]]); return o; })() : null;
      if (T) { const cells = [`<span class="t4-nm"><b>Total</b><small>${esc(P.scopeLabel())}</small></span>`, cinCell(T.A), vt(T.gmv, T.tgt, P.inr), vt(T.pg, T.pt, P.inr), vn(T.q, T.qt), vn(T.nw, T.nt), vn(T.rc, T.rt), paceCell(T.p)];
        t = t.replace('</tbody></table>', `</tbody><tfoot><tr class="t4-tot">${cells.map((c, i) => `<td class="${cols[i].num ? 'num' : ''}">${c}</td>`).join('')}</tr></tfoot></table>`); }
      if (ai) t = t.replace('<div class="tscroll"', ai.replace(/<\/?b\b[^>]*>/g, '') + '<div class="tscroll"'); /* 23 Dec Figma: the AI line is plain text */
      return `<section class="card t4-tc">${t}</section>`; };
    P.A.t4tg = (d) => { S4.tg = d.v === 'city' ? 'city' : 'store'; };

    /* ---- Team by city (Performance insights) ---- */
    const SEGC = [['P', 'On time', 'linear-gradient(90deg,#a3dcc0,#5cb88e)'], ['L', 'Late', 'linear-gradient(90deg,#f9cfa6,#efa266)'], ['A', 'Not checked in', 'linear-gradient(90deg,#f3bcb6,#e3827a)'], ['LV', 'On leave', 'linear-gradient(90deg,#e3e7ef,#c3cad6)']]; /* 11 Dec: design-system gradient state fills */ /* 10 Dec user: design-system state colours */
    const spark = (a, b) => { const W = 112, H = 28; const xs = a.map((_, i) => (W * i) / Math.max(1, a.length - 1)); const y = (v) => (H - 3 - (H - 6) * Math.max(0, Math.min(1, (v - 0.5) / 0.5))).toFixed(1);
      const pth = (v) => v.map((x, i) => (i ? 'L' : 'M') + xs[i].toFixed(1) + ' ' + y(x)).join(' ');
      return `<svg class="t4-sp" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${pth(b)}" fill="none" stroke="#c3cad6" stroke-width="1.5" stroke-dasharray="3 3"/><path d="${pth(a)}" fill="none" stroke="#3d63b8" stroke-width="1.8" stroke-linejoin="round"/></svg>`; };
    const rateDays = (xs, ds) => ds.map((d) => { const c = dayAgg(xs, d); return c.sch ? c.cin / c.sch : 1; });
    const cityCard = (ses) => { const k = PK(); const ds14 = rng(0, 13).filter((d) => !isSun(d)).reverse(); const tA = perAgg(ses, k); const tRate = tA.sch ? tA.cin / tA.sch : 0; void ds14;
      const tBeh = ses.filter((s) => sv(s, 'tgt') > 0 && !away(s)); const tBehP = tBeh.length ? tBeh.filter((s) => sv(s, 'gmv') / sv(s, 'tgt') < BEH).length / tBeh.length : 0;
      const rows = Object.entries(P.groupBy(ses, (s) => s.city)).map(([id, xs]) => { const A = perAgg(xs, k); const days = { P: 0, L: 0, A: 0, LV: 0 }; A.ds.forEach((x) => xs.forEach((s) => { const st = dSt(s, x.d); if (days[st] != null) days[st]++; }));
        const rate = A.sch ? A.cin / A.sch : 0; const ws = xs.filter((s) => sv(s, 'tgt') > 0 && !away(s)); const beh = ws.filter((s) => sv(s, 'gmv') / sv(s, 'tgt') < BEH);
        const gap = rate < tRate - 0.05 ? ['crit', 'Attendance'] : ws.length && beh.length / ws.length > Math.max(0.4, tBehP + 0.1) ? ['warn', 'Sales'] : ['pos', 'On track'];
        return { id, xs, name: (D.cityById[id] || {}).name || id, stores: new Set(xs.map((s) => s.store)).size, days, rate, beh, ws, gap, score: (tRate - rate) * 2 + (ws.length ? beh.length / ws.length : 0) }; })
        .sort((a, b) => b.score - a.score);
      /* 23 Dec, Figma "Attendance bar": solid parts 24 tall, 2 apart, the count inside each part that has room; hover shows the split */
      const SOL = { P: '#3daf78', L: '#e0a526', A: '#e5554a', LV: '#9ca3af' };
      const bar = (r) => { const t = SEGC.reduce((a, [c]) => a + r.days[c], 0) || 1;
        return `<span class="t4-sb tf-sb">${SEGC.map(([c]) => (r.days[c] ? `<i style="flex:${r.days[c] / t};background:${SOL[c]}">${r.days[c] / t >= 0.04 ? `<em data-fx="1">${P.num(r.days[c])}</em>` : ''}</i>` : '')).join('')}<span class="tf-tip" role="tooltip"><b>${esc(r.name)} · ${P.num(t)} SE-days</b>${SEGC.map(([c, l]) => `<span><i style="background:${SOL[c]}"></i>${l}<em>${P.num(r.days[c])} · ${P.pct(r.days[c] / t)}</em></span>`).join('')}</span></span>`; };
      const head = `<div class="t4-cyr hd" role="row"><span role="columnheader">City</span><span role="columnheader">Attendance · ${esc(PERL[k].toLowerCase())}</span><span role="columnheader">Check-in rate</span><span role="columnheader">Behind pace</span><span role="columnheader">Main gap</span></div>`;
      const body = rows.map((r) => { const dv = Math.round((r.rate - tRate) * 100);
        return `<div class="t4-cyr" role="row" tabindex="0" data-act="modal" data-n="t4city" data-c="${esc(r.id)}" aria-label="${esc(r.name)}: see the SEs"><span role="cell" class="t4-nm"><b>${esc(r.name)}</b><small>${P.num(r.stores)} dark store${r.stores === 1 ? '' : 's'} · ${P.num(r.xs.length)} SEs</small></span><span role="cell">${bar(r)}</span>
          <span role="cell" class="num"><b class="${r.rate < tRate - 0.05 ? 'neg' : ''}">${P.pct(r.rate)}</b><small class="t4-dv">${dv === 0 ? 'Team average' : `${dv > 0 ? '+' : '−'}${Math.abs(dv)}% vs team`}</small></span>
          <span role="cell" class="num"><b class="${r.ws.length && r.beh.length / r.ws.length > 0.4 ? 'neg' : ''}">${P.num(r.beh.length)}</b><small>/ ${P.num(r.ws.length)}</small></span>
          <span role="cell"><span class="t4-tag tf-dot ${r.gap[0]}">${r.gap[1]}</span></span></div>`; }).join('');
      return `<section class="card t4-city"><div class="t4-h"><h3>Team by city</h3><span class="t4-lg">${SEGC.map(([c0, l]) => `<span><i style="background:${SOL[c0]}"></i>${l}</span>`).join('')}</span></div>
        <div class="t4-cyt" role="table" aria-label="Team by city">${head}${body || ''}</div>${rows.length ? '' : P.empty('No SEs match these filters', 'Clear a page filter to see the cities.', 'users')}</section>`; };
    P.modals.t4city = (m) => { const xs = P.ses().filter((s) => s.city === m.c); const k = PK(); const ds = daysOf(k).filter((d) => k === 'today' || k === 'yday' || !isSun(d));
      const rows = xs.map((s) => { let w = 0, c = 0; ds.forEach((d) => { const st = dSt(s, d); if (st === 'WO' || st === 'LV') return; w++; if (st === 'P' || st === 'L') c++; }); return { s, w, c, p: sv(s, 'tgt') > 0 ? sv(s, 'gmv') / sv(s, 'tgt') : null }; }).sort((a, b) => (a.w ? a.c / a.w : 1) - (b.w ? b.c / b.w : 1) || (a.p || 0) - (b.p || 0));
      return { title: esc((D.cityById[m.c] || {}).name || m.c), sub: `${P.num(xs.length)} SEs · ${esc(PERL[k])}`, wide: true,
        body: `<div class="t2-mt"><table class="t2-tbl"><thead><tr><th>SE</th><th class="num">Days checked in</th><th class="num">GMV</th><th>Status</th><th>Action</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${who(r.s, esc(P.storeName(r.s.store).replace(/ \(.*\)/, '')))}</td><td class="num">${r.w ? `<span class="t2-vt${r.c / r.w < BEH ? ' neg' : ''}"><b>${P.num(r.c)}</b><small>/ ${P.num(r.w)}</small></span>` : '<span class="t2-dim">Not scheduled</span>'}</td><td class="num">${vt(sv(r.s, 'gmv'), sv(r.s, 'tgt'), P.inr)}</td><td>${stCell(r.p)}</td><td class="act">${actBtns(r.s, '')}</td></tr>`).join('')}</tbody></table></div>` }; };

    /* 10 Dec user (4th): team attendance calendar, the whole team's check-in rate for each of the last 30 days (the SE profile has one
       per SE). Weeks run Monday to Sunday; the last row is each weekday's average, so a weak weekday shows. A day opens who missed it. */
    const CAL = [[0.98, '#3d63b8', '#fff'], [0.95, '#6c8dd2', '#fff'], [0.9, '#c9d6f2', '#14224a'], [0, '#e8edf5', '#c0322a']];
    const calC = (r) => CAL.find(([t]) => r >= t);
    /* 11 Dec user: the calendar follows the page period (Today and Yesterday show their week with the day outlined); no colour
       legend; the period's average check-in rate is the headline */
    /* 11 Dec user: "in Today I am seeing last 7 days, does not make sense". Today and Yesterday show that one day: the check-in rate
       and how the team splits (on time, late, not checked in, on leave), each part opening the day's list. Longer periods keep the calendar. */
    const dayCard = (ses, k) => { const d = k === 'yday' ? 1 : 0; const c = dayAgg(ses, d); const r = c.sch ? c.cin / c.sch : null; const ont = Math.max(0, c.cin - c.late);
      const parts = [['On time', ont, 'linear-gradient(90deg,#a3dcc0,#5cb88e)'], ['Late', c.late, 'linear-gradient(90deg,#f9cfa6,#efa266)'], ['Not checked in', c.nci, 'linear-gradient(90deg,#f3bcb6,#e3827a)'], ['On leave', c.lv, 'linear-gradient(90deg,#e3e7ef,#c3cad6)']];
      const tot = parts.reduce((a, x) => a + x[1], 0) || 1;
      return `<section class="card t4-cal t4-cal1"><div class="t4-h"><h3>Team attendance · ${esc(dLbl(d).toLowerCase())}</h3></div>
        <div class="t4-cst"><b>${r == null ? 'N/A' : P.pct(r)}</b><span>checked in · ${P.num(c.cin)} of ${P.num(c.sch)} scheduled</span></div>
        <span class="t4-ab" title="${parts.map(([l, v]) => `${l}: ${v}`).join(' · ')}">${parts.map(([, v, g]) => (v ? `<i style="flex:${v / tot};background:${g}"></i>` : '')).join('')}</span>
        <div class="t4-ak">${parts.map(([l, v, g]) => `<button type="button" class="t4-akt" data-act="modal" data-n="t4day" data-d="${d}"><span><i style="background:${g}"></i>${l}</span><b class="num">${P.num(v)}</b></button>`).join('')}</div></section>`; };
    const calCard = (ses) => { const k = PK(); if (k === 'today' || k === 'yday') return dayCard(ses, k); const one = false; const ds = daysOf(k); const pick = 0;
      const days = ds.slice().sort((a, b) => b - a).map((d) => { const c = dayAgg(ses, d); return Object.assign(c, { r: c.sch ? c.cin / c.sch : null, dt: dDate(d) }); });
      const wd = (x) => (x.dt.getDay() + 6) % 7; const lead = days.length ? wd(days[0]) : 0; const cells = Array(lead).fill(null).concat(days); while (cells.length % 7) cells.push(null);
      const cell = (x) => { if (!x) return '<span class="t4-cd e"></span>'; const sel = one && x.d === pick ? ' sel' : ''; if (x.r == null) return `<span class="t4-cd off${sel}" title="${esc(dLbl(x.d))}: nobody scheduled"><em>${x.dt.getDate()}</em><b>Off</b></span>`; const [, bg, fg] = calC(x.r);
        return `<span class="t4-cd${sel}" role="button" tabindex="0" data-act="modal" data-n="t4day" data-d="${x.d}" style="background:${bg};color:${fg}" title="${esc(DOW[x.dt.getDay()] + ' ' + x.dt.getDate() + ' ' + x.dt.toLocaleString('en', { month: 'short' }))}: ${x.cin} of ${x.sch} checked in · ${x.late} late · ${x.nci} not checked in · ${x.lv} on leave"><em>${x.dt.getDate()}</em><b>${P.pct(x.r)}</b></span>`; };
      const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']; const scope = one ? days.filter((x) => x.d === pick) : days; const all = scope.filter((x) => x.r != null); const tot = all.length ? all.reduce((a, x) => a + x.r, 0) / all.length : null;
      const avg = [0, 1, 2, 3, 4, 5, 6].map((q) => { const xs = days.filter((x) => wd(x) === q && x.r != null); return xs.length ? xs.reduce((a, x) => a + x.r, 0) / xs.length : null; });
      const lo = avg.map((v, q) => [v, q]).filter(([v]) => v != null).sort((a, b) => a[0] - b[0])[0]; const showWd = days.length >= 10;
      /* 23 Dec, Figma "Team attendance" (Heat cell): title left, the average and weakest day right; each day shows its rate and its
         date, green with an up arrow when above the team average, red with a down arrow when 3 points or more below; no weekday averages. */
      const AR = void 0 && { up: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9l6-6M4.2 3H9v4.8"/></svg>', dn: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 4.2V9H4.2"/></svg>' };
      const hcell = (x) => { if (!x) return '<span class="tf-hc e"></span>'; const dl = `${DOW[x.dt.getDay()]} ${x.dt.getDate()}`; if (x.r == null) return `<span class="tf-hc off" title="${esc(dl)}: nobody scheduled"><b>Off</b><small>${esc(dl)}</small></span>`;
        const t = tot == null ? '' : x.r >= tot + 0.005 ? 'up' : x.r <= tot - 0.03 ? 'dn' : '';
        return `<span class="tf-hc ${t}" role="button" tabindex="0" data-act="modal" data-n="t4day" data-d="${x.d}" title="${esc(dl)}: ${x.cin} of ${x.sch} checked in · ${x.late} late · ${x.nci} not checked in · ${x.lv} on leave"><b data-fx="1">${P.pct(x.r)}</b><small data-fx="1">${esc(dl)}</small></span>`; };
      const wk = []; for (let i = 0; i < cells.length; i += 7) wk.push(cells.slice(i, i + 7));
      const PS = { l7: 'Last 7 days', week: 'This week', mtd: 'MTD' };
      void showWd; void avg; void cell;
      return `<section class="card t4-cal tf-cal"><div class="t4-h tf-calh"><h3>Team attendance · ${esc(PS[k] || PERL[k])}</h3><span class="tf-cals"><b data-fx="1">${tot == null ? '—' : P.pct(tot)}</b><span>Average check-in rate${lo ? ` · Weakest day: ${WD[lo[1]]} (${P.pct(lo[0])})` : ''}</span></span></div>
        <div class="tf-calg"><div class="tf-calw">${WD.map((x) => `<span>${x.toUpperCase()}</span>`).join('')}</div>${wk.map((w) => `<div class="tf-calr">${w.map(hcell).join('')}</div>`).join('')}</div></section>`; };
    P.modals.t4day = (m) => { const d = +m.d || 0; const ses = P.ses(); const c = dayAgg(ses, d); const miss = ses.filter((s) => dSt(s, d) === 'A'), late = ses.filter((s) => dSt(s, d) === 'L'), lv = ses.filter((s) => dSt(s, d) === 'LV');
      const sec = (t, xs, note) => (xs.length ? `<h4 class="t4-mh">${t} · ${xs.length}</h4><div class="t2-mt t4-ls"><table class="t2-tbl"><tbody>${xs.map((s) => `<tr><td>${who(s, esc(P.storeName(s.store).replace(/ \(.*\)/, '')))}</td><td>${note}</td><td class="act">${actBtns(s, '')}</td></tr>`).join('')}</tbody></table></div>` : '');
      return { title: `Attendance · ${esc(dLbl(d))}`, sub: `${c.cin} of ${c.sch} checked in (${P.pct(c.sch ? c.cin / c.sch : 0)})`, wide: true,
        body: (sec('Not checked in', miss, 'No check-in') + sec('Late', late, 'Checked in late') + sec('On leave', lv, 'On leave')) || P.empty('Everyone checked in', 'No one missed this day.', 'check') }; };
    const divEnd = (h, a) => { const re = /<div\b|<\/div>/g; re.lastIndex = a; let dpt = 0, mm; while ((mm = re.exec(h))) { dpt += mm[0] === '</div>' ? -1 : 1; if (!dpt) return mm.index + 6; } return -1; };
    const swapDiv = (h, marker, repl) => { const a = h.indexOf(marker); if (a < 0) return h; const b = divEnd(h, a); return b < 0 ? h : h.slice(0, a) + repl + h.slice(b); };

    const r4 = rc.render;
    rc.render = function (R) {
      if (R && R.q && R.q.view === 'attendance') { R = Object.assign({}, R, { q: Object.assign({}, R.q, { view: 'all' }) }); if (P.R && P.R.q) P.R.q.view = 'all'; }
      let h = r4.call(this, R); const html = h;
      if (!(R && R.q && R.q.nv === '1')) return h;
      try {
        const ses = P.ses(); const view = R.q.view || 'all';
        // tabs: no Attendance & availability
        h = h.replace(/<a role="tab"[^>]*href="[^"]*view=attendance[^"]*"[^>]*>[\s\S]*?<\/a>/, '');
        h = swapDiv(h, '<div class="c5-row tm-kpis6', kpiRow(ses));
        h = swapDiv(h, '<div class="ts7-two tm13-two', `<div class="t4-two">${cohCard(ses)}${needsCard()}</div>`);
        if (view === 'summary') {
          h = swapSection(h, '<section class="card t2-hp', '');
          const m = h.match(/<div class="ai-sum tm-ins"[\s\S]*?<\/div>/); const ai = m ? m[0] : '';
          const ta = h.indexOf('Territory performance'); if (ta > 0) { const ts = h.lastIndexOf('<section', ta); const te = sectionEnd(h, ts); if (ts >= 0 && te > ts) h = h.slice(0, ts) + terrCard(ses, ai) + h.slice(te); }
        }
        if (view === 'compare') {
          h = swapSection(h, '<section class="cc5 s6 pi2-gmv', ''); h = swapSection(h, '<section class="cc5 s6 pi2-tgt', '');
          h = h.replace('<section class="cc5 s6 t2-sum', '<section class="cc5 s6 t4-s35 t2-sum').replace('<section class="cc5 s6 pi2-trend', '<section class="cc5 s6 t4-s65 pi2-trend');
          const a = h.indexOf('<div class="c5-row pi2-duo'); const e = a >= 0 ? divEnd(h, a) : -1; const cc = calCard(ses) + cityCard(ses);
          h = e > 0 ? h.slice(0, e) + cc + h.slice(e) : h + cc;
        }
      } catch (err) { console.error(err); return html; }
      return h;
    };

    P.css(`
    .app.r-team .t4-kpis .t4-kc{cursor:pointer}.app.r-team .t4-kpis .c5-hero b small.t4-of{font:500 15px Geist,Inter,sans-serif;color:#8a93a8;margin-left:4px;letter-spacing:0}.app.r-team .t4-kpis .t4-avg{font:500 13px Inter,sans-serif;color:#687083;margin-left:6px;letter-spacing:0}
    .app.r-team .t4-two{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:16px;align-items:stretch;margin:16px 0 24px}
    .app.r-team .t4-two>.card{margin:0!important;padding:20px!important;display:flex;flex-direction:column;gap:16px;min-width:0}
    .app.r-team .t4-h{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:28px}
    .app.r-team .t4-h h3{margin:0;font:500 18px/26px Inter,sans-serif;letter-spacing:-.012em;color:#14224a}
    .app.r-team .t4-cb{display:flex;align-items:center;justify-content:center;padding:4px 0}.app.r-team .t4-dn{flex:none;position:relative;width:232px;height:232px}.app.r-team .t4-dsvg{display:block}.app.r-team .t4-sl{cursor:pointer;stroke:#fff;stroke-width:2;transition:opacity .15s}.app.r-team .t4-sl:focus{outline:none}.app.r-team .t4-coh .t4-dsvg:has(.t4-sl.sel) .t4-sl:not(.sel){opacity:.35}.app.r-team .t4-dsvg{overflow:visible}.app.r-team .t4-coh .t4-sl:hover{opacity:1!important}.app.r-team .t4-dc{pointer-events:none}
    .app.r-team .t4-cps{border-top:1px solid #e8ebf1;padding-top:16px}.app.r-team .t4-cp{display:flex;flex-direction:column;gap:12px}
    .app.r-team .t4-cph{display:flex;align-items:baseline;gap:8px}.app.r-team .t4-cph b{font:600 14px/20px Inter,sans-serif;color:#14224a}.app.r-team .t4-cph span{font:400 12.5px/18px Inter,sans-serif;color:#687083}
    .app.r-team .t4-tls{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}.app.r-team .t4-tl{grid-column:span 2;background:#fff;border:1px solid #e8ebf1;border-radius:8px;padding:12px;display:flex;flex-direction:column;gap:6px;min-width:0}.app.r-team .t4-tl.w{grid-column:span 3}
    .app.r-team .t4-tlh{display:flex;align-items:center;justify-content:space-between;gap:6px}.app.r-team .t4-tlh .l{font:500 12px/16px Inter,sans-serif;color:#687083}.app.r-team .t4-tlv{display:flex;align-items:baseline;justify-content:space-between;gap:6px}.app.r-team .t4-tlv .p{font:600 12.5px/16px Geist,Inter,sans-serif;color:#14224a}.app.r-team .t4-tl .sbar{padding-bottom:0}
    .app.r-team .t4-tl .v{display:flex;align-items:baseline;gap:4px;white-space:nowrap}.app.r-team .t4-tl .v b{font:600 18px/24px Geist,Inter,sans-serif;color:#14224a}.app.r-team .t4-tl .v small{font:500 12.5px Geist,Inter,sans-serif;color:#8a93a8}
    .app.r-team .t4-pb{display:block;height:8px;border-radius:2px;background:#e8edf5;overflow:hidden}.app.r-team .t4-pb i{display:block;height:100%;border-radius:2px;background:#3d63b8}.app.r-team .t4-dc{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0}.app.r-team .t4-dc b{font:600 32px/38px Geist,Inter,sans-serif;color:#14224a}.app.r-team .t4-dc small{font:500 13px/18px Inter,sans-serif;color:#687083}
    .app.r-team .t4-cl{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
    .app.r-team .t4-cr{display:grid;grid-template-columns:10px 1fr auto 44px;align-items:center;gap:10px;height:34px;padding:0 10px;border:1px solid transparent;border-radius:8px;background:none;font:400 13.5px Inter,sans-serif;color:#33405e;cursor:pointer;text-align:left}
    .app.r-team .t4-cr:hover,.app.r-team .t4-cr.hl{background:#f6f7f9}.app.r-team .t4-cr.on{background:#eef3fd;border-color:#c9d6f2;color:#163a7f;font-weight:500}
    .app.r-team .t4-cr .t4-sw{width:10px;height:10px;border-radius:50%;background:var(--c)}.app.r-team .t4-cr .n{font:500 14px Geist,Inter,sans-serif;color:#14224a;text-align:right}.app.r-team .t4-cr .s{font:500 12.5px Geist,Inter,sans-serif;color:#687083;text-align:right}
    .app.r-team .t4-ck{display:flex;flex-direction:column;gap:12px;padding-top:16px;border-top:1px solid #e8ebf1}
    .app.r-team .t4-ckh{display:flex;flex-direction:column;gap:2px}.app.r-team .t4-ckh b{font:600 14px/20px Inter,sans-serif;color:#14224a}.app.r-team .t4-ckh span{font:400 12px/16px Inter,sans-serif;color:#687083}
    .app.r-team .t4-kr{display:grid;grid-template-columns:118px minmax(60px,1fr) auto 44px;align-items:center;gap:12px;font-size:13px;color:#33405e}
    .app.r-team .t4-kr .v{white-space:nowrap;text-align:right}.app.r-team .t4-kr .v b{font:500 13.5px Geist,Inter,sans-serif;color:#14224a}.app.r-team .t4-kr .v small{font:500 12px Geist,Inter,sans-serif;color:#8a93a8;margin-left:3px}
    .app.r-team .t4-kr .p{font:600 13px Geist,Inter,sans-serif;color:#14224a;text-align:right}.app.r-team .t4-kr .p.neg,.app.r-team .t4-ach b.neg{color:#c0322a}
    .app.r-team .t4-bar{display:block;height:8px;border-radius:4px;background:#e8edf5;overflow:hidden;min-width:48px}.app.r-team .t4-bar i{display:block;height:100%;border-radius:4px;background:#3d63b8}
    body .app.r-team .main .t4-needs:not(#a):not(#b){background:radial-gradient(120% 90% at 0% 0%,#f8cdc8 0%,rgba(251,225,222,.6) 35%,rgba(255,255,255,0) 65%),radial-gradient(120% 90% at 100% 100%,#f8cdc8 0%,rgba(251,225,222,.6) 35%,rgba(255,255,255,0) 65%),#fff!important;border-color:#f3c4be!important}body .app.r-team .main .t4-needs .t4-g:not(#a){border-top-color:#f2d2ce}
    .app.r-team .t4-va{font:500 13px Inter,sans-serif;color:#163a7f;white-space:nowrap}
    .app.r-team .t4-gl{flex:1 1 auto;height:0;min-height:260px;overflow-y:auto;margin:0 -8px;padding:0 8px;overscroll-behavior:contain}
    .app.r-team .t4-g{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:16px;row-gap:4px;align-items:center;padding:14px 8px;margin:0 -8px;border-top:1px solid #f3dcd8;border-radius:8px;cursor:pointer}.app.r-team .t4-g .t4-gt,.app.r-team .t4-g .t4-gw{grid-column:1}.app.r-team .t4-g .t4-gf{grid-column:2;grid-row:1/3;margin:0!important}
    .app.r-team .t4-g:first-child{border-top:0;padding-top:4px}.app.r-team .t4-g:hover .t4-gt b{color:#163a7f}
    .app.r-team .t4-fc{display:flex;align-items:center}.app.r-team .t4-fc .av{width:28px;height:28px;margin-left:-8px;box-shadow:0 0 0 2px #fff;border-radius:50%}.app.r-team .t4-fc .av:first-child{margin-left:0}
    .app.r-team .t4-gl{scrollbar-width:thin;scrollbar-color:rgba(20,34,74,.32) transparent}.app.r-team .t4-gl::-webkit-scrollbar{width:6px}.app.r-team .t4-gl::-webkit-scrollbar-thumb{background:rgba(20,34,74,.32);border-radius:3px}.app.r-team .t4-gl::-webkit-scrollbar-track{background:transparent}.app.r-team .t4-g:focus-visible{outline:2px solid #6f8fd6}
    .app.r-team .t4-gt{display:flex;align-items:center;gap:8px;color:#14224a}.app.r-team .t4-gt b{font:600 14px/20px Inter,sans-serif;flex:0 1 auto;min-width:0}
    .app.r-team .t4-gt .t4-gn{margin-left:auto;font:500 12.5px Geist,Inter,sans-serif;color:#687083;white-space:nowrap}.app.r-team .t4-gt svg{color:#a3acc4;flex:none}
    .app.r-team .t4-gw{font:400 13px/20px Inter,sans-serif;color:#33405e}
    .app.r-team .t4-gf{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:2px}
    .app.r-team .t4-tag{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:6px;border:1px solid #e1e3e8;font:500 12px/1 Inter,sans-serif;white-space:nowrap;background:#fff;color:#4a5672}
    /* one tag style on My Team = the design-system priority pill (tinted, no dot) */.app.r-team .t4-tag.crit{background:#fffbfa;border-color:#fecdca;color:#b42318}.app.r-team .t4-tag.warn,.app.r-team .t4-tag.act{background:#fffaf2;border-color:#f5dcb0;color:#a35a00}.app.r-team .t4-tag.pos{background:#f6fdf9;border-color:#bfe5cf;color:#0b7a47}.app.r-team .t4-tag.tgt{background:#eef1f6;color:#33405e}.app.r-team .t4-tag.conv{background:#f1ecfd;color:#5a35b0}.app.r-team .t4-tag.off{background:#f1f3f7;color:#687083}
    .app.r-team .t4-tags{display:flex;flex-wrap:wrap;gap:4px}
    /* table spacing system (10 Dec, My Team): 20 between columns (design system 6.8), 16 at the frame edges, text left / numbers right (headers too),
       minimum widths so nothing overlaps; a wide table scrolls inside its frame */
    body .app.app.r-team #main .t2v .tbl-wrap table.t :is(th,td):not(#a):not(#b):not(#c):not(#d):not(#e):not(#f):not(#g):not(#h){padding-left:16px!important;padding-right:16px!important} /* 11 Dec user: more space between columns */
    body .app.app.r-team #main .t2v .tbl-wrap table.t tr>:is(th,td):first-child:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f):not(#g):not(#h){padding-left:20px!important}
    body .app.app.r-team #main .t2v .tbl-wrap table.t tr>:is(th,td):last-child:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f):not(#g):not(#h){padding-right:20px!important}
    body .app.app.r-team #main .t2v .tbl-wrap table.t :is(th,td):not(#a):not(#b):not(#c):not(#d):not(#e):not(#f):not(#g):not(#h){text-align:left!important}
    body .app.app.r-team #main .t2v .tbl-wrap table.t thead th:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f):not(#g):not(#h){font:600 12px/16px Inter,sans-serif!important;letter-spacing:.04em!important;text-transform:uppercase;color:#687083}
    body .app.app.r-team #main .t2v .tbl-wrap table.t th .ar:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f):not(#g):not(#h){position:static;display:inline-block;width:0;overflow:visible;margin-left:4px;transform:none}

    body .app.app.r-team #main .t2v .tbl-wrap table.t th:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f):not(#g):not(#h){white-space:normal;word-break:keep-all;vertical-align:middle}
    body .app.app.r-team #main .t2v #tbl-tm-roster table.t:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f):not(#g):not(#h){min-width:1380px!important}
    body .app.app.r-team #main .t2v .t4-tc table.t thead th:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f):not(#g):not(#h){max-width:112px}
    /* 11 Dec: the roster scrolls sideways with the SE column pinned; Action is no longer pinned on the right, so it never sits on top of a column */
    body .app.app.r-team #main .t2v #tbl-tm-roster table.t tr>:is(th,td):last-child:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f):not(#g):not(#h){position:static!important;box-shadow:none!important}
    body .app.app.r-team #main .t2v :is(#tbl-tm-roster,.t4-tc) table.t tr>:is(th,td):first-child:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f):not(#g):not(#h){position:sticky!important;left:0;z-index:4!important;background:#fff}
    body .app.app.r-team #main .t2v :is(#tbl-tm-roster,.t4-tc) table.t thead tr>th:first-child:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f):not(#g):not(#h){background:#f7f8fb;z-index:6!important}
    body .app.app.r-team #main .t2v :is(.t4-tc,#a1) table.t tbody tr:has(.t4-nm.beh)>td:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f):not(#g):not(#h){background:#fef6f5}
    body .app.app.r-team #main .t2v :is(.t4-tc,#a1) table.t tbody tr:has(.t4-nm.beh):hover>td:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f):not(#g):not(#h){background:#fdecea}
    body .app.app.r-team #main .t2v #tbl-tm-roster table.t :is(th,td):not(#a):not(#b):not(#c):not(#d):not(#e):not(#f):not(#g):not(#h){max-width:none!important}
    body .app.app.r-team #main .t2v #tbl-tm-roster table.t td:has(>.t4-tags):not(#a):not(#b):not(#c):not(#d):not(#e):not(#f):not(#g):not(#h){min-width:188px!important;white-space:normal!important}
    body .app.app.r-team #main .t2v #tbl-tm-roster table.t tr>:is(th,td):first-child:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f):not(#g):not(#h){min-width:192px!important}
    /* 10 Dec user (4th): more room in All SEs and Territory: 24 around the card, 24 between the title row, AI strip and table,
       16 from the table to the pagination, 12 between the tools */
    body .app.r-team .main .t2v .tm-all:not(#a):not(#b){padding:24px 24px 16px!important}
    body .app.r-team .main .t2v :is(.tm-all,.t4-tc) .tbar:not(#a):not(#b){gap:12px!important}body .app.r-team .main .t2v :is(.tm-all,.t4-tc) .tbar > :is(div,span):not(#a):not(#b){gap:12px!important}
    body .app.r-team .main .t2v .tm-all .tscroll:not(#a):not(#b){margin-top:14px!important}body .app.r-team .main .t2v .tm-all .tfoot:not(#a):not(#b){margin-top:6px!important;padding-top:0!important}body .app.r-team .main .t2v .t4-tc .tfoot:not(#a):not(#b){margin-top:-8px!important;padding-top:0!important}
    /* table card: 20 on top and sides, 16 between title row, AI strip and table (design system 6.7/6.8) */
    body .app.r-team .main .t4-tc:not(#a):not(#b){padding:24px 24px 16px!important}body .app.r-team .main .t4-tc .tbl-wrap:not(#a):not(#b){display:flex;flex-direction:column;gap:24px;margin:0!important;padding:0!important}
    body .app.r-team .main .t4-tc .tbl-wrap>*:not(#a):not(#b){margin-top:0!important;margin-bottom:0!important}body .app.r-team .main .t4-tc .tbar:not(#a):not(#b){gap:8px;padding:0!important;min-height:36px}.app.r-team .t4-tc .tbar h3{margin:0;font:500 18px/26px Inter,sans-serif;color:#14224a}
    .app.r-team .t4-pc{display:flex;flex-direction:column;gap:4px;min-width:120px}.app.r-team .t4-pcr{display:flex;align-items:center;gap:8px}.app.r-team .t4-pcr .t4-pb{flex:1;min-width:56px}.app.r-team .t4-pcr b{font:600 13.5px Geist,Inter,sans-serif;color:#14224a}.app.r-team .t4-pc small{font:500 12px/16px Inter,sans-serif}
    body .app .main .t3v .t3-tcs:not(#a):not(#b):not(#c){grid-template-columns:repeat(5,minmax(0,1fr))!important}
    body .app .main .t3v .t3-tcs .v:not(#a):not(#b){flex-wrap:wrap;column-gap:4px}body .app .main .t3v .t3-tcs .v :is(b,small):not(#a):not(#b){white-space:nowrap}
    @media (max-width:900px){body .app .main .t3v .t3-tcs:not(#a):not(#b):not(#c):not(#d){grid-template-columns:repeat(2,minmax(0,1fr))!important}}.app.r-team .t4-tc td{vertical-align:middle}
    .app.r-team .t4-nm{display:flex;flex-direction:column;gap:2px;min-width:0}.app.r-team .t4-nm b{font:600 14px/20px Inter,sans-serif;color:#14224a;white-space:nowrap}.app.r-team .t4-nm small{font:400 12px/16px Inter,sans-serif;color:#687083;white-space:nowrap}
    .app.r-team .t4-ach{display:flex;align-items:center;gap:10px}.app.r-team .t4-ach .t4-bar{flex:1;min-width:64px}.app.r-team .t4-ach b{font:600 13.5px Geist,Inter,sans-serif;color:#14224a;width:40px;text-align:right}
    .app.r-team .t4-tc tfoot td{border-top:1px solid #14224a!important;background:#fff;padding-top:18px!important;padding-bottom:18px!important}
    .app.r-team .t4-seg{display:inline-flex;padding:2px;border-radius:10px;background:#f6f7f9;border:1px solid #e8ebf1;height:36px}
    .app.r-team .t4-seg button{border:0;background:none;padding:0 12px;border-radius:8px;font:500 13px Inter,sans-serif;color:#687083;cursor:pointer}.app.r-team .t4-seg button.on{background:#fff;color:#163a7f;box-shadow:0 1px 2px rgba(20,34,74,.08)}
    .app.r-team .pi2-duo>.t4-s35{grid-column:span 4!important}.app.r-team .pi2-duo>.t4-s65{grid-column:span 8!important}
    .app.r-team .t4-city{grid-column:1/-1;margin-top:16px;padding:20px!important;display:flex;flex-direction:column;gap:16px}
    .app.r-team .pi2-duo .t4-city{margin-top:0}
    .app.r-team .t4-lg{display:flex;flex-wrap:wrap;gap:6px 14px;font:400 12px Inter,sans-serif;color:#687083}.app.r-team .t4-lg span{display:inline-flex;align-items:center;gap:6px}
    .app.r-team .t4-lg i{width:10px;height:10px;border-radius:2px}.app.r-team .t4-lg i.ln{width:14px;height:0;border-top:2px solid #3d63b8;border-radius:0}.app.r-team .t4-lg i.ln.dash{border-top:2px dashed #c3cad6}
    .app.r-team .t4-cyt{border:1px solid #e8ebf1;border-radius:8px;overflow-x:auto}
    .app.r-team .t4-cyr{display:grid;grid-template-columns:minmax(180px,1.2fr) minmax(220px,2fr) 140px 120px 130px;align-items:center;column-gap:24px;padding:14px 16px;border-top:1px solid #e8ebf1;min-width:860px;cursor:pointer}
    .app.r-team .t4-cyr:first-child+.t4-cyr{border-top:0}.app.r-team .t4-cyr:hover:not(.hd){background:#f6f7f9}.app.r-team .t4-cyr:focus-visible{outline:2px solid #6f8fd6;outline-offset:-2px}
    .app.r-team .t4-cyr.hd{background:#f7f8fb;border-top:0;padding-top:10px;padding-bottom:10px;cursor:default;font:600 12px/16px Inter,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#687083}
    .app.r-team .t4-cyr .num{text-align:left;display:flex;flex-direction:column;align-items:flex-start;gap:2px}.app.r-team .t4-cyr.hd .num{display:block}
    .app.r-team .t4-cyr .num b{font:500 14px Geist,Inter,sans-serif;color:#14224a}.app.r-team .t4-cyr .num b.neg{color:#c0322a}.app.r-team .t4-cyr .num small{font:400 12px Inter,sans-serif;color:#687083}
    .app.r-team .t4-cyr .num:has(>small:not(.t4-dv)){flex-direction:row;align-items:baseline;justify-content:flex-start;gap:3px}
    .app.r-team .t4-sb{display:flex;gap:2px;height:16px;border-radius:2px;overflow:hidden}
    /* 11 Dec user: ONE bar everywhere on Overview, My Team and Beat Plans: 16 tall, 2px corners, #edf1f7 track, gradient fills
       (state: green #a3dcc0→#5cb88e, amber #f9cfa6→#efa266, red #f3bcb6→#e3827a; neutral grey #e3e7ef→#c3cad6) */
    body .app.app :is(.ds-pbar,.ov-hb,.t4-sb,.t4-ab,.bx-gbar):not(#a):not(#b):not(#c){height:16px!important;border-radius:2px!important;background-color:#edf1f7}
    body .app.app .ov-brr .bar:not(#a):not(#b):not(#c){height:16px!important;border-radius:2px!important;background:#edf1f7!important}
    body .app.app :is(.ov-hb,.t4-sb,.t4-ab) > i:not(#a):not(#b){font-size:11px!important;line-height:16px!important}
    .app.r-team .t4-ab{display:flex;gap:2px;overflow:hidden}.app.r-team .t4-ab i{display:block;height:100%}
    .app.r-team .t4-cal1{display:flex;flex-direction:column;gap:16px}.app.r-team .t4-cal1 > *{margin:0!important}
    .app.r-team .t4-ak{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
    .app.r-team .t4-akt{display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:12px 14px;border:1px solid #e3e7ef;border-radius:8px;background:#fff;cursor:pointer;text-align:left}.app.r-team .t4-akt:hover{border-color:#c3cad6}
    .app.r-team .t4-akt span{display:inline-flex;align-items:center;gap:6px;font:400 12.5px/16px Inter,sans-serif;color:#687083}.app.r-team .t4-akt span i{width:10px;height:10px;border-radius:2px;display:inline-block}
    .app.r-team .t4-akt b{font:600 20px/26px Geist,Inter,sans-serif;color:#14224a}
    @media (max-width:600px){.app.r-team .t4-ak{grid-template-columns:1fr 1fr}}.app.r-team .t4-sb i{display:block;height:100%}
    .app.r-team .t4-sp{display:block}
    .app.r-team .t4-cal{margin-top:16px;padding:20px!important;display:flex;flex-direction:column;gap:16px}
    .app.r-team .t4-cg{display:flex;flex-direction:column;gap:6px}.app.r-team .t4-cw{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;font:600 12px/16px Inter,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#687083;text-align:center}
    .app.r-team .t4-ca{text-transform:none;letter-spacing:0;font:500 12.5px Geist,Inter,sans-serif;color:#33405e;padding-top:6px;border-top:1px solid #e8ebf1}.app.r-team .t4-ca .lo{color:#c0322a;font-weight:600}
    .app.r-team .t4-cc{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
    .app.r-team .t4-cd{height:56px;border-radius:6px;display:flex;flex-direction:column;justify-content:space-between;padding:6px 8px;cursor:pointer}.app.r-team .t4-cd:hover{outline:2px solid #14224a;outline-offset:-2px}.app.r-team .t4-cd.e{background:none;cursor:default}.app.r-team .t4-cd.e:hover{outline:0}
    .app.r-team .t4-cd.off{background:#f6f7f9;color:#8a93a8;cursor:default}.app.r-team .t4-cd.off:hover{outline:0}
    .app.r-team .t4-cd em{font:500 11.5px Geist,Inter,sans-serif;font-style:normal;opacity:.8}.app.r-team .t4-cd b{font:600 14px Geist,Inter,sans-serif;text-align:right}
    .app.r-team .t4-cst{display:flex;align-items:baseline;gap:10px}.app.r-team .t4-cst b{font:600 32px/38px Geist,Inter,sans-serif;color:#14224a}.app.r-team .t4-cst span{font:400 13px/18px Inter,sans-serif;color:#687083}.app.r-team .t4-cst strong{color:#c0322a;font-weight:600}
    .app.r-team .t4-cd.sel{outline:2px solid #14224a;outline-offset:-2px}
    .ds-pbar{display:block;height:16px;border-radius:2px;background:#edf1f7;overflow:hidden;min-width:48px}.ds-pbar i{display:block;height:100%;border-radius:2px;background:#c3cad6}.ds-pbar.g i{background:linear-gradient(90deg,#a3dcc0,#5cb88e)}.ds-pbar.a i{background:linear-gradient(90deg,#f9cfa6,#efa266)}.ds-pbar.r i{background:linear-gradient(90deg,#f3bcb6,#e3827a)}
    .app.r-team .t4-vb{display:flex;flex-direction:column;gap:6px;min-width:96px}.app.r-team .t4-pcr .ds-pbar{flex:1;min-width:56px}
    body .app.r-team .main .pi3-lb:not(#a):not(#b){padding:16px!important}body .app.r-team .main .pi3-lb .pi3-lbh:not(#a):not(#b){margin:0 0 12px!important}
    .t4-dtbl td.t4-on,.t4-dtbl th.t4-on{background:#eef3fd;font-weight:600}.t4-mh{margin:16px 0 8px;font:600 14px Inter,sans-serif;color:#14224a}
    @media (max-width:600px){.app.r-team .t4-cb{flex-wrap:wrap;justify-content:center}.app.r-team .t4-cl{flex-basis:100%}.app.r-team .t4-tl{grid-column:span 3}.app.r-team .t4-tl.w{grid-column:span 6}.app.r-team .t4-kr{grid-template-columns:1fr auto 44px;row-gap:6px}.app.r-team .t4-kr .t4-bar{grid-column:1/-1;grid-row:2}.app.r-team .t4-gf{flex-wrap:wrap}}
    @media (max-width:1100px){.app.r-team .t4-two{grid-template-columns:1fr}.app.r-team .t4-gl{height:auto;max-height:420px;min-height:0}.app.r-team .pi2-duo>.t4-s35,.app.r-team .pi2-duo>.t4-s65{grid-column:1/-1!important}}
    `);
  }

  const kick = rc.kicker; rc.kicker = function () { return P.R && P.R.name === 'team' && P.R.q && P.R.q.nv === '1' ? 'My Team' : kick.apply(this, arguments); };

  // sidebar: the single My Team entry (18 Nov: the new version is final)
  try { const fo = P.NAV.find(([g]) => g === 'Field Operations'); if (fo) { const i = fo[1].findIndex((x) => x[0] === 'team?nv=1'); if (i >= 0) fo[1].splice(i, 1); } } /* one My Team entry: it opens the new version */ catch (e) { /* nav not ready */ }
  // the first version's address still works
  P.route('team2', { title: () => '', render: () => { if (typeof location !== 'undefined') setTimeout(() => { location.hash = '#/team'; }, 0); return ''; } });
})();

/* ===== SE detail (new) · #/se/<id>?nv=1 — 18 Nov 2026, Batch 2 (think.md §3.2). The original SE page is untouched:
   without ?nv=1 it renders exactly as before. One period (Today · Yesterday · This week · This month) drives every block,
   and every number comes from the SE's own totals (s.p), the same source as My Team and the KPI cards. ===== */
(function () {
  'use strict';
  const P = window.P, D = window.PD; if (!P || !D) return;
  const rc = P.routes && P.routes.se; if (!rc || rc._nv2) return; rc._nv2 = 1;
  const esc = P.esc; const ic = (n, s = 14) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px" `);
  const NV = (R) => !!(R && (R.name === 'se' || (R.q && R.q.nv === '1'))); // 23 Nov user: the same SE page everywhere
  const SPP = [['today', 'Today'], ['yday', 'Yesterday'], ['l7', 'Last 7 days'], ['week', 'This week'], ['mtd', 'This month']];
  const per = () => { const g = (P.S.f || {}).period || 'today'; return SPP.some((x) => x[0] === g) ? g : g === 'lm' || g === 'custom' ? 'mtd' : 'today'; }; /* 24 Nov user: one period control (the page header), Today by default; the profile follows it */
  const SEGL = { today: 'Today', yday: 'Yesterday', l7: 'Last 7 days', week: 'Week', mtd: 'MTD' }; // 24 Nov user: the toggle uses the standard period names
  const perL = (k) => (SPP.find((x) => x[0] === k) || [0, ''])[1];
  const pc = (a, b) => (b > 0 ? a / b : null); const fst = (s) => s.name.split(' ')[0];
  const S = (P.S.t3 = P.S.t3 || {});
  // full-period target and the share of it expected by now
  const span = (k) => { const W = P.wk(); const md = D.monthDays || 25; return k === 'today' || k === 'yday' ? 1 / md : k === 'l7' ? 7 / md : k === 'week' ? W.len / md : 1; };
  const done = (k) => { const W = P.wk(); const md = D.monthDays || 25; return k === 'yday' || k === 'l7' ? 1 : k === 'today' ? Math.min(1, D.dayProgress || 1) : k === 'week' ? Math.min(1, (D.periodDays.week || 1) / W.len) : Math.min(1, (D.elapsedDays || 1) / md); };
  const prevK = { today: 'lwd', yday: 'lwfull', l7: 'l7prev', week: 'lweek', mtd: 'pmtd' };

  function metrics(s, k) {
    const v = (m, kk) => P.pv(s, m, kk || k); const sp = span(k), dn = done(k);
    const row = (key, l, a, full, money) => ({ key, l, a, full, exp: full * dn, money, p: pc(a, full * dn) });
    return [
      row('gmv', 'GMV', v('gmv'), (s.target.gmv || 0) * sp, 1),
      row('partnr', 'Partnr GMV', v('partnr'), (s.target.partnr || 0) * sp, 1),
      /* 10 Dec user: the five target KPIs (Unique customers replaced by Qualifying orders; Reactivated added) */
      row('qorders', 'Qualifying orders', v('qorders'), (s.target.orders || 0) * (((s.p.lm || {}).orders ? ((s.p.lm || {}).qorders || 0) / s.p.lm.orders : 0.65)) * sp, 0),
      row('newc', 'New customers', v('newc'), (s.target.newc || 0) * sp, 0),
      row('react', 'Reactivated', v('react'), (s.target.react || 0) * sp, 0),
    ];
  }
  // health score: the same 7 parts as the original card (proposal weights), returned as data
  // 24 Nov user: the health score uses the client's 13 locked parameters (feature list CM-87 / CM-88, 16 Nov), month to date.
  // Weights are a proposal (sum 100). Attendance reads the same record as the attendance calendar, so the two always agree.
  // Parameters the sample data has no source for yet (pay rules, AI adoption, note quality, lead response, feedback, training) are seeded per SE.
  const HS_W = [['visits', 'Visits', 10], ['orders', 'Orders', 10], ['calls', 'Calls', 6], ['beat', 'Beat plan adherence', 10], ['pay', 'Partner pay rules compliance', 6], ['ai', 'AI suggestion adoption', 6], ['coach', 'Coaching follow-through', 6], ['att', 'Attendance and punctuality', 10], ['notes', 'Visit notes quality', 6], ['lead', 'Response time on leads', 6], ['conv', 'Conversion rate', 10], ['fb', 'Customer feedback', 8], ['train', 'Training completion', 6]];
  P.HS_W = HS_W;
  P.seHealth13 = (s) => health(s); // 7 Dec audit: the VP dashboard reads the same health score for the real (NC1) SEs
  function health(s) {
    const m = (k) => P.pv(s, k, 'mtd'); const cl = (v) => Math.max(0, Math.min(1, v)); const sc = (r, lo, hi) => cl((r - lo) / (hi - lo));
    const md = D.monthDays || 25, el = Math.max(1, D.elapsedDays || 1); const r = D.seeded('hs13|' + s.id); const sk = Math.max(0.6, Math.min(1.2, s.skill || 0.9));
    const hist = P.spAttHist ? P.spAttHist(s) : []; const N = Math.min(28 + ((D.now.getDay() + 6) % 7), hist.length || 0); const H4 = hist.slice(0, N);
    const work = H4.filter((x) => x.st !== 'off' && x.st !== 'leave').length; const onT = H4.filter((x) => x.st === 'in').length; const late = H4.filter((x) => x.st === 'late').length;
    const fu = (D.nextSteps || []).filter((x) => x.se === s.id && (x.status === 'Done' || x.dueIn < 0)); const kept = fu.filter((x) => x.status === 'Done').length;
    const team = D.ses.map((x) => (P.pv(x, 'visitsC', 'mtd') ? P.pv(x, 'orders', 'mtd') / P.pv(x, 'visitsC', 'mtd') : 0)).sort((a, b) => a - b); const med = team[Math.floor(team.length / 2)] || 1;
    const conv = m('visitsC') ? m('orders') / m('visitsC') : 0; const oT = (s.target.orders || 0) * el / md; const cT = 8 * el;
    const vis = (D.interactions || []).filter((i) => i.se === s.id && i.type === 'visit'); const clean = vis.length ? vis.filter((i) => !(i.flags || []).length).length / vis.length : 1;
    const seeded = (lo, hi) => lo + (hi - lo) * cl(r() * 0.55 + (sk - 0.6) * 0.75);
    const pay = seeded(0.7, 1), ai = seeded(0.35, 0.9), lead = Math.round(12 - seeded(0, 1) * 10), fb = seeded(3.4, 4.8), tr0 = seeded(0.5, 1); const TR = P.seTraining ? P.seTraining(s) : null; const tr = TR ? TR.passed / TR.mods.length : tr0; /* 10 Dec user: same modules as the Training card */
    const V = {
      visits: [m('visitsP') ? sc(m('visitsC') / m('visitsP'), 0.35, 0.8) : 1, `${P.num(m('visitsC'))} of ${P.num(m('visitsP'))} planned visits`],
      orders: [oT ? sc(m('orders') / oT, 0.5, 1) : 1, `${P.num(m('orders'))} orders · ${P.num(Math.round(oT))} expected by now`],
      calls: [sc(m('calls') / cT, 0.3, 0.9), `${P.num(m('calls'))} calls · ${P.num(Math.round(cT))} expected by now`],
      beat: [m('visitsP') ? sc(m('visitsC') / m('visitsP') * 0.97, 0.3, 0.78) : 1, `${P.pct(m('visitsP') ? Math.min(1, m('visitsC') / m('visitsP') * 0.97) : 1)} of planned visits done in plan order`],
      pay: [sc(pay, 0.7, 0.98), `${P.pct(pay)} of orders within pay rules`],
      ai: [sc(ai, 0.3, 0.8), `${P.pct(ai)} of AI suggestions acted on`],
      coach: [fu.length ? sc(kept / fu.length, 0.5, 1) : 1, fu.length ? `${kept} of ${fu.length} promises kept` : 'No promises due yet'],
      att: [work ? sc((onT + late * 0.5) / work, 0.7, 1) : 1, `${onT} on time · ${late} late of ${work} working days (last 4 weeks)`],
      notes: [sc(clean, 0.15, 0.65), `${P.pct(clean)} of visits logged with no quality flag`],
      lead: [sc(12 - lead, 0, 8), `Answers a new lead in ${lead} h on average`],
      conv: [sc(conv / med, 0.5, 1.15), `${conv.toFixed(2)} orders per visit · team ${med.toFixed(2)}`],
      fb: [sc(fb, 3.4, 4.6), `${fb.toFixed(1)} of 5 from customers`],
      train: [sc(tr, 0.35, 0.9), TR ? `${TR.passed} of ${TR.mods.length} training modules passed` : `${P.pct(tr)} of assigned training done`],
    };
    const PAR = HS_W.map(([k, l, w]) => ({ k, l, w, v: V[k][0], d: V[k][1], pts: Math.round(V[k][0] * w) }));
    const score = Math.min(100, P.sum(PAR, (x) => x.pts)); const byV = PAR.slice().sort((a, b) => b.v - a.v);
    // 24 Nov user: persona back on the profile (it was on the old SE page), from the same parameters, with the reason
    const g = (k) => (PAR.find((x) => x.k === k) || {}).v || 0;
    const persona = (s.tenureDays || 999) < 60 ? ['New', 'Still ramping up; judged on habits, not results'] : score < 55 ? ['Struggling', 'Several basics slipping at once'] : g('conv') >= 0.8 && g('orders') >= 0.75 ? ['Closer', 'Turns visits into orders better than most'] : g('att') >= 0.85 && g('visits') >= 0.8 ? ['Early starter', 'On time and covers the plan'] : g('calls') >= 0.8 ? ['Caller', 'Works the phone well between visits'] : g('fb') >= 0.8 ? ['Relationship builder', 'Customers rate them highly'] : ['Steady', 'Consistent, no single strength or gap'];
    return { score, PAR, persona, strengths: byV.filter((x) => x.v >= 0.75).slice(0, 3), risks: byV.slice().reverse().filter((x) => x.v < 0.55).slice(0, 3) };
  }
  P.seHealth = (s) => health(s);
  P.modals.t3hs = (m) => { const s = D.seById[m.se]; const H = health(s);
    return { title: `Health score · ${esc(s.name)}`, sub: `${H.score} of 100 · month to date · the client's 13 parameters · weights are a proposal`,
      body: `<div class="t3-hpx"><div><span>Persona</span><b>${esc(H.persona[0])}</b><small>${esc(H.persona[1])}</small></div><div><span>Strengths</span>${H.strengths.length ? H.strengths.map((x) => `<b class="ok">${esc(x.l)}</b>`).join('') : '<small>None stand out yet</small>'}</div><div><span>Risks</span>${H.risks.length ? H.risks.map((x) => `<b class="rk">${esc(x.l)}</b>`).join('') : '<small>No weak spots</small>'}</div></div><div class="t3-hp">${H.PAR.map((x) => `<div class="t3-hpr"><span class="l">${esc(x.l)}<small>${esc(x.d)}</small></span><span class="b"><i class="${x.v < 0.5 ? 'bad' : ''}" style="width:${(x.v * 100).toFixed(0)}%"></i></span><span class="p num">${x.pts}<small> / ${x.w}</small></span></div>`).join('')}</div>` }; };

  // one AI line for the page: a verdict, the main reason, one action
  function verdict(s, k, M) {
    const v = (m) => P.pv(s, m, k); const behind = M.filter((r) => r.p != null && r.p < 0.9).sort((a, b) => a.p - b.p);
    const vis = v('visitsP') ? v('visitsC') / (v('visitsP') * (k === 'today' ? Math.min(1, D.dayProgress || 1) : 1)) : null;
    const od = (D.nextSteps || []).filter((x) => x.se === s.id && x.status !== 'Done' && x.dueIn < 0).length;
    const ok = !behind.length;
    const why = ok ? `${esc(fst(s))} is on pace on GMV, Partnr and new customers` : `${esc(behind[0].l)} is at ${P.pct(behind[0].p)} of pace${vis != null && vis < 0.7 ? `, because only ${P.pct(Math.min(1, vis))} of planned visits are done` : ''}`;
    const msg = ok ? 'Good pace this period. Keep it going.' : `You’re behind on ${behind[0].l} this period. Let’s talk about the customers who can order this week.`;
    return `<section class="t3-ai"><span class="t3-aii">${ic('sparkle', 16)}</span><div class="t3-aib"><span class="t3-v ${ok ? 'ok' : 'bad'}">${ok ? 'On track' : 'Not on track'}</span><p>${why}.</p></div>
      ${od ? `<div class="t3-big"><b class="num">${od}</b><span>follow-up${od === 1 ? '' : 's'} overdue</span></div>` : ''}
      ${ok ? '' : `<div class="t3-aia"><button type="button" class="btn sm" data-act="call" data-se="${s.id}">${ic('phone', 14)}Call</button><button type="button" class="btn sm primary" data-act="modal" data-n="nudge" data-ses="${s.id}" data-text="${esc(msg)}">${ic('send', 14)}Send nudge</button></div>`}</section>`;
  }
  P.tgt18 = (o) => { const W = (x) => (Math.max(0, Math.min(1, x || 0)) * 100).toFixed(1) + '%'; const beh = (p) => p != null && p < 0.85;
    const word = (p) => (p == null ? '' : p >= 0.995 && p <= 1.005 ? 'On pace' : p > 1 ? `${P.pct(p - 1)} ahead` : `${P.pct(1 - p)} behind`);
    const bar = (r, p) => `<span class="b"><i class="${beh(p) ? 'r' : ''}" style="width:${W(r)}"></i>${o.exp != null ? `<u style="left:${W(p > 0 && r > 0 ? r / p : o.exp)}"></u>` : ''}</span>`; // the tick is that target's own expected share, so bar, tick and "behind" always agree
    const w = (r, p) => (o.exp != null ? `<em class="${beh(p) ? 'r' : ''}">${word(p)}</em>` : `<em>${P.pct(r)}</em>`);
    return `<section class="card t3-c t3-tg t3-tg3"><div class="t3-h"><h3>Targets</h3>${o.exp != null ? '<span class="t3-meta"><u></u>Expected by now</span>' : ''}</div>
      <div class="tp"><div class="n"><b class="num">${P.pct(o.ach)}</b><span>${esc(o.of)}</span>${o.exp != null ? `<em class="${beh(o.pace) ? 'r' : ''}">${word(o.pace)}${/pace/.test(word(o.pace)) ? '' : ' pace'}</em>` : ''}</div>${bar(o.ach, o.pace)}</div>
      <div class="rs">${o.rows.map((r) => `<div class="tr3"><span class="l">${esc(r.l)}</span>${bar(r.r, r.p)}<span class="v"><b class="num">${r.a}</b><small>/ ${r.t}</small></span>${w(r.r, r.p)}</div>`).join('')}</div></section>`; };
  // GMV against target over 6 periods, as % of the target due (one scale, no stretched bars)
  function paceBars(s) {
    const pts = [['Yesterday', 'yday', 1], ['Today', 'today', null], ['Last week', 'lweek', 1], ['This week', 'week', null], ['Last month', 'lm', 1], ['This month', 'mtd', null]].map(([l, k, full]) => {
      const a = P.pv(s, 'gmv', k); const md = D.monthDays || 25; const W = P.wk();
      const tgt = k === 'lm' ? s.target.gmv : k === 'lweek' ? s.target.gmv * W.len / md : k === 'yday' ? s.target.gmv / md : P.pv(s, 'tgt', k);
      return { l, a, t: tgt, p: pc(a, tgt) || 0 }; });
    const top = Math.max(1.2, ...pts.map((x) => x.p)); const tone = (p) => (p >= 1 ? 'g' : p >= 0.85 ? 'w' : 'r'); const T = (100 / top).toFixed(1);
    const rows = pts.map((x) => `<div class="t3-gr" title="${esc(x.l)}: ${P.inr(x.a)} of ${P.inr(x.t)} target"><span class="l">${esc(x.l)}</span><span class="b"><s style="width:${T}%"></s><i class="${tone(x.p)}" style="width:${Math.max(1, Math.min(x.p, top) / top * 100).toFixed(1)}%"></i><u style="left:${T}%"></u></span><b class="num ${tone(x.p) === 'r' ? 'neg' : tone(x.p) === 'w' ? 'wn' : 'ok'}">${P.pct(x.p)}</b><span class="a">${P.inr(x.a)} <small>of ${P.inr(x.t)}</small></span></div>`).join('');
    return `<section class="card t3-c t3-pace2"><div class="t3-h"><h3>GMV vs Target</h3><span class="t3-meta">line = 100% of target</span></div><div class="t3-grs">${rows}</div></section>`;
  }
  function ring(s) {
    const H = health(s); const t = H.score >= 75 ? 'g' : H.score >= 55 ? 'w' : 'r'; const word = { g: 'Healthy', w: 'Needs attention', r: 'At risk' }[t];
    const G = { g: ['#a3dcc0', '#5cb88e'], w: ['#f9cfa6', '#efa266'], r: ['#f4b6af', '#e3827a'] }[t];
    const R = 80, cx = 100, cy = 96, L = Math.PI * R, f = Math.max(0.01, Math.min(1, H.score / 100));
    const ang = Math.PI * (1 - f), kx = cx + R * Math.cos(ang), ky = cy - R * Math.sin(ang);
    const arc = `M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`;
    return `<section class="cc5 t3-hs3" role="button" tabindex="0" data-act="modal" data-n="t3hs" data-se="${s.id}" aria-label="Health score ${H.score} of 100: see the 13 parts">
      <div class="t3-h"><h3>Health score</h3></div>
      ${P.gauge(f, H.score, '/ 100', null, null)}
      <div class="t3-gs"><span class="t3-hw ${t}"><i></i>${word}</span><span class="t3-psn" title="${esc(H.persona[1])}">${esc(H.persona[0])}</span></div>
      <div class="t3-lo"><span class="h">Lowest scores</span>${H.PAR.slice().sort((a, b) => a.v - b.v).slice(0, 3).map((x) => `<div class="lr3" title="${esc(x.d)}"><span>${esc(x.l)}</span><span class="b"><i class="${x.v < 0.55 ? 'r' : ''}" style="width:${Math.max(3, x.v * 100).toFixed(0)}%"></i></span><b class="num">${Math.round(x.v * 100)}</b></div>`).join('')}</div></section>`; /* 21 Dec user: "a lot of negative space": the three lowest of the 13 parts fill the card */
  }
  // 23 Nov comment: overall target completion first, then one card per metric in the Campaign card style (value / target · bar with the expected line · pace in words)
  function targets(s, k, M) {
    const dn = done(k); const now = k === 'today' || k === 'week' || k === 'mtd';
    const T = M.filter((r) => r.full > 0); const ach = T.length ? T.reduce((a, r) => a + Math.min(1, r.a / r.full), 0) / T.length : 0; const pace = T.length ? T.reduce((a, r) => a + (r.p || 0), 0) / T.length : 0;
    const tone = (p) => (p == null ? '' : p >= 0.995 ? 'g' : p >= 0.85 ? 'w' : 'r');
    const W = (x) => (Math.max(0, Math.min(1, x)) * 100).toFixed(1) + '%';
    const bar = (fill, t) => `<div class="t3-tb"><i class="${t}" style="width:${W(fill)}"></i>${now ? `<u style="left:${W(dn)}"></u>` : ''}</div>`;
    const word = (p) => (p == null ? '' : p >= 0.995 && p <= 1.005 ? 'On pace' : p > 1 ? `${P.pct(p - 1)} ahead of pace` : `${P.pct(1 - p)} behind pace`);
    const cards = M.map((r) => { const f = r.money ? P.inr : (x) => P.num(x > 0 && x < 1 ? 1 : Math.round(x)); /* 24 Dec user: customers and orders are whole; a day's share of a small monthly target shows 1, not 0 */
      if (r.key === 'buyers' && false) { const d = r.a - (r.prev || 0); return `<div class="t3-tc"><span class="l">${esc(r.l)}</span><div class="v"><b class="num">${P.num(r.a)}</b><small>no target</small></div><div class="t3-tb e"></div><span class="s ${d < 0 ? 'r' : ''}">${d >= 0 ? '+' : '−'}${P.num(Math.abs(d))} vs last period</span></div>`; }
      return `<div class="t3-tc" title="${esc(r.l)}: ${f(r.a)} of ${f(r.full)}${now ? ` · expected by now ${f(r.exp)}` : ''}"><span class="l">${esc(r.l)}</span><div class="v"><b class="num">${f(r.a)}</b><small>/ ${f(r.full)}</small></div>${bar(r.full ? r.a / r.full : 0, tone(r.p))}<span class="s ${tone(r.p)}">${now ? word(r.p) : P.pct(r.full ? r.a / r.full : 0) + ' of target'}</span></div>`; }).join('');
    // 30 Nov user: the overall score is a gauge like the health score, with more room; the four targets stay as they are below it
    const gt = tone(pace) || 'w'; const GG = { g: ['#a3dcc0', '#5cb88e'], w: ['#f9cfa6', '#efa266'], r: ['#f4b6af', '#e3827a'] }[gt];
    const R = 80, cx = 100, cy = 96, L = Math.PI * R, f = Math.max(0.01, Math.min(1, ach)); const ang = Math.PI * (1 - f), kx = cx + R * Math.cos(ang), ky = cy - R * Math.sin(ang); const arc = `M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`;
    const gauge = P.gauge(f, P.pct(ach), '', null, null); void kx; void ky; void arc; void L;
    /* 21 Dec user: "targets and health score bar look completely the same": the gauge stays with Health score (a score out of 100);
       Targets is one long progress bar and a bar per target, each with a tick for where it should be by now */
    void gauge; void cards;
    return P.tgt18({ of: `of the target for ${({ today: 'today', yday: 'yesterday', l7: 'the last 7 days', week: 'this week', mtd: 'this month' })[k] || perL(k).toLowerCase()}`, ach, pace, exp: now ? dn : null,
      rows: M.map((r) => { const f = r.money ? P.inr : (x) => P.num(x > 0 && x < 1 ? 1 : Math.round(x)); return { l: r.l, a: f(r.a), t: f(r.full), r: r.full ? r.a / r.full : 0, p: r.p }; }) });
    return `<section class="card t3-c t3-tg t3-tg2"><div class="t3-h"><h3>Targets</h3></div>
      <div class="t3-to t3-to2">${gauge}<div class="t3-tov"><span class="m">of the target for ${esc(({ today: 'today', yday: 'yesterday', l7: 'the last 7 days', week: 'this week', mtd: 'this month' })[k] || perL(k).toLowerCase())}</span><span class="s ${tone(pace)}">${now ? word(pace) : ''}</span></div></div>
      <div class="t3-tcs">${cards}</div></section>`;
  }

  // brand and category mix from this SE's orders in the selected period (share of sales; no team tick, no duplicate label)
  const win = (k) => { const W = P.wk(); return k === 'today' ? [0, 0] : k === 'yday' ? [1, 1] : k === 'l7' ? [0, 6] /* 21 Dec: Last 7 days used the whole month */ : k === 'week' ? [0, W.day - 1] : [0, D.now.getDate() - 1]; };
  const pwin = (k) => { const W = P.wk(); const [a, b] = win(k); const n = b - a + 1; return k === 'l7' ? [7, 13] : k === 'week' ? [W.day - 1 + 1, W.day - 1 + 7] : k === 'mtd' ? [D.now.getDate(), D.now.getDate() + 29] : [a + 7, b + 7]; };
  function mixAgg(s, w, key) { const m = {}; let t = 0; (D.orders || []).forEach((o) => { if (o.se !== s.id || o.kam || o.status === 'Cancelled' || o.daysAgo < w[0] || o.daysAgo > w[1]) return; (o.lines || []).forEach((l) => { const sku = D.skuById[l.sku] || {}; const id = key(sku); if (!id) return; const v = l.qty * l.price; m[id] = (m[id] || 0) + v; t += v; }); }); return { m, t }; }
  function mixCard(s, k, title, key, nameOf, n, withChange) {
    const note = ''; // 30 Nov user: the mix always follows the selected period; with no sales it says so instead of switching to this month
    const a = mixAgg(s, win(k), key), b = mixAgg(s, pwin(k), key); const rows = Object.entries(a.m).sort((x, y) => y[1] - x[1]).slice(0, n);
    const mx = rows.length ? rows[0][1] / a.t : 1;
    const body = rows.length ? rows.map(([id, v]) => { const sh = v / a.t, psh = b.t ? (b.m[id] || 0) / b.t : null; const d = psh == null ? null : (sh - psh) * 100;
      return `<div class="t3-mr"><span class="l">${esc(nameOf(id))}</span><span class="b"><i style="width:${(sh / mx * 100).toFixed(1)}%"></i></span><span class="v num">${P.pct(sh)}</span>${withChange ? `<span class="c num ${d != null && d <= -3 ? 'neg' : ''}">${d == null ? '—' : (d >= 0 ? '+' : '−') + Math.abs(d).toFixed(0) + '%'}</span>` : ''}</div>`; }).join('')
      : P.empty(`No orders ${k === 'today' ? 'today' : 'in this period'}`, '', 'cart');
    return `<section class="card t3-c t3-mix"><div class="t3-h"><h3>${title}</h3><span class="t3-meta">${[withChange ? 'change vs last period' : '', String(note || '').replace(/^\s*·\s*/, '')].filter(Boolean).join(' · ')}</span></div>${body}</section>`;
  }
  // field discipline = showing up on time: one cell per working day from the attendance record (the same record as the
  // Attendance tab). Orders are not used here: the per-day order list is a sample that disagrees with the SE's totals.
  // 20 Nov user ("what happened to field discipline?"): a period with few days left it nearly empty. It now always shows the
  // last 4 weeks as a calendar (Mon to Sun), whatever period is picked, with the counts for those 4 weeks.
  function discipline(s) {
    const hist = P.spAttHist ? P.spAttHist(s) : []; const N = Math.min(28 + ((D.now.getDay() + 6) % 7), hist.length || 0);
    const dt = (d) => new Date(+D.now - d * 864e5);
    const cls = (st) => (st === 'in' ? 'met' : st === 'late' ? 'late' : st === 'off' || st === 'leave' ? 'off' : 'abs');
    const txt = (x) => (x.st === 'in' ? `On time · ${x.in}` : x.st === 'late' ? `Late start · ${x.in}` : x.st === 'off' ? 'Weekly off' : x.st === 'leave' ? 'On leave' : 'No check-in');
    const days = []; for (let d = N - 1; d >= 0; d--) { const a = hist[d] || {}; days.push({ d, st: a.st || 'off', in: a.in, out: a.out }); }
    const work = days.filter((x) => x.st !== 'off' && x.st !== 'leave'); const lateN = days.filter((x) => x.st === 'late').length; const absN = days.filter((x) => cls(x.st) === 'abs').length;
    const onT = work.length ? work.filter((x) => x.st === 'in').length / work.length : 0;
    const mins = work.filter((x) => x.in).map((x) => { const [h, m] = x.in.split(':').map(Number); return h * 60 + m; }); const avg = mins.length ? Math.round(mins.reduce((a, b) => a + b, 0) / mins.length) : null;
    const lead = (dt(N - 1).getDay() + 6) % 7; const tail = 6 - ((D.now.getDay() + 6) % 7);
    const cells = Array.from({ length: lead }, () => '<div class="t3-dc pad"></div>').concat(days.map((x) => { const t = dt(x.d); return `<div class="t3-dc ${cls(x.st)} ${x.d === 0 ? 'now' : ''}" title="${esc(t.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }))}: ${esc(txt(x))}"><span>${t.getDate() === 1 || x.d === N - 1 ? t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : t.getDate()}</span>${x.in ? `<em>${esc(x.in)}${x.out ? ` – ${esc(x.out)}` : x.d === 0 ? ' – now' : ''}</em>` : ''}</div>`; }), Array.from({ length: tail }, () => '<div class="t3-dc pad fut"></div>'));
    return `<section class="card t3-c t3-disc t3-disc2"><div class="t3-h"><h3>Field Discipline</h3><span class="t3-meta">last 4 weeks · ${P.num(work.length)} working days</span></div>
      <div class="t3-dk"><div><b class="num ${lateN >= 3 ? 'neg' : ''}">${lateN}</b><span>late starts</span></div><div><b class="num ${absN ? 'neg' : ''}">${absN}</b><span>days without a check-in</span></div><div><b class="num ${onT < 0.8 ? 'neg' : ''}">${P.pct(onT)}</b><span>on time</span></div><div><b class="num">${avg == null ? '' : String(Math.floor(avg / 60)).padStart(2, '0') + ':' + String(avg % 60).padStart(2, '0')}</b><span>average check-in</span></div></div>
      <div class="t3-cal"><div class="t3-wd">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((w) => `<span>${w}</span>`).join('')}</div><div class="t3-ds2">${cells.join('')}</div></div>
      <div class="t3-dl"><span><i class="met"></i>On time</span><span><i class="late"></i>Late start</span><span><i class="abs"></i>No check-in</span><span><i class="off"></i>Off / leave</span></div></section>`;
  }
  function overview(s) {
    const k = per(); const M = metrics(s, k); const catName = (id) => ((D.categories || []).find((c) => c.id === id) || {}).name || ({ spr: 'Spare parts' })[id] || id; /* 24 Nov: catalogue-only SKUs carry cat 'spr' */
    return `<div class="sp2-body t3b">${verdict(s, k, M)}<div class="t3-r1 t3-r1b">${ring(s)}${targets(s, k, M)}</div>
      <div class="t3-r2">${mixCard(s, k, 'Top brands', (x) => x.brand, (id) => id, 6, false)}${mixCard(s, k, 'Category mix', (x) => x.cat, catName, 6, false)}</div>${P.seTrainCard ? P.seTrainCard(s) : ''}${P.seDay ? P.seDay(s.id, { name: String(s.name || '').split(' ')[0], ci: s.att && (s.att.status === 'in' || s.att.status === 'late') ? s.att.time : null, off: !s.att || s.att.status === 'leave', real: 1 }) : ''}</div>`; /* 9 Dec user: the day as time on visits, calls, breaks */
  }
  function header(h, s) {
    /* 21 Dec user: "Beat plan calendar" in the header opens this SE's own beat plan (link built in mod-team.js) */
    // geography is dark store · city · cluster only (no 4th level)
    h = h.replace(/(<\/svg> [^<·]+ · [^<·]+ · [^<·]+) · [^<]+(<\/span>)/, '$1$2');
    // gates as tags in the header (moved out of the targets footer)
    const wk = h.match(/Weekly gate<\/span><span class="badge (\w*)">([^<]+)<\/span>(?:<span class="d">([^<]*)<\/span>)?/);
    const mo = h.match(/Monthly gate<\/span><span class="dst-pc (\w*)"><i><\/i>([^<]+)<\/span>/);
    // 30 Nov user: coloured gate tags on one line with the cohort tag; the monthly gate is just a coloured "On pace" tag
    const gtag = (txt, tn, title) => `<a class="t3-gate ${tn}" href="#/incentives?tab=eligibility&amp;se=${s.id}" title="${esc(title || '')}">${esc(txt)}</a>`;
    // 30 Nov user: the tags read the SE's own gate data, so they show on every tab (they were read from the Overview footer and vanished on other tabs)
    void wk; void mo; const mg = s.cohort !== 'None' && P.mGate ? P.mGate(s) : null;
    const wst = s.cohort === 'None' ? '' : ({ open: 'open', atrisk: 'at risk', locked: 'locked' })[s.gate] || ''; const mst = !mg ? '' : mg.risk ? 'At risk' : (mg.pct >= 1 || mg.pace >= 1) ? 'On track' : 'Behind pace';
    const wtn = /open/i.test(wst) ? 'ok' : /lock/i.test(wst) ? 'bad' : 'warn'; const mtn = /track|pace$/i.test(mst) && !/behind/i.test(mst) ? 'ok' : /behind/i.test(mst) ? 'warn' : 'bad';
    const cohM = h.match(/<span class="tm14-coh"[^>]*>[\s\S]*?<\/span>/); if (cohM) h = h.replace(cohM[0], '');
    const tags = (cohM ? cohM[0] : '') + (wst ? gtag('Weekly gate · ' + wst, wtn, 'Weekly gate') : '') + (mst ? gtag(mtn === 'ok' ? 'On pace' : mtn === 'warn' ? 'Behind pace' : 'At risk', mtn, 'Monthly gate: missing it forfeits the month’s incentive') : '');
    if (tags) h = h.replace('</div></div>\n        <div class="sp2-acts"', `</div><div class="t3-gates">${tags}</div></div>\n        <div class="sp2-acts"`);
    // 24 Nov user: the SE card is spacious like the Settings profile · detail tiles under the name
    { const ten = (s.tenureDays || 0) >= 365 ? `${(s.tenureDays / 365).toFixed(1)} years` : (s.tenureDays || 0) >= 60 ? `${Math.round(s.tenureDays / 30)} months` : `${s.tenureDays || 0} days`;
      void ten; const ph = String(s.phone || '').replace(/\D/g, ''); const T = [['POC ID', esc(s.id)], ['Dark store', `<a class="t3-lk" href="#/tstore/${encodeURIComponent(s.store)}">${esc(P.storeName(s.store).replace(/ \(.*\)$/, ''))}</a>`], ['Phone', ph.length >= 4 ? `<span class="t3-ph">${S.ph && S.ph[s.id] ? esc(s.phone) : `+91 •••••• ${ph.slice(-4)}`}<button type="button" class="t3-eye" data-act="t3Ph" data-se="${s.id}" title="${S.ph && S.ph[s.id] ? 'Hide' : 'Show'} the number" aria-label="${S.ph && S.ph[s.id] ? 'Hide' : 'Show'} the number">${ic('eye', 14)}</button></span>` : '—'], ['Customers', P.num((s.mechs || []).length)]]; /* 30 Nov user: no tenure tile; the phone is masked; the dark store opens its page */
      h = h.replace(/(<section class="card sp2-h">[\s\S]*?)(<\/section>)/, (m0, a1, a2) => `${a1}<div class="sp2-tiles">${T.map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>${a2}`); }
    // period control: the design-system segmented control
    h = h.replace(/<div class="sp-persw">[\s\S]*?<\/div><\/div>/, ''); // 30 Nov user: the period control sits on the tab row of the tabs that use it
    // keep the tabs on the new page
    h = h.replace(/(["'])#\/se\/(SE-\d+)\?(?!nv=1)/g, '$1#/se/$2?nv=1&').replace(/(["'])#\/se\/(SE-\d+)\1/g, '$1#/se/$2?nv=1$1');
    return h;
  }
  const takeEl = (h, i, tag) => { const re = new RegExp('<' + tag + '\\b|</' + tag + '>', 'g'); re.lastIndex = i; let d = 0, m; while ((m = re.exec(h))) { d += m[0][1] === '/' ? -1 : 1; if (!d) return [i, m.index + m[0].length]; } return null; };
  /* ---- tabs (think.md §3.2) ---- */
  const dayTxt = (d) => (d === 0 ? 'Today' : d === 1 ? 'Yesterday' : new Date(+D.now - d * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }));
  const tone = (t) => (/order|complet|done|deliver/i.test(t) ? 'ok' : /miss|no order|not|cancel|fail|short/i.test(t) ? 'bad' : '');
  const lab = (t) => `<span class="t3-lab ${tone(t)}">${t}</span>`;
  // 23 Nov user: the period is a page filter, so the table-level "Period" dropdown goes
  const dropDW = (h) => { for (let g = 0; g < 4; g++) { const i = h.search(/<span class="tm14-dd" data-stop="1"><button type="button" class="fbtn (?:on)?\s*" data-act="pop" data-id="dd-spdw"/); if (i < 0) break; const r = takeEl(h, i, 'span'); if (!r) break; h = h.slice(0, r[0]) + h.slice(r[1]); } return h; };
  const dwFor = (k) => (k === 'today' || k === 'yday' ? k : k === 'l7' ? '7' : k === 'week' ? String(Math.max(1, P.wk().day)) : String(Math.max(1, D.now.getDate())));
  const perSeg = () => { const k = per(); return `<div class="sp-persw"><div class="pseg" role="tablist" aria-label="Period">${SPP.map(([v, l]) => `<button type="button" role="tab" aria-selected="${v === k}" class="${v === k ? 'on' : ''}" data-act="spPer" data-v="${v}">${SEGL[v] || l}</button>`).join('')}</div></div>`; };
  // each Activity list keeps its own period; the last 7 days to start with, because today is already at the top of the tab
  const secP = (x) => ((P.S.tm.spSec = P.S.tm.spSec || {})[x] || 'l7');
  P.A.spSec = (d) => { (P.S.tm.spSec = P.S.tm.spSec || {})[d.s] = d.v; };
  const bodyOf = (h) => { const i = h.indexOf('<div class="sp2-body">'); const r = i >= 0 ? takeEl(h, i, 'div') : null; return r ? h.slice(i + 22, r[1] - 6) : ''; };
  // Visits & calls: whole row opens a centred pop-up; objective and outcome as labels; date over a grey time; no "View details"
  function vcTab(h, s0) {
    h = dropDW(h); h = h.replace('<div class="seg sp-vcs"', '<div class="pseg t3-seg"');
    const a = h.indexOf('<div class="acts">'); if (a > 0) { const r = takeEl(h, a, 'div'); if (r) { const inner = h.slice(r[0] + 18, r[1] - 6).trim(); h = h.slice(0, r[0]) + h.slice(r[1]); if (inner) h = h.replace(/(<label class="tsearch">[\s\S]*?<\/label>)\s*<span class="sp"><\/span>\s*<span class="muted small">[^<]*<\/span>/, `$1<span class="t3-ctl">${inner}</span>`); } }
    { const vi = h.indexOf('<div class="sp-vk">'); const vr = vi > 0 ? takeEl(h, vi, 'div') : null; if (vr && /Visits completed/.test(h.slice(vr[0], vr[1]))) h = h.slice(0, vr[0]) + h.slice(vr[0], vr[1]).replace(/^<div class="sp-vk">([\s\S]*)<\/div>$/, (m0, x) => { const k = []; x.replace(/<span>([^<]*)<\/span><b[^>]*>([\s\S]*?)<\/b><em[^>]*>([^<]*)<\/em>/g, (z, l, v, e) => { k.push([l, v, e]); return z; });
      const g = (re) => k.find((y) => re.test(y[0])) || ['', '—', '']; const done = g(/completed$/i), not = g(/^Not completed/i), out = g(/outside/i), dur = g(/duration/i), ord = g(/with an order/i);
      let plan = (+String(done[1]).replace(/\D/g, '') || 0) + (+String(not[1]).replace(/\D/g, '') || 0); if (s0 && ((P.S.f || {}).period || 'today') === 'today' && D.beats && D.beats[s0.id]) plan = (D.beats[s0.id].visits || []).length; /* 24 Nov user: today's planned visits match Today's activity */
      const card = (l, v, e, t) => `<div class="k"><span>${l}</span><b class="num">${v}</b><em class="${t || ''}">${e}</em></div>`;
      return `<div class="sp-vk t3-vk">${card('Visits done', `${s0 && ((P.S.f || {}).period || 'today') === 'today' ? Math.max(0, (+String(done[1]).replace(/\D/g, '') || 0) - (+String(out[1]).replace(/\D/g, '') || 0)) : done[1]}<small> / ${plan}</small>`, +not[1] ? `${not[1]} not done` : 'All planned visits done', +not[1] ? 'neg' : '')}${card('Outside the plan', out[1], 'Added by the SE')}${card('Avg. visit', dur[1], String(dur[2]).replace(/^No short visits$/, 'No visits under 5 min'))}${card('Led to an order', ord[1], String(ord[2]).replace(/ of completed visits/, ' of visits'))}</div>`; }) + h.slice(vr[1]); }
    return h.replace(/<tr class="click\s*" data-act="go" data-href="#\/interaction\/([^"]+)">([\s\S]*?)<\/tr>/g, (m0, id, inner) => {
      const tds = []; inner.replace(/<td class="([^"]*)">([\s\S]*?)<\/td>/g, (x, c, v) => { tds.push([c, v]); return x; });
      if (tds.length < 5) return m0;
      const dt = tds[0][1].match(/^(.*?) · (\d\d:\d\d)$/); if (dt) tds[0][1] = `<b class="t3-d">${dt[1]}</b><small class="t3-t">${dt[2]}</small>`;
      if (!/</.test(tds[2][1])) tds[2][1] = lab(tds[2][1]);
      tds[4][1] = tds[4][1].replace(/^([^<]+)/, (t) => lab(t.trim()));
      if (tds[5]) tds[5][1] = tds[5][1].replace(/\s*·?\s*came with[^<]*/i, '');
      if (tds[7]) tds[7][1] = '';
      return `<tr class="click" data-act="modal" data-n="t3int" data-id="${id}">${tds.map(([c, v]) => `<td class="${c}">${v}</td>`).join('')}</tr>`;
    });
  }
  P.modals.t3int = (m) => {
    if (P.modals.vcInt && P.modals.vcInt !== P.modals.t3int) return P.modals.vcInt(m); // 1 Dec: the one visit/call pop-up everywhere (mod-visits loads before this file)
    const it = (D.interactions || []).find((x) => x.id === m.id); if (!it) return { title: 'Visit', body: P.empty('Not found', '', 'search') };
    const mc = (D.mechById || {})[it.mech] || {}; const isV = /vis/i.test(it.type || it.id); const ord = it.order ? (D.orders || []).find((o) => o.id === it.order) : null;
    const flags = (it.flags || []).map((f) => (typeof f === 'string' ? f : f.l || f.t || f.k || '')).filter(Boolean);
    const sum = `${isV ? 'Visit' : 'Call'} with ${esc(mc.name || 'the customer')}${it.dur ? ` for ${it.dur} min` : ''}. ${ord ? `Ended in an order of ${P.inr(ord.amount)}.` : 'No order came from it.'}${flags.length ? ` ${flags.length} thing${flags.length === 1 ? '' : 's'} to check.` : ''}`;
    return { title: esc(mc.name || it.mech), sub: `${isV ? 'Visit' : 'Call'} · ${dayTxt(it.day || 0)} · ${esc(it.time || '')}${it.dur ? ` · ${it.dur} min` : ''}`, wide: true,
      body: `<div class="t3-pop"><div class="t3-pr1">${lab(esc(String(it.outcome || '—')))}${it.rec ? '<span class="t3-lab">Recorded</span>' : ''}</div>
        <div class="t3-sec"><b>What happened</b><p>${sum}</p></div>
        ${flags.length ? `<div class="t3-sec"><b>To check</b><ul>${flags.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>` : ''}
        ${ord ? `<div class="t3-sec"><b>Linked order</b><p><a href="#" data-act="modal" data-n="t3ord" data-id="${ord.id}">${esc(ord.id)}</a> · ${P.inr(ord.amount)} · ${esc(ord.status)}</p></div>` : ''}</div>` };
  };
  P.modals.t3ord = (m) => {
    if (P.modals.or2Ord) return P.modals.or2Ord(m); // 1 Dec user: one order pop-up everywhere (the Orders one)
    const o = (D.orders || []).find((x) => x.id === m.id); if (!o) return { title: 'Order', body: P.empty('Not found', '', 'search') };
    const mc = (D.mechById || {})[o.mech] || {}; const skuN = (id) => ((D.skuById || {})[id] || {}).name || id;
    const steps = [['Placed', `${dayTxt(o.daysAgo)} · ${o.time}`, true], ['Confirmed', '', o.status !== 'Cancelled'], [o.status === 'Cancelled' ? 'Cancelled' : 'Delivered', '', /Deliver|Cancel/.test(o.status)]];
    return { title: esc(o.id), sub: `${esc(mc.name || o.mech)} · ${dayTxt(o.daysAgo)} · ${esc(o.time)}`, wide: true,
      body: `<div class="t3-pop"><div class="t3-pr1">${lab(esc(o.status))}<span class="t3-lab">${o.source === 'Self-order' ? 'Self-ordered by the customer' : 'Placed by the SE'}</span>${o.qualifying ? '<span class="t3-lab">Qualifying (₹1,500+)</span>' : ''}</div>
        <div class="t3-ok"><div><span>Order value</span><b class="num">${P.inr(o.amount)}</b></div><div><span>Partnr</span><b class="num">${P.inr(o.partnr || 0)}</b></div><div><span>Items</span><b class="num">${P.num((o.lines || []).length)}</b></div></div>
        <table class="t t3-ol"><thead><tr><th>Item</th><th class="num">Qty</th><th class="num">Price</th><th class="num">Total</th></tr></thead><tbody>${(o.lines || []).map((l) => `<tr><td>${esc(skuN(l.sku))}</td><td class="num">${l.qty}</td><td class="num">${P.inr(l.price)}</td><td class="num"><b>${P.inr(l.qty * l.price)}</b></td></tr>`).join('')}</tbody></table>
        <div class="t3-tl">${steps.map(([l, t, on]) => `<div class="${on ? 'on' : ''}"><i></i><b>${l}</b>${t ? `<small>${esc(t)}</small>` : ''}</div>`).join('')}</div></div>` };
  };
  // Orders: a proper "how orders came in" block (SE-placed / after a visit or call / self-ordered) with the AI flag; rows open a pop-up
  function ordersTab(h, s) {
    const [w0, w1] = win(per()); const os = (D.orders || []).filter((o) => o.se === s.id && o.daysAgo >= w0 && o.daysAgo <= w1 && !o.kam && o.status !== 'Cancelled');
    const kind = (o) => (P.orderInfl ? P.orderInfl(o) : o.source === 'Assisted' ? 'assisted' : 'organic'); // same rule as the SE header and My Team
    const se = os.filter((o) => kind(o) === 'assisted'), inf = os.filter((o) => kind(o) === 'influenced'), self = os.filter((o) => kind(o) === 'organic');
    const touched = new Set((D.interactions || []).filter((i) => i.se === s.id).map((i) => i.mech));
    const alone = [...new Set(self.map((o) => o.mech))].filter((mc) => !touched.has(mc));
    const N = Math.max(1, os.length); const CC = { a: '#3d63b8', b: '#12a08a', c: '#c4ccd9' }; const seg = (n, c) => (n ? `<i class="${c}" style="flex:${n};background:${P.fill ? P.fill(CC[c]) : CC[c]}"></i>` : '');
    const block = `<section class="card t3-c t3-src"><div class="t3-h"><h3>How These Orders Came In</h3></div>
      <div class="t3-sb">${seg(se.length, 'a')}${seg(inf.length, 'b')}${seg(self.length, 'c')}</div>
      <div class="t3-sl"><span><i class="a" style="background:${P.dot ? P.dot(CC.a) : CC.a}"></i>Placed by the SE <b class="num">${P.num(se.length)}</b> <small>${P.pct(se.length / N)}</small></span><span><i class="b" style="background:${P.dot ? P.dot(CC.b) : CC.b}"></i>Self-placed after a visit or call <b class="num">${P.num(inf.length)}</b> <small>${P.pct(inf.length / N)}</small></span><span><i class="c" style="background:${CC.c}"></i>Self-placed, no contact <b class="num">${P.num(self.length)}</b> <small>${P.pct(self.length / N)}</small></span></div>
      ${alone.length ? `<div class="t3-flag">${ic('sparkle', 14)}<span><b>${P.num(alone.length)} customer${alone.length === 1 ? '' : 's'} ordered on their own</b> with no recent visit or call from ${esc(fst(s))}. Ask ${esc(fst(s))} to visit them: they are buying, but not hearing about Partnr or offers.</span><button type="button" class="btn sm primary" data-act="modal" data-n="nudge" data-ses="${s.id}" data-text="${esc(`${alone.length} of your customers ordered on their own this week without a visit or call from you. Please visit them this week and pitch Partnr.`)}">${ic('send', 14)}Send nudge</button></div>` : ''}</section>`;
    h = h.replace(/<span class="sp-inf hd"[\s\S]*?organic<\/span><\/span>/, '');
    h = dropDW(h).replace(/(<label class="tsearch">[\s\S]*?<\/label>)\s*<span class="sp"><\/span>\s*<span class="muted small">[^<]*<\/span>/, '$1');
    // the AI line follows the page period (it used a fixed last 7 days)
    { const k = per(); const ok = (o) => o.se === s.id && !o.kam && o.status !== 'Cancelled'; const inW = (o, a2, b2) => o.daysAgo >= a2 && o.daysAgo <= b2;
      const pw = k === 'today' ? [1, 1, 'yesterday'] : k === 'yday' ? [2, 2, 'the day before'] : k === 'week' ? [7, 7 + w1, 'the same days last week'] : null;
      const all = (D.orders || []).filter(ok); const prv = pw ? all.filter((o) => inW(o, pw[0], pw[1])) : [];
      const g = P.sum(os, 'amount'); const sh = g ? P.sum(os, (o) => o.partnr || 0) / g : 0; const lbl = { today: 'today', yday: 'yesterday', week: 'this week', mtd: 'this month', l7: 'in the last 7 days' }[k];
      h = h.replace(/<b[^>]*>\d+<\/b> orders in the last 7 days vs \d+ the week before; Partnr is (<b[^>]*>)[^<]*<\/b> of order value/, (m0, bo) => `${bo}${P.num(os.length)}</b> order${os.length === 1 ? '' : 's'} ${lbl}${pw ? ` vs ${P.num(prv.length)} ${pw[2]}` : ''}; Partnr is ${bo}${P.pct(sh)}</b> of order value`); }
    const a = h.indexOf('<div class="sp2-body">'); if (a > 0) h = h.slice(0, a + 22) + block + h.slice(a + 22);
    return h.replace(/data-act="go" data-href="#\/order\/([^"]+)"/g, 'data-act="modal" data-n="t3ord" data-id="$1"');
  }
  P.A.t3Ph = (d) => { S.ph = S.ph || {}; S.ph[d.se] = !S.ph[d.se]; };
  function todayTab(h, s) {
    // 30 Nov user: an SE who has not checked in shows a dash for check-out and last update, and the attention count is gone
    if (s.att && (s.att.status === 'nci' || s.att.status === 'absent')) h = h.replace(/(<span>Check-out<\/span>\s*<b[^>]*>)\s*(<\/b>)/, '$1–$2').replace(/(<span>Last updated<\/span>\s*<b[^>]*>)\s*(<\/b>)/, '$1–$2');
    h = h.replace(/(<h2>Needs your attention<\/h2>)\s*<span class="n[^"]*">\s*\d+\s*<\/span>/, '$1');
    h = h.replace(/<div class="pills">(?=<button[^>]*data-act="spT)/g, '<div class="pseg t3-seg">');
    h = h.replace(/(<div class="t">[\s\S]*?)(<\/div><div class="ds">)([^<]*?) · <em>High priority<\/em><\/div>/g, (m0, t, mid, ds) => `${t.replace(/<\/div>$/, '')}<span class="sx warn">High priority</span>${mid}${ds}</div>`);
    return h.replace(/<h2>Today’s status<\/h2><\/div><\/div>/, `<h2>Today’s status</h2></div><a class="btn sm" href="#/live?se=${s.id}">Track live</a></div>`);
  }
  function bookTab(h) {
    // 30 Nov user: the insights are one AI strip (text + one nudge), not a card with tiles
    h = h.replace(/<section class="card sp15-pi sp-ic[^"]*">[\s\S]*?<\/section>(?=\s*<div class="tbl-wrap")/, (blk) => { const ps = []; blk.replace(/<p>([\s\S]*?)<\/p>/g, (m0, t) => { ps.push(t.replace(/\s*·\s*\d+ already visited[^<]*$/, '')); return m0; }); const btn = (blk.match(/<a class="btn sm" data-act="nudge"[^>]*>[\s\S]*?<\/a>/) || [''])[0]; return ps.length ? `<div class="sp-ais ds-ai-strip">${ic('sparkle', 16)}<span>${ps.slice(0, 2).map((t) => (/[.!]$/.test(t.trim()) ? t.trim() : t.trim() + '.')).join(' ')}</span>${btn}</div>` : ''; });
    // 23 Nov user: the tag (Repeat order due, Follow-up overdue…) replaces the Next action text; Status keeps only the status
    if (0) h = h.replace(/(<td class="[^"]*"><b>[^<]*<\/b>)(<div class="sp-bk-tags">[\s\S]*?<\/div>)(<\/td>(?:\s*<td[^>]*>[\s\S]*?<\/td>){3}\s*<td class="[^"]*">)(?:<b class="sp-nx">[^<]*<\/b>|[\s\S]*?(?=<\/td>))/g, '$1$3$2');
    h = h.replace(/<div class="sp15-pic[^"]*"\s*><b>Repeat orders due<\/b>[\s\S]*?<\/div><\/div>/, '');
    h = h.replace(/(<a class="btn sm" data-act="nudge"[^>]*>)Ask [^<]*(<svg[\s\S]*?<\/svg>)?<\/a>/g, '$1Send nudge</a>');
    return h.replace(/(<div class="sp-ica">[\s\S]*?)<a class="linkbtn"[^>]*>[^<]*<\/a>/g, '$1');
  }

  Object.defineProperty(rc, 'noPeriod', { configurable: true, get: () => true }); // 30 Nov user: the period control moved onto the tabs that use it
  const orig = rc.render;
  // 23 Nov user: 4 tabs · Overview (with Attendance) · Today's activity · Visits, Calls & Orders · Customer Book
  const TMAP = { attendance: 'overview', orders: 'today', visits: 'today', calls: 'today', vc: 'today', sales: 'overview', targets: 'overview', campaigns: 'overview', performance: 'overview', weeks: 'overview', focus: 'overview', incentives: 'overview', customers: 'book', mechanics: 'book', billed: 'book', beat: 'today', journey: 'today', nudges: 'today', activity: 'today', actions: 'today', followups: 'today', ctasks: 'today' };
  const navFix = (h, s, tab) => h.replace(/<nav class="tabs sp2-tabs"[\s\S]*?<\/nav>/, (nav) => {
    nav = nav.replace(/<a role="tab"[^>]*href="[^"]*[?&]tab=(?:orders|attendance|vc)(?:&[^"]*)?"[^>]*>[\s\S]*?<\/a>/g, '');
    const n = (D.interactions || []).filter((i) => i.se === s.id).length + (D.orders || []).filter((o) => o.se === s.id && !o.kam).length;
    nav = nav.replace(/(href="[^"]*[?&]tab=today[^"]*"[^>]*>)Today’s activity(?:<span class="tc">\d+<\/span>)?/, '$1Activity'); void n; /* 21 Dec user: Today's activity and Visits, calls & orders are one tab */
    return nav;
  });
  rc.render = function (R) {
    if (!NV(R)) return orig.apply(this, arguments);
    const s = D.seById[R && R.arg]; if (!s || !s.target) return orig.apply(this, arguments);
    const t0 = (R.q && R.q.tab) || 'overview'; const tab = TMAP[t0] || t0;
    if (t0 === 'calls' || t0 === 'visits') P.S.tm.vcm = t0 === 'calls' ? 'call' : 'visit';
    P.S.tm.spDw = dwFor(per()); // the page period drives the visit, call and order lists
    const self = this; const sub = (t) => orig.call(self, Object.assign({}, R, { q: Object.assign({}, R.q, { tab: t }) }));
    const html = sub(tab); let h = html;
    try {
      h = header(h, s); h = navFix(h, s, tab);
      if (tab === 'today') { h = todayTab(h, s);
        /* 21 Dec user: Activity = today first, then Visits, Calls and Orders placed as separate sections, each with its own period */
        const pick = (sec) => { const k = secP(sec); return `<div class="pseg t3-psg" role="tablist" aria-label="Period">${SPP.map(([v, l]) => `<button type="button" role="tab" aria-selected="${v === k}" class="${v === k ? 'on' : ''}" data-act="spSec" data-s="${sec}" data-v="${v}">${SEGL[v] || l}</button>`).join('')}</div>`; };
        const at = (sec, fn) => { const f = P.S.f, o = f.period, w = P.S.tm.spDw, m = P.S.tm.vcm; f.period = secP(sec); P.S.tm.spDw = dwFor(secP(sec)); try { return fn(); } finally { f.period = o; P.S.tm.spDw = w; P.S.tm.vcm = m; } };
        const list = (sec, mode, title) => at(sec, () => { P.S.tm.vcm = mode; const x = sub('vc'); return bodyOf(vcTab(x, s)).replace(/<div class="sp-vch"><h3>Visits &amp; calls<\/h3><\/div>/, `<div class="sp-vch"><h3>${title}</h3></div>${pick(sec)}`).replace('<section class="card"', `<section id="sp-${mode}s" class="card"`); });
        const ords = at('o', () => bodyOf(ordersTab(sub('orders'), s)).replace(/<h3>Orders<\/h3><div class="sub">([^·]*·[^·]*?) ·[\s\S]*?<\/div><\/div><span class="sp"><\/span>/, `<h3>Orders placed</h3><div class="sub">$1</div></div><span class="sp"></span>${pick('o')}`).replace('<section class="card"><div class="ds-sh">', '<section id="sp-orders" class="card"><div class="ds-sh">'));
        /* 23 Dec · Figma 301:3794: Orders placed first, then How these orders came in */
        const srcLast = (o) => { const j = o.indexOf('<section class="card t3-c t3-src"'); const q = j >= 0 ? takeEl(o, j, 'section') : null; return q ? o.slice(0, q[0]) + o.slice(q[1]) + o.slice(q[0], q[1]) : o; };
        const i = h.indexOf('<div class="sp2-body">'); const r = i >= 0 ? takeEl(h, i, 'div') : null; if (r) h = h.slice(0, r[1] - 6) + list('v', 'visit', 'Visits') + list('c', 'call', 'Calls') + srcLast(ords) + (P.bpWhy ? P.bpWhy(s) : '') + h.slice(r[1] - 6);
        const go = { visits: 'sp-visits', vc: 'sp-visits', calls: 'sp-calls', orders: 'sp-orders' }[t0]; if (go && P.S.tm.spGo !== R.hash && typeof document !== 'undefined') { P.S.tm.spGo = R.hash; setTimeout(() => { const e = document.getElementById(go); if (e) window.scrollTo({ top: e.getBoundingClientRect().top + window.scrollY - 80 }); }, 60); } } if (tab === 'book') h = bookTab(h);
      if (tab === 'overview') { const att = bodyOf(sub('attendance')).replace(/\s*<b>Suggested:[^<]*<\/b>/, '').replace('<div class="sp2-as">', '<div class="sp2-as t3-as">').replace(/<div class="sp2-fr">[\s\S]*?<\/span><\/div>/, ''); const b = h.indexOf('<div class="sp2-body">'); const e = h.lastIndexOf('</div>'); if (b > 0 && e > b) h = h.slice(0, b) + overview(s).replace(/<\/div>$/, att + '</div>') + h.slice(e); }
      // the page period sits on the tab row for the period-based tabs (Today's activity is today; the Customer Book is current)
      if (tab === 'overview') { const kk = per(); const ctl = `<div class="t3-persw"><div class="pseg" role="tablist" aria-label="Period">${SPP.map(([v, l]) => `<button type="button" role="tab" aria-selected="${v === kk}" class="${v === kk ? 'on' : ''}" data-act="fset" data-k="period" data-v="${v}">${SEGL[v] || l}</button>`).join('')}</div></div>`; h = /<div class="sp2-tabrow">/.test(h) ? h.replace(/(<div class="sp2-tabrow">[\s\S]*?<\/nav>)/, (m0) => m0 + ctl) : h.replace(/<nav class="tabs sp2-tabs"[\s\S]*?<\/nav>/, (nav) => `<div class="sp2-tabrow">${nav}${ctl}</div>`); }
    } catch (err) { console.error(err); return html; }
    if (typeof document !== 'undefined') setTimeout(() => { try { document.querySelectorAll('.nav a').forEach((a) => { const hr = a.getAttribute('href'); if (hr === '#/team') a.classList.add('on'); }); document.querySelectorAll('.crumbs a').forEach((a) => { const hr = a.getAttribute('href') || ''; if (/^#\/team(\?|$)/.test(hr) && !/nv=1/.test(hr)) a.setAttribute('href', hr.replace(/^#\/team\??/, '#/team?nv=1' + (hr.includes('?') ? '&' : ''))); }); } catch (e) { /* headless */ } }, 0);
    return `<div class="t3v t3-tab-${tab}${tab === 'today' ? ' t3-tab-vc' : ''}">${h}</div>`;
  };
  // breadcrumb: back to My Team (new)
  const crumbs0 = rc.crumbs; if (crumbs0) rc.crumbs = function (R) { const c = crumbs0.apply(this, arguments); if (!NV(R) || !Array.isArray(c)) return c; return c.map(([l, hr]) => [l, hr ? String(hr).replace(/^#\/team(\?|$)/, (m0, q) => '#/team?nv=1' + (q ? '&' : '')) : hr]); };
})();

/* ===== 19 Nov user: colour that carries meaning (design-system §1.8) =====
   · cohort colour ring on every SE avatar (Blue / Yellow / Orange, from the SE app)
   · gold / silver / bronze medals for rank 1–3 in any table with a rank column
   · Partnr products: a thin Partnr-yellow ring on the product image (instead of a "Partnr" badge) */
(function () {
  'use strict';
  const P = window.P, D = window.PD; if (!P || !D || P._colr) return; P._colr = 1;
  const COH = {}; (D.ses || []).forEach((s) => { if (/^(Blue|Yellow|Orange|Green)$/.test(s.cohort || '')) COH[s.name] = s.cohort; });
  const avO = P.av;
  if (avO) P.av = function (name, photo, cls) { const h = avO.apply(this, arguments); const c = COH[name]; return c ? h.replace('class="av ', `class="av coh-${c} `) : h; };
  const tbO = P.table;
  if (tbO) P.table = function (cfg) {
    if (cfg && Array.isArray(cfg.cols)) { const rc = cfg.cols.find((c) => c && c.k === 'rank' && !c.r);
      if (rc) cfg = Object.assign({}, cfg, { cols: cfg.cols.map((c) => (c === rc ? Object.assign({}, c, { r: (r) => { const n = +r.rank; return `<span class="rk-m ${n >= 1 && n <= 3 ? 'rk-' + n : ''}">${P.num ? P.num(n) : n}</span>`; } }) : c)) }); }
    return tbO.apply(this, arguments.length > 1 ? [cfg].concat([].slice.call(arguments, 1)) : [cfg]);
  };
  const PT = new Set((D.skus || []).filter((k) => k.partnr && k.img).map((k) => 'assets/' + k.img));
  const mark = (root) => { (root || document).querySelectorAll('img[src^="assets/"]:not(.pt-img):not(.av)').forEach((im) => { if (PT.has(im.getAttribute('src'))) im.classList.add('pt-img'); }); };
  try { new MutationObserver(() => mark()).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { /* old browser: skip */ }
  document.addEventListener('DOMContentLoaded', () => mark());
})();

/* ===== 24 Nov user ("numbers should not contradict"): visit and call records for the whole month =====
   The sample only had records for today and the last 2 days, while each SE's 7-day and month totals covered every day.
   This fills days 3 to 8 (seeded) so the lists add up to those totals. Older visits are already reviewed. */
(function () {
  'use strict';
  const P = window.P; if (!P || P._intHist) return;
  const run = () => {
    const D = P.D || window.PD; if (!D || !D.ses || !D.interactions || P._intHist) return false; P._intHist = 1;
    const OUT_V = ['Order placed', 'Order placed', 'Interested', 'Follow-up', 'Not interested']; // no 'Shop closed': older closures were already resolved, so they raise no new checks
    const OUT_C = ['Order placed', 'Interested', 'Follow-up', 'No answer', 'No answer', 'Not interested'];
    let n = 0; const pad = (x) => String(x).padStart(2, '0');
    D.ses.forEach((s) => {
      const r = D.seeded('ihist|' + s.id); const ri = (a, b) => a + Math.floor(r() * (b - a + 1)); const pick = (xs) => xs[Math.floor(r() * xs.length)];
      const mechs = (s.mechs || []).map((id) => D.mechById[id]).filter(Boolean); if (!mechs.length) return;
      const quiet = s.tmQuiet || 0; const mine = D.interactions.filter((i) => i.se === s.id);
      const cnt = (t, a, b) => mine.filter((i) => i.type === t && (i.day || 0) >= a && (i.day || 0) <= b).length;
      const p7 = s.p.l7 || {}, pm = s.p.mtd || {};
      [['visit', 'visitsC', OUT_V], ['call', 'calls', OUT_C]].forEach(([type, key, OUT]) => {
        const want = [[3, 6, Math.max(0, Math.round((p7[key] || 0) - cnt(type, 0, 2)))], [7, 8, Math.max(0, Math.round((pm[key] || 0) - (p7[key] || 0)))]];
        want.forEach(([a, b, tot]) => { const days = []; for (let d = a; d <= b; d++) if (d >= quiet) days.push(d); if (!days.length) return;
          for (let k = 0; k < tot; k++) { const day = days[k % days.length]; const m = pick(mechs); const outcome = pick(OUT); const dur = type === 'visit' ? (r() < 0.08 ? ri(2, 4) : ri(8, 32)) : ri(1, 9);
            D.interactions.push({ id: (type === 'visit' ? 'VIS-' : 'CAL-') + (90001 + n++), type, se: s.id, mech: m.id, store: s.store, city: s.city, cluster: s.cluster, day, time: pad(ri(9, 18)) + ':' + pad(ri(0, 59)), dur, outcome, rec: type === 'call' ? outcome !== 'No answer' : r() < 0.7, flags: type === 'visit' && dur < 5 ? ['Short visit (< 5 min)'] : [], review: 'Reviewed', hist: 1, gps: type === 'visit' ? { acc: ri(5, 30), inRadius: true } : null, beat: null, order: null, conf: 0.8, issues: [], consent: 'consented' }); } });
      });
    });
    D.interactions.forEach((x) => { if (D.intById) D.intById[x.id] = x; });
    return n > 0;
  };
  P.intHistRun = run; // 25 Nov: Customers runs this before it aligns profile dates, so every page sees the same visit history
  if (P.after) P.after.push(() => { if (run() && P.R && /interaction|visits/.test(P.R.name || '')) setTimeout(() => P.render && P.render(), 0); });
})();
