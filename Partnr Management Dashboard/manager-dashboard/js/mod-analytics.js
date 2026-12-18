/* Module 7 — Sales Analytics (PULSE reporting) · Module 8 — Products & Brands (Category Brand Pulse) · SKU detail */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc;
  P.S.an = P.S.an || { metric: 'gmv', a: 'ALL', b: 'ALL', pa: 'mtd', pb: 'pmtd' }; // 7 Dec audit: B was NC2, outside the CM's scope, so it read ₹0; default is now this month vs Oct, same days
  const sm = (n) => P.ic(n).replace('<svg ', '<svg style="width:13px;height:13px;vertical-align:-2px" ');

  /* ================= shared metric engine ================= */
  function calc(ses, cur, cmp) {
    const pr = P.per(); cur = cur || pr.cur; cmp = cmp || pr.cmp;
    const t = (m, k) => P.tot(ses, m, k);
    const r = { n: ses.length, gmv: t('gmv', cur), tgt: t('tgt', cur) / (P.tgtBuf ? P.tgtBuf() : 1), cg: t('gmv', cmp), partnr: t('partnr', cur), cpartnr: t('partnr', cmp), orders: t('orders', cur), corders: t('orders', cmp), qorders: t('qorders', cur), buyers: t('buyers', cur), newc: t('newc', cur), ft: t('firstTime', cur), react: t('react', cur) };
    r.ach = r.tgt ? r.gmv / r.tgt : 0; r.chg = P.chg(r.gmv, r.cg); r.varT = r.gmv - r.tgt; r.pshare = r.partnr / Math.max(1, r.gmv);
    r.active = ses.filter((s) => P.pv(s, 'gmv', cur) > 0).length; r.prod = r.gmv / Math.max(1, r.active || r.n);
    r.qbuyers = Math.round(r.qorders * 0.88);
    return r;
  }
  const heat = (c) => (c == null || !isFinite(c) ? '<span class="muted">—</span>' : `<span class="${c > 0.005 ? 'heat-up' : c < -0.005 ? 'heat-dn' : 'muted'}">${c > 0.005 ? '▲ ' : c < -0.005 ? '▼ ' : ''}${Math.abs(c * 100).toFixed(1)}%</span>`);
  const inrS = (v) => `<span class="${v >= 0 ? 'heat-up' : 'heat-dn'}">${v >= 0 ? '+' : '−'}${P.inr(Math.abs(v))}</span>`;
  function ensureT(id, g) { if (!P.S.t[id]) P.S.t[id] = { s: 'ach', d: 1, p: 0, q: '', sel: [], hid: null, ps: 25, g: g || null, open: {} }; return P.S.t[id]; }

  /* ================= Sales Analytics ================= */
  const VIEWS = [['national', 'National'], ['cluster', 'Cluster'], ['city', 'City'], ['store', 'Dark Store'], ['manager', 'Manager'], ['se', 'SE / POC'], ['hourly', 'Hourly'], ['compare', 'Comparisons']];
  P.route('analytics', {
    title: 'Sales Analytics', filters: ['cluster', 'city', 'store', 'cohort'],
    crumbs: (R) => [['Sales Analytics', '#/analytics'], [(VIEWS.find((v) => v[0] === (R.q.view || 'cluster')) || [0, 'Cluster'])[1]]],
    render: anRender,
  });

  function anRender(R) {
    const view = R.q.view || 'cluster';
    const tabs = P.tabs(VIEWS.map(([id, l]) => ({ id, l })), view, (id) => '#/analytics' + P.qs({ view: id }));
    let body;
    if (view === 'hourly') body = slotGrid(R) + hourly();
    else if (view === 'compare') body = compare();
    else body = kpiBlock() + P.extPanel(P.ses(), { dim: P.S.extDim }) + (view === 'national' ? national() : view === 'manager' ? managerView() : '') + (R.q.focus ? focusCard(R.q.focus) : '') + (view !== 'manager' && view !== 'national' ? geoTable(view, R) : '') + `<div class="grid g-21">${trendCard()}${driversCard(view === 'se' ? 'se' : view === 'store' ? 'store' : 'store')}</div>`;
    return `${tabs}${body}<div class="footnote">${sm('info')} Qualifying order = ₹1,500+ and not cancelled or returned (SE app). ${P.fresh('sales')}</div>`;
  }

  /* 17 Nov user (PM sheet CM-60, CM-81): month-end GMV projection + gross margin (tracked only, never a target) */
  function monthEnd(ses) {
    const mtd = P.tot(ses, 'gmv', 'mtd'), pmtd = P.tot(ses, 'partnr', 'mtd'); const tgt = P.sum(ses, (s) => (s.target && s.target.gmv) || 0) / (P.tgtBuf ? P.tgtBuf() : 1);
    const el = Math.max(1, D.elapsedDays), md = D.monthDays; const proj = (mtd / el) * md; const pr = tgt ? proj / tgt : 0;
    const lo = proj * 0.94, hi = proj * 1.05; const need = tgt > mtd ? (tgt - mtd) / Math.max(1, md - el) : 0; const run = mtd / el;
    const tone = pr >= 1 ? 'pos' : pr >= 0.9 ? 'warn' : 'neg';
    // margin rates are illustrative until Partnr shares category margins (Partnr own brand ~22%, other brands ~9%)
    const gm = pmtd * 0.22 + (mtd - pmtd) * 0.09; const gmPct = mtd ? gm / mtd : 0; const gmP = P.tot(ses, 'partnr', 'pmtd') * 0.22 + (P.tot(ses, 'gmv', 'pmtd') - P.tot(ses, 'partnr', 'pmtd')) * 0.09; const gmPp = P.tot(ses, 'gmv', 'pmtd') ? gmP / P.tot(ses, 'gmv', 'pmtd') : 0;
    return `<div class="grid g2 an-me">
      <section class="card an-mc" title="Projection = month-to-date GMV ÷ days elapsed × days in the month. Range reflects day-to-day swings."><div class="an-mh"><span>Month-end projection</span>${P.ic('trendup')}</div>
        <div class="an-mv"><b class="num ${tone}">${P.inr(proj)}</b><span class="pill ${tone}">${P.pct(pr)} of target</span></div>
        <div class="an-mb">${P.prog(Math.min(1, mtd / Math.max(1, tgt)), { marker: Math.min(1, proj / Math.max(1, tgt)) })}</div>
        <div class="an-mf"><span>MTD <b class="num">${P.inr(mtd)}</b></span><span>Target <b class="num">${P.inr(tgt)}</b></span><span>Likely range <b class="num">${P.inr(lo)}–${P.inr(hi)}</b></span></div>
        ${need ? `<div class="an-mn ${run >= need ? 'pos' : 'neg'}">Needs <b class="num">${P.inr(need)}</b> a day to hit target · running at <b class="num">${P.inr(run)}</b> a day</div>` : `<div class="an-mn pos">Target already reached</div>`}</section>
      <section class="card an-mc" title="Gross margin = what Partnr earns on these sales after product cost. Tracked only — not a target and not used in incentives. Margin rates are illustrative until Partnr shares category margins."><div class="an-mh"><span>Gross margin · MTD</span>${P.ic('rupee')}</div>
        <div class="an-mv"><b class="num">${P.inr(gm)}</b><span class="pill">${P.pct(gmPct, 1)} of GMV</span></div>
        <div class="an-mf"><span>Partnr brand <b class="num">${P.inr(pmtd * 0.22)}</b></span><span>Other brands <b class="num">${P.inr((mtd - pmtd) * 0.09)}</b></span><span>Last month same days <b class="num ${gmPct >= gmPp ? 'pos' : 'neg'}">${P.pct(gmPp, 1)}</b></span></div>
        <div class="an-mn">Selling more Partnr lifts margin most: it earns about twice the margin of other brands.</div></section>
    </div>`;
  }
  function kpiBlock() {
    const ses = P.ses(); const r = calc(ses); const pr = P.per();
    return `<div class="grid g4">
      ${P.kpi({ l: 'Retail GMV', icon: 'rupee', v: P.inr(r.gmv), prog: Math.min(1, r.ach), marker: 1, d: P.delta(r.gmv, r.cg), sub: P.inr(r.tgt) + ' due by today', info: 'GMV of orders from mechanics in scope, excl. cancellations' })}
      ${P.kpi({ l: 'Partnr GMV', icon: 'star', v: P.inr(r.partnr), tone: 'gold', prog: Math.min(1, r.partnr / Math.max(1, P.tot(ses, 'ptgt') / (P.tgtBuf ? P.tgtBuf() : 1))), d: P.delta(r.partnr, r.cpartnr), sub: 'Share ' + P.pct(r.pshare, 1) })}
      ${P.kpi({ l: 'Orders', icon: 'cart', v: P.num(r.orders), d: P.delta(r.orders, r.corders), sub: `<b>${P.num(r.qorders)}</b> qualifying (₹1,500+)`, info: 'Qualifying orders: ₹1,500+, not cancelled/returned. OPD definition awaiting client confirmation.' })}
      ${P.kpi({ l: 'Target achievement', icon: 'target', v: P.pct(r.ach), prog: Math.min(1, r.ach), marker: 1, tone: P.ragBar(r.ach), d: `<span class="delta ${r.varT >= 0 ? 'up' : 'dn'}">${r.varT >= 0 ? '+' : '−'}${P.inr(Math.abs(r.varT))} vs target</span>`, sub: esc(pr.label) })}
    </div>
    ${monthEnd(ses)}
    <div class="card tight"><div class="stats">
      ${P.stat({ l: 'Unique customers', v: P.num(r.buyers), tip: 'Mechanics with at least one order' })}
      ${P.stat({ l: 'Buying customers (qualifying)', v: P.num(r.qbuyers) })}
      ${P.stat({ l: 'New customers', v: P.num(r.newc), tone: 'info', href: '#/mechanics?tab=all&kpi=new' })}
      ${P.stat({ l: 'First-time', v: P.num(r.ft), href: '#/mechanics?tab=all&kpi=new' })}
      ${P.stat({ l: 'Reactivated', v: P.num(r.react), tone: 'pos', href: '#/mechanics?tab=all&kpi=reactivated' })}
      ${P.stat({ l: 'Growth', v: heat(r.chg), tip: pr.cmpL })}
      ${P.stat({ l: 'GMV / active SE', v: P.inr(r.prod), href: '#/team?view=compare' })}
    </div><div class="note mt8">${esc(pr.label)} · ${esc(pr.cmpL)}</div></div>`;
  }

  function cols(view) {
    const pr = P.per();
    const nameCol = view === 'se'
      ? { k: 'name', l: 'SE / POC', lock: 1, r: (r) => (r.grp ? r.label : P.who(r.se)) }
      : { k: 'name', l: view === 'cluster' ? 'Cluster' : view === 'city' ? 'City' : 'Dark store', lock: 1, r: (r) => (r.grp ? r.label : `<b>${esc(r.name)}</b>${r.sub ? ` <span class="muted small">${esc(r.sub)}</span>` : ''}`) };
    const c = [nameCol];
    if (view === 'se') c.push({ k: 'cohort', l: 'Cohort', r: (r) => (r.grp ? '' : P.cohort(r.se.cohort)) }, { k: 'band', l: 'Band', v: (r) => (r.se ? r.se.pace : 0), r: (r) => (r.grp ? '' : P.bandB(r.se.band)) });
    else c.push({ k: 'n', l: 'SEs', num: 1 });
    return c.concat([
      { k: 'gmv', l: 'GMV', num: 1, r: (r) => `<b>${P.inr(r.gmv)}</b>` },
      { k: 'cg', l: 'Comparison GMV', num: 1, r: (r) => P.inr(r.cg), tip: pr.cmpL },
      { k: 'chg', l: 'Growth', num: 1, v: (r) => (r.chg == null ? -9 : r.chg), r: (r) => heat(r.chg), tip: pr.cmpL },
      { k: 'tgt', l: 'Target', num: 1, r: (r) => P.inr(r.tgt), hide: 1 },
      { k: 'ach', l: 'Achievement', r: (r) => P.cellBar(r.ach, { marker: 1, rag: 1 }) },
      { k: 'varT', l: 'Variance vs target', num: 1, r: (r) => inrS(r.varT) },
      { k: 'partnr', l: 'Partnr GMV', num: 1, r: (r) => P.inr(r.partnr), hide: 1 },
      { k: 'pshare', l: 'Partnr share', num: 1, r: (r) => P.pct(r.pshare, 1) },
      { k: 'orders', l: 'Orders', num: 1, r: (r) => P.num(r.orders) },
      { k: 'qorders', l: 'Qualifying', num: 1, r: (r) => P.num(r.qorders) },
      { k: 'buyers', l: 'Unique customers', num: 1, r: (r) => P.num(r.buyers) },
      { k: 'newc', l: 'New', num: 1, r: (r) => P.num(r.newc), hide: 1 },
      { k: 'ft', l: 'First-time', num: 1, r: (r) => P.num(r.ft), hide: 1 },
      { k: 'react', l: 'Reactivated', num: 1, r: (r) => P.num(r.react), hide: view === 'se' ? 1 : 0 },
      { k: 'prod', l: view === 'se' ? 'GMV' : 'GMV / SE', num: 1, r: (r) => P.inr(r.prod), hide: view === 'se' ? 1 : 0 },
    ]);
  }

  function rowsFor(view) {
    const f = P.S.f; const ok = (s) => P.seOK(s);
    if (view === 'cluster') return P.scopeClusters().filter((c) => !f.cluster.length || f.cluster.includes(c.id)).map((c) => Object.assign({ id: c.id, name: c.full, key: 'cluster', cluster: c.id }, calc(D.ses.filter((s) => s.cluster === c.id && ok(s)))));
    if (view === 'city') return D.cities.filter((c) => P.geoOK({ cluster: c.cluster, city: c.id }, Object.assign({}, f, { store: [] }))).map((c) => Object.assign({ id: c.id, name: c.name, sub: c.cluster, key: 'city', cluster: c.cluster, city: c.id }, calc(D.ses.filter((s) => s.city === c.id && ok(s))))).filter((r) => r.n);
    if (view === 'store') return D.stores.filter((s) => P.geoOK(s)).map((st) => Object.assign({ id: st.id, name: st.short, sub: st.id, key: 'store', cluster: st.cluster, city: st.city, store: st.id }, calc(D.ses.filter((s) => s.store === st.id && ok(s))))).filter((r) => r.n);
    return P.ses().map((s) => Object.assign({ id: s.id, name: s.name, se: s, cluster: s.cluster, city: s.city, store: s.store }, calc([s])));
  }

  function aggRow(rs) {
    const r = { n: 0, gmv: 0, tgt: 0, cg: 0, partnr: 0, orders: 0, qorders: 0, buyers: 0, newc: 0, ft: 0, react: 0, active: 0 };
    rs.forEach((x) => Object.keys(r).forEach((k) => { r[k] += x[k] || 0; }));
    r.ach = r.tgt ? r.gmv / r.tgt : 0; r.chg = P.chg(r.gmv, r.cg); r.varT = r.gmv - r.tgt; r.pshare = r.partnr / Math.max(1, r.gmv); r.prod = r.gmv / Math.max(1, r.active || r.n);
    return r;
  }

  function geoTable(view, R) {
    let rows = rowsFor(view);
    const behind = R.q.behind === '1';
    if (behind) rows = rows.filter((r) => r.ach < 1);
    const id = 'an-' + view + (behind ? '-b' : '');
    const groups = [];
    const mkGroup = (k, l, fn, label) => ({ k, l, fn, label, row: (key, rs, cs) => { const a = aggRow(rs); a.grp = 1; const st = P.S.t[id]; a.label = `${sm(st.open[key] ? 'down' : 'right')} <b>${esc(label(key))}</b> <span class="muted small">· ${rs.length}</span>`; return cs.map((c) => `<td class="${c.num ? 'num' : ''}">${c.k === 'name' ? a.label : ['cohort', 'band'].includes(c.k) ? '' : c.r ? c.r(a) : esc(a[c.k])}</td>`).join(''); } });
    if (view === 'city' || view === 'store' || view === 'se') groups.push(mkGroup('cluster', 'Cluster', (r) => r.cluster, (k) => D.clusterById[k].full));
    if (view === 'store' || view === 'se') groups.push(mkGroup('city', 'City', (r) => r.city, (k) => D.cityById[k].name));
    if (view === 'se') groups.push(mkGroup('store', 'Dark store', (r) => r.store, (k) => D.storeById[k].name));
    const st = ensureT(id, view === 'store' ? 'city' : null);
    if (R.q.focus) {
      const fr = rows.find((r) => r.id === R.q.focus || r.city === R.q.focus || r.store === R.q.focus);
      if (fr) { st.sel = [fr.id]; if (st.g) st.open[fr[st.g]] = true; if (!st.g) { const idx = rows.slice().sort((a, b) => a.ach - b.ach).findIndex((r) => r.id === fr.id); st.p = Math.floor(idx / st.ps); st.s = 'ach'; st.d = 1; } }
    }
    const next = { cluster: 'city', city: 'store', store: 'se' }[view];
    const tot = aggRow(rows);
    const tbl = P.table({
      id, rows, cols: cols(view), sort: { k: 'ach', d: 1 }, groups: groups.length ? groups : null, groupDefault: view === 'store' ? 'city' : null,
      search: (r) => r.name + ' ' + (r.sub || '') + ' ' + r.id, ph: 'Search ' + (view === 'se' ? 'SEs' : view + 's'), noun: view === 'se' ? 'SEs' : view === 'store' ? 'stores' : view === 'city' ? 'cities' : 'clusters',
      select: view === 'se', bulk: view === 'se' ? [{ l: 'Send nudge', act: 'nudge', icon: 'send' }, { l: 'Assign task', act: 'task', icon: 'check' }] : null,
      tools: `<label class="row small" style="gap:6px"><input type="checkbox" data-act="go" data-href="${P.href({ behind: behind ? null : '1', focus: null })}" ${behind ? 'checked' : ''}> Below target only</label>`,
      rowGo: (r) => (view === 'se' ? P.L.se(r.id) : '#/analytics' + P.qs({ view: next, [view]: r.id })),
      foot: (rs, cs) => `<tr class="tot">${cs.map((c) => `<td class="${c.num ? 'num' : ''}">${c.k === 'name' ? 'Total in view' : ['cohort', 'band'].includes(c.k) ? '' : c.r ? c.r(tot) : esc(tot[c.k])}</td>`).join('')}</tr>`,
    });
    return P.card({ t: { cluster: 'Cluster performance', city: 'City performance', store: 'Dark store performance', se: 'SE / POC performance' }[view], sub: `${esc(P.per().label)} · ${esc(P.per().cmpL)} · ${view === 'se' ? 'click to open SE' : 'click a row to drill down to ' + { cluster: 'cities', city: 'dark stores', store: 'SEs' }[view]}`, acts: `${P.illus('Bands & targets illustrative')}`, body: tbl });
  }

  function focusCard(fid) {
    const lvl = D.clusterById[fid] ? 'cluster' : D.cityById[fid] ? 'city' : D.storeById[fid] ? 'store' : null;
    if (!lvl) return '';
    const ses = D.ses.filter((s) => s[lvl] === fid && P.seOK(s, Object.assign({}, P.S.f, { cluster: [], city: [], store: [] })));
    const r = calc(ses); const name = lvl === 'cluster' ? D.clusterById[fid].full : lvl === 'city' ? D.cityById[fid].name : D.storeById[fid].name;
    return `<section class="card" style="border-color:var(--blue-400)"><div class="ch"><div><h2>${sm(lvl === 'store' ? 'store' : 'pin')} ${esc(name)}</h2><div class="sub">${esc(lvl === 'store' ? D.cityById[D.storeById[fid].city].name + ' · ' + D.storeById[fid].cluster : lvl === 'city' ? D.cityById[fid].cluster : 'Cluster')} · ${ses.length} SEs</div></div><div class="acts"><button class="btn sm dark" data-act="anFocus" data-k="${lvl}" data-id="${fid}">${P.ic('filter')}Filter everything to this</button><a class="btn sm" href="#/team?view=all&${lvl}=${fid}">View SEs</a></div></div>
      <div class="mini-kpis"><div class="mk"><div class="mv">${P.inr(r.gmv)}</div><div class="ml">GMV · ${heat(r.chg)}</div></div><div class="mk"><div class="mv">${P.pct(r.ach)}</div><div class="ml">Achievement</div></div><div class="mk"><div class="mv">${P.num(r.orders)}</div><div class="ml">Orders · ${P.num(r.qorders)} qualifying</div></div><div class="mk"><div class="mv">${P.pct(r.pshare, 1)}</div><div class="ml">Partnr share</div></div><div class="mk"><div class="mv">${P.num(r.newc + r.react)}</div><div class="ml">New + reactivated</div></div><div class="mk"><div class="mv">${ses.filter((s) => s.band === 'red').length}</div><div class="ml">Red SEs</div></div></div></section>`;
  }
  P.A.anFocus = (d) => { P.S.f[d.k] = [d.id]; P.cascade(); P.resetPages(); P.toast('Filtered to this ' + (d.k === 'store' ? 'dark store' : d.k) + ' across all modules'); };

  function national() {
    const total = calc(P.ses());
    const rows = D.clusters.map((c) => (c.inScope ? Object.assign({ id: c.id, name: c.full, ok: 1 }, calc(P.ses((s) => s.cluster === c.id))) : { id: c.id, name: c.name, ok: 0 }));
    return P.card({ t: 'National view', sub: 'Your scope is cluster NC1 · North. Other clusters are restricted for the CM role.', body: `<div class="tbl-wrap"><div class="tscroll"><table class="t"><thead><tr><th>Cluster</th><th class="num">GMV</th><th class="num">Growth</th><th>Achievement</th><th class="num">Orders</th><th class="num">Partnr share</th></tr></thead><tbody>
      ${rows.map((r) => (r.ok ? `<tr class="click" data-act="go" data-href="#/analytics?view=city&cluster=${r.id}"><td><b>${esc(r.name)}</b></td><td class="num">${P.inr(r.gmv)}</td><td class="num">${heat(r.chg)}</td><td>${P.cellBar(r.ach, { marker: 1 })}</td><td class="num">${P.num(r.orders)}</td><td class="num">${P.pct(r.pshare, 1)}</td></tr>` : `<tr><td class="muted">${sm('lock')} ${esc(r.name)}</td><td class="num muted" colspan="5" style="text-align:left">Restricted · visible to National Head and VP</td></tr>`)).join('')}
      <tr class="tot"><td>Manager scope total</td><td class="num">${P.inr(total.gmv)}</td><td class="num">${heat(total.chg)}</td><td>${P.cellBar(total.ach, { marker: 1 })}</td><td class="num">${P.num(total.orders)}</td><td class="num">${P.pct(total.pshare, 1)}</td></tr></tbody></table></div></div>` });
  }

  function managerView() {
    const r = calc(P.ses());
    return P.card({ t: 'Manager view', sub: 'One row today. National Head and VP views will compare Managers side by side.', body: `<div class="tbl-wrap"><div class="tscroll"><table class="t"><thead><tr><th>Manager</th><th>Scope</th><th class="num">SEs</th><th class="num">GMV</th><th class="num">Growth</th><th>Achievement</th><th class="num">Partnr share</th><th class="num">Orders</th><th class="num">New + react.</th><th class="num">GMV / SE</th></tr></thead><tbody>
      <tr class="click" data-act="go" data-href="#/analytics?view=cluster"><td><span class="who"><span class="av sm" style="background:var(--grad-blue);color:#fff">AJ</span><span><span class="wn">${esc(D.manager.name)}</span><span class="ws">${D.manager.id} · reports to ${esc(D.manager.reportsTo.name)}</span></span></span></td><td>NC1 · North</td><td class="num">${r.n}</td><td class="num"><b>${P.inr(r.gmv)}</b></td><td class="num">${heat(r.chg)}</td><td>${P.cellBar(r.ach, { marker: 1 })}</td><td class="num">${P.pct(r.pshare, 1)}</td><td class="num">${P.num(r.orders)}</td><td class="num">${P.num(r.newc + r.react)}</td><td class="num">${P.inr(r.prod)}</td></tr>
      </tbody></table></div></div><div class="note mt8">${sm('lock')} Manager comparison requires National Head access.</div>` });
  }

  function trendCard() {
    const ses = P.ses(); const base = P.tot(ses, 'gmv', 'yday') || 1; const dt = P.sum(ses, (s) => s.target.gmv) / D.monthDays;
    const vals = D.dailyTrend.map((x) => Math.round(base * x.v / 1.0)); vals[vals.length - 1] = Math.round(P.tot(ses, 'gmv', 'today'));
    const labels = D.dailyTrend.map((x, i) => { const dd = new Date(2026, 10, 10 - (29 - i)); return dd.getDate() + (dd.getDate() === 1 ? ' ' + dd.toLocaleDateString('en-IN', { month: 'short' }) : ''); });
    return P.card({ t: 'Daily GMV · last 30 days', sub: `Today is partial (${D.nowL}). Dashed line = daily target.`, acts: P.ch.legend([['var(--blue-500)', 'GMV'], ['#14224a', 'Daily target']]), body: P.ch.bars({ labels, series: [{ v: vals, c: (i) => (i === vals.length - 1 ? '#163a7f' : '#8fb0e8'), l: 'GMV' }], h: 220, fmt: (v) => P.inr(v), target: dt, targetL: 'Daily target', skipLabel: 4 }) });
  }

  function driversCard() {
    const metric = P.S.an.metric; const pr = P.per();
    const lvl = P.S.an.dl || 'store';
    const ok = (s) => P.seOK(s);
    let items;
    if (lvl === 'se') items = P.ses().map((s) => ({ l: s.name, href: P.L.se(s.id), d: P.pv(s, metric, pr.cur) - P.pv(s, metric, pr.cmp) }));
    else items = D.stores.filter((st) => P.geoOK(st)).map((st) => { const x = D.ses.filter((s) => s.store === st.id && ok(s)); return { l: st.short, href: '#/analytics?view=store&focus=' + st.id, d: P.tot(x, metric, pr.cur) - P.tot(x, metric, pr.cmp) }; });
    const total = P.sum(items, 'd'); const down = items.filter((x) => x.d < 0).sort((a, b) => a.d - b.d).slice(0, 5); const up = items.filter((x) => x.d > 0).sort((a, b) => b.d - a.d).slice(0, 5);
    const fmt = (v) => (metric === 'orders' ? (v >= 0 ? '+' : '−') + P.num(Math.abs(v)) : (v >= 0 ? '+' : '−') + P.inr(Math.abs(v)));
    const max = Math.max(1, ...down.concat(up).map((x) => Math.abs(x.d)));
    const bars = (arr, c) => P.ch.hbars(arr.map((x) => ({ l: x.l, v: Math.abs(x.d), href: x.href, c })), { max, fmt: (v, r) => fmt(arr.find((x) => x.l === r.l).d) });
    const share = down.length && total < 0 ? P.sum(down, 'd') / P.sum(items.filter((x) => x.d < 0), 'd') : null;
    return P.card({ t: 'What drove the variance', sub: `${esc(pr.cmpL)} · total ${fmt(total)}`, acts: `${P.pills([['gmv', 'GMV'], ['partnr', 'Partnr'], ['orders', 'Orders']], metric, (id) => `data-act="anMetric" data-v="${id}"`)}${P.pills([['store', 'Stores'], ['se', 'SEs']], lvl, (id) => `data-act="anDl" data-v="${id}"`)}`,
      body: `<div class="sec-t" style="color:var(--red)">Biggest declines</div>${down.length ? bars(down, 'var(--red-600)') : '<div class="muted small">None</div>'}
        <div class="sec-t mt12" style="color:var(--green)">Biggest gains</div>${up.length ? bars(up, 'var(--green)') : '<div class="muted small">None</div>'}
        ${share != null ? `<div class="note mt8">Top ${down.length} decliners explain ${P.pct(share)} of all declines.</div>` : ''}` });
  }
  P.A.anMetric = (d) => { P.S.an.metric = d.v; };
  P.A.anDl = (d) => { P.S.an.dl = d.v; };

  /* ---------- Hourly ---------- */
  /* ---------- Item 10 · Hourly performance grid (City / Dark store / SE × slot) ---------- */
  const HM = { orders: ['Orders', 'orders'], qorders: ['Orders ₹1,500+', 'qorders'], cust: ['Customers', 'buyers'], gmv: ['Retail GMV', 'gmv'] };
  function slotGrid(R) {
    const q = R.q; const dim = q.dim || 'city', step = +(q.slot || 30), metric = HM[q.metric] ? q.metric : 'orders', mode = q.mode || 'slot', day = q.day || 'today';
    const cmp = day === 'yday' && q.cmp === 'yday' ? 'lw' : (q.cmp || 'lw');
    const mk = HM[metric][1]; const L = D.slots.labels; const nowI = P.slotNow(); const frac = Math.max(0.15, (D.nowMin - (+L[nowI].slice(0, 2) * 60 + +L[nowI].slice(3))) / 30);
    const upto = day === 'today' ? nowI : L.length - 1;
    const curKey = day === 'today' ? 'today' : 'yday';
    const cmpKey = cmp === 'none' ? null : day === 'today' ? (cmp === 'lw' ? 'lwd' : 'ydt') : 'lwfull';
    const spread = (s, total, shareArr, salt) => { const r = D.seeded(salt + s.id); const w = []; for (let i = 0; i <= upto; i++) { let x = shareArr[i] * (0.6 + r() * 0.8); if (day === 'today' && i === nowI) x *= frac; w.push(x); } const t = w.reduce((a, b) => a + b, 0) || 1; return w.map((x) => total * x / t); };
    const ses = P.ses();
    const per = ses.map((s) => ({ s, cur: spread(s, P.pv(s, mk, curKey), day === 'today' ? D.slots.share : D.slots.ydShare, 'sl' + day), cmp: cmpKey ? spread(s, P.pv(s, mk, cmpKey), cmp === 'yday' ? D.slots.ydShare : D.slots.lwShare, 'sc' + cmp) : null }));
    // bucket into display slots
    const nS = step === 60 ? Math.ceil((upto + 1) / 2) : upto + 1;
    const lab = Array.from({ length: nS }, (_, i) => (step === 60 ? L[i * 2].slice(0, 2) + ':00' : L[i]));
    const curI = day === 'today' ? (step === 60 ? Math.floor(nowI / 2) : nowI) : -1;
    const fold = (arr) => { if (!arr) return null; const o = new Array(nS).fill(0); arr.forEach((v, i) => { o[step === 60 ? Math.floor(i / 2) : i] += v; }); return o; };
    const keyOf = (s) => (dim === 'city' ? s.city : dim === 'store' ? s.store : s.id);
    const nameOf = (k) => (dim === 'city' ? (D.cityById[k] || {}).name : dim === 'store' ? P.storeName(k) : (D.seById[k] || {}).name) || k;
    const g = {}; per.forEach((p) => { const k = keyOf(p.s); g[k] = g[k] || { id: k, name: nameOf(k), cur: new Array(nS).fill(0), cmp: cmpKey ? new Array(nS).fill(0) : null, n: 0 }; const c = fold(p.cur); c.forEach((v, i) => { g[k].cur[i] += v; }); if (cmpKey) fold(p.cmp).forEach((v, i) => { g[k].cmp[i] += v; }); g[k].n++; });
    const cum = (a) => { let t = 0; return a.map((v) => (t += v)); };
    const rows = Object.values(g).map((r) => { const cv = mode === 'cum' ? cum(r.cur) : r.cur; const pv = r.cmp ? (mode === 'cum' ? cum(r.cmp) : r.cmp) : null; const so = r.cur.reduce((a, b) => a + b, 0), sc = r.cmp ? r.cmp.reduce((a, b) => a + b, 0) : null; return Object.assign(r, { cv, pv, so, sc, chg: sc ? P.chg(so, sc) : null }); });
    const colMax = lab.map((_, i) => Math.max(1e-9, ...rows.map((r) => r.cv[i])));
    const fmt = (v) => (metric === 'gmv' ? P.inr(v, { k: 1 }) : P.num(Math.round(v)));
    const cell = (r, i) => { const v = r.cv[i]; const c = r.pv ? P.chg(v, r.pv[i]) : null; return `<span class="hg-c" style="background:rgba(59,111,214,${(0.04 + 0.26 * v / colMax[i]).toFixed(3)})">${fmt(v)}${c == null || !isFinite(c) ? '' : `<em class="${c >= 0 ? 'pos' : 'neg'}">${c >= 0 ? '▲' : '▼'}${Math.abs(c * 100).toFixed(0)}%</em>`}</span>`; };
    const cols = [{ k: 'name', l: dim === 'city' ? 'City' : dim === 'store' ? 'Dark store' : 'SE', lock: 1, r: (r) => (dim === 'spoc' ? `<a href="${P.L.se(r.id)}" class="sb">${esc(r.name)}</a>` : `<b>${esc(r.name)}</b> <span class="muted small">${r.n} SEs</span>`) }]
      .concat(lab.map((l, i) => ({ k: 's' + i, l: l + (i === curI ? ' · now' : ''), num: 1, v: (r) => r.cv[i], r: (r) => cell(r, i), cls: i === curI ? 'hg-now' : '' })))
      .concat([{ k: 'so', l: 'So far', num: 1, cls: 'hg-so', r: (r) => `<b>${fmt(r.so)}</b>` }, { k: 'chg', l: cmp === 'none' ? 'Change' : cmp === 'lw' ? 'vs last week' : 'vs yesterday', num: 1, v: (r) => (r.chg == null ? -9 : r.chg), r: (r) => heat(r.chg), hide: cmp === 'none' ? 1 : 0 }]);
    const tot = { cv: lab.map((_, i) => P.sum(rows, (r) => r.cv[i])), pv: cmpKey ? lab.map((_, i) => P.sum(rows, (r) => r.pv[i])) : null, so: P.sum(rows, 'so'), sc: cmpKey ? P.sum(rows, 'sc') : null };
    const H = (patch) => P.href(Object.assign({ view: 'hourly' }, patch));
    const pills = (arr, cur, key) => `<div class="pills">${arr.map(([id, l]) => `<a class="${id === cur ? 'on' : ''}" href="${H({ [key]: id })}">${l}</a>`).join('')}</div>`;
    return P.card({ t: 'Hourly performance', sub: `${day === 'today' ? 'Today 10:00 → now (${D.nowL}) · current slot is partial' : 'Yesterday, full day'} · ${HM[metric][0]} · ${mode === 'cum' ? 'cumulative' : 'in-slot'}`,
      body: `<div class="row wrap gap12 mb12">${pills([['today', 'Today'], ['yday', 'Yesterday']], day, 'day')}${pills([['city', 'City'], ['store', 'Dark store'], ['spoc', 'SE']], dim, 'dim')}${pills([['30', '30 min'], ['60', '1 hour']], String(step), 'slot')}
        ${pills(Object.entries(HM).map(([k, v]) => [k, v[0]]), metric, 'metric')}${pills([['slot', 'In-slot'], ['cum', 'Cumulative']], mode, 'mode')}${pills([['lw', 'vs last week'], ['yday', 'vs yesterday'], ['none', 'No compare']].filter((x) => !(day === 'yday' && x[0] === 'yday')), cmp, 'cmp')}</div>
        ${P.table({ id: `an-hg-${dim}-${step}-${metric}-${mode}-${cmp}-${day}`, rows, cols, sort: { k: 'so', d: -1 }, noun: dim === 'spoc' ? 'SEs' : dim === 'store' ? 'dark stores' : 'cities', search: (r) => r.name, ph: 'Search', pageSize: 25,
          foot: (rs, cs) => `<tr class="tot">${cs.map((c) => `<td class="${c.num ? 'num' : ''} ${c.cls || ''}">${c.k === 'name' ? 'Total' : c.k === 'so' ? fmt(tot.so) : c.k === 'chg' ? heat(tot.sc ? P.chg(tot.so, tot.sc) : null) : fmt(tot.cv[+c.k.slice(1)])}</td>`).join('')}</tr>` })}
        <div class="note mt8">${sm('info')} Slot splits are modelled from each SE’s day total (sample data). Half-hour slots run 10:00–20:00.</div>` });
  }
  P.css('.hg-c{display:inline-flex;flex-direction:column;align-items:flex-end;padding:3px 7px;border-radius:6px;min-width:58px;line-height:1.2}.hg-c em{font-style:normal;font-size:10px;font-weight:700}.hg-c em.pos{color:var(--green)}.hg-c em.neg{color:var(--red)}table.t td.hg-now{box-shadow:inset 0 0 0 2px var(--blue-400);background:var(--tint)}table.t td.hg-so{background:var(--surface-2)}');

  function hourly() {
    const ses = P.ses(); const today = P.tot(ses, 'gmv', 'today'); const lwFull = P.tot(ses, 'gmv', 'lwd') / D.dayProgress;
    const tOrd = P.tot(ses, 'orders', 'today'); const lwOrdFull = P.tot(ses, 'orders', 'lwd') / D.dayProgress;
    // 7 Dec audit: hours follow the snapshot time (15:50), not a fixed 10:xx; each hour's share is cut to the part already gone
    const hs = D.hourShare; const nowH = (D.nowMin || 950) / 60; const fr = D.hours.map((h) => Math.max(0, Math.min(1, nowH - +h))); const sh = hs.map((s, i) => s * fr[i]); const shT = P.sum(sh, (v) => v) || 1; const pI = fr.findIndex((f) => f > 0 && f < 1);
    const rnd = D.seeded('hourly');
    const lw = hs.map((s) => lwFull * s * (0.9 + rnd() * 0.2));
    const td = hs.map((s, i) => (fr[i] > 0 ? today * sh[i] / shT : null));
    const cum = (a) => { let c = 0; return a.map((v) => (v == null ? null : (c += v))); };
    const ct = cum(td), cl = cum(lw);
    const labels = D.hours.map((h) => h + ':00');
    const dayTgt = P.sum(ses, (s) => s.target.gmv) / (P.tgtBuf ? P.tgtBuf() : 1) / D.monthDays; // the cluster's day target (SE targets carry the buffer)
    const rows = D.hours.map((h, i) => ({ id: h, h: labels[i] + (i === pI ? ' (partial)' : ''), t: td[i], l: lw[i], ct: ct[i], cl: cl[i], to: td[i] == null ? null : Math.round(tOrd * sh[i] / shT), lo: Math.round(lwOrdFull * hs[i]) }));
    return `<div class="grid g4">
      ${P.kpi({ l: 'Today so far', icon: 'clock', v: P.inr(today), d: P.delta(today, lw.reduce((a, v, i) => a + v * fr[i], 0)), sub: 'vs last Tue at ' + D.nowL })}
      ${P.kpi({ l: 'Last Tue full day', icon: 'calendar', v: P.inr(lwFull), sub: 'Same weekday last week' })}
      ${P.kpi({ l: 'Day target', icon: 'target', v: P.inr(dayTgt), prog: today / dayTgt, marker: shT / P.sum(hs, (v) => v), sub: 'Marker = expected by now' })}
      ${P.kpi({ l: 'Orders so far', icon: 'cart', v: P.num(tOrd), d: P.delta(tOrd, P.tot(ses, 'orders', 'lwd')), sub: 'vs last Tue, same time' })}
    </div>
    <div class="grid g2">${P.card({ t: 'Cumulative GMV by hour', sub: 'Today vs same day last week', acts: P.ch.legend([['#163a7f', 'Today'], ['rgba(22, 58, 127, .45)', 'Last Tue']]), body: P.ch.line({ labels, series: [{ v: cl, c: '#a3acc4', dash: 1, l: 'Last Tue' }, { v: ct, c: '#163a7f', area: 1, dots: 1, l: 'Today' }], h: 220, fmt: (v) => P.inr(v), target: dayTgt }) })}
    ${P.card({ t: 'GMV per hour', sub: 'Hatched = last Tue · blue = today', body: P.ch.bars({ labels: D.hours, series: [{ v: lw, hatch: 1, l: 'Last Tue' }, { v: td.map((v) => v || 0), c: '#163a7f', l: 'Today' }], h: 220, fmt: (v) => P.inr(v) }) })}</div>
    ${P.table({ id: 'an-hourly', rows, noun: 'hours', export: true, noCols: 1, pageSize: 25, cols: [
      { k: 'h', l: 'Hour', nosort: 1 }, { k: 't', l: 'Today GMV', num: 1, r: (r) => (r.t == null ? '<span class="faint">—</span>' : P.inr(r.t)) }, { k: 'l', l: 'Last Tue GMV', num: 1, r: (r) => P.inr(r.l) },
      { k: 'v', l: 'Change', num: 1, nosort: 1, r: (r) => (r.t == null ? '' : heat(P.chg(r.t, r.l * (fr[D.hours.indexOf(r.id)] || 1)))) },
      { k: 'ct', l: 'Cumulative today', num: 1, r: (r) => (r.ct == null ? '—' : P.inr(r.ct)) }, { k: 'cl', l: 'Cumulative last Tue', num: 1, r: (r) => P.inr(r.cl) },
      { k: 'to', l: 'Orders today', num: 1, r: (r) => (r.to == null ? '—' : P.num(r.to)) }, { k: 'lo', l: 'Orders last Tue', num: 1, r: (r) => P.num(r.lo) },
    ] })}`;
  }

  /* ---------- Compare ---------- */
  const PK = [['today', 'Today'], ['yday', 'Yesterday'], ['week', 'This week'], ['lweek', 'Last week (same point)'], ['mtd', 'Month to date'], ['pmtd', 'Oct, same days'], ['lm', 'Last month (Oct)']];
  function geoOpts() { const o = [['ALL', 'My territory']]; P.scopeClusters().forEach((c) => o.push([c.id, c.full])); D.cities.forEach((c) => o.push([c.id, 'City · ' + c.name])); D.stores.forEach((s) => o.push([s.id, 'Store · ' + s.short])); return o; }
  function sesOf(g) { if (g === 'ALL') return D.ses.slice(); if (D.clusterById[g]) return D.ses.filter((s) => s.cluster === g); if (D.cityById[g]) return D.ses.filter((s) => s.city === g); return D.ses.filter((s) => s.store === g); }
  const gName = (g) => (geoOpts().find((o) => o[0] === g) || [0, g])[1];
  function compare() {
    const s = P.S.an; const go = geoOpts(); if (!go.some((o) => o[0] === s.a)) s.a = 'ALL'; if (!go.some((o) => o[0] === s.b)) s.b = 'ALL'; const A = calc(sesOf(s.a), s.pa, s.pa), B = calc(sesOf(s.b), s.pb, s.pb);
    const sel = (k, v, opts) => `<select class="inp" style="width:auto" data-ch="anCmp" data-k="${k}" aria-label="${k}">${opts.map(([id, l]) => `<option value="${id}" ${id === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    const M = [['GMV', 'gmv', 1], ['Target', 'tgt', 1], ['Achievement', 'ach', 2], ['Partnr GMV', 'partnr', 1], ['Partnr share', 'pshare', 2], ['Orders', 'orders', 0], ['Qualifying orders', 'qorders', 0], ['Unique customers', 'buyers', 0], ['New customers', 'newc', 0], ['First-time', 'ft', 0], ['Reactivated', 'react', 0], ['SEs', 'n', 0], ['GMV / active SE', 'prod', 1]];
    const fv = (v, t) => (t === 1 ? P.inr(v) : t === 2 ? P.pct(v, 1) : P.num(v));
    return `${P.card({ t: 'Compare side by side', sub: 'Any two geographies in your scope, any two periods. Totals ignore the global geography filter.', body: `<div class="grid g2"><div class="row wrap"><span class="badge dark">A</span>${sel('a', s.a, geoOpts())}${sel('pa', s.pa, PK)}</div><div class="row wrap"><span class="badge gold">B</span>${sel('b', s.b, geoOpts())}${sel('pb', s.pb, PK)}<button class="btn sm ghost" data-act="anSwap">${P.ic('swap')}Swap</button></div></div>` })}
    <div class="grid g-32">${P.card({ t: esc(gName(s.a)) + ' vs ' + esc(gName(s.b)), body: `<div class="tbl-wrap"><div class="tscroll"><table class="t"><thead><tr><th>Metric</th><th class="num">A · ${esc((PK.find((p) => p[0] === s.pa) || [])[1])}</th><th class="num">B · ${esc((PK.find((p) => p[0] === s.pb) || [])[1])}</th><th class="num">A vs B</th></tr></thead><tbody>${M.map(([l, k, t]) => `<tr><td class="sb">${l}</td><td class="num">${fv(A[k], t)}</td><td class="num">${fv(B[k], t)}</td><td class="num">${t === 2 ? `<span class="${A[k] >= B[k] ? 'heat-up' : 'heat-dn'}">${((A[k] - B[k]) * 100).toFixed(1)} pts</span>` : heat(P.chg(A[k], B[k]))}</td></tr>`).join('')}</tbody></table></div></div>` })}
    ${P.card({ t: 'Per-SE productivity', sub: 'GMV and Partnr GMV per SE', body: P.ch.bars({ labels: ['GMV / SE', 'Partnr / SE'], series: [{ v: [A.gmv / Math.max(1, A.n), A.partnr / Math.max(1, A.n)], c: '#2450a3', l: 'A' }, { v: [B.gmv / Math.max(1, B.n), B.partnr / Math.max(1, B.n)], c: '#e2a400', l: 'B' }]/* 7 Dec audit: orders per SE (a count) no longer sit on the ₹ axis as '×1k'; they are in the table */, h: 230, fmt: (v) => P.inr(v) }) + P.ch.legend([['#2450a3', 'A'], ['#e2a400', 'B']]) })}</div>`;
  }
  P.C.anCmp = (v, el) => { P.S.an[el.dataset.k] = v; };
  P.A.anSwap = () => { const s = P.S.an; [s.a, s.b, s.pa, s.pb] = [s.b, s.a, s.pb, s.pa]; };

  /* ================= Products & Brands ================= */
  const allTot = (k) => P.tot(D.ses, 'gmv', k);
  let K = null; let W = null; let REACH = {};
  function prep() {
    if (W) return;
    K = allTot('mtd') / Math.max(1, P.sum(D.skus, 'gmv'));
    const sg = {}; D.ses.forEach((s) => { sg[s.store] = (sg[s.store] || 0) + s.p.mtd.gmv; });
    W = {};
    D.skus.forEach((sku) => { const r = D.seeded('geo' + sku.id); const w = {}; let t = 0; D.stores.forEach((st) => { w[st.id] = (sg[st.id] || 0) * (0.5 + r()); t += w[st.id]; }); Object.keys(w).forEach((k) => { w[k] /= t; }); W[sku.id] = w; REACH[sku.id] = 0.2 + D.seeded('reach' + sku.id)() * 0.6; });
  }
  function skuVal(sku, geoFn) {
    prep(); const pr = P.per(); geoFn = geoFn || ((st) => P.geoOK(st));
    let frac = 0; D.stores.forEach((st) => { if (geoFn(st)) frac += W[sku.id][st.id]; });
    const pf = allTot(pr.cur) / allTot('mtd'); const cf = allTot(pr.cmp) / allTot('pmtd');
    const gmv = sku.gmv * K * frac * pf; const cmp = sku.prevGmv * K * frac * cf;
    const nSE = D.ses.filter((s) => geoFn(D.storeById[s.store])).length;
    return { gmv, cmp, chg: P.chg(gmv, cmp), orders: Math.round(sku.orders * K * frac * pf), cust: Math.round(sku.customers * K * Math.pow(frac, 0.85) * Math.pow(pf, 0.6)), pocs: Math.min(nSE, Math.round(nSE * REACH[sku.id] * Math.min(1, 0.4 + pf))), frac };
  }
  function prodFilter(R) {
    const f = P.S.f; const cat = R.q.cat ? [R.q.cat] : f.cat; const brand = R.q.brand ? [R.q.brand] : f.brand; const sub = R.q.sub || null;
    return D.skus.filter((s) => (!cat.length || cat.includes(s.cat)) && (!brand.length || brand.includes(s.brand)) && (!sub || s.sub === sub));
  }
  function aggSkus(list) {
    const vs = list.map((s) => skuVal(s)); const gmv = P.sum(vs, 'gmv'), cmp = P.sum(vs, 'cmp');
    return { gmv, cmp, chg: P.chg(gmv, cmp), orders: Math.round(P.sum(vs, 'orders') * 0.85), cust: Math.round(P.sum(vs, 'cust') * 0.7), pocs: Math.min(P.geoSes().length, Math.round(Math.max(0, ...vs.map((v) => v.pocs)) * 1.15)), partnr: P.sum(vs.filter((v, i) => list[i].partnr), 'gmv'), n: list.length };
  }
  const PVIEWS = [['supercategory', 'Supercategory'], ['subcategory', 'Subcategory'], ['brand', 'Brand'], ['matrix', 'Products × clusters'], ['brandmatrix', 'Brand × cluster'], ['drops', 'Top drops'], ['attention', 'High-attention SKUs'], ['skus', 'All SKUs'], ['partnr', 'Partnr Brand'], ['kam', 'KAM'], ['geo', 'Geographic']];
  const catName = (id) => (D.categories.find((c) => c.id === id) || {}).name || id;

  P.route('products', {
    title: 'Products & Brands', filters: ['cluster', 'city', 'store', 'cat', 'brand'],
    crumbs: (R) => [['Products & Brands', '#/products' + P.qs({ vw: R.q.vw, po: R.q.po })]].concat(R.q.cat ? [[catName(R.q.cat), '#/products' + P.qs({ cat: R.q.cat, vw: R.q.vw, po: R.q.po })]] : []).concat(R.q.sub ? [[R.q.sub, '#/products' + P.qs({ cat: R.q.cat, sub: R.q.sub, vw: R.q.vw, po: R.q.po })]] : []).concat(R.q.brand ? [[R.q.brand]] : []),
    render: pdRender,
  });
  /* ---------- Products & Brands v2 (client "Category Brand Pulse" structure + CM scope + AI why; design-system §6.33) ----------
     One drill path (category › subcategory › brand › SKU) with two switches: Show (what to rank) and View (table | dark-store heatmap).
     Exceptions first: AI "what changed and why" (max 3) + biggest ₹ drops / gains chips. Same 4 measures at every level. KAM kept apart. */
  const OLDV = { supercategory: 'cat', subcategory: 'sub', brand: 'brand', attention: 'att', drops: 'att', skus: 'sku' };
  const MINV = 5000; // below this comparison value a % change is noise: show "new" / "—" instead
  const pdQ = (R) => { const q = R.q; return { show: ['cat', 'sub', 'brand', 'att'].includes(q.show) ? q.show : OLDV[q.view] || 'cat', vw: q.vw === 'map' || ['matrix', 'brandmatrix', 'geo'].includes(q.view) ? 'map' : 'tbl', po: q.po === '1', metric: ['gmv', 'cust', 'orders', 'pocs'].includes(q.metric) ? q.metric : 'gmv', cols: q.cols === 'city' ? 'city' : 'store' }; };
  const pdH = (R, patch) => '#/products' + P.qs(Object.assign({ show: R.q.show, vw: R.q.vw, po: R.q.po, cat: R.q.cat, sub: R.q.sub, brand: R.q.brand, metric: R.q.metric, cols: R.q.cols }, patch));
  const chgOk = (cur, cmp, cnt) => (cmp >= (cnt ? 20 : MINV) ? P.chg(cur, cmp) : null);
  const dTxt = (c, cur, cmp, cnt) => (c == null ? (cmp < (cnt ? 20 : MINV) && cur >= (cnt ? 20 : MINV) ? '<em class="pd-d nw">new</em>' : '<em class="pd-d">—</em>') : `<em class="pd-d ${c >= 0 ? 'up' : 'dn'}">${c >= 0 ? '▲' : '▼'} ${Math.abs(c * 100).toFixed(1)}%</em>`);
  // the four measures for a set of SKUs (comparison for orders / customers / SEs follows the SKU's own GMV trend; sample data)
  function m4(skus, geoFn) {
    const vs = skus.map((sk) => skuVal(sk, geoFn)); const g = P.sum(vs, 'gmv'), gc = P.sum(vs, 'cmp'); const r = gc ? g / gc : 1; const k = skus.length > 1;
    const orders = Math.round(P.sum(vs, 'orders') * (k ? 0.85 : 1)), cust = Math.round(P.sum(vs, 'cust') * (k ? 0.72 : 1)), pocs = Math.max(0, ...vs.map((v) => v.pocs));
    return { gmv: g, gmvC: gc, orders, ordersC: Math.round(orders / Math.pow(r, 0.9)), cust, custC: Math.round(cust / Math.pow(r, 0.8)), pocs, pocsC: Math.round(pocs / Math.pow(r, 0.4)), partnr: P.sum(vs.filter((v, i) => skus[i].partnr), 'gmv'), partnrC: P.sum(vs.filter((v, i) => skus[i].partnr), 'cmp') };
  }
  function pdRows(R, Q) {
    let list = prodFilter(R); if (Q.po) list = list.filter((s) => s.partnr);
    const lvl = R.q.brand ? 'sku' : R.q.sub ? 'brand' : R.q.cat ? 'sub' : Q.show === 'att' ? 'sku' : Q.show;
    const keyFn = { cat: (s) => s.cat, sub: (s) => s.sub, brand: (s) => s.brand, sku: (s) => s.id }[lvl];
    const name = (k) => (lvl === 'cat' ? catName(k) : lvl === 'sku' ? (D.skuById[k] || {}).name : k);
    let rows = Object.entries(P.groupBy(list, keyFn)).map(([k, sk]) => Object.assign({ id: k, name: name(k), skus: sk }, m4(sk), { isP: sk.every((x) => x.partnr) }));
    const tot = P.sum(rows, 'gmv'); rows.forEach((r) => { r.share = r.gmv / Math.max(1, tot); r.d = r.gmv - r.gmvC; });
    if (Q.show === 'att' && !R.q.brand) rows = rows.filter((r) => r.d < 0).sort((a, b) => a.d - b.d).slice(0, 50); else rows.sort((a, b) => b.gmv - a.gmv);
    rows.forEach((r, i) => { r.rank = i + 1; r.href = lvl === 'sku' ? P.L.sku(r.id) : pdH(R, lvl === 'cat' ? { cat: r.id, show: null } : lvl === 'sub' ? { cat: r.skus[0].cat, sub: r.id, show: null } : { cat: r.skus[0].cat, sub: R.q.sub || null, brand: r.id, show: null }); });
    return { list, lvl, rows };
  }
  // AI: what changed and why — the biggest ₹ drops at SKU level, each with where it sits, buyers vs order size, who stopped, and one action
  function pdWhy(list) {
    const sk = list.map((s) => { const v = skuVal(s); return { s, v, d: v.gmv - v.cmp }; }).filter((x) => x.d < 0 && x.v.cmp >= MINV).sort((a, b) => a.d - b.d).slice(0, 3);
    const stores = D.stores.filter((st) => P.geoOK(st));
    return sk.map(({ s, v, d }) => {
      const per = stores.map((st) => { const x = skuVal(s, (z) => z.id === st.id); return { st, d: x.gmv - x.cmp }; }).filter((x) => x.d < 0).sort((a, b) => a.d - b.d);
      const top = per.slice(0, 2); const topSh = P.sum(top, 'd') / Math.min(-1, d);
      const b = skuBuyers(s.id); const seIds = b.seStopped.map((x) => x.se).filter((id) => D.seById[id]);
      const reach = b.stopped.length >= 0.25 * Math.max(1, b.stopped.length + b.recent); // a quarter or more of recent buyers stopped → reach
      const why = `${top.length ? `<b>${esc(top.map((x) => x.st.short).join(' and '))}</b> account for <b>${P.pct(Math.min(1, topSh))}</b> of it. ` : ''}${reach ? 'Fewer customers are buying it, so it’s reach, not price' : 'Customers still buy it but in smaller orders'}${!s.stockOk ? '; it’s also out of stock in some stores, so check supply first' : ''}.${seIds.length ? ` <b>${P.num(seIds.length)} SEs</b> have customers who stopped buying it.` : ''}`;
      const act = !s.stockOk ? `<a class="btn sm" href="${P.L.sku(s.id)}">${P.ic('out')}Check stock</a>` : seIds.length ? `<button class="btn sm" data-act="nudge" data-ses="${esc(seIds.slice(0, 40).join(','))}" data-text="${esc(`${s.name}: some of your customers stopped buying it. Ask for the reorder on your next visit${s.partnr ? ' and pitch the Partnr offer' : ''}.`)}">${P.ic('send')}Nudge SEs</button>` : '';
      return `<div class="pd-why-i"><div class="pd-why-t"><a href="${P.L.sku(s.id)}"><b>${esc(s.name)}</b></a> <span class="pd-why-d">▼ ${P.inr(-d)}</span>${s.partnr ? ' <span class="pd-pt">Partnr</span>' : ''}</div><p class="pd-why-y"><em>Why</em>${why}</p>${act ? `<div class="pd-why-a">${act}</div>` : ''}</div>`;
    }).join('');
  }
  function pdChips(rows) {
    const dn = rows.filter((r) => r.d < 0 && r.gmvC >= MINV).sort((a, b) => a.d - b.d).slice(0, 4), up = rows.filter((r) => r.d > 0 && r.gmvC >= MINV).sort((a, b) => b.d - a.d).slice(0, 4);
    const c = (r, t) => `<a class="pd-chip ${t}" href="${r.href}" title="${esc(r.name)}"><span>${esc(r.name)}</span><b>${r.d < 0 ? '−' : '+'}${P.inr(Math.abs(r.d))}</b></a>`;
    if (!dn.length && !up.length) return '';
    return `<div class="pd-chips">${dn.length ? `<span class="pd-cl">Biggest ₹ drops</span>${dn.map((r) => c(r, 'dn')).join('')}` : ''}${up.length ? `<span class="pd-cl">Biggest ₹ gains</span>${up.map((r) => c(r, 'up')).join('')}` : ''}</div>`;
  }
  function pdTable(R, X) {
    const nm = { cat: 'Category', sub: 'Subcategory', brand: 'Brand', sku: 'SKU' }[X.lvl]; const pl = { cat: 'categories', sub: 'subcategories', brand: 'brands', sku: 'SKUs' }[X.lvl];
    const cell = (cur, cmp, fmt) => { const cnt = fmt !== P.inr; return `<span class="pd-v"><b class="num">${fmt(cur)}</b>${dTxt(chgOk(cur, cmp, cnt), cur, cmp, cnt)}</span>`; };
    const cols = [{ k: 'rank', l: '#', num: 1, w: '40px' },
      { k: 'name', l: nm, lock: 1, cls: 'wrap', r: (r) => `<b>${esc(r.name)}</b>${r.isP ? ' <span class="pd-pt">Partnr</span>' : ''}${X.lvl === 'sku' ? `<div class="muted xs">${esc(r.id)} · ${esc(r.skus[0].brand)}</div>` : ` <span class="muted small">${r.skus.length} SKU${r.skus.length === 1 ? '' : 's'}</span>`}` },
      { k: 'cust', l: 'Unique customers', num: 1, r: (r) => cell(r.cust, r.custC, P.num) },
      { k: 'orders', l: 'Unique orders', num: 1, r: (r) => cell(r.orders, r.ordersC, P.num) },
      { k: 'gmv', l: 'Retail GMV', num: 1, r: (r) => cell(r.gmv, r.gmvC, P.inr) },
      { k: 'pocs', l: 'SEs selling', num: 1, tip: 'Your SEs whose customers bought it', r: (r) => cell(r.pocs, r.pocsC, P.num) },
      { k: 'share', l: 'GMV share', r: (r) => `<span class="pd-sh"><i><b style="width:${Math.min(100, r.share * 100).toFixed(1)}%"></b></i><em>${P.pct(r.share, 1)}</em></span>` }];
    if (X.lvl === 'sku' && R.q.show === 'att') cols.splice(2, 0, { k: 'd', l: 'GMV drop', num: 1, r: (r) => `<b class="neg">−${P.inr(-r.d)}</b>` });
    return P.table({ id: `pd2-${X.lvl}-${R.q.show || ''}-${R.q.po || ''}`, rows: X.rows, cols, sort: R.q.show === 'att' ? { k: 'd', d: 1 } : { k: 'gmv', d: -1 }, rowGo: (r) => r.href, search: (r) => r.name, ph: 'Search ' + pl, noun: pl, pageSize: 25 });
  }
  // dark-store heatmap: rows = the current level, columns = the CM's dark stores (or cities); cell = metric, tinted by growth
  function pdMap(R, Q, X) {
    const geos = Q.cols === 'city' ? D.cities.filter((c) => P.geoOK({ cluster: c.cluster, city: c.id }, Object.assign({}, P.S.f, { store: [] }))).map((c) => ({ id: c.id, l: c.name, fn: (st) => st.city === c.id && P.geoOK(st) }))
      : D.stores.filter((st) => P.geoOK(st)).map((st) => ({ id: st.id, l: st.short, fn: (z) => z.id === st.id }));
    const mk = Q.metric; const fmt = mk === 'gmv' ? P.inr : P.num;
    const rows = X.rows.slice(0, 40).map((r) => { const o = { r }; geos.forEach((g) => { o[g.id] = m4(r.skus, g.fn); }); return o; });
    const tint = (c) => (c == null ? '' : `background:${c >= 0 ? `rgba(92,184,142,${Math.min(0.42, 0.08 + Math.abs(c) * 0.9).toFixed(2)})` : `rgba(224,122,114,${Math.min(0.42, 0.08 + Math.abs(c) * 0.9).toFixed(2)})`}`);
    const head = `<tr><th class="pd-hm-n">${{ cat: 'Category', sub: 'Subcategory', brand: 'Brand', sku: 'SKU' }[X.lvl]}</th><th class="num">My territory</th>${geos.map((g) => `<th class="num">${esc(g.l)}</th>`).join('')}</tr>`;
    const body = rows.map((o) => { const r = o.r; const cnt = mk !== 'gmv'; const tc = chgOk(r[mk], r[mk + 'C'], cnt);
      return `<tr><td class="pd-hm-n"><a href="${r.href}"><b>${esc(r.name)}</b></a>${r.isP ? ' <span class="pd-pt">Partnr</span>' : ''}</td><td class="num"><b>${fmt(r[mk])}</b>${dTxt(tc, r[mk], r[mk + 'C'], cnt)}</td>${geos.map((g) => { const v = o[g.id]; const cur = v[mk], cmp = v[mk + 'C']; const c = chgOk(mk === 'gmv' ? cur : v.gmv, mk === 'gmv' ? cmp : v.gmvC);
        return `<td class="num pd-hm-c" style="${tint(c)}" title="${esc(`${r.name} · ${g.l}: ${fmt(cur)}${c == null ? '' : `, ${c >= 0 ? '▲' : '▼'} ${Math.abs(c * 100).toFixed(1)}% GMV`}`)}">${cur ? fmt(cur) : '<span class="muted">—</span>'}${c == null ? '' : `<em class="pd-d ${c >= 0 ? 'up' : 'dn'}">${c >= 0 ? '▲' : '▼'}${Math.abs(c * 100).toFixed(0)}%</em>`}</td>`; }).join('')}</tr>`; }).join('');
    const seg = (arr, cur, key) => `<div class="pd-seg sm">${arr.map(([id, l]) => `<a class="${id === cur ? 'on' : ''}" href="${pdH(R, { [key]: id })}">${l}</a>`).join('')}</div>`;
    return `<div class="pd-mapbar">${seg([['cust', 'Unique customers'], ['orders', 'Unique orders'], ['gmv', 'Retail GMV'], ['pocs', 'SEs selling']], mk, 'metric')}${seg([['store', 'Dark stores'], ['city', 'Cities']], Q.cols, 'cols')}<span class="pd-mk"><i class="up"></i>Growing<i class="dn"></i>Falling · cell colour = GMV change</span></div>
      <div class="pd-hm-w"><table class="pd-hm"><thead>${head}</thead><tbody>${body}</tbody></table></div>${X.rows.length > 40 ? `<div class="muted small mt8">Showing the top 40 of ${X.rows.length}.</div>` : ''}`;
  }
  function pdKam() {
    const os = D.orders.filter((o) => o.kam && o.daysAgo <= 9 && P.geoOK(o)); const g = P.sum(os, 'amount');
    return P.card({ t: 'KAM orders · kept out of retail', acts: `<a class="btn sm ghost" href="#/products?view=kam">View all</a>`, body: `<div class="pd-kam"><div><b class="num">${P.inr(g)}</b><span>KAM GMV · MTD</span></div><div><b class="num">${P.num(os.length)}</b><span>orders above ${P.inr(P.cfg('kam_threshold'), { full: 1 })}</span></div><div><b class="num">${P.pct(g / Math.max(1, P.tot(P.ses(), 'gmv', 'mtd')), 1)}</b><span>of retail GMV</span></div></div>` });
  }
  function pdRender(R) {
    if (R.q.view === 'kam') return kamView();
    if (R.q.view === 'partnr') return partnrView() + partnrIncentive();
    const Q = pdQ(R); const X = pdRows(R, Q);
    const a = m4(X.list); const pS = a.partnr / Math.max(1, a.gmv), pSc = a.partnrC / Math.max(1, a.gmvC);
    const ses = P.ses(); const pt = P.tot(ses, 'ptgt', P.per().cur), rt = P.tot(ses, 'tgt', P.per().cur); const need = rt ? pt / rt : null;
    const kp = `<div class="grid g4">
      ${P.kpi({ l: 'Partnr GMV', icon: 'star', v: P.inr(a.partnr), d: P.delta(a.partnr, a.partnrC), sub: `${P.pct(pS, 1)} of retail${need ? ` · target needs ${P.pct(need, 1)}` : ''}`, href: '#/products?view=partnr' })}
      ${P.kpi({ l: 'Unique customers', icon: 'users', v: P.num(a.cust), d: P.delta(a.cust, a.custC), sub: 'Bought at least one SKU in view' })}
      ${P.kpi({ l: 'Retail GMV', icon: 'rupee', v: P.inr(a.gmv), d: P.delta(a.gmv, a.gmvC), sub: P.num(a.orders) + ' unique orders' })}
      ${P.kpi({ l: 'SEs selling', icon: 'route', v: P.num(a.pocs), sub: `of your ${P.num(ses.length)} SEs had customers buy it` })}
    </div>`;
    const why = pdWhy(X.list);
    const showSeg = `<div class="pd-seg">${[['cat', 'Category'], ['sub', 'Subcategory'], ['brand', 'Brand'], ['att', 'High-attention SKUs']].map(([id, l]) => `<a class="${Q.show === id && !R.q.cat ? 'on' : ''}" href="${'#/products' + P.qs({ show: id, vw: R.q.vw, po: R.q.po })}">${l}</a>`).join('')}</div>`;
    const vwSeg = `<div class="pd-seg">${[['tbl', 'Product view'], ['map', 'Dark-store view']].map(([id, l]) => `<a class="${Q.vw === id ? 'on' : ''}" href="${pdH(R, { vw: id === 'tbl' ? null : 'map' })}">${l}</a>`).join('')}</div>`;
    const poT = `<a class="pd-tog ${Q.po ? 'on' : ''}" href="${pdH(R, { po: Q.po ? null : '1' })}" role="switch" aria-checked="${Q.po}"><i></i>Partnr only</a>`;
    const lvlName = { cat: 'categories', sub: 'subcategories', brand: 'brands', sku: Q.show === 'att' && !R.q.brand ? 'SKUs with the biggest ₹ drop' : 'SKUs' }[X.lvl];
    const where = [R.q.cat ? catName(R.q.cat) : '', R.q.sub || '', R.q.brand || ''].filter(Boolean).join(' › ');
    const title = `${where ? esc(where) + ' · ' : ''}${X.lvl === 'sku' && Q.show === 'att' && !R.q.brand ? 'Top 50 ' : 'Top '}${lvlName}`;
    const body = Q.vw === 'map' ? pdMap(R, Q, X) : pdTable(R, X);
    return `${why ? `<section class="pd-why"><div class="pd-why-h">${sm('sparkle')}<b>What changed and why</b><span>${esc(P.per().label)} ${esc(P.per().cmpL)}</span></div><div class="pd-why-l">${why}</div></section>` : ''}
      ${kp}
      <section class="card pd-main"><div class="pd-ctl">${showSeg}${vwSeg}${poT}</div>
        <div class="pd-ttl"><h2>${title}</h2><span class="muted small">${esc(P.per().label)} ${esc(P.per().cmpL)}</span></div>
        ${pdChips(X.rows)}${body}</section>
      ${pdKam()}
      <div class="footnote">${sm('info')} Dark-store and SE splits are modelled from order lines (sample data). Changes on values under ${P.inr(MINV, { full: 1 })} are not shown. ${P.fresh('sales')}</div>`;
  }

  function groupView(by, list, R) {
    const keyFn = by === 'cat' ? (s) => s.cat : by === 'sub' ? (s) => s.sub : (s) => s.brand;
    const g = P.groupBy(list, keyFn); const all = aggSkus(list);
    const rows = Object.entries(g).map(([k, ss]) => Object.assign({ id: k, name: by === 'cat' ? catName(k) : k, skus: ss, cat: ss[0].cat }, aggSkus(ss))).sort((a, b) => b.gmv - a.gmv);
    rows.forEach((r, i) => { r.rank = i + 1; r.share = r.gmv / Math.max(1, all.gmv); });
    const next = (r) => (by === 'cat' ? '#/products?view=subcategory&cat=' + r.id : by === 'sub' ? '#/products' + P.qs({ view: 'brand', cat: r.cat, sub: r.id }) : '#/products' + P.qs({ view: 'skus', cat: R.q.cat, sub: R.q.sub, brand: r.id }));
    const cols = [
      { k: 'rank', l: '#', num: 1, w: '40px' },
      { k: 'name', l: by === 'cat' ? 'Supercategory' : by === 'sub' ? 'Subcategory' : 'Brand', lock: 1, r: (r) => `<b>${esc(r.name)}</b>${by === 'brand' && r.id === 'Partnr' ? ' ' + P.badge('Partnr', 'gold') : ''} <span class="muted small">${r.n} SKUs</span>` },
      { k: 'gmv', l: 'GMV', num: 1, r: (r) => `<b>${P.inr(r.gmv)}</b>` },
      { k: 'share', l: 'GMV share', r: (r) => P.cellBar(r.share) },
      { k: 'cmp', l: 'Comparison', num: 1, r: (r) => P.inr(r.cmp), tip: P.per().cmpL },
      { k: 'chg', l: 'Growth', num: 1, v: (r) => (r.chg == null ? -9 : r.chg), r: (r) => heat(r.chg) },
      { k: 'orders', l: 'Unique orders', num: 1, r: (r) => P.num(r.orders) },
      { k: 'cust', l: 'Unique customers', num: 1, r: (r) => P.num(r.cust) },
      { k: 'pocs', l: 'POC contribution', num: 1, tip: 'SEs selling' },
    ];
    const chart = P.ch.hbars(rows.slice(0, 8).map((r) => ({ l: r.name, v: r.gmv, href: next(r), c: r.id === 'Partnr' ? '#e2a400' : null })), { fmt: (v) => P.inr(v) });
    const donutC = ['#2450a3', '#e2a400', '#5aa9e6', '#8a63d2', '#c9d0dc']; // graph palette: 4 categorical slots, the rest fold into Others
    const srt = rows.slice().sort((x, y) => y.gmv - x.gmv), rest = srt.slice(4);
    const mix = srt.slice(0, 4).concat(rest.length ? [{ name: 'Others (' + rest.length + ')', gmv: P.sum(rest, 'gmv'), share: P.sum(rest, 'share') }] : []);
    return `<div class="grid g-21">${P.card({ t: 'Ranking', sub: 'Click to explore ' + (by === 'cat' ? 'subcategories' : by === 'sub' ? 'brands' : 'SKUs'), body: P.table({ id: 'pd-' + by, rows, cols, sort: { k: 'gmv', d: -1 }, bar: false, rowGo: next, pageSize: 25 }) })}
      ${P.card({ t: 'GMV mix', sub: P.per().label, body: `<div class="row gap16">${P.ch.donut(mix.map((r, i) => ({ v: r.gmv, c: donutC[i], l: r.name })), { size: 132, center: rows.length, sub: by === 'brand' ? 'brands' : 'groups' })}<div class="col" style="flex:1;gap:4px">${mix.map((r, i) => `<div class="row small"><i style="width:9px;height:9px;border-radius:3px;background:${donutC[i]};display:inline-block"></i><span class="sp">${esc(r.name)}</span><b>${P.pct(r.share, 1)}</b></div>`).join('')}</div></div><div class="divider"></div>${chart}` })}</div>`;
  }

  function skuCols() {
    return [
      { k: 'name', l: 'SKU', lock: 1, v: (r) => r.name, r: (r) => `<a href="${P.L.sku(r.id)}" class="sb">${esc(r.name)}</a><div class="muted xs">${esc(r.id)} · ${esc(r.brand)}</div>` },
      { k: 'cat', l: 'Category', r: (r) => esc(catName(r.cat)) + ' <span class="muted small">' + esc(r.sub) + '</span>', hide: 0 },
      { k: 'price', l: 'Price', num: 1, r: (r) => P.inr(r.price, { full: 1 }), hide: 1 },
      { k: 'gmv', l: 'GMV', num: 1, r: (r) => `<b>${P.inr(r.v.gmv)}</b>`, v: (r) => r.v.gmv },
      { k: 'cmp', l: 'Comparison', num: 1, r: (r) => P.inr(r.v.cmp), v: (r) => r.v.cmp, hide: 1 },
      { k: 'chg', l: 'Growth', num: 1, r: (r) => heat(r.v.chg), v: (r) => r.v.chg || 0 },
      { k: 'orders', l: 'Orders', num: 1, r: (r) => P.num(r.v.orders), v: (r) => r.v.orders },
      { k: 'cust', l: 'Customers', num: 1, r: (r) => P.num(r.v.cust), v: (r) => r.v.cust },
      { k: 'pocs', l: 'POC contribution', num: 1, r: (r) => P.num(r.v.pocs), v: (r) => r.v.pocs },
      { k: 'stock', l: 'Stock', r: (r) => (r.stockOk ? P.badge('In stock', 'pos') : P.badge('Stock-out', 'crit')), v: (r) => (r.stockOk ? 1 : 0) },
    ];
  }
  function skuTable(list, id, extraCols) {
    const rows = list.map((s) => Object.assign({}, s, { v: skuVal(s) }));
    return P.table({ id, rows, cols: skuCols().concat(extraCols || []), sort: { k: 'gmv', d: -1 }, search: (r) => r.name + ' ' + r.id + ' ' + r.brand, ph: 'Search SKUs', noun: 'SKUs', rowGo: (r) => P.L.sku(r.id) });
  }

  function attention(list) {
    const att = list.filter((s) => s.attention);
    const reason = (s) => [s.growth < -8 ? 'Declining ' + s.growth.toFixed(1) + '%' : null, !s.stockOk ? 'Stock-out in some stores' : null, s.partnr && s.growth < 2 ? 'Partnr SKU below growth goal' : null].filter(Boolean).join(' · ');
    const extra = [{ k: 'why', l: 'Why flagged', nosort: 1, cls: 'wrap', r: (r) => `<span class="small">${esc(reason(r))}</span>` }, { k: 'act', l: '', nosort: 1, r: (r) => `<button class="btn xs" data-act="pdPitch" data-id="${r.id}">${sm('send')} Nudge SEs</button>` }];
    const bottom = D.skus.map((s) => Object.assign({}, s, { v: skuVal(s) })).sort((a, b) => (a.v.chg || 0) - (b.v.chg || 0)).slice(0, 8);
    return `<div class="grid g-21">${P.card({ t: 'High-attention SKUs', sub: `${att.length} flagged · declining, stock-outs or Partnr SKUs below growth goal`, body: att.length ? skuTable(att, 'pd-att', extra) : P.empty('No SKUs need attention', 'Within the current filters.', 'check') })}
      ${P.card({ t: 'Underperformers', sub: 'Lowest growth ' + esc(P.per().cmpL), body: P.ch.hbars(bottom.map((s) => ({ l: s.name, v: Math.abs(s.v.chg || 0) * 100, href: P.L.sku(s.id), c: (s.v.chg || 0) < 0 ? 'var(--red-600)' : 'var(--green)' })), { fmt: (v, r) => { const s = bottom.find((x) => x.name === r.l); return heat(s.v.chg); } }) })}</div>`;
  }
  P.A.pdPitch = (d) => {
    const sku = D.skuById[d.id]; const ses = P.ses().slice().sort((a, b) => a.p.mtd.partnr / Math.max(1, a.p.mtd.gmv) - b.p.mtd.partnr / Math.max(1, b.p.mtd.gmv)).slice(0, 20);
    P.S.modal = { n: 'nudge', ses: ses.map((s) => s.id).join(','), text: `Pitch ${sku.name} today${sku.partnr ? ' — Partnr Switch offer applies' : ''}.` };
  };

  function partnrView() {
    const ps = D.skus.filter((s) => s.partnr); const a = aggSkus(ps); const all = aggSkus(D.skus);
    const byCat = D.categories.map((c) => { const p = aggSkus(ps.filter((s) => s.cat === c.id)); const t = aggSkus(D.skus.filter((s) => s.cat === c.id)); return { l: c.name, v: t.gmv ? p.gmv / t.gmv : 0, href: '#/products?view=skus&cat=' + c.id + '&brand=Partnr' }; }).filter((r) => r.v > 0);
    const byCity = D.cities.filter((c) => P.geoOK({ cluster: c.cluster, city: c.id }, Object.assign({}, P.S.f, { store: [] }))).map((c) => { const x = P.ses((s) => s.city === c.id); return { l: c.name, v: P.tot(x, 'partnr') / Math.max(1, P.tot(x, 'gmv')), href: '#/analytics?view=city&focus=' + c.id }; }).sort((x, y) => x.v - y.v);
    const sw = P.mechs((m) => m.opp === 'partnr_switch' && !!m.se);
    return `<div class="grid g3">
      ${P.kpi({ l: 'Partnr GMV', icon: 'star', v: P.inr(a.gmv), d: P.delta(a.gmv, a.cmp), sub: 'Share of total ' + P.pct(a.gmv / Math.max(1, all.gmv), 1), tone: 'gold', prog: a.gmv / Math.max(1, all.gmv) })}
      ${P.kpi({ l: 'Partnr Switch shops', icon: 'swap', v: P.num(sw.length), sub: P.inr(P.sum(sw, 'oppValue')) + ' potential', href: '#/mechanics?tab=all&opp=partnr' })}
      ${P.kpi({ l: 'Partnr 20W40 Switch Drive', icon: 'megaphone', v: P.pct(D.campaigns[0].achieved / D.campaigns[0].target), sub: P.inr(D.campaigns[0].achieved) + ' of ' + P.inr(D.campaigns[0].target), prog: D.campaigns[0].achieved / D.campaigns[0].target, href: P.L.camp('CMP-PS20') })}
    </div>
    <div class="grid g2">${P.card({ t: 'Partnr share by category', body: P.ch.hbars(byCat, { max: 1, fmt: (v) => P.pct(v, 1) }) })}${P.card({ t: 'Partnr share by city', sub: 'Lowest first', body: P.ch.hbars(byCity, { max: Math.max(0.3, ...byCity.map((r) => r.v)), fmt: (v) => P.pct(v, 1) }) })}</div>
    ${P.card({ t: 'Partnr SKUs', acts: `<button class="btn sm primary" data-act="pdPitch" data-id="P-OIL-SN5">${P.ic('send')}Nudge SEs to pitch 20W40</button>`, body: skuTable(ps, 'pd-partnr') })}`;
  }

  function geoView(list, R) {
    const byStore = !!(P.S.f.city.length || R.q.city);
    const geos = byStore ? D.stores.filter((s) => P.geoOK(s)).map((s) => ({ id: s.id, name: s.short, fn: (st) => st.id === s.id, href: '#/products?view=supercategory&store=' + s.id }))
      : D.cities.filter((c) => P.geoOK({ cluster: c.cluster, city: c.id }, Object.assign({}, P.S.f, { store: [] }))).map((c) => ({ id: c.id, name: c.name, fn: (st) => st.city === c.id, href: '#/products?view=supercategory&city=' + c.id }));
    const cats = D.categories.filter((c) => list.some((s) => s.cat === c.id));
    const rows = geos.map((g) => { const r = { id: g.id, name: g.name, href: g.href, tot: 0, totc: 0 }; cats.forEach((c) => { let v = 0, cm = 0; list.filter((s) => s.cat === c.id).forEach((s) => { const x = skuVal(s, g.fn); v += x.gmv; cm += x.cmp; }); r[c.id] = v; r[c.id + '_c'] = P.chg(v, cm); r.tot += v; r.totc += cm; }); r.chg = P.chg(r.tot, r.totc); return r; });
    const mx = {}; cats.forEach((c) => { mx[c.id] = Math.max(1, ...rows.map((r) => r[c.id])); });
    const cols = [{ k: 'name', l: byStore ? 'Dark store' : 'City', lock: 1, r: (r) => `<b>${esc(r.name)}</b>` }, { k: 'tot', l: 'GMV', num: 1, r: (r) => `<b>${P.inr(r.tot)}</b>` }, { k: 'chg', l: 'Growth', num: 1, r: (r) => heat(r.chg) }]
      .concat(cats.map((c) => ({ k: c.id, l: c.name, num: 1, r: (r) => `<span style="display:inline-block;padding:2px 6px;border-radius:6px;background:rgba(59,111,214,${(0.06 + 0.3 * r[c.id] / mx[c.id]).toFixed(2)})">${P.inr(r[c.id])}</span> ${heat(r[c.id + '_c'])}` })));
    return P.card({ t: 'Geography → categories', sub: (byStore ? 'Dark stores' : 'Cities') + ' by category GMV · click to see categories, brands and SKUs for that geography', body: P.table({ id: 'pd-geo-' + (byStore ? 's' : 'c'), rows, cols, sort: { k: 'tot', d: -1 }, rowGo: (r) => r.href, noun: byStore ? 'stores' : 'cities' }) });
  }

  /* ================= Item 19 · Category & Brand additions ================= */
  const PM = { cust: ['Customers', 'cust'], orders: ['Orders', 'orders'], gmv: ['GMV', 'gmv'], pocs: ['POCs', 'pocs'] };
  const natShare = (id) => 0.13 + D.seeded('nat' + id)() * 0.09; // scope share of All-India (reference only)
  const unmFrac = () => { const o = D.orders.filter((x) => x.daysAgo <= 9 && !x.kam); const t = P.sum(o, 'amount') || 1; return P.sum(o.filter((x) => x.unmapped), 'amount') / t; };
  function aggV(skus, geoFn) { const vs = skus.map((sk) => skuVal(sk, geoFn)); return { gmv: P.sum(vs, 'gmv'), cmp: P.sum(vs, 'cmp'), orders: Math.round(P.sum(vs, 'orders') * (skus.length > 1 ? 0.85 : 1)), cust: Math.round(P.sum(vs, 'cust') * (skus.length > 1 ? 0.72 : 1)), pocs: Math.max(0, ...vs.map((v) => v.pocs)) }; }
  function matrix(list, R, rowsBy) {
    const q = R.q; const metric = PM[q.metric] ? q.metric : 'gmv'; const byCity = q.cols === 'city'; const mk = PM[metric][1];
    const geos = byCity ? D.cities.filter((c) => P.geoOK({ cluster: c.cluster, city: c.id }, Object.assign({}, P.S.f, { store: [] }))).map((c) => ({ id: c.id, l: c.name, fn: (st) => st.city === c.id }))
      : P.scopeClusters().filter((c) => !P.S.f.cluster.length || P.S.f.cluster.includes(c.id)).map((c) => ({ id: c.id, l: c.name, fn: (st) => st.cluster === c.id }));
    const keyFn = rowsBy === 'cat' ? (x) => x.cat : rowsBy === 'sub' ? (x) => x.sub : rowsBy === 'brand' ? (x) => x.brand : (x) => x.id;
    const label = (k) => (rowsBy === 'cat' ? catName(k) : rowsBy === 'sku' ? (D.skuById[k] || {}).name : k);
    const uf = unmFrac();
    const rows = Object.entries(P.groupBy(list, keyFn)).map(([k, sk]) => {
      const r = { id: k, name: label(k), skus: sk, partnr: sk.every((x) => x.partnr) };
      const scope = aggV(sk); r.SCOPE = scope[mk]; r.SCOPE_c = P.chg(scope.gmv, scope.cmp);
      const ns = sk.reduce((a, x) => a + natShare(x.id), 0) / sk.length; r.ALL = metric === 'pocs' ? Math.round(scope.pocs / ns) : scope[mk] / ns;
      geos.forEach((g) => { const v = aggV(sk, g.fn); r[g.id] = v[mk]; r[g.id + '_c'] = P.chg(v.gmv, v.cmp); });
      if (!byCity) r.UNM = metric === 'pocs' ? 0 : scope[mk] * uf;
      return r;
    });
    const rank = q.rank && (q.rank === 'ALL' || q.rank === 'SCOPE' || geos.some((g) => g.id === q.rank)) ? q.rank : 'SCOPE';
    rows.sort((a, b) => b[rank] - a[rank]); rows.forEach((r, i) => { r.rank = i + 1; });
    const fmt = (v) => (metric === 'gmv' ? P.inr(v) : P.num(Math.round(v)));
    const mx = {}; ['ALL', 'SCOPE', 'UNM'].concat(geos.map((g) => g.id)).forEach((k) => { mx[k] = Math.max(1e-9, ...rows.map((r) => r[k] || 0)); });
    const hc = (r, k) => `<span class="hg-c" style="background:rgba(59,111,214,${(0.04 + 0.26 * (r[k] || 0) / mx[k]).toFixed(3)})">${fmt(r[k] || 0)}${r[k + '_c'] != null ? `<em class="${r[k + '_c'] >= 0 ? 'pos' : 'neg'}">${r[k + '_c'] >= 0 ? '▲' : '▼'}${Math.abs(r[k + '_c'] * 100).toFixed(0)}%</em>` : ''}</span>`;
    const cols = [{ k: 'rank', l: '#', num: 1, w: '40px' }, { k: 'name', l: { cat: 'Category', sub: 'Subcategory', brand: 'Brand', sku: 'SKU' }[rowsBy], lock: 1, r: (r) => (rowsBy === 'sku' ? `<a href="${P.L.sku(r.id)}" class="sb">${esc(r.name)}</a>` : `<b>${esc(r.name)}</b>`) + (r.partnr ? ' ' + P.badge('Partnr', 'gold') : '') + ` <span class="muted small">${r.skus.length} SKUs</span>` },
      { k: 'ALL', l: 'All-India (ref.)', num: 1, tip: 'Reference total — geography outside your scope is not broken down', r: (r) => `<span class="muted">${fmt(r.ALL)}</span>` },
      { k: 'SCOPE', l: 'My territory', num: 1, r: (r) => hc(r, 'SCOPE') }]
      .concat(geos.map((g) => ({ k: g.id, l: g.l, num: 1, r: (r) => hc(r, g.id) })))
      .concat(byCity ? [] : [{ k: 'UNM', l: 'Unmapped', num: 1, tip: 'Orders from customers missing in the DS mapping sheet', r: (r) => `<span class="muted">${fmt(r.UNM)}</span>` }]);
    const H = (patch) => P.href(Object.assign({ view: rowsBy === 'brand' && R.q.view === 'brandmatrix' ? 'brandmatrix' : 'matrix' }, patch));
    const pills = (arr, cur, key) => `<div class="pills">${arr.map(([id, l]) => `<a class="${id === cur ? 'on' : ''}" href="${H({ [key]: id })}">${l}</a>`).join('')}</div>`;
    return P.card({ t: R.q.view === 'brandmatrix' ? 'Brand × cluster' : 'Products × ' + (byCity ? 'cities' : 'clusters'), sub: `${PM[metric][0]} · ${P.per().label} · ▲▼ = GMV change ${esc(P.per().cmpL)} · KAM excluded`,
      body: `<div class="row wrap gap12 mb12">${pills(Object.entries(PM).map(([k, v]) => [k, v[0]]), metric, 'metric')}${pills([['cluster', 'Clusters'], ['city', 'Cities']], byCity ? 'city' : 'cluster', 'cols')}
        ${R.q.view === 'brandmatrix' ? '' : pills([['cat', 'Category'], ['sub', 'Subcategory'], ['brand', 'Brand'], ['sku', 'SKU']], rowsBy, 'rows')}
        <label class="row small">Rank by <select class="inp" style="height:32px;width:auto" data-ch="pdRank" aria-label="Rank by"><option value="SCOPE" ${rank === 'SCOPE' ? 'selected' : ''}>My territory</option><option value="ALL" ${rank === 'ALL' ? 'selected' : ''}>All-India</option>${geos.map((g) => `<option value="${g.id}" ${rank === g.id ? 'selected' : ''}>${esc(g.l)}</option>`).join('')}</select></label></div>
        ${P.table({ id: `pd-mx-${R.q.view}-${rowsBy}-${metric}-${byCity ? 'c' : 'k'}-${rank}`, rows, cols, sort: { k: rank, d: -1 }, search: (r) => r.name, ph: 'Search', noun: 'rows', pageSize: 50, rowGo: rowsBy === 'sku' ? (r) => P.L.sku(r.id) : null })}` });
  }
  P.C.pdRank = (v) => { P.go(P.href({ rank: v })); return false; };

  function kamView() {
    const os = D.orders.filter((o) => o.kam && o.daysAgo <= 40 && P.geoOK(o)).sort((a, b) => b.amount - a.amount);
    const mtd = os.filter((o) => o.daysAgo <= 9); const parents = os.filter((o) => o.parent);
    const skuT = {}; os.forEach((o) => o.lines.forEach((l) => { skuT[l.sku] = (skuT[l.sku] || 0) + l.qty * l.price; }));
    return `<div class="grid g4">
      ${P.kpi({ l: 'KAM GMV · MTD', icon: 'rupee', v: P.inr(P.sum(mtd, 'amount')), sub: 'Never counted in retail GMV' })}
      ${P.kpi({ l: 'KAM orders · MTD', icon: 'cart', v: P.num(mtd.length), sub: 'Orders above ' + P.inr(P.cfg('kam_threshold'), { full: 1 }) + ' ' + P.cfgBadge('kam_threshold') })}
      ${P.kpi({ l: 'Parent orders', icon: 'layers', v: P.num(parents.length), sub: 'Split into child deliveries' })}
      ${P.kpi({ l: 'Share vs retail', icon: 'chart', v: P.pct(P.sum(mtd, 'amount') / Math.max(1, P.tot(P.ses(), 'gmv', 'mtd')), 1), sub: 'KAM ÷ retail GMV, MTD' })}
    </div>
    <div class="grid g-21">${P.card({ t: 'KAM orders', sub: 'Last 40 days · parent orders over the KAM threshold', body: P.table({ id: 'pd-kam', rows: os, noun: 'orders', search: (o) => o.id + ' ' + D.mechById[o.mech].name, ph: 'Search orders', rowGo: (o) => P.L.order(o.id), sort: { k: 'amount', d: -1 },
      cols: [{ k: 'id', l: 'Order', r: (o) => `<a href="${P.L.order(o.id)}" class="sb">${o.id}</a>${o.parent ? ' ' + P.badge('Parent', 'info') : ''}` }, { k: 'mech', l: 'Customer', r: (o) => P.mechA(o.mech), v: (o) => D.mechById[o.mech].name }, { k: 'se', l: 'SE', r: (o) => P.who(o.se, false), v: (o) => (o.se ? D.seById[o.se].name : '') },
        { k: 'store', l: 'Dark store', r: (o) => esc(P.storeName(o.store)) }, { k: 'daysAgo', l: 'When', num: 1, r: (o) => P.daysAgo(o.daysAgo) }, { k: 'amount', l: 'Amount', num: 1, r: (o) => `<b>${P.inr(o.amount)}</b>` },
        { k: 'skus', l: 'SKUs', nosort: 1, cls: 'wrap', r: (o) => o.lines.map((l) => esc((D.skuById[l.sku] || {}).name || l.sku) + ' ×' + l.qty).join(', ') }, { k: 'status', l: 'Status', r: (o) => P.badge(o.status, o.status === 'Delivered' ? 'pos' : 'info') }] }) })}
      ${P.card({ t: 'KAM by SKU', body: P.ch.hbars(Object.entries(skuT).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => ({ l: (D.skuById[k] || {}).name || k, v, href: P.L.sku(k) })), { fmt: (v) => P.inr(v) }) })}</div>`;
  }

  // customers / SEs who stopped buying a SKU (bought 10–45 days ago, nothing in the last 9) vs never bought
  function skuBuyers(skuId) {
    const recent = new Set(), before = new Set();
    D.orders.forEach((o) => { if (o.kam || !o.se || o.status === 'Cancelled' || !P.geoOK(o)) return; if (!o.lines.some((l) => l.sku === skuId)) return; (o.daysAgo <= 9 ? recent : before).add(o.mech); });
    const stopped = [...before].filter((m) => !recent.has(m)).map((id) => D.mechById[id]).filter(Boolean);
    const book = P.mechs((m) => !!m.se); const ever = new Set([...recent, ...before]);
    const never = book.filter((m) => !ever.has(m.id) && m.orders90 > 0);
    const bySe = (list) => Object.entries(P.groupBy(list, (m) => m.se)).map(([se, ms]) => ({ se, n: ms.length, val: P.sum(ms, 'aov') })).sort((a, b) => b.n - a.n);
    return { stopped, never, recent: recent.size, seStopped: bySe(stopped), seNever: bySe(never) };
  }
  function drops(list, R) {
    const by = R.q.by === 'pct' ? 'pct' : 'amt';
    const rows = list.map((sk) => { const v = skuVal(sk); return Object.assign({}, sk, { v, delta: v.gmv - v.cmp, pchg: v.chg || 0 }); }).filter((r) => r.delta < 0).sort((a, b) => (by === 'pct' ? a.pchg - b.pchg : a.delta - b.delta)).slice(0, 50);
    const sel = R.q.sku && D.skuById[R.q.sku] ? R.q.sku : rows[0] && rows[0].id;
    const H = (patch) => P.href(Object.assign({ view: 'drops' }, patch));
    const tbl = P.table({ id: 'pd-drops-' + by, rows, noun: 'SKUs', search: (r) => r.name + ' ' + r.id, ph: 'Search SKUs', pageSize: 50, sort: { k: by === 'pct' ? 'pchg' : 'delta', d: 1 }, rowGo: (r) => H({ sku: r.id }),
      cols: [{ k: 'name', l: 'SKU', lock: 1, r: (r) => `<b class="${r.id === sel ? 'pos' : ''}">${esc(r.name)}</b><div class="muted xs">${esc(r.id)} · ${esc(r.brand)} · ${esc(P.oilGroup(r.id))}</div>` }, { k: 'gmv', l: 'GMV', num: 1, v: (r) => r.v.gmv, r: (r) => P.inr(r.v.gmv) }, { k: 'cmp', l: 'Comparison', num: 1, v: (r) => r.v.cmp, r: (r) => P.inr(r.v.cmp) }, { k: 'delta', l: '₹ drop', num: 1, r: (r) => inrS(r.delta) }, { k: 'pchg', l: '% drop', num: 1, r: (r) => heat(r.pchg) }] });
    let detail = '';
    if (sel) {
      const sk = D.skuById[sel]; const b = skuBuyers(sel);
      const ml = (ms) => ms.slice(0, 8).map((m) => `<div class="li">${P.mechA(m)}<span class="sp"></span><span class="muted small">${esc(D.seById[m.se] ? D.seById[m.se].name : '')}</span></div>`).join('') || P.empty('None', '');
      const sl = (arr) => arr.slice(0, 6).map((x) => `<div class="row small" style="justify-content:space-between;padding:3px 0"><a href="${P.L.se(x.se)}">${esc(D.seById[x.se].name)}</a><b class="num">${x.n}</b></div>`).join('') || '<span class="muted small">None</span>';
      detail = P.card({ t: `Who stopped buying ${esc(sk.name)}`, sub: `Stopped = bought 10–45 days ago, nothing in the last 9 days · ${b.recent} customers bought it recently`,
        acts: `<button class="btn sm primary" data-act="nudge" data-ses="${b.seStopped.map((x) => x.se).slice(0, 30).join(',')}" data-text="${esc('Win back ' + sk.name + ': your customers stopped buying it. Check today.')}">${P.ic('send')}Nudge SEs</button>`,
        body: `<div class="grid g2"><div><div class="sec-t">Stopped buying · ${b.stopped.length} customers</div><div class="list">${ml(b.stopped)}</div><div class="sec-t mt12">SEs with most stopped customers</div>${sl(b.seStopped)}</div>
          <div><div class="sec-t">Never bought · ${b.never.length} active customers</div><div class="list">${ml(b.never)}</div><div class="sec-t mt12">SEs with most never-bought customers</div>${sl(b.seNever)}</div></div>` });
    }
    return `<div class="row wrap gap12">${`<div class="pills">${[['amt', 'By ₹ drop'], ['pct', 'By % drop']].map(([id, l]) => `<a class="${id === by ? 'on' : ''}" href="${H({ by: id })}">${l}</a>`).join('')}</div>`}<span class="muted small">Top 50 SKUs by drop ${esc(P.per().cmpL)} · click a SKU to see who stopped buying</span></div>
      <div class="grid g-12">${P.card({ t: 'High-attention SKUs · biggest drops', body: tbl })}${detail}</div>`;
  }

  // Partnr share by dark store & SE, linked to the Partnr incentive component
  function partnrLeg(s) {
    const pct = s.p.mtd.partnr / Math.max(1, s.p.mtd.ptgt); const tr = P.cfg('partnr_slabs') === 'tracker';
    const slabs = tr ? [[1, 3200], [1.2, 4800]] : [[1, 1500], [1.2, 2500]];
    const earned = slabs.filter(([t]) => pct >= t).reduce((a, [, v]) => Math.max(a, v), 0); const next = slabs.find(([t]) => pct < t);
    return { pct, earned, next };
  }
  function partnrIncentive() {
    const ses = P.ses();
    const stores = D.stores.filter((st) => P.geoOK(st)).map((st) => { const x = ses.filter((s) => s.store === st.id); const g = P.tot(x, 'gmv', 'mtd'), pg = P.tot(x, 'partnr', 'mtd'), pt = P.tot(x, 'ptgt', 'mtd'); return { id: st.id, name: st.short, n: x.length, share: pg / Math.max(1, g), ach: pg / Math.max(1, pt), unlocked: x.filter((s) => partnrLeg(s).earned > 0).length }; }).filter((r) => r.n);
    const sp = ses.filter((s) => s.cohort !== 'None').map((s) => Object.assign({ id: s.id, s, share: s.p.mtd.partnr / Math.max(1, s.p.mtd.gmv) }, partnrLeg(s)));
    return `<div class="grid g2">${P.card({ t: 'Partnr share by dark store', sub: 'MTD · RAG vs Partnr GMV target · SEs with the Partnr incentive leg unlocked', body: P.table({ id: 'pd-pst', rows: stores, bar: false, noun: 'stores', sort: { k: 'ach', d: 1 }, rowGo: (r) => '#/analytics?view=store&focus=' + r.id,
        cols: [{ k: 'name', l: 'Dark store', r: (r) => `<b>${esc(r.name)}</b>` }, { k: 'share', l: 'Partnr share', num: 1, r: (r) => P.pct(r.share, 1) }, { k: 'ach', l: 'vs target', r: (r) => P.cellBar(r.ach) }, { k: 'unlocked', l: 'Leg unlocked', num: 1, r: (r) => `${r.unlocked}/${r.n}` }] }) })}
      ${P.card({ t: 'Partnr incentive leg by SE', sub: `Slabs ${P.cfg('partnr_slabs') === 'tracker' ? '₹3,200 at 100% · ₹4,800 at 120%' : '100% / 120% milestones'} of Partnr GMV target ${P.cfgBadge('partnr_slabs')}`, acts: `<a class="btn sm ghost" href="#/incentives?tab=eligibility">Incentives ${sm('out')}</a>`,
        body: P.table({ id: 'pd-psp', rows: sp, noun: 'SEs', search: (r) => r.s.name, ph: 'Search SEs', sort: { k: 'gap', d: 1 }, pageSize: 10, rowGo: (r) => P.L.se(r.id, 'incentives'),
          cols: [{ k: 'name', l: 'SE', v: (r) => r.s.name, r: (r) => P.who(r.s, false) }, { k: 'share', l: 'Share', num: 1, r: (r) => P.pct(r.share, 1) }, { k: 'pct', l: 'Partnr vs target', r: (r) => P.cellBar(r.pct) },
            { k: 'earned', l: 'Partnr leg', num: 1, r: (r) => (r.earned ? `<b>${P.inr(r.earned, { full: 1 })}</b>` : '<span class="muted">₹0</span>') }, { k: 'gap', l: 'Next slab', num: 1, v: (r) => (r.next ? r.next[0] - r.pct : 9), r: (r) => (r.next ? `${P.inr(Math.max(0, r.next[0] * r.s.p.mtd.ptgt - r.s.p.mtd.partnr), { k: 1 })} to ${P.inr(r.next[1], { full: 1 })}` : P.badge('Top slab', 'pos')) }] }) })}</div>`;
  }

  // SKU: why it moved and what to do (design-system §6.33). Only SE-mapped customers are listed; organic customers belong to the call centre.
  function skuWhy(s, v) {
    const stores = D.stores.filter((st) => P.geoOK(st)).map((st) => { const x = skuVal(s, (z) => z.id === st.id); return { st, d: x.gmv - x.cmp }; }).sort((a, b) => a.d - b.d);
    const d = v.gmv - v.cmp; const b = skuBuyers(s.id); const seIds = b.seStopped.map((x) => x.se).filter((id) => D.seById[id]);
    const unm = D.orders.filter((o) => !o.se && !o.kam && P.geoOK(o) && o.lines.some((l) => l.sku === s.id)).length;
    const fall = d < 0 && v.cmp >= MINV; const top = stores.filter((x) => x.d < 0).slice(0, 2);
    const lines = [fall ? `Down <b>${P.inr(-d)}</b> ${esc(P.per().cmpL)}${top.length ? `; mostly in <b>${esc(top.map((x) => x.st.short).join(' and '))}</b>` : ''}.` : `Holding up ${esc(P.per().cmpL)} (${d >= 0 ? '▲' : '▼'} ${P.inr(Math.abs(d))}).`,
      b.stopped.length ? `<b>${P.num(b.stopped.length)}</b> of your SEs’ customers stopped buying it, across <b>${P.num(seIds.length)} SEs</b>.` : 'No mapped customer has stopped buying it.',
      !s.stockOk ? 'It’s <b>out of stock</b> in some dark stores, so this is a supply issue for store ops, not the SEs.' : '',
      unm ? `${P.num(unm)} orders came from customers without an SE; the call centre looks after those.` : ''].filter(Boolean);
    const nudge = seIds.length ? `<button class="btn sm" data-act="nudge" data-ses="${esc(seIds.slice(0, 40).join(','))}" data-text="${esc(`${s.name}: some of your customers stopped buying it. Ask for the reorder on your next visit${s.partnr ? ' and pitch the Partnr offer' : ''}.`)}">${P.ic('send')}Nudge SEs</button>` : '';
    const focus = `<button class="btn sm" data-act="modal" data-n="bxFocus" title="Tomorrow or this morning; the AI rebuilds the beat plans">${P.ic('route')}Set a focus day</button>`;
    const inc = `<button class="btn sm" data-act="modal" data-n="pdInc" data-id="${s.id}">${P.ic('wallet')}Propose local incentive</button>`;
    return `<section class="pd-why pd-why-sku"><div class="pd-why-h">${sm('sparkle')}<b>What moved it, and what you can do</b></div><ul class="pd-why-ul">${lines.map((t) => `<li>${t}</li>`).join('')}</ul><div class="pd-why-a">${nudge}${focus}${inc}</div></section>`;
  }
  // Propose a local incentive for this SKU: dark store(s) + amount (AI suggests ~1% of the period GMV), sent for SEP / VP approval
  P.modals.pdInc = (m) => { const s = D.skuById[m.id]; const v = skuVal(s); const sug = Math.max(500, Math.round(v.gmv * 0.01 / 100) * 100);
    const stores = D.stores.filter((st) => P.geoOK(st));
    return { title: 'Propose local incentive', sub: `${esc(s.name)} · needs SEP / VP approval before it reaches SEs`, body: `<div class="form">
      <div class="fld"><label for="pi-st">Dark store</label><select class="inp" id="pi-st" name="store"><option value="">All my dark stores</option>${stores.map((st) => `<option value="${st.id}">${esc(st.short)}</option>`).join('')}</select></div>
      <div class="fld"><label for="pi-p">Runs for</label><select class="inp" id="pi-p" name="period"><option>Tomorrow</option><option>This week</option></select></div>
      <div class="fld"><label for="pi-a">Budget (₹)</label><input class="inp" id="pi-a" name="amt" type="number" min="0" step="100" value="${sug}"><span class="hint">${sm('sparkle')} AI suggests ${P.inr(sug, { full: 1 })}: about 1% of this SKU’s ${esc(P.per().label.toLowerCase())} GMV.</span></div>
      <div class="fld"><label for="pi-r">Rule</label><input class="inp" id="pi-r" name="rule" value="${esc(`₹ per order with ${s.name}`)}"></div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="pdIncSend" data-id="${s.id}">${P.ic('send')}Send for approval</button>` }; };
  P.A.pdIncSend = (d) => { const v = P.vals('.modal'); const s = D.skuById[d.id]; P.S.modal = null; P.log(`Proposed local incentive for ${s.name} · ₹${v.amt || 0} · ${v.period || 'Tomorrow'}`); P.toast('Sent for SEP / VP approval', { icon: 'send' }); };

  /* ================= SKU detail ================= */
  P.route('sku', {
    title: (R) => esc((D.skuById[R.arg] || {}).name || 'SKU'), filters: ['cluster', 'city', 'store'],
    crumbs: (R) => { const s = D.skuById[R.arg]; return s ? [['Products & Brands', '#/products'], [catName(s.cat), '#/products?view=subcategory&cat=' + s.cat], [s.brand, '#/products?view=skus&brand=' + encodeURIComponent(s.brand)], [s.id]] : [['Products & Brands', '#/products']]; },
    render: skuPage,
  });
  function skuPage(R) {
    const s = D.skuById[R.arg]; if (!s) return `<div class="card">${P.empty('SKU not found', 'It may have been removed from the catalogue.', 'box')}</div>`;
    const v = skuVal(s); const all = aggSkus(D.skus.filter((x) => x.cat === s.cat));
    const ords = D.orders.filter((o) => P.geoOK(o) && o.lines.some((l) => l.sku === s.id));
    const buyers = new Set(ords.map((o) => o.mech)); const scopeM = P.mechs(); const pen = buyers.size / Math.max(1, scopeM.length);
    const camps = D.campaigns.filter((c) => c.skus.includes(s.id));
    // geography
    const cities = D.cities.filter((c) => P.geoOK({ cluster: c.cluster, city: c.id }, Object.assign({}, P.S.f, { store: [] }))).map((c) => ({ l: c.name, v: skuVal(s, (st) => st.city === c.id && P.geoOK(st)).gmv, href: '#/analytics?view=city&focus=' + c.id })).sort((a, b) => b.v - a.v);
    const stores = D.stores.filter((st) => P.geoOK(st)).map((st) => { const x = skuVal(s, (z) => z.id === st.id); return { id: st.id, name: st.short, city: D.cityById[st.city].name, gmv: x.gmv, chg: x.chg, orders: x.orders, share: x.gmv / Math.max(1, v.gmv) }; });
    // SEs selling
    const seC = {}; ords.forEach((o) => { if (o.se) { const ln = o.lines.find((l) => l.sku === s.id); seC[o.se] = (seC[o.se] || 0) + ln.qty * ln.price; } });
    const topSe = Object.entries(seC).sort((a, b) => b[1] - a[1]).slice(0, 6);
    // recommendation opportunities
    const recos = scopeM.filter((m) => m.se && !buyers.has(m.id) && (m.opp === (s.partnr && s.cat === 'lub' ? 'partnr_switch' : 'add_line') || (m.opp === 'repeat' && m.potential === 'High'))).sort((a, b) => b.oppValue - a.oppValue);
    const recoSes = P.uniq(recos.map((m) => m.se));
    const wk = D.seeded('wk' + s.id); const trend = Array.from({ length: 8 }, (_, i) => Math.round(v.gmv / D.elapsedDays * 6 * (0.75 + wk() * 0.4) * (1 + (s.growth / 100) * (i / 7))));
    const orderRows = ords.slice(0, 400).map((o) => { const ln = o.lines.find((l) => l.sku === s.id); return { id: o.id, o, qty: ln.qty, val: ln.qty * ln.price }; });
    return `<section class="card"><div class="hero">${s.img ? `<img src="assets/${esc(s.img)}" alt="" style="width:84px;height:84px;object-fit:contain;border-radius:14px;background:var(--surface-2);padding:6px">` : `<span class="av lg" style="border-radius:14px">${P.ic('box')}</span>`}
      <div style="flex:1;min-width:220px"><div class="row wrap"><h2 style="font-size:19px">${esc(s.name)}</h2>${s.partnr ? P.badge('Partnr brand', 'gold') : ''}${s.attention ? P.badge('Needs attention', 'crit') : ''}${s.stockOk ? P.badge('In stock', 'pos') : P.badge('Stock-out in some stores', 'crit')}</div>
      <div class="meta mt4"><span><b>${esc(s.id)}</b></span><span>${esc(catName(s.cat))} › ${esc(s.sub)}</span><span>Brand <b>${esc(s.brand)}</b></span><span>Price <b>${P.inr(s.price, { full: 1 })}</b></span></div></div>
      <div class="row wrap"><button class="btn primary" data-act="nudge" data-ses="${esc(recoSes.slice(0, 40).join(','))}" data-text="${esc('Pitch ' + s.name + ' to ' + recos.length + ' recommended shops in your list' + (s.partnr ? ' — Partnr Switch offer applies' : '') + '.')}" ${recoSes.length ? '' : 'disabled'}>${P.ic('send')}Nudge SEs to pitch</button><a class="btn" href="#/products?view=skus&cat=${s.cat}">Similar SKUs</a></div></div></section>
    ${skuWhy(s, v)}
    <div class="grid g4">
      ${P.kpi({ l: 'GMV', icon: 'rupee', v: P.inr(v.gmv), d: P.delta(v.gmv, v.cmp), sub: P.per().label })}
      ${P.kpi({ l: 'Orders', icon: 'cart', v: P.num(v.orders), sub: P.num(v.cust) + ' customers' })}
      ${P.kpi({ l: 'Customer penetration', icon: 'users', v: P.pct(pen, 1), prog: Math.min(1, pen * 4), sub: `${buyers.size} of ${P.num(scopeM.length)} mechanics · last 45 days` })}
      ${P.kpi({ l: 'Share of ' + esc(catName(s.cat)), icon: 'chart', v: P.pct(v.gmv / Math.max(1, all.gmv), 1), sub: 'POC contribution: ' + v.pocs + ' SEs' })}
    </div>
    <div class="grid g-21">${P.card({ t: 'Sales performance', sub: 'Weekly GMV · last 8 weeks', body: P.ch.bars({ labels: ['W39', 'W40', 'W41', 'W42', 'W43', 'W44', 'W45', 'W46'], series: [{ v: trend, c: (i) => (i === 7 ? '#163a7f' : '#8fb0e8'), l: 'GMV' }], h: 200, fmt: (x) => P.inr(x) }) })}
      ${P.card({ t: 'Geographic contribution', sub: 'By city', body: P.ch.hbars(cities, { fmt: (x) => P.inr(x) }) })}</div>
    <div class="grid g2">${P.card({ t: 'By dark store', body: P.table({ id: 'sku-st-' + s.id, rows: stores, sort: { k: 'gmv', d: -1 }, pageSize: 10, noun: 'stores', cols: [{ k: 'name', l: 'Dark store', r: (r) => `<b>${esc(r.name)}</b> <span class="muted small">${esc(r.city)}</span>` }, { k: 'gmv', l: 'GMV', num: 1, r: (r) => P.inr(r.gmv) }, { k: 'share', l: 'Share', r: (r) => P.cellBar(r.share) }, { k: 'chg', l: 'Growth', num: 1, v: (r) => r.chg || 0, r: (r) => heat(r.chg) }, { k: 'orders', l: 'Orders', num: 1 }], rowGo: (r) => '#/analytics?view=store&focus=' + r.id }) })}
      ${P.card({ t: 'Top SEs selling', sub: 'From order lines in scope', body: topSe.length ? `<div class="list">${topSe.map(([id, val]) => `<div class="li">${P.who(id)}<span class="sp"></span><b class="num">${P.inr(val)}</b></div>`).join('')}</div>` : P.empty('No SE-assisted sales yet', '', 'users') })}</div>
    <div class="grid g2">${P.card({ t: 'Associated campaigns & offers', body: camps.length ? `<div class="list">${camps.map((c) => `<a class="li click" href="${P.L.camp(c.id)}" style="color:inherit;text-decoration:none"><div class="lm"><div class="lt"><span>${esc(c.name)}</span>${P.badge(c.status, c.status === 'Active' ? 'pos' : c.status === 'Completed' ? '' : 'info')}</div><div class="ls">${esc(c.offer)} · ${esc(c.start)} – ${esc(c.end)}</div></div>${sm('right')}</a>`).join('')}</div>` : P.empty('No campaign includes this SKU', 'Offers from active campaigns appear here.', 'megaphone') })}
      ${P.card({ t: 'Recommendation opportunities', sub: `${recos.length} mechanics likely to buy but never have · across ${recoSes.length} SEs`, body: recos.length ? `<div class="list">${recos.slice(0, 6).map((m) => `<div class="li">${P.mechA(m)}<span class="sp"></span>${P.badge(D.oppLabels[m.opp] || 'Repeat', 'info')}<span class="num small b">${P.inr(m.oppValue)}</span><button class="btn xs" data-act="task" data-se="${m.se}" data-mech="${m.id}" data-title="${esc('Pitch ' + s.name + ' at ' + m.name)}">${sm('check')}Task</button></div>`).join('')}</div>${recos.length > 6 ? `<a class="btn sm ghost mt8" href="#/mechanics?tab=all&opp=${s.partnr && s.cat === 'lub' ? 'partnr_switch' : 'add_line'}">See all ${recos.length}</a>` : ''}` : P.empty('No open opportunities', 'Every likely buyer in scope has ordered it.', 'check') })}</div>
    ${P.card({ t: 'Order history', sub: `${P.num(ords.length)} orders containing this SKU · last 45 days`, body: P.table({ id: 'sku-ord-' + s.id, rows: orderRows, sort: { k: 'day', d: 1 }, search: (r) => r.id + ' ' + D.mechById[r.o.mech].name, ph: 'Search orders or mechanics', noun: 'orders', rowGo: (r) => P.L.order(r.id), cols: [
      { k: 'id', l: 'Order', r: (r) => `<a href="${P.L.order(r.id)}">${esc(r.id)}</a>` }, { k: 'day', l: 'Date', v: (r) => r.o.daysAgo, r: (r) => P.daysAgo(r.o.daysAgo) + ' ' + r.o.time },
      { k: 'mech', l: 'Mechanic', v: (r) => D.mechById[r.o.mech].name, r: (r) => P.mechA(r.o.mech) }, { k: 'se', l: 'SE', v: (r) => (r.o.se ? D.seById[r.o.se].name : ''), r: (r) => (r.o.se ? P.who(r.o.se, false) : '<span class="muted">—</span>') },
      { k: 'qty', l: 'Qty', num: 1 }, { k: 'val', l: 'Line value', num: 1, r: (r) => P.inr(r.val, { full: 1 }) }, { k: 'status', l: 'Status', v: (r) => r.o.status, r: (r) => P.badge(r.o.status, r.o.status === 'Delivered' ? 'pos' : r.o.status === 'Cancelled' || r.o.status === 'Returned' ? 'crit' : 'info') },
    ] }) })}`;
  }
})();
