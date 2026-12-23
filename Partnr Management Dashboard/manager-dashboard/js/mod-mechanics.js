/* Module 5 — Customers & Opportunities (route ids kept: `mechanics` = module, `mechanic` = detail)
   Tabs: Overview (Needs Attention · Portfolio KPIs · Geography) / All Mechanics / Open Pool.
   Every threshold below is a setting in P.CFG marked illustrative or unconfirmed. Shared source of truth: D.mechanics
   (owner `se`, `ownership` history), SE `mechs` portfolios, D.tasks, D.beats, D.approvals, D.transfers. */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc;
  const sm = (n, w = 14) => P.ic(n).replace('<svg ', `<svg style="width:${w}px;height:${w}px;vertical-align:-2px" `);
  let saved = null; try { saved = JSON.parse(sessionStorage.getItem('pmd.cx') || 'null'); } catch (e) { /* storage blocked */ }
  const S = (P.S.cx = P.S.cx || Object.assign({ area: [], spoc: [], adv: {}, map: { level: 'city', metric: 'transacting', sel: null, z: 1, cx: 50, cy: 51, q: '' }, poolF: {} }, saved || {}, { ver: 0, cases: {}, advDraft: null, wiz: null, bulk: null, lastList: null, lastAll: null, lastPool: null, qHash: null, lastReset: null, otab: {}, rows: {} }));
  S.area = []; // client (12 Nov 2026): "area" is no longer a filter or grouping level; clear any saved area filter
  const persist = () => { try { sessionStorage.setItem('pmd.cx', JSON.stringify({ area: S.area, spoc: S.spoc, adv: S.adv, map: S.map, poolF: S.poolF })); } catch (e) { /* ignore */ } };

  /* ================= Settings (illustrative · awaiting client confirmation) ================= */
  const addCfg = (id, group, label, value, type, o = {}) => { if (P.CFG[id]) return; P.CFG[id] = Object.assign({ id, group, label, value, type, owner: 'Sales ops (central)', illustrative: true, effective: 'W46', history: [{ value, week: 'W46', reason: 'Initial value', by: 'System', at: '1 Nov' }] }, o); };
  addCfg('transacting_basis', 'Customer rules', 'Transacting customer: counts', 'order', 'select', { unconfirmed: true, options: [['order', 'Any non-cancelled retail order in the period'], ['qualifying', 'Qualifying orders only']], note: 'Client to confirm whether Active and Transacting differ' });
  addCfg('reorder_min_orders', 'Customer rules', 'Reorder cycle: needs at least (orders in 90 days)', 2, 'num', { unit: 'orders' });
  addCfg('reorder_factor', 'Customer rules', 'Reorder due when gap exceeds usual cycle by (×)', 1.2, 'num', { unit: '×' });
  addCfg('decline_factor', 'Customer rules', 'Declining purchases when gap exceeds usual cycle by (×)', 2.5, 'num', { unit: '×' });
  addCfg('coverage_cycle_days', 'Customer rules', 'Priority customer coverage cycle (days)', 14, 'num', { unit: 'days', unconfirmed: true });
  addCfg('unassigned_sla_days', 'Customer rules', 'Open Pool: review after unassigned for (days)', 7, 'num', { unit: 'days', unconfirmed: true, note: 'Ownership SLA not defined by client' });
  addCfg('noorder_attempts', 'Customer rules', 'Repeated no-order: calls/visits without an order (3 days)', 3, 'num', { unit: 'attempts' });
  addCfg('noorder_min_value', 'Customer rules', 'Repeated no-order: minimum lifetime value (₹)', 25000, 'num', { unit: '₹' });
  addCfg('closed_reports_min', 'Customer rules', 'Closed-shop review after visits found closed', 2, 'num', { unit: 'visits' });
  addCfg('complaint_repeat', 'Customer rules', 'Serious complaint case: open complaints per customer', 2, 'num');
  addCfg('new_review_days', 'Customer rules', 'New customers checked for duplicates within (days)', 30, 'num', { unit: 'days' });
  addCfg('spoc_capacity', 'Customer rules', 'Receiving SE capacity (customers)', 95, 'num', { unit: 'customers', unconfirmed: true });

  /* ================= Navigation label + legacy links (runtime, no core edit) ================= */
  P.NAV.forEach(([, items]) => items.forEach((it) => { if (it[0] === 'mechanics') it[1] = 'Customers & Opportunities'; }));
  P.S.views.forEach((v) => { if (v.href === '#/mechanics?tab=opportunities&opp=reactivation') v.href = '#/mechanics?tab=all&kpi=inactive'; });
  P.PAGE_F.mechanics = []; // lifecycle moved into the Advanced Filters drawer

  /* ================= Deterministic enrichment of mechanic records ================= */
  const FORMER = ['Rohit Malhotra', 'Sunil Bhati', 'Nitin Chhabra', 'Pankaj Lohia', 'Imran Siddiqui', 'Deepak Rawal', 'Ankit Dhull', 'Gaurav Nain'];
  const POOL_WHY = ['SE departure', 'SE departure', 'Territory restructuring', 'Invalid ownership mapping', 'Removed assignment'];
  if (!D._cxSeeded) {
    D._cxSeeded = true;
    D.transfers = D.transfers || [];
    D.mechanics.forEach((m) => {
      const r = D.seeded('cx-reg' + m.id);
      m.regDaysAgo = m.life === 'new' ? Math.floor(r() * 21) : m.life === 'firstpending' ? 3 + Math.floor(r() * 60) : m.life === 'neverordered' ? 5 + Math.floor(r() * 150) : 90 + Math.floor(r() * 900);
      if (!m.se) {
        const prev = r() < 0.55;
        m.poolOrigin = prev ? 'prev' : 'new';
        m.unassignedDays = prev ? 2 + Math.floor(r() * 40) : 1 + Math.floor(r() * 28);
        if (prev) {
          const why = POOL_WHY[Math.floor(r() * POOL_WHY.length)];
          const local = D.ses.filter((s) => s.store === m.store);
          m.prevOwner = why === 'SE departure' ? FORMER[Math.floor(r() * FORMER.length)] : (local[Math.floor(r() * local.length)] || {}).name || FORMER[0];
          m.poolReason = why;
          m.ownership.push({ from: m.prevOwner, to: 'Open pool', date: m.unassignedDays < 10 ? (10 - m.unassignedDays) + ' Nov' : (41 - m.unassignedDays) + ' Oct', reason: why, by: why === 'SE departure' ? 'HR sync (system)' : 'Mapping sync (system)', status: 'Completed' });
        } else { m.regDaysAgo = Math.min(m.regDaysAgo, m.unassignedDays); m.poolReason = 'Added without an owner'; }
      }
    });
    // SE-raised reassignment requests awaiting the CM's decision (within one dark store)
    const raisers = D.ses.filter((s) => s.att.status === 'in' && s.mechs.length > 60);
    [raisers[3], raisers[17]].filter(Boolean).forEach((f, i) => {
      const to = D.ses.filter((s) => s.store === f.store && s.id !== f.id && s.att.status !== 'leave').sort((a, b) => a.mechs.length - b.mechs.length)[0];
      if (!to) return;
      const ms = f.mechs.slice(5, 5 + (i ? 3 : 4));
      const tr = { id: 'TR-' + (501 + i), mechs: ms, from: Object.fromEntries(ms.map((id) => [id, f.id])), to: to.id, reason: i ? 'Workload balancing' : 'Mechanic relocation', note: i ? f.name + ' asked to rebalance: ' + f.mechs.length + ' customers' : 'Shops moved closer to ' + to.name + '’s beat', eff: '11 Nov', status: 'Pending', decision: 'Manager', perm: 'mech.reassign.store', by: f.name, raisedBy: 'SE', at: i ? 'Yesterday 17:40' : 'Today 09:15', ageMin: i ? 1020 : 87, history: [{ at: i ? 'Yesterday 17:40' : 'Today 09:15', by: f.name, note: 'Requested from SE app' }] };
      D.transfers.push(tr);
      ms.forEach((id) => { const m = D.mechById[id]; m.pendingTransfer = tr.id; m.ownership.push({ from: f.name, to: to.name, date: '10 Nov', reason: tr.reason, by: f.name + ' (request)', status: 'Pending approval', req: tr.id }); });
    });
  }
  const akey = (m) => m.city + '|' + m.area;
  const aLabel = (k) => { const [c, a] = String(k).split('|'); return a + ' · ' + ((D.cityById[c] || {}).name || c); };
  const seOf = (m) => (m && m.se ? D.seById[m.se] : null);

  /* ================= Period windows (days ago) ================= */
  // current [a,b] and previous comparable [pa,pb]; order data covers 45 days, so older comparisons are reported as unavailable
  const WIN = { today: [0, 0, 7, 7], yday: [1, 1, 8, 8], week: [0, 1, 7, 8], mtd: [0, 9, 30, 39], lm: [10, 40, 41, 71], custom: [0, 9, 30, 39] };
  const win = () => { const w = WIN[P.S.f.period] || WIN.mtd; return { a: w[0], b: w[1], pa: w[2], pb: w[3], hasPrev: w[3] <= 45 }; };

  /* ================= Scope ================= */
  P.PAGE_F.mechanics = []; // 25 Nov user: customer pages filter by geography only (City, Dark store); performance band, cohort and attendance are SE filters
  const seAttr = () => { const f = P.S.f; return (f.band || []).length || (f.cohort || []).length || (f.att || []).length; };
  const inScope = (m) => P.geoOK(m) && (!S.spoc.length || S.spoc.includes(m.se || 'NONE')) && (!seAttr() || (m.se && D.seById[m.se] && P.seOK(D.seById[m.se])));
  const scopeMechs = () => D.mechanics.filter(inScope);
  // CM can reassign only customers who lost their SE; never move an owned customer, never assign a never-assigned one
  const needsRe = (m) => !m.se && m.poolOrigin === 'prev';
  const scopeKey = () => { const f = P.S.f; return [f.cluster, f.city, f.store, S.spoc].map((x) => (x || []).join(',')).join('/'); };

  /* 25 Nov user ("the data should not be wrong anywhere"): a customer's profile dates agree with their records, so every page tells one story.
     · last order = the most recent order on record (orders cover 45 days); a profile that claims a more recent order with none on record moves past the window
     · never ordered = no order on record and no last-order date; a "never ordered" customer with orders becomes an active one
     · last visit = the most recent visit on record (visits cover 8 days); a profile that claims a visit inside that window with none on record moves past it */
  function alignCustomers() {
    if (P.catFix) P.catFix(); if (P._cxAligned) return; P._cxAligned = 1; try { if (P.intHistRun) P.intHistRun(); } catch (e) { /* history fill is optional */ }
    const hs = (id) => { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
    const ordW = Math.max(0, ...D.orders.map((o) => o.daysAgo)); const visW = Math.max(0, ...D.interactions.map((i) => i.day));
    const ob = {}; D.orders.forEach((o) => { if (o.status === 'Cancelled' || o.kam) return; (ob[o.mech] = ob[o.mech] || []).push(o.daysAgo); });
    const vb = {}; D.interactions.forEach((i) => { if (i.type === 'visit') (vb[i.mech] = vb[i.mech] || []).push(i.day); });
    D.mechanics.forEach((m) => { const os = ob[m.id]; const h = hs(m.id);
      if (os && os.length) { m.lastOrderDays = Math.min(...os); if (m.life === 'neverordered' || m.life === 'firstpending') m.life = m.regDaysAgo <= ordW ? 'new' : 'active'; }
      else if (m.lastOrderDays != null && m.lastOrderDays <= ordW) m.lastOrderDays = ordW + 1 + (h % 12);
      const vs = vb[m.id];
      if (vs && vs.length) m.lastVisitDays = Math.min(...vs);
      else if (m.lastVisitDays != null && m.lastVisitDays <= visW) m.lastVisitDays = visW + 1 + (h % 20); });
  }
  P.cxAlign = alignCustomers;
  // 25 Nov user: the customer's number stays masked; the call goes through the masked line
  /* 22 Dec user: a message to the customer goes straight to their WhatsApp (customers are never nudged) */
  P.A.cxMsgMech = (d) => { P.S.modal = { n: 'cxMsg', mech: d.mech }; };
  P.modals.cxMsg = (md) => {
    const m = D.mechById[md.mech]; if (!m) return { title: 'Send message', body: '', foot: '' };
    const first = String(m.owner || '').split(' ')[0] || 'there';
    const tpl = [`Namaste ${first} ji, your Partnr order is due. Shall we place it today?`, 'Win-back offer live: 7% off up to ₹300 on ₹1,500+. Valid till 30 Nov.', 'Your SE will visit tomorrow. Reply with anything you need.'];
    return {
      title: `Send message to ${esc(m.owner || m.name)}`, sub: `Goes straight to their WhatsApp · ${esc(m.name)}`,
      body: `<div class="form">
        <div class="fld"><label for="cxm-t">Message</label><textarea class="inp" id="cxm-t" name="text" maxlength="500" placeholder="Write your message">${esc(tpl[0])}</textarea><span class="hint">Sent from the Partnr WhatsApp number. Replies come back to you here.</span></div>
        <div class="fld"><span class="lb">Quick messages</span><div class="tag-list">${tpl.map((t) => `<button type="button" class="btn xs" data-act="cxMsgTpl" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>
      </div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="cxMsgSend" data-mech="${m.id}">${P.ic('send')}Send on WhatsApp</button>`,
    };
  };
  P.A.cxMsgTpl = (d) => { const t = document.getElementById('cxm-t'); if (t) { t.value = d.v; t.focus(); } return false; };
  P.A.cxMsgSend = (d) => { const m = D.mechById[d.mech]; const t = document.getElementById('cxm-t'); if (!t || !t.value.trim()) { if (t) t.focus(); return false; } P.S.modal = null; if (m && P.toast) P.toast(`Message sent on WhatsApp to ${m.owner || m.name}`); };
  P.A.cxCallMech = (d) => { const m = D.mechById[d.mech]; if (m && P.toast) P.toast(`Calling ${m.owner} at ${m.name} through the masked line`); };
  { const init1 = P.init; P.init = function () { try { alignCustomers(); } catch (e) { console.error(e); } return init1.apply(this, arguments); }; }

  /* ================= Derived facts (cached) ================= */
  const liveO = (o) => !o.kam && !['Cancelled', 'Not delivered'].includes(o.status) && (P.cfg('transacting_basis') !== 'qualifying' || o.qualifying);
  const beatSig = () => { let n = 0; Object.values(D.beats).forEach((b) => { n += b.version * 7 + b.visits.length + b.visits.filter((v) => v.status === 'planned').length * 3; }); return n; };
  let FC = null;
  const IDX = {};
  function buildIdx() {
    IDX.ord = {}; D.orders.forEach((o) => (IDX.ord[o.mech] = IDX.ord[o.mech] || []).push(o));
    IDX.beat = {}; Object.values(D.beats).forEach((b) => b.visits.forEach((v) => { if (!IDX.beat[v.mech] || v.status !== 'missed') IDX.beat[v.mech] = { se: b.se, v, plan: b }; }));
    IDX.task = {}; D.tasks.forEach((t) => { if (t.mech && t.status !== 'Done') (IDX.task[t.mech] = IDX.task[t.mech] || []).push(t); });
    IDX.int = {}; D.interactions.forEach((i) => (IDX.int[i.mech] = IDX.int[i.mech] || []).push(i));
    IDX.cmp = {}; D.complaints.forEach((c) => { if (c.status !== 'Resolved') (IDX.cmp[c.mech] = IDX.cmp[c.mech] || []).push(c); });
    IDX.seArea = {}; D.mechanics.forEach((m) => { if (!m.se) return; const k = IDX.seArea[m.se] = IDX.seArea[m.se] || {}; k[m.area] = (k[m.area] || 0) + 1; });
    if (!IDX.dup) { IDX.dup = {}; D.mechanics.forEach((m) => { const k = m.name + '|' + m.city + '|' + m.area; IDX.dup[k] = (IDX.dup[k] || 0) + 1; }); }
  }
  const COV = { blocked: ['Blocked', 'crit'], overdue: ['Overdue', 'warn'], planned: ['Planned', 'info'], actioned: ['Actioned', 'pos'], notplanned: ['Not planned', ''] };
  function coverage(m) {
    const cm = IDX.cmp[m.id] || []; const bv = IDX.beat[m.id]; const tk = IDX.task[m.id] || []; const its = IDX.int[m.id] || [];
    if (!m.se) return { k: 'notplanned', d: 'No SE — assign an owner first' };
    if (cm.length) return { k: 'blocked', d: cm.length + ' open complaint' + (cm.length > 1 ? 's' : '') + ' · ' + cm[0].type };
    if ((bv && bv.v.status === 'missed') || (m.followUp && /Overdue/.test(m.followUp.due)) || tk.some((t) => /Overdue/.test(t.due))) return { k: 'overdue', d: bv && bv.v.status === 'missed' ? 'Planned visit missed today · ' + D.seById[bv.se].name : m.followUp && /Overdue/.test(m.followUp.due) ? 'Follow-up ' + m.followUp.due.toLowerCase() : 'Task overdue' };
    if (bv && (bv.v.status === 'planned' || bv.v.status === 'inprogress')) return { k: 'planned', d: 'In today’s beat · ' + bv.v.time + ' · ' + D.seById[bv.se].name, beat: true };
    if (tk.length) return { k: 'planned', d: 'Task due ' + tk[0].due + ' · ' + (D.seById[tk[0].se] || {}).name };
    if (m.followUp) return { k: 'planned', d: 'Follow-up due ' + m.followUp.due };
    if ((bv && bv.v.status === 'done') || its.length) return { k: 'actioned', d: bv && bv.v.status === 'done' ? 'Visited today' : (its[0].type === 'visit' ? 'Visited' : 'Called') + ' ' + (its[0].day === 0 ? 'today' : its[0].day === 1 ? 'yesterday' : its[0].day + ' d ago') };
    return { k: 'notplanned', d: 'Nothing planned · last visit ' + P.daysAgo(m.lastVisitDays).toLowerCase() };
  }
  function facts() {
    const w = win(); const ia = +P.cfg('inactive_days');
    const sig = [P.S.f.period, ia, P.cfg('transacting_basis'), P.cfg('reorder_factor'), P.cfg('reorder_min_orders'), P.cfg('decline_factor'), P.cfg('coverage_cycle_days'), P.cfg('qualifying_min'), S.ver, D.tasks.length, D.tasks.filter((t) => t.status === 'Done').length, beatSig(), D.interactions.length, D.complaints.filter((c) => c.status !== 'Resolved').length, D.orders.length].join('|');
    if (FC && FC.sig === sig) return FC.map;
    buildIdx();
    const rf = +P.cfg('reorder_factor'), df = +P.cfg('decline_factor'), minO = +P.cfg('reorder_min_orders'), cyc = +P.cfg('coverage_cycle_days');
    const map = new Map();
    D.mechanics.forEach((m) => {
      const os = IDX.ord[m.id] || []; const live = os.filter(liveO);
      const inW = (d, a, b) => d != null && d >= a && d <= b;
      const pO = live.filter((o) => inW(o.daysAgo, w.a, w.b)); const prO = live.filter((o) => inW(o.daysAgo, w.pa, w.pb));
      const never = m.lastOrderDays == null; const inactive = !never && m.lastOrderDays > ia;
      const cycle = m.orders90 >= minO ? Math.max(3, Math.round(90 / m.orders90)) : null;
      const eo = live.length ? Math.max(...live.map((o) => o.daysAgo)) : null; const firstOK = eo != null && m.life !== 'reactivated' && m.regDaysAgo <= eo + 14 && m.orders90 <= live.length + 1;
      const gap = m.lastOrderDays;
      const closed = m.shopStatus && /Closed/.test(m.shopStatus.s);
      const cov = coverage(m);
      const priority = m.potential === 'High' || !!m.winback;
      const f = {
        never, inactive, tx: pO.length > 0, txPrev: prO.length > 0, ordP: pO.length, gmvP: P.sum(pO, 'amount'), gmvPrev: P.sum(prO, 'amount'),
        isNew: inW(m.regDaysAgo, w.a, w.b), newPrev: inW(m.regDaysAgo, w.pa, w.pb),
        isReact: m.life === 'reactivated' && inW(gap, w.a, w.b), reactPrev: m.life === 'reactivated' && inW(gap, w.pa, w.pb),
        // first order: earliest order on record, placed within 14 days of registering, with no earlier orders in the customer's 90-day count
        isFirst: firstOK && inW(eo, w.a, w.b), firstPrev: firstOK && inW(eo, w.pa, w.pb),
        cycle, reorder: !closed && cycle != null && !never && !inactive && gap > cycle * rf && gap <= cycle * df,
        decline: !closed && cycle != null && !never && !inactive && gap > cycle * df,
        firstFU: !closed && never && m.kyc !== 'KYC pending', partnr: !closed && (m.opp === 'partnr_switch' || m.opp === 'add_line') && m.orders90 > 0,
        pendingFU: !!m.followUp || !!(IDX.task[m.id] || []).length, cov, priority, closed,
        winback: !closed && inactive && m.gmvLife >= 30000,
        cats: P.uniq(live.flatMap((o) => o.lines.map((l) => (D.skuById[l.sku] || {}).cat))), brands: P.uniq(live.flatMap((o) => o.lines.map((l) => (D.skuById[l.sku] || {}).brand))),
        pBuyer: live.some((o) => o.partnr > 0), retCan: os.some((o) => ['Cancelled', 'Returned', 'Returning'].includes(o.status)),
        delivery: os.some((o) => o.status === 'Not delivered') || (IDX.cmp[m.id] || []).some((c) => c.type === 'Late delivery'),
        openCmp: (IDX.cmp[m.id] || []).length, recovery: (IDX.cmp[m.id] || []).some((c) => c.status === 'In progress' || c.status === 'Awaiting mechanic'),
        calls3: (IDX.int[m.id] || []).filter((i) => i.type === 'call').length, ints3: (IDX.int[m.id] || []).length,
      };
      f.notCovered = !closed && priority && !!m.se && (m.lastVisitDays == null || m.lastVisitDays > cyc) && (cov.k === 'notplanned' || cov.k === 'overdue');
      // 25 Nov user (status and next action agree): status comes from the order record, not a stored label · at risk = past the usual reorder gap
      f.status = closed ? 'closed' : never ? 'never' : inactive ? 'inactive' : (f.reorder || f.decline) ? 'atrisk' : (m.life === 'new' && m.regDaysAgo <= 30) ? 'new' : m.life === 'reactivated' ? 'reactivated' : 'active';
      f.next = nextAction(m, f);
      map.set(m.id, f);
    });
    FC = { sig, map };
    return map;
  }
  const F = (m) => facts().get(typeof m === 'string' ? m : m.id);
  const STATUS = { active: ['Active', 'pos'], new: ['New', 'info'], reactivated: ['Reactivated', 'pos'], atrisk: ['At risk', 'warn'], inactive: ['Inactive', 'crit'], never: ['Never ordered', ''], closed: ['Shop closed', 'crit'] };
  const statusB = (f) => P.badge(STATUS[f.status][0], STATUS[f.status][1]);
  const covB = (c) => P.badge(COV[c.k][0], COV[c.k][1]);
  function nextAction(m, f) {
    if (!m.se) return m.poolOrigin === 'prev' ? { l: 'Reassign SE', tone: 'warn', k: 'assign' } : { l: 'Awaiting owner (Sales ops)', tone: '', k: 'none' };
    if (f.closed) return { l: 'Shop closed — no action', tone: '', k: 'none' };
    if (f.cov.k === 'blocked') return { l: 'Resolve open complaint', tone: 'crit', k: 'issue' };
    if (f.cov.k === 'overdue') return { l: f.cov.d, tone: 'warn', k: 'overdue' };
    if (m.followUp) return { l: 'Follow-up: ' + m.followUp.note, tone: 'info', k: 'fu' };
    if (f.reorder) return { l: 'Reorder due', tone: 'info', k: 'reorder' };
    if (f.firstFU) return { l: 'First order follow-up', tone: 'gold', k: 'first' };
    if (f.decline) return { l: 'Declining purchases', tone: 'warn', k: 'decline' };
    if (f.notCovered) return { l: 'Coverage gap', tone: 'warn', k: 'cov' };
    if (f.partnr) return { l: m.opp === 'partnr_switch' ? 'Partnr Switch opportunity' : 'Category opportunity', tone: 'ai', k: 'partnr' };
    if (f.winback) return { l: 'Win-back candidate', tone: 'warn', k: 'winback' };
    return { l: 'No action pending', tone: '', k: 'none' };
  }

  /* ================= KPI + opportunity definitions (one place; lists use the same predicates) ================= */
  const KPI = [
    { id: 'total', l: 'Total Mechanics', fn: () => true, info: 'Every customer in your scope, assigned or in the Open Pool' },
    { id: 'transacting', l: 'Transacting Mechanics', fn: (f) => f.tx, prev: (f) => f.txPrev, info: 'At least one order in the period (rule is a setting)' },
    { id: 'inactive', l: 'Inactive Mechanics', fn: (f) => f.inactive, info: 'Ordered before, but not within the inactivity window (setting)' },
    { id: 'never', l: 'Never Ordered', fn: (f) => f.never, info: 'No order ever placed' },
    { id: 'new', l: 'New Mechanics', fn: (f) => f.isNew, prev: (f) => f.newPrev, info: 'Registered during the period' },
    { id: 'reactivated', l: 'Reactivated Mechanics', fn: (f) => f.isReact, prev: (f) => f.reactPrev, info: 'Resumed ordering after inactivity, within the period' },
    { id: 'first', l: 'New Customers (first order)', fn: (f) => f.isFirst, prev: (f) => f.firstPrev, info: 'Placed their first order during the period' },
  ];
  const KPI_BY = Object.fromEntries(KPI.map((k) => [k.id, k]));
  const OPP = [
    { id: 'reorder', l: 'Reorder Due', fn: (f) => f.reorder, def: () => `Gap since last order is over ${P.cfg('reorder_factor')}× their usual cycle (needs ${P.cfg('reorder_min_orders')}+ orders in 90 days)`, cfg: 'reorder_factor' },
    { id: 'firstorder', l: 'First Order Follow-up', fn: (f) => f.firstFU, def: () => 'Never ordered; KYC verified or registered', cfg: null },
    { id: 'declining', l: 'Declining Purchases', fn: (f) => f.decline, def: () => `Gap over ${P.cfg('decline_factor')}× their usual cycle, not yet inactive`, cfg: 'decline_factor' },
    { id: 'notcovered', l: 'Not Covered', fn: (f) => f.notCovered, def: () => `Priority customer not visited in ${P.cfg('coverage_cycle_days')}+ days and nothing planned`, cfg: 'coverage_cycle_days' },
    { id: 'partnr', l: 'Partnr Opportunity', fn: (f) => f.partnr, def: () => 'Buys another oil brand (Partnr share under 15%) or misses a category the store sells', cfg: null },
    { id: 'pending', l: 'Pending Follow-up', fn: (f) => f.pendingFU, def: () => 'Open task or scheduled follow-up', cfg: null },
  ];
  const OPP_BY = Object.fromEntries(OPP.map((o) => [o.id, o]));
  // legacy links from other modules (old Opportunities / Directory / Reassignment tabs)
  const OPP_ALIAS = { partnr_switch: 'partnr', add_line: 'partnr', first_order: 'firstorder', repeat: 'reorder', retention: 'declining', acquisition: 'firstorder', service_recovery: 'pending' };
  const LIFE_ALIAS = { active: 'transacting', new: 'new', reactivated: 'reactivated', inactive: 'inactive', neverordered: 'never', firstpending: 'never' };

  /* ================= Geography aggregation ================= */
  const LEVELS = [['cluster', 'Cluster'], ['city', 'City'], ['store', 'Dark store']]; // dark store → city → cluster (no area level)
  const gKey = (m, lvl) => (lvl === 'cluster' ? m.cluster : lvl === 'city' ? m.city : lvl === 'store' ? m.store : akey(m));
  const gName = (lvl, k) => (lvl === 'cluster' ? ((D.clusterById[k] || {}).full || k) : lvl === 'city' ? ((D.cityById[k] || {}).name || k) : lvl === 'store' ? P.storeName(k) : aLabel(k));
  const gParent = (lvl, k) => { if (lvl === 'cluster') return 'Your territory'; if (lvl === 'city') return (D.cityById[k] || {}).cluster || ''; if (lvl === 'store') { const s = D.storeById[k]; return s ? D.cityById[s.city].name + ' · ' + s.cluster : ''; } const c = String(k).split('|')[0]; return (D.cityById[c] || {}).name + ' · ' + ((D.cityById[c] || {}).cluster || ''); };
  const gHref = (lvl, k, extra) => {
    const q = Object.assign({ tab: 'all' }, extra || {});
    if (lvl === 'cluster') q.cluster = k;
    if (lvl === 'city') { q.cluster = (D.cityById[k] || {}).cluster; q.city = k; }
    if (lvl === 'store') { const s = D.storeById[k]; if (s) { q.cluster = s.cluster; q.city = s.city; } q.store = k; }
    return '#/mechanics' + P.qs(q);
  };
  function geoRows(lvl, ms) {
    const fx = facts(); const w = win(); const g = {};
    (ms || scopeMechs()).forEach((m) => {
      const k = gKey(m, lvl); const f = fx.get(m.id);
      const r = g[k] = g[k] || { id: k, lvl, name: gName(lvl, k), ms: [], total: 0, tx: 0, txPrev: 0, inactive: 0, never: 0, newc: 0, react: 0, ses: new Set(), pool: 0, px: 0, py: 0 };
      r.ms.push(m); r.total++; if (f.tx) r.tx++; if (f.txPrev) r.txPrev++; if (f.inactive) r.inactive++; if (f.never) r.never++; if (f.isNew) r.newc++; if (f.isReact) r.react++;
      if (m.se) r.ses.add(m.se); else r.pool++; r.px += m.pos.x; r.py += m.pos.y;
    });
    return Object.values(g).map((r) => {
      r.spocs = r.ses.size; r.pen = r.total ? r.tx / r.total : 0; r.penPrev = r.total ? r.txPrev / r.total : 0;
      r.chg = w.hasPrev && r.txPrev ? (r.tx - r.txPrev) / r.txPrev : null; r.chgN = w.hasPrev ? r.tx - r.txPrev : null;
      const pos = lvl === 'city' ? D.cityById[r.id] : lvl === 'store' ? D.storeById[r.id] : null;
      if (lvl === 'cluster') { const cs = D.cities.filter((c) => c.cluster === r.id); r.x = cs.length ? P.sum(cs, 'x') / cs.length : r.px / r.total; r.y = cs.length ? P.sum(cs, 'y') / cs.length : r.py / r.total; }
      else if (pos) { r.x = pos.x; r.y = pos.y; } else { r.x = r.px / r.total; r.y = r.py / r.total; }
      r.top = topCats(r.ms)[0] || null;
      return r;
    });
  }
  function topCats(ms) {
    const w = win(); const ids = new Set(ms.map((m) => m.id)); const by = {};
    D.orders.forEach((o) => { if (!ids.has(o.mech) || !liveO(o) || o.daysAgo < w.a || o.daysAgo > w.b) return; o.lines.forEach((l) => { const s = D.skuById[l.sku]; if (!s) return; const c = (D.categories.find((x) => x.id === s.cat) || {}).name || s.cat; by[c] = (by[c] || 0) + l.qty * l.price; }); });
    return Object.entries(by).sort((a, b) => b[1] - a[1]).map(([l, v]) => ({ l, v }));
  }

  /* ================= Needs Attention cases (A–G) ================= */
  const SEV_R = { critical: 0, warning: 1, info: 2 };
  const HANDLED = ['In progress', 'Follow-up assigned', 'Verification requested', 'Escalated', 'Awaiting approval', 'Correction requested'];
  const CLOSED_ST = ['Resolved', 'Dismissed', 'Confirmed', 'Rejected', 'Approved'];
  const caseSt = (c) => (S.cases[c.id] || {}).status || c.status || 'Open';
  const TYPE_L = { A: 'Reassignment', B: 'Closed shop report', C: 'New customer review', D: 'Unassigned too long', E: 'Repeated no-order', F: 'Customer issue', G: 'Coverage gap' };
  function cases(list) {
    const fx = facts(); const ms = list || scopeMechs(); const sk = list ? 'one' : scopeKey(); const out = [];
    const ids = new Set(ms.map((m) => m.id)); const sla = +P.cfg('unassigned_sla_days');
    // A1 · SE reassignment requests needing the CM's decision
    D.transfers.filter((t) => t.status === 'Pending' && t.decision === 'Manager' && t.mechs.some((id) => ids.has(id))).forEach((t) => {
      const fr = D.seById[Object.values(t.from)[0]]; const to = D.seById[t.to];
      const txn = t.mechs.filter((id) => fx.get(id).tx || (D.mechById[id].lastOrderDays != null && D.mechById[id].lastOrderDays <= 30)).length;
      out.push({ id: 'A-' + t.id, type: 'A', sev: 'warning', w: 60, title: `Reassignment request: ${t.mechs.length} customers · ${fr.name} → ${to.name}`, sub: `${t.reason} · ${P.storeName(to.store)} · ${txn} of ${t.mechs.length} ordered in the last 30 days`, mechs: t.mechs, ses: [fr.id, to.id], age: t.at, cta: 'Review Reassignments', open: { drawer: 'cxCase' }, tr: t.id });
    });
    // A2 · owned customers missing from the dark-store mapping (invalid ownership mapping)
    const unm = ms.filter((m) => m.se && m.unmapped);
    if (unm.length) out.push({ id: 'A-UNM-' + sk, type: 'A', sev: 'info', w: 20, title: `${unm.length} customers are missing from the dark-store mapping`, sub: `Owned by ${P.uniq(unm.map((m) => m.se)).length} SEs · ${unm.filter((m) => fx.get(m.id).tx).length} ordered this period · confirm store and owner`, mechs: unm.map((m) => m.id), ses: P.uniq(unm.map((m) => m.se)), age: 'Mapping sync', cta: 'Review Reassignments', href: '#/mechanics?tab=all&case=A-UNM-' + encodeURIComponent(sk) });
    // A3 · recently orphaned by SE departure (still inside the ownership SLA)
    const dep = ms.filter((m) => !m.se && m.poolReason === 'SE departure' && m.unassignedDays <= sla);
    if (dep.length) out.push({ id: 'A-DEP-' + sk, type: 'A', sev: 'warning', w: 50, title: `${dep.length} customers lost their SE (departure)`, sub: `Previously with ${P.uniq(dep.map((m) => m.prevOwner)).slice(0, 3).join(', ')} · ${dep.filter((m) => m.lastOrderDays != null && m.lastOrderDays <= 30).length} were transacting recently`, mechs: dep.map((m) => m.id), ses: [], age: 'Within ' + sla + ' d', cta: 'Review Reassignments', href: '#/mechanics?tab=reassign&case=A-DEP-' + encodeURIComponent(sk) });
    // B · shops found closed on repeated visits (SE-reported evidence)
    const nClosed = +P.cfg('closed_reports_min');
    ms.forEach((m) => {
      if (m.shopStatus) return;
      const its = IDX.int[m.id] || []; const cl = its.filter((i) => i.outcome === 'Shop closed');
      if (cl.length < nClosed) return;
      const other = its.filter((i) => i.outcome !== 'Shop closed' && i.outcome !== 'No answer');
      const rep = D.seById[cl[0].se];
      out.push({ id: 'B-' + m.id, type: 'B', sev: other.length ? 'warning' : 'warning', w: 40 + Math.min(30, m.gmvLife / 5000), title: other.length ? `${m.name}: conflicting shop status reports` : `${m.name} found closed on ${cl.length} visits`, sub: `Reported by ${rep.name} · ${cl[0].day === 0 ? 'today' : cl[0].day === 1 ? 'yesterday' : cl[0].day + ' d ago'} · ${other.length ? other.length + ' other contact(s) show the shop open' : 'Verification pending'}`, mechs: [m.id], ses: [rep.id], age: cl[0].day ? cl[0].day + ' d' : 'Today', cta: 'Review Report', open: { drawer: 'cxCase' }, evid: cl.map((i) => i.id) });
    });
    // C · new customers that genuinely need review (duplicates · KYC stuck)
    const nr = +P.cfg('new_review_days');
    const dups = ms.filter((m) => m.regDaysAgo <= nr && IDX.dup[m.name + '|' + m.city + '|' + m.area] > 1);
    if (dups.length) out.push({ id: 'C-DUP-' + sk, type: 'C', sev: 'info', w: 15, title: `${dups.length} new customers may duplicate existing records`, sub: `Same shop name at the same locality · added in the last ${nr} days · resolve before first order`, mechs: dups.map((m) => m.id), ses: P.uniq(dups.map((m) => m.se).filter(Boolean)), age: 'Last ' + nr + ' d', cta: 'Review Mechanic', open: { drawer: 'cxCase' } });
    (D.kycPipe || []).filter((k) => ids.has(k.mech) && k.kind === 'New shop' && (k.stage === 'Needs info' || k.stage === 'Under review')).forEach((k) => {
      const m = D.mechById[k.mech];
      out.push({ id: 'C-' + k.id, type: 'C', sev: 'info', w: 12, title: `${m.name}: KYC ${k.stage.toLowerCase()}`, sub: `Submitted by ${(D.seById[k.se] || {}).name} · ${k.note} · ${m.kyc}`, mechs: [m.id], ses: [k.se], age: P.age(k.ageMin), cta: 'Review Mechanic', open: { drawer: 'cxCase' }, kyc: k.id });
    });
    // D · unassigned beyond the ownership SLA
    const old = ms.filter((m) => !m.se && m.unassignedDays > sla);
    if (old.length) out.push({ id: 'D-' + sk, type: 'D', sev: old.some((m) => m.potential === 'High' || (m.lastOrderDays != null && m.lastOrderDays <= 30)) ? 'warning' : 'info', w: 45, title: `${old.length} customers unassigned for over ${sla} days`, sub: `${old.filter((m) => m.poolOrigin === 'prev').length} previously assigned · ${old.filter((m) => m.poolOrigin !== 'prev').length} never assigned · ${old.filter((m) => m.lastOrderDays != null && m.lastOrderDays <= 30).length} recently transacting · longest ${Math.max(...old.map((m) => m.unassignedDays))} d`, mechs: old.map((m) => m.id), ses: [], age: 'Over ' + sla + ' d', cta: 'Review customers', href: '#/mechanics?tab=pool&age=sla' });
    // E · repeated calls/visits without an order (value-weighted; not a blanket flag)
    const nA = +P.cfg('noorder_attempts'), minV = +P.cfg('noorder_min_value');
    const eList = ms.filter((m) => { if (!m.se || fx.get(m.id).closed) return false; const its = (IDX.int[m.id] || []).filter((i) => i.outcome !== 'Order placed' && i.outcome !== 'In progress'); return its.length >= nA && (m.lastOrderDays == null || m.lastOrderDays > 2) && (m.gmvLife >= minV || m.potential === 'High'); }).sort((a, b) => b.gmvLife - a.gmvLife);
    eList.slice(0, 3).forEach((m) => {
      const its = (IDX.int[m.id] || []).filter((i) => i.outcome !== 'Order placed'); const obj = objections(m);
      out.push({ id: 'E-' + m.id, type: 'E', sev: 'warning', w: 35 + Math.min(25, m.gmvLife / 8000), title: `${m.name}: ${its.length} calls/visits, no order`, sub: `${seOf(m).name} · last order ${P.daysAgo(m.lastOrderDays).toLowerCase()} · ${obj.length ? obj[0] : 'no objection recorded'} · lifetime ${P.inr(m.gmvLife)}`, mechs: [m.id], ses: [m.se], age: '3 d', cta: 'Investigate', open: { drawer: 'cxCase' } });
    });
    if (eList.length > 3) out.push({ id: 'E-GRP-' + sk, type: 'E', sev: 'info', w: 18, title: `${eList.length - 3} more customers with ${nA}+ attempts and no order`, sub: `Across ${P.uniq(eList.slice(3).map((m) => m.se)).length} SEs · check pricing, stock or delivery before blaming the visit`, mechs: eList.slice(3).map((m) => m.id), ses: P.uniq(eList.slice(3).map((m) => m.se)), age: '3 d', cta: 'Investigate', href: '#/mechanics?tab=all&case=E-GRP-' + encodeURIComponent(sk) });
    // F · serious relationship / service issues
    const nC = +P.cfg('complaint_repeat');
    ms.forEach((m) => {
      const cm = IDX.cmp[m.id] || [];
      const serious = cm.length >= nC || cm.some((c) => c.sev === 'High' && c.ageH > 72);
      if (serious) out.push({ id: 'F-C-' + m.id, type: 'F', sev: 'critical', w: 70, title: cm.length >= nC ? `${m.name}: ${cm.length} open complaints` : `${m.name}: serious complaint open ${Math.max(...cm.map((c) => c.ageH))} h`, sub: `${cm.map((c) => c.type).slice(0, 2).join(', ')} · source: customer via Partnr app · owner ${cm[0].owner}`, mechs: [m.id], ses: m.se ? [m.se] : [], age: Math.max(...cm.map((c) => c.ageH)) + ' h', cta: 'Review Issue', open: { drawer: 'cxCase' }, cmp: cm.map((c) => c.id) });
    });
    // Field-safety and suspicious-activity reports are SE field issues (Needs attention › SEs & Team), not customer issues — never listed here
    (D.fieldIssues || []).filter((x) => false && x.mech && ids.has(x.mech)).forEach((x) => {
      const m = D.mechById[x.mech];
      out.push({ id: 'F-I-' + x.id, type: 'F', sev: x.type === 'Safety' ? 'critical' : 'warning', w: x.type === 'Safety' ? 80 : 30, title: x.type === 'Safety' ? `${m.name}: incident reported by SE` : `${m.name}: potential suspicious activity (unverified)`, sub: `${x.note} · reported by ${(D.seById[x.se] || {}).name} · ${x.type === 'Safety' ? 'SE report — not yet verified' : 'Signal only — do not act on the customer until verified'}`, mechs: [m.id], ses: [x.se], age: P.age(x.ageMin), cta: 'Review Issue', open: { drawer: 'cxCase' }, fi: x.id });
    });
    // G · priority customers outside the coverage cycle with nothing planned (grouped)
    const g = ms.filter((m) => fx.get(m.id).notCovered);
    if (g.length) {
      const miss = g.filter((m) => fx.get(m.id).cov.k === 'overdue').length; const ses = P.uniq(g.map((m) => m.se));
      out.push({ id: 'G-' + sk, type: 'G', sev: g.length > 20 ? 'warning' : 'info', w: 30, title: `${g.length} priority customers outside planned coverage across ${ses.length} SEs`, sub: `Not visited in ${P.cfg('coverage_cycle_days')}+ days and nothing planned · ${miss} with a missed or overdue action`, mechs: g.map((m) => m.id), ses, age: 'Cycle ' + P.cfg('coverage_cycle_days') + ' d', cta: 'Review Coverage', href: '#/mechanics?tab=all&opp=notcovered' });
    }
    out.forEach((c) => { c.st = caseSt(c); c.isOpen = !HANDLED.includes(c.st) && !CLOSED_ST.includes(c.st); c.handled = HANDLED.includes(c.st); });
    return out.sort((a, b) => SEV_R[a.sev] - SEV_R[b.sev] || b.w - a.w);
  }
  const caseById = (id) => caseFind(id);
  function objections(m) {
    const its = IDX.int[m.id] || []; const out = [];
    const pr = its.filter((i) => i.flags.includes('Price objection unhandled')).length; if (pr) out.push(`Price objection on ${pr} contact${pr > 1 ? 's' : ''}`);
    const ni = its.filter((i) => i.outcome === 'Not interested').length; if (ni) out.push(`“Not interested” logged ${ni}×`);
    if (m.followUp) out.push('Follow-up note: ' + m.followUp.note);
    const cm = IDX.cmp[m.id] || []; if (cm.length) out.push('Open complaint: ' + cm[0].type);
    return out;
  }

  /* ================= Routes ================= */
  P.route('mechanics', { title: 'Customers & Opportunities', hdr2: true, periodSeg: true, filters: ['cluster', 'city', 'store'], actions: pageActions, render: main });
  P.route('mechanic', { noFilters: true, noPeriod: true, title: (R) => esc((D.mechById[R.arg] || {}).name || 'Customer'), back: () => S.lastList || '#/mechanics', crumbs: (R) => [['Customers & Opportunities', '#/mechanics'], [(D.mechById[R.arg] || {}).name || R.arg]], render: detail });

  function normQ(R) {
    let tab = R.q.tab || 'all';
    const q = Object.assign({}, R.q);
    if (tab === 'directory' || tab === 'opportunities') tab = 'all';
    if (tab === 'reassign') { tab = q.se || q.mech ? 'all' : 'pool'; if (tab === 'pool' && !q.origin) q.origin = 'prev'; }
    if (q.pool) tab = 'pool';
    if (q.opp && OPP_ALIAS[q.opp]) q.opp = OPP_ALIAS[q.opp];
    if (q.opp === 'reactivation') { delete q.opp; q.kpi = 'inactive'; }
    if (q.opp && !OPP_BY[q.opp]) delete q.opp;
    if (!q.kpi && q.life) { const l = P.list(q.life)[0]; if (LIFE_ALIAS[l]) q.kpi = LIFE_ALIAS[l]; else q.st = l; }
    if (q.kpi && !KPI_BY[q.kpi]) delete q.kpi;
    if (q.se && !q.spoc) q.spoc = q.se;
    if (!['all', 'pool'].includes(tab)) tab = 'all';
    return { tab, q };
  }
  function applyQ(R, q) {
    if (S.qHash === R.hash) return;
    S.qHash = R.hash;
    if (q.spoc != null) S.spoc = P.list(q.spoc);
    if (q.reset === '1' && S.lastReset !== R.hash) { S.lastReset = R.hash; S.adv = {}; ['cx-all', 'cx-pool'].forEach((t) => { if (P.S.t[t]) { P.S.t[t].q = ''; P.S.t[t].p = 0; P.S.t[t].sel = []; } }); }
  }
  function main(R) {
    const { tab, q } = normQ(R);
    applyQ(R, q);
    const ms = scopeMechs(); const poolN = ms.filter((m) => !m.se).length;
    const clean = R.hash.replace(/([?&])reset=1(&|$)/, (x, a, b) => (b ? a : '')).replace(/[?&]$/, '');
    if (tab === 'all') S.lastAll = clean; if (tab === 'pool') S.lastPool = clean;
    S.lastList = clean;
    const tabs = P.tabs([{ id: 'overview', l: 'All customers' }, { id: 'pool', l: 'Open pool' }], tab === 'all' ? 'overview' : tab, (id) => (id === 'pool' ? (S.lastPool && tab !== 'pool' ? S.lastPool : '#/mechanics?tab=pool') : (S.lastAll || '#/mechanics')));
    return `${scopeChips()}${tabs}` +
      (tab === 'pool' ? poolTab(R, q) : overview(R, q));
  }

  /* ---------- SE selector (page filter row; cluster, city and dark store come from the global filter) ---------- */
  function spocOpts() { return [['NONE', 'Unassigned (Open Pool)', '']].concat(D.ses.filter((s) => P.geoOK(s)).sort(P.by('name')).map((s) => [s.id, s.name, P.storeName(s.store)])); }
  function xBtn(k, label, opts) {
    const sel = S[k]; const id = 'cx-' + k; const q = (P.S.popq || '').toLowerCase();
    const v = sel.length === 0 ? 'All' : sel.length === 1 ? ((opts.find((o) => o[0] === sel[0]) || [0, sel[0]])[1]) : `<span class="n">${sel.length}</span>`;
    const list = opts.filter((o) => !q || (o[1] + ' ' + (o[2] || '')).toLowerCase().includes(q)).slice(0, 120);
    const pop = P.S.pop === id ? `<div class="pop" data-stop="1"><input class="ps" id="popq" data-in="popq" placeholder="Search ${esc(label.toLowerCase())}" value="${esc(P.S.popq || '')}"><div class="opts">${list.length ? list.map(([val, l, c]) => `<label class="opt ${sel.includes(val) ? 'sel' : ''}"><input type="checkbox" data-act="cxFT" data-k="${k}" data-v="${esc(val)}" ${sel.includes(val) ? 'checked' : ''}> ${esc(l)}${c ? `<span class="c">${esc(c)}</span>` : ''}</label>`).join('') : '<div class="muted small" style="padding:8px">No matches</div>'}</div><div class="pf"><span class="muted small">${sel.length} selected</span><span><button class="linkbtn" data-act="cxFClr" data-k="${k}">Clear</button><button class="linkbtn" data-act="pop" data-id="">Done</button></span></div></div>` : '';
    return `<span style="position:relative"><button class="fbtn ${sel.length ? 'on' : ''}" data-act="pop" data-id="${id}" aria-haspopup="true"><span class="k">${esc(label)}</span><span class="v">${String(v).startsWith('<') ? v : esc(v)}</span>${P.ic('down')}</button>${pop}</span>`;
  }
  function pageActions(R) {
    if (R.name !== 'mechanics') return '';
    const any = S.spoc.length || P.S.f.cluster.length || P.S.f.city.length || P.S.f.store.length || Object.keys(S.adv).length;
    return any ? `<button class="linkbtn" data-act="cxResetAll">Reset filters</button>` : ''; // filter row is identical to Command Centre (no extra SE filter); SE-scoped links still work through the chip below the tabs
  }
  function scopeChips() {
    const ch = (S.spoc.map((k) => ['spoc', k, 'SE: ' + (k === 'NONE' ? 'Unassigned' : (D.seById[k] || {}).name)]));
    return ch.length ? `<div class="fbar cx-chips">${ch.map(([k, v, l]) => `<span class="chip">${esc(l)}<button data-act="cxFT" data-k="${k}" data-v="${esc(v)}" aria-label="Remove filter">${sm('x', 12)}</button></span>`).join('')}<button class="linkbtn" data-act="cxFClr" data-k="both">Clear SE</button></div>` : '';
  }
  P.A.cxFT = (d) => { const a = S[d.k]; if (!a) return; const i = a.indexOf(d.v); if (i >= 0) a.splice(i, 1); else a.push(d.v); P.resetPages(); P.keepPop = true; S.map.sel = null; };
  P.A.cxFClr = (d) => { if (d.k === 'both') { S.area = []; S.spoc = []; } else if (S[d.k]) S[d.k] = []; P.resetPages(); P.keepPop = true; };
  P.A.cxPoolFT = () => { S.poolFOpen = !S.poolFOpen; };
  P.A.cxResetAll = () => { P.A.pclear(); S.area = []; S.spoc = []; S.adv = {}; S.map.sel = null; P.resetPages(); };

  /* ================= TAB 1 · OVERVIEW ================= */
  /* 21 Dec user: no Map view; the customer list is a table only */
  function overview(R, q) {
    if (q.reset !== '1') S.lastReset = null;
    const ms = scopeMechs();
    return kpiRow(ms) + oppIntel(ms) + `<section class="card cx-geo cx-geo-full cx-geo-tbl">${allTab(R, q)}</section>`;
  }
  P.A.cxAiT = () => { S.aiOpen = S.aiOpen === false; };
  /* AI insights + Needs your decision in one expandable strip (client, 16 Nov): the one-line finding, then one card per decision with its own action */
  /* ---------- Customer Portfolio Distribution (16 Nov): one snapshot, four mutually exclusive statuses that add up to Total ----------
     Same classification as the coverage map panel, applied in this order so every customer lands in exactly one bucket:
     1 Transacting = an order in the selected period · 2 Never ordered = no order ever · 3 Inactive = last order 60+ days ago · 4 At risk = everyone else (ordered before, not in this period, under 60 days). */
  function portfolioDist(ms) {
    const fx = facts(); const w = win(); const ia = +P.cfg('inactive_days'); const per = P.per();
    const stOf = (f) => (f.tx ? 'tx' : f.never ? 'never' : f.inactive ? 'inactive' : 'atrisk');
    const n = ms.length; const cnt = { tx: 0, atrisk: 0, inactive: 0, never: 0 }; ms.forEach((m) => { cnt[stOf(fx.get(m.id))]++; });
    // records whose profile status disagrees with their order history (profile says never/inactive, but they ordered in the period)
    const fixN = ms.filter((m) => { const f = fx.get(m.id); return f.tx && (f.never || f.inactive); }).length;
    const ST = [['tx', 'Transacting', '#4fae84', `Ordered ${({ today: 'today', yday: 'yesterday', week: 'this week', mtd: 'this month', lm: 'in October' })[P.S.f.period] || 'in ' + per.label.toLowerCase()}`], ['atrisk', 'Not ordered ' + ({ today: 'today', yday: 'yesterday', l7: 'in 7 days', week: 'this week', mtd: 'this month', lm: 'last month' }[P.S.f.period] || 'this period'), '#e3b24a', `Ordered in the last ${ia} days, not in this period`], ['inactive', 'Inactive', '#d9776f', `No order for ${ia}+ days`], ['never', 'Never ordered', '#8796b0', 'Mapped, but has never placed an order']];
    // shares to one decimal, largest-remainder rounded so the four always add up to exactly 100%
    const shr = (() => { const keys = Object.keys(cnt); if (!n) return {}; const raw = keys.map((k) => cnt[k] / n * 1000); const fl = raw.map(Math.floor); let left = 1000 - fl.reduce((a, b) => a + b, 0); raw.map((v, i) => [v - fl[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { fl[i]++; left--; } }); const o = {}; keys.forEach((k, i) => { o[k] = fl[i] / 10; }); return o; })();
    const pct = (v) => { if (!n) return '—'; const k = Object.keys(cnt).find((x) => cnt[x] === v); const p = k != null ? shr[k] : v / n * 100; return p.toFixed(1).replace(/\.0$/, '') + '%'; };
    // total vs the start of the selected period; movement vs the previous comparable period (same windows as the KPI cards)
    const pa = w.b + 1; const prevTot = ms.filter((m) => m.regDaysAgo >= pa).length; const added = ms.filter((m) => fx.get(m.id).isNew).length;
    const nw = added, nwP = w.hasPrev ? ms.filter((m) => fx.get(m.id).newPrev).length : null;
    const rc = ms.filter((m) => fx.get(m.id).isReact).length, rcP = w.hasPrev ? ms.filter((m) => fx.get(m.id).reactPrev).length : null;
    const chip = (c, p) => { if (p == null) return '<span class="c5-chip">No comparison</span>'; if (!p) return `<span class="c5-chip ${c ? 'up' : ''}">${c ? '▲ up from 0' : 'No change'}</span>`; const ch = (c - p) / p; const flat = Math.abs(ch) < 0.005; return `<span class="c5-chip ${flat ? '' : ch > 0 ? 'up' : 'dn'}" title="${P.num(p)} in the previous comparable period">${flat ? '' : ch > 0 ? '▲ ' : '▼ '}${(Math.abs(ch) * 100).toFixed(1)}%</span>`; };
    const cmp = { today: 'vs same day last week', yday: 'vs same day last week', week: 'vs last week', mtd: 'vs Oct, same days' }[P.S.f.period] || 'vs previous period';
    const when = { today: 'today', yday: 'yesterday', week: 'this week', mtd: 'this month', lm: 'in October' }[P.S.f.period] || 'in the period';
    const pk = (k) => { const p = shr[k]; return p == null ? '—' : p.toFixed(1).replace(/\.0$/, '') + '%'; };
    const kpi = (ic, l, v, c, p, tip) => `<div class="cc5 c5-kpi cx-k6 cx-kstatic cx-pd-k" title="${esc(tip)}"><div class="c5-kh"><span>${l}</span><span class="c5-ic">${P.ic(ic)}</span></div><div class="c5-hero"><b class="num">${P.num(v)}</b></div><div class="cx-k6-f"><span class="cx-k6-pc">${chip(c, p)}${p == null ? '' : ` <span class="cx-pd-cmp">${esc(cmp)}</span>`}</span></div></div>`;
    // Total → distribution bar → four status summaries → growth & recovery
    return `<section class="card cx-pd">
      <div class="cx-pd-tot"><span class="l">Total customers</span><div class="v"><b class="num">${P.num(n)}</b>${chip(n, prevTot)}<span class="a">${P.num(added)} added ${when}</span></div></div>
      <div class="cx-pd-stack" role="img" aria-label="${esc(ST.map(([k, l]) => `${l} ${pk(k)}`).join(', '))}">${ST.map(([k, l, c, d]) => (cnt[k] ? `<span class="pd-${k}" style="flex:${cnt[k]} 1 0;background:${c}" title="${esc(`${l}: ${P.num(cnt[k])} customers (${pk(k)}) · ${d}`)}">${shr[k] >= 5 ? pk(k) : ''}</span>` : '')).join('')}</div>
      <div class="cx-pd-g">${ST.map(([k, l, c, d]) => `<div class="cx-pd-s" title="${esc(d)}"><span class="h"><i style="background:${c}"></i>${l}</span><span class="v"><b class="num">${P.num(cnt[k])}</b><em>${pk(k)}</em></span></div>`).join('')}</div>
      <div class="cx-pd-gr"><div class="cx-pd-grh">Growth &amp; recovery</div><div class="cx-pd-gk">
        ${kpi('plus', 'New customers', nw, nw, nwP, 'Customers registered in the selected period')}
        ${kpi('swap', 'Reactivated', rc, rc, rcP, 'Customers who ordered again in the selected period after 60+ days without an order')}
      </div></div>
    </section>`;
  }
  function aiDecisions(ms) {
    const ins = portfolioInsight(ms, true); const d = needsAttention(true); const open = S.aiOpen !== false; const n = d.rows.length;
    const crit = d.rows.filter((r) => r.sev === 'critical').length;
    const card = (r) => `<div class="cx-aic" title="${esc(String(r.t + ' · ' + r.s).replace(/<[^>]+>/g, ''))}"><div class="h"><b>${r.h || r.t}</b></div><p>${r.b || r.s}</p><div class="f">${r.href ? `<a class="btn xs" href="${r.href}">${esc(r.a)}${sm('right', 12)}</a>` : `<button type="button" class="btn xs" ${r.attrs}>${esc(r.a)}${sm('right', 12)}</button>`}</div></div>`;
    const foot = [d.routine > 0 ? `${P.num(d.routine)} routine items are with Sales ops and the AI beat plans` : '', d.handled ? `${P.num(d.handled)} being handled` : ''].filter(Boolean).join(' · ');
    // one strip: the headline only (client, 16 Nov); every number in it is set in semibold
    const hl = (t) => String(t).replace(/<\/?b>/g, '').replace(/(₹\s?[\d][\d,.]*\s?(?:L|Cr|k)?|[\d][\d,.]*%?)/g, '<b>$1</b>');
    return `<section class="cx-aid cx-aid-strip"><div class="cx-aid-h">${sm('sparkle', 16)}<div class="t">${hl(ins ? ins.t : n ? `${P.num(n)} customer decision${n === 1 ? '' : 's'} need you today.` : 'Nothing in your customer portfolio needs your decision right now.')}</div>${n ? `<a class="linkbtn cx-aid-va" href="#/actions?c=cust">View all ${sm('right', 12)}</a>` : ''}</div></section>`;
  }

  /* ---------- Section 1 · Needs Attention ---------- */
  function caseRow(c, compact) {
    const m0 = c.mechs.length === 1 ? D.mechById[c.mechs[0]] : null;
    const who = [m0 ? `<a href="${P.L.mech(m0.id)}">${esc(m0.name)}</a>` : c.mechs.length ? `<span>${P.num(c.mechs.length)} customers</span>` : '', c.ses.slice(0, 2).map((id) => `<a href="${P.L.se(id, 'mechanics')}">${esc((D.seById[id] || {}).name || id)}</a>`).join(', ') + (c.ses.length > 2 ? ` +${c.ses.length - 2}` : ''), esc(c.age)].filter(Boolean).join('<span class="sep">·</span>');
    const cta = c.href ? `<a class="btn sm" href="${c.href}" title="${esc(c.cta)}">Review</a>` : `<button class="btn sm" data-act="drawer" data-n="cxCase" data-id="${esc(c.id)}" title="${esc(c.cta)}">Review</button>`;
    return `<div class="li cx-case">${P.sevDot(c.sev)}<div class="lm"><div class="lt"><button class="linkbtn cx-ct" data-act="drawer" data-n="cxCase" data-id="${esc(c.id)}" title="Open case details">${esc(c.title)}</button>${P.badge(TYPE_L[c.type], 'out')}${c.st !== 'Open' ? P.badge(c.st, c.handled ? 'info' : 'pos') : ''}</div><div class="ls cx-wrap">${esc(c.sub)}</div><div class="cx-who">${who}</div></div><div class="cx-cta">${cta}</div></div>`;
  }
  // Outcome of the latest SE call/visit: closes the loop between an intervention and an order
  function resultOf(m) {
    const its = (IDX.int[m.id] || []).slice().sort((x, y) => x.day - y.day); const i = its[0];
    if (!i) return { rank: 0, t: '', tone: '', s: '', tip: '' };
    const when = i.day === 0 ? 'today' : i.day + ' d ago'; const kind = i.type === 'visit' ? 'visit' : 'call';
    if (i.outcome === 'Order placed' || (m.lastOrderDays != null && m.lastOrderDays <= i.day)) return { rank: 3, t: 'Ordered', tone: 'pos', s: `after ${kind} ${when}`, tip: `An order followed the last ${kind} (${when})` };
    if (['Interested', 'Follow-up', 'In progress'].includes(i.outcome)) return { rank: 2, t: 'No order yet', tone: 'warn', s: `${i.outcome.toLowerCase()} · ${kind} ${when}`, tip: `Last ${kind} ${when}: ${i.outcome}; no order since` };
    return { rank: 1, t: i.outcome, tone: 'neg', s: `${kind} ${when}`, tip: `Last ${kind} ${when}: ${i.outcome}` };
  }
  function needsAttention(raw) {
    // Needs your decision: only what a CM must decide. Cases are grouped into decisions (not listed one by one), ranked by severity, each with its impact and one action.
    // Routine items (KYC/duplicate review, store mapping, coverage gaps) stay with Sales ops and the AI beat plan; they are counted, not shown.
    const cs = casesC(); const open = cs.filter((c) => c.isOpen); const handled = cs.filter((c) => c.handled).length;
    const of = (f) => open.filter(f); const mIds = (xs) => P.uniq(xs.flatMap((c) => c.mechs)); const ms = (xs) => mIds(xs).map((id) => D.mechById[id]).filter(Boolean);
    const val = (xs) => P.sum(ms(xs), (m) => m.gmvLife || 0); const pl = (n, w) => `${P.num(n)} ${w}${n === 1 ? '' : 's'}`;
    const cmp = of((c) => c.type === 'F'), req = of((c) => c.type === 'A' && !/^A-(UNM|DEP)-/.test(c.id)), lost = scopeMechs().filter(needsRe),
      shut = of((c) => c.type === 'B'), stuck = of((c) => c.type === 'E'), ver = of((c) => c.type === 'C');
    const dupN = P.uniq(ver.filter((c) => /^C-DUP-/.test(c.id)).flatMap((c) => c.mechs)).length; const kycN = P.uniq(ver.filter((c) => !/^C-DUP-/.test(c.id)).flatMap((c) => c.mechs)).length;
    const oldH = Math.max(0, ...ms(cmp).flatMap((m) => (IDX.cmp[m.id] || []).map((x) => x.ageH || 0)));
    const lostTx = lost.filter((m) => m.lastOrderDays != null && m.lastOrderDays <= 30).length;
    const rows = [
      cmp.length && { h: `${pl(mIds(cmp).length, 'serious complaint')} open`, b: `Oldest open ${oldH} h · ${P.inr(val(cmp))} lifetime value at risk`, sev: 'critical', t: `${pl(mIds(cmp).length, 'customer')} with a serious complaint unresolved`, s: `Oldest open ${oldH} h · ${P.inr(val(cmp))} lifetime value at risk`, a: 'Review', attrs: 'data-act="drawer" data-n="cxCases" data-t="F"' },
      stuck.length && { h: `${pl(mIds(stuck).length, 'customer')} not ordering`, b: `${P.inr(val(stuck))} lifetime value · repeated visits aren’t working`, sev: 'warning', t: `${pl(mIds(stuck).length, 'high-value customer')} not ordering despite repeated visits`, s: `${P.inr(val(stuck))} lifetime value · visits aren’t working: change the offer or SE, or stop visiting`, a: 'Review', attrs: 'data-act="drawer" data-n="cxCases" data-t="E"' },
      ver.length && { h: `${pl(mIds(ver).length, 'new customer')} need verification`, b: `${[dupN ? `${P.num(dupN)} possible duplicate shops` : '', kycN ? `${P.num(kycN)} KYC mismatch${kycN === 1 ? '' : 'es'}` : ''].filter(Boolean).join(' · ')}`, sev: 'warning', t: `${pl(mIds(ver).length, 'new customer')} have conflicting data`, s: 'Duplicate shop records or KYC mismatches · resolve before the first order is paid', a: 'Review', attrs: 'data-act="drawer" data-n="cxCases" data-t="C"' },
    ].filter(Boolean);
    const routine = open.length - cmp.length - stuck.length - ver.length;
    if (raw) return { rows, routine, handled };
    const rowH = (r) => `<div class="li cx-dec">${P.sevDot(r.sev)}<div class="lm"><div class="lt"><b>${r.t}</b></div><div class="ls">${r.s}</div></div>${r.href ? `<a class="btn sm" href="${r.href}">${r.a}</a>` : `<button type="button" class="btn sm" ${r.attrs}>${r.a}</button>`}</div>`;
    return P.card({ cls: 'cx-na cx-na-c', t: `Needs your decision <span class="cx-cnt ${rows.some((r) => r.sev === 'critical') ? 'crit' : ''}">${rows.length}</span>`,
      sub: 'Only what the AI, SEs and Sales ops can’t settle without you',
      acts: `<a class="btn sm ghost" href="#/actions?c=cust" title="Every customer case in Needs attention › Customers">View all</a>`,
      body: (rows.length ? `<div class="list">${rows.map(rowH).join('')}</div>` : P.empty('Nothing needs your decision right now.', 'Reorders, reactivations and follow-ups are in the AI beat plans.', 'check'))
        + (routine > 0 || handled ? `<div class="muted small mt8">${[routine > 0 ? `${P.num(routine)} routine items with Sales ops and beat plans` : '', handled ? `${P.num(handled)} being handled` : ''].filter(Boolean).join(' · ')}</div>` : '') });
  }

  /* ---------- Section 2 · Customer Portfolio KPIs ---------- */
  function kpiRow(ms) {
    const fx = facts(); const w = win(); const n = ms.length; const ia = P.cfg('inactive_days');
    const pool = ms.filter((m) => !m.se).length; const ordered = ms.filter((m) => !fx.get(m.id).never).length;
    const per = P.per().label; const cmpL = P.per().cmpL;
    const lk = (t, href, tip) => `<span class="cx-kl" data-act="go" data-href="${href}" title="${esc(tip)}">${t}</span>`;
    const TITLE = {
      total: `Every mapped mechanic in the selected scope, assigned to an SE or in the Open Pool`,
      transacting: `Unique mechanics who placed at least one eligible order in ${per}. Not the same as lifecycle “Active” status. Basis: ${P.cfgFmt ? P.cfgFmt('transacting_basis') : 'setting'}`,
      inactive: `Ordered before, but no order in the last ${ia}+ days (lifecycle definition, a setting). Not ordering today does not make a customer inactive`,
      never: 'Mapped mechanics who have never placed a qualifying order',
      new: `Mechanics registered during ${per}`,
      reactivated: `Previously inactive (no order for ${ia}+ days) and ordered again during ${per}`,
      first: `Customers who placed their first order during ${per}`,
    };
    // Previous comparable period (same global date filter): state "as of" the end of the previous window, pa days ago
    // stock KPIs (total, inactive, never ordered) compare with their value when the selected period started (= close of the previous one);
    // flow KPIs (transacting, new, reactivated) compare with the previous comparable window
    const pa = w.b + 1; const iaN = +ia; const cmp = { today: 'last week, same day', yday: 'last week, same day', week: 'last week', mtd: 'Oct, same days' }[P.S.f.period] || String(cmpL).replace(/^vs\.? /, '');
    const START = { today: 'yesterday', yday: 'the day before', week: 'last week', mtd: 'on 31 Oct', lm: 'on 30 Sep' }[P.S.f.period] || 'the start of the period';
    const existed = (m) => m.regDaysAgo >= pa;
    const neverThen = (m) => existed(m) && (fx.get(m.id).never || (['new', 'firstpending'].includes(m.life) && m.lastOrderDays != null && m.lastOrderDays < pa && m.orders90 <= 2));
    const inactiveThen = (m) => existed(m) && !neverThen(m) && !fx.get(m.id).never && (m.lastOrderDays >= pa ? m.lastOrderDays - pa > iaN : m.life === 'reactivated');
    const PREV = {
      total: (xs) => xs.filter(existed).length,
      transacting: (xs) => xs.filter((m) => fx.get(m.id).txPrev).length,
      inactive: (xs) => xs.filter(inactiveThen).length,
      never: (xs) => xs.filter(neverThen).length,
      new: (xs) => xs.filter((m) => fx.get(m.id).newPrev).length,
      reactivated: (xs) => xs.filter((m) => fx.get(m.id).reactPrev).length,
      first: (xs) => xs.filter((m) => fx.get(m.id).firstPrev).length,
    };
    const INV = { inactive: 1, never: 1 };
    const LBL = { total: 'Total customers', transacting: 'Transacting', inactive: 'Inactive', never: 'Never ordered', new: 'New', reactivated: 'Reactivated customers', first: 'New customers' };
    const ICN = { total: 'users', transacting: 'cart', inactive: 'clock', never: 'info', new: 'plus', reactivated: 'swap', first: 'plus' };
    const addedN = ms.filter((m) => fx.get(m.id).isNew).length; void addedN; const newcN = Math.round(P.tot(P.geoSes(), 'newc', P.per().cur));
    const cards = ['total', 'first', 'reactivated'].map((id) => KPI_BY[id]).map((k) => {
      // 25 Nov user (one number per KPI): new and reactivated customers read the same team counters and targets as Overview, Targets and My Team
      const TK = { first: 'newc', reactivated: 'react' }[k.id];
      if (TK && P.kpiTgt) { const cur = P.per().cur; const gs = P.geoSes(); const v = Math.round(P.tot(gs, TK, cur)); const tg = P.kpiTgt(gs, TK, cur); const r = tg ? v / tg : null;
        return `<a class="cc5 c5-kpi cx-k6 ${r != null && r < (cur === 'mtd' && P.uExp ? P.uExp(gs) : P.expShare ? P.expShare(P.per().cur) : 1) * 0.9 ? 'cx-kbad' : ''}" href="#/mechanics?tab=all&kpi=${k.id}&reset=1" title="${esc(TITLE[k.id] + ' · click to see these customers')}"><div class="c5-kh"><span>${LBL[k.id]}</span><span class="c5-ic">${P.ic(ICN[k.id])}</span></div><div class="c5-hero"><b class="num">${P.num(v)}</b><span class="c5-pkc">/ ${P.num(Math.round(tg))}</span></div><div class="cx-k6-f"><span class="cx-k6-l">${P.dc(v, Math.round(P.tot(gs, TK, P.per().cmp)), 'Against ' + (P.per().cmpL || 'the period before'))}</span></div></a>`; }
      const c = ms.filter((m) => k.fn(fx.get(m.id))).length;
      const pv = w.hasPrev ? PREV[k.id](ms) : null; const dv = pv == null ? null : c - pv;
      const ch = pv ? (c - pv) / pv : null; const flat = ch != null && Math.abs(ch) < 0.005;
      const good = ch == null || flat ? null : INV[k.id] ? ch < 0 : ch > 0;
      const chip = !w.hasPrev ? `<span class="c5-chip" title="Order data covers 45 days">No comparison</span>` : ch == null ? `<span class="c5-chip ${c ? 'up' : ''}">${c ? '▲ up from 0' : 'No change'}</span>` : `<span class="c5-chip ${flat ? '' : good ? 'up' : 'dn'}" title="${esc(`${P.num(pv)} ${({ total: 1, inactive: 1, never: 1 })[k.id] ? START : cmp} → ${P.num(c)} now`)}">${flat ? '' : ch > 0 ? '▲ ' : '▼ '}${(Math.abs(ch) * 100).toFixed(1)}%</span>`;
      const more = (n, a1, a2) => (n === 0 ? 'No change' : `${P.num(Math.abs(n))} ${n > 0 ? a1 : a2}`);
      const line = !w.hasPrev ? 'Order history covers the last 45 days only' : {
        total: P.dl(ch, 'Against ' + (P.per().cmpL || 'the period before')) || 'No change', /* 3 Dec user: all four KPIs show the change against the period before */
        transacting: more(dv, 'more transacting', 'fewer transacting'),
        inactive: more(dv, 'more inactive', 'fewer inactive'),
        never: more(dv, 'more never ordered', 'fewer never ordered'),
        new: more(dv, 'new customers', 'fewer new customers'),
        reactivated: more(dv, 'more reactivated', 'fewer reactivated'),
        first: more(dv, 'more first-time buyers', 'fewer first-time buyers'),
      }[k.id];
      return `<a class="cc5 c5-kpi cx-k6 ${good === false ? 'cx-kbad' : ''}" href="#/mechanics?tab=all&kpi=${k.id}&reset=1" title="${esc(TITLE[k.id] + ' · click to see these customers')}"><div class="c5-kh"><span>${LBL[k.id]}</span><span class="c5-ic">${P.ic(ICN[k.id])}</span></div><div class="c5-hero"><b class="num">${P.num(c)}</b></div><div class="cx-k6-f"><span class="cx-k6-pc">${chip}</span><span class="cx-k6-l" title="${esc(line)}">${line}</span></div></a>`;
    });
    // Avg. orders per customer: rolling 30 days ending with the selected period, vs the same 30-day window a week earlier
    const ms0 = new Set(ms.map((m) => m.id)); const q = (o) => liveO(o) && o.qualifying && ms0.has(o.mech);
    const w30 = (a) => { const os = D.orders.filter((o) => q(o) && o.daysAgo >= a && o.daysAgo <= a + 29); const b = new Set(os.map((o) => o.mech)).size; return { o: os.length, b, v: b ? os.length / b : null }; };
    const A = w30(w.a), B = w30(w.a + 7); const dAg = (d) => { const x = new Date(D.now); x.setDate(x.getDate() - d); return x.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][x.getMonth()]; };
    const ach = A.v != null && B.v ? (A.v - B.v) / B.v : null; const aflat = ach != null && Math.abs(ach) < 0.005;
    const achip = ach == null ? '<span class="c5-chip">No comparison</span>' : `<span class="c5-chip ${aflat ? '' : ach > 0 ? 'up' : 'dn'}" title="${esc(`${B.v.toFixed(2)} in the 30 days to ${dAg(w.a + 7)} → ${A.v.toFixed(2)} now`)}">${aflat ? '' : ach > 0 ? '▲ ' : '▼ '}${(Math.abs(ach) * 100).toFixed(1)}%</span>`;
    const aline = 'Last 30 days';
    // 25 Nov user: Unique customers (a target KPI, same figure and target as Overview) replaces orders per customer
    { const cur = P.per().cur; const gs = P.geoSes(); const v = Math.round(P.tot(gs, 'buyers', cur)); const tm = P.sum(gs, (s) => (P.buyT ? P.buyT(s) : 0)); void A; void B; void achip; void aline;
      const left = Math.max(1, D.monthDays - Math.floor(D.elapsedDays)); const tg = cur === 'mtd' ? tm : cur === 'today' ? Math.max(0, tm - (P.tot(gs, 'buyers', 'mtd') - P.tot(gs, 'buyers', 'today'))) / left : tm * ((D.periodDays && D.periodDays[cur]) || D.elapsedDays) / D.monthDays; const r = tg ? v / tg : null;
      cards.push(`<a class="cc5 c5-kpi cx-k6 ${r != null && r < (cur === 'mtd' && P.uExp ? P.uExp(gs) : P.expShare ? P.expShare(P.per().cur) : 1) * 0.9 ? 'cx-kbad' : ''}" href="#/mechanics?tab=all&kpi=transacting&reset=1" title="Customers who ordered in the period · target = last month + 8% (same as Overview)"><div class="c5-kh"><span>Unique customers</span><span class="c5-ic">${P.ic('users')}</span></div><div class="c5-hero"><b class="num">${P.num(v)}</b><span class="c5-pkc">/ ${P.num(Math.round(tg))}</span></div><div class="cx-k6-f"><span class="cx-k6-l">${P.dc(v, Math.round(P.tot(gs, 'buyers', P.per().cmp)), 'Against ' + (P.per().cmpL || 'the period before'))}</span></div></a>`); }
    return `<div class="cx-kpis cx-kpis4 cx-k6s cx-k1">${cards.join('')}</div>`;
  }

  /* ---------- Portfolio insight: one finding that relates the KPIs, only when the data supports it ---------- */
  function portfolioInsight(ms, raw) {
    const fx = facts(); const w = win(); if (!w.hasPrev || !ms.length) return '';
    const cnt = (fn) => ms.filter((m) => fn(fx.get(m.id))).length;
    const tx = cnt((f) => f.tx), txP = cnt((f) => f.txPrev), nw = cnt((f) => f.isNew), nwP = cnt((f) => f.newPrev);
    const rc = cnt((f) => f.isReact), rcP = cnt((f) => f.reactPrev), ina = cnt((f) => f.inactive);
    const newNo = ms.filter((m) => fx.get(m.id).isNew && fx.get(m.id).never).length;
    const reoUn = ms.filter((m) => fx.get(m.id).reorder && fx.get(m.id).cov.k === 'notplanned').length;
    const winb = cnt((f) => f.winback);
    const ch = (a, b) => (b ? (a - b) / b : 0); const pc = (x) => Math.abs(Math.round(x * 100)) + '%';
    const PL = { today: 'on the same day last week', yday: 'on the same day last week', week: 'last week', mtd: 'in Oct (same days)', custom: 'in the previous period' }[P.S.f.period] || 'in the previous period';
    let t = '', act = null;
    if (nw > nwP && tx < txP && ch(tx, txP) <= -0.03) {
      t = `<b>${P.num(nw)}</b> new customers (${P.num(nwP)} ${PL}), but buying customers fell <b>${pc(ch(tx, txP))}</b> · ${P.num(newNo)} new ones yet to order.`;
      act = ['Review first-order follow-ups', '#/mechanics?tab=all&opp=firstorder&reset=1'];
    } else if (tx < txP && ch(tx, txP) <= -0.05 && reoUn) {
      t = `Buying customers fell <b>${pc(ch(tx, txP))}</b> from ${P.num(txP)} ${PL} · <b>${P.num(reoUn)}</b> overdue reorders have nothing planned.`;
      act = ['Review unplanned reorders', '#/mechanics?tab=all&opp=reorder&cov=notplanned&reset=1'];
    } else if (nw >= 10 && newNo / Math.max(1, nw) >= 0.5) {
      t = `<b>${P.num(newNo)}</b> of ${P.num(nw)} new customers haven’t placed a first order yet.`;
      act = ['Review first-order follow-ups', '#/mechanics?tab=all&opp=firstorder&reset=1'];
    } else if (rc > rcP && ina > rc * 5) {
      t = `Reactivations up to <b>${P.num(rc)}</b> from ${P.num(rcP)} ${PL} · <b>${P.num(ina)}</b> still inactive${winb ? `, ${P.num(winb)} high-value` : ''}.`;
      act = ['Explore inactive customers', '#/mechanics?tab=all&kpi=inactive&reset=1'];
    }
    if (!t) {
      const reo = cnt((f) => f.reorder);
      if (reoUn >= 10 && reoUn / Math.max(1, reo) >= 0.25) { t = `<b>${P.num(reoUn)}</b> of ${P.num(reo)} customers past their usual reorder cycle have no visit, task or follow-up planned. These are regular buyers at risk of slipping to inactive.`; act = ['Review unplanned reorders', '#/mechanics?tab=all&opp=reorder&cov=notplanned&reset=1']; }
    }
    if (raw) return t ? { t, act } : null;
    if (!t) return '';
    return `<div class="ds-ai cx-pins" title="From order, registration, beat-plan and follow-up records · ${esc(P.per().cmpL)}">${sm('sparkle', 14)}<span>${t}</span>${act ? `<a class="btn sm" href="${act[1]}">${esc(act[0])}</a>` : ''}</div>`;
  }

  /* ---------- Section 3 · Customer Performance by Geography ---------- */
  const MET = {
    total: { l: 'Total Mechanics', v: (r) => r.total, f: (v) => P.num(v), sc: 'neutral' },
    transacting: { l: 'Transacting Mechanics', v: (r) => r.tx, f: (v) => P.num(v), sc: 'green' },
    inactive: { l: 'Inactive Mechanics', v: (r) => r.inactive, f: (v) => P.num(v), sc: 'red' },
    never: { l: 'Never Ordered', v: (r) => r.never, f: (v) => P.num(v), sc: 'violet' },
    pen: { l: 'Transacting Penetration %', v: (r) => r.pen, f: (v) => P.pct(v), sc: 'perf' },
    chg: { l: 'Change vs previous period', v: (r) => r.chg, f: (v) => (v == null ? 'No data' : (v > 0 ? '+' : '') + (v * 100).toFixed(0) + '%'), sc: 'div' },
  };
  const SC = { neutral: ['#e6ebf4', '#8d9cc2', '#24335f'], green: ['#e3f5ec', '#5fc39a', '#0d6640'], red: ['#fdeeec', '#e8837a', '#9e221b'], violet: ['#eee9fb', '#a58be6', '#55369f'], perf: ['#d2564b', '#f0c43a', '#17895c'], div: ['#c8423b', '#e9edf4', '#17895c'] };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const ramp = (st, t) => { t = Math.max(0, Math.min(1, t)); return t < 0.5 ? mix(st[0], st[1], t * 2) : mix(st[1], st[2], (t - 0.5) * 2); };
  function colorFn(met, rows) {
    const M = MET[met]; const vals = rows.map(M.v).filter((v) => v != null && isFinite(v));
    if (met === 'div' || met === 'chg') return { c: (v) => (v == null ? null : Math.abs(v) < 0.02 ? SC.div[1] : ramp(SC.div, 0.5 + Math.max(-1, Math.min(1, v / 0.3)) / 2)), min: -0.3, max: 0.3, n: vals.length };
    const min = vals.length ? Math.min(...vals) : 0, max = vals.length ? Math.max(...vals) : 1;
    return { c: (v) => (v == null ? null : ramp(SC[M.sc], max === min ? 0.7 : (v - min) / (max - min))), min, max, n: vals.length };
  }
  function legend(met, cf) {
    const M = MET[met]; const st = SC[M.sc]; const w = win();
    const bar = `<span class="cx-lg-bar" style="background:linear-gradient(90deg,${st[0]},${st[1]},${st[2]})"></span>`;
    const note = { total: 'Customers in each geography (assigned + Open Pool)', transacting: 'Customers with an order in the period', inactive: `No order for ${P.cfg('inactive_days')}+ days (setting)`, never: 'Customers who have never ordered', pen: 'Transacting ÷ all customers in the geography (assigned + Open Pool) × 100', chg: `Change in the number of transacting customers, % vs ${P.per().cmpL.replace(/^vs /, '')} · grey = within ±2%` }[met];
    if (met === 'chg' && !w.hasPrev) return `<div class="cx-lg">${P.err('No comparison-period data: order history covers 45 days, so this period cannot be compared.', 'info')}</div>`;
    return `<div class="cx-lg"><span class="b">${esc(M.l)}</span><span class="num small">${met === 'chg' ? '−30%' : M.f(cf.min)}</span>${bar}<span class="num small">${met === 'chg' ? '+30%' : M.f(cf.max)}</span><span class="cx-lg-na"><i></i>No data</span><span class="note">${esc(note)}</span></div>`;
  }
  const RMAX = { cluster: 13, city: 8, store: 4.2 };
  function mapSvg(rows, lvl, met) {
    const z = S.map.z; const vw = 104 / z, vh = 100 / z; const x0 = S.map.cx - vw / 2, y0 = S.map.cy - vh / 2;
    const cf = colorFn(met, rows); const maxT = Math.max(1, ...rows.map((r) => r.total)); const sc = z >= 2.4 ? z * 1.4 : Math.pow(z, 0.65);
    const sel = S.map.sel && S.map.sel.l === lvl ? S.map.sel.k : null; const fs = 1.9 / z;
    const M = MET[met];
    // dark-store markers (context; no catchment boundaries available)
    const stores = D.stores.filter((s) => P.geoOK(s)).map((s) => `<rect x="${(s.x - 0.55 / sc).toFixed(2)}" y="${(s.y - 0.55 / sc).toFixed(2)}" width="${(1.1 / sc).toFixed(2)}" height="${(1.1 / sc).toFixed(2)}" rx="${0.2 / sc}" fill="#163a7f" opacity=".55" data-tip="${esc('Dark store · ' + s.name)}"/>`).join('');
    // customer density (zoomed in): aggregated grid cells, never thousands of markers
    let dens = '';
    S.cells = {};
    if (z >= 2.4) {
      const inView = scopeMechs().filter((m) => m.pos.x >= x0 && m.pos.x <= x0 + vw && m.pos.y >= y0 && m.pos.y <= y0 + vh);
      let g = 4 / z, cells = {};
      // grow the cell size until markers stay readable (never one marker per customer, never silently dropped)
      for (let pass = 0; pass < 5; pass++) { cells = {}; inView.forEach((m) => { const p = m.pos; const k = Math.floor(p.x / g) + ':' + Math.floor(p.y / g); const c = cells[k] = cells[k] || { n: 0, x: 0, y: 0, ids: [] }; c.n++; c.x += p.x; c.y += p.y; if (c.ids.length < 200) c.ids.push(m.id); }); if (Object.keys(cells).length <= 450) break; g *= 1.5; }
      dens = Object.entries(cells).map(([k, c]) => { S.cells[k] = c.ids; const r = Math.min(g * 0.45, (0.55 + 0.22 * Math.sqrt(c.n)) / z); return `<circle class="cx-cell" cx="${(c.x / c.n).toFixed(2)}" cy="${(c.y / c.n).toFixed(2)}" r="${r.toFixed(2)}" data-act="drawer" data-n="cxCell" data-k="${k}" data-tip="${esc(c.n + ' customer' + (c.n > 1 ? 's' : '') + ' here · click to preview')}"/>`; }).join('');
    }
    const bubbles = rows.slice().sort((a, b) => b.total - a.total).map((r) => {
      const v = M.v(r); const col = cf.c(v); const rad = Math.max(0.9, RMAX[lvl] * Math.sqrt(r.total / maxT)) / sc; const on = r.id === sel;
      const showL = lvl === 'cluster' || lvl === 'city' || on || z >= (lvl === 'store' ? 1.8 : 3);
      return `<g class="cx-b ${on ? 'on' : ''}" data-act="cxGeoSel" data-k="${esc(r.id)}" data-tip="${esc(r.name + ' · ' + M.l + ': ' + M.f(v) + ' · ' + P.num(r.total) + ' customers')}">
        <circle cx="${r.x.toFixed(2)}" cy="${r.y.toFixed(2)}" r="${rad.toFixed(2)}" fill="${col || '#dfe3ec'}" ${col ? '' : 'fill-opacity=".9" stroke-dasharray="' + (0.6 / sc) + '"'} stroke="${on ? '#0f2b61' : '#fff'}" stroke-width="${(on ? 0.7 : 0.35) / sc}"/>
        ${showL ? `<text x="${r.x.toFixed(2)}" y="${(r.y - rad - 0.6 / sc).toFixed(2)}" text-anchor="middle" style="font:700 ${fs.toFixed(2)}px Inter;fill:#14224a;paint-order:stroke;stroke:#fff;stroke-width:${(0.5 / z).toFixed(2)}px">${esc(lvl === 'cluster' ? r.id : r.name)}</text>` : ''}</g>`;
    }).join('');
    const grid = Array.from({ length: 11 }, (_, i) => `<path d="M${i * 10} -10 V110 M-10 ${i * 10} H110"/>`).join('');
    return `<svg id="cx-map" viewBox="${x0.toFixed(2)} ${y0.toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Illustrative customer map by ${esc(lvl)}">
      <rect x="-20" y="-20" width="140" height="140" fill="#f3f6fb"/><g stroke="#e3e9f3" stroke-width="${(0.25 / z).toFixed(3)}" fill="none">${grid}</g>
      <g>${stores}</g><g>${dens}</g><g>${bubbles}</g></svg>`;
  }
  function geoSection(ms, tableHtml) {
    if (!LEVELS.some((x) => x[0] === S.map.level)) S.map.level = 'store'; // old saved 'area' level → dark store
    const lvl = S.map.level; const met = S.map.metric; const rows = geoRows(lvl, ms); const cf = colorFn(met, rows);
    const selR = S.map.sel && S.map.sel.l === lvl ? rows.find((r) => r.id === S.map.sel.k) : null;
    if (S.map.sel && !selR) S.map.sel = null;
    const q = (S.map.q || '').toLowerCase().trim();
    const hits = q.length > 1 ? LEVELS.flatMap(([l]) => P.uniq(ms.map((m) => gKey(m, l))).map((k) => ({ l, k, n: gName(l, k) }))).filter((x) => x.n.toLowerCase().includes(q)).slice(0, 8) : [];
    const lvlNote = { cluster: 'Cluster bubbles at the centre of their cities · no boundary data', city: 'City bubbles · no boundary data available', store: 'Dark-store bubbles · catchments not available and may overlap' }[lvl];
    const head = `<div class="cx-geo-ctl">
        ${P.pills(LEVELS, lvl, (id) => `data-act="cxLvl" data-v="${id}"`)}
        <label class="cx-sel"><span>Metric</span><select class="inp" data-ch="cxMet" aria-label="Map metric">${Object.entries(MET).map(([k, x]) => `<option value="${k}" ${k === met ? 'selected' : ''}>${esc(x.l)}</option>`).join('')}</select></label>
        <span class="cx-gsearch" data-stop="1"><label class="tsearch">${P.ic('search')}<span class="sr">Search geography</span><input id="cx-gq" data-in="cxGeoQ" value="${esc(S.map.q || '')}" placeholder="Search cluster, city or dark store" autocomplete="off"></label>${hits.length ? `<div class="pop" style="min-width:280px">${hits.map((h) => `<div class="opt" data-act="cxGeoFocus" data-l="${h.l}" data-k="${esc(h.k)}">${esc(h.n)}<span class="c">${esc((LEVELS.find((x) => x[0] === h.l) || [])[1])}</span></div>`).join('')}</div>` : q.length > 1 ? '<div class="pop"><div class="muted small" style="padding:8px">No geography in scope matches</div></div>' : ''}</span>
      </div>`;
    const mapBox = `<div class="cx-mapwrap"><div class="map cx-map ${window.L && window.PGEO ? 'cx-real' : ''}" id="cx-mapbox">${ms.length && window.L && window.PGEO ? '<div id="cx-lmap-slot" class="cx-lmap-slot"></div>' : ms.length ? mapSvg(rows, lvl, met) : `<div style="padding:60px 20px">${P.empty('No customers under the selected geography', 'Change the cluster, city or dark store filters.', 'pin')}</div>`}
        <div class="cx-zoom"><button class="btn sm icon" data-act="cxZoom" data-v="in" aria-label="Zoom in" title="Zoom in">${P.ic('plus')}</button><button class="btn sm icon" data-act="cxZoom" data-v="out" aria-label="Zoom out" title="Zoom out"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M5 12h14"/></svg></button><button class="btn sm icon" data-act="cxZoom" data-v="fit" aria-label="Fit to view" title="Fit to view">${P.ic('refresh')}</button></div>
        <div class="cx-illus">${P.illus('Illustrative layout · positions approximate · no real boundaries')}</div><div class="cx-tip" id="cx-tip" hidden></div></div>
        ${legend(met, cf)}<div class="note mt4">${sm('info', 12)} ${esc(lvlNote)}. Drag to pan, scroll or use +/− to zoom; at close zoom customer concentrations appear (grouped, never one marker per customer).</div></div>`;
    // Map: full width, the detail card lives inside the map (js/mod-geomap.js). Mechanics only: clusters → cities → dark stores → customers.
    const real = ms.length && window.L && window.PGEO;
    const sw = `<div class="cx-vsw" role="tablist" aria-label="View"><a role="tab" class="${tableHtml ? '' : 'on'}" href="#/mechanics">${P.ic('pin')}Map view</a><a role="tab" class="${tableHtml ? 'on' : ''}" href="${S.lastAll || '#/mechanics?tab=all'}">${P.ic('list')}Table view</a></div>`;
    if (tableHtml != null) return `<section class="card cx-geo cx-geo-full cx-geo-tbl"><div class="ch"><div><h2>Customer coverage</h2></div>${sw}</div>${tableHtml}</section>`;
    const mapCard = real ? `<section class="card cx-geo cx-geo-full"><div class="ch"><div><h2>Customer coverage</h2><div class="sub">Open a city, then a dark store to see every customer in it</div></div>${sw}</div><div id="cx-lmap-slot" class="cx-lmap-slot"></div></section>`
      : `<section class="card cx-geo"><div class="ch"><div><h2>Mechanic coverage map</h2></div></div>${head}<div class="cx-geo-grid">${mapBox}<aside class="cx-panel" id="cx-panel">${geoPanel(selR, lvl, ms)}</aside></div></section>`;
    return mapCard; // Customer performance by geography table removed (user, Nov 2026): the map covers geography
  }
  function spocBreak(gms) {
    const fx = facts(); const by = P.groupBy(gms, (m) => m.se || 'NONE');
    return Object.entries(by).map(([id, xs]) => ({ id, se: D.seById[id] || null, n: xs.length, tx: xs.filter((m) => fx.get(m.id).tx).length, inactive: xs.filter((m) => fx.get(m.id).inactive).length, never: xs.filter((m) => fx.get(m.id).never).length, newc: xs.filter((m) => m.regDaysAgo <= 60).length, cmp: xs.reduce((a, m) => a + fx.get(m.id).openCmp, 0) })).map((r) => Object.assign(r, { pen: r.tx / Math.max(1, r.n) })).sort((a, b) => b.n - a.n);
  }
  const NEXT = { cluster: 'city', city: 'store', store: null };
  function geoPanel(r, lvl, ms) {
    const fx = facts(); const w = win();
    const all = !r; const gms = r ? r.ms : ms; const name = r ? r.name : P.scopeLabel();
    const tot = gms.length; if (!tot) return P.empty('No customers here', '', 'pin');
    const tx = gms.filter((m) => fx.get(m.id).tx).length, ina = gms.filter((m) => fx.get(m.id).inactive).length, nev = gms.filter((m) => fx.get(m.id).never).length;
    const txPrev = gms.filter((m) => fx.get(m.id).txPrev).length; const pen = tx / tot; const rest = tot - tx - ina - nev;
    const chg = w.hasPrev && txPrev ? (tx - txPrev) / txPrev : null;
    const ses = spocBreak(gms); const realSes = ses.filter((s) => s.se);
    const H = (extra) => (r ? gHref(lvl, r.id, extra) : '#/mechanics' + P.qs(Object.assign({ tab: 'all' }, extra)));
    const seg = (n, c, l, href) => (n ? `<a class="cx-seg" style="flex:${n};background:${P.fill ? P.fill(c) : c}" ${href ? `href="${href}"` : ''} title="${esc(l + ': ' + P.num(n))}"></a>` : '');
    const cats = topCats(gms); const catTot = P.sum(cats, 'v') || 1;
    const pIds = new Set(gms.map((m) => m.id)); let pAmt = 0, amt = 0; const brands = {};
    D.orders.forEach((o) => { if (!pIds.has(o.mech) || !liveO(o) || o.daysAgo < w.a || o.daysAgo > w.b) return; amt += o.amount; pAmt += o.partnr; o.lines.forEach((l) => { const s = D.skuById[l.sku]; if (s) brands[s.brand] = (brands[s.brand] || 0) + l.qty * l.price; }); });
    const topB = Object.entries(brands).sort((a, b) => b[1] - a[1]).slice(0, 3);
    // one evidence-based observation
    const lapsed = gms.filter((m) => fx.get(m.id).txPrev && !fx.get(m.id).tx).length; const newN = gms.filter((m) => fx.get(m.id).isNew).length;
    const penPrev = txPrev / tot; const kv = gms.filter((m) => fx.get(m.id).never && m.kyc !== 'KYC pending').length; const pool = gms.filter((m) => !m.se).length;
    let ins = '';
    if (w.hasPrev && penPrev - pen >= 0.03 && newN > 0) ins = `Transacting penetration fell ${((penPrev - pen) * 100).toFixed(1)} pts while ${P.num(newN)} new customers were added.`;
    else if (w.hasPrev && lapsed >= 5) ins = `${P.num(lapsed)} customers who ordered in the previous period have not ordered this period.`;
    else if (nev / tot > 0.2) ins = `${P.pct(nev / tot)} have never ordered; ${P.num(kv)} of them are KYC-verified or registered and can be taken for a first order.`;
    else if (pool) ins = `${P.num(pool)} customers here have no SE (Open Pool).`;
    const nxt = r && NEXT[lvl];
    return `<div class="cx-ph"><div style="min-width:0"><div class="sec-t" style="margin:0">${all ? 'Whole scope' : esc((LEVELS.find((x) => x[0] === lvl) || [])[1])} · ${esc(P.per().label)}</div><h3>${esc(name)}</h3><div class="muted small">${r ? esc(gParent(lvl, r.id)) + ' · ' : ''}${P.num(realSes.length)} responsible SE${realSes.length === 1 ? '' : 's'}</div></div>${r ? `<button class="btn xs ghost" data-act="cxGeoSel" data-k="" title="Clear selection">${sm('x', 12)}Clear</button>` : ''}</div>
      ${all ? '<div class="note">Select a geography on the map or in the table to see its detail.</div>' : ''}
      <div class="cx-pk">
        <a href="${H({ kpi: 'total' })}"><b class="num">${P.num(tot)}</b><span>Total</span></a>
        <a href="${H({ kpi: 'transacting' })}"><b class="num">${P.num(tx)}</b><span>Transacting</span></a>
        <a href="${H({ kpi: 'inactive' })}"><b class="num">${P.num(ina)}</b><span>Inactive</span></a>
        <a href="${H({ kpi: 'never' })}"><b class="num">${P.num(nev)}</b><span>Never ordered</span></a>
        <div><b class="num">${P.pct(pen)}</b><span>Penetration</span></div>
        <div><b class="num">${chg == null ? '—' : (chg > 0 ? '+' : '') + (chg * 100).toFixed(0) + '%'}</b><span title="Transacting customers vs ${esc(P.per().cmpL)}">${w.hasPrev ? 'Change' : 'No comparison'}</span></div>
      </div>
      <div class="sec-t mt12">Activity breakdown</div><div class="cx-bar">${seg(tx, '#5cb88e', 'Transacting', H({ kpi: 'transacting' }))}${seg(rest, '#e8833a', 'Not ordered in period · ordered before, not this period')}${seg(ina, '#e07a72', 'Inactive', H({ kpi: 'inactive' }))}${seg(nev, '#d9dfe8', 'Never ordered', H({ kpi: 'never' }))}</div>
      ${P.ch.legend([['#5cb88e', 'Transacting ' + P.num(tx)], ['#efa266', 'Not ordered in period ' + P.num(rest)], ['#e3827a', 'Inactive ' + P.num(ina)], ['#c4ccd9', 'Never ' + P.num(nev)]])}
      <div class="sec-t mt12">Product intelligence</div>${cats.length ? `<div class="small"><b>${esc(cats[0].l)}</b> leads with ${P.pct(cats[0].v / catTot)} of value${cats[1] ? ` · then ${esc(cats[1].l)} (${P.pct(cats[1].v / catTot)})` : ''}${cats[2] ? `, ${esc(cats[2].l)}` : ''}</div><div class="small muted mt4">Top brands: ${topB.map(([b]) => esc(b)).join(', ')} · Partnr share ${P.pct(pAmt / Math.max(1, amt))}</div>` : '<div class="muted small">No orders in this period.</div>'}
      <div class="sec-t mt12">SE coverage</div>
      ${realSes.length ? `<div class="cx-sp">${realSes.slice(0, 5).map((s) => `<div class="cx-spr"><a href="${P.L.se(s.id, 'mechanics')}" class="ell">${esc(s.se.name)}</a><span class="num small">${P.num(s.n)} mapped</span><span class="num small">${P.num(s.tx)} tx</span><span class="num small b">${P.pct(s.pen)}</span></div>`).join('')}</div>` : '<div class="muted small">No SE owns customers here.</div>'}
      ${ses.find((s) => s.id === 'NONE') ? `<div class="small mt4"><a href="#/mechanics?tab=pool">${P.num(ses.find((s) => s.id === 'NONE').n)} in Open Pool</a></div>` : ''}
      ${ins ? `<div class="ds-ai mt12" title="From order and assignment records">${sm('sparkle', 14)}<span>${esc(ins).replace(/^([\d,.%]+)/, '<b>$1</b>')}</span></div>` : ''}
      <div class="cx-links mt12"><a href="${H({ kpi: 'total' })}">View all customers</a><a href="${H({ kpi: 'transacting' })}">Transacting</a><a href="${H({ kpi: 'inactive' })}">Inactive</a><a href="${H({ kpi: 'never' })}">Never ordered</a><button class="linkbtn" data-act="drawer" data-n="cxSpocs" data-l="${r ? lvl : ''}" data-k="${esc(r ? r.id : '')}">View SEs (${realSes.length})</button><a href="${H({ opp: 'notcovered' })}">Review coverage</a></div>
      ${nxt ? `<button class="btn sm mt12" data-act="cxDrill" data-l="${lvl}" data-k="${esc(r.id)}">${sm('layers', 13)} Drill into ${esc((LEVELS.find((x) => x[0] === nxt) || [])[1].toLowerCase())}s</button>` : ''}`;
  }
  function geoTable(rows, lvl, met) {
    const w = win();
    const cnt = (r, n, kpi) => `<a href="${gHref(lvl, r.id, { kpi })}" title="Open these customers">${P.num(n)}</a>`;
    const cols = [
      { k: 'name', l: LEVELS.find((x) => x[0] === lvl)[1], lock: 1, r: (r) => `<b>${esc(r.name)}</b><div class="muted xs">${esc(gParent(lvl, r.id))}</div>` },
      { k: 'total', l: 'Total Mechanics', num: 1, r: (r) => cnt(r, r.total, 'total') },
      { k: 'tx', l: 'Transacting', num: 1, r: (r) => cnt(r, r.tx, 'transacting') },
      { k: 'pen', l: 'Penetration %', num: 1, r: (r) => P.pct(r.pen), tip: 'Transacting ÷ all customers in the geography' },
      { k: 'inactive', l: 'Inactive', num: 1, r: (r) => cnt(r, r.inactive, 'inactive') },
      { k: 'never', l: 'Never Ordered', num: 1, r: (r) => cnt(r, r.never, 'never') },
      { k: 'chg', l: 'Change vs prev.', num: 1, v: (r) => (r.chg == null ? -9 : r.chg), r: (r) => (w.hasPrev ? (r.chg == null ? '<span class="muted">—</span>' : P.delta(r.chg)) + `<div class="muted xs">${r.chgN == null ? '' : (r.chgN > 0 ? '+' : '') + r.chgN + ' transacting'}</div>` : '<span class="muted small">No data</span>'), tip: 'Change in transacting customers vs the previous comparable period' },
      { k: 'spocs', l: 'SEs', num: 1, r: (r) => `<button class="linkbtn" data-act="drawer" data-n="cxSpocs" data-l="${lvl}" data-k="${esc(r.id)}">${r.spocs}</button>${r.pool ? `<div class="muted xs">${r.pool} unassigned</div>` : ''}` },
      { k: 'top', l: 'Top category', hide: 1, v: (r) => (r.top ? r.top.l : ''), r: (r) => (r.top ? esc(r.top.l) : '<span class="muted">—</span>') },
      { k: 'newc', l: 'New', num: 1, hide: 1, r: (r) => cnt(r, r.newc, 'new') },
      { k: 'react', l: 'Reactivated', num: 1, hide: 1, r: (r) => cnt(r, r.react, 'reactivated') },
      { k: 'go', l: '', nosort: 1, r: (r) => (NEXT[lvl] ? `<button class="btn xs ghost" data-act="cxDrill" data-l="${lvl}" data-k="${esc(r.id)}" title="Drill into this geography">${sm('right', 12)}</button>` : '') },
    ];
    return P.table({ id: 'cx-geo-' + lvl, title: 'Customers by geography', rows, cols, noun: LEVELS.find((x) => x[0] === lvl)[1].toLowerCase() + 's', sort: { k: met === 'pen' ? 'pen' : met === 'chg' ? 'chg' : met === 'inactive' ? 'inactive' : met === 'never' ? 'never' : met === 'total' ? 'total' : 'tx', d: -1 }, search: (r) => r.name + ' ' + gParent(lvl, r.id), ph: 'Search geography', rowAct: { act: 'cxGeoSel', args: (r) => ({ k: r.id, scroll: 1 }) }, pageSize: 25, export: true, empty: { t: 'No customers under the selected geography', s: 'Change the territory filters.' } });
  }
  P.A.cxLvl = (d) => { S.map.level = d.v; S.map.sel = null; };
  P.C.cxMet = (v) => { S.map.metric = v; };
  P.I.cxGeoQ = (v) => { S.map.q = v; };
  P.A.cxGeoSel = (d) => { if (!d.k || (S.map.sel && S.map.sel.k === d.k && !d.scroll)) { S.map.sel = null; return; } S.map.sel = { l: S.map.level, k: d.k }; if (d.scroll) { const r = geoRows(S.map.level).find((x) => x.id === d.k); if (r) { S.map.cx = r.x; S.map.cy = r.y; } try { document.getElementById('cx-mapbox').scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { /* headless */ } } };
  P.A.cxGeoFocus = (d) => { S.map.level = d.l; S.map.sel = { l: d.l, k: d.k }; S.map.q = ''; const r = geoRows(d.l).find((x) => x.id === d.k); if (r) { S.map.cx = r.x; S.map.cy = r.y; S.map.z = { cluster: 1.2, city: 2, store: 3 }[d.l]; } };
  const fitView = () => { const rows = geoRows(S.map.level); if (!rows.length) { Object.assign(S.map, { z: 1, cx: 50, cy: 51 }); return; } const xs = rows.map((r) => r.x), ys = rows.map((r) => r.y); const w = Math.max(...xs) - Math.min(...xs) + 24, h = Math.max(...ys) - Math.min(...ys) + 24; S.map.z = Math.max(1, Math.min(6, Math.min(104 / w, 100 / h))); S.map.cx = (Math.max(...xs) + Math.min(...xs)) / 2; S.map.cy = (Math.max(...ys) + Math.min(...ys)) / 2; };
  P.A.cxZoom = (d) => { if (d.v === 'fit') { fitView(); return; } S.map.z = Math.max(1, Math.min(10, S.map.z * (d.v === 'in' ? 1.5 : 1 / 1.5))); if (S.map.z === 1) { S.map.cx = 50; S.map.cy = 51; } };
  P.A.cxDrill = (d) => {
    const f = P.S.f;
    if (d.l === 'cluster') { f.cluster = [d.k]; f.city = []; f.store = []; }
    if (d.l === 'city') { const c = D.cityById[d.k]; f.cluster = c ? [c.cluster] : []; f.city = [d.k]; f.store = []; }
    if (d.l === 'store') { const s = D.storeById[d.k]; if (s) { f.cluster = [s.cluster]; f.city = [s.city]; } f.store = [d.k]; }
    S.map.level = NEXT[d.l] || d.l; S.map.sel = null; P.resetPages(); fitView();
    P.toast(`Showing ${esc(gName(d.l, d.k))} by ${esc((LEVELS.find((x) => x[0] === S.map.level) || [])[1].toLowerCase())} · use the filter row or Reset to go back`);
  };
  P.drawers.cxSpocs = (d) => {
    const lvl = d.l; const gms = lvl && d.k ? scopeMechs().filter((m) => gKey(m, lvl) === d.k) : scopeMechs();
    const rows = spocBreak(gms); const name = lvl && d.k ? gName(lvl, d.k) : P.scopeLabel();
    const body = `<div class="note">Compare portfolios before judging performance: customer mix, acquisition age and open service issues differ. A lower transacting share alone does not mean an SE is underperforming.</div>` +
      P.table({ id: 'cx-spocs', rows: rows.map((r) => Object.assign({}, r, { id: r.id })), noun: 'SEs', noCols: true, export: false, sort: { k: 'n', d: -1 }, cols: [
        { k: 'name', l: 'SE', v: (r) => (r.se ? r.se.name : 'zzz'), r: (r) => (r.se ? P.who(r.se) : P.badge('Open Pool', 'warn')) },
        { k: 'n', l: 'Mapped', num: 1, r: (r) => `<a href="#/mechanics?tab=all&spoc=${r.id}">${P.num(r.n)}</a>` },
        { k: 'tx', l: 'Transacting', num: 1 }, { k: 'pen', l: 'Penetration', num: 1, r: (r) => P.pct(r.pen) },
        { k: 'inactive', l: 'Inactive', num: 1 }, { k: 'never', l: 'Never ordered', num: 1 },
        { k: 'newc', l: 'Added ≤60 d', num: 1, tip: 'Customers registered in the last 60 days (newer books convert later)' }, { k: 'cmp', l: 'Open complaints', num: 1 },
      ] });
    return { title: 'SE breakdown · ' + esc(name), sub: rows.filter((r) => r.se).length + ' SEs · ' + P.num(gms.length) + ' customers · ' + esc(P.per().label), wide: true, body };
  };
  P.drawers.cxCell = (d) => {
    const ids = (S.cells || {})[d.k] || []; const ms = ids.map((id) => D.mechById[id]).filter(Boolean); const fx = facts();
    return { title: P.num(ms.length) + ' customers in this spot', sub: 'Customer concentration · approximate positions', body: ms.length ? `<div class="list">${ms.slice(0, 60).map((m) => `<div class="li">${P.mechA(m, P.storeName(m.store) + ' · ' + (seOf(m) ? seOf(m).name : 'Open Pool'))}<span class="sp"></span>${statusB(fx.get(m.id))}</div>`).join('')}</div>${ms.length > 60 ? `<div class="note mt8">Showing 60 of ${ms.length}. Zoom in further or filter by dark store.</div>` : ''}` : P.empty('Nothing here', 'Zoom or pan changed the view.', 'pin') };
  };

  /* ================= TAB 2 · ALL MECHANICS ================= */
  const dAgo = (n) => { if (n == null) return '—'; const d = new Date(D.now); d.setDate(d.getDate() - n); return d.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] + (d.getFullYear() !== 2026 ? ' ' + d.getFullYear() : ''); };
  const bk = (v, edges) => edges.findIndex((e) => v <= e);
  const ADV = [
    { g: 'Geography', k: 'mapping', l: 'Dark-store mapping', o: [['unmapped', 'Missing from DS mapping', (m) => !!m.unmapped], ['mapped', 'In DS mapping', (m) => !m.unmapped]] },
    { g: 'Ownership', k: 'own', l: 'Assignment', o: [['assigned', 'Assigned', (m) => !!m.se], ['unassigned', 'Unassigned', (m) => !m.se], ['pending', 'Transfer pending', (m) => !!m.pendingTransfer]] },
    { g: 'Ownership', k: 'prevse', l: 'Previously assigned SE', sel: () => P.uniq(D.mechanics.filter(inScope).flatMap((m) => m.ownership.map((o) => o.from)).filter((x) => x && x !== 'Open pool')).sort().map((n) => [n, n]), fn: (m, f, v) => m.ownership.some((o) => o.from === v) },
    { g: 'Ownership', k: 'chg', l: 'Assignment changes', o: [['yes', 'Owner changed before', (m) => m.ownership.some((o) => o.status !== 'Pending approval')], ['no', 'Never changed', (m) => !m.ownership.length]] },
    { g: 'Lifecycle & onboarding', k: 'st', l: 'Status', o: Object.entries(STATUS).map(([k, [l]]) => [k, l, (m, f) => f.status === k]) },
    { g: 'Lifecycle & onboarding', k: 'kyc', l: 'KYC status', o: ['Verified', 'KYC pending', 'Registered'].map((x) => [x, x, (m) => m.kyc === x]) },
    { g: 'Lifecycle & onboarding', k: 'reg', l: 'Registration date', o: [['period', 'In selected period', (m, f) => f.isNew], ['90', 'Last 90 days', (m) => m.regDaysAgo <= 90], ['older', 'Over 90 days ago', (m) => m.regDaysAgo > 90]] },
    { g: 'Lifecycle & onboarding', k: 'first', l: 'First-order status', o: [['done', 'Has ordered', (m, f) => !f.never], ['none', 'Never ordered', (m, f) => f.never]] },
    { g: 'Purchasing', k: 'last', l: 'Last order', o: [['7', '0–7 days', (m) => m.lastOrderDays != null && m.lastOrderDays <= 7], ['30', '8–30 days', (m) => bk(m.lastOrderDays, [7, 30]) === 1], ['60', '31–60 days', (m) => m.lastOrderDays > 30 && m.lastOrderDays <= 60], ['90', '61–90 days', (m) => m.lastOrderDays > 60 && m.lastOrderDays <= 90], ['old', 'Over 90 days', (m) => m.lastOrderDays > 90], ['never', 'Never', (m) => m.lastOrderDays == null]] },
    { g: 'Purchasing', k: 'ordp', l: 'Orders in period', o: [['0', 'None', (m, f) => !f.ordP], ['1', 'One', (m, f) => f.ordP === 1], ['2', 'Two or more', (m, f) => f.ordP >= 2]] },
    { g: 'Purchasing', k: 'gmv', l: 'GMV · 90 days', o: [['lo', 'Under ₹5k', (m) => m.gmv90 < 5000], ['mid', '₹5k–20k', (m) => m.gmv90 >= 5000 && m.gmv90 <= 20000], ['hi', 'Over ₹20k', (m) => m.gmv90 > 20000]] },
    { g: 'Purchasing', k: 'aov', l: 'Average order value', o: [['lo', 'Under ₹2,000', (m) => m.aov < 2000], ['mid', '₹2,000–3,000', (m) => m.aov >= 2000 && m.aov <= 3000], ['hi', 'Over ₹3,000', (m) => m.aov > 3000]] },
    { g: 'Purchasing', k: 'freq', l: 'Order frequency (90 days)', o: [['wk', 'Weekly+ (12+ orders)', (m) => m.orders90 >= 12], ['fort', '2–3 a month (6–11)', (m) => m.orders90 >= 6 && m.orders90 < 12], ['mon', 'About monthly (3–5)', (m) => m.orders90 >= 3 && m.orders90 < 6], ['rare', '1–2 orders', (m) => m.orders90 >= 1 && m.orders90 < 3], ['none', 'No orders', (m) => !m.orders90]] },
    { g: 'Purchasing', k: 'trend', l: 'Purchase trend', o: [['decl', 'Declining', (m, f) => f.decline], ['due', 'Reorder due', (m, f) => f.reorder], ['steady', 'On cycle', (m, f) => f.cycle != null && !f.reorder && !f.decline && !f.inactive]] },
    { g: 'Purchasing', k: 'ltv', l: 'Lifetime value', o: [['lo', 'Under ₹25k', (m) => m.gmvLife < 25000], ['mid', '₹25k–1L', (m) => m.gmvLife >= 25000 && m.gmvLife <= 100000], ['hi', 'Over ₹1L', (m) => m.gmvLife > 100000]] },
    { g: 'Sales opportunity', k: 'opp', l: 'Opportunity', o: OPP.map((o) => [o.id, o.l, (m, f) => o.fn(f)]).concat([['winback', 'Reactivation (inactive, ₹30k+ lifetime)', (m, f) => f.winback]]) },
    { g: 'Engagement', k: 'call', l: 'Called in the last 3 days', o: [['yes', 'Yes', (m, f) => f.calls3 > 0], ['no', 'No', (m, f) => !f.calls3]] },
    { g: 'Engagement', k: 'visit', l: 'Last visit', o: [['7', '0–7 days', (m) => m.lastVisitDays != null && m.lastVisitDays <= 7], ['14', '8–14 days', (m) => m.lastVisitDays > 7 && m.lastVisitDays <= 14], ['30', '15–30 days', (m) => m.lastVisitDays > 14 && m.lastVisitDays <= 30], ['old', 'Over 30 days', (m) => m.lastVisitDays > 30], ['never', 'Never', (m) => m.lastVisitDays == null]] },
    { g: 'Engagement', k: 'cov', l: 'Beat-plan coverage', o: Object.entries(COV).map(([k, [l]]) => [k, l, (m, f) => f.cov.k === k]) },
    { g: 'Engagement', k: 'fu', l: 'Follow-ups', o: [['pending', 'Pending', (m, f) => f.pendingFU], ['overdue', 'Overdue', (m, f) => f.cov.k === 'overdue']] },
    { g: 'Products', k: 'cat', l: 'Purchased category (45 days)', o: D.categories.map((c) => [c.id, c.name, (m, f) => f.cats.includes(c.id)]) },
    { g: 'Products', k: 'brand', l: 'Purchased brand (45 days)', o: D.brands.map((b) => [b, b, (m, f) => f.brands.includes(b)]) },
    { g: 'Products', k: 'pbuy', l: 'Partnr buyer', o: [['yes', 'Partnr buyer', (m, f) => f.pBuyer], ['no', 'Non-buyer', (m, f) => !f.pBuyer]] },
    { g: 'Service', k: 'svc', l: 'Service', o: [['cmp', 'Open complaint', (m, f) => f.openCmp > 0], ['del', 'Delivery issue', (m, f) => f.delivery], ['ret', 'Return / cancellation', (m, f) => f.retCan], ['rec', 'Service recovery pending', (m, f) => f.recovery]] },
  ];
  const ADV_BY = Object.fromEntries(ADV.map((a) => [a.k, a]));
  const advLabel = (k, v) => { const a = ADV_BY[k]; if (!a) return v; const o = (a.o || []).find((x) => x[0] === v); return a.l + ': ' + (o ? o[1] : v); };
  function applyAdv(ms, adv) {
    const fx = facts(); const keys = Object.keys(adv || {}).filter((k) => ADV_BY[k] && (adv[k] || []).length);
    if (!keys.length) return ms;
    return ms.filter((m) => { const f = fx.get(m.id); return keys.every((k) => { const a = ADV_BY[k]; return adv[k].some((v) => (a.sel ? a.fn(m, f, v) : ((a.o.find((o) => o[0] === v) || [])[2] || (() => true))(m, f))); }); });
  }
  const searchStr = (m) => m.name + ' ' + m.id + ' ' + m.owner + ' ' + m.phone + ' ' + m.phone.replace(/\s/g, '') + ' ' + m.area + ' ' + P.storeName(m.store);
  function listRows(q, adv) {
    const fx = facts(); let ms = scopeMechs();
    if (q.kpi) ms = ms.filter((m) => KPI_BY[q.kpi].fn(fx.get(m.id)));
    if (q.opp) ms = ms.filter((m) => OPP_BY[q.opp].fn(fx.get(m.id)));
    if (q.ox && OX[q.ox]) ms = ms.filter((m) => OX[q.ox].fn(m, fx.get(m.id)));
    if (WX[q.ox]) ms = ms.filter((m) => WX[q.ox].fn(m, fx.get(m.id)));
    if (q.cov) ms = ms.filter((m) => fx.get(m.id).cov.k === q.cov);
    if (q.st) ms = ms.filter((m) => fx.get(m.id).status === q.st || m.life === q.st);
    if (q.case) { const c = caseById(q.case); const set = new Set(c ? c.mechs : []); ms = ms.filter((m) => set.has(m.id)); }
    if (q.mech) ms = ms.filter((m) => m.id === q.mech);
    if (q.own === 'assigned') ms = ms.filter((m) => m.se);
    return applyAdv(ms, adv || S.adv);
  }
  const hrefQ = (q, patch) => { const o = Object.assign({ tab: 'all' }, q, patch); delete o.reset; delete o.life; delete o.se; delete o.pool; Object.keys(o).forEach((k) => { if (o[k] == null) delete o[k]; }); return '#/mechanics' + P.qs(o); };

  function insight(q, rows) {
    if (!q.opp || !rows.length) return '';
    const fx = facts(); const cov = (k) => rows.filter((m) => fx.get(m.id).cov.k === k).length;
    const planned = cov('planned') + cov('actioned'), unpl = cov('notplanned') + cov('overdue'), blk = cov('blocked');
    const ses = P.uniq(rows.map((m) => m.se).filter(Boolean)).length;
    let t = '', cta = '';
    if (q.opp === 'reorder') { t = `${P.num(rows.length)} customers have gone past their usual reorder cycle. ${P.num(planned)} are already in a beat plan, task or were contacted; ${P.num(cov('notplanned'))} have nothing planned${cov('overdue') ? ` and ${P.num(cov('overdue'))} have an overdue action` : ''}${blk ? `; ${blk} are blocked by an open complaint` : ''}.`; if (unpl) cta = `<a class="btn sm" href="${hrefQ(q, { cov: 'notplanned' })}">Review ${P.num(cov('notplanned'))} unplanned</a>`; }
    if (q.opp === 'firstorder') { const kv = rows.filter((m) => m.kyc === 'Verified').length; t = `${P.num(rows.length)} customers have never ordered (${P.num(kv)} KYC-verified). ${P.num(planned)} have a visit, task or recent contact; ${P.num(cov('notplanned'))} have nothing planned.`; if (cov('notplanned')) cta = `<a class="btn sm" href="${hrefQ(q, { cov: 'notplanned' })}">Review ${P.num(cov('notplanned'))} unplanned</a>`; }
    if (q.opp === 'declining') { const vis = rows.filter((m) => m.lastVisitDays != null && m.lastVisitDays <= 7).length; t = `${P.num(rows.length)} previously regular customers are well past their usual cycle; ${P.num(vis)} were visited in the last 7 days without a new order — check pricing, stock and service before adding more visits.`; if (vis) cta = `<a class="btn sm" href="${hrefQ(q, { cov: 'actioned' })}">View affected customers</a>`; }
    if (q.opp === 'notcovered') { t = `${P.num(rows.length)} priority customers across ${ses} SEs have not been visited in ${P.cfg('coverage_cycle_days')}+ days and have nothing planned. Absence from today’s beat alone is not counted.`; cta = `<button class="btn sm" data-act="cxGroup" data-t="cx-all" data-g="se">Review by SE</button>`; }
    if (q.opp === 'partnr') { const sw = rows.filter((m) => m.opp === 'partnr_switch').length; t = `${P.num(sw)} buy another engine-oil brand with Partnr share under 15%; ${P.num(rows.length - sw)} miss a category most shops at their store buy. ${P.num(planned)} already have a plan or recent contact.`; }
    if (q.opp === 'pending') { const od = cov('overdue'); t = `${P.num(rows.length)} customers have an open task or scheduled follow-up; ${P.num(od)} are overdue.`; if (od) cta = `<a class="btn sm" href="${hrefQ(q, { cov: 'overdue' })}">Review ${P.num(od)} overdue</a>`; }
    if (!t || (!cta && !['partnr', 'notcovered'].includes(q.opp))) return '';
    return `<div class="ds-ai cx-ins" title="${esc('From beat plans, tasks, interactions and order records · ' + OPP_BY[q.opp].def())}">${sm('sparkle', 14)}<span>${esc(t).replace(/^([\d,]+)/, '<b>$1</b>')}</span>${cta}</div>`;
  }
  function oppSel(q) {
    const fx = facts(); const ms = scopeMechs(); const advN = Object.values(S.adv).reduce((a, v) => a + (v || []).length, 0);
    const opts = [['', 'Opportunities: All']].concat(OPP.map((o) => [o.id, o.l]));
    return `<label class="cx-tsel"><span class="sr">Opportunities</span><select class="inp" data-ch="cxOppSel" aria-label="Opportunities">${opts.map(([v, l]) => `<option value="${v}" ${(q.opp || '') === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label><label class="cx-tsel"><span class="sr">Status</span><select class="inp" data-ch="cxStSel" aria-label="Customer status">${[['', 'Status: All']].concat(Object.entries(STATUS).map(([k, v]) => [k, v[0]])).map(([v, l]) => `<option value="${v}" ${(q.st || '') === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
  }
  // 25 Nov user: no Advanced filters drawer (not approved); the list filters by opportunity and customer status only
  P.C.cxStSel = (v) => { const q = normQ(P.R).q; P.go(hrefQ(q, { st: v || null })); };
  P.C.cxOppSel = (v) => { const q = normQ(P.R).q; P.go(hrefQ(q, { opp: v || null, cov: null })); };
  function oppBar(q) {
    const fx = facts(); const ms = scopeMechs();
    const btn = (o) => { const hit = ms.filter((m) => o.fn(fx.get(m.id))); const n = hit.length; const hp = hit.filter((m) => fx.get(m.id).priority).length; const on = q.opp === o.id; return `<a class="cx-opp ${on ? 'on' : ''}" href="${hrefQ(q, { opp: on ? null : o.id, cov: null })}" title="${esc(o.def() + ' · ' + P.num(hp) + ' are priority customers (high potential or win-back); the list sorts by value, so they come first')}">${esc(o.l)}<span class="num">${P.num(n)}</span>${hp && hp < n ? `<span class="cx-opp-hp">${P.num(hp)} priority</span>` : ''}</a>`; };
    const more = OPP.slice(4); const moreOn = more.some((o) => o.id === q.opp);
    const advN = Object.values(S.adv).reduce((a, v) => a + (v || []).length, 0);
    return `<div class="cx-oppbar"><span class="cx-opp-l">Opportunities</span>${OPP.slice(0, 4).map(btn).join('')}
      <span style="position:relative" data-stop="1"><button class="cx-opp ${moreOn ? 'on' : ''}" data-act="pop" data-id="cx-oppmore">${moreOn ? esc(OPP_BY[q.opp].l) : 'More'} ${sm('down', 12)}</button>${P.S.pop === 'cx-oppmore' ? `<div class="pop">${more.map((o) => `<a class="opt ${q.opp === o.id ? 'sel' : ''}" href="${hrefQ(q, { opp: q.opp === o.id ? null : o.id, cov: null })}" style="text-decoration:none">${esc(o.l)}<span class="c">${P.num(ms.filter((m) => o.fn(fx.get(m.id))).length)}</span></a>`).join('')}</div>` : ''}</span>
      </div>`;
  }
  function activeChips(q) {
    const x = (l, href) => `<span class="chip">${esc(l)}<a href="${href}" aria-label="Remove filter" class="cx-chipx">${sm('x', 12)}</a></span>`;
    const c = [];
    if (q.kpi && q.kpi !== 'total') c.push(x(KPI_BY[q.kpi].l, hrefQ(q, { kpi: null })));
    if (q.opp) c.push(x('Opportunity: ' + OPP_BY[q.opp].l, hrefQ(q, { opp: null, cov: null })));
    if (WX[q.ox] || OX[q.ox]) c.push(x((WX[q.ox] || OX[q.ox]).l, hrefQ(q, { ox: null })));
    if (q.cov) c.push(x('Coverage: ' + COV[q.cov][0], hrefQ(q, { cov: null })));
    if (q.st) c.push(x('Status: ' + ((STATUS[q.st] || [])[0] || D.lifeLabels[q.st] || q.st), hrefQ(q, { st: null })));
    if (q.case) { const cs = caseById(q.case); c.push(x('Case: ' + (cs ? cs.title : 'no longer open in this scope'), hrefQ(q, { case: null }))); }
    if (q.mech) c.push(x('Customer: ' + ((D.mechById[q.mech] || {}).name || q.mech), hrefQ(q, { mech: null })));
    if (q.own === 'assigned') c.push(x('Assigned to an SE', hrefQ(q, { own: null })));
    Object.entries(S.adv).forEach(([k, vs]) => (vs || []).forEach((v) => c.push(`<span class="chip">${esc(advLabel(k, v))}<button data-act="cxAdvRm" data-k="${k}" data-v="${esc(v)}" aria-label="Remove filter">${sm('x', 12)}</button></span>`)));
    return c.length ? `<div class="fbar cx-chips">${c.join('')}<a class="linkbtn" href="#/mechanics?tab=all" data-act="cxClearList">Clear filters</a></div>` : '';
  }
  P.A.cxAdvRm = (d) => { S.adv[d.k] = (S.adv[d.k] || []).filter((v) => v !== d.v); if (!S.adv[d.k].length) delete S.adv[d.k]; P.resetPages(); };
  P.A.cxClearList = () => { S.adv = {}; if (P.S.t['cx-all']) { P.S.t['cx-all'].q = ''; P.S.t['cx-all'].sel = []; } P.go('#/mechanics?tab=all'); return false; };
  P.A.cxGroup = (d) => { const t = P.S.t[d.t]; if (t) { t.g = d.g; t.open = {}; } };

  function rowMenu(m, f, ctx) {
    const se = seOf(m); const inPlan = f.cov.beat;
    const it = [
      `<a class="opt" href="${P.L.mech(m.id)}">${sm('eye', 13)} View customer</a>`,
      se ? `<a class="opt" href="${P.L.se(se.id, 'mechanics')}">${sm('users', 13)} View SE</a>` : '',
      `<a class="opt" href="${P.L.mech(m.id)}?tab=history">${sm('receipt', 13)} View orders</a>`,
      `<a class="opt" href="${P.L.mech(m.id)}?tab=history">${sm('phone', 13)} View calls &amp; visits</a>`,
      '<div class="opt-sep" role="separator"></div>',
      se ? (inPlan ? `<a class="opt" href="${P.L.beat(se.id)}">${sm('route', 13)} Beat plan calendar</a>` : `<div class="opt" data-act="cxBeat" data-id="${m.id}">${sm('send', 13)} Ask SE to visit</div>`) : '',
      se ? `<div class="opt" data-act="cxBulk" data-k="task" data-ids="${m.id}">${sm('check', 13)} Assign follow-up</div>` : '',
      se ? `<div class="opt" data-act="nudge" data-se="${se.id}" data-text="${esc('About ' + m.name + ' (' + m.id + '): ' + f.next.l)}">${sm('send', 13)} Nudge SE</div>` : '',
      m.pendingTransfer ? `<div class="opt" data-act="drawer" data-n="cxTransfers" data-mech="${m.id}">${sm('clock', 13)} Transfer pending — view</div>` : needsRe(m) ? `<div class="opt" data-act="cxReOpen" data-ids="${m.id}">${sm('swap', 13)} Reassign SE</div>` : '',
      '<div class="opt-sep" role="separator"></div>',
      `<a class="opt" href="${P.L.mech(m.id)}?tab=profile">${sm('shield', 13)} Review ownership</a>`,
    ].filter(Boolean).join('');
    const open = P.S.pop === 'cxrow-' + m.id;
    return `<span class="cx-rm" data-stop="1"><button class="btn xs icon ghost" id="cxrb-${m.id}" data-act="pop" data-id="cxrow-${m.id}" aria-label="More actions" title="More actions">${sm('more', 14)}</button>${open ? `<div class="pop r cx-rowpop" data-for="cxrb-${m.id}">${it}</div>` : ''}</span>`;
  }
  const mechCell = (m) => `<div class="cx-mc">${P.av(m.owner, null, 'sm')}<div class="cx-mc-t"><a class="cx-mn" href="${P.L.mech(m.id)}">${esc(m.name)}</a><div class="muted xs">${esc(m.owner)}${m.pendingTransfer ? ' · ' + P.badge('Transfer pending', 'gold') : ''}</div></div></div>`;
  /* 2 Dec user (CM-68): customer book columns + key-customer tag. Sample basis for 90-day, MTD GMV and 30-day visits. */
  const g90 = (m) => Math.round((m.orders90 || 0) * (m.aov || 0));
  const gMtd = (m, fx) => Math.round(((fx.get(m.id) || {}).ordP || 0) * (m.aov || 0));
  const v30 = (m) => (m.lastVisitDays == null || m.lastVisitDays > 30 ? 0 : 1 + Math.floor(D.seeded('v30' + m.id)() * 4));
  /* 21 Dec user: "each customer has key customer. NO, only on some" · key = top 10% by average monthly GMV AND ordering often (4+ orders in 90 days) */
  let KEYCUT = null; const isKey = (m) => { if (KEYCUT == null) { const a = D.mechanics.map((x) => amg(x)).filter(Boolean).sort((x, y) => y - x); KEYCUT = a[Math.floor(a.length * 0.1)] || Infinity; } return amg(m) >= KEYCUT && (m.orders90 || 0) >= 4; };
  /* 21 Dec user: tier (platinum, gold, silver) from average monthly GMV · sample cut-offs until the client confirms the rule */
  let TCUT = null; const tierOf = (m) => { if (!TCUT) { const a = D.mechanics.map((x) => amg(x)).filter(Boolean).sort((x, y) => y - x); TCUT = [a[Math.floor(a.length * 0.1)], a[Math.floor(a.length * 0.4)]]; } const v = amg(m); return !v ? '' : v >= TCUT[0] ? 'Platinum' : v >= TCUT[1] ? 'Gold' : 'Silver'; };
  function dirCols(fx) {
    return [
      { k: 'name', l: 'Mechanic', lock: 1, r: mechCell, cls: 'wrap cx-cw' },
      { k: 'key', l: 'Account', v: (m) => (isKey(m) ? 0 : 1), r: (m) => (isKey(m) ? P.badge('Key customer', 'info') : '<span class="muted">Regular</span>') },
      { k: 'tier', l: 'Tier', v: (m) => ({ Platinum: 0, Gold: 1, Silver: 2 }[tierOf(m)] || (tierOf(m) ? 0 : 3)), r: (m) => { const t = tierOf(m); return t ? `<span class="cx-tier ${t.toLowerCase()}"><i></i>${t}</span>` : '<span class="muted">--</span>'; }, tip: 'By average monthly GMV: Platinum = top 10%, Gold = next 30%, Silver = the rest. -- = no order yet' }, /* 21 Dec user: tier column (sample rule) */ /* 3 Dec user: the Key customer tag is its own column so it no longer stretches the row */
      { k: 'store', l: 'Dark store', v: (m) => P.storeName(m.store), r: (m) => `${esc(P.storeName(m.store))}<div class="muted xs">${esc(m.area)}, ${esc((D.cityById[m.city] || {}).name || m.city)}${m.unmapped ? ' · not in DS mapping' : ''}</div>`, cls: 'wrap cx-dw' },
      { k: 'se', l: 'Assigned SE', v: (m) => (seOf(m) || { name: '~' }).name, r: (m) => (m.se ? P.who(m.se, false) : P.badge('Unassigned', 'warn')) },
      { k: 'status', l: 'Status', v: (m) => fx.get(m.id).status, r: (m) => statusB(fx.get(m.id)) },
      { k: 'last', l: 'Last order', v: (m) => (m.lastOrderDays == null ? 99999 : m.lastOrderDays), r: (m) => (m.lastOrderDays == null ? '<span class="muted">Never ordered</span>' : `${P.daysAgo(m.lastOrderDays)}<div class="muted xs">${dAgo(m.lastOrderDays)}</div>`) },
      { k: 'lastVisitDays', l: 'Last visit', v: (m) => (m.lastVisitDays == null ? 9999 : m.lastVisitDays), r: (m) => (m.lastVisitDays == null ? '<span class="muted">Never visited</span>' : `${P.daysAgo(m.lastVisitDays)}<div class="muted xs">${dAgo(m.lastVisitDays)}</div>`), tip: 'When an SE last visited this customer' },
      { k: 'amg', l: 'Avg. monthly GMV', v: (m) => amg(m), r: (m) => (amg(m) ? P.inr(amg(m)) : '<span class="muted">—</span>'), tip: 'Historical average monthly GMV (last 90 days, or lifetime ÷ 12)' },
      { k: 'g90', l: 'GMV (90 days)', num: 1, v: (m) => g90(m), r: (m) => (g90(m) ? P.inr(g90(m)) : '<span class="muted">—</span>'), tip: 'Retail GMV in the last 90 days' },
      { k: 'gmtd', l: 'GMV (MTD)', num: 1, v: (m) => gMtd(m, fx), r: (m) => (gMtd(m, fx) ? P.inr(gMtd(m, fx)) : '<span class="muted">—</span>'), tip: 'Retail GMV this month so far' },
      { k: 'ordM', l: 'Orders', num: 1, v: (m) => fx.get(m.id).ordP, r: (m) => P.num(fx.get(m.id).ordP || 0), tip: 'Orders in the selected period' },
      { k: 'v30', l: 'Visits (30 days)', num: 1, v: (m) => v30(m), r: (m) => P.num(v30(m)), tip: 'SE visits to this customer in the last 30 days' },
      { k: 'next', l: 'Next action', v: (m) => nextShort(m, fx.get(m.id)), r: (m) => { const l = nextShort(m, fx.get(m.id)); return `<span class="cx-na-t ${/No action|planned|Recently/.test(l) ? 'muted' : ''}">${esc(l)}</span>`; }, cls: 'wrap cx-nw' },
      { k: 'ordP', l: 'Orders in period', num: 1, hide: 1, v: (m) => fx.get(m.id).ordP, r: (m) => fx.get(m.id).ordP },
      { k: 'aov', l: 'AOV', num: 1, hide: 1, r: (m) => P.inr(m.aov) },
      { k: 'gmvLife', l: 'Lifetime GMV', num: 1, hide: 1, r: (m) => P.inr(m.gmvLife) },
      { k: 'kyc', l: 'KYC status', hide: 1 },
      { k: 'partnrShare', l: 'Partnr share', num: 1, hide: 1, r: (m) => P.pct(m.partnrShare) },
      { k: 'potVal', l: 'Customer potential', hide: 1, r: (m) => P.badge(m.potential, { High: 'pos', Medium: 'info', Low: '' }[m.potential]) + ` <span class="muted xs">${P.inr(m.potVal)}/mo ${P.illus('Estimate')}</span>` },
      { k: 'cmp', l: 'Open complaints', num: 1, hide: 1, v: (m) => fx.get(m.id).openCmp, r: (m) => fx.get(m.id).openCmp || '<span class="muted">0</span>' },
      { k: 'fu', l: 'Follow-up due', hide: 1, v: (m) => (m.followUp ? m.followUp.due : ''), r: (m) => (m.followUp ? P.badge(m.followUp.due, /Overdue/.test(m.followUp.due) ? 'crit' : 'info') : '<span class="muted">—</span>') },
      { k: 'regDaysAgo', l: 'Acquisition date', hide: 1, r: (m) => dAgo(m.regDaysAgo) },
      { k: 'more', l: '', nosort: 1, lock: 1, r: (m) => rowMenu(m, fx.get(m.id), 'all') },
    ];
  }
  function bulkFor(t, extra) {
    const st = P.S.t[t]; const sel = (st && st.sel || []).map((id) => D.mechById[id]).filter(Boolean);
    const anyA = sel.some((m) => m.se), anyU = sel.some((m) => !m.se);
    return [anyA && { l: 'Add to Beat Plans', act: 'cxBulkBeat', icon: 'route' }, anyA && { l: 'Assign Follow-up', act: 'cxBulkTask', icon: 'check' }, anyA && { l: 'Nudge SEs', act: 'cxBulkNudge', icon: 'send' }].concat(extra || []).filter(Boolean);
  }
  function selTools(t, rows) {
    const st = P.S.t[t]; if (!st || !st.sel.length) return '';
    const ids = st.q ? rows.filter((m) => searchStr(m).toLowerCase().includes(st.q.toLowerCase())).map((m) => m.id) : rows.map((m) => m.id);
    S.rows[t] = ids;
    return st.sel.length < ids.length ? `<button class="linkbtn" data-act="cxSelAll" data-t="${t}">Select all ${P.num(ids.length)} matching</button>` : `<span class="small b">All ${P.num(ids.length)} matching selected</span>`;
  }
  P.A.cxSelAll = (d) => { const ids = S.rows[d.t] || []; if (ids.length > 300 && !d.ok) { P.S.modal = { n: 'confirm', title: 'Select all ' + P.num(ids.length) + ' customers?', msg: 'Bulk actions will preview eligibility, duplicates and conflicts before anything changes.', ok: 'cxSelAll', okl: 'Select all', okargs: JSON.stringify({ t: d.t, ok: '1' }) }; return; } const st = P.S.t[d.t]; if (st) st.sel = ids.slice(); P.S.modal = null; };
  function allTab(R, q) {
    const fx = facts(); const rows = listRows(q);
    if (P.S.t['cx-all'] && P.S.t['cx-all'].s === 'avgGmv') P.S.t['cx-all'].s = 'amg';
    if (!P.S.t['cx-all']) P.S.t['cx-all'] = { s: 'last', d: 1, p: 0, q: '', sel: [], hid: null, ps: 25, g: null, open: {} };
    const conflict = q.kpi === 'never' && (q.opp === 'reorder' || q.opp === 'declining') ? P.err('These filters conflict: customers who never ordered cannot be due a reorder or declining. Remove one filter.', 'info') : '';
    const empty = q.opp ? { t: 'No matching opportunity', s: 'No customer in this scope matches “' + OPP_BY[q.opp].l + '”. Try a wider geography or remove other filters.' } : { t: 'No customers match these filters', s: 'Remove a filter or widen the geography.' };
    /* 21 Dec user: title, search and filters on one line; filter chips and notes sit under it */
    const under = activeChips(q) + conflict + insight(q, rows);
    return `<div class="cx-all"><div class="cx-cards">` +
      P.table({ id: 'cx-all', title: '<h2>All customers</h2>', rows, cols: dirCols(fx), select: true, noCols: true, noun: 'customers', pageSize: 25, search: searchStr, ph: 'Search mechanic, shop, phone or ID', sort: { k: 'gmvP', d: -1 },
        rowGo: (m) => P.L.mech(m.id), tools: selTools('cx-all', rows) + oppSel(q), bulk: bulkFor('cx-all'), empty }).replace('<div class="tscroll"', (x) => (under ? `<div class="cx-under">${under}</div>` : '') + x) + `</div></div>`;
  }
  P.A.cxAdvOpen = () => { S.advDraft = JSON.parse(JSON.stringify(S.adv)); P.S.drawer = { n: 'cxAdv' }; };
  P.A.cxAdvT = (d) => { const dr = S.advDraft = S.advDraft || {}; const a = dr[d.k] = dr[d.k] || []; const i = a.indexOf(d.v); if (i >= 0) a.splice(i, 1); else a.push(d.v); if (!a.length) delete dr[d.k]; };
  P.C.cxAdvSel = (v, el) => { const dr = S.advDraft = S.advDraft || {}; const k = el.dataset.k; if (v) dr[k] = [v]; else delete dr[k]; };
  P.A.cxAdvApply = () => { S.adv = S.advDraft || {}; S.advDraft = null; P.S.drawer = null; P.resetPages(); };
  P.A.cxAdvReset = () => { S.advDraft = {}; };
  P.A.cxAdvCancel = () => { S.advDraft = null; P.S.drawer = null; };
  P.drawers.cxAdv = () => {
    const dr = S.advDraft || (S.advDraft = JSON.parse(JSON.stringify(S.adv)));
    const q = normQ(P.R).q; const n = listRows(q, dr).length;
    const groups = P.uniq(ADV.map((a) => a.g));
    const f = P.S.f; const geoTag = (k, v, l) => `<button type="button" class="btn xs ${f[k].includes(v) ? 'dark' : ''}" data-act="ftoggle" data-k="${k}" data-v="${esc(v)}">${esc(l)}</button>`;
    // Geography (cluster, city, dark store) and SE live only in the filter row (one place, one pattern); this drawer holds the attribute filters
    const body = `<div class="note">${sm('info', 13)} Cluster, city, dark store and SE are in the filter row at the top of the page.</div>` +
      groups.map((g) => `<div class="fgrp"><div class="fgrp-h">${esc(g)}</div>${ADV.filter((a) => a.g === g).map((a) => `<div><div class="sec-t">${esc(a.l)}</div>${a.sel ? `<select class="inp" data-ch="cxAdvSel" data-k="${a.k}" aria-label="${esc(a.l)}"><option value="">Any</option>${a.sel().map(([v, l]) => `<option value="${esc(v)}" ${(dr[a.k] || []).includes(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>` : `<div class="tag-list">${a.o.map(([v, l]) => `<button type="button" class="btn xs ${(dr[a.k] || []).includes(v) ? 'dark' : ''}" data-act="cxAdvT" data-k="${a.k}" data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div>`}</div>`).join('')}</div>`).join('') +
      `<div class="note">${sm('info', 13)} Not in this prototype’s data, so not offered: acquisition source, visit frequency beyond 3 days of history, first-order date. Opportunity and coverage rules are settings ${P.illus()}.</div>`;
    return { title: 'Advanced filters', sub: 'Combine with geography, period and opportunity filters. Values within a group match any; groups combine.', body, foot: `<button class="btn" data-act="cxAdvReset">Reset</button><span class="sp"></span><span class="muted small">${P.num(n)} matching</span><button class="btn" data-act="cxAdvCancel">Cancel</button><button class="btn primary" data-act="cxAdvApply">Apply filters</button>` };
  };

  /* ================= TAB 3 · OPEN POOL ================= */
  const suggCache = { sig: null, m: {} };
  function suggest(m) {
    const sig = S.ver + '|' + P.cfg('spoc_capacity'); if (suggCache.sig !== sig) { suggCache.sig = sig; suggCache.m = {}; }
    if (suggCache.m[m.id]) return suggCache.m[m.id];
    facts(); const cap = +P.cfg('spoc_capacity');
    const avail = (s) => !['leave', 'absent'].includes(s.att.status);
    const score = (s) => s.mechs.length - 6 * Math.min(5, ((IDX.seArea[s.id] || {})[m.area] || 0));
    const same = D.ses.filter((s) => s.store === m.store && s.id !== m.se && avail(s) && s.mechs.length < cap).sort((a, b) => score(a) - score(b));
    let r = null;
    if (same[0]) { const s = same[0]; const ar = (IDX.seArea[s.id] || {})[m.area] || 0; r = { se: s, fit: 'Same dark store', why: `Same dark store · ${s.mechs.length} customers (${cap - s.mechs.length} below capacity)${ar ? ` · already covers ${ar} customers nearby` : ''} · ${P.ATT[s.att.status][0].toLowerCase()} today` }; }
    else { const s = D.ses.filter((x) => x.city === m.city && x.id !== m.se && avail(x) && x.mechs.length < cap).sort((a, b) => a.mechs.length - b.mechs.length)[0]; if (s) r = { se: s, fit: 'Same city · other store', why: `No same-store SE below capacity · ${P.storeName(s.store)} · ${s.mechs.length} customers · cross-store rules apply` }; }
    return (suggCache.m[m.id] = r);
  }
  const POOLF = [
    ['st', 'Status', Object.entries(STATUS).filter(([k]) => k !== 'closed').map(([k, [l]]) => [k, l]), (m, f, v) => f.status === v],
    ['kyc', 'KYC', ['Verified', 'KYC pending', 'Registered'].map((x) => [x, x]), (m, f, v) => m.kyc === v],
    ['last', 'Last order', [['30', 'Within 30 days'], ['90', '31–90 days'], ['old', 'Over 90 days'], ['never', 'Never']], (m, f, v) => (v === 'never' ? m.lastOrderDays == null : v === '30' ? m.lastOrderDays != null && m.lastOrderDays <= 30 : v === '90' ? m.lastOrderDays > 30 && m.lastOrderDays <= 90 : m.lastOrderDays > 90)],
    ['val', 'Value (90 d GMV)', [['hi', 'Over ₹20k'], ['mid', '₹5k–20k'], ['lo', 'Under ₹5k']], (m, f, v) => (v === 'hi' ? m.gmv90 > 20000 : v === 'mid' ? m.gmv90 >= 5000 && m.gmv90 <= 20000 : m.gmv90 < 5000)],
    ['days', 'Days unassigned', [['7', '7 days or less'], ['30', '8–30 days'], ['old', 'Over 30 days']], (m, f, v) => (v === '7' ? m.unassignedDays <= 7 : v === '30' ? m.unassignedDays > 7 && m.unassignedDays <= 30 : m.unassignedDays > 30)],
    ['prev', 'Previous SE', null, (m, f, v) => m.prevOwner === v],
    ['sug', 'Suggested SE', null, (m, f, v) => (suggest(m) || {}).se && suggest(m).se.id === v],
    ['astat', 'Assignment status', [['open', 'Unassigned'], ['pending', 'Pending approval']], (m, f, v) => (v === 'pending' ? !!m.pendingTransfer : !m.pendingTransfer)],
  ];
  /* ---------- Open Pool (16 Nov brief): the backend reassigns customers automatically; the CM only steps in on exceptions ---------- */
  // historical average monthly GMV: last 90 days when the customer bought recently, otherwise lifetime ÷ 12; 0 if they never bought
  const amg = (m) => (m.lastOrderDays == null ? 0 : m.gmv90 > 0 ? Math.round(m.gmv90 / 3) : m.gmvLife > 0 ? Math.round(m.gmvLife / 12) : 0);
  const EXC_WHY = ['No eligible SE with capacity at this dark store', 'Conflicting ownership records', 'Auto-assignment rejected: SE on long leave', 'Customer outside dark-store mapping'];
  // reassignment state, derived deterministically from the record: newly unassigned → in progress (automatic) → exception (needs the CM)
  const reState = (m) => {
    if (m._rs) return m._rs;
    const r = D.seeded('cx-rs' + m.id)();
    const exc = m.unmapped ? EXC_WHY[3] : m.unassignedDays > 3 && r < 0.14 ? EXC_WHY[Math.floor(r / 0.14 * 3) % 3] : null;
    m._rs = exc ? { k: 'exc', l: 'Reassignment exception', tone: 'crit', why: exc } : m.unassignedDays <= 3 ? { k: 'new', l: 'Newly unassigned', tone: 'info', why: 'Queued for automatic assignment' } : { k: 'prog', l: 'Reassignment in progress', tone: '', why: 'Sales ops system is matching an SE automatically' };
    return m._rs;
  };
  // priority = recent buying + historical GMV + time unassigned (shown as a breakdown, so it is explainable)
  const prio = (m) => {
    const parts = []; let s = 0; const g = amg(m);
    if (m.lastOrderDays != null && m.lastOrderDays <= 30) { s += 3; parts.push(`ordered ${m.lastOrderDays} d ago (+3)`); } else if (m.lastOrderDays != null && m.lastOrderDays <= 60) { s += 1; parts.push(`ordered ${m.lastOrderDays} d ago (+1)`); }
    if (g >= 5000) { s += 2; parts.push(`${P.inr(g)}/month (+2)`); } else if (g >= 2000) { s += 1; parts.push(`${P.inr(g)}/month (+1)`); }
    if (m.unassignedDays > 28) { s += 2; parts.push(`${m.unassignedDays} d unassigned (+2)`); } else if (m.unassignedDays > 14) { s += 1; parts.push(`${m.unassignedDays} d unassigned (+1)`); }
    const l = s >= 4 ? 'High' : s >= 2 ? 'Medium' : 'Low';
    return { l, s, why: `${l} · score ${s}: ${parts.join(' · ') || 'no recent buying, low GMV, recently unassigned'} (High 4+, Medium 2–3, Low 0–1)` };
  };
  const PRT = { High: 'crit', Medium: 'warn', Low: '' };
  const PKF = { tx: (m) => m.lastOrderDays != null && m.lastOrderDays <= 30, gmv: (m) => amg(m) > 0, never: (m) => m.lastOrderDays == null };
  function poolTab(R, q) {
    const fx = facts(); const all = scopeMechs().filter((m) => !m.se);
    // 25 Nov user (12 Nov client rule): the CM reassigns only a deactivated SE's customers; customers never given to an SE are assigned by sales ops (view only)
    const origin = ['new', 'prev'].includes(q.origin) ? q.origin : 'all'; const pk = PKF[q.pk] ? q.pk : null; const pr = ['High', 'Medium', 'Low'].includes(q.pr) ? q.pr : '';
    const aiSet = q.ai ? new Set(String(q.ai).split(',')) : null;
    const prevAll = all.filter((m) => m.poolOrigin === 'prev'), newAll = all.filter((m) => m.poolOrigin !== 'prev');
    let rows = origin === 'prev' ? prevAll.slice() : origin === 'new' ? newAll.slice() : all.slice();
    if (pk) rows = rows.filter(PKF[pk]);
    if (pr) rows = rows.filter((m) => prio(m).l === pr);
    if (q.rs) rows = rows.filter((m) => reState(m).k === q.rs);
    if (aiSet) rows = rows.filter((m) => aiSet.has(m.id));
    if (q.case) { const c = caseById(q.case); const set = new Set(c ? c.mechs : []); rows = rows.filter((m) => set.has(m.id)); }
    POOLF.forEach(([k, , , fn]) => { const v = S.poolF[k]; if (v && k !== 'astat') rows = rows.filter((m) => fn(m, fx.get(m.id), v)); });
    const ph = (patch) => '#/mechanics' + P.qs(Object.assign({ tab: 'pool', origin: origin === 'all' ? null : origin, pk, pr: pr || null, rs: q.rs || null }, patch));
    // KPI cards (same layout as the All Customers cards)
    const tx = all.filter(PKF.tx), ever = all.filter(PKF.gmv), nev = all.filter(PKF.never); const exposure = P.sum(ever, amg); const hv = all.filter((m) => amg(m) >= 5000); const aovAvg = ever.length ? Math.round(P.sum(ever, (m) => m.aov || 0) / ever.length) : 0;
    const scopeN = scopeMechs().length;
    // same card format as All Customers: % change + one short line. Pool counts compare with the pool when the selected period started;
    // a growing pool is bad (red); a higher order value is good (green) and is compared with all customers in scope
    const pw = win(); const pStart = pw.b + 1; const wasPool = (m) => (m.unassignedDays || 0) >= pStart && m.regDaysAgo >= pStart;
    const pchip = (c, p, upGood, tip) => { if (p == null) return '<span class="c5-chip">No comparison</span>'; if (!p) return `<span class="c5-chip ${c ? (upGood ? 'up' : 'dn') : ''}">${c ? '▲ up from 0' : 'No change'}</span>`; const ch = (c - p) / p; const flat = Math.abs(ch) < 0.005; const good = ch > 0 === !!upGood; return { h: `<span class="c5-chip ${flat ? '' : good ? 'up' : 'dn'}" title="${esc(tip || '')}">${flat ? '' : ch > 0 ? '▲ ' : '▼ '}${(Math.abs(ch) * 100).toFixed(1)}%</span>`, bad: !flat && !good }; };
    const kcard = (id, l, icon, v, ch, line, tip) => { const c = typeof ch === 'string' ? { h: ch, bad: false } : ch; return `<div class="cc5 c5-kpi cx-k6 cx-kstatic ${c.bad ? 'cx-kbad' : ''}" title="${esc(tip)}"><div class="c5-kh"><span>${l}</span><span class="c5-ic">${P.ic(icon)}</span></div><div class="c5-hero"><b class="num">${v}</b></div><div class="cx-k6-f"><span class="cx-k6-pc">${c.h}</span><span class="cx-k6-l" title="${esc(line)}">${line}</span></div></div>`; };
    const allP = all.filter(wasPool), hvP = hv.filter(wasPool), nevP = nev.filter(wasPool);
    const scopeEver = scopeMechs().filter((m) => !fx.get(m.id).never); const aovAll = scopeEver.length ? Math.round(P.sum(scopeEver, (m) => m.aov || 0) / scopeEver.length) : 0;
    const startL = { today: 'start of today', yday: 'start of yesterday', week: 'start of the week', mtd: '1 Nov', lm: '1 Oct' }[P.S.f.period] || 'the start of the period';
    const kpis = `<div class="cx-kpis cx-k6s cx-kpis4 cx-k1">
      ${kcard('all', 'Open pool', 'users', P.num(all.length), '', `${P.num(all.filter((m) => (m.unassignedDays || 0) > 7).length)} waiting over 7 days`, 'Every customer in this scope that has no SE right now')}
      ${kcard('prev', 'To reassign', 'swap', P.num(prevAll.length), '', prevAll.length ? `Oldest waiting ${P.num(Math.max(...prevAll.map((m) => m.unassignedDays || 0)))} days` : 'Nothing waiting', 'Customers whose SE was deactivated · you reassign them')}
      ${kcard('gmv', 'Monthly GMV at stake', 'rupee', P.inr(P.sum(prevAll, amg)), '', `${P.num(prevAll.filter((m) => amg(m) >= 5000).length)} high-value customers`, 'Historical average monthly GMV of the customers waiting for reassignment')}
      ${kcard('new', 'Waiting for sales ops', 'users', P.num(newAll.length), '', `${P.num(newAll.filter(PKF.tx).length)} already ordering`, 'New or organic customers not yet given to an SE · sales ops assigns them, no action for you')}
    </div>`;
    // 25 Nov user: the suggestion matters most · one suggested SE per deactivated SE's group (same rules as the reassign pop-up)
    const sugBy = {}; P.uniq(prevAll.map((m) => m.prevOwner)).forEach((o) => { const g = prevAll.filter((m) => m.prevOwner === o && !m.pendingTransfer); if (!g.length) return; const c = reCands(g); sugBy[o] = { g, s: c.sug[0] || null }; });
    const aiCard = (() => { const gs = Object.entries(sugBy).map(([o, x]) => ({ o, x, days: Math.max(...x.g.map((m) => m.unassignedDays || 0)), gmv: P.sum(x.g, amg) })).filter((y) => y.x.s).sort((a, b) => b.days - a.days || b.gmv - a.gmv);
      if (!gs.length) return ''; const y = gs[0]; const n = y.x.g.length; const sn = y.x.s.s.name;
      return `<div class="ds-ai cx-pai">${sm('sparkle', 14)}<span><b>${esc(y.o)}</b>'s ${n} customer${n === 1 ? '' : 's'} have waited <b>${y.days} days</b>. Reassign to <b>${esc(sn)}</b>, because ${esc(y.x.s.same ? 'they work in the same dark store' : 'they work in the same city')} and have room.${gs.length > 1 ? ` ${gs.length - 1} more SE${gs.length === 2 ? '' : 's'}' customers are waiting.` : ''}</span>${P.btn('Reassign', { act: 'cxReOpen', args: { ids: y.x.g.map((m) => m.id).join(',') }, cls: 'xs' })}</div>`; })();
    const cols = [
      { k: 'name', l: 'Customer', lock: 1, r: (m) => `<div class="cx-mc">${P.av(m.owner, null, 'sm')}<div class="cx-mc-t"><a class="cx-mn" href="${P.L.mech(m.id)}">${esc(m.name)}</a><div class="muted xs">${esc(m.owner)}</div></div></div>`, cls: 'wrap cx-cw' },
      { k: 'store', l: 'Dark store', v: (m) => P.storeName(m.store), r: (m) => `${esc(P.storeName(m.store))}<div class="muted xs">${esc(m.area)}, ${esc((D.cityById[m.city] || {}).name || m.city)}</div>`, cls: 'wrap cx-dw' },
      // 25 Nov user: an Open Pool customer is either waiting for reassignment (yours) or new (sales ops assigns) · not a lifecycle status
      { k: 'type', l: 'Type', v: (m) => (m.poolOrigin === 'prev' ? 0 : 1000) - prio(m).s, r: (m) => (m.poolOrigin === 'prev' ? P.badge('Needs reassignment', 'warn') : P.badge('New · sales ops assigns', 'info')) },
      { k: 'sug', l: 'Suggested SE', v: (m) => (m.poolOrigin === 'prev' && sugBy[m.prevOwner] && sugBy[m.prevOwner].s ? sugBy[m.prevOwner].s.s.name : '~'), r: (m) => { const x = m.poolOrigin === 'prev' && sugBy[m.prevOwner]; return x && x.s ? `<span title="${esc(x.s.why)}">${esc(x.s.s.name)}</span>` : '<span class="muted">Sales ops</span>'; } },
      { k: 'amg', l: 'Avg. monthly GMV', v: amg, r: (m) => (amg(m) ? P.inr(amg(m)) : '<span class="muted">—</span>'), tip: 'Historical average monthly GMV (last 90 days, or lifetime ÷ 12)' },
      { k: 'last', l: 'Last order', hide: 1, v: (m) => (m.lastOrderDays == null ? 99999 : m.lastOrderDays), r: (m) => (m.lastOrderDays == null ? '<span class="muted">Never ordered</span>' : P.daysAgo(m.lastOrderDays)) },
      { k: 'unassignedDays', l: 'Days unassigned', r: (m) => `${m.unassignedDays} d` },
      { k: 'prio', l: 'Priority', v: (m) => prio(m).s, r: (m) => { const p = prio(m); return `<span title="${esc(p.why)}">${P.badge(p.l, PRT[p.l])}</span>`; } },
      { k: 'act', l: 'Actions', nosort: 1, cls: 'cx-pact', r: (m) => m.pendingTransfer ? P.badge('Sent for approval', 'info') : m.poolOrigin === 'prev' ? P.btn('Reassign', { act: 'cxReOpen', args: { ids: m.id }, cls: 'xs' }) : `<a class="btn xs" href="${P.L.mech(m.id)}">View</a>`, _old: (m) => (reState(m).k === 'exc' ? `<button type="button" class="btn xs danger-o" data-act="drawer" data-n="cxPoolC" data-id="${m.id}" title="${esc(reState(m).why)}">Review</button>` : `<button type="button" class="btn xs" data-act="drawer" data-n="cxPoolC" data-id="${m.id}">View details</button>`) },
      { k: 'origin', l: 'Previous SE / origin', hide: 1, v: (m) => m.prevOwner || '~', r: (m) => (m.poolOrigin === 'prev' ? esc(m.prevOwner) : 'Never assigned') },
      { k: 'gmv90', l: 'GMV 90 d', num: 1, hide: 1, r: (m) => P.inr(m.gmv90) },
    ];
    // 25 Nov user: "All types" must show both kinds · default order alternates needs-reassignment and new customers, each by priority
    const mixR = {}; [prevAll, newAll].forEach((g, t) => g.slice().sort((a, b) => prio(b).s - prio(a).s).forEach((m, i) => { mixR[m.id] = i * 2 + t; }));
    cols.push({ k: 'mix', l: 'Mixed', hide: 1, v: (m) => (mixR[m.id] || 0), r: () => '' });
    if (P.S.t['cx-pool']) { P.S.t['cx-pool'].g = null; if (P.S.t['cx-pool'].s === 'prio' || (P.S.t['cx-pool'].s === 'type' && !P.S.t['cx-pool'].mixed)) { P.S.t['cx-pool'].s = 'mix'; P.S.t['cx-pool'].d = 1; P.S.t['cx-pool'].mixed = 1; } }
    if (!P.S.t['cx-pool']) P.S.t['cx-pool'] = { mixed: 1, s: 'mix', d: 1, p: 0, q: '', sel: [], hid: null, ps: 10, g: null, open: {} };
    const sel = (l, list, v, ch) => `<label class="cx-tsel"><span class="sr">${esc(l)}</span><select class="inp" ${ch} aria-label="${esc(l)}">${list.map(([x, t]) => `<option value="${esc(x)}" ${v === x ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
    const fsel = (k, any) => { const def = POOLF.find((x) => x[0] === k); return sel(def[1], [['', any]].concat(def[2]), S.poolF[k] || '', `data-ch="cxPoolF" data-k="${k}"`); };
    const cnt = (l) => all.filter((m) => prio(m).l === l).length;
    const tools = sel('Type', [['', 'All types'], ['prev', 'Needs reassignment'], ['new', 'New customers']], origin === 'all' ? '' : origin, 'data-ch="cxPoolQ" data-k="origin"') + sel('Priority', [['', 'All priorities'], ['High', `High · ${cnt('High')}`], ['Medium', `Medium · ${cnt('Medium')}`], ['Low', `Low · ${cnt('Low')}`]], pr, 'data-ch="cxPoolQ" data-k="pr"')
      
      + (Object.values(S.poolF).filter(Boolean).length ? '<button class="linkbtn" data-act="cxPoolClr">Clear</button>' : '');
    const chips = [aiSet && [`AI: ${aiSet.size} customers from the insight`, ph({ ai: null })], pk && [{ tx: 'Ordered in the last 30 days', gmv: 'Bought before (GMV exposure)', never: 'Never ordered' }[pk], ph({ pk: null })], q.case && [`Case: ${(caseById(q.case) || { title: 'no longer open' }).title}`, ph({ case: null })]].filter(Boolean);
    return `<div class="cx-pool">${kpis}${aiCard}
      ${chips.length ? `<div class="fbar cx-chips">${chips.map(([l, h]) => `<span class="chip">${esc(l)}<a href="${h}" class="cx-chipx" aria-label="Remove filter">${sm('x', 12)}</a></span>`).join('')}</div>` : ''}
      <div class="cx-cards">${P.table({ id: 'cx-pool', title: 'Open pool', rows, cols, select: true, noCols: true, noun: 'customers', pageSize: 10, search: searchStr, ph: 'Search customer, shop, phone or ID', sort: { k: 'mix', d: 1 }, rowGo: (m) => P.L.mech(m.id), tools: tools + selTools('cx-pool', rows),
        bulk: [{ l: 'Reassign selected', act: 'cxReOpen', icon: 'swap' }],
        empty: { t: 'No customers match', s: 'Change the type or priority filter.' } })}</div></div>`;
  }
  // AI: commercially important unassigned customers; routine automatic reassignment vs genuine exceptions
  function poolInsight(all) {
    const imp = all.filter((m) => prio(m).l === 'High'); if (!imp.length) return '';
    const exc = imp.filter((m) => reState(m).k === 'exc'); const tx = imp.filter(PKF.tx); const g = P.sum(imp, amg);
    const set = exc.length ? exc : imp; const why = exc.length ? Object.entries(P.groupBy(exc, (m) => reState(m).why)).sort((a, b) => b[1].length - a[1].length)[0][0] : '';
    const t = exc.length
      ? `<b>${P.num(exc.length)}</b> of <b>${P.num(imp.length)}</b> high-priority customers are stuck in reassignment (${esc(why.charAt(0).toLowerCase() + why.slice(1))}); the rest are auto-assigning.`
      : `All <b>${P.num(imp.length)}</b> high-priority customers are auto-assigning — no action needed.`;
    // same strip as All Customers: regular text, numbers in semibold, tertiary link CTA on the right
    return `<section class="cx-aid cx-aid-strip cx-pool-ai"><div class="cx-aid-h">${sm('sparkle', 16)}<div class="t">${t}</div><a class="linkbtn cx-aid-va" href="#/mechanics${P.qs({ tab: 'pool', ai: set.map((m) => m.id).join(',') })}">Review customers ${sm('right', 12)}</a></div></section>`;
  }
  P.C.cxPoolQ = (v, el) => { const R = P.R; const q = Object.assign({}, R.q, { tab: 'pool', [el.dataset.k]: v || null }); P.resetPages(); P.go('#/mechanics' + P.qs(q)); };
  P.drawers.cxPoolC = (d) => {
    const m = D.mechById[d.id]; const fx = facts(); const f = fx.get(m.id); const rs = reState(m); const p = prio(m); const exc = rs.k === 'exc';
    const ow = (m.ownership || []).slice(-3).reverse().map((o) => ({ t: o.date, h: `<b>${esc(o.from)}</b> → ${esc(o.to)} · ${esc(o.reason || '')}`, c: '' }));
    return {
      title: esc(m.name), sub: `${m.id} · ${esc(P.storeName(m.store))} · ${esc(m.area)}`,
      body: `<div class="row wrap">${statusB(f)}${P.badge(rs.l, rs.tone)}${P.badge('Priority: ' + p.l, PRT[p.l])}</div>
        ${exc ? `<div class="note warn">${sm('alert', 13)} <span><b>Needs you:</b> ${esc(rs.why)}. The automatic reassignment cannot finish without a decision.</span></div>` : `<div class="note">${sm('info', 13)} <span>${esc(rs.why)}. No action needed from you.</span></div>`}
        ${P.kvList([['Avg. monthly GMV', amg(m) ? P.inr(amg(m)) : 'Never ordered'], ['Last order', m.lastOrderDays == null ? 'Never ordered' : P.daysAgo(m.lastOrderDays)], ['Days unassigned', m.unassignedDays + ' days'], ['Previous SE / origin', m.poolOrigin === 'prev' ? `<b>${esc(m.prevOwner)}</b> · ${esc(m.poolReason)}` : `Never assigned · ${esc(m.poolReason || 'Added without an owner')}`], ['Reassignment state', `${esc(rs.l)} · ${esc(rs.why)}`], ['Why this priority', esc(p.why)], m.followUp ? ['Open follow-up', esc(m.followUp.due + ' · ' + m.followUp.note)] : null])}
        ${ow.length ? `<div><div class="sec-t">Ownership history</div>${P.timeline(ow)}</div>` : ''}`,
      foot: `<a class="btn" href="${P.L.mech(m.id)}">View customer</a><span class="sp"></span>${exc ? `<button class="btn" data-act="cxPoolEsc" data-id="${m.id}">${sm('up', 13)}Escalate to Sales ops</button><button class="btn primary" data-act="cxPoolRes" data-id="${m.id}">${sm('check', 13)}Mark reviewed</button>` : '<button class="btn" data-act="close" data-w="drawer">Close</button>'}`,
    };
  };
  P.A.cxPoolEsc = (d) => { const m = D.mechById[d.id]; m._rs = { k: 'prog', l: 'Reassignment in progress', tone: '', why: 'Escalated to Sales ops — they will assign an SE' }; P.log('Escalated reassignment exception for ' + m.id); P.S.drawer = null; P.toast('Escalated to Sales ops'); };
  P.A.cxPoolRes = (d) => { const m = D.mechById[d.id]; m._rs = { k: 'prog', l: 'Reassignment in progress', tone: '', why: 'Reviewed by you — automatic reassignment resumed' }; P.log('Reviewed reassignment exception for ' + m.id); P.S.drawer = null; P.toast('Marked reviewed · reassignment resumed'); };
  P.C.cxPoolF = (v, el) => { S.poolF[el.dataset.k] = v || ''; P.resetPages(); };
  P.C.cxPoolO = (v) => { const R = P.R; const q = Object.assign({}, R.q, { tab: 'pool', origin: v === 'all' ? null : v }); P.go('#/mechanics' + P.qs(q)); };
  P.A.cxPoolClr = () => { S.poolF = {}; P.resetPages(); };

  /* ================= Shared ownership operations (single source of truth: D.mechanics + SE portfolios) ================= */
  const now = () => 'Today ' + P.clock();
  function doMove(m, toId, o = {}) {
    const to = D.seById[toId]; if (!to) return false;
    const from = m.se ? D.seById[m.se] : null;
    if (from) from.mechs = from.mechs.filter((x) => x !== m.id);
    if (!to.mechs.includes(m.id)) to.mechs.push(m.id);
    const fromL = from ? from.name : m.prevOwner ? 'Open pool (previously ' + m.prevOwner + ')' : 'Open pool';
    if (o.entry) Object.assign(o.entry, { status: 'Completed', approvedBy: o.approvedBy || null, done: '10 Nov' });
    else m.ownership.push({ from: fromL, to: to.name, date: '10 Nov', reason: o.reason || 'Manager-initiated reassignment', note: o.note || '', eff: o.eff || 'Immediately', by: D.manager.name, status: 'Completed', approvedBy: o.approvedBy || null });
    let moved = 0;
    if (o.moveTasks !== false) D.tasks.forEach((t) => { if (t.mech === m.id && t.status !== 'Done' && t.se !== to.id) { t.se = to.id; t.movedFrom = from ? from.name : null; moved++; } });
    m.se = to.id; m.openPool = false; m.unassignedDays = null; m.pendingTransfer = null; // registered dark store intentionally unchanged
    S.ver++;
    P.log(`${from ? 'Reassigned' : 'Assigned'} ${m.name} (${m.id}) → ${to.name}${o.approvedBy ? ' · approved by ' + o.approvedBy : ''}${moved ? ' · ' + moved + ' open task(s) moved' : ''}`);
    return true;
  }
  const APPR_L = { nh: 'VP', vp: 'VP of Sales', unc: 'Approver not confirmed' };
  function submitTransfer(items, w) {
    const by = P.groupBy(items, (p) => p.who || 'Approver not confirmed');
    return Object.entries(by).map(([who, ps]) => {
      const to = D.seById[w.to]; const id = 'TR-' + (601 + D.transfers.length);
      const ap = { id: 'AP-' + (950 + D.approvals.length), kind: 'Mechanic reassignment', se: to.id, detail: `${ps.length} customer${ps.length > 1 ? 's' : ''} → ${to.name} (${P.storeName(to.store)}) · ${ps.some((p) => p.cross) ? 'cross-store' : 'within store'} · ${w.reason}`, at: 'just now', ageMin: 0, decision: who === 'Approver not confirmed' ? 'Unconfirmed' : who, status: 'Pending', note: (P.PERM[ps[0].key] || [])[1] || 'Approval rule not confirmed', transfer: id };
      D.approvals.unshift(ap);
      const tr = { id, mechs: ps.map((p) => p.m.id), from: Object.fromEntries(ps.map((p) => [p.m.id, p.m.se || null])), to: to.id, reason: w.reason, note: w.note, eff: w.eff, status: 'Pending', decision: who, perm: ps[0].key, by: D.manager.name, raisedBy: 'CM', at: now(), ageMin: 0, appr: ap.id, moveTasks: w.moveTasks, history: [{ at: now(), by: D.manager.name, note: 'Submitted for approval · ' + who }] };
      D.transfers.unshift(tr);
      ps.forEach((p) => { p.m.pendingTransfer = id; p.m.ownership.push({ from: p.m.se ? D.seById[p.m.se].name : 'Open pool', to: to.name, date: '10 Nov', reason: w.reason, note: w.note, eff: w.eff, by: D.manager.name, status: 'Pending approval', req: id }); });
      S.ver++; P.log(`Submitted transfer ${id}: ${ps.length} customer(s) → ${to.name} · awaiting ${who}`);
      return tr;
    });
  }
  function completeTransfer(t, by) {
    let n = 0;
    t.mechs.forEach((id) => { const m = D.mechById[id]; if (!m || m.pendingTransfer !== t.id) return; const e = m.ownership.find((o) => o.req === t.id); if (doMove(m, t.to, { reason: t.reason, eff: t.eff, moveTasks: t.moveTasks !== false, entry: e, approvedBy: by })) n++; });
    t.status = 'Completed'; t.history.push({ at: now(), by, note: 'Approved' }, { at: now(), by: 'System', note: `Completed · ${n} owner change(s) applied` });
    return n;
  }
  function closeTransfer(t, status, why, by) {
    t.mechs.forEach((id) => { const m = D.mechById[id]; if (!m || m.pendingTransfer !== t.id) return; m.pendingTransfer = null; const e = m.ownership.find((o) => o.req === t.id); if (e) { e.status = status; e.closeNote = why; } });
    t.status = status; t.history.push({ at: now(), by: by || D.manager.name, note: status + (why ? ' — ' + why : '') }); S.ver++;
  }
  function syncTransfers() {
    (D.transfers || []).forEach((t) => {
      if (t.status !== 'Pending' || !t.appr) return; const a = D.approvals.find((x) => x.id === t.appr); if (!a || a.status === 'Pending') return;
      if (a.status === 'Approved') completeTransfer(t, (a.decision || 'Approver') + ' (Needs attention)'); else closeTransfer(t, 'Rejected', 'Rejected in Needs attention', a.decision);
    });
  }

  /* ================= TAB · COVERAGE (Map | List, one shared selection: P.S.cxCov = [cluster, city, dark store]) ================= */
  function covTree(ms) {
    const fx = facts(); const w = win();
    const mk = (k, name, xs, lvl, key) => { const n = { k, name, lvl, key, ms: xs, total: xs.length, tx: 0, txPrev: 0, inactive: 0, never: 0, beat: 0, ses: new Set() };
      xs.forEach((m) => { const f = fx.get(m.id); if (f.tx) n.tx++; if (f.txPrev) n.txPrev++; if (f.inactive) n.inactive++; if (f.never) n.never++; if (IDX.beat[m.id]) n.beat++; if (m.se) n.ses.add(m.se); });
      n.pen = n.tx / Math.max(1, n.total); n.chg = w.hasPrev && n.txPrev ? (n.tx - n.txPrev) / n.txPrev : null; return n; };
    const byPen = (a, b) => a.pen - b.pen || b.total - a.total; // weakest coverage first
    return Object.entries(P.groupBy(ms, (m) => m.cluster)).map(([cl, cms]) => { const c = mk(cl, gName('cluster', cl), cms, 'cluster', cl);
      c.kids = Object.entries(P.groupBy(cms, (m) => m.city)).map(([ci, ims]) => { const t = mk(ci, gName('city', ci), ims, 'city', ci);
        t.kids = Object.entries(P.groupBy(ims, (m) => m.store)).map(([sid, sms]) => mk(sid, gName('store', sid), sms, 'store', sid)).sort(byPen); return t; }).sort(byPen);
      return c; }).sort(byPen);
  }
  function coverageTab(R, q) {
    const view = q.view === 'list' ? 'list' : q.view === 'map' ? 'map' : S.covView || 'map'; S.covView = view;
    const ms = scopeMechs();
    const tog = `<div class="seg cx-covseg" role="tablist" aria-label="Coverage view">${[['map', 'Map', 'pin'], ['list', 'List', 'list']].map(([k, l, ic]) => `<a role="tab" aria-selected="${view === k}" class="${view === k ? 'on' : ''}" href="#/mechanics?tab=coverage&view=${k}">${sm(ic, 13)}${l}</a>`).join('')}</div>`;
    const sel = P.S.cxCov || [];
    const crumbs = [['All clusters', []]].concat(sel.map((k, i) => [i === 0 ? gName('cluster', k) : i === 1 ? gName('city', k) : gName('store', k), sel.slice(0, i + 1)]));
    const crumb = `<nav class="cx-covcrumb" aria-label="Selected geography">${crumbs.map(([l, p], i) => (i < crumbs.length - 1 ? `<button type="button" class="linkbtn" data-act="cxCovSel" data-p="${esc(p.join('>'))}">${esc(l)}</button><span>›</span>` : `<b>${esc(l)}</b>`)).join('')}</nav>`;
    const head = `<div class="cx-covhd">${tog}${crumb}<span class="sp"></span><span class="muted small">Shared selection · switch views to keep your place</span></div>`;
    if (!ms.length) return head + P.empty('No customers under the selected geography', 'Change the cluster, city or dark store filters.', 'pin');
    if (view === 'map') {
      const real = window.L && window.PGEO;
      return head + (real ? `<section class="card cx-geo cx-geo-full cx-cov-map"><div id="cx-lmap-slot" class="cx-lmap-slot"></div></section>` : geoSection(ms));
    }
    const tree = covTree(ms); const w = win();
    const open = (n, depth) => sel[depth] === n.k && sel.slice(0, depth).every((x, i) => x === sel[i]);
    const row = (n, depth, parents) => {
      const p = parents.concat(n.k); const isSel = p.join('>') === sel.join('>'); const exp = n.kids && open(n, depth);
      const chg = n.chg == null ? '<span class="muted">—</span>' : `<span class="${Math.abs(n.chg) < 0.02 ? 'muted' : n.chg > 0 ? 'pos' : 'neg'}">${n.chg > 0 ? '+' : ''}${P.pct(n.chg)}</span>`;
      const name = n.kids ? `<button type="button" class="cx-covtg" data-act="cxCovSel" data-p="${esc((exp ? parents : p).join('>'))}" aria-expanded="${!!exp}"><span class="cx-covchev ${exp ? 'on' : ''}">${P.ic('down')}</span><b>${esc(n.name)}</b><small>${n.kids.length} ${n.lvl === 'cluster' ? 'cities' : 'dark stores'}</small></button>`
        : `<button type="button" class="cx-covtg leaf" data-act="cxCovSel" data-p="${esc(p.join('>'))}"><b>${esc(n.name)}</b></button>`;
      let h = `<tr class="cx-covr d${depth} ${isSel ? 'sel' : ''}"><td style="padding-left:${12 + depth * 22}px">${name}</td>
        <td class="num">${P.num(n.total)}</td><td class="num">${P.num(n.tx)}</td><td class="num">${P.num(n.inactive)}</td><td class="num">${P.num(n.never)}</td>
        <td class="num"><div class="cx-covpen"><span class="cx-covbar"><i style="width:${Math.round(n.pen * 100)}%"></i></span><b>${P.pct(n.pen)}</b></div></td><td class="num">${chg}</td>
        <td class="num">${P.num(n.ses.size)}</td><td class="num">${P.num(n.beat)}<small class="muted"> · ${P.pct(n.beat / Math.max(1, n.total))}</small></td>
        <td><a class="btn xs" href="${gHref(n.lvl, n.key)}">View customers</a></td></tr>`;
      if (exp) h += n.kids.map((c) => row(c, depth + 1, p)).join('');
      return h;
    };
    const table = `<section class="card cx-covlist"><div class="ch"><div><h2>Coverage by geography</h2><div class="sub">Weakest coverage first · ${esc(P.per().label)} · open a cluster, then a city, to see its dark stores</div></div></div>
      <div class="tw"><table class="tbl cx-covt"><thead><tr><th>Cluster / City / Dark store</th><th class="num">Customers</th><th class="num">Transacting</th><th class="num">Inactive 60+ d</th><th class="num">Never ordered</th><th class="num">% transacting</th><th class="num" title="Change in transacting customers ${esc(w.hasPrev ? P.per().cmpL : '')}">Change</th><th class="num">SEs</th><th class="num" title="Customers in today's beat plans">In beat plan</th><th></th></tr></thead>
      <tbody>${tree.map((n) => row(n, 0, [])).join('')}</tbody></table></div></section>`;
    return head + table;
  }
  P.A.cxCovSel = (d) => { P.S.cxCov = d.p ? String(d.p).split('>') : []; };

  /* ================= TAB · REASSIGNMENTS (customers whose SE left · grouped by previous SE) ================= */
  S.reSel = S.reSel || []; S.reExp = S.reExp || {};
  function reassignTab(R, q) {
    const fx = facts(); const all = scopeMechs().filter(needsRe);
    const qq = (S.reQ || '').toLowerCase().trim();
    const rows = qq ? all.filter((m) => (m.name + ' ' + m.id + ' ' + m.prevOwner + ' ' + m.area + ' ' + P.storeName(m.store)).toLowerCase().includes(qq)) : all;
    const groups = Object.entries(P.groupBy(rows, (m) => m.prevOwner || 'Unknown SE')).map(([nm, xs]) => ({ nm, xs: xs.sort((a, b) => (a.lastOrderDays == null ? 999 : a.lastOrderDays) - (b.lastOrderDays == null ? 999 : b.lastOrderDays)) }))
      .sort((a, b) => b.xs.length - a.xs.length);
    const sel = new Set(S.reSel.filter((id) => all.some((m) => m.id === id))); S.reSel = [...sel];
    const recent = all.filter((m) => m.lastOrderDays != null && m.lastOrderDays <= 30).length;
    const kpis = `<div class="cx-psum">
      <div class="cx-pst"><span class="sv num">${P.num(all.length)}</span><span class="sl">Customers to reassign</span></div>
      <div class="cx-pst"><span class="sv num">${P.num(P.uniq(all.map((m) => m.prevOwner)).length)}</span><span class="sl">Previous SEs</span></div>
      <div class="cx-pst"><span class="sv num">${P.num(recent)}</span><span class="sl">Ordered in the last 30 days</span></div></div>`;
    const note = `<div class="note">${sm('info', 12)} These customers lost their SE (departure, restructuring or a removed mapping). You can reassign them one by one or in bulk. Customers who already have an SE cannot be moved at CM level, and never-assigned customers in the Open Pool are assigned by Sales ops.</div>`;
    const bar = `<div class="cx-rebar tbar"><label class="tsearch">${P.ic('search')}<span class="sr">Search</span><input id="cx-req" data-in="cxReQ" value="${esc(S.reQ || '')}" placeholder="Search customer, ID, dark store or previous SE"></label><span class="sp"></span>
      ${sel.size ? `<span class="small"><b>${sel.size}</b> selected</span><button class="btn sm" data-act="cxReClr">Clear</button><button class="btn sm primary" data-act="cxReOpen" data-ids="${[...sel].join(',')}">${sm('swap', 13)}Reassign selected</button>` : ''}</div>`;
    const lim = 8;
    const card = (g) => {
      const allOn = g.xs.every((m) => sel.has(m.id)); const some = g.xs.some((m) => sel.has(m.id));
      const tx = g.xs.filter((m) => m.lastOrderDays != null && m.lastOrderDays <= 30).length;
      const why = P.uniq(g.xs.map((m) => m.poolReason).filter(Boolean)).join(' · ');
      const stores = P.uniq(g.xs.map((m) => P.storeName(m.store)));
      const shown = S.reExp[g.nm] ? g.xs : g.xs.slice(0, lim);
      const first = g.nm.split(' ')[0];
      return `<section class="card cx-reg"><div class="cx-regh">
          <label class="cx-chk" title="Select all of ${esc(first)}'s customers"><input type="checkbox" data-act="cxReTogG" data-g="${esc(g.nm)}" ${allOn ? 'checked' : ''} ${!allOn && some ? 'data-mixed="1"' : ''} aria-label="Select all of ${esc(g.nm)}'s customers"></label>
          ${P.av(g.nm, null, 'sm')}<div class="cx-regt"><b>${esc(first)}'s customers <span class="muted num">· ${g.xs.length}</span></b><small>Previously with ${esc(g.nm)} · ${esc(why || 'SE removed')} · ${esc(stores.slice(0, 2).join(', '))}${stores.length > 2 ? ' +' + (stores.length - 2) : ''} · ${tx} ordered in the last 30 days</small></div>
          <span class="sp"></span><button class="btn sm primary" data-act="cxReOpen" data-ids="${g.xs.map((m) => m.id).join(',')}">${sm('swap', 13)}Reassign all ${g.xs.length}</button></div>
        <div class="cx-relist">${shown.map((m) => `<div class="cx-rer ${sel.has(m.id) ? 'on' : ''}">
            <label class="cx-chk"><input type="checkbox" data-act="cxReTog" data-id="${m.id}" ${sel.has(m.id) ? 'checked' : ''} aria-label="Select ${esc(m.name)}"></label>
            <a class="cx-rer-t" href="${P.L.mech(m.id)}"><b>${esc(m.name)}</b><small>${esc(m.id)} · ${esc(m.area)} · ${esc(P.storeName(m.store))}</small></a>
            <span class="cx-rer-c">${m.lastOrderDays == null ? '<span class="muted">Never ordered</span>' : 'Last order ' + P.daysAgo(m.lastOrderDays)}</span>
            <span class="cx-rer-c ${m.unassignedDays > +P.cfg('unassigned_sla_days') ? 'neg b' : 'muted'}">${m.unassignedDays} d without SE</span>
            <button class="btn xs" data-act="cxReOpen" data-ids="${m.id}">Reassign</button></div>`).join('')}
          ${g.xs.length > lim ? `<button class="linkbtn cx-remore" data-act="cxReExp" data-g="${esc(g.nm)}">${S.reExp[g.nm] ? 'Show fewer' : 'Show all ' + g.xs.length}</button>` : ''}</div></section>`;
    };
    return `<div class="cx-re">${kpis}${note}${bar}${groups.length ? groups.map(card).join('') : P.empty(all.length ? 'No customers match the search' : 'Nothing to reassign', all.length ? 'Try another name or dark store.' : 'Every customer who lost an SE has been reassigned.', 'check')}</div>`;
  }
  P.I.cxReQ = (v) => { S.reQ = v; };
  P.A.cxReTog = (d) => { const i = S.reSel.indexOf(d.id); if (i < 0) S.reSel.push(d.id); else S.reSel.splice(i, 1); };
  P.A.cxReTogG = (d) => { const ids = scopeMechs().filter((m) => needsRe(m) && (m.prevOwner || 'Unknown SE') === d.g).map((m) => m.id); const allOn = ids.every((id) => S.reSel.includes(id));
    S.reSel = allOn ? S.reSel.filter((id) => !ids.includes(id)) : P.uniq(S.reSel.concat(ids)); };
  P.A.cxReClr = () => { S.reSel = []; };
  P.A.cxReExp = (d) => { S.reExp[d.g] = !S.reExp[d.g]; };

  /* Reassign picker: AI-suggested SEs (same dark store / nearby to the previous SE) + every SE in scope */
  function reCands(ms) {
    facts(); const cap = +P.cfg('spoc_capacity');
    const stores = P.groupBy(ms, (m) => m.store); const store = Object.entries(stores).sort((a, b) => b[1].length - a[1].length)[0][0];
    const cities = new Set(ms.map((m) => m.city)); const areas = P.uniq(ms.map((m) => m.area));
    const prev = D.ses.find((s) => s.name === ms[0].prevOwner);
    const avail = (s) => !['leave', 'absent'].includes(s.att.status);
    const ov = (s) => areas.reduce((a, ar) => a + ((IDX.seArea[s.id] || {})[ar] || 0), 0);
    const all = D.ses.filter((s) => P.geoOK(s)).map((s) => ({ s, ov: ov(s), load: s.mechs.length, room: cap - s.mechs.length, same: s.store === store, city: cities.has(s.city), avail: avail(s) }));
    const sug = all.filter((c) => c.avail && c.room > 0 && (c.same || (c.city && c.ov)))
      .sort((a, b) => ((b.room >= ms.length) - (a.room >= ms.length)) || (b.same - a.same) || (b.ov - a.ov) || (a.load - b.load)).slice(0, 3)
      .map((c) => Object.assign(c, { why: [c.same ? 'Same dark store as ' + (ms[0].prevOwner || 'the previous SE').split(' ')[0] : 'Same city · ' + P.storeName(c.s.store), c.ov ? `already covers ${c.ov} customers nearby` : 'works nearby', `${c.room} below capacity`].join(' · ') }));
    return { sug, all: all.sort((a, b) => (b.same - a.same) || (b.city - a.city) || a.s.name.localeCompare(b.s.name)), store, prev, cap };
  }
  P.A.cxReOpen = (d) => { const ids = P.uniq(P.list(d.ids)).filter((id) => D.mechById[id] && needsRe(D.mechById[id]));
    if (!ids.length) { P.toast('Only customers who lost their SE can be reassigned at CM level', { err: 1 }); return; }
    const c = reCands(ids.map((id) => D.mechById[id])); S.re = { ids, to: c.sug[0] ? c.sug[0].s.id : null, q: '' }; P.S.modal = { n: 'cxRe' }; P.S.pop = null; };
  P.A.cxReTo = (d) => { if (S.re) S.re.to = d.id; };
  P.I.cxReSQ = (v) => { if (S.re) S.re.q = v; };
  P.C.cxReWhy = (v) => { if (S.re) S.re.why = v; };
  P.I.cxReNote = (v) => { if (S.re) S.re.note = v; };
  const RE_WHY = ['SE deactivated · same dark store', 'Closest SE with room', 'Knows these customers', 'Workload balancing', 'Other'];
  P.modals.cxRe = () => {
    const r = S.re; if (!r) return { title: 'Nothing selected', body: P.empty('No customers selected', '', 'swap') };
    const ms = r.ids.map((id) => D.mechById[id]).filter(Boolean); const c = reCands(ms); const prevs = P.uniq(ms.map((m) => m.prevOwner));
    // 25 Nov user: one step · AI suggests two SEs, every other SE listed right below (no extra click), no radio buttons, a reason, then send for approval
    const sug = c.sug.slice(0, 2); const sugIds = new Set(sug.map((x) => x.s.id));
    const reasons = (x) => [x.same ? 'Same dark store' : 'Same city', x.ov ? `covers ${x.ov} nearby` : null, `room for ${Math.max(0, x.room)}`].filter(Boolean).join(' · ');
    const CHK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    const row = (x, tag, why) => `<button type="button" class="cx-rm3-r ${r.to === x.s.id ? 'on' : ''} ${!x.avail ? 'dim' : ''}" data-act="cxReTo" data-id="${x.s.id}" aria-pressed="${r.to === x.s.id}">
        ${P.av(x.s.name, x.s.photo, 'sm')}<span class="cx-rm3-t"><b>${esc(x.s.name)}${tag ? `<em>${tag}</em>` : ''}</b><small>${esc(why ? reasons(x) : `${P.storeName(x.s.store)} · ${x.load} of ${c.cap} customers`)}</small></span>
        <span class="cx-rm3-s">${x.room < ms.length ? P.badge(x.room <= 0 ? 'At capacity' : 'Over capacity after', 'warn') : ''}${!x.avail ? P.badge(P.ATT[x.s.att.status][0], 'out') : ''}</span><span class="cx-rm3-k">${CHK}</span></button>`;
    const qq = (r.q || '').toLowerCase();
    const list = c.all.filter((x) => !sugIds.has(x.s.id) && (!qq || (x.s.name + ' ' + P.storeName(x.s.store)).toLowerCase().includes(qq)));
    const to = D.seById[r.to]; const names = ms.map((m) => m.name);
    const body = `<div class="cx-rm3">
      <div class="cx-rm3-h"><span>${P.num(ms.length)} customer${ms.length > 1 ? 's' : ''} of <b>${esc(prevs.join(', '))}</b> (deactivated) · ${esc(P.storeName(c.store))}</span><span class="cx-rm3-cs" title="${esc(names.join(', '))}">${names.slice(0, 3).map((n) => `<i>${esc(n)}</i>`).join('')}${names.length > 3 ? `<i>+${names.length - 3}</i>` : ''}</span></div>
      ${sug.length ? `<div class="ds-ai cx-rm3-ai"><div class="cx-rm3-l">${sm('sparkle', 13)} Suggested by AI</div><div class="cx-rm3-g">${sug.map((x, k) => row(x, k === 0 ? 'Best fit' : '', 1)).join('')}</div></div>` : ''}
      <div class="cx-rm3-lh"><span>All SEs</span><label class="cx-rm3-q">${P.ic('search')}<input id="cx-resq" data-in="cxReSQ" value="${esc(r.q || '')}" placeholder="Search SE or dark store" aria-label="Search SEs"></label></div>
      <div class="cx-rm3-all">${list.map((x) => row(x, '', 0)).join('') || '<div class="muted small cx-rm3-0">No SE matches</div>'}</div>
      <div class="cx-rm3-w"><label><span>Reason</span><select class="inp" data-ch="cxReWhy" aria-label="Reason for reassignment"><option value="">Choose a reason</option>${RE_WHY.map((w) => `<option ${r.why === w ? 'selected' : ''}>${esc(w)}</option>`).join('')}</select></label>${r.why === 'Other' ? `<input class="inp" data-in="cxReNote" value="${esc(r.note || '')}" placeholder="Add a short reason" aria-label="Reason details">` : ''}</div></div>`;
    const ok = to && r.why && (r.why !== 'Other' || (r.note || '').trim());
    return { title: 'Reassign ' + (ms.length > 1 ? P.num(ms.length) + ' customers' : esc(ms[0].name)), body, cls: 'cx-rm3-m',
      foot: `<span class="sp"></span><button class="btn primary" data-act="cxReGo" ${ok ? '' : 'disabled'}>${to ? `Send for approval · ${esc(to.name.split(' ')[0])}` : 'Send for approval'}</button>` };
  };
  P.A.cxReGo = () => { const r = S.re; if (!r || !r.to || !r.why) return; const to = D.seById[r.to];
    const items = r.ids.map((id) => D.mechById[id]).filter((m) => m && needsRe(m) && !m.pendingTransfer).map((m) => ({ m, who: 'VP', key: 'mech.reassign.store', cross: m.store !== to.store }));
    if (!items.length) { P.toast('These customers already have a pending request', { err: 1 }); return; }
    submitTransfer(items, { to: r.to, reason: r.why === 'Other' ? (r.note || 'Other') : r.why, note: r.note || '', eff: 'On approval', moveTasks: true });
    S.reSel = S.reSel.filter((id) => !r.ids.includes(id)); S.re = null; P.S.modal = null; P.toast(`Request sent: ${P.num(items.length)} customer${items.length > 1 ? 's' : ''} to ${to.name} · awaiting VP`, { icon: 'check' }); };

  /* ================= Assign SE / Reassign-Transfer wizard (5 steps) ================= */
  const REASONS = ['SE departure', 'Territory change', 'Workload balancing', 'Mechanic relocation', 'Customer request', 'Relationship/service issue', 'Manager-initiated reassignment', 'Open Pool assignment', 'Other'];
  P.A.cxWizOpen = (d) => {
    const raw = P.list(d.ids); const ids = P.uniq(raw); const ms = ids.map((id) => D.mechById[id]).filter(Boolean);
    if (!ms.length) { P.toast('Select at least one customer', { err: 1 }); return; }
    facts();
    const mode = ms.every((m) => !m.se) ? 'assign' : 'transfer';
    const s0 = suggest(ms[0]);
    S.wiz = { ids, dups: raw.length - ids.length, mode, step: 1, to: d.to || (s0 && s0.se && s0.se.id !== ms[0].se ? s0.se.id : null), q: '', all: false, reason: d.reason || (mode === 'assign' ? (ms[0].poolReason === 'SE departure' ? 'SE departure' : 'Open Pool assignment') : 'Manager-initiated reassignment'), note: '', eff: 'Immediately', moveTasks: true, snap: Object.fromEntries(ms.map((m) => [m.id, m.se || null])), t: d.t || '', tr: d.tr || '', res: null };
    P.S.modal = { n: 'cxWiz' }; P.S.drawer = null;
  };
  P.A.cxBulkAssign = (d) => P.A.cxWizOpen({ ids: d.ids, t: d.t });
  function planMoves(w) {
    const to = D.seById[w.to];
    return w.ids.map((id) => {
      const m = D.mechById[id]; if (!m) return { id, skip: 'No longer in your scope' };
      if (m.pendingTransfer) return { m, skip: 'Already has a pending transfer request' };
      if ((w.snap[id] || null) !== (m.se || null)) return { m, skip: 'Ownership changed since you opened this (another user)' };
      if (!to) return { m, skip: 'No receiving SE' };
      if (m.se === w.to) return { m, skip: 'Already owned by ' + to.name };
      const cross = m.store !== to.store; const key = cross ? 'mech.reassign.cross' : 'mech.reassign.store'; const p = P.PERM[key] || ['unc', 'Not confirmed'];
      const tk = (IDX.task[m.id] || []); const bv = IDX.beat[m.id];
      return { m, cross, key, appr: p[0] !== 'direct', who: p[0] === 'direct' ? null : APPR_L[p[0]] || 'Approver not confirmed', tasks: tk.length, overdue: tk.filter((t) => /Overdue/.test(t.due)).length + (m.followUp && /Overdue/.test(m.followUp.due) ? 1 : 0), fu: !!m.followUp, beat: bv && (bv.v.status === 'planned' || bv.v.status === 'inprogress') ? bv : null };
    });
  }
  function candidates(w) {
    const ms = w.ids.map((id) => D.mechById[id]).filter(Boolean); const cities = P.uniq(ms.map((m) => m.city)); const stores = P.uniq(ms.map((m) => m.store));
    const cur = new Set(ms.map((m) => m.se).filter(Boolean)); const sug = suggest(ms[0]); const cap = +P.cfg('spoc_capacity'); const q = (w.q || '').toLowerCase();
    return D.ses.filter((s) => (w.all || cities.includes(s.city)) && (!q || (s.name + ' ' + s.id + ' ' + P.storeName(s.store)).toLowerCase().includes(q))).map((s) => {
      const fit = stores.includes(s.store) ? 0 : cities.includes(s.city) ? 1 : 2; const off = ['leave', 'absent'].includes(s.att.status);
      const areaN = ms.reduce((a, m) => a + ((IDX.seArea[s.id] || {})[m.area] || 0), 0);
      return { s, fit, fitL: ['Same dark store', 'Same city · other store', 'Different city'][fit], off, cur: cur.has(s.id), sug: sug && sug.se && sug.se.id === s.id, load: s.mechs.length, after: s.mechs.length + ms.length, cap, beat: (D.beats[s.id] || { visits: [] }).visits.filter((v) => v.status === 'planned').length, areaN };
    }).sort((a, b) => (b.sug - a.sug) || a.fit - b.fit || (a.off - b.off) || a.load - b.load).slice(0, 40);
  }
  P.modals.cxWiz = () => {
    const w = S.wiz; if (!w) return { title: 'Nothing selected', body: P.empty('No customers selected', '', 'userplus') };
    facts();
    const ms = w.ids.map((id) => D.mechById[id]).filter(Boolean); const fx = facts(); const to = D.seById[w.to];
    const verb = w.mode === 'assign' ? 'Assign SE' : 'Reassign / transfer';
    const steps = ['Customers', 'Receiving SE', 'Preview', 'Confirm', 'Outcome'];
    const stepH = `<div class="steps">${steps.map((s, i) => `<span class="${i + 1 === w.step ? 'on' : i + 1 < w.step ? 'done' : ''}">${i + 1}. ${s}</span>`).join('')}</div>`;
    let body = '', foot = '';
    const cancel = `<button class="btn" data-act="cxWizClose">${w.step === 5 ? 'Close' : 'Cancel'}</button>`;
    if (w.step === 1) {
      const pend = ms.filter((m) => m.pendingTransfer).length; const closed = ms.filter((m) => fx.get(m.id).closed).length;
      body = `${stepH}<div class="mt12">${w.dups ? P.err(`${w.dups} duplicate selection${w.dups > 1 ? 's were' : ' was'} removed.`, 'info') : ''}${pend ? P.err(`${pend} customer${pend > 1 ? 's have' : ' has'} a pending transfer request and will be skipped.`, '') : ''}${closed ? P.err(`${closed} shop${closed > 1 ? 's are' : ' is'} confirmed closed — consider leaving them unassigned.`, '') : ''}</div>
        <div class="tbl-wrap mt8"><div class="tscroll" style="--tmax:360px"><table class="t"><thead><tr><th>Customer</th><th>Geography</th><th>Ownership</th><th>Activity</th><th>Open commitments</th></tr></thead><tbody>${ms.slice(0, 60).map((m) => { const f = fx.get(m.id); const tk = (IDX.task[m.id] || []).length; return `<tr><td>${mechCell(m)}</td><td>${esc(P.storeName(m.store))}<div class="muted xs">${esc(m.area)}, ${esc(D.cityById[m.city].name)}</div></td><td>${m.se ? 'With ' + esc(seOf(m).name) : m.prevOwner ? 'Open pool · previously <b>' + esc(m.prevOwner) + '</b>' : 'Open pool · never assigned'}</td><td>${statusB(f)} <span class="muted xs">${m.lastOrderDays == null ? 'never ordered' : 'last order ' + P.daysAgo(m.lastOrderDays).toLowerCase()} · ${esc(m.potential)} potential</span></td><td>${tk ? tk + ' task' + (tk > 1 ? 's' : '') : ''}${m.followUp ? (tk ? ' · ' : '') + 'Follow-up ' + esc(m.followUp.due) : ''}${!tk && !m.followUp ? '<span class="muted">None</span>' : ''}</td></tr>`; }).join('')}</tbody></table></div></div>${ms.length > 60 ? `<div class="note mt4">Showing 60 of ${ms.length}.</div>` : ''}`;
      foot = `<span class="muted small">${ms.length} customer${ms.length > 1 ? 's' : ''} · ${w.mode === 'assign' ? 'currently unassigned' : P.uniq(ms.map((m) => m.se || 'pool')).length + ' current owner(s)'}</span><span class="sp"></span>${cancel}<button class="btn primary" data-act="cxWizStep" data-v="2">Next: choose SE</button>`;
    }
    if (w.step === 2) {
      const cs = candidates(w);
      body = `${stepH}<div class="row wrap mt12"><label class="tsearch" style="position:relative;flex:1;min-width:200px">${P.ic('search').replace('<svg ', '<svg style="position:absolute;left:11px;top:10px;width:14px;height:14px;color:var(--muted)" ')}<input id="cx-wq" class="inp" style="padding-left:32px" data-in="cxWizQ" value="${esc(w.q)}" placeholder="Search SE name, ID or store" aria-label="Search SE"></label><label class="row small"><input type="checkbox" data-ch="cxWizAll" ${w.all ? 'checked' : ''}> Show all cities</label></div>
        <div class="note mt8">Suggested by explainable rules: same dark store first, lightest workload under capacity (${P.cfg('spoc_capacity')} ${P.cfgBadge('spoc_capacity')}), and existing coverage near the customer. SEs on leave or absent can’t receive customers today.</div>
        <div class="cx-cands mt8">${cs.length ? cs.map((c) => `<label class="cx-cand ${w.to === c.s.id ? 'on' : ''} ${c.off || c.cur ? 'dis' : ''}" ${c.off || c.cur ? '' : `data-act="cxWizTo" data-id="${c.s.id}"`}><input type="radio" name="to" value="${c.s.id}" ${w.to === c.s.id ? 'checked' : ''} ${c.off || c.cur ? 'disabled' : ''}>${P.av(c.s.name, c.s.photo, 'sm')}<span class="lm"><span class="row gap4 wrap"><b>${esc(c.s.name)}</b>${c.sug ? P.badge('Suggested', 'ai') : ''}${c.cur ? P.badge('Current SE', 'out') : ''}${c.off ? P.badge(P.ATT[c.s.att.status][0], 'warn') : ''}</span><span class="muted xs">${esc(P.storeName(c.s.store))} · ${P.badge(c.fitL, c.fit ? 'warn' : 'pos')} ${c.areaN ? '· already covers ' + c.areaN + ' customer' + (c.areaN > 1 ? 's' : '') + ' nearby' : ''}</span></span><span class="num small right">${c.load} → <b class="${c.after > c.cap ? 'neg' : ''}">${c.after}</b><span class="muted xs">customers${c.after > c.cap ? ' · over capacity' : ''}</span></span><span class="num small right">${c.beat}<span class="muted xs">planned today</span></span></label>`).join('') : P.empty('No eligible receiving SEs', w.all ? 'No SE matches the search.' : 'Try “Show all cities” or another search.', 'users')}</div>
        <div class="two form mt12"><div class="fld"><label for="cx-wr">${w.mode === 'assign' ? 'Assignment reason' : 'Transfer reason'}</label><select class="inp" id="cx-wr" data-ch="cxWizF" data-k="reason">${REASONS.map((r) => `<option ${w.reason === r ? 'selected' : ''}>${r}</option>`).join('')}</select></div><div class="fld"><label for="cx-we">Effective</label><select class="inp" id="cx-we" data-ch="cxWizF" data-k="eff">${['Immediately', 'Tomorrow (11 Nov)', 'From next week (16 Nov)'].map((x) => `<option ${w.eff === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div></div>
        <div class="fld mt8"><label for="cx-wn">Note ${w.reason === 'Other' ? '(required for “Other”)' : '(optional)'}</label><input class="inp" id="cx-wn" data-in="cxWizN" value="${esc(w.note)}" placeholder="Explain the change for the audit trail"></div>`;
      foot = `<button class="btn" data-act="cxWizStep" data-v="1">Back</button><span class="sp"></span>${cancel}<button class="btn primary" data-act="cxWizStep" data-v="3" ${w.to ? '' : 'disabled'}>Next: preview</button>`;
    }
    if (w.step === 3 || w.step === 4) {
      const plan = planMoves(w); const ok = plan.filter((p) => !p.skip); const dir = ok.filter((p) => !p.appr); const ap = ok.filter((p) => p.appr); const sk = plan.filter((p) => p.skip);
      const tasks = P.sum(ok, 'tasks'); const od = P.sum(ok, 'overdue'); const fus = ok.filter((p) => p.fu).length; const beats = ok.filter((p) => p.beat).length; const cap = +P.cfg('spoc_capacity');
      const after = to.mechs.length + dir.length;
      if (w.step === 3) {
        body = `${stepH}<div class="cx-prev mt12">
          <div class="cx-pv"><span class="sec-t">Receiving SE</span>${P.who(to)}<div class="small mt4">${P.ATT[to.att.status][0]} · ${esc(P.storeName(to.store))}</div></div>
          <div class="cx-pv"><span class="sec-t">Workload change</span><b class="num" style="font-size:18px">${to.mechs.length} → ${after}${ap.length ? ` <span class="muted small">(${after + ap.length} if approved)</span>` : ''}</b><div class="small ${after > cap ? 'neg' : 'muted'}">${after > cap ? 'Above capacity of ' + cap + ' — consider splitting' : 'Within capacity of ' + cap}</div></div>
          <div class="cx-pv"><span class="sec-t">Territory</span><div class="small">${ok.length - ok.filter((p) => p.cross).length} same store · <b>${ok.filter((p) => p.cross).length} cross-store</b></div><div class="muted xs mt4">Registered dark store stays unchanged; only the owner changes.</div></div>
        </div>
        <div class="list mt12">
          <div class="li">${sm('check', 15)}<div class="lm"><div class="lt"><span>${dir.length} change${dir.length === 1 ? '' : 's'} you can make now</span></div><div class="ls">${P.permBadge('mech.reassign.store')} ${esc((P.PERM['mech.reassign.store'] || [])[1] || '')}</div></div></div>
          ${ap.length ? `<div class="li">${sm('lock', 15)}<div class="lm"><div class="lt"><span>${ap.length} need approval · ${esc(P.uniq(ap.map((p) => p.who)).join(', '))}</span></div><div class="ls cx-wrap">${P.permBadge(ap[0].key)} ${P.illus('Approval rule assumed — awaiting client confirmation')} Ownership won’t change until approved.</div></div></div>` : ''}
          ${sk.length ? `<div class="li">${sm('x', 15)}<div class="lm"><div class="lt"><span>${sk.length} will be skipped</span></div><div class="ls cx-wrap">${esc(P.uniq(sk.map((p) => p.skip)).join(' · '))}</div></div></div>` : ''}
          <div class="li">${sm('clock', 15)}<div class="lm"><div class="lt"><span>${tasks} open task${tasks === 1 ? '' : 's'}${od ? ` (${od} overdue)` : ''} · ${fus} follow-up note${fus === 1 ? '' : 's'}</span></div><div class="ls cx-wrap"><label class="row small"><input type="checkbox" data-ch="cxWizMove" ${w.moveTasks ? 'checked' : ''}> Move open tasks to ${esc(to.name)} so nothing is dropped</label>Follow-up notes stay on the customer record.</div></div></div>
          <div class="li">${sm('route', 15)}<div class="lm"><div class="lt"><span>${beats} visit${beats === 1 ? '' : 's'} in today’s beat plans</span></div><div class="ls cx-wrap">Today’s planned visits stay with the current SE as temporary coverage; future plans use the new owner (rule illustrative).</div></div></div>
          <div class="li">${sm('wallet', 15)}<div class="lm"><div class="lt"><span>History is preserved</span></div><div class="ls cx-wrap">Orders, calls, visits and past SE attribution stay as recorded. Incentive credit is not transferred (no confirmed policy).</div></div></div>
        </div>
        <div class="note mt8">Reason: <b>${esc(w.reason)}</b> · Effective: <b>${esc(w.eff)}</b>${w.note ? ' · ' + esc(w.note) : ''}</div>`;
        foot = `<button class="btn" data-act="cxWizStep" data-v="2">Back</button><span class="sp"></span>${cancel}<button class="btn primary" data-act="cxWizStep" data-v="4" ${ok.length ? '' : 'disabled'}>Next: confirm</button>`;
      } else {
        const lab = dir.length && ap.length ? `Confirm ${dir.length} · submit ${ap.length} for approval` : ap.length ? 'Submit for Approval' : w.mode === 'assign' ? 'Confirm Assignment' : 'Confirm Transfer';
        body = `${stepH}<div class="cx-confirm mt12"><p style="margin:0 0 8px;font-size:15px"><b>${w.mode === 'assign' ? 'Assign' : 'Move'} ${ok.length} customer${ok.length === 1 ? '' : 's'} to ${esc(to.name)}</b></p>
          <div class="small">${dir.length ? `${dir.length} will change owner now.` : ''} ${ap.length ? `${ap.length} will be submitted to ${esc(P.uniq(ap.map((p) => p.who)).join(', '))} and stay with their current owner until approved.` : ''} ${sk.length ? sk.length + ' skipped.' : ''}</div>
          <div class="small muted mt8">Reason: ${esc(w.reason)} · Effective ${esc(w.eff)} · ${w.moveTasks ? 'Open tasks move with the customer' : 'Open tasks stay with the current SE'}</div></div>`;
        foot = `<button class="btn" data-act="cxWizStep" data-v="3">Back</button><span class="sp"></span>${cancel}<button class="btn primary" data-act="cxWizGo">${esc(lab)}</button>`;
      }
    }
    if (w.step === 5) {
      const r = w.res || { done: [], pend: [], skip: [] }; const m0 = D.mechById[r.done[0] || r.pend[0] || w.ids[0]];
      body = `${stepH}<div class="cx-out mt12"><div class="stats">${P.stat({ l: 'Owner changed', v: r.done.length, tone: r.done.length ? 'pos' : '' })}${P.stat({ l: 'Pending approval', v: r.pend.length, tone: r.pend.length ? 'warn' : '' })}${P.stat({ l: 'Skipped', v: r.skip.length })}</div>
        ${r.skip.length ? `<div class="list mt8">${r.skip.slice(0, 8).map(([id, why]) => `<div class="li"><span class="lm"><b>${esc((D.mechById[id] || {}).name || id)}</b><div class="ls">${esc(why)}</div></span></div>`).join('')}</div>` : ''}
        ${r.pend.length ? `<div class="note mt8">${sm('clock', 13)} ${esc((r.tr || []).join(', '))} awaiting approval — track it under Transfer requests or in Needs attention → Approvals &amp; requests.</div>` : ''}
        <div class="row wrap mt12">${m0 ? `<a class="btn sm" href="${P.L.mech(m0.id)}?tab=profile">View customer</a>` : ''}${to ? `<a class="btn sm" href="${P.L.se(to.id, 'mechanics')}">View SE portfolio</a>` : ''}<a class="btn sm ghost" href="#/mechanics?tab=pool">Open Pool</a>${r.pend.length ? '<button class="btn sm ghost" data-act="drawer" data-n="cxTransfers">Transfer requests</button>' : ''}</div></div>`;
      foot = `<span class="sp"></span>${cancel}`;
    }
    return { title: `${verb} · ${ms.length} customer${ms.length > 1 ? 's' : ''}`, sub: w.mode === 'assign' ? 'Give unassigned customers an owner. Shared records update everywhere.' : 'Permanent owner change · within the same dark store you approve it yourself; a move to another dark store goes to the VP (assumed rule). For a one-off visit use the beat plan instead.', wide: true, body, foot };
  };
  P.A.cxWizStep = (d) => { const w = S.wiz; if (!w) return; const v = +d.v; if (v >= 3 && !w.to) { P.toast('Choose a receiving SE', { err: 1 }); return; } if (v >= 3 && w.reason === 'Other' && !String(w.note || '').trim()) { P.toast('Explain the “Other” reason in the note', { err: 1 }); w.step = 2; return; } w.step = v; };
  P.A.cxWizTo = (d) => { if (S.wiz) S.wiz.to = d.id; };
  P.I.cxWizQ = (v) => { if (S.wiz) S.wiz.q = v; };
  P.I.cxWizN = (v) => { if (S.wiz) S.wiz.note = v; return false; };
  P.C.cxWizAll = (v) => { if (S.wiz) S.wiz.all = !!v; };
  P.C.cxWizF = (v, el) => { if (S.wiz) S.wiz[el.dataset.k] = v; };
  P.C.cxWizMove = (v) => { if (S.wiz) S.wiz.moveTasks = !!v; };
  P.A.cxWizClose = () => { S.wiz = null; P.S.modal = null; };
  P.A.cxWizGo = () => {
    const w = S.wiz; if (!w || !w.to) return;
    const plan = planMoves(w); const done = [], pend = [], skip = [];
    plan.forEach((p) => { if (p.skip) { skip.push([p.m ? p.m.id : p.id, p.skip]); return; } if (p.appr) pend.push(p); else if (doMove(p.m, w.to, { reason: w.reason, note: w.note, eff: w.eff, moveTasks: w.moveTasks })) done.push(p.m.id); else skip.push([p.m.id, 'Could not apply']); });
    const trs = pend.length ? submitTransfer(pend, w) : [];
    if (w.tr) { const t = D.transfers.find((x) => x.id === w.tr); if (t && t.status === 'Pending') { closeTransfer(t, 'Cancelled', 'Superseded by CM decision'); } }
    w.res = { done, pend: pend.map((p) => p.m.id), skip, tr: trs.map((t) => t.id) }; w.step = 5;
    if (w.t && P.S.t[w.t]) P.S.t[w.t].sel = [];
    if (done.length || pend.length) P.toast(`${done.length ? done.length + ' assigned to ' + esc(D.seById[w.to].name) : ''}${done.length && pend.length ? ' · ' : ''}${pend.length ? pend.length + ' submitted for approval' : ''}`, { link: ['View SE', P.L.se(w.to, 'mechanics')] });
  };

  /* ================= Transfer requests & history ================= */
  P.A.cxTr = (d) => {
    const t = (D.transfers || []).find((x) => x.id === d.id); if (!t || t.status !== 'Pending') { P.toast('This request is no longer pending', { err: 1 }); return; }
    const v = P.vals('.drawer'); v.reason = v.rreason || v.reason;
    if (d.v === 'approve') { if (t.decision !== 'Manager' || !P.can(t.perm)) { P.toast('This request needs ' + t.decision + ' — you can’t approve it here', { err: 1 }); return; } const n = completeTransfer(t, D.manager.name); P.toast(`${n} customer${n === 1 ? '' : 's'} moved to ${esc(D.seById[t.to].name)}`, { link: ['View SE', P.L.se(t.to, 'mechanics')] }); const cid = 'A-' + t.id; S.cases[cid] = { status: 'Approved', title: 'Reassignment ' + t.id, history: [{ at: now(), by: D.manager.name, note: 'Approved' }] }; }
    if (d.v === 'reject') { if (!v.reason && typeof document !== 'undefined' && document.querySelector && document.querySelector('.drawer')) { P.toast('Choose a reason to reject', { err: 1 }); return; } closeTransfer(t, 'Rejected', v.reason || 'Rejected by CM'); S.cases['A-' + t.id] = { status: 'Rejected', title: 'Reassignment ' + t.id, history: [{ at: now(), by: D.manager.name, note: 'Rejected · ' + (v.reason || '') }] }; P.toast('Request rejected · ' + esc((D.seById[Object.values(t.from)[0]] || {}).name || 'SE') + ' notified'); }
    if (d.v === 'cancel') { if (t.by !== D.manager.name) { P.toast('Only the requester can cancel', { err: 1 }); return; } closeTransfer(t, 'Cancelled', 'Withdrawn by requester'); const ap = D.approvals.find((a) => a.id === t.appr); if (ap && ap.status === 'Pending') ap.status = 'Cancelled'; P.toast('Transfer request withdrawn'); }
    P.S.drawer = null;
  };
  P.drawers.cxTransfers = (d) => {
    syncTransfers();
    const list = (D.transfers || []).filter((t) => !d.mech || t.mechs.includes(d.mech));
    const ST = { Pending: 'gold', Approved: 'pos', Completed: 'pos', Rejected: 'crit', Cancelled: '' };
    const card = (t) => { const to = D.seById[t.to]; const froms = P.uniq(Object.values(t.from).map((id) => (id ? (D.seById[id] || {}).name : 'Open pool'))); const mine = t.decision === 'Manager' && P.can(t.perm);
      return `<div class="cx-tr"><div class="row wrap"><b>${t.id}</b>${P.badge(t.status, ST[t.status])}<span class="muted small">${esc(t.at)} · by ${esc(t.by)} (${esc(t.raisedBy)})</span><span class="sp"></span><span class="small">Decision: <b>${esc(t.decision === 'Manager' ? 'You (CM)' : t.decision)}</b></span></div>
        <div class="small mt4">${esc(froms.join(', '))} → <a href="${P.L.se(to.id, 'mechanics')}"><b>${esc(to.name)}</b></a> · ${esc(P.storeName(to.store))} · ${esc(t.reason)}${t.note ? ' — ' + esc(t.note) : ''} · effective ${esc(t.eff)}</div>
        <div class="tag-list mt4">${t.mechs.slice(0, 8).map((id) => `<a class="badge out" href="${P.L.mech(id)}">${esc(D.mechById[id].name)}</a>`).join('')}${t.mechs.length > 8 ? P.badge('+' + (t.mechs.length - 8)) : ''}</div>
        ${t.status === 'Pending' ? `<div class="row wrap mt8">${mine ? `<button class="btn xs dark" data-act="cxTr" data-id="${t.id}" data-v="approve">${sm('check', 12)}Approve</button><button class="btn xs" data-act="cxTr" data-id="${t.id}" data-v="reject">Reject</button><button class="btn xs ghost" data-act="cxWizOpen" data-ids="${t.mechs.join(',')}" data-to="${t.to}" data-reason="${esc(t.reason)}" data-tr="${t.id}">Change receiver</button>` : `<span class="small muted">Waiting for ${esc(t.decision)} ${P.illus('Assumed approver')}</span>${t.by === D.manager.name ? `<button class="btn xs ghost" data-act="cxTr" data-id="${t.id}" data-v="cancel">Withdraw</button>` : ''}<a class="btn xs ghost" href="#/actions?tab=approvals">Approvals</a>`}</div>` : ''}
        <details class="mt4"><summary class="small muted">Audit trail (${t.history.length})</summary>${P.timeline(t.history.slice().reverse().map((h) => ({ t: h.at.replace('Today ', ''), c: 'n', h: `<b>${esc(h.note)}</b><div class="muted xs">${esc(h.by)}</div>` })))}</details></div>`; };
    const hist = D.mechanics.filter((m) => (!d.mech || m.id === d.mech) && P.geoOK(m) && m.ownership.some((o) => o.status === 'Completed' && o.by === D.manager.name)).slice(0, 30);
    return { title: 'Transfer requests & history', sub: 'Pending, approved, rejected and completed ownership changes · approval routes follow the permission settings (assumed)', wide: true,
      body: `${list.some((t) => t.status === 'Pending' && t.decision === 'Manager') ? '<div class="fld"><label for="cx-trr">Reason (needed to reject)</label><select class="inp" id="cx-trr" name="reason"><option value="">Choose…</option><option>Receiver over capacity</option><option>Customer prefers current SE</option><option>Territory mismatch</option><option>Need more information</option></select></div>' : ''}
        <div class="sec-t mt8">Requests</div>${list.length ? list.map(card).join('') : P.empty('No transfer requests', 'Requests you submit, or that SEs raise, appear here.', 'swap')}
        <div class="sec-t mt12">Completed by you this session</div>${hist.length ? P.timeline(hist.map((m) => { const o = m.ownership.filter((x) => x.status === 'Completed' && x.by === D.manager.name).pop(); return { t: o.date, c: 'g', h: `<a href="${P.L.mech(m.id)}"><b>${esc(m.name)}</b></a> · ${esc(o.from)} → ${esc(o.to)}<div class="muted xs">${esc(o.reason)}${o.approvedBy ? ' · approved by ' + esc(o.approvedBy) : ''}</div>` }; })) : '<div class="muted small">No completed changes yet.</div>'}` };
  };

  /* ================= Case review (Needs Attention) ================= */
  const CASE_CACHE = {};
  const _cases = cases;
  // keep a cache so detail pages can reopen cases outside the current list scope
  function casesC(list) { const cs = _cases(list); cs.forEach((c) => { CASE_CACHE[c.id] = c; }); return cs; }
  function caseFind(id) { return casesC().find((c) => c.id === id) || (CASE_CACHE[id] ? Object.assign(CASE_CACHE[id], { st: caseSt(CASE_CACHE[id]) }) : null); }
  const setCase = (c, status, note, extra) => { const o = S.cases[c.id] = S.cases[c.id] || { history: [] }; o.status = status; o.title = c.title; o.type = c.type; Object.assign(o, extra || {}); o.history.push({ at: now(), by: D.manager.name, note: status + (note ? ' — ' + note : '') }); P.log(`Customer case ${c.id}: ${status}${note ? ' · ' + note : ''}`); };
  const CASE_REASONS = { A: ['Approved with changes', 'Owner confirmed correct', 'Handled in Open Pool'], B: ['Shop verified open', 'Closure confirmed', 'Duplicate report'], C: ['Details verified', 'Duplicate merged', 'Not a duplicate'], D: ['Assigned', 'Kept in pool deliberately'], E: ['Pricing issue — escalated', 'Stock / delivery blocker fixed', 'Customer not interested for now', 'Coaching given'], F: ['Resolved with customer', 'Not substantiated', 'Handled by support'], G: ['Added to beat plans', 'Coverage cycle not applicable'] };
  P.drawers.cxCase = (d) => {
    const c = caseFind(d.id); if (!c) return { title: 'Case not available', body: P.empty('This case is no longer open', 'It was resolved or is outside the current scope.', 'check') };
    facts(); const fx = facts(); const ms = c.mechs.map((id) => D.mechById[id]).filter(Boolean); const m0 = ms[0]; const se0 = c.ses[0] && D.seById[c.ses[0]];
    const hist = (S.cases[c.id] || {}).history || [];
    const mList = `<div class="list">${ms.slice(0, 12).map((m) => `<div class="li"><div class="lm"><div class="lt"><a href="${P.L.mech(m.id)}">${esc(m.name)}</a>${statusB(fx.get(m.id))}</div><div class="ls">${m.id} · ${esc(m.area)} · ${m.se ? esc(seOf(m).name) : 'Unassigned'} · last order ${P.daysAgo(m.lastOrderDays).toLowerCase()} · last visit ${P.daysAgo(m.lastVisitDays).toLowerCase()}</div></div></div>`).join('')}</div>${ms.length > 12 ? `<div class="note mt4">+${ms.length - 12} more</div>` : ''}`;
    let spec = '', acts = '';
    const btn = (l, act, args, cls) => `<button class="btn sm ${cls || ''}" ${P.attr(Object.assign({ act }, args))}>${l}</button>`;
    const msgSe = se0 ? btn('Contact SE', 'message', { se: se0.id, text: `About ${m0 ? m0.name : 'your customers'}: ${c.title}` }) : '';
    if (c.type === 'A' && c.tr) {
      const t = D.transfers.find((x) => x.id === c.tr); const to = D.seById[t.to]; const fr = D.seById[Object.values(t.from)[0]];
      spec = `${P.kvList([['Requested by', `${esc(t.by)} (SE) · ${esc(t.at)}`], ['From → to', `${P.who(fr, false)} → ${P.who(to, false)}`], ['Reason', esc(t.reason) + (t.note ? ' — ' + esc(t.note) : '')], ['Workload', `${esc(fr.name)}: ${fr.mechs.length} → ${fr.mechs.length - t.mechs.length} · ${esc(to.name)}: ${to.mechs.length} → ${to.mechs.length + t.mechs.length}`], ['Territory', fr.store === to.store ? 'Same dark store' : 'Cross-store'], ['Permission', P.permBadge(t.perm)]])}<div class="fld mt8"><label for="cx-rr">Reason if rejecting</label><select class="inp" id="cx-rr" name="rreason"><option value="">Choose…</option><option>Receiver over capacity</option><option>Customer prefers current SE</option><option>Territory mismatch</option><option>Need more information</option></select></div>`;
      acts = btn(sm('check', 13) + 'Approve request', 'cxTr', { id: t.id, v: 'approve' }, 'dark') + btn('Change receiving SE', 'cxWizOpen', { ids: t.mechs.join(','), to: t.to, reason: t.reason, tr: t.id }) + btn('Reject', 'cxTr', { id: t.id, v: 'reject' }) + msgSe;
    } else if (c.type === 'A' || c.type === 'D') {
      const un = ms.filter((m) => !m.se);
      spec = `<div class="small">${c.type === 'D' ? `Unassigned for ${Math.min(...ms.map((m) => m.unassignedDays))}–${Math.max(...ms.map((m) => m.unassignedDays))} days · ownership SLA ${P.cfg('unassigned_sla_days')} days ${P.cfgBadge('unassigned_sla_days')}` : esc(c.sub)}</div>`;
      acts = (c.href ? `<a class="btn sm dark" href="${c.href}">${esc(c.cta)}</a>` : '') + (un.filter(needsRe).length && un.length <= 40 ? btn('Reassign these ' + un.filter(needsRe).length, 'cxReOpen', { ids: un.filter(needsRe).map((m) => m.id).join(',') }) : '');
    } else if (c.type === 'B') {
      const its = (c.evid || []).map((id) => D.intById[id]).filter(Boolean); const other = (IDX.int[m0.id] || []).filter((i) => i.outcome !== 'Shop closed');
      spec = `<div class="sec-t">Submitted evidence</div><div class="list">${its.map((i) => `<a class="li click" href="${P.L.int(i.id)}" style="color:inherit;text-decoration:none">${sm('pin', 14)}<div class="lm"><div class="lt"><span>Visit · shop closed</span>${i.rec ? P.badge('Photo/recording', 'info') : P.badge('No media', 'out')}</div><div class="ls">${esc(D.seById[i.se].name)} · ${i.day ? i.day + ' d ago' : 'today'} ${i.time} · GPS ±${i.gps ? i.gps.acc : '?'} m${i.gps && !i.gps.inRadius ? ' (outside radius)' : ''}</div></div></a>`).join('')}</div>
        ${other.length ? `<div class="errbox mt8">${sm('alert', 14)}<div>Conflicting: ${other.map((i) => esc(i.type + ' “' + i.outcome + '” ' + (i.day ? i.day + ' d ago' : 'today'))).join(' · ')}</div></div>` : ''}
        <div class="sec-t mt12">Previous activity</div>${P.kvList([['Last order', P.daysAgo(m0.lastOrderDays) + (m0.lastOrderDays != null ? ' · ' + dAgo(m0.lastOrderDays) : '')], ['Orders · 90 days', m0.orders90], ['Lifetime GMV', P.inr(m0.gmvLife)], ['Verification status', esc(c.st === 'Open' ? 'Verification pending' : c.st)]])}
        <div class="note mt8">Confirming never deletes the customer: history is kept and the record is marked closed. ${P.illus('CM authority to confirm is assumed')}</div>`;
      acts = btn('Confirm closed', 'cxB', { id: c.id, v: 'confirm' }, 'dark') + btn('Reject report', 'cxB', { id: c.id, v: 'reject' }) + btn('Request verification', 'cxB', { id: c.id, v: 'verify' }) + btn('Mark for follow-up', 'cxCaseTask', { id: c.id }) + `<a class="btn sm ghost" href="${P.L.mech(m0.id)}">Open profile</a>`;
    } else if (c.type === 'C') {
      const k = c.kyc ? (D.kycPipe || []).find((x) => x.id === c.kyc) : null;
      const dupOf = (m) => D.mechanics.filter((x) => x.id !== m.id && x.name === m.name && x.city === m.city && x.area === m.area);
      spec = k ? P.kvList([['Submitted by', esc((D.seById[k.se] || {}).name || '')], ['KYC stage', P.badge(k.stage, k.stage === 'Needs info' ? 'warn' : 'info')], ['Note', esc(k.note)], ['Registered', dAgo(m0.regDaysAgo)], ['Geography', esc(P.geoLine(m0))]]) :
        `<div class="sec-t">Duplicate warnings</div><div class="list">${ms.slice(0, 10).map((m) => `<div class="li"><div class="lm"><div class="lt"><a href="${P.L.mech(m.id)}">${esc(m.name)}</a> <span class="muted small">${m.id} · added ${dAgo(m.regDaysAgo)}</span></div><div class="ls">Same name in ${esc(m.area)}: ${dupOf(m).slice(0, 3).map((x) => x.id + ' (' + x.owner + ', ' + x.phone + ')').join(' · ')}</div></div><button class="btn xs" data-act="cxDup" data-id="${m.id}" data-cid="${esc(c.id)}">${m.dupFlag ? 'Flagged' : 'Flag duplicate'}</button></div>`).join('')}</div>`;
      acts = `<button class="btn sm" disabled title="KYC approver not confirmed by client">Approve</button><button class="btn sm" disabled title="KYC approver not confirmed by client">Reject</button><span class="perm unc" style="align-self:center">${sm('info', 12)}Approver not confirmed</span>` + btn('Request correction', 'cxC', { id: c.id, v: 'correction' }, 'dark') + (m0 ? `<a class="btn sm ghost" href="${P.L.mech(m0.id)}?tab=profile">Open full profile</a>` : '');
    } else if (c.type === 'E') {
      const its = ms.length === 1 ? (IDX.int[m0.id] || []) : [];
      const obj = ms.length === 1 ? objections(m0) : [];
      const cause = !m0 || ms.length > 1 ? null : obj.some((x) => /Price/.test(x)) ? 'Pricing — price objection recorded' : (IDX.cmp[m0.id] || []).length ? 'Service — open complaint' : its.filter((i) => i.outcome === 'No answer').length >= 2 ? 'Reachability — calls not answered' : its.some((i) => i.outcome === 'Shop closed') ? 'Shop availability — found closed' : 'Not identified — review recordings';
      spec = ms.length === 1 ? `<div class="sec-t">Calls &amp; visits (last 3 days)</div><div class="list">${its.map((i) => `<a class="li click" href="${P.L.int(i.id)}" style="color:inherit;text-decoration:none">${sm(i.type === 'visit' ? 'pin' : 'phone', 14)}<div class="lm"><div class="lt"><span>${i.type === 'visit' ? 'Visit' : 'Call'} · ${esc(i.outcome)}</span>${i.flags.length ? P.badge(i.flags[0], 'warn') : ''}</div><div class="ls">${esc(D.seById[i.se].name)} · ${i.day ? i.day + ' d ago' : 'today'} ${i.time} · ${i.dur} min · ${i.rec ? 'recording available' : 'not recorded'}</div></div></a>`).join('')}</div>
        <div class="sec-t mt12">Reported objections</div>${obj.length ? obj.map((o) => `<div class="small">• ${esc(o)}</div>`).join('') : '<div class="muted small">None recorded.</div>'}
        <div class="errbox info mt8">${sm('sparkle', 14)}<div><b>Potential cause (unverified):</b> ${esc(cause)}. Pricing, availability, delivery and competition can explain non-conversion — this is not an SE judgement.</div></div>` : mList;
      acts = btn('Assign follow-up', 'cxCaseTask', { id: c.id }, 'dark') + msgSe + (ms.length === 1 ? btn('Revise beat priority', 'cxE', { id: c.id, v: 'beat' }) : '') + btn('Escalate blocker', 'cxCaseEsc', { id: c.id }) + (m0 ? `<a class="btn sm ghost" href="${P.L.mech(m0.id)}?tab=activity">Review interactions</a>` : '');
    } else if (c.type === 'F') {
      const cms = (c.cmp || []).map((id) => D.complaints.find((x) => x.id === id)).filter(Boolean); const fi = c.fi ? (D.fieldIssues || []).find((x) => x.id === c.fi) : null;
      spec = (cms.length ? `<div class="sec-t">Complaints</div><div class="list">${cms.map((x) => `<div class="li click" data-act="drawer" data-n="complaint" data-id="${x.id}">${P.sevDot(x.sev === 'High' ? 'critical' : 'warning')}<div class="lm"><div class="lt"><span>${esc(x.type)}</span>${P.badge(x.status, 'warn')}</div><div class="ls">${x.id} · ${x.order} · ${x.ageH} h · ${esc(x.owner)} · severity ${esc(x.sev)}</div></div></div>`).join('')}</div>` : '') +
        (fi ? P.kvList([['Incident', esc(fi.note)], ['Source', 'SE field report'], ['Reported by', esc((D.seById[fi.se] || {}).name || '')], ['Severity', fi.type === 'Safety' ? P.badge('High', 'crit') : P.badge('Potential · unverified', 'ai')], ['Status', esc(c.st)]]) + '<div class="note mt8">Do not classify the customer as abusive or fraudulent until verified.</div>' : '');
      acts = msgSe + btn('Assign resolution', 'cxCaseTask', { id: c.id }, 'dark') + btn('Escalate', 'cxCaseEsc', { id: c.id });
    } else if (c.type === 'G') {
      spec = mList + `<div class="note mt8">Flagged only when outside the ${P.cfg('coverage_cycle_days')}-day cycle with nothing planned — not for missing today’s beat. ${P.cfgBadge('coverage_cycle_days')}</div>`;
      acts = `<a class="btn sm dark" href="${c.href}">Review coverage</a>` + btn('Ask SEs to visit', 'cxBulk', { k: 'beat', ids: c.mechs.slice(0, 200).join(',') }) + btn('Nudge SEs', 'nudge', { ses: c.ses.slice(0, 40).join(','), text: 'Priority customers in your book are outside the visit cycle — please add them to this week’s plan' }) + '<a class="btn sm ghost" href="#/beat">Beat plans</a>';
    }
    const closed = CLOSED_ST.includes(c.st);
    const form = closed ? '' : `<div class="divider"></div><div class="sec-t">Close this case</div><div class="two form"><div class="fld"><label for="cx-cr">Reason</label><select class="inp" id="cx-cr" name="reason"><option value="">Choose…</option>${(CASE_REASONS[c.type] || []).concat(['Other']).map((r) => `<option>${esc(r)}</option>`).join('')}</select></div><div class="fld"><label for="cx-cn">Note</label><input class="inp" id="cx-cn" name="note" placeholder="Optional"></div></div><div class="row mt8"><button class="btn sm" data-act="cxCaseSet" data-id="${esc(c.id)}" data-v="Resolved">${sm('check', 13)}Mark resolved</button><button class="btn sm ghost" data-act="cxCaseSet" data-id="${esc(c.id)}" data-v="Dismissed">Dismiss</button></div>`;
    return { title: esc(c.title), pre: `<div class="row wrap" style="margin-bottom:6px">${P.sevB(c.sev)}${P.badge(TYPE_L[c.type], 'out')}${P.badge(c.st, c.handled ? 'info' : closed ? 'pos' : 'warn')}<span class="muted small">${esc(c.age)}</span></div>`, sub: esc(c.sub), wide: true,
      body: `${ms.length > 1 && c.type !== 'G' && c.type !== 'E' ? mList : ''}${ms.length === 1 && c.type !== 'B' ? `<div class="small">Customer: <a href="${P.L.mech(m0.id)}"><b>${esc(m0.name)}</b></a> · ${m0.id} · ${se0 ? 'SE ' + `<a href="${P.L.se(se0.id)}">${esc(se0.name)}</a>` : 'Unassigned'}</div>` : ''}<div class="mt8">${spec}</div>
        <div class="sec-t mt12">Actions</div><div class="row wrap">${acts}</div>
        ${hist.length ? `<div class="sec-t mt12">Status history</div>${P.timeline(hist.slice().reverse().map((h) => ({ t: h.at.replace('Today ', ''), c: 'n', h: `<b>${esc(h.note)}</b><div class="muted xs">${esc(h.by)}</div>` })))}` : ''}${form}` };
  };
  P.drawers.cxCases = (d) => {
    const tf = d && d.t ? String(d.t).split(',') : null; const cs = casesC().filter((c) => !tf || tf.includes(c.type)); const open = cs.filter((c) => c.isOpen); const h = cs.filter((c) => c.handled);
    const done = Object.entries(S.cases).filter(([, o]) => CLOSED_ST.includes(o.status));
    return { title: tf ? tf.map((t) => TYPE_L[t]).join(' · ') : 'Customer exceptions', sub: `${open.length} open · ${h.length} being handled · ${done.length} closed this session · ${esc(P.scopeLabel())}`, wide: true,
      body: `<div class="sec-t">Open</div>${open.length ? `<div class="list">${open.map((c) => caseRow(c, 1)).join('')}</div>` : P.empty('No mechanic issues require your attention right now.', '', 'check')}
        <div class="sec-t mt12">Being handled</div>${h.length ? `<div class="list">${h.map((c) => caseRow(c, 1)).join('')}</div>` : '<div class="muted small">None</div>'}
        <div class="sec-t mt12">Closed this session</div>${done.length ? `<div class="list">${done.map(([id, o]) => `<div class="li"><span class="sev positive"></span><div class="lm"><div class="lt"><span>${esc(o.title || id)}</span>${P.badge(o.status, 'pos')}</div><div class="ls">${esc((o.history[o.history.length - 1] || {}).note || '')}</div></div></div>`).join('')}</div>` : '<div class="muted small">None</div>'}` };
  };
  P.A.cxCaseSet = (d) => {
    const c = caseFind(d.id); if (!c) return;
    const v = P.vals('.drawer'); const hasForm = typeof document !== 'undefined' && document.querySelector && document.querySelector('#cx-cr');
    if (hasForm && !v.reason) { P.toast('Choose a reason first', { err: 1 }); return; }
    setCase(c, d.v, [v.reason, v.note].filter(Boolean).join(' · ') || 'Closed by CM');
    P.S.drawer = null; P.toast(`Case ${d.v.toLowerCase()} · removed from open cases`);
  };
  const caseTaskTitle = (c, m) => ({ B: `Verify shop status at ${m.name} — photo and owner confirmation`, E: `Find the blocker at ${m ? m.name : 'customers'} — repeated contact, no order`, F: `Resolve issue at ${m.name}: ${c.title.split(': ').pop()}`, A: `Review ownership for ${m.name}`, C: `Correct KYC details for ${m.name}`, G: `Visit priority customers outside the coverage cycle` }[c.type] || 'Follow up ' + (m ? m.name : ''));
  P.A.cxCaseTask = (d) => {
    const c = caseFind(d.id); if (!c) return; const m = D.mechById[c.mechs[0]]; const se = (m && m.se) || c.ses[0];
    if (!se || !D.seById[se]) { P.toast('No SE to assign — assign an owner first', { err: 1 }); return; }
    const t = P.addTask({ title: caseTaskTitle(c, m), se, due: 'Tomorrow', mech: m ? m.id : null });
    setCase(c, c.type === 'B' ? 'Follow-up assigned' : 'Follow-up assigned', `Task ${t.id} → ${D.seById[se].name}`, { task: t.id }); S.ver++;
    P.S.drawer = null; P.toast(`Task ${t.id} assigned to ${esc(D.seById[se].name)} · case moved to “being handled”`, { link: ['Track in Needs attention', '#/actions?tab=spocs&kind=followup&status=progress'] });
  };
  P.A.cxCaseEsc = (d) => {
    const c = caseFind(d.id); if (!c) return; const m = D.mechById[c.mechs[0]] || {};
    const a = { id: 'AL-' + (9800 + D.alerts.length), type: 'customer', title: 'Escalated · ' + c.title, sev: c.sev === 'critical' ? 'critical' : 'warning', cat: 'Customers', se: c.ses[0] || null, mech: m.id || null, store: m.store, city: m.city, cluster: m.cluster, ageMin: 0, evidence: c.sub, impact: 'Escalated from Customers & Opportunities', next: 'VP review', act: 'task', status: 'Escalated', owner: D.manager.reportsTo.name + ' (VP)', history: [{ at: now(), by: D.manager.name, note: 'Escalated — operational blocker' }] };
    D.alerts.unshift(a); setCase(c, 'Escalated', 'Alert ' + a.id + ' · ' + (P.PERM['alert.escalate'] || [])[1]);
    P.S.drawer = null; P.toast('Escalated to VP · tracked as ' + a.id, { link: ['Needs attention', '#/actions?tab=approvals'] });
  };
  P.A.cxB = (d) => {
    const c = caseFind(d.id); if (!c) return; const m = D.mechById[c.mechs[0]];
    if (d.v === 'confirm') { m.shopStatus = { s: 'Closed (verified)', at: '10 Nov', by: D.manager.name, case: c.id }; setCase(c, 'Confirmed', 'Shop closure verified — record kept, marked closed'); S.ver++; P.toast(esc(m.name) + ' marked closed · history kept'); }
    if (d.v === 'reject') { m.shopStatus = { s: 'Open (report rejected)', at: '10 Nov', by: D.manager.name, case: c.id }; setCase(c, 'Rejected', 'Report rejected — shop treated as open'); S.ver++; P.toast('Report rejected · customer stays active'); }
    if (d.v === 'verify') { if (!m.se) { P.toast('Assign an SE before requesting verification', { err: 1 }); return; } const t = P.addTask({ title: caseTaskTitle(c, m), se: m.se, due: 'Tomorrow', mech: m.id }); setCase(c, 'Verification requested', 'Task ' + t.id); S.ver++; P.toast('Verification requested from ' + esc(seOf(m).name), { link: ['Track', '#/actions?tab=spocs&kind=followup&status=progress'] }); }
    P.S.drawer = null;
  };
  P.A.cxC = (d) => {
    const c = caseFind(d.id); if (!c) return; const m = D.mechById[c.mechs[0]]; const se = (m && m.se) || c.ses[0];
    if (!se) { P.toast('No SE to send the correction to', { err: 1 }); return; }
    const k = c.kyc ? (D.kycPipe || []).find((x) => x.id === c.kyc) : null; if (k) { k.stage = 'Needs info'; k.note = 'Correction requested by CM · ' + k.note; }
    const t = P.addTask({ title: caseTaskTitle(c, m), se, due: 'Tomorrow', mech: m.id });
    setCase(c, 'Correction requested', 'Task ' + t.id); S.ver++; P.S.drawer = null; P.toast('Correction requested from ' + esc(D.seById[se].name), { link: ['Track', '#/actions?tab=spocs&kind=followup&status=progress'] });
  };
  P.A.cxDup = (d) => { const m = D.mechById[d.id]; if (!m) return; m.dupFlag = !m.dupFlag; P.log((m.dupFlag ? 'Flagged possible duplicate: ' : 'Cleared duplicate flag: ') + m.name + ' (' + m.id + ')'); S.ver++; P.toast(m.dupFlag ? 'Flagged as possible duplicate · data team notified' : 'Duplicate flag cleared'); };
  P.A.cxE = (d) => {
    const c = caseFind(d.id); if (!c) return; const m = D.mechById[c.mechs[0]]; if (!m || !m.se) return;
    const b = D.beats[m.se]; const ex = b && b.visits.find((v) => v.mech === m.id && v.status === 'planned');
    if (ex) { if (ex.prio === 'High') { P.toast('Already a high-priority stop in today’s plan', { link: ['View plan', P.L.beat(m.se)] }); return; } ex.prio = 'High'; b.version++; b.history.push({ v: b.version, at: P.clock(), by: D.manager.name, note: 'Raised priority: ' + m.name }); }
    else { P.sendNudge({ text: `Please visit ${m.name} soon: repeated visits without an order — find out what’s blocking it.`, ses: [m.se], source: 'Manual', pri: 'High' }); } // client, 12 Nov: no manual visit inserts
    setCase(c, 'In progress', 'Beat priority raised'); S.ver++; P.S.drawer = null; P.toast('Beat priority raised for ' + esc(m.name), { link: ['View plan', P.L.beat(m.se)] });
  };

  /* ================= Bulk action preview ================= */
  const BULK_L = { beat: 'Ask SEs to visit', task: 'Assign follow-up', nudge: 'Nudge SEs' };
  P.A.cxBulk = (d) => { const ids = P.uniq(P.list(d.ids)); if (!ids.length) return; S.bulk = { k: d.k, ids, t: d.t || '', res: null, title: '', due: 'Tomorrow', text: '' }; P.S.modal = { n: 'cxBulk' }; P.S.pop = null; };
  P.A.cxBulkBeat = (d) => P.A.cxBulk({ k: 'beat', ids: d.ids, t: d.t });
  P.A.cxBulkTask = (d) => P.A.cxBulk({ k: 'task', ids: d.ids, t: d.t });
  P.A.cxBulkNudge = (d) => P.A.cxBulk({ k: 'nudge', ids: d.ids, t: d.t });
  P.A.cxBulkExport = (d) => { const n = P.list(d.ids).length; P.toast(`Export queued · ${P.num(n)} selected customers · CSV will be emailed`, { icon: 'download' }); };
  function bulkPlan(b) {
    const fx = facts(); const out = { ok: [], dup: [], inel: [], conf: [] };
    b.ids.forEach((id) => {
      const m = D.mechById[id]; if (!m) { out.inel.push([id, 'Not in scope']); return; }
      if (!m.se) { out.inel.push([id, 'No SE — assign first']); return; }
      const f = fx.get(id);
      if (b.k === 'beat') { if (f.closed) out.inel.push([id, 'Shop closed']); else if (IDX.beat[id] && IDX.beat[id].v.status !== 'missed') out.dup.push([id, 'Already in today’s plan']); else if (['leave', 'off', 'absent'].includes(seOf(m).att.status)) out.conf.push([id, seOf(m).name + ' is ' + P.ATT[seOf(m).att.status][0].toLowerCase()]); else out.ok.push(id); }
      else if (b.k === 'task') { if ((IDX.task[id] || []).length) out.dup.push([id, 'Open task already exists']); else out.ok.push(id); }
      else out.ok.push(id);
    });
    return out;
  }
  P.modals.cxBulk = () => {
    const b = S.bulk; if (!b) return { title: 'Nothing selected', body: '' };
    const pl = bulkPlan(b); const ses = P.uniq(pl.ok.map((id) => D.mechById[id].se));
    const row = (arr, l, tone) => (arr.length ? `<div class="li"><span class="badge ${tone}">${arr.length}</span><div class="lm"><div class="lt"><span>${l}</span></div><div class="ls cx-wrap">${esc(P.uniq(arr.map((x) => x[1])).join(' · '))} — ${arr.slice(0, 4).map((x) => esc((D.mechById[x[0]] || {}).name || x[0])).join(', ')}${arr.length > 4 ? '…' : ''}</div></div></div>` : '');
    if (b.res) {
      const r = b.res;
      return { title: BULK_L[b.k] + ' · result', body: `<div class="stats">${P.stat({ l: 'Succeeded', v: r.ok, tone: r.ok ? 'pos' : '' })}${P.stat({ l: 'Skipped', v: r.skip })}${P.stat({ l: 'Failed', v: r.fail, tone: r.fail ? 'crit' : '' })}</div><div class="row wrap mt12">${r.links.map(([l, h]) => `<a class="btn sm" href="${h}">${esc(l)}</a>`).join('')}</div>`, foot: `<span class="sp"></span><button class="btn primary" data-act="cxBulkClose">Done</button>` };
    }
    const extra = b.k === 'task' ? `<div class="two form mt12"><div class="fld"><label for="cx-bt">Follow-up</label><input class="inp" id="cx-bt" name="title" data-in="cxBulkF" data-k="title" value="${esc(b.title)}" placeholder="Default: Follow up <customer> — <next action>"></div><div class="fld"><label for="cx-bd">Due</label><select class="inp" id="cx-bd" data-ch="cxBulkF" data-k="due">${['Today', 'Tomorrow', 'This week'].map((x) => `<option ${b.due === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div></div>` : b.k === 'nudge' ? `<div class="fld mt12"><label for="cx-bn">Message to each SE</label><textarea class="inp" id="cx-bn" data-in="cxBulkF" data-k="text" maxlength="160" placeholder="Default lists their selected customers">${esc(b.text)}</textarea><span class="hint">One nudge per SE, listing their customers. ${P.permBadge('nudge')}</span></div>` : '';
    return { title: `${BULK_L[b.k]} · preview`, sub: `${b.ids.length} selected · ${ses.length} SE${ses.length === 1 ? '' : 's'} affected · nothing changes until you confirm`, wide: true,
      body: `<div class="list">${row(pl.ok.map((id) => [id, 'Eligible']), b.k === 'nudge' ? `Included (${ses.length} nudges)` : 'Will be applied', 'pos')}${row(pl.dup, 'Duplicates · skipped', 'info')}${row(pl.conf, 'Conflicts · skipped', 'warn')}${row(pl.inel, 'Not eligible · skipped', '')}</div>${extra}
        ${b.k === 'beat' ? `<div class="note mt8">Added as today’s stops after the last planned visit; published plans need re-acknowledgement by the SE. Duplicate stops are never created.</div>` : ''}`,
      foot: `<span class="sp"></span><button class="btn" data-act="cxBulkClose">Cancel</button><button class="btn primary" data-act="cxBulkGo" ${pl.ok.length ? '' : 'disabled'}>Confirm · ${b.k === 'nudge' ? ses.length + ' nudge' + (ses.length === 1 ? '' : 's') : pl.ok.length + ' customer' + (pl.ok.length === 1 ? '' : 's')}</button>` };
  };
  P.I.cxBulkF = (v, el) => { if (S.bulk) S.bulk[el.dataset.k] = v; return false; };
  P.C.cxBulkF = (v, el) => { if (S.bulk) S.bulk[el.dataset.k] = v; };
  P.A.cxBulkClose = () => { S.bulk = null; P.S.modal = null; };
  P.A.cxBulkGo = () => {
    const b = S.bulk; if (!b) return; const pl = bulkPlan(b); const fx = facts(); let ok = 0, fail = 0; const links = [];
    if (b.k === 'beat') { const ses = new Set(); pl.ok.forEach((id) => { const m = D.mechById[id]; if (m.se) { P.sendNudge({ text: `Please visit ${m.name} in the next few days: ${String(fx.get(id).next.l).toLowerCase()}.`, ses: [m.se], source: 'Manual', pri: 'Medium' }); ok++; ses.add(m.se); } else fail++; }); [...ses].slice(0, 3).forEach((s) => links.push(['Plan · ' + D.seById[s].name, P.L.beat(s)])); links.push(['All beat plans', '#/beat']); }
    if (b.k === 'task') { pl.ok.forEach((id) => { const m = D.mechById[id]; const t = P.addTask({ title: b.title || `Follow up ${m.name} — ${fx.get(id).next.l}`, se: m.se, due: b.due, mech: m.id }); if (t) ok++; else fail++; }); links.push(['Track in Needs attention', '#/actions?tab=spocs&kind=followup&status=progress']); }
    if (b.k === 'nudge') { const by = P.groupBy(pl.ok.map((id) => D.mechById[id]), (m) => m.se); Object.entries(by).forEach(([se, ms]) => { P.sendNudge({ text: b.text || `Please follow up: ${ms.slice(0, 3).map((m) => m.name).join(', ')}${ms.length > 3 ? ' +' + (ms.length - 3) + ' more' : ''}`, ses: [se], pri: 'Medium', ack: true }); ok++; }); links.push(['Nudge log', '#/admin?tab=nudgelog']); }
    b.res = { ok, skip: pl.dup.length + pl.conf.length + pl.inel.length, fail, links }; S.ver++;
    if (b.t && P.S.t[b.t]) P.S.t[b.t].sel = [];
    if (ok) P.toast(`${BULK_L[b.k]}: ${ok} done${b.res.skip ? ' · ' + b.res.skip + ' skipped' : ''}`);
  };
  // Client, 12 Nov: the AI owns the beat plan — the CM doesn't insert visits. "Ask SE to visit" sends a pre-written nudge instead.
  P.A.cxBeat = (d) => {
    const m = D.mechById[d.id]; if (!m) return; facts();
    if (!m.se) { P.toast('No SE on this customer · open pool is view only', { err: 1 }); return; }
    const ex = IDX.beat[m.id]; if (ex && ex.v.status !== 'missed') { P.toast('Already in ' + esc(D.seById[ex.se].name) + '’s AI plan at ' + ex.v.time, { link: ['View plan', P.L.beat(ex.se)] }); return; }
    P.S.modal = { n: 'nudge', ses: m.se, text: `Please visit ${m.name} in the next few days: ${String(F(m).next.l || 'priority customer').toLowerCase()}.` };
  };

  // Customer detail page restored to its 13 Nov version (user, 16 Nov): "Add to beat plan" adds the visit to the SE's plan, as it did then
  P.A.cxBeatD = (d) => {
    const m = D.mechById[d.id]; if (!m) return; facts();
    if (!m.se) { P.toast('Assign an SE first', { err: 1 }); return; }
    const ex = IDX.beat[m.id]; if (ex && ex.v.status !== 'missed') { P.toast('Already in ' + esc(D.seById[ex.se].name) + '’s plan at ' + ex.v.time + ' — not added again', { link: ['View plan', P.L.beat(ex.se)] }); return; }
    const v = P.addBeatVisit(m.se, m.id, 'Manager priority · ' + F(m).next.l);
    if (!v) { P.toast('Could not add to the plan', { err: 1 }); return; }
    S.ver++; P.toast(`${esc(m.name)} added to ${esc(seOf(m).name)}’s plan at ${v.time}`, { link: ['View plan', P.L.beat(m.se)] });
  };

  /* ================= Customer profile helpers (kept from the previous module) ================= */
  const SELL_PCT = () => (P.cfg('sell_next_pct') != null ? P.cfg('sell_next_pct') : 0.3);
  const penCache = {};
  function storePen(store) {
    const key = store + ':' + D.orders.length; if (penCache[key]) return penCache[key];
    const buyers = {}; const custs = new Set();
    D.orders.forEach((o) => { if (o.store !== store || o.status === 'Cancelled' || o.kam) return; custs.add(o.mech); o.lines.forEach((l) => { (buyers[l.sku] = buyers[l.sku] || new Set()).add(o.mech); }); });
    const n = Math.max(1, custs.size);
    const ids = [...custs]; const o90 = P.sum(ids, (id) => (D.mechById[id] || {}).orders90 || 0); const oS = D.orders.filter((o) => o.store === store && o.status !== 'Cancelled' && !o.kam).length;
    const k = Math.max(1, o90 / Math.max(1, oS));
    return (penCache[key] = { n: custs.size, k, list: Object.entries(buyers).map(([sku, set]) => ({ sku, share: 1 - Math.pow(1 - set.size / n, k) })).sort((a, b) => b.share - a.share) });
  }
  function custFacts(m, orders) {
    const r = D.seeded(m.id + 'prof'); const liveO2 = orders.filter((o) => o.status !== 'Cancelled' && !o.kam);
    const mtd = P.sum(liveO2.filter((o) => o.daysAgo <= 9), 'amount'); const lm = P.sum(liveO2.filter((o) => o.daysAgo >= 10 && o.daysAgo <= 40), 'amount');
    const returns = P.sum(orders.filter((o) => o.status === 'Returned' || o.status === 'Returning'), 'amount');
    const monthsAgo = Math.floor(m.regDaysAgo / 30);
    const base = m.gmvLife / Math.max(6, monthsAgo + 1); const months = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
    const monthly = months.map((mo, i) => (i === 5 ? mtd : i === 4 ? lm : monthsAgo < 5 - i ? 0 : Math.round(base * (m.life === 'inactive' ? (i < 2 ? 1 : 0.2) : 0.7 + r() * 0.6))));
    const skuAgg = {}; liveO2.forEach((o) => o.lines.forEach((l) => { const k = skuAgg[l.sku] = skuAgg[l.sku] || { sku: l.sku, qty: 0, v: 0, n: 0, last: 999 }; k.qty += l.qty; k.v += l.qty * l.price; k.n++; k.last = Math.min(k.last, o.daysAgo); }));
    return { mtd, lm, returns, monthly, months, top: Object.values(skuAgg).sort((a, b) => b.v - a.v).slice(0, 6) };
  }
  function custAction(m, f, nx) {
    const p = nx ? D.skuById[nx].name.split(' (')[0] : 'Partnr 20W40';
    if (!m.se) return 'Assign an SE so someone owns the next visit.';
    if (f.closed) return 'Shop is confirmed closed — no sales action.';
    if (f.never) return `Get the first order: KYC ${m.kyc === 'Verified' ? 'is verified' : 'is ' + m.kyc.toLowerCase() + ' — finish it first'}; open with ${p}.`;
    if (f.inactive) return `Win back ${m.owner}: last order ${P.daysAgo(m.lastOrderDays).toLowerCase()} — visit with the win-back offer and pitch ${p}.`;
    if (m.opp === 'partnr_switch') return `Switch ${m.owner} from ${m.otherOilBrand || 'his current oil'} to Partnr 20W40 with the 5% two-pack offer.`;
    if (f.decline || f.reorder) return `Order is overdue against a ~${f.cycle}-day cycle — call before the next visit and add ${p}.`;
    return `Keep the regular rhythm and add ${p} — most shops at this dark store already buy it.`;
  }
  function productOpps(m, orders, f2) {
    const bought = new Set(orders.flatMap((o) => o.lines.map((l) => l.sku)));
    const camps = D.campaigns.filter((c) => c.status === 'Active' && c.scope.includes(m.cluster)); const campSku = {}; camps.forEach((c) => c.skus.forEach((s) => { campSku[s] = c; }));
    const pen = storePen(m.store); const out = [];
    f2.top.slice(0, 2).forEach((x) => { const s = D.skuById[x.sku]; if (s) out.push({ s, kind: 'Reorder candidate', why: `Bought ${x.n}× in 45 days (${x.qty} units) · last ${P.daysAgo(x.last).toLowerCase()}${campSku[s.id] ? ' · on offer: ' + campSku[s.id].offer : ''}` }); });
    const nonP = f2.top.map((x) => D.skuById[x.sku]).filter((s) => s && !s.partnr);
    nonP.forEach((s) => { const alt = D.skus.find((p) => p.partnr && p.sub === s.sub && !bought.has(p.id)); if (alt && !out.some((o) => o.s.id === alt.id)) out.push({ s: alt, kind: 'Partnr alternative', why: `Buys ${s.name.split(' (')[0]} (${s.brand}); Partnr own-brand option in ${s.sub.toLowerCase()}${campSku[alt.id] ? ' · ' + campSku[alt.id].offer : ''}` }); });
    pen.list.filter((x) => !bought.has(x.sku) && x.share >= SELL_PCT()).slice(0, 3).forEach((x) => { const s = D.skuById[x.sku]; if (s && !out.some((o) => o.s.id === s.id)) out.push({ s, kind: 'Category gap', why: `${P.pct(x.share)} of buying shops at ${P.storeName(m.store)} buy it (90-day projection) · not bought here yet` }); });
    D.skus.filter((s) => campSku[s.id] && !bought.has(s.id)).slice(0, 2).forEach((s) => { if (!out.some((o) => o.s.id === s.id)) out.push({ s, kind: 'Active offer', why: `${campSku[s.id].name}: ${campSku[s.id].offer}` }); });
    return out.slice(0, 7);
  }

  /* ================= CUSTOMER DETAIL (16 Nov redesign) =================
     Compact header · two tabs (Overview, History & Activity) · Customer details drawer (shop, KYC, ownership, admin actions).
     Reading order on Overview: customer value → AI next action → purchasing → opportunities → SE coverage. */
  const dueT = (d) => (/Overdue/.test(d) ? String(d).replace(/^Overdue/, 'overdue by') : 'due ' + String(d).toLowerCase());
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const TODAY0 = () => new Date(D.now.getFullYear(), D.now.getMonth(), D.now.getDate());
  const dParse = (s) => { const x = /^(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/.exec(String(s || '').trim()); if (!x) return null; let d = new Date(D.now.getFullYear(), MON.indexOf(x[2]), +x[1]); if (d > TODAY0()) d = new Date(D.now.getFullYear() - 1, MON.indexOf(x[2]), +x[1]); return Math.round((TODAY0() - d) / 864e5); };
  const agoParse = (s) => { const t = String(s || ''); if (/^today/i.test(t)) return 0; if (/^yesterday/i.test(t)) return 1; const x = /(\d+)\s*d ago/.exec(t); return x ? +x[1] : dParse(t); };
  const short = (s) => String(s.name || s).split(' (')[0];
  const offerOK = (c) => { if (!c || c.status !== 'Active') return false; const end = dParse(c.end); return end == null || end <= 0; }; // end date today or later
  const offerFor = (skuId, m) => D.campaigns.find((c) => offerOK(c) && c.scope.includes(m.cluster) && c.skus.includes(skuId));
  // Fitment: grade (20W40), scooter oil, or the model after "—"; "Universal" fits any. Unknown fitment is never suggested as a swap.
  const fitOf = (s) => { if (/Universal/.test(s.name)) return '*'; if (s.sub === 'Engine oil') { if (/Scooter/.test(s.name)) return 'Scooter'; const g = /\b(\d+W\d+)\b/.exec(s.name); return g ? g[1] : null; } const t = s.name.split(' — ')[1]; return t ? t.trim() : null; };
  const fits = (a, b) => { const x = fitOf(a), y = fitOf(b); return !!x && !!y && (x === '*' || y === '*' || x === y); };

  /* 12-month order history. The last 45 days are real order rows; earlier months are rebuilt from the customer's order summary
     (lifetime GMV, usual order value, status) so a lapsed or reactivated customer shows when and how often they used to buy. */
  function cdHist(m, live, lastOrd) {
    const r = D.seeded(m.id + 'h12');
    const rows = live.map((o) => ({ d: o.daysAgo, v: o.amount, real: true }));
    if (lastOrd == null) return { rows, prior: null, gap: null };
    const span = Math.min(365, Math.max(0, m.regDaysAgo || 0));
    const first = live.length ? Math.max(...live.map((o) => o.daysAgo)) : lastOrd;
    let end = 46, gap = null;
    if (m.life === 'reactivated') { const g = 62 + Math.floor(r() * 50); end = Math.max(46, first + g); gap = { from: end, to: first, days: end - first }; }
    else if (lastOrd > 45) end = lastOrd;
    if (end >= span - 3) return { rows, prior: null, gap: end < span ? gap : null };
    const aov = m.aov || 2500; const share = Math.min(1, span / Math.max(1, m.regDaysAgo || span));
    const nT = Math.max(2, Math.round((m.gmvLife * share - P.sum(live, 'amount')) / aov));
    let every = ['active', 'atrisk'].includes(m.life) && m.orders90 ? 90 / m.orders90 : (span - end) / nT;
    every = Math.max(5, Math.min(60, every));
    const prior = []; for (let d = end + Math.floor(r() * 4); d < span; d += every * (0.8 + r() * 0.4)) prior.push({ d: Math.round(d), v: Math.round(aov * (0.7 + r() * 0.6) / 10) * 10 });
    return { rows: rows.concat(prior), prior: prior.length ? { every: Math.round(every), n: prior.length, last: prior[0].d, first: prior[prior.length - 1].d } : null, gap };
  }
  const monthOf = (d) => { const x = new Date(D.now); x.setDate(x.getDate() - d); return x.getFullYear() * 12 + x.getMonth(); };
  function cdMonths(hist) {
    const cur = monthOf(0); const ms = Array.from({ length: 12 }, (_, i) => { const k = cur - 11 + i; const mo = k % 12; return { k, l: MON[mo] + (mo === 0 || i === 0 ? ' ’' + String(Math.floor(k / 12)).slice(2) : ''), v: 0, n: 0 }; });
    hist.rows.forEach((o) => { const x = ms.find((y) => y.k === monthOf(o.d)); if (x) { x.v += o.v; x.n++; } });
    return ms;
  }

  function cdCtx(m) {
    const fx = facts(); const f = fx.get(m.id); const se = seOf(m);
    const orders = (IDX.ord[m.id] || []).slice().sort((a, b) => a.daysAgo - b.daysAgo || String(b.time).localeCompare(String(a.time)));
    const live = orders.filter(liveO);
    const ints = (IDX.int[m.id] || []).slice().sort((a, b) => a.day - b.day || b.time.localeCompare(a.time));
    const comps = D.complaints.filter((c) => c.mech === m.id); const tasks = D.tasks.filter((t) => t.mech === m.id);
    const myCases = casesC([m]).filter((c) => c.mechs.length === 1 || c.tr); const openCase = myCases.find((c) => c.isOpen) || myCases.find((c) => c.handled);
    const f2 = custFacts(m, orders);
    const minN = (xs) => { const v = xs.filter((x) => x != null); return v.length ? Math.min(...v) : null; };
    // the customer record and the order list can disagree; the most recent of the two is used everywhere on this page
    const lastOrd = minN([m.lastOrderDays, live.length ? live[0].daysAgo : null]);
    const bv = IDX.beat[m.id];
    const lastVisit = minN([m.lastVisitDays, (ints.find((i) => i.type === 'visit') || {}).day, bv && bv.v.status === 'done' ? 0 : null]);
    const openC = comps.filter((c) => c.status !== 'Resolved'); const pendT = tasks.filter((t) => t.status !== 'Done');
    // 25 Nov user: a single customer's page reads the last 45 days (the order history on record), whatever the page period elsewhere
    const w = { a: 0, b: 29, pa: 30, pb: 59, hasPrev: false, fixed: true }; /* 22 Dec user: the KPI cards read the last 30 days */ const inW = (d, a, b) => d != null && d >= a && d <= b;
    const pO = live.filter((o) => inW(o.daysAgo, w.a, w.b)), prO = live.filter((o) => inW(o.daysAgo, w.pa, w.pb));
    // recent rhythm from the 45-day order list (3+ orders); otherwise the 12-month history says how often they used to buy
    const minF = Math.max(3, +P.cfg('reorder_min_orders') || 0); const oDays = [...new Set(live.map((o) => o.daysAgo))];
    const cyc = oDays.length >= minF ? Math.max(3, Math.round((Math.max(...oDays) - Math.min(...oDays)) / (oDays.length - 1))) : null;
    const ia = +P.cfg('inactive_days'); const never = lastOrd == null; const inactive = !never && lastOrd > ia;
    const hist = cdHist(m, live, lastOrd);
    const react = !!hist.gap;
    const freq = cyc ? { v: cyc, src: `from ${oDays.length} orders in 45 days` } : hist.prior && hist.prior.n >= 3 ? { v: hist.prior.every, src: react ? `before the ${hist.gap.days}-day gap · 12-month history` : inactive ? 'before going inactive · 12-month history' : `from ${hist.prior.n + oDays.length} orders in 12 months` } : null;
    const ctx = { m, f, se, orders, live, ints, comps, tasks, myCases, openCase, f2, lastOrd, bv, lastVisit, openC, pendT, w, pO, prO, cyc, minF, nOrd: oDays.length, never, inactive, hist, react, freq };
    ctx.ops = cdOpps(ctx);
    return ctx;
  }
  P.PAGE_F.mechanic = [];

  function detail(R) {
    syncTransfers();
    const m = D.mechById[R.arg];
    if (!m) return P.card({ body: P.empty('Customer not found', 'It may have been merged or is outside your authorised scope.', 'alert') });
    // old links: ?tab=orders / ?tab=activity land on History & Activity; ?tab=profile scrolls to the profile section once
    const raw = R.q.tab; const tab = ['history', 'orders', 'activity'].includes(raw) ? 'history' : 'overview';
    if (raw === 'profile' && !R._cdOpened) { R._cdOpened = 1; setTimeout(() => { const el = document.getElementById('cd-prof'); if (el) el.scrollIntoView({ block: 'start' }); }, 80); }
    if (!S.cd || S.cd.id !== m.id) S.cd = { id: m.id, ty: '', ev: false };
    const ctx = cdCtx(m);
    const openN = ctx.openC.length + ctx.pendT.length + (m.followUp ? 1 : 0);
    const tabs = P.tabs([{ id: 'overview', l: 'Overview' }, { id: 'history', l: 'History & Activity', c: openN || '', tone: ctx.openC.length ? 'crit' : '' }], tab, (id) => P.L.mech(m.id) + (id === 'overview' ? '' : '?tab=' + id));
    return `<div class="cd">${cdHeader(ctx)}${tabs}${tab === 'history' ? cdHistory(ctx) : cdOverview(ctx)}</div>`;
  }

  /* ---------- Header: identity · call (icon) · send nudge · Add to beat plan · ⋯ (edit, duplicate, transfer) ---------- */
  function cdHeader(ctx) {
    const { m, f, se } = ctx;
    const kycT = { Verified: 'pos', 'KYC pending': 'warn', Registered: 'info' }[m.kyc] || '';
    const msg = se ? esc(`About ${m.name} (${m.id}): ${f.next.l}`) : '';
    const opt = (ic, l, attrs) => `<div class="opt" ${attrs}>${sm(ic, 13)} ${l}</div>`;
    const more = [
      opt('edit', 'Edit details', `data-act="modal" data-n="cxEdit" data-id="${m.id}"`),
      opt('copy', m.dupFlag ? 'Clear duplicate flag' : 'Flag possible duplicate', `data-act="cxDup" data-id="${m.id}"`),
      opt('swap', 'Transfer request', `data-act="drawer" data-n="cxTransfers" data-mech="${m.id}"`),
    ].join('');
    const pid = 'cdmore-' + m.id;
    const moreBtn = `<span class="cx-rm" data-stop="1"><button class="btn icon" id="b-${pid}" data-act="pop" data-id="${pid}" aria-haspopup="true" aria-expanded="${P.S.pop === pid}" aria-label="More actions" title="More actions">${sm('more', 16)}</button>${P.S.pop === pid ? `<div class="pop r cx-rowpop" data-for="b-${pid}">${more}</div>` : ''}</span>`;
    const call = se ? `<button type="button" class="btn icon" data-act="call" data-se="${se.id}" aria-label="Call ${esc(se.name)}" title="Call ${esc(se.name)} (SE)">${P.ic('phone')}</button>` : `<button type="button" class="btn icon" disabled title="No SE assigned" aria-label="Call SE">${P.ic('phone')}</button>`;
    /* 22 Dec user: customers are not nudged. Send message writes to the customer on WhatsApp */ void msg;
    const nudge = `<button type="button" class="btn" data-act="modal" data-n="cxMsg" data-mech="${m.id}">${P.ic('send')}Send message</button>`;
    const primary = !se ? (needsRe(m) ? P.btn('Reassign SE', { act: 'cxReOpen', args: { ids: m.id }, cls: 'primary', icon: 'swap' }) : `<button type="button" class="btn primary" disabled title="No SE assigned · Sales ops assigns new customers">${P.ic('route')}Add to beat plan</button>`)
      : P.btn('Add to beat plan', { act: 'cxBeatD', args: { id: m.id }, cls: 'primary', icon: 'route', dis: f.closed });
    const badges = [statusB(f), P.badge('KYC ' + String(m.kyc || '').toLowerCase(), kycT), m.pendingTransfer ? P.badge('Transfer pending', 'warn') : '', m.shopStatus ? P.badge(m.shopStatus.s, /Closed/.test(m.shopStatus.s) ? 'crit' : 'out') : '', m.dupFlag ? P.badge('Possible duplicate', 'warn') : ''].join('');
    return `<section class="card cd-h">${P.av(m.owner, null, 'cd-avp')}
      <div class="cd-hm"><div class="cd-ht"><h2>${esc(m.name)}</h2>${badges}</div>
        <div class="cd-meta"><span>${m.id}</span><span>${sm('users', 13)} ${se ? `SE <a href="${P.L.se(se.id)}">${esc(se.name)}</a>` : 'No SE · Open Pool'}</span><span>${sm('store', 13)} ${esc(P.storeName(m.store))}</span></div></div>
      <div class="cd-ha">${call}${nudge}${primary}${moreBtn}</div></section>`;
  }

  /* ---------- Overview ---------- */
  function cdOverview(ctx) {
    return `${cdKpis(ctx)}${cdAiCard(ctx)}${cdTrend(ctx)}${ctx.live.length ? `<div class="grid cd-g2m">${cdMix(ctx)}</div>` : ''}${cdOppCard(ctx)}${cdCoverage(ctx)}${cdProfile(ctx)}`;
  }


  function cdKpis(ctx) {
    const { m, w, pO, prO, lastOrd, minF, nOrd, freq, react, inactive } = ctx; const per = P.per(); const cmpL = per.cmpL || 'vs previous period';
    const g = (xs) => P.sum(xs, 'amount'); const pv = (xs) => P.sum(xs, 'partnr');
    const qO = pO.filter((o) => o.qualifying), qP = prO.filter((o) => o.qualifying);
    const aov = qO.length ? g(qO) / qO.length : null, aovP = qP.length ? g(qP) / qP.length : null;
    const ps = g(pO) ? pv(pO) / g(pO) : null, psP = g(prO) ? pv(prO) / g(prO) : null;
    const chip = (c, p, pts) => {
      if (w.fixed) return null;
      if (!w.hasPrev) return { h: '<span class="c5-chip" title="Order data covers 45 days">No comparison</span>', good: null };
      if (c == null && p == null) return { h: '<span class="c5-chip">No orders either period</span>', good: null };
      if (c == null || p == null || (!pts && !p)) return { h: `<span class="c5-chip" title="${esc(cmpL)}">${p == null || !p ? (c ? 'New this period' : 'No change') : 'None this period'}</span>`, good: p && !c ? false : null };
      const ch = pts ? (c - p) * 100 : (c - p) / p * 100; const flat = Math.abs(ch) < 0.5;
      return { h: `<span class="c5-chip ${flat ? '' : ch > 0 ? 'up' : 'dn'}" title="${esc(cmpL)}">${flat ? '' : ch > 0 ? '▲ ' : '▼ '}${Math.abs(ch).toFixed(1)}%</span>`, good: flat ? null : ch > 0 };
    };
    const card = (l, ic, v, c, line, tip, noCmp) => `<div class="cc5 c5-kpi cx-k6 cx-kstatic ${c && c.good === false ? 'cx-kbad' : ''}" title="${esc(tip)}"><div class="c5-kh"><span>${l}</span><span class="c5-ic">${P.ic(ic)}</span></div><div class="c5-hero"><b class="num">${v}</b></div><div class="cx-k6-f"><span class="cx-k6-pc">${c ? c.h + (!noCmp && w.hasPrev && !/No comparison/.test(c.h) ? ` <span class="cd-cmp">${esc(cmpL)}</span>` : '') : ''}</span><span class="cx-k6-l" title="${esc(line.replace(/<[^>]+>/g, ''))}">${line}</span></div></div>`;
    const lastTxt = lastOrd == null ? 'never ordered' : 'last order ' + (lastOrd === 0 ? 'today' : lastOrd === 1 ? 'yesterday' : dAgo(lastOrd));
    const late = freq && lastOrd != null ? lastOrd - freq.v : null;
    const freqChip = !freq || lastOrd == null ? null : react ? { h: '<span class="c5-chip up">Reactivated</span>', good: true } : inactive ? { h: `<span class="c5-chip dn">Lapsed · ${lastOrd} d since last order</span>`, good: false } : late > 0 ? { h: `<span class="c5-chip dn">▼ ${late} d past cycle</span>`, good: false } : { h: '<span class="c5-chip up">On cycle</span>', good: true };
    return `<div class="cx-kpis cx-kpis4 cx-k6s cd-k">
      ${card('GMV · last 30 days', 'rupee', P.inr(g(pO), { full: 1 }), chip(g(pO), w.hasPrev ? g(prO) : null), `${pO.length} order${pO.length === 1 ? '' : 's'} · ${lastTxt}`, 'Delivered and open orders in the selected period (cancelled, not delivered and KAM orders excluded)')}
      ${card('Avg order value', 'receipt', aov == null ? '—' : P.inr(aov, { full: 1 }), aov == null && aovP == null ? null : chip(aov, aovP), aov == null ? 'No qualifying orders in 30 days' : `Across ${qO.length} qualifying order${qO.length === 1 ? '' : 's'}`, 'Average value of qualifying orders in the selected period')}
      ${card('Purchase frequency', 'clock', freq ? `~${freq.v} days` : '—', freqChip, freq ? `Typical gap · ${freq.src}` : lastOrd == null ? 'Never ordered' : `Not enough history · ${nOrd} order${nOrd === 1 ? '' : 's'} on record (needs ${minF}+)`, 'Typical days between orders. Uses the last 45 days when there are ' + minF + '+ orders, otherwise the 12-month history; not shown without enough orders.', 1)}
      ${card('Partnr share', 'shield', ps == null ? '—' : P.pct(ps), ps == null && psP == null ? null : chip(ps, psP, 1), ps == null ? 'No purchases in 45 days' : `${P.inr(pv(pO))} of ${P.inr(g(pO))}`, 'Share of this customer’s GMV from Partnr-branded products in the selected period')}
    </div>`;
  }

  /* ---------- AI customer intelligence: one recommendation, aware of what is already planned ---------- */
  function cdAI(ctx) {
    const { m, f, se, lastOrd, bv, openC, ints, pendT, ops, lastVisit, pO, live, cyc, never, inactive, prO, react, hist } = ctx; const rf = +P.cfg('reorder_factor') || 1.5;
    const store = P.storeName(m.store); const covC = +P.cfg('coverage_cycle_days');
    const planned = bv && ['planned', 'inprogress'].includes(bv.v.status) ? `visit planned today at ${bv.v.time}` : null;
    const pendNo = pendT.find((t) => !/Overdue/.test(t.due));
    const sched = planned || (pendNo ? `follow-up “${pendNo.title}” due ${String(pendNo.due).toLowerCase()}` : null) || (m.followUp && !/Overdue/.test(m.followUp.due) ? `commitment due ${String(m.followUp.due).toLowerCase()}` : null);
    const last = ints[0]; const lastC = last ? `${last.type === 'visit' ? 'Visit' : 'Call'} ${last.day === 0 ? 'today' : last.day === 1 ? 'yesterday' : last.day + ' days ago'} · ${last.outcome}` : null;
    const top = ops[0]; const alt = ops.find((o) => o.kind === 'Partnr alternative');
    const g45 = P.sum(live, 'amount'); const share45 = g45 ? P.sum(live, 'partnr') / g45 : null;
    const ev = []; let o;
    const lo = lastOrd == null ? 'never' : lastOrd === 0 ? 'today' : lastOrd + ' days ago';
    if (f.closed) o = { tag: 'Shop closed', rec: 'No sales action — the shop is reported closed', why: `${m.shopStatus.s} · reported by ${m.shopStatus.by} ${m.shopStatus.at}.`, seA: 'Confirm the closure on the next visit nearby. No pitch needed.', fu: false };
    else if (!se) o = { tag: 'No owner', rec: needsRe(m) ? 'Reassign this customer to an SE' : 'Waiting for Sales ops to assign an SE', why: `In the Open Pool for ${m.unassignedDays || 0} days${m.prevOwner ? ', previously with ' + m.prevOwner : ''} · lifetime GMV ${P.inr(m.gmvLife)}.`, seA: 'Once assigned, the new SE should visit within 3 days to introduce themselves.', fu: false, btn: needsRe(m) ? P.btn('Reassign SE', { act: 'cxReOpen', args: { ids: m.id }, cls: 'sm primary' }) : '' };
    else if (openC.length) { const c = openC[0]; o = { tag: 'Service issue', rec: `Resolve the open ${c.type.toLowerCase()} complaint before selling`, why: `${c.id} on ${c.order} has been open ${c.ageH} h · owner ${c.owner}. Pitching while it is open risks the relationship.`, seA: `Call ${m.owner} to confirm the fix (${String(c.followUp || 'next step pending').toLowerCase()}); hold new product pitches until it is closed.`, fu: true, btn: P.btn('View complaint', { act: 'drawer', args: { n: 'complaint', id: c.id }, cls: 'sm' }) }; ev.push(`Complaint ${c.id}: ${c.type}, severity ${c.sev}, status ${c.status}`); }
    else if (f.cov.k === 'overdue') o = { tag: 'Missed follow-up', rec: /missed/i.test(f.cov.d) ? 'Recover today’s missed visit' : 'Close the overdue follow-up', why: `${f.cov.d}${m.followUp ? ` · customer asked: “${m.followUp.note}”` : ''}.`, seA: `Call ${m.owner} today and agree a new visit time${top ? `; carry ${short(top.s)}` : ''}.`, fu: !m.followUp };
    else if (never) { const gap = ops.find((x) => x.kind === 'Category gap'); o = { tag: 'First order', rec: 'Win the first order', why: `Registered ${dAgo(m.regDaysAgo)} and has not ordered yet · KYC ${m.kyc === 'KYC pending' ? 'pending' : m.kyc.toLowerCase()}.`, seA: m.kyc === 'Verified' ? `Visit with ${gap ? short(gap.s) : 'a starter pack'}${gap ? ` — ${P.pct(gap.share)} of buying shops at ${store} buy it` : ''}.` : 'Finish KYC on the next visit first; orders cannot be placed until it is verified.', fu: true }; }
    else if (inactive) { const wb = D.campaigns.find((c) => offerOK(c) && c.scope.includes(m.cluster) && /win|back/i.test(c.name)); o = { tag: 'Win-back', rec: `Win back: no order for ${lastOrd} days`, why: `Lifetime GMV ${P.inr(m.gmvLife)} · ${m.orders90 ? m.orders90 + ' orders in the 90 days before' : 'ordered before'} · last visit ${lastVisit == null ? 'never' : lastVisit + ' days ago'}.`, seA: `Visit with ${wb ? 'the ' + wb.name + ' offer (' + wb.offer + ')' : 'a win-back offer'}${top ? ' and pitch ' + short(top.s) : ''}.`, fu: true }; }
    else if (react && hist.gap.to <= 45) { const pr = hist.prior; o = { tag: 'Reactivated', rec: 'Lock in the reactivation with a second, regular order', why: `Ordered again ${dAgo(hist.gap.to)} after ${hist.gap.days} days without an order${pr ? ` · used to order about every ~${pr.every} days` : ''}. The next order decides whether the habit returns.`, seA: `Visit within ${pr ? Math.min(14, pr.every) : 10} days of the last order${top ? ' and pitch ' + short(top.s) : ''}; confirm what brought them back.`, fu: true }; ev.push(`Gap before reactivation: ${hist.gap.days} days`); }
    else if (cyc && lastOrd > cyc * rf) { const ro = ops.find((x) => x.kind === 'Reorder'); o = { tag: 'Reorder overdue', rec: 'Follow up on the overdue reorder', why: `Last order ${lo} against a usual ~${cyc}-day gap · ${P.inr(P.sum(pO, 'amount'))} this period vs ${P.inr(P.sum(prO, 'amount'))} before.`, seA: `Call before the next visit and suggest a reorder${ro ? ' of ' + short(ro.s) : ''}.`, fu: true }; }
    else if (alt && (share45 == null || share45 < 0.3)) o = { tag: 'Brand switch', rec: `Switch ${short(alt.from)} to ${short(alt.s)}`, why: `Partnr is ${share45 == null ? 'not bought' : P.pct(share45)} of this customer’s spend (45 days) · ${alt.why}.`, seA: `Pitch ${short(alt.s)} on the next visit${alt.offer ? ` with “${alt.offer.offer}” (till ${alt.offer.end})` : ''}.`, fu: true };
    else if (f.priority && (lastVisit == null || lastVisit > covC)) o = { tag: 'Coverage gap', rec: `Plan a visit: no visit for ${lastVisit == null ? 'ever' : lastVisit + ' days'}`, why: `Priority customer outside the ${covC}-day visit cycle · ${pO.length} order${pO.length === 1 ? '' : 's'} this period.`, seA: `Visit this week${top ? ' and pitch ' + short(top.s) : ''}.`, fu: true };
    else if (m.followUp) o = { tag: 'Commitment', rec: 'Deliver on the open commitment', why: `Customer asked: “${m.followUp.note}” · due ${String(m.followUp.due).toLowerCase()}.`, seA: 'Bring what was promised on the next visit and confirm the order.', fu: false };
    else if (top) o = { tag: top.kind, rec: `Pitch ${short(top.s)}`, why: top.why + '.', seA: `Add ${short(top.s)} to the next order conversation${top.offer ? ` (offer: ${top.offer.offer})` : ''}.`, fu: true };
    else o = { tag: 'On track', rec: 'No action needed — buying on cycle', why: `Last order ${lo}${cyc ? ' · usual gap ~' + cyc + ' days' : ''} · nothing open.`, seA: 'Keep the regular visit rhythm.', fu: false };
    // evidence, always from records on this page
    if (lastOrd != null) ev.push(`Last order ${lo} · ${ctx.nOrd} order${ctx.nOrd === 1 ? '' : 's'} in the last 45 days${cyc ? ` · usual gap ~${cyc} days` : ''}`);
    if (share45 != null) ev.push(`Partnr share ${P.pct(share45)} of ${P.inr(g45, { full: 1 })} bought in the last 45 days`);
    ev.push(lastC ? `Last contact: ${lastC} (${D.seById[last.se].name})` : `No calls or visits logged in the last 3 days · last visit ${lastVisit == null ? 'never' : lastVisit === 0 ? 'today' : lastVisit + ' days ago'}`);
    if (sched) ev.push('Already scheduled: ' + sched);
    if (top && o.tag !== top.kind) ev.push(`Top opportunity: ${short(top.s)} (${top.kind.toLowerCase()})`);
    // never ask for what is already planned
    if (sched && o.fu) { o.seA = `Use the ${sched}: ${o.seA.charAt(0).toLowerCase()}${o.seA.slice(1)}`; o.fu = false; o.note = 'Already scheduled · ' + sched; }
    if (last && last.outcome === 'Not interested' && last.day <= 2) o.seA += ' Last contact said “not interested”, so lead with the offer, not the product.';
    o.ev = ev; o.share = `${m.name} (${m.id}): ${o.rec}. ${o.seA}`.slice(0, 300);
    return o;
  }
  function cdAiCard(ctx) {
    const { m, se } = ctx; const o = cdAI(ctx);
    const open = !!S.cd.ev;
    const acts = [o.btn || '',
      se && o.fu ? P.btn('Assign follow-up', { act: 'cxBulk', args: { k: 'task', ids: m.id }, cls: 'sm' }) : '',
      `<button type="button" class="btn sm primary" data-act="cdEv" aria-expanded="${open}">${sm(open ? 'up' : 'down', 13)} ${open ? 'Hide evidence' : 'Show evidence'}</button>`].join('');
    return `<section class="cx-aid cd-ai"><div class="cx-aid-h">${sm('sparkle', 16)}<div class="t"><b>AI customer intelligence</b></div></div>
      <p class="cd-ai-one" title="${esc(o.why)}"><b>${esc(o.rec)}.</b> ${esc(String(o.why).split(' · ')[0])}. ${esc(o.seA)}</p>
      ${open ? `<div class="cd-ev"><span class="l">Evidence · from this customer’s records</span><ul>${o.ev.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      <div class="cd-ai-f">${o.note ? `<span class="cd-ai-n">${sm('check', 12)} ${esc(o.note)}</span>` : ''}<span class="cd-ai-a">${acts}</span></div></section>`;
  }
  P.A.cdEv = () => { S.cd.ev = !S.cd.ev; };

  /* ---------- Purchase trend: weekly for a regular buyer; monthly (12 months) for a lapsed or reactivated one ---------- */
  function cdTrend(ctx) {
    const { m, live, hist, lastOrd, react, inactive } = ctx;
    if (!hist.rows.length) return P.card({ t: 'Purchase trend', cls: 'cd-tr', body: `<div class="cd-none">${sm('cart', 14)} ${lastOrd == null ? 'Never ordered — no purchase history yet.' : 'No orders on record.'}</div>` });
    const monthly = react || inactive || !live.length;
    let chart, ins, sub;
    if (monthly) {
      const ms = cdMonths(hist); const cur = ms.length - 1;
      chart = P.ch.bars({ labels: ms.map((x) => x.l), series: [{ v: ms.map((x) => x.v), l: 'GMV', c: (i) => (i === cur ? '#163a7f' : '#8fb0e8') }], fmt: (v) => P.inr(v, { k: 1 }), h: 190 });
      const pr = hist.prior; const nowN = ms[cur].n;
      if (react) ins = `<span class="cd-pi-flag up">Reactivated</span> Ordered again ${dAgo(hist.gap.to)} after <b>${hist.gap.days} days</b> without an order${pr ? ` · before that, about every ~${pr.every} days (${pr.n} orders, last on ${dAgo(pr.last)})` : ''} · ${nowN} order${nowN === 1 ? '' : 's'} this month`;
      else if (inactive) ins = `<span class="cd-pi-flag dn">Lapsed</span> No order for <b>${lastOrd} days</b> (last on ${dAgo(lastOrd)})${pr && pr.n > 1 ? ` · used to order about every ~${pr.every} days` : ''}`;
      else ins = `Last order ${dAgo(lastOrd)}`;
      sub = 'GMV by month · last 12 months';
    } else {
      const wk = Array.from({ length: 7 }, (_, i) => P.sum(live.filter((x) => Math.floor(x.daysAgo / 7) === 6 - i), 'amount'));
      const wkN = Array.from({ length: 7 }, (_, i) => live.filter((x) => Math.floor(x.daysAgo / 7) === 6 - i).length);
      chart = P.ch.bars({ labels: ['6 wk ago', '5 wk', '4 wk', '3 wk', '2 wk', 'Last wk', 'This wk'], series: [{ v: wk, l: 'GMV', c: (i) => (i === 6 ? '#163a7f' : '#8fb0e8') }], fmt: (v) => P.inr(v, { k: 1 }), h: 190 });
      const a = (wk[5] + wk[6]) / 2, b = (wk[2] + wk[3] + wk[4]) / 3; const na = wkN[5] + wkN[6], nb = wkN[2] + wkN[3] + wkN[4];
      const ch = b ? (a - b) / b : null;
      ins = !a && !b ? `<span class="cd-pi-flag dn">No orders in the last 5 weeks</span>` : ch == null ? `<span class="cd-pi-flag up">Started buying again</span> after 3 quiet weeks` : Math.abs(ch) < 0.15 ? `<span class="cd-pi-flag">Steady</span> vs the 3 weeks before` : `<span class="cd-pi-flag ${ch > 0 ? 'up' : 'dn'}">${ch > 0 ? 'Buying more' : 'Buying less'} · ${ch > 0 ? '▲' : '▼'} ${Math.abs(ch * 100).toFixed(0)}%</span> vs the 3 weeks before`;
      void na; void nb;
      sub = 'GMV by week · last 45 days';
    }
    return P.card({ t: 'Purchase trend', cls: 'cd-tr', sub, body: `${chart}<div class="cd-pi-i">${ins}</div>${monthly ? '<div class="cd-pi-n">Months before October come from the customer’s order summary; order-level detail covers the last 45 days.</div>' : ''}` });
  }
  /* ---------- Category & brand contribution: thick bars, share at the bar, value on the right ---------- */
  function cdMix(ctx) {
    const { live } = ctx;
    const byCat = {}, byBrand = {}; let tot = 0;
    live.forEach((x) => x.lines.forEach((l) => { const s = D.skuById[l.sku]; if (!s) return; const v = l.qty * l.price; tot += v; const c = (D.categories.find((y) => y.id === s.cat) || {}).name || 'Other'; byCat[c] = (byCat[c] || 0) + v; byBrand[s.brand] = (byBrand[s.brand] || 0) + v; }));
    if (!tot) return ['Category contribution', 'Brand contribution'].map((t) => P.card({ t, cls: 'cd-mx', body: `<div class="cd-none">${sm('cart', 14)} No orders in the last 45 days to break down.</div>` })).join('');
    const rows = (ob, n) => { const xs = Object.entries(ob).filter(([k]) => k !== 'Other').sort((a, b) => b[1] - a[1]); const top = xs.slice(0, n); const rest = P.sum(xs.slice(n), (x) => x[1]) + (ob.Other || 0); /* 25 Nov: one "Others" row */ if (rest > 0) top.push(['Others', rest]); return top; };
    /* 23 Dec user: bars are sized against the top row (Figma Ranked row), the share stays the share of the total */
    const bar = (mx) => ([l, v]) => { const p = v / tot; const wd = Math.max(1.5, (v / mx) * 100); const inside = wd > 78; const cls = l === 'Partnr' ? 'pn' : l === 'Others' ? 'ot' : '';
      return `<div class="cd-bar ${cls}"><span class="cd-bar-l" title="${esc(l)}">${esc(l)}</span><span class="cd-bar-t"><i style="width:${wd.toFixed(1)}%"></i><em class="${inside ? 'in' : ''}" style="${inside ? `right:calc(${(100 - wd).toFixed(1)}% + 8px)` : `left:calc(${wd.toFixed(1)}% + 8px)`}">${P.pct(p)}</em></span><span class="cd-bar-v">${P.inr(v)}</span></div>`; };
    /* 23 Dec user: category and brand are two sections (Figma "Customers/Category contribution" and "Customers/Brand contribution"), side by side under Purchase trend */
    const sub = `Last 45 days · ${P.inr(tot, { full: 1 })} across ${live.length} order${live.length === 1 ? '' : 's'}`;
    const list = (ob) => { const rs = rows(ob, 4); const mx = Math.max(...rs.map((r) => r[1])); return rs.map(bar(mx)).join(''); };
    return P.card({ t: 'Category contribution', cls: 'cd-mx', sub, body: list(byCat) })
      + P.card({ t: 'Brand contribution', cls: 'cd-mx', sub, body: `${list(byBrand)}${!byBrand.Partnr ? '<div class="cd-pi-n">No Partnr products bought in this window.</div>' : ''}` });
  }
  P.C.cxOF = (v, el) => { S.otab[el.dataset.k] = v; };

  /* ---------- Sales opportunities: ranked; evidence source always stated ---------- */
  function cdOpps(ctx) {
    const { m, live, f } = ctx; if (f.closed) return [];
    const agg = {};
    live.forEach((o) => o.lines.forEach((l) => { const a = agg[l.sku] = agg[l.sku] || { sku: l.sku, ords: new Set(), qty: 0, v: 0, last: 999, first: -1 }; a.ords.add(o.id); a.qty += l.qty; a.v += l.qty * l.price; a.last = Math.min(a.last, o.daysAgo); a.first = Math.max(a.first, o.daysAgo); }));
    const bought = new Set(Object.keys(agg)); const subsBought = new Set([...bought].map((id) => (D.skuById[id] || {}).sub));
    const out = []; const add = (x) => { if (!out.some((y) => y.s.id === x.s.id)) out.push(x); };
    Object.values(agg).forEach((a) => {
      const s = D.skuById[a.sku]; const n = a.ords.size; if (!s || n < 2) return; // one order is not a buying pattern
      const every = Math.max(3, Math.round((a.first - a.last) / (n - 1)));
      if (a.last < Math.max(4, every * 0.9)) return; // bought recently — not due yet
      const offer = offerFor(s.id, m);
      add({ s, kind: 'Reorder', src: 'This customer', why: `Bought in ${n} orders (${a.qty} units) about every ${every} days · last ${a.last} days ago`, offer, score: (a.v / n) * Math.min(2, a.last / every) + (offer ? 300 : 0) });
    });
    Object.values(agg).sort((a, b) => b.v - a.v).forEach((a) => {
      const s = D.skuById[a.sku]; if (!s || s.partnr) return;
      const alts = D.skus.filter((p) => p.partnr && p.sub === s.sub && fits(p, s) && !bought.has(p.id)); if (!alts.length) return;
      const alt = alts.find((p) => offerFor(p.id, m)) || alts[0]; const offer = offerFor(alt.id, m);
      const fit = fitOf(alt) === '*' ? 'universal fit' : fitOf(s) === 'Scooter' ? 'scooter oil' : (s.sub === 'Engine oil' ? 'same ' + fitOf(s) + ' grade' : 'fits ' + fitOf(s));
      add({ s: alt, from: s, kind: 'Partnr alternative', src: 'This customer', why: `Spends ${P.inr(a.v)} on ${short(s)}${short(s).startsWith(s.brand) ? '' : ' (' + s.brand + ')'} in 45 days · ${short(alt)}: ${fit}`, offer, score: a.v * 1.3 + (offer ? 500 : 0) });
    });
    const gapSubs = new Set();
    storePen(m.store).list.filter((x) => !bought.has(x.sku) && x.share >= SELL_PCT()).forEach((x) => {
      let s = D.skuById[x.sku]; if (!s || subsBought.has(s.sub) || gapSubs.has(s.sub)) return; // buys the category already → a swap, not a gap; one product per category
      if (!s.partnr) { const p = D.skus.find((y) => y.partnr && y.sub === s.sub && fits(y, s) && !bought.has(y.id)); if (p) s = p; } // lead with the Partnr product when one fits
      gapSubs.add(s.sub); const offer = offerFor(s.id, m);
      add({ s, kind: 'Category gap', src: P.storeName(m.store) + ' dark store', share: x.share, why: `${P.pct(x.share)} of buying shops at ${P.storeName(m.store)} buy ${s.sub.toLowerCase()} like this · not bought here in 45 days`, offer, score: x.share * s.price * 4 + (offer ? 300 : 0) });
    });
    return out.sort((a, b) => b.score - a.score).slice(0, 8);
  }
  const KIND_T = { Reorder: 'info', 'Partnr alternative': 'gold', 'Category gap': 'out' };
  function cdOppRow(m, se, x, i) {
    return `<div class="cd-op" data-act="drawer" data-n="cxOpp" data-id="${m.id}" data-i="${i}" role="button" tabindex="0" title="Open details"><div class="cd-op-m"><div class="cd-op-t"><b>${esc(short(x.s))}</b>${P.badge(x.kind, KIND_T[x.kind])}</div><div class="cd-op-w">${esc(x.why)}${x.offer ? ` · <span class="cd-off">${esc(x.offer.offer)}</span>` : ''}</div><div class="cd-op-s">${sm(x.src === 'This customer' ? 'user' : 'store', 11)} ${x.src === 'This customer' ? 'From this customer’s orders' : 'From ' + esc(x.src) + ' buying'}</div></div>${se ? `<button type="button" class="btn xs" data-act="nudge" data-se="${se.id}" data-text="${esc(`${m.name} (${m.id}): pitch ${short(x.s)} — ${x.why}${x.offer ? ' · ' + x.offer.offer : ''}`.slice(0, 220))}">Share with SE</button>` : ''}</div>`;
  }
  function cdOppCard(ctx) {
    const { m, se } = ctx; let ops = ctx.ops; const ai0 = cdAI(ctx); /* 25 Nov user: the AI recommendation above is not repeated here */ ops = ops.filter((x) => !(ai0 && ai0.rec && ai0.rec.indexOf(short(x.s)) >= 0)); const n = Math.min(3, ops.length); if (!ops.length) return ''; // nothing beyond the recommendation above: no empty card
    const card = (x) => `<div class="cx-aic cd-oc" data-act="drawer" data-n="cxOpp" data-id="${m.id}" data-i="${ctx.ops.indexOf(x)}" role="button" tabindex="0" title="Open details"><div class="h"><b>${esc(short(x.s))}</b>${P.badge(x.kind, KIND_T[x.kind])}</div><p>${esc(x.why)}${x.offer ? ` · <span class="cd-off">${esc(x.offer.offer)}</span>` : ''}</p><div class="cd-oc-f"><span class="cd-op-s">${sm(x.src === 'This customer' ? 'users' : 'store', 11)} ${x.src === 'This customer' ? 'From this customer’s orders' : 'From ' + esc(x.src) + ' buying'}</span>${se ? `<button type="button" class="btn xs" data-act="nudge" data-se="${se.id}" data-text="${esc(`${m.name} (${m.id}): pitch ${short(x.s)} — ${x.why}${x.offer ? ' · ' + x.offer.offer : ''}`.slice(0, 220))}">${sm('send', 12)} Share with SE</button>` : ''}</div></div>`;
    return `<section class="cx-aid cd-aio"><div class="cx-aid-h">${sm('sparkle', 16)}<div class="t"><b>AI sales opportunities</b></div>${ops.length > 3 ? `<button type="button" class="linkbtn cx-aid-va" data-act="drawer" data-n="cxOpps" data-id="${m.id}">View all ${ops.length} ${sm('right', 12)}</button>` : ''}</div>
      ${`<div class="cd-aio-g">${ops.slice(0, 3).map(card).join('')}</div>`}</section>`;
  }
  P.drawers.cxOpps = (d) => { const m = D.mechById[d.id]; const ctx = cdCtx(m); return { title: 'Sales opportunities', sub: esc(m.name) + ' · ' + ctx.ops.length + ' ranked', body: `<div class="cd-ops">${ctx.ops.map((x, i) => cdOppRow(m, ctx.se, x, i)).join('')}</div><div class="note mt12">Reorders and Partnr alternatives come from this customer’s orders (45 days). Category gaps come from what other shops at the same dark store buy. Alternatives are only shown when the fitment or grade matches; offers only while active.</div>` }; };
  P.drawers.cxOpp = (d) => {
    const m = D.mechById[d.id]; const ctx = cdCtx(m); const x = ctx.ops[+d.i]; if (!x) return { title: 'Opportunity', body: P.empty('No longer available', 'The recommendation changed after recent activity.', 'box') };
    const se = ctx.se; const sub = ctx.live.flatMap((o) => o.lines.map((l) => ({ o, l }))).filter(({ l }) => (D.skuById[l.sku] || {}).sub === x.s.sub);
    return { title: esc(short(x.s)), sub: `${esc(x.kind)} · ${esc(m.name)}`,
      body: P.kvList([['Product', `<a href="${P.L.sku(x.s.id)}">${esc(x.s.name)}</a>`], ['Brand', esc(x.s.brand) + (x.s.partnr ? ' ' + P.badge('Own brand', 'gold') : '')], ['Price', P.inr(x.s.price, { full: 1 })], ['Why', esc(x.why)], ['Evidence', esc(x.src === 'This customer' ? 'This customer’s orders · last 45 days' : x.src + ' · 90-day buying projection')], ['Offer', x.offer ? `${esc(x.offer.offer)} <span class="muted small">· ${esc(x.offer.name)} · till ${esc(x.offer.end)}</span>` : '<span class="muted">No active offer</span>'], x.from ? ['Replaces', esc(x.from.name) + ' · fitment checked'] : null])
        + `<div class="sec-t mt12">${esc(x.s.sub)} bought by this customer · 45 days</div>${sub.length ? sub.slice(0, 6).map(({ o, l }) => `<div class="small">${dAgo(o.daysAgo)} · ${esc((D.skuById[l.sku] || {}).name || l.sku)} · ${l.qty} × ${P.inr(l.price)}</div>`).join('') : '<div class="muted small">None</div>'}`,
      foot: `<a class="btn" href="${P.L.sku(x.s.id)}">View product</a><span class="sp"></span>${se ? `<button class="btn" data-act="task" data-se="${se.id}" data-mech="${m.id}" data-title="${esc('Pitch ' + short(x.s) + ' at ' + m.name)}">Assign follow-up</button><button class="btn primary" data-act="nudge" data-se="${se.id}" data-text="${esc(`${m.name} (${m.id}): pitch ${short(x.s)} — ${x.why}`.slice(0, 220))}">Share with SE</button>` : ''}` };
  };

  /* ---------- SE coverage & follow-up: a coverage grade with the facts behind it ---------- */
  function cdGrade(ctx) {
    const { m, f, ints, bv, lastVisit, pendT, openC } = ctx; const cyc = +P.cfg('coverage_cycle_days');
    let sc = 100; const rs = []; const add = (t, p) => { sc -= p; rs.push([t, p]); };
    if (bv && bv.v.status === 'missed') add('Planned visit missed today', 25);
    if (m.followUp && /Overdue/.test(m.followUp.due)) add(`Customer commitment ${dueT(m.followUp.due)}`, 20);
    const odT = pendT.filter((t) => /Overdue/.test(t.due)).length; if (odT) add(`${odT} follow-up task${odT === 1 ? '' : 's'} overdue`, 15);
    const lim = f.priority ? cyc : cyc * 2;
    if (lastVisit == null) add('Never visited', 30); else if (lastVisit > lim) add(`No visit for ${lastVisit} days (${f.priority ? 'priority customer, ' : ''}${lim}-day cycle)`, f.priority ? 25 : 15);
    const sched = (bv && ['planned', 'inprogress'].includes(bv.v.status)) || pendT.some((t) => !/Overdue/.test(t.due)) || (m.followUp && !/Overdue/.test(m.followUp.due));
    if (!ints.length && !sched) add('No contact in the last 3 days and nothing scheduled', 10);
    if (openC.length) add(`${openC.length} open complaint${openC.length === 1 ? '' : 's'}`, 10);
    sc = Math.max(0, sc); const g = sc >= 85 ? 'A' : sc >= 70 ? 'B' : sc >= 50 ? 'C' : 'D';
    return { sc, g, l: { A: 'Well covered', B: 'Mostly covered', C: 'Needs attention', D: 'Poorly covered' }[g], rs, sched };
  }
  function cdCoverage(ctx) {
    const { m, f, se, ints, bv, lastVisit, pendT } = ctx; const cyc = +P.cfg('coverage_cycle_days');
    if (!se) return P.card({ t: 'SE coverage & follow-up', cls: 'cd-cov', body: `<div class="cd-gap">${sm('alert', 14)}<span>No SE owns this customer${m.unassignedDays ? ` · ${m.unassignedDays} days in the Open Pool` : ''}. Coverage starts once an SE is assigned.</span></div>${needsRe(m) ? `<div class="mt8">${P.btn('Reassign SE', { act: 'cxReOpen', args: { ids: m.id }, cls: 'sm' })}</div>` : ''}` });
    const G = cdGrade(ctx); const last = ints[0];
    const dTxt = (d) => (d === 0 ? 'Today' : d === 1 ? 'Yesterday' : d + ' days ago');
    const pendNo = pendT.find((t) => !/Overdue/.test(t.due));
    const next = bv && ['planned', 'inprogress'].includes(bv.v.status) ? ['Today ' + bv.v.time, 'Visit · ' + (bv.v.objective || 'planned by AI')] : pendNo ? [String(pendNo.due), 'Follow-up · ' + pendNo.title] : m.followUp && !/Overdue/.test(m.followUp.due) ? [String(m.followUp.due), 'Commitment · ' + m.followUp.note] : ['None', 'No visit or follow-up planned'];
    const openFU = pendT.length + (m.followUp ? 1 : 0); const odFU = pendT.filter((t) => /Overdue/.test(t.due)).length + (m.followUp && /Overdue/.test(m.followUp.due) ? 1 : 0);
    const tile = (l, v, s, tone, extra) => `<div class="cd-ct ${tone || ''}"><span class="l">${l}</span><b>${v}</b><span class="s">${s}</span>${extra || ''}</div>`;
    const tiles = [
      tile('Assigned SE', `<a href="${P.L.se(se.id)}">${esc(se.name)}</a>`, `${esc(se.id)} · ${esc(P.storeName(se.store))}`),
      tile('Last interaction', last ? `${last.type === 'visit' ? 'Visit' : 'Call'} · ${dTxt(last.day)}` : 'None in 3 days', last ? `${esc(last.outcome)} · ${last.time}${last.rec ? ' · recorded' : ''}` : 'Interaction log covers the last 3 days', last ? '' : 'mut', last ? `<a class="cd-ct-a" href="${P.L.int(last.id)}" aria-label="Open interaction">${sm('right', 12)}</a>` : ''),
      tile('Last completed visit', lastVisit == null ? 'Never' : dTxt(lastVisit), lastVisit == null ? 'No visit on record' : `${dAgo(lastVisit)} · ${f.priority ? cyc : cyc * 2}-day cycle`, lastVisit == null || lastVisit > (f.priority ? cyc : cyc * 2) ? 'warn' : ''),
      tile('Next scheduled', esc(next[0]), esc(next[1]), next[0] === 'None' ? 'mut' : ''),
      tile('Open follow-ups', String(openFU), odFU ? `${odFU} overdue` : openFU ? 'None overdue' : 'Nothing open', odFU ? 'warn' : ''),
    ].join('');
    const ring = `<div class="cd-gr g-${G.g}" style="--p:${G.sc}"><span class="cd-gr-r"><b>${G.g}</b></span><div><div class="cd-gr-l">${G.l}</div></div></div>`;
    const why = G.rs.length ? `<div class="cd-gr-w">${G.rs.map(([t, p]) => `<span class="cd-gr-x">${sm('alert', 12)} ${esc(t)} <em>−${p}</em></span>`).join('')}</div>` : `<div class="cd-gr-w"><span class="cd-gr-x ok">${sm('check', 12)} Visited on cycle, nothing overdue</span></div>`;
    return P.card({ t: 'SE coverage & follow-up', cls: 'cd-cov', acts: `<a class="btn sm ghost" href="${P.L.beat(se.id)}">Beat plan</a>${!G.sched ? P.btn('Assign follow-up', { act: 'cxBulk', args: { k: 'task', ids: m.id }, cls: 'sm', icon: 'plus' }) : ''}`,
      body: `<div class="cd-cv">${ring}<div class="cd-cts">${tiles}</div></div>${why}` });
  }

  /* ---------- History & Activity: one table for orders, calls and visits + follow-ups ---------- */
  function cdHistory(ctx) {
    const { m, se, orders, ints, tasks, openC } = ctx; const st = S.cd; const o = S.otab;
    const ordById = {}; orders.forEach((x) => { ordById[x.id] = x; });
    const cmpByOrder = {}; D.complaints.forEach((c) => { if (c.mech === m.id) cmpByOrder[c.order] = c; });
    const used = new Set(); const mins = (t) => { const x = /(\d+):(\d+)/.exec(t || ''); return x ? +x[1] * 60 + +x[2] : 0; };
    const rows = ints.map((i) => { const od = i.order ? ordById[i.order] || D.orders.find((y) => y.id === i.order) : null; if (od) used.add(od.id); const v = i.beat && D.beats[i.se] && D.beats[i.se].visits.find((x) => x.id === i.beat);
      return { k: i.type, id: i.id, href: P.L.int(i.id), d: i.day, t: i.time, se: i.se, obj: v ? v.objective : 'Unplanned', outcome: i.outcome, od, rec: i.rec, dur: i.dur }; })
      .concat(orders.filter((x) => !used.has(x.id)).map((x) => ({ k: 'order', id: x.id, href: P.L.order(x.id), d: x.daysAgo, t: x.time, se: x.se, obj: null, outcome: x.source === 'Self-order' ? 'Placed by the customer' : 'Placed with the SE', od: x, rec: null })));
    // 25 Nov user: the last completed visit shown on the Overview tab is in the history too (visit records cover 8 days; older visits come from the beat log)
    if (m.lastVisitDays != null && !rows.some((r) => r.k === 'visit' && r.d === m.lastVisitDays)) rows.push({ k: 'visit', id: 'VIS-' + m.id.replace(/\D/g, '') + '-' + m.lastVisitDays, href: null, d: m.lastVisitDays, t: '', se: m.se, obj: 'Beat visit', outcome: 'Visit completed', od: null, rec: null });
    rows.forEach((r) => { r.when = r.d * 1440 - mins(r.t); });
    const TY = { visit: ['Visit', 'pin'], call: ['Call', 'phone'], order: ['Order', 'receipt'] };
    const f = rows.filter((r) => (!st.ty || (st.ty === 'order' ? !!r.od : r.k === st.ty)) && (!o.st || (r.od && r.od.status === o.st)) && (!o.src || (r.od && r.od.source === o.src)) && (!o.cat || (r.od && r.od.lines.some((l) => (D.skuById[l.sku] || {}).cat === o.cat))));
    const sel = (k, l, opts, ch) => `<label class="cx-tsel"><span class="sr">${l}</span><select class="inp" data-ch="${ch || 'cxOF'}" data-k="${k}" aria-label="${l}"><option value="">${l}: All</option>${opts.map(([v, t]) => `<option value="${esc(v)}" ${(ch ? st[k] : o[k]) === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
    const prod = (x) => { const ls = x.lines.slice().sort((a, b) => b.qty * b.price - a.qty * a.price); const s0 = D.skuById[ls[0].sku]; return `${esc(s0 ? short(s0) : ls[0].sku)}${ls.length > 1 ? ` <span class="muted">+${ls.length - 1}</span>` : ''}`; };
    const stB = (s) => P.badge(s, s === 'Delivered' ? 'pos' : ['Cancelled', 'Returned', 'Not delivered'].includes(s) ? 'crit' : 'info');
    const dash = '<span class="muted">—</span>';
    const tbl = P.table({ id: 'cd-act-' + m.id, title: 'Orders, calls & visits', rows: f, noun: 'records', pageSize: 12, noCols: true, export: false, sort: { k: 'when', d: 1 }, rowGo: (r) => r.href,
      search: (r) => [r.id, r.od ? r.od.id : '', (D.seById[r.se] || {}).name || '', r.outcome, r.od ? r.od.lines.map((l) => (D.skuById[l.sku] || {}).name || '').join(' ') : ''].join(' '), ph: 'Search ID, SE or product',
      tools: `<span class="cd-otools">${sel('ty', 'Type', [['order', 'Orders'], ['visit', 'Visits'], ['call', 'Calls']], 'cdTy')}${sel('st', 'Status', P.uniq(orders.map((x) => x.status)).map((s) => [s, s]))}${sel('src', 'Source', P.uniq(orders.map((x) => x.source)).map((s) => [s, s]))}${sel('cat', 'Category', D.categories.map((c) => [c.id, c.name]))}</span>`,
      empty: { t: rows.length ? 'Nothing matches these filters' : 'No orders, calls or visits yet', s: '' },
      cols: [
        { k: 'k', l: 'Type', v: (r) => r.k, r: (r) => `<span class="cd-ty k-${r.k}">${sm(TY[r.k][1], 13)}${TY[r.k][0]}</span><div class="small muted">${r.id}${r.k !== 'order' && r.od ? ` · <a href="${P.L.order(r.od.id)}">${r.od.id}</a>` : ''}</div>` },
        { k: 'when', l: 'Date & time', v: (r) => r.when, r: (r) => `${dAgo(r.d)}<div class="small muted">${r.t || ''}</div>` },
        { k: 'se', l: 'SE', v: (r) => (D.seById[r.se] || {}).name || '', r: (r) => (D.seById[r.se] ? esc(D.seById[r.se].name) : dash) },
        { k: 'obj', l: 'Objective · outcome', nosort: 1, cls: 'cd-objc', r: (r) => (r.k === 'order' ? `<span class="muted">${esc(r.outcome)}</span>` : `<b class="cd-oc-o">${esc(r.outcome)}</b><div class="small muted">${esc(r.obj)}${r.dur ? ' · ' + r.dur + ' min' : ''}</div>`) },
        { k: 'amt', l: 'Amount', v: (r) => (r.od ? r.od.amount : -1), r: (r) => (r.od ? P.inr(r.od.amount, { full: 1 }) : dash) },
        { k: 'status', l: 'Status', v: (r) => (r.od ? r.od.status : ''), r: (r) => (r.od ? stB(r.od.status) : dash) },
        { k: 'source', l: 'Source', v: (r) => (r.od ? r.od.source : ''), r: (r) => (r.od ? esc(r.od.source) : dash) },
        { k: 'prod', l: 'Products', nosort: 1, cls: 'cd-prodc', r: (r) => (r.od ? `<span class="cd-prod">${prod(r.od)}</span>` : dash) },
        { k: 'issue', l: 'Issue', nosort: 1, r: (r) => (r.od && cmpByOrder[r.od.id] ? `<button class="linkbtn" data-act="drawer" data-n="complaint" data-id="${cmpByOrder[r.od.id].id}">${esc(cmpByOrder[r.od.id].type)}</button>` : r.od && r.od.cancelReason ? `<span class="small muted">${esc(r.od.cancelReason)}</span>` : r.od && !r.od.qualifying ? `<span class="small muted" title="${esc(r.od.qualNote)}">Not qualifying</span>` : dash) },
        { k: 'rec', l: 'Recording', v: (r) => (r.rec ? 1 : 0), r: (r) => (r.k === 'order' ? dash : r.rec ? `<a href="${r.href}">${sm('mic', 12)} Listen</a>` : '<span class="muted small">Not recorded</span>') },
      ] });
    // follow-ups & commitments (and open complaints, which need the same follow-through)
    const TS = (t) => (t.status === 'Done' ? 'Completed' : /Overdue/.test(t.due) ? 'Missed' : 'Pending');
    const items = tasks.map((t) => ({ k: TS(t), h: `<div class="cd-fu"><div class="cd-fu-m"><b>${esc(t.title)}</b><div class="small muted">${esc((D.seById[t.se] || {}).name || '')} · ${esc(dueT(t.due))}${t.outcome ? ' · ' + esc(t.outcome) : ''}</div></div><a class="linkbtn" href="#/actions?tab=spocs&kind=followup&status=progress">${t.status === 'Done' ? 'Review' : 'View'}</a></div>` }));
    if (m.followUp) items.unshift({ k: /Overdue/.test(m.followUp.due) ? 'Missed' : 'Pending', h: `<div class="cd-fu"><div class="cd-fu-m"><b>${esc(m.followUp.note)}</b><div class="small muted">Customer commitment · ${se ? esc(se.name) : 'no SE'} · ${esc(dueT(m.followUp.due))}</div></div></div>` });
    openC.forEach((c) => items.unshift({ k: 'Open complaints', h: `<div class="cd-fu"><div class="cd-fu-m"><b>${esc(c.type)} · ${c.id}</b><div class="small muted">Order ${c.order} · open ${c.ageH} h · owner ${esc(c.owner)} · next: ${esc(c.followUp)}</div></div><button type="button" class="linkbtn" data-act="drawer" data-n="complaint" data-id="${c.id}">View</button></div>` }));
    const groups = ['Open complaints', 'Missed', 'Pending', 'Completed'].map((k) => { const xs = items.filter((x) => x.k === k); return xs.length ? `<div class="cd-fu-g"><span class="cd-fu-k k-${k.split(' ')[0].toLowerCase()}">${k} · ${xs.length}</span>${xs.map((x) => x.h).join('')}</div>` : ''; }).join('');
    const fu = P.card({ t: 'Follow-ups & commitments', cls: 'cd-fus', acts: se ? P.btn('Assign follow-up', { act: 'cxBulk', args: { k: 'task', ids: m.id }, cls: 'sm', icon: 'plus' }) : '', body: items.length ? `<div class="cd-fu-cols">${groups}</div>` : `<div class="cd-none">No follow-ups or commitments.</div>` });
    return `${tbl}${fu}`;
  }
  P.C.cdTy = (v) => { S.cd.ty = v; };

  /* ---------- Customer profile: shop & contact, KYC, ownership (was the Profile & Ownership tab) ---------- */
  function cdProfile(ctx) {
    const { m, se, myCases } = ctx; const k = (D.kycPipe || []).find((x) => x.mech === m.id);
    const sec = (t, ic, body, acts) => `<div class="cd-pf"><div class="cd-pf-h"><span class="cd-pf-i">${sm(ic, 14)}</span><h3>${t}</h3>${acts || ''}</div>${body}</div>`;
    const shop = P.kvList([['Contact', esc(m.owner)], ['Phone', `<span class="cd-ph">${esc(String(m.phone).replace(/\d(?=[\d\s]{2})/g, (d, k, str) => (str.slice(k).replace(/\s/g, '').length > 2 ? '•' : d)))}</span> <button type="button" class="btn xs icon" data-act="cxCallMech" data-mech="${m.id}" title="Call ${esc(m.owner)}" aria-label="Call ${esc(m.owner)}">${sm('phone', 12)}</button>`], ['Location', esc(m.area) + ' · ' + esc(D.cityById[m.city].name)], ['Dark store', esc(P.storeName(m.store)) + (m.unmapped ? ' ' + P.badge('Not in DS mapping', 'warn') : '')], ['Registered', dAgo(m.regDaysAgo) + ` · ${m.regDaysAgo} days ago`], ['Shop', esc(m.vehicles || '—')], m.shopStatus ? ['Shop status', `${esc(m.shopStatus.s)} <span class="muted small">· ${esc(m.shopStatus.by)} · ${esc(m.shopStatus.at)}</span>`] : null]);
    const kycHist = [{ t: dAgo(m.regDaysAgo), c: 'n', h: '<b>Registered</b>' }].concat(k ? [{ t: P.age(k.ageMin), c: k.stage === 'Approved' ? 'g' : k.stage === 'Rejected' ? 'r' : 'o', h: `<b>${esc(k.stage)}</b><div class="muted xs">${esc(k.note)}</div>` }] : m.kyc === 'Verified' ? [{ t: dAgo(Math.max(0, m.regDaysAgo - 3)), c: 'g', h: '<b>Verified</b>' }] : []);
    const kyc = P.kvList([['Status', P.badge(m.kyc, { Verified: 'pos', 'KYC pending': 'warn', Registered: 'info' }[m.kyc])], ['Documents', k ? esc(k.kind) + ' · by ' + esc((D.seById[k.se] || {}).name || '') : m.kyc === 'Verified' ? 'On file' : 'Not submitted'], ['Pending', k && ['Needs info', 'Sent', 'Under review'].includes(k.stage) ? esc(k.note) : m.kyc === 'Verified' ? 'None' : 'KYC documents'], k && k.stage === 'Rejected' ? ['Rejected reason', esc(k.note)] : null]) + `<div class="cd-pf-k">History</div>${P.timeline(kycHist)}` + (m.kyc !== 'Verified' && se ? `<div class="row wrap mt8"><button class="btn xs" data-act="cxKycCorr" data-id="${m.id}">Request correction</button></div>` : '');
    const lastDone = m.ownership.filter((o) => o.status !== 'Pending approval' && o.status !== 'Rejected' && o.status !== 'Cancelled' && o.to !== 'Open pool').pop();
    const STc = { Completed: 'g', 'Pending approval': 'o', Rejected: 'r', Cancelled: 'n' };
    const own = P.kvList([['Current SE', se ? P.who(se) : P.badge('Unassigned · Open Pool', 'warn')], ['Status', m.pendingTransfer ? P.badge('Transfer pending approval', 'warn') : se ? P.badge('Assigned', 'pos') : P.badge('Open Pool · ' + (m.unassignedDays || 0) + ' days', 'warn')], ['Team', se ? esc(P.storeName(se.store)) + ' · reports to ' + esc(D.manager.name) : '—'], ...(lastDone ? [['Since', esc(lastDone.done || lastDone.date)]] : [])])
      + `<div class="cd-pf-k">Ownership history</div>` + (m.ownership.length ? P.timeline(m.ownership.slice().reverse().map((o) => ({ t: o.date, c: STc[o.status || 'Completed'] || 'n', h: `${esc(o.from)} → <b>${esc(o.to)}</b> ${P.badge(o.status || 'Completed', { Completed: 'pos', 'Pending approval': 'warn', Rejected: 'crit', Cancelled: '' }[o.status || 'Completed'])}<div class="muted xs">${esc(o.reason)}${o.req ? ' · ' + o.req : ''}</div>` }))) : `<div class="muted small">With ${esc(se ? se.name : 'the Open Pool')} since mapping.</div>`);
    const bCase = myCases.find((c) => c.type === 'B');
    const foot = `<div class="cd-pf-f"><button type="button" class="linkbtn" data-act="modal" data-n="cxReport" data-id="${m.id}">${sm('flag', 13)} Report incorrect information</button>${bCase ? `<button type="button" class="linkbtn" data-act="drawer" data-n="cxCase" data-id="${esc(bCase.id)}">${sm('store', 13)} Closed/relocated report</button>` : ''}</div>`;
    return `<section class="card cd-prof" id="cd-prof"><div class="ch"><div><h2>Customer profile</h2><div class="sub">Shop, verification and ownership records</div></div></div><div class="cd-pf-g">${sec('Shop & contact', 'store', shop)}${sec('KYC & verification', 'shield', kyc)}${sec('SE ownership', 'users', own)}</div>${foot}</section>`;
  }

  /* Customer detail (16 Nov redesign, revised) */
  P.css(`
.r-mechanic .hero2 h1{display:none!important}.r-mechanic .hero2{padding-bottom:14px!important;align-items:center}.r-mechanic .hero2 .crumbs{margin-bottom:0}
.cd{display:flex;flex-direction:column;gap:16px}.cd>.tabs{margin:0}
.cd-h{display:flex!important;flex-direction:row!important;align-items:center;gap:16px;padding:18px 20px!important}
.cd-h img.cd-avp{flex:none;width:56px;height:56px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 3px #fff,0 0 0 4px #e6e9f0}
.cd-hm{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.cd-ht{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.cd-ht h2{margin:0 4px 0 0;font-size:20px;font-weight:600;color:#111a33;letter-spacing:-.01em}
.cd-meta{display:flex;align-items:center;flex-wrap:wrap;gap:6px 16px;font-size:13px;color:#5b6478}.cd-meta>span{display:inline-flex;align-items:center;gap:5px}.cd-meta a{color:#163a7f;font-weight:500}
.cd-ha{flex:none;display:flex;align-items:center;gap:8px}.cd-ha .btn{height:38px}.cd-ha .btn.icon{width:38px;padding:0;justify-content:center}
.cd .cd-k .cx-k6{min-height:0}.cd-cmp{font-size:11.5px;font-weight:500;color:#8a93a8;margin-left:2px}.cd .cd-k .c5-hero b{font-size:26px}
/* AI customer intelligence */
.cd .cd-ai{margin:0;padding:14px 18px;gap:12px}.cd-ai .cx-aid-h .t b{font-size:15px;font-weight:600;color:#111a33}
.cd-ai-g{display:grid;grid-template-columns:1.1fr 1.3fr 1.3fr;gap:10px}
.cd-ai-g>div{display:flex;flex-direction:column;gap:4px;padding:12px 14px;border-radius:10px;background:rgba(255,255,255,.92);border:1px solid #ebe6f8;min-width:0}
.cd-ai-g .l{font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:#7a6fae}
.cd-ai-g b{font-size:14.5px;font-weight:600;line-height:1.4;color:#111a33}.cd-ai-g p{margin:0;font-size:13px;line-height:1.5;color:#333d55}
.cd-ai-f{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.cd-ai-n{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;color:#2f7a53;font-weight:500}
.cd-ai-a{display:flex;gap:8px;margin-left:auto}.cd-ai-a .btn{height:32px}
.cd-ev{padding:12px 16px;border-radius:10px;background:rgba(255,255,255,.92);border:1px solid #ebe6f8}.cd-ev .l{font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:#7a6fae}
.cd-ev ul{margin:6px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:4px;font-size:13px;line-height:1.45;color:#333d55}
/* purchase trend + contribution */
.cd-g2t{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:16px;align-items:stretch}.cd-g2m{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:stretch}
.cd-pi-h{font-size:11.5px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:#5b6478;margin-bottom:10px}.mt16{margin-top:16px}
.cd-pi-i{margin-top:10px;font-size:13px;color:#333d55;line-height:1.55}.cd-pi-i b{font-weight:600;color:#111a33}
.cd-pi-flag{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:6px;background:#eef1f6;color:#333d55;font-size:12px;font-weight:600;margin-right:4px}.cd-pi-flag.up{background:#e7f6ee;color:#1f7a4c}.cd-pi-flag.dn{background:#fde9e7;color:#b8322a}
.cd-pi-n{font-size:12px;color:#8a93a8;margin-top:6px}
.cd-bar{display:grid;grid-template-columns:104px minmax(0,1fr) 74px;align-items:center;gap:12px;padding:5px 0}
.cd-bar-l{font-size:13px;color:#333d55;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cd-bar.pn .cd-bar-l{color:#9a6b00;font-weight:600}.cd-bar.ot .cd-bar-l{color:#8a93a8}
.cd-bar-t{position:relative;height:16px;border-radius:6px;background:#f0f2f7}
.cd-bar-t i{position:absolute;left:0;top:0;bottom:0;border-radius:6px;background:linear-gradient(90deg,#3b6fd6,#6f97e8)}.cd-bar.pn .cd-bar-t i{background:linear-gradient(90deg,#c9a43a,#e9c85f)}.cd-bar.ot .cd-bar-t i{background:#c9d0dc}
.cd-bar-t em{position:absolute;top:50%;transform:translateY(-50%);font-style:normal;font-size:12px;font-weight:600;color:#333d55;white-space:nowrap}.cd-bar-t em.in{color:#fff}
.cd-bar-v{text-align:right;font-size:13px;font-weight:600;color:#111a33;font-variant-numeric:tabular-nums}
/* AI sales opportunities */
.cd .cd-aio{margin:0;padding:14px 18px 16px;gap:12px}.cd-aio .cx-aid-h .t{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.cd-aio .cx-aid-h .t b{font-size:15px;font-weight:600;color:#111a33}
.cd-aio-s{font-size:12.5px;color:#6b7385}
.cd-aio-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.cd-oc{cursor:pointer;gap:6px!important;transition:border-color .15s,box-shadow .15s}.cd-oc:hover{border-color:#d9cdf7;box-shadow:0 2px 10px rgba(80,60,160,.08)}
.cd-oc .h{flex-wrap:wrap}.cd-oc .h b{white-space:normal!important}.cd-oc p{flex:1}
.cd-oc-f{display:flex;align-items:center;gap:8px;margin-top:4px}.cd-oc-f .btn{margin-left:auto;display:inline-flex;align-items:center;gap:4px}
.cd-off{color:#1f7a4c;font-weight:500}.cd-op-s{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;color:#8a93a8}
.cd-op{display:flex;align-items:center;gap:12px;padding:12px 10px;margin:0 -10px;border-radius:10px;cursor:pointer;border-bottom:1px solid #f0f2f6}.cd-op:last-child{border-bottom:0}.cd-op:hover{background:#f6f8fc}
.cd-op-m{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.cd-op-t{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.cd-op-t b{font-size:13.5px;font-weight:600;color:#111a33}.cd-op-w{font-size:12.5px;color:#5b6478;line-height:1.45}.cd-op .btn{flex:none}
.cd-none{display:flex;align-items:center;gap:6px;font-size:13px;color:#6b7385;padding:4px 0}
/* coverage */
.cd-cv{display:grid;grid-template-columns:240px minmax(0,1fr);gap:20px;align-items:stretch}
.cd-gr{display:flex;align-items:center;gap:14px;padding:16px;border-radius:12px;background:#f7f9fc;border:1px solid #eceff4}
.cd-gr-r{flex:none;width:72px;height:72px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--gc) calc(var(--p) * 1%), #e6e9f0 0)}
.cd-gr-r b{width:56px;height:56px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:26px;font-weight:700;color:var(--gc)}
.cd-gr.g-A{--gc:#1f9d63}.cd-gr.g-B{--gc:#3b6fd6}.cd-gr.g-C{--gc:#d98a1c}.cd-gr.g-D{--gc:#d6453d}
.cd-gr-l{font-size:15px;font-weight:600;color:#111a33}.cd-gr-s{margin-top:4px;font-size:12px;color:#6b7385;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.cd-cts{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
.cd-ct{position:relative;display:flex;flex-direction:column;gap:4px;padding:14px;border-radius:12px;border:1px solid #eceff4;background:#fff;min-width:0}
.cd-ct .l{font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:#8a93a8}.cd-ct b{font-size:16px;font-weight:600;color:#111a33;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cd-ct b a{color:#163a7f}
.cd-ct .s{font-size:12px;color:#6b7385;line-height:1.4;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.cd-ct.warn{border-color:#f6d9b5;background:#fffaf3}.cd-ct.warn b{color:#a35a00}.cd-ct.mut b{color:#6b7385}
.cd-ct-a{position:absolute;top:12px;right:12px;color:#8a93a8}
.cd-gr-w{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.cd-gr-x{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border-radius:8px;background:#fff6ec;color:#8a4b08;font-size:12.5px}.cd-gr-x em{font-style:normal;font-weight:600;color:#b8322a}.cd-gr-x.ok{background:#eef8f2;color:#1f7a4c}
.cd-gap{display:flex;align-items:flex-start;gap:8px;padding:8px 10px;border-radius:8px;background:#fff6ec;color:#8a4b08;font-size:12.5px;line-height:1.4}.cd-gap svg{flex:none;margin-top:1px}
.cd-cov .ch .btn{margin-left:8px}
/* history */
.cd-otools{display:inline-flex;gap:8px;flex-wrap:wrap;margin-left:auto}
.cd-ty{display:inline-flex;align-items:center;gap:6px;font-weight:600;color:#111a33}.cd-ty svg{color:#163a7f}.cd-ty.k-visit svg{color:#1f7a4c}.cd-ty.k-call svg{color:#6d4fe0}
.cd-oc-o{font-weight:600;color:#111a33}
[id^="tbl-cd-act-"] th,[id^="tbl-cd-act-"] td{padding-left:10px!important;padding-right:10px!important}[id^="tbl-cd-act-"] .cd-prod{display:block;max-width:150px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cd-fu-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:4px 24px}
.cd-fu-g{display:flex;flex-direction:column;margin-bottom:6px}.cd-fu-k{font-size:11.5px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#8a93a8;padding:4px 0}.cd-fu-k.k-missed,.cd-fu-k.k-open{color:#b8322a}
.cd-fu{display:flex;align-items:flex-start;gap:10px;padding:8px 0;border-bottom:1px solid #f0f2f6}.cd-fu:last-child{border-bottom:0}.cd-fu-m{flex:1;min-width:0}.cd-fu-m b{font-size:13px;font-weight:600;color:#111a33}
/* profile */
.cd-pf-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.cd-pf{border:1px solid #eceff4;border-radius:12px;padding:14px 16px;min-width:0}
.cd-pf-h{display:flex;align-items:center;gap:8px;margin-bottom:10px}.cd-pf-h h3{margin:0;font-size:14px;font-weight:600;color:#111a33;flex:1}
.cd-pf-i{width:26px;height:26px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;background:#eef2fb;color:#163a7f}
.cd-pf-a{font-size:12.5px;font-weight:600}
.cd-pf dl.kv{grid-template-columns:96px 1fr}.cd-pf-k{font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:#8a93a8;margin:12px 0 6px}
.cd-pf-f{display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px solid #f0f2f6}.cd-pf-f .linkbtn{display:inline-flex;align-items:center;gap:5px;font-size:13px;font-weight:600}
.cd-pf-n{margin-left:auto;font-size:12px;color:#8a93a8}
@media (max-width:1200px){.cd-cts{grid-template-columns:repeat(3,minmax(0,1fr))}.cd-aio-g{grid-template-columns:1fr}}
@media (max-width:1100px){.cd-ai-g,.cd-g2t,.cd-g2m,.cd-cv,.cd-pf-g{grid-template-columns:1fr}.cd-h{flex-wrap:wrap}}
  `);
  P.A.cxKycCorr = (d) => { const m = D.mechById[d.id]; if (!m || !m.se) return; const t = P.addTask({ title: `Correct KYC details for ${m.name}`, se: m.se, due: 'Tomorrow', mech: m.id }); const k = (D.kycPipe || []).find((x) => x.mech === m.id); if (k) k.stage = 'Needs info'; S.ver++; P.toast('Correction requested · task ' + t.id, { link: ['Track', '#/actions?tab=spocs&kind=followup&status=progress'] }); };
  P.modals.cxEdit = (d) => { const m = D.mechById[d.id]; return { title: 'Edit ' + esc(m.name), sub: 'Contact details only · shop identity, KYC and store mapping go through verification', body: `<div class="form"><div class="fld"><label for="cx-eo">Contact name</label><input class="inp" id="cx-eo" name="owner" value="${esc(m.owner)}"></div><div class="fld"><label for="cx-ep">Alternate phone</label><input class="inp" id="cx-ep" name="alt" value="${esc(m.altPhone || '')}" placeholder="Optional"></div><div class="note">${P.illus('CM edit rights assumed — awaiting confirmation')} Changes are logged in the audit history.</div></div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="cxEditSave" data-id="${m.id}">Save</button>` }; };
  P.A.cxEditSave = (d) => { const m = D.mechById[d.id]; const v = P.vals('.modal'); const ch = []; if (v.owner && v.owner !== m.owner) { ch.push('contact ' + m.owner + ' → ' + v.owner); m.owner = v.owner; } if (v.alt != null && v.alt !== (m.altPhone || '')) { ch.push('alt phone'); m.altPhone = v.alt; } P.S.modal = null; if (!ch.length) { P.toast('No changes to save'); return; } P.log('Edited ' + m.name + ' (' + m.id + '): ' + ch.join(', ')); S.ver++; P.toast('Saved · ' + ch.join(', ')); };
  P.modals.cxReport = (d) => { const m = D.mechById[d.id]; return { title: 'Report incorrect data', sub: esc(m.name) + ' · ' + m.id, body: `<div class="form"><div class="fld"><label for="cx-rf">What is wrong?</label><select class="inp" id="cx-rf" name="field"><option>Phone number</option><option>Shop location / area</option><option>Dark-store mapping</option><option>Shop name</option><option>Owner name</option></select></div><div class="fld"><label for="cx-rn">Details</label><input class="inp" id="cx-rn" name="note" placeholder="What should it be?"></div></div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="cxReportSave" data-id="${m.id}">Send to data team</button>` }; };
  P.A.cxReportSave = (d) => { const m = D.mechById[d.id]; const v = P.vals('.modal'); (m.dataReports = m.dataReports || []).push({ field: v.field || 'Data', note: v.note || '', at: '10 Nov', by: D.manager.name }); P.log('Reported incorrect ' + (v.field || 'data') + ' for ' + m.name + ' (' + m.id + ')' + (v.note ? ': ' + v.note : '')); P.S.modal = null; P.toast('Reported to the data team · logged'); };

  /* ================= Styles (module-scoped) ================= */
  P.css(`
  .cx-head{align-items:center;margin-bottom:2px}.cx-head .note{margin-left:auto}
  .cx-chips{margin-top:-2px}.cx-chipx{display:grid;place-items:center;width:18px;height:18px;color:var(--blue-600);border-radius:50%}
  .cx-cnt{display:inline-grid;place-items:center;min-width:24px;height:22px;padding:0 7px;border-radius:99px;background:var(--tint-2);color:var(--blue-700);font-size:12.5px;margin-left:6px;vertical-align:2px}.cx-cnt.crit{background:var(--red-50);color:var(--red)}
  .cx-na .li{align-items:flex-start}.cx-ct{font-weight:700;color:var(--ink);text-align:left;padding:0;white-space:normal}.cx-ct:hover{color:var(--blue)}
  .cx-case .lt{flex-wrap:wrap}.cx-case .lt>.cx-ct{white-space:normal}.cx-wrap{white-space:normal!important}
  .cx-who{font-size:12px;color:var(--muted);margin-top:3px;display:flex;flex-wrap:wrap;gap:4px}.cx-who .sep{opacity:.5}.cx-cta{flex:none;align-self:center}
  .cx-sec-h{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin:6px 0 -4px}.cx-sec-h h2{font-size:15px;margin:0}
  .cx-kpis{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}
.cx-k6s{align-items:stretch}.cx-k6s>.cx-k6{display:flex;flex-direction:column;gap:10px;min-width:0;height:100%;box-sizing:border-box;text-decoration:none;color:inherit}
.r-command .cx-k6s>.cx-k6{padding:18px 16px 16px!important;min-height:0}.cx-k6 .c5-kh{gap:8px}.r-command .cx-k6 .c5-kh>span:first-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;font-size:11.5px;letter-spacing:.035em}.r-command .cx-k6 .c5-kh .c5-ic{width:28px;height:28px;flex:none}
.cx-k6 .c5-hero{margin:0}
.cx-k6-f{margin-top:auto;display:flex;flex-direction:column;align-items:stretch;gap:3px}
.r-command .cx-k6-l .c5-chip{display:inline;height:auto;padding:0;background:none!important;font-size:11.5px;font-weight:700;margin:0;letter-spacing:-.01em}.r-command .cx-k6-l .c5-chip:not(.up):not(.dn){color:#5b6478}
.cx-k6-f>.cx-k6-pc{display:block;font-size:13px}.r-command .cx-k6-pc .c5-chip{display:inline;height:auto;padding:0;background:none!important;font-size:13px;font-weight:700;margin:0}.r-command .cx-k6-pc .c5-chip:not(.up):not(.dn){color:#5b6478}
.cx-k6-f>.cx-k6-l{display:block;max-width:100%;font-size:12px;line-height:1.4;color:#6b7385;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cx-k6-sep{font-style:normal;color:#a3aabb;margin:0 3px}
.r-command .cx-k6.cx-kbad{background:linear-gradient(160deg,#fff4f3 0%,#fffafa 55%,#fff 100%);border-color:#f6dedb}.cx-kpis .kpi .kv{font-size:24px}.cx-kpis .kpi .kf{flex-wrap:wrap;gap:4px 8px}
  .cx-geo-ctl{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px}
  .cx-sel{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--muted);font-weight:600}.cx-sel .inp{height:32px;width:auto;max-width:220px;border-radius:99px}
  .cx-gsearch{position:relative}.cx-gsearch .tsearch{position:relative;display:block}.cx-gsearch input{height:32px;width:250px;border-radius:99px;border:1px solid var(--line-input);padding:0 12px 0 32px;background:var(--surface-2);outline:none}.cx-gsearch svg{position:absolute;left:11px;top:9px;width:14px;height:14px;color:var(--muted)}
  .cx-geo-grid{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(280px,1fr);gap:16px}
  .cx-map{height:460px;cursor:grab;touch-action:none;user-select:none}.cx-map:active{cursor:grabbing}
  .cx-map .cx-b{cursor:pointer}.cx-map .cx-b:hover circle{stroke:#0f2b61}.cx-map .cx-cell{fill:#163a7f;fill-opacity:.28;stroke:#fff;stroke-width:.08;cursor:pointer}.cx-map .cx-cell:hover{fill-opacity:.5}
  .cx-zoom{position:absolute;right:10px;top:10px;display:flex;flex-direction:column;gap:6px}.cx-zoom .btn{background:#fff;box-shadow:var(--shadow-card)}.cx-zoom svg{width:15px;height:15px}
  .cx-illus{position:absolute;left:10px;bottom:10px}.cx-tip{position:absolute;pointer-events:none;background:#14224a;color:#fff;font-size:12px;font-weight:600;padding:6px 9px;border-radius:8px;max-width:260px;z-index:5;box-shadow:var(--shadow-float)}
  .cx-lg{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;margin-top:8px}.cx-lg .b{font-weight:700}.cx-lg-bar{display:inline-block;width:120px;height:10px;border-radius:99px}.cx-lg-na{display:inline-flex;align-items:center;gap:4px;color:var(--muted)}.cx-lg-na i{width:10px;height:10px;border-radius:50%;background:#dfe3ec;border:1px dashed #a3acc4}
  .cx-panel{border:1px solid var(--line);border-radius:var(--r-md);padding:14px;background:var(--surface);min-width:0;align-self:start}
  .cx-ph{display:flex;gap:8px;align-items:flex-start;justify-content:space-between}.cx-ph h3{margin:2px 0;font-size:16px}
  .cx-pk{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px}.cx-pk>*{background:var(--surface-2);border-radius:10px;padding:7px 9px;text-decoration:none;color:var(--ink);display:flex;flex-direction:column}.cx-pk b{font-size:16px}.cx-pk span{font-size:11.5px;color:var(--muted);font-weight:600}.cx-pk a:hover{background:var(--tint)}
  .cx-bar{display:flex;height:12px;border-radius:99px;overflow:hidden;gap:2px;margin-bottom:6px}.cx-seg{display:block;min-width:3px}
  .cx-sp{display:flex;flex-direction:column}.cx-spr{display:grid;grid-template-columns:minmax(0,1fr) auto auto 44px;gap:8px;font-size:12.5px;padding:4px 0;border-bottom:1px solid var(--line-2)}.cx-spr .ell{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .cx-links{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:12.5px;font-weight:600}
  .cx-oppbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.cx-opp-l{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted-2);font-weight:700}
  .cx-opp{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border-radius:99px;border:1px solid var(--line);background:var(--surface);font-weight:700;font-size:12.5px;color:var(--body);text-decoration:none!important;cursor:pointer;font-family:inherit}.cx-opp .num{color:var(--muted);font-weight:600}.cx-opp.on{border-color:var(--blue-400);background:var(--tint);color:var(--blue)}.cx-opp svg{width:12px;height:12px}
  .cx-ins{align-items:center}.cx-all,.cx-pool{display:flex;flex-direction:column;gap:12px}
  .cx-pf{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  .cx-mn{font-weight:700;color:var(--ink)}.cx-mn:hover{color:var(--blue)}.cx-na-t{font-weight:600;font-size:12.5px}
  .cx-rm{position:relative;display:inline-block}.cx-rowpop{min-width:210px}.cx-rowpop .opt{text-decoration:none}
  .cx-cands{display:flex;flex-direction:column;gap:6px;max-height:330px;overflow:auto}.cx-cand{display:grid;grid-template-columns:16px 28px minmax(0,1fr) 110px 80px;gap:10px;align-items:center;border:1px solid var(--line);border-radius:var(--r-md);padding:8px 10px;cursor:pointer}.cx-cand .lm{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0}.cx-cand .badge{flex:none}.cx-cand .right{display:flex;flex-direction:column;align-items:flex-end}.cx-cand.on{border-color:var(--blue-400);background:var(--tint)}.cx-cand.dis{opacity:.55;cursor:not-allowed}
  .cx-prev{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.cx-pv{background:var(--surface-2);border-radius:var(--r-md);padding:10px 12px}.cx-pv .sec-t{display:block}.cx-confirm{background:var(--surface-2);border-radius:var(--r-md);padding:14px}
  .cx-tr{border:1px solid var(--line);border-radius:var(--r-md);padding:10px 12px;margin-bottom:8px}.cx-tr summary{cursor:pointer}
  .cx-back{display:inline-flex;align-items:center;gap:4px;margin-bottom:-4px}
  .cx-mh .hero{align-items:flex-start}.cx-hacts{display:flex;flex-direction:column;gap:8px;align-items:flex-end;max-width:520px}.cx-hacts .row{justify-content:flex-end}
  .cx-now{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:700;color:var(--muted);padding:3px 10px;border-radius:99px;background:var(--surface-2)}.cx-now.on{background:var(--tint-yellow);color:var(--gold-700);border:1px solid var(--line-gold)}
  .cx-nxt b{font-size:15px}.cx-nxt .small{margin-top:3px}.cx-mk{grid-template-columns:repeat(3,minmax(0,1fr))}
  @media (max-width:1280px){.cx-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}}
  @media (max-width:1100px){.cx-geo-grid{grid-template-columns:1fr}.cx-hacts{align-items:flex-start;max-width:none}.cx-hacts .row{justify-content:flex-start}.cx-mh .hero{flex-wrap:wrap}}
  @media (max-width:820px){
    .cx-kpis{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.cx-kpis .kpi .kv{font-size:20px}
    .cx-map{height:320px}.cx-gsearch input{width:100%}.cx-gsearch{flex:1 1 100%}.cx-panel{position:relative}
    .cx-case{flex-wrap:wrap}.cx-cta{width:100%;padding-left:20px}.cx-cta .btn{width:100%}
    .cx-prev{grid-template-columns:1fr}.cx-cand{grid-template-columns:16px 28px minmax(0,1fr);}.cx-cand>.right{grid-column:3;align-items:flex-start;flex-direction:row;gap:6px}
    .cx-head .note{margin-left:0}.cx-mk{grid-template-columns:repeat(2,minmax(0,1fr))}
    .cx-cards .tbar .tsearch{flex:1 1 100%}.cx-cards .tbar .tsearch input{width:100%}
    .modal .df,.drawer .df{position:sticky;bottom:0;background:var(--surface);flex-wrap:wrap}
  }`);

  /* ================= DOM interactivity: map pan/zoom/tooltip + fixed row menus + persistence ================= */
  let drag = null, eatClick = false, raf = 0;
  const mapEl = () => (typeof document !== 'undefined' && document.getElementById ? document.getElementById('cx-map') : null);
  const setVB = () => { const svg = mapEl(); if (!svg) return; const z = S.map.z; svg.setAttribute('viewBox', `${(S.map.cx - 52 / z).toFixed(2)} ${(S.map.cy - 50 / z).toFixed(2)} ${(104 / z).toFixed(2)} ${(100 / z).toFixed(2)}`); };
  const clampC = () => { S.map.cx = Math.max(-10, Math.min(110, S.map.cx)); S.map.cy = Math.max(-10, Math.min(110, S.map.cy)); };
  if (typeof document !== 'undefined' && document.addEventListener && typeof window !== 'undefined') {
    document.addEventListener('pointerdown', (e) => { const svg = e.target && e.target.closest && e.target.closest('#cx-map'); if (!svg || e.button) return; const r = svg.getBoundingClientRect(); drag = { x: e.clientX, y: e.clientY, cx: S.map.cx, cy: S.map.cy, k: Math.max((104 / S.map.z) / r.width, (100 / S.map.z) / r.height), moved: false }; });
    document.addEventListener('pointermove', (e) => {
      const tipEl = document.getElementById('cx-tip');
      if (tipEl) { const t = e.target && e.target.closest && e.target.closest('#cx-mapbox [data-tip]'); if (t && !drag) { const box = document.getElementById('cx-mapbox').getBoundingClientRect(); tipEl.textContent = t.getAttribute('data-tip'); tipEl.hidden = false; tipEl.style.left = Math.min(box.width - 270, e.clientX - box.left + 12) + 'px'; tipEl.style.top = (e.clientY - box.top + 12) + 'px'; } else tipEl.hidden = true; }
      if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
      if (drag.moved) { S.map.cx = drag.cx - dx * drag.k; S.map.cy = drag.cy - dy * drag.k; clampC(); setVB(); }
    });
    window.addEventListener('scroll', () => { if (P.S.pop && String(P.S.pop).startsWith('cxrow-')) { P.S.pop = null; P.render(); } }, { passive: true });
    document.addEventListener('pointerup', () => { if (drag && drag.moved) { eatClick = true; setTimeout(() => { eatClick = false; }, 50); drag = null; P.render(); return; } drag = null; });
    document.addEventListener('click', (e) => { if (eatClick && e.target && e.target.closest && e.target.closest('#cx-map')) { e.stopPropagation(); e.preventDefault(); eatClick = false; } }, true);
    document.addEventListener('wheel', (e) => {
      const svg = e.target && e.target.closest && e.target.closest('#cx-map'); if (!svg) return; e.preventDefault();
      const r = svg.getBoundingClientRect(); const z0 = S.map.z; const z1 = Math.max(1, Math.min(10, z0 * (e.deltaY < 0 ? 1.18 : 1 / 1.18))); if (z1 === z0) return;
      const fx = (e.clientX - r.left) / r.width - 0.5, fy = (e.clientY - r.top) / r.height - 0.5;
      S.map.cx += fx * 104 * (1 / z0 - 1 / z1); S.map.cy += fy * 100 * (1 / z0 - 1 / z1); S.map.z = z1; clampC(); setVB();
      if (raf) clearTimeout(raf); raf = setTimeout(() => { raf = 0; P.render(); }, 160);
    }, { passive: false });
  }
  // Real map (js/mod-geomap.js) reads the same aggregation as the table and side panel
  P.cxGeo = { needsRe: (m) => needsRe(m), facts: () => facts(), geoRows: (l, ms) => geoRows(l, ms), scopeMechs: () => scopeMechs(), win: () => win(), MET, S, gName: (l, k) => gName(l, k), gHref: (l, k, e) => gHref(l, k, e) };
  /* ================= Customer opportunity engine (16 Nov) =================
     One set of rules feeds the AI section, the map's "Opportunities in this area", the action drawer and the table's Next action,
     so a customer is never counted one way in one place and another way elsewhere. Rules use verified data only;
     the "next step" lines are AI suggestions and are labelled as such. Nothing is sent or assigned without the Manager. */
  const HV_MIN = 5000; // ₹/month historical GMV that makes a customer "high-value"
  const isPlanned = (f) => f.cov.k === 'planned' || f.pendingFU;
  // already actioned: something planned, or an SE called or visited in the last day — don't ask for it again
  const isDone = (m, f) => isPlanned(f) || (IDX.int[m.id] || []).some((i) => i.day <= 1);
  const OX = {
    recovery: { l: 'Customer recovery', ic: 'swap', cta: 'Review recovery opportunities', na: 'Reactivation follow-up',
      rule: () => `High-value (₹${P.num(HV_MIN)}+/month historically), no order in the selected period, and either past their usual reorder gap (${P.cfg('reorder_factor')}× cycle) or inactive for under 120 days`,
      fn: (m, f) => !!m.se && !f.closed && !f.never && !f.tx && amg(m) >= HV_MIN && (f.reorder || f.decline || (f.inactive && m.lastOrderDays <= 120)) },
    first: { l: 'First-order conversion', ic: 'plus', cta: 'Review first-order opportunities', na: 'First-order opportunity',
      rule: () => 'Never ordered, registered in the last 120 days, KYC not blocked, and rated Medium or High potential on the customer record',
      fn: (m, f) => !!m.se && !f.closed && f.never && m.kyc !== 'KYC pending' && m.regDaysAgo <= 120 && m.potential !== 'Low' },
    gap: { l: 'Coverage gaps', ic: 'route', cta: 'Review coverage gaps', na: 'Coverage gap',
      rule: () => `Priority customer, not visited in ${P.cfg('coverage_cycle_days')}+ days, and no visit, task or follow-up coming up`,
      fn: (m, f) => !!f.notCovered },
    partnr: { l: 'Partnr brand opportunity', ic: 'box', cta: 'Push product pitch', na: 'Partnr brand switch',
      rule: () => 'Ordered in the last 90 days, but most of their buying is competitor brands in categories where a Partnr product is available',
      fn: (m, f) => !!m.se && !!f.partnr },
  };
  const storeAvg = (ms) => { const g = {}; ms.forEach((m) => { const v = amg(m); if (v > 0) { const x = g[m.store] = g[m.store] || [0, 0]; x[0] += v; x[1]++; } }); return (s) => (g[s] ? g[s][0] / g[s][1] : 0); };
  function oppSets(ms) {
    const fx = facts(); const out = {}; const sa = storeAvg(scopeMechs());
    Object.entries(OX).forEach(([k, o]) => {
      const all = ms.filter((m) => o.fn(m, fx.get(m.id)));
      const act = k === 'gap' ? all : all.filter((m) => !isDone(m, fx.get(m.id)));
      // ranking value: historical GMV; for never-ordered customers, what a buying shop at the same dark store averages (estimate)
      const val = k === 'first' ? P.sum(act, (m) => sa(m.store)) : P.sum(act, amg);
      out[k] = { k, o, all, act, planned: all.length - act.length, val, est: k === 'first' };
    });
    return out;
  }
  const geoTxt = (xs, max = 2) => { const g = Object.entries(P.groupBy(xs, (m) => m.store)).sort((a, b) => b[1].length - a[1].length); return g.slice(0, max).map(([s]) => `<b>${esc(P.storeName(s))}</b>`).join(', ') + (g.length > max ? ` +${g.length - max} more` : ''); };
  const seCount = (xs) => P.uniq(xs.map((m) => m.se).filter(Boolean)).length;
  function oxCopy(x) {
    const fx = facts(); const n = x.act.length;
    if (x.k === 'recovery') {
      const rs = x.act.map((m) => { const f = fx.get(m.id); return f.cycle && m.lastOrderDays != null ? m.lastOrderDays / f.cycle : null; }).filter((v) => v > 0).sort((a, b) => a - b);
      const med = rs.length ? rs[Math.floor(rs.length / 2)] : null; const ina = x.act.filter((m) => fx.get(m.id).inactive).length;
      return { what: `<b>${P.num(n)}</b> high-value customer${n === 1 ? '' : 's'} in ${geoTxt(x.act)} ha${n === 1 ? 's' : 've'} missed their reorder cycle`,
        why: `<b>${P.inr(x.val)}</b>/month historical GMV · ${med ? `last order a median <b>${med.toFixed(1)}×</b> their usual gap` : ''}${med && ina ? ' · ' : ''}${ina ? `<b>${P.num(ina)}</b> already 60+ days without an order` : ''}${x.planned ? ` · ${P.num(x.planned)} more already contacted or planned` : ''}`,
        next: 'Ask their SEs to call before the next visit and carry the win-back offer.' };
    }
    if (x.k === 'first') {
      const avg = n ? x.val / n : 0;
      return { what: `<b>${P.num(n)}</b> verified customer${n === 1 ? '' : 's'} in ${geoTxt(x.act)} ha${n === 1 ? 's' : 've'}n’t placed a first order`,
        why: `Registered in the last 120 days · buying shops at these dark stores average <b>${P.inr(avg)}</b>/month${x.planned ? ` · ${P.num(x.planned)} more already contacted or planned` : ''}`,
        next: 'Ask SEs to pitch a starter order with the store’s best-selling Partnr products on the next visit.' };
    }
    return { what: `<b>${P.num(n)}</b> priority customer${n === 1 ? '' : 's'} in ${geoTxt(x.act)} ha${n === 1 ? 's' : 've'} no SE follow-up coming up`,
      why: `Not visited for ${P.cfg('coverage_cycle_days')}+ days · <b>${P.inr(x.val)}</b>/month historical GMV · <b>${P.num(seCount(x.act))}</b> SEs responsible`,
      next: 'Request follow-ups or ask the SEs to fit them into this week’s visits.' };
  }

  /* ---------- AI section on All Customers: up to three opportunities, ranked by value at stake ---------- */
  /* 21 Dec user: "these should be what the beat plan is not taking care of" · win-backs, first orders and brand switches go into the beat
     plan by themselves, so they left this section. What stays needs the CM: a reason a visit can't fix, no SE at all, or a key customer
     who still orders (so the plan sees nothing wrong) but spends much less. */
  const WHYB = { price: 'Price', credit: 'Credit', inventory: 'Out of stock', delivery: 'Late delivery' };
  const triesOf = (m) => (IDX.int[m.id] || []).filter((i) => i.outcome !== 'In progress');
  const whyB = (m) => { const c = {}; triesOf(m).forEach((i) => (i.issues || []).forEach((k) => { if (WHYB[k]) c[k] = (c[k] || 0) + 1; })); return (Object.entries(c).sort((a, b) => b[1] - a[1])[0] || [])[0] || null; };
  const WX = {
    blocked: { l: 'Visited, still not buying', fn: (m, f) => { const t = triesOf(m); return !!m.se && !f.closed && !f.tx && t.length >= 2 && !t.some((i) => i.outcome === 'Order placed') && !!whyB(m); } },
    nose: { l: 'No SE to visit them', fn: (m) => needsRe(m) && !m.pendingTransfer },
    slip: { l: 'Key customers buying less', fn: (m, f) => !!m.se && !f.closed && isKey(m) && f.tx && f.gmvPrev >= HV_MIN && f.gmvP <= f.gmvPrev * 0.6 },
  };
  const wxSet = (k, ms) => { const fx = facts(); return ms.filter((m) => WX[k].fn(m, fx.get(m.id))).sort((a, b) => amg(b) - amg(a)); };
  function oppIntel(ms) {
    const B = wxSet('blocked', ms), N = wxSet('nose', ms), L = wxSet('slip', ms); const fx = facts(); const cs = (n) => `<b>${P.num(n)}</b> ${n === 1 ? 'customer' : 'customers'}`;
    const top = Object.entries(P.groupBy(B, whyB)).sort((a, b) => b[1].length - a[1].length).slice(0, 2).map(([k, xs]) => `${WHYB[k].toLowerCase()} (${P.num(xs.length)})`).join(' and ');
    const C = [
      { k: 'blocked', n: B.length, cta: 'See their reasons', b: B.length ? `${cs(B.length)} had 2 or more visits or calls and no order, mostly over ${top}. Another visit won’t fix that.` : 'Nobody is held back by price, credit, stock or delivery right now.' },
      { k: 'nose', n: N.length, cta: 'Reassign customers', href: '#/mechanics?tab=pool', b: N.length ? `${cs(N.length)} lost their SE, so no beat plan includes them. They used to bring <b>${P.inr(P.sum(N, amg))}</b> a month.` : 'Every customer who had an SE still has one.' },
      { k: 'slip', n: L.length, cta: 'See customers', b: L.length ? `<b>${P.num(L.length)}</b> key ${L.length === 1 ? 'customer still orders but spends' : 'customers still order but spend'} at least 40% less: <b>${P.inr(P.sum(L, (m) => fx.get(m.id).gmvPrev - fx.get(m.id).gmvP))}</b> down on the period before.` : 'No key customer’s spending has dropped sharply.' },
    ];
    const card = (c) => `<div class="cx-oi2-c"><h3 class="cx-oi2-h">${esc(WX[c.k].l)}</h3><p class="cx-oi2-b">${c.b}</p>${!c.n ? '<span class="cx-oi2-a"></span>' : c.href ? `<a class="linkbtn cx-oi2-a" href="${c.href}">${esc(c.cta)} ${sm('right', 12)}</a>` : `<button type="button" class="linkbtn cx-oi2-a" data-act="modal" data-n="cxWatch" data-k="${c.k}">${esc(c.cta)} ${sm('right', 12)}</button>`}</div>`;
    return `<section class="cx-aid cx-oi cx-oi2"><div class="cx-aid-h">${sm('sparkle', 16)}<div class="t"><b class="cx-oi-t">Needs you, not the beat plan</b></div></div><div class="cx-oi2-g">${C.map(card).join('')}</div></section>`;
  }
  P.modals.cxWatch = (d) => {
    const k = d.k === 'slip' ? 'slip' : 'blocked'; const fx = facts(); const xs = wxSet(k, scopeMechs()); const N = 10;
    const msg = (m) => { const s = D.seById[m.se], f = String(s.name).split(' ')[0]; return k === 'slip' ? `Hi ${f}, ${m.name} is ordering much less than before. Please find out why on your next visit and tell me.` : `Hi ${f}, ${m.name} isn’t ordering because of ${WHYB[whyB(m)].toLowerCase()}. What do they need to order again?`; };
    const row = (m) => { const s = D.seById[m.se], f = fx.get(m.id); const n = triesOf(m).length;
      return `<div class="cx-wr"><div class="m"><a href="${P.L.mech(m.id)}">${esc(m.name)}</a><small>${esc(P.storeName(m.store))}</small></div><div class="s">${P.av(s.name, s.photo, 'sm')}<b>${esc(s.name)}</b></div>
        <div class="w">${k === 'slip' ? `<b class="num">${P.inr(f.gmvP)}</b><small>was ${P.inr(f.gmvPrev)}</small>` : `<b class="num">${P.num(n)} tries</b><small>Last order ${m.lastOrderDays == null ? 'never' : P.daysAgo(m.lastOrderDays).toLowerCase()}</small>`}</div>
        <div class="v">${k === 'slip' ? `<b class="num neg">−${P.pct(1 - f.gmvP / f.gmvPrev)}</b>` : `<b class="num">${amg(m) ? P.inr(amg(m)) : '--'}</b><small>${amg(m) ? 'a month' : 'no orders yet'}</small>`}</div>
        <div class="a"><button type="button" class="btn sm icon" data-act="call" data-se="${s.id}" title="Call ${esc(s.name)}" aria-label="Call ${esc(s.name)}">${P.ic('phone')}</button><button type="button" class="btn sm icon" data-act="modal" data-n="nudge" data-ses="${s.id}" data-text="${esc(msg(m).slice(0, 160))}" title="Send nudge" aria-label="Send nudge">${P.ic('send')}</button></div></div>`; };
    const grp = (t, L) => `<div class="cx-wg">${t ? `<div class="cx-wh"><b>${t}</b><span class="num">${P.num(L.length)}</span></div>` : ''}${L.slice(0, N).map(row).join('')}</div>`;
    const more = `<a class="btn" href="#/mechanics?tab=all&ox=${k}" data-act="close" data-w="modal">View all ${P.num(xs.length)} in the table</a>`;
    return { wide: true, title: WX[k].l, sub: `${P.num(xs.length)} customers · ${esc(P.per().label)}`,
      body: `<div class="cx-w">${k === 'slip' ? grp('', xs) : Object.entries(P.groupBy(xs, whyB)).sort((a, b) => b[1].length - a[1].length).map(([w, L]) => grp(WHYB[w], L)).join('')}</div>`, foot: `<span class="sp"></span>${more}` };
  };

  /* ---------- Direct actions from the AI section (18 Nov): nothing is sent until the Manager confirms ---------- */
  const NUDGE_MSG = { recovery: 'Please call your customers who are overdue for reorder before your next visit, and carry the win-back offer. Your list is in the app.',
    first: 'Please pitch a starter order to your verified customers who haven’t ordered yet, on your next visit. Your list is in the app.' };
  const custWhy = (k, m, f) => { const dTxt = (v) => (v == null ? 'never' : v === 0 ? 'today' : v === 1 ? 'yesterday' : v + ' d ago');
    if (k === 'first') return `Registered ${dAgo(m.regDaysAgo)} · ${esc(m.potential)} potential`;
    if (k === 'partnr') return `${esc(D.oppLabels[m.opp] || 'Partnr opportunity')} · last order ${dTxt(m.lastOrderDays)}`;
    return f.cycle ? `Usually every ~${f.cycle} d · last order ${dTxt(m.lastOrderDays)}` : `Last order ${dTxt(m.lastOrderDays)}`; };
  // customers of one opportunity, grouped by their SE, highest value first
  const oppBySe = (k) => { const fx = facts(); const x = oppSets(scopeMechs())[k]; const sa = storeAvg(scopeMechs()); const val = (m) => (k === 'first' ? sa(m.store) : amg(m));
    const g = Object.entries(P.groupBy(x.act.filter((m) => m.se && D.seById[m.se]), (m) => m.se)).map(([se, ms]) => ({ se, ms: ms.slice().sort((p, q) => val(q) - val(p)), v: P.sum(ms, val) })).sort((p, q) => q.v - p.v);
    return { x, g, fx, val }; };
  const custList = (k, ms, fx) => `<div class="cx-nd-cl">${ms.map((m) => `<div class="cx-nd-cr"><a href="${P.L.mech(m.id)}">${esc(m.name)}</a><span class="muted">${esc(P.storeName(m.store))}</span><span class="muted">${custWhy(k, m, fx.get(m.id))}</span><b>${k === 'first' ? '' : P.inr(amg(m)) + '<small>/mo</small>'}</b></div>`).join('')}</div>`;

  P.A.cxNudgeOpen = (d) => { S.nd = { k: d.k, off: null, txt: null, exp: {} }; P.S.modal = { n: 'cxNudgeD', k: d.k }; P.S.pop = null; P.S.drawer = null; };
  P.A.cxNdExp = (d) => { if (S.nd) { S.nd.exp = S.nd.exp || {}; S.nd.exp[d.se] = !S.nd.exp[d.se]; } };
  // 25 Nov user: centre pop-up like every other nudge · pick SEs at the top (each opens its customers), the WhatsApp message docked next to Send
  P.modals.cxNudgeD = (d) => {
    const k = d.k; const o = OX[k]; if (!o || !NUDGE_MSG[k]) return { title: 'Nudge SEs', body: P.empty('Not available', '', 'send') };
    if (!S.nd || S.nd.k !== k) S.nd = { k, off: null, txt: null, exp: {} };
    const { x, g, fx } = oppBySe(k);
    if (S.nd.off == null) S.nd.off = g.slice(10).map((r) => r.se); const on = g.filter((r) => !S.nd.off.includes(r.se)); const nc = P.sum(on, (r) => r.ms.length);
    const txt = S.nd.txt != null ? S.nd.txt : NUDGE_MSG[k]; const ex = S.nd.exp || {};
    const cust = (r) => `<div class="cx-nd2-cl">${r.ms.slice(0, 8).map((m) => `<div class="cx-nd2-cr"><a href="${P.L.mech(m.id)}">${esc(m.name)}</a><span>${custWhy(k, m, fx.get(m.id))}</span><b class="num">${k === 'first' ? '' : P.inr(amg(m)) + '/mo'}</b></div>`).join('')}${r.ms.length > 8 ? `<a class="cx-nd2-more" href="#/mechanics?tab=all&ox=${k}&se=${r.se}">View all ${P.num(r.ms.length)}</a>` : ''}</div>`;
    const seRow = (r) => { const s = D.seById[r.se]; const sel = !S.nd.off.includes(r.se); const op = !!ex[r.se];
      return `<div class="cx-nd2-se ${sel ? 'on' : ''} ${op ? 'open' : ''}"><div class="cx-nd2-h"><label class="cx-nd2-cb"><input type="checkbox" data-ch="cxNdSe" data-se="${r.se}" ${sel ? 'checked' : ''} aria-label="Include ${esc(s.name)}">${P.av(s.name, s.photo, 'sm')}<span class="cx-nd2-nm"><b>${esc(s.name)}</b><small>${esc(P.storeName(s.store))}</small></span></label><span class="cx-nd2-n num">${P.num(r.ms.length)} customer${r.ms.length === 1 ? '' : 's'}${k === 'first' ? '' : ` · ${P.inr(r.v)}/mo`}</span><button type="button" class="cx-nd2-x" data-act="cxNdExp" data-se="${r.se}" aria-expanded="${op}" aria-label="${op ? 'Hide' : 'Show'} customers of ${esc(s.name)}">${sm('down', 14)}</button></div>${op ? cust(r) : ''}</div>`; };
    const allOn = g.length && !S.nd.off.length;
    return { wide: true, title: 'Nudge SEs · ' + esc(o.l), sub: `${P.num(x.act.length)} customers · ${P.num(g.length)} SEs · ${esc(P.per().label)}`,
      body: `<div class="cx-nd2"><div class="cx-nd2-bar"><label class="cx-nd2-all"><input type="checkbox" data-ch="cxNdAll" ${allOn ? 'checked' : ''}> Select all</label><span>${P.num(on.length)} of ${P.num(g.length)} SEs · ${P.num(nc)} customers</span></div>
        <div class="cx-nd2-list">${g.map(seRow).join('') || P.empty('No customers', 'Nothing needs a nudge right now.', 'check')}</div></div>`,
      foot: `<div class="cx-nd2-dock"><label class="cx-nd2-ml" for="cx-nd-t">WhatsApp message</label><textarea class="inp" id="cx-nd-t" rows="2" maxlength="160" data-in="cxNdTxt">${esc(txt.slice(0, 160))}</textarea><div class="cx-nd2-ft"><span>Each SE also gets their own customer list in the app.</span><button class="btn primary" data-act="cxNdSend" ${on.length ? '' : 'disabled'}>${sm('send', 14)} Send to ${P.num(on.length)} SE${on.length === 1 ? '' : 's'}</button></div></div>` };
  };
  P.drawers.cxNudgeD = (d) => P.modals.cxNudgeD(d);
  P.I.cxNdTxt = (v) => { if (S.nd) S.nd.txt = v; return false; };
  P.C.cxNdSe = (v, el) => { const id = el.dataset.se; S.nd.off = v ? S.nd.off.filter((x) => x !== id) : P.uniq(S.nd.off.concat(id)); };
  P.C.cxNdAll = (v) => { S.nd.off = v ? [] : oppBySe(S.nd.k).g.map((r) => r.se); };
  P.A.cxNdSend = () => {
    const k = S.nd && S.nd.k; if (!k) return; const { g } = oppBySe(k); const ids = g.map((r) => r.se).filter((id) => !S.nd.off.includes(id));
    const el = typeof document !== 'undefined' && document.getElementById('cx-nd-t'); const text = String((el && el.value) || S.nd.txt || NUDGE_MSG[k]).trim().slice(0, 160);
    if (!text) { P.toast('Add a message first', { err: 1 }); return false; }
    const gt = P.nudgeGate ? P.nudgeGate(ids, text) : { ok: ids, dup: [], cap: [] };
    if (!gt.ok.length) { P.toast('Nothing sent · these SEs were already nudged today', { err: 1 }); return false; }
    const n = P.sendNudge({ text, ses: gt.ok, source: OX[k].l, pri: 'Medium', ack: true }); n.ses = gt.ok;
    const sk = gt.dup.length + gt.cap.length; P.S.drawer = null; P.S.modal = null; S.nd = null;
    P.toast(`Nudge sent to ${gt.ok.length} SE${gt.ok.length === 1 ? '' : 's'}${sk ? ` · ${sk} skipped (already nudged)` : ''}`, { link: ['View', '#/nudges?tab=history'] });
  };

  // Push product pitch: the existing "Products to pitch" flow, with Partnr SKUs and the responsible SEs already picked
  P.A.cxPitchOpen = () => {
    const { x, g, fx } = oppBySe('partnr'); if (!g.length || !P.bxPitchOpen) return;
    const skus = D.skus.filter((sk) => sk.partnr).sort((p, q) => q.gmv - p.gmv).slice(0, 10).map((sk) => sk.id);
    const rows = g.map((r) => { const s = D.seById[r.se]; return `<details class="cx-nd-se"><summary>${P.av(s.name, s.photo, 'sm')}<span class="cx-nd-nm"><b>${esc(s.name)}</b><span class="muted xs">${esc(P.storeName(s.store))}</span></span><span class="cx-nd-n">${P.num(r.ms.length)} ${r.ms.length === 1 ? 'customer' : 'customers'}</span><span class="cx-nd-ch">${sm('down', 13)}</span></summary>${custList('partnr', r.ms, fx)}</details>`; }).join('');
    const ctx = `<details class="cx-pc"><summary><b>${P.num(x.act.length)} customers</b> buying competitor brands with low Partnr share · ${P.num(g.length)} SEs responsible<span class="cx-pc-l">See customers ${sm('down', 12)}</span></summary><div class="cx-nd-list">${rows}</div></details>`;
    P.bxPitchOpen({ sel: skus, ses: g.map((r) => r.se), label: `SEs with these customers (${g.length})`, ctx,
      txt: 'Please pitch these Partnr products to your customers who mostly buy other brands. They’re at the top of your pitch list.' });
  };

  /* ---------- Map panel: "Opportunities in this area" (cluster, city or dark store) ---------- */
  P.cxGeo = P.cxGeo || {};
  // 25 Nov user: the CM cannot change beat plans, so these are the places where the plan ran but did not work · one line each, one action
  P.cxGeo.areaOpps = (lvl, key) => {
    facts(); const ms = scopeMechs().filter((m) => gKey(m, lvl) === key && m.se);
    const visitedNoOrder = ms.filter((m) => { const v = (IDX.int[m.id] || []).filter((i) => i.type === 'visit'); if (!v.length) return false; return m.potential === 'High' && (m.lastOrderDays == null || m.lastOrderDays > 21); });
    const missed = ms.filter((m) => { const b = IDX.beat[m.id]; return b && b.v.status === 'missed'; });
    const calledNoOrder = ms.filter((m) => { const c = (IDX.int[m.id] || []).filter((i) => i.type === 'call' && i.outcome === 'Interested'); return c.length && m.potential !== 'Low' && (m.lastOrderDays == null || m.lastOrderDays > 14); });
    const sets = [
      [visitedNoOrder, 'high-potential visited this week, no order in 3 weeks', 'Please revisit or call these customers: they were visited this week but have not ordered.'],
      [missed, 'planned visits missed today', 'Please cover today’s missed planned visits before the end of the day.'],
      [calledNoOrder, 'said “interested” on a call, no order yet', 'Please follow up on customers who said they were interested on a call.'],
    ].filter(([xs]) => xs.length).sort((a, b) => b[0].length - a[0].length).slice(0, 2);
    const head = '<div class="gm-op-h">Opportunities in this area</div>';
    if (!sets.length) return `<div class="gm-op">${head}<div class="gm-op-none">${sm('check', 13)} Beat plans here are converting. Nothing to chase.</div></div>`;
    // nudge the SEs with the most of these customers (up to 5), not the whole team
    return `<div class="gm-op">${head}${sets.map(([xs, l, msg]) => { const cnt = {}; xs.forEach((m) => { cnt[m.se] = (cnt[m.se] || 0) + 1; }); const ses = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).slice(0, 5);
      return `<div class="gm-op-r"><div class="gm-op-m"><div class="gm-op-t"><b>${P.num(xs.length)}</b> ${l}</div></div><button type="button" class="btn xs gm-op-c" data-act="nudge" data-ses="${ses.join(',')}" data-text="${esc(msg)}">Nudge ${ses.length === 1 ? 'SE' : ses.length + ' SEs'}</button></div>`; }).join('')}</div>`;
  };

  /* ---------- One action drawer for every opportunity (AI section and map panel) ---------- */
  P.C.cxOdSel = (v, el) => { const id = el.dataset.id; S.od.sel = v ? P.uniq(S.od.sel.concat(id)) : S.od.sel.filter((x) => x !== id); };
  P.C.cxOdAll = (v) => { const d = P.S.drawer || {}; const fx = facts(); let ms = scopeMechs(); if (d.lvl && d.key) ms = ms.filter((m) => gKey(m, d.lvl) === d.key); const x = oppSets(ms)[d.k]; const sa = storeAvg(scopeMechs()); const val = (m) => (d.k === 'first' ? sa(m.store) : amg(m)); S.od.sel = v ? x.act.slice().sort((a, b) => val(b) - val(a)).slice(0, 40).map((m) => m.id) : []; void fx; };
  // the table's Next action: one concise label, from the same rules
  function nextShort(m, f) {
    const done = (l) => (isPlanned(f) ? 'Follow-up planned' : isDone(m, f) ? 'Recently contacted' : l);
    if (f.closed) return 'No action pending';
    if (!m.se) return needsRe(m) ? 'Assign SE' : 'No action pending';
    if (f.cov.k === 'blocked') return 'Resolve complaint';
    if (f.inactive && (OX.recovery.fn(m, f) || f.winback)) return done('Reactivation follow-up'); // only a lapsed customer is reactivated
    if (f.reorder || f.decline) return done('Reorder follow-up');
    if (f.firstFU) return done('First-order opportunity');
    if (f.notCovered || f.cov.k === 'overdue') return 'Coverage gap';
    if (f.partnr) return m.opp === 'partnr_switch' ? 'Partnr brand switch' : 'Category opportunity';
    if (isPlanned(f)) return 'Follow-up planned';
    return 'No action pending';
  }

  P.after.push(() => {
    persist();
    const pop = document.querySelector('.cx-rowpop'); if (pop) { const b = document.getElementById(pop.dataset.for); if (b) { const r = b.getBoundingClientRect(); pop.style.position = 'fixed'; pop.style.top = Math.min(window.innerHeight - pop.offsetHeight - 8, r.bottom + 4) + 'px'; pop.style.left = Math.max(8, r.right - pop.offsetWidth) + 'px'; pop.style.right = 'auto'; } }
  });
  /* ---- 16 Nov 2026 (client): one filter row like Command Centre · All Customers = map or table · AI insights + decisions strip · Open Pool view-only ---- */
  P.css(`
  .cx-vsw{display:inline-flex;padding:3px;border-radius:10px;background:#f1f3f7;margin-left:auto}.cx-vsw a{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:8px;font-size:12.5px;font-weight:500;color:#5b6478;text-decoration:none}.cx-vsw a svg{width:14px;height:14px}.cx-vsw a.on{background:#fff;color:#111a33;font-weight:600;box-shadow:0 1px 2px rgba(16,24,40,.12)}
  .cx-geo-full>.ch{display:flex;align-items:center;gap:12px}
  .cx-geo-tbl .cx-all{margin-top:4px}.cx-geo-tbl .cx-cards>.tbl-wrap{border:1px solid #e8ebf1;border-radius:10px;box-shadow:none}
  .cx-aid{border-radius:14px;border:1.5px solid transparent;background:var(--ai-fill) padding-box,var(--ai-border,linear-gradient(110deg,#d9cdf7,#f3dfb0)) border-box;padding:12px 16px;margin:16px 0;display:flex;flex-direction:column;gap:12px}
  .cx-aid-h{display:flex;align-items:center;gap:12px}.cx-aid-h>svg{color:#6d4fe0;flex:none}.cx-aid-h .t{flex:1;min-width:0;font-size:13.5px;line-height:1.5;color:#333d55}.cx-aid-h .t b{color:#111a33;font-weight:600}
.cx-aic .h .cx-crit{flex:none;margin-left:auto}
#tbl-cx-all th,#tbl-cx-all td{padding-left:10px;padding-right:10px}#tbl-cx-all td.cx-cw{min-width:165px;max-width:210px}#tbl-cx-all td.cx-nw{min-width:120px;max-width:150px}#tbl-cx-all td.cx-dw{min-width:0;max-width:140px}#tbl-cx-all .cx-na-t{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;display:block;max-width:none!important}
#tbl-cx-pool td.cx-cw{min-width:170px;max-width:220px}#tbl-cx-pool .cx-mn{padding:0!important;margin:0!important;text-align:left}#tbl-cx-pool td.cx-dw{min-width:0;max-width:150px}
.r-command .cx-k6.cx-kstatic,.r-command .cx-k6.cx-kstatic:hover{cursor:default;transform:none!important;box-shadow:var(--sh-1,0 1px 2px rgba(16,24,40,.04))}
.r-command .cx-k6.cx-kon{border-color:#163a7f;box-shadow:inset 0 0 0 1px #163a7f}
.btn.danger-o{color:#c8423b;border-color:#f3cfca;background:#fff}.btn.danger-o:hover{background:#fff4f3}
.cx-pool .cx-k6s{margin-bottom:16px}
.cx-pd{margin-top:16px;padding:20px 22px!important;display:flex;flex-direction:column;gap:16px}
.cx-pd-h{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap}
.cx-pd-t h3{margin:0;font-size:16px;font-weight:600;color:#111a33}.cx-pd-t .c5-sub{margin-top:2px}
.cx-pd-tot{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.cx-pd-tot .l{font-size:12px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;color:#5b6478}
.cx-pd-tot b{font-size:28px;font-weight:650;color:#111a33;letter-spacing:-.02em}.cx-pd-tot .m{display:inline-flex;align-items:center;gap:8px;font-size:12.5px;color:#6b7385}
.cx-pd-bar{display:flex;gap:3px;height:24px;border-radius:8px;overflow:hidden;background:#eef0f5}
.cx-pd-bar i{display:flex;align-items:center;min-width:4px;overflow:hidden}.cx-pd-bar i span{padding:0 10px;font-style:normal;font-size:12px;font-weight:700;color:#fff;white-space:nowrap;letter-spacing:.01em}.cx-pd-bar i.pd-atrisk span{color:#5c3d00}.cx-pd-bar i.pd-never span{color:#2b3245}.cx-pd-bar i:hover{filter:brightness(1.06)}
.cx-pd-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.cx-pd-g>div{display:flex;flex-direction:column;gap:3px;padding:10px 12px;border-radius:10px;background:#f8f9fc;min-width:0}
.cx-pd-g .h{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;color:#333d55}.cx-pd-g .h i{width:9px;height:9px;border-radius:3px}
.cx-pd-g .v{display:flex;align-items:baseline;gap:6px}.cx-pd-g .v b{font-size:20px;font-weight:650;color:#111a33}.cx-pd-g .v em{font-style:normal;font-size:12.5px;font-weight:600;color:#6b7385}
.cx-pd-g .d{font-size:12px;color:#6b7385;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cx-pd-mv{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding-top:14px;border-top:1px dashed #e3e6ee}
.cx-pd-ml{font-size:11.5px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:#8a93a8;margin-right:4px}
.cx-pd-m{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:8px;border:1px solid #e6e9f0;background:#fff;font-size:12.5px;color:#5b6478}
.cx-pd-m .l{display:inline-flex;align-items:center;gap:5px;color:#333d55;font-weight:500}.cx-pd-m b{font-size:15px;font-weight:650;color:#111a33}.cx-pd-m .c{color:#8a93a8;font-size:12px}
.cx-pd-note{margin-left:auto;display:inline-flex;align-items:center;gap:5px;font-size:12px;color:#8a93a8;cursor:help}
@media (max-width:1000px){.cx-pd-g{grid-template-columns:repeat(2,minmax(0,1fr))}}
.r-mechanics section.cx-pd{margin-top:16px;padding:20px!important;display:flex;flex-direction:column;gap:14px;border-radius:8px!important;border:1px solid #e8ebf1;background:#fff}
.cx-pd-tot{display:flex;flex-direction:column;gap:4px}.cx-pd-tot .l{font-size:12px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:#6d7794}
.cx-pd-tot .v{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.cx-pd-tot .v b{font-size:32px;font-weight:650;color:#14224a;letter-spacing:-.02em;line-height:1.1}.cx-pd-tot .a{font-size:13px;color:#6b7385}
.cx-pd-stack{display:flex;height:30px;border-radius:6px;overflow:hidden;gap:2px;background:#f1f3f7}
.cx-pd-stack span{display:flex;align-items:center;justify-content:center;min-width:6px;color:#fff;font-size:12px;font-weight:700;white-space:nowrap}
.cx-pd-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.cx-pd-s{display:flex;flex-direction:column;gap:6px;padding:12px 14px;border:1px solid #eef0f4;border-radius:8px;background:#fafbfd;min-width:0}
.cx-pd-s .h{display:flex;align-items:center;gap:7px;font-size:13px;font-weight:500;color:#374151}.cx-pd-s .h i{width:9px;height:9px;border-radius:50%;flex:none}
.cx-pd-s .v{display:flex;align-items:baseline;gap:8px}.cx-pd-s .v b{font-size:20px;font-weight:650;color:#14224a}.cx-pd-s .v em{font-style:normal;font-size:13px;font-weight:600;color:#6b7385}
.cx-pd-gr{display:flex;flex-direction:column;gap:10px;padding-top:14px;border-top:1px solid #eef0f4}
.cx-pd-grh{font-size:12px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:#6d7794}
.cx-pd-gk{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.r-command .cx-pd-gk .cx-k6{padding:16px 18px!important;gap:8px}.cx-pd-gk .c5-hero b{font-size:30px}
.cx-pd-cmp{font-size:12px;font-weight:500;color:#8a93a8;margin-left:4px}
@media (max-width:1000px){.cx-pd-g{grid-template-columns:repeat(2,minmax(0,1fr))}}
.cx-aid.cx-aid-strip{padding:14px 18px}.cx-aid.cx-aid-strip .cx-aid-h .t{font-size:15.5px!important;font-weight:400!important;color:#333d55!important}.cx-aid.cx-aid-strip .cx-aid-h .t b{font-size:17px;font-weight:600;color:#111a33;font-variant-numeric:tabular-nums}
.cx-mc{display:flex;align-items:center;gap:10px;min-width:0}.cx-mc>img.av{flex:none;width:28px!important;height:28px!important}.cx-mc-t{min-width:0}
.cx-k1 .cx-k6-f{flex-direction:row!important;align-items:baseline;gap:6px}.cx-k1 .cx-k6-f>.cx-k6-pc{flex:none;white-space:nowrap}.cx-k1 .cx-k6-f>.cx-k6-l{flex:1;min-width:0}
.cx-pool .cx-aid.cx-pool-ai{margin:0 0 16px!important}
.cx-aid.cx-oi{padding:14px 18px 16px;gap:12px}.cx-oi .cx-aid-h .t{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.cx-oi-t{font-size:15px;font-weight:600;color:#111a33}.cx-oi-s{font-size:12px;color:#7a6fae}
.cx-oi-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:stretch}
.cx-oi-r{display:grid;grid-template-columns:30px minmax(0,1fr);grid-template-rows:1fr auto;gap:8px 12px;align-items:start;padding:14px;border-radius:10px;background:rgba(255,255,255,.92);border:1px solid #ebe6f8;min-width:0}
.cx-oi-i{width:30px;height:30px;border-radius:8px;background:rgba(255,255,255,.85);border:1px solid #ebe6f8;display:inline-flex;align-items:center;justify-content:center;color:#5b43c8}
.cx-oi-m{display:flex;flex-direction:column;gap:3px;min-width:0}.cx-oi-k{font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:#7a6fae}
.cx-oi-w{font-size:14.5px;color:#333d55;line-height:1.45}.cx-oi-w b,.cx-oi-y b{font-weight:600;color:#111a33}
.cx-oi-y{font-size:12.5px;color:#5b6478;line-height:1.45}.cx-oi-n{font-size:12.5px;color:#333d55;line-height:1.5;margin-top:2px}.cx-oi-n .cx-oi-ai{margin-right:6px;vertical-align:1px}
.cx-oi-ai{display:inline-flex;align-items:center;height:18px;padding:0 6px;border-radius:5px;background:rgba(109,79,224,.1);color:#4b34b8;font-size:10.5px;font-weight:600;letter-spacing:.02em;flex:none}
.cx-oi-c{grid-column:2;justify-self:start;align-self:end;display:inline-flex;align-items:center;gap:3px;font-size:13px;font-weight:600;white-space:nowrap;margin-top:4px}
@media (max-width:1100px){.cx-oi-g{grid-template-columns:1fr}}
.cx-aid.cx-oi2{padding:12px 16px 14px;gap:10px}
.cx-oi2-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:stretch}
.cx-oi2-c{display:flex;flex-direction:column;gap:4px;padding:12px 14px;border-radius:10px;background:rgba(255,255,255,.92);border:1px solid #ebe6f8;min-width:0}
.cx-oi2-h{margin:0;font-size:14px;font-weight:600;color:#111a33;line-height:1.35}
.cx-oi2-b{margin:0;font-size:13px;color:#4a5470;line-height:1.45;flex:1}.cx-oi2-b b{font-weight:600;color:#111a33}
.cx-oi2-a{align-self:flex-start;display:inline-flex;align-items:center;gap:3px;font-size:13px;font-weight:600;white-space:nowrap;margin-top:6px;min-height:18px}
@media (max-width:1100px){.cx-oi2-g{grid-template-columns:1fr}}
.r-mechanics .main .cx-pool>.cx-kpis.cx-kpis4{grid-template-columns:repeat(4,minmax(0,1fr))!important}
@media (max-width:1100px){.r-mechanics .main .cx-pool>.cx-kpis.cx-kpis4{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
.cx-nd{gap:14px}.cx-nd textarea{min-height:70px}
.cx-nd-why{font-size:12.5px;color:#5b6478;line-height:1.5;background:#f7f8fb;border-radius:8px;padding:9px 12px}.cx-nd-why b{color:#111a33;font-weight:600;margin-right:4px}
.cx-nd-bar{display:flex;align-items:center;gap:12px;padding:2px 2px 0}
.cx-nd-list{display:flex;flex-direction:column;border:1px solid #e8ebf1;border-radius:10px;overflow:hidden}
.cx-nd-se{border-bottom:1px solid #eef0f4}.cx-nd-se:last-child{border-bottom:0}.cx-nd-se.off summary{opacity:.55}
.cx-nd-se summary{list-style:none;display:flex;align-items:center;gap:10px;padding:9px 12px;cursor:pointer}.cx-nd-se summary::-webkit-details-marker{display:none}
.cx-nd-se summary:hover{background:#f9fafc}.cx-nd-cb{display:inline-flex}
.cx-nd-nm{display:flex;flex-direction:column;min-width:0;flex:1;font-size:13px}.cx-nd-n{font-size:12.5px;color:#4a5470;white-space:nowrap}
.cx-nd-ch{color:#8a93a8;display:inline-flex;transition:transform .15s}.cx-nd-se[open] .cx-nd-ch{transform:rotate(180deg)}
.cx-nd-cl{background:#fafbfd;border-top:1px solid #eef0f4;padding:4px 12px 8px 46px}
.cx-nd-cr{display:grid;grid-template-columns:minmax(0,190px) 120px minmax(0,1fr) 92px;gap:10px;align-items:baseline;padding:6px 0;font-size:12.5px;border-bottom:1px dashed #eceef3}.cx-nd-cr:last-child{border-bottom:0}
.cx-nd-cr a{font-weight:500;color:#163a7f;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cx-nd-cr b{font-weight:600;color:#111a33;text-align:right}.cx-nd-cr small{font-weight:400;color:#7a8296}
.cx-pc{border:1px solid #e8ebf1;border-radius:10px;background:#fff;margin-bottom:4px}.cx-pc>summary{list-style:none;display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:10px 12px;font-size:13px;color:#4a5470;cursor:pointer}.cx-pc>summary::-webkit-details-marker{display:none}
.cx-pc>summary b{color:#111a33;font-weight:600}.cx-pc-l{margin-left:auto;display:inline-flex;align-items:center;gap:3px;color:#163a7f;font-weight:600;font-size:12.5px}
.cx-pc .cx-nd-list{border:0;border-top:1px solid #eef0f4;border-radius:0 0 10px 10px;max-height:320px;overflow:auto}
@media (max-width:700px){.cx-nd-cr{grid-template-columns:1fr auto}.cx-nd-cr span{grid-column:1}.cx-nd-cl{padding-left:12px}}
.gm-op{margin-top:12px;padding:12px 14px;border-radius:10px;background:linear-gradient(135deg,#f6f2ff,#fff8ec);border:1px solid #ece4fb}
.gm-op-h{font-size:14px;font-weight:600;color:#14224a;margin-bottom:4px}
.gm-op-r{display:flex;align-items:center;gap:10px;padding:8px 0}
.gm-op-i{flex:none;width:24px;height:24px;border-radius:6px;background:#fff;display:inline-flex;align-items:center;justify-content:center;color:#5b43c8}
.gm-op-m{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.gm-op-t{font-size:13px;color:#333d55}.gm-op-t b{font-weight:600;color:#111}
.gm-op-y{font-size:12px;color:#6b7385}.gm-op-y a{color:#163a7f}.gm-op-c{flex:none;white-space:nowrap}
.gm-op-none{font-size:12.5px;color:#5b6478;display:flex;gap:6px;align-items:center}
.cx-od-sum{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px}.cx-od-sum>div{padding:12px 14px;border-radius:10px;border:1px solid #ebe6f8;background:linear-gradient(135deg,#faf8ff,#fffbf3)}
.cx-od-sum p{margin:4px 0 0;font-size:13px;line-height:1.45;color:#333d55}.cx-od-l{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:#7a6fae}.cx-od-src{display:block;margin-top:6px;font-size:11.5px;color:#1f7a4c}
.cx-od-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px;border:1px solid #eef0f4;border-radius:10px;background:#f8f9fc;margin-bottom:8px}.cx-od-bar .sp{flex:1}
.cx-od-h,.cx-od-r{display:grid;grid-template-columns:22px minmax(0,1.5fr) minmax(0,1.1fr) minmax(0,1.5fr) minmax(0,1.1fr) auto;gap:10px;align-items:center}
.cx-od-h{padding:6px 12px;font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#8a93a8}
.cx-od-r{padding:10px 12px;border-top:1px solid #eef0f4;font-size:12.5px;color:#333d55}.cx-od-r.pl{background:#fafbfd}.cx-od-r.pl .cx-od-c a{color:#5b6478}
.cx-od-v b{font-size:13.5px;font-weight:600;color:#111a33}.cx-od-v small{font-size:11px;color:#8a93a8;font-weight:500}
.cx-od-x{display:flex;gap:6px;align-items:center}.cx-od-x .btn.icon{width:28px;padding:0;justify-content:center}
.cx-od-s .who .wn{font-size:12.5px}
.cx-aid-va{flex:none;display:inline-flex;align-items:center;gap:3px;font-size:13px;font-weight:600;white-space:nowrap}
.cx-aid:not(.in2-ai) .cx-aid-h .t{font-size:16px;font-weight:500;line-height:1.45;color:#111a33;letter-spacing:-.005em}.cx-aid:not(.in2-ai) .cx-aid-h>svg{width:18px!important;height:18px!important}
  .cx-aid-tg{flex:none;display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border-radius:8px;border:1px solid #e3dbf7;background:rgba(255,255,255,.85);font:inherit;font-size:12.5px;font-weight:600;color:#3f2fa8;cursor:pointer}.cx-aid-tg:hover{background:#fff}
  .cx-crit{display:inline-flex;align-items:center;height:18px;padding:0 7px;border-radius:99px;background:#fde4e1;color:#c0322a;font-size:11px;font-weight:600}
  .cx-aid-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px}
  .cx-aic{display:flex;flex-direction:column;gap:6px;padding:12px 14px;border-radius:10px;background:rgba(255,255,255,.92);border:1px solid #ebe6f8}.cx-aic.crit{border-color:#f3cfca}
  .cx-aic .h{display:flex;align-items:center;gap:8px;min-width:0}.cx-aic .h b{flex:1;min-width:0;font-size:13.5px;font-weight:600;color:#111a33;line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cx-aic p{margin:0;font-size:12.5px;line-height:1.45;color:#5b6478;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.9em}
  .cx-aic .f{margin-top:4px;display:flex;flex-direction:row-reverse;align-items:center;justify-content:flex-end;gap:8px}.cx-aic .btn{display:inline-flex;align-items:center;gap:4px}
  .cx-aid-f{display:flex;align-items:center;gap:12px;font-size:12px;color:#6b7385}.cx-aid-f span{flex:1}.cx-aid-f .linkbtn{display:inline-flex;align-items:center;gap:3px;font-size:12.5px;font-weight:600}
  .cx-kpis.cx-kpis4{grid-template-columns:repeat(4,minmax(0,1fr))!important}.cx-kpis .kpi.on{border-color:#163a7f!important;box-shadow:inset 0 0 0 1px #163a7f!important}.cx-kpis .kpi.neg .kv{color:#c0322a}
  .cx-pool>.note{margin:4px 0 12px}
  .cx-tsel{display:inline-flex}.cx-pool .tbar{flex-wrap:wrap;row-gap:8px}.cx-pool .tbar>.sp,.cx-all .tbar>.sp{display:none}.cx-all .tbar .cx-tsel{margin-left:auto}.cx-pool .tbar .tsearch+.cx-tsel{margin-left:auto}.cx-all .tbar>.muted.small{display:none}.cx-all .tbar .tsearch{flex:0 0 280px;width:280px;min-width:0;overflow:hidden}.cx-all .tbar .tsearch input{width:100%;min-width:0}.cx-pool .tbar .tsearch{flex:0 0 240px;width:240px;min-width:0;overflow:hidden}.cx-pool .tbar .tsearch input{width:100%;min-width:0}.cx-pool .tbar>.muted.small{display:none}
  .tbar select.inp,.cx-tsel select.inp{-webkit-appearance:none;appearance:none;height:34px;padding:0 34px 0 12px!important;border-radius:8px!important;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%235b6478' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 12px center!important;font-size:13px;color:#111a33;width:auto!important;max-width:240px;cursor:pointer}
  @media (max-width:1100px){.cx-kpis.cx-kpis4{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
  `);
})();
