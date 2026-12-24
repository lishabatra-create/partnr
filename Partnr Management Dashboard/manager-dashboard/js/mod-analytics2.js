/* Sales Analytics (New) — #/analytics2 · 20 Nov 2026 rebuild (brief: "Redesign Sales Analytics (New) Module").
   Same route, sidebar item, shell, global filters and design system; only the page content is replaced.
   One analytical workspace for the Cluster Manager:
     Attention summary → 01 Business performance & diagnosis → 02 Geographic sales performance → 03 Buyer health
     → 04 Order sources & sales effectiveness → 05 Revenue leakage & growth opportunities.
   Data rules (synthetic prototype data, see the provisional definitions in DEF):
   · Headline values and targets come from the same SE aggregates as every other page (P.tot), so they match Overview / Command Centre.
   · Breakdowns that need customer IDs or order lines use the order records, scaled so they reconcile to the headline totals.
   · Unique-customer metrics are never summed across days; their month-end projection uses last month's de-duplication ratio.
   · Attribution windows (visit 24 h, connected call 2 h) are configurable in ATTR; an order is counted once.
   · One findings engine (findings()) feeds the attention summary, the recommendations, the geography context and the opportunity list. */
(function () {
  const P = window.P, D = P.D, esc = P.esc; if (!P || !P.route) return;
  const ic = (n, s = 14) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px;vertical-align:-2px" `);
  const ARR = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const hmin = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
  const STORE_LL = { 'DEL-OKH': [28.5311, 77.2762], 'DEL-ROH': [28.7366, 77.1132], 'DEL-DWK': [28.5823, 77.05], 'DEL-MYP': [28.6304, 77.129], 'DEL-SHD': [28.6735, 77.2894], 'NOI-63': [28.627, 77.379], 'NOI-18': [28.57, 77.326], GNO: [28.4744, 77.504], 'GZB-SBD': [28.674, 77.356], 'GZB-RJN': [28.685, 77.435], GGN: [28.472, 77.045], 'GGN-UV': [28.502, 77.085], 'GGN-SR': [28.41, 77.042], 'GGN-PV': [28.505, 77.03], 'FBD-NIT': [28.39, 77.3], 'FBD-BLB': [28.34, 77.32], SNP: [28.9931, 77.0151], MNS: [28.355, 76.938] };

  // Sidebar: this page is now the only "Sales Analytics" item. The old Sales Analytics and Sales Analytics (v2) are hidden from the sidebar
  // (P.NAV_HIDE) but their routes stay, because other pages deep-link to #/analytics views and Products & Brands lives in that module.
  const bi = P.NAV.find(([, items]) => items.some((x) => x[0] === 'analytics'));
  if (bi && !bi[1].some((x) => x[0] === 'analytics2')) { const i = bi[1].findIndex((x) => x[0] === 'analytics'); bi[1].splice(i + 1, 0, ['analytics2', 'Sales Analytics', 'chart']); }
  if (P.NAV_HIDE) { P.NAV_HIDE.add('analytics'); P.NAV_HIDE.add('analytics3'); }

  /* ================= configuration (provisional, pending client validation) ================= */
  const DEF = { inactiveDays: 60, newOnboardDays: 30, newMaxOrders: 4 }; // 25 Nov user: same definitions as Customers & Opportunities (inactive 60+ days, new = last 30 days)
  const ATTR = { visitHours: 24, callHours: 2 }; // order within N hours after a completed visit / a connected call
  const buf = () => 1 + ((+P.cfg('tgt_buffer') > 0) ? +P.cfg('tgt_buffer') : 0.15);
  // Target list is provisional: add, remove or reorder rows here. uniq = unique-customer metric (not additive across days).
  const TG = [
    { k: 'gmv', l: 'Retail GMV', key: 'gmv', money: 1, t: (s) => s.target.gmv / buf() },
    { k: 'buyers', l: 'Unique customers', key: 'buyers', uniq: 1, t: (s) => ((s.p.lm || {}).buyers || s.target.orders * 0.6) * 1.08 },
    { k: 'newc', l: 'New customers', key: 'newc', uniq: 1, t: (s) => s.target.newc / buf() },
    { k: 'orders', l: 'Total orders', key: 'orders', t: (s) => s.target.orders / buf() },
    { k: 'react', l: 'Reactivated customers', key: 'react', uniq: 1, t: (s) => s.target.react / buf() },
    { k: 'partnr', l: 'Partnr brand GMV', key: 'partnr', money: 1, t: (s) => s.target.partnr / buf() },
  ];
  const TGK = Object.fromEntries(TG.map((x) => [x.k, x]));

  /* ================= state (analytical context persists across sections) ================= */
  const S = (P.S.sa = P.S.sa || { tk: 'gmv', drv: null, geo: null, gsort: null, gdir: 1, mapM: 'perf', mapSel: null, freqM: 'n', engM: 'all', bq: null, op: null, fs: {}, cmp: null, prevLine: false, conc: false, tab: 'ov', scroll: {}, dStore: null, tkT: 'gmv', tkD: 'gmv', tkR: 'gmv', gAll: false, beatBy: null });
  P.A.sa = (d) => { S[d.k] = d.v === '' ? null : d.v; };
  // each analysis card picks its own target from a dropdown (the Targets table is read-only)
  P.C.saTkT = (v) => { S.tkT = v; S.drv = null; }; P.C.saTkD = (v) => { S.tkD = v; S.drv = null; }; P.C.saTkR = (v) => { S.tkR = v; };
  P.C.saMapM = (v) => { S.mapM = v; }; P.C.saEmD = (v) => { S.geo = null; S.gsort = v; S.gdir = 1; };
  const tkDd = (id, cur, ch) => (P.ddF ? P.ddF(id, 'Target', TG.map((x) => [x.k, x.l]), cur, ch, { on: false }) : '');
  P.A.saDrv = (d) => { S.drv = d.v; S.dgD = 'loc'; P.S.modal = { n: 'saDrv', v: d.v }; };
  P.A.saGeo = (d) => { if (P.S.modal && P.S.modal.n === 'saDrv') P.S.modal = null; S.geo = d.v ? { m: d.v, l: d.l } : null; S.gsort = null; go('sa-s2'); };
  P.A.saSort = (d) => { if (S.gsort === d.v) S.gdir = -S.gdir; else { S.gsort = d.v; S.gdir = 1; } };
  P.A.saLoc = (d) => { if (P.S.modal && P.S.modal.n === 'saDrv') P.S.modal = null; P.S.drawer = { n: 'saLoc', id: d.v, keep: 1 }; };
  P.A.saFocus = (d) => { S.mapSel = d.v; S.mapFocus = d.v; P.S.drawer = null; go('sa-map'); };
  P.A.saAck = (d) => { S.fs[d.v] = S.fs[d.v] === 'ack' ? 'new' : 'ack'; };
  P.A.saGo = (d) => { if (P.S.modal && P.S.modal.n === 'saDrv') P.S.modal = null; if (d.geo) S.geo = { m: d.geo, l: d.l || '' }; if (d.k && TGK[d.k]) { S.tkT = S.tkD = S.tkR = d.k; S.drv = null; } go(d.v); };
  P.A.saOp = (d) => { S.op = S.op === d.v ? null : d.v; };
  P.C.saCmp = (v) => { S.cmp = v; };
  P.C.saPrev = (v) => { S.prevLine = !!v; };
  P.C.saLocSel = (v) => { P.S.drawer = { n: 'saLoc', id: v, keep: 1 }; };
  /* ---------- tabs: Business Overview · Sales Drivers · Revenue & Opportunities ----------
     Each tab keeps its own scroll position; cross-tab investigation actions switch tab, scroll to and briefly highlight the target. */
  const TABS = [['ov', 'Business Overview'], ['dr', 'Sales Drivers']]; // 2 Dec user (CM-93): Compare A vs B // 25 Nov user: Revenue & opportunities removed (Customers & Opportunities owns these customers)
  const TABOF = (id) => (/^sa-(s3|fq|s4|eng|beat|bq)/.test(id) ? 'dr' : 'ov');
  let pendY = null;
  function setTab(t) { if (t === S.tab) return; S.scroll[S.tab] = window.scrollY; S.tab = t; pendY = S.scroll[t] != null ? S.scroll[t] : 'top'; }
  P.A.saTab = (d) => { setTab(d.v); };
  P.A.saAttP = (d) => { S.attP = (S.attP || 0) + (+d.v || 0); };
  function go(id) { setTab(TABOF(id)); pendY = null; setTimeout(() => { try { const el = document.getElementById(id); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.classList.add('sa-hl'); setTimeout(() => el.classList.remove('sa-hl'), 2400); } } catch (e) { /* noop */ } }, 80); }
  P.after.push(() => { if (pendY == null || !document.querySelector('.sa')) return; const y = pendY; pendY = null; try { if (y === 'top') { const n = document.getElementById('sa-tabs'); const top = n ? n.parentElement.querySelector('.sa-tab').getBoundingClientRect().top + window.scrollY - 120 : 0; if (window.scrollY > top) window.scrollTo(0, top); } else window.scrollTo(0, y); } catch (e) { /* noop */ } });
  P.A.saOpGo = (d) => { const op = OPP_LAST && OPP_LAST.list.find((x) => x.k === d.v); P.go(op && op.href ? op.href : '#/mechanics?tab=all'); }; // opportunities open the customers behind them
  P.A.saStore = (d) => { S.dStore = d.v || null; P.S.drawer = null; if (d.v) go(d.to || 'sa-s3'); };

  /* ================= period + comparison ================= */
  const cityName = (id) => ((D.cityById || {})[id] || {}).name || id;
  const storeName = (id) => (P.storeName ? P.storeName(id) : id).replace(/ \(.*\)/, '');
  function per() {
    const p = P.per(); const cur = p.cur; const now = D.nowMin; const dom = D.now.getDate(); const mAgo = (D.now.getDay() + 6) % 7; const pl = new Date(D.now.getFullYear(), D.now.getMonth(), 0).getDate();
    const hh = `${String(Math.floor(now / 60)).padStart(2, '0')}:${String(now % 60).padStart(2, '0')}`;
    const C = {
      today: [['ydt', `Yesterday till ${hh}`, (o) => o.daysAgo === 1 && hmin(o.time) <= now], ['lwd', `Same day last week till ${hh}`, (o) => o.daysAgo === 7 && hmin(o.time) <= now]],
      yday: [['lwfull', 'Same day last week', (o) => o.daysAgo === 8]],
      l7: [['l7prev', 'Previous 7 days', (o) => o.daysAgo >= 7 && o.daysAgo <= 13]],
      week: [['lweek', 'Same days last week', (o) => o.daysAgo >= 7 && o.daysAgo <= mAgo + 7]],
      mtd: [['pmtd', 'Same days last month', (o) => o.daysAgo >= pl && o.daysAgo < pl + dom]],
    }[cur] || [['pmtd', 'Previous equivalent period', (o) => o.daysAgo >= pl && o.daysAgo < pl + dom]];
    const pick = C.find((x) => x[0] === S.cmp) || C[0];
    const curP = { today: (o) => o.daysAgo === 0 && hmin(o.time) <= now, yday: (o) => o.daysAgo === 1, l7: (o) => o.daysAgo <= 6, week: (o) => o.daysAgo <= mAgo, mtd: (o) => o.daysAgo < dom }[cur] || ((o) => o.daysAgo < dom);
    const days = { today: 1, yday: 1, l7: 7, week: 7, mtd: D.monthDays }[cur] || D.monthDays;
    const exp = { today: D.dayProgress, week: Math.min(1, (D.periodDays.week || 1) / 7), mtd: D.elapsedDays / D.monthDays }[cur];
    return { cur, cmp: pick[0], c: curP, p: pick[2], cmpOpts: C, cmpName: pick[1], cmpL: 'vs ' + pick[1].toLowerCase(), label: p.label, days, exp: exp == null ? 1 : exp, short: cur === 'today' || cur === 'yday' };
  }

  /* ================= headline values ================= */
  const val = (ses, k, key) => P.tot(ses, TGK[k] ? TGK[k].key : k, key);
  const fmtK = (k, v) => (TGK[k] && TGK[k].money ? P.inr(v) : P.num(Math.round(v)));
  const fmtD = (k, v) => `${v >= 0 ? '+' : '−'}${fmtK(k, Math.abs(v))}`;
  const monthT = (ses, k) => P.sum(ses, TGK[k].t);
  const chip = (cur, prev, t, inv) => { const c = P.chg(cur, prev); if (c == null || !isFinite(c)) return '<span class="sa-mu">—</span>'; const flat = Math.abs(c) < 0.005; const good = inv ? c < 0 : c > 0; return `<span class="c5-chip ${flat ? '' : good ? 'up' : 'dn'}" title="${esc(t || '')}">${flat ? '' : c > 0 ? '▲ ' : '▼ '}${(Math.abs(c) * 100).toFixed(1)}%</span>`; };
  const dtxt = (v, k) => `<span class="sa-d ${v >= 0 ? 'up' : 'dn'}">${fmtD(k, v)}</span>`;
  const pct1 = (x) => (Math.abs(x) < 0.005 ? 'no change' : `${x >= 0 ? '+' : '−'}${Math.abs(x * 100).toFixed(1)}%`); // 25 Nov user: no "−0.0%" / "+0.1%" noise
  // 23 Nov user: "pace variance" was too complicated. One plain status (same chip and thresholds as My Team) + the ₹ gap; % only on hover.
  const otS = (pvp) => (pvp >= -0.005 ? ['On track', 'ok'] : pvp >= -0.1 ? ['Slightly behind', 'high'] : ['Behind', 'crit']);
  const otGap = (pv, k) => (Math.abs(pv) < 1 ? '' : `${fmtK(k || 'gmv', Math.abs(pv))} ${pv >= 0 ? 'ahead' : 'behind'}`);
  const otCell = (pv, pvp, k) => { const [l, c] = otS(pvp); const g = c === 'ok' && pv < 0 ? '' : otGap(pv, k); return `<span class="sa-ot" title="${esc(pct1(pvp))} compared with where sales should be by today"><span class="tmx-pri ${c}">${l}</span>${g ? `<small>${g}</small>` : ''}</span>`; };
  // month-to-date outlook; unique-customer metrics project with last month's full-month ÷ same-days ratio (no summing of daily uniques)
  function outlook(ses, k) {
    const x = TGK[k]; const T = monthT(ses, k); const mtd = val(ses, k, 'mtd'), pmtd = val(ses, k, 'pmtd'), lm = val(ses, k, 'lm'); const md = D.monthDays, el = Math.max(0.5, D.elapsedDays); const left = Math.max(0, md - el); const done = left <= 0;
    const l7d = val(ses, k, 'l7') / 7; let proj; if (done) proj = mtd; else if (x.uniq) proj = mtd * (pmtd > 0 && lm > 0 ? Math.max(1, lm / pmtd) : md / el * 0.8); else proj = mtd / el * md; // 25 Nov user (one number per KPI): the same month-end projection as Overview, Targets and the month-end card (month-to-date run rate)
    const recent = x.uniq ? (proj - mtd) / Math.max(1, left) : mtd / el; void l7d; const need = Math.max(0, T - mtd) / Math.max(1, left);
    return { T, mtd, pmtd, lm, proj, pr: proj / Math.max(1, T), gap: proj - T, remain: Math.max(0, T - mtd), need, recent, left, done, exp: x.uniq && P.uExp ? T * P.uExp(ses) : T * el / md, uniq: !!x.uniq }; // 7 Dec audit: unique customers expected by now follow last month's curve
  }

  /* ================= order records (scaled to headline totals) ================= */
  const skOf = (l) => D.skuById[l.sku] || {};
  const isP = (l) => { const s = skOf(l); return !!(s.partnr || s.brand === 'Partnr'); };
  function recs(ses, R) {
    const ids = new Set(ses.map((s) => s.id)); const ok = D.orders.filter((o) => !o.kam && o.se && ids.has(o.se) && o.status !== 'Cancelled');
    const cur = ok.filter(R.c), prv = ok.filter(R.p); const g = (xs) => P.sum(xs, 'amount'); const fx = (tot, raw) => (raw > 0 ? tot / raw : 1);
    const pm = (xs) => { const m = {}; xs.forEach((o) => { const x = m[o.mech] || (m[o.mech] = { n: 0, g: 0, p: 0, pn: 0 }); x.n++; x.g += o.amount; if (o.partnr > 0) { x.p += o.partnr; x.pn++; } }); return m; };
    return { ok, cur, prv, pmC: pm(cur), pmP: pm(prv), Fg: fx(P.tot(ses, 'gmv', R.cur), g(cur)), Fgp: fx(P.tot(ses, 'gmv', R.cmp), g(prv)), Fb: fx(P.tot(ses, 'buyers', R.cur), P.uniq(cur.map((o) => o.mech)).length), Fbp: fx(P.tot(ses, 'buyers', R.cmp), P.uniq(prv.map((o) => o.mech)).length) };
  }
  // short periods (Today / Yesterday) are too short for buyer behaviour; those sections use the last 7 days and say so
  const R7 = (R) => Object.assign({}, R, { cur: 'l7', cmp: 'l7prev', c: (o) => o.daysAgo <= 6, p: (o) => o.daysAgo >= 7 && o.daysAgo <= 13, cmpName: 'Previous 7 days', cmpL: 'vs previous 7 days', label: 'Last 7 days', days: 7, exp: 1, short: false, forced: 1 });

  /* ================= drivers (decomposition vs the comparison period; not a target-gap explanation) ================= */
  function decomp(ses, k, R) {
    const T = (m, key) => P.tot(ses, m, key);
    if (k === 'gmv' || k === 'orders' || k === 'partnr') {
      let b0, b1, o0, o1, g0, g1;
      if (k === 'partnr') { // own-brand customers × own-brand orders per customer × own-brand order value (order records, scaled to Partnr GMV)
        const X = recs(ses, R); const own = (pm) => Object.values(pm).filter((x) => x.pn > 0); const oc = own(X.pmC), op = own(X.pmP);
        g1 = T('partnr', R.cur); g0 = T('partnr', R.cmp); b1 = oc.length * X.Fb; b0 = op.length * X.Fbp; o1 = P.sum(oc, 'pn') * X.Fb; o0 = P.sum(op, 'pn') * X.Fbp;
      } else { g1 = T('gmv', R.cur); g0 = T('gmv', R.cmp); b1 = Math.max(1, T('buyers', R.cur)); b0 = Math.max(1, T('buyers', R.cmp)); o1 = T('orders', R.cur); o0 = T('orders', R.cmp); }
      const f0 = o0 / Math.max(1, b0), f1 = o1 / Math.max(1, b1), a0 = g0 / Math.max(1, o0), a1 = g1 / Math.max(1, o1);
      if (k === 'orders') { const e1 = (b1 - b0) * f0, e2 = o1 - o0 - e1; return { unit: 'orders', tot: [o0, o1], rows: [{ k: 'cust', l: 'Unique customers', a: b0, b: b1, f: (v) => P.num(Math.round(v)), e: e1, geo: 'buyers' }, { k: 'freq', l: 'Orders per buyer', a: f0, b: f1, f: (v) => v.toFixed(2), e: e2, geo: 'freq' }] }; }
      const e1 = (b1 - b0) * f0 * a0, e2 = b1 * (f1 - f0) * a0, e3 = g1 - g0 - e1 - e2; const pre = k === 'partnr' ? 'Partnr ' : '';
      return { unit: 'gmv', tot: [g0, g1], rows: [{ k: 'cust', l: `${pre}unique customers`.replace(/^./, (c) => c.toUpperCase()), a: b0, b: b1, f: (v) => P.num(Math.round(v)), e: e1, geo: k === 'partnr' ? 'partnr' : 'buyers' }, { k: 'freq', l: `${pre}orders per buyer`.replace(/^./, (c) => c.toUpperCase()), a: f0, b: f1, f: (v) => v.toFixed(2), e: e2, geo: k === 'partnr' ? 'partnr' : 'freq' }, { k: 'aov', l: `${pre}order value`.replace(/^./, (c) => c.toUpperCase()), a: a0, b: a1, f: (v) => P.inr(v), e: e3, geo: k === 'partnr' ? 'partnr' : 'aov' }] };
    }
    if (k === 'buyers') { const M = movement(ses, R); return { unit: 'buyers', tot: [M.prevTot, M.curTot], rows: [{ k: 'ret', l: 'Bought in both periods', a: null, b: M.ret, f: (v) => P.num(Math.round(v)), e: null, geo: 'buyers' }, { k: 'abs', l: 'Bought before, not this period', a: null, b: -M.abs, f: (v) => P.num(Math.round(v)), e: -M.abs, geo: 'buyers' }, { k: 'first', l: 'First-time buyers', a: null, b: M.first, f: (v) => P.num(Math.round(v)), e: M.first, geo: 'newc' }, { k: 'ret2', l: 'Returned buyers', a: null, b: M.back, f: (v) => P.num(Math.round(v)), e: M.back, geo: 'buyers' }], movement: M }; }
    const ms = scopeMechs(ses);
    if (k === 'newc') { const onb = ms.filter((m) => m.regDaysAgo != null && m.regDaysAgo <= DEF.newOnboardDays); const conv = onb.filter((m) => m.lastOrderDays != null); const n1 = T('newc', R.cur), n0 = T('newc', R.cmp);
      return { unit: 'newc', tot: [n0, n1], rows: [{ k: 'onb', l: `Onboarded in last ${DEF.newOnboardDays} days`, a: null, b: onb.length, f: (v) => P.num(v), e: null, geo: 'newc' }, { k: 'conv', l: 'Of those, placed a first order', a: null, b: conv.length / Math.max(1, onb.length), f: (v) => P.pct(v), e: null, geo: 'newc' }, { k: 'pend', l: 'Onboarded, no order yet', a: null, b: onb.length - conv.length, f: (v) => P.num(v), e: null, geo: 'newc' }, { k: 'new', l: 'New customers this period', a: n0, b: n1, f: (v) => P.num(Math.round(v)), e: n1 - n0, geo: 'newc' }] }; }
    if (k === 'react') { const elig = ms.filter((m) => m.lastOrderDays != null && m.lastOrderDays >= DEF.inactiveDays); const r1 = T('react', R.cur), r0 = T('react', R.cmp);
      return { unit: 'react', tot: [r0, r1], rows: [{ k: 'elig', l: `Inactive ${DEF.inactiveDays}+ days (eligible)`, a: null, b: elig.length, f: (v) => P.num(v), e: null, geo: 'react' }, { k: 'rx', l: 'Reactivated this period', a: r0, b: r1, f: (v) => P.num(Math.round(v)), e: r1 - r0, geo: 'react' }, { k: 'rate', l: 'Return-to-purchase rate', a: r0 / Math.max(1, elig.length + r0), b: r1 / Math.max(1, elig.length + r1), f: (v) => P.pct(v, 1), e: null, geo: 'react' }] }; }
    return { unit: k, tot: [0, 0], rows: [] };
  }
  const scopeMechs = (ses) => { const ids = new Set(ses.map((s) => s.id)); return D.mechanics.filter((m) => m.se && ids.has(m.se) && (!P.geoOK || P.geoOK(m))); };

  /* ================= buyer movement (reconciles to both periods' headline buying customers) ================= */
  function movement(ses, R0) {
    // Built from the same aggregates as the headline numbers so every bar reconciles:
    // first-time = new customers, returned = reactivated (90+ days inactive, then ordered), continuing = the rest of this period's buyers,
    // absent = previous period's buyers minus continuing. Continuing buyers are assumed to have bought in the previous period too (backend to confirm with customer-level data).
    const R = R0.short ? R7(R0) : R0; const X = recs(ses, R); const T = (m, k) => Math.round(P.tot(ses, m, k));
    const curTot = T('buyers', R.cur), prevTot = T('buyers', R.cmp); const first = Math.min(curTot, T('newc', R.cur)); const back = Math.min(curTot - first, T('react', R.cur));
    const ret = Math.min(prevTot, curTot - first - back); const abs = Math.max(0, prevTot - ret); const extra = curTot - first - back - ret; // >0 only if the base grew beyond last period's buyers
    return { R, ret, first, back: back + extra, abs, curTot, prevTot, X };
  }

  /* ================= locations (dark stores) ================= */
  function locRows(R) {
    const ses = P.ses(); const ms = D.mechanics.filter((m) => !P.geoOK || P.geoOK(m));
    return Object.entries(P.groupBy(ses, (s) => s.store)).map(([id, xs]) => { const T = (m, key) => P.tot(xs, m, key);
      const v = T('gmv', R.cur), c = T('gmv', R.cmp); const tgt = monthT(xs, 'gmv') * (R.cur === 'mtd' ? 1 : R.days / D.monthDays); const expNow = tgt * R.exp;
      const b1 = T('buyers', R.cur), b0 = T('buyers', R.cmp), o1 = T('orders', R.cur), o0 = T('orders', R.cmp); const f1 = o1 / Math.max(1, b1), f0 = o0 / Math.max(1, b0), a1 = v / Math.max(1, o1), a0 = c / Math.max(1, o0);
      const sm = ms.filter((m) => m.store === id); const verified = sm.filter((m) => m.kyc === 'Verified');
      const dd = decomp(xs, 'gmv', R).rows;
      return { id, name: storeName(id), city: (D.storeById[id] || {}).city, ses: xs, v, c, expNow, pv: v - expNow, pvp: v / Math.max(1, expNow) - 1, gr: P.chg(v, c), b1, b0, db: b1 - b0, f1, f0, a1, a0, newc: T('newc', R.cur), newc0: T('newc', R.cmp), react: T('react', R.cur), react0: T('react', R.cmp), pg: T('partnr', R.cur), pg0: T('partnr', R.cmp),
        drv: dd, base: verified.length || sm.length, baseVerified: verified.length > 0, pen: b1 / Math.max(1, verified.length || sm.length), ll: STORE_LL[id] }; });
  }
  // the geography comparison metric (from Section 01 context or the switch)
  const GM = {
    pace: { l: 'On track?', v: (x) => x.pv, f: (x) => otCell(x.pv, x.pvp, 'gmv') },
    gmv: { l: 'GMV', v: (x) => x.v, f: (x) => P.inr(x.v) },
    growth: { l: 'GMV growth', v: (x) => x.v - x.c, f: (x) => `${dtxt(x.v - x.c, 'gmv')}<small>${x.gr == null ? '—' : pct1(x.gr)}</small>` },
    buyers: { l: 'Buying customer change', v: (x) => x.db, f: (x) => `<span class="sa-d ${x.db >= 0 ? 'up' : 'dn'}">${x.db >= 0 ? '+' : '−'}${P.num(Math.abs(Math.round(x.db)))}</span><small>${pct1(x.b1 / Math.max(1, x.b0) - 1)}</small>` },
    freq: { l: 'Orders per buyer change → GMV', v: (x) => x.drv[1].e, f: (x) => `${dtxt(x.drv[1].e, 'gmv')}<small>${x.f0.toFixed(2)} → ${x.f1.toFixed(2)}</small>` },
    aov: { l: 'Order value change → GMV', v: (x) => x.drv[2].e, f: (x) => `${dtxt(x.drv[2].e, 'gmv')}<small>${P.inr(x.a0)} → ${P.inr(x.a1)}</small>` },
    newc: { l: 'New customers change', v: (x) => x.newc - x.newc0, f: (x) => `<span class="sa-d ${x.newc >= x.newc0 ? 'up' : 'dn'}">${x.newc >= x.newc0 ? '+' : '−'}${P.num(Math.abs(Math.round(x.newc - x.newc0)))}</span><small>${P.num(Math.round(x.newc))} now</small>` },
    react: { l: 'Reactivated change', v: (x) => x.react - x.react0, f: (x) => `<span class="sa-d ${x.react >= x.react0 ? 'up' : 'dn'}">${x.react >= x.react0 ? '+' : '−'}${P.num(Math.abs(Math.round(x.react - x.react0)))}</span><small>${P.num(Math.round(x.react))} now</small>` },
    partnr: { l: 'Partnr GMV change', v: (x) => x.pg - x.pg0, f: (x) => `${dtxt(x.pg - x.pg0, 'gmv')}<small>${P.inr(x.pg)} now</small>` },
  };

  /* ================= attribution (provisional windows in ATTR) ================= */
  const absMin = (daysAgo, t) => -daysAgo * 1440 + hmin(t);
  const LOGDAYS = Math.max(0, ...D.interactions.map((i) => i.day)); // the interaction log covers days 0..LOGDAYS
  function attrib(ses, R) {
    const ids = new Set(ses.map((s) => s.id)); const I = D.interactions.filter((i) => ids.has(i.se));
    const byMech = P.groupBy(I.filter((i) => (i.type === 'visit' ? i.outcome !== 'In progress' : i.outcome !== 'No answer')), (i) => i.mech);
    const O = D.orders.filter((o) => !o.kam && o.status !== 'Cancelled' && o.se && ids.has(o.se) && R.c(o));
    const rows = O.map((o) => { const t = absMin(o.daysAgo, o.time); const cov = o.daysAgo <= LOGDAYS;
      const tp = (byMech[o.mech] || []).map((i) => ({ i, t: absMin(i.day, i.time) })).filter((x) => x.t <= t && t - x.t <= (x.i.type === 'visit' ? ATTR.visitHours : ATTR.callHours) * 60).sort((a, b) => b.t - a.t);
      const cls = o.source === 'Assisted' ? 'assist' : tp.length ? 'field' : cov ? 'none' : 'nodata';
      return { o, cls, tp, primary: tp[0] ? tp[0].i.type : null }; });
    return { rows, I, byMech, cover: O.length ? O.filter((o) => o.daysAgo <= LOGDAYS).length / O.length : 0 };
  }

  /* ================= opportunities (each customer counted once, in its first matching category) ================= */
  const OPC = [
    { k: 'decl', l: 'Declining customer spending', d: 'Bought in both periods, spending at least 40% less', kind: 'Observed', conf: 'High', kpi: ['gmv'], like: 0.35, act: 0.8, href: '#/mechanics?tab=all&opp=reorder', dest: 'Customers & Opportunities' },
    { k: 'freq', l: 'Reduced purchasing frequency', d: 'Ordering less often than in the comparison period', kind: 'Observed', conf: 'High', kpi: ['orders', 'gmv'], like: 0.4, act: 0.8, href: '#/mechanics?tab=all&opp=reorder', dest: 'Customers & Opportunities' },
    { k: 'repeat', l: 'Missed repeat purchases', d: 'Regular buyers past their usual reorder window', kind: 'Rule-based', conf: 'Medium', kpi: ['gmv', 'orders', 'buyers'], like: 0.45, act: 1, href: '#/mechanics?tab=all&opp=reorder', dest: 'Customers & Opportunities' },
    { k: 'lapsed', l: `Lapsed ${DEF.inactiveDays}+ days`, d: `Bought before, nothing in ${DEF.inactiveDays}+ days`, kind: 'Rule-based', conf: 'Medium', kpi: ['react', 'buyers'], like: 0.18, act: 0.9, href: '#/mechanics?tab=all&opp=reorder', dest: 'Customers & Opportunities' },
    { k: 'first', l: 'New-customer first orders', d: 'Onboarded, no first order yet', kind: 'Rule-based', conf: 'Medium', kpi: ['newc', 'buyers'], like: 0.3, act: 0.9, href: '#/mechanics?tab=all&opp=firstorder', dest: 'Customers & Opportunities' },
    { k: 'terr', l: 'Territory growth', d: 'Verified customers not buying, in stores with low penetration but rising buyers', kind: 'Model estimate', conf: 'Low', kpi: ['buyers', 'gmv'], like: 0.12, act: 0.6, href: '#/beat?tab=coverage', dest: 'Beat Plans' },
  ];
  function opportunities(ses, R0, L) {
    const R = R0.short ? R7(R0) : R0; const X = recs(ses, R); const ms = scopeMechs(ses); const left = Math.max(0, D.monthDays - D.elapsedDays); const tf = Math.min(1, left / 10);
    const avgPen = P.sum(L, 'b1') / Math.max(1, P.sum(L, 'base')); const growStores = new Set(L.filter((x) => x.pen < avgPen * 0.9 && x.db > 0).map((x) => x.id));
    const used = new Set(); const out = OPC.map((c) => Object.assign({}, c, { ms: [], v: 0, obs: 0 }));
    const add = (k, m, v, o) => { if (used.has(m.id)) return; used.add(m.id); const x = out.find((y) => y.k === k); x.ms.push(m); x.v += v; x.obs += o || 0; };
    ms.forEach((m) => { const a = X.pmC[m.id], b = X.pmP[m.id]; const aov = m.aov || 2500;
      if (a && b && a.g * X.Fg < b.g * X.Fgp * 0.6) add('decl', m, (b.g * X.Fgp - a.g * X.Fg), b.g * X.Fgp - a.g * X.Fg);
      else if (a && b && a.n < b.n) add('freq', m, (b.n - a.n) * aov, (b.n - a.n) * aov);
      else if (!a && m.lastOrderDays != null && m.lastOrderDays >= 15 && m.lastOrderDays < DEF.inactiveDays && (m.orders90 || 0) >= 2) add('repeat', m, aov);
      else if (m.lastOrderDays != null && m.lastOrderDays >= DEF.inactiveDays) add('lapsed', m, m.oppValue || aov);
      else if (m.lastOrderDays == null && m.regDaysAgo != null && m.regDaysAgo <= DEF.newOnboardDays * 2) add('first', m, m.oppValue || aov);
      else if (!a && growStores.has(m.store) && m.kyc === 'Verified') add('terr', m, aov * 0.5); });
    out.forEach((x) => { x.n = x.ms.length; x.rec = x.v * x.like * (x.kind === 'Observed' ? 1 : tf); x.rel = { High: 1, Medium: 0.8, Low: 0.5 }[x.conf]; x.score = x.v * x.like * tf * x.act * x.rel;
      const st = Object.entries(P.groupBy(x.ms, (m) => m.store)).sort((a, b) => b[1].length - a[1].length); x.top = st.slice(0, 3).map(([k, v]) => ({ id: k, n: v.length })); x.topShare = st.length ? st[0][1].length / Math.max(1, x.n) : 0; });
    const ranked = out.filter((x) => x.n).sort((a, b) => b.score - a.score); const maxS = Math.max(1, ...ranked.map((x) => x.score)); ranked.forEach((x, i) => { x.rank = i + 1; x.pri = x.score > maxS * 0.5 ? 'High' : x.score > maxS * 0.15 ? 'Medium' : 'Low'; });
    const observed = P.sum(out.filter((x) => x.kind === 'Observed'), 'obs'); const pool = P.sum(out, 'v'); const rec = P.sum(out, 'rec');
    return { list: ranked, observed, pool, poolN: used.size, rec, R, tf, left };
  }

  const WHY = { decl: 'their spend dropped sharply vs the comparison period', freq: 'they are ordering less often', repeat: 'regular buyers are past their usual reorder window', lapsed: 'they bought before but stopped', first: 'onboarded but never ordered', terr: 'low penetration in stores where buyers are rising' };
  const pctP = (r) => (Math.abs(r - 1) < 0.02 ? `${(r * 100).toFixed(1)}%` : P.pct(r));
  /* ================= unified findings engine ================= */
  function findings(ctx) {
    const { ses, R, L, O, OL } = ctx; const F = [];
    TG.forEach((x) => { const o = OL[x.k]; if (o.done) return; if (o.pr < 0.97) { const worst = x.k === 'gmv' || x.k === 'partnr' ? L.slice().sort((a, b) => a.pv - b.pv)[0] : null;
      F.push({ id: 'tgt-' + x.k, kpi: x.k, sev: x.money ? Math.abs(o.gap) : Math.abs(o.gap) * 2500, geo: worst ? worst.id : null, title: `${x.l} will end the month at ${P.pct(o.pr)} of target`, kind: 'Forecast', impact: `At today’s pace the month ends ${fmtK(x.k, Math.abs(o.gap))} short of target`, obs: [`${fmtK(x.k, o.mtd)} so far against ${fmtK(x.k, o.exp)} it should be at by today`, `Needs ${fmtK(x.k, o.need)} a day; ${o.uniq ? 'current pattern adds' : 'recent average is'} ${fmtK(x.k, o.recent)} a day`].concat(worst ? [`Largest gap: ${worst.name} (${dtxt(worst.pv, 'gmv')} vs expected pace)`] : []), conf: 'Forecast', act: 'Review the drivers and the recovery opportunities', status: S.fs['tgt-' + x.k] || 'new' }); } });
    const behind = L.filter((x) => x.pv < 0).sort((a, b) => a.pv - b.pv); if (behind[0]) { const tot = P.sum(behind, 'pv'); F.push({ id: 'geo-' + behind[0].id, kpi: 'gmv', sev: Math.abs(behind[0].pv), geo: behind[0].id, title: `${behind[0].name} is the dark store furthest behind`, kind: 'Dark store', impact: `${P.inr(Math.abs(behind[0].pv))} below where it should be today, ${P.pct(behind[0].pv / Math.min(-1, tot))} of the team’s total shortfall`, obs: [`${P.pct(-behind[0].pvp)} below its expected pace`], conf: 'Observed', act: 'Open the location diagnosis', loc: behind[0].id, status: S.fs['geo-' + behind[0].id] || 'new' }); }
    const M = ctx.M; if (M && M.abs > M.first + M.back) F.push({ id: 'buy-net', kpi: 'buyers', sev: (M.abs - M.first - M.back) * 2500, title: `${P.num(M.abs)} buyers did not come back`, kind: 'Customers', impact: `${P.num(M.abs - M.first - M.back)} fewer buyers net`, obs: [`${P.num(M.first)} first-time and ${P.num(M.back)} returning buyers only partly offset it`], conf: 'Observed', act: 'See where repeat buying is weakest', go: 'sa-s3', status: S.fs['buy-net'] || 'new' });
    (O ? O.list.slice(0, 2) : []).forEach((x) => F.push({ id: 'op-' + x.k, kpi: x.kpi[0], kpis: x.kpi, sev: x.rec, geo: x.top[0] && x.top[0].id, title: `${x.l}: ${P.num(x.n)} customers`, impact: `${P.inr(x.rec)} likely to recover`, obs: [x.d, x.top[0] ? `${P.pct(x.topShare)} in ${storeName(x.top[0].id)}` : ''].filter(Boolean), conf: x.conf === 'High' ? 'Observed' : 'Estimate', act: `Open in ${x.dest}`, href: x.href, op: x.k, toOp: 1, status: S.fs['op-' + x.k] || 'new' }));
    return F.sort((a, b) => b.sev - a.sev);
  }

  /* ================= UI bits ================= */
  // design-system card (same head as Overview / Command Centre) and the shared AI strip
  const card = (id, t, pill, right, body, cls) => `<section class="cc5 ov-c sa-c ${cls || ''}" ${id ? `id="${id}"` : ''}><div class="c5-h"><div class="c5-ht"><h3>${t}${pill ? `<span class="ov-tf">${pill}</span>` : ''}</h3></div>${right ? `<div class="c5-r">${right}</div>` : ''}</div>${body}</section>`;
  const aiStrip = (head, detail, btn) => `<div class="hm-ais">${ic('sparkle', 14)}<div><b>${head}</b>${detail ? `<span>${detail}</span>` : ''}</div>${btn || ''}</div>`;
  const tag = (t, k) => `<span class="sa-tag ${k || ''}">${t}</span>`;
  const dcard = (id, t, sub, right, body, cls) => card(id, `${t}${sub ? `<small class="sa-csub">${sub}</small>` : ''}`, '', right, body, cls); // 25 Nov user: period as a subtitle line, never a pill
  const VA = (href) => `<a class="sa-va" href="${href}">View All</a>`;
  const seg = (k, opts, cur, act) => `<span class="b2-seg sa-seg" role="tablist">${opts.map(([v, l]) => `<button type="button" role="tab" aria-selected="${cur === v}" class="${cur === v ? 'on' : ''}" data-act="${act || 'sa'}" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</span>`;
  const pbar = (r, exp) => `<span class="sa-pb"><i style="width:${(Math.min(1, Math.max(0, r)) * 100).toFixed(1)}%" class="${exp != null && r < exp * 0.95 ? 'lo' : ''}"></i>${exp != null ? `<u style="left:${(Math.min(1, exp) * 100).toFixed(1)}%"></u>` : ''}</span>`;
  const av = (s) => (P.av ? P.av(s.name, s.photo, 'sm') : '');
  // stacked SE avatars: first 3 overlapped, then a +N bubble; hover lists every name; click opens the team for that store
  const avStack = (ses, store, max = 3) => `<a class="sa-avs" href="#/team?view=all${store ? `&store=${store}` : ''}" title="${esc(ses.map((x) => x.name).join(', '))}" aria-label="${P.num(ses.length)} SEs: ${esc(ses.map((x) => x.name).join(', '))}">${ses.slice(0, max).map(av).join('')}${ses.length > max ? `<span class="more">+${ses.length - max}</span>` : ''}</a>`;

  /* ---------- attention summary ---------- */
  function attention(F) {
    // 25 Nov user: more than three → a carousel of three, with arrows (like From leadership in Nudges)
    const open = F.filter((f) => f.status !== 'ack' && !/^op-/.test(f.id)); const per = 3; /* 25 Nov user: only what is going wrong; opportunities live in Month outlook */ const pages = Math.max(1, Math.ceil(open.length / per)); S.attP = Math.min(Math.max(0, S.attP || 0), pages - 1); const top = open.slice(S.attP * per, S.attP * per + per); const kl = (f) => (TGK[f.kpi] ? TGK[f.kpi].l : '');
    const act = (f) => (f.loc ? `<button type="button" class="btn xs" data-act="saLoc" data-v="${f.loc}">Diagnose</button>` : f.toOp ? `<button type="button" class="btn xs" data-act="saOpGo" data-v="${f.op}">Explore opportunity</button>` : f.href ? `<a class="btn xs" href="${f.href}">${esc(f.act.replace('Open in ', ''))}</a>` : `<button type="button" class="btn xs" data-act="saGo" data-v="${f.go || 'sa-tr'}" ${TGK[f.kpi] && !f.go ? `data-k="${f.kpi}"` : ''}>Investigate</button>`);
    // 25 Nov user: cards, like From leadership in Nudges, not a table
    void kl; const cardsH = top.map((f) => `<div class="sa-ac"><div class="sa-ac-m">${f.kind ? `<em class="sa-ac-t">${esc(f.kind)}</em>` : ''}<b>${f.title}</b><span class="sa-ac-i">${f.impact}</span></div><div class="sa-ac-f">${act(f)}</div></div>`).join(''); // 25 Nov user: CTA on the right; the tag replaces the repeated KPI label
    const nav = pages > 1 ? `<span class="sa-cn"><span class="sa-cnl">${S.attP * per + 1} to ${Math.min(open.length, S.attP * per + per)} of ${open.length}</span><button type="button" class="sa-cnb" data-act="saAttP" data-v="-1" ${S.attP === 0 ? 'disabled' : ''} aria-label="Previous">${ic('left', 14)}</button><button type="button" class="sa-cnb" data-act="saAttP" data-v="1" ${S.attP >= pages - 1 ? 'disabled' : ''} aria-label="Next">${ic('right', 14)}</button></span>` : '';
    return card('sa-att', `Needs your attention<span class="c5-nacount">${P.num(open.length)}</span>`, '', nav,
      top.length ? `<div class="sa-acg">${cardsH}</div>` : '<div class="c5-empty">Nothing needs you right now. All tracked targets are on pace.</div>', 'c5-na');
  }

  /* ---------- 01 · business performance & diagnosis ---------- */
  // KPI cards: informational, with the same AI insight as KPI cards elsewhere (clicking opens the insight; no filtering or navigation)
  function tgOfK(ses, k, R) { if (k === 'buyers') { const tm = P.sum(ses, (s) => (P.buyT ? P.buyT(s) : 0)); const left = Math.max(1, D.monthDays - Math.floor(D.elapsedDays)); return R.cur === 'mtd' ? tm : R.cur === 'today' ? Math.max(0, tm - (P.tot(ses, 'buyers', 'mtd') - P.tot(ses, 'buyers', 'today'))) / left : tm * ((D.periodDays && D.periodDays[R.cur]) || D.elapsedDays) / D.monthDays; } return P.kpiTgt ? P.kpiTgt(ses, k, R.cur) : 0; }
  const GK = [['gmv', 'GMV'], ['partnr', 'Partnr GMV'], ['orders', 'Orders'], ['buyers', 'Unique customers'], ['newc', 'New customers'], ['react', 'Reactivated']];
  // 25 Nov user: the territory table carries every KPI · value, target by today, red when behind pace
  function kpiSet(xs, R) { const es = P.expShare ? P.expShare(R.cur) : 1; const o = {}; let behind = 0; GK.forEach(([k]) => { const v = val(xs, k, R.cur); const tg = tgOfK(xs, k, R); const exp = tg * es; const r = exp ? v / exp : 1; if (r < 0.9) behind++; o[k] = { v, tg, exp, r }; }); o.behind = behind; return o; }
  function snapshot(ses, R, OL, L) {
    // 25 Nov user: the four target KPIs, as on Overview (value / target, one line: % of target)
    const K = [['gmv', 'Retail GMV', 'rupee'], ['partnr', 'Partnr GMV', 'box'], ['orders', 'Orders', 'receipt'], ['buyers', 'Unique customers', 'users'], ['newc', 'New customers', 'plus'], ['react', 'Reactivated customers', 'refresh']]; // 25 Nov user: the six KPIs of Overview live here
    const tgOf = (k) => tgOfK(ses, k, R); const tgOf0 = (k) => { if (k === 'buyers') { const tm = P.sum(ses, (s) => (P.buyT ? P.buyT(s) : 0)); const left = Math.max(1, D.monthDays - Math.floor(D.elapsedDays)); return R.cur === 'mtd' ? tm : R.cur === 'today' ? Math.max(0, tm - (P.tot(ses, 'buyers', 'mtd') - P.tot(ses, 'buyers', 'today'))) / left : tm * ((D.periodDays && D.periodDays[R.cur]) || D.elapsedDays) / D.monthDays; } return P.kpiTgt ? (R.cur === 'mtd' ? P.kpiTgt(ses, k, 'mtd') : P.kpiTgt(ses, k, R.cur)) : 0; }; void tgOf0;
    return `<div class="c5-row sa-k6">${K.map(([k, l, i]) => { const v = val(ses, k, R.cur), c = val(ses, k, R.cmp); const o = OL[k]; const ch = P.chg(v, c);
      let why = '';
      if (k === 'gmv' || k === 'partnr' || k === 'orders') { const d = decomp(ses, k, R).rows.slice().sort((a, b) => Math.abs(b.e || 0) - Math.abs(a.e || 0))[0]; if (d && d.e) why = ` The biggest driver of the change is <b>${d.l.toLowerCase()}</b> (${d.a != null ? `${d.f(d.a)} → ${d.f(d.b)}` : ''}).`; }
      if (k === 'gmv' && L && L.length) { const w = L.slice().sort((a, b) => a.pv - b.pv)[0]; if (w && w.pv < 0) why += ` Furthest behind target: <b>${esc(w.name)}</b> (${fmtD('gmv', w.pv)}).`; }
      if (k === 'buyers') { const M = movement(ses, R); why = ` ${P.num(M.abs)} earlier buyers did not buy again; ${P.num(M.first)} first-time and ${P.num(M.back)} returned buyers came in.`; }
      const ai = `<b>${l}</b> ${esc(R.label.toLowerCase())}: <b>${fmtK(k, v)}</b>${c ? `, ${ch >= 0 ? 'up' : 'down'} ${P.pct(Math.abs(ch || 0))} ${esc(R.cmpL)} (${fmtK(k, c)})` : ''}.${why} Month to date ${fmtK(k, o.mtd)} of the ${fmtK(k, o.T)} target, projected to finish at <b>${pctP(o.pr)}</b>${o.uniq ? ' (unique customers, de-duplicated)' : ''}.`;
      const tg = tgOf(k); const r = tg ? v / tg : null;
      return P.kpiCard({ l, v: `${fmtK(k, v)}<span class="c5-pkc">/ ${fmtK(k, tg)}</span>`, icon: i, ai, aiMore: '#/targets', foot: [(r == null ? '' : `<span class="ov-kw ${r < (P.expShare ? P.expShare(R.cur) : 1) * 0.95 ? 'neg' : ''}" title="${P.pct(r)} of target">${r < (P.expShare ? P.expShare(R.cur) : 1) * 0.95 ? 'Behind pace' : 'On pace'}</span>`) + (' ' + P.dl(ch, R.cmpL + ': ' + fmtK(k, c)))] }).replace('cc5 c5-kpi s3', 'cc5 c5-kpi s3 sa-kpi'); }).join('')}</div>`;
  }
  function scorecard(ses, OL) {
    return card('sa-tg', 'Targets', 'Month to date', '', `<div class="sa-tw"><table class="c5-t sa-t sa-sc"><thead><tr><th>Target</th><th class="num">Actual</th><th class="num">Target</th><th>Achieved</th><th>On track?</th></tr></thead><tbody>
      ${TG.map((x) => { const o = OL[x.k]; const r = o.mtd / Math.max(1, o.T); const er = o.exp / Math.max(1, o.T); const pv = o.mtd - o.exp;
        return `<tr><td><b>${x.l}</b>${x.note ? `<span class="c5-muted">${x.note}</span>` : ''}</td><td class="num">${fmtK(x.k, o.mtd)}</td><td class="num">${fmtK(x.k, o.T)}</td><td><span class="sa-ach"><b class="num ${r < er * 0.95 ? 'neg' : ''}">${P.pct(r)}</b>${pbar(r, er)}</span></td><td>${otCell(pv, o.mtd / Math.max(1, o.exp) - 1, x.k)}</td></tr>`; }).join('')}</tbody></table></div>
      <div class="sa-legend"><span><i class="a"></i>Actual</span><span><u></u>Where sales should be by today</span></div>`);
  }
  function trajectory(ses, R) {
    const k = TGK[S.tkT] ? S.tkT : 'gmv'; const x = TGK[k]; const o = outlook(ses, k); const md = D.monthDays, dom = Math.max(1, Math.floor(D.elapsedDays)); const sh = D.dailyTrend.map((y) => y.v);
    const W = 640, H = 230, L = 58, Rr = 14, Tp = 14, Bt = 26; let act, prev, fc;
    if (x.uniq) { const g = (i, n, tot) => tot * Math.pow(i / n, 0.72); act = Array.from({ length: dom }, (_, i) => g(i + 1, dom, o.mtd)); prev = Array.from({ length: md }, (_, i) => (i < dom ? g(i + 1, dom, o.pmtd) : o.pmtd + (o.lm - o.pmtd) * Math.pow((i + 1 - dom) / Math.max(1, md - dom), 0.8))); fc = Array.from({ length: md - dom + 1 }, (_, j) => o.mtd + (o.proj - o.mtd) * Math.pow(j / Math.max(1, md - dom), 0.8)); }
    else { const w = (n, off) => Array.from({ length: n }, (_, i) => sh[(i + off) % sh.length]); const cum = (ws, tot) => { const s = ws.reduce((a, b) => a + b, 0) || 1; let t = 0; return ws.map((v) => (t += (v / s) * tot)); }; act = cum(w(dom, 30 - dom), o.mtd); const pa = cum(w(dom, 3), o.pmtd), pb = cum(w(md - dom, 3 + dom), Math.max(0, o.lm - o.pmtd)).map((v) => v + o.pmtd); prev = pa.concat(pb); fc = Array.from({ length: md - dom + 1 }, (_, j) => o.mtd + (o.proj - o.mtd) * j / Math.max(1, md - dom)); }
    const ymax = Math.max(o.T, o.proj, S.prevLine ? o.lm : 0, o.mtd) * 1.1; const X = (d) => L + ((d - 1) / Math.max(1, md - 1)) * (W - L - Rr); const Y = (v) => Tp + (1 - v / ymax) * (H - Tp - Bt);
    const path = (arr, from = 1) => arr.map((v, i) => `${i ? 'L' : 'M'}${X(i + from).toFixed(1)},${Y(v).toFixed(1)}`).join('');
    const grid = [0.25, 0.5, 0.75, 1].map((f) => `<line x1="${L}" x2="${W - Rr}" y1="${Y(ymax * f / 1.1).toFixed(1)}" y2="${Y(ymax * f / 1.1).toFixed(1)}" class="g"/><text x="${L - 8}" y="${(Y(ymax * f / 1.1) + 4).toFixed(1)}" class="yl">${fmtK(k, ymax * f / 1.1)}</text>`).join('');
    const xl = P.uniq([1, 5, 10, 15, 20, md]).filter((d) => d <= md).map((d) => `<text x="${X(d).toFixed(1)}" y="${H - 8}" class="xl">${d}</text>`).join('');
    const expAt = (d) => o.T * d / md;
    const hov = act.map((v, i) => { const day = i ? v - act[i - 1] : v; const e = expAt(i + 1); return `<rect x="${(X(i + 1) - (W - L - Rr) / (md - 1) / 2).toFixed(1)}" y="${Tp}" width="${((W - L - Rr) / (md - 1)).toFixed(1)}" height="${H - Tp - Bt}" class="hv"><title>Working day ${i + 1}\n${x.uniq ? 'New unique customers that day' : 'That day'}: ${fmtK(k, day)}\nCumulative actual: ${fmtK(k, v)}\nExpected cumulative target: ${fmtK(k, e)}\nVariance: ${fmtD(k, v - e)}</title></rect>`; }).join('');
    const svg = `<svg class="sa-ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(x.l)} cumulative against target trajectory">${grid}${xl}
      <line x1="${X(1)}" y1="${Y(expAt(1))}" x2="${X(md)}" y2="${Y(o.T)}" class="tg"/>${S.prevLine ? `<path d="${path(prev)}" class="pv"/>` : ''}
      <path d="${path(act)}" class="ac"/>${o.done ? '' : `<path d="${path(fc, dom)}" class="fc"/><circle cx="${X(md)}" cy="${Y(o.proj)}" r="3.5" class="fcd"/>`}<circle cx="${X(dom)}" cy="${Y(o.mtd)}" r="4.5" class="dot"/>${hov}</svg>`;
    const lg = `<div class="sa-lg"><span><i class="ac"></i>Actual</span><span><i class="tg"></i>Target trajectory</span>${o.done ? '' : '<span><i class="fc"></i>Forecast</span>'}${S.prevLine ? '<span><i class="pv"></i>Last month</span>' : ''}</div>`;
    const tog = `<label class="sa-tog"><input type="checkbox" ${S.prevLine ? 'checked' : ''} data-ch="saPrev"> Show last month</label>`;
    const need = o.need, rec = o.recent; const nr = rec / Math.max(1, need);
    const out = `<div class="sa-out ${o.gap < 0 ? 'neg' : 'pos'}"><div class="m"><span class="l">${o.done ? 'Month closed at' : 'Projected month-end'}</span><b class="num">${pctP(o.pr)}</b><span>of ${fmtK(k, o.T)} target · ${tag(o.done ? 'Actual' : 'Forecast', o.done ? 'obs' : 'est')}</span></div>
      <div class="m"><span class="l">${o.gap < 0 ? 'Projected shortfall' : 'Projected surplus'}</span><b class="num ${o.gap < 0 ? 'neg' : 'pos'}">${fmtK(k, Math.abs(o.gap))}</b><span>${fmtK(k, o.remain)} of target still to go</span></div>
      ${o.done ? '' : `<div class="m w"><span class="l">Daily pace ${o.uniq ? '(unique customers added)' : ''}</span><div class="sa-pace"><span class="r"><em>Needed</em><span class="bar"><i style="width:100%"></i></span><b class="num">${fmtK(k, need)}</b></span><span class="r"><em>${o.uniq ? 'Current pattern' : 'So far'}</em><span class="bar"><i class="${nr < 0.97 ? 'lo' : 'ok'}" style="width:${(Math.min(1.3, nr) / 1.3 * 100).toFixed(1)}%"></i></span><b class="num">${fmtK(k, rec)}</b></span></div><span>${nr >= 1 ? 'Recent pace is enough to hit target' : `${P.pct(1 - nr)} short of the daily pace needed`}</span></div>`}</div>`;
    return card('sa-tr', 'Target trajectory', '', `${tkDd('sa-tkT', k, 'saTkT')}${tog}`, `<div class="sa-trb"><div>${lg}${svg}</div>${out}</div>`);
  }
  function series(ses, k) {
    const x = TGK[k]; const o = outlook(ses, k); const md = D.monthDays, dom = Math.max(1, Math.floor(D.elapsedDays)); const sh = D.dailyTrend.map((y) => y.v); let act, fc;
    if (x.uniq) { act = Array.from({ length: dom }, (_, i) => o.mtd * Math.pow((i + 1) / dom, 0.72)); fc = Array.from({ length: md - dom + 1 }, (_, j) => o.mtd + (o.proj - o.mtd) * Math.pow(j / Math.max(1, md - dom), 0.8)); }
    else { const ws = Array.from({ length: dom }, (_, i) => sh[(i + 30 - dom) % sh.length]); const t0 = ws.reduce((a, b) => a + b, 0) || 1; let t = 0; act = ws.map((v) => (t += (v / t0) * o.mtd)); fc = Array.from({ length: md - dom + 1 }, (_, j) => o.mtd + (o.proj - o.mtd) * j / Math.max(1, md - dom)); }
    return { o, x, md, dom, act, fc };
  }
  function miniChart(ses, k, H, annot) {
    const { o, md, dom, act, fc } = series(ses, k); const W = 640, L = annot ? 12 : 52, Rr = annot ? 150 : 12, Tp = 12, Bt = 22;
    const ymax = Math.max(o.T, o.proj, o.mtd) * 1.08; const X = (d) => L + ((d - 1) / Math.max(1, md - 1)) * (W - L - Rr); const Y = (v) => Tp + (1 - v / ymax) * (H - Tp - Bt);
    const path = (arr, from = 1) => arr.map((v, i) => `${i ? 'L' : 'M'}${X(i + from).toFixed(1)},${Y(v).toFixed(1)}`).join('');
    const area = `${path(act)}L${X(dom).toFixed(1)},${Y(0).toFixed(1)}L${X(1).toFixed(1)},${Y(0).toFixed(1)}Z`;
    const yl = annot ? '' : [0.5, 1].map((f) => `<line x1="${L}" x2="${W - Rr}" y1="${Y(o.T * f).toFixed(1)}" y2="${Y(o.T * f).toFixed(1)}" class="g"/><text x="${L - 8}" y="${(Y(o.T * f) + 4).toFixed(1)}" class="yl">${fmtK(k, o.T * f)}</text>`).join('');
    const xl = [1, dom, md].map((d) => `<text x="${X(d).toFixed(1)}" y="${H - 6}" class="xl" style="text-anchor:${d === 1 ? 'start' : d === md ? 'end' : 'middle'}">${d === dom ? 'Today' : d === 1 ? 'Day 1' : `Day ${md}`}</text>`).join('');
    const ann = annot ? `<text x="${X(md) + 10}" y="${(Y(o.proj) + 4).toFixed(1)}" class="an f">Forecast ${fmtK(k, o.proj)} · ${pctP(o.pr)}</text><text x="${X(md) + 10}" y="${(Y(o.T) + (Math.abs(Y(o.T) - Y(o.proj)) < 14 ? 18 : 4)).toFixed(1)}" class="an t">Target ${fmtK(k, o.T)}</text><text x="${X(dom) - 8}" y="${(Y(o.mtd) - 12).toFixed(1)}" class="an a" text-anchor="end">${fmtK(k, o.mtd)} so far</text>` : '';
    return `<svg class="sa-ch sa-mc2" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(TGK[k].l)} against target">${yl}<line x1="${X(1)}" y1="${Y(o.T / md)}" x2="${X(md)}" y2="${Y(o.T)}" class="tg"/><path d="${area}" class="ar"/><path d="${path(act)}" class="ac"/><path d="${path(fc, dom)}" class="fc"/><circle cx="${X(dom)}" cy="${Y(o.mtd)}" r="4.5" class="dot"/><circle cx="${X(md)}" cy="${Y(o.proj)}" r="3.5" class="fcd"/>${xl}${ann}</svg>`;
  }
  function paceBar(o, k) { // one track = month target: actual (navy), forecast (dashed), marker = expected by now
    const sc = Math.max(o.T, o.proj) * 1.04; const w = (v) => `${Math.min(100, v / sc * 100).toFixed(2)}%`;
    return `<div class="sa-pace2"><div class="trk"><i class="fc" style="width:${w(o.proj)}"></i><i class="ac" style="width:${w(o.mtd)}"></i><u class="ex" style="left:${w(o.exp)}" title="Should be by today ${fmtK(k, o.exp)}"></u><u class="tg" style="left:${w(o.T)}" title="Month target ${fmtK(k, o.T)}"></u></div>
      <div class="lb"><span><i class="ac"></i>So far <b>${fmtK(k, o.mtd)}</b></span><span><i class="ex"></i>Should be by today <b>${fmtK(k, o.exp)}</b></span><span><i class="fc"></i>Forecast <b>${fmtK(k, o.proj)}</b></span><span><i class="tg"></i>Target <b>${fmtK(k, o.T)}</b></span></div></div>`;
  }
  const outStats = (o, k) => stats([{ l: o.done ? 'Month closed at' : 'Projected month-end', v: pctP(o.pr), c: o.gap < 0 ? 'neg' : '', s: `${o.gap < 0 ? 'short by' : 'ahead by'} ${fmtK(k, Math.abs(o.gap))} · ${tag('Forecast', 'est')}` }, { l: 'Needed per day', v: fmtK(k, o.need), s: `${fmtK(k, o.remain)} still to go` }, { l: o.uniq ? 'Current pattern' : 'Daily average so far', v: fmtK(k, o.recent), c: o.recent < o.need * 0.97 ? 'neg' : 'pos', s: o.recent >= o.need ? 'enough to hit target' : `${P.pct(1 - o.recent / Math.max(1, o.need))} short of what’s needed` }], 'three');
  function drvRows(ses, R, k) { const Dc = decomp(ses, k, R); const L = locRows(R); const unit = Dc.unit; const fe = (v) => (unit === 'gmv' ? fmtD('gmv', v) : `${v >= 0 ? '+' : '−'}${P.num(Math.abs(Math.round(v)))}`);
    const rows = Dc.rows.map((r) => { const m = GM[r.geo]; let most = ''; if (m) { const xs = L.slice().sort((a, b) => (r.e != null && r.e >= 0 ? m.v(b) - m.v(a) : m.v(a) - m.v(b))); most = xs[0] ? xs[0].name : ''; } return Object.assign({}, r, { ch: r.a != null ? P.chg(r.b, r.a) : null, most, fe: r.e == null ? '—' : fe(r.e) }); });
    const tot = Dc.tot; const fmtT = (v) => (unit === 'gmv' ? P.inr(v) : P.num(Math.round(v)));
    return { rows, tot, fmtT, head: `${fmtT(tot[0])} → <b>${fmtT(tot[1])}</b> ${chip(tot[1], tot[0], '')}`, mx: Math.max(1, ...rows.map((r) => Math.abs(r.e || 0))) }; }
  const MODEL = { gmv: 'Buyers × orders per buyer × order value', orders: 'Buyers × orders per buyer', partnr: 'Own-brand buyers × frequency × order value', buyers: 'Buyer movement', newc: 'Onboarded → first order', react: 'Inactive 90+ days → bought again' };

  // Target performance: one card, one target — outlook figures and trajectory on the left, what drove the change on the right
  /* ---------- Products & brands (Sales Drivers) · categories / SKUs by sales vs buyers, Partnr share ---------- */
  P.C.saPl = (v) => { S.pl = v; };
  let PRD_LAST = null;
  function productsCard(ses, R0) {
    const R = R0.short ? R7(R0) : R0; const X = recs(ses, R); const lvl = S.pl === 'sku' ? 'sku' : 'cat';
    const lineV = (l) => l.qty * l.price;
    const agg = (xs, F, Fb) => { const m = {}; let pG = 0, tG = 0; const raw = P.sum(xs, (o) => P.sum(o.lines || [], lineV)) || 1; const f = P.sum(xs, 'amount') * F / raw;
      xs.forEach((o) => (o.lines || []).forEach((l) => { const s = skOf(l); const k = lvl === 'sku' ? l.sku : s.cat; if (!k) return; const v = lineV(l) * f; tG += v; if (isP(l)) pG += v; const x = m[k] || (m[k] = { g: 0, b: new Set() }); x.g += v; x.b.add(o.mech); }));
      return { m, pG, tG, Fb }; };
    const A = agg(X.cur, X.Fg, X.Fb), B = agg(X.prv, X.Fgp, X.Fbp);
    let items = P.uniq(Object.keys(A.m).concat(Object.keys(B.m))).map((k) => { const a = A.m[k] || { g: 0, b: new Set() }, b = B.m[k] || { g: 0, b: new Set() }; const sk = D.skuById[k] || {};
      const it = { k, name: lvl === 'sku' ? sk.name || k : (D.categories.find((c) => c.id === k) || {}).name || k, g: a.g, gp: b.g, bu: a.b.size * X.Fb, bp: b.b.size * X.Fbp };
      it.sc = it.gp ? it.g / it.gp - 1 : 1; it.dc = it.bp ? it.bu / it.bp - 1 : 1; it.q = (it.sc >= 0 ? 'S' : 's') + (it.dc >= 0 ? 'D' : 'd'); return it; }).filter((x) => x.g > 0 || x.gp > 0);
    if (lvl === 'sku') items = items.sort((a, b) => b.g - a.g).slice(0, 30);
    const tg = Math.max(1, P.sum(items, 'g')); const sh = A.pG / Math.max(1, A.tG), shP = B.pG / Math.max(1, B.tG);
    const up = items.filter((x) => x.gp > 0).sort((a, b) => (b.g - b.gp) - (a.g - a.gp))[0], dn = items.filter((x) => x.gp > 0).sort((a, b) => (a.g - a.gp) - (b.g - b.gp))[0];
    const tSh = (P.kpiTgt(ses, 'partnr') || 0) / Math.max(1, P.kpiTgt(ses, 'gmv') || 0); const shC = tSh && sh < tSh * 0.97 ? 'neg' : '';
    const st = stats([{ l: 'Partnr brand share', v: `<span class="${shC}">${P.pct(sh)}</span><span class="c5-pkc">/ ${P.pct(tSh)} target</span>`, s: 'of sales' },
      { l: 'Biggest gain', v: up ? esc(up.name) : '—', s: up ? `<span class="sa-d up">${fmtD('gmv', up.g - up.gp)}</span> · ${pct1(up.sc)}` : '' }, { l: 'Biggest drop', v: dn && dn.g < dn.gp ? esc(dn.name) : '—', c: '', s: dn && dn.g < dn.gp ? `<span class="sa-d dn">${fmtD('gmv', dn.g - dn.gp)}</span> · ${pct1(dn.sc)}` : 'none falling' }], 'three sa-pst');
    const QD = { SD: ['Growing', 'More sales and more buyers', 'g'], Sd: ['Fewer buyers, bigger baskets', 'Sales up, buyers down', 'w'], sD: ['More buyers, smaller baskets', 'Buyers up, sales down', 'n'], sd: ['Losing ground', 'Sales and buyers both down', 'r'] };
    const cell = (k) => { const xs = items.filter((x) => x.q === k).sort((a, b) => b.g - a.g); const g = P.sum(xs, 'g');
      return `<div class="sa-qc ${QD[k][2]} sa-pq"><span class="t">${QD[k][0]}</span><span class="d">${QD[k][1]}</span>${xs.length ? `<b class="num">${P.inr(g)}</b><span>${P.pct(g / tg)} of sales · ${P.num(xs.length)} ${lvl === 'sku' ? 'SKUs' : xs.length === 1 ? 'category' : 'categories'}</span><span class="its">${xs.slice(0, 3).map((x) => `<em>${esc(x.name)}</em>`).join('')}${xs.length > 3 ? `<em class="m">+${xs.length - 3}</em>` : ''}</span>` : '<span class="sa-mu">Nothing here</span>'}</div>`; };
    const right = `${P.ddF ? P.ddF('sa-pl', 'Show', [['cat', 'Categories'], ['sku', 'Top SKUs']], lvl, 'saPl', { on: false }) : ''}<a class="cc-va" href="#/products2">Products &amp; Brands ${ARR}</a>`;
    // 25 Nov user: the four-box quadrant was cluttered and repeated Products & Brands · three figures and a link to the full page
    PRD_LAST = { dn: dn && dn.g < dn.gp ? dn : null };
    void cell; void right; return dcard('sa-prd', 'Products & brands', R.forced ? 'Last 7 days' : esc(R.label), VA('#/products2'), st);
  }

  /* ---------- driver panel: break the selected driver down by customer type or category ---------- */
  P.C.saDgD = (v) => { S.dgD = v; };
  function driverBreak(ses, R, k, sel) {
    const X = recs(ses, R); const dim = S.dgD === 'cat' ? 'cat' : 'type';
    let rows = [];
    if (dim === 'type') {
      if (sel.k === 'cust') { const T = (m, key) => P.tot(ses, m, key); rows = [['New', 'newc'], [`Reactivated (${DEF.inactiveDays}+ days)`, 'react']].map(([l, m]) => ({ l, a: T(m, R.cmp), b: T(m, R.cur) })); rows.push({ l: 'Repeat', a: Math.max(0, T('buyers', R.cmp) - T('newc', R.cmp) - T('react', R.cmp)), b: Math.max(0, T('buyers', R.cur) - T('newc', R.cur) - T('react', R.cur)) }); }
      else { const isNew = (id) => (D.mechById[id] || {}).life === 'new'; const calc = (pm, f, F) => { const xs = Object.entries(pm).filter(([id]) => f(id)).map(([, x]) => x); return sel.k === 'freq' ? P.sum(xs, 'n') / Math.max(1, xs.length) : P.sum(xs, 'g') * F / Math.max(1, P.sum(xs, 'n')); };
        rows = [['New customers', isNew], ['Existing customers', (id) => !isNew(id)]].map(([l, f]) => ({ l, a: calc(X.pmP, f, X.Fgp), b: calc(X.pmC, f, X.Fg) })); }
    } else {
      rows = D.categories.map((c) => { const has = (o) => (o.lines || []).some((l) => skOf(l).cat === c.id); const fc = X.cur.filter(has), fp = X.prv.filter(has); const lv = (o) => P.sum((o.lines || []).filter((l) => skOf(l).cat === c.id), (l) => l.qty * l.price);
        const m = (xs, F, Fb) => (sel.k === 'cust' ? P.uniq(xs.map((o) => o.mech)).length * Fb : sel.k === 'freq' ? xs.length / Math.max(1, P.uniq(xs.map((o) => o.mech)).length) : P.sum(xs, lv) * F / Math.max(1, xs.length));
        return { l: c.name, a: m(fp, X.Fgp, X.Fbp), b: m(fc, X.Fg, X.Fb) }; }).filter((x) => x.a || x.b);
    }
    rows.forEach((x) => { x.c = P.chg(x.b, x.a); }); rows.sort((a, b) => (a.c || 0) - (b.c || 0));
    const f = sel.f; return `<div class="sa-gl sa-dbk"><div class="r hd"><span>${dim === 'cat' ? 'Category' : 'Customer type'}</span><span class="num">Before</span><span class="num">Now</span><span class="num">Change</span></div>${rows.map((x) => `<div class="r"><b>${esc(x.l)}</b><span class="num">${f(x.a)}</span><span class="num">${f(x.b)}</span><span class="num">${chip(x.b, x.a, '') || '—'}</span></div>`).join('')}</div>`;
  }

  // driver detail opens as a centred pop-up (app modal): where the change sits, by location / customer type / category
  P.modals.saDrv = () => {
    const ses = P.ses(); const R = per(); const k = TGK[S.tkT] ? S.tkT : 'gmv'; const Dc = decomp(ses, k, R); const sel = Dc.rows.find((r) => r.k === S.drv);
    if (!sel) return { title: 'Driver', body: P.empty('Nothing selected', '') }; const L = locRows(R); const m = GM[sel.geo];
    const canBreak = ['cust', 'freq', 'aov'].includes(sel.k) && ['gmv', 'orders'].includes(k); const dim = canBreak && ['type', 'cat'].includes(S.dgD) ? S.dgD : 'loc';
    const sw = canBreak && P.ddF ? P.ddF('sa-dgd', 'By', [['loc', 'Location'], ['type', 'Customer type'], ['cat', 'Category']], dim, 'saDgD', { on: false, left: 1 }) : '';
    let body;
    if (dim === 'loc' && m) { const xs = L.slice().sort((a, b) => m.v(a) - m.v(b)); const neg = xs.filter((x) => m.v(x) < 0), pos = xs.filter((x) => m.v(x) > 0).reverse();
      const li = (arr) => arr.slice(0, 5).map((x) => `<div class="r"><button type="button" class="sa-nl" data-act="saLoc" data-v="${x.id}">${esc(x.name)}</button><span class="num">${m.f(x)}</span></div>`).join('') || '<span class="sa-mu">None</span>';
      body = `<div class="sa-dgc2"><div><span class="l">Pulling down</span>${li(neg)}</div><div><span class="l">Pushing up</span>${li(pos)}</div></div>`; }
    else body = driverBreak(ses, R, k, sel);
    const ch = sel.a != null ? P.chg(sel.b, sel.a) : null;
    return { title: esc(sel.l), sub: `${esc(TGK[k].l)} · ${sel.a != null ? `${sel.f(sel.a)} → ${sel.f(sel.b)}` : ''}${ch != null ? ` (${pct1(ch)})` : ''} ${esc(R.cmpL)}${sel.e != null ? ` · ${fmtD(Dc.unit === 'gmv' ? 'gmv' : 'orders', sel.e)} contribution` : ''}`,
      body: `<div class="sa sa-dm">${sw ? `<div class="sa-dgh">${sw}</div>` : ''}${body}<div class="sa-dga sa-dmf"><button type="button" class="btn sm" data-act="saGeo" data-v="${sel.geo}" data-l="${esc(TGK[k].l + ' · ' + sel.l)}">Compare all locations ${ARR}</button>${DRV_TO[sel.k] ? `<button type="button" class="btn sm" data-act="saGo" data-v="${DRV_TO[sel.k][0]}">${DRV_TO[sel.k][1](sel)} ${ARR}</button>` : ''}</div></div>` };
  };
  function trajDrv(ses, R) {
    const k = TGK[S.tkT] ? S.tkT : 'gmv'; const o = outlook(ses, k); const Dr = drvRows(ses, R, k);
    const list = `<div class="sa-dl">${Dr.rows.map((r) => `<div class="sa-sel ${P.S.modal && P.S.modal.n === 'saDrv' && S.drv === r.k ? 'on' : ''}" data-act="saDrv" data-v="${r.k}" title="See where this changed"><div class="t"><b>${r.l}</b><span class="c5-muted">${r.a != null ? `${r.f(r.a)} → ${r.f(r.b)}` : r.f(r.b)}${r.ch == null ? '' : ` · <span class="sa-d ${r.ch >= 0 ? 'up' : 'dn'}">${pct1(r.ch)}</span>`}</span></div><div class="v"><b class="num ${r.e == null ? '' : r.e >= 0 ? 'pos' : 'neg'}">${r.fe}</b>${r.e == null ? '' : SB({ v: Math.abs(r.e) / Dr.mx })}<span class="c5-muted">${r.most ? `Most in ${esc(r.most)}` : ''}</span></div></div>`).join('')}</div>`;
    // 25 Nov user: three cards instead of one crowded one · month-end projection, the trend chart, what drove the change
    return `<div class="sa-r3 sa-tr3">${card('sa-tr', 'Projected month-end', '', tkDd('sa-tkT', k, 'saTkT'), outStats(o, k))}${card('sa-trc', 'Sales trend', '', '', `${miniChart(ses, k, 190)}<div class="sa-lg sa-lg-b"><span><i class="ac"></i>Actual</span><span><i class="tg"></i>Target trajectory</span>${o.done ? '' : '<span><i class="fc"></i>Forecast</span>'}</div>`)}</div>`
      + card('sa-dv2', 'What drove the change', '', '', `<div class="sa-dh"><span>${esc(R.cmpL.replace(/^vs /, 'Vs '))}: ${Dr.head}</span></div>${list}`);
  }

  // driver → the Sales drivers analysis that investigates it
  const DRV_TO = { cust: ['sa-s3', (r) => `Investigate buying customer ${r.e != null && r.e < 0 ? 'decline' : 'change'}`], abs: ['sa-s3', () => 'Investigate lost buyers'], ret: ['sa-s3', () => 'Investigate retained buyers'], first: ['sa-s3', () => 'Investigate first-time buyers'], ret2: ['sa-s3', () => 'Investigate returned buyers'], freq: ['sa-fq', () => 'Investigate purchase frequency'] };
  function drivers(ses, R) {
    const k = TGK[S.tkD] ? S.tkD : 'gmv'; const Dc = decomp(ses, k, R); const L = locRows(R); const unit = Dc.unit; const fmtE = (v) => (unit === 'gmv' ? fmtD('gmv', v) : `${v >= 0 ? '+' : '−'}${P.num(Math.abs(Math.round(v)))}`);
    const conc = (r) => { const m = GM[r.geo]; if (!m) return ''; const xs = L.slice().sort((a, b) => (r.e != null && r.e >= 0 ? m.v(b) - m.v(a) : m.v(a) - m.v(b))); return xs[0] ? `${esc(xs[0].name)}` : ''; };
    const mx = Math.max(1, ...Dc.rows.map((r) => Math.abs(r.e || 0)));
    const rows = Dc.rows.map((r) => { const sel = S.drv === r.k; const ch = r.a != null ? P.chg(r.b, r.a) : null;
      return `<tr class="sa-sel ${sel ? 'on' : ''}" data-act="saDrv" data-v="${r.k}"><td><b>${r.l}</b><span class="c5-muted">${r.a != null ? `${r.f(r.a)} → ${r.f(r.b)}` : r.f(r.b)}${ch == null ? '' : ` · <span class="sa-d ${ch >= 0 ? 'up' : 'dn'}">${pct1(ch)}</span>`}</span></td>
        <td>${r.e == null ? '<span class="sa-mu">—</span>' : `<span class="sa-cb"><span class="sa-hb"><i class="${r.e >= 0 ? 'up' : 'dn'}" style="width:${(Math.abs(r.e) / mx * 100).toFixed(1)}%"></i></span><b class="num ${r.e >= 0 ? 'pos' : 'neg'}">${fmtE(r.e)}</b></span>`}</td><td>${conc(r) || '<span class="sa-mu">—</span>'}</td></tr>`; }).join('');
    const sel = Dc.rows.find((r) => r.k === S.drv);
    let diag = '';
    if (sel) { const m = GM[sel.geo]; const xs = L.slice().sort((a, b) => m.v(a) - m.v(b)); const neg = xs.filter((x) => m.v(x) < 0), pos = xs.filter((x) => m.v(x) > 0).reverse();
      diag = `<div class="sa-dg"><b>${esc(sel.l)}: where the change sits</b><div class="sa-dgc"><div><span class="l">Pulling down</span>${neg.slice(0, 3).map((x) => `<button type="button" class="sa-nl" data-act="saLoc" data-v="${x.id}">${esc(x.name)}</button> ${m.f(x)}`).join('<br>') || '<span class="sa-mu">None</span>'}</div><div><span class="l">Pushing up</span>${pos.slice(0, 3).map((x) => `<button type="button" class="sa-nl" data-act="saLoc" data-v="${x.id}">${esc(x.name)}</button> ${m.f(x)}`).join('<br>') || '<span class="sa-mu">None</span>'}</div></div><span class="sa-dga"><button type="button" class="btn xs" data-act="saGeo" data-v="${sel.geo}" data-l="${esc(TGK[k].l + ' · ' + sel.l)}">Compare all locations ${ARR}</button>${DRV_TO[sel.k] ? `<button type="button" class="btn xs" data-act="saGo" data-v="${DRV_TO[sel.k][0]}">${DRV_TO[sel.k][1](sel)} ${ARR}</button>` : ''}</span></div>`; }
    const tot = Dc.tot; const head = unit === 'gmv' || unit === 'orders' ? `${TGK[k].l} ${R.cmpL}: ${unit === 'gmv' ? P.inr(tot[0]) : P.num(Math.round(tot[0]))} → <b>${unit === 'gmv' ? P.inr(tot[1]) : P.num(Math.round(tot[1]))}</b> ${chip(tot[1], tot[0], '')}` : k === 'buyers' ? `Buying customers ${R.cmpL}: ${P.num(tot[0])} → <b>${P.num(tot[1])}</b> ${chip(tot[1], tot[0], '')}` : `${TGK[k].l} ${R.cmpL}: ${P.num(Math.round(tot[0]))} → <b>${P.num(Math.round(tot[1]))}</b> ${chip(tot[1], tot[0], '')}`;
    const model = { gmv: 'GMV = buying customers × orders per buyer × order value', orders: 'Orders = buying customers × orders per buyer', partnr: 'Partnr GMV = own-brand buyers × own-brand orders per buyer × own-brand order value (order records)', buyers: 'Buyer movement between the two periods (reconciles to both totals)', newc: `Acquisition: onboarded (last ${DEF.newOnboardDays} days) → first order`, react: `Reactivation: inactive ${DEF.inactiveDays}+ days → bought again` }[k];
    return card('sa-dv', 'What drove the change', '', tkDd('sa-tkD', k, 'saTkD'), `<div class="sa-dh"><span>${head}</span></div>
      <div class="sa-tw"><table class="c5-t sa-t sa-dt"><thead><tr><th>Driver</th><th>Contribution to change</th><th>Most in</th></tr></thead><tbody>${rows}</tbody></table></div>
      ${diag}`);
  }
  // 25 Nov user: one AI section, "Month outlook" · the read on the left (where the month ends, the daily need, the main drag, the two levers),
  // one clear chart on the right: cumulative actual to today, a dotted line at the current pace to month-end, the target as a dashed line
  function outlookChart(ses, k) {
    const { o, md, dom, act } = series(ses, k); const W = 720, H = 340, Lm = 64, Rm = 24, Tp = 24, Bt = 28;
    const top = Math.max(o.T, o.proj, o.mtd) * 1.08; const raw = top / 4; const mag = Math.pow(10, Math.floor(Math.log10(Math.max(1, raw)))); const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((v) => v >= raw) || raw; const ymax = step * Math.ceil(top / step);
    const X = (d) => Lm + ((d - 1) / Math.max(1, md - 1)) * (W - Lm - Rm); const Y = (v) => Tp + (1 - v / ymax) * (H - Tp - Bt);
    const ticks = []; for (let v = 0; v <= ymax + 1e-6; v += step) ticks.push(v);
    const grid = ticks.map((v) => `<line x1="${Lm}" x2="${W - Rm}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="g"/><text x="${Lm - 10}" y="${(Y(v) + 4).toFixed(1)}" class="yl">${fmtK(k, v)}</text>`).join('');
    const dateOf = (d) => Math.round(1 + (d - 1) * (29 / Math.max(1, md - 1))); const mon = (() => { try { return new Date(D.now).toLocaleString('en-GB', { month: 'short' }); } catch (e) { return ''; } })();
    const xs = [1, Math.round(md * 0.27), Math.round(md * 0.52), Math.round(md * 0.77), md]; const xl = xs.map((d, i) => `<text x="${X(d).toFixed(1)}" y="${H - 8}" class="xl" style="text-anchor:${i === 0 ? 'start' : i === xs.length - 1 ? 'end' : 'middle'}">${dateOf(d)} ${mon}</text>`).join('');
    const path = act.map((v, i) => `${i ? 'L' : 'M'}${X(i + 1).toFixed(1)},${Y(v).toFixed(1)}`).join('');
    const area = `${path}L${X(dom).toFixed(1)},${Y(0).toFixed(1)}L${X(1).toFixed(1)},${Y(0).toFixed(1)}Z`;
    // 3 Dec user: the labels (Today, At this pace, Target) show on hover only
    const tipg = (x, y, txt, shape) => { const w = txt.length * 6.6 + 18; const lx = Math.max(Lm, Math.min(W - 6 - w, x - w / 2)); const ly = Math.max(6, y - 40);
      return `<g class="otg">${shape || ''}<circle class="hit" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="16"/><g class="otl"><rect x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" width="${w.toFixed(1)}" height="24" rx="6"/><text x="${(lx + w / 2).toFixed(1)}" y="${(ly + 16).toFixed(1)}" text-anchor="middle">${esc(txt)}</text></g></g>`; };
    const pace = o.done ? '' : `<line x1="${X(dom).toFixed(1)}" y1="${Y(o.mtd).toFixed(1)}" x2="${X(md).toFixed(1)}" y2="${Y(o.proj).toFixed(1)}" class="fc"/>` + tipg(X(md), Y(o.proj), `At this pace ${fmtK(k, o.proj)}`, `<circle cx="${X(md).toFixed(1)}" cy="${Y(o.proj).toFixed(1)}" r="4" class="fcd"/>`);
    const tline = `<line x1="${Lm}" x2="${W - Rm}" y1="${Y(o.T).toFixed(1)}" y2="${Y(o.T).toFixed(1)}" class="tg"/>` + tipg(W - Rm - 60, Y(o.T), `Target ${fmtK(k, o.T)}`, `<line class="hit" x1="${Lm}" x2="${W - Rm}" y1="${Y(o.T).toFixed(1)}" y2="${Y(o.T).toFixed(1)}" stroke-width="16"/>`);
    const today = tipg(X(dom), Y(o.mtd), `Today ${fmtK(k, o.mtd)}`, `<circle cx="${X(dom).toFixed(1)}" cy="${Y(o.mtd).toFixed(1)}" r="4.5" class="td"/>`);
    return `<svg class="sa-oc" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(TGK[k].l)} this month against target">${grid}${tline}<path d="${area}" class="ar"/><path d="${path}" class="ac"/>${pace}${today}${xl}</svg>
      <div class="sa-ocl"><span><i class="ac"></i>Actual so far</span>${o.done ? '' : '<span><i class="fc"></i>At the current pace</span>'}<span><i class="tg"></i>Target</span></div>`;
  }
  function monthOutlook(ses, R) {
    const k = TGK[S.tkT] ? S.tkT : 'gmv'; const o = outlook(ses, k); const Dr = drvRows(ses, R, k); const l7 = val(ses, k, 'l7') / 7;
    const state = o.done ? `Closed at <b>${fmtK(k, o.proj)}</b>, ${pctP(o.pr)} of target.` : `On pace for <b>${fmtK(k, o.proj)}</b>, ${pctP(o.pr)} of target.`;
    const need = o.done || o.uniq ? '' : `Needs <b>${fmtK(k, o.need)}</b> a day; the month so far averaged <b>${fmtK(k, o.recent)}</b>.`;
    const neg = Dr.rows.filter((r) => r.e != null && r.e < 0).sort((a, b) => a.e - b.e); const posR = Dr.rows.filter((r) => r.e != null && r.e > 0).sort((a, b) => b.e - a.e);
    const dr = (r) => `${r.l.toLowerCase()} ${r.ch != null ? (r.ch >= 0 ? 'up ' : 'down ') + P.pct(Math.abs(r.ch)) : ''} (${r.fe}${r.most ? `, mostly ${esc(r.most)}` : ''})`;
    const n2 = neg[1] && neg[1].ch != null && Math.abs(neg[1].ch) >= 0.005 ? neg[1] : null;
    const cap1 = (t) => t.charAt(0).toUpperCase() + t.slice(1); const drag = neg[0] ? `${cap1(dr(neg[0]))}${n2 ? `; ${n2.l.toLowerCase()} down ${P.pct(Math.abs(n2.ch))}` : ''}, which is what holds the month back.` : posR[0] ? `${cap1(dr(posR[0]))}, which is lifting the month.` : '';
    const ops = (OPP_LAST ? OPP_LAST.list : []).slice().sort((a, b) => b.rec - a.rec).slice(0, 2);
    const lev = ops.length ? `<div class="mo3-rec mo3-ai"><span class="mo3-h"><span class="mo3-sp">${ic('sparkle', 15)}</span>Where to recover</span><p class="mo3-q">The two biggest groups to win back this month.</p>${ops.map((x) => `<div class="mo3-rl"><div class="mo3-n"><b>${esc(x.l)}</b><span>${P.num(x.n)} customers${x.top[0] ? ` · most in ${esc(storeName(x.top[0].id))}` : ''}</span></div><b class="num mo3-v">${P.inr(x.rec)}</b><a class="btn xs" href="${x.href}">View</a></div>`).join('')}</div>` : '';
    // 25 Nov user: plain white card, readable · two figures, the main drag, where to recover (CTAs right), the chart
    void state; void need;
    const tl = (l, v, m, tone, icon) => `<div class="mo3-t ${tone === 'neg' ? 't-crit' : tone === 'pos' ? 't-pos' : ''}"><span class="l">${l}</span><span class="ch">${ic(icon || 'target', 15)}</span><b class="num">${v}</b><span class="m ${tone || ''}">${m}</span></div>`; // 2 Dec user: Month outlook redesigned · stat tiles row, drag line, chart + recover list
    const figs = `<div class="mo3-tiles">${tl('Month-end at this pace', fmtK(k, o.proj), `Of target · ${pctP(o.pr)}`, o.pr < 1 ? 'neg' : 'pos', 'activity')}${o.done || o.uniq ? '' : tl('Needed a day', fmtK(k, o.need), `So far · ${fmtK(k, o.recent)} a day`, '', 'clock')/* 7 Dec audit: both per working day; the old 'last 7 days' figure counted a Sunday and today's part-day, so it read as behind while the projection said ahead */}${tl('Month target', fmtK(k, o.T), o.done ? 'Month closed' : 'Total for the month', '', 'flag')}</div>`;
    return card('sa-mo', 'Month outlook', '', tkDd('sa-tkT', k, 'saTkT'),
      `<div class="mo3">${figs}${drag ? `<div class="ds-ai ai-sum mo3-ds">${ic('sparkle', 14)}<span>${drag}</span></div>` : ''}<div class="mo3-body"><div class="mo3-chart">${outlookChart(ses, k)}</div>${lev}</div></div>`, 'sa-mo');
  }
  function recommendations(F, ses) {
    const k = TGK[S.tkR] ? S.tkR : 'gmv'; const o = outlook(ses, k); const state = o.done ? (o.pr >= 1 ? 'above' : 'below') : o.pr < 0.97 ? 'below' : o.pr <= 1.03 ? 'on' : 'above';
    const rel = F.filter((f) => f.op && (f.kpis || []).includes(k)).concat(F.filter((f) => f.op && !(f.kpis || []).includes(k))).slice(0, 3);
    const head = state === 'below' ? `${TGK[k].l} is projected <b>${fmtK(k, Math.abs(o.gap))} short</b> of target` : state === 'on' ? `${TGK[k].l} is on pace: protect it` : `${TGK[k].l} is projected <b>${P.pct(o.pr - 1)} above</b> target: room to grow`;
    const ops = rel.map((f) => OPP_LAST && OPP_LAST.list.find((x) => x.k === f.op)).filter(Boolean);
    const detail = ops.length ? `${state === 'below' ? 'Best recovery levers' : 'Best growth levers'}: ${ops.slice(0, 2).map((x) => esc(x.l.toLowerCase())).join(' and ')}.` : 'No open opportunities in this selection.';
    // 25 Nov user: one AI card · the verdict, then one short row per lever with its action (no boxes inside the AI card)
    const rowsH = rel.map((f) => { const op = OPP_LAST && OPP_LAST.list.find((x) => x.k === f.op); if (!op) return ''; return `<div class="sa-rl"><span><b>${esc(op.l)}</b> · ${P.num(op.n)} customers${op.top[0] ? ` · most in ${esc(storeName(op.top[0].id))}` : ''}</span><b class="num">${P.inr(op.rec)}</b><button type="button" class="btn xs" data-act="saOpGo" data-v="${op.k}">View</button></div>`; }).join('');
    return card('sa-rc', `<span class="sa-aih">${ic('sparkle', 15)}</span>Recommended actions`, '', tkDd('sa-tkR', k, 'saTkR'), `<p class="sa-aiq">${head}.</p>${rowsH ? `<div class="sa-rls">${rowsH}</div>` : ''}`, 'sa-aic'); void detail;
  }

  /* ---------- 02 · geographic sales performance ---------- */
  // 25 Nov user: sales across cities, dark stores or SEs in one table · one value per cell (detail on hover), page changer, face stacks kept, one AI line
  function geoRows(R, L, dim) {
    const mk = (base, xs) => Object.assign(base, { ses: xs, K: kpiSet(xs, R) });
    if (dim === 'store') return L.map((x) => mk(Object.assign({}, x, { sub: cityName(x.city) === x.name ? '' : cityName(x.city), kind: 'store' }), x.ses));
    if (dim === 'city') return Object.entries(P.groupBy(L, (x) => x.city)).map(([id, xs]) => { const v = P.sum(xs, 'v'), expNow = P.sum(xs, 'expNow');
      return mk({ id, name: cityName(id), sub: `${xs.length} dark store${xs.length === 1 ? '' : 's'}`, kind: 'city', v, expNow, pv: v - expNow, pvp: v / Math.max(1, expNow) - 1 }, [].concat(...xs.map((x) => x.ses))); });
    return P.ses().map((s0) => { const xs = [s0]; const v = P.tot(xs, 'gmv', R.cur); const tgt = monthT(xs, 'gmv') * (R.cur === 'mtd' ? 1 : R.days / D.monthDays); const expNow = tgt * R.exp;
      return mk({ id: s0.id, name: s0.name, sub: storeName(s0.store), kind: 'se', se: s0, v, expNow, pv: v - expNow, pvp: v / Math.max(1, expNow) - 1 }, xs); });
  }
  function geography(R, L) {
    const dim = ['city', 'store', 'se'].includes(S.gdim) ? S.gdim : 'store'; const rows = geoRows(R, L, dim);
    const noun = { city: ['city', 'cities'], store: ['dark store', 'dark stores'], se: ['SE', 'SEs'] }[dim];
    const behind = rows.filter((x) => x.K.behind > 0); const gap = P.sum(rows.filter((x) => x.pv < 0), 'pv'); const worst = rows.slice().sort((a, b) => a.pv - b.pv)[0];
    const ai = worst && worst.pv < 0 ? `<div class="ds-ai sa-gai">${ic('sparkle', 14)}<span><b>${esc(worst.name)}</b> is ${P.pct(worst.pv / Math.min(-1, gap))} of the GMV gap to target; ${P.num(behind.length)} of ${P.num(rows.length)} ${noun[1]} are behind on at least one KPI.</span></div>` : `<div class="ds-ai sa-gai">${ic('sparkle', 14)}<span>Every ${noun[0]} is on pace.</span></div>`;
    const fv = (k, v) => (k === 'gmv' || k === 'partnr' ? P.inr(v) : P.num(Math.round(v)));
    const kc = ([k, l]) => ({ k: 'k_' + k, l, num: 1, v: (x) => x.K[k].r, r: (x) => { const q = x.K[k]; return `<span class="num ${q.r < 0.9 ? 'sa-gbad' : ''}" title="${esc(`${P.pct(q.r)} of where it should be by today · target ${fv(k, q.tg)}`)}">${fv(k, q.v)}</span>`; } });
    const cols = [
      { k: 'name', l: { city: 'City', store: 'Dark store', se: 'SE' }[dim], lock: 1, v: (x) => x.name, r: (x) => `<div class="sa-gn">${x.kind === 'se' ? av(x.se) : ''}<span><b>${esc(x.name)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</span></div>` },
    ].concat(GK.map(kc), [
      { k: 'st', l: 'Status', v: (x) => -x.K.behind * 10 + Math.max(-9, x.pvp), r: (x) => { const n = x.K.behind; const names = GK.filter(([k]) => x.K[k].r < 0.9).map(([, l]) => l); return n ? `<span class="tmx-pri ${n >= 3 ? 'crit' : 'high'}" title="${esc('Behind on ' + names.join(', '))}">Behind on ${n}</span>` : '<span class="tmx-pri ok">On track</span>'; } },
    ], dim === 'se' ? [] : [{ k: 'ses', l: 'SEs', nosort: 1, r: (x) => avStack(x.ses, x.kind === 'store' ? x.id : null) }]);
    const go = (x) => (x.kind === 'se' ? P.L.se(x.id) : null);
    const tbl = P.table({ id: 'sa-geo-' + dim, title: '', rows, cols, noCols: true, export: false, pageSize: 10, sort: { k: 'st', d: 1 }, rowGo: go, rowAct: dim === 'store' ? { act: 'saLoc', args: (x) => ({ v: x.id }) } : null, search: (x) => x.name + ' ' + (x.sub || ''), ph: `Search ${noun[0]}` });
    const sw = seg('gdim', [['city', 'City'], ['store', 'Dark store'], ['se', 'SE']], dim);
    const gq = `<label class="tsearch sa-gq">${ic('search', 15)}<span class="sr">Search</span><input data-in="tq" data-t="sa-geo-${dim}" value="${esc((P.S.t['sa-geo-' + dim] || {}).q || '')}" placeholder="Search ${noun[0]}"></label>`;
    return card('sa-s2', 'Sales by territory', '', `${gq}${sw}`, `${ai}<div class="sa-gt">${tbl}</div>`);
  }
  P.A.saEm = (d) => { S.geo = null; S.gsort = d.v; S.gdir = 1; };
  const MAPM = [['perf', 'On track?'], ['buy', 'Buyer movement'], ['pen', 'Penetration']];
  const mapCol = (x, avg) => (S.mapM === 'buy' ? (x.db >= 0 ? '#16a34a' : '#dc2626') : S.mapM === 'pen' ? (x.pen >= avg ? '#163a7f' : '#8fb0e8') : (x.pvp >= 0 ? '#16a34a' : x.pvp >= -0.1 ? '#e2a400' : '#dc2626'));
  const MAPLG = { perf: [['#16a34a', 'On track'], ['#e2a400', 'Slightly behind (up to 10%)'], ['#dc2626', 'Behind (over 10%)']], buy: [['#16a34a', 'More buyers'], ['#dc2626', 'Fewer buyers']], pen: [['#163a7f', 'At or above average penetration'], ['#8fb0e8', 'Below average']] };
  P.A.saMap = (d) => { S.mapSel = d.v || null; S.mapFocus = d.v || null; };
  let R_LAST = { cmpL: '' };
  function mapPanel(L) {
    const x = L.find((y) => y.id === S.mapSel); const avg = P.sum(L, 'b1') / Math.max(1, P.sum(L, 'base'));
    const met = { perf: [(y) => y.pvp, (y) => `<span class="sa-d ${y.pvp >= -0.005 ? 'up' : 'dn'}">${otS(y.pvp)[0]}</span><small>${otGap(y.pv, 'gmv') || 'on target pace'}</small>`], buy: [(y) => y.db, (y) => `<span class="sa-d ${y.db >= 0 ? 'up' : 'dn'}">${y.db >= 0 ? '+' : '−'}${P.num(Math.abs(Math.round(y.db)))}</span><small>buyers</small>`], pen: [(y) => y.pen, (y) => `<b class="num">${P.pct(y.pen)}</b><small>penetration</small>`] }[S.mapM] || [(y) => y.pvp, (y) => pct1(y.pvp)];
    const list = `<div class="sa-tl"><div class="sa-tlh"><span>${P.num(L.length)} territories</span><span class="sa-mlg">${MAPLG[S.mapM].map(([c, l]) => `<span><i style="background:${c}"></i>${l}</span>`).join('')}</span></div><div class="sa-tlb">${L.slice().sort((a, b) => met[0](a) - met[0](b)).map((y) => `<button type="button" class="sa-tli" data-act="saMap" data-v="${y.id}"><i style="background:${mapCol(y, avg)}"></i><span><b>${esc(y.name)}</b><em>${esc(cityName(y.city))} · ${esc(P.firstNames ? P.firstNames(y.ses) : y.ses.map((s) => s.name.split(' ')[0]).join(', '))}</em></span><span class="m">${met[1](y)}</span></button>`).join('')}</div></div>`;
    const side = x ? `<div class="sa-mc"><div class="hd"><div><b>${esc(x.name)}</b><span>${esc(cityName(x.city))}</span></div><button type="button" class="cc-va" data-act="saMap" data-v="">All territories</button></div>
      <div class="kv"><div><span class="l">Unique customers</span><b class="num">${P.num(Math.round(x.b1))}</b><span class="sa-d ${x.db >= 0 ? 'up' : 'dn'}">${x.db >= 0 ? '+' : '−'}${P.num(Math.abs(Math.round(x.db)))} ${esc(R_LAST.cmpL)}</span></div><div><span class="l">${x.baseVerified ? 'Verified' : 'Registered'} customers</span><b class="num">${P.num(x.base)}</b><span class="sa-mu">eligible base</span></div>
        <div><span class="l">Penetration</span><b class="num">${P.pct(x.pen)}</b><span class="sa-mu">cluster avg ${P.pct(avg)}</span></div><div><span class="l">GMV</span><b class="num">${P.inr(x.v)}</b>${chip(x.v, x.c, '')}</div></div>
      <div class="ses"><span class="l">Responsible SEs</span><div class="se">${avStack(x.ses, x.id)}<span class="nm">${esc(P.firstNames ? P.firstNames(x.ses.slice(0, 2), x.ses) : x.ses.slice(0, 2).map((s) => s.name.split(' ')[0]).join(', '))}${x.ses.length > 2 ? ` +${x.ses.length - 2}` : ''}</span></div></div>
      <p>${x.pen < avg * 0.9 ? (x.db > 0 ? 'Below-average penetration and buyers rising: room to grow with more coverage.' : 'Below-average penetration and buyers falling: check coverage and service before assuming demand.') : x.db < 0 ? 'Penetration is healthy but fewer customers bought: a retention issue, not reach.' : 'Healthy penetration and steady buyers.'}</p>
      <div class="a"><a class="btn xs primary" href="#/beat?tab=coverage&store=${x.id}">Plan beat coverage</a><a class="btn xs" href="#/mechanics?tab=all&store=${x.id}">View customers</a></div></div>` : list;
    return card('sa-map', 'Opportunity map', '', P.ddF ? P.ddF('sa-mm', 'Map shows', MAPM, S.mapM, 'saMapM', { on: false }) : '', `<div class="sa-mapw"><div class="sa-map" id="sa-map-slot"><div class="sa-mapl">Loading map…</div></div>${side}</div>`);
  }
  // Leaflet: one persistent map, same base map as Customers & Opportunities (P.osmBase)
  let mapHost = null, map = null, lay = null, fitSig = '', osmReq = false, GEO = { rows: [] };
  function ensureMap() { if (map || !window.L) return; const Lf = window.L; mapHost = document.createElement('div'); mapHost.className = 'sa-mh'; mapHost.innerHTML = '<div class="sa-mm"></div>';
    map = Lf.map(mapHost.firstChild, { zoomControl: true, attributionControl: false, minZoom: 8, maxZoom: 14, zoomSnap: 0.25, scrollWheelZoom: false }); map.setView([28.6, 77.2], 10); map.createPane('sabub').style.zIndex = 620; lay = Lf.layerGroup().addTo(map);
    if (P.osmBase && !osmReq) { osmReq = true; P.osmBase(map).catch(() => null); } }
  function drawMap() {
    if (!map) return; const Lf = window.L; lay.clearLayers(); const rows = GEO.rows.filter((x) => x.ll); const avg = P.sum(GEO.rows, 'b1') / Math.max(1, P.sum(GEO.rows, 'base'));
    const mx = Math.max(1, ...rows.map((x) => x.v)), mxb = Math.max(1, ...rows.map((x) => Math.abs(x.db)));
    rows.forEach((x) => { const on = S.mapSel === x.id; const m = S.mapM; const r = m === 'buy' ? 6 + 12 * Math.sqrt(Math.abs(x.db) / mxb) : 6 + 12 * Math.sqrt(x.v / mx);
      const col = mapCol(x, avg);
      const c = Lf.circleMarker(x.ll, { pane: 'sabub', radius: r, color: on ? '#14224a' : '#fff', weight: on ? 3 : 1.5, fillColor: col, fillOpacity: S.mapSel && !on ? 0.35 : 0.85 });
      c.bindTooltip(`<b>${esc(x.name)}</b><br>${P.inr(x.v)} · ${otS(x.pvp)[0]}${otGap(x.pv, 'gmv') ? ' · ' + otGap(x.pv, 'gmv') : ''}<br>Buyers ${P.num(Math.round(x.b1))} (${x.db >= 0 ? '+' : '−'}${P.num(Math.abs(Math.round(x.db)))})<br>SEs: ${esc(x.ses.map((s) => s.name.split(' ')[0]).join(', '))}`, { direction: 'top', offset: [0, -r] });
      c.on('click', () => { S.mapSel = x.id; P.render(); }); c.addTo(lay);
      });
    const sig = rows.map((x) => x.id).join(',') + '|' + (S.mapFocus || '');
    if (sig !== fitSig && rows.length) { fitSig = sig; const f = rows.find((x) => x.id === S.mapFocus); if (f) map.setView(f.ll, 11); else map.fitBounds(Lf.latLngBounds(rows.map((x) => x.ll)).pad(0.08), { maxZoom: 11 }); }
  }
  P.after.push(() => { const slot = document.getElementById('sa-map-slot'); if (!slot || !window.L) return; ensureMap(); if (!map) return; slot.innerHTML = ''; slot.appendChild(mapHost); map.invalidateSize(); drawMap(); });

  // location diagnosis drawer (switch locations inside it; the global filter is not changed)
  P.drawers.saLoc = (d) => {
    const R = per(); const L = locRows(R); const x = L.find((y) => y.id === d.id) || L[0]; if (!x) return { title: 'Location', body: P.empty('No data', '') };
    const worst = x.drv.slice().sort((a, b) => a.e - b.e)[0]; const bestD = x.drv.slice().sort((a, b) => b.e - a.e)[0];
    const diag = x.v >= x.c ? `GMV ${pct1(x.gr || 0)} ${R.cmpL}, led by ${bestD.l.toLowerCase()} (${fmtD('gmv', bestD.e)}).` : `GMV ${pct1(x.gr || 0)} ${R.cmpL}. The biggest drag is ${worst.l.toLowerCase()} (${fmtD('gmv', worst.e)}): ${worst.k === 'cust' ? `${P.num(Math.abs(Math.round(x.db)))} fewer customers bought` : worst.k === 'freq' ? `orders per buyer fell from ${x.f0.toFixed(2)} to ${x.f1.toFixed(2)}` : `average order value fell from ${P.inr(x.a0)} to ${P.inr(x.a1)}`}.`;
    const opts = L.slice().sort((a, b) => a.name.localeCompare(b.name)).map((y) => `<option value="${y.id}" ${y.id === x.id ? 'selected' : ''}>${esc(y.name)} · ${esc(cityName(y.city))}</option>`).join('');
    const row = (l, a, b, f, e) => `<div class="sa-dr"><span class="l">${l}</span><span>${f(a)} → <b>${f(b)}</b></span>${chip(b, a, '')}${e != null ? `<span class="e">${dtxt(e, 'gmv')}</span>` : ''}</div>`;
    const seRows = x.ses.map((s) => { const v = P.pv(s, 'gmv', R.cur), t = P.sum([s], TGK.gmv.t) * (R.cur === 'mtd' ? 1 : R.days / D.monthDays) * R.exp; return { s, v, r: v / Math.max(1, t) }; }).sort((a, b) => a.r - b.r);
    return { title: esc(x.name), sub: `${esc(cityName(x.city))} · ${esc(R.label)} ${esc(R.cmpL)}`, keep: 1,
      body: `<div class="sa-drw"><label class="sa-dsel">Location <select data-ch="saLocSel" aria-label="Switch location">${opts}</select></label>
        <div class="sa-dk"><div><span class="l">GMV</span><b class="num">${P.inr(x.v)}</b>${chip(x.v, x.c, '')}</div><div><span class="l">On track?</span>${otCell(x.pv, x.pvp, 'gmv')}</div></div>
        <div class="sa-dh2">Movement</div>${row('Unique customers', x.b0, x.b1, (v) => P.num(Math.round(v)), x.drv[0].e)}${row('Orders per buyer', x.f0, x.f1, (v) => v.toFixed(2), x.drv[1].e)}${row('Average order value', x.a0, x.a1, (v) => P.inr(v), x.drv[2].e)}
        <div class="sa-dh2">Diagnosis</div><p class="sa-dp">${diag}</p>
        <div class="sa-dh2">Responsible SEs</div>${seRows.map((r) => `<a class="sa-dse" href="${P.L.se(r.s.id)}">${av(r.s)}<span>${esc(r.s.name)}</span><b class="num ${r.r < 0.9 ? 'neg' : ''}">${P.pct(r.r)}</b><span class="sa-mu">of expected</span></a>`).join('')}
        <div class="sa-dh2">Investigate</div><div class="sa-da"><button type="button" class="btn sm" data-act="saFocus" data-v="${x.id}">${P.ic('pin')}View territory opportunities</button><button type="button" class="btn sm" data-act="saStore" data-v="${x.id}">${P.ic('chart')}Sales drivers for this store</button><a class="btn sm" href="#/team?view=all&store=${x.id}">${P.ic('users')}Team performance</a><a class="btn sm" href="#/mechanics?tab=all&store=${x.id}">${P.ic('users')}Customers</a><a class="btn sm" href="#/beat?tab=coverage&store=${x.id}">${P.ic('route')}Beat plans</a></div></div>` };
  };

  /* ---------- 03 · buyer health ---------- */
  /* ================= Sales Drivers + Revenue & Opportunities ================= */
  const SB = (o) => (P.ccx && P.ccx.simpleBar ? P.ccx.simpleBar(o) : '');
  const TS = (o) => (P.tickStrip ? P.tickStrip(o) : '');
  const MVC = { ret: P.PAL.ramp[1], abs: P.PAL.other, first: P.PAL.ramp[0], back: P.PAL.ramp[3] }; /* 4 Dec user: blues only */
  const stats = (items, cls) => `<div class="sa-stats ${cls || ''}">${items.map((x) => `<div ${x.id ? `id="${x.id}"` : ''}><span class="l">${x.l}</span><b class="num ${x.c || ''}">${x.v}</b>${x.s ? `<span class="s">${x.s}</span>` : ''}</div>`).join('')}</div>`;
  const tile = (o) => `<div class="cc5 c5-kpi s3 sa-kpi sa-tile" role="group"><div class="c5-kh"><span>${o.l}</span><span class="c5-ic">${P.ic(o.icon || 'activity')}</span></div><div class="c5-hero"><b class="num ${o.c || ''}">${o.v}</b>${o.chip || ''}</div>${o.vs ? `<div class="c5-vs">${o.vs}</div>` : ''}${o.bar || ''}${o.foot ? `<div class="c5-pace"><span>${o.foot}</span></div>` : ''}</div>`;
  const pts = (a, b) => `<span class="sa-d ${a >= b ? 'up' : 'dn'}">${(a - b >= 0 ? '+' : '−') + Math.abs((a - b) * 100).toFixed(1)} pts</span>`;
  const mvBar = (segs, sc) => `<span class="sa-mvb">${segs.filter((x) => x[1] > 0).map(([k, n, l]) => `<i style="width:${(n / sc * 100).toFixed(2)}%;background:${MVC[k]}" title="${esc(l)}: ${P.num(n)}"></i>`).join('')}</span>`;

  function bhData(R0, M) {
    const R = M.R; const X = M.X; const net = M.curTot - M.prevTot;
    const interp = `Buyers ${Math.abs(net) < M.prevTot * 0.02 ? 'are stable' : net > 0 ? `<b>rose by ${P.num(net)}</b>` : `<b>fell by ${P.num(-net)}</b>`} ${esc(R.cmpL)}`;
    const interp2 = `${P.num(M.abs)} earlier buyers did not buy this period; ${P.num(M.first)} first-time and ${P.num(M.back)} returned buyers ${M.first + M.back >= M.abs ? 'more than offset it' : 'only partly offset it'}.`;
    const SEG = [['1 order', (n) => n === 1], ['2 orders', (n) => n === 2], ['3–5 orders', (n) => n >= 3 && n <= 5], ['6+ orders', (n) => n >= 6]];
    const dist = (pm, F) => SEG.map(([l, f]) => { const xs = Object.values(pm).filter((x) => f(x.n)); return { l, n: xs.length, g: P.sum(xs, 'g') * F }; });
    const dC = dist(X.pmC, X.Fg), dP = dist(X.pmP, X.Fgp); const mode = S.freqM === 'g' ? 'g' : 'n';
    const tot = (d) => Math.max(1, P.sum(d, mode === 'g' ? 'g' : 'n')); const tc = tot(dC), tp = tot(dP);
    const F = dC.map((x, i) => ({ l: x.l, a: (mode === 'g' ? x.g : x.n) / tc, b: (mode === 'g' ? dP[i].g : dP[i].n) / tp }));
    const conc = (pm, f) => { const v = Object.values(pm).map((x) => x.g * f).sort((a, b) => b - a); const n = Math.max(1, Math.round(v.length * 0.1)); return P.sum(v.slice(0, n), (x) => x) / Math.max(1, P.sum(v, (x) => x)); };
    const cC = conc(X.pmC, X.Fg), cP = conc(X.pmP, X.Fgp);
    const byCity = S.conc ? `<div class="sa-cc">${Object.entries(P.groupBy(X.cur, (o) => o.city)).map(([c, xs]) => { const pm = {}; xs.forEach((o) => { pm[o.mech] = (pm[o.mech] || 0) + o.amount; }); const v = Object.values(pm).sort((a, b) => b - a); const n = Math.max(1, Math.round(v.length * 0.1)); return { c, s: P.sum(v.slice(0, n), (y) => y) / Math.max(1, P.sum(v, (y) => y)) }; }).sort((a, b) => b.s - a.s).map((y) => `<span><em>${esc(cityName(y.c))}</em><b class="num">${P.pct(y.s)}</b></span>`).join('')}</div>` : '';
    const FD = dC.map((x, i) => ({ l: x.l, n: x.n / Math.max(1, P.sum(dC, 'n')), g: x.g / Math.max(1, P.sum(dC, 'g')), n0: dP[i].n / Math.max(1, P.sum(dP, 'n')) }));
    return { R, M, interp, interp2, F, FD, mode, repeat: M.ret / Math.max(1, M.prevTot), cC, cP, byCity, sc: Math.max(M.prevTot, M.curTot) || 1,
      forced: R.forced ? 'Last 7 days vs previous 7 days · a single day is too short for buyer behaviour' : '',
      segsP: [['ret', M.ret, 'Bought in both'], ['abs', M.abs, 'Bought before, not now']], segsC: [['ret', M.ret, 'Bought in both'], ['first', M.first, 'First-time'], ['back', M.back, 'Returned']] };
  }
  function buyers(ses, R0, M) {
    const B = bhData(R0, M); const { R } = B;
    const freqTog = seg('freqM', [['n', 'Customers'], ['g', 'GMV']], B.mode); const custLink = `<a class="cc-va" href="#/mechanics?tab=all">Customers ${ARR}</a>`;
    const concBtn = `<button type="button" class="cc-va" data-act="sa" data-k="conc" data-v="${S.conc ? '' : '1'}">${S.conc ? 'Hide by city' : 'By city'}</button>`;
    const fStats = stats([{ l: 'Repeat rate', v: P.pct(B.repeat), s: `of buyers in the ${esc(R.cmpName.toLowerCase())} bought again` }, { l: 'Top 10% of buyers', v: P.pct(B.cC), s: `of GMV · <span class="sa-d ${B.cC > B.cP ? 'dn' : 'up'}">${B.cC >= B.cP ? '+' : '−'}${Math.abs((B.cC - B.cP) * 100).toFixed(1)} pts</span><br>${concBtn}${B.byCity}` }], 'sm');
    const row = (l, k, a, b, c, tot) => `<div class="r ${tot ? 'tot' : ''}"><span class="sg">${k ? `<i style="background:${MVC[k]}"></i>` : ''}${l}</span><span class="num">${a == null ? '—' : P.num(a)}</span><span class="num">${b == null ? '—' : P.num(b)}</span><span class="num">${c}</span></div>`;
    const tbl = `<div class="sa-mvg"><div class="r hd"><span>Segment</span><span class="num" title="${esc(R.cmpName)}">Previous</span><span class="num" title="${esc(R.label)}">Current</span><span class="num">Change</span></div>
      ${row('Bought in both', 'ret', B.M.ret, B.M.ret, `${P.pct(B.repeat)} repeat`)}${row('Bought before, not now', 'abs', B.M.abs, null, `<span class="sa-d dn">−${P.num(B.M.abs)}</span>`)}${row('First-time', 'first', null, B.M.first, `<span class="sa-d up">+${P.num(B.M.first)}</span>`)}${row('Returned', 'back', null, B.M.back, `<span class="sa-d up">+${P.num(B.M.back)}</span>`)}
      ${row('Total unique customers', '', B.M.prevTot, B.M.curTot, chip(B.M.curTot, B.M.prevTot, ''), 1)}</div>`;
    const mx = Math.max(...B.F.map((x) => Math.max(x.a, x.b)), 0.01);
    const cols = `<div class="sa-cols">${B.F.map((x) => `<div class="c"><div class="bars"><span class="a" style="height:${(x.a / mx * 100).toFixed(1)}%"><em>${P.pct(x.a)}</em></span><span class="b" style="height:${(x.b / mx * 100).toFixed(1)}%"></span></div><span class="l">${x.l}</span>${pts(x.a, x.b)}</div>`).join('')}</div><div class="sa-lg2"><span><i class="c"></i>${esc(R.label)}</span><span><i class="pm"></i>${esc(R.cmpName)}</span></div>`;
    // 25 Nov user: movement as one flow (previous → lost → first-time → returned → now); frequency as one 100% bar
    void cols; void fStats; void tbl; const M2 = B.M; const per = R.forced ? 'Last 7 days vs previous 7 days' : `${esc(R.label)} vs ${esc(R.cmpName.toLowerCase())}`;
    const fl = (l, v, c, cls) => `<div class="sa-fl-i ${cls || ''}"><span>${c ? `<i style="background:${c}"></i>` : ''}${l}</span><b class="num">${v}</b></div>`;
    const mxT = Math.max(M2.prevTot, M2.curTot, 1); const w = (v) => (v / mxT * 100).toFixed(2);
    const flow = `<div class="sa-fl">${fl('Before', P.num(M2.prevTot))}${fl('Lost', '−' + P.num(M2.abs), MVC.abs, 'dn')}${fl('First-time', '+' + P.num(M2.first), MVC.first, 'up')}${fl('Came back', '+' + P.num(M2.back), MVC.back, 'up')}${fl('Now', P.num(M2.curTot), '', 'now')}</div>
      <div class="sa-flb"><div class="r"><em>Before</em>${P.shareBar({ label: 'Customers before', parts: [{ l: 'Bought in both', v: M2.ret, c: MVC.ret }, { l: 'Lost', v: M2.abs, c: MVC.abs }] })}</div>
      <div class="r"><em>Now</em>${P.shareBar({ label: 'Customers now', parts: [{ l: 'Bought in both', v: M2.ret, c: MVC.ret }, { l: 'First-time', v: M2.first, c: MVC.first }, { l: 'Came back', v: M2.back, c: MVC.back }] })}</div>
      ${P.chartKey([{ l: 'Bought in both', c: MVC.ret }, { l: 'Lost', c: MVC.abs }, { l: 'First-time', c: MVC.first }, { l: 'Came back', c: MVC.back }])}</div>`;
    const FC = ['#3d63b8', '#9db7ec', '#c9d6f2', '#e8edf5']; void freqTog;
    const fbar = `<div class="sa-fb">${B.FD.map((x, i) => (x.n > 0.004 ? `<i style="width:${(x.n * 100).toFixed(2)}%;background:${FC[i]};color:${i < 2 ? '#fff' : '#14224a'}" title="${esc(x.l)}: ${P.pct(x.n)} of customers">${x.n >= 0.08 ? P.pct(x.n) : ''}</i>` : '')).join('')}</div>
      <div class="sa-ftb"><div class="r hd"><span>Orders in the period</span><span class="num">Customers</span><span class="num">GMV</span></div>${B.FD.map((x, i) => `<div class="r"><span><i style="background:${FC[i]}"></i>${esc(x.l)}</span><span class="num">${P.pct(x.n)}</span><span class="num">${P.pct(x.g)}</span></div>`).join('')}</div>`;
    return `<div class="sa-r3c">${dcard('sa-s3', 'Customer movement', '', VA('#/mechanics?tab=all'), flow)}${dcard('sa-fq', 'Purchase frequency', '', '', fbar)}</div>`;
  }

  function osData(ses, R) {
    const A = attrib(ses, R); const mode = S.srcM === 'g' ? 'g' : 'n'; const val = (xs) => (mode === 'g' ? P.sum(xs, (r) => r.o.amount) : xs.length); const tot = Math.max(1, val(A.rows));
    const C = [['assist', 'SE placed it', 'SE placed it in the SE app', '#3d63b8'], ['field', 'Customer ordered after an SE visit or call', `customer’s own app order within ${ATTR.visitHours} h of a visit / ${ATTR.callHours} h of a call`, '#9db7ec'], ['none', 'Customer ordered on their own', 'customer’s own app order, no SE visit or call before it', '#c9d6f2'], ['nodata', 'No attribution data', `older than the ${LOGDAYS + 1}-day visit/call log`, '#e4e8f0']];
    const parts = C.map(([k, l, d, col]) => { const xs = A.rows.filter((r) => r.cls === k); return { k, l, d, col, xs, n: xs.length, g: P.sum(xs, (r) => r.o.amount), s: val(xs) / tot }; });
    const fieldV = parts[1].xs.filter((r) => r.primary === 'visit'), fieldC = parts[1].xs.filter((r) => r.primary === 'call');
    const win = A.I.filter((i) => i.day <= LOGDAYS); const reached = (t) => P.uniq(win.filter((i) => (t === 'visit' ? i.type === 'visit' && i.outcome !== 'In progress' : i.type === 'call' && i.outcome !== 'No answer')).map((i) => i.mech));
    const ordersIn = D.orders.filter((o) => !o.kam && o.status !== 'Cancelled' && o.daysAgo <= LOGDAYS && ses.some((s) => s.id === o.se));
    const assoc = (t) => { const set = new Set(); const ord = new Set(); let g = 0; ordersIn.forEach((o) => { const tt = absMin(o.daysAgo, o.time); const tp = (A.byMech[o.mech] || []).filter((i) => (t === 'all' || i.type === t) && absMin(i.day, i.time) <= tt && tt - absMin(i.day, i.time) <= (i.type === 'visit' ? ATTR.visitHours : ATTR.callHours) * 60); if (tp.length) { set.add(o.mech); if (!ord.has(o.id)) { ord.add(o.id); g += o.amount; } } }); return { buyers: set, orders: ord.size, g }; };
    const E = ['visit', 'call', 'all'].map((t) => { const r = t === 'all' ? P.uniq(reached('visit').concat(reached('call'))) : reached(t); const a = assoc(t); const bought = r.filter((m) => a.buyers.has(m)).length; return { t, l: { visit: 'Visits', call: 'Connected calls', all: 'All (each customer once)' }[t], r: r.length, b: bought, nb: r.length - bought, cv: bought / Math.max(1, r.length), o: a.orders, g: a.g }; });
    const V = Object.values(D.beats).filter((b) => ses.some((s) => s.id === b.se)).map((b) => { const s = D.seById[b.se]; const plan = P.uniq(b.visits.map((x) => x.mech)); const done = b.visits.filter((x) => x.status === 'done'); const reachedM = P.uniq(done.map((x) => x.mech));
      const ords = ordersIn.filter((o) => o.daysAgo === 0 && reachedM.includes(o.mech)); const buyersM = P.uniq(ords.map((o) => o.mech)); const pot = P.sum(b.visits.filter((x) => x.status !== 'done'), (x) => x.expected || 0);
      return { s, plan: plan.length, reach: reachedM.length, cov: reachedM.length / Math.max(1, plan.length), bought: buyersM.length, conv: buyersM.length / Math.max(1, reachedM.length), o: ords.length, g: P.sum(ords, 'amount'), pot }; }).filter((x) => x.plan);
    const avgC = P.sum(V, 'bought') / Math.max(1, P.sum(V, 'reach')); const medPot = V.map((x) => x.pot).sort((a, b) => a - b)[Math.floor(V.length / 2)] || 0;
    const Q = { lh: ['Low coverage, high potential', (x) => x.cov < 0.7 && x.pot >= medPot, 'w'], hh: ['High coverage, strong outcomes', (x) => x.cov >= 0.7 && x.conv >= avgC, 'g'], ll: ['Low coverage, weak outcomes', (x) => x.cov < 0.7 && x.pot < medPot, 'n'], hl: ['High coverage, weak outcomes', (x) => x.cov >= 0.7 && x.conv < avgC, 'r'] };
    V.forEach((x) => { x.q = Object.keys(Q).find((k) => Q[k][1](x)); });
    return { A, mode, parts, fieldV, fieldC, E, V, Q, avgC, cover: A.cover, se: parts[0].s + parts[1].s };
  }
  P.C.saBeatBy = (v) => { S.beatBy = v; };
  function sources(ses, R) {
    const O = osData(ses, R); const mode = O.mode; const tog = seg('srcM', [['n', 'Orders'], ['g', 'GMV']], mode);
    const nd = O.parts[3];
    const kp = stats([{ l: 'Through SEs', v: P.pct(O.se), s: mode === 'g' ? P.inr(O.parts[0].g + O.parts[1].g) : `${P.num(O.parts[0].n + O.parts[1].n)} orders` }, { l: 'Organic', v: P.pct(O.parts[2].s), s: mode === 'g' ? P.inr(O.parts[2].g) : `${P.num(O.parts[2].n)} orders` }].concat(nd && nd.n ? [{ l: 'Not attributed yet', v: P.pct(nd.s), s: 'older than the visit and call log' }] : []), nd && nd.n ? 'three' : 'two'); // 25 Nov: the three add up to 100%
    const note = `<div class="sa-note">${ic('info', 13)}<span>Through SEs = placed by the SE, or self-placed within ${ATTR.visitHours} h of a visit / ${ATTR.callHours} h of a connected call. ${nd.n ? `The other ${P.pct(nd.s)} are older than the ${LOGDAYS + 1}-day visit/call log and can’t be attributed yet.` : ''}</span></div>`;
    // Visit and call conversion: customers reached, share who then bought, and the GMV that followed
    // 25 Nov user: two numbers, two donuts (not a table)
    const dn = (e) => { const v = Math.max(0, Math.min(1, e.cv)); return `<div class="sa-dn">${P.donut({ ring: v, size: 96, center: Math.round(v * 100) + '%', label: (e.t === 'visit' ? 'Visits' : 'Calls') + ' that became orders' })}<div><b>${e.t === 'visit' ? 'Visits' : 'Calls'}</b><span>${P.num(e.b)} of ${P.num(e.r)} bought afterwards</span><span>${P.inr(e.g)} GMV</span></div></div>`; };
    const eng = `<div class="sa-dns">${O.E.slice(0, 2).map(dn).join('')}</div>`;
    // Beat plan effectiveness by area (dark store or city), not by individual SE
    // default: by city, or by dark store when the global filter is narrowed to one city or to dark stores; the dropdown overrides
    const f = P.S.f || {}; const narrow = (f.store && f.store.length) || (f.city && f.city.length === 1); const by = S.beatBy || (narrow ? 'store' : 'city');
    const nStores = P.uniq(O.V.map((x) => x.s.store)).length;
    const A = Object.entries(P.groupBy(O.V, (x) => (by === 'city' ? (D.storeById[x.s.store] || {}).city : x.s.store))).map(([id, xs]) => { const plan = P.sum(xs, 'plan'), reach = P.sum(xs, 'reach'), bought = P.sum(xs, 'bought'); return { id, name: by === 'city' ? cityName(id) : storeName(id), city: by === 'city' ? (() => { const k = P.uniq(xs.map((y) => y.s.store)).length; return `${k} dark store${k === 1 ? '' : 's'}`; })() : cityName((D.storeById[id] || {}).city), n: xs.length, plan, reach, bought, cov: reach / Math.max(1, plan), conv: bought / Math.max(1, reach), g: P.sum(xs, 'g'), pot: P.sum(xs, 'pot') }; });
    const avgC = P.sum(A, 'bought') / Math.max(1, P.sum(A, 'reach')); const medPot = A.map((x) => x.pot).sort((a, b) => a - b)[Math.floor(A.length / 2)] || 0;
    const onPlan = Math.min(0.7, 0.8 * (D.dayProgress || 1)); const grp = (x) => (x.cov >= onPlan ? (x.conv >= avgC ? ['On track', 'qg', 'On plan and converting above average'] : ['Not converting', 'qr', 'On plan but converting below average']) : x.pot >= medPot ? ['High potential', 'qw', 'Behind plan with high potential left'] : ['Behind plan', 'qn', 'Behind plan']);
    const all = A.sort((a, b) => b.pot - a.pot); const rows = (S.bAll ? all : all.slice(0, 8)).map((x) => { const g = grp(x); return `<div class="r"><span class="nm"><span class="sa-bn"><b>${esc(x.name)}</b><span class="sa-tag ${g[1]}" title="${g[2]}">${g[0]}</span></span>${x.city ? `<span class="c5-muted">${esc(x.city)}</span>` : ''}</span><span class="cov"><em class="ml">Plan coverage</em>${TS({ v: x.cov, n: 20, sm: 1, title: `${P.pct(x.cov)} of planned visits done` })}<span class="c5-muted">${P.num(x.reach)}/${P.num(x.plan)} visits · ${P.pct(x.cov)}</span></span><span class="cvn num"><em class="ml">Conversion</em><b>${P.pct(x.conv)}</b><span class="c5-muted">${P.num(x.bought)} bought</span></span><span class="pot num"><em class="ml">Potential left</em>${P.inr(x.pot)}</span></div>`; }).join('');
    const byDd0 = 0; const beat = `<div class="sa-gl sa-bg"><div class="r hd"><span>${by === 'city' ? 'City' : 'Dark store'}</span><span>Plan coverage</span><span class="num">Conversion</span><span class="num" title="Estimated value of planned visits not yet done">Potential left</span></div>${rows}</div>${all.length > 8 ? `<div class="sa-more"><button type="button" class="cc-va" data-act="sa" data-k="bAll" data-v="${S.bAll ? '' : '1'}">${S.bAll ? 'Show fewer' : `Show all ${P.num(all.length)} ${by === 'city' ? 'cities' : 'dark stores'}`}</button></div>` : ''}`;
    void byDd0; void kp; void note; void eng; void beat;
    const win = `Last ${LOGDAYS + 1} days`;
    // 25 Nov user: order sources as one donut, only orders inside the visit/call log window (no "not attributed" share)
    const inW = O.parts.slice(0, 3); const vW = (x) => (mode === 'g' ? x.g : x.n); const tW = Math.max(1, P.sum(inW, vW)); const seW = (vW(inW[0]) + vW(inW[1])) / tW;
    const donut = (segs, ctr, sub) => P.donut({ parts: segs.map(([v, c]) => ({ l: '', v, c })), center: ctr, sub, label: 'Share' });
    const lgr = (col, l, v, sub) => `<div class="r"><span><i style="background:${col}"></i>${l}</span><span class="num">${v}</span><span class="num">${sub || ''}</span></div>`;
    const fmtV = (x) => (mode === 'g' ? P.inr(x.g) : P.num(x.n));
    /* 24 Dec user: order sources were mixing dimensions. Per the client spec (1.6), three separate views that never double count:
       who placed it (SE app or the mechanic) · SE contact before it (visit, call, none) · whether that contact was on the beat plan */
    const RW = O.A.rows.filter((r) => r.cls !== 'nodata'); const ov = (xs) => (mode === 'g' ? P.sum(xs, (r) => r.o.amount) : xs.length); const oT = Math.max(1, ov(RW));
    const bySE = RW.filter((r) => r.cls === 'assist'), byMe = RW.filter((r) => r.cls !== 'assist');
    const cV = RW.filter((r) => r.primary === 'visit'), cC = RW.filter((r) => r.primary === 'call'), cN = RW.filter((r) => !r.primary);
    const wC = cV.concat(cC), pl = wC.filter((r) => r.tp[0].i.beat), up = wC.filter((r) => !r.tp[0].i.beat);
    const C1 = '#3d63b8', C2 = '#9db7ec', C3 = '#c9d6f2';
    const sub = (t, n) => `<div class="sa-os-h"><b>${t}</b>${n ? `<span>${n}</span>` : ''}</div>`;
    const sbar = (lab, ps) => P.shareBar({ label: lab, parts: ps.map(([l, xs, c]) => ({ l, v: ov(xs), c })), fmt: (v) => (mode === 'g' ? P.inr(v) : P.num(v) + ' orders') });
    const kl = (ps, tot) => `<div class="sa-os-k">${ps.map(([l, xs, c]) => `<span><i style="background:${c}"></i>${l}<em class="sa-os-p">${P.pct(ov(xs) / Math.max(1, tot))}</em></span>`).join('')}</div>`;
    const P2 = [['After a visit', cV, C1], ['After a call', cC, C2], ['No visit or call logged', cN, C3]], P3 = [['Planned on the beat plan', pl, C1], ['Unplanned', up, C2]];
    const src = `<div class="sa-dw">${donut([[ov(bySE) / oT, C1], [ov(byMe) / oT, C2]], P.pct(ov(bySE) / oT), 'by an SE')}<div class="sa-ftb sa-srt"><div class="r hd"><span>Placed by</span><span class="num">Share</span><span class="num">${mode === 'g' ? 'GMV' : 'Orders'}</span></div>${lgr(C1, 'SE, in the SE app', P.pct(ov(bySE) / oT), mode === 'g' ? P.inr(ov(bySE)) : P.num(bySE.length))}${lgr(C2, 'Mechanic, in the Partnr app', P.pct(ov(byMe) / oT), mode === 'g' ? P.inr(ov(byMe)) : P.num(byMe.length))}</div></div>
      <div class="sa-os">${sub('Visit or call before the order', `within ${ATTR.visitHours} h of a visit or ${ATTR.callHours} h of a call`)}${sbar('Visit or call before the order', P2)}${kl(P2, oT)}</div>
      <div class="sa-os">${sub('Was that visit or call planned?', `${P.num(wC.length)} orders after a visit or call`)}${sbar('Beat plan', P3)}${kl(P3, ov(wC))}</div>`;
    const conv = `<div class="sa-cv3">${O.E.slice(0, 2).map((e) => `<div class="sa-cv3-i">${donut([[e.cv, '#3d63b8']], P.pct(e.cv), 'bought')}<b>${e.t === 'visit' ? 'Visits' : 'Connected calls'}</b><span>${P.num(e.b)} of ${P.num(e.r)} customers bought</span><span class="num">${P.inr(e.g)} GMV</span></div>`).join('')}</div>`;
    // Beat plan effectiveness: compact list, one coverage bar, conversion and a status dot (today's plans)
    const bl = all.map((x) => { const g = grp(x); return `<div class="r"><span class="nm"><b>${esc(x.name)}</b><small>${esc(x.city || '')}</small></span><span class="sa-cvc"><span class="trk"><i style="width:${Math.min(100, x.cov * 100).toFixed(1)}%"></i></span><small class="num">${P.num(x.reach)}/${P.num(x.plan)}</small></span><span class="num cn">${P.pct(x.conv)}</span><span class="sa-sd ${g[1]}" title="${g[2]}"><i></i>${g[0]}</span></div>`; }).join('');
    const beatL = `<div class="sa-bl"><div class="r hd"><span>${by === 'city' ? 'City' : 'Dark store'}</span><span>Planned visits done</span><span class="num">Converted</span><span>Status</span></div>${bl}</div>`;
    const byDd = P.ddF ? P.ddF('sa-bb', 'By', [['store', 'Dark store'], ['city', 'City']], by, 'saBeatBy', { on: false }) : '';
    return `<div class="sa-r2 sa-r2b">${dcard('sa-s4', 'Order sources', win, tog, src)}${dcard('sa-eng', 'Visit and call conversion', win, '', conv)}</div>`
      + dcard('sa-beat', 'Beat plan effectiveness', 'Today', `${byDd}${VA('#/beat?tab=coverage')}`, beatL);
  }

  /* ---------- Revenue & Opportunities ---------- */
  function opportunitiesSec(O) {
    const R = O.R; const sel = S.op;
    const priT = (x) => tag(x.pri, x.pri === 'High' ? 'hi' : x.pri === 'Medium' ? 'md' : 'lo');
    const acts = (x) => `<a class="btn xs" href="${x.href}">${esc(x.dest)}</a>${['repeat', 'decl', 'freq'].includes(x.k) ? `<a class="btn xs" href="#/nudges">Nudge SEs</a>` : ''}`;
    const evid = (x) => `<div class="sa-evb"><div><span class="l">Evidence</span><span>${esc(x.d)}. ${P.num(x.n)} customers; ${x.kind === 'Observed' ? 'seen in the order records' : x.kind === 'Rule-based' ? 'identified by a rule on order history' : 'modelled from store penetration'}.</span><span>Where: ${x.top.map((t) => `${esc(storeName(t.id))} (${P.num(t.n)})`).join(', ')}</span></div><div><span class="l">Why it ranks #${x.rank}</span><span>Value ${P.inr(x.v)} × likelihood ${P.pct(x.like)} × time left ${P.pct(O.tf)} × actionability ${P.pct(x.act)} × reliability ${P.pct(x.rel)}</span></div><div class="a">${acts(x)}</div></div>`;
    // 25 Nov user: single numbers (no ranges as headlines), less text, one table in the dashboard style; each row goes to the customers behind it
    const st = stats([{ l: 'Value at stake', v: P.inr(O.pool), s: `${P.num(O.poolN)} customers` }, { l: 'Likely to recover', v: P.inr(O.rec), s: 'this month' }, { l: 'Spend already lost', v: P.inr(O.observed), c: 'neg', s: 'vs the previous period' }]);
    const rows = O.list.map((x) => `<tr><td><b>${esc(x.l)}</b></td><td class="num">${P.num(x.n)}</td><td class="num">${P.inr(x.v)}</td><td>${x.top[0] ? esc(storeName(x.top[0].id)) : '–'}</td><td class="num"><b>${P.inr(x.rec)}</b></td><td class="sa-oa"><a class="btn xs" href="${x.href}">View customers</a></td></tr>`).join('');
    return card('sa-s5', 'Revenue opportunities', '', '', `${st}<div class="sa-tw"><table class="c5-t sa-t sa-ot2"><thead><tr><th>Opportunity</th><th class="num">Customers</th><th class="num">Value at stake</th><th>Most in</th><th class="num">Likely to recover</th><th></th></tr></thead><tbody>${rows || '<tr><td colspan="6"><div class="c5-empty">No open opportunities in this selection.</div></td></tr>'}</tbody></table></div>`);
  }

  /* ================= page ================= */
  let OPP_LAST = null;

  /* ---------- 2 Dec user (CM-93): Comparisons · side A vs side B (cluster, city, dark store, SE) or two periods, same KPIs, difference in value and % ---------- */
  const CPK = [['gmv', 'Retail GMV', 'm'], ['partnr', 'Partnr GMV', 'm'], ['orders', 'Orders', 'n'], ['buyers', 'Unique customers', 'n'], ['newc', 'New customers', 'n'], ['ach', 'Target achievement', 'p'], ['visits', 'Visits', 'n'], ['v2o', 'Visit-to-order rate', 'p'], ['perse', 'GMV per SE', 'm']];
  const CPT = [['cluster', 'Cluster'], ['city', 'City'], ['store', 'Dark store'], ['se', 'SE']];
  const CPP = [['today', 'Today'], ['yday', 'Yesterday'], ['l7', 'Last 7 days'], ['week', 'This week'], ['lweek', 'Last week'], ['mtd', 'Month to date'], ['pmtd', 'Previous month to date']];
  const cpS = () => (S.cp = S.cp || { mode: 'places', a: { t: 'store', v: '' }, b: { t: 'store', v: '' }, pa: 'mtd', pb: 'pmtd', per: 'mtd' });
  const cpOpts = (t) => (t === 'city' ? D.cities.map((c) => [c.id, c.name]) : t === 'store' ? D.stores.map((x) => [x.id, x.short || x.name]) : t === 'cluster' ? P.uniq(D.ses.map((x) => x.cluster)).filter(Boolean).map((c) => [c, c]) : D.ses.map((x) => [x.id, x.name]));
  const cpPick = (side, i) => { const o = cpOpts(side.t); const v = o.some((x) => x[0] === side.v) ? side.v : (o[i || 0] || o[0] || [''])[0]; return { v, ses: D.ses.filter((x) => (side.t === 'city' ? x.city === v : side.t === 'store' ? x.store === v : side.t === 'cluster' ? x.cluster === v : x.id === v)), label: (o.find((x) => x[0] === v) || ['', ''])[1] }; };
  const cpMet = (ses, per) => { const g = (m) => P.tot(ses, m, per); const gmv = g('gmv'), orders = g('orders'); const tgt = P.sum(ses, (x) => ((x.p[per] || {}).tgt || 0)); const visits = g('visitsC');
    return { gmv, partnr: g('partnr'), orders, buyers: g('buyers'), newc: g('newc'), ach: tgt ? gmv / tgt : null, visits, v2o: visits ? orders / visits : null, perse: ses.length ? gmv / ses.length : null }; };
  const cpF = (t, v) => (v == null ? '—' : t === 'm' ? P.inr(v) : t === 'p' ? P.pct(v) : P.num(Math.round(v)));
  /* 3 Dec user: Compare sits under Sales by territory (Business overview). One dark store against another, or one city against another;
     both sides are pre-picked (furthest behind against the best), so there is nothing to set unless the CM wants other places. No swap, no periods. */
  function cmpTab(L) {
    const C = cpS(); if (C.mode !== 'places') C.mode = 'places'; if (C.a.t !== 'city' && C.a.t !== 'store') C.a = { t: 'store', v: '' };
    const kind = C.a.t; C.b.t = kind;
    const lr = (L || []).slice().sort((x, y) => x.pv - y.pv); const def = (i) => (lr[i] ? lr[i].id : '');
    const ok = (v) => cpOpts(kind).some((x) => x[0] === v);
    if (!ok(C.a.v)) C.a.v = ok(def(0)) ? def(0) : (cpOpts(kind)[0] || [''])[0]; if (!ok(C.b.v) || C.b.v === C.a.v) C.b.v = ok(def(lr.length - 1)) && def(lr.length - 1) !== C.a.v ? def(lr.length - 1) : (cpOpts(kind).find((x) => x[0] !== C.a.v) || [''])[0];
    const A = cpPick(C.a), B = cpPick(C.b); const MA = cpMet(A.ses, C.per), MB = cpMet(B.ses, C.per);
    const sel = (name, val) => `<select class="inp cp-v" data-ch="${name}" aria-label="${name === 'cpVA' ? 'First ' : 'Second '}${kind === 'city' ? 'city' : 'dark store'}">${cpOpts(kind).map(([v, l]) => `<option value="${esc(v)}" ${v === val ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    /* 3 Dec user: two separate cards, one per place (the place is the card's title, a picker); each KPI shows its value and how far ahead or behind the other place it is */
    const dl = (t, a, b) => { if (a == null || b == null || !b) return ''; if (t === 'p') { const d = (a - b) * 100; return Math.abs(d) < 0.05 ? '' : `<span class="cp-dl ${d > 0 ? 'up' : 'dn'}">${d > 0 ? '+' : '−'}${Math.abs(d).toFixed(1)} pts</span>`; } const d = a / b - 1; return Math.abs(d) < 0.0005 ? '' : `<span class="cp-dl ${d > 0 ? 'up' : 'dn'}">${d > 0 ? '+' : '−'}${P.pct(Math.abs(d))}</span>`; };
    const side = (name, val, M, O) => `<div class="cp-card"><div class="cp-ch">${sel(name, val)}</div>${CPK.map(([k, l, t]) => `<div class="cp-r"><span>${l}</span><b class="num">${cpF(t, M[k])}</b>${dl(t, M[k], O[k])}</div>`).join('')}</div>`;
    const kseg = `<span class="b2-seg sa-seg" role="tablist">${[['city', 'City'], ['store', 'Dark store']].map(([v, l]) => `<button type="button" role="tab" aria-selected="${kind === v}" class="${kind === v ? 'on' : ''}" data-act="cpKind" data-v="${v}">${l}</button>`).join('')}</span>`;
    return card('sa-cp', kind === 'city' ? 'Compare two cities' : 'Compare two dark stores', '', kseg, `<div class="cp-pair">${side('cpVA', C.a.v, MA, MB)}${side('cpVB', C.b.v, MB, MA)}</div>`, 'sa-cp');
  }
  P.A.cpKind = (d) => { const C = cpS(); C.a = { t: d.v, v: '' }; C.b = { t: d.v, v: '' }; };
  P.C.cpVA = (v) => { cpS().a.v = v; }; P.C.cpVB = (v) => { cpS().b.v = v; };


  /* ---------- 2 Dec user (CM-81): Gross margin · tracked only, never a target. ₹ and % for the team, dark stores and SEs, Today / Week / MTD. Sample basis: Partnr brand earns about twice the margin of other brands. ---------- */
  const gmS = () => (S.gm = S.gm || { per: 'mtd', by: 'store' });
  const gmOf = (ses, per) => { const g = P.tot(ses, 'gmv', per), pr = P.tot(ses, 'partnr', per); const m = pr * 0.14 + Math.max(0, g - pr) * 0.07; return { g, m, p: g ? m / g : null }; };
  function gmCard(ses) {
    const G = gmS(); const T = gmOf(ses, G.per);
    const grp = G.by === 'se' ? ses.map((x) => ({ n: x.name, ses: [x] })) : P.uniq(ses.map((x) => x.store)).map((id) => ({ n: storeName(id), ses: ses.filter((x) => x.store === id) }));
    const rows = grp.map((x) => Object.assign({ n: x.n }, gmOf(x.ses, G.per))).sort((a, b) => b.m - a.m).slice(0, 8);
    const seg = (key, list) => `<span class="b2-seg sa-seg gm-sw" role="group">${list.map(([id, l]) => `<button type="button" class="${G[key] === id ? 'on' : ''}" data-act="gmSet" data-k="${key}" data-v="${id}">${l}</button>`).join('')}</span>`;
    return `<section class="card sa-sec sa-gm"><div class="gm-h"><h3>Gross margin</h3><span class="gm-sp"></span>${seg('by', [['store', 'Dark store'], ['se', 'SE']])}${seg('per', [['today', 'Today'], ['week', 'Week'], ['mtd', 'MTD']])}</div>
      <div class="gm-t3"><div class="gm-t mo3-t"><span class="l">Gross margin</span><span class="ch">${ic('rupee', 15)}</span><b class="num">${P.inr(T.m)}</b><span class="m">Team, ${esc(({ today: 'today', week: 'this week', mtd: 'month to date' })[G.per])}</span></div><div class="gm-t mo3-t"><span class="l">Margin rate</span><span class="ch">${ic('activity', 15)}</span><b class="num">${T.p == null ? '—' : P.pct(T.p)}</b><span class="m">Of Retail GMV ${P.inr(T.g)}</span></div><div class="gm-t mo3-t"><span class="l">Partnr brand margin</span><span class="ch">${ic('box', 15)}</span><b class="num">14%</b><span class="m">Other brands 7%</span></div></div>
      <div class="tscroll"><table class="t gm-tb"><thead><tr><th>${G.by === 'se' ? 'SE' : 'Dark store'}</th><th class="num">Retail GMV</th><th class="num">Gross margin</th><th class="num">Margin rate</th></tr></thead><tbody>${rows.map((r) => `<tr><td><b>${esc(r.n)}</b></td><td class="num">${P.inr(r.g)}</td><td class="num">${P.inr(r.m)}</td><td class="num">${r.p == null ? '—' : P.pct(r.p)}</td></tr>`).join('')}</tbody></table></div></section>`;
  }
  P.A.gmSet = (d) => { gmS()[d.k] = d.v; };

  P.route('analytics2', {
    title: 'Sales Analytics', heading: 'Sales Analytics', hdr2: true, periodSeg: true, filters: ['cluster', 'city', 'store'],
    crumbs: () => [['Business Intelligence'], ['Sales Analytics']],
    actions: () => '', // 25 Nov user: one date control per page (the period switcher); comparisons use the previous period
    render: () => {
      const ses = P.ses(); const R = per();
      if (!ses.length) return P.empty('No SEs in this selection', 'Widen the territory filter.', 'chart');
      
      R_LAST = R; const OL = Object.fromEntries(TG.map((x) => [x.k, outlook(ses, x.k)])); const L = locRows(R); GEO = { rows: L };
      const M = movement(ses, R); const O = opportunities(ses, R, L); OPP_LAST = O; const F = findings({ ses, R, L, O, OL, M });
      if (S.tab === 'op' || S.tab === 'cp') S.tab = 'ov'; void opportunitiesSec;
      const tabs = `<nav class="tabs sa-tabs" id="sa-tabs" role="tablist" aria-label="Sales analytics views">${TABS.map(([id, l]) => `<button type="button" role="tab" class="${S.tab === id ? 'on' : ''}" aria-selected="${S.tab === id}" data-act="saTab" data-v="${id}">${l}${id === 'op' && O.list.length ? `<span class="tc">${P.num(O.list.length)}</span>` : ''}</button>`).join('')}</nav>`;
      let body = '';
      if (S.tab === 'dr') { // Sales drivers: optional dark-store context carried from a location investigation
        const st = S.dStore && ses.some((x) => x.store === S.dStore) ? S.dStore : null; const sesD = st ? ses.filter((x) => x.store === st) : ses; const MD = st ? movement(sesD, R) : M;
        const chipS = st ? `<div class="sa-ctx">${ic('pin', 13)}<span>Showing <b>${esc(storeName(st))}</b> · from the location diagnosis</span><button type="button" class="sa-x" data-act="saStore" data-v="" aria-label="Show all dark stores">×</button></div>` : '';
        const prd = productsCard(sesD, R); const net = MD.curTot - MD.prevTot; const dnP = PRD_LAST && PRD_LAST.dn;
        const aiD = `<div class="ds-ai sa-gai">${ic('sparkle', 14)}<span>Unique customers ${net < 0 ? `fell by <b>${P.num(-net)}</b>` : `rose by <b>${P.num(net)}</b>`}: ${P.num(MD.abs)} stopped buying and ${P.num(MD.first + MD.back)} were new or came back.${dnP ? ` <b>${esc(dnP.name)}</b> is the biggest product drop (${fmtD('gmv', dnP.g - dnP.gp)}).` : ''} Nudge SEs to win back lapsed buyers first.</span></div>`;
        body = `${chipS}${aiD}${buyers(sesD, R, MD)}${sources(sesD, R)}`; void prd; /* 24 Dec user: Products & brands card removed from Sales drivers (still computed for the AI line) */
      } else body = `${attention(F)}${monthOutlook(ses, R)}${gmCard(ses)}${geography(R, L)}${cmpTab(L)}`; void scorecard; void trajDrv; void recommendations;
      return `<div class="c5 c5-v2 sa">${snapshot(ses, R, OL, L)}${tabs}<div class="sa-tab" role="tabpanel">${body}</div>
</div>`;
    },
  });

  /* Shared business-intelligence hook (read-only) for Reports & MIS: the same target definitions, outlook formula and findings engine,
     run for the CM's full authorised scope (page filters ignored) and a given period. Reports freeze what this returns at generation time. */
  P.BI = {
    TG, buf, monthT, outlook,
    run(period) {
      const keep = P.S.f; const srcM = S.srcM;
      P.S.f = Object.assign({}, keep, { period, cluster: [], city: [], store: [], dstype: [], maturity: [], cohort: [], att: [], band: [], gate: [], life: [] }); S.srcM = 'n';
      try { const ses = P.ses(); const R = per(); const OL = Object.fromEntries(TG.map((x) => [x.k, outlook(ses, x.k)])); const L = locRows(R); const M = movement(ses, R); const O = opportunities(ses, R, L);
        return { R, OL, L, M, O, F: findings({ ses, R, L, O, OL, M }), os: osData(ses, R) }; }
      finally { P.S.f = keep; S.srcM = srcM; }
    },
  };

  P.css(`
  .sa{display:flex;flex-direction:column;gap:16px}.sa .sa-mu{color:#8a93a8}.sa .neg,.sa b.neg{color:#c0322a}.sa .pos,.sa b.pos{color:#0b7a47}
  .sa .sa-ot{display:inline-flex;flex-direction:column;align-items:flex-start;gap:3px}.sa .sa-ot small{display:block;font-size:11.5px;color:#6d7794;white-space:nowrap}
  .sa .sa-d{font-size:12px;font-weight:600;white-space:nowrap}.sa .sa-d.up{color:#0b7a47}.sa .sa-d.dn{color:#c0322a}
  .sa .sa-tag{display:inline-block;font-size:10.5px;font-weight:600;border-radius:5px;padding:1px 6px;background:#eef1f6;color:#4a5470;white-space:nowrap;vertical-align:1px}.sa .sa-tag.obs{background:#e7f1ff;color:#163a7f}.sa .sa-tag.est{background:#fff4dc;color:#8a5a00}.sa .sa-tag.ai{background:#f1ecfd;color:#5b3fb3}.sa .sa-tag.fa{background:#f1ecfd;color:#5b3fb3}.sa .sa-tag.hi{background:#fdecea;color:#b42318}.sa .sa-tag.md{background:#fff4dc;color:#8a5a00}.sa .sa-tag.lo{background:#eef1f6;color:#4a5470}.sa .sa-tag.cH{background:#e3f5ec;color:#0b6b3e}.sa .sa-tag.cM{background:#eef1f6;color:#4a5470}.sa .sa-tag.cL{background:#f6f2f2;color:#8a4b45}
  .sa .sa-lk{border:0;background:none;padding:0;font:600 12.5px Inter,system-ui,sans-serif;color:#163a7f;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:4px}.sa .sa-lk:hover{text-decoration:underline}.sa .sa-lk.big{font-size:15px}
  .sa .sa-x{border:0;background:#eef1f6;color:#4a5470;width:20px;height:20px;border-radius:50%;cursor:pointer;line-height:1}
  .sa .sa-note{display:flex;gap:8px;align-items:flex-start;margin-top:12px;font-size:12px;color:#5b6478;line-height:1.45}.sa .sa-note svg{flex:none;margin-top:2px;color:#8a93a8}
  .sa .sa-tw{overflow-x:auto}.sa .sa-t{width:100%}.sa .sa-t .c5-muted{display:block;font-size:11.5px;color:#6d7794;margin-top:2px}.sa .sa-t td small{display:block;font-size:11px;color:#8a93a8}.sa .sa-ra{text-align:right;white-space:nowrap}
  .sa tr.sa-sel{cursor:pointer}.sa tr.sa-sel:hover td{background:#f7f9fc}.sa tr.sa-sel.on td{background:#eef3fd!important}
  .sa .sa-seg{display:inline-flex;flex-wrap:wrap}
  .sa .sa-sec{margin:0!important;width:auto!important;padding:20px 22px}.sa .sa-sh{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px}.sa .sa-sh h2{display:inline;margin:0;font-size:17px;font-weight:600;color:#14224a}.sa .sa-sh p{margin:3px 0 0;font-size:12.5px;color:#6d7794}.sa .sa-n{display:inline-grid;place-items:center;min-width:26px;height:22px;margin-right:8px;padding:0 6px;border-radius:6px;background:#14224a;color:#fff;font:600 11px Geist,Inter,sans-serif;vertical-align:2px}.sa .sa-shr{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .sa .sa-h3{font-size:13px;font-weight:600;color:#14224a;margin-bottom:10px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .sa-cmpl{font-size:12.5px;color:#6d7794}.sa-cmpl b{color:#14224a}
  /* attention */
  .sa .sa-att{display:grid;grid-template-columns:auto repeat(2,minmax(0,1fr));gap:16px;align-items:stretch;padding:12px 16px;border:1px solid #f0d6d3;background:#fffafa;border-radius:12px}.sa .sa-att .h{font-size:12.5px;font-weight:600;color:#b42318;display:flex;align-items:center;gap:6px;white-space:nowrap}.sa .sa-att .i{display:flex;flex-direction:column;gap:3px;padding-left:16px;border-left:1px solid #f3e1de;min-width:0}.sa .sa-att .i b{font-size:13px;color:#14224a}.sa .sa-att .i>span{font-size:12px;color:#4a5470}.sa .sa-att .i .b{display:flex;gap:8px;align-items:center;margin-top:4px;flex-wrap:wrap}
  .sa .sa-att.ok{display:flex;gap:8px;align-items:center;border-color:#d3eadc;background:#f6fbf8;color:#0b6b3e;font-size:13px}@media (max-width:900px){.sa .sa-att{grid-template-columns:1fr}.sa .sa-att .i{padding-left:0;border-left:0}}
  /* 01 */
  .sa .sa-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:16px}@media (max-width:900px){.sa .sa-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .sa .sa-k{padding:12px 14px;border:1px solid #eef0f4;border-radius:10px;background:#fbfcfe;display:flex;flex-direction:column;gap:4px}.sa .sa-k .h{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#6d7794}.sa .sa-k .c5-ic svg{width:15px;height:15px}.sa .sa-k>b{font:600 22px Geist,Inter,sans-serif;color:#14224a}.sa .sa-k .f{display:flex;gap:6px;align-items:center;font-size:11.5px;color:#8a93a8;flex-wrap:wrap}
  .sa .sa-r1{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:16px;margin:16px 0}@media (max-width:1150px){.sa .sa-r1,.sa .sa-r2{grid-template-columns:1fr}}
  .sa .sa-p{min-width:0;padding:14px 16px;border:1px solid #eef0f4;border-radius:12px}
  .sa .sa-sc td{padding-top:9px!important;padding-bottom:9px!important}.sa .sa-nm{display:flex;align-items:flex-start;gap:8px}.sa .sa-sc td{white-space:nowrap}.sa .sa-sc td .c5-muted{white-space:normal}
  .sa .sa-rad{flex:none;width:14px;height:14px;border-radius:50%;border:1.5px solid #c9d2e4;margin-top:2px}.sa tr.on .sa-rad{border:4px solid #163a7f}
  .sa .sa-ach{display:grid;grid-template-columns:40px minmax(60px,1fr);gap:8px;align-items:center}.sa .sa-pb{position:relative;display:block;height:8px;border-radius:99px;background:#eef1f6}.sa .sa-pb i{display:block;height:100%;border-radius:99px;background:#163a7f}.sa .sa-pb i.lo{background:#e07a72}.sa .sa-pb u{position:absolute;top:-3px;bottom:-3px;width:2px;background:#14224a;border-radius:2px}
  .sa .sa-legend{display:flex;gap:14px;flex-wrap:wrap;margin-top:8px;font-size:11.5px;color:#6d7794}.sa .sa-legend span{display:inline-flex;align-items:center;gap:5px}.sa .sa-legend i.a{width:12px;height:8px;border-radius:4px;background:#163a7f;display:inline-block}.sa .sa-legend u{display:inline-block;width:2px;height:12px;background:#14224a}
  .sa .sa-cmb .sa-lg-b{margin-top:12px}.sa .sa-rcg{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-top:16px}.sa .sa-rcc{display:flex;flex-direction:column;gap:8px;padding:20px;background:rgba(255,255,255,.85);border:1px solid #e8ebf1;border-radius:8px;cursor:pointer;min-width:0}.sa .sa-rcc:hover{border-color:#c9d6f2}.sa .sa-rcc .t{display:flex;align-items:center;justify-content:space-between;gap:8px;color:#14224a}.sa .sa-rcc .t b{font-size:14px;font-weight:600;line-height:1.35}.sa .sa-rcc .t svg{color:#9aa3b8;flex:none}.sa .sa-rcc .w{flex:1;font-size:13px;line-height:1.45;color:#5b6478}.sa .sa-rcc .m{display:flex;flex-direction:column;gap:4px;font-size:12.5px;color:#5b6478}.sa .sa-rcc .m b{color:#14224a;font-weight:600}.sa .sa-rcc .m .v b{font-family:Geist,Inter,sans-serif;font-variant-numeric:tabular-nums}.sa .sa-rcc .f{display:flex;justify-content:flex-end;margin-top:4px}.sa .sa-trh{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}.sa .sa-trh b{font-size:13px;color:#14224a}.sa .sa-trh span{font-size:12px}
  .sa .sa-lg{display:flex;gap:12px;flex-wrap:wrap;margin:6px 0 2px;font-size:11.5px;color:#5b6478;align-items:center}.sa .sa-lg span{display:inline-flex;align-items:center;gap:5px}.sa .sa-lg i{display:inline-block;width:14px;height:0;border-top:2.5px solid #163a7f}.sa .sa-lg i.tg{border-top:2px dotted #14224a}.sa .sa-lg i.fc{border-top:2px dashed #4f86ef}.sa .sa-tog{display:inline-flex;gap:4px;align-items:center;cursor:pointer;margin-left:auto}
  .sa .sa-ch{width:100%;height:auto;display:block}.sa .sa-ch .g{stroke:#eef0f4}.sa .sa-ch .yl{font:10.5px Inter,sans-serif;fill:#8a93a8;text-anchor:end;font-size:11px}.sa .sa-ch .xl{font:10.5px Inter,sans-serif;fill:#8a93a8;text-anchor:middle}.sa .sa-ch .ac{fill:none;stroke:#163a7f;stroke-width:2.5}.sa .sa-ch .tg{stroke:#14224a;stroke-width:1.5;stroke-dasharray:2 4}.sa .sa-ch .fc{fill:none;stroke:#4f86ef;stroke-width:2;stroke-dasharray:6 5}.sa .sa-ch .pv{fill:none;stroke:#b45309;stroke-width:1.5;stroke-dasharray:3 3}.sa .sa-ch .dot{fill:#163a7f;stroke:#fff;stroke-width:2}.sa .sa-ch .fcd{fill:#fff;stroke:#4f86ef;stroke-width:2}.sa .sa-ch .hv{fill:transparent}.sa .sa-ch .hv:hover{fill:rgba(22,58,127,.06)}
  .sa .sa-out{display:grid;grid-template-columns:auto auto minmax(220px,1fr);gap:18px;align-items:start;padding-top:12px;margin-top:6px;border-top:1px solid #f0f2f6}.sa .sa-out .m{display:flex;flex-direction:column;gap:2px;min-width:0}.sa .sa-out .l{font-size:11.5px;color:#6d7794}.sa .sa-out b{font:600 20px Geist,Inter,sans-serif;color:#14224a}.sa .sa-out .m>span:last-child{font-size:11.5px;color:#6d7794}.sa .sa-out.neg .m:first-child b{color:#c0322a}@media (max-width:640px){.sa .sa-out{grid-template-columns:1fr 1fr}.sa .sa-out .w{grid-column:1 / -1}}
  .sa .sa-pace{display:flex;flex-direction:column;gap:4px;margin:2px 0}.sa .sa-pace .r{display:grid;grid-template-columns:100px minmax(40px,1fr) 64px;gap:8px;align-items:center}.sa .sa-pace em{font-style:normal;font-size:11.5px;color:#4a5470}.sa .sa-pace .bar{display:block;height:8px;border-radius:99px;background:#eef1f6;overflow:hidden}.sa .sa-pace .bar i{display:block;height:100%;background:#14224a}.sa .sa-pace .bar i.lo{background:#e07a72}.sa .sa-pace .bar i.ok{background:#5cb88e}.sa .sa-pace b{font-size:13px!important;white-space:nowrap;text-align:right}
  .sa .sa-dh{display:flex;flex-direction:column;gap:2px;margin-bottom:8px;font-size:12.5px;color:#4a5470}.sa .sa-dh b{color:#14224a}.sa .sa-dh .sa-mu{font-size:11.5px}
  .sa .sa-dt td:first-child{min-width:150px}.sa .sa-dt td:first-child b{white-space:nowrap}.sa .sa-cb{display:grid;grid-template-columns:minmax(40px,90px) auto;gap:8px;align-items:center}.sa .sa-hb{display:block;height:7px;border-radius:99px;background:#f1f3f7;overflow:hidden}.sa .sa-hb i{display:block;height:100%;border-radius:99px}.sa .sa-hb i.up{background:#5cb88e}.sa .sa-hb i.dn{background:#e07a72}
  .sa .sa-dg{margin-top:10px;padding:12px 14px;border-radius:10px;background:#f7f9fc;display:flex;flex-direction:column;gap:8px;font-size:12.5px;color:#14224a}.sa .sa-dgc{display:grid;grid-template-columns:1fr 1fr;gap:12px;line-height:1.9}.sa .sa-dgc .l{display:block;font-size:11px;font-weight:600;color:#6d7794;text-transform:uppercase;letter-spacing:.04em;line-height:1.4}.sa .sa-dgc small{display:inline;margin-left:4px;color:#8a93a8}.sa .sa-dga{display:flex;gap:6px;flex-wrap:wrap}
  .sa .sa-rec{display:flex;flex-direction:column}.sa .sa-rh{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px;color:#14224a;margin-bottom:8px}.sa .sa-rh svg{color:#7c5cd6}.sa .sa-rh.below b{color:#b42318}
  .sa .sa-rl{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:0}.sa .sa-rl li{display:flex;flex-direction:column;gap:8px;padding:2px 18px;border-left:1px solid #f0f2f6}.sa .sa-rl li:first-child{border-left:0;padding-left:0}@media (max-width:900px){.sa .sa-rl{grid-template-columns:1fr}.sa .sa-rl li{border-left:0;padding:8px 0;border-top:1px solid #f0f2f6}}.sa .sa-rl li>div{display:flex;flex-direction:column;gap:2px;min-width:0}.sa .sa-rl li b{font-size:13px;color:#14224a}.sa .sa-rl li span{font-size:11.5px;color:#4a5470}.sa .sa-rl .r{align-items:flex-start}.sa .sa-rl .r .btn{margin-top:4px}
  /* 02 */
  .sa .sa-sig{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:14px}.sa .sa-sig>div{display:flex;flex-direction:column;gap:2px;padding:0 18px;border-left:1px solid #eef0f4}.sa .sa-sig>div:first-child{padding-left:0;border-left:0}.sa .sa-sig .l{font-size:11.5px;color:#6d7794}.sa .sa-sig b{font:600 20px Geist,Inter,sans-serif;color:#14224a}.sa .sa-sig>div>span:last-child{font-size:12px;color:#5b6478}@media (max-width:800px){.sa .sa-sig{grid-template-columns:1fr;gap:10px}.sa .sa-sig>div{padding:0;border:0}}
  .sa .sa-ctx{display:inline-flex;align-items:center;gap:8px;margin-bottom:10px;padding:5px 6px 5px 10px;border-radius:999px;background:#eef3fd;font-size:12.5px;color:#14224a}
  .sa .sa-geo{display:flex;flex-direction:column;gap:16px}.sa .sa-gt td.num{white-space:nowrap}.sa .sa-gt td:first-child b{white-space:nowrap}
  .sa .sa-gt{max-height:430px;overflow:auto}.sa .sa-th{cursor:pointer;white-space:nowrap}.sa .sa-th.on{color:#163a7f!important}.sa td.em{background:#fafbfe}.sa .sa-avs{display:inline-flex}.sa .sa-avs .av{width:22px;height:22px;border:2px solid #fff;margin-left:-6px}.sa .sa-avs .av:first-child{margin-left:0}
  .sa .sa-mapw{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(280px,1fr);gap:16px;min-width:0}.sa .sa-mc{align-self:start}@media (max-width:900px){.sa .sa-mapw{grid-template-columns:1fr}}.sa .sa-map{position:relative;height:420px;border-radius:12px;overflow:hidden;border:1px solid #e8ebf1;background:#eef2f7}.sa .sa-mapl{position:absolute;inset:0;display:grid;place-items:center;color:#8a93a8;font-size:13px}
  .sa-mh{position:absolute!important;inset:0}.sa-mh .sa-mm{position:absolute!important;left:0;top:0;width:100%!important;height:100%!important}.sa-ml{pointer-events:none}.sa-ml span{display:block;text-align:center;font:600 11px Inter,sans-serif;color:#14224a;text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 3px #fff;white-space:nowrap}
  .sa .sa-mc{padding:12px 14px;border:1px solid #e8ebf1;border-radius:12px;background:#fff;display:flex;flex-direction:column;gap:8px;font-size:12.5px;color:#4a5470}.sa .sa-mc.e{flex-direction:row;align-items:center;color:#8a93a8}.sa .sa-mc .h{display:flex;align-items:center;gap:8px}.sa .sa-mc .h b{font-size:14px;color:#14224a}.sa .sa-mc .h .sa-x{margin-left:auto}
  .sa .sa-mc .g{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px}.sa .sa-mc .g b{color:#14224a}.sa .sa-mc .se{display:flex;gap:10px;flex-wrap:wrap}.sa .sa-mc .se a{display:inline-flex;align-items:center;gap:6px;color:#163a7f;text-decoration:none;font-weight:500}.sa .sa-mc .se .av{width:22px;height:22px}.sa .sa-mc p{margin:0;line-height:1.45}.sa .sa-mc .a{display:flex;gap:6px;flex-wrap:wrap}
  /* drawer */
  .sa-drw{display:flex;flex-direction:column;gap:10px}.sa-dsel{display:flex;flex-direction:column;gap:4px;font-size:12px;color:#6d7794}.sa-dsel select{height:36px;border:1px solid #e3e7ef;border-radius:8px;padding:0 10px;font:inherit;color:#14224a}
  .sa-dk{display:grid;grid-template-columns:1fr 1fr;gap:10px}.sa-dk>div{padding:12px;border:1px solid #eef0f4;border-radius:10px;display:flex;flex-direction:column;gap:3px}.sa-dk .l{font-size:11.5px;color:#6d7794}.sa-dk b{font:600 20px Geist,Inter,sans-serif;color:#14224a}.sa-dk b.neg{color:#c0322a}.sa-dk b.pos{color:#0b7a47}.sa-dk span{font-size:12px;color:#4a5470}
  .sa-dh2{font-size:11.5px;font-weight:600;color:#6d7794;text-transform:uppercase;letter-spacing:.04em;margin-top:6px}
  .sa-dr{display:grid;grid-template-columns:130px minmax(0,1fr) auto auto;gap:8px;align-items:center;font-size:12.5px;color:#4a5470;padding:6px 0;border-bottom:1px solid #f0f2f6}.sa-dr b{color:#14224a}.sa-dr .l{color:#14224a;font-weight:500}.sa-d{font-size:12px;font-weight:600}.sa-d.up{color:#0b7a47}.sa-d.dn{color:#c0322a}
  .sa-dp{margin:0;font-size:13px;line-height:1.5;color:#14224a}.sa-dse{display:grid;grid-template-columns:24px minmax(0,1fr) auto auto;gap:8px;align-items:center;padding:5px 0;text-decoration:none;color:#14224a;font-size:12.5px}.sa-dse .av{width:24px;height:24px}.sa-dse b.neg{color:#c0322a}.sa-dse .sa-mu{color:#8a93a8;font-size:11px}
  .sa-da{display:flex;gap:6px;flex-wrap:wrap}
  /* 03 */
  .sa .sa-bh{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) minmax(0,.7fr);gap:24px}@media (max-width:1150px){.sa .sa-bh{grid-template-columns:1fr}}
  .sa .sa-mv{display:flex;flex-direction:column;gap:8px}.sa .sa-mv .r{display:grid;grid-template-columns:120px minmax(0,1fr) 60px;gap:10px;align-items:center}.sa .sa-mv .l{font-size:12px;color:#4a5470}.sa .sa-mv .r b{font-size:13px;color:#14224a;text-align:right}
  .sa .sa-mv .bar{display:flex;height:22px;gap:2px}.sa .sa-mv .bar i{display:block;height:100%}.sa .sa-mv .bar i:first-child{border-radius:5px 0 0 5px}.sa .sa-mv .bar i:last-child{border-radius:0 5px 5px 0}.sa .sa-mv i.ret{background:#163a7f}.sa .sa-mv i.abs{background:#e8a19b}.sa .sa-mv i.new{background:#5cb88e}.sa .sa-mv i.back{background:#8fb0e8}
  .sa .sa-mv .lg{display:flex;gap:14px;flex-wrap:wrap;font-size:11.5px;color:#4a5470;margin-left:0;margin-top:4px}.sa .sa-mv .lg span{display:inline-flex;align-items:center;gap:5px}.sa .sa-mv .lg i{width:10px;height:10px;border-radius:3px;display:inline-block}.sa .sa-mv .lg b{color:#14224a}@media (max-width:640px){.sa .sa-mv .lg{margin-left:0}}
  .sa .sa-int{margin:10px 0 0;font-size:12.5px;color:#14224a;line-height:1.45}
  .sa .sa-fq{display:flex;flex-direction:column;gap:8px}.sa .sa-fq .r{display:grid;grid-template-columns:76px minmax(0,1fr) 40px 64px;gap:8px;align-items:center;font-size:12px;color:#4a5470}.sa .sa-fq .bars{display:flex;flex-direction:column;gap:2px}.sa .sa-fq .bars i{display:block;height:7px;border-radius:99px}.sa .sa-fq i.c{background:#163a7f}.sa .sa-fq i.p{background:#c9d6ee}.sa .sa-fq b{font-size:12.5px;color:#14224a;text-align:right}.sa .sa-fq .sa-d{text-align:right}
  .sa .sa-lg2{display:flex;gap:12px;margin-top:6px;font-size:11px;color:#6d7794}.sa .sa-lg2 span{display:inline-flex;align-items:center;gap:5px}.sa .sa-lg2 i{width:12px;height:6px;border-radius:99px;display:inline-block}.sa .sa-lg2 i.c{background:#163a7f}.sa .sa-lg2 i.p{background:#c9d6ee}
  .sa .sa-rep{display:flex;gap:6px;align-items:baseline;flex-wrap:wrap;margin-top:12px;padding-top:10px;border-top:1px solid #f0f2f6;font-size:12px;color:#4a5470}.sa .sa-rep b{font-size:16px;color:#14224a}
  .sa .sa-bc{display:flex;flex-direction:column;gap:4px;font-size:12px;color:#4a5470}.sa .sa-bc b.big{font:600 28px Geist,Inter,sans-serif;color:#14224a}.sa .sa-bc .sa-lk{margin-top:6px}.sa .sa-cc{display:flex;flex-direction:column;gap:4px;margin-top:6px}.sa .sa-cc span{display:flex;justify-content:space-between;gap:8px}.sa .sa-cc em{font-style:normal}.sa .sa-cc b{color:#14224a}
  /* 04 */
  .sa .sa-sb{display:flex;height:16px;border-radius:6px;overflow:hidden;gap:2px}.sa .sa-sb i{display:block;height:100%}
  .sa .sa-sbl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:4px 0 0}.sa .sa-sbl span{display:flex;flex-direction:column;gap:1px;font-size:12px;color:#14224a;padding-left:16px;position:relative}.sa .sa-sbl span>i{position:absolute;left:0;top:3px;width:10px;height:10px;border-radius:3px}.sa .sa-sbl em{font-style:normal;font-size:11px;color:#8a93a8}@media (max-width:900px){.sa .sa-sbl{grid-template-columns:1fr 1fr}}
  .sa .sa-ef{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px}@media (max-width:1100px){.sa .sa-ef{grid-template-columns:1fr}}.sa .sa-et td:first-child{color:#4a5470}.sa .sa-et td.num{white-space:nowrap}
  .sa .sa-qg{display:grid;grid-template-columns:1fr 1fr;gap:8px}.sa .sa-qc{display:flex;flex-direction:column;gap:2px;text-align:left;padding:10px 12px;border:1px solid #e8ebf1;border-radius:10px;background:#fafbfd;font:inherit;cursor:pointer}.sa .sa-qc .t{font-size:12px;font-weight:600;color:#14224a}.sa .sa-qc b{font:600 20px Geist,Inter,sans-serif;color:#14224a}.sa .sa-qc>span:last-child{font-size:11.5px;color:#6d7794}.sa .sa-qc.g{background:#f3faf6;border-color:#d3eadc}.sa .sa-qc.r{background:#fdf5f4;border-color:#f0d6d3}.sa .sa-qc.w{background:#fffaf0;border-color:#f2e3c1}.sa .sa-qc.on{box-shadow:inset 0 0 0 1.5px #163a7f;border-color:#163a7f}
  .sa .sa-ef+.sa-tw{margin-top:12px}
  /* 05 */
  .sa .sa-ov{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:14px}.sa .sa-ov>div{display:flex;flex-direction:column;gap:3px;padding:0 18px;border-left:1px solid #eef0f4}.sa .sa-ov>div:first-child{padding-left:0;border-left:0}.sa .sa-ov .l{font-size:11.5px;color:#6d7794}.sa .sa-ov b{font:600 22px Geist,Inter,sans-serif;color:#14224a}.sa .sa-ov b.neg{color:#c0322a}.sa .sa-ov>div>span:last-child{font-size:12px;color:#5b6478;display:flex;gap:6px;flex-wrap:wrap;align-items:center}@media (max-width:800px){.sa .sa-ov{grid-template-columns:1fr;gap:10px}.sa .sa-ov>div{padding:0;border:0}}
  .sa .sa-rk{color:#8a93a8;font-weight:600}.sa tr.sa-ev td{background:#f7f9fc!important;padding-top:4px!important}.sa .sa-evb{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) auto;gap:16px;font-size:12.5px;color:#4a5470;line-height:1.45}.sa .sa-evb>div{display:flex;flex-direction:column;gap:3px}.sa .sa-evb .l{font-size:11px;font-weight:600;color:#6d7794;text-transform:uppercase;letter-spacing:.04em}.sa .sa-evb .a{flex-direction:row;gap:6px;align-items:flex-start;flex-wrap:wrap}@media (max-width:900px){.sa .sa-evb{grid-template-columns:1fr}}
  .sa .sa-c{min-width:0}.sa .sa-tile{cursor:default}.sa .sa-tile:hover{transform:none}.sa .sa-ack{margin-left:8px;font-size:12px}
  .sa .sa-r1{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:var(--c5-gap,16px)}.sa .sa-r2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--c5-gap,16px)}.sa .sa-st{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:12px;padding-top:12px;border-top:1px solid #f0f2f6}.sa .sa-st>div{display:flex;flex-direction:column;gap:2px;font-size:12px}.sa .sa-st .l{font-size:11.5px;color:#6d7794}.sa .sa-st b{font:600 20px Geist,Inter,sans-serif;color:#14224a}.sa .sa-st .sa-lk{align-self:flex-start;margin-top:4px}
  .sa .sa-r3{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:var(--c5-gap,16px)}@media (max-width:1150px){.sa .sa-r1,.sa .sa-r2,.sa .sa-r3{grid-template-columns:1fr}}@media (max-width:1360px){.sa .sa-r1{grid-template-columns:1fr}}@media (min-width:901px) and (max-width:1360px){.sa .sa-trb{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(250px,1fr);gap:28px;align-items:center}.sa .sa-trb .sa-out{grid-template-columns:1fr 1fr;border-top:0;margin:0;padding:0 0 0 24px;border-left:1px solid #f0f2f6}.sa .sa-trb .sa-out .w{grid-column:1 / -1}}
  .sa .sa-lg i.pv{border-top:1.5px dashed #b45309}
  .sa .sa-tl{display:flex;flex-direction:column;min-width:0;border:1px solid #e8ebf1;border-radius:12px;overflow:hidden;height:420px}.sa .sa-tlh{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-bottom:1px solid #eef0f4;font-size:12px;color:#4a5470}.sa .sa-tlh>span:first-child{font-weight:600;color:#14224a}.sa .sa-mlg{display:flex;gap:10px;flex-wrap:wrap;font-size:11px;color:#6d7794}.sa .sa-mlg span{display:inline-flex;align-items:center;gap:4px}.sa .sa-mlg i{width:8px;height:8px;border-radius:50%;display:inline-block}
  .sa .sa-tlb{overflow:auto;flex:1}.sa .sa-tli{display:grid;grid-template-columns:10px minmax(0,1fr) auto;gap:10px;align-items:center;width:100%;padding:8px 12px;border:0;border-bottom:1px solid #f2f4f7;background:#fff;font:inherit;text-align:left;cursor:pointer}.sa .sa-tli:hover{background:#f7f9fc}.sa .sa-tli>i{width:10px;height:10px;border-radius:50%}.sa .sa-tli b{display:block;font-size:13px;font-weight:600;color:#14224a}.sa .sa-tli em{display:block;font-style:normal;font-size:11.5px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sa .sa-tli .m{text-align:right;white-space:nowrap}.sa .sa-tli .m small{display:block;font-size:10.5px;color:#8a93a8}
  .sa .sa-tabs{margin:0!important;position:sticky;top:56px;z-index:6;background:#fff;box-shadow:0 -8px 0 #fff}.sa .sa-tab{display:flex;flex-direction:column;gap:var(--c5-gap,16px)}.sa .sa-tab>.sa-ctx{align-self:flex-start;margin:0}
  .sa .sa-c,.sa tr[id]{scroll-margin-top:118px}@media (max-width:900px){.sa .sa-tabs{position:static}.sa .sa-c,.sa tr[id]{scroll-margin-top:16px}}
  @media (max-width:640px){.sa #sa-att thead{display:none!important}.sa #sa-att table,.sa #sa-att tbody,.sa #sa-att tr,.sa #sa-att td{display:block!important;width:auto!important;border:0!important;padding:2px 0!important;text-align:left!important;background:none!important}.sa #sa-att tr{padding:10px 0!important;border-bottom:1px solid #f0d6d3!important}.sa #sa-att td::before{display:none!important}.sa #sa-att .sa-tw{border:0}}.sa .sa-hl{box-shadow:0 0 0 2px #4f86ef!important;transition:box-shadow .3s}.sa tr.sa-hl td{background:#eef3fd!important}
  .sa .sa-nl{border:0;background:none;padding:0;font:inherit;font-weight:600;color:#14224a;cursor:pointer;text-align:left}.sa .sa-nl:hover{color:#163a7f;text-decoration:underline}
  .sa .c5-r{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.sa .sa-more{display:flex;justify-content:center;padding-top:2px}.sa .sa-dt td.sa-ra{width:1%}
  .sa .sa-sig{margin:2px 0 6px!important}.sa .sa-sig>div{gap:4px!important;padding:0 24px!important}.sa .sa-sig>div:first-child{padding-left:0!important}.sa .sa-sig b,.sa .sa-sig .sa-nl{font:600 18px Geist,Inter,sans-serif!important;color:#14224a}
  .sa .sa-gt{max-height:none!important}.sa .sa-avs .av{width:26px!important;height:26px!important;margin-left:-6px!important;border:2px solid #fff;box-sizing:border-box}.sa .sa-avs .av:first-child{margin-left:0!important}
  .sa .sa-mc{height:420px;box-sizing:border-box;padding:16px!important;gap:14px!important;overflow:auto;border-radius:12px}.sa .sa-mc .hd{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}.sa .sa-mc .hd>div{display:flex;flex-direction:column;gap:2px}.sa .sa-mc .hd b{font-size:15px;color:#14224a}.sa .sa-mc .hd span{font-size:12px;color:#6d7794}
  .sa .sa-mc .kv{display:grid;grid-template-columns:1fr 1fr;gap:12px 16px;padding:12px 0;border-top:1px solid #f0f2f6;border-bottom:1px solid #f0f2f6}.sa .sa-mc .kv>div{display:flex;flex-direction:column;gap:2px;align-items:flex-start}.sa .sa-mc .kv .l,.sa .sa-mc .ses .l{font-size:11.5px;color:#6d7794}.sa .sa-mc .kv b{font:600 18px Geist,Inter,sans-serif;color:#14224a}.sa .sa-mc .kv .sa-d,.sa .sa-mc .kv .sa-mu{font-size:11.5px}
  .sa .sa-mc .ses{display:flex;flex-direction:column;gap:6px}.sa .sa-mc .se{display:flex;gap:6px 14px;flex-wrap:wrap}.sa .sa-mc p{font-size:12.5px;color:#14224a}.sa .sa-mc .a{gap:8px}
  .sa .sa-tlh{padding:12px 16px!important;gap:8px!important}.sa .sa-tli{padding:10px 16px!important;gap:12px!important}
  .sa .sa-rev{display:flex;align-items:center;gap:12px;padding:8px 12px;border:1px dashed #c9d6ee;border-radius:12px;background:#f8faff;font-size:12px;font-weight:600;color:#4a5470}.sa .sa-rev>span:first-child{display:inline-flex;align-items:center;gap:6px}
  .sa .sa-stats{display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr))}.sa .sa-stats.four{--n:4}.sa .sa-stats.six{--n:6}.sa .sa-stats.three{--n:3}.sa .sa-stats.sm{--n:2}.sa .sa-stats.two{--n:2;max-width:560px}.sa .sa-stats.two b{font-size:30px}.sa .sa-stats.sa-ro{margin:6px 0 26px}.sa .sa-cvb{display:grid;grid-template-columns:minmax(80px,260px) 44px;gap:10px;align-items:center}.sa .sa-cvb b{text-align:right}.sa .sa-cvb .sbar{padding-bottom:0!important}.sa .sa-cvt td:first-child{width:90px}.sa .sa-bt2 td:first-child{white-space:nowrap}.sa .sa-stats.sm.three{--n:3}.sa .sa-stats>div{display:flex;flex-direction:column;gap:3px;padding:0 20px;border-left:1px solid #eef0f4;min-width:0}.sa .sa-stats>div:first-child{padding-left:0;border-left:0}.sa .sa-stats .l{font-size:11.5px;color:#6d7794;display:flex;align-items:center;gap:6px}.sa .sa-stats .l .sw{width:8px;height:8px;border-radius:2px;display:inline-block;flex:none}.sa .sa-stats b{font:600 20px Geist,Inter,sans-serif;color:#14224a}.sa .sa-stats b.neg{color:#c0322a}.sa .sa-stats .s{font-size:11.5px;color:#6d7794;line-height:1.45}.sa .sa-stats.sm b{font-size:17px}@media (max-width:900px){.sa .sa-stats,.sa .sa-stats.six{grid-template-columns:1fr 1fr;gap:12px}.sa .sa-stats>div{padding:0;border:0}}
  .sa .sa-stats.sm{padding-top:12px;border-top:1px solid #f0f2f6;margin-top:2px}
  .sa .sa-mv2{display:flex;flex-direction:column;gap:10px}.sa .sa-mv2 .r{display:grid;grid-template-columns:130px minmax(0,1fr) 56px;gap:12px;align-items:center}.sa .sa-mv2 .l{font-size:12px;color:#4a5470}.sa .sa-mv2 b{font-size:13px;color:#14224a;text-align:right}
  .sa .sa-mvb{display:flex;gap:2px;height:10px}.sa .sa-mvb i{display:block;height:100%;border-radius:3px;min-width:3px}
  .sa .sa-mvl{display:flex;gap:6px 14px;flex-wrap:wrap;font-size:11.5px;color:#4a5470}.sa .sa-mvl span{display:inline-flex;align-items:center;gap:5px}.sa .sa-mvl i{width:8px;height:8px;border-radius:2px;display:inline-block}.sa .sa-mvl b{color:#14224a}
  .sa .sa-fq2{display:flex;flex-direction:column;gap:10px}.sa .sa-fq2 .r{display:grid;grid-template-columns:76px minmax(0,1fr) 40px 64px;gap:10px;align-items:center;font-size:12px;color:#4a5470}.sa .sa-fq2 .bb{position:relative}.sa .sa-fq2 .bb .sbar{padding-bottom:0}.sa .sa-fq2 .pv{position:absolute;left:0;bottom:-5px;height:3px;border-radius:2px;background:#c9d2e4}.sa .sa-fq2 b{text-align:right;color:#14224a}.sa .sa-fq2 .sa-d{text-align:right}
  .sa .sa-lg2 i.pm{width:12px;height:3px;border-radius:2px;background:#c9d2e4;display:inline-block}
  .sa .sa-h4{font-size:13px;font-weight:600;color:#14224a;margin-bottom:10px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}.sa .sa-h4 .b2-seg{margin-left:auto}.sa .sa-who{display:inline-flex;align-items:center;gap:8px;white-space:nowrap}
  .sa .sa-bh2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;padding-top:14px;border-top:1px solid #f0f2f6}@media (max-width:1000px){.sa .sa-bh2{grid-template-columns:1fr}}.sa .sa-bh2>div{display:flex;flex-direction:column;gap:10px}
  .sa .sa-fs{display:flex;flex-direction:column;gap:10px}.sa .sa-fs .r{display:grid;grid-template-columns:130px minmax(0,1fr);gap:12px;align-items:center;font-size:12px;color:#4a5470}.sa .sa-fs .sbar.seg{height:10px}
  .sa .sa-r3c{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:var(--c5-gap,16px)}@media (max-width:1150px){.sa .sa-r3c{grid-template-columns:1fr}}
  .sa .sa-sw{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:8px;vertical-align:1px}.sa tr.sa-tot td{background:#fafbfd}
  .sa .sa-cols{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;height:190px;align-items:end;padding-top:18px}.sa .sa-cols .c{display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end;font-size:12px;color:#4a5470}.sa .sa-cols .bars{flex:1;width:100%;display:flex;align-items:flex-end;justify-content:center;gap:4px}.sa .sa-cols .bars span{width:34%;border-radius:4px 4px 0 0;position:relative}.sa .sa-cols .a{background:linear-gradient(180deg,#163a7f,#7f9fe0)}.sa .sa-cols .b{background:#dfe5f0}.sa .sa-cols em{position:absolute;top:-18px;left:50%;transform:translateX(-50%);font-style:normal;font-weight:600;font-size:12px;color:#14224a;white-space:nowrap}
  .sa .sa-cv{display:flex;flex-direction:column;gap:14px}.sa .sa-cv .r{display:grid;grid-template-columns:150px minmax(0,1fr) 44px;gap:4px 12px;align-items:center;font-size:12.5px;color:#14224a}.sa .sa-cv .r .sbar{padding-bottom:0}.sa .sa-cv .r b{text-align:right}.sa .sa-cv .r .c5-muted{grid-column:2 / -1;font-size:11.5px;color:#6d7794}
  .sa .sa-qc .sa-avs{margin-top:6px}.sa .sa-tag.qw{background:#fff4dc;color:#8a5a00}.sa .sa-tag.qg{background:#e3f5ec;color:#0b6b3e}.sa .sa-tag.qr{background:#fdecea;color:#b42318}.sa .sa-tag.qn{background:#eef1f6;color:#4a5470}
  .sa .sa-split{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:16px}.sa .sa-split>div{border:1px solid #e8ebf1;border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:4px}.sa .sa-split .l{font-size:12px;font-weight:600;color:#4a5470}.sa .sa-split b{font:600 28px Geist,Inter,sans-serif;color:#14224a}.sa .sa-split .s{font-size:12px;color:#6d7794}.sa .sa-split .sub{display:flex;flex-direction:column;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid #eef0f4}.sa .sa-split .sub>div{display:grid;grid-template-columns:110px minmax(0,1fr) 48px;gap:10px;align-items:center;font-size:12px;color:#4a5470}.sa .sa-split .sub .sbar{padding-bottom:0}.sa .sa-split .sub b{font-size:13px;text-align:right}.sa .sa-split .nd{margin-top:auto;font-size:11.5px;color:#8a93a8}@media (max-width:800px){.sa .sa-split{grid-template-columns:1fr}}
  .sa .sa-fun{display:grid;grid-template-columns:1fr 1fr;gap:24px}.sa .sa-fun .col{display:flex;flex-direction:column;gap:10px}.sa .sa-fun .st{display:grid;grid-template-columns:72px minmax(0,1fr) 48px;gap:10px;align-items:center;font-size:12px;color:#4a5470}.sa .sa-fun .bw{height:22px;background:#f1f4f9;border-radius:6px;overflow:hidden}.sa .sa-fun .bw span{display:block;height:100%;background:linear-gradient(90deg,#7f9fe0,#163a7f);border-radius:6px}.sa .sa-fun .st b{text-align:right;color:#14224a}.sa .sa-fun .ft{font-size:12px;color:#4a5470}.sa .sa-fun .ft b{color:#14224a}
  .sa .sa-ocg{display:grid;grid-template-columns:1fr 1fr;gap:var(--c5-gap,16px)}@media (max-width:1000px){.sa .sa-ocg{grid-template-columns:1fr}}.sa .sa-oc{gap:14px!important}.sa .sa-oc.on{border-color:#163a7f!important}.sa .sa-oc .hd{display:flex;gap:12px;align-items:flex-start}.sa .sa-oc .rk{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:8px;background:#eef1f7;font-weight:700;font-size:12px;color:#14224a}.sa .sa-oc .hd>div{flex:1;display:flex;flex-direction:column;gap:2px}.sa .sa-oc .hd b{font-size:14.5px;color:#14224a}.sa .sa-oc .hd>div span{font-size:12px;color:#6d7794}.sa .sa-oc .ft{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;font-size:12px}.sa .sa-oc .ft .a{display:flex;gap:8px;align-items:center}.sa .sa-oc .sa-evb{grid-template-columns:1fr;padding:12px;border-radius:10px;background:#f7f9fc}
  .sa .sa-vb{display:flex;flex-direction:column;gap:12px;padding-bottom:6px}.sa .sa-vb .r{display:grid;grid-template-columns:330px minmax(0,1fr) 150px;gap:14px;align-items:center;font-size:12.5px;color:#14224a}.sa .sa-vb .tr{position:relative;height:14px;border-radius:5px;background:#f1f4f9}.sa .sa-vb .tr i{position:absolute;left:0;top:0;bottom:0;border-radius:5px}.sa .sa-vb i.pool{background:#c9d6f2}.sa .sa-vb i.obs{background:#e07a72}.sa .sa-vb i.rec{background:#163a7f}.sa .sa-vb i.rng{background:repeating-linear-gradient(45deg,#7d9de0 0 4px,#bfd1f5 4px 8px);border-radius:0 5px 5px 0}.sa .sa-vb b{text-align:right;font-size:14px}@media (max-width:800px){.sa .sa-vb .r{grid-template-columns:1fr}}
  .sa .sa-xr{display:block;height:10px;border-radius:4px;background:#f1f4f9;margin-bottom:4px}.sa .sa-xr i{display:block;height:100%;border-radius:4px;background:#c9d6f2}.sa .sa-xr u{display:block;height:100%;border-radius:4px;background:#163a7f}
  .sa .sa-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--c5-gap,16px)}@media (max-width:900px){.sa .sa-tiles{grid-template-columns:1fr}}.sa .sa-tile .c5-hero b.neg{color:#c0322a!important}
  .sa .sa-r2b{grid-template-columns:minmax(0,.75fr) minmax(0,1.25fr)}.sa .sa-bn{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.sa .ov-tf{display:inline-flex;align-items:center;margin-left:8px;padding:1px 8px;border-radius:999px;background:#eef1f7;color:#4a5470;font-size:11px;font-weight:600;vertical-align:2px;white-space:nowrap}.sa #sa-beat td:first-child{white-space:nowrap}.sa #sa-beat td:nth-child(2){min-width:120px}.sa .sa-r2b .sa-cvt td:first-child{width:auto}.sa .sa-r2b .sa-cvb{grid-template-columns:minmax(60px,1fr) 40px}@media (max-width:1150px){.sa .sa-r2b{grid-template-columns:1fr}}
  .sa #sa-s3{display:flex;flex-direction:column}.sa .sa-mvg{flex:1;display:flex;flex-direction:column;border:1px solid #e8ebf1;border-radius:12px;overflow:hidden}.sa .sa-mvg .r{flex:1;display:grid;grid-template-columns:minmax(0,1.7fr) repeat(3,minmax(64px,.8fr));gap:12px;align-items:center;padding:10px 16px;border-top:1px solid #eef0f4;font-size:13px;color:#14224a;min-height:44px}.sa .sa-mvg .r:first-child{border-top:0}.sa .sa-mvg .hd{flex:none;min-height:0;background:#f7f8fb;font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#6d7794}.sa .sa-mvg .num{text-align:right;white-space:nowrap}.sa .sa-mvg .sg{display:flex;align-items:center;gap:10px;font-weight:600;min-width:0}.sa .sa-mvg .sg i{flex:none;width:8px;height:8px;border-radius:2px}.sa .sa-mvg .tot{background:#fafbfd;font-weight:600}
  @media (max-width:640px){.sa .sa-mvg .num{white-space:normal}.sa .sa-mvg .r{grid-template-columns:minmax(0,1.4fr) repeat(3,minmax(48px,.7fr));gap:8px;padding:10px 12px;font-size:12px}.sa .sa-mvg .hd{font-size:10px;letter-spacing:.03em}.sa .sa-mvg .sg{gap:6px}}
  .sa .sa-gl{display:flex;flex-direction:column;border:1px solid #e8ebf1;border-radius:12px;overflow:hidden}.sa .sa-gl .r{display:grid;gap:12px;align-items:center;padding:12px 16px;border-top:1px solid #eef0f4;font-size:13px;color:#14224a}.sa .sa-gl .r:first-child{border-top:0}.sa .sa-gl .hd{padding:10px 16px;background:#f7f8fb;font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#6d7794}.sa .sa-gl .num{text-align:right}.sa .sa-gl .c5-muted{display:block;font-size:11.5px;color:#6d7794;margin-top:3px}.sa .sa-gl .ml{display:none}.sa .sa-gl .tk{margin:2px 0}
  .sa .sa-cvg .r{grid-template-columns:56px 64px minmax(0,1fr)}.sa .sa-cvg .cv .c5-muted{white-space:normal}
  .sa .sa-bg .r{grid-template-columns:minmax(0,1.5fr) minmax(110px,1fr) 78px 104px}.sa .sa-bg .hd span{white-space:nowrap}.sa .sa-bg .nm b{white-space:nowrap}.sa .sa-bg .cvn,.sa .sa-bg .pot{white-space:nowrap}
  @media (max-width:640px){.sa .sa-bg .hd{display:none}.sa .sa-bg .r{grid-template-columns:1fr 1fr;grid-template-areas:'nm nm' 'cov cov' 'cvn pot';gap:10px 12px;align-items:start}.sa .sa-bg .nm{grid-area:nm}.sa .sa-bg .cov{grid-area:cov}.sa .sa-bg .cvn{grid-area:cvn;text-align:left}.sa .sa-bg .pot{grid-area:pot;text-align:left}.sa .sa-gl .ml{display:block;font-style:normal;font-size:10.5px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:#8a93a8;margin-bottom:3px}.sa .sa-cvg .r{grid-template-columns:48px 52px minmax(0,1fr);padding:12px}}
  .sa .sa-rev{display:flex;align-items:center;gap:12px;padding:8px 12px;border:1px dashed #c9d6ee;border-radius:12px;background:#f8faff;font-size:12px;font-weight:600;color:#4a5470}.sa .sa-rev>span:first-child{display:inline-flex;align-items:center;gap:6px}
  .sa .sa-pace2{display:flex;flex-direction:column;gap:12px;margin:6px 0 18px}.sa .sa-pace2 .trk{position:relative;height:14px;border-radius:7px;background:#edf1f7}.sa .sa-pace2 .trk i{position:absolute;left:0;top:0;bottom:0;border-radius:7px}.sa .sa-pace2 i.ac{background:linear-gradient(90deg,#7f9fe0,#163a7f)}.sa .sa-pace2 i.fc{background:repeating-linear-gradient(45deg,#c9d8f5 0 5px,#e3ebfa 5px 10px)}.sa .sa-pace2 u{position:absolute;top:-5px;bottom:-5px;width:2px;border-radius:2px}.sa .sa-pace2 u.ex{background:#14224a}.sa .sa-pace2 u.tg{background:#0b7a47}
  .sa .sa-pace2 .lb{display:flex;gap:6px 18px;flex-wrap:wrap;font-size:12px;color:#4a5470}.sa .sa-pace2 .lb span{display:inline-flex;align-items:center;gap:6px}.sa .sa-pace2 .lb b{color:#14224a}.sa .sa-pace2 .lb i{width:10px;height:10px;border-radius:3px;display:inline-block}.sa .sa-pace2 .lb i.ac{background:#163a7f}.sa .sa-pace2 .lb i.fc{background:#c9d8f5}.sa .sa-pace2 .lb i.ex{width:2px;height:12px;background:#14224a}.sa .sa-pace2 .lb i.tg{width:2px;height:12px;background:#0b7a47}
  .sa .sa-stats b.pos{color:#0b7a47}
  .sa .sa-dtl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.sa .sa-dti{display:flex;flex-direction:column;gap:6px;text-align:left;padding:14px;border:1px solid #e8ebf1;border-radius:12px;background:#fff;font:inherit;cursor:pointer}.sa .sa-dti:hover{border-color:#c9d6ee}.sa .sa-dti.on{border-color:#163a7f;box-shadow:inset 0 0 0 1px #163a7f}.sa .sa-dti .l{font-size:12px;font-weight:600;color:#4a5470}.sa .sa-dti b{font:600 20px Geist,Inter,sans-serif}.sa .sa-dti .s,.sa .sa-dti .m{font-size:11.5px;color:#6d7794}.sa .sa-dti .m b{font:inherit;font-weight:600;color:#14224a}.sa .sa-dti .sbar{padding-bottom:0}@media (max-width:700px){.sa .sa-dtl{grid-template-columns:1fr}}
  .sa .sa-cmb{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:28px}.sa .sa-cmb>.l{display:flex;flex-direction:column;gap:12px;min-width:0}.sa .sa-cmb>.r{padding-left:28px;border-left:1px solid #f0f2f6;min-width:0}@media (max-width:1100px){.sa .sa-cmb{grid-template-columns:1fr}.sa .sa-cmb>.r{padding:16px 0 0;border:0;border-top:1px solid #f0f2f6}}
  .sa .sa-dl{display:flex;flex-direction:column}.sa .sa-dl>div{display:grid;grid-template-columns:minmax(0,1fr) 150px;gap:12px;align-items:center;padding:12px 0;border-top:1px solid #f0f2f6;cursor:pointer}.sa .sa-dl>div:first-child{border-top:0}.sa .sa-dl>div.on{background:#eef3fd;margin:0 -8px;padding:12px 8px;border-radius:8px}.sa .sa-dl .t{display:flex;flex-direction:column;gap:2px;font-size:13px}.sa .sa-dl .v{display:flex;flex-direction:column;gap:4px;text-align:right}.sa .sa-dl .v .sbar{padding-bottom:0}.sa .sa-dl .c5-muted{font-size:11.5px;color:#6d7794}
  .sa .sa-mc2 .ar{fill:rgba(22,58,127,.08)}.sa .sa-mc2 .an{font:600 11.5px Inter,sans-serif}.sa .sa-mc2 .an.f{fill:#4f86ef}.sa .sa-mc2 .an.t{fill:#14224a}.sa .sa-mc2 .an.a{fill:#163a7f}.sa .sa-mc2 .xl{font-size:11px}
  .sa .sa-cg{display:grid;grid-template-columns:minmax(0,2fr) minmax(220px,1fr);gap:28px;align-items:center}.sa .sa-ct{padding-left:24px;border-left:1px solid #f0f2f6}.sa .sa-stats.col{grid-template-columns:1fr;gap:16px}.sa .sa-stats.col>div{padding:0;border:0}@media (max-width:900px){.sa .sa-cg{grid-template-columns:1fr}.sa .sa-ct{padding:0;border:0}}
  .sa .sa-brg{display:flex;flex-direction:column;gap:8px;margin:4px 0 14px}.sa .sa-brg .r{display:grid;grid-template-columns:160px minmax(0,1fr) 90px;gap:12px;align-items:center;font-size:12px;color:#4a5470}.sa .sa-brg .trk{position:relative;height:14px}.sa .sa-brg .trk i{position:absolute;top:0;bottom:0;left:0;border-radius:4px}.sa .sa-brg i.base{background:#c9d6f2}.sa .sa-brg i.now{background:#163a7f}.sa .sa-brg i.up{background:#5cb88e}.sa .sa-brg i.dn{background:#e07a72}.sa .sa-brg b{text-align:right;color:#14224a}
  .sa .sa-dl3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.sa .sa-dl3>div{display:grid;grid-template-columns:10px minmax(0,1fr) auto;gap:4px 10px;align-items:start;padding:12px;border:1px solid #e8ebf1;border-radius:12px;cursor:pointer}.sa .sa-dl3>div.on{border-color:#163a7f}.sa .sa-dl3 .sw{width:10px;height:10px;border-radius:3px;margin-top:4px;background:#c9d2e4}.sa .sa-dl3 .sw.up{background:#5cb88e}.sa .sa-dl3 .sw.dn{background:#e07a72}.sa .sa-dl3>div>div{display:flex;flex-direction:column;gap:2px;font-size:13px}.sa .sa-dl3 .c5-muted{font-size:11.5px;color:#6d7794}.sa .sa-dl3>div>.c5-muted:last-child{grid-column:2 / -1}@media (max-width:800px){.sa .sa-dl3{grid-template-columns:1fr}}
  .sa .sa-wf{display:flex;flex-direction:column}.sa .sa-wf .r,.sa .sa-wf>div{display:grid;grid-template-columns:minmax(200px,1fr) minmax(0,1.6fr) 90px;gap:16px;align-items:center;padding:10px 0;border-top:1px solid #f0f2f6;font-size:13px}.sa .sa-wf>div:first-child{border-top:0}.sa .sa-wf>div.sa-sel{cursor:pointer}.sa .sa-wf>div.on{background:#eef3fd;border-radius:8px}.sa .sa-wf .l{display:flex;flex-direction:column;gap:2px;min-width:0}.sa .sa-wf .l .c5-muted{font-size:11.5px;color:#6d7794}.sa .sa-wf .trk{position:relative;height:14px;background:#f5f7fb;border-radius:4px}.sa .sa-wf .trk i{position:absolute;top:0;bottom:0;border-radius:4px}.sa .sa-wf i.base{background:#c9d6f2}.sa .sa-wf i.now{background:#163a7f}.sa .sa-wf i.up{background:#5cb88e}.sa .sa-wf i.dn{background:#e07a72}.sa .sa-wf b.num{text-align:right}@media (max-width:700px){.sa .sa-wf>div{grid-template-columns:1fr 70px}.sa .sa-wf .trk{grid-column:1 / -1;grid-row:2}}
  .sa .sa-dgh{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.sa .sa-dbk{background:#fff}.sa .sa-dbk .r{grid-template-columns:minmax(0,1.4fr) repeat(3,minmax(60px,.8fr));padding:8px 12px}.sa .sa-dbk .hd{padding:8px 12px}
  .sa .sa-pst{margin-bottom:6px}.sa .sa-pst b{font-size:17px!important}.sa .sa-pqg{display:grid;grid-template-columns:22px minmax(0,1fr);grid-template-rows:auto auto;gap:6px}.sa .sa-pqg .gr{display:grid;grid-template-columns:1fr 1fr;gap:10px}.sa .sa-pqg .axy,.sa .sa-pqg .axx{font-size:11px;font-weight:600;color:#8a93a8;letter-spacing:.04em}.sa .sa-pqg .axy{writing-mode:vertical-rl;transform:rotate(180deg);display:flex;justify-content:space-between;align-items:center}.sa .sa-pqg .axx{grid-column:2;display:flex;justify-content:space-between}
  .sa .sa-pq{cursor:default!important;gap:3px!important}.sa .sa-pq .d{font-size:11px;color:#6d7794}.sa .sa-pq b{margin-top:4px}.sa .sa-pq .its{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.sa .sa-pq .its em{font-style:normal;font-size:11px;font-weight:600;color:#14224a;background:#fff;border:1px solid #e3e7ef;border-radius:6px;padding:2px 6px}.sa .sa-pq .its em.m{color:#6d7794}
  .sa-dm{display:flex;flex-direction:column;gap:14px;font-size:13px;color:#14224a}.sa-dm .sa-dgh{display:flex}.sa-dgc2{display:grid;grid-template-columns:1fr 1fr;gap:24px}.sa-dgc2>div{display:flex;flex-direction:column;gap:2px}.sa-dgc2 .l{font-size:11px;font-weight:600;color:#6d7794;text-transform:uppercase;letter-spacing:.05em;margin-bottom:6px}.sa-dgc2 .r{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-top:1px solid #f0f2f6}.sa-dgc2 .r .num{display:flex;gap:6px;align-items:baseline;white-space:nowrap}.sa-dgc2 small{color:#8a93a8;font-size:11px}@media (max-width:560px){.sa-dgc2{grid-template-columns:1fr}}.sa-dga{display:flex;gap:8px;flex-wrap:wrap}.sa-dmf{padding-top:14px;border-top:1px solid #f0f2f6}
  .sa .sa-avs{display:inline-flex;align-items:center;text-decoration:none}.sa .sa-avs .av,.sa .sa-avs .more{width:26px!important;height:26px!important;margin-left:-7px!important;border:2px solid #fff;box-sizing:border-box;flex:none}.sa .sa-avs>:first-child{margin-left:0!important}.sa .sa-avs .more{display:inline-grid;place-items:center;border-radius:50%;background:#eef1f7;color:#14224a;font-size:10.5px;font-weight:700}
  .sa .sa-mc .se{align-items:center;gap:10px}.sa .sa-mc .se .nm{font-size:12.5px;color:#14224a;font-weight:500}
  .sa .sa-aic{border:1px solid #ebe3fb!important;background:var(--ai-fill,linear-gradient(110deg,#f3edff 0%,#f8f1ff 45%,#fdf1e6 100%))!important}.sa .sa-aih{display:inline-grid;place-items:center;width:26px;height:26px;margin-right:10px;border-radius:8px;background:#fff;color:#7c4ddb;vertical-align:-5px;box-shadow:0 0 0 1px #ebe3fb}
  .sa .sa-aiq{margin:0;font-size:13.5px;line-height:1.5;color:#14224a}.sa .sa-aiq span{color:#5b6478}.sa .sa-aic .sa-tw{background:#fff;border-radius:12px}.sa .sa-aic .c5-t{background:#fff}
  .sa .sa-grp{display:flex;flex-direction:column;gap:var(--c5-gap,16px)}
  .sa .sa-foot{display:flex;gap:16px;flex-wrap:wrap;align-items:center;font-size:12px;color:#6d7794}
  `);
})();
