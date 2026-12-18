/* VP · Customers, Products & Brands got the tabs that used to sit in Sales & Business Analytics (4 Dec 2026, user: "since we have different modules now for SEs, customers etc.
   we should move the tabs for these currently in Sales and BA to their specific modules"). Sales & Business Analytics keeps Revenue & forecast, Territories and Opportunities & risks.
   Customers → "Lifecycle by cluster" tab of the Customers module. Brands & categories (and Pitch effectiveness) → "Brands & Partnr share" tab of Products & Brands. Order health was a copy of the Orders page, so it is gone.
   Old links (#/vpanalytics?tab=customers, brands, pitch, orders) redirect. Loaded after mod-vp15.js. */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined' || !P.routes || !P.vpA) return;
  const tabsFor = (base, items, tab) => P.tabs(items.map(([id, l]) => ({ id, l })), tab, (id) => base + (id === items[0][0] ? '' : '?tab=' + id));
  // extra: { tabId: (R) => html } for tabs this file draws; any other tab draws the module's own page under the tab bar
  const mod = (name, base, items, extra) => { const rt = P.routes[name]; if (!rt || rt.__v16) return; rt.__v16 = 1; const orig = rt.render;
    rt.render = function (R) { const ids = items.map((x) => x[0]); const tab = ids.includes((R.q || {}).tab) ? R.q.tab : ids[0]; const tabs = tabsFor(base, items, tab);
      if (extra[tab]) { let h = ''; try { h = extra[tab](R); } catch (e) { console.error('vp16', name, e); } return `<div class="vp">${tabs}${h}</div>`; }
      return `<div class="vp">${tabs}</div>` + orig.apply(this, arguments); }; };
  const withLayer = (layer, body) => (R) => { let l = ''; try { l = (layer && layer()) || ''; } catch (e) { /* ignore */ } const b = body(P.vpNat(), R); return P.vpB && P.vpB.put ? P.vpB.put(b, l) : l + b; };
  /* 4 Dec user: "reassignment should be in the Customers module itself; there should also be a list of customers who don't have an SE yet".
     Customers without an SE: new organic sign-ups (first order from the app, no SE visit) that nobody owns yet. They are marked once in the shared book. */
  const hs = (t) => { let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return Math.abs(h); };
  const b0 = P.vpBook; if (b0) P.vpBook = function () { const b = b0.apply(this, arguments); if (b && !b.__ns) { b.forEach((r) => { if ((r.life === 'new' || r.life === 'firstpending') && !r.kam && hs(r.id + 'ns') % 9 === 0) { r.se = ''; r.seId = ''; r.noSe = 1; } }); try { Object.defineProperty(b, '__ns', { value: 1 }); } catch (e) { /* ignore */ } } return b; };
  const esc = P.esc; const sum = (xs, f) => xs.reduce((a, x) => a + (f(x) || 0), 0);
  const noSe = (R) => { const N = P.vpNat(); const f = P.S.f || {}; const cf = [].concat(f.cluster || []); const rows = P.vpBook().filter((r) => r.noSe && (!cf.length || cf.includes(r.cl)));
    const clN = (id) => (N.cl.find((c) => c.id === id) || {}).name || id; const byCl = {}; rows.forEach((r) => { byCl[r.cl] = (byCl[r.cl] || 0) + 1; }); const top = Object.entries(byCl).sort((a, b) => b[1] - a[1])[0];
    const sesBy = (store) => N.ses.filter((x) => x.store === store); const cnt = {}; P.vpBook().forEach((r) => { if (r.seId) cnt[r.seId] = (cnt[r.seId] || 0) + 1; });
    const suggest = (r) => { const xs = sesBy(r.store).slice().sort((a, b) => (cnt[a.id] || 0) - (cnt[b.id] || 0)); return xs[0] ? xs[0].name : '—'; };
    const days = (r) => 1 + (hs(r.id + 'd') % 12); const old = rows.filter((r) => days(r) > 7).length; const gm = sum(rows, (r) => r.gmv);
    const kp = (l, icon, v, foot) => P.kpiCard({ l, icon, v, chip: '', foot: [foot] }).replace('cc5 c5-kpi s3', 'cc5 c5-kpi ov-k');
    const k = `<section class="vp-pulse ov"><div class="vp-k4">${kp('Without an SE', 'users', P.num(rows.length), 'New sign-ups nobody owns yet')}${kp('Waiting over a week', 'clock', P.num(old), 'Assign these first')}${kp('Sales a month at stake', 'rupee', P.inr(gm), 'From their orders so far')}${kp('Most in one cluster', 'pin', top ? P.num(top[1]) : '0', top ? clN(top[0]) : 'None')}</div></section>`;
    const ai = top ? `<section class="vp-ais"><span class="vp-aiic">${P.ic('sparkle', 15)}</span><div class="vp-aist"><b>${P.num(rows.length)}</b> customers have no SE, mostly in <b>${esc(clN(top[0]))}</b> because new app sign-ups there are not being mapped; assign them to the SE with the fewest customers in their dark store.</div></section>` : '';
    const tbl = P.table({ id: 'vs-nose', rows, noCols: true, pageSize: 10, exportIcon: true, sort: { k: 'days', d: -1 }, search: (r) => `${r.name} ${r.store} ${r.city}`, ph: 'Search customer, city or dark store',
      title: '<h3 class="vp-tth">Customers without an SE</h3>', cols: [
        { k: 'name', l: 'Customer', r: (r) => `<b>${esc(r.name)}</b><small>${esc(r.city)}</small>` },
        { k: 'cl', l: 'Cluster', v: (r) => clN(r.cl), r: (r) => esc(clN(r.cl)) },
        { k: 'store', l: 'Dark store' },
        { k: 'days', l: 'Waiting', num: 1, v: (r) => days(r), r: (r) => `${days(r)} days` },
        { k: 'gmv', l: 'Sales a month', num: 1, r: (r) => (r.gmv ? P.inr(r.gmv) : '—') },
        { k: 'sug', l: 'Suggested SE', v: (r) => suggest(r), r: (r) => `${esc(suggest(r))}<small>fewest customers in the store</small>` },
        { k: 'a', l: 'Action', nosort: 1, r: (r) => `<button type="button" class="btn sm" data-act="modal" data-n="vpReCu" data-id="${esc(r.id)}">Assign SE</button>` },
      ] });
    return `${k}${ai}<section class="vp-ps vp-ttl vs-tc">${tbl}</section>`; };
  // 4 Dec: the reassignment backlog (Customers) and the new-hire ramp (SEs) moved here from CM & Team Performance
  const reas = (R) => { const h = P.routes.reassign ? P.routes.reassign.render(R) : ''; const rt = ((R && R.q) || {}).rt || 'cust'; const V = P.vp18; if (!V || !V.backTable) return h; const N = P.vpNat();
    const extra = rt === 'cust' ? V.backTable(N) : rt === 'ses' ? V.rampTable(N) : ''; return typeof h === 'string' && extra ? h.replace(/<\/div>\s*$/, `<div class="vs-rx">${extra}</div></div>`) : h; };
  mod('vpcustomers', '#/vpcustomers', [['book', 'Customer book'], ['lifecycle', 'Lifecycle by cluster'], ['nose', 'Without an SE'], ['reassign', 'Reassignment']], { lifecycle: withLayer(P.vpB && P.vpB.cust, (N, R) => P.vpA.customers(N, R)), nose: noSe, reassign: reas });
  // the old Reassignment page opens the Customers tab
  const rr = P.routes.reassign; if (rr && !rr.__v16) { rr.__v16 = 1; const r0 = rr.render; rr.render = function (R) { if (P.R && P.R.name === 'reassign') { const q = R.q.tab ? `&rt=${R.q.tab}` : R.q.f ? `&f=${R.q.f}` : ''; setTimeout(() => P.go('#/vpcustomers?tab=reassign' + q), 0); return '<div class="vp"></div>'; } return r0.apply(this, arguments); }; }

  // 4 Dec user: "products … should be in the Products module": SKU sales (from Sales & Business Analytics) is the first tab
  mod('vpproducts', '#/vpproducts', [['sales', 'SKU sales'], ['categories', 'Categories'], ['brands', 'Brands & Partnr share']], { sales: (R) => (P.vpA.products ? P.vpA.products(P.vpNat(), R) : ''), brands: withLayer(P.vpB && P.vpB.brands, (N, R) => P.vpA.brands(N, R)) });
})();
