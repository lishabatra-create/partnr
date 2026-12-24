/* Overview (#/overview) — 19 Nov 2026. A new, independent page listed under Command Centre.
   Reuses the design system (cc5 cards, P.kpiCard + AI note, tick-strip bars, global filters, period control, cc-va links, c5-t table, leaderboard podium).
   Nothing on other pages changes. Sections, top to bottom:
   1 Greeting + filters · 2 Six business KPIs
   3 Team execution & effectiveness (30%) | Needs your attention (70%, includes what used to be Act now)
   4 Team & territory health | Customer base health · 5 Sales contribution | Product mix · 6 Running campaigns | Incentives leaderboard */
(function () {
  const P = window.P, D = P.D, esc = P.esc;
  P.S.ov = P.S.ov || {};
  const ic = (n, s = 14) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px;vertical-align:-2px" `);
  const B = (v) => `<b>${v}</b>`;
  const ARR = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const geoQ = () => (P.NA ? P.NA.geoQS() : '');
  const withGeo = (h) => (geoQ() ? h + (h.includes('?') ? '&' : '?') + geoQ() : h);
  const hmin = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };

  // Sidebar: directly below Command Centre. Same global filters as Command Centre (geography + Performance band, Cohort, Attendance).
  const ov = P.NAV.find(([g]) => g === 'Overview');
  if (ov && !ov[1].some((x) => x[0] === 'overview')) { const i = ov[1].findIndex((x) => x[0] === 'command'); ov[1].splice(i + 1, 0, ['overview', 'Overview', 'layers']); }
  // 24 Nov user: "Remove command centre and home module. final one is overview" · both leave the sidebar, and every old #/command, #/home and #/evening link (and the app's default route) opens Overview
  ['command', 'home'].forEach((id) => P.NAV_HIDE.add(id));
  (P.legacy = P.legacy || []).push((R) => (R.name === 'command' || R.name === 'home' ? Object.assign({}, R, { name: 'overview', arg: null, hash: R.hash.replace(/^#\/(command|home)/, '#/overview') }) : null));
  if (P.PAGE_F) P.PAGE_F.overview = []; // 24 Nov user: Overview is territory totals, so only City and Dark store filter it
  const stg = () => (P.ccx && P.ccx.stage ? P.ccx.stage() : D.nowMin < 660 ? 'morning' : D.nowMin >= 1020 ? 'evening' : 'midday');
  P.route('overview', { title: 'Overview', heading: 'Here’s what you need to know', /* 21 Dec user: the two briefing buttons moved to one sun icon in the top bar (mod-brief.js) */ /* 1 Dec user: the 24 Nov comparison line was my own call; the greeting line is back (the comparison is in each card's hover) */ kicker: () => ({ morning: 'Good morning, ', midday: 'Good afternoon, ', evening: 'Good evening, ' }[stg()] || 'Good afternoon, ') + D.manager.name, hdr2: true, periodSeg: true, filters: ['cluster', 'city', 'store'], render });

  /* ---------- shared bits (all from the existing design system) ---------- */
  const ticks = (v, exp, title) => (P.ccx && P.ccx.tickStrip ? P.ccx.tickStrip({ v, exp, title, n: 36 }) : '');
  const sbar = (v, exp, title) => (P.ccx && P.ccx.simpleBar ? P.ccx.simpleBar({ v, exp, title }) : '');
  const chip = (cur, prev, t, inv) => { const c = P.chg(cur, prev); if (c == null || !isFinite(c)) return ''; const flat = Math.abs(c) < 0.005; const up = inv ? c < 0 : c > 0; return `<span class="c5-chip ${flat ? '' : up ? 'up' : 'dn'}" title="${esc(t || '')}">${flat ? '' : c > 0 ? '▲ ' : '▼ '}${(Math.abs(c) * 100).toFixed(1)}%</span>`; };
  const head = (t, sub, right) => `<div class="c5-h"><div class="c5-ht"><h3>${t}</h3>${sub ? `<div class="c5-sub">${sub}</div>` : ''}</div>${right ? `<div class="c5-r">${right}</div>` : ''}</div>`;
  const va = (href, label) => `<a class="cc-va" href="${href}" aria-label="${esc(label)}">View All</a>`;
  // SE photos instead of names (24 Nov user)
  const avs = (list) => { const xs = P.uniq(list.filter(Boolean)).map((id) => D.seById[id]).filter(Boolean); return xs.length ? `<span class="ov-avs" title="${esc(xs.map((x) => x.name).join(', '))}">${xs.slice(0, 4).map((x) => P.av(x.name, x.photo, 'xs')).join('')}${xs.length > 4 ? `<em>+${xs.length - 4}</em>` : ''}</span>` : ''; };
  // the current and comparison windows of the page period (Today: same time yesterday · Yesterday: same day last week · Last 7 days: the 7 before · Week: last week · MTD: same days last month)
  const winOf = () => { const key = ['today', 'yday', 'l7', 'week'].includes(P.per().cur) ? P.per().cur : 'mtd'; const now = D.nowMin, dom = D.now.getDate(); const mAgo = (D.now.getDay() + 6) % 7, prevLen = new Date(D.now.getFullYear(), D.now.getMonth(), 0).getDate();
    return Object.assign({ key }, { today: { c: (o) => o.daysAgo === 0 && hmin(o.time) <= now, p: (o) => o.daysAgo === 1 && hmin(o.time) <= now }, yday: { c: (o) => o.daysAgo === 1, p: (o) => o.daysAgo === 8 }, l7: { c: (o) => o.daysAgo <= 6, p: (o) => o.daysAgo >= 7 && o.daysAgo <= 13 }, week: { c: (o) => o.daysAgo <= mAgo, p: (o) => o.daysAgo >= 7 && o.daysAgo <= mAgo + 7 }, mtd: { c: (o) => o.daysAgo < dom, p: (o) => o.daysAgo >= prevLen && o.daysAgo < prevLen + dom } }[key]); };
  const card = (span, cls, inner) => `<section class="cc5 ${span ? 's' + span : ''} ov-c ${cls || ''}">${inner}</section>`;
  // One AI strip everywhere (the Command Centre / leaderboard component) and the design-system "Ask AI" button that opens the AI note
  const aiStrip = (head, detail, btn) => `<div class="hm-ais">${ic('sparkle', 14)}<div><b>${head}</b>${detail ? `<span>${detail}</span>` : ''}</div>${btn || ''}</div>`;
  const askAi = (html, more) => (P.kaiKey ? `<span role="button" tabindex="0" class="c5-askb" data-act="kaiOpen" data-k="${P.kaiKey(html, more)}" aria-label="AI insight for this card" title="AI insight">${ic('sparkle', 14)}</span>` : '');
  const buf = () => 1 + ((+P.cfg('tgt_buffer') > 0) ? +P.cfg('tgt_buffer') : 0.15);
  // Period: the global period control. Today compares with the same time yesterday; the rest use the app's own comparison.
  const per = () => { const p = P.per(); const cur = p.cur; const cmp = cur === 'today' ? 'ydt' : p.cmp; const cmpL = cur === 'today' ? 'vs same time yesterday' : p.cmpL;
    const short = { today: 'vs yesterday', yday: 'vs same day last week', l7: 'vs previous 7 days', week: 'vs last week', mtd: 'vs last month' }[cur] || 'vs previous period'; // 20 Nov comment: plain words, no 'yday'
    const days = { today: 1, yday: 1, l7: 7, week: 7, mtd: D.monthDays, lm: D.monthDays }[cur] || D.monthDays;
    const exp = { today: D.dayProgress, week: Math.min(1, (D.periodDays.week || 1) / 7), mtd: D.elapsedDays / D.monthDays }[cur];
    const lab = { today: 'today', yday: 'yesterday', l7: 'last 7 days', week: 'this week', mtd: 'this month', lm: 'last month' }[cur] || p.label;
    return { cur, cmp, cmpL, short, days, exp: exp == null ? 1 : exp, lab, label: p.label }; };

  /* ---------- 2 · Six business KPIs: value, change, target progress; click for the AI note ---------- */
  const T6 = [
    { k: 'gmv', l: 'Retail GMV', icon: 'rupee', t: (s) => s.target.gmv, m: 1 },
    { k: 'partnr', l: 'Partnr GMV', icon: 'box', t: (s) => s.target.partnr, m: 1 },
    { k: 'orders', l: 'Orders', icon: 'cart', t: (s) => s.target.orders },
    { k: 'buyers', l: 'Unique customers', icon: 'users', t: (s) => Math.round(((s.p.lm || {}).buyers || s.target.orders * 0.6) * 1.08), derived: 1 },
    { k: 'newc', l: 'New customers', icon: 'activity', t: (s) => s.target.newc },
    { k: 'react', l: 'Reactivated', icon: 'refresh', t: (s) => s.target.react },
    /* 10 Dec user: qualifying orders (₹1,500+) is a target KPI. My call: the data has an orders target only, so the qualifying target is
       the orders target × the SE's qualifying share last month (as on My Team) */
    { k: 'qorders', l: 'Qualifying orders', icon: 'receipt', t: (s) => (s.target.orders || 0) * ((s.p.lm || {}).orders ? ((s.p.lm || {}).qorders || 0) / s.p.lm.orders : 0.65) },
  ];
  // the period target the KPI cards use (Today: what today needs to stay on the month target; other periods pro rata)
  const tgtOf = (ses, mk, R) => { const m = T6.find((x) => x.k === mk); const tm = P.sum(ses, m.t) / (m.derived ? 1 : buf()); const left = Math.max(1, D.monthDays - Math.floor(D.elapsedDays));
    return R.cur === 'today' ? Math.max(0, tm - (P.tot(ses, mk, 'mtd') - P.tot(ses, mk, 'today'))) / left : tm * R.days / D.monthDays; };
  // 24 Nov user: a change reads as an arrow and a coloured number, not a pill
  const ARU = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  const ARD = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7l10 10M17 8v9H8"/></svg>';
  const dTxt = (cur, prev) => P.dl(P.chg(cur, prev));
  const sbar0 = (segs) => (P.ccx && P.ccx.simpleBar ? P.ccx.simpleBar({ segs }) : '');
  const fmt = (m, v) => (m.m ? P.inr(v) : P.num(Math.round(v)));
  // 24 Nov user ("AI insights are just numbers"): verdict, where the gap is and why, one action, where the month is heading
  function kpiWords(m, ses, R, r, tp, proj) {
    const L = lvl(); const tot = P.sum(ses, m.t) || 1; const by = {}; ses.forEach((s) => { const k = keyOf(s, L, true); (by[k] = by[k] || []).push(s); });
    const rows = Object.entries(by).map(([id, xs]) => { const exp = tp * (P.sum(xs, m.t) / tot); const act = P.tot(xs, m.k, R.cur); return { id, xs, name: LVL[L][1](id), gap: exp - act, p: exp ? act / exp : 1 }; });
    const worst = rows.slice().sort((a, b) => b.gap - a.gap)[0]; const best = rows.slice().sort((a, b) => b.p - a.p)[0];
    const lab = /^Partnr/.test(m.l) ? m.l : m.l.replace(/^./, (x) => x.toLowerCase()); const when = R.cur === 'today' ? 'today' : 'this period';
    const verdict = r >= 1 ? `${B('Ahead')} on ${esc(lab)} ${when}` : r >= 0.85 ? `${B('Slightly behind')} on ${esc(lab)} ${when}` : `${B('Behind')} on ${esc(lab)} ${when}`;
    const nci = worst ? worst.xs.filter((s) => (s.att || {}).status === 'nci').length : 0; const idle = worst ? worst.xs.filter((s) => ['idle', 'offline'].includes((s.act || {}).status)).length : 0;
    const why = r < 1 && worst && worst.gap > 0 ? `${B(esc(worst.name))} is the biggest gap${nci ? `, with ${nci} SE${nci === 1 ? '' : 's'} not checked in` : idle ? `, with ${idle} SE${idle === 1 ? '' : 's'} idle for hours` : ''}.` : best ? `${B(esc(best.name))} is leading the cluster.` : '';
    const act = r >= 1 ? 'Keep the push on the shops already ordering.' : m.k === 'newc' ? 'Point SEs to the never-ordered shops on today’s plan.' : m.k === 'buyers' ? 'Ask SEs to call the regulars who haven’t ordered yet this week.' : m.k === 'qorders' ? 'Ask SEs to build orders past ₹1,500 with a second category.' : m.k === 'react' ? 'Point SEs to the lapsed customers on today’s plan.' : m.k === 'partnr' ? 'Ask SEs to open every visit with the Partnr offer.' : nci ? (nci === 1 ? 'Call the SE who hasn’t checked in.' : `Call the ${nci} SEs who haven’t checked in.`) : 'Nudge the SEs furthest behind in that area.';
    const month = proj >= 1 ? 'The month is still on course.' : `At this pace the month ends at ${B(P.pct(proj))} of target.`;
    return `${verdict}. ${why} ${act} ${month}`;
  }
  function kpis(ses, R) {
    const e = D.elapsedDays / D.monthDays; const left = Math.max(1, D.monthDays - Math.floor(D.elapsedDays)); const PJ = [];
    const kp = `<div class="ov-kpis">${['gmv', 'partnr', 'newc', 'buyers', 'orders'].map((k) => T6.find((x) => x.k === k)) /* 22 Dec user: Retail GMV, Partnr GMV, New customers, Unique customers, Orders (Figma KPI row) *//* 10 Dec user: the five target KPIs *//* 24 Nov user: only the four KPIs the client sets targets on (Retail GMV, Partnr GMV, buying customers, new customers); orders is hygiene and stays in Field activity */.map((m) => {
      const v = P.tot(ses, m.k, R.cur), c = P.tot(ses, m.k, R.cmp);
      const tm = P.sum(ses, m.t) / (m.derived ? 1 : buf()); const mtd = P.tot(ses, m.k, 'mtd');
      // Today: what today needs to stay on the month target (same basis as Command Centre); other periods: the month target pro-rata
      const tp = R.cur === 'today' ? Math.max(0, tm - (mtd - P.tot(ses, m.k, 'today'))) / left : tm * R.days / D.monthDays; const tl = 'target'; /* 20 Nov user: no 'today’s need' wording; Today's target is still what today needs to stay on the month target (the AI note says so) */ const r = v / Math.max(1, tp);
      const eK = m.k === 'buyers' && P.uExp ? P.uExp(ses) : e; const rExp = m.k === 'buyers' && R.cur === 'mtd' ? eK : R.exp; // 7 Dec audit: unique customers pace on last month's curve
      const proj = mtd / Math.max(1, tm) / Math.max(0.01, eK);
      PJ.push(`<div class="cc5 ov-pj"><span class="l">Month-end pace</span><div class="r"><b class="num">${fmt(m, tm * proj)}</b>${P.badge(proj >= 1 ? 'On pace' : proj >= 0.9 ? 'Slightly behind' : 'Behind', proj >= 1 ? 'pos' : proj >= 0.9 ? 'warn' : 'crit', true)}</div><span class="m">${P.pct(proj)} of target</span></div>`); // 2 Dec user (CM-60): month-end projection vs target on Overview
      // 24 Nov user: no "expected by now" line on the bar; the pace is said in words, and the comparison sits beside the change chip
      const gap = r - (rExp < 1 ? rExp : 1); const paceT = Math.abs(gap) < 0.005 ? 'on pace' : gap > 0 ? `${P.pct(gap)} ahead of pace` : `${P.pct(-gap)} behind pace`;
      const o = { l: m.l, icon: m.icon, v: `${fmt(m, v)}<small class="ov-kt">/ ${fmt(m, tp)}</small>`, chip: '', href: withGeo('#/targets'), // 20 Nov comment: no separate comparison line; the comparison label sits beside the target %
        bar: '', // 24 Nov user: the target sits beside the number instead of a progress bar
        foot: [`<span class="ov-kw ${r < rExp * 0.95 ? 'neg' : ''}">${r < rExp * 0.95 ? 'Behind pace' : 'On pace'}</span>`, // 2 Dec: words first (my call: pace word, then the figure)
         `<span class="ov-kchg" title="${esc(`${R.cmpL}: ${fmt(m, c)}`)}">${dTxt(v, c)}</span>`], // 24 Nov user: no pace text on the KPI cards
        ai: kpiWords(m, ses, R, r, tp, proj), aiMore: false }; // 22 Dec user: no See full breakdown on KPI insights (only where the link goes to the exact list) // 24 Nov user: the insight explains and advises in words; the card already shows the numbers
      return P.kpiCard ? P.kpiCard(o).replace('cc5 c5-kpi s3', 'cc5 c5-kpi ov-k') : '';
    }).join('')}</div>`;
    void PJ; return kp; // 3 Dec user: month-end pace is not shown under the KPIs; it is said in the KPI pop-up note (kpiWords) only, for now
  }

  /* Design principles: each card answers one question with its biggest element; the finding is said in words next to the figure;
     colour goes on data and status only; the main action is one click from the card; everything uses the existing components. */
  const paceCol = (p) => (p >= 1 ? '#0b7a47' : p >= 0.85 ? '#b45309' : '#c0322a');

  /* ---------- 3a · Field activity: "Is the field doing its work today?" ---------- */
  /* ---------- 3b · Needs your attention: "What only I can clear, and what is most urgent?" ---------- */
  const TAB_OF = { approve: ['return', 'disc', 'reassign', 'visitreq', 'issue', 'closed', 'pool', 'complaint', 'leave', 'kyc', 'cci', 'pipact', 'nudgeesc'], people: ['nci', 'achk', 'absent3', 'idle4', 'lowvisits', 'missed', 'late', 'behind15', 'tcall', 'twa', 'tgrp', 'pipflag', 'retse', 'cancels', 'behind', 'loc'] };
  const SKIP = new Set(['war', 'sysnudge', 'evidgrp', 'behindgrp', 'followup', 'gps', 'short', 'evidence', 'cancel', 'lapse', 'hvrisk']);
  const LANES = [['approve', 'Approve', '', 'Review'], ['verify', 'Verify', '', 'Review'], ['people', 'Call SEs', '', 'Review']]; // 24 Nov user: each line is an action · 24 Dec user: every row button says Review
  // 24 Nov user: one "who or what" line per issue, whatever it is about (SEs, customers or dark stores), with a matching icon
  const kindOf = (i) => (i.mech || i.cat === 'returns' ? 'cust' : !i.se && i.area === 'orders' ? 'store' : 'se');
  const nameOf = (i, k) => (k === 'se' ? (D.seById[i.se] || {}).name : k === 'cust' ? ((D.mechById || {})[i.mech] || {}).name || String(i.sub || '').split(' · ')[0] : String(i.title || '').split(' · ')[0]);
  const KIND = { se: ['users', 'SE', 'SEs'], cust: ['wrench', 'customer', 'customers'], store: ['store', 'dark store', 'dark stores'] };
  const whoLine = (list) => { if (!list.length) return ''; const tally = {}; list.forEach((i) => { const k = kindOf(i); const names = k === 'store' && i.cat !== 'delivery' ? [] : k === 'store' && /,/.test(i.sub || '') ? String(i.sub).split(/,\s*/) : [nameOf(i, k)]; (tally[k] = tally[k] || new Set()); names.filter(Boolean).forEach((x) => tally[k].add(x.trim())); });
    const k = Object.keys(tally).sort((a, b) => tally[b].size - tally[a].size)[0]; const xs = [...tally[k]]; const [icn, one, many] = KIND[k];
    /* 10 Dec user: every item names where it is (dark store, or city when the stores are spread) */
    const stOf = (i) => i.store || (D.seById[i.se] || {}).store || (((D.mechById || {})[i.mech]) || {}).store; const sts = P.uniq(list.map(stOf).filter(Boolean));
    const cts = P.uniq(sts.map((x) => ((D.stores || []).find((y) => y.id === x) || {}).city || (D.ses.find((y) => y.store === x) || {}).city).filter(Boolean));
    const sn = (x) => (P.storeName ? P.storeName(x) : x).replace(/ \(.*\)/, ''); const cn = (x) => ((D.cityById || {})[x] || {}).name || x;
    const place = !sts.length ? '' : sts.length <= 2 ? sts.map(sn).join(', ') : cts.length === 1 ? `${cn(cts[0])}, ${sts.length} dark stores` : `${cts.slice(0, 2).map(cn).join(', ')}${cts.length > 2 ? ` +${cts.length - 2}` : ''}`;
    return `<span class="ov-who">${ic(icn, 13)}<b>${P.num(xs.length)} ${xs.length === 1 ? one : many}</b>${xs.length ? `<span class="nm">· ${esc(xs.slice(0, 2).map((x) => (k === 'se' ? x.split(' ')[0] : x)).join(', '))}${xs.length > 2 ? ` +${xs.length - 2}` : ''}</span>` : ''}${place ? `<span class="pl">${ic('pin', 12)}${esc(place)}</span>` : ''}</span>`; };
  const lvl = () => { const f = P.S.f; return (f.store || []).length ? 'se' : (f.city || []).length === 1 ? 'store' : 'city'; };
  const LVL = { city: ['Cities', (id) => ((D.cityById || {})[id] || {}).name || id], store: ['Dark stores', (id) => (P.storeName ? P.storeName(id) : id)], se: ['SEs', (id) => (D.seById[id] || {}).name || id] };
  const keyOf = (x, l, isSE) => (l === 'city' ? x.city : l === 'store' ? x.store : isSE ? x.id : x.se);
  const needNow = (i) => i.pri === 'critical' || i.pri === 'high' || i.overdue || i.k === 'loc' || i.k === 'kyc'; /* 2 Dec user (CM-06, CM-09): location fixes and new-shop requests always show here */ // 24 Nov user: only the most severe items across the modules
  function naData(ses) {
    const ids = new Set(ses.map((s) => s.id)); const rk = { critical: 0, high: 1, medium: 2, low: 3 };
    const na = P.NA.items().filter((i) => P.NA.isMine(i) || (i.k === 'kyc' && i.out === 'open')).filter((i) => i.lane !== 'sug' && !SKIP.has(i.k) && !P.NA.fin(i.out) && needNow(i));
    const tabOf = (k) => (TAB_OF.people.includes(k) ? 'people' : 'approve');
    const who = (list) => { const n = P.uniq(list.map((i) => (D.seById[i.se] || {}).name).filter(Boolean)); return n.length ? `${n.slice(0, 2).map((x) => esc(x.split(' ')[0])).join(', ')}${n.length > 2 ? ` +${n.length - 2}` : ''}` : ''; };
    const rows = P.NA.groups(na).map((gr) => { const top = gr.list.slice().sort((a, b) => rk[a.pri || 'low'] - rk[b.pri || 'low'])[0].pri || 'medium'; const c = gr.list.filter((i) => i.pri === 'critical').length, o = gr.list.filter((i) => i.overdue).length;
      const money = P.sum(gr.list, (i) => { const m = /₹([\d,]+)/.exec([i.sub, i.title].join(' ')); return m ? +m[1].replace(/,/g, '') : 0; });
      return { k: gr.k, tab: /discrepanc/i.test(gr.meta.l) ? 'verify' : tabOf(gr.k), l: gr.n === 1 ? gr.meta.l : (gr.meta.many || gr.meta.l).replace(/^./, (x) => x.toUpperCase()), sub: whoLine(gr.list), n: gr.n, pri: top, crit: c, od: o, why: c ? `${B(P.num(c))} critical` : o ? `${B(P.num(o))} past due` : money ? `${B(P.inr(money))} at stake` : `oldest ${B(P.age ? P.age(gr.age || 0) : '')}`, href: P.NA.href({ kind: gr.k, resp: 'mine' }) }; });
    const vis = (D.interactions || []).filter((x) => x.day === 0 && x.review === 'Pending' && ids.has(x.se) && (x.flags || []).length);
    [['Visits with GPS outside the shop', /GPS/, 'Location doesn’t match the shop'], ['Visits under 5 minutes', /Short visit/, 'Too short to be a real visit'], ['Recordings to review', /Order not asked/, 'Order not asked on the call or visit']].forEach(([l, re, d]) => { const xs = vis.filter((x) => (x.flags || []).some((f) => re.test(f))); if (!xs.length) return; const ord = xs.filter((x) => x.order).length; if (!ord) return; // only checks that change incentive money
      rows.push({ tab: 'verify', l, sub: whoLine(xs.map((x) => ({ se: x.se, area: 'field' }))), n: xs.length, pri: ord ? 'high' : 'medium', crit: 0, od: 0, why: ord ? `${B(P.num(ord))} orders counted for incentive` : `${B(P.num(P.uniq(xs.map((x) => x.se)).length))} SEs`, href: withGeo('#/interactions?review=Pending') }); });
    rows.sort((a, b) => rk[a.pri] - rk[b.pri] || b.od - a.od || b.n - a.n);
    return { rows, total: P.sum(rows, (r) => r.n), crit: na.filter((i) => i.pri === 'critical').length, rk };
  }
  /* ---------- 4a · Team health: "How many of my SEs are on track, and where is it going wrong?" ---------- */
  const consist = (s) => [s.pace >= 1, ((s.lastWeek || {}).gmv || 0) >= ((s.wt || {}).gmv || Infinity), (s.p.lm.gmv || 0) >= (s.p.lm.tgt || Infinity), (s.p.pmtd.gmv || 0) >= (s.p.pmtd.tgt || Infinity) * (D.elapsedDays / D.monthDays)];
  const SEGH = [['green', 'On track', '#16a34a'], ['yellow', 'Recoverable', '#e2a400'], ['red', 'At risk', '#dc2626']];
  function thData(ses, R) {
    const exp = Math.max(0.05, R.exp || 1); const tg = (xs) => P.sum(xs, (s) => s.target.gmv) / buf() * R.days / D.monthDays;
    const paceOf = (xs) => P.tot(xs, 'gmv', R.cur) / Math.max(1, tg(xs)) / exp;
    const S = ses.filter((s) => s.band !== 'new'); const nN = ses.length - S.length;
    const BD = {}; S.forEach((s) => { const p = paceOf([s]); BD[s.id] = p >= 1 ? 'green' : p >= 0.85 ? 'yellow' : 'red'; }); const n = (b) => S.filter((s) => BD[s.id] === b).length;
    const cName = (id) => ((D.cityById || {})[id] || {}).name || id;
    const L = lvl(); void cName;
    const cities = P.uniq(S.map((s) => keyOf(s, L, true))).map((id) => { const xs = S.filter((s) => keyOf(s, L, true) === id); return { id, name: LVL[L][1](id), n: xs.length, risk: xs.filter((s) => BD[s.id] === 'red').length, p: paceOf(xs) }; }).sort((a, b) => a.p - b.p);
    const low = S.slice().sort((a, b) => paceOf([a]) - paceOf([b])).slice(0, 3);
    const ai = `${B(P.num(n('red')))} SEs are at risk ${esc(R.lab)}. Furthest behind: ${low.map((s) => `${esc(s.name)} (${P.pct(paceOf([s]))})`).join(', ')}.`;
    return { S, nN, n, BD, cities, ai, L };
  }
  /* 10 Dec user: no "on track or recoverable" headline; one bar per city (dark store / SE under a filter) of how many SEs are
     on pace, slightly behind and behind on GMV pace (client bands: under 60% · 60 to 90% · 90% or more), most behind first */
  const BAND3 = [['on', 'On pace', 'linear-gradient(90deg,#a3dcc0,#5cb88e)'], ['slight', 'Slightly behind', 'linear-gradient(90deg,#f9cfa6,#efa266)'], ['behind', 'Behind', 'linear-gradient(90deg,#f3bcb6,#e3827a)']]; /* 11 Dec user: design-system gradient fills */
  P.A.ovThl = (d) => { P.S.ov.thl = d.v === 'store' ? 'store' : 'city'; };
  function territory(ses, R) {
    const exp = Math.max(0.05, R.exp || 1); const tg = (xs) => P.sum(xs, (s) => s.target.gmv) / buf() * R.days / D.monthDays;
    const paceOf = (xs) => P.tot(xs, 'gmv', R.cur) / Math.max(1, tg(xs)) / exp; const bOf = (s) => { const p = paceOf([s]); return p < 0.6 ? 'behind' : p < 0.9 ? 'slight' : 'on'; };
    const S = ses.filter((s) => s.band !== 'new'); const nN = ses.length - S.length; const L0 = lvl(); const L = L0 === 'city' && P.S.ov.thl === 'store' ? 'store' : L0; /* 21 Dec user: a CM owns cities and the dark stores under them, so the card shows either */ const cOf = (s) => LVL.city[1](s.city);
    const by = {}; S.forEach((s) => { const k = keyOf(s, L, true); (by[k] = by[k] || []).push(s); });
    const rows = Object.entries(by).map(([id, xs]) => { const c = { on: 0, slight: 0, behind: 0 }; xs.forEach((s) => { c[bOf(s)]++; }); return { id, name: LVL[L][1](id), ct: L === 'store' ? cOf(xs[0]) : '', n: xs.length, c, sc: (c.behind * 2 + c.slight) / xs.length }; }).sort((a, b) => b.sc - a.sc);
    const tot = { on: 0, slight: 0, behind: 0 }; S.forEach((s) => { tot[bOf(s)]++; });
    const low = S.slice().sort((a, b) => paceOf([a]) - paceOf([b])).slice(0, 3);
    const ai = `${B(P.num(tot.behind))} ${tot.behind === 1 ? 'SE is' : 'SEs are'} behind ${esc(R.lab)}. Furthest behind: ${low.map((s) => `${esc(s.name)} (${esc(cOf(s))}, ${P.pct(paceOf([s]))})`).join(', ')}.`;
    const hd = head('Team health', '', `${L0 === 'city' ? `<span class="pseg ov-seg" role="tablist" aria-label="Show by">${[['city', 'Cities'], ['store', 'Dark stores']].map(([v, l]) => `<button type="button" role="tab" aria-selected="${L === v}" class="${L === v ? 'on' : ''}" data-act="ovThl" data-v="${v}">${l}</button>`).join('')}</span>` : ''}${askAi(ai, withGeo('#/team?nv=1'))}`); /* 24 Dec user: no View all on Team health */
    const href = (x) => (L === 'se' ? `#/se/${x.id}?nv=1` : withGeo('#/team?nv=1&' + (L === 'store' ? 'store' : 'city') + '=' + x.id));
    const bar = (c, n) => `<span class="ov-hb">${BAND3.map(([k, l, col]) => (c[k] ? `<i style="flex:${c[k] / n};background:${col}" title="${esc(l)}: ${c[k]} SE${c[k] === 1 ? '' : 's'}">${c[k]}</i>` : '')).join('')}</span>`;
    return card(6, 'ov-th3', `${hd}
      <div class="ov-hrs${L === 'store' ? ' sc' : ''}" tabindex="0" aria-label="Team health list">${rows.map((x) => `<a class="ov-hr" href="${href(x)}"><span class="nm"><b>${esc(x.name)}</b><small>${x.ct ? esc(x.ct) + ' · ' : ''}${P.num(x.n)} SE${x.n === 1 ? '' : 's'}</small></span>${bar(x.c, x.n)}</a>`).join('') || `<div class="c5-empty">No SEs with a target here.</div>`}</div>
      <div class="ov-hlg">${BAND3.map(([k, l, col]) => `<span><i style="background:${col}"></i>${esc(l)} <b class="num">${P.num(tot[k])}</b></span>`).join('')}${nN ? `<em class="muted">${P.num(nN)} new SE${nN === 1 ? '' : 's'} not scored yet</em>` : ''}</div>`);
  }
  P.css(`
  .ov .ov-th3{display:flex;flex-direction:column;gap:16px}.ov .ov-th3 > *{margin:0!important}.ov .ov-hrs{display:flex;flex-direction:column}
  .ov .ov-hr{display:grid;grid-template-columns:140px minmax(0,1fr);gap:16px;align-items:center;padding:12px 0;border-top:1px solid #e8ebf1;text-decoration:none;color:inherit}.ov .ov-hr:first-child{border-top:0;padding-top:0}.ov .ov-hr:hover .nm b{color:#163a7f}
  .ov .ov-hr .nm{display:flex;flex-direction:column;min-width:0}.ov .ov-hr .nm b{font:600 14px/20px Inter,sans-serif;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ov .ov-hr .nm small{font:400 12px Inter,sans-serif;color:#687083}
  .ov .ov-hb{display:flex;gap:2px;height:24px;border-radius:4px;overflow:hidden}.ov .ov-hb i{display:flex;align-items:center;justify-content:center;font:600 12px Geist,Inter,sans-serif;font-style:normal;color:#14224a;min-width:18px}.ov .ov-hb{height:20px!important;border-radius:2px!important}
  .ov .ov-hlg{display:flex;flex-wrap:wrap;gap:6px 16px;font:400 12.5px Inter,sans-serif;color:#687083}.ov .ov-hlg span{display:inline-flex;align-items:center;gap:6px}.ov .ov-hlg i{width:10px;height:10px;border-radius:2px}.ov .ov-hlg b{color:#14224a;font-weight:600}.ov .ov-hlg em{font-style:normal}
  `);

  /* ---------- 4b · Customer base: "Is my base of buying mechanics growing?" ---------- */
  function cbData(ses) {
    const ids = new Set(ses.map((s) => s.id)); const M = D.mechanics.filter((m) => m.se && ids.has(m.se) && (!P.geoOK || P.geoOK(m)));
    const nowS = (m) => (m.lastOrderDays == null ? 'never' : m.lastOrderDays <= 28 ? 'active' : 'inactive');
    // 28 days ago: first orders in the last 28 days were "never ordered" then; reactivated ones were inactive; a last order 29–56 days ago was still active then
    const thenS = (m) => (m.lastOrderDays == null || m.life === 'new' ? 'never' : m.life === 'reactivated' ? 'inactive' : m.life === 'active' || m.lastOrderDays <= 56 ? 'active' : 'inactive');
    const cnt = (f) => { const c = { active: 0, inactive: 0, never: 0 }; M.forEach((m) => { c[f(m)]++; }); return c; };
    const N = cnt(nowS), T = cnt(thenS);
    const first = M.filter((m) => thenS(m) === 'never' && nowS(m) === 'active').length, back = M.filter((m) => thenS(m) === 'inactive' && nowS(m) === 'active').length, quiet = M.filter((m) => thenS(m) === 'active' && nowS(m) !== 'active').length;
    return { M, N, T, tot: Math.max(1, M.length), first, back, quiet, net: first + back - quiet };
  }
  P.css(`
  .ov .ov-d{font-size:11.5px;font-weight:600;white-space:nowrap}.ov .ov-d.up{color:#0b7a47}.ov .ov-d.dn{color:#c0322a}
  .ov .ov-ri .ov-d{display:block;margin-top:1px}
  .ov .ov-bl{display:flex;flex-direction:column;gap:10px;margin-top:14px}.ov .ov-bl .r{display:grid;grid-template-columns:76px minmax(0,1fr) auto;grid-template-areas:"l v d" "b b b";gap:4px 8px;align-items:baseline}.ov .ov-bl .l{grid-area:l;font-size:12.5px;color:#5b6478}.ov .ov-bl .v{grid-area:v;font-size:14px;font-weight:600;color:#14224a}.ov .ov-bl .v small{font-size:11.5px;color:#8a93a8;font-weight:500}.ov .ov-bl .ov-d{grid-area:d}.ov .ov-bl .sbar{grid-area:b}
  .ov .ov-th .ov-lgv em{font-style:normal;color:#8a93a8;font-size:12px}
  .ov .ov-th-b .c5-hero{display:flex;align-items:baseline;gap:8px}.ov .ov-th-b .c5-hero b{font:600 28px Geist,Inter,system-ui,sans-serif;color:#14224a}.ov .ov-th-b .c5-pkc{font-size:13px;color:#5b6478}.ov .ov-th-b .sbar{margin:10px 0 4px;height:12px}
  .ov .c5-lg{justify-content:flex-start!important;text-transform:none!important;letter-spacing:0!important;font-size:12px}.ov .c5-lg>*{text-transform:none!important;letter-spacing:0!important}.ov .ov-th .c5-lg a{display:inline-flex;align-items:center;gap:5px;color:inherit;text-decoration:none}
  .ov .ov-tt{margin-top:14px;width:100%}.ov .ov-tt td,.ov .ov-tt th{padding:8px 10px!important}.ov .ov-tp{display:grid;grid-template-columns:44px minmax(0,1fr);gap:8px;align-items:center}
  .ov .ov-mvf{display:flex;flex-direction:column;justify-content:center;gap:6px}.ov .ov-mvf a{display:grid;grid-template-columns:56px minmax(0,1fr);gap:8px;align-items:center;padding:8px 10px;border:1px solid #e8ebf1;border-radius:10px;text-decoration:none;color:#3b4560;font-size:12.5px}.ov .ov-mvf a .ov-d{font-size:15px}.ov .ov-mvf a:hover{border-color:#c9d2e4}
  `);

  const isDoneV = (v) => v.status === 'done' || v.status === 'inprogress';
  /* ---------- 3a · Field activity: the Command Centre's "Beat visits today" (half-circle gauge + Visits · Calls · Orders), extended with conversion ---------- */
  function fieldData(ses, R) {
    const t = (k, key) => P.tot(ses, k, key || R.cur); const W = winOf(); const ids = new Set(ses.map((s) => s.id));
    const M = [['Visits', t('visitsC'), t('visitsP'), 'Visits done / planned in the beat plans', withGeo('#/beat?tab=execution')],
      ['Calls', t('calls'), t('calls', R.cmp), `Calls made / calls ${R.cmpL.replace(/^vs /, '')}`, withGeo('#/beat?tab=execution'), 'of last period'],
      ['Orders', t('orders'), tgtOf(ses, 'orders', R) * (R.cur === 'mtd' ? P.expShare('mtd') : 1), 'Orders placed / the Orders target expected by now', withGeo('#/beat?tab=execution'), 'of target by now']];
    /* 7 Dec audit: orders read against the target expected by today (was the full month's, so 34% sat beside visits at 76% of the plan to date);
       calls have no plan, so they compare with the last period and stay out of the 'of plan done' average */
    const done = P.sum(M, (x) => x[1]), plan = P.sum(M, (x) => x[2]);
    const asst = (f) => D.orders.filter((o) => !o.kam && o.se && ids.has(o.se) && o.source === 'Assisted' && o.status !== 'Cancelled' && f(o)).length;
    const vc = M[0][1], vcp = t('visitsC', R.cmp);
    // 24 Nov user: visits, calls and orders are different units, so they are never added up · plan done = the average of each one's completion against its own plan
    const rates = M.filter((x) => x[2] > 0 && x[0] !== 'Calls').map((x) => Math.min(1, x[1] / x[2])); const avg = rates.length ? P.sum(rates, (x) => x) / rates.length : 0;
    const vcR = P.orVisitConv ? P.orVisitConv() : null, vcRP = P.orVisitConv ? P.orVisitConv(1) : null; // 7 Dec audit: the Orders page's visit-to-order rate
    return { M, done, plan, r: avg, conv: vcR != null ? vcR : vc ? Math.min(1, asst(W.c) / vc) : 0, convP: vcR != null ? vcRP : vcp ? Math.min(1, asst(W.p) / vcp) : null };
  }
  const gauge = (r, big, sub) => (P.ccx && P.ccx.gauge ? P.ccx.gauge(r, big, sub, '#163a7f', null) : `<b>${big}</b>`);
  /* 11 Dec user: the design-system progress bar (component 41:24): 8 tall, 2px corners, #edf1f7 track, gradient state fills */
  const stK = (p) => (p == null ? 'n' : Math.round(p * 100) / 100 < 0.6 ? 'r' : Math.round(p * 100) / 100 < 0.9 ? 'a' : 'g');
  const dsBar = (p, exp) => `<span class="ds-pbar ${stK(exp ? p / Math.max(0.01, exp) : p)}"><i style="width:${p == null ? 0 : (Math.min(1, p) * 100).toFixed(1)}%"></i>${exp ? `<u style="left:${(Math.min(1, exp) * 100).toFixed(1)}%"></u>` : ''}</span>`;
  P.css(`.ds-pbar{position:relative;display:block;height:16px;border-radius:2px;background:#edf1f7;overflow:visible;min-width:48px}.ds-pbar i{display:block;height:100%;border-radius:2px;background:#c3cad6}.ds-pbar.g i{background:linear-gradient(90deg,#a3dcc0,#5cb88e)}.ds-pbar.a i{background:linear-gradient(90deg,#f9cfa6,#efa266)}.ds-pbar.r i{background:linear-gradient(90deg,#f3bcb6,#e3827a)}.ds-pbar u{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:#14224a;border-radius:1px}
  .ov .ov-tbox > table:not(#a){border:0!important;border-radius:0!important;margin:0!important}`);
  /* 10 Dec user: Field activity by city (or dark store / SE under a filter): no gauge averaging different units. The three tiles stay,
     then each place's visits against the plan with calls and orders (least complete first), then who did the most and least work. */
  /* 11 Dec user (re-work): one table the CM reads at a glance. A row per city (dark store / SE under a filter), the team first;
     columns Visits (of plan), Calls and Orders (of target), Conversion; each cell shows the % big with the count under it, on a soft
     state tint (green 90%+, amber 60 to 90%, red under 60%; conversion tinted only when 5 points under the team). Worst place first.
     Under it, the SE who did the most and the least field work, with their dark store and city. */
  /* 11 Dec user picked the bullet chart: one row per city (dark store / SE under a filter), the bar is what was done and the tick
     is what it is measured against (visits: the beat plan · calls: the same days last period · orders: the target expected by now).
     A Visits | Calls | Orders switch picks the measure; worst city first; the team total is the sentence on top. */
  const FAM = [['visits', 'Visits', 'planned'], ['calls', 'Calls', 'last period'], ['orders', 'Orders', 'target by now']];
  P.A.ovFa = (d) => { P.S.ov.fa = FAM.some((x) => x[0] === d.v) ? d.v : 'visits'; };
  function execution(ses, R) {
    const L = lvl(); const by = {}; ses.forEach((s) => { const k = keyOf(s, L, true); (by[k] = by[k] || []).push(s); });
    const mi = Math.max(0, FAM.findIndex((x) => x[0] === (P.S.ov.fa || 'visits'))); const [, ML, TL] = FAM[mi];
    const T = fieldData(ses, R); const tA = T.M[mi][1], tB = T.M[mi][2];
    const rows = Object.entries(by).map(([id, xs]) => { const F = fieldData(xs, R); const a = F.M[mi][1], b = F.M[mi][2];
      return { id, name: LVL[L][1](id), sub: L === 'se' ? '' : `${P.num(xs.length)} SE${xs.length === 1 ? '' : 's'}`, a, b, r: b ? a / b : null, href: L === 'se' ? `#/se/${id}?nv=1` : withGeo('#/beat?tab=execution&' + (L === 'city' ? 'city' : 'store') + '=' + id) }; })
      .sort((x, y) => (x.r == null ? 9 : x.r) - (y.r == null ? 9 : y.r)).slice(0, 8);
    const mx = Math.max(1, ...rows.map((x) => Math.max(x.a, x.b))) * 1.05;
    const pc = (v) => (v / mx * 100).toFixed(1);
    const row = (x) => { const k = stK(x.r); return `<a class="ov-bl" href="${x.href}" title="${esc(x.name)}: ${P.num(Math.round(x.a))} ${ML.toLowerCase()} · ${TL} ${P.num(Math.round(x.b))}">
      <span class="nm"><b>${esc(x.name)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</span>
      <span class="trk"><i class="${k}" style="width:${pc(x.a)}%"></i>${x.b ? `<u style="left:${pc(x.b)}%"></u>` : ''}</span>
      <span class="v"><b class="num">${P.num(Math.round(x.a))}</b><small>/ ${P.num(Math.round(x.b))}</small><em class="${k}">${x.r == null ? '' : P.pct(x.r)}</em></span></a>`; };
    const seg = `<span class="pseg ov-seg" role="tablist" aria-label="Measure">${FAM.map(([v, l]) => `<button type="button" role="tab" aria-selected="${mi === FAM.findIndex((x) => x[0] === v)}" class="${FAM[mi][0] === v ? 'on' : ''}" data-act="ovFa" data-v="${v}">${l}</button>`).join('')}</span>`;
    const tr = tB ? tA / tB : null; const tk = stK(tr);
    return card(0, 'ov-ex ov-fa5', `${head('Field activity', '', seg /* 21 Dec user: no View All */)}
      <p class="ov-fas"><b class="num">${P.num(Math.round(tA))}</b><span>/ ${P.num(Math.round(tB))} ${ML.toLowerCase()} ${TL}</span>${tr == null ? '' : ((f) => `<em class="ov-fring ${tk}" title="${P.pct(tr)} done"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/><circle class="arc" cx="20" cy="20" r="17" pathLength="100" stroke-dasharray="${f} 100"/></svg><span>${P.pct(tr)}</span></em>`)(Math.max(0, Math.min(100, Math.round(tr * 100))))}</p>
      <div class="ov-bll">${rows.map(row).join('') || '<div class="c5-empty">No field activity in this period.</div>'}</div>`); /* 23 Dec user: Done / Planned key removed · 21 Dec user: conversion line removed */
  }
  P.css(`
  .ov .ov-fa5{display:flex;flex-direction:column;gap:16px}.ov .ov-fa5 > *{margin:0!important}.ov .ov-fa5 .c5-r{display:flex;align-items:center;gap:12px}
  .ov .ov-fas{font:400 13.5px/20px Inter,sans-serif;color:#33405e}.ov .ov-fas b{font-weight:600;color:#14224a}.ov .ov-fas .g{color:#0b7a47;font-weight:600}.ov .ov-fas .a{color:#a35a00;font-weight:600}.ov .ov-fas .r{color:#c0322a;font-weight:600}
  .ov .ov-bll{display:flex;flex-direction:column}
  body .app .ov a.ov-bl:not(#a):not(#b){display:grid!important;grid-template-columns:96px minmax(0,1fr) 120px;align-items:center;gap:14px;padding:10px 0;border-top:1px solid #eef0f4;text-decoration:none;color:inherit}.ov .ov-bl:first-child{border-top:0;padding-top:0}.ov .ov-bl:hover .nm b{color:#163a7f}
  body .app .ov a.ov-bl > .nm:not(#a){grid-column:1!important;grid-row:1!important}body .app .ov a.ov-bl > .trk:not(#a){grid-column:2!important;grid-row:1!important}body .app .ov a.ov-bl > .v:not(#a){grid-column:3!important;grid-row:1!important}
  .ov .ov-bl .nm{display:flex;flex-direction:column;min-width:0}.ov .ov-bl .nm b{font:600 13.5px/18px Inter,sans-serif;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ov .ov-bl .nm small{font:400 12px/16px Inter,sans-serif;color:#687083}
  .ov .ov-bl .trk{position:relative;display:block;height:16px;border-radius:2px;background:#edf1f7}
  .ov .ov-bl .trk i{position:absolute;left:0;top:0;bottom:0;border-radius:2px;background:#c3cad6}.ov .ov-bl .trk i.g{background:linear-gradient(90deg,#a3dcc0,#5cb88e)}.ov .ov-bl .trk i.a{background:linear-gradient(90deg,#f9cfa6,#efa266)}.ov .ov-bl .trk i.r{background:linear-gradient(90deg,#f3bcb6,#e3827a)}
  .ov .ov-bl .trk u{position:absolute;top:-4px;bottom:-4px;width:2px;margin-left:-1px;background:#14224a;border-radius:1px}
  .ov .ov-bl .v{display:flex;align-items:baseline;justify-content:flex-start;gap:4px;white-space:nowrap}.ov .ov-bl .v b{font:600 14px Geist,Inter,sans-serif;color:#14224a}.ov .ov-bl .v small{font:400 12px Geist,Inter,sans-serif;color:#8a93a8}
  .ov .ov-bl .v em{margin-left:auto;font:600 13px Geist,Inter,sans-serif;font-style:normal}.ov .ov-bl .v em.g{color:#0b7a47}.ov .ov-bl .v em.a{color:#a35a00}.ov .ov-bl .v em.r{color:#c0322a}
  .ov .ov-blk{display:flex;gap:20px;font:400 12px/16px Inter,sans-serif;color:#687083}.ov .ov-blk span{display:inline-flex;align-items:center;gap:6px}.ov .ov-blk .bar{width:16px;height:10px;border-radius:2px;background:linear-gradient(90deg,#e3e7ef,#c3cad6)}.ov .ov-blk .tick{width:2px;height:14px;background:#14224a;border-radius:1px}
  @media (max-width:600px){.ov .ov-bl{grid-template-columns:90px minmax(0,1fr);row-gap:4px}.ov .ov-bl .v{grid-column:1/-1}.ov .ov-fa5 .c5-h{flex-wrap:wrap}}
  `);
  P.css(`
  .ov .ov-fa4{display:flex;flex-direction:column;gap:16px}.ov .ov-fa4 > *{margin:0!important}
  body .app .ov .ov-hmt4 :is(th,td):not(#a):not(#b){text-align:left!important}body .app .ov .ov-cbt :is(th,td):not(#a):not(#b){text-align:left!important}.ov .ov-cbt{width:100%;table-layout:fixed}.ov .ov-cbt th:first-child{width:28%}.ov .ov-cbt th:nth-child(2){width:24%}.ov .ov-cbt th:nth-child(3){width:26%}body .app .ov .ov-cbt th:not(#a):not(#b):not(#c){white-space:normal!important;line-height:16px!important;vertical-align:middle;padding-right:12px!important}.ov .ov-hmt4{width:100%;table-layout:fixed}.ov .ov-hmt4 th:first-child{width:30%}.ov .ov-hmt4 th,.ov .ov-hmt4 td{text-align:left!important}.ov .ov-hmt4 td small.c5-muted{display:block;font-size:12px;color:#687083;margin-top:2px}
  .ov .ov-hmt4 td.ov-hm{padding-top:10px!important;padding-bottom:10px!important}.ov .ov-hmt4 td.ov-hm b{display:block;font:600 14px/20px Geist,Inter,sans-serif;color:#14224a}.ov .ov-hmt4 td.ov-hm small{display:block;font:400 12px/16px Geist,Inter,sans-serif;color:#687083;white-space:nowrap}
  .ov .ov-hmt4 td.ov-hm.t-g{background:#f1faf5}.ov .ov-hmt4 td.ov-hm.t-a{background:#fff6ec}.ov .ov-hmt4 td.ov-hm.t-r{background:#fdf0ee}.ov .ov-hmt4 td.ov-hm.t-r b{color:#c0322a}
  .ov .ov-hmt4 tr.ov-hmt td{border-bottom:1px solid #14224a!important}.ov .ov-hmt4 tr.ov-hmt td:first-child b{font-weight:700}
  .ov .ov-fws2{display:grid;grid-template-columns:1fr;gap:8px}.ov .ov-cvl{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;font:400 12.5px Inter,sans-serif;color:#687083}.ov .ov-cvl span{font:600 12px Inter,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#687083}.ov .ov-cvl b{font:600 16px Geist,Inter,sans-serif;color:#14224a}.ov .ov-cvl strong{color:#c0322a;font-weight:600}.ov .ov-fw{display:flex;align-items:center;gap:10px;padding:12px;border:1px solid #e3e7ef;border-radius:8px;text-decoration:none;color:inherit;min-width:0}.ov .ov-fw:hover{border-color:#c3cad6}
  .ov .ov-fw .nm{display:flex;flex-direction:column;min-width:0;flex:1}.ov .ov-fw .nm b{font:600 13.5px/18px Inter,sans-serif;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ov .ov-fw .nm small{font:400 12px/16px Inter,sans-serif;color:#687083;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ov .ov-fw .v{display:none}
  @media (max-width:600px){.ov .ov-fa4 .ov-tbox{overflow-x:auto}.ov .ov-fws2{grid-template-columns:1fr}}
  `);

  /* ---------- 3b · Needs your attention ---------- */
  const LANE_IC = { approve: 'check', verify: 'eye', people: 'users' };
  /* 3 Dec user: the Action Centre badge (side nav and bell) is the same total as Overview › Needs your attention */
  P.naCount = () => { try { return P.acCount ? P.acCount() : naData(P.ses()).total; } catch (e) { return 0; } };
  function attention(ses) {
    const N = naData(ses); const PRI = (P.NA && P.NA.PRI) || { critical: ['Critical'], high: ['High'], medium: ['Medium'], low: ['Low'] };
    const actL = (r) => (LANES.find((x) => x[0] === r.tab) || LANES[0])[3]; const sumOf = (k) => P.sum(N.rows.filter((r) => k === 'all' || r.tab === k), (r) => r.n);
    const title = `<span class="c5-alert">${ic('alert', 14)}</span>Needs your attention`;
    const OPTS = [['all', 'All', sumOf('all')]].concat(LANES.map((x) => [x[0], x[1], sumOf(x[0])])); const f = OPTS.some((x) => x[0] === P.S.ov.nat) ? P.S.ov.nat : 'all';
    const tr = (r) => `<tr class="c5-tr" data-act="go" data-href="${r.href}" title="Open ${esc(r.l)}"><td><b>${esc(r.l)}</b>${r.sub || ''}</td><td class="num"><b class="c5-n">${P.num(r.n)}</b></td><td><span class="na-p ${r.pri}">${PRI[r.pri][0]}</span></td><td class="ov-act"><a class="btn sm" href="${r.href}">${actL(r)}</a></td></tr>`;
    const table = (list, max) => `<div class="ov-tw"><table class="c5-t"><thead><tr><th>Issue</th><th class="num">Need you</th><th>Priority</th><th aria-label="Action"></th></tr></thead><tbody>${list.slice(0, max).map(tr).join('') || '<tr><td colspan="4"><div class="c5-empty">Nothing here right now.</div></td></tr>'}</tbody></table></div>`;
    // The three groups as tiles that filter the table below — overview first, detail on demand
    const tiles = LANES.map(([k, l]) => `<button type="button" class="ov-lt ${f === k ? 'on' : ''}" aria-pressed="${f === k}" data-act="ovNatT" data-v="${f === k ? 'all' : k}"><span class="li2">${ic(LANE_IC[k], 15)}</span><span class="t"><b>${l}</b></span><b class="n num">${P.num(sumOf(k))}</b></button>`).join('');
    // 24 Nov user: these are information (how the items needing you split), not tabs; one slim line instead of three tiles
    const seg = `<div class="ov-nsum2">${LANES.map(([k, l]) => `<span class="it"><span class="li2">${ic(LANE_IC[k], 16)}</span><span class="tx"><b class="num">${P.num(sumOf(k))}</b><span class="lb">${l}</span></span></span>`).join('')}</div>`; void tiles; void OPTS;
      return card(0, 'c5-na ov-na', `${head(title, '', `${va(P.NA.href({ resp: 'mine' }), 'View all: Needs attention')}`)}<div class="ov-natbar">${seg}</div>${table(N.rows.filter((r) => r.k !== 'loc' && r.k !== 'kyc').slice(0, 6).concat(N.rows.filter((r) => r.k === 'loc' || r.k === 'kyc').map((r) => (r.k === 'kyc' ? Object.assign({}, r, { href: r.href.replace('resp=mine&', '') }) : r))), 8)}`);
  }
  P.A.ovNatT = (d) => { P.S.ov.nat = d.v; };

  /* ---------- 4b · Customer base: "Is my base of buying mechanics growing, and where is it slipping?" ----------
     Same build as Team health beside it: one number, one segmented bar, a territory table */
  const mlink = (opp) => withGeo('#/mechanics?tab=all' + (opp ? '&opp=' + opp : ''));
  const SGC = [['buy', 'Buying', '#163a7f', ''], ['slip', 'Slipping', '#e2a400', 'reorder'], ['inactive', 'Inactive', '#8fb0e8', 'reorder'], ['never', 'Never ordered', '#d5dae4', 'firstorder']];
  const segOf = (m) => (m.lastOrderDays == null ? 'never' : m.lastOrderDays <= 14 ? 'buy' : m.lastOrderDays <= 28 ? 'slip' : 'inactive');
  /* 10 Dec user: one 100% bar of the base (active · reactivated · inactive · never ordered), each with its change against a month ago,
     then where the base is slipping. One lifecycle rule (clarification doc): active = ordered in the last 30 days.
     My calls: reactivated = ordered again after 60+ days without an order, inside the last 30 days; its month-ago figure is last
     month's reactivations from the SE records (the customer records keep no history). */
  const CB4 = [['active', 'Active', 'linear-gradient(90deg,#b8c8f0,#6f8fd6)', '', 1], ['react', 'Reactivated', 'linear-gradient(90deg,#a3dcc0,#5cb88e)', 'reorder', 1], ['inactive', 'Inactive', 'linear-gradient(90deg,#e6ecfb,#bccdf3)', 'reorder', -1], ['never', 'Never ordered', 'linear-gradient(90deg,#e3e7ef,#c3cad6)', 'firstorder', -1]];
  function customers(ses, R) {
    const C = cbData(ses); const M = C.M; void R;
    const nowS = (m) => (m.lastOrderDays == null ? 'never' : m.lastOrderDays > 30 ? 'inactive' : m.life === 'reactivated' ? 'react' : 'active');
    const thenS = (m) => (m.lastOrderDays == null || m.life === 'new' || m.life === 'firstpending' ? 'never' : m.life === 'reactivated' ? 'inactive' : m.lastOrderDays <= 60 && m.life !== 'inactive' ? 'active' : 'inactive');
    const N = { active: 0, react: 0, inactive: 0, never: 0 }, T = { active: 0, react: 0, inactive: 0, never: 0 }; M.forEach((m) => { N[nowS(m)]++; T[thenS(m)]++; });
    const rD = P.tot(ses, 'react', 'mtd') - P.tot(ses, 'react', 'pmtd'); // reactivations: this month so far against the same days last month
    const tot = Math.max(1, M.length);
    const L = lvl(); const by = {}; M.forEach((m) => { const k = keyOf(m, L); if (k) (by[k] = by[k] || []).push(m); });
    const rows = Object.entries(by).map(([id, xs]) => { const act = xs.filter((m) => ['active', 'react'].includes(nowS(m))).length; const lost = xs.filter((m) => thenS(m) === 'active' && nowS(m) === 'inactive').length; const nev = xs.filter((m) => nowS(m) === 'never').length; return { id, name: LVL[L][1](id), n: xs.length, act, r: act / Math.max(1, xs.length), lost, nev }; }).sort((a, b) => (b.lost + b.nev) - (a.lost + a.nev) || a.r - b.r);
    const quiet = P.sum(rows, (x) => x.lost); const worst = rows[0];
    const aiT = `${B(P.num(quiet))} customers stopped ordering in the last 30 days${worst && worst.lost ? `, most of them in ${B(esc(worst.name))} (${P.num(worst.lost)})` : ''}. ${B(P.num(N.react))} came back after 60+ days. Win the rest back from Customers & Opportunities.`;
    const hd = head('Customer base', '', `${askAi(aiT, withGeo('#/mechanics?tab=all&opp=reorder'))}${va(withGeo('#/mechanics?tab=all'), 'Open Customers & Opportunities')}`);
    const dl = (k, good) => { const d = k === 'react' ? Math.round(rD) : Math.round(N[k] - T[k]); if (!d) return '<em class="ov-cd">no change</em>'; const ok = d * good > 0; return `<em class="ov-cd ${ok ? 'pos' : 'neg'}">${d > 0 ? '+' : '−'}${P.num(Math.abs(d))}</em>`; };
    const bar = `<span class="ov-hb ov-cbb4">${CB4.map(([k, l, col]) => (N[k] ? `<i style="flex:${N[k] / tot};background:${col}" title="${esc(l)}: ${P.num(N[k])}"></i>` : '')).join('')}</span>`;
    const keys = `<div class="ov-cbk">${CB4.map(([k, l, col, opp, good]) => `<a href="${mlink(opp)}"><span class="kl"><i style="background:${col}"></i>${esc(l)}</span><span class="kv"><b class="num">${P.num(N[k])}</b><small>${P.pct(N[k] / tot)}</small></span>${dl(k, good)}</a>`).join('')}</div>`;
    /* 21 Dec user: "it is not likely all 3 will be from the same city". Three separate problems, each with its own ranking.
       Ranked by the share of that place's customers (not the count), so the biggest city doesn't top every list.
       Ordering less = still ordering, but at most half the value of the 21 days before, over the last 21 days (my call) */
    const V = {}; D.orders.forEach((o) => { if (o.status === 'Cancelled' || o.daysAgo > 41) return; const v = (V[o.mech] = V[o.mech] || [0, 0]); v[o.daysAgo <= 20 ? 0 : 1] += o.amount; });
    const less = (m) => { const v = V[m.id]; return !!v && v[0] > 0 && v[1] > 0 && v[0] <= v[1] / 2; };
    const PB = [['Stopped ordering', 'Ordered in the 30 days before, nothing in the last 30 days', (m) => thenS(m) === 'active' && nowS(m) === 'inactive', 'reorder'], ['Ordering less', 'Still ordering, but spent half or less of what they spent in the 21 days before', less, 'reorder'], ['No first order', 'Registered but never ordered', (m) => nowS(m) === 'never', 'firstorder']];
    const fk = L === 'city' ? 'city' : L === 'store' ? 'store' : 'se';
    // one scale for all nine bars, so a longer bar is always a bigger share
    const mxR = Math.max(0.01, ...PB.flatMap(([, , f]) => Object.values(by).map((xs) => xs.filter(f).length / Math.max(1, xs.length))));
    const col = ([t, tip, f, opp]) => { const rk = Object.entries(by).map(([id, xs]) => { const n = xs.filter(f).length; return { id, name: LVL[L][1](id), n, of: xs.length, r: n / Math.max(1, xs.length) }; }).filter((x) => x.n).sort((a, b) => b.r - a.r).slice(0, 3); /* 21 Dec user: top 3, with bars */
      return `<div class="ov-sl"><div class="ov-slh" title="${esc(tip)}">${t}</div>${rk.map((x) => `<a href="${withGeo(`#/mechanics?tab=all&opp=${opp}&${fk}=${x.id}`)}" title="${esc(x.name)}: ${P.num(x.n)} of ${P.num(x.of)} customers"><span class="nm">${esc(x.name)}</span><b class="num">${P.num(x.n)}<small class="of"> / ${P.num(x.of)}</small></b>${''/* 22 Dec user: a count out of the total ("18 / 20") says more than a share */}<span class="b"><i style="width:${(x.r / mxR * 100).toFixed(1)}%"></i></span></a>`).join('') || '<p class="muted small">None right now</p>'}</div>`; };
    const LN = { city: 'city', store: 'dark store', se: 'SE' }[L] || 'place';
    return card(6, 'ov-cb4', `${hd}${bar}${keys}<div class="ov-slw"><div class="ov-slt"><h4>Where customers are slipping</h4></div><div class="ov-sls">${PB.map(col).join('')}</div></div>`);
  }
  P.css(`
  .ov .ov-slw{display:flex;flex-direction:column;gap:12px;padding-top:16px;border-top:1px solid #e8ebf1;flex:1}
  .ov .ov-slt h4{margin:0;font:600 14px/20px Inter,sans-serif;color:#14224a}.ov .ov-slt span{font:400 12.5px/18px Inter,sans-serif;color:#687083}
  .ov .ov-sls{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;flex:1}
  .ov .ov-sl{display:flex;flex-direction:column;min-width:0}.ov .ov-slh{font:500 12.5px/18px Inter,sans-serif;color:#687083;padding-bottom:8px;border-bottom:1px solid #e8ebf1}
  .ov .ov-sl a{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid #e8ebf1;color:inherit;text-decoration:none;flex:1 0 auto}.ov .ov-sl a:last-child{border-bottom:0}.ov .ov-sl a:hover .nm b{color:#163a7f}
  .ov .ov-sl .nm{display:flex;flex-direction:column;min-width:0}.ov .ov-sl .nm b{font:600 13.5px/18px Inter,sans-serif;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ov .ov-sl .nm small{font:400 12px/16px Geist,Inter,sans-serif;color:#687083}
  .ov .ov-sl a > b{font:600 14px/20px Geist,Inter,sans-serif;color:#14224a;flex:none}
  @media (max-width:600px){.ov .ov-sls{grid-template-columns:1fr;gap:16px}}
  /* Team health: dark stores scroll inside the card */
  .ov .ov-hrs{flex:1}.ov .ov-hrs .ov-hr{flex:1 0 auto}.ov .ov-hrs.sc{flex:1 1 0;min-height:420px;overflow-y:auto;overscroll-behavior:contain}
  body .app .main .ov :is(.ov-fa5,.ov-th3,.ov-cb4,.ov-pm2,.ov-br) .c5-h:not(#a):not(#b){align-items:center!important}.ov .ov-th3 .c5-r{display:flex;align-items:center;gap:12px}
  /* Brands: the full list, scrolling inside the card */
  .ov .ov-br .ov-brl{flex:1 1 0;min-height:272px;overflow-y:auto;overscroll-behavior:contain;padding-right:12px;margin-right:-12px!important}.ov .ov-br .ov-brr{flex:none}
  /* Top and Least selling: rows share the card height, so the two lists line up */
  .ov .ov-pm2 .ov-prl{flex:1}.ov .ov-pm2 .ov-pr{flex:1 0 auto}
  @media (max-width:1100px){.ov .ov-br .ov-brl{flex:none;height:300px}}
  `);
  P.css(`
  .ov .ov-cb4{display:flex;flex-direction:column;gap:16px}.ov .ov-cb4 > *{margin:0!important}.ov .ov-cbb4{height:16px}
  .ov .ov-cbk{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:12px 16px} /* 11 Dec: wraps to 2 × 2 when the card is narrow, so labels never run into each other */.ov .ov-cbk a{display:flex;flex-direction:column;gap:4px;text-decoration:none;color:inherit;min-width:0}
  .ov .ov-cbk .kl{display:inline-flex;align-items:center;gap:6px;font:500 12px Inter,sans-serif;color:#687083;white-space:nowrap;min-width:0}.ov .ov-cbk .kl i{width:10px;height:10px;border-radius:2px;flex:none}
  .ov .ov-cbk .kv{display:flex;align-items:baseline;gap:6px}.ov .ov-cbk .kv b{font:600 18px/24px Geist,Inter,sans-serif;color:#14224a}.ov .ov-cbk .kv small{font:500 12px Geist,Inter,sans-serif;color:#8a93a8}
  .ov .ov-cd{font-style:normal;font:600 12.5px Geist,Inter,sans-serif;color:#687083}.ov .ov-cd.pos{color:#12a150}.ov .ov-cd.neg{color:#c0322a}.ov .ov-cd:not(.pos):not(.neg){font-weight:500}
  .ov .ov-cbt th,.ov .ov-cbt td{text-align:left!important}.ov .ov-cbt .ov-fvt{white-space:nowrap}.ov .ov-cbt th{white-space:normal}.ov .ov-cbt b.neg{color:#c0322a}
  `);

  P.css(`
  .ov .ov-cbe .sbar.seg{margin:10px 0 4px;height:12px}.ov .ov-cbe .c5-lg a{display:inline-flex;align-items:center;gap:5px;color:inherit;text-decoration:none}
  .ov .ov-cb .c5-hero{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.ov .ov-cb .c5-hero b{font:600 28px Geist,Inter,system-ui,sans-serif;color:#14224a}.ov .ov-cb .c5-pkc{font-size:13px;color:#5b6478}
  `);

  P.css(`
  .ov .ov-fa2 .c5-g-cap{text-align:center;margin:2px 0 12px}.ov .ov-fa2 .c5-minis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
  .ov .ov-fa2 .c5-pmini .c5-mb .ov-d{font-size:11px}
  .ov .ov-fl{list-style:none;margin:4px 0 0;padding:0}.ov .ov-fl li{display:grid;grid-template-columns:82px auto minmax(0,1fr) auto;gap:8px;align-items:baseline;padding:9px 0;border-top:1px solid #f0f2f6;font-size:12.5px}.ov .ov-fl .l{color:#5b6478}.ov .ov-fl b{font-size:15px;color:#14224a}.ov .ov-fl .s{color:#8a93a8;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ov .li2{width:32px;height:32px;border-radius:9px;display:grid;place-items:center;background:#fdf1ef;color:#b4473f;flex:none}
  .ov .ov-lts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:2px 0 14px}@media (max-width:900px){.ov .ov-lts{grid-template-columns:1fr}}
  .ov .ov-lt{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;text-align:left;padding:12px 14px;border:1px solid #ece7e6;border-radius:12px;background:#fff;cursor:pointer;font:inherit}.ov .ov-lt .t{display:flex;flex-direction:column;min-width:0}.ov .ov-lt .t b{font-size:13.5px;color:#14224a}.ov .ov-lt .t em{font-style:normal;font-size:11.5px;color:#8a93a8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ov .ov-lt .n{font:600 20px Geist,Inter,system-ui,sans-serif;color:#14224a}
  .ov .ov-lt:hover{border-color:#e2c9c5}.ov .ov-lt.on{border-color:#14224a;box-shadow:inset 0 0 0 1px #14224a}
  `);

  /* ---------- 5 · Sales contribution (category bars, Partnr vs other) | Product mix (best sellers) ---------- */
  function salesData(ses) {
    const key = ['today', 'yday', 'l7', 'week'].includes(P.per().cur) ? P.per().cur : 'mtd'; const now = D.nowMin, dom = D.now.getDate();
    const ids = new Set(ses.map((s) => s.id)); const base = D.orders.filter((o) => !o.kam && o.status !== 'Cancelled' && o.se && ids.has(o.se));
    const mAgo = (D.now.getDay() + 6) % 7, prevLen = new Date(D.now.getFullYear(), D.now.getMonth(), 0).getDate();
    const Wn = { today: [(o) => o.daysAgo === 0 && hmin(o.time) <= now, (o) => o.daysAgo === 1 && hmin(o.time) <= now, 'today', 'ydt'], yday: [(o) => o.daysAgo === 1, (o) => o.daysAgo === 8, 'yday', 'lwfull'], l7: [(o) => o.daysAgo <= 6, (o) => o.daysAgo >= 7 && o.daysAgo <= 13, 'l7', 'l7prev'], week: [(o) => o.daysAgo <= mAgo, (o) => o.daysAgo >= 7 && o.daysAgo <= mAgo + 7, 'week', 'lweek'], mtd: [(o) => o.daysAgo < dom, (o) => o.daysAgo >= prevLen && o.daysAgo < prevLen + dom, 'mtd', 'pmtd'] }[key];
    const cur = base.filter(Wn[0]), prv = base.filter(Wn[1]); const sk = (l) => D.skuById[l.sku] || {};
    const G = P.tot(ses, 'gmv', Wn[2]), Gp = P.tot(ses, 'gmv', Wn[3]); const Pn = P.tot(ses, 'partnr', Wn[2]);
    const raw = (xs) => P.sum(xs, (o) => P.sum(o.lines || [], (l) => l.qty * l.price)); const f = G / (raw(cur) || 1), fp = Gp / (raw(prv) || 1);
    const agg = (xs, fac, by) => { const m = {}; xs.forEach((o) => (o.lines || []).forEach((l) => { const k = by(l); if (!k) return; const x = m[k] || (m[k] = { g: 0, p: 0, o: new Set() }); const v = l.qty * l.price * fac; x.g += v; if (sk(l).partnr || sk(l).brand === 'Partnr') x.p += v; x.o.add(o.id); })); return m; };
    const cC = agg(cur, f, (l) => sk(l).cat), cP = agg(prv, fp, (l) => sk(l).cat), sC = agg(cur, f, (l) => l.sku);
    const cats = D.categories.map((c) => { const x = cC[c.id] || { g: 0, p: 0, o: new Set() }; return { c, g: x.g, p: x.p, o: x.o.size, ch: P.chg(x.g, (cP[c.id] || { g: 0 }).g) }; }).filter((x) => x.g > 0).sort((a, b) => b.g - a.g);
    const skus = Object.entries(sC).map(([id, x]) => ({ s: D.skuById[id] || { id, name: id }, g: x.g, o: x.o.size })).sort((a, b) => b.g - a.g);
    return { key, cur, prv, f, fp, G, Gp, Pn, cats, skus, cmpL: key === 'today' ? 'vs same time yesterday' : P.per().cmpL, shT: P.tot(ses, 'tgt', Wn[2]) ? P.tot(ses, 'ptgt', Wn[2]) / Math.max(1, P.tot(ses, 'tgt', Wn[2])) : 0 };
  }
  // Sales contribution = the Command Centre's "What's selling" chart, reused as is (its Ask AI button belongs to the Command Centre panel, so it is left out here)
  /* 11 Dec user: What's selling runs the full width (no empty space under it) and switches between categories and brands */
  /* 11 Dec user: What's selling by category and by brand are two cards side by side, 50/50 */
  function sales(ses) { let cat = '';
    if (P.ccx && P.ccx.trend) { if (P.ccx.reset) P.ccx.reset(); cat = P.ccx.trend(ses).replace(/<span role="button" tabindex="0" class="c5-askb[\s\S]*?<\/svg><\/span>/g, '')
      .replace(/<div class="c5-sub">[^<]*<\/div>/, '').replace('<div class="c5-r"></div>', `<div class="c5-r">${va(withGeo('#/products2'), 'Open Products & Brands')}</div>`).replace(/class="cc5 s\d+ /, 'class="cc5 s6 ').replace('What’s selling', 'What’s selling by category'); }
    return cat + brands(ses, ''); }
  function brands(ses, seg) { const X = salesData(ses); const m = {}, pv = {}; const sk = (l) => D.skuById[l.sku] || {};
    X.cur.forEach((o) => (o.lines || []).forEach((l) => { const b = sk(l).brand || 'Other'; m[b] = (m[b] || 0) + l.qty * l.price * X.f; }));
    X.prv.forEach((o) => (o.lines || []).forEach((l) => { const b = sk(l).brand || 'Other'; pv[b] = (pv[b] || 0) + l.qty * l.price * X.fp; }));
    const rows = Object.entries(m).map(([b, g]) => ({ b, g, ch: P.chg(g, pv[b] || 0) })).sort((a, b) => b.g - a.g); /* 21 Dec user: every brand, the list scrolls */ const mx = rows.length ? rows[0].g : 1; const tot = P.sum(Object.values(m), (x) => x) || 1;
    const chip = (c) => (c == null || !isFinite(c) ? '' : `<span class="ov-bch ${c >= 0 ? 'up' : 'dn'}">${c >= 0 ? ARU : ARD}${P.pct(Math.abs(c))}</span>`);
    return card(6, 'ov-br', `${head('What’s selling by brand', '', va(withGeo('#/products2?tab=brands'), 'Open Products & Brands'))}
      <div class="ov-brl" tabindex="0" aria-label="All brands by sales">${rows.map((x) => `<div class="ov-brr${x.b === 'Partnr' ? ' pz' : ''}"><span class="nm">${esc(x.b)}</span><span class="bar"><i style="width:${(x.g / mx * 100).toFixed(1)}%"></i></span><span class="v"><b class="num">${P.inr(x.g)}</b><small>${P.pct(x.g / tot)} of sales</small></span>${chip(x.ch)}</div>`).join('') || '<div class="c5-empty">No sales in this period.</div>'}</div>`); }
  P.A.ovSb = (d) => { P.S.ov.sb = d.v === 'brand' ? 'brand' : 'cat'; };
  P.css(`
  .ov .ov-seg{display:inline-flex;padding:2px;border-radius:10px;background:#f6f7f9;border:1px solid #e8ebf1;height:36px}.ov .ov-seg button{border:0;background:none;padding:0 12px;border-radius:8px;font:500 13px Inter,sans-serif;color:#687083;cursor:pointer}.ov .ov-seg button.on{background:#fff;color:#163a7f;box-shadow:0 1px 2px rgba(20,34,74,.08)}
  .ov .c5-trend .c5-r,.ov .ov-br .c5-r{display:flex;align-items:center;gap:12px}.ov .c5-row > .s12{grid-column:1/-1!important}
  .ov .ov-br{display:flex;flex-direction:column;gap:16px}.ov .ov-br > *{margin:0!important}.ov .ov-brl{display:flex;flex-direction:column;gap:10px}
  .ov .ov-brr{display:grid;grid-template-columns:96px minmax(0,1fr) auto 56px;align-items:center;gap:12px}.ov .ov-br .ov-brl{gap:14px}.ov .ov-brr .nm{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ov .ov-brr .v{white-space:nowrap}.ov .ov-brr .nm{font:500 13.5px Inter,sans-serif;color:#14224a}.ov .ov-brr.pz .nm{font-weight:700}
  .ov .ov-brr .bar{display:block;height:20px;border-radius:2px;background:#f1f3f7}.ov .ov-brr .bar i{display:block;height:100%;border-radius:2px;background:linear-gradient(90deg,#d3defa,#9db7ec)}.ov .ov-brr.pz .bar i{background:linear-gradient(90deg,#6f8fd6,#3d63b8)}
  .ov .ov-brr .v{display:flex;align-items:baseline;gap:6px}.ov .ov-brr .v b{font:600 14px Geist,Inter,sans-serif;color:#14224a}.ov .ov-brr .v small{font:400 12px Inter,sans-serif;color:#687083}
  .ov .ov-bch{display:inline-flex;align-items:center;gap:3px;font:600 12.5px Geist,Inter,sans-serif}.ov .ov-bch.up{color:#12a150}.ov .ov-bch.dn{color:#c0322a}
  `);
  // Product images: the SKU's own picture, else the closest product photo in the app's library
  /* 11 Dec user: a drawn product image for each spare part (same style as the others), matched by name before the category fallback */
  const NIMG = [[/clutch plate ·|clutch plate -|^clutch plate\b(?! set)/i, 'clutch-plate.svg'], [/lock set|ignition/i, 'lock-set.svg'], [/\bcdi\b/i, 'cdi-unit.svg'], [/indicator/i, 'indicator.svg'], [/bulb|headlamp/i, 'bulb.svg'], [/\bhorn\b/i, 'horn.svg'], [/master cylinder/i, 'master-cylinder.svg'], [/lever/i, 'clutch-lever.svg'], [/\bbelt\b/i, 'belt.svg'], [/seal kit|gasket/i, 'seal-kit.svg'], [/service combo|service kit/i, 'service-kit.svg']];
  const IMG = (k) => k.img || ((NIMG.find(([re]) => re.test(k.name || '')) || [])[1]) || (k.cat === 'lub' ? (k.brand === 'Partnr' ? 'partnr-oil.webp' : 'oil10w30.webp') : k.cat === 'flt' ? 'oilFilter.webp' : k.cat === 'brk' ? (/disc/i.test(k.name) ? 'discPads.webp' : 'brake-shoe.webp') : k.cat === 'trn' ? 'chain-kit.webp'
    // 24 Nov user: every product has a picture · batteries, spark plugs, cables, mirrors and engine parts use drawn product images
    : k.cat === 'ele' ? (/batter/i.test(k.name) ? 'battery.svg' : 'spark-plug.svg') : k.cat === 'cab' ? (/mirror/i.test(k.name) ? 'mirror.svg' : 'cable.svg')
    : /chain/i.test(k.name) ? 'chain-kit.webp'
    /* 11 Dec user: product images for every least seller · drawn in the same style as the other product images */
    : /lever/i.test(k.name) ? 'clutch-lever.svg' : /belt/i.test(k.name) ? 'belt.svg' : /seal|gasket|o-ring/i.test(k.name) ? 'seal-kit.svg' : /combo|service kit/i.test(k.name) ? 'service-kit.svg' : /plug/i.test(k.name) ? 'spark-plug.svg' : /cable/i.test(k.name) ? 'cable.svg' : 'engine-part.svg');
  /* 11 Dec user: Top selling and Least selling products side by side; each product says where it sells most (or least): its city and
     dark stores. Least selling has a Create campaign button. The page's City / Dark store filters narrow both. */
  function prodLoc(X) { const by = {}; X.cur.forEach((o) => { const se = D.seById[o.se]; if (!se) return; (o.lines || []).forEach((l) => { const m = (by[l.sku] = by[l.sku] || { st: {}, ct: {} }); const v = l.qty * l.price * X.f; m.st[se.store] = (m.st[se.store] || 0) + v; m.ct[se.city] = (m.ct[se.city] || 0) + v; }); }); return by; }
  const cnm = (id) => ((D.cityById || {})[id] || {}).name || id; const snm = (id) => (P.storeName ? P.storeName(id) : id).replace(/ \(.*\)/, '');
  const prodRow = (x, X, sub, cta) => `<div class="ov-pr"><a class="ov-prm" href="${P.L.sku(x.s.id)}">${IMG(x.s) ? `<img src="assets/${esc(IMG(x.s))}" alt="" loading="lazy">` : `<span class="ph">${ic('box', 16)}</span>`}<span class="nm"><b>${esc(x.s.name)}</b><small>${esc(x.s.brand || '')}</small><span class="loc" title="${sub.replace(/"/g, '&quot;')}">${ic('pin', 12)}<span>${sub}</span></span></span></a><span class="v"><b class="num">${P.inr(x.g)}</b><small>sold ${esc(X.lab || '')}</small>${cta || ''}</span></div>`;
  function products(X, ses) {
    const L = prodLoc(X); const stores = P.uniq(ses.map((s) => s.store)); const top = X.skus.slice(0, 5);
    const where = (id) => { const m = L[id]; if (!m) return 'No sales yet'; const ct = Object.entries(m.ct).sort((a, b) => b[1] - a[1]); const st = Object.entries(m.st).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => snm(k)); return `Most in ${esc(cnm(ct[0][0]))} · ${esc(st.join(', '))}`; };
    const pz = X.skus.find((x) => x.s.brand === 'Partnr' || x.s.partnr); const nSE = ses.length; const seBy = {}; X.cur.forEach((o) => (o.lines || []).forEach((l) => { (seBy[l.sku] = seBy[l.sku] || new Set()).add(o.se); }));
    const aiT = !pz ? `No Partnr product sold ${esc(X.lab || '')}.` : `${B(P.num((seBy[pz.s.id] || new Set()).size))} of ${P.num(nSE)} SEs sold ${B(esc(pz.s.name))} ${esc(X.lab || '')}, the best selling Partnr product. Ask the rest to pitch it at every visit.`;
    const topC = card(6, 'ov-pm ov-pm2', `${head('Top selling products', '', `${askAi(aiT)}${va(withGeo('#/products2?tab=all'), 'Open all products by sales in Products & Brands')}`)}
      <div class="ov-prl">${top.map((x) => prodRow(x, X, where(x.s.id))).join('') || '<div class="c5-empty">No sales in this period.</div>'}</div>`);
    // least selling: products that sold in this period or the last, lowest first; where they are weakest
    const prevBy = {}; X.prv.forEach((o) => (o.lines || []).forEach((l) => { prevBy[l.sku] = (prevBy[l.sku] || 0) + l.qty * l.price * X.fp; }));
    const cur = {}; X.skus.forEach((x) => { cur[x.s.id] = x; }); const ids = P.uniq(Object.keys(cur).concat(Object.keys(prevBy)));
    const low = ids.map((id) => cur[id] || { s: D.skuById[id] || { id, name: id }, g: 0 }).filter((x) => x.s && x.s.name).sort((a, b) => a.g - b.g).slice(0, 5);
    const weak = (id) => { const m = L[id] || { st: {}, ct: {} }; const none = stores.filter((st) => !m.st[st]); const cs = P.uniq(ses.map((s) => s.city)).map((c) => [c, m.ct[c] || 0]).sort((a, b) => a[1] - b[1]);
      return `Weakest in ${esc(cnm(cs[0] ? cs[0][0] : ''))}${none.length ? ` · no sales in ${P.num(none.length)}/${P.num(stores.length)} stores` : ''}`; };
    const cta = (x) => `<a class="btn sm ov-prc" href="#/campaigns/new?sku=${encodeURIComponent(x.s.id)}" data-stop="1">Create campaign</a>`;
    const lowC = card(6, 'ov-pm ov-pm2 ov-pml', `${head('Least selling products', '', va(withGeo('#/products2?tab=all&sort=asc'), 'Open all products by sales in Products & Brands'))}
      <div class="ov-prl">${low.map((x) => prodRow(x, X, weak(x.s.id), cta(x))).join('') || '<div class="c5-empty">Nothing to show.</div>'}</div>`);
    return topC + lowC;
  }
  P.css(`
  .ov .ov-pm2{display:flex;flex-direction:column;gap:16px}.ov .ov-pm2 > *{margin:0!important}.ov .ov-prl{display:flex;flex-direction:column}
  .ov .ov-pr{display:flex;align-items:center;gap:16px;padding:14px 0;border-top:1px solid #e8ebf1;min-height:76px;box-sizing:border-box}.ov .ov-pr:first-child{border-top:0;padding-top:0}
  .ov .ov-prm{display:flex;align-items:center;gap:12px;flex:1;min-width:0;text-decoration:none;color:inherit}.ov .ov-prm img,.ov .ov-prm .ph{width:44px;height:44px;border-radius:8px;object-fit:contain;background:#f6f7f9;flex:none;display:grid;place-items:center}
  .ov .ov-prm .nm{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}.ov .ov-prm .nm small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ov .ov-prm .nm b{font:600 13.5px/18px Inter,sans-serif;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ov .ov-prm .nm small{font:400 12px/16px Inter,sans-serif;color:#687083}
  .ov .ov-prm .loc{display:flex;align-items:center;gap:4px;font:400 12px/16px Inter,sans-serif;color:#687083;white-space:nowrap;overflow:hidden;min-width:0}.ov .ov-prm .loc > span{overflow:hidden;text-overflow:ellipsis}.ov .ov-prm .loc svg{color:#8a93a8;flex:none}
  .ov .ov-pr .v{display:flex;flex-direction:column;align-items:flex-end;gap:2px;flex:none}.ov .ov-pr .v b{font:600 14px Geist,Inter,sans-serif;color:#14224a}.ov .ov-pr .v small{font:400 12px Inter,sans-serif;color:#8a93a8}.ov .ov-prc{flex:none;margin-top:6px}
  `);
  P.css(`
  .ov .ov-cp2{display:flex;flex-direction:column;gap:16px}.ov .ov-cp2 > *{margin:0!important}.ov .ov-cpl2{display:flex;flex-direction:column;gap:12px}
  .ov .ov-ic{display:flex;flex-direction:column;gap:10px;padding:16px!important;border:1px solid #e8ebf1;border-radius:8px;text-decoration:none;color:inherit;background:#fff}.ov .ov-ic:hover{border-color:#c3cad6}
  .ov .ov-ic .ov-ich{display:flex;align-items:center;gap:8px}.ov .ov-ic .ov-ich b{flex:1;min-width:0;font:600 14px/20px Inter,sans-serif;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ov .ov-ic .ov-icc{font:400 12.5px/18px Inter,sans-serif;color:#687083}.ov .ov-ichd{display:flex;flex-direction:column;gap:2px}
  .ov .ov-ic .ov-icv{display:flex;align-items:baseline;gap:4px}.ov .ov-ic .ov-icv b{font:600 18px/24px Geist,Inter,sans-serif;color:#14224a}.ov .ov-ic .ov-icv small{font:500 13px Geist,Inter,sans-serif;color:#8a93a8}.ov .ov-ic .ov-icv em{margin-left:auto;font:600 13px Geist,Inter,sans-serif;font-style:normal;color:#14224a}
  .ov .ov-bb{position:relative;display:block;height:8px;border-radius:4px;background:#edf1f7}.ov .ov-bb i{display:block;height:100%;border-radius:4px;background:#3d63b8}.ov .ov-bb u{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:#14224a;border-radius:1px}
  .ov .ov-ic .ov-icf{display:flex;gap:16px;font:400 12.5px Inter,sans-serif;color:#687083}.ov .ov-ic .ov-icf b{font:500 13px Geist,Inter,sans-serif;color:#14224a}
  .ov .c5-trend .dsc-key{justify-content:center!important;width:100%}.hero2 .ov-brf{display:inline-flex;gap:12px;margin-left:12px}.hero2 .ov-brf .linkbtn{font:600 13px/18px Inter,sans-serif;color:#163a7f;background:none;border:0;padding:0;cursor:pointer}.hero2 .ov-brf .linkbtn:hover{text-decoration:underline}.ov .ov-pm .c5-h h3{white-space:nowrap}.ov .ov-pm .c5-r{gap:8px}
  `);
  /* ---------- 6a · Running campaigns (campaign to date) ---------- */
  const MON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
  const dOf = (t) => { const m = /(\d+)\s+([A-Za-z]{3})/.exec(t || ''); return m ? new Date(D.now.getFullYear(), MON[m[2]], +m[1]) : null; };
  function campaigns(ses) {
    const cl = new Set(ses.map((s) => s.cluster)); const cut = +P.cfg('cc_camp_risk') || 0.05;
    const ids = new Set(ses.map((s) => s.id)); const geoOn = (P.S.f.city || []).length || (P.S.f.store || []).length; // City / Dark store filter: only the campaigns those SEs run
    const L = (D.campaigns || []).filter((c) => c.status === 'Active' && (c.scope || []).some((x) => cl.has(x))).map((c) => { const a = dOf(c.start), b = dOf(c.end); const sp = a && b ? Math.max(1, (b - a) / 864e5 + 1) : 1; const el = a ? Math.min(sp, Math.max(0, (D.now - a) / 864e5 + 1)) : sp; return { c, el, prog: c.achieved / Math.max(1, c.target), exp: el / sp, left: b ? Math.max(0, Math.ceil((b - D.now) / 864e5)) : 0 }; }).sort((x, y) => x.prog / Math.max(0.01, x.exp) - y.prog / Math.max(0.01, y.exp)).sort((x, y) => +(geoOn && !(y.c.seIds || []).some((id) => ids.has(id))) - +(geoOn && !(x.c.seIds || []).some((id) => ids.has(id)))); /* 24 Nov user: keep all live campaigns; with a City / Dark store filter, the ones running there come first */
    const fv = (c, v) => (/GMV/.test(c.kpi) ? P.inr(v) : P.num(Math.round(v))); const bad = (x) => x.prog < x.exp * (1 - cut);
    // 24 Nov user: each behind-pace campaign carries its own AI insight behind ✦ (opens on click), nothing pinned under the list
    const insight = (x) => { if (!x.left) return ''; const rate = x.c.achieved / Math.max(1, x.el), need = Math.max(0, x.c.target - x.c.achieved) / x.left; const k = rate ? need / rate : null;
      return askAi(`${B(esc(x.c.name))} is behind schedule: ${B(P.pct(x.prog))} done with ${B(P.pct(x.exp))} of its time used. To finish it needs ${B(fv(x.c, need))} a day for ${P.num(x.left)} days${k ? `, ${B(k.toFixed(1) + '×')} its pace so far` : ''}.`, P.L.camp(x.c.id)); };
    const w = null; let ai = '';
    if (w && w.left) { const rate = w.c.achieved / Math.max(1, w.el), need = Math.max(0, w.c.target - w.c.achieved) / w.left; const k = rate ? need / rate : null;
      ai = aiStrip(`${esc(w.c.name)} needs ${fv(w.c, need)} a day for ${P.num(w.left)} days${k ? `, ${k.toFixed(1)}× its pace so far` : ''}`, `${P.num(L.filter(bad).length)} of ${P.num(L.length)} live campaigns are behind schedule.`,
        `<button type="button" class="btn xs" data-act="modal" data-n="nudge" data-ses="${esc(ses.map((s) => s.id).join(','))}" data-text="${esc(`${w.c.name} is behind schedule. Pitch it at every visit today.`)}">${P.ic('send')}Nudge SEs</button>`); }
    /* 10 Dec user: the design-system item card: one pill, one caption line, the number against its target, one bar (with the
       "expected by now" tick), two facts; the whole card opens the campaign */
    /* 11 Dec user: % done and the amount to go show on hover; the pill and the bar take the pace state (red behind, amber slightly
       behind, green on pace); caption sits right under the name */
    const item = (x) => { const togo = Math.max(0, x.c.target - x.c.achieved); const r = x.exp > 0 ? x.prog / x.exp : 1; const k = stK(r);
      const pill = k === 'r' ? P.badge('Behind pace', 'crit', true) : k === 'a' ? P.badge('Slightly behind', 'warn', true) : P.badge('On pace', 'pos', true);
      return `<a class="ov-ic" href="${P.L.camp(x.c.id)}" title="${esc(P.pct(x.prog))} done · ${esc(fv(x.c, togo))} to go · ${esc(P.num(x.left))} days left"><span class="ov-ichd"><span class="ov-ich"><b>${esc(x.c.name)}</b>${bad(x) ? insight(x) : ''}${pill}</span>
        <span class="ov-icc">${esc(x.c.kpi)} · ${esc(x.c.start)} to ${esc(x.c.end)} · ${P.num(x.left)} days left</span></span>
        <span class="ov-icv"><b class="num">${fv(x.c, x.c.achieved)}</b><small>/ ${fv(x.c, x.c.target)}</small></span>
        ${dsBar(x.prog).replace(/class="ds-pbar \w"/, `class="ds-pbar ${k}"`).replace('</span>', `<u style="left:${(Math.min(1, x.exp) * 100).toFixed(1)}%" title="Where it should be today"></u></span>`)}</a>`; };
    return card(6, 'ov-cp ov-cp2', `${head('Live campaigns', '', va(withGeo('#/campaigns'), 'Open Campaigns'))}
      <div class="ov-cpl2">${L.map(item).join('') || '<div class="c5-empty">No live campaigns in this area.</div>'}</div>
      ${ai}`);
  }

  /* ---------- 6b · Incentives board: the leaderboard (podium, ranks 4–8, ▲▼ vs last week), then who can still qualify ---------- */
  function incentives(ses) {
    /* 11 Dec user: follows the period. Payouts are weekly, so Today, Yesterday, Last 7 days and Week show this week's projected payout;
       Month to date adds last week's paid payout to it. Each SE's city shows; "one push from the payout" is an AI card. */
    const mtd = P.per().cur === 'mtd'; const el = ses.filter((s) => s.payout); const val = (s) => (s.payout.projected || 0) + (mtd ? s.lastPayout || 0 : 0);
    const ctn = (s) => (((D.cityById || {})[s.city] || {}).name || s.city);
    const LB = el.map((s) => ({ s, v: val(s) })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v);
    const lastRk = {}; el.filter((s) => s.lastPayout != null).slice().sort((a, b) => (b.lastPayout || 0) - (a.lastPayout || 0)).forEach((s, i) => { lastRk[s.id] = i + 1; });
    const mv = (x, i) => { const r0 = lastRk[x.s.id]; if (!r0) return ''; const d = r0 - (i + 1); return d > 0 ? `<span class="mv up" title="Up ${d} from last week">▲${d}</span>` : d < 0 ? `<span class="mv dn" title="Down ${-d} from last week">▼${-d}</span>` : '<span class="mv" title="Same as last week">–</span>'; };
    const pod = (x, i) => (x ? `<a class="pd p${i + 1}" href="${withGeo('#/targets')}">${i === 0 ? '<span class="cr"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5L3 7z"/></svg></span>' : ''}<span class="ph">${P.av(x.s.name, x.s.photo, '')}<em>${i + 1}</em></span><b class="nm">${esc(x.s.name.split(' ')[0])} ${esc((x.s.name.split(' ')[1] || '')[0] || '')}.${mv(x, i)}</b><small class="ct">${esc(ctn(x.s))}</small><b class="am num">${P.inr(x.v)}</b><span class="bs"></span></a>` : '');
    const proj = P.sum(el, val), open = el.filter((s) => s.gate === 'open').length; const push = el.filter((s) => s.payout.push);
    return card(6, 'hm-lb c5-lb ov-lb', `${head(mtd ? 'Top earners · this month' : 'Top earners · this week', '', va(withGeo('#/targets'), 'Open Targets & Allocation'))}
      ${LB.length ? `<div class="hm-pod">${pod(LB[1], 1)}${pod(LB[0], 0)}${pod(LB[2], 2)}</div>
      <ol class="hm-lbr" start="4">${LB.slice(3, 6).map((x, k) => `<li><a href="${withGeo('#/targets')}"><span class="rk">${k + 4}</span>${P.av(x.s.name, x.s.photo, 'sm')}<span class="nmw"><b class="nm">${esc(x.s.name)}</b><small>${esc(ctn(x.s))}</small></span>${mv(x, k + 3)}<b class="num pv">${P.inr(x.v)}</b></a></li>`).join('')}</ol>` : '<div class="c5-empty">No results for this week yet.</div>'}
      ${push.length ? `<div class="ov-aic"><div class="ov-aich">${ic('sparkle', 14)}<b>One push from this week’s payout</b></div><ul class="ov-psh">${push.slice().sort((a, b) => (b.payout.onOffer - b.payout.earned) - (a.payout.onOffer - a.payout.earned)).slice(0, 3).map((s) => `<li><a href="${withGeo('#/targets')}">${P.av(s.name, s.photo, 'sm')}<span class="nm"><b>${esc(s.name)}</b><small>${esc(ctn(s))} · ${esc(s.payout.push)}</small></span></a><button type="button" class="btn sm" data-act="modal" data-n="nudge" data-ses="${esc(s.id)}" data-text="${esc('You are one push away from this week’s incentive gate. A few more qualifying orders today will unlock it.')}">${P.ic('send')}Nudge</button></li>`).join('')}</ul></div>` : ''}`);
  }

  P.css(`
  .ov .hm-pod .pd .ct{display:block;font:400 12px/16px Inter,sans-serif;color:#687083;text-align:center}.ov .hm-lbr .nmw{display:flex;flex-direction:column;min-width:0;flex:1}.ov .hm-lbr .nmw small{font:400 12px/16px Inter,sans-serif;color:#687083}
  .ov .ov-aic{background:linear-gradient(120deg,#ece4fc 0%,#f7eff5 55%,#fcecdc 100%);border:1px solid #e6dcf8;border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:8px}.ov .ov-aich{display:flex;align-items:center;gap:8px;color:#6d4fe0}.ov .ov-aich b{font:600 13.5px Inter,sans-serif;color:#14224a}
  .ov .ov-aic{gap:12px!important}.ov .ov-aic .ov-psh{margin:0!important;background:#fff;border:1px solid #ece6f8;border-radius:8px;overflow:hidden}
  body .app .ov .ov-aic .ov-psh li:not(#a){padding:12px 14px!important;margin:0!important;border-top:1px solid #f0edf7!important;background:none!important;border-radius:0!important}body .app .ov .ov-aic .ov-psh li:first-child:not(#a){border-top:0!important}
  .ov .ov-kchg{margin-left:auto;display:inline-flex;align-items:center;gap:0;white-space:nowrap}.ov .ov-k .c5-foot,.ov .ov-k [class*="foot"]{display:flex;align-items:center;gap:8px}
  .ov .ov-dt{display:inline-flex;align-items:center;gap:3px;margin-right:6px;color:#6b7385;font-size:13px}.ov .ov-dt b:not(#ds){font:600 13px Geist,Inter,sans-serif;color:inherit!important}.ov .ov-dt.up{color:#12a150}.ov .ov-dt.dn{color:#e5484d}
  .ov .ov-sku a:not(#ds){padding:12px 0!important}.ov .ov-sku a .v b:not(#ds){font-weight:500!important;font-size:14px}.ov .ov-sku a .v small{font-size:11.5px;color:#8a93a8}
  .ov :is(.ov-th-b, .ov-cb) .c5-hero:not(#ds){min-height:44px;align-items:center;margin:0}
  .app .main .ov .c5-kpi .c5-hero > b small.ov-kt,.ov .ov-kt{font-size:15px;font-weight:500;color:#3a4256;letter-spacing:0;margin-left:3px}.ov .ov-kcmp{font-size:12.5px;color:#8a93a8;margin-left:6px;white-space:nowrap}.ov .ov-kvs.neg{color:#c0322a}
  .ov .ov-who{display:flex;align-items:center;gap:5px;margin-top:4px;font-size:12px;color:#6b7385;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ov .ov-who svg{flex:none;color:#8a93a8}.ov .ov-who b{flex:none;font-weight:600;color:#3a4256}.ov .ov-who .nm{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ov .ov-who .pl{display:inline-flex;align-items:center;gap:3px;margin-left:8px;color:#4a5672;white-space:nowrap}.ov .ov-who .pl svg{color:#8a93a8}
  .ov .ov-natbar{margin:2px 0 12px}.ov .ov-na td.c5-why{white-space:nowrap}
  .ov .ov-na .c5-t{table-layout:fixed;width:100%}.ov .ov-na .c5-t th:nth-child(2){width:84px}.ov .ov-na .c5-t th:nth-child(3){width:104px}.ov .ov-na .c5-t th:nth-child(4){width:116px}.ov .ov-na td.ov-act:not(#ds){padding-right:16px!important}.ov .ov-na .c5-alert{display:none!important}.ov .ov-na td.ov-act{text-align:right}
  .ov .ov-nsum{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 24px;align-items:center;padding:10px 16px;border:1px solid #e8ebf1;border-radius:8px;background:rgba(255,255,255,.72);font-size:13px;color:#3a4256}.ov .ov-nsum .it{display:inline-flex;align-items:center;gap:8px;white-space:nowrap}.ov .ov-nsum .li2{width:26px;height:26px;border-radius:8px}.ov .ov-nsum b{font:600 16px Geist,Inter,sans-serif;color:#14224a;margin-left:2px}
  .ov .ov-na .c5-t td:first-child b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ov .ov-na td.ov-go{padding-left:0!important;padding-right:12px!important}.ov .ov-nat .n{margin-left:6px;font-weight:600;color:inherit;opacity:.75}
  .ov .ov-na td.ov-go{width:28px;text-align:right;color:#a7adba}.ov .ov-na tr.c5-tr{cursor:pointer}.ov .ov-na tr.c5-tr:hover td.ov-go{color:#163a7f}
  .ov .ov-avs{display:inline-flex;align-items:center;margin-top:6px}.ov .ov-avs .av{width:22px;height:22px;border-radius:50%;box-shadow:0 0 0 2px #fff;margin-left:-6px}.ov .ov-avs .av:first-child{margin-left:0}.ov .ov-avs em{font-style:normal;font-size:11.5px;color:#6b7385;margin-left:6px}
  .ov .ov-na td b + .ov-avs{display:flex}
  .ov .ov-fa2 .c5-g-cap{text-align:center;margin:2px 0 14px;font-size:12.5px;color:#6b7385}.ov .ov-fa2 .c5-g-cap b{color:#14224a;font-size:13.5px}
  .ov .ov-fa2{display:flex;flex-direction:column}.ov .ov-fa2 .c5-g-cap{margin-bottom:18px}
  .ov .ov-fts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
  .ov .ov-fcv2{display:flex;align-items:center;gap:10px;margin-top:8px;padding:12px 14px;border:1px solid #e8ebf1;border-radius:8px;text-decoration:none;color:inherit}.ov .ov-fcv2:hover{background:#f4f7fe}.ov .ov-fcv2 .l{font-size:11.5px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;color:#5b6478;min-width:96px}.ov .ov-fcv2 b{font:600 18px Geist,Inter,sans-serif;color:#14224a}.ov .ov-fcv2 .s{flex:1;font-size:12.5px;color:#6b7385}.ov .ov-fcv2 .ov-d{font-size:12.5px}.ov .ov-ft{display:flex;flex-direction:column;gap:3px;padding:10px 12px;border:1px solid #e8ebf1;border-radius:8px;text-decoration:none;color:inherit}.ov .ov-ft:hover{background:#f4f7fe}
  .ov .ov-ft .l{font-size:11.5px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;color:#5b6478}.ov .ov-ft b{font:600 18px Geist,Inter,sans-serif;color:#14224a}.ov .ov-ft b small{font-size:12px;font-weight:500;color:#8a93a8}.ov .ov-ft .ov-d{font-size:12px}
  .ov .ov-fcv{display:flex;align-items:baseline;gap:8px;margin-top:12px;padding-top:12px;border-top:1px solid #e8ebf1;font-size:12.5px}.ov .ov-fcv .l{color:#5b6478;min-width:82px}.ov .ov-fcv b{font:600 16px Geist,Inter,sans-serif;color:#14224a}.ov .ov-fcv .s{color:#8a93a8;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ov .ov-sku a .v{display:flex;flex-direction:column;align-items:flex-end;gap:3px}
  .ov .ov-cpl .h .c5-askb{margin-left:auto;margin-right:8px;opacity:1}.ov .ov-cpl .h .c5-askb + .c5-pill{margin-left:0}
  .ov .ov-cpl a.bad .sbar .f{background:linear-gradient(90deg,#f4b6af 0%,#e3827a 100%)!important}
  .ov .hm-lbr li a{padding-top:14px!important;padding-bottom:14px!important;min-height:56px}.ov .hm-lbr li + li{border-top:1px solid #e8ebf1}
  .ov .ov-tbox{min-height:0}.ov .ov-row37>.cc5:not(#ds){align-self:stretch!important;height:auto!important}
  .ov .ov-pm .hm-ais b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ov .ov-kcmp{display:inline-block;max-width:140px;overflow:hidden;text-overflow:ellipsis;vertical-align:middle}
  .ov .ov-psh-h{display:flex;align-items:center;gap:8px;margin:24px 0 6px;padding-top:0;border-top:0;font-size:11.5px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;color:#5b6478}
  .ov .ov-psh{list-style:none;margin:0;padding:0}.ov .ov-psh li{display:flex;align-items:center;gap:10px;padding:14px 0;border-top:1px solid #e8ebf1}.ov .ov-psh li:first-child{border-top:0}.ov .ov-psh li a{display:flex;align-items:center;gap:10px;flex:1;min-width:0;text-decoration:none;color:inherit}.ov .ov-psh .nm{display:flex;flex-direction:column;min-width:0}.ov .ov-psh .nm b{font-size:13.5px;font-weight:500;color:#14224a}.ov .ov-psh .nm small{font-size:12px;color:#b45309;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  
  .ov :is(.cap-s, .cap-tt > span, .c5-tkey > span):not(#ds) > i[style*="163a7f"]{background:#3d63b8!important}
  `);
  function render() {
    ['band', 'cohort', 'att', 'gate'].forEach((k) => { if ((P.S.f[k] || []).length) P.S.f[k] = []; }); // no hidden SE filters on Overview
    const ses = P.ses(); const R = per(); const X = salesData(ses);
    return `<div class="c5 c5-v2 ov">
      ${kpis(ses, R)}
      <div class="ov-row37">${execution(ses, R)}${attention(ses)}</div>
      <div class="c5-row">${territory(ses, R)}${customers(ses, R)}</div>
      <div class="c5-row">${sales(ses)}</div>
      <div class="c5-row">${products(Object.assign(X, { lab: R.lab }), ses)}</div>
      <div class="c5-row">${campaigns(ses)}${incentives(ses)}</div>
    </div>`;
  }

  P.css(`
  /* 10 Dec user: three KPIs in the first row, two in the second */.ov .ov-kpis{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}.ov .ov-kpis>*{grid-column:span 2}.ov .ov-kpis>*:nth-child(n+4){grid-column:span 3}@media (max-width:1100px){.ov .ov-kpis>*,.ov .ov-kpis>*:nth-child(n+4){grid-column:auto}}@media (max-width:1100px){.ov .ov-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (max-width:640px){.ov .ov-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .ov .ov-k{min-width:0}.ov .ov-k .c5-pace{font-size:12px}.ov .ov-k .c5-pace b.neg{color:#c0322a}.ov .ov-k .c5-vs{font-size:11.5px;color:#8a93a8}
  .ov .ov-tf{display:inline-flex;align-items:center;margin-left:8px;padding:1px 8px;border-radius:999px;background:#eef1f7;color:#4a5470;font-size:11px;font-weight:600;vertical-align:2px}
  /* 30 / 70 row */
  .ov .ov-row37{display:grid;grid-template-columns:calc((100% - var(--c5-gap,16px)) * .4) minmax(0,1fr);gap:var(--c5-gap,16px);align-items:stretch}@media (max-width:1100px){.ov .ov-row37{grid-template-columns:1fr}}
  .ov .ov-row37>.cc5{min-width:0}
  /* execution: ring tiles (2 × 2) and SE cards */
  .ov .c5-pill.amber{background:#fff4e0;color:#b45309}
  /* needs attention: red-tinted card, the Command Centre table */
  .ov .ov-na{background:linear-gradient(180deg,#fff6f5 0,#fffdfd 140px,#fff 100%)!important;border-color:#f1d3cf!important}
  .ov .ov-tw{overflow-x:auto}.ov .ov-na .c5-t{min-width:560px;background:#fff}
  .ov .ov-na .c5-t td{padding:11px 14px;vertical-align:top}.ov .ov-na .c5-t thead th{padding:10px 14px}
  .ov .na-p{font-size:12px;font-weight:600;color:#374151}.ov .na-p.critical{color:#c8423b}.ov .na-p.high{color:#b45309}
  .ov .ov-act{text-align:right;white-space:nowrap}
  .ov .ov-ft{margin-top:10px;display:flex;justify-content:flex-end}
  /* 24 Nov user: Field activity gauge fills the card (no caption); attention summary as three equal cells; KPI totals in ink, not grey */
  .ov .ov-fa2 .ov-gw{flex:1;display:flex;align-items:center;justify-content:center;padding:8px 0 16px}.ov .ov-fa2 .ov-gw .c5-g:not(#ds){width:100%!important;max-width:340px!important;margin:0 auto}.ov .ov-fa2 .ov-gw svg{width:100%!important;max-width:340px!important;height:auto!important}
  .ov .ov-fcv2 .ov-dt{margin-left:auto}
  .ov .ov-nsum2{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid #e8ebf1;border-radius:8px;background:#fff}.ov .ov-nsum2 .it{display:flex;align-items:center;gap:12px;padding:12px 16px;min-width:0}.ov .ov-nsum2 .it + .it{border-left:1px solid #e8ebf1}.ov .ov-nsum2 .li2{width:32px;height:32px;border-radius:8px;flex:none}.ov .ov-nsum2 .tx{display:flex;flex-direction:column;min-width:0;line-height:1.2}.ov .ov-nsum2 b{font:600 20px Geist,Inter,sans-serif;color:#14224a}.ov .ov-nsum2 .lb{font-size:12.5px;color:#5b6478;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  /* team & territory */
  /* customer base */
  /* sales contribution: category bars, Partnr vs other */
  /* product mix */
  .ov .ov-sku{display:flex;flex-direction:column}.ov .ov-sku a{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #f3f4f8;text-decoration:none;color:inherit}.ov .ov-sku em{font-style:normal;font-weight:700;color:#8a93a8;font-size:12px}.ov .ov-sku img,.ov .ov-sku .ph{width:34px;height:34px;border-radius:8px;object-fit:contain;background:#f6f7fa;display:grid;place-items:center}.ov .ov-sku .nm{display:flex;flex-direction:column;min-width:0}.ov .ov-sku .nm b{font-size:12.5px;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ov .ov-sku small{font-size:11.5px;color:#6d7794}.ov .ov-sku>a>b{font-size:13px;color:#14224a}
  /* campaigns */
  .ov .ov-k .c5-pace .ov-kvs{color:#8a93a8}.ov .ov-k .c5-pace span:has(> .ov-kvs){margin-left:-4px}.ov .ov-k .c5-pace .ov-kvs::before{content:'· '}
  .ov .ov-cp{display:flex;flex-direction:column}.ov .ov-cpl{display:flex;flex-direction:column;gap:8px}
  /* 20 Nov: campaign rows share the card's full height (the card matches Incentives beside it), with roomier rows */
  .ov .ov-cp .ov-cpl{flex:1;gap:12px;margin-top:4px}.ov .ov-cp .ov-cpl>a{flex:1;justify-content:center;gap:8px;padding:12px 16px}.ov .ov-cp .ov-cpl .sbar{margin:2px 0}
 .ov .ov-cpl a{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border:1px solid #e8ebf1;border-radius:10px;text-decoration:none;color:inherit}.ov .ov-cpl .h{display:flex;justify-content:space-between;gap:8px}.ov .ov-cpl .h b{font-size:13px;color:#14224a}.ov .ov-cpl .f{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12px;color:#6d7794}.ov .ov-cpl .f b{color:#14224a}
  .ov .ov-lb .hm-ais{margin-top:12px}
  .ov .hm-ais{margin-top:14px}
  .ov .ov-th .ov-thl{display:flex;align-items:center;gap:28px;padding:6px 0 4px}.ov .ov-th .ov-lgv{max-width:300px}
  .ov .ov-cb .ov-cbr{grid-template-columns:82px minmax(0,1fr) 40px}.ov .ov-cbr .p{font-size:12px;font-weight:600;color:#14224a;text-align:right}.ov .ov-cbb{margin:16px 0 4px}
  .ov .c5-lg em{font-style:normal;font-size:11.5px;font-weight:600;margin-left:4px}.ov .c5-lg em.pos{color:#0b7a47}.ov .c5-lg em.neg{color:#c0322a}
  .ov .ov-na .ov-go{width:24px;color:#9aa3b8;text-align:right}.ov .ov-na .c5-tr{cursor:pointer}.ov .ov-na .c5-tr:hover td{background:#fffafa}
  .ov .ov-na .c5-t{background:#fff}.ov .ov-cb .c5-lg{justify-content:flex-start;text-transform:none;letter-spacing:0;font-size:12px;margin-top:10px}.ov .ov-cb .c5-lg>span{text-transform:none;letter-spacing:0}.ov .ov-na .c5-muted{display:block;font-size:12px;color:#6d7794;margin-top:2px}
  `);
})();
