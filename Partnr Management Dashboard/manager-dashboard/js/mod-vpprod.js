/* VP · Products & Brands, rebuilt from the 7 Dec in-depth review (products-brands-vp-review-7dec.md; user: "Yes, build it").
   Page: period (Today · Week · Month, as the sibling VP pages) and Cluster · City · Dark store in the header; one KPI row above the tabs, the same on every tab (§6.68):
   Retail GMV and Partnr GMV against target, Lost demand, Suggestions ordered; one line under each number; every KPI opens its AI note. No card has a subtext (7 Dec feedback).
   Tabs (7 Dec, second round: Overview and Categories merged): Overview (biggest movers · sales by category as a donut · brand share by category, hover per bar ·
   sales by territory and Partnr share by territory with the target in small grey text; a share row opens the categories behind it · Partnr share trend · best and worst sellers) ·
   All products (the CM's All products tab: category tree, then the products with search, Brand, Rank by and a total row; a row opens #/vpproducts/<sku>) ·
   Pitch & availability (pitch funnel · SKUs by pitch conversion · pitching by CM team (one bar per CM's team) · lost demand by product, a row shows where it ran out ·
   cancellations with stat tiles · returns / warranty claims, a row lists each return or claim).
   Territory views switch between Clusters, Cities and Dark stores. Actions: Create campaign (pre-filled, global or for a cluster), Ask for focus day (a nudge to the CM:
   the focus day stays the CM's lever), Flag stock (to supply), Nudge CM. The VP contacts CMs only.
   Sample models (the prototype has no stock feed, pitch log, parts-request log or returns feed): stock-outs, not-stocked requests, pitching, returns, the 18% Partnr share target,
   reason for each mover (reach · price · stock), bought together. D.skus is scaled so Partnr products add up to each cluster's Partnr GMV and the rest to its other sales.
   Loaded after mod-vpses.js. */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined' || !P.routes || !P.routes.vpproducts || !P.vpNat) return;
  const esc = P.esc; const ic = P.ic; const D = P.D; const S = (P.S.vpprod = P.S.vpprod || {});
  const sum = (xs, f) => xs.reduce((a, x) => a + (f ? (+f(x) || 0) : x), 0); const pc = (v, d) => P.pct(v, d || 0); const n0 = (v) => P.num(Math.round(v || 0)); const L = (v) => P.inr(v); const first = (n) => String(n || '').split(' ')[0];
  const hs = (t) => { let h = 7; t = String(t); for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; };
  const CATN = { lub: 'Lubricants', flt: 'Filters', brk: 'Brakes', trn: 'Transmission', ele: 'Electricals', cab: 'Cables', spr: 'Spares' };
  const CAMPP = { lub: 'Partnr engine oil', trn: 'Chain kits', brk: 'Brake pads & shoes', flt: 'Filters', ele: 'Batteries' }; // the campaign form's product list
  const TS = 0.18; // Partnr share target (sample: 20 Nov audit, "target 18.0%"); the client sets brand targets, not confirmed per cluster
  const G = 'linear-gradient(90deg, #9db7ec 0%, #7d9de0 45%, #5b80d0 80%, #3d63b8 100%)';
  const pts = (d) => `${d >= 0 ? '+' : '−'}${Math.abs(d * 100).toFixed(1)} pts`;
  const sg = (g) => `${g >= 0 ? '+' : '−'}${pc(Math.abs(g))}`;

  /* ---------- period and territory level ---------- */
  const per = () => (['today', 'week', 'month'].includes(S.per) ? S.per : 'month');
  const PERL = { today: 'today', week: 'this week', month: 'this month' }; const VSL = { today: 'vs same day last week', week: 'vs last week', month: 'vs last month' };
  const lv = () => (['cl', 'city', 'store'].includes(S.lv) ? S.lv : 'cl'); const LVO = [['cl', 'Clusters'], ['city', 'Cities'], ['store', 'Dark stores']];

  /* ---------- building blocks ---------- */
  const strip = (html, act) => `<section class="vp-ais"><span class="vp-aiic">${ic('sparkle', 15)}</span><div class="vp-aist">${html}</div>${act ? `<div class="vp-aisa">${act}</div>` : ''}</section>`;
  const nudge = (cl, txt, label, cls) => `<button type="button" class="btn ${cls || 'sm'}" data-act="modal" data-n="vpNudgeCm" data-cl="${esc(cl)}" data-text="${esc(txt)}">${esc(label)}</button>`;
  const camp = (o, cls) => `<button type="button" class="btn ${cls || 'xs'}" data-act="vpProdCamp" data-obj="${esc(o.obj || 'brand')}" data-prod="${esc(o.prod || 'All categories')}" data-cl="${esc(o.cl || '')}">${esc(o.label || 'Create campaign')}</button>`;
  const focus = (cl, txt, cls) => nudge(cl, txt, 'Ask for focus day', cls || 'xs');
  const flag = (sku, where, cls) => `<button type="button" class="btn ${cls || 'xs'}" data-act="modal" data-n="vpFlagStock" data-sku="${esc(sku)}" data-where="${esc(where)}">Flag stock</button>`;
  const kp = (o) => P.kpiCard(Object.assign({ chip: '' }, o)).replace('cc5 c5-kpi s3', 'cc5 c5-kpi ov-k');
  const kw = (t, tone) => `<span class="ov-kw ${tone === 'crit' ? 'neg' : tone === 'warn' ? 'warn' : tone === 'mu' ? 'mu' : ''}">${t}</span>`;
  const kc = (t) => `<span class="ov-kchg">${t}</span>`;
  // card: title only (user, 7 Dec: no subtext under section titles); the ✦ AI button sits in the header, left of the controls (§6.30)
  const card = (t, sub, body, right, cls, ai) => `<section class="cc5 vs-c ${cls || ''}"><div class="c5-h"><div class="c5-ht"><h3>${esc(t)}</h3></div>${ai || right ? `<div class="c5-r">${ai ? kai(ai, '') : ''}${right || ''}</div>` : ''}</div>${body}</section>`;
  const tcard = (title, tb) => `<section class="vp-ps vp-ttl vs-tc">${tb.replace('<div class="tbar">', `<div class="tbar"><span class="tt"><h3 class="vp-tth">${esc(title)}</h3></span>`)}</section>`;
  const row = (...xs) => `<div class="vs-row vs-r${xs.length}">${xs.join('')}</div>`;
  const seg = (k, cur, opts) => `<div class="pseg" role="tablist">${opts.map(([v, l]) => `<button type="button" role="tab" aria-selected="${cur === v}" class="${cur === v ? 'on' : ''}" data-act="vpprod" data-k="${k}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;
  const kai = (html, more) => (P.kai ? P.kai(html, more) : '');
  P.A.vpprod = (d) => { S[d.k] = d.v; };
  const status = (r) => (r >= 1.1 ? ['Ahead', ''] : r >= 1 ? ['On pace', ''] : r >= 0.85 ? ['Slightly behind', 'warn'] : r >= 0.5 ? ['Behind', 'crit'] : ['Far behind', 'crit']);
  // product pictures: real photos where one fits; every other product uses one placeholder photo (oilFilter.webp) until real photos come (user, 7 Dec).
  // The yellow chain-kit and brake-shoe packs are Partnr packs, so other brands never get them.
  const PH = 'oilFilter.webp';
  const pic = (x) => { const IMGS = { lub: x.brand === 'Partnr' ? 'partnr-oil.webp' : 'oil10w30.webp', flt: 'oilFilter.webp', brk: /disc/i.test(x.name) ? 'discPads.webp' : x.partnr ? 'brake-shoe.webp' : PH, trn: x.partnr ? 'chain-kit.webp' : PH, ele: PH, cab: PH };
    const im = x.img && !/\.svg$/.test(x.img) && (x.partnr || !/chain-kit|brake-shoe/.test(x.img)) ? x.img : IMGS[x.cat]; return `<img src="assets/${esc(im || PH)}" alt="" loading="lazy">`; };
  // ranked bars: amount bars in the DS blue gradient; mk = India tick (navy), tg = target tick (grey)
  const bars = (rows, opt) => { const mx = Math.max(1e-9, ...rows.map((r) => Math.max(r.v, r.tg || 0, r.mk || 0, r.gb || 0))); return `${opt && opt.h ? `<div class="vy-scr" style="height:${opt.h}px">` : ''}<div class="vy-bars">${rows.map((r) => `<div class="vy-br" ${r.act || ''}${r.h ? ` data-h="${esc(r.h)}"` : ''}><span class="vy-bl">${r.lh || esc(r.l)}</span><span class="vy-bt">${r.gb != null ? `<s style="width:${Math.min(100, r.gb / mx * 100).toFixed(1)}%"></s>` : ''}<i style="width:${Math.max(2, r.v / mx * 100).toFixed(1)}%${r.c ? `;background:${r.c}` : ''}"></i>${r.mk != null ? `<u style="left:${Math.min(100, r.mk / mx * 100).toFixed(1)}%"></u>` : ''}${r.tg != null ? `<u class="tg" style="left:${Math.min(100, r.tg / mx * 100).toFixed(1)}%"></u>` : ''}</span><b class="num ${r.cls || ''}">${r.t}</b></div>`).join('')}</div>${opt && opt.h ? '</div>' : ''}${opt && opt.key ? key(opt.key) : ''}`; };
  // chart key: solid swatch for a series, dashed swatch for the target tick (a grey data colour is not allowed, A3)
  const key = (list) => `<div class="dsc-key">${list.map((k) => (k.tg ? `<span><em class="vy-kd${k.h ? ' h' : ''}"></em>${esc(k.l)}</span>` : `<span><i style="background:${k.c}"></i>${esc(k.l)}</span>`)).join('')}</div>`;
  // status fills against a target or what was expected by today (A2 / A11): green on pace, orange a little behind, red behind
  const stF = (r) => (r >= 1 ? '#5cb88e' : r >= 0.85 ? '#efa266' : '#e3827a');
  const TGC = '#cfd5df'; // target bar behind the status bar (A3: target = grey bar)
  const stKey = (a, b, c, t) => [{ l: a, c: '#5cb88e' }, { l: b, c: '#efa266' }, { l: c, c: '#e3827a' }].concat(t ? [{ l: t, c: TGC }] : []); // key items for bars()
  // stat tiles (D10): label, number, one short line in its status colour
  const STC = { good: '#0b7a47', warn: '#a35a00', bad: '#c0322a', '': '#5b6478' };
  const statT = (list) => `<div class="vy-st">${list.map(([l, v, w]) => `<div class="vy-sti"><span>${esc(l)}</span><b>${v}</b>${w ? `<em style="color:${STC[w[1]] || STC['']}">${esc(w[0])}</em>` : ''}</div>`).join('')}</div>`;
  const aiCard = (title, tiles) => `<section class="vy-aic"><div class="vy-aich">${ic('sparkle', 16)}<h3>${esc(title)}</h3></div><div class="vy-aicl vy-aicl${tiles.length}">${tiles.map((t) => `<div class="vy-aici"><div class="vy-aitx"><b>${t.h}</b><span>${t.why}</span></div><div class="vy-aica">${t.act || ''}</div></div>`).join('')}</div></section>`;

  /* ---------- scope: filters and period ---------- */
  const scope = () => { const N = P.vpNat(); const f = P.S.f || {}; const arr = (k) => [].concat(f[k] || []).filter(Boolean); const cf = arr('cluster'), cif = arr('city'), sf = arr('store');
    const md = Math.max(1, (N.V && N.V.md) || 25); const K = { today: 1 / md, week: Math.min(1, 7 / md), month: 1 }[per()];
    const ses = N.ses.filter((s) => (!cf.length || cf.includes(s.cl)) && (!cif.length || cif.includes(s.city)) && (!sf.length || sf.includes(s.store)));
    const cls = N.cl.filter((c) => ses.some((s) => s.cl === c.id)).map((c) => { const tot = sum(N.ses.filter((s) => s.cl === c.id), (s) => s.gmv) || 1; const fc = sum(ses.filter((s) => s.cl === c.id), (s) => s.gmv) / tot * K;
      return Object.assign({}, c, { fc, gmv: c.gmv * fc, partnr: c.partnr * fc, exp: c.exp * fc, prev: c.prev * fc }); });
    const fac = {}; cls.forEach((c) => { fac[c.id] = c.fc; });
    return { N, cls, ses, K, fac, filtered: !!(cf.length || cif.length || sf.length) }; };
  const raw = () => (D.skus || []).filter((x) => x.gmv > 0);
  // per cluster (full month): each SKU's sales; Partnr products add up to the cluster's Partnr GMV, the rest to its other sales; a small per-cluster lean keeps clusters different
  let MC = null, MN = null;
  const byCluster = (N) => { if (MC && MN === N) return MC; MN = N; const R = raw();
    MC = {}; N.cl.forEach((c) => { const w = R.map((x) => ({ x, w: x.gmv * (0.8 + (hs(x.id + c.id) % 40) / 100) })); const wp = sum(w.filter((o) => o.x.partnr), (o) => o.w) || 1, wo = sum(w.filter((o) => !o.x.partnr), (o) => o.w) || 1;
      MC[c.id] = w.map((o) => { const g = o.x.partnr ? c.partnr * o.w / wp : Math.max(0, c.gmv - c.partnr) * o.w / wo; const r = (o.x.prevGmv || o.x.gmv) / o.x.gmv; return { x: o.x, gmv: g, prev: g * r * (0.95 + (hs(o.x.id + c.id + 'p') % 10) / 100) }; }); });
    return MC; };
  const skuRows = (sc) => { const M = byCluster(sc.N); const m = {}; sc.cls.forEach((c) => { const k = sc.fac[c.id]; M[c.id].forEach((o) => { const r = (m[o.x.id] = m[o.x.id] || { id: o.x.id, x: o.x, gmv: 0, prev: 0, by: {}, pby: {} }); r.gmv += o.gmv * k; r.prev += o.prev * k; r.by[c.id] = o.gmv * k; r.pby[c.id] = o.prev * k; }); });
    const tot = sum(Object.values(m), (r) => r.gmv) || 1; const k = tot / Math.max(1, sum(raw(), (x) => x.gmv));
    return Object.values(m).map((r) => { const customers = Math.max(1, Math.round(r.x.customers * k)); return Object.assign(r, { share: r.gmv / tot, g: r.prev ? r.gmv / r.prev - 1 : 0, orders: Math.max(1, Math.round(r.x.orders * k)), customers, newb: Math.round(customers * (0.08 + (hs(r.id + 'nb') % 12) / 100)) }); }).sort((a, b) => b.gmv - a.gmv); };
  const shareOf = (it, f) => { const t = sum(it, (r) => r[f]) || 1; return sum(it.filter((r) => r.x.partnr), (r) => r[f]) / t; };
  const clShare = (sc, c, f) => { const M = byCluster(sc.N)[c.id] || []; const t = sum(M, (o) => o[f]) || 1; return sum(M.filter((o) => o.x.partnr), (o) => o[f]) / t; };

  /* ---------- territories at the chosen level (cluster, city, dark store) ---------- */
  const terr = (sc, l0) => { const l = l0 || lv();
    const cl = sc.cls.map((c) => { const ps = c.gmv ? c.partnr / c.gmv : 0; return { id: c.id, name: c.name, sub: c.cm, c, gmv: c.gmv, prev: c.prev, ps, d: ps - clShare(sc, c, 'prev'), stores: c.stores }; });
    if (l === 'cl') return cl;
    const key = l === 'city' ? 'city' : 'store'; const g = {}; sc.ses.forEach((s) => { const o = (g[s.cl + '|' + s[key]] = g[s.cl + '|' + s[key]] || { id: s[key], name: s[key], cl: s.cl, w: 0, city: s.city }); o.w += s.gmv; });
    const out = []; cl.forEach((t) => { const xs = Object.values(g).filter((o) => o.cl === t.id); const wt = sum(xs, (o) => o.w) || 1;
      const ys = xs.map((o) => { const gmv = t.gmv * o.w / wt; return { o, gmv, lean: 0.6 + (hs(o.id + 'ps') % 80) / 100 }; }); const norm = (t.ps * t.gmv) / Math.max(1e-9, sum(ys, (y) => y.gmv * t.ps * y.lean));
      ys.forEach((y) => { const ps = Math.min(0.6, t.ps * y.lean * norm); out.push({ id: y.o.id, name: y.o.name, sub: key === 'store' ? `${y.o.city} · ${t.name}` : t.name, c: t.c, gmv: y.gmv, prev: t.prev * y.o.w / wt, ps, d: t.d + ((hs(y.o.id + 'pd') % 21) - 10) / 1000, stores: key === 'store' ? 1 : 0 }); }); });
    return out; };
  // category mix of a territory: its cluster's mix with a small lean per territory
  const mixOf = (sc, t) => { const M = byCluster(sc.N)[t.c.id] || []; const tot = sum(M, (o) => o.gmv) || 1; const raw0 = Object.keys(CATN).map((k) => ({ k, v: sum(M.filter((o) => o.x.cat === k), (o) => o.gmv) / tot * (t.id === t.c.id ? 1 : 0.85 + (hs(t.id + k) % 30) / 100) })); const s0 = sum(raw0, (x) => x.v) || 1; const m = {}; raw0.forEach((x) => { m[x.k] = x.v / s0; }); return m; };

  /* ---------- sample models: availability, pitching, why a SKU moved ---------- */
  const AOV = 2350;
  const avail = (sc) => { const by = {}; sc.ses.forEach((s) => { const k = s.cl + '|' + s.store; const o = (by[k] = by[k] || { id: k, cl: s.cl, store: s.store, city: s.city, orders: 0 }); o.orders += (s.orders || 0) * sc.K; });
    const its = raw().slice(0, 12); const stores = Object.values(by).map((o) => { o.orders = Math.round(o.orders); const h = hs(o.cl + o.store + 'av'); const rate = 0.022 + (h % 40) / 1000 + (o.cl === 'STH1' ? 0.035 : o.cl === 'EST' ? 0.012 : 0); const cancel = Math.round(o.orders * rate); const share = o.cl === 'STH1' ? 0.82 : 0.5 + ((h >>> 3) % 25) / 100; const stock = Math.round(cancel * share);
      const req = Math.round(o.orders * (0.004 + ((h >>> 7) % 10) / 1000)); // "not in stock / not in assortment" part requests from SEs (CM-56)
      const cval = Math.round(cancel * AOV * (0.8 + ((h >>> 11) % 40) / 100)); // value of the cancelled orders themselves (sum of their order values), not count × average
      return Object.assign(o, { cancel, cval, stock, lost: stock * AOV, req, reqLost: Math.round(req * AOV * 0.6), rate: o.orders ? cancel / o.orders : 0, top: its.length ? its[(h >>> 5) % its.length].name : '' }); });
    const tot = { orders: sum(stores, (x) => x.orders), cancel: sum(stores, (x) => x.cancel), cval: sum(stores, (x) => x.cval), stock: sum(stores, (x) => x.stock), req: sum(stores, (x) => x.req), reqLost: sum(stores, (x) => x.reqLost) }; tot.lost = tot.stock * AOV; tot.other = tot.cancel - tot.stock; tot.all = tot.lost + tot.reqLost;
    const wsum = sum(its, (x) => 1 + (hs(x.id) % 7)); const skus = its.map((x) => { const w = 1 + (hs(x.id) % 7); const hits = Math.round(tot.stock * w / Math.max(1, wsum)); const units = hits * (1 + (hs(x.id + 'u') % 3)); // lost demand = units on order lines cut because it was out of stock × its selling price
      return { id: x.id, x, hits, units, stores: 3 + (hs(x.id + 's') % 12), lost: Math.round(units * (x.price || 0)), days: 2 + (hs(x.id + 'd') % 9) }; }).sort((a, b) => b.hits - a.hits);
    // 7 Dec (user: "how will the amount be calculated if it is lost demand?"): one definition everywhere. Lost demand = units on order lines
    // cut because the item was out of stock × that item's selling price (the product list), plus SE part requests for items the dark store
    // does not carry × the average item price. The KPI, the AI line, the product list and the store split all add up to the same figure.
    const avgP = its.length ? sum(its, (x) => x.price || 0) / its.length : 0; const sLost = sum(skus, (z) => z.lost); const perHit = tot.stock ? sLost / tot.stock : 0;
    stores.forEach((o) => { o.lost = Math.round(o.stock * perHit); o.reqLost = Math.round(o.req * avgP); });
    tot.lost = sum(stores, (x) => x.lost); tot.reqLost = sum(stores, (x) => x.reqLost); tot.all = tot.lost + tot.reqLost;
    return { stores, tot, skus }; };
  const pitchM = (sc) => { const el = sc.N.V.el || 10; const F = sc.cls.map((c) => { const rec = Math.round(c.ses * 22 * (el / 10) * c.fc); const pit = Math.round(rec * Math.min(0.8, Math.max(0.3, 0.45 + (c.pace - 0.9) * 0.9))); const ord = Math.round(pit * Math.min(0.5, Math.max(0.15, 0.28 + (c.pace - 0.9) * 0.6))); return { id: c.id, c, rec, pit, ord, pr: pit / Math.max(1, rec), orr: ord / Math.max(1, pit) }; });
    return { F, T: { rec: sum(F, (x) => x.rec), pit: sum(F, (x) => x.pit), ord: sum(F, (x) => x.ord) } }; };
  // the reason a SKU moved: stock (ran out), reach (buyers gained or lost) or price (₹ per order); one action each
  const why = (sc, r, A) => { const a = A.skus.find((z) => z.id === r.id); const dl = r.gmv - r.prev; const up = dl >= 0;
    const cs = sc.cls.map((c) => ({ c, d: (r.by[c.id] || 0) - (r.pby[c.id] || 0) })).sort((x, y) => (up ? y.d - x.d : x.d - y.d))[0] || { c: sc.cls[0] || {} }; const c = cs.c;
    const camp0 = (lab) => camp({ obj: r.x.partnr ? 'brand' : up ? 'basket' : 'reactivate', prod: CAMPP[r.x.cat] || 'All categories', cl: c.id, label: lab || 'Create campaign' });
    if (!up && a && a.hits) return { k: 'Stock', c, t: `ran out at ${n0(a.stores)} dark stores, ${n0(a.hits)} orders cancelled`, act: flag(r.x.name, `${a.stores} dark stores in ${c.name}`) };
    if (hs(r.id + 'why') % 2 === 0) { const nb = Math.max(1, Math.round(Math.abs(r.customers - r.customers / (1 + r.g)))); return { k: 'Reach', c, t: `${n0(nb)} ${up ? 'more' : 'fewer'} buyers, mostly in ${esc(c.name)}`, act: camp0(up ? 'Create campaign' : 'Create campaign') }; }
    const pchg = Math.min(0.2, Math.abs(r.g) * 0.6); return { k: 'Price', c, t: up ? `Order value up ${pc(pchg)} after the offer in ${esc(c.name)}` : `Order value down ${pc(pchg)} in ${esc(c.name)}, buyers held steady`, act: focus(c.id, `${r.x.name} is ${up ? 'up' : 'down'} ${pc(Math.abs(r.g))} in your cluster. Please make it the focus for one day this week.`) }; };

  /* ================= KPI row (same on every tab) ================= */
  // D1: number (with "/ target" where there is one) and ONE line under it, in words: the status, then the main reason
  const one = (w, tone, rest) => { const r = rest && (w.length + String(rest).replace(/<[^>]+>|&[a-z#0-9]+;/g, 'x').length) <= 30 ? rest : ''; return [`${kw(w, tone)}${r ? `<span class="ov-kchg">, ${r}</span>` : ''}`]; };
  function kpiRow(sc) {
    const it = skuRows(sc); const gm = sum(sc.cls, (c) => c.gmv), pg = sum(sc.cls, (c) => c.partnr), ex = sum(sc.cls, (c) => c.exp); const share = gm ? pg / gm : 0; const dShare = share - shareOf(it, 'prev');
    const pt = ex * TS; const sR = status(ex ? gm / ex : 1), sP = status(pt ? pg / pt : 1); const A = avail(sc); const { F, T } = pitchM(sc);
    const T0 = terr(sc, 'cl'); const lowP = T0.slice().sort((a, b) => a.ps - b.ps)[0]; const catUp = (() => { const m = {}; it.forEach((r) => { m[r.x.cat] = (m[r.x.cat] || 0) + r.gmv - r.prev; }); return Object.entries(m).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0] || ['lub', 0]; })();
    const lowF = F.slice().sort((a, b) => a.pr - b.pr)[0]; const topLost = A.skus[0]; const worstSt = A.stores.slice().sort((a, b) => (b.lost + b.reqLost) - (a.lost + a.reqLost))[0];
    const prR = T.pit / Math.max(1, T.rec), cvR = T.ord / Math.max(1, T.rec); const VM = P.vpM(per()); const gmV = VM.gmv.a, exV = VM.gmv.exp;
    const gm0 = sum(sc.cls, (c) => c.prev), pg0 = sum(it.filter((r) => r.x.partnr), (r) => r.prev); const nOut = A.skus.filter((z) => z.hits > 0).length;
    // CM pattern (user, 7 Dec: "not satisfied with the KPI subtexts"): status word, then the change vs the previous period as an arrow chip
    const ft = (w, bad, d) => [`<span class="ov-kw ${bad ? 'neg' : ''}">${esc(w)}</span> ${d != null && P.dl ? P.dl(d) : ''}`];
    return `<section class="vp-pulse ov"><div class="vp-k4">${[
      /* 8 Dec (N2, N3): Retail and Partnr GMV are the shared KPI tiles (mod-vpmetrics.js): value / month target, pace word, change against expected by today */
      P.vpKpi('gmv', { M: VM, card: { ai: `Retail GMV is <b>${L(gmV)}</b> against <b>${L(exV)}</b> expected by today. <b>${esc(CATN[catUp[0]])}</b> moved most (${catUp[1] >= 0 ? 'up' : 'down'} ${L(Math.abs(catUp[1]))}), mostly through the SKUs in Biggest movers. Orders over ₹50,000 (KAM) are not counted.` } }),
      P.vpKpi('partnr', { M: VM, card: { ai: `Partnr is <b>${pc(share, 1)}</b> of retail GMV against an ${pc(TS)} target (${pts(dShare)} ${VSL[per()]}). ${lowP ? `<b>${esc(lowP.name)}</b> is lowest at ${pc(lowP.ps, 1)}, mostly because Partnr runs out or is pitched after other brands there.` : ''}` } }),
      kp({ l: 'Lost demand', icon: 'alert', v: L(A.tot.all), cmp: P.kCmp(A.tot.all, P.kPrev('vp-lost', A.tot.all, { per: per(), sp: 0.15 }), per(), { inv: 1 }), foot: ft(`${n0(nOut)} products ran out`, nOut > 0, null),
        ai: `About <b>${L(A.tot.all)}</b> of sales was lost ${PERL[per()]}: <b>${n0(A.tot.stock)}</b> orders cancelled because stock ran out and <b>${n0(A.tot.req)}</b> part requests for items the dark store does not carry. ${topLost ? `<b>${esc(topLost.x.name)}</b> ran out most` : ''}${worstSt ? `, and <b>${esc(worstSt.store)}</b> lost the most.` : '.'}`, href: '#/vpproducts?tab=pitch' }),
      kp({ l: 'Suggestions ordered', icon: 'phone', t: 'AI-suggested products that became orders', v: pc(cvR), cmp: P.kCmp(cvR, P.kPrev('vp-sug', cvR, { per: per(), sp: 0.08 }), per()), foot: ft(prR < 0.6 ? 'Pitched too little' : 'Pitched on most visits', prR < 0.6, null),
        ai: `Of <b>${n0(T.rec)}</b> products the AI suggested, SEs pitched <b>${pc(prR)}</b> and <b>${pc(T.ord / Math.max(1, T.pit))}</b> of those became orders. ${lowF ? `<b>${esc(lowF.c.name)}</b> pitches least (${pc(lowF.pr)}), mostly because SEs skip the suggestions on short visits.` : ''}`, href: '#/vpproducts?tab=pitch' }),
    ].join('')}</div></section>`;
  }

  /* ================= Tab 1 · Overview ================= */
  // all brands first (sales by category, SKUs by sales, sales by territory), then Partnr (share by territory against the target)
  function overview(sc) {
    const it = skuRows(sc); const A = avail(sc);
    // 1 · biggest movers by sales change (CM-94 nationally): what moved, the reason in one line, one action on the right
    const mv = it.slice().sort((a, b) => Math.abs(b.gmv - b.prev) - Math.abs(a.gmv - a.prev)).slice(0, 3);
    const aiC = aiCard('Biggest movers by sales change', mv.map((r) => { const w = why(sc, r, A); const dl = r.gmv - r.prev; return { h: `${esc(r.x.name)} <em class="${dl < 0 ? 'neg' : 'pos'}">${dl < 0 ? '−' : '+'}${L(Math.abs(dl))}</em>`, why: w.t, act: w.act }; }));
    // best and worst sellers, all brands (renamed from 'SKUs by sales', user 7 Dec)
    const rk = S.rk === 'bot' ? 'bot' : 'top'; const xs = rk === 'top' ? it.slice(0, 6) : it.slice(-6).reverse();
    const topC = card('Best and worst sellers', '', `<div class="ov vy-sk"><div class="ov-sku">${xs.map((r) => `<a href="#/vpproducts/${encodeURIComponent(r.id)}">${pic(r.x)}<span class="nm"><b>${esc(r.x.name)}</b><small>${esc(r.x.brand)}</small></span><span class="v"><b class="num">${L(r.gmv)}</b><small>${pc(r.share, 1)} of sales</small></span></a>`).join('')}</div></div>`,
      seg('rk', rk, [['top', 'Most sold'], ['bot', 'Least sold']]), 'vy-tp',
      xs[0] ? (rk === 'top' ? `<b>${esc(xs[0].x.name)}</b> sells most, mostly because almost every dark store stocks it and SEs pitch it on most visits.` : `<b>${esc(xs[0].x.name)}</b> sells least, mostly because few dark stores stock it and SEs rarely pitch it.`) : '');
    // 4 · sales by territory, all brands, against what was expected by today (status colours, A11)
    const ls = ['cl', 'city', 'store'].includes(S.lvs) ? S.lvs : 'cl';
    const TS0 = terr(sc, ls).map((t) => { const exp = (t.c.exp || 0) * (t.gmv / Math.max(1, t.c.gmv)) * (ls === 'cl' ? 1 : 0.93 + (hs(t.id + 'xp') % 15) / 100); return Object.assign({}, t, { exp, r: exp ? t.gmv / exp : 1 }); });
    const slow = TS0.slice().sort((a, b) => a.r - b.r)[0]; const SL = TS0.length > 8 ? TS0.slice().sort((a, b) => a.r - b.r) : TS0.slice().sort((a, b) => b.gmv - a.gmv); // every territory; the list scrolls inside the card
    const slC = card('Sales by territory', '', bars(SL.map((x) => ({ lh: `${esc(x.name)}<small>${esc(x.sub)}</small>`, l: x.name, v: x.gmv, t: `${L(x.gmv)}<small class="vy-tg"> / ${L(x.exp)}</small>`, c: stF(x.r), cls: x.r < 0.85 ? 'neg' : '' })), { h: 364, key: stKey('On pace', 'Slightly behind', 'Behind') }),
      seg('lvs', ls, LVO), 'vy-sh', slow ? `<b>${esc(slow.name)}</b> is furthest behind what was expected by today, mostly because its chain-kit and battery orders fell.` : '');
    // 5 · Partnr share by territory against the target (status colours, A11); a cluster row opens its CM's SEs
    const share = shareOf(it, 'gmv'); const T = terr(sc).sort((a, b) => a.ps - b.ps); const many = T.length > 8; const show = many ? T : T.slice().reverse(); // every territory; the list scrolls inside the card
    const shC = card('Partnr share by territory', '', bars(show.map((x) => ({ lh: `${esc(x.name)}<small>${esc(x.sub)}</small>`, l: x.name, v: x.ps, t: `${pc(x.ps, 1)}<small class="vy-tg"> / ${pc(TS)}</small>`, c: stF(x.ps / TS), cls: x.ps < TS * 0.85 ? 'neg' : '', act: `data-act="drawer" data-n="vpPsT" data-id="${esc(x.id)}" data-l="${lv()}" title="See the categories behind"` })), { h: 364, key: stKey(`At the ${pc(TS)} target`, 'Slightly below', 'Below') }),
      seg('lv', lv(), LVO), 'vy-sh', T[0] ? `Partnr is <b>${pc(share, 1)}</b> of sales against the ${pc(TS)} target. <b>${esc(T[0].name)}</b> is lowest, mostly because Partnr runs out there or SEs pitch other brands first.` : '');
    const C = catParts(sc);
    return `${aiC}${row(C.caT, C.brC)}${P.vpLostIns ? P.vpLostIns(A.skus) : ""}${row(slC, shC)}${row(C.trC, topC)}`; /* 8 Dec user: Lost demand insights list */
  }

  /* ---------- category parts of the Overview (VP-21; Categories tab merged into Overview, user 7 Dec) ---------- */
  function catParts(sc) {
    const it = skuRows(sc); const tg = sum(it, (r) => r.gmv) || 1; const share = shareOf(it, 'gmv'); const dShare = share - shareOf(it, 'prev'); const cats = Object.keys(CATN);
    // 1 · GMV by category
    const CA = cats.map((k) => { const xs = it.filter((r) => r.x.cat === k); const t = sum(xs, (r) => r.gmv), tp = sum(xs.filter((r) => r.x.partnr), (r) => r.gmv), pt = sum(xs, (r) => r.prev), pp = sum(xs.filter((r) => r.x.partnr), (r) => r.prev); return { id: k, name: CATN[k], gmv: t, prev: pt, s: t ? tp / t : 0, d: (t ? tp / t : 0) - (pt ? pp / pt : 0), n: xs.length }; }).filter((x) => x.gmv > 0);
    const CD = CA.slice().sort((a, b) => b.gmv - a.gmv); const cCol = (k) => P.palAt(CD.findIndex((x) => x.id === k));
    const caT = card('Sales by category', '', `<div class="vy-dnw">${P.donut({ parts: CD.map((x) => ({ l: x.name, v: x.gmv, c: cCol(x.id) })), center: pc(CD[0].gmv / tg), sub: CD[0].name, label: 'Sales by category', size: 200 })}</div>${P.chartKey(CD.map((x) => ({ l: x.name, c: cCol(x.id) })))}`, '', 'vy-fill vy-dn',
      `<b>${esc(CD[0].name)}</b> sells most (${pc(CD[0].gmv / tg)} of GMV), then <b>${esc(CD[1].name.toLowerCase())}</b> and <b>${esc(CD[2].name.toLowerCase())}</b>; the three make up ${pc((CD[0].gmv + CD[1].gmv + CD[2].gmv) / tg)} of sales.`);
    // 3 · brand share within one category, Partnr in navy
    const bc = CATN[S.bc] ? S.bc : 'lub'; const ys = it.filter((r) => r.x.cat === bc); const yt = sum(ys, (r) => r.gmv) || 1; const br = {}; ys.forEach((r) => { const o = (br[r.x.brand] = br[r.x.brand] || { name: r.x.brand, gmv: 0, partnr: r.x.partnr }); o.gmv += r.gmv; }); const BR = Object.values(br).sort((a, b) => b.gmv - a.gmv).slice(0, 8);
    const lead = BR.find((b) => !b.partnr); const pB = BR.find((b) => b.partnr);
    const brC = card('Brand share by category', '', bars(BR.map((b) => ({ l: b.name, v: b.gmv, t: pc(b.gmv / yt, 1), c: b.partnr ? '#163a7f' : null, h: `${b.name} · ${L(b.gmv)} · ${pc(b.gmv / yt, 1)} of ${CATN[bc].toLowerCase()} sales` }))) + `<div class="vy-ft">${P.chartKey([{ l: 'Partnr', c: '#163a7f' }, { l: 'Other brands', c: '#9db7ec' }])}</div>`,
      P.ddF('vy-bc', 'Category', cats.filter((k) => it.some((r) => r.x.cat === k)).map((k) => [k, CATN[k]]), bc, 'vyBc'), '', lead ? (pB ? `In ${esc(CATN[bc].toLowerCase())}, Partnr has <b>${pc(pB.gmv / yt, 1)}</b>; <b>${esc(lead.name)}</b> leads with ${pc(lead.gmv / yt, 1)}, so its buyers are the ones to switch.` : `Partnr has no product in ${esc(CATN[bc].toLowerCase())}; <b>${esc(lead.name)}</b> leads with ${pc(lead.gmv / yt, 1)}.`) : '');
    // 4 · Partnr share trend (13 weeks, a quarter, India against the target; odd count so the last two date labels never crowd)
    const wk = 13; const vs = Array.from({ length: wk }, (_, i) => Math.max(0.01, share - dShare * ((wk - 1 - i) / 4) + (((hs('ps' + i) % 9) - 4) / 480) * (i === wk - 1 ? 0 : 1)));
    const end = new Date(2026, 10, 9); const labels = vs.map((_, i) => { const d = new Date(end.getTime() - (wk - 1 - i) * 7 * 864e5); return `${d.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]}`; });
    // y axis: 4 equal steps with the 18% target on a gridline (user, 7 Dec: "why a difference of 2.5?")
    let lo = 0, hi = 0.24; const vMin = Math.min(...vs), vMax = Math.max(TS, ...vs);
    for (const st of [0.01, 0.02, 0.03, 0.04, 0.05]) { const l = TS - Math.ceil((TS - vMin + 0.004) / st) * st; if (l >= -1e-9 && l + 4 * st >= vMax + 0.004) { lo = l; hi = l + 4 * st; break; } }
    const line = P.ch && P.ch.line ? P.ch.line({ labels, h: 300, skipLabel: 2, min: lo, max: hi, fmt: (v) => pc(v), series: [{ l: 'Target', c: '#8a96b3', v: vs.map(() => TS), dash: true }, { l: 'Partnr share', c: '#163a7f', v: vs, area: true, dots: 1 }] }) : '';
    const trC = card('Partnr share trend', '', `<div class="vs-ch">${line}</div><div class="vy-ft">${key([{ l: 'Partnr share', c: '#163a7f' }, { l: `Target ${pc(TS)}`, tg: 1, h: 1 }])}</div>`, '', '', `Partnr share moved ${pts(dShare)} in the last month and is <b>${pts(share - TS)}</b> against the ${pc(TS)} target, mostly from engine oil; chain kits held flat.`);
    return { caT, brC, trC };
  }
  P.C.vyBc = (v) => { S.bc = v; };
  // drawer: a CM's SEs with the lowest Partnr share
  P.drawers.vpPsCm = (m) => { const sc = scope(); const c = sc.cls.find((z) => z.id === m.id); if (!c) return { title: 'Cluster not found', body: '' }; const base = c.gmv ? c.partnr / c.gmv : 0;
    const xs = sc.ses.filter((s) => s.cl === c.id && s.band !== 'new' && s.gmv > 0).map((s) => ({ s, ps: Math.max(0.02, base * (0.45 + (hs(s.id + 'pt') % 110) / 100)) })).sort((a, b) => a.ps - b.ps).slice(0, 10);
    return { title: `${esc(c.cm)} · Partnr share by SE`, sub: `${esc(c.name)} · lowest first`, wide: true,
      body: bars(xs.map((x) => ({ lh: `${esc(x.s.name)}<small>${esc(x.s.store)}</small>`, l: x.s.name, v: x.ps, t: pc(x.ps, 1), tg: TS, cls: x.ps < TS ? 'neg' : '', act: `data-act="go" data-href="#/vpse/${encodeURIComponent(x.s.id)}"` })), { key: [{ l: `Target ${pc(TS)}`, tg: 1 }] }),
      foot: `<span class="sp"></span>${nudge(c.id, `${xs.filter((x) => x.ps < TS).length} of your SEs sell less than ${pc(TS)} Partnr. Please coach them on the Partnr pitch this week.`, 'Nudge CM', '')}` }; };

  // pop-up from a Partnr share row (user, 7 Dec, replaces the heat map and "Territories behind"): the categories where this territory's
  // Partnr share is below India's, with the sales at stake and one campaign each; a cluster also links to its CM's SEs
  P.drawers.vpPsT = (m) => { const sc = scope(); const l = ['cl', 'city', 'store'].includes(m.l) ? m.l : 'cl'; const t = terr(sc, l).find((z) => z.id === m.id); if (!t) return { title: 'Territory not found', body: '' };
    const it = skuRows(sc); const M = byCluster(sc.N)[t.c.id] || []; const mix = mixOf(sc, t); const k0 = t.ps / Math.max(1e-9, t.c.gmv ? t.c.partnr / t.c.gmv : t.ps);
    const rows = Object.keys(CATN).map((k) => { const xs = it.filter((r) => r.x.cat === k); const all = sum(xs, (r) => r.gmv); if (!all || !xs.some((r) => r.x.partnr) || xs.every((r) => r.x.partnr)) return null; // only categories where Partnr competes with other brands const ind = sum(xs.filter((r) => r.x.partnr), (r) => r.gmv) / all;
      const ms = M.filter((o) => o.x.cat === k); const mt = sum(ms, (o) => o.gmv) || 1; const own = Math.min(0.9, sum(ms.filter((o) => o.x.partnr), (o) => o.gmv) / mt * k0 * (t.id === t.c.id ? 1 : 0.9 + (hs(t.id + k + 'pk') % 20) / 100)); const sales = t.gmv * (mix[k] || 0);
      return { k, name: CATN[k], own, ind, stake: Math.max(0, (ind - own) * sales) }; }).filter((x) => x && x.own < x.ind).sort((a, b) => b.stake - a.stake);
    const cols = [
      { k: 'name', l: 'Category', v: (r) => r.name, r: (r) => `<b>${esc(r.name)}</b>` },
      { k: 'own', l: 'Partnr share', num: 1, v: (r) => r.own, r: (r) => `<span class="neg">${pc(r.own, 1)}</span><small class="vy-tg"> / India ${pc(r.ind, 1)}</small>` },
      { k: 'stake', l: 'At stake', num: 1, tip: 'Extra Partnr sales if this category matched India', v: (r) => r.stake, r: (r) => L(r.stake) },
      { k: 'act', l: '', nosort: 1, r: (r) => camp({ obj: 'brand', prod: CAMPP[r.k] || 'All categories', cl: t.c.id }) },
    ];
    return { title: `${esc(t.name)} · categories behind`, sub: `Partnr share ${pc(t.ps, 1)} against the ${pc(TS)} target`, wide: true,
      body: rows.length ? P.table({ id: 'vy-pst', rows, cols, noCols: true, export: false, bar: false, sort: { k: 'stake', d: -1 }, pageSize: 10 }) : '<p class="vp-mu">Every category is at or above India’s Partnr share here.</p>',
      foot: l === 'cl' ? `<span class="sp"></span><button type="button" class="btn sm" data-act="drawer" data-n="vpPsCm" data-id="${esc(t.c.id)}">See ${esc(first(t.c.cm))}’s SEs</button>` : '' }; };

  /* ================= Tab 2 · All products: the CM dashboard's All products tab, at national level (user, 7 Dec: "completely the same") =================
     Left: category → sub-category (count, ₹, change); right: the products in the selection with search, Brand, Rank by and a total row.
     Markup and classes are the CM's (css/products2.css, scoped to .r-products2). A click on a row opens the product page. */
  const OFFERS = [ // read-only copy of the CM's live offers (set by the pricing team)
    { l: 'New-customer', ids: ['P-OIL-SN5', 'P-LUBE', 'P-AF', 'CH-SPB', 'CH-SPS', 'BSH-SP', 'BULB', 'HORN', 'ASK-BS', 'ASK-DP', 'CAB-ACC', 'CAB-CLT'] },
    { l: 'Clearance sale', ids: ['CAS-ACT-SC', 'MOT-3000', 'HP-RCR', 'SRV-PRO', 'EX-4A', 'EV-BP', 'BMB-DP', 'ROL-CK', 'TVS-CK', 'HERO-CK', 'CL-SPL', 'SPR-PUL', 'ACC-MIR', 'GRS-500'] },
    { l: 'Partnr Dhamaka', ids: null }];
  const offChip = (x) => { const o = OFFERS.find((z) => (z.ids ? z.ids.includes(x.id) : x.partnr)); return o ? `<span class="pb3-of" title="${esc('On the ' + o.l + ' offer (set by the pricing team)')}">${esc(o.l)}</span>` : ''; };
  const dq = (a, b) => { if (!(b > 0)) return a > 0 ? '<span class="pb2-d nw">new</span>' : '<span class="pb2-d"></span>'; const c = a / b - 1; if (Math.abs(c) < 0.005) return '<span class="pb2-d">0%</span>'; return `<span class="pb2-d ${c > 0 ? 'up' : 'dn'}" title="Change ${esc(VSL[per()])}">${c > 0 ? '▲' : '▼'} ${Math.round(Math.abs(c) * 100)}%</span>`; };
  const catOf = (x) => (P.prodCat ? P.prodCat.of(x) : CATN[x.cat]);
  function products(sc) {
    const it0 = skuRows(sc); const n = sc.ses.length; const maxC = Math.max(1, ...it0.map((r) => r.customers));
    const it = it0.map((r) => { const k = r.prev / Math.max(1, r.gmv) * (0.96 + (hs(r.id + 'pc') % 8) / 100); const se = Math.max(1, Math.round(n * Math.min(0.95, 0.12 + 0.8 * r.customers / maxC)));
      return Object.assign({}, r, { cat2: catOf(r.x), sub: r.x.sub || catOf(r.x), cu0: r.customers * k, or0: r.orders * k * (0.97 + (hs(r.id + 'po') % 6) / 100), se, se0: Math.max(1, Math.round(se * k)) }); });
    const agg = (xs) => ({ g1: sum(xs, (r) => r.gmv), g0: sum(xs, (r) => r.prev), c1: sum(xs, (r) => r.customers), c0: sum(xs, (r) => r.cu0), o1: sum(xs, (r) => r.orders), o0: sum(xs, (r) => r.or0), p1: Math.min(n, Math.max(0, ...xs.map((r) => r.se))) });
    const CL = (P.prodCat ? P.prodCat.list() : Object.values(CATN)).filter((c) => it.some((r) => r.cat2 === c));
    const sel = S.ps && (S.ps.t === 'cat' ? CL.includes(S.ps.v) : S.ps.t === 'sub' ? it.some((r) => r.sub === S.ps.v) : false) ? S.ps : { t: 'all', v: '' };
    const inSel = (r) => sel.t === 'all' || (sel.t === 'cat' ? r.cat2 === sel.v : r.sub === sel.v); const selP = sel.t === 'sub' ? (it.find((r) => r.sub === sel.v) || {}).cat2 : '';
    const brands = [...new Set(it.filter(inSel).map((r) => r.x.brand))].sort(); const brand = brands.includes(S.cb) ? S.cb : '';
    // left: the category tree
    const node = (lbl, a, on, t, v, cls, cnt) => `<a class="pb3-tn ${cls || ''} ${on ? 'on' : ''}" href="#/vpproducts?tab=products" data-act="vyTs" data-t="${t}" data-v="${esc(v)}" ${on ? 'aria-current="page"' : ''}><span class="n">${esc(lbl)}</span><span class="c">${cnt}</span><span class="v num">${L(a.g1)}</span>${dq(a.g1, a.g0)}</a>`;
    const co = (S.copen = S.copen || {});
    const tree = `<nav class="pb3-tree" aria-label="Categories"><div class="pb3-tr2"><span class="pb3-tw"></span>${node('All products', agg(it), sel.t === 'all', 'all', '', 'allp', it.length)}</div>${CL.map((c) => {
      const ks = it.filter((r) => r.cat2 === c); const subs = [...new Set(ks.map((r) => r.sub))].map((x) => ({ x, xs: ks.filter((r) => r.sub === x) })).sort((p, q) => sum(q.xs, (r) => r.gmv) - sum(p.xs, (r) => r.gmv)); const many = subs.length > 1;
      const open = c in co ? co[c] : (sel.v === c || selP === c);
      const tw = many ? `<button type="button" class="pb3-tw ${open ? 'open' : ''}" data-act="vyTw" data-v="${esc(c)}" aria-expanded="${!!open}" aria-label="${open ? 'Collapse' : 'Expand'} ${esc(c)}">${ic('down', 14)}</button>` : '<span class="pb3-tw"></span>';
      return `<div class="pb3-tg ${open && many ? 'open' : ''}"><div class="pb3-tr2">${tw}${node(c, agg(ks), sel.t === 'cat' && sel.v === c, 'cat', c, 'sup', ks.length)}</div>${open && many ? `<div class="pb3-tk">${subs.map((y) => node(y.x, agg(y.xs), sel.t === 'sub' && sel.v === y.x, 'sub', y.x, 'sub', y.xs.length)).join('')}</div>` : ''}</div>`; }).join('')}</nav>`;
    // right: the products in the selection
    const ks = it.filter((r) => inSel(r) && (!brand || r.x.brand === brand)); const tot = agg(ks); const tid = 'vy-all';
    const rows = ks.map((r) => Object.assign(r, { name: r.x.name, chg: r.gmv - r.prev, cust: r.customers, ord: r.orders, poc: r.se, shr: tot.g1 ? r.gmv / tot.g1 : 0 }));
    const rk = ['gmv', 'cust', 'ord', 'poc', 'drop', 'gain'].includes(S.ark) ? S.ark : 'gmv'; const sk = rk === 'drop' || rk === 'gain' ? 'chg' : rk;
    const cols = [
      { k: 'name', l: 'Product', v: (r) => r.name, r: (r) => `<span class="pb2-pn"><span class="pb2-th">${pic(r.x)}</span><span class="pb2-pnt"><b class="pb2-nm">${esc(r.name)}</b><span class="pb2-sub">${esc(r.x.brand)} · ${esc(r.sub)}</span></span></span>` },
      { k: 'off', l: 'Offer', nosort: 1, r: (r) => offChip(r.x) || '<span class="muted">None</span>' },
      { k: 'cust', l: 'Customers', num: 1, v: (r) => r.cust, r: (r) => `${n0(r.cust)}${dq(r.cust, r.cu0)}` },
      { k: 'ord', l: 'Orders', num: 1, v: (r) => r.ord, r: (r) => `${n0(r.ord)}${dq(r.ord, r.or0)}` },
      { k: 'gmv', l: 'Retail GMV', num: 1, v: (r) => r.gmv, r: (r) => `${L(r.gmv)}${dq(r.gmv, r.prev)}` },
      { k: 'chg', l: '₹ Change', num: 1, hide: 1, v: (r) => r.chg, r: (r) => L(r.chg) },
      { k: 'poc', l: 'SEs selling', num: 1, tip: 'SEs whose customers bought it', v: (r) => r.poc, r: (r) => `${n0(r.poc)}<small> / ${n0(n)}</small>` },
      { k: 'shr', l: 'Share', num: 1, tip: 'Share of the selection’s retail GMV', v: (r) => r.shr, r: (r) => `<span class="pb3-gs"><span>${pc(r.shr, 1)}</span><i style="width:${Math.max(2, Math.min(60, r.shr * 120)).toFixed(0)}px"></i></span>` },
    ];
    const foot = () => `<tr class="pb3-ttot"><td><b>Total</b></td><td></td><td class="num">${n0(tot.c1)}${dq(tot.c1, tot.c0)}</td><td class="num">${n0(tot.o1)}${dq(tot.o1, tot.o0)}</td><td class="num">${L(tot.g1)}${dq(tot.g1, tot.g0)}</td><td class="num">${n0(tot.p1)}<small> / ${n0(n)}</small></td><td class="num">100%</td></tr>`;
    const crumbs = [['All products', 'data-act="vyTs" data-t="all" data-v=""']].concat(sel.t === 'cat' ? [[sel.v, '']] : sel.t === 'sub' ? [[selP, `data-act="vyTs" data-t="cat" data-v="${esc(selP)}"`], [sel.v, '']] : []);
    const crumb = `<nav class="pb3-acr">${crumbs.map(([l, at], i) => (i < crumbs.length - 1 ? `<button type="button" ${at}>${esc(l)}</button><i>›</i>` : `<b>${esc(l)}</b>`)).join('')}</nav>`;
    const srch = `<label class="tsearch pb3-srch">${ic('search', 15)}<span class="sr">Search</span><input id="tq-${tid}" data-in="tq" data-t="${tid}" value="${esc(((P.S.t || {})[tid] || {}).q || '')}" placeholder="Search name, brand, SKU code"></label>`;
    const ctl = `${srch}${P.ddF('vycb', 'Brand', [['', 'All', '']].concat(brands.map((b) => [b, b, ''])), brand, 'vyCb', { on: !!brand })}${P.ddF('vyark', 'Rank by', [['gmv', 'Retail GMV'], ['cust', 'Customers'], ['ord', 'Orders'], ['poc', 'SEs selling'], ['drop', 'Biggest Drop'], ['gain', 'Biggest Gain']], rk, 'vyArk')}`;
    const tbl = P.table({ id: tid, rows, cols, noun: 'products', pageSize: 12, noCols: true, export: false, bar: false, sort: { k: sk, d: rk === 'drop' ? 1 : -1 }, search: (r) => `${r.name} ${r.x.brand} ${r.sub} ${r.id}`, foot, rowGo: (r) => `#/vpproducts/${encodeURIComponent(r.id)}`, empty: { t: 'No products here', s: 'Pick another category or clear the brand filter.' } });
    const side = `<aside class="cc5 pb2-card pb3-side2"><div class="c5-h pb2-h"><h3>Categories</h3></div>${tree}</aside>`;
    return `<div class="r-products2"><div class="pb3-all">${side}<section class="cc5 pb2-card pb3-main2"><div class="pb3-ah">${crumb}<div class="tbar pb3-tbar pb3-tbr">${ctl}</div></div>${tbl}</section></div></div>`;
  }
  const tpg0 = () => { const t = (P.S.t || {})['vy-all']; if (t) t.p = 0; };
  P.A.vyTs = (d) => { S.ps = { t: d.t || 'all', v: d.v || '' }; S.cb = ''; if (d.t === 'cat') { S.copen = S.copen || {}; S.copen[d.v] = true; } tpg0(); };
  P.A.vyTw = (d) => { S.copen = S.copen || {}; const sel = S.ps || {}; const cur = d.v in S.copen ? S.copen[d.v] : sel.v === d.v; S.copen[d.v] = !cur; };
  P.C.vyCb = (v) => { S.cb = v; tpg0(); };
  P.C.vyArk = (v) => { S.ark = v; const t = (P.S.t || {})['vy-all']; if (t) { t.s = v === 'drop' || v === 'gain' ? 'chg' : v; t.d = v === 'drop' ? 1 : -1; t.p = 0; } };
  P.A.vyCatGo = (d) => { S.ps = d.cat ? { t: 'cat', v: catOf({ cat: d.cat, sub: '' }) } : null; P.go('#/vpproducts?tab=products'); };
  P.drawers.vpSku = (m) => { P.go && P.go(`#/vpproducts/${encodeURIComponent(m.id)}`); return { title: '', body: '' }; }; // old drawer links open the product page

  /* ---------- product page (CM-95 at national level): why it moved and what to do ---------- */
  // 7 Dec (user: tighten the empty space): the driver card repeated the KPIs and is gone; the trend runs full width; territory and bought together share a row
  function product(sc, id) {
    const it = skuRows(sc); const r = it.find((z) => z.id === id); if (!r) return `<div class="vp vy"><section class="cc5 vs-c"><p class="vy-dwn">This product has no sales in the selected territory and period.</p></section></div>`;
    const A = avail(sc); const a = A.skus.find((z) => z.id === r.id); const w = why(sc, r, A); const mg = r.gmv / sc.K, pm = r.prev / sc.K;
    const aov = r.gmv / Math.max(1, r.orders), aovP = r.prev / Math.max(1, Math.round(r.orders / (1 + r.g * 0.4))); const bP = Math.round(r.customers / (1 + r.g * 0.6));
    const WK = { Stock: 'it ran out', Reach: r.g >= 0 ? 'more buyers' : 'fewer buyers', Price: r.g >= 0 ? 'higher order value' : 'lower order value' };
    const k = `<section class="vp-pulse ov"><div class="vp-k4">${[
      kp({ l: 'Sales', icon: 'rupee', v: L(r.gmv), foot: one(r.g >= 0 ? 'Growing' : 'Falling', r.g < -0.04 ? 'crit' : r.g < 0 ? 'warn' : '', `from ${WK[w.k]}`) }),
      kp({ l: 'Buyers', icon: 'users', v: n0(r.customers), foot: one(r.customers >= bP ? 'More than last period' : 'Fewer than last period', r.customers >= bP ? '' : 'warn', '') }),
      kp({ l: 'Orders', icon: 'receipt', v: n0(r.orders), foot: one(aov >= aovP ? 'Order value up' : 'Order value down', aov >= aovP ? '' : 'warn', '') }),
      kp({ l: 'Ran out', icon: 'alert', v: a && a.hits ? `${n0(a.stores)}<small class="ov-kt">dark stores</small>` : '0', foot: a && a.hits ? one('Orders cancelled', 'crit', 'stock ran out') : one('In stock everywhere', '', '') }),
    ].join('')}</div></section>`;
    const ai = strip(`<b>${esc(r.x.name)}</b> is ${r.g >= 0 ? 'up' : 'down'} <b>${pc(Math.abs(r.g))}</b> ${VSL[per()]}. ${w.k}: ${w.t}.`, w.act.replace('btn xs', 'btn sm'));
    // trend: 12 weeks; the last 4 add up to this month's sales and the 4 before to last month's
    const wv = Array.from({ length: 12 }, (_, i) => 0.85 + (hs(r.id + 'w' + i) % 30) / 100); const fit = (a0, b0, tot) => { const s0 = sum(wv.slice(a0, b0)) || 1; for (let i = a0; i < b0; i++) wv[i] = wv[i] / s0 * tot; }; fit(0, 4, pm * 0.97); fit(4, 8, pm); fit(8, 12, mg);
    const end = new Date(2026, 10, 9); const labels = wv.map((_, i) => { const d = new Date(end.getTime() - (11 - i) * 7 * 864e5); return `${d.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]}`; });
    const trC = card('Sales trend', '', `<div class="vs-ch">${P.ch && P.ch.line ? P.ch.line({ labels, h: 200, skipLabel: 1, fmt: L, series: [{ l: 'Sales', c: '#163a7f', v: wv, area: true, dots: 1 }] }) : ''}</div>`, '', '', `The change comes mostly from <b>${w.k.toLowerCase()}</b>: ${w.t}.`);
    // where it sells: territory at the chosen level
    const T = terr(sc); const tv = T.map((t) => ({ t, v: (r.by[t.c.id] || 0) * (t.id === t.c.id ? 1 : (t.gmv / Math.max(1, t.c.gmv)) * (0.6 + (hs(t.id + r.id) % 80) / 100)) })).sort((x, y) => y.v - x.v); const low = tv[tv.length - 1];
    const whC = card('Sales by territory', '', bars(tv.slice(0, 6).map((o) => ({ lh: `${esc(o.t.name)}<small>${esc(o.t.sub)}</small>`, l: o.t.name, v: o.v, t: L(o.v) }))), seg('lv', lv(), LVO), '', low && tv.length > 1 ? `It sells least in <b>${esc(low.t.name)}</b>${a && a.hits ? ', where it also runs out most often' : ', where SEs pitch it least'}.` : '');
    // bought together and first orders
    const oth = it.filter((z) => z.id !== r.id).sort((x, y) => (hs(r.id + x.id) % 97) - (hs(r.id + y.id) % 97)).slice(0, 5); const fo = 0.1 + (hs(r.id + 'fo') % 25) / 100;
    const btC = card('Bought together', '', `<div class="ov vy-sk"><div class="ov-sku">${oth.map((z, i) => `<a href="#/vpproducts/${encodeURIComponent(z.id)}">${pic(z.x)}<span class="nm"><b>${esc(z.x.name)}</b><small>${esc(z.x.brand)}</small></span><span class="v"><b class="num">${pc(0.32 - i * 0.07 + (hs(z.id) % 6) / 100)}</b><small>of its orders</small></span></a>`).join('')}</div></div>`, '', '',
      `${pc(fo)} of its orders are a customer’s first order, ${fo > 0.2 ? 'so it works as an opening product for new shops.' : 'so it sells mostly to regulars.'}`);
    return `<div class="vp vy vy-pd">${k}${ai}${trC}${row(whC, btC)}</div>`;
  }

  /* ================= Tab 4 · Pitch & availability (VP-26, VP-29, CM-56) ================= */
  // "pitch" = an SE offers a product the AI suggested for that shop on a visit; labels say it in full (user, 7 Dec: "what does pitch rate mean?")
  const inN = (x) => (x > 0.45 ? 'About half' : `About one in ${Math.max(2, Math.round(1 / Math.max(0.01, x)))}`);
  function pitchAvail(sc) {
    const { F, T } = pitchM(sc); const A = avail(sc); const AT = A.tot; const it = skuRows(sc);
    // 1 · pitch funnel: three stat tiles (D10), then the stages
    const lowF = F.slice().sort((a, b) => a.pr - b.pr)[0]; const prR = T.pit / Math.max(1, T.rec), orR = T.ord / Math.max(1, T.pit), cvR = T.ord / Math.max(1, T.rec);
    // one funnel: the three stages are parts of the same number, so they narrow from one bar (user, 7 Dec); the step rates sit between the stages
    const stg = [['AI suggestions', T.rec, '#c9d6f2', '#14224a'], ['Pitched on a visit', T.pit, '#9db7ec', '#14224a'], ['Ordered', T.ord, '#3d63b8', '#fff']];
    const fstep = (t) => `<div class="vy-fc"><span>${t}</span></div>`;
    const fbar = ([l, v, c, ink]) => `<div class="vy-fr"><span class="vy-fl">${esc(l)}</span><div class="vy-fb"><i style="width:${Math.max(12, v / Math.max(1, T.rec) * 100).toFixed(1)}%;background:${c};color:${ink}"><b class="num">${n0(v)}</b></i></div></div>`;
    const fun = card('Pitch funnel', '', `<div class="vy-fn">${fbar(stg[0])}${fstep(`Pitched · ${pc(prR)}`)}${fbar(stg[1])}${fstep(`Ordered · ${pc(orR)} of pitches`)}${fbar(stg[2])}<p class="vy-fo">AI suggestions that became orders · ${pc(cvR)}</p></div>`, '', 'vy-fill',
      lowF ? `Half the suggestions never reach the shop. <b>${esc(lowF.c.name)}</b> pitches least (${pc(lowF.pr)}), mostly because SEs skip the suggestions on short visits.` : '');
    // 2 · SKUs by pitch conversion: best converting first, then rarely ordered
    const pr = S.pr === 'low' ? 'low' : 'best'; const top = it.slice(0, 20); const ws = sum(top, (r) => r.gmv) || 1;
    const PS = top.map((r) => { const pit = Math.max(1, Math.round(T.pit * r.gmv / ws * (0.7 + (hs(r.id + 'pi') % 60) / 100))); const rate = 0.08 + (hs(r.id + 'or') % 42) / 100; return { r, pit, rate, ord: Math.round(pit * rate) }; });
    const PL = pr === 'low' ? PS.filter((p) => p.rate < 0.2).sort((a, b) => b.pit - a.pit).slice(0, 5) : PS.slice().sort((a, b) => b.rate - a.rate).slice(0, 5);
    const pcC = card('SKUs by pitch conversion', '', `<div class="ov vy-sk"><div class="ov-sku vy-scr" style="height:325px">${PL.map((p) => `<a href="#/vpproducts/${encodeURIComponent(p.r.id)}">${pic(p.r.x)}<span class="nm"><b>${esc(p.r.x.name)}</b><small>${esc(p.r.x.brand)} · pitched ${n0(p.pit)} times</small></span><span class="v"><b class="num ${pr === 'low' ? 'neg' : 'pos'}">${pc(p.rate)}</b><small>ordered</small></span></a>`).join('')}</div></div>`,
      seg('pr', pr, [['best', 'Best converting'], ['low', 'Rarely ordered']]), '', PL[0] ? (pr === 'low' ? `<b>${esc(PL[0].r.x.name)}</b> is pitched often but rarely bought, mostly because shops already stock a rival; an offer would test whether price is the reason.` : `<b>${esc(PL[0].r.x.name)}</b> converts best, so it belongs at the top of every pitch list.`) : '');
    // 3 · pitching by CM team (user, 7 Dec: "why is it called by CM?"): one bar per CM = that CM's whole team of SEs, because the VP manages CMs;
    // % of AI suggestions pitched, lowest first, India in grey; a row opens a nudge to that CM
    const PF = F.slice().sort((a, b) => a.pr - b.pr);
    const pT = card('Pitching by CM team', '', bars(PF.map((x) => ({ lh: `${esc(x.c.cm)}<small>${esc(x.c.name)} · ${n0(x.c.ses)} SEs</small>`, l: x.c.cm, v: x.pr, t: `${pc(x.pr)}<small class="vy-tg"> / India ${pc(prR)}</small>`, c: stF(x.pr / Math.max(1e-9, prR)), cls: x.pr < prR * 0.85 ? 'neg' : '',
      act: `data-act="modal" data-n="vpNudgeCm" data-cl="${esc(x.id)}" data-text="${esc(`Your SEs pitch ${pc(x.pr)} of the products the AI suggests (India ${pc(prR)}). Please make the suggestions part of every visit.`)}" title="Nudge ${esc(first(x.c.cm))}"` })), { h: 364, key: stKey('At or above India', 'Slightly below', 'Below') }),
      '', 'vy-sh', PF[0] ? `<b>${esc(PF[0].c.cm)}</b>’s team pitches least (${pc(PF[0].pr)} against ${pc(prR)} in India), mostly because SEs skip the suggestions on short visits.` : '');
    // 4 · lost demand as a list of missing products (user, 7 Dec), most ₹ lost first; a row opens where it ran out
    const LP = A.skus.filter((z) => z.hits > 0).sort((a, b) => b.lost - a.lost);
    const lT = card('Lost demand by product', '', bars(LP.map((z) => ({ lh: `${esc(z.x.name)}<small>Ran out at ${n0(z.stores)} dark stores</small>`, l: z.x.name, v: z.lost, t: L(z.lost), c: '#e3827a', act: `data-act="drawer" data-n="vpLost" data-id="${esc(z.id)}" title="See where it ran out"` })), { h: 364 }),
      '', 'vy-ldc', LP[0] ? `<b>${esc(LP[0].x.name)}</b> lost the most sales, mostly because it stayed out for ${n0(LP[0].days)} days at ${n0(LP[0].stores)} dark stores.` : '');
    // 5 · cancellations by reason (stat tiles, AI) · returns and warranty claims, each on its own view
    const other = AT.other; const reasons = [['Stock ran out', AT.stock], ['Delivery was late', Math.round(other * 0.4)], ['Customer changed their mind', Math.round(other * 0.35)], ['Wrong or faulty item', Math.max(0, other - Math.round(other * 0.4) - Math.round(other * 0.35))]];
    const cr = AT.cancel / Math.max(1, AT.orders); const worst = A.stores.slice().sort((a, b) => b.stock - a.stock)[0]; const topSku = A.skus[0];
    const caC = card('Cancellations by reason', '', statT([['Cancelled', n0(AT.cancel), null], ['Cancel rate', pc(cr, 1), null], ['Value lost', L(AT.cval), null]])
      + bars(reasons.map(([lab, v]) => ({ l: lab, v, t: `${n0(v)}<small class="vp-mu"> · ${pc(v / Math.max(1, AT.cancel))}</small>` }))), '', 'vy-fill vy-wl',
      `Most cancellations happen because stock ran out${worst ? `, mostly at <b>${esc(worst.store)}</b>` : ''}${topSku ? `, where <b>${esc(topSku.x.name)}</b> runs out most` : ''}.`);
    const rt0 = S.rt === 'war' ? 'war' : 'ret';
    const RW = it.slice(0, 16).map((r) => { const ret = Math.round(r.orders * (0.01 + (hs(r.id + 'rt') % 30) / 1000)); const war = r.x.cat === 'ele' && /batter/i.test(r.x.name) ? Math.round(r.orders * (0.01 + (hs(r.id + 'wc') % 15) / 1000)) : 0; return { r, ret, war }; })
      .filter((o) => o[rt0] > 0).sort((a, b) => b[rt0] - a[rt0]).slice(0, 6);
    const rwC = card('Returns and warranty claims', '', RW.length ? bars(RW.map((o) => ({ lh: `${esc(o.r.x.name)}<small>${esc(o.r.x.brand)}</small>`, l: o.r.x.name, v: o[rt0], t: `${n0(o[rt0])}<small class="vp-mu"> ${rt0 === 'war' ? 'claims' : 'returns'}</small>`, act: `data-act="drawer" data-n="vpRet" data-id="${esc(o.r.id)}" data-k="${rt0}" data-c="${o[rt0]}" title="See each ${rt0 === 'war' ? 'claim' : 'return'}"` })), { h: 312 }) : '<p class="vy-dwn" style="height:312px">No warranty claims in this period.</p>',
      seg('rt', rt0, [['ret', 'Returns'], ['war', 'Warranty claims']]), 'vy-wl', RW[0] ? (rt0 === 'war' ? `<b>${esc(RW[0].r.x.name)}</b> has the most warranty claims, mostly batteries that fail in the first month.` : `<b>${esc(RW[0].r.x.name)}</b> is returned most, mostly because the wrong grade was ordered for the bike.`) : '');
    return `${row(fun, pcC)}${row(pT, lT)}${row(caC, rwC)}`;
  }

  // pop-up from a Lost demand row: the dark stores where the product ran out, then Flag stock to the supply team
  P.drawers.vpLost = (m) => { const sc = scope(); const A = avail(sc); const z = A.skus.find((y) => y.id === m.id); if (!z) return { title: 'Product not found', body: '' };
    const st = A.stores.slice().sort((a, b) => hs(z.id + a.id) - hs(z.id + b.id)).slice(0, z.stores); const ws = sum(st, (x) => 1 + (hs(z.id + x.id + 'w') % 5)) || 1;
    const rows = st.map((x) => { const c = sc.cls.find((y) => y.id === x.cl) || {}; const h = Math.max(1, Math.round(z.hits * (1 + (hs(z.id + x.id + 'w') % 5)) / ws)); return { id: x.id, store: x.store, sub: `${x.city} · ${c.name || ''}`, days: 1 + (hs(z.id + x.id + 'd') % z.days), h, lost: Math.round(h * (z.units / Math.max(1, z.hits)) * (z.x.price || 0)) }; });
    const cols = [
      { k: 'store', l: 'Dark store', v: (r) => r.store, r: (r) => `<b>${esc(r.store)}</b><small>${esc(r.sub)}</small>` },
      { k: 'days', l: 'Out for', num: 1, v: (r) => r.days, r: (r) => `${n0(r.days)} ${r.days === 1 ? 'day' : 'days'}` },
      { k: 'h', l: 'Orders cancelled', num: 1, v: (r) => r.h, r: (r) => n0(r.h) },
      { k: 'lost', l: 'Lost', num: 1, v: (r) => r.lost, r: (r) => `<span class="neg">${L(r.lost)}</span>` },
    ];
    return { title: `${esc(z.x.name)} · where it ran out`, sub: `${n0(rows.length)} dark stores · ${L(sum(rows, (r) => r.lost))} lost`, wide: true,
      body: P.table({ id: 'vy-lost', rows, cols, noCols: true, export: false, bar: false, sort: { k: 'lost', d: -1 }, pageSize: 10 }),
      foot: `<span class="sp"></span>${flag(z.x.name, `${rows.length} dark stores`, 'sm')}` }; };
  // pop-up from a Returns / Warranty claims row (user, 7 Dec): each return or claim, who raised it (the SE for a return, the mechanic for a claim) and its status
  const RETR = { ret: ['Wrong grade for the bike', 'Damaged in delivery', 'Ordered by mistake', 'Duplicate order'], war: ['Dead within a month', 'Does not hold charge', 'Leaking', 'Terminal damaged'] };
  const RETS = [['Open', 'yellow'], ['Approved', 'green'], ['Refunded', 'blue'], ['Rejected', 'red']];
  P.drawers.vpRet = (m) => { const sc = scope(); const r = skuRows(sc).find((y) => y.id === m.id); if (!r) return { title: 'Product not found', body: '' }; const k = m.k === 'war' ? 'war' : 'ret'; const tot = Math.max(1, +m.c || 1); const n = Math.min(40, tot);
    const ids = new Set(sc.cls.map((c) => c.id)); const ms = (D.mechanics || []).filter((x) => ids.has(x.cluster)).sort((a, b) => hs(r.id + a.id) - hs(r.id + b.id)).slice(0, n); const seBy = {}; sc.ses.forEach((x) => { seBy[x.id] = x; });
    const rows = ms.map((x, i) => { const h = hs(r.id + x.id + k); const se = seBy[x.se]; const c = sc.cls.find((y) => y.id === x.cluster) || {}; const stt = RETS[(h >>> 4) % (k === 'war' ? 4 : 3)];
      return { id: x.id + i, shop: x.name, area: `${x.area} · ${c.name || ''}`, by: k === 'war' ? x.owner : (se ? se.name : 'SE'), role: k === 'war' ? 'Mechanic' : 'SE', why: RETR[k][h % 4], st: stt[0] === 'Refunded' && k === 'war' ? 'Replaced' : stt[0], tone: stt[1], d: 1 + (h >>> 8) % 28, cl: x.cluster }; });
    const cols = [
      { k: 'shop', l: 'Shop', v: (q) => q.shop, r: (q) => `<b>${esc(q.shop)}</b><small>${esc(q.area)}</small>` },
      { k: 'by', l: 'Raised by', v: (q) => q.by, r: (q) => `${esc(q.by)}<small>${q.role}</small>` },
      { k: 'why', l: 'Reason', v: (q) => q.why, r: (q) => esc(q.why) },
      { k: 'st', l: 'Status', v: (q) => q.st, r: (q) => `<span class="c5-pill ${q.tone}">${esc(q.st)}</span>` },
      { k: 'd', l: 'Raised', num: 1, v: (q) => q.d, r: (q) => `${n0(q.d)} ${q.d === 1 ? 'day' : 'days'} ago` },
    ];
    const cm = {}; rows.forEach((q) => { cm[q.cl] = (cm[q.cl] || 0) + 1; }); const topCl = Object.entries(cm).sort((a, b) => b[1] - a[1])[0]; const c0 = topCl ? sc.cls.find((y) => y.id === topCl[0]) : null; const what = k === 'war' ? 'warranty claims' : 'returns';
    return { title: `${esc(r.x.name)} · ${k === 'war' ? 'Warranty claims' : 'Returns'}`, sub: `${n0(tot)} ${what} ${PERL[per()]}${tot > rows.length ? ` · latest ${rows.length}` : ''}`, wide: true,
      body: P.table({ id: 'vy-ret', rows, cols, noCols: true, export: false, bar: false, sort: { k: 'd', d: 1 }, pageSize: 10 }),
      foot: `<span class="sp"></span>${c0 ? nudge(c0.id, `${topCl[1]} ${what} on ${r.x.name} came from your cluster ${PERL[per()]}. Please check with your SEs that the right part is ordered for each bike.`, `Nudge ${first(c0.cm)}`, '') : ''}<button type="button" class="btn sm primary" data-act="vyQual" data-id="${esc(r.id)}">Flag to quality team</button>` }; };
  P.A.vyQual = () => { P.toast('Flagged to the quality team', { icon: 'check' }); P.S.drawer = null; };

  /* ---------- actions: create a campaign pre-filled, flag stock to supply ---------- */
  // the campaign builder (#/vpcampnew, mod-vp13.js) opens pre-filled: goal, product, and the cluster when the insight is about one
  P.A.vpProdCamp = (d) => { const st = (P.S.vp13 = P.S.vp13 || {}); const c = d.cl ? (P.vpNat().cl.find((z) => z.id === d.cl) || {}) : null; const prod = d.prod || 'All categories';
    st.cw = { step: 1, name: `${prod}${c && c.name ? ` · ${c.name}` : ''}`, obj: d.obj || 'brand', scope: c && c.id ? 'Local' : 'National', cls: c && c.id ? [c.id] : [], list: '', offer: `${prod} · 7% off up to ₹300`, start: new Date(Date.now() + 864e5).toISOString().slice(0, 10), weeks: '3', budget: '5' };
    P.go('#/vpcampnew'); };
  P.modals.vpFlagStock = (m) => { const k = (m.sku || '') + '|' + (m.where || ''); if (!S.flag || S.flag.k !== k) S.flag = { k, text: `${m.sku || 'This product'} keeps running out at ${m.where || 'some dark stores'}. Please check the reorder level and the next delivery.` };
    return { title: 'Flag stock to supply', sub: 'The supply team gets it with the product and dark stores',
      body: `<div class="form"><div class="fld"><label for="vy-fl-t">Message</label><textarea class="inp" id="vy-fl-t" rows="3" data-in="vyFlagX">${esc(S.flag.text)}</textarea></div></div>`,
      foot: `<button type="button" class="btn primary" data-act="vyFlagSend">Send to supply</button>` }; };
  P.I.vyFlagX = (v) => { if (S.flag) S.flag.text = v; return false; };
  P.A.vyFlagSend = () => { P.toast('Flagged to the supply team', { icon: 'check' }); S.flag = null; P.S.modal = null; };

  /* ================= the route ================= */
  const rt = P.routes.vpproducts; rt.filters = ['cluster'];
  const skuName = (R) => { const x = (D.skus || []).find((z) => z.id === (R && R.arg)); return x ? x.name : ''; };
  rt.title = (R) => (R && R.arg ? esc(skuName(R) || 'Product') : 'Products & Brands');
  rt.crumbs = (R) => (R && R.arg ? [['Products & Brands', '#/vpproducts?tab=products'], [skuName(R) || 'Product']] : [['Business', '#/vpanalytics'], ['Products & Brands']]);
  rt.actions = (R) => { if (!(R && R.arg)) return ''; const x = (D.skus || []).find((z) => z.id === R.arg); return x ? camp({ obj: x.partnr ? 'brand' : 'basket', prod: x.name }, 'sm primary') : ''; };
  const TABS = [['overview', 'Overview'], ['products', 'All products'], ['pitch', 'Pitch & availability']];
  const OLD = { sales: 'products', brands: 'overview', categories: 'overview', availability: 'pitch' }; // older links land on the right tab
  rt.render = function (R) {
    const sc = scope(); if (R && R.arg) return product(sc, decodeURIComponent(R.arg));
    const q = (R && R.q) || {}; let tab = OLD[q.tab] || q.tab; if (!TABS.some((t) => t[0] === tab)) tab = 'overview';
    const tabs = P.tabs(TABS.map(([id, l]) => ({ id, l })), tab, (id) => '#/vpproducts' + (id === 'overview' ? '' : '?tab=' + id))
      .replace(/<\/nav>$/, `<div class="vs-gctl">${seg('per', per(), [['today', 'Today'], ['week', 'Week'], ['month', 'Month']])}</div></nav>`);
    const body = { overview, products, pitch: pitchAvail }[tab](sc);
    return `<div class="vp vy">${kpiRow(sc)}${tabs}${body}</div>`; // KPIs above the tabs, the same on every tab (§6.68)
  };

  P.css && P.css(`
  .vy .vs-c,.vy > .vs-row,.vy > .vs-tc,.vy > .vy-aic{margin-top:16px}.vy .vs-row .vs-c{margin-top:0}.vy > .vp-ais{margin:16px 0 0}.vy > nav.tabs{margin-top:24px}
  .vy-bars{display:flex;flex-direction:column}.vy-br{display:grid;grid-template-columns:minmax(120px,1fr) minmax(0,1.6fr) 96px;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid #eef0f4}.vy-br:last-child,.vy-bars > :last-child{border-bottom:0!important}.vy-br[data-act]{cursor:pointer}.vy-br[data-act]:hover .vy-bl{color:#2f5fc4}
  .vy-bl{display:flex;flex-direction:column;gap:2px;min-width:0;font:500 13.5px Inter,sans-serif;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vy-bl small{font:400 12px Inter,sans-serif;color:#687083;overflow:hidden;text-overflow:ellipsis}
  .vy-tg{font:500 11.5px Geist,Inter,sans-serif;color:#8a93a6}.vy-sh .vy-br{grid-template-columns:minmax(110px,1fr) minmax(0,1.2fr) 150px}.vy-br[data-h]{position:relative}.vy-br[data-h]:hover::after{content:attr(data-h);position:absolute;left:50%;top:2px;transform:translate(-50%,-100%);background:#14224a;color:#fff;font:500 12px Inter,sans-serif;padding:6px 10px;border-radius:6px;white-space:nowrap;z-index:5;pointer-events:none}.vy-scr{overflow-y:auto;scrollbar-width:thin;padding-right:6px;margin-right:-6px}.vy-scr .vy-br:last-child,.vy-bars > :last-child{border-bottom:0!important}.vy-bt s{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:#cfd5df}.vy-bt{position:relative;height:8px;border-radius:4px;background:#eef1f6}.vy-bt i{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:${G}}.vy-bt u{position:absolute;top:-4px;bottom:-4px;width:2px;background:#14224a;opacity:.55;border-radius:1px}.vy-bt u.tg{width:0;background:none!important;border-left:2px dashed #14224a;opacity:.8}.vy-kd{display:inline-block;width:0;height:10px;border-left:2px dashed #14224a;margin:0 6px 0 4px;vertical-align:-1px}
  .vy-br > b.num{text-align:right;font:600 13.5px Geist,Inter,sans-serif;color:#14224a;white-space:nowrap}.vy-br > b.num.neg{color:#b42318}.vy-br > b.num small{font:400 12px Inter,sans-serif}
  .vy .vs-c .dsc-key{justify-content:center;margin-top:12px}.vy-ft{margin-top:auto;padding-top:12px;display:flex;align-items:center;justify-content:center;gap:12px}.vy-ft .dsc-key{margin-top:0!important}
  .vy-sk .ov-sku a{grid-template-columns:40px minmax(0,1fr) auto!important}.vy-sk .ov-sku img{width:40px;height:40px;object-fit:contain;border-radius:8px;background:#f5f7fb;padding:6px;box-sizing:border-box}.vy-sk .ov-sku a:last-child{border-bottom:0}.vy-sk .v b.pos{color:#0b7a47}.vy-sk .v b.neg{color:#b42318}
  .vy-aic{display:flex;flex-direction:column;gap:14px;padding:20px;border:1.5px solid transparent;border-radius:8px;background:var(--ai-fill) padding-box,var(--ai-border) border-box;box-shadow:none}
  .vy-aich{display:flex;align-items:center;gap:8px}.vy-aich svg{width:16px;height:16px;color:#6d4fe0;flex:none}.vy-aich h3{margin:0;font:500 18px Inter,sans-serif;letter-spacing:-.012em;color:#14224a}
  .vy-aicl{display:grid;gap:12px}.vy-aicl3{grid-template-columns:repeat(3,minmax(0,1fr))}.vy-aicl2{grid-template-columns:repeat(2,minmax(0,1fr))}@media (max-width:1100px){.vy-aicl{grid-template-columns:1fr}}
  .vy-aici{display:flex;flex-direction:column;justify-content:space-between;gap:12px;padding:14px;background:rgba(255,255,255,.72);border:1px solid #e8ebf1;border-radius:8px}
  .vy-aitx{display:flex;flex-direction:column;gap:6px}.vy-aitx b{font:600 14px Inter,sans-serif;color:#14224a}.vy-aitx b em{font-style:normal;font-family:Geist,Inter,sans-serif;margin-left:6px}.vy-aitx em.neg{color:#b42318}.vy-aitx em.pos{color:#0b7a47}.vy-aitx span{font:400 13px/1.45 Inter,sans-serif;color:#44506c}.vy-aitx span i{font-style:normal;font-weight:600;color:#14224a}
  .vy-hc small{margin-left:6px;font:600 11.5px Geist,Inter,sans-serif}.vy-hc small.up{color:#0b7a47}.vy-hc small.dn{color:#c0322a}.vy-hm td.vy-hc{border-top:1px solid #fff!important;border-left:1px solid #fff}.vy-hmw{overflow-x:auto;border:1px solid #e8ebf1;border-radius:8px}.vy-hm{width:100%;border-collapse:collapse;font:500 13px Inter,sans-serif;color:#14224a}.vy-hm th{padding:10px 12px;background:#f6f8fb;font:500 12px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#5b6478;text-align:left;white-space:nowrap}
  .vy-hm td{padding:10px 12px;border-top:1px solid #eef0f4}body .app .main .vy-hm td.vy-hc:not(#a):not(#b):not(#c):not(#d),body .app .main .vy-hm .vy-hn:not(#a):not(#b):not(#c):not(#d){text-align:right;padding:10px 12px;font-family:Geist,Inter,sans-serif;font-variant-numeric:tabular-nums}.vy-hm td b{display:block;font-weight:600}.vy-hm td small{display:block;font:400 12px Inter,sans-serif;color:#687083}.vy-hm .num{text-align:right;font-family:Geist,Inter,sans-serif;font-variant-numeric:tabular-nums}
  .vy-dwn{margin:12px 0 0;font:400 13.5px/1.5 Inter,sans-serif;color:#44506c}.vy-dwn b{color:#14224a}
  .vy-drv small{font:400 12.5px Inter,sans-serif;color:#687083}.vy-drv b.neg{color:#b42318}
  .vy-wl .vy-bl{white-space:normal}.vy-kd.h{width:14px;height:0;border-left:0;border-top:2px dashed #3d63b8;vertical-align:3px}.vy-wl .vy-br{grid-template-columns:minmax(200px,1.6fr) minmax(0,1fr) 110px}.vy .vs-c > .vs-s3{margin:0 0 8px}
  .vy-rk{gap:6px!important}.vy-rk i{width:18px;height:10px;border-radius:2px}.vy-rk i.h0{background:#f3f6fc!important;border:1px solid #e8ebf1}.vy-rk i.h1{background:#e8edf5!important}.vy-rk i.h2{background:#c9d6f2!important}.vy-rk i.h3{background:#9db7ec!important}
  .vy-fill .vy-bars{flex:1;justify-content:space-evenly}.vy-fill .vy-drv{flex:1;align-content:center}
  .vy .c5-r{display:flex;align-items:center;gap:8px}
  .vy .vy-aicl{grid-template-columns:1fr!important;gap:8px}.vy .vy-aici{flex-direction:row;align-items:center;gap:16px;padding:12px 14px}.vy .vy-aitx{min-width:0;flex:1;gap:3px}.vy .vy-aitx span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vy .vy-aica{flex:none}
  .vy .ov-k .c5-pace > span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vy .ov-k .c5-pace > span > span{display:inline!important;margin:0!important}
  .vy-dnw{display:flex;justify-content:center;padding:4px 0 12px}.vy-dn .vy-dnw{flex:1;align-items:center}.vy-dn .dsc-key{justify-content:center;flex-wrap:wrap}.vy-lg{display:flex;flex-direction:column}.vy-lg > div{display:grid;grid-template-columns:10px minmax(0,1fr) 56px 56px;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid #eef0f4;font:500 13.5px Inter,sans-serif;color:#14224a}.vy-lg > div:last-child{border-bottom:0}.vy-lg i{width:10px;height:10px;border-radius:2px}.vy-lg b{text-align:right;font:600 13.5px Geist,Inter,sans-serif}.vy-lg em{text-align:right;font:500 12.5px Geist,Inter,sans-serif;font-style:normal}.vy-lg em.neg{color:#c0322a}.vy-lg em.pos{color:#0b7a47}
  .vy-fn{flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:2px}.vy-ldc .vy-br{grid-template-columns:minmax(190px,1.5fr) minmax(0,1fr) 72px}.vy-fr{display:grid;grid-template-columns:132px minmax(0,1fr);align-items:center;gap:12px}.vy-fl{font:500 13.5px Inter,sans-serif;color:#14224a}
  .vy-fb{display:flex;justify-content:center}.vy-fb i{height:60px;border-radius:8px;display:flex;align-items:center;justify-content:center;min-width:64px}.vy-fb b{font:600 16px Geist,Inter,sans-serif}
  .vy-fc{display:grid;grid-template-columns:132px minmax(0,1fr);gap:12px}.vy-fc span{grid-column:2;text-align:center;font:500 12.5px Inter,sans-serif;color:#5b6478;padding:6px 0}.vy-fc span:before{content:'↓ '}.vy-fo{margin:14px 0 0;text-align:center;font:600 13px Inter,sans-serif;color:#14224a}
  .vy-st{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0 0 8px}.vy-sti{display:flex;flex-direction:column;gap:4px;min-width:0;background:#fff;border:1px solid #e8ebf1;border-radius:8px;padding:12px}
  .vy-sti > span{font:500 12px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#5b6478;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vy-sti > b{font:600 22px Geist,Inter,sans-serif;color:#14224a;line-height:1.2}.vy-sti > em{font:600 12.5px Inter,sans-serif;font-style:normal;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vy-stx{display:block;font:600 16px/1.6 Inter,sans-serif;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .vy-br > b.num small.neg{color:#c0322a}.vy-br > b.num small.pos{color:#0b7a47}
  .vy-tp .c5-h,.vy-sh .c5-h{align-items:center}
  @media (max-width:640px){.vy .c5-h{flex-wrap:wrap;row-gap:10px}.vy .c5-h > .c5-ht{flex:1 0 100%;min-width:0}.vy .vy-aicl{grid-template-columns:minmax(0,1fr)!important}.vy .vy-aici{flex-direction:column;align-items:stretch;gap:10px;min-width:0}.vy .vy-aitx span{white-space:normal}.vy-wl .vy-br,.vy-ldc .vy-br{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) auto}.vy-st{grid-template-columns:minmax(0,1fr);gap:8px}.vy-sti{flex-direction:row;align-items:center;justify-content:space-between;gap:12px}.vy .vy-bl{white-space:normal}.vy .vy-bl small{white-space:nowrap}.vy .vy-sk .nm b{white-space:normal}}
  .vy .ov-kw.mu,body .app .main .vp .ov-k .ov-kw.mu:not(#a):not(#b):not(#c){color:#687083!important}
  `);
})();
