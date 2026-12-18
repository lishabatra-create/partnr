/* Sales Analytics (v2) — #/analytics3 · 20 Nov 2026. A new, independent page listed under Sales Analytics; nothing on other pages changes.
   A connected diagnosis journey: Performance → Drivers → Geography → Customers → Products → Order influence → Lost sales.
   Data rules
   · Headline numbers (GMV, orders, buying customers, targets) come from the same SE aggregates as every other page (P.tot), so they match Overview / Command Centre.
   · Breakdowns that need order lines or customer IDs (frequency, categories, SKUs, sources, cancellations) use the order records and are scaled to those
     headline totals, so every split adds up to the KPI above it. Each section says which source it uses.
   · Field-associated ≠ caused: orders after an SE visit/call are labelled "field-associated", never "driven by".
   · Lost sales separates Observed (recorded events), Estimated (model value of open opportunities) and Recoverable (estimate × likelihood × time × capacity).
   · Cross-filter: a dark store / city, category, purchase-frequency segment or order source picked anywhere becomes a removable chip at the top and
     applies to every section that can be split that way (sections that cannot say so).
   · Role: one manager view (the CM role also covers what an ASM would do; there is no separate ASM layer). */
(function () {
  const P = window.P, D = P.D, esc = P.esc; if (!P || !P.route) return;
  const ic = (n, s = 14) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px;vertical-align:-2px" `);
  const B = (v) => `<b>${v}</b>`;
  const ARR = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const hmin = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
  const STORE_LL = { 'DEL-OKH': [28.5311, 77.2762], 'DEL-ROH': [28.7366, 77.1132], 'DEL-DWK': [28.5823, 77.05], 'DEL-MYP': [28.6304, 77.129], 'DEL-SHD': [28.6735, 77.2894], 'NOI-63': [28.627, 77.379], 'NOI-18': [28.57, 77.326], GNO: [28.4744, 77.504], 'GZB-SBD': [28.674, 77.356], 'GZB-RJN': [28.685, 77.435], GGN: [28.472, 77.045], 'GGN-UV': [28.502, 77.085], 'GGN-SR': [28.41, 77.042], 'GGN-PV': [28.505, 77.03], 'FBD-NIT': [28.39, 77.3], 'FBD-BLB': [28.34, 77.32], SNP: [28.9931, 77.0151], MNS: [28.355, 76.938] };

  // Sidebar: below Sales Analytics (and its "New" page when present)
  const bi = P.NAV.find(([, items]) => items.some((x) => x[0] === 'analytics'));
  if (bi && !bi[1].some((x) => x[0] === 'analytics3')) { const after = bi[1].some((x) => x[0] === 'analytics2') ? 'analytics2' : 'analytics'; const i = bi[1].findIndex((x) => x[0] === after); bi[1].splice(i + 1, 0, ['analytics3', 'Sales Analytics (v2)', 'chart']); }

  /* ================= state, scope, period ================= */
  const S = (P.S.a3 = P.S.a3 || { pl: 'cat', role: 'cm', ctx: {}, tm: 'gmv', tg: 'day', drv: null, dd: 'store', mm: 'ach', wl: 'under', gv: 'map', sku: 'best', bb: 'type', open: {} });
  P.A.a3 = (d) => { S[d.k] = d.v === '' ? null : d.v; if (d.k === 'role') S.ctx = {}; };
  P.A.a3c = (d) => { const c = S.ctx; if (d.v === '' || c[d.k] === d.v) delete c[d.k]; else c[d.k] = d.v; if (d.k === 'store' && c.store) c.city = (D.storeById[c.store] || {}).city || c.city; if (d.k === 'city') delete c.store; };
  P.A.a3r = () => { S.ctx = {}; };
  P.C.a3mm = (v) => { S.mm = v; }; P.C.a3wl = (v) => { S.wl = v; };
  P.A.a3o = (d) => { S.open[d.k] = !S.open[d.k]; };
  const buf = () => 1 + ((+P.cfg('tgt_buffer') > 0) ? +P.cfg('tgt_buffer') : 0.15);
  const cityName = (id) => ((D.cityById || {})[id] || {}).name || id;
  const storeName = (id) => (P.storeName ? P.storeName(id) : id).replace(/ \(.*\)/, '');
  const roleSes = () => P.ses(); // 20 Nov comment: there is no ASM layer; the CM role covers it, so the page always shows the manager's full scope
  const scopeSes = () => { const c = S.ctx; return roleSes().filter((s) => (!c.city || s.city === c.city) && (!c.store || s.store === c.store)); };

  const per = () => {
    const p = P.per(); const cur = p.cur; const cmp = cur === 'today' ? 'ydt' : p.cmp; const dom = D.now.getDate(); const now = D.nowMin; const mAgo = (D.now.getDay() + 6) % 7; const pl = new Date(D.now.getFullYear(), D.now.getMonth(), 0).getDate();
    const mon = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); const ago = (n) => { const x = new Date(D.now); x.setDate(x.getDate() - n); return x; };
    const hh = `${String(Math.floor(now / 60)).padStart(2, '0')}:${String(now % 60).padStart(2, '0')}`;
    const W = {
      today: { c: (o) => o.daysAgo === 0 && hmin(o.time) <= now, p: (o) => o.daysAgo === 1 && hmin(o.time) <= now, lab: `Today till ${hh}`, cl: `yesterday till ${hh}`, short: 'vs yesterday', name: 'Yesterday' },
      yday: { c: (o) => o.daysAgo === 1, p: (o) => o.daysAgo === 8, lab: `Yesterday (${mon(ago(1))})`, cl: `same day last week (${mon(ago(8))})`, short: 'vs same day last week', name: 'Same day last wk' },
      l7: { c: (o) => o.daysAgo <= 6, p: (o) => o.daysAgo >= 7 && o.daysAgo <= 13, lab: `${mon(ago(6))} – ${mon(ago(0))}`, cl: `${mon(ago(13))} – ${mon(ago(7))}`, short: 'vs previous 7 days', name: 'Previous 7 days' },
      week: { c: (o) => o.daysAgo <= mAgo, p: (o) => o.daysAgo >= 7 && o.daysAgo <= mAgo + 7, lab: `This week (${mon(ago(mAgo))} – ${mon(ago(0))})`, cl: `same days last week`, short: 'vs last week', name: 'Last week' },
      mtd: { c: (o) => o.daysAgo < dom, p: (o) => o.daysAgo >= pl && o.daysAgo < pl + dom, lab: `${mon(ago(dom - 1))} – ${mon(ago(0))}`, cl: `${mon(ago(dom - 1 + pl))} – ${mon(ago(pl))}`, short: 'vs last month', name: 'Last month' },
    }[cur] || null;
    const w = W || { c: (o) => o.daysAgo < dom, p: (o) => o.daysAgo >= pl && o.daysAgo < pl + dom, lab: p.label, cl: 'previous equivalent period', short: 'vs previous period', name: 'Previous period' };
    const days = { today: 1, yday: 1, l7: 7, week: 7, mtd: D.monthDays }[cur] || D.monthDays;
    const exp = { today: D.dayProgress, week: Math.min(1, (D.periodDays.week || 1) / 7), mtd: D.elapsedDays / D.monthDays }[cur];
    return Object.assign({ cur, cmp, days, exp: exp == null ? 1 : exp, label: p.label, cmpL: 'vs ' + w.cl }, w);
  };

  /* ================= metrics (headline = SE aggregates) ================= */
  const M = {
    gmv: { l: 'GMV', icon: 'rupee', key: 'gmv', money: 1, add: 1, t: (s) => s.target.gmv / buf() },
    orders: { l: 'Orders', icon: 'receipt', key: 'orders', add: 1, t: (s) => s.target.orders / buf() },
    buyers: { l: 'Buying customers', icon: 'users', key: 'buyers', t: (s) => ((s.p.lm || {}).buyers || s.target.orders * 0.6) * 1.08 },
    aov: { l: 'Avg order value', icon: 'cart', money: 1, ratio: 1 },
  };
  const val = (ses, m, key) => (m === 'aov' ? P.tot(ses, 'gmv', key) / Math.max(1, P.tot(ses, 'orders', key)) : P.tot(ses, M[m].key, key));
  const fmt = (m, v) => (M[m] && M[m].money ? P.inr(v) : P.num(Math.round(v)));
  const fmtD = (m, v) => `${v >= 0 ? '+' : '−'}${fmt(m, Math.abs(v))}`;
  const monthT = (ses, m) => (m === 'aov' ? P.sum(ses, M.gmv.t) / Math.max(1, P.sum(ses, M.orders.t)) : P.sum(ses, M[m].t));
  const tgtFor = (ses, m, R) => { const mt = monthT(ses, m); if (m === 'aov') return mt; const left = Math.max(1, D.monthDays - Math.floor(D.elapsedDays)); return R.cur === 'today' ? Math.max(0, mt - (val(ses, m, 'mtd') - val(ses, m, 'today'))) / left : mt * R.days / D.monthDays; };

  /* ================= order records, scaled to the headline totals ================= */
  const skOf = (l) => D.skuById[l.sku] || {};
  const isP = (l) => { const s = skOf(l); return !!(s.partnr || s.brand === 'Partnr'); };
  function recs(ses, R) {
    const ids = new Set(ses.map((s) => s.id)); const all = D.orders.filter((o) => !o.kam && o.se && ids.has(o.se));
    const ok = all.filter((o) => o.status !== 'Cancelled'); const cur = ok.filter(R.c), prv = ok.filter(R.p);
    const g = (xs) => P.sum(xs, 'amount'); const fx = (tot, raw) => (raw > 0 ? tot / raw : 1);
    return { all, cur, prv, cxl: all.filter((o) => o.status === 'Cancelled' && R.c(o)), cxlP: all.filter((o) => o.status === 'Cancelled' && R.p(o)),
      Fg: fx(P.tot(ses, 'gmv', R.cur), g(cur)), Fgp: fx(P.tot(ses, 'gmv', R.cmp), g(prv)), Fo: fx(P.tot(ses, 'orders', R.cur), cur.length), Fop: fx(P.tot(ses, 'orders', R.cmp), prv.length),
      Fb: fx(P.tot(ses, 'buyers', R.cur), P.uniq(cur.map((o) => o.mech)).length), Fbp: fx(P.tot(ses, 'buyers', R.cmp), P.uniq(prv.map((o) => o.mech)).length) };
  }
  // frequency segments (orders per customer in the window)
  const SEG = [['s1', '1 order', (n) => n === 1], ['s2', '2 orders', (n) => n === 2], ['s3', '3–5 orders', (n) => n >= 3 && n <= 5], ['s6', '6+ orders', (n) => n >= 6]];
  const segOf = (n) => (SEG.find((s) => s[2](n)) || SEG[0])[0];
  const perMech = (xs) => { const m = {}; xs.forEach((o) => { const x = m[o.mech] || (m[o.mech] = { n: 0, g: 0 }); x.n++; x.g += o.amount; }); return m; };
  // context filters that work on order records
  function ctxOrders(list, X, which) { const c = S.ctx; let xs = list; if (c.src) xs = xs.filter((o) => originOf(o) === c.src);
    if (c.seg) { const pm = perMech(which === 'p' ? X.prv : X.cur); xs = xs.filter((o) => pm[o.mech] && segOf(pm[o.mech].n) === c.seg); }
    if (c.cat) xs = xs.filter((o) => (o.lines || []).some((l) => skOf(l).cat === c.cat)); return xs; }
  let IBO = null; const intByOrder = () => { if (!IBO) { IBO = {}; D.interactions.forEach((i) => { if (i.order) (IBO[i.order] = IBO[i.order] || []).push(i); }); } return IBO; };
  const originOf = (o) => (o.source === 'Assisted' || intByOrder()[o.id] ? 'se' : 'org');
  const viaOf = (o) => { const xs = intByOrder()[o.id] || []; return xs.some((i) => i.type === 'visit') ? 'visit' : xs.some((i) => i.type === 'call') ? 'call' : o.source === 'Assisted' ? 'placed' : null; };
  const lineVal = (o, cat) => P.sum((o.lines || []).filter((l) => !cat || skOf(l).cat === cat), (l) => l.qty * l.price);
  const orderVal = (o) => (S.ctx.cat ? lineVal(o, S.ctx.cat) * (o.amount / Math.max(1, lineVal(o))) : o.amount);

  /* ================= shared UI bits ================= */
  const chip = (cur, prev, t, inv) => { const c = P.chg(cur, prev); if (c == null || !isFinite(c)) return ''; const flat = Math.abs(c) < 0.005; const good = inv ? c < 0 : c > 0; return `<span class="c5-chip ${flat ? '' : good ? 'up' : 'dn'}" title="${esc(t || '')}">${flat ? '' : c > 0 ? '▲ ' : '▼ '}${(Math.abs(c) * 100).toFixed(1)}%</span>`; };
  const pts = (a, b) => { const d = (a - b) * 100; return `<span class="a3-d ${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? '▲' : '▼'} ${Math.abs(d).toFixed(1)} pts</span>`; };
  const head = (t, sub, right, tag) => `<div class="c5-h"><div class="c5-ht"><h3>${t}${tag ? `<span class="a3-tag">${tag}</span>` : ''}</h3>${sub ? `<div class="c5-sub">${sub}</div>` : ''}</div>${right ? `<div class="c5-r">${right}</div>` : ''}</div>`;
  const card = (cls, inner, id) => `<section class="cc5 a3-c ${cls || ''}"${id ? ` id="${id}"` : ''}>${inner}</section>`;
  // AI insight: observation → business impact → evidence → what to investigate
  const insight = (obs, impact, evidence, btn) => `<div class="hm-ais a3-ai">${ic('sparkle', 14)}<div><b>${obs}</b><span>${impact ? impact + ' ' : ''}${evidence ? `<em>${evidence}</em>` : ''}</span></div>${btn || ''}</div>`;
  const seg = (k, opts, cur) => `<span class="b2-seg a3-seg" role="tablist">${opts.map(([v, l]) => `<button type="button" role="tab" aria-selected="${cur === v}" class="${cur === v ? 'on' : ''}" data-act="a3" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</span>`;
  const src = (t) => `<span class="a3-src" title="Where these numbers come from">${t}</span>`;
  const badge = (k) => `<span class="a3-bd ${k}">${{ obs: 'Observed', est: 'Estimated', rec: 'Recoverable', calc: 'Calculated', fa: 'Field-associated', mock: 'Prototype estimate' }[k]}</span>`;
  const sbar = (v, exp, title) => (P.ccx && P.ccx.simpleBar ? P.ccx.simpleBar({ v, exp, title }) : '');
  const ticks = (v, exp, title) => (P.ccx && P.ccx.tickStrip ? P.ccx.tickStrip({ v, exp, title, n: 30 }) : '');
  const ctxBtn = (k, v, inner, title) => `<button type="button" class="a3-x ${S.ctx[k] === v ? 'on' : ''}" data-act="a3c" data-k="${k}" data-v="${esc(v)}" title="${esc(title || 'Investigate this across the page')}">${inner}</button>`;
  const go = (id) => `<button type="button" class="cc-va a3-go" data-act="a3go" data-v="${id}">Investigate ${ARR}</button>`;
  P.A.a3go = (d, e) => { try { const el = document.getElementById(d.v); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (x) { /* noop */ } return false; };

  /* ================= 1 · Sales performance & trends ================= */
  function perf(ses, R) {
    const v = (m, k) => val(ses, m, k); const T = monthT(ses, 'gmv'); const mtd = v('gmv', 'mtd'); const pj = mtd / Math.max(1, D.elapsedDays) * D.monthDays; const gap = pj - T;
    const K = ['gmv', 'orders', 'buyers', 'aov'].map((k) => { const a = v(k, R.cur), c = v(k, R.cmp), t = tgtFor(ses, k, R); const r = a / Math.max(1, t);
      const o = { l: M[k].l, icon: M[k].icon, v: fmt(k, a), chip: chip(a, c, `${R.cmpL}: ${fmt(k, c)}`), href: '#', bar: ticks(Math.min(1.2, r), k !== 'aov' && R.exp < 1 ? R.exp : null, `${fmt(k, a)} of ${fmt(k, t)}`), foot: [`<b class="num ${r < (k === 'aov' ? 0.95 : R.exp * 0.95) ? 'neg' : ''}">${P.pct(r)}</b> of ${fmt(k, t)} target`, `<span class="a3-mu">· ${esc(R.short)}</span>`] };
      return kpiBtn(o, k); }).join('');
    const tgtC = `<div class="cc5 c5-kpi a3-k a3-kt"><div class="c5-kh"><span>Monthly target</span><span class="c5-ic">${P.ic('target')}</span></div><div class="c5-hero"><b class="num">${P.inr(T)}</b></div>${ticks(Math.min(1, mtd / Math.max(1, T)), D.elapsedDays / D.monthDays, 'Month to date against the month target; marker = where it should be today')}<div class="c5-pace"><span><b class="num">${P.pct(mtd / Math.max(1, T))}</b> achieved</span><span class="a3-mu">· ${P.num(Math.round(Math.max(0, D.monthDays - D.elapsedDays)))} working days left</span></div></div>`;
    const pjC = `<div class="cc5 c5-kpi a3-k a3-kt ${gap < 0 ? 'a3-neg' : ''}" title="Projection = month to date ÷ working days elapsed × working days in the month"><div class="c5-kh"><span>Projected month-end</span><span class="c5-ic">${P.ic('trendup')}</span></div><div class="c5-hero"><b class="num">${P.inr(pj)}</b><span class="c5-chip ${gap >= 0 ? 'up' : 'dn'}">${P.pct(pj / Math.max(1, T))} of target</span></div><div class="a3-gap ${gap >= 0 ? 'pos' : 'neg'}">${gap >= 0 ? 'Surplus' : 'Shortfall'} <b class="num">${P.inr(Math.abs(gap))}</b></div><div class="c5-pace"><span>Needs <b class="num">${P.inr(Math.max(0, T - mtd) / Math.max(1, D.monthDays - D.elapsedDays))}</b>/day</span><span class="a3-mu">· running ${P.inr(mtd / Math.max(1, D.elapsedDays))}/day</span></div></div>`;
    return `<div class="a3-kpis">${K}${tgtC}${pjC}</div>`;
  }
  function kpiBtn(o, k) { const h = P.kpiCard ? P.kpiCard(o) : ''; return h.replace(/^<a class="cc5 c5-kpi s3 ([^"]*)" href="[^"]*"[^>]*>/, `<div role="button" tabindex="0" class="cc5 c5-kpi a3-k ${S.tm === k ? 'a3-on' : ''} $1" data-act="a3" data-k="tm" data-v="${k}" aria-pressed="${S.tm === k}" title="Show ${esc(o.l)} in the trend chart">`).replace(/<\/a>$/, '</div>'); }

  function trendCard(ses, R) { const T = monthT(ses, 'gmv'); const pj = val(ses, 'gmv', 'mtd') / Math.max(1, D.elapsedDays) * D.monthDays; return trend(ses, R, pj, T); }
  // Trend: daily (this month by working day) · weekly (last 6 weeks) · monthly (last month vs this month) — actual vs expected pace vs previous period
  function trend(ses, R, pj, T) {
    const m = S.tm in M ? S.tm : 'gmv'; const g = 'day'; /* 20 Nov comment: Daily / Weekly / Monthly switch removed */ const sh = D.dailyTrend.map((x) => x.v); const md = D.monthDays; const dom = Math.max(1, Math.floor(D.elapsedDays));
    const add = M[m].add; const mt = monthT(ses, m); const mtdV = val(ses, m, 'mtd'), pmtdV = val(ses, m, 'pmtd'), lmV = val(ses, m, 'lm') || pmtdV / Math.max(0.01, dom / md);
    const spread = (n, off, total) => { const w = Array.from({ length: n }, (_, i) => sh[(i + off) % sh.length]); const s = w.reduce((a, b) => a + b, 0) || 1; return w.map((x) => (x / s) * total); };
    let cats, act, prev, expd, unit, note = '';
    if (g === 'day') {
      cats = Array.from({ length: dom }, (_, i) => String(i + 1)); unit = 'working day';
      if (add) { act = spread(dom, 30 - dom, mtdV); prev = spread(dom, 3, pmtdV); expd = cats.map(() => mt / md); }
      else { const base = m === 'aov' ? mtdV : mtdV / Math.max(1, dom) * 1; act = cats.map((_, i) => base * (0.92 + 0.16 * sh[(i + 7) % 30] / 1.1)); prev = cats.map((_, i) => (m === 'aov' ? pmtdV : pmtdV / Math.max(1, dom)) * (0.92 + 0.16 * sh[(i + 13) % 30] / 1.1)); expd = cats.map(() => (m === 'aov' ? mt : mt / md)); note = m === 'buyers' ? 'Daily buyers are customers who ordered that day.' : 'Daily average order value.'; }
    } else if (g === 'week') {
      cats = ['5 wks ago', '4 wks ago', '3 wks ago', '2 wks ago', 'Last week', 'This week']; unit = 'week';
      const wk = (k) => val(ses, m, k); const lw = wk('lweek'), tw = wk('week'); const base = [0.94, 1.02, 0.97, 1.05].map((f, i) => lw * f * (0.96 + 0.08 * sh[i * 5] / 1.1));
      act = base.concat([lw, tw]); prev = null; expd = cats.map((_, i) => (m === 'aov' ? mt : (mt / md) * (i === 5 ? Math.max(1, (D.periodDays.week || 1)) : 6))); note = 'Weeks before last are estimated from the daily pattern (prototype).';
    } else {
      cats = ['Last month', 'This month (to date)', 'This month (projected)']; unit = 'month';
      act = [lmV, mtdV, add ? mtdV / Math.max(1, D.elapsedDays) * md : mtdV]; prev = null; expd = [mt, mt * D.elapsedDays / md, mt].map((x) => (m === 'aov' ? mt : x));
    }
    const W = 760, H = 300, L = 58, Rr = 12, Tp = 18, Bt = 30; const n = cats.length; const ymax = Math.max(...act, ...(prev || [0]), ...expd) * 1.15;
    const bw = Math.min(46, (W - L - Rr) / n * 0.56); const xc = (i) => L + (i + 0.5) * ((W - L - Rr) / n); const y = (v) => Tp + (1 - v / ymax) * (H - Tp - Bt);
    const dev = act.map((a, i) => (expd[i] ? a / expd[i] : 1)); const worstI = dev.reduce((bi, d, i) => (d < dev[bi] ? i : bi), 0);
    const grid = [0.25, 0.5, 0.75, 1].map((f) => { const v = ymax / 1.15 * f; return `<line x1="${L}" x2="${W - Rr}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="g"/><text x="${L - 8}" y="${(y(v) + 4).toFixed(1)}" class="yl">${fmt(m, v)}</text>`; }).join('');
    const bars = act.map((a, i) => { const low = dev[i] < 0.85; const proj = g === 'month' && i === 2; return `<rect x="${(xc(i) - bw / 2).toFixed(1)}" y="${y(a).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, y(0) - y(a)).toFixed(1)}" rx="4" class="${proj ? 'pj' : low ? 'lo' : i === n - 1 && g !== 'month' ? 'cur' : 'b'}"><title>${esc(cats[i])}: ${fmt(m, a)}${expd[i] ? ` · ${P.pct(dev[i])} of expected ${fmt(m, expd[i])}` : ''}${prev ? ` · previous ${fmt(m, prev[i])}` : ''}</title></rect>`; }).join('');
    const expLine = `<path d="${expd.map((e, i) => `${i ? 'L' : 'M'}${(xc(i) - bw * 0.75).toFixed(1)},${y(e).toFixed(1)}H${(xc(i) + bw * 0.75).toFixed(1)}`).join('')}" class="ex"/>`;
    const prevLine = prev ? `<path d="${prev.map((p2, i) => `${i ? 'L' : 'M'}${xc(i).toFixed(1)},${y(p2).toFixed(1)}`).join('')}" class="pv"/>${prev.map((p2, i) => `<circle cx="${xc(i).toFixed(1)}" cy="${y(p2).toFixed(1)}" r="2.5" class="pvd"/>`).join('')}` : '';
    const xl = cats.map((c, i) => (n > 14 && i % 2 && i !== n - 1 ? '' : `<text x="${xc(i).toFixed(1)}" y="${H - 10}" class="xl">${esc(c)}</text>`)).join('');
    const ann = dev[worstI] < 0.85 ? `<text x="${xc(worstI).toFixed(1)}" y="${(y(act[worstI]) - 8).toFixed(1)}" class="an">${P.pct(dev[worstI])}</text>` : '';
    const svg = `<svg class="a3-ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(M[m].l)} by ${unit} against expected pace">${grid}${bars}${expLine}${prevLine}${xl}${ann}</svg>`;
    const lg = `<div class="c5-lg a3-lg"><span><i class="b"></i>Actual</span><span><i class="lo"></i>Below 85% of expected</span><span><i class="ex"></i>Expected pace</span>${prev ? `<span><i class="pv"></i>${esc(R.name === 'Last month' ? 'Last month' : 'Previous period')}</span>` : ''}</div>`;
    // insight: the most significant trend
    const lowDays = dev.filter((d) => d < 0.85).length; const ch = P.chg(val(ses, m, R.cur), val(ses, m, R.cmp)) || 0;
    const obs = g === 'day' ? (lowDays ? `${P.num(lowDays)} of ${P.num(n)} working days ran below 85% of the expected ${M[m].l === 'GMV' || M[m].l === 'AOV' ? M[m].l : M[m].l.toLowerCase()} pace` : `Every working day so far is at or above 85% of the expected ${M[m].l === 'GMV' || M[m].l === 'AOV' ? M[m].l : M[m].l.toLowerCase()} pace`) : `${M[m].l} is ${ch >= 0 ? 'up' : 'down'} ${P.pct(Math.abs(ch))} ${R.short}`;
    const imp = pj < T ? `At this pace the month closes ${P.inr(T - pj)} short of target.` : `At this pace the month closes ${P.inr(pj - T)} above target.`;
    const evd = g === 'day' && dev[worstI] < 0.85 ? `Weakest: working day ${cats[worstI]} at ${P.pct(dev[worstI])} of expected.` : `${M[m].l} ${R.label}: ${fmt(m, val(ses, m, R.cur))} ${esc(R.cmpL)}: ${fmt(m, val(ses, m, R.cmp))}.`;
    return card('a3-tr', `${head('Sales trend', `${esc(M[m].l)} by ${unit} against expected target pace`, `${seg('tm', [['gmv', 'GMV'], ['orders', 'Orders'], ['buyers', 'Buying customers'], ['aov', 'AOV']], m)}`)}
      ${insight(obs, imp, evd, '')}${lg}${svg}${note ? `<div class="a3-note">${ic('info', 13)}<span>${note}</span></div>` : ''}`);
  }

  /* ================= 2 · Drivers: GMV = buying customers × orders per customer × AOV ================= */
  function drvCalc(ses, R) {
    const g0 = P.tot(ses, 'gmv', R.cmp), g1 = P.tot(ses, 'gmv', R.cur), o0 = P.tot(ses, 'orders', R.cmp), o1 = P.tot(ses, 'orders', R.cur), b0 = Math.max(1, P.tot(ses, 'buyers', R.cmp)), b1 = Math.max(1, P.tot(ses, 'buyers', R.cur));
    const f0 = o0 / b0, f1 = o1 / b1, a0 = g0 / Math.max(1, o0), a1 = g1 / Math.max(1, o1);
    const e1 = (b1 - b0) * f0 * a0, e2 = b1 * (f1 - f0) * a0, e3 = g1 - g0 - e1 - e2; // sequential: the three contributions add up to the GMV change exactly
    return { g0, g1, d: g1 - g0, D: [{ k: 'cust', l: 'Buying customers', a: b0, b: b1, f: (v) => P.num(Math.round(v)), e: e1 }, { k: 'freq', l: 'Orders per customer', a: f0, b: f1, f: (v) => v.toFixed(2), e: e2 }, { k: 'aov', l: 'Avg order value', a: a0, b: a1, f: (v) => P.inr(v), e: e3 }] };
  }
  const DRV_W = { cust: ['fewer customers bought', 'more customers bought'], freq: ['customers ordered less often', 'customers ordered more often'], aov: ['orders got smaller', 'orders got bigger'] };
  function drivers(ses, R, X) {
    const C = drvCalc(ses, R); const same = C.D.filter((x) => Math.sign(x.e) === Math.sign(C.d) || !C.d); const big = (same.length ? same : C.D).slice().sort((a, b) => Math.abs(b.e) - Math.abs(a.e))[0]; const opp = C.D.filter((x) => x !== big && Math.sign(x.e) !== Math.sign(C.d) && Math.abs(x.e) > Math.abs(C.d) * 0.05);
    const sentence = `${C.d >= 0 ? 'Up' : 'Down'} mainly because ${DRV_W[big.k][big.e >= 0 ? 1 : 0]}${opp.length ? `, despite ${opp.map((x) => DRV_W[x.k][x.e >= 0 ? 1 : 0]).join(' and ')}` : ''}.`;
    const mx = Math.max(1, ...C.D.map((x) => Math.abs(x.e)));
    const DIC = { cust: 'users', freq: 'refresh', aov: 'cart' };
    const row = (x) => `<button type="button" class="a3-dr ${S.drv === x.k ? 'on' : ''} ${x === big ? 'big ' + (x.e >= 0 ? 'bu' : 'bd') : ''}" data-act="a3" data-k="drv" data-v="${S.drv === x.k ? '' : x.k}" aria-pressed="${S.drv === x.k}" title="Click to see where this comes from">
      <span class="ic ${x.e >= 0 ? 'up' : 'dn'}">${ic(DIC[x.k], 16)}</span>
      <span class="t"><span class="l">${x.l}${x === big ? '<em>Main cause</em>' : ''}</span><span class="f">${x.f(x.a)} → <b>${x.f(x.b)}</b></span></span>
      <span class="v ${x.e >= 0 ? 'up' : 'dn'}"><b class="num">${fmtD('gmv', x.e)}</b></span>
      <span class="a3-hb"><i class="${x.e >= 0 ? 'up' : 'dn'}" style="width:${(Math.abs(x.e) / mx * 100).toFixed(1)}%"></i></span></button>`;
    return card('a3-drv', `${head('What drove the change', '', '')}
      <div class="a3-dtot ${C.d >= 0 ? 'up' : 'dn'}" title="${esc(sentence)}"><span class="l">GMV change ${esc(R.short)}</span><span class="n"><b class="num">${fmtD('gmv', C.d)}</b>${chip(C.g1, C.g0, R.cmpL)}</span>
        <span class="mix" aria-hidden="true">${C.D.map((x) => `<i class="${x.e >= 0 ? 'up' : 'dn'}" style="flex:${Math.max(0.04, Math.abs(x.e))}" title="${esc(x.l)} ${fmtD('gmv', x.e)}"></i>`).join('')}</span><span class="mxl">${C.D.map((x) => `<span>${esc(x.l.split(' ')[0])}</span>`).join('')}</span></div>
      <div class="a3-drs">${C.D.map(row).join('')}</div>`, 'a3-drv');
  }
  function driverDeep(ses, R, X, sel) {
    const dd = ['store', 'cohort', 'cat', 'src'].includes(S.dd) ? S.dd : 'store'; let rows = [], lab = '', note = '';
    const fmtv = sel.f;
    if (dd === 'store') { lab = 'Dark store'; rows = Object.entries(P.groupBy(ses, (s) => s.store)).map(([id, xs]) => { const c = drvCalc(xs, R); const d0 = c.D.find((x) => x.k === sel.k); return { id, name: storeName(id), a: d0.a, b: d0.b, e: d0.e, click: ctxBtn('store', id, S.ctx.store === id ? 'Selected' : 'Investigate') }; }); }
    else if (dd === 'cohort') { lab = 'Customer type'; const T = (k, key) => P.tot(ses, k, key); if (sel.k === 'cust') rows = [['New (first order)', 'newc'], ['Came back (reactivated)', 'react']].map(([l, k]) => ({ name: l, a: T(k, R.cmp), b: T(k, R.cur) })).concat([{ name: 'Repeat buyers', a: Math.max(0, T('buyers', R.cmp) - T('newc', R.cmp) - T('react', R.cmp)), b: Math.max(0, T('buyers', R.cur) - T('newc', R.cur) - T('react', R.cur)) }]).map((x) => Object.assign(x, { e: null }));
      else { note = 'Orders per customer and order value by customer type need order-level customer history; shown from order records.'; const pmC = perMech(X.cur), pmP = perMech(X.prv); const first = (id) => (D.mechById[id] || {}).life === 'new';
        rows = [['New (first order)', (id) => first(id)], ['Repeat', (id) => !first(id)]].map(([l, f]) => { const c = Object.entries(pmC).filter(([id]) => f(id)), p2 = Object.entries(pmP).filter(([id]) => f(id)); const calc = (xs) => (sel.k === 'freq' ? P.sum(xs, ([, x]) => x.n) / Math.max(1, xs.length) : P.sum(xs, ([, x]) => x.g) / Math.max(1, P.sum(xs, ([, x]) => x.n))); return { name: l, a: calc(p2), b: calc(c), e: null }; }); } }
    else if (dd === 'cat') { lab = 'Category'; note = sel.k === 'cust' ? 'Customers who bought at least one item from the category (order records, scaled).' : 'Order records, scaled to the headline totals.';
      rows = D.categories.map((c) => { const fc = X.cur.filter((o) => (o.lines || []).some((l) => skOf(l).cat === c.id)), fp = X.prv.filter((o) => (o.lines || []).some((l) => skOf(l).cat === c.id));
        const m = (xs, F, Fb) => (sel.k === 'cust' ? P.uniq(xs.map((o) => o.mech)).length * Fb : sel.k === 'freq' ? xs.length / Math.max(1, P.uniq(xs.map((o) => o.mech)).length) : P.sum(xs, (o) => lineVal(o, c.id)) * F / Math.max(1, xs.length));
        return { id: c.id, name: c.name, a: m(fp, X.Fgp, X.Fbp), b: m(fc, X.Fg, X.Fb), e: null, click: ctxBtn('cat', c.id, S.ctx.cat === c.id ? 'Selected' : 'Investigate') }; }).filter((x) => x.a || x.b); }
    else { lab = 'Order source'; note = 'Order records, scaled to the headline totals. "Through SEs" = placed by an SE or after a logged visit or call (logs cover the last 3 days).'; rows = [['se', 'Through SEs'], ['org', 'Organic']].map(([k, l]) => { const fc = X.cur.filter((o) => originOf(o) === k), fp = X.prv.filter((o) => originOf(o) === k);
      const m = (xs, F, Fb) => (sel.k === 'cust' ? P.uniq(xs.map((o) => o.mech)).length * Fb : sel.k === 'freq' ? xs.length / Math.max(1, P.uniq(xs.map((o) => o.mech)).length) : P.sum(xs, 'amount') * F / Math.max(1, xs.length));
      return { id: k, name: l, a: m(fp, X.Fgp, X.Fbp), b: m(fc, X.Fg, X.Fb), e: null, click: ctxBtn('src', k, S.ctx.src === k ? 'Selected' : 'Investigate') }; }); }
    rows.sort((x, y) => (x.e != null && y.e != null ? x.e - y.e : P.chg(x.b, x.a) - P.chg(y.b, y.a)));
    const hasE = rows.some((r) => r.e != null); const mx = Math.max(1, ...rows.map((r) => Math.abs(r.e || 0)));
    return card('a3-ddc', `<div class="a3-deeph"><b>${esc(sel.l)}</b> by ${seg('dd', [['store', 'Dark store'], ['cohort', 'Customer type'], ['cat', 'Category'], ['src', 'Order source']], dd)}</div>
      <div class="a3-tw"><table class="c5-t a3-t"><thead><tr><th>${lab}</th><th class="num">Before</th><th class="num">Now</th><th class="num">Change</th>${hasE ? '<th>Contribution to GMV</th>' : ''}<th></th></tr></thead><tbody>
      ${rows.slice(0, S.open.drvAll ? 99 : 8).map((r) => `<tr><td><b>${esc(r.name)}</b></td><td class="num">${fmtv(r.a)}</td><td class="num">${fmtv(r.b)}</td><td class="num">${chip(r.b, r.a, '') || '—'}</td>${hasE ? `<td><span class="a3-cc"><span class="a3-db"><i class="${r.e >= 0 ? 'up' : 'dn'}" style="${r.e >= 0 ? 'left:50%' : 'right:50%'};width:${(Math.abs(r.e) / mx * 50).toFixed(1)}%"></i></span><b class="num ${r.e >= 0 ? 'pos' : 'neg'}">${fmtD('gmv', r.e)}</b></span></td>` : ''}<td class="a3-ra">${r.click || ''}</td></tr>`).join('')}</tbody></table></div>
      ${rows.length > 8 ? `<button type="button" class="a3-more" data-act="a3o" data-k="drvAll">${S.open.drvAll ? 'Show the 8 biggest movers only' : `Show all ${P.num(rows.length)}`}</button>` : ''}
      ${note ? `<div class="a3-note">${ic('info', 13)}<span>${note}</span></div>` : ''}<button type="button" class="btn xs a3-ddx" data-act="a3" data-k="drv" data-v="">${P.ic('x')} Close</button>`);
  }

  /* ================= 3 · Geography: map + territory watchlist ================= */
  function storeRows(R) {
    const ses = roleSes(); const ms = D.mechanics.filter((m) => !P.geoOK || P.geoOK(m));
    return Object.entries(P.groupBy(ses, (s) => s.store)).map(([id, xs]) => { const st = D.storeById[id] || {}; const c = drvCalc(xs, R); const t = tgtFor(xs, 'gmv', R); const v = c.g1; const r = v / Math.max(1, t);
      const sm = ms.filter((m) => m.store === id); const opp = P.sum(sm.filter((m) => m.opp && m.opp !== 'partnr_switch'), (m) => m.oppValue || 0);
      const worst = c.D.slice().sort((a, b) => a.e - b.e)[0]; const issue = r >= R.exp * 0.97 ? (c.d >= 0 ? 'On pace' : 'On pace, slowing') : worst.e < 0 ? { cust: 'Fewer customers buying', freq: 'Lower order frequency', aov: 'Smaller orders' }[worst.k] : 'Below target pace';
      return { id, name: storeName(id), city: st.city, ses: xs, v, c: c.g0, d: c.d, t, r, pr: r / Math.max(0.01, R.exp), gap: Math.max(0, t * R.exp - v), b1: c.D[0].b, b0: c.D[0].a, f1: c.D[1].b, f0: c.D[1].a, drv: c.D, opp, oppN: sm.filter((m) => m.opp && m.opp !== 'partnr_switch').length, issue, ll: STORE_LL[id] }; });
  }
  const MM = [['gmv', 'GMV'], ['ach', 'Target pace'], ['buyers', 'Buying customers'], ['freq', 'Frequency change'], ['opp', 'Opportunity value'], ['decl', 'Decline']];
  const colorOf = (x, mm) => { if (mm === 'ach') return x.pr >= 1 ? '#16a34a' : x.pr >= 0.9 ? '#e2a400' : '#dc2626'; if (mm === 'freq') { const c = x.f1 / Math.max(0.01, x.f0) - 1; return c >= 0.02 ? '#16a34a' : c <= -0.02 ? '#dc2626' : '#9aa3b8'; } if (mm === 'decl') return x.d < 0 ? '#dc2626' : '#c9d2e4'; if (mm === 'opp') return '#b45309'; return '#163a7f'; };
  const sizeOf = (x, mm, rows) => { const k = mm === 'buyers' ? 'b1' : mm === 'opp' ? 'opp' : mm === 'decl' ? 'd' : 'v'; const mx = Math.max(1, ...rows.map((r) => Math.abs(r[k]))); const v = Math.abs(x[k]); return 6 + 11 * Math.sqrt(v / mx); };
  let GEO = { rows: [], mm: 'ach', sel: null };
  function geography(R) {
    const rows = storeRows(R); const mm = MM.some((x) => x[0] === S.mm) ? S.mm : 'ach'; GEO = { rows, mm, sel: S.ctx.store || null, city: S.ctx.city || null };
    const WL = { under: ['Underperforming', (a, b) => a.pr - b.pr], growth: ['Highest growth', (a, b) => P.chg(b.v, b.c) - P.chg(a.v, a.c)], gap: ['Target-gap contributors', (a, b) => b.gap - a.gap], opp: ['Biggest opportunities', (a, b) => b.opp - a.opp] };
    const wl = WL[S.wl] ? S.wl : 'under'; const totGap = P.sum(rows, 'gap');
    const list = rows.slice().sort(WL[wl][1]).slice(0, 6);
    const metricCell = (x) => (wl === 'growth' ? chip(x.v, x.c, R.cmpL) : wl === 'gap' ? `<b class="num neg">${P.inr(x.gap)}</b><small>${P.pct(x.gap / Math.max(1, totGap))} of gap</small>` : wl === 'opp' ? `<b class="num">${P.inr(x.opp)}</b><small>${P.num(x.oppN)} customers</small>` : `<b class="num ${x.pr < 0.9 ? 'neg' : ''}">${P.pct(x.pr)}</b><small>of expected</small>`);
    const sesAv = (xs) => `<span class="a3-avs" title="Responsible SEs: ${esc(xs.map((s) => s.name).join(', '))}">${xs.slice(0, 3).map((s) => P.av(s.name, s.photo, 'sm')).join('')}${xs.length > 3 ? `<em>+${xs.length - 3}</em>` : ''}</span>`;
    const wlh = `<div class="a3-wl">${list.map((x, i) => `<button type="button" class="a3-wr ${S.ctx.store === x.id ? 'on' : ''}" data-act="a3c" data-k="store" data-v="${x.id}"><span class="rk">${i + 1}</span><span class="t"><b>${esc(x.name)}</b><em>${esc(cityName(x.city))} · <span class="${x.pr < 0.9 ? 'neg' : ''}">${esc(x.issue)}</span></em></span><span class="m">${metricCell(x)}</span>${sesAv(x.ses)}</button>`).join('')}</div>`;
    const lgd = mm === 'ach' ? '<span><i style="background:#16a34a"></i>At/above pace</span><span><i style="background:#e2a400"></i>90–100%</span><span><i style="background:#dc2626"></i>Below 90%</span>' : mm === 'freq' ? '<span><i style="background:#16a34a"></i>Ordering more often</span><span><i style="background:#dc2626"></i>Less often</span>' : mm === 'decl' ? '<span><i style="background:#dc2626"></i>GMV down</span><span><i style="background:#c9d2e4"></i>Not down</span>' : `<span>Circle size = ${esc((MM.find((x) => x[0] === mm) || [])[1])}</span>`;
    const tableV = S.gv === 'table';
    const tbl = `<div class="a3-tw"><table class="c5-t a3-t"><thead><tr><th>Dark store</th><th>City</th><th class="num">GMV</th><th>% of expected pace</th><th class="num">Change</th><th class="num">Buying cust.</th><th class="num">Orders / cust.</th><th class="num">Opportunity</th><th>Primary issue</th><th>SEs</th></tr></thead><tbody>
      ${rows.slice().sort((a, b) => a.pr - b.pr).map((x) => `<tr class="c5-tr ${S.ctx.store === x.id ? 'a3-sel' : ''}" data-act="a3c" data-k="store" data-v="${x.id}"><td><b>${esc(x.name)}</b></td><td>${esc(cityName(x.city))}</td><td class="num">${P.inr(x.v)}</td><td><span class="a3-tp"><b class="num ${x.pr < 0.9 ? 'neg' : ''}">${P.pct(x.pr)}</b>${sbar(Math.min(1, x.pr / 1.25), 1 / 1.25)}</span></td><td class="num">${chip(x.v, x.c, R.cmpL)}</td><td class="num">${P.num(x.b1)}</td><td class="num">${x.f1.toFixed(2)} ${pts(x.f1 / 10, x.f0 / 10).replace(/pts/, '')}</td><td class="num">${P.inr(x.opp)}</td><td>${esc(x.issue)}</td><td>${sesAv(x.ses)}</td></tr>`).join('')}</tbody></table></div>`;
    const worst = rows.slice().sort((a, b) => b.gap - a.gap).slice(0, 2); const share = P.sum(worst, 'gap') / Math.max(1, totGap);
    const ai = insight(worst.length && totGap > 0 ? `${worst.map((x) => esc(x.name)).join(' and ')} hold ${P.pct(share)} of the gap to expected pace` : 'Every dark store is at expected pace', worst.length && totGap > 0 ? `Closing them recovers ${P.inr(P.sum(worst, 'gap'))} of the ${P.inr(totGap)} gap.` : '', worst.length && totGap > 0 ? `${esc(worst[0].name)}: ${esc(worst[0].issue.toLowerCase())}, ${P.pct(worst[0].pr)} of expected.` : '', worst.length ? `<button type="button" class="btn xs" data-act="a3c" data-k="store" data-v="${worst[0].id}">Investigate ${esc(worst[0].name)}</button>` : '');
    const detail = S.ctx.store ? storeDetail(rows.find((x) => x.id === S.ctx.store), R) : '';
    return card('a3-geo', `${head('Where it is happening', `Dark stores against target pace and last period · responsible SEs`, `${seg('gv', [['map', 'Map'], ['table', 'Table']], tableV ? 'table' : 'map')}`)}
      ${tableV ? tbl : `<div class="a3-gm"><div class="a3-mapw"><div class="a3-mmt">${P.ddF ? P.ddF('a3-mm', 'Map shows', MM.map(([k, l]) => [k, l]), mm, 'a3mm', { on: false }) : seg('mm', MM, mm)}</div><div id="a3-map-slot" class="a3-map"><div class="a3-mapl">Loading map…</div></div><div class="c5-lg a3-mlg">${lgd}</div></div>
        <div class="a3-wlw"><div class="a3-wlt">${P.ddF ? P.ddF('a3-wl', 'Watchlist', Object.entries(WL).map(([k, v]) => [k, v[0]]), wl, 'a3wl', { on: false }) : seg('wl', Object.entries(WL).map(([k, v]) => [k, v[0]]), wl)}</div>${wlh}</div></div>`}
      <div class="a3-geoai">${ai}</div>
      ${detail}`, 'a3-geo');
  }
  function storeDetail(x, R) {
    if (!x) return '';
    const ms = D.mechanics.filter((m) => m.store === x.id && (!P.geoOK || P.geoOK(m))); const OP = [['reactivation', 'Win back lapsed customers', 'reorder'], ['first_order', 'Get a first order', 'firstorder'], ['repeat', 'Reorder due', 'reorder'], ['add_line', 'Add a product line', ''], ['partnr_switch', 'Switch to Partnr', 'partnr']].map(([k, l, q]) => { const xs = ms.filter((m) => m.opp === k); return { l, n: xs.length, v: P.sum(xs, (m) => m.oppValue || 0), href: '#/mechanics?tab=all&store=' + x.id + (q ? '&opp=' + q : '') }; }).filter((o) => o.n).sort((a, b) => b.v - a.v).slice(0, 3);
    const seRows = x.ses.map((s) => { const v = P.pv(s, 'gmv', R.cur), t = tgtFor([s], 'gmv', R); return { s, v, r: v / Math.max(1, t) / Math.max(0.01, R.exp) }; }).sort((a, b) => a.r - b.r);
    return `<div class="a3-sd"><div class="a3-sdh"><b>${esc(x.name)}</b><span class="a3-mu">${esc(cityName(x.city))} · ${P.num(x.ses.length)} SEs</span><button type="button" class="btn xs" data-act="a3c" data-k="store" data-v="">${P.ic('x')} Clear</button></div>
      <div class="a3-sdg"><div><span class="l">Performance</span><b class="num">${P.inr(x.v)}</b><span>${P.pct(x.pr)} of expected pace · ${chip(x.v, x.c, R.cmpL)} ${esc(R.short)}</span></div>
        <div><span class="l">Why</span>${x.drv.map((d) => `<span class="a3-why"><em>${esc(d.l)}</em><b class="num ${d.e >= 0 ? 'pos' : 'neg'}">${fmtD('gmv', d.e)}</b></span>`).join('')}</div>
        <div><span class="l">Opportunities ${badge('est')}</span>${OP.map((o) => `<a class="a3-why" href="${o.href}"><em>${esc(o.l)} · ${P.num(o.n)}</em><b class="num">${P.inr(o.v)}</b></a>`).join('') || '<span class="a3-mu">None open</span>'}</div>
        <div><span class="l">Responsible SEs</span>${seRows.slice(0, 4).map((r) => `<a class="a3-why" href="${P.L.se(r.s.id)}">${P.av(r.s.name, r.s.photo, 'sm')}<em>${esc(r.s.name)}</em><b class="num ${r.r < 0.9 ? 'neg' : ''}">${P.pct(r.r)}</b></a>`).join('')}</div></div>
      <div class="a3-mu small">The whole page now shows ${esc(x.name)} only. Clear the chip at the top to go back.</div></div>`;
  }
  // Leaflet map: one persistent instance, re-attached after each render (same base map as Customers & Opportunities)
  let mapHost = null, map = null, lay = null, fitSig = '', osmReq = false;
  function ensureMap() {
    if (map || !window.L) return; const L = window.L; mapHost = document.createElement('div'); mapHost.className = 'a3-mh'; mapHost.innerHTML = '<div class="a3-mm"></div>';
    map = L.map(mapHost.firstChild, { zoomControl: true, attributionControl: false, minZoom: 8, maxZoom: 14, zoomSnap: 0.25, scrollWheelZoom: false }); map.setView([28.6, 77.2], 10);
    map.createPane('a3bub').style.zIndex = 620; lay = L.layerGroup().addTo(map);
    if (P.osmBase && !osmReq) { osmReq = true; P.osmBase(map).catch(() => null); }
  }
  function drawMap() {
    if (!map) return; const L = window.L; lay.clearLayers(); const rows = GEO.rows.filter((x) => x.ll && (!GEO.city || x.city === GEO.city || GEO.sel)); const mm = GEO.mm;
    rows.forEach((x) => { const on = GEO.sel === x.id; const dim = GEO.sel && !on; const r = sizeOf(x, mm, GEO.rows); const col = colorOf(x, mm);
      const c = L.circleMarker(x.ll, { pane: 'a3bub', radius: r, color: on ? '#14224a' : '#fff', weight: on ? 3 : 1.5, fillColor: col, fillOpacity: dim ? 0.25 : 0.82 });
      c.bindTooltip(`<b>${esc(x.name)}</b><br>${P.inr(x.v)} · ${P.pct(x.pr)} of expected pace<br>${esc(x.issue)}<br><span style="color:#6d7794">SEs: ${esc(x.ses.map((s) => s.name.split(' ')[0]).join(', '))}</span>`, { direction: 'top', offset: [0, -r] });
      c.on('click', () => { P.A.a3c({ k: 'store', v: x.id }); P.render(); }); c.addTo(lay);
      L.marker(x.ll, { pane: 'a3bub', interactive: false, icon: L.divIcon({ className: 'a3-ml', html: `<span>${esc(x.name)}</span>`, iconSize: [120, 14], iconAnchor: [60, -r - 2] }) }).addTo(lay); });
    const sig = rows.map((x) => x.id).join(',') + '|' + (GEO.sel || '');
    if (sig !== fitSig && rows.length) { fitSig = sig; const pick = GEO.sel ? rows.filter((x) => x.id === GEO.sel || x.city === (D.storeById[GEO.sel] || {}).city) : rows; map.fitBounds(L.latLngBounds(pick.map((x) => x.ll)).pad(0.08), { maxZoom: GEO.sel ? 12 : 11 }); }
  }
  P.after.push(() => { const slot = document.getElementById('a3-map-slot'); if (!slot || !window.L) return; ensureMap(); if (!map) return; slot.innerHTML = ''; slot.appendChild(mapHost); map.invalidateSize(); drawMap(); });

  /* ================= 4 · Customer purchase behaviour (20 Nov · 3 variations) ================= */
  function customers(ses, R, X) {
    const short = ['today', 'yday'].includes(R.cur); // one day is too short to see how often customers buy
    if (short) { R = Object.assign({}, R, { cur: 'l7', cmp: 'l7prev', c: (o) => o.daysAgo <= 6, p: (o) => o.daysAgo >= 7 && o.daysAgo <= 13, short: 'vs previous 7 days', cmpL: 'vs previous 7 days', label: 'Last 7 days' }); X = recs(ses, R); }
    const c = S.ctx; const cur = ctxOrders(X.cur, X, 'c').filter((o) => true), prv = ctxOrders(X.prv, X, 'p');
    const pmC = perMech(c.seg ? X.cur : cur), pmP = perMech(c.seg ? X.prv : prv);
    const dist = (pm) => SEG.map(([k, l, f]) => { const xs = Object.values(pm).filter((x) => f(x.n)); return { k, l, n: xs.length, g: P.sum(xs, 'g') }; });
    const dC = dist(pmC), dP = dist(pmP); const nC = Math.max(1, P.sum(dC, 'n')), nP = Math.max(1, P.sum(dP, 'n')), gC = Math.max(1, P.sum(dC, 'g'));
    const buyers = P.tot(ses, 'buyers', R.cur), buyersP = P.tot(ses, 'buyers', R.cmp); // segment counts are shares of the headline buyers, so they add up to it
    const mx = Math.max(...dC.map((x) => x.n / nC), ...dP.map((x) => x.n / nP));
    const bars = `<div class="a3-fd">${dC.map((x, i) => { const p = dP[i]; const sc = x.n / nC, sp = p.n / nP; return `<button type="button" class="col ${c.seg === x.k ? 'on' : ''}" data-act="a3c" data-k="seg" data-v="${x.k}" title="${esc(x.l)}: ${P.num(Math.round(sc * buyers))} customers now (${P.pct(sc)}) · ${P.num(Math.round(sp * buyersP))} before (${P.pct(sp)}) · ${P.pct(x.g / gC)} of GMV">
      <span class="vv num">${P.num(Math.round(sc * buyers))}</span><span class="bb"><i class="p" style="height:${(sp / mx * 100).toFixed(1)}%"></i><i class="c" style="height:${(sc / mx * 100).toFixed(1)}%"></i></span><span class="xl">${esc(x.l)}</span><span class="gs">${P.pct(x.g / gC)} of GMV</span></button>`; }).join('')}</div>`;
    const ordPer = P.sum(Object.values(pmC), 'n') / nC, ordPerP = P.sum(Object.values(pmP), 'n') / nP; // from the same records as the bars, so the two always agree
    const rep = (pm) => { const v = Object.values(pm); return v.filter((x) => x.n >= 2).length / Math.max(1, v.length); };
    const ms = D.mechanics.filter((m) => ses.some((s) => s.id === m.se)); const firstIds = new Set(ms.filter((m) => m.life === 'new').map((m) => m.id));
    const firstO = cur.filter((o) => firstIds.has(o.mech)).length / Math.max(1, cur.length);
    const react = P.tot(ses, 'react', R.cur), reactP = P.tot(ses, 'react', R.cmp); const bv = Object.values(D.beats).flatMap((b) => b.visits.map((v) => Object.assign({ se: b.se }, v))).filter((v) => ses.some((s) => s.id === v.se) && v.type === 'reactivation');
    const bvDone = bv.filter((v) => v.status === 'done'), bvConv = bvDone.filter((v) => { const it = v.interaction && D.interactions.find((i) => i.id === v.interaction); return it && it.order; });
    const rec = [['0–7 days', (d) => d != null && d <= 7], ['8–14', (d) => d != null && d > 7 && d <= 14], ['15–28', (d) => d != null && d > 14 && d <= 28], ['29+', (d) => d != null && d > 28], ['Never', (d) => d == null]].map(([l, f]) => ({ l, n: ms.filter((m) => f(m.lastOrderDays)).length }));
    const recMx = Math.max(1, ...rec.map((x) => x.n));
    const sorted = Object.values(pmC).sort((a, b) => b.g - a.g); const top = sorted.slice(0, Math.max(1, Math.round(sorted.length * 0.1))); const conc = P.sum(top, 'g') / Math.max(1, P.sum(sorted, 'g'));
    const row = (l, v, d, s) => `<div class="a3-br"><span class="l">${l}</span><b class="num">${v}</b><span class="d">${d || ''}</span>${s ? `<span class="s">${s}</span>` : ''}</div>`;
    const s1 = dC[0].n / nC - dP[0].n / nP; const s6 = (dC[2].n + dC[3].n) / nC - (dP[2].n + dP[3].n) / nP;
    const oc = P.chg(ordPer, ordPerP) || 0;
    const obs = s6 < -0.01 ? `Frequent buyers (3+ orders) fell from ${P.pct((dP[2].n + dP[3].n) / nP)} to ${P.pct((dC[2].n + dC[3].n) / nC)} of customers` : s6 > 0.01 ? `Frequent buyers (3+ orders) rose from ${P.pct((dP[2].n + dP[3].n) / nP)} to ${P.pct((dC[2].n + dC[3].n) / nC)} of customers` : s1 > 0.01 ? `One-time buyers rose to ${P.pct(dC[0].n / nC)} of customers` : Math.abs(oc) >= 0.05 ? `Customers are ordering ${oc > 0 ? 'more' : 'less'} often ${esc(R.short)}` : `Purchase frequency is steady ${esc(R.short)}`;
    return card('a3-cus', `${head('Customer purchase behaviour', `How often customers buy, and who brings the GMV · ${esc(R.label)}${short ? ' (a single day is too short to show buying frequency)' : ''}`, src('Order records, scaled to buying customers'))}
      ${insight(obs, `Orders per customer ${ordPer >= ordPerP ? 'rose' : 'fell'} from ${ordPerP.toFixed(2)} to ${ordPer.toFixed(2)}.`, `${P.pct(dC[2].g / gC + dC[3].g / gC)} of GMV comes from customers with 3+ orders.`, '')}
      <div class="a3-2i"><div><div class="a3-sh">Purchase frequency <span>customers by number of orders · dark = now, light = before · click to investigate</span></div>${bars}</div>
      <div><div class="a3-sh">Behaviour</div>
        ${row('Orders per customer', ordPer.toFixed(2), chip(ordPer, ordPerP, R.cmpL), '')}
        ${row('Repeat purchase rate', P.pct(rep(pmC)), pts(rep(pmC), rep(pmP)), 'customers with 2+ orders')}
        ${row('First-time purchases', P.pct(firstO), '', 'share of orders from new customers')}
        ${row('Reactivated customers', P.num(react), chip(react, reactP, R.cmpL), `beat win-back visits: ${P.num(bvConv.length)} of ${P.num(bvDone.length)} done converted today`)}
        ${row('Revenue concentration', P.pct(conc), '', 'of GMV from the top 10% of customers')}
        <div class="a3-sh sm">Purchase recency <span>all customers in scope, days since last order</span></div>
        <div class="a3-rc">${rec.map((x) => `<span class="c" title="${esc(x.l)}: ${P.num(x.n)} customers"><i style="height:${(x.n / recMx * 100).toFixed(1)}%" class="${x.l === '15–28' ? 'w' : x.l === '29+' || x.l === 'Never' ? 'q' : ''}"></i><b class="num">${P.num(x.n)}</b><em>${x.l}</em></span>`).join('')}</div>
      </div></div>
      <div class="a3-note">${ic('info', 13)}<span>Customer-level actions (win-back lists, assignments) stay in <a href="#/mechanics?tab=all">Customers &amp; Opportunities</a>.</span></div>`, 'a3-cus');
  }

  /* ================= 5 · Product & brand (20 Nov · 3 variations): sales and demand, growing or falling ================= */
  // Sales = GMV; demand = customers buying it. Both now vs the comparison window, from order lines scaled to the headline totals.
  const QD = { SD: ['Growing', 'Sales and buyers up', 'Keep it stocked', 'g'], sD: ['Smaller baskets', 'Buyers up, sales down', 'Grow the basket', 'n'], Sd: ['Fewer buyers', 'Sales up, buyers down', 'Widen reach', 'n'], sd: ['Falling', 'Sales and buyers down', 'Check stock & price', 'r'] };
  function prodData(X, lvl) {
    const cur = ctxOrders(X.cur, X, 'c'), prv = ctxOrders(X.prv, X, 'p'); const cat = S.ctx.cat;
    const rawC = P.sum(cur, (o) => lineVal(o)), rawP = P.sum(prv, (o) => lineVal(o)); const Fc = P.sum(cur, 'amount') * X.Fg / Math.max(1, rawC), Fp = P.sum(prv, 'amount') * X.Fgp / Math.max(1, rawP);
    const agg = (xs, F) => { const m = {}; let pG = 0, tG = 0; xs.forEach((o) => (o.lines || []).forEach((l) => { const s = skOf(l); if (cat && s.cat !== cat) return; const k = lvl === 'sku' ? l.sku : s.cat; if (!k) return; const v = l.qty * l.price * F; tG += v; if (isP(l)) pG += v; const x = m[k] || (m[k] = { g: 0, p: 0, u: 0, b: new Set() }); x.g += v; x.u += l.qty; x.b.add(o.mech); if (isP(l)) x.p += v; })); return { m, pG, tG }; };
    const A = agg(cur, Fc), Bp = agg(prv, Fp); const E = { g: 0, p: 0, u: 0, b: new Set() };
    let items = P.uniq(Object.keys(A.m).concat(Object.keys(Bp.m))).map((k) => { const x = A.m[k] || E, y = Bp.m[k] || E; const sk = D.skuById[k] || {};
      const it = { k, name: lvl === 'sku' ? sk.name || k : (D.categories.find((cc) => cc.id === k) || {}).name || k, cat: lvl === 'sku' ? sk.cat : k, g: x.g, gp: y.g, b: x.b.size * X.Fb, bp: y.b.size * X.Fbp, u: x.u * X.Fo, sh: x.p / Math.max(1, x.g), shp: y.p / Math.max(1, y.g), partnr: !!(sk.partnr || sk.brand === 'Partnr') };
      it.sc = it.gp ? it.g / it.gp - 1 : it.g ? 1 : 0; it.dc = it.bp ? it.b / it.bp - 1 : it.b ? 1 : 0; it.q = (it.sc >= 0 ? 'S' : 's') + (it.dc >= 0 ? 'D' : 'd'); return it; }).filter((x) => x.g > 0 || x.gp > 0);
    if (lvl === 'sku') items = items.sort((a, b) => b.g - a.g).slice(0, 24);
    return { items, share: A.pG / Math.max(1, A.tG), shareP: Bp.pG / Math.max(1, Bp.tG), pG: A.pG, tG: A.tG };
  }
  const chg = (x) => `<span class="a3-d ${x >= 0 ? 'up' : 'dn'}">${x >= 0 ? '▲' : '▼'} ${P.pct(Math.abs(x))}</span>`;
  function products(ses, R, X) {
    const lvl = S.pl === 'sku' ? 'sku' : 'cat'; const Pd = prodData(X, lvl); const its = Pd.items; const cat = S.ctx.cat;
    const nm = (x) => (lvl === 'cat' ? `<button type="button" class="a3-in ${cat === x.k ? 'on' : ''}" data-act="a3c" data-k="cat" data-v="${x.k}" title="Investigate ${esc(x.name)} across the page">${esc(x.name)}</button>` : `<span class="a3-in sk">${esc(x.name)}${x.partnr ? ' <em>Partnr</em>' : ''}</span>`);
    const brand = `<div class="a3-br1"><span class="lb">Partnr share</span><b class="num">${P.pct(Pd.share)}</b>${pts(Pd.share, Pd.shareP)}<span class="bar"><i style="width:${(Pd.share * 100).toFixed(1)}%"></i></span></div>`;
    const tg = Math.max(1, P.sum(its, 'g')); const fall = its.filter((x) => x.q === 'sd').sort((a, b) => b.gp - a.gp)[0]; const grow = its.filter((x) => x.q === 'SD').sort((a, b) => b.g - a.g)[0];
    const hd = head('Products & brands', `Sales vs buyers ${esc(R.short)}${cat ? ` · ${esc((D.categories.find((c) => c.id === cat) || {}).name)} only` : ''}`, `<a class="cc-va" href="#/products">View all ${ARR}</a>`);
    let body;
    {
 // A · Quadrant grid (as in the collection-difficulty grid): where each item falls tells you what to do
      const cell = (k) => { const q = QD[k]; const xs = its.filter((x) => x.q === k).sort((a, b) => b.g - a.g); const g = P.sum(xs, 'g');
        if (!xs.length) return `<div class="a3-qc e"><span class="t">${q[0]}</span><span class="a3-mu small">Nothing here ${esc(R.short)}</span></div>`;
        return `<div class="a3-qc ${q[3]}"><span class="t">${q[0]}</span><b class="num">${P.inr(g)}</b><span class="s">${P.pct(g / tg)} of sales</span><span class="its">${xs.slice(0, 2).map(nm).join('')}${xs.length > 2 ? `<em>+${xs.length - 2}</em>` : ''}</span><span class="a">${q[2]}</span></div>`; };
      body = `<div class="a3-qg"><span class="ya">Buyers →</span><div class="a3-qgi">${cell('sD')}${cell('SD')}${cell('sd')}${cell('Sd')}</div><span class="xa">Sales →</span></div>`;
    }
    const tbl = `<div class="a3-tw"><table class="c5-t a3-t"><thead><tr><th>${lvl === 'sku' ? 'SKU' : 'Category'}</th><th class="num">Sales</th><th class="num">Sales change</th><th class="num">Buyers</th><th class="num">Buyers change</th><th class="num">Units</th><th class="num">Partnr share</th></tr></thead><tbody>
      ${its.slice().sort((a, b) => b.g - a.g).map((x) => `<tr><td>${nm(x)}</td><td class="num">${P.inr(x.g)} <span class="a3-mu">${P.pct(x.g / tg)}</span></td><td class="num">${chg(x.sc)}</td><td class="num">${P.num(Math.round(x.b))}</td><td class="num">${chg(x.dc)}</td><td class="num">${P.num(Math.round(x.u))}</td><td class="num">${P.pct(x.sh)} ${pts(x.sh, x.shp)}</td></tr>`).join('')}</tbody></table></div>`;
    return card('a3-prd a3-pn', `${hd}<div class="a3-plv">${seg('pl', [['cat', 'Categories'], ['sku', 'SKUs']], lvl)}</div>${brand}${body}${S.open.ptab ? tbl : ''}<button type="button" class="a3-more" data-act="a3o" data-k="ptab">${S.open.ptab ? 'Hide the full table' : 'Show the full table'}</button>`, 'a3-prd');
  }

  /* ================= 6 · Order sources & field influence ================= */
  function sources(ses, R, X) {
    // Did the order come through an SE, or organically? Visits and calls are logged for the last 3 days, so this section uses that window (or today).
    const c = S.ctx; const days = R.cur === 'today' ? 0 : 2; const ids = new Set(ses.map((x) => x.id));
    const O = D.orders.filter((o) => !o.kam && o.status !== 'Cancelled' && o.se && ids.has(o.se) && o.daysAgo <= days && (R.cur !== 'today' || hmin(o.time) <= D.nowMin) && (!c.cat || (o.lines || []).some((l) => skOf(l).cat === c.cat)));
    const se = O.filter((o) => originOf(o) === 'se'), org = O.filter((o) => originOf(o) === 'org'); const n = Math.max(1, O.length); const gT = Math.max(1, P.sum(O, 'amount'));
    const via = (k) => se.filter((o) => viaOf(o) === k);
    const V = [['visit', 'After a visit', 'SE visited the shop, then the order came'], ['call', 'After a call', 'SE called, then the order came'], ['placed', 'Placed by the SE', 'SE placed it, no visit or call logged']].map(([k, l, d]) => { const xs = via(k); return { k, l, d, n: xs.length, g: P.sum(xs, 'amount') }; });
    const big = (k, l, d, xs, cls) => `<button type="button" class="a3-og ${cls} ${c.src === k ? 'on' : ''}" data-act="a3c" data-k="src" data-v="${k}" title="Show only these orders across the page"><span class="l">${l}</span><b class="num">${P.pct(xs.length / n)}</b><span class="s">${P.num(xs.length)} orders · ${P.inr(P.sum(xs, 'amount'))} · ${P.pct(P.sum(xs, 'amount') / gT)} of GMV</span><span class="d">${d}</span></button>`;
    const split = `<div class="a3-ogs">${big('se', 'Through your SEs', 'Placed by an SE, or followed an SE visit or call', se, 'se')}${big('org', 'Organic', 'Customer ordered on their own, no SE contact logged', org, 'org')}</div>`;
    const sub = `<div class="a3-ogv"><span class="h">How SE orders came in</span>${V.map((x) => `<div class="a3-s2"><span class="l">${x.l}</span><b class="num">${P.pct(x.n / Math.max(1, se.length))}</b><span class="s">${P.num(x.n)} orders · ${P.inr(x.g)}</span></div>`).join('')}</div>`;
    const open = !!S.open.src;
    const byStore = Object.entries(P.groupBy(O, (o) => o.store)).map(([id, xs]) => { const s2 = xs.filter((o) => originOf(o) === 'se'); return { id, n: xs.length, se: s2.length / xs.length, v: s2.filter((o) => viaOf(o) === 'visit').length / Math.max(1, s2.length), cl: s2.filter((o) => viaOf(o) === 'call').length / Math.max(1, s2.length) }; }).sort((a, b) => a.se - b.se);
    const det = `<div class="a3-tw a3-srcd"><table class="c5-t a3-t"><thead><tr><th>Dark store</th><th class="num">Orders</th><th>Through SEs</th><th class="num">After a visit</th><th class="num">After a call</th><th class="num">Organic</th></tr></thead><tbody>
      ${byStore.map((x) => `<tr><td><b>${esc(storeName(x.id))}</b></td><td class="num">${P.num(x.n)}</td><td><span class="a3-tp"><b class="num">${P.pct(x.se)}</b><span class="a3-pb"><i style="width:${(x.se * 100).toFixed(1)}%"></i></span></span></td><td class="num">${P.pct(x.v)}</td><td class="num">${P.pct(x.cl)}</td><td class="num">${P.pct(1 - x.se)}</td></tr>`).join('')}</tbody></table></div>`;
    return card('a3-srcs', `${head('Order sources', `Did the order come through your SEs, or on its own? · ${R.cur === 'today' ? 'today' : 'last 3 days'} (visit and call logs)`, `<button type="button" class="a3-more t" data-act="a3o" data-k="src">${open ? 'Hide details' : 'By dark store'}</button>`)}
      ${O.length ? `<div class="a3-ogw">${split}${sub}</div>${open ? det : ''}<div class="a3-note">${ic('info', 13)}<span>“Through your SEs” means an SE placed the order or it followed a logged visit or call. It shows the SE was involved, not that the visit or call alone caused it.</span></div>` : `<div class="c5-empty">No orders in this window yet.</div>`}`, 'a3-srcs');
  }

  /* ================= 7 · Lost sales & how to win them back ================= */
  function lost(ses, R, X) {
    const c = S.ctx; const ids = new Set(ses.map((s) => s.id)); const ms = D.mechanics.filter((m) => m.se && ids.has(m.se) && (!P.geoOK || P.geoOK(m)) && (!c.store || m.store === c.store));
    const left = Math.max(0, D.monthDays - D.elapsedDays); const tf = Math.min(1, left / 10); // share of a ~2-week sales cycle still left this month
    const working = ses.filter((s) => !['leave', 'off'].includes((s.att || {}).status)).length; const cap = working * 6 * left; // completed visits the field can still make (≈6/SE/day)
    const V = Object.values(D.beats).flatMap((b) => b.visits.map((v) => Object.assign({ se: b.se }, v))).filter((v) => ids.has(v.se)); const intById = Object.fromEntries(D.interactions.map((i) => [i.id, i]));
    const conv = (ty) => { const xs = V.filter((v) => v.type === ty && v.status === 'done'); const ok = xs.filter((v) => { const it = v.interaction && intById[v.interaction]; return it && it.order; }); return xs.length >= 3 ? ok.length / xs.length : null; };
    const topOf = (arr, f, n = 2) => Object.entries(P.groupBy(arr, f)).sort((a, b) => b[1].length - a[1].length).slice(0, n).map(([k]) => k);
    const catTop = (orders) => topOf(orders.flatMap((o) => (o.lines || []).map((l) => skOf(l).cat)), (x) => x).map((k) => (D.categories.find((cc) => cc.id === k) || {}).name || k);
    const allC = X.all.filter((o) => (o.status === 'Cancelled' || o.status === 'Not delivered' || o.status === 'Returned') && (!c.store || o.store === c.store)); const cxl = allC.filter(R.c), cxlP = allC.filter(R.p);
    const ctrl = cxl.filter((o) => ['Credit not approved', 'Price changed', 'Delivery delay'].includes(o.cancelReason) || o.status !== 'Cancelled');
    const inv = D.interactions.filter((i) => ids.has(i.se) && (i.issues || []).includes('inventory') && !i.order && (!c.store || i.store === c.store)); const aovOf = (id) => ((D.mechById[id] || {}).aov) || 2500;
    const oos = D.skus.filter((s) => s.stockOk === false);
    const oppSet = (k) => ms.filter((m) => m.opp === k);
    const L = [
      { k: 'fail', t: 'obs', l: 'Failed or abandoned orders', s: 'Cancelled, not delivered or returned', n: cxl.length, nP: cxlP.length, v: P.sum(cxl, 'amount'), stores: topOf(cxl, (o) => o.store).map(storeName), cats: catTop(cxl), team: 'Ops & delivery', p: ctrl.length / Math.max(1, cxl.length) * 0.5, why: 'Recoverable part = credit, price and delivery issues (fixable); duplicates and "ordered elsewhere" are not', href: '#/orders', act: 'Orders & Service' },
      { k: 'stock', t: 'obs', l: 'Stock-related unmet demand', s: `Visits/calls logging an inventory issue with no order${oos.length ? ` · ${P.num(oos.length)} SKUs out of stock` : ''}`, n: inv.length, nP: null, v: P.sum(inv, (i) => aovOf(i.mech)), stores: topOf(inv, (i) => i.store).map(storeName), cats: oos.slice(0, 2).map((s) => (D.categories.find((cc) => cc.id === s.cat) || {}).name).filter(Boolean), team: 'Supply / dark store', p: 0.45, why: 'Value = each customer’s usual order (estimated); recoverable once stock is back', href: '#/products', act: 'Products & Brands', window: 'last 3 days' },
      { k: 'repeat', t: 'est', l: 'Missed repeat purchases', s: 'Customers past their usual reorder window', n: oppSet('repeat').length, v: P.sum(oppSet('repeat'), 'oppValue'), stores: topOf(oppSet('repeat'), (m) => m.store).map(storeName), cats: [], team: 'Field SEs', p: conv('repeat') ?? 0.4, why: 'Likelihood = today’s repeat-visit conversion', href: '#/mechanics?tab=all&opp=reorder', act: 'Customers & Opportunities' },
      { k: 'first', t: 'est', l: 'Unconverted first orders', s: 'Onboarded customers who never ordered', n: oppSet('first_order').length, v: P.sum(oppSet('first_order'), 'oppValue'), stores: topOf(oppSet('first_order'), (m) => m.store).map(storeName), cats: [], team: 'Field SEs', p: conv('first_order') ?? 0.25, why: 'Likelihood = today’s first-order visit conversion', href: '#/mechanics?tab=all&opp=firstorder', act: 'Customers & Opportunities' },
      { k: 'react', t: 'est', l: 'Lapsed customers', s: 'Ordered before, nothing in 28+ days', n: oppSet('reactivation').length, v: P.sum(oppSet('reactivation'), 'oppValue'), stores: topOf(oppSet('reactivation'), (m) => m.store).map(storeName), cats: [], team: 'Field SEs', p: conv('reactivation') ?? 0.2, why: 'Likelihood = today’s win-back visit conversion', href: '#/mechanics?tab=all&opp=reorder', act: 'Customers & Opportunities' },
    ];
    // field capacity: SE-led opportunities share the visits the team can still make this month
    const fieldN = P.sum(L.filter((x) => x.team === 'Field SEs'), 'n'); const capF = Math.min(1, cap / Math.max(1, fieldN));
    L.forEach((x) => { x.rec = x.v * x.p * (x.team === 'Field SEs' ? tf * capF : x.k === 'stock' ? tf : 1); x.capF = x.team === 'Field SEs' ? capF : 1; });
    const obs = P.sum(L.filter((x) => x.t === 'obs'), 'v'), est = P.sum(L.filter((x) => x.t === 'est'), 'v'), rec = P.sum(L, 'rec');
    const T = monthT(ses, 'gmv'), mtd = val(ses, 'gmv', 'mtd'); const pj = mtd / Math.max(1, D.elapsedDays) * D.monthDays; const short = Math.max(0, T - pj);
    const order = L.slice().sort((a, b) => b.rec - a.rec);
    const tiers = `<div class="a3-tiers"><div><span class="l">${badge('obs')} Observed missed demand</span><b class="num">${P.inr(obs)}</b><span class="s">recorded failed orders and stock-outs</span></div><span class="op">≠</span>
      <div><span class="l">${badge('est')} Estimated opportunity</span><b class="num">${P.inr(est)}</b><span class="s">model value of open customer opportunities</span></div><span class="op">→</span>
      <div class="rec"><span class="l">${badge('rec')} Recoverable this month</span><b class="num">${P.inr(rec)}</b><span class="s">${short > 0 ? `covers ${P.pct(Math.min(1, rec / short))} of the ${P.inr(short)} projected shortfall` : 'month is projected on target'}</span></div></div>`;
    const tbl = `<div class="a3-tw"><table class="c5-t a3-t a3-lt"><thead><tr><th>Opportunity</th><th class="num">Affected</th><th class="num">Value</th><th class="num">Trend</th><th>Where · owner</th><th>Likelihood</th><th class="num">Recoverable</th><th></th></tr></thead><tbody>
      ${order.map((x, i) => `<tr title="${esc(x.why)}${x.capF < 1 ? ` · field capacity covers ${P.pct(x.capF)} of these this month` : ''}"><td><span class="a3-ln"><em>${i + 1}</em><span><b>${esc(x.l)}</b> ${badge(x.t)}<span class="c5-muted">${esc(x.s)}${x.window ? ` · ${x.window}` : ''}</span></span></span></td><td class="num">${P.num(x.n)}</td><td class="num">${P.inr(x.v)}</td><td class="num">${x.nP == null ? '<span class="a3-mu">—</span>' : chip(x.n, x.nP, R.cmpL, true)}</td>
        <td>${esc(x.stores.join(', ') || '—')}<span class="c5-muted">${x.cats.length ? esc(P.uniq(x.cats).join(', ')) + ' · ' : ''}${esc(x.team)}</span></td><td><span class="a3-tp"><b class="num">${P.pct(x.p)}</b>${sbar(x.p, null)}</span></td><td class="num"><b>${P.inr(x.rec)}</b></td><td class="a3-ra"><a class="btn xs" href="${x.href}" title="Open ${esc(x.act)}">${esc(x.act.split(' ')[0])} ${ARR}</a></td></tr>`).join('')}</tbody></table></div>`;
    const t1 = order[0];
    return card('a3-lost', `${head('Lost sales & recovery', 'What business is being missed, and how much can still be won this month', '')}
      ${insight(short > 0 ? `${P.inr(rec)} looks recoverable against a ${P.inr(short)} projected shortfall` : `${P.inr(rec)} looks recoverable this month`, `Start with ${esc(t1.l.toLowerCase())}: ${P.inr(t1.rec)} at ${P.pct(t1.p)} likelihood.`, `Ranked by recoverable value = value × likelihood × time left (${P.num(Math.round(left))} working days) × field capacity.`, `<a class="btn xs" href="${t1.href}">Open ${esc(t1.act)}</a>`)}
      ${tiers}${tbl}
      <div class="a3-note">${ic('info', 13)}<span>Likelihoods use today’s beat-visit conversion by objective where there are enough visits, otherwise a prototype default. Recoverable values are estimates, not commitments. Beat plans, assignments and nudges are managed in their own modules.</span></div>`, 'a3-lost');
  }

  /* ================= page ================= */
  const STEPS = [['a3-perf', 'Performance'], ['a3-drv', 'Drivers'], ['a3-geo', 'Geography'], ['a3-cus', 'Customers'], ['a3-prd', 'Products'], ['a3-srcs', 'Order sources'], ['a3-lost', 'Lost sales']];
  function ctxBar(R) {
    const c = S.ctx; const chips = [];
    if (c.city && !c.store) chips.push(['city', `City: ${cityName(c.city)}`]); if (c.store) chips.push(['store', `Dark store: ${storeName(c.store)}`]);
    if (c.cat) chips.push(['cat', `Category: ${(D.categories.find((x) => x.id === c.cat) || {}).name || c.cat}`]); if (c.seg) chips.push(['seg', `Customers: ${(SEG.find((x) => x[0] === c.seg) || [])[1]}`]); if (c.src) chips.push(['src', `Orders: ${c.src === 'se' ? 'through SEs' : 'organic'}`]);
    const notGeo = chips.some((x) => ['cat', 'seg', 'src'].includes(x[0]));
    return `<div class="a3-bar"><div class="a3-ctx">${chips.length ? `<span class="a3-mu">Investigating:</span>${chips.map(([k, l]) => `<span class="a3-chip">${esc(l)}<button type="button" data-act="a3c" data-k="${k}" data-v="" aria-label="Remove ${esc(l)}">×</button></span>`).join('')}<button type="button" class="a3-reset" data-act="a3r">Reset</button>${notGeo ? `<span class="a3-mu small">Category, customer and source selections apply to Customers, Products, Order sources and Lost sales; the top three sections follow geography only.</span>` : ''}` : `<span class="a3-mu">${ic('info', 13)} Click a dark store, category, frequency segment or order source anywhere to investigate it across the page.</span>`}
      <span class="a3-win" title="Reporting window and comparison">${ic('calendar', 13)} ${esc(R.lab)} <span class="a3-mu">vs ${esc(R.cl)}</span></span></div></div>`;
  }

  P.route('analytics3', {
    title: 'Sales Analytics (v2)', heading: 'Sales Analytics', hdr2: true, periodSeg: true, filters: ['cluster', 'city', 'store'],
    crumbs: () => [['Business Intelligence', '#/analytics'], ['Sales Analytics (v2)']],
    render: () => {
      const R = per(); const ses = scopeSes();
      if (!ses.length) return `<div class="c5 c5-v2 a3">${ctxBar(R)}${P.empty('No SEs in this selection', 'Widen the territory filter or reset the investigation.', 'chart')}</div>`;
      const X = recs(ses, R);
      const empty = !X.cur.length;
      return `<div class="c5 c5-v2 a3">${ctxBar(R)}
        <div class="a3-l1" id="a3-perf">${perf(ses, R)}<div class="a3-73">${trendCard(ses, R)}${drivers(ses, R, X)}</div>${S.drv && ['cust', 'freq', 'aov'].includes(S.drv) ? driverDeep(ses, R, X, drvCalc(ses, R).D.find((x) => x.k === S.drv)) : ''}</div>
        ${geography(R)}
        ${empty ? card('', `<div class="c5-empty">No orders recorded yet for ${esc(R.lab)} in this selection. Pick a longer period.</div>`) : `<div class="a3-73">${customers(ses, R, X)}${products(ses, R, X)}</div>${sources(ses, R, X)}${lost(ses, R, X)}`}
        <div class="a3-foot">${P.fresh ? P.fresh('sales') : ''}</div>
      </div>`;
    },
  });

  P.css(`
  .a3{display:flex;flex-direction:column;gap:16px}.a3 .a3-c{min-width:0;margin:0!important;width:auto!important}
  .a3 .a3-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:start}@media (max-width:1100px){.a3 .a3-2{grid-template-columns:1fr}}
  .a3 .a3-2i{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px;margin-top:4px}@media (max-width:1300px){.a3 .a3-2 .a3-2i{grid-template-columns:1fr}}@media (max-width:900px){.a3 .a3-2i{grid-template-columns:1fr}}
  .a3 .a3-tag{margin-left:8px;font-size:11.5px;font-weight:500;color:#5b6478;background:#eef1f6;border-radius:999px;padding:2px 8px;vertical-align:2px}
  .a3 .a3-mu{color:#8a93a8}.a3 .neg,.a3 b.neg{color:#c0322a}.a3 .pos,.a3 b.pos{color:#0b7a47}.a3 .small{font-size:12px}
  .a3 .a3-src{font-size:11.5px;color:#6d7794;background:#f4f6fa;border-radius:6px;padding:3px 8px;white-space:nowrap}
  .a3 .a3-bd{display:inline-block;font-size:10.5px;font-weight:600;letter-spacing:.02em;border-radius:5px;padding:1px 6px;vertical-align:1px;white-space:nowrap}.a3 .a3-bd.obs{background:#e7f1ff;color:#163a7f}.a3 .a3-bd.est{background:#fff4dc;color:#8a5a00}.a3 .a3-bd.rec{background:#e3f5ec;color:#0b6b3e}.a3 .a3-bd.calc{background:#eef1f6;color:#4a5470}.a3 .a3-bd.fa{background:#f1ecfd;color:#5b3fb3}.a3 .a3-bd.mock{background:#f3f4f6;color:#6b7280}
  .a3 .a3-d{font-size:11.5px;font-weight:600;white-space:nowrap}.a3 .a3-d.up{color:#0b7a47}.a3 .a3-d.dn{color:#c0322a}
  .a3 .a3-ai{margin:0 0 12px}.a3 .a3-ai em{font-style:normal;color:#6d7794}
  .a3 .a3-seg{display:inline-flex;flex-wrap:wrap}.a3 .c5-h{flex-wrap:wrap;row-gap:8px}.a3 .c5-h .c5-r{display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-width:0;max-width:100%}
  .a3 .a3-note{display:flex;gap:8px;align-items:flex-start;margin-top:12px;font-size:12.5px;color:#4a5470;line-height:1.45}.a3 .a3-note svg{flex:none;margin-top:2px;color:#6d7794}
  .a3 .a3-hint{display:flex;gap:8px;align-items:center;margin-top:14px;padding:10px 12px;border:1px dashed #d6dbe4;border-radius:10px;font-size:12.5px;color:#5b6478}
  .a3 .a3-sh{font-size:12px;font-weight:600;color:#14224a;margin:16px 0 8px;letter-spacing:.01em}.a3 .a3-sh span{font-weight:400;color:#8a93a8;margin-left:6px}.a3 .a3-sh.sm{margin-top:18px}
  .a3 .a3-tw{overflow-x:auto}.a3 .a3-t{width:100%;min-width:620px}.a3 .a3-t .c5-muted{display:block;font-size:12px;color:#6d7794;margin-top:2px}.a3 .a3-ra{text-align:right;white-space:nowrap}.a3 tr.a3-sel td{background:#f3f6fd!important}
  .a3 .a3-tp{display:grid;grid-template-columns:44px minmax(56px,1fr);gap:8px;align-items:center}
  .a3 .a3-db{position:relative;display:block;height:8px;border-radius:99px;background:#f1f3f7}.a3 .a3-db::after{content:"";position:absolute;left:50%;top:-3px;bottom:-3px;width:1px;background:#c9d2e4}.a3 .a3-db i{position:absolute;top:0;bottom:0;border-radius:99px}.a3 .a3-db i.up{background:#5cb88e}.a3 .a3-db i.dn{background:#e07a72}
  .a3 .a3-cc{display:grid;grid-template-columns:minmax(80px,1fr) auto;gap:10px;align-items:center}
  .a3 .a3-x{border:1px solid #e3e7ef;background:#fff;border-radius:999px;height:26px;padding:0 10px;font:500 12px Inter,system-ui,sans-serif;color:#163a7f;cursor:pointer;white-space:nowrap}.a3 .a3-x:hover{border-color:#8fb0e8}.a3 .a3-x.on{background:#14224a;border-color:#14224a;color:#fff}
  .a3 .a3-more{margin-top:12px;border:0;background:none;font:600 12.5px Inter,system-ui,sans-serif;color:#163a7f;cursor:pointer;padding:4px 0}
  /* context bar */
  .a3 .a3-bar{position:sticky;top:64px;z-index:5;display:flex;flex-direction:column;gap:8px;padding:10px 14px;background:rgba(255,255,255,.94);backdrop-filter:blur(6px);border:1px solid #e8ebf1;border-radius:12px}
  .a3 .a3-steps{display:flex;gap:4px;flex-wrap:wrap}.a3 .a3-go{border:0;background:none;cursor:pointer;font:inherit}.a3 .a3-steps button{border:0;background:none;cursor:pointer;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border-radius:999px;font:500 12.5px Inter,system-ui,sans-serif;color:#4a5470;text-decoration:none}.a3 .a3-steps button:hover{background:#f4f6fa;color:#14224a}.a3 .a3-steps em{font-style:normal;display:inline-grid;place-items:center;width:18px;height:18px;border-radius:50%;background:#eef1f6;font-size:11px;font-weight:600;color:#4a5470}
  .a3 .a3-ctx{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12.5px}.a3 .a3-chip{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 4px 0 10px;border-radius:999px;background:#14224a;color:#fff;font-weight:500}.a3 .a3-chip button{border:0;background:rgba(255,255,255,.18);color:#fff;width:18px;height:18px;border-radius:50%;cursor:pointer;line-height:1}
  .a3 .a3-reset{border:0;background:none;color:#163a7f;font:600 12.5px Inter,system-ui,sans-serif;cursor:pointer}.a3 .a3-win{margin-left:auto;display:inline-flex;align-items:center;gap:6px;color:#14224a;font-weight:500;white-space:nowrap}
  .a3-role{display:inline-flex;align-items:center;gap:8px;font-size:12.5px;color:#6d7794}
  /* 1 · performance */
  .a3 .a3-l1{display:flex;flex-direction:column;gap:16px;scroll-margin-top:110px}.a3 .a3-c{scroll-margin-top:110px}
  .a3 .a3-kpis{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}@media (max-width:1300px){.a3 .a3-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}}@media (max-width:640px){.a3 .a3-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .a3 .a3-k{min-width:0;margin:0!important;width:auto!important;cursor:pointer;text-align:left}.a3 .a3-kt{cursor:default}.a3 .a3-k.a3-on{box-shadow:inset 0 0 0 1.5px #163a7f!important;border-color:#163a7f!important}.a3 .a3-k .c5-pace{display:flex;flex-wrap:wrap;gap:2px 6px}
  .a3 .a3-gap{font-size:13px;margin:6px 0 4px}.a3 .a3-gap.neg b{color:#c0322a}.a3 .a3-gap.pos b{color:#0b7a47}.a3 .a3-neg{background:linear-gradient(180deg,#fff,#fff7f6)!important}
  .a3 .a3-ch{width:100%;height:auto;display:block;margin-top:6px}.a3 .a3-ch .g{stroke:#eef0f4}.a3 .a3-ch .yl{font:11px Inter,sans-serif;fill:#8a93a8;text-anchor:end}.a3 .a3-ch .xl{font:11px Inter,sans-serif;fill:#8a93a8;text-anchor:middle}
  .a3 .a3-ch rect.b{fill:#8fb0e8}.a3 .a3-ch rect.cur{fill:#163a7f}.a3 .a3-ch rect.lo{fill:#e8a19b}.a3 .a3-ch rect.pj{fill:#fff;stroke:#163a7f;stroke-width:1.5;stroke-dasharray:4 3}.a3 .a3-ch .ex{fill:none;stroke:#14224a;stroke-width:2}.a3 .a3-ch .pv{fill:none;stroke:#b45309;stroke-width:1.5;stroke-dasharray:3 3}.a3 .a3-ch .pvd{fill:#b45309}.a3 .a3-ch .an{font:600 11px Inter,sans-serif;fill:#c0322a;text-anchor:middle}
  .a3 .a3-lg{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:#5b6478}.a3 .a3-lg span{display:inline-flex;align-items:center;gap:6px}.a3 .a3-lg i{display:inline-block;width:12px;height:10px;border-radius:3px;background:#8fb0e8}.a3 .a3-lg i.lo{background:#e8a19b}.a3 .a3-lg i.ex{height:0;border-top:2px solid #14224a;border-radius:0}.a3 .a3-lg i.pv{height:0;border-top:2px dashed #b45309;border-radius:0;background:none}
  /* 2 · drivers */
  .a3 .a3-eq{display:flex;align-items:stretch;gap:8px;flex-wrap:wrap}.a3 .a3-eq .op{align-self:center;font:500 20px Geist,Inter,sans-serif;color:#8a93a8}
  .a3 .a3-dt{flex:1 1 180px;display:flex;flex-direction:column;gap:6px;text-align:left;padding:14px 16px;border:1px solid #e8ebf1;border-radius:12px;background:#fff;font:inherit;cursor:pointer;min-width:0}.a3 .a3-dt.tot{cursor:default;background:#f7f8fb}.a3 .a3-dt:not(.tot):hover{border-color:#8fb0e8}.a3 .a3-dt.on{border-color:#163a7f;box-shadow:inset 0 0 0 1px #163a7f}.a3 .a3-dt.big{background:linear-gradient(180deg,#fff,#f6f8fd)}
  .a3 .a3-dt .l{font-size:12.5px;color:#5b6478}.a3 .a3-dt .v{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.a3 .a3-dt .v b{font:600 22px Geist,Inter,sans-serif;color:#14224a}.a3 .a3-dt .was{font-size:12px;color:#8a93a8}.a3 .a3-dt .pc{display:flex;align-items:center;gap:6px}.a3 .a3-dt .pc em,.a3 .a3-dt .cl{font-style:normal;font-size:11.5px;color:#8a93a8}.a3 .a3-dt .ct{display:grid;grid-template-columns:minmax(60px,1fr) auto;gap:8px;align-items:center;margin-top:4px}.a3 .a3-dt .ct b{font-size:15px}.a3 .a3-dt.tot .ct{grid-template-columns:auto}
  .a3 .a3-deep{margin-top:16px;padding-top:14px;border-top:1px solid #f0f2f6}.a3 .a3-deeph{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;font-size:13px;color:#14224a}
  /* 3 · geography */
  .a3 .a3-gm{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(320px,1fr);gap:16px}@media (max-width:1100px){.a3 .a3-gm{grid-template-columns:1fr}}
  .a3 .a3-mapw{display:flex;flex-direction:column;gap:8px;min-width:0}.a3 .a3-map{position:relative;height:420px;border-radius:12px;overflow:hidden;border:1px solid #e8ebf1;background:#eef2f7}.a3 .a3-mapl{position:absolute;inset:0;display:grid;place-items:center;color:#8a93a8;font-size:13px}
  .a3-mh{position:absolute!important;inset:0}.a3-mh .a3-mm{position:absolute!important;left:0;top:0;width:100%!important;height:100%!important}.a3-ml{pointer-events:none}.a3-ml span{display:block;text-align:center;font:600 11px Inter,sans-serif;color:#14224a;text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 3px #fff;white-space:nowrap}
  .a3 .a3-mlg{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:#5b6478}.a3 .a3-mlg span{display:inline-flex;align-items:center;gap:6px}.a3 .a3-mlg i{width:10px;height:10px;border-radius:50%;display:inline-block}
  .a3 .a3-wlw{display:flex;flex-direction:column;gap:8px;min-width:0}.a3 .a3-wl{display:flex;flex-direction:column;border:1px solid #e8ebf1;border-radius:12px;overflow:hidden}
  .a3 .a3-wr{display:grid;grid-template-columns:22px minmax(0,1fr) auto auto;gap:10px;align-items:center;padding:11px 12px;border:0;border-bottom:1px solid #f0f2f6;background:#fff;text-align:left;font:inherit;cursor:pointer}.a3 .a3-wr:last-child{border-bottom:0}.a3 .a3-wr:hover{background:#f7f9fc}.a3 .a3-wr.on{background:#eef3fd}
  .a3 .a3-wr .rk{font:600 12px Geist,Inter,sans-serif;color:#8a93a8}.a3 .a3-wr .t{display:flex;flex-direction:column;min-width:0}.a3 .a3-wr .t b{font-size:13px;color:#14224a}.a3 .a3-wr .t em{font-style:normal;font-size:11.5px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.a3 .a3-wr .m{display:flex;flex-direction:column;align-items:flex-end}.a3 .a3-wr .m b{font-size:13.5px}.a3 .a3-wr .m small{font-size:11px;color:#8a93a8}
  .a3 .a3-avs{display:inline-flex;align-items:center}.a3 .a3-avs .av{width:22px;height:22px;border:2px solid #fff;margin-left:-6px}.a3 .a3-avs .av:first-child{margin-left:0}.a3 .a3-avs em{font-style:normal;font-size:11px;color:#6d7794;margin-left:3px}
  .a3 .a3-sd{margin-top:16px;padding:14px 16px;border:1px solid #c9d6f2;background:#f7f9fe;border-radius:12px}.a3 .a3-sdh{display:flex;align-items:center;gap:10px;margin-bottom:12px}.a3 .a3-sdh b{font-size:15px;color:#14224a}.a3 .a3-sdh .btn{margin-left:auto}
  .a3 .a3-sdg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-bottom:10px}@media (max-width:1000px){.a3 .a3-sdg{grid-template-columns:repeat(2,minmax(0,1fr))}}.a3 .a3-sdg>div{display:flex;flex-direction:column;gap:6px;min-width:0}.a3 .a3-sdg .l{font-size:11.5px;font-weight:600;color:#6d7794;text-transform:uppercase;letter-spacing:.04em}.a3 .a3-sdg>div>b{font:600 20px Geist,Inter,sans-serif;color:#14224a}.a3 .a3-sdg>div>span{font-size:12.5px;color:#4a5470;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
  .a3 .a3-why{display:flex;align-items:center;gap:8px;font-size:12.5px;color:#4a5470;text-decoration:none}.a3 .a3-why em{font-style:normal;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.a3 a.a3-why:hover em{color:#163a7f;text-decoration:underline}.a3 .a3-why .av{width:20px;height:20px}
  /* 4 · customers */
  .a3 .a3-fd{display:flex;align-items:stretch;gap:12px;height:210px}.a3 .a3-fd .col{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;border:0;background:none;padding:6px 2px;border-radius:10px;cursor:pointer;font:inherit}.a3 .a3-fd .col:hover{background:#f7f9fc}.a3 .a3-fd .col.on{background:#eef3fd;box-shadow:inset 0 0 0 1px #163a7f}
  .a3 .a3-fd .bb{position:relative;flex:1;width:100%;max-width:56px;display:flex;align-items:flex-end;justify-content:center;gap:4px}.a3 .a3-fd .bb i{display:block;width:45%;border-radius:4px 4px 2px 2px}.a3 .a3-fd i.p{background:#c9d6ee}.a3 .a3-fd i.c{background:#163a7f}
  .a3 .a3-fd .vv{font-size:12.5px;font-weight:600;color:#14224a}.a3 .a3-fd .xl{font-size:12px;color:#4a5470;white-space:nowrap}.a3 .a3-fd .gs{font-size:11px;color:#8a93a8;white-space:nowrap}
  .a3 .a3-br{display:grid;grid-template-columns:minmax(0,1fr) auto auto;grid-template-areas:"l v d" "s s s";gap:0 10px;align-items:baseline;padding:8px 0;border-bottom:1px solid #f0f2f6}.a3 .a3-br .l{grid-area:l;font-size:12.5px;color:#4a5470}.a3 .a3-br b{grid-area:v;font-size:15px;color:#14224a}.a3 .a3-br .d{grid-area:d}.a3 .a3-br .s{grid-area:s;font-size:11.5px;color:#8a93a8}
  .a3 .a3-rc{display:flex;gap:8px;height:96px;align-items:flex-end}.a3 .a3-rc .c{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;height:100%;justify-content:flex-end}.a3 .a3-rc i{display:block;width:100%;max-width:40px;background:#8fb0e8;border-radius:4px 4px 2px 2px}.a3 .a3-rc i.w{background:#e2a400}.a3 .a3-rc i.q{background:#d5dae4}.a3 .a3-rc b{font-size:11.5px;color:#14224a}.a3 .a3-rc em{font-style:normal;font-size:11px;color:#8a93a8;white-space:nowrap}
  /* 5 · products */
  .a3 .a3-bsb{display:flex;height:34px;border-radius:8px;overflow:hidden;gap:2px}.a3 .a3-bsb span{display:flex;align-items:center;padding:0 12px;min-width:0;white-space:nowrap;font-size:12.5px}.a3 .a3-bsb .p{background:#163a7f;color:#fff}.a3 .a3-bsb .o{flex:1;background:#dfe7f6;color:#14224a}
  .a3 .a3-bsl{display:flex;gap:18px;flex-wrap:wrap;margin-top:8px;font-size:12.5px;color:#5b6478}.a3 .a3-bsl span{display:inline-flex;align-items:center;gap:6px}.a3 .a3-bsl i{width:10px;height:10px;border-radius:3px;display:inline-block}.a3 .a3-bsl i.p{background:#163a7f}.a3 .a3-bsl i.o{background:#dfe7f6}.a3 .a3-bsl b{color:#14224a}
  .a3 .a3-pb{display:block;height:8px;border-radius:99px;background:#f1f3f7;overflow:hidden}.a3 .a3-pb i{display:block;height:100%;background:#8fb0e8}
  .a3 .a3-pt{font-size:11px;font-weight:600;color:#163a7f;background:#eef3fd;border-radius:999px;padding:2px 8px}
  /* 6 · sources */
  .a3 .a3-srb{display:flex;height:40px;gap:3px;border-radius:8px;overflow:hidden;margin-bottom:12px}.a3 .a3-srb button{border:0;color:#fff;font:600 12.5px Inter,system-ui,sans-serif;cursor:pointer;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 10px;text-align:left}.a3 .a3-srb button:first-child{color:#14224a}.a3 .a3-srb button.on{outline:3px solid #14224a;outline-offset:-3px}
  .a3 .a3-fms{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.a3 .a3-fm{display:flex;flex-direction:column;gap:2px;padding:12px;border:1px solid #f0f2f6;border-radius:10px}.a3 .a3-fm .l{font-size:12px;color:#6d7794}.a3 .a3-fm b{font:600 20px Geist,Inter,sans-serif;color:#14224a}.a3 .a3-fm .s{font-size:11.5px;color:#8a93a8}
  .a3 .a3-scr{max-height:320px;overflow:auto}.a3 .a3-2w .a3-t{min-width:0}.a3 .a3-2w td.num,.a3 .a3-2w th{white-space:nowrap}
  /* 7 · lost sales */
  .a3 .a3-tiers{display:flex;align-items:stretch;gap:10px;flex-wrap:wrap;margin-bottom:14px}.a3 .a3-tiers>div{flex:1 1 200px;display:flex;flex-direction:column;gap:4px;padding:14px 16px;border:1px solid #e8ebf1;border-radius:12px}.a3 .a3-tiers>div.rec{border-color:#bfe3cf;background:#f6fbf8}.a3 .a3-tiers .l{font-size:12px;color:#5b6478;display:flex;gap:6px;align-items:center;flex-wrap:wrap}.a3 .a3-tiers b{font:600 24px Geist,Inter,sans-serif;color:#14224a}.a3 .a3-tiers .s{font-size:12px;color:#6d7794}.a3 .a3-tiers .op{align-self:center;color:#8a93a8;font-size:18px}
  .a3 .a3-lt{min-width:860px}.a3 .a3-lt td:first-child{min-width:260px}.a3 .a3-lt td.num{white-space:nowrap}.a3 .a3-lt td:nth-child(5){min-width:150px}.a3 .a3-ln{display:flex;gap:10px}.a3 .a3-ln>em{font-style:normal;font:600 12px Geist,Inter,sans-serif;color:#8a93a8;padding-top:2px}
  .a3 .a3-foot{display:flex;gap:16px;flex-wrap:wrap;align-items:center;font-size:12px;color:#6d7794}
  /* 20 Nov round 2 */
  .a3 .a3-73{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,3fr);gap:16px;align-items:stretch}@media (max-width:1100px){.a3 .a3-73{grid-template-columns:1fr}}
  .a3 .a3-73 .a3-tr .a3-ch{max-height:300px}
  .a3 .a3-drv{display:flex;flex-direction:column}.a3 .a3-dtot{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-top:2px}.a3 .a3-dtot>b{font:600 28px Geist,Inter,sans-serif}.a3 .a3-dtot>span:last-child{font-size:12px;color:#8a93a8;flex-basis:100%}
  .a3 .a3-dsen{margin:10px 0 4px;font-size:13.5px;font-weight:500;color:#14224a;line-height:1.4}.a3 .a3-eqs{font-size:11.5px;color:#8a93a8;margin-bottom:10px}
  .a3 .a3-drs{display:flex;flex-direction:column;gap:8px;margin-bottom:10px}.a3 .a3-dr{display:flex;flex-direction:column;gap:6px;text-align:left;padding:10px 12px;border:1px solid #e8ebf1;border-radius:10px;background:#fff;font:inherit;cursor:pointer}.a3 .a3-dr:hover{border-color:#8fb0e8}.a3 .a3-dr.on{border-color:#163a7f;box-shadow:inset 0 0 0 1px #163a7f}.a3 .a3-dr.big{background:#fbfcff}
  .a3 .a3-dr .h{display:flex;align-items:baseline;justify-content:space-between;gap:8px}.a3 .a3-dr .l{font-size:13px;font-weight:500;color:#14224a}.a3 .a3-dr .l em{font-style:normal;margin-left:6px;font-size:10.5px;font-weight:600;color:#b45309;background:#fff4dc;border-radius:5px;padding:1px 6px}.a3 .a3-dr .h b{font-size:14px}.a3 .a3-dr .f{display:flex;align-items:center;gap:6px;font-size:12px;color:#6d7794;flex-wrap:wrap}.a3 .a3-dr .f b{color:#14224a}
  .a3 .a3-ddc{position:relative}.a3 .a3-ddx{position:absolute;top:16px;right:16px}
  .a3-vsw,.a3 .a3-vsw{display:inline-flex;align-items:center;gap:2px;padding:2px;border:1px dashed #b9c2d6;border-radius:8px}.a3 .a3-vsw button{border:0;background:none;font:600 11px Inter,sans-serif;color:#6d7794;padding:2px 7px;border-radius:6px;cursor:pointer}.a3 .a3-vsw button.on{background:#14224a;color:#fff}
  /* quadrant grid (products A, customers B) */
  .a3 .a3-qg{display:grid;grid-template-columns:22px minmax(0,1fr);grid-template-rows:auto auto;gap:6px 8px;margin-top:12px}.a3 .a3-qg .ya{grid-row:1;grid-column:1;writing-mode:vertical-rl;transform:rotate(180deg);font-size:11.5px;color:#6d7794;text-align:center;border-left:1px solid #c9d2e4;padding-left:4px}.a3 .a3-qg .xa{grid-row:2;grid-column:2;font-size:11.5px;color:#6d7794;border-top:1px solid #c9d2e4;padding-top:4px}.a3 .a3-qg em{font-style:normal;color:#8a93a8;margin-left:6px}
  .a3 .a3-qgi{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.a3 .a3-qc{display:flex;flex-direction:column;gap:4px;padding:14px 16px;border-radius:12px;border:1px solid #e8ebf1;background:#fafbfd;min-height:150px}.a3 .a3-qc.g{background:#f3faf6;border-color:#d3eadc}.a3 .a3-qc.r{background:#fdf5f4;border-color:#f0d6d3}.a3 .a3-qc.w{background:#fffaf0;border-color:#f2e3c1}
  .a3 .a3-qc .t{font-size:12.5px;font-weight:600;color:#14224a}.a3 .a3-qc>b{font:600 24px Geist,Inter,sans-serif;color:#14224a}.a3 .a3-qc .s{font-size:12px;color:#6d7794;display:flex;gap:6px;align-items:center;flex-wrap:wrap}.a3 .a3-qc .its{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.a3 .a3-qc .its em{font-style:normal;font-size:11.5px;color:#8a93a8;align-self:center}.a3 .a3-qc .a{margin-top:auto;padding-top:6px;font-size:12px;color:#4a5470}
  .a3 .a3-in{display:inline-flex;align-items:center;height:24px;padding:0 9px;border:1px solid #e3e7ef;border-radius:999px;background:#fff;font:500 12px Inter,system-ui,sans-serif;color:#14224a;cursor:pointer;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.a3 button.a3-in:hover{border-color:#8fb0e8}.a3 .a3-in.on{background:#14224a;color:#fff;border-color:#14224a}.a3 .a3-in.sk{cursor:default}.a3 .a3-in.pl{border:0;background:none;padding:0;height:auto;font-size:13px;justify-self:start}.a3 button.a3-in.pl:hover{color:#163a7f;text-decoration:underline}.a3 .a3-in em{font-style:normal;margin-left:4px;font-size:10.5px;color:#163a7f}
  .a3 .a3-psub{font-size:13px;color:#4a5470;margin:-2px 0 10px;line-height:1.5}
  .a3 .a3-br1{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:12.5px;padding:10px 12px;border:1px solid #f0f2f6;border-radius:10px}.a3 .a3-br1 .lb{color:#6d7794}.a3 .a3-br1>b{font-size:15px;color:#14224a}.a3 .a3-br1 .bar{flex:1 1 160px;height:8px;border-radius:99px;background:#dfe7f6;overflow:hidden;display:block}.a3 .a3-br1 .bar i{display:block;height:100%;background:#163a7f}
  .a3 .a3-bm{width:100%;height:auto;display:block;margin-top:10px}.a3 .a3-bm .ax{stroke:#c9d2e4;stroke-dasharray:3 3}.a3 .a3-bm .ql{font:600 12px Inter,sans-serif;fill:#14224a}.a3 .a3-bm .qs{font:11px Inter,sans-serif;fill:#8a93a8}.a3 .a3-bm .axl{font:11.5px Inter,sans-serif;fill:#6d7794;text-anchor:middle}.a3 .a3-bm .bub{cursor:pointer}.a3 .a3-bm .bub text{font:600 11px Inter,sans-serif;fill:#14224a;pointer-events:none}.a3 .a3-bm .ql{opacity:.75}.a3 .a3-bm .bub.on circle{stroke-width:3}
  .a3 .a3-mvs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;margin-top:6px}@media (max-width:800px){.a3 .a3-mvs{grid-template-columns:1fr}}.a3 .a3-sh.up{color:#0b7a47}.a3 .a3-sh.dn{color:#c0322a}
  .a3 .a3-mv{display:grid;grid-template-columns:minmax(0,1fr) 72px 70px 70px;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid #f0f2f6}.a3 .a3-mv>b{font-size:13px;color:#14224a;text-align:right}.a3 .a3-mv .c2{display:flex;flex-direction:column;align-items:flex-end}.a3 .a3-mv .c2 em{font-style:normal;font-size:10.5px;color:#8a93a8}
  /* customers */
  .a3 .a3-cA{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:24px;align-items:end}@media (max-width:900px){.a3 .a3-cA{grid-template-columns:1fr}}.a3 .a3-fd.sm{height:170px}
  .a3 .a3-cts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:4px 0}.a3 .a3-cts.v{grid-template-columns:repeat(2,minmax(0,1fr))}@media (max-width:700px){.a3 .a3-cts{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .a3 .a3-ct{display:flex;flex-direction:column;gap:3px;padding:12px 14px;border:1px solid #f0f2f6;border-radius:10px}.a3 .a3-ct .l{font-size:12px;color:#6d7794}.a3 .a3-ct .v{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.a3 .a3-ct b{font:600 20px Geist,Inter,sans-serif;color:#14224a}.a3 .a3-ct .s{font-size:11.5px;color:#8a93a8}
  .a3 .a3-lad{display:flex;align-items:stretch;gap:10px;margin:8px 0 14px}@media (max-width:900px){.a3 .a3-lad{flex-direction:column}.a3 .a3-la{flex-basis:auto}}.a3 .a3-ls1,.a3 .a3-lq{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:3px;padding:14px 16px;border:1px solid #e8ebf1;border-radius:12px;background:#fafbfd}.a3 .a3-ls1.hi{background:#f3f6fd;border-color:#dbe4f7}.a3 .a3-lq{background:#fdf5f4;border-color:#f0d6d3}.a3 .a3-lq .btn{align-self:flex-start;margin-top:6px}
  .a3 .a3-ls1 .l,.a3 .a3-lq .l{font-size:12.5px;font-weight:600;color:#14224a}.a3 .a3-ls1>b,.a3 .a3-lq>b{font:600 24px Geist,Inter,sans-serif;color:#14224a}.a3 .a3-lq>b{color:#c0322a}.a3 .a3-ls1 .s,.a3 .a3-lq .s{font-size:12px;color:#6d7794;display:flex;gap:6px;align-items:center;flex-wrap:wrap}.a3 .a3-ls1 .g{font-size:12px;color:#163a7f;font-weight:500}
  .a3 .a3-la{flex:0 0 88px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:2px;font-size:11px;color:#6d7794;position:relative}.a3 .a3-la b{font:600 16px Geist,Inter,sans-serif;color:#14224a}.a3 .a3-la::after{content:'→';font-size:18px;color:#8fb0e8}
  /* order sources (compact) */
  .a3 .a3-s1s{display:grid;grid-template-columns:minmax(0,1.6fr) repeat(3,minmax(0,1fr));gap:12px}@media (max-width:1000px){.a3 .a3-s1s{grid-template-columns:repeat(2,minmax(0,1fr))}.a3 .a3-s1.w{grid-column:1 / -1}}
  .a3 .a3-s1{display:flex;flex-direction:column;gap:4px;padding:12px 14px;border:1px solid #f0f2f6;border-radius:10px;min-width:0}.a3 .a3-s1 .l{font-size:12px;color:#6d7794}.a3 .a3-s1>b{font:600 20px Geist,Inter,sans-serif;color:#14224a}.a3 .a3-s1 .s{font-size:11.5px;color:#8a93a8;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
  .a3 .a3-srb.sm{height:30px;margin:2px 0}.a3 .a3-srb.sm button{font-size:12px}.a3 .a3-more.t{margin:0}.a3 .a3-srcd{margin-top:14px}
  /* lost sales */
  .a3 .a3-lt2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr) minmax(0,1.4fr);gap:20px;align-items:end;padding:16px 18px;border:1px solid #e8ebf1;border-radius:12px;background:#fafbfd;margin-bottom:12px}@media (max-width:900px){.a3 .a3-lt2{grid-template-columns:1fr}}
  .a3 .a3-lt2 .l{display:block;font-size:12.5px;color:#6d7794;margin-bottom:2px}.a3 .a3-lt2 b{font:600 28px Geist,Inter,sans-serif;color:#14224a}.a3 .a3-lt2 b.pos{color:#0b7a47}.a3 .a3-lt2 .s{display:block;font-size:12px;color:#4a5470;margin-top:2px}.a3 .a3-lt2 .bar{display:block;height:12px;border-radius:99px;background:#e9edf3;overflow:hidden}.a3 .a3-lt2 .bar i{display:block;height:100%;background:#5cb88e}.a3 .a3-lt2 .c .s b{font-size:12px;color:#0b7a47}
  .a3 .a3-lrs{display:flex;flex-direction:column;border:1px solid #e8ebf1;border-radius:12px;overflow:hidden}
  .a3 .a3-lr{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(170px,.9fr) minmax(0,1.4fr);gap:20px;align-items:start;padding:14px 16px;border-bottom:1px solid #f0f2f6;background:#fff}.a3 .a3-lr:last-child{border-bottom:0}@media (max-width:900px){.a3 .a3-lr{grid-template-columns:1fr;gap:10px}}
  .a3 .a3-lr .h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.a3 .a3-lr .h b{font-size:14px;color:#14224a}.a3 .a3-lr p{margin:4px 0 0;font-size:12.5px;color:#4a5470;line-height:1.45}
  .a3 .a3-kd{font-size:10.5px;font-weight:600;border-radius:5px;padding:1px 6px;white-space:nowrap}.a3 .a3-kd.lost{background:#fdecea;color:#b42318}.a3 .a3-kd.risk{background:#fff4dc;color:#8a5a00}
  .a3 .a3-lr .m{display:flex;flex-direction:column;gap:4px}.a3 .a3-lr .m .l,.a3 .a3-lr .r .l{font-size:11.5px;font-weight:600;color:#6d7794;text-transform:uppercase;letter-spacing:.04em}.a3 .a3-lr .m b{font:600 18px Geist,Inter,sans-serif;color:#14224a}.a3 .a3-lr .m .bar{display:block;height:8px;border-radius:99px;background:#e9edf3;overflow:hidden}.a3 .a3-lr .m .bar i{display:block;height:100%;background:#5cb88e}.a3 .a3-lr .m .g{font-size:12px;font-weight:600;color:#0b7a47}
  .a3 .a3-lr .r{display:flex;flex-direction:column;gap:2px}.a3 .a3-lr .r .btn{align-self:flex-start;margin-top:8px}
  /* 20 Nov round 3 */
  .a3 .a3-hb{display:block;height:8px;border-radius:99px;background:#f1f3f7;overflow:hidden}.a3 .a3-hb i{display:block;height:100%;border-radius:99px}.a3 .a3-hb i.up{background:#5cb88e}.a3 .a3-hb i.dn{background:#e07a72}
  .a3 .a3-drv .a3-dtot{margin:4px 0 14px}.a3 .a3-drv .a3-dtot>span:last-child{flex-basis:auto}.a3 .a3-drs{gap:4px;flex:1;justify-content:space-evenly}.a3 .a3-drs .a3-dr{padding:16px 2px}.a3 .a3-dr{border:0;border-bottom:1px solid #f0f2f6;border-radius:0;padding:12px 2px;gap:8px;background:none}.a3 .a3-dr.big{background:none}.a3 .a3-dr:last-child{border-bottom:0}.a3 .a3-dr:hover{background:#f7f9fc;border-color:#f0f2f6}.a3 .a3-dr.on{box-shadow:none;background:#eef3fd;border-radius:8px}
  .a3 .a3-73>.a3-c{display:flex;flex-direction:column}
  .a3 .a3-pn .a3-plv{margin:0 0 10px}.a3 .a3-pn .a3-br1{border:0;padding:0 0 4px;gap:8px}.a3 .a3-pn .a3-br1 .bar{flex:1 1 60px}
  .a3 .a3-pn .a3-qg{grid-template-columns:16px minmax(0,1fr);margin-top:10px}.a3 .a3-pn .a3-qgi{gap:6px}.a3 .a3-pn .a3-qc{min-height:0;padding:10px 10px 12px;gap:3px;border-radius:10px}.a3 .a3-pn .a3-qc .t{font-size:12px}.a3 .a3-pn .a3-qc>b{font-size:17px}.a3 .a3-pn .a3-qc .s{font-size:11px}.a3 .a3-pn .a3-qc .a{font-size:11px;padding-top:4px}.a3 .a3-pn .a3-in{height:22px;font-size:11px;padding:0 7px}
  .a3 .a3-pn .a3-more{margin-top:auto;padding-top:10px}
  .a3 .a3-s2s{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin-top:4px}@media (max-width:900px){.a3 .a3-s2s{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:14px}}
  .a3 .a3-s2{display:flex;flex-direction:column;gap:3px;padding:0 18px;border-left:1px solid #eef0f4;min-width:0}.a3 .a3-s2:first-child{padding-left:0;border-left:0}.a3 .a3-s2 .l{font-size:12px;color:#6d7794}.a3 .a3-s2>b{font:600 22px Geist,Inter,sans-serif;color:#14224a}.a3 .a3-s2 .s{font-size:12px;color:#8a93a8;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
  .a3 .a3-lk{border:0;background:none;padding:0;font:500 12px Inter,system-ui,sans-serif;color:#163a7f;cursor:pointer;text-decoration:underline;text-decoration-color:rgba(22,58,127,.3);text-underline-offset:2px}.a3 .a3-lk.on{font-weight:700;text-decoration-color:#163a7f}
  /* 20 Nov round 4 */
  .a3 .a3-geoai{margin-top:14px}.a3 .a3-geoai .hm-ais{margin:0}
  .a3 .a3-qc.e{background:#fff;border-style:dashed;justify-content:flex-start}
  .a3 .a3-drv .a3-dtot{display:flex;flex-direction:column;gap:6px;margin:6px 0 12px;padding:14px 16px;border-radius:12px;background:#f7f8fb}.a3 .a3-drv .a3-dtot.dn{background:linear-gradient(180deg,#fdf5f4,#fff)}.a3 .a3-drv .a3-dtot.up{background:linear-gradient(180deg,#f3faf6,#fff)}
  .a3 .a3-drv .a3-dtot .l{font-size:12px;color:#6d7794}.a3 .a3-drv .a3-dtot .n{display:flex;align-items:baseline;gap:8px}.a3 .a3-drv .a3-dtot .n b{font:600 28px Geist,Inter,sans-serif;color:#14224a}.a3 .a3-drv .a3-dtot.dn .n b{color:#c0322a}.a3 .a3-drv .a3-dtot.up .n b{color:#0b7a47}
  .a3 .a3-drv .a3-dtot .mix{display:flex;gap:3px;height:8px;margin-top:4px}.a3 .a3-drv .a3-dtot .mix i{display:block;height:100%;border-radius:99px}.a3 .a3-drv .a3-dtot .mix i.up{background:#5cb88e}.a3 .a3-drv .a3-dtot .mix i.dn{background:#e07a72}.a3 .a3-drv .a3-dtot .mxl{display:none}
  .a3 .a3-drs .a3-dr{display:grid;grid-template-columns:36px minmax(0,1fr) auto;grid-template-areas:"ic t v" "ic b b";gap:6px 12px;align-items:center;padding:12px 10px;border:0;border-radius:10px;margin:0 -10px;background:none}.a3 .a3-drs .a3-dr:hover{background:#f7f9fc}.a3 .a3-drs .a3-dr.on{background:#eef3fd;box-shadow:none}
  .a3 .a3-dr .ic{grid-area:ic;align-self:start;width:36px;height:36px;border-radius:10px;display:grid;place-items:center}.a3 .a3-dr .ic.up{background:#e3f5ec;color:#0b7a47}.a3 .a3-dr .ic.dn{background:#fdecea;color:#c0322a}
  .a3 .a3-dr .t{grid-area:t;display:flex;flex-direction:column;gap:2px;min-width:0}.a3 .a3-dr .t .l{font-size:13.5px;font-weight:500;color:#14224a;display:flex;align-items:center;gap:6px;flex-wrap:wrap}.a3 .a3-dr .t .l em{margin:0}.a3 .a3-dr .t .f{font-size:12px;color:#8a93a8}.a3 .a3-dr .t .f b{color:#4a5470;font-weight:600}
  .a3 .a3-dr .v{grid-area:v;align-self:start}.a3 .a3-dr .v b{display:inline-block;font-size:13.5px;padding:3px 8px;border-radius:6px}.a3 .a3-dr .v.up b{background:#e3f5ec;color:#0b7a47}.a3 .a3-dr .v.dn b{background:#fdecea;color:#c0322a}
  .a3 .a3-dr .a3-hb{grid-area:b}.a3 .a3-dr.big.bd{background:#fffafa}.a3 .a3-dr.big.bu{background:#fbfefc}
  .a3 .a3-drs{border-top:0}.a3 .a3-drs .a3-dr+.a3-dr{border-top:0}
  /* 20 Nov round 5: order sources */
  .a3 .a3-ogw{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:24px;align-items:stretch;margin-top:4px}@media (max-width:1000px){.a3 .a3-ogw{grid-template-columns:1fr}}
  .a3 .a3-ogs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .a3 .a3-og{display:flex;flex-direction:column;gap:3px;text-align:left;padding:14px 16px;border-radius:12px;border:1px solid #e8ebf1;background:#fff;font:inherit;cursor:pointer}.a3 .a3-og.se{background:#f3f6fd;border-color:#dbe4f7}.a3 .a3-og:hover{border-color:#8fb0e8}.a3 .a3-og.on{box-shadow:inset 0 0 0 1.5px #163a7f;border-color:#163a7f}
  .a3 .a3-og .l{font-size:12.5px;font-weight:600;color:#14224a}.a3 .a3-og b{font:600 28px Geist,Inter,sans-serif;color:#14224a}.a3 .a3-og.se b{color:#163a7f}.a3 .a3-og .s{font-size:12px;color:#4a5470}.a3 .a3-og .d{font-size:11.5px;color:#8a93a8;margin-top:2px}
  .a3 .a3-ogv{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-content:center;row-gap:8px}.a3 .a3-ogv .h{grid-column:1 / -1;font-size:12px;font-weight:600;color:#14224a}.a3 .a3-ogv .a3-s2:nth-child(2){padding-left:0;border-left:0}
  @media (max-width:640px){.a3 .a3-win{margin-left:0}.a3 .a3-map{height:320px}.a3 .a3-fms{grid-template-columns:1fr}.a3 .a3-bar{position:static}}
  `);
})();
