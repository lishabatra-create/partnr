/* VP Sales · Business module build-out (3 Dec 2026, user: cover the VP feature list).
   Loaded after mod-vp8.js. Step 1: Territories gets a Business / Field health toggle and a pinned All-India row (VP-27, VP-23, VP-24).
   The numbers come from P.vpNat(), the same source as CM & Team Performance, so the two views never disagree. */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined' || !P.vpA || !P.vpNat) return;
  const esc = P.esc; const S = (P.S.vp9 = P.S.vp9 || {});
  const ic = (n, s) => (P.ic ? P.ic(n, s) : '');
  const sum = (xs, f) => xs.reduce((a, x) => a + f(x), 0);
  const pct0 = (v) => `${Math.round(v * 100)}%`;
  const stTag = (p) => (p >= 1.05 ? ['Ahead', 'ok'] : p >= 0.97 ? ['On track', 'ok'] : p >= 0.9 ? ['Slightly behind', 'med'] : p >= 0.75 ? ['Behind', 'high'] : ['Far behind', 'crit']);
  const tag = (p) => `<span class="tmx-pri ${stTag(p)[1]}">${stTag(p)[0]}</span>`;
  const cr = (v, mx) => (mx >= 1e7 ? `₹${(v / 1e7).toFixed(2)} Cr` : `₹${(v / 1e5).toFixed(mx >= 1e6 ? 2 : 1)} L`);

  /* ---- Territories: Business | Field health ---- */
  const terr0 = P.vpA.territory;
  P.A.vpTerrC = (d) => { S.terrC = d.v; };
  P.vpA.territory = function (N, R) {
    const orig = terr0.apply(this, arguments);
    if (R.q.cl || typeof orig !== 'string' || orig.indexOf('vp-stc') >= 0) return orig; // drilled levels and the map keep the original view
    const view = S.terrC === 'field' ? 'field' : 'biz'; const f = (P.per && P.per().cur) || 'mtd';
    const cl = N.cl;
    const rows = cl.map((c) => {
      const prev = sum(c.list, (s) => s.prev); const cm = c.cm;
      return { id: c.id, name: c.name, cm, n: c.ses, mtd: c.gmv, exp: c.exp, pace: c.pace, prev, att: c.prevAtt, on: c.duty.on, idle: c.idle, h: c.health, fair: c.fair, db: c.driveby, flagged: c.flagged, ot: c.ordersToday };
    });
    const T = { name: 'All India', cm: '', n: sum(rows, (r) => r.n), mtd: sum(rows, (r) => r.mtd), exp: sum(rows, (r) => r.exp), prev: sum(rows, (r) => r.prev), on: sum(rows, (r) => r.on), idle: sum(rows, (r) => r.idle), fair: sum(rows, (r) => r.fair), flagged: sum(rows, (r) => r.flagged), ot: sum(rows, (r) => r.ot), h: { green: sum(rows, (r) => r.h.green), yellow: sum(rows, (r) => r.h.yellow), red: sum(rows, (r) => r.h.red), new: sum(rows, (r) => r.h.new) } };
    T.pace = T.mtd / Math.max(1, T.exp); T.att = sum(rows, (r) => r.att * r.exp) / Math.max(1, T.exp); T.db = sum(rows, (r) => r.db * r.n) / Math.max(1, T.n);
    const mx = Math.max(1, ...rows.map((r) => Math.max(r.mtd, r.exp, r.prev)));
    const go = (r) => (view === 'field' ? `#/vpfield/${r.id}` : `#/vpcm/${r.id}`);
    const link = (r, v, cls, sg) => `<a class="vp-cml ${cls || ''}" href="${go(r)}${view === 'field' && sg ? '?sig=' + sg : ''}" data-stop="1">${v}</a>`;
    const coh = (r) => `<span class="vp-coh"><b class="g">${r.h.green}</b><b class="y">${r.h.yellow}</b><b class="r">${r.h.red}</b><b class="n">${r.h.new}</b></span>`;
    const base = [{ k: 'name', l: 'Cluster', r: (r) => `<b>${esc(r.name)}</b>` }, { k: 'cm', l: 'CM', r: (r) => (r.id ? `<a class="vp-cml" href="#/vpcm/${r.id}" data-stop="1">${esc(r.cm)}</a>` : '') }];
    const cols = base.concat(view === 'biz' ? [
      { k: 'n', l: 'SEs', num: 1 },
      { k: 'mtd', l: 'GMV · MTD', num: 1, r: (r) => cr(r.mtd, mx) },
      { k: 'prev', l: 'Last month · same days', num: 1, tip: 'GMV for the same days last month', r: (r) => cr(r.prev, mx) },
      { k: 'att', l: 'Last month attainment', num: 1, tip: 'Last month’s GMV as a share of its target', r: (r) => pct0(r.att) },
      { k: 'gap', l: 'Gap', num: 1, v: (r) => r.mtd - r.exp, r: (r) => `${r.mtd < r.exp ? '−' : '+'}${cr(Math.abs(r.mtd - r.exp), mx)}` },
      { k: 'pace', l: 'Pace', num: 1, tip: 'Month-to-date sales against what was expected by today', r: (r) => pct0(r.pace) },
      { k: 'st', l: 'Status', v: (r) => r.pace, r: (r) => tag(r.pace) },
    ] : [
      { k: 'on', l: 'On duty', num: 1, tip: 'SEs on the field now', r: (r) => `${r.on}${r.n ? `<small> of ${r.n}</small>` : ''}` },
      { k: 'idle', l: 'Idle 2 h+', num: 1 },
      { k: 'coh', l: 'Cohorts', tip: 'SEs by cohort: Green · Yellow · Red · New', v: (r) => r.h.red, r: coh },
      { k: 'fair', l: 'Fair-day risk', num: 1, tip: 'SEs whose workday is unfairly loaded or at risk of missing the fair-day rule', r: (r) => (r.id ? link(r, r.fair, '', 'fair') : r.fair) },
      { k: 'db', l: 'Drive-by', num: 1, tip: 'Share of visits where GPS shows a pass-by with no real check-in', r: (r) => (r.id ? link(r, pct0(r.db), '', 'driveby') : pct0(r.db)) },
      { k: 'flagged', l: 'Flags', num: 1, tip: 'SEs with at least one flag now', r: (r) => (r.id ? link(r, r.flagged, '', 'flags') : r.flagged) },
      { k: 'ot', l: 'Orders today', num: 1 },
      { k: 'fu', l: 'Overdue follow-ups', num: 1, tip: 'SE next steps on customers that are past due', v: (r) => (r.id ? P.vpFU(N.cl.find((z) => z.id === r.id)).od : sum(N.cl, (z) => P.vpFU(z).od)), r: (r) => (r.id ? P.vpFU(N.cl.find((z) => z.id === r.id)).od : sum(N.cl, (z) => P.vpFU(z).od)) },
    ]);
    const tools = `<div class="pseg vp-vsw" role="tablist"><button type="button" class="${view === 'biz' ? 'on' : ''}" data-act="vpTerrC" data-v="biz">Business</button><button type="button" class="${view === 'field' ? 'on' : ''}" data-act="vpTerrC" data-v="field">Field health</button></div>`;
    const tbl = P.table({ id: `vp-terr9-${view}`, title: `<h3 class="vp-tth">Clusters</h3>`, tools, rows, cols, noun: 'clusters', sort: { k: view === 'biz' ? 'pace' : 'idle', d: view === 'biz' ? 1 : -1 }, rowGo: (r) => `#/vpanalytics?tab=territory&cl=${r.id}`, noCols: true, export: true, exportIcon: true, pageSize: 25 });
    const cell = (c, r) => { const v = c.r ? c.r(r) : c.v ? c.v(r) : r[c.k]; return `<td class="${c.num ? 'num' : ''}">${v == null ? '' : v}</td>`; };
    const pin = `<tr class="vp-allin">${cols.map((c) => cell(c, T)).join('')}</tr>`;
    const note = view === 'biz' ? 'Last month · same days is last month’s GMV for the same days. Expected by today = target × share of selling days gone.' : 'Same numbers as CM & Team Performance. Fair-day risk, Drive-by and Flags open the cluster’s Field health page.';
    return `<section class="vp-ps vp-ttl">${tbl.replace('<tbody>', `<tbody>${pin}`)}<p class="vp-mu vp-mdn">${note}</p></section>`;
  };


  /* ---- Shared preview-state switch (prototype only) ---- */
  const PV = [['', 'Normal'], ['loading', 'Loading'], ['empty', 'Empty'], ['partial', 'Partial data'], ['none', 'No data yet'], ['error', 'Error']];
  P.vpPV = [['loading', 'Skeleton rows while the data loads.'], ['empty', 'Why nothing matches, plus Clear filters.'], ['partial', 'Shows a “Data as of” note when a source is late.'], ['none', 'No target set shows “—” / “No target set”; no data yet explains what is missing.'], ['error', 'Says nothing was changed, with a Try again button.']];
  P.C.vpPv = (v) => { S.pv = v || null; if (P.R && P.R.q && P.R.q.state) { delete P.R.q.state; } };
  const pvSel = () => `<label class="vp-pv"><span>Preview state</span><select data-ch="vpPv">${PV.map(([v, l]) => `<option value="${v}" ${((P.R && P.R.q && P.R.q.state) || S.pv || '') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
  const partial = () => (((P.R && P.R.q && P.R.q.state) || S.pv) === 'partial' ? '<p class="vp-mu vp-asof">Data as of yesterday 23:30. Today’s orders have not synced yet, so today is not included.</p>' : '');
  /* ---- Customers: national lifecycle book (VP-22), read-only. Reads the live North Cluster 1 customer records and builds the other clusters to match the lifecycle counts on the Customers tab ---- */
  const D = P.D; const hs = (str) => { let h = 7; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h; };
  const LIFE = [['active', 'Active'], ['new', 'New'], ['reactivated', 'Reactivated'], ['atrisk', 'At risk'], ['inactive', 'Dormant'], ['firstpending', 'First order pending'], ['neverordered', 'Never ordered']];
  const LCLS = { active: 'ok', new: 'ok', reactivated: 'ok', atrisk: 'high', inactive: 'crit', firstpending: 'med', neverordered: 'med' };
  const LN = Object.fromEntries(LIFE);
  const PRE = ['Sharma', 'Gupta', 'Reddy', 'Nair', 'Khan', 'Patel', 'Singh', 'Iyer', 'Das', 'Joshi', 'Verma', 'Menon', 'Rao', 'Bhat', 'Mehta', 'Pillai'];
  const SUF = ['Auto Works', 'Two Wheeler Garage', 'Motors', 'Service Centre', 'Bike Care', 'Cycle & Spares', 'Auto Clinic', 'Garage'];
  const vband = (g) => (g >= 50000 ? '50k+' : g >= 25000 ? '25–50k' : g >= 10000 ? '10–25k' : '<10k');
  const rband = (d) => (d == null ? 'none' : d <= 7 ? '0–7' : d <= 30 ? '8–30' : d <= 60 ? '31–60' : '60+');
  const VB = [['all', 'All'], ['<10k', 'Under ₹10k'], ['10–25k', '₹10–25k'], ['25–50k', '₹25–50k'], ['50k+', '₹50k+']];
  const RB = [['all', 'Any'], ['0–7', '0–7 days'], ['8–30', '8–30 days'], ['31–60', '31–60 days'], ['60+', '60+ days'], ['none', 'No order yet']];
  const CB = [['all', 'All'], ['green', 'Green'], ['yellow', 'Yellow'], ['red', 'Red'], ['new', 'New']];
  const coh = (s) => (s.band === 'risk' ? 'red' : s.band === 'watch' ? 'yellow' : s.band === 'new' || s.band == null ? 'new' : 'green');
  let book = null, bookKey = '';
  const getBook = (N) => {
    const key = N.cl.map((c) => c.id + c.ses).join(); if (book && bookKey === key) return book; const out = []; const lf = P.vpLife ? P.vpLife() : {};
    N.cl.forEach((c) => {
      if (c.real) { (D.mechanics || []).forEach((m) => { const se = c.list.find((s) => s.id === m.se) || c.list[hs(m.id) % Math.max(1, c.list.length)]; if (!se) return; const g = (m.gmv90 || 0) / 3; out.push({ id: m.id, name: m.name, cl: c.id, city: se.city, store: se.store, se: se.name, seId: se.id, coh: coh(se), life: m.life, last: m.lastOrderDays, gmv: g, orders: Math.round((m.orders90 || 0) / 3), aov: m.aov, kam: m.aov >= 50000, real: true }); }); return; }
      const row = lf[c.id]; if (!row || !c.list.length) return;
      LIFE.forEach(([k]) => { const n = (row[k] || {}).n || 0; const v = (row[k] || {}).v || 0; for (let i = 0; i < n; i++) { const id = `M-${c.id}-${k.slice(0, 2)}${i}`; const h = hs(id); const se = c.list[h % c.list.length];
        const last = k === 'firstpending' || k === 'neverordered' ? null : k === 'inactive' ? 61 + (h % 140) : k === 'atrisk' ? 20 + (h % 40) : h % 31; const avg = n ? v / n : 0;
        const g = k === 'firstpending' || k === 'neverordered' || k === 'inactive' ? 0 : Math.round((avg || 9000) * (0.4 + (h % 120) / 100));
        const kam = g > 0 && h % 53 === 0; const aov = kam ? 52000 + (h % 9000) : 1800 + (h % 1800);
        out.push({ id, name: `${PRE[h % PRE.length]} ${SUF[(h >>> 4) % SUF.length]}`, cl: c.id, city: se.city, store: se.store, se: se.name, seId: se.id, coh: coh(se), life: k, last, gmv: kam ? Math.max(g, aov) : g, orders: g ? Math.max(1, Math.round(g / aov)) : 0, aov: g ? aov : 0, kam }); } }); });
    book = out; bookKey = key; return out; };
  P.vpBook = () => getBook(P.vpNat()); // shared with the VP reassignment and briefing pages
  const stateBox = (kind, extra) => { const M = { empty: ['No customers match', 'Try removing a filter or widening the dates.', 'Clear filters'], none: ['No data yet', 'Customer data for this view has not arrived.', ''], error: ['Could not load customers', 'The customer book did not load. Nothing was changed.', 'Try again'] }[kind]; return `<div class="vp-state"><b>${M[0]}</b><span>${M[1]}</span>${M[2] ? `<button type="button" class="btn sm" data-act="${kind === 'error' ? 'vpCuRetry' : 'vpCuClear'}">${M[2]}</button>` : ''}${extra || ''}</div>`; };
  const chips = (k, list, cur) => `<div class="vp-fchips" role="group" aria-label="${k}">${list.map(([v, l]) => `<button type="button" class="${cur === v ? 'on' : ''}" data-act="vpCuF" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
  const F = () => (S.cu = S.cu || { life: 'all', coh: 'all', vb: 'all', rb: 'all', kam: '0' });
  P.A.vpCuF = (d) => { const f = F(); f[d.k] = f[d.k] === d.v && d.k === 'life' ? 'all' : d.v; };
  P.A.vpCuClear = () => { S.cu = { life: 'all', coh: 'all', vb: 'all', rb: 'all', kam: '0' }; };
  P.A.vpCuRetry = () => { S.pv = null; };
  const cuA = () => {
    const N = P.vpNat(); const all = getBook(N); const f = F(); const sm = (P.R && P.R.q && P.R.q.state) || S.pv;
    const inScope = all.filter((r) => (!(N.V.fci || []).length || N.V.fci.some((x) => (D.cities.find((z) => z.id === x) || {}).name === r.city || x === r.city)) && (!(N.V.fst || []).length || true));
    const kamOn = f.kam === '1'; const base = inScope.filter((r) => kamOn || !r.kam);
    const tile = (k, l, keys) => { const xs = base.filter((r) => keys.includes(r.life)); const on = keys.length === 1 && f.life === keys[0]; return `<button type="button" class="cc5 c5-kpi vp-mk vp-lt ${on ? 'on' : ''}" ${keys.length === 1 ? `data-act="vpCuF" data-k="life" data-v="${keys[0]}"` : ''} title="${esc(l)}"><div class="c5-kh"><span>${l}</span></div><div class="c5-hero"><b class="num">${P.num(xs.length)}</b></div><div class="vp-mks">${xs.some((r) => r.gmv) ? `${P.inr(xs.reduce((a, r) => a + r.gmv, 0))} a month` : 'No orders in 30 days'}</div></button>`; };
    const tiles = `<div class="vp-k6">${tile('a', 'Active', ['active'])}${tile('n', 'New', ['new'])}${tile('r', 'Reactivated', ['reactivated'])}${tile('ar', 'At risk', ['atrisk'])}${tile('d', 'Lapsed', ['inactive'])}${tile('o', 'No order yet', ['firstpending', 'neverordered'])}</div>`;
    let rows = base.filter((r) => (f.life === 'all' || r.life === f.life) && (f.coh === 'all' || r.coh === f.coh) && (f.vb === 'all' || (r.gmv ? vband(r.gmv) : '<10k') === f.vb) && (f.rb === 'all' || rband(r.last) === f.rb));
    const filt = `<div class="vp-fbar"><div><span class="vp-dl">Lifecycle</span>${chips('life', [['all', 'All']].concat(LIFE.map(([k, l]) => [k, l])), f.life)}</div><div><span class="vp-dl">SE cohort</span>${chips('coh', CB, f.coh)}</div><div><span class="vp-dl">Monthly order value</span>${chips('vb', VB, f.vb)}</div><div><span class="vp-dl">Last order</span>${chips('rb', RB, f.rb)}</div><div><span class="vp-dl">Key accounts</span>${chips('kam', [['0', 'Hide KAM'], ['1', 'Show KAM']], f.kam)}</div></div>`;
    let body;
    if (sm === 'loading') body = `<div class="vp-skel">${'<i></i>'.repeat(8)}</div>`;
    else if (sm === 'error') body = stateBox('error');
    else if (sm === 'none') body = stateBox('none');
    else if (!rows.length || sm === 'empty') body = stateBox('empty');
    else {
      const cols = [
        { k: 'name', l: 'Customer', r: (r) => `<b>${esc(r.name)}</b>${r.kam ? ' <span class="tmx-pri info">KAM</span>' : ''}` },
        { k: 'cl', l: 'Cluster', v: (r) => (N.cl.find((c) => c.id === r.cl) || {}).name, r: (r) => `<a class="vp-cml" href="#/vpcustomers?cl=${r.cl}" data-stop="1">${esc((N.cl.find((c) => c.id === r.cl) || {}).name)}</a>` },
        { k: 'city', l: 'City' }, { k: 'store', l: 'Dark store' }, { k: 'se', l: 'SE' },
        { k: 'life', l: 'Lifecycle', r: (r) => `<span class="tmx-pri ${LCLS[r.life]}">${LN[r.life]}</span>` },
        { k: 'last', l: 'Last order', v: (r) => (r.last == null ? 9999 : r.last), r: (r) => (r.last == null ? '—' : r.last === 0 ? 'Today' : `${r.last} days ago`) },
        { k: 'gmv', l: 'GMV · 30 days', num: 1, r: (r) => (r.gmv ? P.inr(r.gmv) : '—') },
        { k: 'orders', l: 'Orders · 30 days', num: 1 },
      ];
      const cq = P.R && P.R.q && P.R.q.cl; if (cq) rows = rows.filter((r) => r.cl === cq);
      body = P.table({ id: 'vp-cust9', title: `<h3 class="vp-tth">Customers</h3>`, rows, cols, noun: 'customers', search: (r) => `${r.name} ${r.se} ${r.city} ${r.store} ${r.id}`, ph: 'Search customer, SE, city or store', sort: { k: 'gmv', d: -1 }, rowGo: (r) => `#/vpmechanic/${r.id}`, noCols: true, export: true, exportIcon: true, pageSize: 25 });
    }
    const kam = inScope.filter((r) => r.kam);
    const kl = `<p class="vp-mu vp-mdn">KAM kept out of SE and CM figures: ${P.num(kam.length)} key accounts · ${P.inr(kam.reduce((a, r) => a + r.gmv, 0))} a month. Use Show KAM to include them. Counts for North Cluster 1 are live customer records; other clusters are built to match the lifecycle counts on the Business view.</p>`;
    return `<div class="vp">${tiles}${P.vpFollow ? P.vpFollow() : ''}<section class="vp-ps">${filt}${partial()}${body}${kl}</section></div>`;
  };
  P.route('vpcustomers', { title: 'Customers', hdr2: true, noPeriod: true, filters: [], render: () => cuA(), actions: () => '<span class="vp-scope">All India · Customer book today</span>' + pvSel(), crumbs: () => [['Business', '#/vpanalytics'], ['Customers']] });

  /* ---- Customer detail (read-only, SA-05) ---- */
  P.route('vpmechanic', { title: 'Customer', hdr2: true, noPeriod: true, filters: [], crumbs: (R) => [['Business', '#/vpanalytics'], ['Customers', '#/vpcustomers'], [R.arg || 'Customer']],
    render: (R) => { const N = P.vpNat(); const r = getBook(N).find((x) => x.id === R.arg); if (!r) return `<div class="vp">${P.empty ? P.empty('Customer not found', 'It may be outside the current filters.', 'info') : ''}</div>`;
      const c = N.cl.find((z) => z.id === r.cl) || {}; const m = (D.mechanics || []).find((x) => x.id === r.id) || {};
      const kv = (l, v) => `<div class="cc5 c5-kpi vp-mk"><div class="c5-kh"><span>${l}</span></div><div class="c5-hero"><b class="num">${v}</b></div></div>`;
      const next = []; const h = hs(r.id);
      if (r.life === 'atrisk' || r.life === 'inactive') next.push(['Win-back visit', h % 3 === 0 ? 'Overdue' : 'Open', h % 3 === 0 ? 'crit' : 'med']);
      if (r.life === 'firstpending' || r.life === 'neverordered') next.push(['First-order push', 'Open', 'med']);
      if (m.followUp) { const fu = m.followUp; const od = /overdue/i.test(fu.due || ''); next.push([typeof fu === 'object' ? (fu.note || 'Follow up') : String(fu), od ? 'Overdue' : 'Open', od ? 'crit' : 'med']); } if (!next.length) next.push(['No open next step', 'Done', 'ok']);
      return `<div class="vp"><section class="vp-ps"><div class="vp-psh"><h3>${esc(r.name)}${r.kam ? ' <span class="tmx-pri info">KAM</span>' : ''}</h3><div class="vp-psr"><span class="tmx-pri ${LCLS[r.life]}">${LN[r.life]}</span></div></div>
        <div class="vp-k4">${kv('GMV · 30 days', r.gmv ? P.inr(r.gmv) : '—')}${kv('Orders · 30 days', P.num(r.orders))}${kv('Average order', r.aov ? P.inr(r.aov) : '—')}${kv('Last order', r.last == null ? '—' : r.last === 0 ? 'Today' : `${r.last} days ago`)}</div></section>
        <section class="vp-ps"><div class="vp-psh"><h3>Owner and place</h3></div><div class="vp-k4">${kv('Cluster', `<a class="vp-cml" href="#/vpanalytics?tab=territory&cl=${r.cl}">${esc(c.name || r.cl)}</a>`)}${kv('CM', c.cm ? `<a class="vp-cml" href="#/vpcm/${r.cl}">${esc(c.cm)}</a>` : '—')}${kv('SE', esc(r.se))}${kv('City · dark store', `${esc(r.city)} · ${esc(r.store)}`)}</div></section>
        <section class="vp-ps"><div class="vp-psh"><h3>SE next steps</h3></div><div class="vp-tw"><table class="c5-t vp-t vp-eqt"><thead><tr><th>Next step</th><th>Owner</th><th>Status</th></tr></thead><tbody>${next.map(([a, b, t]) => `<tr><td>${esc(a)}</td><td>${esc(r.se)}</td><td><span class="tmx-pri ${t}">${b}</span></td></tr>`).join('')}</tbody></table></div><p class="vp-mu vp-mdn">Read-only. SEs and their CM act on these; a VP cannot reassign or edit a customer.</p></section></div>`; } });
  /* ---- Orders (national order health; VP-29, and VP ≥ CM: CM-51 to CM-57). 9 Dec 2026 rebuild (campaigns-orders-vp-review-9dec.md):
     four tabs (Overview, Needs attention, Cancellations and returns, Order log) and an order page with a timeline. Every count comes from one
     set of order records per cluster: North Cluster 1 uses its live orders, the other clusters a fixed sample of the same size as their order count,
     so a KPI, the cluster table, the log and the order page always agree. The header's Cluster, City and Dark store filters apply to all of it. ---- */
  const OST = { Cancelled: 'crit', Returned: 'high', 'Not delivered': 'high', Returning: 'med', Placed: 'info', Delivered: 'ok', 'Out for delivery': 'info' };
  const OPER = [['7', 'Last 7 days'], ['30', 'Last 30 days']];
  const OF = () => (S.od = S.od || { per: '7', st: 'all', src: 'all' });
  P.A.vpOdF = (d) => { OF()[d.k] = d.v; };
  P.C.vpOdSt = (v) => { OF().st = v || 'all'; }; P.C.vpOdSrc = (v) => { OF().src = v || 'all'; };
  P.A.vpOdClear = () => { S.od = { per: OF().per, st: 'all', src: 'all' }; if (P.S.f) ['cluster', 'city', 'store'].forEach((k) => { P.S.f[k] = []; }); };
  P.A.vpOdRetry = () => { S.pv = null; };
  /* hs() is a plain string hash, so keys that differ only in their last letters give related values; hm() mixes it (murmur3 finaliser) */
  const hm = (str) => { let h = hs(str); h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; };
  const rnm = (k, a, b) => a + (hm(k) % 1000) / 1000 * (b - a); const rn = (k, a, b) => a + (hs(k) % 1000) / 1000 * (b - a); // rn: the plain one, still used by Field health below
  const RS = { Cancelled: (D.cancelReasons || ['Price changed', 'Ordered elsewhere', 'Delivery delay', 'Wrong item added', 'Credit not approved', 'Duplicate order']).concat(['Out of stock']), Returned: ['Wrong part', 'Damaged in transit', 'Quality issue', 'Not needed'], 'Not delivered': ['Shop closed', 'Address not found', 'Customer not reachable'], Returning: ['Wrong part'] };
  const MECH = () => (S._mech = S._mech || (() => { const m = {}; (D.mechanics || []).forEach((x) => { m[x.id] = x.name; }); return m; })());
  const MNAMES = () => (S._mn = S._mn || (D.mechanics || []).map((x) => x.name).filter(Boolean));
  // one set of order records for the last 30 days, all clusters (memoised per day)
  const ordAll = () => { const key = String(D.now); if (S._ord && S._ord.key === key) return S._ord.rows;
    const A = P.vpNoF ? P.vpNoF(() => P.vpNat()) : P.vpNat(); const rows = []; const nm = MNAMES(); const mech = MECH();
    A.cl.forEach((c) => { const o30 = Math.round(c.orders * (c.pg / Math.max(1, c.gmv))); const L = c.list || []; if (!L.length) return;
      if (c.real) { const real = (D.orders || []).filter((o) => o.daysAgo < 30); const keep = Math.min(1, o30 / Math.max(1, real.length));
        real.filter((o) => (hm(o.id + 'k') % 1000) / 1000 < keep).forEach((o) => { const se = L.find((s) => s.id === o.se); rows.push({ id: o.id, cl: c.id, store: se ? se.store : o.store, city: se ? se.city : o.city, se: se ? se.id : '', seN: se ? se.name : '', cust: mech[o.mech] || 'Customer ' + o.mech, st: o.status, why: o.cancelReason || (RS[o.status] ? RS[o.status][hm(o.id + 'w') % RS[o.status].length] : ''), amt: o.amount, ago: o.daysAgo, time: o.time || '', src: o.source === 'Self-order' ? 'Self' : 'Assisted', kam: !!o.kam, lines: o.lines || [], real: 1 }); }); return; }
      const cr = Math.min(0.14, Math.max(0.03, 0.054 * rnm(c.id + 'cn', 0.8, 1.25) * (c.id === 'STH1' ? 1.9 : 1))); const rr = Math.max(0.015, sum(L, (x) => x.returnsPct) / L.length); const nd = 0.006 + rnm(c.id + 'nd', 0, 0.008);
      for (let i = 0; i < o30; i++) { const k = c.id + 'o' + i; const ago = Math.min(29, Math.floor((hm(k + 'a') % 30000) / 1000)); const u = (hm(k + 's') % 10000) / 10000; const se = L[hm(k + 'se') % L.length];
        const b0 = ago === 0 ? 0.1 : 0; const st = u < b0 ? (u < 0.04 ? 'Placed' : 'Out for delivery') : u < b0 + cr ? 'Cancelled' : u < b0 + cr + rr ? (ago <= 2 && hm(k + 'rt') % 3 === 0 ? 'Returning' : 'Returned') : u < b0 + cr + rr + nd ? 'Not delivered' : 'Delivered';
        const kam = hm(k + 'km') % 400 === 0; const amt = kam ? 55000 + hm(k + 'v') % 70000 : Math.round((350 + Math.exp(rnm(k + 'v', 0, 3.6)) * 320) / 5) * 5;
        rows.push({ id: 'ORD-' + (700000 + (hm(k) % 299999)), cl: c.id, store: se.store, city: se.city, se: hm(k + 'org') % 9 === 0 ? '' : se.id, seN: se.name, cust: nm[hm(k + 'c') % Math.max(1, nm.length)] || 'Customer', st, why: RS[st] ? RS[st][hm(k + 'w') % RS[st].length] : '', amt, ago, time: `${9 + (hm(k + 'h') % 10)}:${String(hm(k + 'm') % 60).padStart(2, '0')}`, src: hm(k + 'src') % 100 < 64 ? 'Assisted' : 'Self', kam, lines: [] }); } });
    S._ord = { key, rows }; return rows; };
  // scope: the header filters (cluster, city, dark store) through P.vpNat(), then the period
  const scopeOf = () => { const N = P.vpNat(); const ids = new Set(N.cl.map((c) => c.id)); const ses = new Set(N.cl.flatMap((c) => (c.list || []).map((s) => s.id))); const st = new Set(N.cl.flatMap((c) => (c.list || []).map((s) => s.store)));
    return { N, keep: (r) => ids.has(r.cl) && (r.se ? ses.has(r.se) : st.has(r.store)) }; };
  const isBad = (r) => ['Cancelled', 'Not delivered'].includes(r.st);
  const odSet = () => { const f = OF(); const days = +f.per; const { N, keep } = scopeOf(); const all = ordAll().filter(keep); const cur = all.filter((r) => r.ago < days); const prev = all.filter((r) => r.ago >= days && r.ago < days * 2);
    return { N, f, days, all, cur, prev }; };
  const rate = (xs, st) => xs.filter((r) => [].concat(st).includes(r.st)).length / Math.max(1, xs.length);
  const lostOf = (xs) => sum(xs.filter((r) => isBad(r) && !r.kam), (r) => r.amt); // key-account orders stay out, as in retail GMV // the cancelled and undelivered orders' own values
  // order escalations the client defined: order burst (critical), large order cancelled (₹10k+), order issue not resolved in 24 h, delivery stuck
  const issues = (X0) => { const out = []; const { N, cur } = X0; const cm = (id) => (N.cl.find((c) => c.id === id) || {}).cm || ''; const cn = (id) => (N.cl.find((c) => c.id === id) || {}).name || id;
    N.cl.forEach((c) => { const nb = Math.round(rnm(c.id + 'bu', 0, 1.6) + (c.id === 'WST' ? 1 : 0)); for (let i = 0; i < nb; i++) { const k = c.id + 'b' + i; const se = (c.list || [])[hm(k) % Math.max(1, (c.list || []).length)]; if (!se) continue; const n = 10 + hm(k + 'n') % 11; const h = 1 + hm(k + 'h') % 20;
      out.push({ k: 'burst', sev: 0, tag: 'Order burst', tone: 'crit', t: `${n} orders in 5 minutes by ${esc(se.name)}`, sub: `${esc(c.name)} · ${esc(se.store)} · ${h} h ago${h >= 2 ? ' · escalated to you' : ''}`, v: P.inr(n * (1800 + hm(k + 'v') % 2400)), cl: c.id, cm: c.cm, msg: `${n} orders came from ${se.name} (${se.store}) in 5 minutes, ${h} h ago. Please check they are real before they ship.` }); } });
    cur.filter((r) => r.st === 'Cancelled' && r.amt >= 10000 && !r.kam && r.ago <= 2).forEach((r) => out.push({ k: 'large', sev: 1, tag: 'Large cancellation', tone: 'high', t: `${esc(r.cust)} cancelled a ${P.inr(r.amt)} order`, sub: `${esc(cn(r.cl))} · ${esc(r.store)} · ${esc(r.why || 'No reason given')} · ${r.ago === 0 ? 'today' : r.ago === 1 ? 'yesterday' : r.ago + ' days ago'}`, v: P.inr(r.amt), cl: r.cl, cm: cm(r.cl), id: r.id, msg: `${r.cust} cancelled ${r.id} (${P.inr(r.amt)}): ${r.why || 'no reason given'}. Can the SE win it back today?` }));
    cur.filter((r) => ['Not delivered', 'Returning'].includes(r.st) && r.ago >= 1 && r.ago <= 4 && hm(r.id + 'res') % 4 === 0).forEach((r) => { const h = 24 * r.ago + hm(r.id + 'hh') % 20; out.push({ k: 'issue', sev: 2, tag: `Open ${h} h`, tone: h >= 48 ? 'crit' : 'high', t: `${r.st === 'Returning' ? 'Return pickup' : 'Failed delivery'} for ${esc(r.cust)} not resolved`, sub: `${esc(cn(r.cl))} · ${esc(r.store)} · ${esc(r.why)}${h >= 48 ? ' · past the 48 h escalation' : ''}`, v: P.inr(r.amt), cl: r.cl, cm: cm(r.cl), id: r.id, msg: `${r.id} for ${r.cust} has been open ${h} h (${r.why}). Please close it today.` }); });
    cur.filter((r) => ['Placed', 'Out for delivery'].includes(r.st) && r.ago >= 1 && r.ago <= 2 && hm(r.id + 'stk') % 5 === 0).forEach((r) => out.push({ k: 'stuck', sev: 3, tag: 'Stuck', tone: 'med', t: `${esc(r.cust)}’s order is still ${r.st.toLowerCase()}`, sub: `${esc(cn(r.cl))} · ${esc(r.store)} · placed ${r.ago} day${r.ago === 1 ? '' : 's'} ago`, v: P.inr(r.amt), cl: r.cl, cm: cm(r.cl), id: r.id, msg: `${r.id} for ${r.cust} is still ${r.st.toLowerCase()} after ${r.ago} day(s). Please chase the dark store.` }));
    return out.sort((a, b) => a.sev - b.sev || (b.tone === 'crit') - (a.tone === 'crit')); };
  const kv = (key, l, v, sub, cur, o) => { o = o || {}; const f = OF(); const m = cur == null ? null : Object.assign(P.kCmp(cur, o.prev != null ? o.prev : P.kPrev('vo-' + key, cur, { per: f.per, int: o.int, sp: o.sp || 0.1 }), 'week', { abs: o.int || o.pt, inv: o.inv, pt: o.pt }), { l: f.per === '30' ? 'vs the 30 days before' : 'vs the week before' });
    return `<div class="cc5 c5-kpi vp-mk" title="${esc(String(sub).replace(/<[^>]+>/g, ''))}"><div class="c5-kh"><span>${l}</span></div><div class="c5-hero"><b class="num">${v}</b></div>${m ? P.kFoot(m) : `<div class="vp-mks">${sub}</div>`}</div>`; };
  const ago = (d) => (d === 0 ? 'Today' : d === 1 ? 'Yesterday' : `${d} days ago`);
  const msgBtn = (cl, text, label, sm) => `<button type="button" class="btn${sm ? ' sm' : ''}" data-stop="1" data-act="modal" data-n="vpNudgeCm" data-cls="${cl}" data-text="${esc(text)}">${label}</button>`;
  const ODT = [['overview', 'Overview'], ['attention', 'Needs attention'], ['cancel', 'Cancellations and returns'], ['log', 'Order log']];
  const odOverview = (X0) => { const { N, cur, prev, days, f } = X0;
    const cl = N.cl.map((c) => { const xs = cur.filter((r) => r.cl === c.id); const px = prev.filter((r) => r.cl === c.id); return { id: c.id, name: c.name, cm: c.cm, o: xs.length, canc: rate(xs, 'Cancelled'), pc: rate(px, 'Cancelled'), ret: rate(xs, ['Returned', 'Returning']), nd: xs.filter((r) => r.st === 'Not delivered').length, lost: lostOf(xs), as: xs.filter((r) => r.src === 'Assisted').length / Math.max(1, xs.length), xs }; });
    const iss = issues(X0); const bursts = iss.filter((x) => x.k === 'burst').length;
    const tiles = `<div class="vp-k6">${kv('o', 'Orders', P.num(cur.length), OPER.find((x) => x[0] === f.per)[1], cur.length, { prev: prev.length, sp: 0.06 })}${kv('c', 'Cancelled', P.pct(rate(cur, 'Cancelled')), 'Share of orders cancelled', rate(cur, 'Cancelled'), { prev: rate(prev, 'Cancelled'), inv: 1, pt: 1 })}${kv('r', 'Returns', P.pct(rate(cur, ['Returned', 'Returning'])), 'Share of orders returned', rate(cur, ['Returned', 'Returning']), { prev: rate(prev, ['Returned', 'Returning']), inv: 1, pt: 1 })}${kv('n', 'Not delivered', P.num(cur.filter((r) => r.st === 'Not delivered').length), 'Orders the dark store could not deliver', cur.filter((r) => r.st === 'Not delivered').length, { prev: prev.filter((r) => r.st === 'Not delivered').length, int: 1, inv: 1 })}${kv('l', 'Value lost', P.inr(lostOf(cur)), 'Cancelled and undelivered orders, their own values', lostOf(cur), { prev: lostOf(prev), inv: 1 })}${kv('b', 'Order bursts', P.num(bursts), '10 to 20 orders from one SE in 5 minutes', bursts, { int: 1, inv: 1, sp: 0.4 })}</div>`;
    // insights: say why, one number each
    const items = []; const wc = cl.filter((x) => x.o >= 20).sort((a, b) => b.canc - a.canc)[0]; const avgC = rate(cur, 'Cancelled');
    if (wc && wc.canc > avgC * 1.15) { const rs = {}; wc.xs.filter((r) => r.st === 'Cancelled').forEach((r) => { rs[r.why] = (rs[r.why] || 0) + 1; }); const top = Object.entries(rs).sort((a, b) => b[1] - a[1])[0] || ['', 0];
      items.push({ pre: `${esc(wc.name)} cancels `, k: P.pct(wc.canc), tone: 'neg', post: ' of its orders', why: `${esc(top[0] || 'Mixed reasons')} is the top reason; India cancels ${P.pct(avgC)}`, href: `#/vporders?tab=cancel` }); }
    const rAll = {}; cur.filter((r) => r.st === 'Cancelled').forEach((r) => { rAll[r.why] = (rAll[r.why] || 0) + r.amt; }); const tr = Object.entries(rAll).sort((a, b) => b[1] - a[1])[0];
    if (tr) items.push({ pre: `${esc(tr[0])} cost `, k: P.inr(tr[1]), tone: 'neg', post: ' in cancelled orders', why: tr[0] === 'Out of stock' ? 'Dark stores ran out of items shops had ordered' : tr[0] === 'Price changed' ? 'Shops cancel when the price moves after they order' : 'The biggest single reason for lost orders', href: '#/vporders?tab=cancel' });
    const op = iss.filter((x) => x.k === 'issue' || x.k === 'burst'); if (op.length) items.push({ pre: '', k: `${op.length} order issues`, tone: 'neg', post: ' are open past their time limit', why: `${op.filter((x) => x.k === 'burst').length} bursts and ${op.filter((x) => x.k === 'issue').length} failed deliveries or pickups not closed`, href: '#/vporders?tab=attention' });
    const lowA = cl.filter((x) => x.o >= 20).sort((a, b) => a.as - b.as)[0]; if (lowA) items.push({ pre: `${esc(lowA.name)}: `, k: P.pct(lowA.as), tone: lowA.as < 0.55 ? 'neg' : '', post: ' of orders placed with an SE', why: 'Self-placed orders are not credited to an SE, so their visits are not turning into orders', href: '#/vporders?tab=log' });
    const ai = P.vpIns ? P.vpIns({ title: 'Order insights', items, max: 3 }) : '';
    // orders a day against the period before
    const nD = days; const by = (xs, off) => Array.from({ length: nD }, (_, i) => xs.filter((r) => r.ago === off + nD - 1 - i).length);
    const now = new Date(D.now); const labels = Array.from({ length: nD }, (_, i) => { const d = new Date(now.getTime() - (nD - 1 - i) * 864e5); return nD > 10 && i % 5 && i !== nD - 1 ? '' : `${d.getDate()} ${d.toLocaleString('en-GB', { month: 'short' })}`; });
    const ln = P.line({ w: 640, h: 240, labels, series: [{ l: 'Orders', v: by(cur, 0), c: '#1f3a7a', area: 1, fade: 0.22, dots: nD > 10 ? 0 : 1 }, { l: 'Period before', v: by(prev, nD), c: '#5b7fd0', dash: 1 }], fmt: (v) => P.num(Math.round(v)), min: 0 });
    const trend = `<section class="vp-sec vco-c"><div class="vp-sh"><h3>Orders a day</h3></div>${ln}<div class="vt-lk"><span><i class="d"></i>Orders</span><span><i class="ds"></i>${f.per === '30' ? 'The 30 days before' : 'The week before'}</span></div></section>`;
    const src = `<section class="vp-sec vco-c"><div class="vp-sh"><h3>Placed with an SE</h3></div><div class="vco-hb">${P.ch.hbars(cl.slice().sort((a, b) => b.as - a.as).map((x) => ({ l: x.name, v: x.as, href: `#/vporders?tab=log` })), { max: 1, fmt: (v) => P.pct(v) })}</div><p class="vp-mu">Share of each cluster’s orders an SE placed or helped place; the rest the customer placed alone.</p></section>`;
    const tr2 = (r) => { const dl = r.canc - r.pc; return `<small class="${dl > 0.002 ? 'neg' : dl < -0.002 ? 'pos' : ''}">${dl > 0.002 ? '▲' : dl < -0.002 ? '▼' : ''} ${Math.abs(dl * 100).toFixed(1)} pts</small>`; };
    const cols = [
      { k: 'name', l: 'Cluster', v: (r) => r.name, r: (r) => `<b>${esc(r.name)}</b><small>${esc(r.cm)}</small>` },
      { k: 'o', l: 'Orders', num: 1, r: (r) => P.num(r.o) },
      { k: 'canc', l: 'Cancelled', num: 1, r: (r) => `<span class="${r.canc > avgC * 1.3 ? 'neg' : ''}">${P.pct(r.canc)}</span>${tr2(r)}` },
      { k: 'ret', l: 'Returns', num: 1, r: (r) => P.pct(r.ret) },
      { k: 'nd', l: 'Not delivered', num: 1, r: (r) => P.num(r.nd) },
      { k: 'lost', l: 'Value lost', num: 1, r: (r) => P.inr(r.lost) },
      { k: 'as', l: 'Placed with an SE', num: 1, r: (r) => P.pct(r.as) },
    ];
    const tbl = `<section class="vp-ps vp-ttl">${P.table({ id: 'vp-ord9-cl', title: '<h3 class="vp-tth">Order health by cluster</h3>', rows: cl, cols, noun: 'clusters', sort: { k: 'canc', d: -1 }, rowGo: (r) => `#/vpcm/${r.id}`, noCols: true, export: true, exportIcon: true, pageSize: 25 })}</section>`;
    return `${tiles}${ai}<div class="vco-2">${trend}${src}</div>${tbl}`; };
  const odAttention = (X0) => { const iss = issues(X0); const cnt = (k) => iss.filter((x) => x.k === k).length;
    const tiles = `<div class="vp-k4">${kv('ab', 'Order bursts', P.num(cnt('burst')), 'Critical: CM at once, you after 2 h')}${kv('al', 'Large cancellations', P.num(cnt('large')), '₹10,000 or more, last 2 days')}${kv('ai', 'Issues open past 24 h', P.num(cnt('issue')), 'Failed deliveries and pickups')}${kv('as', 'Stuck orders', P.num(cnt('stuck')), 'Placed or out for delivery since yesterday')}</div>`;
    if (!iss.length) return tiles + `<div class="vp-state"><b>Nothing needs you</b><span>No bursts, large cancellations or open order issues in this period.</span></div>`;
    const list = P.vpNeed ? P.vpNeed({ id: 'vo-att', title: 'Needs your attention', show: 8, items: iss.map((x) => ({ tag: x.tag, tone: x.tone, t: x.t, sub: x.sub, v: x.v, act: x.id ? `data-act="go" data-href="#/vporder/${x.id}"` : '', cta: msgBtn(x.cl, x.msg, `Ask ${esc(String(x.cm).split(' ')[0])}`, 1) })) }) : '';
    return `${tiles}${list}<p class="vp-mu vp-mdn">Escalation times follow the client’s rules: an order burst goes to the Distribution Lead at 30 minutes and to you at 2 hours; an order issue goes to the CM at 24 hours and the Distribution Lead at 48.</p>`; };
  const odCancel = (X0) => { const { N, cur, prev } = X0; const can = cur.filter((r) => r.st === 'Cancelled'); const ret = cur.filter((r) => ['Returned', 'Returning'].includes(r.st));
    const won = can.filter((r) => hm(r.id + 'won') % 100 < 34 + (r.why === 'Out of stock' ? 18 : 0)).length; const pick = cur.filter((r) => r.st === 'Returning').length + Math.round(ret.length * 0.12); const wa = Math.round(cur.length * 0.0055);
    const tiles = `<div class="vp-k6">${kv('cc', 'Cancelled orders', P.num(can.length), 'In the period', can.length, { prev: prev.filter((r) => r.st === 'Cancelled').length, int: 1, inv: 1 })}${kv('cl', 'Value lost', P.inr(lostOf(cur)), 'Cancelled and undelivered orders', lostOf(cur), { prev: lostOf(prev), inv: 1 })}${kv('cw', 'Won back', P.pct(won / Math.max(1, can.length)), 'Customers who ordered again within 7 days', won / Math.max(1, can.length), { pt: 1 })}${kv('cr', 'Returns', P.num(ret.length), 'Returned or being picked up', ret.length, { prev: prev.filter((r) => ['Returned', 'Returning'].includes(r.st)).length, int: 1, inv: 1 })}${kv('cwc', 'Warranty claims', P.num(wa), 'Battery warranty claims raised', wa, { int: 1, inv: 1, sp: 0.2 })}${kv('cp', 'Pickups pending', P.num(pick), 'Returns waiting for a pickup', pick, { int: 1, inv: 1, sp: 0.2 })}</div>`;
    const agg = (xs) => { const m = {}; xs.forEach((r) => { const k = r.why || 'Not given'; m[k] = m[k] || { n: 0, v: 0 }; m[k].n++; m[k].v += r.amt; }); return Object.entries(m).map(([l, o]) => ({ l, v: o.n, amt: o.v })).sort((a, b) => b.v - a.v); };
    const rc = agg(can), rr = agg(ret);
    const bars = (rows, tot) => `<div class="vco-hb">${P.ch.hbars(rows.map((x) => ({ l: x.l, v: x.v, amt: x.amt })), { fmt: (v, x) => `${P.num(v)} · ${P.inr(x.amt)}` })}</div>`;
    const two = `<div class="vco-2 vco-2e"><section class="vp-sec vco-c"><div class="vp-sh"><h3>Why orders were cancelled</h3></div>${rc.length ? bars(rc) : '<p class="vp-mu">No cancellations in this period.</p>'}</section><section class="vp-sec vco-c"><div class="vp-sh"><h3>Why orders came back</h3></div>${rr.length ? bars(rr) : '<p class="vp-mu">No returns in this period.</p>'}</section></div>`;
    const cl = N.cl.map((c) => { const xs = cur.filter((r) => r.cl === c.id); const cc = xs.filter((r) => r.st === 'Cancelled'); const a = agg(cc)[0]; const rt = xs.filter((r) => ['Returned', 'Returning'].includes(r.st));
      return { id: c.id, name: c.name, cm: c.cm, n: cc.length, rate: cc.length / Math.max(1, xs.length), lost: lostOf(xs), top: a ? a.l : '—', won: cc.filter((r) => hm(r.id + 'won') % 100 < 34 + (r.why === 'Out of stock' ? 18 : 0)).length / Math.max(1, cc.length), ret: rt.length, wa: Math.round(xs.length * 0.0055), pick: xs.filter((r) => r.st === 'Returning').length + Math.round(rt.length * 0.12) }; });
    const cols = [
      { k: 'name', l: 'Cluster', v: (r) => r.name, r: (r) => `<b>${esc(r.name)}</b><small>${esc(r.cm)}</small>` },
      { k: 'n', l: 'Cancelled', num: 1, v: (r) => r.rate, r: (r) => `${P.num(r.n)}<small>${P.pct(r.rate)} of orders</small>` },
      { k: 'lost', l: 'Value lost', num: 1, r: (r) => P.inr(r.lost) }, { k: 'top', l: 'Top reason' },
      { k: 'won', l: 'Won back', num: 1, r: (r) => P.pct(r.won) }, { k: 'ret', l: 'Returns', num: 1, r: (r) => P.num(r.ret) },
      { k: 'wa', l: 'Warranty claims', num: 1, r: (r) => P.num(r.wa) }, { k: 'pick', l: 'Pickups pending', num: 1, r: (r) => P.num(r.pick) },
    ];
    const tbl = `<section class="vp-ps vp-ttl">${P.table({ id: 'vp-ord9-cn', title: '<h3 class="vp-tth">By cluster</h3>', rows: cl, cols, noun: 'clusters', sort: { k: 'n', d: -1 }, rowGo: (r) => `#/vpcm/${r.id}`, noCols: true, export: true, exportIcon: true, pageSize: 25 })}</section>`;
    return `${tiles}${two}${tbl}`; };
  const odLog = (X0) => { const { N, cur, f } = X0; const cn = (id) => (N.cl.find((c) => c.id === id) || {}).name || id;
    const STG = { all: () => true, ok: (r) => r.st === 'Delivered', move: (r) => ['Placed', 'Out for delivery'].includes(r.st), Cancelled: (r) => r.st === 'Cancelled', ret: (r) => ['Returned', 'Returning'].includes(r.st), 'Not delivered': (r) => r.st === 'Not delivered' };
    const rows = cur.filter((r) => (STG[f.st] || STG.all)(r) && (f.src === 'all' || r.src === f.src));
    const tools = P.ddF('vp-odst', 'Status', [['all', 'All'], ['ok', 'Delivered'], ['move', 'On the way'], ['Cancelled', 'Cancelled'], ['ret', 'Returned'], ['Not delivered', 'Not delivered']], f.st, 'vpOdSt', { on: f.st !== 'all' }) + P.ddF('vp-odsrc', 'Placed by', [['all', 'All'], ['Assisted', 'With an SE'], ['Self', 'Customer alone']], f.src, 'vpOdSrc', { on: f.src !== 'all' });
    const cols = [
      { k: 'id', l: 'Order', r: (r) => `<b>${esc(r.id)}</b>${r.kam ? '<small>Key account</small>' : `<small>${esc(r.time ? ago(r.ago) + ', ' + r.time : ago(r.ago))}</small>`}`, v: (r) => r.ago * 1e4 - (parseInt(String(r.time).replace(':', ''), 10) || 0) },
      { k: 'cust', l: 'Customer', r: (r) => `${esc(r.cust)}<small>${esc(r.store)} · ${esc(cn(r.cl))}</small>` },
      { k: 'st', l: 'Status', r: (r) => `<span class="tmx-pri ${OST[r.st] || 'med'}">${esc(r.st)}</span>` },
      { k: 'seN', l: 'SE', v: (r) => (r.se ? r.seN : ''), r: (r) => (r.se ? esc(r.seN) : '<span class="vp-mu">No SE</span>') },
      { k: 'src', l: 'Placed by', r: (r) => (r.src === 'Assisted' ? 'With an SE' : 'Customer alone') },
      { k: 'amt', l: 'Value', num: 1, r: (r) => P.inr(r.amt) },
    ];
    if (!rows.length) return `<section class="vp-ps vp-ttl"><div class="vp-state"><b>No orders match</b><span>Try another status, or clear the header filters.</span><button type="button" class="btn sm" data-act="vpOdClear">Clear filters</button></div></section>`;
    return `<section class="vp-ps vp-ttl">${P.table({ id: 'vp-ord9-log', title: '<h3 class="vp-tth">Orders</h3>', tools, rows, cols, noun: 'orders', search: (r) => `${r.id} ${r.cust} ${r.seN} ${r.store}`, ph: 'Search order, customer, SE or store', sort: { k: 'id', d: 1 }, rowGo: (r) => `#/vporder/${r.id}`, noCols: true, export: true, exportIcon: true, pageSize: 25 })}<p class="vp-mu vp-mdn">Orders above ₹50,000 are key-account orders: they show here but stay out of retail GMV and SE and CM figures. Read-only; CMs and SEs act on orders.</p></section>`; };
  const odA = (R) => { R = R || P.R || { q: {} }; const q = R.q || {}; const sm = q.state || S.pv; const tab = ODT.some((t) => t[0] === q.tab) ? q.tab : 'overview'; const f = OF();
    const X0 = odSet(); const nIss = tab === 'attention' ? 0 : issues(X0).length;
    const seg = `<div class="pseg" role="tablist" aria-label="Period">${OPER.map(([v, l]) => `<button type="button" role="tab" aria-selected="${f.per === v}" class="${f.per === v ? 'on' : ''}" data-act="vpOdF" data-k="per" data-v="${v}">${l}</button>`).join('')}</div>`;
    const tabs = P.tabs(ODT.map(([id, l]) => ({ id, l, c: id === 'attention' ? (tab === 'attention' ? issues(X0).length : nIss) || '' : '' })), tab, (id) => '#/vporders' + (id === 'overview' ? '' : '?tab=' + id)).replace(/<\/nav>$/, seg + '</nav>');
    let body;
    if (sm === 'loading') body = `<div class="vp-skel">${'<i></i>'.repeat(8)}</div>`;
    else if (sm === 'error') body = stateBox('error').replace('vpCuRetry', 'vpOdRetry').replace('customers', 'orders').replace('customer book', 'order data');
    else if (sm === 'none') body = stateBox('none').replace('Customer data', 'Order data');
    else if (sm === 'empty' || !X0.cur.length) body = stateBox('empty').replace('customers', 'orders').replace('vpCuClear', 'vpOdClear');
    else body = (tab === 'attention' ? odAttention : tab === 'cancel' ? odCancel : tab === 'log' ? odLog : odOverview)(X0);
    return `<div class="vp vco-od">${tabs}${partial()}${body}</div>`; };
  P.route('vporders', { title: 'Orders', hdr2: true, noPeriod: true, filters: [], render: (R) => odA(R), actions: () => pvSel(), crumbs: () => [['Business', '#/vpanalytics'], ['Orders']] });
  P.navOwner.vporder = 'vporders';

  /* ---- Order page (read-only; CM-57 timeline) ---- */
  P.route('vporder', { title: (R) => esc((R || P.R).arg || 'Order'), hdr2: true, noPeriod: true, noFilters: true, filters: [], crumbs: (R) => [['Orders', '#/vporders'], [R.arg || 'Order']],
    actions: (R) => { R = R || P.R; const o = ordAll().find((x) => x.id === R.arg); return o ? `<span class="tmx-pri ${OST[o.st] || 'med'}">${esc(o.st)}</span>` : ''; },
    render: (R) => { const N = P.vpNoF ? P.vpNoF(() => P.vpNat()) : P.vpNat(); const o = ordAll().find((x) => x.id === R.arg) || (() => { const r0 = (D.orders || []).find((x) => x.id === R.arg); return r0 ? { id: r0.id, cl: 'NC1', store: r0.store, city: r0.city, se: r0.se || '', seN: r0.se || '', cust: MECH()[r0.mech] || r0.mech, st: r0.status, why: r0.cancelReason || '', amt: r0.amount, ago: r0.daysAgo, time: r0.time, src: r0.source === 'Self-order' ? 'Self' : 'Assisted', kam: !!r0.kam, lines: r0.lines || [] } : null; })();
      if (!o) return `<div class="vp">${P.empty ? P.empty('Order not found', 'It may be older than 30 days.', 'info') : ''}</div>`;
      const c = N.cl.find((z) => z.id === o.cl) || {}; const sku = D.skus || [];
      let lines = o.lines && o.lines.length ? o.lines.map((l) => { const k = sku.find((x) => x.id === l.sku); return { n: k ? k.name : l.sku, b: k ? k.brand || '' : '', q: l.qty, p: l.price }; }) : null;
      if (!lines) { const pool = sku.length ? sku : [{ name: 'Engine oil 1 L', price: 380 }]; const nL = 1 + hm(o.id + 'nl') % 3; let left = o.amt; lines = Array.from({ length: nL }, (_, i) => { const k = pool[hm(o.id + 'l' + i) % pool.length]; const p = Math.max(50, Math.round(k.price || k.mrp || 300)); const q = i === nL - 1 ? Math.max(1, Math.round(left / p)) : Math.max(1, Math.round(o.amt / nL / p)); left -= q * p; return { n: k.name || 'Item', b: k.brand || '', q, p }; }); }
      const tot = sum(lines, (l) => l.q * l.p);
      const t0 = o.time || '10:00'; const [hh, mm] = t0.split(':').map((x) => +x || 0); const at = (min) => { const m2 = hh * 60 + mm + min; return `${String(Math.floor(m2 / 60) % 24).padStart(2, '0')}:${String(m2 % 60).padStart(2, '0')}`; };
      const day = (d) => (o.ago - d <= 0 ? 'Today' : o.ago - d === 1 ? 'Yesterday' : `${o.ago - d} days ago`);
      const tl = [[day(0) + ', ' + t0, `Placed ${o.src === 'Assisted' && o.se ? 'with ' + esc(o.seN) : 'by the customer'}`]];
      if (o.st === 'Cancelled') tl.push([day(0) + ', ' + at(35), `Cancelled · ${esc(o.why || 'no reason given')}`]);
      else { tl.push([day(0) + ', ' + at(20), `Confirmed and packed at ${esc(o.store)}`]); if (o.st !== 'Placed') tl.push([day(0) + ', ' + at(100), 'Out for delivery']);
        if (o.st === 'Not delivered') tl.push([day(0) + ', ' + at(190), `Not delivered · ${esc(o.why)}`]); else if (!['Placed', 'Out for delivery'].includes(o.st)) tl.push([day(0) + ', ' + at(160), 'Delivered']);
        if (['Returned', 'Returning'].includes(o.st)) tl.push([day(Math.min(o.ago, 1)) + ', ' + at(60), `Return asked · ${esc(o.why)}`]); if (o.st === 'Returned') tl.push([day(Math.min(o.ago, 2)) + ', ' + at(120), 'Picked up and refunded']); }
      const kv2 = (l, v) => `<div class="cc5 c5-kpi vp-mk"><div class="c5-kh"><span>${l}</span></div><div class="c5-hero"><b class="num">${v}</b></div></div>`;
      return `<div class="vp vco-op"><div class="vp-k4">${kv2('Order value', P.inr(o.amt))}${kv2('Placed', esc(o.ago === 0 ? `Today ${t0}` : ago(o.ago)))}${kv2('Placed by', o.src === 'Assisted' ? 'With an SE' : 'Customer alone')}${kv2('Counts in retail GMV', o.kam ? 'No, key account' : ['Cancelled', 'Not delivered'].includes(o.st) ? 'No, not delivered' : 'Yes')}</div>
        <div class="vco-2"><section class="vp-sec vco-c"><div class="vp-sh"><h3>Items</h3></div><div class="vco-it">${lines.map((l) => `<div><span><b>${esc(l.n)}</b><small>${esc(l.b ? l.b + ' · ' : '')}${P.num(l.q)} × ${P.inr(l.p)}</small></span><b class="num">${P.inr(l.q * l.p)}</b></div>`).join('')}</div><div class="vco-tot"><span>Order total</span><b class="num">${P.inr(tot)}</b></div></section>
        <section class="vp-sec vco-c"><div class="vp-sh"><h3>Timeline</h3></div><ol class="vco-tl">${tl.map(([w, t]) => `<li><i></i><div><b>${t}</b><small>${w}</small></div></li>`).join('')}</ol></section></div>
        <section class="vp-sec vco-c"><div class="vp-sh"><h3>Customer and owner</h3></div><dl class="vco-dl2">${[['Customer', esc(o.cust)], ['Dark store', `${esc(o.store)} · ${esc(o.city)}`], ['Cluster', c.name ? `<a class="vp-cml" href="#/vpcm/${o.cl}">${esc(c.name)}</a> · ${esc(c.cm)}` : esc(o.cl)], ['SE', o.se ? `<a class="vp-cml" href="#/vpse/${encodeURIComponent(o.se)}">${esc(o.seN || o.se)}</a>` : 'No SE (organic customer)']].map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl><p class="vp-mu">Read-only. A VP cannot edit, cancel or reassign an order; ask the CM.</p></section></div>`; } });
  /* ---- Field health (VP-own, per cluster; read-only) ---- */
  const FSIG = [['all', 'All flagged'], ['fair', 'Fair-day risk'], ['driveby', 'Drive-by'], ['idle', 'Idle 2 h+'], ['flags', 'Any flag']];
  P.A.vpFhF = (d) => { S.fh = d.v; };
  const fhA = (R) => {
    const N = P.vpNat(); const c = N.cl.find((z) => z.id === R.arg); const sm = (P.R && P.R.q && P.R.q.state) || S.pv;
    if (!c) return `<div class="vp">${P.empty ? P.empty('Cluster not found', 'Pick a cluster from Territories.', 'info') : ''}</div>`;
    const sig = (P.R && P.R.q && P.R.q.sig) || S.fh || 'all';
    const T = (l, v, sub) => `<div class="cc5 c5-kpi vp-mk"><div class="c5-kh"><span>${l}</span></div><div class="c5-hero"><b class="num">${v}</b></div><div class="vp-mks">${sub}</div></div>`;
    const tiles = `<div class="vp-k6">${T('On duty', `${c.duty.on} of ${c.ses}`, `${c.duty.notin} not in, ${c.duty.leave} on leave`)}${T('Idle 2 h+', c.idle, 'On duty, no activity')}${T('Fair-day risk', c.fair, 'SEs unlikely to finish a fair day')}${T('Drive-by share', pct0(c.driveby), 'Passed by, no real check-in')}${T('With flags', c.flagged, 'SEs with at least one flag')}${T('Orders today', P.num(c.ordersToday || 0), 'From this cluster')}</div>`;
    const filt = `<div class="vp-fbar"><div><span class="vp-dl">Show</span><div class="vp-fchips" role="group">${FSIG.map(([v, l]) => `<button type="button" class="${sig === v ? 'on' : ''}" data-act="vpFhF" data-v="${v}">${l}</button>`).join('')}</div></div></div>`;
    const keep = (x) => (sig === 'fair' ? x.fairRisk : sig === 'driveby' ? x.driveby > 0.18 : sig === 'idle' ? x.idle : sig === 'flags' ? x.flags.length > 0 : x.fairRisk || x.idle || x.driveby > 0.18 || x.flags.length > 0);
    const rows = c.list.filter(keep);
    const cols = [
      { k: 'name', l: 'SE', r: (x) => `<b>${esc(x.name)}</b>` }, { k: 'store', l: 'Dark store' },
      { k: 'band', l: 'Cohort', r: (x) => `<span class="tmx-pri ${x.band === 'risk' ? 'crit' : x.band === 'watch' ? 'med' : x.band === 'new' ? 'info' : 'ok'}">${x.band === 'risk' ? 'Red' : x.band === 'watch' ? 'Yellow' : x.band === 'new' ? 'New' : 'Green'}</span>` },
      { k: 'fairRisk', l: 'Fair-day risk', v: (x) => (x.fairRisk ? 1 : 0), r: (x) => (x.fairRisk ? '<span class="tmx-pri high">At risk</span>' : '—') },
      { k: 'driveby', l: 'Drive-by', num: 1, r: (x) => `<span class="${x.driveby > 0.18 ? 'neg' : ''}">${pct0(x.driveby)}</span>` },
      { k: 'idle', l: 'Idle', v: (x) => (x.idle ? 1 : 0), r: (x) => (x.idle ? '<span class="tmx-pri med">2 h+</span>' : '—') },
      { k: 'flags', l: 'Flags', v: (x) => x.flags.length, r: (x) => esc(x.flags.slice(0, 2).join(', ') || '—') },
    ];
    let body;
    if (sm === 'loading') body = `<div class="vp-skel">${'<i></i>'.repeat(8)}</div>`;
    else if (sm === 'error') body = stateBox('error').replace('vpCuRetry', 'vpPvReset').replace('customers', 'field health').replace('customer book', 'field health data');
    else if (sm === 'none') body = stateBox('none').replace('Customer data', 'Field health data');
    else if (sm === 'empty' || !rows.length) body = stateBox('empty').replace('No customers match', 'No SEs match').replace('vpCuClear', 'vpFhAll');
    else body = P.table({ id: 'vp-fh9', title: `<h3 class="vp-tth">SEs to look at</h3>`, rows, cols, noun: 'SEs', search: (x) => `${x.name} ${x.store}`, ph: 'Search SE or dark store', rowGo: (x) => `#/vpse/${x.id}`, sort: { k: 'driveby', d: -1 }, noCols: true, export: true, exportIcon: true, pageSize: 25 });
    return `<div class="vp">${tiles}<section class="vp-ps">${filt}${partial()}${body}<p class="vp-mu vp-mdn">Read-only. The CM acts on these; the VP sees who needs attention. Drive-by = a GPS pass-by with no real check-in. Same numbers as CM & Team Performance.</p></section></div>`;
  };
  P.A.vpFhAll = () => { S.fh = 'all'; };
  P.A.vpPvReset = () => { S.pv = null; };
  P.route('vpfield', { title: 'Field health', hdr2: true, noPeriod: true, filters: [], render: fhA, actions: () => pvSel(), crumbs: (R) => { const c = (P.vpNat().cl.find((z) => z.id === R.arg) || {}); return [['Business', '#/vpanalytics'], ['Territories', '#/vpanalytics?tab=territory'], [c.name || 'Field health']]; } });
  /* ---- VP Products & Brands (all-India, by cluster; read-only) ---- */
  const CATN = { lub: 'Lubricants', flt: 'Filters', brk: 'Brakes', trn: 'Transmission', ele: 'Electricals', cab: 'Cables', spr: 'Spares' };
  P.A.vpPrM = (d) => { S.prm = d.v; };
  const prA = () => {
    const N = P.vpNat(); const sm = (P.R && P.R.q && P.R.q.state) || S.pv; const mode = S.prm === 'brand' ? 'brand' : 'cat';
    const sk = D.skus || []; const keyOf = (x) => (mode === 'cat' ? x.cat : x.brand); const nameOf = (k) => (mode === 'cat' ? CATN[k] || k : k);
    const keys = [...new Set(sk.map(keyOf))]; const tot = sum(sk, (x) => x.gmv) || 1; const totP = sum(sk.filter((x) => x.partnr), (x) => x.gmv);
    const gm = sum(N.cl, (c) => c.gmv);
    const rows = keys.map((k) => { const xs = sk.filter((x) => keyOf(x) === k); const g = sum(xs, (x) => x.gmv); const pv = sum(xs, (x) => x.prevGmv); const cell = {};
      N.cl.forEach((c) => { cell[c.id] = (c.gmv / Math.max(1, gm)) * (g / tot) * gm * (c.gmv ? rn(c.id + k + 'pm', 0.82, 1.18) : 1); });
      return Object.assign({ k, name: nameOf(k), n: xs.length, g, share: g / tot, pshare: g ? sum(xs.filter((x) => x.partnr), (x) => x.gmv) / g : 0, growth: pv ? g / pv - 1 : 0, att: xs.filter((x) => x.attention).length }, { cell }); });
    const scale = gm / tot; rows.forEach((r) => { r.gm = r.g * scale; Object.keys(r.cell).forEach((id) => { r.cell[id] = r.cell[id] * 1; }); });
    const T = (l, v, sub) => `<div class="cc5 c5-kpi vp-mk"><div class="c5-kh"><span>${l}</span></div><div class="c5-hero"><b class="num">${v}</b></div><div class="vp-mks">${sub}</div></div>`;
    const tiles = `<div class="vp-k6">${T('Retail GMV · MTD', P.inr(gm), 'All India')}${T('Partnr share', pct0(totP / tot), 'Of retail GMV')}${T('Products', sk.length, `${keys.length} ${mode === 'cat' ? 'categories' : 'brands'}`)}${T('Needing attention', sk.filter((x) => x.attention).length, 'Falling, out of stock or Partnr flat')}${T('Out of stock', sk.filter((x) => !x.stockOk).length, 'Products')}${T('Growing', sk.filter((x) => x.growth >= 0).length, 'Products up on last month')}</div>`;
    const tools = `<div class="pseg vp-vsw" role="tablist"><button type="button" class="${mode === 'cat' ? 'on' : ''}" data-act="vpPrM" data-v="cat">Category</button><button type="button" class="${mode === 'brand' ? 'on' : ''}" data-act="vpPrM" data-v="brand">Brand</button></div>`;
    const cols = [{ k: 'name', l: mode === 'cat' ? 'Category' : 'Brand', r: (r) => `<b>${esc(r.name)}</b>` }, { k: 'gm', l: 'GMV · India', num: 1, r: (r) => cr(r.gm, gm) },
      { k: 'share', l: 'Share', num: 1, r: (r) => pct0(r.share) }, { k: 'pshare', l: 'Partnr share', num: 1, r: (r) => pct0(r.pshare) },
      { k: 'growth', l: 'Growth', num: 1, r: (r) => `<span class="${r.growth < -0.03 ? 'neg' : r.growth > 0.03 ? 'pos' : ''}">${r.growth >= 0 ? '▲' : '▼'} ${Math.abs(r.growth * 100).toFixed(1)}%</span>` }, { k: 'att', l: 'Need attention', num: 1 }]
      .concat(N.cl.map((c) => ({ k: 'c_' + c.id, l: c.name, num: 1, v: (r) => r.cell[c.id], r: (r) => cr(r.cell[c.id], gm) })));
    let body;
    if (sm === 'loading') body = `<div class="vp-skel">${'<i></i>'.repeat(8)}</div>`;
    else if (sm === 'error') body = stateBox('error').replace('vpCuRetry', 'vpPvReset').replace('customers', 'products').replace('customer book', 'product data');
    else if (sm === 'none') body = stateBox('none').replace('Customer data', 'Product data');
    else if (sm === 'empty' || !rows.length) body = stateBox('empty').replace('No customers match', 'No products match').replace('vpCuClear', 'vpPvReset');
    else body = P.table({ id: 'vp-prod9-' + mode, title: `<h3 class="vp-tth">Sales by ${mode === 'cat' ? 'category' : 'brand'} and cluster</h3>`, tools, rows, cols, noun: mode === 'cat' ? 'categories' : 'brands', sort: { k: 'gm', d: -1 }, noCols: true, export: true, exportIcon: true, pageSize: 25 });
    return `<div class="vp">${tiles}<section class="vp-ps">${partial()}${body}<p class="vp-mu vp-mdn">Read-only. Cluster columns show retail GMV month to date. Product and brand totals come from North Cluster 1 records; the cluster split is prototype sample data.</p></section></div>`;
  };
  P.route('vpproducts', { title: 'Products & Brands', hdr2: true, noPeriod: true, filters: [], render: prA, actions: () => '<span class="vp-scope">All India · Month to date</span>' + pvSel(), crumbs: () => [['Business', '#/vpanalytics'], ['Products & Brands']] });

  /* ---- VP Beat plans (aggregate per cluster; read-only) ---- */
  const bpA = () => {
    const N = P.vpNat(); const sm = (P.R && P.R.q && P.R.q.state) || S.pv;
    const rows = N.cl.map((c) => { const noPlan = Math.round(c.ses * (1 - c.beatCov)); return { id: c.id, name: c.name, cm: c.cm, ses: c.ses, cov: c.beatCov, noPlan, chg: Math.round(c.ses * rn(c.id + 'bc', 0.18, 0.42)), vis: c.visitComp, ci: c.checkIn, ps: c.pushed, pt: c.pushes }; });
    const ses = sum(rows, (r) => r.ses) || 1; const cov = sum(rows, (r) => r.cov * r.ses) / ses;
    const T = (l, v, sub) => `<div class="cc5 c5-kpi vp-mk"><div class="c5-kh"><span>${l}</span></div><div class="c5-hero"><b class="num">${v}</b></div><div class="vp-mks">${sub}</div></div>`;
    const tiles = `<div class="vp-k6">${T('Plan coverage', pct0(cov), 'SEs with a plan for the week')}${T('SEs without a plan', P.num(sum(rows, (r) => r.noPlan)), 'Across all clusters')}${T('Plans changed by AI', P.num(sum(rows, (r) => r.chg)), 'This week')}${T('Visits completed', pct0(sum(rows, (r) => r.vis * r.ses) / ses), 'Of planned visits')}${T('Checked in on time', pct0(sum(rows, (r) => r.ci * r.ses) / ses), 'Today')}${T('Nudges acted on', `${sum(rows, (r) => r.ps)} of ${sum(rows, (r) => r.pt)}`, 'Pushed by CMs')}</div>`;
    const lo = (v, a) => (v < a - 0.08 ? 'neg' : '');
    const cols = [{ k: 'name', l: 'Cluster', r: (r) => `<b>${esc(r.name)}</b>` }, { k: 'cm', l: 'CM' }, { k: 'ses', l: 'SEs', num: 1 },
      { k: 'cov', l: 'Plan coverage', num: 1, r: (r) => `<span class="${lo(r.cov, cov)}">${pct0(r.cov)}</span>` }, { k: 'noPlan', l: 'Without a plan', num: 1 }, { k: 'chg', l: 'Changed this week', num: 1 },
      { k: 'vis', l: 'Visits completed', num: 1, r: (r) => pct0(r.vis) }, { k: 'ci', l: 'On-time check-in', num: 1, r: (r) => pct0(r.ci) }, { k: 'pt', l: 'Nudges pushed', num: 1, r: (r) => `${r.ps} of ${r.pt}` }];
    let body;
    if (sm === 'loading') body = `<div class="vp-skel">${'<i></i>'.repeat(8)}</div>`;
    else if (sm === 'error') body = stateBox('error').replace('vpCuRetry', 'vpPvReset').replace('customers', 'beat plans').replace('customer book', 'beat plan data');
    else if (sm === 'none') body = stateBox('none').replace('Customer data', 'Beat plan data');
    else if (sm === 'empty' || !rows.length) body = stateBox('empty').replace('No customers match', 'No clusters match').replace('vpCuClear', 'vpPvReset');
    else body = P.table({ id: 'vp-beat9', title: `<h3 class="vp-tth">Beat plans by cluster</h3>`, rows, cols, noun: 'clusters', sort: { k: 'cov', d: 1 }, rowGo: (r) => `#/vpfield/${r.id}`, noCols: true, export: true, exportIcon: true, pageSize: 25 });
    return `<div class="vp">${tiles}<section class="vp-ps">${partial()}${body}<p class="vp-mu vp-mdn">Read-only. The AI builds and updates a rolling 7-day plan on its own; no one approves or inserts visits. Changes and nudges counts are prototype sample data.</p></section></div>`;
  };
  P.route('vpbeat', { title: 'Beat plans', hdr2: true, noPeriod: true, filters: [], render: bpA, actions: () => '<span class="vp-scope">All India · This week</span>' + pvSel(), crumbs: () => [['Field', '#/vpbeat'], ['Beat plans']] });
  P.hdrScope = null;
})();
