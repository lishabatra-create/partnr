/* Module 10 — Targets & Allocation · Module 11 — Incentives & Payouts
   All target splits, gates, thresholds and payout amounts are ILLUSTRATIVE until the client shares scheme documents. */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc;
  const ic = (n, s = 13) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px;vertical-align:-2px" `);
  P.S.tg = P.S.tg || { lvl: 'cluster', store: 'GGN', edits: {}, note: '' };
  P.S.inc = P.S.inc || { week: 'W46', cohort: 'Yellow' };
  P.S.inc.drive = P.S.inc.drive || { gap: null, type: 'opd50', sel: null };

  /* ================= INCENTIVE ENGINE (Phase 4 · item 15 / Phase 6) =================
     Every amount and rule below reads P.cfg — all ILLUSTRATIVE until the client confirms. */
  const cfgAdd = (id, group, label, value, type, o = {}) => { if (!P.CFG[id]) P.CFG[id] = Object.assign({ id, group, label, value, type, owner: 'Central', illustrative: true, effective: 'W46', history: [{ value, week: 'W46', reason: 'Initial value (illustrative)', by: 'System', at: '1 Nov' }] }, o); };
  cfgAdd('gate_blue_pct', 'Gate rules', 'Blue gate: new + reactivated customers', 0.8, 'pct', { note: 'Same rule as Yellow in the SE prototype' });
  cfgAdd('gate_orange_pct', 'Gate rules', 'Orange gate: Partnr sales of target', 0.9, 'pct');
  cfgAdd('drive_budget_week', 'Incentives', 'CM drive budget per week', 25000, 'num', { unit: '₹', owner: 'VP' });
  cfgAdd('drive_cap_spoc', 'Incentives', 'Drive cap per SE per week', 600, 'num', { unit: '₹', owner: 'VP' });
  cfgAdd('drive_gap_pct', 'Incentives', 'Drive runner: gate gap up to', 0.15, 'pct');
  cfgAdd('one_push_pct', 'Incentives', '“One push away”: gap up to', 0.1, 'pct');
  // Monthly gate (client-confirmed 12 Nov 2026: miss it and the SE loses the whole month's incentives). Values illustrative.
  cfgAdd('mgate_risk_pace', 'Gate rules', 'Monthly gate: “at risk” below pace of', 0.7, 'pct', { owner: 'Central' });
  // Client 13 Nov 2026: progress is tracked weekly; incentives are paid monthly, a month later.
  const PAY_RULE = 'Progress is weekly; incentives are paid monthly, a month later (November earnings paid in December).';
  D.drives = D.drives || [];
  const PSLABS = { tracker: [[1, 3200], [1.2, 4800]], milestones: [[1, 600], [1.2, 900]] };
  const FT_SLAB = { n: 49, amt: 3500 }, FT_PER = 150;
  const ORDER_SLABS = [[1500, 20], [3000, 50], [5000, 100]]; // mirrors cfg order_slabs text
  const gateNeed = (s) => (s.cohort === 'Orange' ? P.cfg('gate_orange_pct') : s.cohort === 'Blue' ? P.cfg('gate_blue_pct') : P.cfg('yellow_gate_pct'));
  P.gateNeed = gateNeed;
  const slabOf = (pct, slabs) => slabs.reduce((a, [t, amt]) => (pct >= t ? amt : a), 0);
  const dayOrders = (s) => {
    if (!s._dayOrders) { const r = D.seeded('do' + s.id); const avg = Math.max(3, s.p.lm.orders / 22) * (s.att.status === 'absent' ? 0.8 : 1); s._dayOrders = Array.from({ length: 8 }, () => Math.max(0, Math.round(avg * (0.72 + r() * 0.8)))); }
    return s._dayOrders;
  };
  P.incCalc = (s) => {
    const w = P.wk(); const el = D.week.day - 1 + D.dayProgress; const f = w.len / el;
    const r = D.seeded('mix' + s.id); const hi = 0.06 + r() * 0.08, mid = 0.18 + r() * 0.14; const lo = 1 - hi - mid;
    const avgSlab = lo * ORDER_SLABS[0][1] + mid * ORDER_SLABS[1][1] + hi * ORDER_SLABS[2][1];
    const q = s.p.week.qorders;
    const order = { e: Math.round(q * avgSlab), p: Math.round(q * f * avgSlab), max: Math.max(Math.round(q * f * avgSlab), Math.round((s.wt.opdq || 0) * avgSlab)), label: 'Order slabs ₹20/₹50/₹100', math: `${q} qualifying × avg ₹${avgSlab.toFixed(0)} (slab mix ${Math.round(lo * 100)}/${Math.round(mid * 100)}/${Math.round(hi * 100)}%)` };
    const slabs = PSLABS[P.cfg('partnr_slabs')] || PSLABS.tracker;
    const pp = P.wkAch(s, 'partnr') / Math.max(1, s.wt.partnr); const ppp = pp * f;
    const nextP = slabs.find(([t]) => pp < t);
    const partnr = { e: slabOf(pp, slabs), p: slabOf(ppp, slabs), max: slabs[slabs.length - 1][1], label: `Partnr leg ₹${slabs.map((x) => P.num(x[1])).join(' / ₹')} at ${slabs.map((x) => Math.round(x[0] * 100) + '%').join(' / ')}`, math: `${P.pct(pp)} of week Partnr target · projected ${P.pct(ppp)}`, gap: nextP ? (nextP[0] * s.wt.partnr - P.wkAch(s, 'partnr')) / Math.max(1, s.wt.partnr) : 0, next: nextP ? '₹' + P.num(nextP[1]) + ' at ' + Math.round(nextP[0] * 100) + '%' : null };
    let ft;
    if (P.cfg('ft_incentive') === 'per') { const n = P.wkAch(s, 'firstTime'); ft = { e: n * FT_PER, p: Math.round(n * f) * FT_PER, max: (s.wt.firstTime || 0) * FT_PER, label: `First-time leg ₹${FT_PER} each`, math: `${n} first-time customers × ₹${FT_PER}`, gap: 0 }; }
    else { const n = s.p.mtd.newc; const need = Math.max(1, s.target.newc || 0); const proj = Math.round(n / D.elapsedDays * D.monthDays); ft = { e: n >= need ? FT_SLAB.amt : 0, p: proj >= need ? FT_SLAB.amt : 0, max: FT_SLAB.amt, label: `New-customer bonus ₹${P.num(FT_SLAB.amt)} at the monthly target (${need})`, math: `${n} of ${need} new customers MTD · projected ${proj}`, gap: Math.max(0, need - n) / need, left: Math.max(0, need - n) }; }
    const days = dayOrders(s); const good = days.filter((x) => x >= P.cfg('fair_workday_orders')).length; const share = good / days.length; const fails = share < P.cfg('fair_workday_days_pct');
    const fwd = { good, n: days.length, share, fails, cut: fails ? P.cfg('fair_workday_cut_pct') : 0 };
    const noTarget = s.cohort === 'None';
    const gross = order.e + partnr.e + ft.e; const grossP = order.p + partnr.p + ft.p; const max = order.max + partnr.max + ft.max;
    const gateOpen = s.gate === 'open';
    const earned = noTarget ? 0 : Math.round((gateOpen ? gross : 0) * (1 - fwd.cut) / 10) * 10;
    const projected = noTarget ? 0 : Math.round((s.gate === 'locked' ? 0 : grossP) * (1 - fwd.cut) / 10) * 10;
    const gGap = Math.max(0, gateNeed(s) - s.gatePct);
    const one = P.cfg('one_push_pct');
    const push = noTarget ? null : (s.gate !== 'open' && gGap > 0 && gGap <= one) ? `Gate ${P.pct(gGap)} away` : (partnr.next && partnr.gap > 0 && partnr.gap <= one) ? `Partnr ${partnr.next} is ${P.pct(partnr.gap)} away` : (ft.left != null && ft.left > 0 && ft.left <= 3) ? `${ft.left} new customers to ₹${P.num(FT_SLAB.amt)}` : null;
    return { order, partnr, ft, fwd, earned, projected, onOffer: noTarget ? 0 : max, gross, gateOpen, gGap, push, noTarget };
  };
  const applyIncentives = () => {
    D.ses.forEach((s) => {
      if (s.cohort !== 'None') { const need = gateNeed(s); s.gate = s.gatePct >= need ? 'open' : s.gatePct >= need * 0.7 ? 'atrisk' : 'locked'; }
      const c = P.incCalc(s);
      s.payout = { earned: c.earned, projected: c.projected, onOffer: c.onOffer, comps: { order: c.order, partnr: c.partnr, ft: c.ft }, fwd: c.fwd, push: c.push };
      s.provisional = c.earned;
      const r = D.seeded('lw' + s.id);
      if (!s.lastWeek) { s.lastWeek = {}; P.WKPIS.forEach((k) => { s.lastWeek[k.k] = Math.round((s.wt[k.k] || 0) * (0.62 + r() * 0.6) * s.skill); }); s.lmPayout = Math.round(s.lastPayout * (3.9 + r() * 0.6) / 10) * 10; }
    });
    if (D.weeks && D.weeks[2]) { D.weeks[2].total = P.sum(D.ses, 'provisional'); D.weeks[2].ses = D.ses.filter((s) => s.provisional > 0).length; }
  };
  P.nextWt = (s, k) => { const a = s.lastWeek ? s.lastWeek[k] : 0; const t = s.wt[k] || 0; return Math.round(t * (a >= t ? 1.05 : a < t * 0.7 ? 0.95 : 1)); };
  P.payoutSummary = (s) => {
    const c = s.payout.comps; const lw = s.lastWeek || {};
    return [`*${s.name} · Week ${D.week.no} incentive*`,
      `Last week vs target: ${P.WKPIS.map((k) => `${k.l} ${k.fmt(lw[k.k] || 0)}/${k.fmt(s.wt[k.k] || 0)}`).join(' · ')}`,
      `Earned so far: ₹${P.num(s.payout.earned)} (provisional) · Projected: ₹${P.num(s.payout.projected)} · On offer: ₹${P.num(s.payout.onOffer)}`,
      `Orders ₹${P.num(c.order.e)} · Partnr ₹${P.num(c.partnr.e)} · First-time ₹${P.num(c.ft.e)}${s.payout.fwd.fails ? ` · Fair-workday cut ${P.pct(s.payout.fwd.cut)}` : ''}`,
      `Next week targets: ${P.WKPIS.map((k) => `${k.l} ${k.fmt(P.nextWt(s, k.k))}`).join(' · ')}`,
      s.payout.push ? `One push away: ${s.payout.push}` : null,
      PAY_RULE + ' Earned incentives stay with you if a customer is reassigned.',
      `(Illustrative values — final after week close)`].filter(Boolean).join('\n');
  };
  const baseRecompute = P.recompute;
  P.recompute = () => { baseRecompute(); applyIncentives(); };
  applyIncentives();

  /* ================= TARGETS ================= */
  const TTYPES = [
    { k: 'gmv', l: 'GMV', t: (s) => s.target.gmv, a: (s) => s.p.mtd.gmv, money: 1 },
    { k: 'partnr', l: 'Partnr GMV', t: (s) => s.target.partnr, a: (s) => s.p.mtd.partnr, money: 1 },
    { k: 'orders', l: 'Orders', t: (s) => s.target.orders, a: (s) => s.p.mtd.orders },
    { k: 'newc', l: 'New customers', t: (s) => s.target.newc, a: (s) => s.p.mtd.newc },
    { k: 'react', l: 'Reactivations', t: (s) => s.target.react, a: (s) => s.p.mtd.react },
  ];
  const expShare = D.elapsedDays / D.monthDays;
  const fmtT = (tt, v) => (tt.money ? P.inr(v) : P.num(v));
  const orig = (s) => (s.target0 != null ? s.target0 : s.target.gmv);
  const rollup = (ses) => { const t = P.sum(ses, (s) => s.target.gmv), a = P.sum(ses, (s) => s.p.mtd.gmv); return { n: ses.length, t, o: P.sum(ses, orig), a, gap: Math.max(0, t - a), pace: a / Math.max(1, t * expShare), proj: a / D.elapsedDays * D.monthDays }; };
  const pending = () => D.targetVersions.filter((v) => v.status === 'Pending approval' || v.status === 'Approved');

  P.route('targets', { title: 'Targets & Allocation', periodSeg: true, actions: () => '', /* 3 Dec user: the same period filter as every page (Today, Yesterday, Last 7 days, Week, MTD); Month and MTD show the month targets, the others the week targets */ render: (R) => targets2(R) });
  function targets(R) {
    const tab = R.q.tab || 'overview';
    const pv = pending();
    return `${P.tabs([{ id: 'overview', l: 'Overview' }, { id: 'weekly', l: 'Weekly targets' }, { id: 'allocation', l: 'Allocation', c: Object.keys(P.S.tg.edits).length || '' }, { id: 'history', l: 'Version history', c: pv.length || '', tone: pv.length ? 'crit' : '' }], tab, (id) => '#/targets?tab=' + id)}
      ${tab === 'weekly' ? P.weeklyTargetsView() : tab === 'allocation' ? allocation() : tab === 'history' ? history() : overview()}`;
  }
  function overview() {
    const ses = P.ses(); const r = rollup(ses);
    const cur = D.targetVersions.filter((v) => v.status === 'Published').slice(-1)[0];
    const lvl = P.S.tg.lvl;
    const groups = lvl === 'cluster' ? P.scopeClusters().map((c) => [c.id, c.full, (s) => s.cluster === c.id]) : lvl === 'city' ? D.cities.map((c) => [c.id, c.name, (s) => s.city === c.id]) : D.stores.map((s) => [s.id, s.short, (x) => x.store === s.id]);
    const rows = groups.map(([id, name, f]) => Object.assign({ id, name }, rollup(ses.filter(f)))).filter((x) => x.n);
    // daily progression (cumulative), shaped by the territory trend — sample data
    const tr = D.dailyTrend.slice(-9, -1).map((x) => x.v); const trS = tr.reduce((a, b) => a + b, 0);
    let acc = 0; const cum = tr.map((v) => (acc += r.a * v / trS));
    const days = tr.map((_, i) => String(i + 1) + ' Nov');
    return `
      <div class="grid g5" style="grid-template-columns:repeat(5,minmax(0,1fr))">
        ${P.kpi({ l: 'Total target · Nov', icon: 'target', v: P.inr(r.t), sub: `v${cur ? cur.v : 1} published ${cur ? esc(cur.date) : ''}` })}
        ${P.kpi({ l: 'Achieved MTD', icon: 'rupee', v: P.inr(r.a), prog: r.a / Math.max(1, r.t), marker: expShare, sub: P.pct(r.a / Math.max(1, r.t)) + ' of month' })}
        ${P.kpi({ l: 'Remaining', icon: 'clock', v: P.inr(r.gap), sub: P.inr(todayOf(r.t, r.a)) + ' today · ' + remDays() + ' working days left', info: 'Today = remaining target ÷ remaining working days. For visibility; incentives stay weekly.' })}
        ${P.kpi({ l: 'Current pace', icon: 'activity', v: P.pct(r.pace), d: `<span class="delta ${r.pace >= 1 ? 'up' : 'dn'}">${r.pace >= 1 ? 'Ahead' : 'Behind'}</span>`, sub: 'vs expected by today' })}
        ${P.kpi({ l: 'Projected outcome', icon: 'trendup', v: P.inr(r.proj), sub: P.pct(r.proj / Math.max(1, r.t)) + ' of target · ' + P.illus('Projection — illustrative'), info: 'Straight-line projection: MTD ÷ days elapsed × working days. Not a forecast model.' })}
      </div>
      ${dsTargets()}
      <div class="grid g-21">
        ${P.card({ t: 'Daily progression', sub: 'Cumulative GMV vs straight-line target · sample curve', body: P.ch.line({ labels: days, series: [{ v: cum, c: TGC().primary, area: 1, dots: 1, l: 'Actual' }, { v: days.map((_, i) => r.t / D.monthDays * (i + 1)), c: TGC().targetLine || '#8a96b3', dash: 1, l: 'Target' }], fmt: (v) => P.inr(v), h: 210 }) + P.ch.legend([[TGC().primary, 'Actual (cumulative)'], ['#c9a43a', 'Target to date']]) })}
        ${P.card({ t: 'By target type', sub: 'Month targets from published version', body: TTYPES.map((tt) => { const t = P.sum(ses, tt.t), a = P.sum(ses, tt.a); return `<div class="mb12"><div class="row small"><b>${tt.l}</b><span class="sp"></span><span class="num">${fmtT(tt, a)} <span class="muted">/ ${fmtT(tt, t)}</span></span></div><div class="mt4">${P.prog(a / Math.max(1, t), { marker: expShare, tone: a / Math.max(1, t) < expShare * 0.85 ? 'orange' : '' })}</div></div>`; }).join('') + `<div class="note">Marker = where we should be today. Growth and margin targets ${P.illus('not confirmed')}</div>` })}
      </div>
      ${P.card({ t: 'Attribution', sub: 'Click a row for the target detail', acts: P.pills([['cluster', 'Cluster'], ['city', 'City'], ['store', 'Dark store']], lvl, (id) => `data-act="tgLvl" data-v="${id}"`),
        body: P.table({ id: 'tg-attr-' + lvl, rows, bar: false, sort: { k: 'pace', d: 1 }, rowAct: { act: 'drawer', args: (x) => ({ n: 'tgDetail', kind: lvl, id: x.id }) }, cols: [
          { k: 'name', l: lvl === 'store' ? 'Dark store' : lvl === 'city' ? 'City' : 'Cluster', r: (x) => `<b>${esc(x.name)}</b>` },
          { k: 'n', l: 'SEs', num: 1 }, { k: 't', l: 'Target', num: 1, r: (x) => P.inr(x.t) }, { k: 'a', l: 'Achieved', num: 1, r: (x) => P.inr(x.a) },
          { k: 'gap', l: 'Gap', num: 1, r: (x) => P.inr(x.gap) }, { k: 'pace', l: 'Pace', r: (x) => P.cellBar(x.pace, { marker: 1, rag: 1 }) },
          { k: 'need', l: 'Today', num: 1, tip: 'Remaining target ÷ remaining working days', v: (x) => todayOf(x.t, x.a), r: (x) => (x.gap > 0 ? `<span class="need">${P.inr(todayOf(x.t, x.a), { k: 1 })} today</span>` : '<span class="need ok">Target met</span>') },
          { k: 'proj', l: 'Projected', num: 1, r: (x) => P.inr(x.proj) },
        ] }) })}
      ${monthRoll(ses)}`;
  }
  P.A.tgLvl = (d) => { P.S.tg.lvl = d.v; };

  /* ---- Dark-store targets (client-confirmed 12 Nov 2026): company budget → cluster → dark store → SE.
     Store target = last month's actual × (1 + growth); default growth 12% (client: typically 10–15%). Draft → VP. */
  const DST_G = 12;
  P.S.dst = P.S.dst || { g: {}, split: 'potential', k: 'gmv', open: null, status: 'Draft', at: '' };
  const seLm = (s) => (s.p.lm && s.p.lm.gmv) || Math.round(s.p.pmtd.gmv / Math.max(1, D.elapsedDays) * D.monthDays);
  const r1k = (v) => Math.round(v / 1000) * 1000;
  const dstRows = () => {
    const by = {}; P.ses().forEach((s) => { (by[s.store] = by[s.store] || []).push(s); });
    return Object.keys(by).map((id) => {
      const xs = by[id]; const lm = P.sum(xs, seLm); const g = P.S.dst.g[id] != null ? P.S.dst.g[id] : DST_G;
      const t = r1k(lm * (1 + g / 100)); const a = P.sum(xs, (s) => s.p.mtd.gmv);
      return { id, name: P.storeName(id), ses: xs, n: xs.length, lm, g, t, a, ach: a / Math.max(1, t), pace: a / Math.max(1, t * expShare) };
    }).sort((x, y) => x.pace - y.pace);
  };
  /* Client 13 Nov 2026: SE targets always add up to MORE than the store target (buffer tgt_buffer, 15–20%), and the split
     follows potential, one rule per KPI. "Today" = remaining target ÷ remaining working days (visibility only; incentives stay weekly). */
  const TBUF = () => { const b = +P.cfg('tgt_buffer'); return isFinite(b) ? b : 0.15; };
  const remDays = () => Math.max(1, D.monthDays - Math.floor(D.elapsedDays)); // working days left, today included
  const todayOf = (t, a) => Math.max(0, t - a) / remDays();
  const DST_K = {
    gmv: { l: 'Retail GMV', lm: (s) => seLm(s), mtd: (s) => s.p.mtd.gmv },
    newc: { l: 'New customers', lm: (s) => s.p.lm.newc, mtd: (s) => s.p.mtd.newc },
    react: { l: 'Reactivations', lm: (s) => s.p.lm.react, mtd: (s) => s.p.mtd.react },
    partnr: { l: 'Partnr GMV', lm: (s) => s.p.lm.partnr, mtd: (s) => s.p.mtd.partnr },
    opd: { l: 'Orders per day', lm: (s) => s.p.lm.orders / D.periodDays.lm, mtd: (s) => s.p.mtd.orders },
  };
  const dkMoney = (k) => k === 'gmv' || k === 'partnr';
  const dkRound = (k, v) => (dkMoney(k) ? r1k(v) : k === 'opd' ? Math.round(v * 10) / 10 : Math.round(v));
  const dkFmt = (k, v) => (dkMoney(k) ? P.inr(v) : k === 'opd' ? (+v).toFixed(1) + '/day' : P.num(Math.round(v)));
  const dkToday = (k, v) => (dkMoney(k) ? P.inr(v) : P.num(Math.ceil(v)) + (k === 'opd' ? ' orders' : ''));
  const dstStoreT = (r, k) => (k === 'gmv' ? r.t : dkRound(k, P.sum(r.ses, DST_K[k].lm) * (1 + r.g / 100)));
  let CB = null; // customers per SE, rebuilt on every render of the card
  const custBase = () => { const m = {}; const ia = +P.cfg('inactive_days') || 60; D.mechanics.forEach((x) => { if (!x.se) return; const c = m[x.se] || (m[x.se] = { n: 0, ina: 0 }); c.n++; if (x.lastOrderDays != null && x.lastOrderDays > ia) c.ina++; }); return m; };
  const dstSplit = (r, k = 'gmv') => {
    const K = DST_K[k]; const mode = P.S.dst.split; const cb = CB || (CB = custBase()); const ia = +P.cfg('inactive_days') || 60;
    const pool = dstStoreT(r, k) * (1 + TBUF());
    const xs = r.ses.map((s) => ({ s, c: cb[s.id] || { n: 0, ina: 0 }, lm: K.lm(s) || 0, ret: seLm(s), ps: s.p.lm.partnr / Math.max(1, s.p.lm.gmv) }));
    const avg = (f) => xs.reduce((a, x) => a + f(x), 0) / Math.max(1, xs.length);
    const aLm = avg((x) => x.lm), aN = avg((x) => x.c.n), aI = avg((x) => x.c.ina), aPs = avg((x) => x.ps), aRet = avg((x) => x.ret), sLm = xs.reduce((a, x) => a + x.lm, 0);
    const hi = (v, a) => v > a * 1.15, lo = (v, a) => v < a * 0.85;
    const w = xs.map((x) => (mode === 'equal' ? 1 : mode === 'share' ? Math.max(0.01, x.lm)
      : k === 'newc' ? Math.min(1.8, Math.max(0.5, aN / Math.max(1, x.c.n))) // few customers → more new-customer target
      : k === 'react' ? Math.max(1, x.c.ina) // proportional to the inactive base
      : k === 'partnr' ? Math.max(1, x.ret) * Math.max(0.04, 0.32 - x.ps) // high regular business, low Partnr → biggest opportunity
      : Math.max(0.01, x.lm) * (1 + Math.min(0.5, Math.max(0.04, 0.15 * Math.pow(aLm / Math.max(0.01, x.lm), 1.2)))))); // smaller growth % for high performers
    const W = w.reduce((a, b) => a + b, 0) || 1;
    return xs.map((x, i) => {
      const v = dkRound(k, pool * w[i] / W); const g = x.lm > 0 ? v / x.lm - 1 : 0; const gp = (g >= 0 ? '+' : '−') + Math.abs(Math.round(g * 100)) + '%';
      const why = mode === 'equal' ? `Equal share of ${xs.length} SEs`
        : mode === 'share' ? `${P.pct(x.lm / Math.max(0.01, sLm))} of the store's ${K.l.toLowerCase()} last month`
        : k === 'newc' ? (lo(x.c.n, aN) ? `Few customers: ${x.c.n} → more new customers` : hi(x.c.n, aN) ? `Large base: ${x.c.n} customers → fewer new` : `Average base: ${x.c.n} customers`)
        : k === 'react' ? (hi(x.c.ina, aI) ? `Large inactive base: ${x.c.ina} customers → more reactivation` : lo(x.c.ina, aI) ? `Small inactive base: ${x.c.ina} customers → less reactivation` : `Inactive base: ${x.c.ina} customers (no order in ${ia} days)`)
        : k === 'partnr' ? (x.ps < Math.min(0.12, aPs * 0.9) || (lo(x.ps, aPs) && !lo(x.ret, aRet)) ? `Retail ${P.inr(x.ret)}, Partnr only ${P.pct(x.ps)} → more Partnr` : x.ps > Math.max(0.2, aPs * 1.1) || hi(x.ps, aPs) ? `Partnr already ${P.pct(x.ps)} of retail → smaller push` : `Retail ${P.inr(x.ret)}, Partnr ${P.pct(x.ps)} → room to grow`)
        : hi(x.lm, aLm) ? `Already high: ${dkFmt(k, x.lm)} last month → ${gp} growth` : lo(x.lm, aLm) ? `Low base: ${dkFmt(k, x.lm)} last month → ${gp} room to grow` : `${dkFmt(k, x.lm)} last month → ${gp} growth`;
      const a = K.mtd(x.s); const mt = k === 'opd' ? v * D.monthDays : v;
      return { s: x.s, v, why, today: todayOf(mt, a), mtd: k === 'opd' ? a / Math.max(1, D.elapsedDays) : a };
    });
  };
  const dstPanel = (r) => {
    const k = P.S.dst.k || 'gmv'; const sp = dstSplit(r, k); const st = dstStoreT(r, k); const sum = sp.reduce((a, x) => a + x.v, 0);
    return `<div class="dst-sph">${P.pills(Object.keys(DST_K).map((x) => [x, DST_K[x].l]), k, (id) => `data-act="dstK" data-v="${id}"`)}<span class="sp"></span>
      <span class="dst-buf" title="SE targets always add up to more than the store target. Buffer ${P.pct(TBUF())} (Settings)">Store target <b>${dkFmt(k, st)}</b><span class="faint">·</span>SE targets add up to <b>${dkFmt(k, sum)}</b><span class="dst-bufc">+${P.pct(sum / Math.max(0.01, st) - 1)} buffer</span></span></div>
      <table class="t dst-st"><thead><tr><th>SE</th><th class="num">${k === 'opd' ? 'Target' : 'Nov target'}</th><th class="num">Share</th><th class="num">${k === 'opd' ? 'Now' : 'MTD'}</th><th class="num" title="Remaining target ÷ ${remDays()} working days left. Incentives stay weekly.">Today</th><th>Why</th></tr></thead><tbody>
      ${sp.map((x) => `<tr><td>${esc(x.s.name)}</td><td class="num"><b>${dkFmt(k, x.v)}</b></td><td class="num">${P.pct(x.v / Math.max(0.01, sum))}</td><td class="num">${dkFmt(k, x.mtd)}</td><td class="num">${x.today > 0 ? dkToday(k, x.today) : '<span class="dst-pc pos"><i></i>Met</span>'}</td><td class="dst-why" title="${esc(x.why)}">${esc(x.why)}</td></tr>`).join('')}
      </tbody></table>`;
  };
  const paceTxt = (p) => (p >= 1 ? '<span class="dst-pc pos"><i></i>On pace</span>' : p >= 0.9 ? `<span class="dst-pc warn"><i></i>Slightly behind · ${P.pct(p)}</span>` : `<span class="dst-pc neg"><i></i>Behind pace · ${P.pct(p)}</span>`);
  function dsTargets() {
    CB = null;
    const st = P.S.dst; const rows = dstRows(); const sub = st.status === 'Submitted';
    const lm = P.sum(rows, 'lm'), t = P.sum(rows, 't'), a = P.sum(rows, 'a'), n = P.sum(rows, 'n');
    const seT = {}; rows.forEach((r) => { seT[r.id] = dstSplit(r, 'gmv').reduce((x, y) => x + y.v, 0); }); const seTot = Object.values(seT).reduce((x, y) => x + y, 0);
    const budget = P.sum(P.ses(), (s) => s.target.gmv); const diff = t - budget;
    const low = rows.filter((r) => r.pace < 0.9).length; const edited = Object.keys(st.g).length;
    const tdTip = `Remaining target ÷ ${remDays()} working days left. For visibility; incentives stay weekly.`;
    const rowH = (r) => {
      const tip = dstSplit(r, 'gmv').map((x) => x.s.name.split(' ')[0] + ' ' + P.inr(x.v)).join(' · ');
      return `<tr class="${r.pace < 0.9 ? 'dst-low' : ''}"><td><b>${esc(r.name)}</b></td><td class="num">${r.n}</td><td class="num">${P.inr(r.lm)}</td>
        <td class="num"><span class="dst-g"><input class="inp" type="number" min="0" max="50" step="1" value="${r.g}" data-ch="dstG" data-id="${r.id}" ${sub ? 'disabled' : ''} aria-label="Growth % for ${esc(r.name)}"><em>%</em></span></td>
        <td class="num"><b>${P.inr(r.t)}</b></td><td class="num" title="Sum of SE targets: store target + ${P.pct(seT[r.id] / Math.max(1, r.t) - 1)} buffer">${P.inr(seT[r.id])}</td><td class="num">${P.inr(r.a)}</td>
        <td><div class="dst-bar">${P.prog(r.ach, { marker: expShare, title: P.inr(r.a) + ' of ' + P.inr(r.t) })}<span>${P.pct(r.ach)}</span></div></td>
        <td class="num" title="${esc(tdTip)}">${r.t > r.a ? P.inr(todayOf(r.t, r.a), { k: 1 }) : '<span class="dst-pc pos"><i></i>Met</span>'}</td>
        <td>${paceTxt(r.pace)}</td>
        <td class="num"><button type="button" class="btn xs" data-act="dstOpen" data-id="${r.id}" title="${esc(tip)}" aria-expanded="${st.open === r.id}">${st.open === r.id ? 'Hide' : 'Split'}</button></td></tr>
        ${st.open === r.id ? `<tr class="dst-sp"><td colspan="11">${dstPanel(r)}</td></tr>` : ''}`;
    };
    return P.card({ cls: 'dst', t: 'Dark-store targets · November', acts: sub ? P.badge('Submitted · ' + esc(st.at), 'gold', 1) : P.badge('Draft', '', 1),
      body: `<div class="dst-hero"><span class="dst-v">${P.inr(t)}</span><span class="badge ${low ? 'crit' : 'pos'}">${low ? low + ' of ' + rows.length + ' stores below pace' : 'All stores on pace'}</span><span class="muted small">last month + growth · SE targets carry a +${P.pct(TBUF())} buffer</span></div>
        <div class="tbl-wrap"><div class="tscroll" style="--tmax:520px"><table class="t dst-t"><thead><tr><th>Dark store</th><th class="num">SEs</th><th class="num">Last month</th><th class="num">Growth</th><th class="num">Nov target</th><th class="num" title="Store target + ${P.pct(TBUF())} buffer, split across SEs">SE targets</th><th class="num">MTD</th><th>Achieved</th><th class="num" title="${esc(tdTip)}">Today</th><th>Pace</th><th class="num"><span class="sr">Split to SEs</span></th></tr></thead><tbody>
        ${rows.map(rowH).join('')}
        <tr class="tot"><td>Cluster total</td><td class="num">${n}</td><td class="num">${P.inr(lm)}</td><td class="num">${P.pct(t / Math.max(1, lm) - 1)}</td><td class="num"><b>${P.inr(t)}</b></td><td class="num">${P.inr(seTot)}</td><td class="num">${P.inr(a)}</td>
          <td><div class="dst-bar">${P.prog(a / Math.max(1, t), { marker: expShare })}<span>${P.pct(a / Math.max(1, t))}</span></div></td><td class="num">${t > a ? P.inr(todayOf(t, a), { k: 1 }) : ''}</td><td>${paceTxt(a / Math.max(1, t * expShare))}</td><td></td></tr>
        </tbody></table></div></div>
        <div class="dst-foot"><span class="muted small">Split to SEs</span>${P.pills([['potential', 'By potential'], ['share', 'By last month’s share'], ['equal', 'Equal']], st.split, (id) => `data-act="dstSplit" data-v="${id}"`)}
          <span class="muted small" title="Cluster budget from the published November version">vs cluster budget ${P.inr(budget)} · <b class="${Math.abs(diff) < 1000 ? '' : diff > 0 ? 'pos' : 'neg'}">${Math.abs(diff) < 1000 ? 'matches' : (diff > 0 ? '▲ ' : '▼ ') + P.inr(Math.abs(diff)) + (diff > 0 ? ' above' : ' below')}</b> ${P.illus()}</span><span class="sp"></span>
          ${sub ? `<button type="button" class="btn sm" data-act="dstEdit">${P.ic('edit')}Edit draft</button>` : `${edited ? `<button type="button" class="btn sm" data-act="dstReset">${P.ic('undo')}Reset</button>` : ''}<button type="button" class="btn sm primary" data-act="dstSubmit" title="Goes to ${esc(D.manager.reportsTo.name)} (VP)">${P.ic('send')}Submit for approval</button>`}</div>
        ${st.split === 'potential' ? `<div class="dst-rule muted small" title="New customers go where SEs have few customers · reactivations follow the inactive base (no order in ${+P.cfg('inactive_days') || 60} days) · Partnr goes where retail is high but Partnr low · growth % is smaller for high performers">${ic('info', 12)} By potential, one rule per KPI. Open a store to see each SE's why.</div>` : ''}` });
  }
  P.C.dstG = (v, el) => { const n = Math.max(0, Math.min(50, Math.round(+v))); if (isNaN(n) || n === DST_G) delete P.S.dst.g[el.dataset.id]; else P.S.dst.g[el.dataset.id] = n; };
  P.A.dstOpen = (d) => { P.S.dst.open = P.S.dst.open === d.id ? null : d.id; };
  P.A.dstSplit = (d) => { P.S.dst.split = ['equal', 'share'].includes(d.v) ? d.v : 'potential'; };
  P.A.dstK = (d) => { P.S.dst.k = DST_K[d.v] ? d.v : 'gmv'; };
  P.A.dstReset = () => { P.S.dst.g = {}; };
  P.A.dstEdit = () => { P.S.dst.status = 'Draft'; P.S.dst.at = ''; };
  P.A.dstSubmit = () => {
    const rows = dstRows(); const st = P.S.dst; st.status = 'Submitted'; st.at = 'Today ' + P.clock();
    P.log('Submitted dark-store targets (' + rows.length + ' stores · ' + P.inr(P.sum(rows, 't')) + ') to ' + D.manager.reportsTo.name);
    P.toast('Dark-store targets sent to ' + esc(D.manager.reportsTo.name) + ' for approval');
  };

  // Monthly view = roll-up of weekly targets (weeks overlapping November)
  function monthRoll(ses) {
    const k = P.S.wkk || 'gmv'; const d = P.WKPIS.find((x) => x.k === k) || P.WKPIS[0];
    const wt = P.wkSum(ses, k); const lw = P.sum(ses, (s) => (s.lastWeek || {})[k] || 0); const nx = P.sum(ses, (s) => P.nextWt(s, k)); const ach = P.sum(ses, (s) => P.wkAch(s, k));
    const rows = [
      { w: 'W44', l: '1–2 Nov (2 of 7 days)', t: wt * 2 / 7, a: lw * 0.27, st: 'Closed' },
      { w: 'W45', l: '3–9 Nov', t: wt, a: lw, st: 'Closed' },
      { w: 'W46', l: P.wk().from + ' – ' + P.wk().to, t: wt, a: ach, st: 'This week · ' + P.wk().label.split(' · ')[1] },
      { w: 'W47', l: 'Next week', t: nx, a: null, st: 'Proposed' },
      { w: 'W48', l: '23–30 Nov', t: nx, a: null, st: 'Proposed' },
    ];
    const tot = rows.reduce((x, r) => x + r.t, 0), totA = rows.reduce((x, r) => x + (r.a || 0), 0);
    return P.card({ t: 'Monthly view · roll-up of weeks', sub: 'November target = sum of weekly SE targets · week length ' + P.wk().len + ' days ' + P.cfgBadge('week_len'), acts: P.pills(P.WKPIS.map((x) => [x.k, x.l]), k, (id) => `data-act="wkKpi" data-v="${id}"`),
      body: `<div class="tbl-wrap"><div class="tscroll"><table class="t"><thead><tr><th>Week</th><th>Dates</th><th class="num">Week target</th><th class="num">Achieved</th><th>Progress</th><th>Status</th></tr></thead><tbody>
        ${rows.map((r) => `<tr><td class="b">${r.w}</td><td>${esc(r.l)}</td><td class="num">${d.fmt(Math.round(r.t))}</td><td class="num">${r.a == null ? '—' : d.fmt(Math.round(r.a))}</td><td style="min-width:140px">${r.a == null ? '' : P.cellBar(r.a / Math.max(1, r.t), { rag: 1 })}</td><td>${P.badge(esc(r.st), r.st === 'Proposed' ? 'out' : r.st === 'Closed' ? '' : 'info')}</td></tr>`).join('')}
        <tr class="tot"><td>November</td><td>Roll-up</td><td class="num">${d.fmt(Math.round(tot))}</td><td class="num">${d.fmt(Math.round(totA))}</td><td>${P.cellBar(totA / Math.max(1, tot), { rag: 1 })}</td><td>${P.needB ? `<span class="need">need ${d.short ? d.short((tot - totA) / Math.max(1, D.monthDays - D.elapsedDays)) : P.num(Math.ceil((tot - totA) / Math.max(1, D.monthDays - D.elapsedDays)))}/day</span>` : ''}</td></tr>
      </tbody></table></div></div><div class="note mt8">Weekly targets live in <a href="#/targets?tab=weekly">Weekly targets</a>. Proposed weeks follow ${esc(P.cfg('derived_target_formula'))} ${P.illus()}</div>` });
  }
  function allocation() {
    const st = P.S.tg; const scope = P.geoSes();
    const stores = D.stores.filter((s) => P.geoOK(s));
    if (!stores.find((s) => s.id === st.store)) st.store = (stores[0] || {}).id;
    const ses = scope.filter((s) => s.store === st.store);
    const delta = Object.entries(st.edits).reduce((a, [id, v]) => a + (v - D.seById[id].target.gmv), 0);
    const edited = Object.keys(st.edits).length;
    const tree = P.scopeClusters().map((c) => { const cs = scope.filter((s) => s.cluster === c.id); return `<div class="li" style="padding:8px 0"><div class="lm"><div class="lt">${esc(c.full)}</div><div class="ls">${D.cities.filter((x) => x.cluster === c.id).map((x) => esc(x.name) + ' ' + P.inr(P.sum(scope.filter((s) => s.city === x.id), (s) => s.target.gmv))).join(' · ')}</div></div><b class="num">${P.inr(P.sum(cs, (s) => s.target.gmv))}</b></div>`; }).join('');
    const rows = ses.map((s) => ({ id: s.id, s, t: s.target.gmv, a: s.p.mtd.gmv, hist: s.p.lm.gmv }));
    const pend = D.targetVersions.find((v) => v.status === 'Pending approval');
    return `
      <div class="grid g-12">
        ${P.card({ t: 'Territory target', sub: 'Set by VP · Nov', body: `<div class="kpi"><div class="kv">${P.inr(P.sum(scope, (s) => s.target.gmv))}</div><div class="kf">${scope.length} SEs · ${stores.length} dark stores</div></div><div class="divider"></div>${tree}<div class="note mt8">${P.permBadge('target.total')} Territory total changes go to VP of Sales.</div>` })}
        ${P.card({ t: 'Adjust SE targets', sub: 'Proposed split = current published split. Weighting rules not confirmed — no formula applied.', acts: `<select class="inp" style="height:32px;width:auto" data-ch="tgStore" aria-label="Dark store">${stores.map((s) => `<option value="${s.id}" ${s.id === st.store ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select>`,
          body: `${pend && !edited ? P.err(`Revision v${pend.v} is with VP: “${esc(pend.note)}”. You can still prepare another change.`, 'info') : ''}
          <div class="tbl-wrap mt8"><div class="tscroll" style="--tmax:420px"><table class="t"><thead><tr><th>SE</th><th class="num">Last month</th><th class="num">MTD</th><th class="num">Current target</th><th class="num">Proposed</th><th class="num">Change</th><th class="num" title="Remaining target ÷ remaining working days">Today</th><th>Target basis</th></tr></thead><tbody>
          ${rows.map((r) => { const e = st.edits[r.id]; const v = e != null ? e : r.t; return `<tr><td>${P.who(r.s)}</td><td class="num">${P.inr(r.hist)}</td><td class="num">${P.inr(r.a)}</td><td class="num">${P.inr(r.t)}</td><td class="num"><input class="inp" style="height:30px;width:110px;text-align:right" inputmode="numeric" id="tge-${r.id}" data-in="tgEdit" data-id="${r.id}" value="${v}" aria-label="Proposed target for ${esc(r.s.name)}"></td><td class="num">${e != null && e !== r.t ? `<b class="${e > r.t ? 'pos' : 'neg'}">${e > r.t ? '+' : '−'}${P.inr(Math.abs(e - r.t))}</b>` : '<span class="faint">—</span>'}</td><td class="num">${(() => { const g = todayOf(v, r.a); return g > 0 ? `<span class="need">${P.inr(g, { k: 1 })} today</span>` : '<span class="need ok">Met</span>'; })()}</td><td class="small">${esc(r.s.wtBasis || '—')}</td></tr>`; }).join('')}
          </tbody></table></div></div>
          <div class="row wrap mt12" style="align-items:center">
            <span class="badge ${delta === 0 ? 'pos' : 'warn'}">${delta === 0 ? 'Balanced — total unchanged' : (delta > 0 ? 'Over-allocated by ' : 'Unallocated ') + P.inr(Math.abs(delta), { full: 1 })}</span>
            <span class="muted small">${edited} SE${edited === 1 ? '' : 's'} changed · rebalance manually so the total stays the same</span><span class="sp"></span>
            ${edited ? P.btn('Reset', { act: 'tgReset', icon: 'undo' }) : ''}
            <button class="btn primary" data-act="tgSubmit" ${!edited || delta !== 0 ? 'disabled' : ''} title="${delta !== 0 ? 'Total must stay unchanged' : ''}">${P.ic('send')}Submit revision</button>
          </div>
          <div class="fld mt12"><label for="tg-note">Reason for change</label><input class="inp" id="tg-note" data-in="tgNote" value="${esc(st.note)}" placeholder="e.g. Move target from Sonipat to Gurgaon after store opening"></div>
          <div class="note mt8">${P.permBadge('target.adjust')} SE targets publish after VP approval.</div>` })}
      </div>`;
  }
  P.C.tgStore = (v) => { P.S.tg.store = v; };
  P.I.tgEdit = (v, el) => { const n = +String(v).replace(/[^\d]/g, ''); const s = D.seById[el.dataset.id]; if (!v || isNaN(n) || n === s.target.gmv) delete P.S.tg.edits[s.id]; else P.S.tg.edits[s.id] = n; };
  P.I.tgNote = (v) => { P.S.tg.note = v; return false; };
  P.A.tgReset = () => { P.S.tg.edits = {}; };
  P.A.tgSubmit = () => {
    const st = P.S.tg; const ids = Object.keys(st.edits); if (!ids.length) return;
    const delta = ids.reduce((a, id) => a + st.edits[id] - D.seById[id].target.gmv, 0);
    if (delta !== 0) { P.toast('Rebalance first — total must stay the same', { err: 1 }); return; }
    const v = Math.max(...D.targetVersions.map((x) => x.v)) + 1;
    D.targetVersions.push({ v, date: '10 Nov', by: D.manager.name, note: st.note || `Rebalance ${ids.length} SE targets in ${P.storeName(st.store)}`, status: 'Pending approval', changes: Object.assign({}, st.edits) });
    P.log('Submitted target revision v' + v);
    st.edits = {}; st.note = '';
    P.toast('Revision v' + v + ' sent to ' + esc(D.manager.reportsTo.name), { link: ['View', '#/targets?tab=history'] });
  };
  function history() {
    const vs = D.targetVersions.slice().reverse();
    return `${P.card({ t: 'Versions', sub: 'Approval flow: Manager → VP (SE / store split) → VP of Sales (territory total)', body: `<div class="list">${vs.map((v) => {
      const ch = v.changes ? Object.entries(v.changes) : [];
      const tone = { Published: 'pos', 'Pending approval': 'gold', Approved: 'info', Superseded: 'out', Rejected: 'crit' }[v.status];
      return `<div class="li" style="align-items:flex-start"><span class="av">v${v.v}</span><div class="lm"><div class="lt"><span>${esc(v.note)}</span>${P.badge(v.status, tone)}</div><div class="ls">${esc(v.by)} · ${esc(v.date)}</div>
        ${ch.length ? `<div class="small mt4">${ch.map(([id, n]) => `${esc(D.seById[id].name)}: ${P.inr(D.seById[id].target0 != null && v.status === 'Published' ? D.seById[id].target0 : D.seById[id].target.gmv)} → <b>${P.inr(n)}</b>`).join(' · ')}</div>` : ''}</div>
        <div class="row gap4">${v.status === 'Pending approval' ? `<button class="btn sm" data-act="tgApprove" data-v="${v.v}" title="Simulates the VP's decision">${P.ic('check')}Mark approved (demo)</button><button class="btn sm ghost danger" data-act="tgWithdraw" data-v="${v.v}">Withdraw</button>` : ''}${v.status === 'Approved' ? `<button class="btn sm primary" data-act="tgPublish" data-v="${v.v}">${P.ic('send')}Publish</button>` : ''}</div></div>`;
    }).join('')}</div>` })}
      ${P.card({ t: 'Audit', body: P.timeline(D.audit.filter((a) => /target|revision/i.test(a.what)).map((a) => ({ t: a.at.replace('Today ', ''), h: `<b>${esc(a.what)}</b><div class="muted small">${esc(a.by)}</div>` }))) || P.empty('No target changes yet') })}`;
  }
  const findV = (n) => D.targetVersions.find((x) => x.v === +n);
  P.A.tgApprove = (d) => { const v = findV(d.v); if (!v) return; v.status = 'Approved'; v.approvedBy = D.manager.reportsTo.name; P.log('Target revision v' + v.v + ' approved by ' + D.manager.reportsTo.name, D.manager.reportsTo.name); P.toast('Approved (demo) — ready to publish'); };
  P.A.tgWithdraw = (d) => { const v = findV(d.v); if (!v) return; v.status = 'Rejected'; v.note += ' (withdrawn)'; P.log('Withdrew target revision v' + v.v); P.toast('Revision withdrawn'); };
  P.A.tgPublish = (d) => {
    const v = findV(d.v); if (!v) return;
    Object.entries(v.changes || {}).forEach(([id, n]) => {
      const s = D.seById[id]; if (s.target0 == null) s.target0 = s.target.gmv;
      const r = n / s.target.gmv; s.target.gmv = n; s.target.partnr = Math.round(s.target.partnr * r / 1000) * 1000;
      Object.values(s.p).forEach((q) => { q.tgt = Math.round(q.tgt * r); q.ptgt = Math.round(q.ptgt * r); });
      s.pace = s.p.mtd.gmv / Math.max(1, s.p.mtd.tgt); s.ach = s.p.mtd.gmv / s.target.gmv;
      P.recompute();
    });
    D.targetVersions.forEach((x) => { if (x.status === 'Published') x.status = 'Superseded'; });
    v.status = 'Published'; v.date = '10 Nov';
    P.log('Published target revision v' + v.v);
    P.toast('v' + v.v + ' published · progress recalculated for ' + Object.keys(v.changes || {}).length + ' SEs');
  };
  /* 19 Nov user: drawer for a Progress breakdown row — compact KPI cards in the page’s card style, the page’s progress bar,
     daily progression as bars, an AI read-out (what is happening · what to do) instead of the historical comparison */
  P.drawers.tgDetail = (a) => {
    const kind = a.kind || 'se'; const id = a.id || 'SE-0217';
    const ses = kind === 'se' ? [D.seById[id]].filter(Boolean) : D.ses.filter((s) => s[kind] === id);
    const name = kind === 'se' ? (ses[0] || {}).name : kind === 'store' ? (D.storeById[id] || {}).name : kind === 'city' ? (D.cityById[id] || {}).name : (D.clusterById[id] || {}).full;
    const L = MK[TSPAN()]; const m = L.find((x) => x.k === (a.k || P.S.tg.k)) || L[0]; const mM = MK.month.find((x) => x.k === m.k) || MK.month[0];
    const T = kind !== 'se'; const x = agg(ses, m, T); const e = expNow(); const wk = TSPAN() === 'week'; const left = dLeft();
    /* 22 Dec user: the drawer's numbers use the Figma KPI component (Final · KPIs), like the page */
    const tone = (g) => (g >= 0 ? 'good' : g >= -0.15 ? 'warn' : 'bad'); const stL = (g) => (g >= 0 ? 'On pace' : g >= -0.15 ? 'Slightly behind' : 'Behind pace');
    const kc = (l, v, foot, o) => { o = o || {}; return `<div class="kx kx-s tg3-kx"><span class="kx-h"><span class="kx-l"><span>${l}</span></span></span><span class="kx-b"><span class="kx-v"><b class="kx-num">${v}</b>${o.of ? `<span class="kx-of">${o.of}</span>` : ''}</span>${o.bar != null ? `<span class="kx-bar ${o.bt || ''}" role="img" aria-label="${Math.round(o.bar * 100)}% of target"><i style="width:${Math.max(0, Math.min(100, o.bar * 100)).toFixed(1)}%"></i></span>` : ''}<span class="kx-f">${o.st ? `<span class="kx-st ${o.bt}">${o.st}</span>` : ''}<span class="kx-note">${foot}</span></span></span></div>`; };
    const kpis = `<div class="tg3-dk">
      ${kc('Target', fmtM(m, x.t), !T && ses[0] ? esc(ses[0].wtBasis) : `${{ store: 'Dark-store', city: 'City', cluster: 'Cluster' }[kind] || 'Territory'} target · ${spanL()}`)}
      ${kc('Achieved', fmtM(m, x.a), `${P.pct(x.ach)} done · ${P.pct(e)} expected by now`, { of: '/ ' + fmtM(m, x.t), bar: x.ach, bt: tone(x.g) })}
      ${kc('Expected finish', P.pct(1 + x.g), `${fmtM(m, x.proj)} at today’s pace`, { st: stL(x.g), bt: tone(x.g) })}
      ${kc('Needed per day', x.t > x.a ? fmtM(m, x.need) : 'Met', x.t > x.a ? `for the ${P.num(Math.ceil(left))} working day${Math.ceil(left) === 1 ? '' : 's'} left` : 'Target already reached')}
    </div>`;
    // AI read-out from the same numbers
    const dc = dailyChart(ses, m, 190, T); const ds = dc.full; const last3 = ds.slice(-3), earlier = ds.slice(0, -3);
    const avg = (xs) => (xs.length ? P.sum(xs, (d) => d.v) / xs.length : 0); const tr = earlier.length ? avg(last3) / Math.max(1, avg(earlier)) - 1 : 0;
    const happ = [`${esc(name || id)} has <b>${fmtM(m, x.a)}</b> of <b>${fmtM(m, x.t)}</b> (${P.pct(x.ach)}) with ${P.pct(e)} of the ${wk ? 'week' : 'month'} gone, so it is heading to <b style="color:${gCol(x.g)}">${P.pct(1 + x.g)}</b> of target.`];
    if (earlier.length) happ.push(`Over the last ${P.num(last3.length)} working days ${esc(m.l)} averaged <b>${fmtM(m, avg(last3))}</b> a day, ${Math.abs(tr) < 0.03 ? 'about the same as' : `${P.pct(Math.abs(tr))} ${tr > 0 ? 'above' : 'below'}`} the earlier days. ${P.num(dc.met)} of ${P.num(ds.length)} days met the daily target.`);
    const N = NORM(); const todo = [];
    if (kind === 'se' && ses[0]) {
      const s = ses[0]; const gp = mainGap(s, N);
      if (x.g < 0) { happ.push(`Main gap: <b>${esc(gp.l)}</b> · ${esc(gp.why)}.`); todo.push({ cta: { visits: 'Open beat plan', conv: 'Visits & Calls', partnr: 'Products', days: 'Open SE' }[gp.k] || 'Open SE', t: GAPS[gp.k] ? GAPS[gp.k].act : 'Check in with ' + esc(s.name.split(' ')[0]), w: `${x.t > x.a ? `They need ${fmtM(m, x.need)} a day to finish on target.` : ''}`, href: gp.href }); }
      todo.push({ t: `Nudge ${esc(s.name.split(' ')[0])}`, w: 'Send today’s number and what to focus on.', btn: `<button type="button" class="btn xs" data-act="modal" data-n="nudge" data-ses="${s.id}" data-text="${esc(`Hi ${s.name.split(' ')[0]}, you are heading to ${P.pct(1 + x.g)} of your ${m.l} target. About ${fmtM(m, x.need)} a day gets you there.`)}">${P.ic('send')}Nudge</button>` });
    } else {
      const per = ses.map((s) => ({ s, x: agg([s], m, T) })); const behind = per.filter((r) => r.x.g < 0);
      const gaps = P.groupBy(behind.map((r) => Object.assign(r, { gp: mainGap(r.s, N) })), (r) => r.gp.k); const top = Object.entries(gaps).sort((p, q) => q[1].length - p[1].length)[0];
      const drag = behind.slice().sort((p, q) => (q.x.t - q.x.proj) - (p.x.t - p.x.proj)).slice(0, 2);
      if (behind.length) happ.push(`<b>${P.num(behind.length)} of ${P.num(ses.length)}</b> SEs are behind pace${drag.length ? `; the biggest shortfalls are ${drag.map((r) => `<b>${esc(r.s.name)}</b> (${fmtM(m, Math.max(0, r.x.t - r.x.proj))})`).join(' and ')}` : ''}.`);
      if (top && top[0] !== 'pace' && GAPS[top[0]]) { const ids = top[1].map((r) => r.s.id); todo.push({ t: `${GAPS[top[0]].act} for ${P.num(ids.length)} SE${ids.length === 1 ? '' : 's'}`, w: `${esc(GAPS[top[0]].l)} is the most common gap here.`, btn: top[0] === 'visits' ? `<a class="btn xs" href="#/beat">${P.ic('route')}Review beat plans</a>` : top[0] === 'days' ? `<a class="btn xs" href="#/team">${P.ic('users')}Open My Team</a>` : `<button type="button" class="btn xs" data-act="modal" data-n="nudge" data-ses="${ids.join(',')}" data-text="${esc(top[0] === 'partnr' ? 'Please pitch Partnr engine oil and filters on every visit this week.' : 'Before you leave each shop today, ask for the order: “kitna rakh doon?”')}">${P.ic('send')}Nudge ${P.num(ids.length)}</button>` }); }
      if (behind.length) todo.push({ t: `Nudge the ${P.num(behind.length)} SEs behind pace`, w: `Together they need about ${fmtM(m, P.sum(behind, (r) => r.x.need))} a day.`, btn: `<button type="button" class="btn xs" data-act="modal" data-n="nudge" data-ses="${behind.map((r) => r.s.id).join(',')}" data-text="${esc(`You are behind on your ${m.l} target. Check the app for what you need each day and plan today’s visits to close it.`)}">${P.ic('send')}Nudge ${P.num(behind.length)}</button>` });
    }
    if (!todo.length) todo.push({ t: 'Nothing urgent', w: 'On pace. Keep the current beat plans running.' });
    const ai = `<div class="tg3-ai"><div class="h">${P.ic('sparkle')}AI summary</div>
      <div class="sec"><b>What is happening</b><ul>${happ.map((t) => `<li>${t}</li>`).join('')}</ul></div>
      <div class="sec"><b>${x.g < 0 ? 'Ways to close the gap' : 'Keep it on track'}</b><div class="tg3-td">${todo.map((t) => `<div class="it"><div><b>${t.t}</b>${t.w ? `<span>${t.w}</span>` : ''}</div>${t.btn || (t.href ? `<a class="btn xs" href="${t.href}">${esc(t.cta || 'Open')}</a>` : '')}</div>`).join('')}</div></div></div>`;
    const s0 = ses[0];
    return {
      title: esc(name || id) + ' · ' + esc(m.l), sub: esc(kind === 'se' ? 'Sales Executive' : { store: 'Dark store', city: 'City', cluster: 'Cluster' }[kind] || kind) + ' · ' + ses.length + ' SE' + (ses.length === 1 ? '' : 's') + ' · ' + spanL(),
      body: `${kpis}${ai}
        <div><div class="sec-t">Daily progression · ${esc(m.l)}${wk ? ' · ' + spanL() : ''}</div>${dailyLine(ses, m, 190, T)}</div>
        ${kind === 'se' && s0 ? `<div><div class="sec-t">This week · Week ${D.week.no}</div><div class="tbl-wrap"><table class="t"><thead><tr><th>KPI</th><th class="num">Week target</th><th class="num">Achieved</th><th class="num" title="Remaining week target ÷ days left this week. Incentives stay weekly.">Today</th></tr></thead><tbody>${P.WKPIS.map((k) => `<tr><td>${esc(k.l)}</td><td class="num">${k.fmt(s0.wt[k.k])}</td><td class="num">${k.fmt(P.wkAch(s0, k.k))}</td><td class="num">${(() => { const n = P.wkNeed(s0, k.k); return n > 0 ? `<span class="need">${k.short ? k.short(n) : P.num(Math.ceil(n))}</span>` : '<span class="need ok">Met</span>'; })()}</td></tr>`).join('')}</tbody></table></div></div>` : ''}`,
      foot: kind === 'se' ? `<a class="btn" href="${P.L.se(id, 'performance')}">${P.ic('users')}Open SE</a><span class="sp"></span><a class="btn dark" href="#/targets?tab=allocation" data-act="tgAdjust" data-store="${(s0 || {}).store}">View allocation</a>` : `<span class="sp"></span><a class="btn" href="#/team?view=all&${kind}=${id}">${P.ic('users')}View SEs</a>`,
    };
  };
  P.A.tgAdjust = () => { P.S.tg.al = 'se'; P.S.drawer = null; P.go('#/targets?tab=allocation'); return false; };


  /* ================= 18 Nov user: Targets & Allocation restructure =================
     Progress (read-only) · SE targets · Allocation (read-only). Targets are calculated centrally and approved by the VP;
     approved leave is netted out before the week starts, so the Manager never edits a target. A Week / Month toggle replaces
     the period picker. Status follows one rule everywhere, the projection at today's pace:
     100%+ of target = On pace · 85–99% = Slightly behind · under 85% = Behind (18 Nov: status and projection now agree). */
  P.S.tg.span = P.S.tg.span || 'month';
  const TSPAN = () => (['mtd', 'lm'].includes(P.S.f.period) ? 'month' : 'week');
  const wkExp = () => Math.max(0.25, D.week.day - 1 + D.dayProgress) / P.wk().len;
  // 19 Nov user: the six targets from Targets v2, in this order everywhere on the page (KPI cards, By target type, breakdown, allocation)
  const ubcT = (s) => Math.round(((s.p.lm || {}).buyers || s.target.orders * 0.6) * 1.08); // derived until the target engine sends one: last month’s buyers + 8%
  const wSplit = (s, k) => { const n = s.target.newc || 0, r = s.target.react || 0; const w = (s.wt || {}).newreact || 0; return Math.round(w * (k === 'newc' ? n : r) / Math.max(1, n + r)); };
  const pw = (s) => s.p.week || {};
  const MK = {
    month: [
      { k: 'gmv', l: 'Retail GMV', t: (s) => s.target.gmv, a: (s) => s.p.mtd.gmv, m: 1 },
      { k: 'partnr', l: 'Partnr GMV', t: (s) => s.target.partnr, a: (s) => s.p.mtd.partnr, m: 1 },
      { k: 'orders', l: 'Orders', t: (s) => s.target.orders, a: (s) => s.p.mtd.orders },
      { k: 'ubc', l: 'Unique customers', t: (s) => ubcT(s) * (1 + TBUF()), a: (s) => s.p.mtd.buyers || 0, derived: 1 },
      { k: 'newc', l: 'New customers', t: (s) => s.target.newc, a: (s) => s.p.mtd.newc },
      { k: 'react', l: 'Reactivated customers', t: (s) => s.target.react, a: (s) => s.p.mtd.react },
    ],
    week: [
      { k: 'gmv', l: 'Retail GMV', t: (s) => s.wt.gmv || 0, a: (s) => P.wkAch(s, 'gmv'), m: 1 },
      { k: 'partnr', l: 'Partnr GMV', t: (s) => s.wt.partnr || 0, a: (s) => P.wkAch(s, 'partnr'), m: 1 },
      { k: 'orders', l: 'Orders', t: (s) => s.wt.opd || 0, a: (s) => P.wkAch(s, 'opd') },
      { k: 'ubc', l: 'Unique customers', t: (s) => ubcT(s) * (1 + TBUF()) * P.wk().len / D.monthDays, a: (s) => pw(s).buyers || 0, derived: 1 },
      { k: 'newc', l: 'New customers', t: (s) => wSplit(s, 'newc'), a: (s) => pw(s).newc || 0 },
      { k: 'react', l: 'Reactivated customers', t: (s) => wSplit(s, 'react'), a: (s) => pw(s).react || 0 },
    ],
  };
  const mk = () => { const L = MK[TSPAN()]; return L.find((x) => x.k === P.S.tg.k) || L[0]; };
  const fmtM = (m, v) => (m.m ? P.inr(v) : P.num(Math.round(v)));
  const expNow = () => (TSPAN() === 'week' ? wkExp() : expShare);
  const dLeft = () => (TSPAN() === 'week' ? Math.max(1, P.wk().daysLeft) : remDays());
  // 19 Nov user: territory figures (team, cluster, city, dark store) use the cluster / dark-store target; SE figures use the SE target (with the stretch buffer)
  const agg = (ses, m, terr) => { const t = P.sum(ses, m.t) / (terr ? 1 + TBUF() : 1), a = P.sum(ses, m.a), e = m.k === 'ubc' && TSPAN() !== 'week' && P.uExp ? P.uExp(ses) : expNow(); /* 7 Dec audit: unique customers pace on last month's curve */ return { n: ses.length, t, a, ach: a / Math.max(1, t), g: a / Math.max(1, t) / Math.max(0.01, e) - 1, need: Math.max(0, t - a) / dLeft(), proj: a / Math.max(0.01, e) }; };
  const stTag = (g) => `<span title="${esc(`Heading to ${P.pct(1 + g)} of target at today’s pace`)}">${g >= 0 ? P.badge('On pace', 'pos', 1) : g >= -0.15 ? P.badge('Slightly behind', 'warn', 1) : P.badge('Behind', 'crit', 1)}</span>`;
  const projTag = (p) => (p >= 1 ? P.badge('On track', 'pos', 1) : p >= 0.85 ? P.badge('At risk', 'warn', 1) : P.badge('Off track', 'crit', 1));
  const spanL = () => (TSPAN() === 'week' ? 'Week ' + D.week.no : 'November');
  const lvDays = (s) => { const n = TSPAN() === 'week' ? D.week.day : Math.ceil(D.elapsedDays); return (s.att30 || []).slice(-n).filter((x) => x === 'LV').length; };
  const lvTag = (s) => { const n = lvDays(s); return n ? `<span class="tg2-lv" title="Approved leave is netted out of this target automatically">Adjusted for leave · ${n} day${n === 1 ? '' : 's'}</span>` : ''; };
  const tg2Fwd = (s) => { const f = s.payout && s.payout.fwd; if (!f) return '<span class="faint">—</span>'; const ok = f.share >= P.cfg('fair_workday_days_pct');
    return `<span class="tg2-fd ${ok ? 'ok' : 'bad'}" title="${esc(`${f.good} of the last ${f.n} field days had ${P.cfg('fair_workday_orders')}+ orders · the gate needs ${P.pct(P.cfg('fair_workday_days_pct'))} of days`)}">${f.good} / ${f.n}</span>`; };
  const progCell = (r) => `<div class="tg2-pb">${P.prog(r.ach, { marker: expNow(), title: `${P.pct(r.ach)} achieved · expected ${P.pct(expNow())} by now` })}<span class="num">${P.pct(r.ach)}</span></div>`;
  const mPills = () => P.pills(MK[TSPAN()].map((x) => [x.k, x.l]), mk().k, (id) => `data-act="tgK" data-v="${id}"`);
  const storeNew = (id) => { const xs = D.ses.filter((s) => s.store === id); return xs.length && P.sum(xs, (s) => s.tenureDays || 0) / xs.length < 450; }; // illustrative until the store master carries an opening date
  // 18 Nov user: filters are dropdowns; bars are blue when on pace, amber when slightly behind, red when behind
  const dd = (ch, cur, opts, lab) => (P.ddF ? P.ddF('tg-' + ch, lab, opts.map(([v, l]) => [v, l, '']), cur, ch, { on: false }) : ''); /* 3 Dec user: the design-system filter button, not a native select */
  const mDD = () => dd('tgKC', mk().k, MK[TSPAN()].map((x) => [x.k, x.l]), 'Target');
  P.C.tgKC = (v) => { P.S.tg.k = v; }; P.C.tgLvlC = (v) => { P.S.tg.lvl = v; };
  const gCol = (g) => (g >= 0 ? 'var(--tg2-ok)' : g >= -0.15 ? 'var(--tg2-warn)' : 'var(--tg2-bad)'); // status text only
  const TGC = () => P.CHART || { primary: '#163a7f', secondary: '#9db7ec', grad: 'linear-gradient(90deg, #9db7ec 0%, #7d9de0 45%, #5b80d0 80%, #3d63b8 100%)', targetLine: '#8a96b3' };
  // 19 Nov user: the “expected by now” marker explains itself on hover (no legend entry)
  const cBar = (v, g, mark) => `<div class="tg2-cb"><i style="width:${Math.max(0, Math.min(100, v * 100)).toFixed(1)}%;background:${TGC().grad}" data-g="${g}"></i>${mark != null ? `<b class="tg3-mk" style="left:${Math.min(100, mark * 100).toFixed(1)}%" data-tip="Expected by now" tabindex="0" aria-label="Expected by now: ${P.pct(mark)}"></b>` : ''}</div>`;
  // 19 Nov user: the six target cards from Targets v2 replace the four KPI cards
  // 19 Nov user: no status tag on the cards (the bar says it); ✦ opens the same AI insight as the other KPI cards
  const kAi = (m, x, ses) => {
    const wk = TSPAN() === 'week'; const e = expNow(); const per = ses.map((s) => ({ s, x: agg([s], m) })); const behind = per.filter((r) => r.x.g < -0.15);
    const st = Object.entries(P.groupBy(ses, (s) => s.store)).map(([id, xs]) => ({ id, x: agg(xs, m, 1) })).filter((r) => r.x.t > 0).sort((p, q) => p.x.g - q.x.g)[0];
    const gp = behind.length ? Object.entries(P.groupBy(behind.map((r) => mainGap(r.s)), (g) => g.l)).sort((p, q) => q[1].length - p[1].length)[0] : null;
    const pace = x.a / Math.max(0.25, wk ? Math.max(0.25, D.week.day - 1 + D.dayProgress) : D.elapsedDays);
    return `<b>${esc(m.l)}</b> is at <b>${P.pct(x.ach)}</b> with ${P.pct(e)} of the ${wk ? 'week' : 'month'} gone, heading to <b>${P.pct(1 + x.g)}</b> of target. `
      + (x.t > x.a ? `It needs about <b>${fmtM(m, x.need)}</b> a day from here, against <b>${fmtM(m, pace)}</b> a day so far. ` : 'The target is already reached. ')
      + (st && st.x.g < 0 ? `${esc(P.storeName(st.id))} is furthest behind (heading to ${P.pct(1 + st.x.g)}). ` : '')
      + (behind.length ? `${P.num(behind.length)} of ${P.num(ses.length)} SEs are well behind on it${gp ? `; the most common gap is <b>${esc(gp[0].toLowerCase())}</b> (${P.num(gp[1].length)} SEs)` : ''}.` : 'No SE is far behind on it.')
      + (m.derived ? ' This is a derived target (last month’s buyers + 8%).' : '');
  };
  // 19 Nov user: same KPI card as the other pages (P.kpiCard): label + icon tile, big value, foot line; clicking the card opens the AI insight
  const KIC = { gmv: 'rupee', partnr: 'box', orders: 'cart', ubc: 'users', newc: 'userplus', react: 'refresh' };
  const kCard = (m, x, e, ses) => P.kpiCard({ l: esc(m.l), icon: KIC[m.k] || 'target', ai: kAi(m, x, ses), href: '#/targets?tab=overview',
    v: fmtM(m, x.a), chip: `<span class="tg3-of num">/ ${fmtM(m, x.t)}</span>`, bar: `<div class="tg3-kbar">${cBar(x.ach, x.g, e)}</div>`,
    // 1 Dec user: one line that says something about this KPI · early in the week, against what should be done by now; later, the expected finish
    // 1 Dec user: pace for today, in words (not an expected finish)
    foot: [(() => { const w = x.g >= 0 ? ['pos', 'On pace'] : x.g >= -0.15 ? ['warn', 'Slightly behind'] : ['neg', 'Behind']; return `<span class="tg3-pace ${w[0]}" title="${P.pct(x.ach)} of the target done">${w[1]}</span> ${P.dl(x.g, 'Against where it should be by now')}`; })()] }).replace('cc5 c5-kpi s3', 'cc5 c5-kpi s4 tg3-kc');
  function kpiCards() {
    const ses = P.ses(); const e = expNow();
    return `<div class="c5-row tg3-krow">${MK[TSPAN()].map((m) => kCard(m, agg(ses, m, 1), e, ses)).join('')}</div>`;
  }
  P.A.tgSpan = (d) => { P.S.tg.span = d.v === 'week' ? 'week' : 'month'; P.S.tg.k = 'gmv'; };
  P.A.tgK = (d) => { P.S.tg.k = d.v; };
  P.A.tgOpen = (d) => { P.S.tg.open = P.S.tg.open === d.id ? null : d.id; };

  /* ---- 18 Nov user: why each SE is short (Main gap) and what the Manager can do about it ---- */
  const med = (xs) => { const a = xs.filter((v) => isFinite(v)).sort((p, q) => p - q); return a.length ? a[Math.floor(a.length / 2)] : 0; };
  const NORM = () => { const all = D.ses.map((s) => s.p.mtd); return { conv: med(all.map((m) => m.orders / Math.max(1, m.visitsC))), ps: med(all.map((m) => m.partnr / Math.max(1, m.gmv))) }; };
  const GAPS = {
    visits: { l: 'Low visits', href: () => '#/beat', act: 'Review beat plans' },
    conv: { l: 'Low conversion', href: () => '#/interactions?tab=visits', act: 'Coach on closing' },
    partnr: { l: 'Not pitching Partnr', href: () => '#/products', act: 'Partnr pitch drive' },
    days: { l: 'Short on field days', href: (s) => P.L.se(s.id), act: 'Check attendance' },
  };
  function mainGap(s, N) {
    N = N || NORM(); const m = s.p.mtd; const e = expShare;
    const vis = m.visitsC / Math.max(1, (s.target.visits || 0) * e); const conv = (m.orders / Math.max(1, m.visitsC)) / Math.max(0.01, N.conv);
    const ps = (m.partnr / Math.max(1, m.gmv)) / Math.max(0.01, N.ps); const f = s.payout && s.payout.fwd; const days = f ? f.share / Math.max(0.01, P.cfg('fair_workday_days_pct')) : 1;
    const c = [['visits', 1 - vis, `${P.pct(vis)} of planned visits done`], ['conv', 1 - conv, `${P.pct(m.orders / Math.max(1, m.visitsC))} of visits order · team ${P.pct(N.conv)}`],
      ['partnr', 1 - ps, `Partnr is ${P.pct(m.partnr / Math.max(1, m.gmv))} of GMV · team ${P.pct(N.ps)}`], ['days', 1 - days, f ? `${f.good} of ${f.n} days with ${P.cfg('fair_workday_orders')}+ orders` : '']]
      .sort((p, q) => q[1] - p[1])[0];
    return c[1] < 0.08 ? { k: 'pace', l: 'Slow start', why: 'No single gap · behind on pace only', href: P.L.se(s.id) } : Object.assign({ k: c[0], why: c[2], href: GAPS[c[0]].href(s) }, { l: GAPS[c[0]].l });
  }
  const gapCell = (x) => { if (x.g >= 0) return '<span class="faint">—</span>'; const g = mainGap(x.s); return `<a class="tg2-gap g-${g.k}" href="${g.href}" data-stop="1">${esc(g.l)}</a><span class="tg2-bs">${esc(g.why)}</span>`; };
  function doCard(ses) {
    // 30 Nov user: the CM cannot change beat plans or map customers, so every action here is a nudge, led by the target that is furthest behind
    const N = NORM(); const left = Math.max(0, 1 - expNow()); const rd = TSPAN() === 'week' ? dLeft() : remDays(); const m0 = MK[TSPAN()][0]; const L = MK[TSPAN()];
    const short = ses.map((s) => ({ s, x: agg([s], m0) })).filter((r) => r.x.g < 0).map((r) => Object.assign(r, { gp: mainGap(r.s, N) }));
    const by = (k) => short.filter((r) => r.gp.k === k); const perDay = () => 1 / Math.max(1, D.elapsedDays);
    const nb = (ids, txt) => `<button type="button" class="btn xs" data-act="modal" data-n="nudge" data-ses="${ids.join(',')}" data-text="${esc(txt)}">${P.ic('send')}Nudge ${P.num(ids.length)}</button>`;
    const sN = (n) => `${P.num(n)} SE${n === 1 ? '' : 's'}`;
    const A = [];
    const worst = L.map((m) => ({ m, x: agg(ses, m, 1) })).sort((p, q) => p.x.g - q.x.g)[0];
    if (worst && worst.m.k !== 'gmv' && worst.x.g < -0.1) {
      const m = worst.m; const bs = ses.filter((s) => agg([s], m).g < -0.1);
      const TXT = { partnr: 'Please pitch Partnr engine oil and filters on every visit this week. Ask the mechanic to try one Partnr product with today’s order.', orders: 'Orders are behind pace. Try to close an order in every shop you visit today.', ubc: 'Fewer of your customers have ordered this month. Start with shops that ordered last month but not yet this month.', newc: 'You are behind on new customers. Pitch Partnr to shops you have not onboarded yet and get their first order.', react: 'You are behind on reactivation. Start with shops that stopped ordering and ask what they need.' };
      if (bs.length) A.push({ k: 'worst', t: `Nudge ${sN(bs.length)} behind on ${m.l.toLowerCase()}`, w: `Furthest behind of the six targets.`, gain: Math.max(0, worst.x.t - worst.x.proj), fmt: (v) => fmtM(m, v), unit: 'to reach target', btn: nb(bs.map((s) => s.id), TXT[m.k] || TXT.orders) });
    }
    const v = by('visits'); if (v.length) A.push({ k: 'visits', t: `Nudge ${sN(v.length)} short on visits`, w: 'Their visits are below plan, so GMV is held back.',
      gain: P.sum(v, (r) => { const m = r.s.p.mtd; const gap = Math.max(0, (r.s.target.visits || 0) / D.monthDays - m.visitsC * perDay()); return gap * rd * m.gmv / Math.max(1, m.visitsC); }), unit: 'GMV · could add',
      btn: nb(v.map((r) => r.s.id), 'You are behind on visits this week. Please complete every visit in your plan today.') });
    const c = by('conv'); if (c.length) A.push({ k: 'conv', t: `Coach ${sN(c.length)} on closing the order`, w: 'They visit enough but fewer visits end in an order.',
      gain: P.sum(c, (r) => { const m = r.s.p.mtd; return m.visitsC * perDay() * rd * Math.max(0, N.conv - m.orders / Math.max(1, m.visitsC)) * m.gmv / Math.max(1, m.orders); }), unit: 'GMV · could add',
      btn: nb(c.map((r) => r.s.id), 'Fewer of your visits are ending in an order. Before you leave each shop today, ask for the order: “kitna rakh doon?”') });
    const pt = ses.filter((s) => (s.p.mtd.partnr / Math.max(1, s.p.mtd.gmv)) < N.ps * 0.8); if (pt.length && !(worst && worst.m.k === 'partnr')) A.push({ k: 'partnr', t: `Nudge ${sN(pt.length)} to pitch Partnr`, w: 'Their Partnr share is well under the team’s.',
      gain: P.sum(pt, (s) => { const m = s.p.mtd; return Math.max(0, N.ps - m.partnr / Math.max(1, m.gmv)) * m.gmv * left / Math.max(0.01, 1 - left); }), unit: 'Partnr GMV · could add',
      btn: nb(pt.map((s) => s.id), 'Please pitch Partnr engine oil and filters on every visit this week. Ask the mechanic to try one Partnr product with today’s order.') });
    const d = by('days'); if (d.length) A.push({ k: 'days', t: `Nudge ${sN(d.length)} with too few field days`, w: 'Too few days with enough orders; puts their gate at risk.', gain: P.sum(d, (r) => Math.max(0, r.x.t - r.x.proj)) * 0.3, unit: 'GMV · could add',
      btn: nb(d.map((r) => r.s.id), 'You have had too few days with enough orders. Aim for your daily order target every working day.') });
    if (!A.length) return '';
    const head = A.filter((a) => a.k === 'worst'); const rest = A.filter((a) => a.k !== 'worst').sort((p, q) => q.gain - p.gain);
    const list = head.concat(rest).slice(0, 3);
    // 1 Dec user: title says by when; one line under each title; the gain is a small tag, not a block; system AI card
    const by2 = TSPAN() === 'week' ? 'by Sunday' : 'by 30 Nov';
    return `<section class="cx-aid tg3-do"><div class="cx-aid-h">${P.ic('sparkle').replace('<svg ', '<svg style="width:16px;height:16px" ')}<div class="t"><b>Ways to close the gap ${by2}</b></div></div>
      <div class="cx-aid-g tg3-dog">${list.map((a) => `<div class="cx-aic tg3-di"><div class="h"><b>${esc(a.t)}</b><span class="tg3-gain num" title="${esc(a.unit)}">+${a.fmt ? a.fmt(a.gain) : P.inr(a.gain)}</span></div><p>${esc(a.w)}</p><div class="f">${a.btn}</div></div>`).join('')}</div></section>`;
  }

  /* 19 Nov user (option B): on Targets & Allocation the CM has one cluster (NC1) with all 48 SEs. The page ignores the Cluster filter and
     breaks targets down by city, dark store and SE. The rest of the app is unchanged. */
  const MYCL = 'NC1';
  P.routes.targets.filters = ['city', 'store'];
  const tSes = () => { const f = P.S.f; if (!f.cluster || !f.cluster.length) return P.ses(); const c = f.cluster; f.cluster = []; try { return P.ses(); } finally { f.cluster = c; } };
  const cityNm = (id) => (D.cityById[id] || {}).name || id;

  /* ---------- 2 Dec user (CM-76 / CM-83): fair workday. A fair day = N orders (settings). Gate = share of field days that were fair. Sample per-SE days seeded from the SE's order pace. ---------- */
  P.fair = (s) => { const need = +P.cfg('fair_workday_orders') || 8; const gate = +P.cfg('fair_workday_days_pct') || 0.8; const days = Math.max(1, Math.floor(D.elapsedDays)); const avg = P.pv(s, 'orders', 'mtd') / days; const r = D.seeded('fw' + s.id)();
    const share = Math.max(0, Math.min(1, avg / need * 0.9 + (r - 0.5) * 0.25)); const fair = Math.round(days * share); const pct = fair / days; const st = pct >= gate ? 'ok' : pct >= gate - 0.15 ? 'risk' : 'fail';
    return { need, gate, days, fair, pct, st, cut: +P.cfg('fair_workday_cut_pct') || 0.25 }; };
  P.fairDay = (d) => { const r = D.seeded('fwd' + d)(); return Math.max(0.35, Math.min(0.98, 0.72 + (r - 0.5) * 0.5)); };
  function fairCard(ses) {
    const F = ses.filter((x) => x.cohort !== 'None').map((x) => Object.assign({ s: x }, P.fair(x))); const n = (st) => F.filter((x) => x.st === st).length; const g = (F[0] || {}).gate || 0.8; const need = (F[0] || {}).need || 8;
    const days = Math.max(1, Math.floor(D.elapsedDays)); const nF = F.length || 1;
    const vals = Array.from({ length: days }, (_, i) => ({ d: i + 1, v: P.fairDay(i + 1) }));
    /* 4 Dec user: the shared bar component (C1): each date is the whole team, split into SEs who had a fair day and those who did not */
    const bars = P.vbars({ h: 220, fmt: (v) => P.num(Math.round(v)), label: 'SEs with a fair day, by date', series: [{ l: 'Had a fair day', c: P.PAL.ramp[0] }, { l: 'Did not', c: P.PAL.ramp[4] }],
      items: vals.map((x) => { const yes = Math.round(x.v * nF); return { l: x.d === 1 ? '1 Nov' : String(x.d), tl: x.d + ' Nov', parts: [yes, nF - yes] }; }) });
    const leave = ses.filter((x) => (x.att || {}).status === 'leave').length;
    /* 3 Dec user: stat tiles like every other module, one real column chart (day by day, gate line, legend below), no pills in the header */
    const tile = (l, v, m, tone, icon) => `<div class="fw-t mo3-t t-${tone}"><span class="l">${l}</span><span class="ch">${P.ic(icon).replace('<svg ', '<svg style="width:15px;height:15px" ')}</span><b class="num">${v}</b><span class="m">${m}</span></div>`;
    return `<section class="card fw"><div class="fw-h"><h3>Fair workdays</h3></div>
      <div class="fw-tiles">${tile('Compliant', n('ok'), `At or above ${P.pct(g)} of field days`, 'pos', 'check')}${tile('At risk', n('risk'), 'Within 15 points of the gate', 'warn', 'alert')}${tile('Below the gate', n('fail'), 'Payout is cut', 'crit', 'flag')}</div>
      <div class="fw-ch"><h4 class="dsc-t">Fair days by date</h4>${bars}</div>
      ${leave ? `<p class="fw-n">${leave} SE${leave === 1 ? ' is' : 's are'} on approved leave and adjusted pro rata.</p>` : ''}</section>`;
  }
  function targets2(R) {
    const fc = P.S.f.cluster; if (fc && fc.length) P.S.f.cluster = [];
    try { return targets2i(R); } finally { if (fc && fc.length) P.S.f.cluster = fc; }
  }
  function targets2i(R) {
    let tab = R.q.tab || 'overview'; if (R.q.tab === 'weekly' && P.S.tg._lt !== 'weekly') P.S.tg.al = 'se'; P.S.tg._lt = R.q.tab;
    if (tab === 'history' || tab === 'weekly') tab = 'allocation'; // 19 Nov user: SE targets + Allocation are one tab; old SE-target links open it at SE level
    const xs = P.ses(); const nSt = P.uniq(xs.map((s) => s.store)).length;
    void nSt; void 0; return `${kpiCards()}${P.tabs([{ id: 'overview', l: 'Progress' }, { id: 'allocation', l: 'Allocation' }], tab, (id) => '#/targets?tab=' + id)}
      ${tab === 'allocation' ? allocation3() : progress() + fairCard(xs)}`;
  }

  /* ---- 1 · Progress ---- (19 Nov user: no subheadings; Sales target and By target type side by side) */
  function progress() {
    const ses = P.ses(); const e = expNow();
    return `${doCard(ses)}<div class="tg3-row2">${salesChart(ses)}${dailyCard(ses)}</div>${breakdown(ses)}`; // 1 Dec user: weekly bars and daily progression side by side
  }

  /* 19 Nov user: Sales target — a bar chart with axes, Weekly / Monthly; the highlight only shows on hover */
  P.S.tg.sv = P.S.tg.sv || 'week';
  P.A.tgSv = (d) => { P.S.tg.sv = d.v === 'month' ? 'month' : 'week'; };
  const niceT = (v) => { if (!(v > 0)) return 1; const e = Math.pow(10, Math.floor(Math.log10(v))); const m = v / e; return ([1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((c) => m <= c) || 10) * e; };
  const stCol = (g) => (g >= 0 ? '#3d63b8' : g >= -0.15 ? '#e2a400' : '#e0573f');
  function salesChart(ses) {
    const v = 'week'; let B;
    if (v === 'week') {
      // 1 Dec user: the four weeks of the month; each week's target is the month target ÷ 4, so the grey bars are equal
      const mt = P.sum(ses, (s) => s.target.gmv) / (1 + TBUF()); const wt = mt / 4; const mtd = P.sum(ses, (s) => s.p.mtd.gmv);
      const today = new Date(D.now || Date.now()).getDate(); const W4 = [[1, 7], [8, 14], [15, 21], [22, 30]]; const cur = W4.findIndex(([a2, b2]) => today >= a2 && today <= b2);
      const rnd = D.seeded('tg3-w4'); const done = W4.map(([a2, b2], i) => (i < cur ? b2 - a2 + 1 : i === cur ? today - a2 + D.dayProgress : 0));
      const wgt = done.map((d, i) => d * (i < cur ? 0.82 + rnd() * 0.36 : 1)); const ws = wgt.reduce((p2, q) => p2 + q, 0) || 1;
      B = W4.map(([a2, b2], i) => ({ x: 'Week ' + (i + 1), l: `Week ${i + 1} · ${a2} to ${b2} Nov`, t: wt, a: i > cur ? null : mtd * wgt[i] / ws, now: i === cur ? 1 : 0, e: i === cur ? done[i] / (b2 - a2 + 1) : 1 }));
    } else {
      const t = P.sum(ses, (s) => s.target.gmv) / (1 + TBUF()), a = P.sum(ses, (s) => s.p.mtd.gmv), lm = P.sum(ses, (s) => (s.p.lm || {}).gmv || 0); const rnd = D.seeded('tg3-months');
      const M = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct']; B = M.map((x, i) => { const aa = i === 4 ? lm : lm * (0.84 + i * 0.035 + rnd() * 0.05); return { x, l: x + ' 2026', t: aa / (0.9 + rnd() * 0.16), a: aa, sample: i < 4 }; });
      B.push({ x: 'Nov', l: 'Nov 2026', t, a, now: 1, e: expShare });
    }
    /* 4 Dec user: the shared bar component (C1, grouped): hatched target beside the achieved bar; pace is in the hover, not in the colour */
    const chart = P.vbars({ h: 260, grouped: true, fmt: (x) => P.inr(x), label: 'Sales target by week', series: [{ l: 'Target', hatch: true }, { l: 'Achieved', c: P.PAL.ramp[0] }],
      items: B.map((b) => { const p = b.a == null ? null : b.a / Math.max(1, b.t); const line = b.a == null ? 'Not started' : b.now ? `${P.pct(p)} of target · ${P.pct(b.e)} expected by now` : `${P.pct(p)} of target`;
        return { l: b.x, tl: b.l + (b.now ? ' · this week' : ''), on: !!b.now, parts: [b.t, b.a || 0], tt: [['Target', P.inr(Math.round(b.t))], [b.now ? 'Achieved so far' : 'Achieved', b.a == null ? 'Not started' : P.inr(Math.round(b.a))], ['Pace', line]] }; }) });
    return P.card({ cls: 'tg3-sales', t: 'Sales target by week', body: chart });
  }

  function breakdown(ses) {
    const lvl = ['city', 'store', 'se'].includes(P.S.tg.lvl) ? P.S.tg.lvl : 'city'; const L = MK[TSPAN()]; const e = expNow();
    const groups = lvl === 'se' ? ses.map((s) => [s.id, s.name, (x) => x.id === s.id, s]) : lvl === 'city' ? D.cities.map((c) => [c.id, c.name, (s) => s.city === c.id]) : D.stores.map((s) => [s.id, s.name, (x) => x.store === s.id]);
    // 30 Nov user: every target KPI in one table, and the same "behind" rule as Sales Analytics (a KPI is behind when it is under 90% of where it should be by now)
    const rows = groups.map(([id, name, f, s]) => { const xs = ses.filter(f); const K = {}; let behind = 0; L.forEach((m) => { const x = agg(xs, m, lvl !== 'se'); K[m.k] = x; if (x.g < -0.1) behind++; }); return { id, name, s, n: xs.length, K, behind }; }).filter((x) => x.n);
    const nameL = { city: 'City', store: 'Dark store', se: 'SE' }[lvl];
    const kc = (m) => ({ k: 'k_' + m.k, l: m.l, num: 1, v: (x) => x.K[m.k].ach, r: (x) => { const q = x.K[m.k]; return `<b class="num ${q.g < -0.1 ? 'tg-bad' : ''}" title="${esc(`${fmtM(m, q.a)} of ${fmtM(m, q.t)} · ${P.pct(e)} of the ${TSPAN()} is gone`)}">${P.pct(q.ach)}</b><span class="tg2-bs">${fmtM(m, q.a)} of ${fmtM(m, q.t)}</span>`; } });
    // 1 Dec user: system dropdown, search on every level, most behind first, table card (no table framed inside the card)
    return P.card({ cls: 'tg2-bd tg3-bd tcard', t: 'Progress by ' + nameL.toLowerCase(),
      acts: P.ddF('tgLvlD', 'View by', [['city', 'City'], ['store', 'Dark store'], ['se', 'SE']], lvl, 'tgLvlD'),
      body: `${P.table({ id: 'tg2-bd-' + lvl + TSPAN(), rows, bar: false, pageSize: 10, sort: { k: 'st', d: 1 }, search: (x) => x.name, ph: 'Search ' + nameL.toLowerCase(), rowAct: { act: 'drawer', args: (x) => ({ n: 'tgDetail', kind: lvl, id: x.id, k: 'gmv' }) }, cols: [
        { k: 'name', l: nameL, v: (x) => x.name, r: (x) => (x.s ? P.who(x.s) : `<b>${esc(x.name)}</b>`) },
        ...(lvl === 'se' ? [] : [{ k: 'n', l: 'SEs', num: 1 }]),
        ...L.map(kc),
        { k: 'st', l: 'Status', tip: 'Sorted most behind first', v: (x) => -x.behind, r: (x) => { const n = x.behind; const names = L.filter((m) => x.K[m.k].g < -0.1).map((m) => m.l); return n ? `<span class="tmx-pri ${n >= 3 ? 'crit' : 'high'}" title="${esc('Behind on ' + names.join(', '))}">Behind on ${n}</span>` : '<span class="tmx-pri ok">On track</span>'; } },
        ...(lvl === 'se' ? [{ k: 'gap', l: 'Main gap', v: (x) => (x.behind ? mainGap(x.s).l : 'z'), r: (x) => (x.behind ? gapCell({ s: x.s, g: -1 }) : '<span class="faint">·</span>'), tip: 'What is holding the SE back most, from visits, conversion, Partnr share and field days' }] : []),
      ] })}` });
  }

  /* 19 Nov user: daily progression as one bar per working day against the daily target, instead of cumulative lines */
  function dailyData(ses, m, terr) {
    const now = new Date(D.now || Date.now()); const today = now.getDate(); const ds = [];
    // 22 Dec user: in the weekly view the drawer's days, target and daily target are this week's, so they match the KPI cards
    const isWk = MK.week.includes(m); const d0 = isWk && D.week.start ? D.week.start.getDate() : 1;
    for (let d = d0; d <= today; d++) { if (new Date(now.getFullYear(), now.getMonth(), d).getDay() !== 0) ds.push(d); }
    const a = P.sum(ses, m.a), t = P.sum(ses, m.t) / (terr ? 1 + TBUF() : 1); const last = ds.length - 1;
    const wts = ds.map((d, i) => (i === last ? D.dayProgress : 1) * ((D.dailyTrend[(d * 7) % D.dailyTrend.length] || {}).v || 1)); const wS = wts.reduce((p, q) => p + q, 0) || 1;
    const per = t / (isWk ? P.wk().len : D.monthDays); let cum = 0;
    return { t, a, per, days: ds.map((d, i) => { const v = a * wts[i] / wS; cum += v; return { d, l: i === last ? 'Today' : d + ' Nov', v, dt: per * (i === last ? D.dayProgress : 1), cum, today: i === last }; }) };
  }
  function dailyChart(ses, m, h, terr) {
    const X = dailyData(ses, m, terr); const fm = (val) => fmtM(m, val); const W = 640, H = h || 220, padL = 48, padB = 24, padT = 14, n = X.days.length;
    const max = niceT(Math.max(X.per, ...X.days.map((d) => d.v)) * 1.05 / 4) * 4; const y = (val) => padT + (H - padT - padB) * (1 - val / max); const bw = (W - padL) / n; const w = Math.min(bw * 0.56, 34);
    let g = ''; const L = [];
    for (let i = 0; i <= 4; i++) { const val = max / 4 * i; g += `<line class="gl${i ? '' : ' base'}" x1="${padL}" x2="${W}" y1="${y(val)}" y2="${y(val)}"/>`; L.push({ x: padL - 8, y: y(val), t: esc(fm(val)), k: 'ay' }); }
    let bars = ''; const cols = [];
    X.days.forEach((d, i) => {
      const r = d.v / Math.max(1, d.dt); const c = d.today ? TGC().secondary : TGC().primary;
      const x = padL + i * bw + (bw - w) / 2, top = y(d.v), bot = y(0), hh = Math.max(0, bot - top), rr = Math.min(4, w / 2, hh);
      if (hh) bars += `<path d="M${x.toFixed(1)} ${bot.toFixed(1)} V${(top + rr).toFixed(1)} Q${x.toFixed(1)} ${top.toFixed(1)} ${(x + rr).toFixed(1)} ${top.toFixed(1)} H${(x + w - rr).toFixed(1)} Q${(x + w).toFixed(1)} ${top.toFixed(1)} ${(x + w).toFixed(1)} ${(top + rr).toFixed(1)} V${bot.toFixed(1)} Z" fill="${c}"/>`;
      L.push({ x: padL + i * bw + bw / 2, y: H - 2, t: esc(d.today ? 'Today' : String(d.d)), k: 'ax' });
      cols.push({ x0: padL + i * bw, w: bw, cx: padL + i * bw + bw / 2, tip: `<b class="vt-h">${esc(d.today ? 'Today · so far' : d.l)}</b>${P.ch.tipRow(c, 'Achieved', esc(fm(d.v)))}${P.ch.tipRow('#14224a', 'Daily target', esc(fm(X.per)))}<span class="vt-n">${d.today ? 'Day still in progress' : P.pct(r) + ' of the daily target'} · ${P.pct(d.cum / Math.max(1, X.t))} of the month so far</span>` });
    });
    const tl = `<line x1="${padL}" x2="${W}" y1="${y(X.per).toFixed(1)}" y2="${y(X.per).toFixed(1)}" class="vz-tgt"/>`; L.push({ x: W, y: y(X.per) - 4, t: 'Daily target ' + esc(fm(X.per)), k: 'tg' });
    const full = X.days.filter((d) => !d.today); const met = full.filter((d) => d.v >= d.dt).length; const best = full.slice().sort((p, q) => q.v - p.v)[0];
    const need = Math.max(0, X.t - X.a) / remDays();
    return { chart: `<div class="tg3-sc" style="--bw:${(w / W * 100 * 1.8).toFixed(2)}%">${P.ch.frame(W, H, g + bars + tl, L, cols, 'vz-bars')}</div>`,
      stats: `<div class="tg3-ds"><div><span>Days at or above the daily target</span><b class="num">${P.num(met)} of ${P.num(full.length)}</b></div>${best ? `<div><span>Best day</span><b class="num">${esc(best.l)} · ${fm(best.v)}</b></div>` : ''}<div><span>Needed each day from now</span><b class="num" style="color:${need > X.per * 1.05 ? 'var(--tg2-bad)' : '#111a33'}">${fm(need)}</b></div></div>`,
      X, met, full, need };
  }
  // 19 Nov user: back to the line — achieved (cumulative) vs target to date
  const dailyLine = (ses, m, h, terr) => { const X = dailyData(ses, m, terr); let wd = 0; const tgt = X.days.map((d) => X.per * (wd += d.today ? D.dayProgress : 1));
    return P.ch.line({ labels: X.days.map((d) => d.l), series: [{ v: X.days.map((d) => d.cum), c: TGC().primary, area: 1, dots: 1, l: 'Achieved' }, { v: tgt, c: TGC().targetLine || '#8a96b3', dash: 1, l: 'Target to date' }], fmt: (v) => fmtM(m, v), h }) + P.ch.legend([[TGC().primary, 'Achieved (cumulative)'], [TGC().targetLine || '#8a96b3', 'Target to date']]); };
  function dailyCard(ses) {
    return P.card({ cls: 'tg3-daily', t: 'Daily progression', body: dailyLine(ses, MK.month[0], 330, 1) });
  }


  /* ---- 2 · Allocation (19 Nov user: SE targets and Allocation combined — a simple table of allocated targets) ----
     Cluster and dark-store targets are the VP-approved targets; SE targets carry the stretch buffer on top. Progress stays one small line per cell. */
  P.S.tg.al = ['city', 'store'].includes(P.S.tg.al) ? P.S.tg.al : 'city'; // 1 Dec user: city and dark store only, no cluster
  P.C.tgAlC = (v) => { P.S.tg.al = ['city', 'store'].includes(v) ? v : 'city'; };
  function allocation3() {
    const ses = P.ses(); const lvl = ['city', 'store'].includes(P.S.tg.al) ? P.S.tg.al : 'city'; const b = TBUF(); const L = MK[TSPAN()];
    const tv = (xs, m) => { const t = P.sum(xs, m.t); return lvl === 'se' ? t : t / (1 + b); };
    const by = (f) => Object.entries(P.groupBy(ses, f));
    const rows = lvl === 'se' ? ses.map((s) => ({ id: s.id, name: s.name, s, xs: [s] }))
      : lvl === 'store' ? by((s) => s.store).map(([id, xs]) => ({ id, name: P.storeName(id), sub: cityNm(xs[0].city), xs }))
      : by((s) => s.city).map(([id, xs]) => ({ id, name: cityNm(id), sub: `${P.num(P.uniq(xs.map((s) => s.store)).length)} dark stores`, xs }));
    rows.forEach((r) => { L.forEach((m) => { r['t_' + m.k] = tv(r.xs, m); r['a_' + m.k] = P.sum(r.xs, m.a); }); });
    const clT = {}; L.forEach((m) => { clT[m.k] = P.sum(ses, m.t) / (1 + b); });
    const cell = (x, m) => `<b>${fmtM(m, x['t_' + m.k])}</b>`; void clT;
    const basisL = (w) => (/^110%/.test(w || '') ? '' : /floor/i.test(w || '') ? 'Based on last month' : w || '');
    const lvlL = { city: 'City', store: 'Dark store', se: 'Sales executive' }[lvl];
    const note = `<div class="note mt8">SE targets add up to ${P.pct(1 + b)} of the cluster target, so it still lands if a few SEs miss. New SEs follow a ramp and approved leave is netted out before each week.</div>`;
    const pinTot = (html, lv) => { const all = { xs: ses }; L.forEach((m) => { all['t_' + m.k] = P.sum(ses, m.t) / (1 + b); all['a_' + m.k] = P.sum(ses, m.a); });
      const row = `<tr class="tg3-pin"><td><b>${MYCL} cluster target</b></td>${lv === 'se' ? '' : `<td class="num">${P.num(ses.length)}</td>`}${L.map((m) => `<td class="num">${cell(all, m, 1)}</td>`).join('')}${lv === 'store' ? '<td></td>' : ''}</tr>`;
      return html.replace('<tbody>', '<tbody>' + row); };
    const aiM = MK[TSPAN()].find((x) => x.k === P.S.tg.aik) || L[0];
    return `${allocAi(aiM, dd('tgAiK', aiM.k, L.map((x) => [x.k, x.l]), 'Target'))}
      ${P.card({ cls: 'tg3-al tcard', t: 'Allocated targets', acts: P.ddF('tgAlD', 'View by', [['city', 'City'], ['store', 'Dark store']], lvl, 'tgAlD'),
      body: (P.table({ id: 'tg3-al-' + lvl + TSPAN(), rows, bar: false, pageSize: lvl === 'se' ? 10 : 25, noun: { city: 'cities', store: 'dark stores', se: 'SEs' }[lvl],
        search: (x) => x.name + ' ' + (x.sub || ''), ph: 'Search ' + lvlL.toLowerCase(),
        sort: { k: 't_gmv', d: -1 }, rowAct: lvl === 'store' ? { act: 'drawer', args: (x) => ({ n: 'tgStoreAl', id: x.id, k: 'gmv' }) } : null,
        cols: [
          { k: 'name', l: lvlL, lock: 1, v: (x) => x.name, r: (x) => (x.s ? `${P.who(x.s)}${basisL(x.s.wtBasis) ? `<span class="tg2-bs" title="How this target was worked out">${esc(basisL(x.s.wtBasis))}</span>` : ''}${lvTag(x.s)}` : `<b>${esc(x.name)}</b>${x.sub ? `<span class="tg2-bs">${esc(x.sub)}</span>` : ''}`) },
          ...(lvl === 'se' ? [] : [{ k: 'n', l: 'SEs', num: 1, v: (x) => x.xs.length, r: (x) => P.num(x.xs.length) }]),
          ...L.map((m) => ({ k: 't_' + m.k, l: m.l, num: 1, v: (x) => x['t_' + m.k], r: (x) => cell(x, m), tip: m.derived ? 'Unique customers · last month’s buyers + 8%' : m.l })),
          ...(lvl === 'store' ? [{ k: 'act', l: '', nosort: 1, v: () => '', r: (x) => `<button type="button" class="btn xs tg3-rq" data-act="tgReqOpen" data-st="${x.id}" data-k="${aiM.k}" data-stop="1" title="Request a change to ${esc(x.name)}’s target" aria-label="Request a change to ${esc(x.name)}’s target">${icS('edit', 13)}</button>` }] : []),
        ] })) })}
      ${changeReqs()}`;
  }

  /* 1 Dec (feature list CM-75, CM-83): a dark store's targets split by SE · share of the store target, leave already netted out */
  P.drawers.tgStoreAl = (a) => {
    const st = a.id; const xs = P.ses().filter((s) => s.store === st); const L = MK[TSPAN()]; const m = L.find((x) => x.k === (a.k || 'gmv')) || L[0];
    const stT = P.sum(xs, m.t) / (1 + TBUF()); const seT = P.sum(xs, m.t); const lv = xs.filter((s) => lvDays(s) > 0);
    const tiles = `<div class="in2-ft">${[['Store target', fmtM(m, stT)], ['SEs', P.num(xs.length)], ['SE targets add up to', fmtM(m, seT)], ['Adjusted for leave', `${P.num(lv.length)} SE${lv.length === 1 ? '' : 's'}`]].map(([l, v]) => `<div><span>${l}</span><b class="num">${v}</b></div>`).join('')}</div>`;
    const rows = xs.map((s) => ({ s, t: m.t(s), sh: m.t(s) / Math.max(1, seT) })).sort((p2, q) => q.t - p2.t);
    const tbl = `<div class="in2-sc2"><h4>Share of the store target by SE</h4><div class="tscroll"><table class="t"><thead><tr><th>SE</th><th>Share</th><th>Target</th><th>Leave</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${P.who(r.s)}</td><td><b class="num">${P.pct(r.sh)}</b></td><td class="num">${fmtM(m, r.t)}</td><td>${lvDays(r.s) ? P.badge(`${lvDays(r.s)} day${lvDays(r.s) === 1 ? '' : 's'} netted out`, 'mute', 1) : '<span class="muted">None</span>'}</td></tr>`).join('')}</tbody></table></div></div>`;
    return { title: esc(P.storeName(st)) + ' · ' + esc(m.l), sub: 'Targets are set centrally; approved leave is netted out before each week.', wide: true, body: tiles + tbl,
      foot: `<span class="sp"></span><button class="btn" data-act="tgReqOpen" data-st="${st}" data-k="${m.k}">Request a change</button>` };
  };
  /* ---- 19 Nov user: Allocation intelligence + territory-level change requests (from Targets — New) ----
     The CM cannot change SE targets. They can ask to move target between dark stores, or change one store’s target, for approval. */
  const tgS = P.S.tg; tgS.reqs = tgS.reqs || []; tgS.rf = tgS.rf || 'all';
  const icS = (n, z = 14) => P.ic(n).replace('<svg ', `<svg style="width:${z}px;height:${z}px;flex:none" `);
  const stList = () => P.uniq(tSes().map((s) => s.store));
  const stCl = () => MYCL;
  const clNm = () => MYCL;
  const stT = (st, m) => P.sum(tSes().filter((s) => s.store === st), m.t) / (1 + TBUF());
  const fmtSg = (m, v) => `${v >= 0 ? '+' : '−'}${fmtM(m, Math.abs(v))}`;
  const bookOf = (s) => { const ms = (s.mechs || []).map((id) => D.mechById[id]).filter(Boolean); return { n: ms.length, pot: P.sum(ms, (x) => x.potVal || 0) }; };
  function allocFlags(m) {
    const out = []; const xs = tSes(); const ss = stList(); const totT = P.sum(ss, (st) => stT(st, m)) || 1;
    const pot = (st) => P.sum(xs.filter((s) => s.store === st), (s) => bookOf(s).pot); const totP = P.sum(ss, pot) || 1;
    ss.forEach((st) => { const sT = stT(st, m) / totT, sP = pot(st) / totP; const r = sT / Math.max(0.001, sP);
      if (r > 1.25) out.push({ st, sev: 2, k: 'pot', h: 'Target too high', b: `${P.pct(sT)} of the target, ${P.pct(sP)} of the potential.`, cta: 'Request change' });
      else if (r < 0.8) out.push({ st, sev: 1, k: 'low', h: 'Room for more', b: `${P.pct(sP)} of the potential, ${P.pct(sT)} of the target.`, cta: 'Request change' }); });
    if (m.k === 'gmv' && TSPAN() === 'month') xs.forEach((s) => { const o = bookOf(s); if (s.target.gmv > o.pot * 0.35 * 1.5) out.push({ s, sev: 1, k: 'book', h: 'Customer book too small', b: `Target is more than ${P.num(o.n)} customers can order.`, cta: 'Request change' }); });
    return out.sort((p, q) => q.sev - p.sev);
  }
  function allocAi(m, acts) {
    const F = allocFlags(m); const xs = tSes();
    void xs;
    const shown = tgS.aiAll ? F : F.slice(0, 3);
    const rows = shown.map((f) => `<div class="tn-af"><div class="tn-afh">${f.s ? P.who(f.s, P.storeName(f.s.store)) : `<span class="tn-afs"><b>${esc(P.storeName(f.st))}</b><small>${esc(cityNm((tSes().find((s) => s.store === f.st) || {}).city))}</small></span>`}<span class="tn-afk k-${f.k}">${esc(f.h)}</span></div><p>${esc(f.b)}</p>
      <div class="ft"><button type="button" class="btn sm" data-act="tgReqOpen" data-st="${f.s ? f.s.store : f.st}" data-k="${m.k}">${icS('edit')}${esc(f.cta)}</button></div></div>`).join('');
    return `<section class="cx-aid cx-oi tn-aai tg3-aai"><div class="cx-aid-h">${icS('sparkle', 16)}<div class="t"><b class="cx-oi-t">Allocation gaps</b></div>${acts ? `<span class="tg3-aia">${acts}</span>` : ''}</div>
      ${rows ? `<div class="tn-afl">${rows}</div>` : '<p class="muted small">Nothing looks out of line in this split.</p>'}</section>`;
  }
  P.A.tgAiAll = () => { tgS.aiAll = !tgS.aiAll; };
  P.C.tgAiK = (v) => { tgS.aik = v; };

  const PERIODS = () => (TSPAN() === 'week' ? [['wk', `Rest of week ${D.week.no}`], ['nwk', `Week ${D.week.no + 1}`]] : [['rom', 'Rest of November'], ['dec', 'December']]);
  const REASONS = ['Store potential has changed', 'Stock or supply issue at the store', 'Store closed for some days', 'SEs moved between stores', 'Target looks too easy', 'Other'];
  const MKk = (k) => MK[TSPAN()].find((x) => x.k === k) || MK[TSPAN()][0];
  P.A.tgReqOpen = (d) => { const m = MKk(d.k || tgS.aik || 'gmv'); const ss = stList(); let from = d.st || ''; if (!from && d.cl) from = ss.find((st) => stCl(st) === d.cl) || ss[0]; from = from || ss[0];
    const to = ss.find((st) => st !== from && stCl(st) === stCl(from)) || ss.find((st) => st !== from);
    tgS.adj = { type: 'move', k: m.k, from, to, amt: Math.round(stT(from, m) * 0.1), val: Math.round(stT(from, m)), reason: '', period: PERIODS()[0][0], note: '', step: 1 }; P.S.drawer = null; P.S.modal = { n: 'tgReq' }; };
  P.C.tgRqT = (v) => { tgS.adj.type = v === 'change' ? 'change' : 'move'; };
  P.C.tgRqK = (v) => { const a = tgS.adj; a.k = v; const m = MKk(v); a.amt = Math.round(stT(a.from, m) * 0.1); a.val = Math.round(stT(a.from, m)); };
  P.C.tgRqF = (v) => { const a = tgS.adj; a.from = v; a.val = Math.round(stT(v, MKk(a.k))); if (a.to === v) a.to = stList().find((st) => st !== v); };
  P.C.tgRqTo = (v) => { tgS.adj.to = v; };
  P.C.tgRqA = (v) => { const n = +String(v).replace(/[^\d.]/g, ''); if (isFinite(n) && n >= 0) tgS.adj.amt = Math.round(n); };
  P.C.tgRqV = (v) => { const n = +String(v).replace(/[^\d.]/g, ''); if (isFinite(n) && n >= 0) tgS.adj.val = Math.round(n); };
  P.C.tgRqR = (v) => { tgS.adj.reason = v; }; P.C.tgRqP = (v) => { tgS.adj.period = v; };
  P.I.tgRqN = (v) => { tgS.adj.note = v; return false; };
  P.A.tgRqStep = (d) => { const a = tgS.adj; if (+d.v === 2 && !a.reason) { P.toast('Choose a reason first', { err: 1 }); return; } if (+d.v === 2 && a.type === 'move' && a.from === a.to) { P.toast('Pick two different dark stores', { err: 1 }); return; } a.step = +d.v; };
  function rqImpact(a) {
    const m = MKk(a.k); const fT = stT(a.from, m), tT = a.to ? stT(a.to, m) : 0; const clId = stCl(a.from); const clT = (c) => P.sum(stList().filter((st) => stCl(st) === c), (st) => stT(st, m));
    if (a.type === 'move') { const same = stCl(a.to) === clId; return { m, lines: [[P.storeName(a.from), fT, fT - a.amt], [P.storeName(a.to), tT, tT + a.amt], [`${clNm(clId)} cluster total`, clT(clId), same ? clT(clId) : clT(clId) - a.amt]].concat(same ? [] : [[`${clNm(stCl(a.to))} (cluster)`, clT(stCl(a.to)), clT(stCl(a.to)) + a.amt]]), appr: same ? 'VP' : 'VP of Sales', why: same ? 'Your cluster total stays the same, so the VP approves.' : 'This moves target between clusters, so the VP of Sales approves.', sum: `Move ${fmtM(m, a.amt)} of ${m.l} from ${P.storeName(a.from)} to ${P.storeName(a.to)}` }; }
    const dl = a.val - fT; return { m, lines: [[P.storeName(a.from), fT, a.val], [`${clNm(clId)} cluster total`, clT(clId), clT(clId) + dl]], appr: 'VP of Sales', why: 'This changes your cluster total, so the VP of Sales approves.', sum: `Change ${P.storeName(a.from)}’s ${m.l} target from ${fmtM(m, fT)} to ${fmtM(m, a.val)}` };
  }
  P.modals.tgReq = () => {
    const a = tgS.adj; if (!a) return { title: 'Request a target change', body: P.empty('Pick a dark store first', '') };
    const I = rqImpact(a); const m = I.m; const ss = stList().slice().sort((p, q) => P.storeName(p).localeCompare(P.storeName(q)));
    const ch = (o, n) => `<span class="num">${fmtM(m, o)}</span> ${icS('right', 12)} <b class="num">${fmtM(m, n)}</b>${Math.round(n) !== Math.round(o) ? ` <span class="tn-d ${n > o ? 'up' : 'dn'}">${fmtSg(m, n - o)}</span>` : ' <span class="faint">no change</span>'}`;
    const prev = `<div class="tn-imp"><div class="tn-ih">Impact preview</div>${I.lines.map(([l, o, n]) => `<div class="tn-ir"><span>${esc(l)}</span><span>${ch(o, n)}</span></div>`).join('')}
      <div class="tn-ir sm"><span>SE targets</span><span class="faint">Recalculated by the target engine after approval</span></div>
      <div class="tn-ia">${P.badge('Needs ' + esc(I.appr), 'info', 1)}<span>${esc(I.why)}</span></div></div>`;
    if (a.step === 2) return { title: 'Submit target change request?', wide: 1,
      body: `<div class="grid g-2 tn-adj"><div class="tn-sum">${[['Request', I.sum], ['Effective', PERIODS().find((p) => p[0] === a.period)[1]], ['Reason', a.reason], ['Note', a.note || '—']].map(([l, v]) => `<div><span>${esc(l)}</span><b>${esc(v)}</b></div>`).join('')}</div>${prev}</div>`,
      foot: `<button class="btn" data-act="tgRqStep" data-v="1">${icS('left')}Back</button><span class="sp"></span><button class="btn primary" data-act="tgRqSubmit">${icS('send')}Submit for approval</button>` };
    const opt = (cur) => ss.map((st) => `<option value="${st}" ${st === cur ? 'selected' : ''}>${esc(P.storeName(st))} · ${esc(cityNm((tSes().find((s) => s.store === st) || {}).city))}</option>`).join('');
    return { title: 'Request a target change', wide: 1,
      body: `<div class="grid g-2 tn-adj"><div class="form">
        <div class="two"><div class="fld"><label for="tg-r-t">Change</label><select class="inp" id="tg-r-t" data-ch="tgRqT"><option value="move" ${a.type === 'move' ? 'selected' : ''}>Move target between dark stores</option><option value="change" ${a.type === 'change' ? 'selected' : ''}>Change a dark store’s target</option></select></div>
        <div class="fld"><label for="tg-r-k">Target</label><select class="inp" id="tg-r-k" data-ch="tgRqK">${MK[TSPAN()].map((x) => `<option value="${x.k}" ${x.k === a.k ? 'selected' : ''}>${esc(x.l)}</option>`).join('')}</select></div></div>
        ${a.type === 'move' ? `<div class="two"><div class="fld"><label for="tg-r-f">From</label><select class="inp" id="tg-r-f" data-ch="tgRqF">${opt(a.from)}</select></div><div class="fld"><label for="tg-r-to">To</label><select class="inp" id="tg-r-to" data-ch="tgRqTo">${opt(a.to)}</select></div></div>
          <div class="fld"><label for="tg-r-a">Amount to move</label><input class="inp num" id="tg-r-a" inputmode="numeric" data-ch="tgRqA" value="${a.amt}"><span class="hint">${P.pct(a.amt / Math.max(1, stT(a.from, m)))} of ${esc(P.storeName(a.from))}’s target</span></div>`
        : `<div class="two"><div class="fld"><label for="tg-r-f">Dark store</label><select class="inp" id="tg-r-f" data-ch="tgRqF">${opt(a.from)}</select></div><div class="fld"><label for="tg-r-v">New target</label><input class="inp num" id="tg-r-v" inputmode="numeric" data-ch="tgRqV" value="${a.val}"><span class="hint">Now ${fmtM(m, stT(a.from, m))}</span></div></div>`}
        <div class="two"><div class="fld"><label for="tg-r-r">Reason</label><select class="inp" id="tg-r-r" data-ch="tgRqR"><option value="">Choose…</option>${REASONS.map((r) => `<option ${r === a.reason ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select></div>
        <div class="fld"><label for="tg-r-p">Effective</label><select class="inp" id="tg-r-p" data-ch="tgRqP">${PERIODS().map(([k, l]) => `<option value="${k}" ${k === a.period ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div></div>
        <div class="fld"><label for="tg-r-n">Note for the approver</label><textarea class="inp" id="tg-r-n" data-in="tgRqN" maxlength="240" placeholder="Optional">${esc(a.note)}</textarea></div>
      </div>${prev}</div>`,
      foot: `<span class="sp"></span><button class="btn primary" data-act="tgRqStep" data-v="2">Review & submit ${icS('right')}</button>` };
  };
  P.A.tgRqSubmit = () => { const a = tgS.adj; const I = rqImpact(a);
    tgS.reqs.unshift({ id: 'TR-' + (2410 + tgS.reqs.length + 1), what: I.sum, k: a.k, eff: PERIODS().find((p) => p[0] === a.period)[1], reason: a.reason, at: 'Today', status: 'Pending', appr: I.appr, mine: 1 });
    P.S.modal = null; tgS.adj = null; tgS.rf = 'all'; P.log('Target change requested: ' + I.sum); P.toast('Request sent for approval · current targets stay live until then', { link: ['View request', '#/targets?tab=allocation'] }); };
  P.A.tgWithdraw = (d) => { const r = tgS.reqs.find((x) => x.id === d.id); if (r) r.status = 'Withdrawn'; P.toast('Request withdrawn'); };
  P.C.tgRfC = (v) => { tgS.rf = v; };
  function seedReqs() {
    const ss = stList(); const by = (nm) => ss.find((st) => (P.storeName(st) || '').toLowerCase().includes(nm));
    const a = by('sonipat') || ss[0], b = by('gurgaon') || ss[1], c = ss[3] || ss[0], d2 = ss[6] || ss[1];
    return [
      { id: 'TR-2410', what: `Move ₹4.2 L of Retail GMV from ${P.storeName(a)} to ${P.storeName(b)}`, eff: 'Rest of November', reason: 'Store potential has changed', at: '8 Nov', status: 'Pending', appr: 'VP' },
      { id: 'TR-2402', what: `Change ${P.storeName(c)}’s New customers target from 40 to 34`, eff: 'Rest of November', reason: 'Store closed for some days', at: '5 Nov', status: 'Approved', appr: 'VP of Sales', dec: 'VP of Sales · 6 Nov' },
      { id: 'TR-2399', what: `Move ₹2.0 L of Partnr GMV from ${P.storeName(d2)} to ${P.storeName(c)}`, eff: 'Rest of November', reason: 'SEs moved between stores', at: '3 Nov', status: 'Rejected', appr: 'VP', dec: `${(D.manager.reportsTo || {}).name || 'VP'} · 4 Nov · “Keep Partnr where the stock is”` },
    ];
  }
  const allReqs = () => tgS.reqs.concat(seedReqs());
  // 1 Dec user: only the requests still waiting; the approver in its own column; no status filter (approved ones are already live)
  function changeReqs() {
    const rows = allReqs().filter((r) => r.status === 'Pending');
    const tbl = `<div class="tscroll"><table class="t tn-ch"><thead><tr><th>Request</th><th>Change</th><th>Effective</th><th>Status</th><th>Approver</th><th>Action</th></tr></thead><tbody>
      ${rows.length ? rows.map((r) => `<tr><td><b>${esc(r.id)}</b><span class="tn-s">${esc(r.at)}</span></td><td>${esc(r.what)}<span class="tn-s">${esc(r.reason)}</span></td><td>${esc(r.eff)}</td><td>${P.badge('Pending approval', 'warn', 1)}</td><td>${esc(r.appr)}</td><td>${r.mine ? `<button type="button" class="btn sm" data-act="tgWithdraw" data-id="${r.id}">Withdraw</button>` : ''}</td></tr>`).join('') : `<tr><td colspan="6">${P.empty('No requests waiting', 'Approved changes are already in the targets above.')}</td></tr>`}</tbody></table></div>`;
    return P.card({ cls: 'tn-chc tg3-chc tcard', t: 'Target change requests', acts: `<button type="button" class="btn sm" data-act="tgReqOpen">${icS('plus')}New request</button>`, body: tbl });
  }

  P.css(`
  :root{--tg2-ok:#0b7a47;--tg2-warn:#b45309;--tg2-bad:#c8423b;--tg2-tgt:#dbe3f3}

  /* 19 Nov user: Targets & Allocation final */
  .tg3-ctx{display:flex;align-items:center;flex-wrap:wrap;gap:6px 8px;font-size:13px;color:#4a5470;margin:0 0 12px}.tg3-ctx b{color:#111a33;font-weight:600}.tg3-pin>td{background:#f6f8fc!important;border-bottom:1px solid #e3e8f2!important}.tg3-krow{margin-bottom:16px}.app .main .tg3-krow>.c5-kpi{grid-column:span 4!important}.tg3-krow .tg3-of{font:500 14px Geist,Inter,system-ui,sans-serif;color:#7a8296;margin-left:4px;align-self:flex-end;padding-bottom:3px}.tg3-krow .c5-hero{display:flex;align-items:baseline}.tg3-kbar{margin:10px 0 8px}.tg3-krow .c5-pace{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}@media (max-width:1100px){.app .main .tg3-krow>.c5-kpi{grid-column:span 6!important}}@media (max-width:640px){.app .main .tg3-krow>.c5-kpi{grid-column:span 12!important}}
  .tg3-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:16px}@media (max-width:1100px){.tg3-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (max-width:640px){.tg3-kpis{grid-template-columns:1fr}}
  .tg3-kc{display:flex;flex-direction:column;gap:8px;padding:16px 18px!important;position:relative;margin:0!important}.tg3-kh{display:flex;align-items:center;justify-content:space-between;gap:8px}.tg3-kh>span:first-child{font-size:13px;font-weight:600;color:#4a5470}.tg3-kh{min-height:28px}.tg3-kh .kai-b{width:28px;height:28px;flex:none;display:inline-grid;place-items:center;border-radius:8px;border:1px solid #e6e1fb;background:#fff;color:#6d4fe0;cursor:pointer;margin-left:auto}.tg3-kh .kai-b:hover{background:#f3f0ff;border-color:#d9d0fb}
  .tg3-kv b{font:600 22px Geist,Inter,system-ui,sans-serif;color:#111a33;letter-spacing:-.01em}.tg3-kv span{font:500 14px Geist,Inter,system-ui,sans-serif;color:#7a8296}
  .tg3-kf{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12.5px;color:#5b6478}.tg3-kf b{font-weight:600}.tg3-kd{position:absolute;right:18px;bottom:3px;font-size:10.5px;color:#9aa3b8}
  .tg2-cb b.tg3-mk{cursor:default;outline:none}.tg2-cb b.tg3-mk::before{content:'';position:absolute;inset:-4px -7px}
  .tg2-cb b.tg3-mk::after{content:attr(data-tip);position:absolute;bottom:calc(100% + 7px);left:50%;transform:translateX(-50%);background:#0f1d3a;color:#fff;font:500 11px/1.2 Inter,system-ui,sans-serif;padding:5px 8px;border-radius:6px;white-space:nowrap;z-index:6;opacity:0;pointer-events:none;transition:opacity .12s}
  .tg2-cb b.tg3-mk:hover::after,.tg2-cb b.tg3-mk:focus-visible::after{opacity:1}
  .tg3-row{align-items:stretch;margin-bottom:16px}.tg3-row>.card{margin:0!important}.tg2-types .tg2-tt{gap:16px}
  .tg3-sales .ch,.tg2-types .ch,.tg3-daily .ch,.tg2-bd .ch,.tg3-al .ch{align-items:center}
  .tg3-sc .vz-cross{width:var(--bw);transform:translateX(-50%);border-left:0;background:rgba(61,99,184,.08);border-radius:8px;top:4px;bottom:22px}
  .tg3-sc .vz-l.tg3-now{font-weight:700;color:#163a7f}.tg3-sc .vt-n{font-size:11.5px;color:#c9d2e4;margin-top:2px}
  .tg3-hl{background:repeating-linear-gradient(135deg,#eef1f6 0 3px,#dbe3f3 3px 6px)!important}
  .tg3-daily{margin-bottom:16px}
  .tg3-ds{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:14px}.tg3-ds>div{background:#f7f9fc;border:1px solid #edf0f5;border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:3px}.tg3-ds span{font-size:12px;color:#6d7794}.tg3-ds b{font:600 15px Geist,Inter,system-ui,sans-serif;color:#111a33}
  .tg3-dk{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .tg3-mk2{background:#fff;border:1px solid #e8ebf1;border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:6px;min-width:0;box-shadow:0 1px 2px rgba(16,24,40,.04)}
  .tg3-mk2 .l{font-size:12.5px;font-weight:600;color:#4a5470}.tg3-mk2>b{font:600 19px Geist,Inter,system-ui,sans-serif;color:#111a33;letter-spacing:-.01em}.tg3-mk2 .f{font-size:12px;color:#6d7794}.tg3-mk2 .tg3-st{display:flex}
  .tg3-ai{background:linear-gradient(135deg,#f6f3ff 0%,#f3f7ff 60%,#fff8ef 100%);border:1px solid #e0d9fb;border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:12px}
  .tg3-ai .h{display:flex;align-items:center;gap:7px;font-weight:600;font-size:14px;color:#111a33}
  .tg3-ai .sec>b{display:block;font-size:12px;font-weight:600;color:#5b43c8;text-transform:uppercase;letter-spacing:.04em;margin-bottom:6px}
  .tg3-ai ul{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:5px;font-size:13px;color:#333d55;line-height:1.45}.tg3-ai ul b{color:#111a33}
  .tg3-td{display:flex;flex-direction:column;gap:8px}.tg3-td .it{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid #ebe7fa;border-radius:10px;padding:10px 12px}.tg3-td .it>div{flex:1;display:flex;flex-direction:column;gap:2px}.tg3-td .it b{font-size:13px;color:#111a33}.tg3-td .it span{font-size:12px;color:#5b6478}

  .tn-chb{display:flex;flex-direction:column}.tn-afs{display:flex;flex-direction:column}.tn-afs b{font-size:13.5px;color:#111a33}.tn-afs small{font-size:12px;color:#7a8296}
  .tn-chc .acts{display:flex;gap:8px;align-items:center}.tn-s{display:block;font-size:11.5px;color:#7a8296;font-weight:400;margin-top:2px;white-space:nowrap}
  .tn-basis{font-size:13px;color:#4a5470;margin:0}.tn-basis b{color:#111a33}
  .tn-afl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;align-items:stretch}@media (max-width:1100px){.tn-afl{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .tn-af{display:flex;flex-direction:column;gap:8px;min-width:0;background:#fff;border:1px solid #ebe7fa;border-radius:12px;padding:12px 14px}.tn-af .ft{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto;padding-top:6px}.tn-af .tn-afk{align-self:flex-start}.tn-af p{margin:0;font-size:12.5px;color:#4a5470}
  .tn-afk{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:6px;font-size:11.5px;font-weight:600;background:#f1f3f7;color:#4a5470}.tn-afk.k-pot{background:#fde9e6;color:#b42318}.tn-afk.k-low{background:#eef2fb;color:#2b4f9e}.tn-afk.k-book{background:#fff4e0;color:#9a6400}
  .tn-adj{gap:24px;align-items:start}.tn-imp{border:1px solid #e8ebf1;border-radius:12px;padding:14px 16px;background:#fafbfd;display:flex;flex-direction:column;gap:8px}.tn-ih{font-weight:600;font-size:13px;color:#111a33;width:100%}
  .tn-ir{display:flex;justify-content:space-between;gap:10px;font-size:12.5px;color:#4a5470;align-items:center}.tn-ir>span:last-child{display:inline-flex;align-items:center;gap:4px;white-space:nowrap}.tn-ir.sm{font-size:12px}
  .tn-d{font-size:11.5px;font-weight:600}.tn-d.up{color:#1d7a4f}.tn-d.dn{color:#c0322a}.tn-ia{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:6px;padding-top:10px;border-top:1px solid #eef0f4;font-size:12px;color:#4a5470}
  .tn-sum{display:flex;flex-direction:column;gap:10px}.tn-sum div{display:flex;flex-direction:column;gap:2px}.tn-sum span{font-size:11.5px;color:#7a8296}.tn-sum b{font-size:13px;color:#111a33;font-weight:600}.tn-more{margin-top:4px;align-self:flex-start;font-weight:600}
  .tn-ch td,.tn-ch th{padding-left:10px!important;padding-right:10px!important;vertical-align:top}.tn-ch td.num{white-space:nowrap}.tn-ch .tn-s{white-space:normal}.tn-ch td:first-child{min-width:150px}
  .tg3-aai{margin:0 0 16px!important}.tg3-aai .cx-aid-h{align-items:center}.tg3-aia{margin-left:auto}.tg3-rq{width:28px;padding:0!important;justify-content:center}.tg3-al td,.tg3-al th{padding-left:10px!important;padding-right:10px!important}.tg3-al th{white-space:normal!important;line-height:1.25;vertical-align:bottom}.tg3-al .tscroll,.tg3-al .tbl-wrap{overflow-x:auto}.tg3-chc{margin-top:16px}.tg3-tot .tg2-dd{height:32px}
  .tg3-tot{gap:6px 10px}.tg3-tot b{font-weight:600}
  .tg3-al td .tg2-bs{margin-top:2px}.tg3-al .ch h2{display:flex;align-items:center;gap:6px}
  .tg2-dd{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 4px 0 12px;border:1px solid #e3e7ef;border-radius:10px;background:#fff;font-size:12.5px;color:#5b6478;white-space:nowrap}
  .tg2-dd select.inp{border:0!important;background-color:transparent!important;box-shadow:none!important;font:600 12.5px Inter,system-ui,sans-serif;color:#111a33;height:34px!important;padding:0 26px 0 0!important;field-sizing:content;min-width:0;width:auto!important}
  .tg2-bd .acts{display:flex;gap:8px;flex-wrap:wrap}
  .tg2-cb{position:relative;height:8px;border-radius:99px;background:#eef1f6;overflow:visible}.tg2-cb i{position:absolute;left:0;top:0;bottom:0;border-radius:99px}.tg2-cb b{position:absolute;top:-3px;width:2px;height:14px;background:#14224a;border-radius:2px}
  .tg2-tr .v em{font-style:normal;font-weight:600;margin-left:4px}.tg2-tr .tg2-cb{grid-area:p}
  .tg2-lg{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:14px;font-size:12px;color:#5b6478}.tg2-lg span{display:inline-flex;align-items:center;gap:6px}.tg2-lg i{width:10px;height:10px;border-radius:3px}.tg2-lg b{width:2px;height:12px;background:#14224a;border-radius:2px}
  .tg2-wg{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;align-items:end}
  .tg2-wc{display:flex;flex-direction:column;align-items:stretch;gap:8px;padding:28px 6px 8px;border-radius:10px;position:relative}
  .tg2-wc.now{background:#f1f5fd;box-shadow:inset 0 0 0 1px #c9d6f2}.tg2-wc>em{position:absolute;top:6px;left:0;right:0;text-align:center;font-style:normal;font-size:11px;font-weight:600;color:#163a7f}
  .tg2-wb{height:190px;display:flex;align-items:flex-end;justify-content:center;gap:6px}
  .tg2-wb>div{width:30%;max-width:34px;border-radius:6px 6px 2px 2px;position:relative;min-height:2px}.tg2-wb .bt{background:var(--tg2-tgt)}.tg2-wb .ba.none{height:0}
  .tg2-wc.next .bt{background:repeating-linear-gradient(135deg,#e9eef8 0 6px,#dbe3f3 6px 12px)}
  .tg2-wb span{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);margin-bottom:3px;font-size:10.5px;font-weight:600;color:#4a5470;white-space:nowrap}
  .tg2-wl{display:flex;flex-direction:column;align-items:center;gap:1px;text-align:center}.tg2-wl b{font-size:12.5px;color:#111a33}.tg2-wl span{font-size:11.5px;color:#6d7794}.tg2-wl small{font-size:11.5px;font-weight:600;color:#8a93a8}
  .tg2-ai{margin:0 0 14px!important}
  .tg2-kb{display:inline-flex;gap:6px;flex-wrap:nowrap;white-space:nowrap}.tg2-sew .tg2-gap+.tg2-bs{white-space:normal;max-width:150px}
  .tg2-tr .s{grid-area:s;font-size:12px;color:#6d7794}.tg2-tr .s b{font-weight:600}
  .tg2-gap{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:6px;font-size:12px;font-weight:600;white-space:nowrap;text-decoration:none;background:#f1f3f7;color:#4a5470}.tg2-gap:hover{text-decoration:underline}
  .tg2-gap.g-visits{background:#eef2fb;color:#2b4f9e}.tg2-gap.g-conv{background:#fff4e0;color:#9a6400}.tg2-gap.g-partnr{background:#fde9e6;color:#b42318}.tg2-gap.g-days{background:#efeafd;color:#5b43c8}
  .tg2-do{margin-bottom:16px;background:linear-gradient(135deg,#f6f3ff 0%,#f3f7ff 60%,#fff8ef 100%)!important;border-color:#e0d9fb!important}
  .tg2-dl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}@media (max-width:1100px){.tg2-dl{grid-template-columns:1fr}}
  .tg2-di{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"t g" "t b";gap:6px 14px;align-items:center;background:#fff;border:1px solid #ebe7fa;border-radius:12px;padding:14px 16px}
  .tg2-di .tx{grid-area:t;display:flex;flex-direction:column;gap:4px}.tg2-di .tx b{font-size:13.5px;color:#111a33}.tg2-di .tx span{font-size:12.5px;color:#5b6478;line-height:1.4}
  .tg2-di .gn{grid-area:g;text-align:right;display:flex;flex-direction:column}.tg2-di .gn b{font-size:16px;color:#1d7a4f}.tg2-di .gn small{font-size:11px;color:#8a93a8}.tg2-di .btn{grid-area:b;justify-self:end}
  .tg2-dn{margin-top:12px;font-size:12.5px;color:#4a5470}.tg2-dn b{color:#111a33}
  .tg2-k{margin-bottom:16px}.tg2-k .kf{flex-wrap:wrap;gap:6px}
  .tg2-ws{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-bottom:16px}
  .tg2-wk{background:#fff;border:1px solid #e8ebf1;border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:6px;min-width:0}
  .tg2-wk.now{border-color:#163a7f;box-shadow:inset 0 0 0 1px #163a7f}.tg2-wk.next{background:#fafbfd}
  .tg2-wk .h{display:flex;align-items:baseline;gap:8px;font-size:12.5px;color:#5b6478;flex-wrap:wrap}.tg2-wk .h b{color:#111a33;font-size:13px}.tg2-wk .h em{font-style:normal;margin-left:auto;font-size:11px;font-weight:600;color:#163a7f}
  .tg2-wk .v{font-size:15px;font-weight:600;color:#111a33}.tg2-wk .v .faint{font-weight:400;font-size:12.5px}
  .tg2-wk .s{display:flex;flex-direction:column;gap:6px;font-size:12px}.tg2-wk .s .badge{align-self:flex-start}
  .tg2-tt{display:flex;flex-direction:column;gap:14px}.tg2-full .tg2-tt{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px 28px}.tg2-full{margin-bottom:16px}
  @media (max-width:1100px){.tg2-full .tg2-tt{grid-template-columns:1fr}}
  .tg2-tr{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"l v" "p p" "s s";gap:4px 10px;align-items:center}
  .tg2-tr .l{grid-area:l;font-weight:600;font-size:13px;color:#111a33}.tg2-tr .v{grid-area:v;font-size:12.5px;color:#5b6478}.tg2-tr .v b{color:#111a33}
  .tg2-tr .prog{grid-area:p}.tg2-tr .s{grid-area:s}
  .tg2-mp{margin-bottom:10px}.tbar .tg2-mp{margin:0}
  .tg2-pb{display:flex;align-items:center;gap:8px;min-width:130px}.tg2-pb .prog{flex:1}.tg2-pb span{font-size:12.5px;min-width:34px;text-align:right}
  .tg2-bs{display:block;font-size:11.5px;color:#7a8296;font-weight:400;white-space:nowrap;margin-top:2px}.tg2-lv{display:block;font-size:11px;font-weight:500;color:#6d4fe0;white-space:nowrap;margin-top:2px}
  .tg2-fd{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:6px;font-size:12.5px;font-weight:600}.tg2-fd.ok{background:#e7f6ee;color:#1d7a4f}.tg2-fd.bad{background:#fde4e1;color:#c0322a}
  .tg2-line{display:flex;align-items:center;flex-wrap:wrap;gap:6px 8px;font-size:13px;color:#4a5470;margin:0 0 14px}.tg2-line b{color:#111a33}.tg2-line .sp{flex:1}.tg2-line .tg2-mp{margin:0}
  .tg2-ty{display:inline-flex;align-items:center;height:18px;padding:0 6px;border-radius:5px;background:#f1f3f7;color:#5b6478;font-size:10.5px;font-weight:600;margin-left:6px;vertical-align:1px}.tg2-ty.new{background:#efeafd;color:#5b43c8}
  .tg2-sp>td{background:#fafbfd;padding:6px 12px 12px!important}.tg2-st{width:100%}.tg2-st th{background:transparent!important}
  .tg2-vs{margin-bottom:16px}.tg2-vg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px}.tg2-vh{font-weight:600;font-size:14px;color:#111a33;margin-bottom:6px}.tg2-vs .list .li{align-items:flex-start;padding:6px 0}.tg2-how{padding-left:24px;border-left:1px solid #eef0f4;font-size:12.5px;color:#4a5470}@media (max-width:900px){.tg2-vg{grid-template-columns:1fr}.tg2-how{padding-left:0;border-left:0}}
  .tg2-sew td,.tg2-sew th{padding-left:10px!important;padding-right:10px!important}.tg2-sew td .small{white-space:normal;display:block;max-width:150px}.tg2-sew .tg2-pb{min-width:110px}.tg2-how b{color:#111a33}.tg2-how ul{margin:6px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:4px}
  @media (max-width:1100px){.tg2-ws{grid-template-columns:repeat(2,minmax(0,1fr))}}
  `);

  /* ================= INCENTIVES ================= */
  const nextMilestone = (s) => {
    if (s.cohort === 'None') return 'No target this week'; if (s.gate !== 'open') { const need = P.gateNeed(s) - s.gatePct; return 'Gate · ' + P.pct(Math.max(0, need)) + ' more ' + (s.cohort === 'Orange' ? 'Partnr sales' : 'new/reactivated'); }
    const m = [0.8, 1, 1.2].find((x) => s.pace < x); return m ? 'Total sales ' + Math.round(m * 100) + '%' : 'All milestones reached';
  };
  const reason = (s) => (s.gate === 'open' ? 'Gate open · qualifying orders count' : s.gate === 'atrisk' ? 'Gate below threshold — earnings held as provisional' : 'Gate locked — no incentive accrues yet');
  /* ---- Monthly gate (next to the weekly gate). Non-Orange: new + reactivated customers MTD vs a month count;
     Orange: Partnr GMV MTD vs the month Partnr target. Pace = actual ÷ (gate × share of month elapsed). */
  P.mGate = (s) => {
    if (s.cohort === 'None') return null;
    const o = s.cohort === 'Orange'; const have = o ? s.p.mtd.partnr : s.p.mtd.newc + s.p.mtd.react; const need = o ? s.target.partnr : Math.max(1, (s.target.newc || 0) + (s.target.react || 0)); // 30 Nov user: the gate is the SE’s own new + reactivated target, the same number Targets shows
    const pct = have / Math.max(1, need); const pace = have / Math.max(1, need * expShare);
    const risk = pace < P.cfg('mgate_risk_pace');
    const label = o ? `${P.inr(have)} of ${P.inr(need)} Partnr` : `${have} of ${need} new customers`;
    const left = o ? P.inr(Math.max(0, need - have)) + ' Partnr to go' : Math.max(0, need - have) + ' customers to go';
    return { have, need, pct, pace, risk, label, left };
  };
  const mGateCell = (s) => { const m = P.mGate(s); if (!m) return '<span class="muted">—</span>'; return `<div class="mg-cell" title="Monthly gate: ${esc(m.label)} · ${P.pct(m.pct)} · pace ${P.pct(m.pace)}">${P.prog(m.pct, { marker: expShare })}<span class="mg-t">${esc(m.label.replace(' new customers', '').replace(' Partnr', ''))}</span>${m.risk ? '<span class="dst-pc neg"><i></i>Month at risk</span>' : ''}</div>`; };
  const cohortRO = () => `<span class="mg-ro" title="Cohorts are set monthly by leadership. CMs cannot change them.">${P.ic('lock').replace('<svg ', '<svg style="width:12px;height:12px" ')}Cohorts set monthly by leadership</span>`;

  /* ---- Local SE incentives designed by the CM (client 12–13 Nov 2026). Mirrors the client's own Targets & Incentives tool:
     dimension (brand / L3 category / brand × category) → metric → threshold → target type → optional slabs.
     CMs create daily incentives only (today / tomorrow); monthly incentives are set centrally by Sandeep. Sandeep (SEP) / VP approves.
     Customer offers are the pricing team's; the CM never configures them. AI budget keeps the rule of thumb ≈ 1% of expected GMV. */
  const LI_MET = { gmv: ['GMV', 'GMV'], orders: ['Delivered orders', 'delivered orders'], txc: ['Transacting customers', 'transacting customers'], ftc: ['First-time transacting customers', 'first-time customers'], aov: ['Delivered orders above an AOV', 'orders above AOV'] };
  const LI_DIM = { brand: 'Brand', cat: 'L3 category', both: 'Brand × category' };
  const LI_DUR = { today: ['Today', 1], tomorrow: ['Tomorrow', 1] };
  const LI_TT = { same: 'Same for every SE', hist: 'Derived from history', upload: 'Upload per-SE file' };
  const LI_OFFERS = 'Customer offers are set by the pricing team. You design SE incentives only.';
  D.localInc = D.localInc || [];
  const L3s = () => [...new Set(D.skus.map((k) => k.sub))];
  const brandL3 = (b) => [...new Set(D.skus.filter((k) => k.brand === b).map((k) => k.sub))];
  const liDimSkus = (f) => D.skus.filter((k) => (f.dim === 'cat' || k.brand === f.brand) && (f.dim === 'brand' || k.sub === f.cat));
  const liDimL = (f) => (f.dim === 'brand' ? f.brand : f.dim === 'cat' ? f.cat : f.brand + ' × ' + f.cat);
  const liSes = (f) => (f.scope === 'ses' ? f.ses.map((id) => D.seById[id]).filter((s) => s && P.seOK(s)) : P.ses((s) => f.stores.includes(s.store)));
  const liUsual = (s, met, sh) => { const m = s.p.mtd; return ({ gmv: m.gmv, orders: m.orders, txc: m.buyers, ftc: m.firstTime, aov: m.orders * 0.35 }[met] || 0) / Math.max(1, D.elapsedDays) * sh; };
  const liRound = (met, v) => (met === 'gmv' ? Math.max(500, Math.round(v / 500) * 500) : Math.max(1, Math.ceil(v)));
  const liFmt = (met, v) => (met === 'gmv' ? P.inr(v) + ' GMV' : P.num(v) + ' ' + LI_MET[met][1]);
  const liSuggest = (f) => {
    const ses = liSes(f); const days = 1;
    const sh = Math.max(0.005, P.sum(liDimSkus(f), 'gmv') / Math.max(1, P.sum(D.skus, 'gmv')));
    const perDay = P.sum(ses, (s) => s.p.mtd.gmv) / Math.max(1, D.elapsedDays) * sh; const exp = perDay * days;
    const per = ses.length ? Math.max(50, Math.round(exp * 0.01 / ses.length / 50) * 50) : 0;
    const goal = liRound(f.metric, P.sum(ses, (s) => liUsual(s, f.metric, sh)) / Math.max(1, ses.length) * 1.2);
    return { ses, days, exp, perDay, sh, budget: per * ses.length, per, goal };
  };
  // per-SE goal: same for all · 1.2× the SE's own usual (history) · from the uploaded file (mocked from history)
  const liGoalOf = (f, sg, s) => (f.ttype === 'hist' ? liRound(f.metric, liUsual(s, f.metric, sg.sh) * 1.2) : f.ttype === 'upload' ? liRound(f.metric, liUsual(s, f.metric, sg.sh) * (1.1 + D.seeded('up' + s.id)() * 0.3)) : (f.goalN !== '' ? +f.goalN : sg.goal));
  const liSlabsOK = (f) => f.slabs.length && f.slabs.every((x) => +x.min > 0 && +x.amt > 0);
  const liBlank = () => ({ name: '', scope: 'stores', stores: dstRows().slice(0, 2).map((r) => r.id), ses: [], dim: 'brand', brand: D.brands.includes('Partnr') ? 'Partnr' : D.brands[0], cat: 'Engine oil', metric: 'orders', aovMin: 1500, dur: 'tomorrow', ttype: 'same', goalN: '', reward: '', slabOn: false, slabs: [], file: '' }); // defaults to the two stores furthest behind pace
  P.S.liForm = null;
  const lf = () => P.S.liForm || (P.S.liForm = liBlank());
  const lockIc = () => P.ic('lock').replace('<svg ', '<svg style="width:12px;height:12px;flex:none" ');
  P.modals.localInc = () => {
    if (!P.S.liForm) P.S.liForm = liBlank();
    const f = P.S.liForm; const all = P.ses();
    const cats = f.dim === 'both' ? brandL3(f.brand) : L3s(); if (!cats.includes(f.cat)) f.cat = cats[0];
    const sg = liSuggest(f);
    const stores = all.map((s) => s.store).filter((v, i, a) => a.indexOf(v) === i);
    const reward = f.reward !== '' ? +f.reward : sg.per; const goalN = f.goalN !== '' ? +f.goalN : sg.goal;
    const pick = f.scope === 'stores'
      ? `<div class="li-pick">${stores.map((id) => { const n = all.filter((s) => s.store === id).length; return `<label class="li-opt"><input type="checkbox" data-act="liStore" data-id="${id}" ${f.stores.includes(id) ? 'checked' : ''}><span>${esc(P.storeName(id))}</span><em>${n} SE${n === 1 ? '' : 's'}</em></label>`; }).join('')}</div>`
      : `<div class="li-pick li-ses">${all.slice().sort(P.by('name')).map((s) => `<label class="li-opt"><input type="checkbox" data-act="liSe" data-id="${s.id}" ${f.ses.includes(s.id) ? 'checked' : ''}><span>${esc(s.name)}</span><em>${esc(P.storeName(s.store))}</em></label>`).join('')}</div>`;
    const sel = (id, k, opts, cur, lab) => `<select class="inp" id="${id}" data-ch="liT" data-k="${k}" aria-label="${esc(lab)}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    const dimPick = `<div class="li-dimp">${f.dim !== 'cat' ? sel('li-b', 'brand', D.brands.map((b) => [b, b]), f.brand, 'Brand') : ''}${f.dim !== 'brand' ? sel('li-c', 'cat', cats.map((c) => [c, c]), f.cat, 'L3 category') : ''}</div>`;
    const prev = sg.ses.slice(0, 4).map((s) => `${esc(s.name.split(' ')[0])} <b>${liGoalOf(f, sg, s)}</b>`).join(' · ') + (sg.ses.length > 4 ? ` · +${sg.ses.length - 4} more` : '');
    const target = f.ttype === 'same'
      ? `<div class="fld"><label for="li-g">Threshold per SE (${esc(LI_MET[f.metric][1])})</label><input class="inp" id="li-g" type="number" min="1" data-ch="liF" data-k="goalN" value="${goalN}"><span class="hint">Suggested ${f.metric === 'gmv' ? P.inr(sg.goal) : sg.goal} · about 1.2× their usual ${esc(liDimL(f))}</span></div>`
      : f.ttype === 'hist'
        ? `<div class="li-box"><div class="small">Each SE gets <b>1.2×</b> their own usual ${esc(LI_MET[f.metric][1])} in ${esc(liDimL(f))}.</div><div class="muted small mt4">${prev || 'Pick dark stores or SEs first.'}</div></div>`
        : `<div class="li-box"><div class="row wrap" style="gap:8px;align-items:center"><span class="small"><b>File format</b> (CSV, one row per SE)</span><span class="sp"></span>${f.file ? `<span class="li-file">${P.ic('check').replace('<svg ', '<svg style="width:12px;height:12px" ')}<span>${esc(f.file)} · ${sg.ses.length} SEs matched</span></span><button type="button" class="btn xs" data-act="liUpload">Remove</button>` : `<button type="button" class="btn xs" data-act="liUpload">${P.ic('up')}Upload file</button>`}</div>
          <pre class="li-fmt">phone, target\n${sg.ses.slice(0, 2).map((s) => `${esc(s.phone || '98xxxxxx01')}, ${liGoalOf(f, sg, s)}`).join('\n') || '9876500001, 10'}</pre>${f.file ? `<div class="muted small">${prev}</div>` : ''}</div>`;
    const slabs = f.slabOn
      ? `<div class="li-slabs">${f.slabs.map((x, i) => `<div class="li-slab"><span class="muted small">From</span><input class="inp" type="number" min="1" data-ch="liSl" data-i="${i}" data-f="min" value="${x.min}" aria-label="Slab ${i + 1} minimum ${esc(LI_MET[f.metric][1])}"><span class="muted small">${f.metric === 'gmv' ? '₹ GMV' : esc(LI_MET[f.metric][1])} →</span><span class="muted small">₹</span><input class="inp" type="number" min="0" step="50" data-ch="liSl" data-i="${i}" data-f="amt" value="${x.amt}" aria-label="Slab ${i + 1} reward"><span class="muted small">per SE</span>${f.slabs.length > 1 ? `<button type="button" class="btn xs" data-act="liSlDel" data-i="${i}" aria-label="Remove slab ${i + 1}" title="Remove slab">${P.ic('x')}</button>` : ''}</div>`).join('')}
          ${f.slabs.length < 5 ? `<button type="button" class="btn xs" data-act="liSlAdd">${P.ic('plus')}Add slab</button>` : ''}</div>`
      : `<div class="fld"><label for="li-r">Reward per SE on hitting the goal (₹)</label><input class="inp" id="li-r" type="number" min="0" step="50" data-ch="liF" data-k="reward" value="${reward}"><span class="hint">Total ${P.inr(reward * sg.ses.length)} for ${sg.ses.length} SEs</span></div>`;
    const ok = sg.ses.length && (f.slabOn ? liSlabsOK(f) : reward > 0) && (f.ttype !== 'upload' || f.file) && (f.ttype !== 'same' || goalN > 0);
    return {
      title: 'Design a daily SE incentive', sub: LI_OFFERS, wide: true,
      body: `<div class="form li-form">
        <div class="li-ro">${lockIc()}<span>Monthly incentives are set centrally by Sandeep. You can create daily ones for today or tomorrow.</span></div>
        <div class="two"><div class="fld"><label for="li-n">Name</label><input class="inp" id="li-n" data-ch="liT" data-k="name" value="${esc(f.name)}" placeholder="${esc(liDimL(f) + ' push')}"></div>
          <div class="fld"><span class="lb">When</span>${P.pills(Object.keys(LI_DUR).map((k) => [k, LI_DUR[k][0]]), f.dur, (id) => `data-act="liSet" data-k="dur" data-v="${id}"`)}</div></div>
        <div class="fld"><span class="lb">Who</span>${P.pills([['stores', 'Dark stores'], ['ses', 'Selected SEs']], f.scope, (id) => `data-act="liScope" data-v="${id}"`)}${pick}<span class="hint">${sg.ses.length} SE${sg.ses.length === 1 ? '' : 's'} in scope</span></div>
        <div class="fld"><span class="lb">Dimension</span><div class="row wrap" style="gap:8px;align-items:center">${P.pills(Object.keys(LI_DIM).map((k) => [k, LI_DIM[k]]), f.dim, (id) => `data-act="liSet" data-k="dim" data-v="${id}"`)}${dimPick}</div></div>
        <div class="two"><div class="fld"><label for="li-m">Metric</label>${sel('li-m', 'metric', Object.keys(LI_MET).map((k) => [k, LI_MET[k][0]]), f.metric, 'Metric')}</div>
          ${f.metric === 'aov' ? `<div class="fld"><label for="li-aov">Minimum order value (₹)</label><input class="inp" id="li-aov" type="number" min="0" step="100" data-ch="liF" data-k="aovMin" value="${f.aovMin}"></div>` : '<div></div>'}</div>
        <div class="fld"><span class="lb">Target</span>${P.pills(Object.keys(LI_TT).map((k) => [k, LI_TT[k]]), f.ttype, (id) => `data-act="liSet" data-k="ttype" data-v="${id}"`)}</div>
        ${target}
        <div class="fld"><label class="li-chk"><input type="checkbox" data-act="liSlab" ${f.slabOn ? 'checked' : ''}>Slab-based reward</label>${slabs}</div>
        ${sg.ses.length ? `<div class="ds-ai li-ai">${ic('sparkle', 14)}<span>Suggest <b>₹${P.num(sg.per)} per SE</b> · <b>${P.inr(sg.budget)}</b> total, about 1% of ${P.inr(sg.exp)} expected ${esc(liDimL(f))} GMV (${P.pct(sg.sh, 1)} of sales) for ${esc(LI_DUR[f.dur][0].toLowerCase())}.</span>${!f.slabOn && f.reward !== '' && +f.reward !== sg.per ? '<button type="button" class="btn xs" data-act="liUse">Use</button>' : ''}</div>` : '<div class="note">Pick at least one dark store or SE.</div>'}
        <div class="steps">${['You design', 'Sandeep (SEP) / VP approves', 'Live for SEs'].map((l, i) => `<span class="${i === 0 ? 'on' : ''}">${l}</span>`).join('<span class="faint">→</span>')}</div></div>`,
      foot: `<span class="muted small">Tracked weekly · paid with the month, a month later</span><span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="liSubmit" ${ok ? '' : 'disabled'} title="${ok ? '' : esc(f.ttype === 'upload' && !f.file ? 'Upload the per-SE file first' : 'Complete the form first')}">${P.ic('send')}Send to Sandeep (SEP) / VP</button>`,
    };
  };
  P.A.liOpen = () => { P.S.liForm = liBlank(); P.S.modal = { n: 'localInc' }; };
  P.A.liScope = (d) => { const f = lf(); f.scope = d.v === 'ses' ? 'ses' : 'stores'; f.reward = ''; };
  P.A.liSet = (d) => { const f = lf(); f[d.k] = d.v; f.goalN = ''; if (d.k !== 'ttype') f.reward = ''; };
  const tog = (arr, id) => (arr.includes(id) ? arr.filter((x) => x !== id) : arr.concat(id));
  P.A.liStore = (d) => { const f = lf(); f.stores = tog(f.stores, d.id); f.reward = ''; };
  P.A.liSe = (d) => { const f = lf(); f.ses = tog(f.ses, d.id); f.reward = ''; };
  P.A.liUse = () => { lf().reward = ''; };
  P.A.liUpload = () => { const f = lf(); f.file = f.file ? '' : 'se_targets_' + f.dur + '.csv'; };
  P.A.liSlab = () => {
    const f = lf(); f.slabOn = !f.slabOn;
    if (f.slabOn && !f.slabs.length) { const sg = liSuggest(f); const g = f.goalN !== '' ? +f.goalN : sg.goal; const r = f.reward !== '' ? +f.reward : sg.per; f.slabs = [{ min: g, amt: r }, { min: liRound(f.metric, g * 1.5), amt: Math.round(r * 1.8 / 50) * 50 }]; }
  };
  P.A.liSlAdd = () => { const f = lf(); const l = f.slabs[f.slabs.length - 1] || { min: 1, amt: 100 }; f.slabs.push({ min: liRound(f.metric, l.min * 1.4), amt: Math.round(l.amt * 1.5 / 50) * 50 }); };
  P.A.liSlDel = (d) => { const f = lf(); f.slabs.splice(+d.i, 1); };
  P.C.liSl = (v, el) => { const x = lf().slabs[+el.dataset.i]; if (x) x[el.dataset.f] = Math.max(0, +v || 0); };
  P.C.liF = (v, el) => { lf()[el.dataset.k] = v === '' ? '' : Math.max(0, +v || 0); };
  P.C.liT = (v, el) => { const f = lf(); const k = el.dataset.k; f[k] = String(v); if (k !== 'name') { f.goalN = ''; f.reward = ''; } };
  P.A.liSubmit = () => {
    const f = P.S.liForm || liBlank(); const sg = liSuggest(f); if (!sg.ses.length) { P.toast('Pick a dark store or SE first', { err: 1 }); return; }
    if (f.ttype === 'upload' && !f.file) { P.toast('Upload the per-SE file first', { err: 1 }); return; }
    if (f.slabOn && !liSlabsOK(f)) { P.toast('Every slab needs a minimum and a reward', { err: 1 }); return; }
    const reward = f.slabOn ? Math.max(...f.slabs.map((x) => +x.amt)) : f.reward !== '' ? +f.reward : sg.per;
    const goalN = f.goalN !== '' ? +f.goalN : sg.goal;
    const scope = f.scope === 'stores' ? f.stores.map(P.storeName).join(' + ') : sg.ses.length + ' selected SEs';
    const met = LI_MET[f.metric][0] + (f.metric === 'aov' ? ' ≥ ₹' + P.num(f.aovMin) : '');
    const goalTxt = f.ttype === 'same' ? liFmt(f.metric, goalN) + ' per SE' : f.ttype === 'hist' ? 'per-SE goals from history' : 'per-SE goals from file';
    const rewardTxt = f.slabOn ? f.slabs.map((x) => `${f.metric === 'gmv' ? P.inr(x.min) : x.min}+ → ₹${P.num(x.amt)}`).join(' · ') : '₹' + P.num(reward) + ' each';
    const x = { id: 'LI-' + (D.localInc.length + 1), name: f.name || liDimL(f) + ' push', dim: liDimL(f), met, goal: f.metric, goalN, goalTxt, rewardTxt, dur: LI_DUR[f.dur][0], scope, ses: sg.ses.map((s) => s.id), reward, budget: reward * sg.ses.length, status: 'Awaiting Sandeep (SEP) / VP', at: 'Today ' + P.clock() };
    D.localInc.unshift(x); P.S.liForm = null; P.S.modal = null;
    P.log('Designed daily SE incentive ' + x.id + ' · ' + x.dim + ' · ' + met + ' · ' + scope + ' · ' + rewardTxt + ' · sent to Sandeep (SEP) / VP');
    P.toast('Daily SE incentive sent to Sandeep (SEP) / VP for approval');
  };
  const liCard = () => P.card({ t: 'Daily SE incentives you designed', acts: `<button type="button" class="btn sm" data-act="liOpen">${P.ic('plus')}Design a daily incentive</button>`,
    body: `<div class="li-ro li-ro-card">${P.ic('info').replace('<svg ', '<svg style="width:12px;height:12px;flex:none" ')}<span>${LI_OFFERS} Monthly ones: Sandeep.</span></div>`
      + (D.localInc.length ? `<div class="list">${D.localInc.map((x) => `<div class="li"><div class="lm"><div class="lt"><span>${esc(x.name || x.dim || '')} · ${esc(x.dur)}</span></div><div class="ls" title="${esc((x.met || '') + ' · ' + (x.goalTxt || '') + ' · ' + (x.rewardTxt || ''))}">${esc(x.scope)} · ${x.ses.length} SEs · ${esc(x.met || '')} · ${esc(x.rewardTxt || '₹' + P.num(x.reward) + ' each')} · budget ${P.inr(x.budget)}</div></div>${P.badge(esc(x.status), /Awaiting/.test(x.status) ? 'gold' : /Approved|Live/.test(x.status) ? 'pos' : 'out', 1)}</div>`).join('')}</div>`
        : P.empty('No daily incentives yet', 'Design one for today or tomorrow. Sandeep (SEP) / VP approves it.', 'zap')) });
  const mRiskCard = (ses) => {
    const risk = ses.map((s) => [s, P.mGate(s)]).filter(([, m]) => m && m.risk).sort((a, b) => a[1].pace - b[1].pace);
    const tot = ses.filter((s) => s.cohort !== 'None').length;
    return P.card({ t: 'At risk of losing the month', acts: risk.length ? `<button type="button" class="btn sm" data-act="nudge" data-ses="${risk.map(([s]) => s.id).join(',')}" data-text="Your monthly gate is behind pace. Miss it and you lose the whole month's incentives. Push new and reactivated customers.">${P.ic('send')}Nudge all</button>` : '',
      body: `<div class="dst-hero"><span class="dst-v">${risk.length}</span><span class="badge ${risk.length ? 'crit' : 'pos'}">${risk.length ? 'of ' + tot + ' SEs' : 'All on pace'}</span><span class="muted small">below monthly gate pace ${P.illus()}</span></div>
        <div class="list mg-list">${risk.slice(0, 6).map(([s, m]) => `<a class="li click" href="${P.L.se(s.id, 'incentives')}" style="color:inherit;text-decoration:none">${P.av(s.name, s.photo, 'sm')}<div class="lm"><div class="lt"><span>${esc(s.name)}</span>${P.cohort(s.cohort)}</div><div class="ls">Monthly gate: ${esc(m.label)} · ${P.pct(m.pct)}</div></div><div class="mg-r"><div style="width:90px">${P.prog(m.pct, { marker: expShare })}</div><span class="neg">${esc(m.left)}</span></div></a>`).join('') || P.empty('Every SE is on pace for the month', '', 'check')}</div>
        <div class="note mt8">Missing the monthly gate cancels the whole month's incentives, weeks already earned included.</div>` });
  };

  const wkSt = (x) => (/Paid/.test(x.status) ? 'Closed' : /Confirmed/.test(x.status) ? 'Confirmed' : x.status); // weeks close weekly; payment is monthly
  P.route('incentives', { title: 'Incentives & Payouts', filters: ['cluster', 'city', 'store', 'cohort'], render: incentives });
  function incentives(R) {
    const tab = R.q.tab || 'overview';
    const open = D.discrepancies.filter((x) => x.status === 'Open' || x.status === 'Under review').length;
    const crs = D.changeRequests.filter((c) => /With|Draft/.test(c.status)).length;
    const tabs = [{ id: 'overview', l: 'Overview' }, { id: 'programs', l: 'Programs', c: D.programs.length }, { id: 'gates', l: 'Cohort & gates' }, { id: 'eligibility', l: 'SE eligibility' }, { id: 'payouts', l: 'Weekly progress' }, { id: 'drives', l: 'Drive runner', c: D.drives.filter((x) => x.status === 'Live').length || '' }, { id: 'monthly', l: 'Monthly tracker' }, { id: 'discrepancies', l: 'Discrepancies', c: open || '', tone: open ? 'crit' : '' }, { id: 'changes', l: 'Change requests', c: crs || '' }, { id: 'history', l: 'History' }];
    const body = { programs, gates, eligibility, payouts, drives, monthly, discrepancies, changes, history: incHistory }[tab] || incOverview;
    return `${P.tabs(tabs, tab, (id) => '#/incentives?tab=' + id)}<div class="note">${P.ic('info').replace('<svg ', '<svg style="width:13px;height:13px" ')} ${esc(PAY_RULE)} Earned incentives stay with the SE if a customer is reassigned.</div>${body(R)}`;
  }
  function incOverview() {
    const ses = P.ses(); const c = (f) => ses.filter(f).length;
    const w = D.weeks; const prov = P.sum(ses, 'provisional');
    const byC = Object.keys(D.cohorts).map((k) => { const x = ses.filter((s) => s.cohort === k); return { k, n: x.length, open: x.filter((s) => s.gate === 'open').length, risk: x.filter((s) => s.gate === 'atrisk').length, lock: x.filter((s) => s.gate === 'locked').length }; });
    return `<div class="grid g3">
      ${P.kpi({ l: 'Provisional · this week', icon: 'wallet', v: P.inr(prov), sub: `${w[2].label} · ${P.badge('Provisional', 'gold')}`, info: 'Updates daily. Cancelled or returned orders are removed at week close.', href: '#/incentives?tab=payouts' })}
      ${P.kpi({ l: 'Confirmed · last week', icon: 'check', v: P.inr(P.sum(ses, 'lastPayout')), sub: 'Paid with November, in December', info: PAY_RULE, href: '#/incentives?tab=payouts' })}
      ${P.kpi({ l: 'Open discrepancies', icon: 'flag', v: D.discrepancies.filter((x) => x.status === 'Open').length, sub: D.discrepancies.filter((x) => x.due === 'Today' && x.status !== 'Resolved').length + ' due today', href: '#/incentives?tab=discrepancies' })}
      ${P.kpi({ l: 'One push away', icon: 'zap', v: ses.filter((s) => s.payout.push).length, sub: 'SEs close to a gate or slab · ' + D.drives.filter((x) => x.status === 'Live').length + ' live drives', href: '#/incentives?tab=eligibility&push=1' })}
      ${P.kpi({ l: 'Fair-workday cut', icon: 'alert', v: ses.filter((s) => s.payout.fwd.fails).length, sub: `fewer than ${P.pct(P.cfg('fair_workday_days_pct'))} of days with ${P.cfg('fair_workday_orders')}+ orders`, href: '#/incentives?tab=payouts' })}
      ${P.kpi({ l: 'Change requests', icon: 'send', v: D.changeRequests.filter((x) => /With/.test(x.status)).length, sub: 'awaiting the VP', href: '#/incentives?tab=changes' })}
    </div>
    <div class="grid g-21">
      ${P.card({ t: 'Gate status this week', sub: 'Weekly gate unlocks the week · monthly gate keeps the month', acts: cohortRO(), body: `<div class="stats">${P.stat({ l: 'Gate open', v: c((s) => s.gate === 'open'), href: '#/incentives?tab=eligibility&gate=open', tone: 'pos' })}${P.stat({ l: 'Gate at risk', v: c((s) => s.gate === 'atrisk'), href: '#/incentives?tab=eligibility&gate=atrisk', tone: 'warn' })}${P.stat({ l: 'Gate locked', v: c((s) => s.gate === 'locked'), href: '#/incentives?tab=eligibility&gate=locked', tone: 'crit' })}</div>
        <div class="mt16">${P.ch.bars({ labels: byC.map((x) => x.k + ' cohort'), series: [{ v: byC.map((x) => x.open), c: '#17895c', l: 'Open' }, { v: byC.map((x) => x.risk), c: '#e8833a', l: 'At risk' }, { v: byC.map((x) => x.lock), c: '#d2564b', l: 'Locked' }], stack: 1, h: 180, gap: 0.4 })}${P.ch.legend([['#17895c', 'Gate open'], ['#e8833a', 'At risk'], ['#d2564b', 'Locked']])}</div>` })}
      ${P.card({ t: 'At risk of missing the gate', sub: 'Closest to unlocking first', acts: ses.some((s) => s.gate === 'atrisk') ? `<button class="btn sm" data-act="nudge" data-ses="${ses.filter((s) => s.gate === 'atrisk').map((s) => s.id).join(',')}" data-text="Your incentive gate is close. A few more new or reactivated customers unlock it this week.">${P.ic('send')}Nudge all</button>` : '', body: `<div class="list">${ses.filter((s) => s.gate === 'atrisk').sort((a, b) => b.gatePct - a.gatePct).slice(0, 6).map((s) => `<a class="li click" href="${P.L.se(s.id, 'incentives')}" style="color:inherit;text-decoration:none">${P.av(s.name, s.photo, 'sm')}<div class="lm"><div class="lt"><span>${esc(s.name)}</span>${P.cohort(s.cohort)}</div><div class="ls">${esc(nextMilestone(s))}${P.mGate(s) ? ' · Month ' + esc(P.mGate(s).label.replace(' new customers', '').replace(' Partnr', '')) : ''}</div></div><div style="width:90px">${P.prog(s.gatePct, { marker: P.gateNeed(s), tone: 'orange' })}</div></a>`).join('') || P.empty('No SEs at risk', '', 'check')}</div>` })}
    </div>
    <div class="grid g2">${mRiskCard(ses)}${liCard()}</div>`;
  }
  P.GATE_RULES = { Blue: ['gate_blue_pct', 'New + reactivated customers (₹1,200+)'], Yellow: ['yellow_gate_pct', 'New + reactivated customers (₹1,200+)'], Orange: ['gate_orange_pct', 'Partnr sales'], Green: ['gate_blue_pct', 'New + reactivated customers (₹1,200+)'], None: [null, 'No target — no gate'] };
  P.gateRuleRows = (edit) => Object.keys(D.cohorts).concat(D.cohorts.None ? [] : ['None']).filter((v, i, a) => a.indexOf(v) === i).map((k) => { const [id, l] = P.GATE_RULES[k] || [null, '—']; const c = id && P.CFG[id]; return `<div class="li">${k === 'None' ? '<span class="cohort"><i style="background:#a3acc4"></i>No target</span>' : P.cohort(k)}<div class="lm"><div class="lt"><span>${c ? esc(l) + ' ≥ ' + P.pct(c.value) + ' of week target' : esc(l)}</span></div><div class="ls">${k !== 'None' ? 'Monthly gate: ' + (k === 'Orange' ? 'Partnr sales ≥ month target' : 'new + reactivated customers ≥ the SE’s month target') + ' · ' : ''}${c ? 'Effective ' + esc(c.effective) + ' · v' + c.history.length + ' · owner ' + esc(c.owner) : 'Gate not applicable'}</div></div>${c ? P.cfgBadge(id) : ''}${c && edit ? `<button class="btn xs" data-act="drawer" data-n="cfgHistory" data-id="${id}">History</button><button class="btn xs" data-act="modal" data-n="cfgEdit" data-id="${id}">${P.ic('edit')}Change</button>` : ''}</div>`; }).join('');
  P.progThr = (p) => {
    if (p.id === 'INC-PBM') return (P.cfg('partnr_slabs') === 'tracker' ? '₹3,200 at 100% · ₹4,800 at 120% of week Partnr target' : '100% and 120% milestones') + ' ' + P.cfgBadge('partnr_slabs');
    if (p.id === 'INC-NCB') return (P.cfg('ft_incentive') === 'tracker' ? '₹3,500 on reaching the SE’s new-customer target (month)' : '₹150 per first-time customer') + ' ' + P.cfgBadge('ft_incentive');
    if (p.id === 'INC-FWD') return `Fewer than ${P.pct(P.cfg('fair_workday_days_pct'))} of days with ${P.cfg('fair_workday_orders')}+ orders → payout −${P.pct(P.cfg('fair_workday_cut_pct'))} ${P.illus()}`;
    if (p.id === 'INC-OPD') return esc(P.cfg('order_slabs')) + ' ' + P.illus();
    return esc(p.thresholds);
  };
  function programs() {
    return `<div class="grid g3">${D.programs.map((p) => `<section class="card ${p.unconfirmed ? '' : ''}"><div class="ch"><div><h2>${esc(p.name)}</h2><div class="sub">${esc(p.objective)}</div></div><div class="acts">${P.badge(p.status, p.status === 'Active' ? 'pos' : '')}</div></div>
      ${P.kvList([['Eligible', esc(p.eligible)], ['Target KPI', esc(p.kpi)], ['Thresholds', P.progThr(p)], ['Gate condition', esc(p.gate)], ['Payout', esc(p.payout === 'Weekly' ? 'Tracked weekly · paid monthly, a month later' : p.payout)], ['Period', esc(p.period)], ['Version', esc(p.version)]])}
      <div class="row mt12">${p.unconfirmed ? P.badge('Policy values awaited from client', 'gold') : P.illus()}<span class="sp"></span><button class="btn sm ghost" data-act="modal" data-n="changeRequest" data-prog="${p.id}">Request change</button></div></section>`).join('')}</div>
      ${P.card({ t: 'Cohort gates', sub: 'Versioned by week in Settings › Cohort rules', acts: '<a class="btn sm ghost" href="#/admin?tab=cohorts">Gate rules</a>', body: P.gateRuleRows() })}
      <div class="note">${P.permBadge('scheme.change')} Managers cannot edit schemes directly; use a change request.</div>`;
  }
  function gates() {
    const st = P.S.inc; const ses = P.ses();
    const rows = ses.filter((s) => s.cohort === st.cohort);
    const thr = st.cohort === 'Orange' ? P.cfg('gate_orange_pct') : st.cohort === 'Blue' ? P.cfg('gate_blue_pct') : P.cfg('yellow_gate_pct');
    return `<div class="row wrap">${P.pills(Object.keys(D.cohorts).map((k) => [k, k + ' · ' + ses.filter((s) => s.cohort === k).length]), st.cohort, (id) => `data-act="inCohort" data-v="${id}"`)}<span class="muted small">Weekly: ${esc(D.cohorts[st.cohort].gate)} · Monthly: ${st.cohort === 'Orange' ? 'Partnr sales ≥ month Partnr target' : 'new + reactivated customers ≥ the SE’s month target'}</span><span class="sp"></span>${cohortRO()}</div>
      <div class="grid g3">${['open', 'atrisk', 'locked'].map((g) => P.stat({ l: P.GATE[g][0], v: rows.filter((s) => s.gate === g).length, tone: P.GATE[g][1], href: '#/incentives?tab=eligibility&gate=' + g })).join('')}</div>
      ${P.table({ id: 'in-gates-' + st.cohort, rows, noun: 'SEs', select: true, bulk: [{ l: 'Send nudge', act: 'inBulkNudge', icon: 'send' }], search: (s) => s.name + ' ' + s.id, ph: 'Search SE', sort: { k: 'gatePct', d: 1 }, rowGo: (s) => P.L.se(s.id, 'incentives'), cols: [
        { k: 'name', l: 'SE', r: (s) => P.who(s), lock: 1 }, { k: 'store', l: 'Dark store', r: (s) => esc(P.storeName(s.store)) },
        { k: 'gatePct', l: 'Gate progress', r: (s) => P.cellBar(s.gatePct, { marker: thr, tone: s.gate === 'open' ? 'green' : s.gate === 'atrisk' ? 'orange' : 'red' }) },
        { k: 'gate', l: 'Status', r: (s) => P.gateB(s.gate) },
        { k: 'mgate', l: 'Monthly gate', v: (s) => (P.mGate(s) || { pace: 9 }).pace, r: mGateCell }, { k: 'next', l: 'Next step', v: nextMilestone, r: (s) => `<span class="small">${esc(nextMilestone(s))}</span>`, nosort: 1 },
        { k: 'provisional', l: 'Provisional', num: 1, r: (s) => P.inr(s.provisional) },
      ] })}`;
  }
  P.A.inCohort = (d) => { P.S.inc.cohort = d.v; };
  P.A.inBulkNudge = (d) => { P.S.modal = { n: 'nudge', ses: d.ids, text: 'Your incentive gate is close — focus on new and reactivated customers today.' }; };
  const compCell = (c, k) => `<span title="${esc(c[k].math)}">${P.inr(c[k].e)}</span>`;
  const fwdCell = (s) => (s.payout.fwd.fails ? P.badge('−' + P.pct(s.payout.fwd.cut) + ' · ' + s.payout.fwd.good + '/' + s.payout.fwd.n + ' days', 'crit') : P.badge(s.payout.fwd.good + '/' + s.payout.fwd.n + ' days', 'pos'));
  function eligibility(R) {
    const g = P.list(R.q.gate); const push = R.q.push === '1';
    const rows = P.ses((s) => (!g.length || g.includes(s.gate)) && (!push || !!s.payout.push));
    const pushN = P.ses((s) => !!s.payout.push).length;
    const active = D.programs.filter((p) => p.status === 'Active').length;
    return `<div class="row wrap">${P.pills([['all', 'All SEs'], ['push', 'One push away · ' + pushN]], push ? 'push' : 'all', (id) => '#/incentives?tab=eligibility' + (id === 'push' ? '&push=1' : '') + (g.length ? '&gate=' + g.join(',') : ''))}
        ${g.length ? `<span class="chip">Gate: ${g.map((x) => esc(P.GATE[x] ? P.GATE[x][0] : x)).join(', ')}<button data-act="go" data-href="#/incentives?tab=eligibility${push ? '&push=1' : ''}" aria-label="Clear">${P.ic('x').replace('<svg ', '<svg style="width:12px;height:12px" ')}</button></span>` : ''}
        ${cohortRO()}<span class="muted small">One push away = gate, Partnr slab or first-time slab within ${P.pct(P.cfg('one_push_pct'))} ${P.cfgBadge('one_push_pct')}</span><span class="sp"></span>${P.btn('Run a drive', { href: '#/incentives?tab=drives', icon: 'zap', cls: 'sm primary' })}</div>
      ${P.table({ id: 'in-elig' + (push ? '-p' : ''), rows, noun: 'SEs', select: true, bulk: [{ l: 'Send nudge', act: 'inBulkNudge', icon: 'send' }, { l: 'Launch drive', act: 'inDriveFor', icon: 'zap' }], search: (s) => s.name + ' ' + s.id + ' ' + P.storeName(s.store), ph: 'Search SE or store', sort: { k: push ? 'push' : 'proj', d: -1 }, rowGo: (s) => P.L.se(s.id, 'incentives'),
        groups: [{ k: 'cohort', l: 'Cohort', fn: (s) => s.cohort }, { k: 'store', l: 'Dark store', fn: (s) => s.store, label: P.storeName }],
        cols: [
          { k: 'name', l: 'SE', r: (s) => P.who(s), lock: 1 }, { k: 'cohort', l: 'Cohort', r: (s) => P.cohort(s.cohort) },
          { k: 'schemes', l: 'Schemes', num: 1, nosort: 1, r: (s) => (s.cohort === 'None' ? 0 : active), hide: 1 },
          { k: 'pace', l: 'Sales progress', r: (s) => P.cellBar(s.ach, { marker: expShare }) },
          { k: 'gatePct', l: 'Weekly gate', r: (s) => (s.cohort === 'None' ? P.badge('No target', 'out') : P.gateB(s.gate)) },
          { k: 'mgate', l: 'Monthly gate', v: (s) => (P.mGate(s) || { pace: 9 }).pace, r: mGateCell },
          { k: 'push', l: 'One push away', v: (s) => (s.payout.push ? 1 : 0), r: (s) => (s.payout.push ? P.badge(esc(s.payout.push), 'gold') : '<span class="muted">—</span>') },
          { k: 'next', l: 'Next milestone', nosort: 1, r: (s) => `<span class="small">${esc(nextMilestone(s))}</span>` },
          { k: 'order', l: 'Orders ₹', num: 1, v: (s) => s.payout.comps.order.e, r: (s) => compCell(s.payout.comps, 'order'), hide: 1 },
          { k: 'partnr', l: 'Partnr ₹', num: 1, v: (s) => s.payout.comps.partnr.e, r: (s) => compCell(s.payout.comps, 'partnr'), hide: 1 },
          { k: 'ft', l: 'First-time ₹', num: 1, v: (s) => s.payout.comps.ft.e, r: (s) => compCell(s.payout.comps, 'ft'), hide: 1 },
          { k: 'fwd', l: 'Fair workday', v: (s) => s.payout.fwd.share, r: fwdCell },
          { k: 'provisional', l: 'Earned (prov.)', num: 1, r: (s) => `${P.inr(s.provisional)} <span class="badge gold" style="height:18px">Prov.</span>` },
          { k: 'proj', l: 'Projected', num: 1, v: (s) => s.payout.projected, r: (s) => P.inr(s.payout.projected) },
          { k: 'offer', l: 'On offer', num: 1, v: (s) => s.payout.onOffer, r: (s) => P.inr(s.payout.onOffer) },
          { k: 'lastPayout', l: 'Confirmed (W45)', num: 1, r: (s) => P.inr(s.lastPayout), hide: 1 },
          { k: 'reason', l: 'Eligibility reason', nosort: 1, hide: 1, cls: 'wrap', r: (s) => `<span class="small">${esc(reason(s))}</span>` },
        ] })}`;
  }
  function payouts() {
    const w = D.weeks.find((x) => x.id === P.S.inc.week) || D.weeks[2]; const ses = P.ses();
    const prov = w.id === 'W46';
    const val = (s) => (prov ? s.provisional : w.id === 'W45' ? s.lastPayout : Math.round(s.lastPayout * 0.96 / 10) * 10);
    const comp = (s, k) => (prov ? s.payout.comps[k].e : Math.round(val(s) * { order: 0.55, partnr: 0.3, ft: 0.15 }[k]));
    const lwHit = (s) => P.WKPIS.filter((k) => (s.lastWeek[k.k] || 0) >= (s.wt[k.k] || 0)).length;
    return `<div class="grid g3">${D.weeks.map((x) => `<button type="button" class="card kpi click" style="text-align:left;font:inherit;${x.id === w.id ? 'outline:2px solid var(--blue-400)' : ''}" data-act="inWeek" data-v="${x.id}"><div class="kl">${esc(x.id)} · ${esc(x.label)}</div><div class="kv">${P.inr(x.id === 'W46' ? P.sum(ses, 'provisional') : P.sum(ses, (s) => (x.id === 'W45' ? s.lastPayout : s.lastPayout * 0.96)))}</div><div class="kf">${P.badge(wkSt(x), x.status === 'Provisional' ? 'gold' : wkSt(x) === 'Closed' ? '' : 'info')}<span>${x.id === 'W46' ? 'projected ' + P.inr(P.sum(ses, (s) => s.payout.projected)) + ' · on offer ' + P.inr(P.sum(ses, (s) => s.payout.onOffer)) : x.ses + ' SEs earning'}</span></div></button>`).join('')}</div>
      ${prov ? P.err(`Week ${D.week.no} is provisional. Amounts change daily and are confirmed after week close, once cancellations and returns are removed. Fair-workday cut: fewer than ${P.pct(P.cfg('fair_workday_days_pct'))} of days with ${P.cfg('fair_workday_orders')}+ orders → payout −${P.pct(P.cfg('fair_workday_cut_pct'))} ${P.cfgBadge('fair_workday_cut_pct')}`, 'info') : ''}
      ${P.table({ id: 'in-pay-' + w.id, rows: ses, noun: 'SEs', select: true, bulk: [{ l: 'Copy summaries', act: 'inCopy', icon: 'copy' }], search: (s) => s.name + ' ' + s.id, ph: 'Search SE', sort: { k: 'amt', d: -1 }, rowGo: (s) => P.L.se(s.id, 'incentives'), cols: [
        { k: 'name', l: 'SE', r: (s) => P.who(s), lock: 1 }, { k: 'cohort', l: 'Cohort', r: (s) => P.cohort(s.cohort) },
        { k: 'order', l: 'Order slabs ₹', num: 1, v: (s) => comp(s, 'order'), r: (s) => (prov ? compCell(s.payout.comps, 'order') : P.inr(comp(s, 'order'))) },
        { k: 'partnr', l: 'Partnr leg ₹', num: 1, v: (s) => comp(s, 'partnr'), r: (s) => (prov ? compCell(s.payout.comps, 'partnr') : P.inr(comp(s, 'partnr'))) },
        { k: 'ft', l: 'First-time leg ₹', num: 1, v: (s) => comp(s, 'ft'), r: (s) => (prov ? compCell(s.payout.comps, 'ft') : P.inr(comp(s, 'ft'))) },
        { k: 'fwd', l: 'Fair workday', v: (s) => s.payout.fwd.share, r: fwdCell },
        { k: 'amt', l: prov ? 'Earned (prov.)' : 'Total', num: 1, v: val, r: (s) => `<b>${P.inr(val(s))}</b>${prov ? ' <span class="badge gold" style="height:18px">Prov.</span>' : ''}` },
        { k: 'proj', l: 'Projected', num: 1, v: (s) => s.payout.projected, r: (s) => P.inr(s.payout.projected) },
        { k: 'offer', l: 'On offer', num: 1, v: (s) => s.payout.onOffer, r: (s) => P.inr(s.payout.onOffer) },
        { k: 'lw', l: 'Last week vs target', v: lwHit, r: (s) => { const n = lwHit(s); return `<span title="${esc(P.WKPIS.map((k) => k.l + ' ' + k.fmt(s.lastWeek[k.k] || 0) + ' / ' + k.fmt(s.wt[k.k] || 0)).join(' · '))}">${P.badge(n + ' of ' + P.WKPIS.length + ' KPIs hit', n >= 4 ? 'pos' : n >= 2 ? 'warn' : 'crit')}</span>`; } },
        { k: 'next', l: 'Next week GMV target', num: 1, v: (s) => P.nextWt(s, 'gmv'), r: (s) => `${P.inr(P.nextWt(s, 'gmv'))}<div class="faint xs">${esc(s.wtBasis)}</div>` },
        { k: 'disc', l: 'Disputes', num: 1, hide: 1, v: (s) => D.discrepancies.filter((x) => x.se === s.id && x.status !== 'Resolved').length, r: (s) => { const n = D.discrepancies.filter((x) => x.se === s.id && x.status !== 'Resolved').length; return n ? P.badge(n + ' open', 'warn') : '—'; } },
        { k: 'copy', l: '', nosort: 1, r: (s) => `<button class="btn xs" data-act="inCopy" data-ids="${s.id}" title="Copy a WhatsApp-ready summary">${P.ic('copy')}Copy summary</button>` },
      ] })}<div class="note">Component maths: hover a ₹ value. Next week targets follow the derived formula (${esc(P.cfg('derived_target_formula'))}) ${P.illus('Proposed')}</div>`;
  }
  P.A.inWeek = (d) => { P.S.inc.week = d.v; };
  P.A.inCopy = (d) => {
    const ids = P.list(d.ids); const txt = ids.map((id) => P.payoutSummary(D.seById[id])).join('\n\n');
    const fallback = () => { P.S.modal = { n: 'inCopyText', text: txt }; P.render(); };
    try { if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(() => P.toast(ids.length > 1 ? ids.length + ' summaries copied for WhatsApp' : 'Summary copied for WhatsApp')).catch(fallback); return false; } } catch (e) { /* fall back */ }
    P.S.modal = { n: 'inCopyText', text: txt };
  };
  P.modals.inCopyText = (m) => ({ title: 'Copy summary', sub: 'Your browser blocked automatic copy. Select the text and copy it.', body: `<textarea class="inp mono" id="in-copy" style="min-height:220px" onfocus="this.select()">${esc(m.text || '')}</textarea>`, foot: `<span class="sp"></span><button class="btn primary" data-act="close" data-w="modal">Done</button>` });

  /* ---- Drive runner ---- */
  const driveCost = (s, type) => { const cap = P.cfg('drive_cap_spoc'); const days = P.wk().daysLeft; if (type === 'opd50') return Math.min(cap, Math.round(Math.max(1, P.dayTarget(s, 'opdq')) * days * 0.6) * 50); return Math.min(cap, Math.round(s.payout.comps.partnr.max * 0.15 / 10) * 10 || 200); };
  const driveCands = () => { const st = P.S.inc.drive; const gap = st.gap != null ? st.gap : P.cfg('drive_gap_pct'); return P.ses((s) => s.cohort !== 'None' && s.gate !== 'open' && Math.max(0, P.gateNeed(s) - s.gatePct) <= gap).sort((a, b) => (P.gateNeed(a) - a.gatePct) - (P.gateNeed(b) - b.gatePct)); };
  const usedBudget = () => P.sum(D.drives.filter((x) => x.week === 'W' + D.week.no && x.status !== 'Stopped'), 'cost');
  function drives() {
    const st = P.S.inc.drive; const gap = st.gap != null ? st.gap : P.cfg('drive_gap_pct');
    const cands = driveCands(); const sel = st.sel ? st.sel.filter((id) => cands.some((s) => s.id === id)) : cands.map((s) => s.id);
    const cost = P.sum(sel.map((id) => D.seById[id]), (s) => driveCost(s, st.type)); const budget = P.cfg('drive_budget_week'); const left = budget - usedBudget(); const over = cost > left;
    return `<div class="grid g-21">
      ${P.card({ t: 'Drive runner', sub: 'Pick SEs close to their gate, then launch a short drive within your limits', acts: P.permBadge('campaign.assign'), body: `<div class="form">
        <div class="two"><div class="fld"><label for="dr-gap">Gate gap up to (%)</label><input class="inp" id="dr-gap" type="number" min="1" max="60" value="${Math.round(gap * 100)}" data-ch="inDriveGap"><span class="hint">Default ${P.pct(P.cfg('drive_gap_pct'))} ${P.cfgBadge('drive_gap_pct')}</span></div>
          <div class="fld"><span class="lb">Drive</span><div class="radio-cards"><label><input type="radio" name="dtype" value="opd50" data-ch="inDriveType" ${st.type === 'opd50' ? 'checked' : ''}><span><b>₹50 per qualifying order</b><span class="muted small">Rest of week</span></span></label><label><input type="radio" name="dtype" value="p2x" data-ch="inDriveType" ${st.type === 'p2x' ? 'checked' : ''}><span><b>2× Partnr leg</b><span class="muted small">Rest of week</span></span></label></div></div></div>
        <div class="tbl-wrap"><div class="tscroll" style="--tmax:340px"><table class="t"><thead><tr><th class="chk"></th><th>SE</th><th>Cohort</th><th>Gate</th><th class="num">Gap</th><th class="num">Est. cost</th></tr></thead><tbody>
        ${cands.length ? cands.map((s) => `<tr><td class="chk"><input type="checkbox" data-act="inDriveSel" data-id="${s.id}" ${sel.includes(s.id) ? 'checked' : ''} aria-label="Include ${esc(s.name)}"></td><td>${P.who(s)}</td><td>${P.cohort(s.cohort)}</td><td>${P.gateB(s.gate)}</td><td class="num">${P.pct(Math.max(0, P.gateNeed(s) - s.gatePct))}</td><td class="num">${P.inr(driveCost(s, st.type))}</td></tr>`).join('') : `<tr><td colspan="6">${P.empty('No SEs within this gap', 'Widen the gap to see more.')}</td></tr>`}
        </tbody></table></div></div>
        <div class="row wrap"><b>${sel.length} SEs · est. ${P.inr(cost)}</b><span class="muted small">Budget left this week ${P.inr(left)} of ${P.inr(budget)} · cap ${P.inr(P.cfg('drive_cap_spoc'))} per SE ${P.cfgBadge('drive_budget_week')}</span><span class="sp"></span>
          ${over ? `<span class="perm nh">Over your limit — needs VP</span><button class="btn" data-act="modal" data-n="changeRequest">${P.ic('send')}Request budget</button>` : ''}
          <button class="btn primary" data-act="inDriveLaunch" ${!sel.length || over ? 'disabled' : ''}>${P.ic('zap')}Launch drive</button></div></div>` })}
      ${P.card({ t: 'Drives this week', sub: 'Live and finished', body: D.drives.length ? `<div class="list">${D.drives.map((x) => `<div class="li"><div class="lm"><div class="lt"><span>${esc(x.name)}</span>${P.badge(x.status, x.status === 'Live' ? 'pos' : 'out')}</div><div class="ls">${x.ses.length} SEs · est. ${P.inr(x.cost)} · ${esc(x.at)}</div></div>${x.status === 'Live' ? `<button class="btn xs" data-act="inDriveStop" data-id="${x.id}">Stop</button>` : ''}</div>`).join('')}</div>` : P.empty('No drives yet', 'Launch one from the runner.', 'zap') })}
    </div>`;
  }
  P.C.inDriveGap = (v) => { P.S.inc.drive.gap = Math.max(0.01, (+v || 0) / 100); P.S.inc.drive.sel = null; };
  P.C.inDriveType = (v) => { P.S.inc.drive.type = v; };
  P.A.inDriveSel = (d) => { const st = P.S.inc.drive; const cur = st.sel || driveCands().map((s) => s.id); st.sel = cur.includes(d.id) ? cur.filter((x) => x !== d.id) : cur.concat(d.id); };
  P.A.inDriveFor = (d) => { P.S.inc.drive.sel = P.list(d.ids); P.S.inc.drive.gap = 1; P.go('#/incentives?tab=drives'); return false; };
  P.A.inDriveLaunch = () => {
    const st = P.S.inc.drive; const cands = driveCands(); const sel = st.sel ? st.sel.filter((id) => cands.some((s) => s.id === id)) : cands.map((s) => s.id);
    if (!sel.length) return;
    const cost = P.sum(sel.map((id) => D.seById[id]), (s) => driveCost(s, st.type));
    if (cost > P.cfg('drive_budget_week') - usedBudget()) { P.toast('Over your weekly drive budget — request approval', { err: 1 }); return; }
    const name = st.type === 'opd50' ? '₹50 per qualifying order' : '2× Partnr leg';
    D.drives.unshift({ id: 'DRV-' + (D.drives.length + 1), name, type: st.type, ses: sel, cost, at: 'Today ' + P.clock(), week: 'W' + D.week.no, status: 'Live' });
    P.sendNudge({ text: `Drive live till Sunday: ${name}. You are close to your gate — push today.`, ses: sel, source: 'Broadcast', audience: 'Drive · ' + sel.length + ' SEs', pri: 'High' });
    P.log('Launched drive “' + name + '” for ' + sel.length + ' SEs · est. ₹' + cost);
    st.sel = null; P.toast('Drive launched for ' + sel.length + ' SEs · nudge sent');
  };
  P.A.inDriveStop = (d) => { const x = D.drives.find((y) => y.id === d.id); if (x) { x.status = 'Stopped'; P.log('Stopped drive ' + x.name); P.toast('Drive stopped'); } };

  /* ---- Monthly tracker ---- */
  function monthly() {
    const ses = P.ses();
    // Nov = W44 share (1–2 Nov) + W45 confirmed + W46 projected + W47–W48 at the same projected pace
    const thisM = (s) => Math.round((s.lastPayout * 0.96 * 2 / 7 + s.lastPayout + s.payout.projected * 3) / 10) * 10;
    const lm = P.sum(ses, 'lmPayout'), tm = P.sum(ses, thisM);
    return `<div class="grid g3">
      ${P.kpi({ l: 'Last month · final (Oct)', icon: 'check', v: P.inr(lm), sub: 'Paid in November' })}
      ${P.kpi({ l: 'This month · projected (Nov)', icon: 'trendup', v: P.inr(tm), d: P.delta(tm, lm, { title: 'vs October final' }), sub: 'Paid in December · W44 share + W45 + W46 + W47–W48 at current pace · ' + P.illus('Projection') })}
      ${P.kpi({ l: 'On offer this week', icon: 'wallet', v: P.inr(P.sum(ses, (s) => s.payout.onOffer)), sub: 'If every SE hits every slab' })}
    </div>
    ${P.table({ id: 'in-month', rows: ses, noun: 'SEs', search: (s) => s.name + ' ' + s.id, ph: 'Search SE', sort: { k: 'd', d: 1 }, rowGo: (s) => P.L.se(s.id, 'incentives'), cols: [
      { k: 'name', l: 'SE', r: (s) => P.who(s), lock: 1 }, { k: 'cohort', l: 'Cohort', r: (s) => P.cohort(s.cohort) },
      { k: 'lm', l: 'Oct final', num: 1, v: (s) => s.lmPayout, r: (s) => P.inr(s.lmPayout) },
      { k: 'tm', l: 'Nov projected', num: 1, v: thisM, r: (s) => `<b>${P.inr(thisM(s))}</b>` },
      { k: 'd', l: 'Change', num: 1, v: (s) => P.chg(thisM(s), s.lmPayout) || 0, r: (s) => P.delta(thisM(s), s.lmPayout) },
      { k: 'w45', l: 'W45 confirmed', num: 1, v: (s) => s.lastPayout, r: (s) => P.inr(s.lastPayout) },
      { k: 'w46', l: 'W46 projected', num: 1, v: (s) => s.payout.projected, r: (s) => P.inr(s.payout.projected) },
    ] })}`;
  }

  /* ---- Discrepancies ---- */
  const LIMIT = 500;
  const DTONE = { Open: 'crit', 'Under review': 'warn', Escalated: 'gold', Resolved: 'pos', Rejected: 'out' };
  function discrepancies() {
    const rows = D.discrepancies.filter((x) => P.seOK(D.seById[x.se]));
    return `<div class="row"><span class="muted small">Review cases where an order, visit or gate did not count as the SE expected.</span><span class="sp"></span>${P.btn('Log discrepancy', { act: 'modal', args: { n: 'discrepancyNew' }, icon: 'plus' })}</div>
      <div class="stats">${['Open', 'Under review', 'Escalated', 'Resolved'].map((s) => P.stat({ l: s, v: rows.filter((x) => x.status === s).length, tone: { Open: 'crit', 'Under review': 'warn', Resolved: 'pos' }[s] || 'info' })).join('')}</div>
      ${P.table({ id: 'in-disc', rows, noun: 'cases', search: (x) => x.id + ' ' + x.type + ' ' + D.seById[x.se].name, ph: 'Search case, SE or type', sort: { k: 'status', d: 1 }, rowAct: { act: 'drawer', args: (x) => ({ n: 'discrepancy', id: x.id }) },
        groups: [{ k: 'type', l: 'Issue type', fn: (x) => x.type }, { k: 'status', l: 'Status', fn: (x) => x.status }],
        cols: [
          { k: 'id', l: 'Case', r: (x) => `<b>${esc(x.id)}</b>` }, { k: 'type', l: 'Issue' }, { k: 'se', l: 'SE', v: (x) => D.seById[x.se].name, r: (x) => P.who(x.se) },
          { k: 'claim', l: 'Claim', cls: 'wrap', r: (x) => `<span class="small">${esc(x.claim)}</span>` }, { k: 'amount', l: 'Amount', num: 1, r: (x) => P.inr(x.amount) },
          { k: 'status', l: 'Status', r: (x) => P.badge(x.status, DTONE[x.status]) }, { k: 'owner', l: 'Owner' }, { k: 'due', l: 'Due', r: (x) => (x.due === 'Today' && x.status !== 'Resolved' ? `<b class="neg">Today</b>` : esc(x.due)) },
        ] })}`;
  }
  /* 22 Dec user: payout dispute side sheet follows the Figma frames (open · escalated · rejected · approved) on "Final · Incentives & Payouts":
     header "D-306 | Issue" with "Raised … | Due …"; cards for Issue details, SE's claim, Evidence, Decision (closed only) and History;
     History entries get a second line only when it adds something (note text, escalation reason); Add Note under History;
     footer: Escalate to VP · Reject · Approve (open), nothing (escalated), Reopen (closed). */
  const DC = {
    vp: () => D.manager.reportsTo.name,
    pri: (x) => (x.due === 'Today' ? ['Critical', 'red'] : x.amount > LIMIT ? ['High', 'yellow'] : ['Medium', 'grey']),
    st: (x) => ({ Open: ['Open', 'yellow'], 'Under review': ['Open', 'yellow'], Escalated: ['Escalated', 'blue'], Resolved: ['Approved', 'green'], Rejected: ['Rejected', 'red'] }[x.status] || [x.status, 'grey']),
    tag: (t, tone, dot) => `<span class="dc-tag ${tone}">${dot ? '<i></i>' : ''}${esc(t)}</span>`,
    who: (by) => (by === D.manager.name ? 'you' : esc(by) + (by === D.manager.reportsTo.name ? ' (VP)' : '')),
    REASONS: ['Above my ₹500 limit', 'Rule is unclear', 'Needs a central check', 'Other'],
  };
  P.drawers.discrepancy = (a) => {
    const x = D.discrepancies.find((y) => y.id === a.id) || D.discrepancies[0]; const s = D.seById[x.se];
    const o = x.order && D.orderById[x.order];
    const done = x.status === 'Resolved' || x.status === 'Rejected'; const esc8 = x.status === 'Escalated';
    const within = x.amount <= LIMIT;
    const [pl, pt] = DC.pri(x); const [sl, stn] = DC.st(x);
    const owner = x.owner && x.owner !== D.manager.name ? esc(x.owner) + ' (VP)' : 'you';
    const card = (title, inner, cls = '') => `<section class="dc-sec"><div class="dc-st">${title}</div><div class="dc-card ${cls}">${inner}</div></section>`;
    const row = (l, v) => `<div class="dc-kv"><span>${l}</span><b>${v}</b></div>`;
    const ev = [row('System record', esc(x.evidence)), o ? row('Order', `<a href="${P.L.order(o.id)}">${esc(o.id)}</a> · ${P.inr(o.amount, { full: 1 })} · ${esc(o.status)}`) : '', x.kind === 'VIS' ? row('Visit rule', 'GPS within shop radius and dwell ≥ minimum') : '', x.kind === 'GATE' ? row('Gate rule', esc(D.cohorts[s.cohort].gate)) : '', row('Week', 'W45 · confirmed 14 Nov')].join('');
    const HD = { raise: ['o', (n) => `Raised by ${esc(s.name)}`], note: ['n', (n) => `Note by ${DC.who(n.by)}`], esc: ['b', () => `Escalated to ${esc(DC.vp())} (VP)`], rej: ['r', (n) => `Rejected by ${DC.who(n.by)}`], appr: ['g', (n) => `Approved by ${DC.who(n.by)}`], reopen: ['n', (n) => `Reopened by ${DC.who(n.by)}`] };
    const items = [{ kind: 'raise', at: x.raised }].concat(x.notes || []);
    const hist = `<ol class="dc-tl">${items.map((n) => { const h = HD[n.kind] || HD.note; const sub = n.kind === 'note' ? n.text : n.kind === 'esc' ? [n.reason, n.text].filter(Boolean).join(' · ') : '';
      return `<li class="${h[0]}"><i></i><div><p><b>${h[1](n)}</b><time>${esc(n.at || '')}</time></p>${sub ? `<span>${esc(sub)}</span>` : ''}</div></li>`; }).join('')}</ol>`;
    const decided = (x.notes || []).filter((n) => n.kind === 'rej' || n.kind === 'appr').pop();
    const decTxt = x.status === 'Rejected' ? (decided && decided.text) || 'The claim does not match the system record.' : (decided && decided.text) || P.inr(x.amount, { full: 1 }) + ' added to the next payout.';
    return {
      title: `${esc(x.id)}<span class="dc-pipe" aria-hidden="true"></span>${esc(x.type)}`,
      sub: `<span class="dc-sub">Raised ${esc(x.raised)}${done ? '' : `<span class="dc-pipe" aria-hidden="true"></span><span class="${x.due === 'Today' ? 'neg' : ''}">Due ${esc(String(x.due).toLowerCase() === 'today' ? 'today' : x.due)}</span>`}</span>`, // decided cases: no Due and no priority (user, 23 Dec)
      body: `<div class="dc2">
        ${card('Issue details', `<b class="dc-amt">${P.inr(x.amount)}</b>${done ? '' : DC.tag(pl, pt, 1)}${DC.tag(sl, stn)}<span class="sp"></span><span class="dc-own">Owned by ${owner}</span>`, 'dc-row')}
        ${card('SE’s claim', `<div class="dc-se">${P.av(s.name, s.photo, 'coh-' + s.cohort)}<div><b>${esc(s.name)}</b><span>${esc(P.storeName(s.store))}</span></div><span class="sp"></span><span class="dc-coh" style="--c:${(D.cohorts[s.cohort] || {}).color || '#9ca3af'}"><i></i>${esc((D.cohorts[s.cohort] || {}).label || s.cohort)}</span></div><p class="dc-q">“${esc(x.claim)}”</p>`)}
        ${card('Evidence', ev + (x.kind === 'VIS' ? `<p class="dc-hint">GPS accuracy alone does not prove or disprove a visit. Check the photo and dwell time.</p>` : ''))}
        ${done ? card('Decision', `<b>${x.status === 'Rejected' ? 'Rejected' : 'Approved'}</b><p>“${esc(decTxt)}”</p>`, 'dc-dec ' + (x.status === 'Rejected' ? 'red' : 'green')) : ''}
        ${card('History', hist)}
        ${done ? '' : `<div><button type="button" class="btn fg dc-add" data-act="modal" data-n="discNote" data-id="${x.id}">${P.ic('plus')}Add Note</button></div>`}
      </div>`,
      foot: esc8 ? '' : done ? `<span class="sp"></span><button class="btn fg" data-act="inDecide" data-id="${x.id}" data-d="reopen">Reopen</button>`
        : `<button class="btn fg" data-act="modal" data-n="discReason" data-id="${x.id}" data-d="escalate">Escalate to VP</button><span class="sp"></span><button class="btn fg danger" data-act="modal" data-n="discReason" data-id="${x.id}" data-d="reject">Reject</button><button class="btn fg primary" data-act="inDecide" data-id="${x.id}" data-d="approve" ${within ? '' : `disabled title="Above your ₹${LIMIT} limit. Escalate to the VP."`}>${P.ic('check')}Approve</button>`,
    };
  };
  P.A.inDecide = (d) => {
    const x = D.discrepancies.find((y) => y.id === d.id); if (!x) return; const v = P.vals(d.src === 'modal' ? '.modal' : '.drawer'); const note = (v.note || '').trim();
    x.notes = x.notes || [];
    const add = (kind, label, extra = {}) => x.notes.push(Object.assign({ at: 'Today, ' + P.clock(), by: D.manager.name, kind, text: note, note: label + (note ? ' — ' + note : '') }, extra));
    if (d.d === 'note') { if (!note) { P.toast('Write a note first', { err: 1 }); return; } add('note', 'Note'); P.S.modal = null; P.toast('Note added'); return; }
    if (d.d === 'reject' && !note) { P.toast('Add a reason to reject', { err: 1 }); return; }
    if (d.d === 'escalate') { const r = v.reason || ''; if (!r) { P.toast('Pick a reason to escalate', { err: 1 }); return; } if (r === 'Other' && !note) { P.toast('Add a note when the reason is Other', { err: 1 }); return; }
      x.status = 'Escalated'; x.owner = D.manager.reportsTo.name; add('esc', 'Escalated to VP · ' + r, { reason: r === 'Other' ? '' : r }); }
    if (d.d === 'approve') { if (x.amount > LIMIT) { P.toast('Above your limit — escalate instead', { err: 1 }); return; } x.status = 'Resolved'; x.owner = D.manager.name; x.decision = 'Approved by ' + D.manager.name; add('appr', 'Approved'); }
    if (d.d === 'reject') { x.status = 'Rejected'; x.owner = D.manager.name; x.decision = 'Rejected by ' + D.manager.name; add('rej', 'Rejected'); }
    if (d.d === 'reopen') { x.status = 'Under review'; x.decision = null; x.owner = D.manager.name; x.notes.push({ at: 'Today, ' + P.clock(), by: D.manager.name, kind: 'reopen', note: 'Reopened' }); }
    if (d.src === 'modal') P.S.modal = null;
    P.log(d.d[0].toUpperCase() + d.d.slice(1) + ' discrepancy ' + x.id);
    P.toast({ approve: 'Approved — amount added to next payout', reject: 'Rejected — SE will be notified', escalate: 'Escalated to ' + esc(D.manager.reportsTo.name), reopen: 'Case reopened' }[d.d]);
  };
  /* Reject asks for a required reason; Escalate asks for a required reason from a list (Figma "Pop-up content/Escalate reason") and an optional note */
  P.modals.discReason = (m) => {
    const x = D.discrepancies.find((y) => y.id === m.id) || {}; const rj = m.d === 'reject'; const vp = esc(D.manager.reportsTo.name); const over = (x.amount || 0) > LIMIT;
    const sub = `${esc(x.id || '')} · ${esc(x.type || '')} · ${P.inr(x.amount || 0)}`;
    if (rj) return { title: 'Reject this dispute', sub,
      body: `<div class="fld"><label for="dr-n">Reason</label><textarea class="inp" id="dr-n" name="note" placeholder="Why the claim is not accepted. The SE sees this."></textarea></div>`,
      foot: `<span class="sp"></span><button class="btn fg" data-act="close" data-w="modal">Cancel</button><button class="btn fg danger" data-act="inDecide" data-src="modal" data-id="${esc(m.id)}" data-d="reject">Reject</button>` };
    return { title: `Escalate to ${vp} (VP)`, sub,
      body: `<div class="dc-why"><div class="dc-wl">Why are you escalating?</div><div class="dc-opts">${DC.REASONS.map((r, i) => { const off = i === 0 && !over; const on = i === 0 ? over : false;
        return `<label class="dc-opt${off ? ' off' : ''}"><input type="radio" name="reason" value="${esc(r)}" ${on ? 'checked' : ''} ${off ? 'disabled' : ''}><i></i><span>${esc(r)}</span></label>`; }).join('')}</div></div>
        <div class="fld"><label for="dr-n">Note for ${vp} <span class="muted">Optional</span></label><textarea class="inp" id="dr-n" name="note" placeholder="What should ${vp.split(' ')[0]} know? Required if you pick Other."></textarea></div>`,
      foot: `<span class="sp"></span><button class="btn fg" data-act="close" data-w="modal">Cancel</button><button class="btn fg primary" data-act="inDecide" data-src="modal" data-id="${esc(m.id)}" data-d="escalate">Escalate</button>` };
  };
  P.modals.discNote = (m) => {
    const x = D.discrepancies.find((y) => y.id === m.id) || {};
    return { title: 'Add a note', sub: `${esc(x.id || '')} · ${esc(x.type || '')}`,
      body: `<div class="fld"><label for="dn-n">Note</label><textarea class="inp" id="dn-n" name="note" placeholder="What you checked or found. It shows in History."></textarea></div>`,
      foot: `<span class="sp"></span><button class="btn fg" data-act="close" data-w="modal">Cancel</button><button class="btn fg primary" data-act="inDecide" data-src="modal" data-id="${esc(m.id)}" data-d="note">Add note</button>` };
  };
  P.modals.discrepancyNew = (m) => {
    const ses = P.ses().slice().sort(P.by('name'));
    return {
      title: 'Log a payout dispute', sub: 'For cases an SE reported to you outside the app.',
      body: `<div class="form"><div class="fld"><label for="dn-se">Sales Executive</label><select class="inp" id="dn-se" name="se">${ses.map((s) => `<option value="${s.id}" ${s.id === m.se ? 'selected' : ''}>${esc(s.name)} · ${s.id}</option>`).join('')}</select></div>
        <div class="fld"><label for="dn-t">Issue</label><select class="inp" id="dn-t" name="type">${['Order not counted', 'Visit marked ineligible', 'GPS accuracy affected visit', 'Gate not unlocked', 'Earnings differ from expected'].map((t) => `<option>${t}</option>`).join('')}</select></div>
        <div class="two"><div class="fld"><label for="dn-o">Order or visit ID</label><input class="inp" id="dn-o" name="ref" placeholder="Optional"></div><div class="fld"><label for="dn-a">Amount (₹)</label><input class="inp" id="dn-a" name="amount" inputmode="numeric" placeholder="e.g. 250"></div></div>
        <div class="fld"><label for="dn-c">What the SE expects</label><textarea class="inp" id="dn-c" name="claim" placeholder="e.g. ₹3,200 order on 8 Nov should count as qualifying"></textarea></div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="inDiscSave">Log case</button>`,
    };
  };
  P.A.inDiscSave = () => {
    const v = P.vals('.modal'); const se = v.se || P.ses()[0].id;
    const kind = /Order/.test(v.type || '') ? 'ORD' : /Gate/.test(v.type || '') ? 'GATE' : /Earn/.test(v.type || '') ? 'PAY' : 'VIS';
    const x = { id: 'D-' + (301 + D.discrepancies.length), se, type: v.type || 'Order not counted', kind, order: D.orderById[v.ref] ? v.ref : null, claim: v.claim || 'Reported to Manager', evidence: v.ref ? 'Reference ' + v.ref + ' — pending system check' : 'Pending system check', amount: +String(v.amount || '').replace(/[^\d]/g, '') || 0, status: 'Open', owner: D.manager.name, raised: 'just now', due: '13 Nov', notes: [] };
    D.discrepancies.unshift(x); P.log('Logged discrepancy ' + x.id); P.S.modal = null;
    P.toast('Case ' + x.id + ' logged', { link: ['Open', '#/incentives?tab=discrepancies'] });
  };

  /* ---- Change requests ---- */
  const CHAIN = ['Manager', 'VP']; /* 21 Dec: two levels only, CM then VP */
  const stage = (c) => (c.status === 'Draft' ? 0 : /VP/.test(c.status) ? 1 : c.status === 'Approved' ? 2 : -1);
  function changes() {
    const tone = { Draft: '', 'With VP': 'gold', 'With VP of Sales': 'gold', Approved: 'pos', Rejected: 'crit', Withdrawn: 'out' };
    return `<div class="row"><span class="muted small">Propose scheme changes with their financial impact. Approval: Manager → VP.</span><span class="sp"></span>${P.btn('New change request', { act: 'modal', args: { n: 'changeRequest' }, icon: 'plus', cls: 'primary' })}</div>
      ${D.changeRequests.map((c) => { const sg = stage(c); return `<section class="card"><div class="ch"><div><h2>${esc(c.title)}</h2><div class="sub">${esc(c.id)} · ${esc(c.by)} · ${esc(c.at)}</div></div><div class="acts">${P.badge(c.status, tone[c.status])}</div></div>
        <div class="grid g-21"><div>${P.kvList([['Reason', esc(c.reason)], ['Financial impact', `<b>${esc(c.impact)}</b> ${P.illus('Estimate')}`]])}
          <div class="steps mt12">${CHAIN.map((l, i) => `<span class="${c.status === 'Rejected' && i === Math.max(1, sg) ? '' : i < sg || sg === 2 ? 'done' : i === sg ? 'on' : ''}">${i < sg || sg === 2 ? '✓ ' : ''}${l}</span>`).join('<span class="faint">→</span>')}${c.status === 'Approved' ? '<span class="done">Live</span>' : ''}</div></div>
          <div>${P.timeline(c.history.map((h) => ({ t: h.at, h: `<b>${esc(h.by)}</b> · ${esc(h.note)}`, c: /Reject/.test(h.note) ? 'r' : /Approv/.test(h.note) ? 'g' : '' })))}</div></div>
        <div class="row wrap mt8">${c.status === 'Draft' ? `<button class="btn sm primary" data-act="inCr" data-id="${c.id}" data-d="submit">${P.ic('send')}Submit to VP</button><button class="btn sm ghost danger" data-act="inCr" data-id="${c.id}" data-d="delete">Discard</button>` : ''}${c.status === 'With VP' && c.by === D.manager.name ? `<button class="btn sm" data-act="inCr" data-id="${c.id}" data-d="withdraw">${P.ic('undo')}Withdraw</button><button class="btn sm ghost" data-act="inCr" data-id="${c.id}" data-d="nhok" title="Simulates the VP's decision">Mark NH approved (demo)</button>` : ''}${c.status === 'With VP of Sales' ? `<button class="btn sm ghost" data-act="inCr" data-id="${c.id}" data-d="vpok" title="Simulates the VP's decision">Mark VP approved (demo)</button>` : ''}</div></section>`; }).join('')}`;
  }
  P.A.inCr = (d) => {
    const c = D.changeRequests.find((x) => x.id === d.id); if (!c) return;
    const h = (by, note) => c.history.push({ at: '10 Nov', by, note });
    if (d.d === 'submit') { c.status = 'With VP'; h(D.manager.name, 'Submitted'); P.toast('Sent to ' + esc(D.manager.reportsTo.name)); }
    if (d.d === 'withdraw') { c.status = 'Withdrawn'; h(D.manager.name, 'Withdrawn'); P.toast('Request withdrawn'); }
    if (d.d === 'delete') { D.changeRequests.splice(D.changeRequests.indexOf(c), 1); P.toast('Draft discarded'); }
    if (d.d === 'nhok') { c.status = 'Approved'; h(D.manager.reportsTo.name, 'Approved'); P.toast('Approved by the VP (demo)'); }
    if (d.d === 'vpok') { c.status = 'Approved'; h(D.manager.vp.name, 'Approved'); P.toast('Approved by VP of Sales (demo)'); }
    P.log('Change request ' + c.id + ' · ' + d.d);
  };
  P.S.crForm = null;
  P.modals.changeRequest = (m) => {
    if (!P.S.crForm) P.S.crForm = { kind: 'gate', cohort: 'Orange', pct: 85, amount: 200, prog: m.prog || '' };
    const f = P.S.crForm; const ses = P.ses((s) => s.cohort === f.cohort);
    const oldThr = f.cohort === 'Orange' ? 0.9 : 0.8;
    let n = 0, impact = 0, line = '';
    if (f.kind === 'gate') { const thr = (+f.pct || 0) / 100; const hit = ses.filter((s) => s.gate !== 'open' && s.gatePct >= thr && thr < oldThr); n = hit.length; impact = P.sum(hit, (s) => s.p.week.qorders * 38 + 600 + s.p.week.newc * 150); line = `${n} more ${esc(f.cohort)} SEs would unlock their gate this week`; }
    else if (f.kind === 'bonus') { n = ses.length; impact = n * (+f.amount || 0) * 2; line = `${n} ${esc(f.cohort)} SEs × ₹${+f.amount || 0} × ~2 first orders each`; }
    else { n = ses.length; impact = -(P.sum(ses, 'provisional') - n * Math.min(6000, +f.amount || 6000)) * 0.1; line = `Cap affects SEs above ₹${P.num(+f.amount || 0)} per week`; }
    return {
      title: 'Request a budget change', sub: 'Goes to the VP; scheme and budget changes may also need the VP of Sales.',
      body: `<div class="form">
        <div class="fld"><label for="cr-t">Title</label><input class="inp" id="cr-t" name="title" placeholder="e.g. Lower Orange gate to 85% for NC2"></div>
        <div class="fld"><span class="lb">Change type</span><div class="radio-cards">${[['gate', 'Gate threshold'], ['bonus', 'Add bonus'], ['cap', 'Payout cap']].map(([k, l]) => `<label><input type="radio" name="kind" data-ch="crf" data-k="kind" value="${k}" ${f.kind === k ? 'checked' : ''}><span><b>${l}</b></span></label>`).join('')}</div></div>
        <div class="two"><div class="fld"><label for="cr-c">Cohort</label><select class="inp" id="cr-c" data-ch="crf" data-k="cohort">${Object.keys(D.cohorts).map((k) => `<option ${f.cohort === k ? 'selected' : ''}>${k}</option>`).join('')}</select></div>
          ${f.kind === 'gate' ? `<div class="fld"><label for="cr-p">New threshold (%)</label><input class="inp" id="cr-p" inputmode="numeric" data-ch="crf" data-k="pct" value="${esc(f.pct)}"><span class="hint">Current ${Math.round(oldThr * 100)}%</span></div>` : `<div class="fld"><label for="cr-a">${f.kind === 'bonus' ? 'Bonus per first order (₹)' : 'Weekly cap per SE (₹)'}</label><input class="inp" id="cr-a" inputmode="numeric" data-ch="crf" data-k="amount" value="${esc(f.amount)}"></div>`}</div>
        <div class="fld"><label for="cr-r">Reason</label><textarea class="inp" id="cr-r" name="reason" placeholder="Why is this needed? Add evidence."></textarea></div>
      </div>`, /* 22 Dec user: no preview on requests to the VP */
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn ghost" data-act="inCrSave" data-st="Draft" data-imp="${Math.round(impact)}" data-n="${n}">Save draft</button><button class="btn primary" data-act="inCrSave" data-st="With VP" data-imp="${Math.round(impact)}" data-n="${n}">${P.ic('send')}Submit</button>`,
    };
  };
  P.C.crf = (v, el) => { P.S.crForm[el.dataset.k] = el.value; };
  P.A.inCrSave = (d) => {
    const v = P.vals('.modal'); const f = P.S.crForm || { kind: 'gate', cohort: 'Orange', pct: 85 };
    const imp = +d.imp || 0;
    const c = { id: 'CR-' + (43 + D.changeRequests.length), title: v.title || (f.kind === 'gate' ? `Set ${f.cohort} gate to ${f.pct}%` : f.kind === 'bonus' ? `Add ₹${f.amount} first-order bonus · ${f.cohort}` : `Weekly cap ₹${f.amount} · ${f.cohort}`), reason: v.reason || '—', impact: (imp >= 0 ? '+' : '−') + P.inr(Math.abs(imp)) + ' est. weekly · ' + (d.n || 0) + ' SEs', status: d.st, by: D.manager.name, at: '10 Nov', history: [{ at: '10 Nov', by: D.manager.name, note: d.st === 'Draft' ? 'Draft saved' : 'Submitted' }] };
    D.changeRequests.unshift(c); P.log((d.st === 'Draft' ? 'Drafted ' : 'Raised ') + c.id + ' (' + c.title + ')');
    P.S.crForm = null; P.S.modal = null;
    P.toast(d.st === 'Draft' ? 'Draft saved' : 'Sent to ' + esc(D.manager.reportsTo.name), { link: ['View', '#/incentives?tab=changes'] });
  };
  function incHistory() {
    const items = [];
    D.changeRequests.forEach((c) => c.history.forEach((h) => items.push({ t: h.at, h: `<b>${esc(c.id)}</b> · ${esc(h.note)} <span class="muted">by ${esc(h.by)}</span><div class="small muted">${esc(c.title)}</div>`, c: /Reject/.test(h.note) ? 'r' : /Approv/.test(h.note) ? 'g' : '' })));
    D.discrepancies.forEach((x) => (x.notes || []).forEach((n) => items.push({ t: n.at, h: `<b>${esc(x.id)}</b> · ${esc(n.note)} <span class="muted">by ${esc(n.by)}</span>`, c: n.c })));
    const aud = D.audit.filter((a) => /discrep|scheme|CR-|change request|gate|incentive/i.test(a.what)).map((a) => ({ t: a.at, h: `<b>${esc(a.what)}</b> <span class="muted">by ${esc(a.by)}</span>` }));
    return `<div class="grid g-21">${P.card({ t: 'Decisions & requests', body: items.length ? P.timeline(aud.concat(items)) : P.empty('No history yet') })}
      ${P.card({ t: 'Payout history', body: D.weeks.map((w) => `<div class="li"><div class="lm"><div class="lt">${esc(w.id)} · ${esc(w.label)}</div><div class="ls">${w.ses} SEs</div></div><b>${P.inr(w.total)}</b>${P.badge(wkSt(w), w.status === 'Provisional' ? 'gold' : wkSt(w) === 'Closed' ? '' : 'info')}</div>`).join('') + `<div class="divider"></div><div class="sec-t">Program versions</div>` + D.programs.map((p) => `<div class="li"><div class="lm"><div class="lt">${esc(p.name)}</div></div>${P.badge(p.version, 'out')}</div>`).join('') })}</div>`;
  }
})();

;(function () { const P = window.P; if (!P || !P.C) return;
  P.C.tgLvlD = (v) => { P.S.tg.lvl = ['city', 'store', 'se'].includes(v) ? v : 'city'; };
  P.C.tgAlD = (v) => { P.S.tg.al = ['city', 'store'].includes(v) ? v : 'city'; };
})();
