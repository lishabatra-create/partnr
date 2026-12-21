/* VP Sales dashboard (23 Nov 2026 brief) · Phase 1: role switch, national data layer, Command Centre.
   Lives in its own file so the CM dashboard is untouched: the sidebar profile menu switches between CM and VP views,
   which swaps the navigation (P.NAV) and the home page. Other VP modules arrive in later phases.
   Data: NC1 is Amit Joshi's real CM data (D.ses, D.mechanics, D.alerts). The other 6 clusters are sample data scaled
   from NC1 with fixed factors, so national totals always equal the sum of the 7 clusters. */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc; if (!P || !P.route) return;
  const ic = (n, s = 14) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px" `);
  const S = (P.S.vp = P.S.vp || {});

  /* ================= role (CM / VP), remembered in this browser ================= */
  const RKEY = 'pmd.role';
  let role = 'cm'; try { role = localStorage.getItem(RKEY) === 'vp' ? 'vp' : 'cm'; } catch (e) { /* storage blocked */ }
  P.role = () => role;
  const VP = { name: (D.manager.vp && D.manager.vp.name) || 'Meera Kapoor', title: 'VP of Sales', scope: 'All India' };
  P.vpPerson = VP;

  /* ================= national data: 7 clusters, one CM each ================= */
  // [cluster id, CM name, size vs NC1, pace (sales ÷ expected by now), growth vs same days last month, cities, dark stores, SEs]
  // 8 Dec: SEs capped at 50 per CM (user); size scaled with the new SE counts (old size × new ÷ old SEs) so sales per SE stay as before
  const CL = [
    ['NC1', 'Amit Joshi', 1, null, null, null, null, null],
    ['NC2', 'Vikram Sethi', 1.03, 0.97, 0.06, 6, 15, 48],
    ['WST', 'Snehal Kulkarni', 1.04, 1.06, 0.11, 9, 26, 50],
    ['STH1', 'Arjun Nair', 0.98, 0.84, -0.04, 8, 21, 48],
    ['STH2', 'Karthik Subramanian', 1.05, 1.01, 0.03, 6, 17, 50],
    ['EST', 'Ravi Teja Reddy', 1.02, 0.78, -0.09, 7, 17, 49],
    ['CEN', 'Hetal Shah', 0.97, 1.12, 0.14, 5, 17, 46],
  ];
  const CLN = { NC1: 'North Cluster 1', NC2: 'North Cluster 2', WST: 'Maharashtra', STH1: 'Bangalore & Kerala', STH2: 'Chennai', EST: 'Hyderabad', CEN: 'Ahmedabad' };
  const clName = (id) => CLN[id] || (D.clusters.find((x) => x.id === id) || {}).name || id;
  const sum = (xs, f) => xs.reduce((a, x) => a + (f(x) || 0), 0);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // Rows for all 7 clusters from one set of NC1 SEs (NC1 is real; the others scale from the full NC1 base)
  const mkRows = (ses, mechs, alerts, full) => {
    const el = Math.max(1, D.elapsedDays || 1), md = D.monthDays || 25;
    const m = (s) => s.p.mtd, pm = (s) => s.p.pmtd; const bf = P.tgtBuf ? P.tgtBuf() : 1;
    const base = { partnr: sum(ses, (s) => m(s).partnr || 0), gmv: sum(ses, (s) => m(s).gmv), exp: sum(ses, (s) => m(s).tgt) / bf, month: sum(ses, (s) => s.target.gmv) / bf, /* 7 Dec audit: SE targets carry the 15% buffer (client, 13 Nov); the cluster target divides it out, as on the CM dashboard */ prev: sum(ses, (s) => pm(s).gmv),
      orders: sum(ses, (s) => m(s).orders), buyers: sum(ses, (s) => m(s).buyers), newc: sum(ses, (s) => m(s).newc), react: sum(ses, (s) => m(s).react),
      vP: sum(ses, (s) => m(s).visitsP), vC: sum(ses, (s) => m(s).visitsC), calls: sum(ses, (s) => m(s).calls) };
    const duty = ses.filter((s) => s.att && !['leave', 'off'].includes(s.att.status)); const inN = duty.filter((s) => ['in', 'late'].includes(s.att.status)).length;
    const band = { green: 0, yellow: 0, red: 0, new: 0 }; ses.forEach((s) => { band[s.band in band ? s.band : 'new']++; });
    const atR = mechs.filter((x) => x.life === 'atrisk'); const riskNC1 = sum(atR, (x) => (x.gmv90 || 0) / 3);
    const critNC1 = alerts.filter((a) => a.sev === 'critical' && a.status === 'New').length;
    base.risk = riskNC1; base.atr = atR.length; base.lm = sum(ses, (s) => (s.p.lm && s.p.lm.gmv) || 0);
    const pk = perK(); base.pg = sum(ses, (s) => P.pv(s, 'gmv', pk.cur)); base.pp = sum(ses, (s) => P.pv(s, 'gmv', pk.cmp)); base.ppt = sum(ses, (s) => P.pv(s, 'partnr', pk.cur));
    const fb = full || base; // scale the sample clusters from the whole of NC1, even when NC1 itself is narrowed
    const rows = CL.map(([id, cm, k, pace, g, nc, nst, nse]) => {
      const real = id === 'NC1';
      const exp = (real ? base.exp : fb.exp) * k, month = (real ? base.month : fb.month) * k;
      const gmv = real ? base.gmv : exp * pace;
      const prev = real ? base.prev : gmv / (1 + g);
      const p = gmv / Math.max(1, exp);
      const n = real ? ses.length : nse;
      let h;
      if (real) h = band; else { const nw = Math.round(n * 0.08), ms = n - nw; const gr = Math.round(ms * clamp(0.08 + (p - 0.85) * 0.9, 0.04, 0.6)); const rd = Math.round(ms * clamp(0.32 - (p - 0.8) * 0.9, 0.04, 0.5)); h = { green: gr, red: rd, yellow: ms - gr - rd, new: nw }; }
      const proj = gmv / el * md;
      return {
        partnr: real ? base.partnr : gmv * ({ NC2: 0.152, WST: 0.193, STH1: 0.138, STH2: 0.181, EST: 0.127, CEN: 0.212 }[id] || 0.17),
        id, cm, name: clName(id), real, cities: real ? (full ? P.uniq(ses.map((s) => s.city)).length : D.cities.length) : nc, stores: real ? (full ? P.uniq(ses.map((s) => s.store)).length : D.stores.length) : nst, ses: n,
        gmv, prev, exp, month, pace: p, growth: prev ? gmv / prev - 1 : null, ach: gmv / Math.max(1, month), expShare: el / md,
        proj, projPct: proj / Math.max(1, month), short: Math.max(0, month - proj), gap: gmv - exp,
        orders: real ? base.orders : Math.round(gmv * fb.orders / Math.max(1, fb.gmv) * ({ NC2: 1.03, WST: 0.96, STH1: 1.04, STH2: 0.98, EST: 1.02, CEN: 0.95 }[id] || 1)), buyers: real ? base.buyers : Math.round(fb.buyers * k * clamp(p, 0.7, 1.2)),
        newc: real ? base.newc : Math.round(fb.newc * k * p), react: real ? base.react : Math.round(fb.react * k * clamp(p * 0.95, 0.6, 1.3)),
        health: h, checkIn: real ? inN / Math.max(1, duty.length) : clamp(0.82 + (p - 0.8) * 0.4, 0.78, 0.97),
        visitComp: real ? base.vC / Math.max(1, base.vP) : clamp(0.7 + (p - 0.8) * 0.5, 0.62, 0.95),
        risk: real ? riskNC1 : fb.risk * k * clamp(1.6 - p * 0.6, 0.85, 1.25), atrisk: real ? atR.length : Math.round(fb.atr * k * clamp(1.6 - p * 0.6, 0.85, 1.25)), crit: real ? critNC1 : Math.max(1, Math.round(k * (1.2 - p) * 14)),
      };
    });
    // Selected period (Today … MTD): sales figures follow it; target, pace and projection stay month-based
    rows.forEach((r) => { if (r.real) { r.pg = base.pg; r.pp = base.pp; r.ppt = base.ppt; } else { r.pg = r.gmv * fb.pg / Math.max(1, fb.gmv); r.pp = r.prev * fb.pp / Math.max(1, fb.prev); r.ppt = r.partnr * fb.pg / Math.max(1, fb.gmv); } r.pgr = r.pp ? r.pg / r.pp - 1 : null; r.lm = r.real ? base.lm : r.prev * fb.lm / Math.max(1, fb.prev); });
    return { rows, el, md, base };
  };
  const perK = () => { const p = P.per(); return { cur: p.cur, cmp: p.cur === 'today' ? 'ydt' : p.cmp, cmpL: p.cur === 'today' ? 'vs same time yesterday' : p.cmpL, label: p.label }; };
  // Page filters (cluster · city · dark store) apply on the Command Centre; the cluster filter also applies on CM & Team Performance
  P.vpData = (opt) => {
    const rn = (P.R && P.R.name) || ''; const onCC = !(opt && opt.all) && /^vp/.test(rn) && !['vpcm', 'vpinsight', 'vpscreens'].includes(rn); const f = (onCC && P.S.f) || {}; const fc = f.cluster || [], fci = f.city || [], fst = f.store || []; // 25 Nov: page filters apply on every VP list page (a CM profile or a detail page keeps its own scope)
    const full = mkRows(D.ses, D.mechanics, D.alerts);
    let rows = full.rows; const { el, md } = full;
    if (fci.length || fst.length) {
      const inG = (x) => (!fci.length || fci.includes(x.city)) && (!fst.length || fst.includes(x.store));
      const nb = mkRows(D.ses.filter(inG), D.mechanics.filter(inG), D.alerts.filter(inG), full.base);
      rows = nb.rows.filter((r) => r.real); // cities and dark stores in the data all sit in NC1
    }
    if (fc.length) rows = rows.filter((r) => fc.includes(r.id));
    const T = { partnr: sum(rows, (r) => r.partnr), gmv: sum(rows, (r) => r.gmv), prev: sum(rows, (r) => r.prev), exp: sum(rows, (r) => r.exp), month: sum(rows, (r) => r.month), proj: sum(rows, (r) => r.proj), risk: sum(rows, (r) => r.risk), atrisk: sum(rows, (r) => r.atrisk), ses: sum(rows, (r) => r.ses), stores: sum(rows, (r) => r.stores), cities: sum(rows, (r) => r.cities), crit: sum(rows, (r) => r.crit), buyers: sum(rows, (r) => r.buyers), pg: sum(rows, (r) => r.pg), pp: sum(rows, (r) => r.pp), ppt: sum(rows, (r) => r.ppt), lm: sum(rows, (r) => r.lm) };
    T.pgr = T.pp ? T.pg / T.pp - 1 : null; T.per = perK();
    T.pace = T.gmv / Math.max(1, T.exp); T.growth = T.gmv / Math.max(1, T.prev) - 1; T.ach = T.gmv / Math.max(1, T.month); T.projPct = T.proj / Math.max(1, T.month); T.short = Math.max(0, T.month - T.proj); T.expShare = el / md;
    T.health = ['green', 'yellow', 'red', 'new'].reduce((a, k) => (a[k] = sum(rows, (r) => r.health[k]), a), {});
    return { rows, T, el, md, fci, fst, filtered: rows.length < 7 || !!(fci.length || fst.length) };
  };

  /* ================= shared pieces ================= */
  // same status chip and thresholds as Sales Analytics / My Team ("On track?")
  P.vpOnPace = (p) => p >= 0.995; // 7 Dec (VP insights): one rule for "on pace" everywhere: month sales ÷ the cluster target expected by today, rounding to 100% or more
  const otS = (p) => (p >= 0.995 ? ['On track', 'ok'] : p >= 0.9 ? ['Slightly behind', 'high'] : ['Behind', 'crit']);
  const ot = (r) => { const [l, c] = otS(r.pace); const gap = c === 'ok' && r.gap < 0 ? '' : Math.abs(r.gap) >= 1 ? `${P.inr(Math.abs(r.gap))} ${r.gap >= 0 ? 'ahead' : 'behind'}` : ''; return `<span class="vp-ot" title="${Math.abs((r.pace - 1) * 100).toFixed(1)}% ${r.pace >= 1 ? 'ahead of' : 'behind'} where sales should be by today"><span class="tmx-pri ${c}">${l}</span>${gap ? `<small>${gap}</small>` : ''}</span>`; };
  const hbar = (h) => { const t = Math.max(1, h.green + h.yellow + h.red); return `<span class="vp-hb" title="${h.green} healthy · ${h.yellow} watch · ${h.red} at risk${h.new ? ' · ' + h.new + ' new joiners' : ''}"><i class="g" style="flex:${h.green / t}"></i><i class="y" style="flex:${h.yellow / t}"></i><i class="r" style="flex:${h.red / t}"></i></span>`; };
  const achBar = (r) => `<div class="tm-ach vp-ach2" title="${P.pct(r.ach)} of the month target · marker = where it should be by today (${P.pct(r.expShare)})"><div class="tm-bar"><i style="width:${Math.max(0, Math.min(100, r.ach * 100)).toFixed(1)}%"></i><u style="left:${Math.min(100, r.expShare * 100).toFixed(1)}%"></u></div><span class="v num ${r.pace < 0.9 ? 'neg' : ''}">${P.pct(r.ach)}</span></div>`;
  const cmAv = (name, cls) => P.av(name, name === D.manager.name ? D.manager.photo : null, cls || 'sm');
  const proj = (r) => `<span class="num ${r.projPct < 0.9 ? 'neg' : r.projPct >= 1 ? 'pos' : ''}">${P.pct(r.projPct)}</span>`;
  const rowById = (id) => P.vpData({ all: true }).rows.find((r) => r.id === id);

  /* ================= decisions waiting on the VP (sample) ================= */
  const Q = (S.queue = S.queue || [
    { id: 'VQ-1', k: 'Campaign request', cl: 'STH1', t: 'Monsoon brake-pad push', d: 'Arjun Nair asks for ₹2.4 L to run a 3-week brake-pad offer in Bangalore and Kochi.', age: '2 h', act: 'approve' },
    { id: 'VQ-2', k: 'Target change', cl: 'EST', t: 'Cut November target by 8%', d: 'Ravi Teja Reddy cites 2 dark stores closed for repairs since 4 Nov.', age: '5 h', act: 'review' },
    { id: 'VQ-3', k: 'Incentive scheme', cl: 'WST', t: 'Partnr oil slab bonus', d: 'Snehal Kulkarni proposes a ₹1.8 L slab bonus on Partnr oil for 50 SEs.', age: '1 d', act: 'approve' },
    { id: 'VQ-4', k: 'Escalation', cl: 'EST', t: '6 SEs with no visits for 2 days', d: 'Raised by Ravi Teja Reddy; staffing gap in Secunderabad and Kukatpally.', age: '3 h', act: 'explain' },
    { id: 'VQ-5', k: 'Critical issue', cl: 'STH1', t: 'Cancellations doubled in 7 days', d: 'Order cancellations in Bangalore are 2.1× last week, mostly on stock-outs.', age: '6 h', act: 'explain' },
    { id: 'VQ-6', k: 'Payout dispute', cl: 'STH2', t: '3 SEs dispute October payout', d: 'Escalated by Karthik Subramanian after the CM review; ₹38,400 in question.', age: '1 d', act: 'review' },
    { id: 'VQ-9', k: 'Escalation', cl: 'WST', t: 'KAM order of ₹1.2 L flagged', d: 'Snehal Kulkarni asks whether a single ₹1.2 L key-account order counts towards the SE target.', age: '2 d', act: 'explain' }, // 8 Dec (N12): the same open escalations as the Action Centre
  ]);
  S.reqs = S.reqs || []; // explanation requests sent to CMs (feeds the Action Centre in a later phase)
  const KT = { 'Campaign request': 'info', 'Target change': 'warn', 'Incentive scheme': 'info', Escalation: 'crit', 'Critical issue': 'crit', 'Payout dispute': 'warn' };

  /* ================= VP navigation ================= */
  // 24 Nov order: Command Centre → Analytics → CM & Team → Campaigns → Targets → Action Centre → Reports → Comms → Settings
  const VP_NAV = [
    // 3 Dec user: the VP keeps the CM modules (products, beat plans, nudges, communications), plus a daily briefing, an all-India SE list and reassignment
    ['Overview', [['vpcommand', 'Command Centre', 'home'], ['nbrief', 'Daily briefing', 'sun']]],
    ['Business', [['vpanalytics', 'Sales & Business Analytics', 'chart'], ['vpteam', 'CM & Team Performance', 'usercheck'], ['vpcustomers', 'Customers', 'wrench'], ['vpproducts', 'Products & Brands', 'box'], ['vporders', 'Orders', 'receipt']]],
    ['Field', [['vpbeat', 'Beat plans', 'route'], ['vpvisits', 'Visits & calls', 'phone'], ['vpnudges', 'Nudges', 'send']]], // 7 Dec user: Visits & calls, as on the CM dashboard // 4 Dec user: Reassignment is a tab of Customers
    ['Growth', [['vpcampaigns', 'Campaigns', 'megaphone'], ['vptargets', 'Targets & Allocation', 'target'], ['vpincentives', 'Incentives & Payouts', 'wallet']]], // 8 Dec user: split in two, as on the CM dashboard
    ['Operations', [['vpactions', 'Action Centre', 'zap', () => Q.filter((x) => !x.done).length], ['vpreports', 'Reports & MIS', 'list']]], // 21 Dec user: Communications removed
    ['Administration', [['admin', 'Settings', 'settings']]],
  ];
  const CM_NAV = P.NAV;
  const applyRole = () => { P.NAV = role === 'vp' ? VP_NAV : CM_NAV; try { document.body.classList.toggle('role-vp', role === 'vp'); } catch (e) { /* no DOM */ } };
  applyRole();
  P.A.vpRole = (d) => { P.S.pop = null; const r = d.v === 'vp' ? 'vp' : 'cm'; if (r === role) return; role = r; try { localStorage.setItem(RKEY, r); } catch (e) { /* ignore */ } applyRole();
    P.toast(r === 'vp' ? 'Switched to the VP dashboard' : 'Switched to the CM dashboard', { icon: 'check' }); P.go(r === 'vp' ? '#/vpcommand' : '#/command'); };
  // Opening the app on the CM home while in VP view lands on the VP home (and the reverse)
  const REPORTS_OFF = true; // 21 Dec user: Reports hidden for now
  const origOnRoute = P.onRoute; P.onRoute = () => {
    try {
      const h = (P.useHash ? location.hash : P.cur || location.hash) || '';
      const to = (/^#\/(vp)?comms\b/.test(h) || (REPORTS_OFF && /^#\/(vp)?reports\b/.test(h))) ? (role === 'vp' ? '#/vpcommand' : '#/command') /* 21 Dec: Communications removed, Reports hidden; old links open the home page */ : role === 'vp' && (h === '' || h === '#/' || h.startsWith('#/command')) ? '#/vpcommand' : role === 'cm' && h.startsWith('#/vp') ? '#/command' : null;
      if (to) { if (P.useHash) { location.hash = to; return; } P.cur = to; }
    } catch (e) { /* ignore */ }
    origOnRoute(); };

  /* ================= sidebar: profile menu with Switch view + Log out ================= */
  const meCard = () => { const vp = role === 'vp'; const nm = vp ? VP.name : D.manager.name; const open = P.S.pop === 'me';
    const av = vp ? P.av(VP.name, null, 'vp-meav') : `<img src="assets/${esc(D.manager.photo)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block">`;
    const opt = (v, l, sub) => `<button type="button" class="vp-mo ${role === v ? 'on' : ''}" role="menuitemradio" aria-checked="${role === v}" data-act="vpRole" data-v="${v}"><span><b>${l}</b><small>${sub}</small></span>${role === v ? ic('check', 15) : ''}</button>`;
    return `<div class="me-wrap" data-stop="1"><button class="me-card ${open ? 'open' : ''}" data-act="pop" data-id="${open ? '' : 'me'}" aria-haspopup="menu" aria-expanded="${open}" title="${esc(nm)}"><span class="av">${vp ? P.av(VP.name, null, 'vp-meav') : av}</span><span class="mt"><b>${esc(nm)}</b><span>${vp ? 'VP of Sales · All India' : 'CM · NC1 (North)'}</span></span><svg class="ud" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 9 4-4 4 4M8 15l4 4 4-4"/></svg></button>
      ${open && role !== 'vp' && P.meMenu ? P.meMenu(VP.name) : open ? `<div class="pop up vp-mp" role="menu" data-stop="1"><div class="vp-mh">Switch view</div>${opt('cm', 'CM Dashboard', 'Amit Joshi · North (NC1)')}${opt('vp', 'VP Dashboard', `${esc(VP.name)} · All India`)}<div class="vp-msep"></div><button type="button" class="vp-mo vp-out" role="menuitem" data-act="toast" data-msg="Logged out (prototype)">${ic('out', 15)}<span><b>Log out</b></span></button></div>` : ''}</div>`; };
  const origHtml = P.html;
  P.html = () => { let h = origHtml(); const i = h.indexOf('<div class="me-wrap"'); const j = h.indexOf('</aside>', i);
    if (i > 0 && j > i) h = h.slice(0, i) + meCard() + '</div>\n    ' + h.slice(j);
    if (role === 'vp') h = h.replace('<span>CM DASHBOARD</span>', '<span>VP DASHBOARD</span>').replace('<span>MANAGER</span>', '<span>VP OF SALES</span>');
    return h; };

  /* ================= Command Centre ================= */
  const greet = () => { const hr = D.now.getHours(); return `Good ${hr < 12 ? 'morning' : hr < 17 ? 'afternoon' : 'evening'}, ${VP.name.split(' ')[0]}`; };
  function command() {
    const { rows, T } = P.vpData();
    const behind = rows.filter((r) => !P.vpOnPace(r.pace)).sort((a, b) => a.pace - b.pace); /* 8 Dec UX review: behind = not on pace, the KPI card's rule */ const best = rows.slice().sort((a, b) => b.pace - a.pace)[0];
    const worst = behind[0]; const sumShort = Math.max(0, T.month - T.proj); /* 8 Dec (N1): the net month-end gap, as on Territories and Targets */
    // 1 · How is the business performing?
    const rk = (f) => rows.slice().sort((a, b) => f(a) - f(b));
    const top = rk((r) => -r.gmv)[0], lowP = rk((r) => r.pace)[0], hiP = rk((r) => -r.pace)[0], topRisk = rk((r) => -r.risk)[0];
    const aiG = `All India has sold <b>${P.inr(T.gmv)}</b> so far, ${T.growth >= 0 ? 'up' : 'down'} ${P.pct(Math.abs(T.growth))} on the same days last month. <b>${esc(top.name)}</b> is the biggest contributor at ${P.inr(top.gmv)} (${P.pct(top.gmv / T.gmv)} of the total). ${esc(rk((r) => r.growth)[0].name)} fell the most (${P.pct(Math.abs(rk((r) => r.growth)[0].growth))} down), while ${esc(rk((r) => -r.growth)[0].name)} grew the most.`;
    const aiA = `National achievement is <b>${P.pct(T.ach)}</b> against ${P.pct(T.expShare)} expected by today, so the business is ${T.pace >= 1 ? 'ahead of' : 'behind'} pace by ${P.inr(Math.abs(T.gmv - T.exp))}. <b>${behind.length} clusters</b> are behind; <b>${esc(lowP.name)}</b> is lowest at ${P.pct(lowP.pace)} of pace and <b>${esc(hiP.name)}</b> highest at ${P.pct(hiP.pace)}.`;
    const aiP = `At today’s run rate the month closes at <b>${P.inr(T.proj)}</b>, ${P.pct(T.projPct)} of target${T.short ? `, leaving <b>${P.inr(T.short)}</b> short` : ''}. ${behind.length ? `Most of the gap sits in ${behind.slice(0, 2).map((r) => `<b>${esc(r.name)}</b> (${P.inr(r.short)})`).join(' and ')}.` : ''} Closing it needs ${P.inr(T.short / Math.max(1, P.vpData().md - P.vpData().el))} a day more than today’s pace.`;
    const aiR = `<b>${P.inr(T.risk)}</b> a month comes from customers who have stopped ordering. <b>${esc(topRisk.name)}</b> carries the most (${P.inr(topRisk.risk)}). A national win-back campaign is the quickest lever; CMs can also assign these shops to SE beats.`;
    // Every KPI card follows one pattern: value + change chip · "vs ₹ reference" · bar · one ₹ fact
    const pk = T.per; const mon = D.now.toLocaleString('en-GB', { month: 'long' });
    // One format on every KPI card: value + chip · "vs <same measure> last month" · bar · one ₹ fact.
    // The reference is always "last month" (same point in the month); for a shorter period the sales cards use that period's reference.
    const ref = { mtd: 'last month', today: 'yesterday', yday: 'the day before', week: 'last week', l7: 'the previous 7 days' }[pk.cur] || 'last month';
    const vsL = (v, l) => `vs ${v} ${l || 'last month'}`;
    const lmTarget = T.month / 1.1; // sample: November targets were set at last month + 10%
    const achPrev = T.prev / Math.max(1, lmTarget); // last month's achievement at the same point
    const riskPrev = T.risk / 1.08; // sample: at-risk revenue at the same point last month
    const grow = T.pg - T.pp, growPrev = T.pp * 0.017; // sample: growth the period before
    const fast = rk((r) => -(r.pg - r.pp))[0]; const needDay = T.short / Math.max(1, P.vpData().md - P.vpData().el);
    const shortPrev = T.short * 0.9; // sample: projected shortfall at the same point last month
    // 24 Nov: each KPI card opens the AI insight drawer (CC-02); the drawer links to the source page
    const ev = (h) => h; // 24 Nov user: KPI cards keep the CM-style AI pop-up (kaiOpen); the drawer opens from briefing CTAs
    // 4 Dec user: four revenue tiles: what we have earned, how much of the target that is, where the month will close, and what is selling now. Customers, Partnr share and CMs live in the briefing and on their own pages.
    const shareP = T.partnr / Math.max(1, T.gmv); const okCm = rows.filter((r) => P.vpOnPace(r.pace)).length; /* 7 Dec: one on-pace rule on every VP page */ const loP = rows.slice().sort((x, y) => x.partnr / Math.max(1, x.gmv) - y.partnr / Math.max(1, y.gmv))[0]; const newCu = sum(rows, (r) => r.newc || 0); const lapsedCu = (P.vpBook ? P.vpBook() : []).filter((x) => x.life === 'inactive').length;
    const aiPG = `Partnr brands are <b>${P.pct(shareP)}</b> of sales. <b>${esc(loP.name)}</b> is lowest at <b>${P.pct(loP.partnr / Math.max(1, loP.gmv))}</b>, so the Partnr range is under-sold there compared with the rest of the country.`;
    /* 8 Dec (N2 to N5): the KPI row is the four accountable targets plus the projection, from the shared figures (mod-vpmetrics.js); "Revenue earned" and "Target achieved" said the same as Retail GMV, "Ordering customers" was a different count from the Customers page */
    const VM = P.vpM('month'); const loN = rows.slice().sort((x, y) => (x.newc || 0) / Math.max(1, x.ses) - (y.newc || 0) / Math.max(1, y.ses))[0];
    const aiN = `<b>${P.num(Math.round(VM.newc.a))}</b> customers placed a first order this month against <b>${P.num(Math.round(VM.newc.exp))}</b> expected by today.${loN && rows.length > 1 ? ` <b>${esc(loN.name)}</b> wins the fewest per SE, so its sign-ups are not getting a first visit.` : ''}`;
    const aiCu = `<b>${P.num(Math.round(VM.uniq.a))}</b> different customers have ordered this month against <b>${P.num(Math.round(VM.uniq.exp))}</b> expected by today. <b>${P.num(VM.risk.n)}</b> have gone 15 days without an order, worth <b>${P.inr(VM.risk.val)}</b> a month, so winning them back moves this number fastest.`;
    const aiC = `<b>${okCm} of ${rows.length}</b> ${rows.length === 1 ? 'CM is' : 'CMs are'} on pace.${behind.length ? ` ${behind.slice(0, 2).map((r) => `<b>${esc(r.name)}</b>`).join(' and ')} ${behind.length > 1 ? 'are' : 'is'} furthest behind because ${behind.length > 1 ? 'their' : 'its'} sales are below the share of the target expected by today.` : ' Every cluster is on or ahead of pace.'}`;
    // 4 Dec user: the KPI cards are the CM Overview cards: number with "/ target" beside it, a pace word, then the change in plain colour (no pill)
    const kk = (o) => P.kpiCard(Object.assign({ chip: '' }, o)).replace('cc5 c5-kpi s3', 'cc5 c5-kpi ov-k');
    const kw = (bad, t) => `<span class="ov-kw ${bad ? 'neg' : ''}">${t}</span>`; const kc = (cur, prev, t) => `<span class="ov-kchg" title="${esc(t)}">${P.dl(P.chg(cur, prev))}</span>`; const kt = (v) => `<small class="ov-kt">/ ${v}</small>`;
    const kpis = `<section class="vp-pulse ov"><div class="vp-k4 vp-k6">
      ${P.vpKpi('gmv', { M: VM, card: { ai: aiG, aiMore: '#/vpanalytics' } })}
      ${P.vpKpi('proj', { M: VM, card: { ai: aiP, aiMore: '#/vptargets' } })}
      ${P.vpKpi('partnr', { M: VM, card: { ai: aiPG, aiMore: '#/vpproducts' } })}
      ${P.vpKpi('newc', { M: VM, card: { ai: aiN, aiMore: '#/vpcustomers' } })}
      ${P.vpKpi('uniq', { M: VM, card: { ai: aiCu, aiMore: '#/vpcustomers' } })}
      ${kk({ l: 'CMs on pace', icon: 'users', ai: aiC, aiMore: '#/vpteam', v: `${okCm}${kt(rows.length)}`, cmp: P.kCmp(okCm, Math.min(rows.length, P.kPrev('vpt-cmon', okCm, { per: perK().cur, int: 1, sp: 0.3 })), perK().cur, { abs: 1 }), foot: [behind.length ? kw(true, `Lowest pace · ${esc(String(behind[0].cm || behind[0].name).split(' ')[0])}, ${esc(behind[0].name)}`) : kw(false, 'All on pace')] })}
    </div></section>`;
    // 2 · AI briefing: what changed, where, who, what to decide
    // Each card: a short heading, 2–3 lines of finding, one action
    const btn = (l, a) => `<button type="button" class="btn xs" ${a}>${l}</button>`;
    // 8 Dec UX review: four cards that do not repeat the KPI row: the weakest of the four targets and why, clusters behind (the one on-pace rule), the biggest opportunity, and what is working
    const KW = [['Retail GMV', VM.gmv, '#/vpanalytics', 'See sales'], ['New customers', VM.newc, '#/vpcustomers', 'See customers'], ['Unique customers', VM.uniq, '#/vpcustomers', 'See customers'], ['Partnr GMV', VM.partnr, '#/vpproducts', 'See brands']].filter((x) => x[1] && x[1].exp > 0).sort((a, b) => a[1].p - b[1].p);
    const wk = KW[0]; const wkWhy = !wk ? '' : wk[0] === 'Unique customers' ? 'Last month’s buyers are not coming back.' : wk[0] === 'New customers' && loN ? `${esc(loN.name)} wins the fewest per SE, so sign-ups are not getting a first visit.` : wk[0] === 'Partnr GMV' && loP ? `${esc(loP.name)} sells the least Partnr range for its size.` : 'Sales are below the share of the target expected by today.';
    const lines = [
      wk && ['Weakest target', wkWhy, btn(wk[3], `data-act="vpBriefGo" data-href="${wk[2]}"`), [wk[0], P.pct(wk[1].p), 'of pace']],
      ['Clusters behind', behind.length ? `${esc(worst.name)} is furthest back, <b>${P.inr(worst.short)}</b> short of target${behind.length > 1 ? `, one of <b>${behind.length} of ${rows.length}</b> clusters behind pace` : ''}.` : 'Every cluster is on or ahead of pace.', btn('See shortfall', 'data-act="vpBriefGo" data-k="short"'), [`${behind.length} of ${rows.length}`, 'clusters behind pace']],
      VM.risk.n > 0 && ['Biggest opportunity', `Worth up to <b>${P.inr(VM.risk.val)}</b> a month if they all come back.`, btn('See win-back plan', 'data-act="vpBriefGo" data-href="#/vpinsight/o1"'), ['Customers who stopped ordering', P.num(VM.risk.n)]],
      best && ['What is working', best.newc ? `Its first-order playbook brought <b>${P.num(best.newc)}</b> new customers this month, so it is worth taking national.` : 'Its SEs keep to their beat plans, so its playbook is worth copying.', btn('See what works', 'data-act="vpBriefGo" data-k="best"'), [esc(best.name), P.pct(best.pace), 'of pace']],
    ].filter(Boolean);
    P._vpBrief = { lines, at: D.nowL }; /* 8 Dec user: shown on the Daily briefing page (merged), not on Command Centre */
    // 3 · Needs your attention: decisions only the VP can make
    const inV = new Set(rows.map((r) => r.id)); const open = Q.filter((x) => !x.done && inV.has(x.cl));
    const ARR = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    // Same build as the CM Overview's Needs your attention: three lane tiles that filter one table, red-tinted card
    const PRI = (P.NA && P.NA.PRI) || { critical: ['Critical'], high: ['High'], medium: ['Medium'] };
    const GT = [['Critical issue', 'Critical issues', 'critical', 'esc'], ['Escalation', 'Escalations from CMs', 'critical', 'esc'], ['Payout dispute', 'Payout disputes', 'high', 'esc'], ['Target change', 'Target changes', 'high', 'sign'], ['Incentive scheme', 'Incentive schemes', 'medium', 'sign'], ['Campaign request', 'Campaign requests', 'medium', 'sign']] /* 8 Dec (N12): campaign requests are approvals, counted once, as in the Action Centre */;
    const LN = [['esc', 'Escalations', 'CMs couldn’t clear these', 'escalations', 'alert', 'Review'], ['sign', 'Approvals', 'Only you can sign these off', 'approvals', 'check', 'Review']];
    const prk = { critical: 0, high: 1, medium: 2 };
    // 24 Nov: each issue type opens its own queue (AC escalations, TI disputes / changes / schemes, CP requests)
    const HREF = { 'Critical issue': '#/vpactions?tab=escalations', Escalation: '#/vpactions?tab=escalations', 'Payout dispute': '#/vpincentives', 'Target change': '#/vptargets?tab=setting', 'Incentive scheme': '#/vpincentives?tab=overview', 'Campaign request': '#/vpcampaigns?tab=requests' };
    // Why: the actual reason in plain words, then how long it has waited
    const WHY = { 'VQ-1': 'Asks ₹2.4 L for a 3-week brake-pad offer', 'VQ-2': 'Wants an 8% cut: 2 dark stores shut for repairs', 'VQ-3': '₹1.8 L slab bonus on Partnr oil for 50 SEs', 'VQ-4': '6 SEs made no visits for 2 days: staffing gap', 'VQ-5': 'Cancellations 2.1× last week, mostly stock-outs', 'VQ-6': '3 SEs dispute ₹38,400 of October payout', 'VQ-7': 'Asks ₹0.9 L for a 2-week battery bundle', 'VQ-8': 'Asks ₹1.5 L for first-order offers in new stores' };
    const NOUN = { 'Campaign request': 'requests', 'Incentive scheme': 'schemes', 'Target change': 'changes', 'Payout dispute': 'disputes', 'Escalation': 'escalations', 'Critical issue': 'issues' };
    const hrs = (a) => parseInt(a, 10) * (/d/.test(a) ? 24 : 1);
    const DSPo = (P.vpDisp ? P.vpDisp() : []).filter((x) => x.st === 'Open' && inV.has(x.cl)).map((x) => ({ id: x.id, k: 'Payout dispute', cl: x.cl, t: `${x.se}: ${x.why}`, d: '', age: `${x.age} d`, amt: x.amt })); // 8 Dec UX review: the same open disputes as Incentives & Payouts
    const CHGo = (P.vpChg ? P.vpChg() : []).filter((x) => x.status === 'Pending' && inV.has(x.cl)).map((x) => ({ id: x.id, k: 'Target change', cl: x.cl, t: `${x.st}: ${x.d > 0 ? '+' : '−'}${Math.round(Math.abs(x.d) * 100)}% · ${x.why}`, d: '', age: `${x.age} d` }));
    const nrows = GT.map(([k2, l, pri, lane]) => { const list = k2 === 'Payout dispute' ? DSPo : k2 === 'Target change' ? CHGo : open.filter((x) => x.k === k2); if (!list.length) return null; const f = list[0]; const old = list.slice().sort((x, y) => hrs(y.age) - hrs(x.age))[0];
      const money = list.reduce((m, x) => { if (x.amt != null) return m + x.amt; const mm = /₹([\d.,]+)\s*(L)?/.exec(x.d); return m + (mm ? +mm[1].replace(/,/g, '') * (mm[2] ? 1e5 : 1) : 0); }, 0);
      const cls = P.uniq(list.map((x) => (rowById(x.cl) || {}).name).filter(Boolean));
      return { lane, pri, n: list.length, l: list.length === 1 ? k2 : l, sub: `${esc(cls.slice(0, 2).join(', '))}${cls.length > 2 ? ` +${cls.length - 2}` : ''}`, tip: list.map((x) => x.t).join(' · '),
        why: `<b>${list.length === 1 ? esc(WHY[f.id] || f.t) : `${P.num(list.length)} ${NOUN[k2] || 'items'}${money ? ` · ${P.inr(money)} ${k2 === 'Payout dispute' ? 'in question' : 'asked'}` : ''}`}</b><span class="c5-muted">${list.length === 1 ? 'Waiting' : 'Oldest waiting'} ${esc(old.age)}</span>`, href: HREF[k2] || '#/vpactions' }; }).filter(Boolean)
      .sort((x, y) => prk[x.pri] - prk[y.pri] || y.n - x.n);
    const crit = open.filter((x) => x.k === 'Critical issue' || x.k === 'Escalation').length;
    const nf = LN.some((x) => x[0] === S.nat) ? S.nat : 'all'; const cnt = (k) => P.sum(nrows.filter((r) => k === 'all' || r.lane === k), (r) => r.n);
    const tiles = [['all', 'All']].concat(LN.map((x) => [x[0], x[1]])).map(([k2, l]) => `<button type="button" role="tab" class="${nf === k2 ? 'on' : ''}" aria-selected="${nf === k2}" data-act="vpNatT" data-v="${k2}">${l}<span class="n num">${P.num(cnt(k2))}</span></button>`).join('');
    const ntr = (r) => `<tr class="c5-tr" data-act="go" data-href="${r.href}" title="${esc(r.tip)}"><td><b>${esc(r.l)}</b><span class="c5-muted">${r.sub}</span></td><td><span class="na-p ${r.pri}">${(PRI[r.pri] || [r.pri])[0]}</span></td><td class="c5-why">${r.why}</td><td class="ov-act"><a class="btn xs" href="${r.href}">${(LN.find((x) => x[0] === r.lane) || LN[0])[5]}</a></td></tr>`;
    const shown = nrows.filter((r) => nf === 'all' || r.lane === nf);
    const done = Q.filter((x) => x.done);
    const attn = `<div class="ov vp-naw"><section class="cc5 ov-c c5-na ov-na vp-attn"><div class="c5-h"><div class="c5-ht"><h3><span class="c5-alert">${ic('alert', 14)}</span>Needs your attention</h3></div><div class="c5-r"><a class="cc-va" href="#/vpactions">View all ${ARR}</a></div></div>
      <div class="ov-natbar vp-nchp"><div class="pseg ov-nat" role="tablist" aria-label="Show">${tiles}</div></div>
      <div class="ov-tw"><table class="c5-t"><thead><tr><th>Issue</th><th>Priority</th><th>Why</th><th></th></tr></thead><tbody>${shown.slice(0, 5).map(ntr).join('') || '<tr><td colspan="4"><div class="c5-empty">Nothing waiting on your decision.</div></td></tr>'}</tbody></table></div>
      ${done.length ? `<div class="c6-dn">${ic('check', 12)}${done.length} decided today · ${done.map((x) => `${esc(x.t)} <em>${esc(x.done)}</em>`).join(' · ')}</div>` : ''}</section></div>`;
    // 4 · India performance: every cluster on the map, with its GMV and Partnr GMV
    const india = indiaCard(rows, T);
    // 5 · Top opportunities | Key risks | Quick actions
    const ah = rows.find((r) => r.id === 'CEN'); const hy = rows.find((r) => r.id === 'EST'); const bang = rows.find((r) => r.id === 'STH1');
    const avgSh = T.partnr / Math.max(1, T.gmv); const lowPs = rows.slice().sort((x, y) => x.partnr / x.gmv - y.partnr / y.gmv).slice(0, 2);
    const pGain = sum(lowPs, (r) => Math.max(0, avgSh * r.gmv - r.partnr) / Math.max(0.01, r.expShare));
    const OPP = [
      ['refresh', `Win back ${P.num(VM.risk.n)} slipping customers`, `~${P.inr(VM.risk.val)} a month potential`, rows.length === 7 ? 'All clusters' : esc(rows.length === 1 ? rows[0].name : `${rows.length} clusters`), '#/vpinsight/o1'],
      ah && ['trendup', `Take ${esc(ah.name)}’s first-order playbook national`, `${P.pct(ah.pace)} of pace · ${P.num(ah.newc)} new customers this month`, esc(ah.name), '#/vpinsight/o2'],
      rows.length > 1 && pGain > 0 && ['partnr', 'Lift Partnr share to the average', `~${P.inr(pGain)} more Partnr sales this month`, `${esc(lowPs[0].name)}${lowPs.length > 1 ? ' +1' : ''}`, '#/vpinsight/o3'],
    ].filter(Boolean).filter((o) => !P.vpInsState || P.vpInsState(o[4].split('/').pop()) !== 'Resolved');
    const RISK = [
      sumShort > 0 && ['target', `${P.inr(sumShort)} short of target at month end`, behind.length ? `${behind.map((r) => esc(r.name)).join(', ')} behind pace` : 'At today’s run rate', 'high', 'High', '#/vpinsight/r1'],
      hy && ['trenddn', `${esc(hy.name)} heading for ${P.pct(hy.projPct)} of target`, `${P.inr(hy.short)} shortfall · staffing gaps escalated`, 'high', 'High', '#/vpinsight/r2'],
      bang && ['cart', `Cancellations doubled in ${esc(bang.name)}`, '2.1× last week, mostly stock-outs', 'med', 'Medium', '#/vpinsight/r3'],
    ].filter(Boolean).filter((o) => !P.vpInsState || P.vpInsState(o[5].split('/').pop()) !== 'Resolved');
    const orw = (k, i, t, sub, chip, href) => `<a class="vp-orw" href="${href}"><span class="vp-ori2 ${k}">${ic(i, 16)}</span><span class="t"><b>${t}</b><small>${sub}</small></span>${chip}</a>`;
    const listCard = (t, va, body) => `<section class="cc5 vp-lc"><div class="c5-h"><div class="c5-ht"><h3>${t}</h3></div><div class="c5-r"><a class="cc-va" href="${va}">View all ${ARR}</a></div></div><div class="vp-orl2">${body}</div></section>`;
    const none = (t) => `<div class="c5-empty">${t}</div>`;
    const oppC = listCard('Top opportunities', '#/vpanalytics', OPP.map((o) => orw('n', o[0], o[1], o[2], `<span class="vp-chip">${o[3]}</span>`, o[4])).join('') || none('No opportunities for this selection.'));
    const riskC = listCard('Key risks', '#/vpanalytics', RISK.map((o) => orw('n', o[0], o[1], o[2], `<span class="tmx-pri ${o[3]}">${o[4]}</span>`, o[5])).join('') || none('No key risks for this selection.'));
    const QA = [['plus', 'Create campaign', 'data-act="vpCampNew"', 'Offers and pushes for any cluster'], ['target', 'Set or revise targets', 'data-act="go" data-href="#/vptargets?tab=setting"', 'Monthly targets by cluster'], ['star', 'Create incentive program', 'data-act="vpProgEdit"', 'Slabs and payouts for SEs'], ['chart', 'Request business report', 'data-act="modal" data-n="vpRrM"', 'Any cluster, any period']];
    const qaC = `<div class="vp-dock" role="toolbar" aria-label="Quick actions"><span class="vp-dockl">Quick actions</span>${QA.map(([i, l, a, tip]) => `<button type="button" class="vp-dkb" title="${esc(tip)}" ${a}>${ic(i, 15)}<b>${l}</b></button>`).join('')}</div>`;
    // 5 · Which CM is responsible? All 7 side by side
    const sk = S.sort || 'pace'; const dir = S.dir || 1;
    const SK = { cm: (r) => r.name, gmv: (r) => r.pg, ach: (r) => r.ach, proj: (r) => r.projPct, pace: (r) => r.pace, health: (r) => r.health.green / Math.max(1, r.ses), crit: (r) => r.crit };
    const sorted = rows.slice().sort((a, b) => { const x = SK[sk](a), y = SK[sk](b); return (typeof x === 'string' ? x.localeCompare(y) : x - y) * dir; });
    const th = (k, l, cls) => `<th class="${cls || ''} vp-th ${sk === k ? 'on' : ''}" data-act="vpSort" data-v="${k}" aria-sort="${sk === k ? (dir > 0 ? 'ascending' : 'descending') : 'none'}">${l}${sk === k ? (dir > 0 ? ' ↑' : ' ↓') : ''}</th>`;
    const table = `<section class="vp-sec"><div class="vp-sh"><h3>Performance by cluster</h3><span class="vp-mu">${rows.length === 7 ? 'All 7 clusters' : rows.length === 1 ? esc(rows[0].name) : rows.length + ' clusters'} · ${esc(pk.label.toLowerCase())} · click a row for details</span></div>
      <div class="vp-tw"><table class="c5-t vp-t"><thead><tr>${th('cm', 'Cluster')}${th('gmv', pk.cur === 'mtd' ? 'MTD GMV' : 'GMV', 'num')}${th('ach', 'Target achieved')}${th('proj', 'Projected', 'num')}${th('pace', 'On track?')}${th('health', 'Team health')}${th('crit', 'Needs attention', 'num')}<th></th></tr></thead><tbody>
      ${sorted.map((r) => `<tr class="vp-row" data-act="go" data-href="#/vpcm/${r.id}" tabindex="0" title="Open ${esc(r.cm)}’s CM profile"><td><span class="vp-clc"><b>${esc(r.name)}</b><small>CM ${esc(r.cm)} · ${r.cities} cities · ${r.ses} SEs</small></span></td>
        <td class="num"><b>${P.inr(r.pg)}</b><small>${r.pgr == null ? '' : `<span class="${r.pgr >= 0 ? 'pos' : 'neg'}">${r.pgr >= 0 ? '+' : '−'}${P.pct(Math.abs(r.pgr))}</span> ${esc(String(pk.cmpL || '').replace(/, same days$/, ''))}`}</small></td>
        <td>${achBar(r)}</td><td class="num">${proj(r)}</td><td>${ot(r)}</td><td><span class="vp-hw">${hbar(r.health)}<small>${r.health.green} of ${r.ses - r.health.new} healthy</small></span></td>
        <td class="num">${r.crit ? `<b class="neg">${r.crit}</b>` : '<span class="vp-mu">0</span>'}</td><td class="vp-chev">${ic('right', 15)}</td></tr>`).join('')}
      </tbody><tfoot><tr><td><b>${rows.length === 7 ? 'All India' : 'Total'}</b><small>${T.ses} SEs · ${T.stores} dark stores</small></td><td class="num"><b>${P.inr(T.pg)}</b></td><td>${achBar(T)}</td><td class="num">${proj(T)}</td><td>${ot({ pace: T.pace, gap: T.gmv - T.exp })}</td><td><span class="vp-hw">${hbar(T.health)}<small>${T.health.green} of ${T.ses - T.health.new} healthy</small></span></td><td class="num"><b>${T.crit}</b></td><td></td></tr></tfoot></table></div></section>`;
    // 8 Dec user: leaderboards as on the CM dashboard (podium for the top 3, then the rest). CMs first, then SEs; both ranked on pace to target,
    // the share of the retail GMV target expected by today, so a big cluster or a big book does not win on size alone
    const CRW = '<span class="cr"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5L3 7z"/></svg></span>';
    const sn = (n) => `${esc(String(n).split(' ')[0])} ${esc((String(n).split(' ')[1] || '')[0] || '')}.`;
    const lbP = (x) => P.pct(x.v); /* whole percents on both boards (UX review); ties are broken on retail GMV in the sort */
    const lbTie = (xs) => xs.forEach((x, i) => { const r = (y) => y && Math.round(y.v * 100) === Math.round(x.v * 100); x.tie = r(xs[i - 1]) || r(xs[i + 1]); });
    const lbPod = (x, i) => (x ? `<a class="pd p${i + 1}${x.on ? ' vp-lbon' : ''}" href="${x.href}">${i === 0 ? CRW : ''}<span class="ph">${P.av(x.name, x.photo, '')}<em>${i + 1}</em></span><b class="nm">${sn(x.name)}</b><b class="am num">${lbP(x)}</b><span class="cr2">of pace</span><span class="bs"></span></a>` : '');
    const lbCard = (t, va, xs, n) => `<section class="cc5 hm-lb c5-lb vp-lb"><div class="c5-h"><div class="c5-ht"><h3>${t}</h3></div><div class="c5-r"><a class="cc-va" href="${va}">View all ${ARR}</a></div></div>
      ${xs.length ? `<div class="hm-pod">${lbPod(xs[1], 1)}${lbPod(xs[0], 0)}${lbPod(xs[2], 2)}</div>${xs.length > 3 ? `<ol class="hm-lbr" start="4">${xs.slice(3, n).map((x, k) => `<li${x.on ? ' class="vp-lbon"' : ''}><a href="${x.href}"><span class="rk">${k + 4}</span>${P.av(x.name, x.photo, 'sm')}<b class="nm">${esc(x.name)}</b><span></span><b class="num pv">${lbP(x)}</b></a></li>`).join('')}</ol>` : ''}` : none('No results for this selection.')}</section>`;
    const lbCm = P.vpData({ all: true }).rows.map((r) => ({ name: r.cm, photo: null, href: `#/vpcm/${esc(r.id)}`, v: r.pace, g: r.gmv, on: inV.has(r.id) && inV.size < 7 })).sort((a, b) => b.v - a.v || b.g - a.g); /* all CMs, whatever the filter (UX review) */
    const lbSe = P.vpNat().ses.filter((x) => inV.has(x.cl) && x.tgt > 0).map((x) => ({ name: x.name, photo: x.photo, href: `#/vpse/${esc(x.id)}`, v: x.pace, g: x.gmv })).sort((a, b) => b.v - a.v || b.g - a.g); /* ties broken on retail GMV */
    lbTie(lbCm); lbSe.forEach((x) => { x.tie = true; }); /* SE values close together: one decimal throughout (UX review) */
    const lbRow = `<div class="vp-two vp-lbs">${lbCard('This month’s CM leaderboard', '#/vpteam?tab=cms', lbCm, 7)}${lbCard('This month’s top SEs', '#/vpteam?tab=ses', lbSe, 7)}</div>`;
    return `<div class="vp">${kpis}<div class="vp-two vp-tdrow">${attn}${todayCard(inV)}</div>${perfCard(rows, T, sorted, th)}${lbRow}<div class="vp-two vp-two3">${oppC}${riskC}</div>${qaC}</div>`;
  }

  P.vpH = { ic, otS, ot, hbar, achBar, cmAv, proj, rowById, Q, KT, S, sum, clamp, CL, clName, VP };
  /* ================= Today card (8 Dec user, approved): week strip + dated items + follow-ups tied to a CM or cluster ================= */
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dk = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const day0 = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const pDay = (s) => { const m = /^(\d+)\s+([A-Za-z]{3})/.exec(String(s || '')); if (!m) return null; const mi = MON.indexOf(m[2]); return mi < 0 ? null : new Date(2026, mi, +m[1]); };
  S.fups = S.fups || [{ id: 'FU-0', at: '2026-10-10', cl: 'NC2', t: 'Ask Vikram whether the 3 new Lucknow stores have first orders', done: false }, { id: 'FU-1', at: '2026-10-11', cl: 'EST', t: 'Call Ravi Teja Reddy on the 2 closed Hyderabad stores', done: false }, { id: 'FU-2', at: '2026-10-13', cl: 'STH1', t: 'Check Bangalore cancellations are falling', done: false }];
  const todayItems = (inV) => {
    const now = D.now; const T0 = day0(now); const it = [];
    const TY = { Approval: 'info', Escalation: 'crit', Campaign: 'info', Review: 'n', Payout: 'warn', 'Follow-up': 'n' };
    const clN = (id) => (rowById(id) || {}).name || id; const cmN = (id) => (rowById(id) || {}).cm || '';
    /* the decisions themselves are in Needs your attention beside this card: one line per kind here, not a copy of each row */
    const hrs = (a) => parseInt(a, 10) * (/d/.test(a) ? 24 : 1); const OQ = Q.filter((x) => !x.done && inV.has(x.cl));
    [['Escalation', (x) => /^(Escalation|Critical issue|Payout dispute)$/.test(x.k), 'escalation', 'escalations'], ['Approval', (x) => !/^(Escalation|Critical issue|Payout dispute)$/.test(x.k), 'approval', 'approvals']] /* same lanes as Needs your attention */.forEach(([ty, fn, one, many], w) => { const L = OQ.filter(fn); if (!L.length) return;
      const old = L.slice().sort((a, b) => hrs(b.age) - hrs(a.age))[0]; const cl = P.uniq(L.map((x) => clN(x.cl)));
      it.push({ d: T0, ty, t: `Decide ${L.length} ${L.length === 1 ? one : many}`, who: `Oldest waiting ${old.age}`, when: cl.length === 1 ? cl[0] : `${cl.length} clusters`, href: '#/vpactions', w }); });
    (S.camps || []).filter((c) => c.status !== 'Draft' && (c.scope === 'National' || (c.cls || []).some((id) => inV.has(id)))).forEach((c) => { const who = c.scope === 'National' ? 'All clusters' : (c.cls || []).map(clN).join(', ');
      const s = pDay(c.start), e = pDay(c.end); if (s) it.push({ d: s, ty: 'Campaign', t: `${c.name} starts`, who, when: '', href: '#/vpcampaigns', w: 2 }); if (e) it.push({ d: e, ty: 'Campaign', t: `${c.name} ends`, who, when: '', href: '#/vpcampaigns', w: 2 }); });
    for (let i = -21; i <= 42; i++) { const d = addD(T0, i); const wd = d.getDay();
      if (wd === 1) it.push({ d, ty: 'Review', t: 'Weekly review with CMs', who: 'All CMs', when: '10:00', href: '#/vpteam?tab=cms', w: 3 });
      if (wd === 6) it.push({ d, ty: 'Payout', t: "Week's earnings confirmed", who: 'All SEs', when: '18:00', href: '#/vpincentives', w: 3 });
      if (addD(d, 1).getDate() === 1) it.push({ d, ty: 'Review', t: `${MONL[d.getMonth()]} month close`, who: 'All clusters', when: '', href: '#/vpanalytics', w: 3 }); }
    S.fups.filter((f) => !f.cl || f.cl === 'all' || inV.has(f.cl)).forEach((f) => { const [y, m, dd] = f.at.split('-').map(Number); it.push({ d: new Date(y, m, dd), ty: 'Follow-up', t: f.t, who: f.cl && f.cl !== 'all' ? `${cmN(f.cl)} · ${clN(f.cl)}` : 'All CMs', when: '', href: f.cl && f.cl !== 'all' ? `#/vpcm/${f.cl}` : '#/vpteam?tab=cms', w: 4, fu: f }); });
    return { it, TY };
  };
  const todayCard = (inV) => {
    const { it, TY } = todayItems(inV); const T0 = day0(D.now);
    const sel = S.tday ? new Date(S.tday) : T0; const wk0 = addD(sel, -((sel.getDay() + 6) % 7)); const days = [0, 1, 2, 3, 4, 5].map((i) => addD(wk0, i));
    const by = (d) => it.filter((x) => dk(x.d) === dk(d)).sort((a, b) => a.w - b.w);
    const list = by(sel); const past = sel < T0; const isT = dk(sel) === dk(T0);
    const strip = `<div class="vt-wk"><div class="vt-mh"><b>${MONL[sel.getMonth()]} ${sel.getFullYear()}</b><span class="vt-nav"><button type="button" class="btn sm icon ghost" data-act="vpTdW" data-v="-7" aria-label="Previous week">${ic('left', 14)}</button><button type="button" class="btn sm icon ghost" data-act="vpTdW" data-v="7" aria-label="Next week">${ic('right', 14)}</button></span></div>
      <div class="vt-days" role="tablist" aria-label="Day">${days.map((d) => { const on = dk(d) === dk(sel); return `<button type="button" role="tab" aria-selected="${on}" class="vt-d${on ? ' on' : ''}${dk(d) === dk(T0) ? ' tdy' : ''}" data-act="vpTdD" data-v="${d.getTime()}"><small>${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]}</small><span class="vt-dn">${d.getDate()}</span></button>`; }).join('')}</div></div>`;
    const row = (x) => `<li class="vt-it${past || (x.fu && x.fu.done) ? ' dn' : ''}"><span class="vt-tg ${TY[x.ty]}">${x.ty}</span><a href="${x.href}" class="vt-tx"><b>${esc(x.t)}</b><small>${esc(x.who)}${x.when ? ' · ' + esc(x.when) : ''}</small></a>${x.fu ? `<button type="button" class="vt-ck${x.fu.done ? ' on' : ''}" data-act="vpFuDone" data-v="${x.fu.id}" aria-label="${x.fu.done ? 'Mark not done' : 'Mark done'}" title="${x.fu.done ? 'Done' : 'Mark done'}">${ic('check', 12)}</button>` : ''}</li>`;
    /* 8 Dec UX fix (user "all"): the next items after the chosen day fill the card, so it is never mostly empty */
    const nU = Math.max(0, 5 - Math.min(6, list.length)); const DW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const ups = nU ? it.filter((x) => x.d > sel && dk(x.d) !== dk(sel) && x.d <= addD(sel, 14) && !(x.fu && x.fu.done)).sort((a, b) => (a.d - b.d) || (a.w - b.w)).slice(0, nU) : [];
    const upH = ups.length ? `<div class="vt-lh">Coming up</div><ul class="vt-l">${ups.map((x) => row(Object.assign({}, x, { when: `${DW[x.d.getDay()]} ${x.d.getDate()} ${MON[x.d.getMonth()]}${x.when ? ', ' + x.when : ''}` }))).join('')}</ul>` : '';
    const lbl = `${isT ? 'Today' : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][sel.getDay()]}, ${sel.getDate()} ${MON[sel.getMonth()]}`;
    return `<section class="cc5 vt-card"><div class="c5-h"><div class="c5-ht"><h3>Your week</h3></div><div class="c5-r"><button type="button" class="btn sm primary" data-act="modal" data-n="vpFollowUp" data-v="${sel.getTime()}">${ic('plus', 14)}Add follow-up</button></div></div>
      ${strip}<div class="vt-lh">${lbl}<span class="num">${list.length ? `${list.length} item${list.length > 1 ? 's' : ''}` : ''}</span></div>
      <ul class="vt-l">${list.slice(0, 6).map(row).join('') || `<li class="c5-empty">${past ? 'Nothing was planned for this day.' : 'Nothing planned. Add a follow-up for a CM or cluster.'}</li>`}</ul>
      ${list.length > 6 ? `<a class="vt-more" href="#/vpactions">${list.length - 6} more</a>` : ''}${upH}</section>`;
  };
  P.vpTodayCard = todayCard;
  P.A.vpTdD = (d) => { S.tday = +d.v; };
  P.A.vpTdW = (d) => { const b = S.tday ? new Date(S.tday) : day0(D.now); S.tday = addD(b, +d.v).getTime(); };
  P.A.vpFuDone = (d) => { const f = S.fups.find((x) => x.id === d.v); if (f) f.done = !f.done; };
  P.modals.vpFollowUp = (m) => {
    const cls = P.vpData({ all: true }).rows; const d0 = m.v ? new Date(+m.v) : day0(D.now); const f = (S.fuf = S.fuf || { cl: '', at: `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`, t: '' });
    const ok = f.cl && f.t.trim() && f.at;
    return { title: 'Add follow-up', sub: 'A reminder for you, shown on the day you pick',
      body: `<div class="form"><div class="fld"><label for="vt-cl">CM or cluster</label><select class="inp" id="vt-cl" data-ch="vpFuCl"><option value="" ${f.cl ? '' : 'selected'} disabled hidden>Choose a CM</option><option value="all" ${f.cl === 'all' ? 'selected' : ''}>All CMs</option>${cls.map((c) => `<option value="${c.id}" ${f.cl === c.id ? 'selected' : ''}>${esc(c.cm)} · ${esc(c.name)}</option>`).join('')}</select></div>
        <div class="fld"><label for="vt-at">Date</label><input class="inp" type="date" id="vt-at" min="2026-11-10" value="${f.at}" data-ch="vpFuAt"></div>
        <div class="fld"><label for="vt-t">What to follow up</label><textarea class="inp" id="vt-t" rows="3" data-in="vpFuT" placeholder="For example: check the Lucknow stores got their first orders">${esc(f.t)}</textarea></div></div>`,
      foot: `<span class="sp"></span><button type="button" class="btn" data-act="close" data-w="modal">Cancel</button><button type="button" class="btn primary" data-act="vpFuSave" ${ok ? '' : 'disabled'}>Add follow-up</button>` };
  };
  P.C.vpFuCl = (v) => { if (S.fuf) S.fuf.cl = v; };
  P.C.vpFuAt = (v) => { if (S.fuf) S.fuf.at = v; };
  P.I.vpFuT = (v) => { if (!S.fuf) return false; const was = !!S.fuf.t.trim(); S.fuf.t = v; return was === !!v.trim() ? false : undefined; };
  P.A.vpFuSave = () => { const f = S.fuf; if (!f || !f.cl || !f.t.trim() || !f.at) return; const [y, m, d] = f.at.split('-').map(Number);
    S.fups.push({ id: 'FU-' + Date.now(), at: `${y}-${m - 1}-${d}`, cl: f.cl, t: f.t.trim(), done: false }); S.tday = new Date(y, m - 1, d).getTime(); S.fuf = null; P.S.modal = null; P.toast('Follow-up added', { icon: 'check' }); };

  /* ---------- actions ---------- */
  P.A.vpNatT = (d) => { S.nat = d.v; };
  P.A.vpSort = (d) => { if (S.sort === d.v) S.dir = -(S.dir || 1); else { S.sort = d.v; S.dir = d.v === 'cm' ? 1 : d.v === 'pace' || d.v === 'ach' || d.v === 'proj' || d.v === 'health' ? 1 : -1; } };
  P.A.vpQ = (d) => { const x = Q.find((y) => y.id === d.id); if (!x) return;
    if (d.v === 'review') { P.S.drawer = { n: 'vpQd', id: x.id }; return; }
    x.done = d.v === 'approve' ? 'Approved' : 'Rejected'; P.log && P.log(`${x.done}: ${x.k} · ${x.t}`); P.toast(`${x.done} · ${x.t}`, { icon: d.v === 'approve' ? 'check' : 'x' }); };
  P.drawers.vpQd = (d) => { const x = Q.find((y) => y.id === d.id); if (!x) return { title: 'Request', body: P.empty('Not found', '', 'info') }; const r = rowById(x.cl);
    return { title: esc(x.t), sub: `${esc(x.k)} · ${esc(r ? r.cm + ' · ' + r.name : '')} · ${esc(x.age)} ago`,
      body: `<div class="vp-dw"><p class="vp-p">${esc(x.d)}</p>${r ? `<div class="vp-dk">${[['MTD GMV', P.inr(r.gmv)], ['Target achieved', P.pct(r.ach)], ['Projected', P.pct(r.projPct)], ['On track?', ot(r)]].map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>` : ''}
        <div class="vp-dn">${ic('info', 13)}<span>Approval rules for this request type are an assumption in this prototype until the feature list is confirmed.</span></div></div>`,
      foot: `<button class="btn" data-act="vpExplain" data-cl="${x.cl}" data-t="${esc(x.t)}" data-q="${x.id}">Request changes</button><span class="sp"></span><button class="btn" data-act="vpQd" data-id="${x.id}" data-v="reject">Reject</button><button class="btn primary" data-act="vpQd" data-id="${x.id}" data-v="approve">Approve</button>` }; };
  P.A.vpQd = (d) => { P.S.drawer = null; P.A.vpQ(d); };
  P.A.vpCm = (d) => { P.S.drawer = { n: 'vpCmD', cl: d.cl }; };
  P.drawers.vpCmD = (d) => { const r = rowById(d.cl); if (!r) return { title: 'CM', body: P.empty('Not found', '', 'users') };
    const issues = Q.filter((x) => x.cl === r.id && !x.done);
    return { title: `${esc(r.cm)}`, sub: `CM · ${esc(r.name)} · ${r.cities} cities · ${r.stores} dark stores · ${r.ses} SEs`,
      body: `<div class="vp-dw"><div class="vp-dh">${cmAv(r.cm, 'vp-dav')}<div>${ot(r)}</div></div>
        <div class="vp-ds"><span class="vp-dl">Sales · month to date</span><div class="vp-dk">${[['MTD GMV', P.inr(r.gmv)], ['Target achieved', P.pct(r.ach)], ['Projected month-end', P.pct(r.projPct)], ['Projected shortfall', r.short ? P.inr(r.short) : 'None']].map(([l, v]) => `<div><span>${l}</span><b class="num">${v}</b></div>`).join('')}</div></div>
        <div class="vp-ds"><span class="vp-dl">Team</span><div class="vp-dk">${[['Healthy SEs', `${r.health.green} of ${r.ses - r.health.new}`], ['Checked in today', P.pct(r.checkIn)], ['Visits completed', P.pct(r.visitComp)], ['New customers', P.num(r.newc)]].map(([l, v]) => `<div><span>${l}</span><b class="num">${v}</b></div>`).join('')}</div><div class="vp-hwl">${hbar(r.health)}<span class="vp-mu">${r.health.green} healthy · ${r.health.yellow} watch · ${r.health.red} at risk${r.health.new ? ' · ' + r.health.new + ' new joiners' : ''}</span></div></div>
        <div class="vp-ds"><span class="vp-dl">Open items</span>${issues.length ? issues.map((x) => `<div class="vp-di"><span class="vp-tag ${KT[x.k] || ''}">${esc(x.k)}</span><span>${esc(x.t)}</span></div>`).join('') : '<span class="vp-mu">Nothing open with this CM.</span>'}
        ${S.reqs.filter((q) => q.cl === r.id).map((q) => `<div class="vp-di"><span class="vp-tag">Requested</span><span>${esc(q.t)} · due ${esc(q.due)}</span></div>`).join('')}</div>
        <a class="vp-lk" href="#/vpcm/${r.id}">Open ${esc(r.cm.split(' ')[0])}’s full CM view ${ic('right', 13)}</a></div>`,
      foot: `<button class="btn" data-act="toast" data-msg="Message to ${esc(r.cm)} (prototype)">${ic('send', 14)}Message CM</button><span class="sp"></span><button class="btn primary" data-act="vpExplain" data-cl="${r.id}" data-t="">Request explanation</button>` }; };
  // request an explanation or a plan from a CM
  P.A.vpExplain = (d) => { P.S.drawer = null; P.S.modal = { n: 'vpExplainM', cl: d.cl, t: d.t || '', q: d.q || '' }; };
  P.modals.vpExplainM = (m) => { const rows = P.vpData({ all: true }).rows; const r = rows.find((x) => x.id === m.cl) || rows[0];
    return { title: 'Request explanation', sub: 'The CM is asked to reply with a reason and a plan',
      body: `<div class="form"><div class="fld"><label for="vx-cm">CM</label><select class="inp" id="vx-cm" name="cl">${rows.map((x) => `<option value="${x.id}" ${x.id === r.id ? 'selected' : ''}>${esc(x.cm)} · ${esc(x.name)}</option>`).join('')}</select></div>
        <div class="fld"><label for="vx-t">What should they explain?</label><input class="inp" id="vx-t" name="t" value="${esc(m.t || `Why ${r.name} is ${P.pct(r.pace)} of pace, and the plan to recover`)}"></div>
        <div class="two"><div class="fld"><label for="vx-due">Reply by</label><select class="inp" id="vx-due" name="due"><option>Today, 6 PM</option><option selected>Tomorrow, 12 PM</option><option>In 3 days</option></select></div><div class="fld"><label for="vx-n">Note (optional)</label><input class="inp" id="vx-n" name="note" placeholder="Anything specific to cover"></div></div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="vpExplainSend" data-q="${esc(m.q || '')}">Send request</button>` }; };
  P.A.vpExplainSend = (d) => { const v = P.vals ? P.vals('.modal') : {}; const r = rowById(v.cl) || {}; const t = String(v.t || '').trim();
    if (!t) { P.toast('Add what the CM should explain', { err: 1 }); return false; }
    S.reqs.push({ cl: v.cl, t, due: v.due, note: v.note || '', at: 'Today ' + (P.clock ? P.clock() : ''), status: 'Awaiting reply' });
    if (d.q) { const x = Q.find((y) => y.id === d.q); if (x) x.done = 'Explanation requested'; }
    P.S.modal = null; P.log && P.log(`Requested explanation from ${r.cm}: ${t}`); P.toast(`Request sent to ${r.cm} · reply by ${v.due}`, { icon: 'check' }); };

  /* ================= routes ================= */
  // India map: state outlines from geo.js, each cluster's states shaded by pace vs target (navy = ahead, pale = behind)
  // Every state belongs to one of the 7 clusters, so the clusters cover the whole map
  const CLST = { NC1: ['Delhi', 'Haryana', 'Chandigarh', 'Punjab', 'Himachal Pradesh', 'Jammu and Kashmir', 'Ladakh', 'Rajasthan'], NC2: ['Uttar Pradesh', 'Uttarakhand', 'Bihar', 'Jharkhand', 'West Bengal', 'Sikkim', 'Assam', 'Arunachal Pradesh', 'Nagaland', 'Meghalaya', 'Manipur', 'Mizoram', 'Tripura'], WST: ['Maharashtra', 'Goa'], STH1: ['Karnataka', 'Kerala'], STH2: ['Tamil Nadu', 'Puducherry', 'Andaman and Nicobar Islands'], EST: ['Telangana', 'Andhra Pradesh', 'Odisha', 'Chhattisgarh'], CEN: ['Gujarat', 'Madhya Pradesh', 'Dadra and Nagar Haveli and Daman and Diu'] };
  const st2cl = {}; Object.entries(CLST).forEach(([c, l]) => l.forEach((n) => { st2cl[n] = c; }));
  let geoP = null;
  const geoPaths = () => { if (geoP) return geoP; const G = window.PGEO && window.PGEO.india; if (!G) return (geoP = []);
    const X = (x) => ((x - 68) * 9.3).toFixed(1), Y = (y) => ((37.4 - y) * 10).toFixed(1);
    geoP = G.states.map((st) => ({ n: st.n, d: st.p.map((ring) => 'M' + ring.map(([x, y]) => `${X(x)} ${Y(y)}`).join('L') + 'Z').join('') }));
    geoP.lines = (G.lines || []).map((l) => 'M' + l.map(([x, y]) => `${X(x)} ${Y(y)}`).join('L')).join(''); return geoP; };
  const mix = (a, b, t) => '#' + [0, 2, 4].map((i) => Math.round(parseInt(a.substr(i + 1, 2), 16) * (1 - t) + parseInt(b.substr(i + 1, 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const paceFill = (p) => mix('#dbe5f8', '#163a7f', clamp((p - 0.75) / 0.4, 0, 1));
  function indiaCard(rows, T, o) {
    o = o || {};
    const byId = {}; rows.forEach((r) => { byId[r.id] = r; });
    // One group per cluster: hovering anywhere in it highlights the whole cluster and the tooltip names it; no text on the map
    const grpd = {}; P.vpMapRows = byId; geoPaths().forEach((g) => { const id = st2cl[g.n] || '_'; (grpd[id] = grpd[id] || []).push([g.n, g.d]); });
    const svg = `<svg class="vp-map" viewBox="0 0 280 316" role="img" aria-label="Map of India shaded by each cluster’s pace vs target">${Object.entries(grpd).map(([id, ds]) => { const r = byId[id]; const fc = r ? paceFill(r.pace) : '#e9edf3'; return `<g class="${r ? 'on' : ''}" data-cl="${id}">${ds.map(([n, d]) => `<path data-st="${esc(n)}" d="${d}" fill="${fc}" stroke="${fc}"><title>${esc(n)}${r ? ` · ${esc(r.name)}` : ''}</title></path>`).join('')}</g>`; }).join('')}<path class="ln" d="${geoPaths().lines || ''}"/></svg>`;
    if (o.svgOnly) return svg; /* 9 Dec: the merged Performance by cluster card draws the map itself */
    const ord = rows.slice().sort((a, b) => b.pg - a.pg);
    const tr = (r) => `<tr class="vp-row" data-act="go" data-href="#/vpanalytics?tab=territory&cl=${r.id}" tabindex="0" title="Open ${esc(r.name)} territory"><td><span class="vp-ipn"><i style="background:${paceFill(r.pace)}"></i>${esc(r.name)}</span></td><td class="num"><b>${P.inr(r.pg)}</b></td><td class="num"><b>${P.inr(r.ppt)}</b></td></tr>`;
    // Map and its legend share one column whose height is set by the table beside it
    return `<section class="cc5 vp-ip ${o.map ? 'vp-ipm' : ''}"><div class="c5-h"><div class="c5-ht"><h3>${esc(o.title || 'India performance')}</h3>${o.sub ? `<p class="sub ds-hsub">${esc(o.sub)}</p>` : ''}</div>${o.map ? '' : `<div class="c5-r"><span class="vp-mu">${esc(T.per.label)}</span></div>`}</div>
      <div class="vp-ipb"><div class="vp-mapw"><div class="vp-mapi">${svg}<div class="vp-mapz"><button type="button" class="btn icon" data-act="vpMapZ" data-v="in" aria-label="Zoom in">+</button><button type="button" class="btn icon" data-act="vpMapZ" data-v="out" aria-label="Zoom out">−</button><button type="button" class="btn icon" data-act="vpMapZ" data-v="reset" aria-label="Reset map">${ic('refresh', 14)}</button></div><div class="vp-mapinfo" hidden></div><span class="vp-iplg">Behind<i></i>Ahead of pace</span></div></div><table class="vp-ipt"><thead><tr><th>Cluster</th><th class="num">GMV</th><th class="num">Partnr GMV</th></tr></thead><tbody>${ord.map(tr).join('')}</tbody>
      <tfoot><tr><td><b>${rows.length === 7 ? 'All India' : 'Total'}</b></td><td class="num"><b>${P.inr(T.pg)}</b></td><td class="num"><b>${P.inr(T.ppt)}</b></td></tr></tfoot></table></div></section>`;
  }

  /* 9 Dec user (approved): India performance and Performance by cluster were the same clusters twice. One card, Table or Map.
     Table: the four targets per cluster against where each should be by today (P.vp3T.kRow, the Targets page's own figures).
     Map: click a state (or a cluster in the list) to open that cluster's card beside the map; the cluster is highlighted on the map. */
  const PCK = [['gmv', 'Retail GMV', 1], ['partnr', 'Partnr GMV', 1], ['newc', 'New customers', 0], ['uniq', 'Unique customers', 0]];
  const pcK = (r, kk) => { const N = P.vpNat ? P.vpNat() : null; const c = N && N.cl.find((x) => x.id === r.id); return c && P.vp3T && P.vp3T.kRow ? P.vp3T.kRow(c, kk) : null; };
  const pcF = (v, m) => (m ? P.inr(v) : P.num(Math.round(v)));
  const pcCell = (x, m) => (x ? `<b class="num">${Math.round(x.p * 100)}%</b><small>${pcF(x.a, m)} of ${pcF(x.t, m)}</small>` : '<span class="vp-mu">—</span>');
  function perfCard(rows, T, sorted, th) {
    const view = S.pcV === 'map' ? 'map' : 'table';
    const seg = `<div class="pseg" role="tablist" aria-label="View">${[['table', 'Table'], ['map', 'Map']].map(([v, l]) => `<button type="button" role="tab" aria-selected="${view === v}" class="${view === v ? 'on' : ''}" data-act="vpPcV" data-v="${v}">${l}</button>`).join('')}</div>`;
    const head = `<div class="c5-h"><div class="c5-ht"><h3>Performance by cluster</h3></div><div class="c5-r">${seg}</div></div>`;
    const K = {}; rows.forEach((r) => { K[r.id] = {}; PCK.forEach(([kk]) => { K[r.id][kk] = pcK(r, kk); }); });
    const tot = (kk) => { const xs = rows.map((r) => K[r.id][kk]).filter(Boolean); if (!xs.length) return null; const a = sum(xs, (x) => x.a), t = sum(xs, (x) => x.t), exp = sum(xs, (x) => x.exp); return { a, t, exp, p: exp ? a / exp : 0 }; };
    if (view === 'table') {
      const body = sorted.map((r) => `<tr class="vp-row" data-act="go" data-href="#/vpcm/${r.id}" tabindex="0" title="Open ${esc(r.cm)}’s CM profile"><td><span class="vp-clc"><b>${esc(r.name)}</b><small>${esc(r.cm)} · ${r.ses} SEs</small></span></td>${PCK.map(([kk, , m]) => `<td class="num">${pcCell(K[r.id][kk], m)}</td>`).join('')}<td>${ot(r)}</td><td class="num">${r.crit ? `<b class="neg">${r.crit}</b>` : '<span class="vp-mu">0</span>'}</td></tr>`).join('');
      const foot = `<tr><td><b>${rows.length === 7 ? 'All India' : 'Total'}</b><small>${T.ses} SEs</small></td>${PCK.map(([kk, , m]) => `<td class="num">${pcCell(tot(kk), m)}</td>`).join('')}<td>${ot({ pace: T.pace, gap: T.gmv - T.exp })}</td><td class="num"><b>${T.crit}</b></td></tr>`;
      return `<section class="cc5 vp-pc">${head}<div class="vp-tw ds-tframe"><table class="c5-t vp-t vp-pct"><thead><tr>${th('cm', 'Cluster')}${PCK.map(([, l]) => `<th class="num">${l}</th>`).join('')}${th('pace', 'On track?')}${th('crit', 'Needs attention', 'num')}</tr></thead><tbody>${body}</tbody><tfoot>${foot}</tfoot></table></div><p class="vp-mu vp-pcn">Each target as a share of where it should be by today.</p></section>`;
    }
    const sel = rows.find((r) => r.id === S.pcCl) || null;
    const svg = indiaCard(rows, T, { svgOnly: 1 });
    const list = rows.slice().sort((a, b) => a.pace - b.pace).map((r) => `<button type="button" class="vp-pcl${sel && sel.id === r.id ? ' on' : ''}" data-act="vpPcCl" data-v="${r.id}"><i style="background:${paceFill(r.pace)}"></i><b>${esc(r.name)}</b><span class="num">${Math.round(r.pace * 100)}%</span></button>`).join('');
    const card = sel ? `<div class="vp-pcc"><div class="vp-pcch"><span><b>${esc(sel.name)}</b><small>${esc(sel.cm)} · ${sel.ses} SEs · ${sel.cities} cities</small></span>${ot(sel)}</div>
      <div class="vp-pck">${PCK.map(([kk, l, m]) => { const x = K[sel.id][kk]; if (!x) return ''; const w = Math.max(2, Math.min(100, x.p * 100)); return `<div class="vp-pckr"><span class="l">${l}</span><span class="v num"><b>${Math.round(x.p * 100)}%</b> of pace</span><span class="bar"><i style="width:${w}%"></i><em style="left:100%"></em></span><small>${pcF(x.a, m)} of ${pcF(x.t, m)}</small></div>`; }).join('')}</div>
      <div class="vp-pcca"><button type="button" class="btn sm" data-act="vpPcCl" data-v="">Back to all clusters</button><a class="btn sm" href="#/vpcm/${sel.id}">Open ${esc(sel.name)}</a></div></div>`
      : `<div class="vp-pcc vp-pcc0"><p class="vp-mu">Click a cluster on the map or below to see its four targets.</p><div class="vp-pcls">${list}</div></div>`;
    return `<section class="cc5 vp-pc vp-pcm${sel ? ' has-sel' : ''}" data-sel="${sel ? sel.id : ''}">${head}<div class="vp-pcb"><div class="vp-mapw"><div class="vp-mapi">${svg}<div class="vp-mapz"><button type="button" class="btn icon" data-act="vpMapZ" data-v="in" aria-label="Zoom in">+</button><button type="button" class="btn icon" data-act="vpMapZ" data-v="out" aria-label="Zoom out">−</button><button type="button" class="btn icon" data-act="vpMapZ" data-v="reset" aria-label="Reset map">${ic('refresh', 14)}</button></div><span class="vp-iplg">Behind<i></i>Ahead of pace</span></div></div>${card}</div></section>`;
  }
  P.A.vpPcV = (d) => { S.pcV = d.v; };
  P.A.vpPcCl = (d) => { S.pcCl = d.v || null; };
  P.vpPcPick = (cl) => { if (S.pcV !== 'map') return false; S.pcCl = cl || null; P.render(); return true; };
  P.vpIndiaCard = indiaCard;
  P.vpGeo = { paths: geoPaths, st2cl }; // the state outlines and the state → cluster map, for the Territories pace map
  const vpRoute = (name, title, render, o = {}) => P.route(name, Object.assign({ title, hdr2: true, noPeriod: true, filters: [], render }, o));
  // Same global filters as the CM Overview: period segments + cluster · city · dark store; no line under the greeting
  vpRoute('vpcommand', 'Command Centre', command, { kicker: greet, title: () => '', noPeriod: false, periodSeg: true, filters: ['cluster', 'city', 'store'] }); /* 8 Dec user: "Merge into one": the Executive briefing button is gone; its cards live on the Daily briefing page */
  P.vpBriefLines = () => { command(); return P._vpBrief || { lines: [], at: '' }; }; /* the month cards, for the Daily briefing page */
  P.A.vpBriefGo = (d) => { P.S.modal = null; if (d.href) { location.hash = d.href; return; } P.A.vpEvidence(d); };
  // As VP, the cluster filter lists all 7 clusters (the CM sees only their own)
  const rowF0 = P.rowF; P.rowF = (name) => { const n = name || (P.R && P.R.name); return role === 'vp' && /^vp/.test(n || '') ? ['cluster', 'city', 'store'] : rowF0(name); }; // 25 Nov: global filters on every VP page
  const fCl = P.FOPTS.cluster.opts; P.FOPTS.cluster.opts = () => (role === 'vp' ? CL.map(([id, cm, , , , , , nse]) => [id, clName(id), id === 'NC1' ? D.ses.length + ' SEs' : nse + ' SEs']) : fCl());
  const soon = (what, items) => () => `<div class="vp"><section class="cc5 vp-soon"><span class="vp-soonic">${ic('clock', 20)}</span><div><h3>${what} is being built next</h3><p>This VP module is part of the next build phase. It will cover:</p><ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul></div></section></div>`;
  vpRoute('vpanalytics', 'Sales & Business Analytics', soon('Sales & Business Analytics', ['Revenue, targets, growth and forecasts for All India', 'Cluster, city and dark-store comparisons with drill-downs', 'Customer lifecycle, brands, order health and revenue leakage']));
  vpRoute('vpteam', 'CM & Team Performance', soon('CM & Team Performance', ['CM leaderboard and a detail view for each CM', 'SE health distribution, field productivity and coverage', 'Read-only drill-downs into SEs using the CM views']));
  vpRoute('vpcampaigns', 'Campaigns & Programs', soon('Campaigns & Programs', ['National and local campaigns, with a Create campaign flow', 'CM campaign requests: approve, reject or request changes', 'Campaign results and central incentive programs']));
  vpRoute('vptargets', 'Targets & Incentives', soon('Targets & Incentives', ['National target setting and allocation to clusters, stores and SEs', 'Target-change and incentive-scheme approvals', 'Payout oversight and escalated disputes (waiting on the feature list)']));
  vpRoute('vpactions', 'Action Centre', soon('Action Centre', ['Approvals, escalations and explanation requests in one place', 'Assign corrective actions to CMs and track replies', 'Whether each intervention improved the metric']));
  vpRoute('vpreports', 'Reports & MIS', soon('Reports & MIS', ['National, cluster, CM, customer, order, campaign and incentive reports', 'Weekly and monthly executive summaries', 'Request reports or explanations from CMs and track responses']));
  // Settings in VP view: the CM settings page belongs to the CM; VP settings come later
  const adm = P.routes.admin; if (adm && !adm._vp) { adm._vp = 1; const r0 = adm.render; adm.render = (R) => (role === 'vp' ? soon('VP Settings', ['Your profile and dashboard defaults', 'National rules and thresholds you own', 'Only the settings a VP can change'])() : r0(R)); }

  P.css(`
  body.role-vp .na-hbtn{display:none!important}
  .vp{display:flex;flex-direction:column;gap:40px;min-width:0}
  .vp .num{font-family:Geist,Inter,sans-serif;font-variant-numeric:tabular-nums}
  .vp .pos{color:#0b7a47}.vp .neg{color:#c0322a}.vp-mu{font-size:12.5px;color:#6d7794}
  .vp-k4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
  /* 24 Nov: National business pulse · 6 KPIs, 3 × 2 so every line stays readable */
  .vp-pulse{display:flex;flex-direction:column;gap:12px}.vp-pulse .vp-sh{margin:0}
  .vp .vp-k6{grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
  @media (max-width:900px){.vp .vp-k6{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media (max-width:640px){.vp .vp-k6{grid-template-columns:1fr}}
  .vp-ai{display:flex;flex-direction:column;gap:20px;padding:24px!important;border:1.5px solid transparent!important;background:var(--ai-fill,linear-gradient(110deg,#f3edff,#fdf1e6)) padding-box,linear-gradient(110deg,#d9cdf7,#f3dfb0) border-box!important}
  .vp-aih{display:flex;align-items:center;gap:10px;padding-bottom:4px}.vp-aih h3{margin:0;font-size:18px;font-weight:500;color:#14224a}.vp-aih .vp-mu{margin-left:auto}
  .vp-aiic{width:28px;height:28px;border-radius:8px;display:grid;place-items:center;background:#fff;color:#5b3fb5}
  .vp-ail{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:8px;scrollbar-width:thin;scrollbar-color:#d9cdf7 transparent}.vp-aii{flex:0 0 calc((100% - 36px) / 4);min-width:230px;box-sizing:border-box;scroll-snap-align:start;display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:16px;background:#fff;border:1px solid #e8e2f6;border-radius:10px;box-shadow:0 1px 2px rgba(16,24,40,.04),0 6px 16px -10px rgba(91,63,181,.25)}
  .vp-aid{width:32px;height:32px;border-radius:9px;display:grid;place-items:center;background:#f3effc;color:#5b3fb5;flex:none}
  .vp-ai .vp-aia{margin-top:auto}.vp-aii h4{margin:0;font-size:14px;font-weight:600;color:#14224a;letter-spacing:-.005em}.vp-ai .vp-aii p{flex:1;margin-bottom:6px!important}
  .vp-aii p{margin:0;font-size:13.5px;line-height:1.55;color:#33405e}.vp-aii p b{color:#14224a;font-weight:600}
  .vp-attn .c5-h{margin-bottom:4px}.vp-attn .c6-dn em{font-style:normal;color:#0b7a47;font-weight:500}.vp-clc{display:flex;flex-direction:column;gap:2px}.vp-clc b{font-size:14px;font-weight:600;color:#14224a}
  .vp-ach2{min-width:170px}.vp-ach2 .v{width:44px}
  .vp-two{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:24px;align-items:start}
  .vp-attn .c5-why b{display:block;font-weight:500!important;color:#111a33!important}.vp-attn .ov-tw .c5-t{min-width:0}
  .vp-two2{grid-template-columns:minmax(0,1.9fr) minmax(0,1fr)!important}.vp-two3{grid-template-columns:1fr 1fr!important;align-items:stretch!important}
  .app.app #main table.vp-ipt{border:0!important;border-radius:0!important}
  .vp-lc{display:flex;flex-direction:column;gap:12px;padding:20px!important}
  .vp-orl2{display:flex;flex-direction:column}
  .vp-orw{display:grid;grid-template-columns:36px minmax(0,1fr) auto;gap:12px;align-items:center;padding:12px 0;border-top:1px solid #f0f2f6;text-decoration:none;color:inherit}.vp-orw:first-child{border-top:0;padding-top:2px}
  .vp-orw .t b{display:block;font-size:13.5px;font-weight:500;color:#111a33;line-height:1.35}.vp-orw .t small{display:block;font-size:12px;color:#6d7794;margin-top:2px}
  .vp-orw:hover .t b{color:#163a7f}
  .vp-ori2{width:36px;height:36px;border-radius:9px;display:grid;place-items:center;flex:none}
  .vp-ori2.g{background:#eaf6ef;color:#0b7a47}.vp-ori2.r{background:#fdf1ef;color:#c0322a}.vp-ori2.n{background:#eef3fd;color:#163a7f}
  .vp-chip{display:inline-flex;align-items:center;height:24px;padding:0 10px;border-radius:99px;background:#f2f4f8;font-size:12px;font-weight:500;color:#33405e;white-space:nowrap;max-width:130px;overflow:hidden;text-overflow:ellipsis}
  .vp-qa{display:flex;flex-direction:column;gap:8px}
  .vp-qab{display:grid;grid-template-columns:36px minmax(0,1fr) 14px;gap:12px;align-items:center;padding:8px 12px 8px 8px;border:1px solid #e8ebf1;border-radius:10px;background:#fff;font:inherit;text-align:left;cursor:pointer;color:#9aa3b8}
  .vp-qab b{font-size:13.5px;font-weight:500;color:#111a33}.vp-qab:hover{border-color:#c9d3ea;background:#fafbfd}
  .vp-ip{padding:20px!important;display:flex;flex-direction:column;gap:12px}
  .vp-ipb{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:40px;align-items:center}.vp-map{max-width:400px;justify-self:center}
  .vp-map{width:100%;height:auto}.vp-map path{stroke-width:.5;stroke-linejoin:round}.vp-map path.ln{fill:none;stroke:#fff;stroke-width:.5;stroke-opacity:.45;pointer-events:none}.vp-map g.on{cursor:pointer}.vp-map g.on:hover{opacity:.82}
  .vp-iplg{display:inline-flex;align-items:center;gap:8px;font-size:11.5px;color:#6d7794}.vp-iplg i{width:56px;height:8px;border-radius:99px;background:linear-gradient(90deg,#dbe5f8,#163a7f)}
  .vp-ipt{width:100%;border-collapse:collapse;font-size:13px}
  .vp .vp-ipt th,.vp .vp-ipt td{background:none!important;border-left:0!important;border-radius:0!important;letter-spacing:normal}.vp .vp-ipt th{padding:0 10px 10px!important;font-size:11px!important;letter-spacing:.08em!important;border-bottom:1px solid #e8ebf1!important}.vp .vp-ipt td{padding:9px 10px!important;border-bottom:1px solid #f0f2f6!important}.vp .vp-ipt tfoot td{border-bottom:0!important;border-top:1px solid #e8ebf1!important}.vp .vp-ipt td b{white-space:nowrap}.vp-ipn small{display:block;font-size:11px;color:#8a93a8}.vp-ipn small.neg{color:#c0322a}
  .vp-ipt th{font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#6d7794;text-align:left;padding:0 6px 8px;border-bottom:1px solid #e8ebf1}
  .vp-ipt td{padding:7px 6px;border-bottom:1px solid #f0f2f6;color:#111a33;vertical-align:middle}
  .vp-ipt .num{text-align:right}.vp-ipt td b{font-weight:500}.vp-ipt td small{display:block;font-size:11px;color:#8a93a8}
  .vp-ipt tfoot td{border-bottom:0;border-top:1px solid #e8ebf1}.vp-ipt tfoot b{font-weight:600}
  .vp-ipt .vp-row{cursor:pointer}.vp-ipt .vp-row:hover td{background:#fafbfd}
  .vp-ipn{display:inline-flex;align-items:center;gap:8px;white-space:nowrap}.vp-ipn i{width:10px;height:10px;border-radius:3px;flex:none}
  @media (max-width:1200px){.vp-two2,.vp-two3{grid-template-columns:1fr!important}.vp-ipb{grid-template-columns:1fr}.vp-map{max-width:240px;margin:0 auto}}
  /* 24 Nov: map + legend fill exactly the table's height */
  .vp .vp-ipb{align-items:stretch}.vp .vp-ipb>.vp-ipt{align-self:start}
  .vp-mapw{position:relative;min-height:240px}
  .vp-mapi{position:absolute;inset:0;display:flex;flex-direction:column;align-items:flex-start;gap:10px}
  .vp-mapi .vp-map{flex:1 1 auto;min-height:0;width:100%;height:100%;max-width:none}
  .vp-mapi .vp-iplg{flex:none;margin-left:24px}
  .vp-mapi .vp-map{width:auto!important;max-width:100%}
  .vp-mapi{padding-left:16px}
  .vp .ov-na td.c5-why{white-space:normal!important}.vp .ov-na .c5-t td:first-child b{white-space:normal!important}.vp .ov-na .c5-t{table-layout:fixed;width:100%}.vp .ov-na .c5-t th:nth-child(2){width:19%}.vp .ov-na .c5-t th:nth-child(3){width:35%}.vp .ov-na .c5-t th:nth-child(4){width:16%}
  /* Needs your attention: keep the alert icon before the title (the shared attention style hides title icons) */
  body .app .main .vp .ds-att:not(#ds) :is(h2, h3) .c5-alert svg:not(#ds){display:block!important}
  .vp .ov-nat .n{margin-left:6px;font-weight:600;color:inherit;opacity:.75}
  /* 24 Nov: every briefing card shows 3 lines of text */
  .vp-ai .vp-aii p{min-height:calc(1.55em * 3);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
  @media (max-width:1200px){.vp-mapw{min-height:260px}}
  
.vp-nchp{display:flex;flex-wrap:wrap;gap:8px;margin:2px 0 14px}
  .vp-attn,.vp-or{display:flex;flex-direction:column;gap:12px;padding:20px!important}
  .vp-cnt{display:inline-grid;place-items:center;min-width:26px;height:22px;padding:0 8px;border-radius:99px;background:#fdecea;color:#b42318;font:600 12px Geist,Inter,sans-serif}
  .vp-ql,.vp-orl{display:flex;flex-direction:column}
  .vp-q{display:flex;align-items:center;gap:16px;padding:14px 0;border-top:1px solid #f0f2f6}.vp-q:first-child{border-top:0;padding-top:4px}
  .vp-qm{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}.vp-qm b{font-size:14px;font-weight:500;color:#111a33}
  .vp-qk{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.vp-qd{font-size:13px;line-height:1.5;color:#6d7794}
  .vp-qa{display:flex;gap:8px;flex:none}
  .vp-tag{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:6px;background:#f1f3f7;color:#4a5571;font-size:11.5px;font-weight:600;white-space:nowrap}
  .vp-tag.info{background:#eef3fd;color:#163a7f}.vp-tag.warn{background:#fff4e5;color:#b45309}.vp-tag.crit{background:#fdecea;color:#b42318}.vp-tag.pos{background:#e9f7ef;color:#15803d}
  .vp-ori{display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:14px 0;border-top:1px solid #f0f2f6}.vp-ori:first-child{border-top:0;padding-top:4px}.vp-ori b{font-size:14px;font-weight:500;color:#111a33}
  .vp-empty{display:flex;gap:12px;align-items:flex-start;padding:14px;border-radius:8px;background:#f3faf6;color:#0b7a47}.vp-empty div{display:flex;flex-direction:column;gap:2px}.vp-empty b{color:#111a33;font-size:13.5px}.vp-empty span{font-size:12.5px;color:#5b6478}
  .vp-done{font-size:12.5px;color:#6d7794;padding-top:10px;border-top:1px solid #f0f2f6}.vp-done em{font-style:normal;color:#0b7a47;font-weight:500}
  .vp-sec{display:flex;flex-direction:column;gap:16px}.vp-sh{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}.vp-sh h3{margin:0;font-size:18px;font-weight:500;color:#14224a}
  .vp-tw{background:#fff;border:1px solid #e8ebf1;border-radius:8px;overflow-x:auto;box-shadow:0 1px 2px rgba(16,24,40,.04),0 6px 16px -8px rgba(16,24,40,.1)}
  .vp-t{width:100%;min-width:980px}.vp-t td,.vp-t th{vertical-align:middle}.vp-t td small{display:block;font-size:11.5px;color:#6d7794;margin-top:3px}
  .vp-th{cursor:pointer;white-space:nowrap}.vp-th.on{color:#163a7f!important}
  .vp-row{cursor:pointer}.vp-row:hover td{background:#f8f9fc}.vp-row:focus-visible{outline:2px solid #4f86ef;outline-offset:-2px}
  .vp-t tfoot td{background:#f8f9fc;border-top:1px solid #e8ebf1}
  .vp-who{display:flex;align-items:center;gap:10px}.vp-who>span{display:flex;flex-direction:column}.vp-who b{font-weight:500;color:#111a33}.vp-who .av{width:32px;height:32px}
  .vp-ach{display:flex;align-items:center;gap:10px;min-width:150px}.vp-ach b{width:40px;font-size:13px}.vp-ach .cc-tb{flex:1}
  .vp-ot{display:inline-flex;flex-direction:column;align-items:flex-start;gap:3px}.vp-ot small{font-size:11.5px!important;color:#6d7794;margin:0!important;white-space:nowrap}
  .vp-hw{display:flex;flex-direction:column;gap:4px;min-width:120px}
  .vp-hb{display:flex;height:8px;border-radius:99px;overflow:hidden;background:#f1f3f7;gap:2px}.vp-hb i{display:block;min-width:2px}.vp-hb .g{background:#3fb37f}.vp-hb .y{background:#f1b44c}.vp-hb .r{background:#e3827a}
  .vp-chev{color:#9aa3b8;width:28px}
  .vp-note{display:flex;gap:8px;align-items:center;font-size:12.5px;color:#6d7794}
  .vp-dw{display:flex;flex-direction:column;gap:24px}.vp-p{margin:0;font-size:13.5px;line-height:1.55;color:#33405e}
  .vp-dh{display:flex;align-items:center;gap:14px}.vp-dh .vp-dav{width:56px;height:56px}
  .vp-ds{display:flex;flex-direction:column;gap:10px}.vp-dl{font-size:11.5px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;color:#6d7794}
  .vp-dk{display:grid;grid-template-columns:1fr 1fr;gap:10px}.vp-dk>div{display:flex;flex-direction:column;gap:4px;padding:12px 14px;border-radius:8px;background:#f6f8fc}.vp-dk span{font-size:12.5px;color:#6d7794}.vp-dk b{font-size:16px;font-weight:600;color:#111a33}
  .vp-hwl{display:flex;flex-direction:column;gap:6px}
  .vp-di{display:flex;align-items:center;gap:10px;font-size:13px;color:#33405e;padding:8px 0;border-top:1px solid #f0f2f6}
  .vp-dn{display:flex;gap:8px;align-items:flex-start;font-size:12.5px;color:#6d7794;padding:10px 12px;border-radius:8px;background:#f6f8fc}
  .vp-lk{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:500;color:#163a7f;text-decoration:none}.vp-lk:hover{text-decoration:underline}
  .vp-soon{display:flex;gap:16px;align-items:flex-start;padding:24px!important;max-width:720px}.vp-soon h3{margin:0 0 6px;font-size:18px;font-weight:500;color:#14224a}.vp-soon p{margin:0;font-size:13.5px;color:#6d7794}.vp-soon ul{margin:10px 0 0;padding-left:18px;font-size:13.5px;line-height:1.7;color:#33405e}
  .vp-soonic{width:40px;height:40px;border-radius:8px;background:#eef3fd;color:#163a7f;display:grid;place-items:center;flex:none}
  .vp-mp{min-width:250px;padding:6px!important}.vp-mh{padding:8px 10px 6px;font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#8a93a8}
  .vp-mo{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;padding:9px 10px;border-radius:8px;cursor:pointer;color:#111a33}.vp-mo:hover{background:#f4f6fa}.vp-mo:focus-visible{outline:2px solid #4f86ef}
  .vp-mo>span{flex:1;display:flex;flex-direction:column;gap:1px}.vp-mo b{font-size:13.5px;font-weight:500}.vp-mo small{font-size:12px;color:#6d7794}.vp-mo.on b{color:#163a7f;font-weight:600}.vp-mo>svg{color:#163a7f}
  .vp-msep{height:1px;background:#eceef3;margin:6px 4px}.vp-out{color:#c0322a}.vp-out>svg{color:#c0322a}
  .me-card .av .vp-meav{width:100%;height:100%;border-radius:inherit;object-fit:cover}
  /* 24 Nov · one spacing system for every Command Centre card: 24px padding, 20px from heading to content, 16px between rows */
  .vp section.cc5.vp-lc,.vp section.cc5.vp-attn,.vp section.cc5.vp-ip,.vp section.cc5.vp-ai{padding:24px!important;gap:0!important}
  .vp section.cc5>.c5-h,.vp section.cc5>.vp-aih{margin:0 0 20px!important;padding:0!important;min-height:0}
  .vp .vp-nchp{margin:0 0 16px!important}
  .vp .vp-orw{padding:16px 0}.vp .vp-orw:first-child{padding-top:0}.vp .vp-orw:last-child{padding-bottom:0}.vp .vp-orw .t small{margin-top:4px}
  .vp .vp-lc .vp-qa{gap:12px}.vp .vp-lc .vp-qab{padding:12px 16px 12px 12px;gap:14px}
  @media (max-width:1200px){.vp-k4{grid-template-columns:repeat(2,minmax(0,1fr))}.vp-two{grid-template-columns:1fr}}
  @media (max-width:640px){.vp-k4{grid-template-columns:1fr}.vp-q{flex-direction:column;align-items:flex-start}}
  `);
})();
