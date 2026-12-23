/* Module 2 — Needs attention worklist (was Action Centre). Alerts, approvals, requests, AI suggestions and follow-ups in one list.
   Nudge log, WhatsApp templates, compose and nudge rules are kept here and rendered under Settings (P.acViews). */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc;
  const S = (P.S.ac = P.S.ac || { why: {}, recs: {}, recRes: {}, nsrc: 'all', tstat: 'open' });
  const SEV_RANK = { critical: 0, warning: 1, info: 2 };
  const TYPE_L = { nci: 'Not checked in', late: 'Late check-in', missed: 'Priority visits missed', hpinactive: 'High performer inactive', novisit: 'No visit for 2h+', behind: 'Behind target 3 of 4 weeks', short: 'Many short visits', noack: 'Beat plan not acknowledged', gps: 'GPS update stale', hvrisk: 'High-value mechanic at risk', complaint: 'Unresolved complaint', cancel: 'Large order cancelled' };
  const ic = (n, s = 14) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px;vertical-align:-2px" `);
  const NSTEPS = ['Sent', 'Delivered', 'Read', 'Acknowledged', 'Completed'];

  P.css(`.ac-rec{display:flex;flex-direction:column;gap:8px}.ac-rec.done{opacity:.75}.ac-chips{display:flex;gap:6px;flex-wrap:wrap}.ac-funnel{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}.ac-funnel .mk{position:relative}.ac-appr{display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center}`);

  /* ---------- helpers ---------- */
  const inScope = (a) => P.geoOK(a) && (!a.se || !D.seById[a.se] || P.seOK(D.seById[a.se], Object.assign({}, P.S.f, { att: [], band: [], gate: [] })));
  const alertsFiltered = (R) => {
    const f = P.S.f;
    return D.alerts.filter((a) => inScope(a)
      && (!f.asev.length || f.asev.includes(a.sev))
      && (f.astatus.length ? f.astatus.includes(a.status) : a.status !== 'Resolved')
      && (!f.atype.length || f.atype.includes(a.cat))
      && (!R.q.type || R.q.type.split(',').includes(a.type))
      && (!R.q.sev || a.sev === R.q.sev)
      && (!R.q.se || a.se === R.q.se));
  };
  const openAlerts = () => D.alerts.filter((a) => a.status !== 'Resolved' && inScope(a));
  const statusB = (s) => P.badge(s, { New: 'crit', Acknowledged: 'info', 'In progress': 'info', Snoozed: '', Escalated: 'gold', Resolved: 'pos' }[s] || '');
  const affected = (a) => [a.se && D.seById[a.se] ? D.seById[a.se].name : null, a.mech ? D.mechById[a.mech].name : null].filter(Boolean).join(' · ') || '—';

  /* =====================================================================
     Needs attention worklist (replaces the Action Centre; route id `actions` kept so old links work).
     One item model, shared with the Command Centre through P.NA: every count shown on the
     Command Centre is computed from P.NA.items(), so it always equals the list it opens.
     Lanes: 'act' = Needs your action (decisions only the Manager can make) · 'sug' = Suggested
     (AI / rule ideas, nothing changes until applied). Outcome per item: open → acted → resolved | noeffect.
     Status filter: Open = outcome open · In progress = acted · Done = resolved or no effect.
     ===================================================================== */
  const NA = (P.NA = P.NA || {});
  D.naState = D.naState || {}; // manual outcome overrides and worklist-only actions: id → { out, manual, at }
  const addCfg = (id, group, label, value, type, o = {}) => { if (P.CFG[id]) return; P.CFG[id] = Object.assign({ id, group, label, value, type, owner: 'Sales ops (central)', illustrative: true, effective: 'W46', history: [{ value, week: 'W46', reason: 'Initial value (illustrative)', by: 'System', at: '1 Nov' }] }, o); };
  addCfg('na_complaint_h', 'Needs attention', 'Complaint needs the Manager after open for (hours)', 48, 'num', { unit: 'h' });
  addCfg('na_complaint_crit_h', 'Needs attention', 'Complaint becomes critical (Manager escalates) after (hours)', 96, 'num', { unit: 'h', unconfirmed: true, note: 'Escalation window not confirmed by client' });
  addCfg('na_cancel_high', 'Needs attention', 'Cancellation is high priority from (₹)', 4000, 'num', { unit: '₹', note: 'Same value as the large-cancellation alert rule' });
  addCfg('na_winback_h', 'Needs attention', 'Win-back call due within (hours) of a large cancellation', 24, 'num', { unit: 'h', unconfirmed: true, note: 'Recovery deadline not confirmed by client' });
  addCfg('na_sla_warn_pct', 'Needs attention', 'Medium priority when this share of an SLA window is left', 0.25, 'pct', { note: 'Illustrative' });
  addCfg('na_cancel_days', 'Needs attention', 'Cancellations not won back: look back (days)', 3, 'num', { unit: 'days' });
  addCfg('na_hv_lifetime', 'Needs attention', 'High-value customer: lifetime GMV from (₹)', 100000, 'num', { unit: '₹', unconfirmed: true, note: 'High-value definition not confirmed by client' });
  addCfg('na_hv_gap_days', 'Needs attention', 'High-value customer going inactive: no order for (days)', 30, 'num', { unit: 'days', unconfirmed: true, note: 'Ends at the inactive threshold' });
  // Page filters: geography only (cluster · city · dark store), the same as the Command Centre.
  P.PAGE_F.actions = [];
  if (P.S.pf.actions) ['asev', 'astatus', 'atype', 'cohort'].forEach((k) => { delete P.S.pf.actions[k]; });

  const KIND = {
    nci: { tab: 'spocs', l: 'SEs not checked in', many: 'SEs not checked in', icon: 'clock', rank: 1 },
    missed: { tab: 'beat', l: 'Missed priority visits', many: 'SEs missed priority visits', icon: 'route', rank: 2 },
    idle: { tab: 'spocs', l: 'Idle or no activity', many: 'SEs idle or without activity', icon: 'clock', rank: 4 },
    unpub: { tab: 'beat', l: 'Beat plan not published', many: 'beat plans not published', icon: 'route', rank: 5 },
    late: { tab: 'spocs', l: 'Late check-in', many: 'late check-ins', icon: 'clock', rank: 6 },
    noack: { tab: 'beat', l: 'Beat plan not acknowledged', many: 'beat plans not acknowledged', icon: 'route', rank: 7 },
    behind: { tab: 'spocs', l: 'Behind pace 3 of 4 weeks', many: 'SEs behind pace 3 of 4 weeks', icon: 'chart', rank: 8 },
    short: { tab: 'spocs', l: 'Many short visits', many: 'SEs with many short visits', icon: 'eye', rank: 9 },
    gps: { tab: 'spocs', l: 'GPS update stale', many: 'SEs with stale GPS', icon: 'pin', rank: 10 },
    followup: { tab: 'spocs', l: 'Follow-up task', many: 'follow-up tasks', icon: 'check', rank: 30 },
    commit: { tab: 'spocs', l: 'Missed commitment', many: 'missed commitments (overdue tasks and promised follow-ups)', icon: 'clock', rank: 3 },
    behindgrp: { tab: 'spocs', lane: 'sug', l: 'SEs behind pace (grouped)', many: 'SEs behind pace', icon: 'chart', rank: 60 },
    evidgrp: { tab: 'spocs', lane: 'sug', l: 'Evidence review queue (grouped)', many: 'calls and visits to review', icon: 'eye', rank: 61 },
    custfu: { tab: 'customers', l: 'Critical follow-up', many: 'overdue follow-ups with priority customers', icon: 'clock', rank: 3 },
    nudgeesc: { tab: 'spocs', l: 'Escalated nudge not acknowledged', many: 'escalated nudges not acknowledged', icon: 'send', rank: 2 },
    evidence: { tab: 'spocs', l: 'Visit evidence to review', many: 'calls and visits with flags to review', icon: 'eye', rank: 11 },
    sysnudge: { tab: 'spocs', lane: 'sug', l: 'Suggested nudge (rule)', many: 'rule-suggested nudges ready to send', icon: 'send', rank: 40 },
    complaint: { tab: 'orders', l: 'Complaints open past 48 h', many: 'complaints unresolved', icon: 'alert', rank: 0 },
    cancel: { tab: 'orders', l: 'Cancellation not won back', many: 'cancellations not won back', icon: 'refresh', rank: 3 },
    hvrisk: { tab: 'customers', l: 'High-value customer going inactive', many: 'high-value customers going inactive', icon: 'users', rank: 5 },
    closed: { tab: 'customers', l: 'Shop reported closed', many: 'shops reported closed', icon: 'store', rank: 6 },
    issue: { tab: 'approvals', l: 'Safety & field incidents reported', many: 'field issues and escalations', icon: 'flag', rank: 0 },
    cci: { tab: 'approvals', l: 'Can’t check in', many: 'can’t-check-in requests', icon: 'clock', rank: 1 },
    achk: { tab: 'spocs', l: 'Check-in check failed', many: 'failed check-in checks', icon: 'eye', rank: 2 }, /* 10 Dec user (item 4): T-shirt, random selfie and liveness checks (3 Dec, Gopala) */
    leave: { tab: 'approvals', l: 'Leave request', many: 'leave requests', icon: 'calendar', rank: 2 },
    return: { tab: 'orders', l: 'Return approval', many: 'return approvals', icon: 'receipt', rank: 3 },
    kyc: { tab: 'approvals', l: 'New shop request', many: 'new-shop requests', icon: 'store', rank: 4 },
    reassign: { tab: 'approvals', l: 'Reassignment request', many: 'reassignment requests', icon: 'swap', rank: 4 },
    beatchange: { tab: 'beat', l: 'Beat change request', many: 'beat change requests', icon: 'route', rank: 4 },
    loc: { tab: 'approvals', l: 'Location fix', many: 'location fixes and data corrections', icon: 'pin', rank: 5 },
    visitreq: { tab: 'approvals', l: 'Visit or order request', many: 'visit and order requests', icon: 'check', rank: 6 },
    disc: { tab: 'spocs', l: 'SE discrepancy', many: 'SE discrepancies', icon: 'flag', rank: 5 },
    vver: { tab: 'spocs', l: 'Visit verification', many: 'visits to verify', icon: 'pin', rank: 6 },
    coverage: { tab: 'spocs', l: 'Visits need cover', many: 'SEs whose planned visits need cover', icon: 'swap', rank: 1 },
    // Client, 12 Nov: escalation rules and daily-discipline norms
    absent3: { tab: 'spocs', l: 'No check-in for 3+ days', many: 'SEs absent 3+ days without informing', icon: 'alert', rank: 0 },
    behind15: { tab: 'spocs', l: 'Far behind target by the 15th', many: 'SEs on course for under half their target by the 15th', icon: 'chart', rank: 1 },
    burst: { tab: 'orders', l: 'Order burst (possible fraud)', many: 'order bursts to check', icon: 'flag', rank: 0 },
    cancels: { tab: 'orders', l: 'Repeated cancellations', many: 'SEs with repeated cancellations', icon: 'refresh', rank: 2 },
    lowvisits: { tab: 'spocs', l: 'Under 15 visits a day', many: 'SEs averaging under 15 visits a day', icon: 'route', rank: 7 },
    pool: { tab: 'customers', l: 'Customers without an SE', many: 'stores with customers waiting for an owner', icon: 'users', rank: 4 },
    // Client, 13 Nov: the system acts first; only what is unresolved or over a threshold reaches the CM
    idle4: { tab: 'spocs', l: 'Not visiting for 4 h', many: 'SEs not visiting after the system nudge', icon: 'clock', rank: 0 },
    retse: { tab: 'orders', l: 'High return rate', many: 'SEs with a return rate over the threshold', icon: 'refresh', rank: 2 },
    pipflag: { tab: 'spocs', l: 'Below target: first flag', many: 'SEs below target for 2+ weeks', icon: 'chart', rank: 3 },
    pipact: { tab: 'spocs', l: 'Performance plan decision', many: 'SEs below target for a month', icon: 'flag', rank: 1 },
    lapse: { tab: 'spocs', l: 'Customers lapsing, SE not visiting', many: 'SEs whose customers are lapsing without visits', icon: 'users', rank: 3 },
    tcall: { tab: 'spocs', l: 'Far behind today’s target', many: 'SEs to call about today’s target', icon: 'phone', rank: 2 },
    twa: { tab: 'spocs', l: 'Behind today’s target', many: 'SEs to message about today’s target', icon: 'send', rank: 5 },
    tgrp: { tab: 'spocs', l: 'Team behind today’s target', many: 'team messages', icon: 'users', rank: 6 },
  };
  Object.values(KIND).forEach((k) => { k.lane = k.lane || 'act'; });
  NA.KIND = KIND;
  NA.meta = (it) => KIND[it.k] || { tab: it.tab, lane: 'sug', l: it.title, many: it.title, icon: 'sparkle', rank: 50, ai: true };
  const fin = (o) => o === 'resolved' || o === 'noeffect';
  NA.fin = fin;
  const OUT_L = { open: ['Open', 'crit'], acted: ['Acted', 'info'], resolved: ['Resolved', 'pos'], noeffect: ['No effect', ''] };
  const outOf = (id, base) => { const ns = D.naState[id]; if (!ns) return base; if (ns.manual) return ns.out; if (fin(base)) return base; return ns.out; };
  const bA = (l, act, args, cls) => ({ l, act, args: args || {}, cls });
  const bH = (l, href) => ({ l, href });
  const strip = (h) => String(h || '').replace(/<[^>]+>/g, '');
  const ageOfTxt = (t) => { const m = /(\d+)\s*d/.exec(t || ''); return m ? +m[1] * 1440 : /h/.test(t || '') ? (parseInt(t, 10) || 1) * 60 : 30; };
  const isClosed = (m) => !!(m.shopStatus && /Closed/.test(m.shopStatus.s));

  // Needs attention v2 — areas, issue categories, priority (Critical/High/Medium/Low) and Manager responsibility.
  // Every case has ONE home area and category; "Approvals & requests" is a cross-cutting view over formal decisions (no double counting).
  // Needs attention v11: four business categories (area) → issue types (cat). Every case has exactly one of each.
  const AREAS = [['team', 'SE & Team', 'users'], ['field', 'Beat Plans & Field', 'route'], ['cust', 'Customers', 'wrench'], ['orders', 'Orders & Service', 'receipt']];
  const CATS = [
    { id: 'escal', area: 'team', l: 'Escalations', cta: 'Call' },
    { id: 'behindtoday', area: 'team', l: 'Behind today’s target', cta: 'Call' },
    { id: 'perfplan', area: 'team', l: 'Below target (weeks)', cta: 'Flag for PIP' },
    { id: 'lapse', area: 'team', l: 'Lapsing customers (SE not visiting)', cta: 'Nudge SE' },
    { id: 'attendance', area: 'team', l: 'Attendance & Check-in', cta: 'Call' },
    { id: 'hygiene', area: 'team', l: 'Daily discipline (visits)', cta: 'Nudge' },
    { id: 'leave', area: 'team', l: 'Leave & Availability', cta: 'Review' },
    { id: 'inactivity', area: 'team', l: 'Extended Inactivity', cta: 'Call' },
    { id: 'nudgetask', area: 'team', l: 'Nudge & Task Follow-ups', cta: 'Nudge' },
    { id: 'discrep', area: 'team', l: 'SE Discrepancies', cta: 'Review' },
    { id: 'coverage', area: 'field', l: 'Coverage Reassignment', cta: 'Reassign' },
    { id: 'missed', area: 'field', l: 'Missed Priority Visits', cta: 'Review' },
    { id: 'beatchange', area: 'field', l: 'Beat Change Requests', cta: 'Review' },
    { id: 'safety', area: 'field', l: 'Field Safety & Incidents', cta: 'Review' },
    { id: 'visitver', area: 'field', l: 'Visit Verification Exceptions', cta: 'Verify' },
    { id: 'complaints', area: 'cust', l: 'Complaints & Escalations', cta: 'Review' },
    { id: 'ownership', area: 'cust', l: 'Ownership & Reassignment', cta: 'Assign' },
    { id: 'custverify', area: 'cust', l: 'Customer Verification', cta: 'Verify' },
    { id: 'critfu', area: 'cust', l: 'Critical Follow-ups', cta: 'Assign' },
    { id: 'prioritycov', area: 'cust', l: 'Priority Customer Coverage', nodata: 1, cta: 'Review' },
    { id: 'cancel', area: 'orders', l: 'Cancellation Exceptions', cta: 'Review' },
    { id: 'delivery', area: 'orders', l: 'Delivery & Fulfilment', cta: 'Review' },
    { id: 'pricing', area: 'orders', l: 'Pricing', cta: 'Review' },
    { id: 'returns', area: 'orders', l: 'Returns & Disputes', cta: 'Review' },
    { id: 'attribution', area: 'orders', l: 'Order Attribution', nodata: 1, cta: 'Review' },
    { id: 'perf', area: 'team', hide: 1, l: 'Performance & productivity', cta: 'Open Team', href: '#/team?view=all' },
    { id: 'custcov', area: 'cust', hide: 1, l: 'Customer coverage', cta: 'Open Customers' },
  ];
  CATS.forEach((c) => { c.ex = c.ex || ''; });
  const CAT_BY = Object.fromEntries(CATS.map((c) => [c.id, c])); const CAT_RANK = Object.fromEntries(CATS.map((c, i) => [c.id, i]));
  CAT_BY.suggest = { id: 'suggest', area: 'all', l: 'System suggestions', ex: 'Optional, evidence-backed suggestions. Nothing changes until you apply them.', cta: 'Review suggestions' };
  const PRI = { critical: ['Critical', 0], high: ['High', 1], medium: ['Medium', 2], low: ['Low', 3] };
  // Responsibility = who acts now. Status = workflow state. They are independent.
  const RESP = { mine: 'Needs my action', other: 'Someone else', sug: 'System suggested' };
  const WF = { open: 'Open', progress: 'In progress', awaiting: 'Awaiting response', resolved: 'Resolved' };
  const STAT = (i) => WF[i.wf] || 'Open';
  NA.CATS = CATS; NA.CAT_BY = CAT_BY; NA.CAT_RANK = CAT_RANK; NA.AREAS = AREAS; NA.PRI = PRI; NA.RESP = RESP; NA.STAT = STAT; NA.WF = WF;
  const fmtL = (m) => (m >= 0 ? 'due in ' + P.age(m) : 'overdue ' + P.age(-m));
  // SLA bands from settings: overdue → High; inside the warning share of the window → Medium; otherwise Low.
  const slaBand = (left, win) => (left < 0 ? 'high' : left < win * P.cfg('na_sla_warn_pct') ? 'medium' : 'low');
  // Leave priority and due date from the leave START date (not from when it was requested).
  const leaveTiming = (when) => {
    const w = String(when || ''); const end = 20 * 60 - D.nowMin;
    if (/Today/.test(w)) return { pri: 'high', due: 'due now' };
    if (/Tomorrow/.test(w)) return { pri: 'medium', due: end > 0 ? 'due by end of day' : 'due now' };
    return { pri: 'low', due: 'due the day before ' + w };
  };
  // Rules use existing thresholds and settings; nothing here is an AI score.
  const classify = (o) => {
    const k = o.k; const ag = o.ageMin || 0; const win = P.cfg('approval_sla_h') * 60; const left = win - ag;
    const se = o.se && D.seById[o.se]; const seName = se ? se.name : 'SE';
    let cat, pri = 'low', resp = 'mine', role = 'Review', why = '', owner = 'You', appr = false, due = '', wf = null, dec = false;
    const asked = /Info|Needs info|Asked|Forward/.test(o.sst || '');
    if (o.lane === 'sug') { cat = { 'ai-r-replan': 'missed', 'ai-r-missed': 'missed', 'ai-r-pitch': 'perf', 'ai-r-gate': 'perf', 'ai-r-pool': 'ownership', 'ai-r-wb': 'custcov', 'ai-r-reorder': 'custcov', sysnudge: 'nudgetask', behindgrp: 'perf', evidgrp: 'perf' }[k] || 'perf'; pri = 'low'; resp = 'sug'; role = 'Review & apply'; why = o.why || (k === 'sysnudge' ? 'A nudge rule fired; review before it is sent' : 'Evidence-backed suggestion'); owner = 'System'; }
    else switch (k) {
      case 'nci': cat = 'attendance'; pri = o.hiToday ? 'high' : 'medium'; role = 'Contact'; due = (() => { const [h, m] = String(P.cfg('reporting_time') || '08:00').split(':').map(Number); const late = D.nowMin - (h * 60 + m); return late > 0 ? 'overdue ' + P.age(late) : ''; })(); why = `No check-in after the ${P.cfg('reporting_time')} reporting time` + (o.hiToday ? '; priority visits planned today' : '; visits planned today'); break;
      case 'late': cat = 'attendance'; resp = 'other'; owner = seName; role = 'Monitor'; why = 'Checked in after the reporting time'; break;
      case 'achk': cat = 'attendance'; pri = o.ck === 'tshirt' ? 'high' : 'medium'; role = 'Contact'; why = o.ck === 'tshirt' ? 'No Partnr T-shirt in the check-in selfie, so the day can’t start' : o.ck === 'selfie' ? 'Missed a random selfie check between 2 and 4 PM' : 'The selfie didn’t pass the liveness check'; break;
      case 'cci': cat = 'exceptions'; appr = true; dec = true; pri = slaBand(left, win); role = 'Decide'; why = 'Could not check in — accept the day or flag it'; due = fmtL(left); break;
      case 'leave': { const t = leaveTiming(o.when); cat = 'attendance'; appr = true; dec = true; pri = t.pri; due = t.due; role = 'Decide'; why = `Starts ${o.when} · ${o.reason || ''}`; break; }
      case 'idle': { const esc = (o.since || 0) >= P.cfg('no_work_escalate_h') * 60; cat = 'inactivity'; pri = esc ? 'high' : 'low'; resp = esc ? 'mine' : 'other'; owner = esc ? 'You' : seName; role = esc ? 'Contact' : 'Monitor'; why = esc ? `No work for ${P.age(o.since)}, past the ${P.cfg('no_work_escalate_h')} h escalation threshold` : `Idle ${P.age(o.since || 0)}, below the ${P.cfg('no_work_escalate_h')} h escalation threshold`; break; }
      case 'gps': cat = 'inactivity'; resp = 'other'; owner = seName; role = 'Monitor'; why = 'GPS not updated for 30+ min while on duty'; break;
      case 'missed': cat = 'missed'; pri = o.hiToday ? 'high' : 'medium'; role = 'Review'; why = 'Priority visit slot passed without a check-in' + (o.hiToday ? '; more priority visits still planned today' : ''); break;
      case 'disc': cat = 'discrep'; pri = o.dueToday ? 'high' : 'medium'; role = 'Review'; why = o.why0; due = o.dueTxt; break;
      case 'vver': cat = 'visitver'; pri = 'medium'; role = 'Verify'; why = o.why0; break;
      case 'coverage': cat = 'coverage'; pri = o.hiLeft ? 'high' : 'medium'; role = 'Reassign'; why = o.why0; due = 'due today'; break;
      case 'pool': cat = 'ownership'; pri = o.hiPot ? 'medium' : 'low'; role = 'Assign'; why = o.why0; break;
      case 'unpub': cat = 'beatplan'; appr = true; pri = 'high'; role = 'Publish'; why = 'Plan not published — today’s visits are blocked'; due = 'due now'; break;
      case 'beatchange': cat = 'beatplan'; appr = true; dec = true; pri = 'high'; role = 'Decide'; why = 'Plan needs changes before today’s visits'; due = 'due now'; break;
      case 'noack': cat = 'beatplan'; resp = 'other'; owner = seName; role = 'Monitor'; why = 'Published plan not yet acknowledged'; wf = 'awaiting'; break;
      case 'visitreq': cat = /cancel/i.test(o.kind2 || '') ? 'orders' : /Prospect|Location/.test(o.kind2 || '') ? 'verify' : 'exceptions'; appr = true; dec = true; pri = slaBand(left, win); role = o.decision === 'VP' ? 'Forward' : 'Decide'; why = o.detail || o.kind2 || 'Request awaiting decision'; due = fmtL(left); break;
      case 'short': cat = 'perf'; resp = 'other'; owner = seName; role = 'Monitor'; why = 'Several visits under the short-visit threshold (coached from Team)'; break;
      case 'nudgeesc': cat = 'nudgetask'; pri = o.resent ? 'high' : 'medium'; role = 'Follow up'; why = 'High-priority nudge unacknowledged for over 60 min (escalation rule)'; wf = 'awaiting'; break;
      case 'commit': cat = 'nudgetask'; pri = 'medium'; resp = 'other'; owner = seName; role = 'Monitor'; why = 'Task you assigned is overdue with the SE'; due = 'overdue'; wf = 'awaiting'; break;
      case 'followup': cat = 'nudgetask'; resp = 'other'; owner = seName; role = 'Monitor'; why = 'Task with the SE, not yet due'; due = o.due ? 'due ' + o.due.toLowerCase() : ''; wf = 'progress'; break;
      case 'custfu': cat = 'critfu'; resp = 'other'; owner = seName; role = 'Monitor'; why = 'SE’s promised follow-up is overdue; assign a task if it slips further'; break;
      case 'complaint': { const crit = ag >= P.cfg('na_complaint_crit_h') * 60; cat = 'complaints'; pri = crit && o.csev === 'High' ? 'critical' : crit || o.csev === 'High' ? 'high' : 'medium'; const mineC = crit || o.owner === D.manager.name; resp = mineC ? 'mine' : 'other'; owner = mineC ? 'You' : o.owner || 'Support'; role = mineC ? 'Escalate' : 'Monitor'; why = `Open ${Math.round(ag / 60)} h, past the ${P.cfg(crit ? 'na_complaint_crit_h' : 'na_complaint_h')} h ${crit ? 'escalation' : 'resolution'} window`; wf = o.cstatus === 'In progress' ? 'progress' : null; break; }
      case 'issue': { const big = o.itype === 'Safety' || o.itype === 'Suspicious'; cat = o.itype === 'Delivery' ? 'orders' : o.itype === 'Pricing' ? 'pricing' : o.itype === 'Quality' ? 'orders' : 'safety'; pri = o.itype === 'Safety' ? 'critical' : big ? 'high' : 'low'; resp = big ? 'mine' : 'other'; owner = big ? 'You' : 'Operations'; role = big ? 'Escalate' : 'Monitor'; why = `${o.itype} issue reported by ${seName}`; if (o.istatus === 'Seen') wf = 'progress'; if (o.istatus === 'Escalated') { wf = 'awaiting'; resp = 'other'; owner = o.escTo || 'VP'; role = 'Monitor'; } break; }
      case 'cancel': { const big = (o.amount || 0) >= P.cfg('na_cancel_high'); const wwin = P.cfg('na_winback_h') * 60; const wl = wwin - ag; cat = 'orders'; const late = big && wl < 0;
        pri = late ? 'high' : big ? slaBand(wl, wwin) : 'low'; resp = late ? 'mine' : 'other'; owner = late ? 'You' : seName; role = late ? 'Assign' : 'Monitor'; why = `Cancelled order of ${P.inr(o.amount || 0, { full: 1 })}; ${late ? 'win-back deadline passed without a call' : 'SE to make the win-back call'}`; due = big ? (wl < 0 ? 'win-back overdue ' + P.age(-wl) : 'win-back due in ' + P.age(wl)) : ''; wf = late ? null : 'progress'; break; }
      case 'return': cat = 'orders'; appr = true; dec = true; pri = slaBand(left, win); role = 'Decide'; why = o.detail || 'Return awaiting approval'; due = fmtL(left); break;
      case 'reassign': cat = 'ownership'; appr = true; dec = true; pri = slaBand(left, win); role = o.decision === 'VP' ? 'Forward' : 'Decide'; why = 'Customer transfer awaiting decision'; due = fmtL(left); break;
      case 'kyc': cat = 'verify'; resp = 'other'; owner = 'KYC review'; role = 'Monitor'; why = 'KYC in the review pipeline (approver not confirmed)'; wf = asked ? 'awaiting' : 'progress'; break;
      case 'loc': cat = 'verify'; appr = true; dec = true; pri = slaBand(left, win); role = 'Decide'; why = 'Location fix submitted by the SE'; due = fmtL(left); break;
      case 'closed': cat = 'verify'; pri = 'medium'; role = 'Verify'; why = 'Shop reported closed on repeated visits'; break;
      case 'absent3': cat = 'escal'; pri = 'high'; role = 'Call'; why = o.why0; due = 'today'; break;
      case 'behind15': cat = 'escal'; pri = o.dayOK ? 'high' : 'medium'; role = 'Call'; why = o.why0; due = o.dayOK ? 'past the 15th' : 'before the 15th'; break;
      case 'burst': cat = 'escal'; pri = 'critical'; role = 'Review'; why = o.why0; due = 'today'; break;
      case 'cancels': cat = 'cancel'; pri = 'medium'; role = 'Review'; why = o.why0; break;
      case 'lowvisits': cat = 'hygiene'; pri = 'medium'; role = 'Nudge'; why = o.why0; break;
      // Client, 13 Nov: system-first escalations (o.sys = what the system already tried)
      case 'idle4': cat = 'escal'; pri = 'high'; role = 'Call'; why = o.why0; due = 'due now'; break;
      case 'retse': cat = 'escal'; pri = 'medium'; role = 'Call'; why = o.why0; break;
      case 'pipact': cat = 'perfplan'; pri = 'high'; role = 'Decide'; why = o.why0; break;
      case 'pipflag': cat = 'perfplan'; pri = 'medium'; role = 'Call'; why = o.why0; break;
      case 'lapse': cat = 'lapse'; pri = 'medium'; role = 'Nudge'; why = o.why0; break;
      case 'tcall': cat = 'behindtoday'; pri = 'high'; role = 'Call'; why = o.why0; due = 'due today'; break;
      case 'twa': cat = 'behindtoday'; pri = 'medium'; role = 'WhatsApp'; why = o.why0; due = 'due today'; break;
      case 'tgrp': cat = 'behindtoday'; pri = 'low'; role = 'Send'; why = o.why0; due = 'due today'; break;
      case 'hvrisk': cat = 'custcov'; resp = 'other'; owner = seName; role = 'Monitor'; why = `No order for ${o.gap || '30+'} days and nothing planned; owning SE to cover`; break;
      default: cat = 'perf';
    }
    if (o.decision === 'Unconfirmed' && o.out === 'open') { resp = 'other'; owner = 'Approver not confirmed'; role = 'Monitor'; dec = false; wf = 'awaiting'; why = (why ? why + ' · ' : '') + 'who approves this is not confirmed'; }
    // after the Manager acts, someone else responds next
    if (o.out === 'acted' && resp === 'mine') { resp = 'other'; owner = k === 'complaint' || k === 'issue' ? 'Operations' : seName; role = 'Monitor'; wf = wf || (asked || dec || k === 'nudgeesc' ? 'awaiting' : 'progress'); }
    if (asked && !fin(o.out)) wf = 'awaiting';
    if (k === 'reassign' && /VP/.test(o.sst || '') && !fin(o.out)) { resp = 'other'; owner = 'VP'; role = 'Monitor'; wf = 'awaiting'; } // CM suggested, VP approves
    // v11 issue types: one business category + one issue type per case
    cat = { leave: 'leave', exceptions: /Short visit/i.test(o.kind2 || '') ? 'visitver' : k === 'cci' ? 'attendance' : 'beatchange', verify: 'custverify', orders: k === 'return' || o.itype === 'Quality' ? 'returns' : o.itype === 'Delivery' ? 'delivery' : 'cancel' }[cat] || cat;
    if (k === 'leave') cat = 'leave';
    o.cat = cat; o.area = CAT_BY[cat] ? CAT_BY[cat].area : 'team'; o.appr = appr; o.dec = dec && o.out === 'open'; o.pri = pri; o.resp = resp; o.role = role; o.why = why; o.owner = owner; o.due = due;
    o.wf = fin(o.out) ? 'resolved' : wf || (o.out === 'acted' ? 'progress' : 'open');
    o.crit = pri === 'critical'; o.overdue = /overdue/.test(due);
    return o;
  };
  const real = (i) => i.resp !== 'sug';
  const unres = (i) => !fin(i.out);
  NA.real = real; NA.unres = unres;
  // Needs my action = the Manager acts now on an unresolved case (whatever its workflow status)
  NA.isMine = (i) => real(i) && unres(i) && i.resp === 'mine';
  // Category summary: open (unresolved), critical/high, needs my action; ranked by critical, high, my actions.
  NA.cats = (items) => Object.entries(P.groupBy(items, (i) => (i.resp === 'sug' ? 'suggest' : i.cat))).map(([id, l]) => { const c = CAT_BY[id] || { id, l: id }; const crit = l.filter((i) => i.pri === 'critical').length, high = l.filter((i) => i.pri === 'high').length, mine = l.filter(NA.isMine).length; return Object.assign({}, c, { n: l.length, crit, high, mine, list: l, score: crit * 100 + mine * 10 + high * 2 + Math.min(l.length, 50) * 0.1 - (id === 'suggest' ? 1e6 : 0) }); })
    .sort((a, b) => b.score - a.score);

  // Shared definitions (also used by the Command Centre tiles)
  const planIdx = () => {
    const bv = {}; Object.values(D.beats).forEach((b) => b.visits.forEach((v) => { if (!bv[v.mech] || v.status !== 'missed') bv[v.mech] = v; }));
    const tk = {}; D.tasks.forEach((t) => { if (t.mech && t.status !== 'Done') (tk[t.mech] = tk[t.mech] || []).push(t); });
    const cmp = new Set(D.complaints.filter((c) => c.status !== 'Resolved').map((c) => c.mech));
    const its = new Set(D.interactions.map((i) => i.mech));
    return { bv, tk, cmp, its };
  };
  // Coverage, same rule as Customers & Opportunities: blocked · overdue · planned · actioned · notplanned
  const coverage = (m, X) => {
    const bv = X.bv[m.id]; const tk = X.tk[m.id] || [];
    if (!m.se) return 'notplanned';
    if (X.cmp.has(m.id)) return 'blocked';
    if ((bv && bv.status === 'missed') || (m.followUp && /Overdue/.test(m.followUp.due)) || tk.some((t) => /Overdue/.test(t.due))) return 'overdue';
    if (bv && (bv.status === 'planned' || bv.status === 'inprogress')) return 'planned';
    if (tk.length || m.followUp) return 'planned';
    if ((bv && bv.status === 'done') || X.its.has(m.id)) return 'actioned';
    return 'notplanned';
  };
  // Reorder due: gap since last order beyond reorder_factor × usual cycle, before decline_factor; settings from Customers & Opportunities.
  NA.reorders = (f) => {
    const rf = +(P.cfg('reorder_factor') || 1.2), df = +(P.cfg('decline_factor') || 2.5), minO = +(P.cfg('reorder_min_orders') || 2), ia = +P.cfg('inactive_days');
    const X = planIdx();
    const due = D.mechanics.filter((m) => {
      if (!P.geoOK(m, f || P.S.f) || isClosed(m) || m.lastOrderDays == null || m.lastOrderDays > ia || !(m.orders90 >= minO)) return false;
      const cyc = Math.max(3, Math.round(90 / m.orders90)); return m.lastOrderDays > cyc * rf && m.lastOrderDays <= cyc * df;
    });
    return { due, unplanned: due.filter((m) => coverage(m, X) === 'notplanned') };
  };
  NA.hv = (all) => { const lt = +P.cfg('na_hv_lifetime'), gap = +P.cfg('na_hv_gap_days'), ia = +P.cfg('inactive_days'); return D.mechanics.filter((m) => m.se && (all || P.geoOK(m)) && !isClosed(m) && m.gmvLife >= lt && m.lastOrderDays != null && m.lastOrderDays >= gap && m.lastOrderDays <= ia); };

  /* ---------- Client, 13 Nov: the system acts first ----------
     The system nudges an SE after idle_sys_h without a visit, sends the check-in reminder at reporting time + 15 min (10:30),
     and swaps a planned visit out of the beat when the customer self-orders. None of that is a CM case: it is summarised in one
     quiet "Handled by the system today" line. Only what is still unresolved after the system tried (or over a threshold) is a case,
     and the case says what the system already tried (o.sys). */
  addCfg('na_lapse_min', 'Needs attention', 'SE flagged when this many of their customers are lapsing without a visit', 6, 'num', { note: 'Client, 13 Nov: framed as SE performance' });
  addCfg('na_lapse_visit_days', 'Needs attention', 'Lapsing customer: no SE visit for (days)', 30, 'num', { unit: 'days' });
  const toMin = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
  const tm = (n) => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(Math.round(n % 60)).padStart(2, '0');
  const fn = (s) => String(s.name || '').split(' ')[0];
  const onDuty = (s) => (s.att.status === 'in' || s.att.status === 'late') && !s.att.out;
  // demo data: two idle SEs get a realistic gap since their last visit (one past the CM line, one only nudged by the system)
  const seedIdle = () => {
    if (D._idleSeed) return; D._idleSeed = 1;
    const idle = D.ses.filter((s) => s.att.status === 'in' && !s.isKaran && !s.att.out && s.act.status === 'idle');
    [265, 150].forEach((ago, i) => { const s = idle[i]; if (!s) return; s.lastVisit = tm(D.nowMin - ago); s.act.since = ago; });
  };
  NA.remindAt = () => toMin(P.cfg('reporting_time') || '10:30') + (+P.cfg('late_grace_min') || 0); /* 24 Nov: check-in cut-off 10:30 everywhere */
  NA.sysState = () => {
    seedIdle();
    const sysH = +P.cfg('idle_sys_h') || 2, cmH = +P.cfg('idle_cm_h') || 4; const rem = NA.remindAt();
    const idle = []; const log = [];
    D.ses.forEach((s) => {
      if (!onDuty(s) || s.act.status === 'visit' || s.act.status === 'done') return;
      const last = s.lastVisit ? toMin(s.lastVisit) : s.att.time ? toMin(s.att.time) : null; if (last == null) return;
      const no = D.nowMin - last; if (no < sysH * 60) return;
      const x = { se: s, last, no, at: last + sysH * 60, esc: no >= cmH * 60 }; idle.push(x);
      log.push({ t: x.at, se: s, what: `No visit for ${sysH} h · nudged on WhatsApp`, res: x.esc ? 'No visit since · passed to you' : 'Waiting for the next visit', esc: x.esc });
    });
    // check-in reminders at 10:30 (sent only if not checked in by then)
    const remind = D.ses.filter((s) => s.att.status === 'nci' || (s.att.time && toMin(s.att.time) > rem));
    remind.forEach((s) => log.push({ t: rem, se: s, what: 'Check-in reminder sent', res: s.att.time ? 'Checked in ' + s.att.time : 'Still not checked in · passed to you', esc: !s.att.time }));
    // customer self-ordered → that planned visit was replaced in the AI beat plan
    const swap = D.orders.filter((o) => o.daysAgo === 0 && o.source === 'Self-order' && o.se && D.seById[o.se] && D.beats[o.se] && D.beats[o.se].visits.some((v) => v.mech === o.mech));
    swap.forEach((o) => log.push({ t: toMin(o.time), se: D.seById[o.se], what: `${(D.mechById[o.mech] || {}).name || 'Customer'} self-ordered`, res: 'Visit replaced in the beat plan', esc: false }));
    // KPI and hygiene nudges the rules sent on their own (system_nudges = auto)
    const auto = P.cfg('system_nudges') === 'auto';
    const kpi = auto ? (D.nudgeSuggest || []).filter((x) => x.status === 'Suggested' && D.seById[x.se]) : [];
    kpi.forEach((x) => log.push({ t: D.nowMin - (x.ageMin || 0), se: D.seById[x.se], what: `Rule ${x.rule} nudge · ${x.flag}`, res: 'Sent on WhatsApp', esc: false, kpi: 1 }));
    const kpiBy = {}; kpi.forEach((x) => { kpiBy[x.se] = kpiBy[x.se] || x; });
    return { idle, remind, swap, kpi, kpiBy, log: log.sort((a, b) => b.t - a.t), nudges: idle.length + kpi.length, sysH, cmH, rem };
  };
  // Customers lapsing with the SE not visiting: not ordering (at risk: 18–44 days since the last order; inactive ones have already lapsed) and no SE visit for na_lapse_visit_days
  NA.lapsing = (s) => { const vd = +P.cfg('na_lapse_visit_days') || 30; return D.mechanics.filter((m) => m.se === s.id && !isClosed(m) && !m.pendingTransfer && m.life === 'atrisk' && (m.lastVisitDays == null || m.lastVisitDays >= vd)); };
  // Output vs target for the last completed week (orders, Partnr GMV, new + reactivated customers, ordering customers)
  const outWeek = (s) => { const w = s.p.lweek || {}; const k = (D.periodDays && D.periodDays.lweek) / D.monthDays || 0.28;
    const r = [w.orders / Math.max(1, s.target.orders * k), w.partnr / Math.max(1, w.ptgt || s.target.partnr * k), ((w.newc || 0) + (w.react || 0)) / Math.max(1, (s.target.newc + s.target.react) * k), (w.buyers || 0) / Math.max(1, s.target.orders * k * 0.85)];
    return P.sum(r, (x) => x) / r.length; };
  // Consecutive completed weeks under pip_pct. Uses the Team page's week rows when present, so both pages agree; otherwise a deterministic history from MTD pace.
  const hsh = (t) => { let h = 2166136261; for (const c of t) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return (h % 1000) / 1000; };
  NA.pipWeeks = (s) => {
    if (P.sePipWeeks) { try { return P.sePipWeeks(s); } catch (e) { /* fall through */ } }
    const line = +P.cfg('pip_pct') || 0.8; const a = []; for (let w = 5; w >= 2; w--) a.push(Math.max(0.3, s.pace + (hsh(s.id + ':w' + w) - 0.5) * 0.36)); a.push(outWeek(s));
    let n = 0; for (let i = a.length - 1; i >= 0 && a[i] < line; i--) n++; return n;
  };
  // All items, before the geography filter. Cached per render (cleared in P.html below).
  let CACHE = null;
  const P_html0 = P.html; P.html = () => { CACHE = null; return P_html0(); };
  NA.reset = () => { CACHE = null; };
  NA.all = () => {
    if (CACHE) return CACHE;
    const out = [];
    const push = (o) => { const m = KIND[o.k]; if (m) { o.tab = m.tab; o.lane = m.lane; } if (o.k === 'commit' && /^FU-/.test(o.id)) o.k = 'custfu'; o.out = outOf(o.id, o.base); if (D.naState[o.id] && D.naState[o.id].asked && !o.sst) o.sst = 'Info requested'; out.push(classify(o)); };
    const seN = (id) => (D.seById[id] || {}).name || '';
    // SEs · alert rules
    // Late check-ins, stale GPS, short visits and beat-plan acknowledgement are routine monitoring (Team, Calls & Visits); not Manager cases.
    // Client, 13 Nov: idle is handled by the system first (nudge after idle_sys_h); only the idle_cm_h rule below reaches the CM, so the old idle alerts are not cases.
    const AK = { nci: 'nci', missed: 'missed', behind: 'behind' };
    const behind = [];
    D.alerts.forEach((a) => {
      const k = AK[a.type]; if (!k) return; const se = D.seById[a.se];
      if (k === 'behind') { if (a.status !== 'Resolved') behind.push(a); return; }
      const last = (a.history[a.history.length - 1] || {}).note || '';
      const base = a.status === 'New' ? 'open' : a.status === 'Resolved' ? (/No action needed|False alert/.test(last) ? 'noeffect' : 'resolved') : 'acted';
      const btn = base !== 'open' ? null : k === 'missed' && se ? bA('Nudge', 'nudge', { se: se.id, text: 'You missed priority visits today. Please cover them first tomorrow.' }) : (k === 'nci' || k === 'idle') && se ? bA('Call', 'call', { se: se.id, alert: a.id }) : se ? bA('Nudge', 'nudge', { se: se.id, alert: a.id }) : bA('Review', 'drawer', { n: 'alert', id: a.id });
      push({ sys: k === 'nci' ? `Check-in reminder sent ${tm(NA.remindAt())} · still not checked in` : k === 'missed' ? 'AI beat plan re-planned the visit · priority still uncovered' : '', hiToday: !!(se && D.beats[se.id] && D.beats[se.id].visits.some((v) => v.prio === 'High' && v.status !== 'done')), since: se ? (se.act.status === 'idle' ? se.act.since : a.ageMin) : 0, id: a.id, k, title: (se ? se.name + ' · ' : '') + a.title.replace(/^\d+ /, ''), sub: [P.storeName(a.store), a.evidence].filter(Boolean).join(' · '), se: a.se, g: a, ageMin: a.ageMin, base, btn, crit: a.sev === 'critical', open: { n: 'alert', id: a.id } });
    });
    // Beat plans are generated and published automatically: no publish/approve cases. Attention is raised only when planned
    // visits lose their SE today (absent, or leave approved for today) and still need cover.
    // Client, 12 Nov: no one-day cover — an SE on leave keeps their customers and the AI beat plan spreads the visits over the remaining days. No coverage cases.
    [].forEach((se) => {
      const b = D.beats[se.id]; if (!b) return; const lv = (D.leaveReqs || []).find((x) => x.se === se.id && x.date === 'Today' && x.status === 'Approved');
      if (se.att.status !== 'absent' && !lv) return;
      const left = b.visits.filter((v) => v.status === 'planned' && !v.coveredBy); const id = 'CV-' + se.id; const done = D.naState[id] && D.naState[id].manual;
      if (!left.length && !done) return; const hi = left.filter((v) => v.prio === 'High').length;
      push({ id, k: 'coverage', hiLeft: hi, nLeft: left.length, why0: `${lv ? 'Leave approved for today (' + lv.kind.toLowerCase() + ')' : 'Marked absent today'} · ${left.length} planned visits have no SE${hi ? ` (${hi} priority)` : ''}`, title: `${se.name} · ${left.length} visits need cover`, sub: `${P.storeName(se.store)} · plan published automatically at 06:10`, se: se.id, g: se, ageMin: Math.max(1, D.nowMin - 8 * 60), base: left.length ? 'open' : 'resolved', btn: bA('Review coverage', 'na10Cov', { ids: id }), href: P.L.beat(se.id) });
    });
    /* ---------- Client, 12 Nov: escalation rules + daily discipline (visits) ---------- */
    { const tail = (a) => { let n = 0; for (let i = a.length - 1; i >= 0 && a[i] === 'A'; i--) n++; return n; };
      // demo: make sure the rule has one real-looking case (an SE who hasn't checked in today also missed the two days before)
      if (!D.ses.some((s) => tail(s.att30 || []) >= 3)) { const s0 = D.ses.find((s) => s.att.status === 'nci' && s.att30); if (s0) { s0.att30[27] = 'A'; s0.att30[28] = 'A'; } }
      const seen3 = new Set(); D.ses.forEach((se) => { const n = tail(se.att30 || []); if (n < (+P.cfg('esc_absent_days') || 3) || seen3.has(se.id)) return; seen3.add(se.id);
        push({ id: 'AB3-' + se.id, k: 'absent3', why0: `No check-in for ${n} days in a row and no leave recorded`, title: `${se.name} · absent ${n} days without informing`, sub: 'Escalation rule: 3+ days without check-in', se: se.id, g: se, ageMin: 60 * 24 * (n - 1), base: 'open', btn: bA('Call', 'call', { se: se.id }) }); });
      const dom = D.now.getDate(); const days = D.monthDays || 25; const elapsed = D.elapsedDays || dom;
      D.ses.forEach((se) => { const t = (se.target.gmv || 0), g = se.p.mtd.gmv || 0; if (!t) return; const pace = g / Math.max(1, t * elapsed / days); // under half the pace needed = on course for under half the target by the 15th
        if (pace < (+P.cfg('esc_mid_pct') || 0.5)) push({ id: 'B15-' + se.id, k: 'behind15', dayOK: dom >= 15, why0: `${P.pct(pace)} of the pace needed so far; on course for well under half the target by the 15th`, title: `${se.name} · ${P.pct(pace)} of target pace`, sub: 'Escalation rule: far behind target by the 15th', se: se.id, g: se, ageMin: 60, base: 'open', btn: bA('Call', 'call', { se: se.id }) }); });
      // order bursts (10+ orders inside 5 minutes) are already raised by the existing 'BU-' fraud rule — not repeated here
      // repeated cancellations (client, 13 Nov: a rate, not a count): cancelled ÷ all orders in the last 7 days above esc_cancel_pct, with a 3-order floor so one bad day can't trip it
      const all7 = P.groupBy(D.orders.filter((o) => o.se && o.daysAgo <= 6), (o) => o.se); const cP = +P.cfg('esc_cancel_pct') || 0.1;
      Object.entries(P.groupBy(D.orders.filter((o) => o.se && o.status === 'Cancelled' && o.daysAgo <= 6), (o) => o.se)).forEach(([sid, os]) => { const se = D.seById[sid]; const n = (all7[sid] || os).length, r = os.length / Math.max(1, n); if (!se || os.length < 3 || r <= cP) return;
        push({ id: 'CNX-' + sid, k: 'cancels', why0: `${Math.round(r * 100)}% of orders cancelled in the last 7 days (${os.length} of ${n})${os[0].cancelReason ? ` · e.g. ${os[0].cancelReason.toLowerCase()}` : ''}`, title: `${se.name} · ${Math.round(r * 100)}% cancellation rate this week`, sub: `Escalation rule: cancellation rate above ${Math.round(cP * 100)}% in a week`, se: sid, g: se, ageMin: 120, base: 'open', btn: bH('Review orders', '#/orders?se=' + sid) }); });
      // daily discipline: average completed visits per working day over the last 7 days (norm 15 minimum, 20 decent, 30 capacity) — one grouped case
      const low = D.ses.map((se) => { const a = (se.att30 || []).slice(-7); const wd = a.filter((x) => x === 'P' || x === 'L').length || 1; const v = (se.p.l7 && se.p.l7.visitsC) || 0; return { se, avg: v / wd }; }).filter((x) => x.avg > 0 && x.avg < (+P.cfg('min_visits_day') || 15)).sort((a, b) => a.avg - b.avg);
      const teamAvg = P.sum(low, (x) => x.avg) / Math.max(1, low.length); const most = low.length > D.ses.length / 2;
      if (low.length) push({ id: 'LOWV', k: 'lowvisits', why0: most ? `Team averages ${teamAvg.toFixed(1)} visits a day this week against the client norm of 15 minimum (20 decent, 30 capacity); ${low.length} of ${D.ses.length} SEs are under 15` : `${low.length} SEs average under 15 visits a day this week (norm: 15 minimum, 20 decent, 30 capacity); lowest ${low.slice(0, 2).map((x) => `${x.se.name.split(' ')[0]} ${x.avg.toFixed(1)}`).join(', ')}`, title: most ? `Team under the 15-visit daily norm (${teamAvg.toFixed(1)} a day)` : `${low.length} SEs under 15 visits a day`, sub: 'Daily discipline · grouped', se: low[0].se.id, g: low[0].se, ageMin: 30, base: 'open',
        btn: bA('Nudge all', 'modal', { n: 'nudge', ses: low.map((x) => x.se.id).join(','), text: 'You are averaging under 15 visits a day this week. Please plan for at least 15–20 visits from tomorrow.' }) });
    }
    /* ---------- Client, 13 Nov: system first, then the CM (each case says what the system already tried) ---------- */
    { const SY = NA.sysState(); const pct = (x) => P.pct(x); const has = new Set(out.filter((o) => o.k === 'absent3').map((o) => o.se));
      // Not visiting: system nudged at idle_sys_h; still no visit at idle_cm_h → the CM calls
      SY.idle.filter((x) => x.esc).forEach((x) => { const s = x.se; has.add(s.id);
        push({ id: 'ID4-' + s.id, k: 'idle4', title: `${s.name} · not visiting for ${Math.floor(x.no / 60)} h`, why0: `No visit since ${tm(x.last)}; nothing in the ${P.age(x.no - SY.sysH * 60)} since the system nudge`, sys: `System nudged ${tm(x.at)} · no visit since`, sub: `${P.storeName(s.store)} · last visit ${tm(x.last)}`, se: s.id, g: s, ageMin: Math.max(1, x.no - SY.cmH * 60), base: 'open', qa: 1,
          btn: bA('Call SE', 'call', { se: s.id }), btn2: bA('WhatsApp', 'modal', { n: 'nudge', ses: s.id, pri: 'High', text: `${fn(s)}, no visit logged since ${tm(x.last)}. Please start your next visit now and reply with where you are.` }) }); });
      // Returns: last 7 days, by GMV or by orders, above high_returns_se
      const rl = +P.cfg('high_returns_se') || 0.1;
      Object.entries(P.groupBy(D.orders.filter((o) => o.se && o.daysAgo <= 6 && D.seById[o.se]), (o) => o.se)).forEach(([sid, os]) => {
        const g = P.sum(os, (o) => o.amount), ret = os.filter((o) => /Return/.test(o.status)), rg = P.sum(ret, (o) => o.amount); const byG = g ? rg / g : 0, byN = ret.length / os.length;
        if (os.length < 10 || Math.max(byG, byN) <= rl) return; const s = D.seById[sid];
        push({ id: 'RT-' + sid, k: 'retse', title: `${s.name} · returns ${pct(Math.max(byG, byN))} this week`, why0: `${ret.length} of ${os.length} orders returned (${pct(byN)}), ${P.inr(rg)} of ${P.inr(g)} GMV (${pct(byG)}) in the last 7 days; the line is ${pct(rl)}`, sub: 'Return rate over the escalation line', se: sid, g: s, ageMin: 90, base: D.naState['RT-' + sid] ? D.naState['RT-' + sid].out : 'open', qa: 1,
          btn: bA('Call SE', 'call', { se: sid }), btn2: bA('Escalate', 'naEsc', { id: 'RT-' + sid }) }); });
      // Below target: under pip_pct for pip_flag_wk weeks = first flag; pip_act_wk+ weeks = performance plan decision (judged on output)
      const line = +P.cfg('pip_pct') || 0.8, fw = +P.cfg('pip_flag_wk') || 2, aw = +P.cfg('pip_act_wk') || 4;
      D.ses.forEach((s) => { if (s.band === 'new' || s.cohort === 'None') return; const n = NA.pipWeeks(s); if (n < fw) return; const act = n >= aw; const id = (act ? 'PIP-' : 'PF-') + s.id; const lw = outWeek(s);
        if (act) has.add(s.id);
        const flagged = act && D.pipFlags && D.pipFlags[s.id];
        push({ id, k: act ? 'pipact' : 'pipflag', title: act ? `${s.name} · under ${pct(line)} of target for ${n} weeks` : `${s.name} · under ${pct(line)} of target for ${n} weeks (first flag)`, why0: `Output under ${pct(line)} of the weekly target for ${n} completed weeks in a row; last week ${pct(lw)} (orders, Partnr GMV, new and ordering customers)`, sys: `System sent daily target nudges · still under ${pct(line)}`, sub: act ? 'Performance plan decision · over a month below the line' : `First flag · a plan decision is due after ${aw} weeks`, se: s.id, g: s, ageMin: (n - fw) * 7 * 1440 + 60, base: flagged ? 'acted' : D.naState[id] ? D.naState[id].out : 'open', qa: 1,
          btn: act ? bA('Flag for PIP', 'naPip', { id, se: s.id }) : bA('Call SE', 'call', { se: s.id }), btn2: act ? bA('Call SE', 'call', { se: s.id }) : bA('WhatsApp', 'modal', { n: 'nudge', ses: s.id, text: `${fn(s)}, you have been under ${pct(line)} of your weekly target for ${n} weeks. Let's agree a plan to close the gap this week.` }) }); });
      // Lapsing customers: SE not visiting AND customer not ordering → SE performance (Nudge SE · Suggest reassignment; nothing moves automatically)
      const lmin = +P.cfg('na_lapse_min') || 6, lvd = +P.cfg('na_lapse_visit_days') || 30;
      D.ses.forEach((s) => { const L = NA.lapsing(s); if (L.length < lmin) return; const top = L.slice().sort((a, b) => (b.orders90 - a.orders90) || (b.gmvLife - a.gmvLife)).slice(0, 2).map((m) => m.name);
        push({ id: 'LP-' + s.id, k: 'lapse', title: `${L.length} of ${fn(s)}’s customers are lapsing, no visit in ${lvd} days`, why0: `${L.length} customers not ordering and not visited for ${lvd}+ days · ${P.inr(P.sum(L, (m) => m.potVal))} monthly potential`, sys: 'AI beat plan kept them in rotation · not visited', sub: `${P.storeName(s.store)} · ${L.length} of ${(s.mechs || []).length} customers`, se: s.id, g: s, ageMin: 1440, base: D.naState['LP-' + s.id] ? D.naState['LP-' + s.id].out : 'open', qa: 1,
          btn: bA('Nudge SE', 'modal', { n: 'nudge', ses: s.id, text: `${fn(s)}, ${L.length} of your customers have not ordered or seen a visit in ${lvd} days. Please visit ${top.join(' and ')} first this week.`.slice(0, 160) }), btn2: bA('Suggest reassignment', 'modal', { n: 'reassignSuggest', se: s.id }) }); });
      // Behind today's target: bottom → Call SE · middle → WhatsApp (drafted) · most of the team behind → one group message. Capped, one case per SE.
      const on = D.ses.filter((s) => onDuty(s) && s.p.today && s.p.today.tgt > 0 && !has.has(s.id)).map((s) => ({ s, r: s.p.today.gmv / s.p.today.tgt })).sort((a, b) => a.r - b.r);
      const team = D.ses.filter(onDuty).length; const behind = on.filter((x) => x.r < 1);
      const bot = behind.filter((x) => x.r < 0.5), mid = behind.filter((x) => x.r >= 0.5 && x.r < line);
      const sysT = (s) => { const k = SY.kpiBy[s.id]; return k ? `System nudged ${tm(D.nowMin - (k.ageMin || 0))} (rule ${k.rule}) · still behind` : `Today’s target nudges sent by the system · still behind`; };
      const callT = bot.slice(0, 3), waT = mid.slice(0, 5);
      callT.forEach(({ s, r }) => push({ id: 'TC-' + s.id, k: 'tcall', title: `${s.name} · ${pct(r)} of today’s target`, why0: `${P.inr(s.p.today.gmv)} of ${P.inr(s.p.today.tgt)} expected by ${D.nowL}; bottom of the team today`, sys: sysT(s), sub: P.storeName(s.store), se: s.id, g: s, ageMin: 30, base: D.naState['TC-' + s.id] ? D.naState['TC-' + s.id].out : 'open', qa: 1,
        btn: bA('Call SE', 'call', { se: s.id }), btn2: bA('WhatsApp', 'modal', { n: 'nudge', ses: s.id, text: `${fn(s)}, you're at ${P.inr(s.p.today.gmv)} of today's ${P.inr(s.p.today.tgt)}. Let's talk about how to close the gap.` }) }));
      waT.forEach(({ s, r }) => push({ id: 'TW-' + s.id, k: 'twa', title: `${s.name} · ${pct(r)} of today’s target`, why0: `${P.inr(s.p.today.tgt - s.p.today.gmv)} short of the pace for ${D.nowL}`, sys: sysT(s), sub: P.storeName(s.store), se: s.id, g: s, ageMin: 30, base: D.naState['TW-' + s.id] ? D.naState['TW-' + s.id].out : 'open', qa: 1,
        btn: bA('WhatsApp', 'modal', { n: 'nudge', ses: s.id, text: `${fn(s)}, you're at ${P.inr(s.p.today.gmv)} of today's ${P.inr(s.p.today.tgt)}. ${P.inr(s.p.today.tgt - s.p.today.gmv)} to go. What's your plan to close it?`.slice(0, 160) }), btn2: bA('Call SE', 'call', { se: s.id }) }));
      const rest = behind.filter((x) => !callT.includes(x) && !waT.includes(x)); const most = behind.length > team / 2;
      if (rest.length && (most || bot.length + mid.length > callT.length + waT.length)) push({ id: 'TG-' + D.nowL, k: 'tgrp', title: most ? `${behind.length} of ${team} SEs behind today’s target` : `${rest.length} more SEs behind today’s target`, why0: most ? `Most of the team is under today’s pace; ${callT.length + waT.length} already have their own case, one group message covers the other ${rest.length}` : `${rest.length} SEs under today’s pace beyond the call and WhatsApp lists`, sys: 'System target nudges went out today · still behind', sub: 'Group message · one send', n: rest.length, g: null, ageMin: 20, base: D.naState['TG-' + D.nowL] ? D.naState['TG-' + D.nowL].out : 'open', qa: 1,
        btn: bA('Send to group', 'modal', { n: 'nudge', ses: rest.map((x) => x.s.id).join(','), text: `Team, we're behind today's target at ${D.nowL}. Two more orders each before close gets us there. Push Partnr on every visit.` }) });
    }
    // SEs · incentive/attendance/order-credit discrepancies the SE raised and the Manager owns (Incentives & Payouts)
    (D.discrepancies || []).forEach((x) => {
      const se = D.seById[x.se]; if (!se || x.owner !== D.manager.name || x.status === 'Resolved') return;
      push({ id: x.id, k: 'disc', dueToday: x.due === 'Today', dueTxt: x.due === 'Today' ? 'due today' : 'due ' + x.due, why0: `${x.claim} · claim ${P.inr(x.amount, { full: 1 })}`, title: `${se.name} · ${x.type}`, sub: x.evidence, se: x.se, g: se, ageMin: ageOfTxt(x.raised), base: x.status === 'Escalated' ? 'acted' : 'open', btn: bA('Review', 'drawer', { n: 'discrepancy', id: x.id }) });
    });
    // Field · today's visits pending review with GPS outside the shop radius (Calls & Visits review queue)
    // Client, 13 Nov: no GPS / photo proof of visits in v1 (evidence = start/end time + an optional form), so no GPS-radius review cases.
    [].forEach((x) => {
      if (x.day !== 0 || x.review !== 'Pending' || !(x.flags || []).includes('GPS outside shop radius') || !D.seById[x.se]) return; const m = D.mechById[x.mech]; const se = D.seById[x.se];
      const [hh, mm] = String(x.time || '10:00').split(':').map(Number);
      push({ id: 'VV-' + x.id, k: 'vver', why0: `Visit logged with GPS outside the shop radius${x.gps && x.gps.acc ? ` (±${x.gps.acc} m)` : ''}`, title: `${se.name} · ${m ? m.name : 'visit'}`, sub: (x.flags || []).join(' · '), se: x.se, mech: x.mech, g: se, ageMin: Math.max(1, D.nowMin - (hh * 60 + mm)), base: 'open', btn: bH('Verify', '#/interaction/' + x.id), href: '#/interaction/' + x.id });
    });
    // Customers without an SE past the Open pool review time (setting not confirmed), one case per dark store
    const psla = +P.cfg('unassigned_sla_days') || 7; const pool = {};
    D.mechanics.forEach((m) => { if (!m.se && (m.unassignedDays || 0) >= psla && !isClosed(m)) (pool[m.store] = pool[m.store] || []).push(m); });
    Object.entries(pool).forEach(([st, ms]) => {
      const left = ms.filter((m) => m.prevOwner).length; const hiPot = ms.filter((m) => m.potential === 'High').length; const g = ms[0];
      push({ id: 'OP-' + st, k: 'pool', hiPot, n: ms.length, why0: `${ms.length} customers unassigned for ${psla}+ days${left ? ` · ${left} after their SE left` : ''}${hiPot ? ` · ${hiPot} high potential` : ''}`, title: `${P.storeName(st)} · ${ms.length} customers without an SE`, sub: 'Open pool review time is a setting, not a confirmed rule', g, ageMin: Math.max(...ms.map((m) => m.unassignedDays || 0)) * 1440, base: 'open', btn: bH('Assign SEs', '#/mechanics?tab=pool'), href: '#/mechanics?tab=pool' });
    });
    // SEs · follow-up tasks (tracking: acted until done)
    D.tasks.forEach((t) => {
      const se = D.seById[t.se]; if (!se) return;
      const base = t.status === 'Done' ? (t.outcome && /no order|not available/i.test(t.outcome) ? 'noeffect' : 'resolved') : 'acted';
      const late = t.due === 'Overdue' && t.status !== 'Done';
      push({ due: t.due, id: t.id, k: late ? 'commit' : 'followup', title: t.title, sub: `${se.name} · due ${t.due} · ${t.status}${t.outcome ? ' · ' + t.outcome : ''}`, se: t.se, mech: t.mech, g: se, ageMin: t.created === 'just now' ? 0 : ageOfTxt(t.created), base: late ? 'open' : base, btn: t.status === 'Done' ? null : bA(late ? 'Record outcome' : 'Mark done', 'naDo', { id: t.id }), overdue: late, href: P.L.se(t.se) });
    });
    // SEs · customer follow-ups the SE promised and missed (overdue), not yet covered by a task
    const tkM = new Set(D.tasks.filter((t) => t.mech && t.status !== 'Done').map((t) => t.mech));
    // Repeatedly missed = the promised follow-up is overdue AND a planned visit or an assigned task for the same customer was also missed
    const rep = new Set(); Object.values(D.beats).forEach((b) => b.visits.forEach((v) => { if (v.status === 'missed') rep.add(v.mech); })); D.tasks.forEach((t) => { if (t.mech && t.due === 'Overdue' && t.status !== 'Done') rep.add(t.mech); });
    D.mechanics.forEach((m) => {
      if (!m.se || !m.followUp || !/Overdue/.test(m.followUp.due) || !D.seById[m.se] || !(m.potential === 'High' || m.winback) || !rep.has(m.id)) return; const id = 'FU-' + m.id; /* priority customers only: High potential or win-back */
      push({ id, k: 'commit', title: `${seN(m.se)} · promised follow-up with ${m.name} is ${m.followUp.due.toLowerCase()}`, sub: `${m.followUp.note} · ${P.storeName(m.store)}`, se: m.se, mech: m.id, g: m, ageMin: (parseInt(m.followUp.due.replace(/\D/g, ''), 10) || 1) * 1440, base: tkM.has(m.id) ? 'acted' : 'open', overdue: true, btn: tkM.has(m.id) ? null : bA('Assign task', 'naDo', { id }), href: P.L.mech(m.id) });
    });
    // SEs · high-priority nudges sent over an hour ago and still not acknowledged (escalations)
    D.nudges.forEach((n) => {
      if (!n.se || !D.seById[n.se]) return; const id = 'NE-' + n.id;
      const un = ['Sent', 'Delivered', 'Read'].includes(n.status);
      if (!D.naState[id] && (n.pri !== 'High' || !(n.sentAgo > 60) || n.sentAgo > 1440 || !un)) return;
      push({ resent: n.resent || 0, id, k: 'nudgeesc', title: `${seN(n.se)} · has not acknowledged “${String(n.text).slice(0, 60)}${String(n.text).length > 60 ? '…' : ''}”`, sub: `${n.source} nudge · sent ${P.ago(n.sentAgo)} · ${n.status}${n.resent ? ' · resent ' + n.resent + '×' : ''}`, se: n.se, g: D.seById[n.se], ageMin: n.sentAgo, base: !un ? 'resolved' : D.naState[id] ? 'acted' : 'open', btn: un && !D.naState[id] ? bA('Resend', 'naDo', { id }) : null, overdue: un && !D.naState[id], open: { n: 'acNudge', id: n.id } });
    });
    // Calls/visits with 2+ evidence flags (Calls & Visits review queue) — grouped into one suggestion per scope in NA.items
    const evid = D.interactions.filter((i) => i.day === 0 && i.review === 'Pending' && (i.flags || []).length >= 2 && D.seById[i.se]);
    // SEs · rule-suggested nudges (Suggested lane)
    const auto = P.cfg('system_nudges') === 'auto';
    (D.nudgeSuggest || []).forEach((x) => {
      const se = D.seById[x.se]; if (!se) return;
      const base = x.status === 'Suggested' ? (auto ? 'acted' : 'open') : x.status === 'Discarded' ? 'noeffect' : 'acted';
      push({ id: x.id, k: 'sysnudge', title: se.name + ' · ' + x.flag, sub: `${auto ? 'Sent automatically' : 'Ready to send'} · rule ${x.rule} · ${P.storeName(se.store)}`, se: x.se, g: se, ageMin: x.ageMin, base, btn: x.status === 'Suggested' && !auto ? bA('Send on WhatsApp', 'acSg', { id: x.id, v: 'Sent' }) : null, href: P.L.se(x.se) });
    });
    // AI recommendations (Suggested lane; one row each, evidence in the sub-line)
    const rs = recs(); const seen = new Set(rs.map((r) => r.id));
    Object.values(S.recSnap || {}).forEach((r) => { if (!seen.has(r.id)) rs.push(r); });
    rs.forEach((r) => {
      const st = S.recs[r.id]; const base = st === 'accepted' ? 'acted' : st === 'dismissed' ? 'noeffect' : 'open';
      out.push(classify({ id: 'AI-' + r.id, k: 'ai-' + r.id, rec: r.id, tab: r.tab || 'spocs', lane: 'sug', ai: true, title: r.t, sub: strip(r.noticed) + (S.recRes[r.id] ? ' · ' + S.recRes[r.id] : ''), g: null, ageMin: 0, n: r.n, base, out: outOf('AI-' + r.id, base), btn: st ? null : bA(r.kind === 'link' ? 'Review' : 'Apply', 'acRecAccept', { id: r.id }, 'dark'), conf: r.conf }));
    });
    // Customers · complaints open too long (Support owns the complaint; the Manager assigns a follow-up)
    const ch = +P.cfg('na_complaint_h');
    // Client, 13 Nov: call-centre complaints are not in v1 (no complaint log yet), so they are not cases. SE-logged visit issues stay (field issues below).
    [].forEach((c) => {
      if (c.ageH <= ch) return; const m = D.mechById[c.mech];
      const base = c.status === 'Resolved' ? 'resolved' : c.status === 'In progress' ? 'acted' : 'open';
      if (base === 'resolved' && !D.naState[c.id]) return;
      push({ csev: c.sev, cstatus: c.status, owner: c.owner, id: c.id, k: 'complaint', title: (m ? m.name + ' · ' : '') + c.type + ' complaint', sub: [c.se && seN(c.se), 'owner ' + c.owner, c.status].filter(Boolean).join(' · '), se: c.se, mech: c.mech, g: c, ageMin: c.ageH * 60, base, crit: true, btn: base === 'open' ? (c.se ? bA('Escalate', 'naDo', { id: c.id }) : bA('Review', 'drawer', { n: 'complaint', id: c.id })) : null, open: { n: 'complaint', id: c.id } });
    });
    // Customers · cancellations not won back
    const cd = +P.cfg('na_cancel_days');
    D.orders.forEach((o) => {
      if (o.status !== 'Cancelled' || o.daysAgo > cd || !o.se || o.kam || !D.seById[o.se]) return;
      const w = (D.winback || {})[o.id]; const m = D.mechById[o.mech];
      const base = !w || w.stage === 'Not called' ? 'open' : w.result === 'Reordered' ? 'resolved' : w.result === 'Lost' ? 'noeffect' : 'acted';
      push({ amount: o.amount, id: o.id, k: 'cancel', title: (m ? m.name + ' · ' : '') + 'cancelled ' + P.inr(o.amount, { full: 1 }), sub: `${o.cancelReason || 'No reason given'} · ${seN(o.se)} · ${w ? 'win-back: ' + w.result : 'no win-back call yet'}`, se: o.se, mech: o.mech, g: o, ageMin: o.daysAgo * 1440 + 60, base, btn: base === 'open' ? bA('Assign win-back call', 'naDo', { id: o.id }) : null, href: P.L.order(o.id) });
    });
    // Customers · high-value customers going inactive (thresholds are settings)
    const X = planIdx(); const gap = +P.cfg('na_hv_gap_days');
    NA.hv(true).forEach((m) => {
      const id = 'HV-' + m.id; const bv = X.bv[m.id]; const planned = (bv && bv.status !== 'missed') || (X.tk[m.id] || []).length;
      push({ gap: m.lastOrderDays, id, k: 'hvrisk', title: m.name + ' · no order for ' + m.lastOrderDays + ' days', sub: `Lifetime ${P.inr(m.gmvLife)} · ${P.inr(m.potVal)} monthly potential · ${seN(m.se)} · ${P.storeName(m.store)}`, se: m.se, mech: m.id, g: m, ageMin: (m.lastOrderDays - gap) * 1440, base: planned ? 'acted' : 'open', pot: m.potVal, btn: planned ? null : bA('Ask SE to visit', 'naDo', { id }), href: P.L.mech(m.id) });
    });
    // Customers · shops reported closed on repeated visits
    const nC = +(P.cfg('closed_reports_min') || 2); const cl = {};
    D.interactions.forEach((i) => { if (i.outcome === 'Shop closed') (cl[i.mech] = cl[i.mech] || []).push(i); });
    Object.entries(cl).forEach(([mid, its]) => {
      const m = D.mechById[mid]; if (!m || its.length < nC) return;
      const base = m.shopStatus ? (isClosed(m) ? 'resolved' : 'noeffect') : 'open';
      push({ id: 'CL-' + mid, k: 'closed', title: m.name + ' found closed on ' + its.length + ' visits', sub: `Reported by ${seN(its[0].se)} · verify before marking closed · ${P.storeName(m.store)}`, se: its[0].se, mech: mid, g: m, ageMin: its[0].day * 1440 + 60, base, btn: base === 'open' ? bA('Review', 'drawer', { n: 'cxCase', id: 'B-' + mid }) : null, href: P.L.mech(mid) });
    });
    // Approvals & requests
    const aKind = (x) => (/Return/.test(x.kind) ? 'return' : /reassign/i.test(x.kind) ? 'reassign' : /KYC/.test(x.kind) ? 'kyc' : 'visitreq');
    D.approvals.forEach((x) => {
      if (x.kyc || x.transfer) return; const se = D.seById[x.se]; if (!se) return; // a transfer's approval is listed once, as the transfer
      const base = x.status === 'Pending' ? 'open' : /Forwarded|Info/.test(x.status) ? 'acted' : 'resolved';
      const btn = base !== 'open' ? null : x.decision === 'Manager' ? bA('Approve', 'acApprove', { id: x.id }, 'dark') : bA('Forward', 'acForward', { id: x.id });
      push({ detail: x.detail, sst: x.status, kind2: x.kind, decision: x.decision, id: x.id, k: aKind(x), title: se.name + ' · ' + x.kind + (x.decision === 'VP' ? ' (VP decides)' : x.decision === 'Unconfirmed' ? ' (approver not confirmed)' : ''), sub: x.detail + (x.status !== 'Pending' ? ' · ' + x.status : ''), se: x.se, g: se, ageMin: x.ageMin || 30, base, btn, overdue: base === 'open' && slaLeft(x.ageMin) < 0, href: P.L.se(x.se) });
    });
    // Client, 12 Nov: leave is approved in Darwinbox, not here — the dashboard only shows who is on leave (Team › Attendance). No leave items in Needs attention.
    (false ? (D.leaveReqs || []) : []).forEach((x) => {
      const se = D.seById[x.se]; if (!se) return; const base = x.status === 'Pending' ? 'open' : x.status === 'Needs info' ? 'acted' : 'resolved';
      push({ sst: x.status, lkind: x.kind, reason: x.reason, when: x.date, id: x.id, k: 'leave', title: `${se.name} · ${x.kind} leave`, sub: `${x.reason} · HRMS: ${x.hrms}${base !== 'open' ? ' · ' + x.status : ''}`, se: x.se, g: x, ageMin: x.ageMin, base, btn: base === 'open' ? bA('Approve', 'acQSet', { q: 'leave', id: x.id, v: 'Approved' }, 'dark') : null, overdue: base === 'open' && slaLeft(x.ageMin) < 0, href: P.L.se(x.se) });
    });
    (D.cciCases || []).forEach((x) => {
      const se = D.seById[x.se]; if (!se) return; const base = x.status === 'Open' ? 'open' : x.status === 'Asked SE' ? 'acted' : 'resolved';
      push({ sst: x.status, id: x.id, k: 'cci', title: `${se.name} · can’t check in`, sub: `${x.reason} · ${x.photo ? 'photo attached' : 'no photo'} · ${x.calls.length} calls logged${base !== 'open' ? ' · ' + x.status : ''}`, se: x.se, g: x, ageMin: x.ageMin, base, btn: base === 'open' ? bA('Review', 'drawer', { n: 'acCci', id: x.id }) : null, overdue: base === 'open' && slaLeft(x.ageMin) < 0, open: { n: 'acCci', id: x.id } });
    });
    (D.attChecks || []).forEach((x) => {
      const se = D.seById[x.se]; if (!se) return; const base = x.status === 'Open' ? 'open' : 'resolved';
      push({ sst: x.status, id: x.id, k: 'achk', ck: x.ck, title: `${se.name} · ${x.label.toLowerCase()}`, sub: `${x.detail} · ${x.at}${base !== 'open' ? ' · ' + x.status : ''}`, se: x.se, g: x, ageMin: x.ageMin, base, btn: base === 'open' ? bA('Call', 'call', { se: se.id }) : null, open: { n: 'acChk', id: x.id }, href: P.L.se(se.id) });
    });
    (D.locFixes || []).forEach((x) => {
      const se = D.seById[x.se]; const m = D.mechById[x.mech]; if (!se || !m) return; const base = x.status === 'Open' ? 'open' : x.status === 'Asked SE' ? 'acted' : 'resolved';
      push({ sst: x.status, id: x.id, k: 'loc', title: `${se.name} · location fix · ${m.name}`, sub: `${x.distM} m from saved point · GPS ±${x.acc} m${base !== 'open' ? ' · ' + x.status : ''}`, se: x.se, mech: x.mech, g: x, ageMin: x.ageMin, base, btn: base === 'open' ? bA('Review', 'drawer', { n: 'acLoc', id: x.id }) : null, overdue: base === 'open' && slaLeft(x.ageMin) < 0, open: { n: 'acLoc', id: x.id } });
    });
    (D.kycPipe || []).forEach((x) => {
      const m = D.mechById[x.mech]; if (!m || !D.seById[x.se]) return;
      const base = x.stage === 'Sent' || x.stage === 'Under review' ? 'open' : x.stage === 'Needs info' ? 'acted' : 'resolved';
      push({ sst: x.stage, id: x.id, k: 'kyc', title: `${m.name} · ${x.kind} · ${x.stage}`, sub: `${x.note} · ${seN(x.se)}`, se: x.se, mech: x.mech, g: x, ageMin: x.ageMin, base, btn: base === 'open' ? bA('Approve', 'acKyc', { id: x.id, v: 'Approved' }, 'dark') : null, overdue: base === 'open' && slaLeft(x.ageMin) < 0, href: P.L.mech(x.mech) });
    });
    (D.fieldIssues || []).forEach((x) => {
      const se = D.seById[x.se]; if (!se) return; const base = x.status === 'New' ? 'open' : 'acted'; const big = x.type === 'Safety' || x.type === 'Suspicious';
      push({ itype: x.type, istatus: x.status, escTo: x.escalatedTo, id: x.id, k: 'issue', title: `${x.type} · ${x.note}`, sub: `Raised by ${se.name}${x.mech ? ' · ' + ((D.mechById[x.mech] || {}).name || '') : ''}${base !== 'open' ? ' · ' + x.status + (x.escalatedTo ? ' to ' + x.escalatedTo : '') : ''}`, se: x.se, g: x, ageMin: x.ageMin, base, crit: x.type === 'Safety', btn: base !== 'open' ? null : big ? bA('Escalate', 'modal', { n: 'acFiEsc', id: x.id }) : bA('Mark seen', 'acQSet', { q: 'issues', id: x.id, v: 'Seen' }), href: P.L.se(x.se) });
    });
    (D.transfers || []).forEach((t) => {
      const to = D.seById[t.to]; if (!to) return; const base = t.status === 'Pending' ? 'open' : /Forward|Info/.test(t.status) ? 'acted' : 'resolved';
      push({ sst: t.status, decision: t.decision, id: t.id, k: 'reassign', title: `${t.by} · move ${t.mechs.length} customers to ${to.name}`, sub: `${t.reason} · ${t.note}${base !== 'open' ? ' · ' + t.status : ''}`, se: t.to, g: to, ageMin: t.ageMin || 60, base, btn: base === 'open' ? bA('Review', 'drawer', { n: 'cxTransfers' }) : null, overdue: base === 'open' && slaLeft(t.ageMin || 60) < 0 });
    });
    // Not Manager cases: tasks not yet due (tracking), idle below the escalation threshold, small cancellations,
    // high-value-going-quiet (Customers & Opportunities owns it; definition not confirmed).
    const cBig = +P.cfg('na_cancel_high');
    const ab3 = new Set(out.filter((o) => o.k === 'absent3').map((o) => o.se)); // one case per SE: absent 3+ days already covers today's missing check-in
    const keep = out.filter((o) => !(o.k === 'nci' && ab3.has(o.se)) && !(o.k === 'followup' || o.k === 'hvrisk' || o.k === 'unpub' || o.k === 'beatchange' || (o.k === 'idle' && o.resp !== 'mine' && !fin(o.out)) || (o.k === 'cancel' && ((o.amount || 0) < cBig || o.resp !== 'mine'))));
    keep.behind = behind; keep.evid = evid;
    CACHE = keep;
    return keep;
  };
  // Items in the current geography (cluster · city · dark store). AI items are already built for the current scope.
  NA.items = (f) => {
    const A = NA.all(); const ok = (g) => !g || P.geoOK(g, f || P.S.f);
    const list = A.filter((it) => ok(it.g));
    // My Team and the Calls & Visits review queue own these; one grouped suggestion each, never individual Manager cases
    const bh = P.uniq(A.behind.filter((a) => ok(a)).map((a) => a.se)); const ev = A.evid.filter((i) => ok(D.seById[i.se]));
    // Client, 13 Nov: weeks below target are now the pipflag / pipact cases, so the old grouped behind-pace suggestion is off
    if (false && bh.length) list.push(classify({ id: 'SUG-behind', k: 'behindgrp', lane: 'sug', tab: 'spocs', ai: true, title: `${bh.length} SEs behind pace in 3 of the last 4 weeks`, sub: 'Review and coach from My Team', why: 'Grouped from the behind-pace rule; Team owns coaching', g: null, ageMin: 0, base: 'open', out: outOf('SUG-behind', 'open'), btn: bH('Review on Team', '#/team?view=all&band=red') }));
    if (ev.length) list.push(classify({ id: 'SUG-evid', k: 'evidgrp', lane: 'sug', tab: 'spocs', ai: true, title: `${ev.length} calls and visits with 2+ evidence flags`, sub: 'Review in the Calls & Visits review queue', why: 'Grouped from the review queue; not individual Manager cases', g: null, ageMin: 0, base: 'open', out: outOf('SUG-evid', 'open'), btn: bH('Open review queue', '#/interactions?tab=directory&review=Pending') }));
    /* 3 Dec user: 190 open items was far too many. Every kind of issue stays covered, but only the first couple per kind are kept
       (one for the bulk kinds), so the CM sees roughly a third of the sample volume. */
    const BULK = new Set(['sysnudge', 'followup', 'pool', 'kyc', 'stuck', 'issue', 'intent', 'driveby', 'war']); const seen = {};
    return list.filter((it) => { seen[it.k] = (seen[it.k] || 0) + 1; return it.k === 'achk' || seen[it.k] <= (BULK.has(it.k) ? 1 : 2); }); /* 10 Dec user: every check-in check case shows */
  };
  NA.groups = (list) => Object.entries(P.groupBy(list, (i) => i.k)).map(([k, l]) => ({ k, list: l, n: l.length, meta: NA.meta(l[0]), first: l[0], age: Math.max(...l.map((i) => i.ageMin || 0)), crit: l.some((i) => i.crit), overdue: l.some((i) => i.overdue) }))
    .sort((a, b) => (b.crit - a.crit) || (b.overdue - a.overdue) || (a.meta.rank - b.meta.rank) || (b.n - a.n));
  // Worklist link carrying the current geography (explicitly, so the target page uses the same filters)
  NA.geoQS = () => ''; /* 23 Dec user: City / Dark store filters belong to their page; links no longer carry them to the next page */
  NA.href = (q) => '#/actions' + P.qs(q);
  NA.btn = (b, size) => (!b ? '' : b.href ? `<a class="btn ${size || 'xs'} ${b.cls || ''}" href="${b.href}">${esc(b.l)}</a>` : `<button type="button" class="btn ${size || 'xs'} ${b.cls || ''}" ${P.attr(Object.assign({ act: b.act }, b.args))}>${esc(b.l)}</button>`);

  // Primary actions on worklist-derived items (all change state; duplicates are skipped)
  const find = (id) => NA.all().find((x) => x.id === id) || NA.items().find((x) => x.id === id);
  P.A.naDo = (d) => {
    const it = find(d.id); if (!it) return;
    if (it.k === 'unpub') {
      const b = D.beats[it.se]; if (!b || !b.visits.length) return;
      b.visits.forEach((v) => { if (v.rec === 'suggested') v.rec = 'accepted'; }); b.status = 'published'; b.ack = false; b.dirty = false; b.history.push({ v: b.version, at: P.clock(), by: D.manager.name, note: 'Published from Needs attention' });
      D.naState[it.id] = { out: 'resolved', at: P.clock() }; P.log('Published beat plan · ' + D.seById[it.se].name); P.toast('Beat plan published to ' + esc(D.seById[it.se].name) + ' · waiting for acknowledgement');
    } else if (it.k === 'followup' || (it.k === 'commit' && /^TK-/.test(it.id))) { P.S.modal = { n: 'acOutcome', id: it.id }; return; }
    else if (it.k === 'custfu') {
      const m = D.mechById[it.mech]; P.addTask({ title: 'Complete promised follow-up · ' + m.name + ' · ' + m.followUp.note, se: m.se, mech: m.id, due: 'Today' }); D.naState[it.id] = { out: 'acted', at: P.clock() };
      P.toast('Task assigned to ' + esc(D.seById[m.se].name) + ' · tracked under follow-ups');
    } else if (it.k === 'nudgeesc') {
      const n = D.nudges.find((x) => 'NE-' + x.id === it.id); if (!n) return; n.sentAgo = 0; n.status = 'Sent'; n.resent = (n.resent || 0) + 1; D.naState[it.id] = { out: 'acted', at: P.clock() };
      P.log('Resent escalated nudge ' + n.id + ' to ' + D.seById[n.se].name); P.toast('Nudge resent to ' + esc(D.seById[n.se].name) + ' · acknowledgement required');
    }
    else if (it.k === 'complaint') {
      const c = D.complaints.find((x) => x.id === it.id); c.escalated = 'Support lead'; D.naState[it.id] = { out: 'acted', at: P.clock() }; hist(it.id, 'Escalated to the Support lead (complaint past ' + P.cfg('na_complaint_crit_h') + ' h)');
      P.toast('Complaint escalated to the Support lead · tracked here until it closes');
    } else if (it.k === 'cancel') {
      const o = D.orderById ? D.orderById[it.id] : D.orders.find((x) => x.id === it.id); const m = D.mechById[o.mech];
      P.addTask({ title: 'Win-back call · ' + (m ? m.name : '') + ' (cancelled ' + o.id + ')', se: o.se, mech: o.mech, due: 'Today' }); D.naState[it.id] = { out: 'acted', at: P.clock() };
      P.toast('Win-back call assigned to ' + esc(D.seById[o.se].name));
    } else if (it.k === 'hvrisk') {
      const v = P.sendNudge({ text: `Please visit ${D.mechById[it.mech].name} this week: a high-value customer going inactive.`, ses: [it.se], source: 'Manual', pri: 'High' }); // client, 12 Nov: nudge, don't insert visits
      if (v || true) { D.naState[it.id] = { out: 'acted', at: P.clock() }; P.toast('Asked ' + esc(D.seById[it.se].name) + ' to visit ' + esc(D.mechById[it.mech].name), { link: ['Nudges & Follow-ups', '#/nudges?tab=history'] }); } else P.toast('Already in today’s plan — nothing added', { err: 1 });
    }
  };
  P.A.naOpen = (d) => { const it = find(d.id); if (!it) return; P.S.pop = null; P.S.drawer = { n: 'naCase', id: it.id }; };
  // Case drawer (Zendenta / Ledgers style): ID + title + priority, stacked white section cards, decision bar at the bottom
  P.drawers.naCase = (o) => {
    const it = find(o.id); if (!it) return { title: 'Case not found', body: P.empty('This case is no longer open', '') };
    const c = CAT_BY[it.resp === 'sug' ? 'suggest' : it.cat] || {}; const ns = D.naState[it.id];
    const hl = NA.hist(it.id).concat(D.audit.filter((a) => a.what.includes(it.id) && !NA.hist(it.id).some((h) => (h.note + ' · ' + it.id) === a.what)).map((a) => ({ at: a.at, by: a.by, note: a.what.replace(' · ' + it.id, '') }))).slice(0, 10);
    const mine = NA.isMine(it); const open = !fin(it.out);
    const kv = (icon, l, v) => `<div class="na-kv">${P.ic(icon)}<span><small>${l}</small><b>${v}</b></span></div>`;
    const se = it.se && D.seById[it.se]; const m = it.mech && D.mechById[it.mech];
    const after = it.resp === 'sug' ? 'Applying records it as acted; the result is tracked here.' : it.dec ? 'Approve or reject closes the case and notifies the SE. Asking for info moves it to Awaiting response.' : it.role === 'Monitor' ? `${esc(it.owner)} acts on this. It becomes yours only if it escalates.` : 'The case moves to In progress or Awaiting response until the result is recorded.';
    const sel = (v) => (it.out === v ? 'selected' : '');
    const track = it.out === 'open' ? '' : `<select class="inp" data-ch="naOut" data-id="${esc(it.id)}" aria-label="Record the result" style="width:auto;height:30px"><option value="acted" ${sel('acted')}>Still in progress</option><option value="resolved" ${sel('resolved')}>Resolved</option><option value="noeffect" ${sel('noeffect')}>Resolved · no effect</option>${ns && ns.manual ? '<option value="auto">Use source status</option>' : ''}</select>`;
    const decide = !open ? '' : it.dec && mine ? `<button class="btn" data-act="naDecide" data-id="${esc(it.id)}" data-v="ask">Ask for info…</button><button class="btn" data-act="naDecide" data-id="${esc(it.id)}" data-v="reject">Reject…</button><button class="btn primary" data-act="naDecide" data-id="${esc(it.id)}" data-v="approve">${it.role === 'Forward' ? 'Forward to VP' : 'Approve'}</button>`
      : (mine || it.resp === 'sug') && it.out === 'open' && it.btn ? NA.btn(Object.assign({}, it.btn, { cls: 'primary' }), '') : '';
    return { title: esc(it.title), sub: '', wide: true,
      pre: `<div class="na-dh"><span class="na-did">${esc(it.id)}</span><span class="na-p ${it.pri}">${PRI[it.pri][0]}</span><span class="na-st s-${it.wf}">${STAT(it)}</span></div>`,
      body: `<section class="na-sec"><h4>${P.ic('eye')}Evidence</h4>${kv('info', 'Why it needs attention', esc(it.why))}${it.sys ? kv('check', 'System already tried', `<span class="na-systxt">${esc(it.sys)}</span>`) : ''}${it.sub && it.sub !== it.why ? kv('list', 'Details', esc(it.sub)) : ''}${kv('layers', 'Category', esc((NA.AREAS.find((a) => a[0] === it.area) || [0, ''])[1] + ' › ' + (c.l || '')))}${se ? kv('users', 'SE', P.who(se)) : ''}${m ? kv('wrench', 'Customer', P.mechA(m)) : ''}${kv('clock', 'Age / due', esc((it.ageMin ? 'Open ' + P.age(it.ageMin) : 'Today') + (it.due ? ' · ' + it.due : '')))}</section>
        <section class="na-sec"><h4>${P.ic('route')}What happens next</h4>${kv('check', 'Owner now', `${esc(it.owner === 'You' ? 'You (' + D.manager.name + ')' : it.owner)} · ${esc(it.role)}`)}<p class="small">${after}</p>${track ? `<div class="row gap8 small">Result ${track}</div>` : ''}</section>
        <section class="na-sec"><h4>${P.ic('clock')}History</h4>${hl.length ? P.timeline(hl.map((h) => ({ t: String(h.at).replace('Today ', ''), h: `<b>${esc(h.by)}</b> · ${esc(h.note)}` }))) : '<div class="muted small">No actions recorded yet.</div>'}</section>`,
      foot: `${it.open ? `<button class="btn ghost" data-act="drawer" data-n="${esc(it.open.n)}" data-id="${esc(it.open.id || '')}">Full record</button>` : it.href ? `<a class="btn ghost" href="${it.href}">Open record</a>` : ''}<span class="sp"></span>${open && it.btn2 && (mine || it.out === 'open') ? NA.btn(it.btn2, '') : ''}${decide || '<button class="btn" data-act="close" data-w="drawer">Close</button>'}` };
  };
  P.C.naOut = (v, el) => {
    const id = el.dataset.id; const it = find(id); if (!it) return;
    if (v === 'auto') delete D.naState[id]; else D.naState[id] = { out: v, manual: true, at: P.clock() };
    if (it.k === 'followup' && fin(v)) { const t = D.tasks.find((x) => x.id === id); if (t && t.status !== 'Done') { t.status = 'Done'; t.outcome = t.outcome || (v === 'resolved' ? 'Issue resolved' : 'No effect'); } }
    P.log('Outcome recorded · ' + id + ' → ' + (OUT_L[v] || ['Automatic'])[0]); P.toast('Outcome recorded · ' + (OUT_L[v] || ['from source data'])[0]);
  };
  const DIRECT = new Set(['acApprove', 'acQSet', 'acKyc', 'acSg', 'naDo', 'acRecAccept']);
  /* ---------- Decisions on formal requests: Approve · Reject (reason required) · Ask for info — recorded in case history ---------- */
  D.naHist = D.naHist || {};
  const hist = (id, note) => { (D.naHist[id] = D.naHist[id] || []).unshift({ at: 'Today ' + P.clock(), by: D.manager.name, note }); P.log(note + ' · ' + id); };
  NA.hist = (id) => D.naHist[id] || [];
  NA.decBtns = (it, size) => { const fw = it.role === 'Forward'; const z = size || 'xs';
    return `<span class="na-dec"><button type="button" class="btn ${z} dark" data-act="naDecide" data-id="${esc(it.id)}" data-v="approve">${fw ? 'Forward' : 'Approve'}</button><span style="position:relative"><button type="button" class="btn ${z} icon" data-act="pop" data-id="nad-${esc(it.id)}" aria-label="More decisions" title="Reject or ask for info">${P.ic('down')}</button>${P.S.pop === 'nad-' + it.id ? `<div class="pop r na-pop" data-stop="1"><div class="opt" data-act="naDecide" data-id="${esc(it.id)}" data-v="reject">Reject…</div><div class="opt" data-act="naDecide" data-id="${esc(it.id)}" data-v="ask">Ask for info…</div></div>` : ''}</span></span>`; };
  P.A.naDecide = (d) => { P.S.pop = null; if (d.v === 'approve') return applyDecision(d.id, 'approve', ''); P.S.modal = { n: 'naDecideM', id: d.id, v: d.v }; };
  P.modals.naDecideM = (m) => { const it = find(m.id) || { title: '' }; const rej = m.v === 'reject';
    return { title: rej ? 'Reject request' : 'Ask for more information', sub: esc(it.title), body: `<div class="fld"><label for="na-dr">${rej ? 'Reason (shared with the SE) — required' : 'What do you need? (sent to the SE) — required'}</label><textarea class="inp" id="na-dr" name="note" placeholder="${rej ? 'e.g. Please complete today’s priority visits first' : 'e.g. Please share a photo of the shop board'}"></textarea></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn ${rej ? 'danger fill' : 'primary'}" data-act="naDecideDo" data-id="${esc(m.id)}" data-v="${m.v}">${rej ? 'Reject' : 'Send question'}</button>` }; };
  P.A.naDecideDo = (d) => {
    const v = P.vals('.modal'); const note = String(v.note || '').trim();
    if (!note && typeof document !== 'undefined' && document.getElementById && document.getElementById('na-dr')) { document.getElementById('na-dr').classList.add('err'); P.toast(d.v === 'reject' ? 'Add a reason to reject' : 'Write what you need', { err: 1 }); return false; }
    P.S.modal = null; applyDecision(d.id, d.v, note || (d.v === 'reject' ? 'Rejected' : 'More information requested'));
  };
  function applyDecision(id, v, note) {
    const it = find(id); if (!it) return; CACHE = null;
    const L = { approve: it.role === 'Forward' ? 'Forwarded to VP' : 'Approved', reject: 'Rejected', ask: 'Asked for info' }[v];
    const wr = /^WAR-/.test(id) && P.orx ? P.orx.warr().find((x) => x.id === id) : null; if (wr) wr.status = v === 'approve' ? 'Approved' : v === 'reject' ? 'Rejected' : 'Needs info';
    const ap = D.approvals.find((x) => x.id === id), lv = (D.leaveReqs || []).find((x) => x.id === id), cc = (D.cciCases || []).find((x) => x.id === id), lf = (D.locFixes || []).find((x) => x.id === id), tr = (D.transfers || []).find((x) => x.id === id);
    if (ap) { ap.status = v === 'approve' ? (it.role === 'Forward' ? 'Forwarded to VP' : 'Approved') : v === 'reject' ? 'Rejected' : 'Info requested'; if (v !== 'approve') ap.reason = note; }
    else if (lv) { lv.status = v === 'approve' ? 'Approved' : v === 'reject' ? 'Rejected' : 'Needs info'; lv.hrms = v === 'ask' ? 'Pending in HRMS' : 'Decision sent to HRMS'; if (v !== 'approve') lv.note = note; }
    else if (cc) cc.status = v === 'approve' ? 'Accepted' : v === 'reject' ? 'Flagged' : 'Asked SE';
    else if (lf) lf.status = v === 'approve' ? 'Accepted' : v === 'reject' ? 'Kept saved' : 'Asked SE';
    else if (tr) {
      if (v === 'approve' && P.A.cxTr) { P.S.drawer = null; P.A.cxTr({ id, v: 'approve' }); }
      else { tr.status = v === 'reject' ? 'Rejected' : 'Info requested'; tr.reason = note; (tr.history = tr.history || []).push({ at: 'Today ' + P.clock(), by: D.manager.name, note: L + (note ? ' · ' + note : '') }); if (v === 'reject') tr.mechs.forEach((mid) => { const m = D.mechById[mid]; if (m && m.pendingTransfer === id) delete m.pendingTransfer; }); }
    } else if (it.k === 'beatchange') {
      const b = D.beats[it.se]; if (v === 'ask') D.naState[id] = { out: 'acted', at: P.clock(), asked: true };
      else { b.status = 'published'; b.ack = false; b.history.push({ v: b.version, at: P.clock(), by: D.manager.name, note: v === 'approve' ? 'Changes approved and published' : 'Change request rejected — current plan kept · ' + note }); D.naState[id] = { out: 'resolved', at: P.clock() }; }
    }
    if (v === 'ask' && it.se) P.sendNudge({ text: note, ses: [it.se], source: 'Manual', pri: 'High', ack: true });
    hist(id, L + (note && v !== 'approve' ? ': ' + note : ''));
    CACHE = null; P.toast(`${L} · ${esc(it.title)}`);
  }
  // Group action: act on every case in a group that shares one direct action (confirmation first)
  P.A.naGroupAct = (d) => { P.S.modal = { n: 'naGroupM', ids: d.ids, l: d.l }; };
  P.modals.naGroupM = (m) => { const ids = P.list(m.ids); return { title: `${esc(m.l)} · ${ids.length} cases`, sub: 'Applies the same action to every case in this group. Each case gets its own history entry.', body: `<div class="list">${ids.slice(0, 12).map((id) => { const it = find(id); return it ? `<div class="li"><div class="lm"><div class="lt"><span>${esc(it.title)}</span></div><div class="ls">${esc(it.why)}</div></div></div>` : ''; }).join('')}${ids.length > 12 ? `<div class="muted small">…and ${ids.length - 12} more</div>` : ''}</div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="naGroupDo" data-ids="${esc(m.ids)}">${esc(m.l)} all ${ids.length}</button>` }; };
  P.A.naGroupDo = (d) => {
    const ids = P.list(d.ids); let n = 0; const keep = P.S.toasts.slice();
    ids.forEach((id) => { CACHE = null; const it = find(id); if (!it || NA.fin(it.out)) return; if (it.dec) applyDecision(id, 'approve', ''); else if (it.btn && it.btn.act && DIRECT.has(it.btn.act)) { P.A[it.btn.act](Object.assign({}, it.btn.args)); hist(id, it.btn.l + ' (group action)'); } else return; n++; });
    CACHE = null; P.S.modal = null; P.S.toasts = keep; P.toast(`${n} cases actioned · each recorded in its history`);
  };

  P.A.naBulk = (d) => {
    const ids = P.list(d.ids); let n = 0, skip = 0; const keep = P.S.toasts.slice();
    const acts = P.uniq(ids.map((id) => find(id)).filter((it) => it && it.out === 'open' && it.btn).map((it) => it.btn.l));
    if (acts.length > 1) { P.toast('Selected cases need different actions (' + acts.join(', ') + ') — filter to one category first', { err: 1 }); return; }
    ids.forEach((id) => {
      const it = find(id); if (!it || it.out !== 'open' || !it.btn || !it.btn.act || !DIRECT.has(it.btn.act) || it.k === 'followup') { skip++; return; }
      if (it.btn.act === 'acRecAccept') { const r = recs().find((x) => x.id === it.rec); if (!r || r.kind === 'link') { skip++; return; } }
      CACHE = null; const before = JSON.stringify(D.naState[id] || null) + (P.S.modal ? 1 : 0);
      P.A[it.btn.act](Object.assign({}, it.btn.args)); n++; P.S.modal = null; void before;
    });
    CACHE = null; P.S.toasts = keep; if (P.S.t[d.t]) P.S.t[d.t].sel = [];
    P.toast(n ? `${n} items actioned${skip ? ` · ${skip} need individual review (calls, nudges, reviews)` : ''}` : 'None of the selected items can be actioned in bulk — open them one by one', { err: !n });
  };
  const bulkOut = (out) => (d) => { const ids = P.list(d.ids); ids.forEach((id) => { D.naState[id] = { out, manual: true, at: P.clock() }; const t = D.tasks.find((x) => x.id === id); if (t && t.status !== 'Done') { t.status = 'Done'; t.outcome = t.outcome || (out === 'resolved' ? 'Issue resolved' : 'No effect'); } }); if (P.S.t[d.t]) P.S.t[d.t].sel = []; P.log('Outcome recorded for ' + ids.length + ' items → ' + OUT_L[out][0]); P.toast(ids.length + ' items marked ' + OUT_L[out][0].toLowerCase()); };
  P.A.naBulkResolved = bulkOut('resolved');
  P.A.naBulkNoEffect = bulkOut('noeffect');

  /* ---------- route ---------- */
  const TABS = [['all', 'Priority view'], ['spocs', 'SEs & team'], ['customers', 'Customers'], ['beat', 'Beat plans'], ['orders', 'Orders & service'], ['approvals', 'Approvals & requests']];
  NA.TABS = TABS;
  P.NAV.forEach(([, items]) => items.forEach((it) => { if (it[0] === 'actions') { it[1] = 'Action Centre'; it[2] = 'alert'; it[3] = () => (P.acCount ? P.acCount() : NA.items().filter(NA.isMine).length); } }));
  // Old Action Centre links (#/actions?tab=…, ?type=, ?sev=, ?q=) map to the nearest new tab; nudge tools moved to Settings.
  (P.legacy = P.legacy || []).push((R) => {
    if (R.name !== 'actions' || R.arg) return null;
    const q = R.q; const t = q.tab;
    if (['nudges', 'templates', 'rules', 'contacts'].includes(t)) return { name: 'admin', arg: null, q: { tab: t === 'nudges' || t === 'contacts' ? 'nudgelog' : t, sub: t === 'contacts' ? 'contacts' : null }, hash: R.hash };
    const n = {};
    if (t && !TABS.some((x) => x[0] === t)) {
      n.tab = { actnow: 'approvals', approvals: 'approvals' }[t] || 'spocs';
      if (t === 'suggested') { n.lane = 'sug'; n.kind = 'sysnudge'; }
      if (t === 'ai') n.lane = 'sug';
      if (t === 'tasks') { n.kind = 'followup'; n.status = 'progress'; }
      if (t === 'history') n.status = 'done';
      if (t === 'actnow' && q.q) n.kind = { cci: 'cci', leave: 'leave', loc: 'loc', kyc: 'kyc', issues: 'issue' }[q.q];
    }
    if (q.type) { const k = { hpinactive: 'idle', novisit: 'idle' }[q.type.split(',')[0]] || q.type.split(',')[0]; if (KIND[k]) { n.kind = k; n.tab = KIND[k].tab; } }
    if (!Object.keys(n).length && !q.q && !q.sev && !q.type) return null;
    const q2 = Object.assign({}, q, n); ['q', 'sev', 'type', 'se'].forEach((k) => delete q2[k]); if (!q2.kind) delete q2.kind;
    return Object.assign({}, R, { q: q2 });
  });
  const KEB = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="19" r="1.7"/></svg>';
  P.route('actions', {
    title: 'Action Centre', filters: ['cluster', 'city', 'store'], noPeriod: true, // 10 Dec user: a live list of open actions, so no Today / Yesterday switcher
    crumbs: () => [['Overview', '#/overview'], ['Action Centre']],
    actions: (R) => (R.q.esc === '1' ? '' : naHdr11(R)) + headActions(R), // 10 Dec user: the list filters sit with the global filters in the header
    render: (R) => (R.q.esc === '1' ? `<div class="ng3">${P.ngEscTab ? P.ngEscTab() : ''}</div>` : render11(R)), // 3 Dec user: Escalations live in the Action Centre
  });

  /* ---------- page state from the URL (shared by the header controls and the page) ---------- */
  const TAB2AREA = { spocs: 'spocs', beat: 'spocs', customers: 'customers', orders: 'orders', approvals: 'approvals' };
  const VTABS = [['mine', 'Needs my action'], ['handled', 'Being handled'], ['sug', 'Suggestions'], ['resolved', 'Resolved'], ['all', 'All open']];
  function naQ(R) {
    const q = R.q;
    const area = AREAS.some((a) => a[0] === q.area) ? q.area : TAB2AREA[q.tab] || '';
    const view = q.view === 'category' || (!q.view && area && !q.cat) ? 'category' : 'priority';
    const pri = PRI[q.pri] ? q.pri : ''; const cat = CAT_BY[q.cat] ? q.cat : ''; const kind = q.kind || ''; const od = q.od === '1';
    // tab = who acts now / workflow; legacy ?resp, ?lane, ?status, ?show map onto it
    const legacy = { mine: 'mine', act: 'mine', other: 'handled', sug: 'sug', all: 'all' }[q.resp || q.lane] || (q.status === 'resolved' || q.status === 'done' ? 'resolved' : q.show === 'all' ? 'all' : '');
    const t = VTABS.some((x) => x[0] === q.t) ? q.t : legacy || (cat === 'suggest' ? 'sug' : cat || kind || pri || od || area ? 'all' : 'mine');
    const status = ['open', 'progress', 'awaiting'].includes(q.status) ? q.status : '';
    const tid = 'na8-' + view + '-' + t + (area ? '-' + area : '') + (cat ? '-' + cat : '') + (kind ? '-k' : '');
    return { area, view, pri, cat, kind, od, t, status, tid };
  }
  const tabOK = (t) => (i) => (t === 'mine' ? NA.isMine(i) : t === 'handled' ? i.resp === 'other' && !fin(i.out) : t === 'sug' ? i.resp === 'sug' && !fin(i.out) : t === 'resolved' ? fin(i.out) : i.resp !== 'sug' && !fin(i.out));
  function headActions(R, part) {
    const s = q11(R); const t = P.S.t[s.tid] || { q: '', sel: [] }; const nSel = (t.sel || []).length;
    const filt = [s.pri, s.status].filter(Boolean).length;
    const sel = (k, l, opts, cur) => `<label class="na-fsel"><span>${l}</span><select class="inp" data-ch="naF" data-k="${k}">${opts.map(([v, x]) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>`;
    const fpop = P.S.pop === 'na-filt' ? `<div class="pop r na-fpop" data-stop="1"><div class="ph">Filter cases</div>
      ${sel('t', 'Owner', VTABS.map(([k, l]) => [k, l]), s.t)}
      ${sel('pri', 'Priority', [['', 'Any priority']].concat(Object.keys(PRI).map((p) => [p, PRI[p][0]])), s.pri)}
      ${sel('status', 'Status', [['', 'Any status'], ['open', 'Open'], ['progress', 'In progress'], ['awaiting', 'Awaiting response']], s.status)}
      ${sel('cat', 'Category', [['', 'All categories']].concat(CATS.filter((c) => !c.hide).map((c) => [c.id, c.l])), s.cat)}
      <div class="pf"><a class="linkbtn" href="#/actions">Reset</a><button class="linkbtn" data-act="pop" data-id="">Done</button></div></div>` : '';
    const bpop = P.S.pop === 'na-bulk' && nSel ? `<div class="pop r" data-stop="1"><div class="ph">${nSel} selected</div>${[['naBulk', 'Take action (same action only)'], ['naBulkResolved', 'Mark resolved'], ['naBulkNoEffect', 'Mark no effect']].map(([a, l]) => `<div class="opt" data-act="${a}" data-t="${s.tid}" data-ids="${esc(t.sel.join(','))}">${l}</div>`).join('')}</div>` : '';
    if (part === 'filter') return `<span style="position:relative"><button type="button" class="btn sm icon na-fb ${filt ? 'on' : ''}" data-act="pop" data-id="na-filt" aria-label="Filters" title="Filters">${P.ic('filter')}${filt ? `<i class="na-fn">${filt}</i>` : ''}</button>${fpop}</span>`;
    return ''; /* 10 Dec user: quick actions live in the top bar on every page */ // 3 Dec comment: the Escalations link is removed from the header (the list stays at #/actions?esc=1, not linked)
  }

  function renderOld(R) {
    if (P.clearNonGeo) P.clearNonGeo();
    const all = NA.items(); const s = naQ(R);
    const areaOK = (i) => !s.area || (s.area === 'approvals' ? i.appr : i.area === s.area);
    const catOK = (i) => !s.cat || (s.cat === 'suggest' ? i.resp === 'sug' : i.cat === s.cat);
    const base = (i) => areaOK(i) && catOK(i) && (!s.kind || i.k === s.kind) && (!s.pri || i.pri === s.pri) && (!s.od || i.overdue) && (!s.status || i.wf === s.status);
    const rows = all.filter((i) => base(i) && tabOK(s.t)(i));
    // Snapshot strip — overlapping counts, never added together
    const real = all.filter((i) => i.resp !== 'sug' && !fin(i.out)); const mineL = all.filter(NA.isMine);
    const snap = [['Needs my action', mineL.length, 'check', { t: null, pri: null, od: null, cat: null, kind: null, area: null, view: null, status: null }, s.t === 'mine' && !s.pri && !s.od, ''],
      ['Critical', real.filter((i) => i.pri === 'critical').length, 'alert', { t: 'all', pri: 'critical', od: null, cat: null, kind: null }, s.pri === 'critical', 'crit'],
      ['Overdue', mineL.filter((i) => i.overdue).length, 'clock', { t: 'mine', od: '1', pri: null, cat: null, kind: null }, s.od, 'warn'],
      ['Being handled', real.filter((i) => i.resp === 'other').length, 'users', { t: 'handled', pri: null, od: null, cat: null, kind: null }, s.t === 'handled' && !s.pri, '']];
    // Summary as Command Centre KPI cards (label + icon, big number + chip, one line, a share bar, one footer line)
    const openN = Math.max(1, real.length), mineN = Math.max(1, mineL.length);
    const [cM, cC, cO, cH] = snap.map((x) => x[1]);
    const meta = [
      { chip: cO ? P.ktag(`${P.num(cO)} overdue`, 'dn') : P.ktag('none overdue', 'up'), vs: 'decisions waiting on you', bar: P.kbar(cM / openN), foot: [`<b>${P.pct(cM / openN)}</b> of open cases`] },
      { chip: cC ? P.ktag('act now', 'dn') : P.ktag('none', 'up'), vs: 'past the escalation window', bar: P.kbar(cC / mineN), foot: [`<b>${P.num(cC)}</b> of your ${P.num(cM)}`] },
      { chip: cO ? P.ktag('chase today', 'dn') : P.ktag('on time', 'up'), vs: 'past their due time', bar: P.kbar(cO / mineN), foot: [`<b>${P.pct(cO / mineN)}</b> of yours`] },
      { chip: P.ktag('no action', ''), vs: 'with SEs and other teams', bar: P.kbar(cH / openN), foot: [`<b>${P.pct(cH / openN)}</b> of open cases`] }];
    const strip = `<div class="c5-row na-kpis">${snap.map(([l, v, icon, patch, on, tone], i) => P.kpiCard(Object.assign({ l, icon, href: P.href(patch), v: P.num(v), on, tone: 'na-k-' + (tone || 'n') }, meta[i]))).join('')}</div>`;
    const tc = (t) => all.filter((i) => base(i) && tabOK(t)(i)).length;
    const tabs = `<div class="na-tabs"><nav class="na-ut" role="tablist">${VTABS.map(([k, l]) => `<a role="tab" class="${s.t === k ? 'on' : ''}" aria-selected="${s.t === k}" href="${P.href({ t: k === 'mine' && !s.cat && !s.kind && !s.pri && !s.od && !s.area ? null : k, resp: null, lane: null, show: null, status: null })}">${l}<span class="na-tc">${P.num(tc(k))}</span></a>`).join('')}</nav>
      <div class="pseg na-vseg">${[['priority', 'By priority'], ['category', 'By category']].map(([k, l]) => `<a class="${s.view === k ? 'on' : ''}" href="${P.href({ view: k === 'priority' ? null : k, area: null, tab: null })}">${l}</a>`).join('')}</div></div>`;
    // Category view: Warehouse-style cards (title · big "need you" · priority-mix bar · View ↗); a click filters the table
    let cats = '';
    if (s.view === 'category') {
      const L = CATS.map((c) => { const l = all.filter((i) => i.cat === c.id && i.resp !== 'sug' && !fin(i.out)); const by = (p) => l.filter((i) => i.pri === p).length; return Object.assign({}, c, { n: l.length, mine: l.filter(NA.isMine).length, mix: Object.keys(PRI).map((p) => [p, by(p)]) }); }).filter((c) => c.n).sort((a, b) => b.mine - a.mine || b.n - a.n);
      const quiet = CATS.filter((c) => !L.some((x) => x.id === c.id));
      cats = `<div class="na-cg">${L.map((c) => `<a class="na-ck ${s.cat === c.id ? 'on' : ''}" href="${P.href({ cat: s.cat === c.id ? null : c.id, kind: null, t: s.cat === c.id ? null : 'all', view: 'category' })}"><span class="na-ck-h"><b>${esc(c.l)}</b><span class="na-ck-a">${esc((AREAS.find((a) => a[0] === c.area) || [0, ''])[1])}</span></span>
        <span class="na-ck-n"><b class="num">${P.num(c.mine)}</b><span>need you · ${P.num(c.n)} open</span></span>
        <span class="na-mix">${c.mix.filter(([, v]) => v).map(([p, v]) => `<i class="${p}" style="flex:${v}" title="${PRI[p][0]}: ${v}"></i>`).join('')}</span><span class="na-ck-v">View ${P.ic('out')}</span></a>`).join('')}</div>
        ${quiet.length ? `<div class="na-quiet muted small">No open cases in: ${quiet.map((c) => (c.href ? `<a href="${c.href}">${esc(c.l)}</a>` : esc(c.l))).join(' · ')}</div>` : ''}`;
    }
    const score = (i) => (NA.isMine(i) ? 0 : 1) * 1e9 + PRI[i.pri][1] * 1e8 + (i.overdue ? 0 : 1) * 1e7 - Math.min(i.ageMin || 0, 99999);
    const ownCell = (i) => (i.owner === 'You' ? `<span class="na-who"><span class="na-av you">${esc(P.initials(D.manager.name))}</span><b>You</b></span>` : i.se && D.seById[i.se] && i.owner === D.seById[i.se].name ? `<span class="na-who">${P.av(D.seById[i.se].name, D.seById[i.se].photo, 'sm')}<span>${esc(i.owner)}</span></span>` : `<span class="na-who"><span class="na-av">${P.ic('users')}</span><span>${esc(i.owner)}</span></span>`);
    const kebab = (i) => { const pid = 'nak-' + i.id; const it = [];
      if (i.dec && NA.isMine(i)) it.push(`<div class="opt" data-act="naDecide" data-id="${esc(i.id)}" data-v="reject">Reject…</div><div class="opt" data-act="naDecide" data-id="${esc(i.id)}" data-v="ask">Ask for info…</div>`);
      if (i.se && D.seById[i.se] && !fin(i.out)) it.push(`<div class="opt" data-act="modal" data-n="task" data-se="${esc(i.se)}" data-mech="${esc(i.mech || '')}">Assign a task…</div>`);
      it.push(`<div class="opt" data-act="naOpen" data-id="${esc(i.id)}">Open case</div>`);
      return `<span style="position:relative"><button type="button" class="btn xs icon ghost na-kb" data-act="pop" data-id="${esc(pid)}" aria-label="More actions">${KEB}</button>${P.S.pop === pid ? `<div class="pop r na-pop" data-stop="1">${it.join('')}</div>` : ''}</span>`; };
    const actBtn = (i) => { if (fin(i.out)) return ''; if (i.dec && NA.isMine(i)) return `<button type="button" class="btn xs na-ab" data-act="naDecide" data-id="${esc(i.id)}" data-v="approve">${i.role === 'Forward' ? 'Forward' : 'Approve'}</button>`; if ((NA.isMine(i) || i.resp === 'sug') && i.out === 'open' && i.btn) return NA.btn(Object.assign({}, i.btn, { cls: 'na-ab' })); return `<button type="button" class="btn xs na-ab ghost" data-act="naOpen" data-id="${esc(i.id)}">View</button>`; };
    const catL = (i) => (CAT_BY[i.resp === 'sug' ? 'suggest' : i.cat] || {}).l || '';
    const nameOf = (i) => String(i.title || '').split(' · ')[0];
    const reasonOf = (i) => { const r = String(i.title || '').split(' · ').slice(1).join(' · '); return r ? r.charAt(0).toUpperCase() + r.slice(1) : (NA.meta(i).l || ''); };
    const cols = [
      // Name (bold) with its category underneath; the reason sits in its own column
      { k: 'title', l: 'Name', lock: 1, w: '230px', cls: 'na-c-case', v: (i) => nameOf(i), r: (i) => `<span class="na-case"><span class="na-ci">${P.ic(NA.meta(i).icon)}</span><span class="na-cm"><b>${esc(nameOf(i))}</b>${s.cat ? '' : `<span>${esc(catL(i))}</span>`}</span></span>` },
      { k: 'why', l: 'Reason', cls: 'na-c-why', v: (i) => reasonOf(i), r: (i) => `<span class="na-why"><b>${esc(reasonOf(i))}</b><span>${esc(i.why || '')}</span></span>` },
      { k: 'pri', l: 'Priority', w: '88px', cls: 'na-c-pri', v: score, r: (i) => `<span class="na-p ${i.pri}${i.overdue ? ' od' : ''}">${PRI[i.pri][0]}</span>` },
      { k: 'owner', l: 'Owner', w: '132px', cls: 'na-c-own', v: (i) => i.owner, r: ownCell },
      { k: 'ageMin', l: 'Due', w: '92px', cls: 'na-c-due', v: (i) => (i.overdue ? -1e9 : 0) - (i.ageMin || 0), r: (i) => `${i.due && !fin(i.out) ? `<span class="${/overdue/.test(i.due) ? 'neg b' : ''}">${esc(i.due.replace(/^due /, ''))}</span>` : `<span class="muted">${i.ageMin ? P.age(i.ageMin) + ' old' : 'today'}</span>`}` },
      { k: 'st', l: 'Status', w: '128px', cls: 'na-c-st', v: (i) => STAT(i), r: (i) => `<span class="na-st s-${i.wf}">${STAT(i)}</span>` },
      { k: 'act', l: 'Action', w: '118px', cls: 'na-c-act', nosort: 1, r: (i) => `<span class="na-acts" data-stop="1">${actBtn(i)}</span>` },
      { k: 'more', l: '', w: '44px', cls: 'na-c-more', nosort: 1, r: (i) => `<span data-stop="1">${kebab(i)}</span>` },
    ].filter(Boolean);
    const groupRow = (k, rs, cs) => {
      const t = P.S.t[s.tid]; const o = t && t.open[k]; const m = NA.meta(rs[0]); const top = rs.slice().sort((a, b) => PRI[a.pri][1] - PRI[b.pri][1])[0].pri;
      const actable = rs.filter((i) => !fin(i.out) && NA.isMine(i)); const lab = P.uniq(actable.map((i) => (i.dec ? (i.role === 'Forward' ? 'Forward' : 'Approve') : i.btn && i.btn.act && DIRECT.has(i.btn.act) && i.out === 'open' ? i.btn.l : '×')));
      const allBtn = actable.length > 1 && actable.length === rs.length && lab.length === 1 && lab[0] !== '×' ? `<button type="button" class="btn xs na-ab" data-act="naGroupAct" data-ids="${esc(actable.map((i) => i.id).join(','))}" data-l="${esc(lab[0])}">${esc(lab[0])} all ${actable.length}</button>` : '';
      return `<td colspan="${cs.length}"><span class="na-grp">${P.ic(o ? 'down' : 'right').replace('<svg ', '<svg style="width:14px;height:14px" ')}<b>${esc(m.ai ? rs[0].title : m.l)}</b><span class="muted">· ${P.num(rs.length)}</span><span class="na-p ${top}">${PRI[top][0]}</span><span class="sp"></span>${allBtn}</span></td>`;
    };
    const gDef = s.kind || s.t === 'resolved' ? null : 'k';
    if (!P.S.t[s.tid]) { const firstK = (rows.slice().sort((a, b) => score(a) - score(b))[0] || {}).k; P.S.t[s.tid] = { s: 'pri', d: 1, p: 0, q: '', sel: [], hid: null, ps: 10, g: gDef, open: firstK ? { [firstK]: true } : {} }; }
    const chips = [];
    if (s.cat) chips.push(`<span class="chip">${esc(CAT_BY[s.cat].l)}<button data-act="go" data-href="${P.href({ cat: null })}" aria-label="Remove">${ic('x', 12)}</button></span>`);
    if (s.kind) chips.push(`<span class="chip">${esc(NA.meta(all.find((i) => i.k === s.kind) || { k: s.kind, title: s.kind }).l)}<button data-act="go" data-href="${P.href({ kind: null })}" aria-label="Remove">${ic('x', 12)}</button></span>`);
    if (s.pri) chips.push(`<span class="chip">${PRI[s.pri][0]}<button data-act="go" data-href="${P.href({ pri: null })}" aria-label="Remove">${ic('x', 12)}</button></span>`);
    if (s.od) chips.push(`<span class="chip">Overdue<button data-act="go" data-href="${P.href({ od: null })}" aria-label="Remove">${ic('x', 12)}</button></span>`);
    if (s.area) chips.push(`<span class="chip">${esc((AREAS.find((a) => a[0] === s.area) || [0, s.area])[1])}<button data-act="go" data-href="${P.href({ area: null, tab: null })}" aria-label="Remove">${ic('x', 12)}</button></span>`);
    if (s.status) chips.push(`<span class="chip">${esc(WF[s.status])}<button data-act="go" data-href="${P.href({ status: null })}" aria-label="Remove">${ic('x', 12)}</button></span>`);
    return `${strip}${tabs}${cats}${chips.length ? `<div class="na-chips">${chips.join('')}<a class="linkbtn" href="#/actions">Clear all</a></div>` : ''}
      <div class="na-tbl na8">${P.table({
        id: s.tid, rows, cols, select: true, noun: 'cases', bar: false, search: (i) => i.title + ' ' + (i.sub || '') + ' ' + i.why + ' ' + i.owner + ' ' + catL(i),
        sort: { k: 'pri', d: 1 }, rowAct: { act: 'naOpen', args: (i) => ({ id: i.id }) }, pageSize: 10,
        groups: [{ k: 'k', l: 'Issue type', fn: (i) => i.k, row: groupRow, sort: (a, b, g) => { const sc = (k) => Math.min(...g[k].map(score)); return sc(a) - sc(b); } }],
        groupDefault: gDef,
        bulk: [{ l: 'Take action', act: 'naBulk', icon: 'check' }, { l: 'Mark resolved', act: 'naBulkResolved', icon: 'check' }, { l: 'Mark no effect', act: 'naBulkNoEffect', icon: 'x' }],
        empty: { t: s.t === 'mine' ? 'Nothing needs your action here' : 'No cases in this view', s: s.t === 'mine' ? 'See “Being handled” for cases others are working on.' : 'Try another tab or filter.' },
      })}</div>
      <div class="footnote na-foot">${ic('info', 13)}<span>Priority follows rules and settings (complaint windows, approval SLA ${P.cfg('approval_sla_h')} h, win-back deadline ${P.cfg('na_winback_h')} h, leave start date). Owner is who acts now; Status is where the case is in its workflow.</span></div>`;
  }

  /* =====================================================================
     Needs attention v9 — same UI language as the Command Centre.
     1) Area cards (KPI style, tick strip by priority) give the whole picture  2) plain-language sub-category chips
     3) one card + table PER issue type, each with its own columns  4) simple action labels (Approve or reject · Follow up · Save the sale · Just so you know)
     ===================================================================== */
  const SIMPLE = { nci: 'Haven’t checked in', achk: 'Failed a check-in check', late: 'Checked in late', idle: 'No activity', gps: 'Location not updating', missed: 'Missed important visits', unpub: 'Beat plan not ready', noack: 'Beat plan not opened', beatchange: 'Wants a beat change', behind: 'Falling behind', short: 'Very short visits', commit: 'Missed promises', followup: 'Follow-up tasks', nudgeesc: 'Ignoring nudges', evidence: 'Visits to check', custfu: 'Important follow-ups', complaint: 'Complaints', issue: 'Field problems & safety', hvrisk: 'Big customer not ordering', closed: 'Shop reported closed', cancel: 'Cancelled orders', return: 'Return requests', cci: 'Can’t check in', leave: 'Leave requests', kyc: 'New shop / KYC', reassign: 'Move customers', loc: 'Location fix', visitreq: 'Visit or order request' };
  const AREA9 = [['spocs', 'My SEs', 'users'], ['customers', 'Customers', 'wrench'], ['orders', 'Orders & returns', 'receipt']];
  const AREA_OF = { cci: 'spocs', leave: 'spocs', issue: 'spocs', kyc: 'customers', loc: 'customers', reassign: 'customers', visitreq: 'orders', return: 'orders', cancel: 'orders', complaint: 'customers' };
  const areaOf = (i) => AREA_OF[i.k] || ({ spocs: 'spocs', beat: 'spocs', customers: 'customers', orders: 'orders', approvals: 'spocs' }[NA.meta(i).tab] || 'spocs');
  const ACT9 = { approve: ['Approve or reject', 'ap'], follow: ['Follow up', 'fu'], save: ['Save the sale', 'sv'], info: ['Just so you know', 'in'] };
  const ACT_OF = { leave: 'approve', cci: 'approve', loc: 'approve', kyc: 'approve', reassign: 'approve', beatchange: 'approve', visitreq: 'approve', return: 'approve', unpub: 'approve', cancel: 'save', hvrisk: 'save', closed: 'info', behind: 'info', short: 'info', evidence: 'info' };
  const actOf = (i) => ACT_OF[i.k] || 'follow';
  const SIMPLE_PRI = { critical: 'Urgent', high: 'High', medium: 'Normal', low: 'Low' };
  const priTag = (i) => `<span class="na-p ${i.pri}${i.overdue ? ' od' : ''}">${SIMPLE_PRI[i.pri] || i.pri}</span>`;
  const seCell = (id) => { const se = D.seById[id]; return se ? `<span class="na-who">${P.av(se.name, se.photo, 'sm')}<span class="na9-t"><b>${esc(se.name)}</b><small>${esc(P.storeName(se.store))}</small></span></span>` : '<span class="muted">—</span>'; };
  const mechCell = (id) => { const m = D.mechById[id]; return m ? `<span class="na-who"><span class="na-av">${P.ic('wrench')}</span><span class="na9-t"><b>${esc(m.name)}</b><small>${esc(P.storeName(m.store))}</small></span></span>` : '<span class="muted">—</span>'; };
  const two = (b, s2) => `<span class="na9-t"><b>${esc(b || '—')}</b>${s2 ? `<small>${esc(s2)}</small>` : ''}</span>`;
  const reasonTxt = (i) => { const r = String(i.title || '').split(' · ').slice(1).join(' · '); return r ? r.charAt(0).toUpperCase() + r.slice(1) : (i.why || ''); };
  const dueCell = (i) => (i.due && !fin(i.out) ? `<span class="${/overdue/.test(i.due) ? 'neg b' : ''}">${esc(i.due.replace(/^due /, ''))}</span>` : `<span class="muted">${P.age(i.ageMin || 0)}</span>`);
  const visitsToday = (id) => { const b = D.beats[id]; if (!b) return '—'; const d = b.visits.filter((v) => v.status === 'done').length; return `${d} / ${b.visits.length}`; };
  const hiToday = (id) => { const b = D.beats[id]; return b ? b.visits.filter((v) => v.prio === 'High').length : 0; };
  // Column sets: every issue type gets the columns that matter for that decision
  const C = {
    spoc: { k: 'se', l: 'SE', w: '220px', v: (i) => (D.seById[i.se] || {}).name || '', r: (i) => seCell(i.se) },
    cust: { k: 'mech', l: 'Customer', w: '220px', v: (i) => (D.mechById[i.mech] || {}).name || '', r: (i) => mechCell(i.mech) },
    custT: { k: 'mech', l: 'Customer', w: '220px', v: (i) => i.title, r: (i) => (i.mech ? mechCell(i.mech) : two(String(i.title).split(' · ')[0])) },
    what: { k: 'why', l: 'What happened', v: (i) => reasonTxt(i), r: (i) => two(reasonTxt(i), i.why) },
    detail: { k: 'sub', l: 'Details', v: (i) => i.sub, r: (i) => `<span class="na9-s">${esc(i.sub || '')}</span>` },
    visits: { k: 'vt', l: 'Visits today', w: '110px', v: (i) => visitsToday(i.se), r: (i) => `<b class="num">${visitsToday(i.se)}</b>` },
    hi: { k: 'hi', l: 'Important visits', w: '130px', v: (i) => hiToday(i.se), r: (i) => `<b class="num">${hiToday(i.se)}</b>` },
    leave: { k: 'when', l: 'Leave', w: '170px', v: (i) => i.when, r: (i) => two(`${i.lkind || ''} leave`, i.when) },
    reason: { k: 'reason', l: 'Reason', v: (i) => i.reason || i.sub, r: (i) => `<span class="na9-s">${esc(i.reason || String(i.sub || '').split(' · ')[0])}</span>` },
    amount: { k: 'amount', l: 'Order value', w: '120px', v: (i) => i.amount || 0, r: (i) => `<b class="num">${i.amount ? P.inr(i.amount) : '—'}</b>` },
    gap: { k: 'gap', l: 'No order for', w: '120px', v: (i) => i.gap || 0, r: (i) => `<b class="num neg">${i.gap != null ? i.gap + ' days' : '—'}</b>` },
    byspoc: { k: 'se', l: 'SE', w: '170px', v: (i) => (D.seById[i.se] || {}).name || '', r: (i) => `<span class="na9-s">${esc((D.seById[i.se] || {}).name || '—')}</span>` },
    open: { k: 'ageMin', l: 'Open for', w: '100px', v: (i) => i.ageMin || 0, r: (i) => `<span class="${i.overdue ? 'neg b' : ''}">${P.age(i.ageMin || 0)}</span>` },
    due: { k: 'due', l: 'Due', w: '110px', v: (i) => (i.overdue ? -1e9 : 0) - (i.ageMin || 0), r: dueCell },
    pri: { k: 'pri', l: 'Priority', w: '96px', v: (i) => PRI[i.pri][1], r: priTag },
  };
  const COLS = {
    nci: ['spoc', 'what', 'visits', 'open', 'pri'], late: ['spoc', 'what', 'visits', 'open', 'pri'], idle: ['spoc', 'what', 'visits', 'open', 'pri'], gps: ['spoc', 'what', 'visits', 'open', 'pri'],
    missed: ['spoc', 'what', 'hi', 'visits', 'pri'], unpub: ['spoc', 'detail', 'hi', 'open', 'pri'], noack: ['spoc', 'detail', 'hi', 'open', 'pri'], beatchange: ['spoc', 'detail', 'open', 'pri'],
    behind: ['spoc', 'what', 'detail', 'pri'], short: ['spoc', 'what', 'detail', 'pri'], evidence: ['spoc', 'what', 'detail', 'pri'], commit: ['spoc', 'what', 'detail', 'due', 'pri'], followup: ['spoc', 'what', 'detail', 'due', 'pri'], nudgeesc: ['spoc', 'what', 'detail', 'open', 'pri'],
    leave: ['spoc', 'leave', 'reason', 'visits', 'due', 'pri'], cci: ['spoc', 'reason', 'detail', 'open', 'pri'], achk: ['spoc', 'what', 'detail', 'open', 'pri'], issue: ['spoc', 'what', 'detail', 'open', 'pri'],
    complaint: ['custT', 'what', 'byspoc', 'open', 'due', 'pri'], custfu: ['custT', 'what', 'byspoc', 'due', 'pri'], hvrisk: ['custT', 'gap', 'detail', 'pri'], closed: ['custT', 'detail', 'pri'],
    kyc: ['custT', 'detail', 'open', 'pri'], loc: ['spoc', 'detail', 'open', 'pri'], reassign: ['spoc', 'what', 'detail', 'open', 'pri'],
    cancel: ['custT', 'amount', 'detail', 'due', 'pri'], return: ['spoc', 'what', 'detail', 'open', 'pri'], visitreq: ['spoc', 'what', 'detail', 'open', 'pri'],
  };
  const DEF_COLS = ['spoc', 'what', 'detail', 'due', 'pri'];
  // Business sections (how a Manager thinks about the day) → sub-categories = issue types
  const SEC9 = [
    ['team', 'SEs needing attention', 'users', 'People who are late, idle or off plan', ['nci', 'achk', 'late', 'idle', 'gps', 'missed', 'noack']],
    ['approve', 'Requests to approve', 'check', 'Someone is waiting for your yes or no', ['leave', 'cci', 'beatchange', 'loc', 'kyc', 'reassign', 'return', 'visitreq']],
    ['cust', 'Customer problems', 'alert', 'A customer is unhappy or something went wrong', ['issue', 'complaint', 'closed', 'custfu']],
    ['sales', 'Sales slipping away', 'rupee', 'Orders or customers we could lose', ['cancel', 'hvrisk']],
    ['coach', 'SEs who need coaching', 'chart', 'Falling behind: needs a talk, not a task', ['behind', 'short', 'commit', 'followup', 'nudgeesc', 'evidence']],
  ];
  const SEC_OF = {}; SEC9.forEach(([id, , , , ks]) => ks.forEach((k) => { SEC_OF[k] = id; }));
  const secOf = (i) => SEC_OF[i.k] || 'coach';
  const OWN9 = [['mine', 'Needs me'], ['handled', 'Waiting on others'], ['sug', 'Suggestions'], ['resolved', 'Done']];
  // Tick strip (same markup/classes as the Command Centre); used when the shared one isn't loaded
  const tick9 = (o) => { if (P.tickStrip) return P.tickStrip(o); const n = o.n || 36; const segs = (o.segs || []).filter((x) => x.v > 0); const t = segs.reduce((a, x) => a + x.v, 0) || 1; let acc = 0; const edges = segs.map((x) => (acc += x.v / t)); const ticks = [];
    for (let i = 0; i < n; i++) { const pos = (i + 0.5) / n; const k = edges.findIndex((e) => pos <= e + 1e-9); const sg = segs[k < 0 ? segs.length - 1 : k]; ticks.push(sg ? `<i class="f" style="background:${sg.c}" title="${esc(sg.l)}"></i>` : '<i class="e"></i>'); }
    return `<div class="tk"><span class="tk-r" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${ticks.join('')}</span></div>`; };
  P.A.na9T = (d) => { P.S.na9o = P.S.na9o || {}; P.S.na9o[d.k] = !P.S.na9o[d.k]; };
  function render(R) {
    if (P.clearNonGeo) P.clearNonGeo();
    const q = R.q; const all = NA.items().filter((i) => i.k !== 'unpub');
    const t = OWN9.some((x) => x[0] === q.t) ? q.t : 'mine';
    const area = AREA9.some((a) => a[0] === q.area) ? q.area : '';
    const sub = q.kind || ''; const act = ACT9[q.act] ? q.act : '';
    const inTab = tabOK(t === 'mine' ? 'mine' : t);
    const pool = all.filter((i) => inTab(i) && (i.resp !== 'sug' || t === 'sug'));
    const mine = all.filter(NA.isMine);
    const val = (l) => P.sum(l, (i) => i.amount || 0);
    // 1 · Area cards: one KPI card per area + the total, each with a priority tick strip
    const PRI_C = { critical: '#c8423b', high: '#e8833a', medium: '#163a7f', low: '#c9d4ea' };
    const mixBar = (l) => tick9({ segs: ['critical', 'high', 'medium', 'low'].map((p) => ({ v: l.filter((i) => i.pri === p).length, c: PRI_C[p], l: SIMPLE_PRI[p] })), n: 36 });
    const worst = (l) => { const w = l.slice().sort((a, b) => PRI[a.pri][1] - PRI[b.pri][1] || (b.ageMin || 0) - (a.ageMin || 0))[0]; return w ? `<span class="${w.pri === 'critical' || w.overdue ? 'neg' : ''}">${esc(SIMPLE[w.k] || NA.meta(w).l)}</span>` : 'nothing waiting'; };
    const urgentTag = (l) => { const u = l.filter((i) => i.pri === 'critical').length, od = l.filter((i) => i.overdue).length; return u ? P.ktag(`${u} urgent`, 'dn') : od ? P.ktag(`${od} late`, 'wn') : P.ktag('on time', 'up'); };
    const actBtn9 = (i) => { if (fin(i.out)) return ''; if (i.dec && NA.isMine(i)) return `<button type="button" class="btn xs na-ab" data-act="naDecide" data-id="${esc(i.id)}" data-v="approve">${i.role === 'Forward' ? 'Send to boss' : 'Approve'}</button>`; if (i.btn && i.btn.act) return `<button type="button" class="btn xs na-ab ghost" data-act="${i.btn.act}" ${Object.entries(i.btn.args || {}).map(([a, v]) => `data-${a}="${esc(v)}"`).join(' ')}>${esc(i.btn.l)}</button>`; return `<button type="button" class="btn xs na-ab ghost" data-act="naOpen" data-id="${esc(i.id)}">Open</button>`; };
    const sev9 = (L) => { const c = L.filter((i) => i.pri === 'critical').length, late = L.filter((i) => i.overdue).length, h = L.filter((i) => i.pri === 'high').length;
      return c ? ['crit', 'Critical'] : late >= 3 || h / L.length > .5 ? ['high', 'High'] : late || h ? ['med', 'Medium'] : ['low', 'Low']; };
    const sevTag = (L) => { const [c, l] = sev9(L); return `<span class="na9-sev s-${c}"><i></i>${l}</span>`; };
    const block = (k, L) => {
      const m = NA.meta(L[0]); const cols = (COLS[k] || DEF_COLS).map((c) => Object.assign({}, C[c]));
      cols.push({ k: 'act', l: '', w: '120px', nosort: 1, r: (i) => `<span class="na-acts" data-stop="1">${actBtn9(i)}</span>` });
      const tid = 'na9-' + t + '-' + k; const v = val(L); const a9 = ACT9[actOf(L[0])];
      const urgent = L.filter((i) => i.pri === 'critical').length, late = L.filter((i) => i.overdue).length;
      const ids = L.filter((i) => NA.isMine(i) && i.dec && !fin(i.out)).map((i) => i.id);
      const bulk = ids.length > 1 ? `<button type="button" class="btn xs na-ab" data-act="naGroupAct" data-ids="${esc(ids.join(','))}" data-l="Approve">Approve all ${ids.length}</button>` : '';
      const open = !!sub || !!(P.S.na9o || {})[k];
      return `<section class="cc5 na9-b na9-l-${sev9(L)[0]} ${open ? 'open' : ''}" id="na9-${esc(k)}"><div class="c5-h na9-hd" data-act="na9T" data-k="${esc(k)}" role="button" aria-expanded="${open}"><span class="na9-chev">${P.ic(open ? 'down' : 'right')}</span><div class="c5-ht"><h3><span class="na9-ic">${P.ic(m.icon || 'alert')}</span>${esc(SIMPLE[k] || m.l)}<span class="c5-nacount">${P.num(L.length)}</span>${sevTag(L)}${late ? `<span class="na9-sev s-late"><i></i>${late} late</span>` : ''}</h3>${v ? `<div class="c5-sub">${[v ? `<b>${P.inr(v)}</b> in order value` : ''].filter(Boolean).join(' · ')}</div>` : ''}</div><div class="c5-r" data-stop="1">${bulk}</div></div>
        ${open ? '' : '<!--'}<div class="na9-tbl">${P.table({ id: tid, rows: L, cols, select: true, noun: 'cases', bar: false, search: (i) => i.title + ' ' + (i.sub || '') + ' ' + (i.why || ''), sort: { k: 'pri', d: 1 }, rowAct: { act: 'naOpen', args: (i) => ({ id: i.id }) }, pageSize: sub ? 10 : 5,
          bulk: [{ l: 'Take action', act: 'naBulk', icon: 'check' }, { l: 'Mark done', act: 'naBulkResolved', icon: 'check' }], empty: { t: 'Nothing here', s: '' } })}</div>${open ? '' : '-->'}</section>`; };
    const waiting = t === 'handled';
    const secQ = SEC9.some((x) => x[0] === q.sec) ? q.sec : '';
    const other = all.filter((i) => i.resp === 'other' && !fin(i.out)); const stuck = other.filter((i) => i.overdue);
    const worstL = (l) => { const w = l.slice().sort((a, b) => PRI[a.pri][1] - PRI[b.pri][1] || (b.ageMin || 0) - (a.ageMin || 0))[0]; if (!w) return 'nothing waiting'; const n = l.filter((i) => i.k === w.k).length; return `<span class="${w.pri === 'critical' || w.overdue ? 'neg' : ''}">${P.num(n)} ${esc((SIMPLE[w.k] || NA.meta(w).l).toLowerCase())}</span>`; };
    const moneyLine = (id, L) => { if (id !== 'sales') return `<b>${P.num(L.filter((i) => i.overdue).length)}</b> late`; const c = L.filter((i) => i.k === 'cancel'); return `<b>${P.inr(val(c))}</b> in cancelled orders`; };
    // 1 · One card per business section + Waiting on others
    // One number + one plain line per card (no repeated counts). Team card counts PEOPLE, not cases.
    const top2 = (L) => Object.entries(P.groupBy(L, (i) => i.k)).sort((a, b) => b[1].length - a[1].length).slice(0, 2).map(([k, l]) => `${P.num(id9(k, l))} ${esc((SIMPLE[k] || k).toLowerCase())}`).join(' · ');
    function id9(k, l) { return k === 'cancel' || k === 'hvrisk' || k === 'complaint' || k === 'issue' ? l.length : P.uniq(l.map((i) => i.se).filter(Boolean)).length || l.length; }
    const cards = `<div class="c5-row na-kpis na9-kpis na9-k4">${SEC9.filter(([id]) => id !== 'coach').map(([id, l, ic9]) => { const L = mine.filter((i) => secOf(i) === id); const urg = L.filter((i) => i.pri === 'critical').length;
      const big = id === 'team' ? `${P.num(P.uniq(L.map((i) => i.se).filter(Boolean)).length)}<small> SEs</small>` : id === 'sales' ? P.inr(val(L.filter((i) => i.k === 'cancel'))) : P.num(L.length);
      const nC = L.filter((i) => i.k === 'cancel').length, nH = L.filter((i) => i.k === 'hvrisk').length; const line = id === 'sales' ? [nC ? `${P.num(nC)} cancelled orders` : '', nH ? `${P.num(nH)} big customers not ordering` : ''].filter(Boolean).join(' · ') : top2(L);
      return P.kpiCard({ l, icon: ic9, tone: urg ? 'na9-hot' : '', href: P.href({ sec: secQ === id ? null : id, t: null, kind: null }), v: big, on: !waiting && secQ === id, chip: urg ? P.ktag(`${urg} urgent`, 'dn') : '', vs: line, bar: '', foot: [] }); }).join('')}
      </div>`;
    // 2 · Sections → sub-categories (each sub-category is a collapsible card with its own table)
    const src = waiting ? other : mine;
    const pv = PRI[q.pv] ? q.pv : '';
    const pbar = `<div class="na9-pbar"><span class="na9-pl">Show</span><div class="seg">${[['', 'By category', src.length], ...Object.keys(PRI).map((p) => [p, PRI[p][0], src.filter((i) => i.pri === p).length])].map(([p, l, n]) => `<a class="${pv === p ? 'on' : ''}" href="${P.href({ pv: p || null, sec: null, kind: null })}">${p ? `<span class="na9-pd d-${p}"></span>` : ''}${esc(l)} <b>${P.num(n)}</b></a>`).join('')}</div></div>`;
    const flat = () => { const L = src.filter((i) => i.pri === pv);
      const cols = [Object.assign({}, C.spoc), { k: 'cat9', l: 'What', w: '220px', v: (i) => SIMPLE[i.k] || NA.meta(i).l, r: (i) => `<b>${esc(SIMPLE[i.k] || NA.meta(i).l)}</b><div class="na9-s">${esc((SEC9.find((x) => x[0] === secOf(i)) || [])[1] || '')}</div>` }, { k: 'why', l: 'Why', v: (i) => i.why || i.title || '', r: (i) => `<span class="na9-t">${esc(i.why || i.title || '')}</span>${i.overdue ? ' <span class="na9-sev s-late"><i></i>Late</span>' : ''}` },
        { k: 'act', l: '', w: '120px', nosort: 1, r: (i) => `<span class="na-acts" data-stop="1">${actBtn9(i)}</span>` }];
      return `<section class="cc5 na9-b open"><div class="c5-h"><div class="c5-ht"><h3>${esc(PRI[pv][0])} · all categories <span class="c5-nacount">${P.num(L.length)}</span></h3><div class="c5-sub">Everything at this priority in one list, oldest first</div></div></div>
        <div class="na9-tbl">${P.table({ id: 'na9-pv-' + pv, rows: L.slice().sort((a, b) => (b.ageMin || 0) - (a.ageMin || 0)), cols, select: true, noun: 'cases', bar: false, rowAct: { act: 'naOpen', args: (i) => ({ id: i.id }) }, pageSize: 15, bulk: [{ l: 'Take action', act: 'naBulk', icon: 'check' }, { l: 'Mark done', act: 'naBulkResolved', icon: 'check' }], empty: { t: 'Nothing at this priority', s: '' } })}</div></section>`; };
    const sections = SEC9.filter(([id]) => !secQ || secQ === id).map(([id, l, ic9, sub9]) => {
      const L = src.filter((i) => secOf(i) === id); if (!L.length) return '';
      const kinds = Object.entries(P.groupBy(L, (i) => i.k)).map(([k, l2]) => ({ k, l: l2, top: Math.min(...l2.map((i) => PRI[i.pri][1])) })).sort((a, b) => a.top - b.top || b.l.length - a.l.length);
      const show = sub ? kinds.filter((x) => x.k === sub) : kinds; if (!show.length) return '';
      return `<div class="na9-sec na9-l-${sev9(L)[0]}"><div class="na9-sh"><span class="na9-sic">${P.ic(ic9)}</span><div><h2>${esc(l)} <span class="c5-nacount">${P.num(L.length)}</span>${sevTag(L)}</h2><p>${esc(sub9)}</p></div></div>
        <div class="na9-blocks">${show.map((x) => block(x.k, x.l)).join('')}</div></div>`; }).join('');
    const blocks = pv ? flat() : sections || `<section class="cc5 na9-b"><div class="c5-empty">${waiting ? 'Nothing is waiting on others.' : 'Nothing needs you right now.'}</div></section>`;
    const auto = all.filter((i) => fin(i.out)).length;
    return `<div class="c5 na9">${cards}
      ${pbar}${blocks}
      <div class="footnote na-foot">${ic('info', 13)}<span>${P.num(auto)} cases already closed or handled automatically. Priority follows the rules in Settings (complaint windows, approval time ${P.cfg('approval_sla_h')} h, win-back deadline ${P.cfg('na_winback_h')} h).</span></div></div>`;
  }


  P.C.naF = (v, el) => { const k = el.dataset.k; const patch = { [k]: v || null, resp: null, lane: null, show: null }; if (k === 't' && v === 'mine') patch.t = null; P.keepPop = true; P.go(P.href(patch)); return false; };

  // Nudge history, templates, compose and rules now live under Settings (#/admin) and the Broadcast modal.
  P.acViews = { nudges: () => nudges(), templates: () => templates(), rules: () => rules(), contacts: () => contacts() };
  const bc0 = P.modals.broadcast;
  P.modals.broadcast = (m) => { const o = bc0(m); return o; };

  P.A.acFG = (d) => { S.fg = S.fg === d.v ? '' : d.v; P.resetPages(); };
  P.A.acStatusF = (d) => { P.S.f.astatus = P.list(d.v); P.resetPages(); };
  const selIds = (d) => P.list(d.ids).filter((id) => { const a = D.alerts.find((x) => x.id === id); return a && inScope(a); });
  P.A.acBulk = (d) => { const ids = selIds(d); ids.forEach((id) => P.setAlert(id, 'Acknowledged', 'Bulk')); P.S.t[d.t].sel = []; P.toast(ids.length + ' alerts acknowledged'); };
  P.A.acBulkSnooze = (d) => { const ids = selIds(d); ids.forEach((id) => P.setAlert(id, 'Snoozed', 'Bulk · 2 h')); P.S.t[d.t].sel = []; P.toast(ids.length + ' alerts snoozed for 2 h'); };
  P.A.acBulkResolve = (d) => {
    const ids = selIds(d); const crit = ids.filter((id) => D.alerts.find((x) => x.id === id).sev === 'critical'); const ok = ids.filter((id) => !crit.includes(id));
    ok.forEach((id) => P.setAlert(id, 'Resolved', 'Bulk resolve'));
    P.S.t[d.t].sel = crit;
    P.toast(crit.length ? `${ok.length} resolved · ${crit.length} critical kept — resolve individually` : ok.length + ' alerts resolved', { err: crit.length && !ok.length });
  };
  P.A.acBulkNudge = (d) => { const ses = P.uniq(selIds(d).map((id) => D.alerts.find((x) => x.id === id).se).filter(Boolean)); if (!ses.length) { P.toast('No SEs linked to these alerts', { err: 1 }); return; } P.S.modal = { n: 'nudge', ses: ses.join(',') }; };

  /* ---------- Alert drawer ---------- */
  P.drawers.alert = (o) => {
    const a = D.alerts.find((x) => x.id === o.id);
    if (!a) return { title: 'Alert not found', body: P.empty('This alert no longer exists', '') };
    const se = a.se ? D.seById[a.se] : null; const m = a.mech ? D.mechById[a.mech] : null; const ord = a.order ? D.orderById[a.order] : null;
    const cmp = a.complaint ? D.complaints.find((c) => c.id === a.complaint) : null;
    const b = se ? D.beats[se.id] : null;
    const nud = D.nudges.filter((n) => n.alert === a.id); const tks = D.tasks.filter((t) => t.alert === a.id);
    const prevSe = se ? D.alerts.filter((x) => x.se === se.id && x.id !== a.id).slice(0, 4) : [];
    const metrics = [];
    if (se) {
      metrics.push(['MTD pace', P.pct(se.pace)], ['Attendance', P.ATT[se.att.status][0] + (se.att.time ? ' · ' + se.att.time : '')], ['Activity', P.ACT[se.act.status][0] + (se.act.gpsAgo != null ? ' · GPS ' + se.act.gpsAgo + ' min ago' : '')]);
      if (b) metrics.push(['Today’s visits', `${b.visits.filter((v) => v.status === 'done').length} done · ${b.visits.filter((v) => v.status === 'missed').length} missed · ${b.visits.length} planned`]);
    }
    if (m) metrics.push(['Mechanic', `${D.lifeLabels[m.life]} · last order ${P.daysAgo(m.lastOrderDays)} · ${P.inr(m.gmvLife)} lifetime`]);
    if (ord) metrics.push(['Order', `${ord.id} · ${P.inr(ord.amount, { full: 1 })} · ${ord.status}`]);
    const why = {
      nci: 'No attendance check-in 15 min after the 8:00 reporting time (rule NR-01, illustrative).', late: 'Check-in after 8:15 (illustrative threshold).', missed: 'Two or more High/Medium priority visits passed their slot without a check-in.',
      hpinactive: 'A high performer has been idle over 90 minutes during work hours.', novisit: 'No visit check-in for 120 minutes during work hours (NR-03).', behind: 'Below 80% of target in 3 of the last 4 weeks (illustrative rule).',
      short: 'Four or more visits under 5 minutes this week (illustrative).', noack: 'Plan published but not opened in 60 minutes (NR-05).', gps: 'No GPS update for 30+ minutes while on duty. GPS alone is not proof of activity.',
      hvrisk: 'High-potential mechanic with no recent order. Inactivity threshold awaits client confirmation.', complaint: 'Complaint open over 48 hours (NR-08).', cancel: 'Order over ₹4,000 cancelled in the last day.',
    }[a.type] || 'Flagged by a system rule.';
    const done = a.status === 'Resolved';
    const acts = [];
    if (se) acts.push(`<button class="btn sm" data-act="call" data-se="${se.id}" data-alert="${a.id}">${P.ic('phone')}Call SE</button>`, `<button class="btn sm" data-act="message" data-se="${se.id}" data-alert="${a.id}">${P.ic('msg')}Message</button>`, `<button class="btn sm" data-act="nudge" data-se="${se.id}" data-alert="${a.id}">${P.ic('send')}Send nudge</button>`);
    acts.push(`<button class="btn sm" data-act="task" data-se="${a.se || ''}" data-mech="${a.mech || ''}" data-alert="${a.id}" data-title="${esc(a.next)}">${P.ic('check')}Assign task</button>`);
    if (se) acts.push(`<a class="btn sm" href="${P.L.se(se.id)}">${P.ic('users')}Review SE</a>`, `<a class="btn sm" href="#/beat/${se.id}?replan=1">${P.ic('route')}Change beat plan</a>`);
    if (m) acts.push(`<a class="btn sm" href="${P.L.mech(m.id)}">${P.ic('wrench')}Review mechanic</a>`, `<a class="btn sm" href="#/mechanic/${m.id}?tab=profile">${P.ic('swap')}Reassign</a>`);
    if (cmp) acts.push(`<button class="btn sm" data-act="drawer" data-n="complaint" data-id="${cmp.id}">${P.ic('receipt')}Open complaint</button>`);
    return {
      pre: `<div class="row gap4 mb8">${P.sevB(a.sev)}${statusB(a.status)}<span class="badge out">${esc(a.cat)}</span><span class="muted small">${a.id}</span></div>`,
      title: esc(a.title), sub: `${esc(affected(a))} · ${esc(P.geoLine(a))} · raised ${P.ago(a.ageMin)}`, wide: true,
      body: `<div class="grid g2">
          <div class="card flat tight"><div class="sec-t">What happened</div><div>${esc(a.evidence)}</div><div class="sec-t mt12">Why the system flagged it</div><div class="small">${esc(why)}</div></div>
          <div class="card flat tight"><div class="sec-t">Possible business impact</div><div class="b">${esc(a.impact)}</div><div class="sec-t mt12">Recommended action</div><div class="row">${P.ic('sparkle').replace('<svg ', '<svg style="width:15px;height:15px;color:var(--blue-500)" ')}<b>${esc(a.next)}</b></div></div>
        </div>
        ${metrics.length ? `<div><div class="sec-t">Supporting metrics</div>${P.kvList(metrics)}</div>` : ''}
        <div><div class="sec-t">Related</div><div class="row wrap gap12">${se ? P.who(se) : ''}${m ? P.mechA(m) : ''}${ord ? `<a class="btn xs" href="${P.L.order(ord.id)}">${P.ic('receipt')}${ord.id}</a>` : ''}${b && a.type === 'missed' ? `<a class="btn xs" href="${P.L.beat(se.id)}">${P.ic('route')}Today’s beat</a>` : ''}</div></div>
        <div><div class="sec-t">Actions</div><div class="row wrap">${acts.join('')}</div><div class="row mt8 small">${P.permBadge('mech.reassign.cross')}<span class="muted">Reassigning across dark stores needs approval.</span></div></div>
        <div><div class="sec-t">Interventions on this alert</div>${nud.length || tks.length ? `<div class="list">${nud.map((n) => `<div class="li">${P.ic('send').replace('<svg ', '<svg style="width:14px;height:14px;color:var(--blue)" ')}<div class="lm"><div class="lt"><span>${esc(n.text)}</span></div><div class="ls">${esc(n.source)} · ${P.ago(n.sentAgo)}</div></div>${P.badge(n.status, n.status === 'Completed' ? 'pos' : 'info')}</div>`).join('')}${tks.map((t) => `<div class="li">${P.ic('check').replace('<svg ', '<svg style="width:14px;height:14px;color:var(--green)" ')}<div class="lm"><div class="lt"><span>${esc(t.title)}</span></div><div class="ls">Task · due ${esc(t.due)}</div></div>${P.badge(t.status, t.status === 'Done' ? 'pos' : 'info')}</div>`).join('')}</div>` : '<div class="muted small">None yet. Actions you take here are linked and tracked.</div>'}
        ${prevSe.length ? `<div class="sec-t mt12">Previous alerts for this SE</div><div class="list">${prevSe.map((x) => `<div class="li click" data-act="drawer" data-n="alert" data-id="${x.id}">${P.sevDot(x.sev)}<div class="lm"><div class="lt"><span>${esc(x.title)}</span></div><div class="ls">${P.age(x.ageMin)} · ${esc(x.status)}</div></div></div>`).join('')}</div>` : ''}</div>
        <div><div class="sec-t">Audit trail</div>${P.timeline(a.history.slice().reverse().map((h) => ({ t: h.at.replace('Today ', ''), h: `<b>${esc(h.by)}</b> · ${esc(h.note)}`, c: /Resolved/.test(h.note) ? 'g' : /Escalated/.test(h.note) ? 'o' : '' })))}</div>
        <div class="note">Owner: <b>${esc(a.owner)}</b> · AI and rule flags never penalise an SE on their own.</div>`,
      foot: done ? `<span class="muted small">Resolved.</span><span class="sp"></span><button class="btn" data-act="acReopen" data-id="${a.id}">${P.ic('undo')}Reopen</button>`
        : `${a.status === 'New' ? `<button class="btn" data-act="acAck" data-id="${a.id}">${P.ic('check')}Acknowledge</button>` : ''}
          <span style="position:relative"><button class="btn" data-act="pop" data-id="ac-snz">${P.ic('clock')}Snooze</button>${P.S.pop === 'ac-snz' ? `<div class="pop" data-stop="1" style="bottom:42px;top:auto">${['1 h', '2 h', 'Until tomorrow 9:00'].map((x) => `<div class="opt" data-act="acSnooze" data-id="${a.id}" data-v="${x}">${x}</div>`).join('')}</div>` : ''}</span>
          <button class="btn" data-act="modal" data-n="acEscalate" data-id="${a.id}">${P.ic('flag')}Escalate</button><span class="sp"></span>
          <button class="btn primary" data-act="modal" data-n="acResolve" data-id="${a.id}">${P.ic('check')}Resolve</button>`,
    };
  };
  P.A.acAck = (d) => { P.setAlert(d.id, 'Acknowledged'); P.toast('Acknowledged'); };
  P.A.acSnooze = (d) => { P.setAlert(d.id, 'Snoozed', d.v); P.S.drawer = null; P.toast('Snoozed · ' + d.v + ' · it will return to Needs Attention'); };
  P.A.acReopen = (d) => { P.setAlert(d.id, 'New', 'Reopened'); P.toast('Alert reopened'); };
  P.modals.acResolve = (o) => {
    const a = D.alerts.find((x) => x.id === o.id) || {};
    return { title: 'Resolve alert', sub: esc(a.title || ''), body: `<div class="form"><div class="fld"><span class="lb">Outcome</span><div class="radio-cards">${['Issue fixed', 'Action taken — monitor', 'No action needed', 'False alert'].map((x, i) => `<label><input type="radio" name="out" value="${x}" ${i ? '' : 'checked'}><span>${x}</span></label>`).join('')}</div></div><div class="fld"><label for="ac-rn">Note</label><textarea class="inp" id="ac-rn" name="note" placeholder="What was done? Visible in the audit trail."></textarea></div></div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="acResolveDo" data-id="${esc(o.id)}">${P.ic('check')}Resolve</button>` };
  };
  P.A.acResolveDo = (d) => { const v = P.vals('.modal'); P.setAlert(d.id, 'Resolved', (v.out || 'Issue fixed') + (v.note ? ' · ' + v.note : '')); P.S.modal = null; P.S.drawer = null; P.toast('Alert resolved', { undo: 'acReopenT', args: { id: d.id } }); };
  P.A.acReopenT = (d) => { P.setAlert(d.id, 'New', 'Undo resolve'); P.S.toasts = P.S.toasts.filter((t) => t.id !== +d.tid); };
  P.modals.acEscalate = (o) => {
    const a = D.alerts.find((x) => x.id === o.id) || {};
    return { title: 'Escalate to VP', sub: `${esc(a.title || '')} → ${esc(D.manager.reportsTo.name)}`, body: `<div class="form"><div class="row">${P.permBadge('alert.escalate')}</div><div class="fld"><label for="ac-er">Reason</label><textarea class="inp" id="ac-er" name="reason" placeholder="Why does this need the VP?"></textarea></div><div class="note">Escalation path: SE → Manager → VP. You stay informed of the outcome.</div></div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="acEscalateDo" data-id="${esc(o.id)}">${P.ic('flag')}Escalate</button>` };
  };
  P.A.acEscalateDo = (d) => {
    const v = P.vals('.modal');
    if (typeof document !== 'undefined' && document.getElementById && document.getElementById('ac-er') && !v.reason) { document.getElementById('ac-er').classList.add('err'); P.toast('Add a reason to escalate', { err: 1 }); return false; }
    P.setAlert(d.id, 'Escalated', v.reason || 'Escalated'); P.S.modal = null; P.toast('Escalated to ' + D.manager.reportsTo.name);
  };

  P.A.acAKind = (d) => { S.akind = d.v; };
  const appr = (id) => D.approvals.find((x) => x.id === id);
  P.A.acApprove = (d) => { const x = appr(d.id); if (!x) return; x.status = 'Approved'; P.log('Approved ' + x.kind + ' · ' + D.seById[x.se].name); P.toast(x.kind + ' approved · SE notified'); };
  P.A.acForward = (d) => { const x = appr(d.id); if (!x) return; x.status = 'Forwarded to VP'; P.log('Forwarded ' + x.kind + ' to VP'); P.toast('Forwarded to ' + D.manager.reportsTo.name); };
  P.A.acUndoAppr = (d) => { const x = appr(d.id); if (x) { x.status = 'Pending'; delete x.reason; } };
  P.modals.acReject = (o) => { const x = appr(o.id) || {}; return { title: 'Reject request', sub: esc(x.kind || ''), body: `<div class="fld"><label for="ac-rr">Reason (shared with the SE)</label><textarea class="inp" id="ac-rr" name="reason" placeholder="e.g. Please complete the priority visits first"></textarea></div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn danger fill" data-act="acRejectDo" data-id="${esc(o.id)}">Reject</button>` }; };
  P.A.acRejectDo = (d) => { const x = appr(d.id); if (!x) return; const v = P.vals('.modal'); x.status = 'Rejected'; x.reason = v.reason || 'No reason given'; P.log('Rejected ' + x.kind); P.S.modal = null; P.toast('Request rejected · SE notified'); };

  /* ---------- AI Recommendations ---------- */
  function recs() {
    const ses = P.ses(); const out = [];
    const nci = ses.filter((s) => (s.att.status === 'nci' || s.att.status === 'absent') && D.beats[s.id].visits.some((v) => v.prio === 'High' && v.status !== 'done'));
    if (nci.length) out.push({ id: 'r-replan', t: `Reassign priority visits of ${nci.length} absent SEs`, noticed: `${nci.length} SEs have not checked in; ${P.sum(nci, (s) => D.beats[s.id].visits.filter((v) => v.prio === 'High').length)} High-priority visits are open.`, matters: `${P.inr(P.sum(nci, (s) => P.sum(D.beats[s.id].visits.filter((v) => v.prio === 'High'), 'expected')))} opportunity at risk today.`, action: 'Open replanning with suggested receiving SEs in the same dark store', conf: 0.88, data: nci.map((s) => esc(s.name) + ' · ' + esc(P.storeName(s.store))).join(', '), kind: 'link', href: '#/beat?tab=replan', tab: 'beat', n: nci.length });
    const wb = P.mechs((m) => m.winback && m.se && m.potential === 'High').slice(0, 8);
    if (wb.length) out.push({ id: 'r-wb', t: `Add ${wb.length} win-back visits to tomorrow’s plans`, noticed: `${wb.length} high-potential mechanics with large lifetime value have stopped ordering.`, matters: `${P.inr(P.sum(wb, 'oppValue'))} monthly potential; Win-back November offer is live.`, action: 'Add one visit per mechanic to the assigned SE’s plan', conf: 0.74, data: wb.map((m) => esc(m.name) + ' (' + P.daysAgo(m.lastOrderDays) + ')').join(', '), kind: 'beat', mechs: wb.map((m) => m.id), why: 'Win-back (AI recommendation)', tab: 'customers', n: wb.length });
    const sw = ses.filter((s) => s.quality.pitchPartnr < 0.4).slice(0, 12);
    if (sw.length) out.push({ id: 'r-pitch', t: `Coach ${sw.length} SEs on Partnr pitching`, noticed: `These SEs pitched a Partnr product in under 40% of recorded visits this week.`, matters: 'Partnr GMV is the main gap to target in their stores.', action: 'Send a coaching nudge with the Partnr Switch talking points', conf: 0.69, data: sw.map((s) => esc(s.name) + ' ' + P.pct(s.quality.pitchPartnr)).join(', '), kind: 'nudge', ses: sw.map((s) => s.id), text: 'Tip: open each visit with the Partnr Switch offer — 5% off on 2 packs of Partnr Synthetic 20W40.', tab: 'spocs', n: sw.length });
    const gate = ses.filter((s) => s.gate === 'atrisk').slice(0, 20);
    if (gate.length) out.push({ id: 'r-gate', t: `${gate.length} SEs could miss their incentive gate`, noticed: 'Gate progress is between 55% and 80–90% with 4 working days left this week.', matters: 'Gate locks all provisional incentives for the week (illustrative rule).', action: 'Nudge them with their exact gap', conf: 0.81, data: gate.slice(0, 8).map((s) => esc(s.name) + ' ' + P.pct(s.gatePct)).join(', '), kind: 'nudge', ses: gate.map((s) => s.id), text: 'Your incentive gate is at risk. 2 new or reactivated customers this week unlock it.', tab: 'spocs', n: gate.length });
    const pool = D.mechanics.filter((m) => m.openPool && P.geoOK(m) && m.potential !== 'Low');
    if (pool.length) out.push({ id: 'r-pool', t: `${pool.length} open-pool mechanics need an owner`, noticed: 'Medium/High potential mechanics sit unassigned in your stores.', matters: `${P.inr(P.sum(pool, 'potVal'))} monthly potential with no SE coverage.`, action: 'Review reassignment suggestions', conf: 0.7, data: pool.slice(0, 6).map((m) => esc(m.name) + ' · ' + esc(P.storeName(m.store))).join(', '), kind: 'link', href: '#/mechanics?tab=pool', tab: 'customers', n: pool.length });
    // missed priority visits that can roll into tomorrow's plans (real state change: visits flagged rolled)
    const missed = ses.flatMap((s) => D.beats[s.id].visits.filter((v) => v.status === 'missed' && v.prio === 'High' && !v.rolled).map((v) => ({ se: s.id, v })));
    if (missed.length) out.push({ id: 'r-missed', t: `Roll ${missed.length} missed priority visits into tomorrow’s plans`, noticed: `${missed.length} High-priority visits passed their slot today without a check-in, across ${P.uniq(missed.map((x) => x.se)).length} SEs.`, matters: `${P.inr(P.sum(missed, (x) => x.v.expected || 0))} potential that is otherwise lost from the plan.`, action: 'Flag each visit to roll into the same SE’s plan tomorrow', conf: 0.8, data: missed.slice(0, 8).map((x) => esc((D.mechById[x.v.mech] || {}).name || x.v.mech) + ' · ' + esc(D.seById[x.se].name)).join(', '), kind: 'roll', visits: missed.map((x) => [x.se, x.v.id]), tab: 'beat', n: missed.length });
    // reorders due with nothing planned (shared definition: P.NA.reorders)
    const ro = P.NA.reorders(); const un = ro.unplanned.filter((m) => m.se);
    if (un.length) out.push({ id: 'r-reorder', t: `Add ${un.length} unplanned reorders to beat plans`, noticed: `${ro.due.length} customers are past their usual reorder cycle; ${un.length} with an SE have no visit, task or follow-up planned.`, matters: `${P.inr(P.sum(un, (m) => m.aov || 0))} potential at one typical order each (unverified).`, action: 'Add one visit per customer to the owning SE’s plan (duplicates skipped)', conf: 0.78, data: un.slice(0, 8).map((m) => esc(m.name) + ' (' + P.daysAgo(m.lastOrderDays) + ')').join(', '), kind: 'beat', mechs: un.map((m) => m.id), why: 'Reorder due (AI recommendation)', tab: 'customers', n: un.length });
    return out;
  }
  P.A.acRecWhy = (d) => { S.why[d.id] = !S.why[d.id]; };
  P.A.acRecDismiss = (d) => { S.recs[d.id] = 'dismissed'; S.recRes[d.id] = 'Dismissed ' + P.clock(); P.toast('Dismissed'); };
  P.A.acRecUndo = (d) => { delete S.recs[d.id]; delete S.recRes[d.id]; };
  P.recs = recs;
  P.A.acRecAccept = (d) => {
    const r = recs().find((x) => x.id === d.id); if (!r) return;
    S.recs[r.id] = 'accepted'; (S.recSnap = S.recSnap || {})[r.id] = r;
    if (r.kind === 'link') { S.recRes[r.id] = 'Accepted ' + P.clock() + ' · opened for review'; P.log('Accepted AI recommendation: ' + r.t); P.go(r.href); return false; }
    if (r.kind === 'beat') { let n = 0; r.mechs.forEach((id) => { const m = D.mechById[id]; if (m && m.se) { P.sendNudge({ text: `Please visit ${m.name}: ${r.why || 'AI recommendation'}.`, ses: [m.se], source: 'AI', pri: 'Medium' }); n++; } }); const sk = r.mechs.length - n; S.recRes[r.id] = `Accepted ${P.clock()} · ${n} SEs nudged to visit${sk ? ' · ' + sk + ' without an SE (skipped)' : ''} · the AI beat plan decides timing`; P.toast(n ? 'Visit nudges sent for ' + n + ' customers · the AI beat plan schedules them' + (sk ? ' · ' + sk + ' skipped' : '') : 'None of the ' + r.mechs.length + ' customers has an SE — nothing sent', { err: !n }); }
    if (r.kind === 'roll') { let n = 0; r.visits.forEach(([se, vid]) => { const b = D.beats[se]; const v = b && b.visits.find((x) => x.id === vid); if (v && !v.rolled) { v.rolled = true; n++; b.history.push({ v: b.version, at: P.clock(), by: D.manager.name, note: 'Missed priority visit rolled to tomorrow' }); } }); S.recRes[r.id] = `Accepted ${P.clock()} · ${n} visits rolled to tomorrow`; P.toast(n + ' missed priority visits rolled into tomorrow’s plans'); }
    if (r.kind === 'nudge') { P.sendNudge({ text: r.text, ses: r.ses, source: 'AI', audience: 'AI recommendation · ' + r.ses.length + ' SEs', pri: 'Medium' }); S.recRes[r.id] = `Accepted ${P.clock()} · nudge sent to ${r.ses.length} SEs · tracking acknowledgements`; P.toast('Nudge sent to ' + r.ses.length + ' SEs'); }
    P.log('Accepted AI recommendation: ' + r.t);
  };

  /* ---------- Tasks & follow-ups ---------- */
  P.A.acTF = (d) => { S.tstat = d.v; if (P.S.t['ac-tasks']) P.S.t['ac-tasks'].p = 0; };
  P.C.acTaskSt = (v, el) => { const t = D.tasks.find((x) => x.id === el.dataset.id); if (!t) return; t.status = v; P.log('Task ' + t.id + ' → ' + v); if (v === 'Done') P.S.modal = { n: 'acOutcome', id: t.id }; else P.toast('Task updated'); };
  P.A.acTaskBulkDone = (d) => { const ids = P.list(d.ids); ids.forEach((id) => { const t = D.tasks.find((x) => x.id === id); if (t) t.status = 'Done'; }); P.S.t[d.t].sel = []; P.toast(ids.length + ' tasks marked done'); };
  P.modals.acOutcome = (o) => { const t = D.tasks.find((x) => x.id === o.id) || {}; return { title: 'Task outcome', sub: esc(t.title || ''), body: `<div class="radio-cards">${['Order placed', 'Visit done — no order', 'Mechanic not available', 'Issue resolved'].map((x, i) => `<label><input type="radio" name="out" value="${x}" ${i ? '' : 'checked'}><span>${x}</span></label>`).join('')}</div><div class="fld mt12"><label for="ac-on">Note</label><input class="inp" id="ac-on" name="note" placeholder="Optional"></div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Skip</button><button class="btn primary" data-act="acOutcomeDo" data-id="${esc(o.id)}">Save outcome</button>` }; };
  P.A.acOutcomeDo = (d) => { const t = D.tasks.find((x) => x.id === d.id); if (!t) return; const v = P.vals('.modal'); t.status = 'Done'; t.outcome = (v.out || 'Order placed') + (v.note ? ' · ' + v.note : ''); P.S.modal = null; P.toast('Outcome saved'); };

  /* ---------- Sent nudges ---------- */
  function nudges() {
    const src = S.nsrc;
    const ns = D.nudges.filter((n) => (src === 'all' || n.source === src) && (!S.ngrp || nGroup(n) === S.ngrp) && (!n.se || !D.seById[n.se] || P.geoOK(D.seById[n.se])));
    const reach = (n) => NSTEPS.indexOf(n.status);
    const funnel = NSTEPS.map((s, i) => ({ l: s, v: ns.filter((n) => reach(n) >= i).length }));
    const srcs = ['all', 'Manual', 'System', 'AI', 'Broadcast', 'Call'];
    const cols = [
      { k: 'text', l: 'Nudge', cls: 'wrap', r: (n) => `<b>${esc(n.text)}</b>${n.schedule ? `<div class="small muted">Scheduled · ${esc(n.schedule)}</div>` : ''}`, lock: 1 },
      { k: 'grp', l: 'Group', v: (n) => nGroup(n), r: (n) => `<span class="ac-g" title="${esc(NGRP[nGroup(n)])}">${nGroup(n)}</span>` },
      { k: 'source', l: 'Source', r: (n) => P.badge(n.source, { AI: 'ai', System: 'info', Broadcast: 'gold', Manual: '', Call: 'out' }[n.source]) },
      { k: 'flags', l: 'Flags', v: (n) => (n.critical ? 2 : 0) + (n.mandate ? 1 : 0), r: (n) => [n.critical ? P.badge('Critical · ack', 'crit') : '', n.mandate ? P.badge('Mandate', 'dark') : '', n.expiresH ? `<span class="small muted">exp ${n.expiresH} h</span>` : ''].join(' ') || '<span class="faint">—</span>', hide: 1 },
      { k: 'audience', l: 'Recipient', r: (n) => (n.se && D.seById[n.se] ? P.who(n.se) : `<span>${esc(n.audience)}</span> <span class="muted small">${n.count} SEs</span>`) },
      { k: 'pri', l: 'Priority', r: (n) => P.badge(n.pri, n.pri === 'High' ? 'crit' : n.pri === 'Medium' ? 'warn' : '') },
      { k: 'sentAgo', l: 'Sent', num: 1, r: (n) => P.ago(n.sentAgo) },
      { k: 'status', l: 'Status', v: (n) => reach(n), r: (n) => `<span class="row gap4">${NSTEPS.map((s, i) => `<i title="${s}" style="width:14px;height:6px;border-radius:3px;background:${reach(n) >= i ? (i === 4 ? 'var(--green)' : 'var(--blue-400)') : 'var(--line)'}"></i>`).join('')}<span class="small">${esc(n.status)}</span></span>` },
      { k: 'outcome', l: 'Outcome', r: (n) => (n.outcome ? `<span class="pos small b">${esc(n.outcome)}</span>` : '<span class="faint">—</span>') },
      { k: 'by', l: 'Provenance', r: (n) => `<span class="small muted">${esc(n.by || '')}${n.rule ? ' · ' + n.rule : ''}</span>`, hide: 1 },
    ];
    return `<div class="card"><div class="ch"><div><h2>Delivery funnel</h2><div class="sub">${ns.length} nudges · ${src === 'all' ? 'all sources' : esc(src)}</div></div><div class="acts">${P.pills(srcs.map((s) => [s, s === 'all' ? 'All' : s]), src, (id) => `data-act="acNSrc" data-v="${id}"`)}</div></div>
      <div class="ac-funnel">${funnel.map((f, i) => `<div class="mk"><div class="mv num">${P.num(f.v)}</div><div class="ml">${f.l}${i ? ' · ' + P.pct(f.v / Math.max(1, funnel[i - 1].v)) : ''}</div>${P.prog(f.v / Math.max(1, funnel[0].v), { tone: i === 4 ? 'green' : '' })}</div>`).join('')}</div>
      <div class="note mt8">Completed = the SE did the asked action (visit, order, check-in), measured from field data.</div>
      <div class="sec-t mt12">Nudge groups</div><div class="ac-chips"><button class="btn xs ${!S.ngrp ? 'dark' : ''}" data-act="acNGrp" data-v="">All</button>${Object.entries(NGRP).map(([k, l]) => `<button class="btn xs ${S.ngrp === k ? 'dark' : ''}" data-act="acNGrp" data-v="${k}" title="${esc(l)}"><b>${k}</b> · ${esc(l.split(' — ')[0])}</button>`).join('')}</div></div>
      ${batchesCard()}
      ${P.table({ id: 'ac-nudges', rows: ns, cols, noun: 'nudges', search: (n) => n.text + ' ' + n.audience, ph: 'Search nudges', rowAct: { act: 'drawer', args: (n) => ({ n: 'acNudge', id: n.id }) }, sort: { k: 'sentAgo', d: 1 }, select: true, bulk: [{ l: 'Resend to not acknowledged', act: 'acResendSel', icon: 'send' }], groups: [{ k: 'grp', l: 'Group A–E', fn: (n) => nGroup(n), label: (k) => k + ' · ' + NGRP[k], sort: (a, b) => a.localeCompare(b) }, { k: 'se', l: 'SE', fn: (n) => n.se || '—', label: (k) => (D.seById[k] ? D.seById[k].name : 'Broadcast / many') }], groupDefault: null })}`;
  }
  P.A.acNGrp = (d) => { S.ngrp = d.v; if (P.S.t['ac-nudges']) P.S.t['ac-nudges'].p = 0; };
  P.A.acNSrc = (d) => { S.nsrc = d.v; if (P.S.t['ac-nudges']) P.S.t['ac-nudges'].p = 0; };
  P.drawers.acNudge = (o) => {
    const n = D.nudges.find((x) => x.id === o.id); if (!n) return { title: 'Nudge not found', body: '' };
    const reach = NSTEPS.indexOf(n.status); const rule = n.rule ? D.nudgeRules.find((r) => r.id === n.rule) : null;
    return { title: esc(n.text), sub: `${n.id} · ${esc(n.source)} · sent ${P.ago(n.sentAgo)}`,
      body: `${P.kvList([['Recipient', n.se && D.seById[n.se] ? P.who(n.se) : esc(n.audience) + ' · ' + n.count + ' SEs'], ['Priority', esc(n.pri)], ['Source', esc(n.source) + ' · ' + esc(n.by || '')], rule ? ['Rule', `${esc(rule.name)} · v${rule.ver} <button class="btn xs" data-act="drawer" data-n="acRule" data-id="${rule.id}">View rule</button>`] : null, n.alert ? ['Linked alert', `<button class="btn xs" data-act="drawer" data-n="alert" data-id="${esc(n.alert)}">${esc(n.alert)}</button>`] : null, ['Outcome', n.outcome ? `<b class="pos">${esc(n.outcome)}</b>` : 'Not measured yet']])}
        <div><div class="sec-t">Delivery</div>${P.timeline(NSTEPS.map((s, i) => ({ t: i <= reach ? (i === 0 ? P.age(n.sentAgo + 0.1) : '+' + i * 3 + 'm') : '', h: `<b>${s}</b>`, c: i <= reach ? (i === 4 ? 'g' : '') : 'n' })))}</div>`,
      foot: `<span class="sp"></span>${n.se ? `<button class="btn" data-act="nudge" data-se="${n.se}" data-text="${esc(n.text)}">${P.ic('send')}Resend</button>` : ''}<button class="btn" data-act="close" data-w="drawer">Close</button>` };
  };

  /* ---------- Nudge rules ---------- */
  function rules() {
    const cols = [
      { k: 'name', l: 'Rule', r: (r) => `<b>${esc(r.name)}</b><div class="small muted">${r.id} · v${r.ver}</div>`, lock: 1 },
      { k: 'trigger', l: 'Trigger condition', cls: 'wrap', r: (r) => `<span class="small">${esc(r.trigger)}</span>` },
      { k: 'type', l: 'Type', r: (r) => P.badge(r.type, r.type === 'AI' ? 'ai' : 'info') },
      { k: 'recipients', l: 'Recipients', r: (r) => esc(r.recipients) },
      { k: 'pri', l: 'Priority', r: (r) => P.badge(r.pri, r.pri === 'High' ? 'crit' : r.pri === 'Medium' ? 'warn' : '') },
      { k: 'window', l: 'Window', r: (r) => esc(r.window), hide: 1 },
      { k: 'freq', l: 'Frequency cap', r: (r) => `<span class="small">${esc(r.freq)}</span>` },
      { k: 'sent7', l: 'Sent 7 d', num: 1 },
      { k: 'acted', l: 'Acted on', num: 1, r: (r) => P.pct(r.acted) },
      { k: 'status', l: 'Status', r: (r) => P.badge(r.status, r.status === 'Active' ? 'pos' : 'warn', true) },
    ];
    return `<div class="card tight"><div class="row wrap"><span class="note">${ic('info', 13)} ${D.nudgeRules.length} of 26 drafted nudges shown. Triggers and thresholds await client confirmation.</span>${P.illus()}<span class="sp"></span>${canEditRules() ? P.permBadge('rule.edit') + P.btn('New rule', { act: 'modal', args: { n: 'nudgeRule' }, icon: 'plus', cls: 'primary sm' }) : `<span class="perm unc">${ic('lock', 12)} Editing off for CMs</span>${P.cfgBadge('asm_edit_templates')}`}</div></div>
      ${P.table({ id: 'ac-rules', rows: D.nudgeRules, cols, noun: 'rules', search: (r) => r.name + ' ' + r.trigger, ph: 'Search rules', rowAct: { act: 'drawer', args: (r) => ({ n: 'acRule', id: r.id }) } })}`;
  }
  P.drawers.acRule = (o) => {
    const r = D.nudgeRules.find((x) => x.id === o.id); if (!r) return { title: 'Rule not found', body: '' };
    const recent = D.nudges.filter((n) => n.rule === r.id).slice(0, 5);
    return { title: esc(r.name), sub: `${r.id} · version ${r.ver} · ${esc(r.type)} rule`, pre: `<div class="row gap4 mb8">${P.badge(r.status, r.status === 'Active' ? 'pos' : 'warn', true)}${P.illus()}</div>`,
      body: `${r.pausedNote ? P.err(esc(r.pausedNote), 'info') : ''}${P.kvList([['Trigger', esc(r.trigger)], ['Recipients', esc(r.recipients)], ['Priority', esc(r.pri)], ['Time window', esc(r.window)], ['Frequency cap', esc(r.freq)], ['Escalation', esc(r.escalate)], ['Performance', `${P.num(r.sent7)} sent in 7 days · ${P.pct(r.acted)} acted on`]])}
        <div><div class="sec-t">Version history</div>${P.timeline(r.history.slice().reverse().map((h) => ({ t: h.d, h: `<b>v${h.v}</b> · ${esc(h.note)} <span class="muted">· ${esc(h.by)}</span>` })))}</div>
        ${recent.length ? `<div><div class="sec-t">Recent sends</div><div class="list">${recent.map((n) => `<div class="li"><div class="lm"><div class="lt"><span>${esc(n.text)}</span></div><div class="ls">${esc(n.audience)} · ${P.ago(n.sentAgo)}</div></div>${P.badge(n.status, n.status === 'Completed' ? 'pos' : 'info')}</div>`).join('')}</div></div>` : ''}`,
      foot: canEditRules() ? `${P.permBadge('rule.edit')}<span class="sp"></span><button class="btn" data-act="acRuleToggle" data-id="${r.id}">${P.ic(r.status === 'Active' ? 'pause' : 'play')}${r.status === 'Active' ? 'Pause' : 'Resume'}</button><button class="btn primary" data-act="modal" data-n="nudgeRule" data-id="${r.id}">${P.ic('edit')}Edit · new version</button>` : `<span class="perm unc">${ic('lock', 12)} Read-only: CM editing is off</span>${P.cfgBadge('asm_edit_templates')}<span class="sp"></span><button class="btn" data-act="acReqChange" data-what="${esc(r.name)}">Request change</button>` };
  };
  P.A.acRuleToggle = (d) => { const r = D.nudgeRules.find((x) => x.id === d.id); if (!r) return; r.status = r.status === 'Active' ? 'Paused' : 'Active'; r.pausedNote = r.status === 'Paused' ? 'Paused by ' + D.manager.name : null; r.ver++; r.history.push({ v: r.ver, d: 'Today', by: D.manager.name, note: r.status === 'Paused' ? 'Paused' : 'Resumed' }); P.log((r.status === 'Paused' ? 'Paused' : 'Resumed') + ' nudge rule ' + r.id); P.toast('Rule ' + r.status.toLowerCase() + ' · v' + r.ver); };
  P.modals.nudgeRule = (o) => {
    const r = o.id ? D.nudgeRules.find((x) => x.id === o.id) : null;
    if (!canEditRules()) return { title: r ? 'Edit rule' : 'New nudge rule', sub: 'CM editing of templates and nudge rules is switched off.', body: `${P.err('Nudge rules and templates are managed centrally. Ask your admin to enable CM editing, or request a change.', 'info')}<div class="row mt8">${P.cfgBadge('asm_edit_templates')}<a class="btn sm" href="#/admin?tab=decisions">Open settings</a></div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Close</button><button class="btn primary" data-act="acReqChange" data-what="${esc(r ? r.name : 'New nudge rule')}">Request change</button>` };
    const sel = (name, opts, cur) => `<select class="inp" name="${name}" id="ac-nr-${name}">${opts.map((x) => `<option ${x === cur ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
    return { title: r ? 'Edit rule · creates v' + (r.ver + 1) : 'New nudge rule', sub: 'Rules apply only to SEs in your scope. Central rules need VP.', wide: true,
      body: `<div class="grid g-32" style="gap:20px"><div class="form">
        <div class="fld"><label for="ac-nr-name">Rule name</label><input class="inp" id="ac-nr-name" name="name" value="${esc(r ? r.name : '')}" placeholder="e.g. No Partnr pitch by 2 pm"></div>
        <div class="fld"><label for="ac-nr-trigger">Trigger condition</label>${sel('trigger', ['No check-in 15 min after 8:00', 'Sales < 40% of day target at 13:00', 'No visit check-in for 120 min during work hours', 'Plan published, not opened in 60 min', 'Cohort gate < 60% on Friday 10:00', 'High-value mechanic inactive (threshold awaiting confirmation)', 'Complaint open 48 h'], r ? r.trigger : '')}<span class="hint">Thresholds are illustrative until confirmed.</span></div>
        <div class="two"><div class="fld"><label for="ac-nr-recipients">Recipients</label>${sel('recipients', ['SE', 'Assigned SE', 'SE; Manager', 'SE; Manager if 60 min'], r ? r.recipients : 'SE')}</div><div class="fld"><label for="ac-nr-pri">Priority</label>${sel('pri', ['High', 'Medium', 'Low'], r ? r.pri : 'Medium')}</div></div>
        <div class="two"><div class="fld"><label for="ac-nr-window">Time window</label>${sel('window', ['08:15–11:00', '10:00–18:00', '13:00', 'Fri 10:00', 'Any'], r ? r.window : '10:00–18:00')}</div><div class="fld"><label for="ac-nr-freq">Frequency cap</label>${sel('freq', ['Max 1 per SE per day', 'Max 2 per SE per day', 'Max 3 per SE per week', 'Weekly', 'Once per complaint'], r ? r.freq : 'Max 1 per SE per day')}</div></div>
        <div class="two"><div class="fld"><label for="ac-nr-sched">Schedule</label>${sel('sched', ['Every working day', 'Mon–Sat', 'Fridays only'], 'Every working day')}</div><div class="fld"><label for="ac-nr-escalate">Escalation</label>${sel('escalate', ['None', 'Manager on 2nd trigger', 'Manager after 60 min', 'VP if 3 days in a row'], r ? r.escalate : 'None')}</div></div>
        <div class="fld"><label for="ac-nr-msg">Message to SE</label><textarea class="inp" id="ac-nr-msg" name="msg" data-in="nprev">${esc(r ? r.name : 'You are behind today’s pace. 3 Partnr Switch shops are near you.')}</textarea></div>
        <div class="row">${P.permBadge('rule.edit')}</div></div>
        <div><div class="phone"><div class="scr"><div class="xs" style="opacity:.8;text-align:center;margin-bottom:10px">Preview</div><div class="ntf"><img src="assets/partnr-mark.png" alt=""><div><b>Partnr Sales</b><div id="nprev">${esc(r ? r.name : 'You are behind today’s pace. 3 Partnr Switch shops are near you.')}</div><div class="faint xs mt4">Automated · tap to respond</div></div></div></div></div></div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="acRuleSave" data-id="${esc(o.id || '')}">${P.ic('save')}${r ? 'Save new version' : 'Create rule'}</button>` };
  };
  P.A.acRuleSave = (d) => {
    const v = P.vals('.modal');
    if (d.id) {
      const r = D.nudgeRules.find((x) => x.id === d.id); if (!r) return;
      ['name', 'trigger', 'recipients', 'pri', 'window', 'freq', 'escalate'].forEach((k) => { if (v[k]) r[k] = v[k]; });
      r.ver++; r.history.push({ v: r.ver, d: 'Today', by: D.manager.name, note: 'Edited' }); P.log('Edited nudge rule ' + r.id + ' → v' + r.ver); P.S.modal = null; P.toast('Saved as v' + r.ver);
      return;
    }
    const id = 'NR-' + String(D.nudgeRules.length + 1).padStart(2, '0');
    D.nudgeRules.push({ id, name: v.name || 'New rule', trigger: v.trigger || 'Custom trigger', type: 'Manager', recipients: v.recipients || 'SE', pri: v.pri || 'Medium', window: v.window || 'Any', freq: v.freq || 'Max 1 per SE per day', status: 'Active', escalate: v.escalate || 'None', ver: 1, sent7: 0, acted: 0, history: [{ v: 1, d: 'Today', by: D.manager.name, note: 'Created' }] });
    P.log('Created nudge rule ' + id); P.S.modal = null; P.toast('Rule created', { link: ['View', '#/admin?tab=rules'] });
  };


  /* ================= Audit items 8 & 18 · shared queue helpers ================= */
  const FG = { Attendance: 'field', 'Field activity': 'field', 'Beat execution': 'field', Data: 'field', Performance: 'sales', 'Sales quality': 'sales', Customers: 'cust', Orders: 'cust', Service: 'issues' };
  const FG_L = { field: 'Field discipline', sales: 'Sales gap', cust: 'Customer risk', issues: 'Issues from field' };
  const fgB = (cat) => { const k = FG[cat] || 'issues'; return `<span class="ac-fg ${k}">${FG_L[k]}</span>`; };
  const inScopeSe = (id) => !id || !D.seById[id] || P.geoOK(D.seById[id]);
  const fmtM = (m) => { m = Math.max(0, Math.round(m)); return m >= 60 ? Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm' : m + 'm'; };
  const slaLeft = (ageMin) => P.cfg('approval_sla_h') * 60 - (ageMin || 0);
  const slaB = (ageMin, done) => { if (done) return '<span class="faint">—</span>'; const l = slaLeft(ageMin); return l >= 0 ? `<span class="ac-sla ${l < 60 ? 'warn' : 'ok'}" title="SLA ${P.cfg('approval_sla_h')} h (setting)">${ic('clock', 12)} ${fmtM(l)} left</span>` : `<span class="ac-sla breach" title="SLA ${P.cfg('approval_sla_h')} h breached">${ic('alert', 12)} Breached ${fmtM(-l)}</span>`; };
  const canEditRules = () => !!P.cfg('asm_edit_templates');
  P.A.acReqChange = (d) => { P.log('Requested change: ' + (d.what || 'nudge rule / template')); P.S.modal = null; P.toast('Change request sent to Admin'); };
  P.css(`.ac-sla{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:99px;white-space:nowrap}.ac-sla.ok{background:var(--green-50);color:var(--green)}.ac-sla.warn{background:var(--orange-50);color:var(--orange)}.ac-sla.breach{background:var(--red-50);color:var(--red)}
    .ac-fg{font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:6px;white-space:nowrap}.ac-fg.field{background:var(--tint-2);color:var(--blue-700)}.ac-fg.sales{background:var(--orange-50);color:var(--orange)}.ac-fg.cust{background:var(--tint-yellow);color:var(--gold-700)}.ac-fg.issues{background:var(--red-50);color:var(--red)}
    .ac-g{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:6px;background:var(--blue-50);color:var(--blue);font-weight:800;font-size:12px}
    .ac-qt{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.ac-qt a{text-decoration:none}.ac-qt .stat.on{border-color:var(--blue-400);background:var(--tint)}
    .ac-pipe{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.ac-pipe .arr{color:var(--faint)}
    .ac-tpl{display:flex;flex-direction:column;gap:8px}.ac-tpl pre{margin:0;white-space:pre-wrap;font:12px/1.5 Inter,sans-serif;background:var(--surface-2);border-radius:8px;padding:8px 10px;color:var(--body)}.ac-tpl .wa{background:#e7f8ec;border-radius:10px 10px 10px 2px;padding:8px 10px;font-size:12.5px;color:#14321f}
    .ac-photo{height:120px;border-radius:10px;background:repeating-linear-gradient(45deg,var(--surface-2),var(--surface-2) 10px,var(--line-2) 10px,var(--line-2) 20px);display:grid;place-items:center;color:var(--muted);font-size:12px;font-weight:600}`);


  /* ================= Seeded queue data (deterministic, real ids) ================= */
  if (!D._acSeeded) {
    D._acSeeded = true;
    const r = D.seeded('ac-queues-v1'); const pick = (a) => a[Math.floor(r() * a.length)]; const ri = (a, b) => Math.floor(a + r() * (b - a + 1));
    const geo = (s) => ({ store: s.store, city: s.city, cluster: s.cluster });
    const working = D.ses.filter((s) => s.att.status === 'in' || s.att.status === 'late');
    const notIn = D.ses.filter((s) => ['nci', 'absent', 'late'].includes(s.att.status));
    D.cciCases = notIn.slice(0, 9).map((s, i) => ({ id: 'CC-' + (601 + i), se: s.id, reason: pick(['GPS not locking at store', 'Selfie face-match failed', 'App stuck on check-in', 'Phone battery dead — borrowed phone', 'Went straight to a customer']), photo: r() < 0.7, calls: Array.from({ length: ri(0, 3) }, (_, k) => ({ at: '0' + (8 + k) + ':' + String(ri(5, 55)).padStart(2, '0'), dur: ri(0, 4) ? ri(20, 240) : 0, by: k % 2 ? D.manager.name : s.name })), ageMin: ri(15, 320), status: 'Open', ...geo(s) }));
    /* 10 Dec user (item 4): failed check-in checks · T-shirt at check-in blocks the day; random selfies (count set in Settings) and liveness run between 2 and 4 PM */
    { const CK = [['tshirt', 'T-shirt not detected', 'Check-in selfie shows no Partnr T-shirt, so check-in is blocked'], ['selfie', 'Random selfie missed', 'No selfie sent within 10 minutes of the check'], ['live', 'Liveness check failed', 'Blink and head-turn check didn’t pass']];
      const nc = notIn.filter((x) => x.att.status === 'nci'); const pool = (nc.length ? [nc[nc.length - 1]] : []).concat(working.slice(4, 8));
      D.attChecks = pool.map((s, i) => { const t = i === 0 && nc.length ? CK[0] : CK[1 + (i % 2)]; return { id: 'AK-' + (701 + i), se: s.id, ck: t[0], label: t[1], detail: t[2], ...(t[0] === 'tshirt' ? { at: '09:' + String(ri(5, 55)).padStart(2, '0'), ageMin: ri(10, 150) } : ((m) => ({ at: String(Math.floor((D.nowMin - m) / 60)).padStart(2, '0') + ':' + String((D.nowMin - m) % 60).padStart(2, '0'), ageMin: m }))(ri(10, D.nowMin - 14 * 60))), /* 10 Dec user: random selfie and liveness checks run between 2 and 4 PM */ status: 'Open', ...geo(s) }; }); }
    const LK = ['Full day', 'First half', 'Second half', 'Week-off'];
    D.leaveReqs = Array.from({ length: 11 }, (_, i) => { const s = D.ses[ri(0, D.ses.length - 1)]; return { id: 'LV-' + (811 + i), se: s.id, kind: pick(LK), date: pick(['Today', 'Tomorrow', '12 Nov', '13 Nov', '16 Nov']), reason: pick(['Family function', 'Medical appointment', 'Bike service', 'Personal work', 'Swap week-off to Thursday']), ageMin: ri(20, 600), status: 'Pending', hrms: 'Pending in HRMS', ...geo(s) }; });
    D.locFixes = working.filter((_, i) => i % 19 === 3).slice(0, 8).map((s, i) => { const m = D.mechById[pick(s.mechs)]; const dist = pick([40, 65, 85, 120, 160, 240, 310]); const ang = r() * Math.PI * 2; return { id: 'LF-' + (421 + i), se: s.id, mech: m.id, distM: dist, saved: { x: 0, y: 0 }, reported: { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist }, photo: r() < 0.8, acc: ri(8, 60), ageMin: ri(10, 400), status: 'Open', ...geo(s) }; });
    const FIT = { Safety: ['Road accident near Sector 31 — SE safe', 'Threatened at a shop over dues'], Suspicious: ['Shop asking for orders in another name', 'Same phone used for 3 KYCs'], Quality: ['Partnr oil seal broken in last batch', 'Brake shoe size mismatch'], Pricing: ['Competitor 8% cheaper on Castrol Activ', 'Price changed after order placed'], Delivery: ['Deliveries arriving after 7 pm', 'Rider asking customer for extra cash'] };
    D.fieldIssues = Array.from({ length: 10 }, (_, i) => { const s = working[ri(0, working.length - 1)]; const type = Object.keys(FIT)[i % 5]; return { id: 'FI-' + (231 + i), se: s.id, mech: r() < 0.7 ? pick(s.mechs) : null, type, note: pick(FIT[type]), ageMin: ri(30, 1400), status: 'New', ...geo(s) }; });
    const STG = ['Sent', 'Under review', 'Needs info', 'Approved', 'Rejected'];
    D.kycPipe = D.mechanics.filter((m) => m.se && (m.life === 'neverordered' || m.life === 'firstpending')).slice(0, 18).map((m, i) => ({ id: 'KYC-' + (1301 + i), se: m.se, mech: m.id, kind: m.life === 'neverordered' && m.kyc !== 'Verified' ? 'New shop' : 'Prospect', stage: STG[[0, 0, 1, 1, 1, 2, 2, 3, 4][i % 9]], note: pick(['GST certificate photo blurred', 'Shop board photo missing', 'Owner PAN pending', 'Documents complete', 'Address mismatch with map pin']), ageMin: ri(60, 2600), store: m.store, city: m.city, cluster: m.cluster }));
    // approvals now also cover KYC, prospects and returns
    const ageOf = (t) => { const n = parseFloat(t); return /h/.test(t) ? n * 60 : /d/.test(t) ? n * 1440 : n || 30; };
    D.approvals.forEach((a) => { if (a.ageMin == null) a.ageMin = ageOf(a.at || '30 min'); });
    D.kycPipe.filter((k) => k.stage === 'Under review').slice(0, 2).forEach((k, i) => D.approvals.push({ id: 'AP-7' + (11 + i), kind: 'KYC approval', se: k.se, detail: `${D.mechById[k.mech].name} · ${k.note}`, at: P.age(k.ageMin) + ' ago', ageMin: k.ageMin, decision: 'Unconfirmed', status: 'Pending', kyc: k.id, note: 'KYC approver not confirmed by client' }));
    D.kycPipe.filter((k) => k.kind === 'Prospect').slice(0, 2).forEach((k, i) => D.approvals.push({ id: 'AP-7' + (21 + i), kind: 'Prospect approval', se: k.se, detail: `Add ${D.mechById[k.mech].name} (${D.mechById[k.mech].area}) to the SE's book`, at: '2 h ago', ageMin: 120 + i * 90, decision: 'Manager', status: 'Pending' }));
    D.orders.filter((o) => (o.status === 'Returning' || o.status === 'Returned') && o.se && o.daysAgo <= 6).slice(0, 4).forEach((o, i) => D.approvals.push({ id: 'AP-7' + (31 + i), kind: 'Return approval', se: o.se, order: o.id, detail: `${D.mechById[o.mech].name} · ${P.inr(o.amount, { full: 1 })} · ${pick(['Wrong item delivered', 'Damaged in transit', 'Customer ordered by mistake', 'Expiry date close'])}`, at: P.age(o.daysAgo * 600 + 45) + ' ago', ageMin: o.daysAgo * 600 + 45 + i * 30, decision: 'Manager', status: 'Pending', note: 'Return approver not confirmed' }));
    // suggested system nudges (from rules) — reviewed before sending when cfg system_nudges = suggest
    // System nudges (client, 12 Nov): ~90% are about today's KPI vs target — sent to the SE automatically by rule, max 2 per SE a day; the CM only sees a digest.
    D.nudgeSuggest = []; let sgN = 901;
    D.ses.filter((se) => se.att.status === 'in' || se.att.status === 'late').forEach((se) => { const out = []; const dp = D.dayProgress || 0.5; const t = se.p.today || {};
      const nT = (se.target.newc + se.target.react) / (D.monthDays || 25), nD = (t.newc || 0) + (t.react || 0);
      if (nT >= 1 && nD < nT * dp * 0.5) out.push(['KR-01', `${nD} of ${Math.round(nT)} new customers today`, 'High']);
      const pT = se.target.partnr / (D.monthDays || 25); if (pT && (t.partnr || 0) < pT * dp * 0.5) out.push(['KR-02', `Partnr ${P.inr(t.partnr || 0)} of ${P.inr(pT)} today`, 'Medium']);
      const gT = se.target.gmv / (D.monthDays || 25); if (gT && (t.gmv || 0) < gT * dp * 0.6) out.push(['KR-03', `sales ${P.inr(t.gmv || 0)} vs ${P.inr(Math.round(gT * dp))} target by now`, 'High']); // client, 13 Nov: ₹ sales vs target so far today
      const vP = (t.visitsC || 0) / Math.max(0.2, dp); if (vP < +P.cfg('min_visits_day')) out.push(['HR-01', `on pace for ${Math.round(vP)} visits today (minimum ${P.cfg('min_visits_day')})`, 'Medium']);
      out.slice(0, 2).forEach(([rule, flag, pri]) => D.nudgeSuggest.push({ id: 'SG-' + (sgN++), se: se.id, alert: '—', rule, flag, pri, ageMin: 20 + (sgN % 90), status: 'Suggested' })); });
    // contact log: CM ↔ SE and SE → customer
    D.contactLog = [];
    D.interactions.filter((x) => x.type === 'call' && x.day === 0).slice(0, 60).forEach((x) => D.contactLog.push({ id: 'CL-' + x.id, from: x.se, fromType: 'SE', to: x.mech, toType: 'Customer', why: pick(['Order follow-up', 'Win-back offer', 'Partnr Switch pitch', 'Payment reminder', 'Delivery check']), channel: 'Call', dur: x.dur * 60 + ri(0, 50), at: x.time, outcome: x.outcome, ...geo(D.seById[x.se]) }));
    D.ses.filter((s) => s.band === 'red' || s.att.status === 'nci').slice(0, 14).forEach((s, i) => D.contactLog.push({ id: 'CL-A' + i, from: 'CM', fromType: 'CM', to: s.id, toType: 'SE', why: s.att.status === 'nci' ? 'Not punched in' : 'Red — plan to recover', channel: pick(['Call', 'Call', 'WhatsApp']), dur: ri(40, 420), at: '0' + ri(8, 9) + ':' + String(ri(0, 59)).padStart(2, '0'), outcome: pick(['Reached — on track', 'Reached — needs help', 'No answer', 'Will call back']), ...geo(s) }));
    D.nudgeBatches = [];
  }

  const QSRC = { cci: () => D.cciCases, achk: () => D.attChecks, leave: () => D.leaveReqs, loc: () => D.locFixes, issues: () => D.fieldIssues };
  P.A.acQSet = (d) => {
    const x = QSRC[d.q]().find((i) => i.id === d.id); if (!x) return;
    x.status = d.v; if (d.q === 'leave') x.hrms = d.v === 'Pending' ? 'Pending in HRMS' : 'Decision sent to HRMS';
    P.log(x.id + ' → ' + d.v);
    const se = D.seById[x.se];
    const msg = { Accepted: 'Accepted', Flagged: 'Flagged · field-discipline flag recorded', Reviewed: 'Marked reviewed', Approved: 'Leave approved · sent to HRMS', Rejected: 'Rejected · SE notified', 'Kept saved': 'Kept saved location', Seen: 'Marked seen', Open: 'Reopened', Pending: 'Reopened', New: 'Reopened' }[d.v] || d.v;
    if (d.q === 'leave' && d.v === 'Approved' && x.date === 'Today') P.toast(msg + ' · today’s visits need replanning', { link: ['Replan', '#/beat/' + x.se + '?replan=1'] });
    else if (d.q === 'loc' && d.v === 'Accepted') P.toast('New location saved for ' + esc(D.mechById[x.mech].name) + ' · visit counted');
    else P.toast(msg + (se ? ' · ' + esc(se.name) : ''));
  };
  P.A.acQAsk = (d) => { const x = QSRC[d.q]().find((i) => i.id === d.id); if (!x) return; x.status = 'Asked SE'; P.S.modal = { n: 'message', se: x.se, text: d.q === 'cci' ? 'Please share a selfie at the store and your location so I can mark today present.' : 'Please share a clear shop photo and your location for this visit.' }; };
  P.A.acKyc = (d) => { const k = D.kycPipe.find((x) => x.id === d.id); if (!k) return; k.stage = d.v; P.log('KYC ' + k.id + ' → ' + d.v); if (d.v === 'Approved') { const m = D.mechById[k.mech]; if (m.kyc !== 'Verified') m.kyc = 'Verified'; } P.toast(esc(D.mechById[k.mech].name) + ' · ' + d.v + (d.v === 'Needs info' ? ' · SE asked for documents' : '')); };
  P.A.acKycStage = (d) => { S.kycStage = S.kycStage === d.v ? '' : d.v; };
  P.modals.acFiEsc = (o) => { const x = D.fieldIssues.find((i) => i.id === o.id) || {}; const to = x.type === 'Safety' || x.type === 'Suspicious' ? 'VP' : 'Support / Ops'; return { title: 'Escalate field issue', sub: esc((x.type || '') + ' · ' + (x.note || '')) + ' → ' + to, body: `<div class="fld"><label for="ac-fe">Note</label><textarea class="inp" id="ac-fe" name="note" placeholder="What should they know?"></textarea></div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="acFiEscDo" data-id="${esc(o.id)}" data-to="${to}">${P.ic('flag')}Escalate</button>` }; };
  P.A.acFiEscDo = (d) => { const x = D.fieldIssues.find((i) => i.id === d.id); if (!x) return; const v = P.vals('.modal'); x.status = 'Escalated'; x.escalatedTo = d.to; x.escNote = v.note || ''; P.log('Escalated ' + x.id + ' to ' + d.to); P.S.modal = null; P.toast('Escalated to ' + d.to); };
  P.drawers.acCci = (o) => {
    const x = D.cciCases.find((i) => i.id === o.id); if (!x) return { title: 'Not found', body: '' };
    const s = D.seById[x.se];
    return { title: 'Can’t check in · ' + esc(s.name), sub: `${x.id} · ${esc(P.geoLine(s))} · raised ${P.ago(x.ageMin)}`,
      body: `${P.kvList([['Reason given', esc(x.reason)], ['Attendance', P.attB(s)], ['Planned visits', D.beats[s.id].visits.length + ''], ['SLA', slaB(x.ageMin, x.status !== 'Open' && x.status !== 'Asked SE')]])}
        <div><div class="sec-t">Photo</div>${x.photo ? `<div class="ac-photo">Selfie at ${esc(P.storeName(s.store))} · 08:${String(10 + (x.ageMin % 40)).padStart(2, '0')}</div>` : P.empty('No photo sent', 'Ask the SE for a selfie at the store.', 'eye')}</div>
        <div><div class="sec-t">Call log</div>${x.calls.length ? P.timeline(x.calls.map((c) => ({ t: c.at, h: `<b>${esc(c.by)}</b> · ${c.dur ? fmtM(c.dur / 60) + ' call' : 'No answer'}`, c: c.dur ? 'g' : 'n' }))) : '<span class="muted small">No calls yet</span>'}</div>`,
      foot: `<button class="btn" data-act="call" data-se="${s.id}">${P.ic('phone')}Call</button><span class="sp"></span><button class="btn danger" data-act="acQSet" data-q="cci" data-id="${x.id}" data-v="Flagged">Flag</button><button class="btn" data-act="acQAsk" data-q="cci" data-id="${x.id}">Ask SE</button><button class="btn primary" data-act="acQSet" data-q="cci" data-id="${x.id}" data-v="Accepted">Accept</button>` };
  };
  P.drawers.acChk = (o) => {
    const x = (D.attChecks || []).find((i) => i.id === o.id); if (!x) return { title: 'Not found', body: '' };
    const s = D.seById[x.se]; const n = +P.cfg('rand_checks_day') || 3;
    return { title: esc(x.label) + ' · ' + esc(s.name), sub: `${x.id} · ${esc(P.geoLine(s))} · ${P.ago(x.ageMin)}`,
      body: `${P.kvList([['What happened', esc(x.detail)], ['When', esc(x.at)], ['Attendance', P.attB(s)], ['Random checks a day', n + ' (Settings)']])}
        <div><div class="sec-t">Photo</div>${x.ck === 'selfie' ? P.empty('No selfie sent', 'Call the SE to find out why the check was missed.', 'eye') : `<div class="ac-photo">Selfie at ${esc(P.storeName(s.store))} · ${esc(x.at)}</div>`}</div>`,
      foot: `<button class="btn" data-act="call" data-se="${s.id}">${P.ic('phone')}Call</button><button class="btn" data-act="nudge" data-se="${s.id}">${P.ic('send')}Nudge</button><span class="sp"></span>${x.status === 'Open' ? `<button class="btn primary" data-act="acQSet" data-q="achk" data-id="${x.id}" data-v="Reviewed">Mark reviewed</button>` : `<button class="btn" data-act="acQSet" data-q="achk" data-id="${x.id}" data-v="Open">Reopen</button>`}` };
  };
  P.drawers.acLoc = (o) => {
    const x = D.locFixes.find((i) => i.id === o.id); if (!x) return { title: 'Not found', body: '' };
    const m = D.mechById[x.mech]; const g = P.cfg('geofence_m'); const span = Math.max(g, x.distM) * 1.35; const sc = 110 / span;
    const cx = 160, cy = 120, rx = cx + x.reported.x * sc, ry = cy + x.reported.y * sc;
    const svg = `<svg viewBox="0 0 320 240" style="width:100%;height:240px;display:block;background:var(--surface-2);border-radius:12px" role="img" aria-label="Saved vs reported location">
      <path d="M0 80 H320 M0 170 H320 M90 0 V240 M230 0 V240" stroke="var(--line)" stroke-width="10" fill="none"/>
      <circle cx="${cx}" cy="${cy}" r="${(g * sc).toFixed(1)}" fill="rgba(79,134,239,.12)" stroke="var(--blue-400)" stroke-dasharray="4 4"/>
      <line x1="${cx}" y1="${cy}" x2="${rx.toFixed(1)}" y2="${ry.toFixed(1)}" stroke="var(--ink)" stroke-dasharray="3 3" opacity=".6"/>
      <circle cx="${cx}" cy="${cy}" r="7" fill="var(--blue)"/><text x="${cx + 10}" y="${cy - 10}" style="font:700 11px Inter;fill:var(--ink)">Saved</text>
      <circle cx="${rx.toFixed(1)}" cy="${ry.toFixed(1)}" r="7" fill="${x.distM > g ? 'var(--red)' : 'var(--green)'}"/><text x="${(rx + 10).toFixed(1)}" y="${(ry + 4).toFixed(1)}" style="font:700 11px Inter;fill:var(--ink)">Reported · ${x.distM} m</text>
      <text x="10" y="232" style="font:600 10px Inter;fill:var(--muted)">Dashed circle = ${g} m geofence</text></svg>`;
    return { title: 'Location fix · ' + esc(m.name), sub: `${x.id} · ${esc(D.seById[x.se].name)} · ${P.ago(x.ageMin)}`,
      body: `${svg}${P.kvList([['Distance', `<b>${x.distM} m</b> ${x.distM > g ? P.badge('Outside geofence', 'warn') : P.badge('Inside geofence', 'pos')}`], ['GPS accuracy', '±' + x.acc + ' m'], ['Geofence', g + ' m ' + P.cfgBadge('geofence_m')], ['Customer', P.mechA(m)]])}
        <div><div class="sec-t">Shop photo</div>${x.photo ? `<div class="ac-photo">Shop board · ${esc(m.name)}</div>` : P.empty('No photo', 'Ask the SE for a shop photo.', 'eye')}</div>`,
      foot: `<button class="btn" data-act="acQAsk" data-q="loc" data-id="${x.id}">Ask SE</button><span class="sp"></span><button class="btn" data-act="acQSet" data-q="loc" data-id="${x.id}" data-v="Kept saved">Keep saved</button><button class="btn primary" data-act="acQSet" data-q="loc" data-id="${x.id}" data-v="Accepted">Accept new location</button>` };
  };

  /* ================= Suggested system nudges (cfg: system_nudges) ================= */
  P.A.acSg = (d) => {
    const x = D.nudgeSuggest.find((i) => i.id === d.id); if (!x) return;
    if (d.v === 'Sent') { if (limitHit(x.se)) { P.toast(esc(D.seById[x.se].name) + ' already got ' + P.cfg('nudge_rate_limit') + ' nudges today · rate limit', { err: 1 }); return; } const t = tplByFlag(x.flag); const n = P.sendNudge({ text: x.edited || fillTpl(t.body, x.se), ses: [x.se], source: 'System', pri: x.pri, alert: x.alert }); n.rule = x.rule; n.group = t.grp; n.by = 'System rule · sent by ' + D.manager.name; x.nudge = n.id; }
    if (d.v === 'Suggested' && x.nudge) { D.nudges = D.nudges.filter((n) => n.id !== x.nudge); delete x.nudge; }
    x.status = d.v; P.toast(d.v === 'Sent' ? 'Nudge sent to ' + esc(D.seById[x.se].name) : d.v === 'Discarded' ? 'Suggestion discarded' : 'Restored');
  };
  P.A.acSgBulk = (d) => { let n = 0, sk = 0; P.list(d.ids).forEach((id) => { const x = D.nudgeSuggest.find((i) => i.id === id); if (!x || x.status !== 'Suggested') return; if (limitHit(x.se)) { sk++; return; } P.A.acSg({ id, v: 'Sent' }); n++; }); P.S.t[d.t].sel = []; P.S.toasts = []; P.toast(n + ' nudges sent' + (sk ? ' · ' + sk + ' skipped (rate limit)' : '')); };
  P.modals.acSgEdit = (o) => { const x = D.nudgeSuggest.find((i) => i.id === o.id) || {}; const t = tplByFlag(x.flag); return { title: 'Edit before sending', sub: esc(x.flag + ' · ' + (D.seById[x.se] || {}).name), body: `<div class="fld"><label for="ac-sge">Message</label><textarea class="inp" id="ac-sge" name="text">${esc(x.edited || fillTpl(t.body, x.se))}</textarea></div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="acSgEditDo" data-id="${esc(o.id)}">${P.ic('send')}Save & send</button>` }; };
  P.A.acSgEditDo = (d) => { const x = D.nudgeSuggest.find((i) => i.id === d.id); if (!x) return; const v = P.vals('.modal'); if (v.text) x.edited = v.text; P.S.modal = null; P.A.acSg({ id: d.id, v: 'Sent' }); };

  /* ================= WhatsApp templates (17, one per flag) ================= */
  const NGRP = { A: 'Start of day — punch-in, first visit', B: 'Field activity — idle, drive-by, fair workday, no orders', C: 'Performance & pay — Red, Yellow, trend, incentive', D: 'Customers — lapsing, dormant book, returns', E: 'Follow-ups — issues, next steps, manual notes' };
  if (!D.waTemplates) D.waTemplates = [
    ['Not punched in', 'A', 'Hi {spoc}, you haven’t punched in yet ({time}). {visits} visits are planned today. Please punch in or tell me what’s wrong. — {asm}'],
    ['No visit after punch-in', 'A', '{spoc}, you punched in at {punch} but no visit has started. First stop: {first_customer}.'],
    ['Idle', 'B', '{spoc}, no activity for {idle}. Your next planned visit is {first_customer}. Need help?'],
    ['Late punch-in', 'A', '{spoc}, punch-in at {punch} is after the {reporting} reporting time. Please start on time tomorrow.'],
    ['Late first visit', 'A', '{spoc}, your first visit should start by {late_first}. Today it hasn’t yet — head to {first_customer}.'],
    ['Drive-by visits', 'B', '{spoc}, {short} visits this week were shorter than {short_rule}. Take time to pitch and ask for the order.'],
    ['Fair workday at risk', 'B', '{spoc}, only {fw_days} of {fw_total} days this week had {fw_orders}+ orders. Payout is cut by {fw_cut} below {fw_need} of days.'],
    ['No orders today', 'B', '{spoc}, no orders yet today ({time}). {due_count} shops in your plan usually order today — start with {first_customer}.'],
    ['Red', 'C', '{spoc}, you are at {pace} of month pace ({gap} behind). Let’s speak today at {time} on how to close it.'],
    ['Yellow', 'C', '{spoc}, you are at {pace} of pace. {need_day}/day for the rest of the week gets you to target.'],
    ['Trending down month on month', 'C', '{spoc}, GMV is {mom} vs last month at this point. Focus on {focus} this week.'],
    ['Key customers lapsing', 'D', '{spoc}, {lapsing} key customers haven’t ordered recently, starting with {top_lapsing}. Visit them this week.'],
    ['Dormant book', 'D', '{spoc}, {dormant_pct} of your book is dormant. Win-back offer: 7% off, up to ₹300, on ₹1,500+.'],
    ['High returns', 'D', '{spoc}, returns are {returns_pct} of your GMV (limit {returns_rule}). Double-check items before placing orders.'],
    ['Incentive nudge', 'C', '{spoc}, you are {slab_gap} away from your next slab ({slab}). One more push today!'],
    ['Issue follow-up', 'E', '{spoc}, please follow up on the {issue} at {issue_customer} today and update me.'],
    ['Next-step reminder', 'E', '{spoc}, reminder: {next_step} for {next_customer} is due {due}.'],
  ].map(([flag, grp, body], i) => ({ id: 'WA-' + String(i + 1).padStart(2, '0'), flag, grp, body, ver: 1, history: [{ v: 1, d: '1 Nov', by: 'Sales ops', note: 'Created' }] }));
  const tplByFlag = (f) => D.waTemplates.find((t) => t.flag === f) || D.waTemplates[0];
  const sampleFor = (flag) => {
    const ses = P.ses(); const on = (s) => s.att.status === 'in' || s.att.status === 'late';
    const f = { 'Not punched in': (s) => s.att.status === 'nci', 'No visit after punch-in': (s) => on(s) && s.p.today.visitsC === 0, Idle: (s) => on(s) && s.act.status === 'idle', 'Late punch-in': (s) => s.att.status === 'late', 'Late first visit': (s) => on(s) && (!s.firstVisit || s.firstVisit > P.cfg('late_first_visit')), 'Drive-by visits': (s) => s.quality.shortVisits >= 3, 'Fair workday at risk': (s) => s.gate === 'atrisk', 'No orders today': (s) => on(s) && s.p.today.orders === 0, Red: (s) => s.band === 'red', Yellow: (s) => s.band === 'yellow', 'Trending down month on month': (s) => s.p.mtd.gmv < s.p.pmtd.gmv * 0.95, 'High returns': (s) => true }[flag];
    return (f && ses.find(f)) || ses[0] || D.ses[0];
  };
  const fillTpl = (body, seId) => {
    const s = D.seById[seId] || D.ses[0]; const b = D.beats[s.id] || { visits: [] };
    const next = b.visits.find((v) => v.status === 'planned' || v.status === 'inprogress') || b.visits[0];
    const mechs = (s.mechs || []).map((id) => D.mechById[id]).filter(Boolean);
    const lapsing = mechs.filter((m) => m.life === 'atrisk' && m.potential !== 'Low');
    const ret = D.orders.filter((o) => o.se === s.id && o.daysAgo <= 7);
    const retAmt = P.sum(ret.filter((o) => o.status === 'Returned' || o.status === 'Returning'), 'amount'); const gmv7 = P.sum(ret.filter((o) => !o.kam), 'amount');
    const cmp = D.complaints.find((c) => c.se === s.id && c.status !== 'Resolved'); const task = D.tasks.find((t) => t.se === s.id && t.status !== 'Done');
    const gapSlab = Math.max(1, Math.round((s.payout ? s.payout.onOffer - s.payout.earned : 600) / 10) * 10);
    const fwTot = (P.wk ? P.wk().day : 2); const fwDays = Math.max(0, Math.round(fwTot * Math.min(1, (s.p.week.orders / Math.max(1, fwTot)) / P.cfg('fair_workday_orders'))));
    const shortRule = P.cfg('short_visit') === 'lt60s' ? '60 seconds' : '5 minutes';
    const map = { spoc: s.name.split(' ')[0], asm: D.manager.name.split(' ')[0] + ' (CM)', time: D.nowL, visits: b.visits.length, punch: s.att.time || 'not yet', reporting: P.cfg('reporting_time'), first_customer: next ? D.mechById[next.mech].name : 'your first shop', idle: fmtM(s.act.since || 0), late_first: P.cfg('late_first_visit'), short: s.quality.shortVisits, short_rule: shortRule,
      fw_days: fwDays, fw_total: fwTot, fw_orders: P.cfg('fair_workday_orders'), fw_cut: P.pct(P.cfg('fair_workday_cut_pct')), fw_need: P.pct(P.cfg('fair_workday_days_pct')), due_count: b.visits.filter((v) => v.type === 'repeat').length || 2,
      pace: P.pct(s.pace), gap: P.inr(Math.max(0, s.p.mtd.tgt - s.p.mtd.gmv)), need_day: P.wkNeed ? P.inr(P.wkNeed(s, 'gmv')) : '—', mom: (s.p.mtd.gmv >= s.p.pmtd.gmv ? '+' : '−') + P.pct(Math.abs(P.chg(s.p.mtd.gmv, s.p.pmtd.gmv) || 0), 1), focus: 'Partnr 20W40 and brake parts',
      lapsing: lapsing.length || 2, top_lapsing: lapsing[0] ? lapsing[0].name : 'your top shops', dormant_pct: P.pct(mechs.filter((m) => m.life === 'inactive').length / Math.max(1, mechs.length)), returns_pct: P.pct(retAmt / Math.max(1, gmv7), 1), returns_rule: P.pct(P.cfg('high_returns_pct')),
      slab_gap: P.inr(gapSlab), slab: P.cfg('order_slabs'), issue: cmp ? cmp.type.toLowerCase() + ' complaint' : 'pending issue', issue_customer: cmp ? D.mechById[cmp.mech].name : 'the shop', next_step: task ? task.title : 'Call back with the price', next_customer: task && task.mech ? D.mechById[task.mech].name : next ? D.mechById[next.mech].name : 'the customer', due: task ? task.due.toLowerCase() : 'today' };
    return String(body).replace(/\{(\w+)\}/g, (m, k) => (map[k] != null ? map[k] : m));
  };
  P.waFill = fillTpl; // shared: other modules may use templates with live data
  function templates() {
    const can = canEditRules();
    return `<div class="card tight"><div class="row wrap"><span class="note">${ic('msg', 13)} One WhatsApp template per flag. Placeholders like <code>{spoc}</code> fill from live data; preview uses a matching SE.</span><span class="sp"></span>${can ? P.permBadge('rule.edit') : `<span class="perm unc">${ic('lock', 12)} Editing off for CMs</span>`}${P.cfgBadge('asm_edit_templates')}</div>
      <div class="ac-chips mt8">${Object.entries(NGRP).map(([k, l]) => `<span class="badge out"><b>${k}</b>&nbsp;${esc(l)}</span>`).join('')}</div></div>
      <div class="grid g3">${D.waTemplates.map((t) => { const s = sampleFor(t.flag); return `<div class="card tight ac-tpl"><div class="row"><span class="ac-g">${t.grp}</span><b>${esc(t.flag)}</b><span class="sp"></span><span class="muted xs">${t.id} · v${t.ver}</span></div>
        <pre>${esc(t.body)}</pre><div class="xs muted">Preview · ${esc(s.name)}</div><div class="wa">${esc(fillTpl(t.body, s.id))}</div>
        <div class="row"><button class="btn xs primary" data-act="acComposeOpen" data-tpl="${t.id}">${ic('send', 12)} Use</button>${can ? `<button class="btn xs" data-act="modal" data-n="acTplEdit" data-id="${t.id}">${ic('edit', 12)} Edit</button>` : `<button class="btn xs" disabled title="CM editing is off">${ic('lock', 12)} Edit</button>`}</div></div>`; }).join('')}</div>`;
  }
  P.modals.acTplEdit = (o) => { const t = D.waTemplates.find((x) => x.id === o.id) || {}; if (!canEditRules()) return P.modals.nudgeRule({}); return { title: 'Edit template · ' + esc(t.flag), sub: 'Saves v' + ((t.ver || 1) + 1) + '. Keep placeholders in braces.', body: `<div class="fld"><label for="ac-te">Template</label><textarea class="inp" id="ac-te" name="body" style="min-height:120px">${esc(t.body)}</textarea></div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="acTplSave" data-id="${esc(o.id)}">Save new version</button>` }; };
  P.A.acTplSave = (d) => { const t = D.waTemplates.find((x) => x.id === d.id); if (!t) return; const v = P.vals('.modal'); if (v.body) t.body = v.body; t.ver++; t.history.push({ v: t.ver, d: 'Today', by: D.manager.name, note: 'Edited' }); P.log('Edited WhatsApp template ' + t.id); P.S.modal = null; P.toast('Template saved · v' + t.ver); };

  /* ================= Compose (presets, critical / mandate, expiry, rate limit) ================= */
  const nudgesToday = (seId) => D.nudges.filter((n) => n.se === seId && n.sentAgo <= D.nowMin && ['Manual', 'Broadcast', 'System', 'AI', 'Compose'].includes(n.source)).length;
  const limitHit = (seId) => nudgesToday(seId) >= P.cfg('nudge_rate_limit');
  const AUD = {
    reds: ['All Reds', (s) => s.band === 'red'],
    nopunch: ['Not punched in', (s) => s.att.status === 'nci' || s.att.status === 'absent'],
    novisit: ['No visit yet', (s) => (s.att.status === 'in' || s.att.status === 'late') && s.p.today.visitsC === 0],
    behind: ['Running behind', (s) => (s.att.status === 'in' || s.att.status === 'late') && s.p.today.tgt && s.p.today.gmv < s.p.today.tgt * 0.6],
    scope: ['Current filters', () => true],
  };
  P.A.acComposeOpen = (d) => { const t = d.tpl ? D.waTemplates.find((x) => x.id === d.tpl) : null; S.comp = { aud: d.aud || (t && t.flag === 'Red' ? 'reds' : t && t.flag === 'Not punched in' ? 'nopunch' : 'reds'), tpl: t ? t.id : 'WA-09', text: null, crit: false, mand: false, exp: P.cfg('alert_expiry_h'), wa: true, app: true }; P.S.modal = { n: 'acCompose' }; };
  P.modals.acCompose = () => {
    const c = S.comp || (S.comp = { aud: 'reds', tpl: 'WA-09', crit: false, mand: false, exp: P.cfg('alert_expiry_h'), wa: true, app: true });
    const ses = P.ses(AUD[c.aud][1]); const ok = ses.filter((s) => !limitHit(s.id)); const skip = ses.length - ok.length;
    const t = D.waTemplates.find((x) => x.id === c.tpl); const body = c.text != null ? c.text : t ? t.body : '';
    const first = ok[0] || ses[0];
    return { title: 'Compose nudge', sub: 'Personalised per SE from live data. Only SEs in your scope.', wide: true,
      body: `<div class="grid g-32" style="gap:20px"><div class="form">
        <div class="fld"><span class="lb">Audience</span><div class="ac-chips">${Object.entries(AUD).map(([k, [l, f]]) => `<button type="button" class="btn xs ${c.aud === k ? 'dark' : ''}" data-act="acCSet" data-k="aud" data-v="${k}">${l} · ${P.ses(f).length}</button>`).join('')}</div>
          <span class="hint">${ok.length} will receive it${skip ? ` · <b class="warn-t">${skip} skipped — already got ${P.cfg('nudge_rate_limit')} nudges today</b>` : ''} · rate limit ${P.cfg('nudge_rate_limit')}/SE/day ${P.cfgBadge('nudge_rate_limit')}</span></div>
        <div class="fld"><label for="ac-ct">Template</label><select class="inp" id="ac-ct" data-ch="acCTpl"><option value="">Custom message</option>${D.waTemplates.map((x) => `<option value="${x.id}" ${x.id === c.tpl ? 'selected' : ''}>${x.grp} · ${esc(x.flag)}</option>`).join('')}</select></div>
        <div class="fld"><label for="ac-cx">Message</label><textarea class="inp" id="ac-cx" data-in="acCText" maxlength="320">${esc(body)}</textarea><span class="hint">Placeholders like {spoc}, {pace}, {gap}, {first_customer} fill per SE.</span></div>
        <div class="two"><label class="row small"><input type="checkbox" data-ch="acCChk" data-k="crit" ${c.crit ? 'checked' : ''}> <b>Critical</b> — acknowledgement required</label><label class="row small"><input type="checkbox" data-ch="acCChk" data-k="mand" ${c.mand ? 'checked' : ''}> <b>Mandate</b> — SE cannot skip</label></div>
        <div class="two"><div class="fld"><label for="ac-ce">Expires after (hours)</label><input class="inp" id="ac-ce" type="number" min="1" max="72" value="${c.exp}" data-ch="acCExp"><span class="hint">Default from settings ${P.cfgBadge('alert_expiry_h')}</span></div>
          <div class="fld"><span class="lb">Channels</span><label class="row small"><input type="checkbox" data-ch="acCChk" data-k="app" ${c.app ? 'checked' : ''}> SE app</label><label class="row small"><input type="checkbox" data-ch="acCChk" data-k="wa" ${c.wa ? 'checked' : ''}> WhatsApp</label></div></div>
      </div><div><div class="xs muted mb8">Preview · ${first ? esc(first.name) : 'no recipient'}</div><div class="phone"><div class="scr"><div class="xs" style="opacity:.8;text-align:center;margin-bottom:10px">15:51 · WhatsApp</div><div class="ntf"><img src="assets/partnr-mark.png" alt=""><div><b>Partnr Sales${c.crit ? ' · Critical' : ''}${c.mand ? ' · Mandate' : ''}</b><div id="ac-cprev">${esc(first ? fillTpl(body, first.id) : body)}</div><div class="faint xs mt4">${c.crit ? 'Tap to acknowledge · ' : ''}expires in ${c.exp} h</div></div></div></div></div></div></div>`,
      foot: `<span class="muted small">${ok.length} recipients</span><span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="acComposeSend" ${ok.length ? '' : 'disabled'}>${P.ic('send')}Send to ${ok.length}</button>` };
  };
  P.A.acCSet = (d) => { S.comp[d.k] = d.v; };
  P.C.acCTpl = (v) => { S.comp.tpl = v; S.comp.text = null; if (!v) S.comp.text = ''; };
  P.I.acCText = (v) => { S.comp.text = v; const el = typeof document !== 'undefined' && document.getElementById('ac-cprev'); const s = P.ses(AUD[S.comp.aud][1]).find((x) => !limitHit(x.id)); if (el) el.textContent = s ? fillTpl(v, s.id) : v; return false; };
  P.C.acCChk = (v, el) => { S.comp[el.dataset.k] = !!v; };
  P.C.acCExp = (v) => { S.comp.exp = Math.max(1, Math.min(72, +v || P.cfg('alert_expiry_h'))); };
  P.A.acComposeSend = () => {
    const c = S.comp; const ses = P.ses(AUD[c.aud][1]); const ok = ses.filter((s) => !limitHit(s.id)); const t = D.waTemplates.find((x) => x.id === c.tpl); const body = c.text != null ? c.text : t ? t.body : '';
    if (!body.trim()) { P.toast('Write a message first', { err: 1 }); return; }
    const bid = 'B-' + (D.nudgeBatches.length + 101);
    const ids = ok.map((s) => { const n = P.sendNudge({ text: fillTpl(body, s.id), ses: [s.id], source: 'Manual', pri: c.crit ? 'High' : 'Medium', ack: c.crit }); Object.assign(n, { critical: c.crit, mandate: c.mand, expiresH: c.exp, batch: bid, group: t ? t.grp : 'E', channel: [c.app && 'App', c.wa && 'WhatsApp'].filter(Boolean).join(' + ') }); return n.id; });
    D.nudgeBatches.unshift({ id: bid, label: AUD[c.aud][0] + (t ? ' · ' + t.flag : ''), ids, crit: c.crit, mand: c.mand, at: P.clock(), resent: 0 });
    P.S.modal = null; P.toast(`Sent to ${ids.length} SEs${ses.length - ok.length ? ` · ${ses.length - ok.length} skipped (rate limit)` : ''}`, { link: ['View', '#/admin?tab=nudgelog'] });
  };
  // enforce the per-SE daily rate limit on the shared single-SE nudge too
  const coreSend = P.A.nudgeSend;
  P.A.nudgeSend = (d) => { const v = P.vals('.modal'); const ids = P.list(d.ids).length > 1 ? P.list(d.ids) : [v.se || P.list(d.ids)[0]].filter(Boolean); if (ids.length === 1 && limitHit(ids[0])) { P.toast(esc(D.seById[ids[0]].name) + ' already got ' + P.cfg('nudge_rate_limit') + ' nudges today · rate limit (setting)', { err: 1 }); return false; } return coreSend(d); };
  const unacked = (n) => ['Sent', 'Delivered', 'Read'].includes(n.status);
  function batchesCard() {
    const bs = D.nudgeBatches.slice(0, 5);
    if (!bs.length) return '';
    return P.card({ t: 'Recent sends · acknowledgement', sub: 'Resend reaches only SEs who have not acknowledged', body: `<div class="list">${bs.map((b) => { const ns = b.ids.map((id) => D.nudges.find((n) => n.id === id)).filter(Boolean); const un = ns.filter(unacked); return `<div class="li"><div class="lm"><div class="lt"><span>${esc(b.label)}</span>${b.crit ? P.badge('Critical', 'crit') : ''}${b.mand ? P.badge('Mandate', 'dark') : ''}</div><div class="ls">${b.id} · ${b.at} · ${ns.length - un.length}/${ns.length} acknowledged${b.resent ? ' · resent ' + b.resent + '×' : ''}</div></div>${P.prog((ns.length - un.length) / Math.max(1, ns.length))}<button class="btn xs" data-act="acResend" data-id="${b.id}" ${un.length ? '' : 'disabled'}>${ic('send', 12)} Resend to ${un.length}</button></div>`; }).join('')}</div>` });
  }
  P.A.acResend = (d) => { const b = D.nudgeBatches.find((x) => x.id === d.id); if (!b) return; const un = b.ids.map((id) => D.nudges.find((n) => n.id === id)).filter((n) => n && unacked(n)); un.forEach((n) => { n.sentAgo = 0; n.status = 'Sent'; n.resent = (n.resent || 0) + 1; }); b.resent++; P.log('Resent ' + b.id + ' to ' + un.length + ' SEs'); P.toast('Resent to ' + un.length + ' SEs who had not acknowledged'); };
  P.A.acResendSel = (d) => { const ns = P.list(d.ids).map((id) => D.nudges.find((n) => n.id === id)).filter((n) => n && unacked(n)); ns.forEach((n) => { n.sentAgo = 0; n.resent = (n.resent || 0) + 1; }); P.S.t[d.t].sel = []; P.toast(ns.length ? 'Resent ' + ns.length + ' unacknowledged nudges' : 'All selected nudges were already acknowledged', { err: !ns.length }); };
  // nudge log groups A–E
  const nGroup = (n) => {
    if (n.group) return n.group;
    const t = (n.text || '').toLowerCase();
    if (/check in|punch|acknowledge|beat plan|start/.test(t)) return 'A';
    if (/visits today|idle|no visit|pace|shops are near|fair/.test(t)) return 'B';
    if (/gate|incentive|behind|target|slab|partnr switch|brake parts/.test(t)) return 'C';
    if (/win-back|krishna|customer|order due|dormant|returns/.test(t)) return 'D';
    return 'E';
  };

  /* ================= Contact log ================= */
  function contacts() {
    const f = S.cdir || 'all';
    const coreCalls = D.nudges.filter((n) => n.source === 'Call' && n.se).map((n) => ({ id: 'CL-' + n.id, from: 'CM', fromType: 'CM', to: n.se, toType: 'SE', why: 'Manager call', channel: 'Call', dur: 120, at: 'Today', outcome: n.outcome || 'Reached', ...((s) => ({ store: s.store, city: s.city, cluster: s.cluster }))(D.seById[n.se]) }));
    const all = coreCalls.concat(D.contactLog).filter((x) => P.geoOK(x));
    const rows = all.filter((x) => f === 'all' || (f === 'asm' ? x.fromType === 'CM' : x.fromType === 'SE'));
    const nm = (id, type) => (type === 'CM' ? D.manager.name + ' (CM)' : type === 'SE' ? (D.seById[id] || {}).name : (D.mechById[id] || {}).name);
    const cols = [
      { k: 'at', l: 'When', r: (x) => `<span class="small">${esc(x.at)}</span>` },
      { k: 'from', l: 'Who', v: (x) => nm(x.from, x.fromType), r: (x) => (x.fromType === 'SE' ? P.who(x.from, false) : `<b>${esc(nm(x.from, x.fromType))}</b>`) },
      { k: 'to', l: 'Contacted', v: (x) => nm(x.to, x.toType), r: (x) => (x.toType === 'SE' ? P.who(x.to, false) : P.mechA(x.to, false)) },
      { k: 'why', l: 'Why', r: (x) => esc(x.why) },
      { k: 'channel', l: 'Channel', r: (x) => P.badge(x.channel, x.channel === 'WhatsApp' ? 'pos' : 'info') },
      { k: 'dur', l: 'Duration', num: 1, r: (x) => (x.dur ? fmtM(x.dur / 60) : '—') },
      { k: 'outcome', l: 'Outcome', r: (x) => `<span class="small">${esc(x.outcome)}</span>` },
    ];
    const talk = P.sum(all.filter((x) => x.fromType === 'CM'), 'dur');
    return `<div class="card tight"><div class="stats">${P.stat({ l: 'CM → SE contacts', v: all.filter((x) => x.fromType === 'CM').length, act: 'acCDir', args: { v: 'asm' } })}${P.stat({ l: 'Your talk time', v: fmtM(talk / 60) })}${P.stat({ l: 'Reds contacted today', v: P.uniq(all.filter((x) => x.fromType === 'CM' && D.seById[x.to] && D.seById[x.to].band === 'red').map((x) => x.to)).length + ' / ' + P.ses((s) => s.band === 'red').length, tone: 'crit' })}${P.stat({ l: 'SE → customer calls', v: all.filter((x) => x.fromType === 'SE').length, act: 'acCDir', args: { v: 'spoc' } })}</div>
      <div class="note mt8">Click-to-call logs appear here automatically. Durations come from the telephony provider (placeholder).</div></div>
      ${P.table({ id: 'ac-contacts', rows, cols, noun: 'contacts', search: (x) => nm(x.from, x.fromType) + ' ' + nm(x.to, x.toType) + ' ' + x.why, ph: 'Search people or reasons', tools: P.pills([['all', 'All'], ['asm', 'CM → SE'], ['spoc', 'SE → customer']], f, (id) => `data-act="acCDir" data-v="${id}"`), groups: [{ k: 'who', l: 'Caller', fn: (x) => nm(x.from, x.fromType) }] })}`;
  }
  P.A.acCDir = (d) => { S.cdir = d.v; if (P.S.t['ac-contacts']) P.S.t['ac-contacts'].p = 0; };

  /* =====================================================================
     Needs attention v10 — one workspace: summary · By priority / By category rail · ONE worklist · drawer · contextual bulk.
     Every count comes from NA.items() in the current geography, so the rail, the summary and the list always agree.
     ===================================================================== */
  const V10_PG = [['all', 'All open', 'layers'], ['critical', 'Critical', 'alert'], ['high', 'High priority', 'flag'], ['today', 'Due today', 'calendar'], ['overdue', 'Overdue', 'clock'], ['mine', 'Awaiting my action', 'check']];
  const V10_AREAS = [['spocs', 'SEs & Field', 'users'], ['customers', 'Customers', 'wrench'], ['orders', 'Orders & Service', 'receipt']];
  const V10_RESP = [['all', 'All'], ['mine', 'Needs my action'], ['handled', 'Assigned to someone else'], ['awaiting', 'Awaiting response'], ['sug', 'System suggested']];
  const dueToday = (i) => !i.overdue && !!i.due && !/day before/.test(i.due);
  const pgOK = (pg) => (i) => (pg === 'critical' ? i.pri === 'critical' : pg === 'high' ? i.pri === 'high' : pg === 'today' ? dueToday(i) : pg === 'overdue' ? i.overdue : pg === 'mine' ? NA.isMine(i) : true);
  const respOK = (t) => (i) => (t === 'mine' ? NA.isMine(i) : t === 'handled' ? i.resp === 'other' && i.wf !== 'awaiting' : t === 'awaiting' ? i.resp !== 'sug' && i.wf === 'awaiting' : t === 'sug' ? i.resp === 'sug' : i.resp !== 'sug');
  function q10(R) {
    const q = R.q; const view = q.view === 'category' || (!q.view && (CAT_BY[q.cat] || q.area)) ? 'category' : 'priority';
    const pg = V10_PG.some((x) => x[0] === q.pg) ? q.pg : PRI[q.pri] && !q.view ? q.pri : q.od === '1' ? 'overdue' : 'all';
    const cat = CAT_BY[q.cat] && !CAT_BY[q.cat].hide ? q.cat : ''; const area = cat ? CAT_BY[cat].area : V10_AREAS.some((a) => a[0] === q.area) || q.area === 'approvals' ? q.area : '';
    const t = V10_RESP.some((x) => x[0] === q.t) ? q.t : q.resp === 'sug' ? 'sug' : q.t === 'handled' ? 'handled' : 'all';
    const kind = q.kind || ''; const pri = PRI[q.pri] ? q.pri : ''; const status = ['open', 'progress', 'awaiting'].includes(q.status) ? q.status : '';
    const sel = view === 'priority' ? pg : cat || area || 'all';
    return { view, pg, cat, area, t, kind, pri: view === 'category' ? pri : '', status, od: false, tid: 'na10-' + view + '-' + sel + '-' + t };
  }
  // Category explanations are calculated from the cases, never generic copy
  const catLine = (id, L) => {
    const se = P.uniq(L.map((i) => i.se).filter(Boolean)).length; const n = (k) => L.filter((i) => i.k === k).length;
    if (id === 'coverage') return `${se} SEs unavailable · ${P.num(L.reduce((a, i) => a + (i.nLeft || 0), 0))} planned visits without an SE`;
    if (id === 'attendance') return [n('nci') && `${n('nci')} not checked in`, n('leave') && `${n('leave')} leave requests`].filter(Boolean).join(' · ');
    if (id === 'ownership') return [n('pool') && `${P.num(L.filter((i) => i.k === 'pool').reduce((a, i) => a + (i.n || 0), 0))} customers in ${n('pool')} stores without an SE`, n('reassign') && `${n('reassign')} transfer requests`].filter(Boolean).join(' · ');
    if (id === 'orders') { const c = L.filter((i) => i.k === 'cancel'); return [c.length && `${c.length} large cancellations (${P.inr(c.reduce((a, i) => a + (i.amount || 0), 0))} order value)`, n('return') && `${n('return')} return requests`, L.filter((i) => i.k === 'issue').length && `${L.filter((i) => i.k === 'issue').length} delivery or quality reports`].filter(Boolean).join(' · '); }
    return `${L.length} cases · ${se} SEs`;
  };
  // Contextual bulk actions per issue category (eligibility is checked in the review step)
  const BULK10 = {
    attendance: [['remind', 'Send reminder'], ['assign', 'Assign follow-up'], ['approve', 'Approve eligible leave']], coverage: [['cover', 'Review coverage']], missed: [['assign', 'Request follow-up']],
    inactivity: [['remind', 'Send nudge']], exceptions: [['approve', 'Accept eligible requests']], nudgetask: [['remind', 'Remind eligible SEs']], safety: [['escalate', 'Escalate']],
    complaints: [['escalate', 'Escalate'], ['assign', 'Assign SE follow-up']], ownership: [['approve', 'Approve eligible transfers']], verify: [['assign', 'Assign verification'], ['approve', 'Approve eligible']],
    critfu: [['assign', 'Assign follow-up']], orders: [['assign', 'Assign recovery follow-up'], ['escalate', 'Escalate to Operations'], ['approve', 'Approve eligible returns']], pricing: [['escalate', 'Escalate to Operations']],
    approvals: [['approve', 'Approve eligible requests']], _: [['assign', 'Assign follow-up'], ['escalate', 'Escalate']],
  };
  const cols10 = () => [
    { k: 'aff', l: 'Affected', w: '170px', v: (i) => (i.mech && D.mechById[i.mech] ? D.mechById[i.mech].name : (D.seById[i.se] || {}).name || i.title), r: (i) => (i.k === 'pool' ? two(P.storeName(i.g.store), `${i.n} customers`) : ['complaint', 'cancel', 'custfu', 'closed', 'kyc'].includes(i.k) && i.mech ? mechCell(i.mech) : i.se ? seCell(i.se) : two(i.title)) },
    { k: 'why', l: 'Issue & reason', v: (i) => (SIMPLE10[i.k] || NA.meta(i).l) + ' ' + (i.why || ''), r: (i) => `<span class="na9-t"><b>${esc(SIMPLE10[i.k] || NA.meta(i).l)}</b><small>${esc(i.why || i.sub || '')}</small></span>` },
    { k: 'pri', l: 'Priority', w: '86px', v: (i) => PRI[i.pri][1], r: (i) => `<span class="na9-sev s-${{ critical: 'crit', high: 'high', medium: 'med', low: 'low' }[i.pri]}"><i></i>${PRI[i.pri][0]}</span>` },
    { k: 'owner', l: 'Owner · role', w: '124px', v: (i) => i.owner, r: (i) => two(i.owner === 'You' ? 'You' : i.owner, i.resp === 'sug' ? 'Optional suggestion' : i.role) },
    { k: 'due', l: 'Status · age', w: '128px', v: (i) => (i.overdue ? -1e9 : 0) - (i.ageMin || 0), r: (i) => `<span class="na9-t"><span class="na-st s-${i.wf}">${STAT(i)}</span><small class="${i.overdue ? 'neg' : ''}">${esc(P.age(i.ageMin || 0) + (i.due ? ' · ' + i.due : ''))}</small></span>` },
    { k: 'act', l: '', w: '108px', nosort: 1, r: (i) => `<span class="na-acts" data-stop="1">${actBtn10(i)}</span>` },
  ];
  const SIMPLE10 = { nci: 'Not checked in', achk: 'Check-in check failed', missed: 'Missed priority visit', idle: 'Extended inactivity', coverage: 'Visits need cover', pool: 'Customers without an SE', cci: 'Can’t check in', leave: 'Leave request', nudgeesc: 'Nudge not acknowledged', commit: 'Task overdue', custfu: 'Priority follow-up overdue', complaint: 'Complaint past window', issue: 'Field report', closed: 'Shop reported closed', loc: 'Location change', kyc: 'KYC / new customer', reassign: 'Transfer request', cancel: 'Large cancellation', return: 'Return request', visitreq: 'Visit or order exception' };
  const actBtn10 = (i) => {
    if (fin(i.out)) return '';
    if (i.k === 'coverage') return `<button type="button" class="btn xs na-ab" data-act="na10Cov" data-ids="${esc(i.id)}">Cover</button>`;
    if (i.dec && NA.isMine(i)) return `<button type="button" class="btn xs na-ab ghost" data-act="naOpen" data-id="${esc(i.id)}">${i.role === 'Forward' ? 'Forward' : 'Decide'}</button>`;
    if (NA.isMine(i) && i.btn) return i.btn.href ? `<a class="btn xs na-ab ghost" href="${i.btn.href}">${esc(i.btn.l)}</a>` : `<button type="button" class="btn xs na-ab ghost" data-act="${i.btn.act}" ${Object.entries(i.btn.args || {}).map(([a, v]) => `data-${a}="${esc(v)}"`).join(' ')}>${esc(i.btn.l)}</button>`;
    return `<button type="button" class="btn xs na-ab ghost" data-act="naOpen" data-id="${esc(i.id)}">View</button>`;
  };
  function render10(R) {
    if (P.clearNonGeo) P.clearNonGeo();
    const s = q10(R); const all = NA.items(); const un = all.filter((i) => !fin(i.out)); const open = un.filter((i) => i.resp !== 'sug');
    const mineN = open.filter(NA.isMine).length, critN = open.filter((i) => i.pri === 'critical').length, handled = open.filter((i) => i.resp === 'other').length;
    const h = (p) => P.href(Object.assign({ view: null, pg: null, cat: null, area: null, t: null, kind: null, pri: null, od: null, status: null }, p));
    // 1 · Summary — four counts of CASES from the same data
    const kc = (l, icon, v, sub, href, on, tone) => P.kpiCard({ l, icon, v: P.num(v), vs: sub, href, on, tone, bar: '', foot: [] });
    const cards = `<div class="c5-row na-kpis na9-kpis na10-k">${[
      kc('Open issues', 'layers', open.length, `${P.num(P.uniq(open.map((i) => i.se).filter(Boolean)).length)} SEs involved`, h({}), s.view === 'priority' && s.pg === 'all' && s.t === 'all'),
      kc('Critical', 'alert', critN, critN ? 'Need action now' : 'Nothing critical', h({ pg: 'critical' }), s.pg === 'critical' && s.view === 'priority', critN ? 'na9-hot' : ''),
      kc('Needs my action', 'check', mineN, 'You decide or act next', h({ t: 'mine' }), s.t === 'mine'),
      kc('Being handled', 'users', handled, 'With SEs or other teams', h({ t: 'handled' }), s.t === 'handled'),
    ].join('')}</div>`;
    // 2 · Rail: By priority / By category
    const nav = (href, on, icon, l, n, sub, extra) => `<a class="na10-i ${on ? 'on' : ''}" href="${href}">${icon ? `<span class="na10-ic">${P.ic(icon)}</span>` : ''}<span class="na10-l"><b>${esc(l)}</b>${sub ? `<small>${sub}</small>` : ''}</span>${extra || ''}<span class="na10-n">${P.num(n)}</span></a>`;
    const seg = `<div class="seg na10-seg"><a class="${s.view === 'priority' ? 'on' : ''}" href="${h({ t: s.t === 'all' ? null : s.t })}">By priority</a><a class="${s.view === 'category' ? 'on' : ''}" href="${h({ view: 'category', t: s.t === 'all' ? null : s.t })}">By category</a></div>`;
    let rail;
    if (s.view === 'priority') rail = V10_PG.map(([k, l, icon]) => nav(h({ pg: k === 'all' ? null : k, t: s.t === 'all' ? null : s.t }), s.pg === k, icon, l, open.filter(pgOK(k)).length)).join('');
    else {
      rail = V10_AREAS.map(([a, al, icon]) => { const L = open.filter((i) => i.area === a);
        const cats = CATS.filter((c) => c.area === a && !c.hide).map((c) => { const cl = L.filter((i) => i.cat === c.id); if (!cl.length) return '';
          const crit = cl.filter((i) => i.pri === 'critical').length, mine = cl.filter(NA.isMine).length;
          return `<a class="na10-c ${s.cat === c.id ? 'on' : ''} ${crit ? 'crit' : ''}" href="${h({ view: 'category', cat: c.id, t: s.t === 'all' ? null : s.t })}"><span class="na10-ct"><b>${esc(c.l)}</b><span class="na10-n">${P.num(cl.length)}</span></span><small>${esc(catLine(c.id, cl))}</small><span class="na10-cm">${mine ? `<span>${mine} need you</span>` : '<span class="muted">Others handling</span>'}${crit ? `<span class="na9-sev s-crit"><i></i>${crit} critical</span>` : ''}<span class="na10-cta">${esc(c.cta)} ›</span></span></a>`; }).join('');
        return `<div class="na10-grp"><a class="na10-gh ${s.area === a && !s.cat ? 'on' : ''}" href="${h({ view: 'category', area: a, t: s.t === 'all' ? null : s.t })}">${P.ic(icon)}<b>${esc(al)}</b><span class="na10-n">${P.num(L.length)}</span></a>${cats || '<div class="na10-none">Nothing open</div>'}</div>`; }).join('')
        + `<div class="na10-grp"><a class="na10-gh ${s.area === 'approvals' ? 'on' : ''}" href="${h({ view: 'category', area: 'approvals', t: s.t === 'all' ? null : s.t })}">${P.ic('check')}<b>Approvals & requests</b><span class="na10-n">${P.num(open.filter((i) => i.appr).length)}</span></a><div class="na10-none">Formal decisions across all areas · counted once in their own category</div></div>`;
    }
    // 3 · ONE worklist for the selection
    const base = s.view === 'priority' ? un.filter(pgOK(s.pg)) : un.filter((i) => (s.cat ? i.cat === s.cat : s.area === 'approvals' ? i.appr : s.area ? i.area === s.area : true));
    const rows = base.filter((i) => respOK(s.t)(i) && (!s.pri || i.pri === s.pri) && (!s.status || i.wf === s.status) && (!s.kind || i.k === s.kind))
      .sort((a, b) => PRI[a.pri][1] - PRI[b.pri][1] || (b.overdue - a.overdue) || (b.ageMin || 0) - (a.ageMin || 0));
    const title = s.view === 'priority' ? (V10_PG.find((x) => x[0] === s.pg) || [])[1] : s.cat ? CAT_BY[s.cat].l : s.area === 'approvals' ? 'Approvals & requests' : s.area ? (V10_AREAS.find((a) => a[0] === s.area) || [])[1] : 'All categories';
    const expl = s.cat ? CAT_BY[s.cat].ex : s.area === 'approvals' ? 'Decisions you are authorised to make. Each request also sits in its own category; it is counted once.' : s.view === 'priority' ? 'Sorted by priority, then overdue, then oldest.' : 'Pick a category on the left to narrow the list.';
    const respPills = `<div class="na10-resp">${V10_RESP.map(([k, l]) => `<a class="${s.t === k ? 'on' : ''}" href="${P.href({ t: k === 'all' ? null : k })}">${esc(l)} <b>${P.num(base.filter(respOK(k)).length)}</b></a>`).join('')}</div>`;
    const bulkKey = s.cat || (s.area === 'approvals' ? 'approvals' : '_');
    const bulk = (BULK10[bulkKey] || BULK10._).map(([a, l]) => ({ l, act: 'na10B' + a, icon: a === 'approve' ? 'check' : a === 'cover' ? 'swap' : a === 'escalate' ? 'up' : 'send' }));
    const list = `<section class="cc5 na10-w"><div class="c5-h na10-wh"><div class="c5-ht"><h3>${esc(title)} <span class="c5-nacount">${P.num(rows.length)}</span></h3><div class="c5-sub">${esc(expl)}</div></div></div>${respPills}
      <div class="na9-tbl">${P.table({ id: s.tid, rows, cols: cols10(), select: true, noun: 'cases', bar: false, search: (i) => [i.title, i.sub, i.why, i.owner].join(' '), rowAct: { act: 'naOpen', args: (i) => ({ id: i.id }) }, pageSize: 15, bulk, empty: { t: 'Nothing here', s: s.t !== 'all' ? 'Try “All” responsibility' : 'No open cases match this selection' } })}</div></section>`;
    const flags = `<div class="footnote na-foot">${ic('info', 13)}<span>Beat plans publish automatically, so they never need your approval here. Not confirmed yet, so shown as settings rather than rules: Open pool review time (${P.cfg('unassigned_sla_days')} days), complaint escalation window (${P.cfg('na_complaint_crit_h')} h), win-back deadline (${P.cfg('na_winback_h')} h), the maximum visits a covering SE can take, and who approves cancellations and KYC.</span></div>`;
    return `<div class="c5 na9 na10">${cards}<div class="na10-ws"><aside class="na10-rail">${seg}<div class="na10-nav">${rail}</div></aside><div class="na10-main">${list}</div></div>${flags}</div>`;
  }

  /* ---------- Contextual bulk: review step (selected · eligible · excluded · affected) then confirm ---------- */
  const ELIG = {
    remind: (i) => (!i.se ? 'No SE on the case' : i.resp === 'sug' ? 'Suggestion' : ''),
    assign: (i) => (!i.se ? 'No SE on the case' : D.tasks.some((t) => t.status !== 'Done' && t.se === i.se && (i.mech ? t.mech === i.mech : true) && /just now/.test(t.created)) ? 'Follow-up already assigned today' : ''),
    escalate: (i) => (i.out !== 'open' ? 'Already escalated or in progress' : ['complaint', 'issue', 'cancel'].includes(i.k) ? '' : 'Not an escalation case'),
    approve: (i) => (!i.dec ? (i.owner === 'Approver not confirmed' ? 'Approver not confirmed' : 'Not a formal request') : !NA.isMine(i) ? 'Not yours to decide' : i.role === 'Forward' ? 'VP decides; forward one by one' : !i.btn || !DIRECT.has(i.btn.act) ? 'Needs individual review' : ''),
  };
  const B_L = { remind: 'Send reminder', assign: 'Assign follow-up', escalate: 'Escalate', approve: 'Approve' };
  ['remind', 'assign', 'escalate', 'approve'].forEach((a) => { P.A['na10B' + a] = (d) => { P.S.modal = { n: 'na10BulkM', a, ids: d.ids, t: d.t }; }; });
  P.A.na10Bcover = (d) => { const ids = P.list(d.ids).filter((id) => /^CV-/.test(id)); if (!ids.length) { P.toast('Select cases in Beat plan & coverage', { err: 1 }); return; } P.S.modal = { n: 'na10CovM', ids: ids.join(',') }; };
  P.modals.na10BulkM = (m) => {
    const its = P.list(m.ids).map(find).filter(Boolean); const why = its.map((i) => [i, ELIG[m.a](i)]); const ok = why.filter((x) => !x[1]).map((x) => x[0]); const ex = why.filter((x) => x[1]);
    const ses = P.uniq(ok.map((i) => i.se).filter(Boolean)).length, cus = P.uniq(ok.map((i) => i.mech).filter(Boolean)).length;
    const exG = Object.entries(P.groupBy(ex, (x) => x[1])).map(([r, l]) => `<li><b>${l.length}</b> · ${esc(r)}</li>`).join('');
    return { title: `${B_L[m.a]} · review before confirming`, sub: m.a === 'approve' ? 'Each request is approved on its own record; open any you have not reviewed.' : 'Each case gets its own history entry.',
      body: `<div class="na10-bs"><div><small>Selected</small><b>${its.length}</b></div><div><small>Eligible</small><b>${ok.length}</b></div><div><small>Excluded</small><b>${ex.length}</b></div><div><small>Affected</small><b>${ses} SEs${cus ? ` · ${cus} customers` : ''}</b></div></div>
        ${ex.length ? `<div class="na10-ex"><b>Excluded</b><ul>${exG}</ul></div>` : ''}
        <div class="list">${ok.slice(0, 10).map((i) => `<div class="li"><div class="lm"><div class="lt"><span>${esc(i.title)}</span></div><div class="ls">${esc(i.why)}</div></div></div>`).join('')}${ok.length > 10 ? `<div class="muted small">…and ${ok.length - 10} more</div>` : ''}</div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" ${ok.length ? '' : 'disabled'} data-act="na10BulkDo" data-a="${m.a}" data-ids="${esc(ok.map((i) => i.id).join(','))}" data-t="${esc(m.t || '')}">${B_L[m.a]} · ${ok.length}</button>` };
  };
  P.A.na10BulkDo = (d) => {
    const its = P.list(d.ids).map(find).filter(Boolean); const keep = P.S.toasts.slice(); let n = 0;
    if (d.a === 'remind') { const ses = P.uniq(its.map((i) => i.se)); P.sendNudge({ text: 'Reminder from your Manager: please act on the item flagged today.', ses, source: 'Manual', pri: 'Medium' }); its.forEach((i) => { D.naState[i.id] = { out: 'acted', at: P.clock() }; hist(i.id, 'Reminder sent'); n++; }); }
    if (d.a === 'assign') its.forEach((i) => { P.addTask({ title: 'Follow up · ' + (SIMPLE10[i.k] || NA.meta(i).l) + ' · ' + i.title.split(' · ')[0], se: i.se, mech: i.mech, due: 'Today' }); D.naState[i.id] = { out: 'acted', at: P.clock() }; hist(i.id, 'Follow-up assigned to ' + ((D.seById[i.se] || {}).name || 'SE')); n++; });
    if (d.a === 'escalate') its.forEach((i) => { const to = i.k === 'complaint' ? 'Support lead' : 'Operations'; D.naState[i.id] = { out: 'acted', at: P.clock() }; hist(i.id, 'Escalated to ' + to); n++; });
    if (d.a === 'approve') its.forEach((i) => { P.A[i.btn.act](Object.assign({}, i.btn.args)); hist(i.id, 'Approved in bulk after review'); n++; P.S.modal = null; });
    CACHE = null; P.S.toasts = keep; P.S.modal = null; if (d.t && P.S.t[d.t]) P.S.t[d.t].sel = [];
    P.toast(`${B_L[d.a]} · ${n} cases updated · tracked under Being handled`);
  };

  /* ---------- Coverage workflow: affected SEs → their planned visits → eligible SEs → proposal → confirm ---------- */
  // Temporary cover for today only: the visit moves to another SE's plan; customer ownership does not change.
  const covSrc = (ids) => ids.map(find).filter((i) => i && i.k === 'coverage').map((i) => ({ it: i, se: D.seById[i.se], left: D.beats[i.se].visits.filter((v) => v.status === 'planned' && !v.coveredBy) }));
  const eligible = (store, exclude) => D.ses.filter((x) => x.store === store && !exclude.has(x.id) && (x.att.status === 'in' || x.att.status === 'late') && !(D.leaveReqs || []).some((l) => l.se === x.id && l.date === 'Today' && l.status === 'Approved') && D.beats[x.id]);
  const loadOf = (id, add) => D.beats[id].visits.filter((v) => v.status !== 'missed' && v.status !== 'skipped').length + (add[id] || 0);
  P.A.na10Cov = (d) => { P.S.drawer = null; P.S.modal = { n: 'na10CovM', ids: d.ids }; };
  P.modals.na10CovM = (m) => {
    const src = covSrc(P.list(m.ids)); const away = new Set(src.map((x) => x.se.id)); const add = {}; let nV = 0, nP = 0;
    const blocks = src.map(({ it, se, left }) => {
      const el = eligible(se.store, away); const allStore = D.ses.filter((x) => x.store === se.store && x.id !== se.id).length;
      const rows = left.slice().sort((a, b) => (a.prio === 'High' ? 0 : 1) - (b.prio === 'High' ? 0 : 1) || a.tMin - b.tMin).map((v) => {
        const best = el.slice().sort((a, b) => loadOf(a.id, add) - loadOf(b.id, add))[0]; if (best) add[best.id] = (add[best.id] || 0) + 1; nV++; if (v.prio === 'High') nP++;
        const mm = D.mechById[v.mech];
        return `<div class="na10-vr"><span class="num">${esc(v.time)}</span><span><b>${esc(mm.name)}</b><small>${esc(v.objective)}</small></span><span>${v.prio === 'High' ? '<span class="na9-sev s-high"><i></i>Priority</span>' : '<span class="muted small">' + esc(v.prio) + '</span>'}</span>
          <span><select class="inp" name="${esc(v.id)}" style="height:30px">${el.map((x) => `<option value="${x.id}" ${best && best.id === x.id ? 'selected' : ''}>${esc(x.name)} · ${loadOf(x.id, {})} visits today</option>`).join('')}<option value="" ${best ? '' : 'selected'}>Leave uncovered</option></select></span></div>`; }).join('');
      return `<div class="na10-cv"><div class="na10-cvh">${P.av(se.name, se.photo, 'sm')}<div><b>${esc(se.name)}</b><div class="muted small">${esc(it.why)}</div></div><span class="sp"></span><span class="small muted">${el.length} of ${allStore} SEs in ${esc(P.storeName(se.store))} available</span></div>
        ${left.length ? `<div class="na10-vr na10-vh"><span>Time</span><span>Customer · objective</span><span>Priority</span><span>Covered by (proposal)</span></div>${rows}` : '<div class="muted small">No planned visits left.</div>'}</div>`; }).join('');
    return { title: `Review coverage · ${src.length} SE${src.length > 1 ? 's' : ''}`, sub: 'Proposal puts priority visits first with the least-loaded SE in the same dark store who is checked in and not on leave. Change any row before confirming.', wide: true,
      body: `<div class="na10-bs"><div><small>SEs unavailable</small><b>${src.length}</b></div><div><small>Visits to cover</small><b>${nV}</b></div><div><small>Priority visits</small><b>${nP}</b></div><div><small>Covering SEs</small><b>${Object.keys(add).length}</b></div></div>${blocks}
        <div class="note mt8">${ic('info', 13)} Temporary cover for today only: visits move to the covering SE’s plan and both SEs are notified. Customer ownership does not change. The maximum visits an SE can take is not confirmed, so check the load shown.</div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="na10CovDo" data-ids="${esc(m.ids)}">Confirm cover</button>` };
  };
  P.A.na10CovDo = (d) => {
    const v = P.vals('.modal'); const src = covSrc(P.list(d.ids)); let moved = 0, kept = 0; const to = new Set();
    src.forEach(({ it, se, left }) => {
      const b = D.beats[se.id];
      left.forEach((vis) => { const tid = v[vis.id]; if (!tid || !D.beats[tid]) { kept++; return; }
        const tb = D.beats[tid]; b.visits = b.visits.filter((x) => x !== vis); vis.coveredBy = tid; vis.coverFor = se.id; vis.why = 'Covering for ' + se.name + ' (today only)';
        tb.visits.push(vis); tb.visits.sort((a, x) => a.tMin - x.tMin); tb.version++; tb.history.push({ v: tb.version, at: P.clock(), by: D.manager.name, note: 'Covering ' + D.mechById[vis.mech].name + ' for ' + se.name + ' (today only)' }); to.add(tid); moved++; });
      b.version++; b.history.push({ v: b.version, at: P.clock(), by: D.manager.name, note: `${moved} visits moved to other SEs for today` });
      D.naState[it.id] = { out: kept ? 'acted' : 'resolved', manual: true, at: P.clock() }; hist(it.id, `Coverage set: ${moved} visits to ${to.size} SEs${kept ? `, ${kept} left uncovered` : ''} · ownership unchanged`);
    });
    if (to.size) P.sendNudge({ text: 'You are covering extra visits today; they are in your beat plan.', ses: [...to], source: 'Manual', pri: 'High' });
    CACHE = null; P.S.modal = null; P.toast(`${moved} visits covered by ${to.size} SEs${kept ? ` · ${kept} left uncovered` : ''} · customer ownership unchanged`);
  };

  /* =====================================================================
     Needs attention v11 — four category cards · Priority + Issue type dropdowns · ONE table · one action per row.
     URL: ?c=team|field|cust|orders &pri=critical|high|medium|low &it=<issue type>. Older links (?area, ?cat, ?view, ?pg) map onto these.
     ===================================================================== */
  const OLD_AREA = { spocs: 'team', customers: 'cust', orders: 'orders', beat: 'field', approvals: '' };
  function q11(R) {
    const q = R.q; const okT = (x) => CAT_BY[x] && !CAT_BY[x].hide; let its = String(q.it || '').split(',').filter(okT); const fromCat = !its.length && okT(q.cat); if (fromCat) its = [q.cat]; let it = its.join(',');
    let c = AREAS.some((a) => a[0] === q.c) ? q.c : AREAS.some((a) => a[0] === q.area) ? q.area : OLD_AREA[q.area] || OLD_AREA[q.tab] || '';
    if (c) its = its.filter((x) => CAT_BY[x].area === c); else if (fromCat) c = CAT_BY[its[0]].area; it = its.join(',');
    const pri = PRI[q.pri] ? q.pri : PRI[q.pg] ? q.pg : '';
    const at = NA.ATABS && NA.ATABS.some((x) => x[0] === q.at) ? q.at : 'all'; const st = ['mine', 'progress', 'awaiting', 'closed'].includes(q.st) ? q.st : ''; const dir = at === 'appr' && ['recv', 'sent', 'await'].includes(q.dir) ? q.dir : '';
    return { c, it, its, pri, at, st, dir, t: 'all', status: '', cat: it, area: c, od: false, tid: 'na11-' + (c || 'all') + '-' + (it || 'x') + '-' + (pri || 'x') + '-' + at + '-' + (st || 'o') + (dir ? '-' + dir : '') };
  }
  const minsOfDue = (d) => { const m = /(\d+)\s*(m|h|d)/.exec(d || ''); return m ? +m[1] * (m[2] === 'd' ? 1440 : m[2] === 'h' ? 60 : 1) : 0; };
  // Time column: the most relevant of overdue · due · open-for, with its type spelled out
  const time11 = (i) => { const d = String(i.due || '').replace(/^win-back /, ''); if (d === 'overdue') return ['Overdue', 'od']; if (/overdue/.test(d)) return ['Overdue ' + d.replace(/^overdue\s*/, ''), 'od']; if (/due now/.test(d)) return ['Due now', 'od']; if (/due in/.test(d)) return ['Due in ' + d.replace(/^due in\s*/, ''), '']; if (/due (today|by end of day)/.test(d)) return ['Due today', '']; if (/^due /.test(d)) return ['Due ' + d.replace(/^due (the day before )?/, ''), '']; return ['Open ' + P.age(i.ageMin || 0), '']; };
  const urg11 = (i) => { const d = i.due || ''; return /overdue/.test(d) ? 1e6 + minsOfDue(d) : /due now/.test(d) ? 9e5 : /due in/.test(d) ? 5e5 - minsOfDue(d) : /due (today|by end)/.test(d) ? 4e5 : (i.ageMin || 0); };
  // One primary action per issue type; the drawer carries the rest
  const act11 = (i) => {
    const se = i.se; const b = (l, attrs) => `<button type="button" class="btn sm na11-a" ${attrs}>${l}</button>`; const a = (l, href) => `<a class="btn sm na11-a" href="${href}">${l}</a>`;
    if (fin(i.out)) return '';
    switch (i.k) {
      case 'nci': case 'idle': return se ? b('Call', `data-act="call" data-se="${esc(se)}"`) : '';
      case 'nudgeesc': return b('Nudge', `data-act="nudge" data-se="${esc(se)}"`);
      case 'coverage': return b('Reassign', `data-act="na10Cov" data-ids="${esc(i.id)}"`);
      case 'missed': return se ? a('Review visits', P.L.beat(se)) : '';
      case 'vver': return a('Verify', i.href);
      case 'pool': return a('Assign', '#/mechanics?tab=pool');
      case 'custfu': return NA.isMine(i) ? b('Assign', `data-act="naDo" data-id="${esc(i.id)}"`) : b('Review', `data-act="naOpen" data-id="${esc(i.id)}"`);
      case 'disc': return b('Review', `data-act="drawer" data-n="discrepancy" data-id="${esc(i.id)}"`);
      case 'closed': case 'loc': case 'kyc': return b('Verify', `data-act="naOpen" data-id="${esc(i.id)}"`);
      case 'cancel': return b('Review order', `data-act="naOpen" data-id="${esc(i.id)}"`);
      default: return b('Review', `data-act="naOpen" data-id="${esc(i.id)}"`);
    }
  };
  const ISSUE11 = { nci: 'Not checked in', achk: 'Check-in check failed', cci: 'Can’t check in', leave: 'Leave request', idle: 'Extended inactivity', nudgeesc: 'Nudge not acknowledged', commit: 'Task overdue', disc: 'Discrepancy raised', coverage: 'Coverage reassignment required', missed: 'Missed priority visit', visitreq: 'Visit exception request', issue: 'Field incident', vver: 'GPS outside shop radius', complaint: 'Escalated complaint', pool: 'Customers without an SE', reassign: 'Transfer request', closed: 'Shop reported closed', loc: 'Shop location changed', kyc: 'KYC / new customer review', custfu: 'Promised follow-up missed again', cancel: 'Unresolved cancellation', return: 'Return request' };
  const issueName = (i) => (i.k === 'issue' ? ({ Safety: 'Safety incident', Suspicious: 'Suspicious activity', Delivery: 'Delivery problem', Pricing: 'Pricing dispute', Quality: 'Product quality dispute' }[i.itype] || 'Field report') : i.k === 'visitreq' ? (i.kind2 || 'Request') : ISSUE11[i.k] || NA.meta(i).l);
  const aff11 = (i) => {
    const cell = (t, s2) => `<span class="na11-af"><b>${esc(t)}</b><small>${esc(s2 || '')}</small></span>`;
    if (i.k === 'pool') return cell(P.storeName(i.g.store), `${i.n} customers`);
    if (i.k === 'tgrp') return cell('Your team', `${i.n} SEs · group message`);
    if (i.k === 'cancel' && i.mech && D.mechById[i.mech]) return cell(D.mechById[i.mech].name, `${P.storeName(D.mechById[i.mech].store)}`);
    if (['complaint', 'custfu', 'closed', 'kyc', 'loc', 'return'].includes(i.k) && i.mech && D.mechById[i.mech]) return cell(D.mechById[i.mech].name, P.storeName(D.mechById[i.mech].store));
    if (i.se && D.seById[i.se]) return cell(D.seById[i.se].name, P.storeName(D.seById[i.se].store));
    return cell(String(i.title).split(' · ')[0], '');
  };
  const priTag11 = (p) => `<span class="na11-p p-${p}">${PRI[p][0]}</span>`;
  const cols11 = () => [
    { k: 'aff', l: 'Affected', w: '24%', v: (i) => (i.mech && D.mechById[i.mech] ? D.mechById[i.mech].name : (D.seById[i.se] || {}).name || i.title), r: aff11 },
    { k: 'why', l: 'Issue & reason', v: (i) => issueName(i), r: (i) => `<span class="na11-af" title="${esc(i.sys ? 'The system already: ' + i.sys : '')}"><b>${esc(issueName(i))}</b><small>${esc(i.why || i.sub || '')}</small></span>` },
    { k: 'pri', l: 'Priority', w: '110px', v: (i) => PRI[i.pri][1] * 1e7 - urg11(i), r: (i) => priTag11(i.pri) },
    { k: 'rcv', l: 'Received', w: '120px', v: (i) => -(i.ageMin || 0), r: (i) => `<span class="na11-tm ${i.overdue ? 'od' : 'mu'}">${esc(P.age(i.ageMin || 0))} ago</span>${i.overdue ? `<small class="na11-od">${esc(time11(i)[0])}</small>` : ''}` },
    { k: 'own', l: 'Approver', w: '150px', v: (i) => (i.owner === 'You' ? 'You' : i.owner || ''), r: (i) => `<span class="na11-ap">${esc(i.owner === 'You' ? 'You' : i.owner || '')}</span>` }, // 3 Dec user: the person who has to approve or act, by name
    { k: 'st', l: 'Status', w: '170px', v: (i) => STAT(i), r: (i) => `<span class="na11-st s-${i.wf}"><i></i>${NA.stLabel ? NA.stLabel(i) : STAT(i)}</span>${i.owner === 'You' ? '' : `<small class="na11-own">Owner: ${esc(i.owner)}</small>`}` },
    { k: 'act', l: '', w: '128px', nosort: 1, r: (i) => `<span data-stop="1">${i.qa && i.btn && i.out === 'open' ? NA.btn(Object.assign({}, i.btn, { cls: 'na11-a' }), 'sm') : `<button type="button" class="btn sm na11-a" data-act="naOpen" data-id="${esc(i.id)}">${esc(NA.nextL ? NA.nextL(i) : 'Review')}</button>`}</span>` },
  ];
  const BULK11 = { attendance: ['remind', 'assign'], inactivity: ['remind', 'assign'], nudgetask: ['remind'], missed: ['remind', 'assign'], coverage: ['cover'], complaints: ['escalate', 'assign'], safety: ['escalate'], delivery: ['escalate'], pricing: ['escalate'], critfu: ['assign'], cancel: ['assign', 'escalate'], _: ['remind', 'assign'] };
  const BL11 = { remind: ['Send reminder', 'send'], assign: ['Assign follow-up', 'check'], escalate: ['Escalate', 'up'], cover: ['Reassign eligible coverage', 'swap'] };
  function naHdr11(R) {
    const s = q11(R); const h = (p) => P.href(Object.assign({ view: null, pg: null, area: null, cat: null, t: null, kind: null, od: null, status: null, tab: null, resp: null }, p));
    const sel = (k, opts, cur) => { const lab = { pri: 'Priority', c: 'Issue', at: 'Type' }[k]; const cv = (opts.find((o) => o[0] === cur) || opts[0])[1];
      return `<span style="position:relative"><button type="button" class="fbtn ${cur ? 'on' : ''}" data-act="pop" data-id="na11-${k}" aria-haspopup="true"><span class="k">${lab}</span><span class="v">${esc(cur ? cv : 'All')}</span>${P.ic('down')}</button>${P.S.pop === 'na11-' + k ? `<div class="pop na11-pop" data-stop="1"><div class="opts">${opts.map(([v, l]) => `<div class="opt ${v === cur ? 'sel' : ''}" data-act="na11Set" data-k="${k}" data-v="${v}"><span>${esc(l)}</span>${v === cur ? P.ic('check') : ''}</div>`).join('')}</div></div>` : ''}</span>`; };
    const at = s.at === 'all' ? '' : s.at; const any = s.c || s.pri || at || s.it;
    return `<span class="na16-hf">${sel('c', [['', 'All issues']].concat(AREAS.map(([id, l]) => [id, l])), s.c)}${sel('pri', [['', 'All priorities']].concat(Object.keys(PRI).map((p) => [p, PRI[p][0]])), s.pri)}${sel('at', (NA.ATABS || [['all', 'All']]).map(([id, l]) => [id === 'all' ? '' : id, id === 'all' ? 'All types' : l]), at)}${any ? `<a class="na16-clr" href="${h({ c: null, at: null, pri: null, it: null, st: null, dir: null })}">Clear</a>` : ''}</span>`;
  }
  function render11(R) {
    if (P.clearNonGeo) P.clearNonGeo();
    const s = q11(R); const all = NA.items().filter((i) => i.resp !== 'sug' && !fin(i.out) && AREAS.some((a) => a[0] === i.area) && CAT_BY[i.cat] && !CAT_BY[i.cat].hide);
    const h = (p) => P.href(Object.assign({ view: null, pg: null, area: null, cat: null, t: null, kind: null, od: null, status: null, tab: null, resp: null }, p));
    // A · four category cards (counts of unique cases; they add up to All issues)
    const DESC = { team: 'Attendance, leave, inactivity and follow-ups', field: 'Coverage, missed visits and field incidents', cust: 'Complaints, ownership and verification', orders: 'Cancellations, delivery, pricing and returns' };
    // Attention overview: total + severity distribution, from the same case list as the cards and the table
    const SEVC = { critical: '#e07a72', high: '#e8bd52', medium: '#9db7ec', low: '#c9d4ea' };
    const sevN = Object.keys(PRI).map((p) => [p, all.filter((i) => i.pri === p).length]); const tot = all.length;
    const raw = sevN.map(([p, n]) => (tot ? (n * 100) / tot : 0)); const pc = raw.map(Math.floor); let rem = tot ? 100 - pc.reduce((a, b) => a + b, 0) : 0;
    raw.map((r, k) => [r - Math.floor(r), k]).sort((a, b) => b[0] - a[0]).forEach(([, k]) => { if (rem > 0) { pc[k]++; rem--; } });
    const pHref = (p) => h({ c: s.c || null, it: s.it || null, pri: s.pri === p ? null : p });
    const bar = `<div class="na12-bar">${sevN.map(([p, n], k) => (n ? `<button type="button" class="na12-seg ${s.pri === p ? 'on' : ''} ${s.pri && s.pri !== p ? 'dim' : ''}" data-act="modal" data-n="naPri" data-p="${p}" style="flex:${n} 1 0;background:${SEVC[p]}" data-tip="${PRI[p][0]} priority · ${n} items (${pc[k]}%)" aria-label="${PRI[p][0]}: ${n} open items, open list">${pc[k] >= 8 ? `<span>${pc[k]}%</span>` : ''}</button>` : '')).join('')}</div>`;
    const leg = `<div class="na12-leg">${sevN.map(([p, n], k) => `<button type="button" class="${s.pri === p ? 'on' : ''}" ${n ? `data-act="modal" data-n="naPri" data-p="${p}"` : 'disabled'}><i style="background:${SEVC[p]}"></i>${PRI[p][0]} <b>${P.num(n)}</b> <span>${pc[k]}%</span></button>`).join('')}</div>`;
    void leg; const overview = `<section class="cc5 na12-ov"><div class="na12-t"><div class="c5-kh"><span>Open items</span><span class="c5-ic">${P.ic('alert')}</span></div><div class="na12-n">${P.num(tot)}</div><div class="na12-dist">${bar}</div></div></section>`;
    const cards = `${overview}<div class="c5-row na-kpis na11-k">${AREAS.map(([id, l, icon]) => { const L = all.filter((i) => i.area === id); const cr = L.filter((i) => i.pri === 'critical').length, hi = L.filter((i) => i.pri === 'high').length;
      const br = [cr ? `<span class="na11-p p-critical">${cr} Critical</span>` : '', hi ? `<span class="na11-p p-high">${hi} High</span>` : ''].filter(Boolean).join(' · ') || '<span>No critical or high</span>';
      return P.kpiCard({ l, icon, v: `${P.num(L.length)}<small> open</small>`, href: h({ c: s.c === id ? null : id, it: null, pri: s.pri || null }), on: s.c === id, chip: `<span class="na12-tags">${br}</span>`, vs: '', bar: '', foot: [] }); }).join('')}</div>`;
    // B · table header: title + count + All issues · Priority + Issue type dropdowns · Clear filters
    const pool = s.st === 'closed' ? NA.items().filter((i) => i.resp !== 'sug' && fin(i.out) && AREAS.some((a) => a[0] === i.area) && CAT_BY[i.cat] && !CAT_BY[i.cat].hide) : all;
    const inC = (s.c ? pool.filter((i) => i.area === s.c) : pool).filter((i) => NA.inTab(i, s.at) && (!s.st || s.st === 'closed' || NA.stOK(i, s.st)) && (!s.dir || NA.dirOK(i, s.dir)));
    const types = CATS.filter((c) => !c.hide && !c.nodata && (!s.c || c.area === s.c));
    const rows = inC.filter((i) => (!s.pri || i.pri === s.pri) && (!s.its.length || s.its.includes(i.cat))).sort((a, b) => PRI[a.pri][1] - PRI[b.pri][1] || urg11(b) - urg11(a));
    const title = s.c ? AREAS.find((a) => a[0] === s.c)[1] : ((NA.ATABS || []).find((x) => x[0] === s.at) || [0, 'All actions'])[1];
    // Same control as the global filters (Cluster · City · Dark store): .fbtn + .pop with .opt rows
    const sel = (k, opts, cur) => { const lab = { pri: 'Priority', c: 'Issue', at: 'Type' }[k] || 'Issue type'; const cv = (opts.find((o) => o[0] === cur) || opts[0])[1];
      return `<span style="position:relative"><button type="button" class="fbtn ${cur ? 'on' : ''}" data-act="pop" data-id="na11-${k}" aria-haspopup="true"><span class="k">${lab}</span><span class="v">${esc(cur ? cv : 'All')}</span>${P.ic('down')}</button>${P.S.pop === 'na11-' + k ? `<div class="pop na11-pop" data-stop="1"><div class="opts">${opts.map(([v, l]) => `<div class="opt ${v === cur ? 'sel' : ''}" data-act="na11Set" data-k="${k}" data-v="${v}"><span>${esc(l)}</span>${v === cur ? P.ic('check') : ''}</div>`).join('')}</div></div>` : ''}</span>`; };
    const ddP = sel('pri', [['', 'All priorities']].concat(Object.keys(PRI).map((p) => [p, PRI[p][0]])), s.pri);
    // Issue type: grouped by category, checkboxes, several at once (group header selects its whole group)
    const cb = (on, part) => `<span class="na13-cb ${on ? 'on' : part ? 'part' : ''}">${on ? P.ic('check') : ''}</span>`;
    const groups = AREAS.filter(([a]) => !s.c || a === s.c).map(([a, al]) => { const ts = types.filter((c) => c.area === a); if (!ts.length) return '';
      const nOn = ts.filter((c) => s.its.includes(c.id)).length;
      return `<div class="na13-g"><div class="na13-gh" data-act="na11Tog" data-g="${a}">${cb(nOn === ts.length, nOn > 0)}<span>${esc(al)}</span></div>${ts.map((c) => `<div class="opt na13-o" data-act="na11Tog" data-v="${c.id}">${cb(s.its.includes(c.id))}<span>${esc(c.l)}</span><b>${P.num(inC.filter((i) => i.cat === c.id && (!s.pri || i.pri === s.pri)).length)}</b></div>`).join('')}</div>`; }).join('');
    const tLabel = !s.its.length ? 'All' : s.its.length === 1 ? CAT_BY[s.its[0]].l : `${s.its.length} selected`;
    const ddT = `<span style="position:relative"><button type="button" class="fbtn ${s.its.length ? 'on' : ''}" data-act="pop" data-id="na11-it" aria-haspopup="true"><span class="k">Issue type</span><span class="v">${esc(tLabel)}</span>${P.ic('down')}</button>${P.S.pop === 'na11-it' ? `<div class="pop na11-pop na13-pop" data-stop="1"><div class="opts">${groups}</div><div class="pf"><a class="linkbtn" data-act="na11Tog" data-clear="1">Clear</a><button class="linkbtn" data-act="pop" data-id="">Done</button></div></div>` : ''}</span>`;
    // 10 Dec user: three dropdowns only: Issue (what it is about), Priority, Type (approval, follow-up, escalation)
    const ddC = sel('c', [['', 'All issues']].concat(AREAS.map(([id, l]) => [id, l])), s.c);
    const ddA = sel('at', (NA.ATABS || [['all', 'All']]).map(([id, l]) => [id === 'all' ? '' : id, id === 'all' ? 'All types' : l]), s.at === 'all' ? '' : s.at);
    const active = s.pri || s.it || s.c || (s.at && s.at !== 'all');
    void ddT; void title; const head = `<div class="na11-h"><div class="na11-ht"><h3>All actions <span class="na11-cnt" style="margin-left:6px;font-weight:400;color:#8a93a8">${P.num(rows.length)}</span></h3></div>
      </div>`; void ddC; void ddA;
    const atabs = NA.atabNav ? NA.atabNav(s, all, h) : '';
    const bulk = (BULK11[s.it] || BULK11._).map((a) => ({ l: BL11[a][0], act: a === 'cover' ? 'na10Bcover' : 'na10B' + a, icon: BL11[a][1] }));
    const tbl = P.table({ id: s.tid, rows, cols: cols11().filter((c) => c.k !== 'st' && c.k !== 'own'), /* 10 Dec user: no Approver column */ /* the Approver column only shows when some rows are with someone else */ select: false, noun: 'items', bar: false, search: (i) => [i.title, i.sub, i.why, issueName(i), (D.seById[i.se] || {}).name, (D.mechById[i.mech] || {}).name, i.id].join(' '), rowAct: { act: 'naOpen', args: (i) => ({ id: i.id }) }, pageSize: 25,
      empty: { t: s.st === 'closed' ? 'Nothing closed yet' : 'Nothing to act on here', s: active || s.st || s.dir ? 'Try All priorities, All issue types or another status' : 'Nothing needs attention in this tab for the selected geography' } });
    const gaps = CATS.filter((c) => c.nodata).map((c) => c.l).join(' and ');
    const foot = ''; /* 17 Nov comment: footnote removed */ const footOld = `<div class="footnote na-foot">${ic('info', 13)}<span>Beat plans publish automatically and never appear here for approval. ${esc(gaps)} have no supported data source yet, so they are not listed. Thresholds that are settings rather than confirmed rules: Open pool review time (${P.cfg('unassigned_sla_days')} days), complaint escalation (${P.cfg('na_complaint_crit_h')} h), win-back deadline (${P.cfg('na_winback_h')} h).</span></div>`;
    void cards; void atabs; // 10 Dec user: the open-items bar, the four area cards and the tabs are gone; the page is the list
    return `<div class="c5 na11 na16"><section class="na16-w">${head}<div class="na11-tbl">${tbl}</div></section>${sysLine()}${foot}</div>`;
  }
  /* ---------- 17 Nov user: click a priority in Total issues → a wide panel that explains that slice at a glance:
     one evidence-based AI line, then the issues grouped by type (largest group first), each with Review. ---------- */
  const naAll = () => NA.items().filter((i) => i.resp !== 'sug' && !fin(i.out) && AREAS.some((a) => a[0] === i.area) && CAT_BY[i.cat] && !CAT_BY[i.cat].hide);
  P.modals.naPri = (m) => { // 17 Nov user: centre pop-up, not a side drawer
    const p = PRI[m.p] ? m.p : 'high'; const L = naAll().filter((i) => i.pri === p).sort((a, b) => urg11(b) - urg11(a));
    if (!L.length) return { title: `${PRI[p][0]} issues`, body: P.empty('Nothing at this priority', 'All clear for the selected geography.', 'check') };
    const od = L.filter((i) => i.overdue);
    const byT = Object.entries(P.groupBy(L, (i) => issueName(i))).sort((a, b) => b[1].filter((i) => i.overdue).length - a[1].filter((i) => i.overdue).length || b[1].length - a[1].length); // groups with overdue items first, so the list starts where the AI line says to start
    const stOf = (i) => (D.seById[i.se] || {}).store || (D.mechById[i.mech] || {}).store || null;
    const bySt = Object.entries(P.groupBy(L.filter(stOf), stOf)).sort((a, b) => b[1].length - a[1].length)[0];
    const B = (x) => `<b>${x}</b>`;
    const facts = [od.length ? `${B(P.num(od.length))} of ${P.num(L.length)} are overdue` : `none are overdue yet`,
      (() => { const big = byT.slice().sort((a, b) => b[1].length - a[1].length)[0]; return byT.length > 1 && big[1].length >= 2 ? `${B(esc(big[0]))} is the biggest group (${P.num(big[1].length)})` : ''; })(),
      bySt && bySt[1].length >= 3 && bySt[1].length / L.length >= 0.25 ? `${B(esc(P.storeName(bySt[0]).replace(/ \(.*\)/, '')))} has ${P.num(bySt[1].length)}` : ''].filter(Boolean);
    const first = (od.length ? od : L).slice().sort((a, b) => (b.ageMin || 0) - (a.ageMin || 0))[0];
    const ai = `<div class="ds-ai ai-sum na14-ai" role="note">${P.ic('sparkle').replace('<svg ', '<svg style="width:15px;height:15px;flex:none" ')}<span>${(() => { const f = facts.join(' · '); return f.charAt(0).toUpperCase() + f.slice(1); })()}. Start with ${B(esc(issueName(first)))} for ${esc((D.mechById[first.mech] || D.seById[first.se] || {}).name || first.title || '')}, ${esc(P.age(first.ageMin || 0))} old.</span></div>`;
    const chips = `<div class="na14-chips">${byT.map(([t, xs]) => `<a class="na14-chip" href="#na14-${esc(t.replace(/[^a-z0-9]+/gi, '-'))}" data-act="na14Jump" data-g="${esc(t.replace(/[^a-z0-9]+/gi, '-'))}">${esc(t)} <b>${P.num(xs.length)}</b></a>`).join('')}</div>`;
    const row = (i) => `<div class="na14-r" role="button" tabindex="0" data-act="na14Open" data-id="${esc(i.id)}" data-p="${p}">
        <div class="na14-a">${aff11(i)}</div><div class="na14-w"><small>${esc(i.why || i.sub || '')}</small></div>
        <div class="na14-t ${i.overdue ? 'od' : ''}">${i.overdue ? esc(time11(i)[0]) : esc(P.age(i.ageMin || 0)) + ' ago'}</div>
        <span data-stop="1"><button type="button" class="btn sm" data-act="na14Open" data-id="${esc(i.id)}" data-p="${p}">Review</button></span></div>`;
    const groups = byT.map(([t, xs]) => { const o = xs.filter((i) => i.overdue).length;
      return `<section class="na14-g" id="na14-${esc(t.replace(/[^a-z0-9]+/gi, '-'))}"><div class="na14-gh"><b>${esc(t)}</b><span>${P.num(xs.length)}${o ? ` · <em>${P.num(o)} overdue</em>` : ''}</span></div>${xs.map(row).join('')}</section>`; }).join('');
    return { wide: 1, title: `${PRI[p][0]} issues · ${P.num(L.length)}`, sub: `${P.num(byT.length)} issue type${byT.length === 1 ? '' : 's'} · most urgent first`,
      body: `<div class="na14">${ai}${groups}</div>`,
      foot: `<a class="btn" href="${P.href({ pri: p, it: null, pg: null })}" data-act="close" data-w="modal">Show in the table</a>` };
  };
  P.A.na14Open = (d) => { const it = find(d.id); if (!it) return; P.S.pop = null; P.S.modal = null; P.S.drawer = { n: 'naCaseB', id: it.id, p: d.p }; };
  P.A.na14Back = (d) => { P.S.drawer = null; P.S.modal = { n: 'naPri', p: d.p }; };
  P.drawers.naCaseB = (m) => { const o = P.drawers.naCase(m) || {}; o.pre = `<button type="button" class="linkbtn na14-back" data-act="na14Back" data-p="${esc(m.p)}">${P.ic('left')}Back to ${esc((PRI[m.p] || ['issues'])[0].toLowerCase())} issues</button>` + (o.pre || ''); return o; };
  P.A.na14Jump = (d, el, ev) => { if (ev && ev.preventDefault) ev.preventDefault(); const t = typeof document !== "undefined" && document.getElementById && document.getElementById('na14-' + d.g); if (t) { const db = t.closest('.db'); if (db) db.scrollTop = db.scrollTop + t.getBoundingClientRect().top - db.getBoundingClientRect().top - 8; else t.scrollIntoView({ block: 'start' }); } return false; };
  /* ---------- Client, 13 Nov: one quiet line for what the system handled on its own (never cases) ---------- */
  function sysLine() {
    const SY = NA.sysState(); const inG = (x) => !x.se || P.geoOK(x.se); const L = SY.log.filter(inG); if (!L.length) return '';
    const nN = L.filter((x) => /nudge/.test(x.what)).length, nR = L.filter((x) => /reminder/.test(x.what)).length, nB = L.filter((x) => /self-ordered/.test(x.what)).length;
    const parts = [nN ? `<b>${P.num(nN)}</b> nudges sent` : '', nR ? `<b>${P.num(nR)}</b> check-in reminders` : '', nB ? `<b>${P.num(nB)}</b> visits replaced by self-orders` : ''].filter(Boolean).join(' · ');
    const op = !!S.sysOpen; const rows = L.slice(0, 12);
    return `<section class="na-sysq ${op ? 'on' : ''}"><button type="button" class="na-sysq-h" data-act="naSysTog" aria-expanded="${op}">${ic('activity', 16)}<span>Handled by the system today: ${parts}</span><span class="na-sysq-t">${op ? 'Hide log' : 'Show log'}${ic('down', 12)}</span></button>${op ? `<div class="na-sysq-l">${rows.map((x) => `<div class="na-sysq-r"><span class="t">${tm(x.t)}</span><span class="w">${esc(x.se.name)}</span><span class="d">${esc(x.what)}</span><span class="o ${x.esc ? 'esc' : ''}">${esc(x.res)}</span></div>`).join('')}${L.length > rows.length ? `<div class="na-sysq-m">and ${P.num(L.length - rows.length)} more · nothing here needs you</div>` : ''}</div>` : ''}</section>`;
  }
  P.A.naSysTog = () => { S.sysOpen = !S.sysOpen; };
  /* ---------- 13 Nov case actions: Flag for PIP · Escalate (returns) ---------- */
  P.A.naPip = (d) => {
    const s = D.seById[d.se]; if (!s) return; D.pipFlags = D.pipFlags || {}; D.pipFlags[d.se] = 1; D.naState[d.id] = { out: 'acted', at: P.clock() }; CACHE = null;
    hist(d.id, 'Flagged for a performance plan · sent to the VP'); P.S.drawer = null;
    P.toast(`${esc(s.name)} flagged for PIP · the VP decides`);
  };
  P.A.naEsc = (d) => {
    const it = find(d.id); if (!it) return; D.naState[d.id] = { out: 'acted', at: P.clock() }; CACHE = null;
    hist(d.id, 'Escalated to the VP (return rate over ' + P.pct(+P.cfg('high_returns_se') || 0.1) + ')'); P.S.drawer = null;
    P.toast('Escalated to the VP · tracked here until it closes');
  };
  /* ---------- Suggest reassignment (lapsing customers): AI-ranked; CM suggests, VP approves; nothing moves automatically ---------- */
  const rsDist = (a, b) => Math.hypot((a.pos || {}).x - (b.pos || {}).x, (a.pos || {}).y - (b.pos || {}).y) * 0.35; // map units → km (illustrative)
  const rsCands = (s) => D.ses.filter((x) => x.id !== s.id && x.store === s.store && !['leave', 'off'].includes(x.att.status) && x.band !== 'red').sort((a, b) => (b.pace - a.pace) || ((a.mechs || []).length - (b.mechs || []).length));
  P.modals.reassignSuggest = (m) => {
    const s = D.seById[m.se]; if (!s) return { title: 'Suggest reassignment', body: P.empty('SE not found', ''), foot: '<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Close</button>' };
    const ids = P.list(m.mechs || ''); const base = ids.length ? ids.map((id) => D.mechById[id]).filter((x) => x && x.se === s.id) : NA.lapsing(s);
    const cands = rsCands(s); const to = D.seById[m.to] || cands[0];
    if (!to) return { title: 'Suggest reassignment', sub: esc(s.name), body: P.empty('No SE in this dark store can take customers', 'Every other SE is on leave or behind target'), foot: '<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Close</button>' };
    const ranked = base.map((c) => ({ c, d: rsDist(c, to), rep: (c.orders90 || 0) >= 2 ? 2 : (c.gmvLife || 0) > 30000 ? 1 : 0 })).sort((a, b) => (b.rep - a.rep) || (b.c.orders90 - a.c.orders90) || (a.d - b.d));
    const pre = Math.min(ranked.length, 10);
    const opt = cands.map((x) => `<option value="${x.id}" ${x.id === to.id ? 'selected' : ''}>${esc(x.name)} · ${P.pct(x.pace)} of target pace · ${(x.mechs || []).length} customers</option>`).join('');
    const row = ({ c, d, rep }, i) => `<label class="na-rs-r"><input type="checkbox" name="mech" value="${c.id}" data-multi="1" ${i < pre ? 'checked' : ''}><span class="n"><b>${esc(c.name)}</b><small>${rep === 2 ? 'Repeat buyer' : rep ? 'High lifetime value' : 'Occasional buyer'} · ${c.orders90 || 0} orders in 90 days</small></span><span class="v">${c.lastOrderDays != null ? c.lastOrderDays + ' d' : 'never'}<small>last order</small></span><span class="v">${c.lastVisitDays != null ? c.lastVisitDays + ' d' : 'never'}<small>last visit</small></span><span class="v">${d.toFixed(1)} km<small>from ${esc(fn(to))}</small></span></label>`;
    return { title: 'Suggest reassignment', sub: `${esc(s.name)} · ${ranked.length} lapsing customers not visited`, wide: true,
      body: `<div class="form"><div class="na-rs-steps"><span class="on">1 · You suggest</span>${ic('right', 12)}<span>2 · VP approves</span>${ic('right', 12)}<span>3 · Customers move</span></div>
        <div class="fld"><label for="rs-to">Proposed receiving SE</label><select class="inp" id="rs-to" name="to" data-ch="naRsTo">${opt}</select><span class="hint">AI pick: same dark store, best pace, lightest book. You can change it.</span></div>
        <div class="fld"><span class="lb">${ic('sparkle', 13)} AI-ranked customers <span class="muted">· repeat-order behaviour first, then distance to ${esc(fn(to))}</span></span>${ranked.length ? `<div class="na-rs-l">${ranked.map(row).join('')}</div>` : '<div class="muted small">No lapsing customers right now.</div>'}</div>
        <div class="note">${ic('info', 13)} Earned incentives stay with ${esc(fn(s))}, the current SE. Nothing moves until the VP approves.</div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="naRsSubmit" data-se="${s.id}" data-to="${to.id}" ${ranked.length ? '' : 'disabled title="No customers to suggest"'}>Send suggestion</button>` };
  };
  P.C.naRsTo = (v) => { if (P.S.modal) P.S.modal.to = v; };
  P.A.naRsSubmit = (d) => {
    const s = D.seById[d.se]; const v = P.vals('.modal'); const to = D.seById[v.to || d.to] || (s && rsCands(s)[0]); if (!s || !to) return;
    let ids = Array.isArray(v.mech) ? v.mech : null; if (!ids) { const m = P.S.modal || {}; ids = (P.list(m.mechs || '').length ? P.list(m.mechs) : NA.lapsing(s).map((x) => x.id)).slice(0, 10); }
    ids = ids.filter((id) => D.mechById[id] && D.mechById[id].se === s.id && !D.mechById[id].pendingTransfer);
    if (!ids.length) { P.toast('Choose at least one customer', { err: 1 }); return false; }
    D.transfers = D.transfers || []; const id = 'TR-' + (601 + D.transfers.length); const at = 'Today ' + P.clock();
    const ap = { id: 'AP-' + (950 + D.approvals.length), kind: 'Mechanic reassignment', se: to.id, detail: `${ids.length} lapsing customer${ids.length > 1 ? 's' : ''} ${s.name} → ${to.name} (${P.storeName(to.store)}) · suggested by the CM`, at: 'just now', ageMin: 0, decision: 'VP', status: 'Forwarded to VP', note: 'CM suggests, VP approves (client, 13 Nov)', transfer: id };
    D.approvals.unshift(ap);
    D.transfers.unshift({ id, mechs: ids, from: Object.fromEntries(ids.map((x) => [x, s.id])), to: to.id, reason: 'Lapsing customers, SE not visiting', note: 'Earned incentives stay with ' + s.name, eff: 'On approval', status: 'Forwarded to VP', decision: 'VP', perm: 'mech.reassign.store', by: D.manager.name, raisedBy: 'CM', at, ageMin: 0, appr: ap.id, history: [{ at, by: D.manager.name, note: 'Suggested · awaiting VP' }] });
    ids.forEach((x) => { const m = D.mechById[x]; m.pendingTransfer = id; (m.ownership = m.ownership || []).push({ from: s.name, to: to.name, date: '13 Nov', reason: 'Lapsing customers, SE not visiting', by: D.manager.name, status: 'Pending approval', req: id }); });
    if (D.naState['LP-' + s.id] == null) D.naState['LP-' + s.id] = { out: 'acted', at: P.clock() };
    CACHE = null; P.log(`Suggested reassignment ${id}: ${ids.length} customers ${s.name} → ${to.name} · awaiting VP`);
    P.S.modal = null; P.toast(`Suggestion sent · ${ids.length} customers to ${esc(to.name)} once the VP approves`, { link: ['Approvals', '#/actions?tab=approvals'] });
  };
  // Toggle issue types without closing the menu (the route change clears popovers, so reopen it right after)
  P.A.na11Tog = (d) => {
    const cur = new Set(String((P.R && P.R.q && P.R.q.it) || '').split(',').filter(Boolean));
    if (d.clear) cur.clear();
    else if (d.g) { const ids = CATS.filter((c) => c.area === d.g && !c.hide && !c.nodata).map((c) => c.id); const all = ids.every((x) => cur.has(x)); ids.forEach((x) => (all ? cur.delete(x) : cur.add(x))); }
    else if (cur.has(d.v)) cur.delete(d.v); else cur.add(d.v);
    P.go(P.href({ it: [...cur].join(',') || null, cat: null, area: null, view: null, pg: null }));
    setTimeout(() => { P.S.pop = 'na11-it'; P.render(); }, 0); P.keepPop = true;
  };
  P.A.na11Set = (d) => { P.S.pop = null; P.go(P.href({ [d.k]: d.v || null, view: null, pg: null, cat: null, area: null })); };
  P.C.na11F = (v, el) => { const k = el.dataset.k; P.go(P.href({ [k]: v || null, view: null, pg: null, cat: null, area: null })); return false; };
  /* =====================================================================
     23 Nov 2026 · Action Centre (was Needs attention). Same page, same case model; only what was missing is added:
     · four action tabs over the one case list (category = where it belongs, tab = what kind of action)
     · Status filter (open · needs my action · in progress · awaiting response · resolved & closed = history) and
       Received / Sent / Awaiting response inside Approvals & Requests
     · Quick Actions in the header, each reusing an existing flow (VP requests via Incentives / Targets, task, nudge composer)
     · Escalate with authority + reason (tracked until resolved), Resolve / Dismiss with reason, assign follow-up from a case
     · case sources that existed elsewhere but never reached the queue: battery warranty claims, part requests,
       stuck orders, overdue return pickups, stock-outs on open orders (Orders), requests the CM sent (Incentives, Targets),
       CM–SE follow-up tasks, reorders due, purchase intent without an order, first orders pending, campaigns behind
       schedule (Campaigns) and drive-by visits (Calls & Visits).
     Leave stays out: approved in Darwinbox (client, 12 Nov). Complaints from the call centre stay out (no log in v1).
     ===================================================================== */
  NA.ATABS = [['all', 'All Actions'], ['appr', 'Approvals & Requests'], ['sales', 'Sales & Follow-ups'], ['issues', 'Issues & Escalations']];
  const TAB_OF = {};
  'cci leave loc kyc reassign return visitreq beatchange disc sent war'.split(' ').forEach((k) => { TAB_OF[k] = 'appr'; });
  'custfu commit followup cancel hvrisk lapse pool reorder intent firstord campgap'.split(' ').forEach((k) => { TAB_OF[k] = 'sales'; });
  'complaint issue burst cancels retse vver closed nudgeesc stuck pickup stock preq driveby lowvisits short evidence idle4 absent3'.split(' ').forEach((k) => { TAB_OF[k] = 'issues'; });
  NA.tabOf = (i) => TAB_OF[i.k] || 'all';
  NA.inTab = (i, at) => !at || at === 'all' || NA.tabOf(i) === at || (at === 'issues' && !!i.escTo);
  NA.stOK = (i, st) => (st === 'mine' ? NA.isMine(i) : st === 'progress' ? i.wf === 'progress' : st === 'awaiting' ? i.wf === 'awaiting' : true);
  NA.dirOK = (i, dir) => (dir === 'sent' ? i.dir === 'sent' : dir === 'recv' ? i.dir !== 'sent' : dir === 'await' ? i.wf === 'awaiting' : true);
  // lifecycle label: Needs action / decision → Assigned · In progress · Awaiting response · Escalated · Returned for clarification → Approved · Rejected · Resolved · Closed
  NA.stLabel = (i) => {
    const sst = String(i.sst || '');
    if (fin(i.out)) return /Approved|Accepted/.test(sst) ? 'Approved' : /Rejected|Flagged|Kept saved/.test(sst) ? 'Rejected' : /Withdrawn/.test(sst) ? 'Withdrawn' : i.out === 'noeffect' ? 'Closed' : 'Resolved';
    if (i.escTo) return 'Escalated';
    if (/Info|Needs info|Asked/.test(sst)) return 'Returned for clarification';
    if (i.wf === 'awaiting') return 'Awaiting response';
    if (i.wf === 'progress') return i.owner && i.owner !== 'You' && D.ses.some((x) => x.name === i.owner) ? 'Assigned' : 'In progress';
    return i.dec ? 'Needs decision' : i.resp === 'mine' ? 'Needs action' : 'Open';
  };
  const NEXT = { Contact: 'Call', Call: 'Call', Nudge: 'Nudge', WhatsApp: 'Message', Send: 'Message', Assign: 'Assign', Reassign: 'Reassign', Verify: 'Verify', Escalate: 'Escalate', Decide: 'Decide', Forward: 'Forward', 'Follow up': 'Follow up', 'Record outcome': 'Record outcome' };
  NA.nextL = (i) => (fin(i.out) ? 'View' : i.resp !== 'mine' ? 'Track' : i.dec ? 'Decide' : NEXT[i.role] || 'Review');

  // issue types for the new sources (one business category each, so category counts never double count)
  CATS.push({ id: 'salesopp', area: 'cust', l: 'Reorders & First Orders', cta: 'Nudge', ex: '' }, { id: 'campexec', area: 'field', l: 'Campaign Execution', cta: 'Nudge', ex: '' }, { id: 'reqsent', area: 'team', l: 'Requests Sent for Approval', cta: 'Track', ex: '' });
  CATS.forEach((c, i) => { CAT_BY[c.id] = c; CAT_RANK[c.id] = i; });
  Object.assign(KIND, {
    war: { tab: 'orders', l: 'Battery warranty claim', many: 'warranty claims', icon: 'receipt', rank: 3 },
    preq: { tab: 'orders', l: 'Part request (lost demand)', many: 'part requests', icon: 'box', rank: 6 },
    stuck: { tab: 'orders', l: 'Orders delayed or stuck', many: 'stores with stuck orders', icon: 'clock', rank: 1 },
    pickup: { tab: 'orders', l: 'Return pickups overdue', many: 'stores with overdue pickups', icon: 'refresh', rank: 4 },
    stock: { tab: 'orders', l: 'Stock-out on open orders', many: 'SKUs out of stock', icon: 'box', rank: 4 },
    sent: { tab: 'approvals', l: 'Request sent for approval', many: 'requests you sent', icon: 'send', rank: 9 },
    reorder: { tab: 'customers', l: 'Reorders due, not planned', many: 'SEs with reorders due', icon: 'refresh', rank: 6 },
    intent: { tab: 'customers', l: 'Purchase intent, no order', many: 'SEs with interested customers not ordering', icon: 'users', rank: 5 },
    firstord: { tab: 'customers', l: 'First order pending', many: 'SEs with first orders pending', icon: 'users', rank: 7 },
    campgap: { tab: 'spocs', l: 'Campaign behind schedule', many: 'campaigns behind schedule', icon: 'flag', rank: 4 },
    driveby: { tab: 'spocs', l: 'Drive-by visits', many: 'SEs with drive-by visits', icon: 'eye', rank: 6 },
  });
  ['war', 'preq', 'stuck', 'pickup', 'stock', 'sent', 'reorder', 'intent', 'firstord', 'campgap', 'driveby'].forEach((k) => { KIND[k].lane = 'act'; });
  Object.assign(ISSUE11, { war: 'Battery warranty claim', preq: 'Part request (lost demand)', stuck: 'Orders delayed or stuck', pickup: 'Return pickups overdue', stock: 'Stock-out on open orders', sent: 'Request sent for approval', followup: 'Follow-up task', reorder: 'Reorders due, not in the plan', intent: 'Interested, no order yet', firstord: 'First order pending', campgap: 'Campaign behind schedule', driveby: 'Drive-by visits' });

  // build a case the same way classify() finishes one
  const mkCase = (o, x) => {
    o.lane = 'act'; o.tab = (KIND[o.k] || {}).tab; o.out = outOf(o.id, o.base);
    let resp = x.resp || 'mine', owner = x.owner || 'You', role = x.role || 'Review', wf = x.wf || null;
    if (o.out === 'acted' && resp === 'mine') { resp = 'other'; owner = x.after || owner; role = 'Monitor'; wf = wf || (x.dec ? 'awaiting' : 'progress'); }
    if (/Info|Needs info|Asked/.test(o.sst || '') && !fin(o.out)) wf = 'awaiting';
    Object.assign(o, { cat: x.cat, area: CAT_BY[x.cat].area, appr: !!x.appr, dec: !!x.dec && o.out === 'open', pri: x.pri || 'medium', resp, role, why: x.why, owner, due: x.due || '' });
    o.wf = fin(o.out) ? 'resolved' : wf || (o.out === 'acted' ? 'progress' : 'open'); o.crit = o.pri === 'critical'; o.overdue = /overdue/.test(o.due);
    return o;
  };
  const winM = () => P.cfg('approval_sla_h') * 60;
  const firstName = (id) => (D.seById[id] ? D.seById[id].name : 'SE');
  function extraCases() {
    const L = []; const add = (o, x) => L.push(mkCase(o, x)); const X = P.orx;
    if (X) {
      // battery warranty claims (Orders › warranty workflow)
      X.warr().forEach((w) => { const se = D.seById[w.se], m = D.mechById[w.mech]; if (!se || !m) return; const left = winM() - (w.ageMin || 0); const ck = X.warCheck(w);
        add({ id: w.id, k: 'war', sst: w.status, se: w.se, mech: w.mech, g: w, ageMin: w.ageMin, base: w.status === 'Pending' ? 'open' : w.status === 'Needs info' ? 'acted' : 'resolved', title: `${se.name} · battery warranty claim · ${m.name}`, sub: `${w.bat} · ${w.fault} · ${w.ev}`, href: '#/orders?queue=warranty' },
          { cat: 'returns', appr: true, dec: true, pri: ck[1] === 'crit' ? 'high' : slaBand(left, winM()), role: 'Decide', why: `${w.fault} · ${ck[0]}`, due: fmtL(left), after: se.name }); });
      // part requests the SE raised for products we do not supply or have (lost demand)
      X.preqs().forEach((r) => { const se = D.seById[r.se], m = D.mechById[r.mech]; if (!se) return;
        add({ id: r.id, k: 'preq', sst: r.status, se: r.se, mech: r.mech, g: r, ageMin: r.ageMin, base: r.status === 'New' ? 'open' : r.status === 'In review' ? 'acted' : 'resolved', title: `${se.name} · part request · ${r.item}`, sub: `${r.qty} × ${r.item}${m ? ' for ' + m.name : ''}`, href: '#/orders?queue=requests' },
          { cat: 'delivery', pri: r.ageMin > 1440 ? 'high' : 'medium', role: 'Review', why: `${r.qty} × ${r.item} asked for${m ? ' by ' + m.name : ''}; not in stock or not in the catalogue`, after: 'Category team' }); });
      // orders delayed or stuck in fulfilment, one case per dark store (Store Ops owns delivery; you escalate)
      const late = D.orders.filter((o) => o.daysAgo <= 2 && !o.kam && (o.status === 'Not delivered' || (o.status === 'Placed' && X.placedAgoMin(o) > 240)));
      Object.entries(P.groupBy(late, (o) => o.store)).forEach(([st, os]) => { if (os.length < 2) return; const v = P.sum(os, 'amount'); const old = os.some((o) => o.daysAgo >= 1); const hv = os.filter((o) => o.amount >= 5000).length;
        add({ id: 'STK-' + st, k: 'stuck', g: os[0], ageMin: Math.max(...os.map((o) => X.placedAgoMin(o))), base: 'open', n: os.length, title: `${P.storeName(st)} · ${os.length} orders delayed or stuck`, sub: `${P.inr(v)} waiting${hv ? ` · ${hv} over ${P.inr(5000)}` : ''}`, href: '#/orders?tab=log&view=risk' },
          { cat: 'delivery', resp: old ? 'mine' : 'other', owner: old ? 'You' : 'Store Ops', role: old ? 'Escalate' : 'Monitor', pri: old && (v >= 20000 || hv) ? 'high' : 'medium', why: `${P.inr(v)} in orders ${old ? 'waiting since yesterday or earlier' : 'not dispatched 4 h after placing'}; fulfilment owns delivery, not the SE`, due: old ? 'overdue' : '', after: 'Store Ops' }); });
      // return pickups overdue (requested 2+ days ago), one case per dark store
      Object.entries(P.groupBy(D.orders.filter((o) => o.status === 'Returning' && o.daysAgo > 2 && !o.kam), (o) => o.store)).forEach(([st, os]) => { const many = os.length >= 3;
        add({ id: 'PKU-' + st, k: 'pickup', g: os[0], ageMin: Math.max(...os.map((o) => o.daysAgo)) * 1440, base: 'open', n: os.length, title: `${P.storeName(st)} · ${os.length} return pickups overdue`, sub: `${P.inr(P.sum(os, 'amount'))} to collect`, href: '#/orders?queue=complaints' },
          { cat: 'returns', resp: many ? 'mine' : 'other', owner: many ? 'You' : 'Store Ops', role: many ? 'Escalate' : 'Monitor', pri: many ? 'medium' : 'low', why: `Return requested over 2 days ago and not collected${many ? '; repeated at this store' : ''}`, after: 'Store Ops' }); });
      // stock-outs hitting open orders, one case per SKU
      const oos = X.stockSkus(); const open = D.orders.filter((o) => o.daysAgo <= 7 && !o.kam && (o.status === 'Placed' || o.status === 'Out for delivery'));
      oos.forEach((s) => { const os = open.filter((o) => o.lines.some((l) => l.sku === s.id)); if (!os.length) return; const big = os.length >= 5;
        add({ id: 'OOS-' + s.id, k: 'stock', g: os[0], ageMin: 180, base: 'open', n: os.length, title: `${s.name} · out of stock · ${os.length} open orders`, sub: `${P.uniq(os.map((o) => P.storeName(o.store))).slice(0, 3).join(', ')}`, href: '#/orders?queue=stock' },
          { cat: 'delivery', resp: big ? 'mine' : 'other', owner: big ? 'You' : 'Store Ops', role: big ? 'Escalate' : 'Monitor', pri: big ? 'high' : 'medium', why: `An inventory problem, not a selling one: ${os.length} open orders include this SKU`, after: 'Store Ops' }); });
    }
    // requests the CM sent upward (Incentives change requests · Targets change requests): visible until decided
    (D.changeRequests || []).filter((c) => c.by === D.manager.name && c.status !== 'Draft').forEach((c) => { const to = /VP/.test(c.status) ? D.manager.vp.name : '';
      add({ id: c.id, k: 'sent', dir: 'sent', sst: c.status, g: null, ageMin: 1440 * 2, base: /With/.test(c.status) ? 'acted' : c.status === 'Approved' ? 'resolved' : 'noeffect', title: `Sent · ${c.title}`, sub: `${c.impact || ''} · submitted ${c.at}`, open: { n: 'in2Req', id: c.id } },
        { cat: 'reqsent', resp: 'other', owner: to || 'Approver', role: 'Monitor', wf: 'awaiting', pri: /VP/.test(c.status) ? 'medium' : 'low', why: `${c.status}${c.reason ? ' · ' + c.reason : ''}` }); });
    ((P.S.tg && P.S.tg.reqs) || []).filter((r) => r.mine).forEach((r) => {
      add({ id: 'TGT-' + r.id, k: 'sent', dir: 'sent', sst: r.status, g: null, ageMin: 30, base: r.status === 'Pending' ? 'acted' : r.status === 'Approved' ? 'resolved' : 'noeffect', title: `Sent · target change · ${r.what}`, sub: `Effective ${r.eff} · ${r.reason || ''}`, href: '#/targets?tab=allocation' },
        { cat: 'reqsent', resp: 'other', owner: r.appr || D.manager.reportsTo.name, role: 'Monitor', wf: 'awaiting', pri: 'low', why: `${r.status} with ${r.appr || D.manager.reportsTo.name}` }); });
    // CM–SE follow-up tasks not yet due (overdue ones are already cases)
    D.tasks.forEach((t) => { const se = D.seById[t.se]; if (!se || t.status === 'Done' || t.due === 'Overdue') return;
      add({ id: t.id, k: 'followup', se: t.se, mech: t.mech, g: se, ageMin: t.created === 'just now' ? 0 : ageOfTxt(t.created), base: 'acted', title: t.title, sub: `${se.name} · due ${t.due} · ${t.status}`, href: P.L.se(t.se), btn: bA('Mark done', 'naDo', { id: t.id }) },
        { cat: 'nudgetask', resp: 'other', owner: se.name, role: 'Monitor', wf: 'progress', pri: 'low', why: `Task you assigned · due ${String(t.due).toLowerCase()}`, due: 'due ' + String(t.due).toLowerCase() }); });
    // reorders due and not in anyone's plan, one case per SE (Customers & Opportunities rule)
    const ro = NA.reorders({ cluster: [], city: [], store: [] }).unplanned.filter((m) => m.se && D.seById[m.se]);
    // exception-based: only SEs well above the team's usual count reach the CM (more SEs must not mean more rows)
    const outl = (g, mult, min) => { const ns = Object.values(g).map((x) => x.length).sort((a, b) => a - b); const med = ns.length ? ns[Math.floor(ns.length / 2)] : 0; const cut = Math.max(min, Math.ceil(med * mult)); return Object.entries(g).filter(([, x]) => x.length >= cut); };
    outl(P.groupBy(ro, (m) => m.se), 2, 6).forEach(([sid, ms]) => { const v = P.sum(ms, (m) => m.aov || 0);
      add({ id: 'RO-' + sid, k: 'reorder', se: sid, g: D.seById[sid], ageMin: 1440, base: 'open', n: ms.length, title: `${firstName(sid)} · ${ms.length} customers past their reorder cycle`, sub: ms.slice(0, 3).map((m) => m.name).join(', '), btn: bA('Nudge SE', 'modal', { n: 'nudge', ses: sid, text: `${ms.length} of your customers are due to reorder and are not in your plan: ${ms.slice(0, 3).map((m) => m.name).join(', ')}. Please call or visit them this week.`.slice(0, 160) }), href: '#/mechanics?tab=opps' },
        { cat: 'salesopp', role: 'Nudge', pri: v >= 15000 ? 'medium' : 'low', why: `Past their usual reorder gap and not planned, well above the team's usual · about ${P.inr(v)} at stake`, after: firstName(sid) }); });
    // purchase intent without an order: visit or call outcome "Interested" in the last 2 days and no order since
    const ordered = new Set(D.orders.filter((o) => o.daysAgo <= 2).map((o) => o.mech + '|' + o.daysAgo));
    const intent = D.interactions.filter((i) => i.outcome === 'Interested' && i.day >= 1 && i.day <= 2 && D.seById[i.se] && D.mechById[i.mech] && !Array.from({ length: i.day + 1 }, (_, d) => d).some((d) => ordered.has(i.mech + '|' + d)));
    outl(P.groupBy(P.uniq(intent.map((i) => i.se + '|' + i.mech)).map((x) => ({ se: x.split('|')[0], mech: x.split('|')[1] })), (x) => x.se), 1.5, 4).forEach(([sid, its]) => { const ms = its.map((i) => D.mechById[i.mech]); const v = P.sum(ms, (m) => m.aov || 0);
      add({ id: 'IN-' + sid, k: 'intent', se: sid, g: D.seById[sid], ageMin: 1440, base: 'open', n: ms.length, title: `${firstName(sid)} · ${ms.length} interested customers have not ordered`, sub: ms.slice(0, 3).map((m) => m.name).join(', '), btn: bA('Nudge SE', 'modal', { n: 'nudge', ses: sid, text: `${ms.slice(0, 3).map((m) => m.name).join(', ')} said they were interested but have not ordered. Please close these today.`.slice(0, 160) }) },
        { cat: 'salesopp', role: 'Nudge', pri: v >= 10000 ? 'medium' : 'low', why: `Said "Interested" on a visit or call 1 to 2 days ago, no order since · about ${P.inr(v)} at stake`, after: firstName(sid) }); });
    // first orders pending: KYC verified, never ordered, one case per SE (3+)
    outl(P.groupBy(D.mechanics.filter((m) => m.life === 'firstpending' && m.se && D.seById[m.se] && !isClosed(m)), (m) => m.se), 2, 6).forEach(([sid, ms]) => {
      add({ id: 'FO-' + sid, k: 'firstord', se: sid, g: D.seById[sid], ageMin: 2880, base: 'open', n: ms.length, title: `${firstName(sid)} · ${ms.length} verified customers yet to place a first order`, sub: ms.slice(0, 3).map((m) => m.name).join(', '), btn: bA('Nudge SE', 'modal', { n: 'nudge', ses: sid, text: `${ms.length} of your verified customers have not placed a first order yet. Please visit ${ms.slice(0, 2).map((m) => m.name).join(' and ')} with the first-order offer.`.slice(0, 160) }), href: '#/mechanics?tab=opps' },
        { cat: 'salesopp', role: 'Nudge', pri: 'low', why: 'Verified but not converted, well above the team’s usual; counts toward the new-customer target', after: firstName(sid) }); });
    // campaigns behind schedule (Campaigns owns reporting; this is only the intervention)
    const day = D.now.getDate(); const dn = (t) => parseInt(String(t), 10) || 1;
    (D.campaigns || []).filter((c) => c.status === 'Active' && c.target > 0).forEach((c) => { const len = Math.max(1, dn(c.end) - dn(c.start) + 1), gone = Math.min(1, Math.max(0, (day - dn(c.start) + 1) / len)); const sh = c.achieved / c.target; if (gone < 0.2 || sh >= gone * 0.8) return;
      add({ id: 'CG-' + c.id, k: 'campgap', g: null, ageMin: 720, base: 'open', title: `${c.name} · ${P.pct(sh)} of target, ${P.pct(gone)} of the time gone`, sub: `${c.kpi} · ends ${c.end}`, href: '#/campaigns', btn: bH('Open campaign', '#/campaigns') },
        { cat: 'campexec', role: 'Nudge', pri: sh < gone * 0.6 ? 'high' : 'medium', why: `Behind the straight-line pace by ${P.pct(gone - sh)}; push the offer on today's visits`, after: 'SEs' }); });
    // drive-by visits: 3+ visits under 5 minutes in the last 2 days
    Object.entries(P.groupBy(D.interactions.filter((i) => i.type === 'visit' && i.day <= 1 && i.dur < 5 && D.seById[i.se]), (i) => i.se)).forEach(([sid, its]) => { if (its.length < 3) return;
      add({ id: 'DB-' + sid, k: 'driveby', se: sid, g: D.seById[sid], ageMin: 600, base: 'open', n: its.length, title: `${firstName(sid)} · ${its.length} visits under 5 minutes`, sub: its.slice(0, 3).map((i) => (D.mechById[i.mech] || {}).name).filter(Boolean).join(', '), href: P.L.se(sid, 'visits') },
        { cat: 'visitver', role: 'Review', pri: its.length >= 5 ? 'high' : 'medium', why: `${its.length} visits in 2 days were shorter than 5 minutes; check if they really happened`, after: firstName(sid) }); });
    return L;
  }
  // the one case list = the existing cases + the new sources; escalations carry over to every case
  D.naEscs = D.naEscs || {};
  const all0 = NA.all; let EX0 = null, EX1 = null;
  NA.all = () => {
    const b = all0(); if (b === EX0 && EX1) return EX1;
    /* 23 Dec user: the case list is the whole cluster's, whatever filter the page had when it was first built */
    const seen = new Set(b.map((i) => i.id)); const out = b.concat((P.noPageF ? P.noPageF(extraCases) || [] : extraCases()).filter((i) => !seen.has(i.id)));
    out.forEach((i) => { if (i.k === 'reassign') { const tr = (D.transfers || []).find((x) => x.id === i.id); if (tr && tr.raisedBy === 'CM') i.dir = 'sent'; }
      const e = D.naEscs[i.id]; if (e && !fin(i.out)) Object.assign(i, { escTo: e.to, resp: 'other', owner: e.to, role: 'Monitor', wf: 'awaiting' }); });
    out.behind = b.behind; out.evid = b.evid; EX0 = b; EX1 = out; return out;
  };
  const reset = () => { CACHE = null; EX0 = null; };

  /* ---------- tabs, Status and Requests filters (same .tabs and .fbtn patterns as the page) ---------- */
  NA.atabNav = (s, all, h) => { const inC = s.c ? all.filter((i) => i.area === s.c) : all;
    return P.tabs(NA.ATABS.map(([id, l]) => ({ id, l, c: P.num(inC.filter((i) => NA.inTab(i, id)).length) })), s.at, (id) => h({ at: id === 'all' ? null : id, dir: null, it: null })).replace('class="tabs"', 'class="tabs na-at"'); };
  const ddX = (k, lab, opts, cur) => { const cv = (opts.find((o) => o[0] === cur) || opts[0])[1];
    return `<span style="position:relative"><button type="button" class="fbtn ${cur ? 'on' : ''}" data-act="pop" data-id="na11-${k}" aria-haspopup="true"><span class="k">${lab}</span><span class="v">${esc(cv)}</span>${P.ic('down')}</button>${P.S.pop === 'na11-' + k ? `<div class="pop na11-pop" data-stop="1"><div class="opts">${opts.map(([v, l]) => `<div class="opt ${v === cur ? 'sel' : ''}" data-act="na11Set" data-k="${k}" data-v="${v}"><span>${esc(l)}</span>${v === cur ? P.ic('check') : ''}</div>`).join('')}</div></div>` : ''}</span>`; };
  NA.stDD = (s) => ddX('st', 'Status', [['', 'All open'], ['mine', 'Needs my action'], ['progress', 'In progress'], ['awaiting', 'Awaiting response'], ['closed', 'Resolved & closed']], s.st);
  NA.dirDD = (s) => ddX('dir', 'Requests', [['', 'All'], ['recv', 'Received'], ['sent', 'Sent by me'], ['await', 'Awaiting response']], s.dir);

  /* ---------- Quick Actions (header) ---------- */
  NA.quickActions = () => { const op = P.S.pop === 'na-qa';
    const it = (act, l, icon, attrs) => `<div class="opt" data-act="${act}" ${attrs || ''}>${ic(icon, 15)}<span>${l}</span></div>`;
    return `<span class="na-qa" style="position:relative"><button type="button" class="btn sm" data-act="pop" data-id="${op ? '' : 'na-qa'}" aria-haspopup="true" aria-expanded="${op}">Quick actions${P.ic('down')}</button>${op ? `<div class="pop r na-qa-pop" data-stop="1"><div class="opts">${it('naQa', 'Request VP approval', 'shield', 'data-v="vp"')}${it('naQa', 'Assign follow-up', 'flag', 'data-v="task"')}${it('naQa', 'Send nudge', 'bell', 'data-v="nudge"')}${it('naQa', 'Escalate issue', 'alert', 'data-v="esc"')}</div></div>` : ''}</span>`; };
  /* 10 Dec user: Quick actions in the top bar on every page (where the demo-only Morning / Evening switch was; the briefings now open
     from the Overview). One black button opens a small panel of action tiles, not a dropdown list. */
  const QA = [['nudge', 'Nudge SEs', 'send', 'Message one SE or a group'], ['call', 'Call an SE', 'phone', 'Pick an SE and call'], ['task', 'Assign follow-up', 'flag', 'Give an SE a task with a due date'],
    ['esc', 'Escalate issue', 'alert', 'Send an issue to your VP'], ['vp', 'Request VP approval', 'shield', 'Incentive or target changes'], ['camp', 'New campaign', 'sparkle', 'Start a campaign draft']];
  P.qaTop = () => { const op = P.S.pop === 'qa-top';
    return `<span class="qa-top" style="position:relative" data-stop="1"><button type="button" class="btn sm qa-btn" data-act="pop" data-id="${op ? '' : 'qa-top'}" aria-haspopup="dialog" aria-expanded="${op}">${ic('zap', 15)}Quick actions</button>${op ? `<div class="pop r qa-pnl" role="dialog" aria-label="Quick actions"><div class="qa-g">${QA.map(([v, l, icn, sub]) => `<button type="button" class="qa-t" data-act="naQa" data-v="${v}"><span class="qa-i">${ic(icn, 16)}</span><span class="qa-x"><b>${l}</b><small>${sub}</small></span></button>`).join('')}</div></div>` : ''}</span>`; };
  P.modals.qaCall = () => { const xs = P.ses().slice().sort((a, b) => a.name.localeCompare(b.name));
    return { title: 'Call an SE', sub: `${P.num(xs.length)} SEs in your team`, body: `<div class="qa-cl">${xs.map((s) => `<div class="qa-cr">${P.av(s.name, s.photo, 'sm')}<span class="nm"><b>${esc(s.name)}</b><small>${esc(s.cohort)} · ${esc((P.storeName ? P.storeName(s.store) : s.store).replace(/ \(.*\)/, ''))}</small></span><button type="button" class="btn sm" data-act="call" data-se="${esc(s.id)}">${ic('phone', 14)}Call</button></div>`).join('')}</div>` }; };
  /* 10 Dec user: single-choice menus everywhere use the design-system radio on the left, not a tick on the right */
  const radioize = (h) => { if (h.indexOf('class="opts"') < 0) return h; let out = '', i = 0;
    while (true) { const a = h.indexOf('<div class="opts">', i); if (a < 0) { out += h.slice(i); break; }
      const re = /<div\b|<\/div>/g; re.lastIndex = a; let d = 0, e = -1, mm; while ((mm = re.exec(h))) { d += mm[0] === '</div>' ? -1 : 1; if (!d) { e = mm.index + 6; break; } } if (e < 0) { out += h.slice(i); break; }
      let blk = h.slice(a, e); const CK = /<svg[^>]*><path d="M20 6 9 17l-5-5"><\/path><\/svg>(\s*<\/(?:div|a)>)/;
      if (CK.test(blk) && blk.indexOf('type="checkbox"') < 0 && blk.indexOf('ds-rd') < 0) {
        blk = blk.replace(/<(div|a) class="opt( [^"]*)?"([^>]*)>/g, (m0, tg, cls, rest) => { const on = / sel\b/.test(cls || '') || /aria-selected="true"/.test(rest); return `<${tg} class="opt${cls || ''}"${rest}><i class="ds-rd${on ? ' on' : ''}" aria-hidden="true"></i>`; })
          .replace(new RegExp(CK.source, 'g'), '$1'); }
      out += h.slice(i, a) + blk; i = e; }
    return out; };
  { const h0 = P.html; P.html = function () { let h = h0.apply(this, arguments); if (typeof h !== 'string') return h; if (P.qaTop) h = h.replace(/<span class="brsw"[\s\S]*?<\/span>/, P.qaTop()); try { h = radioize(h); } catch (e) { /* leave the menu as it was */ } return h; }; }
  P.css(`
  .qa-top .qa-btn{display:inline-flex;align-items:center;gap:6px} /* 11 Dec user: secondary button */
  /* 11 Dec user: no double space before SEs where a flex gap already spaces it (tabs, buttons) */ body .app :is([role=tab], .btn) > .pl-w:not(#a):not(#b):not(#c){margin-left:-6px!important}
  body .app .qa-top .qa-pnl:not(#a){width:480px!important;max-width:calc(100vw - 32px)!important;min-width:0!important;padding:12px!important;border-radius:12px}.qa-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  .qa-t{display:flex;align-items:flex-start;gap:10px;padding:12px;border:1px solid #e8ebf1;border-radius:8px;background:#fff;text-align:left;cursor:pointer;font:inherit}.qa-t:hover{background:#f6f7f9;border-color:#c3cad6}.qa-t:focus-visible{outline:2px solid #6f8fd6}
  .qa-i{width:32px;height:32px;border-radius:8px;background:#eef3fd;color:#163a7f;display:grid;place-items:center;flex:none}.qa-x{display:flex;flex-direction:column;gap:2px;min-width:0}.qa-x b{font:600 13.5px/18px Inter,sans-serif;color:#14224a}.qa-x small{font:400 12px/16px Inter,sans-serif;color:#687083}
  .qa-cl{display:flex;flex-direction:column}.qa-cr{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid #e8ebf1}.qa-cr:first-child{border-top:0}.qa-cr .nm{flex:1;display:flex;flex-direction:column;min-width:0}.qa-cr .nm b{font:600 14px/20px Inter,sans-serif;color:#14224a}.qa-cr .nm small{font:400 12px Inter,sans-serif;color:#687083}
  @media (max-width:600px){.qa-g{grid-template-columns:1fr}}
  `);
  P.A.naQa = (d) => { if (d.v === 'call') { P.S.pop = null; P.S.modal = { n: 'qaCall' }; return; } if (d.v === 'camp') { P.S.pop = null; P.S.modal = { n: 'campaignNew' }; return; } P.S.pop = null; if (d.v === 'vp') P.S.modal = { n: 'naVpM' }; if (d.v === 'task') P.A.task({}); if (d.v === 'nudge') P.A.nudge({}); if (d.v === 'esc') P.S.modal = { n: 'naEscM' }; };
  // Request VP Approval: the authorised routes already exist (Incentives, Targets); this only starts them and tracks them under Sent
  P.modals.naVpM = () => { const opt = (a, t, sub, ok) => `<button type="button" class="na-vp-o" data-act="naVpGo" data-a="${a}" ${ok ? '' : 'disabled'}><b>${t}</b><span>${sub}</span></button>`;
    return { title: 'Request VP Approval', sub: `Requests go to ${esc(D.manager.vp.name)}, VP of Sales, as the approval rules require.`,
      body: `<div class="na-vp">${opt('changeRequest', 'Incentive scheme change', 'Gate threshold, bonus or payout cap · Incentives', !!P.modals.changeRequest)}${opt('in2Propose', 'Local incentive drive', 'You design it; it needs approval before it goes live · Incentives', !!P.A.in2Propose)}${opt('tgReqOpen', 'Target change', 'Move target between dark stores or change one store · Targets', !!P.A.tgReqOpen)}</div>
        <p class="na-vp-n">${ic('info', 13)}Each request is tracked under Approvals &amp; Requests › Sent by me until it is decided.</p>`,
      foot: `<span class="sp"></span><a class="btn" href="#/actions?at=appr&dir=sent" data-act="close" data-w="modal">Track sent requests</a>` }; }; /* 22 Dec user: the button sits on the right */
  P.A.naVpGo = (d) => { P.S.modal = null; if (P.modals[d.a]) { P.S.crForm = null; P.S.modal = { n: d.a }; } else if (P.A[d.a]) P.A[d.a]({}); reset(); };

  /* ---------- Escalate (authority + reason, tracked until resolved) ---------- */
  const ESC_TO = () => [[D.manager.vp.name + ' (VP of Sales)', 'vp'], ['Store Ops', 'ops'], ['Support lead', 'sup']];
  const escDefault = (it) => (!it ? 'nh' : ['stuck', 'pickup', 'stock'].includes(it.k) ? 'ops' : it.k === 'complaint' ? 'sup' : 'nh');
  P.A.naEsc = (d) => { P.S.pop = null; P.S.modal = { n: 'naEscM', id: d.id || '' }; };
  P.modals.naEscM = (m) => { const it = m.id ? find(m.id) : null;
    const open = it ? [] : NA.items().filter((i) => i.resp !== 'sug' && !fin(i.out) && !i.escTo && i.k !== 'sent').sort((a, b) => PRI[a.pri][1] - PRI[b.pri][1]).slice(0, 80);
    const pick = it ? `<div class="na-esc-c"><b>${esc(it.title)}</b><span>${esc(it.why || '')}</span></div>` : `<div class="fld"><label for="na-ec">Case</label><select class="inp" id="na-ec" name="id">${open.map((i) => `<option value="${esc(i.id)}">${esc(PRI[i.pri][0] + ' · ' + (ISSUE11[i.k] || NA.meta(i).l) + ' · ' + String(i.title).slice(0, 70))}</option>`).join('')}</select></div>`;
    return { title: 'Escalate Issue', sub: 'The case stays in your Action Centre as Escalated until it is resolved.', body: `<div class="form">${pick}
      <div class="fld"><label for="na-et">Escalate to</label><select class="inp" id="na-et" name="to">${ESC_TO().map(([l, v]) => `<option value="${v}" ${v === escDefault(it) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
      <div class="fld"><label for="na-er">Reason and context (required)</label><textarea class="inp" id="na-er" name="reason" placeholder="What has been tried and what you need from them"></textarea></div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="naEscDo" data-id="${esc(m.id || '')}" ${it || open.length ? '' : 'disabled'}>Escalate</button>` }; };
  P.A.naEscDo = (d) => { const v = P.vals('.modal'); const id = d.id || v.id; const it = find(id); const why = String(v.reason || '').trim();
    if (!it) { P.toast('Choose a case', { err: 1 }); return false; }
    if (!why) { const el = typeof document !== 'undefined' && document.getElementById && document.getElementById('na-er'); if (el) el.classList.add('err'); P.toast('Add a reason to escalate', { err: 1 }); return false; }
    const to = (ESC_TO().find((x) => x[1] === v.to) || ESC_TO()[0])[0].replace(/ \(.*\)$/, '');
    D.naEscs[id] = { to, reason: why, at: P.clock() }; D.naState[id] = { out: 'acted', at: P.clock() }; hist(id, `Escalated to ${to}: ${why}`); reset();
    P.S.modal = null; P.S.drawer = null; P.toast(`Escalated to ${esc(to)} · tracked here as Escalated`, { link: ['View', '#/actions?at=issues&st=awaiting'] }); };

  /* ---------- Resolve / Dismiss with a reason; assign a follow-up from a case ---------- */
  P.A.naRes = (d) => { P.S.modal = { n: 'naResM', id: d.id, v: d.v }; };
  P.modals.naResM = (m) => { const it = find(m.id) || { title: '' }; const dis = m.v === 'noeffect';
    return { title: dis ? 'Dismiss case' : 'Mark resolved', sub: esc(it.title), body: `<div class="fld"><label for="na-rr">${dis ? 'Why no action is needed (required)' : 'What resolved it (optional)'}</label><textarea class="inp" id="na-rr" name="note" placeholder="${dis ? 'e.g. Duplicate of an open case' : 'e.g. SE visited and the order was placed'}"></textarea></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="naResDo" data-id="${esc(m.id)}" data-v="${m.v}">${dis ? 'Dismiss' : 'Mark resolved'}</button>` }; };
  P.A.naResDo = (d) => { const v = P.vals('.modal'); const note = String(v.note || '').trim(); if (d.v === 'noeffect' && !note) { P.toast('Add a reason to dismiss', { err: 1 }); return false; }
    D.naState[d.id] = { out: d.v, manual: true, at: P.clock() }; if (D.naEscs[d.id]) delete D.naEscs[d.id];
    const t = D.tasks.find((x) => x.id === d.id); if (t && t.status !== 'Done') { t.status = 'Done'; t.outcome = d.v === 'resolved' ? 'Issue resolved' : 'No effect'; }
    hist(d.id, (d.v === 'resolved' ? 'Resolved' : 'Dismissed') + (note ? ': ' + note : '')); reset(); P.S.modal = null; P.S.drawer = null; P.toast(d.v === 'resolved' ? 'Resolved · moved out of the open queue' : 'Dismissed · moved out of the open queue', { link: ['History', '#/actions?st=closed'] }); };
  P.A.naTask = (d) => { const it = find(d.id); if (!it) return; P.S.naTaskFor = it.id; P.S.drawer = null; P.A.task({ se: it.se || '', mech: it.mech || '', title: 'Follow up · ' + (ISSUE11[it.k] || NA.meta(it).l) + (it.mech && D.mechById[it.mech] ? ' · ' + D.mechById[it.mech].name : '') }); };
  const taskSave0 = P.A.taskSave;
  P.A.taskSave = (d) => { const id = P.S.naTaskFor; const r = taskSave0(d); if (id && !P.S.modal) { const v = D.tasks[0]; D.naState[id] = { out: 'acted', at: P.clock() }; hist(id, 'Follow-up assigned to ' + ((v && D.seById[v.se]) || {}).name + (v ? ' · due ' + v.due : '')); P.S.naTaskFor = null; reset(); } return r; };
  // case drawer: an Actions section with only the actions that fit this case
  const naCase0 = P.drawers.naCase;
  P.drawers.naCase = (o) => { const r = naCase0(o); const it = find(o.id); if (!it || !r || !r.body) return r;
    const b = (l, attrs, cls) => `<button type="button" class="btn sm ${cls || ''}" ${attrs}>${l}</button>`; const A = [];
    if (!fin(it.out) && it.k !== 'sent') {
      if (it.se && D.seById[it.se]) { A.push(b(ic('phone', 14) + 'Call SE', `data-act="call" data-se="${esc(it.se)}"`)); A.push(b(ic('send', 14) + 'Send Nudge', `data-act="nudge" data-se="${esc(it.se)}"`)); A.push(b(ic('check', 14) + 'Assign Follow-up', `data-act="naTask" data-id="${esc(it.id)}"`)); }
      if (!it.escTo) A.push(b(ic('up', 14) + 'Escalate', `data-act="naEsc" data-id="${esc(it.id)}"`));
      if (!it.dec) { A.push(b('Mark Resolved', `data-act="naRes" data-id="${esc(it.id)}" data-v="resolved"`)); A.push(b('Dismiss', `data-act="naRes" data-id="${esc(it.id)}" data-v="noeffect"`, 'ghost')); }
    }
    if (it.k === 'sent' && it.open) A.push(b('Track Request', `data-act="drawer" data-n="${esc(it.open.n)}" data-id="${esc(it.open.id)}"`));
    if (it.k === 'sent' && it.href) A.push(`<a class="btn sm" href="${it.href}">Track Request</a>`);
    const e = D.naEscs[it.id]; const esc0 = e && !fin(it.out) ? `<div class="na-kv">${P.ic('up')}<span><small>Escalated</small><b>To ${esc(e.to)} at ${esc(e.at)} · ${esc(e.reason)}</b></span></div>` : '';
    const sec = `<section class="na-sec"><h4>${P.ic('check')}Actions</h4>${esc0}<div class="na-acts">${A.join('') || '<span class="muted small">Nothing to do here; it is tracked until it closes.</span>'}</div></section>`;
    if (r.pre) r.pre = r.pre.replace(`>${STAT(it)}</span>`, `>${esc(NA.stLabel(it))}</span>`);
    const k = `<section class="na-sec"><h4>${P.ic('clock')}History</h4>`; r.body = r.body.includes(k) ? r.body.replace(k, sec + k) : r.body + sec; return r; };

  /* ===== 10 Dec user: Action Centre rework =====
     · Tabs by area (All · SE & team · Beat plans & field · Customers · Orders & service); the Issue filter is gone; Priority and
       "Action needed" (was Type) stay as header filters, single-choice with a radio on the left.
     · No "All actions 59" title and no paging: one scrolling list of action cards, every priority, most urgent first.
     · Each card: the issue first (with its priority), then who or what is affected (labelled Affected SE / customer / dark store …),
       then how long ago and the one action. No reason line (it stays in the hover and the drawer).
     · "Handled by the system today" is one quiet line under the page title. Quick actions moved to the top bar. */
  {
    const h17 = (p) => P.href(Object.assign({ view: null, pg: null, area: null, cat: null, t: null, kind: null, od: null, status: null, tab: null, resp: null, it: null }, p));
    const rd = (on) => `<i class="ds-rd${on ? ' on' : ''}" aria-hidden="true"></i>`;
    const sel17 = (k, lab, opts, cur) => { const cv = (opts.find((o) => o[0] === cur) || opts[0])[1];
      return `<span style="position:relative"><button type="button" class="fbtn ${cur ? 'on' : ''}" data-act="pop" data-id="na17-${k}" aria-haspopup="listbox"><span class="k">${lab}</span><span class="v">${esc(cur ? cv : 'All')}</span>${P.ic('down')}</button>${P.S.pop === 'na17-' + k ? `<div class="pop na11-pop" data-stop="1" role="listbox"><div class="opts">${opts.map(([v, l]) => `<div class="opt ${v === cur ? 'sel' : ''}" role="option" aria-selected="${v === cur}" data-act="na11Set" data-k="${k}" data-v="${v}">${rd(v === cur)}<span>${esc(l)}</span></div>`).join('')}</div></div>` : ''}</span>`; };
    const ATL = { all: 'All', appr: 'Approvals & requests', sales: 'Sales follow-ups', issues: 'Issues & escalations' };
    const hdr17 = (R) => { const s = q11(R); const at = s.at === 'all' ? '' : s.at; const any = s.pri || at;
      /* 22 Dec user: the list is already grouped by Critical, High…, so no Priority filter */
      return `<span class="na16-hf">${sel17('at', 'Action needed', (NA.ATABS || [['all', 'All']]).map(([id]) => [id === 'all' ? '' : id, ATL[id] || id]), at)}${any ? `<a class="na16-clr" href="${h17({ at: null, pri: null, st: null, dir: null })}">Clear</a>` : ''}</span>`; };
    const AREA17 = { team: 'SE & team', field: 'Beat plans & field', cust: 'Customers', orders: 'Orders & service' };
    const stN = (id) => (P.storeName ? P.storeName(id) : id).replace(/ \(.*\)/, '');
    const places = (txt) => { const xs = String(txt || '').split(/,\s*/).filter(Boolean); return xs.length > 2 ? `${xs.slice(0, 2).join(', ')} +${xs.length - 2}` : xs.join(', '); };
    // the issue, said first (products and campaigns belong here, not under Affected)
    const issue17 = (i) => { const t = String(i.title || ''); const p0 = t.split(' · ');
      if (i.k === 'stock') return `Stock-out: ${p0[0]}`; if (i.k === 'stuck') return 'Orders delayed or stuck'; if (i.k === 'pool') return 'Customers without an SE';
      if (i.k === 'campgap') return `Campaign behind: ${p0[0]}`; if (i.k === 'sent') return `Request sent: ${p0[1] || p0[0]}`; if (i.k === 'tgrp') return 'Behind today’s target';
      return issueName(i); };
    // who or what is affected, with its kind spelled out
    const aff17 = (i) => { const m = i.mech && D.mechById[i.mech]; const se = i.se && D.seById[i.se]; const t = String(i.title || ''); const n = i.n || 0;
      if (i.k === 'stock') return { kind: 'Affected orders', name: `${P.num(n)} open order${n === 1 ? '' : 's'}`, sub: places(i.sub), icon: 'receipt' };
      if (i.k === 'stuck') return { kind: 'Affected orders', name: `${P.num(n)} order${n === 1 ? '' : 's'} · ${t.split(' · ')[0]}`, sub: i.sub || '', icon: 'receipt' };
      if (i.k === 'pool') return { kind: 'Affected customers', name: `${P.num(n)} customers`, sub: t.split(' · ')[0], icon: 'wrench' };
      if (i.k === 'tgrp') return { kind: 'Affected SEs', name: `${P.num(n)} SEs`, sub: 'One group message', icon: 'users' };
      if (i.k === 'campgap') return { kind: 'Affected campaign', name: t.split(' · ')[0], sub: i.sub || '', icon: 'sparkle' };
      if (i.k === 'sent') return { kind: 'Waiting on', name: 'VP', sub: i.sub || '', icon: 'shield' };
      if (m && (!se || ['complaint', 'custfu', 'closed', 'kyc', 'loc', 'return', 'cancel'].includes(i.k))) return { kind: 'Affected customer', name: m.name, sub: stN(m.store), icon: 'wrench' };
      if (se) return { kind: 'Affected SE', name: se.name, sub: stN(se.store), se };
      return { kind: 'Affected', name: t.split(' · ')[0], sub: '', icon: 'alert' }; };
    /* 21 Dec user: one table for every issue. Grouped by priority (the heading says it once), repeated issues combined into one row
       that opens, Low closed at first. A combined row sits under the highest priority inside it; an issue of another priority shows its
       own pill when the row is open. Columns: Issue · Who · Waiting · action. The full reason and received time are in the drawer. */
    const VPN = (t) => String(t || '').replace(/(the )?\bVP\b/g, 'the VP');
    const TYPE18 = { stock: 'Stock-out on open orders', sent: 'Request sent for approval', campgap: 'Campaign behind schedule' };
    const type18 = (i) => TYPE18[i.k] || issue17(i);
    const WHY18 = { cancel: 'Win-back deadline passed without a call', return: 'Customers asked to return an order', idle4: 'No visits for hours, even after a system nudge', tcall: 'Bottom of the team today', twa: 'Short of the sales pace for this time of day', tgrp: 'Short of the sales pace for this time of day',
      disc: 'SE disagrees with what was counted or paid', pipact: 'Under 80% of the weekly target for 6 weeks in a row', preq: 'Parts customers asked for that aren’t in stock', stock: 'Open orders include products that are out of stock', achk: 'T-shirt, liveness or random selfie check not passed',
      cancels: 'High share of orders cancelled in the last 7 days', sent: 'Waiting for the VP’s decision', cci: 'Could not check in; accept the day or flag it' };
    const why18 = (i) => (i.k === 'stock' ? `${P.num(i.n || 0)} open order${i.n === 1 ? '' : 's'} include this product` : i.k === 'sent' ? VPN(String(i.why || '').replace(/^With VP · /, '')) : VPN(String(i.why || i.sub || '')).split(/;\s/)[0]);
    const icTile = (n) => `<span class="ac-ic">${ic(n, 16)}</span>`;
    const face = (s) => P.av(s.name, s.photo, 'sm');
    const who18 = (i) => { const a = aff17(i); const p0 = String(i.title || '').split(' · ')[0];
      if (i.k === 'sent') return { n: 'With the VP', s: String(i.sub || '').split(' · ')[0], h: icTile('send') };
      if (i.k === 'campgap') return { n: a.name, s: a.sub, h: icTile('megaphone') };
      if (i.k === 'stuck') return { n: a.name.split(' · ')[0], s: [p0, a.sub].filter(Boolean).join(' · '), h: icTile('receipt') };
      return { n: a.name, s: i.k === 'tgrp' ? 'Rest of the team' : a.sub, h: a.se ? face(a.se) : icTile(a.icon) }; };
    // who a combined row is about: how many, where, and up to two photos
    const whoAll = (L) => { const A = L.map(aff17); const ses = P.uniq(A.filter((a) => a.se).map((a) => a.se.id)).map((id) => D.seById[id]); const grp = P.sum(L.filter((i) => i.k === 'tgrp'), (i) => i.n || 0);
      const k = L[0].k; const names = P.uniq(A.map((a) => a.name)); const pl = (n, o, m) => `${P.num(n)} ${n === 1 ? o : m}`;
      const st = P.uniq(k === 'stock' ? L.flatMap((i) => String(i.sub || '').split(/,\s*/)) : A.map((a) => (a.se || a.icon === 'wrench' ? a.sub : '')).filter(Boolean));
      const n = ses.length ? pl(ses.length + grp, 'SE', 'SEs') : k === 'stock' ? pl(L.length, 'product', 'products') : k === 'sent' ? pl(L.length, 'request', 'requests') : k === 'campgap' ? pl(L.length, 'campaign', 'campaigns') : k === 'stuck' ? pl(P.sum(L, (i) => i.n || 0), 'order', 'orders') : pl(names.length, 'customer', 'customers');
      return { n, s: k === 'sent' ? 'With the VP' : places(st.join(', ')), t: names.join(', '), h: ses.length > 1 ? `<span class="ac-st">${ses.slice(0, 2).map(face).join('')}</span>` : ses.length ? face(ses[0]) : icTile(k === 'stock' ? 'box' : k === 'sent' ? 'send' : A[0].icon) }; };
    const wait18 = (i) => (i.overdue ? `<span class="od">${esc(time11(i)[0])}</span>` : `<span>${esc(P.age(i.ageMin || 0))} ago</span>`);
    const btn18 = (i) => (i.qa && i.btn && i.out === 'open' ? NA.btn(Object.assign({}, i.btn, { cls: 'na11-a' }), 'sm') : act11(i) || `<button type="button" class="btn sm na11-a" data-act="naOpen" data-id="${esc(i.id)}">Review</button>`);
    const whoC = (w) => `<div class="ac-w" role="cell">${w.h}<span class="ac-x"><b title="${esc(w.t || w.n)}">${esc(w.n)}</b>${w.s ? `<small title="${esc(w.s)}">${esc(w.s)}</small>` : ''}</span></div>`;
    const one18 = (i, sub, pri) => { const kid = sub ? ({ stock: String(i.title || '').split(' · ')[0], sent: String(i.title || '').split(' · ')[1] })[i.k] : ''; const t = sub ? kid || why18(i) : issue17(i); const w = sub && !kid ? '' : why18(i);
      return `<div class="ac-r${sub ? ' sub' : ''}" role="row" data-act="naOpen" data-id="${esc(i.id)}"><div class="ac-i" role="cell"><span class="ac-x"><b class="${sub && !kid ? 'pl' : ''}" role="button" tabindex="0" data-act="naOpen" data-id="${esc(i.id)}" title="${esc(VPN(i.why || t))}">${esc(t)}</b>${w ? `<small title="${esc(VPN(i.why || w))}">${esc(w)}</small>` : ''}</span>${sub && i.pri !== pri ? `<span class="na11-p p-${i.pri}">${PRI[i.pri][0]}</span>` : ''}</div>${whoC(who18(i))}<div class="ac-t" role="cell">${wait18(i)}</div><div class="ac-a" role="cell" data-stop="1">${btn18(i)}</div></div>`; };
    const many18 = (g) => { const on = !!(P.S.ac18 || {})[g.t]; const same = P.uniq(g.L.map(why18)); const k = `data-act="acTog" data-k="${esc(g.t)}"`;
      return `<div class="ac-r grp${on ? ' on' : ''}" role="row" ${k}><div class="ac-i" role="cell"><span class="ac-cv" aria-hidden="true">${ic('right', 16)}</span><span class="ac-x"><b role="button" tabindex="0" aria-expanded="${on}" ${k}>${esc(g.t)}</b><small>${esc(same.length === 1 ? same[0] : WHY18[g.L[0].k] || same[0])}</small></span></div>${whoC(whoAll(g.L))}<div class="ac-t" role="cell">${wait18(g.top)}</div><div class="ac-a" role="cell">${''/* 22 Dec user: no Review on a grouped row; each case under it has its own Review */}</div></div>${on ? g.L.map((i) => one18(i, true, g.pri)).join('') : ''}`; };
    // the case panel uses the same words as the row (there is no VP level)
    { const c0 = P.drawers.naCase; P.drawers.naCase = (o) => { const x = c0(o); if (x) ['title', 'sub', 'pre', 'body', 'foot'].forEach((k) => { if (typeof x[k] === 'string') x[k] = VPN(x[k]); }); return x; }; }
    P.A.acTog = (d) => { P.S.ac18 = P.S.ac18 || {}; P.S.ac18[d.k] = !P.S.ac18[d.k]; };
    P.A.acSec = (d) => { P.S.ac18s = P.S.ac18s || {}; P.S.ac18s[d.k] = d.v === '1'; };
    const table18 = (rows) => { const by = {}; rows.forEach((i) => { const t = type18(i); (by[t] = by[t] || []).push(i); }); // rows arrive most urgent first
      const G = Object.entries(by).map(([t, L]) => ({ t, L, pri: L[0].pri, u: Math.max(...L.map(urg11)) })).map((g) => Object.assign(g, { top: g.L.slice().sort((a, b) => urg11(b) - urg11(a))[0] }));
      const secs = Object.keys(PRI).map((p) => [p, G.filter((g) => g.pri === p).sort((a, b) => b.u - a.u)]).filter((x) => x[1].length);
      return `<section class="cc5 ac"><h3>Issues to act on</h3><div class="ac-tb" role="table" aria-label="Issues to act on"><div class="ac-hd" role="row"><span role="columnheader">Issue</span><span role="columnheader">Who</span><span role="columnheader" class="ac-sorted" title="Longest waiting first, within each priority">Waiting${ic('down', 14)}</span><span role="columnheader" aria-label="Action"></span></div>${secs.map(([p, gs]) => { const set = (P.S.ac18s || {})[p]; const on = set == null ? p !== 'low' || secs.length === 1 : set;
        return `<div class="ac-s" role="rowgroup"><button type="button" class="ac-sh${on ? ' on' : ''}" data-act="acSec" data-k="${p}" data-v="${on ? 0 : 1}" aria-expanded="${on}"><span class="ac-cv">${ic('right', 16)}</span><i class="p-${p}"></i><b>${PRI[p][0]}</b><span class="num">${P.num(P.sum(gs, (g) => g.L.length))}</span></button>${on ? gs.map((g) => (g.L.length > 1 ? many18(g) : one18(g.L[0]))).join('') : ''}</div>`; }).join('')}</div></section>`; };
    /* 21 Dec: the side-nav and bell count is the number of issues in this table */
    const all17 = () => NA.items().filter((i) => i.resp !== 'sug' && !fin(i.out) && AREAS.some((a) => a[0] === i.area) && CAT_BY[i.cat] && !CAT_BY[i.cat].hide);
    P.acCount = () => all17().length;
    const render17 = (R) => {
      if (P.clearNonGeo) P.clearNonGeo();
      const s = q11(R); const all = all17();
      const base = all.filter((i) => NA.inTab(i, s.at) && (!s.pri || i.pri === s.pri));
      const tabs = P.tabs([{ id: 'all', l: 'All', c: P.num(base.length) }].concat(AREAS.map(([id]) => ({ id, l: AREA17[id] || id, c: P.num(base.filter((i) => i.area === id).length) }))), s.c || 'all', (id) => h17({ c: id === 'all' ? null : id })).replace('class="tabs"', 'class="tabs na17-tabs"');
      const rows = base.filter((i) => !s.c || i.area === s.c).sort((a, b) => PRI[a.pri][1] - PRI[b.pri][1] || urg11(b) - urg11(a));
      const list = rows.length ? table18(rows) : P.empty('Nothing to act on here', s.pri || s.at !== 'all' ? 'Try All priorities or another action type.' : 'Nothing needs you in this area for the selected geography.', 'check');
      /* 23 Dec user (Figma Action Centre page): the area tabs sit inside the Issues to act on card, under its title */
      const card = rows.length ? list.replace('<h3>Issues to act on</h3>', '<h3>Issues to act on</h3>' + tabs) : `<section class="cc5 ac"><h3>Issues to act on</h3>${tabs}${list}</section>`;
      return `<div class="c5 na17">${sysLine()}${card}</div>`; };
    if (P.routes && P.routes.actions) { const rc = P.routes.actions; rc.actions = (R) => (R.q.esc === '1' ? '' : hdr17(R)); const r0 = rc.render; rc.render = (R) => (R.q.esc === '1' ? r0(R) : render17(R)); }
    P.css(`
    .app.r-actions .na17{display:flex;flex-direction:column;gap:24px}.app.r-actions .na17 > *{margin:0!important}
    .app.r-actions .na17 .na-sysq{order:-1;border:0!important;background:none!important;padding:0!important;box-shadow:none!important}
    .app.r-actions .na17 .na-sysq-h{display:inline-flex;align-items:center;gap:8px;padding:0!important;background:none!important;border:0;font:400 13px/18px Inter,sans-serif;color:#687083;cursor:pointer;width:auto}
    .app.r-actions .na17 .na-sysq-h b{color:#14224a}.app.r-actions .na17 .na-sysq-t{color:#163a7f;font-weight:600;display:inline-flex;align-items:center;gap:4px;margin-left:4px}
    body .app.r-actions .main .ac:not(#a):not(#b){padding:20px 20px 0!important;display:flex;flex-direction:column;gap:16px}.app.r-actions .ac > *{margin:0!important}
    .app.r-actions .ac h3{font:500 18px/26px Inter,sans-serif;color:#14224a}
    .app.r-actions :is(.ac-hd,.ac-r){display:grid;grid-template-columns:minmax(0,2.2fr) minmax(0,1.3fr) 112px 132px;align-items:center;column-gap:20px;padding:18px 20px}
    .app.r-actions .ac-hd{padding:10px 20px;background:#f7f8fb;border-radius:8px;font:600 12px/16px Inter,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#687083}
    .app.r-actions .ac-s + .ac-s{border-top:1px solid #e8ebf1}
    .app.r-actions .ac-sh{display:flex;align-items:center;gap:8px;width:100%;padding:20px 20px 12px;border:0;background:none;text-align:left;cursor:pointer;font:600 14px/20px Inter,sans-serif;color:#14224a}.app.r-actions .ac-sh:not(.on){padding-bottom:20px}
    .app.r-actions .ac-sh b{font-weight:600}.app.r-actions .ac-sh .num{font:500 14px/20px Geist,Inter,sans-serif;color:#687083}
    .app.r-actions .ac-sh i{width:8px;height:8px;border-radius:50%;background:#c4ccd9}.app.r-actions .ac-sh i.p-critical{background:#c0322a}.app.r-actions .ac-sh i.p-high{background:#efa266}.app.r-actions .ac-sh i.p-medium{background:#9db7ec}
    .app.r-actions .ac-cv{display:inline-grid;place-items:center;width:16px;height:16px;flex:none;color:#8a93a8;transition:transform .15s}.app.r-actions .on > .ac-cv,.app.r-actions .ac-r.on .ac-cv{transform:rotate(90deg)}
    .app.r-actions .ac-r{border-top:1px solid #e8ebf1;cursor:pointer}.app.r-actions .ac-r:hover{background:#f6f7f9}.app.r-actions .ac-r.sub{background:#fafbfc;padding-top:12px;padding-bottom:12px}.app.r-actions .ac-r.sub:hover{background:#f6f7f9}
    .app.r-actions .ac-i{display:flex;align-items:center;gap:8px;min-width:0;padding-left:24px}.app.r-actions .ac-r.grp .ac-i{padding-left:0}
    .app.r-actions .ac-i .na11-p{flex:none}
    .app.r-actions .ac-x{display:flex;flex-direction:column;gap:2px;min-width:0}.app.r-actions .ac-x > *{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .app.r-actions .ac-x b{font:600 14px/20px Inter,sans-serif;color:#14224a}.app.r-actions .ac-x b.pl{font-weight:400;color:#33405e}.app.r-actions .ac-x small{font:400 13px/18px Inter,sans-serif;color:#687083}
    .app.r-actions .ac-x b:focus-visible,.app.r-actions .ac-sh:focus-visible{outline:2px solid #6f8fd6;outline-offset:2px;border-radius:4px}
    .app.r-actions .ac-w{display:grid;grid-template-columns:40px minmax(0,1fr);align-items:center;gap:12px;min-width:0}
    .app.r-actions .ac-w .av:not(#a){width:36px!important;height:36px!important}.app.r-actions .ac-ic{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:#eef3fd;color:#163a7f}
    .app.r-actions .ac-st{display:flex;width:40px}.app.r-actions .ac-st .av:not(#a):not(#b){width:26px!important;height:26px!important;box-shadow:0 0 0 2px #fff;flex:none}.app.r-actions .ac-st .av + .av{margin-left:-12px}
    .app.r-actions .ac-t{font:400 14px/20px Inter,sans-serif;color:#33405e;white-space:nowrap}.app.r-actions .ac-t .od{color:#c0322a;font-weight:500}
    .app.r-actions .ac-a{display:flex;justify-content:flex-end}
    @media (max-width:1100px){.app.r-actions :is(.ac-hd,.ac-r){grid-template-columns:minmax(0,1.6fr) minmax(0,1.2fr) 92px 124px;column-gap:16px;padding-left:12px;padding-right:12px}.app.r-actions .ac-sh{padding-left:12px;padding-right:12px}}
    @media (max-width:760px){body .app.r-actions .main .ac:not(#a):not(#b){padding:16px 16px 0!important}.app.r-actions .ac-hd{display:none}.app.r-actions .ac-sh{padding-left:0;padding-right:0}.app.r-actions .ac-r{grid-template-columns:minmax(0,1fr) auto;gap:12px;padding:16px 0}.app.r-actions .ac-r.sub{padding-left:12px;padding-right:12px}.app.r-actions .ac-i{grid-column:1/-1;padding-left:0}.app.r-actions .ac-x > :is(b,small){white-space:normal}.app.r-actions .ac-w{grid-column:1;grid-row:2}.app.r-actions .ac-t{grid-column:1;grid-row:3}.app.r-actions .ac-a{grid-column:2;grid-row:2/4;align-self:center}}
    .app.r-actions .na17 .tabs{margin:0}
    /* the design-system radio, on the left of every single-choice option */
    .pop .opt .ds-rd{width:16px;height:16px;border-radius:50%;border:1.5px solid #c3cad6;background:#fff;flex:none;display:inline-grid;place-items:center;margin-right:2px}.pop .opt .ds-rd.on{border-color:#163a7f}.pop .opt .ds-rd.on::after{content:'';width:8px;height:8px;border-radius:50%;background:#163a7f}
    .pop .opt:has(> .ds-rd){display:flex;align-items:center;gap:10px}
    `);
  }

})();

/* 1 Dec user: one nudge composer · the old "Compose nudge" opens the approved Send a nudge */
P.A.acComposeOpen = (d) => { P.S.pop = null; P.S.modal = { n: 'nudge', ses: (d && d.ses) || '', text: '' }; };
P.modals.acCompose = (m) => P.modals.nudge(m || {});
