/* Products & Brands v2 (#/products2, #/products2/<sku>) — redesigned 20 Nov 2026 (user: "too cluttered, no infographic, no hierarchy, too much text").
   Command Centre components only (design-system.md §6.54). Main page, top to bottom:
   AI line (the single biggest change + one action; "+N more" opens the rest) → 4 KPI cards (value / target, tick strip, one coloured line)
   → Partnr Share (donut) | Category Pulse (capsule chart; click → All Products filtered) → Partnr by Dark Store (ranked bar list → SEs → customers drawer)
   → Biggest Drops | Biggest Gains (5 SKUs each) → All Products (P.table).
   SKU page: AI line with one action → 3 KPI cards → 8-week capsule chart → Stock by Dark Store | SEs With Lost Buyers.
   Sample model (deterministic, seeded): each SE's retail GMV, buyers and orders come from the shared data (so they match the Command Centre);
   the split across SKUs is derived from per-SKU weights × store affinity × SE noise, with reach (buyers) and basket (₹ per buyer) kept separate
   so a drop reads as reach, basket or supply. */
(function () {
  'use strict';
  const P = window.P, D = window.PD; if (!P || !D || P.routes.products2) return;
  // 20 Nov user (no dashes anywhere): product names carry " — " in the sample data; shown as " · "
  const esc = (v) => P.esc(typeof v === 'string' ? v.replace(/ — /g, ' · ') : v);
  const ic = (n, s = 14) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px" `);
  const R1 = (k) => D.seeded('pb2:' + k)();

  /* ---------- sidebar: "Products & Brands" opens v2; the old page stays reachable at #/products ---------- */
  P.NAV.forEach(([, items]) => items.forEach((it) => { if (it[0] === 'products') it[0] = 'products2'; }));
  P.navOwner.products = 'products2'; P.navOwner.sku = 'products2';

  /* ---------- state (card controls change state, not the URL, so the page doesn't jump) ---------- */
  const S = (P.S.pb2 = P.S.pb2 || { mode: 'mtd', rk: 'gmv', cat: 'all', tv: 'prod', ds: null, allSt: false });

  /* ---------- taxonomy: the client's Category Brand Pulse supercategories ---------- */
  const SUP = [
    { id: 'eom', l: 'Engine Oil Multibrand', sh: 0.31 },
    { id: 'spm', l: 'Spares Multibrand', sh: 0.545 },
    { id: 'peo', l: 'Partnr Engine Oil', sh: 0.105, p: 1 },
    { id: 'psp', l: 'Partnr Spares', sh: 0.04, p: 1 },
  ];
  const SUPBY = Object.fromEntries(SUP.map((x) => [x.id, x]));
  const supOf = (k) => (k.partnr ? (k.cat === 'lub' ? 'peo' : 'psp') : (k.cat === 'lub' ? 'eom' : 'spm'));
  const SKUS = () => D.skus.filter((k) => k.cat && k.sub && k.price);
  // 20 Nov user: "you have not incorporated all the categories". The sample had no products in 5 of the client's categories; these fill them
  // (multibrand, so Partnr is one brand among many). They have sales in the model; they are not in the order history.
  [['ENG-SEAL', 'Seal Kit · Splendor', 'MK', 180, 'Seal kits'], ['ENG-TCH', 'Timing Chain · Pulsar', 'Rolon', 420, 'Timing chains'], ['ENG-BLT', 'Engine Belt · Activa', 'Honda', 380, 'Engine belts'], ['ENG-CAM', 'CAM Chain Kit · Splendor', 'Rockman', 520, 'CAM chain kits'],
    ['BRK-MC', 'Master Cylinder · Pulsar', 'Honda', 650, 'Master cylinders'], ['CLT-LEV', 'Clutch Lever · Universal', 'Uno Minda', 120, 'Clutch levers'], ['CLT-FCC', 'Clutch Plate · Pulsar', 'FCC', 560, 'Clutch plates'],
    ['LCK-SET', 'Lock Set · Splendor', 'Spark Minda', 720, 'Lock sets'], ['IGN-SW', 'Ignition Switch · Activa', 'Spark Minda', 540, 'Ignition switches'], ['IGN-CDI', 'CDI Unit · Splendor', 'Uno Minda', 690, 'CDI units'],
    ['LGT-IND', 'Indicator Set · Universal', 'Uno Minda', 260, 'Indicators'], ['CMB-SVC', 'Service Combo · Splendor (oil, filter, plug)', 'Castrol', 780, 'Combos']].forEach(([id, name, brand, price, sub]) => {
    if (D.skuById[id]) return; const k = { id, name, cat: 'spr', sub, brand, price, partnr: false, gmv: 0, prevGmv: 0, growth: 0, orders: 0, customers: 0, stockOk: true, attention: false }; D.skus.push(k); D.skuById[id] = k; });
  // Category → sub-categories (client's Category-wise GMV list). Partnr is a brand inside these, not a category.
  const CATS = [['Lubricants', ['Engine oil', 'Grease', 'Gear oil', 'Coolant']], ['Chain Kits', ['Chain kits', 'Sprockets']], ['Battery', ['Batteries']], ['Clutch & Clutch Assembly', ['Clutch plates', 'Clutch levers']],
    ['Engine Parts', ['Seal kits', 'Timing chains', 'Engine belts', 'CAM chain kits']], ['Brake Parts', ['Brake shoes', 'Disc pads', 'Master cylinders']], ['Lights & Indicators', ['Bulbs', 'Indicators']], ['Filter', ['Oil filters', 'Air filters']],
    ['Electricals', ['Horns']], ['Lock Set', ['Lock sets']], ['Mirror', ['Accessories']], ['Spark Plug', ['Spark plugs']], ['Cables', ['Accelerator cables', 'Clutch cables']], ['Ignition Switch / CDI', ['Ignition switches', 'CDI units']], ['Combos', ['Combos']]];
  const CAT_OF_SUB = {}; CATS.forEach(([c, subs]) => subs.forEach((x) => { CAT_OF_SUB[x] = c; }));
  const catOf = (k) => CAT_OF_SUB[k.sub] || 'Other';
  const CATL = () => CATS.map(([c]) => c).filter((c) => SKUS().some((k) => catOf(k) === c));
  P.prodCat = { list: CATL, of: catOf }; // 7 Dec audit: one category list for every page (Overview's What's selling read the old D.categories)
  // 20 Nov user ("too blue, hard to read"): distinct colour-blind-safe hues (Okabe-Ito), one per top category, same in every chart
  P.CHART = P.CHART || { // defined in core.js; this copy only if core is older
    primary: '#163a7f', secondary: '#9db7ec', track: '#eef1f6', shortfall: '#d9dfe8', target: '#14224a', targetLine: '#8a96b3', other: '#c4ccd9', // §1.4
    grad: 'linear-gradient(90deg, #9db7ec 0%, #7d9de0 45%, #5b80d0 80%, #3d63b8 100%)', // every progress / amount bar
    good: '#5cb88e', warn: '#e8bd52', bad: '#e07a72', // status: soft only for bars and dots
    cat: ['#2f6ed8', '#e69f00', '#12a08a', '#cc79a7', '#56b4e9', '#d55e00'], // telling things apart (Okabe-Ito); 7th and later = other
  };
  const CPAL = P.CHART.cat.slice(0, 5); const COTH = P.CHART.other;
  const catCols = (ses) => { const top = CATL().map((c) => ({ c, v: agg(ses, (k) => catOf(k) === c, 'mtd').g1 })).sort((a, b) => b.v - a.v).slice(0, 5).map((x) => x.c); return { top, col: (c) => (top.includes(c) ? CPAL[top.indexOf(c)] : COTH) }; };

  /* ---------- live offers (read-only, set by the pricing team; same lists as Beat Plans › Products to pitch) ---------- */
  const OFFERS = [
    { id: 'newc', l: 'New-customer offer', ids: ['P-OIL-SN5', 'P-LUBE', 'P-AF', 'CH-SPB', 'CH-SPS', 'BSH-SP', 'BULB', 'HORN', 'ASK-BS', 'ASK-DP', 'CAB-ACC', 'CAB-CLT'] },
    { id: 'clear', l: 'Clearance sale', ids: ['CAS-ACT-SC', 'MOT-3000', 'HP-RCR', 'SRV-PRO', 'EX-4A', 'EV-BP', 'BMB-DP', 'ROL-CK', 'TVS-CK', 'HERO-CK', 'CL-SPL', 'SPR-PUL', 'ACC-MIR', 'GRS-500'] },
    { id: 'dham', l: 'Partnr Dhamaka', ids: null },
  ];
  const offerOf = (k) => OFFERS.find((o) => (o.ids ? o.ids.includes(k.id) : k.partnr));
  // supply events the CM can't fix (store ops / pricing), and the demand events behind the sample
  const OOS = { 'P-OIL-SL': { stores: ['DEL-OKH', 'NOI-63', 'GZB-SBD'], since: '6 Nov' } };
  const OFFER_END = { 'CAS-ACT': 'Festive combo ended 31 Oct' };

  /* ---------- compare modes (client: Today vs same day last week · Today vs yesterday · MTD vs LMTD) ---------- */
  const day = (k) => { const x = new Date(D.now); x.setDate(x.getDate() + k); return x.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
  // 20 Nov user: date-wise views (today, yesterday, last week, month). k = share of the month's target expected in the window; tg = target window
  const MK = {
    lw: { cur: 'today', cmp: 'lwd', L: 1.5, l: 'Today vs same day last week', per: 'Today till ' + D.nowL, vs: 'vs ' + day(-7) + ', same time', noise: 1500, daily: true, tg: 'day', k: () => D.dayProgress / D.monthDays },
    yd: { cur: 'today', cmp: 'ydt', L: 1.5, l: 'Today vs yesterday', per: 'Today till ' + D.nowL, vs: 'vs yesterday, same time', noise: 1500, daily: true, tg: 'day', k: () => D.dayProgress / D.monthDays },
    yday: { cur: 'yday', cmp: 'lwfull', L: 1.6, l: 'Yesterday vs a usual day', per: 'Yesterday (' + day(-1) + ')', vs: 'vs a usual day the week before', noise: 1500, daily: true, tg: 'day', k: () => 1 / D.monthDays },
    l7: { cur: 'l7', cmp: 'l7prev', L: 2, l: 'Last 7 days vs the 7 before', per: 'Last 7 days', vs: 'vs the 7 days before', noise: 3000, daily: false, tg: 'week', k: () => 6 / D.monthDays },
    week: { cur: 'week', cmp: 'lweek', L: 1.8, l: 'This week', per: 'This week', vs: 'vs last week, same point', noise: 2500, daily: false, tg: 'week', k: () => (D.periodDays.week || 2) / D.monthDays },
    lm: { cur: 'lm', cmp: 'lmprev', L: 2.6, l: 'Last month', per: 'Last month', vs: 'vs the month before', noise: 8000, daily: false, tg: 'month', k: () => 1 },
    mtd: { cur: 'mtd', cmp: 'pmtd', L: 2.4, l: 'MTD vs LMTD', per: 'MTD (1 to 10 Nov)', vs: 'vs 1 to 10 Oct', noise: 5000, daily: false, tg: 'month', k: () => D.elapsedDays / D.monthDays },
  };
  const pv0 = (m, s, f) => (m.cmpF ? m.cmpF(s, f) : P.pv(s, f, m.cmp));
  const tot0 = (ses, f) => P.sum(ses, (s) => pv0(M(), s, f));
  // 20 Nov user ("doesn't follow the system"): the page follows the app-wide period in the header and its one like-for-like comparison
  const PMAP = { today: 'lw', yday: 'yday', l7: 'l7', week: 'week', mtd: 'mtd', lm: 'lm' };
  function syncMode() {
    const f = P.S.f || {};
    if (f.period === 'custom') {
      const day0 = new Date(D.now.getFullYear(), D.now.getMonth(), D.now.getDate());
      const ago = (iso) => Math.round((day0 - new Date(String(iso) + 'T00:00:00')) / 864e5);
      let a = Math.max(0, ago(f.to)), b = Math.min(29, ago(f.from));
      if (!(a >= 0 && b >= a)) { a = 0; b = 6; }
      if (!S.rng || S.rng.a !== a || S.rng.b !== b || !MK.rng) setRange(a, b);
      S.mode = 'rng'; return;
    }
    S.mode = PMAP[f.period] || 'mtd';
  }
  const M = () => { syncMode(); const m = MK[S.mode] || MK.mtd; const pr = P.per ? P.per() : null; return pr && S.mode !== 'rng' ? Object.assign({}, m, { per: pr.label, vs: pr.cmpL || m.vs }) : m; };

  /* ---------- seeded per-SKU, per-store and per-SE structure ---------- */
  const BASE = {}; (function () { const raw = {}; SKUS().forEach((k) => { raw[k.id] = 0.4 + R1('b' + k.id) * 0.9; });
    SUP.forEach((g) => { const ks = SKUS().filter((k) => supOf(k) === g.id); const t = ks.reduce((a, k) => a + raw[k.id], 0) || 1; ks.forEach((k) => { BASE[k.id] = (g.sh * raw[k.id]) / t; }); }); })();
  const AFF = (st, k) => 0.65 + R1('a' + st + k.id) * 0.7;
  const NOI = (s, k) => 0.82 + R1('n' + s.id + k.id) * 0.36;
  const UNITS = (k) => (k.price > 900 ? 1.1 : k.price > 300 ? 2.2 : 4);
  // share of visits where the SE pitched Partnr (assumption: from the visit AI review, G8)
  const PITCH = (s) => Math.round((0.32 + R1('pp' + s.id) * 0.5) * 100) / 100;
  const LOWP = new Set(D.ses.slice().sort((a, b) => PITCH(a) - PITCH(b)).slice(0, 6).map((s) => s.id));
  function fac(s, k, mode) {
    const cu = (MK[mode] || {}).cur || mode; // seeded by the current window only, so "today" is the same whichever comparison is picked
    let r = 1 + (R1('fg' + cu + k.id) - 0.5) * 0.07 + (R1('fn' + cu + k.id + s.id) - 0.5) * 0.08;
    let b = 1 + (R1('fq' + cu + k.id) - 0.5) * 0.05;
    if (k.id === 'HERO-CK' && s.city === 'GGN') r *= 0.4; // reach drop concentrated in one city
    if (k.id === 'ASK-DP') b *= 0.72; // same customers, smaller orders
    if (OOS[k.id] && OOS[k.id].stores.includes(s.store)) r *= 0.06; // stock-out
    if (OFFER_END[k.id]) { r *= 0.84; b *= 0.86; } // offer ended (pricing)
    if (k.id === 'P-OIL-SN5') r *= 1.13; // Partnr Switch Drive campaign
    if (k.id === 'MOT-3000') r *= 1.15; // clearance price
    if (k.id === 'P-BS' && LOWP.has(s.id)) r *= 0.42; // SEs who stopped pitching Partnr spares
    return { r, b };
  }
  // solve N so that N·(1 − Π(1 − b_k/N)) = U (unique customers of an SE given per-SKU buyers)
  function solveN(arr, U) { const tot = arr.reduce((a, x) => a + x, 0); if (U <= 0 || tot <= 0) return 0; if (tot <= U * 1.0001) return 1e9;
    const g = (N) => N * (1 - arr.reduce((p, b) => p * Math.max(0, 1 - b / N), 1));
    let lo = Math.max(U, Math.max(...arr)), hi = U * 400; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (g(mid) < U) lo = mid; else hi = mid; } return (lo + hi) / 2; }
  const union = (N, arr) => (N >= 1e9 ? arr.reduce((a, x) => a + x, 0) : N <= 0 ? 0 : N * (1 - arr.reduce((p, b) => p * Math.max(0, 1 - b / N), 1)));

  const CACHE = {};
  function model(mode) {
    if (CACHE[mode]) return CACHE[mode];
    const m = MK[mode]; const ks = SKUS(); const out = {};
    D.ses.forEach((s) => {
      const T = { g0: pv0(m, s, 'gmv'), g1: s.p[m.cur].gmv, b0: pv0(m, s, 'buyers'), b1: s.p[m.cur].buyers, o0: pv0(m, s, 'orders'), o1: s.p[m.cur].orders };
      const w0 = {}, w1 = {}, fr = {}; let s0 = 0, s1 = 0;
      ks.forEach((k) => { const f = fac(s, k, mode); fr[k.id] = f; w0[k.id] = BASE[k.id] * AFF(s.store, k) * NOI(s, k); w1[k.id] = w0[k.id] * f.r * f.b; s0 += w0[k.id]; s1 += w1[k.id]; });
      const K = {}; let bs0 = 0, bs1 = 0;
      ks.forEach((k) => { const g0 = (T.g0 * w0[k.id]) / s0, g1 = (T.g1 * w1[k.id]) / s1; const u0 = g0 / (k.price * UNITS(k)); K[k.id] = { g0, g1, u0, u1: u0 * fr[k.id].r }; bs0 += u0; bs1 += u0 * fr[k.id].r; });
      ks.forEach((k) => { const x = K[k.id]; x.b0 = bs0 ? (x.u0 / bs0) * m.L * T.b0 : 0; x.b1 = bs1 ? (x.u1 / bs1) * m.L * T.b1 : 0;
        x.o0 = T.b0 ? x.b0 * (T.o0 / T.b0) : 0; x.o1 = T.b1 ? x.b1 * (T.o1 / T.b1) : 0; });
      // 20 Nov audit: Partnr ₹ per SE = the shared Partnr GMV (same number as the Command Centre); the rest of retail is multibrand
      const fit = (f, tot, pt) => { const sp = ks.filter((k) => k.partnr).reduce((a, k) => a + K[k.id][f], 0), so = ks.filter((k) => !k.partnr).reduce((a, k) => a + K[k.id][f], 0); const pp = Math.max(0, Math.min(tot, pt));
        ks.forEach((k) => { const x = K[k.id]; x[f] = k.partnr ? (sp ? x[f] * pp / sp : 0) : (so ? x[f] * (tot - pp) / so : 0); }); };
      fit('g1', T.g1, s.p[m.cur].partnr || 0); fit('g0', T.g0, pv0(m, s, 'partnr'));
      const arr = (f) => ks.map((k) => K[k.id][f]);
      // last month's Partnr (same weights) → Partnr target = last month + 12% (client rule: last month + 10–15%)
      const pShare = ks.filter((k) => k.partnr).reduce((a, k) => a + w0[k.id], 0) / s0;
      out[s.id] = { K, T, N0: solveN(arr('b0'), T.b0), N1: solveN(arr('b1'), T.b1), O0: solveN(arr('o0'), T.o0), O1: solveN(arr('o1'), T.o1), ptgt: (s.target && s.target.partnr) || Math.round((s.p.lm.gmv * pShare * 1.12) / 1000) * 1000 }; // the SE's set Partnr target (same as the Command Centre)
    });
    return (CACHE[mode] = out);
  }
  // aggregate a set of SKUs over a set of SEs in the current compare mode
  function agg(ses, pred, mode) {
    const MD = model(mode || S.mode); const ks = SKUS().filter(pred || (() => true)); const a = { g0: 0, g1: 0, c0: 0, c1: 0, o0: 0, o1: 0, p0: 0, p1: 0, n: ses.length, ks };
    ses.forEach((s) => { const x = MD[s.id]; if (!x) return; let g0 = 0, g1 = 0; const b0 = [], b1 = [], o0 = [], o1 = [];
      ks.forEach((k) => { const y = x.K[k.id]; g0 += y.g0; g1 += y.g1; b0.push(y.b0); b1.push(y.b1); o0.push(y.o0); o1.push(y.o1); });
      const c0 = union(x.N0, b0), c1 = union(x.N1, b1);
      a.g0 += g0; a.g1 += g1; a.c0 += c0; a.c1 += c1; a.o0 += union(x.O0, o0); a.o1 += union(x.O1, o1); if (c0 >= 0.5) a.p0++; if (c1 >= 0.5) a.p1++; });
    return a;
  }
  const isP = (k) => k.partnr;
  const scopeSes = () => P.geoSes();
  const working = (s) => s.att.status !== 'leave' && s.att.status !== 'off';


  /* ---------- targets & pace ---------- */
  function targets(ses) {
    const m = M(); const MD = model(S.mode); const el = D.elapsedDays / D.monthDays;
    const bf = P.tgtBuf ? P.tgtBuf() : 1; /* 25 Nov user: the same targets as Overview and Targets */ const mon = { gmv: P.sum(ses, (s) => s.target.gmv) / bf, partnr: P.sum(ses, (s) => MD[s.id].ptgt) / bf, cust: P.sum(ses, (s) => (P.buyT ? P.buyT(s) : Math.round(s.p.lm.buyers * 1.1))), newc: P.sum(ses, (s) => s.target.newc) / bf };
    const k = m.k ? m.k() : m.daily ? D.dayProgress / D.monthDays : el; // expected share of the monthly target in this window
    const sc = (f) => Object.fromEntries(Object.entries(mon).map(([x, v]) => [x, v * f]));
    const ex = sc(k); if (!m.k && !m.daily && P.uExp && k === el) ex.cust = mon.cust * P.uExp(ses); // 7 Dec audit: unique customers pace on last month's curve
    return { mon, exp: ex, day: sc(1 / D.monthDays), week: sc(6 / D.monthDays) };
  }

  /* ================= AI: What Changed and Why ================= */
  function causes(ses) {
    const MD = model(S.mode); const m = M(); const out = [];
    SKUS().forEach((k) => {
      let g0 = 0, g1 = 0, b0 = 0, b1 = 0; const bySe = [];
      ses.forEach((s) => { const y = MD[s.id].K[k.id]; g0 += y.g0; g1 += y.g1; b0 += y.b0; b1 += y.b1; bySe.push({ s, d: y.g1 - y.g0, db: y.b1 - y.b0 }); });
      const d = g1 - g0; if (d > -m.noise || g0 <= 0 || d / g0 > -0.06) return;
      const bk0 = b0 ? g0 / b0 : 0, bk1 = b1 ? g1 / b1 : 0; const reachPart = (b1 - b0) * bk0, basketPart = (bk1 - bk0) * b1;
      const byCity = Object.entries(P.groupBy(bySe, (x) => x.s.city)).map(([c, xs]) => ({ c, d: P.sum(xs, 'd') })).sort((a, b) => a.d - b.d);
      const oos = OOS[k.id] ? OOS[k.id].stores.filter((st) => ses.some((s) => s.store === st)) : [];
      const oosD = P.sum(bySe.filter((x) => oos.includes(x.s.store)), 'd');
      const losers = bySe.filter((x) => x.db <= -0.5).sort((a, b) => a.d - b.d);
      const top10 = losers.slice(0, 10); const top10Sh = P.sum(top10, 'd') / d;
      let type, lvl = '';
      if (oos.length && oosD / d >= 0.5) type = 'stock';
      else if (OFFER_END[k.id]) type = 'offer';
      else if (Math.abs(reachPart) >= Math.abs(basketPart)) {
        type = 'reach';
        if (byCity.length > 1 && byCity[0].d / d >= 0.6) lvl = 'city';
        else if (losers.length <= 12 && top10Sh >= 0.6) lvl = 'se';
        else return; // spread evenly across the team: not a nudge case (show nothing rather than a weak item)
      } else type = 'basket';
      out.push({ k, d, g0, g1, b0, b1, bk0, bk1, type, lvl, city: byCity[0], oos, oosSh: d ? oosD / d : 0, ses: (lvl === 'city' ? losers.filter((x) => x.s.city === byCity[0].c) : top10).slice(0, 10).map((x) => x.s) });
    });
    // one item per lever (reach → nudge · basket → push SKUs · supply → store ops / pricing), biggest ₹ first, max 3;
    // within supply a stock-out wins over an ended offer because it has an action
    const lever = (x) => (x.type === 'stock' || x.type === 'offer' ? 'supply' : x.type); const seen = new Set();
    const hasStock = out.some((x) => x.type === 'stock');
    return out.filter((x) => !(hasStock && x.type === 'offer')).sort((a, b) => a.d - b.d)
      .filter((x) => { const l = lever(x); if (seen.has(l)) return false; seen.add(l); return true; }).slice(0, 3);
  }

  /* ---------- formatting (short labels; details live in tooltips) ---------- */
  const K = (v) => P.inr(v);
  const pcs = (c) => `${c > 0 ? '▲' : '▼'} ${(Math.abs(c) * 100).toFixed(0)}%`;
  const dChip = (a, b, t) => { const c = P.chg(a, b); if (c == null || !isFinite(c) || Math.abs(c) < 0.005) return ''; return `<span class="c5-chip ${c > 0 ? 'up' : 'dn'}" title="${esc(t || M().vs)}">${pcs(c)}</span>`; };
  // quiet change under a table value; noise rule: no % under ₹5,000 (₹1,500 a day) or 20 counts
  const dq = (a, b, money) => { const small = money ? b < M().noise : b < 20; if (small) return b <= 0 && a > 0 ? '<span class="pb2-d nw">new</span>' : '<span class="pb2-d"></span>'; const c = P.chg(a, b); if (c == null || Math.abs(c) < 0.005) return '<span class="pb2-d">0%</span>'; return `<span class="pb2-d ${c > 0 ? 'up' : 'dn'}" title="Change ${esc(M().vs || 'vs the previous period')}">${c > 0 ? '▲' : '▼'} ${Math.round(Math.abs(c) * 100)}%</span>`; };
  const dRs = (d) => `<span class="c5-chip ${d < 0 ? 'dn' : 'up'}" title="${esc(M().vs)}">${d < 0 ? '▼' : '▲'} ${K(Math.abs(d))}</span>`;
  const xy = (a, b) => `${a}<small> / ${b}</small>`;
  const pace = (r) => (r >= 1 ? ['On Pace', 'pos'] : r >= 0.9 ? ['Slightly Behind', 'warn'] : ['Behind', 'crit']);
  const pill = (t, tone) => `<span class="pb2-pill ${tone || ''}"><i></i>${esc(t)}</span>`;
  const toneT = (r) => (r >= 1 ? 'pb2-g' : r >= 0.9 ? 'pb2-a' : 'pb2-r');
  const pChip = '<span class="pb2-pt">Partnr</span>';
  const hd = (t, right) => `<div class="c5-h pb2-h"><h3>${t}</h3>${right ? `<div class="pb2-hr">${right}</div>` : ''}</div>`;
  const ibtn = (act, icn, label, args) => `<button type="button" class="pb2-ib" data-act="${act}" ${P.attr(args)} aria-label="${esc(label)}" title="${esc(label)}">${ic(icn, 15)}</button>`;
  /* 3 Dec user: every SKU shows a product picture (its own, else the one for its category) */
  const CATIMG = { lubricants: 'oil10w30.webp', 'chain kits': 'chain-kit.webp', battery: 'battery.svg', 'brake parts': 'discPads.webp', filter: 'oilFilter.webp', 'spark plug': 'spark-plug.svg', cables: 'cable.svg', mirror: 'mirror.svg' };
  const imgOf = (k) => k.img || (k.partnr && /lubric|oil/i.test(catOf(k)) ? 'partnr-oil.webp' : CATIMG[String(catOf(k) || '').toLowerCase()]) || 'engine-part.svg';
  const thumb = (k) => `<span class="pb2-th"><img src="assets/${esc(imgOf(k))}" alt="" loading="lazy"></span>`;
  const first = (s) => s.name.split(' ')[0];
  const kNow = () => (M().k ? M().k() : M().daily ? D.dayProgress / D.monthDays : D.elapsedDays / D.monthDays);
  const tgW = (T) => (M().tg === 'day' ? T.day : M().tg === 'week' ? T.week : M().tg === 'range' ? T.exp : T.mon);
  const sbar = (v, exp, title) => (P.ccx && P.ccx.simpleBar ? P.ccx.simpleBar({ v, exp, short: true, title }) : '');
  const SHORT = { eom: 'Multibrand Oil', spm: 'Multibrand Spares', peo: 'Partnr Oil', psp: 'Partnr Spares' };
  const COL = { peo: '#163a7f', psp: '#3d63b8', eom: '#9db7ec', spm: '#d6e1f7' };

  /* ================= AI line: the single biggest change, one action ================= */
  function headline(c) {
    const lead = `<b>${esc(c.k.name)}</b> ▼ <b>${K(-c.d)}</b> ${esc(M().vs)}`;
    if (c.type === 'reach') return c.lvl === 'city' ? `${lead}: fewer buyers in <b>${esc((D.cityById[c.city.c] || {}).name || '')}</b>.` : `${lead}: <b>${c.ses.length} SEs</b> lost buyers.`;
    if (c.type === 'basket') return `${lead}: same buyers, smaller orders.`;
    if (c.type === 'stock') return `${lead}: out of stock at <b>${c.oos.length} ${c.oos.length === 1 ? 'store' : 'stores'}</b>.`;
    return `${lead}: offer ended.`;
  }
  const whyTip = (c) => (c.type === 'reach' ? `${P.num(Math.round(c.b0 - c.b1))} fewer buyers; order size held` : c.type === 'basket' ? `Buyers held (${P.num(Math.round(c.b1))} vs ${P.num(Math.round(c.b0))}); ₹ per buyer down ${P.pct(1 - c.bk1 / c.bk0)}` : c.type === 'stock' ? `Out of stock at ${c.oos.map((x) => P.storeName(x)).join(', ')} since ${OOS[c.k.id].since} · ${P.pct(c.oosSh)} of the drop is at those stores` : `${OFFER_END[c.k.id]} · prices are set centrally`);
  const nudgeTxt = (c) => `${M().daily ? 'Today' : 'This month'} fewer of your customers are buying ${c.k.name}. Please pitch it on your visits today; it is ${offerOf(c.k) ? 'on the ' + offerOf(c.k).l : 'in stock'}.`;
  function actBtn(c, cls) {
    const b = (attrs, icn, l) => `<button type="button" class="btn xs ${cls || ''}" ${attrs}>${ic(icn, 13)}${l}</button>`;
    if (c.type === 'reach') return b(`data-act="nudge" data-ses="${c.ses.map((s) => s.id).join(',')}" data-text="${esc(nudgeTxt(c))}"`, 'send', 'Nudge SEs');
    if (c.type === 'basket') return b(`data-act="pb2Push" data-id="${c.k.id}"`, 'megaphone', 'Push SKUs');
    if (c.type === 'stock') return b(`data-act="modal" data-n="pb2Ops" data-id="${c.k.id}"`, 'flag', 'Flag to store ops');
    return `<a class="btn xs ${cls || ''}" href="#/products2/${c.k.id}">View SKU</a>`;
  }
  function aiLine(ses) {
    const cs = causes(ses);
    if (!cs.length) return `<div class="ds-ai ai-sum pb2-ai" role="note">${P.ic('sparkle')}<span>No product fell more than <b>${K(M().noise)}</b> ${esc(M().vs)}.</span></div>`;
    const c = cs[0]; const more = cs.length - 1;
    return `<div class="ds-ai ai-sum pb2-ai" role="note" title="${esc(whyTip(c))}">${P.ic('sparkle')}<span>${headline(c)}</span>${more ? `<button type="button" class="pb2-more" data-act="modal" data-n="pb2Why">+${more} more</button>` : ''}${actBtn(c)}</div>`;
  }

  /* ================= KPI row (§6.6): value / target · tick strip · one coloured line ================= */
  function kpis(ses) {
    const m = M(); const T = targets(ses); const pa = agg(ses, isP); const all = agg(ses);
    const ret = { c: P.tot(ses, 'gmv', m.cur), p: tot0(ses, 'gmv') };
    const cust = { c: P.tot(ses, 'buyers', m.cur), p: tot0(ses, 'buyers') };
    const nw = { c: P.tot(ses, 'newc', m.cur), p: tot0(ses, 'newc') };
    const mon = tgW(T);
    const card = (o) => { const r = o.exp ? o.v / o.exp : 1; const ch = P.chg(o.v, o.p);
      const t = `${o.fmt(o.v)} of ${o.fmt(o.tgt)} ${m.tg || 'month'} target · expected by now ${o.fmt(o.exp)}${ch != null && isFinite(ch) ? ` · ${pcs(ch)} ${m.vs}` : ''}${o.t ? ' · ' + o.t : ''}`;
      return P.kpiCard({ l: o.l, icon: o.icon, href: o.href, t, v: `${o.fmt(o.v)}<span class="c5-pkc">/ ${o.fmt(o.tgt)}</span>`,
        bar: P.tickStrip ? P.tickStrip({ v: o.tgt ? o.v / o.tgt : 0, exp: o.tgt ? o.exp / o.tgt : null, short: true, n: 36, title: t }) : '',
        foot: [`<b class="num ${r < 0.95 ? 'neg' : ''}">${P.pct(o.tgt ? o.v / o.tgt : 0)}</b> of target`] }); };
    const fK = (v) => K(v), fN = (v) => P.num(Math.round(v)); void ret; void cust; void nw; void card; void fK; void fN; void mon;
    // 25 Nov user: KPIs strictly about products · Partnr share (vs target), SKUs selling, out of stock, customers buying Partnr
    const sh = pa.g1 / Math.max(1, all.g1), sh0 = pa.g0 / Math.max(1, all.g0); const tsh = T.mon.gmv ? T.mon.partnr / T.mon.gmv : null; const rS = tsh ? sh / tsh : 1;
    const sk = SKUS().map((k) => ({ k, a: agg(ses, (q) => q.id === k.id) })); const MINP = 0.02; const sell = sk.filter((x) => all.c1 && x.a.c1 / all.c1 >= MINP); const pk = sk.filter((x) => isP(x.k)); const pSell = pk.filter((x) => all.c1 && x.a.c1 / all.c1 >= MINP); // selling = bought by at least 2% of customers
    const sell0 = sk.filter((x) => all.c0 && x.a.c0 / all.c0 >= MINP).length;
    const stores = P.uniq(ses.map((s) => s.store)); const oos = SKUS().filter((k) => OOS[k.id] && OOS[k.id].stores.some((st) => stores.includes(st))).map((k) => { const st = OOS[k.id].stores.filter((x) => stores.includes(x)); const b = agg(ses.filter((s) => st.includes(s.store)), (q) => q.id === k.id); const cs = causes(ses).find((c) => c.type === 'stock' && c.k.id === k.id); return { k, st, lost: cs ? Math.max(0, -cs.d) : Math.max(0, b.g0 - b.g1) }; });
    const lost = P.sum(oos, 'lost'); const oosSt = P.uniq(oos.flatMap((x) => x.st));
    const cP = Math.round(pa.c1), cP0 = Math.round(pa.c0), cA = Math.max(1, Math.round(all.c1));
    const arrow = (c) => P.dl(c);
    const kc = (o) => P.kpiCard(Object.assign({ bar: '' }, o));
    return `<div class="c5-row pb2-kpis">
      ${kc({ l: 'Partnr share of sales', icon: 'star', href: '#/products2?tab=all', t: `${P.pct(sh, 1)} of retail GMV is Partnr · target ${tsh != null ? P.pct(tsh, 1) : '—'} · ${P.pct(sh0, 1)} ${m.vs}`, v: `${P.pct(sh, 1)}<span class="c5-pkc">/ ${tsh != null ? P.pct(tsh, 1) : '—'}</span>`,
        bar: P.tickStrip && tsh ? P.tickStrip({ v: Math.min(1, sh / tsh), short: true, n: 36 }) : '', foot: [`<span class="ov-kw ${rS < 0.97 ? 'neg' : ''}" title="${P.pct(rS)} of target">${rS < 0.97 ? 'Behind pace' : 'On pace'}</span> ${arrow(sh0 ? sh / sh0 - 1 : null)}`] })}
      ${kc({ l: 'SKUs selling', icon: 'box', href: '#/products2?tab=all', t: `${sell.length} of ${sk.length} SKUs were bought by at least 2% of your customers · ${sell0} ${m.vs}`, v: `${P.num(sell.length)}<span class="c5-pkc">/ ${P.num(sk.length)}</span>`,
        bar: P.tickStrip ? P.tickStrip({ v: sell.length / Math.max(1, sk.length), short: true, n: 36 }) : '', foot: [`<span class="ds-vs">${P.esc(P.per().cmpL || 'vs previous period')}</span> ${arrow(sell0 ? sell.length / sell0 - 1 : null) || '<span class="muted">No change</span>'}`] })}
      ${kc({ l: 'Out of stock', icon: 'flag', href: oos.length === 1 ? '#/products2/' + oos[0].k.id : '#/products2?tab=all', t: oos.length ? oos.map((x) => `${x.k.name}: ${x.st.map((y) => P.storeName(y)).join(', ')} since ${OOS[x.k.id].since}`).join(' · ') : 'Every SKU in stock at the dark stores in view', v: `${P.num(oos.length)}<span class="c5-pkc">${oos.length === 1 ? 'SKU' : 'SKUs'}</span>`,
        foot: [oos.length ? `Lost · <b class="num neg">${K(lost)}</b>` : 'All in stock'] })}
      ${kc({ l: 'Customers buying Partnr', icon: 'users', href: '#/mechanics?tab=all', t: `${P.num(cP)} of ${P.num(cA)} customers bought a Partnr product · ${P.num(cP0)} ${m.vs}`, v: `${P.num(cP)}`,
        foot: [`<span class="ds-vs">${P.esc(P.per().cmpL || 'vs previous period')}</span> ${arrow(cP0 ? cP / cP0 - 1 : null) || '<span class="muted">No change</span>'}`] })}
    </div>`;
  }

  /* ================= Partnr Share: donut of retail GMV by supercategory ================= */
  function shareCard(ses) {
    const rows = SUP.map((g) => ({ g, a: agg(ses, (k) => supOf(k) === g.id) }));
    const tot = P.sum(rows, (x) => x.a.g1) || 1, tot0 = P.sum(rows, (x) => x.a.g0) || 1;
    const p1 = P.sum(rows.filter((x) => x.g.p), (x) => x.a.g1), p0 = P.sum(rows.filter((x) => x.g.p), (x) => x.a.g0);
    const sh = p1 / tot, sh0 = p0 / tot0, dpp = (sh - sh0) * 100;
    // 20 Nov user ("donut is outdated"): headline number + change + target, one segmented bar of the retail mix with the target marker, then one row per super category
    const order = ['peo', 'psp', 'eom', 'spm'].map((id) => rows.find((x) => x.g.id === id));
    const T = targets(ses); const tsh = T.mon.gmv ? T.mon.partnr / T.mon.gmv : null; const gap = tsh != null ? sh - tsh : null;
    // 20 Nov user ("Partnr has other categories that are being missed"): one row per category Partnr sells in, coloured like Category Mix
    const CC = catCols(ses); const pc = P.uniq(SKUS().filter(isP).map(catOf)).map((c) => { const pa = agg(ses, (k) => isP(k) && catOf(k) === c); const ca = agg(ses, (k) => catOf(k) === c); return { c, pa, ca, sh: ca.g1 ? pa.g1 / ca.g1 : 0, sh0: ca.g0 ? pa.g0 / ca.g0 : 0 }; }).sort((a, b) => b.pa.g1 - a.pa.g1);
    const T0 = targets(ses); const tshx = T0.mon.gmv ? T0.mon.partnr / T0.mon.gmv : null; const scale = Math.max(0.05, Math.ceil(Math.max(tshx || 0, sh) * 1.2 * 100 / 5) * 5 / 100); // e.g. target 18% → bar runs 0 to 25%
    const segs = pc.map((x) => `<i style="width:${Math.max(0.2, (x.pa.g1 / tot / scale) * 100).toFixed(2)}%;background:${P.fill(CC.col(x.c))}" title="Partnr ${esc(x.c)}: ${esc(K(x.pa.g1))} · ${P.pct(x.pa.g1 / tot, 1)} of retail GMV"></i>`).join('');
    const head = `<div class="pb3-shh"><div class="pb3-shv"><b class="num">${P.pct(sh, 1)}</b><span>of retail GMV is Partnr</span></div><div class="pb3-shm">${Math.abs(dpp) >= 0.05 ? P.dl(dpp / 100, 'Share ' + M().vs) : ''}${tsh != null ? `<span class="pb3-sht">Target ${P.pct(tsh, 1)}</span>` : ''}</div></div>`;
    const bar = `<div class="pb3-shb pb3-shb2" role="img" aria-label="Partnr share ${P.pct(sh, 1)} against a target of ${tsh != null ? P.pct(tsh, 1) : 'none'}"><div class="pb3-shs">${segs}</div>${tsh != null ? `<span class="pb3-shk" style="left:${(Math.min(1, tsh / scale) * 100).toFixed(1)}%" title="Partnr target share ${P.pct(tsh, 1)}"><em>Target ${P.pct(tsh, 0)}</em></span>` : ''}<div class="pb3-sha"><span>0%</span><span>${P.pct(scale, 0)} of retail GMV</span></div></div>`;
    const lh = `<div class="pb3-shr h"><span></span><span>Category</span><span>Partnr Share of Category</span><span>Partnr GMV</span><span>Change</span></div>`;
    const leg = lh + pc.map((x) => { const d = (x.sh - x.sh0) * 100; return `<a class="pb3-shr" href="${itemHref('cat', x.c)}" title="${esc(`Partnr ${x.c}: ${K(x.pa.g1)} of ${K(x.ca.g1)} · ${Math.abs(d).toFixed(1)} pts ${d >= 0 ? 'up' : 'down'} ${M().vs}`)}"><i style="background:${CC.col(x.c)}"></i><span class="n">${esc(x.c)}</span><span class="p"><span class="pb3-shm2"><em style="width:${Math.min(100, x.sh * 100).toFixed(1)}%;background:${P.fill(CC.col(x.c))}"></em></span><span class="num">${P.pct(x.sh, 0)}</span></span><b class="num">${K(x.pa.g1)}</b><span class="c">${dChip(x.pa.g1, x.pa.g0)}</span></a>`; }).join('');
    return `<section class="cc5 pb2-card pb3-sh">${hd('Partnr Share')}${head}${bar}<div class="pb3-shl">${leg}</div></section>`;
  }

  /* ================= Category Pulse: capsule chart with axes (§6.10 / §6.51) ================= */
  const niceMax = (v) => { const p = Math.pow(10, Math.floor(Math.log10(Math.max(1, v)))); const n = v / p; return ([1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10].find((x) => n <= x) || 10) * p; }; // finer steps so bars use the chart height (quarter ticks stay round)
  function capChart(items, o) { /* 4 Dec user: the shared bar component (C1); Partnr bars navy, others light blue */ return P.vbars({ fmt: o.fmt, label: o.label, x: o.x, items: items.map((x) => Object.assign({}, x, { on: x.on || /163a7f/i.test(String(x.c || '')), c: null, act: x.attr })) }); }
  function pulseCard(ses) {
    const items = SUP.map((g) => { const a = agg(ses, (k) => supOf(k) === g.id);
      return { l: SHORT[g.id], tl: g.l, v: a.g1, chg: a.g0 >= M().noise ? P.chg(a.g1, a.g0) : null, c: g.p ? '#163a7f' : '#9db7ec', on: S.cat === g.id,
        attr: `role="button" data-act="go" data-href="${itemHref('sup', g.id)}" aria-label="${esc('Open ' + g.l)}"`,
        tt: [['Retail GMV', K(a.g1)], [M().vs.replace('vs ', ''), K(a.g0)], ['Customers', P.num(Math.round(a.c1))], ['Orders', P.num(Math.round(a.o1))]] }; });
    const ids = SKUS().filter((k) => offerOf(k)).map((k) => k.id).slice(0, 15);
    const camp = `<a class="btn sm" href="#/campaigns/new${P.qs({ obj: 'add_line', skus: ids.join(','), from: 'Products & Brands' })}" title="Goes to SEP / VP for approval">${ic('plus', 14)}Request Local Campaign</a>`;
    return `<section class="cc5 pb2-card">${hd('Category Pulse', camp)}${capChart(items, { fmt: (v) => K(v), label: 'Retail GMV by supercategory' })}</section>`;
  }

  /* ================= Partnr by Dark Store: ranked bar list, behind first ================= */
  function geoRow(id, name, sub, ses) {
    const T = targets(ses); const pa = agg(ses, isP);
    return { id, name, sub, ses, cur: pa.g1, exp: T.exp.partnr, tgt: tgW(T).partnr, r: T.exp.partnr ? pa.g1 / T.exp.partnr : 1 };
  }
  const barRow = (o) => `<div class="pb2-br ${o.cls || ''}" ${o.attr || ''} title="${esc(o.tip || '')}">${o.lead || ''}<span class="pb2-brn"><b>${esc(o.name)}</b>${o.sub ? `<span>${esc(o.sub)}</span>` : ''}</span><span class="pb2-brb">${o.bar}</span><span class="pb2-brv num">${o.val}</span><span class="pb2-brp">${o.pill}</span>${o.acts != null ? `<span class="pb2-acts" data-stop="1">${o.acts}</span>` : ''}</div>`;
  function storesCard(ses) {
    const focus = ''; const fAi = (nm) => `<div class="ds-ai pb2-fai" role="note">${ic('sparkle', 14)}<span><b>${esc(nm)}</b> is selling the least Partnr, so a focus day would help.</span><button type="button" class="btn xs" data-act="modal" data-n="pb2Focus">Set focus day</button></div>`; /* 3 Dec user: no Set focus day button in the header; it is an AI insight with the action inside */
    if (S.ds) {
      const xs = ses.filter((s) => s.store === S.ds); const MD = model(S.mode); const k = kNow();
      const rows = xs.map((s) => { const pa = agg([s], isP); const tgt = MD[s.id].ptgt * (M().tg === 'day' ? 1 / D.monthDays : M().tg === 'week' ? 6 / D.monthDays : 1); const exp = MD[s.id].ptgt * k; return { s, cur: pa.g1, tgt, exp, r: exp ? pa.g1 / exp : 1 }; }).sort((a, b) => a.r - b.r);
      const crumb = `<nav class="pb2-cr" aria-label="Drill path"><button type="button" data-act="pb2GeoTop">All Dark Stores</button><i>›</i><span>${esc(P.storeName(S.ds))}</span></nav>`;
      const body = rows.map((r) => { const p = pace(r.r); return barRow({ attr: `role="button" tabindex="0" data-act="drawer" data-n="pb2SeCust" data-se="${r.s.id}"`, tip: `${K(r.cur)} of ${K(r.tgt)} Partnr target · ${P.pct(r.r)} of pace`, lead: P.av(r.s.name, r.s.photo, 'sm'), name: r.s.name, sub: r.s.cohort + ' cohort' + (working(r.s) ? '' : ' · ' + P.ATT[r.s.att.status][0]),
        bar: sbar(r.tgt ? r.cur / r.tgt : 0, r.tgt ? r.exp / r.tgt : null, r.s.name), val: xy(K(r.cur), K(r.tgt)), pill: pill(p[0], p[1]),
        acts: ibtn('call', 'phone', 'Call ' + r.s.name, { se: r.s.id }) + ibtn('nudge', 'send', 'Nudge ' + r.s.name, { ses: r.s.id, text: `Please pitch Partnr oil and spares on every visit today.` }) }); }).join('');
      return `<section class="cc5 pb2-card">${hd('Partnr by SE', '')}${crumb}<div class="pb2-bl">${body}</div></section>`;
    }
    const rows = D.stores.map((st) => { const xs = ses.filter((s) => s.store === st.id); return xs.length ? geoRow(st.id, st.short, (D.cityById[st.city] || {}).name, xs) : null; }).filter(Boolean).sort((a, b) => a.r - b.r);
    const shown = S.allSt ? rows : rows.slice(0, 5); // 20 Nov: 5 rows so it ends level with Partnr Share
    const body = shown.map((r) => { const p = pace(r.r); return barRow({ attr: `role="button" tabindex="0" data-act="pb2Ds" data-id="${r.id}"`, tip: `${K(r.cur)} of ${K(r.tgt)} Partnr target · ${P.pct(r.r)} of pace · ${r.ses.length} SEs`, name: r.name, sub: r.sub,
      bar: sbar(r.tgt ? r.cur / r.tgt : 0, r.tgt ? r.exp / r.tgt : null, r.name), val: xy(K(r.cur), K(r.tgt)), pill: pill(p[0], p[1]) }); }).join('');
    const more = rows.length > 5 ? `<button type="button" class="pb2-va" data-act="pb2AllSt">${S.allSt ? 'Show Less' : `View All ${rows.length}`}</button>` : '';
    return `<section class="cc5 pb2-card">${hd('Partnr by dark store', more.replace('class="pb2-va"', 'class="pb3-lnk pb3-hva"'))}${rows[0] && rows[0].r < 1 ? fAi(rows[0].name) : ''}<div class="pb2-bl">${body}</div></section>`;
  }

  /* ================= Biggest Drops / Gains ================= */
  function moves(ses) { const MD = model(S.mode); return SKUS().map((k) => { let g0 = 0, g1 = 0; ses.forEach((s) => { const y = MD[s.id].K[k.id]; g0 += y.g0; g1 += y.g1; }); return { k, g0, g1, d: g1 - g0 }; }); }
  const skuLi = (x, act) => `<div class="c5-li pb2-li">${thumb(x.k)}<a class="c5-li-m" href="#/products2/${x.k.id}"><b>${esc(x.k.name)}</b><span>${esc(x.k.brand)}</span></a><span class="c5-li-r">${dRs(x.d)}</span>${act != null ? `<span class="pb2-acts">${act}</span>` : ''}</div>`;
  function movesRow(ses) {
    const all = moves(ses); const nz = M().noise;
    const drops = all.filter((x) => x.d <= -nz).sort((a, b) => a.d - b.d).slice(0, 5);
    const gains = all.filter((x) => x.d >= nz).sort((a, b) => b.d - a.d).slice(0, 5);
    const none = (t) => `<p class="pb2-none">${t}</p>`;
    const push = drops.length ? `<button type="button" class="btn sm" data-act="pb2Push" data-ids="${drops.map((x) => x.k.id).join(',')}">${ic('megaphone', 14)}Push SKUs</button>` : '';
    const dL = drops.map((x) => skuLi(x, offerOf(x.k) ? ibtn('pb2Push', 'megaphone', 'Push ' + x.k.name, { id: x.k.id }) : `<span class="pb2-ib off" title="Not on a live offer">${ic('megaphone', 15)}</span>`)).join('') || none('No drop above ' + K(nz));
    const gL = gains.map((x) => skuLi(x)).join('') || none('No gain above ' + K(nz));
    return `<div class="pb2-two"><section class="cc5 pb2-card">${hd('Biggest Drops', push)}<div class="pb2-list">${dL}</div></section><section class="cc5 pb2-card">${hd('Biggest Gains')}<div class="pb2-list">${gL}</div></section></div>`;
  }

  /* ================= All Products table ================= */
  function tableCard(ses) {
    // 20 Nov (from Category Brand Pulse): search · SKU codes · Products / Sub-categories / Brands · Rank by incl. orders and POCs · ₹ drop and gain chips · Total row · KAM kept out
    const n = ses.length; const tv = ['sub', 'brand'].includes(S.tv) ? S.tv : 'prod'; const inCat = (k) => S.cat === 'all' || supOf(k) === S.cat;
    const ks = SKUS().filter(inCat); const tot = agg(ses, inCat);
    const keyOf = { prod: (k) => k.id, sub: (k) => k.sub, brand: (k) => k.brand }[tv];
    const groups = tv === 'prod' ? ks.map((k) => ({ id: k.id, k, name: k.name, pred: (q) => q.id === k.id })) : P.uniq(ks.map(keyOf)).map((x) => ({ id: x, name: x, pred: (k) => keyOf(k) === x && inCat(k) }));
    const rows = groups.map((g) => { const a = agg(ses, g.pred); const pa = agg(ses, (k) => g.pred(k) && k.partnr);
      return Object.assign(g, { a, gmv: a.g1, chg: a.g1 - a.g0, cust: a.c1, ord: a.o1, poc: a.p1, psh: a.g1 ? pa.g1 / a.g1 : 0, hasP: pa.ks.length > 0, share: tot.g1 ? a.g1 / tot.g1 : 0 }); }).filter((r) => r.a.g1 + r.a.g0 > 0);
    const rk = S.rk || 'gmv'; const sk = rk === 'drop' || rk === 'gain' ? 'chg' : rk;
    const href = (r) => (tv === 'prod' ? '#/products2/' + r.id : itemHref(tv, r.id));
    const cols = [
      { k: 'name', l: { prod: 'Product', sub: 'Sub-category', brand: 'Brand' }[tv], v: (r) => r.name, r: (r) => (r.k ? `<span class="pb2-pn">${thumb(r.k)}<span class="pb2-pnt"><b class="pb2-nm">${esc(r.name)}</b><span class="pb2-sub"><span class="pb3-code">${esc(skuCode(r.k))}</span> · ${esc(r.k.brand)}${offChip(r.k)}</span></span></span>` : `<b class="pb2-nm">${esc(r.name)}</b>${r.name === 'Partnr' ? pChip : ''}`) },
      { k: 'cust', l: 'Customers', num: 1, r: (r) => `${P.num(Math.round(r.cust))}${dq(r.cust, r.a.c0)}` },
      { k: 'ord', l: 'Orders', num: 1, r: (r) => `${P.num(Math.round(r.ord))}${dq(r.ord, r.a.o0)}` },
      { k: 'gmv', l: 'Retail GMV', num: 1, r: (r) => `${K(r.gmv)}${dq(r.gmv, r.a.g0, 1)}` },
      { k: 'chg', l: '₹ Change', num: 1, hide: 1, r: (r) => dRs(r.chg) },
      { k: 'poc', l: 'SEs selling', num: 1, tip: 'SEs whose onboarded customers bought it (onboarded by)', r: (r) => `${xy(r.a.p1, n)}${dq(r.a.p1, r.a.p0)}` },
      tv !== 'prod' ? { k: 'psh', l: 'Partnr share', num: 1, r: (r) => (r.hasP ? P.pct(r.psh, 1) : '<span class="muted">None</span>') } : { k: 'share', l: 'GMV Share', num: 1, r: (r) => `<span class="pb3-gs"><span>${P.pct(r.share, 1)}</span><i style="width:${Math.max(2, Math.min(60, r.share * 300)).toFixed(0)}px"></i></span>` },
    ];
    const cats = [['all', 'All']].concat(SUP.map((g) => [g.id, g.l]));
    const tid = 'pb2-all-' + tv;
    const srch = `<label class="tsearch pb3-srch">${ic('search', 15)}<span class="sr">Search</span><input id="tq-${tid}" data-in="tq" data-t="${tid}" value="${esc((P.S.t[tid] || {}).q || '')}" placeholder="Search name, brand, SKU code"></label>`;
    const ctl = `${srch}${P.ddF('pb2cat', 'Category', cats, S.cat || 'all', 'pb2CatSet')}${P.ddF('pb2tv', 'View', [['prod', 'Products'], ['sub', 'Sub-categories'], ['brand', 'Brands']], tv, 'pb2Tv')}${P.ddF('pb2rk', 'Rank by', [['gmv', 'Retail GMV'], ['cust', 'Customers'], ['ord', 'Orders'], ['poc', 'SEs selling'], ['drop', 'Biggest Drop'], ['gain', 'Biggest Gain']], rk, 'pb2Rk')}`;
    const foot = () => `<tr class="pb3-ttot"><td><b>Total</b></td><td></td><td class="num">${P.num(Math.round(tot.c1))}${dq(tot.c1, tot.c0)}</td><td class="num">${P.num(Math.round(tot.o1))}${dq(tot.o1, tot.o0)}</td><td class="num">${K(tot.g1)}${dq(tot.g1, tot.g0, 1)}</td>${(P.S.t[tid] || {}).hid && !P.S.t[tid].hid.chg ? `<td class="num">${dRs(tot.g1 - tot.g0)}</td>` : ''}<td class="num">${xy(tot.p1, n)}</td><td class="num">${tv === 'prod' ? '100%' : ''}</td></tr>`;
    const tbl = P.table({ id: tid, rows, cols, noun: { prod: 'products', sub: 'sub-categories', brand: 'brands' }[tv], pageSize: 10, noCols: true, export: false, bar: false, sort: { k: sk, d: rk === 'drop' ? 1 : -1 },
      search: (r) => `${r.name} ${r.k ? r.k.brand + ' ' + r.k.sub + ' ' + skuCode(r.k) : ''}`, foot, rowGo: href });
    return `<section class="cc5 pb2-card" id="pb2-all">${hd('All Products', ctl)}${tbl}${kamLine(ses)}</section>`;
  }


  /* ================= SKU page ================= */
  function skuPage(k, ses) {
    const MD = model(S.mode); const m = M(); const a = agg(ses, (q) => q.id === k.id);
    const off = offerOf(k); const oos = OOS[k.id] ? OOS[k.id].stores : []; const stores = P.uniq(ses.map((s) => s.store)); const oosIn = stores.filter((x) => oos.includes(x));
    const c = causes(ses).find((x) => x.k.id === k.id);
    const bySe = ses.map((s) => { const y = MD[s.id].K[k.id]; return { s, y, d: y.g1 - y.g0, stop: Math.max(0, Math.round(y.b0 - y.b1)) }; });
    const stopTot = P.sum(bySe, 'stop'); const stopSes = bySe.filter((x) => x.stop > 0).sort((p, q) => q.stop - p.stop || p.d - q.d);
    const d = a.g1 - a.g0; const supply = oosIn.length && (!c || c.type === 'stock'); const nudgeIds = stopSes.slice(0, 10).map((x) => x.s.id);
    // AI line: what moved + why, one primary action
    const gain = d > 0 && !supply; const more = Math.max(0, Math.round(a.c1 - a.c0)); const sgw = off ? 'on the ' + off.l : '';
    const why = gain ? `${more ? `<b>${P.num(more)} more customers</b> bought it` : 'same customers, bigger orders'}${sgw ? ` (${esc(sgw)})` : ''}.` : supply ? `out of stock at <b>${oosIn.length} ${oosIn.length === 1 ? 'store' : 'stores'}</b>.` : OFFER_END[k.id] ? 'offer ended.' : c && c.type === 'basket' ? 'same buyers, smaller orders.' : stopTot ? `<b>${P.num(stopTot)} customers</b> stopped buying.` : Math.abs(d) < m.noise ? 'demand is steady.' : a.c1 >= a.c0 ? 'same customers, smaller orders.' : `<b>${P.num(Math.round(a.c0 - a.c1))} fewer customers</b> bought it.`;
    const tip = [oosIn.length ? `Out of stock at ${oosIn.map((x) => P.storeName(x)).join(', ')} since ${OOS[k.id].since}` : '', OFFER_END[k.id] || '', off ? 'On the ' + off.l : 'Not on a live offer', stopSes.length ? `Most lost buyers with ${stopSes.slice(0, 2).map((x) => first(x.s)).join(' and ')}` : ''].filter(Boolean).join(' · ');
    const act = supply ? `<button type="button" class="btn xs" data-act="modal" data-n="pb2Ops" data-id="${k.id}">${ic('flag', 13)}Flag to store ops</button>`
      : off ? `<button type="button" class="btn xs" data-act="pb2Push" data-id="${k.id}">${ic('megaphone', 13)}Push this SKU</button>`
      : nudgeIds.length ? `<button type="button" class="btn xs" data-act="nudge" data-ses="${nudgeIds.join(',')}" data-text="${esc(`Some of your customers stopped buying ${k.name}. Please pitch it on today's visits.`)}">${ic('send', 13)}Nudge SEs</button>` : '';
    const ai = `<div class="ds-ai ai-sum pb2-ai" role="note" title="${esc(tip)}">${P.ic('sparkle')}<span><b>${d < 0 ? '▼' : '▲'} ${K(Math.abs(d))}</b> ${esc(m.vs)}: ${why}</span>${act}</div>`;
    // KPIs
    const mx = Math.max(a.g1, a.g0, 1), mc = Math.max(a.c1, a.c0, 1); const inSt = stores.length - oosIn.length;
    const tk = (v, e, t) => (P.tickStrip ? P.tickStrip({ v, exp: e, short: true, n: 36, title: t }) : '');
    const ch = (x, y) => { const q = P.chg(x, y); return q == null || !isFinite(q) ? 0 : q; };
    const kp = `<div class="c5-row pb2-kpis pb2-k3">
      ${P.kpiCard({ l: 'Retail GMV', icon: 'chart', href: '#/products2/' + k.id, t: `${K(a.g1)} · ${K(a.g0)} ${m.vs.replace('vs ', 'in ')} · marker = last period`, v: `${K(a.g1)}<span class="c5-pkc">/ ${K(a.g0)}</span>`, bar: tk(a.g1 / mx, a.g0 / mx, 'Retail GMV vs last period'), foot: [`<span class="${ch(a.g1, a.g0) >= 0 ? 'pb2-g' : 'pb2-r'}"><b class="num">${pcs(ch(a.g1, a.g0))}</b> ${esc(m.vs)}</span>`] })}
      ${P.kpiCard({ l: 'Buying Customers', icon: 'users', href: '#/products2/' + k.id, t: `${P.num(Math.round(a.c1))} · ${P.num(Math.round(a.c0))} ${m.vs.replace('vs ', 'in ')} · marker = last period`, v: `${P.num(Math.round(a.c1))}<span class="c5-pkc">/ ${P.num(Math.round(a.c0))}</span>`, bar: tk(a.c1 / mc, a.c0 / mc, 'Buyers vs last period'), foot: [`<span class="${stopTot ? 'pb2-r' : 'pb2-g'}"><b class="num">${P.num(stopTot)}</b> stopped buying</span>`] })}
      ${P.kpiCard({ l: 'Stores In Stock', icon: 'box', href: '#/products2/' + k.id, t: oosIn.length ? 'Out of stock at ' + oosIn.map((x) => P.storeName(x)).join(', ') : 'In stock at every dark store in view', v: `${inSt}<span class="c5-pkc">/ ${stores.length}</span>`, bar: tk(stores.length ? inSt / stores.length : 0, null, 'Stores in stock'), foot: [`<span class="${oosIn.length ? 'pb2-r' : 'pb2-g'}">${oosIn.length ? `<b class="num">${oosIn.length}</b> out of stock` : 'All in stock'}</span>`] })}
    </div>`;
    // 8 complete weeks: last month's run-rate with week noise; the current factor applies to the last two weeks
    const base = P.sum(ses, (s) => MD[s.id].K[k.id].g0) / D.elapsedDays * 6; const fk = a.g0 ? a.g1 / a.g0 : 1;
    const wk = ['14 Sep', '21 Sep', '28 Sep', '5 Oct', '12 Oct', '19 Oct', '26 Oct', '2 Nov']; const vals = wk.map((_, i) => Math.round(base * (0.9 + R1('w' + k.id + i) * 0.2) * (i === 7 ? fk : i === 6 ? 1 + (fk - 1) * 0.4 : 1)));
    void wk; void vals; const sd = series(ses, (q) => q.id === k.id); const dd = Array.from({ length: DN }, (_, i) => DN - 1 - i);
    const trend = `<section class="cc5 pb2-card">${hd('Daily Sales')}${capChart(dd.map((x) => ({ l: x === 0 ? 'Today' : dLbl(x), v: sd[x], c: x === 0 ? '#9db7ec' : k.partnr ? '#163a7f' : '#3d63b8', tt: [['Retail GMV', K(sd[x])], ['Day', x === 0 ? 'Today till ' + D.nowL : dLblL(x)]] })), { fmt: (v) => K(v), label: 'Daily retail GMV, last 15 days' })}</section>`;
    const top = ses.map((s) => ({ s, v: MD[s.id].K[k.id].g1 })).filter((x) => x.v > 0).sort((p, q) => q.v - p.v).slice(0, 8); const tv = P.sum(ses, (s) => MD[s.id].K[k.id].g1) || 1;
    const topL = top.map((x) => `<div class="c5-li pb2-li">${P.av(x.s.name, x.s.photo, 'sm')}<span class="c5-li-m"><b>${esc(x.s.name)}</b><span>${esc(stN(x.s.store))}</span></span><span class="c5-li-r pb3-lv"><b class="num">${K(x.v)}</b><small>${P.pct(x.v / tv, 0)} of it</small></span></div>`).join('') || '<p class="pb2-none">No sales yet</p>';
    // stock by dark store
    const stRows = stores.map((id) => { const xs = ses.filter((s) => s.store === id); const b = agg(xs, (q) => q.id === k.id); return { id, name: P.storeName(id), city: (D.cityById[D.storeById[id].city] || {}).name, g: b.g1, g0: b.g0, oos: oos.includes(id) }; }).sort((p, q) => (q.oos - p.oos) || ((p.g - p.g0) - (q.g - q.g0)));
    const smx = Math.max(1, ...stRows.map((r) => Math.max(r.g, r.g0)));
    const stL = (S.allStk ? stRows : stRows.slice(0, 6)).map((r) => barRow({ cls: 'pb2-brc', tip: `${K(r.g)} · ${K(r.g0)} ${m.vs.replace('vs ', 'in ')}`, name: r.name, sub: r.city, bar: sbar(r.g / smx, r.g0 / smx, r.name), val: K(r.g), pill: r.oos ? pill('Out of stock', 'crit') : pill('In Stock', 'pos') })).join('');
    // SEs with lost buyers
    const seL = stopSes.slice(0, 8).map((x) => `<div class="c5-li pb2-li">${P.av(x.s.name, x.s.photo, 'sm')}<button type="button" class="c5-li-m pb2-lb" data-act="drawer" data-n="pb2Stop" data-se="${x.s.id}" data-id="${k.id}"><b>${esc(x.s.name)}</b><span>${esc(P.storeName(x.s.store))}</span></button><span class="c5-li-r pb2-a">${x.stop} lost</span><span class="pb2-acts">${ibtn('call', 'phone', 'Call ' + x.s.name, { se: x.s.id })}${ibtn('nudge', 'send', 'Nudge ' + x.s.name, { ses: x.s.id, text: `Please pitch ${k.name} on today's visits; ${x.stop} of your customers stopped buying it.` })}</span></div>`).join('') || '<p class="pb2-none">No SE lost buyers of this SKU.</p>';
    return `<div class="pb2">${ai}${kp}${trend}<div class="pb2-two"><section class="cc5 pb2-card">${hd('Stock by Dark Store')}<div class="pb2-bl">${stL}</div>${stRows.length > 6 ? `<button type="button" class="pb2-va" data-act="pb2AllStk">${S.allStk ? 'Show Less' : `View All ${stRows.length}`}</button>` : ''}</section><section class="cc5 pb2-card">${hd('SEs With Lost Buyers')}<div class="pb2-list">${seL}</div></section></div><section class="cc5 pb2-card">${hd('Who Sells It Most')}<div class="pb2-list pb3-two">${topL}</div></section></div>`;
  }

  /* =====================================================================================================================
     20 Nov 2026 rework (user: "a comprehensive module: what is selling, what is not, by dark store, city and SE, date-wise,
     movers of the last 2–3 days, and AI that says what is happening and what to do"). Added: daily sales, last-3-day movers,
     Sales by Location (client's Cluster view), Who Sells What (SE mix), product lists, and AI insights with one action each.
     ===================================================================================================================== */
  const DN = 15; // days of history in the daily charts
  const dAgo = (d) => { const x = new Date(D.now); x.setDate(x.getDate() - d); return x; };
  const dLbl = (d) => dAgo(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const dLblL = (d) => dAgo(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const isSun = (d) => dAgo(d).getDay() === 0;
  const dLblS = (d) => (d === DN - 1 || dAgo(d).getDate() === 1 ? dLbl(d) : String(dAgo(d).getDate()));
  // recent moves behind the sample (days ago ≤ n); a city-level move barely shows elsewhere
  const SURGE = { 'MOT-3000': { f: 2.4, n: 3, city: 'GGN', why: 'clearance price' }, 'P-OIL-SN5': { f: 1.3, n: 3, why: 'Partnr Switch Drive campaign' }, 'HP-RCR': { f: 1.22, n: 2 },
    'CAS-ACT': { f: 0.68, n: 6, why: 'festive combo ended' }, 'P-BS': { f: 0.6, n: 3, why: 'fewer SEs pitching it' }, 'ASK-DP': { f: 0.8, n: 4 } };
  const surge = (k, d, s) => { const x = SURGE[k.id]; if (!x || d > x.n) return 1; if (x.city && s && s.city !== x.city) return 1 + (x.f - 1) * 0.12; return x.f; };
  const DCACHE = {};
  // per SE, per SKU, per day (0 = today so far): the SE's daily retail GMV (last 7 days scale to the SE's own "last 7 days"), split by the SE's month mix
  function dailyModel(ses) {
    const key = ses.map((s) => s.id).join(','); if (DCACHE[key]) return DCACHE[key];
    const MDm = model('mtd'); const ks = SKUS(); const out = {};
    const w = Array.from({ length: DN }, (_, d) => ((D.dailyTrend[d] && D.dailyTrend[d].v) || 1) * (isSun(d) ? 0.3 : 1));
    const sw = w.slice(1, 8).reduce((a, x) => a + x, 0) || 1;
    ses.forEach((s) => {
      const F = ((s.p.l7 && s.p.l7.gmv) || 0) / sw; const tot = w.map((x, d) => (d === 0 ? (s.p.today.gmv || 0) : x * F));
      const g = MDm[s.id].K; const gs = ks.reduce((a, k) => a + g[k.id].g1, 0) || 1; const K = {};
      tot.forEach((T, d) => { let sum = 0; const raw = {}; ks.forEach((k) => { raw[k.id] = (g[k.id].g1 / gs) * (0.86 + R1('dd' + k.id + s.id + d) * 0.28) * surge(k, d, s); sum += raw[k.id]; });
        ks.forEach((k) => { (K[k.id] = K[k.id] || [])[d] = sum ? (T * raw[k.id]) / sum : 0; }); });
      out[s.id] = { tot, K };
    });
    return (DCACHE[key] = out);
  }
  const series = (ses, pred) => { const DM = dailyModel(ses); const ks = SKUS().filter(pred || (() => true)); return Array.from({ length: DN }, (_, d) => ses.reduce((a, s) => a + ks.reduce((b, k) => b + DM[s.id].K[k.id][d], 0), 0)); };
  // last 3 working days vs the 7 before (Sundays left out; today is still running so it is left out too)
  function movers3(ses) {
    const DM = dailyModel(ses); const rec = [1, 2, 3, 4].filter((d) => !isSun(d)).slice(0, 3); const base = [4, 5, 6, 7, 8, 9, 10, 11, 12].filter((d) => !isSun(d) && !rec.includes(d)).slice(0, 7);
    const avg = (arr, ds) => ds.reduce((a, d) => a + arr[d], 0) / ds.length;
    return SKUS().map((k) => { let r = 0, b = 0; const by = {};
      ses.forEach((s) => { const a = DM[s.id].K[k.id]; const x = avg(a, rec), y = avg(a, base); r += x; b += y; const c = (by[s.city] = by[s.city] || { r: 0, b: 0 }); c.r += x; c.b += y; });
      const cs = Object.entries(by).map(([c, v]) => ({ c, d: v.r - v.b })).sort((p, q) => Math.abs(q.d) - Math.abs(p.d));
      const top = cs[0] && Math.abs(r - b) > 0 && Math.abs(cs[0].d) / Math.abs(r - b) >= 0.55 ? cs[0].c : null;
      return { k, r, b, ch: b ? r / b - 1 : 0, d: r - b, city: top };
    }).filter((x) => x.b >= 250);
  }
  const cityN = (id) => (D.cityById[id] || {}).name || id;
  const stN = (id) => P.storeName(id).replace(/ \(.*\)$/, '');
  const pctS = (v) => `${Math.round(Math.abs(v) * 100)}%`;
  const offChip = (k) => { const o = offerOf(k); return o ? `<span class="pb3-of" title="${esc('On the ' + o.l + ' (set by the pricing team)')}">${esc(o.l.replace(' offer', ''))}</span>` : ''; };
  const seg = (act, items, cur, label) => `<div class="pseg pb3-seg" role="tablist" aria-label="${esc(label)}">${items.map(([v, l]) => `<button type="button" role="tab" aria-selected="${v === cur}" class="${v === cur ? 'on' : ''}" data-act="${act}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;
  const INC = () => (D.incSchemes || []).find((x) => x.id === 'INC-PBM');
  const campHref = (o) => '#/campaigns/new' + P.qs(Object.assign({ from: 'Products & Brands' }, o));

  /* ================= AI: What's Happening (what · why · one action) ================= */
  const sn = (k) => esc(k.name.split(' (')[0]);
  function insights(ses) {
    const MD = model(S.mode); const m = M(); const nz = m.noise; const out = []; const used = new Set();
    // 1 · falling although a lever is already in place (customer offer live; SEs paid on Partnr): a local campaign for that dark store
    const opp = []; const stAll = {};
    SKUS().forEach((k) => { const off = offerOf(k); const inc = k.partnr ? INC() : null; if ((!off && !inc) || OOS[k.id]) return;
      P.uniq(ses.map((s) => s.store)).forEach((st) => { const xs = ses.filter((s) => s.store === st); let g0 = 0, g1 = 0; xs.forEach((s) => { const y = MD[s.id].K[k.id]; g0 += y.g0; g1 += y.g1; });
        const sa = stAll[st] || (stAll[st] = agg(xs)); const sr = sa.g0 ? sa.g1 / sa.g0 : 1;
        if (g0 >= nz * 0.4 && sr >= 0.4 && g1 / g0 <= 0.8 && g1 / g0 <= sr - 0.15) opp.push({ k, st, xs, g0, g1, off, inc, sr, d: g1 - g0 }); }); });
    const seenSt = new Set();
    opp.sort((a, b) => a.d - b.d).forEach((x) => { if (used.has(x.k.id) || seenSt.has(x.st) || out.length >= 2) return; used.add(x.k.id); seenSt.add(x.st);
      const lever = [x.off ? `the ${x.off.l} is live` : '', x.inc ? 'SEs earn the Partnr milestone bonus on it' : ''].filter(Boolean).join(' and ');
      const LPs = lapsed({ id: x.k.id, pred: (q) => q.id === x.k.id }, x.xs);
      const stx = Math.abs(x.sr - 1) < 0.03 ? 'while the store overall held steady' : x.sr > 1 ? `while the store overall is up ${pctS(x.sr - 1)}` : `while the store overall is down ${pctS(x.sr - 1)}`;
      out.push({ tk: ['camp', x.k.id, `Requested a local campaign for ${stN(x.st)}`], tag: ['Falling here', 'crit'], score: -x.d * 1.4, title: `${sn(x.k)} down <b class="pb2-r">${pctS(x.g1 / x.g0 - 1)}</b> in ${esc(stN(x.st))}`, void1: stx,
        why: `${LPs.length ? `${plural(LPs.length, 'buyer')} stopped · ` : ''}${x.off ? 'on ' + esc(x.off.l) : 'Partnr bonus live'}`,
        act: `<a class="btn xs" href="${campHref({ obj: x.k.partnr ? 'partnr' : 'cross', stores: x.st, skus: x.k.id, name: stN(x.st) + ' ' + x.k.name.split(' (')[0].replace(/ — /g, ' ') + ' push' })}">${ic('plus', 13)}Request campaign</a>` }); });
    // 2 · the biggest drops by cause (reach → nudge, basket → push, supply → store ops)
    causes(ses).forEach((c) => { if (used.has(c.k.id)) return; used.add(c.k.id);
      const tag = c.type === 'stock' ? ['Out of stock', 'warn'] : c.type === 'offer' ? ['Offer Ended', 'warn'] : ['Falling', 'crit'];
      out.push({ tk: [c.type === 'reach' ? 'nudge' : c.type === 'basket' ? 'push' : 'flag', c.k.id, c.type === 'reach' ? `Nudged ${c.ses.length} SEs` : c.type === 'basket' ? 'Pushed to SEs’ pitch list' : 'Flagged the stock-out to store ops'], tag, score: -c.d, title: c.type === 'stock' ? `${sn(c.k)} out of stock` : c.type === 'offer' ? `${sn(c.k)} down after offer ended` : `${sn(c.k)} down <b class="pb2-r">${K(-c.d)}</b>`,
        why: c.type === 'stock' ? `${plural(c.oos.length, 'store')} · −${K(-c.d)}` : c.type === 'offer' ? `${esc(OFFER_END[c.k.id] || '')}` : c.type === 'basket' ? 'Same buyers, smaller orders' : c.lvl === 'city' ? `Fewer buyers in ${esc(cityN(c.city.c))}` : `${plural(c.ses.length, 'SE')} lost buyers`, act: actBtn(c) }); });
    // 3 · rising over the last 3 days: spread it while it lasts
    const mv = movers3(ses).filter((x) => x.ch >= 0.18 && !used.has(x.k.id)).sort((a, b) => b.d - a.d)[0];
    if (mv) { used.add(mv.k.id); const sg = SURGE[mv.k.id] || {}; const off = offerOf(mv.k);
      out.push({ tk: [off ? 'push' : 'nudge', mv.k.id, off ? 'Pushed to SEs’ pitch list' : 'Nudged SEs in other cities'], tag: ['Rising', 'pos'], score: mv.d * 6, title: `${sn(mv.k)} up <b class="pb2-g">${pctS(mv.ch)}</b> in 3 days`,
        why: `${mv.city ? `Mostly ${esc(cityN(mv.city))}` : 'All cities'}${off ? ` · on ${esc(off.l)}` : ''}`, void0: sg,
        act: off ? `<button type="button" class="btn xs" data-act="pb2Push" data-id="${mv.k.id}">${ic('megaphone', 13)}Push SKU</button>`
          : `<button type="button" class="btn xs" data-act="nudge" data-ses="${ses.filter((s) => !mv.city || s.city !== mv.city).map((s) => s.id).join(',')}" data-text="${esc(`${mv.k.name} is selling well this week. Please pitch it on today's visits.`)}">${ic('send', 13)}Nudge SEs</button>` }); }
    // 4 · on a live offer but few customers take it
    const all = agg(ses); const low = SKUS().filter((k) => offerOf(k) && !used.has(k.id)).map((k) => { const a = agg(ses, (q) => q.id === k.id); return { k, a, pen: all.c1 ? a.c1 / all.c1 : 0 }; }).sort((p, q) => p.pen - q.pen)[0];
    if (low && low.pen < 0.06) { used.add(low.k.id);
      out.push({ tk: ['push', low.k.id, 'Pushed to SEs’ pitch list'], tag: ['Not selling', 'warn'], score: 4000, title: `${sn(low.k)}: only <b>${P.pct(low.pen, 1)}</b> of customers buy it`,
        why: `On ${esc(offerOf(low.k).l)}`,
        act: `<button type="button" class="btn xs" data-act="pb2Push" data-id="${low.k.id}">${ic('megaphone', 13)}Push SKU</button>` }); }
    // 5 · SEs who sold no Partnr product in this window
    const noP = ses.filter(working).filter((s) => agg([s], isP).g1 < 300);
    if (noP.length && noP.length < ses.length * 0.5) out.push({ tag: ['Partnr', 'ai'], score: noP.length * 2500, title: `${plural(noP.length, 'SE')} sold no Partnr product ${{ today: 'today', yday: 'yesterday', l7: 'in the last 7 days', mtd: 'this month' }[m.cur] || 'in this period'}`,
      why: `${noP.slice(0, 3).map((s) => esc(first(s))).join(', ')}${noP.length > 3 ? ` +${noP.length - 3}` : ''}`,
      act: `<button type="button" class="btn xs" data-act="nudge" data-ses="${noP.map((s) => s.id).join(',')}" data-text="Please pitch Partnr oil and spares on every visit today.">${ic('send', 13)}Nudge SEs</button>` });
    return out.sort((a, b) => b.score - a.score);
  }
  const plural = (n, w) => `${P.num(n)} ${w}${n === 1 ? '' : 's'}`;
  function aiCard(ses) {
    const xs = insights(ses); if (!xs.length) return `<div class="ds-ai ai-sum pb2-ai" role="note">${P.ic('sparkle')}<span>Nothing stands out ${esc(M().vs)}: no product moved more than <b>${K(M().noise)}</b>.</span></div>`;
    const show = S.aiAll ? xs : xs.slice(0, 4);
    const tAct = (x) => (x.tk ? x.act.replace(/^<(button|a) /, `<$1 ${trk(x.tk[0], x.tk[1], x.tk[2])} `) : x.act);
    const row = (x) => `<div class="pb3-air"><span class="pb3-tag ${x.tag[1]}">${esc(x.tag[0])}</span><div class="pb3-aix"><b>${x.title}</b><span>${x.why}</span></div><span class="pb3-aia" data-stop="1">${tAct(x)}</span></div>`;
    return `<section class="pb3-ai"><div class="pb3-aih">${ic('sparkle', 16)}<h3>Product insights</h3>${xs.length > 4 ? `<button type="button" class="pb3-lnk" data-act="pb3AiAll">${S.aiAll ? 'Show Less' : `Show All ${xs.length}`}</button>` : ''}</div><div class="pb3-ail">${show.map(row).join('')}</div></section>`;
  }

  /* ================= Daily Sales: 15 days, stacked by supercategory; last-3-day movers beside it ================= */
  const ORD_T = ['spm', 'eom', 'psp', 'peo']; // top → bottom of each column (Partnr oil at the base)
  function trendCard(ses) {
    // 20 Nov user: categories must be told apart → stacked by the top 5 categories in their own colours (same colours as Category Mix); Partnr GMV stacks Partnr's sales the same way
    const pOnly = S.tm === 'p'; const base = pOnly ? isP : () => true; const CC = catCols(ses); const topC = CC.top;
    const grp = topC.map((c, i) => ({ id: 'c' + i, l: c, col: CC.col(c), pred: (k) => base(k) && catOf(k) === c })).concat([{ id: 'oth', l: 'Other categories', col: COTH, pred: (k) => base(k) && !topC.includes(catOf(k)) }]);
    /* 4 Dec user: the shared chart component (C1 stacked capsule bars, blue ramp by size; Other grey) */
    const ser = Object.fromEntries(grp.map((g) => [g.id, series(ses, g.pred)]));
    const days = Array.from({ length: DN }, (_, i) => DN - 1 - i);
    const live = grp.filter((g) => ser[g.id].some((v) => v > 0));
    const chart = P.vbars({ series: live.map((g) => ({ l: g.l, c: g.col })), fmt: K, h: 240, label: `Daily ${pOnly ? 'Partnr' : 'retail'} GMV by category, last ${DN} days`,
      items: days.map((d) => ({ l: d === 0 ? 'Today' : dLblS(d), tl: (d === 0 ? 'Today till ' + D.nowL : dLblL(d)) + (isSun(d) ? ' · Sunday' : ''), on: d === 0, parts: live.map((g) => ser[g.id][d] || 0) })) });
    const mv = moves(ses).filter((x) => x.g0 >= M().noise * 0.4).map((x) => Object.assign(x, { ch: x.g1 / x.g0 - 1 }));
    const up = mv.filter((x) => x.ch >= 0.05).sort((a, b) => b.ch - a.ch).slice(0, 2); const dn = mv.filter((x) => x.ch <= -0.05).sort((a, b) => a.ch - b.ch).slice(0, 2); // 2 + 2 beside a shorter chart; View All has the rest
    const li = (x) => `<a class="pb3-mv" href="#/products2/${x.k.id}">${thumb(x.k)}<span class="pb3-mvn"><b>${esc(x.k.name)}</b><span><i class="pb3-cd" style="background:${CC.col(catOf(x.k))}"></i>${esc(catOf(x.k))} · ${x.d >= 0 ? '+' : '−'}${K(Math.abs(x.d))}</span></span><span class="pb3-mvc ${x.ch > 0 ? 'up' : 'dn'}">${x.ch > 0 ? '▲' : '▼'} ${Math.round(Math.abs(x.ch) * 100)}%</span></a>`;
    // 25 Nov user: rising / falling products are already in Product insights above; this side list shows the top-selling SKUs instead
    void up; void dn; const tops = moves(ses).slice().sort((a, b) => b.g1 - a.g1).slice(0, 5); const totG = Math.max(1, P.sum(moves(ses), (x) => x.g1));
    const tli = (x) => `<a class="pb3-mv" href="#/products2/${x.k.id}">${thumb(x.k)}<span class="pb3-mvn"><b>${esc(x.k.name)}</b><span><i class="pb3-cd" style="background:${CC.col(catOf(x.k))}"></i>${esc(catOf(x.k))}</span></span><span class="pb3-mvc">${K(x.g1)}</span></a>`; void li; void totG;
    const side = `<div class="pb3-side"><div class="pb3-sh"><b>Top-selling SKUs</b><a class="pb3-lnk pb3-va" href="#/products2?tab=all">View All</a></div><div class="pb3-sg">${tops.map(tli).join('') || '<p class="pb2-none">No sales yet</p>'}</div></div>`;
    return `<section class="cc5 pb2-card pb3-tr">${hd('Daily Sales', seg('pb3Tm', [['r', 'Retail GMV'], ['p', 'Partnr GMV']], pOnly ? 'p' : 'r', 'Metric'))}<div class="pb3-trw"><div class="pb3-trc">${chart}</div>${side}</div></section>`;
  }



  /* ================= Sales by Location: rows = category level, columns = cities or dark stores (client's Cluster view) ================= */
  function geoMatrix(ses) {
    // 20 Nov user: columns follow the page's City / Dark store filter: all cities → one column per city; one city or chosen stores → its dark stores
    const gc = P.uniq(ses.map((s) => s.city)).length <= 1 || (P.S.f.store || []).length ? 'st' : 'city'; const lv = ['cat', 'sub', 'brand'].includes(S.gl) ? S.gl : 'cat'; const met = S.gm || 'gmv';
    const cols = gc === 'st' ? P.uniq(ses.map((s) => s.store)).map((id) => ({ id, l: stN(id), sub: cityN((D.storeById[id] || {}).city), ses: ses.filter((s) => s.store === id) }))
      : P.uniq(ses.map((s) => s.city)).map((id) => ({ id, l: cityN(id), sub: plural(P.uniq(ses.filter((s) => s.city === id).map((s) => s.store)).length, 'store'), ses: ses.filter((s) => s.city === id) }));
    const defs = lv === 'cat' ? CATL().map((c) => ({ l: c, pred: (k) => catOf(k) === c }))
      : lv === 'sub' ? P.uniq(SKUS().map((k) => k.sub)).map((x) => ({ l: x, pred: (k) => k.sub === x }))
        : P.uniq(SKUS().map((k) => k.brand)).map((b) => ({ l: b, p: b === 'Partnr', pred: (k) => k.brand === b }));
    const v1 = (a) => (met === 'cust' ? a.c1 : met === 'ord' ? a.o1 : met === 'poc' ? a.p1 : a.g1), v0 = (a) => (met === 'cust' ? a.c0 : met === 'ord' ? a.o0 : met === 'poc' ? a.p0 : a.g0);
    const fmt = (v) => (met === 'gmv' ? K(v) : P.num(Math.round(v)));
    const small = (v) => (met === 'gmv' ? v < M().noise * 0.5 : met === 'poc' ? v < 2 : v < 8);
    const cell = (a, cls) => { const x = v1(a), y = v0(a); const c = small(y) ? null : P.chg(x, y);
      const tone = c == null ? '' : c >= 0.08 ? 'g2' : c >= 0.02 ? 'g1' : c <= -0.15 ? 'r2' : c <= -0.04 ? 'r1' : '';
      return `<td class="num pb3-mc ${tone} ${cls || ''}" title="${esc(`${fmt(x)} · ${fmt(y)} ${M().vs.replace('vs ', 'in ')}`)}">${x >= 0.5 ? fmt(x) : '<span class="muted">0</span>'}<span>${c == null ? '' : `${c >= 0 ? '▲' : '▼'} ${Math.round(Math.abs(c) * 100)}%`}</span></td>`; };
    const rows = defs.map((d) => { const t = agg(ses, d.pred); return { d, t, cells: cols.map((c) => agg(c.ses, d.pred)) }; }).filter((r) => v1(r.t) + v0(r.t) > 0).sort((a, b) => v1(b.t) - v1(a.t));
    const tot = { t: agg(ses), cells: cols.map((c) => agg(c.ses)) };
    // 20 Nov user: 10 rows at a time with arrows (Total stays on top of every page)
    const PS = 10; const pages = Math.max(1, Math.ceil(rows.length / PS)); const pg = Math.min(pages - 1, Math.max(0, S.gp || 0)); const pr = rows.slice(pg * PS, pg * PS + PS);
    const pager = rows.length > PS ? `<div class="tfoot pb3-gpg"><span class="tf-sum">${P.num(pg * PS + 1)} to ${P.num(Math.min(rows.length, (pg + 1) * PS))} of ${P.num(rows.length)}</span><span class="pg"><button class="btn sm icon" data-act="pb3Gp" data-p="${pg - 1}" ${pg ? '' : 'disabled'} aria-label="Previous page">${P.ic('left')}</button><span class="num">Page ${pg + 1} of ${pages}</span><button class="btn sm icon" data-act="pb3Gp" data-p="${pg + 1}" ${pg < pages - 1 ? '' : 'disabled'} aria-label="Next page">${P.ic('right')}</button></span></div>` : '';
    const head = `<tr><th class="pb3-mn">${lv === 'cat' ? 'Category' : lv === 'sub' ? 'Sub-category' : 'Brand'}</th><th class="num pb3-mt">All</th>${cols.map((c) => `<th class="num" title="${esc(c.l + ' · ' + c.sub)}">${esc(c.l)}</th>`).join('')}</tr>`;
    const body = `<tr class="pb3-tot"><td class="pb3-mn"><b>Total</b></td>${cell(tot.t, 'pb3-mt')}${tot.cells.map((a) => cell(a)).join('')}</tr>` + pr.map((r) => `<tr class="pb3-rowi" data-act="pb3Ai" data-id="${esc(lv + '~' + r.d.l)}" title="See why"><td class="pb3-mn"><button type="button" class="pb3-rn" data-act="pb3Ai" data-id="${esc(lv + '~' + r.d.l)}" title="See why">${esc(lv === 'sub' ? subN(r.d.l) : r.d.l)}</button></td>${cell(r.t, 'pb3-mt')}${r.cells.map((a) => cell(a)).join('')}</tr>`).join('');
    const ctl = `${seg('pb3Gl', [['cat', 'Category'], ['sub', 'Sub-category'], ['brand', 'Brand']], lv, 'Rows')}${P.ddF('pb3gm', '', [['gmv', 'Retail GMV'], ['cust', 'Customers'], ['ord', 'Orders'], ['poc', 'SEs selling']], met, 'pb3Gm')}`;
    return `<section class="cc5 pb2-card pb3-geo">${hd('Sales by Location', ctl)}<div class="pb3-mw"><table class="pb3-m"><thead>${head}</thead><tbody>${body}</tbody></table></div>${pager}</section>`; // 20 Nov comment: legend removed
  }

  /* ================= Who Sells What: every SE's category mix and Partnr share ================= */
  function seCard(ses) {
    const MD = model(S.mode); const catSel = /^c:/.test(S.sm || '') ? S.sm.slice(2) : null; const mode = catSel ? 'cat' : S.sm === 'low' ? 'low' : 'top'; const CC = catCols(ses); const topC = CC.top; const MG = topC.map((c, i) => ({ id: 'c' + i, l: c, col: CC.col(c), pred: (k) => catOf(k) === c })).concat([{ id: 'o', l: 'Other categories', col: COTH, pred: (k) => !topC.includes(catOf(k)) }]);
    const rows = ses.map((s) => { const a = agg([s]); const pa = agg([s], isP); const mix = MG.map((g) => ({ g, v: agg([s], g.pred).g1 }));
      const best = SKUS().map((k) => ({ k, v: MD[s.id].K[k.id].g1 })).sort((p, q) => q.v - p.v)[0];
      return { id: s.id, s, a, gmv: a.g1, pg: pa.g1, psh: a.g1 ? pa.g1 / a.g1 : 0, mix, best }; });
    const team = P.sum(rows, 'pg') / Math.max(1, P.sum(rows, 'gmv'));
    const mixBar = (r) => { const t = P.sum(r.mix, 'v') || 1; return `<span class="pb3-mix" title="${esc(r.mix.map((x) => `${x.g.l}: ${K(x.v)} (${P.pct(x.v / t, 0)})`).join(' · '))}">${r.mix.map((x) => `<i style="flex:${Math.max(0.001, x.v / t)};background:${P.fill(x.g.col)}"></i>`).join('')}</span>`; };
    const cols = [
      { k: 'name', l: 'SE', v: (r) => r.s.name, r: (r) => `<span class="pb3-se">${P.av(r.s.name, r.s.photo, 'sm')}<span><b>${esc(r.s.name)}</b><small>${esc(stN(r.s.store))}${working(r.s) ? '' : ' · ' + esc(P.ATT[r.s.att.status][0])}</small></span></span>` },
      { k: 'gmv', l: 'Retail GMV', num: 1, r: (r) => `${K(r.gmv)}${dq(r.gmv, r.a.g0, 1)}` },
      { k: 'pg', l: 'Partnr GMV', num: 1, r: (r) => K(r.pg) },
      { k: 'psh', l: 'Partnr share', num: 1, tip: `Team: ${P.pct(team, 1)}`, r: (r) => `<span class="${r.psh < team * 0.75 ? 'pb2-r' : r.psh >= team * 1.15 ? 'pb2-g' : ''}">${P.pct(r.psh, 1)}</span>` },
      { k: 'top', l: 'Top category', v: (r) => (r.mix.slice().sort((p, q) => q.v - p.v)[0] || {}).v || 0, r: (r) => { const t = P.sum(r.mix, 'v') || 1; const b = r.mix.filter((x) => x.g.id !== 'o').sort((p, q) => q.v - p.v)[0]; return b ? `${esc(b.g.l)} <span class="pb2-d">${P.pct(b.v / t, 0)} of their sales</span>` : ''; } },
      { k: 'best', l: 'Sells most', v: (r) => (r.best ? r.best.k.name : ''), r: (r) => (r.best ? `<span class="pb3-bs">${esc(r.best.k.name)}</span>` : '') },
      { k: 'cv', l: 'Category sales', hide: 1, num: 1, v: (r) => { const g = r.mix.find((x) => x.g.l === catSel); return g ? g.v : 0; }, r: () => '' },
      { k: 'act', l: '', nosort: 1, r: (r) => `<span class="pb2-acts" data-stop="1">${ibtn('call', 'phone', 'Call ' + r.s.name, { se: r.s.id })}${ibtn('nudge', 'send', 'Nudge ' + r.s.name, { ses: r.s.id, text: 'Please check your top customers today and pitch the products they have not ordered this month.' })}</span>` },
    ];
    const tbl = P.table({ id: 'pb3-se-' + mode + (catSel ? ':' + catSel : ''), rows, cols, noun: 'SEs', pageSize: 8, noCols: true, export: false, bar: false, sort: mode === 'cat' ? { k: 'cv', d: -1 } : { k: 'gmv', d: mode === 'top' ? -1 : 1 }, rowAct: { act: 'drawer', args: (r) => ({ n: 'pb2SeCust', se: r.id }) } });
    return `<section class="cc5 pb2-card pb3-setb">${hd('All SEs', `<label class="pb3-fsel"><span class="sr">Sort SEs</span><select class="inp" data-ch="pb3SmSel" aria-label="Sort SEs">${[['top', 'Highest sales'], ['low', 'Lowest sales']].concat(topC.map((c) => ['c:' + c, c + ' sales'])).map(([v, l]) => `<option value="${esc(v)}" ${(S.sm || 'top') === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`)}${tbl}
      </section>`; void mixBar;
  }

  /* ================= Product lists: Top Sellers · Rising · Falling · Not Selling ================= */
  function listsCard(ses) {
    const t = S.lt === 'first' ? 'first' : 'att'; const all = agg(ses);
    let rows = [];
    if (t === 'top') rows = moves(ses).sort((a, b) => b.g1 - a.g1).slice(0, 6).map((x) => ({ k: x.k, v: K(x.g1), c: dq(x.g1, x.g0, 1) }));
    if (t === 'up' || t === 'down') rows = movers3(ses).filter((x) => (t === 'up' ? x.ch > 0.04 : x.ch < -0.04)).sort((a, b) => (t === 'up' ? b.ch - a.ch : a.ch - b.ch)).slice(0, 6)
      .map((x) => ({ k: x.k, v: `${x.ch > 0 ? '▲' : '▼'} ${Math.round(Math.abs(x.ch) * 100)}%`, vc: x.ch > 0 ? 'pb2-g' : 'pb2-r', sub: x.city ? 'Mostly ' + cityN(x.city) : 'All cities' }));
    if (t === 'low') rows = SKUS().map((k) => { const a = agg(ses, (q) => q.id === k.id); return { k, pen: all.c1 ? a.c1 / all.c1 : 0, a }; }).sort((a, b) => a.pen - b.pen).slice(0, 6)
      .map((x) => ({ k: x.k, v: P.pct(x.pen, 1), vs: 'of customers', sub: OOS[x.k.id] ? 'Out of stock in some stores' : null }));

    if (t === 'first') { const fo = firstOrders(ses); rows = Object.entries(fo.cnt).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id, c]) => ({ k: D.skuById[id], v: P.pct(fo.n ? c / fo.n : 0, 0), vs: 'of first orders' })).filter((r) => r.k); }
    const li = (r) => `<div class="c5-li pb2-li">${thumb(r.k)}<a class="c5-li-m" href="#/products2/${r.k.id}"><b>${esc(r.k.name)}</b><span>${esc(r.sub || r.k.brand)}${offChip(r.k)}</span></a><span class="c5-li-r pb3-lv"><b class="num ${r.vc || ''}">${r.v}</b>${r.c || (r.vs ? `<small>${r.vs}</small>` : '')}</span>${offerOf(r.k) ? `<span class="pb2-acts">${ibtn('pb2Push', 'megaphone', 'Push ' + r.k.name, { id: r.k.id })}</span>` : '<span class="pb2-acts"><span class="pb2-ib off" title="Not on a live offer">' + ic('megaphone', 15) + '</span></span>'}</div>`;
    const sub = { top: `${M().per} · Retail GMV`, up: 'Last 3 days vs the week before', down: 'Last 3 days vs the week before', low: `${M().per} · share of your customers who bought it`, att: 'Out of stock, down 15% or more, or on an offer few customers take', first: 'What new customers buy in their first order (last 45 days)' }[t];
    return `<section class="cc5 pb2-card">${hd('Products', seg('pb3Lt', [['att', 'Needs Attention'], ['first', 'New Customers Buy']], t, 'List'))}${t === 'att' ? `<div class="pb2-list">${attCard(ses)}</div>` : `<p class="pb3-sub">${esc(sub)}</p><div class="pb2-list">${rows.map(li).join('') || '<p class="pb2-none">Nothing to show</p>'}</div>`}</section>`;
  }

  /* =====================================================================================================================
     20 Nov 2026 (user: product-level diagnosis · contextual drill-down · relevant intervention with tracking).
     One page for any level: super category, sub-category, brand or SKU (#/products2/<sku> or #/products2/sup~peo, sub~…, brand~…).
     Diagnosis splits the ₹ change into buyers (new / lost), orders per buyer, ₹ per order and stock; drill-down runs to dark stores,
     SEs and customers; every action taken from these pages is tracked with its result.
     ===================================================================================================================== */
  const SUB_OF = (x) => SKUS().find((k) => k.sub === x);
  function itemOf(arg) {
    const a = decodeURIComponent(String(arg || '')); const k = D.skuById[a];
    if (k && k.price) { const ct = catOf(k);
      return { kind: 'sku', id: k.id, name: k.name, k, pred: (q) => q.id === k.id, partnr: k.partnr, sub: k.brand, child: null,
        crumbs: [[ct, '#/products2/' + encodeURIComponent('cat~' + ct)], [k.sub, '#/products2/' + encodeURIComponent('sub~' + k.sub)], [k.brand, '#/products2/' + encodeURIComponent('brand~' + k.brand)]] }; }
    const [t, v] = a.split('~'); if (!v) return null;
    if (t === 'cat' && CATS.some((c) => c[0] === v)) return { kind: 'cat', id: a, name: v, pred: (q) => catOf(q) === v, partnr: false, sub: 'Category', child: 'sub', crumbs: [] };
    if (t === 'sup' && SUPBY[v]) return { kind: 'sup', id: a, name: SUPBY[v].l, pred: (q) => supOf(q) === v, partnr: !!SUPBY[v].p, sub: 'Super category', child: 'sub', crumbs: [] };
    if (t === 'sub' && SUB_OF(v)) return { kind: 'sub', id: a, name: subN(v), raw: v, pred: (q) => q.sub === v, partnr: SKUS().filter((q) => q.sub === v).every((q) => q.partnr), sub: 'Sub-category', child: 'brand', crumbs: [[CAT_OF_SUB[v] || 'Other', '#/products2/' + encodeURIComponent('cat~' + (CAT_OF_SUB[v] || 'Other'))]] };
    if (t === 'brand' && SKUS().some((q) => q.brand === v)) return { kind: 'brand', id: a, name: v, pred: (q) => q.brand === v, partnr: v === 'Partnr', sub: 'Brand', child: 'sku', crumbs: [] };
    return null;
  }
  // 20 Nov user ("is the Chain kits sub-category also Chain Kits?"): a sub-category named like its category is shown by what it holds
  const SUBN = { 'Chain kits': 'Chain & sprocket sets' }; const subN = (x) => SUBN[x] || x;
  const itemHref = (kind, v) => '#/products2/' + encodeURIComponent(kind === 'sku' ? v : kind + '~' + v);
  const oosIn = (G, ses) => { const st = new Set(ses.map((s) => s.store)); const out = []; SKUS().filter(G.pred).forEach((k) => ((OOS[k.id] || {}).stores || []).forEach((x) => { if (st.has(x)) out.push({ k, st: x }); })); return out; };

  /* ---------- actions taken and what happened since (seeded history + anything started from these pages) ---------- */
  D.pbActs = D.pbActs || [
    { id: 'PA1', at: '6 Nov', type: 'push', item: 'ASK-DP', what: 'Pushed to 12 SEs’ pitch list', res: '+9 buyers since · ₹ per order back up 6%', st: ['Improved Since', 'pos'] },
    { id: 'PA2', at: '4 Nov', type: 'nudge', item: 'HERO-CK', what: 'Nudged 5 SEs in Gurgaon', res: '2 fewer buyers since · nudges read, no visits to lost buyers', st: ['No Change Since', 'crit'], next: 'Call them' },
    { id: 'PA3', at: '6 Nov', type: 'flag', item: 'P-OIL-SL', what: 'Flagged the stock-out at 3 stores to store ops', res: 'Still out of stock at 3 stores', st: ['Waiting', 'warn'] },
    { id: 'PA4', at: '8 Nov', type: 'camp', item: 'P-BS', what: 'Requested a local campaign for Ballabgarh', res: 'With Rakesh Sinha for approval', st: ['Pending', 'info'] },
  ];
  const ACT_IC = { push: 'megaphone', nudge: 'send', flag: 'flag', camp: 'plus', call: 'phone' };
  if (typeof document !== 'undefined') document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-pbt]'); if (!b) return;
    const [type, item, what] = b.dataset.pbt.split('|'); D.pbActs.unshift({ id: 'PA' + Date.now(), at: 'Today ' + D.nowL, type, item, what, res: 'Tracking starts tomorrow: buyers and ₹ against today', st: ['Tracking', 'info'] }); }, true);
  const trk = (type, item, what) => `data-pbt="${esc(type + '|' + item + '|' + what)}"`;
  function actsCard(filter, title) {
    const xs = D.pbActs.filter(filter || (() => true)).slice(0, 5); if (!xs.length) return '';
    const row = (x) => { const k = D.skuById[x.item]; return `<div class="pb3-act3"><div class="m"><div class="l1"><b>${esc(x.what.replace(/ · .*/, ''))}</b>${pill(x.st[0], x.st[1])}</div><div class="l2">${esc(String(x.at).replace(/^Today .*/, 'Today'))}${k ? ` · <a href="${itemHref('sku', k.id)}">${esc(k.name)}</a>` : ''}</div><div class="l3">${esc(x.res)}</div></div>${x.next ? `<button type="button" class="btn xs" data-act="pb3Next" data-id="${x.id}">${ic('phone', 13)}${esc(x.next)}</button>` : ''}</div>`; };
    return `<section class="cc5 pb2-card">${hd(title || 'Your Actions and Results')}<div class="pb3-acts2">${xs.map(row).join('')}</div></section>`;
  }

  /* ---------- Why It Moved: ₹ change = buyers + orders per buyer + ₹ per order (+ stock) ---------- */
  function diag(G, ses) {
    const a = agg(ses, G.pred); const f0 = a.c0 ? a.o0 / a.c0 : 0, f1 = a.c1 ? a.o1 / a.c1 : 0, v0 = a.o0 ? a.g0 / a.o0 : 0, v1 = a.o1 ? a.g1 / a.o1 : 0;
    const eB = (a.c1 - a.c0) * f0 * v0, eF = a.c1 * (f1 - f0) * v0, eV = a.c1 * f1 * (v1 - v0);
    const oo = oosIn(G, ses); const ost = P.uniq(oo.map((x) => x.st)); const eS = ost.length ? P.sum(ses.filter((s) => ost.includes(s.store)), (s) => { const b = agg([s], G.pred); return b.g1 - b.g0; }) : 0;
    const churn = Math.round(a.c0 * (0.08 + R1('ch' + G.id) * 0.06)); const lost = churn + Math.max(0, Math.round(a.c0 - a.c1)); const nw = Math.max(0, Math.round(a.c1 - a.c0 + lost));
    return { a, f0, f1, v0, v1, eB: eB - Math.min(0, eS), eF, eV, eS: Math.min(0, eS), ost, oo, lost, nw };
  }
  function diagCard(G, ses) {
    const x = diag(G, ses); const a = x.a; const d = a.g1 - a.g0;
    const steps = [[x.eS < 0 ? 'Buyers in stocked stores' : 'Buyers', x.eB, `${P.num(Math.round(a.c0))} → ${P.num(Math.round(a.c1))}`], ['Orders per buyer', x.eF, `${x.f0.toFixed(2)} → ${x.f1.toFixed(2)}`], ['₹ per order', x.eV, `${K(x.v0)} → ${K(x.v1)}`], ['Stores out of stock', x.eS, x.ost.length ? `${x.ost.length} ${x.ost.length === 1 ? 'store' : 'stores'}: ${x.ost.map((s) => stN(s)).join(', ')}` : 'In stock everywhere']];
    const top = steps.slice().sort((p, q) => Math.abs(q[1]) - Math.abs(p[1]))[0];
    const lo = Math.min(0, a.g0, a.g1); let run = a.g0; const pts = [a.g0]; steps.forEach((s) => { run += s[1]; pts.push(run); }); const hi = Math.max(a.g0, a.g1, ...pts) || 1; const W = (v) => ((v - lo) / (hi - lo) * 100);
    let cur = a.g0; const bar = (l, v, tone, sub) => `<div class="pb3-wf"><span class="pb3-wfl"><b>${esc(l)}</b><small>${sub}</small></span><span class="pb3-wft">${(() => { const s0 = cur, s1 = cur + v; cur = s1; const L = W(Math.min(s0, s1)), R = W(Math.max(s0, s1)); return `<i class="${tone}" style="left:${L.toFixed(1)}%;width:${Math.max(0.6, R - L).toFixed(1)}%"></i>`; })()}</span><b class="num pb3-wfv ${v > 0 ? 'pb2-g' : v < 0 ? 'pb2-r' : ''}">${v > 0 ? '+' : v < 0 ? '−' : ''}${K(Math.abs(v))}</b></div>`;
    const total = (l, v, sub) => `<div class="pb3-wf tot"><span class="pb3-wfl"><b>${esc(l)}</b><small>${esc(sub)}</small></span><span class="pb3-wft"><i class="base" style="left:0;width:${W(v).toFixed(1)}%"></i></span><b class="num pb3-wfv">${K(v)}</b></div>`;
    const lead = Math.abs(d) < M().noise * 0.3 ? 'Sales held steady.' : `${d < 0 ? 'Down' : 'Up'} ${K(Math.abs(d))}, mostly from <b>${esc(top[0].toLowerCase())}</b>.`;
    const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
    return `<section class="cc5 pb2-card pb3-why">${hd('Why it moved', `<span class="pb3-aitx">${ic('sparkle', 14)}<span>${lead}</span></span>`)}<div class="pb3-wfs">${total(cap(M().vs.replace('vs ', '')), a.g0, 'last period')}${steps.map((s) => bar(s[0], s[1], s[1] >= 0 ? 'up' : 'dn', esc(s[2]))).join('')}${total(M().per, a.g1, 'now')}</div></section>`;
  }

  /* ---------- the page ---------- */
  /* ===== 20 Nov review: evidence, not assumptions. Regular buyers who haven't reordered, each with the reason the data shows. =====
     Regular buyer = bought it in the last 45 days. Hasn't reordered = no purchase of it in the last 10 days and past 1.3 × their own gap.
     Reason, first that applies: out of stock at their store · bought another brand of the same item · no orders at all since ·
     not visited since · still ordering other products, not this one. Nothing here guesses why beyond what the orders and visits show. */
  const RSN = { stock: ['Out of stock', 'crit', 'flag'], switch: ['Bought another brand', 'warn', 'push'], stopped: ['No orders since', 'crit', 'visit'], novisit: ['Not visited since', 'warn', 'visit'], other: ['Ordering other products', '', 'pitch'] };
  const RORD = ['stock', 'switch', 'stopped', 'novisit', 'other'];
  const LCACHE = {};
  function lapsed(G, ses) {
    const key = G.id + '|' + ses.map((s) => s.id).join(','); if (LCACHE[key]) return LCACHE[key];
    const byM = {}; lines(ses).forEach((o) => { (byM[o.mech] = byM[o.mech] || []).push(o); });
    const mById = (id) => (D.mechById && D.mechById[id]) || D.mechanics.find((x) => x.id === id);
    const out = [];
    Object.entries(byM).forEach(([mid, os]) => {
      const hits = os.filter((o) => o.lines.some((l) => { const q = D.skuById[l.sku]; return q && q.price && G.pred(q); })); if (!hits.length) return;
      const last = Math.min(...hits.map((o) => o.daysAgo)); if (last < 10) return;
      const ags = hits.map((o) => o.daysAgo); const gap = hits.length >= 2 ? Math.max(7, Math.round((Math.max(...ags) - Math.min(...ags)) / (hits.length - 1))) : 21; if (last < Math.max(10, gap * 1.3)) return;
      const m = mById(mid); if (!m) return; const se = D.seById[os[0].se] || D.seById[m.se];
      const ks = hits.flatMap((o) => o.lines.map((l) => D.skuById[l.sku])).filter((q) => q && q.price && G.pred(q)); const subs = new Set(ks.map((q) => q.sub)); const brands = new Set(ks.map((q) => q.brand));
      const after = os.filter((o) => o.daysAgo < last);
      const sw = after.flatMap((o) => o.lines.map((l) => ({ q: D.skuById[l.sku], d: o.daysAgo }))).find((y) => y.q && y.q.price && !G.pred(y.q) && subs.has(y.q.sub) && !brands.has(y.q.brand));
      const oos = ks.find((q) => ((OOS[q.id] || {}).stores || []).includes(m.store));
      let r, ev;
      if (oos) { r = 'stock'; ev = `Out of stock at ${stN(m.store)} since ${OOS[oos.id].since}`; }
      else if (sw) { r = 'switch'; ev = `Bought ${sw.q.brand} ${sw.q.sub.toLowerCase()} on ${dLbl(sw.d)}`; }
      else if (!after.length) { r = 'stopped'; ev = `No orders since ${dLbl(last)}`; }
      else if (m.lastVisitDays != null && m.lastVisitDays >= last) { r = 'novisit'; ev = `Last visit ${m.lastVisitDays} days ago`; }
      else { r = 'other'; ev = `${plural(after.length, 'order')} since, none with it`; }
      out.push({ m, se, last, gap, n: hits.length, val: P.sum(hits, (o) => P.sum(o.lines.filter((l) => { const q = D.skuById[l.sku]; return q && G.pred(q); }), (l) => l.qty * l.price)), r, ev });
    });
    out.sort((a, b) => RORD.indexOf(a.r) - RORD.indexOf(b.r) || b.val - a.val);
    return (LCACHE[key] = out);
  }
  const rCount = (L) => RORD.map((r) => [r, L.filter((x) => x.r === r).length]).filter((x) => x[1]);
  const rLine = (L, n) => rCount(L).sort((a, b) => b[1] - a[1]).slice(0, n || 3).map(([r, c]) => `${c} ${{ stock: 'out of stock at their store', switch: 'bought another brand', stopped: 'placed no orders since', novisit: 'not visited since', other: 'still ordering other products' }[r]}`).join(', ');
  function lapsedCard(G, ses) {
    const L = lapsed(G, ses); if (!L.length) return `<section class="cc5 pb2-card">${hd('Who Stopped Buying')}<p class="pb2-none">Every regular buyer of it in the last 45 days has bought it again on time.</p></section>`;
    const cnt = rCount(L); const tot = L.length;
    const bar = `<div class="pb3-rb">${cnt.map(([r, c]) => `<i class="${RSN[r][1] || 'mute'}" style="flex:${c}" title="${esc(RSN[r][0])}: ${c}"></i>`).join('')}</div><div class="pb3-rk">${cnt.map(([r, c]) => `<span><i class="${RSN[r][1] || 'mute'}"></i>${esc(RSN[r][0])} <b class="num">${c}</b></span>`).join('')}</div>`;
    const tab = S.lpT === 'se' ? 'se' : 'cust';
    let body;
    if (tab === 'se') {
      const by = Object.values(P.groupBy(L, (x) => (x.se || {}).id || '')).filter((xs) => xs[0].se).map((xs) => ({ id: xs[0].se.id, s: xs[0].se, xs, n: xs.length, nv: xs.filter((x) => x.r === 'novisit' || x.r === 'stopped').length }));
      const cols = [{ k: 'name', l: 'SE', v: (r) => r.s.name, r: (r) => `<span class="pb3-se">${P.av(r.s.name, r.s.photo, 'sm')}<span><b>${esc(r.s.name)}</b><small>${esc(stN(r.s.store))}</small></span></span>` },
        { k: 'n', l: 'Stopped Buying', num: 1, r: (r) => `<b class="num">${r.n}</b>` },
        { k: 'why', l: 'Why', nosort: 1, r: (r) => rCount(r.xs).map(([q, c]) => `${pill(`${RSN[q][0]} ${c}`, RSN[q][1])}`).join(' ') },
        { k: 'act', l: '', nosort: 1, r: (r) => `<span class="pb2-acts" data-stop="1">${ibtn('call', 'phone', 'Call ' + r.s.name, { se: r.s.id })}<button type="button" class="pb2-ib" data-act="nudge" data-ses="${r.s.id}" data-text="${esc(`${r.n} of your customers who used to buy ${G.name} haven't reordered: ${r.xs.slice(0, 4).map((x) => x.m.name).join(', ')}${r.n > 4 ? ' and others' : ''}. Please check with them on your next visits.`)}" ${trk('nudge', (G.k || {}).id || '', `Nudged ${r.s.name} about ${r.n} lapsed buyers`)} aria-label="Nudge ${esc(r.s.name)}" title="Nudge ${esc(r.s.name)} with the list">${ic('send', 15)}</button></span>` }];
      body = P.table({ id: 'pb3-lps-' + G.id, rows: by, cols, noun: 'SEs', pageSize: 8, noCols: true, export: false, bar: false, sort: { k: 'n', d: -1 }, rowAct: { act: 'drawer', args: (r) => ({ n: 'pb3Cust', se: r.id, id: G.id }) } });
    } else {
      const cols = [{ k: 'name', l: 'Customer', v: (r) => r.m.name, r: (r) => `<b class="pb2-nm">${esc(r.m.name)}</b><span class="pb2-sub">${esc(stN(r.m.store))}</span>` },
        { k: 'se', l: 'SE', v: (r) => (r.se || {}).name || '', r: (r) => esc((r.se || {}).name || '') },
        { k: 'last', l: 'Last bought', num: 1, v: (r) => -r.last, r: (r) => `${esc(dLbl(r.last))}<span class="pb2-d">usually every ${r.gap} days</span>` },
        { k: 'val', l: 'Bought (45 days)', num: 1, r: (r) => K(r.val) },
        { k: 'r', l: 'Why', v: (r) => RORD.indexOf(r.r), r: (r) => `${pill(RSN[r.r][0], RSN[r.r][1])}<span class="pb2-d">${esc(r.ev)}</span>` }];
      body = P.table({ id: 'pb3-lpc-' + G.id, rows: L.map((x) => Object.assign({ id: x.m.id }, x)), cols, noun: 'customers', pageSize: 8, noCols: true, export: false, bar: false, sort: { k: 'r', d: 1 }, rowGo: (r) => P.L.mech(r.m.id) });
    }
    return `<section class="cc5 pb2-card">${hd('Who stopped buying', seg('pb3LpT', [['cust', 'Customers'], ['se', 'By SE']], tab, 'Show'))}<p class="pb3-sub pb3-sub2">Regular buyers who haven't reordered on time.</p>${bar}${body}</section>`;
  }
  P.A.pb3LpT = (d) => { S.lpT = d.v; };
  P.A.pb3Gp = (d) => { S.gp = Math.max(0, +d.p || 0); };
  P.A.pb3Dsh = (d) => { S.dsh = d.v; };

  function itemPage(G, ses) {
    const MD = model(S.mode); const m = M(); const a = agg(ses, G.pred); const x = diag(G, ses); const d = a.g1 - a.g0; const k = G.k;
    const off = k ? offerOf(k) : null; const mainCause = (() => { const st = [['buyers', x.eB], ['frequency', x.eF], ['value', x.eV], ['stock', x.eS]].sort((p, q) => Math.abs(q[1]) - Math.abs(p[1]))[0]; return st[0]; })();
    const bySe = ses.map((s) => { const b = agg([s], G.pred); return { s, b, d: b.g1 - b.g0, stop: Math.max(0, Math.round(b.c0 - b.c1)) }; });
    const stopSes = bySe.filter((y) => y.stop > 0).sort((p, q) => q.stop - p.stop || p.d - q.d); const ids = stopSes.slice(0, 10).map((y) => y.s.id);
    const ostores = x.ost; const ksIn = SKUS().filter(G.pred); const pushIds = ksIn.filter((q) => offerOf(q)).map((q) => q.id);
    // AI line: what moved, the verified cause, one action that fits the cause
    const steady = Math.abs(d) < m.noise * 0.3 || Math.abs(d) < a.g0 * 0.02; const net = Math.max(0, Math.round(a.c0 - a.c1)); const LP = lapsed(G, ses); const lTop = rCount(LP).sort((p, q) => q[1] - p[1])[0];
    const lpTxt = d < 0 && LP.length ? ` mostly regular buyers not reordering; the biggest reason: <b>${esc(rLine(LP, 1).replace(/^\d+ /, ''))}</b> (${rCount(LP).sort((p, q) => q[1] - p[1])[0][1]} of ${LP.length}).` : '';
    const why = steady ? 'sales held steady.' : d < 0 && LP.length && (mainCause === 'buyers' || mainCause === 'stock') ? lpTxt.trim() : mainCause === 'stock' ? `out of stock at <b>${ostores.length} ${ostores.length === 1 ? 'store' : 'stores'}</b>.` : mainCause === 'buyers' ? (d < 0 ? `<b>${P.num(net)} fewer buyers</b> than ${esc(m.vs.replace('vs ', ''))}.` : `<b>${P.num(Math.max(0, Math.round(a.c1 - a.c0)))} more buyers</b>${off ? `, mostly because it is on the ${esc(off.l)}` : ''}.`) : mainCause === 'frequency' ? `buyers ${d < 0 ? 'order it less often' : 'order it more often'}.` : `${d < 0 ? 'smaller' : 'bigger'} orders from the same buyers.${lpTxt}`;
    const act = steady ? '' : mainCause === 'stock' ? `<button type="button" class="btn xs" data-act="modal" data-n="pb2Ops" data-id="${(x.oo[0] || {}).k ? x.oo[0].k.id : ''}" ${trk('flag', (x.oo[0] || { k: {} }).k.id || '', 'Flagged the stock-out to store ops')}>${ic('flag', 13)}Flag to store ops</button>`
      : d < 0 && lTop && (lTop[0] === 'stock') ? `<button type="button" class="btn xs" data-act="modal" data-n="pb2Ops" data-id="${(x.oo[0] || { k: {} }).k.id || ''}" ${trk('flag', (k || {}).id || '', 'Flagged the stock-out to store ops')}>${ic('flag', 13)}Flag to store ops</button>`
      : d < 0 && LP.length ? (() => { const sIds = P.uniq(LP.filter((y) => y.se).map((y) => y.se.id)).slice(0, 10); return `<button type="button" class="btn xs" data-act="nudge" data-ses="${sIds.join(',')}" data-text="${esc(`Some of your customers who used to buy ${G.name} haven't reordered. The list is in your plan; please check with them on your next visits.`)}" ${trk('nudge', (k || {}).id || '', `Nudged ${sIds.length} SEs about lapsed buyers of ${G.name}`)}>${ic('send', 13)}Nudge ${sIds.length} SEs</button>`; })()
      : d < 0 && mainCause === 'buyers' && ids.length ? `<button type="button" class="btn xs" data-act="nudge" data-ses="${ids.join(',')}" data-text="${esc(`Some of your customers stopped buying ${G.name}. Please pitch it on today's visits.`)}" ${trk('nudge', (k || {}).id || '', `Nudged ${ids.length} SEs about ${G.name}`)}>${ic('send', 13)}Nudge ${ids.length} SEs</button>`
        : pushIds.length ? `<button type="button" class="btn xs" data-act="pb2Push" data-ids="${pushIds.slice(0, 15).join(',')}" ${trk('push', (k || {}).id || '', `Pushed ${G.name} to SEs’ pitch list`)}>${ic('megaphone', 13)}Push ${k ? 'this SKU' : 'SKUs'}</button>` : '';
    const ai = `<div class="ds-ai ai-sum pb2-ai" role="note">${P.ic('sparkle')}<span><b>${d < 0 ? '▼' : '▲'} ${K(Math.abs(d))}</b> ${esc(m.vs)}: ${why}</span>${act}</div>`;
    // KPIs: the four parts of the ₹
    const card = (l, icn, v, v0, fmt, foot) => { const c = P.chg(v, v0); return P.kpiCard({ l, icon: icn, href: '#/products2/' + encodeURIComponent(G.id), t: `${fmt(v)} · ${fmt(v0)} ${m.vs.replace('vs ', 'in ')}`, v: `${fmt(v)}<span class="c5-pkc">/ ${fmt(v0)}</span>`, foot: [foot || `<span class="${c == null ? '' : c >= 0 ? 'pb2-g' : 'pb2-r'}"><b class="num">${c == null ? '' : pcs(c)}</b> ${esc(m.vs)}</span>`] }); };
    const kp = `<div class="c5-row pb2-kpis">
      ${card('Retail GMV', 'chart', a.g1, a.g0, (v) => K(v))}
      ${(() => { const T = agg(ses); const sh1 = T.g1 ? a.g1 / T.g1 : 0, sh0 = T.g0 ? a.g0 / T.g0 : 0; const dp = (sh1 - sh0) * 100; return P.kpiCard({ l: 'Share of retail GMV', icon: 'layers', href: '#/products2/' + encodeURIComponent(G.id), t: `${P.pct(sh1, 1)} of retail GMV · ${P.pct(sh0, 1)} ${m.vs.replace('vs ', 'in ')}`, v: `${P.pct(sh1, 1)}`, foot: [`<span class="${Math.abs(dp) < 0.05 ? '' : dp > 0 ? 'pb2-g' : 'pb2-r'}">${Math.abs(dp) < 0.05 ? 'Same share as' : `<b class="num">${P.pct(sh0, 1)}</b>`} ${esc(m.vs).replace(/^vs /, 'in ')}</span>`] }); })()}
      ${card('Buying Customers', 'users', Math.round(a.c1), Math.round(a.c0), (v) => P.num(v))}
      ${card('Orders', 'cart', Math.round(a.o1), Math.round(a.o0), (v) => P.num(v))}</div>`;
    // daily
    const sd = series(ses, G.pred); const sall = series(ses); const dd = Array.from({ length: DN }, (_, i) => DN - 1 - i); const shOn = S.dsh === 'sh';
    const shr = (q) => (sall[q] ? sd[q] / sall[q] : 0); const avgSh = P.sum(dd, (q) => sd[q]) / Math.max(1, P.sum(dd, (q) => sall[q]));
    // 20 Nov user: "how much percent is that category sold daily from all products" → a switch to each day's share (one axis per chart, never two)
    const daily = `<section class="cc5 pb2-card">${hd('Daily sales', seg('pb3Dsh', [['rs', 'Retail GMV'], ['sh', 'Share of retail GMV']], shOn ? 'sh' : 'rs', 'Show'))}<p class="pb3-sub">${shOn ? `<span>On average <b class="num">${P.pct(avgSh, 1)}</b> of all retail GMV each day, last ${DN} days</span>` : `<span>Over the last ${DN} days it sold <b class="num">${K(P.sum(dd, (q) => sd[q]))}</b>, <b class="num">${P.pct(avgSh, 1)}</b> of all retail GMV</span>`}</p>${capChart(dd.map((q) => ({ l: q === 0 ? 'Today' : dLblS(q), tl: q === 0 ? 'Today till ' + D.nowL : dLblL(q), v: shOn ? shr(q) * 100 : sd[q], c: q === 0 || isSun(q) ? P.CHART.secondary : P.CHART.primary, tt: [['Retail GMV', K(sd[q])], ['Share of all sales', P.pct(shr(q), 1)], ['All products', K(sall[q])]] })), { fmt: shOn ? (v) => v.toFixed(v < 10 && v % 1 ? 1 : 0) + '%' : (v) => K(v), label: shOn ? 'Daily share of all retail GMV, last 15 days' : 'Daily retail GMV, last 15 days' })}</section>`;
    // what's inside (groups only)
    let inside = '';
    if (G.child || G.kind === 'sku') {
      const allSku = !G.child || S.inT === 'sku'; const lvl = allSku ? 'sku' : G.child; const n = ses.length;
      const keys = lvl === 'sub' ? P.uniq(ksIn.map((q) => q.sub)) : lvl === 'brand' ? P.uniq(ksIn.map((q) => q.brand)) : ksIn.map((q) => q.id);
      const rows = keys.map((v) => { const pr = lvl === 'sub' ? (q) => G.pred(q) && q.sub === v : lvl === 'brand' ? (q) => G.pred(q) && q.brand === v : (q) => q.id === v; const b = agg(ses, pr); const kk = lvl === 'sku' ? D.skuById[v] : null;
        return { id: v, name: kk ? kk.name : v, kk, b, gmv: b.g1, chg: b.g1 - b.g0, cust: b.c1, ord: b.o1, poc: b.p1, href: itemHref(lvl === 'sku' ? 'sku' : lvl, v) }; });
      const rk = S.irk || 'gmv'; const sk = rk === 'drop' || rk === 'gain' ? 'chg' : rk; const tid = 'pb3-in-' + G.id + '-' + lvl;
      const cols = [{ k: 'name', l: { sub: 'Sub-category', brand: 'Brand', sku: 'SKU' }[lvl], v: (r) => r.name, r: (r) => (r.kk ? `<span class="pb2-pn">${thumb(r.kk)}<span class="pb2-pnt"><b class="pb2-nm">${esc(r.name)}</b><span class="pb2-sub"><span class="pb3-code">${esc(skuCode(r.kk))}</span> · ${esc(r.kk.brand)}${offChip(r.kk)}</span></span></span>` : `<b class="pb2-nm">${esc(r.name)}</b>`) },
        { k: 'cust', l: 'Customers', num: 1, r: (r) => `${P.num(Math.round(r.cust))}${dq(r.cust, r.b.c0)}` }, { k: 'ord', l: 'Orders', num: 1, r: (r) => `${P.num(Math.round(r.ord))}${dq(r.ord, r.b.o0)}` },
        { k: 'gmv', l: 'Retail GMV', num: 1, r: (r) => `${K(r.gmv)}${dq(r.gmv, r.b.g0, 1)}` }, { k: 'chg', l: '₹ Change', num: 1, r: (r) => dRs(r.chg) },
        { k: 'poc', l: 'SEs selling', num: 1, tip: 'SEs whose onboarded customers bought it (onboarded by)', r: (r) => `${xy(r.b.p1, n)}${dq(r.b.p1, r.b.p0)}` }];
      const foot = () => `<tr class="pb3-ttot"><td><b>Total</b></td><td class="num">${P.num(Math.round(a.c1))}${dq(a.c1, a.c0)}</td><td class="num">${P.num(Math.round(a.o1))}${dq(a.o1, a.o0)}</td><td class="num">${K(a.g1)}${dq(a.g1, a.g0, 1)}</td><td class="num">${dRs(a.g1 - a.g0)}</td><td class="num">${xy(a.p1, n)}</td></tr>`;
      const srch = allSku ? `<label class="tsearch pb3-srch">${ic('search', 15)}<span class="sr">Search</span><input id="tq-${tid}" data-in="tq" data-t="${tid}" value="${esc((P.S.t[tid] || {}).q || '')}" placeholder="Search name or SKU code"></label>` : '';
      const tabs = G.child ? seg('pb3InT', [['lvl', { sub: 'Sub-categories', brand: 'Brands', sku: 'Products' }[G.child]], ['sku', 'All SKUs']], allSku ? 'sku' : 'lvl', 'Show') : '';
      const ctl = `${srch}${tabs}${P.ddF('pb3irk', 'Rank by', [['gmv', 'Retail GMV'], ['cust', 'Customers'], ['ord', 'Orders'], ['poc', 'SEs selling'], ['drop', 'Biggest Drop'], ['gain', 'Biggest Gain']], rk, 'pb3Irk')}`;
      inside = G.kind === 'sku' ? '' : `${allSku ? '' : mixCard5(G, rows)}<section class="cc5 pb2-card">${hd(allSku ? 'All SKUs' : { sub: 'Sub-categories', brand: 'Brands', sku: 'Products' }[G.child], ctl)}${P.table({ id: tid, rows, cols, noun: allSku ? 'SKUs' : 'rows', pageSize: 10, noCols: true, export: false, bar: false, sort: { k: sk, d: rk === 'drop' ? 1 : -1 }, search: allSku ? (r) => `${r.name} ${r.kk ? r.kk.brand + ' ' + skuCode(r.kk) : ''}` : null, foot, rowGo: (r) => r.href })}</section>`;
    }
    // product page: what it's bought with, and how often it is in new customers' first orders
    let basket = '';
    if (k) { const bw = boughtWith(k, ses); const fo = firstOrders(ses); const inFo = fo.cnt[k.id] || 0;
      const li = (x) => `<div class="c5-li pb2-li">${thumb(x.k)}<a class="c5-li-m" href="#/products2/${x.k.id}"><b>${esc(x.k.name)}</b><span>${esc(x.k.brand)}${offChip(x.k)}</span></a><span class="c5-li-r pb3-lv"><b class="num">${P.pct(x.sh, 0)}</b><small>of its orders</small></span></div>`;
      basket = `<section class="cc5 pb2-card">${hd('Bought With It')}<p class="pb3-sub">In the last 45 days · ${plural(bw.n, 'order')} with ${esc(k.name)}</p><div class="pb2-list">${bw.top.map(li).join('') || '<p class="pb2-none">Not enough orders yet</p>'}</div></section>`; void inFo; } // 20 Nov comment: New Customers card removed
    // where: dark stores · SEs
    const stores = P.uniq(ses.map((s) => s.store)); const oosSt = new Set(x.oo.map((y) => y.st));
    const stRows = stores.map((id) => { const b = agg(ses.filter((s) => s.store === id), G.pred); return { id, b, oos: oosSt.has(id) }; }).sort((p, q) => (q.oos - p.oos) || ((p.b.g1 - p.b.g0) - (q.b.g1 - q.b.g0)));
    const smx = Math.max(1, ...stRows.map((r) => Math.max(r.b.g1, r.b.g0)));
    // 20 Nov user ("not consistent"): same row as Who Sells It Most: tile, name / city, ₹ and change on the right
    const stL = (S.allStk ? stRows : stRows.slice(0, 6)).map((r) => { const c = P.chg(r.b.g1, r.b.g0); const t = r.oos ? ['Out of stock', 'pb2-r'] : c != null && c <= -0.1 ? [`Down ${Math.round(-c * 100)}%`, 'pb2-r'] : c != null && c >= 0.05 ? [`Up ${Math.round(c * 100)}%`, 'pb2-g'] : ['Steady', ''];
      return `<div class="c5-li pb2-li" title="${esc(`${K(r.b.g1)} · ${K(r.b.g0)} ${m.vs.replace('vs ', 'in ')}`)}"><span class="pb3-sti">${ic('pin', 16)}</span><span class="c5-li-m"><b>${esc(stN(r.id))}</b><span>${esc(cityN((D.storeById[r.id] || {}).city))}</span></span><span class="c5-li-r pb3-lv"><b class="num">${K(r.b.g1)}</b><small class="${t[1]}">${t[0]}</small></span></div>`; }).join('');
    const seL = stopSes.slice(0, 8).map((y) => `<div class="c5-li pb2-li">${P.av(y.s.name, y.s.photo, 'sm')}<button type="button" class="c5-li-m pb2-lb" data-act="drawer" data-n="pb3Cust" data-se="${y.s.id}" data-id="${esc(G.id)}"><b>${esc(y.s.name)}</b><span>${esc(stN(y.s.store))}</span></button><span class="c5-li-r pb2-a">${y.stop} lost</span><span class="pb2-acts">${ibtn('call', 'phone', 'Call ' + y.s.name, { se: y.s.id })}<button type="button" class="pb2-ib" data-act="nudge" data-ses="${y.s.id}" data-text="${esc(`${y.stop} of your customers stopped buying ${G.name}. Please pitch it to them on today's visits.`)}" ${trk('nudge', (k || {}).id || '', `Nudged ${y.s.name} about ${G.name}`)} aria-label="Nudge ${esc(y.s.name)}" title="Nudge ${esc(y.s.name)}">${ic('send', 15)}</button></span></div>`).join('') || '<p class="pb2-none">No SE lost buyers here.</p>';
    const top = bySe.filter((y) => y.b.g1 > 0).sort((p, q) => q.b.g1 - p.b.g1).slice(0, 6); const tv = a.g1 || 1;
    const topL = top.map((y) => `<div class="c5-li pb2-li">${P.av(y.s.name, y.s.photo, 'sm')}<button type="button" class="c5-li-m pb2-lb" data-act="drawer" data-n="pb3Cust" data-se="${y.s.id}" data-id="${esc(G.id)}"><b>${esc(y.s.name)}</b><span>${esc(stN(y.s.store))}</span></button><span class="c5-li-r pb3-lv"><b class="num">${K(y.b.g1)}</b><small>${P.pct(y.b.g1 / tv, 0)} of it</small></span></div>`).join('') || '<p class="pb2-none">No sales yet</p>';
    const where = `<div class="pb2-two pb3-pair"><section class="cc5 pb2-card">${hd('By Dark Store')}<div class="pb2-list">${stL}</div>${stRows.length > 6 ? `<button type="button" class="pb2-va" data-act="pb2AllStk">${S.allStk ? 'Show Less' : `View All ${stRows.length}`}</button>` : ''}</section>
      <section class="cc5 pb2-card">${hd('Who Sells It Most')}<div class="pb2-list">${topL}</div></section></div>`; void seL;
    return `<div class="pb2 pb3">${ai}${kp}<div class="pb2-two">${diagCard(G, ses)}${daily}</div>${lapsedCard(G, ses)}${inside}${where}</div>`; void basket; // 20 Nov comments: Bought With It and New Customers removed
  }
  // SE → customers for this item: buying now · stopped · never bought (from the SE's book; each opens the customer)
  P.drawers.pb3Cust = (o) => { const s0 = D.seById[o.se]; const G = itemOf(o.id); if (!s0 || !G) return { title: 'Not available', body: P.empty('Not available', '') };
    const L = lapsed(G, [s0]); const buy = {}; lines([s0]).filter((x) => x.daysAgo < 10 && x.lines.some((l) => { const q = D.skuById[l.sku]; return q && G.pred(q); })).forEach((x) => { if (!buy[x.mech] || x.daysAgo < buy[x.mech].daysAgo) buy[x.mech] = x; });
    const mById = (id) => (D.mechById && D.mechById[id]) || D.mechanics.find((y) => y.id === id); const B = Object.values(buy).map((x) => ({ m: mById(x.mech), d: x.daysAgo })).filter((y) => y.m);
    const sec = (t, n, rows) => (n ? `<div class="pb3-cg"><h4>${esc(t)} <span>${n}</span></h4><div class="pb2-dl">${rows}</div></div>` : '');
    return { title: `${esc(G.name)} · ${esc(s0.name)}`, sub: `${esc(stN(s0.store))} · from orders in the last 45 days`,
      body: sec("Haven't reordered", L.length, L.map((x) => `<a class="pb2-dli" href="${P.L.mech(x.m.id)}"><span><b>${esc(x.m.name)}</b><span class="pb2-sub">Last bought ${esc(dLbl(x.last))} · ${esc(x.ev)}</span></span>${pill(RSN[x.r][0], RSN[x.r][1])}</a>`).join(''))
        + sec('Bought in the last 10 days', B.length, B.map((y) => `<a class="pb2-dli" href="${P.L.mech(y.m.id)}"><span><b>${esc(y.m.name)}</b><span class="pb2-sub">Bought ${y.d === 0 ? 'today' : esc(dLbl(y.d))}</span></span>${pill('Buying', 'pos')}</a>`).join('')) || P.empty('No orders with it in 45 days', ''),
      foot: `<span class="sp"></span><button type="button" class="btn" data-act="call" data-se="${s0.id}">${ic('phone', 14)}Call</button>${L.length ? `<button type="button" class="btn primary" data-act="nudge" data-ses="${s0.id}" data-text="${esc(`These customers used to buy ${G.name} and haven't reordered: ${L.slice(0, 5).map((x) => x.m.name).join(', ')}${L.length > 5 ? ' and others' : ''}. Please check with them on your next visits.`)}" ${trk('nudge', (G.k || {}).id || '', `Nudged ${s0.name} about ${L.length} lapsed buyers`)}>${ic('send', 14)}Nudge ${esc(first(s0))}</button>` : ''}` }; };
  P.A.pb3Bs = (d) => { S.bs = d.v; };
  P.A.pb3InT = (d) => { S.inT = d.v; };
  P.C.pb3Irk = (v) => { S.irk = v; Object.keys(P.S.t).forEach((t) => { if (t.startsWith('pb3-in-')) { P.S.t[t].s = v === 'drop' || v === 'gain' ? 'chg' : v; P.S.t[t].d = v === 'drop' ? 1 : -1; P.S.t[t].p = 0; } }); };
  P.A.pb3Next = (d) => { const x = D.pbActs.find((y) => y.id === d.id); const k = x && D.skuById[x.item]; const se = k ? ses4(k) : null; if (se) P.A.call({ se: se.id }); return false; };
  const ses4 = (k) => { const MD = model(S.mode); return scopeSes().map((s) => ({ s, d: MD[s.id].K[k.id].b1 - MD[s.id].K[k.id].b0 })).sort((p, q) => p.d - q.d)[0]?.s; };

  /* ===== 20 Nov (from Category Brand Pulse, round 2): SKU codes · ₹ drop / gain chips · KAM line · high-attention rule · bought together · first orders · custom range ===== */
  const skuCode = (k) => k.code || ('TW' + String(k.id).replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 7) + String(SKUS().indexOf(k) + 20).padStart(3, '0'));
  /* 30 Nov user: on a category, which sub-category sells the most; on a sub-category, which brand · one donut with a legend */
  function mixCard5(G, rows) {
    const xs = rows.filter((r) => r.gmv > 0).sort((a, b) => b.gmv - a.gmv); const tot = P.sum(xs, 'gmv'); if (!tot || xs.length < 2) return '';
    const PAL = ['#2450a3', '#5aa9e6', '#8a63d2', '#e2a400', '#c9d0dc']; const top = xs.slice(0, 4); const rest = xs.slice(4);
    const segs = top.map((r, i) => ({ l: r.name, v: r.gmv, c: PAL[i], href: r.href })).concat(rest.length ? [{ l: `Others (${rest.length})`, v: P.sum(rest, 'gmv'), c: PAL[4] }] : []);
    const R = 54, C = 2 * Math.PI * R; let off = 0;
    const arcs = segs.map((x) => { const len = Math.max(0, x.v / tot * C - 2); const a = `<circle cx="70" cy="70" r="${R}" fill="none" stroke="${x.c}" stroke-width="18" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 70 70)"><title>${esc(x.l)}: ${K(x.v)} (${P.pct(x.v / tot)})</title></circle>`; off += x.v / tot * C; return a; }).join('');
    const what = G.child === 'brand' ? 'brand' : 'sub-category';
    const lead = `<b>${esc(segs[0].l)}</b> sells the most: ${P.pct(segs[0].v / tot)} of ${esc(G.name)} sales.`;
    return `<section class="cc5 pb2-card pb3-mix5">${hd(`Which ${what} sells the most`, `<span class="pb3-aitx">${ic('sparkle', 14)}<span>${lead}</span></span>`)}<div class="pb3-mx5"><svg viewBox="0 0 140 140" width="150" height="150" role="img" aria-label="Share of ${esc(G.name)} sales by ${what}">${arcs}<text x="70" y="66" text-anchor="middle" class="pb3-mx5c">${K(tot)}</text><text x="70" y="84" text-anchor="middle" class="pb3-mx5s">total</text></svg>
      <div class="pb3-mx5l">${segs.map((x) => `${x.href ? `<a href="${x.href}"` : '<div'} class="pb3-mx5r"><i style="background:${x.c}"></i><span>${esc(x.l)}</span><b class="num">${P.pct(x.v / tot)}</b><em class="num">${K(x.v)}</em>${x.href ? '</a>' : '</div>'}`).join('')}</div></div></section>`;
  }
  function moveChips(rows, href) {
    const nz = M().noise; const dr = rows.filter((r) => r.chg <= -nz * 0.5).sort((a, b) => a.chg - b.chg).slice(0, 4); const gn = rows.filter((r) => r.chg >= nz * 0.5).sort((a, b) => b.chg - a.chg).slice(0, 4); // same count both sides (20 Nov: consistent)
    if (!dr.length && !gn.length) return '';
    const chip = (r) => `<a class="pb3-mc2 ${r.chg < 0 ? 'dn' : 'up'}" href="${href(r)}"><span>${esc(r.name)}</span><b class="num">${r.chg < 0 ? '−' : '+'}${K(Math.abs(r.chg))}</b></a>`;
    // 20 Nov user ("no structure"): two labelled lists side by side
    const box = (t, xs) => `<div class="pb3-mvb"><h4>${t}</h4>${xs.length ? xs.map(chip).join('') : '<p class="pb3-mvn">None above the usual day to day swing</p>'}</div>`;
    return `<div class="pb3-chips pb3-mv2">${box('Biggest ₹ Drops', dr)}${box('Biggest ₹ Gains', gn)}</div>`;
  }
  // KAM: parent orders above ₹50,000 are kept out of retail GMV (as in the client tool); one muted line
  const winDays = () => ({ today: [0, 0], yday: [1, 1], l7: [0, 6], week: [0, (D.now.getDay() + 6) % 7], mtd: [0, Math.max(0, D.now.getDate() - 1)], lm: [D.now.getDate(), D.now.getDate() + new Date(D.now.getFullYear(), D.now.getMonth(), 0).getDate() - 1], rng: [(S.rng || {}).a || 0, (S.rng || {}).b || 0] })[M().cur] || [0, 0];
  function kamLine(ses) {
    const ids = new Set(ses.map((s) => s.id)); const [a, b] = winDays();
    const xs = (D.orders || []).filter((o) => o.kam && ids.has(o.se) && o.daysAgo >= a && o.daysAgo <= b);
    return `<p class="pb3-kam">${ic('info', 13)}<span>KAM orders (parent orders above ₹50,000) are kept out of the retail numbers above: <b class="num">${K(P.sum(xs, 'amount'))}</b> · ${plural(xs.length, 'order')} · ${esc(M().per)}.</span></p>`;
  }
  // one high-attention rule (data.js had another): out of stock somewhere, or down 15%+ (₹ above the noise floor), or Partnr growing under 2%
  function attention(ses) {
    // three separate problems, each with its own number and action: out of stock · falling (15%+ and above the ₹ noise floor) · on an offer few customers take (under 2%)
    const nz = M().noise; const all0 = agg(ses); return SKUS().map((k) => { const a = agg(ses, (q) => q.id === k.id); const c = a.g0 ? a.g1 / a.g0 - 1 : 0; const oo = oosIn({ pred: (q) => q.id === k.id }, ses);
      const pen = all0.c1 ? a.c1 / all0.c1 : 0; const st = P.uniq(oo.map((x) => x.st));
      const type = st.length ? 'stock' : a.g0 - a.g1 >= nz && c <= -0.15 ? 'fall' : offerOf(k) && pen < 0.02 ? 'offer' : '';
      return type ? { k, a, c, pen, st, type, sev: type === 'stock' ? 3 : type === 'fall' ? 2 : 1 } : null; }).filter(Boolean).sort((p, q) => q.sev - p.sev || p.c - q.c);
  }
  function attCard(ses) {
    const xs = attention(ses); const G3 = [['stock', 'Out of stock', 2], ['fall', 'Falling 15% or more', 3], ['offer', 'On an offer, few customers buy it', 2]];
    const btn = (x) => (x.type === 'stock' ? `<button type="button" class="btn xs" data-act="modal" data-n="pb2Ops" data-id="${x.k.id}" ${trk('flag', x.k.id, 'Flagged the stock-out to store ops')}>${ic('flag', 13)}Flag to store ops</button>`
      : offerOf(x.k) ? `<button type="button" class="btn xs" data-act="pb2Push" data-id="${x.k.id}" ${trk('push', x.k.id, 'Pushed to SEs’ pitch list')}>${ic('megaphone', 13)}Push to SEs</button>`
        : `<a class="btn xs" href="#/products2/${x.k.id}">See why${ic('right', 13)}</a>`);
    const val = (x) => (x.type === 'stock' ? `<b class="num pb2-r">${x.st.length}</b><small>${x.st.length === 1 ? 'store' : 'stores'}</small>` : x.type === 'fall' ? `<b class="num pb2-r">▼ ${Math.round(-x.c * 100)}%</b><small>−${K(x.a.g0 - x.a.g1)}</small>` : `<b class="num pb2-a">${P.pct(x.pen, 1)}</b><small>of customers</small>`);
    const sub = (x) => (x.type === 'stock' ? x.st.map((s) => stN(s)).join(', ') : x.type === 'offer' ? `On ${offerOf(x.k).l}` : `${esc(catOf(x.k))}${offerOf(x.k) ? ` · on ${offerOf(x.k).l}` : ''}`);
    const body = G3.map(([t, l, n]) => { const g = xs.filter((x) => x.type === t).slice(0, n); return g.length ? `<div class="pb3-atg"><em>${esc(l)}</em>${g.map((x) => `<div class="c5-li pb2-li pb3-atr">${thumb(x.k)}<a class="c5-li-m" href="#/products2/${x.k.id}"><b>${esc(x.k.name)}</b><span>${esc(sub(x))}</span></a><span class="c5-li-r pb3-lv">${val(x)}</span><span class="pb3-atb">${btn(x)}</span></div>`).join('')}</div>` : ''; }).join('');
    return body || '<p class="pb2-none">Nothing needs attention: no stock-outs, nothing down 15% or more.</p>';
  }

  // order lines (last 45 days, KAM left out) for the SEs in view
  function lines(ses) { const ids = new Set(ses.map((s) => s.id)); return (D.orders || []).filter((o) => !o.kam && o.status !== 'Cancelled' && ids.has(o.se) && o.lines && o.lines.length); }
  function boughtWith(k, ses) {
    const os = lines(ses).filter((o) => o.lines.some((l) => l.sku === k.id)); const cnt = {};
    os.forEach((o) => P.uniq(o.lines.map((l) => l.sku)).forEach((id) => { if (id !== k.id && D.skuById[id]) cnt[id] = (cnt[id] || 0) + 1; }));
    return { n: os.length, top: Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, c]) => ({ k: D.skuById[id], c, sh: os.length ? c / os.length : 0 })) };
  }
  // first orders: each customer's earliest order in the window; "new" = customers onboarded in the last 45 days (life = new)
  function firstOrders(ses) {
    const by = {}; lines(ses).forEach((o) => { const m = (D.mechById || {})[o.mech] || D.mechanics.find((x) => x.id === o.mech); if (!m || m.life !== 'new') return; if (!by[o.mech] || o.daysAgo > by[o.mech].daysAgo) by[o.mech] = o; });
    const fos = Object.values(by); const cnt = {}; fos.forEach((o) => P.uniq(o.lines.map((l) => l.sku)).forEach((id) => { cnt[id] = (cnt[id] || 0) + 1; }));
    return { n: fos.length, cnt };
  }
  // custom range (client tool: Range from / to + Apply). The window and the same number of days just before it.
  function setRange(a, b) {
    const n = b - a + 1; S.rng = { a, b, n };
    D.ses.forEach((s) => { const per = (src, f) => (s.p[src][f] || 0) / 7 * n; const mk = (src, f) => { const o = {}; Object.keys(s.p.l7).forEach((x) => { o[x] = per(src, x) * f; }); return o; };
      s.p.rng = mk('l7', 0.92 + (R1('rg' + a + b + s.id) * 0.16)); s.p.rngp = mk('l7prev', 1); });
    const L = (d) => dAgo(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); const L2 = (d) => dAgo(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    MK.rng = { cur: 'rng', cmp: 'rngp', L: 2, l: `${L(b)} to ${L(a)}`, per: `${L(b)} to ${L(a)}`, vs: `vs ${L2(b + n)} to ${L2(a + n)}`, noise: 1000 * Math.min(5, Math.max(1.5, n / 2)), daily: n === 1, tg: 'range', k: () => n / D.monthDays };
    delete CACHE.rng; S.mode = 'rng';
  }

  /* ===== 20 Nov user: "All Products should be a different tab, with easy, organised categories". Left: super category → sub-category
     (with each one's ₹ and change); right: the products in the selection, with a brand filter, search, rank, totals. ===== */
  function allTab(ses, G) {
    const sel = !G ? { t: 'all', v: '' } : G.kind === 'cat' ? { t: 'cat', v: G.name } : G.kind === 'sub' ? { t: 'sub', v: G.raw, p: CAT_OF_SUB[G.raw] || 'Other' } : G.kind === 'sku' ? { t: 'sku', v: G.k.sub, p: catOf(G.k) } : { t: 'x', v: '' };
    const n = ses.length; const inSel = () => true;
    const brand = S.cb && SKUS().some((k) => inSel(k) && k.brand === S.cb) ? S.cb : '';
    const pred = (k) => inSel(k) && (!brand || k.brand === brand);
    const totAll = agg(ses);
    // left: the category tree
    const node = (lbl, a, on, href, cls, cnt) => `<a class="pb3-tn ${cls || ''} ${on ? 'on' : ''}" href="${href}" ${on ? 'aria-current="page"' : ''}><span class="n">${esc(lbl)}</span><span class="c">${cnt}</span><span class="v num">${K(a.g1)}</span>${dq(a.g1, a.g0, 1)}</a>`;
    const subs0 = (ks) => P.uniq(ks.map((k) => k.sub)).length;
    const anyOpen = CATL().some((c) => { const co = S.copen || {}; return subs0(SKUS().filter((k) => catOf(k) === c)) > 1 && (c in co ? co[c] : (sel.v === c || sel.p === c)); });
    const tgl = `<button type="button" class="btn sm ghost" data-act="pb3TwAll" data-v="${anyOpen ? 0 : 1}">${anyOpen ? 'Collapse All' : 'Expand All'}</button>`;
    const tree = `<nav class="pb3-tree" aria-label="Categories"><div class="pb3-tr2"><span class="pb3-tw"></span>${node('All products', totAll, sel.t === 'all', '#/products2?tab=all', 'allp', SKUS().length)}</div>${CATL().map((c) => {
      const ks = SKUS().filter((k) => catOf(k) === c); const co = S.copen || {}; const open = c in co ? co[c] : (sel.v === c || sel.p === c); const many = subs0(ks) > 1;
      const subs = P.uniq(ks.map((k) => k.sub)).map((x) => ({ x, a: agg(ses, (k) => k.sub === x), c: ks.filter((k) => k.sub === x).length })).sort((p, q) => q.a.g1 - p.a.g1);
      const tw = many ? `<button type="button" class="pb3-tw ${open ? 'open' : ''}" data-act="pb3Tw" data-v="${esc(c)}" aria-expanded="${!!open}" aria-label="${open ? 'Collapse' : 'Expand'} ${esc(c)}">${ic('down', 14)}</button>` : '<span class="pb3-tw"></span>';
      return `<div class="pb3-tg ${open && many ? 'open' : ''}"><div class="pb3-tr2">${tw}${node(c, agg(ses, (k) => catOf(k) === c), (sel.t === 'cat' && sel.v === c) || (!many && sel.p === c), itemHref('cat', c), 'sup', ks.length)}</div>${open && subs.length > 1 ? `<div class="pb3-tk">${subs.map((y) => node(subN(y.x), y.a, (sel.t === 'sub' || sel.t === 'sku') && sel.v === y.x, itemHref('sub', y.x), 'sub', y.c)).join('')}</div>` : ''}</div>`; }).join('')}</nav>`;
    // right: the products in the selection
    const ks = SKUS().filter(pred); const tot = agg(ses, pred);
    const rows = ks.map((k) => { const a = agg(ses, (q) => q.id === k.id); return { id: k.id, k, name: k.name, a, gmv: a.g1, chg: a.g1 - a.g0, cust: a.c1, ord: a.o1, poc: a.p1, share: tot.g1 ? a.g1 / tot.g1 : 0 }; });
    const rk = S.ark || 'gmv'; const sk = rk === 'drop' || rk === 'gain' ? 'chg' : rk; const tid = 'pb3-all';
    const cols = [
      { k: 'name', l: 'Product', v: (r) => r.name, r: (r) => `<span class="pb2-pn">${thumb(r.k)}<span class="pb2-pnt"><b class="pb2-nm" title="${esc(skuCode(r.k))}">${esc(r.name)}</b><span class="pb2-sub">${esc(r.k.brand)} · ${esc(r.k.sub)}</span></span></span>` },
      { k: 'off', l: 'Offer', nosort: 1, r: (r) => offChip(r.k).replace(/^\s+/, '') || '<span class="muted">None</span>' },
      { k: 'cust', l: 'Customers', num: 1, r: (r) => `${P.num(Math.round(r.cust))}${dq(r.cust, r.a.c0)}` },
      { k: 'ord', l: 'Orders', num: 1, r: (r) => `${P.num(Math.round(r.ord))}${dq(r.ord, r.a.o0)}` },
      { k: 'gmv', l: 'Retail GMV', num: 1, r: (r) => `${K(r.gmv)}${dq(r.gmv, r.a.g0, 1)}` },
      { k: 'chg', l: '₹ Change', num: 1, hide: 1, r: (r) => dRs(r.chg) },
      { k: 'poc', l: 'SEs selling', num: 1, tip: 'SEs whose onboarded customers bought it (onboarded by)', r: (r) => xy(r.a.p1, n) },
      { k: 'share', l: 'Share', num: 1, tip: 'Share of the selection’s retail GMV', r: (r) => `<span class="pb3-gs"><span>${P.pct(r.share, 1)}</span><i style="width:${Math.max(2, Math.min(60, r.share * 120)).toFixed(0)}px"></i></span>` },
    ];
    const foot = () => `<tr class="pb3-ttot"><td><b>Total</b></td><td></td><td class="num">${P.num(Math.round(tot.c1))}${dq(tot.c1, tot.c0)}</td><td class="num">${P.num(Math.round(tot.o1))}${dq(tot.o1, tot.o0)}</td><td class="num">${K(tot.g1)}${dq(tot.g1, tot.g0, 1)}</td><td class="num">${xy(tot.p1, n)}</td><td class="num">100%</td></tr>`;
    const crumbs = [['All products', 'data-act="pb3Cs" data-t="all"']].concat(sel.t === 'cat' ? [[sel.v, '']] : sel.t === 'sub' ? [[sel.p, `data-act="pb3Cs" data-t="cat" data-v="${esc(sel.p)}"`], [sel.v, '']] : []);
    const crumb = `<nav class="pb3-acr">${crumbs.map(([l, at], i) => (i < crumbs.length - 1 ? `<button type="button" ${at}>${esc(l)}</button><i>›</i>` : `<b>${esc(l)}</b>`)).join('')}</nav>${sel.t !== 'all' ? `<a class="btn sm pb3-opn" href="${itemHref(sel.t, sel.v)}">Open ${esc(sel.v)}${ic('right', 13)}</a>` : ''}`;
    const brands = P.uniq(SKUS().filter(inSel).map((k) => k.brand)).sort();
    const srch = `<label class="tsearch pb3-srch">${ic('search', 15)}<span class="sr">Search</span><input id="tq-${tid}" data-in="tq" data-t="${tid}" value="${esc((P.S.t[tid] || {}).q || '')}" placeholder="Search name, brand, SKU code"></label>`;
    const ctl = `${srch}${P.ddF('pb3cb', 'Brand', [['', 'All', '']].concat(brands.map((b) => [b, b, ''])), brand, 'pb3Cb', { on: !!brand })}${P.ddF('pb3ark', 'Rank by', [['gmv', 'Retail GMV'], ['cust', 'Customers'], ['ord', 'Orders'], ['poc', 'SEs selling'], ['drop', 'Biggest Drop'], ['gain', 'Biggest Gain']], rk, 'pb3Ark')}`;
    const st = (l, v, d) => `<div><span class="l">${l}</span><b class="num">${v}</b>${d || '<span class="pb2-d">&nbsp;</span>'}</div>`;
    void 0; const chips = `<div class="pb3-sm2">${st('Retail GMV', K(tot.g1), dq(tot.g1, tot.g0, 1))}${st('Customers', P.num(Math.round(tot.c1)), dq(tot.c1, tot.c0))}${st('Orders', P.num(Math.round(tot.o1)), dq(tot.o1, tot.o0))}${st('Products', ks.length)}</div>`;
    const tbl = P.table({ id: tid, rows, cols, noun: 'products', pageSize: 12, noCols: true, export: false, bar: false, sort: { k: sk, d: rk === 'drop' ? 1 : -1 }, search: (r) => `${r.name} ${r.k.brand} ${r.k.sub} ${skuCode(r.k)}`, foot, rowGo: (r) => '#/products2/' + r.id, empty: { t: 'No products here', s: 'Pick another category or clear the brand filter.' } });
    void chips; void crumb;
    const side = `<aside class="cc5 pb2-card pb3-side2">${hd('Categories')}${tree}</aside>`; void tgl; // 20 Nov comment: no Expand / Collapse All; each category has its own chevron
    if (G) {
      const cr = [['All products', '#/products2?tab=all']].concat(G.kind === 'sku' ? [[catOf(G.k), itemHref('cat', catOf(G.k))], [subN(G.k.sub), itemHref('sub', G.k.sub)]] : G.kind === 'sub' ? [[sel.p, itemHref('cat', sel.p)]] : []);
      const kind = { cat: 'Category', sub: 'Sub-category', sku: 'Product', brand: 'Brand', sup: 'Super category' }[G.kind] || '';
      const meta = G.kind === 'sku' ? `<span class="pb3-dk"><span class="pb3-code">${esc(skuCode(G.k))}</span> · ${esc(G.k.brand)}${offChip(G.k)}</span>` : ''; void kind; // 30 Nov user: no "Category" label beside the name
      const head = `<div class="pb3-dh"><nav class="pb3-acr">${cr.map(([l, h]) => `<a href="${h}">${esc(l)}</a>`).join('<i>›</i>')}</nav><div class="pb3-dt">${G.k ? thumb(G.k) : ''}<h2>${esc(G.name)}</h2>${G.partnr ? pChip : ''}${meta}</div></div>`;
      return `<div class="pb3-all">${side}<section class="pb3-det">${head}${itemPage(G, ses)}</section></div>`;
    }
    return `<div class="pb3-all">${side}<section class="cc5 pb2-card pb3-main2"><div class="pb3-ah"><nav class="pb3-acr"><b>All products</b></nav><div class="tbar pb3-tbar pb3-tbr">${ctl}</div></div>${tbl}</section></div>`; void kamLine; // 20 Nov comment: KAM line removed
  }
  P.A.pb3Cs = (d) => { S.cs = d.t === 'all' ? { t: 'all', v: '' } : { t: d.t, v: d.v, p: d.p }; S.cb = ''; S.copen = S.copen || {}; if (d.t === 'cat') S.copen[d.v] = true; if (P.S.t['pb3-all']) P.S.t['pb3-all'].p = 0; };
  P.A.pb3Tw = (d) => { const sel = S.cs || {}; S.copen = S.copen || {}; const cur = d.v in S.copen ? S.copen[d.v] : (sel.v === d.v || sel.p === d.v); S.copen[d.v] = !cur; };
  P.A.pb3TwAll = (d) => { S.copen = {}; CATL().forEach((c) => { S.copen[c] = d.v === '1'; }); };
  P.C.pb3Cb = (v) => { S.cb = v; if (P.S.t['pb3-all']) P.S.t['pb3-all'].p = 0; };
  P.C.pb3Ark = (v) => { S.ark = v; const t = P.S.t['pb3-all']; if (t) { t.s = v === 'drop' || v === 'gain' ? 'chg' : v; t.d = v === 'drop' ? 1 : -1; t.p = 0; } };

  /* ===== 20 Nov user: Category-wise and Brand-wise GMV, in our style. A pie can't show 15+ slices, so: one 100% share strip
     (the at-a-glance split) + top 8 as ranked bars with ₹ · share · change; the rest as "Others". Each row opens its page. ===== */
  function mixCard(ses, by) {
    const key = by === 'brand' ? (k) => k.brand : by === 'cat' ? catOf : (k) => k.sub; const kind = by === 'brand' ? 'brand' : by === 'cat' ? 'cat' : 'sub';
    const all = agg(ses); const tot = all.g1 || 1;
    const rows = P.uniq(SKUS().map(key)).map((v) => { const a = agg(ses, (k) => key(k) === v); return { v, a, p: SKUS().filter((k) => key(k) === v).every((k) => k.partnr) }; }).filter((r) => r.a.g1 > 0).sort((p, q) => q.a.g1 - p.a.g1);
    const top = rows.slice(0, 8); const rest = rows.slice(8); const oth = rest.length ? { v: `Others (${rest.length})`, a: { g1: P.sum(rest, (r) => r.a.g1), g0: P.sum(rest, (r) => r.a.g0) }, other: true } : null;
    // 23 Nov user ("how do I know what is in Others?"): every category / brand listed; the list scrolls inside the card
    const list = rows; void oth; const mx = Math.max(1, ...list.map((r) => r.a.g1));
    const CC = catCols(ses); const BPAL = P.CHART.cat.slice(1); let bi = 0; const BC = {}; rows.slice(0, 7).forEach((r) => { BC[r.v] = r.v === 'Partnr' ? P.CHART.primary : BPAL[bi++] || COTH; });
    const tone = (r) => (r.other ? COTH : by === 'cat' ? CC.col(r.v) : BC[r.v] || COTH); // 20 Nov user: brands in colour too
    /* 4 Dec user: shared chart components (C2 share bar + C3 ranked rows), blue ramp by size; Partnr navy on brands */
    const strip = P.shareBar({ label: `${by === 'brand' ? 'Brand' : 'Category'} share of retail GMV`, parts: list.map((r, i) => ({ l: r.v, v: r.a.g1, c: tone(r, i) })) });
    const rowsH = P.rankRows({ fmt: K, scroll: true, rows: list.map((r, i) => ({ l: r.v, v: r.a.g1, c: tone(r, i), share: r.a.g1 / tot, chg: r.a.g0 >= M().noise * 0.3 ? P.chg(r.a.g1, r.a.g0) : null, attr: `data-act="pb3Ai" data-id="${esc(kind + '~' + r.v)}" title="See why"` })) });
    const top3 = P.sum(list.filter((r) => !r.other).slice(0, 3), (r) => r.a.g1) / tot;
    return `<section class="cc5 pb2-card">${hd(by === 'brand' ? 'Brand Mix' : 'Category Mix', `<span class="pb3-t3" title="Share of retail GMV from the top 3 ${by === 'brand' ? 'brands' : 'categories'}"><b class="num">${P.pct(top3, 0)}</b><span>of sales from the top 3 ${by === 'brand' ? 'brands' : 'categories'}</span></span>`)}<p class="pb3-sub">Share of retail GMV</p>${strip}${rowsH}</section>`;
  }

  /* ===== 20 Nov user: "clicking each row should give me an AI insight". One pop-up for any category, sub-category or brand:
     what moved, where (city / dark store), which products, who stopped buying and why; then one action and a link to its page. Facts only. ===== */
  const insData = (m) => {
    const G = itemOf(m.id); const ses = scopeSes(); if (!G) return null;
    const a = agg(ses, G.pred); const d = a.g1 - a.g0; const c = a.g0 ? a.g1 / a.g0 - 1 : 0; const nz = M().noise;
    const byCity = P.uniq(ses.map((s) => s.city)).map((id) => { const b = agg(ses.filter((s) => s.city === id), G.pred); return { id, d: b.g1 - b.g0, c: b.g0 ? b.g1 / b.g0 - 1 : 0 }; }).sort((p, q) => p.d - q.d);
    const ks = SKUS().filter(G.pred).map((k) => { const b = agg(ses, (q) => q.id === k.id); return { k, d: b.g1 - b.g0, c: b.g0 ? b.g1 / b.g0 - 1 : 0 }; });
    const worstK = ks.slice().sort((p, q) => p.d - q.d)[0]; const bestK = ks.slice().sort((p, q) => q.d - p.d)[0];
    const LP = lapsed(G, ses); const sIds = P.uniq(LP.filter((y) => y.se).map((y) => y.se.id)).slice(0, 10);
    const pts = [];
    pts.push(`<b>${K(a.g1)}</b> ${esc(M().per)}, <b class="${d < 0 ? 'pb2-r' : 'pb2-g'}">${d < 0 ? '▼' : '▲'} ${Math.round(Math.abs(c) * 100)}%</b> ${esc(M().vs)}.`);
    if (Math.abs(d) >= nz * 0.3 && byCity.length > 1) { const w = d < 0 ? byCity[0] : byCity[byCity.length - 1]; pts.push(`${d < 0 ? 'Biggest fall' : 'Biggest rise'}: <b>${esc(cityN(w.id))}</b> (${w.d < 0 ? '−' : '+'}${K(Math.abs(w.d))}).`); }
    if (worstK && worstK.d <= -nz * 0.3 && G.kind !== 'sku') pts.push(`Falling most: <b>${esc(worstK.k.name)}</b> (${K(worstK.d)}).`);
    if (bestK && bestK.d >= nz * 0.3 && G.kind !== 'sku') pts.push(`Growing most: <b>${esc(bestK.k.name)}</b> (+${K(bestK.d)}).`);
    if (LP.length) pts.push(`<b>${plural(LP.length, 'regular buyer')}</b> haven’t reordered: ${esc(rLine(LP))}.`);
    const off = ks.filter((x) => offerOf(x.k)).map((x) => x.k.id);
    const act = LP.length && d < 0 ? `<button type="button" class="btn primary" data-act="nudge" data-ses="${sIds.join(',')}" data-text="${esc(`Some of your customers who used to buy ${G.name} haven't reordered. Please check with them on your next visits.`)}" ${trk('nudge', (G.k || {}).id || '', `Nudged ${sIds.length} SEs about ${G.name}`)}>${ic('send', 14)}Nudge ${sIds.length} SEs</button>`
      : off.length ? `<button type="button" class="btn primary" data-act="pb2Push" data-ids="${off.slice(0, 15).join(',')}" ${trk('push', (G.k || {}).id || '', `Pushed ${G.name} to SEs’ pitch list`)}>${ic('megaphone', 14)}Push to SEs</button>` : '';
    return { G, pts, act };
  };
  P.modals.pb3Ins = (m) => { const x = insData(m); if (!x) return { title: 'Not available', body: '' }; const G = x.G;
    return { title: `${esc(G.name)}`, sub: `${esc(G.sub)} · ${esc(M().per)}`, body: `<div class="pb3-insm">${ic('sparkle', 16)}<ul>${x.pts.map((p) => `<li>${p}</li>`).join('')}</ul></div>`,
      foot: `<a class="btn" href="${'#/products2/' + encodeURIComponent(G.id)}" data-act="close" data-w="modal">Open Its Page${ic('right', 14)}</a><span class="sp"></span>${x.act}` };
  };
  /* 20 Nov user: the row insight opens on the row itself, like the KPI ✦ insight: the row lifts, the page blurs, the insight sits under it */
  const aiClose = () => { const o = document.getElementById('kai-layer'); if (o) o.remove(); document.body.classList.remove('c5-spot-open'); };
  P.A.pb3Ai = (d, el) => {
    const x = insData(d); if (!x || typeof document === 'undefined' || !el || !el.closest) { P.S.modal = { n: 'pb3Ins', id: d.id }; return; }
    const row = el.closest('tr, .pb3-mxr'); if (!row) return false; aiClose();
    const isTr = row.tagName === 'TR'; const box = isTr ? row.closest('.pb3-mw') : null; const rr = row.getBoundingClientRect(); const br = box ? box.getBoundingClientRect() : rr;
    const r = { left: Math.max(rr.left, br.left), right: Math.min(rr.right, br.right), top: rr.top, bottom: rr.bottom }; r.width = r.right - r.left; r.height = r.bottom - r.top;
    const vw = window.innerWidth || 1440, vh = window.innerHeight || 900, gap = 10; const W = Math.min(460, vw - 24); const estH = 210; const below = r.bottom + gap + estH < vh - 8;
    const left = Math.max(12, Math.min(vw - W - 12, r.left)); const top = below ? r.bottom + gap : Math.max(12, r.top - gap - estH);
    const inner = isTr ? `<div class="pb3-spot pb3-geo" style="height:100%"><table class="pb3-m" style="width:${rr.width}px;margin-left:${rr.left - r.left}px"><colgroup>${[...row.children].map((c) => `<col style="width:${c.getBoundingClientRect().width}px">`).join('')}</colgroup><tbody>${row.outerHTML}</tbody></table></div>` : `<div class="pb3-spot pb3-mxl" style="height:100%">${row.outerHTML}</div>`;
    const G = x.G; const go = (h) => h.replace(/data-act="/, 'data-act="pb3AiDo" data-a="');
    const lay = document.createElement('div'); lay.id = 'kai-layer'; lay.className = 'c5-spot anim'; lay.setAttribute('data-act', 'kaiClose'); lay.setAttribute('role', 'dialog'); lay.setAttribute('aria-modal', 'true'); lay.setAttribute('aria-label', 'AI insight: ' + G.name);
    lay.innerHTML = `<div class="c5-spot-card" style="left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px" aria-hidden="true"><div class="${(row.closest('.app') || {}).className || 'app'}" style="display:block;padding:0;margin:0;min-height:0;height:100%;width:100%;background:none;grid-template-columns:none"><div class="main" style="padding:0;margin:0;height:100%">${inner}</div></div></div>
      <div class="c5-spot-pop kai-pop pb3-rai ${below ? '' : 'up'}" data-act="kaiNoop" style="left:${left}px;top:${top}px;width:${W}px">
        <div class="kai-h">${ic('sparkle', 14)}<b>${esc(G.name)}</b><span>${esc(G.sub)} · ${esc(M().per)}</span></div>
        <ul>${x.pts.map((p) => `<li>${p}</li>`).join('')}</ul>
        <div class="kai-ft">${x.act ? go(x.act.replace('btn primary', 'btn sm')) : ''}<button type="button" class="kai-more" data-act="kaiGo" data-href="#/products2/${esc(encodeURIComponent(G.id))}">Open Its Page ${ic('right', 13)}</button></div>
      </div>`;
    document.body.appendChild(lay); document.body.classList.add('c5-spot-open');
    return false;
  };
  P.A.pb3AiDo = (d, el) => { aiClose(); const f = P.A[d.a]; return f ? f(d, el) : undefined; };

  /* 20 Nov user: Biggest Movers "View All" → every falling product, ranked by ₹ drop or by % drop (a % needs a real base, so tiny sellers are left out of that tab) */
  P.A.pb3MvT = (d) => { S.mvT = d.v; };

  /* 20 Nov user: picking a category / sub-category / product inside All Products must not jump back to the first fold.
     The app scrolls to the top on every route change; within the split view we put the tabs back where they were (never lower than the user was). */
  if (typeof window !== "undefined" && window.addEventListener && typeof document !== "undefined") {
    let lastY = 0; const keepY = () => { lastY = window.scrollY || 0; }; document.addEventListener("click", keepY, true); document.addEventListener("keydown", keepY, true); // read before the app scrolls to the top
    const isSplit = (h) => /^#\/products2(\/|\?tab=all)/.test(h || "");
    window.addEventListener("hashchange", (e) => {
      const from = "#" + (String(e.oldURL || "").split("#")[1] || ""); if (!isSplit(from) || !isSplit(location.hash)) return; const y = lastY;
      setTimeout(() => { const all = document.querySelector(".r-products2 .pb3-all"); const tb = all && all.previousElementSibling; const el = tb || all; if (!el) return;
        const top = el.getBoundingClientRect().top + (window.scrollY || 0) - 72; window.scrollTo(0, Math.max(0, Math.min(y, top))); }, 0);
    });
  }

  /* ================= route ================= */
  const skuTitle = (k) => `${esc(k.name)}${k.partnr ? pChip : `<span class="pb2-tb">${esc(k.brand)}</span>`}`;
  // 24 Nov user: the old #/sku/<id> product page is retired; every old link opens the Products & Brands product page
  (P.legacy = P.legacy || []).push((R) => (R.name === 'sku' && R.arg ? Object.assign({}, R, { name: 'products2', hash: R.hash.replace(/^#\/sku\//, '#/products2/') }) : null));
  P.route('products2', {
    title: () => 'Products & Brands', hdr2: true, filters: ['city', 'store'],
    crumbs: () => [],
    render: (R) => {
      syncMode();
      const ses = scopeSes();
      if (!ses.length) return `<div class="cc5">${P.empty('No SEs in this selection', 'Change the city or dark store filter.')}</div>`;
      if (S.ds && !ses.some((s) => s.store === S.ds)) S.ds = null; void skuPage; void skuTitle;
      const tab = R.arg || R.q.tab === 'all' ? 'all' : 'ov'; const tabs = P.tabs([{ id: 'ov', l: 'Overview' }, { id: 'all', l: 'All Products', c: SKUS().length }], tab, (id) => '#/products2' + (id === 'all' ? '?tab=all' : ''));
      // 20 Nov user: KPIs and What's Happening sit above the tabs, on every view
      const top = `<div class="pb3-top">${kpis(ses)}${aiCard(ses)}</div>`;
      if (R.arg) { const G = itemOf(R.arg); return `<div class="pb2 pb3">${top}${tabs}${G ? allTab(ses, G) : `<div class="cc5">${P.empty('Not found', 'Pick a category on the left.')}</div>`}</div>`; }
      if (tab === 'all') return `<div class="pb2 pb3">${top}${tabs}${allTab(ses)}</div>`;
      return `<div class="pb2 pb3">${top}${tabs}${trendCard(ses)}<div class="pb2-two">${mixCard(ses, 'cat')}${mixCard(ses, 'brand')}</div>${geoMatrix(ses)}<div class="pb2-two">${shareCard(ses)}${storesCard(ses)}</div>${seCard(ses)}</div>`; void tableCard; void listsCard;
      void pulseCard;
      void aiLine; void movesRow;
    },
  });

  /* ---------- actions ---------- */
  const resetT = (pre) => Object.keys(P.S.t).forEach((k) => { if (k.startsWith(pre)) P.S.t[k].p = 0; });
  const setSort = () => { const rk = S.rk || 'gmv'; Object.keys(P.S.t).forEach((k) => { if (k.startsWith('pb2-all-')) { P.S.t[k].s = rk === 'drop' || rk === 'gain' ? 'chg' : rk; P.S.t[k].d = rk === 'drop' ? 1 : -1; P.S.t[k].p = 0; } }); };
  P.C.pb2Mode = (v) => { if (v === 'pick') { P.S.modal = { n: 'pb3Rng' }; return; } if (MK[v]) S.mode = v; };
  P.modals.pb3Rng = () => { const iso = (d) => { const x = dAgo(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }; const r = S.rng || { a: 0, b: 6 };
    return { title: 'Custom Range', sub: 'Compared with the same number of days just before it. Up to the last 30 days.', body: `<div class="form"><div class="two"><div class="fld"><label for="pb3-rf">From</label><input type="date" class="inp" id="pb3-rf" name="from" min="${iso(29)}" max="${iso(0)}" value="${iso(r.b)}"></div><div class="fld"><label for="pb3-rt">To</label><input type="date" class="inp" id="pb3-rt" name="to" min="${iso(29)}" max="${iso(0)}" value="${iso(r.a)}"></div></div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="pb3RngGo">Apply</button>` }; };
  P.A.pb3RngGo = () => { const v = P.vals('.modal'); const ago = (iso) => Math.round((new Date(D.now.getFullYear(), D.now.getMonth(), D.now.getDate()) - new Date(iso + 'T00:00:00')) / 864e5);
    let b = ago(v.from), a = ago(v.to); if (!(b >= 0 && a >= 0)) { P.toast('Pick both dates'); return false; } if (a > b) [a, b] = [b, a]; a = Math.max(0, a); b = Math.min(29, b); setRange(a, b); P.S.modal = null; };
  P.C.pb2Rk = (v) => { S.rk = v; setSort(); };
  P.C.pb2CatSet = (v) => { S.cat = v; resetT('pb2-all-'); };
  P.C.pb2Tv = (v) => { S.tv = v; setSort(); };
  P.A.pb2Cat = (d) => { S.cat = S.cat === d.v ? 'all' : d.v; S.tv = 'prod'; resetT('pb2-all-'); if (S.cat !== 'all') S.scrollT = 1; };
  P.A.pb2AllSt = () => { S.allSt = !S.allSt; };
  P.A.pb3AiAll = () => { S.aiAll = !S.aiAll; };
  P.A.pb3Tm = (d) => { S.tm = d.v; };
  P.A.pb3Gl = (d) => { S.gl = d.v; S.gp = 0; };
  P.A.pb3Gc = (d) => { S.gc = d.v; };
  P.C.pb3Gm = (v) => { S.gm = v; S.gp = 0; };
  P.A.pb3Lt = (d) => { S.lt = d.v; };
  P.C.pb3LtC = (v) => { S.lt = v; };
  P.A.pb3Sm = (d) => { S.sm = d.v; };
  P.C.pb3SmSel = (v) => { S.sm = v; };
  P.A.pb2AllStk = () => { S.allStk = !S.allStk; };
  P.A.pb2GeoTop = () => { S.ds = null; };
  P.A.pb2Ds = (d) => { S.ds = d.id; };
  // Push SKUs: opens Beat Plans' "Products to pitch" dialog pre-filled (10–15 SKUs from live offers; the CM adds or removes)
  P.A.pb2Push = (d) => {
    const ses = scopeSes().filter(working); const pool = SKUS().filter((k) => offerOf(k));
    let ids = P.list(d.ids || d.id).filter((id) => D.skuById[id] && offerOf(D.skuById[id]));
    const ref = D.skuById[d.id || ids[0]]; const sup = ref ? supOf(ref) : null;
    const MD = model(S.mode); const drop = (k) => P.sum(ses, (s) => MD[s.id].K[k.id].g1 - MD[s.id].K[k.id].g0);
    ids = ids.sort((a, b) => drop(D.skuById[a]) - drop(D.skuById[b])).slice(0, 15);
    if (ids.length < 10) pool.filter((k) => !ids.includes(k.id) && (!sup || supOf(k) === sup)).sort((a, b) => drop(a) - drop(b)).concat(pool.filter((k) => !ids.includes(k.id))).forEach((k) => { if (ids.length < 10 && !ids.includes(k.id)) ids.push(k.id); });
    const label = P.S.f.store.length === 1 ? P.storeName(P.S.f.store[0]) : P.S.f.city.length === 1 ? 'SEs in ' + D.cityById[P.S.f.city[0]].name : 'All my SEs';
    const ctx = `<p class="bx-pu-q">${ic('info', 13)}<span>From Products &amp; Brands: ${ids.length} live-offer SKUs ${ref ? `starting with ${esc(ref.name)}, then those that lost the most ₹` : 'in view, biggest ₹ drop first'}. Add or remove before sending.</span></p>`;
    if (P.bxPitchOpen) P.bxPitchOpen({ sel: ids, label, ses: ses.map((s) => s.id), ctx }); else P.toast('Products to pitch is set in Beat Plans');
  };
  P.A.pb2FocusSave = () => { const v = P.vals('.modal'); D.focusDays = D.focusDays || []; D.focusDays.push({ day: v.day || 'Tomorrow', lead: 'Partnr brand', pct: +(v.pct || 70), scope: v.scope || 'All my SEs' }); P.S.modal = null;
    P.log(`Set a Partnr focus day (${v.day || 'Tomorrow'}, ${v.pct || 70}% of visits) for ${v.scope || 'all SEs'}`);
    P.toast(`${v.day === 'Today' ? 'This morning' : 'Tomorrow'}: AI beat plans for ${esc(v.scope || 'all your SEs')} put ${v.pct || 70}% of visits on Partnr`); };
  P.A.pb2OpsSave = (d) => { const v = P.vals('.modal'); P.S.modal = null; const k = D.skuById[d.id] || {}; P.log(`Flagged ${k.name || 'a SKU'} out of stock to store ops (${v.stores || ''})`); P.toast(`Logged for store ops · ${esc(k.name || '')} · no SE nudge sent`); };

  /* ---------- modals & drawers ---------- */
  P.modals.pb2Why = () => { const cs = causes(scopeSes());
    return { title: 'What Changed', sub: `${esc(M().per)} ${esc(M().vs)} · one item per lever`,
      body: `<div class="pb2-wl">${cs.map((c) => `<div class="pb2-wr" title="${esc(whyTip(c))}"><span class="pb2-wrt">${headline(c)}</span>${actBtn(c)}</div>`).join('')}</div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Close</button>` }; };
  P.modals.pb2Focus = () => { const ses = scopeSes(); const late = D.nowMin >= 9 * 60 + 30;
    const st = P.uniq(ses.map((s) => s.store)).map((id) => geoRow(id, P.storeName(id), '', ses.filter((s) => s.store === id))).sort((a, b) => a.r - b.r); const worst = st[0];
    const tm = new Date(D.now); tm.setDate(tm.getDate() + 1); const tmL = tm.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
    return { title: 'Set a Partnr Focus Day', sub: 'The AI builds that day’s beat plans around Partnr. Set it a day ahead or in the morning, never mid-day.',
      body: `<div class="form">
        <div class="fld"><span class="lb">Day</span><div class="radio-cards"><label><input type="radio" name="day" value="Tomorrow" checked><span><b>Tomorrow</b><span class="muted small">${esc(tmL)}</span></span></label><label${late ? ' class="dis" title="Today’s plans are already running · mid-day changes aren’t allowed"' : ''}><input type="radio" name="day" value="Today" ${late ? 'disabled' : ''}><span><b>This morning</b><span class="muted small">${late ? 'Closed at 09:30 when check-ins start' : 'Before check-ins (09:30)'}</span></span></label></div></div>
        <div class="fld"><span class="lb">Main focus</span><div class="pb2-fx">${ic('star', 14)}Partnr brand · engine oil and spares</div></div>
        <div class="fld"><label for="pb2-pct">Share of the day’s visits</label><select class="inp" id="pb2-pct" name="pct">${[50, 60, 70, 80].map((p) => `<option ${p === 60 ? 'selected' : ''}>${p}</option>`).join('')}</select><span class="hint">The rest follows each customer’s normal visit cycle.</span></div>
        <div class="fld"><label for="pb2-sc">For</label><select class="inp" id="pb2-sc" name="scope"><option>All my SEs</option>${st.map((r) => `<option ${worst && r.id === worst.id ? 'selected' : ''}>${esc(P.storeName(r.id))} · ${esc(pace(r.r)[0].toLowerCase())}</option>`).join('')}${['Blue', 'Yellow', 'Orange', 'Green'].map((c) => `<option>${c} cohort SEs</option>`).join('')}</select><span class="hint">Pre-selected: the dark store furthest behind on Partnr.</span></div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="pb2FocusSave">Set focus day</button>` }; };
  P.modals.pb2Ops = (m) => { const k = D.skuById[m.id] || {}; const st = ((OOS[m.id] || {}).stores || []).filter((x) => scopeSes().some((s) => s.store === x));
    return { title: 'Flag to store ops', sub: 'Stock is run by store ops, so this goes to them as a note. No SE nudge is sent.',
      body: `<div class="form"><div class="fld"><span class="lb">SKU</span><b>${esc(k.name || '')}</b></div>
        <div class="fld"><label for="pb2-ost">Dark stores</label><input class="inp" id="pb2-ost" name="stores" value="${esc(st.map((x) => P.storeName(x)).join(', '))}"></div>
        <div class="fld"><label for="pb2-ont">Note</label><textarea class="inp" id="pb2-ont" name="note">${esc(`${k.name || 'This SKU'} has been out of stock since ${(OOS[m.id] || {}).since || 'this week'}; customers are asking for it. Please restock.`)}</textarea></div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="pb2OpsSave" data-id="${esc(m.id || '')}">Log for Store Ops</button>` }; };
  P.drawers.pb2Stop = (o) => { const s = D.seById[o.se]; const k = D.skuById[o.id]; if (!s || !k) return { title: 'Not available', body: P.empty('Not available', '') };
    const y = model(S.mode)[s.id].K[k.id]; const n = Math.max(0, Math.round(y.b0 - y.b1));
    const book = D.mechanics.filter((m) => m.se === s.id).sort((a, b) => R1('st' + k.id + a.id) - R1('st' + k.id + b.id)).slice(0, n);
    return { title: `Stopped Buying · ${esc(k.name)}`, sub: `${esc(s.name)} · ${esc(P.storeName(s.store))}`,
      body: `<div class="pb2-dl">${book.map((m) => `<a class="pb2-dli" href="${P.L.mech(m.id)}"><span><b>${esc(m.name)}</b><span class="pb2-sub">Last order ${esc(P.daysAgo(m.lastOrderDays).toLowerCase())}</span></span>${ic('right', 14)}</a>`).join('') || P.empty('No customers', '')}</div>`,
      foot: `<span class="sp"></span><button type="button" class="btn" data-act="call" data-se="${s.id}">${ic('phone', 14)}Call</button><button type="button" class="btn primary" data-act="nudge" data-ses="${s.id}" data-text="${esc(`${n} of your customers stopped buying ${k.name}. Please pitch it to them on today's visits.`)}">${ic('send', 14)}Nudge ${esc(first(s))}</button>` }; };
  // SE → customers (Partnr status per customer; row → customer page)
  P.drawers.pb2SeCust = (o) => { const s = D.seById[o.se]; if (!s) return { title: 'Not available', body: P.empty('Not available', '') };
    const pa = agg([s], isP); const book = D.mechanics.filter((m) => m.se === s.id); const nb = Math.min(book.length, Math.round(pa.c1));
    const ord = book.slice().sort((a, b) => (b.partnrShare || 0) - (a.partnrShare || 0) || R1('c' + a.id) - R1('c' + b.id)); const buyers = new Set(ord.slice(0, nb).map((m) => m.id));
    const rank = { crit: 0, warn: 1, '': 2, pos: 3 };
    const rows = book.map((m) => ({ m, st: buyers.has(m.id) ? ['Buys Partnr', 'pos'] : m.lastOrderDays != null && m.lastOrderDays > 30 ? ['Not ordering', 'crit'] : m.otherOilBrand ? ['Switch candidate', 'warn'] : ['Other lines', ''] })).sort((a, b) => rank[a.st[1]] - rank[b.st[1]]);
    return { title: `Partnr customers · ${esc(s.name)}`, sub: `${esc(P.storeName(s.store))} · ${P.num(nb)} of ${P.num(book.length)} buy Partnr`,
      body: `<div class="pb2-dl">${rows.map((r) => `<a class="pb2-dli" href="${P.L.mech(r.m.id)}"><span><b>${esc(r.m.name)}</b><span class="pb2-sub">${r.m.otherOilBrand ? 'Uses ' + esc(r.m.otherOilBrand) : 'Last order ' + esc(P.daysAgo(r.m.lastOrderDays).toLowerCase())}</span></span>${pill(r.st[0], r.st[1])}</a>`).join('') || P.empty('No customers', '')}</div>`,
      foot: `<span class="sp"></span><button type="button" class="btn" data-act="call" data-se="${s.id}">${ic('phone', 14)}Call</button><button type="button" class="btn primary" data-act="nudge" data-ses="${s.id}" data-text="Please pitch Partnr oil and spares on every visit today.">${ic('send', 14)}Nudge ${esc(first(s))}</button>` }; };

  // header + filters on one line; scroll to the table after a Category Pulse click
  P.after.push(() => { if (typeof document === 'undefined' || !P.R || P.R.name !== 'products2') return; const h = document.querySelector('#main > .hero2'); const fb = document.querySelector('#main > .fbar-main'); if (h && fb && !h.contains(fb)) { h.classList.add('pb2-hrow'); h.appendChild(fb); }
    if (S.scrollT) { S.scrollT = 0; const t = document.getElementById('pb2-all'); if (t && t.scrollIntoView) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  P.pb2 = { model, agg, SUP, supOf };
})();

/* 25 Nov user: in All products, clicking a category, sub-category, brand or product keeps the page where it is; only the right side changes */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined') return;
  let keep = null;
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#/products2"]'); if (!a || !P.R || P.R.name !== 'products2') return;
    if (!a.closest('.pb3-cl, .pb3-cats, .pb3-tree, [class*="pb3-c"], .pb3-all, .pb3-left') && !(P.R.arg || P.R.q.tab === 'all')) return;
    keep = { y: window.scrollY, t: Date.now() };
  }, true);
  if (P.after) P.after.push(() => { if (!keep || Date.now() - keep.t > 3000 || !P.R || P.R.name !== 'products2') { keep = null; return; } const y = keep.y; keep = null; requestAnimationFrame(() => window.scrollTo(0, y)); setTimeout(() => window.scrollTo(0, y), 60); });
})();

/* 1 Dec user: one focus-day pop-up · Products opens the same one as Campaigns and Beat Plans, with Partnr chosen */
(function () { const own = P.modals.pb2Focus; P.modals.pb2Focus = (m) => (P.modals.cq3Focus ? P.modals.cq3Focus(Object.assign({ obj: 'partnr' }, m || {})) : own(m)); })();
