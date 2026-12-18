/* VP · Customers, rebuilt (7 Dec 2026, agreed: 2 tabs — Overview · Customer book — and a customer detail page).
   Feature list: VP-22 (national customer lifecycle book, counts and GMV by lifecycle per territory, drill to the cluster book), VP-25 (SE–customer next steps, open and overdue per CM).
   Overview (sections, were tabs): customer map (customers / orders / sales) · lifecycle by territory · growth (was Acquisition) · leakage (was Retention & risk) ·
   dependence (was Concentration) · opportunities (from the CM's Customers & Opportunities) · next-step follow-through by CM.
   Customer book: one table that also holds "Without an SE" and Reassignment — a banner counts approvals waiting, customers without an SE and customers of deactivated SEs; each opens a filtered view.
   The VP can assign an SE to a customer without one (7 Dec user: "the VP maps… keep it for now"), approve CM reassignment requests, and nudge CMs.
   Key-account orders above ₹50k stay out of retail figures, as everywhere else. Loaded after mod-vpprod.js; replaces the render of #/vpcustomers and #/vpmechanic/:id. */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined' || !P.routes || !P.routes.vpcustomers || !P.vpBook || !P.vpNat) return;
  const esc = P.esc; const ic = P.ic; const D = P.D; const S = (P.S.vpcust = P.S.vpcust || {});
  const sum = (xs, f) => xs.reduce((a, x) => a + (f ? (+f(x) || 0) : x), 0); const pc = (v, d) => P.pct(v, d || 0); const n0 = (v) => P.num(Math.round(v || 0)); const L = (v) => P.inr(v); const first = (n) => String(n || '').split(' ')[0];
  const hs = (t) => { let h = 7; t = String(t); for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; };
  const G = 'linear-gradient(90deg, #9db7ec 0%, #7d9de0 45%, #5b80d0 80%, #3d63b8 100%)';

  /* ---------- building blocks ---------- */
  const strip = (html, acts) => `<section class="vp-ais"><span class="vp-aiic">${ic('sparkle')}</span><div class="vp-aist">${html}</div>${acts ? `<div class="vp-aisa">${acts}</div>` : ''}</section>`;
  const nudge = (cl, txt, label, cls) => `<button type="button" class="btn ${cls || 'sm'}" data-act="modal" data-n="vpNudgeCm" data-cl="${esc(cl)}" data-text="${esc(txt)}">${esc(label)}</button>`;
  const kp = (o) => P.kpiCard(Object.assign({ chip: '' }, o)).replace('cc5 c5-kpi s3', 'cc5 c5-kpi ov-k');
  const kpis = (...c) => `<section class="vp-pulse ov"><div class="vp-k4">${c.join('')}</div></section>`;
  const kw = (t, tone) => `<span class="ov-kw ${tone === 'crit' ? 'neg' : tone === 'warn' ? 'warn' : tone === 'mu' ? 'mu' : ''}">${t}</span>`;
  const card = (t, body, right, cls) => `<section class="cc5 vs-c ${cls || ''}"><div class="c5-h"><div class="c5-ht"><h3>${esc(t)}</h3></div>${right ? `<div class="c5-r">${right}</div>` : ''}</div>${body}</section>`;
  const tcard = (title, tb) => `<section class="vp-ps vp-ttl vs-tc">${tb.replace('<div class="tbar">', `<div class="tbar"><span class="tt"><h3 class="vp-tth">${esc(title)}</h3></span>`)}</section>`;
  const row = (...xs) => `<div class="vs-row vs-r${xs.length}">${xs.join('')}</div>`;
  const seg = (k, cur, opts) => `<div class="pseg" role="tablist">${opts.map(([v, l]) => `<button type="button" role="tab" aria-selected="${cur === v}" class="${cur === v ? 'on' : ''}" data-act="vpcust" data-k="${k}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;
  const kai = (html, more) => (P.kai ? P.kai(html, more) : '');
  P.A.vpcust = (d) => { S[d.k] = d.v; if (d.k === 'mcl') { S.mcity = ''; S.mst = ''; } if (d.k === 'mcity') S.mst = ''; if (['mcl', 'mcity', 'mst'].includes(d.k)) S.mpf = ''; };
  const bars = (rows, opt) => { const mx = Math.max(1e-9, ...rows.map((r) => r.v)); return `<div class="vy-bars">${rows.map((r) => `<div class="vy-br" ${r.act || ''}><span class="vy-bl">${r.lh || esc(r.l)}</span><span class="vy-bt"><i style="width:${Math.max(2, r.v / mx * 100).toFixed(1)}%${r.c ? `;background:${r.c}` : ''}"></i>${r.mk != null ? `<u style="left:${Math.min(100, r.mk / mx * 100).toFixed(1)}%"></u>` : ''}</span><b class="num ${r.cls || ''}">${r.t}</b></div>`).join('')}</div>${opt && opt.key ? P.chartKey(opt.key) : ''}`; };
  // lifecycle stages, in the order a customer moves through them
  const LIFE = { active: ['Active', 'pos', '#9db7ec'], new: ['New', 'info', '#163a7f'], reactivated: ['Reactivated', 'pos', '#3d63b8'], atrisk: ['At risk', 'warn', '#b8bfcc'], inactive: ['Lapsed', 'crit', '#8f98ab'], firstpending: ['No first order', '', '#d4dbe7'], neverordered: ['Never ordered', '', '#e8edf5'] }; // v880 (7 Dec user: the majority bar in a lighter blue): Active light blue, New navy, Reactivated mid blue (the three steps the blue snap allows); not ordering in greys
  const LDEF = { active: 'Ordered in the last 15 days', new: 'First order in the last 30 days', reactivated: 'Ordered again after 30+ days without an order', atrisk: 'No order for 15 to 59 days', inactive: 'No order for 60 days or more', firstpending: 'Signed up recently, first order still to come', neverordered: 'Never placed an order' };
  const LORD = ['active', 'new', 'reactivated', 'atrisk', 'inactive', 'firstpending', 'neverordered'];
  const lifePill = (l) => P.badge((LIFE[l] || [l])[0], (LIFE[l] || [])[1] || '', true);
  const ORD = ['active', 'new', 'reactivated'];

  /* ---------- scope, the book and the reassignment state ---------- */
  const scope = () => { const N = P.vpNat(); const f = P.S.f || {}; const cf = [].concat(f.cluster || []).filter(Boolean); const all = P.vpBook().filter((r) => !cf.length || cf.includes(r.cl));
    return { N, all, rows: all /* 8 Dec (N5, N6): every customer counts, key accounts included, so the totals match the Customer book tab and the Command Centre */, kam: all.filter((r) => r.kam), cls: N.cl.filter((c) => !cf.length || cf.includes(c.id)) }; };
  const agg = (rows) => ({ n: rows.length, ord: rows.filter((r) => ORD.includes(r.life)).length, newc: rows.filter((r) => r.life === 'new').length, react: rows.filter((r) => r.life === 'reactivated').length, pend: rows.filter((r) => r.life === 'firstpending' || r.life === 'neverordered').length,
    risk: rows.filter((r) => r.life === 'atrisk').length, lapsed: rows.filter((r) => r.life === 'inactive').length, riskGmv: sum(rows.filter((r) => r.life === 'atrisk'), (r) => r.gmv), gmv: sum(rows, (r) => r.gmv), orders: sum(rows, (r) => r.orders || 0) });
  // customers of deactivated SEs: the same per-cluster counts as the reassignment backlog, picked from each cluster's book
  let DX = null, DXN = null;
  const deact = (N) => { if (DX && DXN === N) return DX; DXN = N; DX = new Set();
    N.cl.forEach((c) => { const dx = hs(c.id + 'dx') % 4; const want = dx ? dx * (20 + (hs(c.id + 'dc') % 30)) : 0; if (!want) return; P.vpBook().filter((r) => r.cl === c.id && r.seId && !r.kam).sort((a, b) => hs(a.id + 'dq') - hs(b.id + 'dq')).slice(0, want).forEach((r) => DX.add(r.id)); });
    return DX; };
  const RR = () => ((P.S.vp13 || {}).rr || []); // reassignment requests from CMs (mod-vp13.js); the list is created when first shown
  const nextOf = (r) => { const due = (hs(r.id + 'nx') % 9) - 3; const what = r.life === 'atrisk' || r.life === 'inactive' ? 'Win-back visit' : r.life === 'firstpending' || r.life === 'neverordered' || r.life === 'new' ? 'First-order follow-up' : 'Reorder check'; return { what, due }; };

  /* ================= Overview ================= */
  // city coordinates for the customer map (the generated clusters' cities and North Cluster 1's real ones)
  const LL = { Delhi: [28.61, 77.21], Noida: [28.54, 77.39], Ghaziabad: [28.67, 77.45], Gurugram: [28.46, 77.03], Gurgaon: [28.46, 77.03], Faridabad: [28.41, 77.32], Sonipat: [28.99, 77.02], Manesar: [28.36, 76.94], 'Greater Noida': [28.47, 77.5], Chandigarh: [30.73, 76.78], Ludhiana: [30.9, 75.86], Jaipur: [26.91, 75.79], Dehradun: [30.32, 78.03], Lucknow: [26.85, 80.95], Kanpur: [26.45, 80.35], Mumbai: [19.08, 72.88], Thane: [19.22, 72.98], 'Navi Mumbai': [19.03, 73.03], Pune: [18.52, 73.86], Nashik: [20.0, 73.79], Nagpur: [21.15, 79.09], Aurangabad: [19.88, 75.34], Kolhapur: [16.7, 74.24], Solapur: [17.66, 75.91], Bangalore: [12.97, 77.59], Mysore: [12.3, 76.64], Mangalore: [12.91, 74.86], Hubli: [15.36, 75.12], Kochi: [9.93, 76.27], Thiruvananthapuram: [8.52, 76.94], Kozhikode: [11.26, 75.78], Thrissur: [10.53, 76.21], Chennai: [13.08, 80.27], Coimbatore: [11.02, 76.96], Madurai: [9.92, 78.12], Trichy: [10.8, 78.69], Salem: [11.66, 78.15], Vellore: [12.92, 79.13], Hyderabad: [17.39, 78.49], Secunderabad: [17.44, 78.5], Warangal: [17.97, 79.59], Vijayawada: [16.51, 80.65], Visakhapatnam: [17.69, 83.22], Guntur: [16.31, 80.44], Nellore: [14.44, 79.99], Ahmedabad: [23.02, 72.57], Surat: [21.17, 72.83], Vadodara: [22.31, 73.18], Rajkot: [22.3, 70.8], Gandhinagar: [23.22, 72.65], Allahabad: [25.44, 81.85], Varanasi: [25.32, 82.97], Agra: [27.18, 78.01], Meerut: [28.98, 77.71], Patna: [25.59, 85.14], Kolkata: [22.57, 88.36] };
  P.vpLL = LL; // shared with the Territories pace map
  // "Where our customers are" (the map) was removed on 7 Dec (user: completely wrong); a replacement is proposed, not built
  P.A.vpcustCl = (d) => { const f = P.S.f; f.cluster = [d.v]; f.city = []; f.store = []; };

  /* ---------- the period: Today / Week / Month (at the right end of the page title, see mod-vp17.js mvF) ---------- */
  const per = () => (['today', 'week', 'month'].includes(S.per) ? S.per : 'month'); const DAYS = { today: 1, week: 7, month: 30 }; const PERL = { today: 'today', week: 'this week', month: 'this month' };
  const inPer = (r, k) => (hs(r.id + k) % 30) < DAYS[per()]; // when the event happened (prototype sample, seeded per customer); Month covers the whole book's month
  const perAgg = (rows) => { const o = agg(rows); const nw = rows.filter((r) => r.life === 'new' && inPer(r, 'j')).length; const rc = rows.filter((r) => r.life === 'reactivated' && inPer(r, 'r')).length;
    const lost = rows.filter((r) => r.life === 'atrisk' && r.last != null && r.last >= 15 && r.last < 15 + DAYS[per()]).length; /* went quiet in the period: passed 15 days without an order (the at-risk line) during it */ const uoc = rows.filter((r) => r.last != null && r.last < DAYS[per()] && !['firstpending', 'neverordered'].includes(r.life)).length;
    return Object.assign(o, { pNew: nw, pReact: rc, pLost: lost, uoc, start: o.ord - nw - rc + lost }); };
  const conc = (rows) => { const o = rows.filter((r) => r.gmv > 0).sort((a, b) => b.gmv - a.gmv); const t = sum(o, (r) => r.gmv) || 1; return { s10: sum(o.slice(0, Math.max(1, Math.ceil(o.length * 0.1))), (r) => r.gmv) / t, top: o.slice(0, Math.max(1, Math.ceil(o.length * 0.1))) }; };
  // target for the two customer KPIs (sum of the SEs' month targets, pro-rated to the period)
  const tgt = (sc) => { const X = P.vpSes ? P.vpSes.model().filter((x) => sc.cls.some((c) => c.id === x.s.cl)) : []; const N = sc.N; const e = per() === 'month' ? Math.max(0.05, (N.V.el || 1) / Math.max(1, N.V.md || 30)) : per() === 'week' ? 7 / 30 : 1 / 30;
    return { newc: sum(X, (x) => x.newcT) * e, uoc: sum(X, (x) => x.cust.length * 0.6) }; };

  /* ================= Overview: customer base change (growth, leakage, dependence in one picture) and the base by territory ================= */
  // the customer base bridge: ordering customers at the start of the period, gained, lost, now
  // v875 (user: the floating bridge made no sense): the net change as the hero, then plain bars from zero for what added and what took away
  const flowOf = (A) => { const net = A.ord - A.start; const mx = Math.max(1, A.pNew, A.pReact, A.pLost);
    const rowF = (l, v, sign, c) => `<div class="vz-fr"><span class="vz-frl">${esc(l)}</span><span class="vz-frt"><i style="width:${Math.max(1.5, v / mx * 100).toFixed(1)}%;background:${c}"></i></span><b class="num ${sign < 0 ? 'neg' : ''}">${sign < 0 ? '−' : '+'}${n0(v)}</b></div>`;
    return `<div class="vz-fh"><b class="num ${net < 0 ? 'neg' : ''}">${net > 0 ? '+' : net < 0 ? '−' : ''}${n0(Math.abs(net))}</b><span>ordering customers · ${n0(A.start)} to ${n0(A.ord)}</span></div>
      <div class="vz-fl">${rowF('New', A.pNew, 1, '#4f78c9')}${rowF('Came back', A.pReact, 1, '#7d9de0')}${rowF('Gone quiet', A.pLost, -1, '#a9c0ee')}</div>`; };

  /* ================= Customer map (v880, 7 Dec user: "should look like an actual map, like the CM dashboard's") =================
     Built on the CM Customer coverage map pattern (DS §11): the map is full width, the detail card sits inside it on the right,
     breadcrumb top-left, hover cards in the dark map style, bubbles sized by customers and shaded by ordering share with their name
     under them, customer pins in the soft status colours. Real street tiles (P.osmBase, the CM map's OpenStreetMap tiles) cover
     Delhi NCR only; elsewhere the city view keeps the state outline base. */
  const PIN = { act: ['Ordering', '#5cb88e'], risk: ['At risk', '#e8bd52'], lap: ['Lapsed', '#e07a72'], none: ['Not ordered yet', '#a7adba'] };
  const pinOf = (l) => (ORD.includes(l) ? 'act' : l === 'atrisk' ? 'risk' : l === 'inactive' ? 'lap' : 'none');
  const hov = (t, v, tot, d) => `<b>${esc(t)}</b><span>${n0(v)} · ${pc(v / Math.max(1, tot))} of customers</span>${d ? `<small>${esc(d)}</small>` : ''}`;
  const unitsOf = (sc, lv, cl, city) => { const by = {}; sc.rows.filter((r) => (!cl || r.cl === cl) && (!city || r.city === city)).forEach((r) => { const k = lv === 'cluster' ? r.cl : lv === 'city' ? r.city : r.store; const c = sc.N.cl.find((z) => z.id === r.cl) || {};
      (by[k] = by[k] || { id: k, cl: r.cl, city: r.city, name: lv === 'cluster' ? c.name : k, cm: c.cm, rs: [], se: new Set() }).rs.push(r); if (r.seId) by[k].se.add(r.seId); });
    return Object.values(by).map((o) => Object.assign(o, agg(o.rs), { ses: o.se.size })).sort((x, y) => y.n - x.n); };
  const blueAt = (t) => { const a = [214, 225, 247], b = [22, 58, 127]; t = Math.max(0, Math.min(1, t)); return `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * t)).join(',')})`; };
  const ordShade = (us) => { const vs = us.map((u) => u.ord / Math.max(1, u.n)); const lo = Math.min(...vs), hi = Math.max(...vs); return (u) => blueAt(0.25 + 0.7 * ((u.ord / Math.max(1, u.n)) - lo) / Math.max(1e-6, hi - lo)); };
  // NCR dark stores sit at their real localities, so they line up with the street tiles (my call, approximate centres)
  const STLL = { Okhla: [28.531, 77.271], Rohini: [28.736, 77.113], Dwarka: [28.592, 77.046], Mayapuri: [28.637, 77.129], Shahdara: [28.673, 77.289], 'Noida Sector 63': [28.627, 77.38], 'Noida Sector 18': [28.57, 77.326], 'Greater Noida': [28.474, 77.504], Sahibabad: [28.684, 77.355], 'Raj Nagar': [28.684, 77.449], 'Gurgaon Sector 14': [28.471, 77.044], 'Udyog Vihar': [28.502, 77.083], 'Sohna Road': [28.418, 77.045], 'Palam Vihar': [28.508, 76.999], 'Faridabad NIT': [28.39, 77.299], Ballabgarh: [28.341, 77.326], 'Manesar IMT': [28.355, 76.938] };
  // v885: cities outside NCR with their own street tiles; once loaded, dark stores sit on real roads and customers on real streets
  const CITYT = new Set(['Hyderabad', 'Secunderabad', 'Gandhinagar', 'Rajkot', 'Warangal', 'Vadodara', 'Vijayawada']); // the cities rendered so far; more are added as they are rendered
  const CITYD = {};
  const stPos = (s, city) => { if (STLL[s]) return STLL[s]; const cd = CITYD[city]; if (cd && cd.st && cd.st[s]) return cd.st[s]; const b = LL[city] || [22.5, 79]; const j = (k, r) => ((hs(k) % 1000) / 1000 - 0.5) * r; return [b[0] + j(s + 'a', 0.16), b[1] + j(s + 'b', 0.2)]; };
  const cuPos = (r) => { const cd = CITYD[r.city]; const pp = cd && cd.pts && cd.pts[r.store]; if (pp && pp.length) { const q = pp[hs(r.id + 'pt') % pp.length]; const j = (k) => ((hs(r.id + k) % 1000) / 1000 - 0.5) * 0.00016; return [q[0] + j('a'), q[1] + j('b')]; } const b = stPos(r.store, r.city); const an = (hs(r.id + 'an') % 3600) / 3600 * 2 * Math.PI; const d = 0.002 + Math.pow((hs(r.id + 'dd') % 1000) / 1000, 0.7) * 0.03; return [b[0] + d * Math.sin(an), b[1] + d * 1.12 * Math.cos(an)]; };
  const centre = (us) => { const pts = us.map((u) => LL[u.city || u.name]).filter(Boolean); return pts.length ? [sum(pts, (p) => p[0]) / pts.length, sum(pts, (p) => p[1]) / pts.length] : null; };
  const inNCR = (city) => { const p = LL[city]; return !!p && p[0] > 28.25 && p[0] < 29.05 && p[1] > 76.8 && p[1] < 77.65; };
  const hasTiles = (city) => inNCR(city) || CITYT.has(city);
  // the dark hover card (DS §11): title, sub-line, status mini bar, counts
  const card4 = (u, sub) => { const k = { act: u.ord, risk: u.risk, lap: u.lapsed, none: u.pend }; const t = Math.max(1, u.n);
    return `<div class="vz-hc"><b>${esc(u.name)}</b><small>${esc(sub)}</small><span class="vz-hcb">${Object.keys(PIN).map((x) => `<i style="flex:${(k[x] / t).toFixed(4)};background:${PIN[x][1]}"></i>`).join('')}</span>${Object.keys(PIN).map((x) => `<span class="vz-hcr"><i style="background:${PIN[x][1]}"></i>${PIN[x][0]}<em>${n0(k[x])}</em></span>`).join('')}<span class="vz-hcr vz-hct">Customers<em>${n0(u.n)}</em></span>${u.ses != null ? `<span class="vz-hcr">SEs<em>${n0(u.ses)}</em></span>` : ''}</div>`; };
  const CMAP = { map: null, host: null, base: null, dots: null, sig: '', osm: null };
  const ensureCM = () => { if (CMAP.map || !window.L) return; const Lf = window.L;
    CMAP.host = document.createElement('div'); CMAP.host.className = 'vz-cm';
    CMAP.host.innerHTML = `<div class="vz-cmap"></div><div class="vz-cmz"><button type="button" class="btn sm icon" data-cm="in" aria-label="Zoom in">+</button><button type="button" class="btn sm icon" data-cm="out" aria-label="Zoom out">−</button></div><div class="vz-cmk"></div><span class="vz-cmsrc"></span>`;
    CMAP.map = Lf.map(CMAP.host.querySelector('.vz-cmap'), { zoomControl: false, attributionControl: false, minZoom: 4, maxZoom: 16, zoomSnap: 0.25, wheelPxPerZoomLevel: 90 }); CMAP.map.setView([22.5, 80], 5);
    CMAP.map.createPane('vzlbl').style.zIndex = 640; CMAP.map.getPane('vzlbl').style.pointerEvents = 'none';
    CMAP.map.on('zoomend', () => setTimeout(unclash, 0)); CMAP.base = Lf.layerGroup().addTo(CMAP.map); CMAP.dots = Lf.layerGroup().addTo(CMAP.map);
    CMAP.host.addEventListener('click', (e) => { const b = e.target.closest('[data-cm]'); if (!b) return; e.preventDefault(); e.stopPropagation(); if (b.dataset.cm === 'in') CMAP.map.zoomIn(); else CMAP.map.zoomOut(); });
  };
  // street tiles: loaded on first use, shown only for a Delhi NCR city or dark store
  const useOSM = (on) => { const m = CMAP.map; if (on && !CMAP.osm && P.osmBase) CMAP.osm = P.osmBase(m).catch(() => false);
    ['osm', 'plbl'].forEach((pn) => { const el = m.getPane(pn); if (el) el.style.display = on ? '' : 'none'; }); if (on && CMAP.osm) CMAP.osm.then(() => ['osm', 'plbl'].forEach((pn) => { const el = m.getPane(pn); if (el) el.style.display = (S.mcity && hasTiles(S.mcity)) ? '' : 'none'; })); };
  let fitPts = [];
  const fitCM = () => { if (fitPts.length) CMAP.map.fitBounds(fitPts, { paddingTopLeft: [64, 64], paddingBottomRight: [404, 64], maxZoom: S.mst ? 15 : S.mcity ? 13 : S.mcl ? 8 : 6 }); };
  const lbl = (pos, t, r) => window.L.marker(pos, { pane: 'vzlbl', interactive: false, keyboard: false, icon: window.L.divIcon({ className: 'vz-ml', html: `<span style="--r:${Math.round(r || 9)}px">${esc(t)}</span>`, iconSize: null }) });
  // place each bubble label below, above or beside its bubble, whichever does not collide with a label already placed
  const unclash = () => { const ms = []; CMAP.dots.eachLayer((l) => { if (l.options && l.options.pane === 'vzlbl' && l._icon) ms.push(l); }); const placed = [];
    const hit = (r) => placed.some((q) => r.left < q.right + 4 && r.right > q.left - 4 && r.top < q.bottom + 2 && r.bottom > q.top - 2);
    ms.forEach((l) => { const sp = l._icon.firstChild; let ok = null; for (const c of ['', 'up', 'rt', 'lt']) { sp.className = c; const r = sp.getBoundingClientRect(); if (!hit(r)) { ok = r; break; } } if (!ok) { sp.className = ''; ok = sp.getBoundingClientRect(); } placed.push(ok); }); };
  const drawCM = () => { const Lf = window.L; const sc = scope(); const Gx = window.PGEO && window.PGEO.india; const st2 = (P.vpGeo || {}).st2cl || {}; CMAP.base.clearLayers(); CMAP.dots.clearLayers(); fitPts = [];
    const cl = S.mcl && sc.N.cl.some((c) => c.id === S.mcl) ? S.mcl : ''; const city = cl && S.mcity && sc.rows.some((r) => r.cl === cl && r.city === S.mcity) ? S.mcity : ''; const st = city && S.mst ? S.mst : '';
    const osmOn = !!city && hasTiles(city); useOSM(osmOn);
    if (osmOn && CITYT.has(city) && P.osmCityAdd) { if (!CITYD[city]) { P.osmCityAdd(CMAP.map, city).then((d) => { CITYD[city] = d; if (S.mcity === city) drawCM(); }).catch(() => { CITYT.delete(city); if (S.mcity === city) drawCM(); }); } else P.osmCityAdd(CMAP.map, city); }
    const cls = unitsOf(sc, 'cluster'); const byId = Object.fromEntries(cls.map((u) => [u.id, u]));
    if (Gx && !osmOn) Gx.states.forEach((g) => { const id = st2[g.n]; const u = byId[id]; const ring = g.p.map((r) => r.map(([x, y]) => [y, x]));
      const mine = !!u && (!cl || id === cl); const fill = city ? (id === cl ? '#f5f3ee' : '#ecebe6') : mine ? '#d6e1f7' : '#edf0f5';
      const pg = Lf.polygon(ring.map((r) => [r]), { color: fill, weight: 0.6, fillRule: 'nonzero', fillColor: fill, fillOpacity: 1, interactive: !!u && !cl });
      if (u && !cl) { pg.bindTooltip(card4(u, `Cluster · CM ${u.cm}`), { sticky: true, className: 'vz-mtt', direction: 'right', offset: [14, 0] }); pg.on('click', () => { S.mcl = id; S.mcity = ''; S.mst = ''; P.render(); }); }
      pg.addTo(CMAP.base); if (!city && mine) ring.forEach((r) => r.forEach((pt) => fitPts.push(pt))); });
    if (Gx && Gx.lines && !osmOn) Lf.polyline(Gx.lines.map((l) => l.map(([x, y]) => [y, x])), { color: city ? '#cfccc4' : '#c9d1de', weight: city ? 1.2 : 0.8, dashArray: city ? '5 4' : null, interactive: false }).addTo(CMAP.base);
    const bubbles = (us, lv, mx) => { const sh = ordShade(us); us.forEach((u) => { const pos = lv === 'cluster' ? centre(unitsOf(sc, 'city', u.id)) : LL[u.name]; if (!pos) return;
      const m = Lf.circleMarker(pos, { radius: 9 + 17 * Math.sqrt(u.n / mx), color: '#fff', weight: 2, fillColor: sh(u), fillOpacity: 0.92 });
      m.bindTooltip(card4(u, lv === 'cluster' ? `Cluster · CM ${u.cm}` : `City · ${byId[u.cl] ? byId[u.cl].name : ''}`), { direction: 'right', offset: [14, 0], className: 'vz-mtt' });
      m.on('click', () => { if (lv === 'cluster') { S.mcl = u.id; S.mcity = ''; } else S.mcity = u.name; S.mst = ''; P.render(); }); m.addTo(CMAP.dots);
      lbl(pos, u.name, m.options.radius).addTo(CMAP.dots); if (lv === 'city') fitPts.push(pos); }); };
    let key;
    if (!cl) { bubbles(cls, 'cluster', Math.max(1, ...cls.map((u) => u.n))); key = `<span class="vz-cmkb"><i></i><i></i></span>Circle size = customers · darker = more of them ordering`; }
    else if (!city) { fitPts = []; const us = unitsOf(sc, 'city', cl); bubbles(us, 'city', Math.max(1, ...us.map((u) => u.n))); key = `<span class="vz-cmkb"><i></i><i></i></span>Circle size = customers · darker = more of them ordering`; }
    else { const rs = sc.rows.filter((r) => r.cl === cl && r.city === city && (!st || r.store === st));
      rs.forEach((r) => { const pos = cuPos(r); fitPts.push(pos); const pk = pinOf(r.life);
        Lf.circleMarker(pos, { radius: 4.5, color: '#fff', weight: 1.5, fillColor: PIN[pk][1], fillOpacity: 1 })
          .bindTooltip(`<div class="vz-hc"><b>${esc(r.name)}</b><small>${esc(r.store)} · SE ${esc(r.se || 'none')}</small><span class="vz-hcr"><i style="background:${PIN[pk][1]}"></i>${esc((LIFE[r.life] || [r.life])[0])}<em></em></span><span class="vz-hcr">Last order<em>${r.last == null ? 'None yet' : r.last === 0 ? 'Today' : r.last + ' days ago'}</em></span><span class="vz-hcr">GMV · 30 days<em>${r.gmv ? L(r.gmv) : '₹0'}</em></span></div>`, { direction: 'right', offset: [10, 0], className: 'vz-mtt' })
          .on('click', () => { P.go('#/vpmechanic/' + encodeURIComponent(r.id)); }).addTo(CMAP.dots); });
      [...new Set(rs.map((r) => r.store))].forEach((s2) => { const pos = stPos(s2, city); const mk = Lf.marker(pos, { icon: Lf.divIcon({ className: 'vz-dsm', html: `<i></i><span>${esc(s2)}</span>`, iconSize: null }), keyboard: false, interactive: !st, zIndexOffset: 500 });
        if (!st) mk.on('click', () => { S.mst = s2; P.render(); }); mk.addTo(CMAP.dots); });
      key = Object.values(PIN).map(([l, c]) => `<span class="vz-cmkd"><i style="background:${c}"></i>${esc(l)}</span>`).join('') + '<span class="vz-cmkd"><i class="sq"></i>Dark store</span>'; }
    CMAP.host.querySelector('.vz-cmk').innerHTML = key; CMAP.host.querySelector('.vz-cmsrc').textContent = osmOn ? '© OpenStreetMap contributors' : ''; fitCM(); setTimeout(unclash, 0); };
  P.after.push(() => { const slot = document.getElementById('vz-cmap-slot'); if (!slot || !window.L) return; ensureCM(); if (!CMAP.map) return; if (CMAP.host.parentNode !== slot) { slot.insertBefore(CMAP.host, slot.firstChild); CMAP.sig = ''; } CMAP.map.invalidateSize();
    const f = P.S.f || {}; const sig = [S.mcl || '', S.mcity || '', S.mst || '', [].concat(f.cluster || []).join(',')].join('|'); if (sig !== CMAP.sig) { CMAP.sig = sig; drawCM(); setTimeout(() => { CMAP.map.invalidateSize(); drawCM(); }, 120); } });
  const mapC = (sc) => { const cl = S.mcl && sc.N.cl.find((c) => c.id === S.mcl) ? S.mcl : ''; if (!cl) S.mcity = ''; const city = S.mcity && sc.rows.some((r) => r.cl === cl && r.city === S.mcity) ? S.mcity : ''; if (!city) S.mst = ''; const st = S.mst || '';
    const c = cl ? sc.N.cl.find((z) => z.id === cl) : null;
    const rs = sc.rows.filter((r) => (!cl || r.cl === cl) && (!city || r.city === city) && (!st || r.store === st)); const A = agg(rs); const I = agg(sc.rows);
    const parts = LORD.map((l) => ({ k: l, l: LIFE[l][0], v: rs.filter((r) => r.life === l).length, c: LIFE[l][2], d: LDEF[l] })); const name = st || city || (c ? c.name : 'All India');
    const q = (o) => (o.risk + o.lapsed) / Math.max(1, o.n); const pe = (o) => o.pend / Math.max(1, o.n);
    const wq = !cl ? unitsOf(sc, 'cluster').sort((x, y) => q(y) - q(x))[0] : null;
    const why = wq ? `<b>${esc(wq.name)}</b> has the largest share gone quiet, <b>${pc(q(wq))}</b> against ${pc(q(I))} across India, mostly because lapsing customers there get the fewest visits.`
      : q(A) > q(I) + 0.01 ? `<b>${pc(q(A))}</b> of its customers are at risk or lapsed against ${pc(q(I))} across India, mostly because lapsing customers get the fewest visits here.`
      : pe(A) > pe(I) + 0.01 ? `<b>${n0(A.pend)}</b> customers have not placed a first order (${pc(pe(A))} against ${pc(pe(I))} across India), mostly because sign-ups wait too long for a first visit.`
      : `<b>${pc(A.ord / Math.max(1, A.n))}</b> of its customers are ordering, at or above India's ${pc(I.ord / Math.max(1, I.n))}, because fewer customers here have gone quiet.`;
    const crumbs = [['', 'All India', 'mcl']].concat(cl ? [[cl, c.name, 'mcity']] : []).concat(city ? [[city, city, 'mst']] : []).concat(st ? [[st, st, '']] : []);
    const bc = `<nav class="vz-cmbc">${crumbs.map(([v, l, k2], i) => (i === crumbs.length - 1 ? `<b>${esc(l)}</b>` : `<button type="button" data-act="vpcust" data-k="${k2}" data-v="">${esc(l)}</button>`)).join(ic('right'))}</nav>`;
    const kidsLv = !cl ? 'cluster' : !city ? 'city' : !st ? 'store' : ''; const kids = kidsLv ? unitsOf(sc, kidsLv, cl || null, city || null) : [];
    const kAct = { cluster: 'mcl', city: 'mcity', store: 'mst' }[kidsLv]; const kHead = { cluster: 'Clusters', city: 'Cities', store: 'Dark stores' }[kidsLv];
    let list = '';
    if (kids.length) list = `<p class="vx-sh vz-cmh">${kHead}</p><div class="vz-cml">${kids.map((k2) => `<button type="button" class="vz-cmr" data-act="vpcust" data-k="${kAct}" data-v="${esc(kidsLv === 'cluster' ? k2.id : k2.name)}"><span class="vz-cmrn"><b>${esc(k2.name)}</b><small>${pc(k2.ord / Math.max(1, k2.n))} ordering</small></span><span class="num">${n0(k2.n)}</span>${ic('right')}</button>`).join('')}</div>`;
    else { // a dark store: every customer, exceptions first, with a status filter (DS §11 map pattern)
      const pf = PIN[S.mpf] ? S.mpf : ''; const RANK = { lap: 0, risk: 1, none: 2, act: 3 };
      const all = rs.slice().sort((x, y) => RANK[pinOf(x.life)] - RANK[pinOf(y.life)] || (y.gmv || 0) - (x.gmv || 0)); const shown = all.filter((r) => !pf || pinOf(r.life) === pf);
      list = `<p class="vx-sh vz-cmh">Customers</p><div class="vz-cmf">${[['', 'All', all.length]].concat(Object.keys(PIN).map((x) => [x, PIN[x][0], all.filter((r) => pinOf(r.life) === x).length])).map(([v, l, nn]) => `<button type="button" class="${pf === v ? 'on' : ''}" data-act="vpcust" data-k="mpf" data-v="${v}">${esc(l)} ${n0(nn)}</button>`).join('')}</div>
        <div class="vz-cml">${shown.map((r) => `<a class="vz-cmr vz-cmc2" style="--pd:${PIN[pinOf(r.life)][1]}" href="#/vpmechanic/${encodeURIComponent(r.id)}"><span class="vz-cmrn"><b>${esc(r.name)}</b><small>${esc((LIFE[r.life] || [r.life])[0])} · ${r.last == null ? 'no order yet' : r.last === 0 ? 'ordered today' : `last order ${r.last} days ago`}</small></span><span class="num">${r.gmv ? L(r.gmv) : '₹0'}</span></a>`).join('')}</div>`; }
    const donut = P.donut({ parts, size: 188, center: pc(A.ord / Math.max(1, A.n)), sub: 'ordering', label: 'Customers by lifecycle stage' });
    const panel = `${bc}<h4>${esc(name)}</h4><p class="vz-cmps">${c ? `CM ${esc(c.cm)} · ` : ''}${n0(A.n)} customers</p>
      <div class="vz-cmdn" data-vhp="${esc(JSON.stringify(parts.filter((pp) => pp.v > 0).map((pp) => hov(pp.l + ' customers', pp.v, A.n, pp.d))))}">${donut}</div>
      <div class="vz-cms3"><span><b class="num">${n0(A.ord)}</b>Ordering</span><span><b class="num">${n0(A.risk + A.lapsed)}</b>At risk or lapsed</span><span><b class="num">${n0(A.pend)}</b>Not ordered yet</span></div>
      <p class="vq-ai">${ic('sparkle')}<span>${why}</span></p>${list}`;
    const mv = S.mv === 'table' ? 'table' : 'map'; const sw = seg('mv', mv, [['map', 'Map view'], ['table', 'Table view']]);
    if (mv === 'table') { /* 9 Dec user: where customers are not ordering; dark stores with the lowest ordering share first */
      const us = unitsOf(sc, 'store').map((u) => Object.assign(u, { sh: u.ord / Math.max(1, u.n), not: u.n - u.ord }));
      const t = P.table({ id: 'vz-mtab', rows: us, cols: [
        { k: 'name', l: 'Dark store', v: (u) => u.name, r: (u) => `<b>${esc(u.name)}</b>` },
        { k: 'n', l: 'Customers', num: 1, v: (u) => u.n, r: (u) => n0(u.n) },
        { k: 'sh', l: 'Ordering', num: 1, tip: 'Customers who ordered in the last 30 days', v: (u) => u.sh, r: (u) => `<span class="${u.sh < 0.4 ? 'neg' : ''}">${pc(u.sh)}</span>` },
        { k: 'not', l: 'Not ordering', num: 1, v: (u) => u.not, r: (u) => n0(u.not) },
        { k: 'risk', l: 'At risk', num: 1, v: (u) => u.risk, r: (u) => n0(u.risk) }], search: (u) => u.name, ph: 'Search dark store', sort: { k: 'sh', d: 1 }, noCols: true, exportIcon: true, pageSize: 10 });
      return `<section class="vp-ps vp-ttl vs-tc vz-mtc">${t.replace('<div class="tbar">', `<div class="tbar"><span class="tt"><h3 class="vp-tth">Customer map</h3></span>${sw}`)}</section>`; }
    return card('Customer map', `<div id="vz-cmap-slot" class="vz-cmslot"><aside class="vz-cmp">${panel}</aside></div>`, sw, 'vz-cmc'); };
  // hover pop-ups for the lifecycle bar and the map donut: the segments get their text from the container's data-vhp, in order
  P.after.push(() => { document.querySelectorAll('.vz [data-vhp]').forEach((box) => { let L2 = []; try { L2 = JSON.parse(box.getAttribute('data-vhp')); } catch (e) { return; }
      const segs = box.querySelector('svg.dsc-dn') ? [...box.querySelectorAll('svg.dsc-dn > circle, svg.dsc-dn > a > circle')].slice(1) : [...box.querySelectorAll('.dsc-sb > i')];
      segs.forEach((el, i) => { if (!L2[i]) return; el.setAttribute('data-vh', L2[i]); el.removeAttribute('title'); const t = el.querySelector && el.querySelector('title'); if (t) t.remove(); }); });
    if (P._vzHov) return; P._vzHov = 1; const tip = document.createElement('div'); tip.className = 'vz-hov'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip);
    document.addEventListener('mousemove', (e) => { const t = e.target && e.target.closest ? e.target.closest('[data-vh]') : null; if (!t) { tip.style.display = 'none'; return; }
      if (tip._t !== t) { tip._t = t; tip.innerHTML = t.getAttribute('data-vh'); } tip.style.display = 'block'; const w = tip.offsetWidth, h = tip.offsetHeight; let x = e.clientX + 14, y = e.clientY + 14; if (x + w > innerWidth - 8) x = e.clientX - w - 14; if (y + h > innerHeight - 8) y = e.clientY - h - 14; tip.style.left = x + 'px'; tip.style.top = y + 'px'; }, { passive: true }); addEventListener('scroll', () => { tip.style.display = 'none'; }, { passive: true, capture: true }); });

  /* the customer's owner, phone, 90-day GMV, visits and calls (sample, seeded per customer); shared by the book and the high-value list */
  const FN = ['Rakesh', 'Suresh', 'Imran', 'Vinod', 'Manoj', 'Ajay', 'Sunil', 'Ramesh', 'Farhan', 'Deepak', 'Kiran', 'Prakash', 'Arif', 'Sanjay', 'Mahesh', 'Ravi'], LN = ['Kumar', 'Sharma', 'Khan', 'Patel', 'Reddy', 'Singh', 'Yadav', 'Nair', 'Gupta', 'Shaikh', 'Rao', 'Verma'];
  const XC = new Map(); const extOf = (r, N) => { if (XC.has(r.id)) return XC.get(r.id); const h = hs(r.id + 'x'); const el = Math.max(1, (N.V && N.V.el) || 8);
      const vis = r.noSe ? 0 : r.life === 'active' || r.life === 'new' ? 1 + (h % 6) : r.life === 'reactivated' ? 1 + (h % 3) : h % 2; const lv = vis ? 1 + (h % 9) : r.noSe ? null : 31 + (h % 60);
      const cl = r.noSe ? 0 : (h >>> 3) % 5; const lc = cl ? 1 + ((h >>> 5) % 12) : r.noSe ? null : 31 + ((h >>> 5) % 40);
      const o = { owner: `${FN[h % FN.length]} ${LN[(h >>> 4) % LN.length]}`, phone: `9${String(800000000 + (h % 199999999)).slice(0, 9)}`, g90: Math.round((r.gmv || 0) * (2.4 + (h % 9) / 10) + (r.last != null && r.last < 90 && !r.gmv ? 2000 + (h % 9000) : 0)), mtd: r.last != null && r.last <= el ? Math.round((r.gmv || 0) * Math.min(1, el / 30) * (0.7 + (h % 7) / 10)) : 0, o90: Math.round((r.orders || 0) * (2.2 + (h % 7) / 10)), vis, lv, cl, lc };
      XC.set(r.id, o); return o; };

  /* 9 Dec user: SE book sizes for the Customers per SE KPI */
  const books = (sc) => { const by = {}; sc.rows.forEach((r) => { if (r.seId && !r.noSe) by[r.seId] = (by[r.seId] || 0) + 1; }); const v = Object.values(by); const nS = Math.max(1, v.length);
    return { avg: sc.rows.length / nS, big: v.filter((x) => x > 100).length, small: v.filter((x) => x < 30).length }; };
  /* 9 Dec user: the CM page's three Customer opportunities, for the VP by cluster; the action nudges the CMs with the most */
  const opps = (sc) => { const by = sc.cls.map((c) => { const rs = sc.rows.filter((r) => r.cl === c.id); return { c, rec: rs.filter((r) => r.life === 'atrisk'), first: rs.filter((r) => r.life === 'firstpending'), pb: rs.filter((r) => r.gmv > 0 && hs(r.id + 'pb') % 100 < 16) }; });
    const tot = (k) => sum(by, (o) => o[k].length); const top = (k) => by.slice().sort((a, b) => b[k].length - a[k].length).slice(0, 2).filter((o) => o[k].length);
    const C = [
      { k: 'rec', h: 'Customer recovery', b: `<b>${n0(tot('rec'))}</b> customers are overdue for a reorder, worth ${L(sum(by, (o) => sum(o.rec, (r) => r.gmv)))} a month.`, t: 'Please plan win-back calls and visits for your customers overdue for a reorder this week.' },
      { k: 'first', h: 'First-order conversion', b: `<b>${n0(tot('first'))}</b> verified customers haven’t placed their first order.`, t: 'Please get first orders from your verified customers who have not ordered yet. Brief your SEs at stand-up.' },
      { k: 'pb', h: 'Partnr brand opportunity', b: `<b>${n0(tot('pb'))}</b> customers buy competitor brands and have low Partnr share.`, t: 'Please have your SEs pitch Partnr brand products to customers buying competitor brands this week.' }];
    const card2 = (o) => { const t = top(o.k); const who = t.map((x) => esc(x.c.name)).join(' and ');
      return `<div class="cx-oi2-c"><h3 class="cx-oi2-h">${esc(o.h)}</h3><p class="cx-oi2-b">${o.b}${who ? ` Most in ${who}.` : ''}</p>${t.length ? `<button type="button" class="linkbtn cx-oi2-a" data-act="modal" data-n="vpNudgeCm" data-cls="${t.map((x) => x.c.id).join(',')}" data-text="${esc(o.t)}">Nudge ${t.length === 1 ? 'CM' : 'CMs'} ${ic('right')}</button>` : '<span class="cx-oi2-a"></span>'}</div>`; };
    return `<section class="cx-aid cx-oi cx-oi2 vz-opp"><div class="cx-aid-h">${ic('sparkle')}<div class="t"><b class="cx-oi-t">Customer opportunities</b></div></div><div class="cx-oi2-g">${C.map(card2).join('')}</div></section>`; };
  /* 9 Dec user: high-paying customers the CMs are missing. Top 10% by sales, with no SE visit in 14 days or more, or no order in 21 days or more; one card per CM */
  const hiVal = (sc) => { const top = conc(sc.rows).top; const miss = top.filter((r) => !r.noSe && ((extOf(r, sc.N).lv || 0) >= 14 || (r.last || 0) >= 21));
    const g = sc.cls.map((c) => ({ c, xs: miss.filter((r) => r.cl === c.id).sort((a, b) => b.gmv - a.gmv) })).filter((o) => o.xs.length).sort((a, b) => sum(b.xs, (r) => r.gmv) - sum(a.xs, (r) => r.gmv));
    if (!g.length) return '';
    const cardH = (o) => { const v = sum(o.xs, (r) => r.gmv); const names = o.xs.slice(0, 2).map((r) => esc(r.name)).join(', ');
      return `<div class="cm-nt vi-dcard vz-hvc" role="button" tabindex="0" data-act="vpcustBook" data-v="hv" data-cl="${esc(o.c.id)}"><span class="vi-dct"><span class="vp-tag neg">${n0(o.xs.length)} missed</span><span class="vi-dca num">${L(v)}/mo</span></span><b>${esc(o.c.cm)} · ${esc(o.c.name)}</b><p><span>${names}${o.xs.length > 2 ? ` and ${n0(o.xs.length - 2)} more` : ''}</span></p><span class="vi-dcf" data-stop="1">${nudge(o.c.id, `${o.xs.length} of your highest-paying customers have had no visit in 2 weeks or have stopped ordering, worth ${L(v)} a month. Please get your SEs to them this week.`, 'Nudge CM')}<a class="linkbtn" href="#" data-act="vpcustBook" data-v="hv" data-cl="${esc(o.c.id)}">View customers</a></span></div>`; };
    return `<section class="vp-sec ds-att vp-dqs vi-dec vz-hv"><div class="vp-sh"><h3>High-value customers missed</h3>${g.length > 3 ? `<a class="linkbtn" href="#" data-act="vpcustBook" data-v="hv">View all</a>` : ''}</div><div class="cm-ng vi-dcg">${g.slice(0, 3).map(cardH).join('')}</div></section>`; };
  /* 9 Dec user: what happens to new customers. Customer creation and SE mapping are done outside the CM's control (SE adds, ops verify KYC, the business analyst maps);
     the VP sees where new customers are stuck. Sample counts this month, built from the book; stage names to be confirmed with the client */
  const pipe = (sc) => { const nose = sc.rows.filter((r) => r.noSe).length; const first = Math.max(0, Math.round(((P.vpM(per()) || {}).newc || {}).a || 0)); /* the New customers KPI's figure */
    const mapped = first + sc.rows.filter((r) => r.life === 'firstpending' && !r.noSe).length; const verified = mapped + nose; const sub = Math.round(verified * 1.12) + 3; const added = Math.round(sub * 1.09) + 2;
    const st = [['Added by SEs', added], ['KYC submitted', sub], ['KYC verified', verified], ['Mapped to an SE', mapped], ['First order', first]];
    const mx = Math.max(1, added);
    const rows = st.map(([l, v], i) => `<div class="vz-fr"><span class="vz-fl">${l}</span><span class="vz-fb"><i style="width:${(v / mx * 100).toFixed(1)}%"></i></span><span class="vz-fv num">${n0(v)}</span><span class="vz-fp">${i ? pc(v / Math.max(1, st[i - 1][1])) : ''}</span></div>`).join('');
    const stuck = [['KYC waiting over 3 days', sub - verified, 'the KYC check'], ['Verified, no SE yet', nose, 'SE mapping'], ['Mapped, no first order', mapped - first, 'the first order']];
    const worst = stuck.slice().sort((a, b) => b[1] - a[1])[0];
    return card('New customer pipeline', `<div class="vz-fn">${rows}</div><div class="vz-fst">${stuck.map(([l, v]) => `<div class="vz-fsc"><small>${l}</small><b class="num">${n0(v)}</b></div>`).join('')}</div>
      <p class="vq-ai">${ic('sparkle')}<span>Most new customers are held at <b>${worst[2]}</b>, so that step decides how many become ordering customers this month.</span></p>`, `<a class="linkbtn" href="#" data-act="vpcustBook" data-v="nose">View new customers</a>`, 'vz-pipe'); };
  function overview(sc) {
    const A = perAgg(sc.rows); const C = conc(sc.rows);
    const slip = C.top.filter((r) => r.life === 'atrisk' || r.life === 'inactive' || (r.last || 0) >= 21).sort((a, b) => b.gmv - a.gmv);
    const bridge = flowOf(A);
    const net = A.ord - A.start;
    const dep = `<div class="vz-dep"><p class="vx-sh">Sales from the top 10% of customers</p><div class="vz-dep2">${P.donut({ parts: [{ l: 'Top 10% of customers', v: C.s10, c: '#163a7f' }, { l: 'The other 90%', v: 1 - C.s10, c: '#c5d4f3' }], size: 112, center: pc(C.s10), label: 'Share of retail sales from the top 10% of customers' })}<div class="vz-depk"><span><i style="background:#163a7f"></i>Top 10%, ${n0(C.top.length)} customers</span><span><i style="background:#c5d4f3"></i>The other 90%</span><a href="#" data-act="vpcustBook" data-v="big" class="vz-depl">${n0(slip.length)} of them slipping${ic('right')}</a></div></div></div>`;
    const why = A.pLost > A.pNew + A.pReact ? `more customers went quiet (${n0(A.pLost)}) than were won or won back (${n0(A.pNew + A.pReact)})` : `new and returning customers (${n0(A.pNew + A.pReact)}) outnumber those gone quiet (${n0(A.pLost)})`;
    const baseC = card('Customer base change', `<div class="vz-bc"><div><p class="vx-sh">Ordering customers, net change</p>${bridge}</div>${dep}</div>
      <p class="vq-ai">${ic('sparkle')}<span>The ordering base ${net >= 0 ? 'grew' : 'shrank'} by <b>${n0(Math.abs(net))}</b> because ${why}; the top 10% bring <b>${pc(C.s10)}</b> of sales and <b>${n0(slip.length)}</b> of them have slipped.</span></p>`);
    // the same picture by territory (cities by default)
    const lv = ['cluster', 'city', 'store'].includes(S.lv) ? S.lv : 'city'; const by = {};
    sc.rows.forEach((r) => { const k = lv === 'cluster' ? r.cl : lv === 'city' ? r.cl + '|' + r.city : r.cl + '|' + r.store; const c = sc.N.cl.find((z) => z.id === r.cl) || {}; (by[k] = by[k] || { id: k, cl: r.cl, name: lv === 'cluster' ? c.name : lv === 'city' ? r.city : r.store, sub: lv === 'store' ? `${r.city} · ${c.name}` : lv === 'city' ? c.name : c.cm, rs: [] }).rs.push(r); });
    const trows = Object.values(by).map((o) => Object.assign(o, perAgg(o.rs), { s10: conc(o.rs).s10 }));
    const tcols = [
      { k: 'name', l: lv === 'cluster' ? 'Cluster' : lv === 'city' ? 'City' : 'Dark store', v: (o) => o.name, r: (o) => `<b>${esc(o.name)}</b><small>${esc(o.sub)}</small>` },
      { k: 'n', l: 'Customers', num: 1, v: (o) => o.n, r: (o) => n0(o.n) },
      { k: 'pNew', l: 'New', num: 1, v: (o) => o.pNew, r: (o) => n0(o.pNew) },
      { k: 'pReact', l: 'Came back', num: 1, v: (o) => o.pReact, r: (o) => n0(o.pReact) },
      { k: 'pLost', l: 'Gone quiet', num: 1, v: (o) => o.pLost, r: (o) => `<span class="${o.pLost > o.pNew + o.pReact ? 'neg' : ''}">${n0(o.pLost)}</span>` },
      { k: 'net', l: 'Net change', num: 1, v: (o) => o.ord - o.start, r: (o) => { const d = o.ord - o.start; return `<span class="${d < 0 ? 'neg' : ''}">${d > 0 ? '+' : d < 0 ? '−' : ''}${n0(Math.abs(d))}</span>`; } },
      { k: 'risk', l: 'At risk', num: 1, v: (o) => o.risk, r: (o) => n0(o.risk) },
    ];
    const lifeT = tcard('Customer base by territory', P.table({ id: 'vz-life', rows: trows, cols: tcols, tools: seg('lv', lv, [['cluster', 'Clusters'], ['city', 'Cities'], ['store', 'Dark stores']]), search: (o) => `${o.name} ${o.sub}`, ph: 'Search', sort: { k: 'net', d: 1 }, rowAct: lv === 'cluster' ? { act: 'vpcustCl', args: (o) => ({ v: o.cl }) } : null, noCols: true, exportIcon: true, pageSize: 10 }));
    return `${opps(sc)}${hiVal(sc)}${pipe(sc)}${mapC(sc)}${baseC}${lifeT}`;
  }

  /* ================= Customer book: three tabs (All customers · Reassignments required · New customers without an SE) ================= */
  function book(sc) {
    const DXS = deact(sc.N); const rr = RR(); const wait = rr.filter((x) => x.st === 'Waiting');
    const view = ['all', 'reassign', 'nose'].includes(S.view) ? S.view : 'all'; const life = S.life || ''; const kam = S.kam || ''; const big = S.big === 1;
    // 7 Dec user: no tabs inside the Customer book tab; the three views are one quick-filter switch in the table toolbar
    const sw = `<div class="pseg" role="tablist">${[['all', 'All'], ['reassign', 'Reassignment'], ['nose', 'New customers']].map(([v, l]) => `<button type="button" role="tab" aria-selected="${view === v}" class="${view === v ? 'on' : ''}" data-act="vpcustBook" data-v="${v}" title="${v === 'reassign' ? 'Customers of deactivated SEs' : v === 'nose' ? 'New customers without an SE' : 'Every customer in the book'}">${l}</button>`).join('')}</div>`;
    const big10 = big ? new Set(conc(sc.rows).top.map((r) => r.id)) : null; const hv = S.hv === 1 ? new Set(conc(sc.rows).top.filter((r) => !r.noSe && ((extOf(r, sc.N).lv || 0) >= 14 || (r.last || 0) >= 21)).map((r) => r.id)) : null;
    const rows = sc.all.filter((r) => (view === 'all' || (view === 'nose' && r.noSe) || (view === 'reassign' && DXS.has(r.id))) && (!life || r.life === life || (life === 'quiet' && (r.life === 'atrisk' || r.life === 'inactive'))) && (!kam || (kam === 'kam' ? r.kam : !r.kam)) && (!big10 || big10.has(r.id)) && (!hv || hv.has(r.id)));
    const seCell = (r) => (r.noSe ? '<span class="neg">No SE</span>' : DXS.has(r.id) ? '<span class="neg">SE deactivated</span>' : esc(r.se));
    const act = (r) => (r.noSe ? `<button type="button" class="btn xs" data-act="modal" data-n="vpReCu" data-id="${esc(r.id)}">Assign SE</button>` : DXS.has(r.id) ? nudge(r.cl, `${r.name} (${r.store}) belongs to a deactivated SE. Please reassign them this week.`, 'Ask CM', 'xs') : '');
    /* 8 Dec user: the client prototype's customer-book columns, in our style: owner and phone, dark store, 90-day GMV and orders, month to date, last visit and visits in 30 days, and (asked) last call and calls in 30 days. Sample values, seeded per customer. */
    const ext = (r) => extOf(r, sc.N);
    const ago = (d, none) => (d == null ? `<span class="vp-mu">${none}</span>` : d === 0 ? 'Today' : `${d} days ago`);
    const cols = [
      { k: 'name', l: 'Customer', v: (r) => r.name, r: (r) => `<span class="vz-cu">${P.av(ext(r).owner, null, 'sm')}<b>${esc(r.name)}</b></span>` }, /* 9 Dec user: photo and name; one item per cell */
      { k: 'store', l: 'Dark store', v: (r) => r.store, r: (r) => esc(r.store) },
      { k: 'se', l: 'SE', v: (r) => (r.noSe ? '' : r.se), r: seCell },
      { k: 'life', l: 'Lifecycle', v: (r) => LORD.indexOf(r.life), r: (r) => lifePill(r.life) },
      { k: 'gmv', l: 'GMV · 90 days', num: 1, v: (r) => ext(r).g90, r: (r) => (ext(r).g90 ? L(ext(r).g90) : '<span class="vp-mu">₹0</span>') },
      { k: 'mtd', l: 'This month', num: 1, tip: 'GMV this month to date', v: (r) => ext(r).mtd, r: (r) => (ext(r).mtd ? L(ext(r).mtd) : '<span class="vp-mu">₹0</span>') }, /* the last order sits under this month's GMV */
      { k: 'lv', l: 'Last visit', num: 1, tip: 'Last SE visit; under it, SE visits and calls to this customer in the last 30 days', v: (r) => (ext(r).lv == null ? 999 : ext(r).lv), r: (r) => ago(ext(r).lv, 'Never') }, /* 8 Dec UX fix (#20): the period is stated */
      { k: 'nx', l: 'Next step', v: (r) => nextOf(r).due, r: (r) => { const n = nextOf(r); return `${esc(n.what)}<small class="${n.due < 0 ? 'neg' : ''}">${n.due < 0 ? `${-n.due} days overdue` : n.due === 0 ? 'Due today' : `In ${n.due} days`}</small>`; } },
    ].concat([{ k: 'a', l: '', nosort: 1, r: (r) => `<span class="vp-ra vz-ra" data-stop="1">${view !== 'all' ? act(r) : ''}<button type="button" class="btn xs ghost ic" data-act="vzCall" data-n="${esc(r.name)}" data-o="${esc(ext(r).owner)}" title="Call ${esc(ext(r).owner)}" aria-label="Call ${esc(r.name)}">${ic('phone', 14)}</button><button type="button" class="btn xs ghost ic" data-act="vzWa" data-n="${esc(r.name)}" data-o="${esc(ext(r).owner)}" title="WhatsApp ${esc(ext(r).owner)}" aria-label="WhatsApp ${esc(r.name)}">${ic('message', 14)}</button></span>` }]); /* 9 Dec user: the VP can call or WhatsApp a customer; each one is logged on the customer's history for the CM */
    const tools = `${sw}${P.ddF('vz-life', 'Lifecycle', [['', 'All'], ['quiet', 'At risk or lapsed']].concat(LORD.map((l) => [l, LIFE[l][0]])), life, 'vzLife', { on: !!life })}${P.ddF('vz-kam', 'Type', [['', 'All'], ['kam', 'Key accounts'], ['retail', 'Retail']], kam, 'vzKam', { on: !!kam })}${big ? `<button type="button" class="btn sm" data-act="vpcust" data-k="big" data-v="0">Top 10% only ${ic('x')}</button>` : ''}${hv ? `<button type="button" class="btn sm" data-act="vpcust" data-k="hv" data-v="0">High-value missed ${ic('x')}</button>` : ''}`;
    const ttl = 'All customers';
    const TONE = { high: 'crit', med: 'warn', ok: 'pos', info: 'info' }; const backlog = view === 'reassign' && P.vp18 && P.vp18.backTable ? P.vp18.backTable(sc.N).replace(/<span class="tmx-pri (\w+)">([^<]*)<\/span>/g, (m, t, l) => P.badge(l, TONE[t] || '', true)) : '';
    const reqs = wait.length ? /* CM reassignment requests sit above the table on every view, so the switch never moves */ card('Needs your attention', `<div class="list vt-na">${wait.map((x) => `<div class="li"><div class="lm"><div class="lt"><b>${esc(x.what)}</b></div><div class="ls">${esc(x.from)} → ${esc(x.to)} · asked by ${esc(x.by)} · ${esc(x.why)}</div></div><button type="button" class="btn sm" data-act="vpRrDo" data-id="${esc(x.id)}" data-v="no">Reject</button><button type="button" class="btn sm" data-act="vpRrDo" data-id="${esc(x.id)}" data-v="ok">Approve</button></div>`).join('')}</div>`, `<button type="button" class="btn sm" data-act="drawer" data-n="vpReHist">History</button>`, 'vs-att') : '';
    return `${reqs}${tcard(ttl, P.table({ id: 'vz-book-' + view, rows, cols, tools, search: (r) => `${r.name} ${r.city} ${r.store} ${r.se || ''}`, ph: 'Search', sort: { k: 'gmv', d: -1 }, rowGo: (r) => `#/vpmechanic/${encodeURIComponent(r.id)}`, noCols: true, exportIcon: true, pageSize: 25 }))}${backlog}`;
  }
  P.A.vzCall = (d) => { P.toast(`Calling ${d.o} at ${d.n} through the masked line. The call is logged for the CM`, { icon: 'phone' }); return false; };
  P.A.vzWa = (d) => { P.toast(`WhatsApp opened for ${d.o} at ${d.n}. The message is logged for the CM`, { icon: 'check' }); return false; };
  P.C.vzLife = (v) => { S.life = v; }; P.C.vzKam = (v) => { S.kam = v; };
  P.A.vpcustBook = (d) => { if (d.v === 'hv') { S.hv = 1; S.big = 0; S.view = 'all'; S.life = ''; if (d.cl) { const f = P.S.f; f.cluster = [d.cl]; f.city = []; f.store = []; } } else if (d.v === 'big') { S.big = 1; S.hv = 0; S.view = 'all'; S.life = ''; } else if (d.v === 'quiet') { S.view = 'all'; S.life = 'quiet'; S.big = 0; if (d.cl) { const f = P.S.f; f.cluster = [d.cl]; f.city = []; f.store = []; } } else S.view = d.v; P.go('#/vpcustomers?tab=book'); return false; };
  P.drawers.vpReHist = () => { const mv = ((P.S.vp10 || {}).moves || []); const rr = RR().filter((x) => x.st !== 'Waiting');
    const items = mv.map((x) => ({ t: x.at, h: `${x.name}: ${x.from} → ${x.to}` })).concat(rr.map((x) => ({ t: x.st, h: `${x.what}: ${x.from} → ${x.to}` })));
    return { title: 'Reassignment history', sub: 'Moves made from this dashboard and CM requests you decided', body: items.length ? `<div class="list vt-na">${items.map((i) => `<div class="li"><div class="lm"><div class="lt"><b>${esc(i.h)}</b></div><div class="ls">${esc(i.t)}</div></div></div>`).join('')}</div>` : '<p class="vp-mu">No reassignments yet.</p>', foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="drawer">Close</button>` }; };

  /* ================= the route ================= */
  const rt = P.routes.vpcustomers; rt.filters = ['cluster']; rt.actions = () => '';
  const OLD = { lifecycle: 'overview', acquisition: 'overview', retention: 'overview', concentration: 'overview', nose: 'book', reassign: 'book' };
  rt.render = function (R) {
    const q = (R && R.q) || {}; if (q.tab === 'nose') S.view = 'nose'; if (q.tab === 'reassign') S.view = 'reassign'; if (q.view) S.view = q.view;
    let tab = OLD[q.tab] || q.tab; if (!['overview', 'book'].includes(tab)) tab = 'overview'; const sc = scope(); const A = perAgg(sc.rows); const T = tgt(sc);
    if (!(P.S.vp13 || {}).rr && P.routes.reassign) { try { P.routes.reassign.render({ q: {}, name: 'vpcustomers' }); } catch (e) { /* ignore */ } } // the CM requests list is created on first use
    const cls = sc.cls.map((c) => Object.assign({ c }, perAgg(sc.rows.filter((r) => r.cl === c.id)))); const w = cls.slice().sort((a, b) => (b.risk + b.lapsed) / Math.max(1, b.n) - (a.risk + a.lapsed) / Math.max(1, a.n))[0];
    const wN = cls.slice().sort((a, b) => a.pNew / Math.max(1, a.n) - b.pNew / Math.max(1, b.n))[0];
    const BK = books(sc); const VM = P.vpM(per()); const f1 = (a, b) => [`${a}<span class="vz-kd">·</span><span class="ov-kchg">${b}</span>`]; // one footer line, two facts joined by a dot (7 Dec user)
    const k = `<section class="vp-pulse ov"><div class="vp-k6 vz-k6">${[
      kp({ l: 'Total customers', icon: 'contact', v: n0(A.n), cmp: P.kCmp(A.n, P.kPrev('vc-tot', A.n, { per: per(), int: 1, sp: 0.02 }), per(), { abs: 1 }), foot: f1(kw('Ordered in 30 days', 'mu'), pc(A.ord / Math.max(1, A.n))), ai: `The book holds <b>${n0(A.n)}</b> customers; <b>${n0(A.ord)}</b> ordered in the last 30 days (active, new or came back) and <b>${n0(A.pend)}</b> signed up but have not placed a first order.` }),
      /* 8 Dec (N4, N5): new and unique customers are the shared target tiles (mod-vpmetrics.js), the same figures as the Command Centre, Analytics and the CM scorecard */
      P.vpKpi('newc', { M: VM, l: 'New customers', card: { ai: `<b>${n0(VM.newc.a)}</b> customers placed a first order ${PERL[per()]}, against <b>${n0(VM.newc.exp)}</b> expected by today. ${wN ? `<b>${esc(wN.c.name)}</b> adds the fewest for its size, mostly because ${n0(wN.pend)} sign-ups are still waiting for a first visit.` : ''}` } }),
      P.vpKpi('uniq', { M: VM, l: 'Unique customers', card: { ai: `<b>${n0(VM.uniq.a)}</b> different customers ordered ${PERL[per()]}, against <b>${n0(VM.uniq.exp)}</b> expected by today. Each customer counts once however many orders they place.` } }),
      /* 9 Dec user: Reactivated (ordered again after 30+ days without an order) and Customers per SE join the row; six KPIs */
      kp({ l: 'Reactivated', icon: 'refresh', v: n0(A.pReact), cmp: P.kCmp(A.pReact, P.kPrev('vc-react', A.pReact, { per: per(), int: 1, sp: 0.12 }), per(), { abs: 1 }), foot: f1(kw('Came back', 'mu'), PERL[per()]), ai: `<b>${n0(A.pReact)}</b> customers ordered again ${PERL[per()]} after 30 days or more without an order. ${n0(A.risk + A.lapsed)} more are at risk or lapsed and could come back.`, href: '#/vpcustomers?tab=book' }),
      kp({ l: 'At risk', icon: 'alert', v: n0(VM.risk.n), cmp: P.kCmp(VM.risk.n, P.kPrev('vc-risk', VM.risk.n, { per: per(), int: 1, sp: 0.12 }), per(), { abs: 1, inv: 1 }), foot: f1(kw('Worth a month', 'crit'), L(VM.risk.val)), ai: `<b>${n0(VM.risk.n)}</b> customers have gone 15 to 59 days without an order; together they bring about <b>${L(VM.risk.val)}</b> a month. ${w ? `<b>${esc(w.c.name)}</b> has the highest share gone quiet, mostly because its SEs visit lapsing customers least.` : ''}`, href: '#/vpcustomers?tab=book' }),
      kp({ l: 'Customers per SE', icon: 'users', v: n0(BK.avg), cmp: P.kCmp(BK.avg, P.kPrev('vc-cps', BK.avg, { per: 'month', int: 1, sp: 0.03 }), 'month', { abs: 1 }), foot: f1(kw('Over 100', BK.big ? 'warn' : 'mu'), `${n0(BK.big)} SEs`), ai: `SEs hold <b>${n0(BK.avg)}</b> customers each on average. <b>${n0(BK.big)}</b> hold more than 100 and <b>${n0(BK.small)}</b> fewer than 30, so their books may need rebalancing.`, href: '#/vpteam?tab=ses' }),
].join('')}</div></section>`;
    const parts = LORD.map((l) => ({ l: LIFE[l][0], v: sc.rows.filter((r) => r.life === l).length, c: LIFE[l][2], d: LDEF[l] }));
    const lifeC = `<section class="cc5 vs-c vz-lc" data-vhp="${esc(JSON.stringify(parts.filter((p) => p.v > 0).map((p) => hov(p.l + ' customers', p.v, sc.rows.length, p.d))))}"><div class="c5-h"><div class="c5-ht"><h3>Customer lifecycle</h3></div></div>${P.shareBar({ parts, label: 'Customers by lifecycle stage' })}${P.chartKey(parts.map((p) => ({ l: p.l, c: p.c })))/* 7 Dec audit: legends carry no numbers; hover gives the count */}</section>`; // C2 share bar as the design system draws it: 8px, blue ramp, key under it, left-aligned
    const ai = w ? strip(`<b>${esc(w.c.name)}</b>'s book is leaking fastest: <b>${pc((w.risk + w.lapsed) / Math.max(1, w.n))}</b> gone quiet, mostly because its SEs visit lapsing customers least.`, nudge(w.c.id, `${w.risk + w.lapsed} of your customers have gone quiet. Please plan win-back visits this week.`, `Nudge ${first(w.c.cm)}`) + `<a class="btn sm" href="#" data-act="vpcustBook" data-v="quiet" data-cl="${esc(w.c.id)}">View at-risk customers</a>`) : '';
    const tabs = P.tabs([{ id: 'overview', l: 'Overview' }, { id: 'book', l: 'Customer book' }], tab, (id) => '#/vpcustomers' + (id === 'overview' ? '' : '?tab=' + id))
      .replace(/<\/nav>$/, `<div class="vs-gctl">${seg('per', per(), [['today', 'Today'], ['week', 'Week'], ['month', 'Month']])}</div></nav>`);
    return `<div class="vp vz">${k}${lifeC}<!--vz-sig-->${ai}${tabs}${tab === 'book' ? book(sc) : overview(sc)}</div>`;
  };

  /* ================= customer detail page (read-only) ================= */
  const mr = P.routes.vpmechanic;
  if (mr) {
    mr.crumbs = (R) => { const r = P.vpBook().find((x) => x.id === R.arg); return r ? [['Customers', '#/vpcustomers?tab=book'], [r.name]] : [['Customers', '#/vpcustomers?tab=book']]; };
    mr.title = (R) => { const r = P.vpBook().find((x) => x.id === R.arg); return r ? esc(r.name) : 'Customer'; };
    mr.actions = () => '';
    // 7 Dec user: "Build the CM, SE, customer detail pages, taking reference from the CM dashboard": the CM's customer page (#/mechanic) layout, read-only; the VP's action is Nudge CM
    const CATN = { lub: 'Lubricants', elec: 'Electricals', brk: 'Brake parts', brake: 'Brake parts', trn: 'Transmission', trans: 'Transmission', eng: 'Engine parts', filt: 'Filters', fil: 'Filters', cab: 'Cables & accessories', body: 'Body parts', bat: 'Batteries', tyre: 'Tyres' };
    const catOf = (k) => CATN[k.cat] || k.sub || 'Other';
    const GRADE = { active: ['A', 'Healthy'], reactivated: ['B', 'Recovering'], new: ['B', 'Getting started'], firstpending: ['C', 'No first order'], neverordered: ['D', 'Never ordered'], atrisk: ['C', 'Needs attention'], inactive: ['D', 'Gone quiet'] };
    // the customer's last 45 days, one basket shared by the KPIs, the contribution bars and the SKU table (prototype sample from the book row)
    const basket = (r) => { const sk = (D.skus || []).slice(); if (!sk.length || !r.gmv) return []; const n = 3 + (hs(r.id + 'n') % 4); const pick = [];
      for (let i = 0; pick.length < n && i < 40; i++) { const k = sk[hs(r.id + 'k' + i) % sk.length]; if (!pick.includes(k)) pick.push(k); }
      const tot = r.gmv * 1.5; const w = pick.map((k, i) => 2 + (hs(r.id + 'w' + i) % 9)); const wt = w.reduce((a2, x) => a2 + x, 0);
      return pick.map((k, i) => { const v = Math.round(tot * w[i] / wt); return { k, v, u: Math.max(1, Math.round(v / Math.max(50, k.price || 300))), o: Math.max(1, Math.min(r.orders || 1, 1 + (hs(r.id + 'o' + i) % 3))), ago: (r.last || 0) + (hs(r.id + 'a' + i) % 30) }; }).sort((x, y) => y.v - x.v); };
    const cdBar = (l, v, tot, pn) => { const f = v / Math.max(1, tot) * 100; return `<div class="cd-bar ${pn ? 'pn' : ''}"><span class="cd-bar-l" title="${esc(l)}">${esc(l)}</span><span class="cd-bar-t"><i style="width:${f.toFixed(1)}%"></i><em class="ds-num" style="left:calc(${f.toFixed(1)}% + 8px)">${pc(f / 100)}</em></span><span class="cd-bar-v ds-num">${L(v)}</span></div>`; };
    mr.render = function (R) {
      const r = P.vpBook().find((x) => x.id === R.arg); if (!r) return `<div class="vp">${P.empty ? P.empty('Customer not found', 'Open a customer from the Customer book.', 'info') : ''}</div>`;
      const N = P.vpNat(); const c = N.cl.find((z) => z.id === r.cl) || {}; const dx = deact(N).has(r.id); const nx = nextOf(r); const h = hs(r.id);
      const tab = (R.q || {}).tab === 'history' ? 'history' : 'overview'; const B = basket(r); const tot = B.reduce((a2, x) => a2 + x.v, 0); const pT = B.filter((x) => x.k.partnr).reduce((a2, x) => a2 + x.v, 0);
      const nTxt = `${r.name} (${r.store}): ${nx.what.toLowerCase()} is ${nx.due < 0 ? `${-nx.due} days overdue` : 'due'}. Please follow up.`;
      const head = `<section class="card cd-h sp-card">${P.av(r.name, null, 'lg').replace('class="av', 'class="av cd-avp')}
      <div class="cd-hm"><div class="cd-ht"><h2 data-name>${esc(r.name)}</h2>${lifePill(r.life)}${r.kam ? P.badge('Key account', 'info', true) : ''}${r.noSe ? P.badge('No SE', 'crit', true) : dx ? P.badge('SE deactivated', 'crit', true) : ''}</div>
        <div class="cd-meta"><span>${esc(r.id)}</span><span>${ic('users')} SE ${r.seId ? `<a href="#/vpse/${encodeURIComponent(r.seId)}">${esc(r.se)}</a>` : 'none'}</span><span>${ic('pin')} ${esc(r.store)} · ${esc(r.city)}</span><span>CM <a href="#/vpcm/${esc(r.cl)}">${esc(c.cm || '')}</a></span></div></div>
      <div class="cd-ha">${r.noSe ? `<button type="button" class="btn" data-act="modal" data-n="vpReCu" data-id="${esc(r.id)}">Assign SE</button>` : ''}${nudge(r.cl, nTxt, 'Nudge CM', 'primary')}</div></section>`;
      const tabs = P.tabs([{ id: 'overview', l: 'Overview' }, { id: 'history', l: 'History & activity', c: r.seId ? 5 : '' }], tab, (id) => `#/vpmechanic/${encodeURIComponent(r.id)}` + (id === 'overview' ? '' : '?tab=' + id));
      const gap = r.orders > 1 ? Math.max(3, Math.round(30 / r.orders)) : null;
      const kc = (l, icon, v, foot, tip) => `<div class="cc5 c5-kpi cx-k6 cx-kstatic sp-card" ${tip ? `title="${esc(tip)}"` : ''}><div class="c5-kh"><span>${l}</span><span class="c5-ic">${ic(icon, 15)}</span></div><div class="c5-hero"><b class="num ds-num">${v}</b></div><div class="cx-k6-f"><span class="cx-k6-pc"></span><span class="cx-k6-l">${foot}</span></div></div>`;
      const k = `<div class="cx-kpis cx-kpis4 cx-k6s cd-k">${kc('GMV · last 45 days', 'rupee', L(tot), `${n0(Math.round((r.orders || 0) * 1.5))} orders · last order ${r.last == null ? 'none yet' : r.last === 0 ? 'today' : `${r.last} days ago`}`)}${kc('Avg order value', 'cart', r.aov ? L(r.aov) : 'None', r.aov ? (r.aov > 3000 ? 'Large orders' : 'Typical for a workshop') : 'No orders in 45 days')}${kc('Purchase frequency', 'clock', gap ? `~${gap} days` : 'None', gap ? 'Typical gap between orders' : 'Not enough orders yet')}${kc('Partnr share', 'shield', tot ? pc(pT / tot) : '0%', tot ? `${L(pT)} of ${L(tot)}` : 'No spend yet')}</div>`;
      // AI customer intelligence: one finding, what to do and why (§ content rules: concise, says why)
      const quiet = r.last != null && r.last > 21; const lowP = tot && pT / tot < 0.15;
      const ai1 = r.noSe ? ['Assign an SE.', `No SE covers ${r.name}, so nobody has visited since it was mapped; ${c.cm || 'the CM'} cannot reassign it unless its SE was deactivated.`]
        : quiet ? ['Win this customer back.', `No order in ${r.last} days against a usual gap of ${gap || 14}; ${first(r.se)}'s last visit did not lead to an order.`]
        : r.last == null ? ['Get the first order.', `Mapped but never ordered; a sample of Partnr Synthetic 20W40 is the usual first order for shops like this.`]
        : lowP ? ['Grow the Partnr share.', `Partnr is only ${pc(pT / Math.max(1, tot))} of their spend; they buy engine oil from other brands that Partnr matches.`]
        : ['Keep the reorder rhythm.', `Orders every ~${gap || 14} days and Partnr is ${pc(pT / Math.max(1, tot))} of spend; the next reorder is due ${nx.due <= 0 ? 'now' : `in ${nx.due} days`}.`];
      const ai = `<section class="cx-aid cd-ai ds-ai-card"><div class="cx-aid-h">${ic('sparkle', 16)}<div class="t"><b>AI customer intelligence</b></div></div><p class="cd-ai-one"><b>${esc(ai1[0])}</b> ${esc(ai1[1])}</p></section>`;
      // purchase trend: GMV by week, last 6 weeks + this week
      const wks = Array.from({ length: 7 }, (_, i) => { const ago = 6 - i; const on = r.last != null && ago * 7 >= r.last - 3; return { l: ago === 0 ? 'This wk' : ago === 1 ? 'Last wk' : ago === 6 ? '6 wk ago' : `${ago} wk`, v: on && hs(r.id + 'tw' + i) % 3 ? (r.gmv || 0) / 4 * (0.6 + (hs(r.id + 'w' + i) % 80) / 100) : 0 }; });
      const tr = `<section class="card cd-tr sp-card"><div class="ch"><div><h2>Purchase trend</h2><div class="sub">GMV by week · last 45 days</div></div></div><div class="vs-ch vs-chc">${P.vbars({ h: 220, fmt: (v) => P.inr(v, { k: 1 }), label: 'GMV by week', vl: 'GMV', items: wks.map((d) => ({ l: d.l, v: d.v, c: '#9db7ec' })) })}</div>${quiet ? `<span class="badge crit vz-q">No orders in the last ${Math.floor(r.last / 7)} weeks</span>` : ''}</section>`;
      const byC = {}; const byB = {}; B.forEach((x) => { byC[catOf(x.k)] = (byC[catOf(x.k)] || 0) + x.v; byB[x.k.brand || 'Other'] = (byB[x.k.brand || 'Other'] || 0) + x.v; });
      const ord = (o) => Object.keys(o).map((l) => [l, o[l]]).sort((p1, p2) => p2[1] - p1[1]).slice(0, 5);
      const mx = `<section class="card cd-mx sp-card"><div class="ch"><div><h2>Category &amp; brand contribution</h2><div class="sub">Last 45 days · ${L(tot)} across ${n0(Math.round((r.orders || 0) * 1.5))} orders</div></div></div>${tot ? `<div class="cd-pi-h">Categories</div>${ord(byC).map(([l, v]) => cdBar(l, v, tot)).join('')}<div class="cd-pi-h mt16">Brands</div>${ord(byB).map(([l, v]) => cdBar(l, v, tot, l === 'Partnr')).join('')}` : '<p class="vp-mu">No purchases in the last 45 days.</p>'}</section>`;
      // SE coverage & follow-up
      const g = GRADE[r.life] || ['C', 'Needs attention']; const lastI = r.seId ? `${Math.min(r.last == null ? 9 : r.last, 2 + (h % 6))} days ago` : 'None'; const lastT = (h % 3) ? 'Visit' : 'Call';
      const cov = `<section class="card cd-cov sp-card"><div class="ch"><div><h2>SE coverage &amp; follow-up</h2></div></div><div class="cd-cv"><div class="cd-gr g-${g[0]} sp-tile"><span class="cd-gr-r"><b>${g[0]}</b></span><div><div class="cd-gr-l">${esc(g[1])}</div></div></div><div class="cd-cts">
        <div class="cd-ct sp-tile"><span class="l">Assigned SE</span><b>${r.seId ? `<a href="#/vpse/${encodeURIComponent(r.seId)}">${esc(r.se)}</a>` : 'None'}</b><span class="s">${r.seId ? `${esc(r.seId)} · ${esc(r.store)}` : 'Needs an SE'}</span></div>
        <div class="cd-ct sp-tile"><span class="l">Last interaction</span><b>${esc(lastI)}</b><span class="s">${r.seId ? `${lastT} · ${quiet ? 'no order' : 'ordered'}` : 'Never visited'}</span></div>
        <div class="cd-ct sp-tile"><span class="l">Last completed visit</span><b>${r.seId ? `${Math.max(1, Math.min(r.last == null ? 12 : r.last + 2, 4 + (h % 9)))} days ago` : 'None'}</b><span class="s">${r.seId ? '14-day cycle' : 'No visits yet'}</span></div>
        <div class="cd-ct sp-tile"><span class="l">Next step</span><b>${esc(nx.what)}</b><span class="s">${nx.due < 0 ? `${-nx.due} days overdue` : nx.due === 0 ? 'Due today' : `In ${nx.due} days`}</span></div>
        <div class="cd-ct ${nx.due < 0 ? 'warn' : ''} sp-tile"><span class="l">Open follow-ups</span><b class="ds-num">${nx.due < 0 ? 1 : 0}</b><span class="s">${nx.due < 0 ? '1 overdue' : 'None overdue'}</span></div></div></div></section>`;
      // customer profile
      const reg = 30 + (h % 400); const contact = ['Ramesh', 'Suresh', 'Imran', 'Harpreet', 'Vijay', 'Anil', 'Sunil', 'Farhan'][h % 8] + ' ' + ['Kumar', 'Singh', 'Khan', 'Sharma', 'Patel', 'Reddy'][(h >> 3) % 6];
      const kyc = h % 9 ? ['Verified', 'pos'] : ['Pending', 'warn'];
      const prof = `<section class="card cd-prof sp-card"><div class="ch"><div><h2>Customer profile</h2><div class="sub">Shop, verification and ownership records</div></div></div><div class="cd-pf-g">
        <div class="cd-pf"><div class="cd-pf-h"><span class="cd-pf-i">${ic('store', 15)}</span><h3>Shop &amp; contact</h3></div><dl class="kv"><dt>Contact</dt><dd>${esc(contact)}</dd><dt>Phone</dt><dd><span class="cd-ph">••••• •••${String(10 + (h % 90))}</span></dd><dt>Location</dt><dd>${esc(r.store)} · ${esc(r.city)}</dd><dt>Dark store</dt><dd>${esc(r.store)}</dd><dt>Registered</dt><dd>${reg} days ago</dd><dt>Shop</dt><dd>${['Mostly bikes', 'Bikes and scooters', 'Multi-brand workshop', 'Spares counter'][h % 4]}</dd></dl></div>
        <div class="cd-pf"><div class="cd-pf-h"><span class="cd-pf-i">${ic('shield', 15)}</span><h3>KYC &amp; verification</h3></div><dl class="kv"><dt>Status</dt><dd>${P.badge(kyc[0], kyc[1], true)}</dd><dt>Documents</dt><dd>${kyc[0] === 'Verified' ? 'On file' : 'GST certificate missing'}</dd><dt>Pending</dt><dd>${kyc[0] === 'Verified' ? 'None' : '1 document'}</dd></dl></div>
        <div class="cd-pf"><div class="cd-pf-h"><span class="cd-pf-i">${ic('users', 15)}</span><h3>SE ownership</h3></div><dl class="kv"><dt>Current SE</dt><dd>${r.seId ? `<a href="#/vpse/${encodeURIComponent(r.seId)}">${esc(r.se)}</a>` : 'None'}</dd><dt>Status</dt><dd>${r.noSe ? P.badge('Unassigned', 'crit', true) : dx ? P.badge('SE deactivated', 'crit', true) : P.badge('Assigned', 'pos', true)}</dd><dt>Team</dt><dd>${esc(r.store)} · reports to ${esc(c.cm || 'the CM')}</dd></dl></div></div></section>`;
      const skus = `<section class="card cx-skuc sp-card"><div class="ch"><div><h3>Top SKUs bought</h3></div><span class="sp"></span></div>${B.length ? `<div class="tscroll"><table class="t cx-sku sp-tbl"><thead><tr><th>SKU</th><th class="r">Units</th><th class="r">Value</th><th>Share of spend</th><th class="r">Orders</th><th>Last bought</th></tr></thead><tbody>${B.map((x) => `<tr><td><div class="cx-skun"><b>${esc(x.k.name)}</b></div><small class="muted">${esc(x.k.sub || catOf(x.k))}</small></td><td class="r num ds-num">${n0(x.u)}</td><td class="r num ds-num">${L(x.v)}</td><td><div class="cx-skus"><span class="sbar"><span class="sbar-t"><i class="f" style="width:${(x.v / tot * 100).toFixed(1)}%"></i></span></span><span class="num ds-num">${pc(x.v / tot)}</span></div></td><td class="r num ds-num">${n0(x.o)}</td><td>${x.ago === 0 ? 'Today' : `${x.ago} days ago`}</td></tr>`).join('')}</tbody></table></div>` : '<p class="vp-mu">No purchases in the last 45 days.</p>'}</section>`;
      let body;
      if (tab === 'history') {
        const ix = r.seId ? Array.from({ length: 5 }, (_, i) => ({ when: i === 0 ? `${Math.min(r.last || 3, 3)} days ago` : `${(i + 1) * 6 + (h % 4)} days ago`, type: (h + i) % 3 ? 'Visit' : 'Call', out: r.life === 'atrisk' || r.life === 'inactive' ? (i ? 'No order, has stock' : 'Not met, shop closed') : i % 2 ? 'Ordered' : 'Will order next week' })) : [];
        body = row(card('Visits and calls', ix.length ? `<div class="list vt-na">${ix.map((i) => `<div class="li"><div class="lm"><div class="lt"><b>${esc(i.type)} by ${esc(r.se)}</b></div><div class="ls">${esc(i.when)}</div></div>${P.badge(i.out, /^Ordered/.test(i.out) ? 'pos' : /No order|Not met/.test(i.out) ? 'warn' : 'info', true)}</div>`).join('')}</div>` : '<p class="vp-mu">No SE has visited this customer yet.</p>', ''),
          card('Next steps', `<div class="list vt-na"><div class="li"><div class="lm"><div class="lt"><b>${esc(nx.what)}</b></div><div class="ls">${esc(r.se || 'Unassigned')} · ${nx.due < 0 ? `${-nx.due} days overdue` : nx.due === 0 ? 'due today' : `due in ${nx.due} days`}</div></div>${P.badge(nx.due < 0 ? 'Overdue' : 'Open', nx.due < 0 ? 'crit' : 'info', true)}</div></div>`, ''));
      } else body = `${k}${ai}<div class="grid cd-g2t">${tr}${mx}</div>${cov}${prof}${skus}`;
      return `<div class="vp vz vz-cd"><div class="cd">${head}${tabs}${body}</div></div>`;
    };
  }

  P.css && P.css(`
  /* 7 Dec: customer page in the CM's layout */
  .app.r-vpmechanic .hero2-t h1,.app.r-vpmechanic .hero2 > .fbar-main{display:none!important}
  .vz-cd .cd > nav.tabs{margin-top:8px}.vz-cd .cd > .cd-k,.vz-cd .cd > section,.vz-cd .cd > .grid,.vz-cd .cd > .vs-row{margin-top:24px}.vz-cd .cd > .cd-h{margin-top:0}.vz-cd .vz-q{margin-top:8px;align-self:flex-start}.vz-cd .cd-tr{display:flex;flex-direction:column}
  .vz-cd .cd-h .cd-ha .btn{white-space:nowrap}.vz-cd .cd-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px}.vz-cd .cd-meta > span{display:inline-flex;align-items:center;gap:4px;white-space:nowrap}.vz-cd .cd-meta svg{width:14px!important;height:14px!important;flex:none}.vz-cd .cd-pf .kv dd a,.vz-cd .cd-ct a,.vz-cd .cd-meta a{color:#163a7f;text-decoration:none}
  .vz .vs-c,.vz > .vs-row{margin-top:16px}.vz .vs-row .vs-c{margin-top:0}.vz > .vp-ais{margin:16px 0}.vz > nav.tabs{margin-top:0}.vz > .vp-pulse{margin-top:16px}
  .vz-mg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:32px;align-items:start}.vz-mw{display:flex;justify-content:center}.vz-map{width:100%;max-width:400px}.vz-map path[data-act]{cursor:pointer}.vz-map path[data-act]:hover{opacity:.85}
  @media (max-width:1100px){.vz-mg{grid-template-columns:1fr}}
  .vz .vs-c > .dsc-key{justify-content:flex-start;margin-top:12px} /* v875: legend left-aligned under the bar, bar at the C2 8px */
  .vz-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}@media (max-width:1300px){.vz-2{grid-template-columns:1fr}}
  .vz .vx-sh{margin:0 0 6px;font:600 14px Inter,sans-serif;color:#14224a}.vz .vy-bl small{font:400 12px Inter,sans-serif;margin-left:4px}
  .vz .vt-na .li{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #eef0f4}.vz .vt-na .li:last-child{border-bottom:0}.vz .vt-na .lm{flex:1;min-width:0}.vz .vt-na .lt b{font:600 13.5px Inter,sans-serif;color:#14224a}.vz .vt-na .ls{font:400 12.5px Inter,sans-serif;color:#687083;margin-top:2px}.vz .vt-na .li[data-act]{cursor:pointer}.vz .vt-na .li > b.num{font:600 13.5px Geist,Inter,sans-serif;color:#14224a}
  .vz-k4{grid-template-columns:repeat(4,minmax(0,1fr))!important}@media (max-width:1100px){.vz-k4{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
  body .app .main .vz .vz-k4 .c5-pace:not(#a):not(#b){display:block!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}body .app .main .vz .vz-k4 .c5-pace > span:not(#a){display:inline!important}.vz .vz-k4 .c5-pace .ov-kw,.vz .vz-k4 .c5-pace .ov-kchg{display:inline!important;margin:0!important}.vz-kd{margin:0 6px;color:#a3acc4}
  .vz > .vz-lc{margin-top:16px}.vz > .vp-ais{margin:16px 0}.vz-lc .dsc-key{margin-top:12px;justify-content:flex-start!important}
  .vz-sub{margin:0 0 16px!important}
  .vz-bc{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:32px;align-items:start}@media (max-width:1100px){.vz-bc{grid-template-columns:1fr}}
  .vz-fh{display:flex;align-items:baseline;gap:10px;margin:4px 0 14px}.vz-fh > b{font:600 26px Geist,Inter,sans-serif;color:#14224a}.vz-fh > b.neg{color:#c0322a}.vz-fh > span{font:400 13px Inter,sans-serif;color:#687083}
  .vz-fl{display:flex;flex-direction:column}.vz-fr{display:grid;grid-template-columns:96px minmax(0,1fr) 64px;align-items:center;gap:14px;padding:10px 0;border-bottom:1px solid #eef0f4}.vz-fr:last-child{border-bottom:0}.vz-frl{font:500 13.5px Inter,sans-serif;color:#14224a}.vz-frt{height:8px;border-radius:8px;background:#eef1f6;overflow:hidden}.vz-frt i{display:block;height:100%;border-radius:8px}.vz-fr > b.num{text-align:right;font:600 14px Geist,Inter,sans-serif;color:#14224a}.vz-fr > b.num.neg{color:#c0322a}
  .vz-br{display:flex;flex-direction:column}.vz-brr{display:grid;grid-template-columns:96px minmax(0,1fr) 64px;align-items:center;gap:14px;padding:9px 0;border-bottom:1px solid #eef0f4}.vz-brr:last-child{border-bottom:0}
  .vz-brl{font:500 13.5px Inter,sans-serif;color:#14224a}.vz-brr > b.num{text-align:right;font:600 14px Geist,Inter,sans-serif;color:#14224a}.vz-brr.dn > b.num{color:#b42318}
  .vz-brt{position:relative;height:20px;border-radius:4px;background:#f3f5f9}.vz-brt i{position:absolute;top:0;bottom:0;border-radius:4px;background:#163a7f}.vz-brr.up .vz-brt i{background:#7d9de0}.vz-brr.dn .vz-brt i{background:repeating-linear-gradient(45deg,#e7a39b 0 4px,#f4cdc7 4px 8px)}
  .vz-dep2{display:flex;align-items:center;gap:20px}.vz-depk{display:flex;flex-direction:column;gap:8px;font:500 13px Inter,sans-serif;color:#44506c}.vz-depk span{display:inline-flex;align-items:center;gap:8px}.vz-depk i{width:10px;height:10px;border-radius:3px}
  .vz-depl{display:inline-flex;align-items:center;gap:4px;margin-top:4px;font:500 13px Inter,sans-serif;color:#2f5fc4;text-decoration:none}.vz-depl svg{width:14px;height:14px}
  .vz .vq-ai{display:flex;align-items:flex-start;gap:8px;margin:16px 0 0;font:400 13px/1.45 Inter,sans-serif;color:#44506c}.vz .vq-ai svg{flex:none;width:14px;height:14px;color:#6d4fe0;margin-top:2px}.vz .vq-ai b{font-weight:600;color:#14224a}
  body .app .main .vp-aiic{width:22px!important;height:22px!important;border-radius:6px!important;flex:none}body .app .main .vp-aiic svg{width:13px!important;height:13px!important} /* 7 Dec user: the AI icon was too big everywhere */
  .vz-cmslot{position:relative;height:640px;border:1px solid #e8ebf1;border-radius:8px;overflow:hidden;isolation:isolate;z-index:0;background:#edf0f5}@media (max-width:900px){.vz-cmslot{height:520px}}
  .vz-cm{position:absolute;inset:0}.vz-cmap{position:absolute!important;inset:0;height:100%;background:#f4f7fb}
  .vz-cmz{position:absolute;top:60px;left:12px;z-index:500;display:flex;flex-direction:column;gap:6px}.vz-cmz .btn{width:32px;height:32px;padding:0;justify-content:center;background:#fff}
  .vz-cmk{position:absolute;left:12px;bottom:12px;z-index:500;display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;max-width:calc(100% - 420px);box-sizing:border-box;padding:8px 12px;border:1px solid #e8ebf1;border-radius:8px;background:rgba(255,255,255,.94);font:500 12px Inter,sans-serif;color:#44506c;white-space:nowrap}
  .vz-cmkb{display:inline-flex;align-items:center;gap:3px;margin-right:-6px}.vz-cmkb i{display:block;border-radius:50%;border:1.5px solid #fff;box-shadow:0 0 0 1px #c9d1de}.vz-cmkb i:first-child{width:9px;height:9px;background:#b9cbf0}.vz-cmkb i:last-child{width:15px;height:15px;background:#2f55a8}
  .vz-cmkd{display:inline-flex;align-items:center;gap:6px}.vz-cmkd i{width:9px;height:9px;border-radius:50%;border:1.5px solid #fff;box-shadow:0 0 0 1px #d5d9e2}.vz-cmkd i.sq{border-radius:2px;background:#163a7f}
  .vz-cmsrc{position:absolute;right:392px;bottom:10px;z-index:500;font:400 11px Inter,sans-serif;color:#a7adba}
  .vz-ml{background:none;border:0}.vz-ml span{display:inline-block;transform:translate(-50%,calc(var(--r,9px) + 4px));font:600 11.5px Inter,sans-serif;color:#33405e;white-space:nowrap;text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 3px #fff,0 0 3px #fff}
  .vz-ml span.up{transform:translate(-50%,calc(-100% - var(--r,9px) - 4px))}.vz-ml span.rt{transform:translate(calc(var(--r,9px) + 4px),-50%)}.vz-ml span.lt{transform:translate(calc(-100% - var(--r,9px) - 4px),-50%)}.vz-dsm{background:none;border:0}.vz-dsm i{position:absolute;left:-6px;top:-6px;width:12px;height:12px;border-radius:3px;background:#163a7f;border:2px solid #fff;box-shadow:0 1px 3px rgba(15,29,58,.35)}.vz-dsm span{position:absolute;left:10px;top:-9px;padding:2px 7px;border-radius:6px;background:#fff;border:1px solid #e8ebf1;font:600 11.5px Inter,sans-serif;color:#14224a;white-space:nowrap;cursor:pointer}.vz-dsm span:hover{color:#2f5fc4}
  .leaflet-tooltip.vz-mtt{padding:0;border:0;border-radius:8px;background:#0f1d3a;box-shadow:0 8px 24px rgba(15,29,58,.28);color:#fff}.leaflet-tooltip.vz-mtt::before{display:none}
  .vz-hc{display:flex;flex-direction:column;gap:5px;min-width:210px;padding:10px 12px;font:400 12px Inter,sans-serif;color:#c9d2e6}.vz-hc > b{font:600 13px Inter,sans-serif;color:#fff}.vz-hc > small{margin-top:-3px;font-size:11.5px;color:#9aa6c2}
  .vz-hcb{display:flex;gap:2px;height:6px;margin:4px 0 2px;border-radius:6px;overflow:hidden}.vz-hcb i{display:block;min-width:2px}
  .vz-hcr{display:flex;align-items:center;gap:7px}.vz-hcr i{width:8px;height:8px;border-radius:50%}.vz-hcr em{margin-left:auto;font:600 12px Geist,Inter,sans-serif;font-style:normal;color:#fff}.vz-hct{margin-top:3px;padding-top:6px;border-top:1px solid rgba(255,255,255,.14)}
  .vz-cmp{position:absolute;top:12px;right:12px;bottom:12px;z-index:600;width:360px;overflow:auto;padding:16px;box-sizing:border-box;border:1px solid #e8ebf1;border-radius:8px;background:#fff;box-shadow:0 8px 24px rgba(15,29,58,.10)}
  .vz-cmbc{display:flex;flex-wrap:wrap;align-items:center;gap:2px;margin:0 0 10px;font:500 12.5px Inter,sans-serif;color:#687083}.vz-cmbc button{padding:0;border:0;background:none;font:inherit;color:#2f5fc4;cursor:pointer}.vz-cmbc svg{width:12px;height:12px;color:#a3acc4}.vz-cmbc b{font-weight:600;color:#14224a}
  .vz-cmp h4{margin:0;font:500 18px Inter,sans-serif;color:#14224a}.vz-cmps{margin:2px 0 8px;font:400 12.5px Inter,sans-serif;color:#687083}
  .vz-cmdn{display:flex;justify-content:center;margin:8px 0 14px}.vz-cmdn circle[data-vh]{cursor:pointer}.vz-cmdn circle[data-vh]:hover{opacity:.85}
  .vz-cms3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid #e8ebf1;border-radius:8px}.vz-cms3 span{display:flex;flex-direction:column;gap:2px;padding:10px 12px;font:400 12px Inter,sans-serif;color:#687083}.vz-cms3 span + span{border-left:1px solid #e8ebf1}.vz-cms3 b{font:600 16px Geist,Inter,sans-serif;color:#14224a}
  .vz-cml{display:flex;flex-direction:column}.vz-cmr{display:grid;grid-template-columns:minmax(0,1fr) auto 14px;align-items:center;gap:10px;width:100%;padding:10px 0;border:0;border-bottom:1px solid #eef0f4;background:none;text-align:left;cursor:pointer;font:inherit;text-decoration:none}.vz-cmr:last-child{border-bottom:0}.vz-cmr svg{width:14px;height:14px;color:#9aa3b5}
  .vz-cmrn{display:flex;flex-direction:column;gap:2px;min-width:0}.vz-cmrn b{font:500 13.5px Inter,sans-serif;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vz-cmr:hover .vz-cmrn b{color:#2f5fc4}.vz-cmrn small{font:400 12px Inter,sans-serif;color:#687083;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vz-cmr > span.num{font:600 13.5px Geist,Inter,sans-serif;color:#14224a}
  .vz-cmc2{grid-template-columns:8px minmax(0,1fr) auto}.vz-cmc2::before{content:'';width:8px;height:8px;border-radius:50%;background:var(--pd)}
  .vz-cmf{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 4px}.vz-cmf button{height:28px;padding:0 10px;border:1px solid #e6e9ef;border-radius:8px;background:#fff;font:500 12px Inter,sans-serif;color:#3a4256;cursor:pointer}.vz-cmf button.on{background:#edf2fc;border-color:#d5e0f6;color:#1d4590;font-weight:600}
  .vz-cmp .vq-ai{margin:14px 0 0}.vz-cmh{margin:18px 0 2px!important}
  .vz-hov{position:fixed;z-index:9999;display:none;max-width:260px;padding:8px 10px;border:1px solid #e8ebf1;border-radius:8px;background:#fff;box-shadow:0 8px 24px rgba(15,29,58,.14);pointer-events:none;font:400 12px Inter,sans-serif;color:#44506c}.vz-hov b{display:block;font:600 12.5px Inter,sans-serif;color:#14224a}.vz-hov span{display:block;margin-top:2px;font-family:Geist,Inter,sans-serif;color:#14224a}.vz-hov small{display:block;margin-top:4px;font-size:11.5px;color:#687083}
  .vz-lc .dsc-sb > i[data-vh]{cursor:pointer}.vz-lc .dsc-sb > i[data-vh]:hover{filter:brightness(.94)}
  .vq-fbk{display:inline-flex;align-items:center;gap:4px;margin:0 0 8px;padding:0;border:0;background:none;font:500 13px Inter,sans-serif;color:#2f5fc4;cursor:pointer}.vq-fbk svg{width:14px;height:14px}
  .vz-bn{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:16px 0 0;padding:12px 16px;border:1px solid #e8ebf1;border-radius:8px;background:#fff}.vz-bn > span{color:#a3acc4}
  .vz-bi{all:unset;cursor:pointer;font:500 13.5px Inter,sans-serif;color:#163a7f;padding:4px 8px;border-radius:6px}.vz-bi:hover{color:#2f5fc4;background:#f4f7fe}.vz-bi.on{background:#eef3fd;font-weight:600}.vz-bi.z{color:#8a93a8}
  body .app .main .vz .vz-hd:not(#a):not(#b){display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:space-between!important;gap:24px;margin-top:4px;text-align:left!important}.vz-hd .vx-hdm{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 8px}.vz-hd .vx-hdp{margin:0;font:400 13px Inter,sans-serif;color:#687083}.vz-hd .vx-hdp a{color:#163a7f;text-decoration:none}.vz-hd .vx-hda{display:flex;gap:8px;flex:none}
  body .app .main .vz .vp18-tc .tscroll:not(#a):not(#b):not(#c):not(#d){border:1px solid #e8ebf1!important;border-radius:8px!important}.vz .vp18-tc{margin-top:16px}
  body .app .main .vz .vz-hd.sp-tile:not(#a):not(#b):not(#c){padding:20px!important}
  body .app .main .vz #tbl-vz-life table:not(#a){table-layout:fixed;width:100%}body .app .main .vz #tbl-vz-life :is(th,td):first-child:not(#a){width:26%}body .app .main .vz #tbl-vz-life td.num:not(#a){font-weight:600}
  .vz-pt{display:flex;align-items:center;justify-content:space-between;margin-top:16px;padding:12px 14px;border:1px solid #e8ebf1;border-radius:8px;font:500 13.5px Inter,sans-serif;color:#14224a}.vz-pt b{font:600 16px Geist,Inter,sans-serif}.vz-pt b.neg{color:#b42318}
  .vz .ov-kw.mu,body .app .main .vp .ov-k .ov-kw.mu:not(#a):not(#b):not(#c){color:#687083!important}
  `);
})();
