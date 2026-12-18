/* VP · Products & Brands, rebuilt (4 Dec 2026, agreed layout).
   Tabs: Overview · SKU sales · Categories · Brands & Partnr share · Pitch effectiveness · Availability.
   SKU sales, Categories and Brands & Partnr share keep their existing pages (mod-vp17.js, mod-vp9.js, mod-vp12.js); Overview, Pitch effectiveness and Availability are new here.
   Pitch counts and the whole Availability tab are prototype sample data: the prototype has no stock feed and no pitch log, and the pages say so.
   The VP acts only on CMs (nudge); everything else is read-only. Loaded after mod-vp19.js; wraps the render of the vpproducts route. */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined' || !P.routes || !P.routes.vpproducts || !P.vpNat) return;
  const esc = P.esc; const ic = P.ic; const D = P.D;
  const sum = (xs, f) => xs.reduce((a, x) => a + (f ? (+f(x) || 0) : x), 0); const pc = (v, d) => P.pct(v, d || 0); const n0 = (v) => P.num(Math.round(v || 0)); const first = (n) => String(n || '').split(' ')[0];
  const hs = (t) => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; };
  const cmAv = (n) => P.av(n, n === D.manager.name ? D.manager.photo : null, 'sm');
  const CATN = { lub: 'Lubricants', flt: 'Filters', brk: 'Brakes', trn: 'Transmission', ele: 'Electricals', cab: 'Cables', spr: 'Spares' };

  /* ---------- building blocks ---------- */
  const strip = (html, acts) => `<section class="vp-ais"><span class="vp-aiic">${ic('sparkle', 15)}</span><div class="vp-aist">${html}</div>${acts ? `<div class="vp-aisa">${acts}</div>` : ''}</section>`;
  const nudge = (cl, txt, label) => `<button type="button" class="btn sm" data-act="modal" data-n="vpNudgeCm" data-cl="${esc(cl)}" data-text="${esc(txt)}">${esc(label)}</button>`;
  const kp = (l, icon, v, foot) => P.kpiCard({ l, icon, v, chip: '', foot }).replace('cc5 c5-kpi s3', 'cc5 c5-kpi ov-k');
  const kpis = (...c) => `<section class="vp-pulse ov"><div class="vp-k4">${c.join('')}</div></section>`;
  const kw = (t, bad) => `<span class="ov-kw ${bad ? 'neg' : ''}">${t}</span>`;
  const card = (t, sub, body, right) => `<section class="cc5 vp-dc"><div class="c5-h"><div class="c5-ht"><h3>${esc(t)}</h3>${sub ? `<p class="sub ds-hsub">${esc(sub)}</p>` : ''}</div>${right ? `<div class="c5-r">${right}</div>` : ''}</div>${body}</section>`;
  const tcard = (tb) => `<section class="vp-ps vp-ttl vp19-tc">${tb}</section>`;
  const pill = (t, tone) => `<span class="tmx-pri ${tone}">${esc(t)}</span>`;
  const bars = (rows) => { const mx = Math.max(1e-9, ...rows.map((r) => r.v)); return `<div class="vp19-bars">${rows.map((r) => `<div class="vp19-br"><span class="vp19-bl">${esc(r.l)}</span><span class="vp19-bt"><i style="width:${Math.max(2, Math.round(r.v / mx * 100))}%${r.c ? ';background:' + r.c : ''}"></i></span><b class="num">${r.t}</b></div>`).join('')}</div>`; };
  const pic = (x) => { const IMGS = { lub: x.brand === 'Partnr' ? 'partnr-oil.webp' : 'oil10w30.webp', flt: 'oilFilter.webp', brk: /disc/i.test(x.name) ? 'discPads.webp' : 'brake-shoe.webp', trn: 'chain-kit.webp', ele: /batter/i.test(x.name) ? 'battery.svg' : 'spark-plug.svg', cab: /mirror/i.test(x.name) ? 'mirror.svg' : 'cable.svg' }; return `<img src="assets/${esc(x.img || IMGS[x.cat] || 'engine-part.svg')}" alt="" loading="lazy">`; };
  const NOTE = '<p class="vp-mu vp19-note">Prototype sample data: the prototype has no stock feed or pitch log, so these figures are generated and shown to settle the layout.</p>';

  /* ---------- scope and data ---------- */
  const scope = () => { const N = P.vpNat(); const f = P.S.f || {}; const cf = [].concat(f.cluster || []).filter(Boolean);
    const ci = [].concat(f.city || []).filter(Boolean).map((x) => ((D.cities || []).find((z) => z.id === x) || {}).name || x); const st = [].concat(f.store || []).filter(Boolean).map((x) => ((D.stores || []).find((z) => z.id === x) || {}).name || x);
    const cls = N.cl.filter((c) => !cf.length || cf.includes(c.id)); const ses = N.ses.filter((s) => cls.some((c) => c.id === s.cl) && (!ci.length || ci.includes(s.city)) && (!st.length || st.includes(s.store)));
    return { N, cls, ses }; };
  const items = () => (D.skus || []).filter((x) => x.gmv > 0);
  const shareOf = (its) => { const t = sum(its, (x) => x.gmv), tp = sum(its.filter((x) => x.partnr), (x) => x.gmv); const pt = sum(its, (x) => x.prevGmv || x.gmv), pp = sum(its.filter((x) => x.partnr), (x) => x.prevGmv || x.gmv); return { t, tp, s: t ? tp / t : 0, sp: pt ? pp / pt : 0, d: (t ? tp / t : 0) - (pt ? pp / pt : 0) }; };

  // availability model (sample): cancelled orders by dark store and the SKUs that were out of stock
  const AOV = 2350;
  const avail = (sc) => { const by = {}; sc.ses.forEach((s) => { const k = s.cl + '|' + s.store; const o = (by[k] = by[k] || { id: k, cl: s.cl, store: s.store, city: s.city, orders: 0 }); o.orders += s.orders || 0; });
    const its = items().slice(0, 12); const stores = Object.values(by).map((o) => { const h = hs(o.cl + o.store + 'av'); const rate = 0.022 + (h % 40) / 1000 + (o.cl === 'STH1' ? 0.035 : o.cl === 'EST' ? 0.012 : 0); const cancel = Math.round(o.orders * rate); const share = o.cl === 'STH1' ? 0.82 : 0.5 + ((h >>> 3) % 25) / 100; const stock = Math.round(cancel * share);
      return Object.assign(o, { cancel, stock, lost: stock * AOV, rate: o.orders ? cancel / o.orders : 0, top: its.length ? its[(h >>> 5) % its.length].name : '' }); });
    const tot = { orders: sum(stores, (x) => x.orders), cancel: sum(stores, (x) => x.cancel), stock: sum(stores, (x) => x.stock) }; tot.lost = tot.stock * AOV; tot.other = tot.cancel - tot.stock;
    const wsum = sum(its, (x) => 1 + (hs(x.id) % 7)); const skus = its.map((x) => { const w = 1 + (hs(x.id) % 7); const hits = Math.round(tot.stock * w / Math.max(1, wsum)); return { id: x.id, name: x.name, brand: x.brand, cat: x.cat, img: x.img, partnr: !!x.partnr, hits, stores: 3 + (hs(x.id + 's') % 12), lost: hits * AOV }; }).sort((a, b) => b.hits - a.hits);
    return { stores, tot, skus }; };

  /* ================= Overview ================= */
  const overview = () => { const sc = scope(); const av = avail(sc);
    const gm = sum(sc.cls, (c) => c.gmv), pg = sum(sc.cls, (c) => c.partnr), share = gm ? pg / gm : 0;
    // the SKU records are scaled so Partnr products add up to the scope's Partnr GMV and the rest to its other sales: every figure here matches the KPI cards
    const raw = items(); const R0 = shareOf(raw); const kP = pg / Math.max(1, R0.tp), kO = Math.max(0, gm - pg) / Math.max(1, R0.t - R0.tp);
    const it = raw.map((x) => Object.assign({}, x, { gmv: x.gmv * (x.partnr ? kP : kO), prevGmv: (x.prevGmv || x.gmv) * (x.partnr ? kP : kO) })); const S0 = shareOf(it);
    const pIt = it.filter((x) => x.partnr).map((x) => Object.assign({ dv: x.gmv - (x.prevGmv || x.gmv) }, x)).sort((a, b) => (S0.d >= 0 ? b.dv - a.dv : a.dv - b.dv)); const mover = pIt[0];
    const perCl = sc.cls.map((c) => ({ c, s: c.gmv ? c.partnr / c.gmv : 0 })).sort((a, b) => a.s - b.s); const low = perCl[0];
    const dir = S0.d >= 0 ? 'up' : 'down'; const pts = Math.abs(S0.d * 100).toFixed(1);
    const ai = strip(`Partnr share of retail sales is <b>${pc(share, 1)}</b>, ${dir} <b>${pts} points</b> on last month, mostly because <b>${esc(mover ? mover.name : 'its range')}</b> is ${S0.d >= 0 ? 'growing' : 'falling'}; it is lowest in <b>${esc(low.c.name)}</b>, ${pc(low.s, 1)}.`, nudge(low.c.id, `Partnr share in your cluster is ${pc(low.s, 1)}, the lowest in India. What is your plan to lift it?`, 'Nudge ' + first(low.c.cm)));
    const cats = {}; it.forEach((x) => { const o = (cats[x.cat] = cats[x.cat] || []); o.push(x); }); const CA = Object.entries(cats).map(([k, xs]) => Object.assign({ id: k, name: CATN[k] || k, gmv: sum(xs, (x) => x.gmv), prev: sum(xs, (x) => x.prevGmv || x.gmv) }, shareOf(xs))).sort((a, b) => b.gmv - a.gmv);
    const k = kpis(
      kp('Partnr GMV', 'box', P.inr(pg), [kw('Sold under the Partnr brand', false)]),
      kp('Partnr share', 'target', pc(share, 1), [kw(`${dir === 'up' ? 'Up' : 'Down'} ${pts} points on last month`, S0.d < 0)]),
      kp('Top category', 'layers', esc(CA[0].name), [kw(`${pc(CA[0].gmv / Math.max(1, S0.t))} of retail sales`, false)]),
      kp('Orders cancelled', 'alert', n0(av.tot.cancel), [kw(`${n0(av.tot.stock)} because stock ran out`, av.tot.stock > av.tot.cancel * 0.5)]));
    const br = {}; it.forEach((x) => { const o = (br[x.brand] = br[x.brand] || { name: x.brand, gmv: 0, partnr: x.partnr }); o.gmv += x.gmv; }); const BR = Object.values(br).sort((a, b) => b.gmv - a.gmv).slice(0, 8);
    const brands = card('Brand mix', 'Share of retail sales by brand; Partnr in dark blue', bars(BR.map((b) => ({ l: b.name, v: b.gmv, t: pc(b.gmv / Math.max(1, S0.t), 1), c: b.partnr ? '#163a7f' : '#9db7ec' }))));
    const bycl = card('Partnr share by cluster', 'Partnr GMV as a share of each cluster’s retail sales', bars(perCl.map((x) => ({ l: x.c.name, v: x.s, t: pc(x.s, 1) }))));
    const cols = [
      { k: 'name', l: 'Category', v: (x) => x.name, r: (x) => `<b>${esc(x.name)}</b>` },
      { k: 'gmv', l: 'Retail sales share', num: 1, v: (x) => x.gmv, r: (x) => pc(x.gmv / Math.max(1, S0.t)) },
      { k: 'g', l: 'Growth', num: 1, v: (x) => x.gmv / Math.max(1, x.prev) - 1, r: (x) => { const g = x.gmv / Math.max(1, x.prev) - 1; return `<span class="${g < 0 ? 'neg' : 'pos'}">${g >= 0 ? '+' : '−'}${pc(Math.abs(g))}</span>`; } },
      { k: 's', l: 'Partnr share', num: 1, v: (x) => x.s, r: (x) => pc(x.s) },
      { k: 'd', l: 'Change in share', num: 1, tip: 'Points against last month', v: (x) => x.d, r: (x) => `<span class="${x.d < 0 ? 'neg' : x.d > 0 ? 'pos' : ''}">${x.d >= 0 ? '+' : '−'}${Math.abs(x.d * 100).toFixed(1)} pts</span>` },
    ];
    const tbl = P.table({ id: 'vp20-cat', title: '<h3 class="vp-tth">Where Partnr gains and loses, by category</h3>', rows: CA, cols, noun: 'categories', sort: { k: 'd', d: 1 }, export: true, exportIcon: true, noCols: true, maxH: 9999 });
    return `${ai}${k}<div class="vp19-g2">${brands}${bycl}</div>${tcard(tbl)}<p class="vp-mu vp19-note">Brand and category figures come from the SKU records; the cluster split of Partnr share uses each cluster’s Partnr and retail sales. Cancelled orders are prototype sample data.</p>`; };

  /* ================= Pitch effectiveness ================= */
  const pitch = () => { const sc = scope(); const el = sc.N.V.el || 10;
    const F = sc.cls.map((c) => { const rec = Math.round(c.ses * 22 * (el / 10)); const pit = Math.round(rec * Math.min(0.8, Math.max(0.3, 0.45 + (c.pace - 0.9) * 0.9))); const ord = Math.round(pit * Math.min(0.5, Math.max(0.15, 0.28 + (c.pace - 0.9) * 0.6))); return { id: c.id, c, rec, pit, ord, pr: rec ? pit / rec : 0, orr: pit ? ord / pit : 0 }; });
    const T = { rec: sum(F, (x) => x.rec), pit: sum(F, (x) => x.pit), ord: sum(F, (x) => x.ord) }; const lowP = F.slice().sort((a, b) => a.pr - b.pr)[0]; const lowO = F.slice().sort((a, b) => a.orr - b.orr)[0];
    const ai = strip(`SEs pitch <b>${pc(T.pit / Math.max(1, T.rec))}</b> of recommended products, and <b>${pc(T.ord / Math.max(1, T.pit))}</b> of those pitches turn into orders; <b>${esc(lowP.c.name)}</b> pitches the fewest, mostly because SEs there skip the suggestions.`, nudge(lowP.id, `Your SEs pitch ${pc(lowP.pr)} of the products the app recommends. Please push the suggestions in the morning stand-up.`, 'Nudge ' + first(lowP.c.cm)));
    const k = kpis(
      kp('Recommended', 'sparkle', n0(T.rec), [kw('Products the app suggested to SEs', false)]),
      kp('Pitched', 'phone', n0(T.pit), [kw(`${pc(T.pit / Math.max(1, T.rec))} of those recommended`, T.pit / T.rec < 0.5)]),
      kp('Ordered', 'receipt', n0(T.ord), [kw(`${pc(T.ord / Math.max(1, T.pit))} of those pitched`, T.ord / T.pit < 0.25)]),
      kp('Lowest order rate', 'alert', esc(lowO.c.name), [kw(`${pc(lowO.orr)} of pitches ordered`, true)]));
    const fun = card('Recommended to ordered', 'How far a recommendation gets, all clusters', bars([['Recommended', T.rec], ['Pitched on a visit', T.pit], ['Ordered', T.ord]].map(([l, v], i, a) => ({ l, v, t: `${n0(v)}<small class="vp-mu"> · ${pc(v / Math.max(1, i ? a[i - 1][1] : v))}</small>` }))));
    const cl = card('Order rate by cluster', 'Share of pitches that became an order', bars(F.slice().sort((a, b) => b.orr - a.orr).map((x) => ({ l: x.c.name, v: x.orr, t: pc(x.orr) }))));
    const cols = [
      { k: 'cm', l: 'CM', v: (x) => x.c.cm, r: (x) => `<span class="vp-who">${cmAv(x.c.cm)}<span class="vp19-n"><b>${esc(x.c.cm)}</b><small class="vp-mu">${esc(x.c.name)}</small></span></span>` },
      { k: 'rec', l: 'Recommended', num: 1, v: (x) => x.rec, r: (x) => n0(x.rec) }, { k: 'pit', l: 'Pitched', num: 1, v: (x) => x.pit, r: (x) => n0(x.pit) },
      { k: 'pr', l: 'Pitch rate', num: 1, v: (x) => x.pr, r: (x) => `<span class="${x.pr < 0.5 ? 'neg' : ''}">${pc(x.pr)}</span>` }, { k: 'ord', l: 'Ordered', num: 1, v: (x) => x.ord, r: (x) => n0(x.ord) },
      { k: 'orr', l: 'Order rate', num: 1, v: (x) => x.orr, r: (x) => `<span class="${x.orr < 0.25 ? 'neg' : ''}">${pc(x.orr)}</span>` },
      { k: 'a', l: '', nosort: 1, r: (x) => nudge(x.id, `Your SEs pitch ${pc(x.pr)} of recommended products and ${pc(x.orr)} of pitches become orders. What is the plan?`, 'Nudge ' + first(x.c.cm)) },
    ];
    const tbl = P.table({ id: 'vp20-pitch', title: '<h3 class="vp-tth">Pitching by CM</h3>', rows: F, cols, noun: 'CMs', sort: { k: 'pr', d: 1 }, export: true, exportIcon: true, noCols: true, maxH: 9999 });
    const sk = items().map((x) => { const rec = Math.round(x.orders * (2.4 + (hs(x.id) % 20) / 10)); const pit = Math.round(rec * (0.5 + (hs(x.id + 'p') % 30) / 100)); const ord = Math.min(pit, Math.round(x.orders)); return { id: x.id, x, rec, pit, ord, drop: pit ? 1 - ord / pit : 0 }; }).sort((a, b) => b.drop - a.drop);
    const sc2 = [
      { k: 'name', l: 'Product', v: (r) => r.x.name, r: (r) => `<span class="vs-sku">${pic(r.x)}<span><b>${esc(r.x.name)}</b><small>${esc(r.x.brand)}${r.x.partnr ? ' · Partnr' : ''}</small></span></span>` },
      { k: 'cat', l: 'Category', v: (r) => r.x.cat, r: (r) => esc(CATN[r.x.cat] || r.x.cat) }, { k: 'pit', l: 'Pitched', num: 1, v: (r) => r.pit, r: (r) => n0(r.pit) }, { k: 'ord', l: 'Ordered', num: 1, v: (r) => r.ord, r: (r) => n0(r.ord) },
      { k: 'drop', l: 'Not ordered', num: 1, tip: 'Share of pitches that did not become an order', v: (r) => r.drop, r: (r) => `<span class="${r.drop > 0.8 ? 'neg' : ''}">${pc(r.drop)}</span>` },
    ];
    const tbl2 = P.table({ id: 'vp20-pitchsku', title: '<h3 class="vp-tth">Pitched often, rarely ordered</h3>', rows: sk, cols: sc2, noun: 'products', sort: { k: 'drop', d: -1 }, search: (r) => `${r.x.name} ${r.x.brand}`, export: true, exportIcon: true, noCols: true, pageSize: 10, maxH: 9999 });
    return `${ai}${k}<div class="vp19-g2">${fun}${cl}</div>${tcard(tbl)}${tcard(tbl2)}${NOTE}`; };

  /* ================= Availability ================= */
  const availability = () => { const sc = scope(); const A = avail(sc); const T = A.tot; const worst = A.stores.slice().sort((a, b) => b.lost - a.lost)[0]; const topSku = A.skus[0];
    const cmOf = (id) => (sc.N.cl.find((c) => c.id === id) || {});
    const ai = worst ? strip(`<b>${n0(T.stock)}</b> orders were cancelled because stock ran out, about <b>${P.inr(T.lost)}</b> of sales; the most are at <b>${esc(worst.store)}</b>, mostly because <b>${esc(worst.top)}</b> keeps running out.`, nudge(worst.cl, `${worst.stock} orders at ${worst.store} were cancelled because stock ran out, about ${P.inr(worst.lost)}. Please check supply with the store.`, 'Nudge ' + first(cmOf(worst.cl).cm))) : strip('No cancelled orders in this selection.');
    const k = kpis(
      kp('Orders cancelled', 'alert', n0(T.cancel), [kw(`${pc(T.cancel / Math.max(1, T.orders), 1)} of all orders`, T.cancel / T.orders > 0.05)]),
      kp('Stock-out cancellations', 'box', n0(T.stock), [kw(`${pc(T.stock / Math.max(1, T.cancel))} of cancelled orders`, T.stock > T.cancel * 0.6)]),
      kp('Sales lost', 'rupee', P.inr(T.lost), [kw('From stock-out cancellations', true)]),
      kp('SKUs running out', 'layers', n0(A.skus.filter((x) => x.hits > 0).length), [kw(topSku ? `Most often ${esc(topSku.name)}` : 'None', false)]));
    const other = T.other; const reasons = [['Stock ran out', T.stock], ['Delivery was late', Math.round(other * 0.4)], ['Customer changed their mind', Math.round(other * 0.35)], ['Wrong or faulty item', other - Math.round(other * 0.4) - Math.round(other * 0.35)]];
    const rc = card('Why orders were cancelled', 'Cancelled orders by reason', bars(reasons.map(([l, v], i) => ({ l, v, t: `${n0(v)}<small class="vp-mu"> · ${pc(v / Math.max(1, T.cancel))}</small>`, c: i ? '#9db7ec' : '#163a7f' }))));
    const byC = {}; A.stores.forEach((s) => { const o = (byC[s.cl] = byC[s.cl] || { cl: s.cl, stock: 0, lost: 0 }); o.stock += s.stock; o.lost += s.lost; });
    const cc = card('Stock-outs by cluster', 'Orders cancelled because stock ran out', bars(Object.values(byC).sort((a, b) => b.stock - a.stock).map((o) => ({ l: cmOf(o.cl).name || o.cl, v: o.stock, t: `${n0(o.stock)}<small class="vp-mu"> · ${P.inr(o.lost)}</small>` }))));
    const scols = [
      { k: 'store', l: 'Dark store', v: (x) => x.store, r: (x) => `<span class="vp19-n"><b>${esc(x.store)}</b><small class="vp-mu">${esc(x.city)} · ${esc(cmOf(x.cl).name || '')}</small></span>` },
      { k: 'orders', l: 'Orders', num: 1, v: (x) => x.orders, r: (x) => n0(x.orders) }, { k: 'cancel', l: 'Cancelled', num: 1, v: (x) => x.cancel, r: (x) => n0(x.cancel) },
      { k: 'rate', l: 'Cancel rate', num: 1, v: (x) => x.rate, r: (x) => `<span class="${x.rate > 0.06 ? 'neg' : ''}">${pc(x.rate, 1)}</span>` }, { k: 'stock', l: 'Stock-outs', num: 1, v: (x) => x.stock, r: (x) => n0(x.stock) },
      { k: 'top', l: 'Most often missing', v: (x) => x.top, r: (x) => esc(x.top) }, { k: 'lost', l: 'Sales lost', num: 1, v: (x) => x.lost, r: (x) => P.inr(x.lost) },
      { k: 'a', l: '', nosort: 1, r: (x) => nudge(x.cl, `${x.stock} orders at ${x.store} were cancelled because stock ran out. Please check supply with the store.`, 'Nudge CM') },
    ];
    const stbl = P.table({ id: 'vp20-av-st', title: '<h3 class="vp-tth">Dark stores by sales lost</h3>', rows: A.stores, cols: scols, noun: 'dark stores', sort: { k: 'lost', d: -1 }, search: (x) => `${x.store} ${x.city}`, export: true, exportIcon: true, noCols: true, pageSize: 10, maxH: 9999 });
    const kcols = [
      { k: 'name', l: 'SKU', v: (x) => x.name, r: (x) => `<span class="vs-sku">${pic(x)}<span><b>${esc(x.name)}</b><small>${esc(x.brand)}${x.partnr ? ' · Partnr' : ''}</small></span></span>` },
      { k: 'cat', l: 'Category', v: (x) => x.cat, r: (x) => esc(CATN[x.cat] || x.cat) }, { k: 'hits', l: 'Cancelled orders', num: 1, v: (x) => x.hits, r: (x) => n0(x.hits) },
      { k: 'stores', l: 'Dark stores hit', num: 1, v: (x) => x.stores, r: (x) => x.stores }, { k: 'lost', l: 'Sales lost', num: 1, v: (x) => x.lost, r: (x) => P.inr(x.lost) },
    ];
    const ktbl = P.table({ id: 'vp20-av-sku', title: '<h3 class="vp-tth">SKUs by cancelled orders</h3>', rows: A.skus, cols: kcols, noun: 'SKUs', sort: { k: 'hits', d: -1 }, export: true, exportIcon: true, noCols: true, pageSize: 10, maxH: 9999 });
    return `${ai}${k}<div class="vp19-g2">${rc}${cc}</div>${tcard(stbl)}${tcard(ktbl)}${NOTE}`; };

  /* ================= the route ================= */
  const rt = P.routes.vpproducts; const prev = rt.render;
  const TABS = [['overview', 'Overview'], ['sales', 'SKU sales'], ['categories', 'Categories'], ['brands', 'Brands & Partnr share'], ['pitch', 'Pitch effectiveness'], ['availability', 'Availability']];
  rt.render = function (R) {
    const q = (R && R.q) || {}; let tab = q.tab; if (!TABS.some((t) => t[0] === tab)) tab = 'overview';
    const tabs = P.tabs(TABS.map(([id, l]) => ({ id, l })), tab, (id) => '#/vpproducts' + (id === 'overview' ? '' : '?tab=' + id));
    const own = { overview, pitch, availability }[tab];
    if (own) return `<div class="vp vp19 vp20">${tabs}${own(R)}</div>`;
    const out = prev.call(this, Object.assign({}, R, { q: Object.assign({}, q, { tab }) })); return String(out).replace(/<nav class="tabs"[\s\S]*?<\/nav>/, tabs);
  };
  P.vp20 = { overview, pitch, availability };
})();
