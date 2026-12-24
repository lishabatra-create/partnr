/* Incentives & Payouts — four-tab redesign (Overview · Incentive Schemes · SE Earnings · Payouts & Requests).
   One scheme model for Core incentives (central), Performance drives (CM-proposed, approval needed) and Product campaigns.
   Reuses the payout engine in mod-rewards.js (P.incCalc, P.mGate, P.gateNeed) plus its discrepancy and change-request flows.
   All amounts, slabs and budgets are ILLUSTRATIVE. */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc;
  const sm = (n, w = 14) => P.ic(n).replace('<svg ', `<svg style="width:${w}px;height:${w}px;vertical-align:-2px" `);
  const CITY = {}; (D.cities || []).forEach((c) => { CITY[c.id] = c.name === 'Gurgaon' ? 'Gurugram' : c.name; });
  const COH = ['Yellow', 'Orange', 'Blue'];
  const CAT = { core: 'Core incentive', drive: 'Performance drive', prod: 'Product campaign' };
  const CATS = { core: 'Core', drive: 'Drives', prod: 'Product' };
  // 23 Nov user ("same colours and style in every graph"): incentive types use the shared category set, no purple (AI only)
  const CATC = { core: '#163a7f', drive: '#9db7ec', prod: '#3d63b8' }; // 23 Nov user: the app's blue family, solid
  const ST_T = { Active: 'pos', Scheduled: 'mute', 'Pending approval': 'warn', Draft: 'mute', Completed: 'pos', Rejected: 'crit', Withdrawn: 'mute' }; // 1 Dec (v2): 4 states · Completed is success
  const ST_O = { Active: 0, Scheduled: 1, 'Pending approval': 2, Draft: 3, Completed: 4, Rejected: 5, Withdrawn: 6 };
  const MON = 'Nov';
  const DAY = () => D.elapsedDays; // days elapsed in November
  const since = (d) => Math.max(0.01, DAY() - (d - 1)); // days elapsed since day-of-month d
  const W = () => P.wk();
  const WL = () => { const w = W(); return `W${w.no} · ${w.from.replace(/ \w+$/, '')}–${w.to}`; };
  const wkEl = () => { const w = W(); return Math.max(0.3, w.day - 1 + (D.dayProgress || 0.5)); };
  const ML = 'November · 1–30 Nov';
  const one = () => P.cfg('one_push_pct');
  const cut = (s) => 1 - (s.payout.fwd.cut || 0);
  const r10 = (x) => Math.round(x / 10) * 10;
  const slabOf = (pct, slabs) => slabs.reduce((a, [t, amt]) => (pct >= t ? amt : a), 0);
  const TSM = [[0.8, 300], [1, 600], [1.2, 900]];
  const ENGINE = 'P-OIL-SN5', ENGINE_RATE = 50, ENGINE_MS = 30, ENGINE_BONUS = 500;
  const DRIVE_BUDGET = 60000; // CM's monthly performance-drive budget (illustrative)

  /* ---------- Engine-oil units per SE (product campaign basis) ---------- */
  let UNITS = null;
  const units = (s) => {
    if (!UNITS) {
      UNITS = {}; const dom = D.now.getDate(); const wd = W().day;
      D.orders.filter((o) => !o.kam && o.status !== 'Cancelled' && o.se && o.daysAgo < dom).forEach((o) => o.lines.forEach((l) => {
        if (l.sku !== ENGINE) return; const u = UNITS[o.se] || (UNITS[o.se] = { mtd: 0, wk: 0, gmv: 0 });
        u.mtd += l.qty; u.gmv += l.qty * (l.price || 420); if (o.daysAgo < wd) u.wk += l.qty;
      }));
    }
    return UNITS[s.id] || { mtd: 0, wk: 0, gmv: 0 };
  };

  /* ---------- Unified scheme directory ---------- */
  if (!D.incSchemes) {
    const pg = (id) => D.programs.find((p) => p.id === id) || {};
    const core = (id, name, dur, obj, rules, reward) => ({ id, name, cat: 'core', origin: 'Central', dur, from: dur === 'Weekly' ? 'Every Mon' : '1 Nov', to: dur === 'Weekly' ? 'Sun' : '30 Nov', startDay: 1, elig: { t: 'All', l: 'All SEs · all cohorts' }, status: 'Active', obj, rules, reward, prog: id, ver: pg(id).version || 'v1.0', appr: [{ at: '1 Oct', by: 'Central', note: 'Published ' + (pg(id).version || 'v1.0') }], budget: null });
    D.incSchemes = [
      core('INC-OPD', 'Order incentive', 'Weekly', 'Reward every qualifying order (₹1,500+) placed by a customer.', ['A qualifying order is ₹1,500+ net of returns', 'Slab is set by the order value', 'Counts only after the weekly gate opens'], 'Order slabs ₹20 / ₹50 / ₹100'),
      core('INC-PBM', 'Partnr brand GMV milestones', 'Weekly', 'Grow Partnr-brand sales with two weekly milestones.', ['Milestones on the SE’s weekly Partnr GMV target', 'Higher milestone replaces the lower one, they don’t add up'], '₹3,200 at 100% · ₹4,800 at 120%'),
      core('INC-TSM', 'Total sales milestones', 'Weekly', 'Reward hitting the weekly total GMV target.', ['Milestones at 80%, 100% and 120% of weekly GMV target', 'Highest milestone reached is paid'], '₹300 / ₹600 / ₹900'),
      core('INC-NCB', 'New customer bonus', 'Monthly', 'Bring new customers into Partnr.', ['First order ₹1,200+ from a customer who never ordered', 'Counted for the month, paid once the SE reaches their new-customer target'], '₹3,500 on reaching the new-customer target'),
      { id: 'DRV-12', name: 'Noida First-Order Drive', cat: 'drive', origin: 'CM-proposed', dur: 'Custom', from: '3 Nov', to: '23 Nov', startDay: 3, endDay: 23, elig: { t: 'City', v: 'NOI', l: 'Noida' }, status: 'Active', obj: 'Convert more new customers in Noida into a first order.', rules: ['₹150 for each first order ₹1,200+ from a new customer', 'Cap ₹2,250 per SE for the drive', 'Stacks with Core incentives; the same order does not also count toward the New customer bonus'], reward: '₹150 per first order', rate: 150, cap: 2250, metric: 'acq', target: 60, unit: 'first orders', budget: 12000, ver: 'v1.0', appr: [{ at: '29 Oct', by: D.manager.name, note: 'Proposed' }, { at: '31 Oct', by: D.manager.reportsTo.name, note: 'Approved · budget ₹12,000' }, { at: '3 Nov', by: 'System', note: 'Activated' }] },
      { id: 'DRV-14', name: 'Partnr Share Improvement Drive', cat: 'drive', origin: 'CM-proposed', dur: 'Custom', from: '17 Nov', to: '30 Nov', startDay: 17, endDay: 30, elig: { t: 'Cluster', v: 'NC1', l: 'North Cluster 1' }, status: 'Pending approval', obj: 'Lift Partnr share of GMV in North Cluster 1 from 18% to 22%.', rules: ['₹500 for each week the SE’s Partnr share is 22%+ of their GMV', 'Minimum ₹40,000 weekly GMV to qualify'], reward: '₹500 per qualifying week', rate: 500, cap: 1000, metric: 'share', target: 30, unit: 'qualifying SE-weeks', budget: 15000, ver: 'v1.0 draft', req: 'CR-44', appr: [{ at: '9 Nov', by: D.manager.name, note: 'Submitted for approval' }] },
      { id: 'DRV-09', name: 'Faridabad Reactivation Drive', cat: 'drive', origin: 'CM-proposed', dur: 'Custom', from: '13 Oct', to: '26 Oct', startDay: -18, endDay: -5, elig: { t: 'City', v: 'FBD', l: 'Faridabad' }, status: 'Completed', obj: 'Win back inactive customers in Faridabad before Diwali.', rules: ['₹100 for each reactivation (₹1,200+ order after 60+ days inactive)', 'Cap ₹1,500 per SE'], reward: '₹100 per reactivation', rate: 100, cap: 1500, metric: 'react', target: 40, unit: 'reactivations', budget: 6000, done: { have: 46, base: 31, spend: 4600, part: 6 }, ver: 'v1.0', appr: [{ at: '10 Oct', by: D.manager.name, note: 'Proposed' }, { at: '11 Oct', by: D.manager.reportsTo.name, note: 'Approved · budget ₹6,000' }, { at: '27 Oct', by: 'System', note: 'Closed · ₹4,600 paid with October' }] },
      { id: 'DRV-13', name: 'Faridabad First-Order Drive', cat: 'drive', origin: 'CM-proposed', dur: 'Custom', from: '5 Nov', to: '25 Nov', startDay: 5, endDay: 25, elig: { t: 'City', v: 'FBD', l: 'Faridabad' }, status: 'Active', obj: 'Turn newly mapped Faridabad customers into a first order.', rules: ['₹150 for each first order ₹1,200+ from a new customer', 'Cap ₹1,800 per SE for the drive', 'Stacks with Core incentives; the same order does not also count toward the New customer bonus'], reward: '₹150 per first order', rate: 150, cap: 1800, metric: 'acq', target: 30, unit: 'first orders', budget: 6000, ver: 'v1.0', appr: [{ at: '1 Nov', by: D.manager.name, note: 'Proposed' }, { at: '3 Nov', by: D.manager.reportsTo.name, note: 'Approved · budget ₹6,000' }, { at: '5 Nov', by: 'System', note: 'Activated' }] },
      { id: 'DRV-11', name: 'Delhi Reactivation Sprint', cat: 'drive', origin: 'CM-proposed', dur: 'Custom', from: '2 Nov', to: '15 Nov', startDay: 2, endDay: 15, elig: { t: 'City', v: 'DEL', l: 'Delhi' }, status: 'Active', obj: 'Win back high-value inactive customers in Delhi.', rules: ['₹100 for each reactivation (₹1,200+ order after 60+ days inactive)', 'Cap ₹1,200 per SE'], reward: '₹100 per reactivation', rate: 100, cap: 1200, metric: 'react', target: 60, unit: 'reactivations', budget: 7000, ver: 'v1.0', appr: [{ at: '30 Oct', by: D.manager.name, note: 'Proposed' }, { at: '31 Oct', by: D.manager.reportsTo.name, note: 'Approved · budget ₹7,000' }, { at: '2 Nov', by: 'System', note: 'Activated' }] },
      { id: 'DRV-15', name: 'Sonipat Weekend GMV Drive', cat: 'drive', origin: 'CM-proposed', dur: 'Custom', from: '21 Nov', to: '30 Nov', startDay: 21, endDay: 30, elig: { t: 'City', v: 'SNP', l: 'Sonipat' }, status: 'Pending approval', obj: 'Lift weekend sales in Sonipat, where Saturday GMV is 30% below weekdays.', rules: ['₹200 for each ₹10,000 GMV above the SE’s weekend target', 'Cap ₹1,000 per SE'], reward: '₹200 per ₹10k above target', rate: 200, cap: 1000, metric: 'gmv', target: 12, unit: '₹10k blocks', budget: 3000, ver: 'v1.0 draft', req: 'CR-43', appr: [{ at: '6 Nov', by: D.manager.name, note: 'Submitted for approval' }] },
      { id: 'DRV-07', name: 'Ghaziabad Reactivation Drive', cat: 'drive', origin: 'CM-proposed', dur: 'Custom', from: '29 Sep', to: '12 Oct', startDay: -32, endDay: -19, elig: { t: 'City', v: 'GZB', l: 'Ghaziabad' }, status: 'Completed', obj: 'Win back inactive customers in Ghaziabad.', rules: ['₹100 for each reactivation', 'Cap ₹1,200 per SE'], reward: '₹100 per reactivation', rate: 100, cap: 1200, metric: 'react', target: 35, unit: 'reactivations', budget: 4500, done: { have: 29, base: 24, spend: 2900, part: 5 }, ver: 'v1.0', appr: [{ at: '26 Sep', by: D.manager.name, note: 'Proposed' }, { at: '27 Sep', by: D.manager.reportsTo.name, note: 'Approved · budget ₹4,500' }, { at: '13 Oct', by: 'System', note: 'Closed · ₹2,900 paid with October' }] },
      { id: 'DRV-05', name: 'Noida Partnr Share Drive', cat: 'drive', origin: 'CM-proposed', dur: 'Custom', from: '15 Sep', to: '28 Sep', startDay: -46, endDay: -33, elig: { t: 'City', v: 'NOI', l: 'Noida' }, status: 'Completed', obj: 'Raise Partnr share of GMV in Noida.', rules: ['₹500 for each week the SE’s Partnr share is 22%+ of GMV'], reward: '₹500 per qualifying week', rate: 500, cap: 1000, metric: 'share', target: 10, unit: 'qualifying SE-weeks', budget: 7000, done: { have: 11, base: 6, spend: 5500, part: 7 }, ver: 'v1.0', appr: [{ at: '12 Sep', by: D.manager.name, note: 'Proposed' }, { at: '13 Sep', by: D.manager.reportsTo.name, note: 'Approved · budget ₹7,000' }, { at: '29 Sep', by: 'System', note: 'Closed · ₹5,500 paid with September' }] },
      { id: 'PC-03', endDay: 30, name: 'Partnr Synthetic Oil Push', cat: 'prod', origin: 'Central', dur: 'Monthly', from: '1 Nov', to: '30 Nov', startDay: 1, elig: { t: 'All', l: 'All SEs' }, status: 'Active', obj: 'Grow Partnr Synthetic 20W40 (1 L) engine oil.', rules: [`₹${ENGINE_RATE} per unit of Partnr Synthetic 20W40 (1 L)`, `₹${ENGINE_BONUS} bonus at ${ENGINE_MS} units in the month`, 'Stacks with Order incentive (per unit vs per order)', 'Paid only if the monthly gate is met'], reward: `₹${ENGINE_RATE} per unit + ₹${ENGINE_BONUS} at ${ENGINE_MS}`, skus: ['Partnr Synthetic 20W40 (1 L)'], perSE: 50, unit: 'units', ver: 'v1.1', appr: [{ at: '28 Oct', by: 'Central', note: 'Published v1.0' }, { at: '2 Nov', by: 'Central', note: 'v1.1 · bonus milestone added' }] },
      { id: 'PC-04', endDay: 30, name: 'Chain Kit Fortnight', cat: 'prod', origin: 'Central', dur: 'Custom', from: '17 Nov', to: '30 Nov', startDay: 17, elig: { t: 'Cluster', v: 'NC1', l: 'North Cluster 1' }, status: 'Scheduled', obj: 'Push Partnr chain kits before the winter service season.', rules: ['₹40 per Partnr Chain Kit — Splendor', 'Stacks with Order incentive'], reward: '₹40 per kit', skus: ['Partnr Chain Kit — Splendor'], perSE: 12, unit: 'kits', ver: 'v1.0', appr: [{ at: '7 Nov', by: 'Central', note: 'Scheduled for 17 Nov' }] },
      { id: 'PC-01', endDay: 2, target: 1920, name: 'Diwali Lubricant Bonanza', cat: 'prod', origin: 'Central', dur: 'Custom', from: '20 Oct', to: '2 Nov', startDay: -11, elig: { t: 'All', l: 'All SEs' }, status: 'Completed', obj: 'Festive push on Partnr lubricants.', rules: ['₹25 per Partnr lubricant unit'], reward: '₹25 per unit', skus: ['Partnr engine, gear and scooter oils'], perSE: 40, unit: 'units', done: { have: 2210, base: 1640, spend: 55250, part: 46 }, ver: 'v1.0', appr: [{ at: '15 Oct', by: 'Central', note: 'Published' }, { at: '3 Nov', by: 'Central', note: 'Closed · paid with October' }] },
    ];
    // Requests linked to proposals (extends the change-request list used across the app)
    D.changeRequests.unshift(
      { id: 'CR-44', kind: 'drive', scheme: 'DRV-14', title: 'Partnr Share Improvement Drive · North Cluster 1', reason: 'North Cluster 1 Partnr share is 18%, 4 pts below the national share.', impact: '₹15,000 budget · NC2 SEs', status: 'With VP', by: D.manager.name, at: '9 Nov', history: [{ at: '9 Nov', by: D.manager.name, note: 'Submitted' }] },
      { id: 'CR-43', kind: 'drive', scheme: 'DRV-15', title: 'Sonipat Weekend GMV Drive', reason: 'Sonipat Saturday GMV is 30% below weekdays.', impact: '₹3,000 budget · Sonipat SEs', status: 'With VP', by: D.manager.name, at: '6 Nov', history: [{ at: '6 Nov', by: D.manager.name, note: 'Submitted' }] },
    );
  }
  const SC = () => D.incSchemes;
  const scById = (id) => SC().find((x) => x.id === id);
  const eligOK = (sc, s) => { const e = sc.elig; if (e.t === 'All') return true; if (e.t === 'Cluster') return s.cluster === e.v || (P.storeById && (P.storeById(s.store) || {}).cluster === e.v) || ((D.cities || []).find((c) => c.id === s.city) || {}).cluster === e.v; if (e.t === 'City') return s.city === e.v; if (e.t === 'Store') return s.store === e.v; if (e.t === 'SEs') return (e.v || []).includes(s.id); return false; };
  const live = (sc) => sc.status === 'Active';

  /* ---------- Per-SE, per-scheme calculation ---------- */
  // Returns { e: accrued to date (scheme's own period), wk: this-week portion, have, need, unit, pct, held: gross held by an unmet weekly gate }
  function calc(sc, s) {
    const c = s.payout.comps; const open = s.gate === 'open'; const k = cut(s);
    if (sc.cat === 'core') {
      if (sc.id === 'INC-OPD') { const have = P.wkAch(s, 'opdq'); const need = s.wt.opdq || 1; const g = c.order.e; return { e: open ? r10(g * k) : 0, wk: open ? r10(g * k) : 0, held: open ? 0 : c.order.p, have, need, unit: 'qualifying orders', pct: have / need, per: 'wk' }; }
      if (sc.id === 'INC-PBM') { const have = P.wkAch(s, 'partnr'); const need = s.wt.partnr || 1; const g = c.partnr.e; return { e: open ? r10(g * k) : 0, wk: open ? r10(g * k) : 0, held: open ? 0 : c.partnr.p, have, need, unit: 'Partnr GMV', money: 1, pct: have / need, per: 'wk' }; }
      if (sc.id === 'INC-TSM') { const have = P.wkAch(s, 'gmv'); const need = s.wt.gmv || 1; const g = slabOf(have / need, TSM); const f = W().len / wkEl(); return { e: open ? r10(g * k) : 0, wk: open ? r10(g * k) : 0, held: open ? 0 : slabOf(have / need * f, TSM), have, need, unit: 'GMV', money: 1, pct: have / need, per: 'wk' }; }
      if (sc.id === 'INC-NCB') { const have = s.p.mtd.newc; const need = Math.max(1, s.target.newc || 0); return { e: c.ft.e, wk: 0, held: 0, have, need, unit: 'new customers', pct: have / need, per: 'mo' }; }
    }
    const el = eligOK(sc, s);
    if (!el || !live(sc)) return { e: 0, wk: 0, held: 0, have: 0, need: 0, pct: 0, off: 1 };
    if (sc.cat === 'drive') {
      const d = since(sc.startDay); const base = sc.metric === 'acq' ? s.p.mtd.newc : sc.metric === 'react' ? s.p.mtd.react : 1;
      const have = Math.round(base * Math.min(1, d / DAY())); const e = Math.min(sc.cap || 1e9, have * sc.rate); const need = Math.ceil((sc.target || 1) / Math.max(1, P.ses((x) => eligOK(sc, x)).length));
      return { e, wk: r10(e * Math.min(1, wkEl() / d)), held: 0, have, need, unit: sc.unit, pct: have / Math.max(1, need), per: 'cu' };
    }
    if (sc.id === ENGINE_SC) { const u = units(s); const e = u.mtd * ENGINE_RATE + (u.mtd >= ENGINE_MS ? ENGINE_BONUS : 0); return { e, wk: u.wk * ENGINE_RATE, held: 0, have: u.mtd, need: ENGINE_MS, unit: 'units', pct: u.mtd / ENGINE_MS, gmv: u.gmv, per: 'mo' }; }
    return { e: 0, wk: 0, held: 0, have: 0, need: 0, pct: 0, off: 1 };
  }
  const ENGINE_SC = 'PC-03';

  // SE earnings rolled up across schemes — each scheme counted once; stacking rules live in the scheme rules
  function earn(s) {
    if (s._in2 && s._in2.t === P._in2tick) return s._in2.v;
    const rows = SC().filter((sc) => sc.cat === 'core' || (live(sc) && eligOK(sc, s))).map((sc) => ({ sc, c: calc(sc, s) }));
    const by = { core: 0, drive: 0, prod: 0 }, wk = { core: 0, drive: 0, prod: 0 };
    rows.forEach((r) => { by[r.sc.cat] += r.c.e; wk[r.sc.cat] += r.c.wk; });
    const prevW = s.lastPayout; const w44 = r10(s.lastPayout * 0.96 / 7); // W44 had 1 day in November
    const conf = prevW + w44; // closed weeks, confirmed, paid in December
    const m = P.mGate(s); const held = rows.reduce((a, r) => a + (r.c.held || 0), 0);
    const mon = { conf, prov: by.core + by.drive + by.prod, core: conf + by.core, drive: by.drive, prod: by.prod };
    mon.total = mon.conf + mon.prov;
    const week = { total: wk.core + wk.drive + wk.prod, core: wk.core, drive: wk.drive, prod: wk.prod };
    const riskW = s.gate !== 'open' && s.cohort !== 'None' ? r10(held) : 0; const riskM = m && m.risk ? mon.total : 0;
    const v = { rows, mon, week, paid: s.lmPayout || 0, riskW, riskM, risk: riskW + riskM, m, next: nexts(s) };
    s._in2 = { t: P._in2tick, v }; return v;
  }
  P._in2tick = 0;
  P.S.in2sp = P.S.in2sp || 'month';
  const per = () => (P.S.in2sp === 'week' ? 'wk' : 'mo');
  P.A.in2Sp = (d) => { P.S.in2sp = d.v === 'week' ? 'week' : 'month'; };
  const tot = (e, p) => (p === 'mo' ? e.mon.total : e.week.total);
  const perLabel = (p) => (p === 'mo' ? 'November to date · pays in December' : WL() + ' · provisional');

  /* ---------- Next milestone · one push away (gate vs slab vs product) ---------- */
  function nexts(s) {
    const out = []; if (s.cohort === 'None') return out; const c = s.payout.comps; const w = W();
    const wkLeft = Math.max(0.15, (w.daysLeft || 1) / 7); const moLeft = Math.max(0.1, (D.monthDays - DAY()) / D.monthDays);
    if (s.gate !== 'open') {
      const gap = Math.max(0, P.gateNeed(s) - s.gatePct); const g = gap / Math.max(0.01, P.gateNeed(s));
      if (s.cohort === 'Orange') { const amt = Math.max(100, Math.ceil(gap * (s.wt.partnr || 0) / 100) * 100); out.push({ k: 'gate', t: `₹${P.num(amt)} more Partnr GMV`, short: `₹${P.num(amt)} to go`, why: 'unlocks the weekly gate', gain: c.order.p + c.partnr.p, small: gap <= one(), g, tl: wkLeft }); }
      else { const n = Math.max(1, Math.ceil(gap * (s.wt.newreact || 0))); out.push({ k: 'gate', t: `${n} more new/reactivated customer${n === 1 ? '' : 's'}`, short: `${n} customer${n === 1 ? '' : 's'} to go`, why: 'unlocks the weekly gate', gain: c.order.p + c.partnr.p, small: gap <= one() || n <= 2, g, tl: wkLeft }); }
    }
    if (c.partnr.next && c.partnr.gap > 0) { const amt = Math.max(100, Math.ceil(c.partnr.gap * (s.wt.partnr || 0) / 100) * 100); const nx = c.partnr.next.match(/₹([\d,]+)/); const gain = nx ? +nx[1].replace(/,/g, '') - c.partnr.e : 0; out.push({ k: 'slab', t: `₹${P.num(amt)} more Partnr GMV`, short: `₹${P.num(amt)} to go`, why: `for the ${(c.partnr.next.match(/₹[\d,]+/) || [''])[0]} Partnr slab`, gain, small: c.partnr.gap <= one(), g: c.partnr.gap, tl: wkLeft }); }
    const u = units(s).mtd; if (u < ENGINE_MS) { const left = ENGINE_MS - u; out.push({ k: 'prod', t: `${left} more Synthetic oil unit${left === 1 ? '' : 's'}`, short: `${left} units to go`, why: `₹${ENGINE_BONUS} product bonus at ${ENGINE_MS} units`, gain: ENGINE_BONUS + left * ENGINE_RATE, small: left <= 5, g: left / ENGINE_MS, tl: moLeft }); }
    // most valuable achievable next action: incentive value × how reachable it is in the time left
    out.forEach((x) => { x.score = x.gain * Math.max(0.05, 1 - x.g / Math.max(0.1, x.tl * 1.5)); x.rank = x.k === 'gate' ? 0 : 1 + x.g; });
    // an unmet weekly gate always comes first: nothing else in Core pays until it opens
    return out.sort((a, b) => (a.k === 'gate' ? -1 : 0) - (b.k === 'gate' ? -1 : 0) || b.score - a.score);
  }
  // contextual nudge: the SE's own gate / next milestone / payout exposure — never a generic line
  const nudgeText = (s) => {
    const e = earn(s); const x = e.next[0]; const nm = s.name.split(' ')[0]; const dl = W().daysLeft;
    if (e.riskM && e.m) return `${nm}, your November payout of ${P.inr(e.mon.total)} depends on the monthly gate — you are at ${e.m.label}. You need ${e.m.left.replace(' to go', '')} more by 30 Nov to keep it.`;
    if (x && x.k === 'gate') return `${nm}, ${x.t} ${x.why} this week and releases about ${P.inr(x.gain)} of Core incentives. ${dl} days left in ${WL().split(' · ')[0]}.`;
    if (x) return `${nm}, ${x.t} ${x.why} — about ${P.inr(x.gain)} more. ${x.k === 'prod' ? 'Counts until 30 Nov.' : dl + ' days left this week.'}`;
    return `${nm}, every milestone this week is done — ${P.inr(e.week.total)} earned so far. Keep your qualifying orders going to protect the monthly gate.`;
  };
  const KIND = { gate: ['Gate', 'warn'], slab: ['Next slab', 'info'], prod: ['Product', 'prod'] };
  const kTag = (k) => `<span class="in2-k ${KIND[k][1]}">${KIND[k][0]}</span>`;
  const pushOf = (s) => earn(s).next.filter((x) => x.small);

  /* ---------- Team-level scheme metrics ---------- */
  function team(sc, ses) {
    const el = sc.cat === 'core' ? ses : ses.filter((s) => eligOK(sc, s));
    if (sc.done) return { el, part: sc.done.part, earned: sc.done.spend, have: sc.done.have, need: sc.target || (sc.perSE * el.length) || sc.done.have, pct: sc.done.have / Math.max(1, sc.target || sc.done.have), base: sc.done.base, spend: sc.done.spend };
    if (!live(sc)) return { el, part: 0, earned: 0, have: 0, need: sc.target || (sc.perSE ? sc.perSE * el.length : 0), pct: 0 };
    const cs = el.map((s) => ({ s, c: calc(sc, s) }));
    const have = P.sum(cs, (x) => x.c.have); const earned = P.sum(cs, (x) => x.c.e); const part = cs.filter((x) => x.c.e > 0).length;
    let need = sc.cat === 'core' ? P.sum(cs, (x) => x.c.need) : sc.cat === 'drive' ? sc.target : (sc.perSE || 0) * el.length;
    let pct = have / Math.max(1, need); let exp = null;
    if (sc.id === 'INC-NCB') pct = P.sum(cs, (x) => Math.min(1, x.c.pct)) / Math.max(1, cs.length);
    if (sc.cat === 'core' && sc.dur === 'Weekly') exp = wkEl() / W().len;
    if (sc.dur === 'Monthly' || sc.cat === 'prod') exp = DAY() / D.monthDays;
    if (sc.cat === 'drive') exp = Math.max(0.01, calDay() - sc.startDay + (D.dayProgress || 0)) / (sc.endDay - sc.startDay + 1); // 1 Dec: calendar days elapsed ÷ calendar days in the drive
    let base = null;
    if (sc.cat === 'drive') { const d = since(sc.startDay); base = Math.round(P.sum(el, (s) => (sc.metric === 'acq' ? s.p.lm.newc : s.p.lm.react)) * d / 31); }
    return { el, part, earned, have, need, pct, exp, base, spend: sc.cat === 'core' ? null : earned, gmv: sc.id === ENGINE_SC ? P.sum(el, (s) => units(s).gmv) : null };
  }
  const fmtHave = (sc, t) => (sc.id === 'INC-NCB' ? `${P.num(t.have)} new customers · ${t.part || 0} of ${t.el.length} SEs at their target` : sc.cat === 'core' && /GMV/.test(calcUnit(sc)) ? `${P.inr(t.have)} of ${P.inr(t.need)}` : `${P.num(t.have)} of ${P.num(t.need)} ${esc(sc.unit || calcUnit(sc))}`);
  const calcUnit = (sc) => ({ 'INC-OPD': 'qualifying orders', 'INC-PBM': 'Partnr GMV', 'INC-TSM': 'GMV', 'INC-NCB': 'new customers' }[sc.id] || sc.unit || '');
  const inScope = (sc, ses) => sc.cat === 'core' || sc.elig.t === 'All' || ses.some((s) => eligOK(sc, s));

  /* ---------- Small view helpers ---------- */
  const head = (t, sub, right) => `<div class="c5-h"><div class="c5-ht"><h3>${t}</h3>${sub ? `<div class="c5-sub">${sub}</div>` : ''}</div>${right ? `<div class="c5-r">${right}</div>` : ''}</div>`;
  const catB = (c, short) => `<span class="in2-cat2"><i style="background:${{ core: '#3d63b8', drive: '#9db7ec', prod: '#c9d6f2' }[c] || '#a3acc4'}"></i>${short ? { core: 'Core', drive: 'Drive', prod: 'Product' }[c] : CAT[c]}</span>`; // 1 Dec user: a round pill like every other tag; colours from the data system
  const stB = (st) => P.badge(st, ST_T[st]);
  const MS = { Provisional: 'warn', Confirmed: 'info', Paid: 'pos', Closed: 'out', Accruing: 'warn' };
  let Q = {};
  const href = (tab, patch) => '#/incentives' + P.qs(Object.assign({ tab }, patch || {}));
  const nav = (patch) => { const q = Object.assign({}, Q, patch); Object.keys(q).forEach((k) => { if (q[k] == null || q[k] === '' || q[k] === 'all') delete q[k]; }); P.go('#/incentives' + P.qs(q)); return false; };
  const sel = (key, val, opts, lbl) => `<label class="cx-tsel in2-sel"><span class="sr">${esc(lbl)}</span><select class="inp" data-ch="in2Q" data-k="${key}" aria-label="${esc(lbl)}">${opts.map(([v, l]) => `<option value="${v}" ${String(val || 'all') === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
  P.C.in2Q = (v, el) => nav({ [el.dataset.k]: v, pg: null });
  const ses0 = () => (OVR ? D.ses.filter((s) => P.geoOK(s)) : P.ses());
  let OVR = false; const seIn = (se) => !!se && (OVR ? P.geoOK(se) : P.seOK(se)); // Overview: geography only (see main)
  const agreed = (s) => COH.includes(s.cohort);

  /* ================= ROUTE ================= */
  const ALIAS = { programs: ['schemes'], gates: ['schemes'], eligibility: ['earnings'], drives: ['schemes', { cat: 'drive' }], monthly: ['payouts'], discrepancies: ['payouts', { sec: 'disc' }], changes: ['payouts', { sec: 'req' }], history: ['payouts', { sec: 'hist' }] };
  P.route('incentives', { title: 'Incentives & Payouts', noPeriod: true, filters: ['city', 'store'], fbarEnd: () => '' /* 22 Dec user: top bar is the same on all 3 tabs; Week / Month moved onto the tab row of Overview and SE earnings */, fbarStart: () => `<button type="button" class="btn sm primary in2-hdp" data-act="in2Propose">${P.ic('plus').replace('<svg ', '<svg style="width:13px;height:13px" ')}Propose a drive</button>` /* 1 Dec user (2nd review): Propose a drive just left of the filters */, render: main });
  function main(R) {
    P._in2tick++;
    Q = Object.assign({}, R.q); let tab = Q.tab || 'overview';
    if (ALIAS[tab]) { const [t, x] = ALIAS[tab]; Object.assign(Q, x || {}); Q.tab = tab = t; }
    // 23 Dec user: on Overview the SE filters (performance band, cohort, incentive gate) only filter the "Below the fair-workday gate" table;
    // everything else on the tab, and its count, uses every SE in the chosen city / dark store
    OVR = (Q.tab || 'overview') === 'overview' || Q.tab === 'payouts';
    const ses = ses0();
    const open = D.discrepancies.filter((x) => (x.status === 'Open' || x.status === 'Under review') && seIn(D.seById[x.se])).length;
    const reqs = D.changeRequests.filter((c) => /With|Draft/.test(c.status)).length;
    // 1 Dec user: three tabs · Overview (with payouts and what needs you) · Schemes & drives · SE earnings
    if (tab === 'payouts') { tab = 'overview'; Q.tab = 'overview'; }
    const tabs = [{ id: 'overview', l: 'Overview', c: open + reqs || '', tone: open ? 'crit' : '' }, { id: 'schemes', l: 'Schemes & drives', c: SC().filter((x) => live(x) && inScope(x, ses)).length }, { id: 'earnings', l: 'SE earnings' }];
    const body = { schemes, earnings }[tab] || overview;
    const wkNow = (D.weeks || [])[D.weeks.length - 1] || { id: 'W' + D.week.no, label: '' };
    // 22 Dec user: 'Week 46 (10 Nov 2026 - 16 Nov 2026)'
    const wkTitle = () => { const m = String(wkNow.label).match(/(\d+)\s*([A-Za-z]+)?\s*[–-]\s*(\d+)\s+([A-Za-z]+)/); const n = String(wkNow.id).replace(/\D/g, '') || D.week.no; return m ? `Week ${n} (${m[1]} ${m[2] || m[4]} 2026 - ${m[3]} ${m[4]} 2026)` : `Week ${n}`; };
    const perSw = tab === 'schemes' ? '' : `<div class="in2-perrow"><div class="in2-perl">${P.S.in2sp === 'week' ? `<h3 data-dash="keep">${esc(wkTitle())}</h3><span>Week to date</span>` : '<h3>November 2026</h3><span>Month to date</span>'}</div><div class="pseg in2-per" role="tablist" aria-label="Incentive period">${[['week', 'Week'], ['month', 'Month']].map(([k, l]) => `<button type="button" role="tab" aria-selected="${P.S.in2sp === k}" class="${P.S.in2sp === k ? 'on' : ''}" data-act="in2Sp" data-v="${k}">${l}</button>`).join('')}</div></div>`; // 22 Dec user (2nd): own slim row under the tab line, period label left, switch right · only the tabs that read weekly / monthly gates get the switch, inside the tab
    return `<div class="in2"><div class="in2-tabrow">${P.tabs(tabs, tab, (id) => href(id))}</div>${perSw}${body(ses)}</div>`;
  }

  /* ================= 1 · OVERVIEW ================= */
  // Comparable-period helpers. Previous values are derived from the prototype data, never typed in:
  // week → W45 at the same point of the week (lastPayout, lastWeek actuals); month → October, same days (lmPayout, p.lm actuals).
  const PREVD = (p) => (p === 'mo' ? 31 : 7);
  const activeAt = (sc, d) => sc.cat === 'core' || (!/Draft|Pending|Rejected|Withdrawn/.test(sc.status) && (sc.startDay || 1) <= d && d <= (sc.endDay || 30));
  const gateMetLW = (s) => { if (s.cohort === 'None') return false; const k = s.cohort === 'Orange' ? 'partnr' : 'newreact'; return (s.lastWeek[k] || 0) / Math.max(1, s.wt[k] || 0) >= P.gateNeed(s); };
  const mGateMetLM = (s) => s.cohort !== 'None' && (s.cohort === 'Orange' ? s.p.lm.partnr >= (s.p.lm.ptgt || s.target.partnr) : s.p.lm.newc + s.p.lm.react >= (s.target.newc || 0) + (s.target.react || 0));
  const chg = (c, p) => (p ? (c - p) / p : null);
  // One KPI card layout for the whole module: label + icon, value, ONE short line (30 Nov user: no meaningless "vs previous period" deltas)
  function kc(o) {
    return `<a class="cc5 c5-kpi in2-kc" href="${o.href}" ${o.act ? `data-act="${o.act}" data-to="${o.to}"` : ''} title="${esc(o.t || '')}"><div class="c5-kh"><span>${o.l}</span><span class="c5-ic">${P.ic(o.icon)}</span></div><div class="c5-hero"><b class="num">${o.v}</b>${o.badge || ''}</div><div class="in2-kcf">${o.foot || ''}</div></a>`;
  }
  // One definition of "earnings at risk" for the whole module: the weekly gate holds this week's earnings, the monthly gate can forfeit the month's
  function riskSet(ses) {
    const E = ses.map((s) => ({ s, e: earn(s) })); const mo = E.filter((x) => x.e.riskM > 0), wk = E.filter((x) => x.e.riskW > 0), any = E.filter((x) => x.e.risk > 0);
    return { mo, wk, any, amtM: P.sum(mo, (x) => x.e.riskM), amtW: P.sum(wk, (x) => x.e.riskW), amt: P.sum(any, (x) => x.e.risk) };
  }
  function overview(ses) {
    const p = per(); const E = ses.map((s) => ({ s, e: earn(s) })); const elig = ses.filter((s) => s.cohort !== 'None');
    const team = P.sum(E, (x) => tot(x.e, p));
    const qual = (x) => x.s.cohort !== 'None' && (p === 'mo' ? x.e.mon.total > 0 && !x.e.riskM : x.s.gate === 'open' && x.e.week.total > 0);
    const earnN = E.filter(qual).length;
    const live1 = SC().filter((x) => live(x) && inScope(x, ses)); const nc = (c) => live1.filter((x) => x.cat === c).length;
    const R = riskSet(ses); const k = (v) => (v >= 1000 ? '₹' + (v / 1000).toFixed(1).replace(/\.0$/, '') + ' K' : P.inr(v));
    const kpis = `<div class="c5-row in2-kpis">
      ${kc({ l: p === 'mo' ? 'Earned this month' : 'Earned this week' /* 22 Dec user: matches the week label; the heading above names the month */, icon: 'wallet', href: href('payouts'), v: P.inr(team), foot: `<b class="num">${P.inr(r10(team / Math.max(1, earnN)))}</b> per earning SE ${p === 'mo' ? 'this month' : 'this week'}`, t: 'All Core incentives, Performance drives and Product campaigns accrued by your SEs, each scheme counted once.' })}
      ${kc({ l: 'Active schemes', icon: 'layers', href: href('schemes', { st: 'Active' }), v: P.num(live1.length), foot: `<b class="num">${nc('drive')}</b> of them are drives you proposed`, t: 'Schemes running now for your SEs. Click to browse them.' })}
      ${kc({ l: 'SEs earning', icon: 'users', href: href('earnings', { v: 'earning' }), v: `${P.num(earnN)}<small class="in2-of"> / ${P.num(elig.length)}</small>`, foot: p === 'mo' ? 'Not at risk on the monthly gate' : 'Weekly gate open', t: 'SEs who have unlocked their gate and are earning. Click to see them.' })}
      ${p === 'mo' ? kc({ l: 'Earnings at risk', icon: 'alert', href: href('earnings', { v: 'risk' }), v: P.inr(R.amtM), foot: `<b class="neg num">${P.num(R.mo.length)} SEs</b> at risk on the monthly gate`, t: 'November earnings of SEs pacing below 70% of the monthly gate: they lose them if the gate is missed. Click to see the SEs.' })
        : kc({ l: 'Earnings on hold', icon: 'alert', href: href('earnings', { v: 'hold' }), v: P.inr(R.amtW), foot: `<b class="neg num">${P.num(R.wk.length)} SEs</b> waiting for the weekly gate`, t: 'This week’s earnings held until the weekly gate opens. Click to see the SEs.' })}
    </div>`;
    const prow = ses.map((s) => Object.assign({ id: s.id, name: s.name }, payRow(s, 'nov')));
    return kpis + attention2() + aiStrip(ses) + `<div class="c5-row">${gateCard(ses)}${compCard(E, p)}</div>` + fairFail(ses) + cycleCard(CYC.nov, ses, prow); // 1 Dec user: what needs you and the payouts live on Overview; drives moved to Schemes & drives
  }

  /* ---- AI: ONE block on the page (30 Nov user: four was too much). Counts and amounts add up to the Earnings at risk card. ---- */
  function aiRecs(ses) {
    const R = riskSet(ses); const k = (v) => (v >= 1000 ? '₹' + (v / 1000).toFixed(1).replace(/\.0$/, '') + ' K' : P.inr(v));
    const out = [];
    out.push(R.mo.length ? { k: 'mrisk', h: `${R.mo.length} SEs may lose November earnings`, b: `Behind on the monthly gate, so ${k(R.amtM)} may be held.`, a: 'Review SEs' } : { k: 'mrisk', h: 'Monthly gates on track', b: 'Every SE is pacing at 70% or more of the monthly gate.', a: 'View SE earnings', go: href('earnings') });
    out.push(R.wk.length ? { k: 'wgate', h: `${R.wk.length} SEs have this week’s earnings on hold`, b: 'Earnings stay on hold because their weekly gate is not open yet.', a: 'Review and nudge' } : { k: 'wgate', h: 'Weekly gates are open', b: 'No SE is waiting on a weekly gate.', a: 'View SE earnings', go: href('earnings') });
    const bud = SC().filter((x) => x.cat === 'drive' && x.origin === 'CM-proposed' && x.status === 'Active' && inScope(x, ses)).map((sc) => { const t = team(sc, ses); const perDay = t.earned / Math.max(0.5, since(sc.startDay)); return { sc, runOut: perDay > 0 ? Math.floor(sc.startDay + sc.budget / perDay) : 99 }; }).filter((x) => x.runOut < x.sc.endDay).sort((a, b) => a.runOut - b.runOut);
    const rc = reactCity(ses);
    if (bud.length) out.push({ k: 'budget', h: `${esc(bud[0].sc.name)} may run out of budget`, b: `At this rate its ${P.inr(bud[0].sc.budget)} budget is spent by ${bud[0].runOut} Nov, because spending is faster than planned, before it ends on ${esc(bud[0].sc.to)}.`, a: 'Request budget change', attrs: `data-act="modal" data-n="changeRequest" data-prog="${bud[0].sc.id}"` });
    else if (rc) out.push({ k: 'react', h: `Reactivation is lagging in ${esc(CITY[rc.city] || rc.city)}`, b: `${rc.low.length} of ${rc.n} SEs are under 70% of pace. A drive could help.`, a: 'Propose a drive', attrs: `data-act="in2Propose" data-obj="react" data-gt="City" data-gv="${rc.city}"` });
    return out;
  }
  function reactCity(ses) {
    const ex = DAY() / D.monthDays; const by = {}; ses.forEach((s) => { (by[s.city] = by[s.city] || []).push(s); });
    const rp = (s) => s.p.mtd.react / Math.max(1, s.target.react) / ex;
    const busy = new Set(SC().filter((x) => x.cat === 'drive' && x.metric === 'react' && /Active|Pending|Scheduled/.test(x.status)).map((x) => x.elig.v));
    const c = Object.entries(by).filter(([k, a]) => a.length >= 5 && !busy.has(k)).map(([k, a]) => ({ city: k, n: a.length, pace: P.sum(a, (s) => s.p.mtd.react) / Math.max(1, P.sum(a, (s) => s.target.react)) / ex, low: a.filter((s) => rp(s) < 0.7) })).filter((x) => x.low.length >= 2 && x.pace < 0.95).sort((a, b) => a.pace - b.pace);
    return c[0] || null;
  }
  function aiStrip(ses) {
    const recs = aiRecs(ses);
    // 23 Dec user: Figma "AI card" (SwB1ooWuOqMmuA2KBj6XiK, 24:922): gradient card, white insight tiles, Button (Normal, 40) under the text
    const card = (r) => `<div class="fai-i"><div class="fai-tx"><b>${r.h}</b><p>${r.b}</p></div>${r.go ? `<a class="btn fg" href="${r.go}">${esc(r.a)}</a>` : r.attrs ? `<button type="button" class="btn fg" ${r.attrs}>${esc(r.a)}</button>` : `<button type="button" class="btn fg" data-act="drawer" data-n="in2Ai" data-k="${r.k}">${esc(r.a)}</button>`}</div>`;
    return `<section class="fai in2-ai"><div class="fai-h">${sm('sparkle', 20)}<b>Earnings at risk</b></div><div class="fai-g" style="--n:${recs.length}">${recs.map(card).join('')}</div></section>`;
  }
  P.drawers.in2Ai = (a) => {
    const ses = ses0(); let rows = [], title = '', sub = '', text = '', ev = '', foot = '';
    if (a.k === 'push') {
      rows = ses.filter((s) => pushOf(s).length).sort((x, y) => pushOf(x)[0].rank - pushOf(y)[0].rank);
      title = `${rows.length} SEs one push away`; sub = 'A few qualifying actions unlock more earnings · ' + esc(WL());
      text = 'You are very close to your next incentive. A few more qualifying orders today and it unlocks — let’s get it done!';
      ev = `<div class="in2-dk">${['gate', 'slab', 'prod'].map((k) => `<div><b>${rows.filter((s) => pushOf(s)[0].k === k).length}</b><span>${{ gate: 'unlock a weekly gate', slab: 'reach the next slab', prod: 'reach a product bonus' }[k]}</span></div>`).join('')}<div><b>${P.inr(P.sum(rows, (s) => pushOf(s)[0].gain))}</b><span>est. additional earnings</span></div></div>`;
    } else if (a.k === 'wgate') {
      rows = ses.filter((s) => earn(s).riskW > 0).sort((x, y) => earn(y).riskW - earn(x).riskW);
      title = `${rows.length} SEs with this week’s earnings on hold`; sub = 'Weekly gate · ' + esc(WL());
      text = 'Your weekly gate is not open yet, so this week’s earnings are on hold. A few more new or reactivated customers today will open it.';
      ev = `<div class="in2-dk"><div><b>${P.inr(P.sum(rows, (s) => earn(s).riskW))}</b><span>released once the gate opens</span></div><div><b>${P.num(W().daysLeft)}</b><span>days left this week</span></div></div>`;
    } else if (a.k === 'mrisk') {
      rows = ses.filter((s) => (P.mGate(s) || {}).risk).sort((x, y) => P.mGate(x).pace - P.mGate(y).pace);
      title = `${rows.length} SEs may miss the monthly gate`; sub = 'Monthly gate · ' + ML + ' · pace below 70% of what’s needed by today';
      text = 'Your November incentives depend on the monthly gate. You are behind the pace; focus on new and reactivated customers this week so you don’t lose what you have earned.';
      ev = `<div class="in2-dk"><div><b>${P.inr(P.sum(rows, (s) => earn(s).mon.total))}</b><span>November earnings at risk</span></div><div><b>${P.pct(P.sum(rows, (s) => P.mGate(s).pace) / Math.max(1, rows.length))}</b><span>average pace vs needed</span></div><div><b>${D.monthDays - Math.floor(DAY())}</b><span>working days left</span></div></div>`;
    } else {
      const rc = reactCity(ses) || { city: a.city, low: [], n: 0, pace: 0 }; const city = a.city || rc.city;
      const all = ses.filter((s) => s.city === city); const ex = DAY() / D.monthDays;
      rows = all.slice().sort((x, y) => x.p.mtd.react / Math.max(1, x.target.react) - y.p.mtd.react / Math.max(1, y.target.react));
      const pace = P.sum(all, (s) => s.p.mtd.react) / Math.max(1, P.sum(all, (s) => s.target.react)) / ex;
      const others = ses.filter((s) => s.city !== city); const op = P.sum(others, (s) => s.p.mtd.react) / Math.max(1, P.sum(others, (s) => s.target.react)) / ex;
      title = `Low reactivation in ${esc(CITY[city] || city)}`; sub = `Reactivations, ${esc(ML)} · ${all.length} SEs`;
      text = `Many of your inactive customers in ${CITY[city] || city} are ready to come back. Call your top 5 lapsed customers today and offer a reason to reorder.`;
      ev = `<div class="in2-dk"><div><b>${P.pct(pace)}</b><span>${esc(CITY[city] || city)} pace vs expected</span></div><div><b>${P.pct(op)}</b><span>rest of your team</span></div><div><b>${P.num(P.sum(all, (s) => s.p.mtd.react))}</b><span>reactivations MTD · target ${P.num(P.sum(all, (s) => s.target.react))}</span></div></div>
        <div class="in2-sug"><div class="in2-sug-h">${sm('sparkle', 14)}<b>Suggested drive</b></div><p>₹100 per qualifying reactivation for ${all.length} ${esc(CITY[city] || city)} SEs, 17–30 Nov, cap ₹1,500 per SE. Estimated cost ${P.inr(fCalc({ obj: 'react', gt: 'City', gv: city, start: 17, len: 'w2', ai: 'per' }).cost)} within your ₹${P.num(DRIVE_BUDGET)} monthly drive budget.</p><button type="button" class="btn sm" data-act="in2Propose" data-obj="react" data-gt="City" data-gv="${city}">${sm('plus', 13)}Propose this drive</button></div>`;
    }
    const lineOf = (s) => {
      if (a.k === 'push') { const x = pushOf(s)[0]; return `${kTag(x.k)}<span>${esc(x.t)} · ${esc(x.why)}</span>`; }
      if (a.k === 'wgate') { const x = earn(s).next[0]; return `<span>${x ? esc(x.t + ' · ' + x.why) : 'Gate not open yet'}</span>`; }
      if (a.k === 'mrisk') { const m = P.mGate(s); return `<span><b>${P.pct(m.pace)} of pace</b><small class="in2-l2">${esc(m.left)}</small></span>`; } // 1 Dec user: two items per cell
      const ex = DAY() / D.monthDays; return `<span>${s.p.mtd.react} of ${s.target.react} reactivations · ${P.pct(s.p.mtd.react / Math.max(1, s.target.react) / ex)} of expected</span>`;
    };
    const pre = a.k === 'react' ? rows.filter((s) => s.p.mtd.react / Math.max(1, s.target.react) / (DAY() / D.monthDays) < 0.7).map((s) => s.id) : rows.map((s) => s.id);
    return {
      title, sub, wide: true,
      body: `<i class="in2-mk"></i><div class="in2-aid-tag">${sm('sparkle', 13)}AI suggestion · based on this month’s data</div>${ev}
        <div><div class="sec-t">Affected SEs <span class="muted">· ${rows.length}</span></div><div class="in2-sel-list">${rows.map((s) => `<label class="in2-sl"><input type="checkbox" name="se" data-multi="1" value="${s.id}" ${pre.includes(s.id) ? 'checked' : ''}>${P.av(s.name, s.photo, 'sm')}<span class="n"><b>${esc(s.name)}</b><em>${esc(P.storeName(s.store))} · ${P.cohort(s.cohort)}</em></span><span class="l">${lineOf(s)}</span></label>`).join('') || P.empty('No SEs', '', 'check')}</div></div>
        <div class="fld"><label for="in2-msg">Nudge message <span class="muted">· AI draft, edit before sending</span></label><textarea class="inp" id="in2-msg" name="msg" rows="3">${esc(text)}</textarea></div>`,
      foot: `<span class="muted small">Sent on WhatsApp · every send is logged</span><span class="sp"></span><button class="btn primary" data-act="in2Send">${sm('send', 14)}Send to selected</button>`,
    };
  };
  P.A.in2Send = () => {
    const v = P.vals('.drawer'); const ids = v.se || []; const text = (v.msg || '').trim();
    if (!ids.length) { P.toast('Select at least one SE', { err: 1 }); return false; }
    if (!text) { P.toast('Write a message first', { err: 1 }); return false; }
    P.sendNudge({ ses: ids, text, source: 'Incentive AI', pri: 'Medium' }); P.S.drawer = null;
    P.toast(`Nudge sent to ${ids.length} SE${ids.length === 1 ? '' : 's'}`, { link: ['View', '#/nudges'] });
  };

  /* ---- Gate status & cohorts ---- */
  const mState = (s) => { const m = P.mGate(s); if (!m) return null; return m.risk ? 'locked' : m.pct >= 1 || m.pace >= 1 ? 'open' : 'atrisk'; };
  const GL = { w: { open: 'Gate open', atrisk: 'Gate at risk', locked: 'Gate locked' }, m: { open: 'On track', atrisk: 'Behind pace', locked: 'At risk' } };
  P.in2Earn = earn; P.in2MState = mState; // 8 Dec user ("Unify the CM and VP data"): the VP Incentives module reads these same per-SE figures
  const TC = { open: 'pos-t', atrisk: 'warn-t', locked: 'neg' };
  const GC = { open: '#5cb88e', atrisk: '#efa266', locked: '#e3827a' }; // 23 Nov: lighter, matches the bar fills
  const GG = GC; // 23 Nov user: solid colours in every chart (gradients only on progress bars)

  /* 2 Dec user (CM-76): SEs below the fair-workday gate, with the payout cut */
  function fairFail(ses) {
    // 8 Dec user: one fair-workday rule. The list is the SEs whose payout the rule actually cuts (s.payout.fwd, the same result the earnings use)
    ses = ses.filter((s) => P.seOK(s)); // this table is the only thing the SE filters change on Overview
    const L = ses.filter((s) => s.cohort !== 'None' && s.payout && s.payout.fwd && s.payout.fwd.fails).map((s) => { const f = s.payout.fwd; return { s, fair: f.good, days: f.n, pct: f.share, gate: P.cfg('fair_workday_days_pct'), cut: f.cut }; }).sort((a, b) => a.pct - b.pct).slice(0, 8);
    // 23 Dec user: with no rows the table (and its filters) stays, with a one-line empty message, so a filter can be changed back
    const filt = ['band', 'cohort', 'gate'].some((k) => (P.S.f[k] || []).length);
    const none = `<tr class="in2-fw0"><td colspan="4">${filt ? 'No SE below the gate matches these filters.' : 'No SE is below the gate. Everyone is at or above the fair-workday gate.'}</td></tr>`;
    const body = `<div class="tscroll"><table class="t"><thead><tr><th>SE</th><th class="num">Fair days</th><th class="num">Share of days</th><th class="num">Payout cut</th></tr></thead><tbody>${L.length ? L.map((x) => `<tr class="click" data-act="go" data-href="${P.L.se(x.s.id)}"><td>${P.who(x.s, '')}</td><td class="num">${x.fair} / ${x.days}</td><td class="num">${P.pct(x.pct)}</td><td class="num">${P.pct(x.cut)}</td></tr>`).join('') : none}</tbody></table></div>`;
    return `<section class="card in2-fw"><div class="in2-fwh"><h3>Below the fair-workday gate</h3></div>${body}</section>`;
  }
  function gateCard(ses) {
    // the gate shown follows the global date filter: MTD / last month → monthly gate, shorter periods → weekly gate
    const gm = per() === 'mo' ? 'm' : 'w'; const st = (s) => (gm === 'm' ? mState(s) : s.cohort === 'None' ? null : s.gate);
    const base = ses.filter((s) => st(s));
    const vk = (g) => (gm === 'm' ? { open: 'm-open', atrisk: 'm-behind', locked: 'm-risk' } : { open: 'wk-open', atrisk: 'wk-atrisk', locked: 'wk-locked' })[g];
    const tiles = ['open', 'atrisk', 'locked'].map((g) => { const n = base.filter((s) => st(s) === g).length; const tn = { open: ['pos', 'check'], atrisk: ['warn', 'alert'], locked: ['crit', 'alert'] }[g]; return `<a class="in2-gt t-${tn[0]}" href="${href('earnings', { v: vk(g) })}" title="${esc(`${n} of ${base.length} eligible SEs · click to see them`)}"><span class="l">${GL[gm][g]}</span><span class="ch">${P.ic(tn[1])}</span><span class="v"><b class="num">${n}</b><em>/ ${base.length}</em></span><span class="m ${{ open: 'pos', atrisk: 'warn', locked: 'neg' }[g]}">${base.length ? P.pct(n / base.length) + ' of eligible SEs' : 'No eligible SEs'}</span></a>`; }).join(''); // 1 Dec user: stat tile from the system (label, tinted chip, value / total, one meta line)
    const cohs = Object.keys(D.cohorts).filter((k) => k !== 'None' && base.some((s) => s.cohort === k));
    const cols = cohs.map((k) => { const a = base.filter((s) => s.cohort === k); const c = (g) => a.filter((s) => st(s) === g).length; return { k, a, c, bad: a.length ? (c('atrisk') + c('locked')) / a.length : 0, nb: c('atrisk') + c('locked') }; });
    const mx = Math.max(1, ...cols.map((x) => x.a.length)); const step = mx <= 10 ? 2 : mx <= 25 ? 5 : 10; const top = Math.ceil(mx / step) * step;
    const ticks = []; for (let v = top; v >= 0; v -= step) ticks.push(v);
    /* 4 Dec user: one bar-chart style everywhere (capsule bars, blues only); the status shades are three blues, the key sits below */
    const GB = { open: P.PAL.ramp[0], atrisk: P.PAL.ramp[2], locked: P.PAL.ramp[4] }; /* 4 Dec user: one bar component (C1), blues only */
    const bars = P.cohortBars({ h: 220, fmt: (v) => P.num(Math.round(v)), label: 'SEs by gate status, per cohort', labels: ['open', 'atrisk', 'locked'].map((g) => GL[gm][g]), items: cols.map(({ k, a, c }) => ({ k, tl: k + ' cohort · ' + a.length + ' SEs', parts: [c('open'), c('atrisk'), c('locked')], act: `data-act="go" data-href="${href('earnings', { v: gm === 'm' ? 'm-notopen' : 'wk-notopen', co: k })}"` })) }); /* 4 Dec user: cohort colours only, its own component */
    // AI read of the chart: which cohort is most exposed, and the rest in one line
    const rk = cols.slice().sort((a, b) => b.bad - a.bad); const w0 = rk[0]; const best = rk[rk.length - 1];
    const ai = w0 ? `<div class="in2-gai">${sm('sparkle', 14)}<span><b>${esc(w0.k)}</b> is the most exposed — ${P.pct(w0.bad)} of its SEs aren’t ${gm === 'm' ? 'on track' : 'open'} (${w0.nb} of ${w0.a.length})${rk.length > 2 ? `, then ${rk.slice(1, -1).map((x) => `${esc(x.k)} ${P.pct(x.bad)}`).join(' and ')}` : ''}.${rk.length > 1 ? ` ${esc(best.k)} is healthiest at ${P.pct(best.bad)}.` : ''}</span><a class="btn xs" href="${href('earnings', { v: gm === 'm' ? 'm-notopen' : 'wk-notopen', co: w0.k })}">Review ${esc(w0.k)} SEs${sm('right', 12)}</a></div>` : '';
    // 1 Dec user: back to the earlier gate card (counts per gate + stacked columns per cohort), which read better than the split bars
    // 23 Dec user: Figma Small KPI (22:724: Good, Warning, Bad bottom lines), Column chart Many parts (69:371) and Legend with numbers (68:136).
    // 23 Dec user: keep the cohort colours: each column is its cohort's colour, on track full, behind pace lighter, at risk lightest (on track at the bottom).
    // The Legend shows the three shades in grey, since the colour changes per column.
    const coc = (k) => (D.cohorts[k] || {}).color || '#9ca3af';
    const GS = [['open', 100, '#4b5563'], ['atrisk', 55, '#9ca3af'], ['locked', 25, '#d1d5db']].map(([g, pc, lg]) => ({ l: GL[gm][g], lg, c: cols.map((x) => (pc === 100 ? coc(x.k) : `color-mix(in srgb, ${coc(x.k)} ${pc}%, #fff)`)), v: cols.map((x) => x.c(g)), tot: base.filter((s) => st(s) === g).length }));
    const chart = P.colChart9 ? P.colChart9({ labels: cols.map((x) => x.k), series: GS, now: false, acts: cols.map((x) => `data-act="go" data-href="${href('earnings', { v: gm === 'm' ? 'm-notopen' : 'wk-notopen', co: x.k })}" title="${esc(x.k + ' cohort · ' + x.a.length + ' SEs')}"`) }) : bars; // 23 Dec user: no legend on this chart; the cards above carry the totals and hovering a column shows its split
    return `<section class="cc5 s7 in2-gate">${head('Gate status by cohort', '')}<div class="in2-gts">${tiles}</div>
      <div class="in2-gch">${chart}</div>
      </section>`;
  }

  /* ---- Earnings composition + what it means for the CM ---- */
  function compCard(E, p) {
    const v = { core: P.sum(E, (x) => (p === 'mo' ? x.e.mon.core : x.e.week.core)), drive: P.sum(E, (x) => (p === 'mo' ? x.e.mon.drive : x.e.week.drive)), prod: P.sum(E, (x) => (p === 'mo' ? x.e.mon.prod : x.e.week.prod)) };
    const t = v.core + v.drive + v.prod || 1;
    const ses = E.map((x) => x.s);
    const near = ses.filter((s) => { const u = units(s).mtd; return u < ENGINE_MS && ENGINE_MS - u <= 5; });
    const prodSE = ses.filter((s) => units(s).mtd > 0); const top5 = ses.map((s) => earn(s).mon.prod).sort((a, b) => b - a).slice(0, 5).reduce((a, b) => a + b, 0);
    const committed = P.sum(SC().filter((x) => x.cat === 'drive' && x.origin === 'CM-proposed' && /Active|Pending|Scheduled/.test(x.status)), 'budget');
    const free = Math.max(0, DRIVE_BUDGET - committed); const rc = reactCity(ses);
    const cards = [];
    // 23 Nov (comment): product-bonus card removed from Earnings composition
    cards.push(v.drive / t < 0.1 ? { h: `Drives are only ${P.pct(v.drive / t)} of earnings`, b: `${P.inr(free)} of your ₹${P.num(DRIVE_BUDGET / 1000)}k drive budget is unused${rc ? ` · ${esc(CITY[rc.city] || rc.city)} reactivation is lagging` : ''}.`, a: 'Propose a drive', attrs: `data-act="in2Propose"${rc ? ` data-obj="react" data-gt="City" data-gv="${rc.city}"` : ''}` }
      : { h: `Drives add ${P.pct(v.drive / t)} of earnings`, b: `${P.inr(free)} of drive budget left this month — review which drive to extend.`, a: 'Review drives', attrs: `data-act="go" data-href="${href('schemes', { cat: 'drive' })}"` });
    // 1 Dec user: a donut, not a bar with empty space · the total in the middle, names beside it (numbers on hover, legend rule)
    const keys = ['core', 'drive', 'prod'].filter((c) => v[c] > 0);
    // 23 Dec user: Figma Ring (69:128, 184 wide, 20 thick, 2px gaps, total in the middle) and Legend with numbers (68:136) under it, in the Figma part blues.
    // Every number stays: each type's amount and its share; a part and its legend row open that scheme type.
    const RC = { core: '#163a7f', drive: '#5b8be0', prod: '#9fb8ee' }; // Ring, 3 parts: chart/part-1, part-3, part-4 (23 Dec user: lighter blue for drives)
    const tip = (c) => `${CAT[c]}s: ${P.inr(v[c])} (${P.pct(v[c] / t)})`;
    const ring = (() => { const R = 104, W = 24, C = 116, n = keys.length; /* 23 Dec user: a bit bigger (232) so the card has less empty space */ let a0 = -Math.PI / 2; const gap = n > 1 ? 2 / R : 0; const pt = (a) => `${(C + R * Math.cos(a)).toFixed(2)} ${(C + R * Math.sin(a)).toFixed(2)}`;
      const arcs = keys.map((c) => { const da = (v[c] / t) * Math.PI * 2; const s0 = a0 + gap / 2, s1 = a0 + da - gap / 2; a0 += da;
        const shape = n === 1 ? `<circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="${RC[c]}" stroke-width="${W}"></circle>` : s1 <= s0 ? '' : `<path d="M ${pt(s0)} A ${R} ${R} 0 ${s1 - s0 > Math.PI ? 1 : 0} 1 ${pt(s1)}" fill="none" stroke="${RC[c]}" stroke-width="${W}"></path>`;
        return shape ? `<a href="${href('schemes', { cat: c })}"><title>${esc(tip(c))}</title>${shape}</a>` : ''; }).join('');
      return `<div class="in2-ring"><svg viewBox="0 0 232 232" width="232" height="232" role="img" aria-label="Earnings by scheme type">${arcs}</svg><div class="c"><b data-ts="1">${P.inr(v.core + v.drive + v.prod)}</b><span data-ts="1">${p === 'mo' ? 'earned in November' : 'earned this week'}</span></div></div>`; })();
    return `<section class="cc5 s5 in2-comp in2-comp2 in2-comp3 ds-fig">${head('Earnings composition', '')}
      <div class="in2-rl">${ring}<div class="in2-lg">${keys.map((c) => `<a href="${href('schemes', { cat: c })}" title="${esc(tip(c))}"><i style="background:${RC[c]}"></i><span>${CAT[c]}s</span><b data-ts="1">${P.inr(v[c])}</b><em>${P.pct(v[c] / t)}</em></a>`).join('')}</div></div>
    </section>`;
  }

  /* ---- Your performance drives ---- */
  const DT = { ongoing: ['Ongoing', /Active|Scheduled/], pending: ['Pending approval', /Pending/], draft: ['Drafts', /Draft/], done: ['Completed', /Completed/] }; // 1 Dec user: one status at a time, ongoing first
  const calDay = () => { const st = D.week.start; const t = new Date(st); t.setDate(st.getDate() + D.week.day - 1); return t.getDate(); }; // today’s date in the month (10 Nov), not working days
  const daysLeft = (sc) => Math.max(0, (sc.endDay || 30) - calDay() + 1);
  // 23 Nov: Budget / Achieved / MTD payout. Achieved = provisional value earned before gates; MTD payout = only what clears
  // the drive's eligibility gate (the November monthly gate, met or on pace). Completed drives were settled at close.
  function drvPay(sc, t) {
    if (sc.done) return { b: sc.budget || 0, ach: sc.done.spend, pay: sc.done.spend, tip: '' };
    if (!live(sc)) return { b: sc.budget || 0, ach: null, pay: null, tip: '' };
    const g = { atrisk: [0, 0], locked: [0, 0], none: [0, 0] }; let ach = 0, pay = 0;
    t.el.forEach((s) => { const e = calc(sc, s).e; if (!e) return; ach += e; const m = mState(s); if (m !== 'locked') pay += e; else { g.locked[0]++; g.locked[1] += e; } });
    const L = { atrisk: 'behind monthly-gate pace', locked: 'below 70% of monthly-gate pace', none: 'with no monthly-gate target' };
    const rows = Object.keys(g).filter((k) => g[k][0]).map((k) => `${g[k][0]} SE${g[k][0] > 1 ? 's' : ''} ${L[k]} (${P.inr(r10(g[k][1]))})`);
    const tip = ach > 0 && pay < ach ? `${P.inr(r10(ach - pay))} held by the November monthly gate: ${rows.join(', ')}. Drive pay is released once an SE is back above 70% of the monthly gate pace.` : '';
    return { b: sc.budget || 0, ach: r10(ach), pay: r10(pay), tip };
  }
  const payV = (x) => (x.tip ? `<span class="in2-tip" tabindex="0" data-tip="${esc(x.tip)}"><b class="num">${P.inr(x.pay)}</b>${sm('info', 12)}</span>` : P.inr(x.pay));
  function driveCard(sc) {
    const t = team(sc, ses0()); const cs = t.el.map((s) => ({ s, c: calc(sc, s) }));
    const open = `<button type="button" class="in2-dc" data-act="drawer" data-n="in2Scheme" data-id="${sc.id}">`;
    const dn = sc.done || { have: t.have }; const pill = sc.status === 'Active' ? ((t.exp == null || t.pct >= t.exp * 0.95) ? P.badge('On pace', 'pos', 1) : P.badge('Behind pace', 'warn', 1)) : sc.status === 'Completed' ? (dn.have >= sc.target ? P.badge('Target met', 'pos', 1) : P.badge('Missed target', 'crit', 1)) : (sc.status === 'Pending approval' ? P.badge('Awaiting approval', 'warn', 1) : P.badge(sc.status, ST_T[sc.status] || 'mute', 1)); // 1 Dec user (2nd review): one pill per card, no repeated status
    const top = `<div class="h"><b>${esc(sc.name)}</b>${pill}</div><div class="dd">${esc(sc.from)} - ${esc(sc.to)}</div><div class="m">${esc(sc.elig.l)} · ${t.el.length} SEs</div>`;
    const st = (v, l, cls) => `<div class="${cls || ''}"><b class="num">${v}</b><span>${l}</span></div>`;
    const pv = drvPay(sc, t); const dash = '<span class="muted">—</span>';
    // 23 Nov user ("too cluttered"): Budget and MTD payout only; Achieved stays in the table view
    const pk = `<div class="ks k2">${st(P.inr(pv.b), sc.status === 'Pending approval' ? 'Budget requested' : 'Budget')}<div class="${pv.tip ? 'hold' : ''}">${pv.ach == null ? `<b class="num">${dash}</b>` : `<b class="num">${P.inr(sc.status === 'Completed' ? pv.pay : pv.ach)}</b>`}<span>${sc.status === 'Completed' ? 'Paid out' : pv.tip ? `Earned · <em class="neg" title="${esc(pv.tip)}">${P.inr(r10(pv.ach - pv.pay))} held</em>` : 'Earned'}</span></div></div>`;
    if (sc.status === 'Active') {
      const ahead = t.exp == null || t.pct >= t.exp * 0.95; const proj = t.exp ? Math.round(t.have / Math.max(0.05, Math.min(1, t.exp))) : t.have;
      return `${open}${top}<div class="pv"><span><b class="num">${P.num(t.have)}</b> / ${P.num(sc.target)} ${esc(sc.unit)}</span></div>
        ${P.prog(Math.min(1, t.pct), { marker: t.exp != null ? Math.min(1, t.exp) : null })}<div class="dcap"><b>${daysLeft(sc)} days left</b> · Projected <b>${P.num(proj)}</b></div>
        ${pk}
        </button>`;
    }
    if (sc.status === 'Completed') {
      const d = sc.done || { have: t.have, base: t.base, spend: t.earned, part: t.part };
      return `${open}${top}<div class="pv"><span><b class="num">${P.num(d.have)}</b> / ${P.num(sc.target)} ${esc(sc.unit)}</span></div>
        ${P.prog(Math.min(1, d.have / Math.max(1, sc.target)))}<div class="dcap">Closed ${esc(sc.to)}</div>
        ${pk}
        </button>`;
    }
    const rq = sc.req && D.changeRequests.find((x) => x.id === sc.req);
    return `${open}${top}<div class="pv"><span><b class="num">${P.num(sc.target)}</b> ${esc(sc.unit)} target</span></div>
      <div class="dcap">Starts ${esc(sc.from)} once approved</div>
      ${pk}
      </button>`;
  }
  // one-line AI read of the CM's drives: the single most important thing, with one action
  function driveAi(list) {
    const act = list.filter((x) => x.status === 'Active').map((sc) => { const t = team(sc, ses0()); const perDay = t.earned / Math.max(0.5, since(sc.startDay)); const runOut = perDay > 0 ? Math.floor(sc.startDay + sc.budget / perDay) : 99; return { sc, t, runOut, early: runOut < sc.endDay, behind: t.exp != null && t.pct < t.exp * 0.95 }; });
    const behind = act.filter((x) => x.behind); const early = act.filter((x) => x.early && !x.behind);
    const pend = list.filter((x) => x.status === 'Pending approval'); const nm = (xs) => xs.map((x) => esc(x.sc.name.replace(/ (Drive|Sprint)$/, ''))).join(' and ');
    let t = '', a = '', attrs = '';
    if (behind.length) { const idle = behind[0].t.el.filter((s) => calc(behind[0].sc, s).e === 0); t = `<b>${nm(behind)}</b> ${behind.length > 1 ? 'are' : 'is'} behind pace${idle.length ? ` — ${idle.length} SEs haven’t earned yet` : ''}; a targeted nudge is the fastest lever.`; a = 'Nudge SEs'; attrs = `data-act="in2Nudge" data-sc="${behind[0].sc.id}" data-ids="${(idle.length ? idle : behind[0].t.el).map((s) => s.id).join(',')}"`; }
    else if (early.length) { t = `${act.length - early.length ? `${act.length - early.length} drive${act.length - early.length > 1 ? 's' : ''} on pace; ` : ''}<b>${nm(early)}</b> will run out of budget early — raise the budget or cap.`; a = 'Request budget change'; attrs = `data-act="modal" data-n="changeRequest" data-prog="${early[0].sc.id}"`; }
    else if (pend.length) { const rq = pend[0].req && D.changeRequests.find((x) => x.id === pend[0].req); t = `All active drives are on pace; <b>${esc(pend[0].name)}</b> still needs ${rq ? esc(approver(rq)) : 'approval'} before ${esc(pend[0].from)}.`; a = 'Track request'; attrs = rq ? `data-act="drawer" data-n="in2Req" data-id="${rq.id}"` : ''; }
    else if (act.length) { t = `All ${act.length} active drives are on pace and within budget — no action needed.`; }
    else return '';
    return `<div class="in2-d1">${sm('sparkle', 14)}<span>${t}</span>${a ? `<button type="button" class="btn xs" ${attrs}>${esc(a)}${sm('right', 12)}</button>` : ''}</div>`;
  }
  function drivesCard(ses) {
    const mine = SC().filter((x) => x.cat === 'drive' && x.origin === 'CM-proposed' && inScope(x, ses));
    const dt = DT[Q.dt] ? Q.dt : 'all'; /* 1 Dec user: 'All drives' showed nothing (nav() drops 'all', so the default must be all) */ const vw = (Q.dvw ? (Q.dvw === 'table' ? 'table' : 'cards') : (P.prefView && P.prefView() === 'table' ? 'table' : 'cards'));
    const list = mine.filter((x) => dt === 'all' || DT[dt][1].test(x.status)).sort((a, b) => ST_O[a.status] - ST_O[b.status]);
    const btn = ''; void btn;
    const ddl = sel('dt', dt, Object.entries(DT).map(([k, [l, re]]) => [k, `${l} · ${mine.filter((x) => re.test(x.status)).length}`]).concat([['all', `All drives · ${mine.length}`]]), 'Drive status');
    const tgl = `<div class="in2-seg in2-ico">${[['cards', 'grid', 'Cards'], ['table', 'list', 'Table']].map(([k, ic, l]) => `<a class="${vw === k ? 'on' : ''}" href="${href('schemes', Object.assign({}, Q, { tab: 'schemes', dvw: k }))}" title="${l}" aria-label="${l}">${sm(ic, 14)}</a>`).join('')}</div>`;
    const shown = list; /* 3 Dec user: every drive is visible here, no View all link */
    const body = !list.length ? `<div class="in2-emp2">${P.empty('No drives match this filter', 'Drives you propose show here once saved.', 'target')}<button type="button" class="btn primary" data-act="in2Propose">${sm('plus', 14)}Propose a drive</button></div>`
      : vw === 'table' ? P.table({ id: 'in2-drv', title: '', bar: false, rows: list.map((x) => { const t = team(x, ses0()); return Object.assign(Object.create(x), { _t: t, _p: drvPay(x, t), _o: ST_O[x.status] }); }), noun: 'drives', pageSize: 10, noCols: 1, export: false, rowAct: { act: 'drawer', args: (x) => ({ n: 'in2Scheme', id: x.id }) },
        cols: [
          { k: 'name', l: 'Drive', r: (x) => `<div class="in2-nm"><b>${esc(x.name)}</b><em>${esc(x.reward)}</em></div>` },
          { k: '_o', l: 'Status', v: (x) => x._o, r: (x) => stB(x.status) },
          { k: 'area', l: 'Area', v: (x) => x.elig.l, r: (x) => esc(x.elig.l) },
          { k: 'el', l: 'Eligible SEs', num: 1, v: (x) => x._t.el.length, r: (x) => P.num(x._t.el.length) },
          { k: 'from', l: 'Duration', r: (x) => `${esc(x.from)}–${esc(x.to)}` },
          { k: 'pct', l: 'Performance', v: (x) => (x.done ? x.done.have / x.target : x._t.pct), r: (x) => (/Active|Completed/.test(x.status) ? `<div class="in2-pc">${P.prog(Math.min(1, x.done ? x.done.have / x.target : x._t.pct), { marker: x.status === 'Active' && x._t.exp != null ? Math.min(1, x._t.exp) : null })}<em>${P.num(x.done ? x.done.have : x._t.have)} of ${P.num(x.target)} ${esc(x.unit)}</em></div>` : '<span class="muted small">Awaiting approval</span>') },
          { k: 'budget', l: 'Budget', num: 1, v: (x) => x._p.b, r: (x) => P.inr(x._p.b) },
          { k: 'pay', l: 'Earned so far', num: 1, tip: 'Incentives SEs have earned from this drive so far', v: (x) => x._p.ach || 0, r: (x) => (x._p.ach == null ? '<span class="muted">Not started</span>' : P.inr(x._p.ach)) }, // 1 Dec user: one clear money column; rows open the drive (no View button)
        ] })
      : `<div class="in2-dcs">${shown.map(driveCard).join('')}</div>`;
    return `<section class="cc5 in2-drv">${head('Your performance drives', '', `<span class="in2-rt">${ddl}${tgl}</span>`)}${body}</section>`;
  }

  /* ================= 2 · INCENTIVE SCHEMES ================= */
  const METRIC = { 'INC-OPD': 'Qualifying orders', 'INC-PBM': 'Partnr GMV', 'INC-TSM': 'Retail GMV', 'INC-NCB': 'New customers' };
  const metricOf = (x) => METRIC[x.id] || (x.cat === 'prod' ? 'Units sold' : { acq: 'Customer acquisition', react: 'Reactivations', gmv: 'GMV', share: 'Partnr share weeks', prod: 'Units sold' }[x.metric] || 'Progress');
  function schemes(ses) {
    const cat = Q.cat || 'all', org = Q.org || 'all', dur = Q.dur || 'all', st = Q.st || 'all'; const vw = 'table'; /* 3 Dec user: All schemes is a table only */
    const DRV = drivesCard(ses); // 1 Dec user: performance drives live with the schemes
    const rows = SC().filter((x) => inScope(x, ses) && (cat === 'all' || x.cat === cat) && (org === 'all' || (org === 'cm') === (x.origin === 'CM-proposed')) && (dur === 'all' || x.dur === dur) && (st === 'all' || x.status === st))
      .map((x) => Object.assign(Object.create(x), { _t: team(x, ses), _o: ST_O[x.status] }));
    const tools = sel('cat', cat, [['all', 'All categories'], ['core', 'Core incentives'], ['drive', 'Performance drives'], ['prod', 'Product campaigns']], 'Category')
      + sel('st', st, [['all', 'All statuses'], ['Active', 'Active'], ['Scheduled', 'Scheduled'], ['Pending approval', 'Pending approval'], ['Completed', 'Completed']], 'Status');
    const progCell = (x) => { const t = x._t; if (x.id === 'INC-OPD') return '<span class="muted">-</span>'; if (x.status === 'Scheduled') return `<span class="muted small">Starts ${esc(x.from)}</span>`; if (/Pending|Draft/.test(x.status)) return `<span class="muted small">${x.status === 'Draft' ? 'Not submitted' : 'Awaiting approval'}</span>`;
      return `<div class="in2-pc">${P.prog(Math.min(1, t.pct), { marker: x.status === 'Active' && t.exp != null ? Math.min(1, t.exp) : null })}<em>${fmtHave(x, t)}</em></div>`; };
    const toggle = `<div class="in2-seg in2-ico">${[['cards', 'grid', 'Card view'], ['table', 'list', 'Table view']].map(([k, ic, l]) => `<a title="${l}" aria-label="${l}" class="${vw === k ? 'on' : ''}" href="${href('schemes', Object.assign({}, Q, { tab: 'schemes', vw: k }))}">${sm(ic, 14)}</a>`).join('')}</div>`;
    // 23 Nov: primary action on its own row above the filters; table view carries the view toggle in its toolbar, just before Export (no row count)
    const head2 = `<div class="in2-bar in2-sbh"><span class="sp"></span><button type="button" class="btn primary" data-act="in2Propose">${sm('plus', 14)}Propose a drive</button></div>`;
    // 1 Dec user: all filters at the right end, on one row with the view toggle and Propose a drive
    const bar = vw === 'cards' ? `<div class="in2-bar in2-sbf"><span class="sp"></span><div class="in2-fl">${tools}</div>${toggle}</div>` : ''; void head2;
    if (vw === 'table') {
      return DRV + `<section class="cc5 tcard in2-schc"><div class="tm5-ch"><div><h3>All schemes</h3></div></div>` /* 1 Dec user (2nd review): title and table tools on one row, like All SEs */ + bar + String(P.table({ id: 'in2-sch', title: '', rows, noun: 'schemes', pageSize: 10, noCols: 1, tools, search: (x) => x.name + ' ' + x.id + ' ' + x.elig.l, ph: 'Search scheme', sort: { k: '_o', d: 1 }, rowAct: { act: 'drawer', args: (x) => ({ n: 'in2Scheme', id: x.id }) }, empty: P.empty('No schemes match', 'Try another filter.'),
        cols: [
          { k: 'name', l: 'Scheme', r: (x) => `<b class="in2-snm">${esc(x.name)}</b>` }, // 1 Dec user: one item per cell; the reward has its own column, no internal code
          { k: 'reward', l: 'Reward', r: (x) => `<span class="in2-srw">${esc(x.reward)}</span>` },
          { k: 'cat', l: 'Category', r: (x) => catB(x.cat, 1) },
          { k: 'el', l: 'Eligible SEs', v: (x) => x._t.el.length, r: (x) => `<b>${x._t.el.length}</b>` },
          { k: 'dur', l: 'Runs', r: (x) => `<div class="in2-nm"><b>${esc(x.dur)}</b><em>${esc(x.from)} to ${esc(x.to)}</em></div>` },
          { k: 'pct', l: 'Progress', v: (x) => x._t.pct, r: progCell },
          { k: '_o', l: 'Status', r: (x) => stB(x.status) },
        ] })).replace(/<span class="muted small">[\d,]+ schemes<\/span>/, toggle) + '</section>';
    }
    const card = (x) => { const t = x._t; const pending = /Pending|Draft/.test(x.status);
      const pg = x.id === 'INC-OPD' ? '' /* 1 Dec user: "326 of 1,286 qualifying orders" means nothing to a CM */ : x.status === 'Scheduled' ? `<div class="in2-scp muted">Starts ${esc(x.from)} · ${esc(metricOf(x).toLowerCase())} tracked from day one</div>` : pending ? `<div class="in2-scp muted">${x.status === 'Draft' ? 'Draft — not submitted yet' : 'Awaiting approval — goes live once approved'}</div>`
        : `<div class="in2-scp"><div class="r"><span>${esc(metricOf(x))}</span><b>${P.pct(Math.min(9.99, t.pct))}</b></div>${P.prog(Math.min(1, t.pct), { marker: x.status === 'Active' && t.exp != null ? Math.min(1, t.exp) : null })}<em>${fmtHave(x, t)}</em></div>`;
      return `<button type="button" class="in2-sc" data-act="drawer" data-n="in2Scheme" data-id="${x.id}"><div class="h"><b>${esc(x.name)}</b>${stB(x.status)}</div>
        <div class="tg">${catB(x.cat)}<span>${esc(x.origin)}</span><span>${esc(x.dur)}</span></div>
        <div class="rw">${esc(x.reward)}</div>
        <div class="el">${sm('users', 13)}<span>${t.el.length} SEs · ${esc(x.elig.l)}</span><span class="d">${esc(x.from)}–${esc(x.to)}</span></div>
        ${pg}<span class="f">${pending ? 'Track proposal' : 'View details'}${sm('right', 12)}</span></button>`; };
    const sorted = rows.slice().sort((a, b) => a._o - b._o);
    return DRV + bar + (sorted.length ? `<div class="in2-scs">${sorted.map(card).join('')}</div>` : P.empty('No schemes match', 'Try another filter.'));
  }
  P.drawers.in2Scheme = (a) => {
    const sc = scById(a.id) || SC()[0]; const ses = ses0(); const t = team(sc, ses);
    const stat = (v, l, tone, sub) => `<div class="${tone || ''}"><span>${String(l).charAt(0).toUpperCase() + String(l).slice(1)}</span><b class="num">${v}</b>${sub ? `<small>${sub}</small>` : ''}</div>`; // 23 Nov: same tile as the Nudges panel
    let perf = '';
    if (sc.cat === 'drive') {
      const tgt = sc.target; const spend = sc.done ? sc.done.spend : t.earned;
      perf = `<div class="in2-dk">${stat(`${P.num(t.have)}<small>/ ${P.num(tgt)}</small>`, 'Achieved vs target', t.pct >= 1 ? 'pos' : '')}${stat(`${P.num(t.part || 0)}<small>/ ${t.el.length}</small>`, 'SEs participating')}${stat(P.num(t.have), 'Qualifying ' + esc(sc.unit))}${stat(P.inr(spend), 'Incentive spend')}${stat(P.inr(Math.max(0, sc.budget - spend)), 'Budget left', '', 'of ' + P.inr(sc.budget))}${t.base != null ? stat(`${t.have >= t.base ? '+' : ''}${P.pct((t.have - t.base) / Math.max(1, t.base))}`, sc.status === 'Completed' ? 'vs prior 2 weeks' : 'vs October, same days', t.have >= t.base ? 'pos' : 'neg') : ''}</div>
        ${t.base != null ? `<div class="in2-dnote">${P.ic('info').replace('<svg ', '<svg style="width:13px;height:13px" ')}<span>Compared with ${P.num(t.base)} ${esc(sc.unit)} in the ${sc.status === 'Completed' ? 'two weeks before the drive' : 'same days of October'}. Seasonality and other activity also move this number, so not all of the change is caused by the drive.</span></div>` : ''}`;
      if (!/Active|Completed/.test(sc.status)) perf = `<div class="in2-dk">${stat(P.inr(sc.budget), 'Requested budget')}${stat(t.el.length, 'Eligible SEs')}${stat(P.num(sc.target), 'Target ' + esc(sc.unit))}</div>`;
    } else if (sc.cat === 'prod') {
      const gmv = sc.done ? null : t.gmv; const tgt = t.need;
      perf = /Active|Completed/.test(sc.status) ? `<div class="in2-dk">${stat(esc(sc.skus.length + ' SKU' + (sc.skus.length === 1 ? '' : 's')), esc(sc.skus.join(', ')))}${stat(P.num(t.have), esc(sc.unit) + ' sold')}${stat((t.part || 0) + ' / ' + t.el.length, 'SEs participating')}${gmv != null ? stat(P.inr(gmv), 'qualifying sales') : ''}${stat(P.inr(t.earned), 'incentives earned')}${stat(P.pct(t.pct), 'of target ' + P.num(tgt) + ' ' + esc(sc.unit), t.exp != null && t.pct < t.exp * 0.85 ? 'neg' : 'pos')}</div>` : `<div class="in2-dk">${stat(esc(sc.skus.join(', ')), 'qualifying SKU')}${stat(t.el.length, 'eligible SEs')}${sc.budget ? stat(P.inr(sc.budget), 'requested budget') : ''}</div>`;
    } else {
      perf = `<div class="in2-dk">${stat(fmtHave(sc, t), 'team progress · ' + (sc.dur === 'Weekly' ? esc(WL()) : esc(ML)))}${stat((t.part || 0) + ' / ' + t.el.length, 'SEs earning')}${stat(P.inr(t.earned), sc.dur === 'Weekly' ? 'earned this week · provisional' : 'earned this month')}</div>`;
    }
    const prog = sc.prog && D.programs.find((p) => p.id === sc.prog);
    const parts = t.el.map((s) => ({ s, c: sc.done || !live(sc) && sc.cat !== 'core' ? null : calc(sc, s) })).sort((x, y) => (y.c ? y.c.e : 0) - (x.c ? x.c.e : 0) || (y.c ? y.c.pct : 0) - (x.c ? x.c.pct : 0));
    const sesList = parts.slice(0, 8).map(({ s, c }) => `<a class="in2-pr" href="#" data-act="drawer" data-n="in2SE" data-id="${s.id}">${P.av(s.name, s.photo, 'sm')}<span class="n"><b>${esc(s.name)}</b><em>${esc(P.storeName(s.store))}</em></span>${c ? `<span class="b">${P.prog(Math.min(1, c.pct), { tone: c.pct >= 1 ? 'green' : '' })}</span><span class="v num">${P.inr(c.e)}</span>` : '<span class="muted small">—</span>'}</a>`).join('');
    const rules = P.kvList([['Objective', esc(sc.obj)], ['Category', catB(sc.cat) + ' · ' + esc(sc.origin)], ['Eligibility', esc(sc.elig.l) + ` · ${t.el.length} SEs in your scope`], ['Duration', `${esc(sc.dur)} · ${esc(sc.from)} – ${esc(sc.to)}`], ['Reward', esc(sc.reward) + (prog ? ' ' + P.progThr(prog) : '')], ['Qualifying rules', `<ul class="in2-ul">${sc.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>`], ['Gate', sc.cat === 'core' ? (sc.dur === 'Weekly' ? 'Weekly cohort gate must be open · monthly gate keeps the month' : 'Monthly gate must be met') : 'Paid only if the SE meets the November monthly gate'], sc.budget ? ['Budget', P.inr(sc.budget)] : null]);
    const req = sc.req && D.changeRequests.find((c) => c.id === sc.req);
    const foot = sc.cat === 'core' ? `<button class="btn" data-act="in2Nudge" data-ids="${parts.filter((x) => x.c && x.c.pct < 1).map((x) => x.s.id).join(',')}" data-sc="${sc.id}">${sm('send', 14)}Nudge SEs below target</button><span class="sp"></span><button class="btn" data-act="modal" data-n="changeRequest" data-prog="${sc.id}">Request change</button>`
      : sc.status === 'Active' ? `<button class="btn" data-act="in2Nudge" data-ids="${t.el.map((s) => s.id).join(',')}" data-sc="${sc.id}">${sm('send', 14)}Nudge participants</button><span class="sp"></span>${sc.origin === 'CM-proposed' ? `<button class="btn" data-act="modal" data-n="changeRequest" data-prog="${sc.id}">Request change</button>` : ''}`
      : req ? `<span class="sp"></span><button class="btn primary" data-act="drawer" data-n="in2Req" data-id="${req.id}">${req.status === 'Draft' ? 'Edit & submit' : 'Track request'}</button>` : '<span class="sp"></span><button class="btn" data-act="close" data-w="drawer">Close</button>';
    return {
      title: esc(sc.name), sub: `${esc(sc.id)} · ${CAT[sc.cat]} · ${esc(sc.ver)}`, wide: true,
      body: `<div class="in2-dw"><i class="in2-mk"></i><div class="in2-dch">${stB(sc.status)}<span class="in2-dpl">${catB(sc.cat)}</span><span class="in2-dpl">${esc(sc.origin)}</span><span class="in2-dpl">${esc(sc.dur === 'Custom' ? 'Custom duration' : sc.dur)}</span></div>
        <section><div class="sec-t">Performance</div>${perf}</section>
        ${sc.cat === 'core' ? `<section><div class="sec-t">Cohort gates</div>${P.gateRuleRows()}</section>` : ''}
        <section><div class="sec-t">Rules & eligibility</div>${rules}</section>
        <section><div class="sec-t">Participating SEs <span>· ${t.el.length}${parts.length > 8 ? ' · top 8 shown' : ''}</span></div><div class="in2-prl">${sesList || P.empty('No eligible SEs in this scope', 'Change the area filter.', 'users')}</div></section>
        <section><div class="sec-t">Version & approval</div>${P.timeline(sc.appr.map((h) => ({ t: h.at, h: `<b>${esc(h.by)}</b> · ${esc(h.note)}`, c: /Approv|Activ|Publish/.test(h.note) ? 'g' : /Reject/.test(h.note) ? 'r' : '' })))}</section></div>`,
      foot,
    };
  };
  P.A.in2Nudge = (d) => {
    const ids = P.list(d.ids); if (!ids.length) { P.toast('No SEs to nudge', { err: 1 }); return false; }
    const sc = d.sc && scById(d.sc);
    P.S.modal = { n: 'nudge', ses: ids.join(','), text: sc ? `${sc.name}: ${sc.reward}. You can still earn more before ${sc.to} — a few more qualifying sales today make the difference.` : 'You are close to your next incentive — a few more qualifying orders today unlock it.' };
  };

  /* ---- Propose a drive (wizard in a drawer) ---- */
  const OBJ = {
    react: { l: 'Reactivation', d: 'Win back inactive customers', act: 'reactivation (₹1,200+ order after 60+ days inactive)', unit: 'reactivations', rate: 100, cap: 1500, base: (s) => s.p.lm.react / 31 },
    acq: { l: 'Acquisition', d: 'First orders from new customers', act: 'first order ₹1,200+ from a new customer', unit: 'first orders', rate: 150, cap: 2250, base: (s) => s.p.lm.newc / 31 },
    gmv: { l: 'GMV', d: 'Grow total sales', act: 'each ₹10,000 GMV above weekly target', unit: '₹10k blocks', rate: 200, cap: 2000, base: () => 0.12 },
    share: { l: 'Partnr share', d: 'More Partnr-brand in the mix', act: 'week with Partnr share 22%+ of GMV', unit: 'qualifying weeks', rate: 500, cap: 1000, base: () => 0.09 },
    prod: { l: 'Product sales', d: 'Push a specific SKU', act: 'unit of the chosen Partnr SKU', unit: 'units', rate: 40, cap: 1200, base: () => 0.6 },
  };
  const LEN = { w1: ['1 week', 7, 'Weekly'], w2: ['2 weeks', 14, 'Custom'], me: ['Until month end', 0, 'Custom'] };
  const START = [[17, '17 Nov (Mon)'], [24, '24 Nov (Mon)']];
  const fF = () => P.S.in2f || (P.S.in2f = { step: 1, obj: 'react', gt: 'City', gv: 'GGN', start: 17, len: 'w2', rate: null, target: null, cap: null, budget: null, ai: 'per', name: '' });
  const fSes = (f) => ses0().filter((s) => f.gt === 'Cluster' ? eligOK({ elig: { t: 'Cluster', v: f.gv } }, s) : f.gt === 'City' ? s.city === f.gv : f.gt === 'Store' ? s.store === f.gv : (f.ids || []).includes(s.id));
  const fDays = (f) => (f.len === 'me' ? 30 - f.start + 1 : LEN[f.len][1]);
  const fEnd = (f) => f.start + fDays(f) - 1;
  function fCalc(f) {
    const o = OBJ[f.obj]; const ses = fSes(f); const days = fDays(f);
    const base = Math.round(P.sum(ses, (s) => o.base(s)) * days * (f.obj === 'gmv' || f.obj === 'share' || f.obj === 'prod' ? 1 : 1));
    const lift = f.ai === 'ms' ? 0.18 : f.ai === 'hy' ? 0.22 : 0.2;
    const est = Math.round(base * (1 + lift)); const rate = +f.rate || o.rate; const cap = +f.cap || o.cap;
    const cost = Math.min(est * rate, cap * ses.length); const target = +f.target || Math.max(1, Math.round(base * 1.25));
    const committed = P.sum(SC().filter((x) => x.cat === 'drive' && x.origin === 'CM-proposed' && /Active|Pending|Scheduled/.test(x.status) && x.endDay >= 1), 'budget');
    const avail = Math.max(0, DRIVE_BUDGET - committed); const budget = +f.budget || Math.ceil(cost * 1.1 / 500) * 500;
    return { o, ses, days, base, est, inc: est - base, rate, cap, cost, target, budget, avail, committed };
  }
  const geoName = (f) => (f.gt === 'City' ? CITY[f.gv] || f.gv : f.gt === 'Store' ? P.storeName(f.gv) : f.gt === 'Cluster' ? f.gv : `${(f.ids || []).length} selected SEs`);
  P.A.in2Propose = (d) => {
    P.S.in2f = null; const f = fF(); f.t = {}; if (d && d.obj) { f.obj = d.obj; f.t.obj = 1; } if (d && d.gt) { f.gt = d.gt; f.gv = d.gv; }
    if (!(d && d.gt)) { const rc = reactCity(ses0()); if (rc) f.gv = rc.city; else f.gv = (ses0()[0] || {}).city || 'DEL'; }
    if (d && d.from) { const sc = scById(d.from); if (sc) { f.edit = sc.id; f.name = sc.name; f.obj = sc.metric || 'prod'; f.gt = sc.elig.t; f.gv = sc.elig.v; if (f.gt === 'SEs') f.ids = [].concat(sc.elig.v || []); f.rate = sc.rate || null; f.cap = sc.cap || null; f.target = sc.target || null; f.budget = sc.budget || null; f.start = sc.startDay > 0 ? sc.startDay : 17; } }
    P.S.modal = { n: 'in2Prop' }; P.S.drawer = null; // 1 Dec user: one form in a pop-up, not five steps
  };
  P.C.in2f = (v, el) => { const f = fF(); const k = el.dataset.k; (f.t = f.t || {})[k] = 1; f[k] = el.type === 'number' || /rate|cap|target|budget|start/.test(k) ? (v === '' ? null : +String(v).replace(/[^\d]/g, '')) : v; if (k === 'gt') { f.t.gv = 0; f.gv = f.gt === 'City' ? (ses0()[0] || {}).city : f.gt === 'Cluster' ? 'NC1' : f.gt === 'Store' ? (ses0()[0] || {}).store : null; if (f.gt === 'SEs') f.ids = []; } if (k === 'obj' || k === 'ai') { f.rate = f.cap = f.target = f.budget = null; } };
  P.A.in2fSe = (d) => { const f = fF(); f.ids = f.ids || []; f.ids = f.ids.includes(d.id) ? f.ids.filter((x) => x !== d.id) : f.ids.concat(d.id); };
  P.A.in2fStep = (d) => { const f = fF(); const v = P.vals('.drawer'); if (v.dname != null) f.name = v.dname; const to = +d.to; if (to > f.step && f.step === 2 && !fSes(f).length) { P.toast('Choose at least one eligible SE', { err: 1 }); return false; } f.step = to; };
  P.A.in2fAi = (d) => { const f = fF(); const c = fCalc(f); f.ai = d.v; const o = c.o; if (d.v === 'per') { f.rate = o.rate; f.cap = o.cap; } if (d.v === 'ms') { f.rate = Math.round(o.rate * 0.8 / 10) * 10; f.cap = Math.round(o.cap * 0.8 / 100) * 100; } if (d.v === 'hy') { f.rate = Math.round(o.rate * 0.6 / 10) * 10; f.cap = o.cap; } f.target = null; f.budget = null; };
  P.drawers.in2Propose = () => {
    const f = fF(); const c = fCalc(f); const o = c.o; const S = ['Objective', 'Eligible SEs', 'Duration', 'Rewards & budget', 'Review'];
    const stepper = `<div class="in2-steps">${S.map((l, i) => `<button type="button" class="${i + 1 === f.step ? 'on' : i + 1 < f.step ? 'done' : ''}" ${i + 1 < f.step ? `data-act="in2fStep" data-to="${i + 1}"` : 'disabled'}><i>${i + 1 < f.step ? '✓' : i + 1}</i>${l}</button>`).join('')}</div>`;
    let body = '';
    if (f.done) {
      const rq = D.changeRequests.find((x) => x.id === f.done);
      return { title: 'Proposal ' + (rq && rq.status === 'Draft' ? 'saved' : 'submitted'), sub: esc(rq ? rq.title : ''), body: `<div class="in2-ok">${sm('check', 22)}<b>${rq && rq.status === 'Draft' ? 'Draft saved' : 'Sent to ' + esc(D.manager.reportsTo.name) + ' for approval'}</b><span>${rq && rq.status === 'Draft' ? 'Submit it from Requests & approvals when it’s ready.' : 'The drive can’t go live until it’s approved. Once approved and activated it appears in Active schemes automatically.'}</span></div>${rq ? `<div class="steps mt12">${['Manager', 'VP', 'Live'].map((l, i) => `<span class="${i === 0 ? 'done' : i === 1 && rq.status !== 'Draft' ? 'on' : ''}">${i === 0 ? '✓ ' : ''}${l}</span>`).join('<span class="faint">→</span>')}</div>` : ''}`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="drawer">Close</button>${rq ? `<a class="btn primary" href="${href('payouts', { sec: 'req' })}" data-act="in2GoReq" data-id="${rq.id}">Track request</a>` : ''}` };
    }
    if (f.step === 1) body = `<div class="sec-t">What should this drive improve?</div><div class="in2-objs">${Object.entries(OBJ).map(([k, x]) => `<label class="in2-obj ${f.obj === k ? 'on' : ''}"><input type="radio" name="obj" value="${k}" data-ch="in2f" data-k="obj" ${f.obj === k ? 'checked' : ''}><b>${x.l}</b><span>${x.d}</span></label>`).join('')}</div>`;
    if (f.step === 2) {
      const opts = f.gt === 'City' ? P.uniq(ses0().map((s) => s.city)).map((v) => [v, CITY[v] || v]) : f.gt === 'Cluster' ? P.uniq(ses0().map((s) => ((D.cities || []).find((x) => x.id === s.city) || {}).cluster)).filter(Boolean).map((v) => [v, v]) : f.gt === 'Store' ? P.uniq(ses0().map((s) => s.store)).map((v) => [v, P.storeName(v)]) : [];
      const rc = reactCity(ses0());
      body = `<div class="two"><div class="fld"><label for="pf-gt">Eligible by</label><select class="inp" id="pf-gt" data-ch="in2f" data-k="gt">${[['City', 'City'], ['Cluster', 'Cluster'], ['Store', 'Dark store'], ['SEs', 'Selected SEs']].map(([v, l]) => `<option value="${v}" ${f.gt === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
        ${f.gt !== 'SEs' ? `<div class="fld"><label for="pf-gv">${f.gt === 'Store' ? 'Dark store' : f.gt}</label><select class="inp" id="pf-gv" data-ch="in2f" data-k="gv">${opts.map(([v, l]) => `<option value="${v}" ${f.gv === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>` : '<div></div>'}</div>
        ${rc && f.obj === 'react' ? `<div class="in2-sug sm">${sm('sparkle', 13)}<span>AI suggests <b>${esc(CITY[rc.city] || rc.city)}</b> — reactivation is at ${P.pct(rc.pace)} of expected pace.</span>${f.gv !== rc.city ? `<button type="button" class="linkbtn" data-act="in2Propose" data-obj="react" data-gt="City" data-gv="${rc.city}">Use</button>` : ''}</div>` : ''}
        <div class="sec-t mt12">Eligible SEs <span class="muted">· ${c.ses.length}</span></div>
        <div class="in2-sel-list">${(f.gt === 'SEs' ? ses0() : c.ses).map((s) => `<label class="in2-sl">${f.gt === 'SEs' ? `<input type="checkbox" data-act="in2fSe" data-id="${s.id}" ${(f.ids || []).includes(s.id) ? 'checked' : ''}>` : ''}${P.av(s.name, s.photo, 'sm')}<span class="n"><b>${esc(s.name)}</b><em>${esc(P.storeName(s.store))} · ${P.cohort(s.cohort)}</em></span><span class="l"><span>${f.obj === 'react' ? `${s.p.mtd.react} reactivations MTD` : f.obj === 'acq' ? `${s.p.mtd.newc} new customers MTD` : `${P.inr(s.p.mtd.gmv)} GMV MTD`}</span></span></label>`).join('')}</div>`;
    }
    if (f.step === 3) body = `<div class="two"><div class="fld"><label for="pf-st">Start</label><select class="inp" id="pf-st" data-ch="in2f" data-k="start">${START.map(([v, l]) => `<option value="${v}" ${f.start === v ? 'selected' : ''}>${l}</option>`).join('')}</select><span class="hint">Drives start on a Monday after approval</span></div><div class="fld"><label for="pf-len">Length</label><select class="inp" id="pf-len" data-ch="in2f" data-k="len">${Object.entries(LEN).map(([k, x]) => `<option value="${k}" ${f.len === k ? 'selected' : ''}>${x[0]}</option>`).join('')}</select><span class="hint">${f.start}–${fEnd(f)} Nov · ${fDays(f)} days · ${LEN[f.len][2]}</span></div></div>
      <div class="fld"><label for="pf-n">Drive name</label><input class="inp" id="pf-n" name="dname" value="${esc(f.name || `${geoName(f)} ${o.l} Drive`)}"></div>
      <div><div class="sec-t">Qualifying condition</div>${P.kvList([['Counts', 'Each ' + esc(o.act)], ['Stacking', 'Stacks with Core incentives. The same action is not paid twice by two drives.'], ['Gate', 'Paid only if the SE meets the November monthly gate'], ['Attribution', 'Stays with the SE who earned it if a customer is later reassigned'], ['Payout', 'With the monthly cycle, the month after']])}</div>`;
    if (f.step === 4) {
      const sug = [['per', 'Per action', `₹${o.rate} per ${o.unit.replace(/s$/, '')}, cap ₹${P.num(o.cap)}`, 'Simple and motivating; cost grows with results'], ['ms', 'Milestone', `₹${Math.round(o.rate * 0.8 / 10) * 10} per ${o.unit.replace(/s$/, '')} after a baseline, cap ₹${P.num(Math.round(o.cap * 0.8 / 100) * 100)}`, 'Pays mainly for extra effort; lower cost'], ['hy', 'Hybrid', `₹${Math.round(o.rate * 0.6 / 10) * 10} each + bonus at target`, 'Steady reward plus a stretch goal']];
      body = `<div class="sec-t">${sm('sparkle', 13)} AI-suggested structures</div><div class="in2-objs three">${sug.map(([k, l, d, w]) => `<button type="button" class="in2-obj ${f.ai === k ? 'on' : ''}" data-act="in2fAi" data-v="${k}"><b>${l}</b><span>${esc(d)}</span><em>${esc(w)}</em></button>`).join('')}</div>
        <div class="two mt12"><div class="fld"><label for="pf-r">Reward per ${esc(o.unit.replace(/s$/, ''))} (₹)</label><input class="inp" id="pf-r" inputmode="numeric" data-ch="in2f" data-k="rate" value="${c.rate}"></div><div class="fld"><label for="pf-c">Cap per SE (₹)</label><input class="inp" id="pf-c" inputmode="numeric" data-ch="in2f" data-k="cap" value="${c.cap}"></div></div>
        <div class="two"><div class="fld"><label for="pf-t">Team target (${esc(o.unit)})</label><input class="inp" id="pf-t" inputmode="numeric" data-ch="in2f" data-k="target" value="${c.target}"><span class="hint">Baseline for these days: ~${P.num(c.base)}</span></div><div class="fld"><label for="pf-b">Budget (₹)</label><input class="inp" id="pf-b" inputmode="numeric" data-ch="in2f" data-k="budget" value="${c.budget}"><span class="hint">Available this month: ${P.inr(c.avail)}</span></div></div>`;
    }
    if (f.step === 5) {
      const over = c.budget > c.avail; const short = c.cost > c.budget;
      body = `<div class="in2-dk">${[['Est. qualifying ' + o.unit, P.num(c.est)], ['Est. extra vs baseline', '+' + P.num(c.inc)], ['Est. cost', P.inr(c.cost)], ['Cost per extra ' + o.unit.replace(/s$/, ''), c.inc ? P.inr(Math.round(c.cost / c.inc)) : '—']].map(([l, v]) => `<div><b>${v}</b><span>${esc(l)}</span></div>`).join('')}</div>
        <div><div class="sec-t">Budget</div><div class="in2-bud">${P.prog(Math.min(1, (c.committed + c.budget) / DRIVE_BUDGET), { tone: over ? 'red' : 'green' })}<span><b>${P.inr(c.budget)}</b> requested · ${P.inr(c.committed)} already committed · ${P.inr(DRIVE_BUDGET)} monthly drive budget</span></div>${over ? `<div class="note warn mt8">Above your available ${P.inr(c.avail)}. The VP may need VP of Sales approval.</div>` : ''}${short ? `<div class="note warn mt8">Estimated cost is above the budget. SEs stop earning once the budget runs out.</div>` : ''}</div>
        <div><div class="sec-t">Summary</div>${P.kvList([['Drive', esc(f.name || `${geoName(f)} ${o.l} Drive`)], ['Objective', o.l], ['Eligible', `${esc(geoName(f))} · ${c.ses.length} SEs`], ['Duration', `${f.start}–${fEnd(f)} Nov · ${LEN[f.len][2]}`], ['Reward', `₹${c.rate} per ${esc(o.unit.replace(/s$/, ''))} · cap ₹${P.num(c.cap)} per SE`], ['Target', `${P.num(c.target)} ${esc(o.unit)}`]])}</div>
        <div class="note">${P.ic('lock').replace('<svg ', '<svg style="width:13px;height:13px" ')} You can’t launch a drive yourself. It goes to ${esc(D.manager.reportsTo.name)} (VP) and goes live once approved. Estimates use October data and are illustrative.</div>`;
    }
    const next = f.step < 5 ? `<button class="btn primary" data-act="in2fStep" data-to="${f.step + 1}">Next${sm('right', 13)}</button>` : `<button class="btn ghost" data-act="in2fSave" data-st="Draft">Save draft</button><button class="btn primary" data-act="in2fSave" data-st="With VP">${sm('send', 14)}Submit for approval</button>`;
    return { title: f.edit ? 'Edit performance drive' : 'Propose a drive', sub: `Step ${f.step} of 5 · ${S[f.step - 1]}`, wide: true, body: '<i class="in2-mk"></i>' + stepper + `<div class="form in2-form">${body}</div>`, foot: `${f.step > 1 ? `<button class="btn" data-act="in2fStep" data-to="${f.step - 1}">Back</button>` : ''}<span class="sp"></span><button class="btn" data-act="close" data-w="drawer">Cancel</button>${next}` };
  };
  P.A.in2fSave = (d) => {
    const f = fF(); const v = Object.assign({}, P.vals('.drawer'), P.vals('.modal')); if (v.dname) f.name = v.dname; const c = fCalc(f); const o = c.o;
    const name = f.name || `${geoName(f)} ${o.l} Drive`; const area = `${geoName(f)} · ${c.ses.length} SEs`;
    let sc = f.edit && scById(f.edit);
    const cat = f.obj === 'prod' ? 'prod' : 'drive';
    const fields = { name, cat, origin: 'CM-proposed', dur: LEN[f.len][2], from: f.start + ' Nov', to: fEnd(f) + ' Nov', startDay: f.start, endDay: fEnd(f), elig: { t: f.gt, v: f.gt === 'SEs' ? (f.ids || []).slice() : f.gv, l: geoName(f) }, obj: `${o.d} in ${geoName(f)}.`, rules: [`₹${c.rate} for each ${o.act}`, `Cap ₹${P.num(c.cap)} per SE`, 'Stacks with Core incentives; not paid twice by two drives'], reward: `₹${c.rate} per ${o.unit.replace(/s$/, '')}`, rate: c.rate, cap: c.cap, metric: f.obj, target: c.target, unit: o.unit, budget: c.budget, skus: f.obj === 'prod' ? ['Partnr SKU (to confirm)'] : undefined, perSE: f.obj === 'prod' ? Math.round(c.target / Math.max(1, c.ses.length)) : undefined };
    const stt = d.st === 'Draft' ? 'Draft' : 'Pending approval';
    if (sc) { Object.assign(sc, fields, { status: stt, ver: stt === 'Draft' ? 'draft' : 'v1.0 draft' }); sc.appr.push({ at: '10 Nov', by: D.manager.name, note: stt === 'Draft' ? 'Draft updated' : 'Submitted for approval' }); }
    else { sc = Object.assign({ id: (cat === 'prod' ? 'PC-' : 'DRV-') + (20 + SC().length), status: stt, ver: stt === 'Draft' ? 'draft' : 'v1.0 draft', appr: [{ at: '10 Nov', by: D.manager.name, note: stt === 'Draft' ? 'Draft saved' : 'Submitted for approval' }] }, fields); SC().unshift(sc); }
    let rq = sc.req && D.changeRequests.find((x) => x.id === sc.req);
    if (rq) { Object.assign(rq, { title: name, impact: `${P.inr(c.budget)} budget · ${c.ses.length} SEs`, area, status: d.st }); rq.history.push({ at: '10 Nov', by: D.manager.name, note: d.st === 'Draft' ? 'Draft updated' : 'Submitted' }); }
    else { rq = { id: 'CR-' + (46 + D.changeRequests.length), kind: cat, scheme: sc.id, title: name, reason: `${o.l}: ${o.d.toLowerCase()} in ${geoName(f)}.`, impact: `${P.inr(c.budget)} budget · ${c.ses.length} SEs`, area, status: d.st, by: D.manager.name, at: '10 Nov', history: [{ at: '10 Nov', by: D.manager.name, note: d.st === 'Draft' ? 'Draft saved' : 'Submitted' }] }; D.changeRequests.unshift(rq); sc.req = rq.id; }
    P.log((d.st === 'Draft' ? 'Drafted ' : 'Proposed ') + 'performance drive ' + name);
    f.done = rq.id; P.toast(d.st === 'Draft' ? 'Draft saved' : 'Sent for approval');
  };
  P.A.in2GoReq = (d) => { P.S.in2f = null; P.S.drawer = null; P.go(href('payouts', { sec: 'req' })); setTimeout(() => { P.S.drawer = { n: 'in2Req', id: d.id }; P.render(); }, 80); return false; };

  /* ================= 3 · SE EARNINGS ================= */
  const VIEWS = [['all', 'All SEs'], ['priority', 'Priority SEs'], ['earning', 'Earning incentives'], ['wk-atrisk', 'Weekly gate at risk'], ['wk-locked', 'Weekly gate locked'], ['wk-open', 'Weekly gate open'], ['m-risk', 'Monthly gate at risk'], ['m-behind', 'Monthly gate behind pace'], ['m-open', 'Monthly gate on track'], ['push', 'One push away'], ['next', 'Close to next milestone'], ['risk', 'Earnings at risk'], ['hold', 'Earnings on hold'], ['wk-notopen', 'Weekly gate not open'], ['m-notopen', 'Monthly gate not on track'], ['fwd', 'Fair-workday deduction']];
  const EXPO = 2000; // monthly payout exposure worth a CM call
  const isPriority = (s) => { const e = earn(s); return pushOf(s).some((x) => x.k === 'gate') || (e.riskM >= EXPO); };
  function vOK(v, s, p) {
    const e = earn(s); const m = mState(s);
    switch (v) {
      case 'priority': return isPriority(s);
      case 'earning': return tot(e, p) > 0; case 'wk-atrisk': return s.gate === 'atrisk'; case 'wk-locked': return s.gate === 'locked'; case 'wk-open': return s.gate === 'open' && s.cohort !== 'None';
      case 'wk-notopen': return s.cohort !== 'None' && s.gate !== 'open'; case 'm-notopen': return !!m && m !== 'open'; case 'm-risk': return m === 'locked'; case 'm-behind': return m === 'atrisk'; case 'm-open': return m === 'open';
      case 'push': return pushOf(s).length > 0; case 'next': return e.next.length && e.next[0].g <= 0.2; case 'risk': return e.riskM > 0; case 'hold': return e.riskW > 0; case 'fwd': return !!s.payout.fwd.fails; default: return true;
    }
  }
  function earnings(ses) {
    const p = per(); const v = Q.v || 'all'; const co = Q.co; const cat = Q.cat || 'all'; const pk = Q.pk || 'all'; const vw = 'table'; /* 3 Dec user: SE earnings is one table, every SE, no card pages */
    const qq = (Q.q || '').toLowerCase();
    let rows = ses.filter((s) => vOK(v, s, p) && (!co || s.cohort === co) && (cat === 'all' || (p === 'mo' ? earn(s).mon[cat] : earn(s).week[cat]) > 0) && (!qq || (s.name + ' ' + P.storeName(s.store)).toLowerCase().includes(qq)));
    if (v === 'push' && pk !== 'all') rows = rows.filter((s) => pushOf(s)[0].k === pk);
    const tools = (v !== 'all' ? `<button type="button" class="in2-chip" data-act="in2Clear" data-k="v">${esc((VIEWS.find((x) => x[0] === v) || [0, v])[1])}${sm('x', 12)}</button>` : '')
      + (co ? `<button type="button" class="in2-chip" data-act="in2Clear" data-k="co">${P.cohort(co)}${sm('x', 12)}</button>` : '');
    const gateClose = ses.filter((s) => pushOf(s).some((x) => x.k === 'gate')); const expo = ses.filter((s) => earn(s).riskM >= EXPO);
    const pri = ses.filter(isPriority);
    const ai = false ? `<div class="in2-sai">${sm('sparkle', 15)}<span>${v === 'priority' ? `Showing <b>${pri.length} priority SEs</b>: ` : ''}<b>${gateClose.length} SEs</b> are 1–2 actions from unlocking their weekly gate (≈${P.inr(P.sum(gateClose, (s) => pushOf(s).find((x) => x.k === 'gate').gain))} this week), while <b>${expo.length}</b> have ${P.inr(P.sum(expo, (s) => earn(s).riskM))} of November payout exposed by the monthly gate.</span>${v === 'priority' ? `<button type="button" class="btn xs" data-act="in2Clear" data-k="v">Show all SEs</button>` : `<button type="button" class="btn xs primary" data-act="in2Q2" data-k="v" data-v="priority">Review priority SEs${sm('right', 12)}</button>`}</div>` : '';
    const pushAll = ses.filter((s) => pushOf(s).length);
    const pushBar = v === 'push' ? `<div class="in2-push">${sm('zap', 15)}<b>${pushAll.length} SEs one push away</b>${['all', 'gate', 'slab', 'prod'].map((k) => { const n = k === 'all' ? pushAll.length : pushAll.filter((s) => pushOf(s)[0].k === k).length; return `<a class="in2-pk ${pk === k ? 'on' : ''}" href="${href('earnings', Object.assign({}, Q, { tab: 'earnings', pk: k === 'all' ? null : k }))}">${{ all: 'All', gate: 'Unlock a gate', slab: 'Next slab', prod: 'Product milestone' }[k]} <em>${n}</em></a>`; }).join('')}<span class="sp"></span><button type="button" class="btn sm primary" data-act="in2PushNudge" data-ids="${rows.map((s) => s.id).join(',')}">${sm('send', 13)}Nudge ${rows.length}</button></div>` : '';
    const gcell = (stt, label, left, pct, marker) => { void pct; void marker; return `<div class="in2-gc2"><b class="${TC[stt]}">${label}</b><small>${esc(left)}</small></div>`; };
    const wCell = (s) => { if (s.cohort === 'None') return '<span class="muted">No target</span>'; const g = earn(s).next.find((x) => x.k === 'gate'); return gcell(s.gate, { open: 'Open', atrisk: 'At risk', locked: 'Locked' }[s.gate], s.gate === 'open' ? 'Met' : g ? g.short : '', s.gatePct / Math.max(0.01, P.gateNeed(s))); };
    const mCell = (s) => { const m = P.mGate(s); if (!m) return '<span class="muted">—</span>'; const st = mState(s); return gcell(st, GL.m[st], m.pct >= 1 ? 'Met' : m.left.replace(' Partnr', '').replace(' customers to go', ' more customers'), m.pct, Math.min(1, DAY() / D.monthDays)); };
    const nCell = (s) => { const x = earn(s).next[0]; return x ? `<div class="in2-nx2" title="${esc(x.t + ' · ' + x.why)}">${kTag(x.k)}<span><b>${esc(x.t)}</b><em>${esc(x.why)} · ≈${P.inr(x.gain)}</em></span></div>` : '<span class="muted small">All milestones reached</span>'; };
    const acts = (s) => `<div class="in2-acts6" data-stop="1"><button type="button" class="btn icon sm" data-act="call" data-se="${s.id}" title="Call ${esc(s.name)}" aria-label="Call ${esc(s.name)}">${sm('phone', 14)}</button><button type="button" class="btn icon sm" data-act="nudge" data-ses="${s.id}" data-text="${esc(nudgeText(s))}" title="Nudge ${esc(s.name)}" aria-label="Nudge ${esc(s.name)}">${sm('send', 14)}</button></div>`; // 1 Dec user: icon buttons, spaced
    const tgl = `<div class="in2-seg in2-ico">${[['cards', 'grid', 'Card view'], ['table', 'list', 'Table view']].map(([k, ic, l]) => `<a title="${l}" aria-label="${l}" class="${vw === k ? 'on' : ''}" href="${href('earnings', Object.assign({}, Q, { tab: 'earnings', evw: k, pg: null }))}">${sm(ic, 14)}</a>`).join('')}</div>`;
    const note = `<div class="note">${P.ic('info').replace('<svg ', '<svg style="width:13px;height:13px" ')} Weekly gate: ${esc(WL())}, unlocks that week’s Core payout. Monthly gate: ${esc(ML)}, must be met to keep November’s earnings. Earned incentives stay with the SE if a customer is reassigned.</div>`;
    if (vw === 'cards') {
      const sorted = rows.slice().sort((a, b) => (earn(b).risk - earn(a).risk) || (tot(earn(b), p) - tot(earn(a), p))); const PS = 12; const pages = Math.max(1, Math.ceil(sorted.length / PS)); const pg = Math.min(pages - 1, Math.max(0, +Q.pg || 0));
      // 1 Dec user: a clean card · who, what they earned (or what is at risk), the two gates as status pills, one next step, Call and Nudge
      const WG = { open: ['Weekly gate open', 'pos'], atrisk: ['Weekly gate at risk', 'warn'], locked: ['Weekly gate locked', 'crit'] };
      const MG = { open: ['Monthly gate on track', 'pos'], atrisk: ['Monthly gate behind', 'warn'], locked: ['Monthly gate at risk', 'crit'] };
      // 1 Dec user (2nd review): back to the earlier card · who, earned or at risk, gate pills, the next step, Call and Nudge · no money bar
      const card = (s) => { const e = earn(s); const x = e.next[0]; const ms = mState(s); const w = s.cohort === 'None' ? null : WG[s.gate];
        return `<div class="in2-ec in2-ec5"><button type="button" class="hd" data-act="drawer" data-n="in2SE" data-id="${s.id}">${P.av(s.name, s.photo, 'sm')}<span class="n"><b>${esc(s.name)}</b><em>${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))}</em></span>${P.cohort(s.cohort)}</button>
        <div class="am"><b class="num">${P.inr(tot(e, p))}</b>${e.riskM ? `<span class="neg">${P.inr(e.riskM)} at risk this month</span>` : `<span>${p === 'mo' ? 'earned in November' : 'earned this week'}</span>`}</div>
        <div class="st5">${w ? P.badge(w[0], w[1], 1) : '<span class="muted small">No cohort target</span>'}${ms ? P.badge(MG[ms][0], MG[ms][1], 1) : ''}</div>
        <p class="nx5">${x ? `<b>Next:</b> ${esc(x.t)} ${esc(x.why)} · <b class="num">${P.inr(x.gain)}</b>` : 'All milestones reached'}</p>
        <div class="ft"><button type="button" class="btn sm" data-act="call" data-se="${s.id}">${sm('phone', 13)}Call</button><button type="button" class="btn sm" data-act="nudge" data-ses="${s.id}" data-text="${esc(nudgeText(s))}">${sm('send', 13)}Nudge</button></div></div>`; };
      const pager = pages > 1 ? `<div class="in2-pager"><span class="muted small">${pg * PS + 1}–${Math.min(sorted.length, pg * PS + PS)} of ${sorted.length} SEs</span><span class="sp"></span><button type="button" class="btn sm" ${pg ? `data-act="in2Q2" data-k="pg" data-v="${pg - 1}"` : 'disabled'}>${sm('left', 13)}</button><span class="small">Page ${pg + 1} of ${pages}</span><button type="button" class="btn sm" ${pg < pages - 1 ? `data-act="in2Q2" data-k="pg" data-v="${pg + 1}"` : 'disabled'}>${sm('right', 13)}</button></div>` : '';
      const srch = `<label class="tsearch in2-srch">${P.ic('search')}<input placeholder="Search SE" value="${esc(Q.q || '')}" data-ch="in2Q" data-k="q" aria-label="Search SE"></label>`; void note;
      return `${ai}${pushBar}<div class="in2-bar tbar"><span class="sp"></span>${srch}<div class="in2-fl">${tools}</div>${tgl}</div>${sorted.length ? `<div class="in2-ecs">${sorted.slice(pg * PS, pg * PS + PS).map(card).join('')}</div>${pager}` : P.empty('No SEs match', 'Try another filter.', 'users')}`;
    }
    return `${ai}${pushBar}${String(P.table({ id: 'in2-se', title: '', rows, noun: 'SEs', pageSize: 10, noCols: 1, select: true, tools, bulk: [{ l: 'Send targeted nudge', act: 'in2PushNudge', icon: 'send' }], search: (s) => s.name + ' ' + s.id + ' ' + P.storeName(s.store), ph: 'Search SE', sort: { k: 'risk', d: -1 }, rowAct: { act: 'drawer', args: (s) => ({ n: 'in2SE', id: s.id }) }, empty: P.empty('No SEs match', 'Try another filter.', 'users'),
      cols: [
        { k: 'name', l: 'SE', r: (s) => `<div class="in2-se">${P.av(s.name, s.photo, 'sm')}<span><b>${esc(s.name)}</b><em>${esc(P.storeName(s.store))} · ${esc(CITY[s.city] || s.city)}</em></span></div>` },
        { k: 'cohort', l: 'Cohort', r: (s) => P.cohort(s.cohort) },
        { k: 'tot', l: p === 'mo' ? 'Earned · Nov' : 'Earned · ' + WL().split(' · ')[0], num: 1, v: (s) => tot(earn(s), p), r: (s) => `<b class="num">${P.inr(tot(earn(s), p))}</b>` },
        { k: 'risk', l: 'At risk', num: 1, v: (s) => earn(s).riskM, r: (s) => (earn(s).riskM ? `<span class="neg num">${P.inr(earn(s).riskM)}</span>` : '<span class="muted">·</span>') },
        { k: 'hold', l: 'On hold', num: 1, v: (s) => earn(s).riskW, r: (s) => (earn(s).riskW ? `<span class="num">${P.inr(earn(s).riskW)}</span>` : '<span class="muted">·</span>') },
        { k: 'gatePct', l: 'Weekly gate', v: (s) => s.gatePct / Math.max(0.01, P.gateNeed(s)), r: (s) => (s.cohort === 'None' ? '<span class="muted">No target</span>' : P.badge({ open: 'Open', atrisk: 'At risk', locked: 'Locked' }[s.gate], { open: 'pos', atrisk: 'warn', locked: 'crit' }[s.gate], 1)) },
        { k: 'mg', l: 'Monthly gate', v: (s) => (P.mGate(s) || { pace: 9 }).pace, r: (s) => { const st = mState(s); return st ? P.badge(GL.m[st], { open: 'pos', atrisk: 'warn', locked: 'crit' }[st], 1) : '<span class="muted">No target</span>'; } }, // 1 Dec user: one pill per cell, no milestone text
        { k: 'act', l: 'Action', nosort: 1, r: acts },
      ] })).replace(/<span class="muted small">[\d,]+ SEs<\/span>/, tgl)}`; void wCell; void mCell; void nCell; // 1 Dec user: no "48 SEs"; the icon toggle sits in the toolbar
  }
  P.A.in2Q2 = (d) => nav({ [d.k]: d.v });
  P.A.in2Clear = (d) => nav({ [d.k]: null });
  P.A.in2PushNudge = (d) => {
    const ids = P.list(d.ids); if (!ids.length) { P.toast('No SEs selected', { err: 1 }); return false; }
    const ks = P.uniq(ids.map((id) => (pushOf(D.seById[id])[0] || {}).k).filter(Boolean));
    const text = ks.length === 1 && ks[0] === 'gate' ? 'You are one push away from unlocking your weekly gate — a couple more qualifying new or reactivated customers today does it!' : ks.length === 1 && ks[0] === 'prod' ? 'Just a few more Partnr Synthetic oil units and you get the ₹500 product bonus this month!' : 'You are one push away from your next incentive. A few more qualifying sales today unlock it — check your app for the exact number.';
    P.S.modal = { n: 'nudge', ses: ids.join(','), text };
  };

  P.drawers.in2SE = (a) => {
    const s = D.seById[a.id] || ses0()[0]; const e = earn(s); const m = e.m; const k = s.cohort === 'Orange' ? 'Partnr GMV' : 'new + reactivated customers (₹1,200+)';
    const why = s.cohort === 'None' ? 'No incentive target this month.' : s.gate === 'open' ? `Open — ${P.pct(s.gatePct)} of the ${P.pct(P.gateNeed(s))} needed (${esc(k)}). Core payouts this week count.` : `${s.gate === 'locked' ? 'Locked' : 'At risk'} — ${P.pct(s.gatePct)} of the ${P.pct(P.gateNeed(s))} ${esc(k)} needed. Until it opens, this week’s Core earnings are held.`;
    const help = e.next.find((x) => x.k === 'gate');
    const scs = e.rows.filter((r) => !r.c.off);
    const sRow = (r) => `<button type="button" class="in2-sp" data-act="drawer" data-n="in2Scheme" data-id="${r.sc.id}"><span class="t"><b>${esc(r.sc.name)}</b><em>${CATS[r.sc.cat]} · ${r.c.per === 'wk' ? esc(WL().split(' · ')[0]) : r.c.per === 'mo' ? 'November' : esc(r.sc.from + '–' + r.sc.to)}</em></span><span class="b">${P.kbar(Math.min(1, r.c.pct))}<em>${r.c.money ? `${P.inr(r.c.have)} of ${P.inr(r.c.need)}` : `${P.num(r.c.have)} of ${P.num(r.c.need)} ${esc(r.c.unit || '')}`}</em></span><b class="v num">${P.inr(r.c.e)}</b></button>`;
    const nx = e.next[0];
    return {
      title: esc(s.name), sub: `${esc(P.storeName(s.store))} · ${esc(CITY[s.city] || s.city)} · ${s.id}`, wide: true,
      body: `<i class="in2-mk"></i><div class="row wrap">${P.cohort(s.cohort)}${s.cohort !== 'None' ? P.gateB(s.gate) : ''}${m ? P.badge('Month ' + GL.m[mState(s)].toLowerCase(), { open: 'pos', atrisk: 'warn', locked: 'crit' }[mState(s)]) : ''}</div>
        <div class="in2-dk"><div><b>${P.inr(e.mon.total)}</b><span>Total earned · November</span></div><div><b>${P.inr(e.mon.core)}</b><span>Core incentives</span></div><div><b>${P.inr(e.mon.drive)}</b><span>Performance drives</span></div><div><b>${P.inr(e.mon.prod)}</b><span>Product campaigns</span></div></div>
        <div class="in2-st3">${[['Provisional', e.mon.prov, 'W46 so far, drives & products'], ['Confirmed', e.mon.conf, 'Closed weeks · pays in Dec'], ['Paid', e.paid, 'October · paid in Nov']].map(([l, v, d]) => `<div><span class="badge ${MS[l]}">${l}</span><b class="num">${P.inr(v)}</b><em>${d}</em></div>`).join('')}</div>
        <div class="in2-g2"><div class="in2-gb ${s.gate}"><div class="h"><b>Weekly gate</b><em>${esc(WL())}</em></div>${s.cohort !== 'None' ? P.prog(Math.min(1, s.gatePct), { marker: P.gateNeed(s), tone: { open: 'green', atrisk: 'orange', locked: 'red' }[s.gate] }) : ''}<p>${why}</p>${help ? `<p class="hp">${sm('zap', 13)}<b>${esc(help.t)}</b> ${esc(help.why)}.</p>` : ''}</div>
          <div class="in2-gb ${mState(s) || ''}"><div class="h"><b>Monthly gate</b><em>${esc(ML)}</em></div>${m ? P.prog(Math.min(1, m.pct), { marker: DAY() / D.monthDays, tone: { open: 'green', atrisk: 'orange', locked: 'red' }[mState(s)] }) : ''}<p>${m ? `${esc(m.label)} · pace ${P.pct(m.pace)} of needed. ${m.risk ? `If missed, ${P.inr(e.mon.total)} of November earnings is held.` : 'On course to keep November’s earnings.'}` : 'Not applicable.'}</p>${m && m.pct < 1 ? `<p class="hp">${sm('target', 13)}<b>${esc(m.left)}</b> by 30 Nov.</p>` : ''}</div></div>
        ${nx ? `<div class="in2-nxb">${kTag(nx.k)}<span><b>Next: ${esc(nx.t)}</b> ${esc(nx.why)}</span><em>≈ ${P.inr(nx.gain)} more</em></div>` : ''}
        <div><div class="sec-t">Schemes & progress <span class="muted">· ${scs.length}</span></div><div class="in2-spl">${scs.map(sRow).join('')}</div></div>
        <div class="note">${P.ic('info').replace('<svg ', '<svg style="width:13px;height:13px" ')} Provisional amounts can change until the week closes (returns, cancellations). Earnings stay with ${esc(s.name.split(' ')[0])} if a customer is reassigned.</div>`,
      foot: `<button class="btn" data-act="call" data-se="${s.id}">${sm('phone', 14)}Call SE</button><button class="btn" data-act="nudge" data-ses="${s.id}" data-text="${esc(nudgeText(s))}">${sm('send', 14)}Send nudge</button><span class="sp"></span><button class="btn primary" data-act="drawer" data-n="in2Pay" data-id="${s.id}">Payout breakdown</button>`,
    };
  };

  /* ================= 4 · PAYOUTS & REQUESTS (one page) ================= */
  // Monthly payout cycles. Weekly periods only accrue into a cycle; they are listed inside it, never as equivalent payouts.
  const STAGES = ['Accruing', 'Eligibility & adjustments', 'Confirmed', 'Paid'];
  const CYC = {
    nov: { id: 'nov', l: 'November 2026', r: '1–30 Nov', stage: 0, st: 'Accruing', dates: ['Now · 1–30 Nov', '1–3 Dec', 'By 5 Dec', 'With December payroll'] },
    oct: { id: 'oct', l: 'October 2026', r: '1–31 Oct', stage: 3, st: 'Paid', dates: ['1–31 Oct', '1–3 Nov', '5 Nov', 'Paid 7 Nov'] },
  };
  const cyOf = () => CYC[Q.cy] || CYC.nov;
  const discAdj = (s) => P.sum(D.discrepancies.filter((x) => x.se === s.id && x.status === 'Resolved' && /Approved/.test(x.decision || '')), 'amount');
  // one settlement row per SE; every figure below reconciles: accrued − at risk = expected payable
  function payRow(s, cy) {
    if (cy === 'oct') { const g = s.lmPayout || 0; const drive = s.city === 'FBD' ? r10(4600 / 6) : 0; const prod = r10(g * 0.11); return { s, core: g - drive - prod, drive, prod, ded: 0, adj: 0, accr: g, risk: 0, pay: g, conf: g, paid: g, st: 'Paid' }; }
    const e = earn(s); const cutp = s.payout.fwd.cut || 0; const ded = cutp ? r10(e.week.core * cutp / (1 - cutp)) : 0; const adj = discAdj(s);
    const accr = e.mon.total + adj; const risk = e.riskM ? accr : 0;
    return { s, core: e.mon.core, drive: e.mon.drive, prod: e.mon.prod, ded, adj, accr, risk, pay: accr - risk, conf: e.mon.conf, paid: 0, st: risk ? 'At risk' : 'Accruing' };
  }
  const PST = { Accruing: 'warn', 'At risk': 'crit', Paid: 'pos', Confirmed: 'info' };
  const openDisc = () => D.discrepancies.filter((x) => !/Resolved|Rejected/.test(x.status) && seIn(D.seById[x.se]));
  const daysAgo = (t) => { const m = /(\d+)\s*d/.exec(t || ''); return m ? +m[1] : 0; };
  function payouts(ses) {
    const cy = CYC.nov; const rows = ses.map((s) => Object.assign({ id: s.id, name: s.name }, payRow(s, cy.id)));
    const accr = P.sum(rows, 'accr'); const pay = P.sum(rows, 'pay');
    const prevAccr = r10(P.sum(ses, (s) => s.lmPayout) * DAY() / 31);
    const qualN = rows.filter((r) => r.s.cohort !== 'None' && r.accr > 0 && !r.risk).length; const qualP = ses.filter(mGateMetLM).length;
    const schemesIn = (c) => (c === 'nov' ? SC().filter((x) => inScope(x, ses) && (x.cat === 'core' || (live(x) && team(x, ses).earned > 0))) : SC().filter((x) => inScope(x, ses) && (x.cat === 'core' || (x.status === 'Completed' && (x.endDay || 0) >= -30 && (x.endDay || 0) <= 2 && (x.startDay || 0) > -31)))).length;
    const od = openDisc(); const odP = D.discrepancies.filter((x) => P.seOK(D.seById[x.se]) && daysAgo(x.raised) >= 7 && (!/Resolved|Rejected/.test(x.status) || daysAgo(x.raised) > 7)).length;
    const risk = P.sum(rows, 'risk'); const kk = (v) => (v >= 1000 ? '₹' + (v / 1000).toFixed(1).replace(/\.0$/, '') + ' K' : P.inr(v)); void qualN; void qualP; void schemesIn; void prevAccr; void odP;
    const kpis = `<div class="c5-row in2-kpis">
      ${kc({ l: 'Total earnings', icon: 'wallet', href: 'javascript:void(0)', act: 'in2Scroll', to: 'in2-cyc', v: P.inr(accr), foot: `<b class="num">${P.inr(P.sum(rows, 'conf'))}</b> confirmed so far`, t: 'Confirmed weeks plus provisional earnings so far, before any amount is held.' })}
      ${kc({ l: 'Expected payable', icon: 'check', href: 'javascript:void(0)', act: 'in2Scroll', to: 'in2-cyc', v: P.inr(pay), foot: `<b class="neg num">${P.inr(risk)}</b> may be held at the gate`, t: 'What is expected to be paid if nothing changes: accrued earnings minus earnings of SEs pacing below 70% of the monthly gate.' })}
      ${kc({ l: 'Earnings at risk', icon: 'alert', href: href('earnings', { v: 'm-risk' }), v: P.inr(risk), foot: `<b class="neg num">${P.num(rows.filter((r) => r.risk).length)} SEs</b> below 70% of the gate pace`, t: 'November earnings that may be held on 1 Dec. Click to see the SEs.' })}
      ${kc({ l: 'Open payout disputes', icon: 'flag', href: 'javascript:void(0)', act: 'in2Scroll', to: 'in2-att', v: P.num(od.length), foot: `<b class="neg num">${P.num(od.filter((x) => x.due === 'Today').length)}</b> need your decision today`, t: 'Disputes raised by SEs that can change or delay the payout.' })}
    </div>`;
    return kpis + attention() + cycleCard(cy, ses, rows);
  }
  // B · Payout cycle: the current monthly cycle, its stage, and the weekly periods feeding it (past cycles are in History)
  function cycleCard(cy, ses, rows) {
    const w = W(); const tot = P.sum(rows, 'accr');
    const per = [
      { l: `W${w.no - 2}`, d: '1 Nov', /* 23 Dec user: one copy pattern per row · week in Period, only the November days in Dates (W44 counts 1 Nov only) */ v: P.sum(ses, (s) => r10(s.lastPayout * 0.96 / 7)), st: 'Confirmed' },
      { l: `W${w.no - 1}`, d: '2 Nov to 8 Nov', v: P.sum(ses, 'lastPayout'), st: 'Confirmed' },
      { l: `W${w.no}`, d: `${w.from} to ${w.to}`, v: P.sum(ses, (s) => earn(s).week.core), st: 'Provisional' },
      /* 24 Dec user: no Upcoming row · weeks not started yet are named in the Total card instead */
      { l: 'Bonuses, drives and campaigns', m: 1, /* 23 Dec user: drives run on their own dates, so not 'Monthly schemes' */ d: 'Settled when each scheme ends' + (P.sum(rows, 'adj') ? ' · includes approved adjustments' : ''), v: P.sum(ses, (s) => earn(s).mon.prov - earn(s).week.core) + P.sum(rows, 'adj'), st: 'Provisional' },
    ];
    const stepper = `<div class="in2-life">${STAGES.map((l, i) => `<div class="${i < cy.stage ? 'done' : i === cy.stage ? 'on' : ''}"><i>${i < cy.stage ? '✓' : i + 1}</i><b>${l}</b><em>${esc(cy.dates[i])}</em></div>`).join('')}</div>`;
    const pst = { Confirmed: 'pos', Provisional: 'warn', Paid: 'pos', Upcoming: 'out' };
    const kAmt = (v) => P.inr(v); // 25 Nov rule: amounts read ₹13.5 K, so the Figma ₹13.5k follows the app-wide format
    void stepper; // 1 Dec user ("looks so wrong visually"): the weekly payout summary (CM-50) as one plain table · period, dates, amount, status, then the month's total
    P.S.in2per = per;
    return `<section class="cc5 in2-cyc in2-cyc5 tcard" id="in2-cyc">${head(`${esc(cy.l)} payouts`, '')}
      <div class="in2-pol">${per.map((x, i) => { const t = x.m ? x.l : x.d; const sub = x.m ? x.d : x.l; /* 23 Dec user (Figma 421:5410): one card per period · dates on top, week below, status tag, amount */
        return `<div class="in2-po${x.v == null ? '' : ' click'}" ${x.v == null ? '' : `role="button" tabindex="0" data-act="modal" data-n="in2Wk" data-i="${i}"`}><div class="in2-pot"><b>${esc(t)}</b><span>${esc(sub)}</span></div>${P.badge(x.st, pst[x.st], true)}<b class="num in2-poa">${x.v == null ? '<span class="muted">-</span>' : kAmt(x.v)}</b></div>`; }).join('')}
        <div class="in2-po in2-potot"><div class="in2-pot"><b>Total so far</b><span>Paid with December payroll · W${w.no + 1} to W${w.no + 3} (16 to 30 Nov) still to come</span></div><b class="num in2-poa">${kAmt(per.reduce((a, x) => a + (x.v || 0), 0))}</b></div></div></section>`;
  }
  // C · AI payout intelligence as cards, largest ₹ first
  function payAi(cy, ses, rows) {
    const out = []; const k = (v) => (v >= 1000 ? '₹' + (v / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : P.inr(v));
    const mr = rows.filter((r) => r.risk); if (mr.length) out.push({ amt: P.sum(mr, 'risk'), crit: 1, h: `${k(P.sum(mr, 'risk'))} may be held on 1 Dec`, b: `${mr.length} SEs are pacing below the November monthly gate.`, a: 'Review SEs', attrs: `data-act="go" data-href="${href('earnings', { v: 'm-risk' })}"` });
    const od = openDisc().sort((a, b) => (b.due === 'Today') - (a.due === 'Today') || b.amount - a.amount); if (od.length) { const today = od.filter((x) => x.due === 'Today').length; out.push({ amt: P.sum(od, 'amount') * 3, h: `${od.length} discrepancies block confirmation`, b: `${k(P.sum(od, 'amount'))} in dispute${today ? ` · ${today} due today` : ''} · start with ${esc(od[0].id)} (${esc(D.seById[od[0].se].name.split(' ')[0])}).`, a: 'Investigate', attrs: `data-act="drawer" data-n="discrepancy" data-id="${od[0].id}"` }); }
    const fw = rows.filter((r) => r.ded); if (fw.length) out.push({ amt: P.sum(fw, 'ded'), h: `${k(P.sum(fw, 'ded'))} fair-workday deductions`, b: `${fw.length} SEs had too few days with ${P.cfg('fair_workday_orders')}+ orders — check leave or closures.`, a: 'Review SEs', attrs: `data-act="go" data-href="${href('earnings', { v: 'fwd' })}"` });
    D.changeRequests.filter((c) => /With/.test(c.status) && !c.scheme).forEach((c) => { const m = /([\d,]+)/.exec(c.impact || ''); const amt = m ? +m[1].replace(/,/g, '') : 0; out.push({ amt, h: `Pending: ${esc(c.title)}`, b: `With ${esc(approver(c))} · changes payouts by ${esc(c.impact.split(' · ')[0])}.`, a: 'Review request', attrs: `data-act="drawer" data-n="in2Req" data-id="${c.id}"` }); });
    if (!out.length) return '';
    const list = out.sort((a, b) => (b.crit ? 1 : 0) - (a.crit ? 1 : 0) || b.amt - a.amt).slice(0, 4);
    return `<section class="cx-aid in2-ai in2-pai"><div class="cx-aid-h">${sm('sparkle', 16)}<div class="t"><b>Payouts to act on</b> · what needs you before settlement on 1 Dec</div></div><div class="cx-aid-g">${list.map((x) => `<div class="cx-aic"><div class="h"><b>${x.h}</b></div><p>${x.b}</p><div class="f"><button type="button" class="btn xs" ${x.attrs}>${esc(x.a)}${sm('right', 12)}</button></div></div>`).join('')}</div></section>`;
  }
  // D · Simplified payout table; full breakdown opens in the drawer
  function payTable(cy, rows) {
    const ps = Q.ps || 'all'; const list = rows.filter((r) => ps === 'all' || r.st === ps);
    const tools = `<span class="in2-tr">${sel('ps', ps, [['all', 'All payout statuses'], ['Accruing', 'Accruing'], ['At risk', 'At risk']], 'Payout status')}</span>`;
    return `<div id="in2-paytbl">${P.table({ id: 'in2-pay-' + cy.id, title: '', rows: list, noun: 'SEs', pageSize: 10, noCols: 1, tools, search: (r) => r.name + ' ' + r.id, ph: 'Search SE', sort: { k: 'accr', d: -1 }, rowAct: { act: 'drawer', args: (r) => ({ n: 'in2Pay', id: r.id, cy: cy.id }) },
      cols: [
        { k: 'name', l: 'SE', r: (r) => `<div class="in2-se">${P.av(r.s.name, r.s.photo, 'sm')}<span><b>${esc(r.s.name)}</b><em>${esc(P.storeName(r.s.store))} · ${esc(CITY[r.s.city] || r.s.city)}</em></span></div>` },
        { k: 'accr', l: 'Accrued earnings', num: 1, r: (r) => `<b class="num">${P.inr(r.accr)}</b>` },
        { k: 'risk', l: 'Earnings at risk', num: 1, r: (r) => (r.risk ? `<span class="neg">${P.inr(r.risk)}</span>` : '<span class="muted">—</span>') },
        { k: 'pay', l: 'Expected payable', num: 1, r: (r) => `<b class="num">${P.inr(r.pay)}</b>` },
        { k: 'st', l: 'Payout status', r: (r) => `<span class="badge ${PST[r.st]}">${r.st}</span>` },
      ] })}</div>`;
  }
  P.drawers.in2Pay = (a) => {
    const s = D.seById[a.id] || ses0()[0]; const cy = CYC[a.cy] || CYC.nov; const r = payRow(s, cy.id); const e = earn(s); const m = e.m;
    const line = (l, v, cls) => `<div class="${cls || ''}"><span>${l}</span><b class="num">${v}</b></div>`;
    const hist = cy.id === 'nov' ? [{ t: '1 Nov', h: `<b>W44 (1 Nov share) confirmed</b> · ${P.inr(r10(s.lastPayout * 0.96 / 7))}`, c: 'g' }, { t: '9 Nov', h: `<b>W45 confirmed</b> · ${P.inr(s.lastPayout)}`, c: 'g' }, { t: 'Now', h: `<b>W46 accruing</b> · ${P.inr(e.week.core)} provisional` }, { t: '7 Nov', h: `<b>October paid</b> · ${P.inr(s.lmPayout)}`, c: 'g' }]
      : [{ t: '5 Nov', h: `<b>October confirmed</b> · ${P.inr(r.conf)}`, c: 'g' }, { t: '7 Nov', h: `<b>October paid</b> · ${P.inr(r.paid)}`, c: 'g' }];
    D.discrepancies.filter((x) => x.se === s.id).forEach((x) => hist.push({ t: x.raised, h: `<b>${esc(x.id)}</b> · ${esc(x.type)} · ${P.inr(x.amount)} · ${esc(x.status)}`, c: x.status === 'Resolved' ? 'g' : 'o' }));
    return {
      title: esc(s.name) + ' · ' + esc(cy.l), sub: `${esc(P.storeName(s.store))} · ${s.id} · payout ${cy.st.toLowerCase()}`, wide: true,
      body: `<i class="in2-mk"></i><div class="row wrap"><span class="badge ${PST[r.st]}">${r.st}</span>${P.cohort(s.cohort)}</div>
        <div><div class="sec-t">Financial breakdown</div><div class="in2-fin">${line('Core incentives', P.inr(r.core))}${line('Performance drives', P.inr(r.drive))}${line('Product campaigns', P.inr(r.prod))}${r.adj ? line('Approved adjustments', '+' + P.inr(r.adj), 'pos') : ''}${r.ded ? line('Fair-workday deduction (already netted)', '−' + P.inr(r.ded), 'neg sub') : ''}${line('Accrued earnings', P.inr(r.accr), 'tot')}${line('Earnings at risk', r.risk ? '−' + P.inr(r.risk) : '—', r.risk ? 'neg' : '')}${line(cy.id === 'nov' ? 'Expected payable' : 'Payable', P.inr(r.pay), 'tot')}${line('Confirmed so far', P.inr(r.conf))}${line('Paid', P.inr(r.paid))}</div></div>
        ${cy.id === 'nov' ? `<div><div class="sec-t">Gate conditions</div>${P.kvList([['Weekly gate · ' + esc(WL().split(' · ')[0]), s.cohort === 'None' ? 'No target' : `${GL.w[s.gate]} · ${P.pct(s.gatePct)} of ${P.pct(P.gateNeed(s))} needed — unlocks that week’s Core payout`], ['Monthly gate · November', m ? `${GL.m[mState(s)]} · ${esc(m.label)} · ${m.pct >= 1 ? 'met' : esc(m.left)} — must be met to pay November` : 'Not applicable']])}</div>` : ''}
        <div><div class="sec-t">Settlement history</div>${P.timeline(hist)}</div>
        <div class="note">${P.ic('info').replace('<svg ', '<svg style="width:13px;height:13px" ')} Accrued − earnings at risk = expected payable. Provisional amounts can change until each week closes. Earned incentives stay with the SE if a customer is reassigned.</div>`,
      foot: `<button class="btn" data-act="call" data-se="${s.id}">${sm('phone', 14)}Call SE</button><button class="btn" data-act="modal" data-n="discrepancyNew" data-se="${s.id}">${sm('flag', 14)}Log a dispute</button><span class="sp"></span><button class="btn primary" data-act="drawer" data-n="in2SE" data-id="${s.id}">Incentive details</button>`,
    };
  };
  // E · Requires your attention: tabs for Discrepancies · Requests & approvals · History; table and CTA follow the tab
  const discNext = (x) => (x.status === 'Escalated' ? `With ${x.owner}` : /Resolved|Rejected/.test(x.status) ? 'Closed' : x.amount > 500 ? 'Escalate' : 'Decide');
  function attention() {
    const at = ['disc', 'req'].includes(Q.at) ? Q.at : 'disc';
    const all = D.discrepancies.filter((x) => P.seOK(D.seById[x.se])); const open = all.filter((x) => !/Resolved|Rejected/.test(x.status)); const today = open.filter((x) => x.due === 'Today').length;
    const reqOpen = D.changeRequests.filter((c) => /With|Draft/.test(c.status)); const drafts = reqOpen.filter((c) => c.status === 'Draft').length;
    const tabs = [['disc', 'Payout disputes', open.length, today ? 'crit' : ''], ['req', 'Requests & approvals', reqOpen.length, '']];
    const tabH = `<nav class="tabs in2-atabs" role="tablist">${tabs.map(([k, l, n, tone]) => `<a role="tab" class="${at === k ? 'on' : ''}" href="${href('payouts', Object.assign({}, Q, { tab: 'payouts', at: k === 'disc' ? null : k }))}" data-act="in2At" data-v="${k}">${l}${n ? `<span class="tc ${tone}">${n}</span>` : ''}</a>`).join('')}</nav>`;
    const cta = at === 'disc' ? `<button type="button" class="btn primary" data-act="modal" data-n="discrepancyNew">${sm('plus', 14)}Log a dispute</button>`
      : at === 'req' ? `<button type="button" class="btn" data-act="modal" data-n="changeRequest">${sm('edit', 14)}Request scheme change</button>` : ''; // Propose a drive lives on the tab row
    const sum = [today ? `<b class="neg">${today} case${today === 1 ? '' : 's'} due today</b>` : '', open.length ? `${open.length} open payout disputes (${P.inr(P.sum(open, 'amount'))})` : '', reqOpen.length ? `${reqOpen.length - drafts} requests awaiting a decision${drafts ? `, ${drafts} draft${drafts === 1 ? '' : 's'} to submit` : ''}` : ''].filter(Boolean).join(' · ');
    let body = '';
    if (at === 'disc') {
      const ds = 'open';
      const rows = all.filter((x) => (ds === 'open' ? !/Resolved|Rejected/.test(x.status) : ds === 'all' || x.status === ds));
      const pri = (x) => (/Resolved|Rejected/.test(x.status) ? 3 : x.status === 'Escalated' ? 1 : 0) * 1e6 - (x.due === 'Today' ? 5e5 : 0) - x.amount;
      body = P.table({ id: 'in2-adisc', title: '', rows, noun: 'cases', pageSize: 10, noCols: 1, bar: false, export: false, sort: { k: 'pri', d: 1 }, rowAct: { act: 'drawer', args: (x) => ({ n: 'discrepancy', id: x.id }) }, empty: P.empty('No discrepancies', 'Nothing matches this filter.', 'check'),
        cols: [
          { k: 'pri', l: 'Case / issue', v: pri, r: (x) => `<div class="in2-nm"><b>${esc(x.id)}</b><em>${esc(x.type)}</em></div>` },
          { k: 'se', l: 'Affected SE', v: (x) => D.seById[x.se].name, r: (x) => esc(D.seById[x.se].name) },
          { k: 'amount', l: 'Amount', num: 1, r: (x) => P.inr(x.amount) },
          { k: 'status', l: 'Status', r: (x) => `${P.badge(x.status, DTONE[x.status])}${x.due === 'Today' ? '<small class="in2-due">Due today</small>' : ''}` },
          { k: 'owner', l: 'Owner' },
          { k: 'act', l: 'Action', nosort: 1, r: (x) => (x.status === 'Escalated' ? `<span class="muted small">With ${esc(x.owner)}</span>` : `<button type="button" class="btn sm" data-act="drawer" data-n="discrepancy" data-id="${x.id}">${esc(discNext(x))}</button>`) },
        ] });
    } else if (at === 'req') {
      const rs = 'open'; const rows = D.changeRequests.filter((c) => (rs === 'open' ? /With|Draft/.test(c.status) : rs === 'all' || c.status === rs));
      const pri = (c) => (c.status === 'Draft' ? 1 : /With/.test(c.status) ? 0 : 2);
      body = P.table({ id: 'in2-areq', title: '', rows, noun: 'requests', pageSize: 10, noCols: 1, bar: false, export: false, sort: { k: 'pri', d: 1 }, rowAct: { act: 'drawer', args: (c) => ({ n: 'in2Req', id: c.id }) }, empty: P.empty('No requests', 'Nothing matches this filter.', 'check'),
        cols: [
          { k: 'pri', l: 'Request', v: pri, r: (c) => `<div class="in2-nm"><b>${esc(c.title)}</b><em>${rType(c)}</em></div>` },
          { k: 'impact', l: 'Est. financial impact', r: (c) => `<span class="small in2-imp">${esc(c.impact)}</span>` },
          { k: 'appr', l: 'Current approver', v: approver, r: (c) => esc(approver(c)) },
          { k: 'status', l: 'Status', r: (c) => P.badge(c.status, RT[c.status]) },
          { k: 'act', l: 'Action', nosort: 1, r: (c) => `<button type="button" class="btn sm" data-act="drawer" data-n="in2Req" data-id="${c.id}">${c.status === 'Draft' ? 'Submit' : 'View'}</button>` },
        ] });
    } else {
      const items = [];
      D.changeRequests.forEach((c) => c.history.forEach((h) => items.push({ t: h.at, h: `<b>${esc(c.id)}</b> · ${esc(h.note)} <span class="muted">by ${esc(h.by)}</span><div class="small muted">${esc(c.title)}</div>`, c: /Reject/.test(h.note) ? 'r' : /Approv/.test(h.note) ? 'g' : '' })));
      D.discrepancies.forEach((x) => (x.notes || []).forEach((n) => items.push({ t: n.at, h: `<b>${esc(x.id)}</b> · ${esc(n.note)} <span class="muted">by ${esc(n.by)}</span>`, c: n.c })));
      const ses = ses0();
      body = `<div class="in2-hg"><div><div class="sec-t">Decisions & requests</div>${items.length ? P.timeline(items.slice(0, 16)) : P.empty('No history yet')}</div>
        <div><div class="sec-t">Payout cycles</div><div class="in2-hl">${Object.values(CYC).map((c) => { const rows = ses.map((s) => payRow(s, c.id)); return `<button type="button" class="li" data-act="drawer" data-n="in2Hist"><div class="lm"><div class="lt">${esc(c.l)}</div><div class="ls">${esc(c.r)} · ${rows.filter((r) => r.accr > 0).length} SEs</div></div><b class="num">${P.inr(P.sum(rows, 'accr'))}</b><span class="badge ${PST[c.st]}">${c.st}</span></button>`; }).join('')}</div>
        <div class="sec-t mt16">Scheme versions</div><div class="in2-hl">${SC().filter((x) => x.status !== 'Draft').slice(0, 8).map((x) => `<button type="button" class="li" data-act="drawer" data-n="in2Scheme" data-id="${x.id}"><div class="lm"><div class="lt">${esc(x.name)}</div><div class="ls">${CAT[x.cat]} · ${esc(x.status)}</div></div>${P.badge(x.ver, 'out')}</button>`).join('')}</div></div></div>`;
    }
    void sum; // 1 Dec user: no subtitle; history opens from its own button
    return `<section class="cc5 in2-att" id="in2-att">${head('Needs your attention', '', `<div class="in2-acta"><button type="button" class="btn" data-act="drawer" data-n="in2Hist">${sm('clock', 14)}History</button>${cta}</div>`)}${tabH}${body}</section>`;
  }
  P.A.in2At = (d) => nav({ at: d.v === 'disc' ? null : d.v });
  const DTONE = { Open: 'crit', 'Under review': 'warn', Escalated: 'info', Resolved: 'pos', Rejected: 'out' };
  const CHAIN = ['Manager', 'VP']; /* 21 Dec: two levels only, CM then VP */
  const stage = (c) => (c.status === 'Draft' ? 0 : /VP/.test(c.status) ? 1 : c.status === 'Approved' ? 2 : -1);
  const RT = { Draft: '', 'With VP': 'warn', 'With VP of Sales': 'warn', Approved: 'pos', Rejected: 'crit', Withdrawn: 'out' };
  const approver = (c) => (c.status === 'Draft' ? 'You' : /VP/.test(c.status) ? D.manager.vp.name : '—');
  const nextAct = (c) => (c.status === 'Draft' ? 'Submit' : /With/.test(c.status) ? (c.by === D.manager.name ? 'Awaiting decision' : 'Track') : c.status === 'Approved' ? (c.scheme ? 'Live' : 'Applied') : '—');
  const rType = (c) => (c.kind === 'drive' ? 'Drive proposal' : c.kind === 'prod' ? 'Product campaign proposal' : 'Scheme change');
  const rArea = (c) => { const sc = c.scheme && scById(c.scheme); if (!sc) return c.area || 'All SEs · scheme-wide'; return `${sc.elig.l} · ${ses0().filter((s) => eligOK(sc, s)).length} SEs`; };
  /* 24 Dec user: the request side sheet is built from the Figma side sheet parts (Final · Side sheets), like the payout dispute:
     ID | title, type | created; Request summary (cost, status tag, who it is with); Details; Reason; History; decision buttons in the footer.
     No CM → VP → Live strip and no Next action row (History and the footer already say both). */
  P.drawers.in2Req = (a) => {
    const c = D.changeRequests.find((x) => x.id === a.id) || D.changeRequests[0]; const sc = c.scheme && scById(c.scheme);
    const mine = c.by === D.manager.name; const vp = esc(D.manager.reportsTo.name) + ' (VP)';
    const who = (by) => (by === D.manager.name ? 'you' : esc(by) + (by === D.manager.reportsTo.name || by === D.manager.vp.name ? ' (VP)' : ''));
    const tag = (t, tone) => `<span class="dc-tag ${tone}">${esc(t)}</span>`;
    const ST = { Draft: ['Draft', 'grey'], 'With VP': ['With VP', 'blue'], 'With VP of Sales': ['With VP', 'blue'], Approved: ['Approved', 'green'], Rejected: ['Rejected', 'red'], Withdrawn: ['Withdrawn', 'grey'] }[c.status] || [c.status, 'grey'];
    const side = c.status === 'Draft' ? `Goes to ${vp} when you submit` : /With/.test(c.status) ? `Waiting on ${vp}` : '';
    const amt = (String(c.impact || '').match(/[+−-]?₹[\d,]+/) || [''])[0];
    const card = (title, inner, cls = '') => `<section class="dc-sec"><div class="dc-st">${title}</div><div class="dc-card ${cls}">${inner}</div></section>`;
    const row = (l, v) => `<div class="dc-kv"><span>${l}</span><b>${v}</b></div>`;
    const area = c.area || (sc ? `${sc.elig.l} · ${ses0().filter((x) => eligOK(sc, x)).length} SEs` : '');
    const det = [area ? row('Applies to', esc(area)) : '', row('Cost', (() => { /* 24 Dec user: the SEs are in Applies to, so Cost doesn't repeat them */ const t = String(c.impact || '').replace(/\s*·\s*(\d+|all)\s+SEs\b/gi, '').replace(/\best\.\s*/g, ''); return /\bcap\b/.test(t) ? 'Up to ' + esc(t.replace(/\s*cap\b/, '').replace(/^\+/, '')) : esc(t) + ' · estimate'; })()), sc ? row('Scheme', `<button type="button" class="linkbtn" data-act="drawer" data-n="in2Scheme" data-id="${sc.id}">${esc(sc.name)}</button> · ${esc(sc.from)} to ${esc(sc.to)}`) : ''].join('');
    const hk = (n) => (/Reject/.test(n) ? 'r' : /Approv|Activated/.test(n) ? 'g' : /Submit/.test(n) ? 'b' : 'n');
    const hl = (h) => { const [head, ...rest] = String(h.note).split(/\s+[—·-]\s+/); const t = /Draft/.test(head) ? `Draft saved by ${who(h.by)}` : /Submit/.test(head) ? `Sent to ${vp} by ${who(h.by)}` : `${head} by ${who(h.by)}`; return [t, rest.join(' · ')]; };
    const hist = `<ol class="dc-tl">${c.history.map((h) => { const [t, sub] = hl(h); return `<li class="${hk(h.note)}"><i></i><div><p><b>${t}</b><time>${esc(h.at)}</time></p>${sub ? `<span>${esc(sub)}</span>` : ''}</div></li>`; }).join('')}</ol>`;
    const foot = c.status === 'Draft' ? `${sc ? `<button class="btn fg" data-act="in2Propose" data-from="${sc.id}">Edit</button>` : ''}<span class="sp"></span><button class="btn fg danger" data-act="in2Cr" data-id="${c.id}" data-d="delete">Discard</button><button class="btn fg primary" data-act="in2Cr" data-id="${c.id}" data-d="submit">${sm('send', 14)}Submit</button>`
      : c.status === 'With VP' ? `${mine ? `<button class="btn fg" data-act="in2Cr" data-id="${c.id}" data-d="withdraw">Withdraw</button>` : ''}<span class="sp"></span><button class="btn fg" data-act="in2Cr" data-id="${c.id}" data-d="reject" title="Simulates the VP's decision">Mark rejected (demo)</button><button class="btn fg" data-act="in2Cr" data-id="${c.id}" data-d="nhok" title="Simulates the VP's decision">Mark approved (demo)</button>`
      : c.status === 'With VP of Sales' ? `<span class="sp"></span><button class="btn fg" data-act="in2Cr" data-id="${c.id}" data-d="vpok" title="Simulates the VP's decision">Mark approved (demo)</button>`
      : sc ? `<span class="sp"></span><button class="btn fg" data-act="drawer" data-n="in2Scheme" data-id="${sc.id}">View scheme</button>` : '';
    return {
      title: `${esc(c.id)}<span class="dc-pipe" aria-hidden="true"></span>${esc(c.title)}`,
      sub: `<span class="dc-sub">${rType(c)}<span class="dc-pipe" aria-hidden="true"></span>Created ${mine ? '' : 'by ' + esc(c.by) + ' '}${esc(c.at)}</span>`,
      body: `<div class="dc2">
        ${card('Request summary', `${amt ? `<b class="dc-amt">${esc(amt)}</b>` : ''}${tag(ST[0], ST[1])}<span class="sp"></span>${side ? `<span class="dc-own">${side}</span>` : ''}`, 'dc-row')}
        ${card('Details', det)}
        ${card('Reason', `<p class="dc-q">${esc(c.reason)}</p>`)}
        ${card('History', hist)}
      </div>`,
      foot,
    };
  };
  P.A.in2Cr = (d) => {
    const c = D.changeRequests.find((x) => x.id === d.id); if (!c) return; const sc = c.scheme && scById(c.scheme);
    const h = (by, note) => c.history.push({ at: '10 Nov', by, note }); const big = sc && (sc.budget || 0) > 25000;
    if (d.d === 'submit') { c.status = 'With VP'; h(D.manager.name, 'Submitted'); if (sc) { sc.status = 'Pending approval'; sc.appr.push({ at: '10 Nov', by: D.manager.name, note: 'Submitted for approval' }); } P.toast('Sent to ' + esc(D.manager.reportsTo.name)); }
    if (d.d === 'withdraw') { c.status = 'Withdrawn'; h(D.manager.name, 'Withdrawn'); if (sc) sc.status = 'Withdrawn'; P.toast('Request withdrawn'); }
    if (d.d === 'delete') { D.changeRequests.splice(D.changeRequests.indexOf(c), 1); if (sc && sc.status === 'Draft') SC().splice(SC().indexOf(sc), 1); P.S.drawer = null; P.toast('Draft discarded'); }
    if (d.d === 'reject') { c.status = 'Rejected'; h(D.manager.reportsTo.name, 'Rejected · budget better used in December'); if (sc) { sc.status = 'Rejected'; sc.appr.push({ at: '10 Nov', by: D.manager.reportsTo.name, note: 'Rejected' }); } P.toast('Marked rejected (demo)'); }
    const activate = () => { c.status = 'Approved'; if (sc) { sc.status = 'Active'; sc.ver = 'v1.0'; sc.appr.push({ at: '10 Nov', by: big ? D.manager.vp.name : D.manager.reportsTo.name, note: 'Approved' }, { at: '10 Nov', by: 'System', note: 'Activated' }); } };
    if (d.d === 'nhok') { if (sc) { h(D.manager.reportsTo.name, 'Approved'); activate(); P.toast('Approved and activated (demo) — now in Active schemes', { link: ['View', href('schemes', { st: 'Active' })] }); } else { c.status = 'Approved'; h(D.manager.reportsTo.name, 'Approved'); P.toast('Approved by the VP (demo)'); } }
    if (d.d === 'vpok') { h(D.manager.vp.name, 'Approved'); activate(); P.toast('Approved by VP of Sales (demo)'); }
    P.log('Request ' + c.id + ' · ' + d.d);
  };
  P.drawers.in2Hist = () => {
    const items = [];
    D.changeRequests.forEach((c) => c.history.forEach((h) => items.push({ t: h.at, h: `<b>${esc(c.id)}</b> · ${esc(h.note)} <span class="muted">by ${esc(h.by)}</span><div class="small muted">${esc(c.title)}</div>`, c: /Reject/.test(h.note) ? 'r' : /Approv/.test(h.note) ? 'g' : '' })));
    D.discrepancies.forEach((x) => (x.notes || []).forEach((n) => items.push({ t: n.at, h: `<b>${esc(x.id)}</b> · ${esc(n.note)} <span class="muted">by ${esc(n.by)}</span>`, c: n.c })));
    const aud = D.audit.filter((a) => /discrep|scheme|CR-|drive|change request|gate|incentive/i.test(a.what)).slice(0, 12).map((a) => ({ t: a.at, h: `<b>${esc(a.what)}</b> <span class="muted">by ${esc(a.by)}</span>` }));
    const ses = ses0();
    return {
      title: 'Incentive history', sub: 'Payout cycles, decisions, requests and scheme versions', wide: true,
      body: `<i class="in2-mk"></i><div><div class="sec-t">Payout cycles</div><div class="in2-hl">${Object.values(CYC).map((c) => { const rows = ses.map((s) => payRow(s, c.id)); return `<a class="li" href="${href('payouts', { cy: c.id === 'nov' ? null : c.id })}" data-act="close" data-w="drawer"><div class="lm"><div class="lt">${esc(c.l)}</div><div class="ls">${esc(c.r)} · ${rows.filter((r) => r.accr > 0).length} SEs</div></div><b class="num">${P.inr(P.sum(rows, 'accr'))}</b><span class="badge ${PST[c.st]}">${c.st}</span></a>`; }).join('')}</div></div>
        <div><div class="sec-t">Decisions & requests</div>${items.length + aud.length ? P.timeline(aud.concat(items).slice(0, 30)) : P.empty('No history yet')}</div>
        <div><div class="sec-t">Scheme versions</div><div class="in2-hl">${SC().filter((x) => x.status !== 'Draft').map((x) => `<button type="button" class="li" data-act="drawer" data-n="in2Scheme" data-id="${x.id}"><div class="lm"><div class="lt">${esc(x.name)}</div><div class="ls">${CAT[x.cat]} · ${esc(x.status)}</div></div>${P.badge(x.ver, 'out')}</button>`).join('')}</div></div>`,
      foot: '<span class="sp"></span><button class="btn" data-act="close" data-w="drawer">Close</button>',
    };
  };
  P.A.in2Scroll = (d) => { const el = typeof document !== 'undefined' && document.getElementById(d.to); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return false; };

  /* ================= CSS ================= */
  P.css && P.css(`
.r-command .c5-row>.s7{grid-column:span 7}.r-command .c5-row>.s5{grid-column:span 5}
@media (max-width:1100px){.r-command .c5-row>.s7,.r-command .c5-row>.s5{grid-column:1/-1}}
.in2 .c5-row{margin-top:16px}
.in2 .in2-kpis{margin-top:16px}
.in2-of{font-size:15px;font-weight:500;color:#8a93a8}
.in2-pl{font-size:12px;color:#6b7385}
.in2-ai{margin:16px 0 0}
.in2-seg{display:inline-flex;gap:2px;background:#f1f3f8;border-radius:9px;padding:3px}
.in2-seg a{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:7px;font-size:12.5px;font-weight:600;color:#5b6478;text-decoration:none;white-space:nowrap}
.in2-seg a.on{background:#fff;color:#111a33;box-shadow:0 1px 2px rgba(16,24,40,.1)}
.in2-seg a em{font-style:normal;font-size:11px;font-weight:700;background:#e6e9f0;color:#333d55;border-radius:99px;padding:0 6px;line-height:17px}
.in2-seg.lg{margin:16px 0 4px}.in2-seg.lg a{padding:7px 14px;font-size:13px}
.in2-gts{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:4px}
.in2-gt{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:10px;border:1px solid #e6e9f0;text-decoration:none;color:inherit;border-left:3px solid #17895c}
.in2-gt.atrisk{border-left-color:#e8833a}.in2-gt.locked{border-left-color:#d2564b}
.in2-gt:hover{background:#f8f9fc}
.in2-gt b{font-size:20px;font-weight:650;color:#111a33;line-height:1.2}.in2-gt span{font-size:12.5px;color:#333d55;font-weight:500}.in2-gt em{font-style:normal;font-size:11.5px;color:#8a93a8}
.in2-coh{display:flex;flex-direction:column;gap:10px;margin-top:16px}
.in2-cr{display:grid;grid-template-columns:130px 1fr 92px;align-items:center;gap:12px}
.in2-cr .l{display:flex;align-items:center;gap:8px;font-size:13px}.in2-cr .l em{font-style:normal;color:#8a93a8;font-size:12px}
.in2-cr .r{text-align:right;font-size:13px;font-weight:600;color:#111a33}.in2-cr .r em{font-style:normal;font-weight:400;font-size:11.5px;color:#8a93a8}
.in2-cr .r.neg{color:var(--red,#c8423b)}
.in2-sb{display:flex;height:22px;border-radius:6px;overflow:hidden;gap:2px;background:#f1f3f8}
.in2-sb a{display:flex;align-items:center;justify-content:center;color:#fff;font-size:11.5px;font-weight:600;text-decoration:none;min-width:18px}
.in2-sb a:hover{filter:brightness(1.08)}
.in2-sb.lg{height:14px;border-radius:7px;margin:12px 0 4px}
.in2-sb0{flex:1}
.in2-leg{display:flex;flex-wrap:wrap;gap:14px;margin-top:14px;font-size:12px;color:#5b6478;align-items:center}
.in2-leg>span{display:inline-flex;align-items:center;gap:6px}.in2-leg i{width:8px;height:8px;border-radius:2px;display:inline-block}
.in2-oth{margin-left:auto}
.in2-tot{display:flex;align-items:baseline;gap:8px;margin-top:4px}.in2-tot b{font-size:24px;font-weight:650;color:#111a33}.in2-tot span{font-size:12.5px;color:#6b7385}
.in2-cl{display:flex;flex-direction:column;margin-top:8px}
.in2-cl a{display:grid;grid-template-columns:10px 1fr auto 48px;align-items:center;gap:10px;padding:9px 0;border-top:1px solid #eef0f5;text-decoration:none;color:#333d55;font-size:13px}
.in2-cl a:first-child{border-top:0}.in2-cl a:hover span{text-decoration:underline}
.in2-cl i{width:10px;height:10px;border-radius:3px}.in2-cl b{color:#111a33;font-weight:600}.in2-cl em{font-style:normal;text-align:right;color:#6b7385;font-size:12.5px}
.in2-drv{margin-top:16px}
.in2-drg{display:grid;grid-template-columns:minmax(0,260px) 1fr;gap:16px;align-items:start}
.in2-dst{display:grid;grid-template-columns:1fr;gap:8px}
.in2-dst.four{grid-template-columns:repeat(4,minmax(110px,1fr));gap:10px}
.in2-ds{display:flex;align-items:baseline;gap:10px;padding:10px 12px;border-radius:10px;border:1px solid #e6e9f0;text-decoration:none;color:#333d55;border-left:3px solid #c3c9d6}
.in2-ds.pos{border-left-color:#17895c}.in2-ds.warn{border-left-color:#e8833a}.in2-ds.crit{border-left-color:#d2564b}
.in2-ds.on{background:#f3f5fa;box-shadow:inset 0 0 0 1px #c9d0e0}
.in2-ds:hover{background:#f8f9fc}
.in2-ds b{font-size:18px;font-weight:650;color:#111a33}.in2-ds span{font-size:12.5px}
.in2-drl{display:flex;flex-direction:column;border:1px solid #e6e9f0;border-radius:10px;overflow:hidden}
.in2-dr{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) auto;gap:16px;align-items:center;padding:12px 14px;border:0;border-top:1px solid #eef0f5;background:#fff;text-align:left;font:inherit;cursor:pointer}
.in2-dr:first-child{border-top:0}.in2-dr:hover{background:#f8f9fc}.in2-dr:hover .m b{text-decoration:underline}
.in2-dr .m,.in2-dr .p{display:flex;flex-direction:column;gap:4px;min-width:0}
.in2-dr .m b{font-size:13.5px;font-weight:600;color:#111a33}.in2-dr em{font-style:normal;font-size:12px;color:#6b7385;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.in2-emp{display:flex;align-items:center;gap:10px;padding:14px;font-size:13px;color:#5b6478}
.in2-bar{display:flex;align-items:center;gap:10px;margin:16px 0 12px;flex-wrap:wrap}
.in2-sbh+.in2-sbf{margin-top:0}.in2-sbh+.tbl-wrap{margin-top:0!important}.in2-sbh+.tbl-wrap>.tbar{padding-top:0!important}
.in2-cat{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:#333d55;white-space:nowrap}.in2-cat i{width:8px;height:8px;border-radius:2px}
.in2-nm{display:flex;flex-direction:column;gap:2px;min-width:0}.in2-nm b{font-weight:600;color:#111a33;font-size:13px}.in2-nm em{font-style:normal;font-size:12px;color:#6b7385;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:220px}
#tbl-in2-sch td,#tbl-in2-sch th{padding-left:10px;padding-right:10px}
#tbl-in2-sch .in2-pc{min-width:0;width:175px}#tbl-in2-sch .in2-pc em{white-space:normal}#tbl-in2-sch .in2-nm em{max-width:190px}
.in2-pc,.in2-gc{display:flex;flex-direction:column;gap:4px;min-width:130px}.in2-pc em,.in2-gc em{font-style:normal;font-size:12px;color:#5b6478;white-space:nowrap}
.in2-gc em b{font-weight:600;color:#333d55}.in2-gc em b.neg{color:var(--red,#c8423b)}.in2-gc em b.warn-t{color:#c4661f}.in2-gc em b.pos-t{color:#17895c}
.in2-se{display:flex;align-items:center;gap:10px;min-width:0}.in2-se span{display:flex;flex-direction:column;min-width:0}.in2-se b{font-weight:600;color:#111a33;font-size:13px}.in2-se em{font-style:normal;font-size:12px;color:#6b7385;white-space:nowrap}
.in2-amt{display:flex;flex-direction:column;align-items:flex-end;gap:1px}.in2-amt em{font-style:normal;font-size:11.5px;color:#8a93a8}.in2-amt em.neg{color:var(--red,#c8423b)}
.in2-nx{display:flex;align-items:center;gap:8px;max-width:230px;font-size:12.5px;color:#333d55}.in2-nx span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.in2-k{flex:none;display:inline-flex;align-items:center;height:20px;padding:0 7px;border-radius:5px;font-size:11px;font-weight:600;white-space:nowrap}
.in2-k.warn{background:#fdf0e4;color:#a65a14}.in2-k.info{background:#e9effb;color:#163a7f}.in2-k.prod{background:#f3edfd;color:#5b3fc4}
.in2-chip{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 10px;border-radius:8px;border:1px solid #dfe3ec;background:#fff;font:inherit;font-size:12.5px;cursor:pointer}
.in2-push{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:16px 0 0;padding:10px 14px;border-radius:12px;background:var(--ai-fill) padding-box,linear-gradient(110deg,#d9cdf7,#f3dfb0) border-box;border:1.5px solid transparent;font-size:13px}
.in2-push>svg{color:#6d4fe0}
.in2-pk{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border-radius:7px;border:1px solid #e3dbf7;background:rgba(255,255,255,.85);text-decoration:none;color:#333d55;font-size:12.5px;font-weight:500}
.in2-pk em{font-style:normal;font-weight:700;color:#111a33}.in2-pk.on{background:#fff;border-color:#9a83ea;color:#3f2fa8}
.in2 .tbl-wrap{margin-top:12px}
.in2-dk{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}
/* 23 Nov: drive / scheme panel aligned to the Nudges panel (Command Centre system): sections split by hairlines, tiles label-first, regular-weight values */
.in2-dw{display:flex;flex-direction:column;gap:20px}
.in2-dw>section{display:flex;flex-direction:column;gap:10px;padding-top:20px;border-top:1px solid #f0f2f6}
.in2-dw .sec-t{margin:0!important;font-size:11.5px!important;font-weight:500!important;letter-spacing:.08em!important;color:#6d7794!important}.in2-dw .sec-t span{text-transform:none;letter-spacing:0;font-size:12px}
.in2-dch{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.in2-dpl{display:inline-flex;align-items:center;gap:6px;height:22px;padding:0 8px;border-radius:6px;border:1px solid #e3e7ef;background:#fafbfc;font-size:12px;font-weight:500;color:#4a5470;white-space:nowrap}.in2-dpl .in2-cat{font-size:12px;color:inherit;font-weight:500}
.in2-dw .in2-dk{grid-template-columns:repeat(3,minmax(0,1fr))}
.in2-dw .in2-dk>div{padding:12px;border:1px solid #eceef3;border-radius:6px;gap:2px}
.in2-dw .in2-dk>div>span{font-size:11.5px;color:#6d7794;line-height:1.35}
.in2-dw .in2-dk b{font-size:16px;font-weight:600;color:#14224a}.in2-dw .in2-dk b small,.in2-dw .in2-dk>div>small{font-size:12px;font-weight:400;color:#8a93ab;margin-left:2px}.in2-dw .in2-dk>div>small{margin-left:0}
.in2-dw .in2-dk .pos b{color:#0b7a47}.in2-dw .in2-dk .neg b{color:#c0322a}
.in2-dnote{display:flex;align-items:flex-start;gap:6px;font-size:12px;line-height:1.45;color:#6d7794}.in2-dnote svg{flex:0 0 auto;margin-top:2px}
.in2-dw .kv{grid-template-columns:150px minmax(0,1fr);gap:10px 16px;font-size:13.5px}
.in2-dw .kv dt{font-weight:400;color:#6d7794;font-size:13px}.in2-dw .kv dd{font-weight:400;color:#14224a;line-height:1.45}.in2-dw .kv dd b{font-weight:500}
.in2-dw .in2-ul{padding-left:16px}.in2-dw .in2-ul li{margin:0 0 4px}
.in2-dw .in2-prl{border-color:#eceef3;border-radius:8px}.in2-dw .in2-pr b{font-weight:500;color:#14224a}.in2-dw .in2-pr .v{font-weight:500;color:#14224a}
.in2-dk>div{border:1px solid #e6e9f0;border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:2px;min-width:0}
.in2-dk b{font-size:16px;font-weight:650;color:#111a33}.in2-dk span{font-size:12px;color:#6b7385;line-height:1.35}
.in2-dk .pos b{color:#17895c}.in2-dk .neg b{color:var(--red,#c8423b)}
.in2-aid-tag{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:#5b3fc4;background:#f3edfd;border-radius:6px;padding:4px 8px;align-self:flex-start}
.in2-sel-list{display:flex;flex-direction:column;border:1px solid #e6e9f0;border-radius:10px;max-height:330px;overflow:auto}
.in2-sl{display:grid;grid-template-columns:auto auto minmax(140px,.8fr) 1.4fr;align-items:center;gap:10px;padding:9px 12px;border-top:1px solid #eef0f5;cursor:pointer;font-size:12.5px}
.in2-sl:first-child{border-top:0}.in2-sl:hover{background:#f8f9fc}
.in2-sl:not(:has(input)){grid-template-columns:auto minmax(140px,.8fr) 1.4fr}
.in2-sl .n{display:flex;flex-direction:column;min-width:0}.in2-sl .n b{font-size:13px;color:#111a33;font-weight:600}.in2-sl .n em{font-style:normal;color:#6b7385;display:flex;gap:6px;align-items:center;white-space:nowrap}
.in2-sl .l{display:flex;align-items:center;gap:8px;color:#333d55;min-width:0}
.in2-sug{border-radius:10px;padding:12px 14px;background:var(--ai-fill) padding-box,linear-gradient(110deg,#d9cdf7,#f3dfb0) border-box;border:1.5px solid transparent;display:flex;flex-direction:column;gap:8px;align-items:flex-start;margin-top:10px}
.in2-sug p{margin:0;font-size:13px;color:#333d55;line-height:1.5}.in2-sug-h{display:flex;align-items:center;gap:6px;color:#5b3fc4;font-size:13px}
.in2-sug.sm{flex-direction:row;align-items:center;gap:8px;padding:8px 12px;font-size:12.5px;color:#333d55}.in2-sug.sm .linkbtn{margin-left:auto;font-weight:600}
.in2-ul{margin:0;padding-left:18px}.in2-ul li{margin:2px 0}
.in2-prl,.in2-spl{display:flex;flex-direction:column;border:1px solid #e6e9f0;border-radius:10px;overflow:hidden}
.in2-pr,.in2-sp{display:grid;grid-template-columns:auto minmax(0,1fr) 140px 76px;align-items:center;gap:10px;padding:9px 12px;border:0;border-top:1px solid #eef0f5;background:#fff;text-decoration:none;color:inherit;font:inherit;text-align:left;cursor:pointer}
.in2-sp{grid-template-columns:minmax(0,1fr) minmax(150px,1fr) 76px}
.in2-pr:first-child,.in2-sp:first-child{border-top:0}.in2-pr:hover,.in2-sp:hover{background:#f8f9fc}
.in2-pr .n,.in2-sp .t{display:flex;flex-direction:column;min-width:0}.in2-pr b,.in2-sp b{font-size:13px;font-weight:600;color:#111a33}.in2-pr em,.in2-sp em{font-style:normal;font-size:12px;color:#6b7385;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.in2-sp .b{display:flex;flex-direction:column;gap:4px;min-width:0}
.in2-pr .v,.in2-sp .v{text-align:right}
.in2-st3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.in2-st3>div{display:flex;flex-direction:column;gap:4px;align-items:flex-start;padding:10px 12px;border-radius:10px;background:#f8f9fc}
.in2-st3 b{font-size:16px;font-weight:650;color:#111a33}.in2-st3 em{font-style:normal;font-size:11.5px;color:#6b7385}
.in2-g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.in2-gb{border:1px solid #e6e9f0;border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:8px;border-top:3px solid #c3c9d6}
.in2-gb.open{border-top-color:#17895c}.in2-gb.atrisk{border-top-color:#e8833a}.in2-gb.locked{border-top-color:#d2564b}
.in2-gb .h{display:flex;align-items:baseline;justify-content:space-between;gap:8px}.in2-gb .h b{font-size:13.5px;color:#111a33}.in2-gb .h em{font-style:normal;font-size:11.5px;color:#8a93a8}
.in2-gb p{margin:0;font-size:12.5px;line-height:1.5;color:#333d55}.in2-gb p.hp{display:flex;gap:6px;align-items:flex-start;color:#111a33}.in2-gb p.hp svg{color:#6d4fe0;flex:none;margin-top:2px}
.in2-nxb{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;background:#f8f9fc;font-size:13px;color:#333d55}.in2-nxb b{color:#111a33}.in2-nxb em{margin-left:auto;font-style:normal;font-weight:600;color:#17895c;white-space:nowrap}
.in2-steps{display:flex;gap:4px;flex-wrap:wrap}
.in2-steps button{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 10px 0 4px;border-radius:99px;border:1px solid #e6e9f0;background:#fff;font:inherit;font-size:12.5px;color:#8a93a8}
.in2-steps button i{font-style:normal;width:22px;height:22px;border-radius:99px;background:#f1f3f8;display:inline-flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:700}
.in2-steps button.on{border-color:#163a7f;color:#111a33;font-weight:600}.in2-steps button.on i{background:#163a7f;color:#fff}
.in2-steps button.done{color:#17895c;cursor:pointer}.in2-steps button.done i{background:#e3f4ec;color:#17895c}
.in2-objs{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}
.in2-obj{position:relative;display:flex;flex-direction:column;gap:3px;padding:12px;border-radius:10px;border:1px solid #e1e5ee;background:#fff;cursor:pointer;font:inherit;text-align:left}
.in2-obj input{position:absolute;opacity:0;pointer-events:none}
.in2-obj b{font-size:13.5px;color:#111a33}.in2-obj span{font-size:12.5px;color:#5b6478;line-height:1.4}.in2-obj em{font-style:normal;font-size:11.5px;color:#8a93a8}
.in2-obj.on{border-color:#163a7f;box-shadow:inset 0 0 0 1px #163a7f;background:#f6f8fd}
.in2-objs.three{grid-template-columns:repeat(3,1fr)}
.in2-bud{display:flex;flex-direction:column;gap:6px;font-size:12.5px;color:#5b6478}.in2-bud b{color:#111a33}
.in2-ok{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:24px 12px}.in2-ok svg{color:#17895c}.in2-ok b{font-size:16px;color:#111a33}.in2-ok span{font-size:13px;color:#5b6478;max-width:420px}
.in2-pps{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-top:12px}
@media (max-width:1100px){.in2-pps{grid-template-columns:repeat(2,minmax(0,1fr))}.in2-drg{grid-template-columns:1fr}.in2-dst.four{grid-template-columns:repeat(2,1fr)}}
.in2-pp{display:flex;flex-direction:column;gap:6px;padding:12px 14px;border-radius:12px;border:1px solid #e6e9f0;background:#fff;text-decoration:none;color:inherit}
.in2-pp:hover{background:#f8f9fc}.in2-pp.on{border-color:#163a7f;box-shadow:inset 0 0 0 1px #163a7f}
.in2-pp .l{display:flex;flex-direction:column;font-size:13px;font-weight:600;color:#111a33}.in2-pp .l em{font-style:normal;font-weight:400;font-size:12px;color:#6b7385}
.in2-pp b{font-size:18px;font-weight:650;color:#111a33}
.in2-pp .f{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.in2-pp .f em{font-style:normal;font-size:11.5px;color:#8a93a8}
.in2-ptot{display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin-top:16px;font-size:13px;color:#5b6478}.in2-ptot b{color:#111a33}
.in2-hl .li{text-decoration:none;color:inherit;width:100%;border:0;background:none;font:inherit;text-align:left;cursor:pointer}
.in2-hl .li:hover .lt{text-decoration:underline}
.pos-t{color:#17895c}

.in2-gate .in2-vx{height:22px}.in2-gate .in2-vc{padding-bottom:26px}.in2-gate .in2-vy{padding-bottom:26px}.in2-gate .in2-vg{bottom:26px}.in2-gate .in2-vch{height:250px}
.in2-gai{display:flex;align-items:center;gap:10px;margin-top:14px;padding:10px 12px;border-radius:10px;background:var(--ai-fill) padding-box,linear-gradient(110deg,#d9cdf7,#f3dfb0) border-box;border:1.5px solid transparent;font-size:12.5px;line-height:1.45;color:#333d55}
.in2-gai>svg{color:#6d4fe0;flex:none}.in2-gai span{flex:1}.in2-gai b{color:#111a33}.in2-gai .btn{flex:none;display:inline-flex;align-items:center;gap:4px}
.in2-comp{display:flex;flex-direction:column}
.in2-cai{margin-top:auto;padding-top:14px;display:flex;flex-direction:column;gap:10px}
.in2-cai .cx-aic{background:var(--ai-fill) padding-box,linear-gradient(110deg,#d9cdf7,#f3dfb0) border-box;border:1.5px solid transparent}
.in2-cai .cx-aic .h svg{color:#6d4fe0;flex:none}
.in2-ai .cx-aic p{min-height:0}
.in2-d1{display:flex;align-items:center;gap:10px;margin-top:12px;padding:9px 14px;border-radius:10px;background:var(--ai-fill) padding-box,linear-gradient(110deg,#d9cdf7,#f3dfb0) border-box;border:1.5px solid transparent;font-size:13px;color:#333d55}
.in2-d1>svg{color:#6d4fe0;flex:none}.in2-d1 span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.in2-d1 b{color:#111a33;font-weight:600}.in2-d1 .btn{flex:none;display:inline-flex;align-items:center;gap:4px}
.in2-dtb{display:flex;align-items:center;gap:10px;margin:14px 0 12px}.in2-dtb .cx-tsel{margin-left:0}
.in2-drv .tbl-wrap{margin-top:0}
.in2-tr{margin-left:auto;display:inline-flex}
#in2-paytbl .tbar>.sp,#in2-att .tbar>.sp{display:none}
.in2-ecs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
@media (max-width:1100px){.in2-ecs{grid-template-columns:repeat(2,minmax(0,1fr))}}
.in2-ec{display:flex;flex-direction:column;gap:12px;padding:14px 16px;border-radius:12px;border:1px solid #e6e9f0;background:#fff;min-width:0}
.in2-ec:hover{border-color:#c9d0e0}
.in2-ec .hd{display:flex;align-items:center;gap:10px;border:0;background:none;padding:0;font:inherit;text-align:left;cursor:pointer;min-width:0}
.in2-ec .hd .n{flex:1;display:flex;flex-direction:column;min-width:0}.in2-ec .hd b{font-size:14px;font-weight:600;color:#111a33}.in2-ec .hd em{font-style:normal;font-size:12px;color:#6b7385;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.in2-ec .hd:hover b{text-decoration:underline}
.in2-ec .am{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.in2-ec .am b{font-size:20px;font-weight:650;color:#111a33}.in2-ec .am span{font-size:12px;color:#6b7385}.in2-ec .am em{font-style:normal;font-size:12px;font-weight:600;margin-left:auto}
.in2-ec .gs{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.in2-ec .lb{display:block;font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#8a93a8;margin-bottom:4px}
.in2-ec .in2-gc2{min-width:0}
.in2-ec .nx .in2-nx2{max-width:none}
.in2-ec .ft{margin-top:auto;display:flex;align-items:center;justify-content:space-between;padding-top:10px;border-top:1px solid #eef0f5}
.in2-ec .linkbtn{display:inline-flex;align-items:center;gap:3px;font-size:12.5px;font-weight:600}
.in2-pager{display:flex;align-items:center;gap:10px;margin-top:12px}
.in2-pai{margin-top:16px}
.in2-acta{display:flex;gap:8px}
.in2-atabs{margin:4px 0 12px}
.in2-att .tbl-wrap{margin-top:0}
.in2-na{font-weight:600;color:#163a7f;font-size:12.5px}.in2-na.neg{color:var(--red,#c8423b)}
.in2-hg{display:grid;grid-template-columns:1.3fr 1fr;gap:24px}
@media (max-width:1000px){.in2-hg{grid-template-columns:1fr}}
.in2-kpis .in2-kc{display:flex;flex-direction:column;gap:10px;text-decoration:none;color:inherit;min-width:0}
.in2-kc .c5-hero{display:flex;align-items:center;gap:8px}
.in2-kb{font-size:11px}
.in2-kcf{margin-top:auto;display:flex;align-items:center;gap:8px;font-size:12px;color:#6b7385}
.r-command .in2-kc.in2-kbad{background:#fff}
.in2-fl{display:flex;gap:8px;flex-wrap:wrap}.in2-fl .cx-tsel{margin-left:0}
.in2-seg a svg{flex:none}
.in2-scs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
@media (max-width:900px){.in2-scs{grid-template-columns:1fr}}
.in2-sc{display:flex;flex-direction:column;gap:10px;padding:16px 18px;border-radius:12px;border:1px solid #e6e9f0;background:#fff;font:inherit;text-align:left;cursor:pointer;min-width:0}
.in2-sc>*{flex:0 0 auto}
.in2-sc:hover{border-color:#c9d0e0;box-shadow:0 2px 8px rgba(16,24,40,.06)}
.in2-sc .h{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}.in2-sc .h b{font-size:15px;font-weight:600;color:#111a33;line-height:1.35}
.in2-sc .tg{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12px;color:#5b6478}.in2-sc .tg>span:not(.in2-cat){padding:2px 8px;border-radius:99px;background:#f1f3f8}
.in2-sc .tg .in2-cat{padding:2px 8px;border-radius:99px;background:#f1f3f8}
.in2-sc .rw{font-size:16px;font-weight:650;color:#111a33}
.in2-sc .el{display:flex;align-items:center;gap:6px;font-size:12.5px;color:#5b6478}.in2-sc .el .d{margin-left:auto;color:#8a93a8}
.in2-scp{display:flex;flex-direction:column;gap:6px;font-size:12.5px;padding-top:10px;border-top:1px solid #eef0f5}
.in2-scp .r{display:flex;justify-content:space-between;color:#5b6478}.in2-scp .r b{color:#111a33}.in2-scp em{font-style:normal;font-size:12px;color:#6b7385}
.in2-scp .prog{flex:none;width:100%}
.in2-sc .f{margin-top:auto;display:inline-flex;align-items:center;gap:4px;font-size:12.5px;font-weight:600;color:#163a7f}
.in2-sai{display:flex;align-items:center;gap:10px;margin:16px 0 0;padding:10px 14px;border-radius:12px;background:var(--ai-fill) padding-box,linear-gradient(110deg,#d9cdf7,#f3dfb0) border-box;border:1.5px solid transparent;font-size:13px;line-height:1.45;color:#333d55}
.in2-sai>svg{color:#6d4fe0;flex:none}.in2-sai span{flex:1}.in2-sai b{color:#111a33}.in2-sai .btn{flex:none;display:inline-flex;align-items:center;gap:4px}
.in2-gc2{display:flex;flex-direction:column;gap:5px;min-width:112px}.in2-gc2 .r{display:flex;justify-content:space-between;gap:8px;font-size:12px;white-space:nowrap}.in2-gc2 .r b{font-weight:600}.in2-gc2 .r span{color:#6b7385}
.in2-gc2 .prog{flex:none;width:100%}
.in2-nx2{display:flex;align-items:flex-start;gap:8px;max-width:215px}.in2-nx2>span:last-child{display:flex;flex-direction:column;min-width:0}.in2-nx2 b{font-size:12.5px;font-weight:600;color:#111a33;line-height:1.35}.in2-nx2 em{font-style:normal;font-size:11.5px;color:#6b7385;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.in2-acts{display:flex;gap:6px}.in2-acts .btn{display:inline-flex;align-items:center;gap:4px}
.in2-cyc{margin-top:16px}
.in2-cy{display:grid;grid-template-columns:minmax(180px,240px) 1fr;gap:24px;align-items:center;margin-top:6px}
.in2-cya{display:flex;flex-direction:column;gap:4px;align-items:flex-start}.in2-cya b{font-size:26px;font-weight:650;color:#111a33}
.in2-life{display:grid;grid-template-columns:repeat(4,1fr);gap:0;position:relative}
.in2-life>div{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;padding:0 6px}
.in2-life>div::before{content:'';position:absolute;top:13px;left:-50%;right:50%;height:2px;background:#e6e9f0}.in2-life>div:first-child::before{display:none}
.in2-life>div.done::before,.in2-life>div.on::before{background:#17895c}
.in2-life i{position:relative;z-index:1;font-style:normal;width:28px;height:28px;border-radius:99px;background:#f1f3f8;color:#8a93a8;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;border:2px solid #fff}
.in2-life .done i{background:#e3f4ec;color:#17895c}.in2-life .on i{background:#163a7f;color:#fff;box-shadow:0 0 0 4px rgba(22,58,127,.12)}
.in2-life b{font-size:12.5px;font-weight:600;color:#8a93a8}.in2-life .on b,.in2-life .done b{color:#111a33}.in2-life em{font-style:normal;font-size:11.5px;color:#8a93a8}
.in2-wk{margin-top:16px;border-top:1px solid #eef0f5;padding-top:10px}
.in2-wk summary{cursor:pointer;list-style:none;display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:#163a7f}.in2-wk summary::-webkit-details-marker{display:none}
.in2-wk[open] summary svg{transform:rotate(180deg)}
.in2-wkl{margin-top:8px;display:flex;flex-direction:column;border:1px solid #e6e9f0;border-radius:10px;overflow:hidden}
.in2-wkl>div{display:grid;grid-template-columns:1fr 120px 110px;align-items:center;gap:12px;padding:8px 12px;border-top:1px solid #eef0f5;font-size:12.5px}.in2-wkl>div:first-child{border-top:0}
.in2-wkl .l{display:flex;flex-direction:column}.in2-wkl .l b{color:#111a33;font-weight:600}.in2-wkl .l em{font-style:normal;color:#6b7385;font-size:12px}
.in2-wkl .v{text-align:right;font-weight:600;color:#111a33}.in2-wkl .badge{justify-self:start}
.in2-wkl .t{background:#f8f9fc}
.in2-pai{margin-top:16px}.in2-paih{font-size:12px;font-weight:600;color:#5b3fc4;padding-bottom:4px}
#in2-paytbl{margin-top:16px}
.in2-att{margin-top:16px}
.in2-ah{display:flex;align-items:center;gap:8px;margin:8px 0}.in2-ah b{font-size:14px;color:#111a33}
.in2-al{display:flex;flex-direction:column;border:1px solid #e6e9f0;border-radius:10px;overflow:hidden}
.in2-ar{display:grid;align-items:center;gap:12px;padding:9px 14px;border:0;border-top:1px solid #eef0f5;background:#fff;font:inherit;font-size:12.5px;color:#333d55;text-align:left;cursor:pointer}
.in2-ar.d{grid-template-columns:minmax(0,1.6fr) minmax(0,1fr) 80px 110px minmax(0,1fr) minmax(0,1fr)}
.in2-ar.r{grid-template-columns:minmax(0,2fr) minmax(0,1.4fr) minmax(0,1fr) 150px minmax(0,1fr)}
.in2-ar:first-child{border-top:0}.in2-ar:not(.hd):hover{background:#f8f9fc}
.in2-ar.hd{cursor:default;background:#f8f9fc;font-size:11.5px;font-weight:600;color:#6b7385;text-transform:uppercase;letter-spacing:.04em}
.in2-ar .c{display:flex;flex-direction:column;min-width:0}.in2-ar .c b{color:#111a33;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.in2-ar .c em{font-style:normal;color:#6b7385;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.in2-ar .num{text-align:right}.in2-ar .n{font-weight:600;color:#163a7f}.in2-ar .n.neg{color:var(--red,#c8423b)}
.in2-ar>span{min-width:0;overflow:hidden;text-overflow:ellipsis}
.in2-more{display:inline-flex;align-items:center;gap:4px;margin-top:8px;font-size:12.5px;font-weight:600;color:#163a7f;text-decoration:none}
.in2-fin{display:flex;flex-direction:column;border:1px solid #e6e9f0;border-radius:10px;overflow:hidden}
.in2-fin>div{display:flex;justify-content:space-between;padding:8px 12px;border-top:1px solid #eef0f5;font-size:13px;color:#333d55}.in2-fin>div:first-child{border-top:0}
.in2-fin .tot{background:#f8f9fc}.in2-fin .tot span,.in2-fin .tot b{font-weight:650;color:#111a33}.in2-fin .neg b{color:var(--red,#c8423b)}.in2-fin .pos b{color:#17895c}.in2-fin .sub span{color:#8a93a8;font-size:12px}
.in2-gts{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:4px}
.in2-gate .in2-gt{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-radius:10px;background:#f7f8fb;border:0;text-decoration:none;color:inherit}
.in2-gate .in2-gt:hover{background:#eff2f8}
.in2-gt .l{display:flex;align-items:center;gap:6px;font-size:12.5px;color:#5b6478;font-weight:500}.in2-gt .l i{width:8px;height:8px;border-radius:2px}
.in2-gt .v{display:flex;align-items:baseline;gap:8px}.in2-gt .v b{font-size:20px;font-weight:650;color:#111a33}.in2-gt .v em{font-style:normal;font-size:12px;color:#8a93a8}
.in2-vch{display:flex;gap:8px;margin-top:22px;height:220px}
.in2-vy{display:flex;flex-direction:column;justify-content:space-between;font-size:11px;color:#8a93a8;text-align:right;min-width:18px;padding-bottom:44px;margin-top:-6px;margin-bottom:-6px}
.in2-vp{position:relative;flex:1;min-width:0}
.in2-vg{position:absolute;left:0;right:0;top:0;bottom:44px;display:flex;flex-direction:column;justify-content:space-between}.in2-vg i{display:block;height:0;border-top:1px dashed #e6e9f0}.in2-vg i:last-child{border-top:1px solid #d5dae5}
.in2-vcs{position:absolute;inset:0;display:grid;grid-template-columns:repeat(3,1fr)}
.in2-vc{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-width:0;padding-bottom:44px}
.in2-vc .in2-vb{position:relative;width:52px;display:flex;flex-direction:column;gap:2px}.in2-vb>a:first-of-type{border-top-left-radius:8px!important;border-top-right-radius:8px!important}.in2-vb>a:last-of-type{border-bottom-left-radius:0;border-bottom-right-radius:0}.in2-vb>a{border-radius:4px;box-shadow:inset 0 1px 0 rgba(255,255,255,.18)}
.in2-vb>a{display:flex;align-items:center;justify-content:center;color:#fff;font-size:11.5px;font-weight:600;text-decoration:none;min-height:2px}
.in2-vb>a:first-of-type{border-radius:0}.in2-vb>a:hover{filter:brightness(1.08)}
.in2-vb .t{position:absolute;top:-19px;left:-10px;right:-10px;text-align:center;font-size:12px;font-weight:600;color:#111a33}
.in2-vx{position:absolute;bottom:0;height:40px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px;font-size:12.5px}
.in2-vx em{font-style:normal;font-size:11.5px;color:#8a93a8}.in2-vx em.neg{color:var(--red,#c8423b)}
.in2-dtabs{margin:14px 0 12px}
.in2-dcs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
@media (max-width:1100px){.in2-dcs{grid-template-columns:1fr}}
.in2-dc{display:flex;flex-direction:column;gap:8px;padding:14px 16px;border-radius:12px;border:1px solid #e6e9f0;background:#fff;font:inherit;text-align:left;cursor:pointer;min-width:0}
.in2-dc:hover{border-color:#c9d0e0;box-shadow:0 2px 8px rgba(16,24,40,.06)}
.in2-dc .h{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}.in2-dc .h b{font-size:14px;font-weight:600;color:#111a33;line-height:1.35}
.in2-dc .m{font-size:12px;color:#6b7385;margin-top:-4px}
.in2-dc .pv{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-top:4px;font-size:12.5px;color:#5b6478}.in2-dc .pv b{font-size:18px;font-weight:650;color:#111a33}.in2-dc .pv b.sm{font-size:13.5px}.in2-dc .pv em{font-style:normal;font-size:12px;font-weight:600;white-space:nowrap}
.in2-dc>*{flex:0 0 auto!important;min-height:0!important}.in2-dc .prog{width:100%;height:8px!important}.in2-dc .ks{margin-top:auto}
.in2-dc .dcap{font-size:11.5px;color:#8a93a8;line-height:1.4}
.in2-dc .ks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding-top:10px;border-top:1px solid #eef0f5}
.in2-dc .ks>div{display:flex;flex-direction:column;gap:2px;min-width:0}.in2-dc .ks b{font-size:13.5px;font-weight:600;color:#111a33}.in2-dc .ks span{font-size:11.5px;color:#6b7385;line-height:1.3}
.in2-dc .ks.k3{grid-template-columns:repeat(3,minmax(0,1fr))}.in2-dc .ks.k3 b{font-size:15px}
.in2-dc .ks .hold b,.in2-pneg b{color:#b45309}
.in2-tip{position:relative;display:inline-flex;align-items:center;gap:4px;cursor:help;outline:0}.in2-tip svg{color:#b45309;flex:0 0 auto}
.in2-tip::after{content:attr(data-tip);position:absolute;right:0;bottom:calc(100% + 8px);width:260px;padding:8px 10px;border-radius:6px;background:#0f1d3a;color:#fff;font:500 11.5px/1.4 Inter,sans-serif;text-align:left;white-space:normal;pointer-events:none;opacity:0;transition:opacity .15s;z-index:20}
.in2-dc .in2-tip::after{left:auto;right:auto;left:50%;transform:translateX(-50%)}
.in2-tip:hover::after,.in2-tip:focus-visible::after{opacity:1}
.in2-dact{display:flex;align-items:center;gap:8px;white-space:nowrap}
.in2-drv #tbl-in2-drv th,.in2-drv #tbl-in2-drv td{padding-left:10px!important;padding-right:10px!important}.in2-drv #tbl-in2-drv th:first-child,.in2-drv #tbl-in2-drv td:first-child{padding-left:16px!important}.in2-drv #tbl-in2-drv .in2-pc{width:136px;min-width:0}.in2-drv #tbl-in2-drv .in2-pc em{white-space:normal}
.in2-drv #tbl-in2-drv .in2-tip::after{bottom:auto;top:calc(100% + 8px)}
.in2-dc .ks .pos b{color:#17895c}.in2-dc .ks .neg b{color:var(--red,#c8423b)}
.in2-dc .f{margin-top:auto;display:inline-flex;align-items:center;gap:4px;font-size:12.5px;font-weight:600;color:#163a7f;padding-top:4px}
.in2-dai{display:flex;gap:10px;align-items:flex-start;margin-top:12px;padding:10px 14px;border-radius:12px;background:var(--ai-fill) padding-box,linear-gradient(110deg,#d9cdf7,#f3dfb0) border-box;border:1.5px solid transparent}
.in2-dai>svg{color:#6d4fe0;flex:none;margin-top:5px}
.in2-dai .ls{flex:1;display:flex;flex-direction:column}
.in2-dai .li2{display:flex;align-items:center;gap:12px;padding:6px 0;font-size:13px;line-height:1.45;color:#333d55}.in2-dai .li2+.li2{border-top:1px solid rgba(160,140,220,.18)}
.in2-dai .li2 span{flex:1}.in2-dai .li2 b{color:#111a33;font-weight:600}.in2-dai .btn{flex:none;display:inline-flex;align-items:center;gap:4px}
.in2-emp .btn{margin-left:auto}
.in2-form{display:flex;flex-direction:column;gap:14px}
.in2-imp{display:inline-block;min-width:150px;max-width:200px;white-space:normal}
.in2-nm .badge{align-self:flex-start}
.in2-mk{display:none}
#tbl-in2-se td,#tbl-in2-se th{padding-left:8px;padding-right:8px}#tbl-in2-se .in2-gc{min-width:118px}#tbl-in2-se .in2-se em{max-width:150px;overflow:hidden;text-overflow:ellipsis}
`);
  /* 1 Dec user: payout period pop-up · who was paid, how much each */
  P.modals.in2Wk = (a) => {
    const per = (P.S.in2per || [])[+a.i]; if (!per) return { title: 'Payout', body: P.empty('Nothing to show', '') };
    const ses = ses0(); const tot0 = per.v || 0; const wsum = P.sum(ses, (s) => s.lastPayout || 1) || 1;
    const rows = ses.map((s) => ({ s, v: r10(tot0 * (s.lastPayout || 1) / wsum) })).filter((r) => r.v > 0).sort((x, y) => y.v - x.v);
    /* 24 Dec user: Figma Number cards (22:726); the status is the same tag as on the payouts cards */
    const nc = (l, v) => `<div class="kx kx-n"><span class="kx-l"><span>${l}</span></span><span class="kx-b">${v}</span></div>`; const nv = (v) => `<span class="kx-v"><b class="kx-num">${v}</b></span>`;
    const tiles = `<div class="in2-wkt">${nc('Amount', nv(P.inr(tot0)))}${nc('SE<span class="pl-s">s</span> paid', nv(P.num(rows.length)))}${nc('Status', `<span class="in2-wkst">${P.badge(per.st, { Confirmed: 'pos', Paid: 'pos', Provisional: 'warn' }[per.st] || 'out', true)}</span>`)}</div>`;
    /* 24 Dec user: the SE list is the Figma table · In a pop-up · SE and amount, sorted by amount, 10 per page */
    const list = `<div class="in2-wktb">${P.table({ id: 'in2-wk-' + a.i, title: '', bar: false, /* Figma Table · In a pop-up (62:5301): end to end, no tools */ rows: rows.map((r) => ({ id: r.s.id, s: r.s, name: r.s.name, v: r.v })), noun: 'SEs', pageSize: 10, noCols: 1, export: false, sort: { k: 'v', d: -1 }, empty: P.empty('No SEs match', 'Try another search.', 'users'),
      cols: [
        { k: 'name', l: 'SE', r: (r) => `<div class="in2-se">${P.av(r.s.name, r.s.photo, 'sm')}<span><b>${esc(r.s.name)}</b><em>${esc(P.storeName(r.s.store).replace(/ \(.*\)/, ''))} · ${esc(CITY[r.s.city] || r.s.city)}</em></span></div>` },
        { k: 'v', l: 'Amount', num: 1, r: (r) => `<b class="num">${P.inr(r.v)}</b>` },
      ] })}</div>`;
    return { title: `${esc(per.l.replace(/ – /g, ' to '))} payout`, sub: esc(per.d.replace(/–/g, ' to ')), wide: 1, body: tiles + list, foot: '<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Close</button>' };
  };
  /* 1 Dec user: Propose a drive as one form · Save draft secondary, Submit for approval primary, no Cancel or Back */
  /* VP view: the form as it was; only the CM's form changed on 24 Dec */
  const in2PropVp = () => {
    const f = fF(); const c = fCalc(f); const o = c.o;
    if (f.done) { const rq = D.changeRequests.find((x) => x.id === f.done); P.S.in2f = null; return { title: rq && rq.status === 'Draft' ? 'Draft saved' : 'Sent for approval', body: `<div class="in2-ok">${sm('check', 22)}<b>${rq && rq.status === 'Draft' ? 'Draft saved' : 'Sent to ' + esc(D.manager.reportsTo.name)}</b><span>${rq && rq.status === 'Draft' ? 'Find it under Schemes & drives, Drafts.' : 'It goes live once approved.'}</span></div>`, foot: '<span class="sp"></span><button class="btn primary" data-act="close" data-w="modal">Done</button>' }; }
    /* 3 Dec user: nothing is pre-filled; every field starts as a grey placeholder, only Team target and Budget keep a hint, the estimate is one grey line below the questions */
    const T = f.t || {}; const tt = (k) => f.edit || T[k];
    const opt = (k, list, cur, ph) => `<select class="inp" data-ch="in2f" data-k="${k}" required>${tt(k) ? '' : `<option value="" disabled selected hidden>${ph}</option>`}${list.map(([v, l]) => `<option value="${v}" ${tt(k) && String(cur) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    const gopts = f.gt === 'City' ? P.uniq(ses0().map((s) => s.city)).map((v) => [v, CITY[v] || v]) : f.gt === 'Store' ? P.uniq(ses0().map((s) => s.store)).map((v) => [v, P.storeName(v)]) : [];
    const fld = (l, ctrl, help) => `<div class="fld"><label>${l}</label>${ctrl}${help ? `<span class="hint">${help}</span>` : ''}</div>`;
    const num = (k, val) => `<input class="inp num" inputmode="numeric" data-ch="in2f" data-k="${k}" value="${tt(k) ? val : ''}" placeholder="Enter an amount">`;
    const who = f.gt === 'SEs' ? fld('SEs', `<select class="inp" multiple size="4" data-ch="in2fM">${ses0().map((s) => `<option value="${s.id}" ${(f.ids || []).includes(s.id) ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select>`) : fld(f.gt === 'Store' ? 'Dark store' : 'City', opt('gv', gopts, f.gv, f.gt === 'Store' ? 'Select a dark store' : 'Select a city'));
    const ready = !!(tt('obj') && tt('gt') && (f.gt === 'SEs' || tt('gv')) && tt('start') && tt('len') && tt('target') && tt('budget'));
    const body = `<div class="in2-pf"><div class="form">
      ${fld('Goal', opt('obj', Object.entries(OBJ).map(([k, x]) => [k, x.l]), f.obj, 'Select a goal'))}
      <div class="two">${fld('Who is it for', opt('gt', [['City', 'A city'], ['Store', 'A dark store'], ['SEs', 'Selected SEs']], f.gt, 'Select who'))}${who}</div>
      <div class="two">${fld('Starts', opt('start', START, f.start, 'Select a start day'))}${fld('Length', opt('len', Object.entries(LEN).map(([k, x]) => [k, x[0]]), f.len, 'Select a length'))}</div>
      ${fld('Name', `<input class="inp" name="dname" value="${f.edit || T.name ? esc(f.name || `${geoName(f)} ${o.l} drive`) : ''}" placeholder="For example: Noida reactivation drive">`)}
      <div class="two">${fld(`Reward per ${esc(o.unit.replace(/s$/, ''))} (₹)`, num('rate', c.rate))}${fld('Cap per SE (₹)', num('cap', c.cap))}</div>
      <div class="two">${fld(`Team target (${esc(o.unit)})`, num('target', c.target), `Usual for these days: about ${P.num(c.base)}`)}${fld('Budget (₹)', num('budget', c.budget), `${P.inr(c.avail)} left this month`)}</div>
      ${ready ? `<p class="in2-est">Estimate: about ${P.num(c.inc)} extra ${esc(o.unit)} for ${P.inr(c.cost)}, across ${P.num(c.ses.length)} SEs. It goes to ${esc(D.manager.reportsTo.name)} for approval and goes live once approved.</p>` : ''}
    </div></div>`;
    return { title: f.edit ? 'Edit drive' : 'Propose a drive', wide: 1, body, foot: `<span class="sp"></span><button class="btn" data-act="in2fSave" data-st="Draft">Save draft</button><button class="btn primary" data-act="in2fSave" data-st="With VP" ${ready ? '' : 'disabled'}>Submit for approval</button>` };
  };
  P.modals.in2Prop = () => {
    if (document.body.classList.contains('role-vp')) return in2PropVp();
    const f = fF(); const c = fCalc(f); const o = c.o;
    if (f.done) { const rq = D.changeRequests.find((x) => x.id === f.done); P.S.in2f = null; return { title: rq && rq.status === 'Draft' ? 'Draft saved' : 'Sent for approval', body: `<div class="in2-ok">${sm('check', 22)}<b>${rq && rq.status === 'Draft' ? 'Draft saved' : 'Sent to ' + esc(D.manager.reportsTo.name)}</b><span>${rq && rq.status === 'Draft' ? 'Find it under Schemes & drives, Drafts.' : 'It goes live once approved.'}</span></div>`, foot: '<span class="sp"></span><button class="btn primary" data-act="close" data-w="modal">Done</button>' }; }
    /* 3 Dec user: nothing is pre-filled; every field starts as a grey placeholder, only Team target and Budget keep a hint, the estimate is one grey line below the questions */
    const T = f.t || {}; const tt = (k) => f.edit || T[k];
    const opt = (k, list, cur, ph) => `<select class="inp" data-ch="in2f" data-k="${k}" required>${tt(k) ? '' : `<option value="" disabled selected hidden>${ph}</option>`}${list.map(([v, l]) => `<option value="${v}" ${tt(k) && String(cur) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    const gopts = f.gt === 'City' ? P.uniq(ses0().map((s) => s.city)).map((v) => [v, CITY[v] || v]) : f.gt === 'Store' ? P.uniq(ses0().map((s) => s.store)).map((v) => [v, P.storeName(v)]) : [];
    /* 24 Dec user: "fix the UI for this form": laid out like Nudges · Set a new parameter (Figma): two equal columns across the pop-up, one-line labels,
       red asterisk on mandatory fields; the reward and target name the goal only once a goal is picked */
    const req = '<span class="ng-req" aria-hidden="true">*</span>'; const goal = tt('obj');
    const fld = (l, ctrl, help, opt2) => `<div class="fld"><label class="lb">${l}${opt2 ? '<span class="in2-opt">Optional</span>' : req}</label>${ctrl}${help ? `<span class="hint">${help}</span>` : ''}</div>`;
    const num = (k, val, ph) => `<input class="inp num" inputmode="numeric" data-ch="in2f" data-k="${k}" value="${tt(k) ? val : ''}" placeholder="${ph || 'Enter an amount'}">`;
    /* Selected SEs: the same SE picker as Nudges · Send a nudge (Figma Nudges/SE picker), across the pop-up under "Who is it for" */
    const ses = tt('gt') && f.gt === 'SEs' ? ses0() : null; const ids = f.ids || []; const nOn = ses ? ses.filter((s) => ids.includes(s.id)).length : 0;
    const who = fld(f.gt === 'Store' ? 'Dark store' : 'City', opt('gv', gopts, f.gv, f.gt === 'Store' ? 'Select a dark store' : 'Select a city'));
    const pick = ses ? `<div class="fld in2-pick"><div class="lb ng-lbr"><span>SEs${req}</span><span class="muted">${nOn} of ${ses.length} selected</span><button type="button" class="linkbtn ng-sa2" data-act="in2fAll" data-on="${nOn === ses.length ? '' : '1'}">${nOn === ses.length ? 'Clear all' : 'Select all'}</button></div>
          <label class="ng-sq">${P.ic('search')}<input type="search" placeholder="Search SEs" aria-label="Search SEs" data-in="ng3SeQ" autocomplete="off"></label><div class="ng-sel">${ses.map((s) => `<label><input type="checkbox" ${ids.includes(s.id) ? 'checked' : ''} data-ch="in2fPick" data-id="${s.id}">${P.av(s.name, s.photo, 'xs')}<span>${esc(s.name)}</span><small>${esc(P.storeName(s.store).replace(/ \(.*\)$/, ''))}</small></label>`).join('')}</div></div>` : '';
    const ready = !!(tt('obj') && tt('gt') && (f.gt === 'SEs' ? fSes(f).length : tt('gv')) && tt('start') && tt('len') && tt('rate') && tt('cap') && tt('target') && tt('budget'));
    const body = `<div class="in2-pf"><div class="form ng-form">
      ${fld('Goal', opt('obj', Object.entries(OBJ).map(([k, x]) => [k, x.l]), f.obj, 'Select a goal'))}
      ${ses ? `${fld('Who is it for', opt('gt', [['City', 'A city'], ['Store', 'A dark store'], ['SEs', 'Selected SEs']], f.gt, 'Select who'))}${pick}` : `<div class="two">${fld('Who is it for', opt('gt', [['City', 'A city'], ['Store', 'A dark store'], ['SEs', 'Selected SEs']], f.gt, 'Select who'))}${who}</div>`}
      <div class="two">${fld('Starts', opt('start', START, f.start, 'Select a start day'))}${fld('Length', opt('len', Object.entries(LEN).map(([k, x]) => [k, x[0]]), f.len, 'Select a length'))}</div>
      ${fld('Name', `<input class="inp" name="dname" value="${T.name ? esc(f.name || '') : f.edit ? esc(f.name || `${geoName(f)} ${o.l} drive`) : ''}" placeholder="For example: Noida reactivation drive">`, '', 1)}
      <div class="two">${fld(goal ? `Reward per ${esc(o.unit.replace(/s$/, ''))} (₹)` : 'Reward per result (₹)', num('rate', c.rate))}${fld('Cap per SE (₹)', num('cap', c.cap))}</div>
      <div class="two">${fld(goal ? `Team target (${esc(o.unit)})` : 'Team target', num('target', c.target, 'Enter a number'), goal ? `Usual for these days: about ${P.num(c.base)}` : '')}${fld('Budget (₹)', num('budget', c.budget), `${P.inr(c.avail)} left this month`)}</div>
      ${ready ? `<p class="in2-est">Estimate: about ${P.num(c.inc)} extra ${esc(o.unit)} for ${P.inr(c.cost)}, across ${P.num(c.ses.length)} SEs. It goes to ${esc(D.manager.reportsTo.name)} for approval and goes live once approved.</p>` : ''}
    </div></div>`;
    return { title: f.edit ? 'Edit drive' : 'Propose a drive', wide: 1, body, foot: `<span class="sp"></span><button class="btn" data-act="in2fSave" data-st="Draft">Save draft</button><button class="btn primary" data-act="in2fSave" data-st="With VP" ${ready ? '' : 'disabled'}>Submit for approval</button>` };
  };
  /* the typed name is kept when another field redraws the form */
  document.addEventListener('input', (e) => { const el = e.target; if (!el || el.name !== 'dname' || !el.closest('.in2-pf')) return; const f = fF(); f.name = el.value; (f.t = f.t || {}).name = 1; });
  P.C.in2fM = (v, el) => { const f = fF(); f.ids = Array.from((el && el.selectedOptions) || []).map((o) => o.value); };
  P.C.in2fPick = (v, el) => { const f = fF(); const id = el.dataset.id; const box = el.closest('.in2-pick'); const y = box.querySelector('.ng-sel').scrollTop; const q = box.querySelector('.ng-sq input').value;
    f.ids = (f.ids || []).filter((x) => x !== id).concat(v ? [id] : []); P.render();
    /* the list keeps its place and its search after each tick */
    const b2 = document.querySelector('.in2-pick'); if (b2) { const i = b2.querySelector('.ng-sq input'); if (q) { i.value = q; P.I.ng3SeQ(q, i); } b2.querySelector('.ng-sel').scrollTop = y; const c = b2.querySelector(`[data-id="${id}"]`); if (c) c.focus({ preventScroll: true }); } return false; };
  P.A.in2fAll = (d) => { fF().ids = d.on ? ses0().map((s) => s.id) : []; };
  P.A.in2fDone = () => { P.S.modal = { n: 'in2Prop' }; };

  /* 1 Dec user: Needs your attention as the system summary + table (G2) · disputes and requests, most urgent first */
  function attention2() {
    const disc = openDisc().slice().sort((a, b) => (b.due === 'Today') - (a.due === 'Today') || b.amount - a.amount);
    const reqs = D.changeRequests.filter((c) => /With/.test(c.status)); const drafts = D.changeRequests.filter((c) => c.status === 'Draft');
    const today = disc.filter((x) => x.due === 'Today').length;
    const strip = `<div class="in2-g2s">${[['flag', disc.length, 'Payout disputes'], ['clock', today, 'Due today'], ['send', reqs.length + drafts.length, 'Requests waiting']].map(([ic, n, l]) => `<div><span class="ic">${sm(ic, 16)}</span><span class="tx"><b class="num">${P.num(n)}</b><em>${l}</em></span></div>`).join('')}</div>`;
    const rows = [];
    disc.forEach((x) => { const s = D.seById[x.se] || {}; rows.push({ t: `${x.type}`, tag: x.status === 'Escalated' ? P.badge('Escalated', 'gold') : '', by: s.name || '', amt: P.inr(x.amount), due: x.due === 'Today' ? 'Today' : (x.raised || ''), pri: x.due === 'Today' ? ['Critical', 'crit'] : x.amount > 500 ? ['High', 'warn'] : ['Medium', 'mute'], a: x.status === 'Escalated' ? 'View' : 'Decide', attrs: `data-act="drawer" data-n="discrepancy" data-id="${x.id}"` }); });
    reqs.concat(drafts).forEach((c) => rows.push({ t: c.title, w: c.status === 'Draft' ? 'Draft · not submitted' : `With ${approver(c)}`, by: 'You', amt: '—', due: c.at || '', pri: c.status === 'Draft' ? ['Low', 'mute'] : ['Medium', 'mute'], a: c.status === 'Draft' ? 'Submit' : 'Track', attrs: `data-act="drawer" data-n="in2Req" data-id="${c.id}"` }));
    const shown = rows; // 23 Dec user: no View All, so every open item is listed
    const tbl = shown.length ? `<div class="tscroll"><table class="t in2-g2t"><thead><tr><th>Issue</th><th>Raised by</th><th class="num">Amount</th><th>Priority</th><th>Action</th></tr></thead><tbody>${shown.map((r) => `<tr><td><span class="in2-tt"><b>${esc(r.t)}</b>${r.tag || ''}</span>${r.w ? `<span class="in2-l2">${esc(r.w)}</span>` : ''}</td><td>${esc(r.by)}</td><td class="num">${r.amt}</td><td><span class="ng-pri ${{ crit: 'crit', warn: 'high', mute: r.pri[0] === 'Low' ? 'low' : 'norm' }[r.pri[1]] || 'norm'}">${esc(r.pri[0])}</span></td><td><button type="button" class="btn sm" ${r.attrs}>${esc(r.a)}</button></td></tr>`).join('')}</tbody></table></div>` : P.empty('Nothing needs you', 'No open disputes or requests.', 'check');
    return `<section class="cc5 ds-att in2-att2" id="in2-att">${head('Needs your attention', '', '')}${strip}${tbl}</section>`;
  }
  P._in2att2 = attention2;
  /* 1 Dec user: SE drawer in the system layout · fact tiles, then gates, schemes and settlement history in sub-cards */
  P.drawers.in2SEv2 = (a) => {
    const s = D.seById[a.id] || ses0()[0]; const e = earn(s); const m = e.m; const ms = mState(s); const r = payRow(s, 'nov');
    const tiles = `<div class="in2-ft">${[['Earned in November', P.inr(e.mon.total)], ['On hold this week', P.inr(e.riskW || 0)], ['At risk this month', P.inr(e.riskM || 0)], ['Paid for October', P.inr(s.lmPayout || 0)]].map(([l, v]) => `<div><span>${l}</span><b class="num">${v}</b></div>`).join('')}</div>`;
    const gw = s.cohort === 'None' ? null : { open: ['Open', 'pos'], atrisk: ['At risk', 'warn'], locked: ['Locked', 'crit'] }[s.gate];
    const gm = ms ? [GL.m[ms], { open: 'pos', atrisk: 'warn', locked: 'crit' }[ms]] : null;
    const help = e.next.find((x) => x.k === 'gate');
    const gates = `<div class="in2-sc2"><h4>Gates</h4><div class="in2-rows"><div><span class="t"><b>Weekly gate</b><em>${gw ? (s.gate === 'open' ? 'This week pays out' : help ? esc(help.t) : 'Not open yet') : 'No cohort target'}</em></span>${gw ? P.badge(gw[0], gw[1], 1) : ''}</div><div><span class="t"><b>Monthly gate</b><em>${m ? (m.pct >= 1 ? 'Met for November' : esc(m.left)) : 'Not applicable'}</em></span>${gm ? P.badge(gm[0], gm[1], 1) : ''}</div></div></div>`;
    const scs = e.rows.filter((x) => !x.c.off);
    const schemes = `<div class="in2-sc2"><h4>Schemes</h4><div class="in2-rows">${scs.map((x) => `<div><span class="t"><b>${esc(x.sc.name)}</b><em>${{ core: 'Core', drive: 'Drive', prod: 'Product' }[x.sc.cat] || ''}</em></span><b class="num">${P.inr(x.c.e)}</b></div>`).join('') || '<div><span class="t"><em>No schemes this month</em></span></div>'}</div></div>`;
    const hist = [{ t: '7 Nov', h: `<b>October paid</b> · ${P.inr(s.lmPayout || 0)}`, c: 'g' }, { t: '9 Nov', h: `<b>Week 45 confirmed</b> · ${P.inr(s.lastPayout || 0)}`, c: 'g' }, { t: 'Now', h: `<b>Week 46 accruing</b> · ${P.inr(e.week.core)}` }];
    const history = `<div class="in2-sc2"><h4>Settlement history</h4>${P.timeline(hist)}</div>`;
    void r;
    return { title: esc(s.name), sub: `${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))} · ${esc(s.cohort === 'None' ? 'No cohort' : s.cohort + ' cohort')}`, wide: true,
      body: tiles + gates + schemes + history,
      foot: `<button class="btn" data-act="call" data-se="${s.id}">${sm('phone', 14)}Call</button><button class="btn" data-act="nudge" data-ses="${s.id}" data-text="${esc(nudgeText(s))}">${sm('send', 14)}Nudge</button><span class="sp"></span><button class="btn" data-act="modal" data-n="discrepancyNew" data-se="${s.id}">Log a dispute</button>` };
  };

})();

/* 1 Dec user: one drawer per SE on Incentives · earnings, gates and the payout breakdown together (the payout drawer opened the same SE twice) */
(function () {
  const se0 = P.drawers.in2SE, pay0 = P.drawers.in2Pay; if (!se0 || !pay0) return;
  P.drawers.in2SE = (a) => { const e = se0(a); let p; try { p = pay0(a); } catch (err) { return e; }
    const pb = String(p.body || '').replace(/^\s*<i class="in2-mk"><\/i><div class="row wrap">[\s\S]*?<\/div>/, '');
    const foot = String(e.foot || '').replace(/<span class="sp"><\/span><button class="btn primary" data-act="drawer" data-n="in2Pay"[\s\S]*?<\/button>/, `<span class="sp"></span><button class="btn" data-act="modal" data-n="discrepancyNew" data-se="${a.id}">Log a dispute</button>`);
    return Object.assign({}, e, { body: e.body + `<div class="in2-paysec">${pb}</div>`, foot }); };
  P.drawers.in2Pay = P.drawers.in2SE;
})();

/* 1 Dec user (SE earnings): the page's SE filters join the toolbar row at the right, instead of a second row */
(P.after = P.after || []).push(() => setTimeout(() => { try {
  const bar = document.querySelector('.app .main .in2 .in2-bar .in2-fl'); const tf = document.querySelector('.app .main .in2 .ds-tf'); if (!bar || !tf || bar.contains(tf)) return;
  bar.appendChild(tf); tf.classList.add('in2-tfin');
} catch (e) { /* never block */ } }, 0));

/* 1 Dec user: the SE drawer in the system layout replaces the merged earnings + payout drawer */
(function () { const P = window.P; if (!P || !P.drawers.in2SEv2) return; P.drawers.in2SE = P.drawers.in2SEv2; P.drawers.in2Pay = P.drawers.in2SEv2; })();
