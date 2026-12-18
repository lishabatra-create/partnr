/* Partnr VP · Targets & Allocation, reworked 8 Dec 2026 (user: "a structured and organized way to see all the targets … the
   focus should only be on targets … maximum two tabs … cluster, city, dark store and SE targets in one view with filters, not
   four tables … cohort gates as an infographic … history at the very end").
   One page, no tabs: the four target KPIs → AI insights → what needs the VP → every target at any level (cluster, city,
   dark store, SE) for November or the December draft → change requests → cohort gates → December planning → history.
   Figures: cluster numbers are P.vp3T.kRow (the Command Centre's); city and dark-store numbers add up the SE figures and are
   scaled so they sum to their cluster; SE numbers are the SE's own (P.vpSeTargets), which carry the 15% target buffer. */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined' || !P.routes || !P.routes.vptargets || !P.vp3T || !P.vpNat || !P.vpSes) return;
  const esc = P.esc, T = P.vp3T, S = P.vpH.S, ic = P.vpH.ic, sum = P.vpH.sum;
  const TK = T.TK; // [key, label, money]
  const fmt = (v, m) => (m ? P.inr(v) : P.num(Math.round(v)));
  const pc = (v) => `${Math.round(v * 100)}%`;
  const tone = (p) => (p >= 1 ? 'pos' : p >= 0.85 ? 'warn' : 'neg');
  const first = (n) => String(n || '').split(' ')[0];
  const V = (S.vt = S.vt || { lv: 'cluster', mo: 'nov' });
  const BUF = () => `${Math.round(((P.tgtBuf ? P.tgtBuf() : 1.15) - 1) * 100)}%`;
  const MON = () => (P.D && P.D.now ? P.D.now.toLocaleString('en-IN', { month: 'long' }) : 'November');

  /* ---------- the model: every level from one pass over the SEs ---------- */
  const model = () => {
    const N = P.vpNat(); const ids = new Set(N.ses.map((s) => s.id));
    const Y = P.vpSes.model().filter((y) => ids.has(y.s.id));
    const se = Y.map((y) => { const R = P.vpSeTargets(y); const e = R.e || 0.5; const k = {};
      R.rows.forEach((r) => { k[r.k] = { a: r.a || 0, t: r.t || 0, exp: r.p > 0.001 ? (r.a || 0) / r.p : (r.t || 0) * e, p: r.p || 0 }; });
      const behind = TK.filter(([kk]) => k[kk] && k[kk].p < 0.85).length; return { y, s: y.s, coh: y.cohort || (P.vpCohOf ? P.vpCohOf(y.s) : ''), k, behind }; });
    const cl = N.cl.map((c) => { const xs = se.filter((x) => x.s.cl === c.id); const k = {}; const f = {};
      TK.forEach(([kk]) => { const o = T.kRow(c, kk); if (!o) return; k[kk] = { a: o.a, t: o.t, exp: o.exp, p: o.p, proj: o.proj };
        const sa = sum(xs, (x) => x.k[kk] ? x.k[kk].a : 0), st = sum(xs, (x) => x.k[kk] ? x.k[kk].t : 0), sx = sum(xs, (x) => x.k[kk] ? x.k[kk].exp : 0);
        f[kk] = { a: sa ? o.a / sa : 0, t: st ? o.t / st : 0, x: sx ? o.exp / sx : 0 }; });
      return { c, xs, k, f, behind: xs.filter((x) => x.behind >= 2).length }; });
    const grp = (keyOf, nameOf, subOf) => { const G = new Map();
      cl.forEach((C) => C.xs.forEach((x) => { const id = keyOf(x); if (!G.has(id)) G.set(id, { id, name: nameOf(x), sub: subOf(x, C), C, xs: [] }); G.get(id).xs.push(x); }));
      return [...G.values()].map((g) => { const k = {}; TK.forEach(([kk]) => { const F = g.C.f[kk]; if (!F) return; const a = sum(g.xs, (x) => x.k[kk] ? x.k[kk].a : 0) * F.a, t = sum(g.xs, (x) => x.k[kk] ? x.k[kk].t : 0) * F.t, ex = sum(g.xs, (x) => x.k[kk] ? x.k[kk].exp : 0) * F.x; k[kk] = { a, t, exp: ex, p: ex > 0 ? a / ex : 0 }; });
        return Object.assign(g, { k, behind: g.xs.filter((x) => x.behind >= 2).length }); }); };
    /* 9 Dec user: targets are monthly, split into weeks and days; Day and Week show each target's share for that period */
    const tp = V.tp === 'day' || V.tp === 'week' ? V.tp : 'month';
    if (tp !== 'month') { const dw = ((P.D && P.D.now ? P.D.now.getDay() : 2) + 6) % 7; const r = tp === 'day' ? 1 / 30 : 7 / 30; const ep = tp === 'day' ? 0.6 : (dw + 0.6) / 7;
      const hsx = (t2) => { let h = 7; t2 = String(t2); for (let i = 0; i < t2.length; i++) h = (h * 31 + t2.charCodeAt(i)) >>> 0; return h; };
      const sc = (k, id) => { Object.keys(k).forEach((kk) => { const x = k[kk]; if (!x) return; const j = 0.88 + (hsx(id + kk + tp) % 25) / 100; const t = x.t * r, ex = t * ep, p2 = Math.max(0, x.p * j); k[kk] = { a: ex * p2, t, exp: ex, p: p2, proj: t * p2 }; }); };
      se.forEach((x) => sc(x.k, x.s.id)); cl.forEach((C) => sc(C.k, C.c.id)); }
    return { N, se, cl, tp,
      city: () => grp((x) => x.s.cl + '|' + x.s.city, (x) => x.s.city, (x, C) => C.c.name),
      store: () => grp((x) => x.s.cl + '|' + x.s.store, (x) => x.s.store, (x) => x.s.city) };
  };

  // 9 Dec UX review (blocker 1): change requests read a store's Retail GMV from this model, so its pace matches the Dark store rows
  let MC = null, MT = 0; const modelC = () => { if (!MC || Date.now() - MT > 400 || MC.tp !== (V.tp || 'month')) { MC = P.vpNoF ? P.vpNoF(model) : model(); MT = Date.now(); } return MC; };
  P.vtStore = (cl, st) => { try { const g = modelC().store().find((z) => z.C.c.id === cl && z.name === st); return g && g.k.gmv ? g.k.gmv : null; } catch (e) { return null; } };

  /* ---------- 1 · KPIs ---------- */
  const kpis = () => { const M = P.vpM(V.tp === 'day' ? 'today' : V.tp === 'week' ? 'week' : 'month'); return `<section class="vp-pulse ov"><div class="vp-k4">${TK.map(([k2]) => P.vpKpi(k2, { M })).join('')}</div></section>`; };

  /* ---------- 2 · AI insights ---------- */
  const insights = (D) => { const items = [];
    const nat = TK.map(([kk, l, m]) => { const a = sum(D.cl, (C) => C.k[kk] ? C.k[kk].a : 0), ex = sum(D.cl, (C) => C.k[kk] ? C.k[kk].exp : 0), t = sum(D.cl, (C) => C.k[kk] ? C.k[kk].t : 0), pr = sum(D.cl, (C) => C.k[kk] ? C.k[kk].proj || 0 : 0); return { kk, l, m, p: ex ? a / ex : 1, proj: t ? pr / t : 1, gap: Math.max(0, ex - a) }; });
    const lo = nat.slice().sort((a, b) => a.p - b.p)[0];
    if (lo && lo.p < 1) { const w = D.cl.filter((C) => C.k[lo.kk]).map((C) => ({ C, g: Math.max(0, C.k[lo.kk].exp - C.k[lo.kk].a) })).sort((a, b) => b.g - a.g)[0];
      items.push({ k: pc(lo.p), tone: 'neg', pre: `${lo.l} is at `, post: ' of where it should be by today', why: w && D.cl.length > 1 ? `The furthest behind of the four; ${w.C.c.name} holds the biggest share of the gap` : 'The furthest behind of the four targets', href: '#/vptargets?to=vt-all' }); }
    const g = nat.find((x) => x.kk === 'gmv'); if (g) items.push({ k: pc(g.proj), tone: g.proj >= 1 ? 'pos' : 'neg', pre: 'Retail GMV is on course for ', post: ' of the month target', why: g.proj >= 1 ? 'At today’s pace across all clusters' : `At today’s pace; ${P.inr(Math.max(0, sum(D.cl, (C) => C.k.gmv ? C.k.gmv.t - (C.k.gmv.proj || 0) : 0)))} short by month end`, href: '#/vptargets?to=vt-all' });
    const onP = (p) => (P.vpOnPace ? P.vpOnPace(p) : p >= 1); const all4 = D.se.filter((x) => TK.every(([kk]) => !x.k[kk] || onP(x.k[kk].p))).length; const b2 = D.se.filter((x) => x.behind >= 2).length;
    items.push({ k: `${P.num(all4)} of ${P.num(D.se.length)}`, tone: '', pre: '', post: ' SEs are on pace on all four targets', why: `${P.num(b2)} are under 85% on two or more of their own targets, which run ${BUF()} above the cluster’s`, href: '#/vptargets?to=vt-all' });
    const best = D.cl.map((C) => ({ C, v: TK.reduce((m, [kk]) => m + (C.k[kk] ? Math.min(1.5, C.k[kk].p) : 0), 0) / TK.length })).sort((a, b) => b.v - a.v)[0];
    if (best && best.v >= 0.95) items.push({ k: best.C.c.name, tone: 'pos', pre: 'Strongest cluster: ', post: '', why: `${pc(best.v)} of pace on average across the four targets, ${first(best.C.c.cm)}’s team`, href: `#/vpcm/${best.C.c.id}` });
    return P.vpIns ? P.vpIns({ title: 'Target insights', items, max: 4 }) : ''; };

  /* ---------- 3 · Needs your attention (clusters that need help, a campaign to run, SEs far behind, change requests) ---------- */
  const OBJ = { newc: ['First orders', 'a first-order campaign reaches mapped shops that never ordered'], uniq: ['Reactivation', 'a reactivation campaign brings back shops that stopped ordering'], partnr: ['Partnr brand', 'a Partnr campaign moves shops onto the brand'], gmv: ['Bigger baskets', 'a basket campaign lifts order size with active shops'] };
  const attention = (D) => { const it = [];
    D.cl.forEach((C) => { const bh = TK.filter(([kk]) => C.k[kk] && C.k[kk].p < 0.85).map(([kk, l]) => ({ kk, l, p: C.k[kk].p })).sort((a, b) => a.p - b.p);
      if (bh.length >= 2) it.push({ u: 3 + bh.length, html: dq('Behind', 'crit', `${esc(C.c.name)} is behind on ${bh.length} of 4 targets`, `Furthest behind: ${esc(bh[0].l)} at ${pc(bh[0].p)} of pace · ${esc(C.c.cm)}`, `<button type="button" class="btn sm" data-act="modal" data-n="vpNudgeCm" data-cl="${C.c.id}" data-text="${esc(`${C.c.name} is behind on ${bh.map((x) => x.l).join(', ')}. What will your team change this week, and do you need a campaign or an incentive from me?`)}">Nudge ${esc(first(C.c.cm))}</button>`) }); });
    const cand = []; D.cl.forEach((C) => ['newc', 'uniq', 'partnr'].forEach((kk) => { if (C.k[kk] && C.k[kk].p < 0.85) cand.push({ C, kk, p: C.k[kk].p }); }));
    const cp = cand.sort((a, b) => a.p - b.p)[0]; if (cp) { const l = (TK.find((x) => x[0] === cp.kk) || [])[1]; const o = OBJ[cp.kk];
      it.push({ u: 5.5, html: dq('Campaign', 'info', `${esc(l)} in ${esc(cp.C.c.name)} needs a push`, `At ${pc(cp.p)} of pace; ${esc(o[1])}`, `<button type="button" class="btn sm" data-act="vtCamp" data-cl="${cp.C.c.id}" data-k="${cp.kk}">Create campaign</button>`) }); }
    const far = D.cl.map((C) => ({ C, n: C.xs.filter((x) => x.k.gmv && x.k.gmv.p < 0.7).length })).filter((x) => x.n).sort((a, b) => b.n - a.n)[0];
    if (far && far.n >= 3) it.push({ u: 3, html: dq('SEs', 'warn', `${far.n} SEs in ${esc(far.C.c.name)} are under 70% of their Retail GMV pace`, `${pc(far.n / Math.max(1, far.C.xs.length))} of the team · ${esc(far.C.c.cm)}`, `<button type="button" class="btn sm" data-act="vtGo" data-lv="se" data-cl="${far.C.c.id}">View SEs</button>`) });
    const pend = T.CHG.filter((x) => x.status === 'Pending' && D.cl.some((C) => C.c.id === x.cl)); if (pend.length) it.push({ u: 4, html: dq('Change request', 'info', `${pend.length} store target change${pend.length === 1 ? ' waits' : 's wait'} for you`, `${pend.filter((x) => Math.abs(x.d) > 0.2).length} over ±20% · oldest ${Math.max(...pend.map((x) => x.age))} days`, `<button type="button" class="btn sm" data-act="vtTo" data-id="vt-chg">Review</button>`) });
    return it.sort((a, b) => b.u - a.u).map((x) => x.html); };
  const TAGT = { crit: 'crit', warn: 'warn', info: 'info' };
  const dq = (tag, t, h, sub, act) => ({ tag, tone: TAGT[t] || 'info', t: h, sub, cta: act }); /* 9 Dec user: rows for P.vpNeed (title, then the line below) */

  /* ---------- 4 · All targets: one table, any level, November or the December draft ---------- */
  const LV = [['cluster', 'Cluster'], ['city', 'City'], ['store', 'Dark store'], ['se', 'SE']];
  const seg = (aria, opts, cur, act) => `<div class="pseg" role="tablist" aria-label="${aria}">${opts.map(([v, l]) => `<button type="button" role="tab" aria-selected="${cur === v}" class="${cur === v ? 'on' : ''}" data-act="${act}" data-v="${v}">${l}</button>`).join('')}</div>`;
  const decOf = (D) => { const out = {}; D.cl.forEach((C) => { out[C.c.id] = {}; TK.forEach(([kk]) => { const t = C.k[kk] ? C.k[kk].t : 0; out[C.c.id][kk] = t ? T.dec(C.c, kk) / t : 1; }); }); return out; }; // December ÷ November target, per cluster and target
  const table = (D) => {
    const lv = LV.some((x) => x[0] === V.lv) ? V.lv : 'cluster'; const dec = V.mo === 'dec'; const G = dec ? decOf(D) : null;
    let rows;
    if (lv === 'cluster') rows = D.cl.map((C) => ({ id: C.c.id, name: C.c.name, sub: C.c.cm, cl: C.c.id, k: C.k, n: C.xs.length, behind: C.behind, href: `#/vpcm/${C.c.id}` }));
    else if (lv === 'city') rows = D.city().map((g) => ({ id: g.id, name: g.name, sub: g.sub, cl: g.C.c.id, k: g.k, n: g.xs.length, behind: g.behind }));
    else if (lv === 'store') rows = D.store().map((g) => ({ id: g.id, name: g.name, sub: g.sub, cl: g.C.c.id, k: g.k, n: g.xs.length, behind: g.behind }));
    else rows = D.se.map((x) => ({ id: x.s.id, name: x.s.name, sub: x.s.store, cl: x.s.cl, k: x.k, coh: x.coh, behind: x.behind, se: x.s, href: `#/vpse/${x.s.id}` }));
    if (V.cl && lv !== 'cluster') rows = rows.filter((r) => r.cl === V.cl);
    const avg = (r) => TK.reduce((m, [kk]) => m + (r.k[kk] ? Math.min(1.5, r.k[kk].p) : 1), 0) / TK.length;
    rows.forEach((r) => { r.ov = avg(r); });
    const cell = (r, kk, m) => { const x = r.k[kk]; if (!x) return '<span class="vp-mu">—</span>';
      if (dec) { const f = (G[r.cl] || {})[kk] || 1; const d = x.t * f; return lv === 'cluster' ? `<b>${fmt(d, m)}</b><small>${f >= 1 ? '+' : '−'}${pc(Math.abs(f - 1))} on ${MON()}</small>` : `<b>${fmt(d, m)}</b><small>${MON()} ${fmt(x.t, m)}</small>`; }
      return `<b class="${tone(x.p)}">${pc(x.p)}</b><small>${fmt(x.a, m)} of ${fmt(x.t, m)}</small>`; };
    const cols = [{ k: 'name', l: LV.find((x) => x[0] === lv)[1], v: (r) => r.name, r: (r) => (r.se ? `<span class="vp-who">${P.av(r.name, r.se.photo || null, 'sm')}<span><b>${esc(r.name)}</b><small>${esc(r.sub)}</small></span></span>` : `<b>${esc(r.name)}</b><small>${esc(r.sub)}</small>`) }]
      .concat(TK.map(([kk, l, m]) => ({ k: kk, l, num: 1, v: (r) => (r.k[kk] ? (dec ? r.k[kk].t : r.k[kk].p) : -1), r: (r) => cell(r, kk, m) })))
      .concat(lv === 'se' ? [{ k: 'coh', l: 'Cohort', v: (r) => r.coh, r: (r) => `<span class="vp-cohp"><i style="background:${(T.COHD.find((z) => z[0] === r.coh) || [0, '#c9ced8'])[1]}"></i>${esc(r.coh || '—')}</span>` }]
        : dec ? [{ k: 'n', l: 'SEs', num: 1, v: (r) => r.n, r: (r) => P.num(r.n) }] : [{ k: 'behind', l: 'SEs behind', num: 1, v: (r) => r.behind, r: (r) => (r.behind ? `<b class="${r.behind / Math.max(1, r.n) >= 0.3 ? 'neg' : ''}">${r.behind}</b><small>of ${r.n}</small>` : `<span class="vp-mu">0</span><small>of ${r.n}</small>`) }]);
    rows.sort((a, b) => (dec ? a.name.localeCompare(b.name) : a.ov - b.ov));
    const filt = P.vpNatAll && P.vpNatAll().cl.length !== D.cl.length;
    const clSel = lv !== 'cluster' && !filt && D.cl.length > 1 ? P.ddF('vt-cl', '', [['', 'All clusters']].concat(D.cl.map((C) => [C.c.id, C.c.name])), V.cl || '', 'vtCl', { on: !!V.cl }) : '';
    const view = V.view === 'card' && !dec ? 'card' : 'table';
    const tools = `<div class="vt-tools">${seg('Level', LV, lv, 'vtLv')}${seg('Targets', [['nov', 'Published'], ['dec', 'Draft']], dec ? 'dec' : 'nov', 'vtMo')}${clSel}${dec ? '' : seg('View', [['table', 'Table'], ['card', 'Cards']], view, 'vtView')}</div>`;
    const t = P.table({ id: 'vt-all', title: '<h3 class="vp-tth">All targets</h3>', tools, rows, cols, noun: lv === 'se' ? 'SEs' : lv === 'store' ? 'dark stores' : lv === 'city' ? 'cities' : 'clusters', noCols: true, export: true, exportIcon: true, pageSize: lv === 'cluster' ? 25 : 10,
      rowAct: dec ? null : { act: 'modal', args: (r) => ({ n: 'vtDet', lv, id: r.id }) }, search: lv === 'cluster' ? null : (r) => `${r.name} ${r.sub}`, ph: lv === 'se' ? 'Search SE or dark store' : 'Search' });
    const note = dec ? `December draft${S.tg && S.tg.status === 'Published' ? ', published' : ''}: cluster targets from Set December targets${lv === 'cluster' ? '' : `, shared over ${lv === 'se' ? 'SEs' : lv === 'store' ? 'dark stores' : 'cities'} in their ${MON()} proportions until CMs split them after publishing`}.`
      : lv === 'se' ? `% = achieved against where the SE’s own target should be by today: green on pace, amber under 100%, red under 85%. SE targets add up to ${BUF()} more than the cluster’s, so SE paces read lower than cluster paces.`
      : `% = achieved against where the target should be by today: green on pace, amber under 100%, red under 85%. SEs behind = under 85% on two or more of their own targets (${BUF()} above the cluster’s).`;
    if (view === 'card') return `<section class="vp-sec" id="vt-all-s"><div class="vp-sh"><h3>All targets</h3></div>${tools}${cardsView(D)}<p class="vp-mu vp-mdn">${note}</p></section>`;
    return `<section class="vp-ps vp-ttl" id="vt-all-s">${t}<p class="vp-mu vp-mdn">${note}</p></section>`; };

  /* ---------- 4b · Coverage: who has a target this month and how the SE split adds up against each cluster (9 Dec UX review 14) ---------- */
  const coverage = (D) => { const bf = P.tgtBuf ? P.tgtBuf() : 1.15;
    const rows = D.cl.map((C) => { const st = new Set(C.xs.map((x) => x.s.store)), stT = new Set(C.xs.filter((x) => x.k.gmv && x.k.gmv.t > 0).map((x) => x.s.store)); const sp = {};
      TK.forEach(([kk]) => { const ct = C.k[kk] ? C.k[kk].t : 0; sp[kk] = ct ? sum(C.xs, (x) => (x.k[kk] ? x.k[kk].t : 0)) / ct : null; });
      return { id: C.c.id, C, n: C.xs.length, nT: C.xs.filter((x) => TK.every(([kk]) => x.k[kk] && x.k[kk].t > 0)).length, s: st.size, sT: stT.size, sp }; });
    const ref = {}; TK.forEach(([kk]) => { const ct = sum(D.cl, (C) => (C.k[kk] ? C.k[kk].t : 0)); ref[kk] = ct ? sum(D.se, (x) => (x.k[kk] ? x.k[kk].t : 0)) / ct : bf; });
    const off = (v, kk) => v != null && Math.abs(v - ref[kk]) > 0.05;
    const cols = [{ k: 'name', l: 'Cluster', v: (r) => r.C.c.name, r: (r) => `<b>${esc(r.C.c.name)}</b><small>${esc(r.C.c.cm)}</small>` },
      { k: 'n', l: 'SEs with targets', num: 1, v: (r) => r.nT / Math.max(1, r.n), r: (r) => `<b class="${r.nT < r.n ? 'neg' : ''}">${P.num(r.nT)}</b><small>of ${P.num(r.n)}</small>` },
      { k: 's', l: 'Stores covered', num: 1, v: (r) => r.sT / Math.max(1, r.s), r: (r) => `<b class="${r.sT < r.s ? 'neg' : ''}">${P.num(r.sT)}</b><small>of ${P.num(r.s)}</small>` }]
      .concat(TK.map(([kk, l]) => ({ k: 'sp' + kk, l: { gmv: 'Retail split', partnr: 'Partnr split', newc: 'New cust. split', uniq: 'Unique split' }[kk], tip: `${l}: what SE targets add up to against the cluster target`, num: 1, v: (r) => (r.sp[kk] == null ? -1 : r.sp[kk]), r: (r) => (r.sp[kk] == null ? '<span class="vp-mu">—</span>' : `<b class="${off(r.sp[kk], kk) ? 'warn' : ''}">${pc(r.sp[kk])}</b>`) })));
    /* 9 Dec user ("ok" to UX review 16): only the clusters with a gap are listed; a one-line summary says the rest are fine, and View all shows every cluster */
    const bad = (r) => r.nT < r.n || r.sT < r.s || TK.some(([kk]) => off(r.sp[kk], kk)); const ex = rows.filter(bad); const all = !!S.vtCovAll;
    const ok = rows.length - ex.length; const sumL = ex.length ? `${P.num(ex.length)} of ${P.num(rows.length)} clusters ${ex.length === 1 ? 'has' : 'have'} a gap: SEs or stores without targets, or a split more than 5 points off India’s. The other ${P.num(ok)} are fully covered.`
      : `All ${P.num(rows.length)} clusters are fully covered: every SE and store has targets, and each split is within 5 points of India’s.`;
    const tail = rows.length > ex.length ? `<button type="button" class="vp-lnk vt-cov-all" data-act="vtCovAll">${all ? 'Show fewer' : 'View all'}</button>` : '';
    const shown = all ? rows : ex;
    const t = shown.length ? P.table({ id: 'vt-cov-t', title: '<h3 class="vp-tth">Target coverage</h3>', rows: shown, cols, noun: 'clusters', noCols: true, export: true, exportIcon: true, pageSize: 25, rowGo: (r) => `#/vpcm/${r.id}`, tail })
      : `<div class="vp-sh"><h3>Target coverage</h3>${tail}</div>`;
    if (!shown.length) return `<section class="vp-sec" id="vt-cov">${t}<p class="vt-cov-sum">${sumL}</p></section>`;
    return `<section class="vp-ps vp-ttl" id="vt-cov">${t}<p class="vt-cov-sum">${sumL}</p><p class="vp-mu vp-mdn">Split = what the cluster’s SE targets add up to against its own target; money and new-customer targets carry a ${BUF()} buffer. Amber = more than 5 points off India’s split for that target.</p></section>`; };

  /* ---------- 5 · Change requests (CMs ask; the VP approves) ---------- */
  const changes = (D) => { const ids = D.cl.map((C) => C.c.id); return T.CHG.some((x) => ids.includes(x.cl)) ? `<section class="vp-sec" id="vt-chg"><div class="vp-sh"><h3>Target change requests</h3></div>${T.tChg(ids)}</section>` : ''; };

  /* ---------- 6 · Cohort gates: what each cohort must hit to earn, and where its SEs stand ---------- */
  // 9 Dec UX review 15–16: each cohort's own rules, read from the shared gate config (illustrative until the client confirms). Green is the
  // cohort introduced in November, not "new SEs"; its second metric is unconfirmed.
  const cf = (k, d) => { const v = P.cfg ? +P.cfg(k) : NaN; return isFinite(v) && v > 0 ? v : d; };
  const RULE = () => { const mr = pc(cf('mgate_risk_pace', 0.7)), b = pc(cf('gate_blue_pct', 0.8)), y = pc(cf('yellow_gate_pct', 0.8)), o = pc(cf('gate_orange_pct', 0.9));
    return { Blue: ['New customers', `${b} of the week’s new and reactivated target`, 'Own new and reactivated target', mr],
      Green: ['Total customers, second metric to confirm', `${y} of the week’s new and reactivated target`, 'Own new and reactivated target', mr],
      Yellow: ['Reactivated customers', `${y} of the week’s new and reactivated target`, 'Own new and reactivated target', mr],
      Orange: ['Partnr GMV', `${o} of the week’s Partnr GMV target`, 'Own Partnr GMV target', mr] }; };
  const cohorts = (D) => { const agg = P.vpEarnAgg; const RL = RULE(); const G3 = ['g', 'w', 'r'];
    /* 9 Dec user: rebuilt. One tile per cohort: cohort tag and SEs, what it is judged on, then each gate as a sentence and a state bar */
    const cards = T.COHD.map(([nm, col]) => { const xs = D.se.filter((x) => x.coh === nm).map((x) => x.s); const r = agg ? agg(xs, 'vtcoh:' + nm + ':' + xs.length) : null;
      const mo = r ? r.mo : { open: 0, atrisk: 0, locked: 0 }, wk = r ? r.wk : { open: 0 }; const of = Math.max(1, mo.open + mo.atrisk + mo.locked);
      const seg3 = [mo.open, mo.atrisk, mo.locked].map((v, i) => `<i class="${G3[i]}" style="flex:${Math.max(0.001, v / of).toFixed(4)}" data-vh="${esc(`<b>${['On track', 'Behind', 'At risk'][i]}</b><span>${v} SE${v === 1 ? '' : 's'}</span>`)}"></i>`).join('');
      return `<a class="vt-ch2" href="#/vpincentives?co=${nm}&to=vi-lock"><span class="vt-ch2h"><span class="vi-coht"><i style="background:${col}"></i>${nm}</span><span class="vp-mu">${P.num(xs.length)} SEs</span></span><span class="vt-ch2f">Judged on ${esc(RL[nm][0].replace(/^./, (c) => c.toLowerCase()).replace(/^partnr/, 'Partnr'))}</span>
        <span class="vt-ch2g"><b>Weekly gate</b><small>${esc(RL[nm][1])}</small><span class="vt-tcb"><i class="g" style="width:${(wk.open / of * 100).toFixed(1)}%"></i></span><small class="num">${wk.open} of ${of} open this week</small></span>
        <span class="vt-ch2g"><b>Monthly gate</b><small>${esc(RL[nm][2])}</small><span class="vt-s3">${seg3}</span><small class="num">${mo.locked} at risk, ${mo.atrisk} behind</small></span></a>`; }).join('');
    return `<section class="vp-sec"><div class="vp-sh"><h3>Cohort gates</h3></div><div class="vt-ch2s">${cards}</div></section>`; };

  /* ---------- 7 · December: where November will land and what the draft asks for ---------- */
  const december = (D) => { const pub = S.tg && S.tg.status === 'Published';
    const tiles = TK.map(([kk, l, m]) => { const t = sum(D.cl, (C) => C.k[kk] ? C.k[kk].t : 0), pr = sum(D.cl, (C) => C.k[kk] ? C.k[kk].proj || 0 : 0), d = sum(D.cl, (C) => (C.k[kk] ? T.dec(C.c, kk) : 0)); const ch = d / Math.max(1e-9, t) - 1;
      return `<div class="vt-dec"><span>${esc(l)}</span><b class="num">${fmt(d, m)}</b><small>${ch >= 0 ? '+' : '−'}${pc(Math.abs(ch))} on ${MON()}’s target</small><small>${MON()} on course for <b class="${tone(pr / Math.max(1e-9, t))}">${pc(pr / Math.max(1e-9, t))}</b></small></div>`; }).join('');
    const big = []; D.cl.forEach((C) => TK.forEach(([kk, l]) => { const t = C.k[kk] ? C.k[kk].t : 0; if (!t) return; const ch = T.dec(C.c, kk) / t - 1; if (Math.abs(ch) > 0.2) big.push(`${C.c.name} ${l} ${ch >= 0 ? '+' : '−'}${pc(Math.abs(ch))}`); }));
    const line = `<p class="vp-mu vp-mdn">${pub ? 'Published: CMs and SEs see these targets from 1 December.' : `Draft, not published. ${big.length ? `${big.length} cluster target${big.length === 1 ? ' moves' : 's move'} more than 20% from ${MON()}: ${big.slice(0, 3).join(', ')}${big.length > 3 ? ` and ${big.length - 3} more` : ''}. Check them before publishing.` : `Every cluster target stays within 20% of ${MON()}’s.`}`}</p>`;
    return `<section class="vp-sec"><div class="vp-sh"><h3>December targets</h3></div><div class="vt-decg">${tiles}</div>${line}</section>`; };

  /* ---------- 9 Dec user ("Yes, build it"): Overview · All targets tabs; every target opens its own pop-up; planning is the Set December targets pop-up ---------- */
  const ST4 = [['Ahead', '#5cb88e'], ['On pace', '#a3dcc0'], ['Slightly behind', '#efa266'], ['Behind', '#e3827a']];
  const bucket = (p) => { const t = P.vpTag(p)[0]; return t === 'Far behind' ? 'Behind' : t; };
  const hs = (t) => { let h = 7; t = String(t); for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; };
  /* Target health: are the targets set right? SEs by pace on each target, and a verdict: Too hard under 30% on pace, Too easy over 85% (my call, 9 Dec) */
  const health = (D) => { const rows = TK.map(([kk, l]) => { const xs = D.se.filter((x) => x.k[kk] && x.k[kk].t > 0); const c = {}; ST4.forEach(([b]) => { c[b] = 0; }); xs.forEach((x) => { c[bucket(x.k[kk].p)] += 1; });
      const on = (c.Ahead + c['On pace']) / Math.max(1, xs.length); const v = on < 0.3 ? ['Too hard', 'crit'] : on > 0.85 ? ['Too easy', 'warn'] : ['About right', 'pos'];
      return `<div class="vt-hr"><span class="vt-hl"><b>${esc(l)}</b><small>${pc(on)} on pace or ahead</small></span>${P.shareBar({ label: `${l}: SEs by pace`, parts: ST4.map(([b, col]) => ({ l: b, v: c[b], c: col })) })}${P.badge(v[0], v[1], true)}</div>`; }).join('');
    return `<section class="vp-sec vt-hc"><div class="vp-sh"><h3>Target health</h3></div><div class="vt-hrs">${rows}</div>${P.chartKey(ST4.map(([l, c]) => ({ l, c })))}<p class="vp-mu vp-mdn">Too hard = under 30% of SEs on pace; too easy = over 85%.</p></section>`; };
  /* Hit rate by month: share of SEs who reached each target, June to November (November so far: on pace). Earlier months are sample history */
  const MO6 = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']; const KC = ['#0f1f45', '#3d63b8', '#86a3e3', '#c3d2f3'];
  const hitRate = (D) => { const kk = TK.some(([k2]) => k2 === V.hk) ? V.hk : 'gmv'; const lab = (TK.find((x) => x[0] === kk) || [])[1];
    const xs = D.se.filter((x) => x.k[kk] && x.k[kk].t > 0); const now = xs.filter((x) => x.k[kk].p >= 0.995).length / Math.max(1, xs.length);
    const v = MO6.map((m, j) => (j === 5 ? now : Math.max(0.08, Math.min(0.95, now + ((hs(kk + m) % 25) - 12) / 100 + (5 - j) * 0.012))));
    /* 9 Dec user: the reference line chart (navy line with point markers and a fading area, dashed comparison line, legend that copies the marks) */
    const ln = P.line ? P.line({ w: 640, h: 240, labels: MO6.slice(0, 5).concat(['November']), series: [{ l: 'SEs who hit it', v, c: '#1f3a7a', area: 1, fade: 0.22, dots: 1 }, { l: 'Goal 50%', v: MO6.map(() => 0.5), c: '#5b7fd0', dash: 1 }], fmt: (x) => pc(x), min: 0, max: 1 }) : '';
    const sw = `<div class="pseg vt-hk" role="tablist" aria-label="Target">${TK.map(([k2, l2]) => `<button type="button" role="tab" aria-selected="${k2 === kk}" class="${k2 === kk ? 'on' : ''}" data-act="vtHk" data-v="${k2}">${esc(l2)}</button>`).join('')}</div>`;
    return `<section class="vp-sec vt-hm"><div class="vp-sh"><h3>Hit rate by month</h3></div>${sw}${ln}<div class="vt-lk"><span><i class="d"></i>SEs who hit ${esc(lab)}</span><span><i class="ds"></i>Goal 50%</span></div></section>`; };
  P.A.vtHk = (d) => { V.hk = d.v; };
  /* Ask vs result: how much growth each cluster's Retail GMV target asked for against October, and where it stands now (bubble matrix) */
  const askRes = (D) => { const pts = D.cl.filter((C) => C.k.gmv).map((C) => ({ n: C.c.name, x: 0.03 + (hs(C.c.id + 'ask') % 23) / 100, y: C.k.gmv.p }));
    if (!pts.length) return ''; const W = 640, H = 330, L = 48, R2 = 16, T2 = 16, B = 36; const xm = 0.28, ylo = Math.min(0.6, ...pts.map((p) => p.y)) - 0.05, yhi = Math.max(1.2, ...pts.map((p) => p.y)) + 0.05;
    const X = (v) => L + (v / xm) * (W - L - R2), Y = (v) => T2 + (1 - (v - ylo) / (yhi - ylo)) * (H - T2 - B);
    const gx = [0, 0.1, 0.2].map((v) => `<line x1="${X(v)}" x2="${X(v)}" y1="${T2}" y2="${H - B}" class="g"/><text x="${X(v)}" y="${H - B + 18}" text-anchor="middle">+${Math.round(v * 100)}%</text>`).join('');
    const gy = [ylo + 0.05, 1, yhi - 0.05].map((v) => `<line x1="${L}" x2="${W - R2}" y1="${Y(v)}" y2="${Y(v)}" class="${Math.abs(v - 1) < 0.001 ? 't' : 'g'}"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${pc(v)}</text>`).join('');
    /* labels never sit on each other: a label close to one already placed moves down a line */
    const lab = []; pts.slice().sort((a2, b2) => Y(a2.y) - Y(b2.y)).forEach((p) => { const right = p.x > xm * 0.7; const lx = right ? X(p.x) - 11 : X(p.x) + 11; let ly = Y(p.y) + 4; const w = p.n.length * 7.5; const x0 = right ? lx - w : lx;
      while (lab.some((q) => Math.abs(q.y - ly) < 16 && x0 < q.x0 + q.w && q.x0 < x0 + w)) ly += 16; lab.push({ y: ly, x0, w }); p.ly = ly; });
    const dots = pts.map((p) => `<g class="d" data-vh="${esc(`<b>${esc(p.n)}</b><br>Asked +${Math.round(p.x * 100)}% on October · now at ${pc(p.y)} of pace`)}"><circle cx="${X(p.x)}" cy="${Y(p.y)}" r="7" fill="${p.y >= 0.995 ? '#5cb88e' : p.y >= 0.85 ? '#efa266' : '#e3827a'}"/><text x="${p.x > xm * 0.7 ? X(p.x) - 11 : X(p.x) + 11}" y="${p.ly}" text-anchor="${p.x > xm * 0.7 ? 'end' : 'start'}">${esc(p.n)}</text></g>`).join('');
    const svg = `<svg class="vt-sc" viewBox="0 0 ${W} ${H}" role="img" aria-label="Retail GMV growth asked against pace, by cluster">${gx}${gy}${dots}<text x="${(W + L) / 2}" y="${H - 4}" text-anchor="middle" class="ax">Growth asked on October</text></svg>`;
    return `<section class="vp-sec vt-ar"><div class="vp-sh"><h3>Ask vs result</h3></div>${svg}<p class="vp-mu vp-mdn">Retail GMV by cluster. Up and to the right = a stretch target that is being met; the line is 100% of pace.</p></section>`; };
  /* Change requests: who, store, change, reason, Approve or Reject; the figures open in a pop-up */
  const chgList = (D) => { const ids = D.cl.map((C) => C.c.id); const L2 = T.CHG.filter((x) => ids.includes(x.cl)); if (!L2.length) return '';
    /* 9 Dec user: what changes first (store, by how much), then who and why on one muted line; Reject and Approve at the right end; the figures open in the pop-up */
    return `<section class="vp-sec vt-chg3" id="vt-chg"><div class="vp-sh"><h3>Target change requests</h3></div><div class="vn-l">${L2.map((x) => `<div class="vn-r" role="button" tabindex="0" data-act="modal" data-n="vtChgM" data-id="${x.id}"><div class="vn-m"><div class="vn-t"><b>${esc(x.st)} target ${x.d > 0 ? 'up' : 'down'} ${pc(Math.abs(x.d))}</b></div><div class="vn-s">${esc(x.who)} · ${esc(x.why)} · ${x.age === 1 ? '1 day ago' : `${x.age} days ago`}</div></div><span class="vn-a" data-stop="1">${x.status === 'Pending' ? `<button type="button" class="btn sm" data-act="vpChgRej" data-id="${x.id}">Reject</button><button type="button" class="btn sm" data-act="vpChg" data-id="${x.id}" data-v="Approved">Approve</button>` : P.badge(x.status, x.status === 'Approved' ? 'pos' : 'crit', true)}</span></div>`).join('')}</div></section>`; };
  /* coverage gaps are only an attention item now */
  /* 9 Dec user ("make it 70%"): sample coverage, some SEs still without targets this month, so the gauge and the attention item have something real to show */
  const covOf = (D) => D.cl.map((C) => { const n = C.xs.length; const f = [0.55, 0.62, 0.7, 0.78, 1, 0.66, 0.74][D.cl.indexOf(C) % 7]; return { C, n, nT: Math.round(n * f) }; });
  const covItem = (D) => { const R = covOf(D).filter((r) => r.nT < r.n); if (!R.length) return null; const n = sum(R, (r) => r.n - r.nT); R.sort((a, b) => (a.nT / a.n) - (b.nT / b.n));
    return dq('Coverage', 'warn', `${P.num(n)} SEs have no target yet this month`, `Most in ${esc(R[0].C.c.name)} and ${esc((R[1] || R[0]).C.c.name)} · ${esc(R[0].C.c.cm)}`, `<button type="button" class="btn sm" data-act="modal" data-n="vpNudgeCm" data-cls="${R.slice(0, 2).map((r) => r.C.c.id).join(',')}" data-text="${esc('Some of your SEs have no target for this month yet. Please split your cluster target across them today.')}">Nudge CMs</button>`); };
  const coverage2 = (D) => { const R = covOf(D); const n = sum(R, (r) => r.n), nT = sum(R, (r) => r.nT); const f = nT / Math.max(1, n);
    const W = 240, H = 136, cx = 120, cy = 120, rr = 96; const ang = Math.PI * (1 - f); const x2 = cx + rr * Math.cos(ang), y2 = cy - rr * Math.sin(ang);
    const g = `<svg class="vt-gz" viewBox="0 0 ${W} ${H}" role="img" aria-label="${pc(f)} of SEs have targets"><defs><linearGradient id="vtgz" x1="0" x2="1"><stop offset="0" stop-color="#9db7ec"/><stop offset="1" stop-color="#3d63b8"/></linearGradient></defs><path d="M ${cx - rr} ${cy} A ${rr} ${rr} 0 0 1 ${cx + rr} ${cy}" fill="none" stroke="#edf1f7" stroke-width="18" stroke-linecap="round"/><path d="M ${cx - rr} ${cy} A ${rr} ${rr} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="url(#vtgz)" stroke-width="18" stroke-linecap="round"/><text x="${cx}" y="${cy - 6}" text-anchor="middle" class="v">${pc(f)}</text></svg>`;
    const rows = R.slice().sort((a, b) => a.nT / a.n - b.nT / b.n).map((r) => { const q = r.nT / Math.max(1, r.n); const t = q >= 0.999 ? 'g' : q >= 0.75 ? 'w' : 'r';
      return `<button type="button" class="vt-cvr" data-act="vtGo" data-lv="se" data-cl="${r.C.c.id}" data-vh="${esc(`<b>${esc(r.C.c.name)}</b><span>${r.nT} of ${r.n} SEs have targets</span>`)}"><span class="n">${esc(r.C.c.name)}</span><span class="vt-tcb"><i class="${t}" style="width:${(q * 100).toFixed(1)}%"></i></span><span class="v num">${pc(q)}</span></button>`; }).join('');
    return `<section class="vp-sec vt-cov2"><div class="vp-sh"><h3>Target coverage</h3></div><div class="vt-cvg"><div class="vt-cvl">${g}<b class="vt-gzn num">${P.num(nT)} of ${P.num(n)} SEs</b><p class="vp-mu">have all four targets this month</p></div><div class="vt-cvb">${rows}</div></div></section>`; };
  const attention2 = (D) => { const L = attention(D); const c = covItem(D); if (c) L.splice(1, 0, c); return P.vpNeed({ id: 'tgt', title: 'Needs your attention', items: L }); };
  /* December draft: a saved draft with Edit, then the version history */
  /* 9 Dec user: draft status in the title (pill and edit icon), each target as a tile comparing November with December */
  const decCard = (D) => { const pub = S.tg && S.tg.status === 'Published';
    const tiles = TK.map(([kk, l, m]) => { const t = sum(D.cl, (C) => C.k[kk] ? C.k[kk].t : 0), d = sum(D.cl, (C) => (C.k[kk] ? T.dec(C.c, kk) : 0)); const ch = d / Math.max(1e-9, t) - 1; const mx = Math.max(t, d) || 1;
      return `<div class="vt-dt"><span class="vt-dtl">${esc(l)}</span><span class="vt-dtv"><b class="num">${fmt(d, m)}</b><span class="vt-dtc ${ch >= 0 ? 'up' : 'dn'}">${ch >= 0 ? '+' : '−'}${pc(Math.abs(ch))}</span></span>
        <span class="vt-dtb"><span><small>Nov</small><span class="vt-tcb"><i class="n" style="width:${(t / mx * 100).toFixed(1)}%"></i></span><small class="num">${fmt(t, m)}</small></span><span><small>Dec</small><span class="vt-tcb"><i class="d" style="width:${(d / mx * 100).toFixed(1)}%"></i></span><small class="num">${fmt(d, m)}</small></span></span></div>`; }).join('');
    const big = []; D.cl.forEach((C) => TK.forEach(([kk]) => { const t = C.k[kk] ? C.k[kk].t : 0; if (!t) return; if (Math.abs(T.dec(C.c, kk) / t - 1) > 0.2) big.push(1); }));
    return `<section class="vp-sec vt-dec2"><div class="vp-sh"><span class="vt-dth"><h3>December targets</h3>${P.badge(pub ? 'Published' : 'Draft', pub ? 'pos' : 'neu', true)}</span><button type="button" class="btn sm vt-ed" data-act="modal" data-n="vpTgForm" aria-label="${pub ? 'View December targets' : 'Edit December draft'}" title="${pub ? 'View' : 'Edit draft'}">${ic('edit', 14)}${pub ? 'View' : 'Edit'}</button></div><div class="vt-dg2">${tiles}</div>${!pub && big.length ? `<p class="vt-inl"><i></i>${big.length} cluster targets move more than 20% from November</p>` : ''}</section>`; };

  /* rows for every level; shared by the table, the cards and the pop-up */
  const rowsOf = (D, lv) => lv === 'cluster' ? D.cl.map((C) => ({ id: C.c.id, lv, name: C.c.name, sub: C.c.cm, cl: C.c.id, k: C.k, n: C.xs.length, behind: C.behind }))
    : lv === 'city' ? D.city().map((g) => ({ id: g.id, lv, name: g.name, sub: g.sub, cl: g.C.c.id, k: g.k, n: g.xs.length, behind: g.behind }))
    : lv === 'store' ? D.store().map((g) => ({ id: g.id, lv, name: g.name, sub: g.sub, cl: g.C.c.id, k: g.k, n: g.xs.length, behind: g.behind }))
    : D.se.map((x) => ({ id: x.s.id, lv, name: x.s.name, sub: x.s.store, cl: x.s.cl, k: x.k, coh: x.coh, behind: x.behind, se: x.s, city: x.s.city, store: x.s.store }));
  const cardsView = (D) => { const lv = LV.some((x) => x[0] === V.lv) ? V.lv : 'cluster'; let rows = rowsOf(D, lv); if (V.cl && lv !== 'cluster') rows = rows.filter((r) => r.cl === V.cl);
    rows.forEach((r) => { r.ov = TK.reduce((m, [kk]) => m + (r.k[kk] ? Math.min(1.5, r.k[kk].p) : 1), 0) / TK.length; }); rows.sort((a, b) => a.ov - b.ov);
    const lim = S.vtCardN || 24; const shown = rows.slice(0, lim);
    const card = (r) => `<article class="cc5 vt-tc" role="button" tabindex="0" data-act="modal" data-n="vtDet" data-lv="${lv}" data-id="${esc(r.id)}"><div class="vt-tch">${r.se ? P.av(r.name, r.se.photo || null, 'sm') : ''}<span><b>${esc(r.name)}</b><small>${esc(r.sub)}</small></span></div>
      ${TK.map(([kk, l, m]) => { const x = r.k[kk]; if (!x) return ''; const b = bucket(x.p); return `<div class="vt-tcr"><span>${esc(l)}</span><span class="vt-tcb"><i class="${b === 'Behind' ? 'r' : b === 'Slightly behind' ? 'w' : 'g'}" style="width:${Math.min(100, x.t ? x.a / x.t * 100 : 0).toFixed(1)}%"></i><u style="left:${Math.min(100, x.t ? x.exp / x.t * 100 : 0).toFixed(1)}%"></u></span><b class="num">${pc(x.p)}</b></div>`; }).join('')}</article>`;
    return `<div class="vt-tcg">${shown.map(card).join('')}</div>${rows.length > lim ? `<div class="vt-more"><button type="button" class="btn sm" data-act="vtMoreC">Show ${Math.min(24, rows.length - lim)} more of ${rows.length - lim}</button></div>` : ''}`; };
  P.A.vtMoreC = () => { S.vtCardN = (S.vtCardN || 24) + 24; };
  P.A.vtView = (d) => { V.view = d.v; S.vtCardN = 24; };

  /* the target pop-up: one unit, one target at a time */
  P.modals.vtDet = (m) => { const D = modelC(); const lv = m.lv || 'cluster'; const r = rowsOf(D, lv).find((z) => String(z.id) === String(m.id)); if (!r) return { title: 'Target', body: '<p class="vp-mu">Not found.</p>' };
    const keys = TK.filter(([kk]) => r.k[kk]); const kk = keys.some(([k2]) => k2 === S.vtK) ? S.vtK : keys.slice().sort((a, b) => r.k[a[0]].p - r.k[b[0]].p)[0][0]; const [, lab, money] = TK.find((x) => x[0] === kk); const x = r.k[kk];
    const e = x.t > 0 && x.exp > 0 ? x.exp / x.t : 0.33; const proj = x.proj != null ? x.proj : e > 0 ? x.a / e : x.a; const C = D.cl.find((z) => z.c.id === r.cl) || {}; const c = C.c || {};
    const tile = (l, v, cls) => `<div class="vi-sdt"><small>${l}</small><b class="num ${cls || ''}">${v}</b></div>`;
    const days = 30, today = Math.max(1, Math.round(e * days)); const labels = Array.from({ length: days }, (_, i) => String(i + 1));
    const act = labels.map((_, i) => (i < today ? x.a * Math.pow((i + 1) / today, 1.05 + ((hs(r.id + kk) % 9) - 4) / 40) : null)); const plan = labels.map((_, i) => x.t * (i + 1) / days);
    const chart = P.line ? P.line({ w: 640, h: 200, labels, skipLabel: 5, series: [{ l: 'Achieved', v: act, c: '#3d63b8', area: 1, fade: 0.12 }, { l: 'Plan', v: plan, c: '#9aa3b5', dash: 1 }], fmt: (v) => fmt(v, money), min: 0 }) : '';
    const sw = `<div class="pseg vt-dk" role="tablist" aria-label="Target">${keys.map(([k2, l2]) => `<button type="button" role="tab" aria-selected="${k2 === kk}" class="${k2 === kk ? 'on' : ''}" data-act="vtK" data-v="${k2}">${esc(l2)}</button>`).join('')}</div>`;
    const how = lv === 'cluster' ? `Set by you from ${c.name || 'the cluster'}’s October result and the growth you chose, published on 28 Oct (version 3).` : lv === 'se' ? `Split by ${esc(c.cm || 'the CM')} from the ${esc(c.name || 'cluster')} target, with the ${BUF()} SE buffer, on 1 Nov.` : `${lv === 'city' ? 'City' : 'Dark store'} share of the ${esc(c.name || 'cluster')} target, from its October sales, on 1 Nov.`;
    const kidLv = lv === 'cluster' ? 'city' : lv === 'city' ? 'store' : lv === 'store' ? 'se' : '';
    const kids = kidLv ? rowsOf(D, kidLv).filter((z) => (kidLv === 'city' ? z.cl === r.cl : kidLv === 'store' ? z.cl === r.cl && String(z.id).startsWith(r.cl + '|') && D.store().find((g) => g.id === z.id).sub === r.name : z.cl === r.cl && z.store === r.name)).filter((z) => z.k[kk]).sort((a, b) => a.k[kk].p - b.k[kk].p) : [];
    const kidsH = kids.length ? `<div class="vi-sdb"><h4>By ${kidLv === 'city' ? 'city' : kidLv === 'store' ? 'dark store' : 'SE'}</h4><div class="vt-kl">${kids.slice(0, 6).map((z) => { const tg = P.vpTag(z.k[kk].p); return `<button type="button" class="vt-kr" data-act="modal" data-n="vtDet" data-lv="${kidLv}" data-id="${esc(z.id)}"><span>${esc(z.name)}</span><span class="num">${fmt(z.k[kk].a, money)} of ${fmt(z.k[kk].t, money)}</span>${P.badge(tg[0], tg[1], true)}</button>`; }).join('')}</div>${kids.length > 6 ? `<p class="vp-mu">And ${kids.length - 6} more, furthest behind first.</p>` : ''}</div>` : '';
    const ch = T.CHG.filter((z) => z.cl === r.cl && (lv === 'cluster' || z.st === r.name || z.st === r.store));
    const chH = `<div class="vi-sdb"><h4>Change history</h4>${ch.length ? ch.map((z) => `<div class="vi-sdr"><span>${esc(z.who)} asked ${z.d > 0 ? '+' : '−'}${pc(Math.abs(z.d))} for ${esc(z.st)}</span><span class="num">${P.badge(z.status, z.status === 'Approved' ? 'pos' : z.status === 'Pending' ? 'warn' : 'crit', true)}</span></div>`).join('') : '<p class="vp-mu">No changes since it was published.</p>'}</div>`;
    const tg = P.vpTag(x.p);
    return { title: esc(r.name), sub: `${{ cluster: 'Cluster', city: 'City', store: 'Dark store', se: 'SE' }[lv]} · ${esc(r.sub)} · ${MON()}`, wide: true,
      body: `<div class="vi-sd vt-det">${sw}<div class="vt-dg">${tile('Achieved', fmt(x.a, money))}${tile('Target', fmt(x.t, money))}${tile('Pace', `${pc(x.p)}`, tg[1] === 'pos' ? 'pos' : tg[1] === 'warn' ? 'warn' : 'neg')}${tile('Month end, at this pace', fmt(proj, money))}</div>
        <div class="vi-sdb"><h4>Day by day against plan</h4>${chart}${P.chartKey([{ l: 'Achieved', c: '#3d63b8' }, { l: 'Plan', c: '#9aa3b5' }])}</div>
        <div class="vi-sdb"><h4>How it was set</h4><p class="vi-sdx">${how}</p></div>${kidsH}${chH}</div>`,
      foot: `${c.id ? `<a class="btn ghost" href="#/vpcm/${c.id}" data-act="close" data-w="modal">Open CM</a>` : ''}<span class="sp"></span>${c.id ? `<button type="button" class="btn primary" data-act="modal" data-n="vpNudgeCm" data-cl="${c.id}" data-text="${esc(`${r.name} is at ${pc(x.p)} of pace on ${lab}. What will you change this week to close the gap?`)}">Nudge ${esc(first(c.cm))}</button>` : ''}` }; };
  P.A.vtK = (d) => { S.vtK = d.v; };

  /* ---------- page ---------- */
  const page = (R) => { const D = model(); const tab = ((R && R.q) || {}).tab === 'all' ? 'all' : 'overview';
    const tabs0 = P.tabs([{ id: 'overview', l: 'Overview' }, { id: 'all', l: 'All targets' }], tab, (id) => '#/vptargets' + (id === 'overview' ? '' : '?tab=' + id));
    const tabs = tabs0.replace(/<\/nav>\s*$/, `${seg('Period', [['day', 'Day'], ['week', 'Week'], ['month', 'Month']], V.tp || 'month', 'vtTp')}</nav>`);
    if (tab === 'all') return `<div class="vp vt">${tabs}${table(D)}<div class="vt-hist" id="vt-hist">${T.tHist()}</div></div>`;
    return `<div class="vp vt">${tabs}${kpis()}${insights(D)}${attention2(D)}${health(D)}${coverage2(D)}<div class="vs-row vs-r2 vt-r2">${hitRate(D)}${askRes(D)}</div>${chgList(D)}${cohorts(D)}${decCard(D)}</div>`; };
  P.A.vtTp = (d) => { V.tp = d.v; MC = null; };
  const rt = P.routes.vptargets; rt.render = (R) => { try { return page(R || { q: {} }); } catch (e) { console.warn('vptargets', e); return '<div class="vp"><p class="vp-mu">Targets failed to load.</p></div>'; } };
  rt.actions = () => `<button type="button" class="btn sm primary" data-act="modal" data-n="vpTgForm">${ic('plus', 14)}${S.tg && S.tg.status === 'Published' ? 'December targets' : 'Set December targets'}</button>`;
  rt.filters = ['cluster', 'city', 'store']; rt.noPeriod = true; rt.periodSeg = false;
  { const rf = P.rowF; P.rowF = (name) => { const n = name || (P.R && P.R.name); if (n === 'vptargets') return ['cluster', 'city', 'store']; return rf ? rf(name) : undefined; }; }

  P.A.vtLv = (d) => { V.lv = d.v; }; P.A.vtMo = (d) => { V.mo = d.v; }; P.C.vtCl = (v) => { V.cl = v || ''; };
  P.A.vtAtt = () => { S.vtAttAll = !S.vtAttAll; }; P.A.vtCovAll = () => { S.vtCovAll = !S.vtCovAll; };
  const GOAL = { newc: ['first', 'First orders'], uniq: ['reactivate', 'Reactivation'], partnr: ['brand', 'Partnr brand'], gmv: ['basket', 'Bigger baskets'] };
  P.A.vtCamp = (d) => { const c = (P.vpNatAll ? P.vpNatAll() : P.vpNat()).cl.find((z) => z.id === d.cl) || {}; const g = GOAL[d.k] || GOAL.uniq;
    (P.S.vp13 = P.S.vp13 || {}).cw = { step: 1, name: `${g[1]} · ${c.name || ''}`, obj: g[0], scope: 'Local', cls: d.cl ? [d.cl] : [], list: '', offer: '7% off up to ₹300', start: new Date(Date.now() + 864e5).toISOString().slice(0, 10), weeks: '3', budget: '5' }; P.go('#/vpcampnew'); };
  const scrollTo = (id) => setTimeout(() => { const el = document.getElementById(id); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
  P.A.vtGo = (d) => { V.lv = d.lv || 'se'; V.cl = d.cl || ''; V.mo = 'nov'; P.go('#/vptargets?tab=all'); scrollTo('vt-all-s'); return false; };
  P.A.vtTo = (d) => { scrollTo(d.id); return false; };
  // old links: ?tab=setting / changes → change requests; ?tab=allocation → SE level; ?tab=cohorts → cohort gates
  P.after && P.after.push(() => { if (!/^#\/vptargets/.test(location.hash || '')) return; const q = new URLSearchParams((location.hash.split('?')[1] || ''));
    const t = q.get('tab'), to = q.get('to'); if (!t && !to) return; const key = location.hash; if (P._vtTo === key) return; P._vtTo = key;
    if (t === 'allocation') { V.lv = 'se'; V.mo = 'dec'; P.render && setTimeout(() => P.render(), 0); }
    scrollTo(to && to !== 'vt-all' ? to : t === 'setting' || t === 'changes' ? 'vt-chg' : t === 'history' ? 'vt-hist' : 'vt-all-s'); });

  P.css && P.css(`
  .vt-tools{display:flex;gap:12px;flex-wrap:wrap;align-items:center}
  .vt-cohg4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
  .vt-coh{display:flex;flex-direction:column;gap:12px;padding:16px;border:1px solid #e8ebf1;border-radius:8px;background:#fff;color:inherit;text-decoration:none;min-width:0}
  .vt-coh:hover{border-color:#c9d3ea}
  .vt-cohh{display:flex;flex-direction:column;gap:2px}.vt-cohh b{font:600 15px/20px Inter,sans-serif;color:#14224a}.vt-cohh .vp-mu{font-size:13px}
  .vt-cohn{font:500 13px/18px Inter,sans-serif;color:#4a5571}.vt-cohn b{font:600 24px/28px Geist,Inter,sans-serif;color:#14224a;margin-right:4px}
  .vt-cohr{margin:0;display:flex;flex-direction:column;gap:8px}.vt-cohr div{display:flex;flex-direction:column;gap:2px}.vt-cohr dt{font:500 12px/16px Inter,sans-serif;color:#6b7489}.vt-cohr dd{margin:0;font:500 13px/18px Inter,sans-serif;color:#14224a}
  .vt-cohh{flex-direction:row!important;justify-content:space-between;align-items:baseline}
  .vt-cohg{display:flex;flex-direction:column;gap:2px;font:500 13px/18px Inter,sans-serif;color:#14224a}.vt-cohg small{font:500 12px/16px Inter,sans-serif;color:#6b7489}
  .vt-cohs{display:flex;flex-wrap:wrap;gap:4px 12px;font:500 12px/16px Inter,sans-serif;color:#4a5571}.vt-cohs span{display:inline-flex;align-items:center;gap:6px}.vt-cohs i{width:8px;height:8px;border-radius:50%;display:block}
  .vt-cohw{font:500 12.5px/18px Inter,sans-serif;color:#4a5571;padding-top:10px;border-top:1px solid #f0f2f6}.vt-cohw b{color:#14224a;margin-left:4px}
  .vt-decg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
  .vt-dec{display:flex;flex-direction:column;gap:4px;padding:16px;border:1px solid #e8ebf1;border-radius:8px;background:#fff;min-width:0}
  .vt-dec>span{font:600 12px/16px Inter,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#6d7794}
  .vt-dec>b{font:600 24px/30px Geist,Inter,sans-serif;color:#14224a}.vt-dec small{font:500 12.5px/18px Inter,sans-serif;color:#4a5571}
  .vt .pos{color:#0b7a47}.vt .warn{color:#a35f00}.vt .neg{color:#c0322a}
  .vt .vt-hist{scroll-margin-top:80px}#vt-chg,#vt-all-s,#vt-cov{scroll-margin-top:80px}
  @media (max-width:1100px){.vt-cohg4,.vt-decg{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media (max-width:640px){.vt-cohg4,.vt-decg{grid-template-columns:1fr}}
  `);
})();
