/* VP · Sales & Business Analytics, rebuilt around sales (4 Dec 2026; agreed layout, then the 4 Dec review:
   "KPIs don't follow the design system · what is needed a day? · remove MTD · month progress: three figures, bigger, capital labels · sales through the month:
   show the ups and downs · plan vs actual: too much space · clusters/cities/stores: show it better · most selling SKUs with images · campaigns card does not work ·
   Territories header too small, no 'Show' · filters on the tab line · AI too much text · clusters ranked: negative space · table: frame, no chevron, filter instead of
   'weakest pace first' · heatmap must look like the design system · best five / weakest five makes no sense · remove Context").
   Six tabs: Overview · Territories · Products · Campaigns · Opportunities & risks · Trends (placeholder, SA-11).
   Every tab: KPI row first (the CM Overview card: number / target, pace word, change), a one-sentence AI strip with the reason, then charts and tables.
   Filters: Cluster · City · Dark store sit on the tab line; in-page switchers for metric, level and sort. Everything is month to date. Loaded after mod-vp16.js. */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined' || !P.vpA || !P.vpNat) return;
  const esc = P.esc; const ic = P.ic; const D = P.D; const S = (P.S.vp17 = P.S.vp17 || {});
  const sum = (xs, f) => xs.reduce((a, x) => a + (f ? (+f(x) || 0) : x), 0);
  const pc = (v, d) => P.pct(v, d || 0); const L = (v) => P.inr(v); const n0 = (v) => P.num(Math.round(v || 0));
  const hs = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
  const PAL = P.PAL || { hi: '#163a7f', primary: '#3d63b8', mid: '#9db7ec', ramp: ['#2f55a8', '#4f78c9', '#7d9de0', '#a9c0ee', '#c5d4f3', '#dde6f8'], other: '#d9dee7' };
  const MON = () => D.now.toLocaleString('en-GB', { month: 'long' });

  /* ---------- building blocks ---------- */
  const strip = (html, acts) => `<section class="vp-ais"><span class="vp-aiic">${ic('sparkle', 15)}</span><div class="vp-aist">${html}</div>${acts ? `<div class="vp-aisa">${acts}</div>` : ''}</section>`;
  const ask = (cl, txt, label) => `<button type="button" class="btn sm" data-act="modal" data-n="vpNudgeCm" data-cl="${esc(cl)}" data-text="${esc(txt)}">${esc(label || 'Ask the CM')}</button>`;
  const open = (href, label) => `<a class="btn sm" href="${href}">${esc(label)}</a>`;
  const va = (href) => `<a class="cc-va" href="${href}">View all ${ic('right', 13)}</a>`;
  const card = (t, sub, body, right, cls) => `<section class="cc5 vs-c ${cls || ''}"><div class="c5-h"><div class="c5-ht"><h3>${esc(t)}</h3></div>${right ? `<div class="c5-r">${right}</div>` : ''}</div>${body}</section>`;
  const kai = (html, more) => (P.kai ? P.kai(html.replace(/\bmechanics\b/g, 'customers'), more) : ''); // same wording as the rendered names
  const row = (...xs) => `<div class="vs-row vs-r${xs.length}">${xs.join('')}</div>`;
  const seg = (k, cur, opts) => `<div class="pseg" role="tablist">${opts.map(([v, l]) => `<button type="button" role="tab" aria-selected="${cur === v}" class="${cur === v ? 'on' : ''}" data-act="vs17" data-k="${k}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;
  P.A.vs17 = (d) => { S[d.k] = d.v; };
  const tcard = (title, tb) => `<section class="vp-ps vp-ttl vs-tc">${tb.replace('<div class="tbar">', `<div class="tbar"><span class="tt"><h3 class="vp-tth">${esc(title)}</h3></span>`)}</section>`;
  // A11 status scale (pace = achieved ÷ expected by today): Ahead ≥110% · On pace 100–109% · Slightly behind 85–99% · Behind <85% · Far behind <50%; D4 tag (P.badge with its dot)
  const tag = (p) => (p >= 1.1 ? ['Ahead', 'pos'] : p >= 1 ? ['On pace', 'pos'] : p >= 0.85 ? ['Slightly behind', 'warn'] : p >= 0.5 ? ['Behind', 'crit'] : ['Far behind', 'crit']);
  const pill = (p) => { const t = tag(p); return P.badge(t[0], t[1], true); };
  // KPI card = the CM Overview card, one pattern on every card: value / comparison, then a pace word and the change in plain colour
  const kpi = (l, icon, val, cmp, cur, base, tip, proj, mk) => { const t = tag(cur / Math.max(1, base)); const M = P.vpM ? P.vpM(perKey()) : null; const pkey = mk || ({ 'Retail GMV': 'gmv', 'Partnr GMV': 'partnr', 'New customers': 'newc' })[String(l).split(' · ')[0]] || (/projection$/.test(l) ? 'proj' : ''); const prv = pkey && M ? P.vpPrev(pkey, cur, M) : P.kPrev('va-' + l, cur, { per: perKey() }); /* 8 Dec user: the foot is the change against the last period */ const word = proj ? ({ Ahead: 'Above target', 'On pace': 'On target', 'Slightly behind': 'Slightly below target' })[t[0]] || 'Below target' : t[0];
    return P.kpiCard({ l, icon, v: `${val}<small class="ov-kt">/ ${cmp}</small>`, chip: '', cmp: P.kCmp(cur, prv, perKey()), foot: [`<span class="ov-kw ${t[1] === 'crit' ? 'neg' : t[1] === 'warn' ? 'warn' : ''}">${word}</span>`, `<span class="ov-kchg" title="${esc(tip || '')}">${P.dl(P.chg(cur, base))}</span>`] }).replace('cc5 c5-kpi s3', 'cc5 c5-kpi ov-k'); };
  const kpis = (...cards) => `<section class="vp-pulse ov"><div class="vp-k4">${cards.join('')}</div></section>`;
  const stat3 = (xs, bx) => `<div class="vs-s3${bx ? ' bx' : ''}">${xs.map(([l, v, cls]) => `<div><span>${esc(l)}</span><b class="num ${cls || ''}">${v}</b></div>`).join('')}</div>`;
  const ter = (o) => `#/vpanalytics?tab=territory${Object.keys(o).filter((k) => o[k]).map((k) => `&${k}=${encodeURIComponent(o[k])}`).join('')}`;
  // product pictures: the same library as the CM Overview's top-selling list
  const IMG = (k) => k.img || (k.cat === 'lub' ? (k.brand === 'Partnr' ? 'partnr-oil.webp' : 'oil10w30.webp') : k.cat === 'flt' ? 'oilFilter.webp' : k.cat === 'brk' ? (/disc/i.test(k.name) ? 'discPads.webp' : 'brake-shoe.webp') : k.cat === 'trn' ? 'chain-kit.webp'
    : k.cat === 'ele' ? (/batter/i.test(k.name) ? 'battery.svg' : 'spark-plug.svg') : k.cat === 'cab' ? (/mirror/i.test(k.name) ? 'mirror.svg' : 'cable.svg') : /chain/i.test(k.name) ? 'chain-kit.webp' : 'engine-part.svg');
  // A12 change ramp: ≤ −10% · −10 to −2% · ±2% (no change) · +2 to +10% · ≥ +10%
  const ramp = (r) => (r <= -0.1 ? '#e3827a' : r < -0.02 ? '#f4b6af' : r <= 0.02 ? '#e6e9ef' : r < 0.1 ? '#a3dcc0' : '#5cb88e');
  const pic = (x) => `<img src="assets/${esc(IMG(x))}" alt="" loading="lazy">`;

  /* ---------- scope: header filters + the territory path ---------- */
  const scope = (R) => { const N = P.vpNat(); const f = P.S.f || {}; const q = (R && R.q) || {};
    const cf = [].concat(f.cluster || []).filter(Boolean); const ci = [].concat(f.city || []).filter(Boolean).map((x) => ((D.cities || []).find((z) => z.id === x) || {}).name || x); const st = [].concat(f.store || []).filter(Boolean).map((x) => ((D.stores || []).find((z) => z.id === x) || {}).name || x);
    let cls = N.cl.filter((c) => !cf.length || cf.includes(c.id)); if (q.cl) cls = cls.filter((c) => c.id === q.cl);
    const ses = []; cls.forEach((c) => (c.list || []).forEach((s) => { if (ci.length && !ci.includes(s.city)) return; if (st.length && !st.includes(s.store)) return; if (q.dcity && s.city !== q.dcity) return; if (q.dstore && s.store !== q.dstore) return; ses.push({ s, c }); }));
    return { N, cls, ses, q, narrowed: !!(ci.length || st.length || q.dcity || q.dstore), el: N.V.el, md: N.V.md, T: N.V.T }; };
  const ratio = (k) => { if (k === 'gmv') return 1; const tg = (x) => sum(D.ses || [], (s) => (s.target || {})[x] || 0); const g = tg('gmv'); return g ? tg(k) / g : 0; };
  const totals0 = (sc) => { const { cls, ses, el, md } = sc; const whole = !sc.narrowed;
    const k = (c) => (whole ? 1 : sum(ses.filter((x) => x.c === c), (x) => x.s.gmv) / Math.max(1, c.gmv));
    const gmv = whole ? sum(cls, (c) => c.gmv) : sum(ses, (x) => x.s.gmv); const bf = P.tgtBuf ? P.tgtBuf() : 1; /* 7 Dec: SE targets carry the 15% buffer, so units divide it out (cluster targets do) */ const exp = whole ? sum(cls, (c) => c.exp) : sum(ses, (x) => x.s.tgt) / bf; const month = whole ? sum(cls, (c) => c.month) : sum(ses, (x) => x.s.month) / bf; const prev = whole ? sum(cls, (c) => c.prev) : sum(ses, (x) => x.s.prev);
    const partnr = sum(cls, (c) => c.partnr * k(c)); const orders = whole ? sum(cls, (c) => c.orders) : sum(ses, (x) => x.s.orders); const newc = sum(cls, (c) => (c.newc || 0) * k(c));
    const proj = gmv / Math.max(0.5, el) * md; const xs = exp / Math.max(1, month);
    const T = (key, act) => ({ act, month: month * ratio(key), exp: month * ratio(key) * xs });
    return { gmv, exp, month, prev, partnr, orders, newc, proj, projPct: proj / Math.max(1, month), pace: gmv / Math.max(1, exp), ach: gmv / Math.max(1, month), expShare: xs, ses: ses.length, on: ses.filter((x) => P.vpOnPace(x.s.pace)).length,
      m: { gmv: T('gmv', gmv), partnr: T('partnr', partnr), orders: T('orders', orders), newc: T('newc', newc) } }; };
  const METRIC = { gmv: ['Retail GMV', L], partnr: ['Partnr GMV', L], orders: ['Orders', n0], newc: ['New customers', n0] };

  /* ---------- levels ---------- */
  const LV = { cluster: ['Clusters', 'Cluster', (x) => x.c.id, (x) => x.c.name, (x) => x.c.cm], city: ['Cities', 'City', (x) => x.s.city, (x) => x.s.city, (x) => x.c.name], store: ['Dark stores', 'Dark store', (x) => x.s.store, (x) => x.s.store, (x) => x.s.city], se: ['SEs', 'SE', (x) => x.s.id, (x) => x.s.name, (x) => x.s.store] };
  const low = (lv) => (lv === 'se' ? 'SEs' : LV[lv][0].toLowerCase());
  const group0 = (sc, lv) => { const m = new Map(); const D0 = LV[lv]; /* field figures per unit below */ sc.ses.forEach((x) => { const k = D0[2](x); if (!m.has(k)) m.set(k, { id: k, name: D0[3](x), owner: D0[4](x), c: x.c, xs: [] }); m.get(k).xs.push(x.s); });
    return [...m.values()].map((g) => { const bf = P.tgtBuf ? P.tgtBuf() : 1; /* 7 Dec: divide the SE target buffer out, as the cluster target does */ const gmv = sum(g.xs, (s) => s.gmv), exp = sum(g.xs, (s) => s.tgt) / bf, month = sum(g.xs, (s) => s.month) / bf, prev = sum(g.xs, (s) => s.prev), orders = sum(g.xs, (s) => s.orders); const proj = gmv / Math.max(0.5, sc.el) * sc.md;
      const whole = lv === 'cluster' && !sc.narrowed; const c = g.c; const oShare = orders / Math.max(1, sum(c.list || [], (x) => x.orders));
      const fld = { on: g.xs.filter((x) => x.duty === 'on').length, brk: g.xs.filter((x) => x.duty === 'brk').length, notin: g.xs.filter((x) => x.duty === 'notin').length, leave: g.xs.filter((x) => x.duty === 'leave').length,
        idle: g.xs.filter((x) => x.idle).length, fair: g.xs.filter((x) => x.fairRisk).length, db: sum(g.xs, (x) => x.driveby) / Math.max(1, g.xs.length), flagged: g.xs.filter((x) => (x.flags || []).length).length,
        hb: { green: g.xs.filter((x) => x.band === 'healthy').length, yellow: g.xs.filter((x) => x.band === 'watch').length, red: g.xs.filter((x) => x.band === 'risk').length, new: g.xs.filter((x) => x.band === 'new').length },
        ot: Math.round((c.ordersToday || 0) * oShare), pushes: whole ? +c.pushes || 0 : null, pushed: whole ? +c.pushed || 0 : null, att: whole ? c.prevAtt : null };
      return Object.assign(g, fld, { gmv, exp, month, prev, orders, n: g.xs.length, on: g.xs.filter((s) => P.vpOnPace(s.pace)).length, /* 8 Dec: the one on-pace rule */ pace: gmv / Math.max(1, exp), proj, projPct: proj / Math.max(1, month), growth: prev ? gmv / prev - 1 : null, aov: gmv / Math.max(1, orders), opse: orders / Math.max(1, g.xs.length) }); }).filter((g) => g.month > 0); };
  // VP-03 drill ends at the SE: a dark store opens its SEs in the SEs module, already filtered (7 Dec user: OK; one SE directory)
  /* ---------- page-wide period and level (7 Dec user: "the filter should be global for the page and sections should change"; "a global switcher between clusters / cities / dark stores") ----------
     Targets are monthly and split into daily and weekly targets: a week's target = month target × 7 ÷ days in the month, a day's = month ÷ days.
     Expected by now within the period follows the time gone. Sales for a period are the month's sales × the period's share of the daily curve (each cluster leans a little). Projections stay month-end. */
  const perKey = () => (['today', 'week', 'month'].includes(S.per) ? S.per : 'month');
  const PERL = { today: 'Today', week: 'This week', month: 'This month' }; const PERK = { today: 'Today', week: 'Week', month: 'Month' };
  const gLv = () => (['cluster', 'city', 'store'].includes(S.glv) ? S.glv : 'cluster');
  const perBase = (el) => { const k = perKey(); if (k === 'month') return 1; const dayN = Math.ceil(el); const w = Array.from({ length: dayN }, (_, i) => (i === dayN - 1 ? el - Math.floor(el) || 1 : 1) * (0.85 + (hs('d' + i) % 30) / 100)); const tw = sum(w); return sum(w.slice(-(k === 'today' ? 1 : 7))) / Math.max(1e-9, tw); };
  const perF = (sc) => { const k = perKey(); if (k === 'month') return null; const fr = sc.el - Math.floor(sc.el) || 1; const days = k === 'today' ? 1 : 7; const base = perBase(sc.el);
    return { k, tF: days / sc.md, eF: (k === 'today' ? fr : Math.min(7, 6 + fr)) / sc.md, cf: (c) => base * (0.88 + (hs(((c && c.id) || '') + k) % 24) / 100) }; };
  const totals = (sc) => { const t = totals0(sc); const p = perF(sc); if (!p) return Object.assign(t, { per: 'month' });
    const per = sc.cls.map((c) => [sc.narrowed ? sum(sc.ses.filter((x) => x.c === c), (x) => x.s.gmv) : c.gmv, p.cf(c)]); const F = sum(per, (a) => a[0] * a[1]) / Math.max(1, sum(per, (a) => a[0]));
    const m = {}; Object.keys(t.m).forEach((k) => { m[k] = { act: t.m[k].act * F, month: t.m[k].month * p.tF, exp: t.m[k].month * p.eF }; });
    return Object.assign({}, t, { gmv: t.gmv * F, partnr: t.partnr * F, orders: t.orders * F, newc: t.newc * F, prev: t.prev * F, month: t.month * p.tF, exp: t.month * p.eF, pace: t.gmv * F / Math.max(1, t.month * p.eF), ach: t.gmv * F / Math.max(1, t.month * p.tF), expShare: p.eF / p.tF, m, per: p.k, monthTarget: t.month }); };
  // 8 Dec (one source of numbers): the Analytics totals are the reference for the four target KPIs on every VP page (mod-vpmetrics.js reads them)
  P.vpTot = (per) => { const o = S.per; if (per) S.per = per; try { return totals(scope({ q: {} })); } finally { S.per = o; } };
  const group = (sc, lv) => { const gs = group0(sc, lv); const p = perF(sc); if (!p) return gs;
    return gs.map((g) => { const f = p.cf(g.c); const mo = g.month; return Object.assign(g, { gmv: g.gmv * f, orders: g.orders * f, prev: g.prev * f, month: mo * p.tF, exp: mo * p.eF, pace: g.gmv * f / Math.max(1, mo * p.eF), opse: g.opse * f, monthTarget: mo }); }); };
  // the two page-wide switches, placed on the tab line next to the page filters (see mvF)
  const gctl = () => { const R = P.R || {}; const t = (R.q && R.q.tab) || 'overview'; if (!['overview', 'territory', 'drivers'].includes(t)) return '';
    return `${seg('per', perKey(), [['today', 'Today'], ['week', 'Week'], ['month', 'Month']])}`; }; /* 9 Dec: the level switch moved into the territory card; the header has the filters */
  const terrHref = (lv, g) => `#/vpterr/${encodeURIComponent(lv === 'cluster' ? g.c.id : g.id)}?lv=${lv}`;
  const hrefOf = (sc, lv, g) => (lv === 'se' ? `#/vpse/${encodeURIComponent(g.id)}` : lv === 'store' ? `#/vpteam?tab=ses&sestore=${encodeURIComponent(g.id)}` : ter({ cl: lv === 'cluster' ? g.id : (sc.q.cl || g.c.id), dcity: lv === 'city' ? g.id : lv === 'store' ? (g.xs[0] || {}).city : sc.q.dcity, dstore: lv === 'store' ? g.id : '' }));
  const avgOf = (gs) => ({ opse: sum(gs, (g) => g.orders) / Math.max(1, sum(gs, (g) => g.n)), aov: sum(gs, (g) => g.gmv) / Math.max(1, sum(gs, (g) => g.orders)), pace: sum(gs, (g) => g.gmv) / Math.max(1, sum(gs, (g) => g.exp)) });
  const why = (g, avg) => (g.opse < avg.opse * 0.93 ? 'fewer orders per SE' : g.aov < avg.aov * 0.93 ? 'smaller orders' : g.growth != null && g.growth < -0.03 ? 'sales falling on last month' : 'a big target for its size');
  const whyUp = (g, avg) => (g.opse > avg.opse * 1.05 ? 'more orders per SE' : g.aov > avg.aov * 1.05 ? 'bigger orders' : g.growth != null && g.growth > 0.03 ? 'sales growing on last month' : 'steady orders');

  /* ---------- leaderboard: top and bottom at one level, ranked by pace (sales against expected by today) ---------- */
  const board = (sc, lv, opts) => { const gs = group(sc, lv).sort((a, b) => b.pace - a.pace); if (gs.length < 2) return ''; const avg = avgOf(gs);
    const mx = Math.max(1.2, ...gs.map((g) => g.pace)); const w = (p) => `${Math.min(100, p / mx * 100).toFixed(1)}%`; const mk100 = `${(1 / mx * 100).toFixed(1)}%`;
    const fmt = lv === 'se' ? (v) => P.inr(v, { k: 1 }) : L;
    const line = (g, r) => { const up = g.pace >= 1; return `<a class="vs-lbr" href="${hrefOf(sc, lv, g)}"><em class="rk-m ${r <= 3 ? 'rk-' + r : ''}">${r}</em><span class="vs-lbn"><b>${esc(g.name)}</b><small>${esc(lv === 'cluster' ? g.owner : `${g.owner} · ${up ? whyUp(g, avg) : why(g, avg)}`)}</small></span><span class="vs-lbb"><i style="width:${w(g.pace)}"></i><u style="left:${mk100}"></u></span><span class="num vs-lbs">${fmt(g.gmv)}</span><b class="num vs-lbv ${g.pace < 0.85 ? 'neg' : g.pace < 1 ? 'warn' : ''}">${pc(g.pace)}</b></a>`; };
    const right = opts.switch ? seg('lb', lv, [['cluster', 'Clusters'], ['city', 'Cities'], ['store', 'Dark stores'], ['se', 'SEs']]) : '';
    const bot = gs[gs.length - 1]; const top = gs[0];
    const ai = `<b>${esc(top.name)}</b> leads at <b>${pc(top.pace)}</b> of plan, mostly because of ${whyUp(top, avg)}; <b>${esc(bot.name)}</b> is last at <b>${pc(bot.pace)}</b>, mostly because of ${why(bot, avg)}.`;
    return card(opts.title || 'Ranking by pace', '', `<div class="vs-lbt"><span>#</span><span>${esc(LV[lv][1])}</span><span>Pace to target (line = 100%)</span><span class="num">Sold</span><span class="num">Pace</span></div><div class="vs-lb1">${gs.map((g, i) => line(g, i + 1)).join('')}</div>`, `${kai(ai, lv === 'se' ? '#/sedir' : ter({}))}${right}`, 'vs-lbc'); };

  /* ---------- plan vs actual: one progress bar per cluster, the tick is expected by today ---------- */
  const planRows = (sc, mk) => { const rr = ratio(mk); const fmt = METRIC[mk][1];
    const per = sc.cls.map((c) => { const k = sc.narrowed ? sum(sc.ses.filter((x) => x.c === c), (x) => x.s.gmv) / Math.max(1, c.gmv) : 1; const act = (mk === 'gmv' ? c.gmv : mk === 'partnr' ? c.partnr : mk === 'orders' ? c.orders : c.newc || 0) * k; return { c, act, exp: c.exp * k * rr, month: c.month * k * rr }; }).filter((x) => x.month > 0).sort((a, b) => a.act / a.exp - b.act / b.exp);
    return `<div class="vs-pv"><div class="vs-pvh"><span>Cluster</span><span>Sold so far against the month target</span><span class="num">Sold / target</span><span class="num">Pace</span></div>${per.map((x) => `<a class="vs-pvr" href="${ter({ cl: x.c.id })}"><span><b>${esc(x.c.name)}</b><small>${esc(x.c.cm)}</small></span>${P.prog(x.act / Math.max(1, x.month), { marker: x.exp / Math.max(1, x.month), title: `Expected by today: ${fmt(x.exp)}` })}<span class="num">${fmt(x.act)} <em>/ ${fmt(x.month)}</em></span>${pill(x.act / Math.max(1, x.exp))}</a>`).join('')}</div>`; };

  /* 7 Dec audit: one bar per real working date (Sundays off) up to today, today a part-day; the old hash ('d' + i) rose by the same step every day */
  const daily = (t, el) => { void el; const nw = D.now; const ds = []; for (let d = 1; d <= nw.getDate(); d++) { if (new Date(nw.getFullYear(), nw.getMonth(), d).getDay() !== 0) ds.push(d); }
    const dip = ds.length > 3 ? ds[1 + (hs('vpdip' + nw.getMonth()) % (ds.length - 2))] : -1; /* 9 Dec user: most days near or above plan, one clear dip, today so far */ const w = ds.map((d, i) => (i === ds.length - 1 ? (D.dayProgress || 0.6) : 1) * (d === dip ? 0.74 : 1 + (hs(d * 7919 + 'vpday') % 7) / 100)); const tw = sum(w); const out = w.map((x) => t.gmv * x / tw); out.dates = ds; return out; };

  /* =================== Tab 1 · Overview =================== */
  function overview(N0, R) {
    const sc = scope(R); const t = totals(sc); const { el, md } = sc; const mon = MON();
    const cls = sc.cls.slice().sort((a, b) => a.pace - b.pace); const behind = cls.filter((c) => c.proj < c.month);
    const k1 = P.vpKpi && P.vpM ? kpis(...['gmv', 'partnr', 'newc', 'uniq'].map((k2) => P.vpKpi(k2, { M: P.vpM(perKey()) }))) /* 9 Dec user (approved): one KPI row, the four targets */ : kpis(
      kpi(`Retail GMV · ${PERK[perKey()]}`, 'rupee', L(t.gmv), L(t.month), t.gmv, t.exp, `Against expected by now (${L(t.exp)})`),
      kpi(`${mon} projection`, 'trendup', L(t.proj), L(t.monthTarget || t.month), t.proj, t.monthTarget || t.month, `Against the month target (${L(t.monthTarget || t.month)})`, true),
      kpi(`Partnr GMV · ${PERK[perKey()]}`, 'box', L(t.partnr), L(t.m.partnr.month), t.partnr, t.m.partnr.exp, `Against expected by now (${L(t.m.partnr.exp)})`),
      kpi(`New customers · ${PERK[perKey()]}`, 'userplus', n0(t.newc), n0(t.m.newc.month), t.newc, t.m.newc.exp, `Against expected by now (${n0(t.m.newc.exp)})`));
    const w = behind[0];
    // the button names the cluster, not the CM's first name (user: "whose Ravi?")
    const ai = strip(t.proj < (t.monthTarget || t.month) ? `${mon} heads for <b>${L(t.proj)}</b> (${pc(t.projPct)} of target), mostly because <b>${esc(w ? w.name : '')}</b>${behind[1] ? ` and <b>${esc(behind[1].name)}</b>` : ''} ${behind[1] ? 'are' : 'is'} furthest behind pace.` : `${mon} heads for <b>${L(t.proj)}</b>, above the ${L(t.monthTarget || t.month)} target.`,
      (w ? ask(w.id, `${w.name} is forecast ${L(w.month - w.proj)} short of target. What is the plan to close it this week?`, `Ask ${w.name} CM`).replace('class="btn sm"', `class="btn sm" title="Message ${esc(w.cm)}, CM of ${esc(w.name)}"`) : '')); /* 9 Dec: Territories is part of this page now */
    const dm = S.dm === 'partnr' ? 'partnr' : 'gmv'; const t0 = totals0(sc); const ddG = daily(t0, el); const kP = dm === 'partnr' ? t0.partnr / Math.max(1, t0.gmv) : 1; const ddAll = ddG.map((v) => v * kP); ddAll.dates = ddG.dates; const dd = perKey() === 'month' ? ddAll : ddAll.slice(-7); const off = ddAll.length - dd.length; const plan = (dm === 'partnr' ? t0.m.partnr.month : (t.monthTarget || t.month)) / md; const last7 = dd.slice(-7); const avg7 = sum(last7) / Math.max(1, last7.length); const below = dd.filter((v) => v < plan).length;
    const lvG = gLv(); const gL = group(sc, lvG); const avgL = avgOf(gL); const wL = gL.slice().sort((a, b) => (a.gmv - a.exp) - (b.gmv - b.exp))[0];
    const prog = card('Progress to target', 'Retail GMV sold against the target', `<div class="vs-prog">${P.gauge(t.ach, pc(t.ach), `of ${L(t.month)}`, '', t.expShare)}${stat3([['Sold so far', L(t.gmv)], ['Expected by now', L(t.exp)], ['Month projection', L(t.proj), t.projPct < 0.97 ? 'neg' : '']])}</div>`,
      kai(wL && wL.gmv < wL.exp ? `<b>${esc(wL.name)}</b> is holding progress back most: <b>${L(wL.exp - wL.gmv)}</b> behind its target ${perKey() === 'today' ? 'today' : 'so far'}, mostly because of ${esc(why(wL, avgL))}. ${esc(wL.owner)} owns it.` : `Every ${LV[lvG][1].toLowerCase()} is at or ahead of its target.`, wL ? terrHref(lvG, wL) : ''));
    const dmL = dm === 'partnr' ? 'Partnr GMV' : 'Retail GMV'; void below; void cls; const days = card('Sales by day', '', `<div class="vs-ch vs-chc">${P.vbars({ h: 240, fmt: (v) => P.inr(v, { k: 1 }), label: `${dmL} by day against plan`, vl: dmL, target: { v: plan, l: 'Plan a day' }, items: dd.map((v, i0) => { const i = i0 + off; const today = i === ddAll.length - 1; return { l: `${ddAll.dates[i]} ${mon.slice(0, 3)}`, tl: `${ddAll.dates[i]} ${mon}${today ? ' (so far)' : v < plan ? ' · below target' : ''}`, v, c: v >= plan || today ? PAL.primary : PAL.mid }; }), key: [{ l: 'At or above plan', c: PAL.primary }, { l: 'Below plan', c: PAL.mid }] })}</div>`, seg('dm', dm, [['gmv', 'Retail GMV'], ['partnr', 'Partnr GMV']])); /* 9 Dec user (approved): Retail / Partnr switch; below-plan days light blue, not red */
    const mk = METRIC[S.pm] ? S.pm : 'gmv'; const m = t.m[mk]; const rr0 = ratio(mk); const fmt0 = METRIC[mk][1];
    const actOf = (g) => (mk === 'gmv' ? g.gmv : mk === 'orders' ? g.orders : (mk === 'partnr' ? g.gmv * (g.c.partnr / Math.max(1, g.c.gmv)) : (g.c.newc || 0) * g.gmv / Math.max(1, g.c.gmv)));
    const tp = gL.map((g) => ({ g, act: actOf(g), month: g.month * rr0, exp: g.exp * rr0 })).sort((a, b) => a.act / Math.max(1, a.exp) - b.act / Math.max(1, b.exp)); const nb = tp.filter((x) => x.act < x.exp).length;
    const tRows = `<div class="vs-pv"><div class="vs-pvh"><span>${esc(LV[lvG][1])}</span><span>Sold against the ${perKey() === 'month' ? 'month' : PERL[perKey()].toLowerCase()} target</span><span class="num">Sold / target</span><span class="num">Pace</span></div>${tp.slice(0, 8).map((x) => `<a class="vs-pvr" href="${terrHref(lvG, x.g)}"><span><b>${esc(x.g.name)}</b><small>${esc(x.g.owner || '')}</small></span>${P.prog(x.act / Math.max(1, x.month), { marker: x.exp / Math.max(1, x.month), title: `Expected by now: ${fmt0(x.exp)}` })}<span class="num">${fmt0(x.act)} <em>/ ${fmt0(x.month)}</em></span>${pill(x.act / Math.max(1, x.exp))}</a>`).join('')}</div>${tp.length > 8 ? `<p class="vs-more">Weakest 8 of ${n0(tp.length)} ${low(lvG)}; the rest are on Territories</p>` : ''}`;
    const pva = card(`Target progress by ${LV[lvG][1].toLowerCase()}`, 'Sold against target; the tick is expected by today', `${stat3([['Sold so far', fmt0(m.act), m.act < m.exp * 0.97 ? 'neg' : ''], ['Expected by now', fmt0(m.exp)], [`${perKey() === 'month' ? 'Month' : PERL[perKey()]} target`, fmt0(m.month)]], true)}${tRows}`,
      `${tp[0] ? kai(`<b>${nb} of ${tp.length}</b> ${low(lvG)} are behind; <b>${esc(tp[0].g.name)}</b> is furthest behind, mostly because of ${why(tp[0].g, avgL)}.`, '#/vpanalytics?tab=territory') : ''}${seg('pm', mk, Object.keys(METRIC).map((k) => [k, METRIC[k][0]]))}`);
    const bw = bestWorst(sc, lvG);
    const pm = prodMix(sc, t);
    const skus = `<div class="ov vs-ovw">${card('Top SKUs by sales', 'Retail GMV by SKU', `<div class="ov-sku">${pm.items.slice(0, 5).map((x) => { const sw = topSeller(sc, x); return `<a href="#/vpproducts">${pic(x)}<span class="nm"><b>${esc(x.name)}</b><small class="vs-kv"><span>Top ${esc(LV[gLv()][1].toLowerCase())}</span> ${esc(sw.where)}${sw.se ? ` · <span>Top SE</span> ${esc(sw.se)}` : ''}</small></span><span class="v vs-kvr"><span><small>Sales</small> <b class="num">${L(x.gmv)}</b></span><span><small>Share</small> <b class="num vs-kvs">${pc(x.gmv / Math.max(1, t.gmv), 1)}</b></span></span></a>`; }).join('')}</div>`, `${pm.items[0] ? kai(`<b>${esc(pm.items[0].name)}</b> sells most, <b>${pc(pm.items[0].gmv / Math.max(1, t.gmv), 1)}</b> of retail GMV, mostly in ${esc(topSeller(sc, pm.items[0]).where)}.`, '#/vpproducts') : ''}${va('#/vpproducts')}`)}</div>`;
    const cm = campMix(sc, t); const cr = cm.rows.slice(0, 4); const cmx = Math.max(1, ...cr.map((x) => x.g)); const share = cm.gmv / Math.max(1, t.gmv);
    const best = cr.slice().sort((a, b) => b.o / Math.max(1, b.r) - a.o / Math.max(1, a.r))[0]; const lag = cr.find((x) => x.c.status === 'Live' && (x.T.pace || 0) < 1);
    const camp = card('Campaign sales', 'Share of retail GMV from campaign orders', `<div class="vs-cg vs-cg2"><div class="vs-cgd">${P.donut({ size: 184, parts: [{ l: 'Campaign orders', v: cm.gmv, c: PAL.primary }, { l: 'Other orders', v: Math.max(0, t.gmv - cm.gmv), c: '#dde6f8' }], center: pc(share), sub: 'of retail GMV', label: 'Share of retail GMV from campaigns', fmt: L })}${P.chartKey([{ l: 'Campaign orders', c: PAL.primary }, { l: 'Other orders', c: '#dde6f8' }])}</div>
      <div class="vs-cgb">${cr.map((x) => `<a class="vs-cgr" href="#/vpcampaigns?tab=sales"><span class="vs-cgn"><b>${esc(x.c.name)}</b>${x.c.status === 'Live' ? pill(x.T.pace || 0) : P.badge(esc(x.c.status), '', true)}</span><span class="vs-cgt"><span class="vs-cgbar"><i style="width:${Math.max(2, x.g / cmx * 100).toFixed(1)}%"></i></span><b class="num">${L(x.g)}</b></span></a>`).join('')}</div></div>`,
      `${best ? kai(`Campaigns brought <b>${L(cm.gmv)}</b>, <b>₹${(cm.gmv / Math.max(1, cm.spent)).toFixed(1)}</b> of campaign-order sales for every ₹1 spent. <b>${esc(best.c.name)}</b> works best, mostly because <b>${pc(best.o / Math.max(1, best.r))}</b> of reached shops ordered${lag && lag !== best ? `; <b>${esc(lag.c.name)}</b> is behind because fewer reached shops ordered` : ''}.`, '#/vpcampaigns?tab=sales') : ''}${va('#/vpcampaigns?tab=sales')}`);
    void bw; void pva; /* 9 Dec user (approved): Top clusters by pace, Needs your attention, Target progress by cluster and the Territories tab are one card now */
    return `${k1}${ai}${row(prog, days)}${P.vpDriversCard ? P.vpDriversCard() : ''}${perfBlock(sc)}${trendCard(sc)}${row(skus, camp)}${oppsAi()}`; // 8 Dec UX fix (B22): Sales drivers under Progress to target
  }

  /* Best and worst (7 Dec user: "this is the module where I should know who is doing the best and the worst… and exactly what should I do: nudge / campaign") */
  const bestWorst = (sc, lv) => { const gs = group(sc, lv).filter((g) => g.exp > 0); if (gs.length < 2) return ''; const avg = avgOf(gs); const srt = gs.slice().sort((a, b) => b.pace - a.pace); const n = Math.min(5, Math.floor(srt.length / 2));
    const own = (g) => (lv === 'cluster' ? `CM ${g.owner || ''}` : g.owner || ''); const bh = srt.filter((g) => g.pace < 1); const wl = bh.slice(-n).reverse();
    // 7 Dec user: a professional header, a line that says what the section shows; the attention card says why each one is behind; one Create campaign for the list, not one per row
    const line = (g, up) => `<div class="vs-bwr" data-act="go" data-href="${terrHref(lv, g)}" role="link" tabindex="0"><span class="vs-bwn"><b>${esc(g.name)}</b><small>${up ? `${esc(own(g))} · ${esc(whyUp(g, avg))}` : `<span class="neg">${L(Math.max(0, g.exp - g.gmv))} behind</span> · ${esc(why(g, avg))}`}</small></span><span class="num vs-bws">${L(g.gmv)}<small> / ${L(g.month)}</small></span>${pill(g.pace)}</div>`;
    const best = card(`Top ${low(lv)} by pace`, 'Sales against the target expected by today', `<div class="vs-bw">${srt.slice(0, n).map((g) => line(g, true)).join('')}</div>`, kai(`<b>${esc(srt[0].name)}</b> leads at <b>${pc(srt[0].pace)}</b> of pace, mostly because of ${whyUp(srt[0], avg)}; worth asking its CM what to copy elsewhere.`, ''));
    const worst = card('Needs your attention', `${LV[lv][0]} furthest behind target pace, and why`, wl.length ? `<div class="vs-bw">${wl.map((g) => line(g, false)).join('')}</div>` : `<p class="vp-mu">Every ${esc(LV[lv][1].toLowerCase())} is at or ahead of its target.</p>`, wl.length ? kai(`<b>${esc(wl[0].name)}</b> needs you most: <b>${pc(wl[0].pace)}</b> of pace, mostly because of ${why(wl[0], avg)}.`, '') + `<a class="btn sm" href="#/vpcampnew?cl=${encodeURIComponent([...new Set(wl.map((g) => g.c.id))].join(','))}">Create campaign</a>` : '', 'vs-att');
    return row(best, worst); };
  // who sells a SKU the most: the cluster (or city / dark store) and SE with the biggest share of it (spread from each unit's own sales; the prototype has no SKU-by-SE log)
  const topSeller = (sc, x) => { const lv = gLv(); const gs = group(sc, lv).filter((g) => g.gmv > 0).sort((a, b) => b.gmv - a.gmv); const g = gs[hs(x.id || x.name) % Math.min(3, gs.length || 1)] || { name: '', xs: [] }; const ses = (g.xs || []).slice().sort((a, b) => b.gmv - a.gmv); const se = ses[hs((x.id || x.name) + 's') % Math.min(3, ses.length || 1)];
    return { where: g.name || 'India', se: se ? se.name : '' }; };

  /* 9 Dec user (approved): one card for every unit's pace to target, Table or Map, at the level picked in the card (Clusters · Cities · Dark stores).
     It replaces Top clusters by pace, Needs your attention, Target progress by cluster, Target pace by cluster, Gap to target and All clusters. */
  const perfBlock = (sc) => { const lv = gLv(); const gs = group(sc, lv); if (!gs.length) return ''; const PL = PERL[perKey()]; const nd = drvX(sc.ses.map((x) => x.s)); const unit = low(lv);
    const view = S.tv === 'map' ? 'map' : 'table';
    const ctl = `<div class="vs-pbc">${seg('glv', lv, [['cluster', 'Clusters'], ['city', 'Cities'], ['store', 'Dark stores']])}${seg('tv', view, [['table', 'Table'], ['map', 'Map']])}</div>`;
    const title = `Performance by ${LV[lv][1].toLowerCase()}`;
    if (view === 'map') return mapPanel(sc, lv, ctl, title);
    const cols = [
      { k: 'name', l: LV[lv][1], v: (g) => g.name, r: (g) => `<b>${esc(g.name)}</b><small>${esc(g.owner || '')}</small>` },
      { k: 'n', l: 'SEs', num: 1, v: (g) => g.n, r: (g) => n0(g.n) },
      { k: 'ach', l: `Sold · ${PL.toLowerCase()}`, v: (g) => g.gmv / Math.max(1, g.month), r: (g) => `<span class="vs-ach">${P.prog(g.gmv / Math.max(1, g.month), { marker: g.exp / Math.max(1, g.month), title: `Expected by now: ${L(g.exp)}` })}<span class="num">${L(g.gmv)} <em>of ${L(g.month)}</em></span></span>` },
      { k: 'pace', l: 'Pace', v: (g) => g.pace, r: (g) => pill(g.pace) },
      { k: 'gap', l: 'Behind', tip: 'Behind the target expected by today', num: 1, v: (g) => g.gmv - g.exp, r: (g) => { const dd = g.gmv - g.exp; return dd < 0 ? `<span class="neg">${L(-dd)}</span>` : '<span class="vp-mu">None</span>'; } },
      { k: 'proj', l: 'Projection', num: 1, v: (g) => g.projPct, r: (g) => `${L(g.proj)}<small>${pc(g.projPct)} of target</small>` },
      { k: 'why', l: 'Holding it back', v: (g) => g.pace, r: (g) => (g.pace >= 1 ? '<span class="vp-mu">Nothing stands out</span>' : P.badge(wdOf(g, nd).replace(/^./, (c) => c.toUpperCase()), 'warn', true)) },
      { k: 'act', l: '', nosort: 1, v: () => 0, r: (g) => `<button type="button" class="vs-cta" data-stop="1" data-act="modal" data-n="vpNudgeCm" data-cl="${esc(g.c.id)}" data-text="${esc(`${g.name} is at ${pc(g.pace)} of pace. What is the plan this week?`)}" title="Contact ${esc(g.c.cm)}, CM of ${esc(g.c.name)}" aria-label="Contact CM ${esc(g.c.cm)}">${ic('msg')}</button>` },
    ];
    return `<section class="vp-ps vp-ttl vs-tc vs-pb">${P.table({ id: 'vs17-t3-' + lv, title: `<h3 class="vp-tth">${esc(title)}</h3>`, tools: ctl, rows: gs, cols, search: (g) => `${g.name} ${g.owner || ''}`, ph: `Search ${unit}`, sort: { k: 'pace', d: 1 }, rowGo: (g) => terrHref(lv, g), noCols: true, exportIcon: true, pageSize: 10 })}</section>`; };
  /* 9 Dec user (approved): Weekly pace trend as a line per territory with a territory dropdown; pace = sales against the target expected by the end of each week.
     Earlier weeks are prototype figures around today's pace (the prototype keeps no weekly log). */
  const trendCard = (sc) => { const cls = sc.cls; if (!cls.length) return ''; const pick = cls.find((c) => c.id === S.wt) || null; const nW = 8;
    const wkStart = (k) => { const d = new Date(D.now); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) - 7 * (nW - 1 - k)); return d; };
    const labels = Array.from({ length: nW }, (_, k) => { const d = wkStart(k); return k === nW - 1 ? 'This week' : `${d.getDate()} ${d.toLocaleString('en-GB', { month: 'short' })}`; });
    const serOf = (id, now) => Array.from({ length: nW }, (_, k) => { if (k === nW - 1) return now; const drift = (nW - 1 - k) * (((hs(id + 'dr') % 7) - 3) / 250); const wob = ((hs(id + 'w' + k) % 7) - 3) / 100; return Math.max(0.45, now - drift + wob); });
    const natP = totals0(sc).pace; const all = cls.length === 7 ? 'All India' : 'Selected clusters';
    const series = pick ? [{ l: pick.name, v: serOf(pick.id, pick.pace), c: PAL.hi, dots: 1 }, { l: all, v: serOf('india', natP), c: '#9db7ec', dash: 1 }] : [{ l: all, v: serOf('india', natP), c: PAL.hi, dots: 1 }];
    const opts = [['', all]].concat(cls.map((c) => [c.id, c.name]));
    const dd = P.ddF ? P.ddF('vs-wt', 'Territory', opts, pick ? pick.id : '', 'vs17Wt', { on: !!pick }) : '';
    const v = series[0].v; const ch = v[nW - 1] - v[nW - 2];
    const lo = Math.min(0.6, ...series.flatMap((s) => s.v)) - 0.05, hi = Math.max(1.2, ...series.flatMap((s) => s.v)) + 0.05;
    const ln = P.line ? P.line({ w: 1100, h: 260, labels, skipLabel: typeof innerWidth === 'number' && innerWidth < 700 ? 2 : 1, series, target: 1, targetL: 'Plan', fmt: (x) => pc(x), min: Math.floor(lo * 10) / 10, max: Math.ceil(hi * 10) / 10 }) : '';
    return card('Weekly pace trend', '', `<div class="vs-ch vs-chc vs-wtl">${ln}</div>${P.chartKey(series.map((s) => ({ l: s.l, c: s.c })).concat([{ l: 'Plan (100%)', c: '#8a96b3' }]))}`,
      `${kai(`<b>${esc(series[0].l)}</b> is at <b>${pc(v[nW - 1])}</b> of pace this week, ${Math.abs(ch) < 0.01 ? 'flat on last week' : `${ch > 0 ? 'up' : 'down'} ${Math.round(Math.abs(ch) * 100)} points on last week`}.`, '')}${dd}`, 'vs-wt'); };
  P.C.vs17Wt = (v) => { S.wt = v || ''; };

  /* Opportunities and risks on the Overview: the AI's top two of each, not the full list (user: "isn't it an AI section, reduce the number") */
  const oppsAi = () => { const xs = (P.vpInsItems ? P.vpInsItems() : []).filter(Boolean); if (!xs.length) return '';
    const pick = (k) => xs.filter((x) => x.kind === k).slice(0, 2); const items = [...pick('Risk').slice(0, 1), ...pick('Opportunity'), ...pick('Risk').slice(1)].slice(0, 3); // DS: an AI card holds 2 to 3 tiles
    // 7 Dec user: a header useful to the VP; small tags; the text leads, the number only where it adds something
    const li = (x) => { const imp = x.imp || ''; const why1 = String(x.sum || '').split(/(?<=\.)\s/)[0]; /* 9 Dec user (approved): tag, title, one-line reason, impact on every card, Assign on the impact line */ return `<div class="vs-oi vs-oi2 vs-oi3" role="link" tabindex="0" data-act="go" data-href="#/vpinsight/${esc(x.id)}"><span class="vs-oik ${x.kind === 'Risk' ? 'neg' : 'pos'}"><i></i>${esc(x.kind)}</span><b class="vs-oit2" title="${esc(x.t)}">${esc(x.t)}</b><span class="vs-oiw" title="${esc(x.sum || '')}">${esc(why1)}</span><span class="vs-oif">${imp ? `<span class="vs-oiv"><small>${x.kind === 'Risk' ? 'At stake' : 'Worth'}</small> <b class="num">${esc(imp)}</b></span>` : '<span></span>'}<button type="button" class="btn xs" data-stop="1" data-act="vpInsAct" data-a="act" data-ins="${esc(x.id)}" data-cl="${esc((x.owner || {}).id || '')}">Assign</button></span></div>`; };
    return `<section class="cc5 vs-c vs-oai"><div class="c5-h"><div class="c5-ht"><h3><span class="vs-oaic">${ic('sparkle', 15)}</span>Risks and opportunities</h3></div><div class="c5-r">${va('#/vpactions')}</div></div><div class="vs-ol">${items.map(li).join('')}</div></section>`; };

  /* =================== Tab 2 · Territories (4 Dec rebuild, agreed proposal) ===================
     Targets only. The tab-line filters set the scope (a cluster row sets the Cluster filter); each section shows the level just below it:
     All India → clusters, one cluster → its cities, one city → its dark stores. SEs live in CM & Team Performance. */
  const BANDS = [['Ahead', 1.1, 9], ['On pace', 1, 1.1], ['Slightly behind', 0.85, 1], ['Behind', 0.5, 0.85], ['Far behind', 0, 0.5]];
  const BCOL = { Ahead: '#163a7f', 'On pace': '#3d63b8', 'Slightly behind': '#9db7ec', Behind: '#dbe5f8', 'Far behind': '#eef1f6' }; // blues only (E1); darker = better
  const bandOf = (p) => (BANDS.find(([, lo, hi]) => p >= lo && p < hi) || BANDS[4])[0];
  // drivers of pace: SEs working today · share of planned visits done · orders per visit (order size is flat in the data, so it explains nothing)
  const drvX = (xs) => { const vP = sum(xs, (x) => x.vP || 0), vC = sum(xs, (x) => x.vC || 0); return { work: xs.filter((x) => x.duty === 'on' || x.duty === 'brk' || x.duty === 'break').length / Math.max(1, xs.length), visits: vP ? vC / vP : 0, conv: vC ? sum(xs, (x) => x.orders || 0) / vC : 0 }; };
  const drv = (g) => drvX(g.xs);
  const DRV = [['work', 'SEs working today', (v) => pc(v), 'fewer SEs working'], ['visits', 'Planned visits done', (v) => pc(v), 'fewer planned visits done'], ['conv', 'Orders per visit', (v) => v.toFixed(2), 'fewer orders per visit']];
  const STC = { Ahead: '#17895c', 'On pace': '#17895c', 'Slightly behind': '#e8833a', Behind: '#d2564b', 'Far behind': '#d2564b' }; // status dots (DS: status colour in dots and chips)
  const mapSvg = (sc) => { const G = P.vpGeo; const LLc = P.vpLL || {}; if (!G) return '';
    const inSc = new Set(sc.cls.map((c) => c.id)); const byCity = {}; sc.ses.forEach((x) => { const k = x.c.id + '|' + x.s.city; const o = (byCity[k] = byCity[k] || { cl: x.c.id, city: x.s.city, gmv: 0, exp: 0 }); o.gmv += x.s.gmv; o.exp += x.s.tgt / (P.tgtBuf ? P.tgtBuf() : 1); });
    const pts = Object.values(byCity).filter((o) => LLc[o.city]).map((o) => { const [lat, lng] = LLc[o.city]; return Object.assign(o, { x: (lng - 68) * 9.3, y: (37.4 - lat) * 10, pace: o.gmv / Math.max(1, o.exp) }); });
    const gmx = Math.max(1, ...pts.map((o) => o.gmv));
    // zoom to the cities in scope when a cluster is chosen
    let vb = [0, 0, 280, 316]; if (sc.cls.length === 1 && pts.length) { const xs = pts.map((o) => o.x), ys = pts.map((o) => o.y); const pad = 14; let x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad; const w = Math.max(x1 - x0, (y1 - y0) * 280 / 316, 40), h = w * 316 / 280; vb = [(x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - h / 2, w, h]; }
    const k = vb[2] / 280;
    return `<svg class="vs-map" viewBox="${vb.map((v) => v.toFixed(1)).join(' ')}" role="img" aria-label="Map of India: each city coloured by pace to target and sized by sales">${G.paths().map((x) => { const on = inSc.has(G.st2cl[x.n]); const fc = on ? '#dfe6f5' : '#f1f3f7'; return `<path d="${x.d}" fill="${fc}" stroke="${fc}" stroke-width="${(0.6 * k).toFixed(2)}"/>`; }).join('')}
      ${pts.sort((a, b) => b.gmv - a.gmv).map((o) => { const b = bandOf(o.pace); return `<circle cx="${o.x.toFixed(1)}" cy="${o.y.toFixed(1)}" r="${((2 + 6 * Math.sqrt(o.gmv / gmx)) * k).toFixed(2)}" fill="${STC[b]}" fill-opacity=".85" stroke="#fff" stroke-width="${(0.7 * k).toFixed(2)}" data-act="go" data-href="${ter({ cl: o.cl, dcity: o.city })}"><title>${esc(o.city)} · ${pc(o.pace)} of pace · ${b} · ${L(o.gmv)}</title></circle>`; }).join('')}</svg>`; };
  // the Territories map: clusters as shaded areas (7 Dec user: "not circles but patches"), a side panel for the chosen cluster
  const TINT = { pos: '#a3dcc0', warn: '#f9cfa6', crit: '#f4b6af' }; const TSEL = { pos: '#5cb88e', warn: '#f0a868', crit: '#e3827a' };
  // 7 Dec user: the map shows clusters, cities and dark stores (the level switch), the panel fills the card height, says what drives the pace (not "why it's behind" when it is on pace) and lists the units inside; actions on the right
  const xyOf = (ll) => [(ll[1] - 68) * 9.3, (37.4 - ll[0]) * 10];
  const ptOf = (lv, g) => { const LLc = P.vpLL || {}; if (lv === 'cluster') return null; const city = lv === 'city' ? g.id : (g.xs[0] || {}).city; const b = LLc[city]; if (!b) return null; const [x, y] = xyOf(b); if (lv === 'city') return [x, y]; const j = (k) => ((hs(g.id + k) % 1000) / 1000 - 0.5) * 7; return [x + j('x'), y + j('y')]; };
  const mapPanel = (sc, lv, right, title) => { const G = P.vpGeo; if (!G) return ''; const cl = group(sc, 'cluster'); if (!cl.length) return ''; const byC = {}; cl.forEach((g) => { byC[g.c.id] = g; });
    const gs = lv === 'cluster' ? cl : group(sc, lv); const sel = gs.find((g) => g.id === S.msel) || gs.slice().sort((a, b) => a.pace - b.pace)[0]; const selC = byC[sel.c.id];
    const grp = {}; G.paths().forEach((x) => { const id = G.st2cl[x.n] || '_'; (grp[id] = grp[id] || []).push(x); });
    const LLc = P.vpLL || {}; let vb = [0, 0, 280, 316];
    const zoomTo = (pts, pad) => { if (!pts.length) return; const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); const x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad; const w = Math.max(x1 - x0, (y1 - y0) * 280 / 316, 50), h = w * 316 / 280; vb = [(x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - h / 2, w, h]; };
    if (sc.cls.length === 1) zoomTo([...new Set(sc.ses.map((x) => x.s.city))].filter((c) => LLc[c]).map((c) => xyOf(LLc[c])), 16);
    const k = vb[2] / 280; const dim = lv !== 'cluster';
    const pts = dim ? gs.map((g) => ({ g, p: ptOf(lv, g) })).filter((o) => o.p) : []; const gmx = Math.max(1, ...gs.map((g) => g.gmv));
    const svg = `<svg class="vs-map vs-mapL" viewBox="${vb.map((v) => v.toFixed(1)).join(' ')}" role="img" aria-label="Map of India: ${esc(low(lv))} coloured by pace to target">${Object.entries(grp).map(([id, xs]) => { const g = byC[id]; const on = !dim && g && g === sel; const fc = g ? (dim ? (g === selC ? '#d6e1f7' : '#e8edf7') : (on ? TSEL : TINT)[tag(g.pace)[1]]) : '#f1f3f7';
      return `<g class="${g && !dim ? 'on' : ''} ${on ? 'sel' : ''}" ${g && !dim ? `data-act="vs17" data-k="msel" data-v="${id}"` : ''}>${xs.map((x) => `<path d="${x.d}" fill="${fc}" stroke="${dim ? '#fff' : fc}" stroke-width="${(0.6 * k).toFixed(2)}"><title>${g ? `${esc(g.name)} · ${pc(g.pace)} of pace` : esc(x.n)}</title></path>`).join('')}</g>`; }).join('')}
      ${pts.sort((a, b) => b.g.gmv - a.g.gmv).map((o) => { const t0 = tag(o.g.pace)[1]; const on = o.g === sel; return `<circle class="vs-mdot ${on ? 'sel' : ''}" cx="${o.p[0].toFixed(1)}" cy="${o.p[1].toFixed(1)}" r="${((lv === 'city' ? 2.4 + 5 * Math.sqrt(o.g.gmv / gmx) : 1.8 + 2.6 * Math.sqrt(o.g.gmv / gmx)) * k).toFixed(2)}" fill="${TSEL[t0]}" stroke="${on ? '#14224a' : '#fff'}" stroke-width="${((on ? 1.4 : 0.7) * k).toFixed(2)}" data-act="vs17" data-k="msel" data-v="${esc(o.g.id)}"><title>${esc(o.g.name)} · ${pc(o.g.pace)} of pace · ${L(o.g.gmv)}</title></circle>`; }).join('')}</svg>`;
    const nd = drvX(sc.ses.map((x) => x.s)); const d = drv(sel); const avgC = avgOf(gs); const up = sel.pace >= 1;
    const dl = DRV.map(([kk, l, fm]) => { const r = d[kk] / Math.max(1e-9, nd[kk]); return `<div class="vs-mpd"><span>${esc(l)}</span><b class="num ${r < 0.97 ? 'neg' : r > 1.03 ? 'pos' : ''}">${fm(d[kk])}</b><small>India ${fm(nd[kk])}</small></div>`; }).join('');
    // the units inside the chosen one: a cluster's cities, a city's dark stores, a dark store's SEs
    const inLv = lv === 'cluster' ? 'city' : lv === 'city' ? 'store' : 'se'; const inside = (inLv === 'se' ? group(sc, 'se') : group(sc, inLv)).filter((g) => (lv === 'cluster' ? g.c.id === sel.c.id : lv === 'city' ? (g.xs[0] || {}).city === sel.id : (g.xs[0] || {}).store === sel.id)).sort((a, b) => a.pace - b.pace);
    const owner = lv === 'cluster' ? `CM ${sel.c.cm}` : lv === 'city' ? `${sel.c.name} · CM ${sel.c.cm}` : `${(sel.xs[0] || {}).city || ''} · ${sel.c.name}`;
    const pan = `<div class="vs-mp vs-mp2"><div class="vs-mph"><span><small class="vs-mpe">${esc(LV[lv][1])}</small><b>${esc(sel.name)}</b><small>${esc(owner)} · ${n0(sel.n)} SEs</small></span>${pill(sel.pace)}</div>
      <div class="vs-mpk"><div><span>Sales · ${esc(PERL[perKey()].toLowerCase())}</span><b class="num">${L(sel.gmv)}</b><small>of ${L(sel.month)}</small></div><div><span>${up ? 'Ahead of target' : 'Behind target'}</span><b class="num ${up ? '' : 'neg'}">${L(Math.abs(sel.gmv - sel.exp))}</b><small>${pc(sel.pace)} of pace</small></div><div><span>Month projection</span><b class="num">${L(sel.proj)}</b><small>${pc(sel.projPct)} of target</small></div></div>
      <div class="vs-mpai"><span class="vs-oaic">${ic('sparkle', 13)}</span><span>${up ? `On pace, mostly because of ${esc(whyUp(sel, avgC))}.` : `Behind mostly because of ${esc(why(sel, avgC))}; ${esc(wdOf(sel, nd))} is the weakest driver.`}</span></div>
      <p class="vx-sh">Pace drivers against India</p>${dl}
      ${inside.length ? `<p class="vx-sh">${esc(inLv === 'se' ? 'SEs' : LV[inLv][0])} in ${esc(sel.name)}<span class="vp-mu"> · slowest first</span></p><div class="vs-mpl">${inside.map((g) => `<a class="vs-mps" href="${inLv === 'se' ? `#/vpse/${encodeURIComponent(g.id)}` : terrHref(inLv, g)}"><span>${esc(g.name)}</span><span class="vs-mpsv"><small class="num">${L(g.gmv)}</small>${pill(g.pace)}</span></a>`).join('')}</div>` : ''}
      <div class="vs-mpa">${ask(sel.c.id, `${sel.name} is at ${pc(sel.pace)} of pace${up ? '' : `, mostly because of ${why(sel, avgC)}`}. What is the plan this week?`, 'Nudge CM')}<a class="btn sm" href="${terrHref(lv, sel)}">Open details</a></div></div>`;
    const key = dim ? [{ l: 'On pace or ahead', c: TSEL.pos }, { l: 'Slightly behind', c: TSEL.warn }, { l: 'Behind', c: TSEL.crit }] : [{ l: 'On pace or ahead', c: TINT.pos }, { l: 'Slightly behind', c: TINT.warn }, { l: 'Behind', c: TINT.crit }];
    return card(title || `Target pace by ${LV[lv][1].toLowerCase()}`, `Sales against the target expected by today; pick a ${LV[lv][1].toLowerCase()} on the map`, `<div class="vs-mg vs-mg2"><div class="vs-mgm">${svg}${P.chartKey(key)}</div>${pan}</div>`, right || '', 'vs-mapc'); };
  const wdOf = (g, nd) => { const d = drv(g); return DRV.map(([kk, l]) => [l.replace(/^[A-Z](?=[a-z])/, (z) => z.toLowerCase()), d[kk] / Math.max(1e-9, nd[kk])]).sort((a, b) => a[1] - b[1])[0][0]; };
  function territory(N0, R) {
    const sc = scope(R); const q = sc.q; const t = totals(sc); const f = P.S.f || {};
    const clSel = q.cl || ([].concat(f.cluster || []).length === 1 ? [].concat(f.cluster)[0] : ''); const c0 = clSel ? sc.cls.find((c) => c.id === clSel) : null;
    const lv = gLv(); const PL = PERL[perKey()];
    const place = q.dcity || (c0 && c0.name) || 'All India'; const sm = pvNow();
    S.crumb = c0 || q.dcity ? `<nav class="vs-crumbs" aria-label="Territory path"><a href="#" data-act="vs17Root">All India</a><span>›</span>${q.dcity && c0 ? `<a href="${ter({})}">${esc(c0.name)}</a><span>›</span><b>${esc(q.dcity)}</b>` : `<b>${esc(place)}</b>`}</nav>` : '';
    if ((q.dcity && !sc.ses.length) || sm === 'none') return box(`No sales data yet for ${place}`, 'Its figures show here once the first orders sync. Targets are set; nothing has been sold against them yet.', '');
    const gs = group(sc, lv); if (!gs.length || sm === 'empty') return box(`No ${low(lv)} in ${place} match these filters`, 'Try another cluster, city or dark store.', 'Clear filters');
    const avg = avgOf(gs); const s0 = gs.slice().sort((a, b) => a.pace - b.pace); const unit = low(lv); const behind = gs.filter((g) => g.pace < 1); const worst = s0[0];
    const shortNow = Math.max(0, t.exp - t.gmv); const shortEnd = Math.max(0, (t.monthTarget || t.month) - t.proj);
    const kp = (l, icon, v, foot, cmp) => P.kpiCard({ l, icon, v, chip: '', foot, cmp }).replace('cc5 c5-kpi s3', 'cc5 c5-kpi ov-k');
    const kw = (w, tone) => `<span class="ov-kw ${tone === 'crit' ? 'neg' : tone === 'warn' ? 'warn' : tone === 'mu' ? 'mu' : ''}">${w}</span>`;
    const k1 = kpis(
      kp(`${LV[lv][0]} behind target`, 'alert', `${n0(behind.length)}<small class="ov-kt">/ ${n0(gs.length)}</small>`, [kw(behind.length * 2 > gs.length ? 'Over half behind' : behind.length ? 'Most on pace' : 'All on pace', behind.length * 2 > gs.length ? 'crit' : ''), `<span class="ov-kchg">${esc(PL)}</span>`], P.kCmp(behind.length, P.kPrev('vt-beh' + lv, behind.length, { per: perKey(), int: 1, sp: 0.3 }), perKey(), { abs: 1, inv: 1 })),
      kp('Furthest behind', 'trenddn', `${pc(worst.pace)}<small class="ov-kt">of pace</small>`, [kw(esc(worst.name), worst.pace < 1 ? 'crit' : 'mu')], P.kCmp(worst.pace, P.kPrev('vt-wst' + lv, worst.pace, { per: perKey() }), perKey(), { abs: 1, pt: 1 })),
      kp("Behind today's target", 'rupee', L(shortNow), [kw(shortNow > 0 ? `${pc(shortNow / Math.max(1, t.exp))} of what was due` : 'Nothing behind', shortNow > 0 ? 'crit' : ''), ''], P.kCmp(shortNow, P.kPrev('vt-sn', shortNow, { per: perKey(), sp: 0.15 }), perKey(), { inv: 1 })),
      kp('Short at month end', 'target', L(shortEnd), [kw(`Heads for ${pc(t.projPct)} of target`, t.projPct < 0.97 ? 'warn' : ''), ''], P.kCmp(shortEnd, P.kPrev('vt-se', shortEnd, { per: perKey(), sp: 0.15 }), perKey(), { inv: 1 })));
    const nd = drvX(sc.ses.map((x) => x.s)); const lag = gs.filter((g) => g.gmv < g.exp).sort((a, b) => (a.gmv - a.exp) - (b.gmv - b.exp)); const lagSum = sum(lag, (g) => g.exp - g.gmv); const top2 = lag.slice(0, 2); const top2Sh = sum(top2, (g) => g.exp - g.gmv) / Math.max(1, lagSum);
    const ai = top2.length ? strip(`<b>${top2.map((g) => esc(g.name)).join('</b> and <b>')}</b> hold <b>${pc(top2Sh)}</b> of what is behind target, mostly because of ${esc(wdOf(top2[0], nd))}.`, `${ask((top2[0].c || {}).id || '', `${top2[0].name} is ${L(top2[0].exp - top2[0].gmv)} behind its target. What is the plan this week?`, 'Nudge CM')}<a class="btn sm" href="${terrHref(lv, top2[0])}">Open ${esc(top2[0].name)}</a>`) : strip(`Every ${LV[lv][1].toLowerCase()} is at or ahead of its target.`, '');
    const mapC = mapPanel(sc, lv);
    // behind or ahead of today's target, in ₹, around zero
    const gg = gs.slice().sort((a, b) => (a.gmv - a.exp) - (b.gmv - b.exp)).slice(0, 10); const gmx = Math.max(1, ...gg.map((g) => Math.abs(g.gmv - g.exp)));
    const gapC = card(`Gap to target by ${LV[lv][1].toLowerCase()}`, 'Sales above or below the target expected by today', `<div class="vs-gp">${gg.map((g) => { const dd = g.gmv - g.exp; const w = (Math.abs(dd) / gmx * 50).toFixed(1); return `<div class="vs-gpr" data-act="go" data-href="${terrHref(lv, g)}" role="link" tabindex="0"><span class="vs-gpn">${esc(g.name)}</span><span class="vs-gpb"><i class="${dd < 0 ? 'n' : 'p'}" style="width:${w}%;${dd < 0 ? 'right:50%' : 'left:50%'}"></i><u></u></span><b class="num ${dd < 0 ? 'neg' : ''}">${dd < 0 ? '−' : '+'}${L(Math.abs(dd))}</b></div>`; }).join('')}</div>${P.chartKey([{ l: 'Behind', c: '#d2564b' }, { l: 'Ahead', c: '#3d63b8' }])}`,
      kai(lag.length ? `<b>${L(lagSum)}</b> behind across ${n0(lag.length)} ${unit}; <b>${top2.map((g) => esc(g.name)).join('</b> and <b>')}</b> hold <b>${pc(top2Sh)}</b> of it.` : `No ${LV[lv][1].toLowerCase()} is behind.`, ''));
    const wk = s0.slice(0, 8).map((g) => { const lw = Math.max(0.4, g.pace * (1 + ((hs(g.id + 'lw') % 15) - 7) / 100)); return { g, lw, tw: g.pace }; });
    const trC = card('Weekly pace trend', `Pace to target, this week and last week; slowest ${low(lv)} first`, `<div class="vs-ch vs-chc">${P.vbars({ h: 300, grouped: true, fmt: (v) => pc(v), label: 'Pace by week', series: [{ l: 'Last week', c: '#a9c0ee' }, { l: 'This week', c: '#163a7f' }], target: { v: 1, l: 'Plan' }, items: wk.map((o) => ({ l: o.g.name, tl: o.g.name, parts: [o.lw, o.tw] })) })}</div>`,
      kai((() => { const dn = wk.filter((o) => o.tw < o.lw - 0.02).sort((a, b) => (a.tw - a.lw) - (b.tw - b.lw))[0]; return dn ? `<b>${esc(dn.g.name)}</b> slipped most this week, from <b>${pc(dn.lw)}</b> to <b>${pc(dn.tw)}</b> of pace, mostly because of ${why(dn.g, avg)}.` : 'Nothing slipped this week.'; })(), ''));
    const cols = [
      { k: 'name', l: LV[lv][1], v: (g) => g.name, r: (g) => `<b>${esc(g.name)}</b><small>${esc(g.owner || '')}</small>` },
      { k: 'n', l: 'SEs', num: 1, v: (g) => g.n, r: (g) => n0(g.n) },
      { k: 'ach', l: `Sold · ${PL.toLowerCase()}`, v: (g) => g.gmv / Math.max(1, g.month), r: (g) => `<span class="vs-ach">${P.prog(g.gmv / Math.max(1, g.month), { marker: g.exp / Math.max(1, g.month), title: `Expected by now: ${L(g.exp)}` })}<span class="num">${L(g.gmv)} <em>of ${L(g.month)}</em></span></span>` },
      { k: 'pace', l: 'Pace', v: (g) => g.pace, r: (g) => pill(g.pace) },
      { k: 'gap', l: 'Behind', tip: "Behind the target expected by today", num: 1, v: (g) => g.gmv - g.exp, r: (g) => { const dd = g.gmv - g.exp; return dd < 0 ? `<span class="neg">${L(-dd)}</span>` : '<span class="vp-mu">None</span>'; } },
      { k: 'proj', l: 'Projection', num: 1, v: (g) => g.projPct, r: (g) => `${L(g.proj)}<small>${pc(g.projPct)} of target</small>` },
      { k: 'why', l: 'Holding it back', v: (g) => g.pace, r: (g) => (g.pace >= 1 ? '<span class="vp-mu">Nothing stands out</span>' : P.badge(wdOf(g, nd).replace(/^./, (c) => c.toUpperCase()), 'warn', true)) },
      { k: 'act', l: '', nosort: 1, v: () => 0, r: (g) => `<button type="button" class="vs-cta" data-stop="1" data-act="modal" data-n="vpNudgeCm" data-cl="${esc(g.c.id)}" data-text="${esc(`${g.name} is at ${pc(g.pace)} of pace. What is the plan this week?`)}" title="Contact ${esc(g.c.cm)}, CM of ${esc(g.c.name)}" aria-label="Contact CM ${esc(g.c.cm)}">${ic("msg")}</button>` },
    ];
    const tbl = tcard(`All ${unit}`, P.table({ id: 'vs17-t3-' + lv, rows: gs, cols, search: (g) => `${g.name} ${g.owner || ''}`, ph: `Search ${unit}`, sort: { k: 'pace', d: 1 }, rowGo: (g) => terrHref(lv, g), noCols: true, exportIcon: true, pageSize: 10 }));
    return `${k1}${ai}${mapC}${row(gapC, trC)}${tbl}`;
  }
  // a cluster opened from anywhere (…&cl=ID) becomes the Cluster filter on the tab line, so there is one way to set the scope
  P.after && P.after.push(() => { const R = P.R || {}; if (R.name !== 'vpanalytics' || !R.q || !R.q.cl) return; const f = P.S.f; f.cluster = [R.q.cl]; f.city = []; f.store = []; S.glv = R.q.dcity ? 'store' : 'city';
    const t = R.q.tab || 'overview'; setTimeout(() => P.go(`#/vpanalytics?tab=${t}${R.q.dcity ? `&dcity=${encodeURIComponent(R.q.dcity)}` : ''}${R.q.dstore ? `&dstore=${encodeURIComponent(R.q.dstore)}` : ''}`), 0); });
  P.C = P.C || {}; P.C.vs17Tf = (v) => { S.tf = v; };
  P.A.vs17Root = () => { const f = P.S.f; f.cluster = []; f.city = []; f.store = []; S.glv = 'cluster'; P.go('#/vpanalytics?tab=territory'); return false; };

  /* =================== Tab 3 · Products =================== */
  const catName = (id) => ((D.categories || []).find((c) => c.id === id) || {}).name || id;
  function prodMix(sc, t) { const sk = (D.skus || []).filter((x) => x.gmv > 0); const bP = sum(sk.filter((x) => x.partnr), (x) => x.gmv) || 1, bO = sum(sk.filter((x) => !x.partnr), (x) => x.gmv) || 1;
    // Partnr products add up to the scope's Partnr GMV and the rest to its other sales, so every tab shows the same Partnr figure
    const kP = t.partnr / bP, kO = Math.max(0, t.gmv - t.partnr) / bO; const kOf = (x) => (x.partnr ? kP : kO); const k = t.gmv / (bP + bO);
    const items = sk.map((x) => ({ id: x.id, name: x.name, brand: x.brand, cat: x.cat, catN: catName(x.cat), sub: x.sub, img: x.img, partnr: !!x.partnr, gmv: x.gmv * kOf(x), prev: (x.prevGmv || x.gmv) * kOf(x), growth: (x.growth || 0) / 100, orders: (x.orders || 0) * k, customers: (x.customers || 0) * k })).sort((a, b) => b.gmv - a.gmv);
    return { items, k }; }
  function products(N0, R) {
    const sc = scope(R); const t = totals(sc); const it = prodMix(sc, t).items;
    const cats = {}; it.forEach((x) => { (cats[x.cat] = cats[x.cat] || { id: x.cat, name: x.catN, gmv: 0, prev: 0 }); cats[x.cat].gmv += x.gmv; cats[x.cat].prev += x.prev; }); const CA = Object.values(cats).sort((a, b) => b.gmv - a.gmv);
    const br = {}; it.forEach((x) => { (br[x.brand] = br[x.brand] || { name: x.brand, gmv: 0, partnr: x.partnr }); br[x.brand].gmv += x.gmv; }); const BR = Object.values(br).sort((a, b) => b.gmv - a.gmv);
    const up = it.slice().sort((a, b) => b.growth - a.growth), dn = up.slice().reverse(); const top = it[0];
    const k1 = kpis(
      kpi('Retail GMV', 'rupee', L(t.gmv), L(t.month), t.gmv, t.exp, `Expected by today: ${L(t.exp)}`),
      kpi('Partnr GMV', 'box', L(t.partnr), L(t.m.partnr.month), t.partnr, t.m.partnr.exp, `Expected by today: ${L(t.m.partnr.exp)}`),
      kpi(`Top: ${CA[0].name}`, 'layers', L(CA[0].gmv), L(CA[0].prev), CA[0].gmv, CA[0].prev, 'Previous period', ['Growing', 'Falling']),
      kpi('Top SKU', 'cart', L(top.gmv), L(top.prev), top.gmv, top.prev, `${top.name} · previous period`, ['Growing', 'Falling']));
    const ai = strip(`<b>${esc(CA[0].name)}</b> sells most (${pc(CA[0].gmv / Math.max(1, t.gmv))} of sales), mostly because of <b>${esc(top.name)}</b>; <b>${esc(up[0].name)}</b> is rising fastest.`, open('#/vpproducts?tab=categories', 'See categories'));
    const cols = [
      { k: 'name', l: 'SKU', v: (x) => x.name, r: (x) => `<span class="vs-sku">${pic(x)}<span><b>${esc(x.name)}</b><small>${esc(x.brand)}</small></span></span>` },
      { k: 'cat', l: 'Category', v: (x) => x.catN, r: (x) => esc(x.catN) },
      { k: 'gmv', l: 'Sales', num: 1, v: (x) => x.gmv, r: (x) => `<b>${L(x.gmv)}</b><small>${pc(x.gmv / Math.max(1, t.gmv), 1)} of sales</small>` },
      { k: 'orders', l: 'Orders', num: 1, v: (x) => x.orders, r: (x) => n0(x.orders) },
      { k: 'customers', l: 'Customers', num: 1, v: (x) => x.customers, r: (x) => n0(x.customers) },
      { k: 'growth', l: 'Growth', num: 1, v: (x) => x.growth, r: (x) => `<span class="${x.growth < 0 ? 'neg' : 'pos'}">${x.growth >= 0 ? '+' : '−'}${pc(Math.abs(x.growth))}</span>` },
    ];
    const tbl = tcard('Most selling SKUs', P.table({ id: 'vs17-prod', rows: it, cols, search: (x) => `${x.name} ${x.brand} ${x.catN}`, ph: 'Search SKU, brand or category', sort: { k: 'gmv', d: -1 }, noCols: true, exportIcon: true, pageSize: 10 }));
    const mix = card('Category mix', 'Share of sales by category', `<div class="vs-dn">${P.donut({ parts: CA.slice(0, 5).map((c, i) => ({ l: c.name, v: c.gmv, c: PAL.ramp[i] })).concat(CA.length > 5 ? [{ l: 'Other', v: sum(CA.slice(5), (c) => c.gmv), c: PAL.other }] : []), center: pc(CA[0].gmv / Math.max(1, t.gmv)), sub: esc(CA[0].name), label: 'Category mix' })}${P.chartKey(CA.slice(0, 5).map((c, i) => ({ l: `${c.name} ${pc(c.gmv / Math.max(1, t.gmv))}`, c: PAL.ramp[i] })).concat(CA.length > 5 ? [{ l: 'Other', c: PAL.other }] : []))}</div>`);
    const brands = card('Brands', 'Sales by brand; Partnr in dark blue', P.rankRows({ fmt: L, rows: BR.slice(0, 8).map((b) => ({ l: b.name, v: b.gmv, share: b.gmv / Math.max(1, t.gmv), c: b.partnr ? PAL.hi : PAL.mid })) }));
    const mv = (xs, s) => `<div class="ov"><div class="ov-sku">${xs.slice(0, 5).map((x) => `<a href="#/vpproducts">${pic(x)}<span class="nm"><b>${esc(x.name)}</b><small>${esc(x.brand)}</small></span><span class="v"><b class="num ${s < 0 ? 'neg' : 'pos'}">${s < 0 ? '−' : '+'}${pc(Math.abs(x.growth))}</b><small>${L(x.gmv)}</small></span></a>`).join('')}</div></div>`;
    const movers = row(card('Rising SKUs', 'Fastest growing on the previous period', mv(up, 1)), card('Falling SKUs', 'Biggest falls on the previous period', mv(dn, -1)));
    const cl = P.vpNat().cl; const tilt = (c, cat) => 0.85 + (hs(c.id + cat) % 31) / 100; const tot = sum(CA, (x) => x.gmv) || 1;
    const shOf = (c, ca) => (ca.gmv / tot) * tilt(c, ca.id) / sum(CA, (x) => (x.gmv / tot) * tilt(c, x.id));
    const hm = card('Where each category sells', 'Category share of each cluster’s sales against India; green is above, red is below', `<div class="vs-hmw"><table class="vs-hm"><thead><tr><th class="n">Category</th><th class="num">India</th>${cl.map((c) => `<th class="num">${esc(c.name.replace(' & Kerala', ''))}</th>`).join('')}</tr></thead><tbody>
      ${CA.map((ca) => { const sh = ca.gmv / tot; return `<tr><td class="n"><b>${esc(ca.name)}</b></td><td class="num">${pc(sh)}</td>${cl.map((c) => { const v = shOf(c, ca); const r = v / Math.max(1e-6, sh) - 1; const show = Math.abs(r) >= 0.02; return `<td class="num vs-hc" style="background:${ramp(r)}">${pc(v)}</td>`; }).join('')}</tr>`; }).join('')}</tbody></table></div>`);
    return `${k1}${ai}${tbl}${row(mix, brands)}${movers}${hm}`;
  }

  /* =================== Tab 4 · Campaigns =================== */
  function campMix(sc, t) { const all = P.vpCampAll ? P.vpCampAll() : []; const ids = sc.cls.map((c) => c.id); const k = sc.narrowed ? t.gmv / Math.max(1, sum(sc.cls, (c) => c.gmv)) : 1;
    const rows = all.filter((x) => x.inMonth && x.c.status !== 'Draft').map((x) => { const f = x.cls.filter((id) => ids.includes(id)).map((id) => Object.assign({ id }, x.fun(id))); return { c: x.c, T: x.T, f, g: sum(f, (y) => y.gmv) * k, inc: sum(f, (y) => y.inc || 0) * k, o: sum(f, (y) => y.o) * k, r: sum(f, (y) => y.r) * k, a: sum(f, (y) => y.a) * k, tg: sum(f, (y) => y.t) * k }; }).filter((x) => x.f.length).sort((a, b) => b.g - a.g);
    const live = rows.filter((x) => x.c.status === 'Live'); return { rows, gmv: sum(rows, (x) => x.g), inc: sum(rows, (x) => x.inc), spent: sum(rows, (x) => x.T.spent || 0), live: live.length, onp: live.filter((x) => (x.T.pace || 0) >= 0.97).length }; }
  function campaigns(N0, R) {
    const sc = scope(R); const t = totals(sc); const cm = campMix(sc, t); const rs = cm.rows;
    const fO = sum(rs, (x) => x.o), fR = sum(rs, (x) => x.r), fT = sum(rs, (x) => x.tg), fA = sum(rs, (x) => x.a);
    const k1 = kpis(
      kpi('Campaign sales', 'megaphone', L(cm.gmv), L(t.gmv), cm.gmv, t.gmv * 0.05, 'Against 5% of retail GMV', ['Above 5% of sales', 'Under 5% of sales']),
      kpi('Return per ₹1', 'rupee', `₹${(cm.inc / Math.max(1, cm.spent)).toFixed(1)}`, `${L(cm.spent)} spent`, cm.inc / Math.max(1, cm.spent), 2, 'Extra sales per ₹1 spent, against ₹2', ['Above ₹2', 'Under ₹2']), /* 8 Dec UX fix (B10): the same return as the Command Centre lever */
      kpi('Live campaigns on pace', 'target', n0(cm.onp), n0(cm.live), cm.onp, cm.live, 'Against all live campaigns', ['All on pace', 'Some behind']),
      kpi('Shops ordering', 'users', n0(fO), n0(fR), fO / Math.max(1, fR), 0.12, 'Against 12% of reached shops', ['Converting well', 'Converting slowly']));
    const best = rs.slice().sort((a, b) => b.o / Math.max(1, b.r) - a.o / Math.max(1, a.r))[0]; const worst = rs.filter((x) => x.c.status === 'Live').sort((a, b) => (a.T.pace || 0) - (b.T.pace || 0))[0];
    const ai = best ? strip(`<b>${esc(best.c.name)}</b> converts best (${pc(best.o / Math.max(1, best.r))} of reached shops ordered)${worst && worst !== best ? `; <b>${esc(worst.c.name)}</b> is behind because few reached shops order` : ''}.`, open('#/vpcampaigns', 'See all campaigns')) : '';
    const cols = [
      { k: 'name', l: 'Campaign', v: (x) => x.c.name, r: (x) => `<b>${esc(x.c.name)}</b><small>${esc(x.c.scope === 'National' ? 'National' : x.f.map((f) => (P.vpNat().cl.find((c) => c.id === f.id) || {}).name || f.id).join(', '))}</small>` },
      { k: 'g', l: 'Sales', num: 1, v: (x) => x.g, r: (x) => `<b>${L(x.g)}</b><small>${pc(x.g / Math.max(1, cm.gmv))} of campaign sales</small>` },
      { k: 'r', l: 'Shops reached', num: 1, v: (x) => x.r, r: (x) => `${n0(x.r)}<small>of ${n0(x.tg)} targeted</small>` },
      { k: 'o', l: 'Shops ordered', num: 1, v: (x) => x.o / Math.max(1, x.r), r: (x) => `${n0(x.o)}<small>${pc(x.o / Math.max(1, x.r))} of reached</small>` },
      { k: 'ret', l: 'Return per ₹1', num: 1, v: (x) => x.T.ret || 0, r: (x) => (x.T.ret ? `₹${x.T.ret.toFixed(1)}` : '—') },
      { k: 'st', l: 'Status', v: (x) => x.c.status, r: (x) => (P.vpCampSt ? P.vpCampSt(x.c, x.T) : x.c.status === 'Live' ? pill(x.T.pace || 0) : P.badge(esc(x.c.status), '', true)) }, /* 9 Dec review C3: one status rule */
    ];
    const tbl = tcard('Campaigns this month', P.table({ id: 'vs17-camp', rows: rs.map((x) => Object.assign(x, { id: x.c.id })), cols, search: (x) => x.c.name, ph: 'Search campaigns', sort: { k: 'g', d: -1 }, rowGo: (x) => '#/vpcampaign/' + encodeURIComponent(x.c.id), noCols: true, exportIcon: true, pageSize: 10 }));
    const byCl = sc.cls.map((c) => { const g = sum(rs, (x) => sum(x.f.filter((f) => f.id === c.id), (f) => f.gmv)); return { c, g, sh: g / Math.max(1, c.gmv) }; }).sort((a, b) => b.g - a.g);
    const bars = card('Campaign sales by cluster', 'Sales from campaign orders this month', `<div class="vco-hb">${P.ch.hbars(byCl.map((x) => ({ l: x.c.name, v: x.g, href: '#/vpcm/' + x.c.id })), { fmt: (v) => P.inr(v) })}</div>` /* 9 Dec review: a sorted bar list, so long cluster names never overlap */);
    const fun = card('From targeted to ordering', 'Shops at each step, every campaign this month', `<div class="vs-ch">${P.vbars({ h: 220, fmt: n0, label: 'Campaign funnel', vl: 'Shops', items: [['Targeted', fT], ['Reached', fR], ['Pitched', fA], ['Ordered', fO]].map(([l, v], i) => ({ l, v, on: i === 3 })) })}</div>`);
    return `${k1}${ai}${tbl}${row(bars, fun)}`;
  }

  /* ---------- demo states (Preview state in the header, shared with the other VP modules) ---------- */
  const PV = [['', 'Normal'], ['loading', 'Loading'], ['empty', 'Empty'], ['partial', 'Partial data'], ['none', 'No data yet'], ['error', 'Error']];
  const pvNow = () => (P.R && P.R.q && P.R.q.state) || (P.S.vp9 || {}).pv || '';
  const pvSel = () => `<label class="vp-pv"><span>Preview state</span><select data-ch="vpPv">${PV.map(([v, l]) => `<option value="${v}" ${pvNow() === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
  const box = (t, sub, btn) => `<div class="vp-state vs-state"><b>${esc(t)}</b><span>${esc(sub)}</span>${btn ? `<button type="button" class="btn sm" data-act="vpPvReset">${esc(btn)}</button>` : ''}</div>`;
  const withState = (fn, own) => function (N, R) { const sm0 = pvNow(); const sm = own && own.includes(sm0) ? '' : sm0;
    if (sm === 'loading') return `<div class="vs-skel"><div class="k">${'<i></i>'.repeat(4)}</div>${'<i class="r"></i>'.repeat(5)}</div>`;
    if (sm === 'empty') return box('No sales match these filters', 'Try another cluster, city or dark store.', 'Clear filters');
    if (sm === 'none') return box('No sales data yet', 'Sales for this month have not arrived; the first figures show after the first orders sync.', '');
    if (sm === 'error') return box('Could not load sales', 'The sales figures did not load. Nothing was changed.', 'Try again');
    const h = fn.apply(this, arguments); if (sm !== 'partial') return h;
    const live = P.vpNat().cl.filter((c) => c.real).map((c) => c.name).join(', ') || 'North Cluster 1';
    return `<div class="vs-partial">${P.ic('info', 14)}<span><b>Partial data.</b> Live figures come from ${esc(live)}; the other clusters show their last full sync.</span></div>${h}`; };

  /* =================== Tab 3 · Sales drivers (7 Dec user: "what is working, how, why, why not … the role of products, campaigns, clusters, cities, SEs, targets in driving sales") =================== */
  const kpX = (l, icon, v, foot, cmp) => P.kpiCard({ l, icon, v, chip: '', foot, cmp }).replace('cc5 c5-kpi s3', 'cc5 c5-kpi ov-k');
  const kwX = (w, tone) => `<span class="ov-kw ${tone === 'crit' ? 'neg' : tone === 'warn' ? 'warn' : tone === 'mu' ? 'mu' : ''}">${w}</span>`;
  const dlt = (r) => `<span class="${r >= 0 ? 'pos' : 'neg'}">${r >= 0 ? '+' : '−'}${pc(Math.abs(r))}</span>`;
  const bookOf = (sc) => { const ids = new Set(sc.ses.map((x) => x.s.id)); return (P.vpBook ? P.vpBook() : []).filter((r) => ids.has(r.seId)); };
  // sales = SEs selling × visits per SE × orders per visit × order size; last month's same days from each SE's own last-month sales
  /* 9 Dec: the four drivers multiply to sales. Last month's drivers are prototype figures around today's (no history kept); order size takes up the rest so the
     product equals last month's sales. With more than one cluster in scope the drivers are added up from the clusters, so India and its clusters always agree. */
  const DL = [['ses', 'SEs selling', (v) => n0(v)], ['vps', 'Visits per SE', (v) => v.toFixed(1)], ['opv', 'Orders per visit', (v) => v.toFixed(2)], ['aov', 'Order size', (v) => P.inr(v)]];
  const treeOut = (cur, prev, g, pg) => { const lnT = Math.log(g / Math.max(1, pg)); const dT = g - pg;
    const imp = (k) => { const r = cur[k] / Math.max(1e-9, prev[k]); return Math.abs(lnT) > 0.004 ? dT * Math.log(r) / lnT : g * Math.log(r); };
    return DL.map(([k, l, f]) => ({ k, l, f, cur: cur[k], prev: prev[k], r: cur[k] / Math.max(1e-9, prev[k]) - 1, imp: imp(k) })); };
  const tree1 = (sc, t) => { const xs = sc.ses.map((x) => x.s); const F = t.gmv / Math.max(1, totals0(sc).gmv);
    const sell = xs.filter((s) => s.orders > 0).length || 1; const vC = sum(xs, (s) => s.vC) * F; const od = sum(xs, (s) => s.orders) * F; const g = t.gmv; const pg = t.prev || g;
    const cur = { ses: sell, vps: vC / sell, opv: od / Math.max(1, vC), aov: g / Math.max(1, od) };
    const j = (k, a) => 1 + ((hs(sc.cls.map((c) => c.id).join() + k) % 1000) / 1000 - 0.5) * a;
    const prev = { ses: Math.max(1, Math.round(cur.ses / j('s', 0.08))), vps: cur.vps / j('v', 0.12), opv: cur.opv / j('o', 0.12) }; prev.aov = pg / Math.max(1, prev.ses * prev.vps * prev.opv);
    return { cur, prev, g, pg }; };
  const tree = (sc, t) => { if (sc.cls.length <= 1) { const o = tree1(sc, t); return treeOut(o.cur, o.prev, o.g, o.pg); }
    const parts = sc.cls.map((c) => { const ss = sc.ses.filter((x) => x.c === c); if (!ss.length) return null; const s1 = Object.assign({}, sc, { cls: [c], ses: ss }); return tree1(s1, totals(s1)); }).filter(Boolean);
    const agg = (k) => { const ses = sum(parts, (o) => o[k].ses); const vis = sum(parts, (o) => o[k].ses * o[k].vps); const ord = sum(parts, (o) => o[k].ses * o[k].vps * o[k].opv); const g = sum(parts, (o) => o[k].ses * o[k].vps * o[k].opv * o[k].aov); return { ses, vps: vis / Math.max(1, ses), opv: ord / Math.max(1, vis), aov: g / Math.max(1, ord), g }; };
    const cur = agg('cur'), prev = agg('prev'); return treeOut(cur, prev, cur.g, prev.g); };
  // what on-pace units do differently from the ones behind
  const DIFF = [['work', 'SEs working today', (g) => drv(g).work, (v) => pc(v)], ['visits', 'Planned visits done', (g) => drv(g).visits, (v) => pc(v)], ['conv', 'Orders per visit', (g) => drv(g).conv, (v) => v.toFixed(2)], ['aov', 'Order size', (g) => g.aov, (v) => P.inr(v)], ['par', 'Partnr share', (g) => g.c.partnr / Math.max(1, g.c.gmv), (v) => pc(v)]];
  /* 7 Dec user review: Sales drivers is data, not advice. "How sales are made", "What on-pace … do differently", "What the rest of the month needs" and "How to grow sales" are gone;
     what they said lives in the AI strip and the AI lines. Two sections: Sales mix (donuts, the highlighted share in the centre) and Sales concentration (click a donut for who is in the top 20%). */
  const DN0 = '#dde6f8'; const RMP = [PAL.hi, '#5b80d0', '#9db7ec', DN0];
  const dTile = (t, sub, parts, center, csub, act) => `<div class="vs-dt${act ? ' vs-dtc' : ''}" ${act ? `role="button" tabindex="0" ${act}` : ''}><p class="vs-dth">${esc(t)}</p><p class="vs-dts">${esc(sub)}</p>${P.donut({ parts: parts.map((x, i) => ({ l: x[0], v: Math.max(0, x[1]), c: x[2] || RMP[i] })), center, sub: csub, label: t, fmt: (v) => pc(v / Math.max(1e-9, parts.reduce((s0, y) => s0 + Math.max(0, y[1]), 0))) })}${P.chartKey(parts.map((x, i) => ({ l: x[0], c: x[2] || RMP[i] })))/* 7 Dec audit: legends carry no numbers */}${act ? '<span class="vs-dtl">See who</span>' : ''}</div>`;
  const concOf = (rows, f) => { const v = rows.slice().sort((a, b) => f(b) - f(a)); const n = Math.max(1, Math.round(v.length * 0.2)); const top = v.slice(0, n); return { top, n, all: v.length, share: sum(top, f) / Math.max(1, sum(v, f)) }; };
  P.modals.vsConc = (m) => { const R = P.R || { q: {} }; const sc = scope(R); const k = m.dataset ? m.dataset.k : m.k; const bk = bookOf(sc);
    const D0 = k === 'store' ? concOf(group(sc, 'store'), (g) => g.gmv) : k === 'cust' ? concOf(bk.filter((r) => !r.kam && r.gmv > 0), (r) => r.gmv) : concOf(sc.ses.map((x) => Object.assign({}, x.s, { cln: x.c.name })), (s0) => s0.gmv);
    const tot = k === 'store' ? sum(group(sc, 'store'), (g) => g.gmv) : k === 'cust' ? sum(bk.filter((r) => !r.kam && r.gmv > 0), (r) => r.gmv) : sum(sc.ses, (x) => x.s.gmv);
    const rows = D0.top.map((x, i) => ({ id: x.id || x.name, i: i + 1, name: x.name, sub: k === 'store' ? `${(x.xs[0] || {}).city || ''} · ${x.c.name}` : k === 'cust' ? `${x.city} · SE ${x.se}` : `${x.store} · ${x.cln}`, gmv: x.gmv, sh: x.gmv / Math.max(1, tot), href: k === 'store' ? terrHref('store', x) : k === 'cust' ? '' : `#/vpse/${encodeURIComponent(x.id)}` }));
    const noun = k === 'store' ? 'dark stores' : k === 'cust' ? 'customers' : 'SEs';
    const cols = [{ k: 'i', l: '#', num: 1, v: (r) => r.i, r: (r) => String(r.i) }, { k: 'name', l: k === 'store' ? 'Dark store' : k === 'cust' ? 'Customer' : 'SE', v: (r) => r.name, r: (r) => `<span class="vs-cn"><b>${esc(r.name)}</b><small>${esc(r.sub)}</small></span>` }, { k: 'gmv', l: 'Retail GMV', num: 1, v: (r) => r.gmv, r: (r) => L(r.gmv) }, { k: 'sh', l: 'Share', num: 1, v: (r) => r.sh, r: (r) => pc(r.sh, 1) }];
    return { title: `Top 20% of ${noun}`, sub: `${n0(D0.n)} of ${n0(D0.all)} ${noun} bring ${pc(D0.share)} of retail GMV`, wide: true,
      body: P.table({ id: 'vs-conc-' + k, rows, cols, search: (r) => `${r.name} ${r.sub}`, ph: `Search ${noun}`, sort: { k: 'gmv', d: -1 }, noCols: true, pageSize: 10, rowGo: (r) => r.href || null }),
      foot: '<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Close</button>' }; };
  /* 9 Dec user (approved): Sales drivers as a chain. Retail GMV = SEs selling × visits per SE × orders per visit × order size.
     Each driver: this period, against last month and against plan, and its ₹ effect on sales; then the same four per cluster, with the one that holds each back.
     Plan per driver: last month's value grown by an equal share of the growth the target asks for (the fourth root of target ÷ last month's sales). */
  const chainCard = (sc, t) => { const tr = tree(sc, t); const need = Math.pow(Math.max(0.2, (t.exp || t.gmv) / Math.max(1, t.prev || t.gmv)), 1 / 4);
    const box2 = (d, i) => { const plan = d.prev * need; const vp = d.cur / Math.max(1e-9, plan) - 1; return `${i ? '<span class="vs-chx" aria-hidden="true">×</span>' : ''}<div class="vs-chd"><span class="l">${esc(d.l)}</span><b class="num">${d.f(d.cur)}</b><span class="r"><small>vs last month</small><em class="num ${d.r < -0.005 ? 'neg' : d.r > 0.005 ? 'pos' : ''}">${d.r >= 0 ? '+' : '−'}${pc(Math.abs(d.r), 1)}</em></span><span class="r"><small>vs plan</small><em class="num ${vp < -0.005 ? 'neg' : vp > 0.005 ? 'pos' : ''}">${vp >= 0 ? '+' : '−'}${pc(Math.abs(vp), 1)}</em></span><span class="r"><small>Effect on sales</small><em class="num">${d.imp >= 0 ? '+' : '−'}${L(Math.abs(d.imp))}</em></span></div>`; };
    const eq = `<div class="vs-chn"><div class="vs-chd vs-cht"><span class="l">Retail GMV</span><b class="num">${L(t.gmv)}</b><span class="r"><small>vs last month</small><em class="num ${t.gmv < (t.prev || t.gmv) ? 'neg' : 'pos'}">${t.gmv >= (t.prev || t.gmv) ? '+' : '−'}${pc(Math.abs(t.gmv / Math.max(1, t.prev || t.gmv) - 1), 1)}</em></span><span class="r"><small>vs plan</small><em class="num ${t.pace < 1 ? 'neg' : 'pos'}">${t.pace >= 1 ? '+' : '−'}${pc(Math.abs(t.pace - 1), 1)}</em></span></div><span class="vs-chx vs-che" aria-hidden="true">=</span>${tr.map(box2).join('')}</div>`;
    const worst = tr.slice().sort((a, b) => a.imp - b.imp)[0]; const best = tr.slice().sort((a, b) => b.imp - a.imp)[0];
    // per cluster: the four drivers against last month; the most negative one is what holds it back
    const rows = sc.cls.map((c) => { const ss = sc.ses.filter((x) => x.c === c); if (!ss.length) return null; const s1 = Object.assign({}, sc, { cls: [c], ses: ss }); const t1 = totals(s1); const d = tree(s1, t1); const lo = d.slice().sort((a, b) => a.imp - b.imp)[0]; return { c, t1, d, lo }; }).filter(Boolean).sort((a, b) => a.t1.pace - b.t1.pace);
    const cell = (x) => `<b class="num">${x.f(x.cur)}</b><small class="${x.r < -0.005 ? 'neg' : x.r > 0.005 ? 'pos' : ''}">${x.r >= 0 ? '+' : '−'}${pc(Math.abs(x.r), 1)} on last month</small>`;
    const tbl = rows.length > 1 ? `<div class="ds-tframe vs-cht2"><table class="c5-t"><thead><tr><th>Cluster</th>${tr.map((d) => `<th class="num">${esc(d.l)}</th>`).join('')}<th>Holding it back</th></tr></thead><tbody>${rows.map((r) => `<tr class="vp-row" data-act="go" data-href="${terrHref('cluster', { c: r.c, id: r.c.id })}"><td><b>${esc(r.c.name)}</b><small>${pc(r.t1.pace)} of pace</small></td>${r.d.map((x) => `<td class="num">${cell(x)}</td>`).join('')}<td>${r.lo.imp < 0 && r.t1.pace < 1 ? P.badge(esc(r.lo.l), 'warn', true) : '<span class="vp-mu">Nothing stands out</span>'}</td></tr>`).join('')}</tbody></table></div>` : '';
    return card('Sales drivers', '', `${eq}${tbl ? `<p class="vx-sh vs-chs">By cluster, slowest first</p>${tbl}` : ''}<p class="vp-mu vs-chf">Plan for each driver: last month's value grown by an equal share of the growth the target needs.</p>`,
      kai(`<b>${esc(worst.l)}</b> cost the most against last month (<b>${worst.imp >= 0 ? '+' : '−'}${L(Math.abs(worst.imp))}</b>); <b>${esc(best.l.toLowerCase())}</b> helped most.`, ''), 'vs-chc2'); };

  /* 9 Dec user (approved): Sales concentration, fuller. Top 10 and top 50 shares for customers, SKUs, dark stores and SEs; a cumulative-share (Pareto) curve for the one picked;
     dependency by cluster, flagged when a cluster leans on its top customers or SEs much more than the others do. */
  const concStats = (vals) => { const v = vals.filter((x) => x > 0).sort((a, b) => b - a); const tot = sum(v) || 1; let acc = 0, n80 = v.length; const cum = v.map((x, i) => { acc += x; if (n80 === v.length && acc / tot >= 0.8) n80 = i + 1; return acc / tot; });
    const sh = (n) => (v.length ? cum[Math.min(n, v.length) - 1] : 0); return { n: v.length, top10: sh(10), top50: sh(50), n80, cum }; };
  const concCard = (sc, t) => { const bk = bookOf(sc).filter((r) => !r.kam && r.gmv > 0);
    const DIM = { cust: ['Customers', bk.map((r) => r.gmv)], sku: ['SKUs', prodMix(sc, t).items.map((x) => x.gmv)], store: ['Dark stores', group(sc, 'store').map((g) => g.gmv)], se: ['SEs', sc.ses.map((x) => x.s.gmv)] };
    const ST = {}; Object.keys(DIM).forEach((k) => { ST[k] = concStats(DIM[k][1]); });
    const k = DIM[S.cd] ? S.cd : 'cust'; const s0 = ST[k]; const pts = 20;
    const labels = Array.from({ length: pts + 1 }, (_, i) => `${i * 5}%`); const at = (f) => (f <= 0 ? 0 : s0.cum[Math.max(0, Math.ceil(f * s0.n) - 1)] || 1);
    const ln = P.line ? P.line({ w: 640, h: 240, labels, skipLabel: 4, series: [{ l: `Share of sales, ${DIM[k][0].toLowerCase()}`, v: labels.map((_, i) => at(i / pts)), c: PAL.hi, area: 1, fade: 0.18 }, { l: 'Even spread', v: labels.map((_, i) => i / pts), c: '#9db7ec', dash: 1 }], fmt: (x) => pc(x), min: 0, max: 1 }) : '';
    const sumT = `<div class="ds-tframe"><table class="c5-t vs-cst"><thead><tr><th></th><th class="num">Top 10</th><th class="num">Top 50</th><th class="num">80% of sales from</th></tr></thead><tbody>${Object.keys(DIM).map((kk) => { const x = ST[kk]; return `<tr class="${kk === k ? 'on' : ''}"><td><b>${DIM[kk][0]}</b><small>${n0(x.n)} in all</small></td><td class="num">${pc(x.top10, x.top10 < 0.1 ? 1 : 0)}</td><td class="num">${x.n > 50 ? pc(x.top50, x.top50 < 0.1 ? 1 : 0) : '<span class="vp-mu">All</span>'}</td><td class="num">${n0(x.n80)}<small>${pc(x.n80 / Math.max(1, x.n))} of them</small></td></tr>`; }).join('')}</tbody></table></div>`;
    // dependency by cluster
    const seCl = {}; sc.ses.forEach((x) => { seCl[x.s.id] = x.c.id; }); const dep = sc.cls.map((c) => { const cb = bk.filter((r) => seCl[r.seId] === c.id); const cs = sc.ses.filter((x) => x.c === c).map((x) => x.s.gmv); const a = concStats(cb.map((r) => r.gmv)); const n5 = Math.max(1, Math.round(a.n * 0.05)); a.top10 = a.n ? a.cum[n5 - 1] : 0; const b = concStats(cs); const t3 = b.cum[Math.min(3, b.n) - 1] || 0; return { c, cu: a.n ? a.top10 : null, se: t3 }; });
    const med = (xs) => { const v = xs.filter((x) => x != null).sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)] : 0; }; const mCu = med(dep.map((d) => d.cu)), mSe = med(dep.map((d) => d.se));
    const flag = (d) => [d.cu != null && d.cu > mCu * 1.4 ? 'Leans on few customers' : '', d.se > mSe * 1.3 ? 'Leans on few SEs' : ''].filter(Boolean);
    const depT = dep.length > 1 ? `<div class="ds-tframe"><table class="c5-t"><thead><tr><th>Cluster</th><th class="num">Top 5% of customers</th><th class="num">Top 3 SEs</th><th>Dependency</th></tr></thead><tbody>${dep.sort((a, b) => flag(b).length - flag(a).length || (b.se - a.se)).map((d) => `<tr><td><b>${esc(d.c.name)}</b><small>${esc(d.c.cm)}</small></td><td class="num">${d.cu == null ? '<span class="vp-mu">—</span>' : pc(d.cu, 1)}</td><td class="num">${pc(d.se, 1)}</td><td>${flag(d).length ? flag(d).map((f) => P.badge(f, 'warn', true)).join(' ') : '<span class="vp-mu">Spread out</span>'}</td></tr>`).join('')}</tbody></table></div>` : '';
    const fl = dep.filter((d) => flag(d).length);
    return card('Sales concentration', '', `<div class="vs-cc"><div class="vs-ccl">${ln}${P.chartKey([{ l: `Share of sales, ${DIM[k][0].toLowerCase()}`, c: PAL.hi }, { l: 'Even spread', c: '#9db7ec' }])}</div><div class="vs-ccr">${sumT}<p class="vp-mu vs-chf">Key accounts are left out of customers.</p></div></div>${depT ? `<p class="vx-sh vs-chs">Dependency by cluster</p>${depT}` : ''}`,
      `${kai(`<b>${n0(ST.cust.n80)}</b> customers (${pc(ST.cust.n80 / Math.max(1, ST.cust.n))} of those who bought) bring 80% of sales${fl.length ? `; <b>${fl.map((d) => esc(d.c.name)).join('</b> and <b>')}</b> lean${fl.length === 1 ? 's' : ''} most on a few` : ''}.`, '')}${seg('cd', k, Object.keys(DIM).map((kk) => [kk, DIM[kk][0]]))}`, 'vs-ccard'); };

  function drivers(N0, R) {
    const sc = scope(R); const t = totals(sc); const lv = gLv(); const unit = low(lv);
    if (!sc.ses.length) return box('No sales data for these filters', 'Try another cluster, city or dark store.', '');
    const tr = tree(sc, t); const bk = bookOf(sc); const gs = group(sc, lv); const avg = avgOf(gs);
    const life = (k) => bk.filter((r) => r.life === k); const gB = (xs) => sum(xs, (r) => r.gmv);
    const repeatG = gB(life('active')) + gB(life('atrisk')), newG = gB(life('new')), backG = gB(life('reactivated')); const allG = Math.max(1, repeatG + newG + backG);
    const cm = campMix(sc, t); const campSh = Math.min(0.6, cm.gmv / Math.max(1, t.gmv)); const parSh = t.partnr / Math.max(1, t.gmv);
    const selfSh = 0.16 + (hs(sc.cls.map((c) => c.id).join() + 'self') % 9) / 100;
    const xs = sc.ses.map((x) => x.s); const t0 = totals0(sc); const ordAll = Math.max(1, t0.orders || sum(xs, (s0) => s0.orders)); const campO = Math.min(0.6, (sum(cm.rows, (x) => x.o) * 1.35) / ordAll);
    // visited this month: SEs' finished visits spread over their customer book (the prototype keeps no per-customer visit log)
    const cov = Math.min(0.95, sum(xs, (s0) => s0.vC || 0) * 0.9 / Math.max(1, bk.length)); const vis = bk.filter((r) => (hs(r.id + 'v') % 1000) / 1000 < cov); const visSh = gB(vis) / Math.max(1, gB(bk));
    const k1 = kpis(
      kpX('Sales per SE', 'user', L(t.gmv / Math.max(1, tr[0].cur)), [kwX(`Across ${n0(tr[0].cur)} SEs`, 'mu'), ''], P.kCmp(t.gmv / Math.max(1, tr[0].cur), P.kPrev('vd-sps', t.gmv / Math.max(1, tr[0].cur), { per: perKey() }), perKey())),
      kpX('Orders per visit', 'cart', tr[2].cur.toFixed(2), [kwX(tr[2].r >= 0 ? 'Up on last month' : 'Down on last month', tr[2].r >= 0 ? '' : 'crit'), `<span class="ov-kchg">${dlt(tr[2].r)}</span>`], P.kCmp(tr[2].cur, tr[2].cur / (1 + tr[2].r), 'month')),
      kpX('Order size', 'rupee', P.inr(tr[3].cur), [kwX(tr[3].r >= 0 ? 'Up on last month' : 'Down on last month', tr[3].r >= 0 ? '' : 'crit'), `<span class="ov-kchg">${dlt(tr[3].r)}</span>`], P.kCmp(tr[3].cur, tr[3].cur / (1 + tr[3].r), 'month')),
      kpX('Repeat customers', 'repeat', pc(repeatG / allG), [kwX('Share of customer sales', 'mu'), ''], P.kCmp(repeatG / allG, P.kPrev('vd-rep', repeatG / allG, { per: perKey(), sp: 0.05 }), perKey(), { abs: 1, pt: 1 })));
    // AI strip: what the rest of the month needs (was a section)
    const left = Math.max(0.5, sc.md - sc.el); const tM = t.monthTarget || t.month; const needD = Math.max(0, tM - t0.gmv) / left; const runD = t0.gmv / Math.max(0.5, sc.el); const miss = sum(xs, (s0) => Math.max(0, (s0.vP || 0) - (s0.vC || 0)));
    const missV = miss * tr[2].cur * tr[3].cur; const gapM = Math.max(0, tM - t0.gmv); /* 8 Dec UX review: the missed visits in rupees (missed × orders per visit × order size), not a claim that they close the gap */
    const ai = strip(needD > runD ? `Missed planned visits cost about <b>${L(missV)}</b> this month${missV >= gapM ? ', more than the gap' : ''}, so getting them done is the quickest way to the target.` : `Selling at today's rate reaches the <b>${L(tM)}</b> target; <b>${L(runD)}</b> a day is enough.`, '');
    // what on-pace units do differently (was a section): the AI line on Sales mix
    const on = gs.filter((g) => P.vpOnPace(g.pace)), off = gs.filter((g) => !P.vpOnPace(g.pace)); const mOf = (ys, f) => (ys.length ? sum(ys, f) / ys.length : 0);
    const df = DIFF.map(([k, l, f, fm]) => ({ l, fm, a: mOf(on, f), b: mOf(off, f) })).map((x) => Object.assign(x, { gap: x.b ? x.a / x.b - 1 : 0 })).sort((a, b) => b.gap - a.gap)[0];
    const mixC = card('Sales mix', 'Share of retail GMV by how, from whom and on what it was sold', `<div class="vs-dg">${[
      dTile('Order channel', 'Who placed the order', [['Self-ordered in app', selfSh], ['SE-assisted', 1 - selfSh, DN0]], pc(selfSh), 'self-ordered'),
      dTile('SE visits', 'Sales from customers visited this month', [['Not visited', 1 - visSh], ['Visited', visSh, DN0]], pc(1 - visSh), 'not visited'),
      dTile('Customer type', 'Repeat, new or returning', [['Repeat', repeatG / allG], ['New', newG / allG], ['Came back', backG / allG]], pc(repeatG / allG), 'repeat'),
      dTile('Campaign sales', 'Share of retail GMV', [['Campaigns', campSh], ['Other sales', 1 - campSh, DN0]], pc(campSh), 'campaigns'),
      dTile('Campaign orders', 'Share of all orders', [['Campaigns', campO], ['Other orders', 1 - campO, DN0]], pc(campO), 'campaigns'),
      dTile('Brand', 'Partnr against other brands', [['Partnr', parSh], ['Other brands', 1 - parSh, DN0]], pc(parSh), 'Partnr'),
    ].join('')}</div><p class="vs-dn2">Campaign sales and orders count orders from shops a live campaign targeted, placed while it ran. SE visits is estimated from finished visits.</p>`,
      kai(on.length && off.length && df ? `On-pace ${unit} differ most on <b>${esc(df.l.toLowerCase())}</b>: ${df.fm(df.a)} against ${df.fm(df.b)} in those behind. Repeat customers carry <b>${pc(repeatG / allG)}</b> of sales, so at-risk customers matter more than new ones.` : `Repeat customers carry <b>${pc(repeatG / allG)}</b> of sales; campaigns bring <b>${pc(campSh)}</b>.`, ''));
    // concentration: the top fifth, click for who they are
    const cSE = concOf(xs, (s0) => s0.gmv), cST = concOf(group(sc, 'store'), (g) => g.gmv), cCU = concOf(bk.filter((r) => !r.kam && r.gmv > 0), (r) => r.gmv); /* 7 Dec audit: customers who bought, without key accounts, as on Customers */
    const cTile = (k, l, c, noun) => dTile(l, `${n0(c.n)} of ${n0(c.all)} ${noun}`, [['Top 20%', c.share], ['Other 80%', 1 - c.share, DN0]], pc(c.share), 'of sales', `data-act="modal" data-n="vsConc" data-k="${k}"`);
    const concC = card('Sales concentration', 'Share of retail GMV from the top 20%; pick one to see who they are', `<div class="vs-dg vs-dg3">${cTile('se', 'Top 20% of SEs', cSE, 'SEs')}${cTile('store', 'Top 20% of dark stores', cST, 'dark stores')}${cTile('cust', 'Top 20% of customers', cCU, 'customers who bought')}</div>`,
      kai(`The top fifth of customers bring <b>${pc(cCU.share)}</b> of sales: losing a few key customers would show at once in the month.`, ''));
    void concC; /* 9 Dec: replaced by concCard */
    return `${k1}${ai}${chainCard(sc, t)}${mixC}${concCard(sc, t)}`;
  }

  /* =================== Cluster · city · dark store detail page (7 Dec user: "clicking … should open a detail page with performance, targets, SEs, everything") =================== */
  const unitScope = (lv, id) => { const N = P.vpNat(); const all = []; N.cl.forEach((c) => (c.list || []).forEach((s) => all.push({ s, c })));
    const ses = all.filter((x) => (lv === 'cluster' ? x.c.id === id : lv === 'city' ? x.s.city === id : x.s.store === id)); const cls = [...new Set(ses.map((x) => x.c))];
    return { N, cls, ses, q: { cl: (cls[0] || {}).id || '', dcity: lv === 'city' ? id : lv === 'store' ? (ses[0] || { s: {} }).s.city : '', dstore: lv === 'store' ? id : '' }, narrowed: lv !== 'cluster', el: N.V.el, md: N.V.md, T: N.V.T }; };
  function terrPage(R) {
    const lv = ['cluster', 'city', 'store'].includes(R.q.lv) ? R.q.lv : 'cluster'; const id = R.arg || ''; const sc = unitScope(lv, id);
    if (!sc.ses.length) return `<div class="vp">${box(`No sales data yet for ${id}`, 'Its figures show here once the first orders sync.', '')}</div>`;
    const t = totals(sc); const c = sc.cls[0]; const name = lv === 'cluster' ? c.name : id; const PL = PERL[perKey()]; const mon = MON();
    const nat = scope({ q: {} }); const ndN = drvX(nat.ses.map((x) => x.s)); const gAll = group(nat, lv); const me = gAll.find((g) => (lv === 'cluster' ? g.c.id === id : g.id === id)) || group(sc, lv)[0]; const avgN = avgOf(gAll);
    const rank = gAll.slice().sort((a, b) => b.pace - a.pace).findIndex((g) => g === me) + 1;
    const nx = lv === 'cluster' ? 'city' : lv === 'city' ? 'store' : 'se'; const below = group(sc, nx).sort((a, b) => a.pace - b.pace);
    const stores = new Set(sc.ses.map((x) => x.s.store)).size, cities = new Set(sc.ses.map((x) => x.s.city)).size;
    const path = lv === 'cluster' ? '' : `<a href="${terrHref('cluster', { c })}">${esc(c.name)}</a> · ${lv === 'store' ? `<a href="#/vpterr/${encodeURIComponent(sc.q.dcity)}?lv=city">${esc(sc.q.dcity)}</a> · ` : ''}`;
    const reason = me.pace >= 1 ? whyUp(me, avgN) : why(me, avgN);
    const head = `<section class="cc5 vz-hd"><div><div class="vx-hdm">${P.badge(LV[lv][1], 'info', false)}${pill(me.pace)}<span class="vs-rk">#${rank} of ${gAll.length} ${esc(low(lv))}</span></div>
      <p class="vx-hdp">${path}CM <a href="#/vpcm/${esc(c.id)}">${esc(c.cm)}</a> · ${n0(sc.ses.length)} SEs${lv !== 'store' ? ` · ${n0(stores)} dark stores` : ''}${lv === 'cluster' ? ` · ${n0(cities)} cities` : ''}</p></div>
      <div class="vx-hda">${ask(c.id, `${name} is at ${pc(me.pace)} of pace, mostly because of ${reason}. What is the plan this week?`, 'Nudge CM')}<a class="btn sm" href="#/vpcampnew?cl=${encodeURIComponent(c.id)}">Create campaign</a></div></section>`;
    const k1 = kpis(
      kpi(`Retail GMV · ${PERK[perKey()]}`, 'rupee', L(t.gmv), L(t.month), t.gmv, t.exp, `Against expected by now (${L(t.exp)})`),
      kpi(`${mon} projection`, 'trendup', L(t.proj), L(t.monthTarget || t.month), t.proj, t.monthTarget || t.month, 'Against the month target', true),
      kpi(`Partnr GMV · ${PERK[perKey()]}`, 'box', L(t.partnr), L(t.m.partnr.month), t.partnr, t.m.partnr.exp, `Against expected by now (${L(t.m.partnr.exp)})`),
      kpi(`New customers · ${PERK[perKey()]}`, 'userplus', n0(t.newc), n0(t.m.newc.month), t.newc, t.m.newc.exp, `Against expected by now (${n0(t.m.newc.exp)})`));
    const wb = below[0]; const ai = strip(me.pace >= 1 ? `<b>${esc(name)}</b> is on pace, mostly because of ${esc(reason)}.${wb && wb.pace < 1 ? ` <b>${esc(wb.name)}</b> is the one part behind.` : ''}` : `<b>${esc(name)}</b> is <b>${L(Math.max(0, t.exp - t.gmv))}</b> behind its target, mostly because of ${esc(reason)}${wb ? `; <b>${esc(wb.name)}</b> is furthest behind` : ''}.`,
      wb && nx !== 'se' ? open(terrHref(nx, wb), `Open ${wb.name}`) : wb ? open(`#/vpse/${encodeURIComponent(wb.id)}`, `Open ${wb.name}`) : '');
    const t0 = totals0(sc); const ddAll = daily(t0, sc.el); const dd = perKey() === 'month' ? ddAll : ddAll.slice(-7); const off = ddAll.length - dd.length; const plan = (t.monthTarget || t.month) / sc.md; const nb = dd.filter((v) => v < plan).length;
    const days = card('Sales by day', 'Retail GMV each day against the daily plan', `<div class="vs-ch vs-chc">${P.vbars({ h: 220, fmt: (v) => P.inr(v, { k: 1 }), label: 'Sales by day against plan', vl: 'Sales', target: { v: plan, l: 'Plan a day' }, items: dd.map((v, i0) => { const i = i0 + off; return { l: `${ddAll.dates[i]} ${mon.slice(0, 3)}`, tl: `${ddAll.dates[i]} ${mon}`, v, c: v >= plan ? PAL.primary : PAL.mid }; }), key: [{ l: 'At or above plan', c: PAL.primary }, { l: 'Below plan', c: PAL.mid }] })}</div>`,
      kai(`<b>${nb} of ${dd.length}</b> days were below the <b>${L(plan)}</b> daily plan.`, ''));
    const d = drvX(sc.ses.map((x) => x.s)); const ex = [['aov', 'Order size', me.aov, avgN.aov, (v) => P.inr(v)], ['opse', 'Orders per SE', me.opse, avgN.opse, (v) => v.toFixed(1)]];
    const whyC = card('Pace drivers', '', `<div class="vs-wy">${DRV.map(([kk, l, fm]) => [l, d[kk], ndN[kk], fm]).concat(ex.map((e) => [e[1], e[2], e[3], e[4]])).map(([l, a, b, fm]) => { const r = a / Math.max(1e-9, b); return `<div class="vs-mpd"><span>${esc(l)}</span><b class="num ${r < 0.97 ? 'neg' : ''}">${fm(a)}</b><small>India ${fm(b)}</small></div>`; }).join('')}</div>`,
      kai(`Against India, the weakest is <b>${esc(wdOf(me, ndN))}</b>; ${me.growth != null ? `sales are ${me.growth >= 0 ? 'up' : 'down'} <b>${pc(Math.abs(me.growth))}</b> on last month` : 'no last-month figure yet'}.`, ''));
    const tgC = card('Targets', '', `<div class="vs-pv">${['gmv', 'partnr', 'orders', 'newc'].map((k) => { const m = t.m[k]; const f = METRIC[k][1]; return `<div class="vs-pvr vs-pvx"><span><b>${esc(METRIC[k][0])}</b></span>${P.prog(m.act / Math.max(1, m.month), { marker: m.exp / Math.max(1, m.month), title: `Expected by now: ${f(m.exp)}` })}<span class="num">${f(m.act)} <em>/ ${f(m.month)}</em></span>${pill(m.act / Math.max(1, m.exp))}</div>`; }).join('')}</div>`, '');
    // the level below
    const bCols = nx === 'se' ? [
      { k: 'name', l: 'SE', v: (g) => g.name, r: (g) => `<b>${esc(g.name)}</b>` },
      { k: 'ach', l: `Sold · ${PL.toLowerCase()}`, v: (g) => g.gmv / Math.max(1, g.month), r: (g) => `<span class="vs-ach">${P.prog(g.gmv / Math.max(1, g.month), { marker: g.exp / Math.max(1, g.month) })}<span class="num">${L(g.gmv)} <em>of ${L(g.month)}</em></span></span>` },
      { k: 'pace', l: 'Pace', v: (g) => g.pace, r: (g) => pill(g.pace) },
      { k: 'orders', l: 'Orders', num: 1, v: (g) => g.orders, r: (g) => n0(g.orders) },
      { k: 'why', l: 'Holding it back', v: (g) => g.pace, r: (g) => { const s = g.xs[0] || {}; return g.pace >= 1 ? '<span class="vp-mu">Nothing stands out</span>' : (s.flags || [])[0] ? P.badge(s.flags[0], 'warn', true) : P.badge(wdOf(g, ndN).replace(/^./, (z) => z.toUpperCase()), 'warn', true); } },
    ] : [
      { k: 'name', l: LV[nx][1], v: (g) => g.name, r: (g) => `<b>${esc(g.name)}</b>` },
      { k: 'n', l: 'SEs', num: 1, v: (g) => g.n, r: (g) => n0(g.n) },
      { k: 'ach', l: `Sold · ${PL.toLowerCase()}`, v: (g) => g.gmv / Math.max(1, g.month), r: (g) => `<span class="vs-ach">${P.prog(g.gmv / Math.max(1, g.month), { marker: g.exp / Math.max(1, g.month) })}<span class="num">${L(g.gmv)} <em>of ${L(g.month)}</em></span></span>` },
      { k: 'pace', l: 'Pace', v: (g) => g.pace, r: (g) => pill(g.pace) },
      { k: 'gap', l: 'Behind', tip: "Behind the target expected by today", num: 1, v: (g) => g.gmv - g.exp, r: (g) => (g.gmv < g.exp ? `<span class="neg">${L(g.exp - g.gmv)}</span>` : '<span class="vp-mu">None</span>') },
      { k: 'why', l: 'Holding it back', v: (g) => g.pace, r: (g) => (g.pace >= 1 ? '<span class="vp-mu">Nothing stands out</span>' : P.badge(wdOf(g, ndN).replace(/^./, (z) => z.toUpperCase()), 'warn', true)) },
    ];
    const bT = tcard(nx === 'se' ? 'SEs' : LV[nx][0], P.table({ id: `vs17-tp-${lv}-${nx}`, rows: below, cols: bCols, search: (g) => g.name, ph: `Search ${low(nx)}`, sort: { k: 'pace', d: 1 }, rowGo: (g) => (nx === 'se' ? `#/vpse/${encodeURIComponent(g.id)}` : terrHref(nx, g)), noCols: true, exportIcon: true, pageSize: 10 }));
    // SEs: best and needing attention
    const seG = group(sc, 'se').sort((a, b) => b.pace - a.pace); const seL = (g) => `<a class="vs-mps" href="#/vpse/${encodeURIComponent(g.id)}"><span><b>${esc(g.name)}</b><small>${esc(g.owner)}${(g.xs[0] || {}).flags && g.xs[0].flags[0] ? ` · ${esc(g.xs[0].flags[0])}` : ''}</small></span>${pill(g.pace)}</a>`;
    const sesC = nx === 'se' ? '' : row(card('Top SEs', '', `<div class="vs-sl">${seG.slice(0, 5).map(seL).join('')}</div>`, ''), card('SEs needing attention', '', `<div class="vs-sl">${seG.slice().sort((a, b) => ((b.xs[0] || {}).sev || 0) - ((a.xs[0] || {}).sev || 0) || a.pace - b.pace).slice(0, 5).map(seL).join('')}</div>`, ''));
    // customers and products
    const bk = bookOf(sc); const lc = (k) => bk.filter((r) => r.life === k).length; const cuC = card('Customers', '', stat3([['Active', n0(lc('active') + lc('new') + lc('reactivated'))], ['At risk', n0(lc('atrisk')), lc('atrisk') ? 'neg' : ''], ['First order pending', n0(lc('firstpending'))]], true),
      kai(lc('atrisk') ? `<b>${n0(lc('atrisk'))}</b> customers have not ordered in 20+ days; winning back half is worth about <b>${L(sum(bk.filter((r) => r.life === 'atrisk'), (r) => r.gmv) * 0.5)}</b>.` : 'No customer is at risk.', ''));
    const it = prodMix(sc, t).items.slice(0, 5); const skC = card('Top SKUs by sales', 'Retail GMV by SKU', `<div class="vs-sl">${it.map((x) => `<div class="vs-mps"><span><b>${esc(x.name)}</b><small>${esc(x.brand)} · ${esc(x.catN)}</small></span><b class="num">${L(x.gmv)}</b></div>`).join('')}</div>`, '');
    return `<div class="vp vp18 vx vz vs-tp">${head}${k1}${ai}${row(days, whyC)}${row(tgC, cuC)}${bT}${sesC}${skC}</div>`;
  }
  if (P.route) { P.route('vpterr', { title: (R) => { const lv = (R.q || {}).lv; const sc = unitScope(['cluster', 'city', 'store'].includes(lv) ? lv : 'cluster', R.arg || ''); return esc(lv === 'city' || lv === 'store' ? R.arg : ((sc.cls[0] || {}).name || R.arg || 'Territory')); }, hdr2: true, noPeriod: true, noFilters: true, filters: [],
    crumbs: (R) => { const lv = (R.q || {}).lv; const sc = unitScope(['cluster', 'city', 'store'].includes(lv) ? lv : 'cluster', R.arg || ''); return [['Sales & Business Analytics', '#/vpanalytics'], ['Territories', '#/vpanalytics?tab=territory'], [lv === 'city' || lv === 'store' ? R.arg : ((sc.cls[0] || {}).name || R.arg)]]; },
    actions: () => '', render: terrPage }); }
  /* ---------- register ---------- */
  P.vpA.overview = withState(overview); P.vpA.territory = withState(territory, ['empty', 'none']); P.vpA.drivers = withState(drivers, ['empty', 'none']); P.vpA.products = products; P.vpA.campaigns = campaigns;
  const aR = P.routes && P.routes.vpanalytics;
  if (aR) { const a0 = aR.actions; aR.actions = function () { const t = (P.R && P.R.q && P.R.q.tab) || 'overview'; const base = ({ overview: 'Month to date', territory: 'Month to date', drivers: 'Month to date', products: 'Month to date', campaigns: 'This month', opps: 'Open items', trends: 'Planned' })[t];
    if (!base) return a0 ? a0.apply(this, arguments) : ''; return ''; /* 4 Dec user comment: "remove" the All India · Month to date scope line */ }; }
  // Preview state sits outside the dashboard (user: "should be changeable outside the dashboard"): a fixed prototype control, bottom-right, on the Sales tabs
  const pvDock = () => { const R = P.R || {}; const t = (R.q && R.q.tab) || 'overview'; let el = document.getElementById('vs-pvdock'); const want = (R.name === 'vpanalytics' && (t === 'overview' || t === 'territory')) || (R.name === 'vpteam' && t === 'ses') || (R.name === 'vpbeat' && t !== 'field') || R.name === 'vpfield' || R.name === 'vpnudges';
    if (!want) { if (el) el.remove(); return; } if (!el) { el = document.createElement('div'); el.id = 'vs-pvdock'; document.body.appendChild(el); } const h = `<span>Prototype</span>${pvSel()}`; if (el.getAttribute('data-v') !== pvNow()) { el.innerHTML = h; el.setAttribute('data-v', pvNow()); } };
  // Cluster · City · Dark store filters sit on the tab line (user: "filters should be in the same line as the tabs")
  const mvF = () => { const R = P.R || {}; if (!['vpanalytics', 'vpteam', 'vpcustomers', 'vpproducts', 'vpbeat', 'vpfield', 'vpnudges', 'vpvisits'].includes(R.name)) return; // 8 Dec user: Visits & calls period sits left of the filters, as on Nudges
    // the territory path sits above the page title (7 Dec user: not under the tab line)
    const kk = document.querySelector('.app .main .hero2 .hero2-k'); if (kk) { const want = R.name === 'vpanalytics' && (R.q || {}).tab === 'territory' && S.crumb ? S.crumb : ''; if (kk.getAttribute('data-vs') !== want) { if (want) { if (!kk.hasAttribute('data-orig')) kk.setAttribute('data-orig', kk.innerHTML); kk.innerHTML = want; kk.classList.add('vs-kk'); } else if (kk.hasAttribute('data-orig')) { kk.innerHTML = kk.getAttribute('data-orig'); kk.classList.remove('vs-kk'); } kk.setAttribute('data-vs', want); } } const nav = document.querySelector('.app .main .vp > nav.tabs'); const fb = document.querySelector('.app .main .hero2 .fbar-main');
    if (R.name === 'vpanalytics') { const ha = document.querySelector('.app .main .hero2 .hero2-acts'); if (ha && fb && fb.parentNode !== ha) { fb.classList.add('vs-hfb'); ha.appendChild(fb); } /* 9 Dec user: the page must follow cluster, city and dark store, so the filters are back */ if (ha) { const h = gctl(); let el = ha.querySelector('.vs-gctl'); if (!el) { el = document.createElement('div'); el.className = 'vs-gctl vs-hctl'; ha.appendChild(el); } if (el.getAttribute('data-h') !== h) { el.innerHTML = h; el.setAttribute('data-h', h); } } return; } // 7 Dec user: controls on the right of the page header; the level switch replaces the Cluster / City / Dark store filters
    { const hero = document.querySelector('.app .main .hero2'); if (hero) { let ha = hero.querySelector('.hero2-acts'); if (!ha) { ha = document.createElement('div'); ha.className = 'hero2-acts'; hero.appendChild(ha); } ha.classList.add('vs-hacts'); // 7 Dec user: period and filters sit at the right end of the page title row, never on the tab line
      document.querySelectorAll('.app .main .vp > nav.tabs .vs-gctl, .app .main .vq-perr .vs-gctl').forEach((g) => { ha.querySelectorAll('.vs-gctl').forEach((o) => o.remove()); g.classList.add('vs-hctl'); ha.appendChild(g); }); // 7 Dec: CM & Team has no tab line now (.vq-perr)
      if (fb && fb.parentNode !== ha) { fb.classList.add('vs-hfb'); ha.appendChild(fb); } } return; }
    if (nav && R.name === 'vpanalytics') { const h = gctl(); let el = nav.querySelector('.vs-gctl'); if (!el) { el = document.createElement('div'); el.className = 'vs-gctl'; const fm = nav.querySelector('.fbar-main'); nav.insertBefore(el, fm || null); } if (el.getAttribute('data-h') !== h) { el.innerHTML = h; el.setAttribute('data-h', h); } } };
  const mvAll = () => { mvF(); try { pvDock(); } catch (e) { /* ignore */ } };
  let qm = 0; try { new MutationObserver(() => { if (qm) return; qm = setTimeout(() => { qm = 0; mvAll(); }, 40); }).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* ignore */ }
  if (P.late) P.late.push({ o: 5, f: () => { clearTimeout(qm); qm = 0; mvAll(); } }); // 23 Dec user (glitches): the filters move into the page header in the same frame as the redraw, not 40 ms later

  P.css && P.css(`
  .vs-row{display:grid;gap:16px;margin-top:16px}.vs-r2{grid-template-columns:repeat(2,minmax(0,1fr))}@media (max-width:1100px){.vs-r2{grid-template-columns:1fr}}
  .vp > .vs-c,.vp > section.vs-c,.vp > .vs-tc,.vp > .vs-lbc{margin-top:16px}
  .vs-c{display:flex;flex-direction:column;min-width:0}.vs-c > .c5-h{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin:0 0 16px}.vs-c > .c5-h .c5-ht{min-width:0}
  .vs-c .vs-ch,.vs-c .dsc,.vs-c .vz,.vs-c .dsc-rl{width:100%}
  body .app .main .vs-c .dsc-rr:not(#a):not(#b){grid-template-columns:minmax(150px,1.7fr) minmax(0,1.2fr) 68px 40px 48px}
  .vs-s3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:0 0 16px}.vs-s3 > div{display:flex;flex-direction:column;gap:6px}
  .vs-s3 span{font:500 12px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#5b6478}.vs-s3 b{font:600 20px/1.2 Geist,Inter,sans-serif;color:#14224a}.vs-s3 b.neg{color:#b42318}
  .vs-prog{display:flex;flex-direction:column;gap:20px;flex:1;justify-content:space-between}.vs-prog .vs-s3{margin:0}.vs-prog .dsc-g{max-width:320px;margin:0 auto}
  .vs-pv{display:flex;flex-direction:column}.vs-pvh,.vs-pvr{display:grid;grid-template-columns:minmax(160px,1fr) minmax(0,2.2fr) 170px 120px;align-items:center;gap:16px}
  .vs-pvh{padding:0 0 8px;border-bottom:1px solid #eef0f4;font:500 12px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#5b6478}.vs-pvh .num{text-align:right}
  .vs-pvr{padding:12px 0;border-bottom:1px solid #eef0f4;text-decoration:none;color:inherit}.vs-pvr:last-child{border-bottom:0}.vs-pvr:hover b{color:#2f5fc4}
  .vs-pvr > span:first-child{display:flex;flex-direction:column;gap:2px;min-width:0}.vs-pvr b{font:600 14px Inter,sans-serif;color:#14224a}.vs-pvr small{font:400 12.5px Inter,sans-serif;color:#687083}
  .vs-pvr > .num{text-align:right;font:600 14px Geist,Inter,sans-serif;color:#14224a}.vs-pvr > .num em{font-style:normal;font-weight:500;color:#8a93a8}.vs-pvr .prog{height:8px}body .app .main .vs-pvr .prog:not(#a):not(#b){overflow:visible}body .app .main .vs-pvr .prog > b:not(#a):not(#b){display:block!important;top:-4px;bottom:-4px;width:2px;background:#8a96b3;opacity:1}
  .vs-lb{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:32px}@media (max-width:1100px){.vs-lb{grid-template-columns:1fr}}
  .vs-lbh{margin:0 0 4px;font:500 12px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#5b6478}
  .vs-lbr{display:grid;grid-template-columns:28px minmax(0,1.3fr) minmax(0,1fr) 52px;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #eef0f4;text-decoration:none;color:inherit}.vs-lbr:last-child{border-bottom:0}.vs-lbr:hover b{color:#2f5fc4}
  .vs-lbn{display:flex;flex-direction:column;gap:2px;min-width:0}.vs-lbn b{font:600 14px Inter,sans-serif;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vs-lbn small{font:400 12.5px Inter,sans-serif;color:#687083;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .vs-lbb{position:relative;height:8px;border-radius:4px;background:#eef1f6}.vs-lbb i{position:absolute;left:0;top:0;bottom:0;border-radius:4px}.vs-lbb u{position:absolute;top:-4px;bottom:-4px;width:2px;background:#14224a;opacity:.45;border-radius:1px}
  .vs-lbv{text-align:right;font:600 14px Geist,Inter,sans-serif;color:#14224a}.vs-lbv.neg{color:#b42318}
  .vs-ovw{display:flex}.vs-ovw > .vs-c{flex:1}.vs-c .ov-sku a{grid-template-columns:40px minmax(0,1fr) auto!important}.vs-c .ov-sku img{width:40px;height:40px;object-fit:contain;border-radius:8px;background:#f5f7fb}
  .vs-c .ov-sku a:last-child{border-bottom:0}.vs-c .ov-sku .v b.neg{color:#b42318}.vs-c .ov-sku .v b.pos{color:#0b7a47}
  .vs-cl{display:flex;flex-direction:column}.vs-clr{display:grid;grid-template-columns:minmax(0,1fr) auto 80px;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #eef0f4;text-decoration:none;color:inherit}.vs-clr:last-child{border-bottom:0}.vs-clr:hover b{color:#2f5fc4}
  .vs-clr > span:first-child{display:flex;flex-direction:column;gap:2px;min-width:0}.vs-clr b{font:600 14px Inter,sans-serif;color:#14224a}.vs-clr small{font:400 12.5px Inter,sans-serif;color:#687083}.vs-clr > b.num{text-align:right;font-family:Geist,Inter,sans-serif}.vs-clr .tmx-pri{white-space:nowrap}
  .vs-scope{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin:4px 0 16px}.vs-scope h2{margin:0;font:600 20px/1.2 Inter,sans-serif;color:#14224a;letter-spacing:-.01em}.vs-scope p{margin:4px 0 0;font:400 13.5px Inter,sans-serif;color:#687083}
  .vs-crumbs{display:flex;align-items:center;gap:8px;margin:0 0 4px;font:500 13px Inter,sans-serif;color:#687083}.vs-crumbs a{color:#1d4590;text-decoration:none}.vs-crumbs a:hover{color:#2f5fc4}
  .vs-scope .pseg a{display:inline-flex;align-items:center;height:28px;padding:0 12px;border-radius:6px;font:500 13px Inter,sans-serif;color:#44506c;text-decoration:none}.vs-scope .pseg a.on{background:#fff;color:#14224a;font-weight:600;box-shadow:0 1px 2px rgba(16,24,40,.08)}
  .vs-tc td small{display:block;margin-top:2px;font:400 12.5px Inter,sans-serif;color:#687083}.vs-tc td .neg{color:#b42318}.vs-tc td .pos{color:#0b7a47}
  body .app .main .vs-tc .tscroll:not(#a):not(#b):not(#c){border:1px solid #e8ebf1!important;border-radius:8px!important;overflow-x:auto}
  body .app[class*="r-vp"] .main :is(.vs-tc, .vp-ttl) tr[data-act="go"] > td:last-child:not(#a):not(#b){padding-right:16px!important}
  body .app[class*="r-vp"] .main :is(.vs-tc, .vp-ttl) tr[data-act="go"] > td:last-child:not(#a):not(#b)::after{display:none!important;content:none!important}
  .vs-sku{display:inline-flex;align-items:center;gap:12px}.vs-sku img{width:36px;height:36px;object-fit:contain;border-radius:8px;background:#f5f7fb;flex:none}.vs-sku > span{display:flex;flex-direction:column;gap:2px}
  .vs-hmw{overflow-x:auto;border:1px solid #e8ebf1;border-radius:8px}.vs-hm{width:100%;border-collapse:separate;border-spacing:0;font:400 13px Inter,sans-serif}
  .vs-hm th{background:#f4f6fa;color:#6b7385;font:600 12px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:12px 16px;text-align:right;white-space:nowrap}.vs-hm th.n,.vs-hm td.n{text-align:left}
  .vs-hm td{padding:12px 16px;border-top:1px solid #eef0f4;text-align:right;color:#14224a;white-space:nowrap;font-variant-numeric:tabular-nums}.vs-hm td.n a{color:#14224a;text-decoration:none}.vs-hm td.n a:hover{color:#2f5fc4}
  .vs-hm td.vs-hc{border-left:1px solid #fff}.vs-hm .vs-d{display:block;font:500 11.5px Geist,Inter,sans-serif;font-style:normal}.vs-hm .vs-d.up,.vs-hm .vs-d.dn{color:#14224a;opacity:.75}.vs-hm tr.vs-hmi td{background:#fafbfc;font-weight:600}
  body .app .main .vs-c.sp-tile:not(#a):not(#b):not(#c){padding:20px!important}
  .vs-pvr > .badge,.vs-clr .badge,.vs-tc td .badge{justify-self:end;white-space:nowrap}
  .vs-tc tr.vs-pin > td{background:#f7f8fb;font-weight:600}.vs-tc tr.vs-pin > td small{font-weight:400}.vs-na{color:#a3acc4}
  .vs-tc .vp-coh{display:inline-flex;gap:3px}.vs-tc .vp-coh b{min-width:20px;height:20px;padding:0 4px;border-radius:6px;display:inline-grid;place-items:center;font:600 11.5px Geist,Inter,sans-serif}
  .vs-tc .vp-coh .g{background:#e3f4ea;color:#17713f}.vs-tc .vp-coh .y{background:#fdf6d6;color:#7a5d00}.vs-tc .vp-coh .r{background:#fdecec;color:#b42318}.vs-tc .vp-coh .n{background:#f1f3f7;color:#5b6478}
  .vs-state{display:grid;gap:8px;justify-items:center;padding:64px 16px;margin-top:16px;text-align:center;color:#687083;background:#fff;border:1px solid #e8ebf1;border-radius:8px}.vs-state b{color:#14224a;font:500 16px Inter,sans-serif}
  .vs-skel{display:grid;gap:12px;margin-top:16px}.vs-skel .k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}.vs-skel i{display:block;height:150px;border-radius:8px;background:linear-gradient(90deg,#eef1f6,#f6f8fb,#eef1f6)}.vs-skel i.r{height:44px}
  .vs-partial svg{width:14px;height:14px;flex:none}.vs-partial{display:flex;align-items:center;gap:8px;margin:0 0 16px;padding:10px 14px;border:1px solid #c9d6f2;border-radius:8px;background:#eef3fd;font:400 13px Inter,sans-serif;color:#1d4590}
  .vs-rsw{margin:0 0 16px}.vs-rsw .pseg a{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 12px;border-radius:6px;font:500 13px Inter,sans-serif;color:#44506c;text-decoration:none}.vs-rsw .pseg a.on{background:#fff;color:#14224a;font-weight:600;box-shadow:0 1px 2px rgba(16,24,40,.08)}
  .vs-dn{display:flex;flex-direction:column;align-items:center;gap:16px}
  .vp > nav.tabs.vs-tabs{display:flex;align-items:center}.vp > nav.tabs.vs-tabs > .fbar-main{margin:0 0 0 auto!important;padding:0!important;border:0!important;background:none!important;position:static!important}
  /* 4 Dec round: boxed stats, centred gauge figures and legend, one scrollable ranking, campaign graphs, AI opportunities, prototype dock */
  .vs-s3.bx > div{border:1px solid #e8ebf1;border-radius:8px;padding:12px 16px;background:#fff}
  .vs-prog .vs-s3 > div{align-items:center;text-align:center}
  .vs-chc .dsc-key{justify-content:center}
  body .app .main .vp .ov-k .ov-kw.warn:not(#a):not(#b):not(#c){color:#b54708!important}
  .vs-lbt,.vs-lbr{grid-template-columns:28px minmax(0,1.4fr) minmax(0,1fr) 88px 56px!important}
  .vs-lbt{display:grid;gap:12px;align-items:center;padding:0 12px 8px 0;border-bottom:1px solid #eef0f4;font:600 11.5px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#6b7385}.vs-lbt .num{text-align:right}
  .vs-lb1{max-height:432px;overflow-y:auto;overscroll-behavior:contain;padding-right:12px;scrollbar-width:thin}
  .vs-lbs{text-align:right;font:500 13.5px Geist,Inter,sans-serif;color:#44506c}.vs-lbv.warn{color:#b54708}
  .vs-cg{display:grid;grid-template-columns:180px minmax(0,1fr);gap:24px;align-items:center;flex:1}.vs-cgd{display:flex;flex-direction:column;align-items:center;gap:12px}.vs-cgd .dsc-key{justify-content:center}
  .vs-cgb{display:flex;flex-direction:column}.vs-cgr{display:flex;flex-direction:column;gap:8px;padding:12px 0;border-bottom:1px solid #eef0f4;text-decoration:none;color:inherit}.vs-cgr:last-child{border-bottom:0}.vs-cgr:hover b{color:#2f5fc4}
  .vs-cgn{display:flex;align-items:center;justify-content:space-between;gap:8px}.vs-cgn b{font:600 14px Inter,sans-serif;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .vs-cgt{display:grid;grid-template-columns:minmax(0,1fr) 72px;align-items:center;gap:12px}.vs-cgt b.num{text-align:right;font:600 14px Geist,Inter,sans-serif;color:#14224a}
  .vs-cgbar{height:8px;border-radius:4px;background:#eef1f6;overflow:hidden}.vs-cgbar i{display:block;height:100%;border-radius:4px;background:#3d63b8}
  @media (max-width:1300px){.vs-cg{grid-template-columns:1fr}}
  .vp > .vs-oai{margin-top:16px}.vs-oai{border:1.5px solid transparent!important;background:var(--ai-fill,linear-gradient(110deg,#f3edff,#fdf1e6)) padding-box,var(--ai-border,linear-gradient(110deg,#d9cdf7,#f3dfb0)) border-box!important}
  .vs-oai h3{display:flex;align-items:center;gap:8px}.vs-oaic{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:8px;background:#fff;color:#7c4ddb}
  .vs-ol{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}@media (max-width:1100px){.vs-ol{grid-template-columns:1fr}}
  .vs-oi{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:center;gap:12px;padding:14px;border-radius:8px;background:rgba(255,255,255,.72);border:1px solid #e8ebf1;cursor:pointer}.vs-oi:hover .vs-oit b{color:#2f5fc4}
  .vs-oit{display:flex;flex-direction:column;gap:2px;min-width:0}.vs-oit b{font:600 14px Inter,sans-serif;color:#14224a}.vs-oit small{font:400 12.5px Inter,sans-serif;color:#687083;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vs-oi > b.num{font:600 14px Geist,Inter,sans-serif;color:#14224a;white-space:nowrap}
  #vs-pvdock{position:fixed;right:16px;bottom:16px;z-index:60;display:flex;align-items:center;gap:8px;padding:6px 8px 6px 12px;border:1px dashed #b9c3da;border-radius:8px;background:#fff;font:500 12px Inter,sans-serif;color:#687083}#vs-pvdock > span{text-transform:uppercase;letter-spacing:.06em;font-size:11px}#vs-pvdock .vp-pv{margin:0}
  .vp > nav.tabs.vs-tabs{align-items:flex-end;gap:16px}.vp > nav.tabs.vs-tabs > .fbar-main{align-self:center;margin:0 0 0 auto!important;transform:translateY(-4px)}
  /* Territories rebuild: map, gap, drivers, sold-so-far cell */
  .vs-mapw{display:flex;justify-content:center;flex:1}.vs-map{max-width:300px;width:100%}.vs-map g.on{cursor:pointer}.vs-map g.on:hover{opacity:.85}
  .vs-c > .dsc-key{justify-content:center;margin-top:12px}
  .vs-gp{display:flex;flex-direction:column;gap:2px;flex:1}.vs-gpr{display:grid;grid-template-columns:minmax(110px,1fr) minmax(0,2fr) 84px;align-items:center;gap:12px;padding:8px 0;cursor:pointer}.vs-gpr:hover .vs-gpn{color:#2f5fc4}
  .vs-gpn{font:500 13.5px Inter,sans-serif;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vs-gpb{position:relative;height:12px}.vs-gpb i{position:absolute;top:0;bottom:0;border-radius:4px}.vs-gpb i.n{background:#d2564b}.vs-gpb i.p{background:#3d63b8}.vs-gpb u{position:absolute;left:50%;top:-4px;bottom:-4px;width:1px;background:#9aa6bd}
  .vs-gpr > b.num{text-align:right;font:600 13.5px Geist,Inter,sans-serif;color:#14224a}.vs-gpr > b.neg{color:#b42318}.vs-more{margin:8px 0 0;text-align:center;font:400 12.5px Inter,sans-serif;color:#687083}
  .vs-drh,.vs-dr{display:grid;grid-template-columns:minmax(180px,1.2fr) repeat(3,minmax(0,1fr));gap:24px;align-items:center}
  .vs-drh{padding:0 0 8px;border-bottom:1px solid #eef0f4;font:600 11.5px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#6b7385}.vs-drh em{font-style:normal;font-weight:500;text-transform:none;letter-spacing:0;color:#8a93a8;margin-left:4px}
  .vs-dr{padding:12px 0;border-bottom:1px solid #eef0f4;cursor:pointer}.vs-dr:last-of-type{border-bottom:0}.vs-dr:hover .vs-drn b{color:#2f5fc4}
  .vs-drn{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}.vs-drn b{font:600 14px Inter,sans-serif;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .vs-drc{display:grid;grid-template-columns:minmax(0,1fr) 64px;align-items:center;gap:10px}.vs-drc b.num{text-align:right;font:600 13.5px Geist,Inter,sans-serif;color:#14224a}
  .vs-drb{position:relative;height:8px;border-radius:4px;background:#eef1f6}.vs-drb i{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:#3d63b8}.vs-drb u{position:absolute;top:-4px;bottom:-4px;width:2px;background:#14224a;opacity:.55;border-radius:1px}
  .vs-drc.weak .vs-drb i{background:#f4b6af}.vs-drc.weak b.num{color:#b42318}
  .vs-ach{display:grid;grid-template-columns:minmax(90px,1fr) auto;align-items:center;gap:10px;min-width:200px}.vs-ach .num{font:600 13.5px Geist,Inter,sans-serif;color:#14224a;white-space:nowrap}.vs-ach em{font-style:normal;font-weight:500;color:#8a93a8;margin-left:4px}
  body .app .main .vs-ach .prog:not(#a):not(#b){overflow:visible;height:8px}body .app .main .vs-ach .prog > b:not(#a):not(#b){display:block!important;top:-4px;bottom:-4px;width:2px;background:#8a96b3;opacity:1}
  /* 4 Dec user: VP KPI cards follow DS §6.6 (195px, padding 20 22 18, number 4px top / 10px bottom); the footer sits at the bottom so the number and its line get room */
  body .app[class*="r-vp"] .main .c5-kpi.ov-k:not(#a):not(#b):not(#c){padding:20px!important;display:flex!important;flex-direction:column!important}
  body .app[class*="r-vp"] .main .c5-kpi.ov-k .c5-hero:not(#a):not(#b){margin:4px 0 10px!important}
  body .app[class*="r-vp"] .main .c5-kpi.ov-k .c5-pace:not(#a):not(#b){margin-top:0!important}
  /* 7 Dec DS audit: progress bars use the DS blue gradient; tables framed (1px #e8ebf1, 8px); no line after the last row */
  .vs-cgbar i,.vs-drb i,.vs-lbb i{background:linear-gradient(90deg, #9db7ec 0%, #7d9de0 45%, #5b80d0 80%, #3d63b8 100%)!important}
  body .app .main .vs-tc .tscroll:not(#a):not(#b):not(#c):not(#d){border:1px solid #e8ebf1!important;border-radius:8px!important}
  .vs-dr:not(:has(+ .vs-dr)){border-bottom:0}
  .vs-oi{grid-template-columns:auto minmax(0,1fr) auto!important}.vs-oi > b.num{grid-column:2;grid-row:2;font-size:13px!important}.vs-oi > .btn{grid-column:3;grid-row:1 / span 2}
  /* 7 Dec feedback round: map, gap card fill, compact risk tags, header path */
  .vs-bw{display:flex;flex-direction:column}.vs-bwr{display:grid;grid-template-columns:minmax(0,1fr) 150px 104px;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid #eef0f4;cursor:pointer}.vs-bwr:last-child{border-bottom:0}.vs-bwr:hover .vs-bwn b{color:#2f5fc4}
  .vs-bwn{display:flex;flex-direction:column;gap:2px;min-width:0}.vs-bwn b{font:600 14px Inter,sans-serif;color:#14224a}.vs-bwn small{font:400 12.5px/1.4 Inter,sans-serif;color:#687083;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.vs-bwr > .vs-bws{text-align:right}.vs-bwr > :last-child{justify-self:end}.vs-bws{font:600 13.5px Geist,Inter,sans-serif;color:#14224a;white-space:nowrap}.vs-bws small{font-weight:500;color:#8a93a8}
  .vs-mg{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(300px,1fr);gap:28px;align-items:start}@media (max-width:1100px){.vs-mg{grid-template-columns:1fr}}.vs-mgm{display:flex;flex-direction:column;align-items:center;gap:12px}.vs-mapL{max-width:520px!important}.vs-map g.on{cursor:pointer}.vs-map g.on:hover path{opacity:.85}
  .vs-mp{display:flex;flex-direction:column;gap:12px;padding:16px;border:1px solid #e8ebf1;border-radius:8px}.vs-mph{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}.vs-mph span{display:flex;flex-direction:column;gap:2px}.vs-mph b{font:600 16px Inter,sans-serif;color:#14224a}.vs-mph small{font:400 12.5px Inter,sans-serif;color:#687083}
  .vs-mpk{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.vs-mpk > div{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border:1px solid #e8ebf1;border-radius:8px}.vs-mpk span{font:500 11.5px Inter,sans-serif;color:#5b6478}.vs-mpk b{font:600 16px Geist,Inter,sans-serif;color:#14224a}.vs-mpk b.neg{color:#b42318}.vs-mpk small{font:400 11.5px Inter,sans-serif;color:#8a93a8}
  .vs-mpai{display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border-radius:8px;border:1.5px solid transparent;background:var(--ai-fill,linear-gradient(110deg,#f3edff,#fdf1e6)) padding-box,var(--ai-border,linear-gradient(110deg,#d9cdf7,#f3dfb0)) border-box;font:400 13px/1.45 Inter,sans-serif;color:#14224a}.vs-mpai .vs-oaic{width:22px;height:22px;flex:none}
  .vs-mpd{display:grid;grid-template-columns:minmax(0,1fr) auto 90px;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #eef0f4;font:400 13px Inter,sans-serif;color:#14224a}.vs-mpd:last-of-type{border-bottom:0}.vs-mpd b{font:600 13.5px Geist,Inter,sans-serif}.vs-mpd b.neg{color:#b42318}.vs-mpd small{text-align:right;color:#8a93a8;font-size:12px}
  .vs-mps{display:flex;align-items:center;justify-content:space-between;padding:6px 0;text-decoration:none;font:500 13.5px Inter,sans-serif;color:#14224a}.vs-mps:hover{color:#2f5fc4}.vs-mpa{display:flex;gap:8px;margin-top:4px}
  .vs-tr{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:16px 32px;align-items:start}.vs-trt{grid-column:1 / -1}.vs-trw .vx-sh{margin-top:0}.vs-trt{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.vs-trt span{font:500 13px Inter,sans-serif;color:#5b6478}.vs-trt b{font:600 24px Geist,Inter,sans-serif;color:#14224a}.vs-trt small{font:400 12.5px Inter,sans-serif;color:#8a93a8}
  .vs-trx{display:flex;align-items:stretch;gap:8px}.vs-trx > em{align-self:center;font:500 16px Inter,sans-serif;color:#8a93a8;font-style:normal}.vs-trx > em:first-child{display:none}.vs-trn{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;padding:10px 12px;border:1px solid #e8ebf1;border-radius:8px}.vs-trn span{font:500 11.5px Inter,sans-serif;color:#5b6478}.vs-trn b{font:600 16px Geist,Inter,sans-serif;color:#14224a}.vs-trn small{font:400 11.5px Inter,sans-serif;color:#8a93a8}
  .vs-mx{display:flex;flex-direction:column;gap:16px}.vs-mxh{display:flex;justify-content:space-between;gap:8px;margin-bottom:6px}.vs-mxh b{font:500 13.5px Inter,sans-serif;color:#14224a}.vs-mxh small{font:400 12.5px Inter,sans-serif;color:#687083}
  .vs-df,.vs-tg{display:flex;flex-direction:column}.vs-dfh,.vs-dfr{display:grid;grid-template-columns:minmax(0,1.4fr) repeat(3,minmax(0,1fr));gap:8px;align-items:center;padding:9px 0;border-bottom:1px solid #eef0f4;font:400 13.5px Inter,sans-serif;color:#14224a}.vs-dfh,.vs-tgh{font:500 12px Inter,sans-serif!important;color:#5b6478!important;padding-top:0}.vs-dfr:last-child,.vs-tgr:last-child{border-bottom:0}.vs-dfr > *:not(:first-child),.vs-dfh > *:not(:first-child){text-align:right}.vs-dfr b{font:600 13.5px Geist,Inter,sans-serif}
  .vs-tgh,.vs-tgr{display:grid;grid-template-columns:minmax(0,1.2fr) repeat(2,minmax(0,1fr)) 130px;gap:8px;align-items:center;padding:9px 0;border-bottom:1px solid #eef0f4;font:400 13.5px Inter,sans-serif;color:#14224a}.vs-tgr b{font-weight:500}.vs-tgr > :last-child{justify-self:end}
  .vs-cc{display:flex;flex-direction:column;gap:12px}.vs-ccr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr) 56px;gap:12px;align-items:center}.vs-ccr > div{display:flex;flex-direction:column}.vs-ccr b{font:500 13.5px Inter,sans-serif;color:#14224a}.vs-ccr > b.num{font:600 14px Geist,Inter,sans-serif;text-align:right}.vs-ccr small{font:400 12px Inter,sans-serif;color:#8a93a8}.vs-ccn{margin:0;text-align:right;font:400 12px Inter,sans-serif;color:#8a93a8}
  .vs-lv{display:flex;flex-direction:column}.vs-lvh,.vs-lvr{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr) 170px;gap:16px;align-items:center;padding:10px 0;border-bottom:1px solid #eef0f4}.vs-lvh{font:500 12px Inter,sans-serif;color:#5b6478;padding-top:0}.vs-lvr:last-child{border-bottom:0}.vs-lvr > span:first-child{display:flex;flex-direction:column;gap:2px}.vs-lvr b{font:500 14px Inter,sans-serif;color:#14224a}.vs-lvr small{font:400 12.5px Inter,sans-serif;color:#687083}.vs-lvb{display:grid;grid-template-columns:minmax(0,1fr) 72px;gap:10px;align-items:center}.vs-lvb b.num{font:600 14px Geist,Inter,sans-serif;text-align:right}.vs-lva{display:flex;justify-content:flex-end}
  .vs-rk{font:500 12.5px Inter,sans-serif;color:#5b6478}.vs-sl{display:flex;flex-direction:column}.vs-sl .vs-mps{border-bottom:1px solid #eef0f4;padding:9px 0}.vs-sl .vs-mps:last-child{border-bottom:0}.vs-sl .vs-mps > span{display:flex;flex-direction:column;gap:2px}.vs-sl .vs-mps small{font:400 12px Inter,sans-serif;color:#8a93a8}.vs-sl .vs-mps b.num{font:600 13.5px Geist,Inter,sans-serif}.vs-wy .vs-mpd:last-child{border-bottom:0}.vs-pvx{grid-template-columns:112px minmax(0,1fr) max-content 112px!important;gap:12px!important}.vs-pvx .num{white-space:nowrap}
  .vs-gctl{display:flex;gap:6px;align-items:center;margin-left:auto;align-self:center;transform:translateY(-4px);flex:none}.vs-gctl .pseg{flex-wrap:nowrap;flex:none}body .app .main .vs-gctl .pseg > button{white-space:nowrap;padding-left:9px!important;padding-right:9px!important}.vp > nav.tabs.vs-tabs > .vs-gctl + .fbar-main{margin-left:8px!important}
  .vs-map{width:100%;max-width:380px;height:auto}.vs-map circle{cursor:pointer}.vs-map circle:hover{fill-opacity:1}
  .vs-gp{flex:1;justify-content:space-around}
  .vs-oi > .btn{grid-column:2!important;grid-row:1!important}.vs-oit{grid-column:1!important}.vs-oi{grid-template-columns:minmax(0,1fr) auto!important;padding:12px!important;gap:12px!important}.vs-oih{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}.vs-oih b.num{font:600 13px Geist,Inter,sans-serif;color:#14224a}.vs-oit > b{display:block;font:600 13.5px/1.35 Inter,sans-serif;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .hero2-k.vs-kk{display:flex!important;visibility:visible!important}.hero2-k.vs-kk .vs-crumbs{margin:0}
  /* 7 Dec v872 (user review of Sales & Business Analytics) */
  @media (max-width:640px){body .app .main .hero2:has(> .vs-hacts):not(#a){flex-wrap:wrap!important}body .app .main .hero2 > .vs-hacts:not(#a){flex-wrap:wrap;margin-left:0!important;width:100%;max-width:100%;min-width:0}body .app .main .hero2 > .vs-hacts > *:not(#a){flex-wrap:wrap;max-width:100%;min-width:0}body .app .main .hero2 > .hero2-acts:has(> .vs-hctl):not(#a){flex-wrap:wrap;margin-left:0!important;width:100%;min-width:0}body .app .main .hero2 .vs-hctl:not(#a){flex-wrap:wrap;max-width:100%;transform:none;margin-left:0!important;justify-content:flex-start}body .app .main .hero2 > .hero2-acts:not(#a){justify-content:flex-start}body .app .main .hero2 .vs-hctl .pseg:not(#a){width:auto!important;max-width:100%;margin-left:0!important}} /* 8 Dec user: header filter row wraps on phones instead of scrolling the page sideways */
  .vs-hctl{margin:0!important;transform:none!important;align-self:center}.hero2:has(.vs-hctl){align-items:center}
  .hero2-acts.vs-hacts{display:flex;align-items:center;gap:8px;margin-left:auto;flex-wrap:nowrap}body .app .main .hero2:has(> .vs-hacts):not(#a){display:flex!important;align-items:center;padding-right:0!important}body .app .main .hero2 > .vs-hacts:not(#a){margin-right:0!important} /* 7 Dec user: controls end flush with the cards, as on the CM dashboard */.hero2:has(.vs-hacts){align-items:center}body .app .main .hero2 .fbar-main.vs-hfb{margin:0!important;padding:0!important;border:0!important;background:none!important;position:static!important;transform:none!important;width:auto!important;flex:none}.vs-hfb .fbar-fw,.vs-hfb .fbar-f{margin:0!important}
  body .app .main .vs-c.vs-att:not(#ds){background:radial-gradient(65% 120% at 0% 0%, rgba(245,118,98,.17) 0%, rgba(245,118,98,.06) 50%, transparent 82%),radial-gradient(65% 120% at 100% 100%, rgba(245,118,98,.14) 0%, rgba(245,118,98,.05) 50%, transparent 82%),#fff!important}
  .vs-att .vs-bwr{grid-template-columns:minmax(0,1fr) auto auto!important}
  .vs-c > .c5-h > .c5-r{display:flex;align-items:center;gap:8px;align-self:flex-start}
  .vs-kv{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#14224a!important}.vs-kv > span{color:#8a93a8}
  .vs-c .ov-sku .v.vs-kvr{display:flex;flex-direction:column;align-items:flex-end;gap:4px}.vs-kvr > span{display:inline-flex;align-items:baseline;gap:6px}.vs-kvr small{font:400 12px Inter,sans-serif;color:#8a93a8}.vs-kvr b.num{font:600 14px Geist,Inter,sans-serif;color:#14224a}.vs-kvr b.vs-kvs{font-weight:500;font-size:13px;color:#44506c}
  .vs-ol{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
  .vs-oi.vs-oi2{display:flex!important;flex-direction:column;align-items:stretch;gap:6px!important;padding:12px!important;cursor:pointer}
  .vs-oik{display:inline-flex;align-items:center;gap:6px;font:500 12px Inter,sans-serif}.vs-oik i{width:7px;height:7px;border-radius:50%;background:currentColor}.vs-oik.neg{color:#b42318}.vs-oik.pos{color:#17713f}
  .vs-oit2{font:500 14px/1.4 Inter,sans-serif;color:#14224a;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:39px}
  .vs-oif{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px}.vs-oiv small{font:400 12px Inter,sans-serif;color:#8a93a8}.vs-oiv b{font:600 13.5px Geist,Inter,sans-serif;color:#14224a}
  @media (max-width:1100px){.vs-ol{grid-template-columns:1fr}}
  .vs-dg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.vs-dt{display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px;border:1px solid #e8ebf1;border-radius:8px;text-align:center}.vs-dtc{cursor:pointer}.vs-dtc:hover{border-color:#a9c0ee;background:#fafcff}
  .vs-dth{margin:0;font:600 14px Inter,sans-serif;color:#14224a}.vs-dts{margin:-4px 0 4px;font:400 12.5px Inter,sans-serif;color:#687083}.vs-dt .dsc-key{justify-content:center;flex-wrap:wrap}.vs-dtl{font:500 12.5px Inter,sans-serif;color:#2f5fc4}
  .vs-cn{display:flex;flex-direction:column;gap:2px}.vs-cn b{font:600 13.5px Inter,sans-serif;color:#14224a}.vs-cn small{font:400 12.5px Inter,sans-serif;color:#687083}
  .vs-dn2{margin:12px 0 0;font:400 12.5px Inter,sans-serif;color:#687083}
  @media (max-width:1100px){.vs-dg{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .vs-mg.vs-mg2{grid-template-columns:minmax(0,1fr) minmax(380px,440px)!important;align-items:stretch!important;gap:24px!important}.vs-mg2 .vs-mgm{justify-content:center}.vs-mg2 .vs-mapL{max-width:560px!important;max-height:620px}
  .vs-mp.vs-mp2{height:100%;max-height:720px;box-sizing:border-box}.vs-mpe{font:500 12px Inter,sans-serif!important;color:#8a93a8!important}.vs-mpl{flex:1;min-height:80px;overflow:auto;margin-top:-4px}.vs-mpl .vs-mps{border-bottom:1px solid #eef0f4;padding:8px 0}.vs-mpl .vs-mps:last-child{border-bottom:0}.vs-mpsv{display:inline-flex;align-items:center;gap:10px}.vs-mpsv small{font:500 12.5px Geist,Inter,sans-serif;color:#687083}
  .vs-mp2 .vs-mpa{justify-content:flex-end;margin-top:auto;padding-top:8px}.vs-mp2 .vx-sh .vp-mu{font-weight:400}.vs-mpd b.pos{color:#17713f}
  .vs-map circle.vs-mdot{cursor:pointer}.vs-map circle.vs-mdot:hover{opacity:.85}
  .vs-cta{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;padding:0;border:1px solid #e4e7ec;border-radius:8px;background:#fff;font:500 12.5px Inter,sans-serif;color:#344054;cursor:pointer;white-space:nowrap}.vs-cta svg{width:14px;height:14px}.vs-cta:hover{border-color:#a9c0ee;color:#163a7f}
  body .app .main [id^="tbl-vs17-t3-"] table tr > :last-child:not(#a){position:sticky!important;right:0!important;z-index:2;background:#fff!important;box-shadow:-10px 0 10px -10px rgba(20,34,74,.18);width:48px;padding-left:8px!important;padding-right:12px!important}body .app .main [id^="tbl-vs17-t3-"] table thead tr > :last-child:not(#a){background:#f7f8fb!important}
  `);
  // no Cluster / City / Dark store dropdowns on this page any more, so a cluster picked on Territories must not keep filtering the other tabs unseen
  /* 9 Dec user: the Cluster / City / Dark store filters are back on this page, so they are no longer cleared here */
})();
