/* VP · SEs module, rebuilt (7 Dec 2026, agreed: "2 tabs: Overview with needs attention, and All SEs, then the SE detail page").
   Feature list: VP-41 (all-India execs needing attention), VP-42 (SE health distribution), VP-43 (13-parameter heatmap),
   VP-06 (SE read-only drill reusing the CM's SE tabs, audited), VP-07 (call summaries), VP-25 (customer next steps), VP-03 (drill ends at the SE).
   Overview: KPIs · AI · Needs attention · where SEs need attention (cluster / city / dark store) · team health · not working by duration · health parameters · top and bottom SEs.
   All SEs: the one SE directory (targets, health, customers, CM nudges). SE page (#/vpse/:id): Overview · Today · Beat plan · Visits, calls & orders · Customer book.
   Contact: the VP contacts CMs only (7 Dec user: "keep contact only for CMs", the feature list's 3-role rule); every action on an SE goes to their CM.
   Data: P.vpNat() SEs (North Cluster 1 real, other clusters generated to match), P.vpBook() customers, D.beats / D.interactions / att30 for real SEs.
   Durations, nudges and journeys for generated SEs are built from each SE's own figures so every number agrees with the rest of the VP pages. */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined' || !P.routes || !P.routes.sedir || !P.routes.vpse || !P.vpNat) return;
  const esc = P.esc; const ic = P.ic; const D = P.D; const S = (P.S.vpses = P.S.vpses || {});
  const sum = (xs, f) => xs.reduce((a, x) => a + (f ? (+f(x) || 0) : x), 0);
  const pc = (v) => P.pct(v, 0); const n0 = (v) => P.num(Math.round(v || 0)); const L = (v) => P.inr(v); const first = (n) => String(n || '').split(' ')[0];
  const hs = (s) => { let h = 0; s = String(s); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
  const G = 'linear-gradient(90deg, #9db7ec 0%, #7d9de0 45%, #5b80d0 80%, #3d63b8 100%)';

  /* ---------- design-system building blocks (the ones the other VP pages use) ---------- */
  const strip = (html, acts) => `<section class="vp-ais"><span class="vp-aiic">${ic('sparkle', 15)}</span><div class="vp-aist">${html}</div>${acts ? `<div class="vp-aisa">${acts}</div>` : ''}</section>`;
  const nudgeCm = (cl, txt, label, cls) => `<button type="button" class="btn ${cls || 'sm'}" data-act="modal" data-n="vpNudgeCm" data-cl="${esc(cl)}" data-text="${esc(txt)}">${esc(label)}</button>`;
  const kp = (l, icon, v, foot) => P.kpiCard({ l, icon, v, chip: '', foot }).replace('cc5 c5-kpi s3', 'cc5 c5-kpi ov-k');
  const kpis = (...cards) => `<section class="vp-pulse ov"><div class="vp-k4">${cards.join('')}</div></section>`;
  const kw = (t, tone) => `<span class="ov-kw ${tone === 'crit' ? 'neg' : tone === 'warn' ? 'warn' : tone === 'mu' ? 'mu' : ''}">${t}</span>`; // mu = a neutral fact (grey), not a good reading
  const card = (t, body, right, cls) => `<section class="cc5 vs-c ${cls || ''}"><div class="c5-h"><div class="c5-ht"><h3>${esc(t)}</h3></div>${right ? `<div class="c5-r">${right}</div>` : ''}</div>${body}</section>`;
  const tcard = (title, tb) => `<section class="vp-ps vp-ttl vs-tc">${tb.replace('<div class="tbar">', `<div class="tbar"><span class="tt"><h3 class="vp-tth">${esc(title)}</h3></span>`)}</section>`;
  const row = (...xs) => `<div class="vs-row vs-r${xs.length}">${xs.join('')}</div>`;
  const seg = (k, cur, opts) => `<div class="pseg" role="tablist">${opts.map(([v, l]) => `<button type="button" role="tab" aria-selected="${cur === v}" class="${cur === v ? 'on' : ''}" data-act="vpses" data-k="${k}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;
  const kai = (html, more) => (P.kai ? P.kai(html, more) : '');
  P.A.vpses = (d) => { S[d.k] = d.v; };
  const HC = { healthy: '#17895c', watch: '#e8833a', risk: '#d2564b', new: '#a7adba' };
  const BAND = { healthy: ['Healthy', 'pos'], watch: ['Watch', 'warn'], risk: ['At risk', 'crit'], new: ['New joiner', ''] };
  const bandPill = (b) => P.badge(BAND[b][0], BAND[b][1], true);
  const hShare = (h) => { const t = Math.max(1, h.healthy + h.watch + h.risk + (h.new || 0)); return `<span class="vt-hb" title="${h.healthy} healthy · ${h.watch} watch · ${h.risk} at risk${h.new ? ' · ' + h.new + ' new' : ''}">${['healthy', 'watch', 'risk', 'new'].map((b) => (h[b] ? `<i style="flex:${h[b] / t};background:${P.fill ? P.fill(HC[b]) : HC[b]}"></i>` : '')).join('')}</span>`; };
  const COH = { Yellow: '#e8bf1c', Orange: '#e8833a', Blue: '#2f6fe4', Green: '#2fa36b' };
  const cohTag = (c) => `<span class="vx-coh"><i style="background:${COH[c] || '#a3acc4'}"></i>${esc(c)} cohort</span>`;
  // the 13 locked health parameters (feature list VP-42 / VP-43, final 16 Nov), in the order the data holds them
  const PARAMS = ['Visits', 'Orders', 'Calls', 'Beat plan adherence', 'Partner pay rules', 'AI suggestion adoption', 'Coaching follow-through', 'Attendance and punctuality', 'Visit-note quality', 'Lead response time', 'Conversion rate', 'Customer feedback', 'Training completion'];
  const pBand = (v) => (v >= 72 ? 'healthy' : v >= 52 ? 'watch' : 'risk'); // the same cut-offs as the SE health bands in the data
  const working = (s) => s.duty === 'on' || s.duty === 'brk' || s.duty === 'break';

  /* ---------- one model per SE: status with duration, cohort, phone, nudges, customers, targets ---------- */
  const tgR = (k) => { const g = sum(D.ses || [], (s) => (s.target || {}).gmv || 0); return g ? sum(D.ses || [], (s) => (s.target || {})[k] || 0) / g : 0; };
  let MK = null, MKN = null;
  const model = () => { const N = P.vpNat(); if (MK && MKN === N) return MK; MKN = N;
    const book = P.vpBook ? P.vpBook() : []; const byS = {}; book.forEach((r) => { if (r.seId) (byS[r.seId] = byS[r.seId] || []).push(r); });
    const rP = tgR('partnr'), rN = tgR('newc'), rR = tgR('react');
    MK = N.ses.map((s) => { const real = s.real ? D.seById[s.id] : null; const c = N.cl.find((z) => z.id === s.cl) || {}; const h = hs(s.id);
      const cohort = (real && real.cohort) || (s.band === 'new' ? 'Green' : (s.pace > 1.1 ? ['Blue', 'Blue', 'Yellow'] : s.pace < 0.85 ? ['Orange', 'Orange', 'Yellow'] : ['Yellow', 'Blue', 'Orange', 'Yellow'])[h % (s.pace > 1.1 || s.pace < 0.85 ? 3 : 4)]); /* 8 Dec (N11): leadership sets cohorts from performance, as for North Cluster 1's real SEs (data.js); new joiners are Green. Was a random pick, so every cohort averaged the same pace */
      const phone = (real && real.phone) || `9${String(10000 + (h % 89999)).padStart(5, '0')} ${String(10000 + ((h >> 3) % 89999)).padStart(5, '0')}`;
      // not checked in: consecutive working days (real: from the 30-day register; generated: most are today only)
      let outDays = 0; if (s.duty === 'notin') { if (real && real.att30) { const a = real.att30.slice().reverse(); outDays = 1; for (let i = 1; i < a.length && a[i] === 'A'; i++) outDays++; } else outDays = [1, 1, 1, 2, 2, 3, 4, 6][h % 8]; }
      const idleH = s.idle ? 2 + (h % 4) : 0;
      const band = s.band === 'new' ? 'new' : s.band === 'healthy' ? 'healthy' : s.band === 'watch' ? 'watch' : 'risk';
      const status = s.duty === 'leave' ? ['On leave', 'leave', 0] : s.duty === 'notin' ? [outDays > 1 ? `Not checked in · ${outDays} days` : 'Not checked in today', 'notin', outDays] : s.idle ? [`Idle ${idleH} h`, 'idle', idleH] : (s.duty === 'brk' || s.duty === 'break') ? ['On break', 'brk', 0] : ['Working', 'on', 0];
      const flagged = s.flags.length > 0; const sent = flagged ? 1 + (h % 3) : (h % 6 === 0 ? 1 : 0); const nAct = !sent ? 0 : s.cmActed ? sent : (h % 3 === 0 ? sent - 1 : 0);
      const lastNudge = sent ? (h % 2 ? 'Today' : `${1 + (h % 3)} days ago`) : '';
      const mine = byS[s.id] || []; const k = s.gmv / Math.max(1, c.gmv || 1);
      const main = s.duty === 'notin' ? (outDays > 1 ? `Not checked in · ${outDays} days` : 'Not checked in today') : s.idle ? `Idle ${idleH} h, no visit or call` : s.flags[0] || (band === 'risk' ? 'Low health score' : '');
      const sev = (s.duty === 'notin' ? 3 + outDays : 0) + (s.idle ? 2 + idleH / 2 : 0) + (band === 'risk' ? 3 : band === 'watch' ? 1 : 0) + (s.pace < 0.6 ? 2 : 0) + (flagged && !nAct ? 1.5 : 0) + (s.lapsing >= 2 ? 1 : 0);
      const openDays = flagged || main ? 1 + (h % 5) : 0;
      return { s, c, real, cohort, phone, outDays, idleH, band, status, sent, nAct, lastNudge, cust: mine, custActive: mine.filter((r) => r.life === 'active' || r.life === 'new' || r.life === 'react').length,
        /* 7 Dec audit: a real (NC1) SE shows the same achieved and target figures as on the CM dashboard; a generated SE varies around its cluster's Partnr share and new-customer rate */
        partnr: real ? real.p.mtd.partnr || 0 : (c.partnr || 0) * k * (0.65 + (hs(s.id + 'vp') % 71) / 100), partnrT: real ? real.target.partnr || 0 : s.month * rP, newc: real ? real.p.mtd.newc || 0 : (c.newc || 0) * k * (0.6 + (hs(s.id + 'vn') % 81) / 100), newcT: real ? real.target.newc || 0 : s.month * rN,
        uniqA: real ? real.p.mtd.buyers || 0 : null, uniqT: real ? (P.buyT ? P.buyT(real) : 0) : null, react: (c.react || 0) * k, reactT: s.month * rR, main, sev, openDays,
        score: s.score, params: s.params || [] }; });
    return MK; };
  const scope = () => { const f = P.S.f || {}; const cf = [].concat(f.cluster || []); return model().filter((x) => !cf.length || cf.includes(x.s.cl)); };
  const seHref = (x) => `#/vpse/${encodeURIComponent(x.s.id)}`;

  /* ================= Tab 1 · Overview ================= */
  function overview(X) {
    const lv = ['cluster', 'city', 'store'].includes(S.lv) ? S.lv : 'cluster';
    // 1 · Needs attention (VP-41): all-India list, severity first; shows whether the CM has nudged and the SE acted
    const fl = ['all', 'notin', 'idle', 'risk', 'pace', 'lapse'].includes(S.fl) ? S.fl : 'all'; const ca = ['all', 'none', 'open', 'done'].includes(S.ca) ? S.ca : 'all';
    const need = X.filter((x) => x.main && x.status[1] !== 'leave').filter((x) => fl === 'all' || (fl === 'notin' && x.status[1] === 'notin') || (fl === 'idle' && x.status[1] === 'idle') || (fl === 'risk' && x.band === 'risk') || (fl === 'pace' && x.s.pace < 0.6) || (fl === 'lapse' && x.s.lapsing >= 2))
      .filter((x) => ca === 'all' || (ca === 'none' && !x.sent) || (ca === 'open' && x.sent && x.nAct < x.sent) || (ca === 'done' && x.sent && x.nAct >= x.sent)).sort((a, b) => b.sev - a.sev);
    const cmAct = (x) => (!x.sent ? P.badge('Not nudged', 'crit', true) : x.nAct >= x.sent ? P.badge('Nudged · acted', 'pos', true) : P.badge('Nudged · not acted', 'warn', true));
    const ncols = [
      { k: 'se', l: 'SE', v: (x) => x.s.name, r: (x) => `<b>${esc(x.s.name)}</b><small>${esc(x.s.store)}</small>` },
      { k: 'cm', l: 'CM', v: (x) => x.c.cm, r: (x) => `${esc(x.c.cm)}<small>${esc(x.c.name)}</small>` },
      { k: 'main', l: 'Needs attention', v: (x) => x.sev, r: (x) => `<b>${esc(x.main)}</b><small>Open ${x.openDays === 1 ? 'since today' : `${x.openDays} days`}</small>` },
      { k: 'lm', l: 'Last month', num: 1, v: (x) => x.s.prev || 0, r: (x) => L(x.s.prev || 0) },
      { k: 'today', l: 'Today', num: 1, v: (x) => x.s.orders, r: (x) => `${n0(x.status[1] === 'notin' || x.status[1] === 'leave' ? 0 : 1 + (hs(x.s.id + 't') % 4))} orders<small>${n0(x.status[1] === 'notin' || x.status[1] === 'leave' ? 0 : 2 + (hs(x.s.id + 'v') % 5))} visits</small>` },
      { k: 'ca', l: 'CM action', v: (x) => (x.sent ? (x.nAct >= x.sent ? 2 : 1) : 0), r: (x) => `${cmAct(x)}${x.lastNudge ? `<small>${esc(x.lastNudge)}</small>` : ''}` },
      { k: 'a', l: 'Action', nosort: 1, r: (x) => `<span class="vp-ra">${nudgeCm(x.c.id, `${x.s.name} (${x.s.store}): ${x.main}. Please check in with them today and tell me the plan.`, 'Nudge CM', 'xs')}</span>` },
    ];
    const tools = `${P.ddF('vpses-fl', 'Flag', [['all', 'All'], ['notin', 'Not checked in'], ['idle', 'Idle 2 h+'], ['risk', 'At risk'], ['pace', 'Under 60% of pace'], ['lapse', 'Key customers lapsing']], fl, 'vpsesFl', { on: fl !== 'all' })}${P.ddF('vpses-ca', 'CM action', [['all', 'All'], ['none', 'Not nudged'], ['open', 'Nudged, not acted'], ['done', 'Nudged, acted']], ca, 'vpsesCa', { on: ca !== 'all' })}`;
    const needT = tcard('Needs attention', P.table({ id: 'vpses-need', rows: need, cols: ncols, tools, search: (x) => `${x.s.name} ${x.c.cm} ${x.s.store} ${x.s.city}`, ph: 'Search SE, CM or dark store', sort: { k: 'main', d: -1 }, rowGo: seHref, noCols: true, exportIcon: true, pageSize: 10 }));
    // 2 · where SEs need attention: cluster / city / dark store
    const by = {}; X.forEach((x) => { const k = lv === 'cluster' ? x.s.cl : lv === 'city' ? x.s.cl + '|' + x.s.city : x.s.cl + '|' + x.s.store; const o = (by[k] = by[k] || { id: k, cl: x.s.cl, name: lv === 'cluster' ? x.c.name : lv === 'city' ? x.s.city : x.s.store, sub: lv === 'store' ? `${x.s.city} · ${x.c.cm}` : x.c.cm, xs: [] }); o.xs.push(x); });
    const trows = Object.values(by).map((o) => { const xs = o.xs; const sc = xs.filter((x) => x.score != null);
      return Object.assign(o, { n: xs.length, work: xs.filter((x) => working(x.s)).length, duty: xs.filter((x) => x.status[1] !== 'leave').length, idle: xs.filter((x) => x.status[1] === 'idle').length, out1: xs.filter((x) => x.status[1] === 'notin' && x.outDays <= 1).length, out2: xs.filter((x) => x.outDays >= 2).length, risk: xs.filter((x) => x.band === 'risk').length, hl: sc.length ? sum(sc, (x) => x.score) / sc.length : 0, sent: sum(xs, (x) => x.sent), act: sum(xs, (x) => x.nAct), wait: xs.filter((x) => x.main && !x.sent).length }); });
    const tcols = [
      { k: 'name', l: lv === 'cluster' ? 'Cluster' : lv === 'city' ? 'City' : 'Dark store', v: (o) => o.name, r: (o) => `<b>${esc(o.name)}</b><small>${esc(o.sub)}</small>` },
      { k: 'n', l: 'SEs', num: 1, v: (o) => o.n, r: (o) => n0(o.n) },
      { k: 'work', l: 'Working now', num: 1, v: (o) => o.work / Math.max(1, o.duty), r: (o) => `${n0(o.work)}<small>of ${n0(o.duty)} on duty</small>` },
      { k: 'idle', l: 'Idle 2 h+', num: 1, v: (o) => o.idle, r: (o) => `<span class="${o.idle / o.n > 0.12 ? 'neg' : ''}">${n0(o.idle)}</span>` },
      { k: 'out', l: 'Not checked in', num: 1, v: (o) => o.out1 + o.out2 * 2, r: (o) => `${n0(o.out1 + o.out2)}<small>${o.out2 ? `${n0(o.out2)} for 2+ days` : 'today only'}</small>` },
      { k: 'risk', l: 'At risk', num: 1, v: (o) => o.risk, r: (o) => `<span class="${o.risk / o.n > 0.25 ? 'neg' : ''}">${n0(o.risk)}</span>` },
      { k: 'hl', l: 'Health', num: 1, v: (o) => o.hl, r: (o) => `${n0(o.hl)}<small>average score</small>` },
      { k: 'nud', l: 'CM nudges', num: 1, v: (o) => o.act / Math.max(1, o.sent), r: (o) => `${n0(o.sent)}<small>${n0(o.act)} acted on</small>` },
      { k: 'wait', l: 'Flags waiting', num: 1, tip: 'SEs needing attention with no CM nudge yet', v: (o) => o.wait, r: (o) => `<span class="${o.wait > 3 ? 'neg' : ''}">${n0(o.wait)}</span>` },
    ];
    const terrT = tcard('Where SEs need attention', P.table({ id: 'vpses-terr-' + lv, rows: trows, cols: tcols, tools: seg('lv', lv, [['cluster', 'Clusters'], ['city', 'Cities'], ['store', 'Dark stores']]), search: (o) => `${o.name} ${o.sub}`, ph: `Search ${lv === 'store' ? 'dark stores' : lv === 'city' ? 'cities' : 'clusters'}`, sort: { k: 'wait', d: -1 }, rowAct: { act: 'vpsesTerr', args: (o) => ({ lv, id: o.id, cl: o.cl, name: o.name }) }, noCols: true, exportIcon: true, pageSize: 10 }));
    // 3 · team health (VP-42) and not working by how long
    const H = { healthy: 0, watch: 0, risk: 0, new: 0 }; X.forEach((x) => { H[x.band]++; }); const sc = X.filter((x) => x.score != null); const avg = sc.length ? Math.round(sum(sc, (x) => x.score) / sc.length) : 0;
    const clH = {}; X.forEach((x) => { const o = (clH[x.s.cl] = clH[x.s.cl] || { c: x.c, h: { healthy: 0, watch: 0, risk: 0, new: 0 } }); o.h[x.band]++; });
    const hrows = Object.values(clH).sort((a, b) => b.h.risk / Math.max(1, b.h.healthy + b.h.watch + b.h.risk) - a.h.risk / Math.max(1, a.h.healthy + a.h.watch + a.h.risk));
    const healthC = card('Team health', `<div class="vt-hg"><div class="vt-hd">${P.donut({ size: 168, parts: ['healthy', 'watch', 'risk', 'new'].map((b) => ({ l: BAND[b][0], v: H[b], c: HC[b] })), center: String(avg), sub: 'average score', label: 'SE health', fmt: n0 })}${P.chartKey(['healthy', 'watch', 'risk', 'new'].map((b) => ({ l: `${BAND[b][0]} ${H[b]}`, c: HC[b] })))}</div>
      <div class="vt-fl"><p class="vt-flh">By cluster</p>${hrows.map((o) => `<div class="vx-hr" data-act="go" data-href="#/vpcm/${o.c.id}" role="link" tabindex="0"><span class="vp18-n"><b>${esc(o.c.name)}</b><small class="vp-mu">${esc(o.c.cm)}</small></span>${hShare(o.h)}<b class="num">${n0(o.h.risk)}<small> at risk</small></b></div>`).join('')}</div></div>`,
      kai(`<b>${n0(H.risk)}</b> SEs are at risk; <b>${esc(hrows[0].c.name)}</b> has the largest share, mostly because ${esc(weakParam(X.filter((x) => x.s.cl === hrows[0].c.id)).toLowerCase())} is its weakest health parameter.`, ''));
    const dur = [['Idle 2 to 3 h', (x) => x.status[1] === 'idle' && x.idleH <= 3], ['Idle 4 h+', (x) => x.status[1] === 'idle' && x.idleH >= 4], ['Not checked in today', (x) => x.status[1] === 'notin' && x.outDays <= 1], ['Not in 2 to 3 days', (x) => x.outDays >= 2 && x.outDays <= 3], ['Not in 4+ days', (x) => x.outDays >= 4]].map(([l, f]) => ({ l, v: X.filter(f).length }));
    const durC = card('Not working, by how long', `<div class="vs-ch vs-chc">${P.vbars({ h: 220, fmt: n0, label: 'SEs not working by duration', vl: 'SEs', items: dur.map((d, i) => ({ l: d.l, v: d.v, c: i >= 3 ? '#163a7f' : '#9db7ec' })), key: [{ l: 'Today', c: '#9db7ec' }, { l: '2+ days', c: '#163a7f' }] })}</div>`,
      kai(`<b>${n0(dur[3].v + dur[4].v)}</b> SEs have not checked in for 2 days or more; ${n0(dur[4].v)} of them for 4+ days, which usually means an unrecorded leave or an SE who has stopped working.`, '#/vpteam?tab=ses&st=notin'));
    // 4 · health parameters (VP-43): clusters × the 13 locked parameters, cell = average, tinted by band
    const prow = Object.values(clH).map((o) => { const xs = X.filter((x) => x.s.cl === o.c.id && x.params.length); return { o, v: PARAMS.map((_, i) => (xs.length ? sum(xs, (x) => x.params[i]) / xs.length : null)) }; });
    const nat = PARAMS.map((_, i) => { const xs = X.filter((x) => x.params.length); return xs.length ? sum(xs, (x) => x.params[i]) / xs.length : null; });
    const cell = (v) => (v == null ? '<td class="num vx-miss">Missing</td>' : `<td class="num vx-h ${pBand(v)}">${n0(v)}</td>`);
    const heat = card('Health parameters', `<div class="vs-hmw vx-hmw"><table class="vs-hm vx-hm"><thead><tr><th class="n">Cluster</th>${PARAMS.map((p) => `<th class="num" title="${esc(p)}">${esc(p)}</th>`).join('')}</tr></thead><tbody><tr class="vs-hmi"><td class="n"><b>India</b></td>${nat.map((v) => `<td class="num">${v == null ? 'Missing' : n0(v)}</td>`).join('')}</tr>${prow.map((r) => `<tr><td class="n"><a href="#/vpcm/${r.o.c.id}"><b>${esc(r.o.c.name)}</b></a></td>${r.v.map(cell).join('')}</tr>`).join('')}</tbody></table></div>${P.chartKey([{ l: 'Healthy 72+', c: '#17895c' }, { l: 'Watch 52 to 71', c: '#e8833a' }, { l: 'At risk under 52', c: '#d2564b' }])}`,
      kai(`Across India the weakest parameter is <b>${esc(PARAMS[nat.indexOf(Math.min(...nat))].toLowerCase())}</b> (${n0(Math.min(...nat))}); it pulls health down most in <b>${esc(prow.slice().sort((a, b) => Math.min(...a.v) - Math.min(...b.v))[0].o.c.name)}</b>.`, ''));
    // 5 · top and bottom SEs, each with its reason
    const ranked = X.filter((x) => x.band !== 'new').sort((a, b) => b.s.pace - a.s.pace); const top = ranked.slice(0, 5), bot = ranked.slice(-5).reverse();
    const why = (x, up) => (up ? (x.s.conv > 0.7 ? 'more orders per visit' : x.s.vC / Math.max(1, x.s.vP) > 0.85 ? 'finishes the beat plan' : 'steady repeat orders') : (x.status[1] === 'notin' ? x.main.toLowerCase() : x.s.vC / Math.max(1, x.s.vP) < 0.7 ? 'misses planned visits' : x.s.lapsing >= 2 ? 'key customers lapsing' : 'few orders per visit'));
    const line = (x, r, up) => `<a class="vs-lbr" href="${seHref(x)}"><em class="rk-m ${up && r <= 3 ? 'rk-' + r : ''}">${r}</em><span class="vs-lbn"><b>${esc(x.s.name)}</b><small>${esc(x.c.name)} · ${esc(why(x, up))}</small></span><span class="vs-lbb"><i style="width:${Math.min(100, x.s.pace / 1.3 * 100).toFixed(1)}%"></i><u style="left:${(100 / 1.3).toFixed(1)}%"></u></span><span class="num vs-lbs">${L(x.s.gmv)}</span><b class="num vs-lbv ${x.s.pace < 0.85 ? 'neg' : x.s.pace < 1 ? 'warn' : ''}">${pc(x.s.pace)}</b></a>`;
    const tb = card('Top and bottom SEs', `<div class="vx-tb"><div><p class="vt-flh">Furthest ahead</p>${top.map((x, i) => line(x, i + 1, true)).join('')}</div><div><p class="vt-flh">Furthest behind</p>${bot.map((x, i) => line(x, ranked.length - i, false)).join('')}</div></div>`, '');
    return { need, needT, terrT, durC, healthC, heat, tb };
  }
  const weakParam = (xs) => { const v = PARAMS.map((_, i) => { const ys = xs.filter((x) => x.params.length); return ys.length ? sum(ys, (x) => x.params[i]) / ys.length : 999; }); return PARAMS[v.indexOf(Math.min(...v))]; };
  P.C.vpsesFl = (v) => { S.fl = v; }; P.C.vpsesCa = (v) => { S.ca = v; };
  // a territory row opens All SEs filtered to it
  P.A.vpsesTerr = (d) => { S.all = { cl: d.cl, city: d.lv === 'city' ? d.name : '', store: d.lv === 'store' ? d.name : '' }; P.go('#/vpteam?tab=ses'); };

  /* ================= Tab 2 · All SEs: the one SE directory ================= */
  function allSes(X, R) {
    const q = (R && R.q) || {}; const F = (S.all = S.all || {}); if (q.st) { F.st = q.st; }
    const st = F.st || '', hb = F.hb || '', co = F.co || '';
    const rows = X.filter((x) => (!F.cl || x.s.cl === F.cl) && (!F.city || x.s.city === F.city) && (!F.store || x.s.store === F.store) && (!st || x.status[1] === st || (st === 'work' && x.status[1] !== 'notin' && x.status[1] !== 'leave') || (st === 'idle' && x.status[1] === 'notin')) && (!hb || x.band === hb) && (!co || x.cohort === co) && (!F.ids || F.ids.includes(x.s.id)));
    const vt = (v, t, fm, bad) => `<span class="${bad ? 'neg' : ''}">${fm(v)}</span><small>of ${fm(t)}</small>`; const n1 = (v) => (v < 10 ? (Math.round(v * 10) / 10).toString() : n0(v));
    const cols = [
      { k: 'se', l: 'SE', v: (x) => x.s.name, r: (x) => `<span class="vp-who">${P.av(x.s.name, (x.real && x.real.photo) || null, 'sm')}<span class="vp18-n"><b>${esc(x.s.name)}</b><small class="vp-mu">${esc(x.s.store)}</small></span></span>` },
      { k: 'cm', l: 'CM', v: (x) => x.c.cm, r: (x) => `${esc(x.c.cm)}<small>${esc(x.c.name)}</small>` },
      { k: 'st', l: 'Now', v: (x) => ({ notin: 2, leave: 0 }[x.status[1]] == null ? 1 : { notin: 2, leave: 0 }[x.status[1]]), r: (x) => (x.status[1] === 'notin' ? '<span class="neg">Not checked in</span>' : x.status[1] === 'leave' ? '<span class="vp-mu">On leave</span>' : 'Working') }, // 7 Dec user: only Not checked in, On leave or Working
      { k: 'hl', l: 'Health', v: (x) => (x.score == null ? -1 : x.score), r: (x) => (x.score == null ? `${bandPill('new')}` : `${bandPill(x.band)}<small>${n0(x.score)} of 100</small>`) },
      { k: 'coh', l: 'Cohort', v: (x) => x.cohort, r: (x) => `<span class="vx-coh"><i style="background:${({ Yellow: '#e8bf1c', Orange: '#e8833a', Blue: '#2f6fe4', Green: '#2fa36b' })[x.cohort] || '#c4ccd9'}"></i>${esc(x.cohort)}</span>` },
      { k: 'gmv', l: 'Retail GMV', num: 1, v: (x) => x.s.gmv / Math.max(1, x.s.month), r: (x) => vt(x.s.gmv, x.s.month, L, x.s.pace < 0.85) },
      { k: 'partnr', l: 'Partnr GMV', num: 1, v: (x) => x.partnr / Math.max(1, x.partnrT), r: (x) => vt(x.partnr, x.partnrT, L) },
      { k: 'newc', l: 'New customers', num: 1, v: (x) => x.newc / Math.max(0.1, x.newcT), r: (x) => vt(x.newc, x.newcT, n0) }, // 9 Dec UX review: whole customers, as on Targets
      { k: 'cust', l: 'Customer book', num: 1, v: (x) => x.cust.length, r: (x) => `${n0(x.cust.length)}<small>${n0(x.custActive)} active</small>` },
      { k: 'nud', l: 'CM nudges', num: 1, v: (x) => x.sent, r: (x) => (x.sent ? `${n0(x.sent)}<small>${n0(x.nAct)} acted on</small>` : '<span class="vp-mu">None</span>') },
    ];
    const tools = `${P.ddF('vpses-st', 'Now', [['', 'All'], ['work', 'Working'], ['notin', 'Not checked in'], ['leave', 'On leave']], st, 'vpsesSt', { on: !!st })}${P.ddF('vpses-hb', 'Health', [['', 'All'], ['risk', 'At risk'], ['watch', 'Watch'], ['healthy', 'Healthy'], ['new', 'New joiner']], hb, 'vpsesHb', { on: !!hb })}${P.ddF('vpses-co', 'Cohort', [['', 'All'], ['Yellow', 'Yellow'], ['Orange', 'Orange'], ['Blue', 'Blue'], ['Green', 'Green']], co, 'vpsesCo', { on: !!co })}`;
    const s0 = F.fromTer && F.store ? model().find((x) => x.s.store === F.store) : null;
    const crumb = s0 ? `<nav class="vs-crumbs vx-crumb" aria-label="Territory path"><a href="#" data-act="vs17Root">All India</a><span>›</span><a href="#/vpanalytics?tab=territory&cl=${encodeURIComponent(s0.c.id)}">${esc(s0.c.name)}</a><span>›</span><a href="#/vpanalytics?tab=territory&cl=${encodeURIComponent(s0.c.id)}&dcity=${encodeURIComponent(s0.s.city)}">${esc(s0.s.city)}</a><span>›</span><b>${esc(F.store)}</b></nav>` : '';
    const pv = (P.R && P.R.q && P.R.q.state) || (P.S.vp9 || {}).pv || '';
    if (F.fromTer && F.store && (pv === 'none' || pv === 'empty' || !X.some((x) => x.s.store === F.store))) return `${crumb}<div class="vp-state vs-state"><b>${pv === 'empty' ? `No SEs in ${esc(F.store)} match these filters` : `No SE data yet for ${esc(F.store)}`}</b><span>${pv === 'empty' ? 'Try another status, health or cohort filter.' : 'Its SEs show here once they check in and their first orders sync.'}</span></div>`;
    const chip = !s0 && (F.cl || F.city || F.store || F.ids) ? `<div class="vx-chip"><span>Showing ${esc(F.catL || F.store || F.city || (model().find((x) => x.s.cl === F.cl) || { c: {} }).c.name)}</span><button type="button" class="btn xs" data-act="vpsesClr">Show all</button></div>` : '';
    return `${crumb}${chip}${tcard('All SEs', P.table({ id: 'vpses-all', rows, cols, tools, search: (x) => `${x.s.name} ${x.c.cm} ${x.s.store} ${x.s.city} ${x.s.id}`, ph: 'Search SE, CM, dark store or ID', sort: { k: 'st', d: -1 }, rowGo: seHref, noCols: true, exportIcon: true, pageSize: 25 }))}`;
  }
  P.C.vpsesSt = (v) => { (S.all = S.all || {}).st = v; if (P.R && P.R.q) delete P.R.q.st; }; P.C.vpsesHb = (v) => { (S.all = S.all || {}).hb = v; }; P.C.vpsesCo = (v) => { (S.all = S.all || {}).co = v; };
  P.A.vpsesClr = () => { S.all = {}; };

  /* ================= CM & Team Performance, merged with SEs (7 Dec user: "incorporate the SEs module into CM and Team Performance"; agreed layout) =================
     KPIs · AI · tabs: Overview (needs attention: 3 CM items then the top 10 SEs · where SEs need attention · not working by how long · team health · health parameters · top and bottom SEs)
     · CMs (All CMs, month so far) · SEs (All SEs or Needs attention) · Field activity (live or table). The SEs page and its links land on the SEs tab. */
  const V = () => P.vp18 || {};
  const sesTab = (X, R) => { const q = (R && R.q) || {}; if (q.need) S.sv = 'need'; if (q.st || q.sestore) S.sv = 'all'; const sv = S.sv === 'need' ? 'need' : 'all';
    const sw = `<div class="vx-sw">${seg('sv', sv, [['all', 'All SEs'], ['need', 'Needs attention']])}</div>`;
    return sw + (sv === 'need' ? overview(X).needT : allSes(X, R)); };
  const teamRender = function (R) {
    const q = (R && R.q) || {}; const N = P.vpNat();
    // the territory drill (VP-03) and old SEs links
    if (q.sestore) { const m0 = model().find((x) => x.s.store === q.sestore); S.all = { store: q.sestore, cl: m0 ? m0.s.cl : '', fromTer: 1 }; S.sv = 'all'; setTimeout(() => P.go('#/vpteam?tab=ses'), 0); }
    const OLD = { board: 'cms', attn: 'overview', health: 'overview', capacity: 'overview', terr: 'overview' }; let tab = OLD[q.tab] || q.tab || 'overview'; if (q.st) tab = 'ses'; if (!['overview', 'cms', 'ses', 'field'].includes(tab)) tab = 'overview';
    const X = scope(); const VX = V(); const CX = VX.model ? VX.model(N) : [];
    const duty = X.filter((x) => x.status[1] !== 'leave'); const work = X.filter((x) => working(x.s)); const notW = X.filter((x) => x.status[1] === 'idle' || x.status[1] === 'notin'); const long = X.filter((x) => x.outDays >= 3).length;
    const risk = X.filter((x) => x.band === 'risk'); const rP = X.filter((x) => x.score != null); const onP = CX.filter((x) => P.vpOnPace(x.c.pace)).length; const worstC = CX.slice().sort((a, b) => a.c.pace - b.c.pace)[0];
    const k = kpis(
      kp('CMs on pace', 'users', `${n0(onP)}<small class="ov-kt">/ ${n0(CX.length)}</small>`, [kw(onP * 2 >= CX.length ? 'Most on pace' : 'Most behind', onP * 2 >= CX.length ? '' : 'crit'), `<span class="ov-kchg">${worstC ? `furthest behind: ${esc(worstC.c.name)}` : ''}</span>`]),
      kp('SEs working now', 'usercheck', `${n0(work.length)}<small class="ov-kt">/ ${n0(duty.length)}</small>`, [kw(work.length / Math.max(1, duty.length) >= 0.85 ? 'On the field' : 'Low turnout', work.length / Math.max(1, duty.length) >= 0.85 ? '' : 'crit'), `<span class="ov-kchg">${n0(X.length - duty.length)} on leave</span>`]),
      kp('Not working', 'clock', n0(notW.length), [kw(long ? `${n0(long)} out 3+ days` : 'None out for days', long ? 'crit' : ''), `<span class="ov-kchg">${n0(X.filter((x) => x.status[1] === 'idle').length)} idle 2 h+</span>`]),
      kp('SEs at risk', 'alert', `${n0(risk.length)}<small class="ov-kt">/ ${n0(rP.length)}</small>`, [kw(risk.length / Math.max(1, rP.length) > 0.15 ? 'Above 15%' : 'Under 15%', risk.length / Math.max(1, rP.length) > 0.15 ? 'crit' : ''), `<span class="ov-kchg">health score under 52</span>`]));
    const w = VX.worstOf && CX.length ? VX.worstOf(CX) : null;
    const ai = w ? strip(`<b>${esc(w.c.cm)}</b> (${esc(w.c.name)}) needs you most, mostly because ${esc(VX.whyOf(w))}.`, nudgeCm(w.c.id, `${w.h.risk} of your SEs are at risk and ${w.unf} flagged SEs have not been followed up. What is your plan this week?`, `Nudge ${first(w.c.cm)}`) + `<a class="btn sm" href="#/vpcm/${esc(w.c.id)}">Open ${esc(first(w.c.cm))}</a>`) : '';
    const tabs = P.tabs([{ id: 'overview', l: 'Overview' }, { id: 'cms', l: 'CMs', c: CX.length }, { id: 'ses', l: 'SEs', c: X.length }, { id: 'field', l: 'Field activity' }], tab, (id) => '#/vpteam' + (id === 'overview' ? '' : '?tab=' + id));
    let body = '';
    if (tab === 'overview') { const O = overview(X); const items = VX.cmItems ? VX.cmItems(N).slice(0, 3) : []; const ses10 = O.need.slice(0, 10);
      const cmAct = (x) => (!x.sent ? P.badge('Not nudged', 'crit', true) : x.nAct >= x.sent ? P.badge('Nudged · acted', 'pos', true) : P.badge('Nudged · not acted', 'warn', true));
      const att = `<section class="cc5 vs-c ds-att vx-att2"><div class="c5-h"><div class="c5-ht"><h3>Needs your attention</h3></div><div class="c5-r"><a class="cc-va" href="#/vpteam?tab=ses&need=1">View All</a></div></div>
        ${items.length ? `<p class="vx-sh">CMs</p><div class="list vt-na">${items.map((i) => `<div class="li"><span class="vp-who">${P.av(i.x.c.cm, i.x.c.cm === D.manager.name ? D.manager.photo : null, 'sm')}</span><div class="lm"><div class="lt"><b>${esc(i.x.c.cm)}</b><span class="vp-mu"> · ${esc(i.x.c.name)}</span></div><div class="ls"><b>${esc(i.t)}</b> · ${esc(i.s)}</div></div>${i.a}</div>`).join('')}</div>` : ''}
        <p class="vx-sh">SEs</p><div class="list vt-na">${ses10.map((x) => `<div class="li" data-act="go" data-href="${seHref(x)}" role="link" tabindex="0"><div class="lm"><div class="lt"><b>${esc(x.s.name)}</b><span class="vp-mu"> · ${esc(x.s.store)} · ${esc(x.c.cm)}</span></div><div class="ls"><b>${esc(x.main)}</b> · open ${x.openDays === 1 ? 'since today' : `${x.openDays} days`}</div></div>${cmAct(x)}${nudgeCm(x.c.id, `${x.s.name} (${x.s.store}): ${x.main}. Please check in with them today and tell me the plan.`, 'Nudge CM')}</div>`).join('')}</div></section>`;
      body = `${att}${O.terrT}${row(O.durC, O.healthC)}${O.heat}${O.tb}${VX.rampTable ? VX.rampTable(N) : ''}`; } // new-hire ramp: SEs, so it lives with the team (was under Customers → Reassignment)
    else if (tab === 'cms') body = VX.cmsTab ? VX.cmsTab(N, { noAtt: true }) : '';
    else if (tab === 'ses') body = sesTab(X, R);
    else body = VX.fieldTab ? VX.fieldTab(N) : '';
    return `<div class="vp vp18 vx vt">${tabs}${k}${ai}${body}</div>`;
  };
  const tr = P.routes.vpteam; if (tr) { tr.render = teamRender; tr.filters = ['cluster']; }
  // the old SEs page opens CM & Team → SEs (its tab, filters and the territory drill carry over)
  const rt = P.routes.sedir; rt.crumbs = () => [['CM & Team Performance', '#/vpteam']];
  rt.render = function (R) { const q = (R && R.q) || {}; const qs = [q.st ? `&st=${encodeURIComponent(q.st)}` : '', q.sestore ? `&sestore=${encodeURIComponent(q.sestore)}` : ''].join(''); setTimeout(() => P.go(q.tab === 'all' || q.st || q.sestore ? `#/vpteam?tab=ses${qs}` : '#/vpteam'), 0); return '<div class="vp"></div>'; };
  rt.actions = () => '';
  if (P.navOwner) { P.navOwner.vpse = 'vpteam'; P.navOwner.sedir = 'vpteam'; }

  /* ================= SE detail page (VP-06): the CM's SE tabs, read-only, audited ================= */
  const TABS = [['overview', 'Overview'], ['activity', 'Activity'], ['beat', 'Beat plan'], ['book', 'Customer book']];
  const clock = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`;
  const nowMin = () => D.nowMin || 950;
  // today's stops: real SEs use their AI beat plan; generated SEs get one built from their own customer book
  const stopsOf = (x, off) => {
    if (off) { /* 8 Dec user: other days from the week strip. Past days show what was done; days ahead show the AI's rolling plan; Sunday is the day off */
      const dd = new Date(D.now.getFullYear(), D.now.getMonth(), D.now.getDate() + off); if (dd.getDay() === 0) return [];
      const book = x.cust.slice().sort((a, b) => hs(a.id + 'd' + off) - hs(b.id + 'd' + off)); const nP = Math.max(4, Math.min(9, Math.round(x.s.vP / Math.max(1, P.vpNat().V.el || 9)) + (hs(x.s.id + off) % 3) - 1)); const out = [];
      for (let i = 0; i < Math.min(nP, book.length); i++) { const r = book[i]; const t = 600 + i * 55 + (hs(r.id + off) % 20); const st = off > 0 ? 'planned' : hs(r.id + 's' + off) % 6 ? 'done' : 'missed';
        out.push({ t, who: r.name, prio: r.life === 'atrisk' || r.life === 'lapsed' || r.kam ? 'High' : 'Normal', obj: r.life === 'new' || r.life === 'firstpending' ? 'First order' : r.life === 'atrisk' || r.life === 'lapsed' ? 'Win back' : 'Reorder', why: r.life === 'atrisk' || r.life === 'lapsed' ? `No order in ${r.last || 30} days` : r.life === 'new' || r.life === 'firstpending' ? 'Signed up, no first order yet' : `Usually reorders every ${8 + (hs(r.id) % 10)} days`, status: st, exp: r.aov || 2000, src: 'AI' }); }
      return out; }
    if (x.real && D.beats[x.s.id]) { const mById = {}; (D.mechanics || []).forEach((m) => { mById[m.id] = m; });
      return D.beats[x.s.id].visits.map((v) => ({ t: v.tMin || 600, who: (mById[v.mech] || {}).name || v.mech, prio: v.prio || 'Normal', obj: v.objective || '', why: v.why || '', status: v.status === 'done' ? 'done' : v.status === 'missed' || v.status === 'skipped' ? 'missed' : v.status === 'inprogress' ? 'now' : 'planned', exp: v.expected || 0, src: v.source || 'AI' })).sort((a, b) => a.t - b.t); }
    const book = x.cust.slice().sort((a, b) => hs(a.id + 'd') - hs(b.id + 'd')); const nP = Math.max(4, Math.min(9, Math.round(x.s.vP / Math.max(1, P.vpNat().V.el || 9)))); const out = [];
    for (let i = 0; i < Math.min(nP, book.length); i++) { const r = book[i]; const t = 600 + i * 55 + (hs(r.id) % 20); const off = x.status[1] === 'notin' || x.status[1] === 'leave';
      const st = off ? 'missed' : t < nowMin() - (x.idleH * 60) ? (hs(r.id + 's') % 7 ? 'done' : 'missed') : t < nowMin() - (x.idleH * 60) + 30 ? 'now' : 'planned';
      out.push({ t, who: r.name, prio: r.life === 'atrisk' || r.life === 'lapsed' ? 'High' : r.kam ? 'High' : 'Normal', obj: r.life === 'new' || r.life === 'firstpending' ? 'First order' : r.life === 'atrisk' || r.life === 'lapsed' ? 'Win back' : 'Reorder', why: r.life === 'atrisk' || r.life === 'lapsed' ? `No order in ${r.last || 30} days` : r.life === 'new' || r.life === 'firstpending' ? 'Signed up, no first order yet' : `Usually reorders every ${8 + (hs(r.id) % 10)} days`, status: st, exp: r.aov || 2000, src: 'AI' }); }
    return out; };

  function sePage(R) {
    const x = model().find((m) => m.s.id === R.arg); if (!x) return `<div class="vp">${P.empty ? P.empty('SE not found', 'Open an SE from SEs or Territories.', 'info') : ''}</div>`;
    const s = x.s; const c = x.c; const q0 = ({ today: 'activity', vco: 'activity' })[(R.q || {}).tab] || (R.q || {}).tab; const tab = TABS.some((t) => t[0] === q0) ? q0 : 'overview'; /* 21 Dec user: Today and Visits, calls & orders are one tab, as on the CM side */
    const t = new Date(); const hh = `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
    const gate = s.pace >= 1 ? ['Weekly gate open', 'pos'] : s.pace >= 0.85 ? ['Weekly gate at risk', 'warn'] : ['Weekly gate missed', 'crit'];
    // 7 Dec user: "Build the CM, SE, customer detail pages, taking reference from the CM dashboard": the CM's SE banner (sp2-h), tags under the name, four detail tiles; the VP's action is Nudge CM
    const gTone = gate[1] === 'pos' ? 'ok' : gate[1] === 'warn' ? 'warn' : 'bad';
    const bTone = { healthy: 'ok', watch: 'warn', risk: 'bad', new: '' }[x.band];
    const tags = `<span class="tm14-coh" style="color:#344054;background:#f2f4f7"><i style="background:${COH[x.cohort] || '#a3acc4'}"></i>${esc(x.cohort)} cohort</span><span class="t3-gate ${gTone}">${esc(gate[0].replace('Weekly gate ', 'Weekly gate · '))}</span><span class="t3-gate ${bTone}">${esc(BAND[x.band][0])}</span>`;
    const tiles = [['POC ID', esc(s.id)], ['Dark store', esc(s.store)], ['CM', `<a class="t3-lk" href="#/vpcm/${esc(s.cl)}">${esc(c.cm)}</a>`], ['Customers', n0(x.cust.length)]];
    const head = `<section class="card sp2-h sp-card vx-h2"><div class="sp2-top">${P.av(s.name, (x.real && x.real.photo) || null, 'lg')}
        <div class="sp2-id"><div class="nm"><h2 data-name>${esc(s.name)}</h2></div><div class="meta"><span>${ic('pin', 13)} ${esc(s.store)} · <a class="t3-lk" href="#/vpanalytics?tab=territory&cl=${encodeURIComponent(s.cl)}&dcity=${encodeURIComponent(s.city)}">${esc(s.city)}</a> · <a class="t3-lk" href="#/vpanalytics?tab=territory&cl=${encodeURIComponent(s.cl)}">${esc(c.name)}</a></span><span class="vx-stx ${x.status[1]}">${esc(x.status[0])}</span></div><div class="t3-gates">${tags}</div></div>
        <div class="sp2-acts" data-stop="1">${nudgeCm(c.id, `${s.name} (${s.store}): ${x.main || 'please review this SE'}. What is the plan?`, 'Nudge CM')}</div></div>
        <div class="sp2-tiles">${tiles.map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div></section>`;
    const tabs = P.tabs(TABS.map(([id, l]) => ({ id, l, c: id === 'book' ? x.cust.length : '' })), tab, (id) => `#/vpse/${encodeURIComponent(s.id)}` + (id === 'overview' ? '' : '?tab=' + id));
    const body = { overview: seOverview, activity: (y) => seToday(y) + seVco(y), beat: seBeat, book: seBook }[tab](x);
    return `<div class="vp vx vx2"><div class="t3v t3-tab-${tab}"><div class="sp2">${head}${tabs}<div class="sp2-body t3b">${body}</div></div></div><p class="vx-audit">${ic('eye', 13)}Viewed by ${esc((P.vpPerson || {}).name || 'the VP')} today ${hh}. Every view of an SE is logged.</p></div>`;
  }
  // 7 Dec user: the Overview follows the CM's SE profile: AI strip · Health score gauge | Targets gauge + the four targets · Top brands | Category mix · Attendance (tiles + month calendar) · what the CM did
  const BRANDS = ['Hero', 'Brembo', 'Spark Minda', 'Generic', 'Champion', 'Bosch', 'Castrol', 'Lumax'];
  const CATS = ['Electricals', 'Lubricants', 'Transmission', 'Brake parts', 'Engine parts', 'Cables & accessories', 'Filters', 'Body parts'];
  const paceWord = (p) => (p >= 0.995 && p <= 1.005 ? 'On pace' : p > 1 ? `${pc(p - 1)} ahead of pace` : `${pc(1 - p)} behind pace`);
  const tTone = (p) => (p >= 0.995 ? 'g' : p >= 0.85 ? 'w' : 'r');
  function mixRows(title, rows) {
    const top = Math.max(...rows.map((r) => r.v), 0.01);
    return `<section class="card t3-c t3-mix sp-card"><div class="t3-h"><h3>${esc(title)}</h3><span class="t3-meta"></span></div>${rows.map((r) => `<div class="t3-mr"><span class="l">${esc(r.l)}</span><span class="b"><i style="width:${(r.v / top * 100).toFixed(1)}%"></i></span><span class="v num ds-num">${pc(r.v)}</span></div>`).join('')}</section>`;
  }
  function seMix(x) {
    const s = x.s; const pS = Math.max(0.04, Math.min(0.32, x.partnr / Math.max(1, s.gmv)));
    const bw = BRANDS.map((l, i) => ({ l, w: 4 + (hs(s.id + 'b' + i) % 14) })); const bt = sum(bw, (r) => r.w);
    const brands = [{ l: 'Partnr', v: pS }].concat(bw.map((r) => ({ l: r.l, v: (1 - pS) * r.w / bt }))).sort((a, b) => b.v - a.v).slice(0, 6);
    const cw = CATS.map((l, i) => ({ l, w: 5 + (hs(s.id + 'c' + i) % 16) })); const ct = sum(cw, (r) => r.w);
    const cats = cw.map((r) => ({ l: r.l, v: r.w / ct })).sort((a, b) => b.v - a.v).slice(0, 6);
    return `<div class="t3-r2">${mixRows('Top brands', brands)}${mixRows('Category mix', cats)}</div>`;
  }
  function seAtt(x) {
    const s = x.s; const now = D.now; const today = now.getDate(); const y = now.getFullYear(), mo = now.getMonth();
    const off = x.status[1] === 'notin' || x.status[1] === 'leave';
    const a30 = (x.real && x.real.att30) || null;
    const st = (d) => { const dt = new Date(y, mo, d); if (dt.getDay() === 0) return 'off'; const ago = today - d;
      if (ago === 0) return off ? (x.status[1] === 'leave' ? 'leave' : 'absent') : 'in';
      if (a30 && ago < a30.length) { const v = a30[a30.length - 1 - ago]; return v === 'WO' ? 'off' : v === 'A' ? 'absent' : v === 'L' ? 'late' : 'in'; }
      if (x.outDays > 1 && ago < x.outDays) return 'absent';
      return hs(s.id + 'a' + d) % 23 === 0 ? 'absent' : hs(s.id + 'v' + d) % 19 === 0 ? 'leave' : hs(s.id + 'l' + d) % 6 === 0 ? 'late' : 'in'; };
    const tm = (d, k) => clock(k === 'late' ? 640 + (hs(s.id + 't' + d) % 50) : 565 + (hs(s.id + 't' + d) % 40));
    const days = []; for (let d = 1; d <= today; d++) days.push({ d, k: st(d) }); const fair = (d, k) => (d < today && (k === 'in' || k === 'late') ? hs(s.id + 'fw' + d) % 100 < Math.max(30, Math.min(95, s.pace * 75)) : null); /* sample until daily figures arrive */
    const n = (k) => days.filter((r) => r.k === k).length; const work = days.filter((r) => r.k !== 'off').length;
    const tiles = [['Working days', work], ['On time', n('in')], ['Late', n('late')], ['Leave', n('leave')], ['Weekly off', n('off')], ['Absent / unconfirmed', n('absent')], ['Fair workdays', `${days.filter((r) => fair(r.d, r.k) === true).length}<small> / ${days.filter((r) => fair(r.d, r.k) !== null).length}</small>`]];
    const LBL = { in: '', late: 'Late', absent: 'Absent', leave: 'On leave', off: 'Weekly off' };
    const first0 = new Date(y, mo, 1).getDay(); const dim = new Date(y, mo + 1, 0).getDate(); const cells = [];
    for (let i = 0; i < first0; i++) cells.push(`<div class="sp3-c out"><span class="dn"><b class="ds-num">${new Date(y, mo, i - first0 + 1).getDate()}</b></span></div>`);
    for (let d = 1; d <= dim; d++) { if (d > today) { cells.push(`<div class="sp3-c fut"><span class="dn"><b class="ds-num">${d}</b></span></div>`); continue; }
      const k = st(d); const ev = k === 'off' ? '<span class="ev off">Weekly off</span>' : k === 'in' ? `<span class="ev"><i></i><em class="num">${tm(d, k)}</em></span>` : k === 'late' ? `<span class="ev"><i></i>Late<em class="num">${tm(d, k)}</em></span>` : `<span class="ev"><i></i>${LBL[k]}</span>`;
      cells.push(`<div class="sp3-c ${k} ${d === today ? 'today' : ''}" title="${new Date(y, mo, d).toDateString()} · ${k === 'in' ? 'On time' : LBL[k]}"><span class="dn"><b class="ds-num">${d}</b>${d === today ? '<span class="tdy">Today</span>' : P.fairTag(fair(d, k))}</span>${ev}</div>`); }
    while (cells.length % 7) cells.push(`<div class="sp3-c out"><span class="dn"><b class="ds-num">${cells.length - first0 - dim + 1}</b></span></div>`);
    const mName = now.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    return `<section class="card vx-attc"><div class="ds-sh"><div><h3>Attendance</h3></div><span class="sp"></span></div>
      <div class="sp2-as t3-as">${tiles.map(([l, v]) => `<div class="sp-tile"><span>${l}</span><b class="ds-num">${v}</b></div>`).join('')}</div>
      <div class="sp3-cal"><div class="sp3-mh"><span class="sp3-mt"><b>${esc(mName)}</b></span><span class="sp3-key"><span class="in"><i></i>On time</span><span class="late"><i></i>Late</span><span class="absent"><i></i>Absent / not checked in</span><span class="leave"><i></i>On leave</span><span class="off"><i></i>Weekly off</span>${P.fairKey()}</span></div>
      <div class="sp3-g">${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d) => `<span class="hd">${d}</span>`).join('')}${cells.join('')}</div></div></section>`;
  }
  // targets: overall completion gauge, then one card per target (value / target · bar with the expected line · pace in words); shared with the CM profile
  function tgtCard(T) { const R = T.rows; const e = T.e;
    const ach = R.length ? sum(R, (r) => Math.min(1, r.a / Math.max(0.01, r.t))) / R.length : 0; const pace = R.length ? sum(R, (r) => r.p) / R.length : 0;
    const W = (v) => (Math.max(0, Math.min(1, v)) * 100).toFixed(1) + '%';
    const f = (r) => (v) => (r.money ? L(v) : n0(v));
    const cards = R.map((r) => `<div class="t3-tc" title="${esc(r.l)}: ${f(r)(r.a)} of ${f(r)(r.t)} · expected by now ${f(r)(r.t * e)}"><span class="l">${esc(r.l)}</span><div class="v"><b class="num ds-num">${f(r)(r.a)}</b><small>/ ${f(r)(r.t)}</small></div><div class="t3-tb"><i class="${tTone(r.p)}" style="width:${W(r.a / Math.max(0.01, r.t))}"></i><u style="left:${W(e)}"></u></div><span class="s ${tTone(r.p)}">${paceWord(r.p)}</span></div>`).join('');
    void cards; return P.tgt18({ of: 'of the target for this month', ach, pace, exp: e, rows: R.map((r) => ({ l: r.l, a: f(r)(r.a), t: f(r)(r.t), r: r.a / Math.max(0.01, r.t), p: r.p })) });
    return `<section class="card t3-c t3-tg t3-tg2 sp-card"><div class="t3-h"><h3>Targets</h3></div>
      <div class="t3-to t3-to2">${P.gauge(ach, pc(ach), '', null, null)}<div class="t3-tov"><span class="m">of the target for this month</span><span class="s ${tTone(pace)}">${paceWord(pace)}</span></div></div>
      <div class="t3-tcs">${cards}</div></section>`; }
  P.vpTgtCard = tgtCard;
  function seOverview(x) {
    const s = x.s; const T = P.vpSeTargets ? P.vpSeTargets(x) : { e: 0.3, rows: [] }; const R = T.rows; const e = T.e;
    const worst = R.slice().sort((a, b) => a.p - b.p)[0] || { l: 'Retail GMV', p: s.pace };
    const verdict = worst.p >= 1 ? ['On track', 'ok'] : worst.p >= 0.85 ? ['Slightly behind', 'warn'] : ['Not on track', 'bad'];
    const why = x.outDays > 1 ? `${esc(first(s.name))} has been out for ${x.outDays} working days` : x.status[1] === 'idle' ? `no activity for ${x.idleH} hours today` : s.vC / Math.max(1, s.vP) < 0.75 ? `only ${pc(s.vC / Math.max(1, s.vP))} of planned visits are done` : x.custActive < x.cust.length * 0.6 ? `only ${n0(x.custActive)} of ${n0(x.cust.length)} customers are active` : `orders per visit are ${(s.conv || 0).toFixed(2)}, below the 0.6 the target needs`;
    // one AI line: the weakest target and the field reason behind it; when every target is on pace it says so
    const line = worst.p >= 1 ? `All four targets are on pace; ${esc(worst.l)} has the least headroom at ${pc(worst.p)}.` : `${esc(worst.l)} is at ${pc(worst.p)} of pace, because ${why}.`;
    const ai = `<section class="t3-ai ds-ai-strip"><span class="t3-aii">${ic('sparkle', 16)}</span><div class="t3-aib"><span class="t3-v ${verdict[1]}">${verdict[0]}</span><p>${line}</p></div>
      ${worst.p < 1 ? `<div class="t3-aia">${nudgeCm(x.c.id, `${s.name}: ${worst.l} is at ${pc(worst.p)} of pace. What is the plan?`, 'Nudge CM', 'sm primary')}</div>` : ''}</section>`;
    // health score: the CM's gauge; the 13 parameters open in a pop-up
    const tone = x.band === 'healthy' ? 'g' : x.band === 'watch' ? 'w' : x.band === 'risk' ? 'r' : '';
    const iMin = x.params.length ? x.params.indexOf(Math.min(...x.params)) : -1; const iMax = x.params.length ? x.params.indexOf(Math.max(...x.params)) : -1;
    const hsC = `<section class="cc5 t3-hs3 sp-card" ${x.params.length ? `role="button" tabindex="0" data-act="modal" data-n="vpSeHs" data-se="${esc(s.id)}" aria-label="Health score ${n0(x.score)} of 100: see the 13 parameters"` : ''}>
      <div class="t3-h"><h3>Health score</h3></div>
      ${x.score == null ? `<div class="vx-hnew"><b>New joiner</b><span>Scored after the first 30 days</span></div>` : P.gauge(x.score / 100, n0(x.score), '/ 100', null, null)}
      <div class="t3-gs"><span class="t3-hw ${tone}"><i></i>${esc(BAND[x.band][0])}</span></div>
      ${false ? `<div class="t3-sr"><span class="ok">Strongest: ${esc(PARAMS[iMax].toLowerCase())}</span><span class="rk">Weakest: ${esc(PARAMS[iMin].toLowerCase())}</span></div>` : ''}
      ${x.params.length ? `<div class="vx-low"><span class="vx-lowh">Lowest parameters</span>${x.params.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v).slice(0, 3).map((r) => `<div class="vt-fr"><span class="vt-frn"><b>${esc(PARAMS[r.i])}</b></span><span class="vt-frb"><i class="${r.v < 55 ? 'r' : ''}" style="width:${Math.max(2, r.v)}%"></i></span><b class="num vx-pv ${pBand(r.v)}">${n0(r.v)}</b></div>`).join('')}<span class="vx-lowm">All 13 parameters</span></div>` : ''}</section>`;
    const tgC = tgtCard(T);
    // the CM's actions on this SE (VP-only: what the CM did about it)
    const acts = []; for (let i = 0; i < x.sent; i++) acts.push({ when: i === 0 ? x.lastNudge : `${2 + i} days ago`, what: i === 0 && x.main ? `Nudge: ${x.main}` : ['Nudge: finish the planned visits', 'Nudge: call your lapsing customers', 'Coaching note: pitch the Partnr oil first'][i % 3], done: i < x.nAct });
    const cmC = card(`${first(x.c.cm)}'s actions on ${first(s.name)}`, acts.length ? `<div class="list vt-na">${acts.map((a) => `<div class="li"><div class="lm"><div class="lt"><b>${esc(a.what)}</b></div><div class="ls">${esc(a.when || 'This week')}</div></div>${P.badge(a.done ? 'Acted on' : 'Not acted on', a.done ? 'pos' : 'warn', true)}</div>`).join('')}</div>` : `<p class="vp-mu">${esc(x.c.cm)} has not nudged ${esc(first(s.name))} this month.</p>`, nudgeCm(x.c.id, `${s.name} (${s.store}): what is the plan?`, 'Nudge CM'));
    return `${ai}<div class="t3-r1 t3-r1b">${hsC}${tgC}</div>${seMix(x)}${seAtt(x)}${cmC}`;
  }
  // the 13 health parameters, in a pop-up from the gauge
  P.modals.vpSeHs = (m) => { const x = model().find((y) => y.s.id === m.se); if (!x) return { title: 'Health score', body: '' };
    const rows = x.params.map((v, i) => ({ p: PARAMS[i], v })).sort((a, b) => a.v - b.v);
    return { title: `${esc(x.s.name)} · health score ${n0(x.score)}`, sub: 'The 13 parameters, lowest first', wide: true,
      body: `<div class="vx-prm">${rows.map((r) => `<div class="vt-fr"><span class="vt-frn"><b>${esc(r.p)}</b></span><span class="vt-frb"><i class="${r.v < 55 ? 'r' : ''}" style="width:${Math.max(2, r.v)}%"></i></span><b class="num vx-pv ${pBand(r.v)}">${n0(r.v)}</b></div>`).join('')}</div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Close</button>` }; };
  function seToday(x) {
    const s = x.s; const st = stopsOf(x); const off = x.status[1] === 'notin' || x.status[1] === 'leave';
    const ci = off ? null : (x.real && x.real.att && x.real.att.time) || clock(570 + (hs(s.id + 'ci') % 45));
    const ev = []; if (ci) ev.push({ t: ci, k: 'in', h: 'Checked in', s: `${esc(s.store)} dark store` });
    st.forEach((v) => { if (v.status === 'planned') return; ev.push({ t: clock(v.t), k: v.status, h: `${v.status === 'done' ? 'Visited' : v.status === 'now' ? 'At' : 'Missed'} ${esc(v.who)}`, s: `${esc(v.obj)}${v.status === 'done' ? ` · order ${L(v.exp * 0.8)}` : ''}` }); });
    if (x.status[1] === 'idle') ev.push({ t: clock(nowMin() - x.idleH * 60), k: 'idle', h: `No activity for ${x.idleH} hours`, s: 'No visit, call or order since then' });
    const done = st.filter((v) => v.status === 'done').length;
    const k = kpis(
      kp('Status now', 'clock', esc(x.status[0]), [kw(off ? 'Not on the field' : x.status[1] === 'idle' ? 'Idle' : 'On the field', off || x.status[1] === 'idle' ? 'crit' : ''), `<span class="ov-kchg">${ci ? `checked in ${ci}` : 'no check-in today'}</span>`]),
      kp('Visits today', 'route', `${n0(done)}<small class="ov-kt">/ ${n0(st.length)}</small>`, [kw(done >= st.length * 0.6 ? 'On plan' : 'Behind plan', done >= st.length * 0.6 ? '' : 'warn'), `<span class="ov-kchg">${n0(st.filter((v) => v.status === 'missed').length)} missed</span>`]),
      kp('Orders today', 'cart', n0(off ? 0 : done), [kw(off ? 'None yet' : 'From visits', off ? 'crit' : ''), `<span class="ov-kchg">${L(off ? 0 : sum(st.filter((v) => v.status === 'done'), (v) => v.exp * 0.8))}</span>`]),
      kp('Drive-bys', 'pin', pc(s.driveby), [kw(s.driveby > 0.2 ? 'High' : 'Normal', s.driveby > 0.2 ? 'warn' : ''), '<span class="ov-kchg">of visits this month</span>']));
    const tl = ev.length ? `<div class="vx-tl">${ev.sort((a, b) => a.t.localeCompare(b.t)).map((e) => `<div class="vx-tli ${e.k}"><span class="num">${esc(e.t)}</span><i></i><div><b>${e.h}</b><small>${e.s}</small></div></div>`).join('')}</div>` : `<p class="vp-mu">${esc(first(s.name))} has not checked in today${x.outDays > 1 ? `, and has been out for ${x.outDays} working days` : ''}. Leave is not recorded in Darwinbox.</p>`;
    const next = st.find((v) => v.status === 'planned' || v.status === 'now');
    const day = P.seDay ? P.seDay(s.id, { name: first(s.name), ci, idleH: x.status[1] === 'idle' ? x.idleH : 0, off }) : ''; /* 9 Dec user: time on visits, calls, breaks */
    return `${k}${day}${row(card("Today's journey", tl, ''), card('Where now', `<div class="vx-where"><b>${off ? 'No location today' : x.status[1] === 'idle' ? `Last seen near ${esc(s.store)}, ${x.idleH} h ago` : `Near ${esc((next || {}).who || s.store)}`}</b><small>${off ? 'The app has not been opened today.' : 'GPS from the SE app, updated every 5 minutes.'}</small>${next ? `<p class="vt-flh">Next stop</p><div class="vx-nx"><b>${esc(next.who)}</b><small>${clock(next.t)} · ${esc(next.obj)} · ${esc(next.why)}</small></div>` : ''}</div>`, ''))}`;
  }
  function seBeat(x) {
    const s = x.s; const sk = 'se-' + s.id; const off = P.vtOff ? P.vtOff(sk) : 0; const st = stopsOf(x, off); const pr = st.filter((v) => v.prio === 'High'); const pd = off < 0 ? st.filter((v) => v.status === 'done' && hs(v.who + 'o' + off) % 3 !== 0) : []; /* sample: two in three visits done end in an order */
    const k = kpis(
      kp(off === 0 ? 'Visits planned today' : off < 0 ? 'Visits planned that day' : 'Visits planned', 'route', n0(st.length), [kw(`${n0(pr.length)} priority`, ''), `<span class="ov-kchg">${off > 0 ? 'not started' : `${n0(st.filter((v) => v.status === 'done').length)} done${off === 0 ? ' so far' : ''}`}</span>`]),
      off < 0 ? ((dn, pl) => kp('Plan followed', 'activity', pc(dn / Math.max(1, pl)), [kw(`${n0(dn)} of ${n0(pl)} visits done`, dn / Math.max(1, pl) >= 0.8 ? '' : 'warn'), '<span class="ov-kchg">that day</span>']))(st.filter((v) => v.status === 'done').length, st.length) /* 8 Dec UX re-review: a past day shows that day's figure */
        : kp('Plan followed', 'activity', pc(x.params[3] != null ? x.params[3] / 100 : s.vC / Math.max(1, s.vP)), [kw(s.vC / Math.max(1, s.vP) >= 0.8 ? 'Mostly followed' : 'Often skipped', s.vC / Math.max(1, s.vP) >= 0.8 ? '' : 'warn'), '<span class="ov-kchg">this month</span>']),
      /* 8 Dec UX fix (user "all"): a past day shows what happened (orders and sales from the visits done), not what was expected */
      off < 0 ? kp('Orders from visits', 'cart', n0(pd.length), [kw(`${pc(pd.length / Math.max(1, st.filter((v) => v.status === 'done').length))} of visits done ordered`, ''), '']) : kp(off === 0 ? 'Expected from today' : 'Expected from the day', 'rupee', L(sum(st, (v) => v.exp)), [kw('If every stop orders', ''), '']),
      ...(off < 0 ? [kp('Sales from visits', 'rupee', L(sum(pd, (v) => v.exp * (0.7 + (hs(v.who + 'a' + off) % 60) / 100))), [kw(`${n0(st.filter((v) => v.status === 'missed').length)} visits missed`, st.some((v) => v.status === 'missed') ? 'warn' : ''), ''])] : []),
      off < 0 ? '' : kp('Plan changes by AI', 'sparkle', n0(2 + (hs(s.id + 'ch') % 3)), [kw('This week', ''), '<span class="ov-kchg">no CM approval needed</span>']));
    const cols = [
      { k: 't', l: 'Time', v: (v) => v.t, r: (v) => clock(v.t) },
      { k: 'who', l: 'Customer', v: (v) => v.who, r: (v) => `<b>${esc(v.who)}</b><small>${esc(v.obj)}</small>` },
      { k: 'why', l: 'Why the AI planned it', v: (v) => v.why, r: (v) => esc(v.why) },
      { k: 'prio', l: 'Priority', v: (v) => (v.prio === 'High' ? 1 : 0), r: (v) => (v.prio === 'High' ? P.badge('Priority', 'warn', true) : P.badge('Normal', '', true)) },
      { k: 'st', l: 'Status', v: (v) => v.status, r: (v) => P.badge({ done: 'Done', missed: 'Missed', now: 'In progress', planned: 'Planned' }[v.status], { done: 'pos', missed: 'crit', now: 'info', planned: '' }[v.status], true) },
    ];
    const strip = P.vtStrip ? P.vtStrip(sk, (o) => (new Date(D.now.getFullYear(), D.now.getMonth(), D.now.getDate() + o).getDay() === 0 ? 0 : 1)) : '';
    const dayL = off === 0 ? "Today's beat" : off < 0 ? 'Beat done' : 'Beat planned by the AI';
    const tbl0 = P.table({ id: 'vpses-beat', rows: st, cols, sort: { k: 't', d: 1 }, noCols: true, pageSize: 25, empty: 'Sunday is the day off: no beat planned.' });
    const tbl = tcard(dayL, tbl0.replace('<div class="tscroll"', `${strip}<div class="tscroll"`));
    const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(D.now.getTime() + (i + 1) * 864e5); return { l: d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' }), v: d.getDay() === 0 ? 0 : st.length - 1 + (hs(s.id + 'w' + i) % 3) }; }); // 7 Dec audit: Sunday is the day off (was the 7th day, a Tuesday)
    const wk = card('Next 7 days', `<div class="vs-ch vs-chc">${P.vbars({ h: 180, fmt: n0, label: 'Visits planned per day', vl: 'Visits', items: days.map((d) => ({ l: d.l, v: d.v, c: '#9db7ec' })) })}</div>`, '');
    const ch = [`Moved ${1 + (hs(s.id) % 2)} visits to tomorrow: the customers are shut on ${['Monday', 'Tuesday', 'Thursday'][hs(s.id) % 3]}`, `Added a priority visit to ${esc((pr[0] || st[0] || { who: 'a lapsing customer' }).who)}: reorder is overdue`, 'Dropped a visit: the customer ordered on the app yesterday'];
    const chC = card('What the AI changed this week', `<div class="list vt-na">${ch.slice(0, 2 + (hs(s.id + 'ch') % 2)).map((t2, i) => `<div class="li"><div class="lm"><div class="lt"><b>${t2}</b></div><div class="ls">${i === 0 ? 'Today' : `${i + 1} days ago`} · applied automatically</div></div></div>`).join('')}</div><p class="vx-note">Focus day: none set by ${esc(first(x.c.cm))} this week.</p>`, '');
    return `${k}${tbl}${row(wk, chC)}`;
  }
  P.C.vxSecV = (v) => { (P.S.vxSec = P.S.vxSec || {}).v = v; }; P.C.vxSecC = (v) => { (P.S.vxSec = P.S.vxSec || {}).c = v; };
  function seVco(x) {
    const s = x.s; const organic = 0.2 + (hs(s.id + 'org') % 40) / 100; const st = stopsOf(x);
    let ix = (D.interactions || []).filter((i) => i.se === s.id).map((i) => ({ day: +i.day || 0, t: i.time || '', type: i.type === 'call' ? 'Call' : 'Visit', who: ((D.mechanics || []).find((m) => m.id === i.mech) || {}).name || i.mech, out: i.outcome || '', ord: i.order ? (i.order.v || i.order.value || 0) : 0, sum: i.review || '' }));
    if (!ix.length) ix = x.cust.slice(0, 14).map((r, i) => ({ day: i < 4 ? 0 : i < 8 ? 1 : Math.ceil(i / 3), t: clock(600 + (i % 4) * 70), type: hs(r.id + 'c') % 3 ? 'Visit' : 'Call', who: r.name, out: hs(r.id + 'o') % 3 ? 'Ordered' : 'Will order later', ord: hs(r.id + 'o') % 3 ? r.aov || 1800 : 0, sum: '' }));
    const dl = (d) => (d === 0 ? 'Today' : d === 1 ? 'Yesterday' : `${d} days ago`);
    const k = kpis(
      kp('Visits done', 'route', `${n0(s.vC)}<small class="ov-kt">/ ${n0(s.vP)}</small>`, [kw(`${pc(s.vC / Math.max(1, s.vP))} of planned`, s.vC / Math.max(1, s.vP) < 0.75 ? 'warn' : ''), '<span class="ov-kchg">this month</span>']),
      kp('Calls', 'phone', n0(s.calls || 0), [kw('This month', ''), '']),
      kp('Orders per visit', 'activity', (s.conv || 0).toFixed(2), [kw(s.conv >= 0.6 ? 'Good' : 'Low', s.conv >= 0.6 ? '' : 'warn'), '']),
      kp('Orders', 'cart', n0(s.orders), [kw(`${pc(organic)} self-ordered`, organic > 0.5 ? 'warn' : ''), '<span class="ov-kchg">customer ordered in the app</span>']));
    const cols = [
      { k: 'd', l: 'When', v: (i) => i.day * 1440 - (+i.t.slice(0, 2) * 60 + +i.t.slice(3)), r: (i) => `${dl(i.day)}<small>${esc(i.t)}</small>` },
      { k: 'who', l: 'Customer', v: (i) => i.who, r: (i) => `<b>${esc(i.who)}</b>` },
      { k: 'out', l: 'Outcome', v: (i) => i.out, r: (i) => esc(i.out || 'No outcome logged') },
      { k: 'ord', l: 'Order', num: 1, v: (i) => i.ord, r: (i) => (i.ord ? L(i.ord) : '<span class="vp-mu">None</span>') },
    ];
    /* 21 Dec user: visits and calls apart, each with its own period */
    const SP = (P.S.vxSec = P.S.vxSec || {}); const PO = [['today', 'Today', 0], ['yday', 'Yesterday', 1], ['l7', 'Last 7 days', 6], ['mtd', 'This month', 31]];
    const list = (ty, title, sec) => { const p = SP[sec] || 'l7'; const rs = ix.filter((i) => i.type === ty && (p === 'today' ? i.day === 0 : p === 'yday' ? i.day === 1 : i.day <= PO.find((o) => o[0] === p)[2]));
      return tcard(title, P.table({ id: 'vpses-ix' + sec, rows: rs, cols, sort: { k: 'd', d: 1 }, search: (i) => i.who, ph: 'Search customer', noCols: true, exportIcon: true, pageSize: 10, tools: P.ddF('vxsec' + sec, 'Period', PO.map(([a, b]) => [a, b]), p, sec === 'v' ? 'vxSecV' : 'vxSecC', { on: p !== 'l7' }), empty: { t: `No ${title.toLowerCase()} in this period`, s: 'Try a longer period.' } })); };
    const how = card('How the orders came in', `<div class="vs-dn">${P.donut({ size: 148, parts: [{ l: 'Placed by the SE', v: 1 - organic, c: '#3d63b8' }, { l: 'Self-ordered in the app', v: organic, c: '#9db7ec' }], center: pc(1 - organic), sub: 'SE-placed', label: 'Orders by source', fmt: pc })}${P.chartKey([{ l: 'Placed by the SE', c: '#3d63b8' }, { l: 'Self-ordered in the app', c: '#9db7ec' }])}</div>`, kai(organic > 0.5 ? `Most of ${esc(first(s.name))}'s orders come in without a visit; the book orders on its own, so visits should go to customers who have gone quiet.` : `${esc(first(s.name))} places most orders in person, so missed visits cost sales directly.`, ''));
    const calls = card('Call summaries', `<div class="list vt-na">${ix.filter((i) => i.type === 'Call').slice(0, 4).map((i) => `<div class="li"><div class="lm"><div class="lt"><b>${esc(i.who)}</b></div><div class="ls">${dl(i.day)} · ${esc(i.out || 'No outcome')} · AI summary: ${esc(i.sum || (i.ord ? 'Customer agreed to reorder engine oil and filters.' : 'Customer has stock for a week; asked to call back Friday.'))}</div></div></div>`).join('') || '<p class="vp-mu">No calls in this period.</p>'}</div><p class="vx-note">Visit recordings show once the client confirms VP access (consent pending).</p>`, '');
    return `${k}${row(how, calls)}${list('Visit', 'Visits', 'v')}${list('Call', 'Calls', 'c')}`;
  }
  function seBook(x) {
    const s = x.s; const B = x.cust; const LIFE = { active: ['Active', 'pos'], new: ['New', 'info'], react: ['Reactivated', 'pos'], firstpending: ['No first order', ''], atrisk: ['At risk', 'warn'], lapsed: ['Lapsed', 'crit'] };
    const cnt = (k) => B.filter((r) => r.life === k).length; const next = (r) => (r.life === 'atrisk' || r.life === 'lapsed' ? 'Win-back visit' : r.life === 'firstpending' || r.life === 'new' ? 'First-order follow-up' : 'Reorder check');
    const due = (r) => hs(r.id + 'nx') % 6 - 2; // days: negative = overdue
    const k = kpis(
      kp('Customers', 'contact', n0(B.length), [kw(`${n0(cnt('active') + cnt('new') + cnt('react'))} active`, ''), `<span class="ov-kchg">${n0(B.filter((r) => r.kam).length)} key accounts</span>`]),
      kp('At risk or lapsed', 'alert', n0(cnt('atrisk') + cnt('lapsed')), [kw(`${L(sum(B.filter((r) => r.life === 'atrisk'), (r) => r.gmv))} a month at stake`, cnt('atrisk') > 3 ? 'warn' : ''), '']),
      kp('New and reactivated', 'userplus', n0(cnt('new') + cnt('react')), [kw('This month', ''), `<span class="ov-kchg">${n0(cnt('firstpending'))} waiting on a first order</span>`]),
      kp('Next steps overdue', 'clock', n0(B.filter((r) => due(r) < 0).length), [kw(B.filter((r) => due(r) < 0).length > 5 ? 'Behind on follow-ups' : 'Mostly on time', B.filter((r) => due(r) < 0).length > 5 ? 'warn' : ''), '<span class="ov-kchg">SE to customer</span>']));
    const cols = [
      { k: 'name', l: 'Customer', v: (r) => r.name, r: (r) => `<b>${esc(r.name)}</b><small>${esc(r.store)}${r.kam ? ' · Key account' : ''}</small>` },
      { k: 'life', l: 'Lifecycle', v: (r) => r.life, r: (r) => P.badge((LIFE[r.life] || [r.life, ''])[0], (LIFE[r.life] || ['', ''])[1], true) },
      { k: 'last', l: 'Last order', num: 1, v: (r) => (r.last == null ? 999 : r.last), r: (r) => (r.last == null ? '<span class="vp-mu">None yet</span>' : r.last === 0 ? 'Today' : `${r.last} days ago`) },
      { k: 'gmv', l: 'GMV · 30 days', num: 1, v: (r) => r.gmv || 0, r: (r) => (r.gmv ? L(r.gmv) : '<span class="vp-mu">None</span>') },
      { k: 'nx', l: 'Next step', v: (r) => due(r), r: (r) => `${esc(next(r))}<small class="${due(r) < 0 ? 'neg' : ''}">${due(r) < 0 ? `${-due(r)} days overdue` : due(r) === 0 ? 'Due today' : `In ${due(r)} days`}</small>` },
    ];
    return `${k}${tcard(`${first(s.name)}'s customers`, P.table({ id: 'vpses-book', rows: B, cols, sort: { k: 'gmv', d: -1 }, search: (r) => `${r.name} ${r.store}`, ph: 'Search customer', rowGo: (r) => `#/vpmechanic/${encodeURIComponent(r.id)}`, noCols: true, exportIcon: true, pageSize: 10 }))}`;
  }
  const vr = P.routes.vpse; vr.render = sePage; vr.actions = () => '';
  vr.crumbs = (R) => { const x = model().find((m) => m.s.id === R.arg); return x ? [['CM & Team Performance', '#/vpteam?tab=ses'], [x.s.name]] : [['CM & Team Performance', '#/vpteam?tab=ses']]; };
  // old links: CM & Team → All SEs and the VP-03 drill keep working
  P.vpSes = { model, allSes, need: (X) => overview(X).need, needT: (X) => overview(X).needT }; // 7 Dec (v871): the rebuilt CM & Team page (mod-vpteam.js) uses these

  P.css && P.css(`
  .vx .vs-c{margin-top:16px}.vx .vs-row .vs-c{margin-top:0}.vx > .vp-ais{margin:16px 0}
  .vx-hr{display:grid;grid-template-columns:minmax(120px,1fr) minmax(0,1.3fr) 86px;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid #eef0f4;cursor:pointer}.vx-hr:last-child{border-bottom:0}.vx-hr:hover b{color:#2f5fc4}.vx-hr > b.num{text-align:right;font:600 13.5px Geist,Inter,sans-serif;color:#14224a}.vx-hr > b.num small{font:400 12px Inter,sans-serif;color:#687083}
  .vx-hmw{max-width:100%}.vx-hm th{font-size:11px!important;white-space:normal!important;min-width:72px;line-height:1.25}.vx-hm td.vx-h{font-weight:600}.vx-hm td.vx-h.healthy{color:#17713f}.vx-hm td.vx-h.watch{color:#a35a00}.vx-hm td.vx-h.risk{color:#b42318}.vx-hm td.vx-h::before{content:'';display:inline-block;width:6px;height:6px;border-radius:50%;margin-right:6px;vertical-align:middle;background:currentColor}.vx-hm td.vx-miss{color:#a3acc4;font-weight:400}
  .vx-tb{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:32px}@media (max-width:1100px){.vx-tb{grid-template-columns:1fr}}
  .vx-tb .vs-lbr{grid-template-columns:28px minmax(0,1.4fr) minmax(0,1fr) 80px 52px!important}.vx-tb .vs-lbr:last-child{border-bottom:0}.vx-tb .vs-lbb i{background:${G}!important}
  .vx > .vx-crumb{margin:16px 0 0}.vx .vp18-tc td{white-space:normal}.vx .vp18-tc td small{white-space:nowrap}.vx .vp18-tc .vp18-n small{white-space:normal}.vx-sw{margin:16px 0 0}.vx-sh{margin:4px 0 4px;font:600 14px Inter,sans-serif;color:#14224a}.vx-att2 .vx-sh + .list{margin-bottom:12px}.vx-att2 .li[data-act]{cursor:pointer}.vx-att2 .li .badge{flex:none}
  .vx-chip{display:flex;align-items:center;gap:12px;margin:16px 0 0;font:500 13px Inter,sans-serif;color:#14224a}
  body .app .main .vx .vx-hd:not(#a):not(#b){display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:space-between!important;gap:24px;margin-top:4px;text-align:left!important}.vx-hdl > .av{flex:none}.vx-hdl{display:flex;align-items:center;gap:16px;min-width:0}.vx-hdl .av{width:56px;height:56px;font-size:18px}
  .vx-hdt h2{margin:0;font:500 18px/1.3 Inter,sans-serif;color:#14224a}.vx-hdm{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 8px}.vx-hdp{margin:0;font:400 13px Inter,sans-serif;color:#687083}.vx-hdp a{color:#163a7f;text-decoration:none}.vx-hdp a:hover{color:#2f5fc4}
  .vx-hda{display:flex;gap:8px;flex:none}.vx-coh{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 8px;border:1px solid #e4e7ec;border-radius:6px;font:500 12px Inter,sans-serif;color:#344054}.vx-coh i{width:8px;height:8px;border-radius:50%}
  .vx-st{font:500 12.5px Inter,sans-serif;color:#17713f}.vx-st.notin,.vx-st.idle{color:#b42318}.vx-st.leave{color:#687083}
  .vx > nav.tabs{margin-top:0}.vx > .vp-pulse{margin-top:16px}
  .vx-prm .vt-fr{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) 36px}.vx-pv.risk{color:#b42318}.vx-pv.watch{color:#a35a00}
  .vx-tg{display:flex;flex-direction:column}.vx-tgr{display:grid;grid-template-columns:110px minmax(0,1fr) 150px;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #eef0f4}.vx-tgr:last-child{border-bottom:0}.vx-tgl{font:500 13.5px Inter,sans-serif;color:#14224a}.vx-tgr .num{text-align:right;font:600 13.5px Geist,Inter,sans-serif;color:#14224a}.vx-tgr .num em{font-style:normal;font-weight:500;color:#8a93a8}.vx-tgr .num .neg{color:#b42318}
  body .app .main .vx-tgr .prog:not(#a):not(#b){overflow:visible;height:8px}body .app .main .vx-tgr .prog > b:not(#a):not(#b){display:block!important;top:-4px;bottom:-4px;width:2px;background:#8a96b3;opacity:1}
  .vx-att{display:grid;grid-template-columns:repeat(30,minmax(0,1fr));gap:3px;margin-bottom:4px}.vx-att i{display:block;height:28px;border-radius:4px}
  .vx-tl{display:flex;flex-direction:column}.vx-tli{display:grid;grid-template-columns:48px 14px minmax(0,1fr);gap:10px;align-items:start;padding:8px 0}.vx-tli > .num{font:600 13px Geist,Inter,sans-serif;color:#14224a}.vx-tli > i{width:10px;height:10px;border-radius:50%;margin-top:4px;background:#3d63b8}.vx-tli.missed > i,.vx-tli.idle > i{background:#d2564b}.vx-tli.done > i{background:#17895c}.vx-tli.in > i{background:#163a7f}
  .vx-tli b{display:block;font:600 13.5px Inter,sans-serif;color:#14224a}.vx-tli small{font:400 12.5px Inter,sans-serif;color:#687083}
  .vx-where{display:flex;flex-direction:column;gap:6px}.vx-where > b{font:600 14px Inter,sans-serif;color:#14224a}.vx-where > small{font:400 12.5px Inter,sans-serif;color:#687083;margin-bottom:12px}.vx-nx{padding:12px 14px;border:1px solid #e8ebf1;border-radius:8px}.vx-nx b{display:block;font:600 13.5px Inter,sans-serif;color:#14224a}.vx-nx small{font:400 12.5px Inter,sans-serif;color:#687083}
  .vx-note{margin:12px 0 0;font:400 12.5px Inter,sans-serif;color:#687083}
  .vx .ov-kw.mu,body .app .main .vp .ov-k .ov-kw.mu:not(#a):not(#b):not(#c){color:#687083!important}.vx .vt-hg{grid-template-columns:1fr;gap:16px}.vx .vt-hd{flex-direction:row;justify-content:center;gap:24px}.vx .vt-hd .dsc-key{flex-direction:column;align-items:flex-start}.vx .vp18-n{display:flex;flex-direction:column;gap:2px;min-width:0}.vx .vp18-n b{font:600 13.5px Inter,sans-serif;color:#14224a}.vx .vp18-n small{font:400 12px Inter,sans-serif}
  .vx .vs-tc td{white-space:normal}.vx .vs-tc td small{white-space:nowrap}#vpses-all td:first-child,.vx .vs-tc table td:first-child{max-width:200px}.vx .vs-tc td:first-child .vp18-n{min-width:0;overflow:hidden}.vx .vs-tc td:first-child small{overflow:hidden;text-overflow:ellipsis;display:block}
  body .app .main #tbl-vpses-all table.t th,body .app .main #tbl-vpses-all table.t td,body .app .main #tbl-vq-cms table.t th,body .app .main #tbl-vq-cms table.t td,body .app .main #tbl-vq-new table.t th,body .app .main #tbl-vq-new table.t td{white-space:nowrap;padding-left:16px;padding-right:16px} /* 7 Dec user: more column space, no wrapping */
  .vx-audit{display:flex;align-items:center;gap:6px;margin:16px 0 0;font:400 12px Inter,sans-serif;color:#8a93a8}.vx-audit svg{width:13px;height:13px}

  /* 7 Dec: SE profile in the CM's layout (sp2-h banner, t3 rows, attendance calendar) */
  .vx2 .sp2 > nav.tabs{margin-top:24px}.vx2 .sp2-body > .t3-ai{margin-top:24px}.vx2 .vx-attc,.vx2 .sp2-body > .vs-c{margin-top:24px}
  .vx-stx{font:500 12.5px Inter,sans-serif;color:#17713f}.vx-stx.notin,.vx-stx.idle{color:#b42318}.vx-stx.leave{color:#687083}
  .vx2 .sp2-acts .btn{white-space:nowrap}
  .vx-hnew{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;height:150px}.vx-hnew b{font:600 20px Inter,sans-serif;color:#14224a}.vx-hnew span{font:400 13px Inter,sans-serif;color:#687083}
  .vx2 .t3-hs3[data-act]{cursor:pointer}
  .app.r-vpse .hero2-t h1,.app.r-vpse .hero2 > .fbar-main{display:none!important} /* 7 Dec: the banner carries the name, like the CM's SE profile */
  .vx-low{display:flex;flex-direction:column;align-self:stretch;margin-top:16px;padding-top:16px;border-top:1px solid #eef0f4}.vx-lowh{font:500 12.5px Inter,sans-serif;color:#687083;margin-bottom:4px}.vx-low .vt-fr{grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) 32px;padding:8px 0;border-bottom:1px solid #eef0f4}.vx-low .vt-fr:last-of-type{border-bottom:0}.vx-lowm{margin-top:8px;font:500 13px Inter,sans-serif;color:#2f5fc4}
  `);
})();
