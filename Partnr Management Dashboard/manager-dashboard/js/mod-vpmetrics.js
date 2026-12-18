/* mod-vpmetrics.js · 8 Dec 2026: one source of numbers for every VP page (vp-ux-ui-review-7dec.md §1, N1 to N15).
   Every VP KPI tile for the four accountable targets (Retail GMV, Partnr GMV, new customers, unique customers) and the
   month projection reads P.vpM(); every card that names the at-risk customers, the month-end gap or the SE base uses
   the same figures. Definitions:
   - Retail GMV, Partnr GMV, new customers: the Sales & Business Analytics totals (P.vpTot), so the value, the month
     target and the target expected by today are identical everywhere. Targets for Partnr GMV and new customers are the
     SE targets added up with the 15% SE buffer divided out (the cluster target).
   - Unique customers: different customers who ordered this month, from each SE's records, against the SEs' targets;
     the same sum as the CM scorecard on CM & Team Performance (P.vpCmTargets).
   - Pace = achieved ÷ expected by today. Pace word: the A11 scale (Ahead ≥ 110%, On pace ≥ 100%, Slightly behind
     ≥ 85%, Behind ≥ 50%, Far behind). The change under it is the same pace, as a % above or below expected by today.
   - Month-end gap: month target − projection for the whole scope (clusters ahead offset clusters behind).
   - At-risk customers: no order for 15 to 59 days, every customer in the book (key accounts included); their value is
     the sum of their own monthly sales. */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined') return;
  const esc = P.esc; const sum = (xs, f) => xs.reduce((a, x) => a + (+f(x) || 0), 0);
  const L = (v) => P.inr(v); const n0 = (v) => P.num(Math.round(v));
  const PERK = { today: 'Today', week: 'Week', month: 'Month' };

  P.vpTag = (p) => (p >= 1.1 ? ['Ahead', 'pos'] : p >= 1 ? ['On pace', 'pos'] : p >= 0.85 ? ['Slightly behind', 'warn'] : p >= 0.5 ? ['Behind', 'crit'] : ['Far behind', 'crit']);

  // at-risk value at the source (N6): every cluster row's "risk" (₹ a month from customers who stopped ordering) is the
  // sum of its at-risk customers' own monthly sales in the customer book, so cards that read P.vpData agree with the
  // Customers page. The book is built from P.vpNat (which calls P.vpData), hence the re-entry guard.
  let RB = null, RBK = null, busy = false;
  const riskMap = (book) => { if (RBK === book) return RB; RBK = book; RB = {}; book.forEach((r) => { if (r.life !== 'atrisk') return; const o = (RB[r.cl] = RB[r.cl] || { n: 0, val: 0 }); o.n++; o.val += r.gmv || 0; }); return RB; };
  const vd0 = P.vpData;
  if (vd0) P.vpData = function () { const o = vd0.apply(this, arguments); if (busy || !P.vpBook || !o || !o.rows) return o;
    busy = true; try { fixRows(o.rows, o.T); } catch (e) { /* keep the model's figures */ } finally { busy = false; }
    return o; };
  const fixRows = (rows, T) => { const m = riskMap(P.vpBook()); rows.forEach((r) => { const x = m[r.id]; if (x) { r.risk = x.val; r.atrisk = x.n; } }); if (T) { T.risk = sum(rows, (r) => r.risk); T.atrisk = sum(rows, (r) => r.atrisk); } };
  const vn0 = P.vpNat;
  if (vn0) P.vpNat = function () { const N = vn0.apply(this, arguments); if (busy || !P.vpBook || !N || !N.V) return N;
    busy = true; try { fixRows(N.V.rows, N.V.T); if (N.cl && N.cl !== N.V.rows) fixRows(N.cl); } catch (e) { /* keep */ } finally { busy = false; }
    return N; };

  // unique customers: the CM scorecard sums, cluster by cluster (month figures)
  const uniq = (rows) => { let a = 0, t = 0, ex = 0;
    rows.forEach((r) => { const c = P.vpCmTargets ? P.vpCmTargets(r.id) : null; const u = c && c.rows.find((x) => x.k === 'uniq'); if (!u) return; a += u.a; t += u.t; ex += u.p > 0 ? u.a / u.p : u.t * (c.e || 0); });
    return { a, t, exp: ex }; };

  P.vpM = (per) => {
    const V = P.vpData(); const T = V.T; const t = P.vpTot ? P.vpTot(per) : null;
    const mT = t ? (t.monthTarget || t.month) : T.month; const fA = t && T.gmv ? t.gmv / T.gmv : 1; const fT = t ? t.month / Math.max(1, mT) : 1; const fE = t ? t.exp / Math.max(1, mT) : T.exp / Math.max(1, T.month);
    const u = uniq(V.rows); const mExp = T.exp / Math.max(1, T.month);
    const book = P.vpBook ? P.vpBook() : []; const ids = new Set(V.rows.map((r) => r.id)); const risk = book.filter((r) => r.life === 'atrisk' && ids.has(r.cl));
    const k = (a, tg, exp) => ({ a, t: tg, exp, p: a / Math.max(1e-9, exp) });
    const M = {
      per: (t && t.per) || 'month', V, T,
      gmv: t ? k(t.gmv, t.month, t.exp) : k(T.gmv, T.month, T.exp),
      proj: { a: t ? t.proj : T.proj, t: mT, p: (t ? t.proj : T.proj) / Math.max(1, mT) },
      partnr: t ? k(t.partnr, t.m.partnr.month, t.m.partnr.exp) : k(T.partnr, T.partnr, T.partnr),
      newc: t ? (() => { const nT = newcT(t.m.newc.month); return k(t.newc, nT, t.m.newc.exp * nT / Math.max(1e-9, t.m.newc.month)); })() : k(0, 0, 0),
      // a period other than the month scales the month's unique customers like sales (prototype rule; targets by the period's share of the month)
      uniq: k(u.a * fA, u.t * fT, (u.exp / Math.max(1e-9, mExp)) * fE),
      gap: mT - (t ? t.proj : T.proj), // month-end gap for the whole scope, net (N1)
      risk: { n: risk.length, val: sum(risk, (r) => r.gmv) }, // at-risk customers and the sales a month they bring (N6)
      cms: { n: V.rows.length, on: V.rows.filter((r) => P.vpOnPace(r.pace)).length }, // clusters / CMs on pace (N15)
    };
    M.cms.behind = M.cms.n - M.cms.on;
    M.gmv.prev = t ? t.prev : T.prev; // same point of the last period (8 Dec: the KPI foot shows the change against it)
    return M;
  };

  // at-risk customers of one cluster, from the same book (N6)
  P.vpRiskBy = (cl) => (P.vpBook ? riskMap(P.vpBook())[cl] : null) || { n: 0, val: 0 };

  // the KPI tile, one pattern on every VP page: value / target, then the pace word and the change against expected by today
  P.vpKpi = (key, o) => { o = o || {}; const M = o.M || P.vpM(o.per); const per = PERK[M.per] || 'Month'; const mon = P.D && P.D.now ? P.D.now.toLocaleString('en-IN', { month: 'long' }) : 'Month';
    const DEF = { gmv: ['Retail GMV', 'rupee', L], partnr: ['Partnr GMV', 'box', L], newc: ['New customers', 'userplus', n0], uniq: ['Unique customers', 'users', n0], proj: [`${mon} projection`, 'trendup', L] };
    const d = DEF[key]; const m = M[key]; if (!d || !m) return '';
    const proj = key === 'proj'; const base = proj ? m.t : m.exp; const t = P.vpTag(m.a / Math.max(1e-9, base));
    const word = proj ? ({ Ahead: 'Above target', 'On pace': 'On target', 'Slightly behind': 'Slightly below target' })[t[0]] || 'Below target' : t[0];
    const tip = proj ? `Against the month target (${d[2](m.t)})` : `Against expected by today (${d[2](m.exp)})`;
    return P.kpiCard(Object.assign({ l: o.l || (proj ? d[0] : `${d[0]} · ${per}`), icon: d[1], v: `${d[2](m.a)}<small class="ov-kt">/ ${d[2](m.t)}</small>`, chip: '',
      /* 8 Dec user: the foot is the change against the last period; the pace word moves into the tooltip */
      cmp: P.kCmp(m.a, P.vpPrev(key, m.a, M), M.per),
      foot: [`${word}, ${pc0(m.a / Math.max(1e-9, base))} ${proj ? 'of the month target' : 'of expected by today'}`] }, o.card || {})).replace('cc5 c5-kpi s3', 'cc5 c5-kpi ov-k'); };
  // last period's value for a national KPI, shared by Command Centre, Analytics, Targets, Products and Customers so the change is the same on every page
  P.vpPrev = (key, a, M) => (key === 'gmv' && M.gmv.prev ? M.gmv.prev * (a / Math.max(1e-9, M.gmv.a)) : key === 'partnr' && M.gmv.prev ? a / (M.gmv.a / M.gmv.prev) / (1 + ((P.D.hash('vpk-pt' + M.per) % 60) - 30) / 1000) : P.kPrev('vpk-' + key + vpSc(), a, { per: M.per })); // 9 Dec UX review: a cluster filter gets its own change, not India's
  const pc0 = (v) => `${Math.round(v * 100)}%`;
  // 9 Dec UX review: the month's new-customer target is the sum of the clusters' own (rounded) targets, as Targets' rows and History show
  const newcT = (d) => { try { if (!P.vp3T) return d; const v = P.vpNat().cl.reduce((m, c) => m + ((P.vp3T.kRow(c, 'newc') || {}).t || 0), 0); return v > 0 && Math.abs(v - d) / Math.max(1, d) < 0.02 ? v : d; } catch (e) { return d; } };
  const vpSc = () => { try { const a = P.vpNat().cl, b = P.vpNatAll ? P.vpNatAll().cl : a; return a.length && a.length !== b.length ? ':' + a.map((c) => c.id).join('') : ''; } catch (e) { return ''; } };
})();
