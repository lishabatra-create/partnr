/* Nudges (#/nudges) — rebuilt 19 Nov 2026 from the approved functional audit (nudges-functional-audit-19nov.md).
   One page: VP messages (when new) · AI summary · Needs your nudge · Follow-ups due · Nudge activity & outcomes.
   Header CTA: Send a nudge. Nudge names and reasons follow the client's 26-nudge "Nudges & Triggers" sheet (#n in comments).
   The system nudges first; the CM sees only hand-overs. Resolution comes from data, never from an acknowledgement alone. */
(function () {
  const P = window.P, D = window.PD; if (!P || !D) return;
  const esc = P.esc, ic = (n, s) => P.ic(n).replace('<svg ', `<svg style="width:${s || 14}px;height:${s || 14}px;flex:none" `);
  const S = (P.S.ng3 = P.S.ng3 || { sent: [], skipped: {}, vpRead: {}, done: {}, f: 'all', by: 'all' });
  const hsh = (s) => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const hm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.max(0, m) % 60).padStart(2, '0');
  const toM = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
  const NOW = D.nowMin;
  const first = (s) => String(s.name).split(' ')[0];
  const mName = (id) => ((D.mechById[id] || {}).name || 'your next shop');
  const off = (s) => ['leave', 'off'].includes((s.att || {}).status); // Darwinbox leave / weekly off: never nudged [C]
  const BUDGET = 6; // non-critical nudges per SE per day [P, §8 q3]

  /* ---------- Catalogue (audit §1.2–1.3). grp = log group like the client's prototype ---------- */
  const PRI = { M: ['Mandate', 'mand'], C: ['Critical', 'crit'], H: ['High', 'high'], N: ['Normal', 'norm'], P: ['Positive', 'pos'] };
  const CAT = {
    n1: { s: 1, t: 'Check-in not done', grp: 'Attendance & activity', pri: 'C', own: 'SYS→CM', why: 'Check-ins close at 10:30. No check-in and no leave recorded.', fix: 'check-in recorded' },
    n2: { s: 2, t: 'No visit for 2 hours', grp: 'Attendance & activity', pri: 'H', own: 'SYS→CM', fix: 'a visit starts' },
    n3: { s: 3, t: 'No calls for 3 hours', grp: 'Attendance & activity', pri: 'N', own: 'SYS', fix: 'a call is logged' },
    n4: { s: 4, t: 'No work for 4 hours', grp: 'Attendance & activity', pri: 'C', own: 'SYS→CM', why: 'No visit, call or order for 4 hours. The system nudge was not acted on.', fix: 'any visit, call or order' },
    n5: { s: 5, t: 'Mechanics left to visit', grp: 'Attendance & activity', pri: 'N', own: 'SYS', fix: 'visits done' },
    n6: { s: 6, t: 'Plan updated', grp: 'Plan & customer', pri: 'N', own: 'SYS', fix: 'plan opened' },
    n8: { s: 8, t: 'Important call', grp: 'Plan & customer', pri: 'H', own: 'SYS', fix: 'call logged with an outcome' },
    n9: { s: 9, t: 'Planned call not done', grp: 'Plan & customer', pri: 'N', own: 'SYS', fix: 'call done' },
    n10: { s: 10, t: 'Special offer today', grp: 'Plan & customer', pri: 'N', own: 'SYS', fix: '' },
    n11: { s: 11, t: 'Behind today’s target', grp: 'Targets & incentives', pri: 'H', own: 'SYS', /* 24 Nov user: the SE gets the nudge; the CM sees pace on My Team */ why: 'Still under half of what is expected by now, after the 1 PM nudge.', fix: 'day pace back to 80% of expected' },
    n13: { s: 13, t: 'Incentive gate still locked', grp: 'Targets & incentives', pri: 'H', own: 'SYS→CM', why: 'Weekly gate under 60% with the week closing. Missing it forfeits the week.', fix: 'gate met by week close' },
    n14: { s: 14, t: 'Incentive gate unlocked', grp: 'Targets & incentives', pri: 'P', own: 'SYS', fix: '' },
    n16: { s: 16, t: 'Order not placed yet', grp: 'Orders', pri: 'N', own: 'SYS', fix: 'order placed' },
    n17: { s: 17, t: 'Repeated cancellations', grp: 'Orders', pri: 'H', own: 'SYS', /* 24 Nov user: order issues are worked in Orders & Service */ why: '3 or more orders worth ₹20K+ cancelled in 7 days. Each cancellation already nudged the SE to call the customer.', fix: 'customer called within 2 h' },
    n18: { s: 18, t: 'Order needs your help', grp: 'Orders', pri: 'H', own: 'SYS', /* 24 Nov user: order issues are worked in Orders & Service, not the nudge queue */ why: 'A delivery problem or complaint open for over 48 hours.', fix: 'issue closed' },
    n19: { s: 19, t: 'Instruction from your CM', grp: 'From CM', pri: 'H', own: 'CM', fix: 'linked action done' },
    n21: { s: 21, t: 'CM needs your answer', grp: 'From CM', pri: 'C', own: 'CM', fix: 'SE replied' },
    n22: { s: 22, t: 'Personal message from your CM', grp: 'From CM', pri: 'N', own: 'CM', fix: '' },
    n23: { s: 23, t: 'Reminders not opened', grp: 'Ignored', pri: 'H', own: 'SYS→CM', why: '3 high-priority nudges ignored today. The SE app has told you.', fix: 'SE acts on any of them' },
    x1: { t: 'Short visits', grp: 'Attendance & activity', pri: 'N', own: 'SYS→CM', why: '6 or more visits today were shorter than the minimum (20 min new · 10 min under 4 orders · 5 min regular).', fix: 'next visits meet the minimum' },
    x2: { t: 'High returns', grp: 'Orders', pri: 'H', own: 'SYS→CM', why: 'Returns above 10% of orders in the last 7 days.', fix: 'return rate back under 10%' },
    x5: { t: 'Absent 3+ days without leave', grp: 'Attendance & activity', pri: 'C', own: 'Escalation', why: 'No check-in for 3 working days and no leave in Darwinbox.', fix: 'check-in recorded or leave applied' },
    x6: { t: 'Consistently behind target', grp: 'Targets & incentives', pri: 'H', own: 'SYS', /* 24 Nov user: a coaching issue (My Team), not a same-day hand-off */ why: 'Under 80% of target in 3 of the last 4 weeks (the client’s PIP base).', fix: 'a week back above 80%' },
    x7: { t: 'Customers lapsing', grp: 'Plan & customer', pri: 'H', own: 'SYS', /* 24 Nov user: the SE works the list; the CM sees it in Customers */ why: 'Regular customers with no order in 60+ days and no visit in 2 weeks.', fix: 'visits or orders from these customers' },
    x4: { t: 'Far behind month target', grp: 'Targets & incentives', pri: 'H', own: 'Escalation', why: 'Under a quarter of the expected month pace after the 15th. Also sent to the VP.', fix: 'month pace back above 80%' },
  };
  const ORDER = ['x5', 'n4', 'n1', 'n23', 'n11', 'x6', 'n18', 'n17', 'x2', 'x7', 'n13', 'x1', 'x4'];

  /* ---------- Hand-over detection from live SE data (audit §2) ---------- */
  const visitsToday = (s) => (D.interactions || []).filter((i) => i.se === s.id && i.day === 0 && i.type === 'visit');
  const pending = (s) => ((D.beats[s.id] || {}).visits || []).filter((v) => v.status !== 'done');
  const nextShop = (s) => { const p = pending(s).sort((a, b) => (a.prio === 'High' ? 0 : 1) - (b.prio === 'High' ? 0 : 1)); return p[0] ? mName(p[0].mech) : null; };
  const cancels7 = (s) => D.orders.filter((o) => o.se === s.id && o.daysAgo <= 6 && o.status === 'Cancelled');
  const returns7 = (s) => { const o = D.orders.filter((x) => x.se === s.id && x.daysAgo <= 6); const r = o.filter((x) => x.status === 'Returned').length; return { r, n: o.length, pc: o.length ? r / o.length : 0 }; };
  const lapsing = (s) => D.mechanics.filter((m) => m.se === s.id && m.lastOrderDays >= 60 && m.lastOrderDays <= 150 && m.lastVisitDays >= 14);
  /* 3 Dec user: sample cases so the cards look like a real day: 3 SEs in every card, 5 in "No work for 4 hours", and six reasons shown.
     The sets never overlap (one card per SE). A few SEs get sample activity (idle since 4+ hours, 6+ short visits). */
  let SMP = null;
  const sample = () => { if (SMP) return SMP;
    const ses = D.ses.filter((x) => !off(x)); const by = (arr, tag) => arr.slice().sort((a, b) => hsh(a.id + tag) - hsh(b.id + tag));
    const n4real = (x) => ['idle', 'offline'].includes((x.act || {}).status) && ((x.act || {}).since || 0) >= (+ruleOf('n4').val || 240); const nci = (x) => (x.att || {}).status === 'nci';
    const x1real = (x) => ((x.quality || {}).shortVisits || 0) >= 6;
    const used = new Set(); ses.filter((x) => n4real(x) || nci(x) || x1real(x)).forEach((x) => used.add(x.id));
    const take = (pool, n) => { const r = []; for (const x of pool) { if (r.length >= n) break; if (!used.has(x.id)) { used.add(x.id); r.push(x); } } return r; };
    const abs = take(by(ses, 'abs'), 3); const ign = take(by(ses, 'ig'), 3); const gate = take(by(ses.filter((x) => x.gate === 'atrisk'), 'gt'), 3);
    const n4n = ses.filter(n4real).length; take(by(ses, 'n4x'), Math.max(0, 5 - n4n)).forEach((x, k) => { x.act = Object.assign({}, x.act, { status: 'idle', since: 252 + k * 9 }); });
    const x1n = ses.filter(x1real).length; take(by(ses, 'x1'), Math.max(0, 3 - x1n)).forEach((x) => { x.quality = Object.assign({}, x.quality, { shortVisits: 7, avgVisitMin: 9 }); });
    SMP = { abs: new Set(abs.map((x) => x.id)), ign: new Set(ign.map((x) => x.id)), gate: new Set(gate.map((x) => x.id)) }; return SMP; };
  const ignored = (x) => (sample().ign.has(x.id) ? 3 : 0);
  const ABS = { has: (id) => sample().abs.has(id) };
  function detect() {
    const out = [];
    sample();
    P.ses().forEach((s) => {
      if (off(s)) return;
      const a = s.att || {}, act = s.act || {}, td = (s.p || {}).today || {};
      const exp = (td.tgt || 0) * (D.dayProgress || 0.6);
      const add = (code, ev, extra) => out.push(Object.assign({ id: code + '|' + s.id, code, se: s.id, s, ev }, extra || {}));
      if (a.status === 'nci') add('n1', `No check-in by ${hm(NOW)} · plan has ${pending(s).length} visits`, { sysAt: 630 });
      if (['idle', 'offline'].includes(act.status) && (act.since || 0) >= (+ruleOf('n4').val || 240) /* 24 Nov: the rule's own threshold (4 hours) */) add('n4', `Last activity ${hm(NOW - act.since)} (${Math.round(act.since / 60 * 10) / 10} h ago) · ${pending(s).length} shops left`, { sysAt: NOW - act.since + 120 });
      if (td.tgt && td.gmv < exp * 0.5 && a.status !== 'nci') add('n11', `₹${P.num(td.gmv)} of ₹${P.num(Math.round(exp))} expected by now (${P.pct(exp ? td.gmv / exp : 0)})`, { sysAt: 780 });
      if (ignored(s) >= 3) add('n23', `3 reminders not opened today (No visit for 2 hours ×2 · Behind today’s target)`, { sysAt: NOW - 25 });
      const c = cancels7(s); if (c.length >= (+ruleOf('n17').val || 5)) add('n17', `${c.length} orders cancelled in 7 days · ₹${P.num(P.sum(c, 'amount'))}`, { sysAt: NOW - 90 });
      const rt = returns7(s); if (rt.n >= 5 && rt.pc > 0.1) add('x2', `${rt.r} of ${rt.n} orders returned in 7 days (${P.pct(rt.pc)})`, { sysAt: NOW - 200 });
      if ((s.gate === 'atrisk' && (s.gatePct || 1) < 0.6) || sample().gate.has(s.id)) { const gp = Math.min(s.gatePct || 0.5, 0.55); add('n13', `Gate at ${P.pct(gp)} · ${Math.max(1, Math.round((1 - gp) * 6))} new customers short`, { sysAt: 600 }); }
      if (((s.quality || {}).shortVisits || 0) >= 6) add('x1', `${s.quality.shortVisits} short visits today · average ${s.quality.avgVisitMin} min`, { sysAt: NOW - 60 });
      // 19 Nov: added from the audit gap list
      if (ABS.has(s.id)) add('x5', `No check-in since ${['Mon', 'Sat', 'Fri'][hsh(s.id) % 3]} · no leave applied`, { sysAt: 630, esc: 'VP' });
      const cp = (D.complaints || []).filter((k) => k.se === s.id && k.status !== 'Resolved' && (k.ageH || 0) >= 48); if (cp.length) add('n18', `${cp[0].type} · open ${Math.round(cp[0].ageH / 24)} days${cp.length > 1 ? ` · +${cp.length - 1} more` : ''}`, { sysAt: NOW - 120 });
      const lw = (s.p || {}).lweek || {}, tw = (s.p || {}).week || {}; if (lw.tgt && tw.tgt && lw.gmv < 0.8 * lw.tgt && tw.gmv < 0.8 * tw.tgt && (s.pace || 1) < 0.8) add('x6', `Last week ${P.pct(lw.gmv / lw.tgt)} · this week ${P.pct(tw.gmv / tw.tgt)} of target`, { sysAt: 540 });
      const lp = lapsing(s); if (lp.length >= 8) add('x7', `${lp.length} regulars lapsing · usual order ${P.inr(Math.round(P.sum(lp, 'aov') / Math.max(1, lp.length)))}`, { sysAt: 540 });
      if (D.elapsedDays >= 15 && (s.pace || 1) < 0.25) add('x4', `Month at ${P.pct(s.pace)} of expected pace`, { sysAt: 540, esc: 'VP' });
    });
    // one card per SE: the highest-priority reason leads, the rest show as "also"
    const by = {}; out.filter((x) => ruleOn(x.code) && ruleOf(x.code).ho !== 'se' /* 24 Nov user: only what is handed to the CM */).sort((a, b) => ORDER.indexOf(a.code) - ORDER.indexOf(b.code)).forEach((x) => { (by[x.se] = by[x.se] || []).push(x); });
    return Object.values(by).map((xs) => Object.assign(xs[0], { also: xs.slice(1) }));
  }

  /* ---------- AI drafts (audit §3.4): one ask, one concrete next step, no blame ---------- */
  const DRAFT = {
    n1: (s) => `${first(s)}, you haven't checked in yet and check-ins close at 10:30. Please start your day now, or tell me if you're on leave.`,
    n4: (s) => `${first(s)}, no visit or call since ${hm(NOW - ((s.act || {}).since || 0))}. ${pending(s).length} shops are left today${nextShop(s) ? `. Start with ${nextShop(s)}` : ''}. Reply when you're back on beat.`,
    n11: (s) => { const td = s.p.today; return `${first(s)}, you're at ₹${P.num(td.gmv)} today against ₹${P.num(td.tgt)}. ${nextShop(s) ? `${nextShop(s)} is your best bet next.` : 'Focus on your regulars next.'} Can you close 2 more orders before 6 PM?`; },
    n23: (s) => `${first(s)}, you haven't opened today's reminders. Please reply to this and call me when you're free.`,
    n17: (s) => { const c = cancels7(s); return `${first(s)}, ${c.length} of your orders were cancelled this week. Please call ${mName(c[0].mech)} today and tell me what went wrong.`; },
    x2: (s) => `${first(s)}, returns on your orders are above 10% this week. Before the next order, confirm part numbers with the mechanic.`,
    n13: (s) => `${first(s)}, your weekly gate is at ${P.pct(s.gatePct)}. ${Math.max(1, Math.round((1 - s.gatePct) * 6))} new customers unlock it${nextShop(s) ? `. ${nextShop(s)} is on your plan today` : ''}.`,
    x1: (s) => `${first(s)}, ${(s.quality || {}).shortVisits || 2} visits today were shorter than the minimum. New shops need 20 minutes. Take your time on the next ones.`,
    x5: (s) => `${first(s)}, you haven't checked in for 3 days and there's no leave recorded. Please call me today.`,
    n18: (s) => { const k = (D.complaints || []).find((c) => c.se === s.id && c.status !== 'Resolved'); return `${first(s)}, ${k ? `the ${String(k.type).toLowerCase()} for ${mName(k.mech)}` : 'a customer issue'} has been open for 2+ days. Please call the customer today and close it.`; },
    x6: (s) => `${first(s)}, you've been under 80% of target for 3 weeks. Let's speak today about what's blocking you. I'll call after 5 PM.`,
    x7: (s) => { const lp = lapsing(s); return `${first(s)}, ${lp.length} of your regulars haven't ordered in 2 months${lp[0] ? `, including ${lp[0].name}` : ''}. They're on your plan this week. Please visit them first.`; },
    x4: (s) => `${first(s)}, you're well behind this month's target. Let's speak today. I'll call you after 5 PM.`,
    n2: (s) => `${first(s)}, no visit in the last 2 hours. ${pending(s).length} shops are left on today’s plan${nextShop(s) ? `. ${nextShop(s)} is next` : ''}. Please start your next visit now.`,
    n3: (s) => `${first(s)}, no customer calls in the last 3 hours. Please call 3 regulars from your list before 5 PM.`,
    n5: (s) => `${first(s)}, ${pending(s).length} shops on today’s plan are still to visit. Can you cover them before 6 PM?`,
    n9: (s) => `${first(s)}, a planned call on your list is still not done. Please make it in the next hour and log the outcome.`,
    n16: (s) => `${first(s)}, no order yet today. ${nextShop(s) ? `${nextShop(s)} is your best chance. ` : ''}please close your first order before 4 PM.`,
    n19: (s, n) => `${first(s)}, ${n || 'please push Partnr oil in every order today.'}`,
    n21: (s, n) => `${first(s)}, please reply today: ${n || 'will you finish all your planned visits?'}`,
    n22: (s, n) => `${first(s)}, ${n || 'well done on your numbers this week. Keep it going!'}`,
    n8: (s, n) => `${first(s)}, please call ${nextShop(s) || 'your top inactive customer'} today${n ? `. ${n}` : ' and log the outcome'}.`,
  };
  const draft = (code, s, note) => (DRAFT[code] ? DRAFT[code](s, note) : `${first(s)}, ${note || ''}`).trim();

  /* ---------- Today's log: system nudges (sample, rule-driven), CM nudges, VP ---------- */
  const RESP = ['Acked', 'Started visit', 'Ignored', 'Skipped · Acting on it later', 'Skipped · Wrong timing', 'Acked'];
  function sysLog(H) {
    const rows = [];
    const ho = new Set(H.map((x) => x.id));
    P.ses().forEach((s) => {
      if (off(s)) return;
      const k = hsh(s.id);
      const seq = [['n6', 520, 'Acked', 'Plan opened 08:52']];
      if ((s.att || {}).status === 'late' || (s.att || {}).status === 'nci') seq.push(['n1', 630, (s.att || {}).status === 'nci' ? 'Ignored' : 'Acked', (s.att || {}).status === 'nci' ? null : 'Check-in ' + ((s.att || {}).time || '10:40')]);
      if (k % 3 === 0) seq.push(['n2', 690 + (k % 120), RESP[k % 6], RESP[k % 6] === 'Ignored' ? null : 'Visit started ' + hm(700 + (k % 120) + 20)]);
      if (k % 4 === 1) seq.push(['n3', 720 + (k % 90), 'Acked', 'Call logged ' + hm(750 + (k % 90))]);
      if (k % 5 === 2) seq.push(['n10', 560, 'Read', null]);
      if (k % 7 === 3) seq.push(['n16', 760 + (k % 60), 'Acked', 'Order placed ' + hm(790 + (k % 60))]);
      if (k % 6 === 4) seq.push(['n9', 840 + (k % 50), RESP[(k >> 2) % 6], null]);
      if (s.gate === 'open' && k % 4 === 0) seq.push(['n14', 800 + (k % 100), 'Read', null]);
      seq.forEach(([code, at, resp, res]) => { if (at <= NOW && ruleOn(code)) rows.push({ id: 'S' + code + s.id + at, at, se: s.id, code, by: 'System', resp, res, esc: null }); });
    });
    H.forEach((x) => { const c = CAT[x.code]; if (!c || x.code === 'x4') return;
      rows.push({ id: 'H' + x.id, at: Math.min(NOW - 5, x.sysAt || NOW - 30), se: x.se, code: x.code, by: 'System', resp: x.code === 'n23' ? 'Ignored · 3' : 'Ignored', res: null, esc: (S.skipped[x.id] || S.sent.some((y) => y.hid === x.id)) ? 'Handled by you' : 'Handed to you ' + hm(Math.min(NOW - 2, (x.sysAt || NOW - 30) + 30)) }); });
    void ho;
    // 20 Nov: a parameter set to "After my approval" holds its nudges until the CM approves them
    return rows.map((r) => (r.by === 'System' && !r.esc && ruleMode(r.code) === 'approve' && !S.appr[r.id] ? Object.assign({}, r, { pend: 1 }) : r));
  }
  const vpRun = (fn) => { const f0 = P.S.f; P.S.f = Object.fromEntries(Object.entries(f0 || {}).map(([k, v]) => [k, Array.isArray(v) ? [] : v])); try { return fn(); } finally { P.S.f = f0; } }; /* 8 Dec: the VP pages read the CM's whole team, never the VP's cluster filter */
  P.ng3Today = () => vpRun(() => { const L = sysLog(detect()).filter((r) => !r.pend); const sk = new Set(L.filter((r) => r.id[0] === 'S').map((r) => r.se + '|' + r.code)); return L.filter((r) => r.id[0] !== 'H' || !sk.has(r.se + '|' + r.code)).map((r) => Object.assign({}, r, { l: RN[r.code] || (CAT[r.code] || {}).t || '', fix: !!(CAT[r.code] || {}).fix })); }); /* hand-offs already logged as a system nudge are not counted twice */
  P.ngNeedAll = () => vpRun(() => P.ngNeed()); /* 8 Dec: today's nudge log for the VP Nudges page, so VP and CM counts match */
  const VP = [
    { id: 'VP1', from: 'vp', at: 900, kind: 'M', topic: 'New scheme price live', t: 'New scheme price is live today. Confirm it with every shop first.', to: 'You + all your SEs' },
    { id: 'VP3', from: 'ndh', at: 690, kind: 'H', topic: 'Display kit drive today', t: 'Pitch the new display kit at every Gold shop today.', to: 'You + all your SEs' },
    { id: 'VP4', from: 'vp', at: 600, kind: 'P', topic: 'Best Partnr GMV week', t: 'Best week on Partnr GMV in North. Share one shop story from your team in the Friday review.', to: 'You' },
    { id: 'VP2', from: 'ndh', at: 780, kind: 'C', topic: 'Behind on new customers', t: 'NC1 is behind on new customers this week. Push first-order visits before 4 PM.', to: 'You' },
  ];
  P.ng3Vp = () => VP; /* 8 Dec: leadership messages, so the VP Nudges log shows the same ones */

  /* ---------- Follow-ups due (audit §4) ---------- */
  const fus = () => (P.commitments ? P.commitments() : []).filter((t) => t.open && !S.done[t.id] && (t.overdue || /today|overdue/i.test(String(t.due))) && (!D.seById[t.se] || P.geoOK(D.seById[t.se])));

  /* ---------- Page ---------- */
  S.rules = S.rules || {}; S.appr = S.appr || {}; S.custom = S.custom || [];
  const ruleOn = (c) => !(S.rules[c] && S.rules[c].on === false);
  const ruleMode = (c) => (S.rules[c] && S.rules[c].mode) || 'auto';
  const priTag = (p) => `<span class="ng-pri ${PRI[p][1]}">${PRI[p][0]}</span>`;
  const handled = (x) => S.skipped[x.id] || S.sent.some((y) => y.hid === x.id);
  P.navNudges = () => detect().filter((x) => !handled(x)).length;
  // 24 Nov user: one SE's nudges and messages today, from this log, for the SE profile (CM-35)
  P.ngLogFor = (se) => { const H = detect(); const L = sysLog(H).filter((r) => !r.pend); const mine = S.sent.map((x) => ({ id: x.id, at: x.at, se: x.se, code: x.code, by: 'You', resp: x.resp || 'Sent', res: x.res || null }));
    return L.concat(mine).filter((r) => r.se === se).sort((a, b) => b.at - a.at).map((r) => ({ time: hm(r.at), t: (CAT[r.code] || {}).t || 'Message', pri: (CAT[r.code] || {}).pri || 'N', by: r.by, wa: waSt(r), resp: String(r.resp || '') })); };
  // 24 Nov user ("counts should match"): the SEs handed to the CM, shared with My Team so both show the same people and the same count
  P.ngNeed = () => detect().filter((x) => !handled(x)).map((x) => ({ se: x.se, code: x.code, t: (CAT[x.code] || {}).t || x.code, pri: (CAT[x.code] || {}).pri || 'N', why: (CAT[x.code] || {}).why || '', ev: x.ev || '', msg: draft(x.code, x.s).replace(new RegExp('^' + first(x.s)), '{name}') }));

  function vpStrip() {
    const vs = VP.filter((v) => !S.vpRead[v.id] && v.at <= NOW); if (!vs.length) return '';
    const team = P.ses().filter((x) => !off(x)).length;
    /* 19 Nov user: messages come from the VP of Sales or the VP — photo, name and role first, then topic and message. No seen bar, no "Reply needed". */
    const card = (v) => { const toTeam = /SEs/.test(v.to); const M = D.manager || {};
      const who = v.from === 'ndh' ? [(M.reportsTo || {}).name || 'VP', 'VP'] : [(M.vp || {}).name || 'VP', 'VP of Sales'];
      return `<article class="cc5 ng-vc ng-vc2"><div class="ng-vpw">${P.av(who[0], null, 'md')}<span><b>${esc(who[0])}</b><small>${esc(who[1])} · ${hm(v.at)}</small></span><span class="sp"></span>${priTag(v.kind)}</div>
        <h3 class="ng-vtt">${esc(v.topic || 'Message')}</h3>
        <p class="ng-vtx">${esc(v.t)}</p>
        <div class="ng-vft"><span class="sp"></span>${toTeam ? `<button type="button" class="btn sm" data-act="ng3VpRemind">Remind SEs</button>` : ''}<button type="button" class="btn primary sm" data-act="ng3Vp" data-id="${v.id}">${v.kind === 'M' ? 'Confirm seen' : v.kind === 'P' ? 'Mark read' : 'Acknowledge'}</button></div></article>`; };
    /* 19 Nov user: card layout; more than 2 → carousel, 2 cards at a time */
    if (vs.length <= 2) return `<section class="ng-vp"><div class="ng-lh"><h2>From Leadership</h2><span class="ng-n">${vs.length}</span></div><div class="ng-vg">${vs.map(card).join('')}</div></section>`;
    const i = Math.min(Math.max(0, S.vpi || 0), vs.length - 2);
    const nav = `<span class="sp"></span><span class="ng-vpos num">${i + 1}–${i + 2} of ${vs.length}</span><button type="button" class="ng-vnav" data-act="ng3VpNav" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="Previous">${ic('left', 16)}</button><button type="button" class="ng-vnav" data-act="ng3VpNav" data-d="1" data-max="${vs.length - 2}" ${i >= vs.length - 2 ? 'disabled' : ''} aria-label="Next">${ic('right', 16)}</button>`;
    return `<section class="ng-vp"><div class="ng-lh"><h2>From Leadership</h2><span class="ng-n">${vs.length}</span>${nav}</div><div class="ng-vg">${vs.slice(i, i + 2).map(card).join('')}</div><div class="ng-vdots">${vs.slice(0, vs.length - 1).map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div></section>`;
  }

  function aiLine(H, L) { // 19 Nov comment: the AI summary card was removed from the page (kept here unused)
    const open = H.filter((x) => !handled(x));
    const sysN = L.filter((r) => r.by === 'System').length, fixed = L.filter((r) => r.by === 'System' && r.res).length;
    if (!open.length) return `<div class="ng-ai">${ic('sparkle', 16)}<span><b>No one needs a nudge from you right now.</b> The system sent ${P.num(sysN)} nudges today; ${P.num(fixed)} were resolved without you.</span></div>`;
    const g = {}; open.forEach((x) => { g[x.code] = (g[x.code] || 0) + 1; });
    const top = ORDER.filter((c) => g[c]).sort((x, y) => g[y] - g[x]).slice(0, 2).map((c) => CAT[c].t.toLowerCase()); /* 19 Nov comment: "too much text" — the two biggest reasons only */
    return `<div class="ng-ai">${ic('sparkle', 16)}<span><b>${open.length} SE${open.length === 1 ? '' : 's'} need${open.length === 1 ? 's' : ''} a nudge from you</b>, mostly for ${esc(top.join(' and '))}.</span><button type="button" class="btn xs" data-act="ng3All" data-code="all">Review and nudge all</button></div>`;
  }

  /* 19 Nov user: "too cluttered" → one standard card per reason; compact SE list; one AI line per card; per-SE detail in a side panel */
  const KEY = {
    n4: (x) => `${Math.round(((x.s.act || {}).since || 0) / 6) / 10} h idle`,
    n1: () => 'No check-in',
    n23: () => '3 ignored',
    n11: (x) => { const td = x.s.p.today, e = td.tgt * (D.dayProgress || 0.6); return `${P.pct(e ? td.gmv / e : 0)} of expected`; },
    n17: (x) => { const c = cancels7(x.s); return `${c.length} cancelled · ${P.inr(P.sum(c, 'amount'))}`; },
    x2: (x) => `${P.pct(returns7(x.s).pc)} returns`,
    n13: (x) => `Gate ${P.pct(x.s.gatePct)}`,
    x1: (x) => `${x.s.quality.shortVisits} short visits`,
    x4: (x) => `Month ${P.pct(x.s.pace)}`,
    x5: () => '3 days',
    n18: (x) => { const k = (D.complaints || []).find((c) => c.se === x.se && c.status !== 'Resolved' && c.ageH >= 48); return k ? `${Math.round(k.ageH / 24)} days open` : ''; },
    x6: (x) => `${P.pct(x.s.p.week.gmv / Math.max(1, x.s.p.week.tgt))} this week`,
    x7: (x) => `${lapsing(x.s).length} lapsing`,
  };
  const LINE = { n4: 'System nudged at 2 h idle · no activity since', n1: 'Check-ins closed at 10:30 · reminder sent', n23: 'The SE app flagged 3 ignored reminders', n11: 'Nudged at 1 PM · still under half of expected', n17: 'Each cancellation nudged the SE to call the customer', x2: 'Returns above 10% of orders this week', n13: 'Weekly gate under 60% · missing it forfeits the week', x1: 'Shorter than the minimum for the customer type', x4: 'Also sent to the VP', x5: 'Also sent to the VP', n18: 'Open over 48 hours', x6: 'Under 80% in 3 of the last 4 weeks', x7: 'No order in 60+ days, no visit in 2 weeks' };
  function needs(H) {
    const open = H.filter((x) => !handled(x)); const done = H.filter(handled);
    if (!open.length) return `<section class="ng-need"><div class="ng-lh"><h2>Needs your nudge</h2></div><div class="cc5 ng-empty">${P.empty('Nothing needs you', 'The system is handling today’s nudges. New hand-overs appear here.', 'check')}</div></section>`;
    const sev = (x) => (x.code === 'n4' ? -(x.s.act.since || 0) : x.code === 'n11' ? x.s.p.today.gmv / Math.max(1, x.s.p.today.tgt) : 0);
    const groups = ORDER.map((c) => [c, open.filter((x) => x.code === c).sort((a, b) => sev(a) - sev(b))]).filter(([, xs]) => xs.length);
    const card = ([c, xs]) => { const shown = xs; const lim = 3; /* 3 Dec user: 3 rows in view in each card, 5 in "No work for 4 hours"; more than that → the list scrolls */
      return `<article class="cc5 ng-rc"><div class="ng-rch"><h3>${esc(CAT[c].t)}</h3>${priTag(CAT[c].pri)}</div>
        
        <div class="ng-rlw ${xs.length > lim ? 'ng-more3' : ''}"><div class="ng-rl ${xs.length > lim ? 'ng-rl-sc ng-sc' : ''}" ${xs.length > lim ? `style="max-height:${lim * 48}px"` : ''}>${shown.map((x) => `<${c === 'x5' && xs.length > 1 ? 'div role="button" tabindex="0"' : 'button type="button"'} class="ng-rli${c === 'x5' && xs.length > 1 ? ' ng-rli-c' : ''}" data-act="drawer" data-n="ng3SE" data-hid="${esc(x.id)}">${P.av(x.s.name, x.s.photo, 'sm')}<span class="ng-rln">${esc(x.s.name)}${x.also.length ? '<i class="ng-also" title="Has other open issues"></i>' : ''}</span><span class="ng-rlm">${esc(x.s.store ? (P.storeName ? P.storeName(x.s.store) : x.s.store).replace(/ \\(.*\\)$/, '') : '')}</span><span class="ng-rlk num">${esc((KEY[c] || (() => ''))(x))}</span>${c === 'x5' && xs.length > 1 ? `<button type="button" class="btn xs icon ng-rcall" data-act="modal" data-n="call" data-se="${esc(x.s.id)}" title="Call ${esc(first(x.s))}" aria-label="Call ${esc(x.s.name)}">${ic('phone', 14)}</button></div>` : '</button>'}`).join('')}
</div>${xs.length > lim ? `<span class="ng-sch">${ic('down', 12)}${xs.length - lim} more</span>` : ''}</div>
        <div class="ng-rcf"><span class="sp"></span>
          ${c === 'x5' && xs.length === 1 ? `<button type="button" class="btn sm" data-act="modal" data-n="call" data-se="${esc(xs[0].s.id)}">${ic('phone', 14)}Call ${esc(first(xs[0].s))}</button>` /* 24 Dec Figma: several absent SEs → Nudge all in the footer, call from each row */ /* 22 Dec user: several people → no single-name button; each row has its own call */ /* 24 Nov user: absence of 3+ days is a call (then escalation), not a bulk nudge */ : `<button type="button" class="btn sm" data-act="${xs.length > 1 ? 'ng3All' : 'ng3Send1'}" data-code="${c}" data-hid="${esc(xs[0].id)}">${ic('send')}${xs.length > 1 ? 'Nudge all' : 'Nudge'}</button>`}</div></article>`; };
    // 19 Nov user: "too big" → show the 4 most urgent reasons (catalogue order = urgency); the rest behind SHOW ALL
    const all = !!S.allG, shown = all ? groups : groups.slice(0, 6), more = groups.length - 6; /* 3 Dec user: six reasons in view */
    return `<section class="ng-need"><div class="ng-lh"><h2>Needs your nudge</h2><span class="ng-n">${open.length}</span><span class="sp"></span>${done.length ? `<span class="ng-donel">${ic('check', 13)}${done.length} handled by you</span>` : ''}${more > 0 ? `<button type="button" class="cc-va ng-allg" data-act="ng3AllG">${all ? 'Show fewer' : `Show all`}</button>` : ''}</div>
      <div class="ng-rg">${shown.map(card).join('')}</div></section>`; /* 19 Nov comment: the "N more reasons" line is removed; SHOW ALL in the header opens them */
  }
  P.A.ng3AllG = () => { S.allG = !S.allG; };
  P.A.ng3Exp = (d) => { (S.exp = S.exp || {})[d.c] = !(S.exp || {})[d.c]; };
  /* 19 Nov user: SE nudge panel redesigned — who · why you're seeing this (what the system already did) · today so far · the message (editable here) · send in one step */
  P.drawers.ng3SE = (d) => {
    const x = detect().find((y) => y.id === d.hid); if (!x) return { title: 'Nudge', body: P.empty('Already handled', 'This issue is resolved or handled.', 'check') };
    const s = x.s, c = CAT[x.code], td = (s.p || {}).today || {}, a = s.att || {}, act = s.act || {};
    const pl = ((D.beats[s.id] || {}).visits || []), vDone = pl.filter((v) => v.status === 'done').length;
    const sysAt = Math.min(NOW - 5, x.sysAt || NOW - 30), hoAt = Math.min(NOW - 2, sysAt + 30);
    const steps = [];
    if (x.code === 'n4') steps.push([NOW - (act.since || 0), 'Last visit, call or order']);
    if (x.code === 'n1') steps.push([600, 'Check-in window opened']);
    steps.push([sysAt, 'System nudged ' + first(s) + ' on the SE app'], [Math.min(NOW - 3, sysAt + 15), x.code === 'n23' ? 'Reminders not opened' : 'No response, no change'], [hoAt, 'Handed to you']);
    const st = (l, v, sub) => `<div class="ng-ps"><span>${l}</span><b class="num">${v}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
    const msg = (S.dmsg && S.dmsg[x.id] != null) ? S.dmsg[x.id] : draft(x.code, s);
    return { title: 'Nudge ' + first(s), sub: `${c.t} · ${PRI[c.pri][0]}`, wide: false,
      body: `<div class="ng-p">
        <div class="ng-pwho">${P.av(s.name, s.photo, 'md')}<div><b>${esc(s.name)}</b><span>${esc(P.storeName ? P.storeName(s.store) : s.store)} · ${esc(s.cohort)} cohort</span><span>${a.time ? `Checked in ${esc(a.time)}` : 'Not checked in'}${act.status ? ` · now ${esc(act.status === 'idle' || act.status === 'offline' ? 'inactive' : act.status)}` : ''}</span></div><a class="cc-va" href="#/team/${s.id}">Profile</a></div>
        <section class="ng-pb"><div class="ng-pl">Why you’re seeing this</div>
          <div class="ng-pwhy"><div class="ng-pwh"><b>${esc(c.t)}</b>${priTag(c.pri)}</div><p>${esc(x.ev)}</p></div>
          <ol class="ng-tl">${steps.sort((p, q) => p[0] - q[0]).map(([t, l], i, arr) => `<li class="${i === arr.length - 1 ? 'now' : ''}"><span class="num">${hm(t)}</span>${esc(l)}</li>`).join('')}</ol></section>
        <section class="ng-pb"><div class="ng-pl">Today so far</div><div class="ng-pg">
          ${st('Visits', `${vDone}<small>/ ${pl.length}</small>`)}${st('Calls', P.num(td.calls || 0))}${st('Orders', P.num(td.orders || 0))}${st('Sales', P.inr(td.gmv || 0), `of ${P.inr(td.tgt || 0)}`)}</div>
          ${x.also.length ? `<div class="ng-palso">${ic('alert', 13)}Also open: ${x.also.map((y) => esc(CAT[y.code].t)).join(' · ')}</div>` : ''}</section>
        <section class="ng-pb"><div class="ng-pl">Message <span>AI-written · edit before sending</span></div>
          <textarea class="inp ng-pmsg" rows="5" data-in="ng3Dm" data-id="${esc(x.id)}">${esc(msg)}</textarea>
          <div class="ng-pnote">${ic('send', 13)}Sent in the SE app · recorded in the nudge log · tracked until ${esc(c.fix || 'resolved')}</div></section></div>`,
      foot: `<button class="btn" data-act="modal" data-n="ng3Skip" data-hid="${esc(x.id)}">Skip</button><button class="btn" data-act="call" data-se="${s.id}">${P.ic('phone')}Call</button><span class="sp"></span><button class="btn primary" data-act="ng3SendNow" data-hid="${esc(x.id)}">${P.ic('send')}Send on WhatsApp</button>` };
  };
  P.I.ng3Dm = (v, el) => { (S.dmsg = S.dmsg || {})[el.dataset.id] = v; return false; };
  P.A.ng3SendNow = (d) => { const x = detect().find((y) => y.id === d.hid); if (!x) return; const orig = draft(x.code, x.s); const txt = (S.dmsg && S.dmsg[x.id] != null) ? S.dmsg[x.id] : orig;
    if (!String(txt).trim()) { P.toast('Add a message first', { err: 1 }); return false; }
    S.sent.unshift({ id: 'CM' + Date.now() + x.se, at: P.clock ? toM(P.clock()) : NOW, se: x.se, code: x.code, text: txt, edited: txt !== orig, hid: x.id, resp: 'Sent', exp: '4' });
    if (P.sendNudge) P.sendNudge({ text: txt, ses: [x.se], pri: CAT[x.code].pri === 'C' ? 'High' : 'Medium' });
    P.S.drawer = null; P.toast(`Sent to ${x.s.name} in the SE app · tracking until ${CAT[x.code].fix || 'resolved'}`); };


  function followups() {
    const F = fus(); const show = F; /* 19 Nov user: no View all — the list scrolls inside the card */
    return `<section class="card ng-sec ng-fu"><div class="ng-h"><h3>Follow-ups due</h3><span class="ng-n">${F.length}</span></div><div class="ng-ful ${F.length > 4 ? 'ng-sc' : ''}">
      ${show.length ? show.map((t) => `<div class="ng-fr"><span class="ng-dot ${t.overdue ? 'od' : ''}"></span><div class="ng-ft"><span class="ng-ftt"><b>${esc(t.title)}</b>${t.overdue ? '<span class="ng-st neg"><i></i>Overdue</span>' : '<span class="ng-st warn"><i></i>Due today</span>'}</span><small>${t.se ? esc((D.seById[t.se] || {}).name || '') + ' · ' : ''}${esc(t.srcL)}</small></div>
        <button type="button" class="btn sm" data-act="ng3Remind" data-se="${esc(t.se || '')}" data-t="${esc(t.title)}">${ic('send')}Send reminder</button></div>`) /* 24 Nov user: no Mark done, the SE closes their own follow-up */.join('') : `<p class="ng-none">Nothing due today.</p>`}</div></section>`;
  }

  const respTag = (t) => { const v = String(t || '');
    const [lab, tone, sub] = /^Ignored/.test(v) ? ['Ignored', 'neg', ''] /* 19 Nov comment: "3 in a row" removed */ : /^Skipped/.test(v) ? ['Skipped', 'warn', v.split('·')[1] ? v.split('·')[1].trim() : ''] : /Started|Acked|Replied/.test(v) ? [v.replace('Acked', 'Acknowledged'), 'pos', ''] : /Read/.test(v) ? ['Read', 'info', ''] : [v || 'Sent', 'mute', ''];
    return `<span class="ng-st ${tone}"><i></i>${esc(lab)}</span>${sub ? `<small class="ng-sts">${esc(sub)}</small>` : ''}`; };
  const waSt = (r) => { const x = String(r.resp || ''); if (x && !/Ignored|^Sent/i.test(x)) return 'Read'; if (hsh(String(r.id || r.se) + 'wa') % 23 === 0) return 'Failed · sent as SMS'; if (/Ignored/i.test(x)) return 'Delivered'; return /Sent/i.test(x) ? 'Sent' : 'Delivered'; };
  function activity(L, R) {
    const mine = S.sent.map((x) => ({ id: x.id, at: x.at, se: x.se, code: x.code, by: 'You', resp: x.resp || 'Sent', res: x.res || null, esc: null, text: x.text, edited: x.edited, pri: x.pri }));
    const vp = VP.filter((v) => v.at <= NOW).map((v) => ({ id: v.id, at: v.at, se: null, code: v.kind === 'M' ? 'vpM' : 'vpC', by: 'VP Sales', resp: S.vpRead[v.id] ? 'Acked by you' : 'New', res: null, esc: null, text: v.t, pri: v.kind }));
    const wse = (r) => r.by === 'System' && (CAT[r.code] || {}).fix && !r.res && !r.esc; // 20 Nov: action nudge not fixed yet, still inside its window
    let rows = L.concat(mine).sort((a, b) => b.at - a.at); void vp; // 19 Nov user: VP messages to the CM stay in their cards, not in the SE nudge log
    const counts = { all: rows.length, ho: rows.filter((r) => /Handed/.test(r.esc || '')).length, ig: rows.filter((r) => /Ignored/.test(r.resp)).length, fix: rows.filter((r) => r.by === 'System' && r.res).length, wse: rows.filter(wse).length, crit: rows.filter((r) => (CAT[r.code] || {}).pri === 'C' || r.pri === 'M' || r.pri === 'C').length };
    const f = R.q.nf || 'all', by = R.q.nb || 'all';
    if (f === 'ho') rows = rows.filter((r) => /Handed/.test(r.esc || '')); if (f === 'ig') rows = rows.filter((r) => /Ignored/.test(r.resp)); if (f === 'fix') rows = rows.filter((r) => r.by === 'System' && r.res); if (f === 'wse') rows = rows.filter(wse); if (f === 'crit') rows = rows.filter((r) => (CAT[r.code] || {}).pri === 'C' || r.pri === 'M' || r.pri === 'C');
    if (by !== 'all') rows = rows.filter((r) => r.by === by);
    const show = P.ddF ? P.ddF('ng3nf', 'Show', [['all', 'All nudges', counts.all], ['fix', 'Fixed by the SE', counts.fix], ['wse', 'Still with the SE', counts.wse], ['ho', 'Escalated to you', counts.ho], ['ig', 'Ignored', counts.ig], ['crit', 'Critical', counts.crit]], f, 'ng3Nf', { on: f !== 'all' }) : '';
    const sentBy = P.ddF ? P.ddF('ng3nb', 'Sent by', [['all', 'Anyone'], ['System', 'System'], ['You', 'You']], by, 'ng3Nb', { on: by !== 'all' }) : '';
    const name = (r) => (r.code === 'vpM' ? 'VP message (Mandate)' : r.code === 'vpC' ? 'VP message' : (CAT[r.code] || {}).t || r.code);
    const pri = (r) => (r.pri || (CAT[r.code] || {}).pri || 'N');
    // 19 Nov user: the Issue column is a status, not an action — tag + the evidence as plain muted text
    const out = (r) => (r.res ? `<span class="ng-st pos"><i></i>Resolved</span>` : r.by === 'You' ? `<span class="ng-st mute"><i></i>Open</span><small class="ng-sts">Closes when ${esc((CAT[r.code] || {}).fix || 'acted on')}</small>` : /Ignored/.test(r.resp) ? '<span class="ng-st neg"><i></i>Unresolved</span>' : '<span class="muted">—</span>');
    const cols = [
      { k: 'at', l: 'Time', v: (r) => r.at, r: (r) => `<span class="num">${hm(r.at)}</span>` },
      { k: 'se', l: 'SE', v: (r) => (r.se ? D.seById[r.se].name : 'You'), r: (r) => (r.se ? `<span class="ng-who sm">${P.av(D.seById[r.se].name, D.seById[r.se].photo, 'xs')}<b>${esc(D.seById[r.se].name)}</b></span>` : '<span class="muted">You</span>') },
      { k: 'n', l: 'Nudge', v: name, r: (r) => `<b${r.text ? ` title="${esc(r.text)}"` : ''}>${esc(name(r))}</b>`, cls: 'wrap' }, /* 19 Nov comment: no sub-text under the nudge name (message text on hover) */
      { k: 'p', l: 'Priority', v: (r) => 'MCHNP'.indexOf(pri(r)), r: (r) => priTag(pri(r)) },
      { k: 'by', l: 'Sent by', v: (r) => r.by, r: (r) => esc(r.by), tip: 'System = sent by the SE app by itself' },
      // 3 Dec user: no WhatsApp column; nudges stay inside the platform, so the log only knows that a nudge was sent and what the SE did with it
      { k: 'resp', l: 'SE response', v: (r) => r.resp, r: (r) => respTag(r.resp) }, // 19 Nov user: SE response as soft status pills with dots (§6.18 / §6.26)
      { k: 'out', l: 'Issue', v: (r) => (r.res ? 1 : 0), r: out },
      { k: 'esc', l: 'Escalation', v: (r) => r.esc || '', r: (r) => (r.esc ? `<span class="${/Handed to you/.test(r.esc) ? 'ng-ho' : 'muted'}">${esc(String(r.esc).replace(/^Handed to you /, 'To you, '))}</span>` : '<span class="muted">—</span>') },
      { k: 'a', l: '', nosort: 1, cls: 'ng-stk', r: (r) => (r.se && /Ignored|Sent/.test(r.resp) && !r.res ? `<button type="button" class="btn xs" data-act="ng3Resend" data-se="${r.se}" data-code="${r.code}">Resend</button>` : '') },
    ];
    return `<section class="ng-log" id="ng-log"><div class="ng-lh"><h2>Nudge Log</h2><span class="sp"></span>${show}${sentBy}</div>
      ${P.table({ id: 'ng3-log', rows, cols, noun: 'nudges', pageSize: 12, noCols: 1, export: false })}</section>`;
  }

  /* 19 Nov user: KPI row — total → handled by the system → escalated to you → ignored. Counts match the sections and the log. */
  /* 19 Nov user: "What happened to today's nudges" — one bar splitting today's nudges by outcome (fixed · acting · read · put off · ignored · waiting) */
  /* 19 Nov user: Nudge Outcomes Today — three parts only (fixed · read, not fixed · ignored) in the progress-bar blues; clicking a part lists those nudges */
  /* 22 Dec user: outcomes by what the SE did with the nudge, not by a fix we can't attribute. */
  const outK = (r) => (r.by === 'System' && !(CAT[r.code] || {}).fix ? 'info' : r.res || /Started|Replied|Acting|Called|Order/i.test(r.resp || '') ? 'fix' : /Ignored|^Sent/i.test(r.resp || '') ? 'ign' : 'read');
  const OUTL = { fix: ['Opened and acted on', 'The SE opened it and did something: started a visit, called, replied or placed an order'], read: ['Opened only', 'The SE opened or acknowledged it, no action yet'], ign: ['Not opened', 'Delivered but not opened, or ignored'], info: ['Info only', 'Shared information, nothing to act on'] };
  const OUTT = { fix: ['Fixed nudges', 'resolved after the nudge'], read: ['Seen but not fixed', 'the SE saw it, the issue is still open'], ign: ['Ignored Nudges', 'no response from the SE'], info: ['Information Nudges', 'shared information, nothing to fix'] };
  function outcomes(H, L) {
    const rows = L.filter((r) => (r.by === 'System' || r.by === 'You') && !r.pend); const n = rows.length; if (!n) return '';
    const c = { fix: 0, read: 0, ign: 0, info: 0 }; rows.forEach((r) => { c[outK(r)]++; });
    const seg = ['fix', 'read', 'ign', 'info'].filter((x) => c[x]);
    return `<section class="cc5 ng-out"><div class="ng-oh"><h3>Nudge Outcomes Today</h3></div>
      <div class="ng-ob">${seg.map((x) => `<button type="button" class="o-${x}" style="flex:${c[x]}" data-act="modal" data-n="ng3Out" data-k="${x}" aria-label="${P.num(c[x])} ${OUTL[x][0].toLowerCase()}"><span class="ng-tt" role="tooltip"><b>${P.num(c[x])} ${OUTL[x][0].toLowerCase()}</b><span>${Math.round(c[x] / n * 100)}% of ${P.num(n)} nudges today</span><small>${OUTL[x][1]}</small></span></button>`).join('')}</div>
      <div class="ng-ol">${seg.map((x) => `<button type="button" data-act="modal" data-n="ng3Out" data-k="${x}"><i class="o-${x}"></i><span class="ng-olt">${OUTL[x][0]}</span><b>${P.num(c[x])}</b></button>`).join('')}</div></section>`;
  }
  P.modals.ng3Out = (m) => {
    const H = detect(), L = sysLog(H); const mine = S.sent.map((x) => ({ id: x.id, at: x.at, se: x.se, code: x.code, by: 'You', resp: x.resp || 'Sent', res: x.res || null }));
    const rows = L.filter((r) => r.by === 'System' && !r.pend).concat(mine).filter((r) => outK(r) === m.k && r.se).sort((a, b) => b.at - a.at);
    const ign = m.k === 'ign';
    const tr = (r) => { const s = D.seById[r.se]; return `<tr><td class="num">${hm(r.at)}</td><td><span class="ng-who sm">${P.av(s.name, s.photo, 'xs')}<b>${esc(s.name)}</b></span></td><td>${esc((CAT[r.code] || {}).t || r.code)}</td><td>${esc(r.by === 'System' ? 'System' : r.by)}</td><td>${r.res ? esc(r.res) : esc(String(r.resp || '').replace('Acked', 'Acknowledged').replace(/\s*·.*$/, ''))}</td>${m.k !== 'fix' && m.k !== 'info' ? `<td class="num"><button type="button" class="btn xs" data-act="ng3Resend" data-se="${r.se}" data-code="${r.code}">Send reminder</button></td>` : ''}</tr>`; };
    const nS = new Set(rows.map((r) => r.se)).size;
    return { title: OUTT[m.k][0], sub: `${P.num(rows.length)} nudge${rows.length === 1 ? '' : 's'} today · ${OUTT[m.k][1]}`, wide: true,
      body: `<div class="tbl-wrap ng-otbl"><table class="t"><thead><tr><th>Time</th><th>SE</th><th>Nudge</th><th>Sent by</th><th>${m.k === 'fix' ? 'Fixed by' : 'Response'}</th>${m.k !== 'fix' && m.k !== 'info' ? '<th></th>' : ''}</tr></thead><tbody>${rows.map(tr).join('')}</tbody></table></div>`,
      foot: m.k !== 'fix' && m.k !== 'info' && rows.length ? `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Close</button><button class="btn primary" data-act="ng3RemindOut" data-k="${m.k}">${P.ic('send')}${ign ? 'Remind' : 'Follow up with'} ${P.num(nS)} SE${nS === 1 ? '' : 's'}</button>` : `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Close</button>` };
  };
  P.A.ng3RemindOut = (d) => { const H = detect(); const L = sysLog(H); const seen = {}; const list = L.filter((r) => r.by === 'System' && !r.pend && outK(r) === d.k && r.se).filter((r) => (seen[r.se] ? 0 : (seen[r.se] = 1))).map((r) => ({ se: r.se, code: r.code, why: (CAT[r.code] || {}).t || '' }));
    nudgeAll(list, d.k === 'ign' ? 'You have nudges you haven’t opened today. Please open the SE app and act on them now.' : 'You saw my earlier nudge but it isn’t done yet. Please finish it in the next hour and reply here when it’s done.'); };
  P.A.ng3RemindIgn = () => { const H = detect(); const ids = [...new Set(sysLog(H).filter((r) => r.by === 'System' && outK(r) === 'ign' && r.se).map((r) => r.se))]; nudgeAll(ids.map((id) => ({ se: id, why: 'Ignored a nudge today' })), 'You have nudges you haven’t opened today. Please open the SE app and act on them now.'); };
  /* 20 Nov user: "if 131 were sent automatically, why are they escalated?" — the row is now one funnel on one base.
     Every automatic nudge that asks for an action ends in exactly one place: fixed by the SE · still with the SE · escalated to you.
     Information-only nudges (special offer, gate unlocked) need no action and are counted apart. */
  function kpis(H, L) {
    /* 22 Dec user: fix rate, sales after a nudge and time to fix can't be measured reliably. The row now shows volume,
       reach, repeat nudging and what needs the CM; what SEs did with nudges is in Nudge Outcomes Today below. */
    const sys = L.filter((r) => r.by === 'System' && !r.pend), mine = S.sent;
    const all = sys.concat(mine), act = sys.filter((r) => (CAT[r.code] || {}).fix), escd = act.filter((r) => r.esc);
    const open = H.filter((x) => !handled(x)), crit = open.filter((x) => CAT[x.code].pri === 'C').length;
    const per = {}; act.concat(mine).forEach((r) => { if (r.se) per[r.se] = (per[r.se] || 0) + 1; }); // info-only notes (plan changed) go to everyone, so reach counts nudges that ask for action
    const team = P.ses().filter((s) => !off(s)).length, reached = Object.keys(per).length, rep = Object.values(per).filter((v) => v >= 3).length;
    const pl = (n, w) => `${P.num(n)} ${w}${n === 1 ? '' : 's'}`;
    return `<div class="c5-row ng-kpis">
      ${P.kpiCard({ l: 'Nudges sent today', icon: 'send', v: P.num(all.length), t: 'Every nudge sent to your SEs today, automatic and your own', href: P.href({ nf: null, nb: null }) + '#ng-log',
        ai: `<b>${P.num(all.length)}</b> nudges went out today: <b>${P.num(sys.length)}</b> automatic and <b>${P.num(mine.length)}</b> sent by you.` })}
      ${P.kpiCard({ l: 'SEs nudged', icon: 'users', v: `${P.num(reached)}<small>/ ${P.num(team)}</small>`, t: 'SEs working today who got at least one nudge asking them to act. Info-only notes are not counted', href: P.href({ nf: null, nb: null }) + '#ng-log',
        ai: `<b>${P.num(reached)}</b> of <b>${P.num(team)}</b> SEs working today got at least one nudge.` })}
      ${P.kpiCard({ l: 'Nudged 3+ times', icon: 'refresh', v: pl(rep, 'SE'), t: 'SEs who got three or more nudges asking them to act today. Worth a call instead of another nudge', href: P.href({ nf: null, nb: null }) + '#ng-log',
        ai: `<b>${pl(rep, 'SE')}</b> got three or more nudges today. A call may work better than another nudge.` })}
      ${P.kpiCard({ l: 'Waiting for you', icon: 'alert', tone: crit ? 'crit' : '', v: P.num(open.length), t: 'The automatic nudge didn’t fix it in time, so it is waiting for you', href: P.href({ nf: 'ho', nb: null }) + '#ng-log',
        ai: `<b>${P.num(escd.length)}</b> action nudges didn’t lead to a fix in time and were handed to you. <b>${P.num(open.length)}</b> are still waiting${crit ? `, <b>${crit}</b> critical` : ''}.` })}
    </div>`;
  }

  P.C.ng3Nf = (v) => { P.go(P.href({ nf: v === 'all' ? null : v })); return false; };
  P.C.ng3Nb = (v) => { P.go(P.href({ nb: v === 'all' ? null : v })); return false; };

  /* ---------- 20 Nov user: Rules & Parameters — what each nudge watches, its threshold, whether the system sends it or
     waits for the CM's approval, and what happens if it isn't fixed. The CM can add a parameter of their own. ---------- */
  const RD = {
    n1: ['No check-in by', '10:30', '', 'time'], n2: ['No visit for', 120, 'min'], n3: ['No calls for', 180, 'min'], n4: ['No visit, call or order for', 240, 'min'],
    n5: ['Shops left on the plan at', '16:00', '', 'time'], n6: ['The beat plan changes'], n8: ['A high-value customer call is due'], n9: ['Planned call not done within', 60, 'min'],
    n10: ['A special offer goes live'], n11: ['Sales under', 50, '% of expected by 1 PM'], n13: ['Weekly gate under', 60, '% with 2 days left'], n14: ['Weekly gate unlocked'],
    n16: ['No order by', '14:00', '', 'time'], n17: ['Cancelled orders in 7 days, at least', 3, '(₹20K+)'], n18: ['Order issue open for', 48, 'hours'],
    n23: ['High-priority nudges ignored, at least', 3, 'in a day'], x1: ['Short visits in a day, at least', 6, ''], x2: ['Returns above', 10, '% of orders (7 days)'],
    x5: ['Absent without leave for', 3, 'working days'], x6: ['Under 80% of target in', 3, 'of the last 4 weeks'], x7: ['Regulars with no order for', 60, 'days'], x4: ['Month pace after the 15th under', 25, '%'],
  };
  const MET = [['visits', 'Visits done today', 'visits', 'below', 8], ['calls', 'Customer calls today', 'calls', 'below', 5], ['orders', 'Orders today', 'orders', 'below', 3], ['sales', 'Sales vs expected by now', '%', 'below', 70],
    ['partnr', 'Partnr GMV vs expected by now', '%', 'below', 80], ['newc', 'New customers this week', 'customers', 'below', 2], ['idle', 'Time without any activity', 'min', 'above', 90], ['lapse', 'Days since a regular last ordered', 'days', 'above', 45]];
  const metL = (k) => MET.find((m) => m[0] === k) || MET[0];
  // 20 Nov user: "not structured, inconsistent spacing and text" → one table per group with fixed columns:
  // Parameter (name + one muted line) · Trigger (one value field + unit) · How it's sent (dropdown) · If not fixed · Priority · On
  const RN = { n2: 'No visit', n3: 'No customer calls', n4: 'No activity at all', n5: 'Shops left on the plan', x1: 'Short visits', x5: 'Absent without leave', n23: 'Reminders not opened', x6: 'Consistently behind target', x4: 'Far behind month target', n17: 'Repeated cancellations', n18: 'Order needs your help', x2: 'High returns', x7: 'Customers lapsing', n11: 'Behind today’s target', n13: 'Incentive gate still locked', n16: 'No order yet', n9: 'Planned call not done', n1: 'Check-in not done' };
  const RT = { n1: ['By', '10:30', '', 'time'], n2: ['For', 120, 'min'], n3: ['For', 180, 'min'], n4: ['For', 240, 'min'], n5: ['Still left at', '16:00', '', 'time'], n6: ['When the plan changes'], n8: ['When a key call is due'],
    n9: ['Not done in', 60, 'min'], n10: ['When an offer goes live'], n11: ['Under', 50, '% of expected by 1 PM'], n13: ['Under', 60, '% with 2 days left'], n14: ['When the gate unlocks'], n16: ['None by', '14:00', '', 'time'],
    n17: ['At least', 3, 'in 7 days (₹20K+)'], n18: ['Open for', 48, 'hours'], n23: ['At least', 3, 'ignored in a day'], x1: ['At least', 6, 'in a day'], x2: ['Above', 10, '% of orders in 7 days'], x5: ['For', 3, 'working days'],
    x6: ['Under 80% in', 3, 'of the last 4 weeks'], x7: ['No order for', 60, 'days'], x4: ['Under', 25, '% of pace after the 15th'] };
  // 20 Nov user: trigger and threshold in separate columns; values are shown as set (no inline editing);
  // each row has an edit icon, sticky on the right when the table scrolls sideways
  const RT2 = { n1: ['No check-in by', '10:30', ''], n2: ['No visit for', 120, 'min'], n3: ['No customer call for', 180, 'min'], n4: ['No visit, call or order for', 240, 'min'], n5: ['Shops still left on the plan at', '16:00', ''],
    n6: ['The beat plan changes'], n8: ['A key customer call is due'], n9: ['Planned call not done within', 60, 'min'], n10: ['A special offer goes live'], n11: ['Sales by 1 PM under', 50, '% of expected'],
    n13: ['Weekly gate, 2 days left, under', 60, '%'], n14: ['The weekly gate unlocks'], n16: ['No order by', '14:00', ''], n17: ['Cancelled orders (₹20K+) in 7 days', 3, 'or more'], n18: ['Order issue open for', 48, 'hours'],
    n23: ['High-priority nudges ignored in a day', 3, 'or more'], x1: ['Short visits in a day', 6, 'or more'], x2: ['Returns in the last 7 days above', 10, '% of orders'], x5: ['Absent without leave for', 3, 'working days'],
    x6: ['Weeks under 80% of target, last 4', 3, 'or more'], x7: ['Regulars with no order for', 60, 'days'], x4: ['Month pace after the 15th under', 25, '%'] };
  const HOL = { cm: 'Handed to you', se: 'Stays with the SE' };
  // 24 Nov user: some rules are central (company-wide, shown read-only in Settings › Rules & alerts), the rest the CM sets for their own SEs.
  // Central values come from the same config Settings shows, so the two pages always agree.
  const cfgN = (k, d) => { const v = P.cfg ? P.cfg(k) : null; return v == null || v === '' ? d : v; };
  const addMin = (t, m) => { const [h, mm] = String(t).split(':').map(Number); const x = h * 60 + (mm || 0) + (+m || 0); return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
  const CENTRAL = { n1: () => addMin(cfgN('reporting_time', '10:15'), cfgN('late_grace_min', 15)), n2: () => Math.round(+cfgN('idle_sys_h', 2) * 60), n4: () => Math.round(+cfgN('idle_cm_h', 4) * 60),
    n16: () => cfgN('zero_orders_after', '14:00'), n17: () => +cfgN('esc_cancel_n', 5), x6: () => +cfgN('pip_flag_wk', 2), x7: () => +cfgN('inactive_days', 60), x2: () => Math.round(+cfgN('high_returns_se', 0.1) * 100),
    n18: () => +cfgN('complaint_open_h', 48), x5: () => 3, x4: () => 25, x1: () => 6, n13: () => 60 };
  RT2.n17 = ['Cancelled orders in 7 days', 5, 'or more']; RT2.x6 = ['Weeks in a row under 80% of target', 2, 'or more'];
  // 24 Nov user: each parameter carries its WhatsApp message (AI-filled per SE); the table and the edit window show it for a sample SE
  const sampleSE = () => P.ses().find((x) => !off(x) && (x.att || {}).status === 'in') || D.ses[0];
  const msgOf = (id) => { const r = S.rules[id] || {}; const s0 = sampleSE(); if (r.msg) return r.msg.replace(/\{name\}/g, first(s0)); if (/^c:/.test(id)) { const c = S.custom.find((x) => 'c:' + x.id === id) || {}; return String(c.msg || '').replace(/\{name\}/g, first(s0)); } return DRAFT[id] ? draft(id, s0) : ''; };
  const ruleOf = (id) => { const r = S.rules[id] || {};
    if (/^c:/.test(id)) { const c = S.custom.find((x) => 'c:' + x.id === id) || {}; const m = metL(c.metric); return { name: c.t, sub: 'Added by you · checked ' + ckL(c.at), trig: `${m[1]} ${c.op === 'below' ? 'under' : 'over'}`, val: r.val != null ? r.val : c.val, unit: m[2], esc: false, ho: r.ho || c.ho || 'cm', pri: r.pri || c.pri, custom: c }; }
    const k = CAT[id], d = RT2[id].slice(); const esc2 = k.own === 'Escalation'; const cen = !!CENTRAL[id]; if (cen) { d[1] = CENTRAL[id](); }
    return { name: RN[id] || k.t, sub: k.fix ? 'Fixed when ' + k.fix : 'Information only, nothing to fix', trig: d[0], val: d[1] == null ? null : (!cen && r.val != null) ? r.val : d[1], def: d[1], unit: d[2] || '', esc: esc2, central: cen, ho: esc2 ? 'nh' : r.ho || (k.own === 'SYS→CM' ? 'cm' : 'se'), pri: r.pri || k.pri }; };
  P.ng3Rules = () => vpRun(() => { const f = first(sampleSE()); return Object.keys(RT2).map((id) => Object.assign({ id, msg: msgOf(id).replace(new RegExp('\\b' + f + '\\b', 'g'), '{name}'), info: !CAT[id].fix }, ruleOf(id))); }); /* 8 Dec: the VP Rules tab lists the same rules, names and priorities */
  function rulesTab() {
    const grps = [...new Set(Object.keys(RT2).map((c) => CAT[c].grp))];
    const row = (id) => { const R = ruleOf(id); const on = ruleOn(id); const chg = R.def != null && String(R.val) !== String(R.def);
      return `<tr class="${on ? '' : 'off'}"><td><span class="ng-pn" title="${esc(R.sub)}"><b>${esc(R.name)}</b></span></td>
        <td class="ng-tc">${esc(R.trig)}${R.val == null ? '' : ` <b>${esc(R.val)}</b>${R.unit ? ` ${esc(R.unit)}` : ''}`}${chg && !R.central ? '<em>Changed by you</em>' : ''}</td>
        <td class="ng-msgc"><span title="${esc(msgOf(id))}">${esc(msgOf(id))}</span></td>
        <td>${priTag(R.pri)}</td>
        <td class="ng-ho2">${R.ho === 'nh' ? 'You and the VP' : HOL[R.ho]}</td>
        <td>${R.central ? `<span class="ng-cen" title="Set by Partnr for every cluster">${ic('lock', 12)}Central</span>` : '<span class="ng-you">You</span>'}</td>
        <td><span class="ng-ost ${on ? 'on' : ''}">${on ? 'On' : 'Off'}</span></td>
        <td>${R.esc ? '<span class="ng-esc2">Only to you, not the SE</span>' : `<span class="ng-md">${ruleMode(id) === 'approve' ? 'After your approval' : 'Automatically'}</span>`}</td>
        <td class="ng-edc"><button type="button" class="ng-ed" data-act="modal" data-n="ng3Edit" data-c="${id}" title="Edit ${esc(R.name)}" aria-label="Edit ${esc(R.name)}">${ic('edit', 15)}</button>${R.central ? `<button type="button" class="ng-ed ng-del" disabled title="Set by Partnr for every cluster, so it can’t be deleted. You can switch it off." aria-label="${esc(R.name)} can’t be deleted">${ic('trash', 15)}</button>` : `<button type="button" class="ng-ed ng-del" data-act="ng3DelAsk" data-c="${id}" title="Delete ${esc(R.name)}" aria-label="Delete ${esc(R.name)}">${ic('trash', 15)}</button>`}</td></tr>`; };
    const table = (ids) => `<div class="ng-rtw"><table class="ng-rtb"><colgroup><col style="width:16%"><col style="width:15%"><col style="width:20%"><col style="width:9%"><col style="width:11%"><col style="width:8%"><col style="width:7%"><col style="width:13%"><col style="width:96px"></colgroup>
      <thead><tr><th>Parameter</th><th>When it fires</th><th>Message</th><th>Priority</th><th>If not fixed</th><th>Set by</th><th>Status</th><th>How it’s sent</th><th class="ng-edc"><span class="sr">Edit</span></th></tr></thead><tbody>${ids.map(row).join('')}</tbody></table></div>`;
    const nAppr = Object.keys(S.rules).filter((c) => S.rules[c].mode === 'approve').length; const nOff = Object.keys(S.rules).filter((c) => S.rules[c].on === false).length;
    return `<div class="ng-rules">
      ${nAppr || nOff ? `<div class="ng-rtop"><p><b>${nAppr}</b> need your approval · <b>${nOff}</b> switched off</p></div>` : ''}
      ${grps.filter((g) => Object.keys(RT2).some((c) => CAT[c].grp === g && !(S.gone || {})[c])).map((g) => `<div class="ng-rgw"><section class="cc5 ng-rgp"><h3 class="ng-rgh">${esc(g)}</h3>${table(Object.keys(RT2).filter((c) => CAT[c].grp === g && !(S.gone || {})[c]))}</section></div>`).join('')}
      ${S.custom.length ? `<div class="ng-rgw"><section class="cc5 ng-rgp"><h3 class="ng-rgh">Your parameters</h3>${table(S.custom.map((c) => 'c:' + c.id))}</section></div>` : ''}
    </div>`;
  }
  // edit one parameter (two fields per row)
  P.modals.ng3Edit = (m) => { const id = m.c; const R = ruleOf(id); const on = ruleOn(id); const s0 = sampleSE();
    const msgBox = (ro) => `<div class="fld"><label class="lb" for="ne-msg">Message <span class="muted">· preview for ${esc(first(s0))}, AI fills each SE's own figures</span></label>${ro ? `<div class="ng-msgp">${esc(msgOf(id))}</div>` : `<textarea class="inp" id="ne-msg" name="msg" rows="3">${esc(msgOf(id))}</textarea>`}<p class="ng-pvh">${(S.rules[id] || {}).msg ? 'Edited · waiting for Partnr to approve the message' : 'Approved message'}</p></div>`;
    if (0) return { title: esc(R.name), sub: 'Set centrally by Partnr for every cluster',
      body: `<div class="ng-form"><div class="ng-cvl"><div><span>When it fires</span><b>${esc(R.trig)}${R.val == null ? '' : ` ${esc(R.val)}${R.unit ? ' ' + esc(R.unit) : ''}`}</b></div><div><span>If not fixed</span><b>${esc(R.ho === 'nh' ? 'You and the VP' : HOL[R.ho])}</b></div><div><span>Priority</span><b>${esc(({ C: 'Critical', H: 'High', N: 'Normal', P: 'Positive' })[R.pri] || '')}</b></div></div>${msgBox(true)}</div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Close</button>` };
    const sel = (nm, idf, opts, cur, dis) => `<select class="inp" id="${idf}" name="${nm}" ${dis ? 'disabled' : ''}>${opts.map(([v, l]) => `<option value="${v}" ${String(cur) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    const F = (idf, l, inner) => `<div class="fld"><label class="lb" for="${idf}">${l}</label>${inner}</div>`;
    /* 21 Dec user: a rule set centrally shows every setting, switched off; the CM can edit its message only */
    const cen = !!R.central; const lk = cen ? 'disabled' : '';
    return { title: 'Edit ' + esc(R.name), sub: cen ? 'Set centrally by Partnr. You can edit the message only.' : esc(R.trig) + (R.val != null ? ` ${esc(R.val)}${R.unit ? ' ' + esc(R.unit) : ''}` : ''),
      body: `<div class="ng-form">
        <div class="ng-add2">${R.val != null ? F('ne-v', 'Threshold' + (R.unit ? ` (${esc(R.unit)})` : ''), `<input class="inp" id="ne-v" name="val" value="${esc(R.val)}" ${lk} ${/:/.test(String(R.val)) ? 'inputmode="numeric" pattern="[0-2][0-9]:[0-5][0-9]"' : 'type="number" min="0"'}>`) : F('ne-v', 'Threshold', '<input class="inp" id="ne-v" value="None, it fires on the event" disabled>')}
          ${F('ne-o', 'Status', sel('on', 'ne-o', [['1', 'On'], ['0', 'Off']], on ? '1' : '0', R.esc || cen))}</div>
        <div class="ng-add2">${F('ne-m', 'How it’s sent', R.esc ? '<input class="inp" id="ne-m" value="Only to you (escalation)" disabled>' : sel('mode', 'ne-m', [['auto', 'Automatically'], ['approve', 'After my approval']], ruleMode(id), cen))}
          ${F('ne-h', 'If not fixed', R.esc ? '<input class="inp" id="ne-h" value="You and the VP" disabled>' : sel('ho', 'ne-h', [['cm', 'Hand to me'], ['se', 'Leave with the SE']], R.ho, cen))}</div>
        <div class="ng-add2">${F('ne-p', 'Priority', sel('pri', 'ne-p', [['C', 'Critical'], ['H', 'High'], ['N', 'Normal'], ['P', 'Positive']], R.pri, cen))}<div></div></div>${msgBox(false)}</div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="ng3EditGo" data-c="${id}">Save changes</button>` }; };
  P.A.ng3EditGo = (d) => { const v = P.vals('.modal'); const r = (S.rules[d.c] = S.rules[d.c] || {}); const R = ruleOf(d.c); if (R.central) ['val', 'on', 'mode', 'ho', 'pri'].forEach((k) => delete v[k]);
    if (v.val != null && v.val !== '' && R.val != null && !R.central) r.val = v.val; if (v.on != null) r.on = v.on === '1'; if (v.msg != null && v.msg.trim() && v.msg.trim() !== msgOf(d.c)) r.msg = v.msg.trim().replace(new RegExp('^' + first(sampleSE()) + '\\b'), '{name}'); if (v.mode) r.mode = v.mode; if (v.ho) r.ho = v.ho; if (v.pri) r.pri = v.pri;
    P.S.modal = null; P.toast('Saved · applies from the next check'); };
  P.C.ng3RMs = (v, el) => { (S.rules[el.dataset.c] = S.rules[el.dataset.c] || {}).mode = v; P.toast(v === 'approve' ? 'From now on these nudges wait for your approval' : 'The system will send these by itself'); };
  P.A.ng3RM = (d) => { (S.rules[d.c] = S.rules[d.c] || {}).mode = d.v; P.toast(d.v === 'approve' ? 'From now on these nudges wait for your approval' : 'The system will send these by itself'); };
  P.C.ng3RO = (v, el) => { (S.rules[el.dataset.c] = S.rules[el.dataset.c] || {}).on = !!v; P.toast(v ? 'Parameter switched on' : 'Parameter switched off · no nudges for it until you switch it on'); };
  P.C.ng3RV = (v, el) => { (S.rules[el.dataset.c] = S.rules[el.dataset.c] || {}).val = v; P.toast('Saved · applies from the next check'); };
  const ckL = (a) => (a === 'hourly' ? 'every hour' : /^h\d/.test(a || '') ? (a === 'h1' ? 'every hour' : 'every ' + a.slice(1) + ' hours') : 'at ' + a);
  P.modals.ng3Add = () => { const ph = (t) => `<option value="" disabled selected hidden>${t}</option>`;
    return { title: 'Set a new parameter', sub: 'The system watches it for every SE in your team and nudges when it is crossed.',
      body: `<div class="ng-form ng-addf">
        <div class="fld"><label class="lb" for="na-t">Name<span class="ng-req" aria-hidden="true">*</span></label><input class="inp" id="na-t" name="t" placeholder="For example: Fewer than 8 visits by 4 PM"></div>
        <div class="ng-add2"><div class="fld"><label class="lb" for="na-m">Watch<span class="ng-req" aria-hidden="true">*</span></label><select class="inp" id="na-m" name="metric" required>${ph('Select what to watch')}${MET.map((m) => `<option value="${m[0]}">${esc(m[1])}</option>`).join('')}</select></div><div class="fld"><label class="lb" for="na-o">When it is<span class="ng-req" aria-hidden="true">*</span></label><select class="inp" id="na-o" name="op" required>${ph('Select under or over')}<option value="below">Under</option><option value="above">Over</option></select></div></div>
        <div class="ng-add2"><div class="fld"><label class="lb" for="na-v">Value<span class="ng-req" aria-hidden="true">*</span></label><input class="inp" id="na-v" name="val" type="number" min="0" placeholder="For example: 8"></div><div class="fld"><label class="lb" for="na-p">Priority<span class="ng-req" aria-hidden="true">*</span></label><select class="inp" id="na-p" name="pri" required>${ph('Select priority')}<option value="N">Normal</option><option value="H">High</option><option value="C">Critical</option></select></div></div>
        <div class="ng-add2"><div class="fld"><label class="lb" for="na-ck">Check<span class="ng-req" aria-hidden="true">*</span></label><select class="inp" id="na-ck" name="ck" required data-ch="ng3AddCk">${ph('Select how often to check')}<option value="hours">Every few hours</option><option value="time">At a set time</option></select></div><div class="fld ng-ckh" style="display:none"><label class="lb" for="na-hr">Every<span class="ng-req" aria-hidden="true">*</span></label><select class="inp" id="na-hr" name="hrs">${ph('Select hours')}${[1, 2, 3, 4, 6].map((h) => `<option value="${h}">${h} hour${h === 1 ? '' : 's'}</option>`).join('')}</select></div><div class="fld ng-ckt" style="display:none"><label class="lb" for="na-tm">At<span class="ng-req" aria-hidden="true">*</span></label><select class="inp" id="na-tm" name="tm">${ph('Select time')}${['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'].map((t) => `<option>${t}</option>`).join('')}</select></div></div>
        <div class="ng-add2"><div class="fld"><label class="lb" for="na-md">How it’s sent<span class="ng-req" aria-hidden="true">*</span></label><select class="inp" id="na-md" name="mode" required>${ph('Select how it is sent')}<option value="auto">Automatically</option><option value="approve">After my approval</option></select></div><div class="fld"><label class="lb" for="na-h">If not fixed<span class="ng-req" aria-hidden="true">*</span></label><select class="inp" id="na-h" name="ho" required>${ph('Select what happens next')}<option value="cm">Hand to me</option><option value="se">Leave with the SE</option></select></div></div>
        <div class="fld"><label class="lb" for="na-msg">Message to the SE</label><textarea class="inp" id="na-msg" name="msg" rows="3">{name}, you’re behind on this today. Please pick it up in the next hour and reply when it’s done.</textarea></div></div>`,
      foot: '<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="ng3AddGo">Set parameter</button>' }; };
  P.A.ng3AddGo = () => { const v = P.vals('.modal'); if (!String(v.t || '').trim()) { P.toast('Give the parameter a name', { err: 1 }); return false; }
    v.at = v.ck === 'hours' ? (v.hrs ? 'h' + v.hrs : '') : v.ck === 'time' ? (v.tm || '') : '';
    if (!v.metric || !v.op || v.val === '' || v.val == null || !v.at || !v.mode || !v.ho || !v.pri) { P.toast('Fill every field before you set the parameter', { err: 1 }); return false; }
    const id = 'p' + (S.custom.length + 1); S.custom.push({ id, t: v.t.trim(), metric: v.metric, op: v.op, val: v.val, at: v.at, ho: v.ho, pri: v.pri, msg: v.msg || '{name}, please act on this today.', grp: 'Your parameters' });
    S.rules['c:' + id] = { mode: v.mode, on: true }; P.S.modal = null; P.toast('Parameter added · the system checks it ' + ckL(v.at)); };
  P.C.ng3AddCk = (v, el) => { const m = el.closest('.modal') || document; const h = m.querySelector('.ng-ckh'), t = m.querySelector('.ng-ckt'); if (h) h.style.display = v === 'hours' ? '' : 'none'; if (t) t.style.display = v === 'time' ? '' : 'none'; return false; };
  P.A.ng3DelAsk = (d) => { const R = ruleOf(d.c); P.S.modal = { n: 'confirm', title: 'Delete ' + R.name + '?', msg: 'The system stops checking it and no SE gets this nudge again. You can’t undo this.', ok: 'ng3Del', okl: 'Delete parameter', danger: 1, okargs: JSON.stringify({ c: d.c }) }; };
  P.A.ng3Del = (d) => { P.S.modal = null; if (!/^c:/.test(d.c)) { (S.gone = S.gone || {})[d.c] = true; (S.rules[d.c] = S.rules[d.c] || {}).on = false; P.toast('Parameter deleted · the system stops checking it'); return; } const id = String(d.c).replace(/^c:/, ''); S.custom = S.custom.filter((x) => x.id !== id); delete S.rules['c:' + id]; P.toast('Parameter deleted · the system stops checking it'); };
  /* nudges held for approval (parameters set to "After my approval") */
  function approvals(L) {
    const pend = L.filter((r) => r.pend && r.se); if (!pend.length) return '';
    return `<section class="card ng-sec ng-apr"><div class="ng-h"><h3>Waiting for Your Approval</h3><span class="ng-n">${pend.length}</span><span class="sp"></span><button type="button" class="btn sm" data-act="ng3ApprAll">${ic('check', 14)}Approve all ${pend.length}</button></div>
      <div class="ng-ful ${pend.length > 4 ? 'ng-sc' : ''}">${pend.map((r) => { const s2 = D.seById[r.se]; return `<div class="ng-fr"><span class="ng-who sm">${P.av(s2.name, s2.photo, 'xs')}</span><div class="ng-ft"><span class="ng-ftt"><b>${esc(s2.name)}</b>${priTag((CAT[r.code] || {}).pri || 'N')}</span><small>${esc((CAT[r.code] || {}).t || r.code)} · drafted at ${hm(r.at)}</small></div>
        <button type="button" class="btn sm" data-act="ng3ApprX" data-id="${esc(r.id)}">Skip</button><button type="button" class="btn sm" data-act="ng3Appr" data-id="${esc(r.id)}">${ic('send', 14)}Approve</button></div>`; }).join('')}</div></section>`;
  }
  P.A.ng3Appr = (d) => { S.appr[d.id] = 1; P.toast('Approved · sent to the SE'); };
  P.A.ng3ApprX = (d) => { S.appr[d.id] = 1; P.toast('Skipped · recorded in the log'); };
  P.A.ng3ApprAll = () => { const L = sysLog(detect()); let n = 0; L.forEach((r) => { if (r.pend) { S.appr[r.id] = 1; n++; } }); P.toast(`Approved ${n} nudge${n === 1 ? '' : 's'}`); };

  /* ---------- 2 Dec user (CM-58): Escalations tab · open, escalated to VP, resolved. No timers; an overdue case just carries an "Overdue" tag. CM escalates to the VP with a note. ---------- */
  const ESCK = [['Safety', 'An SE reported an unsafe visit to a workshop'], ['Delivery', 'Repeated late deliveries to one dark store'], ['Pricing', 'Customers quoting a lower price than ours'], ['Quality', 'Defective stock reported by three workshops'], ['Suspicious', 'Visits logged very close together, same location'], ['Complaint', 'Customer complaint open for more than 4 days'], ['Delivery', 'Order stuck at the dark store after payment'], ['Pricing', 'Scheme not applied on a large order']];
  const ESCST = { open: ['Open', 'warn'], vp: ['Escalated to VP', 'info'], done: ['Resolved', 'pos'] };
  function escList() {
    if (!S.escs) { const ses = P.ses(); S.escs = ESCK.map((k, i) => { const s = ses[(i * 7 + 3) % Math.max(1, ses.length)]; return { id: 'ES-' + (101 + i), kind: k[0], title: k[1], se: s ? s.id : '', days: [1, 2, 4, 6, 1, 5, 3, 7][i], st: i === 2 ? 'vp' : i === 5 ? 'vp' : i === 7 ? 'done' : 'open', note: i === 2 ? 'Raised with pricing: three stores below our list price this week.' : i === 5 ? 'Customer has called twice; needs a decision on the refund.' : '', od: i === 0 || i === 3 || i === 6 }; }); }
    return S.escs;
  }
  function escTab() {
    const L = escList(); const f = S.escF || 'all'; const cnt = (st) => L.filter((x) => x.st === st).length;
    const seg = [['all', 'All', L.length], ['open', 'Open', cnt('open')], ['vp', 'Escalated to VP', cnt('vp')], ['done', 'Resolved', cnt('done')]];
    const rows = L.filter((x) => f === 'all' || x.st === f).sort((a, b) => ['open', 'vp', 'done'].indexOf(a.st) - ['open', 'vp', 'done'].indexOf(b.st) || b.days - a.days);
    const body = rows.length ? `<div class="tscroll"><table class="t"><thead><tr><th>Issue</th><th>SE</th><th>Raised</th><th>Status</th><th></th></tr></thead><tbody>${rows.map((x) => { const se = D.seById[x.se]; const st = ESCST[x.st]; return `<tr><td><b>${esc(x.title)}</b>${x.note ? `<br><small class="muted">${esc(x.note)}</small>` : ''}</td><td>${se ? esc(se.name) : '—'}</td><td>${x.days} day${x.days === 1 ? '' : 's'} ago</td><td>${P.badge(st[0], st[1], true)}${x.st === 'open' && x.od ? ' ' + P.badge('Overdue', 'crit', true) : ''}</td><td class="r">${x.st === 'open' ? `<button type="button" class="btn sm" data-act="ng3EscUp" data-id="${x.id}">Escalate to VP</button> <button type="button" class="btn sm" data-act="ng3EscRes" data-id="${x.id}">Resolve</button>` : x.st === 'vp' ? `<button type="button" class="btn sm" data-act="ng3EscRes" data-id="${x.id}">Mark resolved</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div>` : P.empty('Nothing here', 'No escalations match this filter.', 'check');
    return `<section class="card ng-sec ng3-es"><div class="ng-h"><h3>Escalations</h3><span class="ng3-esg" role="group" aria-label="Filter">${seg.map(([id, l, n]) => `<button type="button" class="${f === id ? 'on' : ''}" data-act="ng3EscF" data-v="${id}">${l} <b class="num">${n}</b></button>`).join('')}</span></div>${body}</section>`;
  }
  P.ngEscTab = escTab; // 3 Dec user: the Escalations list is shown in the Action Centre (#/actions?tab=esc)
  P.A.ng3EscF = (d) => { S.escF = d.v; };
  P.A.ng3EscUp = (d) => { P.S.modal = { n: 'ng3EscUp', id: d.id }; };
  P.modals.ng3EscUp = (m) => { const x = escList().find((e) => e.id === m.id); if (!x) return { title: 'Escalate to VP', body: '', foot: '' };
    return { title: 'Escalate to VP', sub: 'The case stays here as Escalated to VP until it is resolved.', body: `<div class="form"><div class="na-esc-c"><b>${esc(x.title)}</b><span>${esc((D.seById[x.se] || {}).name || '')} · ${x.days} day${x.days === 1 ? '' : 's'} ago</span></div><div class="fld"><label for="ng3-en">Note for the VP (required)</label><textarea class="inp" id="ng3-en" name="note" placeholder="What has been tried and what you need from them"></textarea></div></div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="ng3EscDo" data-id="${esc(x.id)}">Escalate</button>` }; };
  P.A.ng3EscDo = (d) => { const v = P.vals('.modal'); const note = String(v.note || '').trim(); const x = escList().find((e) => e.id === d.id); if (!x) return false;
    if (!note) { const el = typeof document !== 'undefined' && document.getElementById && document.getElementById('ng3-en'); if (el) el.classList.add('err'); P.toast('Add a note for the VP', { err: 1 }); return false; }
    x.st = 'vp'; x.note = note; P.S.modal = null; P.toast('Escalated to VP'); };
  P.A.ng3EscRes = (d) => { const x = escList().find((e) => e.id === d.id); if (x) { x.st = 'done'; P.toast('Marked resolved'); } };

  P.route('nudges', {
    title: 'Nudges', hdr2: true, noPeriod: true, filters: ['city', 'store'], get noFilters() { return !!(P.R && P.R.name === 'nudges' && P.R.q && P.R.q.tab === 'rules'); }, /* 24 Nov user: rules are not per city or store, so no geography filter on that tab */ // always today
    actions: (R) => (R && R.q && R.q.tab === 'rules' ? `<button class="btn primary sm" data-act="modal" data-n="ng3Add">${ic('plus', 14)}Set a new parameter</button>` : `<button class="btn primary sm" data-act="modal" data-n="ng3Send">${ic('send', 14)}Send a nudge</button>`), // same size and place as Campaigns' "Request a Campaign"
    render: (R) => { const tab = R.q.tab === 'rules' ? 'rules' : 'today'; const tabs = P.tabs([{ id: 'today', l: 'Today' }, { id: 'rules', l: 'Rules & parameters' }], tab, (id) => '#/nudges' + (id === 'rules' ? '?tab=rules' : id === 'esc' ? '?tab=esc' : ''));
      if (tab === 'rules') return `<div class="ng3">${tabs}${rulesTab()}</div>`;
      const H = detect(); const LA = sysLog(H); const L = LA.filter((r) => !r.pend); return `<div class="ng3">${tabs}${kpis(H, L)}${approvals(LA)}${outcomes(H, L)}${vpStrip()}${needs(H)}${followups()}${activity(L, R)}</div>`; },
  });

  /* ---------- Send a nudge (audit §3.2–3.3): who → why → AI draft per SE → review with auto-exclusions ---------- */
  const REASONS = [['n19', 'Instruction'], ['n21', 'Needs your answer (critical)'], ['n22', 'Personal / well done'], ['n8', 'Important call request'], ['n11', 'Behind today’s target'], ['n13', 'Incentive gate locked']];
  const HREASON = { n4: 'n4', n1: 'n1', n23: 'n23', n11: 'n11', n17: 'n17', x2: 'x2', n13: 'n13', x1: 'x1', x4: 'x4' };
  const sentToday = (se) => S.sent.filter((x) => x.se === se).length + sysLog(detect()).filter((r) => r.se === se && r.by === 'System' && !['C', 'P'].includes((CAT[r.code] || {}).pri)).length;
  function audienceIds(F) {
    const all = P.ses();
    if (F.aud === 'sel') return F.ids.filter((id) => D.seById[id]);
    if (F.aud === 'team') return all.map((s) => s.id);
    if (F.aud === 'city') return all.filter((s) => s.city === F.v).map((s) => s.id);
    if (F.aud === 'store') return all.filter((s) => s.store === F.v).map((s) => s.id);
    if (F.aud === 'cohort') return all.filter((s) => s.cohort === F.v).map((s) => s.id);
    if (F.aud === 'behind') { const H = detect(); return H.filter((x) => x.code === 'n11' || x.also.some((y) => y.code === 'n11')).map((x) => x.se); }
    return [];
  }
  function review(F) {
    const ids = audienceIds(F); const rows = [];
    ids.forEach((id) => { const s = D.seById[id]; let ex = null;
      if (off(s)) ex = s.att.status === 'leave' ? 'On leave' : 'Weekly off';
      else if (S.sent.some((x) => x.se === id && x.code === F.code)) ex = 'Already sent this today';
      else if (!['n21'].includes(F.code) && sentToday(id) >= BUDGET) ex = `Daily limit (${BUDGET}) reached`;
      else if (F.hid && HREASON[F.code] && !detect().some((x) => x.se === id && (x.code === F.code || x.also.some((y) => y.code === F.code)))) ex = 'Issue resolved since';
      rows.push({ id, s, ex, txt: (F.edit[id] != null ? F.edit[id] : draft(F.code, s, F.note)) }); });
    return rows;
  }
  /* 19 Nov user: Send a Nudge is a plain form — Send to (dropdown) → which (dropdown, when needed) → SEs (all ticked, untick any) → Message → Expires. No steps, no preview. */
  P.modals.ng3Send = (m) => {
    const F = (S.form = S.form && S.form.key === (m.key || 'x') ? S.form : { key: m.key || 'x', aud: m.ids ? 'sel' : 'team', ids: P.list(m.ids), v: '', code: m.code || 'n19', note: m.note || '', msg: m.msg || '', edit: {}, off: {}, exp: '4', hid: m.hid || null });
    const rows = review(F); const ok = rows.filter((r) => !r.ex && !F.off[r.id]);
    const auds = (F.ids.length ? [['sel', `Selected SEs (${F.ids.length})`]] : []).concat([['team', 'Whole team'], ['city', 'A city'], ['store', 'A dark store'], ['cohort', 'A cohort']]);
    const vals = F.aud === 'city' ? D.cities.map((c) => [c.id, c.name]) : F.aud === 'store' ? D.stores.map((x) => [x.id, x.short || x.name]) : F.aud === 'cohort' ? Object.keys(D.cohorts).map((c) => [c, c]) : null;
    const opt = (list, cur) => list.map(([k, l]) => `<option value="${esc(k)}" ${cur === k ? 'selected' : ''}>${esc(l)}</option>`).join('');
    const PARAMS = Object.keys(CAT).filter((c) => !['n6', 'n10', 'n14', 'n19'].includes(c) && ruleOn(c));
    const grpOrder = [...new Set(PARAMS.map((c) => CAT[c].grp))];
    const cus = S.custom.find((c) => 'c:' + c.id === F.par);
    const par = F.par != null ? F.par : F.other ? 'other' : F.code === 'n19' ? (F.note ? 'other' : '') : F.code;
    const s0 = (rows.find((r) => !r.ex) || rows[0] || {}).s;
    const many = ok.length > 1; void 0; const TPL = (c) => (s0 ? draft(c, s0, F.note).replace(new RegExp('^' + first(s0)), '{name}').replace(/\b\d+ (shops|customers|visits|regulars|orders)\b/g, 'some $1') : '');
    const pre = par === '' ? '' : many && par !== 'other' && !cus ? (s0 ? draft(F.code, s0, F.note) : '') /* 24 Nov user: a real preview for the first SE; each SE gets their own figures on send */ : par === 'other' ? (F.note && s0 ? draft('n19', s0, F.note) : '') : cus ? cus.msg.replace(/\{name\}/g, s0 ? first(s0) : 'SE') : s0 ? draft(F.code, s0, F.note) : '';
    const msg = F.msg != null && F.msg !== '' ? F.msg : pre;
    const pr = F.pri || (par === 'other' ? 'N' : cus ? cus.pri : (CAT[F.code] || {}).pri || 'N');
    const parSel = `<select class="inp" id="ng-par" data-ch="ng3Par">${par === '' ? '<option value="" selected disabled>Choose a parameter…</option>' : ''}${grpOrder.map((g) => `<optgroup label="${esc(g)}">${PARAMS.filter((c) => CAT[c].grp === g).map((c) => `<option value="${c}" ${par === c ? 'selected' : ''}>${esc(CAT[c].t)}</option>`).join('')}</optgroup>`).join('')}${S.custom.length ? `<optgroup label="Your parameters">${S.custom.map((c) => `<option value="c:${c.id}" ${par === 'c:' + c.id ? 'selected' : ''}>${esc(c.t)}</option>`).join('')}</optgroup>` : ''}<option value="other" ${par === 'other' ? 'selected' : ''}>Other (write your own)</option></select>`;
    return { title: 'Send a nudge',
      body: `<div class="ng-form">
        <div class="fld"><label class="lb" for="ng-to">Send to</label><select class="inp" id="ng-to" data-ch="ng3F" data-k="aud">${opt(auds, F.aud)}</select></div>
        ${vals ? `<div class="fld"><label class="lb" for="ng-v">${F.aud === 'city' ? 'City' : F.aud === 'store' ? 'Dark store' : 'Cohort'}</label><select class="inp" id="ng-v" data-ch="ng3F" data-k="v"><option value="">Choose…</option>${opt(vals, F.v)}</select></div>` : ''}
        ${rows.length ? `<div class="fld"><div class="lb ng-lbr"><span>SEs</span><span class="muted">${ok.length} of ${rows.length} selected</span><button type="button" class="linkbtn ng-sa2" data-act="ng3AllOn" data-on="${ok.length === rows.filter((r) => !r.ex).length ? '' : '1'}">${ok.length === rows.filter((r) => !r.ex).length ? 'Clear all' : 'Select all'}</button></div>
          <label class="ng-sq">${P.ic('search')}<input type="search" placeholder="Search SEs" data-in="ng3SeQ" autocomplete="off"></label><div class="ng-sel">${rows.map((r) => `<label class="${r.ex ? 'ex' : ''}"><input type="checkbox" ${r.ex ? 'disabled' : F.off[r.id] ? '' : 'checked'} data-ch="ng3Off" data-id="${r.id}">${P.av(r.s.name, r.s.photo, 'xs')}<span>${esc(r.s.name)}</span>${r.ex ? `<small>${esc(r.ex)}</small>` : `<small>${esc((P.storeName ? P.storeName(r.s.store) : r.s.store).replace(/ \(.*\)$/, ''))}</small>`}</label>`).join('')}</div></div>` : ''}
        <div class="fld"><label class="lb" for="ng-par">What is the nudge about?</label>${parSel}
          </div>
        <div class="fld"><label class="lb" for="ng-pri">Priority</label><select class="inp" id="ng-pri" data-ch="ng3F" data-k="pri">${opt([['C', 'Critical'], ['H', 'High'], ['N', 'Normal'], ['P', 'Positive']], pr)}</select></div>
        <div class="fld"><label class="lb" for="ng-msg">Message</label><textarea class="inp" id="ng-msg" rows="4" data-in="ng3Msg" placeholder="Type the message for the SEs">${esc(msg)}</textarea>${many && s0 && par !== '' && par !== 'other' && !cus ? `<p class="ng-pvh">${F.msg ? 'Your edited text goes to every SE as written, with their name.' : `Preview for ${esc(first(s0))}. Each SE gets this message with their own figures.`}</p>` : ''}</div>
        <div class="fld"><label class="lb" for="ng-exp">Expires</label><select class="inp" id="ng-exp" data-ch="ng3F" data-k="exp">${opt([['2', 'In 2 hours'], ['4', 'In 4 hours'], ['8', 'End of day']], F.exp)}</select></div>
      </div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="ng3Go" ${ok.length ? '' : 'disabled'}>Send to ${ok.length} SE${ok.length === 1 ? '' : 's'}</button>` };
  };
  P.I.ng3SeQ = (v, el) => { const q = String(v || '').toLowerCase().trim(); const box = el.closest('.fld'); if (box) box.querySelectorAll('.ng-sel label').forEach((l) => { l.style.display = !q || l.textContent.toLowerCase().includes(q) ? '' : 'none'; }); return false; };
  P.I.ng3Msg = (v) => { if (S.form) S.form.msg = v; return false; };
  // 20 Nov user: every "Send nudge" in the app (My Team, Visits & Calls, Customers…) opens this same form, with its SEs and text filled in
  /* 3 Dec user: a nudge to one SE from a card or row is a small form: the SE, the problem, the suggested message, Send. The full form stays for "Send a nudge". */
  P.modals.ng3One = (m, id) => { const s = D.seById[id]; const why = m.why || m.issue || '';
    return { title: `Nudge ${esc(s.name)}`, sub: `${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))}${why ? ' · ' + esc(why) : ''}`,
      body: `<div class="ng-one"><div class="ng-oneh">${P.av(s.name, s.photo, 'sm')}<b>${esc(s.name)}</b></div><label class="lb" for="ng1-msg">Suggested message</label><textarea class="inp" id="ng1-msg" rows="4">${esc(m.text)}</textarea></div>`,
      foot: `<span class="sp"></span><button class="btn primary" data-act="ng3OneGo" data-id="${esc(id)}">${P.ic('send')}Send nudge</button>` }; };
  P.A.ng3OneGo = (d) => { const msg = ((document.getElementById('ng1-msg') || {}).value || '').trim(); if (!msg) { P.toast('Add a message first', { err: 1 }); return false; }
    S.form = { key: 'one' + d.id, aud: 'sel', ids: [d.id], v: '', code: 'n19', note: msg, msg, edit: {}, off: {}, exp: '4', par: 'other', other: 1, pri: 'N' }; return P.A.ng3Go(); };
  P.modals.nudge = (m) => { const ids = P.list(m.ses || m.ids || m.se); if (ids.length === 1 && m.text && D.seById[ids[0]]) return P.modals.ng3One(m, ids[0]); if (!m._ng) m._ng = 'nk' + Date.now(); return P.modals.ng3Send({ key: m._ng, ids: ids.join(','), msg: m.text || '' }); };
  P.C.ng3Par = (v) => { const F = S.form; if (!F) return; F.msg = ''; F.par = v; F.other = v === 'other'; F.note = ''; F.code = v === 'other' ? 'n19' : /^c:/.test(v) ? 'n19' : v; F.off = {}; };
  P.A.ng3Pri = (d) => { if (S.form) S.form.pri = d.v; };
  P.A.ng3AllOn = (d) => { const F = S.form; if (!F) return; F.off = {}; if (!d.on) review(F).forEach((r) => { F.off[r.id] = 1; }); };
  /* 19 Nov user: Nudge all is its own small pop-up — who gets it, and one message you can edit */
  P.modals.ng3All = (m) => { const A = S.all || { list: [], msg: '' };
    return { title: `Nudge ${A.list.length} SE${A.list.length === 1 ? '' : 's'}`, sub: 'Each SE gets this message in the SE app.',
      body: `<div class="ng-form"><div class="fld"><div class="lb">Sending to</div><div class="ng-sel ng-sel-ro">${A.list.map((x) => { const s = D.seById[x.se]; return `<label>${P.av(s.name, s.photo, 'xs')}<span>${esc(s.name)}</span><small>${esc(x.why || '')}</small></label>`; }).join('')}</div></div>
        <div class="fld"><label class="lb" for="ng-am">Message</label><textarea class="inp" id="ng-am" rows="4" data-in="ng3AMsg">${esc(A.msg)}</textarea></div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="ng3AllGo">${P.ic('send')}Send to ${A.list.length}</button>` };
  };
  const nudgeAll = (list, msg) => { if (!list || !list.length) { P.toast('No SEs left to nudge here'); return; } S.all = { list, msg }; P.S.modal = { n: 'ng3All' }; }; // 1 Dec user: never an empty pop-up
  P.I.ng3AMsg = (v) => { if (S.all) S.all.msg = v; return false; };
  P.A.ng3AllGo = () => { const A = S.all; if (!A || !A.list.length) return; if (!String(A.msg).trim()) { P.toast('Add a message first', { err: 1 }); return false; }
    const t = P.clock ? toM(P.clock()) : NOW; A.list.forEach((x) => S.sent.unshift({ id: 'CM' + Date.now() + x.se, at: t, se: x.se, code: x.code || 'n19', text: A.msg, hid: x.hid || null, resp: 'Sent', exp: '4' }));
    if (P.sendNudge) P.sendNudge({ text: A.msg, ses: A.list.map((x) => x.se), pri: 'Medium' }); S.all = null; P.S.modal = null; P.toast(`Sent in the SE app to ${A.list.length} SE${A.list.length === 1 ? '' : 's'}`); };
  P.A.ng3Set = (d) => { const F = S.form; if (!F) return; F[d.k] = d.v; };
  P.C.ng3F = (v, el) => { const F = S.form; if (!F) return; F[el.dataset.k] = v; if (el.dataset.k === 'aud') { F.v = ''; F.off = {}; } if (el.dataset.k === 'v') F.off = {}; };
  P.C.ng3Off = (v, el) => { if (S.form) S.form.off[el.dataset.id] = !v; };
  P.I.ng3Ed = (v, el) => { if (S.form) S.form.edit[el.dataset.id] = v; return false; };
  // simulated SE responses to the CM's own nudges: read → acknowledged / started / ignored, and some get fixed
  const simResp = (x) => { const k = hsh(x.id + x.se) % 10; const fixT = { n1: 'Checked in', n2: 'Visit started', n3: 'Call logged', n4: 'Visit started', n5: 'Visits done', n9: 'Call done', n11: 'Order placed', n16: 'Order placed', x7: 'Visit started' };
    setTimeout(() => { x.resp = k < 2 ? 'Ignored' : 'Read'; P.render(); }, 1500 + k * 200);
    if (k >= 2) setTimeout(() => { x.resp = k < 5 ? 'Acked' : k < 8 ? 'Started visit' : 'Replied'; if (k >= 6) x.res = (fixT[x.code] || 'Done') + ' ' + hm(NOW + 10 + k); P.render(); }, 4000 + k * 300); };
  const open = (o) => { S.form = null; P.S.modal = Object.assign({ n: 'ng3Send', key: 'k' + Date.now() }, o); };
  P.A.ng3Send1 = (d) => { const x = detect().find((y) => y.id === d.hid); if (!x) return; P.S.drawer = null; open({ ids: x.se, code: x.code, hid: x.id }); };
  P.A.ng3All = (d) => { const H = detect().filter((x) => !handled(x) && (d.code === 'all' || x.code === d.code)); if (!H.length) return; nudgeAll(H.map((x) => ({ se: x.se, code: x.code, hid: x.id, why: CAT[x.code].t })), d.code === 'all' ? '' : draft(d.code, { name: 'SE' }).replace(/^SE, /, '').replace(/^./, (ch) => ch.toUpperCase())); };
  P.A.ng3Resend = (d) => open({ ids: d.se, code: d.code });
  P.A.ng3VpRemind = () => open({ ids: P.ses().filter((x) => !off(x)).map((x) => x.id).join(','), code: 'n19', note: 'please read the VP message on the new scheme price and confirm it with every shop before the first order.' });
  P.A.ng3Remind = (d) => open({ ids: d.se, code: 'n19', note: '' });
  P.A.ng3Go = () => {
    const F = S.form; if (!F) return; const M = P.S.modal || {};
    const rows = review(F).filter((r) => !r.ex && !F.off[r.id]); if (!rows.length) return false; if ((F.other || F.par === '' || (F.par == null && F.code === 'n19' && !F.note)) && !String(F.msg || '').trim()) { P.toast('Add a message first', { err: 1 }); return false; }
    const H = detect(); const t = P.clock ? toM(P.clock()) : NOW;
    rows.forEach((r) => { const code = M.bulk ? ((H.find((x) => x.se === r.id) || {}).code || F.code) : F.code; const hx = H.find((x) => x.se === r.id && (x.code === code || M.hid === x.id));
      const cus = S.custom.find((c) => 'c:' + c.id === F.par); const txt = F.msg ? F.msg.replace(/\{name\}/g, first(r.s)) : (F.other ? '' : cus ? cus.msg.replace(/\{name\}/g, first(r.s)) : draft(code, r.s, F.note));
      S.sent.unshift({ id: 'CM' + Date.now() + r.id, at: t, se: r.id, code, text: txt, edited: !!F.msg, hid: hx ? hx.id : null, resp: 'Sent', exp: F.exp, pri: F.pri || (CAT[code] || {}).pri || 'N' }); simResp(S.sent[0]); });
    if (P.sendNudge) P.sendNudge({ text: rows.length === 1 ? (S.sent[0].text) : (CAT[F.code] || {}).t || 'Nudge', ses: rows.map((r) => r.id), pri: (F.other ? F.pri : CAT[F.code] && CAT[F.code].pri) === 'C' || (F.other && F.pri === 'H') ? 'High' : 'Medium' });
    S.form = null; P.S.modal = null; P.toast(`Sent in the SE app to ${rows.length} SE${rows.length === 1 ? '' : 's'} · tracking until resolved`);
  };

  P.modals.ng3Skip = (m) => ({ title: 'Skip this nudge', sub: 'Pick a reason. It’s recorded in the log.',
    body: `<div class="radio-cards">${['Already spoke to them', 'Genuine reason (e.g. vehicle, health)', 'Not a real issue', 'Will handle later'].map((r, i) => `<label><input type="radio" name="why" value="${esc(r)}" ${i ? '' : 'checked'}><span><b>${esc(r)}</b></span></label>`).join('')}</div>`,
    foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="ng3SkipGo" data-hid="${esc(m.hid)}">Skip</button>` });
  P.A.ng3SkipGo = (d) => { const v = P.vals('.modal'); if (v.why === 'Will handle later') { P.S.modal = null; P.toast('Kept in your list'); return; } S.skipped[d.hid] = v.why; P.S.modal = null; P.toast('Skipped · ' + v.why); };
  P.A.ng3VpNav = (d) => { S.vpi = Math.max(0, (S.vpi || 0) + Number(d.d)); };
  P.A.ng3Vp = (d) => { S.vpRead[d.id] = 1; P.toast('Recorded'); };
  P.A.ng3Done = (d) => { S.done[d.id] = 1; const t = (D.cmTasks || []).find((x) => x.id === d.id); if (t) t.st = 'Done'; const k = (D.tasks || []).find((x) => x.id === d.id); if (k) k.status = 'Done'; P.toast('Marked done'); };
})();
