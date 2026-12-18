/* VP · Customers module, rebuilt (4 Dec 2026, agreed layout).
   Tabs: Overview · Acquisition · Retention & risk · Concentration (map + cards) · Without an SE · Reassignment · Customer book.
   Without an SE, Reassignment and the Customer book keep their existing pages (mod-vp9.js, mod-vp16.js); the other four are new here.
   Data: P.vpBook() (the national customer book; North Cluster 1 is live records, the other clusters are built to match the lifecycle counts).
   Key-account orders above ₹50k are kept out of retail figures, as everywhere else. The VP acts only on CMs (nudge); everything else is read-only.
   Loaded after mod-vp18.js; wraps the render of the vpcustomers route. */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined' || !P.routes || !P.routes.vpcustomers || !P.vpBook || !P.vpNat) return;
  const esc = P.esc; const ic = P.ic; const D = P.D; const S = (P.S.vp19 = P.S.vp19 || {});
  const sum = (xs, f) => xs.reduce((a, x) => a + (f ? (+f(x) || 0) : x), 0); const pc = (v) => P.pct(v, 0); const n0 = (v) => P.num(Math.round(v || 0)); const first = (n) => String(n || '').split(' ')[0];
  const cmAv = (n) => P.av(n, n === D.manager.name ? D.manager.photo : null, 'sm');

  /* ---------- building blocks ---------- */
  const strip = (html, acts) => `<section class="vp-ais"><span class="vp-aiic">${ic('sparkle', 15)}</span><div class="vp-aist">${html}</div>${acts ? `<div class="vp-aisa">${acts}</div>` : ''}</section>`;
  const nudge = (cl, txt, label) => `<button type="button" class="btn sm" data-act="modal" data-n="vpNudgeCm" data-cl="${esc(cl)}" data-text="${esc(txt)}">${esc(label)}</button>`;
  const open = (href, label) => `<a class="btn sm" href="${href}">${esc(label)}</a>`;
  const kp = (l, icon, v, foot) => P.kpiCard({ l, icon, v, chip: '', foot }).replace('cc5 c5-kpi s3', 'cc5 c5-kpi ov-k');
  const kpis = (...c) => `<section class="vp-pulse ov"><div class="vp-k4">${c.join('')}</div></section>`;
  const kw = (t, bad) => `<span class="ov-kw ${bad ? 'neg' : ''}">${t}</span>`;
  const card = (t, sub, body, right, cls) => `<section class="cc5 vp-dc ${cls || ''}"><div class="c5-h"><div class="c5-ht"><h3>${esc(t)}</h3>${sub ? `<p class="sub ds-hsub">${esc(sub)}</p>` : ''}</div>${right ? `<div class="c5-r">${right}</div>` : ''}</div>${body}</section>`;
  const tcard = (tb) => `<section class="vp-ps vp-ttl vp19-tc">${tb}</section>`;
  const pill = (t, tone) => `<span class="tmx-pri ${tone}">${esc(t)}</span>`;
  const bars = (rows) => { const mx = Math.max(1, ...rows.map((r) => r.v)); return `<div class="vp19-bars">${rows.map((r) => `<div class="vp19-br"><span class="vp19-bl">${esc(r.l)}</span><span class="vp19-bt"><i style="width:${Math.max(2, Math.round(r.v / mx * 100))}%"></i></span><b class="num">${r.t}</b></div>`).join('')}</div>`; };

  /* ---------- scope and aggregates ---------- */
  const ORD = ['active', 'new', 'reactivated']; const QUIET = ['atrisk', 'inactive']; const PEND = ['firstpending', 'neverordered'];
  const scope = () => { const N = P.vpNat(); const f = P.S.f || {}; const cf = [].concat(f.cluster || []).filter(Boolean);
    const ci = [].concat(f.city || []).filter(Boolean).map((x) => ((D.cities || []).find((z) => z.id === x) || {}).name || x); const st = [].concat(f.store || []).filter(Boolean).map((x) => ((D.stores || []).find((z) => z.id === x) || {}).name || x);
    const all = P.vpBook().filter((r) => (!cf.length || cf.includes(r.cl)) && (!ci.length || ci.includes(r.city)) && (!st.length || st.includes(r.store)));
    return { N, all, rows: all.filter((r) => !r.kam), kam: all.filter((r) => r.kam), cls: N.cl.filter((c) => !cf.length || cf.includes(c.id)) }; };
  const agg = (rows) => ({ n: rows.length, ord: rows.filter((r) => ORD.includes(r.life)).length, newc: rows.filter((r) => r.life === 'new').length, react: rows.filter((r) => r.life === 'reactivated').length, pend: rows.filter((r) => PEND.includes(r.life)).length,
    risk: rows.filter((r) => r.life === 'atrisk').length, lapsed: rows.filter((r) => r.life === 'inactive').length, riskGmv: sum(rows.filter((r) => r.life === 'atrisk'), (r) => r.gmv), gmv: sum(rows, (r) => r.gmv), noSe: rows.filter((r) => r.noSe).length });
  const byCl = (sc) => sc.cls.map((c) => { const rs = sc.rows.filter((r) => r.cl === c.id); return Object.assign({ id: c.id, c, rs }, agg(rs)); });
  const worstQuiet = (X) => X.slice().sort((a, b) => (b.risk + b.lapsed) / Math.max(1, b.n) - (a.risk + a.lapsed) / Math.max(1, a.n))[0];
  const quiet = (x) => (x.risk + x.lapsed) / Math.max(1, x.n);

  /* ================= Overview ================= */
  const overview = () => { const sc = scope(); const X = byCl(sc); const A = agg(sc.rows); const w = worstQuiet(X);
    const ai = strip(`Customers who have gone quiet are highest in <b>${esc(w.c.name)}</b>, ${pc(quiet(w))} of its book, mostly because ${n0(w.lapsed)} have not ordered for over 60 days.`, nudge(w.id, `${n0(w.risk + w.lapsed)} of your customers have gone quiet. What is your plan to win them back?`, 'Nudge ' + first(w.c.cm)) + open('#/vpcustomers?tab=retention', 'See retention'));
    const k = kpis(
      kp('Customers', 'users', n0(A.n), [kw('In the customer book', false)]),
      kp('Ordering customers', 'activity', n0(A.ord), [kw('Active, new or won back', false)]),
      kp('New customers', 'target', n0(A.newc), [kw(`${n0(A.pend)} still to place a first order`, A.pend > A.newc)]),
      kp('Gone quiet', 'alert', n0(A.risk + A.lapsed), [kw('At risk or lapsed', (A.risk + A.lapsed) / Math.max(1, A.n) > 0.3)]));
    const reg = sc.rows.length, firstO = reg - A.pend, rep = sc.rows.filter((r) => r.orders >= 2).length, act = sc.rows.filter((r) => r.last != null && r.last <= 30).length;
    const stages = [['Registered', reg], ['Placed a first order', firstO], ['Ordered again', rep], ['Ordered in the last 30 days', act]];
    const fun = card('Customer funnel', 'How far customers get after signing up', bars(stages.map(([l, v], i) => ({ l, v, t: `${n0(v)}<small class="vp-mu"> · ${pc(v / Math.max(1, i ? stages[i - 1][1] : v))}</small>` }))));
    const mix = card('Lifecycle mix', 'Where the customer book sits today', bars([['Active', 'active'], ['New', 'new'], ['Reactivated', 'reactivated'], ['At risk', 'atrisk'], ['Lapsed', 'inactive'], ['First order pending', 'firstpending'], ['Never ordered', 'neverordered']].map(([l, k]) => { const v = sc.rows.filter((r) => r.life === k).length; return { l, v, t: `${n0(v)}<small class="vp-mu"> · ${pc(v / Math.max(1, A.n))}</small>` }; })));
    const cols = [
      { k: 'cl', l: 'Cluster', v: (x) => x.c.name, r: (x) => `<span class="vp-who">${cmAv(x.c.cm)}<span class="vp19-n"><b>${esc(x.c.name)}</b><small class="vp-mu">${esc(x.c.cm)}</small></span></span>` },
      { k: 'n', l: 'Customers', num: 1, v: (x) => x.n, r: (x) => n0(x.n) },
      { k: 'ord', l: 'Ordering', num: 1, v: (x) => x.ord, r: (x) => n0(x.ord) },
      { k: 'newc', l: 'New', num: 1, v: (x) => x.newc, r: (x) => n0(x.newc) },
      { k: 'risk', l: 'At risk', num: 1, v: (x) => x.risk, r: (x) => n0(x.risk) },
      { k: 'lapsed', l: 'Lapsed', num: 1, v: (x) => x.lapsed, r: (x) => n0(x.lapsed) },
      { k: 'q', l: 'Gone quiet', tip: 'Share of the book that is at risk or lapsed', v: (x) => quiet(x), r: (x) => pill(pc(quiet(x)), quiet(x) > 0.32 ? 'high' : quiet(x) > 0.25 ? 'med' : 'ok') },
      { k: 'rg', l: 'Sales at risk', num: 1, tip: 'Last 30 days sales of at-risk customers', v: (x) => x.riskGmv, r: (x) => P.inr(x.riskGmv) },
    ];
    const tbl = P.table({ id: 'vp19-cl', title: '<h3 class="vp-tth">Customers by cluster</h3>', rows: X, cols, noun: 'clusters', rowGo: (x) => '#/vpcustomers?tab=retention&cl=' + x.id, sort: { k: 'q', d: -1 }, export: true, exportIcon: true, noCols: true, maxH: 9999 });
    return `${ai}${k}<div class="vp19-g2">${fun}${mix}</div>${tcard(tbl)}${kamNote(sc)}`; };
  const kamNote = (sc) => `<p class="vp-mu vp19-note">Key-account orders above ₹50k are kept out of these figures: ${n0(sc.kam.length)} key accounts, ${P.inr(sum(sc.kam, (r) => r.gmv))} a month. Counts for North Cluster 1 are live customer records; the other clusters are built to match the lifecycle counts.</p>`;

  /* ================= Acquisition ================= */
  const acquisition = () => { const sc = scope(); const X = byCl(sc); const A = agg(sc.rows);
    const conv = (x) => (x.newc + x.pend ? x.newc / (x.newc + x.pend) : 0); const lo = X.slice().sort((a, b) => conv(a) - conv(b))[0]; const hi = X.slice().sort((a, b) => b.newc - a.newc)[0];
    const ai = strip(`<b>${esc(hi.c.name)}</b> adds the most new customers, ${n0(hi.newc)}, while <b>${esc(lo.c.name)}</b> converts the fewest sign-ups to a first order, ${pc(conv(lo))}, mostly because ${n0(lo.pend)} are still waiting for one.`, nudge(lo.id, `${n0(lo.pend)} new sign-ups have not placed a first order. Please get your SEs to follow them up.`, 'Nudge ' + first(lo.c.cm)));
    const k = kpis(
      kp('New customers', 'target', n0(A.newc), [kw('Placed their first order', false)]),
      kp('First-order conversion', 'activity', pc(A.newc + A.pend ? A.newc / (A.newc + A.pend) : 0), [kw('Sign-ups that went on to order', false)]),
      kp('Waiting on a first order', 'clock', n0(A.pend), [kw('Signed up, not yet ordered', A.pend > A.newc)]),
      kp('Organic sign-ups', 'users', n0(A.noSe), [kw('New app sign-ups with no SE', A.noSe > A.newc * 0.2)]));
    const chart = card('New customers by cluster', 'First orders placed, month to date', bars(X.slice().sort((a, b) => b.newc - a.newc).map((x) => ({ l: x.c.name, v: x.newc, t: n0(x.newc) }))));
    const cl = card('First-order conversion by cluster', 'New customers as a share of all new and waiting sign-ups', bars(X.slice().sort((a, b) => conv(b) - conv(a)).map((x) => ({ l: x.c.name, v: conv(x), t: pc(conv(x)) }))));
    const by = {}; sc.rows.forEach((r) => { if (r.life !== 'new' && !PEND.includes(r.life)) return; const k = r.store; const o = (by[k] = by[k] || { id: k, store: k, city: r.city, cl: r.cl, newc: 0, pend: 0, noSe: 0 }); if (r.life === 'new') o.newc++; else o.pend++; if (r.noSe) o.noSe++; });
    const rows = Object.values(by).map((o) => Object.assign(o, { conv: o.newc + o.pend ? o.newc / (o.newc + o.pend) : 0, name: (sc.N.cl.find((c) => c.id === o.cl) || {}).name }));
    const cols = [
      { k: 'store', l: 'Dark store', v: (o) => o.store, r: (o) => `<span class="vp19-n"><b>${esc(o.store)}</b><small class="vp-mu">${esc(o.city)}</small></span>` }, { k: 'name', l: 'Cluster', v: (o) => o.name, r: (o) => esc(o.name) },
      { k: 'newc', l: 'New', num: 1, v: (o) => o.newc, r: (o) => o.newc }, { k: 'pend', l: 'Waiting', num: 1, v: (o) => o.pend, r: (o) => (o.pend ? `<span class="${o.pend > o.newc ? 'neg' : ''}">${o.pend}</span>` : '<span class="vp-mu">0</span>') },
      { k: 'conv', l: 'Conversion', num: 1, v: (o) => o.conv, r: (o) => `<span class="${o.conv < 0.5 ? 'neg' : ''}">${pc(o.conv)}</span>` }, { k: 'noSe', l: 'Organic', num: 1, tip: 'Sign-ups with no SE', v: (o) => o.noSe, r: (o) => o.noSe },
    ];
    const tbl = P.table({ id: 'vp19-acq', title: '<h3 class="vp-tth">Dark stores by first-order conversion</h3>', rows, cols, noun: 'dark stores', sort: { k: 'conv', d: 1 }, search: (o) => `${o.store} ${o.city}`, export: true, exportIcon: true, noCols: true, pageSize: 10, maxH: 9999 });
    return `${ai}${k}<div class="vp19-g2">${chart}${cl}</div>${tcard(tbl)}${kamNote(sc)}`; };

  /* ================= Retention & risk ================= */
  const retention = (R) => { const sc = scope(); const q = (R && R.q) || {}; const rows0 = q.cl ? sc.rows.filter((r) => r.cl === q.cl) : sc.rows; const A = agg(rows0); const X = byCl(sc);
    const w = worstQuiet(X); const quietR = rows0.filter((r) => QUIET.includes(r.life));
    const ai = strip(`<b>${n0(A.risk)}</b> customers are at risk, putting <b>${P.inr(A.riskGmv)}</b> a month in danger, mostly because ${esc(w.c.name)} has the most customers that have stopped ordering.`, nudge(w.id, `${n0(w.risk)} of your customers are at risk and ${n0(w.lapsed)} have lapsed. What is the win-back plan?`, 'Nudge ' + first(w.c.cm)));
    const k = kpis(
      kp('At risk', 'alert', n0(A.risk), [kw('No order for 20 to 60 days', A.risk > A.ord * 0.2)]),
      kp('Sales at risk', 'rupee', P.inr(A.riskGmv), [kw('A month, from at-risk customers', true)]),
      kp('Lapsed', 'clock', n0(A.lapsed), [kw('No order for over 60 days', A.lapsed > A.risk)]),
      kp('Won back', 'refresh', n0(A.react), [kw('Reactivated this month', false)]));
    const lad = [['Ordered 20 to 60 days ago', (r) => r.life === 'atrisk'], ['61 to 90 days ago', (r) => r.life === 'inactive' && r.last <= 90], ['91 to 120 days ago', (r) => r.life === 'inactive' && r.last > 90 && r.last <= 120], ['Over 120 days ago', (r) => r.life === 'inactive' && r.last > 120]];
    const ladder = card('How long customers have been quiet', 'Days since the last order', bars(lad.map(([l, f]) => { const v = quietR.filter(f).length; return { l, v, t: n0(v) }; })));
    const cl = card('Gone quiet by cluster', 'Share of each cluster’s book at risk or lapsed', bars(X.slice().sort((a, b) => quiet(b) - quiet(a)).map((x) => ({ l: x.c.name, v: quiet(x), t: pc(quiet(x)) }))));
    const top = rows0.filter((r) => r.life === 'atrisk').sort((a, b) => b.gmv - a.gmv);
    const cols = [
      { k: 'name', l: 'Customer', v: (r) => r.name, r: (r) => `<span class="vp19-n"><b>${esc(r.name)}</b><small class="vp-mu">${esc(r.store)} · ${esc(r.city)}</small></span>` }, { k: 'se', l: 'SE', v: (r) => r.se, r: (r) => esc(r.se || 'No SE') },
      { k: 'cm', l: 'CM', v: (r) => (sc.N.cl.find((c) => c.id === r.cl) || {}).cm, r: (r) => esc((sc.N.cl.find((c) => c.id === r.cl) || {}).cm || '') },
      { k: 'last', l: 'Last order', num: 1, v: (r) => r.last, r: (r) => `${r.last} days ago` }, { k: 'gmv', l: 'Sales a month', num: 1, v: (r) => r.gmv, r: (r) => P.inr(r.gmv) },
      { k: 'a', l: '', nosort: 1, r: (r) => nudge(r.cl, `${r.name} (${P.inr(r.gmv)} a month) has not ordered for ${r.last} days. Please follow up.`, 'Nudge CM') },
    ];
    const tbl = P.table({ id: 'vp19-risk', title: `<h3 class="vp-tth">At-risk customers${q.cl ? ' · ' + esc((sc.N.cl.find((c) => c.id === q.cl) || {}).name || '') : ''}</h3>`, rows: top, cols, noun: 'customers', rowGo: (r) => '#/vpmechanic/' + r.id, sort: { k: 'gmv', d: -1 }, search: (r) => `${r.name} ${r.se} ${r.city} ${r.store}`, export: true, exportIcon: true, noCols: true, pageSize: 10, maxH: 9999 });
    return `${ai}${k}<div class="vp19-g2">${ladder}${cl}</div>${tcard(tbl)}${kamNote(sc)}`; };

  /* ================= Concentration (map + cards) ================= */
  const CLST = { NC1: ['Delhi', 'Haryana', 'Chandigarh', 'Punjab', 'Himachal Pradesh', 'Jammu and Kashmir', 'Ladakh', 'Rajasthan'], NC2: ['Uttar Pradesh', 'Uttarakhand', 'Bihar', 'Jharkhand', 'West Bengal', 'Sikkim', 'Assam', 'Arunachal Pradesh', 'Nagaland', 'Meghalaya', 'Manipur', 'Mizoram', 'Tripura'], WST: ['Maharashtra', 'Goa'], STH1: ['Karnataka', 'Kerala'], STH2: ['Tamil Nadu', 'Puducherry', 'Andaman and Nicobar Islands'], EST: ['Telangana', 'Andhra Pradesh', 'Odisha', 'Chhattisgarh'], CEN: ['Gujarat', 'Madhya Pradesh', 'Dadra and Nagar Haveli and Daman and Diu'] };
  const st2cl = {}; Object.entries(CLST).forEach(([c, l]) => l.forEach((n) => { st2cl[n] = c; }));
  const LL = { Delhi: [28.61, 77.21], Noida: [28.54, 77.39], Ghaziabad: [28.67, 77.45], Gurugram: [28.46, 77.03], Gurgaon: [28.46, 77.03], Faridabad: [28.41, 77.32], Sonipat: [28.99, 77.02], Manesar: [28.36, 76.94], 'Greater Noida': [28.47, 77.5],
    Chandigarh: [30.73, 76.78], Ludhiana: [30.9, 75.86], Jaipur: [26.91, 75.79], Dehradun: [30.32, 78.03], Lucknow: [26.85, 80.95], Kanpur: [26.45, 80.35], Mumbai: [19.08, 72.88], Thane: [19.22, 72.98], 'Navi Mumbai': [19.03, 73.03], Pune: [18.52, 73.86], Nashik: [20.0, 73.79], Nagpur: [21.15, 79.09], Aurangabad: [19.88, 75.34], Kolhapur: [16.7, 74.24], Solapur: [17.66, 75.91],
    Bangalore: [12.97, 77.59], Mysore: [12.3, 76.64], Mangalore: [12.91, 74.86], Hubli: [15.36, 75.12], Kochi: [9.93, 76.27], Thiruvananthapuram: [8.52, 76.94], Kozhikode: [11.26, 75.78], Thrissur: [10.53, 76.21], Chennai: [13.08, 80.27], Coimbatore: [11.02, 76.96], Madurai: [9.92, 78.12], Trichy: [10.8, 78.69], Salem: [11.66, 78.15], Vellore: [12.92, 79.13],
    Hyderabad: [17.39, 78.49], Secunderabad: [17.44, 78.5], Warangal: [17.97, 79.59], Vijayawada: [16.51, 80.65], Visakhapatnam: [17.69, 83.22], Guntur: [16.31, 80.44], Nellore: [14.44, 79.99], Ahmedabad: [23.02, 72.57], Surat: [21.17, 72.83], Vadodara: [22.31, 73.18], Rajkot: [22.3, 70.8], Gandhinagar: [23.22, 72.65] };
  const X = (lng) => (lng - 68) * 9.3, Y = (lat) => (37.4 - lat) * 10; const FULL = [0, 0, 280, 316]; const AR = 280 / 316;
  const mix = (a, b, t) => '#' + [0, 2, 4].map((i) => Math.round(parseInt(a.substr(i + 1, 2), 16) * (1 - t) + parseInt(b.substr(i + 1, 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const shade = (s) => mix('#dbe5f8', '#163a7f', Math.max(0, Math.min(1, (s - 0.1) / 0.2)));
  let gp = null; const geoPaths = () => { if (gp) return gp; const G = window.PGEO && window.PGEO.india; if (!G) return (gp = []); gp = G.states.map((st) => ({ n: st.n, d: st.p.map((ring) => 'M' + ring.map(([x, y]) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('L') + 'Z').join('') })); gp.lines = (G.lines || []).map((l) => 'M' + l.map(([x, y]) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('L')).join(''); return gp; };
  const conc = (rows) => { const ord = rows.filter((r) => !r.kam && r.gmv > 0).sort((a, b) => b.gmv - a.gmv); const tot = sum(ord, (r) => r.gmv); const sh = (p) => (tot ? sum(ord.slice(0, Math.max(1, Math.ceil(ord.length * p))), (r) => r.gmv) / tot : 0);
    return { n: ord.length, tot, s5: sh(0.05), s10: sh(0.1), s20: sh(0.2), ord, top: ord.slice(0, 5), kam: rows.filter((r) => r.kam) }; };
  const band = (s) => (s >= 0.3 ? ['Dependent', 'high'] : s >= 0.2 ? ['Moderate', 'med'] : ['Spread out', 'ok']);
  const concentration = () => { const sc = scope(); const all = sc.all; const cm = (id) => (sc.N.cl.find((c) => c.id === id) || {});
    if (S.cl && !sc.cls.some((c) => c.id === S.cl)) { S.cl = ''; S.city = ''; }
    const selRows = (S.city ? all.filter((r) => r.city === S.city && (!S.cl || r.cl === S.cl)) : S.cl ? all.filter((r) => r.cl === S.cl) : all);
    const nat = conc(all); const label = S.city ? S.city : S.cl ? cm(S.cl).name : 'All India'; const C = conc(selRows);
    const perCl = sc.cls.map((c) => Object.assign({ c }, conc(all.filter((r) => r.cl === c.id)))); const hi = perCl.slice().sort((a, b) => b.s10 - a.s10)[0];
    const ai = strip(`<b>${esc(hi.c.name)}</b> leans most on its biggest customers: the top 10% bring <b>${pc(hi.s10)}</b> of its retail sales, mostly because it has fewer, larger accounts than other clusters.`, nudge(hi.c.id, `The top 10% of your customers bring ${pc(hi.s10)} of your retail sales. Please protect those accounts.`, 'Nudge ' + first(hi.c.cm)));
    const k = kpis(
      kp('Top 10% of customers', 'users', pc(nat.s10), [kw('Share of retail sales they bring', nat.s10 >= 0.3)]),
      kp('Top 20% of customers', 'target', pc(nat.s20), [kw('Share of retail sales they bring', nat.s20 >= 0.5)]),
      kp('Key accounts', 'rupee', n0(nat.kam.length), [kw(`${P.inr(sum(nat.kam, (r) => r.gmv))} a month, outside retail`, false)]),
      kp('Most dependent cluster', 'pin', esc(hi.c.name), [kw('Top 10% bring ' + pc(hi.s10), hi.s10 >= 0.3)]));
    // map
    const gmap = {}; geoPaths().forEach((g) => { const id = st2cl[g.n] || '_'; (gmap[id] = gmap[id] || []).push([g.n, g.d]); });
    const byCity = {}; all.forEach((r) => { if (!LL[r.city]) return; const o = (byCity[r.city] = byCity[r.city] || { city: r.city, cl: r.cl, rows: [] }); o.rows.push(r); });
    const dots = Object.values(byCity).map((o) => { const cc = conc(o.rows); const [lat, lng] = LL[o.city]; const r = 1.3 + Math.sqrt(o.rows.length) / 14; const on = S.city === o.city; return `<circle class="vp19-dot ${on ? 'sel' : ''}" cx="${X(lng).toFixed(1)}" cy="${Y(lat).toFixed(1)}" r="${r.toFixed(1)}" fill="${shade(cc.s10)}" data-act="vp19" data-k="city" data-v="${esc(o.city)}" data-cl="${o.cl}"><title>${esc(o.city)} · top 10% bring ${pc(cc.s10)}</title></circle>`; }).join('');
    const clSh = {}; perCl.forEach((x) => { clSh[x.c.id] = x.s10; });
    const paths = Object.entries(gmap).map(([id, ds]) => { const fc = clSh[id] != null ? shade(clSh[id]) : '#e9edf3'; const on = S.cl === id; return `<g class="vp19-cl ${on ? 'sel' : ''} ${clSh[id] != null ? 'on' : ''}" data-cl="${id}">${ds.map(([n, d]) => `<path d="${d}" fill="${fc}" stroke="${fc}" ${clSh[id] != null ? `data-act="vp19" data-k="cl" data-v="${id}"` : ''}><title>${esc(n)}${clSh[id] != null ? ' · ' + esc(cm(id).name) : ''}</title></path>`).join('')}</g>`; }).join('');
    const svg = `<svg class="vp19-svg" viewBox="${FULL.join(' ')}" role="img" aria-label="Map of India shaded by how much each cluster depends on its biggest customers">${paths}<path class="ln" d="${geoPaths().lines || ''}"/>${dots}</svg>`;
    const mapCard = `<section class="cc5 vp-dc vp19-mapc"><div class="c5-h"><div class="c5-ht"><h3>Where sales depend on a few customers</h3><p class="sub ds-hsub">Darker means the top 10% of customers bring more of the sales; click a cluster or a city</p></div></div>
      <div class="vp19-mapi">${svg}<div class="vp19-mapz"><button type="button" class="btn icon" data-act="vp19" data-k="z" data-v="in" aria-label="Zoom in">+</button><button type="button" class="btn icon" data-act="vp19" data-k="z" data-v="out" aria-label="Zoom out">−</button><button type="button" class="btn icon" data-act="vp19" data-k="z" data-v="reset" aria-label="Reset map">${ic('refresh', 14)}</button></div><span class="vp19-lg">Spread out<i></i>Dependent</span></div></section>`;
    // cards for the selection
    const b = band(C.s10);
    const dep = card(label, 'How much the biggest customers carry', `<div class="vp19-big"><b class="num">${pc(C.s10)}</b><span>of retail sales come from the top 10% of customers</span>${pill(b[0], b[1])}</div>${bars([['Top 5%', C.s5], ['Top 10%', C.s10], ['Top 20%', C.s20]].map(([l, v]) => ({ l, v, t: pc(v) })))}`);
    const topc = card('Biggest customers', 'By sales in the last 30 days', `<div class="list vp-dwl">${C.top.map((r) => `<a class="li" href="#/vpmechanic/${esc(r.id)}"><div class="lm"><div class="lt"><b>${esc(r.name)}</b></div><div class="ls">${esc(r.store)} · ${esc(r.city)} · ${esc(r.se || 'No SE')}</div></div><span class="vp-mu vp-nw">${P.inr(r.gmv)} · ${P.pct(r.gmv / Math.max(1, C.tot), 1)}</span></a>`).join('') || '<p class="vp-mu">No orders in this selection.</p>'}</div>`);
    const kamC = C.kam; const risky = C.ord.slice(0, Math.max(1, Math.ceil(C.ord.length * 0.2))).filter((r) => QUIET.includes(r.life));
    const watch = card('Watch list', 'Key accounts and large customers slipping', `<div class="vp19-st"><div><span>Key accounts</span><b class="num">${n0(kamC.length)}</b><small class="vp-mu">${P.inr(sum(kamC, (r) => r.gmv))} a month, outside retail</small></div><div><span>Large customers slipping</span><b class="num">${n0(risky.length)}</b><small class="vp-mu">Top 20% that are at risk or lapsed</small></div></div>${S.cl ? `<div class="vp19-wa">${nudge(S.cl, `${n0(risky.length)} of your largest customers are slipping. Please look at them first.`, 'Nudge ' + first(cm(S.cl).cm))}</div>` : ''}`);
    const clear = S.cl || S.city ? `<button type="button" class="btn sm" data-act="vp19" data-k="z" data-v="reset">All India</button>` : '';
    // table
    const rowsT = S.cl ? Object.values(byCity).filter((o) => o.cl === S.cl).map((o) => Object.assign({ id: o.city, name: o.city, sub: cm(o.cl).name }, conc(o.rows), { n2: o.rows.length })) : perCl.map((x) => Object.assign({ id: x.c.id, name: x.c.name, sub: x.c.cm, n2: all.filter((r) => r.cl === x.c.id).length }, x));
    const cols = [
      { k: 'name', l: S.cl ? 'City' : 'Cluster', v: (o) => o.name, r: (o) => `<span class="vp19-n"><b>${esc(o.name)}</b><small class="vp-mu">${esc(o.sub)}</small></span>` },
      { k: 'n', l: 'Ordering customers', num: 1, v: (o) => o.n, r: (o) => n0(o.n) }, { k: 's10', l: 'Top 10%', num: 1, v: (o) => o.s10, r: (o) => pc(o.s10) }, { k: 's5', l: 'Top 5%', num: 1, v: (o) => o.s5, r: (o) => pc(o.s5) },
      { k: 'kam', l: 'Key accounts', num: 1, v: (o) => o.kam.length, r: (o) => o.kam.length }, { k: 'b', l: 'Dependence', v: (o) => o.s10, r: (o) => pill(band(o.s10)[0], band(o.s10)[1]) },
    ];
    const tbl = P.table({ id: 'vp19-conc-' + (S.cl || 'cl'), title: `<h3 class="vp-tth">${S.cl ? esc(cm(S.cl).name) + ' by city' : 'Concentration by cluster'}</h3>`, rows: rowsT, cols, noun: S.cl ? 'cities' : 'clusters', rowAct: { act: 'vp19', args: (o) => ({ k: S.cl ? 'city' : 'cl', v: o.id, cl: S.cl || o.id }) }, sort: { k: 's10', d: -1 }, export: true, exportIcon: true, noCols: true, maxH: 9999, tools: clear });
    return `${ai}${k}<div class="vp19-mg">${mapCard}<div class="vp19-cs">${dep}${topc}${watch}</div></div>${tcard(tbl)}<p class="vp-mu vp19-note">Dependence is measured on retail sales in the last 30 days, with key-account orders above ₹50k kept apart. Customer sales in the prototype are generated, so the split is flatter than a real book.</p>`; };

  /* map zoom: selection zooms to the cluster or city; + and − zoom; the wheel and dragging also work */
  const svgEl = () => document.querySelector('.app svg.vp19-svg');
  const setVB = (vb) => { const w = Math.max(12, Math.min(280, vb[2])); const h = w / AR; const x = Math.max(-20, Math.min(300 - w, vb[0])); const y = Math.max(-20, Math.min(336 - h, vb[1])); S.vb = [x, y, w, h]; const s = svgEl(); if (s) s.setAttribute('viewBox', S.vb.map((v) => +v.toFixed(2)).join(' ')); };
  const apply = () => { const s = svgEl(); if (!s) return; let vb = S.vb;
    if (!vb) { if (S.city) { const d = s.querySelector(`circle[data-v="${(window.CSS && CSS.escape ? CSS.escape(S.city) : S.city)}"]`); if (d) { const cx = +d.getAttribute('cx'), cy = +d.getAttribute('cy'); const w = 56; vb = [cx - w / 2, cy - w / AR / 2, w, w / AR]; } } else if (S.cl) { const g = s.querySelector(`g[data-cl="${S.cl}"]`); if (g) { const b = g.getBBox(); let w = Math.max(b.width * 1.5, 50); let h = w / AR; if (h < b.height * 1.5) { h = b.height * 1.5; w = h * AR; } vb = [b.x + b.width / 2 - w / 2, b.y + b.height / 2 - h / 2, w, h]; } } }
    s.setAttribute('viewBox', (vb || FULL).map((v) => +v.toFixed(2)).join(' ')); S.cur = vb || FULL; };
  P.after = P.after || []; P.after.push(apply);
  P.A.vp19 = (d) => { if (d.k === 'cl') { S.cl = d.v; S.city = ''; S.vb = null; } else if (d.k === 'city') { S.city = d.v; S.cl = d.cl || S.cl; S.vb = null; } else if (d.k === 'z') { if (d.v === 'reset') { S.cl = ''; S.city = ''; S.vb = null; } else { const v = S.cur || FULL; const f = d.v === 'in' ? 1.6 : 1 / 1.6; const w = v[2] / f; const h = w / AR; setVB([v[0] + v[2] / 2 - w / 2, v[1] + v[3] / 2 - h / 2, w, h]); S.cur = S.vb; return false; } } };
  let drag = null, moved = false;
  document.addEventListener('wheel', (e) => { const s = e.target.closest && e.target.closest('svg.vp19-svg'); if (!s) return; e.preventDefault(); const r = s.getBoundingClientRect(); const v = S.cur || FULL; const f = e.deltaY < 0 ? 1.25 : 0.8; const w = v[2] / f; const h = w / AR; const px = v[0] + ((e.clientX - r.left) / r.width) * v[2]; const py = v[1] + ((e.clientY - r.top) / r.height) * v[3]; setVB([px - ((px - v[0]) / v[2]) * w, py - ((py - v[1]) / v[3]) * h, w, h]); S.cur = S.vb; }, { passive: false });
  document.addEventListener('pointerdown', (e) => { const s = e.target.closest && e.target.closest('svg.vp19-svg'); if (!s) return; drag = { x: e.clientX, y: e.clientY, vb: (S.cur || FULL).slice(), w: s.getBoundingClientRect().width }; moved = false; });
  document.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 5) moved = true; if (!moved) return; const k = drag.vb[2] / drag.w; setVB([drag.vb[0] - dx * k, drag.vb[1] - dy * k, drag.vb[2], drag.vb[3]]); S.cur = S.vb; });
  document.addEventListener('pointerup', () => { drag = null; });
  document.addEventListener('click', (e) => { if (moved && e.target.closest && e.target.closest('svg.vp19-svg')) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);

  /* ================= the route ================= */
  const rt = P.routes.vpcustomers; const prev = rt.render;
  const TABS = [['overview', 'Overview'], ['acquisition', 'Acquisition'], ['retention', 'Retention & risk'], ['concentration', 'Concentration'], ['nose', 'Without an SE'], ['reassign', 'Reassignment'], ['book', 'Customer book']];
  rt.render = function (R) {
    const q = (R && R.q) || {}; let tab = q.tab === 'lifecycle' ? 'overview' : q.tab; if (!TABS.some((t) => t[0] === tab)) tab = 'overview';
    const tabs = P.tabs(TABS.map(([id, l]) => ({ id, l })), tab, (id) => '#/vpcustomers' + (id === 'overview' ? '' : '?tab=' + id));
    const own = { overview, acquisition, retention, concentration }[tab];
    if (own) return `<div class="vp vp19">${tabs}${own(R)}</div>`;
    const out = prev.call(this, Object.assign({}, R, { q: Object.assign({}, q, { tab }) })); return String(out).replace(/<nav class="tabs"[\s\S]*?<\/nav>/, tabs);
  };
  P.vp19 = { overview, acquisition, retention, concentration };
})();
