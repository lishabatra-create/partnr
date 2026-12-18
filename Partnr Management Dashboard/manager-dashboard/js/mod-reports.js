/* Reports & MIS (#/reports) — 23 Nov 2026 rebuild (brief: "Redesign Reports & MIS Module"): weekly + monthly reporting only (no daily reports).
   Report library of seven report types (Business, SE, Territory, Customer, Field Productivity & Beat Effectiveness [weekly], Product & Brand [monthly],
   Campaign [on demand / when a campaign completes]) · views: Weekly reports · Monthly reports · Report history · Generate report · Scheduled bundles.
   Data rules: every report is a snapshot of SE-level rows (same records and definitions as Sales Analytics: P.BI targets, outlook and findings);
   totals at every level are sums of SE rows; customer counts add up because each customer belongs to one SE; order-level breakdowns are scaled
   to the snapshot GMV. Visit/call attribution exists only for the 3-day log. Prototype only: schedules, generation and file export are simulated. */
(function () {
  const P = window.P, D = window.PD; if (!P) return;
  const esc = P.esc;
  const ic = (n, s = 14) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px;vertical-align:-2px;flex:none" `);
  const strip = (h) => String(h == null ? '' : h).replace(/<[^>]+>/g, '');

  /* ================= role + scope (configurable; hierarchy pending backend confirmation) ================= */
  const ROLE = {
    CM: { label: 'Cluster Manager', levels: ['cluster', 'city', 'store', 'se'], scope: () => P.scopeClusters().map((c) => c.id) },
    // Planned: senior leadership receives consolidated reports across the clusters and managers in its scope (levels: org → cluster → manager → city).
    LEAD: { label: 'Senior leadership (planned)', levels: ['org', 'cluster', 'manager', 'city'], scope: () => D.clusters.map((c) => c.id), planned: true },
  };
  const ME = { role: 'CM' };
  const authSes = () => { const cl = ROLE[ME.role].scope(); return D.ses.filter((s) => cl.includes(s.cluster)); };
  const LEVEL_L = { cluster: 'Cluster', city: 'City', store: 'Dark store', se: 'Sales Executive' };
  // System-managed schedules (set by an administrator; the CM cannot and does not need to schedule standard reports)
  // Report library (23 Nov brief: weekly + monthly only, plus on-demand; no daily reports)
  const KINDS = {
    biz: { l: 'Business Performance', d: 'Sales against target, change on the previous period, contribution by area and the gaps to close', w: 1, m: 1, i: 'rupee' },
    se: { l: 'SE Performance', d: 'Each SE’s sales, activity and conversion, linked to outcomes; who needs attention', w: 1, m: 1, i: 'users' },
    terr: { l: 'Territory Performance', d: 'Cities and dark stores against pace, declines, coverage gaps and the SEs responsible', w: 1, m: 1, i: 'pin' },
    cust: { l: 'Customer Performance', d: 'New, repeat, slipping and inactive customers, and what follow-ups achieved', w: 1, m: 1, i: 'userplus' },
    field: { l: 'Field Productivity & Beat Effectiveness', d: 'Planned vs completed visits, conversion, and low activity vs low effectiveness', w: 1, m: 0, i: 'route' },
    prod: { l: 'Product & Brand Performance', d: 'Top and bottom SKUs, brand share, growth, penetration and focus products', w: 0, m: 1, i: 'box' },
    camp: { l: 'Campaign Performance', d: 'Reach, conversion and outcomes for one campaign, once it has run', w: 0, m: 0, od: 1, i: 'megaphone' },
  };
  // delivery schedule confirmed by the user on 23 Nov (weekly: Mondays 8:00 AM for the completed week; monthly: 1st of the month 8:00 AM)
  const SCHED = { weekly: 'Mondays, 8:00 AM', monthly: '1st of every month, 8:00 AM' };
  const FREQ_L = { weekly: 'Weekly', monthly: 'Monthly', od: 'On demand' };
  const WEEKS = [['2–8 Nov 2026', new Date(2026, 10, 9, 8, 0), null, 6.86], ['26 Oct–1 Nov 2026', new Date(2026, 10, 2, 8, 0), 'w1', 25], ['19–25 Oct 2026', new Date(2026, 9, 26, 8, 0), 'w2', 20.6], ['12–18 Oct 2026', new Date(2026, 9, 19, 8, 0), 'w3', 14.6]];
  const MONTHS = [['October 2026', new Date(2026, 10, 1, 8, 0), null], ['September 2026', new Date(2026, 9, 1, 8, 0), 'm9']];

  /* ================= formatting ================= */
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const p2 = (n) => String(n).padStart(2, '0');
  const fD = (d) => `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`;
  const fDw = (d) => `${WD[d.getDay()]}, ${fD(d)}`;
  const fT = (d) => `${p2(d.getHours())}:${p2(d.getMinutes())}`;
  const fDT = (d) => `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}, ${fT(d)}`;
  const fNext = (d) => `${WD[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]} · ${fT(d)}`;
  const MONEY = { gmv: 1, partnr: 1 };
  const fK = (k, v) => (MONEY[k] ? P.inr(v) : P.num(Math.round(v || 0)));
  let DOC = 0; // 1 Dec user: report preview renders as a print document (plain words, no pills, bars or cards)
  const fV = (k, v) => `${v >= 0 ? '+' : '−'}${fK(k, Math.abs(v))}`;
  const pc = (x, d = 0) => (x == null || !isFinite(x) ? '—' : `${(x * 100).toFixed(d)}%`);
  const chg = (a, b) => (b ? (a - b) / b : null);
  const dl = (a, b, inv) => { const c = chg(a, b); if (c == null) return '<span class="rq-d fl">—</span>'; const up = c >= 0; if (DOC) return `<span class="rq-dw ${Math.abs(c) < 0.005 ? '' : (up !== !!inv) ? 'g' : 'r'}">${up ? '+' : '−'}${(Math.abs(c) * 100).toFixed(1)}%</span>`; return `<span class="rq-d ${Math.abs(c) < 0.005 ? 'fl' : (up !== !!inv) ? 'up' : 'dn'}">${up ? '▲' : '▼'} ${(Math.abs(c) * 100).toFixed(1)}%</span>`; };
  const hsh = (s) => (D.hash ? D.hash(s) : String(s).split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7));
  const cityName = (id) => ((D.cityById || {})[id] || {}).name || id;
  const storeName = (id) => (P.storeName ? P.storeName(id) : id);
  const clusterName = (id) => ((D.clusterById || {})[id] || {}).full || id;

  /* ================= targets / outlook (same definitions as Sales Analytics) ================= */
  const TGF = () => (P.BI && P.BI.TG) || [
    { k: 'gmv', l: 'Retail GMV', t: (s) => s.target.gmv / 1.15 }, { k: 'buyers', l: 'Active buying customers', uniq: 1, t: (s) => ((s.p.lm || {}).buyers || 0) * 1.08 },
    { k: 'newc', l: 'New customers', uniq: 1, t: (s) => s.target.newc / 1.15 }, { k: 'orders', l: 'Total orders', t: (s) => s.target.orders / 1.15 },
    { k: 'react', l: 'Reactivated customers', uniq: 1, t: (s) => s.target.react / 1.15 }, { k: 'partnr', l: 'Partnr brand GMV', t: (s) => s.target.partnr / 1.15 }];
  const MS = ['gmv', 'orders', 'buyers', 'newc', 'react', 'partnr', 'visitsP', 'visitsC', 'calls'];
  const CNT = { orders: 1, buyers: 1, newc: 1, react: 1, visitsP: 1, visitsC: 1, calls: 1 };
  // month-end outlook for one node: same formula as Sales Analytics outlook() (actual so far + recent daily run-rate × working days left;
  // unique-customer KPIs use last month's de-duplication ratio), evaluated at the snapshot's elapsed working days
  function olk(a, k, el, uniq) {
    const md = D.monthDays; const T = a.T[k] || 0; const mtd = a.mtd[k] || 0; const left = Math.max(0, md - el); const done = left <= 0.01;
    let proj; if (done) proj = mtd; else if (uniq) proj = mtd * (a.pmtd[k] > 0 && a.lm[k] > 0 ? Math.max(1, a.lm[k] / a.pmtd[k]) : md / Math.max(0.5, el) * 0.8); else proj = mtd + (a.l7[k] || 0) / 7 * left;
    const exp = T * Math.min(el, md) / md; return { T, mtd, exp, v: mtd - exp, pace: mtd / Math.max(1, exp), proj, pr: proj / Math.max(1, T), done };
  }

  /* ================= snapshot generation ================= */
  // src: how each SE value is read at generation time; f: seeded variation for older simulated reports (1 = live data at generation)
  function mkRows(src, seed) {
    const TG = TGF();
    return authSes().map((s) => {
      const f = seed ? 0.86 + (hsh(seed + s.id) % 27) / 100 : 1; const fp = 0.88 + (hsh((seed || 'cmp') + 'p' + s.id) % 25) / 100; // the synthetic comparison source is a flat ratio; vary it per SE so locations differ
      const r = { id: s.id, name: s.name, photo: s.photo, store: s.store, city: s.city, cluster: s.cluster, cur: {}, cmp: {}, mtd: {}, T: {}, l7: {}, lm: {}, pmtd: {} };
      const rd = (m, v) => (CNT[m] ? Math.round(v) : Math.round(v / 10) * 10);
      MS.forEach((m) => { r.cur[m] = rd(m, src.cur(s, m) * f); r.cmp[m] = rd(m, src.cmp(s, m) * fp); r.mtd[m] = rd(m, src.mtd(s, m) * f); r.l7[m] = rd(m, P.pv(s, m, 'l7') * f); r.lm[m] = rd(m, P.pv(s, m, 'lm')); r.pmtd[m] = rd(m, P.pv(s, m, 'pmtd')); });
      TG.forEach((x) => { r.T[x.k] = Math.round(x.t(s)); });
      return r; });
  }
  // order-record context per location (assisted share, top-10% customer concentration), copied into the snapshot
  function ordStats(rows, win) {
    const ids = new Set(rows.map((r) => r.id)); const O = D.orders.filter((o) => !o.kam && o.se && ids.has(o.se) && o.status !== 'Cancelled' && win(o));
    const node = (pred) => { const xs = O.filter(pred); const n = xs.length; const asst = xs.filter((o) => o.source === 'Assisted').length;
      const byM = {}; xs.forEach((o) => { byM[o.mech] = (byM[o.mech] || 0) + o.amount; }); const v = Object.values(byM).sort((a, b) => b - a); const top = Math.max(1, Math.ceil(v.length * 0.1)); const tot = v.reduce((a, b) => a + b, 0);
      return { n, asst: n ? asst / n : null, conc: tot ? v.slice(0, top).reduce((a, b) => a + b, 0) / tot : null }; };
    const out = { all: node(() => true) };
    P.uniq(rows.map((r) => r.city)).forEach((c) => { out[c] = node((o) => o.city === c); });
    P.uniq(rows.map((r) => r.store)).forEach((s) => { out[s] = node((o) => o.store === s); });
    return out;
  }
  // findings frozen from the shared engine (only for reports generated from live data in this session)
  function freezeBI(period) {
    if (!P.BI || !P.BI.run) return null;
    try { const b = P.BI.run(period);
      return { F: b.F.slice(0, 6).map((f) => ({ id: f.id, kpi: f.kpi, title: strip(f.title), impact: strip(f.impact), geo: f.geo || null, conf: f.conf || '' })),
        O: b.O.list.map((x) => ({ k: x.k, l: x.l, d: x.d, kind: x.kind, conf: x.conf, n: x.n, rec: x.rec, pri: x.pri, by: Object.fromEntries(Object.entries(P.groupBy(x.ms, (m) => m.store)).map(([k, v]) => [k, v.length])) })),
        os: b.os ? { parts: b.os.parts.map((p) => ({ k: p.k, l: p.l, n: p.n, s: p.s })), E: (b.os.E || []).map((e) => ({ t: e.t, l: e.l, r: e.r, b: e.b, cv: e.cv })) } : null };
    } catch (e) { console.error(e); return null; }
  }
  const scaleBI = (bi, seed) => (bi ? Object.assign({}, bi, { F: [], os: null, O: bi.O.map((x) => { const f = 0.8 + (hsh(seed + x.k) % 35) / 100; return Object.assign({}, x, { n: Math.round(x.n * f), rec: x.rec * f, by: Object.fromEntries(Object.entries(x.by).map(([k, v]) => [k, Math.round(v * f)])) }); }) }) : null);

  // A report record. Rows are built once (at generation) and kept; nothing re-reads live values afterwards.
  function build(o) {
    const src = {
      daily: { cur: (s, m) => P.pv(s, m, 'yday'), cmp: (s, m) => P.pv(s, m, 'lwfull'), mtd: (s, m) => P.pv(s, m, 'mtd') - P.pv(s, m, 'today') },
      today: { cur: (s, m) => P.pv(s, m, 'today'), cmp: (s, m) => P.pv(s, m, 'lwd'), mtd: (s, m) => P.pv(s, m, 'mtd') },
      // evening report of the current day (prototype 'Evening' view): today's close, provisional until EOD reports reconcile
      eve: { cur: (s, m) => P.pv(s, m, 'today') / Math.max(0.3, D.dayProgress), cmp: (s, m) => P.pv(s, m, 'lwd') / Math.max(0.3, D.dayProgress), mtd: (s, m) => P.pv(s, m, 'mtd') + P.pv(s, m, 'today') * (1 / Math.max(0.3, D.dayProgress) - 1) },
      weekly: { cur: (s, m) => P.pv(s, m, 'l7'), cmp: (s, m) => P.pv(s, m, 'l7prev'), mtd: (s, m) => (P.pv(s, m, 'mtd') - P.pv(s, m, 'today')) * o.el / 8 },
      monthly: { cur: (s, m) => P.pv(s, m, 'lm'), cmp: (s, m) => P.pv(s, m, 'lmprev'), mtd: (s, m) => P.pv(s, m, 'lm') },
    }[o.src];
    if (o.src === 'daily' && o.seed) src.mtd = (s, m) => (P.pv(s, m, 'mtd') - P.pv(s, m, 'today')) * o.el / 8;
    const rows = mkRows(src, o.seed);
    const win = { daily: (x) => x.daysAgo === 1, today: (x) => x.daysAgo === 0, eve: (x) => x.daysAgo === 0, weekly: (x) => x.daysAgo >= 1 && x.daysAgo <= 7, monthly: (x) => x.daysAgo >= 10 && x.daysAgo <= 40 }[o.src];
    return Object.assign({ status: 'Ready', genType: 'Scheduled', scope: { role: ME.role, clusters: ROLE[ME.role].scope() } }, o, { rows, ord: ordStats(rows, win) });
  }

  /* ================= report records (simulated schedule + a few on-demand runs) ================= */
  const S = (P.S.rq2 = P.S.rq2 || { list: null, v: {}, hf: { freq: 'all', kind: 'all', status: 'all' }, seq: 1, gen: null, file: null,
    bundle: { weekly: { biz: 1, se: 1, terr: 1, cust: 1, field: 1 }, monthly: { biz: 1, se: 1, terr: 1, cust: 1, prod: 1 } } }); // 23 Nov: every recurring report is generated automatically
  const scopeOf = (level, id) => ({ role: ME.role, clusters: ROLE[ME.role].scope(), level: level || 'cluster', id: id || ROLE[ME.role].scope()[0] });
  function mkRec(o) {
    const wk = o.freq === 'weekly' || (o.kind === 'camp' && o.pfreq === 'weekly');
    return Object.assign({ status: 'Ready', genType: 'Scheduled', lazy: true, type: wk ? 'weekly' : 'monthly', src: wk ? 'weekly' : 'monthly', curL: wk ? 'This week' : 'This month', cmpL: wk ? 'vs previous week' : 'vs previous month', el: wk ? 6.86 : D.monthDays, scope: scopeOf() }, o);
  }
  function seed() {
    const L = []; const bW = freezeBI('l7'), bM = freezeBI('lm');
    WEEKS.forEach(([lab, gen, sd, el], wi) => Object.keys(KINDS).filter((k) => KINDS[k].w && S.bundle.weekly[k]).forEach((k) => {
      const failed = false;
      L.push(mkRec({ id: `w${wi}-${k}`, kind: k, freq: 'weekly', period: { label: lab, i: wi }, genAt: gen, seed: sd ? sd + k : null, el, bi: sd ? scaleBI(bW, sd) : bW, status: failed ? 'Failed' : 'Ready', note: failed ? 'Customer data sync did not finish in time.' : '' })); }));
    MONTHS.forEach(([lab, gen, sd], mi) => Object.keys(KINDS).filter((k) => KINDS[k].m && S.bundle.monthly[k]).forEach((k) => {
      L.push(mkRec({ id: `m${mi}-${k}`, kind: k, freq: 'monthly', period: { label: lab, i: mi }, genAt: gen, seed: sd ? sd + k : null, bi: sd ? scaleBI(bM, sd) : bM })); }));
    // conditional campaign report: generated when the Diwali campaign completed
    L.push(mkRec({ id: 'c-diw', kind: 'camp', freq: 'monthly', camp: 'CMP-DIW', period: { label: 'October 2026', i: 0 }, genAt: new Date(2026, 10, 1, 8, 5), bi: bM }));
    // on-demand runs
    L.push(mkRec({ id: 'od-1', kind: 'se', freq: 'weekly', genType: 'On demand', se: 'SE-0217', scope: scopeOf('store', 'GGN'), period: { label: '2–8 Nov 2026', i: 0 }, genAt: new Date(2026, 10, 10, 11, 20), bi: bW }));
    L.push(mkRec({ id: 'od-2', kind: 'terr', freq: 'monthly', genType: 'On demand', scope: scopeOf('city', 'GGN'), period: { label: 'October 2026', i: 0 }, genAt: new Date(2026, 10, 9, 17, 45), bi: bM }));
    L.push(mkRec({ id: 'od-3', kind: 'camp', freq: 'weekly', pfreq: 'weekly', genType: 'On demand', camp: 'CMP-WB11', period: { label: '2–8 Nov 2026', i: 0 }, genAt: new Date(2026, 10, 9, 9, 30), bi: bW }));
    return L;
  }
  const all = () => { if (!S.list) S.list = seed(); return S.list; };
  const list = all;
  const rep = (id) => { const r = all().find((x) => x.id === id); if (r && r.lazy && r.status === 'Ready') { Object.assign(r, build(r)); r.lazy = false; } return r; };
  const ready = () => all().filter((r) => r.status === 'Ready').sort((a, b) => b.genAt - a.genAt);
  const latestOf = (kind, freq) => all().filter((r) => r.kind === kind && r.freq === freq && r.genType === 'Scheduled').sort((a, b) => b.genAt - a.genAt)[0];
  const latestReady = (kind, freq) => ready().find((r) => r.kind === kind && r.freq === freq && r.genType === 'Scheduled');

  /* ================= hierarchy (Cluster → City → Dark store → SE), totals = sums of SE rows ================= */
  function agg(rows) {
    const a = { cur: {}, cmp: {}, mtd: {}, T: {}, l7: {}, lm: {}, pmtd: {}, n: rows.length };
    ['cur', 'cmp', 'mtd', 'l7', 'lm', 'pmtd'].forEach((g) => MS.forEach((m) => { a[g][m] = P.sum(rows, (r) => r[g][m]); }));
    TGF().forEach((x) => { a.T[x.k] = P.sum(rows, (r) => r.T[x.k]); }); return a;
  }
  function tree(r) {
    if (r._tree) return r._tree;
    const nodes = {}; const mk = (id, level, name, rows, parent) => (nodes[id] = { id, level, name, rows, parent, a: agg(rows), kids: [] });
    const cl = r.scope.clusters[0]; const root = mk(cl, 'cluster', clusterName(cl), r.rows, null);
    Object.entries(P.groupBy(r.rows, (x) => x.city)).forEach(([c, xs]) => { const cn = mk(c, 'city', cityName(c), xs, root); root.kids.push(cn);
      Object.entries(P.groupBy(xs, (x) => x.store)).forEach(([s, ys]) => { const sn = mk(s, 'store', storeName(s), ys, cn); cn.kids.push(sn);
        ys.forEach((y) => { const se = mk(y.id, 'se', y.name, [y], sn); se.se = y; sn.kids.push(se); }); }); });
    r._tree = { root, nodes }; return r._tree;
  }
  const path = (n) => { const p = []; for (let x = n; x; x = x.parent) p.unshift(x); return p; };
  const desc = (n, level) => (n.level === level ? [n] : n.kids.reduce((a, k) => a.concat(desc(k, level)), []));
  const ordOf = (r, n) => (n.level === 'cluster' ? r.ord.all : n.level === 'se' ? r.ord[n.se.store] : r.ord[n.id]) || {};

  /* ================= derived figures for a node ================= */
  const isRev = (r) => r.type !== 'daily';
  const perT = (r, a, k) => (a.T[k] || 0) * (r.type === 'weekly' ? 7 / D.monthDays : r.type === 'monthly' ? 1 : 1 / D.monthDays); // target for the report period
  const status = (pace) => (pace >= 1 ? ['Ahead', 'g'] : pace >= 0.95 ? ['On pace', 'g'] : pace >= 0.8 ? ['Behind', 'w'] : ['Well behind', 'r']);
  const paceOf = (r, n) => (isRev(r) && r.type === 'monthly' ? n.a.cur.gmv / Math.max(1, perT(r, n.a, 'gmv')) : olk(n.a, 'gmv', r.el).pace);
  const PILL = { g: 'green', w: 'yellow', r: 'red' };
  const tag = (t, k) => (DOC ? `<span class="rq-dw ${k || ''}">${t}</span>` : PILL[k] ? `<span class="c5-pill ${PILL[k]}">${t}</span>` : `<span class="rq-tag ${k || ''}">${t}</span>`);
  const bar = (v, max, k) => `<span class="rq-bar ${k || ''}"><i style="width:${Math.max(2, Math.min(100, v / Math.max(1e-9, max) * 100)).toFixed(1)}%"></i></span>`;

  // exceptions for a node: rules on the snapshot rows + the frozen Sales Analytics findings (cluster level)
  const oppAt = (o, n) => { if (n.level === 'cluster') return { n: o.n, rec: o.rec }; const st = n.level === 'store' ? [n.id] : n.level === 'se' ? [n.se.store] : n.kids.map((k) => k.id); const c = P.sum(st, (s) => o.by[s] || 0) * (n.level === 'se' ? 1 / Math.max(1, (n.parent || {}).kids.length) : 1); const tot = Math.max(1, P.sum(Object.values(o.by), (v) => v)); return { n: Math.round(c), rec: o.rec * c / tot }; };

  /* ================= UI building blocks (the app's own components) =================
     KPI tiles = P.kpiCard in the Command Centre band (c6-band / c6-kpis / c6-bt) with the AI insight on click; bars = Command Centre simpleBar;
     AI = the AI-gradient card (Sales Analytics "Recommended actions"); cards = cc5 + c5-h; tabs = P.tabs; tables = P.table / c5-t look;
     links = cc-va; status = c5-pill; change = rq-d (same colours as sa-d). */
  const B = (x) => `<b>${x}</b>`;
  const tile = (o) => (P.kpiCard ? P.kpiCard(o).replace('cc5 c5-kpi s3', 'cc5 c5-kpi c6-bt') : '');
  const sbar = (o) => (DOC ? '' : P.ccx && P.ccx.simpleBar ? P.ccx.simpleBar(o) : '');
  const pkc = (t) => `<span class="c5-pkc">${t}</span>`;
  const chgTxt = (a, b) => { const c = chg(a, b); return c == null ? 'no comparison' : `${c >= 0 ? 'up' : 'down'} ${pc(Math.abs(c), 1)}`; };
  const tbl = (head, rows, foot, cls) => `<div class="rq-tw"><table class="rq-t ${cls || ''}"><thead><tr>${head.map((h) => `<th class="${/^#/.test(h) ? 'num' : ''}">${h.replace(/^#/, '')}</th>`).join('')}</tr></thead><tbody>${rows.join('') || `<tr><td colspan="${head.length}" class="rq-mu">No data for this selection.</td></tr>`}</tbody>${foot ? `<tfoot>${foot}</tfoot>` : ''}</table></div>`;
  const note = (t) => DOC ? `<p class="rq-dn">${t}</p>` : `<div class="rq-note">${ic('info', 13)}<span>${t}</span></div>`;
  const stats = (xs) => DOC ? tbl(['Group', '#SEs', 'What it means'], xs.map((x) => `<tr><td>${x.l}</td><td class="num">${x.v} ${x.c || ''}</td><td>${(x.f || [])[0] || ''}</td></tr>`)) : `<div class="c6-kpis rq-k${Math.min(4, xs.length)}">${xs.map((x) => tile({ l: x.l, icon: x.i || 'activity', v: x.v, chip: x.c || '', bar: x.bar || '', foot: x.f || [], ai: x.ai || `${B(x.l)}: ${B(x.v)}.`, aiMore: x.more || '' })).join('')}</div>`;
  const sharec = (v, max, lab) => DOC ? `<td class="num">${lab}</td>` : `<td class="rq-shc">${sbar({ v: Math.max(0, Math.min(1, v / Math.max(1e-9, max))) })}<small>${lab}</small></td>`;
  const stTag = (ach) => { const s = status(ach); return tag(s[0], s[1]); };
  const sesOf = (n) => desc(n, 'se').map((x) => x.se);
  const seInfo = (row) => D.seById[row.id] || {};
  const nameOf = (r) => (r.kind === 'camp' ? `${KINDS.camp.l} – ${(campOf(r) || {}).name || ''}` : `${KINDS[r.kind].l} – ${FREQ_L[r.freq]}, ${r.period.label}`);
  const scopeTxt = (r) => (r.kind === 'camp' ? 'All campaign areas' : r.se ? `${(D.seById[r.se] || {}).name || r.se} · ${storeName((D.seById[r.se] || {}).store)}` : r.scope.level === 'cluster' ? `${clusterName(r.scope.id)}` : r.scope.level === 'city' ? cityName(r.scope.id) : storeName(r.scope.id));
  const campOf = (r) => (D.campaigns || []).find((c) => c.id === r.camp);
  const nodeOf = (r) => { const T = tree(r); if (r.se && T.nodes[r.se]) return T.nodes[r.se]; return T.nodes[r.scope.id] || T.root; };
  const prevSame = (r) => all().filter((x) => x.kind === r.kind && x.freq === r.freq && x.status === 'Ready' && x.genType === 'Scheduled' && x.genAt < r.genAt).sort((a, b) => b.genAt - a.genAt).map((x) => rep(x.id))[0] || null;
  const scopeMechs = (n) => { const st = new Set(desc(n, 'store').map((s) => s.id)); const se = n.level === 'se' ? n.se.id : null; return D.mechanics.filter((m) => st.has(m.store) && (!se || m.se === se) && !m.unmapped); };
  const winOrders = (r, n) => { const st = new Set(desc(n, 'store').map((s) => s.id)); const se = n.level === 'se' ? n.se.id : null; const w = r.type === 'weekly' ? (o) => o.daysAgo >= 1 && o.daysAgo <= 7 : (o) => o.daysAgo >= 10 && o.daysAgo <= 40;
    return D.orders.filter((o) => !o.kam && o.status !== 'Cancelled' && st.has(o.store) && (!se || o.se === se) && w(o)); };
  const geoTable = (r, n, opt = {}) => {
    if (n.level === 'se') return '';
    const v = (S.v[r.id] = S.v[r.id] || { open: {} }); const open = v.open; const tot = Math.max(1, n.a.cur.gmv); const maxG = Math.max(1, ...n.kids.map((k) => k.a.cur.gmv));
    const row = (k, depth) => { const pt = perT(r, k.a, 'gmv'); const ach = k.a.cur.gmv / Math.max(1, pt); const ex = !DOC && k.level !== 'se' && k.level !== 'store' && k.kids.length;
      const nm = `<div class="rq-nm" style="padding-left:${depth * 20}px">${ex ? `<button type="button" class="rq-ex" data-act="rqOpen" data-v="${esc(k.id)}" aria-expanded="${!!open[k.id]}" aria-label="${open[k.id] ? 'Collapse' : 'Expand'} ${esc(k.name)}">${ic(open[k.id] ? 'down' : 'right', 13)}</button>` : '<span class="rq-exs"></span>'}<span><b>${esc(k.name)}</b><small>${k.level === 'city' ? `${k.kids.length} dark stores · ${k.a.n} SEs` : `${k.a.n} SEs`}</small></span></div>`;
      let h = `<tr class="${depth ? 'rq-sub' : ''}"><td>${nm}</td><td class="num">${P.inr(k.a.cur.gmv)}</td>${sharec(k.a.cur.gmv, maxG, pc(k.a.cur.gmv / tot))}<td class="num">${dl(k.a.cur.gmv, k.a.cmp.gmv)}</td><td class="num">${pc(ach)}</td><td class="num"><span class="${k.a.cur.gmv < pt ? 'neg' : 'pos'}">${fV('gmv', k.a.cur.gmv - pt)}</span></td>${opt.resp ? `<td>${opt.resp(k)}</td>` : ''}<td>${stTag(ach)}</td></tr>`;
      if (ex && open[k.id]) h += k.kids.map((c) => row(c, depth + 1)).join(''); return h; };
    const kidL = LEVEL_L[n.kids[0].level];
    return tbl([kidL, '#GMV', 'Share', `#${r.cmpL}`, '#Of target', '#Gap to target'].concat(opt.resp ? ['Responsible SEs'] : []).concat(['Status']), n.kids.map((k) => row(k, 0)));
  };
  const seRow = (r, x) => { const a = x.a; const s = seInfo(x.se); const conv = a.cur.orders / Math.max(1, a.cur.visitsC); const adh = a.cur.visitsC / Math.max(1, a.cur.visitsP); const pt = perT(r, a, 'gmv');
    return { x, a, s, conv, adh, ach: a.cur.gmv / Math.max(1, pt), pt, fu: (a.cur.newc + a.cur.react) / Math.max(1, a.cur.visitsC) * 10, growth: chg(a.cur.gmv, a.cmp.gmv), rr: (a.l7.gmv / 7) / Math.max(1, a.lm.gmv / D.monthDays) }; };
  const diag = (y, avgC) => { const act = y.adh >= 0.8, eff = y.conv >= avgC * 0.85; return act && eff ? ['On track', 'g', 'Keep the plan'] : act ? ['Low effectiveness', 'r', 'Coach the pitch and asking for the order'] : eff ? ['Low activity', 'w', 'Check attendance and beat-plan completion'] : ['Low on both', 'r', 'Review the beat plan and coach together']; };
  const devArea = (s) => { const q = s.quality || {}; return q.pitchPartnr != null && q.pitchPartnr < 0.4 ? 'Pitch Partnr products more often' : q.askOrder != null && q.askOrder < 0.55 ? 'Ask for the order on every visit' : q.shortVisits >= 4 ? 'Fewer very short visits' : 'Keep current approach'; };

  /* ================= report content (one function per report type; weekly = operational, monthly = strategic) ================= */
  function cBiz(r, n) {
    const a = n.a, wk = r.type === 'weekly', T = perT(r, a, 'gmv'), ach = a.cur.gmv / Math.max(1, T), aov = a.cur.gmv / Math.max(1, a.cur.orders), aov0 = a.cmp.gmv / Math.max(1, a.cmp.orders);
    const st = (n.level === 'store' || n.level === 'se' ? [n] : desc(n, 'store')).map((s) => ({ s, d: s.a.cur.gmv - s.a.cmp.gmv, ach: s.a.cur.gmv / Math.max(1, perT(r, s.a, 'gmv')), gap: perT(r, s.a, 'gmv') - s.a.cur.gmv }));
    const up = st.slice().sort((p, q) => q.d - p.d)[0], dn = st.slice().sort((p, q) => p.d - q.d)[0]; const risk = st.filter((x) => x.ach < 0.85).sort((p, q) => p.ach - q.ach); const gap = P.sum(st.filter((x) => x.gap > 0), 'gap');
    const b1 = a.cur.buyers, b0 = a.cmp.buyers, f1 = a.cur.orders / Math.max(1, b1), f0 = a.cmp.orders / Math.max(1, b0); const e1 = (b1 - b0) * f0 * aov0, e2 = b1 * (f1 - f0) * aov0, e3 = a.cur.gmv - a.cmp.gmv - e1 - e2;
    const pr = prevSame(r); const pn = pr ? tree(pr).nodes[n.id] : null; const recur = pn ? risk.filter((x) => { const q = tree(pr).nodes[x.s.id]; return q && q.a.cur.gmv < perT(pr, q.a, 'gmv') * 0.85; }) : [];
    const drivers = [['Buying customers', `${P.num(b0)} → ${P.num(b1)}`, e1], ['Orders per buyer', `${f0.toFixed(2)} → ${f1.toFixed(2)}`, e2], ['Average order value', `${P.inr(aov0)} → ${P.inr(aov)}`, e3]];
    return {
      exec: [`${esc(n.name)} sold ${B(P.inr(a.cur.gmv))} ${wk ? 'this week' : `in ${esc(r.period.label)}`}, ${pc(ach)} of target and ${chgTxt(a.cur.gmv, a.cmp.gmv)} ${esc(r.cmpL)}.`, `${risk.length ? `${risk.length} dark store${risk.length > 1 ? 's are' : ' is'} below 85% of target, ${P.inr(gap)} short in total.` : 'Every dark store is close to or above target.'}${!wk ? ` The main driver was ${drivers.slice().sort((p, q) => Math.abs(q[2]) - Math.abs(p[2]))[0][0].toLowerCase()}.` : ''}`],
      kpis: [
        { l: wk ? 'GMV vs expected' : 'GMV vs monthly target', i: 'rupee', v: P.inr(a.cur.gmv), c: pkc('/ ' + P.inr(T)), bar: sbar({ v: Math.min(1, ach), exp: 1 }), f: [`<b class="num ${ach < 0.95 ? 'neg' : ''}">${pc(ach)}</b> of target`] },
        { l: wk ? 'Change on last week' : 'Month-on-month growth', i: 'trendup', v: `${(chg(a.cur.gmv, a.cmp.gmv) || 0) >= 0 ? '+' : '−'}${pc(Math.abs(chg(a.cur.gmv, a.cmp.gmv) || 0), 1)}`, f: [`${P.inr(a.cmp.gmv)} ${wk ? 'last week' : 'previous month'}`] },
        { l: 'Orders', i: 'receipt', v: P.num(a.cur.orders), f: [`${dl(a.cur.orders, a.cmp.orders)} ${esc(r.cmpL)}`] },
        { l: 'Average order value', i: 'cart', v: P.inr(aov), f: [`${dl(aov, aov0)} ${esc(r.cmpL)}`] },
      ],
      analysis: `${n.level !== 'se' && n.level !== 'store' ? `<h4 class="rq-h4 rq-h4f">${wk ? 'Sales contribution by area' : 'Cluster, city and dark-store contribution'}</h4>${geoTable(r, n)}` : ''}${!wk ? `<h4 class="rq-h4">What drove the change ${esc(r.cmpL)}</h4>${tbl(['Driver', 'Movement', '#Effect on GMV'], drivers.map(([l, m, e]) => `<tr><td>${l}</td><td>${m}</td><td class="num"><b class="${e < 0 ? 'neg' : 'pos'}">${fV('gmv', e)}</b></td></tr>`), `<tr><td><b>Total change</b></td><td></td><td class="num"><b>${fV('gmv', a.cur.gmv - a.cmp.gmv)}</b></td></tr>`)}` : ''}`,
      insights: [
        up && up.d > 0 ? { t: `Biggest gain: ${esc(up.s.name)} (${fV('gmv', up.d)})`, d: `${chgTxt(up.s.a.cur.gmv, up.s.a.cmp.gmv)} ${esc(r.cmpL)}` } : null,
        dn && dn.d < 0 ? { t: `Biggest decline: ${esc(dn.s.name)} (${fV('gmv', dn.d)})`, d: `${chgTxt(dn.s.a.cur.gmv, dn.s.a.cmp.gmv)}; ${dn.s.a.cur.buyers < dn.s.a.cmp.buyers ? 'fewer customers bought' : 'customers bought less each'}` } : null,
        risk.length ? { t: `${risk.length} at-risk dark store${risk.length > 1 ? 's' : ''}: ${risk.slice(0, 3).map((x) => esc(x.s.name)).join(', ')}`, d: `below 85% of target; ${P.inr(P.sum(risk, 'gap'))} short` } : null,
        !wk && recur.length ? { t: `Recurring risk: ${recur.map((x) => esc(x.s.name)).join(', ')}`, d: `below 85% of target in both ${esc(pr.period.label)} and ${esc(r.period.label)}` } : null,
        { t: `Average order value ${chgTxt(aov, aov0)}`, d: `${P.inr(aov0)} → ${P.inr(aov)}` },
      ],
      detail: { t: 'All dark stores', h: ['Dark store', 'City', '#GMV', '#Orders', '#Avg order', '#Of target', `#${r.cmpL}`], rows: st.sort((p, q) => p.ach - q.ach).map((x) => `<tr><td><b>${esc(x.s.name)}</b></td><td>${esc(cityName(x.s.level === 'store' ? x.s.parent.id : x.s.se ? x.s.se.city : ''))}</td><td class="num">${P.inr(x.s.a.cur.gmv)}</td><td class="num">${P.num(x.s.a.cur.orders)}</td><td class="num">${P.inr(x.s.a.cur.gmv / Math.max(1, x.s.a.cur.orders))}</td><td class="num">${pc(x.ach)}</td><td class="num">${dl(x.s.a.cur.gmv, x.s.a.cmp.gmv)}</td></tr>`) },
      focus: [risk[0] ? { t: `Recovery plan for ${esc(risk[0].s.name)}`, d: `${pc(risk[0].ach)} of target, ${P.inr(risk[0].gap)} short` } : null, dn && dn.d < 0 && (!risk[0] || dn.s !== risk[0].s) ? { t: `Find out why ${esc(dn.s.name)} declined`, d: `${fV('gmv', dn.d)} ${esc(r.cmpL)}` } : null, recur[0] ? { t: `Escalate the recurring shortfall in ${esc(recur[0].s.name)}`, d: 'Two periods below 85% of target' } : null, e2 < 0 && Math.abs(e2) > Math.abs(e1) ? { t: 'Lift repeat ordering', d: 'Fewer orders per buyer cost the most GMV' } : null],
    };
  }

  function cSE(r, n) {
    const wk = r.type === 'weekly'; const ses = desc(n, 'se').map((x) => seRow(r, x)); const team = desc(n.level === 'se' ? n.parent : n, 'se').map((x) => seRow(r, x));
    const avgC = P.sum(team, (y) => y.a.cur.orders) / Math.max(1, P.sum(team, (y) => y.a.cur.visitsC)); const avgG = P.sum(team, (y) => y.a.cur.gmv) / Math.max(1, team.length);
    if (n.level === 'se') { const y = ses[0]; const d = diag(y, avgC); const rank = team.slice().sort((p, q) => q.ach - p.ach).findIndex((z) => z.x.id === y.x.id) + 1;
      return {
        exec: [`${esc(n.name)} sold ${B(P.inr(y.a.cur.gmv))} ${wk ? 'this week' : `in ${esc(r.period.label)}`}, ${pc(y.ach)} of target, ranked ${rank} of ${team.length} in ${esc(n.parent.name)}.`, `${d[0] === 'On track' ? 'Activity and conversion are both on track.' : `Diagnosis: ${d[0].toLowerCase()}. ${d[2]}.`}`],
        kpis: [{ l: 'GMV', i: 'rupee', v: P.inr(y.a.cur.gmv), c: pkc('/ ' + P.inr(y.pt)), bar: sbar({ v: Math.min(1, y.ach), exp: 1 }), f: [`<b class="num ${y.ach < 0.95 ? 'neg' : ''}">${pc(y.ach)}</b> of target`] }, { l: 'Visits completed', i: 'route', v: P.num(y.a.cur.visitsC), c: pkc('/ ' + P.num(y.a.cur.visitsP)), bar: sbar({ v: Math.min(1, y.adh) }), f: [`${pc(y.adh)} beat-plan adherence`] }, { l: 'Visit-to-order conversion', i: 'receipt', v: y.conv.toFixed(2), f: [`team ${avgC.toFixed(2)} orders per visit`] }, { l: 'New + reactivated', i: 'userplus', v: P.num(y.a.cur.newc + y.a.cur.react), f: [`${y.fu.toFixed(1)} per 10 visits`] }],
        analysis: `<h4 class="rq-h4 rq-h4f">Compared with the team average</h4>${tbl(['Measure', `#${esc(n.name)}`, '#Team average'], [['GMV', P.inr(y.a.cur.gmv), P.inr(avgG)], ['Orders', P.num(y.a.cur.orders), P.num(P.sum(team, (z) => z.a.cur.orders) / team.length)], ['Calls', P.num(y.a.cur.calls), P.num(P.sum(team, (z) => z.a.cur.calls) / team.length)], ['Visits completed', P.num(y.a.cur.visitsC), P.num(P.sum(team, (z) => z.a.cur.visitsC) / team.length)], ['Orders per visit', y.conv.toFixed(2), avgC.toFixed(2)], ['Beat-plan adherence', pc(y.adh), pc(P.sum(team, (z) => z.adh) / team.length)]].map(([l, p, q]) => `<tr><td>${l}</td><td class="num"><b>${p}</b></td><td class="num">${q}</td></tr>`))}`,
        insights: [{ t: d[0], d: d[2] }, { t: `GMV ${chgTxt(y.a.cur.gmv, y.a.cmp.gmv)} ${esc(r.cmpL)}` }, { t: `Development area: ${devArea(y.s)}`, d: 'From visit-quality checks' }],
        detail: null,
        focus: [d[0] !== 'On track' ? { t: d[2], d: d[0] } : null, y.ach < 0.9 ? { t: `Close the ${P.inr(Math.max(0, y.pt - y.a.cur.gmv))} gap to target`, d: `${pc(y.ach)} of target` } : null, { t: devArea(y.s) }],
      }; }
    const groups = { 'On track': [], 'Low effectiveness': [], 'Low activity': [], 'Low on both': [] }; ses.forEach((y) => { y.d = diag(y, avgC); groups[y.d[0]].push(y); });
    const attn = ses.filter((y) => y.d[0] !== 'On track' || y.ach < 0.8).sort((p, q) => p.ach - q.ach); const atT = ses.filter((y) => y.ach >= 1).length;
    const ranked = ses.slice().sort((p, q) => q.ach - p.ach); const improver = ses.slice().filter((y) => y.growth != null).sort((p, q) => q.growth - p.growth)[0];
    const sumA = { v: P.sum(ses, (y) => y.a.cur.visitsC), p: P.sum(ses, (y) => y.a.cur.visitsP) };
    return {
      exec: [`${ses.length} SEs sold ${B(P.inr(P.sum(ses, (y) => y.a.cur.gmv)))}; ${atT} at or above target.`, `${groups['Low effectiveness'].length} are busy but not converting, ${groups['Low activity'].length + groups['Low on both'].length} have low activity. ${attn.length} need attention.`],
      kpis: wk ? [{ l: 'GMV per SE', i: 'rupee', v: P.inr(avgG), f: [`${P.num(ses.length)} SEs`] }, { l: 'Visits completed', i: 'route', v: P.num(sumA.v), c: pkc('/ ' + P.num(sumA.p)), bar: sbar({ v: Math.min(1, sumA.v / Math.max(1, sumA.p)) }), f: [`${pc(sumA.v / Math.max(1, sumA.p))} beat-plan adherence`] }, { l: 'Visit-to-order conversion', i: 'receipt', v: avgC.toFixed(2), f: ['orders per completed visit'] }, { l: 'SEs needing attention', i: 'alert', v: P.num(attn.length), c: pkc(`/ ${ses.length}`), f: ['low activity, low conversion or below 80% of target'] }]
        : [{ l: 'At or above target', i: 'target', v: P.num(atT), c: pkc(`/ ${ses.length}`), bar: sbar({ v: atT / Math.max(1, ses.length) }), f: [`${pc(P.sum(ses, (y) => y.a.cur.gmv) / Math.max(1, P.sum(ses, (y) => y.pt)))} team achievement`] }, { l: 'Team GMV growth', i: 'trendup', v: `${(chg(n.a.cur.gmv, n.a.cmp.gmv) || 0) >= 0 ? '+' : '−'}${pc(Math.abs(chg(n.a.cur.gmv, n.a.cmp.gmv) || 0), 1)}`, f: [esc(r.cmpL)] }, { l: 'New + reactivated customers', i: 'userplus', v: P.num(n.a.cur.newc + n.a.cur.react), f: [`${P.num(n.a.cur.newc)} new · ${P.num(n.a.cur.react)} reactivated`] }, { l: 'SEs needing attention', i: 'alert', v: P.num(attn.length), c: pkc(`/ ${ses.length}`), f: ['below 80% of target or low activity'] }],
      analysis: `<h4 class="rq-h4 rq-h4f">Activity against outcomes</h4>${stats(Object.entries(groups).map(([k, xs]) => ({ l: k, i: k === 'On track' ? 'check' : 'users', v: P.num(xs.length), c: pkc(`/ ${ses.length} SEs`), bar: sbar({ v: xs.length / Math.max(1, ses.length) }), f: [{ 'On track': 'busy and converting', 'Low effectiveness': 'busy, few orders per visit', 'Low activity': 'converting, too few visits', 'Low on both': 'few visits and few orders' }[k]], ai: `${B(P.num(xs.length))} SEs: ${k.toLowerCase()}. ${xs.slice(0, 4).map((y) => esc(y.x.name)).join(', ')}${xs.length > 4 ? ' and others' : ''}.` })))}`,
      insights: [groups['Low effectiveness'][0] ? { t: `Busy but not converting: ${groups['Low effectiveness'].slice(0, 3).map((y) => esc(y.x.name)).join(', ')}`, d: `≥80% of planned visits but under ${(avgC * 0.85).toFixed(2)} orders per visit` } : null, ranked[0] ? { t: `Top performer: ${esc(ranked[0].x.name)} (${pc(ranked[0].ach)} of target)`, d: esc(storeName(ranked[0].x.se.store)) } : null, !wk && improver ? { t: `Most improved: ${esc(improver.x.name)}`, d: `GMV ${chgTxt(improver.a.cur.gmv, improver.a.cmp.gmv)} ${esc(r.cmpL)}` } : null, { t: `Follow-ups: ${(P.sum(ses, (y) => y.a.cur.newc + y.a.cur.react) / Math.max(1, sumA.v) * 10).toFixed(1)} new or reactivated customers per 10 visits` }],
      detail: wk ? { t: 'Individual SEs', h: ['SE', 'Dark store', '#GMV', '#Orders', '#Calls', '#Visits', '#Orders / visit', '#Adherence', '#New + react. / 10 visits', 'Diagnosis'], rows: ses.sort((p, q) => p.ach - q.ach).map((y) => `<tr><td><b>${esc(y.x.name)}</b></td><td>${esc(storeName(y.x.se.store))}</td><td class="num">${P.inr(y.a.cur.gmv)}</td><td class="num">${P.num(y.a.cur.orders)}</td><td class="num">${P.num(y.a.cur.calls)}</td><td class="num">${P.num(y.a.cur.visitsC)} / ${P.num(y.a.cur.visitsP)}</td><td class="num">${y.conv.toFixed(2)}</td><td class="num">${pc(y.adh)}</td><td class="num">${y.fu.toFixed(1)}</td><td>${tag(y.d[0], y.d[1])}</td></tr>`) }
        : { t: 'Rankings and development', h: ['#', 'SE', '#Of target', '#Share of team GMV', `#${r.cmpL}`, '#New', '#Reactivated', 'Recent run-rate', 'Development area'], rows: ranked.map((y, i) => `<tr><td class="rq-pn">${i + 1}</td><td><b>${esc(y.x.name)}</b><small>${esc(storeName(y.x.se.store))}</small></td><td class="num">${pc(y.ach)}</td><td class="num">${pc(y.a.cur.gmv / Math.max(1, n.a.cur.gmv), 1)}</td><td class="num">${dl(y.a.cur.gmv, y.a.cmp.gmv)}</td><td class="num">${P.num(y.a.cur.newc)}</td><td class="num">${P.num(y.a.cur.react)}</td><td>${y.rr >= 1.05 ? '<span class="pos">Improving</span>' : y.rr <= 0.9 ? '<span class="neg">Slowing</span>' : 'Steady'}</td><td>${esc(devArea(y.s))}</td></tr>`) },
      focus: attn.slice(0, 3).map((y) => ({ t: `${esc(y.x.name)}: ${y.d[2].toLowerCase()}`, d: `${y.d[0]} · ${pc(y.ach)} of target` })),
    };
  }

  function cTerr(r, n) {
    const wk = r.type === 'weekly'; const st = (n.level === 'store' ? [n] : desc(n, 'store')).map((s) => { const ms = D.mechanics.filter((m) => m.store === s.id && !m.unmapped); const vis = ms.filter((m) => m.lastVisitDays != null && m.lastVisitDays <= (wk ? 7 : 30)).length; const ver = ms.filter((m) => m.kyc === 'Verified').length || ms.length;
      return { s, ach: s.a.cur.gmv / Math.max(1, perT(r, s.a, 'gmv')), c: chg(s.a.cur.gmv, s.a.cmp.gmv), cov: vis / Math.max(1, ms.length), ms: ms.length, pen: s.a.cur.buyers / Math.max(1, ver), opp: (r.bi ? r.bi.O : []).reduce((t, o) => t + oppAt(o, s).rec, 0) }; });
    const resp = (k) => { const xs = desc(k, 'se').map((x) => seRow(r, x)).sort((p, q) => p.ach - q.ach).slice(0, 2); return xs.map((y) => `${esc(y.x.name)} <small class="rq-inl">${pc(y.ach)}</small>`).join(', '); };
    const dec = st.filter((x) => x.c != null && x.c < -0.1).sort((p, q) => p.c - q.c); const gaps = st.filter((x) => x.cov < 0.6).sort((p, q) => p.cov - q.cov); const rk = st.slice().sort((p, q) => q.ach - p.ach);
    const onP = st.filter((x) => x.ach >= 0.95).length;
    return {
      exec: [`${onP} of ${st.length} dark stores ${wk ? 'are on pace' : 'met 95% of target'} in ${esc(n.name)}.`, `${dec.length ? `${dec.length} declined by more than 10% ${esc(r.cmpL)}, led by ${esc(dec[0].s.name)}.` : 'No dark store declined by more than 10%.'}${gaps.length ? ` ${gaps.length} have weak coverage.` : ''}`],
      kpis: [{ l: wk ? 'Stores on pace' : 'Stores at target', i: 'store', v: P.num(onP), c: pkc(`/ ${st.length}`), bar: sbar({ v: onP / Math.max(1, st.length) }), f: ['95% of target or more'] }, { l: 'Declining stores', i: 'trenddn', v: P.num(dec.length), c: pkc(`/ ${st.length}`), f: [`down >10% ${esc(r.cmpL)}`] }, { l: wk ? 'Customers visited' : 'Active customer penetration', i: 'users', v: wk ? pc(P.sum(st, (x) => x.cov * x.ms) / Math.max(1, P.sum(st, 'ms'))) : pc(P.sum(st, (x) => x.s.a.cur.buyers) / Math.max(1, P.sum(st, (x) => x.ms))), f: [wk ? 'of mapped customers visited this week' : 'of mapped customers bought this month'] }, { l: 'Opportunity gap', i: 'target', v: P.inr(P.sum(st, 'opp')), f: ['est. recoverable (Sales Analytics rules)'] }],
      analysis: `<h4 class="rq-h4 rq-h4f">${wk ? 'GMV by city and dark store' : 'Territory growth and target achievement'}</h4>${n.level === 'store' ? '' : geoTable(r, n, { resp })}`,
      insights: [rk[0] ? { t: `Strongest: ${rk.slice(0, 2).map((x) => `${esc(x.s.name)} (${pc(x.ach)})`).join(', ')}` } : null, rk.length > 1 ? { t: `Weakest: ${rk.slice(-2).reverse().map((x) => `${esc(x.s.name)} (${pc(x.ach)})`).join(', ')}`, d: `responsible SEs: ${resp(rk[rk.length - 1].s)}` } : null, dec[0] ? { t: `Declining: ${dec.slice(0, 3).map((x) => `${esc(x.s.name)} (${pc(x.c, 1)})`).join(', ')}` } : null, gaps[0] ? { t: `Coverage gaps: ${gaps.slice(0, 3).map((x) => esc(x.s.name)).join(', ')}`, d: `fewer than 60% of mapped customers visited in the last ${wk ? '7' : '30'} days` } : null],
      detail: { t: 'Dark stores', h: ['Dark store', 'City', '#GMV', '#Of target', `#${r.cmpL}`, wk ? '#Visited' : '#Penetration', '#Mapped customers', '#Est. opportunity', 'Responsible SEs'], rows: st.sort((p, q) => p.ach - q.ach).map((x) => `<tr><td><b>${esc(x.s.name)}</b></td><td>${esc(cityName(x.s.parent ? x.s.parent.id : ''))}</td><td class="num">${P.inr(x.s.a.cur.gmv)}</td><td class="num">${pc(x.ach)}</td><td class="num">${dl(x.s.a.cur.gmv, x.s.a.cmp.gmv)}</td><td class="num">${pc(wk ? x.cov : x.pen)}</td><td class="num">${P.num(x.ms)}</td><td class="num">${P.inr(x.opp)}</td><td>${resp(x.s)}</td></tr>`) },
      focus: [rk.length ? { t: `Review ${esc(rk[rk.length - 1].s.name)} with ${resp(rk[rk.length - 1].s).replace(/<[^>]+>[^<]*<\/[^>]+>/g, '').replace(/ ,/g, ',')}`, d: `${pc(rk[rk.length - 1].ach)} of target` } : null, gaps[0] ? { t: `Close the coverage gap in ${esc(gaps[0].s.name)}`, d: `${pc(gaps[0].cov)} of customers visited` } : null, dec[0] && (!rk.length || dec[0].s !== rk[rk.length - 1].s) ? { t: `Check the decline in ${esc(dec[0].s.name)}`, d: `${pc(dec[0].c, 1)} ${esc(r.cmpL)}` } : null],
    };
  }

  function cCust(r, n) {
    const wk = r.type === 'weekly'; const ms = scopeMechs(n); const a = n.a; const byLife = P.groupBy(ms, (m) => m.life);
    const newly = ms.filter((m) => (m.life === 'new' || m.life === 'reactivated') && m.lastOrderDays != null && m.lastOrderDays <= 7);
    const due = ms.filter((m) => m.life === 'active' && m.lastOrderDays >= 10 && m.lastOrderDays < 21 && (m.orders90 || 0) >= 3);
    const miss = (r.bi ? r.bi.O : []).filter((o) => o.k === 'repeat').map((o) => oppAt(o, n))[0] || { n: 0, rec: 0 };
    const slip = ms.filter((m) => m.lastOrderDays >= 60 && m.lastOrderDays < 90); const hv = ms.filter((m) => m.potential === 'High' && (m.life === 'atrisk' || (m.lastOrderDays >= 30 && m.lastOrderDays < 90))).sort((p, q) => (q.gmv90 || 0) - (p.gmv90 || 0));
    const ids = new Set(ms.map((m) => m.id)); const I = D.interactions.filter((i) => ids.has(i.mech)); const oc = P.groupBy(I, (i) => (/Order/.test(i.outcome) ? 'Order placed' : /Interested|Follow/.test(i.outcome) ? 'Interested / follow-up' : 'No result'));
    const ret = Math.max(0, a.cur.buyers - a.cur.newc - a.cur.react); const retR = ret / Math.max(1, a.cmp.buyers);
    const O = winOrders(r, n); const F = a.cur.gmv / Math.max(1, P.sum(O, 'amount')); const mById = D.mechById || {}; const newG = P.sum(O.filter((o) => { const m = mById[o.mech]; return m && m.regDaysAgo != null && m.regDaysAgo <= 60; }), 'amount') * F;
    const inact = ms.filter((m) => m.lastOrderDays == null || m.lastOrderDays >= 90).length;
    const LL = D.lifeLabels || {}; const lifeRows = Object.keys(LL).length ? Object.keys(LL) : Object.keys(byLife);
    const hvRows = hv.slice(0, 10).map((m) => `<tr><td><b>${esc(m.name)}</b><small>${esc(storeName(m.store))}</small></td><td>${esc((D.seById[m.se] || {}).name || '—')}</td><td class="num">${m.lastOrderDays == null ? '—' : P.num(m.lastOrderDays) + ' days'}</td><td class="num">${P.inr(m.gmv90 || 0)}</td><td class="num">${P.inr(m.potVal || 0)}</td></tr>`);
    return wk ? {
      exec: [`${B(P.num(newly.length))} customers started or restarted buying this week; ${P.num(slip.length)} are close to becoming inactive.`, `${P.num(miss.n)} regulars missed their usual reorder (est. ${P.inr(miss.rec)}), and ${P.num(hv.length)} high-value customers are slowing down.`],
      kpis: [{ l: 'Newly activated', i: 'userplus', v: P.num(newly.length), f: ['first or returning order in the last 7 days'] }, { l: 'Due for repeat', i: 'refresh', v: P.num(due.length), f: ['regulars 10–20 days since last order'] }, { l: 'Missed reorders', i: 'alert', v: P.num(miss.n), f: [`est. ${P.inr(miss.rec)} recoverable`] }, { l: 'Becoming inactive', i: 'trenddn', v: P.num(slip.length), f: ['60–89 days since last order'] }],
      analysis: `<h4 class="rq-h4 rq-h4f">Follow-up outcomes</h4>${tbl(['Outcome', '#Customers contacted', 'Share'], ['Order placed', 'Interested / follow-up', 'No result'].map((k) => { const c = P.uniq((oc[k] || []).map((i) => i.mech)).length; const t = Math.max(1, P.uniq(I.map((i) => i.mech)).length); return `<tr><td>${k}</td><td class="num">${P.num(c)}</td>${sharec(c, t, pc(c / t))}</tr>`; }))}${note('Visit and call log covers the last 3 days in the prototype data.')}`,
      insights: [{ t: `${P.num(due.length)} regular customers are due to reorder this week`, d: 'a timely call usually brings the order forward' }, slip.length ? { t: `${P.num(slip.length)} customers will turn inactive within a month without contact` } : null, hv[0] ? { t: `Biggest high-value slowdown: ${esc(hv[0].name)}`, d: `${P.inr(hv[0].gmv90 || 0)} in the last 90 days; last order ${hv[0].lastOrderDays} days ago` } : null],
      detail: { t: 'High-value customers showing declining activity', h: ['Customer', 'SE', '#Last order', '#GMV last 90 days', '#Potential'], rows: hvRows },
      focus: [hv[0] ? { t: `Call the top ${Math.min(5, hv.length)} high-value customers who are slowing down`, d: hv.slice(0, 3).map((m) => esc(m.name)).join(', ') } : null, slip.length ? { t: `Visit the ${P.num(slip.length)} customers about to turn inactive` } : null, miss.n ? { t: `Plan reorder calls for ${P.num(miss.n)} overdue regulars` } : null],
    } : {
      exec: [`Active buyers ${chgTxt(a.cur.buyers, a.cmp.buyers)} to ${B(P.num(a.cur.buyers))}; ${pc(retR)} of last month’s buyers came back.`, `New customers brought ${P.inr(newG)} (${pc(newG / Math.max(1, a.cur.gmv))} of GMV); ${P.num(inact)} mapped customers are dormant.`],
      kpis: [{ l: 'Active buyers', i: 'users', v: P.num(a.cur.buyers), f: [`${dl(a.cur.buyers, a.cmp.buyers)} ${esc(r.cmpL)}`] }, { l: 'Retention', i: 'refresh', v: pc(retR), bar: sbar({ v: Math.min(1, retR) }), f: ['of last month’s buyers bought again'] }, { l: 'Reactivated', i: 'userplus', v: P.num(a.cur.react), f: [`${P.num(a.cur.newc)} new customers`] }, { l: 'Dormant customers', i: 'trenddn', v: P.num(inact), c: pkc(`/ ${P.num(ms.length)}`), f: ['no order in 90+ days'] }],
      analysis: `<h4 class="rq-h4 rq-h4f">Revenue from new and existing customers</h4>${tbl(['Customers', '#GMV', 'Share'], [['New (onboarded in the last 60 days)', newG], ['Existing', a.cur.gmv - newG]].map(([l, g]) => `<tr><td>${l}</td><td class="num">${P.inr(g)}</td>${sharec(g, a.cur.gmv, pc(g / Math.max(1, a.cur.gmv)))}</tr>`))}<h4 class="rq-h4">Customer stages now</h4>${tbl(['Stage', '#Customers', 'Share'], lifeRows.filter((k) => byLife[k]).map((k) => `<tr><td>${esc(LL[k] || k)}</td><td class="num">${P.num(byLife[k].length)}</td>${sharec(byLife[k].length, ms.length, pc(byLife[k].length / Math.max(1, ms.length)))}</tr>`))}${note('Stages are the customer lifecycle labels used across the app. A month-by-month movement history needs the backend’s customer snapshots.')}`,
      insights: [{ t: `New vs repeat: ${pc(a.cur.newc / Math.max(1, a.cur.buyers))} of buyers were new`, d: `${P.num(ret)} repeat buyers` }, { t: `${P.num(a.cur.react)} customers reactivated`, d: `${chgTxt(a.cur.react, a.cmp.react)} ${esc(r.cmpL)}` }, (byLife.atrisk || []).length ? { t: `${P.num(byLife.atrisk.length)} customers are at risk of lapsing` } : null],
      detail: { t: 'High-value customers showing declining activity', h: ['Customer', 'SE', '#Last order', '#GMV last 90 days', '#Potential'], rows: hvRows },
      focus: [retR < 0.8 ? { t: 'Improve retention', d: `${pc(retR)} of last month’s buyers came back` } : null, (byLife.atrisk || []).length ? { t: `Win-back plan for ${P.num(byLife.atrisk.length)} at-risk customers` } : null, inact ? { t: `Target the ${P.num(inact)} dormant customers in the next campaign` } : null],
    };
  }

  function cField(r, n) {
    const ses = desc(n, 'se').map((x) => seRow(r, x)); const a = n.a; const avgC = a.cur.orders / Math.max(1, a.cur.visitsC); ses.forEach((y) => { y.d = diag(y, avgC); });
    const ids = new Set(ses.map((y) => y.x.id)); const I = D.interactions.filter((i) => ids.has(i.se)); const meaningful = I.filter((i) => /Order|Interested|Follow/.test(i.outcome)).length;
    const E = r.bi && r.bi.os && n.level === 'cluster' ? r.bi.os.E : null; const parts = r.bi && r.bi.os && n.level === 'cluster' ? r.bi.os.parts : null;
    const beats = Object.values(D.beats || {}).filter((b) => ids.has(b.se)); const fu = beats.flatMap((b) => b.visits.filter((v) => /follow|reactivation|reorder/i.test(v.type || ''))); const fuDone = fu.filter((v) => v.status === 'done').length;
    const stores = (n.level === 'store' ? [n] : desc(n, 'store')).map((s) => ({ s, cov: s.a.cur.visitsC / Math.max(1, s.a.cur.visitsP) })).sort((p, q) => p.cov - q.cov);
    const hiLo = ses.filter((y) => y.adh >= 0.85 && y.conv < avgC * 0.8);
    return {
      exec: [`SEs completed ${B(pc(a.cur.visitsC / Math.max(1, a.cur.visitsP)))} of planned visits and placed ${avgC.toFixed(2)} orders per visit.`, `${ses.filter((y) => y.d[0] === 'Low effectiveness').length} SEs are active but not converting; ${ses.filter((y) => /Low activity/.test(y.d[0])).length} are not active enough. These need different help.`],
      kpis: [{ l: 'Visits completed', i: 'route', v: P.num(a.cur.visitsC), c: pkc('/ ' + P.num(a.cur.visitsP)), bar: sbar({ v: Math.min(1, a.cur.visitsC / Math.max(1, a.cur.visitsP)) }), f: [`${P.num(Math.max(0, a.cur.visitsP - a.cur.visitsC))} missed`] }, { l: 'Visit-to-order conversion', i: 'receipt', v: E ? pc(E[0].cv) : avgC.toFixed(2), f: [E ? 'of visited customers bought afterwards' : 'orders per completed visit'] }, { l: 'Call-to-order conversion', i: 'phone', v: E ? pc(E[1].cv) : '—', f: [E ? 'of connected customers bought afterwards' : 'available at cluster level'] }, { l: 'Orders influenced by SEs', i: 'users', v: parts ? pc(parts[0].s + parts[1].s) : pc(ordOf(r, n).asst), f: [parts ? 'placed by SE or after a visit/call' : 'placed by SEs'] }],
      analysis: `<h4 class="rq-h4 rq-h4f">Low activity or low effectiveness?</h4>${stats(['On track', 'Low effectiveness', 'Low activity', 'Low on both'].map((k) => { const xs = ses.filter((y) => y.d[0] === k); return { l: k, i: k === 'On track' ? 'check' : 'users', v: P.num(xs.length), c: pkc(`/ ${ses.length} SEs`), bar: sbar({ v: xs.length / Math.max(1, ses.length) }), f: [xs[0] ? xs[0].d[2] : '—'], ai: `${B(P.num(xs.length))} SEs: ${k.toLowerCase()}. Suggested intervention: ${xs[0] ? xs[0].d[2].toLowerCase() : 'none'}. ${xs.slice(0, 4).map((y) => esc(y.x.name)).join(', ')}` }; }))}
        <h4 class="rq-h4">Coverage by dark store</h4>${tbl(['Dark store', '#Planned', '#Completed', 'Completion', '#Orders / visit'], stores.map((x) => `<tr><td><b>${esc(x.s.name)}</b></td><td class="num">${P.num(x.s.a.cur.visitsP)}</td><td class="num">${P.num(x.s.a.cur.visitsC)}</td>${sharec(x.cov, 1, pc(x.cov))}<td class="num">${(x.s.a.cur.orders / Math.max(1, x.s.a.cur.visitsC)).toFixed(2)}</td></tr>`))}`,
      insights: [{ t: `${P.num(meaningful)} meaningful interactions (order, interest or follow-up agreed)`, d: `${pc(meaningful / Math.max(1, I.length))} of logged visits and calls · last 3 days of logs` }, hiLo[0] ? { t: `High activity, low conversion: ${hiLo.slice(0, 3).map((y) => esc(y.x.name)).join(', ')}`, d: 'they visit as planned but few visits end in orders' } : null, fu.length ? { t: `Follow-up visits completed: ${pc(fuDone / Math.max(1, fu.length))}`, d: `${P.num(fuDone)} of ${P.num(fu.length)} planned follow-up, reorder or reactivation visits` } : null, stores[0] && stores[0].cov < 0.75 ? { t: `Coverage gap: ${esc(stores[0].s.name)}`, d: `${pc(stores[0].cov)} of planned visits completed` } : null],
      detail: { t: 'SE activity and effectiveness', h: ['SE', 'Dark store', '#Visits', '#Adherence', '#Calls', '#Orders / visit', 'Diagnosis', 'Suggested intervention'], rows: ses.sort((p, q) => p.conv - q.conv).map((y) => `<tr><td><b>${esc(y.x.name)}</b></td><td>${esc(storeName(y.x.se.store))}</td><td class="num">${P.num(y.a.cur.visitsC)} / ${P.num(y.a.cur.visitsP)}</td><td class="num">${pc(y.adh)}</td><td class="num">${P.num(y.a.cur.calls)}</td><td class="num">${y.conv.toFixed(2)}</td><td>${tag(y.d[0], y.d[1])}</td><td>${esc(y.d[2])}</td></tr>`) },
      focus: [hiLo[0] ? { t: `Coach ${hiLo.slice(0, 2).map((y) => esc(y.x.name)).join(' and ')} on converting visits`, d: 'high activity, low conversion' } : null, ses.filter((y) => /Low activity/.test(y.d[0]))[0] ? { t: `Check beat-plan completion for ${ses.filter((y) => /Low activity/.test(y.d[0])).slice(0, 2).map((y) => esc(y.x.name)).join(' and ')}` } : null, stores[0] && stores[0].cov < 0.75 ? { t: `Re-plan beats in ${esc(stores[0].s.name)}` } : null],
      note: parts || E ? '' : 'Visit/call attribution is calculated for the full cluster only.',
    };
  }

  function cProd(r, n) {
    const O = winOrders(r, n); const F = n.a.cur.gmv / Math.max(1, P.sum(O, 'amount')); const K = {}; const buyers = new Set(O.map((o) => o.mech));
    O.forEach((o) => { const lt = P.sum(o.lines || [], (l) => l.qty * l.price) || 1; (o.lines || []).forEach((l) => { const x = K[l.sku] || (K[l.sku] = { id: l.sku, g: 0, u: 0, o: new Set(), c: new Set(), city: {} }); const g = l.qty * l.price / lt * o.amount * F; x.g += g; x.u += l.qty; x.o.add(o.id); x.c.add(o.mech); x.city[o.city] = (x.city[o.city] || 0) + g; }); });
    const sk = Object.values(K).map((x) => Object.assign(x, { s: D.skuById[x.id] || {} })).sort((p, q) => q.g - p.g); const tot = Math.max(1, P.sum(sk, 'g'));
    const br = Object.entries(P.groupBy(sk, (x) => x.s.brand || 'Other')).map(([b, xs]) => ({ b, g: P.sum(xs, 'g'), gr: (() => { const cur = P.sum(xs, (x) => x.s.gmv || 0), prv = P.sum(xs, (x) => x.s.prevGmv || 0); return chg(cur, prv); })() })).sort((p, q) => q.g - p.g);
    const partnr = (br.find((x) => x.b === 'Partnr') || { g: 0 }).g; const focus = (D.focusSkus || []).map((id) => K[id] ? K[id] : { id, g: 0, u: 0, o: new Set(), c: new Set(), s: D.skuById[id] || {} });
    const cities = P.uniq(O.map((o) => o.city));
    const skRow = (x) => `<tr><td><b>${esc(x.s.name || x.id)}</b><small>${esc(x.s.brand || '')}</small></td><td class="num">${P.inr(x.g)}</td><td class="num">${P.num(x.u)}</td><td class="num">${P.num(x.o.size)}</td><td class="num">${pc(x.c.size / Math.max(1, buyers.size), 1)}</td><td class="num">${x.s.growth != null ? `<span class="rq-d ${x.s.growth >= 0 ? 'up' : 'dn'}">${x.s.growth >= 0 ? '▲' : '▼'} ${Math.abs(x.s.growth).toFixed(1)}%</span>` : '—'}</td></tr>`;
    const head = ['SKU', '#GMV', '#Units', '#Orders', '#Buyer penetration', '#Month-on-month'];
    return {
      exec: [`${sk.length} SKUs sold in ${esc(r.period.label)}; the top 5 brought ${B(pc(P.sum(sk.slice(0, 5), 'g') / tot))} of product GMV.`, `Partnr is ${pc(partnr / tot)} of sales. ${sk[0] ? `${esc(sk[0].s.name || sk[0].id)} is the top SKU.` : ''}`],
      kpis: [{ l: 'SKUs sold', i: 'box', v: P.num(sk.length), f: [`${P.num(P.sum(sk, 'u'))} units`] }, { l: 'Partnr brand share', i: 'partnr', v: pc(partnr / tot), bar: sbar({ v: partnr / tot }), f: [`${P.inr(partnr)} GMV`] }, { l: 'Top SKU', i: 'star', v: sk[0] ? P.inr(sk[0].g) : '—', f: [sk[0] ? esc(sk[0].s.name || sk[0].id) : ''] }, { l: 'Focus products', i: 'target', v: P.inr(P.sum(focus, 'g')), f: [`${focus.length} SKUs · ${pc(P.sum(focus, 'g') / tot)} of GMV`] }],
      analysis: `<h4 class="rq-h4 rq-h4f">Brand contribution</h4>${tbl(['Brand', '#GMV', 'Share', '#Month-on-month'], br.slice(0, 8).map((x) => `<tr><td><b>${esc(x.b)}</b></td><td class="num">${P.inr(x.g)}</td>${sharec(x.g, br[0].g, pc(x.g / tot))}<td class="num">${x.gr == null ? '—' : dl(1 + x.gr, 1)}</td></tr>`))}
        <h4 class="rq-h4">Top and bottom SKUs</h4><div class="rq-fg"><div>${tbl(['Top 5'].concat(head.slice(1, 3)), sk.slice(0, 5).map((x) => `<tr><td><b>${esc(x.s.name || x.id)}</b></td><td class="num">${P.inr(x.g)}</td><td class="num">${P.num(x.u)}</td></tr>`))}</div><div>${tbl(['Bottom 5'].concat(head.slice(1, 3)), sk.slice(-5).reverse().map((x) => `<tr><td><b>${esc(x.s.name || x.id)}</b></td><td class="num">${P.inr(x.g)}</td><td class="num">${P.num(x.u)}</td></tr>`))}</div></div>
        ${n.level !== 'store' && cities.length > 1 ? `<h4 class="rq-h4">By city</h4>${tbl(['City', 'Top SKU', '#Partnr share'], cities.map((c) => { const t = sk.slice().sort((p, q) => (q.city[c] || 0) - (p.city[c] || 0))[0]; const ct = P.sum(sk, (x) => x.city[c] || 0); const pg = P.sum(sk.filter((x) => x.s.brand === 'Partnr'), (x) => x.city[c] || 0); return `<tr><td><b>${esc(cityName(c))}</b></td><td>${esc(t ? t.s.name || t.id : '—')}</td><td class="num">${pc(pg / Math.max(1, ct))}</td></tr>`; }))}` : ''}`,
      insights: [sk[0] ? { t: `${esc(sk[0].s.name || sk[0].id)} reached ${pc(sk[0].c.size / Math.max(1, buyers.size))} of buyers`, d: `${P.inr(sk[0].g)} GMV` } : null, br.filter((x) => x.gr != null).sort((p, q) => q.gr - p.gr)[0] ? (() => { const x = br.filter((y) => y.gr != null).sort((p, q) => q.gr - p.gr)[0]; return { t: `Fastest-growing brand: ${esc(x.b)}`, d: `${pc(x.gr, 1)} month on month` }; })() : null, focus.filter((x) => x.c.size / Math.max(1, buyers.size) < 0.05)[0] ? { t: `Low reach on focus products: ${focus.filter((x) => x.c.size / Math.max(1, buyers.size) < 0.05).map((x) => esc(x.s.name || x.id)).slice(0, 2).join(', ')}`, d: 'bought by fewer than 5% of buyers' } : null],
      detail: { t: 'Focus products', h: head, rows: focus.map(skRow) },
      focus: [focus.filter((x) => x.c.size / Math.max(1, buyers.size) < 0.05)[0] ? { t: 'Push the focus SKUs with low reach on next week’s beats' } : null, partnr / tot < 0.18 ? { t: 'Raise Partnr share towards the 18% target', d: `${pc(partnr / tot)} now` } : null, sk.length ? { t: `Check stock and pitch for the bottom SKUs`, d: sk.slice(-3).map((x) => esc(x.s.name || x.id)).join(', ') } : null],
      note: 'Month-on-month growth per SKU and brand comes from the catalogue’s cluster-level figures.',
    };
  }

  function cCamp(r) {
    const c = campOf(r) || {}; const f = c.funnel || [0, 0, 0, 0]; const money = /GMV/i.test(c.kpi || ''); const ach = (c.achieved || 0) / Math.max(1, c.target || 1);
    const others = (D.campaigns || []).filter((x) => x.id !== c.id && ['Active', 'Completed'].includes(x.status) && (x.funnel || [])[0]);
    const fmt = (v) => (money ? P.inr(v) : P.num(v));
    return {
      exec: [`${esc(c.name || '')} reached ${B(pc(f[1] / Math.max(1, f[0])))} of its ${P.num(f[0])} targeted customers and converted ${pc(f[3] / Math.max(1, f[1]))} of those reached.`, `${esc(c.kpi || 'Result')}: ${fmt(c.achieved || 0)} of the ${fmt(c.target || 0)} target (${pc(ach)}).`],
      kpis: [{ l: 'Targeted customers', i: 'users', v: P.num(f[0]), f: [`${esc(c.start || '')} – ${esc(c.end || '')}`] }, { l: 'Reached', i: 'route', v: P.num(f[1]), c: pkc(`/ ${P.num(f[0])}`), bar: sbar({ v: f[1] / Math.max(1, f[0]) }), f: [`${pc(f[1] / Math.max(1, f[0]))} of targeted`] }, { l: 'Converted', i: 'check', v: P.num(f[3]), bar: sbar({ v: f[3] / Math.max(1, f[1]) }), f: [`${pc(f[3] / Math.max(1, f[1]))} of reached`] }, { l: money ? 'Campaign-attributed GMV' : esc(c.kpi || 'Result'), i: money ? 'rupee' : 'target', v: fmt(c.achieved || 0), c: pkc('/ ' + fmt(c.target || 0)), bar: sbar({ v: Math.min(1, ach), exp: 1 }), f: [`${pc(ach)} of target`] }],
      analysis: `<h4 class="rq-h4 rq-h4f">Objective</h4><p class="rq-p">${esc(c.objective || c.desc || '')} · ${esc(c.offerTxt || c.offer || '')} · ${esc(c.status || '')}</p>
        <h4 class="rq-h4">Engagement and conversion</h4>${tbl(['Stage', '#Customers', 'Of targeted'], [['Targeted', f[0]], ['Reached', f[1]], ['Engaged (interested or ordered)', f[2]], ['Converted', f[3]]].map(([l, v]) => `<tr><td>${l}</td><td class="num">${P.num(v)}</td>${sharec(v, f[0], pc(v / Math.max(1, f[0])))}</tr>`))}
        <h4 class="rq-h4">Participating SEs</h4><p class="rq-p">${P.num(c.ses || (c.seIds || []).length)} SEs${(c.seIds || []).length ? `, including ${(c.seIds || []).slice(0, 6).map((id) => esc((D.seById[id] || {}).name || id)).join(', ')}` : ''}.</p>
        ${note(`Territory-wise results are not in the campaign data feed, so they are not shown. ${money ? 'GMV is attributed by the campaign system.' : 'This campaign is not measured in GMV, so no revenue is attributed.'}`)}`,
      insights: [{ t: `Biggest drop-off: ${f[1] / Math.max(1, f[0]) < f[3] / Math.max(1, f[1]) ? 'reaching customers' : 'converting reached customers'}` }, others[0] ? { t: `Compared with other campaigns: conversion ${pc(f[3] / Math.max(1, f[1]))} vs ${pc(P.sum(others, (x) => x.funnel[3]) / Math.max(1, P.sum(others, (x) => x.funnel[1])))} average` } : null],
      detail: { t: 'Campaign comparison', h: ['Campaign', 'Status', '#Reached', '#Conversion', '#Of target'], rows: [c].concat(others).map((x) => `<tr><td><b>${esc(x.name || '')}</b>${x.id === c.id ? '<small>this report</small>' : ''}</td><td>${esc(x.status || '')}</td><td class="num">${pc((x.funnel || [])[1] / Math.max(1, (x.funnel || [])[0]))}</td><td class="num">${pc((x.funnel || [])[3] / Math.max(1, (x.funnel || [])[1]))}</td><td class="num">${pc((x.achieved || 0) / Math.max(1, x.target || 1))}</td></tr>`) },
      focus: [f[1] / Math.max(1, f[0]) < 0.6 ? { t: 'Reach more of the targeted customers', d: `${P.num(f[0] - f[1])} not reached yet` } : null, f[3] / Math.max(1, f[1]) < 0.3 ? { t: 'Improve conversion of reached customers', d: 'review the offer pitch with SEs' } : null, ach < 1 && c.status === 'Active' ? { t: `Close the ${fmt(Math.max(0, (c.target || 0) - (c.achieved || 0)))} gap before ${esc(c.end || 'the end date')}` } : null],
    };
  }
  const CONTENT = { biz: cBiz, se: cSE, terr: cTerr, cust: cCust, field: cField, prod: cProd, camp: (r) => cCamp(r) };

  /* ================= report page (#/reports/<id>) ================= */

  /* ================= Reports & MIS page: one continuous scroll =================
     1 Header + actions · 2 Performance snapshot (Command Centre KPI band) · 3 AI performance insights (Customers & Opportunities insight panel)
     4 Weekly reports · 5 Monthly reports (compact report cards) · 6 Recent reports (Command Centre "Needs your decision" rows) → full history view */
  const ARR = ic('right', 12);
  const viewBtn = (r, nm) => `<button type="button" class="btn xs" data-act="rqDoc" data-v="${esc(r.id)}">${ic('eye', 13)}View</button><button type="button" class="btn xs" data-act="rqFile" data-v="${esc(r.id)}" data-f="pdf" aria-label="Download ${esc(nm)} as PDF" title="Download PDF">${ic('download', 13)}</button>`;
  // one clear headline figure per report type (taken from the report's own key metrics)

  // 2 · current performance context (month to date, same definitions as Sales Analytics; respects the City / Dark store filters)

  // 3 · up to three insights, each opening the report that explains it (prototype: rules on the latest report snapshots)
  // 23 Nov: short heading + max two-line description; no priority / category labels; secondary CTA (btn xs) as on Command Centre
  function insights() {
    const out = [];
    const wT = latestReady('terr', 'weekly'), wS = latestReady('se', 'weekly'), wC = latestReady('cust', 'weekly') || ready().find((x) => x.kind === 'cust' && x.freq === 'weekly'), wB = latestReady('biz', 'weekly');
    if (wT) { const r = rep(wT.id); const n = nodeOf(r); const st = desc(n, 'store').map((s) => ({ s, d: s.a.cur.gmv - s.a.cmp.gmv })); const dec = st.filter((x) => x.d < 0).sort((p, q) => p.d - q.d); const tot = -P.sum(dec, 'd');
      if (dec.length) { const top = dec.slice(0, 3); out.push({ h: `${top.length} dark store${top.length > 1 ? 's' : ''} drove ${pc(-P.sum(top, 'd') / Math.max(1, tot))} of the weekly decline`, b: `${top.map((x) => `${esc(x.s.name)} ${fV('gmv', x.d)}`).join(', ').replace(/, ([^,]*)$/, ' and $1')} against the previous week.`, cta: 'View territory report', id: r.id }); } }
    if (wS) { const r = rep(wS.id); const ses = desc(nodeOf(r), 'se').map((x) => seRow(r, x)); const avgC = P.sum(ses, (y) => y.a.cur.orders) / Math.max(1, P.sum(ses, (y) => y.a.cur.visitsC)); const busy = ses.filter((y) => y.adh >= 0.8 && y.conv < avgC * 0.85);
      if (busy.length) out.push({ h: `${busy.length} SEs visit well but convert below the team`, b: `They average under ${(avgC * 0.85).toFixed(2)} orders per visit. Coaching on conversion will help more than extra visits.`, cta: 'View SE Report', id: r.id }); }
    if (wC) { const r = rep(wC.id); const ms = scopeMechs(nodeOf(r)); const slip = ms.filter((m) => m.lastOrderDays >= 60 && m.lastOrderDays < 90).length; const hv = ms.filter((m) => m.potential === 'High' && (m.life === 'atrisk' || (m.lastOrderDays >= 30 && m.lastOrderDays < 90))).length;
      out.push({ h: `${P.num(hv)} high-value customers are buying less`, b: `Another ${P.num(slip)} could turn inactive within a month unless their SE visits them soon.`, cta: 'View Customer Report', id: r.id }); }
    if (out.length < 3 && wB) { const r = rep(wB.id); const a = nodeOf(r).a; out.push({ h: `Average order value ${chgTxt(a.cur.gmv / Math.max(1, a.cur.orders), a.cmp.gmv / Math.max(1, a.cmp.orders))}`, b: `Moved from ${P.inr(a.cmp.gmv / Math.max(1, a.cmp.orders))} to ${P.inr(a.cur.gmv / Math.max(1, a.cur.orders))} against the previous week, across all dark stores.`, cta: 'View Business Report', id: r.id }); }
    const xs = out.slice(0, 2); // 1 Dec user: two insights only
    if (!xs.length) return '';
    const cardH = (x) => `<div class="cx-oi2-c"><h3 class="cx-oi2-h">${x.h}</h3><p class="cx-oi2-b">${x.b}</p><button type="button" class="btn xs rq-oia" data-act="rqDoc" data-v="${esc(x.id)}">${esc(x.cta)}</button></div>`;
    return `<section class="cx-aid cx-oi cx-oi2 rq-ai"><div class="cx-aid-h">${ic('sparkle', 16)}<div class="t"><b class="cx-oi-t">AI performance insights</b><span class="cx-oi-s">From the latest weekly reports</span></div></div><div class="cx-oi2-g">${xs.map(cardH).join('')}</div></section>`;
  }

  // 4 / 5 · weekly and monthly reports as a simple table (23 Nov: cards replaced by the app's standard table)
  const KORD = (r) => Object.keys(KINDS).indexOf(r.kind);

  // the global period narrows Recent reports and Report history by the date a report was generated

  // 6 · recent reports (latest five in the period) → full history view

  // full history (separate view, P.table like My Team)

  /* 1 Dec user: one Reports card · Weekly | Monthly toggle · one collapsible group per week or month, newest open */
  const isoWk = (d) => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const dn = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dn); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y0) / 864e5 + 1) / 7); };
  const inGeoF = (r) => { if (r.kind === 'camp') return true; const geo = P.S.f || {}; const c = (geo.city || []), s = (geo.store || []); if (!c.length && !s.length) return true; const st = r.se ? (D.seById[r.se] || {}).store : r.scope.level === 'store' ? r.scope.id : null; const ct = r.scope.level === 'city' ? r.scope.id : st ? (D.storeById[st] || {}).city : null; return (!s.length || (st && s.includes(st))) && (!c.length || (ct && c.includes(ct))); };
  function library(freq) {
    const L = (S.lib2 = S.lib2 || { q: { weekly: '', monthly: '' }, open: {} });
    const wk = freq === 'weekly';
    const base = all().filter((r) => r.freq === freq && inGeoF(r));
    const q = (L.q[freq] || '').trim().toLowerCase();
    const rows = base.filter((r) => !q || `${KINDS[r.kind].l} ${scopeTxt(r)} ${r.period.label} ${(campOf(r) || {}).name || ''}`.toLowerCase().includes(q));
    const groups = {}; rows.forEach((r) => { (groups[r.period.label] = groups[r.period.label] || []).push(r); });
    const keys = Object.keys(groups).sort((a, b) => groups[a][0].period.i - groups[b][0].period.i);
    const first = keys[0];
    const srch = `<label class="tsearch rq-ls">${ic('search', 14)}<span class="sr">Search ${wk ? 'weekly' : 'monthly'} reports</span><input id="rq-lq-${freq}" data-in="rqLq" data-f="${freq}" value="${esc(L.q[freq] || '')}" placeholder="Search reports"></label>`;
    const rowH = (r) => { const sub = r.kind === 'camp' ? (campOf(r) || {}).name || '' : scopeTxt(r);
      const act = r.status === 'Ready' ? viewBtn(r, nameOf(r)) : r.status === 'Failed' ? `<span class="rq-dw r">Failed</span><button type="button" class="btn xs" data-act="rqRetry" data-v="${esc(r.id)}">${ic('refresh', 13)}Retry</button>` : '<span class="rq-mu">Generating…</span>';
      return `<div class="rq-gr ${r.status === 'Ready' ? 'click' : ''}" ${r.status === 'Ready' ? `data-act="rqDoc" data-v="${esc(r.id)}"` : ''}><span class="n"><b>${esc(KINDS[r.kind].l)}</b><em>${esc(sub)}</em></span>${r.genType === 'On demand' ? P.badge('On demand', 'mute', 1) : '<span></span>'}<span class="a">${act}</span></div>`; };
    const grpH = (k) => { const xs = groups[k].slice().sort((a, b) => ((a.genType === 'On demand') - (b.genType === 'On demand')) || KORD(a) - KORD(b) || b.genAt - a.genAt);
      const key = freq + k; const open = L.open[key] != null ? !!L.open[key] : k === first;
      const sch = xs.filter((r) => r.genType !== 'On demand').sort((a, b) => a.genAt - b.genAt)[0] || xs[0];
      const ready = xs.filter((r) => r.status === 'Ready');
      const ttl = wk ? `Week ${isoWk(new Date(sch.genAt.getTime() - 864e5))}` : esc(k);
      return `<div class="rq-grp ${open ? 'open' : ''}"><div class="rq-gh"><button type="button" class="rq-gt" data-act="rqLg" data-v="${esc(key)}" data-o="${open ? 1 : 0}" aria-expanded="${open}">${ic(open ? 'down' : 'right', 14)}<b>${ttl}</b>${wk ? `<span class="per">${esc(k)}</span>` : ''}<em>Ready ${esc(fD(sch.genAt))} · ${xs.length} report${xs.length > 1 ? 's' : ''}</em></button>${ready.length > 1 ? `<button type="button" class="btn xs" data-act="rqAll" data-v="${esc(k)}" data-n="${ready.length}">${ic('download', 13)}Download all</button>` : ''}</div>${open ? `<div class="rq-gb">${xs.map(rowH).join('')}</div>` : ''}</div>`; };
    const body = keys.length ? `<div class="rq-gl">${keys.map(grpH).join('')}</div>` : P.empty('No reports match', 'Change the search or the filters.', 'list');
    return `<section class="cc5 ov-c rq-c rq-lib" id="rq-${freq}"><div class="c5-h"><div class="c5-ht"><h3>${wk ? 'Weekly reports' : 'Monthly reports'}</h3></div><div class="c5-r">${srch}</div></div>${body}</section>`;
  }
  P.A.rqLg = (d) => { S.lib2.open[d.v] = d.o === '1' ? 0 : 1; };
  P.I.rqLq = (v, el) => { S.lib2.q[el.dataset.f] = v; };
  P.A.rqAll = (d) => { P.toast(`Downloaded ${d.n} reports for ${esc(d.v)} as one zip`); return false; };

  function home() {
    return `<div class="rq">${insights()}${library('weekly')}${library('monthly')}</div>`; // 1 Dec user: Weekly then Monthly, one below the other
  }

  // Page filters: City and Dark store on the library and history (they narrow history and prefill Generate). The report page has none: its geography is fixed when generated.
  if (P.PAGE_F) { try { Object.defineProperty(P.PAGE_F, 'reports', { configurable: true, enumerable: true, get: () => (P.R && P.R.name === 'reports' && P.R.arg ? [] : ['band', 'cohort', 'att']) }); } catch (e) { P.PAGE_F.reports = ['band', 'cohort', 'att']; } }
  // 23 Nov: same filter row as Command Centre; only City and Dark store apply to reports, so Performance band / Cohort / Attendance show but are disabled here
  const OFF_F = ['band', 'cohort', 'att'];
  P.after.push(() => { if (!P.R || P.R.name !== 'reports' || P.R.arg) return; OFF_F.forEach((k) => { const b = document.querySelector(`.fbar-main [data-id="f-${k}"]`); if (b) { b.disabled = true; b.classList.add('rq-off'); b.title = 'Not used by reports'; } }); });
  P.route('reports', {
    title: () => 'Reports & MIS', hdr2: true, filters: ['city', 'store'],
    crumbs: () => [['Business Intelligence'], ['Reports & MIS']],
    fbarStart: () => `<button type="button" class="btn sm primary" data-act="rqGenOpen">${ic('plus', 14)}Generate report</button>`, // 1 Dec user: the primary action sits just left of the filters
    render: (R) => (R.arg ? (S.pendDoc = R.arg, setTimeout(() => P.go('#/reports'), 0), home()) : home()),
  });
  // 1 Dec user: an old #/reports/<id> link lands on the library with that report's preview open
  P.after.push(() => { if (!S.pendDoc || !P.R || P.R.name !== 'reports' || P.R.arg) return; const id = S.pendDoc; S.pendDoc = null; P.S.modal = { n: 'rqDoc', v: id }; P.render(); });
  // 23 Nov: the library and history carry the same period picker as Command Centre / Sales Analytics; a report keeps its own period
  P.routes.reports.noPeriod = true; // 1 Dec user: reports carry their own week or month, so no Today / Week buttons here

  /* ================= actions ================= */
  const curRep = () => (P.R && P.R.name === 'reports' && P.R.arg ? rep(P.R.arg) : null);
  P.A.rqOpen = (d) => { const r = curRep(); if (!r) return; const o = (S.v[r.id] = S.v[r.id] || { open: {} }).open; if (o[d.v]) delete o[d.v]; else o[d.v] = 1; };
  const hset = (k) => (v) => { S.hf[k] = v; if (P.S.t && P.S.t['rq-hist2']) P.S.t['rq-hist2'].p = 0; };
  const tset = (f, k) => (v) => { (S.tf = S.tf || { weekly: { kind: 'all', per: 'all' }, monthly: { kind: 'all', per: 'all' } })[f][k] = v; const t = P.S.t && P.S.t['rq-' + f.charAt(0)]; if (t) t.p = 0; };
  P.C.rqWk = tset('weekly', 'kind'); P.C.rqWp = tset('weekly', 'per'); P.C.rqMk = tset('monthly', 'kind'); P.C.rqMp = tset('monthly', 'per');
  P.A.rqTfClr = (d) => { if (S.tf && S.tf[d.f]) S.tf[d.f] = { kind: 'all', per: 'all' }; };
  P.C.rqHq = hset('freq'); P.C.rqHk = hset('kind'); P.C.rqHs = hset('status');
  P.A.rqHclr = () => { S.hf = { freq: 'all', kind: 'all', status: 'all' }; };
  P.A.rqNoop = () => false;
  P.A.rqRetry = (d) => { const r = all().find((x) => x.id === d.v); if (!r) return; r.status = 'Generating'; r.note = ''; P.toast('Retrying · ' + esc(nameOf(r))); setTimeout(() => { r.status = 'Ready'; r.genAt = new Date(D.now.getTime()); r.lazy = true; P.toast('Report ready · ' + esc(nameOf(r)), { icon: 'check' }); P.render(); }, 1600); };

  /* ---- Generate report ---- */
  const AVAIL = (k) => (!k ? [] : k === 'camp' ? ['camp'] : ['weekly', 'monthly'].filter((f) => KINDS[k][f === 'weekly' ? 'w' : 'm']));
  const campsOk = () => (D.campaigns || []).filter((c) => ['Active', 'Completed'].includes(c.status) && (c.funnel || [])[0]);
  P.A.rqGenOpen = (d) => { const f = P.S.f || {}; const k = d.k || 'biz'; const city = (f.city || [])[0] || ''; const store = (f.store || [])[0] || '';
    S.g = { kind: d.k || '', freq: d.k && AVAIL(k).includes(d.f) ? d.f : '', pi: '', camp: '', level: '', city: city || (store ? (D.storeById[store] || {}).city : D.cities[0].id), store: store || '', se: 'all', fmt: '', step: 'form' }; gFix(); /* 3 Dec user: nothing is pre-selected; every choice starts as a grey placeholder */ P.S.modal = { n: 'rqGen' }; };
  const gFix = () => { const g = S.g; if (!g.kind) return; const av = AVAIL(g.kind); if (g.freq && !av.includes(g.freq)) g.freq = ''; const cs = D.stores.filter((s) => s.city === g.city && ROLE[ME.role].scope().includes(s.cluster)); if (!cs.some((s) => s.id === g.store)) g.store = (cs[0] || {}).id; };
  P.C.rqgKind = (v) => { S.g.kind = v; gFix(); }; P.C.rqgFreq = (v) => { S.g.freq = v; S.g.pi = 0; }; P.C.rqgPer = (v) => { S.g.pi = v === '' ? '' : +v; }; P.C.rqgCamp = (v) => { S.g.camp = v; };
  P.C.rqgLevel = (v) => { S.g.level = v; gFix(); }; P.C.rqgCity = (v) => { S.g.city = v; gFix(); }; P.C.rqgStore = (v) => { S.g.store = v; }; P.C.rqgSe = (v) => { S.g.se = v; }; P.C.rqgFmt = (v) => { S.g.fmt = v; };
  const genOk = (g) => !!g.kind && (g.kind === 'camp' ? !!g.camp && !!g.fmt : !!g.freq && g.pi !== '' && !!g.level && !!g.fmt && (g.level !== 'store' || !!g.store));
  P.A.rqgGo = () => { const g = S.g; if (!genOk(g)) return false; g.step = 'gen';
    setTimeout(() => { if (!S.g || S.g.step !== 'gen') return; const wk = g.freq === 'weekly'; const per = g.kind === 'camp' ? null : (wk ? WEEKS : MONTHS)[g.pi];
      const scope = g.kind === 'camp' ? scopeOf() : g.level === 'city' ? scopeOf('city', g.city) : g.level === 'store' ? scopeOf('store', g.store) : scopeOf();
      const c = g.kind === 'camp' ? (D.campaigns || []).find((x) => x.id === g.camp) : null;
      const r = mkRec({ id: 'od-g' + (S.seq++), kind: g.kind, freq: g.kind === 'camp' ? 'monthly' : g.freq, genType: 'On demand', camp: c ? c.id : null, se: g.kind === 'se' && g.se !== 'all' ? g.se : null, scope, period: c ? (() => { const FM = { Sep: 'September', Oct: 'October', Nov: 'November', Dec: 'December' }; const mo = FM[String(c.start).split(' ')[1]] || 'November'; return { label: `${mo} 2026`, i: mo === 'November' ? -1 : mo === 'October' ? 0 : 1 }; })() : { label: per[0], i: g.pi }, genAt: new Date(D.now.getTime() + S.seq * 60000), seed: per && per[2] ? per[2] + g.kind : null, el: wk ? per[3] : D.monthDays, bi: freezeBI(wk ? 'l7' : 'lm') });
      all().push(r); g.rid = r.id; g.step = 'done'; P.render(); }, 1500); };
  P.A.rqgView = () => { const id = S.g && S.g.rid; P.S.modal = id ? { n: 'rqDoc', v: id } : null; };
  P.modals.rqGen = () => {
    const g = S.g; const sel = (lab, ch, opts, cur, dis, ph) => `<div class="fld"><label>${lab}</label><select class="inp" data-ch="${ch}" ${dis ? 'disabled' : ''} required>${ph && (cur === '' || cur == null) ? `<option value="" disabled selected hidden>${ph}</option>` : ''}${opts.map(([v, l, x]) => `<option value="${esc(v)}" ${String(v) === String(cur) ? 'selected' : ''} ${x ? 'disabled' : ''}>${esc(l)}</option>`).join('')}</select></div>`;
    const radio = (name, ch, opts, cur) => `<div class="rq-rad" role="radiogroup">${opts.map(([v, l, s, dis]) => `<label class="${v === cur && cur ? 'on' : ''} ${dis ? 'dis' : ''}"><input type="radio" name="${name}" value="${v}" data-ch="${ch}" ${v === cur && cur ? 'checked' : ''} ${dis ? 'disabled' : ''}><span><b>${l}</b>${s ? `<small>${s}</small>` : ''}</span></label>`).join('')}</div>`;
    if (g.step === 'gen') return { title: 'Generating report', body: `<div class="rq-dlm"><div class="rq-prep" role="status"><span class="rq-spin"></span><div><b>${esc(KINDS[g.kind].l)}</b><span>Collecting data and writing the analysis…</span></div></div></div>`, foot: '<span class="sp"></span><button type="button" class="btn" data-act="close" data-w="modal">Run in background</button>' };
    if (g.step === 'done') { const r = rep(g.rid); const ext = g.fmt === 'xlsx' ? 'Excel' : 'PDF'; return { title: '', body: `<div class="rq-rdy"><span class="rq-dok">${ic('check', 22)}</span><b class="rq-rt">Report is ready</b><div class="rq-file"><span class="rq-fi">${ic('list', 18)}</span><span class="rq-fn"><b>${esc(nameOf(r))}</b><small>${ext} · ${esc(scopeTxt(r))}</small></span><span class="rq-fa"><button type="button" class="btn sm icon" data-act="rqgView" title="View report" aria-label="View report">${ic('eye', 15)}</button><button type="button" class="btn sm icon" data-act="rqFile" data-v="${esc(r.id)}" data-f="${g.fmt || 'pdf'}" title="Download ${ext}" aria-label="Download ${ext}">${ic('download', 15)}</button></span></div></div>`, foot: '' }; }
    const av = AVAIL(g.kind); const cities = D.cities.filter((c) => ROLE[ME.role].scope().includes(c.cluster)); const stores = D.stores.filter((s) => s.city === g.city);
    const sePool = D.ses.filter((s) => ROLE[ME.role].scope().includes(s.cluster) && (g.level === 'cluster' || (g.level === 'city' ? s.city === g.city : s.store === g.store)));
    const body = `<div class="rq-dlm">
      ${sel('Report', 'rqgKind', Object.keys(KINDS).map((k) => [k, KINDS[k].l]), g.kind, false, 'Select a report')}
      ${!g.kind ? '' : g.kind === 'camp' ? sel('Campaign', 'rqgCamp', (D.campaigns || []).map((c) => [c.id, `${c.name} · ${c.status}`, !campsOk().includes(c)]), g.camp, false, 'Select a campaign') + '<p class="rq-mu rq-fs">Only campaigns that have run or completed can be reported.</p>'
        : `<div class="rq-stp"><b>Frequency</b></div>${radio('rqg-f', 'rqgFreq', [['weekly', 'Weekly', 'a completed week', !av.includes('weekly')], ['monthly', 'Monthly', 'a completed month', !av.includes('monthly')]], g.freq)}
        ${g.freq ? sel(g.freq === 'weekly' ? 'Week' : 'Month', 'rqgPer', (g.freq === 'weekly' ? WEEKS : MONTHS).map((x, i) => [i, x[0]]), g.pi, false, g.freq === 'weekly' ? 'Select a week' : 'Select a month') : ''}
        <div class="rq-stp"><b>Geography</b></div>${radio('rqg-l', 'rqgLevel', [['cluster', 'Entire cluster', clusterName(ROLE[ME.role].scope()[0])], ['city', 'City', ''], ['store', 'Dark store', '']], g.level)}
        ${g.level !== 'cluster' ? `<div class="rq-sels">${sel('City', 'rqgCity', cities.map((c) => [c.id, c.name]), g.city)}${g.level === 'store' ? sel('Dark store', 'rqgStore', stores.map((s) => [s.id, storeName(s.id)]), g.store) : ''}</div>` : ''}
        ${g.kind === 'se' ? sel('Sales Executive', 'rqgSe', [['all', `Entire team (${sePool.length} SEs)`]].concat(sePool.map((s) => [s.id, `${s.name} · ${storeName(s.store)}`])), g.se) : ''}`}
      ${!g.kind ? '' : `<div class="rq-stp"><b>Format</b></div>`}${!g.kind ? '' : radio('rqg-x', 'rqgFmt', [['pdf', 'PDF', 'formatted report'], ['xlsx', 'Excel', 'report tables']], g.fmt)}
      ${!g.kind ? '' : '<p class="rq-mu rq-fs">Only geography and SEs in your authorised scope are listed.</p>'}</div>`;
    return { title: 'Generate report', body, foot: `<span class="sp"></span><button type="button" class="btn primary" data-act="rqgGo" ${genOk(g) ? '' : 'disabled'}>Generate</button>` };
  };


  /* ---- 1 Dec user: a report opens as its document (what the PDF looks like), not a dashboard page ---- */
  P.A.rqDoc = (d) => { const r = rep(d.v); if (!r) return false; if (r.status !== 'Ready') { P.toast(r.status === 'Failed' ? 'This report failed to generate. Retry it first.' : 'This report is still being generated.'); return false; } P.S.modal = { n: 'rqDoc', v: r.id }; };
  P.modals.rqDoc = (a) => {
    const r = rep(a.v); if (!r) return { title: 'Report not found', body: P.empty('Report not found', 'It may have been removed from history.', 'list') };
    const n = nodeOf(r); let C; DOC = 1;
    try {
      C = CONTENT[r.kind](r, n);
      const plain = (h) => String(h || '').replace(/<span class="c5-pkc">([^<]*)<\/span>/g, '<span class="rq-dm">$1</span>');
      const met = tbl(['Measure', '#Value', 'Detail'], C.kpis.map((k) => `<tr><td>${k.l}</td><td class="num"><b>${k.v}</b>${k.c ? ' ' + plain(k.c) : ''}</td><td>${(k.f || [])[0] || ''}</td></tr>`));
      const det = C.detail && C.detail.rows && C.detail.rows.length ? `<h4 class="rq-h4">${esc(C.detail.t)}</h4>${tbl(C.detail.h, C.detail.rows)}` : '';
      const body = `<article class="rq-doc">
        <p class="rq-dsum">${C.exec[0]} ${C.exec[1] || ''}</p>
        <h4 class="rq-h4">Key figures</h4>${met}
        ${C.analysis}${det}${C.note ? note(C.note) : ''}
      </article>`;
      return { title: esc(nameOf(r)), sub: `${esc(r.period.label)} · ${esc(scopeTxt(r))} · Generated ${esc(fDT(r.genAt))}`, wide: 1, body,
        foot: `<span class="sp"></span><select class="inp rq-dsel" id="rq-dsel" aria-label="Download format"><option value="pdf">PDF</option><option value="xlsx">Excel</option></select><button type="button" class="btn primary" data-act="rqFileSel" data-v="${esc(r.id)}">${ic('download', 14)}Download</button>` };
    } finally { DOC = 0; }
  };

  /* ---- PDF / Excel (prototype: no export service) ---- */
  P.A.rqFileSel = (d) => { const f = (document.getElementById('rq-dsel') || {}).value || 'pdf'; return P.A.rqFile({ v: d.v, f }); };
  P.A.rqFile = (d) => { const r = rep(d.v); const nm = nameOf(r).replace(/[^A-Za-z0-9]+/g, '-').replace(/-$/, '') + (d.f === 'pdf' ? '.pdf' : '.xlsx'); P.S.modal = null; P.toast(`Downloaded ${esc(nm)}`); }; // 1 Dec user: no pop-up and no internal note
  P.modals.rqFile = () => { const x = S.file; const r = rep(x.rid); const nm = nameOf(r).replace(/[^A-Za-z0-9]+/g, '-').replace(/-$/, '') + (x.fmt === 'pdf' ? '.pdf' : '.xlsx');
    return { title: x.step === 'done' ? (x.fmt === 'pdf' ? 'PDF prepared' : 'Excel prepared') : 'Preparing file', body: `<div class="rq-dlm">${x.step === 'done' ? `<div class="rq-done"><span class="rq-dok">${ic('check', 18)}</span><div><b>${esc(nm)}</b><span>${esc(scopeTxt(r))} · ${esc(r.period.label)}</span></div></div><div class="note">${ic('info')} Prototype: no file was created because there is no export service here. In production the ${x.fmt === 'pdf' ? 'PDF' : 'Excel file'} downloads now, with the same figures as the report.</div>` : `<div class="rq-prep" role="status"><span class="rq-spin"></span><div><b>Preparing the ${x.fmt === 'pdf' ? 'PDF' : 'Excel file'}</b><span>${esc(nameOf(r))}</span></div></div>`}</div>`, foot: `<span class="sp"></span><button type="button" class="btn primary" data-act="close" data-w="modal">${x.step === 'done' ? 'Done' : 'Cancel'}</button>` }; };

  /* ---- Scheduled bundles ---- */
  P.A.rqBundle = () => { S.bd = JSON.parse(JSON.stringify(S.bundle)); P.S.modal = { n: 'rqBundle' }; };
  P.C.rqbTog = (v, el) => { const [f, k] = el.dataset.k.split(':'); S.bd[f][k] = v ? 1 : 0; };
  P.A.rqbSave = () => { S.bundle = S.bd; P.S.modal = null; const w = Object.values(S.bundle.weekly).filter(Boolean).length, m = Object.values(S.bundle.monthly).filter(Boolean).length; P.toast(`Bundles saved · ${w} weekly and ${m} monthly reports · one notification per bundle`, { icon: 'check' }); };
  P.modals.rqBundle = () => { const grp = (f) => `<div class="rq-stp"><b>${f === 'weekly' ? 'Weekly bundle' : 'Monthly bundle'} · ${esc(SCHED[f])}</b></div><div class="rq-chk">${Object.keys(KINDS).filter((k) => KINDS[k][f === 'weekly' ? 'w' : 'm']).map((k) => `<label><input type="checkbox" data-ch="rqbTog" data-k="${f}:${k}" ${S.bd[f][k] ? 'checked' : ''}><span><b>${esc(KINDS[k].l)}</b><small>${esc(KINDS[k].d)}</small></span></label>`).join('')}</div>`;
    return { title: 'Scheduled report bundles', sub: 'Choose the reports you receive automatically. You get one notification per bundle, not one per report.', body: `<div class="rq-dlm">${grp('weekly')}${grp('monthly')}<p class="rq-mu rq-fs">Delivery times follow your organisation’s reporting schedule. Report-ready notifications can be turned on or off in Settings.</p></div>`, foot: `<span class="sp"></span><button type="button" class="btn" data-act="close" data-w="modal">Cancel</button><button type="button" class="btn primary" data-act="rqbSave">Save bundles</button>` }; };

  /* Styles: only what the shared components don't already cover (tokens from Command Centre / Sales Analytics) */
  P.css(`
  .rq{display:flex;flex-direction:column;gap:20px;min-width:0;color:#111a33}
  .rq .rq-mu{color:#6b7385}.rq .neg,.rq b.neg{color:#c0322a}.rq .pos{color:#0b7a47}
  .rq .num{font-family:Geist,Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums}
  .rq .rq-pill{display:inline-block;margin-left:8px;padding:1px 8px;border-radius:999px;background:#eef1f7;color:#4a5470;font-size:11px;font-weight:600;letter-spacing:0;vertical-align:2px}
  .rq .rq-tag{display:inline-block;font-size:10.5px;font-weight:600;border-radius:5px;padding:1px 6px;background:#eef1f6;color:#4a5470;white-space:nowrap}.rq .rq-tag.od,.rq .rq-tag.obs{background:#e7f1ff;color:#163a7f}
  .rq .rq-d{font:600 12px Geist,Inter,system-ui,sans-serif;white-space:nowrap}.rq .rq-d.up{color:#0b7a47}.rq .rq-d.dn{color:#c0322a}.rq .rq-d.fl{color:#6b7385}
  .rq .rq-foot{font-size:12px;color:#6b7385}
  .rq .c6-kpis.rq-k4{grid-template-columns:repeat(4,minmax(0,1fr))}.rq .c6-kpis.rq-k3{grid-template-columns:repeat(3,minmax(0,1fr))}.rq .c6-kpis.rq-k2{grid-template-columns:repeat(2,minmax(0,1fr))}
  .rq .rq-aic{border:1px solid #ebe3fb!important;background:var(--ai-fill,linear-gradient(110deg,#f3edff 0%,#f8f1ff 45%,#fdf1e6 100%))!important}
  .rq .rq-aih{display:inline-grid;place-items:center;width:26px;height:26px;margin-right:10px;border-radius:8px;background:#fff;color:#7c4ddb;vertical-align:-5px;box-shadow:0 0 0 1px #ebe3fb}
  .rq .rq-aiq{margin:0;font-size:14px;line-height:1.55;color:#14224a}.rq .rq-aiq span{color:#5b6478}
  .rq .rq-meta1{display:flex;flex-wrap:wrap;gap:6px 20px;align-items:center;font-size:13px;color:#5b6478;margin-top:-6px}.rq .rq-meta1 b{color:#111a33;font-weight:600}
  .rq .rq-h4{margin:18px 0 10px;font-size:13.5px;font-weight:600;color:#14224a}.rq .rq-h4f{margin-top:0}
  .rq .rq-tw{overflow-x:auto;border:1px solid #eef0f4;border-radius:8px}
  .rq .rq-t{width:100%;border-collapse:separate;border-spacing:0;font-size:13px}.rq .rq-t th{text-align:left;font-size:11.5px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#6d7794;padding:10px 16px;border-bottom:1px solid #eef0f4;background:#f7f8fb;white-space:nowrap}
  .rq .rq-t td{padding:12px 16px;border-bottom:1px solid #eef0f4;vertical-align:middle;color:#111a33;background:rgba(255,255,255,.82)}.rq .rq-t tr:last-child td{border-bottom:0}.rq .rq-t .num{text-align:right;white-space:nowrap}
  .rq .rq-t td b{font-weight:500;font-size:14px}.rq .rq-t td small{display:block;font-size:11.5px;color:#6b7385;margin-top:1px}.rq .rq-t td small.rq-inl{display:inline}
  .rq .rq-t tfoot td{background:#f7f8fb;border-top:1px solid #e8ebf1}.rq .rq-t tr.rq-sub td{background:#fbfcfd}.rq .rq-t td.rq-pn{width:36px;font:600 15px Geist,Inter,sans-serif;color:#163a7f}
  .rq .rq-t tr.click{cursor:pointer}.rq .rq-t tr.click:hover td{background:#f7f8fb}
  .rq .rq-lib td:first-child{min-width:280px}.rq .rq-lib td:nth-child(2),.rq .rq-lib td:nth-child(4){white-space:nowrap}.rq .rq-lib td:first-child small{white-space:normal;max-width:420px}
  .rq .rq-shc{min-width:130px;white-space:nowrap}.rq .rq-shc .sbar{display:inline-block;width:72px;vertical-align:middle;margin:0}.rq .rq-shc small{display:inline!important;margin-left:8px}
  .rq .rq-nm{display:flex;align-items:center;gap:8px}.rq .rq-nm>span{display:flex;flex-direction:column;min-width:0}.rq .rq-ex{border:1px solid #e3e7ef;background:#fff;width:22px;height:22px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;color:#5b6478;flex:none}.rq .rq-exs{width:22px;flex:none}
  .rq .rq-note{display:flex;gap:8px;align-items:flex-start;margin-top:10px;font-size:12px;color:#5b6478;line-height:1.45}.rq .rq-note svg{color:#8a93a8;margin-top:2px;flex:none}
  .rq .rq-p{margin:0;font-size:13.5px;line-height:1.55;color:#5b6478}
  .rq .rq-empty{font-size:13px;color:#5b6478;background:#f7f8fb;border-radius:8px;padding:12px 14px}
  .rq .rq-ins{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}.rq .rq-ins li{display:flex;flex-direction:column;gap:2px;padding:10px 0;border-top:1px solid #eef0f4}.rq .rq-ins li:first-child{border-top:0;padding-top:0}.rq .rq-ins b{font-size:14px;font-weight:500;color:#111a33}.rq .rq-ins span{font-size:12.5px;color:#6b7385}
  .rq .rq-foc{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:10px}.rq .rq-foc li::marker{color:#163a7f;font-weight:600}.rq .rq-foc b{display:block;font-size:14px;font-weight:500;color:#14224a}.rq .rq-foc span{font-size:12.5px;color:#5b6478}
  .rq .rq-fg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
  .rq .rq-ha{white-space:nowrap;text-align:right}.rq .rq-ha .btn+.btn{margin-left:6px}.rq .rq-ha .btn svg{margin-right:2px}.rq .rq-hf{display:inline-flex;gap:8px;flex-wrap:wrap;align-items:center}
  .rq .rq-bnd{display:flex;align-items:center;gap:8px 12px;flex-wrap:wrap;font-size:13px;color:#5b6478;margin-bottom:4px}.rq .rq-bnd b{color:#111a33;font-weight:600}
  .rq #rq-s-det td:first-child,.rq #rq-s-det td:nth-child(2){white-space:nowrap}.rq .rq-c-acts{display:flex;justify-content:center;margin-top:-6px}
  .rq-dlm{display:flex;flex-direction:column;gap:10px;color:#111a33}.rq-dlm .rq-stp{margin-top:6px}.rq-dlm .rq-stp b{font-size:11.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#6d7794}
  .rq-dlm .rq-rad{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.rq-dlm .rq-rad label{display:flex;gap:10px;align-items:flex-start;border:1px solid #e3e7ef;border-radius:8px;padding:10px 12px;cursor:pointer;background:#fff}.rq-dlm .rq-rad label.on{border-color:#163a7f;background:#eef2fa;box-shadow:0 0 0 1px #163a7f inset}.rq-dlm .rq-rad label.dis{opacity:.5;cursor:not-allowed}
  .rq-dlm .rq-rad input,.rq-dlm .rq-chk input{margin-top:3px;accent-color:#163a7f;width:auto!important;height:auto;flex:none}.rq-dlm .rq-rad label>span,.rq-dlm .rq-chk label>span{display:flex;flex-direction:column;flex:1;min-width:0}.rq-dlm .rq-rad b,.rq-dlm .rq-chk b{font-size:13.5px;font-weight:600;color:#14224a}.rq-dlm .rq-rad small,.rq-dlm .rq-chk small{font-size:12px;color:#6b7385}
  .rq-dlm .rq-chk{display:flex;flex-direction:column;gap:6px}.rq-dlm .rq-chk label{display:flex;gap:10px;align-items:flex-start;border:1px solid #e3e7ef;border-radius:8px;padding:10px 12px;cursor:pointer}
  .rq-dlm .rq-sels{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px}.rq-dlm .rq-mu{color:#6b7385;margin:0}.rq-dlm .rq-fs{font-size:12px}
  .rq-dlm .rq-prep,.rq-dlm .rq-done{display:flex;gap:12px;align-items:center;padding:4px 0}.rq-dlm .rq-prep>div,.rq-dlm .rq-done>div{display:flex;flex-direction:column;font-size:12.5px;color:#6b7385;min-width:0;word-break:break-all}.rq-dlm .rq-prep b,.rq-dlm .rq-done b{font-size:14px;font-weight:600;color:#111a33;word-break:normal}
  .rq-dlm .rq-spin{width:22px;height:22px;border-radius:50%;border:3px solid #eef1f6;border-top-color:#163a7f;animation:rqspin .8s linear infinite;flex:none}@keyframes rqspin{to{transform:rotate(360deg)}}
  .rq-dlm .rq-dok{width:34px;height:34px;border-radius:10px;background:#e8f6ee;color:#17895c;display:inline-flex;align-items:center;justify-content:center;flex:none}
  @media (max-width:1280px){.rq .c6-kpis.rq-k4{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media (max-width:900px){.rq .rq-fg{grid-template-columns:1fr}}
  @media (max-width:640px){.rq .c6-kpis.rq-k3{grid-template-columns:repeat(2,minmax(0,1fr))}.rq .rq-hf{width:100%}.rq .rq-lib td:first-child{min-width:200px}}
  .rq .rq-k3{grid-template-columns:repeat(3,minmax(0,1fr))}
  .rq .rq-ai .cx-oi2-c{gap:6px;padding:16px}.rq .rq-ai .cx-oi2-h{text-wrap:balance}.rq .rq-ai .cx-oi2-b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.9em;text-wrap:pretty}
  .rq .rq-lat{font-size:13px;color:#6b7385}
  .rq .rq-c .tbar>.rq-hf{order:2;margin-left:auto;width:auto;justify-content:flex-end}.rq .rq-c .tbar>.sp{display:none}
  .app.app #main .rq .rq-c table.t:has(> thead) > thead > tr > th:last-child{text-align:right!important;padding-right:24px!important}
  .rq .rq-ai{padding:18px 20px 20px!important}.rq .rq-ai .cx-aid-h{margin:0 0 14px!important;padding:0!important}.rq .rq-ai .cx-oi2-g{gap:12px!important}
  .fbar-main .fbtn.rq-off{opacity:.5;cursor:not-allowed;pointer-events:none}
  .rq .rq-ai .rq-oia{align-self:flex-start;margin-top:6px}
  .rq .rq-tn{display:flex;align-items:center;gap:10px;min-width:0}.rq .rq-tn>span:last-child{display:flex;flex-direction:column;gap:2px;min-width:0}.rq .rq-tn b{font-weight:600;color:#111a33;font-size:13px}.rq .rq-tn em{font-style:normal;font-size:12px;color:#6b7385;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:360px}
  .rq .rq-tn .c5-ic{flex:0 0 auto}
  .rq .rq-terr{margin-top:4px;font-size:12px;color:#c0322a;max-width:240px;white-space:normal}
  .rq .rq-acts{display:flex;align-items:center;justify-content:flex-end;gap:6px;white-space:nowrap}
  .rq .rq-c .tbl-wrap{margin-top:0}
  .rq .rq-camp{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:12px;padding:10px 14px;border:1px solid #eef0f4;border-radius:10px;background:#fafbfd;font-size:13px;color:#5b6478}.rq .rq-camp b{color:#111a33;font-weight:600}.rq .rq-camp .sp{flex:1}
  .rq .rq-ai{margin:0}.rq .rq-ai .cx-aid-h .t{align-items:baseline}.rq .rq-oih{display:flex;align-items:center;gap:8px;font-size:11.5px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#7a6fae;margin-bottom:2px}.rq .rq-ai .cx-oi2-a{text-decoration:none;color:#163a7f}
  .rq .rq-rcg{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
  .rq .rq-rc{display:flex;flex-direction:column;gap:6px;padding:14px 14px 12px;border:1px solid #e8ebf1;border-radius:10px;background:#fff;min-width:0}.rq .rq-rc.click{cursor:pointer}.rq .rq-rc.click:hover{box-shadow:0 4px 14px -8px rgba(20,34,74,.25)}.rq .rq-rc.fail{border-color:#f3cfca;background:#fffafa}
  .rq .rq-rct{display:flex;align-items:center;gap:10px;min-width:0}.rq .rq-rct .c5-ic{width:30px;height:30px;border-radius:8px;flex:none}.rq .rq-rct .c5-ic svg{width:15px;height:15px}.rq .rq-rct b{font-size:13.5px;font-weight:600;color:#14224a;line-height:1.3}
  .rq .rq-rcd{margin:0;font-size:12px;line-height:1.45;color:#6d7794;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.9em}
  .rq .rq-rch{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;margin-top:2px}.rq .rq-rch b{font:600 20px/1.15 Geist,Inter,sans-serif;letter-spacing:-.02em;color:#111a33}.rq .rq-rch span{font-size:12px;color:#6d7794}
  .rq .rq-rce{margin:0;font-size:12px;line-height:1.45;color:#c0322a}.rq .rq-rce a{color:#163a7f;font-weight:600}
  .rq .rq-rcf{display:flex;align-items:center;gap:6px;margin-top:auto;padding-top:8px;border-top:1px solid #f0f2f6;min-height:36px}.rq .rq-rcf .sp{flex:1}.rq .rq-rcp{font-size:12px;color:#5b6478;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .rq .rq-rcf .btn+.btn{margin-left:2px}.rq .rq-rcf a.btn:first-of-type{margin-right:auto}.rq .rq-rdy{width:8px;height:8px;border-radius:50%;background:#17895c;margin-left:auto;flex:none;box-shadow:0 0 0 3px #e8f6ee}.rq .rq-rcf .btn svg{margin-right:2px}
  .rq #rq-monthly .c6-op .c6-opl a>b{min-width:42px;text-align:center}
  .rq .c6-dr .n svg{width:18px;height:18px;color:#163a7f}.rq .c6-dr .n{display:flex;justify-content:center}
  .rq.rq-hv .rq-ha{white-space:nowrap;text-align:right}.rq.rq-hv .rq-ha .btn+.btn{margin-left:6px}
  @media (max-width:1280px){.rq .rq-rcg{grid-template-columns:repeat(3,minmax(0,1fr))}}
  @media (max-width:900px){.rq .rq-k3{grid-template-columns:1fr}.rq .rq-rcg{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media (max-width:560px){.rq .rq-rcg{grid-template-columns:1fr}}
  `);
})();
