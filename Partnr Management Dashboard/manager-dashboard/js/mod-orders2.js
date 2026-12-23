/* Orders & Service · redesign (23 Nov 2026). Three tabs: Overview · Order Log · Analysis, plus the order page.
   Monitoring and intervention only: the fulfilment system owns the order lifecycle. Every earlier workflow (needs attention,
   cancellations and win-back, returns and complaints, stock, return approvals, warranty, escalations, part requests, incentive
   disputes) stays, reached from Needs Your Attention, the Order Log filters, Analysis and the order page (P.orx, mod-orders.js).
   Definitions: see DEFS below and the "How we count" pop-up. Field-activity links before 8 Nov are sample data (marked). */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc;
  if (!P.orx) return;
  const X = P.orx;
  const S = (P.S.or2 = P.S.or2 || { tm: 'n', lv: 'all', sec: '' });
  const ic = (n, s = 14) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px" `);
  const K = (v) => P.inr(v); const N = (v) => P.num(Math.round(v)); const pc = (v, d) => P.pct(v, d || 0);
  const CH = () => P.CHART || { primary: '#163a7f', secondary: '#9db7ec', other: '#c4ccd9', cat: ['#2f6ed8', '#e69f00', '#12a08a', '#cc79a7', '#56b4e9', '#d55e00'] };
  const FILL = (c) => (P.fill ? P.fill(c) : c); const DOT = (c) => (P.dot ? P.dot(c) : c);
  const ST = { good: '#5cb88e', warn: '#efa266', bad: '#e3827a' };

  /* ---------------- scope: geography (global filters), SE (this module) and period ---------------- */
  const seF = () => (S.se && D.seById[S.se] ? S.se : '');
  const inScope = (o) => P.geoOK(o) && (!seF() || o.se === seF());
  const scopeSes = () => P.geoSes().filter((s) => !seF() || s.id === seF());
  function win() {
    const f = P.S.f; const p = f.period; const dt = D.now.getDate(); const wd = (D.now.getDay() + 6) % 7;
    let a = 0, b = dt - 1;
    if (p === 'today') { a = 0; b = 0; } else if (p === 'yday') { a = 1; b = 1; } else if (p === 'l7') { a = 0; b = 6; } else if (p === 'week') { a = 0; b = wd; } else if (p === 'lm') { a = dt; b = dt + 30; }
    else if (p === 'custom') { const d0 = new Date(D.now.getFullYear(), D.now.getMonth(), D.now.getDate()); const ago = (iso) => Math.round((d0 - new Date(String(iso) + 'T00:00:00')) / 864e5); const x = ago(f.to), y = ago(f.from); if (x >= 0 && y >= x) { a = x; b = y; } }
    const n = b - a + 1; const same = p === 'today' || p === 'yday'; // single days compare with the same weekday last week
    return { a, b, n, pa: same ? a + 7 : b + 1, pb: same ? b + 7 : b + n, label: P.per ? P.per().label : 'MTD', cmpL: (P.per && P.per().cmpL) || 'vs the previous period', today: a === 0 };
  }
  // 24 Nov: orders counted on this page are the CM's SEs' orders, the same ones Overview and Sales Analytics count (orders with no SE are left out)
  const ords = (a, b) => D.orders.filter((o) => o.daysAgo >= a && o.daysAgo <= b && !o.kam && o.se && inScope(o));
  // one source for order numbers: align the order records with the SE totals once every module has loaded, then start the app
  // 25 Nov audit: two sample-order runs overlap in numbering (e.g. two ORD-590052), so the log dropped orders the KPI counted · later copies get a fresh id; counts unchanged
  function dedupIds() { const linked = new Set(D.interactions.filter((i) => i.order).map((i) => i.order)); const seen = new Set(); let nx = 1 + Math.max(0, ...D.orders.map((o) => +String(o.id).replace(/\D/g, '') || 0));
    const dup = []; D.orders.forEach((o) => { if (seen.has(o.id)) dup.push(o); else seen.add(o.id); });
    dup.forEach((o) => { if (linked.has(o.id)) { const first = D.orders.find((x) => x.id === o.id && x !== o); if (first && D.orderById[o.id] === o) { first.id = 'ORD-' + nx++; D.orderById[first.id] = first; return; } } o.id = 'ORD-' + nx++; D.orderById[o.id] = o; }); }
  if (!P._alignWrap && D.alignOrders) { P._alignWrap = 1; const init0 = P.init; P.init = function () { try { if (P.tmSeed) P.tmSeed(); D.alignOrders(); if (P.recompute) P.recompute(); dedupIds(); } catch (e) { console.error(e); } return init0.apply(this, arguments); }; }

  /* ---------------- definitions (Module 7) ---------------- */
  const WINH = () => P.cfg('credit_window_h') || 24;
  const DEFS = () => [
    ['Order count', 'Orders placed in the period (by placement date), every status included, KAM orders (parent orders above ' + K(P.cfg('kam_threshold') || 50000) + ') excluded.'],
    ['GMV', 'Value of orders placed in the period that were not cancelled, KAM excluded. Returns are shown separately.'],
    ['After an SE visit · after an SE call · no SE contact', 'Each order counted once: a visit within ' + WINH() + ' h before it wins over a call; an order the SE placed with no visit logged counts as a visit; no visit, call or SE placement means no SE contact. The three add up to all orders.'],
    ['How the order came in', 'One path per order: SE placed it during a visit (within 90 min) · SE placed it after a visit or call · SE placed it with nothing logged · self-placed after an SE visit or call · self-placed with no SE contact.'],
    ['Orders per 10 visits', 'Orders that followed a visit ÷ completed visits × 10. Several orders after one visit all count.'],
    ['Average order', 'GMV ÷ orders that were not cancelled.'],
    ['Placed by', 'Three channels: on the SE’s phone (SE app) · on the mechanic’s app with the SE at the shop · the mechanic alone in the Partnr app. Only the last is a self-order.'],
    ['Credit window (provisional)', 'An order counts as following a visit or call when it comes within ' + WINH() + ' h of it. The client has not agreed this rule yet (CM-79 is proposed); it is a setting.'],
    ['Cancelled value lost', 'Value of cancelled orders, minus duplicate orders and orders the customer placed again within 7 days after a win-back call (shown as won back).'],
    ['Visit / call association', 'The order follows a completed visit, or a connected call, by the same SE to the same mechanic within ' + WINH() + ' h. One order can follow both. It is an association, not proof the visit caused the order.'],
    ['Planned / unplanned', 'The associated visit or call was on that day’s AI Beat Plan (planned) or added by the SE (unplanned). Counted once per order: planned wins when both apply.'],
    ['Visit-to-order conversion', 'Completed planned visits followed by at least one associated order ÷ completed planned visits. Several orders after one visit count once in the numerator; their GMV counts every order once.'],
    ['Call-to-order conversion', 'Connected planned calls followed by an associated order ÷ connected planned calls.'],
    ['Beat Plan adherence', 'Completed planned visits ÷ planned visits for SEs on duty (leave and weekly off excluded).'],
    ['Cancellation rate', 'Orders placed in the period that are now cancelled ÷ orders placed in the period.'],
    ['Return rate', 'Orders placed in the period now returning or returned ÷ orders placed in the period that were delivered or returned (by order count).'],
    ['Delayed', 'Not delivered by the fulfilment system, or placed more than 4 h ago and not dispatched (fulfilment timestamps). A flag, not an order status.'],
    ['Recovered value', 'A cancelled order counts as recovered when the same mechanic placed a new order within 7 days after a win-back call.'],
    ['Needs your action', 'Distinct cases that wait on you (approvals, warranty reviews, escalations past their time limit). Cases other teams own are shown but not counted here.'],
  ];
  P.modals.or2Defs = () => ({ title: 'How We Count', sub: 'Orders & Service · definitions used on every tab', body: `<dl class="or3-defs">${DEFS().map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl><p class="or3-note">${ic('info', 13)}Field-activity links for orders before ${esc(dLbl(3))} use sample data in this prototype.</p>` });
  const defsBtn = () => `<button type="button" class="or3-lnk" data-act="modal" data-n="or2Defs">${ic('info', 13)}How we count</button>`;

  /* ---------------- dates ---------------- */
  const dAgo = (d) => { const x = new Date(D.now); x.setDate(x.getDate() - d); return x; };
  const dLbl = (d) => dAgo(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const dLblL = (d) => (d === 0 ? 'Today' : dAgo(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }));

  /* ---------------- order classification: placement channel · SE interaction · Beat Plan (three separate dimensions) ---------------- */
  const tAbs = (day, t) => day * 1440 - (parseInt(String(t).slice(0, 2), 10) * 60 + parseInt(String(t).slice(3, 5), 10));
  const AC = {};
  const hsh = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
  function assoc(o) {
    if (AC[o.id]) return AC[o.id];
    let v = null, c = null, sim = false;
    if (o.se) {
      if (o.daysAgo <= 2) {
        const W = WINH() * 60; const at = tAbs(o.daysAgo, o.time);
        const prev = D.interactions.filter((i) => i.mech === o.mech && i.se === o.se).map((i) => ({ i, g: tAbs(i.day, i.time) - at })).filter((x) => x.g >= 0 && x.g <= W).sort((p, q) => p.g - q.g);
        const own = D.interactions.find((i) => i.order === o.id && i.se === o.se); // the visit or call that logged this order
        const pv = own && own.type === 'visit' ? { i: own, g: 0 } : prev.find((x) => x.i.type === 'visit'); const pcl = own && own.type === 'call' ? { i: own, g: 0 } : prev.find((x) => x.i.type === 'call' && x.i.rec);
        if (pv) v = { planned: !!pv.i.beat, id: pv.i.id, gap: pv.g, day: pv.i.day, time: pv.i.time };
        if (pcl) c = { planned: !!pcl.i.beat || D.seeded('or2cp' + pcl.i.id)() < 0.55, id: pcl.i.id, gap: pcl.g, day: pcl.i.day, time: pcl.i.time, dir: hsh(pcl.i.id + 'dir') < 0.14 ? 'in' : 'out' };
      } else {
        sim = true; const r = D.seeded('or2a' + o.id); const A = o.source === 'Assisted';
        if (r() < (A ? 0.6 : 0.45)) v = { planned: r() < 0.74, gap: A && r() < 0.7 ? Math.round(5 + r() * 50) : Math.round(120 + r() * 900) };
        if (r() < (A ? 0.36 : 0.3)) c = { planned: r() < 0.55, gap: Math.round(20 + r() * 1100), dir: r() < 0.16 ? 'in' : 'out' };
        if (A && !v && !c && r() < 0.8) v = { planned: r() < 0.7, gap: Math.round(5 + r() * 60) };
      }
    }
    const k = v && c ? 'both' : v ? 'visit' : c ? 'call' : 'none';
    const pl = (v && v.planned) || (c && c.planned) ? 'planned' : v || c ? 'unplanned' : 'none';
    return (AC[o.id] = { v, c, k, pl, sim });
  }
  const KL = { visit: 'Visit only', call: 'Call only', both: 'Visit and call', none: 'No SE visit or call' };
  const PLL = { planned: 'Planned (Beat Plan)', unplanned: 'Unplanned', none: 'No SE activity' };

  /* field activity per SE per day (planned workload from the AI Beat Plan; sample data in the prototype) */
  const AV = {};
  function act(se, d) {
    const key = se.id + '|' + d; if (AV[key]) return AV[key];
    // the last 3 days: the real visit and call records, so visits and the orders linked to them come from one source
    if (d <= 2) { const its = D.interactions.filter((i) => i.se === se.id && i.day === d); const vs = its.filter((i) => i.type === 'visit'), cs = its.filter((i) => i.type === 'call'); const b = d === 0 && D.beats[se.id];
      return (AV[key] = { pv: b ? b.visits.length : vs.filter((i) => i.beat).length, cv: vs.filter((i) => i.beat).length, uv: vs.filter((i) => !i.beat).length, pc: cs.length, ca: cs.length, cc: cs.filter((i) => i.rec && hsh(i.id + 'dir') >= 0.14).length, uc: 0, inc: cs.filter((i) => hsh(i.id + 'dir') < 0.14).length }); }
    const r = D.seeded('or2b' + key); const adh = 0.6 + D.seeded('or2adh' + se.id)() * 0.36;
    const off = d === 0 && se.att && (se.att.status === 'leave' || se.att.status === 'off');
    const part = d === 0 ? Math.min(1, (D.dayProgress || 0.6) * 1.25) : 1;
    const pv = off ? 0 : Math.round(10 + r() * 6); const pcN = off ? 0 : Math.round(4 + r() * 4);
    const cv = Math.round(pv * adh * part); const ca = Math.round(pcN * (0.8 + r() * 0.17) * part); const cc = Math.round(ca * (0.52 + r() * 0.28));
    return (AV[key] = { pv, cv, uv: off ? 0 : Math.round(r() * 4 * part), pc: pcN, ca, cc, uc: off ? 0 : Math.round(r() * 3 * part) });
  }
  function actSum0(ses, a, b) { const t = { pv: 0, cv: 0, uv: 0, pc: 0, ca: 0, cc: 0, uc: 0, inc: 0 }; ses.forEach((s) => { for (let d = a; d <= Math.min(b, 30); d++) { const x = act(s, d); Object.keys(t).forEach((k) => { t[k] += x[k] || 0; }); } }); return t; }
  // 24 Nov ("fix the numbers"): for the page period, planned visits, visits done and calls are the SE totals Overview shows; the split
  // into unplanned visits and incoming calls keeps the sample's proportions
  function actSum(ses, a, b) { const w = win(); if (a !== w.a || b !== w.b) return actSum0(ses, a, b);
    const pk = P.per().cur; const t = { pv: 0, cv: 0, uv: 0, pc: 0, ca: 0, cc: 0, uc: 0, inc: 0 };
    ses.forEach((s) => { const x = actSum0([s], a, b); const pv = Math.round(P.pv(s, 'visitsP', pk)), cv = Math.round(P.pv(s, 'visitsC', pk)), cl = Math.round(P.pv(s, 'calls', pk));
      const kc = x.cc + x.inc ? cl / (x.cc + x.inc) : 0; t.pv += pv; t.cv += cv; t.uv += Math.round(cv * Math.min(0.4, x.cv ? x.uv / x.cv : 0.25)); /* SE-added visits: the sample's share of visits done, at most 40% */ t.pc += x.pc; t.ca += cl; t.cc += Math.round(x.cc * kc); t.inc += cl - Math.round(x.cc * kc); t.uc += x.uc; });
    return t; }
  // distinct (mechanic, day) pairs: several orders after one visit count once
  /* 7 Dec audit: one visit-to-order rate for Overview and Orders: visits (planned + unplanned) that led to an order ÷ all visits done, in the page period (cmp: the comparison period) */
  P.orVisitConv = (cmp) => { try { const w = win(); const a = cmp ? w.pa : w.a, b = cmp ? w.pb : w.b; const os = ords(a, b); const A = actSum(scopeSes(), a, b); const vo = os.filter((o) => contact(o) === 'visit' && assoc(o).v); const n = A.cv + A.uv; return n ? visitsWithOrder(vo, null) / n : null; } catch (e) { return null; } };
  const visitsWithOrder = (os, planned) => new Set(os.filter((o) => { const x = assoc(o).v; return x && (planned == null || x.planned === planned); }).map((o) => o.mech + '|' + o.daysAgo)).size;
  const callsWithOrder = (os, planned) => new Set(os.filter((o) => { const x = assoc(o).c; return x && (planned == null || x.planned === planned); }).map((o) => o.mech + '|' + o.daysAgo)).size;

  /* ---------------- order metrics ---------------- */
  const isDel = (o) => o.status === 'Delivered'; const isCan = (o) => o.status === 'Cancelled'; const isRet = (o) => o.status === 'Returned' || o.status === 'Returning';
  const delayed = (o) => o.status === 'Not delivered' || (o.status === 'Placed' && X.placedAgoMin(o) > 240);
  const awaiting = (o) => o.status === 'Placed' || o.status === 'Out for delivery';
  function M(os) {
    const live = os.filter((o) => !isCan(o)); const gmv = P.sum(live, 'amount'); const asst = os.filter((o) => o.source === 'Assisted');
    const done = os.filter((o) => isDel(o) || isRet(o));
    return { n: os.length, gmv, aov: gmv / Math.max(1, live.length), can: os.filter(isCan).length, canV: P.sum(os.filter(isCan), 'amount'), ret: os.filter(isRet).length, del: os.filter(isDel).length, done: done.length,
      dly: os.filter(delayed).length, wait: os.filter(awaiting).length, asst: asst.length, asstShare: asst.length / Math.max(1, os.length), gA: P.sum(asst.filter((o) => !isCan(o)), 'amount'), gS: gmv - P.sum(asst.filter((o) => !isCan(o)), 'amount'),
      pln: os.filter((o) => assoc(o).pl === 'planned').length, unp: os.filter((o) => assoc(o).pl === 'unplanned').length, canRate: os.filter(isCan).length / Math.max(1, os.length), retRate: os.filter(isRet).length / Math.max(1, done.length), dlyRate: os.filter(delayed).length / Math.max(1, os.length) };
  }
  const chg = (a, b) => (b > 0 ? a / b - 1 : null);
  // 24 Nov: "vs before" uses the same comparison totals as Overview and Sales Analytics (same days last month, same weekday last week…);
  // a mix (share after a visit, cancelled…) takes its share from the earlier orders and applies it to that total
  const cmpKey = () => (P.per().cur === 'today' ? 'ydt' : P.per().cmp); // Today compares with the same time yesterday, as on Overview
  const cmpTot = (m) => P.tot(scopeSes(), m, cmpKey());
  const prevBy = (f, po) => Math.round(cmpTot('orders') * (po.length ? po.filter(f).length / po.length : 0));
  const dTxt = (a, b, invert) => { const c = chg(a, b); if (c == null || !isFinite(c)) return '<span class="or3-d">new</span>'; if (Math.abs(c) < 0.005) return '<span class="or3-d">flat</span>'; const good = invert ? c < 0 : c > 0; return `<span class="or3-d ${good ? 'up' : 'dn'}">${c > 0 ? '▲' : '▼'} ${Math.round(Math.abs(c) * 100)}%</span>`; };

  /* ---------------- small UI helpers (design system: cc5 cards, c5-h headers, pseg, P.table) ---------------- */
  const card = (title, right, body, cls, id) => `<section class="cc5 or3-c ${cls || ''}" ${id ? `id="${id}"` : ''}><div class="c5-h or3-h"><h3>${title}</h3>${right ? `<div class="or3-hr">${right}</div>` : ''}</div>${body}</section>`;
  const seg = (act0, items, cur, label) => `<div class="pseg or3-seg" role="tablist" aria-label="${esc(label)}">${items.map(([v, l]) => `<button type="button" role="tab" aria-selected="${v === cur}" class="${v === cur ? 'on' : ''}" data-act="${act0}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;
  const splitBar = (parts, title) => { const t = P.sum(parts, (x) => x.v) || 1; return `<div class="or3-sb" role="img" aria-label="${esc(title)}">${parts.filter((x) => x.v > 0).map((x) => `<i style="flex:${Math.max(0.02, x.v / t).toFixed(4)};background:${FILL(x.c)}" title="${esc(x.l)}: ${N(x.v)} (${pc(x.v / t)})"></i>`).join('')}</div><div class="or3-key">${parts.map((x) => `<span><i style="background:${DOT(x.c)}"></i>${esc(x.l)} <b class="num">${N(x.v)}</b> <em>${pc(x.v / t)}</em></span>`).join('')}</div>`; };
  const meter = (v, tone) => `<span class="or3-m"><i style="width:${Math.max(2, Math.min(100, v * 100)).toFixed(0)}%;${tone ? `background:${FILL(tone)}` : ''}"></i></span>`;
  const seName = (id) => (id && D.seById[id] ? D.seById[id].name : 'No SE');
  const stName = (id) => P.storeName(id).replace(/ \(.*\)$/, '');
  const orHref = (q) => '#/orders' + P.qs(Object.assign({}, q || {}));
  const tabHref = (tab, extra) => '#/orders' + P.qs(Object.assign({ tab }, extra || {}));

  /* 24 Nov user: client escalations · order bursts (10–20 orders within 5 minutes), repeated cancellations by SE, high returns by SE */
  const W14o = () => D.orders.filter((o) => o.daysAgo <= 13 && !o.kam && o.se && inScope(o));
  const bursts = () => Object.values(P.groupBy(D.orders.filter((o) => o.burst && o.daysAgo <= 6 && inScope(o)), (o) => o.burst + '|' + o.daysAgo));
  function repCanSE() { const os = W14o(); const t = os.filter(isCan).length / Math.max(1, os.length); const g = P.groupBy(os, (o) => o.se);
    return new Set(Object.keys(g).filter((id) => { const c = g[id].filter(isCan).length; return c >= 3 && c / g[id].length >= Math.max(0.08, t * 2); })); }
  const RET_T = 0.1; // return rate threshold (client example: an SE at 14%)
  function hiRetSE() { const g = P.groupBy(D.orders.filter((o) => o.daysAgo <= 29 && !o.kam && o.se && inScope(o) && (isDel(o) || isRet(o))), (o) => o.se);
    return Object.entries(g).map(([id, x]) => ({ id, n: x.length, r: x.filter(isRet).length })).filter((x) => x.r >= 3 && x.r / x.n >= RET_T).sort((a, b) => b.r / b.n - a.r / a.n); }
  /* ---------------- Needs Your Attention: one queue, grouped by problem (Module 1.4 / 5) ---------------- */
  function cases() {
    const W14 = (o) => o.daysAgo <= 14 && P.geoOK(o) && (!seF() || o.se === seF());
    const att = X.attnRows().filter((o) => !seF() || o.se === seF());
    const stuck = att.filter((o) => o.status === 'Not delivered' || (o.status === 'Placed' && X.placedAgoMin(o) > 240));
    // 23 Nov user: "69 delayed, but only 5–6 should need my attention" · under 24 h is fulfilment's job; over 24 h comes to the CM
    const stuck24 = stuck.filter((o) => X.placedAgoMin(o) >= 1440).sort((a, b) => X.placedAgoMin(b) - X.placedAgoMin(a) || b.amount - a.amount);
    const byMech = (f) => Object.entries(P.groupBy(D.orders.filter((o) => W14(o) && f(o)), (o) => o.mech)).filter(([, os]) => os.length >= 2);
    const repC = byMech(isCan); const repR = byMech(isRet);
    const noWb = X.cancelRows().filter((o) => X.wb(o).stage === 'Not called' && (!seF() || o.se === seF()));
    const pick = D.orders.filter((o) => W14(o) && o.status === 'Returning' && o.daysAgo > 2);
    const sla = (P.cfg('approval_sla_h') || 4) * 60;
    const ra = X.retAppr().filter((a) => a.status === 'Pending'); const war = X.warr().filter((w) => w.status === 'Pending');
    const cmp = D.complaints.filter((c) => P.geoOK(c) && c.status !== 'Resolved'); const oos = X.stockSkus();
    const stockOrders = D.orders.filter((o) => o.daysAgo <= 7 && inScope(o) && awaiting(o) && o.lines.some((l) => oos.some((s) => s.id === l.sku)));
    const reqs = X.preqs().filter((x) => x.status === 'New' || x.status === 'In review'); const dsp = X.disp().filter((x) => x.status === 'Open');
    const stores = (os) => P.uniq(os.map((o) => o.store)).map(stName); const ses = (os) => P.uniq(os.map((o) => o.se).filter(Boolean));
    const L = [];
    const add = (o) => { if (o.n > 0) L.push(Object.assign(o, { ses: P.uniq((o.items || []).map((i) => i.se).filter((id) => id && D.seById[id])).map((id) => D.seById[id]) })); };
    add({ items: stuck24, k: 'stuck', sev: 3, mine: false, t: `${N(stuck24.length)} orders stuck over 24 h`, n: stuck24.length, v: P.sum(stuck24, 'amount'), sub: stuck.length > stuck24.length ? `${N(stuck.length - stuck24.length)} more under 24 h, handled centrally` : '', where: stores(stuck24), owner: 'Central', st: 'Not delivered', act: ['Escalate to VP', 'or2Esc', { k: 'stuck' }], q: 'attention', why: 'Not delivered 24 h after ordering.' });
    { const B = bursts(); const bo = B.flat(); add({ items: bo, k: 'burst', sev: 4, mine: true, t: `${N(B.length)} SE${B.length === 1 ? '' : 's'} placed ${N(Math.min(...B.map((x) => x.length)))}+ orders in 5 minutes`, n: B.length, v: P.sum(bo, 'amount'), where: P.uniq(bo.map((o) => o.se)).map(seName), owner: 'You', st: 'Review', act: ['Review Orders', 'go', { href: tabHref('log', {}) }], q: 'attention', why: 'Multiple small orders placed in quick succession indicate potential order splitting for incentives.' }); }
    { const ids = [...repCanSE()]; const os2 = W14o().filter((o) => isCan(o) && ids.includes(o.se)); add({ items: os2, k: 'repcs', sev: 3, mine: true, t: `${N(ids.length)} SE${ids.length === 1 ? '' : 's'} with repeated cancellations`, n: ids.length, v: P.sum(os2, 'amount'), sub: `${N(os2.length)} cancelled in 14 days`, where: ids.map(seName).slice(0, 3), owner: 'You', st: 'Review', act: ['Call SE', 'go', {}], q: 'cancels', why: '3+ cancellations in the last 14 days, twice the team’s cancellation rate.' }); }
    { const hr = hiRetSE(); const os3 = D.orders.filter((o) => o.daysAgo <= 29 && isRet(o) && hr.some((x) => x.id === o.se)); add({ items: os3, k: 'hiret', sev: 2, mine: true, t: `${N(hr.length)} SE${hr.length === 1 ? '' : 's'} with high returns`, n: hr.length, v: P.sum(os3, 'amount'), sub: hr.slice(0, 2).map((x) => `${seName(x.id)} ${pc(x.r / x.n)}`).join(' · '), where: hr.map((x) => seName(x.id)).slice(0, 3), owner: 'You', st: 'Nudge', act: ['Nudge SEs', 'nudge', { ses: hr.map((x) => x.id).join(',') }], q: 'complaints', why: `Returns over ${pc(RET_T)} of delivered orders in 30 days.` }); }
    void noWb; // 23 Nov user: the win-back case is removed from Needs Your Attention (it stays in Analysis › Order Health)
    add({ items: repC.map(([m, os]) => ({ mech: m, se: os[0].se, store: os[0].store, os })), k: 'repc', sev: 2, mine: true, t: `${N(repC.length)} mechanics cancelled repeatedly`, n: repC.length, v: P.sum(repC.flatMap(([, os]) => os), 'amount'), sub: `${N(P.sum(repC, ([, os]) => os.length))} orders in 14 days`, where: P.uniq(repC.map(([, os]) => os[0].store)).map(stName), owner: 'You', st: 'Review', act: ['Review History', 'go', { href: tabHref('log', { view: 'repcan' }) }], q: 'cancels', why: '2+ cancellations each in 14 days.' });
    // 23 Nov user: return approvals are automatic, so they no longer come to the CM
    add({ items: war, k: 'war', sev: war.some((w) => w.ageMin > sla) ? 3 : 2, mine: true, t: `${N(war.length)} warranty claims to review`, n: war.length, v: 0, sub: `${war.filter((w) => X.warCheck(w)[1] !== 'crit').length} pass the automated check`, where: ses(war).map(seName).slice(0, 3), owner: 'You', st: 'Pending', act: ['Review Claims', 'go', { href: orHref({ queue: 'warranty' }) }], q: 'warranty', why: `${war.filter((w) => warIn(w)).length} claims within warranty and ${war.filter((w) => !warIn(w)).length} outside warranty, awaiting your approval or rejection.` });
    add({ items: pick, k: 'pick', sev: 2, mine: false, t: `${N(pick.length)} return pickups overdue`, n: pick.length, v: P.sum(pick, 'amount'), where: stores(pick), owner: 'Central', st: 'Waiting pickup', act: ['Escalate to VP', 'or2Esc', { k: 'pick' }], q: 'complaints', why: 'Return requested 2+ days ago, not collected.' });
    add({ items: cmp, k: 'cmp', sev: cmp.some((c) => c.ageH > 48) ? 3 : 1, mine: false, t: `${N(cmp.length)} customer complaints unresolved`, n: cmp.length, v: P.sum(cmp, (c) => (D.orderById[c.order] || {}).amount || 0), sub: cmp.filter((c) => c.ageH > 48).length ? `${cmp.filter((c) => c.ageH > 48).length} open over 48 h` : '', where: P.uniq(cmp.map((c) => c.store)).map(stName), owner: 'Central', st: 'Open', act: ['Open Complaints', 'go', { href: orHref({ queue: 'complaints' }) }], q: 'complaints', why: 'Handled outside the app. Follow up.' });
    add({ items: stockOrders, k: 'stock', sev: 2, mine: false, t: `${N(stockOrders.length)} open orders hit by stock-outs`, n: stockOrders.length, v: P.sum(stockOrders, 'amount'), sub: `${oos.length} SKUs out of stock`, where: stores(stockOrders), owner: 'Central', st: 'Stock-out', act: ['Escalate to VP', 'or2Esc', { k: 'stock' }], q: 'stock', why: 'An inventory problem, not a selling one.' });
    add({ items: repR.map(([m, os]) => ({ mech: m, se: os[0].se, store: os[0].store, os })), k: 'repr', sev: 1, mine: true, t: `${N(repR.length)} mechanics returned repeatedly`, n: repR.length, v: P.sum(repR.flatMap(([, os]) => os), 'amount'), where: P.uniq(repR.map(([, os]) => os[0].store)).map(stName), owner: 'You', st: 'Review', act: ['Review Returns', 'go', { href: tabHref('log', { view: 'repret' }) }], q: 'complaints', why: 'Two or more returns each in 14 days.' });
    add({ items: reqs.concat(dsp), k: 'req', sev: 1, mine: true, t: `${N(reqs.length + dsp.length)} SE requests and disputes open`, n: reqs.length + dsp.length, v: P.sum(dsp, 'amt'), sub: `${reqs.length} part requests · ${dsp.length} incentive disputes`, where: ses(reqs.concat(dsp)).map(seName).slice(0, 3), owner: 'You', st: 'Open', act: ['Review Requests', 'go', { href: orHref({ queue: 'requests' }) }], q: 'requests', why: 'Raised by your SEs.' });
    const done = S.done || {};
    return L.map((x) => Object.assign(x, { handled: !!done[x.k] })).sort((p, q) => (p.handled - q.handled) || (q.sev - p.sev) || ((q.mine ? 1 : 0) - (p.mine ? 1 : 0)) || q.v - p.v);
  }
  // 25 Nov user: only an In / Out of warranty tag; claims split by who raised them (SE or mechanic)
  const warIn = (w) => w.serialOk && w.months <= 24;
  const warBy = (w) => (parseInt(String(w.id).replace(/\D/g, ''), 10) % 3 === 0 ? 'Mechanic' : 'SE');
  const warTag = (w) => (warIn(w) ? P.badge('In warranty', 'pos', true) : P.badge('Out of warranty', 'crit', true)); // 22 Dec user: design-system status pill (Success / Danger, with dot)
  // 23 Nov review: no severity word (the order already says priority); one action per case; the row opens the details
  const SEVT = { 4: 'Most urgent', 3: 'Most urgent', 2: 'Urgent', 1: 'Watch' };
  const caseRow = (x) => {
    const [a, an, args] = x.act;
    return `<div class="or3-cr ${x.handled ? 'done' : ''}" data-act="go" data-href="${orHref({ queue: x.q })}" role="link" tabindex="0"><span class="or3-dot s${x.sev}" title="${SEVT[x.sev]}"></span>
      <div class="or3-cx"><b>${esc(x.t)}</b><span>${x.v ? `${K(x.v)} affected · ` : ''}${x.sub ? esc(x.sub) + ' · ' : ''}${esc(x.where.slice(0, 3).join(', ') || 'Across your scope')} · ${x.owner === 'You' ? 'You decide' : 'With ' + esc(x.owner)}</span></div>
      <span class="or3-ca" data-stop="1">${x.handled ? '<span class="or3-dn">Action taken</span>' : `<button type="button" class="btn sm" data-act="${an}" ${P.attr(Object.assign({ key: x.k }, args))}>${esc(a)}</button>`}</span></div>`;
  };
  // 23 Nov user: three cards, SE faces instead of names (as My Team › Needs attention), each opens a centred pop-up
  const faces = (xs) => (xs.length ? `<span class="or3-fp">${xs.slice(0, 4).map((x) => P.av(x.name, x.photo, 'sm')).join('')}${xs.length > 4 ? `<em>+${xs.length - 4}</em>` : ''}</span>` : '<span></span>');
  function attentionCard() {
    const L = cases().filter((x) => !x.handled).slice(0, 3);
    // 25 Nov user: one Review button per card, no ⋯ menu; escalations are a menu inside the pop-up
    const RVL = { stuck: 'Review orders', burst: 'Review orders', repcs: 'Review SEs', hiret: 'Review SEs', repc: 'Review customers', war: 'Review claims', pick: 'Review pickups', cmp: 'Review complaints', stock: 'Review orders', repr: 'Review customers', req: 'Review requests' };
    const cta = (x) => `<button type="button" class="btn sm" data-act="modal" data-n="or2Case" data-k="${x.k}">${esc(RVL[x.k] || 'Review')}</button>`;
    const cardH = (x) => `<div class="or3-g" role="button" tabindex="0" data-act="modal" data-n="or2Case" data-k="${x.k}" aria-label="${esc(x.t)}: see the details">
        <div class="or3-gt"><span class="or3-dot s${Math.min(3, x.sev)}"></span><b>${esc(x.t)}</b></div>
        <div class="or3-gw">${esc(x.why)}${x.v ? ` <b><span class="num">${K(x.v)}</span> at stake.</b>` : ''}</div>
        <div class="or3-gf">${faces(x.ses)}<span data-stop="1">${cta(x)}</span></div></div>`;
    return `<section class="or3-na3 or3-attn"><div class="or3-nah"><h3>Needs Your Attention</h3></div>
      ${L.length ? `<div class="or3-gg">${L.map(cardH).join('')}</div>` : `<div class="cc5">${P.empty('Nothing needs you', 'Every order in scope is flowing normally.', 'check')}</div>`}</section>`;
  }
  const who = (se, sub) => (se ? `<span class="or3-se">${P.av(se.name, se.photo, 'sm')}<span><b class="or3-nm">${esc(se.name)}</b>${sub ? `<small>${sub}</small>` : ''}</span></span>` : `<span class="muted">No SE</span>${sub ? `<small class="or3-sub">${sub}</small>` : ''}`);
  const ordBtn = (id) => `<a href="#" class="or3-oid" data-act="modal" data-n="or2Ord" data-id="${id}">${esc(id)}</a>`;
  const callB = (se) => (se ? `<button type="button" class="t2-ib" data-act="call" data-se="${se}" title="Call ${esc(seName(se))}" aria-label="Call ${esc(seName(se))}">${ic('phone', 15)}</button>` : '');
  const nudgeB = (se, txt) => (se ? `<button type="button" class="t2-ib" data-act="nudge" data-ses="${se}" data-text="${esc(txt || '')}" title="Nudge ${esc(seName(se))}" aria-label="Nudge ${esc(seName(se))}">${ic('send', 15)}</button>` : '');
  // 22 Dec user: groups inside a pop-up table use the Figma "Table group row" (as in the coverage pop-ups): chevron, name, count; click to fold
  const grpRow = (r, cols) => { const open = !(S.gShut || {})[r.id]; return `<tr class="or8-gh"><th colspan="${cols}" scope="rowgroup"><button type="button" data-act="or2Grp" data-id="${esc(r.id)}" aria-expanded="${open}">${ic(open ? 'down' : 'right', 16)}<b>${esc(r.grp)}</b><span>${r.n}</span></button></th></tr>`; };
  P.A.or2Grp = (d) => { S.gShut = S.gShut || {}; S.gShut[d.id] = !S.gShut[d.id]; };
  const cn = (se, txt) => `<span class="or3-ra" data-stop="1">${callB(se)}${nudgeB(se, txt)}</span>`;
  P.A.or2Pop = (d) => { P.S.pop = P.S.pop === d.id ? null : d.id; };
  P.modals.or2Case = (m) => {
    const x = cases().find((y) => y.k === m.k); if (!x) return { title: 'Needs Your Attention', body: P.empty('Nothing here any more', 'This case cleared since the page loaded.', 'check') };
    const mn = (id) => esc((D.mechById[id] || {}).name || id); const S0 = (id) => D.seById[id];
    let head = [], rows = [], top = '', shut = false;
    if (x.k === 'war') { head = ['SE', 'Customer and battery', 'Warranty', 'Waiting', '']; const wr = (w) => [who(S0(w.se), esc(stName(w.store))), `<b>${mn(w.mech)}</b><small class="or3-sub">${esc(w.bat)} · ${esc(w.fault)}</small>`, warTag(w), esc(P.age(w.ageMin)), `<span class="or3-ra" data-stop="1"><button type="button" class="btn xs" data-act="orWarSet" data-id="${w.id}" data-v="Rejected">Reject</button><button type="button" class="btn xs primary" data-act="orWarSet" data-id="${w.id}" data-v="Approved">Approve</button></span>`];
      ['SE', 'Mechanic'].forEach((b) => { const xs = x.items.filter((w) => warBy(w) === b); if (xs.length) { rows.push({ grp: `Raised by ${b === 'SE' ? 'the SE' : 'the mechanic'}`, n: N(xs.length), id: 'war-' + b }); xs.forEach((w) => rows.push(wr(w))); } }); }
    else if (x.k === 'cmp') { head = ['SE', 'Customer', 'Complaint', 'Open for', '']; rows = x.items.map((c) => [who(S0(c.se), esc(stName(c.store))), `<b>${mn(c.mech)}</b><small class="or3-sub">${ordBtn(c.order)}</small>`, `${esc(c.type)}<small class="or3-sub">With ${esc(c.owner)}</small>`, `<span class="${c.ageH > 48 ? 'neg' : ''}">${c.ageH} h</span>`, cn(c.se, 'A customer complaint is open on your account. Visit the shop and update the complaint today.')]); }
    else if (x.k === 'repc' || x.k === 'repr') { head = ['SE', 'Customer', x.k === 'repc' ? 'Cancelled' : 'Returned', 'Value', '']; rows = x.items.map((g) => [who(S0(g.se), esc(stName(g.store))), `<b>${mn(g.mech)}</b><small class="or3-sub">${esc(P.uniq(g.os.map((o) => o.cancelReason || o.status)).slice(0, 2).join(' · '))}</small>`, `${N(g.os.length)} orders`, `<b class="num">${K(P.sum(g.os, 'amount'))}</b>`, cn(g.se, 'This customer keeps cancelling or returning. Visit and check why before the next order.')]); }
    else if (x.k === 'req') { head = ['SE', 'Request', 'Status', '']; rows = x.items.map((r) => [who(S0(r.se), ''), esc(r.title || r.part || r.reason || r.type || r.id || 'Request'), esc(r.status || ''), cn(r.se, '')]); }
    else if (x.k === 'burst') { head = ['SE', 'Orders', 'Value', 'Customers', '']; const g = P.groupBy(x.items, (o) => o.burst + '|' + o.daysAgo);
      rows = Object.values(g).sort((p, q) => q.length - p.length).map((os) => { const o0 = os[0]; return [who(S0(o0.se), esc(stName(o0.store))), `<b class="num">${N(os.length)} orders</b><small class="or3-sub">${esc(o0.daysAgo ? dLbl(o0.daysAgo) : 'Today')} · ${esc(os.map((o) => o.time).filter(Boolean).sort()[0] || '')}–${esc(os.map((o) => o.time).filter(Boolean).sort().slice(-1)[0] || '')}</small>`, `<b class="num">${K(P.sum(os, 'amount'))}</b><small class="or3-sub">${K(P.sum(os, 'amount') / os.length)} each</small>`, `${N(P.uniq(os.map((o) => o.mech)).length)}<small class="or3-sub">${esc(P.uniq(os.map((o) => mn(o.mech))).slice(0, 2).join(', '))}</small>`, cn(o0.se, 'Several small orders were placed minutes apart. Place one order per customer visit; split orders do not count for incentive.')]; }); }
    else if (x.k === 'repcs') { // 22 Dec user: cancelled orders are not waiting · show why and when each was cancelled; one SE is named once above the table
      const canAgo = (o) => Math.max(1, X.placedAgoMin(o) - ({ 'Out of stock': 45, 'Delivery delay': X.placedAgoMin(o) < 180 ? 45 : 180 }[o.cancelReason] || 10));
      const os = x.items.slice().sort((p, q) => canAgo(p) - canAgo(q)); const ses = P.uniq(os.map((o) => o.se)); const one = ses.length === 1;
      const cells = (o) => [`<b>${mn(o.mech)}</b><small class="or3-sub">${ordBtn(o.id)} · ${K(o.amount)}</small>`, esc(stName(o.store)), esc(o.cancelReason || 'Not given'), `${esc(P.age(canAgo(o)))} ago`];
      if (one) { const se = S0(ses[0]); top = `<div class="or8-one">${who(se, `${N(os.length)} cancellations in 14 days`)}${cn(ses[0], '')}</div>`; head = ['Customer and order', 'Dark store', 'Reason', 'Cancelled']; rows = os.map(cells); }
      else { head = ['SE', 'Customer and order', 'Dark store', 'Reason', 'Cancelled', '']; rows = os.map((o) => [who(S0(o.se), ''), ...cells(o), cn(o.se, '')]); } }
    else { head = ['SE', 'Customer and order', 'Dark store', x.k === 'stock' ? 'Value' : 'Waiting', '']; rows = x.items.map((o) => [who(S0(o.se), ''), `<b>${mn(o.mech)}</b><small class="or3-sub">${ordBtn(o.id)} · ${K(o.amount)}</small>`, esc(stName(o.store)), x.k === 'stock' ? `<b class="num">${K(o.amount)}</b>` : `<span class="neg">${esc(P.age(X.placedAgoMin(o)))}</span>`, cn(o.se, '')]); }
    const [a, an, args] = x.act;
    void a; void args; const opts = [['Escalate to VP with a note', 'or2EscVp']]; // 22 Dec user: only SE > CM > VP
    const nud = an === 'nudge' ? `<button type="button" class="btn" data-act="nudge" data-ses="${esc(args.ses)}" data-text="${esc('Your returns are higher than the team. Check the part number with the mechanic before you place the order.')}">Nudge SEs</button>` : '';
    // 22 Dec user: escalation is the fallback, so its buttons are secondary; each way to escalate is its own button (no menu)
    const escB = opts.map(([l, f]) => `<button type="button" class="btn" data-act="${f}" data-key="${x.k}">${f === 'or2EscVp' ? 'Escalate to VP' : esc(l)}</button>`).join('');
    const foot = `<div class="t2-mf">${nud}${escB}</div>`;
    return { title: esc(x.t), sub: esc(x.why), wide: true,
      body: `${top}<div class="t2-mt"><table class="t2-tbl or3-mtb"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => { if (r.grp) { shut = !!(S.gShut || {})[r.id]; return grpRow(r, head.length); } return shut ? '' : `<tr>${r.map((c, i) => `<td class="${i === r.length - 1 && head[i] === '' ? 'act' : ''}">${c}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div>`, foot };
  };
  // actions taken from this module, and what happened after (Module 5.6)
  S.acts = S.acts || [
    { at: '21 Nov', what: 'Escalated 4 stuck orders at Okhla to the VP', owner: 'VP', due: '22 Nov', done: true, after: '3 delivered, 1 still not delivered' },
    { at: '20 Nov', what: 'Assigned 6 win-back calls', owner: '4 SEs', due: '21 Nov', done: true, after: '5 called · 2 mechanics reordered (₹6.4 K)' },
    { at: '19 Nov', what: 'Escalated Partnr 20W40 stock-out at 3 stores to the VP', owner: 'VP', due: '20 Nov', done: false, after: 'Still out of stock at 2 stores' },
  ];
  const logAct = (what, owner, due) => { S.acts.unshift({ at: 'Today', what, owner, due: due || 'Today', done: false, after: 'Waiting for the next order update' }); P.log(what); };
  P.A.or2Esc = (d) => { P.S.modal = null; P.S.pop = null; const L = cases(); const x = L.find((y) => y.k === d.key) || {}; S.done = Object.assign(S.done || {}, { [d.key]: 1 }); logAct('Escalated to the VP: ' + (x.t || d.key), 'VP', 'Tomorrow'); P.toast('Escalated to the VP · tracked under Your Actions'); };
  P.A.or2Wb = () => { const os = X.cancelRows().filter((o) => X.wb(o).stage === 'Not called' && o.se && (!seF() || o.se === seF())); os.forEach((o) => P.addTask({ title: 'Win-back call: ' + D.mechById[o.mech].name + ' (' + o.id + ')', se: o.se, due: 'Today', mech: o.mech })); S.done = Object.assign(S.done || {}, { nowb: 1 }); logAct(`Assigned ${os.length} win-back calls`, P.uniq(os.map((o) => o.se)).length + ' SEs'); P.toast(os.length + ' win-back calls assigned · tracked under Your Actions'); };
  P.A.or2Undo = (d) => { if (S.done) delete S.done[d.key]; };
  P.A.or2EscVp = (d) => { const x = cases().find((y) => y.k === d.key) || {}; P.S.pop = null; P.S.modal = null; P.S.modal = { n: 'or2EscVp', key: d.key, t: x.t || '' }; };
  P.modals.or2EscVp = (m) => ({ title: 'Escalate to VP', sub: esc(m.t), body: `<div class="fld or3-vp"><label for="or2-vpn">Note for the VP</label><textarea class="inp" id="or2-vpn" name="note" rows="4" placeholder="What you have tried and what you need"></textarea><p class="or3-vph">${ic('clock', 14)}<span>The VP is asked to respond within 24 h. It is tracked under Your Actions.</span></p></div>`,
    foot: `<div class="t2-mf"><button type="button" class="btn" data-act="close">Cancel</button><button type="button" class="btn primary" data-act="or2EscVpSend" data-key="${esc(m.key)}">Send to VP</button></div>` });
  P.A.or2EscVpSend = (d) => { const x = cases().find((y) => y.k === d.key) || {}; P.S.modal = null; S.done = Object.assign(S.done || {}, { [d.key]: 1 }); logAct('Escalated to VP: ' + (x.t || d.key), 'VP of Sales', 'Within 24 h'); P.toast('Escalated to the VP · respond within 24 h · tracked under Your Actions'); };
  function actionsCard() {
    return card('Your Actions', '', `<div class="or3-al">${S.acts.slice(0, 6).map((a) => `<div class="or3-ar"><span class="or3-st ${a.done ? 'ok' : 'wait'}"><i></i>${a.done ? 'Done' : 'Open'}</span><div class="or3-cx"><b>${esc(a.what)}</b><span>${esc(a.at)} · Owner ${esc(a.owner)} · Due ${esc(a.due)}</span></div><span class="or3-af">${esc(a.after)}</span></div>`).join('')}</div><p class="or3-note">${ic('info', 13)}What happened after is what the order data shows; it does not prove the action caused it.</p>`);
  }

  /* ---------------- how each order came in: ONE path per order (23 Nov review: answers "influenced but self-placed / placed later") ---------------- */
  const PATHS = [
    ['during', 'SE placed it during a visit', 'Taken at the shop'],
    ['later', 'SE placed it after a visit or call', 'Placed by the SE up to 24 h later'],
    ['seonly', 'SE placed it, no visit or call logged', 'Check that the SE logs visits and calls'],
    ['infl', 'Self-placed after an SE visit or call', 'The customer ordered in the app after the SE’s visit or call'],
    ['org', 'Self-placed, no SE contact', 'No visit or call in the 24 h before'],
  ];
  const PATH_C = { during: '#163a7f', later: '#3d63b8', seonly: '#9db7ec', infl: '#12a08a', org: '#c4ccd9' };
  function pathOf(o) { const a = assoc(o); const A = chOf(o) !== 'self'; if (chOf(o) === 'withse') return 'during';
    if (A) return a.v && a.v.gap <= 90 ? 'during' : a.v || a.c ? 'later' : 'seonly';
    return a.v || a.c ? 'infl' : 'org'; }
  // contact before the order, exclusive (visit wins over call) so the three KPIs add up to all orders
  // 23 Nov user: an order the SE placed is SE contact even with no visit logged; it counts as a visit (orders are placed at the shop), same as the SE page
  // 24 Nov user: three placement channels (client reference prototype): on the SE's phone · on the mechanic's app with the SE at the shop · the mechanic alone
  const CHL = { se: 'SE’s phone', withse: 'Mechanic’s app, with SE', self: 'Mechanic alone' }; const CH_C = { se: '#163a7f', withse: '#3d63b8', self: '#c9d6f2' }; // 25 Nov: the chart remaps #9db7ec and #c9d6f2 to one blue, so these stay distinct
  const chOf = (o) => o.channel || (o.source === 'Assisted' ? 'se' : 'self');
  // ONE crediting rule for the whole page (KPIs, log, conversion rows): each order is credited once, to a visit if there was one, else to a call.
  // An order the SE placed, or the mechanic placed with the SE at the shop, counts as a visit even when no visit was logged ("visit not logged").
  const contact = (o) => { const a = assoc(o); return a.v ? 'visit' : a.c ? 'call' : (chOf(o) !== 'self' && o.se) ? 'visit' : 'none'; };
  const noLog = (o) => contact(o) === 'visit' && !assoc(o).v;
  const ACTL = (o) => { const c = contact(o); return c === 'visit' ? (noLog(o) ? 'Visit (not logged)' : 'Visit') : c === 'call' ? 'Call' : 'None'; };
  const isIn = (o) => { const c = assoc(o).c; return !!(c && c.dir === 'in'); };

  /* ---------------- AI line at the top (one finding, one action) ---------------- */
  function aiTop(w, os) {
    const n = os.length || 1; const vis = os.filter((o) => contact(o) === 'visit').length; const infl = os.filter((o) => pathOf(o) === 'infl');
    const st = storeConv(w).filter((r) => r.visits >= 20).sort((a, b) => a.per10 - b.per10); const team = teamPer10(w);
    const p = []; void vis; void infl;
    if (st.length && st[0].per10 < team * 0.7) p.push(`<b>${esc(st[0].name)}</b> gets ${st[0].per10.toFixed(1)} orders per 10 visits (team ${team.toFixed(1)}).`);
    if (!p.length) p.push(`<b>${pc(os.filter((o) => contact(o) !== 'none').length / n)}</b> of orders followed an SE visit or call.`);
    return `<div class="ds-ai ai-sum or3-ai" role="note">${P.ic('sparkle')}<span>${p.join(' ')}</span>${st.length && st[0].per10 < team * 0.7 ? `<a class="btn sm" href="${tabHref('analysis', { sec: 'visits' })}">See Why</a>` : ''}</div>`;
  }

  /* ---------------- global KPIs: all counts; the share is the second line ---------------- */
  // 23 Nov user: "why am I showing organic orders? focus on orders from visits and calls" · four KPIs
  function kpis(w, os, po) {
    if (P.per().cur === 'today') po = ords(1, 1); // Today compares with the same time yesterday, so the mix comes from yesterday's orders
    const n = os.length; const by = (f, xs) => (xs || os).filter(f).length;
    const vis = by((o) => contact(o) === 'visit'), cal = by((o) => contact(o) === 'call'); const inc = by((o) => contact(o) === 'call' && isIn(o));
    const A = actSum(scopeSes(), w.a, w.b); const visits = A.cv + A.uv;
    const can = os.filter(isCan); const vsL = P.per().cur === 'today' ? 'vs same time yesterday' : (P.per().cmpL || 'vs before').replace(/,? same days$/, '');
    const pv = po || []; const byP = (f) => pv.filter(f).length; const chg = (a, b, inv) => (P.delta ? `<span class="ds-vs">${esc(vsL)}</span> ${P.delta(a, b, { title: vsL, inv })}` : ''); /* 3 Dec user: all four KPIs carry the same kind of line, the change against the period before */
    const share = () => '';
    const k = (l, icon, v, foot, href, t) => P.kpiCard({ l, icon, v, foot, href, t });
    // 23 Nov comment "aren't any of these red?": every KPI shows its change vs before, green when better, red when worse
    void po; void vsL; void inc; void visits; // 25 Nov user: no "vs same time yesterday" lines on the KPIs
    return `<div class="c5-row or3-k">
      ${k('Orders placed', 'receipt', N(n), [chg(n, pv.length)], tabHref('log'), 'Orders placed in the period, every status, KAM excluded')}
      ${k('Orders after a visit', 'pin', N(vis), [chg(vis, byP((o) => contact(o) === 'visit'))], tabHref('analysis', { sec: 'visits' }), 'Orders that followed a completed SE visit to the same customer within ' + WINH() + ' h (a visit wins over a call; an SE-placed order with no visit logged counts as a visit) · change ' + vsL)}
      ${k('Orders after a call', 'phone', N(cal), [chg(cal, byP((o) => contact(o) === 'call'))], tabHref('analysis', { sec: 'visits' }), 'Orders that followed a connected SE call (outgoing or incoming) within ' + WINH() + ' h, with no visit before them · change ' + vsL)}
      ${k('Cancelled orders', 'refresh', N(can.length), [chg(can.length, byP(isCan), true)], tabHref('analysis', { sec: 'health' }), 'Orders placed in the period that are now cancelled · red when cancellations rose or are over 5% of orders · lost excludes duplicate orders and orders placed again within 7 days after a win-back call')}
    </div>`;
  }

  /* ---------------- conversion helpers (field activity is sample data in the prototype) ---------------- */
  const per10 = (orders, visits) => (visits ? (orders / visits) * 10 : 0);
  function storeConv(w) {
    const os = ords(w.a, w.b); const ses = scopeSes();
    return P.uniq(ses.map((s) => s.store)).map((st) => { const sx = ses.filter((s) => s.store === st); const A = actSum(sx, w.a, w.b); const vo = os.filter((o) => o.store === st && contact(o) === 'visit');
      const visits = A.cv + A.uv; const withO = visitsWithOrder(vo, null);
      return { id: st, name: stName(st), city: (D.cityById[(D.storeById[st] || {}).city] || {}).name || '', ses: sx, visits, orders: vo.length, withO, conv: withO / Math.max(1, visits), per10: per10(vo.length, visits), gpv: P.sum(vo.filter((o) => !isCan(o)), 'amount') / Math.max(1, visits) };
    }).filter((r) => r.visits > 0);
  }
  function teamPer10(w) { const r = storeConv(w); return per10(P.sum(r, 'orders'), P.sum(r, 'visits')); }
  function seConv(w) {
    const os = ords(w.a, w.b);
    return scopeSes().map((s) => { const A = actSum([s], w.a, w.b); const mine = os.filter((o) => o.se === s.id); const vo = mine.filter((o) => contact(o) === 'visit'); const visits = A.cv + A.uv;
      return { id: s.id, s, visits, orders: vo.length, per10: per10(vo.length, visits), infl: mine.filter((o) => pathOf(o) === 'infl').length, noLog: mine.filter((o) => pathOf(o) === 'seonly').length };
    }).filter((r) => r.visits >= 5);
  }
  const secH = (id, t) => `<h2 class="or3-sec" id="or-sec-${id}">${t}</h2>`;
  const aiLine = (txt, btn, tip) => (btn ? `<div class="or7-act">${btn}</div>` : ''); const aiLine0 = (txt, btn, tip) => `<div class="ds-ai ai-sum or3-ai${tip ? ' one' : ''}" role="note"${tip ? ` title="${esc(tip)}"` : ''}>${P.ic('sparkle')}<span>${txt}</span>${btn || ''}</div>`;
  const nudgeBtn = (ses, text, l) => (ses.length ? `<button type="button" class="btn sm" data-act="modal" data-n="nudge" data-ses="${esc(ses.join(','))}" data-text="${esc(text.slice(0, 160))}">${esc(l)}</button>` : '');
  const barCell = (v, max, c, mark) => `<span class="or3-bc"><span class="or3-bt"><i style="width:${Math.max(2, Math.min(100, (v / Math.max(max, 1e-9)) * 100)).toFixed(1)}%;background:${FILL(c)}"></i>${mark != null ? `<em style="left:${Math.min(100, (mark / Math.max(max, 1e-9)) * 100).toFixed(1)}%" title="Team"></em>` : ''}</span></span>`;
  /* ---------------- all cases and the existing workflow views (not a tab: opened from Overview) ---------------- */
  const QV = { all: 'All Cases', attention: 'Orders That Need You', cancels: 'Cancellations and Win-back', complaints: 'Returns and Complaints', stock: 'Stock-outs and Part Requests', retappr: 'Return Approvals', warranty: 'Warranty Claims', escal: 'Escalations and Time Limits', requests: 'SE Requests and Disputes', actions: 'Your Actions' };
  function queueView(R) {
    const q = QV[R.q.queue] ? R.q.queue : 'all'; const L = cases();
    const nav = `<div class="or3-qn"><a class="or3-back" href="#/orders">${ic('left', 14)}Orders &amp; Service</a><span class="or3-qt">${esc(QV[q])}</span><span class="sp"></span>${seg('or2Q', [['all', 'All'], ['attention', 'Orders'], ['cancels', 'Win-back'], ['warranty', 'Warranty'], ['complaints', 'Returns'], ['stock', 'Stock'], ['escal', 'Time limits'], ['requests', 'Requests']], q, 'Case type')}</div>`;
    let body;
    if (q === 'all') body = `${card(`All Cases · ${L.length}`, `<span class="or3-pill">${N(L.filter((x) => x.mine && !x.handled).length)} need your action</span>`, `<div class="or3-cl">${L.map((x) => `${caseRow(x)}<div class="or3-why">${esc(x.why)}${x.handled ? ` <button type="button" class="or3-lnk" data-act="or2Undo" data-key="${x.k}">Undo</button>` : ''}</div>`).join('')}</div>`, 'or3-na')}${actionsCard()}`;
    else if (q === 'requests') body = `<div class="or3-legacy">${X.partReqs()}${X.disputes(R)}</div>`;
    else if (q === 'actions') body = actionsCard();
    else body = `<div class="or3-legacy">${X[q](R)}</div>`;
    return nav + body;
  }
  P.A.or2Q = (d) => { P.go(orHref({ queue: d.v })); return false; };

  /* =============================== TAB 2 · ORDER LOG =============================== */
  const VIEWS = [['all', 'All orders'], ['attn', 'Needs attention'], ['risk', 'Delayed or stuck'], ['open', 'Awaiting delivery'], ['can', 'Cancelled'], ['ret', 'Returns'], ['hv', 'High value'], ['repcan', 'Repeat cancellers'], ['repret', 'Repeat returns']].concat(PATHS.map(([k, l]) => ['p-' + k, l]));
  // 22 Dec user: the Issue column and its filter share this one list, so every tag can be filtered and every filter shows as a tag
  const FLAGS = [['burst', 'Order burst', 'crit'], ['delay', 'Delayed', 'crit'], ['hv', 'High-value delay', 'crit'], ['repcanse', 'Repeat cancellations (SE)', 'warn'], ['repcan', 'Repeat cancellations (customer)', 'warn'], ['wb', 'No win-back call', 'warn'], ['pickup', 'Pickup overdue', 'warn']];
  function flagger() {
    const rcS = repCanSE(); const g = P.groupBy(D.orders.filter((o) => o.daysAgo <= 14 && inScope(o) && isCan(o)), (o) => o.mech); const rcM = new Set(Object.keys(g).filter((m) => g[m].length >= 2));
    const can14 = (o) => isCan(o) && o.daysAgo <= 14;
    const T = { burst: (o) => !!o.burst, delay: delayed, hv: (o) => o.amount >= 5000 && delayed(o), repcanse: (o) => can14(o) && rcS.has(o.se), repcan: (o) => can14(o) && rcM.has(o.mech), wb: (o) => can14(o) && X.wb(o).stage === 'Not called', pickup: (o) => o.status === 'Returning' && o.daysAgo > 2 };
    return (o) => FLAGS.filter((x) => T[x[0]](o));
  }
  function logRows(w, R) {
    const v = R.q.view || S.lv || 'all'; const f = S.lf || {};
    let os = D.orders.filter((o) => o.daysAgo >= w.a && o.daysAgo <= (v === 'repcan' || v === 'repret' ? Math.max(w.b, 14) : w.b) && inScope(o) && !o.kam && o.se); // KAM and orders with no SE excluded, so the log matches the KPIs
    const attIds = new Set(X.attnRows().map((o) => o.id));
    const rep = (fn) => { const g = P.groupBy(D.orders.filter((o) => o.daysAgo <= 14 && inScope(o) && fn(o)), (o) => o.mech); return new Set(Object.keys(g).filter((m) => g[m].length >= 2)); };
    if (v === 'attn') os = os.filter((o) => attIds.has(o.id)); if (v === 'risk') os = os.filter(delayed); if (v === 'open') os = os.filter(awaiting); if (v === 'can') os = os.filter(isCan); if (v === 'ret') os = os.filter(isRet); if (v === 'hv') os = os.filter((o) => o.amount >= 5000 && !isCan(o));
    if (v === 'repcan') { const s = rep(isCan); os = os.filter((o) => isCan(o) && s.has(o.mech)); } if (v === 'repret') { const s = rep(isRet); os = os.filter((o) => isRet(o) && s.has(o.mech)); }
    if (/^p-/.test(v)) os = os.filter((o) => pathOf(o) === v.slice(2));
    if (R.q.mech) os = os.filter((o) => o.mech === R.q.mech);
    if (f.status) os = os.filter((o) => (f.status === 'Returned' ? isRet(o) : f.status === 'Placed' ? awaiting(o) && !delayed(o) : o.status === f.status)); if (f.src) os = os.filter((o) => byOf(o) === f.src); if (f.int) os = os.filter((o) => contact(o) === f.int);
    // 22 Dec user: no SE filter, the search finds SEs by name
    // 22 Dec user: search beside the filters; every word must match the order ID, mechanic, SE, dark store or city
    const ws = String(S.lq || '').toLowerCase().split(/\s+/).filter(Boolean);
    if (ws.length) os = os.filter((o) => { const t = [o.id, (D.mechById[o.mech] || {}).name, seName(o.se), stName(o.store), (D.cityById[o.city] || {}).name].join(' ').toLowerCase(); return ws.every((x) => t.includes(x)); });
    if (f.flag) { const fl = flagger(); os = os.filter((o) => fl(o).some((x) => x[0] === f.flag)); }
    return { v, rows: os.map((o) => Object.assign(Object.create(o), { id: o.id, _a: assoc(o), _att: attIds.has(o.id) || delayed(o) })) };
  }
  function orderLog(R) {
    const w = win(); const { v, rows } = logRows(w, R); const f = S.lf || {};
    const dd = (id, l, opts, cur) => P.ddF('or2' + id, l, [['', 'All', null]].concat(opts.map((x) => [x[0], x[1], null])), cur || '', 'or2Lf_' + id, { on: !!cur });
    // 23 Nov user: fewer filters (no View, Value, Beat Plan or Reason); SE activity has no "Visit and call"; filters sit right of the title
    const VL = (VIEWS.find((x) => x[0] === v) || [])[1];
    const srch = `<label class="tsearch">${ic('search')}<span class="sr">Search orders</span><input id="or2-lq" data-in="or2Lq" autocomplete="off" value="${esc(S.lq || '')}" placeholder="Search order, mechanic or SE">${S.lq ? `<button type="button" class="or3-qx" data-act="or2LqClr" aria-label="Clear search">${ic('x', 14)}</button>` : ''}</label>`;
    const tools = `<div class="or3-lf">${srch}${v !== 'all' && VL ? `<a class="or3-chip" href="${tabHref('log')}" title="Show all orders">${esc(VL)}${ic('x', 12)}</a>` : ''}${dd('status', 'Status', ['Placed', 'Delivered', 'Not delivered', 'Cancelled', 'Returned'].map((x) => [x, x, '']), f.status)}${dd('src', 'Placed by', [['se', 'SE'], ['cust', 'Customer']].map(([k2, l]) => [k2, l, '']), f.src)}${dd('int', 'SE activity', [['visit', 'Visit', ''], ['call', 'Call', ''], ['none', 'None', '']], f.int)}${dd('flag', 'Issue', FLAGS.map(([k2, l]) => [k2, l, '']), f.flag)}${['status', 'src', 'int', 'flag'].some((k) => f[k]) ? '<button type="button" class="or3-lnk" data-act="or2LfClr">Clear</button>' : ''}</div>`;
    const fl0 = flagger(); const flag = (o) => { const x = fl0(o); return x.some((t) => t[0] === 'hv') ? x.filter((t) => t[0] !== 'delay') : x; }; // High-value delay already says Delayed; the Delayed filter still finds these orders
    // 22 Dec user: only Placed and Amount sort; newest first to start
    const cols = [
      { k: 'id', nosort: 1, l: 'Order', lock: 1, r: (o) => `<b class="mono">${o.id}</b>` },
      { k: 'mech', nosort: 1, l: 'Mechanic', v: (o) => D.mechById[o.mech].name, r: (o) => `<b class="or3-nm">${esc(D.mechById[o.mech].name)}</b>` },
      { k: 'se', nosort: 1, l: 'SE', v: (o) => seName(o.se), r: (o) => (o.se ? esc(seName(o.se)) : '<span class="muted">No SE</span>') },
      { k: 'store', nosort: 1, l: 'Dark store', v: (o) => stName(o.store), r: (o) => `${esc(stName(o.store))}<div class="small muted">${esc((D.cityById[o.city] || {}).name || '')}</div>` },
      { k: 'daysAgo', l: 'Placed', v: (o) => -X.placedAgoMin(o), r: (o) => `<span class="small">${X.odate(o)}</span>` },
      { k: 'amount', l: 'Amount', num: 1, r: (o) => `<b class="num">${P.inr(o.amount, { full: 1 })}</b>${o.kam ? ' ' + P.badge('KAM', 'dark') : ''}` },
      { k: 'partnr', nosort: 1, l: 'Partnr', num: 1, hide: 1, r: (o) => (o.partnr ? P.inr(o.partnr, { full: 1 }) : '<span class="faint">—</span>') },
      { k: 'status', nosort: 1, l: 'Status', v: (o) => o.status, r: (o) => X.stB(o.status) },
      { k: 'source', nosort: 1, l: 'Placed by', v: (o) => byOf(o), r: (o) => `<span class="small">${byOf(o) === 'se' ? 'SE' : 'Customer'}</span>` },
      { k: 'int', nosort: 1, l: 'SE activity', v: (o) => ACTL(o), r: (o) => `<span class="small">${esc(ACTL(o).replace(' (not logged)', ''))}</span>${o._a.sim ? '<span class="or3-sim" title="Sample data">· sample</span>' : ''}` }, // same rule as the KPIs
      { k: 'flag', nosort: 1, l: 'Issue', v: (o) => flag(o).length, r: (o) => P.tagsMore(flag(o).sort((a, b) => (b[0] === f.flag) - (a[0] === f.flag)).map(([, l, t]) => P.badge(l, t))) || '<span class="faint">—</span>' },
      // 23 Nov user: no Call / Check icons in the rows; the row opens the order
    ];
    const viewsSeg = '';
    let tbl = P.table({ id: 'or2-log', rows, cols, noun: 'orders', sizeRows: () => D.orders.filter((o) => o.daysAgo <= 14 && inScope(o) && !o.kam && o.se).map((o) => Object.assign(Object.create(o), { id: o.id, _a: assoc(o) })), noCols: true, exportIcon: true, sort: { k: 'daysAgo', d: -1 }, rowAct: { act: 'modal', args: (o) => ({ n: 'or2Ord', id: o.id }) }, pageSize: 25, export: true,
        empty: { t: 'No orders match', s: 'Change the search, the filters or the period.' } });
    // 23 Nov comment: the Export button sits beside the filters; the table's own toolbar row (count + export) goes
    let exp = ''; tbl = tbl.replace(/<button class="btn sm icon" data-act="export"[\s\S]*?<\/button>/, (m0) => { exp = m0; return ''; }).replace(/<div class="tbar">(?:\s|<span class="sp"><\/span>|<span class="muted small">[^<]*<\/span>|<!--[\s\S]*?-->)*<\/div>/, ''); /* 8 Dec comment: Export always leaves the table toolbar for the right end of the filters, whatever else the toolbar holds */
    return `<section class="or3-log2"><div class="or3-lh"><h3>Order Log</h3>${viewsSeg}${tools.replace(/<\/div>$/, exp + '</div>')}</div>
      ${tbl}</section>`;
  }
  const byOf = (o) => (chOf(o) === 'se' ? 'se' : 'cust'); // 25 Nov user: placed by the SE (on their phone) or by the customer (in the app, with or without the SE there)
  ['status', 'src', 'int', 'flag'].forEach((k) => { P.C['or2Lf_' + k] = (v) => { S.lf = S.lf || {}; S.lf[k] = v || ''; if (P.S.t && P.S.t['or2-log']) P.S.t['or2-log'].p = 0; }; });
  const lqSet = (v) => { S.lq = v; if (P.S.t && P.S.t['or2-log']) P.S.t['or2-log'].p = 0; };
  P.I.or2Lq = (v) => lqSet(v);
  P.A.or2LqClr = () => { lqSet(''); setTimeout(() => { const el = document.getElementById('or2-lq'); if (el) el.focus(); }, 0); };
  P.A.or2LfClr = () => { S.lf = {}; };
  P.C.or2View = (v) => { P.go(tabHref('log', { view: v === 'all' ? null : v })); return false; };

  /* =============================== TAB · ANALYSIS (23 Nov review: each section once, a question as its title, one AI line + one action) =============================== */
  // 23 Nov user: rebuilt from the original Orders brief (Module 3 · Order Analysis), with the later rules: plain noun titles,
  // solid chart colours, one chart per job, no repeated KPIs. Sections: Order Trends · Assisted vs Self-Placed · Beat Plan Effectiveness ·
  // Dark Store Performance · SE Performance · Service Health · Win-back Recovery. Urgent items stay in Needs Your Attention (no 3.8 list).
  function analysis(R) {
    const w = win(); const os = ords(w.a, w.b);
    if (R.q.sec && S._sec !== R.q.sec) { S._sec = R.q.sec; [60, 250].forEach((t) => setTimeout(() => { const el = document.getElementById('or-sec-' + ({ cancel: 'cancel', delivery: 'cancel', check: 'cancel', health: 'cancel', win: 'cancel', calls: 'conv', visits: 'conv', ses: 'geo', beat: 'conv', store: 'geo', stores: 'geo', tbl: 'geo', trend: 'trend', value: 'value', cust: 'cust', delivery: 'del', paths: 'src', value: 'src', cust: 'src', stores: 'store' }[R.q.sec] || R.q.sec)); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start' }); }, t)); }
    return `<div class="c5-row or3-row or6-eq or7-top">${anIntel(w, os)}${anTrend3(w, os)}</div><div class="c5-row or3-row or6-eq">${anSrc2(w, os)}${anValue3(w, os)}</div><div class="c5-row or3-row or6-eq">${anCust3(w)}${anConv2(w, os)}</div>${anDel3(w, os)}${anGeo(w, os)}`; // 23 Nov user: customers, conversion and cancellations in one row; no win-back card
  }
  // shared chart pieces (solid colours; problems use status red / orange; bars 8px corners, 2px gaps; hover tooltip)
  const PROB_C = { can: ST.bad, nd: ST.warn, ret: '#c4ccd9' };
  const hbList = (rows) => `<div class="or3-hbl">${rows.map((r) => `<${r.href ? `a href="${r.href}"` : 'div'} class="or3-hbr" tabindex="0"><span class="l"><b>${esc(r.l)}</b>${r.sub ? `<small>${r.sub}</small>` : ''}</span><span class="trk">${r.seg.filter((g) => g.w > 0).map((g) => `<i style="width:${Math.min(100, g.w * 100).toFixed(1)}%;background:${r.seg.length === 1 && !/^#e3827a|^#efa266/i.test(g.c) ? 'linear-gradient(90deg,#9db7ec 0%,#7d9de0 45%,#5b80d0 80%,#3d63b8 100%)' : FILL(g.c)}"></i>`).join('')}</span><b class="num">${r.v}</b>${r.tip ? `<div class="or3-tip">${r.tip}</div>` : ''}</${r.href ? 'a' : 'div'}>`).join('')}</div>`;
  const tipRows = (title, xs) => `<b>${esc(title)}</b>${xs.map(([l, v, c]) => `<span>${c ? `<i style="background:${DOT(c)}"></i>` : ''}${esc(l)}<em class="num">${v}</em></span>`).join('')}`;
  const seCell = (s, sub) => `<span class="or3-se">${P.av(s.name, s.photo, 'sm')}<span><b class="or3-nm">${esc(s.name)}</b><small>${esc(sub != null ? sub : stName(s.store))}</small></span></span>`;
  const nudgeX = (s, text) => `<span data-stop="1"><button type="button" class="btn xs" data-act="modal" data-n="nudge" data-ses="${s.id}" data-text="${esc(text.slice(0, 160))}">Nudge</button></span>`;
  const callX = (s) => `<span data-stop="1"><button type="button" class="t2-ib" data-act="call" data-se="${s.id}" title="Call ${esc(s.name)}" aria-label="Call ${esc(s.name)}">${ic('phone', 15)}</button></span>`;
  const fst2 = (s) => s.name.split(' ')[0];
  const tbl = (id, rows, cols, sortK, pageSize, rowGo) => P.table({ id, rows, cols, noun: 'SEs', bar: false, noCols: true, export: false, pageSize: pageSize || 6, sort: { k: sortK, d: 1 }, rowGo });
  const stF = () => (S.anSt && D.storeById[S.anSt] ? S.anSt : '');
  P.C.or2AnSt = (v) => { S.anSt = v || ''; };

  // 14-day stacked columns with a hover card; series [{l, c, f}] over the orders of each day; pct=true shows each day as 100%
  const cols14 = (series, label, pct) => { const days = []; for (let d = 13; d >= 0; d--) { const x = ords(d, d); days.push({ d, v: series.map((sr) => x.filter(sr.f).length) }); }
    const mx = pct ? 1 : Math.max(1, ...days.map((x) => P.sum(x.v, (v) => v)));
    return `<div class="or3-tb" role="img" aria-label="${esc(label)}">${days.map((x) => { const t = P.sum(x.v, (v) => v); const h = pct ? (t ? 100 : 0) : (t / mx) * 100;
      return `<div class="col" tabindex="0"><div class="ar"><div class="stk" style="height:${Math.max(t ? 2 : 0, h).toFixed(1)}%">${series.map((sr, i) => (x.v[i] ? `<i style="flex:${x.v[i]};background:${sr.c}"></i>` : '')).reverse().join('')}</div></div><span>${x.d === 0 ? 'Today' : x.d % 3 === 0 ? dLbl(x.d) : ''}</span>
        <div class="or3-tip"><b>${esc(dLblL(x.d))}</b>${series.map((sr, i) => `<span><i style="background:${sr.c}"></i>${esc(sr.l)}<em class="num">${N(x.v[i])}${pct && t ? ` · ${pc(x.v[i] / t)}` : ''}</em></span>`).join('')}<span class="t">Total<em class="num">${N(t)}</em></span></div></div>`; }).join('')}</div>
      <div class="or3-key">${series.map((sr) => `<span><i style="background:${sr.c}"></i>${esc(sr.l)}</span>`).join('')}</div>`; };
  const stat = (l, v, sub) => `<div class="or6-st"><span>${l}</span><b class="num">${v}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
  const C_A = '#163a7f', C_S = '#9db7ec', C_V = '#163a7f', C_C = '#3d63b8', C_B = '#3d63b8', C_N = '#c4ccd9'; // 23 Nov user: the app's blue family only

  /* 3.1 Order Trends: one line with a metric switch (orders · GMV · average order), then outcomes as stacked columns */
  P.A.or2TrM = (d) => { S.trM = d.v; };
  function anTrend(w, os) {
    const m = ['orders', 'gmv', 'aov'].includes(S.trM) ? S.trM : 'orders';
    const lab = [], v = [], pv = [];
    for (let d = 13; d >= 0; d--) { const x = ords(d, d), y = ords(d + 7, d + 7); const f = (xs) => { const live = xs.filter((o) => !isCan(o)); return m === 'orders' ? xs.length : m === 'gmv' ? P.sum(live, 'amount') : live.length ? P.sum(live, 'amount') / live.length : 0; }; lab.push(d === 0 ? 'Today' : dLbl(d)); v.push(Math.round(f(x))); pv.push(Math.round(f(y))); }
    const fmt = m === 'orders' ? (x) => N(x) : (x) => K(x);
    const line = P.ch.line({ labels: lab, h: 220, skipLabel: 3, fmt, series: [{ l: 'This period', c: '#163a7f', v, area: true }, { l: 'Same day last week', c: '#9db7ec', v: pv, dash: true }] });
    const sw = seg('or2TrM', [['orders', 'Orders'], ['gmv', 'GMV'], ['aov', 'Avg order']], m, 'Metric');
    const out = cols14([{ l: 'Delivered', c: '#163a7f', f: isDel }, { l: 'In progress', c: '#9db7ec', f: (o) => awaiting(o) }, { l: 'Not delivered or returned', c: '#c4ccd9', f: (o) => o.status === 'Not delivered' || isRet(o) }, { l: 'Cancelled', c: '#e3827a', f: isCan }], 'Order outcomes per day, last 14 days');
    const M0 = M(os);
    const txt = `<b>${N(M0.n)}</b> orders · <b>${K(M0.gmv)}</b> GMV · average order <b>${K(M0.aov)}</b> · <b>${pc(M0.canRate)}</b> cancelled`;
    return `${secH('trend', 'Order Trends')}${aiLine(txt, '', 'KAM orders (over ₹50,000) excluded. Hover the charts for each day.')}
      <div class="c5-row or3-row">${card('Orders Over Time', sw, line + `<div class="or3-key"><span><i style="background:#163a7f"></i>This period</span><span><i style="background:#9db7ec"></i>Same day last week</span></div>`, 's6')}${card('Order Outcomes', '<span class="or3-note">Last 14 days</span>', out, 's6')}</div>`;
  }

  /* 3.2 Assisted vs Self-Placed: placement channel (100% bar) kept apart from SE contact before the order (visit · call · both · neither) */
  function anSrc(w, os) {
    const n = Math.max(1, os.length); const A = os.filter((o) => o.source === 'Assisted'), Sf = os.filter((o) => o.source !== 'Assisted');
    const gm = (xs) => P.sum(xs.filter((o) => !isCan(o)), 'amount'); const av = (xs) => { const l = xs.filter((o) => !isCan(o)); return l.length ? gm(xs) / l.length : 0; };
    const ch100 = `<div class="or5-bar lg"><span class="or5-sg" style="flex:${Math.max(A.length, 0.001)};background:${C_A}" tabindex="0"><div class="or3-tip"><b>SE-assisted</b><span>Orders<em class="num">${N(A.length)}</em></span><span>GMV<em class="num">${K(gm(A))}</em></span></div></span><span class="or5-sg" style="flex:${Math.max(Sf.length, 0.001)};background:${C_S}" tabindex="0"><div class="or3-tip"><b>Self-placed</b><span>Orders<em class="num">${N(Sf.length)}</em></span><span>GMV<em class="num">${K(gm(Sf))}</em></span></div></span></div>
      <div class="or6-sts"><div class="or6-sg"><i style="background:${C_A}"></i><b>SE-assisted</b>${stat('Orders', N(A.length), '')}${stat('GMV', K(gm(A)), '')}${stat('Avg order', K(av(A)), '')}</div><div class="or6-sg"><i style="background:${C_S}"></i><b>Self-placed</b>${stat('Orders', N(Sf.length), '')}${stat('GMV', K(gm(Sf)), '')}${stat('Avg order', K(av(Sf)), '')}</div></div>`;
    const k = (x) => assoc(x).k; const cnt = { visit: os.filter((o) => k(o) === 'visit').length, call: os.filter((o) => k(o) === 'call').length, both: os.filter((o) => k(o) === 'both').length, none: os.filter((o) => k(o) === 'none').length };
    const mx = Math.max(1, ...Object.values(cnt));
    const contact = hbList([['visit', 'After a visit only', C_V], ['call', 'After a call only', C_C], ['both', 'After a visit and a call', C_B], ['none', 'No recorded SE contact', C_N]].map(([kk, l, col]) => ({ l, sub: `${pc(cnt[kk] / n)} of orders`, v: N(cnt[kk]), seg: [{ w: cnt[kk] / mx, c: col }], tip: tipRows(l, [['Orders', N(cnt[kk])], ['SE-assisted', N(os.filter((o) => k(o) === kk && o.source === 'Assisted').length)], ['Self-placed', N(os.filter((o) => k(o) === kk && o.source !== 'Assisted').length)]]) })));
    const trend = cols14([{ l: 'SE-assisted', c: C_A, f: (o) => o.source === 'Assisted' }, { l: 'Self-placed', c: C_S, f: (o) => o.source !== 'Assisted' }], 'Order source mix per day', true);
    const st = P.uniq(os.map((o) => o.store)).map((id) => { const x = os.filter((o) => o.store === id); return { id, n: x.length, a: x.filter((o) => o.source === 'Assisted').length }; }).filter((r) => r.n >= 5).sort((a, b) => b.a / b.n - a.a / a.n);
    const stL = hbList(st.slice(0, 8).map((r) => ({ l: stName(r.id), sub: `${N(r.n)} orders`, v: pc(r.a / r.n), seg: [{ w: r.a / r.n, c: C_A }, { w: 1 - r.a / r.n, c: C_S }], tip: tipRows(stName(r.id), [['SE-assisted', N(r.a), C_A], ['Self-placed', N(r.n - r.a), C_S]]) })));
    const txt = `<b>${pc(A.length / n)}</b> of orders were SE-assisted · self-placed orders average <b>${K(av(Sf))}</b> vs <b>${K(av(A))}</b> assisted · <b>${pc(cnt.none / n)}</b> had no recorded SE contact`;
    return `${secH('src', 'Order Sources')}${aiLine(txt, '', 'Placement channel (who placed the order) and SE contact (a visit or call by the same SE to the same customer in the ' + WINH() + ' h before) are separate: a self-placed order can still follow a visit. Neither proves the visit caused the order.')}
      <div class="c5-row or3-row or6-eq">${card('Placement Channel', `<span class="or3-note">${esc(w.label)}</span>`, ch100, 's6')}${card('SE Contact Before the Order', '<span class="or3-note">Visit or call in the ' + WINH() + ' h before</span>', contact, 's6')}</div>`;
  }

  /* 3.3 Beat Plan Effectiveness: visit and call funnels, planned vs unplanned outcomes, SE adherence × conversion matrix */
  function seBeat(w) {
    const os = ords(w.a, w.b);
    return scopeSes().map((s) => { const A1 = actSum([s], w.a, w.b); const mine = os.filter((o) => o.se === s.id); const vo = visitsWithOrder(mine.filter((o) => assoc(o).v), null); const done = A1.cv + A1.uv;
      return { id: s.id, s, pv: A1.pv, cv: A1.cv, uv: A1.uv, adh: A1.pv ? A1.cv / A1.pv : 0, conv: done ? vo / done : 0, done, gmv: P.sum(mine.filter((o) => !isCan(o)), 'amount'), n: mine.length, asst: mine.filter((o) => o.source === 'Assisted').length, vis: mine.filter((o) => assoc(o).v).length, cal: mine.filter((o) => assoc(o).c).length, pl: mine.filter((o) => assoc(o).pl === 'planned').length, up: mine.filter((o) => assoc(o).pl === 'unplanned').length, prob: mine.filter((o) => isCan(o) || isRet(o)).length, asg: (s.mechs || []).length }; }).filter((r) => r.pv >= 3);
  }
  function anBeat(w, os) {
    const A = actSum(scopeSes(), w.a, w.b);
    const pvO = visitsWithOrder(os.filter((o) => assoc(o).v && assoc(o).v.planned), null), uvO = visitsWithOrder(os.filter((o) => assoc(o).v && !assoc(o).v.planned), null);
    const pvG = P.sum(os.filter((o) => assoc(o).v && assoc(o).v.planned && !isCan(o)), 'amount');
    const pcO = callsWithOrder(os.filter((o) => assoc(o).c && assoc(o).c.planned), null); const pcG = P.sum(os.filter((o) => assoc(o).c && assoc(o).c.planned && !isCan(o)), 'amount');
    const fun = (title, sub, steps, foot) => { const mx = Math.max(1, steps[0][1]); return `<div class="or5-fn"><div class="h"><b>${esc(title)}</b><small>${esc(sub)}</small></div>${steps.map(([l, v, col], i) => `<div class="st">${i ? `<span class="rt">${pc(v / Math.max(1, steps[i - 1][1]))}</span>` : ''}<div class="bx" style="width:${Math.max(22, (v / mx) * 100).toFixed(1)}%;background:${col}"><b class="num">${N(v)}</b></div><span class="l">${esc(l)}</span></div>`).join('')}${foot ? `<div class="ft">${foot}</div>` : ''}</div>`; };
    const funnels = `<div class="or5-fns two">${fun('Planned Visits', 'From the AI beat plan', [['Planned', A.pv, '#9db7ec'], ['Completed', A.cv, '#3d63b8'], ['Followed by an order', pvO, '#163a7f']], `<b class="num">${K(pvG)}</b> GMV · conversion ${pc(pvO / Math.max(1, A.cv))} of completed visits`)}${fun('Planned Calls', 'From the AI beat plan', [['Attempted', A.ca, '#9db7ec'], ['Connected', A.cc, '#3d63b8'], ['Followed by an order', pcO, '#163a7f']], `<b class="num">${K(pcG)}</b> GMV · conversion ${pc(pcO / Math.max(1, A.cc))} of connected calls`)}</div>`;
    // planned vs unplanned outcomes (an order counts once: planned wins when both apply)
    const grp = [['Planned visits', (o) => assoc(o).v && assoc(o).v.planned], ['Unplanned visits', (o) => assoc(o).v && !assoc(o).v.planned && !(assoc(o).c && assoc(o).c.planned)], ['Planned calls', (o) => !(assoc(o).v && assoc(o).v.planned) && assoc(o).c && assoc(o).c.planned], ['Unplanned calls', (o) => !assoc(o).v && assoc(o).c && !assoc(o).c.planned], ['No recorded SE contact', (o) => assoc(o).k === 'none']].map(([l, f]) => { const x = os.filter(f); return { l, n: x.length, g: P.sum(x.filter((o) => !isCan(o)), 'amount') }; });
    const mxg = Math.max(1, ...grp.map((g) => g.n));
    const pu = hbList(grp.map((g, i) => ({ l: g.l, sub: K(g.g) + ' GMV', v: N(g.n), seg: [{ w: g.n / mxg, c: ['#163a7f', '#9db7ec', '#3d63b8', '#9db7ec', '#c4ccd9'][i] }], tip: tipRows(g.l, [['Orders', N(g.n)], ['GMV', K(g.g)]]) })));
    // SE matrix: x = beat adherence, y = visit-to-order conversion, bubble = GMV; quadrant lines at the team values
    const rows = seBeat(w); const tA = P.sum(rows, 'cv') / Math.max(1, P.sum(rows, 'pv')); const tC = rows.length ? rows.reduce((a, r) => a + r.conv * r.done, 0) / Math.max(1, P.sum(rows, 'done')) : 0;
    const W = 560, H = 300, L0 = 44, B0 = 30, xMax = 1, yMax = Math.max(0.2, ...rows.map((r) => r.conv)) * 1.1, gMax = Math.max(1, ...rows.map((r) => r.gmv));
    const X0 = (v) => L0 + (W - L0 - 12) * (v / xMax), Y0 = (v) => 10 + (H - 10 - B0) * (1 - v / yMax);
    const quad = (r) => (r.adh >= tA ? (r.conv >= tC ? ['Follows the plan, converts', '#163a7f'] : ['Follows the plan, low conversion', '#e3827a']) : r.conv >= tC ? ['Converts off the plan', '#9db7ec'] : ['Low adherence, low conversion', '#9db7ec']);
    const dots = rows.map((r) => { const q = quad(r); return `<circle cx="${X0(r.adh).toFixed(1)}" cy="${Y0(r.conv).toFixed(1)}" r="${(5 + 9 * Math.sqrt(r.gmv / gMax)).toFixed(1)}" fill="${q[1]}" fill-opacity=".75" stroke="#fff" stroke-width="1.5" data-act="go" data-href="${P.L.se(r.id, 'vc')}" style="cursor:pointer"><title>${esc(r.s.name)} · adherence ${pc(r.adh)} · conversion ${pc(r.conv)} · ${K(r.gmv)} GMV · ${q[0]}</title></circle>`; }).join('');
    const ax = [0, 0.25, 0.5, 0.75, 1].map((v) => `<text x="${X0(v)}" y="${H - 10}" text-anchor="middle" class="or6-ax">${pc(v)}</text>`).join('') + [0, yMax / 2, yMax].map((v) => `<text x="${L0 - 6}" y="${Y0(v) + 4}" text-anchor="end" class="or6-ax">${pc(v)}</text>`).join('');
    const mtx = `<div class="or6-mx"><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="SEs by beat adherence and visit-to-order conversion"><line x1="${L0}" x2="${W - 12}" y1="${Y0(0)}" y2="${Y0(0)}" stroke="#e6ebf2"/><line x1="${X0(tA)}" x2="${X0(tA)}" y1="10" y2="${H - B0}" stroke="#8a96b3" stroke-width="1.5" stroke-dasharray="4 4"/><line x1="${L0}" x2="${W - 12}" y1="${Y0(tC)}" y2="${Y0(tC)}" stroke="#8a96b3" stroke-width="1.5" stroke-dasharray="4 4"/>${ax}${dots}<text x="${W - 14}" y="22" text-anchor="end" class="or6-q">Follows the plan, converts</text><text x="${W - 14}" y="${H - B0 - 8}" text-anchor="end" class="or6-q">Follows the plan, low conversion</text><text x="${L0 + 6}" y="22" class="or6-q">Converts off the plan</text><text x="${L0 + 6}" y="${H - B0 - 8}" class="or6-q">Low adherence, low conversion</text></svg>
      <div class="or6-axl"><span>Beat plan adherence (completed ÷ planned visits) →</span><span>Dashed lines = team · bubble size = GMV · click a bubble for the SE</span></div></div>`;
    const lowC = rows.filter((r) => r.adh >= tA && r.conv < tC * 0.7);
    const txt = `<b>${pc(A.cv / Math.max(1, A.pv))}</b> of planned visits completed · <b>${pc(pvO / Math.max(1, A.cv))}</b> followed by an order · <b>${N(lowC.length)}</b> SEs follow the plan but convert poorly`;
    const btn = lowC.length ? nudgeBtn(lowC.slice(0, 8).map((r) => r.id), 'You are following your beat plan well, but few visits end in an order. Ask for the order before you leave every shop and pitch this week’s offer.', `Nudge ${Math.min(8, lowC.length)} SEs`) : '';
    return `${secH('beat', 'Beat Plan Effectiveness')}${aiLine(txt, btn, 'Conversion uses completed visits (or connected calls) as the denominator; several orders after one visit count once. An order is linked to a visit or call within ' + WINH() + ' h; this is an association, not proof of cause.')}
      ${card('Visit and Call Funnels', `<span class="or3-note">${esc(w.label)}</span>`, funnels)}
      <div class="c5-row or3-row or6-eq">${card('Orders by Activity Type', '<span class="or3-note">Each order counted once · planned wins</span>', pu, 's6')}${card('SE Adherence and Conversion', `<span class="or3-note">${N(rows.length)} SEs</span>`, rows.length ? mtx : P.empty('Not enough beat plan data', 'SEs need 3+ planned visits in the period.', 'route'), 's6')}</div>`;
  }

  /* 3.4 Dark Store Performance: one sortable table */
  function anStore(w, os) {
    const po = ords(w.pa, w.pb); const A_ = (sx) => actSum(sx, w.a, w.b);
    const rows = P.uniq(os.map((o) => o.store)).map((id) => { const x = os.filter((o) => o.store === id), y = po.filter((o) => o.store === id); const sx = scopeSes().filter((s) => s.store === id); const a = A_(sx); const g = P.sum(x.filter((o) => !isCan(o)), 'amount'), gp = P.sum(y.filter((o) => !isCan(o)), 'amount');
      return { id, name: stName(id), city: (D.cityById[(D.storeById[id] || {}).city] || {}).name || '', n: x.length, g, gr: gp ? g / gp - 1 : null, as: x.length ? x.filter((o) => o.source === 'Assisted').length / x.length : 0, conv: (a.cv + a.uv) ? visitsWithOrder(x.filter((o) => assoc(o).v), null) / (a.cv + a.uv) : 0, adh: a.pv ? a.cv / a.pv : 0, can: x.length ? x.filter(isCan).length / x.length : 0, dly: x.length ? x.filter(delayed).length / x.length : 0 }; }).filter((r) => r.n >= 3);
    const tC = P.sum(rows, (r) => r.conv * r.n) / Math.max(1, P.sum(rows, 'n'));
    const cols = [
      { k: 'name', l: 'Dark store', lock: 1, r: (r) => `<b class="or3-nm">${esc(r.name)}</b><div class="small muted">${esc(r.city)}</div>` },
      { k: 'n', l: 'Orders', num: 1, r: (r) => N(r.n) }, { k: 'g', l: 'GMV', num: 1, r: (r) => K(r.g) },
      { k: 'gr', l: 'Growth', num: 1, v: (r) => (r.gr == null ? -9 : r.gr), r: (r) => (r.gr == null ? '<span class="faint">—</span>' : `<span class="${r.gr < 0 ? 'neg' : 'pos'}">${r.gr > 0 ? '+' : ''}${pc(r.gr)}</span>`) },
      { k: 'as', l: 'Assisted', num: 1, r: (r) => pc(r.as) },
      { k: 'adh', l: 'Beat adherence', num: 1, r: (r) => `<span class="${r.adh < 0.6 ? 'neg' : ''}">${pc(r.adh)}</span>` },
      { k: 'conv', l: 'Visit to order', num: 1, r: (r) => `<span class="${r.conv < tC * 0.7 ? 'neg' : ''}">${pc(r.conv)}</span>` },
      { k: 'can', l: 'Cancelled', num: 1, r: (r) => `<span class="${r.can > 0.08 ? 'neg' : ''}">${pc(r.can)}</span>` },
      { k: 'dly', l: 'Delayed', num: 1, r: (r) => `<span class="${r.dly > 0.1 ? 'neg' : ''}">${pc(r.dly)}</span>` },
    ];
    const weak = rows.filter((r) => r.adh >= 0.7 && r.conv < tC * 0.7);
    const txt = weak.length ? `<b>${N(weak.length)}</b> dark stores complete their beat plan but convert under ${pc(tC * 0.7)} (team ${pc(tC)}): ${weak.slice(0, 2).map((r) => `<b>${esc(r.name)}</b>`).join(', ')}` : `Visit-to-order conversion across dark stores averages <b>${pc(tC)}</b>`;
    return `${secH('store', 'Dark Store Performance')}${aiLine(txt, '', 'Red = well below the team. Sort any column; growth compares with the previous period.')}${card('Dark Stores', `<span class="or3-note">${esc(w.label)} · ${N(rows.length)} stores</span>`, P.table({ id: 'or2-st3', rows, cols, noun: 'stores', bar: false, noCols: true, export: false, pageSize: 10, sort: { k: 'conv', d: 1 } }))}`;
  }

  /* 3.5 SE Performance: compared with the team, never ranked on GMV alone */
  function anSE(w) {
    const rows = seBeat(w); const tC = P.sum(rows, (r) => r.conv * r.done) / Math.max(1, P.sum(rows, 'done')); const tA = P.sum(rows, 'cv') / Math.max(1, P.sum(rows, 'pv'));
    const cols = [
      { k: 'name', l: 'SE', lock: 1, v: (r) => r.s.name, r: (r) => seCell(r.s) },
      { k: 'n', l: 'Orders', num: 1 }, { k: 'asst', l: 'Assisted', num: 1 }, { k: 'vis', l: 'After a visit', num: 1 }, { k: 'cal', l: 'After a call', num: 1 },
      { k: 'pl', l: 'Planned work', num: 1, tip: 'Orders after a visit or call on the beat plan' }, { k: 'up', l: 'Unplanned work', num: 1 },
      { k: 'adh', l: 'Beat adherence', num: 1, r: (r) => `<span class="${r.adh < tA * 0.8 ? 'neg' : ''}">${pc(r.adh)}</span>` },
      { k: 'conv', l: 'Visit to order', num: 1, r: (r) => `<span class="or3-shr"><b class="num ${r.conv < tC * 0.7 ? 'neg' : ''}">${pc(r.conv)}</b>${barCell(r.conv, Math.max(tC, ...rows.map((x) => x.conv), 0.01), r.conv < tC * 0.7 ? ST.bad : CH().primary, tC)}</span>` },
      { k: 'gmv', l: 'GMV', num: 1, r: (r) => K(r.gmv) },
      { k: 'act', l: '', nosort: 1, r: (r) => (r.conv < tC * 0.7 && r.done >= 5 ? nudgeX(r.s, `${fst2(r.s)}, your visits are turning into fewer orders than the team. Ask for the order before you leave every shop today.`) : '') },
    ];
    return `${secH('se', 'SE Performance')}${card('SEs', `<span class="or3-note">${esc(w.label)} · lowest conversion first · line = team</span>`, rows.length ? P.table({ id: 'or2-se3', rows, cols, noun: 'SEs', bar: false, noCols: true, export: false, pageSize: 10, sort: { k: 'conv', d: 1 }, rowGo: (r) => P.L.se(r.id, 'vc') }) : P.empty('No SEs with beat plan data', '', 'users'))}`;
  }

  /* 3.6 Service Health: issue trend, cancellation reasons by who fixes them, service problems by dark store */
  const CAUSE = { 'Delivery delay': 'Fulfilment', 'Out of stock': 'Fulfilment', 'Price changed': 'Pricing', 'Wrong item added': 'SE', 'Duplicate order': 'Not a loss', 'Ordered elsewhere': 'SE' };
  function anHealth(w, os) {
    const trend = cols14([{ l: 'Cancelled', c: ST.bad, f: isCan }, { l: 'Not delivered', c: ST.warn, f: (o) => o.status === 'Not delivered' }, { l: 'Returned', c: '#c4ccd9', f: isRet }], 'Problem orders per day');
    const rows = X.cancelRows().filter((o) => !seF() || o.se === seF()); const OWNL = { SE: 'SE', Fulfilment: 'Central (delivery)', Pricing: 'Central (pricing)', 'Not a loss': 'Not a loss' };
    const by = Object.entries(P.groupBy(rows, (o) => o.cancelReason || 'Not given')).map(([l, x]) => ({ l, n: x.length, v: P.sum(x, 'amount'), own: CAUSE[l] || 'SE' })).sort((a, b) => b.n - a.n); const mxn = Math.max(1, ...by.map((r) => r.n));
    const ct = by.length ? hbList(by.map((r) => ({ l: r.l, sub: r.own === 'Not a loss' ? 'Not a loss' : OWNL[r.own], v: N(r.n), seg: [{ w: r.n / mxn, c: ST.bad }] }))) : P.empty('No cancellations', '', 'check');
    const pick = D.orders.filter((o) => inScope(o) && o.status === 'Returning' && o.daysAgo > 2 && !o.kam);
    const st = P.uniq(os.map((o) => o.store)).map((id) => { const x = os.filter((o) => o.store === id); return { id, name: stName(id), dly: x.filter(delayed).length, pk: pick.filter((o) => o.store === id).length, can: x.filter(isCan).length }; }).filter((r) => r.dly || r.pk || r.can).sort((a, b) => b.dly + b.pk + b.can - a.dly - a.pk - a.can);
    const mxs = Math.max(1, ...st.map((r) => r.dly + r.pk + r.can));
    const sq = st.length ? hbList(st.slice(0, 6).map((r) => ({ l: r.name, sub: `${N(r.dly)} delayed · ${N(r.can)} cancelled · ${N(r.pk)} pickups overdue`, v: N(r.dly + r.pk + r.can), seg: [{ w: r.dly / mxs, c: ST.warn }, { w: r.can / mxs, c: ST.bad }, { w: r.pk / mxs, c: '#c4ccd9' }], tip: tipRows(r.name, [['Delayed', N(r.dly), ST.warn], ['Cancelled', N(r.can), ST.bad], ['Pickups overdue', N(r.pk), '#c4ccd9']]) }))) + `<div class="or3-key"><span><i style="background:${ST.warn}"></i>Delayed</span><span><i style="background:${ST.bad}"></i>Cancelled</span><span><i style="background:#c4ccd9"></i>Pickups overdue</span></div>` : P.empty('No service problems', '', 'check');
    const ops = by.filter((r) => r.own === 'Fulfilment' || r.own === 'Pricing');
    const txt = `<b>${pc(M(os).canRate)}</b> of orders cancelled · <b>${pc(P.sum(ops, 'n') / Math.max(1, rows.length))}</b> of cancellations were fulfilment or pricing problems, not the SE`;
    return `${secH('health', 'Service Health')}${aiLine(txt, st.length ? '<button type="button" class="btn sm" data-act="or2Esc" data-key="stuck">Escalate to VP</button>' : '', 'Delivery and stock are handled centrally; SEs own win-back calls. Cancellation reasons cover the last 14 days.')}
      ${card('Problem Orders per Day', '<span class="or3-note">Last 14 days</span>', trend)}
      <div class="c5-row or3-row">${card('Cancellation Reasons', '<span class="or3-note">Last 14 days · by who fixes it</span>', ct, 's6')}${card('Service Problems by Dark Store', `<span class="or3-note">${esc(w.label)}</span>`, sq, 's6')}</div>`;
  }

  // contact before the order, one group per order (adds up to all orders)
  const how = (o) => { const p = pathOf(o); if (p === 'during') return 'during'; const c = contact(o); return c === 'visit' ? 'avisit' : c === 'call' ? 'acall' : 'none'; };
  const HOW = [['during', 'Placed during a visit', '#163a7f'], ['avisit', 'After a visit', '#3d63b8'], ['acall', 'After a call', '#9db7ec'], ['none', 'No SE visit or call', '#c4ccd9']];

  /* 1 · Order Sources: who placed the order (with its trend), and what SE contact came before it */
  function anSrc2(w, os) {
    // 25 Nov user: SE-assisted and self-placed in one chart that follows the period (hours for one day); the "SE visit or call before the order" card is removed
    const n = Math.max(1, os.length); const B = buckets(w);
    // 22 Dec user: newer Figma Column chart (Many parts, 69:307) with its Legend (68:88): parts in the chart-part blues, darkest at the bottom
    const PART = ['#163a7f', '#2450a3', '#5b8be0']; const ks = Object.keys(CHL);
    const series = ks.map((k2, i) => ({ l: CHL[k2], c: PART[i], v: B.map((b) => b.os.filter((o) => chOf(o) === k2).length), tot: os.filter((o) => chOf(o) === k2).length }));
    const chart = colChart9({ labels: B.map((b) => b.l), series, fut: B.map((b) => !!b.fut), skip: B.length > 16 ? 5 : B.length > 8 ? 2 : 1 });
    const legend = `<div class="or9-lg">${series.map((x) => `<span><i style="background:${x.c}"></i>${esc(x.l)}<b>${pc(x.tot / n)}</b></span>`).join('')}</div>`;
    return card('SE-assisted and self-placed orders', '', chart + legend, 's6 or9-colc or9-src ds-fig');
  }

  /* 2 · Visit-to-Order Conversion: is the beat plan working? funnels for planned visits, unplanned visits and calls, then the trend */
  function anConv2(w, os) {
    // 25 Nov user: planned visits done belongs to Beat plans · show visits and calls that led to an order; unplanned is a small note; each row opens the list
    const A = actSum(scopeSes(), w.a, w.b);
    const vo = os.filter((o) => contact(o) === 'visit' && assoc(o).v); const vO = visitsWithOrder(vo, null), uvO = visitsWithOrder(vo.filter((o) => !assoc(o).v.planned), null); const cO = callsWithOrder(os.filter((o) => contact(o) === 'call'), null);
    const self = os.filter((o) => chOf(o) === 'self'); const inf = self.filter((o) => pathOf(o) === 'infl').length;
    const R0 = [['visit', 'Visits that led to an order', vO, A.cv + A.uv, 'visits', `${N(uvO)} from unplanned visits`], ['call', 'Calls that led to an order', cO, A.cc + A.inc, 'connected calls', ''], ['infl', 'Self-placed after an SE visit or call', inf, self.length, 'self-placed orders', 'likely influenced by the SE']];
    // 22 Dec user ("align 'Field conversion' chart, make sure to retain all UI elements"): newer Figma Progress row, Plain state (68:177): name and detail,
    // the count against its total, the percent and the blue bar (no target, so no due line). The names are too long for the one-line row at this width,
    // so the bar sits under the text. Each row still opens its list; the repeat-visit row below stays.
    const rows = `<div class="or9-pr">${R0.map(([k, l, a, b, u, x]) => { const p = a / Math.max(1, b); return `<div class="r" role="button" tabindex="0" data-act="modal" data-n="or2ConvL" data-k="${k}"><div class="h"><span class="l"><b>${esc(l)}</b><small><span class="n"><b>${N(a)}</b> / ${N(b)}</span>${x ? ' · ' + esc(x) : ''}</small></span><span class="p">${pc(p)}</span>${ic('right', 14)}</div><span class="t"><i style="width:${Math.max(0, Math.min(100, Math.round(p * 100)))}%"></i></span></div>`; }).join('')}</div>`;
    const wv = wasted(); const wSe = P.uniq(wv.map((x) => x.se.id)).length;
    const wRow = wv.length ? `<div class="or7-wv" role="button" tabindex="0" data-act="modal" data-n="or2Wasted"><span class="t"><b class="num">${N(wv.length)}</b> customers visited 3+ times with no order <em>· last 14 days · ${N(wSe)} SEs</em></span>${ic('right', 14)}</div>` : '';
    return card('Field conversion', '', rows + wRow, 's6 or9-fc ds-fig');
  }
  // 25 Nov user: customers visited 3+ times in 14 days with no order · real visit records for the last 3 days, sample visits before that (as act())
  function wasted() {
    const ses = scopeSes(); const ids = new Set(ses.map((x) => x.id)); const out = [];
    const real = P.groupBy(D.interactions.filter((i) => i.type === 'visit' && ids.has(i.se)), (i) => i.mech);
    const ord = new Set(D.orders.filter((o) => o.daysAgo <= 13 && !isCan(o)).map((o) => o.mech));
    ses.forEach((se) => (se.mechs || []).forEach((id) => { const mc = D.mechById[id]; if (!mc || ord.has(id)) return; const r = D.seeded('or2wv' + id);
      const n = (real[id] || []).length + (mc.lastVisitDays <= 14 ? (r() < 0.12 ? 2 + Math.floor(r() * 3) : Math.floor(r() * 2)) : 0);
      if (n >= 3) out.push({ mc, se, n }); }));
    return out.sort((a, b) => b.n - a.n);
  }
  P.modals.or2Wasted = () => {
    const L = wasted(); const bySe = Object.entries(P.groupBy(L, (x) => x.se.id)).sort((a, b) => b[1].length - a[1].length);
    // 22 Dec user: standard table component (sortable headers, 10 per page, footer), like the other Field conversion pop-ups
    const msg = 'You have visited some customers 3 or more times in two weeks without an order. Ask what stops them ordering, or tell me if they should come off your beat.';
    const rows = bySe.map(([sid, xs]) => ({ id: sid, se: D.seById[sid], xs, v: P.sum(xs, 'n') }));
    const cols = [
      { k: 'se', l: 'SE', v: (r) => r.se.name, r: (r) => who(r.se, esc(stName(r.se.store))) },
      { k: 'n', l: 'Customers', v: (r) => r.xs.length, r: (r) => `<b class="num">${N(r.xs.length)}</b> customers<small class="or3-sub">${esc(r.xs.slice(0, 3).map((x) => x.mc.name).join(', '))}${r.xs.length > 3 ? '…' : ''}</small>` },
      { k: 'v', l: 'Visits', num: 1, r: (r) => N(r.v) },
      { k: 'act', l: '', nosort: 1, cls: 'act', r: (r) => cn(r.id, msg) },
    ];
    return { title: 'Visited 3+ times, no order', sub: `${N(L.length)} customers · last 14 days · ask the SE what is blocking the order, or drop them from the beat`, wide: true, body: P.table({ id: 'or2-wasted', rows, cols, noun: 'SEs', bar: false, noCols: true, pageSize: 10, sort: { k: 'n', d: -1 } }) };
  };
  P.modals.or2ConvL = (m) => {
    const w = win(); const xs = ords(w.a, w.b).filter((o) => (m.k === 'infl' ? chOf(o) === 'self' && pathOf(o) === 'infl' : contact(o) === m.k && (m.k === 'call' || assoc(o).v))).sort((a, b) => b.amount - a.amount);
    const mn = (id) => esc((D.mechById[id] || {}).name || id);
    // 22 Dec user: the three Field conversion pop-ups use the standard table component (sortable headers, 10 per page, footer)
    const kind = (o) => (m.k === 'infl' ? (assoc(o).v ? 'Visit before' : 'Call before') : m.k === 'visit' ? (assoc(o).v.planned ? 'Planned' : 'Unplanned') : (isIn(o) ? 'Incoming' : 'Outgoing'));
    const cols = [
      { k: 'se', l: 'SE', v: (o) => (D.seById[o.se] || {}).name || '', r: (o) => who(D.seById[o.se], esc(stName(o.store))) },
      { k: 'mech', l: 'Customer and order', v: (o) => (D.mechById[o.mech] || {}).name || o.mech, r: (o) => `<b>${mn(o.mech)}</b><small class="or3-sub">${ordBtn(o.id)}</small>` },
      { k: 'kind', l: m.k === 'visit' ? 'Visit' : m.k === 'infl' ? 'SE contact' : 'Call', v: kind, r: (o) => esc(kind(o)) },
      { k: 'amount', l: 'Value', num: 1, r: (o) => `<b>${K(o.amount)}</b>` },
    ];
    return { title: m.k === 'visit' ? 'Visits that led to an order' : m.k === 'infl' ? 'Self-placed after an SE visit or call' : 'Calls that led to an order', sub: `${N(xs.length)} orders · ${esc(w.label)}`, wide: true, body: P.table({ id: 'or2-convl-' + m.k, rows: xs, cols, noun: 'orders', bar: false, noCols: true, pageSize: 10, sort: { k: 'amount', d: -1 } }) };
  };

  /* 3 · Dark Stores and SEs: one table, the same columns for both, switched by a segmented control */
  P.A.or2TbV = (d) => { S.tbV = d.v; };
  function anTbl2(w, os) {
    const v = S.tbV === 'se' ? 'se' : 'store';
    const mk = (id, name, sub, x, ses) => { const a = actSum(ses, w.a, w.b); const n = x.length; const cn = (k) => x.filter((o) => how(o) === k).length;
      const pO = visitsWithOrder(x.filter((o) => assoc(o).v && assoc(o).v.planned), null);
      return { id, name, sub, cvN: a.cv, n, as: n ? x.filter((o) => o.source === 'Assisted').length / n : 0, dv: cn('during'), av: cn('avisit'), ac: cn('acall'), no: n ? cn('none') / n : 0, adh: a.pv ? a.cv / a.pv : 0, conv: a.cv ? pO / a.cv : 0, can: n ? x.filter(isCan).length / n : 0, vc: n ? (cn('during') + cn('avisit') + cn('acall')) / n : 0, se: v === 'se' ? ses[0] : null }; };
    const rows = v === 'store' ? P.uniq(os.map((o) => o.store)).map((id) => mk(id, stName(id), (D.cityById[(D.storeById[id] || {}).city] || {}).name || '', os.filter((o) => o.store === id), scopeSes().filter((s) => s.store === id))).filter((r) => r.n >= 3)
      : scopeSes().map((s) => mk(s.id, s.name, stName(s.store), os.filter((o) => o.se === s.id), [s])).filter((r) => r.n >= 1);
    const noLog = rows.filter((r) => !r.cvN); const rowsAll = rows; rows.splice(0, rows.length, ...rowsAll.filter((r) => r.cvN)); // no visits logged: left out of the comparison, named in the note
    const tC = P.sum(rows, (r) => r.conv * r.n) / Math.max(1, P.sum(rows, 'n'));
    const cols = [
      { k: 'name', l: v === 'store' ? 'Dark store' : 'SE', lock: 1, r: (r) => (r.se ? seCell(r.se) : `<b class="or3-nm">${esc(r.name)}</b><div class="small muted">${esc(r.sub)}</div>`) },
      { k: 'n', l: 'Orders', num: 1, r: (r) => N(r.n) },
      { k: 'as', l: 'SE-assisted', num: 1, r: (r) => pc(r.as) },
      { k: 'vc', l: 'After a visit or call', num: 1, r: (r) => pc(r.vc), tip: 'Orders placed during or after a visit, or after a call, by this SE or store' },
      { k: 'no', l: 'No SE contact', num: 1, r: (r) => pc(r.no) },
      { k: 'adh', l: 'Planned visits done', num: 1, r: (r) => `<span class="${r.adh < 0.6 ? 'neg' : ''}">${pc(r.adh)}</span>` },
      { k: 'conv', l: 'Visit to order', num: 1, r: (r) => `<b class="num ${r.conv < tC * 0.7 ? 'neg' : ''}">${pc(r.conv)}</b>` },
      { k: 'can', l: 'Cancelled', num: 1, r: (r) => `<span class="${r.can > 0.08 ? 'neg' : ''}">${pc(r.can)}</span>` },
    ];
    const sw = seg('or2TbV', [['store', 'Dark stores'], ['se', 'SEs']], v, 'Compare');
    const low = rows.filter((r) => r.adh >= 0.6 && r.conv < tC * 0.7 && (v === 'store' || r.n >= 3));
    const txt = low.length ? `<b>${N(low.length)}</b> ${v === 'store' ? 'dark stores' : 'SEs'} do their planned visits but convert under ${pc(tC * 0.7)} (team ${pc(tC)})` : `Visit-to-order conversion averages <b>${pc(tC)}</b> across ${v === 'store' ? 'dark stores' : 'SEs'}`;
    const btn = v === 'se' && low.length ? nudgeBtn(low.slice(0, 8).map((r) => r.id), 'You are doing your planned visits, but few end in an order. Ask for the order before you leave every shop and pitch this week’s offer.', `Nudge ${Math.min(8, low.length)}`) : '';
    return `${secH('tbl', 'By Dark Store and SE')}${aiLine(txt, btn, 'Lowest visit-to-order first; red = well below the team. Sort any column.')}${card(v === 'store' ? 'By Dark Store' : 'By SE', sw, P.table({ id: 'or2-cmp-' + v, rows, cols, noun: v === 'store' ? 'stores' : 'SEs', bar: false, noCols: true, export: false, pageSize: 10, sort: { k: 'conv', d: 1 }, rowGo: v === 'se' ? (r) => P.L.se(r.id, 'vc') : null }))}${noLog.length ? `<p class="or3-note">${ic('info', 13)}${N(noLog.length)} ${v === 'store' ? 'dark stores' : 'SEs'} with no visits logged in this period are not compared: ${esc(noLog.slice(0, 6).map((r) => r.name).join(', '))}${noLog.length > 6 ? '…' : ''}.</p>` : ''}`;
  }

  // 25 Nov user: the delay insight must say why · sample delay reason per delayed order, weighted by dark store so stores differ (prototype data, like cancelReason)
  const DLY_R = ['Out-of-stock part', 'Rider shortage', 'Placed after the last dispatch', 'Shop closed at delivery'];
  const DLY_FIX = { 'Out-of-stock part': 'A stock problem, handled centrally: escalate the SKUs to the VP; SEs are not the cause.', 'Rider shortage': 'A dispatch capacity problem at this store, handled centrally.', 'Placed after the last dispatch': 'Ask SEs to close orders before 4 pm so they make the day’s last dispatch.', 'Shop closed at delivery': 'Ask SEs to confirm shop timings with the mechanic when they place the order.' };
  const dHsh = (x) => { let h = 0; String(x).split('').forEach((c) => { h = (h * 31 + c.charCodeAt(0)) | 0; }); return Math.abs(h); };
  const dlyWhy = (o) => { const st = dHsh(o.store) % 4, r = dHsh(o.id) % 10; return DLY_R[r < 5 ? st : r % 4]; };
  // 25 Nov user: charts follow the global period · one day = hourly, longer = one point per day
  const HRS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
  const hrOf = (o) => parseInt(String(o.time || '12').slice(0, 2), 10);
  function buckets(w) {
    // 24 Nov user: on Today the time axis ends at the current hour (no empty hours still to come)
    if (w.a === w.b) { const x = ords(w.a, w.b); return HRS.filter((h) => w.a !== 0 || h <= Math.max(9, D.now.getHours())).map((h) => ({ l: (h > 12 ? h - 12 : h) + (h >= 12 ? ' pm' : ' am'), fut: w.a === 0 && h > D.now.getHours(), os: x.filter((o) => (h === 9 ? hrOf(o) <= 9 : h === 20 ? hrOf(o) >= 20 : hrOf(o) === h)) })); }
    const out = []; for (let d = Math.min(w.b, 30); d >= w.a; d--) out.push({ l: d === 0 ? 'Today' : dLbl(d), os: ords(d, d) }); return out;
  }
  /* 1 · Order Trend: day-wise line (orders · GMV · avg order), with a 7-day average; the AI line says rising or slowing */
  P.A.or2TrM = (d) => { S.trM = d.v; };
  /* 22 Dec user: line chart from the newer Figma file (Line chart 69:376): dark blue line with a soft fill, straight segments, one dot on the
     latest point, grid and scale on the left, the last date in bold. It fills the card's height without stretching: the line is drawn with a
     non-scaling stroke and the dot is a round HTML mark placed by percent, so neither distorts when the card grows. */
  function lineChart9(o) {
    const n = o.labels.length; const vals = o.v.filter((x) => x != null); if (!n || !vals.length) return P.empty('No orders yet', 'Nothing to chart for this period.', 'chart');
    const raw = Math.max(1, ...vals) / 4; const mag = Math.pow(10, Math.floor(Math.log10(raw))); const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((k) => k >= raw); const max = step * 4;
    const X = (i) => ((i + 0.5) / n) * 100, Y = (x) => 100 - (x / max) * 100;
    const pts = o.v.map((x, i) => (x == null ? null : [X(i), Y(x)])); const live = pts.filter(Boolean); const last = live[live.length - 1]; const li = pts.lastIndexOf(last);
    const d = live.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(' ');
    const area = `${d} L${last[0].toFixed(2)} 100 L${live[0][0].toFixed(2)} 100 Z`;
    const scale = [4, 3, 2, 1, 0].map((k) => `<span style="top:${100 - k * 25}%">${o.fmt(step * k)}</span>`).join('');
    const grid = [0, 25, 50, 75].map((t) => `<i style="top:${t}%"></i>`).join('') + '<i class="z" style="top:100%"></i>';
    const hits = o.labels.map((l, i) => (o.v[i] == null ? '<span></span>' : `<span class="or9-hit" tabindex="0"><div class="or3-tip"><b>${esc(l)}</b><span>${esc(o.name)}<em class="num">${o.fmt(o.v[i])}</em></span></div></span>`)).join('');
    const dates = o.labels.map((l, i) => `<span class="${i === n - 1 ? 'now' : ''}">${i === n - 1 || (i % o.skip === 0 && n - 1 - i >= o.skip) ? esc(l) : ''}</span>`).join('');
    return `<div class="or9-lc ds-fig"><div class="or9-sc"><div>${scale}</div></div><div class="or9-ch"><div class="or9-pl">${grid}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="or9g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2450A3" stop-opacity="0.18"/><stop offset="1" stop-color="#2450A3" stop-opacity="0"/></linearGradient></defs><path d="${area}" fill="url(#or9g)"/><path d="${d}" fill="none" stroke="#2450A3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
      <b class="or9-dot" style="left:${last[0]}%;top:${last[1]}%" title="${esc(o.labels[li])}: ${o.fmt(o.v[li])}"></b><div class="or9-hits" style="grid-template-columns:repeat(${n},1fr)">${hits}</div></div>
      <div class="or9-dt" style="grid-template-columns:repeat(${n},1fr)">${dates}</div></div></div>`;
  }

  /* 22 Dec user: column chart from the newer Figma file (Column chart 69:307): stacked parts 2 apart, rounded top on the top part, columns at most
     24 wide on the zero line, scale and grid as the line chart, the last date in bold. Fills the card height; heights are percentages so nothing stretches. */
  function colChart9(o) {
    const n = o.labels.length; const tots = o.labels.map((_, i) => P.sum(o.series, (x) => x.v[i] || 0)); const top = Math.max(1, ...tots);
    const raw = top / 4; const mag = Math.pow(10, Math.floor(Math.log10(raw))); const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((k) => k >= raw); const max = step * 4;
    const scale = [4, 3, 2, 1, 0].map((k) => `<span style="top:${100 - k * 25}%">${N(step * k)}</span>`).join('');
    const grid = [0, 25, 50, 75].map((t) => `<i style="top:${t}%"></i>`).join('') + '<i class="z" style="top:100%"></i>';
    const cols = o.labels.map((l, i) => { if (o.fut && o.fut[i]) return '<span></span>';
      const parts = o.series.map((x) => [x, x.v[i] || 0]).filter(([, v]) => v > 0);
      const cc = (x) => (Array.isArray(x.c) ? x.c[i] : x.c); // a part can have its own colour per column (cohort shades)
      const segs = parts.slice().reverse().map(([x, v]) => `<em style="height:${(v / max) * 100}%;background:${cc(x)}"></em>`).join('');
      const tip = `<div class="or3-tip"><b>${esc(l)}</b>${o.series.map((x) => `<span><i style="background:${cc(x)}"></i>${esc(x.l)}<em class="num">${N(x.v[i] || 0)}</em></span>`).join('')}<span class="t">Total<em class="num">${N(tots[i])}</em></span></div>`;
      return `<span class="or9-col${o.acts && o.acts[i] ? ' click' : ''}" tabindex="0" ${(o.acts && o.acts[i]) || ''}><span class="or9-stk">${segs}</span>${tip}</span>`; }).join('');
    const sk = o.skip || 1; const nowI = o.now === false ? -1 : n - 1; // categories (not dates): every label shows, none is bold
    const dates = o.labels.map((l, i) => `<span class="${i === nowI ? 'now' : ''}">${o.now === false || i === n - 1 || (i % sk === 0 && n - 1 - i >= sk) ? esc(l) : ''}</span>`).join('');
    return `<div class="or9-lc or9-cc ds-fig"><div class="or9-sc"><div>${scale}</div></div><div class="or9-ch"><div class="or9-pl">${grid}<div class="or9-cols" style="grid-template-columns:repeat(${n},1fr)">${cols}</div></div>
      <div class="or9-dt" style="grid-template-columns:repeat(${n},1fr)">${dates}</div></div></div>`;
  }

  P.colChart9 = colChart9; // shared: Incentives & Payouts Gate status by cohort uses the same Figma Column chart
  function anTrend3(w, os) {
    // 25 Nov user: one line, no 7-day average, no "Last 30 days"; follows the global period; average order per day is the second tab
    void os; const m = S.trM === 'aov' ? 'aov' : 'orders'; const B = buckets(w);
    const val = (xs) => { if (m === 'orders') return xs.length; const live = xs.filter((o) => !isCan(o)); return live.length ? Math.round(P.sum(live, 'amount') / live.length) : null; };
    const v = B.map((b) => (b.fut ? null : val(b.os))); const fmt = m === 'orders' ? (x) => N(x) : (x) => K(x);
    const line = lineChart9({ labels: B.map((b) => b.l), v, fmt, name: m === 'orders' ? 'Orders' : 'Average order', skip: B.length > 16 ? 5 : B.length > 8 ? 2 : 1 });
    const vv = v.filter((x) => x != null); const h = Math.floor(vv.length / 2); const p0 = P.sum(vv.slice(0, h), (y) => y) / Math.max(1, h), p1 = P.sum(vv.slice(h), (y) => y) / Math.max(1, vv.length - h); const ch = p0 ? p1 / p0 - 1 : 0;
    const dir = vv.length < 4 || w.a === w.b ? '' : `<span class="or3-d ${ch > 0.03 ? 'up' : ch < -0.03 ? 'dn' : ''}" title="Second half of the period vs the first half">${ch > 0.03 ? '▲ Rising' : ch < -0.03 ? '▼ Falling' : 'Flat'}</span>`;
    const sw = seg('or2TrM', [['orders', 'All orders'], ['aov', 'Average order']], m, 'Measure');
    // 22 Dec user: the Rising / Falling tag sits on the same line as "Orders placed · per day"
    return card('Order trend', `<span class="or7-hr">${sw}</span>`, `<div class="or7-unit"><span>${m === 'orders' ? 'Orders placed' : 'Average order value (₹)'}${w.a === w.b ? ' · per hour' : ' · per day'}</span>${dir}</div>` + line, 's6');
  }

  /* 3 · Order Value: average order trend, orders of ₹1,500+ (count for incentives), Partnr share of order value */
  function anValue3(w, os) {
    const live = os.filter((o) => !isCan(o)); const g = P.sum(live, 'amount'); const aov = live.length ? g / live.length : 0; const q = os.length ? os.filter((o) => o.qualifying).length / os.length : 0; const sh = g ? P.sum(live, (o) => o.partnr || 0) / g : 0;
    const pO = cmpTot('orders'), pg = cmpTot('gmv'); const paov = pO ? pg / (pO * (live.length / Math.max(1, os.length))) : 0, pq = pO ? cmpTot('qorders') / pO : 0, psh = pg ? cmpTot('partnr') / pg : 0;
    const dlt = (a, b, pct) => { const d = pct ? (a - b) * 100 : (b ? a / b - 1 : 0); if (Math.abs(d) < (pct ? 0.5 : 0.005)) return '<span class="or3-d">flat</span>'; return `<span class="or3-d ${d > 0 ? 'up' : 'dn'}">${d > 0 ? '▲' : '▼'} ${pct ? Math.abs(d).toFixed(1) + '%' : Math.round(Math.abs(d) * 100) + '%'}</span>`; };
    const lab = [], a = []; for (let d = 13; d >= 0; d--) { const x = ords(d, d).filter((o) => !isCan(o)); lab.push(d === 0 ? 'Today' : dLbl(d)); a.push(x.length ? Math.round(P.sum(x, 'amount') / x.length) : null); }
    const spark = P.ch.line({ labels: lab, h: 150, skipLabel: 4, fmt: (x) => K(x), series: [{ l: 'Average order', c: '#3d63b8', v: a, area: true, fade: 0.2, dots: 3 }] });
    const band = [['Under ₹500', 0, 500], ['₹500–1,499', 500, 1500], ['₹1,500–4,999', 1500, 5000], ['₹5,000+', 5000, 1e9]].map(([l, lo, hi]) => ({ l, n: live.filter((o) => o.amount >= lo && o.amount < hi).length }));
    const bar = `<div class="or5-bar">${band.map((b, i) => (b.n ? `<span class="or5-sg" style="flex:${b.n};background:${['#dfe5f0', '#c9d6f2', '#9db7ec', '#3d63b8'][i]}" tabindex="0"><div class="or3-tip"><b>${esc(b.l)}</b><span>Orders<em class="num">${N(b.n)}</em></span><span>Share<em class="num">${pc(b.n / Math.max(1, live.length))}</em></span></div></span>` : '')).join('')}</div><div class="or5-lg">${band.map((b, i) => `<span><i style="background:${['#dfe5f0', '#c9d6f2', '#9db7ec', '#3d63b8'][i]}"></i>${esc(b.l)}<b class="num">${N(b.n)}</b></span>`).join('')}</div>`;
    const dlt0 = dlt; void dlt0; const tiles = `<div class="or7-ts"><div><span>Average order</span><b class="num">${K(aov)}</b></div><div title="Qualifying orders: ₹1,500 or more and not cancelled, returned or undelivered, out of all orders"><span>Orders of ₹1,500+</span><b class="num">${pc(q)}</b></div><div><span>Partnr share of value</span><b class="num">${pc(sh)}</b></div></div>`;
    const txt = `Average order <b>${K(aov)}</b> · <b>${pc(q)}</b> of orders are ₹1,500 or more and count for incentives · Partnr is <b>${pc(sh)}</b> of order value`;
    // 24 Nov user: one bar per value band (share of orders), the same blue gradient as other bars; fills the card without a legend
    // 22 Dec user ("align 'Orders by value' chart, make sure the KPI cards are present"): Figma Ranked bars (newer file, 68:218) and Number cards (22:726).
    // The bands keep their value order; the biggest band is the main bar (blue gradient), the rest light blue. The longest bar is full width.
    const mx = Math.max(1, ...band.map((b) => b.n)); const top = band.reduce((a, b) => (b.n > a.n ? b : a), band[0]);
    const rows = `<div class="or9-rk">${band.map((b) => `<div class="r${b === top && b.n ? ' rk-top' : ''}"><span class="l">${esc(b.l.replace('–', ' to '))}</span><span class="t"><i style="width:${Math.round(b.n / mx * 100)}%"></i></span><b>${N(b.n)}</b><em>${pc(b.n / Math.max(1, live.length))}</em></div>`).join('')}</div>`; void bar;
    const nc = (l, v, t) => `<div class="or9-nc"${t ? ` title="${esc(t)}"` : ''}><span data-ts="1">${esc(l)}</span><b data-ts="1">${v}</b></div>`; /* data-ts: Figma sizes, the type-scale pass leaves them */
    const cards = `<div class="or9-ncs">${nc('Average order', K(aov))}${nc('Orders of ₹1,500+', pc(q), 'Qualifying orders: ₹1,500 or more and not cancelled, returned or undelivered, out of all orders')}${nc('Partnr share of value', pc(sh))}</div>`;
    void txt; void spark; void tiles; return card('Orders by value', '', rows + cards, 's6 or9-vc ds-fig');
  }

  /* 4 · Ordering Customers: assigned customers as one bar (repeat · new · reactivated · didn't order) + orders per customer */
  function anCust3(w) {
    // from the order records (the same orders as the KPIs above); each ordering customer labelled from their customer record
    const os = ords(w.a, w.b).filter((o) => !isCan(o)); const ids = P.uniq(os.map((o) => o.mech)); const asg = P.sum(scopeSes(), (s) => (s.mechs || []).length);
    const kind = (id) => { const l = (D.mechById[id] || {}).life; return l === 'new' || l === 'firstpending' || l === 'neverordered' ? 'new' : l === 'reactivated' || l === 'inactive' ? 'react' : 'rep'; };
    void kind; const pk = P.per().cur; // 24 Nov: new and reactivated are the same counts Overview shows (SE totals), so the two pages agree
    const nc = Math.min(ids.length, Math.round(P.tot(scopeSes(), 'newc', pk))), rc = Math.min(ids.length - nc, Math.round(P.tot(scopeSes(), 'react', pk))), rep = ids.length - nc - rc, none = Math.max(0, asg - ids.length);
    // 22 Dec user ("align 'Ordering customers' chart, make sure to retain all UI elements"): newer Figma Split bar (68:247) with the Legend and its numbers (68:136),
    // the two SE figures as Number cards (22:726); the header line, the mini figures, the tooltips and Open all stay
    const parts = [['Repeat buyers', rep, '#163a7f'], ['New customers', nc, '#2450a3'], ['Reactivated', rc, '#5b8be0'], ['Didn’t order', none, '#c7d6f6']];
    const bar = `<div class="or9-sb">${parts.map(([l, x, c]) => (x ? `<span class="or5-sg" style="flex:${x};background:${c}" tabindex="0"><div class="or3-tip"><b>${esc(l)}</b><span>Customers<em class="num">${N(x)}</em></span><span>Of assigned<em class="num">${pc(x / Math.max(1, asg))}</em></span></div></span>` : '')).join('')}</div><div class="or9-lg">${parts.map(([l, x, c]) => `<span><i style="background:${c}"></i>${esc(l)}<b>${N(x)}</b></span>`).join('')}</div>`;
    const head = `<div class="or9-big"><b data-ts="1">${N(ids.length)}</b><small data-ts="1">/ ${N(asg)}</small><span>assigned customers ordered</span></div><div class="or9-mini"><span><b>${N(nc)}</b> new</span><span><b>${N(rc)}</b> reactivated</span><span><b>${ids.length ? (os.length / ids.length).toFixed(1) : '—'}</b> orders each</span></div>`;
    // 25 Nov user: 275 customers says nothing about how they spread across SEs · SEs grouped by how many of their customers ordered
    const per = scopeSes().map((s0) => ({ s: s0, c: P.uniq(os.filter((o) => o.se === s0.id).map((o) => o.mech)).length }));
    const zero = per.filter((x) => !x.c).sort((a, b) => a.s.name.localeCompare(b.s.name)); const cs = per.map((x) => x.c).sort((a, b) => a - b); const med = cs.length ? cs[Math.floor(cs.length / 2)] : 0;
    const ncd = (l, v, t, cls, tip) => `<div class="or9-nc${cls ? ' ' + cls : ''}"${tip ? ` title="${esc(tip)}"` : ''}><span data-ts="1">${esc(l)}</span><div class="v"><b data-ts="1">${v}</b><small data-ts="1">${t}</small></div></div>`;
    const spread = `<div class="or9-ncs n2">${ncd('SEs with no ordering customer', N(zero.length), '/ ' + N(per.length), zero.length ? 'neg-n' : '', zero.slice(0, 12).map((x) => x.s.name).join(', '))}${ncd('Ordering customers per SE', N(med), `median · ${N(cs[0] || 0)} to ${N(cs[cs.length - 1] || 0)}`)}</div>`;
    return card('Ordering customers', `<a class="or3-lnk" href="#/mechanics">Open${ic('right', 13)}</a>`, head + bar + spread, 's6 or9-oc ds-fig');
  }

  /* 6 · Delivery and Service: outcomes per day + delays by dark store (Store Ops owns delivery) */
  P.A.or2DlV = (d) => { S.dlV = d.v; };
  function anDel3(w, os) {
    // 24 Nov user: every order ends one of three ways · delivered, cancelled or not delivered, returned (no "on the way" for past days)
    const fail = (o) => isCan(o) || delayed(o);
    const dl0 = [], dv = [], dc = [], dr = []; for (const bk of buckets(w)) { const x = bk.os; dl0.push(bk.l); dr.push(x.filter(isRet).length); dc.push(x.filter((o) => !isRet(o) && fail(o)).length); dv.push(x.filter((o) => !isRet(o) && !fail(o)).length); }
    // 22 Dec user ("align 'Outcomes per day' chart, make sure to include legend and return %"): newer Figma Column chart, Many parts (69:307), with the Legend and its numbers.
    // 22 Dec user ("Full status set"): outcomes use the Figma status colours · delivered success green, cancelled or not delivered danger red, returned the grey for the rest
    const OUT = [['Delivered', '#3daf78', dv], ['Cancelled or not delivered', '#e5554a', dc], ['Returned', '#9ca3af', dr]].map(([l, c, v0]) => ({ l, c, v: v0, tot: P.sum(v0, (x) => x) }));
    const bks = buckets(w); const out = colChart9({ labels: dl0, series: OUT, fut: bks.map((b) => !!b.fut), skip: bks.length > 16 ? 5 : bks.length > 8 ? 2 : 1 }) + `<div class="or9-lg">${OUT.map((x) => `<span><i style="background:${x.c}"></i>${esc(x.l)}<b>${N(x.tot)}</b></span>`).join('')}</div>`;
    // delays: the number of delayed orders leads; the share is on hover and is what the bar shows (6% delayed = a 6% bar)
    const v = ['store', 'city', 'se'].includes(S.dlV) ? S.dlV : 'store';
    const key = v === 'store' ? (o) => o.store : v === 'city' ? (o) => o.city : (o) => o.se || '';
    const nm = (id) => (v === 'store' ? stName(id) : v === 'city' ? ((D.cityById[id] || {}).name || id) : seName(id));
    const st = Object.entries(P.groupBy(os.filter((o) => !isCan(o) && (v !== 'se' || o.se)), key)).map(([id, x]) => ({ id, name: nm(id), n: x.length, d: x.filter(delayed).length })).filter((r) => r.d).sort((a, b) => b.d - a.d || b.d / b.n - a.d / a.n);
    const sl = st.length ? hbList(st.slice(0, 6).map((r) => ({ l: r.name, sub: `of ${N(r.n)} orders`, v: N(r.d), tip: `<b>${esc(r.name)}</b><span>Delayed<em class="num">${N(r.d)}</em></span><span>Share of its orders<em class="num">${pc(r.d / r.n, 1)}</em></span>`, seg: [{ w: r.d / r.n, c: '#3d63b8' }] }))) : P.empty('Deliveries on time', 'No delayed orders in this period.', 'check');
    const dl = os.filter((o) => !isCan(o) && delayed(o)).length;
    const esc0 = dl ? '<button type="button" class="btn sm" data-act="or2Esc" data-key="stuck">Escalate to VP</button>' : '';
    const sw = seg('or2DlV', [['city', 'City'], ['store', 'Dark store'], ['se', 'SE']], v, 'Group by');
    const rr = (xs) => { const dn = xs.filter((o) => isDel(o) || isRet(o)); return dn.length ? dn.filter(isRet).length / dn.length : 0; }; const r1 = rr(os), r0 = rr(ords(w.pa, w.pb)); const dR = (r1 - r0) * 100;
    const retH = `<span class="or3-rr" title="Returned ÷ delivered or returned orders placed in the period">Returned <b class="num ${r1 >= RET_T ? 'neg' : ''}">${pc(r1, 1)}</b> </span>`;
    void sl; void esc0; void sw; // 25 Nov user: delays are a column in Order performance (same City · Dark store · SE switch), no separate card, no Store Ops CTA
    let outC = card('Outcomes per day', retH, out, 's6 or9-colc or9-out ds-fig');
    if (w.a === w.b) { // 25 Nov user: daily bars mean nothing for one day · that day's orders by where they are now
      const P0 = [['Delivered', os.filter(isDel).length, '#3d63b8'], ['On the way', os.filter((o) => awaiting(o) && !delayed(o)).length, '#9db7ec'], ['Delayed', os.filter(delayed).length, '#efa266'], ['Cancelled', os.filter(isCan).length, '#e3827a'], ['Returned', os.filter(isRet).length, '#8a93a8']]; const T = Math.max(1, os.length);
      outC = card('Order status', `<span class="or3-note">${N(os.length)} orders ${w.a ? 'yesterday' : 'today'}</span>`, `<div class="or5-rows or5-st">${P0.map(([l, x, c]) => `<div class="r"><span class="l">${l}</span><span class="t"><i style="width:${Math.round(x / Math.max(1, ...P0.map((q) => q[1])) * 100)}%;background:${c}"></i></span><b class="num">${pc(x / T)}</b></div>`).join('')}</div>`, 's6 or7-out'); /* 24 Nov user: one bar per status with its share, instead of a tall legend list */
    }
    return `<div class="c5-row or3-row or6-eq" id="or-sec-del">${outC}${anCanc(w, os)}</div>`;
  }

  // 22 Dec user: an Order insights finding opens the orders behind it (the order log filters cannot express "these two stores" or "this reason, this week")
  P.modals.or2Drv = (m) => {
    const f = (S.drv || {})[m.k]; if (!f) return { title: 'Order insights', body: P.empty('Nothing here any more', 'This finding changed since the page loaded.', 'check') };
    const head = ['Order', 'Customer', 'SE', 'Dark store', 'Placed', 'Amount', 'Status'];
    const row = (o) => `<tr class="go" data-act="modal" data-n="or2Ord" data-id="${o.id}" tabindex="0"><td><b class="mono">${esc(o.id)}</b></td><td><b class="or3-nm">${esc((D.mechById[o.mech] || {}).name || o.mech)}</b></td><td>${o.se ? esc(seName(o.se)) : '<span class="muted">No SE</span>'}</td><td>${esc(stName(o.store))}<small class="or3-sub">${esc((D.cityById[o.city] || {}).name || '')}</small></td><td><span class="small">${X.odate(o)}</span></td><td class="r"><b class="num">${P.inr(o.amount, { full: 1 })}</b></td><td>${X.stB(o.status)}</td></tr>`;
    const os = f.os.slice().sort((a, b) => X.placedAgoMin(a) - X.placedAgoMin(b)); let body = '';
    if (f.grp) { const g = P.groupBy(os, f.grp); Object.entries(g).sort((a, b) => b[1].length - a[1].length).forEach(([name, xs]) => { const id = 'drv-' + m.k + '-' + name; const shut = !!(S.gShut || {})[id]; body += grpRow({ grp: name, n: N(xs.length), id }, head.length) + (shut ? '' : xs.map(row).join('')); }); }
    else body = os.map(row).join('');
    return { title: esc(f.t), sub: esc(f.d), wide: true, body: `<div class="t2-mt"><table class="t2-tbl or3-mtb or8-drv"><thead><tr>${head.map((h, i) => `<th class="${i === 5 ? 'r' : ''}">${h}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`, foot: '' };
  };

  /* Order Intelligence (23 Nov user, AI card): up to 3 findings the order data supports, each with one link to the orders behind it */
  function anIntel(w, os) {
    const F = [];
    // delays concentrated in a few dark stores
    const dl = os.filter((o) => !isCan(o) && delayed(o)); if (dl.length >= 5) { const by = Object.entries(P.groupBy(dl, (o) => o.store)).map(([id, x]) => ({ id, n: x.length })).sort((a, b) => b.n - a.n); const top = by.slice(0, 2); const sh = P.sum(top, 'n') / dl.length; const stores = P.uniq(os.map((o) => o.store)).length;
      if (by.length > 2 && sh >= 0.3) F.push({ t: `Delays sit in ${top.length === 1 ? 'one dark store' : 'two dark stores'}`, d: `${top.map((x) => stName(x.id)).join(' and ')}: ${pc(sh)} of ${N(dl.length)} delays.`, l: 'View affected orders', k: 'delay', os: dl.filter((o) => top.some((x) => x.id === o.store)), grp: (o) => stName(o.store) }); }
    // repeated returns among a few mechanics
    const r14 = D.orders.filter((o) => o.daysAgo <= 13 && inScope(o) && !o.kam && isRet(o)); const rm = Object.entries(P.groupBy(r14, (o) => o.mech)).filter(([, x]) => x.length >= 2);
    const rmN = P.sum(rm, ([, x]) => x.length); if (rm.length >= 2 && rmN / Math.max(1, r14.length) >= 0.2) F.push({ t: 'A few customers make most returns', d: `${N(rm.length)} customers: ${N(rmN)} of ${N(r14.length)} returns in 14 days.`, l: 'Investigate pattern', k: 'ret', os: rm.flatMap(([, x]) => x), grp: (o) => (D.mechById[o.mech] || {}).name || o.mech });
    // a cancellation reason rising week on week
    const c7 = D.orders.filter((o) => o.daysAgo <= 6 && inScope(o) && !o.kam && isCan(o)), cp = D.orders.filter((o) => o.daysAgo >= 7 && o.daysAgo <= 13 && inScope(o) && !o.kam && isCan(o));
    const rs = P.uniq(c7.map((o) => o.cancelReason).filter(Boolean)).map((r) => ({ r, a: c7.filter((o) => o.cancelReason === r).length, b: cp.filter((o) => o.cancelReason === r).length })).filter((x) => x.a >= 4 && x.a > x.b * 1.3).sort((x, y) => (y.a - y.b) - (x.a - x.b));
    const RL = { 'Price changed': 'Pricing-related', 'Delivery delay': 'Delivery-delay', 'Out of stock': 'Out-of-stock', 'Wrong item added': 'Wrong-item', 'Ordered elsewhere': '“Ordered elsewhere”', 'Duplicate order': 'Duplicate-order' };
    if (rs[0]) F.push({ t: `${RL[rs[0].r] || rs[0].r} cancellations are rising`, d: `${N(rs[0].a)} this week, ${N(rs[0].b)} last week.`, l: 'View cancellation details', k: 'can', os: c7.filter((o) => o.cancelReason === rs[0].r) });
    // orders with no SE contact growing
    const nc = (a, b) => { const x = ords(a, b); return x.length ? x.filter((o) => how(o) === 'none').length / x.length : 0; }; const n1 = nc(0, 6), n0 = nc(7, 13);
    if (F.length < 3 && n1 > n0 + 0.04) F.push({ t: 'More orders with no SE contact', d: `${pc(n1)} this week, ${pc(n0)} last week.`, l: 'View these orders', k: 'nose', os: ords(0, 6).filter((o) => how(o) === 'none') });
    // unplanned visits converting better than planned
    if (F.length < 3) { const A = actSum(scopeSes(), 0, 6); const x = ords(0, 6); const pv = visitsWithOrder(x.filter((o) => assoc(o).v && assoc(o).v.planned), null) / Math.max(1, A.cv), uv = visitsWithOrder(x.filter((o) => assoc(o).v && !assoc(o).v.planned), null) / Math.max(1, A.uv);
      if (A.uv >= 10 && uv > pv * 1.3) F.push({ t: 'Unplanned visits convert better', d: `${pc(uv)} unplanned vs ${pc(pv)} planned, last 7 days.`, l: 'Open Beat Plans', h: '#/beat' }); }
    if (!F.length) return '';
    S.drv = {}; F.forEach((f) => { if (f.os) S.drv[f.k] = f; }); // 22 Dec user: each finding opens a pop-up with exactly the orders behind it
  // 22 Dec user: heading renamed from Order drivers to Order insights (most findings are patterns, not drivers)
    return `<section class="or3-na3 or3-aic or7-intel or9-ai s6"><div class="or3-nah"><h3><img class="or9-sp" src="assets/ai-sparkle-figma.svg" width="20" height="20" alt="">Order insights</h3></div>
      <div class="or7-il">${F.slice(0, 3).map((f) => `<div class="or7-i"><div class="or9-tx"><b>${esc(f.t)}</b><span>${esc(f.d)}</span></div>${f.os ? `<button type="button" class="btn" data-act="modal" data-n="or2Drv" data-k="${f.k}">${esc(f.l)}</button>` : `<button type="button" class="btn" data-act="go" data-href="${f.h}">${esc(f.l)}</button>`}</div>`).join('')}</div></section>`;
  }

  /* Order Performance by Geography (23 Nov user): one table, City | SE | Dark Store switch; orders, GMV, cancelled, delayed */
  P.A.or2GeoV = (d) => { S.geoV = d.v; };
  function anGeo(w, os) {
    const v = ['city', 'se', 'store'].includes(S.geoV) ? S.geoV : 'city';
    const key = v === 'city' ? (o) => o.city : v === 'store' ? (o) => o.store : (o) => o.se || '';
    const rows = Object.entries(P.groupBy(os.filter((o) => (v !== 'se' || o.se)), key)).map(([id, x]) => { const live = x.filter((o) => !isCan(o));
      return { id, name: v === 'city' ? ((D.cityById[id] || {}).name || id) : v === 'store' ? stName(id) : seName(id), sub: v === 'store' ? ((D.cityById[(D.storeById[id] || {}).city] || {}).name || '') : v === 'se' ? stName((D.seById[id] || {}).store) : '', se: v === 'se' ? D.seById[id] : null, n: x.length, g: P.sum(live, 'amount'), can: x.length ? x.filter(isCan).length / x.length : 0, pp: P.sum(live, 'amount') ? P.sum(live, (o) => o.partnr || 0) / P.sum(live, 'amount') : 0, q: x.length ? x.filter((o) => o.qualifying).length / x.length : 0, fo: P.uniq(live.filter((o) => (D.mechById[o.mech] || {}).life === 'new').map((o) => o.mech)).length, sep: x.length ? x.filter((o) => chOf(o) !== 'self').length / x.length : 0, ret: (() => { const dn = x.filter((o) => isDel(o) || isRet(o)); return dn.length ? dn.filter(isRet).length / dn.length : 0; })(), dly: live.length ? live.filter(delayed).length / live.length : 0, dn: live.filter(delayed).length }; });
    const tCan = os.filter(isCan).length / Math.max(1, os.length), tDly = os.filter((o) => !isCan(o) && delayed(o)).length / Math.max(1, os.filter((o) => !isCan(o)).length);
    const cols = [
      { k: 'name', l: { city: 'City', se: 'SE', store: 'Dark store' }[v], lock: 1, r: (r) => (r.se ? seCell(r.se) : `<b class="or3-nm">${esc(r.name)}</b>${r.sub ? `<div class="small muted">${esc(r.sub)}</div>` : ''}`) },
      { k: 'n', l: 'Orders', num: 1, r: (r) => N(r.n) }, { k: 'g', l: 'GMV', num: 1, r: (r) => K(r.g) },
      { k: 'pp', l: 'Partnr share', num: 1, r: (r) => pc(r.pp), tip: 'Partnr products as a share of order value' },
      { k: 'q', l: '₹1,500+', num: 1, r: (r) => pc(r.q), tip: 'Qualifying orders (₹1,500 or more, not cancelled, returned or undelivered): they count for SE incentives' },
      { k: 'fo', l: 'First orders', num: 1, r: (r) => N(r.fo), tip: 'New customers who placed their first order in the period' },
      { k: 'sep', l: 'Placed with SE', num: 1, r: (r) => pc(r.sep), tip: 'Placed on the SE’s phone, or on the mechanic’s app with the SE at the shop' },
      { k: 'can', l: 'Cancelled', num: 1, r: (r) => `<span class="${r.can > tCan * 1.3 && r.n >= 5 ? 'neg' : ''}">${pc(r.can, 1)}</span>` },
      { k: 'ret', l: 'Returned', num: 1, r: (r) => `<span class="${r.ret >= RET_T && r.n >= 5 ? 'neg' : ''}">${pc(r.ret, 1)}</span>`, tip: 'Returned ÷ delivered or returned · red at ' + pc(RET_T) + ' or more' },
      { k: 'dn', l: 'Delayed', num: 1, r: (r) => `<span class="${r.dly > tDly * 1.3 && r.n >= 5 ? 'neg' : ''}" title="${pc(r.dly, 1)} of its orders">${N(r.dn)}</span>`, tip: 'Delayed orders · hover a number for its share of orders' },
    ];
    const sw = seg('or2GeoV', [['city', 'City'], ['store', 'Dark store'], ['se', 'SE']], v, 'Group by');
    const dTop = rows.filter((r) => r.dn).sort((a, b) => b.dn - a.dn)[0]; const dAll = P.sum(rows, 'dn');
    // 25 Nov user: the table already has the numbers · the insight says WHY the worst place is delayed
    let why = '';
    if (dTop) { const dx = os.filter((o) => !isCan(o) && delayed(o) && key(o) === dTop.id); const oos = X.stockSkus();
      const bySt = Object.entries(P.groupBy(dx, (o) => o.store)).sort((a, b) => b[1].length - a[1].length)[0]; const stS = bySt ? bySt[1].length / dx.length : 0;
      void oos; void stS; const rest = os.filter((o) => !isCan(o) && delayed(o) && key(o) !== dTop.id);
      const top2 = Object.entries(P.groupBy(dx, dlyWhy)).map(([r, x]) => ({ r, a: x.length / dx.length, b: rest.filter((o) => dlyWhy(o) === r).length / Math.max(1, rest.length) })).sort((x, y) => y.a - x.a)[0];
      why = `<b>${esc(dTop.name)}</b> has the most delays, mostly because orders were <b>${esc({ 'Out-of-stock part': 'waiting on out-of-stock parts', 'Rider shortage': 'short of riders', 'Placed after the last dispatch': 'placed after the last dispatch', 'Shop closed at delivery': 'arriving when the shop was closed' }[top2.r])}</b>${top2.a > top2.b * 1.2 ? ', far more than elsewhere' : ''}. ${DLY_FIX[top2.r]}`; }
    // 22 Dec user: the table and its card stay as they were; only the AI strip follows the newer Figma AI strip (24:923)
    const ins = why ? `<div class="or9-strip" role="note"><img src="assets/ai-sparkle-figma.svg" width="20" height="20" alt=""><p>${why}</p></div>` : '';
    return `<section class="or3-log2 or7-geo"><div class="or3-lh"><h3 id="or-sec-geo">Order Performance by Geography</h3>${sw}</div>${ins}${P.table({ id: 'or2-geo-' + v, rows, cols, noun: { city: 'cities', se: 'SEs', store: 'stores' }[v], bar: false, noCols: true, export: false, pageSize: 10, sort: { k: 'n', d: -1 }, rowGo: v === 'se' ? (r) => P.L.se(r.id, 'vc') : null })}</section>`; // 23 Nov comment: no footnote under the table
  }

  /* Cancellations and Win-back (23 Nov user: one section): reasons by who fixes them, beside the recovery funnel */
  function anCanc(w, os) {
    const rows = os.filter(isCan); const wb = (o) => X.wb(o); const OWNL = { SE: 'SE', Fulfilment: 'Central (delivery)', Pricing: 'Central (pricing)', 'Not a loss': 'Not a loss' }; // 24 Nov: follows the page period
    const by = Object.entries(P.groupBy(rows, (o) => o.cancelReason || 'Not given')).map(([l, x]) => ({ l, n: x.length, v: P.sum(x, 'amount'), own: CAUSE[l] || 'SE' })).sort((a, b) => b.n - a.n); const mxn = Math.max(1, ...by.map((r) => r.n));
    // 25 Nov user: bars scaled to the top reason read as "4 = 100%" · a donut shows each reason's real share
    void mxn; const DC = ['#163a7f', '#3d63b8', '#9db7ec', '#9db7ec', '#c9d6f2', '#e3e9f5']; const tot = Math.max(1, rows.length);
    const top = by.slice(0, 5); if (by.length > 5) top.push({ l: 'Other', n: P.sum(by.slice(5), 'n'), own: '' });
    // 22 Dec user ("align 'Cancellation reasons' chart, make sure to include legend, also increase the chart size"): newer Figma Ring (69:110, 184 wide, total in
    // the middle) with the Legend and its numbers beside it (Team by cohort, 70:482). Figma part colours, Others in grey; 2px gaps between parts
    const RC = ['#163a7f', '#2450a3', '#5b8be0', '#9fb8ee', '#c7d6f6']; const rcol = (r, i) => (r.l === 'Other' && !r.own ? '#9ca3af' : RC[i] || '#9ca3af');
    const ring = (() => { const R = 82, W = 20, C = 92, n = top.length; let a0 = -Math.PI / 2; const gap = n > 1 ? 2 / R : 0; const pt = (a) => `${(C + R * Math.cos(a)).toFixed(2)} ${(C + R * Math.sin(a)).toFixed(2)}`;
      const arcs = top.map((r, i) => { const da = (r.n / tot) * Math.PI * 2; const s0 = a0 + gap / 2, s1 = a0 + da - gap / 2; a0 += da; if (n === 1) return `<circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="${rcol(r, i)}" stroke-width="${W}"><title>${esc(r.l)}: ${N(r.n)} (${pc(r.n / tot)})</title></circle>`; if (s1 <= s0) return ''; return `<path d="M ${pt(s0)} A ${R} ${R} 0 ${s1 - s0 > Math.PI ? 1 : 0} 1 ${pt(s1)}" fill="none" stroke="${rcol(r, i)}" stroke-width="${W}"><title>${esc(r.l)}: ${N(r.n)} (${pc(r.n / tot)})</title></path>`; }).join('');
      return `<div class="or9-ring"><svg viewBox="0 0 184 184" width="184" height="184" aria-hidden="true">${arcs}</svg><div class="c"><b data-ts="1">${N(rows.length)}</b><span data-ts="1">cancelled</span></div></div>`; })();
    const ct = by.length ? `<div class="or9-rl">${ring}<div class="or9-lg v">${top.map((r, i) => `<span title="${esc(r.l)}: ${N(r.n)} (${pc(r.n / tot)})${r.own ? ' · ' + esc(r.own === 'Not a loss' ? 'Not a loss' : OWNL[r.own]) : ''}"><i style="background:${rcol(r, i)}"></i>${esc(r.l)}<b>${pc(r.n / tot)}</b></span>`).join('')}</div></div>` : P.empty('No cancellations', '', 'check'); void DC;
    const called = rows.filter((o) => wb(o).stage !== 'Not called'); const reached = called.filter((o) => wb(o).result !== 'Open'); const inter = reached.filter((o) => wb(o).result === 'Will order' || wb(o).result === 'Reordered'); const re = rows.filter((o) => wb(o).result === 'Reordered');
    const steps = [['Cancelled', rows.length], ['Called', called.length], ['Reached', reached.length], ['Will reorder', inter.length], ['Reordered', re.length]];
    const mx = Math.max(1, rows.length); const col = ['#e3827a', '#c9d6f2', '#9db7ec', '#9db7ec', '#3d63b8'];
    const fn = `<div class="or6-wf">${steps.map(([l, v], i) => `<div class="s"><div class="bar"><i style="height:${Math.max(4, (v / mx) * 100).toFixed(1)}%;background:${col[i]}"></i></div><b class="num">${N(v)}</b><span>${esc(l)}</span><small>${i ? pc(v / Math.max(1, steps[i - 1][1])) + ' of previous' : K(P.sum(rows, 'amount'))}</small></div>`).join('')}</div>`;
    const due = rows.length - called.length;
    const txt = `<b>${N(rows.length)}</b> cancellations in 14 days · <b>${N(due)}</b> not called yet · <b>${N(re.length)}</b> reordered (${K(P.sum(re, 'amount'))} recovered)`;
    return card('Cancellation reasons', '', ct, 's6 or9-rc ds-fig'); // 23 Nov comments: no footer, no CTA // 23 Nov comment: no CTA on this card
  }

  /* 3.7 Win-back Recovery: one funnel, cancelled → called → reached → will reorder → reordered */
  function anWin() {
    const rows = X.cancelRows().filter((o) => !seF() || o.se === seF()); const wb = (o) => X.wb(o);
    const called = rows.filter((o) => wb(o).stage !== 'Not called'); const reached = called.filter((o) => wb(o).result !== 'Open'); const inter = reached.filter((o) => wb(o).result === 'Will order' || wb(o).result === 'Reordered'); const re = rows.filter((o) => wb(o).result === 'Reordered');
    const steps = [['Cancelled', rows.length, P.sum(rows, 'amount')], ['Called', called.length], ['Reached', reached.length], ['Will reorder', inter.length], ['Reordered', re.length, P.sum(re, 'amount')]];
    const mx = Math.max(1, rows.length);
    const fn = `<div class="or6-wf">${steps.map(([l, v, g], i) => `<div class="s"><div class="bar"><i style="height:${Math.max(4, (v / mx) * 100).toFixed(1)}%;background:${['#e3827a', '#9db7ec', '#9db7ec', '#3d63b8', '#5cb88e'][i]}"></i></div><b class="num">${N(v)}</b><span>${esc(l)}</span>${g != null ? `<small>${K(g)}</small>` : i ? `<small>${pc(v / Math.max(1, steps[i - 1][1]))} of previous</small>` : ''}</div>`).join('')}</div>`;
    const due = rows.length - called.length;
    const txt = `<b>${N(due)}</b> of ${N(rows.length)} cancellations not called yet · <b>${N(re.length)}</b> reordered (${K(P.sum(re, 'amount'))} recovered)`;
    return `${secH('win', 'Win-back Recovery')}${aiLine(txt, due ? `<button type="button" class="btn sm" data-act="or2Wb">Assign ${N(due)} Win-back Calls</button>` : '', 'Each step is a subset of the one before; a reorder counts when the same customer orders within 7 days of the call.')}${card('Cancellation Recovery', '<span class="or3-note">Last 14 days</span>', fn)}`;
  }

  /* =============================== ROUTE =============================== */
  const LEGACY = { overview: ['log'], orders: ['log'], attention: ['log', 'attention'], cancels: ['log', 'cancels'], assisted: ['analysis'], complaints: ['log', 'complaints'], stock: ['log', 'stock'], retappr: ['log', 'retappr'], warranty: ['log', 'warranty'], escal: ['log', 'escal'], disputes: ['log', 'requests'] };
  P.route('orders', {
    title: 'Orders & Service', filters: ['cluster', 'city', 'store'], hdr2: true,
    crumbs: () => [],
    fbarEnd: () => '', /* 3 Dec user: one SE filter only (the one in the Order log) */
    render(R) {
      if (R.q.se && D.seById[R.q.se]) S.se = R.q.se;
      let tab = R.q.tab || 'log'; let queue = R.q.queue;
      if (LEGACY[tab]) { const m = LEGACY[tab]; tab = m[0]; if (m[1]) queue = m[1]; if (tab === 'analysis') R.q.sec = R.q.sec || 'paths'; }
      if (!['log', 'analysis'].includes(tab)) tab = 'log';
      if (queue) { R.q.queue = queue; return `<div class="or3">${queueView(R)}</div>`; }
      const w = win(); const os = ords(w.a, w.b);
      const tabs = P.tabs([{ id: 'log', l: 'Order Log' }, { id: 'analysis', l: 'Analysis' }], tab, (id) => tabHref(id));
      return `<div class="or3">${kpis(w, os, ords(w.pa, w.pb))}${attentionCard()}${tabs}${tab === 'analysis' ? analysis(R) : orderLog(R)}</div>`;
    },
  });
  P.C.or2Se = (v) => { S.se = v || ''; };

  /* =============================== ORDER DETAIL · centred pop-up (23 Nov user: not a full page) =============================== */
  /* 22 Dec user: "few details keep appearing and disappearing based on the row … also, there is duplication of data".
     One fixed layout for every order: who and where · Status, Issue, Placed by, SE activity (same names and same rules as the Order log) · five timeline steps in a row · items (22 Dec user: timeline horizontal, above the items).
     A step or value that does not apply stays in its place as "--" or "None". Each fact is shown once. Only the footer action depends on the order. */
  P.modals.or2Ord = (m) => {
    const o = D.orderById[m.id]; if (!o) return { title: 'Order', body: P.empty('Order not found', 'It may be outside your scope or archived.', 'receipt') };
    const mc = D.mechById[o.mech] || {}; const se = o.se ? D.seById[o.se] : null; const a = assoc(o); const w = X.wb(o); const fl = flagger()(o);
    const st = stName(o.store); const city = (D.cityById[o.city] || {}).name || '';
    const who1 = `<div class="or5-who">
      <a class="p" href="${P.L.mech(mc.id)}">${P.av(mc.name || '', null, 'md')}<span><small>Customer</small><b>${esc(mc.name || '')}</b></span></a>
      <div class="p">${se ? `<a class="p" href="${P.L.se(se.id)}">${P.av(se.name, se.photo, 'md')}<span><small>SE</small><b>${esc(se.name)}</b></span></a>` : `<span class="or5-ph">${ic('user', 18)}</span><span><small>SE</small><b>None</b></span>`}<button type="button" class="t2-ib or5-call" ${se ? `data-act="call" data-se="${se.id}" title="Call ${esc(se.name)}" aria-label="Call ${esc(se.name)}"` : 'disabled aria-label="No SE to call"'}>${ic('phone', 15)}</button></div>
      <div class="p"><span class="or5-ph">${ic('store', 18)}</span><span><small>Dark store</small><b>${esc(st)}${city && city !== st ? `, ${esc(city)}` : ''}</b></span></div></div>`;
    const c = contact(o); const x = c === 'visit' ? a.v : c === 'call' ? a.c : null;
    const act = c === 'none' ? 'None' : `${c === 'visit' ? 'Visit' : 'Call'}<small>${!x ? 'Not logged' : x.gap == null ? 'Before the order' : x.gap < 1 ? `During the ${c}` : P.age(x.gap) + ' before'}</small>`;
    const facts = `<div class="or5-f">${[['Status', X.stB(o.status)], ['Placed by', byOf(o) === 'se' ? 'SE' : 'Customer'], ['SE activity', act], ['Issue', fl.length ? `<span class="or5-tags">${fl.map(([, l, t]) => P.badge(l, t)).join('')}</span>` : 'None']].map(([l, v]) => `<div><span>${l}</span><div class="v">${v}</div></div>`).join('')}</div>`;
    // the same product at the same price is one line
    const lines = []; o.lines.forEach((l) => { const e = lines.find((y) => y.sku === l.sku && y.price === l.price); if (e) e.qty += l.qty; else lines.push({ sku: l.sku, price: l.price, qty: l.qty }); });
    const items = `<div class="or4-s or4-it"><h4>Items<span class="c5-cnt">${N(lines.length)}</span></h4><div class="or4-il">${lines.map((l) => { const k = D.skuById[l.sku] || { name: l.sku, brand: '' }; return `<div class="r">${k.img ? `<img src="assets/${esc(k.img)}" alt="">` : `<span class="ph">${ic('box', 16)}</span>`}<span class="n"><b>${esc(k.name)}</b>${k.partnr ? `<span class="or5-pt">${P.badge('Partnr', 'gold')}</span>` : `<small>${esc(k.brand || '')}</small>`}</span><span class="q num">${l.qty} × ${P.inr(l.price, { full: 1 })}</span><b class="t num">${P.inr(l.qty * l.price, { full: 1 })}</b></div>`; }).join('')}</div>
      <div class="or5-tot"><span>Partnr products<b class="num">${P.inr(o.partnr || 0, { full: 1 })}</b></span><span>Qualifying order<b>${o.qualifying ? 'Yes' : 'No'}</b></span><span class="t">Order total<b class="num">${P.inr(o.amount, { full: 1 })}</b></span></div></div>`;
    // always five steps: placed, confirmed, out for delivery, how it ended, follow-up
    const s = o.status; const ago = X.placedAgoMin(o); const step = (l, t, d, col) => `<li class="${t ? col || 'g' : 'n'}"><i></i><b>${l}</b><small>${t || '--'}</small><small>${d || ''}</small></li>`;
    const canAt = { 'Out of stock': 45, 'Delivery delay': ago < 180 ? 45 : 180 }[o.cancelReason]; // 22 Dec user: these two are cancelled after the store confirmed, every other reason before it; the cancellation takes the place of the step where the order stopped
    const conf = isCan(o) ? !!canAt : !(s === 'Placed' && ago < 20); const out = !isCan(o) && s !== 'Placed'; const wait = s === 'Placed' ? `Waiting for ${P.age(ago)}` : '';
    // 22 Dec user: actual times, not "+20 min". Minutes after placing become a clock time, with the date only when the day changes; a step never falls after now
    const pm = +o.time.slice(0, 2) * 60 + +o.time.slice(3); const since = Math.max(0, o.daysAgo * 1440 + D.nowMin - pm);
    const last = isCan(o) ? canAt || 10 : s === 'Not delivered' ? 240 : isDel(o) || isRet(o) ? 190 : out ? 100 : 20; const fit = Math.min(1, since / last);
    const day = (n) => new Date(D.now.getFullYear(), D.now.getMonth(), D.now.getDate() - n).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    const at = (min) => { const t = pm + Math.min(since, Math.round(min <= last ? min * fit : min)); const d = Math.floor(t / 1440); const z = (n) => String(n).padStart(2, '0'); return `${d ? day(o.daysAgo - d) + ', ' : ''}${z(Math.floor(t / 60) % 24)}:${z(t % 60)}`; };
    const wbAt = day(parseInt(w.at, 10) || 0); // win-back calls are logged by day, without a time
    const end = isCan(o) ? step('Cancelled', at(canAt || 10), esc(o.cancelReason || 'Reason not given'), 'r') : s === 'Not delivered' ? step('Not delivered', at(240), 'Rider could not complete', 'r') : isDel(o) || isRet(o) ? step('Delivered', at(190)) : step('Delivered');
    const fu = isCan(o) ? (w.stage === 'Not called' ? step('Follow-up', '', 'No win-back call') : step('Follow-up', wbAt, `Win-back: ${esc(String(w.result).toLowerCase())}`, w.result === 'Reordered' ? 'g' : w.result === 'Lost' ? 'r' : 'o'))
      : s === 'Returning' ? step('Follow-up', at(1440), 'Return pickup pending', 'o') : s === 'Returned' ? step('Follow-up', at(2880), 'Returned', 'o') : step('Follow-up', '', 'None');
    const time = `<div class="or4-s or5-tl"><h4>Timeline</h4><ol>${(isCan(o) ? (canAt ? [step('Placed', X.odate(o)), step('Confirmed', at(20)), end, step('Delivered'), fu] : [step('Placed', X.odate(o)), end, step('Out for delivery'), step('Delivered'), fu]) : [step('Placed', X.odate(o)), step('Confirmed', conf && at(20)), step('Out for delivery', out && at(100), wait), end, fu]).join('')}</ol></div>`;
    const has = (k) => fl.some((y) => y[0] === k);
    // 22 Dec user: escalation is a fallback, so it is a secondary button here too
    const foot = has('delay') ? `<button type="button" class="btn" data-act="or2EscO" data-id="${o.id}">Escalate to VP</button>` : has('wb') ? `<button type="button" class="btn primary" data-act="orWbCall" data-id="${o.id}">Log win-back call</button>` : '';
    return { title: `Order ${esc(o.id)}`, wide: true, body: `<div class="or4 or5">${who1}${time}<div class="or5-row">${facts}${items}</div></div>`, foot: foot ? `<div class="t2-mf">${foot}</div>` : '' };
  };
  // old links (#/order/<id>) open the Order Log with the order pop-up on top
  P.route('order', {
    title: 'Orders & Service', filters: ['cluster', 'city', 'store'], hdr2: true, crumbs: () => [],
    render(R) {
      if (S._ordH !== R.hash) { S._ordH = R.hash; setTimeout(() => { P.S.modal = { n: 'or2Ord', id: R.arg }; P.render(); }, 0); }
      const w = win(); const os = ords(w.a, w.b);
      return `<div class="or3">${kpis(w, os, ords(w.pa, w.pb))}${attentionCard()}${P.tabs([{ id: 'log', l: 'Order Log' }, { id: 'analysis', l: 'Analysis' }], 'log', (id) => tabHref(id))}${orderLog({ q: {}, hash: R.hash })}</div>`;
    },
  });
  P.A.or2EscO = (d) => { P.modalBack(); logAct('Escalated ' + d.id + ' to the VP', 'VP', 'Tomorrow'); P.toast(d.id + ' escalated to the VP · tracked under Your Actions'); };
})();
