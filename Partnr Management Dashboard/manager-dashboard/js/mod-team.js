/* Module 3 · My Team + Individual SE profile
   Redesign v1 (Territory Summary + shared header): see the block after the local filters. */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc;
  const locOf = (m) => (m ? [m.store ? P.storeName(m.store) : '', (D.cityById[m.city] || {}).name || ''].filter(Boolean).join(' · ') : ''); // dark store · city (no area level)
  const pcard = (o) => P.card(Object.assign({}, o, { sub: '' })); // 17 Nov audit: no explanatory sub-text under card titles
  P.S.tm = P.S.tm || { grp: 'store', cmp: null };
  /* ---- Sample-data corrections (prototype only; applied once at load so every page sees the same data) ----
     1) Cohorts: there are four incentive cohorts · Yellow, Orange, Blue and a small Green cohort. SEs that were in the placeholder
        "No target" group are reassigned to one of the three by the same skill rule the generator uses. Totals stay the same.
     2) New / reactivated customers for single days were rounding to 0 for almost every SE. Replace with seeded,
        varied sample counts that scale with each SE's target and the day's sales (illustrative, not production data).
     3) Today's plan: working SEs get 10–16 planned visits (later stops added as Pending). Today's visits and calls are
        read from the same beat plan and call records the SE profile and Beat Plans show, so every page reconciles. */
  if (!D._tmFix) {
    D._tmFix = 1;
    const C0 = D.cohorts;
    D.cohorts = { Yellow: C0.Yellow, Orange: C0.Orange, Blue: C0.Blue, Green: { id: 'Green', color: '#1f9d55', gate: 'New / reactivated customers (₹1,200+) ≥ 80% of week target' } };
    let rot = 0;
    D.ses.forEach((s) => {
      if (D.cohorts[s.cohort]) return;
      if (s.cohort === 'None') { s.cohort = 'Green'; }
      else
      s.cohort = s.skill > 1.1 ? 'Blue' : s.skill < 0.85 ? 'Orange' : ['Yellow', 'Blue', 'Orange'][rot++ % 3];
      const m = s.p.mtd; const orange = s.cohort === 'Orange';
      s.gatePct = Math.max(0, Math.min(1.6, orange ? m.partnr / Math.max(1, m.ptgt) : (m.newc + m.react) / Math.max(1, (s.target.newc + s.target.react) / D.monthDays * D.elapsedDays)));
      s.gate = s.gatePct >= (orange ? 0.9 : 0.8) ? 'open' : s.gatePct >= 0.55 ? 'atrisk' : 'locked';
      s.provisional = s.gate === 'locked' ? 0 : Math.round((s.p.week.qorders * 38 + (s.gate === 'open' ? 600 : 0) + (P.cfg && P.cfg('ft_incentive') === 'tracker' ? 0 : (s.p.week.firstTime || 0) * 150)) / 10) * 10; // 17 Nov audit: one first-time scheme per SE (same rule as incComp)
      const onOffer = Math.round((4200 + ((s.wt && s.wt.opdq) || 0) * 50 + 3200) / 10) * 10;
      s.payout = { earned: s.provisional, projected: Math.min(onOffer, Math.round(s.provisional / Math.max(0.2, D.week.day / 7) * 0.92 / 10) * 10), onOffer };
    });
    // Green: a small fourth cohort · the six strongest Blue SEs (same gate rule as Blue)
    D.ses.filter((s) => s.cohort === 'Blue').sort((a, b) => b.skill - a.skill || (a.id < b.id ? -1 : 1)).slice(0, 6).forEach((s) => { s.cohort = 'Green'; });
    const rng = (seed) => { let h = 2166136261; for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    const pois = (r, mu) => { const L = Math.exp(-mu); let k = 0, p = 1; do { k++; p *= r(); } while (p > L && k < 20); return k - 1; };
    D.ses.forEach((s) => ['today', 'yday'].forEach((pk) => {
      const q = s.p[pk]; if (!q || !q.tgt) return;
      const f = q.gmv > 0 ? Math.max(pk === 'today' ? 0.5 : 0.3, Math.min(1.6, q.gmv / q.tgt)) : 0; const r = rng(s.id + ':nr:' + pk); const days = D.periodDays[pk] || 1;
      q.newc = pois(r, s.target.newc / D.monthDays * days * f * 1.5); q.react = pois(r, s.target.react / D.monthDays * days * f * 1.4);
      q.firstTime = Math.min(q.newc, pois(r, q.newc * 0.5));
    }));
    // 3) today's plan 10–16 visits for working SEs; today's visits/calls come from the plan and call records
    const p2 = (n) => String(n).padStart(2, '0');
    D.ses.forEach((s) => {
      const b = D.beats[s.id]; const q = s.p.today; if (!b || !q) return;
      const working = s.att.status === 'in' || s.att.status === 'late' || s.att.status === 'nci';
      if (working && b.visits.length && !s.att.out) {
        const r = rng(s.id + ':plan'); const want = Math.min(12, 10 + Math.floor(r() * 7)); const used = new Set(b.visits.map((v) => v.mech)); // a day is 10–12 stops, all from the SE’s dark store
        const pool = s.mechs.map((id) => D.mechById[id]).filter((m) => m && !used.has(m.id) && (!m.store || m.store === s.store)).sort((x, y) => (y.oppValue || 0) - (x.oppValue || 0));
        let t = Math.max(...b.visits.map((v) => v.tMin)) + 36; const last = b.visits[b.visits.length - 1];
        while (b.visits.length < want && pool.length && t < 18 * 60) {
          const m = pool.shift(); const type = m.opp || (m.ownership && m.ownership.length ? 'intro' : 'repeat'); const i = b.visits.length + 1;
          b.visits.push({ id: 'BV-' + s.id.slice(3) + '-' + i, mech: m.id, type, prio: 'Low', time: p2(Math.floor(t / 60)) + ':' + p2(t % 60), tMin: t,
            objective: { first_order: 'Place first order', reactivation: 'Win back with offer', repeat: 'Take weekly order', partnr_switch: 'Pitch Partnr 20W40 switch', add_line: 'Introduce brake parts', intro: 'Introduce yourself' }[type] || 'Coverage visit',
            products: last ? last.products.slice() : [], expected: m.oppValue || Math.round((m.aov || 1500) / 100) * 100, status: 'planned', why: 'Routine coverage', source: 'AI', rec: 'accepted' });
          t += 30 + Math.floor(r() * 16);
        }
      }
      // orders today: a wider, realistic spread (0 on a slow day up to 12–14 for strong sellers); week / MTD totals move with it
      { const r2 = rng(s.id + ':ord'); const on2 = s.att.status === 'in' || s.att.status === 'late'; const SP = [0, 1, 2, 2, 3, 4, 5, 6, 6, 7, 8, 9, 10, 11, 12, 14];
        const k = on2 ? Math.min(SP.length - 1, Math.max(0, Math.round(r2() * (SP.length - 1) * 0.75 + (s.band === 'green' ? 4 : s.band === 'red' ? -3 : 0) + (r2() - 0.5) * 4))) : -1;
        const nv = k < 0 ? (r2() < 0.25 ? 1 : 0) : s.att.status === 'late' ? Math.min(SP[k], 4) : SP[k]; const d = nv - q.orders; q.orders = nv;
        ['week', 'mtd'].forEach((kk) => { const w = s.p[kk]; if (w) w.orders = Math.max(nv, w.orders + d); }); }
      const oldP = q.visitsP, oldC = q.visitsC, oldK = q.calls;
      q.visitsP = b.visits.length; q.visitsC = b.visits.filter((v) => v.status === 'done').length;
      q.calls = D.interactions.filter((i) => i.se === s.id && i.type === 'call' && i.day === 0).length;
      ['week', 'mtd'].forEach((k) => { const w = s.p[k]; if (!w) return; w.visitsP = Math.max(0, w.visitsP + q.visitsP - oldP); w.visitsC = Math.max(0, w.visitsC + q.visitsC - oldC); w.calls = Math.max(0, w.calls + q.calls - oldK); });
      q.conv = q.visitsC ? Math.min(1, q.orders / (q.visitsC + q.calls * 0.4)) : 0;
    });
  }
  const cur = () => P.per().cur;
  // "Last 7 days" roster preset: 6 working days at the month-to-date daily rate (derived · illustrative)
  const mv = (s, k, key) => (!key && P.S.tm && P.S.tm.range === 'l7' && ['gmv', 'tgt', 'partnr', 'ptgt', 'orders', 'qorders', 'buyers', 'newc', 'react', 'firstTime', 'visitsP', 'visitsC', 'calls'].includes(k) ? Math.round((s.p.mtd[k] || 0) / D.elapsedDays * 6) : P.pv(s, k, key || cur()));
  const on = (s) => s.att.status === 'in' || s.att.status === 'late';
  // cohort badge: dot + coloured text on a tinted pill (three cohorts only)
  const COHT = { Yellow: ['#8a6a00', '#fbf3d2', '#e2b714'], Orange: ['#b2531c', '#fdece0', '#e8833a'], Blue: ['#1f56c4', '#e7effd', '#2f6fe4'], Green: ['#13733d', '#e3f5ea', '#1f9d55'] };
  const cohB = (c, full) => { const t = COHT[c]; if (!t) return '<span class="faint">—</span>'; return `<span class="tm14-coh" style="color:${t[0]};background:${t[1]}"><i style="background:${t[2]}"></i>${esc(c)}${full ? ' Cohort' : ''}</span>`; };
  P.cohB = cohB;
  const sm = (n) => P.ic(n).replace('<svg ', '<svg style="width:13px;height:13px;vertical-align:-2px" ');
  const ic5 = (n, s = 16) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px;flex:none" `);
  const alertsOf = (id) => D.alerts.filter((a) => a.se === id && a.status !== 'Resolved');

  /* ---------------- Phase 3 helpers (audit items 11–12) ---------------- */
  P.S.tm.lens = P.S.tm.lens || 'bucket'; P.S.tm.layout = P.S.tm.layout || 'table'; P.S.tm.range = P.S.tm.range || 'period'; P.S.tm.cpage = P.S.tm.cpage || 0;
  P.S.tm.seg = P.S.tm.seg || ''; P.S.tm.ct = P.S.tm.ct || ''; P.S.tm.jday = P.S.tm.jday || 0;
  D.focusSkus = D.focusSkus || ['P-OIL-SN5', 'P-OIL-SL', 'P-BS', 'HERO-CK', 'CH-SPB'];
  // 17 Nov audit: week GMV must include today's orders (profile showed ₹0 this week while orders existed today).
  // Floor each SE's week (and today) GMV at the sum of their live, non-KAM orders so the KPI and the targets table agree.
  if (!D._wkOrdFix && D.orders && D.week) { D._wkOrdFix = 1; const wd = D.week.day - 1; const by = {};
    D.orders.forEach((o) => { if (!o.se || o.kam || o.status === 'Cancelled' || o.daysAgo > wd) return; const b = by[o.se] || (by[o.se] = { w: 0, t: 0, wn: 0, tn: 0 }); b.w += o.amount || 0; b.wn++; if (o.daysAgo === 0) { b.t += o.amount || 0; b.tn++; } });
    D.ses.forEach((s) => { const b = by[s.id]; if (!b || !s.p) return; const w = s.p.week, t = s.p.today;
      if (w) { if ((w.gmv || 0) < b.w) w.gmv = Math.round(b.w); if ((w.orders || 0) < b.wn) w.orders = b.wn; }
      if (t) { if ((t.gmv || 0) < b.t) t.gmv = Math.round(b.t); if ((t.orders || 0) < b.tn) t.orders = b.tn; }
      if (w && t && (w.gmv || 0) < (t.gmv || 0)) w.gmv = t.gmv; }); }
  const BORD = { red: 0, yellow: 1, new: 2, green: 3 };
  const CORD = { Green: 0, Blue: 1, Yellow: 2, Orange: 3, None: 4 };
  const qmin = () => P.cfg('qualifying_min');
  const ignored = (n) => !!n.se && n.source !== 'Call' && ['Sent', 'Delivered', 'Read'].includes(n.status) && n.sentAgo > 120;
  let oIdx = null, oN = -1, iIdx = null, iN = -1, mIdx = null, mN = -1;
  const ordBySe = (id) => { if (oN !== D.orders.length) { oIdx = P.groupBy(D.orders.filter((o) => o.se), (o) => o.se); mIdx = P.groupBy(D.orders, (o) => o.mech); oN = D.orders.length; } return oIdx[id] || []; };
  const ordByMech = (id) => { ordBySe(''); return mIdx[id] || []; };
  const intBySe = (id) => { if (iN !== D.interactions.length) { iIdx = P.groupBy(D.interactions, (i) => i.se); iN = D.interactions.length; } return iIdx[id] || []; };
  const live = (o) => o.status !== 'Cancelled' && !o.kam;
  const wkOrders = (s) => ordBySe(s.id).filter((o) => o.daysAgo <= D.week.day - 1 && !o.kam);
  const orderInc = (s) => { const n = { 20: 0, 50: 0, 100: 0 }; wkOrders(s).filter((o) => o.qualifying && o.bonus).forEach((o) => { n[o.bonus]++; }); return { n, amt: n[20] * 20 + n[50] * 50 + n[100] * 100 }; };
  const planNN = (s) => { const b = D.beats[s.id]; return { done: b.visits.filter((v) => v.status === 'done').length, n: b.visits.length }; };
  const lastAct = (s) => (on(s) ? { t: P.ACT[s.act.status][0] + ' · ' + P.age(s.act.since), v: s.act.since } : { t: s.att.status === 'leave' ? 'On leave' : s.att.status === 'off' ? 'Week-off' : 'No activity today', v: 9999 });
  const flagNames = (s) => { const a = alertsOf(s.id); if (!a.length) return '<span class="faint">—</span>'; return a.slice(0, 2).map((x) => P.badge(esc(x.title.replace(/^\d+ /, '')), P.SEV[x.sev])).join(' ') + (a.length > 2 ? ` <span class="muted small">+${a.length - 2}</span>` : ''); };
  const callBtn = (s) => `<span data-stop="1"><button class="btn xs" data-act="call" data-se="${s.id}" title="Call ${esc(s.name)}">${P.ic('phone')}Call</button></span>`;
  const L7K = ['gmv', 'tgt', 'partnr', 'ptgt', 'orders', 'qorders', 'buyers', 'newc', 'react', 'firstTime', 'visitsP', 'visitsC', 'calls'];
  const rangeLabel = () => (P.S.tm.range === 'l7' ? 'Last 7 days' : P.per().label);
  const lensOf = (s) => (P.S.tm.lens === 'cohort' ? P.cohort(s.cohort === 'None' ? 'None' : s.cohort).replace('>None<', '>No target<') : `<span title="${esc(s.bucketReason || '')}">${P.bandB(s.band)}</span>`);
  const lensSort = (s) => (P.S.tm.lens === 'cohort' ? CORD[s.cohort] * 10 : BORD[s.band] * 10) + Math.min(9.9, s.pace || 0);
  // AI summary + next step shown inline (deterministic from outcome)
  const aiSum = (i) => {
    const m = D.mechById[i.mech] || {}; const o = i.order && D.orderById[i.order];
    const pitch = !i.flags.includes('No Partnr product pitched');
    return ({
      'Order placed': [`Order placed${o ? ' · ' + P.inr(o.amount, { full: 1 }) : ''}. ${pitch ? 'Partnr pitched.' : 'Partnr not pitched.'}`, 'Confirm delivery tomorrow'],
      Interested: ['Interested in Partnr 20W40 two-pack offer; wants a price.', 'Call back with price · tomorrow'],
      'Follow-up': ['Asked to come back after stock check.', 'Revisit in 3 days'],
      'Not interested': [`Happy with current supplier${m.otherOilBrand ? ' (' + m.otherOilBrand + ')' : ''}.`, 'Try win-back offer next week'],
      'No answer': ['Not reachable.', 'Retry after 4 pm'],
      'Shop closed': ['Shop closed at visit time.', 'Reschedule to morning'],
      'In progress': ['Visit in progress.', '—'],
    }[i.outcome] || [i.outcome, '—']);
  };
  const shortVisit = (i) => i.type === 'visit' && (P.cfg('short_visit') === 'lt60s' ? i.dur < 1 : i.dur < 5);
  // fair-workday gate: share of worked days this month with ≥ N orders (derived per SE)
  const fairWorkday = (s) => {
    const r = D.seeded(s.id + 'fwd'); const days = 8; const avgO = s.p.mtd.orders / Math.max(1, D.elapsedDays);
    const counts = Array.from({ length: days }, () => Math.round(avgO * (0.55 + r() * 0.9)));
    const hit = counts.filter((c) => c >= P.cfg('fair_workday_orders')).length;
    const pct = hit / days; const atRisk = pct < P.cfg('fair_workday_days_pct');
    return { counts, hit, days, pct, atRisk, cut: atRisk ? P.cfg('fair_workday_cut_pct') : 0 };
  };
  // incentive components with slab maths (all values illustrative / per settings)
  const incComp = (s) => {
    const oi = orderInc(s);
    const pAch = P.wkAch(s, 'partnr') / Math.max(1, s.wt.partnr);
    const pSl = P.cfg('partnr_slabs') === 'tracker' ? [[1, 3200], [1.2, 4800]] : [[1, 1600], [1.2, 2400]];
    const pEarn = pAch >= pSl[1][0] ? pSl[1][1] : pAch >= pSl[0][0] ? pSl[0][1] : 0;
    const ftMtd = s.p.mtd.newc, ftT = Math.max(1, s.target.newc || 0); const ftWk = P.wkAch(s, 'firstTime');
    const ft = P.cfg('ft_incentive') === 'tracker' ? { earn: ftMtd >= ftT ? 3500 : 0, offer: 3500, maths: `₹3,500 on reaching ${ftT} new customers this month · ${ftMtd} / ${ftT}`, prog: ftMtd / ftT } : { earn: ftWk * 150, offer: Math.max(ftWk, s.wt.firstTime) * 150, maths: `${ftWk} × ₹150 this week`, prog: ftWk / Math.max(1, s.wt.firstTime) };
    const ordOffer = Math.round(s.wt.opdq * 50);
    const gateOk = s.gate === 'open'; const fw = fairWorkday(s);
    const comps = [
      { k: 'order', l: 'Order incentive', cfg: 'order_slabs', maths: `${oi.n[20]} × ₹20 + ${oi.n[50]} × ₹50 + ${oi.n[100]} × ₹100`, earn: oi.amt, offer: ordOffer, prog: oi.amt / Math.max(1, ordOffer) },
      { k: 'partnr', l: 'Partnr leg', cfg: 'partnr_slabs', maths: `${P.pct(pAch)} of week Partnr target · slabs ₹${P.num(pSl[0][1])} at ${P.pct(pSl[0][0])} / ₹${P.num(pSl[1][1])} at ${P.pct(pSl[1][0])}`, earn: pEarn, offer: pSl[1][1], prog: pAch / pSl[1][0] },
      { k: 'ft', l: 'First-time leg', cfg: 'ft_incentive', maths: ft.maths, earn: ft.earn, offer: ft.offer, prog: ft.prog },
    ];
    const gross = P.sum(comps, 'earn'); const offer = P.sum(comps, 'offer');
    const earned = s.cohort === 'None' ? 0 : gateOk ? Math.round(gross * (1 - fw.cut)) : 0;
    return { comps, gross, offer: s.cohort === 'None' ? 0 : offer, earned, gateOk, fw };
  };
  // one explicit recommended action per SE
  const recAction = (s) => {
    const first = s.name.split(' ')[0]; const pl = planNN(s); const ign = D.nudges.filter((n) => n.se === s.id && ignored(n)).length;
    if (s.att.status === 'nci' || s.att.status === 'absent') return { t: `Call ${first} now · not checked in and ${pl.n} visits are planned.`, b: P.btn('Call ' + first, { act: 'call', args: { se: s.id }, icon: 'phone', cls: 'sm primary' }) };
    if (ign >= 2) return { t: `Call ${first} · ${ign} nudges ignored today.`, b: P.btn('Call ' + first, { act: 'call', args: { se: s.id }, icon: 'phone', cls: 'sm primary' }) };
    if (s.band === 'red') { const g = diagnose(s)[0]; return { t: `Review today’s plan with ${first}: needs ${P.inr(P.wkNeed(s, 'gmv'), { k: 1 })}/day to make the week${g ? ' · biggest gap: ' + g.t.toLowerCase() : ''}.`, b: P.btn('Beat plan calendar', { href: P.L.beat(s.id), icon: 'route', cls: 'sm primary' }) }; }
    if (s.band === 'new') return { t: `New SE: ${first} is still ramping up. Flag for training if the gap persists.`, b: P.btn('Flag for training', { act: 'spTrain', args: { se: s.id }, icon: 'flag', cls: 'sm' }) };
    if (s.gate !== 'open' && s.cohort !== 'None') { const need = Math.max(1, Math.ceil(P.wkNeed(s, 'newreact') * P.wk().daysLeft)); return { t: `${first}'s gate is ${s.gate === 'atrisk' ? 'at risk' : 'locked'}: ${need} more new or reactivated customers unlock this week’s incentive.`, b: P.btn('Nudge ' + first, { act: 'nudge', args: { se: s.id, text: `${need} more new or reactivated customers (₹1,200+) unlock your incentive this week. Start with your win-back list.` }, icon: 'send', cls: 'sm primary' }) }; }
    if (s.band === 'yellow') return { t: `Nudge ${first} toward ${Math.ceil(P.wkNeed(s, 'opdq'))} qualifying orders a day · Partnr Switch shops are the quickest wins.`, b: P.btn('Send nudge', { act: 'nudge', args: { se: s.id, text: `You need ${Math.ceil(P.wkNeed(s, 'opdq'))} orders of ₹1,500+ a day this week. Try your Partnr Switch shops first.` }, icon: 'send', cls: 'sm primary' }) };
    return { t: `${first} is ahead of pace · a nudge can ask for two extra Partnr Switch pitches today.`, b: P.btn('Send nudge', { act: 'nudge', args: { se: s.id, text: 'Great pace this week! Can you add two Partnr Switch pitches today?' }, icon: 'send', cls: 'sm primary' }) };
  };
  P.css(`.tm-strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}
  .tm-strip a{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:12px;background:var(--surface-2);border:1px solid transparent;color:var(--ink);text-decoration:none}
  .tm-strip a:hover{border-color:var(--line-input)}.tm-strip a.on{border-color:var(--blue-400);background:var(--tint)}
  .tm-strip .h{display:flex;align-items:center;gap:6px;font-weight:700;font-size:12.5px}.tm-strip .h i{width:10px;height:10px;border-radius:3px;display:inline-block}
  .tm-strip .v{font-size:20px;font-weight:800}.tm-strip .s{font-size:11.5px;color:var(--muted)}
  .tm-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
  .tm-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px}
  
  .tm-card .kv2{display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;font-size:12px}.tm-card .kv2 b{font-weight:700}
  .tm-rec{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.tm-rec .t{flex:1;min-width:220px;font-weight:600}
  .att-strip{display:grid;grid-template-columns:repeat(30,minmax(0,1fr));gap:3px}.att-strip i{height:26px;border-radius:5px;display:block;background:var(--line-2)}
  .att-strip i.P{background:var(--green)}.att-strip i.L{background:#e8833a}.att-strip i.A{background:var(--red-600)}.att-strip i.LV{background:var(--blue-400)}.att-strip i.WO{background:var(--line)}
  .tm-chk{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-bottom:1px solid var(--line-2)}.tm-chk:last-child{border-bottom:0}
  .tm-chk .bx{width:20px;height:20px;border-radius:6px;border:1.5px solid var(--line-input);display:grid;place-items:center;flex:none}.tm-chk .bx.ok{background:var(--green);border-color:var(--green);color:#fff}
  .tm-photo{width:34px;height:34px;border-radius:8px;background:var(--surface-2);border:1px dashed var(--line-input);display:grid;place-items:center;color:var(--faint)}
  .tm-gap td{background:#fff8f1 !important}`);

  P.css(`.tm-why{display:grid;grid-template-columns:20px 1fr auto;gap:8px;align-items:start;padding:8px 0;border-bottom:1px solid var(--line-2);font-size:12.5px}.tm-why:last-child{border-bottom:0}
  .tm-cmp{display:grid;grid-template-columns:160px repeat(3,minmax(0,1fr));gap:0;font-size:12.5px}.tm-cmp>div{padding:8px 10px;border-bottom:1px solid var(--line-2)}.tm-cmp .h{font-weight:700;color:var(--muted);font-size:11.5px}`);

  /* ---------------- local filters (query) ---------------- */
  const LF = {
    band: { l: 'Band', lab: (v) => (P.BAND[v] || [v])[0] },
    att: { l: 'Attendance', lab: (v) => (P.ATT[v] || [v])[0] },
    act: { l: 'Activity', lab: (v) => (v === 'stale' ? 'Stale GPS' : v === 'unknown' ? 'Offline / unknown' : (P.ACT[v] || [v])[0]) },
    gate: { l: 'Gate', lab: (v) => (P.GATE[v] || [v])[0] },
    lowact: { l: 'Low activity', lab: () => 'Yes' },
    coaching: { l: 'Training', lab: () => 'Flagged' },
  };
  function localFilter(ses, q) {
    const L = (k) => P.list(q[k]);
    const band = L('band'), att = L('att'), act = L('act'), gate = L('gate'); const ids = q.ids ? new Set(L('ids')) : null;
    return ses.filter((s) => (!band.length || band.includes(s.band)) && (!att.length || att.includes(s.att.status)) &&
      (!act.length || act.some((a) => (a === 'stale' ? on(s) && (s.act.gpsAgo == null || s.act.gpsAgo > 30) : actK(s) === a))) &&
      (!gate.length || gate.includes(s.gate)) && (q.lowact !== '1' || s.lowActivity) && (q.coaching !== '1' || s.coaching) && (!ids || ids.has(s.id)));
  }
  function chips(q) {
    const out = [];
    Object.keys(LF).forEach((k) => {
      if (!q[k]) return;
      if (k === 'lowact' || k === 'coaching') { out.push(chip(LF[k].l + ': ' + LF[k].lab(), P.href({ [k]: null }))); return; }
      const vals = P.list(q[k]);
      vals.forEach((v) => out.push(chip(LF[k].l + ': ' + LF[k].lab(v), P.href({ [k]: vals.filter((x) => x !== v).join(',') || null }))));
    });
    if (q.ids) out.unshift(chip((q.focus || 'Selected SEs') + ' · ' + P.list(q.ids).length, P.href({ ids: null, focus: null, sug: null })));
    if (!out.length) return '';
    const clean = { ids: null, focus: null, sug: null }; Object.keys(LF).forEach((k) => { clean[k] = null; });
    return `<div class="row wrap">${out.join('')}<a class="linkbtn" href="${P.href(clean)}">Clear list filters</a></div>`;
  }
  const chip = (t, href) => `<span class="chip">${esc(t)}<a href="${href}" aria-label="Remove filter" style="display:grid;place-items:center;width:18px;height:18px;border-radius:50%;color:var(--blue-600)">${P.ic('x').replace('<svg ', '<svg style="width:12px;height:12px" ')}</a></span>`;

  /* ================= My Team · route, shared header, Territory Summary (redesign · view 1) =================
     Everything for the redesign lives in this file so other modules are untouched.
     Achievement = GMV ÷ the full target for the period. Pace = GMV ÷ the target expected by now. They are never mixed. */
  // Header and filters match the Command Centre: title + period segment on the right, then one row of page filters
  // (Cluster · City · Dark store · Performance band · Cohort · Attendance · More filters). No page search, filter icon or date picker.
  P.route('team', { title: () => '', kicker: () => 'My Team', crumbs: () => [], render: renderTeam,
    hdr2: true, periodSeg: true, filters: ['cluster', 'city', 'store'] });
  // page filters: three visible like the Command Centre; Incentive gate, DS type and DS maturity sit under More filters
  // 24 Nov user: the header shows the standard five plus Incentive gate; DS type and DS maturity sit in Territory summary (they only shape that view)
  P.PAGE_F.team = ['band']; /* 24 Nov user: My Team filters are City, Dark store and Performance band; cohort, attendance and gate were not needed (attendance has its own tab) */
  const TM_MORE = [];
  // DS type / DS maturity apply only while Territory summary is open, so they never filter another view or page unseen
  (P.legacy = P.legacy || []).push((R) => { const f = P.S && P.S.f; if (f && !(R.name === 'team' && R.q.view === 'summary') && ((f.dstype || []).length || (f.maturity || []).length)) { f.dstype = []; f.maturity = []; } return null; });
  // cohort filter on this page lists the three incentive cohorts only (SEs without a cohort target aren't a cohort)
  if (P.FOPTS && P.FOPTS.cohort && !P.FOPTS.cohort._tm) { const o0 = P.FOPTS.cohort.opts; P.FOPTS.cohort.opts = () => o0().filter((o) => !(P.R && P.R.name === 'team' && o[0] === 'None')); P.FOPTS.cohort._tm = 1; }
  const moreBtn = () => {
    const n = TM_MORE.reduce((a, k) => a + ((P.S.f[k] || []).length), 0); const open = P.S.pop === 'tm-more';
    const sec = (k) => `<div class="tm-mf-s"><div class="tm-mf-h">${esc(P.FOPTS[k].l)}</div>${P.FOPTS[k].opts().map(([v, l, c]) => { const on = (P.S.f[k] || []).includes(v); return `<label class="opt ${on ? 'sel' : ''}"><input type="checkbox" data-act="ftoggle" data-k="${k}" data-v="${esc(v)}" ${on ? 'checked' : ''}> ${esc(l)}${c ? `<span class="c">${esc(c)}</span>` : ''}</label>`; }).join('')}</div>`;
    return `<span class="tm-mf" style="position:relative" data-stop="1"><button class="fbtn tm-mf-ic ${n ? 'on' : ''}" data-act="pop" data-id="${open ? '' : 'tm-more'}" aria-haspopup="true" aria-expanded="${open}" title="More Filters" aria-label="More Filters${n ? ' (' + n + ' selected)' : ''}">${P.ic('filter')}${n ? `<span class="n">${n}</span>` : ''}</button>
      ${open ? `<div class="pop r tm-mf-pop" data-stop="1">${TM_MORE.map(sec).join('')}<div class="pf"><span class="muted small">${n} selected</span><span>${n ? '<button class="linkbtn" data-act="tmMoreClear">Clear</button>' : ''}<button class="linkbtn" data-act="pop" data-id="">Done</button></span></div></div>` : ''}</span>`;
  };
  P.A.tmMoreClear = () => { TM_MORE.forEach((k) => { P.S.f[k] = []; }); if (P.cascade) P.cascade(); if (P.resetPages) P.resetPages(); P.keepPop = true; };
  // the shared filter row renders every page filter; on this page the extra three are folded into one More filters button
  P.after.push(() => { try {
    document.documentElement.classList.remove('tm-fhide');
    if (P.R.name !== 'team' || !TM_MORE.length) return; const row = document.querySelector('.fbar-main .fbar-f'); if (!row || row.querySelector('.tm-mf')) return;
    [...row.children].forEach((el) => { const b = el.querySelector('[data-id^="f-"]'); if (b && TM_MORE.includes(b.getAttribute('data-id').slice(2))) el.style.display = 'none'; });
    row.insertAdjacentHTML('beforeend', moreBtn());
  } catch (e) { /* headless */ } });
  // header search drives the All SEs table search (same state as the table's own search box)
  P.I.tmHq = (v) => {
    const t = P.S.t['tm-roster'] = P.S.t['tm-roster'] || { s: 'ach', d: 1, p: 0, q: '', sel: [], hid: null, ps: 25, g: null, open: {} }; t.q = v; t.p = 0;
    if ((P.R.q.view || 'all') !== 'all') { P.go('#/team' + P.qs(Object.assign({}, P.R.q, { view: 'all' }))); return false; }
  };
  try { document.addEventListener('keydown', (ev) => { if ((ev.metaKey || ev.ctrlKey) && (ev.key === 'k' || ev.key === 'K')) { const el = document.getElementById('tm-hq'); if (el) { ev.preventDefault(); el.focus(); } } }); } catch (e) { /* headless */ }

  Object.assign(P.S.tm, { sel: P.S.tm.sel || null, open: P.S.tm.open || null, side: P.S.tm.side || 'drivers', tsort: P.S.tm.tsort || { k: 'prio', d: 1 }, thid: P.S.tm.thid || {}, tq: P.S.tm.tq || '', loading: false });

  P.css(`
  .tm-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
  .tm-k{display:flex;flex-direction:column;gap:6px;padding:12px 14px;border-radius:var(--r-lg);background:var(--surface);box-shadow:var(--shadow-card);border:1px solid rgba(22,58,127,.05);color:var(--ink);text-decoration:none!important;min-width:0;transition:box-shadow .15s,border-color .15s}
  .tm-k:hover{border-color:#d6e1f8}
  .tm-kh{display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:700;color:var(--muted)}.tm-kh .per{margin-left:auto;font-size:11px;font-weight:600;color:var(--faint);white-space:nowrap}
  .tm-kv{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.tm-kv b{font-size:24px;font-weight:800;letter-spacing:-.02em;line-height:1.1}.tm-kv span{font-size:12px;color:var(--muted);font-weight:600}
  .tm-bar{position:relative;height:6px;border-radius:99px;background:var(--line-2)}.tm-bar>i{position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:var(--grad-bar);max-width:100%}
  .tm-bar>i,.tm-bar>i.gold,.tm-bar>i.green,.tm-bar>i.red,.tm-bar>i.orange{background:linear-gradient(90deg,#9db7ec 0%,#7d9de0 45%,#5b80d0 80%,#3d63b8 100%)}
  .tm-bar>b{position:absolute;top:-4px;bottom:-4px;width:2px;margin-left:-1px;background:var(--ink);opacity:.6;border-radius:2px}
  .tm-bar>u{position:absolute;top:-4px;bottom:-4px;width:0;border-left:2px dotted var(--muted);opacity:.9}
  .tm-kf{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11.5px;color:var(--muted)}.tm-kf .sp{flex:1}
  .tm-pp{font-weight:700;font-size:11.5px;padding:1px 7px;border-radius:99px;white-space:nowrap}.tm-pp.up{color:var(--green);background:var(--green-50)}.tm-pp.dn{color:var(--red);background:var(--red-50)}.tm-pp.fl{color:var(--muted);background:var(--surface-2)}
  .tm-wf{display:grid;grid-template-columns:1.05fr 1.2fr 1.45fr 1.1fr;gap:0;padding:12px 4px}
  .tm-wf>.g{padding:2px 16px;border-left:1px solid var(--line-2);min-width:0;display:flex;flex-direction:column;gap:6px}.tm-wf>.g:first-child{border-left:0}
  .tm-wf .gl{font-size:11px;font-weight:700;color:var(--muted);letter-spacing:.04em;text-transform:uppercase}
  .tm-wf .big{display:flex;align-items:baseline;gap:6px;color:var(--ink);text-decoration:none}.tm-wf .big b{font-size:22px;font-weight:800;letter-spacing:-.02em}.tm-wf .big span{font-size:12px;color:var(--muted);font-weight:600}
  .tm-wf .mini{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px}.tm-wf .mini a{color:var(--body);text-decoration:none;white-space:nowrap}.tm-wf .mini a:hover{color:var(--blue)}.tm-wf .mini a b{font-weight:800;color:var(--ink)}
  .tm-wf .mini a.crit b{color:var(--red)}.tm-wf .mini a.warn b{color:var(--orange)}.tm-wf .mini a.pos b{color:var(--green)}.tm-wf .mini a.info b{color:var(--blue-600)}
  .tm-stack{display:flex;height:10px;border-radius:99px;overflow:hidden;background:var(--line-2);gap:2px}.tm-stack a{display:block;height:100%;min-width:3px}
  .tm-foot{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;font-size:11.5px;color:var(--muted);padding:8px 16px 0;border-top:1px solid var(--line-2);margin-top:10px;grid-column:1/-1}
  .tm-stick{position:sticky;top:var(--tm-top,0px);z-index:20;background:#fff;margin:-4px -2px 0;padding:0 2px;display:flex;align-items:flex-end;gap:12px;border-bottom:1px solid var(--line)}
  .tm-stick .tabs{border-bottom:0;flex:1;min-width:0}
  .tm-stick .ctx{display:none;align-items:center;gap:6px;font-size:12px;color:var(--muted);padding:0 4px 10px;white-space:nowrap}.tm-stick .ctx b{color:var(--ink)}
  html.tm-stuck .tm-stick .ctx{display:flex}html.tm-stuck .tm-stick{box-shadow:0 8px 14px -14px rgba(15,43,97,.45)}
  /* tabs sit on the page canvas (no white strip); a solid fill returns only while they're stuck, so scrolled content doesn't show through */
  .r-team .tm-stick{background:transparent}html.tm-stuck .r-team .tm-stick{background:var(--canvas,#f9fafc)}
  .tm-ts{display:grid;grid-template-columns:minmax(0,1fr) 352px;gap:16px;align-items:start}
  .card.tm-side{padding:14px 16px}.tm-side .ch{display:flex;gap:8px;align-items:flex-start}.tm-side .pills{flex-wrap:nowrap;flex:none}.tm-side .pills button{padding:4px 10px;font-size:12px}
  .tm-tbl table.t td,.tm-tbl table.t th{padding-left:8px;padding-right:8px}
  .card.tm-side{position:sticky;top:calc(var(--tm-top,0px) + 56px);max-height:calc(100vh - var(--tm-top,0px) - 72px);overflow:auto}
  /* Territory summary v12: full-width table, View by in the card header, attention rows with a soft red wash */
  .r-team .ts12-tc>.ch{align-items:center;flex-wrap:wrap;gap:10px}.r-team .ts12-tc>.ch .acts{display:flex;align-items:center;gap:10px}
  .r-team .ts12-lv{display:flex;align-items:center;gap:8px}.r-team .ts12-lv .lab{font-size:12px;color:#6d7794;white-space:nowrap}
  .r-team .ts12-dr{display:inline-flex;align-items:center;gap:4px;font-weight:600;color:#163a7f;background:#eef3fd;border-radius:6px;padding:1px 4px 1px 8px}.r-team .ts12-dr .linkbtn{display:grid;place-items:center;width:18px;height:18px;padding:0}
  .r-team .ts7-tbl table.t tr.att td{background:transparent}
  .r-team .ts7-tbl table.t tr.rw.att{background:linear-gradient(90deg,rgba(229,72,77,.085) 0%,rgba(229,72,77,.035) 45%,rgba(229,72,77,0) 85%)}
  .r-team .ts7-tbl table.t tr.att td.nm{background:#fdf2f2!important;box-shadow:inset 3px 0 0 #e5484d,1px 0 0 #f3e3e3!important}
  .r-team .ts7-tbl table.t tr.att td.ts7-ac{background:#fff}
  .r-team .ts7-tbl table.t tr.rw.att:hover{background:linear-gradient(90deg,rgba(229,72,77,.13) 0%,rgba(229,72,77,.05) 45%,rgba(229,72,77,.01) 85%)}.r-team .ts7-tbl table.t tr.rw.att:hover td.nm{background:#fbeaea!important}
  .r-team .ts7-tbl table.t tr.rw.att.sel{background:none}.r-team .ts7-tbl table.t tr.rw.att.sel td{background:#eef3fd!important}.r-team .ts7-tbl table.t tr.rw.att.sel td.nm{box-shadow:inset 3px 0 0 #163a7f,1px 0 0 #eef0f4!important}
  .ts7-kvs.ts12-kvs{grid-template-columns:repeat(4,minmax(0,1fr))!important}
  @media (max-width:900px){.r-team .ts12-tc>.ch .acts{width:100%}.r-team .ts12-lv{flex:1;min-width:0}.r-team .ts12-lv .lab{display:none}.r-team .ts12-lv .pills{flex-wrap:nowrap;overflow-x:auto;max-width:100%}.r-team .ts12-lv .pills>*{white-space:nowrap}.ts7-kvs.ts12-kvs{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
  /* v13 territory toolbar on the heading row + understated attention rows */
  .r-team .ts13-tc>.ch{align-items:center;gap:12px;flex-wrap:wrap;padding-bottom:14px!important;margin-bottom:0!important;border-bottom:1px solid #eef0f4}
  .ts13-ctl{display:flex;align-items:center;gap:8px}
  .ts13-gb{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 4px 0 10px;border:1px solid #e8ebf1;border-radius:8px;background:#f6f8fc;font-size:12px;color:#6d7794;white-space:nowrap}.ts13-gb select{border:0;background:transparent;font:inherit;font-size:13px;font-weight:600;color:#14224a;height:30px;cursor:pointer;padding-right:2px}
  .r-team .ts13-tc .ts7-tbl table.t thead th:not(.nm){white-space:normal;line-height:1.3;vertical-align:bottom}
  .r-team .ts13-tc .ts7-tbl table.t td.nm .ts9-why{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:200px;display:block}
  .r-team .ts13-tc .ts7-tbl table.t td.num:nth-last-child(2){padding-right:18px}
  .ts13-q{position:relative;display:inline-flex;align-items:center}.ts13-q svg{position:absolute;left:10px;width:15px;height:15px;color:#6d7794;pointer-events:none}
  .ts13-q input{height:34px;width:220px;border:1px solid #e8ebf1;border-radius:8px;padding:0 10px 0 32px;font:inherit;font-size:13px;background:#fff;outline:0}.ts13-q input:focus{border-color:#8fb0e8;box-shadow:0 0 0 3px rgba(22,58,127,.08)}
  .ts13-vw{display:inline-flex;border:1px solid #e8ebf1;border-radius:8px;overflow:hidden;background:#fff}
  .ts13-vw button{width:34px;height:32px;display:grid;place-items:center;border:0;background:none;color:#6d7794;cursor:pointer}.ts13-vw button+button{border-left:1px solid #e8ebf1}.ts13-vw button svg{width:16px;height:16px}
  .ts13-vw button:hover{color:#14224a;background:#f6f8fc}.ts13-vw button.on{background:#eef3fd;color:#163a7f}
  .ts13-ctl .btn.icon{width:34px;height:34px;border-radius:8px!important;display:grid;place-items:center;padding:0}
  .r-team .ts7-tbl table.t tr.rw.att,.r-team .ts7-tbl table.t tr.rw.att:hover{background:none!important}
  .r-team .ts7-tbl table.t tr.rw.att td,.r-team .ts7-tbl table.t tr.rw.att td.nm,.r-team .ts7-tbl table.t tr.rw.att td.ts7-ac{background:#fdf6f6!important}
  .r-team .ts7-tbl table.t tr.rw.att td.nm{box-shadow:inset 1px 0 0 rgba(229,72,77,.45),1px 0 0 #f3e8e8!important}
  .r-team .ts7-tbl table.t tr.rw.att:hover td,.r-team .ts7-tbl table.t tr.rw.att:hover td.nm,.r-team .ts7-tbl table.t tr.rw.att:hover td.ts7-ac{background:#fbf0f0!important}
  .r-team .ts7-tbl table.t tr.rw.att.sel td,.r-team .ts7-tbl table.t tr.rw.att.sel td.nm,.r-team .ts7-tbl table.t tr.rw.att.sel td.ts7-ac{background:#eef3fd!important}
  .r-team .ts7-tbl table.t tr.rw.att.sel td.nm{box-shadow:inset 3px 0 0 #163a7f,1px 0 0 #eef0f4!important}
  .r-team .ts9-card.att{background:#fdf6f6;border-color:#f3dede;box-shadow:inset 1px 0 0 rgba(229,72,77,.45)}
  .ts9-fh .ts13-ctl{flex-wrap:wrap}
  @media (max-width:900px){.ts13-ctl{width:100%}.ts13-q{flex:1}.ts13-q input{width:100%}}
  .r-team .tm13-two{display:flex!important;flex-direction:column;gap:16px}
  .r-team .tm13-two .ts7-rec .ts7-ras{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
  .r-team .tm13-two .ts7-rec .ts7-ra{height:100%;box-sizing:border-box}.r-team .tm13-two .ts7-rec .ts7-ra p{flex:1}.r-team .tm13-two .ts7-rec .ts7-ra .btn{align-self:flex-start}
  @media (max-width:900px){.r-team .tm13-two .ts7-rec .ts7-ras{grid-template-columns:minmax(0,1fr)}}
  .r-team .tm13-comp{display:flex;flex-direction:column;gap:12px;padding:18px 20px!important}
  .r-team .tm13-h{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.r-team .tm13-h h3{margin:0;font-size:16px;font-weight:600;color:#14224a}.r-team .tm13-h .muted{font-size:12.5px}.r-team .tm13-h .sp{flex:1}
  .r-team .tm13-comp .ts7-stack{height:30px}
  .r-team .tm12-tag{text-transform:none!important;letter-spacing:0;font-style:normal;font-size:10.5px;font-weight:600;letter-spacing:.02em;text-transform:none;color:#6d7794;background:#f1f3f7;border-radius:99px;padding:1px 7px;margin-left:6px;vertical-align:1px}
  .r-team .tm12-kpis .c5-kpi.crit .c5-hero>b{color:#c8423b}.r-team .tm12-kpis .c5-kpi.warn .c5-hero>b{color:#b45309}
  .r-team .tm12-snap{display:flex;flex-direction:column;gap:18px}
  .r-team .tm12-h{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}
  .r-team .tm12-b{display:flex;flex-direction:column;gap:8px;min-width:0}
  .r-team .tm12-bh{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.r-team .tm12-bh span{font-size:13px;font-weight:600;color:#14224a}.r-team .tm12-bh i{font-style:normal;font-size:12px;color:#6d7794}
  .r-team .tm12-stack{height:28px}
  .r-team .tm12-note{font-size:11.5px;color:#6d7794}
  .r-team .tm12-why{display:flex;flex-direction:column;gap:2px}
  .r-team a.tm12-w{display:grid;grid-template-columns:minmax(0,220px) minmax(0,1fr) 40px;align-items:center;gap:10px;padding:6px 8px;margin:0 -8px;border-radius:6px;text-decoration:none;color:#374151;font-size:12.5px}
  .r-team a.tm12-w:hover{background:#f6f8fc}.r-team a.tm12-w .t{height:8px;border-radius:4px;background:#f1f3f7;overflow:hidden}.r-team a.tm12-w .t i{display:block;height:100%;background:#c8423b;opacity:.75;border-radius:4px}
  .r-team a.tm12-w b{text-align:right;color:#14224a;font-weight:600}
  @media (max-width:900px){.r-team .tm12-h,.r-team .tm12-why{grid-template-columns:minmax(0,1fr)}}
  .r-team .tm-mf-pop{min-width:260px;max-height:420px;overflow:auto;padding:6px 4px}.r-team .tm-mf-h{font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);padding:8px 10px 4px}.r-team .tm-mf-s+.tm-mf-s{border-top:1px solid var(--line);margin-top:4px}
  .tm-tbl td.nm{position:sticky;left:0;background:#fff;z-index:1}.tm-tbl th.nm{position:sticky;left:0;z-index:3}
  .tm-tbl tr.rw.sel td{background:#f3f7ff}.tm-tbl tr.rw.sel td.nm{box-shadow:inset 3px 0 0 var(--blue)}
  .tm-tbl tr.rw:hover td{background:#f7f9ff}
  .tm-tog{width:22px;height:22px;border-radius:6px;border:0;background:none;display:inline-grid;place-items:center;color:var(--muted);cursor:pointer;vertical-align:middle;margin:-2px 4px 0 -4px}.tm-tog:hover{background:var(--surface-2);color:var(--ink)}
  .tm-tog svg{width:14px;height:14px;transition:transform .15s}.tm-tog[aria-expanded="true"] svg{transform:rotate(90deg)}
  .tm-ach{display:flex;align-items:center;gap:8px;min-width:128px}.tm-ach .tm-bar{flex:1;min-width:70px}.tm-ach .v{font-weight:800;width:40px;text-align:right}
  .tm-att{display:inline-flex;align-items:center;gap:4px;font-weight:800;padding:1px 8px;border-radius:99px;text-decoration:none!important}.tm-att.crit{background:var(--red-50);color:var(--red)}.tm-att.warn{background:var(--orange-50);color:var(--orange)}
  .tm-exp>td{background:#fbfcff!important;padding:0!important;border-bottom:1px solid var(--line)!important}
  .tm-exp .in{position:sticky;left:0;width:var(--tm-sw,100%);padding:14px 16px;display:grid;grid-template-columns:1fr 1.1fr 1.15fr 1.25fr;gap:18px;white-space:normal;box-sizing:border-box}
  .tm-exp .blk{display:flex;flex-direction:column;gap:6px;min-width:0;font-size:12.5px}.tm-exp .bh{font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}
  .tm-exp .kv3{display:grid;grid-template-columns:auto 1fr;gap:3px 10px}.tm-exp .kv3 span{color:var(--muted)}.tm-exp .kv3 b{text-align:right;font-weight:700}
  .tm-exp .acts{grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap;align-items:center;border-top:1px solid var(--line-2);padding-top:10px}
  .tm-exp .who-s{display:flex;align-items:center;gap:6px;justify-content:space-between}.tm-exp .who-s button{border:0;background:none;padding:0;color:var(--blue-600);font:inherit;font-weight:700;cursor:pointer;text-align:left}
  .tm-leg{display:flex;flex-wrap:wrap;gap:2px 10px;font-size:11.5px;color:var(--muted)}.tm-leg i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:4px}
  .tm-sec{display:flex;flex-direction:column;gap:7px;padding:10px 0;border-top:1px solid var(--line-2)}.tm-sec:first-of-type{border-top:0;padding-top:4px}
  .tm-sh{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}
  .tm-tag{font-size:10.5px;font-weight:700;padding:1px 7px;border-radius:99px;text-transform:none;letter-spacing:0}.tm-tag.obs{background:var(--surface-2);color:var(--body)}.tm-tag.hyp{background:linear-gradient(100deg,#e6eeff,#fff3cc);color:var(--blue-700)}
  .tm-fac{display:grid;grid-template-columns:22px 1fr;gap:8px;align-items:start;font-size:12.5px}.tm-fac .n{width:20px;height:20px;border-radius:50%;background:var(--surface-2);display:grid;place-items:center;font-size:11px;font-weight:800;color:var(--muted)}
  .tm-fac b{display:block;font-weight:700}.tm-fac .m{color:var(--muted);font-size:12px}
  .tm-pl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.tm-pl>div{display:flex;flex-direction:column;gap:1px;background:var(--surface-2);border-radius:10px;padding:7px 9px}.tm-pl span{font-size:11px;color:var(--muted);font-weight:600}.tm-pl b{font-size:15px;font-weight:800}
  .tm-pipe{display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px dashed #cfdaf3;border-radius:10px;background:#fbfcff;font-size:12.5px}
  .tm-pipe b{font-weight:800}.tm-chips{display:flex;flex-wrap:wrap;gap:6px}.tm-chips a{font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:99px;background:var(--surface-2);color:var(--body);text-decoration:none}.tm-chips a:hover{background:var(--tint);color:var(--blue)}
  .tm-say{font-size:13px;line-height:1.5;color:var(--ink)}
  .tm-ins{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
  .tm-in{display:flex;flex-direction:column;gap:6px;padding:12px 14px;border-radius:var(--r-md);border:1px solid var(--line);background:#fff;min-width:0}
  .tm-in .t{font-weight:800;font-size:13.5px;display:flex;gap:6px;align-items:center}.tm-in .t i{width:8px;height:8px;border-radius:50%;flex:none}
  .tm-in .d{font-size:12.5px;color:var(--body)}.tm-in .m{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:11.5px;color:var(--muted)}.tm-in .f{display:flex;align-items:center;gap:8px;margin-top:auto;padding-top:4px}
  .tm-avs{display:flex}.tm-avs .av{margin-left:-6px;border:2px solid #fff}.tm-avs .av:first-child{margin-left:0}
  .tm-skel{display:block;height:14px;border-radius:6px;background:linear-gradient(90deg,var(--line-2),#f7f9fc,var(--line-2));background-size:200% 100%;animation:tmSk 1.1s linear infinite}
  @keyframes tmSk{to{background-position:-200% 0}}
  .tm-aiq{display:flex;flex-direction:column;gap:6px}.tm-aiq button{text-align:left;border:1px solid var(--line);background:#fff;border-radius:10px;padding:9px 12px;font:inherit;font-weight:600;color:var(--ink);cursor:pointer}.tm-aiq button:hover,.tm-aiq button.on{border-color:#c9d7f5;background:var(--tint)}
  .tm-ans{border-radius:12px;padding:12px 14px;background:var(--grad-ai-soft);border:1px solid #dfe7fb;display:flex;flex-direction:column;gap:8px;font-size:13px}
  @media (max-width:1280px){.tm-ts{grid-template-columns:minmax(0,1fr)}.card.tm-side{position:static;max-height:none}.tm-ins{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media (max-width:1100px){.tm-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.tm-wf{grid-template-columns:1fr 1fr}.tm-wf>.g:nth-child(3){border-left:0}.tm-wf>.g{padding:8px 14px}.tm-exp .in{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media (max-width:820px){.tm-stick{top:0}.card.tm-side{position:static}}
  @media (max-width:640px){.tm-kpis,.tm-wf,.tm-ins,.tm-exp .in{grid-template-columns:minmax(0,1fr)}.tm-wf>.g{border-left:0;border-top:1px solid var(--line-2)}.tm-wf>.g:first-child{border-top:0}}
  .tm-snap{padding:20px 22px 18px;border:1px solid var(--line);box-shadow:none}
  .tm-snap-h{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap}.tm-snap-h h2{font-size:17px;font-weight:800;margin:0}.tm-snap-h span{font-size:13px;color:var(--muted)}
  .tm-snap-k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;padding:22px 0 20px;border-bottom:1px solid var(--line-2)}
  .tm-snap-k a{display:flex;flex-direction:column;gap:4px;padding:2px 14px;margin:0 -14px;border-radius:12px;color:var(--ink);text-decoration:none!important}.tm-snap-k a:hover{background:var(--surface-2)}
  .tm-snap-k .l{font-size:13.5px;color:var(--muted);font-weight:600}.tm-snap-k b{font-size:30px;font-weight:800;letter-spacing:-.02em;line-height:1.15}.tm-snap-k b.crit{color:var(--red-600)}.tm-snap-k .s{font-size:12.5px;color:var(--muted)}
  .tm-snap-d{padding-top:16px;display:flex;flex-direction:column;gap:10px}.tm-snap-d h3{font-size:15px;font-weight:800;margin:0;display:flex;align-items:center;gap:6px}
  .tm-snap-bar{display:flex;gap:3px;height:12px;border-radius:99px;overflow:hidden;background:var(--line-2)}.tm-snap-bar a{display:block;height:100%;min-width:4px}
  .tm-snap-leg{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px 16px;font-size:13px}.tm-snap-leg a{display:inline-flex;align-items:center;gap:6px;color:var(--ink);text-decoration:none}.tm-snap-leg a:hover{color:var(--blue)}.tm-snap-leg i{width:9px;height:9px;border-radius:50%}
  .tm-snap-d p{margin:0;font-size:12.5px;color:var(--muted)}
  @media (max-width:640px){.tm-snap-k{grid-template-columns:minmax(0,1fr)}.tm-snap-leg{justify-content:flex-start}}
  `);

  // keep the tab bar pinned just under the sticky page header; size expanded rows to the visible table width
  P.after.push(() => {
    try {
      const st = document.querySelector('.tm-stick'); const de = document.documentElement;
      if (!st) { de.classList.remove('tm-stuck'); return; }
      const top = document.querySelector('.top'); const sticky = top && getComputedStyle(top).position === 'sticky';
      de.style.setProperty('--tm-top', (sticky ? top.getBoundingClientRect().height : 0) + 'px');
      const sc = document.querySelector('#tm-terr .tscroll'); if (sc) sc.style.setProperty('--tm-sw', sc.clientWidth + 'px');
      tmStuck();
    } catch (e) { /* headless */ }
  });
  function tmStuck() { try { const st = document.querySelector('.tm-stick'); const de = document.documentElement; if (!st) { de.classList.remove('tm-stuck'); return; } const top = parseFloat(getComputedStyle(de).getPropertyValue('--tm-top')) || 0; de.classList.toggle('tm-stuck', window.scrollY > 0 && st.getBoundingClientRect().top <= top + 1); } catch (e) { /* noop */ } }
  try { window.addEventListener('scroll', tmStuck, { passive: true }); window.addEventListener('resize', () => { const sc = document.querySelector('#tm-terr .tscroll'); if (sc) sc.style.setProperty('--tm-sw', sc.clientWidth + 'px'); }); } catch (e) { /* no window */ }

  /* ---------- period maths ---------- */
  // per-render cache: P.per() and the per-SE issue list are read thousands of times in one render
  let PR = null, ISS = new Map();
  const fresh = () => { PR = P.per(); ISS = new Map(); };
  const per = () => PR || P.per();
  const PK = () => per().cur;
  const fullDays = () => ({ today: 1, yday: 1, week: P.wk().len, mtd: D.monthDays, lm: D.monthDays })[PK()] || D.monthDays;
  const sv = (s, m, k) => P.pv(s, m, k || PK());
  const fullT = (s) => s.target.gmv / D.monthDays * fullDays();          // assigned target for the whole period
  const fullPT = (s) => s.target.partnr / D.monthDays * fullDays();
  const expNR = (s) => (s.target.newc + s.target.react) / D.monthDays * (D.periodDays[PK()] || D.elapsedDays); // new + reactivated expected by now
  const convOf = (o, v, c) => ((v + c * 0.4) ? o / (v + c * 0.4) : 0);
  const paceP = (s) => sv(s, 'gmv') / Math.max(1, sv(s, 'tgt'));
  const offDuty = (s) => PK() === 'today' && (s.att.status === 'leave' || s.att.status === 'off');
  const RED = () => P.cfg('bucket_red_below');
  const ISSUE = { pace: 'Behind expected pace', visits: 'Visit completion under 60%', slide: 'GMV down 10%+ vs comparison' };
  const attnRule = () => `Needs attention = any of: below ${P.pct(RED())} of expected sales by now (New SEs excluded while ramping up) · visit completion under 60% (not used for Today · too early in the day) · GMV down 10% or more ${P.per().cmpL}`;
  // actionable performance issues for one SE in the selected period
  const issues = (s) => { if (!ISS.has(s.id)) ISS.set(s.id, issues0(s)); return ISS.get(s.id); };
  const issues0 = (s) => {
    if (offDuty(s)) return [];
    const out = []; const vp = sv(s, 'visitsP');
    if (s.band !== 'new' && paceP(s) < RED()) out.push('pace');
    if (PK() !== 'today' && vp >= 3 && sv(s, 'visitsC') / vp < 0.6) out.push('visits'); // intraday visit completion is too early to judge
    const c = P.chg(sv(s, 'gmv'), sv(s, 'gmv', per().cmp)); if (c != null && c <= -0.1) out.push('slide');
    return out;
  };
  /* Needs attention (whole page): one SE counted once, for any actionable reason. Reasons can overlap.
     perf = the existing performance rule (issues) · followup = 6+ overdue customer follow-ups/tasks (finding rule) ·
     attend = not checked in after reporting time + 15 min, or absent with visits planned today · prio = high-priority visit missed or skipped today */
  const pastRep = () => { const [h, m] = String(P.cfg('reporting_time') || '08:00').split(':').map(Number); return D.nowMin > h * 60 + m + (+P.cfg('late_grace_min') || 0); };
  const prioMiss = (s) => (D.beats[s.id] ? D.beats[s.id].visits.filter((v) => v.prio === 'High' && (v.status === 'missed' || v.status === 'skipped')).length : 0);
  function attnR(s) {
    const out = [];
    if (issues(s).length) out.push('perf');
    if (M(s).f.some((x) => x.k === 'followup')) out.push('followup');
    const b = D.beats[s.id];
    if ((s.att.status === 'nci' && pastRep()) || (s.att.status === 'absent' && b && b.visits.some((v) => v.status !== 'done'))) out.push('attend');
    if (on(s) && prioMiss(s)) out.push('prio');
    return out;
  }
  const ATTN = { perf: 'Performance issues', followup: 'Missed customer follow-ups', attend: 'Attendance and coverage gaps', prio: 'Priority visits at risk' };
  const ATTN_T = { perf: () => attnRule(), followup: () => '6 or more customer follow-ups or tasks overdue', attend: () => `Not checked in by ${P.cfg('reporting_time') || '10:30'}, or absent with visits planned today`, prio: () => 'A high-priority beat visit missed or skipped today' };
  const attnAll = () => `Needs attention = any of: ${Object.keys(ATTN).map((k) => ATTN[k].toLowerCase()).join(' · ')}. Counted once per SE.`;
  const regularDue = (m) => m.life === 'active' && m.potential === 'High' && m.lastOrderDays >= 7; // same rule as Customers › Opportunities › Retention
  const OPPK = [['reactivation', 'Win back'], ['first_order', 'First order'], ['partnr_switch', 'Partnr Switch'], ['add_line', 'Add line']]; // growth opportunities (Repeat = keep the weekly order, not new potential)
  let mechIdx = null, mechKey = '';
  const mechsOf = (xs) => {
    const key = D.mechanics.length + ':' + D.mechanics.reduce((a, m) => a + (m.se ? m.se.length : 0), 0);
    if (key !== mechKey) { mechIdx = P.groupBy(D.mechanics.filter((m) => m.se), (m) => m.se); mechKey = key; }
    return xs.flatMap((s) => mechIdx[s.id] || []);
  };

  /* ---------- territory aggregate (one function feeds the table, expanded rows, drivers, pipeline and AI answers) ---------- */
  function terr(id, name, xs) {
    const pr = per(); const t = (m) => P.tot(xs, m, pr.cur), c = (m) => P.tot(xs, m, pr.cmp);
    const gmv = t('gmv'), exp = t('tgt'), tgt = P.sum(xs, fullT), gmvC = c('gmv');
    const vp = t('visitsP'), vc = t('visitsC'), vpC = c('visitsP'), vcC = c('visitsC');
    const mechs = mechsOf(xs); const opps = mechs.filter((m) => OPPK.some(([k]) => k === m.opp));
    const iss = xs.map((s) => [s, issues(s)]).filter(([, i]) => i.length);
    const band = { red: 0, yellow: 0, green: 0, new: 0 }; xs.forEach((s) => { band[s.band]++; });
    return {
      id, name, xs, n: xs.length, inn: xs.filter(on).length, nci: xs.filter((s) => s.att.status === 'nci' || s.att.status === 'absent').length,
      gmv, exp, tgt, gmvC, ach: tgt ? gmv / tgt : 0, pace: exp ? gmv / exp : 0, expShare: tgt ? Math.min(1, exp / tgt) : 0, rem: Math.max(0, tgt - gmv), var: P.chg(gmv, gmvC),
      partnr: t('partnr'), ptgt: P.sum(xs, fullPT), share: gmv ? t('partnr') / gmv : 0, shareC: gmvC ? c('partnr') / gmvC : 0,
      newc: t('newc'), react: t('react'), nr: t('newc') + t('react'), nrC: c('newc') + c('react'), nrExp: P.sum(xs, expNR),
      vp, vc, vcr: vp ? vc / vp : 0, vcrC: vpC ? vcC / vpC : 0, conv: convOf(t('orders'), vc, t('calls')), convC: convOf(c('orders'), vcC, c('calls')),
      orders: t('orders'), buyers: t('buyers'), buyersC: c('buyers'), calls: t('calls'),
      attn: iss.map(([s]) => s), iss, band, behind: xs.filter((s) => issues(s).includes('pace')),
      mechs, opps, pipe: P.sum(opps, 'oppValue'), due: mechs.filter(regularDue),
      lapsing: mechs.filter((m) => m.life === 'atrisk' || m.life === 'inactive').length / Math.max(1, mechs.length),
      gateLocked: xs.filter((s) => s.gate === 'locked').length, stores: P.uniq(xs.map((s) => s.store)).length,
    };
  }
  const GRP = {
    cluster: { l: 'Cluster', key: (s) => s.cluster, lab: (k) => (D.clusterById[k] || {}).full || k },
    city: { l: 'City', key: (s) => s.city, lab: (k) => (D.cityById[k] || {}).name || k },
    store: { l: 'Dark store', key: (s) => s.store, lab: (k) => P.storeName(k) },
    cohort: { l: 'Cohort', key: (s) => s.cohort, lab: (k) => (k === 'None' ? 'No target' : k + ' cohort') },
  };
  // drill-down (cluster → cities / dark stores, city → dark stores) narrows the table only; page filters stay as they are
  const drillSes = (ses) => { const d = P.S.tm.drill; if (!d) return ses; const xs = ses.filter((s) => s[d.k] === d.id); if (!xs.length) { P.S.tm.drill = null; return ses; } return xs; };
  function terrRows(ses) { const gk = P.S.tm.grp; const g = GRP[gk] || GRP.store; const xs = drillSes(ses).filter((s) => gk !== 'cohort' || s.cohort !== 'None'); return Object.entries(P.groupBy(xs, g.key)).map(([k, ys]) => terr(k, g.lab(k), ys)); }
  // geography (or cohort) query that drill-downs carry; period is global so it always travels
  const geoQ = (id) => ({ [P.S.tm.grp === 'cohort' ? 'cohort' : P.S.tm.grp]: id });
  const withQ = (base, q) => base + (base.includes('?') ? '&' : '?') + P.qs(q).replace(/^\?/, '');
  const seList = (xs, label) => '#/team' + P.qs({ view: 'all', ids: xs.map((s) => s.id).join(','), focus: label });
  const ppDelta = (a, b) => { if (b == null || !isFinite(b) || !isFinite(a)) return '<span class="tm-pp fl">—</span>'; const d = (a - b) * 100; const fl = Math.abs(d) < 0.25; return `<span class="tm-pp ${fl ? 'fl' : d > 0 ? 'up' : 'dn'}" title="${esc(P.per().cmpL)}">${fl ? '' : d > 0 ? '▲ ' : '▼ '}${Math.abs(d).toFixed(1)} pp</span>`; };
  const bar = (v, o = {}) => `<div class="tm-bar" title="${esc(o.title || P.pct(v))}"><i class="${o.tone || P.ragBar(v)}" style="width:${Math.max(0, Math.min(100, v * 100)).toFixed(1)}%"></i>${o.exp != null ? `<u style="left:${Math.min(100, o.exp * 100).toFixed(1)}%" title="Expected by now"></u>` : ''}${o.marker ? `<b style="left:${Math.min(100, o.marker * 100).toFixed(1)}%" title="100% of target"></b>` : ''}</div>`;
  /* ---------- v6 visual helpers (Warehouse KPI cards, Ledgers snapshot strip, Stock-health gauge) · local to this module ---------- */
  const BANDC = [['green', 'On track', '#16a34a'], ['yellow', 'Behind', '#9db7ec'], ['red', 'Far behind', '#3d63b8'], ['new', 'New', '#5aa9e6']];
  // plain coloured delta: "▲ 3.6% vs last week"
  const dlt = (cur, prev, o = {}) => { const c = P.chg(cur, prev); if (c == null || !isFinite(c)) return `<span class="tm5-d fl">No comparison</span>`; const flat = Math.abs(c) < 0.0005; const good = o.inv ? c < 0 : c > 0;
    return `<span class="tm5-d ${flat ? 'fl' : good ? 'up' : 'dn'}" title="${esc(o.t || '')}"><b>${flat ? '' : c > 0 ? '▲ ' : '▼ '}${(Math.abs(c) * 100).toFixed(1)}%</b> ${esc(o.l || '')}</span>`; };
  const dpp = (a, b, l) => { if (b == null || !isFinite(b) || !isFinite(a)) return `<span class="tm5-d fl">No comparison</span>`; const d = (a - b) * 100; const fl = Math.abs(d) < 0.25;
    return `<span class="tm5-d ${fl ? 'fl' : d > 0 ? 'up' : 'dn'}"><b>${fl ? '' : d > 0 ? '▲ ' : '▼ '}${Math.abs(d).toFixed(1)} pp</b> ${esc(l || '')}</span>`; };
  // mini bars (Warehouse "Inventory in hand"): highlighted bar in navy, others soft; hatched = comparison
  const miniBars = (vals, labels, o = {}) => { const max = Math.max(1, ...vals); const hi = o.hi == null ? vals.length - 1 : o.hi;
    return `<div class="tm5-mb" role="img" aria-label="${esc(o.aria || '')}" title="${esc(o.t || '')}">${vals.map((v, i) => `<div class="c ${i === hi ? 'on' : ''} ${(o.hatch || []).includes(i) ? 'h' : ''}"><i style="height:${Math.max(4, v / max * 100).toFixed(1)}%"></i><span>${esc(labels[i] || '')}</span></div>`).join('')}</div>`; };
  // sparkline with a dashed comparison and a "now" marker (Warehouse "Product checked in")
  const spark = (vals, cmp, o = {}) => { const W = 120, H = 44; const all = vals.concat(cmp || []).filter((v) => v != null && isFinite(v)); const max = Math.max(...all), min = Math.min(...all); const rg = (max - min) || 1;
    const pt = (v, i, n) => [(W * i / Math.max(1, n - 1)), H - 5 - (H - 12) * (v - min) / rg]; const P1 = vals.map((v, i) => pt(v, i, vals.length)); const last = P1[P1.length - 1];
    const cmpP = cmp ? `<path d="${P.ch.smooth(cmp.map((v, i) => pt(v, i, cmp.length)))}" fill="none" stroke="#9fb3d9" stroke-width="1.5" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>` : '';
    return `<div class="tm5-sp" role="img" aria-label="${esc(o.aria || '')}" title="${esc(o.t || '')}"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${cmpP}<path d="${P.ch.smooth(P1)}" fill="none" stroke="#163a7f" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg><u style="left:${(last[0] / W * 100).toFixed(1)}%"></u><b style="left:${(last[0] / W * 100).toFixed(1)}%;top:${(last[1] / H * 100).toFixed(1)}%"></b></div>`; };
  // small semicircle gauge for one rate
  const miniGauge = (p, big, sub, tone) => { const q = Math.max(0, Math.min(1, p || 0)); const a = Math.PI * (1 - q); const x = 60 + 46 * Math.cos(a), y = 58 - 46 * Math.sin(a);
    return `<div class="tm5-mg" role="img" aria-label="${esc(String(big).replace(/<[^>]+>/g, ''))} ${esc(sub)}"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M14 58 A46 46 0 0 1 106 58" fill="none" stroke="#eef1f6" stroke-width="9" stroke-linecap="round"/>${q > 0 ? `<path d="M14 58 A46 46 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${tone || '#163a7f'}" stroke-width="9" stroke-linecap="round"/>` : ''}</svg><span><b class="num">${big}</b><i>${esc(sub)}</i></span></div>`; };
  // concentric band gauge (Warehouse "Stock health"): one arc per band, arc length = share of SEs
  const bandGauge = (cnt, n, center) => { const R0 = 92; const arcs = BANDC.map(([k, l, c], i) => { const r = R0 - i * 17; const q = n ? cnt[k] / n : 0; const a = Math.PI * (1 - q); const x = 110 + r * Math.cos(a), y = 106 - r * Math.sin(a);
    return `<path d="M${110 - r} 106 A${r} ${r} 0 0 1 ${110 + r} 106" fill="none" stroke="#eef1f6" stroke-width="11" stroke-linecap="round"/>${q > 0.005 ? `<path d="M${110 - r} 106 A${r} ${r} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round"><title>${l}: ${cnt[k]} of ${n}</title></path>` : ''}`; }).join('');
    return `<div class="tm5-bg"><svg viewBox="0 0 220 116" role="img" aria-label="Band mix">${arcs}</svg>${center ? `<span>${center}</span>` : ''}</div>`; };
  // Ledgers "Yesterday Snapshot" strip: metrics side by side with hairline dividers, each with an icon chip
  // 17 Nov audit: KPI strips use the shared P.kpiCard style (one line under the number; soft red only when action is needed)
  const strip = (items, cls) => `<div class="c5-row tm-kstrip ${cls || ''}">${items.map((x) => P.kpiCard({ l: x.l, icon: x.icon || 'users', v: x.v, href: x.href, t: x.t, tone: x.tone === 'crit' ? 'crit' : '', foot: x.s ? [x.s] : [] })).join('')}</div>`;
  // KPI card: label + icon chip, big number, delta line; mini chart on the right
  const kcard = (o) => `<a class="tm5-k" href="${o.href}" title="${esc(o.t || '')}"><div class="tm5-kh"><span class="tm5-kl">${ic5(o.icon, 15)}<span>${o.l}</span></span>${o.tag || ''}</div>
      <div class="tm5-km"><div class="tm5-k-l"><div class="tm5-kv"><b class="num">${o.v}</b></div><div class="tm5-kd">${o.d || ''}</div></div><div class="tm5-k-r">${o.viz || ''}</div></div>${o.sub ? `<div class="tm5-ks">${o.sub}</div>` : ''}</a>`;
  const dayLab = (k) => (k === 0 ? 'Today' : new Date(D.now.getTime() - k * 864e5).toLocaleDateString('en-GB', { weekday: 'short' }));
  const sec5 = (t, sub, right, body, cls) => `<section class="card tm5-c ${cls || ''}"><div class="tm5-ch"><div><h3>${t}</h3></div>${right ? `<div class="acts">${right}</div>` : ''}</div>${body}</section>`;
  const perTag = () => { const k = P.S.f.period; return { today: 'Today', yday: 'Yesterday', week: 'This week', mtd: 'MTD', lm: 'Last month', custom: 'Custom' }[k] + ' · ' + esc(P.dateCtx().replace(/^[^(]*\(|\)$/g, '')); };

  /* ---------------- Team route ---------------- */
  function renderTeam(R) {
    fresh();
    let view = R.q.view || 'all'; if (view === 'coaching') view = 'all'; const q = Object.assign({}, R.q);
    if (view !== 'all') P.S.tm.allQ = null; // the profile breadcrumb only returns to All SEs when that's where the manager came from
    const base = P.ses();
    const ses = localFilter(base, q);
    const nci = base.filter((s) => s.att.status === 'nci' || s.att.status === 'absent').length;
    const tabs = P.tabs([
      { id: 'all', l: 'All SEs', c: base.length }, { id: 'summary', l: 'Territory summary' },
      { id: 'compare', l: 'Performance insights' }, { id: 'attendance', l: 'Attendance & availability', c: nci || '', tone: 'crit' },
    ], view, (id) => '#/team' + P.qs({ view: id }));
    const body = { summary: vSummary, all: vAll, compare: vCompare, attendance: vAttendance }[view] || vAll; // Coaching tab removed · formal coaching is on hold
    const stick = `<div class="tm-stick">${tabs}<span class="ctx">${P.ic('pin').replace('<svg ', '<svg style="width:13px;height:13px" ')}<b>${esc(P.scopeLabel())}</b> · ${esc(P.dateCtx())}</span></div>`;
    return `${overview(base)}${stick}${chips(q)}${insight(ses, view, base)}${body(ses, Object.assign({}, R, { q }), base)}`;
  }

  /* Tab / in-tab navigation keeps the manager where they were: the router scrolls to the top on every hash change, so on
     this page we put the viewport back before the next paint · same position for changes within a tab, the tab bar for a
     tab switch when the manager was already below it. Nothing above the tabs is re-laid out, so there is no visible jump. */
  let tmLastY = 0, tmPrev = null;
  try { window.addEventListener('scroll', () => { tmLastY = window.scrollY; }, { passive: true }); } catch (e) { /* headless */ }
  P.after.push(() => { try {
    const R = P.R; const key = R.name === 'team' ? 'team|' + (R.q.view || 'all') : R.name; const hash = R.hash || location.hash; const prev = tmPrev; tmPrev = { key, hash };
    if (R.name !== 'team' || !prev || !prev.key.startsWith('team|') || prev.hash === hash) return;
    const saved = tmLastY; const sameTab = prev.key === key;
    requestAnimationFrame(() => { const st = document.querySelector('.tm-stick'); if (!st) return; const top = document.querySelector('.top');
      const off = top && getComputedStyle(top).position === 'sticky' ? top.getBoundingClientRect().height : 0;
      const tabsY = Math.max(0, st.getBoundingClientRect().top + window.scrollY - off - 8);
      window.scrollTo(0, sameTab ? saved : Math.min(saved, tabsY)); });
  } catch (e) { /* headless */ } });

  /* ---------------- AI KPI summary strip (same pattern as the Command Centre): verdict + one clause per KPI card ---------------- */
  P.aiB = (v, tone) => `<b class="${tone || ''}">${v}</b>`;
  P.aiSum = (verdict, tone, parts) => `<div class="ai-sum" role="note">${P.ic('sparkle').replace('<svg ', '<svg style="width:15px;height:15px" ')}<span><b class="v ${tone === 'pos' ? 'v-pos' : tone === 'neg' ? 'v-neg' : ''}">${verdict}:</b> ${parts.filter(Boolean).join(' · ')}</span></div>`;
  P.css(`
  .ai-sum{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;padding:12px 16px;margin:0;border-radius:8px;font-size:13.5px;line-height:1.45;color:var(--ink,#14224a);border:1.5px solid transparent;background:var(--ai-fill) padding-box,var(--ai-border) border-box}
  .ai-sum>svg{flex:none;color:var(--ai-violet,#7c4ddb)}.ai-sum>span{flex:1;min-width:0}
  .ai-sum b{font-weight:600;color:#3f2fa8}.ai-sum b.v{color:#14224a}.ai-sum b.v-neg,.ai-sum b.neg{color:#c0322a}.ai-sum b.v-pos,.ai-sum b.pos{color:#0b7a47}.ai-sum b.warn{color:#b45309}
  .app.r-team .page>.ai-sum,.app.r-se .ai-sum{margin-bottom:14px}
  `);
  function teamSum(ses, view) {
    const B = P.aiB; const appl = ses.filter((s) => s.band !== 'new' && sv(s, 'tgt') > 0 && !offDuty(s));
    if (view === 'attendance') {
      const offD = ses.filter((s) => s.att.status === 'leave' || s.att.status === 'off'); const ros = ses.length - offD.length; const cin = ses.filter(on).length;
      const ab = ses.filter((s) => s.att.status === 'absent').length, nci = ses.filter((s) => s.att.status === 'nci').length, late = ses.filter((s) => s.att.status === 'late').length;
      const idle = ses.filter((s) => on(s) && s.act.status === 'idle' && s.act.since >= 60).length; const av = ros ? cin / ros : 0;
      return P.aiSum(av >= 0.95 ? 'Mostly in the field' : av >= 0.85 ? 'Gaps in field coverage' : 'Short-staffed today', av >= 0.95 ? 'pos' : av >= 0.85 ? '' : 'neg', [
        `${B(P.pct(av), av >= 0.95 ? 'pos' : av < 0.85 ? 'neg' : '')} available (${P.num(cin)} of ${P.num(ros)} scheduled to work have checked in)`,
        ab || nci ? `${B(P.num(ab), ab ? 'neg' : '')} absent and ${B(P.num(nci), nci ? 'warn' : '')} not checked in` : 'everyone scheduled to work has checked in',
        late ? `${B(P.num(late))} checked in late` : '', idle ? `${B(P.num(idle), 'warn')} idle for 60+ min` : '', offD.length ? `${B(P.num(offD.length))} on leave or week-off` : '']);
    }
    if (!appl.length) return '';
    const G = P.sum(appl, (s) => sv(s, 'gmv')), T = P.sum(appl, (s) => sv(s, 'tgt')); const g = T ? G / T : 0;
    const PT = P.sum(appl, (s) => sv(s, 'ptgt')); const pt = PT ? P.sum(appl, (s) => sv(s, 'partnr')) / PT : null;
    const bh = appl.filter((s) => paceP(s) < 1).length; const far = appl.filter((s) => paceP(s) < RED()).length;
    const tone = (x) => (x >= 0.98 ? 'pos' : x >= 0.9 ? '' : 'neg');
    const all = P.sum(ses, (s) => sv(s, 'gmv')); const top = ses.slice().sort((a, b) => sv(b, 'gmv') - sv(a, 'gmv')).slice(0, 10); const tsh = all ? P.sum(top, (s) => sv(s, 'gmv')) / all : 0;
    let weak = null; if (view === 'summary') { const by = P.groupBy(appl, (s) => s.store); Object.entries(by).forEach(([k, xs]) => { if (xs.length < 3) return; const t = P.sum(xs, (s) => sv(s, 'tgt')); if (!t) return; const pc = P.sum(xs, (s) => sv(s, 'gmv')) / t; if (!weak || pc < weak.pc) weak = { k, pc }; }); }
    return P.aiSum(g >= 1 ? 'Ahead of plan' : g >= 0.95 ? 'Broadly on track' : 'Behind plan', g >= 1 ? 'pos' : g >= 0.95 ? '' : 'neg', [
      `team at ${B(P.pct(g), tone(g))} of target pace (${B(P.inr(G))})`,
      `${B(P.num(bh), bh ? 'neg' : '')} of ${P.num(appl.length)} SEs behind pace${far ? `, ${B(P.num(far))} far behind` : ''}`,
      pt != null ? (pt < g - 0.05 ? `Partnr is the gap at ${B(P.pct(pt), 'neg')}` : `Partnr at ${B(P.pct(pt), tone(pt))}`) : '',
      weak ? `${esc(P.storeName(weak.k).replace(/ \(.*\)/, ''))} is the weakest dark store at ${B(P.pct(weak.pc), tone(weak.pc))}` : (() => { const n = ses.filter((x) => attnR(x).length).length; return n ? `${B(P.num(n), 'neg')} SEs need attention` : `top 10 SEs drive ${B(P.pct(tsh))} of GMV`; })()]);
  }
  /* ---------------- AI insight strip above each My Team tab: what is happening, where to look, the one action to take ---------------- */
  const short = (id) => P.storeName(id).replace(/ \(.*\)/, '');
  /* why-not-what (design-system §6.29): name the cause and who, in one plain sentence. Drivers compared against SEs on pace:
     coverage (visits done ÷ planned), conversion (orders per visit) and bill size (GMV per order). Partnr share, reorders and
     reactivation are left to Recommended actions so the two never say the same thing. */
  const wAgg = (xs) => { const vc = P.sum(xs, (x) => sv(x, 'visitsC')), vp = P.sum(xs, (x) => sv(x, 'visitsP')), o = P.sum(xs, (x) => sv(x, 'orders')), g = P.sum(xs, (x) => sv(x, 'gmv'));
    return { cov: vp ? vc / vp : 0, conv: vc ? o / vc : 0, aov: o ? g / o : 0 }; };
  const wDrv = (xs, ref, refL) => { const a = wAgg(xs), b = wAgg(ref); const r = (k) => (b[k] ? a[k] / b[k] : 1);
    const k = ['cov', 'conv', 'aov'].sort((x, y) => r(x) - r(y))[0]; const B = P.aiB; const f = B(P.pct(Math.max(0.01, 1 - r(k))), 'neg');
    if (k === 'cov' && !a.cov) return { k, r: 0, p: 'haven’t logged any of their planned visits yet', cta: 'Get planned visits done' };
    if (k === 'cov') return { k, r: r(k), p: `complete ${f} fewer of their planned visits than ${refL}`, cta: 'Get planned visits done' };
    if (k === 'conv') return { k, r: r(k), p: `turn ${f} fewer visits into orders than ${refL}`, cta: 'Turn more visits into orders' };
    return { k, r: r(k), p: `write ${f} smaller bills than ${refL}`, cta: 'Grow bill size' }; };
  const wAnd = (xs) => (xs.length <= 1 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1]);
  const wCoh = (xs) => { const by = P.groupBy(xs, (x) => x.cohort); const top = Object.entries(by).sort((a, b) => b[1].length - a[1].length)[0]; return top && top[0] !== 'None' && top[1].length / xs.length >= 0.6 ? top[0] + ' ' : ''; };
  function insight(ses, view, base) {
    if (!ses.length) return ''; const B = P.aiB;
    const line = (html, act) => `<div class="ai-sum tm-ins" role="note">${P.ic('sparkle').replace('<svg ', '<svg style="width:15px;height:15px" ')}<span>${html}</span>${act ? (act.ids ? `<button class="linkbtn tm-ins-l" data-act="modal" data-n="nudge" data-ses="${esc(act.ids.join(','))}" data-text="${esc('You are behind your expected sales pace. Share your plan to close the gap today: which customers you will visit or call next.')}">Nudge SEs${P.ic('right')}</button><button class="linkbtn tm-ins-l" data-act="drawer" data-n="tmInsList" data-ids="${esc(act.ids.join(','))}" data-t="${esc(act.t || '')}">See SEs${P.ic('right')}</button>` : act.href ? `<a class="btn sm primary tm-ins-a" href="${act.href}">${act.l}${P.ic('right')}</a>` : `<button class="btn sm primary tm-ins-a" ${act.attr}>${act.l}${P.ic('right')}</button>`) : ''}</div>`;
    const appl = ses.filter((x) => x.band !== 'new' && sv(x, 'tgt') > 0 && !offDuty(x));
    const G = P.sum(appl, (x) => sv(x, 'gmv')), T = P.sum(appl, (x) => sv(x, 'tgt')); const g = T ? G / T : 0;
    const behind = appl.filter((x) => paceP(x) < 1); const onP = appl.filter((x) => paceP(x) >= 1);
    const gap = (x) => Math.max(0, sv(x, 'tgt') - sv(x, 'gmv'));
    // dark stores ranked by pace (2+ SEs with a target)
    const st = Object.entries(P.groupBy(appl, (x) => x.store)).map(([k, xs]) => { const t = P.sum(xs, (x) => sv(x, 'tgt')); return { k, xs, pc: t ? P.sum(xs, (x) => sv(x, 'gmv')) / t : 0, bh: xs.filter((x) => paceP(x) < 1) }; }).filter((x) => x.xs.length >= 2).sort((a, b) => a.pc - b.pc);
    const weak = st[0];
    if (view === 'attendance') return ''; // 17 Nov comment: no AI line above Attendance & availability
    if (view === 'attendance-old') {
      const miss = base.filter((x) => x.att.status === 'absent' || x.att.status === 'nci'); const late = base.filter((x) => x.att.status === 'late');
      const idle = base.filter((x) => on(x) && x.act.status === 'idle' && x.act.since >= 60); const ex = P.bxEx ? (x) => P.bxEx(x) : () => ({ remain: 0, prRem: 0 });
      const gapSt = Object.entries(P.groupBy(miss, (x) => x.store)).sort((a, b) => b[1].length - a[1].length)[0];
      if (miss.length && gapSt) { const xs = gapSt[1]; const atRisk = P.sum(xs, (x) => ex(x).remain || 0); const nm = xs.length <= 2 ? wAnd(xs.map((x) => esc(x.name.split(' ')[0]))) : `${P.num(xs.length)} SEs`;
        return line(`Coverage is thin at ${B(esc(short(gapSt[0])))} because ${nm} ${xs.length === 1 ? 'hasn’t' : 'haven’t'} checked in${atRisk ? `, so ${B(P.num(atRisk), 'neg')} of today’s visits are on hold until they start` : ''}.`,
          { l: `Call ${esc(xs[0].name.split(' ')[0])}`, attr: `data-act="call" data-se="${xs[0].id}"` }); }
      if (idle.length) return line(`Everyone scheduled to work is in, but ${B(P.num(idle.length), 'warn')} SE${idle.length === 1 ? ' has' : 's have'} logged no activity for over an hour, so their beats are stalling.`, { l: 'Get idle SEs moving', attr: 'data-act="tmAvAct" data-v="idle"' });
      if (late.length) return line(`Everyone scheduled to work is in; ${B(P.num(late.length), 'warn')} came in late, so their first visits start after the 9:30–10:30 check-in window.`, null);
      return line('Everyone scheduled to work has checked in and is active, so all planned visits have an SE on them.', null);
    }
    if (!appl.length) return '';
    if (view === 'summary') {
      if (!weak) return '';
      const others = appl.filter((x) => x.store !== weak.k); const d = wDrv(weak.xs, others.length ? others : appl, 'the rest of the team');
      if (weak.pc >= 0.98) return ''; // 17 Nov audit: nothing behind → no 'slowest store' line
      return line(`${B(esc(short(weak.k)))} is furthest behind because its ${P.num(weak.xs.length)} SEs ${d.p}.`, { l: `Lift ${esc(short(weak.k))} to pace`, ids: weak.xs.map((x) => x.id), t: `${short(weak.k)} · SEs behind pace` });
    }
    if (view === 'compare') return ''; // Performance insights leads with the prioritised case list instead of an AI line (16 Nov)
    if (view === 'compare-old') {
      const rk = appl.slice().sort((a, b) => paceP(b) - paceP(a)); if (rk.length < 6) return '';
      const top = rk.slice(0, Math.max(3, Math.round(rk.length / 4))), low = rk.slice(-3).reverse(); const d = wDrv(low, top, 'the top quarter');
      const off = low.filter((x) => x.att.status === 'nci' || x.att.status === 'absent').length; const offWhy = PK() === 'today' && off * 2 >= low.length;
      return line(`${wAnd(low.map((x) => B(esc(x.name.split(' ')[0]))))} sit at the bottom because ${offWhy ? `${off === low.length ? 'none of them has' : `${B(P.num(off), 'neg')} of them haven’t`} checked in today, so their visits aren’t happening` : `they ${d.p}`}.`,
        offWhy ? { l: 'Get them into the field', href: seList(low, 'Bottom of the leaderboard') } : { l: d.cta, href: seList(low, 'Bottom of the leaderboard') });
    }
    if (view !== 'summary' && view !== 'compare' && view !== 'attendance') return ''; // 16 Nov comment: no AI "Behind mainly because…" line above All SEs
    if (!behind.length) { return line(`Every SE with a target is on pace, led by ${B(esc(short((st[st.length - 1] || weak || { k: appl[0].store }).k)))}, where SEs complete most of their planned visits and convert them.`, null); }
    // where the gap sits: the 2 dark stores holding most of the shortfall from behind-pace SEs
    const byS = Object.entries(P.groupBy(behind, (x) => x.store)).map(([k, xs]) => ({ k, xs, gp: P.sum(xs, gap) })).sort((a, b) => b.gp - a.gp);
    const pick = byS.slice(0, byS.length > 1 && byS[1].xs.length >= 2 ? 2 : 1); const xs = [].concat(...pick.map((x) => x.xs));
    const d = wDrv(xs, onP.length ? onP : appl, 'SEs on pace'); const off = xs.filter((x) => x.att.status === 'nci' || x.att.status === 'absent').length;
    const where = wAnd(pick.map((x) => B(esc(short(x.k))))); const who = `${P.num(xs.length)} ${wCoh(xs)}SEs at ${where}`;
    const why = PK() === 'today' && off * 2 >= xs.length ? `${off === xs.length ? (off === 1 ? 'hasn’t' : 'haven’t') : `— ${B(P.num(off), 'neg')} of them haven’t`} checked in today, so their planned visits aren’t happening` : d.p;
    return line(g >= 1 ? `The team is ahead overall; the shortfall sits with ${who}, who ${why}.` : `Behind mainly because ${who} ${why}.`,
      { l: `Get ${P.num(xs.length)} SEs back on pace`, ids: xs.map((x) => x.id), t: `Behind pace at ${pick.map((x) => short(x.k)).join(' & ')}` });
  }
  // 16 Nov comment: insight CTAs open a side drawer with the affected SEs and contact actions · they don't change the page filters
  P.drawers.tmInsList = (m) => {
    const xs = P.list(m.ids).map((id) => D.seById[id]).filter(Boolean);
    const row = (s) => { const c = P.tmCase ? P.tmCase(s) : null; const why = c ? c.p.issue : `${P.pct(paceP(s))} of expected pace`;
      const msg = c && P.tmCaseMsg ? P.tmCaseMsg(c) : `Hi ${s.name.split(' ')[0]}, you're at ${P.pct(paceP(s))} of your expected sales so far. What's your plan to catch up today?`;
      return `<div class="li tm-insl"><div class="lm"><div class="lt">${P.av(s.name, s.photo, 'sm')}<a href="${P.L.se(s.id)}"><b>${esc(s.name)}</b></a></div><div class="ls">${esc(short(s.store))} · ${esc(why)} · ${P.num(sv(s, 'visitsC'))}/${P.num(sv(s, 'visitsP'))} visits</div></div>
        <span class="tm-insl-a"><button class="tmc-ib" data-act="call" data-se="${s.id}" title="Call ${esc(s.name.split(' ')[0])}">${P.ic('phone')}</button><button class="tmc-ib" data-act="modal" data-n="nudge" data-ses="${s.id}" data-text="${esc(msg)}" title="Send nudge">${P.ic('send')}</button></span></div>`; };
    return { title: m.t || 'SEs to act on', sub: `${xs.length} SE${xs.length === 1 ? '' : 's'}`,
      body: `<div class="list">${xs.map(row).join('')}</div>`,
      foot: `<button class="btn primary" data-act="modal" data-n="nudge" data-ses="${esc(xs.map((s) => s.id).join(','))}" data-text="${esc('You are behind your expected sales pace today. Share your plan to close the gap by 6 pm · which customers you will visit or call next.')}">${P.ic('send')}Send nudge to all ${xs.length}</button>` };
  };
  P.A.tmFocusStore = (d) => { P.S.f.store = [d.id]; if (P.cascade) P.cascade(); P.toast('Showing ' + esc(short(d.id))); };
  P.css(`.r-team .pi-who img.pi-av{width:36px;height:36px;border-radius:50%;flex:none}.r-team .pi-who.pi-top img.pi-av{width:40px;height:40px;box-shadow:0 0 0 2px #fff,0 0 0 3.5px #e9c96b}.r-team .pi-who.pi-top b{font-weight:700;font-size:14.5px;color:#0f1a3a}`);
  P.css(`.sp-vk{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:4px 0 12px}.sp-vk .k{display:flex;flex-direction:column;gap:3px;padding:12px 14px;border:1px solid #eef0f4;border-radius:10px;background:#fafbfd}.sp-vk span{font-size:12px;color:#6d7794}.sp-vk b{font-size:20px;font-weight:600;color:#14224a;line-height:1.2}.sp-vk b.neg{color:#c0322a}.sp-vk b.warn{color:#b45309}.sp-vk b.pos{color:#0b7a47}.sp-vk em{font-style:normal;font-size:11.5px;color:#6d7794;line-height:1.35}`);
  // First orders pending → add the not-yet-visited customers to the SE’s plan for tomorrow (recorded on the plan and sent to the SE as a nudge)
  P.A.spFoTmr = (d) => { const s = D.seById[d.se]; const ids = P.list(d.ids).filter((id) => D.mechById[id]); if (!s || !ids.length) return; D.tmrAdds = D.tmrAdds || {}; const set = (D.tmrAdds[s.id] = D.tmrAdds[s.id] || new Set()); ids.forEach((id) => set.add(id));
    const nm = ids.map((id) => D.mechById[id].name); if (P.sendNudge) P.sendNudge({ text: `Added to your beat for tomorrow (first order): ${nm.slice(0, 2).join(', ')}${nm.length > 2 ? ` +${nm.length - 2} more` : ''}`.slice(0, 160), ses: [s.id], pri: 'Medium' });
    P.toast(`Added ${ids.length} customer${ids.length === 1 ? '' : 's'} to ${esc(s.name)}’s beat for tomorrow · ${esc(s.name.split(' ')[0])} has been notified`, { link: ['Beat plan', P.L.beat(s.id)] }); };
  P.css(`.r-se .sp-ica{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:auto}.r-se .sp-ica .linkbtn{font-size:12.5px;font-weight:600}`);
  P.css(`.r-se .sp-ic .sp-ich{align-self:stretch;width:100%;justify-content:flex-start;text-align:left}`); // Customer Book Intelligence heading sits left, like other card headings
  P.css(`.r-se .sp15-sts.sp-st6{grid-template-columns:repeat(6,minmax(0,1fr))!important}.r-se .sp15-sts b small{font-size:.75em;font-weight:500;color:#6d7794}@media (max-width:1100px){.r-se .sp15-sts.sp-st6{grid-template-columns:repeat(3,minmax(0,1fr))!important}}`);
  P.css(`.r-se .sp15-st .sp15-sts.sp-st6{grid-template-columns:repeat(6,minmax(0,1fr))!important}
  .r-se .sp-tai{border:1.5px solid transparent!important;background:var(--ai-fill) padding-box,var(--ai-border,linear-gradient(110deg,#d9cdf7,#f3dfb0)) border-box!important}
  .r-se .sp-taih{display:flex;align-items:center;gap:8px}.r-se .sp-taih svg{color:var(--ai-violet,#7c4ddb)}.r-se .sp-taih h2{margin:0}.r-se .sp-taih .n{min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#3f2fa8;color:#fff;font-size:11.5px;font-weight:700;display:inline-grid;place-items:center}
  .r-se .sp-tai .sp15-ai{background:rgba(255,255,255,.85)}.r-se .sp-tai .sp15-ai b em{font-style:normal;margin-left:8px;font-size:10.5px;font-weight:600;color:#3f2fa8;background:#ede7fd;border-radius:999px;padding:1px 7px;vertical-align:1px}
  .r-se .sp-tai0{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:10px;background:rgba(255,255,255,.85);color:#0b7a47}.r-se .sp-tai0>div{flex:1;display:flex;flex-direction:column;gap:2px}.r-se .sp-tai0 b{color:#0b7a47;font-size:13.5px}.r-se .sp-tai0 span{font-size:12.5px;color:#5b6478}`);
  P.A.spTaiAll = (d) => { P.S.tm.taiAll = P.S.tm.taiAll || {}; P.S.tm.taiAll[d.se] = !P.S.tm.taiAll[d.se]; };
  P.css(`.r-se .sp-tai .ch{display:flex;align-items:center;justify-content:space-between}.r-se .sp-taig{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
  .r-se .sp-taic{display:flex;flex-direction:column;gap:6px;padding:12px 14px;border-radius:10px;background:rgba(255,255,255,.88);border:1px solid #f1dad6;min-width:0}
  .r-se .sp-taic.top{border-color:#e9b7b0;box-shadow:inset 0 3px 0 #e07a72}
  .r-se .sp-taic .t{display:flex;align-items:flex-start;gap:8px}.r-se .sp-taic .t svg{flex:none;color:#c8423b;margin-top:2px}.r-se .sp-taic .t b{font-size:13.5px;font-weight:600;color:#14224a;line-height:1.35}
  .r-se .sp-taic em{align-self:flex-start;font-style:normal;font-size:10.5px;font-weight:600;color:#3f2fa8;background:#ede7fd;border-radius:999px;padding:1px 8px}
  .r-se .sp-taic p{margin:0;flex:1;font-size:12.5px;line-height:1.45;color:#5b6478;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
  .r-se .sp-taic .btn{align-self:flex-start;display:inline-flex;align-items:center;gap:4px}
  @media (max-width:1100px){.r-se .sp-taig{grid-template-columns:repeat(2,minmax(0,1fr))}}`);
  P.css(`.sp-lo{white-space:normal;max-width:96px;margin-left:auto;line-height:1.3}`);
  P.css(`.ai-sum.tm-ins{margin:14px 0 12px}.ai-sum.tm-ins .tm-ins-a{flex:none;display:inline-flex;align-items:center;gap:4px;background:#fff;border-color:#e3dcf6;color:#14224a;font-weight:600;box-shadow:0 2px 8px rgba(63,47,168,.08)}.ai-sum.tm-ins .tm-ins-a svg{width:13px;height:13px}`);
  function spSum(s) {
    const B = P.aiB; const k = spWk(s); const fn = esc(s.name.split(' ')[0]); const g = k.expT ? k.A / k.expT : null; const pp = k.expP ? k.P / k.expP : null;
    const tone = (x) => (x >= 0.98 ? 'pos' : x >= 0.9 ? '' : 'neg');
    const fuO = (s.mechs || []).map((id) => D.mechById[id]).filter((m) => m && m.followUp && /Overdue/.test(m.followUp.due)).length;
    const e = P.bxEx ? P.bxEx(s) : null; const offT = { leave: 'on leave today', off: 'on weekly off today', absent: 'absent today', nci: 'not checked in yet' }[s.att.status];
    const ords = ordBySe(s.id).filter((o) => !o.kam && o.status !== 'Cancelled'); const last = ords.length ? Math.min(...ords.map((o) => o.daysAgo)) : null;
    const v = g == null ? 'This week' : g >= 1 ? 'Ahead of plan' : g >= 0.95 ? 'Broadly on track' : 'Behind plan';
    return P.aiSum(v, g == null ? '' : g >= 1 ? 'pos' : g >= 0.95 ? '' : 'neg', [
      g != null ? `${fn} at ${B(P.pct(g), tone(g))} of weekly GMV pace (${B(P.inr(k.A))} of ${P.inr(k.T)})` : `${B(P.inr(k.A))} GMV this week`,
      pp != null && g != null && pp < g - 0.05 ? `Partnr is the gap at ${B(P.pct(pp), 'neg')}` : '',
      offT ? `${B(offT, s.att.status === 'leave' || s.att.status === 'off' ? '' : 'neg')}` : e && e.planned ? `${B(P.num(e.remain), e.remain > e.cap ? 'warn' : '')} of ${P.num(e.planned)} visits left today` : '',
      fuO ? `${B(P.num(fuO), 'neg')} overdue follow-up${fuO === 1 ? '' : 's'}` : '',
      last == null ? `${B('no orders', 'neg')} on record` : last >= 3 ? `no orders in ${B(P.num(last) + ' days', 'neg')}` : k.NC + k.RC ? `${B(P.num(k.NC + k.RC))} new &amp; reactivated buyers this week` : `${B('no new or reactivated buyers', 'warn')} this week`]);
  }
  /* ---------------- shared header: KPIs + workforce ---------------- */
  function overview(ses) {
    if (!ses.length) return ''; // the active view shows the empty state
    const A = terr('all', P.scopeLabel(), ses); const pr = P.per();
    const n = (f) => ses.filter(f).length; const T = (q) => '#/team?' + q;
    model();
    const perL = esc(pr.label); const perS = ({ today: 'Today', yday: 'Yesterday', l7: 'Last 7 days', week: 'This week', mtd: 'MTD', lm: 'Last month', custom: 'Custom' })[P.S.f.period] || perL;
    // ---- daily attendance (today's snapshot, whatever the period) ----
    const offD = ses.filter((s) => s.att.status === 'leave' || s.att.status === 'off');
    const ros = ses.length - offD.length; const cin = n(on);
    const absent = ses.filter((s) => s.att.status === 'absent'); const nci = ses.filter((s) => s.att.status === 'nci');
    const AT = (v) => T('view=attendance&att=' + v);
    // ---- period performance: each SE against their own target expected by now (New SEs and SEs without a target excluded) ----
    const appl = ses.filter((s) => s.band !== 'new' && sv(s, 'tgt') > 0 && !offDuty(s));
    const behind = appl.filter((s) => paceP(s) < 1).sort((a, b) => paceP(a) - paceP(b));
    const far = behind.filter((s) => paceP(s) < RED()); const mild = behind.filter((s) => paceP(s) >= RED()); const onP = appl.filter((s) => paceP(s) >= 1);
    // ---- needs attention: unique SEs; priority cases = open critical cases in Needs attention for these SEs ----
    const cs = P.tmCases(ses); const att = cs.map((c) => c.se); const crit = cs.filter((c) => c.lv === 'crit').length; // one open case per SE (case engine)
    const ids = new Set(ses.map((s) => s.id)); const pcA = D.alerts.filter((a) => a.status !== 'Resolved' && a.sev === 'critical' && ids.has(a.se)); const pcases = pcA.length; const pcSE = P.uniq(pcA.map((a) => a.se));
    const tag = (t) => `<i class="tm12-tag">${t}</i>`;
    // 17 Nov user: ✦ on every KPI explains what the number means and why (evidence from the same data)
    const stShort = (xs) => { const g = Object.entries(P.groupBy(xs, (x) => x.store)).sort((a, b) => b[1].length - a[1].length)[0]; return g && g[1].length >= 2 ? `${g[1].length} at ${esc(P.storeName(g[0]).replace(/ \(.*\)/, ''))}` : ''; };
    const aiK = {
      tot: `<b>${P.num(ros)}</b> of ${P.num(ses.length)} SEs are scheduled to work today; ${P.num(offD.length)} are on leave or weekly off${offD.length ? ` (${offD.slice(0, 2).map((x) => esc(x.name)).join(', ')}${offD.length > 2 ? ' and others' : ''})` : ''}.`,
      cin: ros - cin ? `<b>${P.num(ros - cin)}</b> scheduled SEs haven’t checked in${nci.length ? `: ${nci.slice(0, 3).map((x) => esc(x.name)).join(', ')}` : ''}${stShort(nci) ? ` (${stShort(nci)})` : ''}. Their planned visits are on hold until they start.` : `Everyone scheduled to work has checked in.`,
      bh: behind.length ? `<b>${P.num(behind.length)}</b> of ${P.num(appl.length)} SEs are behind their own target due by now; <b>${P.num(far.length)}</b> are far behind, led by ${far.slice(0, 2).map((x) => `${esc(x.name)} (${P.pct(paceP(x))})`).join(' and ') || '—'}${stShort(behind) ? `. Most sit at ${stShort(behind).split(' at ')[1]}` : ''}.` : `Every measured SE is on pace.`,
      at: att.length ? `<b>${P.num(att.length)}</b> SEs have an open case; <b>${P.num(crit)}</b> are critical. The most common reasons are inactivity and missed priority visits.` : 'No SE has an open case.',
    };
    const kpis = `<div class="c5-row tm-kpis6 tm12-kpis">
      ${P.kpiCard({ l: 'Total SEs', icon: 'users', ai: aiK.tot, aiMore: T('view=attendance'), href: T('view=all&to=all'), v: P.num(ses.length), foot: [`Scheduled · <b>${P.num(ros)}</b> · On leave <b>${P.num(offD.length)}</b>`], t: `${ros} of ${ses.length} SEs scheduled to work today (expected to work) · ${offD.length} on leave or weekly off` })}
      ${tmIcon(P.kpiCard({ l: 'Checked in today', icon: 'clock', ai: aiK.cin, aiMore: T('view=attendance'), href: T('view=all&qf=cin&to=all'), v: P.num(cin), foot: [`<span class="${ros - cin ? 'tm-neg' : ''}">Not checked in · <b>${P.num(ros - cin)}</b></span>`], t: `${cin} of ${ros} SEs scheduled to work checked in (on time or late) · ${nci.length} not checked in yet · ${absent.length} absent · availability = checked in ÷ scheduled to work` }), UCHK)}
      ${P.kpiCard({ l: 'Behind expected pace', icon: 'trenddn', ai: aiK.bh, aiMore: T('view=all&qf=pace&to=all'), tone: behind.length ? 'crit' : '', href: T('view=all&qf=pace&to=all'), v: P.num(behind.length), foot: [(() => { const hp = behind.filter((x) => { const c = P.tmCase ? P.tmCase(x) : null; return c && c.lv === 'crit'; }).length; return `<span class="${hp ? 'neg' : ''}">High priority · <b>${P.num(hp)}</b></span>`; })()], t: `Achieved GMV below each SE’s own target expected by now (target performance). ${behind.length} behind + ${onP.length} on pace = ${appl.length} measured. Not measured: ${ses.length - appl.length} (new SEs ramping up, no target, or off today). Being behind doesn’t by itself mean an open case: see Needs attention.` })}
      ${P.kpiCard({ l: 'Needs attention', icon: 'alert', tone: att.length ? 'crit' : '', href: T('view=all&qf=attn&to=all'), v: P.num(att.length), foot: [`<span class="${crit ? 'neg' : ''}">Critical · <b>${P.num(crit)}</b></span>`], t: `SEs with an open case: sustained inactivity, missed priority visits, persistent underperformance, low conversion, missed reorders, overdue follow-ups or a falling Partnr share. One case per SE; dismissed and resolved cases aren’t counted. ${pcases} priority case${pcases === 1 ? '' : 's'} also open in Needs attention across ${pcSE.length} SE${pcSE.length === 1 ? '' : 's'}.` }).replace(/^<a class="([^"]*)" href="[^"]*"/, '<div role="button" tabindex="0" class="$1" data-act="modal" data-n="tmAttM"').replace(/<\/a>$/, '</div>')}
    </div>`;
    void aiK; void crit; void pcases; void pcSE; void tag; void onP; void mild;
    // ---- Team health: cohort mix · performance vs expected pace · why SEs need attention (no repeat of the KPI cards) ----
    const lr = (vals) => { const tot = vals.reduce((x, y) => x + y, 0) || 1; const raw = vals.map((v) => v / tot * 100); const fl = raw.map(Math.floor); let left = 100 - fl.reduce((x, y) => x + y, 0); raw.map((v, i) => [v - fl[i], i]).sort((x, y) => y[0] - x[0]).forEach(([, i]) => { if (left > 0 && vals[i]) { fl[i]++; left--; } }); return fl; };
    const stack = (segs, aria) => { const p = lr(segs.map((x) => x.n)); return `<div class="ts7-stack tm12-stack" role="list" aria-label="${esc(aria)}">${segs.map((x, i) => (x.n ? `<a role="listitem" href="${x.href}" ${x.k ? `data-act="modal" data-n="tmCohM" data-c="${esc(x.k)}"` : ''} style="flex:${x.n} 1 0;background:${x.c}" title="${esc(`${x.l}: ${x.n} SEs (${p[i]}%)${x.t ? ' · ' + x.t : ''}`)}">${p[i] >= 8 ? p[i] + '%' : ''}</a>` : '')).join('')}</div>
      <div class="ts8-leg">${segs.map((x, i) => `<a href="${x.href}" ${x.k ? `data-act="modal" data-n="tmCohM" data-c="${esc(x.k)}"` : ''} title="${esc(x.t || '')}"><i style="background:${x.c}"></i>${esc(x.l)} <b class="num">${P.num(x.n)}</b><span class="muted">· ${p[i]}%</span></a>`).join('')}</div>`; };
    const COH = ['Yellow', 'Orange', 'Blue', 'Green'].concat(ses.some((s) => s.cohort === 'None') ? ['None'] : []); // SEs with no cohort target this week get their own row so the rows add up to Total SEs
    // 16 Nov comment: Team composition shows the whole team mix for the current geography & filters, ignoring the Cohort filter (otherwise one cohort reads 100% and the rest 0)
    const sesC = (P.S.f && P.S.f.cohort && P.S.f.cohort.length) ? localFilter(D.ses.filter((s) => P.seOK(s, Object.assign({}, P.S.f, { cohort: [] }))), P.R.q || {}) : ses;
    const cohS = COH.map((c) => { const xs = sesC.filter((s) => s.cohort === c); return { l: c === 'None' ? 'No target' : c, k: c, n: xs.length, xs, c: D.cohorts[c].color, href: seList(xs, c === 'None' ? 'SEs with no cohort target' : c + ' cohort'), t: D.cohorts[c].gate }; });
    const cohN = P.sum(cohS, 'n'); const pc = lr(cohS.map((x) => x.n));
    // cohort rows (final brief, 16 Nov): SEs · buying mechanics % (unique assigned customers with an order in the period ÷ assigned) ·
    // orders per buyer (their orders ÷ those buyers, order records) · Partnr share (Partnr GMV ÷ total GMV, selected period). A row opens All SEs for that cohort.
    // cohort rows (16 Nov final): SEs · Retail GMV · Target achieved (achieved ÷ the cohort's combined period target, same
    // period-target allocation as All SEs; N/A when there's no valid target) · Buying mechanics (unique assigned mechanics with an
    // order in the period ÷ unique assigned mechanics). Same five columns for every date filter. A row opens All SEs for that cohort.
    const cw = TXW[P.per().key] || TXW.mtd; const cohM = (xs) => { const asg = new Set(); const buy = new Set();
      xs.forEach((s) => { const set = new Set(s.mechs || []); set.forEach((m) => asg.add(m)); ordBySe(s.id).forEach((o) => { if (!o.kam && o.status !== 'Cancelled' && o.daysAgo >= cw[0] && o.daysAgo <= cw[1] && set.has(o.mech)) buy.add(o.mech); }); });
      const g = P.sum(xs, (s) => sv(s, 'gmv')); const t = P.sum(xs.filter((s) => (M(s).tgt || 0) > 0), (s) => sv(s, 'gmv')); const T = P.sum(xs, (s) => Math.max(0, M(s).tgt || 0));
      return { asg: asg.size, buy: buy.size, g, gT: t, T, ach: T > 0 ? t / T : null }; };
    const cm = cohS.map((x) => Object.assign({ x }, cohM(x.xs)));
    // 17 Nov user: mark the 2–3 weakest cells red; hovering shows a short AI note on why
    const tA = P.sum(cm, (r) => r.gT) / Math.max(1, P.sum(cm, (r) => r.T)), tB = P.sum(cm, (r) => r.buy) / Math.max(1, P.sum(cm, (r) => r.asg));
    const cand = []; cm.forEach((r, k) => { if (r.ach != null && tA && (tA - r.ach) / tA >= 0.02) cand.push({ k, c: 'ach', g: (tA - r.ach) / tA }); const b = r.asg ? r.buy / r.asg : null; if (b != null && tB && (tB - b) / tB >= 0.02) cand.push({ k, c: 'buy', g: (tB - b) / tB }); });
    const REDC = new Map(cand.sort((a, b) => b.g - a.g).slice(0, 3).map((x) => [x.k + ':' + x.c, x]));
    const seBuy = (s) => { const set = new Set(s.mechs || []); const b = new Set(); ordBySe(s.id).forEach((o) => { if (!o.kam && o.status !== 'Cancelled' && o.daysAgo >= cw[0] && o.daysAgo <= cw[1] && set.has(o.mech)) b.add(o.mech); }); return set.size ? b.size / set.size : 0; };
    const why = (r, c) => { const xs = r.x.xs; const B = (v) => `<b>${v}</b>`;
      if (c === 'ach') { const lo = xs.filter((s) => (M(s).tgt || 0) > 0).map((s) => [s, M(s).ach]).sort((a, b) => a[1] - b[1]); const under = lo.filter((x) => x[1] < tA * 0.85);
        return `${esc(r.x.l)} is at ${B(P.pct(r.ach))} of target vs ${P.pct(tA)} for the team. ${under.length ? `${B(P.num(under.length))} of ${P.num(lo.length)} SEs are well below the team, lowest ${lo.slice(0, 2).map((x) => `${esc(x[0].name)} (${P.pct(x[1])})`).join(' and ')}.` : `Lowest: ${lo.slice(0, 2).map((x) => `${esc(x[0].name)} (${P.pct(x[1])})`).join(' and ')}.`}`; }
      const lo = xs.map((s) => [s, seBuy(s)]).sort((a, b) => a[1] - b[1]); const zero = lo.filter((x) => x[1] === 0).length;
      return `${B(((r.buy / Math.max(1, r.asg)) * 100).toFixed(1) + '%')} of ${esc(r.x.l)}'s customers bought vs ${(tB * 100).toFixed(1)}% across the team. ${zero ? `${B(P.num(zero))} SEs have no buying customer yet. ` : ''}Lowest: ${lo.slice(0, 2).map((x) => esc(x[0].name)).join(' and ')}.`; };
    const tip = (r, k, c) => (REDC.has(k + ':' + c) ? `<span class="tm-aitip" role="tooltip">${P.ic('sparkle').replace('<svg ', '<svg style="width:13px;height:13px;flex:none" ')}<span>${why(r, c)}</span></span>` : '');
    const redC = (k, c) => (REDC.has(k + ':' + c) ? ' tm-red' : '');
    const cohRows = `<div class="tm14-ct tm-ct5 tm-ctk" role="table" aria-label="Cohort breakdown · ${esc(perL)}"><div class="tm14-cr hd" role="row"><span role="columnheader">Cohort</span><span role="columnheader">SEs</span><span role="columnheader" title="Total sales by the cohort’s SEs in the selected period">Retail GMV</span><span role="columnheader" title="Sales of SEs with a target ÷ their combined target for the selected period (same target allocation as All SEs). N/A when no valid target exists.">Target achieved</span><span role="columnheader" title="Unique assigned mechanics who placed at least one order in the selected period ÷ unique mechanics assigned to the cohort">Buying mechanics</span></div>
      ${cm.map((r, k) => { const x = r.x; return `<a class="tm14-cr" role="row" href="${'#/team' + P.qs({ view: 'all', cohort: x.k })}" data-act="modal" data-n="tmCohM" data-c="${esc(x.k)}" aria-label="See the ${esc(x.l)} SEs"><span role="cell">${x.k === 'None' ? `<span class="muted">No target</span>` : cohB(x.l)}</span><span role="cell"><b class="num">${P.num(x.n)}</b></span><span role="cell" class="num"><b>${P.inr(r.g)}</b></span><span role="cell" class="num tm-ck${redC(k, 'ach')}">${r.ach == null ? '<b class="muted">N/A</b><small>No valid target</small>' : `<b>${P.pct(r.ach)}</b><small>${P.inr(r.gT)} / ${P.inr(r.T)}</small>`}${tip(r, k, 'ach')}</span><span role="cell" class="num tm-ck${redC(k, 'buy')}"><b>${P.num(r.buy)} / ${P.num(r.asg)}</b><small>${r.asg ? (r.buy / r.asg * 100).toFixed(1) + '% buying' : '—'}</small>${tip(r, k, 'buy')}</span></a>`; }).join('')}</div>`;
    const obsH = '';
    const snap = `<section class="card tm5-c tm13-comp"><div class="tm5-ch"><div><h3>Team composition</h3></div></div><div class="tm14-cbar">${stack(cohS, 'SEs by cohort')}</div>${cohRows}${obsH}</section>`;
    return `${kpis}<div class="ts7-two tm13-two">${snap}${recCard(ses)}</div>`; // 16 Nov: back to the three action categories (person cards kept in caseCard, unused)
  }

  /* ---------------- Territory Summary (v7) ----------------
     Table (≈70%) + ranked geographic chart (≈30%) side by side; a row or bar selects the territory;
     row click / "View performance details" opens a compact visual diagnosis drawer. */
  Object.assign(P.S.tm, { cm: P.S.tm.cm || 'ach', cs: P.S.tm.cs || 'asc', drv: null, oppx: false });
  // reporting level follows the page filters (no local grouping control): Dark store filter → dark stores, City → cities,
  // Cluster → clusters, Cohort only → cohorts, nothing → dark stores. A row drill-down (cluster → cities / dark stores) narrows further.
  const geoKey = () => ['cluster', 'city', 'store', 'cohort'].map((k) => (P.S.f[k] || []).join(',')).join('|');
  const lvlOf = () => { const d = P.S.tm.drill; if (d && d.fk === geoKey()) return d.to; if (d) P.S.tm.drill = null; return GRP[P.S.tm.gby] ? P.S.tm.gby : 'store'; }; // filters decide WHICH SEs; Group by decides HOW rows aggregate
  const drillL = () => { const d = P.S.tm.drill; if (!d) return ''; const nm = d.k === 'cluster' ? ((D.clusterById[d.id] || {}).full || d.id) : ((D.cityById[d.id] || {}).name || d.id); return `<span class="ts12-dr">${esc(nm)}<button class="linkbtn" data-act="tmDrillX" title="Back to the rows for the current filters" aria-label="Clear drill-down">${P.ic('x').replace('<svg ', '<svg style="width:12px;height:12px" ')}</button></span>`; };
  const MAX2 = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';
  const MIN2 = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';
  // one compact control row on the heading: search → table/card icons → export → expand
  const tCtl = (full) => { const tv = P.S.tm.tv === 'card' ? 'card' : 'table';
    const gb = lvlOf(); const gbH = void 0 || ''; void gb; const gbOld = full ? '' : `<label class="ts13-gb" title="Reporting level: how the filtered SEs are grouped into rows">Group by<select data-ch="tmGby" aria-label="Group rows by">${[['cluster', 'Cluster'], ['city', 'City'], ['store', 'Dark store'], ['cohort', 'Cohort']].map(([k, l]) => `<option value="${k}" ${gb === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
    return `<div class="ts13-ctl"><label class="ts13-q">${P.ic('search')}<span class="sr">Search ${esc(GRP[P.S.tm.grp].l.toLowerCase())}</span><input id="${full ? 'tm-tq-f' : 'tm-tq'}" data-in="tmTq" value="${esc(P.S.tm.tq)}" placeholder="Search ${esc(GRP[P.S.tm.grp].l.toLowerCase())}"></label>${tmTFdd()}${'' /* 30 Nov user: DS type and DS maturity removed from Territory performance */}${full ? '' : '<span class="sp"></span>'}${gbH}
      <span class="ts13-vw" role="group" aria-label="View"><button class="${tv === 'table' ? 'on' : ''}" data-act="tmTv" data-v="table" title="Table view" aria-label="Table view" aria-pressed="${tv === 'table'}">${P.ic('list')}</button><button class="${tv === 'card' ? 'on' : ''}" data-act="tmTv" data-v="card" title="Card view" aria-label="Card view" aria-pressed="${tv === 'card'}">${P.ic('grid')}</button></span>
      ${full ? `<button class="btn sm icon ts9-exp" data-act="tmFull" title="Collapse" aria-label="Collapse table">${MIN2}</button>` : ''}</div>`; };
  function vSummary(ses) {
    const g = lvlOf(); P.S.tm.grp = g;
    if (!ses.length) return pcard({ t: 'Territory performance', body: P.empty('No SEs match these filters', 'Clear a page filter or widen the territory to see territories.', 'users') });
    const rows = terrRows(ses); const A = terr('all', P.scopeLabel(), drillSes(ses).filter((s) => g !== 'cohort' || s.cohort !== 'None'));
    if (P.S.tm.sel && !rows.some((r) => r.id === P.S.tm.sel)) P.S.tm.sel = null;
    const noun = { cluster: 'clusters', city: 'cities', store: 'dark stores', cohort: 'cohorts' }[g];
    const nAtt = rows.filter((r) => flagOf(r).length).length; const st = P.S.tm.tsort;
    const body = P.S.tm.loading ? skel() : P.S.tm.tv === 'card' ? tCards(rows, A) : table(rows, A);
    const sub = `${P.S.tm.drill ? drillL() + ' · ' : ''}${rows.length} ${noun} · ${P.num(A.n)} SEs${nAtt ? ` · <span class="ts9-na">${nAtt} need${nAtt === 1 ? 's' : ''} attention</span>` : ''}${st.k !== 'prio' ? ' · <button class="linkbtn ts9-sn" data-act="tmTprio">Sort by attention</button>' : ''}`;
    return `${pcard({ id: 'tm-terr', cls: 'ts7-tc ts12-tc ts13-tc tm14-tsec', t: 'Territory performance', sub, body: `<div class="tm14-ctlrow">${tCtl()}</div>` + body })}${P.S.tm.full && !P.S.tm.loading ? fullView(rows, A) : ''}`;
  }
  P.A.tmDrillX = () => { P.S.tm.drill = null; P.S.tm.sel = null; };
  P.C.tmGby = (v) => { P.S.tm.gby = v; P.S.tm.drill = null; P.S.tm.sel = null; P.S.tm.tq = ''; P.S.tm.grp = v; };
  // drill into a cluster's cities / dark stores, or a city's dark stores (keeps the page filters)
  P.A.tmDrill = (d) => { P.S.pop = null; P.S.drawer = null; P.S.tm.drill = { k: d.k, id: d.id, to: d.to, fk: geoKey() }; P.S.tm.grp = d.to; P.S.tm.sel = null; P.S.tm.tq = ''; };
  P.A.tmGrp = (d) => { if (P.S.tm.grp === d.v) return false; P.S.tm.grp = d.v; const dr = P.S.tm.drill; if (dr && (d.v === 'cohort' || d.v === 'cluster' || (d.v === 'city' && dr.k === 'city'))) P.S.tm.drill = null; P.S.tm.sel = null; P.S.tm.tq = ''; P.S.tm.loading = true; setTimeout(() => { P.S.tm.loading = false; P.render(); }, 320); };
  const reveal = (id) => setTimeout(() => { try { const q = `[data-id="${CSS.escape(id)}"]`; ['#tm-terr tr' + q, '#tm-terr .ts9-card' + q, '.ts7-bars .ts7-b' + q].forEach((sel) => { const el = document.querySelector(sel); if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }); } catch (e) { /* no DOM */ } }, 30);
  P.A.tmPick = (d) => { P.S.tm.sel = P.S.tm.sel === d.id ? null : d.id; if (P.S.tm.sel) reveal(d.id); };
  P.A.tmTerrOpen = (d) => { if (P.S.tm.grp === 'store' && D.storeById[d.id] && !d.drawer) { openStore(d.id); return false; } P.S.pop = null; P.S.tm.sel = d.id; P.S.tm.drv = null; P.S.tm.oppx = false; P.S.drawer = { n: 'tmTerr', id: d.id }; reveal(d.id); };
  P.A.tmTv = (d) => { P.S.tm.tv = d.v; };
  P.A.tmTpg = (d) => { P.S.tm.tp = +d.p || 0; };
  P.C.tmTps = (v) => { P.S.tm.tps = +v || 10; P.S.tm.tp = 0; };
  P.A.tmFull = () => { P.S.tm.full = !P.S.tm.full; P.S.pop = null; };
  P.A.tmTprio = () => { P.S.tm.tsort = { k: 'prio', d: 1 }; };
  P.C.tmTsortSel = (v) => { P.S.tm.tsort = { k: v, d: v === 'name' ? 1 : v === 'prio' ? 1 : -1 }; };
  P.A.tmTdir = () => { P.S.tm.tsort.d = -P.S.tm.tsort.d; };
  if (typeof document !== 'undefined' && !P._tmEsc) { P._tmEsc = 1; document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && P.S.tm && P.S.tm.full && !P.S.drawer && !P.S.modal) { P.S.tm.full = false; P.render(); } }); }
  P.A.tmTsort = (d) => { const s = P.S.tm.tsort; if (s.k === d.k) s.d = -s.d; else { s.k = d.k; s.d = d.k === 'name' ? 1 : -1; } };
  P.A.tmTcol = (d) => { const c = tcols(terr('all', '', [])).find((x) => x.k === d.k) || {}; const h = d.k in P.S.tm.thid ? P.S.tm.thid[d.k] : c.hide; P.S.tm.thid[d.k] = h ? 0 : 1; P.keepPop = true; };
  P.A.tmTcolReset = () => { P.S.tm.thid = {}; P.keepPop = true; };
  P.I.tmTq = (v) => { P.S.tm.tq = v; P.S.tm.tp = 0; };
  const skel = () => `<div style="display:flex;flex-direction:column;gap:12px;padding:8px 2px" aria-busy="true" aria-label="Loading territories">${[70, 92, 84, 96, 78, 88].map((w) => `<span class="tm-skel" style="width:${w}%"></span>`).join('')}</div>`;
  const geoSub = (r) => { const g = P.S.tm.grp; if (r.id === 'all') return ''; if (g === 'store') { const st = D.storeById[r.id]; return st ? ((D.cityById[st.city] || {}).name || st.city) : ''; } if (g === 'city') { const c = D.cityById[r.id]; return c ? 'Cluster ' + c.cluster : ''; } if (g === 'cluster') return P.uniq(r.xs.map((s) => s.store)).length + ' dark stores'; return r.n + ' SEs'; };
  const analyticsHref = (id) => { const g = P.S.tm.grp; return g === 'cohort' ? '#/analytics' + P.qs({ view: 'store', cohort: id }) : '#/analytics' + P.qs({ view: g, [g]: id, focus: id }); };
  const mechQ = (r, extra) => { const g = P.S.tm.grp; const q = Object.assign({ tab: 'all' }, extra); if (g === 'cohort') q.spoc = r.xs.map((s) => s.id).join(','); else if (g === 'store') { const s = D.storeById[r.id]; if (s) { q.cluster = s.cluster; q.city = s.city; } q.store = r.id; } else if (g === 'city') { q.cluster = (D.cityById[r.id] || {}).cluster; q.city = r.id; } else q.cluster = r.id; return '#/mechanics' + P.qs(q); };
  const sevOf = (r) => (r.pace < RED() ? 2 + (RED() - r.pace) * 10 : 0) + (r.attn.length / Math.max(1, r.n) >= 0.3 ? 1 + r.attn.length / r.n : 0) + (r.nci >= 2 ? r.nci * 0.3 : 0);
  let TM_RED = null; // the (up to) 4 red territory rows of the current render
  const flagOf = (r) => { const w = []; if (r.pace < RED()) w.push(`Behind expected pace (${P.pct(r.pace)})`); if (r.attn.length / Math.max(1, r.n) >= 0.3) w.push(`${r.attn.length} / ${r.n} SEs need attention`); if (r.nci >= 2) w.push(`${r.nci} not checked in`); return w; };

  function tcols(A) {
    const g = P.S.tm.grp;
    return [
      { k: 'name', l: GRP[g].l, lock: 1, v: (r) => r.name.toLowerCase(), r: (r) => { const f = r.id === 'all' ? [] : flagOf(r); const calm = r.id !== 'all' && TM_RED && !TM_RED.has(r.id); /* 16 Nov comment: rows outside the red 4 read as doing well */ return `<span class="ts7-nm"><b>${esc(r.name)}</b>${geoSub(r) ? `<span>${esc(geoSub(r))}</span>` : ''}${(() => { const f2 = f.filter((x) => !/^Behind expected pace/.test(x)); return !calm && f2.length ? `<span class="ts9-why" title="${esc(f2.join(' · '))}">${esc(f2[0])}${f2.length > 1 ? ` +${f2.length - 1}` : ''}</span>` : ''; })()}</span>`; } }, /* 17 Nov user: pace lives only in the tag column */
      { k: 'stores', l: 'Total dark stores', num: 1, r: (r) => P.num(r.stores) },
      { k: 'n', l: 'Total SEs', num: 1, r: (r) => P.num(r.n) },
      { k: 'inn', l: 'SEs checked in', num: 1, tip: 'SEs checked in today (on time or late) / total SEs', v: (r) => r.inn / Math.max(1, r.n), r: (r) => `<b class="${r.n - r.inn ? 'neg' : ''}">${P.num(r.inn)}</b><span class="muted"> / ${P.num(r.n)}</span>` },
      { k: 'gmv', l: 'Retail GMV', num: 1, r: (r) => `<b>${P.inr(r.gmv)}</b>` },
      { k: 'tgt', l: 'Target', num: 1, tip: 'Assigned target for the whole period', r: (r) => P.inr(r.tgt) },
      { k: 'ach', l: 'Achievement', tip: 'Retail GMV ÷ period target · end mark = 100% · dotted mark = expected by now', r: (r) => `<div class="tm-ach">${bar(r.ach, { exp: r.expShare, marker: 1, tone: 'navy', title: `${P.pct(r.ach)} of target · ${P.pct(r.expShare)} expected by now` })}<span class="v num">${P.pct(r.ach)}</span></div>` },
      { k: 'partnr', l: 'Partnr GMV', num: 1, r: (r) => P.inr(r.partnr) },
      { k: 'newc', l: g === 'cohort' ? 'New customer activation' : 'New customers', num: 1, tip: 'New customers activated in the period · illustrative sample values (prototype)', r: (r) => P.num(r.newc) },
      { k: 'react', l: 'Reactivated customers', num: 1, tip: 'Reactivated customers in the period · illustrative sample values (prototype)', r: (r) => P.num(r.react) },
      { k: 'vcr', l: 'Visits planned / completed', num: 1, tip: 'Planned visits / completed visits in the period', v: (r) => r.vcr, r: (r) => `${P.num(r.vp)}<span class="muted"> / </span><b>${P.num(r.vc)}</b>` },
      { k: 'var', l: 'Change vs previous period', num: 1, hide: 1, tip: 'Retail GMV ' + P.per().cmpL, v: (r) => (r.var == null ? -9 : r.var), r: (r) => P.delta(r.var) },
      { k: 'pace', l: 'Pace', num: 1, hide: 1, tip: 'GMV ÷ target expected by now', r: (r) => P.ragB(r.pace) },
      { k: 'share', l: 'Partnr share', num: 1, hide: 1, r: (r) => P.pct(r.share, 1) },
      { k: 'attn', l: 'Needs attention', num: 1, hide: 1, tip: attnRule(), v: (r) => r.attn.length, r: (r) => P.num(r.attn.length) },
      { k: 'pacev', l: 'On track?', tip: 'Sales compared with where they should be by today to hit target. Slightly behind = up to 10% behind; Behind = more than 10%.', v: (r) => r.pace - 1, r: (r) => { const d = (r.pace - 1) * 100; const gap = r.gmv - r.exp; return `<span class="tm-ot" title="${Math.abs(d).toFixed(0)}% ${d >= 0 ? 'ahead' : 'behind'}"><span class="tmx-pri ${d >= -0.5 ? 'ok' : d < -10 ? 'crit' : 'high'}">${d >= -0.5 ? 'On track' : d < -10 ? 'Behind' : 'Slightly behind'}</span>${Math.abs(gap) >= 1 && (gap >= 0 || d < -0.5) ? `<small>${P.inr(Math.abs(gap))} ${gap < 0 ? 'to go' : 'ahead'}</small>` : ''}</span>`; } }, // 17 Nov user: "pace variance" was jargon
      { k: 'txmT', l: 'Unique customers', num: 1, tip: 'Assigned customers with an order in the period (order records) ÷ customers assigned', v: (r) => P.sum(r.xs, (x) => txm(x)), r: (r) => `${P.num(P.sum(r.xs, (x) => txm(x)))}<span class="muted small"> / ${P.num(r.mechs.length)}</span>` },
      { k: 'caseN', l: 'SEs needing attention', num: 1, tip: 'SEs with an open case (same count as My Team › Needs attention)', v: (r) => r.xs.filter((x) => P.tmCaseOpen(x)).length, r: (r) => { const n = r.xs.filter((x) => P.tmCaseOpen(x)).length; return n ? `<a class="neg b" href="${withQ('#/team?view=all&al=any', geoQ(r.id))}" data-stop="1">${n}</a>` : '<span class="faint">0</span>'; } },
    ];
  }
  const TCOLS = { cluster: ['name', 'stores', 'inn', 'gmv', 'partnr', 'tgt', 'txmT', 'ach', 'pacev'], city: ['name', 'stores', 'inn', 'gmv', 'partnr', 'tgt', 'txmT', 'ach', 'pacev'], store: ['name', 'inn', 'gmv', 'partnr', 'tgt', 'txmT', 'ach', 'pacev'], cohort: ['name', 'inn', 'gmv', 'partnr', 'tgt', 'txmT', 'ach', 'pacev'] }; // 17 Nov user: SEs + check-in in one column, sales KPIs together, SEs needing attention dropped (it's under the name) // phase 2: + pace variance, transacting customers, SEs needing attention (new / reactivated move to the CSV export)
  const lvCols = (A) => { const all = tcols(A); return (TCOLS[P.S.tm.grp] || TCOLS.store).map((k) => all.find((c) => c.k === k)).filter(Boolean); };
  function rowMenuT(r, pf) {
    const pid = (pf || 'tmtr-') + r.id; const open = P.S.pop === pid; const gq = geoQ(r.id); const geo = P.S.tm.grp !== 'cohort';
    return `<span class="ts7-act" data-stop="1"><span style="position:relative"><button class="btn xs icon" data-act="pop" data-id="${open ? '' : pid}" aria-label="Actions for ${esc(r.name)}" aria-expanded="${open}">${P.ic('more')}</button>${open ? `<div class="pop r tm-menu" data-stop="1">
      ${P.S.tm.grp === 'store' ? '' : `<button data-act="tmTerrOpen" data-id="${esc(r.id)}">${sm('chart')} View territory details</button>`}
      ${P.S.tm.grp === 'cluster' ? `<button data-act="tmDrill" data-k="cluster" data-id="${esc(r.id)}" data-to="city">${sm('pin')} View cities</button><button data-act="tmDrill" data-k="cluster" data-id="${esc(r.id)}" data-to="store">${sm('pin')} View dark stores</button>` : P.S.tm.grp === 'city' ? `<button data-act="tmDrill" data-k="city" data-id="${esc(r.id)}" data-to="store">${sm('pin')} View dark stores</button>` : ''}
      <a href="${withQ('#/team?view=all', gq)}">${sm('users')} View SEs</a>
      <a href="${mechQ(r, { opp: 'reorder' })}">${sm('target')} View opportunities</a>
      <a href="${geo ? withQ('#/beat?tab=execution', gq) : '#/beat?tab=execution'}">${sm('route')} Review beat plans</a>
</div>` : ''}</span></span>`;
  }
  function tList(rows, A) {
    const st = P.S.tm.tsort; const all = tcols(A); const q = P.S.tm.tq.trim().toLowerCase();
    const list = tmTF(q ? rows.filter((r) => r.name.toLowerCase().includes(q)) : rows.slice());
    if (st.k === 'prio') { list.sort((a, b) => (sevOf(b) - sevOf(a)) || (a.pace - b.pace)); return list; }
    const sc = all.find((c) => c.k === st.k) || all.find((c) => c.k === 'ach'); const v = sc.v || ((r) => r[sc.k]);
    list.sort((a, b) => { const x = v(a), y = v(b); return (x > y ? 1 : x < y ? -1 : 0) * st.d; });
    return list;
  }
  // shared toolbar for table / cards (the expanded view gets its own search id)
  function tbar(list, rows, full) {
    const st = P.S.tm.tsort; const tv = P.S.tm.tv === 'card' ? 'card' : 'table';
    const sortSel = tv === 'card' ? `<select class="inp ts9-ss" data-ch="tmTsortSel" aria-label="Sort cards">${[['prio', 'Needs attention first']].concat(lvCols({}).map((c) => [c.k, c.l])).map(([k, l]) => `<option value="${k}" ${st.k === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>${st.k !== 'prio' ? `<button class="btn sm icon" data-act="tmTdir" title="${st.d > 0 ? 'Ascending' : 'Descending'}" aria-label="Reverse order">${st.d > 0 ? '↑' : '↓'}</button>` : ''}` : '';
    const sortNote = tv === 'table' && st.k !== 'prio' ? '<button class="linkbtn ts9-sn" data-act="tmTprio">Sort by attention</button>' : '';
    return `<div class="tbar ts9-tbar">
      <label class="tsearch">${P.ic('search')}<span class="sr">Search territories</span><input id="${full ? 'tm-tq-f' : 'tm-tq'}" data-in="tmTq" value="${esc(P.S.tm.tq)}" placeholder="Search ${esc(GRP[P.S.tm.grp].l.toLowerCase())}"></label>
      ${sortSel}${sortNote}<span class="sp"></span><span class="muted small">${list.length} of ${rows.length}</span>
      ${full ? '' : P.pills([['table', 'Table'], ['card', 'Cards']], tv, (id) => `data-act="tmTv" data-v="${id}"`)}</div>`;
  }
  function table(rows, A, full) {
    const st = P.S.tm.tsort; const cols = lvCols(A); // column set follows the reporting level
    const list = tList(rows, A); const q = P.S.tm.tq.trim();
    const span = cols.length + 1;
    // standard table pagination (10 per page, same footer as P.table); the expanded view shows every row
    const ps = P.S.tm.tps || 10; const pages = Math.max(1, Math.ceil(list.length / ps)); const pg = full ? 0 : Math.min(Math.max(0, P.S.tm.tp || 0), pages - 1); P.S.tm.tp = pg;
    const page = full ? list : list.slice(pg * ps, (pg + 1) * ps);
    const foot = !full && list.length > 10 ? `<div class="tfoot"><label class="tf-ipp">Items per page <select data-ch="tmTps" aria-label="Items per page">${P.uniq([10, 25, 50, 100, ps]).sort((x, y) => x - y).map((n) => `<option ${ps === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <span class="tf-sum">${P.num(pg * ps + 1)}–${P.num(Math.min(list.length, (pg + 1) * ps))} of ${P.num(list.length)}</span>
        <span class="pg"><button class="btn sm icon" data-act="tmTpg" data-p="${pg - 1}" ${pg ? '' : 'disabled'} aria-label="Previous page">${P.ic('left')}</button><span class="num">Page ${pg + 1} of ${pages}</span><button class="btn sm icon" data-act="tmTpg" data-p="${pg + 1}" ${pg < pages - 1 ? '' : 'disabled'} aria-label="Next page">${P.ic('right')}</button></span></div>` : '';
    const red4 = new Set(list.filter((r) => flagOf(r).length).sort((x, y) => (x.ach || 0) - (y.ach || 0)).slice(0, 4).map((r) => r.id)); TM_RED = red4; // 16 Nov comment: only the 4 furthest-behind territories are tinted red
    const body = list.length ? page.map((r) => { const att = red4.has(r.id); return `<tr class="rw click ${P.S.tm.sel === r.id ? 'sel' : ''} ${att ? 'att' : ''}" data-act="tmTerrOpen" data-id="${esc(r.id)}">${cols.map((c) => `<td class="${c.num ? 'num' : ''} ${c.k === 'name' ? 'nm' : ''}">${c.r(r)}</td>`).join('')}<td class="ts7-ac">${rowMenuT(r, full ? 'tmtrf-' : '')}</td></tr>`; }).join('')
      : `<tr><td colspan="${span}">${P.empty('No territories match “' + esc(q) + '”', 'Check the spelling or clear the search.')}</td></tr>`;
    const tot = `<tfoot><tr class="tm-tot">${cols.map((c) => `<td class="${c.num ? 'num' : ''} ${c.k === 'name' ? 'nm' : ''}">${c.k === 'name' ? '<b>Total · ' + esc(P.scopeLabel()) + '</b>' : c.r(A)}</td>`).join('')}<td class="ts7-ac"></td></tr></tfoot>`;
    const sortK = st.k === 'prio' ? '' : st.k;
    return `<div class="tbl-wrap tm-tbl ts7-tbl ${full ? 'ts9-fullt' : ''}">
      <div class="tscroll ts9-scroll"><table class="t"><thead><tr>${cols.map((c) => `<th class="s ${c.num ? 'num' : ''} ${c.k === 'name' ? 'nm' : ''} ${sortK === c.k ? 'sorted' : ''}" data-act="tmTsort" data-k="${c.k}" title="${esc(c.tip || 'Sort')}" aria-sort="${sortK === c.k ? (st.d > 0 ? 'ascending' : 'descending') : 'none'}">${esc(c.l)}<span class="ar">${sortK === c.k ? (st.d > 0 ? '↑' : '↓') : '↕'}</span></th>`).join('')}<th class="ts7-ac"><span class="sr">Actions</span></th></tr></thead>
      <tbody>${body}</tbody>${list.length && !q ? tot : ''}</table></div>${foot}</div>`;
  }
  // card view: the same rows, order, selection and drill-downs as the table
  function tCards(rows, A) {
    const list = tList(rows, A); const q = P.S.tm.tq.trim();
    const red4 = new Set(rows.filter((r) => flagOf(r).length).sort((x, y) => (x.ach || 0) - (y.ach || 0)).slice(0, 4).map((r) => r.id));
    const card = (r) => { const f = flagOf(r); return `<div class="ts9-card ${red4.has(r.id) ? 'att' : ''} ${P.S.tm.sel === r.id ? 'on' : ''}" data-act="tmTerrOpen" data-id="${esc(r.id)}" role="button" tabindex="0" aria-label="${esc(r.name)} · open diagnosis">
      <div class="h"><div class="nm"><b>${esc(r.name)}</b>${geoSub(r) ? `<span>${esc(geoSub(r))}</span>` : ''}</div>${rowMenuT(r, 'tmtrc-')}</div>
      ${(() => { const f2 = f.filter((x) => !/^Behind expected pace/.test(x)); return f2.length ? `<div class="ts9-why" title="${esc(f2.join(' · '))}">${esc(f2[0])}${f2.length > 1 ? ` +${f2.length - 1}` : ''}</div>` : ''; })()}
      <div class="g"><span class="tm-gl">Retail GMV${(() => { const d = (r.pace - 1) * 100; return `<em class="tmx-pri ${d >= -0.5 ? 'ok' : d < -10 ? 'crit' : 'high'}">${Math.abs(d) < 0.5 ? 'On pace' : `${Math.abs(d).toFixed(0)}% ${d > 0 ? 'ahead' : 'behind'}`}</em>`; })()}</span><b class="num">${P.inr(r.gmv)}</b><i>/ ${P.inr(r.tgt)} target</i></div>
      <div class="a">${bar(r.ach, { exp: r.expShare, marker: 1, tone: 'navy', title: `${P.pct(r.ach)} of target · ${P.pct(r.expShare)} expected by now` })}<span class="num">${P.pct(r.ach)}</span></div>
      <div class="k tm-k4"><span><i>SEs checked in</i><b class="num">${r.inn} / ${r.n}</b></span><span><i>Partnr GMV</i><b class="num">${P.inr(r.partnr)}</b></span><span><i>New customers</i><b class="num">${P.num(r.newc)}</b></span><span><i>Visits done</i><b class="num ${r.vcr < 0.7 ? 'neg' : ''}">${P.num(r.vc)} / ${P.num(r.vp)}</b></span></div></div>`; };
    return `<div class="tbl-wrap tm-tbl ts7-tbl">
      ${list.length ? `<div class="ts9-cards ${list.length > 9 ? 'lim' : ''}">${list.map(card).join('')}</div>` : `<div style="padding:16px">${P.empty('No territories match “' + esc(q) + '”', 'Check the spelling or clear the search.')}</div>`}
      ${list.length && !q ? `<div class="ts9-ctot"><b>Total · ${esc(P.scopeLabel())}</b><span>${P.inr(A.gmv)} of ${P.inr(A.tgt)} · <b>${P.pct(A.ach)}</b> achieved · ${P.pct(A.expShare)} expected by now · ${A.inn}/${A.n} SEs checked in</span></div>` : ''}</div>`;
  }
  function fullView(rows, A) {
    return `<div class="ts9-full" role="dialog" aria-modal="true" aria-label="Territory performance, expanded"><div class="ts9-fs" data-act="tmFull"></div><div class="ts9-fp">
      <div class="ts9-fh"><div><h3>Territory performance</h3><div class="sub">${esc(GRP[P.S.tm.grp].l)} · ${esc(per().label)} · ${esc(P.scopeLabel())}</div></div><span class="sp"></span>${tCtl(1)}</div>
      ${P.S.tm.tv === 'card' ? tCards(rows, A) : table(rows, A, 1)}</div></div>`;
  }
  P.A.tmExport = () => {
    const ses = localFilter(P.ses(), P.R.q || {}); const rows = terrRows(ses); const A = terr('all', '', drillSes(ses)); const list = tList(rows, A);
    const EXP = { name: [GRP[P.S.tm.grp].l, (r) => r.name], stores: ['Total dark stores', (r) => r.stores], n: ['Total SEs', (r) => r.n], inn: ['Checked in today', (r) => r.inn], gmv: ['Retail GMV', (r) => Math.round(r.gmv)], partnr: ['Partnr GMV', (r) => Math.round(r.partnr)], tgt: ['Target', (r) => Math.round(r.tgt)], ach: ['Achievement %', (r) => (r.ach * 100).toFixed(1)], newc: ['New customers', (r) => r.newc], react: ['Reactivated customers', (r) => r.react], vcr: ['Visits planned / completed', (r) => r.vp + ' / ' + r.vc] };
    Object.assign(EXP, { pacev: ['Vs expected by now %', (r) => ((r.pace - 1) * 100).toFixed(1)], txmT: ['Transacting customers', (r) => P.sum(r.xs, (x) => txm(x))], caseN: ['SEs needing attention', (r) => r.xs.filter((x) => P.tmCaseOpen(x)).length] });
    const ks = (TCOLS[P.S.tm.grp] || TCOLS.store).concat(['newc', 'react']).filter((k) => EXP[k]);
    const csv = [ks.map((k) => EXP[k][0]).concat(['Needs attention'])].concat(list.map((r) => ks.map((k) => EXP[k][1](r)).concat([flagOf(r).join('; ')])))
      .map((x) => x.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `territory-${P.S.tm.grp}-${P.S.f.period}.csv`; document.body.appendChild(a); a.click(); a.remove(); P.toast(`Downloaded ${list.length} ${GRP[P.S.tm.grp].l.toLowerCase()} rows as CSV`); } catch (e) { /* no DOM */ }
    return false;
  };

  /* ---------- geographic performance chart (follows the table grouping) ---------- */
  const CM = {
    ach: { l: 'Target achievement', v: (r) => r.ach, f: (v) => P.pct(v) },
    gmv: { l: 'Retail GMV', v: (r) => r.gmv, f: (v) => P.inr(v) },
    partnr: { l: 'Partnr GMV', v: (r) => r.partnr, f: (v) => P.inr(v) },
    vcr: { l: 'Visit completion', v: (r) => r.vcr, f: (v) => P.pct(v) },
  };
  function geoChart(rows, A) {
    const mk = CM[P.S.tm.cm] ? P.S.tm.cm : 'ach'; const m = CM[mk]; const asc = P.S.tm.cs === 'asc'; const pr = per();
    const list = rows.slice().sort((a, b) => (m.v(a) - m.v(b)) * (asc ? 1 : -1));
    const pexp = (r) => P.tot(r.xs, 'ptgt', pr.cur);
    // common scale; per-row reference tick = that territory's own expected-by-now value
    const ref = { ach: (r) => r.expShare, gmv: (r) => r.exp, partnr: (r) => pexp(r), vcr: () => A.vcr }[mk];
    const max = Math.max(...list.map((r) => Math.max(m.v(r), ref(r) || 0)), mk === 'vcr' ? 1 : 0) * (mk === 'vcr' ? 1 : 1.08) || 1;
    const tone = (r) => (mk === 'ach' ? (r.pace >= 1 ? 'g' : r.pace >= RED() ? 'a' : 'r') : mk === 'vcr' ? (r.vcr >= A.vcr ? 'g' : r.vcr >= A.vcr - 0.05 ? 'a' : 'r') : 'n');
    const refL = { ach: 'Tick = expected by now (own target)', gmv: 'Tick = GMV expected by now (own target)', partnr: 'Tick = Partnr GMV expected by now', vcr: `Tick = team average ${P.pct(A.vcr)}` }[mk];
    const bars = list.map((r) => { const v = m.v(r); const rf = ref(r); return `<button class="ts7-b ${tone(r)} ${P.S.tm.sel === r.id ? 'on' : ''}" data-act="tmPick" data-id="${esc(r.id)}" title="${esc(r.name)} · ${m.f(v)}${mk === 'ach' ? ' of target · expected ' + P.pct(r.expShare) : ''}" aria-pressed="${P.S.tm.sel === r.id}">
        <span class="l">${esc(r.name)}</span><span class="t"><i style="width:${(v / max * 100).toFixed(1)}%"></i>${rf != null ? `<u style="left:${Math.min(100, rf / max * 100).toFixed(1)}%"></u>` : ''}</span><b class="num">${m.f(v)}</b></button>`; }).join('');
    const sel = rows.find((r) => r.id === P.S.tm.sel);
    const acts = `<select class="inp ts7-sel" data-ch="tmCm" aria-label="Chart metric">${Object.entries(CM).map(([k, x]) => `<option value="${k}" ${k === mk ? 'selected' : ''}>${esc(x.l)}</option>`).join('')}</select>
      <button class="btn xs ts7-sort" data-act="tmCs" title="${asc ? 'Lowest first · click for highest first' : 'Highest first · click for lowest first'}">${asc ? 'Lowest first' : 'Highest first'}</button>`;
    const leg = mk === 'ach' || mk === 'vcr' ? `<div class="ts7-leg"><span><i class="g"></i>${mk === 'ach' ? 'On pace' : 'At or above average'}</span><span><i class="a"></i>${mk === 'ach' ? 'Slightly behind' : 'Within 5%'}</span><span><i class="r"></i>${mk === 'ach' ? 'Behind pace' : 'Below'}</span></div>` : '';
    return `<section class="card ts7-gc"><div class="ts7-gh"><div><h3>${esc(m.l)} by ${esc(GRP[P.S.tm.grp].l.toLowerCase())}</h3><div class="sub">${esc(pr.label)} · ${list.length} ${P.S.tm.grp === 'cohort' ? 'cohorts' : 'territories'}</div></div></div>
      <div class="ts7-gt">${acts}</div>
      <div class="ts7-bars" role="list">${bars}</div>
      <div class="ts7-gf">${leg}<div class="note">${esc(refL)}${mk === 'ach' ? ' · bars show share of the full period target' : ''}</div>
      ${sel ? `<div class="ts7-gsel"><span><b>${esc(sel.name)}</b> selected</span><button class="btn xs primary" data-act="tmTerrOpen" data-id="${esc(sel.id)}">View details</button></div>` : '<div class="note">Select a bar to highlight its row.</div>'}</div></section>`;
  }
  P.C.tmCm = (v) => { P.S.tm.cm = v; };
  P.A.tmCs = () => { P.S.tm.cs = P.S.tm.cs === 'asc' ? 'desc' : 'asc'; };

  /* ---------- territory diagnosis drawer: status · drivers · opportunity ---------- */
  const OPP5 = [['first_order', 'First orders', { opp: 'firstorder' }], ['reactivation', 'Reactivation / win-back', { kpi: 'inactive' }], ['repeat', 'Repeat orders', { opp: 'reorder' }], ['partnr_switch', 'Partnr Switch', { opp: 'partnr' }], ['add_line', 'Add product line', { opp: 'partnr' }]];
  function drvView(x, r, A) {
    const cv = (s) => convOf(sv(s, 'orders'), sv(s, 'visitsC'), sv(s, 'calls'));
    const vcrS = (s) => sv(s, 'visitsC') / Math.max(1, sv(s, 'visitsP'));
    const shr = (s) => sv(s, 'partnr') / Math.max(1, sv(s, 'gmv'));
    const cmp = (a, b, f) => `<span class="ts7-cmp"><span><i style="width:${Math.min(100, a * 100).toFixed(1)}%"></i></span><span class="b"><i style="width:${Math.min(100, b * 100).toFixed(1)}%"></i></span><em>${f(a)} here · ${f(b)} team</em></span>`;
    const seR = (s, t) => `<a class="li click" href="${P.L.se(s.id)}" style="color:inherit;text-decoration:none"><div class="lm"><div class="lt"><span>${esc(s.name)}</span></div><div class="ls">${esc(P.storeName(s.store))}</div></div><b class="num small">${t}</b></a>`;
    const mR = (m, t) => `<a class="li click" href="${P.L.mech(m.id)}" style="color:inherit;text-decoration:none"><div class="lm"><div class="lt"><span>${esc(m.name)}</span></div><div class="ls">${esc((D.seById[m.se] || {}).name || '')}</div></div><span class="small muted">${t}</span></a>`;
    const mp = r.xs.flatMap((s) => D.beats[s.id].visits.filter((v) => v.prio === 'High' && (v.status === 'missed' || v.status === 'skipped')).map((v) => [s, v]));
    return ({
      pace: { l: 'SEs behind pace', chip: `${r.behind.length} of ${r.n}`, viz: cmp(r.behind.length / r.n, A.behind.length / Math.max(1, A.n), P.pct), recs: () => r.behind.slice().sort((a, b) => paceP(a) - paceP(b)).map((s) => seR(s, 'Pace ' + P.pct(paceP(s)))) },
      repeat: { l: 'Repeat buying', chip: 'Declining', viz: `<span class="ts7-m">${P.num(r.buyers)} buying customers · ${P.delta(r.buyers, r.buyersC)}</span>`, recs: () => r.due.map((m) => mR(m, 'Last order ' + m.lastOrderDays + ' d ago')) },
      due: { l: 'Regulars due a reorder', chip: `${r.due.length} customers`, viz: cmp(r.due.length / Math.max(1, r.mechs.length), A.due.length / Math.max(1, A.mechs.length), (v) => P.pct(v, 1)), recs: () => r.due.map((m) => mR(m, 'Last order ' + m.lastOrderDays + ' d ago')) },
      conv: { l: 'Visit-to-order conversion', chip: 'Below team', viz: cmp(r.conv, A.conv, P.pct), recs: () => r.xs.filter((s) => cv(s) < A.conv - 0.03).sort((a, b) => cv(a) - cv(b)).map((s) => seR(s, P.pct(cv(s)))) },
      visits: { l: 'Visit completion', chip: 'Below team', viz: cmp(r.vcr, A.vcr, P.pct), recs: () => r.xs.slice().sort((a, b) => vcrS(a) - vcrS(b)).filter((s) => vcrS(s) < A.vcr).map((s) => seR(s, P.pct(vcrS(s)))) },
      missed: { l: 'Priority visits missed today', chip: `${mp.length} visits`, viz: `<span class="ts7-m">${P.uniq(mp.map(([s]) => s.id)).length} SEs affected</span>`, recs: () => mp.map(([s, v]) => mR(D.mechById[v.mech], `${esc(s.name.split(' ')[0])} · ${v.time} · ${v.status}`)) },
      lapse: { l: 'Customers lapsing', chip: 'Above team', viz: cmp(r.lapsing, A.lapsing, P.pct), recs: () => r.mechs.filter((m) => m.life === 'atrisk' || m.life === 'inactive').sort((a, b) => b.gmvLife - a.gmvLife).map((m) => mR(m, D.lifeLabels[m.life])) },
      partnr: { l: 'Partnr share of GMV', chip: 'Below team', viz: cmp(r.share, A.share, (v) => P.pct(v, 1)), recs: () => r.xs.filter((s) => shr(s) < A.share).sort((a, b) => shr(a) - shr(b)).map((s) => seR(s, P.pct(shr(s), 1))) },
    })[x.k];
  }
  P.drawers.tmTerr = (m) => {
    fresh(); const ses = localFilter(P.ses(), P.R.q || {}); const rows = terrRows(ses); const A = terr('all', P.scopeLabel(), drillSes(ses));
    const r = rows.find((x) => x.id === m.id); if (!r) return { title: 'Territory', body: P.empty('Not in the current selection', 'Change the filters or grouping.', 'users') };
    P.S.tm.sel = r.id; const gq = geoQ(r.id); const closed = PK() === 'lm' || PK() === 'yday';
    const gap = r.ach - r.expShare;
    const status = closed ? (r.ach >= 1 ? ['Target met', 'pos'] : ['Target missed', 'crit']) : r.pace >= 1.02 ? ['Ahead of pace', 'pos'] : r.pace >= 0.98 ? ['On track', 'pos'] : r.pace >= RED() ? ['Slightly behind pace', 'warn'] : ['Behind pace', 'crit'];
    const kv = (l, v, s) => `<div class="ts7-kv"><span>${l}</span><b class="num">${v}</b>${s ? `<i>${s}</i>` : ''}</div>`;
    const W = (x) => Math.max(0, Math.min(100, x * 100)).toFixed(1);
    const prog = `<div class="ts7-pv"><div class="ts7-pt"><i class="${status[1]}" style="width:${W(r.ach)}%"></i>${closed ? '' : `<u style="left:${W(r.expShare)}%"></u>`}</div>
      <div class="ts7-pl"><span style="left:${W(r.ach)}%" class="a"><b>${P.pct(r.ach)}</b> achieved</span>${closed ? '' : `<span style="left:${W(r.expShare)}%" class="e"><b>${P.pct(r.expShare)}</b> expected by now</span>`}<span class="z">100%</span></div>
      ${closed ? '' : `<div class="ts7-gap ${gap >= 0 ? 'pos' : status[1]}">${gap >= 0 ? '▲' : '▼'} ${Math.abs(gap * 100).toFixed(0)} pt${Math.abs(gap * 100).toFixed(0) === '1' ? '' : 's'} ${gap >= 0 ? 'ahead of' : 'behind'} expected pace</div>`}</div>`;
    const sec1 = `<section class="ts7-ds"><div class="ts7-dh"><h4>1 · Performance gap</h4>${P.badge(status[0], status[1])}</div>
      <div class="ts7-kvs ts12-kvs">${kv('SEs', P.num(r.n), `${r.inn} checked in today${r.nci ? ` · ${r.nci} not in` : ''}`)}${kv('Retail GMV', P.inr(r.gmv), `Partnr ${P.inr(r.partnr)}`)}${kv('Target', P.inr(r.tgt), `${P.pct(r.ach)} achieved`)}${kv('Remaining', r.rem ? P.inr(r.rem) : 'Met')}</div>${prog}
      <div class="note">Achievement is the share of the full ${({ today: 'day', yday: 'day', week: 'week', mtd: 'month', lm: 'month' })[PK()] || 'period'}’s target. Expected by now is how much should be done today on a straight-line pace · a different measure.</div></section>`;
    // 2 · top reasons: observed signals (expand for records) + one clearly marked AI suggestion
    const f = drivers(r, A).slice(0, 2); const open = P.S.tm.drv;
    const HYP = { pace: 'Most of the gap sits with a few SEs, so contacting them first is likely to move the number most.', conv: 'Likely a selling gap: visits are done but orders aren’t asked for or closed.', visits: 'Likely a coverage gap: planned visits aren’t being completed.', missed: 'Likely missed priority visits are costing today’s orders.', repeat: 'Likely regular customers slipping past their reorder cycle.', due: 'Likely regular customers slipping past their reorder cycle.', lapse: 'Likely more customers drifting away than elsewhere.', partnr: 'Likely Partnr isn’t pitched first on visits.' };
    const sec2 = `<section class="ts7-ds"><div class="ts7-dh"><h4>2 · Top reasons</h4></div>
      ${f.length ? f.map((x) => { const d = drvView(x, r, A); if (!d) return ''; const on = open === x.k; const recs = on ? d.recs() : [];
        return `<div class="ts7-dr ${on ? 'on' : ''}"><button class="ts7-drh" data-act="tmDrv" data-k="${x.k}" aria-expanded="${on}"><span class="l">${esc(d.l)}</span><span class="c">${esc(d.chip)}</span><span class="tm-tag obs">Observed</span>${P.ic(on ? 'up' : 'down').replace('<svg ', '<svg style="width:14px;height:14px;flex:none" ')}</button>
          ${on ? `<div class="ts7-ev"><div class="small muted">${esc(x.m.replace(/<[^>]+>/g, ''))}</div><div class="list">${recs.slice(0, 6).join('') || '<div class="faint small">No records</div>'}</div>${recs.length > 6 ? `<div class="small muted">+${recs.length - 6} more</div>` : ''}<a class="btn xs" href="${x.act[1]}">${esc(x.act[0])}</a></div>` : ''}</div>`; }).join('')
        + `<div class="ts-hyp"><span class="tm-tag hyp">AI-suggested</span><span>${esc(HYP[f[0].k] || '')}</span></div>`
        : `<div class="note">No signal stands out against the rest of ${esc(P.scopeLabel())}.${r.pace >= 1 ? ' This territory is on or ahead of pace.' : ''}</div>`}</section>`;
    // 3 · affected SEs (open case first, then behind pace) · 4 · one primary next action (contact only)
    const aff = r.xs.filter((x) => P.tmCaseOpen(x) || (x.band !== 'new' && sv(x, 'tgt') > 0 && paceP(x) < 1)).sort((a, b) => ((P.tmCaseOpen(b) || {}).score || 0) - ((P.tmCaseOpen(a) || {}).score || 0) || paceP(a) - paceP(b));
    const sec3 = `<section class="ts7-ds"><div class="ts7-dh"><h4>3 · Affected SEs</h4><span class="muted small">${aff.length} of ${r.n}</span></div>
      ${aff.length ? `<div class="list">${aff.slice(0, 6).map((x) => { const c = P.tmCaseOpen(x); return `<a class="li click" href="${P.L.se(x.id)}" style="color:inherit;text-decoration:none"><div class="lm"><div class="lt"><b>${esc(x.name)}</b>${cohB(x.cohort)}</div><div class="ls">${esc(short(x.store))} · ${c ? `${esc(c.p.issue)}` : `${P.pct(paceP(x))} of expected pace`}</div></div>${c ? `<span class="tmc-at ${c.lv}">${cDot(c.lv)}${c.level}</span>` : ''}</a>`; }).join('')}</div>${aff.length > 6 ? `<a class="tmc-all" href="${seList(aff, 'Affected SEs · ' + r.name)}">Open all ${aff.length} in All SEs</a>` : ''}`
        : '<div class="note">No SE here has an open case or is behind pace.</div>'}</section>`;
    const msg = `Our ${r.name} numbers are at ${P.pct(r.pace)} of expected pace. Please share your plan to close today’s gap, and call me if you’re stuck.`.slice(0, 160);
    const primary = aff.length ? `<button class="btn primary sm" data-act="modal" data-n="nudge" data-ses="${aff.map((x) => x.id).join(',')}" data-text="${esc(msg)}">${P.ic('send')}Nudge these SEs</button>` : P.btn('View SEs', { href: withQ('#/team?view=all', gq), icon: 'users', cls: 'sm primary' });
    const sec4 = `<section class="ts7-ds"><div class="ts7-dh"><h4>4 · Next action</h4></div><div class="ts7-pa">${primary}</div></section>`;
    return { title: esc(r.name), sub: `${esc(GRP[P.S.tm.grp].l)} · ${r.n} SEs · ${esc(per().label)}`, wide: true, body: `<div class="ts7-d">${sec1}${sec2}${sec3}${sec4}</div>`,
      foot: `${P.S.tm.grp === 'cluster' ? `<button class="btn sm" data-act="tmDrill" data-k="cluster" data-id="${esc(r.id)}" data-to="city">${P.ic('pin')}View cities</button><button class="btn sm" data-act="tmDrill" data-k="cluster" data-id="${esc(r.id)}" data-to="store">${P.ic('pin')}View dark stores</button>` : P.S.tm.grp === 'city' ? `<button class="btn sm" data-act="tmDrill" data-k="city" data-id="${esc(r.id)}" data-to="store">${P.ic('pin')}View dark stores</button>` : ''}${P.btn('View SEs', { href: withQ('#/team?view=all', gq), icon: 'users', cls: 'sm' })}<span class="sp"></span>` }; // final brief: drawer foot keeps navigation only (drill-down + View SEs); the one action sits in section 4
  };
  P.A.tmDrv = (d) => { P.S.tm.drv = P.S.tm.drv === d.k ? null : d.k; };
  P.A.tmOppx = () => { P.S.tm.oppx = !P.S.tm.oppx; };

  /* ---------- contributing factors: only signals the data supports; each carries its evidence ---------- */
  function drivers(r, A) {
    const gq = geoQ(r.id); const f = []; const cmpL = P.per().cmpL;
    if (r.behind.length) f.push({ k: 'pace', w: 1 + r.behind.length / r.n * 4, t: `${r.behind.length} of ${r.n} SEs behind expected pace`, m: `Below ${P.pct(RED())} of expected sales by now`, act: [`Review ${r.behind.length} SE${r.behind.length > 1 ? 's' : ''}`, seList(r.behind, 'Behind pace · ' + r.name)] });
    const bc = P.chg(r.buyers, r.buyersC);
    if (bc != null && bc <= -0.04) f.push({ k: 'repeat', w: -bc * 12, t: 'Fewer customers placing repeat orders', m: `${P.num(r.buyers)} buying customers · ▼ ${P.pct(-bc)} ${cmpL}${r.due.length ? ` · ${r.due.length} regulars due` : ''}`, act: ['Review reorder opportunities', mechQ(r, { opp: 'reorder' })] });
    else if (r.due.length >= 4 && r.due.length / Math.max(1, r.mechs.length) > A.due.length / Math.max(1, A.mechs.length) * 1.15) f.push({ k: 'due', w: 1.2, t: 'Regular customers missing reorder cycles', m: `${r.due.length} high-value regulars not reordered in 7+ days`, act: ['Review reorder opportunities', mechQ(r, { opp: 'reorder' })] });
    if (r.vcr >= A.vcr - 0.02 && r.conv < A.conv - 0.03) { const lc = r.xs.filter((s) => convOf(sv(s, 'orders'), sv(s, 'visitsC'), sv(s, 'calls')) < A.conv - 0.03); f.push({ k: 'conv', w: (A.conv - r.conv) * 25, t: 'Low conversion despite high visit completion', m: `${P.pct(r.vcr)} of visits done · conversion ${P.pct(r.conv)} vs ${P.pct(A.conv)} team`, act: [`Review ${lc.length} SEs`, seList(lc, 'Low conversion · ' + r.name)] }); }
    const mp = r.xs.flatMap((s) => D.beats[s.id].visits.filter((v) => v.prio === 'High' && (v.status === 'missed' || v.status === 'skipped')));
    if (r.vcr < A.vcr - 0.04) f.push({ k: 'visits', w: (A.vcr - r.vcr) * 20, t: 'Visit completion below the rest of the team', m: `${P.pct(r.vcr)} vs ${P.pct(A.vcr)} team · ${P.num(r.vp - r.vc)} planned visits not done`, act: ['Review beat plans', P.S.tm.grp === 'cohort' ? '#/beat?tab=execution' : withQ('#/beat?tab=execution', gq)] });
    else if (mp.length >= 2) f.push({ k: 'missed', w: 0.8 + mp.length / r.n, t: 'Priority visits missed today', m: `${mp.length} high-priority visits missed or skipped`, act: ['Review missed visits', P.S.tm.grp === 'cohort' ? '#/beat?tab=execution&vstatus=missed' : withQ('#/beat?tab=execution&vstatus=missed', gq)] });
    if (r.lapsing > A.lapsing + 0.03) f.push({ k: 'lapse', w: (r.lapsing - A.lapsing) * 15, t: 'More customers lapsing than elsewhere', m: `${P.pct(r.lapsing)} of customers at risk or inactive vs ${P.pct(A.lapsing)} team`, act: ['Review win-back customers', mechQ(r, { kpi: 'inactive' })] });
    if (r.share < A.share - 0.015 || r.share < r.shareC - 0.015) f.push({ k: 'partnr', w: Math.max(A.share - r.share, r.shareC - r.share) * 30, t: 'Low Partnr-brand contribution', m: `Partnr ${P.pct(r.share, 1)} of GMV · team ${P.pct(A.share, 1)} · was ${P.pct(r.shareC, 1)}`, act: ['Review Partnr opportunities', mechQ(r, { opp: 'partnr' })] });
    return f.sort((a, b) => b.w - a.w).slice(0, 3);
  }
  function changeLine(r) {
    const done = PK() === 'lm' || PK() === 'yday';
    const v = r.var == null ? '' : ` GMV is ${r.var >= 0 ? 'up' : 'down'} ${P.pct(Math.abs(r.var), 1)} ${esc(P.per().cmpL)}.`;
    return `<b>${esc(r.name)}</b> is at <b>${P.pct(r.ach)}</b> of target (${P.inr(r.gmv)} of ${P.inr(r.tgt)})${done ? '.' : ` · ${r.pace >= 1.02 ? 'ahead of' : r.pace >= 0.98 ? 'in line with' : 'behind'} the ${P.pct(r.expShare)} expected by now (pace ${P.pct(r.pace)}).`}${v}`;
  }

  /* ---------- Recommended actions (beside Team Snapshot): top findings across the filtered team ---------- */
  // reorder rule mirrors Customers & Opportunities › Reorder Due so the drill-down shows the same customers
  const reorderDue = (m) => { const minO = +P.cfg('reorder_min_orders') || 3, rf = +P.cfg('reorder_factor') || 1.5, df = +P.cfg('decline_factor') || 3, ia = +P.cfg('inactive_days') || 60;
    const cyc = m.orders90 >= minO ? Math.max(3, Math.round(90 / m.orders90)) : null; const gap = m.lastOrderDays; const closed = m.shopStatus && /Closed/.test(m.shopStatus.s);
    return !closed && cyc != null && gap != null && gap <= ia && gap > cyc * rf && gap <= cyc * df; };
  /* ---------- Suggested interventions (Team snapshot): field-execution and team-performance patterns the CM can act on.
     Uses the same rules as Needs attention cases where one exists, and links to those cases rather than creating new ones. ---------- */
  function interventions(ses, A) {
    const pr = per(); const out = []; const pl = (k, a, b) => (k === 1 ? a : b);
    const [rh, rm] = String(P.cfg('reporting_time') || '08:00').split(':').map(Number); const rep = (P.cfg('reporting_time') || '08:00');
    const ids = new Set(ses.map((s) => s.id)); const cases = (t) => D.alerts.filter((a) => a.type === t && a.status !== 'Resolved' && ids.has(a.se));
    const btn = (l, o) => (o.href ? `<a class="btn sm ts11-cta" href="${o.href}">${l}</a>` : `<button class="btn sm ts11-cta" data-act="${o.act}" ${Object.entries(o.args || {}).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')}>${l}</button>`);
    const caseL = (t, l) => { const c = cases(t); return c.length ? `<a class="ts8-cl" href="#/actions?type=${t}">${c.length} ${l} in Needs attention</a>` : ''; };
    // 1 · not checked in past the reporting time (absence not confirmed)
    const nci = D.nowMin > rh * 60 + rm + 15 ? ses.filter((s) => s.att.status === 'nci') : [];
    if (nci.length) {
      const wv = nci.filter((s) => D.beats[s.id].visits.some((v) => v.status !== 'done')); const hp = P.sum(nci, (s) => D.beats[s.id].visits.filter((v) => v.prio === 'High' && v.status !== 'done').length);
      out.push({ k: 'nci', s: 4 + Math.min(1, nci.length / 10), u: 'crit', n: nci.length, t: `${pl(nci.length, 'SE hasn’t', 'SEs haven’t')} checked in`,
        im: `${wv.length ? `${wv.length} ${pl(wv.length, 'has', 'have')} visits planned today` : 'Scheduled to work today, no visits planned'}${hp ? ` · ${hp} priority ${pl(hp, 'visit', 'visits')} at risk` : ''}`, ch: [],
        cta: btn('Send reminder', { act: 'modal', args: { n: 'tmInstr', ids: nci.map((s) => s.id).join(','), k: 'att:' + D.now.toDateString() } }), cl: caseL('nci', pl(cases('nci').length, 'case', 'cases')), d: `Past ${rep} reporting time · ${wv.length} ${pl(wv.length, 'has', 'have')} visits planned today${hp ? ` (${hp} priority)` : ''}. Absence not confirmed.`,
        a: `${btn('Send reminder', { act: 'modal', args: { n: 'tmInstr', ids: nci.map((s) => s.id).join(','), k: 'att:' + D.now.toDateString() } })}${caseL('nci', pl(cases('nci').length, 'case', 'cases'))}` });
    }
    // 2 · priority visits missed or skipped today by working SEs (same rule as the Needs attention “missed” case)
    const pv = ses.filter(on).map((s) => [s, D.beats[s.id].visits.filter((v) => v.prio === 'High' && (v.status === 'missed' || v.status === 'skipped'))]).filter(([, v]) => v.length);
    if (pv.length) {
      const nv = P.sum(pv, ([, v]) => v.length); const sk = P.sum(pv, ([, v]) => v.filter((x) => x.status === 'skipped').length);
      out.push({ k: 'cover', s: 3.5 + Math.min(1, pv.length / 10), u: 'crit', n: pv.length, t: `${pl(pv.length, 'SE', 'SEs')} missed priority visits`, im: 'Customers planned for today haven’t been covered',
        ch: [`${nv} priority ${pl(nv, 'visit', 'visits')} missed`, sk ? `${sk} skipped by SE` : 'Beat plan · today'],
        cta: btn('Review visits', { href: '#/beat?tab=execution&vstatus=missed' }), cl: caseL('missed', pl(cases('missed').length, 'case', 'cases')) });
    }
    // 3 · idle 90+ min during working hours with a fresh GPS signal (same rule as Needs attention “No visit for 1h+”)
    const idle = ses.filter((s) => on(s) && s.act.status === 'idle' && s.act.since > 90 && s.act.gpsAgo != null && s.act.gpsAgo <= 30);
    if (idle.length) {
      out.push({ k: 'idle', s: 3 + Math.min(1, idle.length / 10), u: 'warn', n: idle.length, t: `${pl(idle.length, 'SE', 'SEs')} idle for 90+ minutes`, im: `No activity logged in working hours · longest ${hm(Math.max(...idle.map((s) => s.act.since)))}`, ch: [],
        cta: btn('Nudge all', { act: 'tmIvMsg', args: { ids: idle.map((s) => s.id).join(',') } }), cl: caseL('novisit', pl(cases('novisit').length + cases('hpinactive').length, 'case', 'cases')), d: `No visit or call logged in working hours (longest ${hm(Math.max(...idle.map((s) => s.act.since)))}). Location is current, so it isn’t a signal gap.`,
        a: `${btn('Nudge all', { act: 'tmIvMsg', args: { ids: idle.map((s) => s.id).join(',') } })}${caseL('novisit', pl(cases('novisit').length + cases('hpinactive').length, 'case', 'cases'))}` });
    }
    // 4 · today's beat plan not acknowledged by working SEs
    const noack = ses.filter((s) => on(s) && D.beats[s.id].status === 'published' && !D.beats[s.id].ack);
    if (noack.length >= 2) out.push({ k: 'noack', s: 2 + Math.min(1, noack.length / 10), u: 'warn', n: noack.length, t: `${pl(noack.length, 'SE hasn’t', 'SEs haven’t')} opened today’s beat plan`, d: 'Plan published but not acknowledged · they may be working from memory or an older plan.', a: `${btn('Send reminder', { act: 'tmIvMsg', args: { ids: noack.map((s) => s.id).join(','), text: 'Please open and acknowledge today’s beat plan in the app before your next visit.' } })}${caseL('noack', 'cases')}` });
    // 5 · behind pace but recoverable (Recovery Outlook from All SEs)
    const rec = ses.filter((s) => s.band !== 'new' && M(s).rec.k === 'recov');
    if (rec.length >= 2) out.push({ k: 'recov', s: 2 + Math.min(1, rec.length / 20), u: 'info', n: rec.length, t: `${pl(rec.length, 'SE is', 'SEs are')} behind pace but can recover`, d: 'Open opportunities at their usual conversion could close this month’s gap · a nudge now has the most effect.', a: btn('Review SEs', { href: seList(rec, 'Recoverable · behind pace') }) });
    // 6 · high visit activity, low ordering · observed pattern, cause unknown
    const cv = (s, k) => convOf(sv(s, 'orders', k), sv(s, 'visitsC', k), sv(s, 'calls', k));
    const hvlc = ses.filter((s) => !offDuty(s) && sv(s, 'visitsP') >= 3 && sv(s, 'visitsC') / sv(s, 'visitsP') >= 0.85 && cv(s) < cv(s, pr.cmp) * 0.9);
    if (hvlc.length >= 2) out.push({ k: 'conv', s: 2.2 + Math.min(1, hvlc.length / 10), u: 'warn', n: hvlc.length, t: `${pl(hvlc.length, 'SE has', 'SEs have')} high visit activity but low order conversion`, d: `Most visits done, fewer orders than ${esc(pr.cmpL.replace(/^vs /, ''))}. Observed, not a cause · stock, price, delivery or customer issues may contribute.`, a: btn('Investigate', { href: seList(hvlc, 'High visits, low conversion') }) });
    // 7 · sales down despite steady field activity
    const dec = A.iss.filter(([s, i]) => i.includes('slide') && sv(s, 'visitsP') >= 3 && sv(s, 'visitsC') / sv(s, 'visitsP') >= 0.85).map(([s]) => s);
    if (dec.length >= 2) out.push({ k: 'decline', s: 1.9 + Math.min(1, dec.length / 10), u: 'info', n: dec.length, t: `${pl(dec.length, 'SE’s', 'SEs’')} sales are down despite steady field activity`, d: `GMV down 10%+ ${esc(pr.cmpL)} with 85%+ of visits done · check customer mix, stock and pricing before coaching.`, a: btn('Investigate', { href: seList(dec, 'Sales down, activity steady') }) });
    // only attendance and inactivity interventions are shown here (decided 12 Nov); other patterns surface in Recommended actions
    // today's execution issues only (attendance, inactivity, missed priority visits); broader patterns stay in Recommended actions
    return out.filter((x) => x.k === 'nci' || x.k === 'idle').sort((a, b) => b.s - a.s); // two cards only: not checked in, idle 90+ min (12 Nov)
  }
  const hm = (m) => (m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60 ? (m % 60) + ' min' : '') : m + ' min').trim();
  P.A.tmIvMsg = (d) => { P.S.modal = { n: 'nudge', ses: d.ids, text: d.text || 'I can’t see a visit or call from you in the last 90 minutes · is everything OK? Let me know if you’re stuck.' }; };
  function teamFindings(ses, A) {
    const pr = per(); const cv = (s, k) => convOf(sv(s, 'orders', k), sv(s, 'visitsC', k), sv(s, 'calls', k));
    const act = ses.filter((s) => !offDuty(s)); const n0 = Math.max(1, act.length); const out = [];
    const sc = (u, share, n) => u * (0.4 + Math.min(1, share)) * Math.log10(1 + n);
    const mechs = mechsOf(ses); const ro = mechs.filter(reorderDue); const regs = mechs.filter((m) => m.orders90 >= (+P.cfg('reorder_min_orders') || 3));
    if (ro.length >= 5) { const spx = ses.filter((s) => ro.some((m) => m.se === s.id)); out.push({ k: 'reorder', u: 'warn', s: sc(1.3, ro.length / Math.max(1, regs.length) * 3, ro.length), t: 'Missed reorder cycles', d: `${P.num(ro.length)} customers are overdue for repeat orders across the assigned SEs.`, a: ['Review Responsible SEs', seList(spx, 'Responsible for missed reorder cycles')] }); }
    const mv = act.flatMap((s) => D.beats[s.id].visits.filter((v) => v.prio === 'High' && (v.status === 'missed' || v.status === 'skipped')).map((v) => [s, v]));
    if (mv.length >= 3) { const sp = P.uniq(mv.map(([s]) => s.id)); out.push({ k: 'cover', u: 'crit', s: sc(1.6, sp.length / n0 * 3, mv.length), t: 'Priority visits missed', d: `${mv.length} high-priority visits missed across ${sp.length} SEs today.`, a: ['See the visits', '#/beat?tab=execution&vstatus=missed'] }); }
    const hvlc = act.filter((s) => sv(s, 'visitsP') >= 3 && sv(s, 'visitsC') / sv(s, 'visitsP') >= 0.85 && cv(s) < cv(s, pr.cmp) * 0.9);
    if (hvlc.length >= 2) out.push({ k: 'conv', u: 'warn', s: sc(1.2, hvlc.length / n0 * 3, hvlc.length), t: 'Low conversion', d: `${hvlc.length} SEs are completing visits with fewer orders than before.`, a: [`Review ${hvlc.length} SEs`, seList(hvlc, 'High visits, low conversion')] });
    const hgwa = act.filter((s) => s.band !== 'new' && paceP(s) >= P.cfg('bucket_green_from') && sv(s, 'newc') + sv(s, 'react') < expNR(s) * 0.6);
    if (hgwa.length >= 2) out.push({ k: 'acq', u: 'info', s: sc(1.0, hgwa.length / n0 * 3, hgwa.length), t: 'Few new customers', d: `${hgwa.length} SEs are on sales pace but behind on new customers.`, a: [`Review ${hgwa.length} SEs`, seList(hgwa, 'Strong GMV, weak acquisition')] });
    const shr = (s, k) => sv(s, 'partnr', k) / Math.max(1, sv(s, 'gmv', k));
    const pdec = act.filter((s) => sv(s, 'gmv') > 0 && shr(s) < shr(s, pr.cmp) - 0.03);
    if (pdec.length >= 2) out.push({ k: 'partnr', u: 'info', s: sc(0.9, pdec.length / n0 * 3, pdec.length), t: 'Partnr share slipping', d: `${pdec.length} SEs sold a lower Partnr share than ${esc(pr.cmpL.replace(/^vs /, ''))}.`, a: [`Review ${pdec.length} SEs`, seList(pdec, 'Partnr contribution slipping')] });
    return out.sort((a, b) => b.s - a.s);
  }
  /* ---------------- Recommended actions → act in place (right drawer) ----------------
     Missed reorder cycles → follow-up reminder · Partnr share slipping → nudge · Weak customer reactivation → drive for approval.
     Illustrative prototype data; the budget benchmark and approval authority are configurable, not approved business rules. */
  const RA = P.S.tm.ra || (P.S.tm.ra = { sel: {}, msg: {}, sent: {}, dv: null });
  const seCity = (s) => (D.cityById[s.city] || {}).name || s.city || '—'; // client (12 Nov 2026): dark store → city → cluster, no area level
  const raCyc = (m) => Math.max(3, Math.round(90 / Math.max(1, m.orders90)));
  function raData(k, ses) {
    if (k === 'reorder') {
      // prototype scope: ~60 overdue customers, concentrated on the SEs with the most overdue regulars (up to 6 each, most overdue first)
      const all = P.groupBy(mechsOf(ses).filter(reorderDue).map((m) => ({ m, over: m.lastOrderDays - raCyc(m) })), (x) => x.m.se); const ms = []; const CAP = [8, 7, 7, 6, 6, 6, 5, 5, 4, 3, 3];
      Object.values(all).sort((a, b) => b.length - a.length || P.sum(b, 'over') - P.sum(a, 'over')).forEach((xs, i) => { if (ms.length >= 60 || i >= CAP.length) return; xs.sort((a, b) => b.over - a.over || (a.m.id < b.m.id ? -1 : 1)).slice(0, Math.min(CAP[i], 60 - ms.length)).forEach((x) => ms.push(x)); });
      const by = P.groupBy(ms, (x) => x.m.se); const rows = Object.entries(by).map(([id, xs]) => ({ s: D.seById[id], xs, n: xs.length, val: P.sum(xs, (x) => x.m.aov || 0) })).filter((r) => r.s).sort((a, b) => b.n - a.n || b.val - a.val);
      return { rows, n: ms.length, val: P.sum(rows, 'val') };
    }
    if (k === 'partnr') {
      const pr = per(); const shr = (s, kk) => sv(s, 'partnr', kk) / Math.max(1, sv(s, 'gmv', kk));
      const rows = ses.filter((s) => !offDuty(s) && sv(s, 'gmv') > 0 && shr(s) < shr(s, pr.cmp) - 0.03).map((s) => ({ s, cur: shr(s), prev: shr(s, pr.cmp) })).map((r) => Object.assign(r, { d: (r.cur - r.prev) * 100 })).sort((a, b) => a.d - b.d);
      return { rows, cmp: pr.cmpL.replace(/^vs /, '') };
    }
    // Weak customer reactivation · SEs (any city in scope) with many inactive customers and few reactivations
    const ex = (s) => s.target.react / D.monthDays * D.elapsedDays;
    const g = ses.filter((s) => s.band !== 'new').map((s) => { const ina = (s.mechs || []).map((id) => D.mechById[id]).filter((m) => m && m.life === 'inactive'); return { s, ina, n: ina.length, react: s.p.mtd.react, exp: ex(s), aov: ina.length ? P.sum(ina, (m) => m.aov || 0) / ina.length : 0 }; })
      .map((r) => Object.assign(r, { rate: r.exp ? r.react / r.exp : 1 })).filter((r) => r.n >= 8 && r.rate < 0.7).sort((a, b) => b.n * (1 - b.rate) - a.n * (1 - a.rate)).slice(0, 6);
    g.forEach((r) => { r.pot = Math.round(r.n * 0.15) * r.aov; r.tgt = Math.max(3, Math.round(r.n * 0.15)); });
    return { rows: g, n: P.sum(g, 'n'), pot: P.sum(g, 'pot') };
  }
  const raSel = (k, rows) => { if (!RA.sel[k]) RA.sel[k] = rows.map((r) => r.s.id); const ok = new Set(rows.map((r) => r.s.id)); return RA.sel[k].filter((id) => ok.has(id)); };
  /* Recommended actions (final brief, 16 Nov): business-opportunity categories + significant operational issues, ranked by
     urgency × reach (customers / SEs) × impact. Headline = the finding with its key number; the line under it adds consequence or
     context; the CTA opens the existing workflow. An SE counted in one operational card is not counted again in another. */
  const raCards = (ses) => {
    const out = []; const ro = raData('reorder', ses), rc = raData('react', ses), pa = raData('partnr', ses);
    const st = (k) => { const x = RA.sent[k]; return x ? `<span class="ra-st pos">${ic5('check', 12)}Sent to ${x.n} SE${x.n === 1 ? '' : 's'} · ${esc(x.at)}</span>` : ''; };
    const dv = RA.dv; const dst = dv && dv.status !== 'Draft' ? `<span class="ra-st ${dv.status === 'Rejected' ? 'neg' : dv.status === 'Pending approval' ? 'warn' : 'pos'}">${esc(dv.status === 'Active' ? 'Drive live' : 'Drive ' + dv.status.toLowerCase())}</span>` : '';
    const pl = (n, a, b) => (n === 1 ? a : b); const lg = (n) => Math.log10(1 + n);
    if (ro.n) out.push({ k: 'reorder', u: 'warn', sc: 3 * lg(ro.n) + ro.val / 2e5, t: `${P.num(ro.n)} repeat orders (${P.inr(ro.val)}) at risk across ${ro.rows.length} ${pl(ro.rows.length, 'SE', 'SEs')}`, d: '', cta: 'Review affected SEs', st: st('reorder') });
    if (rc.rows.length) out.push({ k: 'react', u: 'warn', sc: 2 * lg(rc.n) + rc.pot / 2e5, t: `${P.num(rc.n)} inactive customers not won back · ${rc.rows.length} ${pl(rc.rows.length, 'SE', 'SEs')} behind on reactivation`, d: '', cta: 'Propose reactivation drive', st: dst });
    if (pa.rows.length) { const lost = P.sum(pa.rows, (r) => Math.max(0, (r.prev - r.cur) * sv(r.s, 'gmv'))); out.push({ k: 'partnr', u: 'info', sc: 1.5 * lg(pa.rows.length * 5) + lost / 2e5, t: `Partnr share down for ${pa.rows.length} SE${pl(pa.rows.length, '', 's')}${lost >= 1000 ? ` · about ${P.inr(lost)} less Partnr GMV` : ` vs ${esc(pa.cmp)}`}`, d: '', cta: 'Review SEs', st: st('partnr') }); }
    // operational issues from the case engine (one SE, one card)
    const used = new Set(); const cs = P.tmCases ? P.tmCases(ses) : [];
    const ina = cs.filter((c) => c.cat === 'inactivity').map((c) => c.se); ina.forEach((x) => used.add(x.id));
    if (ina.length) { const ov = P.sum(ina, (x) => (D.beats[x.id] ? D.beats[x.id].visits.filter((v) => v.status !== 'done' && v.status !== 'inprogress').length : 0)); out.push({ k: 'inact', u: 'crit', sc: 5 + lg(ina.length) + ov / 20, t: `${ina.length} SE${pl(ina.length, ' has', 's have')} not been active for more than 3 days`, d: '', cta: 'Review SEs', a: `data-act="drawer" data-n="tmInsList" data-t="${esc('Not active for more than 3 days')}" data-ids="${ina.map((x) => x.id).join(',')}"` }); }
    const pmS = ses.filter((x) => !used.has(x.id) && on(x)).map((x) => [x, (D.beats[x.id] ? D.beats[x.id].visits : []).filter((v) => v.prio === 'High' && (v.status === 'missed' || v.status === 'skipped')).length]).filter(([, n]) => n >= 2);
    if (pmS.length) { const nv = P.sum(pmS, ([, n]) => n); out.push({ k: 'prio', u: 'crit', sc: 4 + lg(nv), t: `${nv} priority visit${pl(nv, '', 's')} missed today by ${pmS.length} working SE${pl(pmS.length, '', 's')}`, d: '', cta: 'Review SEs', a: `data-act="drawer" data-n="tmInsList" data-t="${esc('Priority visits missed today')}" data-ids="${pmS.map(([x]) => x.id).join(',')}"` }); }
    return out.sort((a, b) => b.sc - a.sc);
  };
  const MSG0 = {
    reorder: 'Some of your regular customers are past their usual reorder date. Please call or visit them today and take the repeat order.',
    partnr: 'Your Partnr share has dropped compared with last period. In today’s visits, pitch Partnr oil and filters first and mention the current scheme.',
  };
  const raFill = (k, t, r) => String(t).replace(/\{name\}/g, r.s.name.split(' ')[0]).replace(/\{n\}/g, r.n != null ? r.n : '').replace(/\{top\}/g, r.xs ? r.xs.slice(0, 2).map((x) => x.m.name).join(' and ') : '').replace(/\{share\}/g, r.cur != null ? P.pct(r.cur) : '').replace(/\{prev\}/g, r.prev != null ? P.pct(r.prev) : '');
  const cb = (k, id, on) => `<input type="checkbox" class="ra-cb" data-ch="raSel" data-k="${k}" data-se="${id}" ${on ? 'checked' : ''} aria-label="Select SE">`;
  const spoc = (s) => `<a class="ra-nm" href="${P.L.se ? P.L.se(s.id) : '#/se/' + s.id}"><b>${esc(s.name)}</b><span>${s.id} · ${cohB(s.cohort)}</span></a>`;
  const loc = (s) => `<div class="ra-loc"><b>${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))}</b><span>${esc(seCity(s))}</span></div>`;
  function raTable(k, rows, sel, cols, lock) {
    const S = new Set(sel); const all = rows.length && sel.length === rows.length;
    return `<div class="ra-tw"><table class="t ra-t"><thead><tr><th class="c" style="width:36px"><input type="checkbox" class="ra-cb" data-ch="raSel" data-k="${k}" data-all="1" ${all ? 'checked' : ''} ${lock ? 'disabled' : ''} aria-label="Select all SEs"></th><th style="width:22%">SE</th><th style="width:17%">Dark store · city</th>${cols.map((c) => `<th class="${c.n ? 'n' : ''}"${c.w ? ` style="width:${c.w}"` : ''}>${c.l}</th>`).join('')}</tr></thead>
      <tbody>${rows.map((r) => `<tr class="${S.has(r.s.id) ? '' : 'off'}"><td class="c">${lock ? `<input type="checkbox" class="ra-cb" ${S.has(r.s.id) ? 'checked' : ''} disabled aria-label="Selected">` : cb(k, r.s.id, S.has(r.s.id))}</td><td>${spoc(r.s)}</td><td>${loc(r.s)}</td>${cols.map((c) => `<td class="${c.n ? 'n' : ''}">${c.r(r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  const secH = (t, sub, right) => `<div class="ra-sh"><div><h3>${t}</h3>${sub ? `<div class="sub">${sub}</div>` : ''}</div>${right || ''}</div>`;

  P.drawers.teamRA = (o) => {
    const k = o.k; const ses = P.ses(); const D0 = raData(k, ses); const rows = D0.rows; const sel = raSel(k, rows); const selR = rows.filter((r) => sel.includes(r.s.id));
    const cnt = `<span class="ra-cnt"><b>${sel.length}</b> of ${rows.length} selected</span>`;
    if (k === 'react') return raDrive(rows, sel, selR, D0, cnt);
    const sent = RA.sent[k]; const msg = RA.msg[k] != null ? RA.msg[k] : MSG0[k];
    const cols = k === 'reorder'
      ? [{ l: 'Overdue', w: '9%', n: 1, r: (r) => `<b class="num">${r.n}</b>` }, { l: 'Value at stake', w: '12%', n: 1, r: (r) => P.inr(r.val) }, { l: 'Most overdue customers', r: (r) => `<div class="ra-opp">${r.xs.slice(0, 2).map((x) => `<span><b>${esc(x.m.name)}</b> · ${x.over} d overdue · usual ${P.inr(x.m.aov || 0)}</span>`).join('')}${r.n > 2 ? `<i>+${r.n - 2} more</i>` : ''}</div>` }]
      : [{ l: 'Current share', n: 1, r: (r) => `<b class="num">${P.pct(r.cur)}</b>` }, { l: 'Previous share', n: 1, r: (r) => P.pct(r.prev) }, { l: 'Change', n: 1, r: (r) => `<b class="neg num">▼ ${Math.abs(r.d).toFixed(1)} pp</b>` }, { l: 'Partnr sales', n: 1, r: (r) => P.inr(sv(r.s, 'partnr')) }];
    const sumL = k === 'reorder' ? P.aiSum('Missed reorder cycles', 'neg', [`${P.aiB(P.num(D0.n), 'neg')} regular customers past their reorder date`, `${P.aiB(rows.length)} SEs responsible`, `${P.aiB(P.inr(D0.val))} of typical orders at stake`])
      : P.aiSum('Partnr share slipping', 'neg', [`${P.aiB(rows.length, 'neg')} SEs below their share for ${esc(D0.cmp)}`, `average drop ${P.aiB(Math.abs(P.sum(rows, 'd') / Math.max(1, rows.length)).toFixed(1) + ' pp', 'neg')}`]);
    const act = k === 'reorder' ? 'Send a follow-up reminder asking each SE to contact their overdue repeat-order customers today.' : 'Send a nudge asking these SEs to lead with relevant Partnr-brand products in today’s customer interactions.';
    const prevR = selR[0] || rows[0];
    const body = `<div class="ra-d">${sumL}
      <section class="ra-sec">${secH('Affected SEs', k === 'reorder' ? 'Overdue repeat-order customers assigned to each SE' : `Partnr share of each SE’s sales vs ${esc(D0.cmp)}`, cnt)}${raTable(k, rows, sel, cols, !!sent)}</section>
      <section class="ra-act">${secH(`${ic5('sparkle', 15)}Suggested action`, act)}
        ${sent ? `<div class="ra-done">${ic5('check', 18)}<div><b>Sent to ${sent.n} SE${sent.n === 1 ? '' : 's'} at ${esc(sent.at)}</b><span>Delivered as an in-app nudge and recorded in each SE’s Nudges &amp; messages history.</span><a href="#/nudges?tab=history" data-act="close" data-w="drawer">View in Nudges history ${ic5('right', 12)}</a></div></div>`
        : `<div class="ra-msg"><div class="ra-mh"><span>${ic5('sparkle', 12)}AI-drafted message · edit before sending</span><button class="linkbtn" data-act="raReset" data-k="${k}">Reset to suggestion</button></div>
          <textarea class="inp" id="ra-msg" rows="4" data-in="raMsg" data-k="${k}" aria-label="Message to SEs">${esc(msg)}</textarea>
</div>`}
      </section></div>`;
    const foot = sent ? `<span class="sp"></span><button class="btn" data-act="close" data-w="drawer">Done</button>`
      : `<span class="muted small">Sends as an in-app nudge to each selected SE</span><span class="sp"></span><button class="btn" data-act="close" data-w="drawer">Cancel</button><button class="btn primary" data-act="raSend" data-k="${k}" ${sel.length ? '' : 'disabled'}>${ic5('send', 14)}${k === 'reorder' ? `Send to ${sel.length} SE${sel.length === 1 ? '' : 's'}` : `Send nudge (${sel.length})`}</button>`;
    return { title: k === 'reorder' ? 'Missed reorder cycles' : 'Partnr share slipping', sub: k === 'reorder' ? 'Review the responsible SEs and send them a follow-up reminder' : 'Review the SEs whose Partnr contribution is declining and nudge them', body, foot };
  };

  // ---- Reactivation drive: overview → AI-suggested drive (editable) → approval workflow ----
  const isoD = (dt) => new Date(dt.getTime() - dt.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const fmtD = (s) => { const d = new Date(s + 'T00:00'); return isNaN(d) ? '—' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); };
  function dvState(rows) {
    if (!RA.dv) { const t0 = new Date(D.now); t0.setDate(t0.getDate() + 1); const t1 = new Date(t0); t1.setDate(t1.getDate() + 13);
      RA.dv = { id: 'DRV-R' + (101 + (D.drives || []).length), name: 'Gurgaon Reactivation Drive', from: isoD(t0), to: isoD(t1), per: 150, bonus: 500, pct: 1, cap: null, tgt: {}, status: 'Draft', log: [] }; }
    rows.forEach((r) => { if (RA.dv.tgt[r.s.id] == null) RA.dv.tgt[r.s.id] = r.tgt; });
    return RA.dv;
  }
  function dvCalc(rows, sel) {
    const dv = RA.dv; const sr = rows.filter((r) => sel.includes(r.s.id)); const T = P.sum(sr, (r) => +dv.tgt[r.s.id] || 0);
    const cost = T * (+dv.per || 0) + sr.length * (+dv.bonus || 0); const gmv = P.sum(sr, (r) => r.s.p.mtd.gmv); const bench = Math.round(gmv * (+dv.pct || 0) / 100 / 100) * 100;
    const cap = dv.cap != null && dv.cap !== '' ? +dv.cap : bench; const used = P.sum((D.drives || []).filter((x) => x.week === 'W' + D.week.no && x.status !== 'Stopped'), 'cost'); const wk = +P.cfg('drive_budget_week') || 25000;
    const days = Math.max(1, Math.round((new Date(dv.to) - new Date(dv.from)) / 864e5) + 1); const aov = sr.length ? P.sum(sr, 'aov') / sr.length : 0;
    const exp = Math.round(T * 0.65); return { sr, T, cost, gmv, bench, cap, over: cost > cap, wkLeft: Math.max(0, wk - used), wk, days, exp, eGmv: exp * aov * 2 };
  }
  const calcHTML = (c) => { const u = c.cap ? Math.min(100, c.cost / c.cap * 100) : 0; return `<div class="ra-calc" id="ra-calc">
      <div class="ra-bud"><div class="ra-bl"><span class="lb">Max incentive payout</span><b class="${c.over ? 'neg' : ''}">${P.inr(c.cost)}</b><span class="of">of ${P.inr(c.cap)} budget cap</span>
        <span class="bar"><i class="${c.over ? 'over' : ''}" style="width:${u.toFixed(1)}%"></i></span><span class="hd ${c.over ? 'neg' : ''}">${c.over ? `${P.inr(c.cost - c.cap)} over cap` : `${P.inr(c.cap - c.cost)} headroom`} · if every SE hits target</span></div>
        <dl class="ra-kv"><div><dt>Eligible SEs</dt><dd>${c.sr.length}</dd></div><div><dt>Reactivation target</dt><dd>${P.num(c.T)} customers</dd></div><div><dt>Drive length</dt><dd>${c.days} days</dd></div><div><dt>Benchmark · ${esc(String(RA.dv.pct))}% of ${P.inr(c.gmv)} MTD GMV</dt><dd>${P.inr(c.bench)}</dd></div></dl></div>
      <div class="ra-est">${ic5('sparkle', 14)}<div><span>Expected outcome · estimate</span><b>~${P.num(c.exp)} reactivated customers · ~${P.inr(c.eGmv)} GMV</b><i>Assumes 65% of target is reached and two orders per reactivated customer at their past order value. Not a forecast.</i></div></div></div>`; };
  function raDrive(rows, sel, selR, D0, cnt) {
    const dv = dvState(rows); const ed = dv.status === 'Draft'; const c = dvCalc(rows, sel); const appr = { name: 'SEP / VP', role: 'incentive approver' };
    const cols = [{ l: 'Inactive', w: '10%', n: 1, r: (r) => `<b class="num">${r.n}</b>` }, { l: 'Reactivated MTD', w: '16%', n: 1, r: (r) => `<div class="ra-loc" style="align-items:flex-end;min-width:0"><b>${r.react} of ${Math.round(r.exp)}</b><span class="neg">${P.pct(r.rate)} of target</span></div>` }, { l: 'Potential', w: '11%', n: 1, r: (r) => P.inr(r.pot) },
      { l: 'Drive target', w: '13%', n: 1, r: (r) => `<input class="inp ra-num" type="number" min="0" max="${r.n}" value="${esc(dv.tgt[r.s.id])}" data-in="raDv" data-f="tgt" data-se="${r.s.id}" ${ed && sel.includes(r.s.id) ? '' : 'disabled'} aria-label="Reactivation target for ${esc(r.s.name)}">` }];
    const STEPS = ['Draft', 'Pending approval', dv.status === 'Rejected' ? 'Rejected' : 'Approved', 'Active']; const si = { Draft: 0, 'Pending approval': 1, Approved: 2, Rejected: 2, Active: 3 }[dv.status];
    const stepper = `<ol class="ra-steps" aria-label="Approval status">${STEPS.map((x, i) => `<li class="${i < si ? 'done' : i === si ? 'on' + (x === 'Rejected' ? ' neg' : '') : ''}"><i>${i < si ? ic5('check', 10) : i + 1}</i><span>${x}</span></li>`).join('')}</ol>`;
    const inp = (fld, v, type, extra) => `<input class="inp" id="ra-${fld}" type="${type || 'number'}" value="${esc(v)}" data-in="raDv" data-f="${fld}" ${ed ? '' : 'disabled'} ${extra || ''}>`;
    const f = (fld, l, inner, hint, cls) => `<div class="fld ${cls || ''}"><label for="ra-${fld}">${l}</label>${inner}${hint ? `<span class="hint">${hint}</span>` : ''}</div>`;
    const pre = (fld, v, a, extra) => `<div class="ra-ip ${a === '%' ? 'suf' : ''}"><span>${a}</span>${inp(fld, v, 'number', extra || 'min="0"')}</div>`;
    const stNote = { 'Pending approval': `Sent to ${esc(appr.name)} for review · ${esc(dv.subAt || '')}. You can’t activate it until it’s approved.`, Approved: `Approved by ${esc(appr.name)} · ${esc(dv.decAt || '')}. You can now activate the drive.`, Rejected: `Rejected by ${esc(appr.name)} · ${esc(dv.decAt || '')}: “${esc(dv.reason || 'Budget too high for this week')}”. Edit the proposal and resubmit.`, Active: `Live since ${esc(dv.actAt || '')} · ${dv.ses ? dv.ses.length : 0} SEs notified in-app.` }[dv.status];
    const body = `<div class="ra-d">${P.aiSum('Weak customer reactivation', 'neg', [`${P.aiB(rows.length)} SEs`, `${P.aiB(P.num(D0.n), 'neg')} inactive customers`, `reactivating at ${P.aiB(P.pct(P.sum(rows, 'react') / Math.max(1, P.sum(rows, 'exp'))), 'neg')} of target`, `~${P.aiB(P.inr(D0.pot))} potential at a 15% win-back rate`])}
      <section class="ra-sec">${secH('A · Problem overview', 'Inactive customers assigned to each SE and their reactivations this month', cnt)}${raTable('react', rows, sel, cols, !ed)}</section>
      <section class="ra-act ra-dv"><div class="ra-dvh"><div><h3>${ic5('sparkle', 15)}B · AI-suggested reactivation drive</h3><div class="sub">A short, targeted incentive for these SEs. Edit any value and the budget updates.</div></div>${stepper}</div>
        ${stNote ? `<div class="ra-note ${dv.status === 'Rejected' ? 'neg' : dv.status === 'Pending approval' ? 'warn' : 'pos'}">${stNote}</div>` : ''}
        <div class="ra-grp"><h4>Drive details</h4><div class="ra-g3">
          ${f('name', 'Drive name', inp('name', dv.name, 'text'), '', 'w2')}
          ${f('from', 'Start date', inp('from', dv.from, 'date'))}${f('to', 'End date', inp('to', dv.to, 'date'))}</div></div>
        <div class="ra-grp"><h4>Incentive &amp; budget</h4><div class="ra-g4">
          ${f('per', 'Reward per reactivation', pre('per', dv.per, '₹'), 'On first order of ₹1,200+')}
          ${f('bonus', 'Target bonus per SE', pre('bonus', dv.bonus, '₹'), 'Paid once on target')}
          ${f('pct', 'Budget benchmark', pre('pct', dv.pct, '%', 'step="0.1" min="0"'), 'Of MTD GMV · not a fixed rule')}
          ${f('cap', 'Budget cap', pre('cap', dv.cap != null ? dv.cap : c.bench, '₹'), `${P.inr(c.wkLeft)} weekly budget left`)}</div></div>
        ${calcHTML(c)}
        <p class="ra-fine">Product margins aren’t in this data, so the payout isn’t margin-checked. Approval authority and incentive rules are configurable until confirmed.</p>
      </section></div>`;
    const foot = { Draft: `<span class="muted small">Goes to ${esc(appr.name)} for approval</span><span class="sp"></span><button class="btn" data-act="close" data-w="drawer">Save as draft</button><button class="btn primary" data-act="raDvGo" data-v="submit" ${sel.length ? '' : 'disabled'}>${ic5('send', 14)}Send for Approval</button>`,
      'Pending approval': `<span class="muted small">Waiting for SEP / VP</span><span class="sp"></span><button class="btn" data-act="raDvGo" data-v="withdraw">Withdraw</button><button class="btn primary" disabled title="Only an approved drive can be activated">Activate Drive</button>`,
      Approved: `<span class="sp"></span><button class="btn" data-act="close" data-w="drawer">Later</button><button class="btn primary" data-act="raDvGo" data-v="activate">${ic5('zap', 14)}Activate Drive</button>`,
      Rejected: `<span class="sp"></span><button class="btn" data-act="close" data-w="drawer">Close</button><button class="btn primary" data-act="raDvGo" data-v="edit">Edit &amp; resubmit</button>`,
      Active: `<a class="btn" href="#/rewards?tab=drives" data-act="close" data-w="drawer">View in Incentives</a><span class="sp"></span><button class="btn primary" data-act="close" data-w="drawer">Done</button>` }[dv.status];
    return { title: 'Plan reactivation drive', sub: 'Gurgaon · SEs with many inactive customers and few reactivations', body, foot };
  }

  // ---- handlers ----
  const keepY = () => { const b = document.querySelector('.drawer .db'); RA.y = b ? b.scrollTop : 0; };
  P.after.push(() => { if (RA.y != null) { const b = document.querySelector('.drawer .db'); if (b) b.scrollTop = RA.y; RA.y = null; } });
  P.C.raSel = (v, el) => { const k = el.dataset.k; const rows = raData(k, P.ses()).rows; let s = raSel(k, rows); if (el.dataset.all) s = v ? rows.map((r) => r.s.id) : []; else s = v ? P.uniq(s.concat(el.dataset.se)) : s.filter((x) => x !== el.dataset.se); RA.sel[k] = s; keepY(); };
  P.I.raMsg = (v, el) => { const k = el.dataset.k; RA.msg[k] = v; const rows = raData(k, P.ses()).rows; const sel = raSel(k, rows); const r = rows.find((x) => sel.includes(x.s.id)) || rows[0]; const pv = document.getElementById('ra-pv'); if (pv && r) pv.textContent = raFill(k, v, r); return false; };
  P.A.raReset = (d) => { delete RA.msg[d.k]; keepY(); };
  P.I.raDv = (v, el) => { const f = el.dataset.f; if (f === 'tgt') RA.dv.tgt[el.dataset.se] = v; else RA.dv[f] = v; const rows = raData('react', P.ses()).rows; const c = dvCalc(rows, raSel('react', rows)); const n = document.getElementById('ra-calc'); if (n) n.outerHTML = calcHTML(c); return false; };
  P.A.raOpen = (d) => { P.S.drawer = { n: 'teamRA', k: d.k }; };
  P.A.raSend = (d) => {
    const k = d.k; const rows = raData(k, P.ses()).rows; const sel = raSel(k, rows); const msg = RA.msg[k] != null ? RA.msg[k] : MSG0[k]; if (!sel.length || !msg.trim()) { P.toast('Select at least one SE and write a message', { err: 1 }); return; }
    rows.filter((r) => sel.includes(r.s.id)).forEach((r) => P.sendNudge({ text: raFill(k, msg, r), ses: [r.s.id], source: k === 'reorder' ? 'Recommendation · reorder follow-up' : 'Recommendation · Partnr share', pri: k === 'reorder' ? 'High' : 'Medium' }));
    RA.sent[k] = { n: sel.length, at: P.clock() }; keepY(); P.toast(`Sent to ${sel.length} SE${sel.length === 1 ? '' : 's'}`, { link: ['View', '#/nudges?tab=history'] });
  };
  P.A.raDvGo = (d) => {
    const dv = RA.dv; const rows = raData('react', P.ses()).rows; const sel = raSel('react', rows); const c = dvCalc(rows, sel); const appr = { name: 'SEP / VP', role: 'incentive approver' }; const t = 'Today ' + P.clock();
    if (d.v === 'submit') { if (!dv.name.trim() || !(new Date(dv.to) >= new Date(dv.from))) { P.toast('Check the drive name and dates', { err: 1 }); return; }
      Object.assign(dv, { status: 'Pending approval', subAt: t, ses: sel.slice(), cost: c.cost }); D.drives = D.drives || []; D.drives = D.drives.filter((x) => x.id !== dv.id); D.drives.unshift({ id: dv.id, name: dv.name, type: 'Reactivation', ses: sel.slice(), cost: c.cost, at: t, week: null, status: 'Pending approval' });
      P.log(`Sent “${dv.name}” for approval to ${appr.name}`); P.toast(`Sent to ${appr.name} for approval`); }
    else if (d.v === 'approve') { Object.assign(dv, { status: 'Approved', decAt: t }); P.toast(`${appr.name} approved the drive`); }
    else if (d.v === 'reject') { Object.assign(dv, { status: 'Rejected', decAt: t, reason: c.over ? 'Payout is above the budget cap' : 'Please shorten the drive to one week' }); P.toast(`${appr.name} rejected the drive`, { err: 1 }); }
    else if (d.v === 'withdraw' || d.v === 'edit') { dv.status = 'Draft'; }
    else if (d.v === 'activate') { Object.assign(dv, { status: 'Active', actAt: t }); (dv.ses || []).forEach((id) => { const s = D.seById[id]; P.sendNudge({ text: `New drive: ${dv.name}, ${fmtD(dv.from)}–${fmtD(dv.to)}. Reactivate ${dv.tgt[id]} inactive customers: ₹${dv.per} each plus ₹${dv.bonus} on target.`, ses: [id], source: 'Incentive drive', pri: 'High' }); void s; }); P.toast(`Drive live · ${(dv.ses || []).length} SEs notified`); }
    const x = (D.drives || []).find((y) => y.id === dv.id); if (x) { x.status = dv.status === 'Active' ? 'Live' : dv.status; if (dv.status === 'Active') x.week = 'W' + D.week.no; if (dv.status === 'Draft') D.drives = D.drives.filter((y) => y.id !== dv.id); }
    keepY();
  };

  P.css(`
  .r-team .ts7-ra .ra-st{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:600;color:#6d7794}.r-team .ts7-ra .ra-st.pos{color:#0b7a47}.r-team .ts7-ra .ra-st.warn{color:#b45309}.r-team .ts7-ra .ra-st.neg{color:#c0322a}
  .r-team .ts7-ra .ra-ft{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  .drawer:has(.ra-d){width:min(58vw,1120px);min-width:min(760px,calc(100vw - 20px))}
  .ra-d{display:flex;flex-direction:column;gap:18px}
  .ra-sh{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:10px}.ra-sh h3{margin:0;font-size:15px;font-weight:600;color:#14224a;display:flex;align-items:center;gap:7px}.ra-sh h3 svg{color:var(--navy,#163a7f)}.ra-sh .sub{font-size:12.5px;color:#5b6478;margin-top:3px;line-height:1.45}
  .ra-cnt{font-size:12.5px;color:#5b6478;white-space:nowrap}.ra-cnt b{color:#14224a}
  .ra-tw{border:1px solid #e6e9f0;border-radius:10px;overflow:auto}
  .ra-t{width:100%;border-collapse:collapse;font-size:13px;table-layout:fixed}.ra-t th{background:#f6f7fa;font-size:11.5px;font-weight:600;color:#5b6478;text-align:left;padding:9px 10px;white-space:nowrap;border-bottom:1px solid #e6e9f0}.ra-t td{padding:10px;border-bottom:1px solid #eef0f4;vertical-align:top}.ra-t tr:last-child td{border-bottom:0}
  .ra-t th.n,.ra-t td.n{text-align:right}.ra-t th.c,.ra-t td.c{width:40px!important;min-width:0!important;max-width:40px!important;padding-left:12px!important;padding-right:0!important}.ra-t .c{width:28px;padding-right:0}.ra-t tr.off td{opacity:.5}.ra-t tr.off td.c{opacity:1}
  .ra-cb{width:16px;height:16px;accent-color:#163a7f;cursor:pointer;margin:2px 0 0}
  .ra-nm{display:flex;flex-direction:column;gap:3px;color:inherit;text-decoration:none;min-width:0}.ra-nm b{color:#14224a;font-weight:600}.ra-nm:hover b{text-decoration:underline}.ra-nm span{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11.5px;color:#6d7794}
  .ra-loc{display:flex;flex-direction:column;gap:2px;min-width:0}.ra-loc b{font-weight:500;color:#14224a}.ra-loc span{font-size:11.5px;color:#6d7794}.ra-loc span.neg{color:#c0322a;font-weight:600}.ra-t b.neg{color:#c0322a!important}
  .ra-t td,.ra-t td *{white-space:normal!important}.ra-opp{display:flex;flex-direction:column;gap:3px;font-size:12px;color:#5b6478;min-width:0;line-height:1.4}.ra-opp b{color:#14224a;font-weight:500}.ra-opp i{font-style:normal;color:#163a7f;font-size:11.5px}
  .ra-num{width:64px;text-align:right;padding:4px 8px;height:30px}
  .ra-act{border:1px solid var(--line);border-radius:12px;padding:16px;background:#fff}
  .ra-msg{display:flex;flex-direction:column;gap:8px}.ra-mh{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#4b2aa8;font-weight:600}.ra-mh span{display:inline-flex;align-items:center;gap:5px}
  .ra-msg textarea{width:100%;box-sizing:border-box;min-height:92px;font:inherit;font-size:13.5px;line-height:1.5;background:#fff;resize:vertical}
  .ra-tok{font-size:11.5px;color:#6d7794}.ra-tok code{background:#f1ecfd;color:#4b2aa8;border-radius:4px;padding:1px 5px;font-size:11px}
  .ra-prev{background:#fff;border:1px dashed #d7cbf5;border-radius:8px;padding:10px 12px}.ra-prev span{font-size:11.5px;color:#6d7794}.ra-prev p{margin:4px 0 0;font-size:13px;line-height:1.5;color:#14224a}
  .ra-done{display:flex;gap:12px;align-items:flex-start;background:#effaf3;border:1px solid #bfe6cf;border-radius:10px;padding:14px}.ra-done>svg{color:#0b7a47;margin-top:1px}.ra-done div{display:flex;flex-direction:column;gap:4px}.ra-done b{color:#0b5e37}.ra-done span{font-size:12.5px;color:#3e5a4b}.ra-done a{font-size:12.5px;font-weight:600;color:#163a7f;display:inline-flex;align-items:center;gap:4px;text-decoration:none}
  .ra-steps{display:flex;gap:6px;list-style:none;margin:0 0 12px;padding:0;flex-wrap:wrap}.ra-steps li{display:flex;align-items:center;gap:5px;font-size:11.5px;color:#8a93a8;padding:3px 8px 3px 4px;border-radius:999px;background:#fff;border:1px solid #e6e9f0;white-space:nowrap}
  .ra-steps li i{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;background:#eef0f4;font-style:normal;font-size:10px;font-weight:700}.ra-steps li.done{color:#0b7a47}.ra-steps li.done i{background:#d6f0e1;color:#0b7a47}.ra-steps li.on{color:#14224a;border-color:#c9b6f5;background:#f6f1ff;font-weight:600}.ra-steps li.on i{background:var(--navy,#163a7f);color:#fff}.ra-steps li.on.neg{border-color:#f3c2be;background:#fdf0ef;color:#c0322a}.ra-steps li.on.neg i{background:#c0322a}
  .ra-note{font-size:12.5px;line-height:1.45;border-radius:8px;padding:9px 12px;margin-bottom:12px;background:#fff}.ra-note.warn{border:1px solid #f1d39b;color:#7a4a05;background:#fff9ec}.ra-note.pos{border:1px solid #bfe6cf;color:#0b5e37;background:#effaf3}.ra-note.neg{border:1px solid #f3c2be;color:#9b2620;background:#fdf0ef}
  .ra-form{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:12px}.ra-form .ra-f:first-child{grid-column:span 2}
  .ra-f{display:flex;flex-direction:column;gap:4px;min-width:0}.ra-f>span{font-size:12px;font-weight:600;color:#3b4560}.ra-f em{font-style:normal;font-size:11px;color:#6d7794;line-height:1.35}.ra-f .inp{width:100%;box-sizing:border-box;background:#fff;height:34px}.ra-f .inp:disabled{background:#f6f7fa;color:#5b6478}
  .ra-pre{display:flex;align-items:center;gap:6px;color:#5b6478;font-weight:600}.ra-pre.post b{font-size:12px;font-weight:500;white-space:nowrap}
  .ra-fine{font-size:11.5px;color:#6d7794;margin-top:10px;line-height:1.45}

  .ra-dv{display:flex;flex-direction:column;gap:16px;padding:20px}
  .ra-dvh{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap}.ra-dvh h3{margin:0;font-size:15px;font-weight:600;color:#14224a;display:flex;align-items:center;gap:7px}.ra-dvh h3 svg{color:var(--navy,#163a7f)}.ra-dvh .sub{font-size:12.5px;color:#5b6478;margin-top:4px;line-height:1.45}
  .ra-dv .ra-steps{display:flex;align-items:center;gap:0;list-style:none;margin:2px 0 0;padding:0}
  .ra-dv .ra-steps li{display:flex;align-items:center;gap:6px;font-size:12px;color:#8a93a8;white-space:nowrap;padding:0;border:0;background:none;border-radius:0}
  .ra-dv .ra-steps li+li::before{content:'';width:18px;height:1px;background:#d9dde6;margin:0 8px}
  .ra-dv .ra-steps li i{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;background:#eef0f4;color:#6d7794;font-style:normal;font-size:10.5px;font-weight:700;flex:none}
  .ra-dv .ra-steps li.done{color:#0b7a47}.ra-dv .ra-steps li.done i{background:#d6f0e1;color:#0b7a47}
  .ra-dv .ra-steps li.on{color:#14224a;font-weight:600;background:none;border:0}.ra-dv .ra-steps li.on i{background:var(--navy,#163a7f);color:#fff}.ra-dv .ra-steps li.on.neg{color:#c0322a}.ra-dv .ra-steps li.on.neg i{background:#c0322a}
  .ra-dv .ra-note{margin:0}
  .ra-grp{background:#fff;border:1px solid #ebe6f6;border-radius:10px;padding:14px 16px 16px}.ra-grp h4{margin:0 0 12px;font-size:13px;font-weight:600;color:#14224a}
  .ra-g3{display:grid;grid-template-columns:2fr 1fr 1fr;gap:12px 16px}.ra-g4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px 16px}
  .ra-grp .fld{min-width:0;gap:6px}.ra-grp .fld>label{font-size:12px;font-weight:600;color:#3b4560;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ra-grp .fld .hint{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:15px}
  .ra-grp .inp{height:36px;font-size:13.5px;color:#14224a}.ra-grp .inp:disabled{background:#f6f7fa;color:#5b6478}
  .ra-ip{position:relative}.ra-ip>span{position:absolute;left:11px;top:50%;transform:translateY(-50%);font-size:13.5px;color:#6d7794;pointer-events:none}.ra-ip .inp{padding-left:24px}.ra-ip.suf>span{left:auto;right:11px}.ra-ip.suf .inp{padding-left:10px;padding-right:26px}
  .ra-calc{display:flex;flex-direction:column;gap:12px}
  .ra-bud{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);background:#fff;border:1px solid #ebe6f6;border-radius:10px;overflow:hidden}
  .ra-bl{display:flex;flex-direction:column;gap:4px;padding:16px;border-right:1px solid #ebe6f6}.ra-bl .lb{font-size:12px;font-weight:600;color:#5b6478}.ra-bl>b{font-size:24px;font-weight:600;color:#14224a;line-height:1.2}.ra-bl>b.neg{color:#c0322a}.ra-bl .of{font-size:12.5px;color:#5b6478}
  .ra-bl .bar{display:block;height:6px;border-radius:3px;background:#eef0f4;margin:8px 0 2px;overflow:hidden}.ra-bl .bar i{display:block;height:100%;border-radius:3px;background:var(--navy,#163a7f)}.ra-bl .bar i.over{background:#c0322a}.ra-bl .hd{font-size:12px;color:#0b7a47}.ra-bl .hd.neg{color:#c0322a}
  .ra-kv{margin:0;padding:6px 16px}.ra-kv>div{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:9px 0;border-bottom:1px solid #f1f2f6}.ra-kv>div:last-child{border-bottom:0}.ra-kv dt{font-size:12.5px;color:#5b6478}.ra-kv dd{margin:0;font-size:13.5px;font-weight:600;color:#14224a;white-space:nowrap}
  .ra-est{display:flex;gap:10px;align-items:flex-start;padding:12px 16px;border-radius:10px;background:var(--surface-2);border:1px solid var(--line)}.ra-est>svg{color:var(--navy,#163a7f);margin-top:2px}.ra-est div{display:flex;flex-direction:column;gap:2px}.ra-est span{font-size:12px;font-weight:600;color:#4b2aa8}.ra-est b{font-size:14px;font-weight:600;color:#14224a}.ra-est i{font-style:normal;font-size:12px;color:#6d7794;line-height:1.45}
  .ra-dv .ra-fine{margin:0;font-size:12px;color:#6d7794;line-height:1.45}
  @media (max-width:1100px){.ra-g4{grid-template-columns:repeat(2,minmax(0,1fr))}.ra-bud{grid-template-columns:1fr}.ra-bl{border-right:0;border-bottom:1px solid #ebe6f6}}
  @media (max-width:900px){.ra-form{grid-template-columns:repeat(2,minmax(0,1fr))}.ra-calc{grid-template-columns:repeat(2,minmax(0,1fr))}}
  `);
  function recCard(ses, A, skip) {
    const sk = new Set(skip || []); // findings already shown as Suggested interventions aren't repeated here
    const top = raCards(ses).filter((x) => !sk.has(x.k)).slice(0, 3); void A;
    const body = top.length ? `<div class="ts7-ras">${top.map((x) => `<div class="ts7-ra ${x.u}"><div class="h"><span class="ra-t">${esc(x.t).replace(/(₹[\d.,]+(?:\s?[LK]|\s?Cr)?|\d[\d,.]*%?)/g, '<b>$1</b>')}</span></div>${x.d ? `<p>${x.d}</p>` : ''}<div class="ra-ft"><button class="btn xs" ${x.a || `data-act="raOpen" data-k="${x.k}"`}>${esc(x.cta)}${ic5('right', 13)}</button>${x.st || ''}</div></div>`).join('')}</div>`
      : P.empty('Nothing urgent', 'No finding stands out for this team and period.', 'check');
    return sec5('Recommended actions', '', '', body, 'ts7-rec');
  }

  P.css(`
  .r-team .ts7-two{display:grid;grid-template-columns:minmax(0,7fr) minmax(300px,3fr);gap:16px;align-items:stretch}
  .r-team .tm5-strip.three{grid-template-columns:repeat(3,minmax(0,1fr))}
  .r-team .ts7-dist{display:flex;flex-direction:column;gap:8px}
  .r-team .ts7-dist-h{display:flex;justify-content:space-between;align-items:baseline;font-size:13px;font-weight:600;color:var(--t5-ink,#14224a)}.r-team .ts7-dist-h span:last-child{font-weight:400;font-size:12px;color:var(--t5-muted,#6d7794)}
  .r-team .ts7-stack{display:flex;height:28px;border-radius:6px;overflow:hidden;gap:2px;background:#f1f3f7}
  .r-team .ts7-stack a{display:flex;align-items:center;justify-content:center;color:#fff;font-size:12px;font-weight:700;text-decoration:none;min-width:22px;transition:filter .12s}.r-team .ts7-stack a:hover{filter:brightness(.92)}
  .r-team .ts7-dl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
  .r-team .ts7-dl a{display:flex;flex-direction:column;gap:1px;padding:8px 10px;border:1px solid var(--t5-line2,#eef0f4);border-radius:8px;color:inherit;text-decoration:none}.r-team .ts7-dl a:hover{background:#fafbfd;border-color:#c9d6f2}
  .r-team .ts7-dl span{display:flex;align-items:center;gap:6px;font-size:12.5px;color:#4b5563}.r-team .ts7-dl span i{width:8px;height:8px;border-radius:50%}
  .r-team .ts7-dl b{font-size:18px;font-weight:600;color:var(--t5-ink,#14224a)}.r-team .ts7-dl b small{font-size:12px;color:var(--t5-muted,#6d7794);font-weight:500;margin-left:4px}
  .r-team .ts7-ras{display:flex;flex-direction:column;gap:8px}
  .r-team .ts7-why{display:flex;flex-direction:column;gap:4px}.r-team .ts7-why a{display:grid;grid-template-columns:minmax(0,190px) minmax(0,1fr) 34px;align-items:center;gap:12px;padding:5px 4px;border-radius:6px;color:inherit;text-decoration:none;font-size:12.5px}.r-team .ts7-why a:hover{background:#f6f8fc}.r-team .ts7-why .t{height:8px;background:#f1f3f7;border-radius:4px;position:relative}.r-team .ts7-why .t i{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:#163a7f}.r-team .ts7-why b{text-align:right;font-weight:600}
  .r-team .ts7-snap{gap:16px}
  .r-team .ts7-ra{display:flex;flex-direction:column;gap:5px;padding:10px 12px;border:1px solid var(--t5-line2,#eef0f4);border-radius:8px;background:#fff}
  .r-team .ts7-ra .h{display:flex;align-items:center;gap:8px}.r-team .ts7-ra .h i{width:8px;height:8px;border-radius:50%;background:#4f86ef;flex:none}.r-team .ts7-ra.warn .h i{background:#e8833a}.r-team .ts7-ra.crit .h i{background:#dc2626}
  .r-team .ts7-ra b{font-size:13.5px;font-weight:600;color:var(--t5-ink,#14224a)}.r-team .ts7-ra p{margin:0;font-size:12.5px;line-height:1.45;color:#4b5563}
  .r-team .ts7-ra .btn{align-self:flex-start;gap:4px;color:var(--t5-navy,#163a7f);border-color:#c9d6f2}
  .r-team .ts7-main{display:grid;grid-template-columns:minmax(0,7fr) minmax(300px,3fr);gap:16px;align-items:start}
  .r-team .ts7-tc{min-width:0}
  .r-team .ts7-tbl .tscroll{overflow-x:auto}
  .r-team .ts7-tbl table.t td.nm,.r-team .ts7-tbl table.t th.nm{position:sticky;left:0;z-index:1;background:#fff;box-shadow:1px 0 0 #eef0f4}
  .r-team .ts7-tbl table.t thead th.nm{background:#f4f6fa}
  .r-team .ts7-tbl table.t .ts7-ac{position:sticky;right:0;z-index:1;background:#fff;box-shadow:-1px 0 0 #eef0f4;width:64px;text-align:right;padding-left:8px;padding-right:12px}
  .r-team .ts7-tbl table.t thead th.ts7-ac{background:#f4f6fa}
  .r-team .ts7-tbl table.t tr.sel td,.r-team .ts7-tbl table.t tr.sel td.nm,.r-team .ts7-tbl table.t tr.sel td.ts7-ac{background:#eef3fd!important}
  .r-team .ts7-tbl table.t tr.sel td.nm{box-shadow:inset 3px 0 0 #163a7f,1px 0 0 #eef0f4}
  .r-team .ts7-tbl table.t tr.rw:hover td.nm,.r-team .ts7-tbl table.t tr.rw:hover td.ts7-ac{background:#f8f9fc}
  .r-team .ts7-tbl table.t tr.tm-tot td{background:#f8faff;font-weight:700}
  .r-team .ts7-nm{display:flex;flex-direction:column;min-width:130px}.r-team .ts7-nm span{font-size:11.5px;color:var(--t5-muted,#6d7794)}
  .r-team .ts7-act{display:inline-flex;align-items:center;gap:6px;justify-content:flex-end}
  .r-team .ts7-flag{width:8px;height:8px;border-radius:50%;background:#dc2626;box-shadow:0 0 0 3px #fdecea;flex:none}
  .r-team .ts7-cols{min-width:240px}.r-team .ts7-cols .pf{display:flex;align-items:center;gap:8px}
  .r-team .ts7-gc{display:flex;flex-direction:column;gap:12px;padding:20px;min-width:0}
  .r-team .ts7-gh h3{margin:0;font-size:16px;font-weight:600;color:var(--t5-ink,#14224a)}.r-team .ts7-gh .sub{font-size:12.5px;color:var(--t5-muted,#6d7794);margin-top:3px}
  .r-team .ts7-gt{display:flex;gap:8px;align-items:center}.r-team .ts7-sel{height:32px;flex:1;min-width:0}.r-team .ts7-sort{height:32px;white-space:nowrap}
  .r-team .ts7-bars{display:flex;flex-direction:column;gap:2px;max-height:520px;overflow-y:auto;margin:0 -6px;padding:0 6px}
  .r-team .ts7-b{display:grid;grid-template-columns:minmax(0,124px) minmax(0,1fr) 62px;align-items:center;gap:10px;padding:6px 6px;border:0;background:none;border-radius:6px;font:inherit;text-align:left;cursor:pointer;color:var(--t5-ink,#14224a)}
  .r-team .ts7-b:hover{background:#f6f8fc}.r-team .ts7-b.on{background:#eef3fd;box-shadow:inset 0 0 0 1px #c9d6f2}
  .r-team .ts7-b .l{font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.r-team .ts7-b.on .l{font-weight:700}
  .r-team .ts7-b .t{position:relative;height:12px;background:#f1f3f7;border-radius:3px}
  .r-team .ts7-b .t i{position:absolute;left:0;top:0;bottom:0;border-radius:3px;background:#8fb0e8}
  .r-team .ts7-b .t i,.r-team .ts7-b.n .t i,.r-team .ts7-b.g .t i,.r-team .ts7-b.a .t i,.r-team .ts7-b.r .t i{background:linear-gradient(90deg,#9db7ec 0%,#7d9de0 45%,#5b80d0 80%,#3d63b8 100%)}
  .r-team .ts7-b .t u{position:absolute;top:-3px;bottom:-3px;width:2px;background:#14224a;margin-left:-1px;border-radius:1px}
  .r-team .ts7-b b{font-size:12.5px;font-weight:600;text-align:right}
  .r-team .ts7-gf{display:flex;flex-direction:column;gap:8px;border-top:1px solid var(--t5-line2,#eef0f4);padding-top:10px}
  .r-team .ts7-leg{display:flex;gap:12px;flex-wrap:wrap;font-size:11.5px;color:#4b5563}.r-team .ts7-leg span{display:inline-flex;align-items:center;gap:5px}.r-team .ts7-leg i{width:7px;height:7px;border-radius:50%}.r-team .ts7-leg i.g{background:#16a34a}.r-team .ts7-leg i.a{background:#b45309}.r-team .ts7-leg i.r{background:#dc2626}
  .r-team .ts7-gsel{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px;background:#f6f8fc;border-radius:8px;padding:8px 10px}
  .ts7-d{display:flex;flex-direction:column;gap:14px}
  .ts7-ds{background:#fff;border:1px solid #e8ebf1;border-radius:8px;padding:14px 16px;display:flex;flex-direction:column;gap:12px}
  .ts7-dh{display:flex;align-items:center;justify-content:space-between;gap:8px}.ts7-dh h4{margin:0;font-size:13.5px;font-weight:600;color:#14224a}
  .ts7-kvs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
  .ts7-kv{display:flex;flex-direction:column;gap:2px;background:#f6f8fc;border-radius:8px;padding:8px 10px}.ts7-kv span{font-size:11.5px;color:#6d7794}.ts7-kv b{font-size:17px;font-weight:700;color:#14224a}
  .ts7-pv{display:flex;flex-direction:column;gap:6px;padding:4px 0 2px}
  .ts7-pt{position:relative;height:14px;background:#eef1f6;border-radius:7px}
  .ts7-pt i,.ts7-pt i.pos,.ts7-pt i.warn,.ts7-pt i.crit{position:absolute;left:0;top:0;bottom:0;border-radius:7px;background:linear-gradient(90deg,#9db7ec 0%,#7d9de0 45%,#5b80d0 80%,#3d63b8 100%)}
  .ts7-pt u{position:absolute;top:-5px;bottom:-5px;width:0;border-left:2px dashed #14224a}
  .ts7-pl{position:relative;height:30px;font-size:11.5px;color:#4b5563}
  .ts7-pl span{position:absolute;top:0;transform:translateX(-50%);white-space:nowrap}.ts7-pl span.a{top:0}.ts7-pl span.e{top:15px}.ts7-pl span.z{right:0;transform:none;color:#9aa3b5}
  .ts7-pl b{color:#14224a}
  .ts7-gap{align-self:flex-start;font-size:12px;font-weight:700;padding:3px 9px;border-radius:99px;background:#fdecea;color:#b42318}.ts7-gap.pos{background:#e6f4ec;color:#17895c}.ts7-gap.warn{background:#fff4e0;color:#b45309}
  .ts7-dr{border:1px solid #eef0f4;border-radius:8px;padding:10px 12px;display:flex;flex-direction:column;gap:8px}.ts7-dr.on{border-color:#c9d6f2;background:#fbfcff}
  .ts7-drh{display:flex;align-items:center;gap:8px;border:0;background:none;padding:0;font:inherit;text-align:left;cursor:pointer;color:#14224a}
  .ts7-drh .l{font-size:13px;font-weight:600;flex:1}.ts7-drh .c{font-size:12px;font-weight:600;color:#b42318;background:#fdecea;border-radius:6px;padding:2px 7px;white-space:nowrap}
  .ts7-cmp{display:flex;flex-direction:column;gap:3px}.ts7-cmp>span{height:7px;background:#eef1f6;border-radius:4px;position:relative}.ts7-cmp>span i{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:#163a7f}.ts7-cmp>span.b i{background:#b9c9ec}
  .ts7-cmp em{font-style:normal;font-size:11.5px;color:#6d7794}.ts7-m{font-size:12px;color:#4b5563}
  .ts7-ev{display:flex;flex-direction:column;gap:6px;border-top:1px dashed #e3e7ef;padding-top:8px}.ts7-ev .btn{align-self:flex-start}
  .ts7-op{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap}.ts7-op b{font-size:20px;font-weight:700;color:#14224a}.ts7-op span{font-size:13px;color:#4b5563}.ts7-op .dot{color:#c0c6d4}
  .ts7-ob{display:flex;flex-direction:column;gap:2px}
  .ts7-ob a{display:grid;grid-template-columns:150px minmax(0,1fr) 36px 70px;align-items:center;gap:10px;padding:6px 4px;border-radius:6px;color:inherit;text-decoration:none;font-size:12.5px}.ts7-ob a:hover{background:#f6f8fc}
  .ts7-ob .t{height:8px;background:#eef1f6;border-radius:4px;position:relative}.ts7-ob .t i{position:absolute;left:0;top:0;bottom:0;background:#163a7f;border-radius:4px}
  .ts7-ob b{text-align:right}.ts7-ob .v{text-align:right;color:#6d7794}
  .ts7-pa{display:flex;gap:8px}
  .ts7-ds .linkbtn{align-self:flex-start}
  @media (max-width:1280px){.r-team .ts7-main{grid-template-columns:minmax(0,1fr)}.r-team .ts7-bars{max-height:360px}}
  @media (max-width:1100px){.r-team .ts7-two{grid-template-columns:minmax(0,1fr)}}
  @media (max-width:640px){.r-team .tm5-strip.three{grid-template-columns:repeat(3,minmax(0,1fr))}.r-team .ts7-dl{grid-template-columns:repeat(2,minmax(0,1fr))}.ts7-kvs{grid-template-columns:repeat(2,minmax(0,1fr))}.ts7-ob a{grid-template-columns:110px minmax(0,1fr) 30px 60px}}
  `);

  /* ---------- Ask Partnr AI (page entry · knows the selected territory and period) ---------- */
  P.S.tm.aiq = null;
  const AIQ = [['why', 'Why is {t} behind target?'], ['who', 'Which SEs are driving the decline in {t}?'], ['where', 'Where is our remaining sales opportunity?'], ['hvlc', 'Which stores have high visits but low conversion?']];
  P.A.tmAsk = (d) => { P.S.tm.aiq = d.q; P.keepPop = true; };
  P.drawers.tmAsk = () => {
    fresh();
    const ses = P.ses(); if (!ses.length) return { title: 'Ask Partnr AI', body: P.empty('No SEs in scope', 'Widen the filters first.') };
    const rows = terrRows(ses); const A = terr('all', P.scopeLabel(), ses);
    const r = rows.find((x) => x.id === P.S.tm.sel) || rows.slice().sort((a, b) => a.ach - b.ach)[0];
    const qtxt = (t) => t.replace('{t}', r.name);
    let ans = '';
    const q = P.S.tm.aiq;
    if (q === 'why') { const f = drivers(r, A); ans = `<div>${changeLine(r)}</div>${f.length ? `<div><b>Most likely reasons</b> <span class="tm-tag hyp">AI hypothesis</span></div>${f.map((x, i) => `<div>${i + 1}. ${esc(x.t)} · <span class="muted">${x.m}</span></div>`).join('')}<div>${P.btn(f[0].act[0], { href: f[0].act[1], cls: 'sm primary' })}</div>` : '<div>No signal stands out against the rest of the team.</div>'}`; }
    if (q === 'who') { const d = r.xs.map((s) => ({ s, d: sv(s, 'gmv') - sv(s, 'gmv', P.per().cmp) })).filter((x) => x.d < 0).sort((a, b) => a.d - b.d).slice(0, 4); ans = d.length ? `<div>Biggest GMV drops in ${esc(r.name)} ${esc(P.per().cmpL)}:</div>${d.map((x) => `<div class="row" style="justify-content:space-between">${P.who(x.s)}<b class="neg num">−${P.inr(-x.d)}</b></div>`).join('')}<div>${P.btn('Review these SEs', { href: seList(d.map((x) => x.s), 'Driving decline · ' + r.name), cls: 'sm primary' })}</div>` : `<div>No SE in ${esc(r.name)} is below the comparison period.</div>`; }
    if (q === 'where') { const by = rows.slice().sort((a, b) => b.pipe - a.pipe).slice(0, 4); ans = `<div>Remaining to target across ${esc(P.scopeLabel())}: <b>${P.inr(A.rem)}</b>. Identified pipeline (estimate, not sales): <b>${P.inr(A.pipe)}</b> across ${P.num(A.opps.length)} customers.</div>${by.map((x) => `<div class="row" style="justify-content:space-between"><span>${esc(x.name)}</span><span class="small muted">${P.inr(x.rem)} left · <b style="color:var(--ink)">${P.inr(x.pipe)}</b> pipeline</span></div>`).join('')}`; }
    if (q === 'hvlc') { const st = terrRowsBy('store', ses).filter((x) => x.vcr >= A.vcr && x.conv < A.conv - 0.02).sort((a, b) => a.conv - b.conv); ans = st.length ? `<div>Visit completion at or above ${P.pct(A.vcr)} but conversion below ${P.pct(A.conv)}:</div>${st.slice(0, 5).map((x) => `<div class="row" style="justify-content:space-between"><span>${esc(x.name)}</span><span class="small muted">visits ${P.pct(x.vcr)} · conversion <b class="neg">${P.pct(x.conv)}</b></span></div>`).join('')}` : `<div>No dark store has above-average visit completion with below-average conversion.</div>`; }
    return { title: 'Ask Partnr AI', sub: `Context: <b>${esc(r.name)}</b> · ${esc(P.scopeLabel())} · ${esc(P.dateCtx())}`,
      body: `<div class="tm-aiq">${AIQ.map(([k, t]) => `<button class="${q === k ? 'on' : ''}" data-act="tmAsk" data-q="${k}">${P.ic('sparkle').replace('<svg ', '<svg style="width:14px;height:14px;vertical-align:-2px;color:var(--blue-500);margin-right:6px" ')}${esc(qtxt(t))}</button>`).join('')}</div>
        ${ans ? `<div class="tm-ans mt12">${ans}<div class="note">Answered from dashboard data for the current filters.</div></div>` : '<div class="note mt12">Pick a question. Answers use the territory selected in Territory Summary and the current period.</div>'}` };
  };
  function terrRowsBy(g, ses) { return Object.entries(P.groupBy(ses, GRP[g].key)).map(([k, xs]) => terr(k, GRP[g].lab(k), xs)); }

  /* ================= All SEs (redesign · view 2) =================
     One per-SE model feeds the roster, quick filters, findings, diagnosis drawer and bulk suggestions.
     Detection thresholds below are illustrative prototype rules (marked as such in the UI), not approved business rules. */
  D.tmLog = D.tmLog || {};          // seId -> [{ at, what, by }]  (reviews, instructions · visible history)
  D.tmReviewed = D.tmReviewed || {}; // seId:findingKey -> { at, by, note }
  D.tmSent = D.tmSent || {};        // instruction key -> Set of seIds sent today (duplicate guard)
  P.S.tm.bsug = P.S.tm.bsug || {};
  const logSe = (id, what) => { (D.tmLog[id] = D.tmLog[id] || []).unshift({ at: 'Today ' + P.clock(), what, by: D.manager.name }); };

  // recovery is always judged against the month target (targets are monthly); remaining working days, not hours
  const daysLeft = () => Math.max(0, D.monthDays - D.elapsedDays);
  const typConv = (s) => (s.p.mtd.conv || convOf(s.p.mtd.orders, s.p.mtd.visitsC, s.p.mtd.calls));
  const typAov = (s) => (s.p.mtd.orders ? s.p.mtd.gmv / s.p.mtd.orders : 0);
  const recovery = (s, mechs) => {
    const T = s.target.gmv, A = s.p.mtd.gmv, rem = Math.max(0, T - A), dl = daysLeft();
    const run = A / Math.max(0.5, D.elapsedDays); const need = dl ? rem / dl : rem;
    const opps = mechs.filter((m) => OPPK.some(([k]) => k === m.opp)); const pipe = P.sum(opps, 'oppValue');
    const gap = Math.max(0, rem - run * dl);                       // what the current run-rate will not cover
    const out = { T, A, rem, dl, run, need, opps, pipe, gap, conv: typConv(s), aov: typAov(s) };
    if (!T || s.band === 'new' || s.p.mtd.orders < 5) return Object.assign(out, { k: 'nodata', why: !T ? 'No month target assigned' : s.band === 'new' ? 'New SE · too early to project' : 'Too few orders this month to project' });
    if (!rem || run >= need) return Object.assign(out, { k: 'track', why: rem ? `Usual ${P.inr(run)}/day covers the ${P.inr(need)}/day needed` : 'Month target already met' });
    // recoverable only when the gap is small relative to run-rate AND open opportunities could plausibly cover it at their usual conversion
    if (need <= run * 1.35 && gap <= pipe * out.conv) return Object.assign(out, { k: 'recov', why: `Needs ${P.inr(need)}/day vs usual ${P.inr(run)}/day · open opportunities could close the ${P.inr(gap)} gap` });
    return Object.assign(out, { k: 'risk', why: need > run * 1.35 ? `Needs ${P.inr(need)}/day · ${P.pct(need / Math.max(1, run) - 1)} above the usual rate` : `The ${P.inr(gap)} gap is larger than what open opportunities usually convert to` });
  };
  const REC = { track: ['On track', 'pos'], recov: ['Recoverable', 'warn'], risk: ['At risk', 'crit'], nodata: ['Insufficient data', ''] };
  const recB = (r, id) => `<button class="tm-rec-b ${REC[r.k][1]}" data-act="drawer" data-n="tmDiag" data-se="${id}" title="${esc(r.why)} · open diagnosis">${REC[r.k][0]}</button>`;

  // productivity patterns: multi-event findings with evidence. cat: coach | ops | cust (not every finding is a performance failure)
  const FCAT = { coach: ['Selling', 'warn'], ops: ['Operational', 'info'], cust: ['Customer', ''] };
  function findings(s, mechs, base) {
    const pr = per(); const k = PK(); const f = [];
    const ints = intBySe(s.id); const vis3 = ints.filter((i) => i.type === 'visit' && i.outcome !== 'In progress');
    const vp = sv(s, 'visitsP'), vc = sv(s, 'visitsC'); const cv = convOf(sv(s, 'orders'), vc, sv(s, 'calls')), cvC = convOf(sv(s, 'orders', pr.cmp), sv(s, 'visitsC', pr.cmp), sv(s, 'calls', pr.cmp));
    const noOrd = vis3.filter((i) => i.outcome !== 'Order placed');
    const stockFu = mechs.filter((m) => m.followUp && /stock/i.test(m.followUp.note));
    const comp = D.complaints.filter((c) => c.se === s.id && c.status !== 'Resolved');
    // stock / service issues first: they explain low conversion without blaming the SE
    if (stockFu.length >= 6) f.push({ k: 'stock', cat: 'ops', w: 3, t: 'Stock checks blocking orders', d: `${stockFu.length} customers asked to call back after a stock check`, ev: [`Follow-ups pending on stock: ${stockFu.length}`], mechs: stockFu, per: 'Open follow-ups', rule: '6+ open follow-ups that mention a stock check', act: ['Raise with store ops', '#/orders' + P.qs({ store: s.store })] });
    if (comp.length >= 1) f.push({ k: 'complaint', cat: 'ops', w: 2.6, t: 'Complaint affecting purchases', d: `${comp.length} open complaint${comp.length > 1 ? 's' : ''} from her customers`, ev: comp.slice(0, 3).map((c) => `${c.type} · ${(D.mechById[c.mech] || {}).name || c.mech} · open ${Math.round(c.ageH)} h`), mechs: comp.map((c) => D.mechById[c.mech]).filter(Boolean), per: 'Open now', rule: 'Unresolved complaint on one of her customers', act: ['View complaints', '#/orders?tab=complaints'] });
    if (vp >= 3 && vc / vp >= 0.85 && cvC && cv < cvC * 0.9) f.push({ k: 'hvlo', cat: stockFu.length >= 6 ? 'ops' : 'coach', w: 2.4, t: 'High visits, low orders', d: `${P.pct(vc / vp)} of visits done, conversion ${P.pct(cv)} vs ${P.pct(cvC)} before`, ev: [`Visits ${P.num(vc)} of ${P.num(vp)}`, `Conversion ${P.pct(cv)} · ${esc(pr.cmpL)} ${P.pct(cvC)}`, `${noOrd.length} of ${vis3.length} visits in the last 3 days ended without an order`], mechs: P.uniq(noOrd.map((i) => i.mech)).map((id) => D.mechById[id]).filter(Boolean), per: pr.label, rule: 'Visit completion ≥ 85% and conversion < 90% of her comparison period', act: ['Review recent visits', P.L.se(s.id, 'calls')] });
    if (vis3.length >= 8) {
      const uniq = P.uniq(vis3.map((i) => i.mech)).length; const byM = P.groupBy(vis3, (i) => i.mech);
      const rep = Object.entries(byM).filter(([, xs]) => xs.length >= 3 && !xs.some((i) => i.outcome === 'Order placed'));
      if (rep.length) f.push({ k: 'repeat', cat: 'coach', w: 1.9, t: 'Repeated visits to same mechanics', d: `${rep.length} shop${rep.length > 1 ? 's' : ''} visited 3+ times in 3 days without an order`, ev: rep.slice(0, 3).map(([m, xs]) => `${(D.mechById[m] || {}).name || m} · ${xs.length} visits`), mechs: rep.map(([m]) => D.mechById[m]).filter(Boolean), per: 'Last 3 days', rule: 'Same shop visited 3+ times in 3 days with no order', act: ['Review beat plan', P.L.beat(s.id)] });
      else if (uniq / vis3.length < 0.6) f.push({ k: 'cover', cat: 'coach', w: 1.6, t: 'Low unique customer coverage', d: `${uniq} different shops across ${vis3.length} visits`, ev: [`${uniq} unique of ${vis3.length} visits (${P.pct(uniq / vis3.length)})`, `Portfolio: ${mechs.length} customers`], mechs: [], per: 'Last 3 days', rule: 'Unique shops < 60% of visits (8+ visits)', act: ['Review beat plan', P.L.beat(s.id)] });
    }
    const regs = mechs.filter((m) => m.life === 'active' && m.orders90 >= 6 && m.lastOrderDays >= Math.max(10, (90 / m.orders90) * 2));
    if (regs.length >= 5) f.push({ k: 'missrep', cat: 'cust', w: 2.2, t: 'Missed repeat orders', d: `${regs.length} regulars past their usual buying cycle`, ev: regs.slice(0, 3).map((m) => `${m.name} · usually every ${Math.round(90 / m.orders90)} d · last ${m.lastOrderDays} d ago`), mechs: regs, per: 'Last 90 days', rule: '5+ regulars (6+ orders in 90 d) with no order for 2× their usual gap, and at least 10 days', act: ['View opportunities', '#/mechanics' + P.qs({ tab: 'all', spoc: s.id })] });
    const fu = mechs.filter((m) => m.followUp && /Overdue/.test(m.followUp.due)); const tk = D.tasks.filter((t) => t.se === s.id && t.status !== 'Done' && t.due === 'Overdue');
    if (fu.length + tk.length >= 6) f.push({ k: 'followup', cat: 'coach', w: 2, t: 'Recurring missed follow-ups', d: `${fu.length} customer promises and ${tk.length} tasks overdue`, ev: fu.slice(0, 3).map((m) => `${m.name} · ${m.followUp.note} · ${m.followUp.due}`).concat(tk.slice(0, 2).map((t) => `Task: ${t.title}`)), mechs: fu, per: 'Open now', rule: '6+ overdue customer follow-ups or tasks', act: ['Send nudge', null, { act: 'modal', args: { n: 'nudge', ses: s.id, text: 'Please close your overdue customer follow-ups today and update the app.' } }] });
    const nr = sv(s, 'newc') + sv(s, 'react'), nrE = expNR(s);
    const actv = vc + sv(s, 'calls'); const medAct = base.medAct;
    if (s.band !== 'new' && nrE >= 2 && nr < nrE * 0.6) {
      if (actv >= medAct) f.push({ k: 'hala', cat: 'coach', w: 1.8, t: 'High activity, low acquisition', d: `Busy (${P.num(actv)} visits + calls) but ${nr} of ${Math.round(nrE)} new/reactivated expected`, ev: [`Visits + calls ${P.num(actv)} · team median ${P.num(medAct)}`, `New ${sv(s, 'newc')} · reactivated ${sv(s, 'react')} · expected ${Math.round(nrE)}`], mechs: mechs.filter((m) => m.opp === 'reactivation' || m.opp === 'first_order').slice(0, 20), per: pr.label, rule: 'Activity ≥ team median and new + reactivated < 60% of expected', act: ['View win-back list', '#/mechanics' + P.qs({ tab: 'all', spoc: s.id })] });
      else f.push({ k: 'lowacq', cat: 'coach', w: 1.5, t: 'Low new customer activation', d: `${nr} of ${Math.round(nrE)} new/reactivated expected by now`, ev: [`New ${sv(s, 'newc')} · reactivated ${sv(s, 'react')}`, `${mechs.filter((m) => m.opp === 'reactivation' || m.opp === 'first_order').length} win-back / first-order customers open`], mechs: mechs.filter((m) => m.opp === 'reactivation' || m.opp === 'first_order').slice(0, 20), per: pr.label, rule: 'New + reactivated < 60% of expected by now', act: ['View opportunities', '#/mechanics' + P.qs({ tab: 'all', spoc: s.id })] });
    }
    const sh = sv(s, 'partnr') / Math.max(1, sv(s, 'gmv')), shC = sv(s, 'partnr', pr.cmp) / Math.max(1, sv(s, 'gmv', pr.cmp));
    if (sv(s, 'gmv') > 0 && (sh < base.share - 0.04 || sh < shC - 0.04)) f.push({ k: 'partnr', cat: 'coach', w: 1.4, t: 'Low Partnr contribution', d: `Partnr ${P.pct(sh, 1)} of GMV vs ${P.pct(base.share, 1)} team`, ev: [`Partnr share ${P.pct(sh, 1)} · ${esc(pr.cmpL)} ${P.pct(shC, 1)}`, `${mechs.filter((m) => m.opp === 'partnr_switch').length} Partnr Switch shops in her portfolio`], mechs: mechs.filter((m) => m.opp === 'partnr_switch'), per: pr.label, rule: 'Share 4+ pts below team or her comparison period', act: ['View Partnr Switch shops', '#/mechanics' + P.qs({ tab: 'all', spoc: s.id })] });
    const os = ordBySe(s.id).filter((o) => o.daysAgo <= 6 && live(o)); const self = os.filter((o) => o.source === 'Self-order').length;
    if (os.length >= 5 && self / os.length < 0.2) f.push({ k: 'assist', cat: 'cust', w: 1.1, t: 'Assisted-order dependency', d: `${os.length - self} of ${os.length} orders placed by her`, ev: [`Self-orders ${self} of ${os.length} (${P.pct(self / os.length)})`], mechs: [], per: 'Last 7 days', rule: 'Self-orders < 20% of 5+ orders', act: ['View orders', '#/orders' + P.qs({ se: s.id })] });
    const g90 = mechs.map((m) => m.gmv90 || 0).sort((a, b) => b - a); const t90 = P.sum(g90, (x) => x);
    if (t90 > 0 && mechs.length >= 10 && (g90[0] + (g90[1] || 0) + (g90[2] || 0)) / t90 > 0.45) f.push({ k: 'conc', cat: 'cust', w: 1, t: 'Customer concentration', d: `Top 3 shops = ${P.pct((g90[0] + (g90[1] || 0) + (g90[2] || 0)) / t90)} of her 90-day GMV`, ev: mechs.slice().sort((a, b) => b.gmv90 - a.gmv90).slice(0, 3).map((m) => `${m.name} · ${P.inr(m.gmv90)}`), mechs: mechs.slice().sort((a, b) => b.gmv90 - a.gmv90).slice(0, 3), per: 'Last 90 days', rule: 'Top 3 customers > 45% of 90-day GMV', act: ['View customers', '#/mechanics' + P.qs({ tab: 'all', spoc: s.id })] });
    const wkC = P.chg(sv(s, 'gmv', 'week'), sv(s, 'gmv', 'lweek')), mC = P.chg(s.p.mtd.gmv, s.p.pmtd.gmv);
    if (wkC != null && mC != null && wkC <= -0.08 && mC <= -0.08) f.push({ k: 'decline', cat: 'coach', w: 2.3, t: 'Sustained performance decline', d: `GMV down this week (${P.pct(wkC, 0)}) and month to date (${P.pct(mC, 0)})`, ev: [`This week ${P.inr(sv(s, 'gmv', 'week'))} vs last week ${P.inr(sv(s, 'gmv', 'lweek'))}`, `MTD ${P.inr(s.p.mtd.gmv)} vs Oct same days ${P.inr(s.p.pmtd.gmv)}`], mechs: [], per: 'Week and month', rule: 'Down 8%+ both week-on-week and month-on-month', act: ['Open full profile', P.L.se(s.id)] });
    const mp = (D.beats[s.id] || { visits: [] }).visits.filter((v) => v.prio === 'High' && (v.status === 'missed' || v.status === 'skipped'));
    if (mp.length >= 2) f.push({ k: 'prio', cat: 'coach', w: 1.7, t: 'Priority visits missed', d: `${mp.length} high-priority visits missed or skipped today`, ev: mp.slice(0, 3).map((v) => `${(D.mechById[v.mech] || {}).name || v.mech} · ${v.time} · ${v.status}`), mechs: mp.map((v) => D.mechById[v.mech]).filter(Boolean), per: 'Today', rule: '2+ high-priority beat visits missed or skipped', act: ['Review beat plan', P.L.beat(s.id)] });
    const ST = {'stock': 'Stock issues', 'complaint': 'Open complaint', 'hvlo': 'Visits not converting', 'repeat': 'Repeat visits', 'cover': 'Low coverage', 'missrep': 'Missed reorders', 'followup': 'Missed follow-ups', 'hala': 'Busy, few new customers', 'lowacq': 'Low activation', 'partnr': 'Low Partnr share', 'assist': 'Assisted orders', 'conc': 'Concentration', 'decline': 'Sustained decline', 'prio': 'Priority visits missed'};
    f.forEach((x) => { x.st = ST[x.k] || x.t; });
    return f.sort((a, b) => b.w - a.w);
  }

  // per-render model cache
  let MODEL = null, MKEY = '';
  function model(ses) {
    const key = PK() + '|' + D.tasks.length + '|' + D.nudges.length + '|' + Object.keys(D.tmReviewed).length + '|' + D.mechanics.length;
    if (MODEL && MKEY === key && MODEL.n === D.ses.length) return MODEL;
    const all = D.ses; const acts = all.map((s) => sv(s, 'visitsC') + sv(s, 'calls')).sort((a, b) => a - b);
    const gm = P.tot(all, 'gmv', PK());
    const base = { medAct: acts[Math.floor(acts.length / 2)] || 0, share: gm ? P.tot(all, 'partnr', PK()) / gm : 0 };
    const convs = all.map((s) => convOf(sv(s, 'orders'), sv(s, 'visitsC'), sv(s, 'calls'))).sort((a, b) => a - b);
    base.medConv = convs[Math.floor(convs.length / 2)] || 0;
    base.q1Conv = convs[Math.floor(convs.length / 4)] || 0;
    const by = {};
    all.forEach((s) => { const ms = mechsOf([s]); const tgt = fullT(s); by[s.id] = { gmv: sv(s, 'gmv'), tgt, exp: sv(s, 'tgt'), ach: tgt ? sv(s, 'gmv') / tgt : 0, pace: paceP(s), conv: convOf(sv(s, 'orders'), sv(s, 'visitsC'), sv(s, 'calls')), mechs: ms, rec: recovery(s, ms), f: findings(s, ms, base), uniq: P.uniq(intBySe(s.id).filter((i) => i.type === 'visit').map((i) => i.mech)).length }; });
    MODEL = { by, base, n: D.ses.length }; MKEY = key; return MODEL;
  }
  const M = (s) => model().by[s.id];
  /* ================= SE case engine (16 Nov 2026) =================
     One case per SE: every finding for an SE is grouped into a single case and the heaviest one leads, so the same
     underlying issue never shows up twice. Category weights, in order: 1 sustained inactivity · 2 missed priority visits /
     coverage · 3 persistent underperformance · 4 high activity, poor conversion · 5 high-value reorders missed ·
     6 overdue follow-ups · 7 declining Partnr share. Inside that order the score adds severity, persistence (days),
     business impact (₹) and urgency (today). Attendance, approved leave (Darwinbox), week-off and data freshness are
     checked before missing activity counts as a performance issue. Thresholds are prototype rules, not approved rules.
     Overview › Recommended actions, All SEs › Attention, Performance insights › SEs requiring attention and the SE page
     diagnosis all read P.tmCases / P.tmCase, so counts agree everywhere. Case state lives in D.tmCaseState. */
  D.tmCaseState = D.tmCaseState || {}; // seId -> { st: nudged | called | dismissed | resolved, at, cat, out }
  const CC = { inactivity: [7, 'Sustained inactivity'], coverage: [6, 'Coverage issues'], underperformance: [5, 'Persistent underperformance'], conversion: [4, 'Low conversion'], reorders: [3, 'Missed reorders'], followups: [2, 'Missed follow-ups'], partnr: [1, 'Declining Partnr share'] };
  const LVC = { crit: ['Critical', 3], high: ['High', 2], med: ['Medium', 1] };
  const LOW_PACE = 0.6; // far behind: under 60% of the sales expected by that day (prototype rule)
  const dAgo = (d) => new Date(D.now.getTime() - d * 864e5);
  const dLab = (d) => (d === 0 ? 'today' : d === 1 ? 'yesterday' : dAgo(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }));
  const fnm = (s) => s.name.split(' ')[0];
  // attendance d days ago: today is the live record, earlier days the 30-day strip (P present · L late · A absent · LV leave · WO week-off)
  const attOn = (s, d) => (d === 0 ? ({ in: 'P', late: 'L', nci: 'NCI', absent: 'A', leave: 'LV', off: 'WO' })[s.att.status] || 'P' : (s.att30 || [])[29 - d] || 'P');
  // visits + calls logged on a day: interaction records cover the last 3 days, the sample activity log (s.tmQuiet) the days before
  const actOn = (s, d) => (d <= 2 ? intBySe(s.id).filter((i) => i.day === d).length : s.tmQuiet && d < s.tmQuiet ? 0 : null);
  const feed = (re) => (D.integrations || []).find((x) => re.test(x.name)) || { status: 'Healthy', last: '' };
  // consecutive scheduled working days (checked in) with no visit or call; leave, week-off and absent days are skipped, never counted
  function quietDays(s) {
    let n = 0, from = null;
    for (let d = 0; d < 10; d++) {
      const a = attOn(s, d);
      if (a !== 'P' && a !== 'L') { if (d === 0 && (a === 'LV' || a === 'WO')) return { n: 0 }; continue; }
      const c = actOn(s, d); if (c == null || c > 0) break;
      if (d === 0 && D.nowMin - toMin(s.att.time) < 120) continue; // checked in under 2 h ago: too early to call today quiet
      n++; from = d;
    }
    return { n, from };
  }
  // working days in a row on which month-to-date sales sat under 60% of what was expected by that day (recent daily run-rate backs out each day)
  function behindDays(s) {
    if (s.band === 'new' || !s.target.gmv || !s.p.mtd) return 0;
    const dT = s.target.gmv / D.monthDays; const run = (s.p.week.gmv || 0) / Math.max(0.5, D.periodDays.week || 1); let n = 0, w = 0;
    for (let d = 0; d < 12; d++) {
      const a = attOn(s, d); if (d > 0 && (a === 'WO' || a === 'LV')) continue;
      const el = D.elapsedDays - w; if (el < 1) break;
      if ((s.p.mtd.gmv - run * w) / (dT * el) >= LOW_PACE) break;
      n++; w += d === 0 ? D.dayProgress : 1;
    }
    return n;
  }
  const visConv = (s) => { const v = intBySe(s.id).filter((i) => i.type === 'visit' && i.outcome !== 'In progress'); return { v: v.length, o: v.filter((i) => i.outcome === 'Order placed').length }; };
  function caseBase() {
    const rates = D.ses.map((s) => { const x = visConv(s); return x.v >= 8 ? x.o / x.v : null; }).filter((x) => x != null).sort((a, b) => a - b);
    const g = P.sum(D.ses, (s) => s.p.mtd.gmv);
    return { vConv: rates[Math.floor(rates.length / 2)] || 0, share: g ? P.sum(D.ses, (s) => s.p.mtd.partnr) / g : 0 };
  }
  function caseRaw(s, base) {
    if (s.att.status === 'leave' || s.att.status === 'off') return { off: s.att.status };
    const F = []; const id = s.id; const nm = fnm(s); const b = D.beats[id] || { visits: [] }; const ints = intBySe(id); const wk = s.p.week;
    const usual = ((s.p.lm && s.p.lm.gmv) || 0) / 25; const mm = M(s); const rec = mm.rec;
    const notDone = b.visits.filter((v) => v.status !== 'done' && v.status !== 'inprogress');
    // 1 · sustained inactivity (checked in, but no visit or call)
    const q = quietDays(s);
    if (q.n >= 2) {
      const gps = feed(/GPS/), att = feed(/Attendance/); const ok = gps.status === 'Healthy' && att.status === 'Healthy';
      const pri = notDone.filter((v) => v.prio === 'High').length;
      F.push({ cat: 'inactivity', lv: q.n >= 3 ? 'crit' : 'high', days: q.n, imp: usual * q.n,
        issue: s.att.status === 'nci' ? 'Not checked in' : `No activity for ${q.n} days`, title: s.att.status === 'nci' ? `Not checked in today · no calls or visits logged for ${q.n} working days` : `No calls or visits logged for ${q.n} working days`, since: s.att.status === 'nci' ? `no activity for ${q.n} days` : `since ${dLab(q.from)}`,
        ev: [{ t: s.att.status === 'nci' ? `No visit or call since ${dLab(q.from)} · ${notDone.length} visits open today` : `Checked in all ${q.n} days · ${notDone.length} visits open today`, h: P.L.se(id, 'attendance') }, { t: `${notDone.length} of ${b.visits.length} beat visits not done today${pri ? ` · ${pri} priority` : ''}`, h: P.L.beat(id) }],
        impact: `~${P.inr(usual)} usual daily sales`,
        hyp: ok ? `Likely not going out · GPS syncing, last ping ${s.act.gpsAgo || 0} min ago at the store` : `Possibly a sync gap · ${gps.status !== 'Healthy' ? 'GPS' : 'attendance'} feed ${String(gps.status !== 'Healthy' ? gps.status : att.status).toLowerCase()}`,
        msg: `Hi ${nm}, I can't see any visit or call from you since ${dLab(q.from)}, and ${notDone.length} visits are open today. What's stopping you? Please call me.` });
    }
    // 2 · coverage: priority visits missed today, or most planned visits not done this week
    const pm = b.visits.filter((v) => v.prio === 'High' && (v.status === 'missed' || v.status === 'skipped')); const wc = wk.visitsP >= 10 ? wk.visitsC / wk.visitsP : 1;
    if (pm.length >= 2 || wc < 0.6) {
      const names = pm.slice(0, 2).map((v) => (D.mechById[v.mech] || {}).name).filter(Boolean); const pmx = pm.length >= 2;
      F.push({ cat: 'coverage', lv: pm.length >= 3 ? 'crit' : 'high', days: pmx ? 1 : 2, imp: pmx ? P.sum(pm, (v) => v.expected || 0) : (wk.visitsP - wk.visitsC) * 1500,
        issue: pmx ? `${pm.length} priority visits missed` : `${wk.visitsC} / ${wk.visitsP} visits done`, title: pmx ? `${pm.length} priority visits missed or skipped today` : `Completed ${wk.visitsC} of ${wk.visitsP} planned visits this week`, since: pmx ? 'today' : 'this week',
        ev: [{ t: pmx ? `Missed: ${names.join(', ')}${pm.length > 2 ? ` +${pm.length - 2} more` : ''}` : `${Math.round(wc * 100)}% of this week’s beat covered · ${notDone.length} visits still open today`, h: P.L.beat(id) }],
        impact: pmx ? `${pm.length} priority customers not covered` : `${wk.visitsP - wk.visitsC} customers not visited`,
        msg: pmx ? `Hi ${nm}, ${pm.length} priority visits were missed today (${names.join(', ')}). Can you cover them before 6 pm?` : `Hi ${nm}, ${wk.visitsC} of ${wk.visitsP} planned visits are done this week. What's getting in the way?` });
    }
    // 3 · persistent underperformance: far behind for several working days, or weeks under the PIP line
    const bd = behindDays(s); const pw = s.band === 'new' || s.cohort === 'None' ? 0 : pipWeeks(s); const pf = +P.cfg('pip_flag_wk') || 2, pa = +P.cfg('pip_act_wk') || 4, pp = +P.cfg('pip_pct') || 0.8;
    const pace = s.p.mtd.tgt ? s.p.mtd.gmv / s.p.mtd.tgt : 0;
    if (bd >= 3 || pw >= pf) {
      F.push({ cat: 'underperformance', lv: pw >= pa ? 'crit' : 'high', days: Math.max(bd, pw * 5), imp: rec.rem,
        issue: bd >= 3 ? `Behind pace for ${bd} days` : `Below ${P.pct(pp)} for ${pw} weeks`, title: bd >= 3 ? `Under ${P.pct(LOW_PACE)} of expected sales for ${bd} working days` : `Under ${P.pct(pp)} of the weekly target ${pw} weeks running`,
        since: bd >= 3 ? `${bd} working days` : `${pw} weeks`,
        ev: [{ t: bd >= 3 ? `At ${P.pct(pace)} of expected sales · ${P.inr(rec.rem)} to month target` : `At ${P.pct(pace)} of expected sales MTD · ${P.inr(rec.rem)} to month target`, h: P.L.se(id) }].concat(bd >= 3 && pw >= pf ? [{ t: `Under ${P.pct(pp)} of the weekly target ${pw} weeks running`, h: P.L.se(id) }] : []),
        impact: `${P.inr(rec.rem)} to month target`,
        msg: `Hi ${nm}, you're at ${P.pct(pace)} of expected sales with ${P.inr(rec.rem)} to go. ${rec.opps.length} customers have open orders. Which will you close today?` });
    }
    // 4 · high activity, poor conversion (last 3 days of visit records)
    const vc = visConv(s); const r3 = vc.v ? vc.o / vc.v : 0; const comp = wk.visitsP ? wk.visitsC / wk.visitsP : 0;
    if (vc.v >= 18 && comp >= 0.85 && r3 < base.vConv * 0.4) {
      const lost = Math.max(0, Math.round(base.vConv * vc.v - vc.o));
      F.push({ cat: 'conversion', lv: bd >= 3 ? 'high' : 'med', days: 3, imp: lost * (typAov(s) || 2000),
        issue: 'High visits, low conversion', title: `${vc.v} visits in 3 days, ${vc.o} orders`, since: 'last 3 days',
        ev: [{ t: `${vc.v} visits → ${vc.o} orders (${P.pct(r3)} vs team ${P.pct(base.vConv)}) · ${P.pct(comp)} of planned visits done`, h: P.L.se(id, 'vc') }],
        impact: `≈ ${lost} orders below the team rate`,
        hyp: s.quality && s.quality.askOrder < 0.6 ? `Likely a selling gap · order asked in ${P.pct(s.quality.askOrder)} of visits` : 'Cause unclear · stock, price or delivery may play a part',
        msg: `Hi ${nm}, ${vc.v} visits in 3 days but only ${vc.o} orders. Ask for the order on every visit today and lead with the current Partnr offer.` });
    }
    // 5 · high-value regulars past their reorder cycle
    const ro = mm.mechs.filter(reorderDue).filter((m) => m.potential === 'High');
    if (ro.length >= 8) {
      const nc = ro.filter((m) => (m.lastVisitDays == null || m.lastVisitDays > 7) && !ints.some((i) => i.mech === m.id));
      const val = P.sum(ro, (m) => m.aov || 0); const top = ro.slice().sort((a, c) => (c.aov || 0) - (a.aov || 0)).slice(0, 2).map((m) => m.name); const over = Math.max(...ro.map((m) => m.lastOrderDays - raCyc(m)));
      F.push({ cat: 'reorders', lv: nc.length >= 3 ? 'high' : 'med', days: over, imp: val,
        issue: `${ro.length} reorders overdue`, title: `${ro.length} high-value regulars past their reorder cycle`, since: `up to ${over} days overdue`,
        ev: [{ t: `${P.inr(val)} in usual orders · ${nc.length} not contacted in 7+ days`, h: '#/mechanics' + P.qs({ tab: 'all', spoc: id }) }],
        impact: `${P.inr(val)} in usual orders`, mechs: ro, nc,
        msg: `Hi ${nm}, ${ro.length} regulars are past their reorder date, incl. ${top.join(' and ')}. Please call them today; ${nc.length} haven't heard from you in a week.` });
    }
    // 6 · overdue customer follow-ups and tasks
    const fo = fuOf(s).filter((f) => f.status === 'Overdue');
    if (fo.length >= 8) {
      const nmF = fo.slice(0, 2).map((f) => (f.m ? f.m.name : f.reason));
      F.push({ cat: 'followups', lv: fo.length >= 10 ? 'high' : 'med', days: 2, imp: P.sum(fo, (f) => (f.m && f.m.aov) || 0),
        issue: `${fo.length} follow-ups overdue`, title: `${fo.length} customer follow-ups overdue`, since: 'overdue',
        ev: [{ t: nmF.join(', ') + (fo.length > 2 ? ` +${fo.length - 2} more` : ''), h: P.L.se(id) }],
        impact: `${fo.length} customer promises open`, msg: `Hi ${nm}, ${fo.length} customer follow-ups are overdue, incl. ${nmF.join(' and ')}. Please close them today and update the app.` });
    }
    // 7 · declining Partnr share (month to date vs the same days last month, and below the team)
    const sh = s.p.mtd.gmv ? s.p.mtd.partnr / s.p.mtd.gmv : 0, shC = s.p.pmtd && s.p.pmtd.gmv ? s.p.pmtd.partnr / s.p.pmtd.gmv : 0;
    if (s.p.mtd.gmv > 0 && sh < shC - 0.06 && sh < base.share - 0.03) {
      const lostP = (shC - sh) * s.p.mtd.gmv;
      F.push({ cat: 'partnr', lv: 'med', days: Math.round(D.elapsedDays), imp: lostP, issue: 'Partnr share falling', title: `Partnr share down to ${P.pct(sh)} from ${P.pct(shC)}`, since: 'this month',
        ev: [{ t: `Partnr ${P.pct(sh)} of GMV vs ${P.pct(shC)} same days last month · team ${P.pct(base.share)}`, h: P.L.se(id, 'orders') }],
        impact: `${P.inr(lostP)} less Partnr GMV`, msg: `Hi ${nm}, your Partnr share fell to ${P.pct(sh)} from ${P.pct(shC)}. Pitch Partnr 20W40 first in every visit today.` });
    }
    if (!F.length) return null;
    F.sort((a, c) => CC[c.cat][0] - CC[a.cat][0]);
    const p = F[0]; const lv = F.reduce((x, f) => (LVC[f.lv][1] > LVC[x][1] ? f.lv : x), p.lv);
    if (p.cat === 'underperformance' && !p.hyp) { const k = F.find((f) => f.cat === 'conversion' || f.cat === 'coverage' || f.cat === 'reorders' || f.cat === 'followups');
      p.hyp = k ? { conversion: 'Likely driven by low conversion: visits are done but few end in an order.', coverage: 'Likely driven by missed visits: planned customers are not being covered.', reorders: 'Likely driven by regulars missing their reorder cycle.', followups: 'Likely driven by overdue follow-ups: interested customers are not being closed.' }[k.cat] : ''; }
    const score = Math.round(CC[p.cat][0] * 100 + LVC[lv][1] * 40 + Math.min(30, p.days * 4) + Math.min(20, (p.imp || 0) / 10000) + (p.cat === 'inactivity' || p.cat === 'coverage' ? 10 : 0) + (F.length - 1) * 5);
    return { id, se: s, cat: p.cat, cats: F.map((f) => f.cat), lv, level: LVC[lv][0], score, p, sec: F.slice(1), act: lv === 'crit' ? 'call' : 'nudge' };
  }
  let TMC = null, TMCK = '';
  function tmAll() {
    tmSeed();
    const key = [D.interactions.length, D.orders.length, D.tasks.length, D.mechanics.length, D.ses.length].join('|');
    if (TMC && TMCK === key) return TMC;
    const base = caseBase(); TMC = {}; D.ses.forEach((s) => { TMC[s.id] = caseRaw(s, base); }); TMCK = key; tmCal(TMC); return TMC;
  }
  // explicit state (nudged / dismissed / resolved / call logged), else a completed outbound call placed from the case (Communications call window)
  const hhmm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m % 60)).padStart(2, '0');
  const caseSt = (c) => { if (!c) return null; const st = D.tmCaseState[c.id]; if (st && st.cat === c.cat) return st;
    const mk = (D.tmCallMark || {})[c.id]; if (mk && mk.cat === c.cat && D.comms) { const x = D.comms.slice(mk.n).find((m) => m.se === c.id && m.k === 'call' && m.from === 'm' && m.day === 0 && m.min >= mk.min && m.call && m.call.dur > 0); if (x) return { st: 'called', at: hhmm(x.min), cat: c.cat }; }
    return null; };
  const closedSt = (st) => !!st && (st.st === 'dismissed' || st.st === 'resolved');
  P.tmCase = (s) => { const c = tmAll()[s && s.id ? s.id : s]; return c && !c.off ? c : null; }; // includes dismissed / resolved
  P.tmCaseOpen = (s) => { const c = P.tmCase(s); return c && !closedSt(caseSt(c)) ? c : null; };
  P.tmCases = (ses) => (ses || P.ses()).map((s) => P.tmCaseOpen(s)).filter(Boolean).sort((a, b) => b.score - a.score);
  P.tmCaseCats = CC;
  P.A.tmCaseSt = (d) => {
    const c = P.tmCase(d.se); if (!c) return; P.S.pop = null;
    if (d.v === 'open') { delete D.tmCaseState[c.id]; logSe(c.id, 'Reopened case: ' + c.p.issue); P.toast('Case reopened · ' + esc(c.se.name)); return; }
    D.tmCaseState[c.id] = { st: d.v, at: P.clock(), cat: c.cat }; logSe(c.id, (d.v === 'resolved' ? 'Marked resolved: ' : 'Dismissed: ') + c.p.issue);
    P.toast(`${d.v === 'resolved' ? 'Marked resolved' : 'Dismissed'} · ${esc(c.se.name)} · it comes back only if a new issue appears`);
  };
  // a nudge or logged call sent from a case marks the case; nothing is marked until the CM actually sends or logs
  if (!P._tmCaseWrap) {
    P._tmCaseWrap = 1;
    const _ns = P.A.nudgeSend; P.A.nudgeSend = (d, el, ev) => { const m = P.S.modal; const r = _ns(d, el, ev); if (m && m.tmcase && !P.S.modal) { const c = P.tmCase(m.tmcase); if (c) { const nu = D.nudges[0]; D.tmCaseState[c.id] = { st: 'nudged', at: P.clock(), cat: c.cat, nid: nu && nu.se === c.id ? nu.id : null }; logSe(c.id, 'Nudged from case: ' + c.p.issue); } } return r; };
    const _ca = P.A.call; P.A.call = (d, el, ev) => { if (d && d.tmcase) { const c = P.tmCase(d.tmcase); if (c) (D.tmCallMark = D.tmCallMark || {})[c.id] = { n: (D.comms || []).length, min: toMin(P.clock()), cat: c.cat }; } return _ca(d, el, ev); };
    const _cl = P.A.callLog; P.A.callLog = (d, el, ev) => { const m = P.S.modal; let out = ''; try { out = (P.vals('.modal') || {}).out || ''; } catch (e) { out = ''; } const r = _cl(d, el, ev); if (m && m.tmcase && !P.S.modal) { const c = P.tmCase(m.tmcase); if (c) { D.tmCaseState[c.id] = { st: 'called', at: P.clock(), cat: c.cat, out }; logSe(c.id, 'Call logged from case: ' + (out || 'Reached')); } } return r; };
  }

  /* ---- Seeded cases (prototype data, deterministic, applied once before the first page renders):
     three SEs whose attendance, visits, beat plan and orders agree with one case each ---- */
  let SEEDED = false;
  function tmSeed() {
    if (SEEDED) return; SEEDED = true; if (D._tmSeed) return; D._tmSeed = 1;
    const used = new Set(['SE-0217', 'SE-0230']); // demo SEs other pages rely on
    const ok = (s) => s.att.status === 'in' && !s.att.out && !s.isKaran && !used.has(s.id) && s.band !== 'new' && D.beats[s.id] && s.p && s.p.mtd;
    const pick = (id) => (D.seById[id] && ok(D.seById[id]) ? D.seById[id] : D.ses.filter(ok).sort((a, b) => (a.id < b.id ? -1 : 1))[0]);
    const ACT = ['gmv', 'partnr', 'orders', 'qorders', 'buyers', 'newc', 'react', 'firstTime', 'visitsC', 'calls'];
    const rebuild = () => { D.intById = Object.fromEntries(D.interactions.map((i) => [i.id, i])); };
    const rank = (s) => { s.pace = s.p.mtd.tgt ? s.p.mtd.gmv / s.p.mtd.tgt : 0; s.ach = s.p.mtd.gmv / s.target.gmv; if (P.bucket) { const b = P.bucket(s); s.band = b.b; s.bucketReason = b.why; } };
    // 1 · Sustained inactivity: checked in on every working day since Thu 5 Nov, no visit or call logged
    // 16 Nov comment: three SEs inactive for more than 3 working days (Sunil 5 days, two others 4 days)
    [['SE-0267', 6, '09:52'], ['SE-0298', 5, '09:41'], ['SE-0352', 5, '10:05'], ['SE-0312', 5, '09:47'], ['SE-0245', 5, '09:38'], ['SE-0326', 5, '09:58']].forEach(([sid, QD, tIn]) => { // 16 Nov user: more than 3 SEs in this case
    const a = pick(sid);
    if (a) {
      used.add(a.id); a.tmQuiet = QD; a.tmAttFix = QD;
      for (let d = 1; d <= QD; d++) a.att30[29 - d] = dAgo(d).getDay() === 0 ? 'WO' : 'P';
      a.att30[29] = 'P'; a.attDays = a.att30.filter((x) => x === 'P' || x === 'L').length; a.lateDays = a.att30.filter((x) => x === 'L').length;
      a.att = { status: 'in', time: tIn }; a.act = { status: 'idle', since: D.nowMin - (+tIn.slice(0, 2) * 60 + +tIn.slice(3)), gpsAgo: 4 };
      const st = D.storeById[a.store]; if (st && st.x != null) a.pos = { x: st.x + 0.6, y: st.y + 0.4 };
      D.interactions = D.interactions.filter((i) => i.se !== a.id || (i.day || 0) >= QD); rebuild(); /* 24 Nov user: only the inactive days are empty; older visits stay, so lists and totals agree */ { const l7 = a.p && a.p.l7; if (l7) { const f = Math.max(0, 7 - QD) / 7; ['visitsC', 'calls'].forEach((k) => { if (l7[k] != null) l7[k] = Math.round(l7[k] * f); }); } }
      D.beats[a.id].visits.forEach((v) => { v.interaction = null; v.status = v.tMin + 30 < D.nowMin ? 'missed' : 'planned'; });
      a.firstVisit = null; a.lastVisit = null; a.lowActivity = true;
      let qw = 0; for (let d = 0; d < QD; d++) { const x = a.att30[29 - d]; if (x === 'P' || x === 'L') qw += d === 0 ? D.dayProgress : 1; }
      ['today', 'yday', 'week'].forEach((k) => { const q = a.p[k]; if (q) { ACT.forEach((m) => { q[m] = 0; }); q.conv = 0; } });
      const f = Math.max(0, (D.elapsedDays - qw) / D.elapsedDays); ACT.forEach((m) => { a.p.mtd[m] = Math.round((a.p.mtd[m] || 0) * f); });
      D.orders.forEach((o) => { if (o.se === a.id && o.daysAgo <= QD - 1 && o.source === 'Assisted') { o.source = 'Self-order'; o.via = null; } });
      rank(a);
      if (sid === 'SE-0352') { a.att = { status: 'nci' }; a.act = { status: 'off', since: 0, gpsAgo: null }; a.tmNci = true; } // 16 Nov comment: third inactive SE has not checked in today either
    }
    });
    // 2 · High visits, low conversion: most planned visits done, 3 orders from the last 3 days of visits, under 60% of pace for 4 working days
    const c = pick('SE-0365');
    if (c) {
      used.add(c.id); const NO = ['Interested', 'Follow-up', 'Not interested'];
      [0, 1, 2].forEach((d) => D.interactions.filter((i) => i.se === c.id && i.type === 'visit' && i.day === d && i.outcome === 'Order placed').forEach((i, j) => { if (j) { i.outcome = NO[j % NO.length]; i.order = null; } }));
      const dT = c.target.gmv / D.monthDays;
      const setG = (q, g) => { if (!q) return; const k = q.gmv ? g / q.gmv : 0; q.partnr = Math.round((q.partnr || 0) * k); q.orders = Math.max(0, Math.round(g / 2400)); q.qorders = Math.round(q.orders * 0.6); q.buyers = Math.round(q.orders * 0.85); q.gmv = Math.round(g); };
      setG(c.p.mtd, c.p.mtd.tgt * 0.45); setG(c.p.week, dT * 0.2 * (D.periodDays.week || 1)); setG(c.p.today, dT * 0.2 * D.dayProgress); setG(c.p.yday, dT * 0.2);
      c.p.week.visitsC = Math.max(c.p.today.visitsC || 0, Math.round(c.p.week.visitsP * 0.95)); c.p.mtd.visitsC = Math.max(c.p.mtd.visitsC, Math.round(c.p.mtd.visitsP * 0.93));
      if (c.quality) c.quality.askOrder = 0.46;
      rank(c);
    }
    // 3 · Missed reorders: 8 high-value regulars past their usual cycle, 3 of them not contacted for more than a week
    const r = pick('SE-0291');
    if (r) {
      used.add(r.id); const inBeat = new Set(D.beats[r.id].visits.map((v) => v.mech));
      const ms = r.mechs.map((id) => D.mechById[id]).filter((m) => m && m.orders90 >= 3 && !inBeat.has(m.id) && !(m.shopStatus && /Closed/.test(m.shopStatus.s))).sort((x, y) => (y.aov || 0) - (x.aov || 0) || (x.id < y.id ? -1 : 1)).slice(0, 8);
      const set = new Set(ms.map((m) => m.id));
      ms.forEach((m, i) => {
        m.orders90 = 12; m.potential = 'High'; m.life = 'active'; m.lastOrderDays = 13 + (i % 4); m.lastVisitDays = i < 3 ? 9 + i : 3 + (i % 3); m.gmv90 = 12 * (m.aov || 0);
        let k = 0; D.orders.filter((o) => o.mech === m.id && o.daysAgo < m.lastOrderDays).sort((x, y) => x.daysAgo - y.daysAgo).forEach((o) => { o.daysAgo = m.lastOrderDays + 8 * k++; });
      });
      D.interactions = D.interactions.filter((i) => !set.has(i.mech)); rebuild();
      r.mechs.map((id) => D.mechById[id]).filter((m) => m && !set.has(m.id) && m.potential === 'High' && reorderDue(m)).forEach((m) => { m.potential = 'Medium'; }); // exactly these 8 are the high-value overdue regulars
    }
    // 16 Nov comment (Territory performance): only the 4 furthest-behind dark stores struggle; every other store is doing well.
    // SEs in the other stores (except the seeded case SEs) are brought to 92–115% of their expected sales in every period, so the
    // language and numbers agree everywhere (Territory summary, All SEs, KPIs). Deterministic per SE.
    {
      const stP = Object.entries(P.groupBy(D.ses.filter((x) => x.p && x.p.mtd && x.p.mtd.tgt > 0), (x) => x.store)).map(([k, xs]) => ({ k, pc: P.sum(xs, (x) => x.p.mtd.gmv) / Math.max(1, P.sum(xs, (x) => x.p.mtd.tgt)) })).sort((a, b) => a.pc - b.pc);
      const caseSt = new Set(D.ses.filter((x) => used.has(x.id) && x.id !== 'SE-0217' && x.id !== 'SE-0230').map((x) => x.store)); // stores holding the seeded problem SEs
      const quietSt = new Set(D.ses.filter((x) => x.tmQuiet).map((x) => x.store)); // stores of the SEs with no activity for days come first
      const weak = new Set(stP.filter((x) => quietSt.has(x.k)).concat(stP.filter((x) => !quietSt.has(x.k) && caseSt.has(x.k)), stP.filter((x) => !caseSt.has(x.k))).slice(0, 4).map((x) => x.k)); D.tmWeakStores = [...weak];
      D.ses.forEach((x) => {
        if (weak.has(x.store) || used.has(x.id) || !x.p) return; const rr = D.seeded(x.id + ':good'); const r0 = rr(); const grp = r0 < 0.15 ? 'good' : r0 < 0.75 ? 'mid' : 'low'; x._tmGrp = grp; const tgtR = grp === 'good' ? 1.0 + rr() * 0.12 : grp === 'mid' ? 0.92 + rr() * 0.07 : 0.7 + rr() * 0.16; // few over-achievers (18 Nov user): ~15% slightly ahead (100–112%), most just under pace
        Object.keys(x.p).forEach((k) => { const q = x.p[k]; if (!q || !(q.tgt > 0)) return; const cur = (q.gmv || 0) / q.tgt;
          const f = q.gmv > 0 ? Math.min(4, tgtR / cur) : 0; const g = Math.round(q.tgt * tgtR);
          ['partnr', 'orders', 'qorders', 'buyers'].forEach((m) => { if (q[m] != null) q[m] = f ? Math.round(q[m] * f) : Math.max(q[m] || 0, Math.round(g / 2400 * (m === 'partnr' ? 0 : 1))); });
          if (!f && q.partnr != null) q.partnr = Math.round(g * 0.17); q.gmv = g; });
        rank(x);
      });
      // store-level top-up: a store outside the 4 weak ones ends near pace (~95% of expected) in every period, even when it holds a seeded case SE
      Object.entries(P.groupBy(D.ses.filter((x) => !weak.has(x.store) && x.p), (x) => x.store)).forEach(([, xs]) => {
        let free = xs.filter((x) => !used.has(x.id) && x._tmGrp === 'good'); if (!free.length) return; // only the strong SEs carry the store
        Object.keys(xs[0].p).forEach((k) => { const T = P.sum(xs, (x) => (x.p[k] && x.p[k].tgt) || 0); if (!(T > 0)) return; const G = P.sum(xs, (x) => (x.p[k] && x.p[k].gmv) || 0);
          const need = T * 0.95 - G; if (need <= 0) return; const fg = P.sum(free, (x) => (x.p[k] && x.p[k].gmv) || 0); if (!(fg > 0)) return; const f = Math.min(1.05, 1 + need / fg); // 18 Nov: healthy stores near pace (~95%), without pushing anyone far past target
          free.forEach((x) => { const q = x.p[k]; if (!q) return; ['gmv', 'partnr', 'orders', 'qorders', 'buyers'].forEach((m) => { if (q[m] != null) q[m] = Math.round(q[m] * f); }); }); });
        free.forEach(rank);
      });
    }
  }
  P.tmSeed = tmSeed; // 24 Nov: the order-number alignment (data.js D.alignOrders) runs right after these seeded cases
  if (!P._tmSeedWrap) { P._tmSeedWrap = 1; const _or = P.onRoute; P.onRoute = (...a) => { tmSeed(); return _or(...a); }; }

  /* ---- case UI pieces (shared by Overview, All SEs, Performance insights and the SE page) ---- */
  const cDot = (lv) => `<i class="tmc-dot ${lv}" aria-hidden="true"></i>`;
  const ST_L = { nudged: 'Nudged', called: 'Called', dismissed: 'Dismissed', resolved: 'Resolved' };
  // a nudge sent from a case shows its live delivery status from the Nudges module (D.nudges) and links there
  const nuSt = (st) => { const n = st && st.nid && D.nudges.find((x) => x.id === st.nid); return n ? n.status : ''; };
  const cState = (c) => { const st = caseSt(c); if (!st) return ''; if (st.st === 'nudged') return `<a class="tmc-st nudged" href="#/nudges?tab=history" title="Open in Nudges">${ic5('send', 11)}Nudged · ${esc(st.at)}${nuSt(st) ? ' · ' + esc(nuSt(st)) : ''}</a>`; return `<span class="tmc-st ${st.st}" title="${esc(st.st === 'called' && st.out ? st.out : ST_L[st.st])}">${ic5(st.st === 'nudged' ? 'send' : st.st === 'called' ? 'phone' : 'check', 11)}${ST_L[st.st]}${st.st === 'called' && st.out && /No answer/.test(st.out) ? ' · no answer' : ''} · ${esc(st.at)}</span>`; };
  const cMsg = (c) => String(c.p.msg).slice(0, 160); P.tmCaseMsg = cMsg;
  const cNudge = (c, cls) => `<button class="btn ${cls || 'xs'}" data-act="modal" data-n="nudge" data-ses="${c.id}" data-tmcase="${c.id}" data-text="${esc(cMsg(c))}" title="WhatsApp, AI-drafted from this case. You can edit it before it is sent.">${sm('send')}Nudge</button>`;
  const cCall = (c, cls) => `<button class="btn ${cls || 'xs'}" data-act="call" data-se="${c.id}" data-tmcase="${c.id}" title="Call ${esc(c.se.name)}, then log the outcome">${sm('phone')}Call</button>`;
  const cAct = (c, cls) => (c.act === 'call' ? cCall(c, cls) : cNudge(c, cls));
  const cMenu = (c) => { const pid = 'tmcm-' + c.id; const open = P.S.pop === pid; const st = caseSt(c);
    return `<span class="tmc-mw" data-stop="1"><button class="btn xs icon" data-act="pop" data-id="${open ? '' : pid}" aria-label="More for ${esc(c.se.name)}’s case" aria-expanded="${open}">${P.ic('more')}</button>${open ? `<div class="pop r tm-menu" data-stop="1">
      ${c.act === 'call' ? `<button data-act="modal" data-n="nudge" data-ses="${c.id}" data-tmcase="${c.id}" data-text="${esc(cMsg(c))}">${sm('send')} Send nudge</button>` : `<button data-act="call" data-se="${c.id}" data-tmcase="${c.id}">${sm('phone')} Call SE</button>`}
      <a href="${P.L.se(c.id)}">${sm('users')} View SE</a>
      ${closedSt(st) ? `<button data-act="tmCaseSt" data-se="${c.id}" data-v="open">${sm('route')} Reopen</button>` : `<button data-act="tmCaseSt" data-se="${c.id}" data-v="resolved">${sm('check')} Mark resolved</button><button data-act="tmCaseSt" data-se="${c.id}" data-v="dismissed">${sm('x')} Dismiss</button>`}</div>` : ''}</span>`; };
  const cEv = (e) => `<a class="tmc-ev" href="${e.h}">${esc(e.t)}</a>`;
  const short2 = (id) => P.storeName(id).replace(/ \(.*\)/, '');

  // Overview › Recommended actions (user review, 16 Nov): the 4 people to contact now · person cards, one why-line, Call + Send nudge.
  // Counts and the full list live in the Needs attention KPI / Performance insights; resolve and dismiss live there too.
  function caseCard(ses) {
    const top = P.tmCases(ses).slice(0, 4);
    const card = (c) => `<div class="tmc-p">
        <div class="tmc-ph">${P.av(c.se.name, c.se.photo, 'tmc-av')}<div class="tmc-pn"><a href="${P.L.se(c.id)}"><b>${esc(c.se.name)}</b></a><span>${esc(short2(c.se.store))} · ${esc(seCity(c.se))}<i>· ${esc(c.se.cohort)}</i></span></div><span class="tmc-pi"><button class="tmc-ib" data-act="call" data-se="${c.id}" data-tmcase="${c.id}" title="Call ${esc(c.se.name.split(' ')[0])}" aria-label="Call ${esc(c.se.name)}">${sm('phone')}</button><button class="tmc-ib" data-act="modal" data-n="nudge" data-ses="${c.id}" data-tmcase="${c.id}" data-text="${esc(cMsg(c))}" title="Send nudge (WhatsApp, AI-drafted · you can edit it before sending)" aria-label="Send nudge to ${esc(c.se.name)}">${sm('send')}</button></span></div>
        <div class="tmc-pw"><i class="tmc-pd ${c.lv}" title="${esc(c.level)} priority" aria-label="${esc(c.level)} priority"></i>${esc(c.p.issue)}${cState(c) ? `<span class="tmc-pst">${cState(c)}</span>` : ''}</div></div>`;
    const body = top.length ? `<div class="tmc-ps">${top.map(card).join('')}</div>` : P.empty('No one to contact right now', 'Routine activity is on track.', 'check');
    return sec5('Act on these today', '', '', body, 'ts7-rec tmc-card');
  }

  // All SEs › Attention cell
  const attnCell = (s) => {
    if (s.att.status === 'leave' || s.att.status === 'off') return `<span class="tmc-at none">${s.att.status === 'leave' ? 'On leave' : 'Week-off'}: no action</span>`;
    const c = P.tmCase(s); if (!c) return '<span class="tmc-at none">No urgent issues</span>';
    const st = caseSt(c); if (closedSt(st)) return `<span class="tmc-at none">${ST_L[st.st]} · ${esc(st.at)}</span>`;
    return `<span class="tmc-pri" title="${esc(c.level + ' · ' + c.p.title + (c.sec.length ? ' · also: ' + c.sec.map((f) => f.issue).join(', ') : ''))}"><span class="tmc-chip ${c.lv}">${c.level}</span><span class="tmc-rsn">${esc(c.p.issue)}</span></span>${st ? `<div class="tmc-atst">${cState(c)}</div>` : ''}`;
  };
  const AL_OPTS = [['', 'All'], ['crit', 'Critical'], ['high', 'High'], ['med', 'Medium'], ['any', 'Any priority']]; // 'any' is only reached from links (not offered in the menu)
  const AC_OPTS = [['', 'All issues'], ['inactivity', 'Sustained inactivity'], ['underperformance', 'Persistent underperformance'], ['conversion', 'Low conversion'], ['coverage', 'Coverage issues'], ['followups', 'Missed follow-ups'], ['reorders', 'Missed reorders'], ['partnr', 'Declining Partnr share']];
  const alFn = (al) => (s) => { if (!al) return true; const c = P.tmCaseOpen(s); return !!c && (al === 'any' || c.lv === al); };
  const acFn = (ac) => (s) => { if (!ac) return true; const c = P.tmCaseOpen(s); return !!c && c.cats.includes(ac); };
  P.C.tmAl = (v) => { P.go(P.href({ al: v || null })); };
  P.C.tmAc = (v) => { P.go(P.href({ ac: v || null })); };

  // Performance insights › A · SEs requiring attention (the full prioritised case list)
  function casesList(ses) {
    const open = P.tmCases(ses); const closed = ses.map((s) => P.tmCase(s)).filter((c) => c && closedSt(caseSt(c)));
    const show = !!P.S.tm.cShow; const rows = show ? open.concat(closed) : open;
    const n = (lv) => open.filter((c) => c.lv === lv).length;
    const tbl = P.table({ id: 'tm-cases', rows, rowGo: (c) => P.L.se(c.id), noCols: true, export: false, bar: false, pageSize: 10, sort: { k: 'score', d: -1 }, noun: 'cases',
      empty: { t: 'No SE needs you right now', s: 'Routine activity is on track for these SEs.' },
      cols: [
        { k: 'se', l: 'SE', w: '170px', v: (c) => c.se.name, r: (c) => `<div class="tmc-who"><a href="${P.L.se(c.id)}"><b>${esc(c.se.name)}</b></a><span class="tmc-sub">${esc(short2(c.se.store))} · <span class="tmg-coh"><em style="background:${(D.cohorts[c.se.cohort] || {}).color || '#a7adba'}"></em>${esc(c.se.cohort === 'None' ? 'No target' : c.se.cohort)}</span></span></div>` },
        { k: 'issue', l: 'Issue', v: (c) => CC[c.cat][0], r: (c) => `<div class="tmc-iss"><b>${esc(c.p.title)}</b>${c.sec.length ? `<span class="muted tmc-also" title="Also: ${esc(c.sec.map((f) => f.issue).join(' · '))}">Also: ${esc(c.sec.map((f) => f.issue).join(' · '))}</span>` : ''}${c.p.hyp ? `<span class="tmc-hyp" title="AI hypothesis (inferred, not observed): ${esc(c.p.hyp)}">${ic5('sparkle', 11)}${esc(c.p.hyp)}</span>` : ''}</div>` },
        { k: 'score', l: 'Priority', w: '96px', v: (c) => (closedSt(caseSt(c)) ? -1 : c.score), r: (c) => `<span class="tmc-lv ${c.lv}">${cDot(c.lv)}${c.level}</span>` },
        { k: 'imp', l: 'Why it matters', w: '170px', v: (c) => c.p.imp || 0, r: (c) => `<span class="small">${esc(c.p.impact)}</span><div class="tmc-since">${esc(c.p.since)}</div>` },
        { k: 'act', l: '', nosort: 1, w: '152px', r: (c) => `<div class="tmc-acts" data-stop="1">${closedSt(caseSt(c)) ? '' : cAct(c)}${cMenu(c)}${cState(c) ? `<div class="tmc-atst">${cState(c)}</div>` : ''}</div>` },
      ] });
    const acts = closed.length ? `<button class="linkbtn tmc-tg" data-act="tmCShow">${show ? 'Hide' : 'Show'} ${closed.length} dismissed or resolved</button>` : '';
    return pcard({ t: 'SEs requiring investigation', sub: open.length ? `${open.length} SE${open.length === 1 ? '' : 's'} with a persistent issue · ${n('crit')} critical · ${n('high')} high · ${n('med')} medium · worst first` : 'No persistent issues', acts, cls: 'tmc-cases', id: 'tm-cases-c', body: tbl });
  }
  P.A.tmCShow = () => { P.S.tm.cShow = !P.S.tm.cShow; };

  // Performance insights › B · Productivity patterns (compact rows; a row opens the affected SEs)
  function patRows(ses) {
    const base = caseBase(); const callR = (() => { const r = D.ses.map((s) => { const c = intBySe(s.id).filter((i) => i.type === 'call'); return c.length >= 6 ? c.filter((i) => i.outcome === 'Order placed').length / c.length : null; }).filter((x) => x != null).sort((a, b) => a - b); return r[Math.floor(r.length / 2)] || 0; })();
    const act = ses.filter((s) => s.att.status !== 'leave' && s.att.status !== 'off');
    const X = (s) => { const v = intBySe(s.id).filter((i) => i.type === 'visit' && i.outcome !== 'In progress'); const c = intBySe(s.id).filter((i) => i.type === 'call'); const byM = P.groupBy(v, (i) => i.mech);
      const os = ordBySe(s.id).filter((o) => o.daysAgo <= 6 && live(o)); const self = os.filter((o) => o.source === 'Self-order').length;
      const sh = s.p.mtd.gmv ? s.p.mtd.partnr / s.p.mtd.gmv : 0, shC = s.p.pmtd && s.p.pmtd.gmv ? s.p.pmtd.partnr / s.p.pmtd.gmv : 0;
      return { v: v.length, vo: v.filter((i) => i.outcome === 'Order placed').length, c: c.length, co: c.filter((i) => i.outcome === 'Order placed').length, rep: Object.values(byM).filter((xs) => xs.length >= 3 && !xs.some((i) => i.outcome === 'Order placed')).length, uq: Object.keys(byM).length, os: os.length, self, sh, shC, fo: fuOf(s).filter((f) => f.status === 'Overdue').length }; };
    const xs = act.map((s) => ({ s, x: X(s) }));
    const sumF = (rs, f) => P.sum(rs, (r) => f(r.x));
    const PR = [
      { k: 'hvlo', l: 'High visits, low orders', ok: (x) => x.v >= 15 && x.vo / x.v < base.vConv * 0.5, m: (x) => `${x.v} visits · ${x.vo} orders`, ag: (rs) => `${sumF(rs, (x) => x.v)} visits → ${sumF(rs, (x) => x.vo)} orders in 3 days · team converts ${P.pct(base.vConv)}`, msg: 'Ask for the order on every visit today and lead with the current Partnr offer.' },
      { k: 'hclc', l: 'High calls, low conversion', ok: (x) => x.c >= 12 && x.co / x.c < callR * 0.5, m: (x) => `${x.c} calls · ${x.co} orders`, ag: (rs) => `${sumF(rs, (x) => x.c)} calls → ${sumF(rs, (x) => x.co)} orders in 3 days · team ${P.pct(callR)}`, msg: 'On every call today, ask for a small order before you hang up.' },
      { k: 'repeat', l: 'Repeated visits to the same customers', ok: (x) => x.rep >= 1, m: (x) => `${x.rep} shop${x.rep === 1 ? '' : 's'} 3+ visits, no order`, ag: (rs) => `${sumF(rs, (x) => x.rep)} shops visited 3+ times in 3 days without an order`, msg: 'Skip shops you have seen 3 times this week without an order; cover new ones from your list.' },
      { k: 'cov', l: 'Low unique-customer coverage', ok: (x) => x.v >= 8 && x.uq / x.v < 0.6, m: (x) => `${x.uq} shops in ${x.v} visits`, ag: (rs) => `${sumF(rs, (x) => x.uq)} different shops across ${sumF(rs, (x) => x.v)} visits`, msg: 'Spread this week’s visits across more of your customer list.' },
      { k: 'partnr', l: 'Declining Partnr share', ok: (x) => x.sh < x.shC - 0.04, m: (x) => `${P.pct(x.sh)} vs ${P.pct(x.shC)}`, ag: () => `Partnr share 4+ pts lower than the same days last month`, msg: 'Pitch Partnr 20W40 first in every visit today.' },
      { k: 'fu', l: 'Missed follow-ups', ok: (x) => x.fo >= 4, m: (x) => `${x.fo} overdue`, ag: (rs) => `${sumF(rs, (x) => x.fo)} customer follow-ups overdue`, msg: 'Please close your overdue customer follow-ups today and update the app.' },
      { k: 'assist', l: 'High assisted-order dependency', ok: (x) => x.os >= 5 && x.self / x.os < 0.2, m: (x) => `${x.os - x.self} of ${x.os} placed by the SE`, ag: (rs) => `${sumF(rs, (x) => x.os - x.self)} of ${sumF(rs, (x) => x.os)} orders placed by the SE in 7 days`, msg: 'Show your regulars how to reorder in the Partnr app on today’s visits.' },
    ];
    return PR.map((p) => { const rs = xs.filter((r) => p.ok(r.x)); return { p, rs }; });
  }
  // Performance insights › A · Productivity patterns (final brief, 16 Nov): compact cards · headline · affected SEs · one supporting
  // fact · commercial impact where the data has it · "Review affected SEs". Observed associations only; no causes implied.
  function patternsList(ses) {
    const base = caseBase(); const act = ses.filter((s) => s.att.status !== 'leave' && s.att.status !== 'off'); const pl = (n, a, b) => (n === 1 ? a : b);
    const X = (s) => { const v = intBySe(s.id).filter((i) => i.type === 'visit' && i.outcome !== 'In progress'); const byM = P.groupBy(v, (i) => i.mech);
      const sh = s.p.mtd.gmv ? s.p.mtd.partnr / s.p.mtd.gmv : 0, shC = s.p.pmtd && s.p.pmtd.gmv ? s.p.pmtd.partnr / s.p.pmtd.gmv : 0;
      const ro = M(s).mechs.filter(reorderDue); const nr = sv(s, 'newc') + sv(s, 'react'); const nrE = expNR(s);
      const wk = P.chg(sv(s, 'gmv', 'week'), sv(s, 'gmv', 'lweek')), mo = P.chg(s.p.mtd.gmv, s.p.pmtd.gmv);
      return { v: v.length, vo: v.filter((i) => i.outcome === 'Order placed').length, rep: Object.values(byM).filter((xs) => xs.length >= 3 && !xs.some((i) => i.outcome === 'Order placed')).length, uq: Object.keys(byM).length, sh, shC, gmv: s.p.mtd.gmv, ro: ro.length, roV: P.sum(ro, (m) => m.aov || 0), nr, nrE, wk, mo, lw: sv(s, 'gmv', 'lweek') - sv(s, 'gmv', 'week') }; };
    const xs = act.map((s) => ({ s, x: X(s) })); const S = (rs, f) => P.sum(rs, (r) => f(r.x));
    const PR = [
      { k: 'hvlo', l: 'High visits, low orders', ok: (x) => x.v >= 15 && x.vo / x.v < base.vConv * 0.5, f: (rs) => `${S(rs, (x) => x.v)} visits → ${S(rs, (x) => x.vo)} orders in 3 days · team converts ${P.pct(base.vConv)}`, im: (rs) => { const n = Math.round(S(rs, (x) => Math.max(0, base.vConv * x.v - x.vo))); return n ? `≈ ${n} orders below the team rate` : ''; } },
      { k: 'lowact', l: 'Low customer activation', ok: (x) => x.nrE >= 2 && x.nr < x.nrE * 0.6, f: (rs) => `${S(rs, (x) => x.nr)} new + reactivated vs ${Math.round(S(rs, (x) => x.nrE))} expected by now`, im: () => '' },
      { k: 'repeat', l: 'Repeated visits to the same mechanics', ok: (x) => x.rep >= 1, f: (rs) => `${S(rs, (x) => x.rep)} shops visited 3+ times in 3 days without an order`, im: () => '' },
      { k: 'cov', l: 'Low unique-mechanic coverage', ok: (x) => x.v >= 8 && x.uq / x.v < 0.6, f: (rs) => `${S(rs, (x) => x.uq)} different shops across ${S(rs, (x) => x.v)} visits`, im: () => '' },
      { k: 'partnr', l: 'Declining Partnr share', ok: (x) => x.sh < x.shC - 0.04, f: (rs) => `Partnr ${P.pct(S(rs, (x) => x.sh * x.gmv) / Math.max(1, S(rs, (x) => x.gmv)))} of GMV vs ${P.pct(S(rs, (x) => x.shC * x.gmv) / Math.max(1, S(rs, (x) => x.gmv)))} same days last month`, im: (rs) => { const v = S(rs, (x) => Math.max(0, (x.shC - x.sh) * x.gmv)); return v >= 1000 ? `${P.inr(v)} less Partnr GMV` : ''; } },
      { k: 'missrep', l: 'Missed reorders', ok: (x) => x.ro >= 12, f: (rs) => `${S(rs, (x) => x.ro)} regulars past their usual reorder cycle`, im: (rs) => `${P.inr(S(rs, (x) => x.roV))} in usual orders` },
      { k: 'decline', l: 'Sustained decline', ok: (x) => x.wk != null && x.mo != null && x.wk <= -0.08 && x.mo <= -0.08, f: () => 'GMV down 8%+ both week on week and month on month', im: (rs) => { const v = S(rs, (x) => Math.max(0, x.lw)); return v >= 1000 ? `${P.inr(v)} less GMV than last week so far` : ''; } },
    ].map((p) => ({ p, rs: xs.filter((r) => p.ok(r.x)) })).filter((r) => r.rs.length).sort((a, b) => b.rs.length - a.rs.length);
    const body = PR.length ? `<div class="tmp-cards">${PR.map(({ p, rs }) => { const im = p.im(rs); return `<div class="tmp-cd"><div class="tmp-cdh"><b>${esc(p.l)}</b><span class="num">${rs.length} SE${pl(rs.length, '', 's')}</span></div><p>${esc(p.f(rs))}</p>${im ? `<p class="tmp-im">${esc(im)}</p>` : ''}<button class="btn xs" data-act="drawer" data-n="tmInsList" data-t="${esc(p.l)}" data-ids="${rs.map((r) => r.s.id).join(',')}">Review affected SEs${ic5('right', 13)}</button></div>`; }).join('')}</div>`
      : P.empty('No pattern stands out', 'These SEs show no repeated productivity issue in the last few days.', 'check');
    return pcard({ t: 'Productivity patterns', sub: `${ses.length} SEs · visits and calls from the last 3 days, sales from the selected period · observed, not causes`, cls: 'tmp-c', body });
  }
  P.A.tmPbx = (d) => { P.S.tm.pbx = P.S.tm.pbx === d.k ? null : d.k; };


  // quick filters · reuse existing classifications where they exist
  const noAct = (s) => s.att.status === 'nci' || s.att.status === 'absent' || (on(s) && sv(s, 'visitsC', 'today') + sv(s, 'calls', 'today') === 0);
  const QF = [
    ['all', 'All SEs', () => true, ''],
    ['attn', 'Needs attention', (s) => !!P.tmCaseOpen(s), 'SEs with an open case (one per SE, worst issue first)'],
    ['pace', 'Behind expected pace', (s) => s.band !== 'new' && sv(s, 'tgt') > 0 && !offDuty(s) && paceP(s) < 1, 'GMV below the SE’s own target expected by now (same rule as the KPI card)'],
    ['cin', 'Checked in today', (s) => on(s), 'Checked in today, on time or late'],
    ['behind', 'Behind target', (s) => s.band === 'red' || s.band === 'yellow', 'Red or Yellow bucket (existing bucket rules)'],
    ['risk', 'Recovery at risk', (s) => M(s).rec.k === 'risk', 'Recovery Outlook = At risk'],
    ['lowconv', 'Low conversion', (s) => sv(s, 'visitsC') >= 3 && M(s).conv < model().base.q1Conv, 'Bottom quarter of the team on order conversion this period'],
    ['high', 'High performers', (s) => s.band === 'green', 'Green bucket (existing bucket rules)'],
    ['noact', 'No recent activity', noAct, 'Not checked in, or checked in with no visit or call today'],
  ];
  const qfFn = (k) => (QF.find((x) => x[0] === k) || QF[0])[2];

  /* --- All SEs roster --- */
  const offDay = (s) => s.att.status === 'leave' || s.att.status === 'off';
  const toMin = (t) => { const m = /^(\d+):(\d+)/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : 9999; };
  const clk = (t) => { const v = toMin(t); if (v >= 9999) return '—'; const h = Math.floor(v / 60), mm = v % 60; return `${((h + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
  P.tmClk = clk;
  const cioV = (s) => (on(s) ? toMin(s.att.time) : { nci: 2000, absent: 3000, leave: 4000, off: 5000 }[s.att.status] || 6000);
  const cioCell = (s) => {
    const st = s.att.status;
    if (on(s)) return `<span class="tm14-cio"><b class="num ${st === 'late' ? 'warn' : ''}" title="${st === 'late' ? 'Checked in late' : 'Checked in'}">${clk(s.att.time)}</b><span class="sep">–</span>${s.att.out ? `<b class="num">${clk(s.att.out)}</b>` : '<span class="tm14-open" title="Still in the field · not checked out yet">In field</span>'}</span>`;
    return { nci: '<span class="tm14-st warn">Not checked in</span>', absent: '<span class="tm14-st crit">Absent</span>', leave: `<span class="tm14-st" title="${esc(s.att.leave || '')}">On leave</span>`, off: '<span class="tm14-st">Weekly off</span>' }[st] || '<span class="faint">—</span>';
  };
  // unique assigned customers with a non-cancelled order in the selected period, counted from the order records
  const TXW = { today: [0, 0], yday: [1, 1], l7: [0, 6], week: [0, D.week ? D.week.day - 1 : 6], mtd: [0, D.now.getDate() - 1], lm: [D.now.getDate(), D.now.getDate() + 29] };
  const txm = (s) => { const w = TXW[P.per().key] || TXW.mtd; const set = new Set((s.mechs || [])); const u = new Set(); D.orders.forEach((o) => { if (o.se === s.id && !o.kam && o.status !== 'Cancelled' && o.daysAgo >= w[0] && o.daysAgo <= w[1] && set.has(o.mech)) u.add(o.mech); }); return u.size; };
  // exception-first: PIP decision > first flag > findings > below needed rate > the rest by achievement
  const flagSev = (s) => { const pw = P.sePipWeeks ? P.sePipWeeks(s) : 0; const f = (M(s).f || []).length; const rk = M(s).rec.k;
    return (pw >= (+P.cfg('pip_act_wk') || 4) ? 400 : pw >= (+P.cfg('pip_flag_wk') || 2) ? 200 : 0) + f * 40 + (rk === 'risk' ? 30 : rk === 'recov' ? 15 : 0) + Math.max(0, 1 - (M(s).ach || 0)) * 10; };
  /* All SEs column presets (16 Nov, phase 2): SE, cohort, status now and Attention stay in every preset */
  const stNow = (s) => { if (on(s)) { const k = actK(s); const l = k === 'unknown' ? 'Status unknown' : (P.ACT[k] || ['Working'])[0]; return `<span class="tmc-sn ${k === 'idle' ? 'warn' : k === 'unknown' || k === 'done' ? 'mute' : 'pos'}">${esc(l)}</span>`; }
    return `<span class="tmc-sn ${{ nci: 'warn', absent: 'crit' }[s.att.status] || 'mute'}">${esc({ nci: 'Not checked in', absent: 'Absent', leave: 'On leave', off: 'Week-off' }[s.att.status] || '—')}</span>`; };
  const incMonth = (s) => { const p = s.payout || { earned: 0, projected: 0 }; const done = weekRows(s).filter((w) => !w.cur && w.mo === 'Nov'); const e = P.sum(done, 'pay') + p.earned; return { e, p: e - p.earned + p.projected * 3 }; }; // this week + 2 weeks left in Nov at this week's projection
  const PRESETS = [['perf', 'Performance', ['gmv', 'ach', 'pace', 'partnr']], ['act', 'Activity', ['cio', 'visits', 'calls', 'last']], ['cust', 'Customers', ['port', 'txm', 'cov', 'opps']], ['inc', 'Incentives', ['incW', 'incM', 'gate', 'mgate']]];
  const SORTS = [['flag', 'Priority', -1], ['ach', 'Performance (lowest first)', 1], ['last', 'Recent activity', 1], ['opps', 'Customer opportunity', -1]];
  const presetCols = (sug, pv) => { const pr = (PRESETS.find((x) => x[0] === pv) || PRESETS[0])[2]; const all = seCols(sug); const by = Object.fromEntries(all.map((c) => [c.k, c]));
    const LBL = { ach: 'Achieved', port: 'Assigned', txm: 'Transacting', opps: 'Open opps.', gate: 'Weekly gate', cio: 'Attendance' };
    const show = ['name', 'coh', 'flag'].concat(pr).map((k) => Object.assign({}, by[k], { hide: 0 }, LBL[k] ? { l: LBL[k] } : {}, k === 'name' ? { w: '230px' } : k === 'flag' ? { w: '250px' } : k === 'status' ? { w: '118px' } : k === 'coh' ? { w: '110px' } : {}));
    const rest = all.filter((c) => !show.some((x) => x.k === c.k) && c.k !== 'menu').map((c) => Object.assign({}, c, { hide: 1 }));
    return show.concat([Object.assign({}, by.menu, { w: '52px', l: '' })], rest); };
  /* All SEs default table (final brief, 16 Nov): one information-rich table of grouped cells instead of column presets.
     SE · Sales · Customers · Field activity · Needs attention · Actions. Sort by clicking a header (default: most urgent first);
     the other metrics stay in the export, the card view and the SE profile. */
  const gridCols = (sug) => { const all = seCols(sug); const keep = new Set(['name', 'flag', 'menu']); const pl = per().label;
    const nmC = { k: 'name', l: 'SE', w: '16%', v: (s) => s.name, r: (s) => `<a class="tmg-se" href="${P.L.se(s.id)}">${P.av(s.name, s.photo, 'sm')}<span><b>${esc(s.name)}</b><i>${esc(short(s.store))} · <span class="tmg-coh"><em style="background:${(D.cohorts[s.cohort] || {}).color || '#a7adba'}"></em>${esc(s.cohort === 'None' ? 'No target' : s.cohort)}</span></i></span></a>`, tip: 'Name · dark store · cohort' };
    const salesC = { k: 'sales', l: 'Retail GMV', /* 17 Nov comment: no period word; the page period applies */ w: '11%', v: (s) => M(s).ach, r: (s) => { const t = M(s).tgt; const a = M(s).ach; return `<div class="tmg-c"><b class="num">${P.inr(sv(s, 'gmv'))}</b><i>${t ? `/ ${P.inr(t)} · <span class="${a >= 1 ? 'pos' : ''}">${P.pct(a)}</span>` : 'No target'}</i></div>`; }, tip: 'Actual GMV · target for the period and achievement % (sorts by achievement)' };
    // 17 Nov user: Partnr GMV beside Sales (CM is accountable for Partnr GMV) · actual · Partnr target for the period · achievement
    const pgC = { k: 'pgmv', l: `Partnr GMV`, w: '11%', v: (s) => { const t = sv(s, 'ptgt'); return t ? sv(s, 'partnr') / t : -1; }, r: (s) => { const t = sv(s, 'ptgt'); const a = t ? sv(s, 'partnr') / t : 0; return `<div class="tmg-c"><b class="num">${P.inr(sv(s, 'partnr'))}</b><i>${t ? `/ ${P.inr(t)} · <span class="${a >= 1 ? 'pos' : ''}">${P.pct(a)}</span>` : 'No target'}</i></div>`; }, tip: 'Partnr-brand GMV · Partnr target for the period and achievement % (sorts by achievement)' };
    const custC = { k: 'cust', l: 'Unique customers', w: '12%', v: (s) => txm(s) / Math.max(1, (s.mechs || []).length), r: (s) => `<div class="tmg-c"><b class="num">${P.num(txm(s))} / ${P.num((s.mechs || []).length)}</b><i>${P.pct(txm(s) / Math.max(1, (s.mechs || []).length))}</i></div>`, tip: 'Assigned customers with an order in the period · customers assigned (sorts by share buying)' };
    const fieldC = { k: 'field', l: 'Field activity', w: '11%', v: (s) => sv(s, 'visitsC') / Math.max(1, sv(s, 'visitsP')), r: (s) => `<div class="tmg-c"><b class="num">${P.num(sv(s, 'visitsC'))} / ${P.num(sv(s, 'visitsP'))} <small>visits</small></b><i>${P.num(sv(s, 'calls'))} calls</i></div>`, tip: 'Visits done / planned and calls in the period (sorts by visit progress)' };
    const flagC = Object.assign({}, all.find((c) => c.k === 'flag'), { l: TMQF_L[TMQF] || 'Needs attention', w: '16%', r: (s) => needCell(s) });
    const priC = { k: 'pri', l: 'Priority', w: '9%', v: (s) => { const c = P.tmCaseOpen(s); return c ? LVC[c.lv][1] * 1000 + c.score : 0; }, r: (s) => tmPri(P.tmCaseOpen(s)), tip: 'Priority of the SE’s open case: Critical, High or Medium' };
    const actC = { k: 'menu', l: '', nosort: 1, w: '96px', r: (s) => { const off = s.att.status === 'leave' || s.att.status === 'off'; const c = P.tmCaseOpen(s); return `<span class="tmg-a" data-stop="1">${off ? '' : `<button class="tmc-ib" data-act="call" data-se="${s.id}"${c ? ` data-tmcase="${c.id}"` : ''} title="Call SE" aria-label="Call ${esc(s.name)}">${P.ic('phone')}</button><button class="tmc-ib" data-act="tmNudge1" data-se="${s.id}" title="Send nudge" aria-label="Send nudge to ${esc(s.name)}">${P.ic('send')}</button>`}</span>`; } };
    const rest = all.filter((c) => !keep.has(c.k)).map((c) => Object.assign({}, c, { hide: 1 }));
    return [nmC, salesC, pgC, custC, fieldC, flagC, priC, actC].concat(rest); };
  // Needs attention cell: the most important issue + evidence/duration; neutral text when nothing is open; red only for Critical
  const needCell = (s) => { if (s.att.status === 'leave' || s.att.status === 'off') return `<span class="tmg-n none">${s.att.status === 'leave' ? 'On leave' : 'Week-off'} · no action</span>`;
    const qv = tmQfCell(s); if (qv) return qv;
    const c = P.tmCaseOpen(s); if (!c) return '<span class="tmg-n none">No urgent issues</span>';
    return `<div class="tmg-n ${c.lv}" title="${esc(c.level + ' · ' + c.p.title)}"><b><i class="tmc-pd ${c.lv}"></i>${esc(c.p.issue)}</b><i>${esc(caseSub(c))}${c.sec.length ? ` · +${c.sec.length} more` : ''}</i></div>`; };
  P.C.tmSortBy = (v) => { const o = SORTS.find((x) => x[0] === v); if (!o) return; const st = P.S.t['tm-roster']; if (st) { st.s = o[0]; st.d = o[2]; st.p = 0; } };
  function seCols(sug) {
    const g = P.cfg('today_orders_goal');
    const findCell = (s) => { const f0 = M(s).f; const f = sug ? f0.filter((x) => x.k === sug).concat(f0.filter((x) => x.k !== sug)) : f0; const rk = M(s).rec.k; if (!f.length) return rk === 'risk' || rk === 'recov' ? `<span class="tm-fl"><button class="tm-fc pace" data-act="drawer" data-n="tmDiag" data-se="${s.id}" title="Daily sales below the rate the month target needs">Below needed rate</button></span>` : '<span class="faint">—</span>'; return `<span class="tm-fl">${f.slice(0, 1).map((x) => `<button class="tm-fc ${x.cat}${D.tmReviewed[s.id + ':' + x.k] ? ' done' : ''}" data-act="drawer" data-n="tmFind" data-se="${s.id}" data-k="${x.k}" title="${esc(FCAT[x.cat][0] + ' · ' + x.d)}">${D.tmReviewed[s.id + ':' + x.k] ? P.ic('check').replace('<svg ', '<svg style="width:11px;height:11px" ') : ''}${esc(x.st)}</button>`).join('')}${f.length > 1 ? `<button class="tm-fc more" data-act="drawer" data-n="tmDiag" data-se="${s.id}" title="See all findings">+${f.length - 1}</button>` : ''}</span>`; };
    return [
      { k: 'name', l: 'SE', lock: 1, w: '220px', v: (s) => s.name, r: (s) => P.who(s, `${P.storeName(s.store)} · ${s.id}`) },
      { k: 'flag', l: 'Priority', w: '210px', v: (s) => { const c = P.tmCaseOpen(s); return c ? c.score : s.att.status === 'leave' || s.att.status === 'off' ? -2 : -1; }, r: (s) => attnCell(s), tip: 'The SE’s main issue in a few words, worst first: Critical, High or Medium. All findings for an SE are grouped into one case. Open the SE for the evidence.' },
      { k: 'coh', l: 'Cohort', v: (s) => ({ Yellow: 0, Orange: 1, Blue: 2, Green: 3 })[s.cohort], r: (s) => cohB(s.cohort), tip: 'Incentive cohort' },
      { k: 'gmv', l: 'Retail GMV', num: 1, v: (s) => sv(s, 'gmv'), r: (s) => `<b class="num">${P.inr(sv(s, 'gmv'))}</b>`, tip: 'SE-attributed GMV in the selected period' },
      { k: 'partnr', l: 'Partnr GMV', num: 1, v: (s) => sv(s, 'partnr'), r: (s) => `<span class="num">${P.inr(sv(s, 'partnr'))}</span>` },
      { k: 'tgt', l: 'Target', num: 1, v: (s) => M(s).tgt, r: (s) => `<span class="num muted">${P.inr(M(s).tgt)}</span>`, tip: 'Assigned Retail GMV target for the selected period' },
      { k: 'visits', l: 'Visits', num: 1, v: (s) => sv(s, 'visitsC') / Math.max(1, sv(s, 'visitsP')), r: (s) => { const p = sv(s, 'visitsP'), c = sv(s, 'visitsC'); return p ? `<span class="tm5-vis"><b class="num">${P.num(c)}</b><span>/${P.num(p)}</span></span>` : '<span class="faint">—</span>'; }, tip: 'Visits completed / planned' },
      { k: 'todayO', l: PK() === 'today' ? 'Orders today' : 'Orders', num: 1, v: (s) => (PK() === 'today' ? s.p.today.orders : sv(s, 'orders')), r: (s) => (PK() === 'today' ? (offDay(s) ? '<span class="faint">—</span>' : `<b class="num">${s.p.today.orders}</b>`) : `<b class="num">${P.num(sv(s, 'orders'))}</b>`), tip: 'Orders in the selected period' },
      { k: 'inc', l: 'Incentive · this week', num: 1, w: '96px', v: (s) => (s.payout ? s.payout.earned : 0), r: (s) => { const p = s.payout; if (!p) return '<span class="faint">—</span>'; const g = s.gate === 'open' ? '' : s.gate === 'atrisk' ? 'held · gate at risk' : 'gate closed';
        return `<span class="tm-inc" title="Earned this week ₹${P.num(p.earned)} · projected ₹${P.num(p.projected)} · on offer ₹${P.num(p.onOffer)}${g ? ' · ' + g : ''}"><b class="num">${P.inr(p.earned)}</b><i>proj. ${P.inr(p.projected)}</i>${g ? `<em class="${s.gate === 'locked' ? 'neg' : 'warn'}">${s.gate === 'locked' ? 'Gate closed' : 'Held'}</em>` : ''}</span>`; }, tip: 'Incentive earned this week (provisional until the week closes) and the projected payout. Held while the cohort gate is not met.' },
      { k: 'txm', l: 'Transacting customers', num: 1, w: '104px', v: (s) => txm(s), r: (s) => `<b class="num">${P.num(txm(s))}</b><span class="faint">/${P.num((s.mechs || []).length)}</span>`, tip: 'Assigned customers with at least one order in the selected period (from order records) ÷ customers assigned to the SE' },
      { k: 'infl', l: 'SE-influenced orders', w: '150px', v: (s) => { const w = TXW[P.per().key] || TXW.mtd; const r = P.seInflSplit(s, w[0], w[1]); return r.n ? r.inf / r.n : -1; }, r: (s) => { const w = TXW[P.per().key] || TXW.mtd; return `<span data-stop="1">${P.seInflBar(P.seInflSplit(s, w[0], w[1]))}</span>`; }, tip: `All orders count to target. SE-influenced = placed by the SE, or within ${P.cfg('attr_visit_h')} h of a visit or ${P.cfg('attr_call_h')} h of an SE call; the rest is organic` },
      { k: 'cio', l: 'Check-in / Check-out', v: (s) => cioV(s), r: (s) => cioCell(s), tip: 'Actual check-in and check-out times today' },
      { k: 'last', l: 'Last active', v: (s) => lastAct(s).v, r: (s) => `<span class="tm5-last ${on(s) ? 'on' : ''}">${esc(lastAct(s).t)}</span>` },
      { k: 'menu', l: 'Actions', nosort: 1, lock: 1, r: (s) => rowMenu(s) },
      // phase 2 (16 Nov) columns used by the presets
      { k: 'status', l: 'Status now', w: '128px', v: (s) => (on(s) ? 0 : { nci: 1, absent: 2, leave: 3, off: 4 }[s.att.status] || 5), r: (s) => stNow(s), tip: 'Today: field activity for SEs who checked in, otherwise attendance' },
      { k: 'pace', l: 'Expected pace', num: 1, v: (s) => (s.band === 'new' || !sv(s, 'tgt') ? -1 : paceP(s)), r: (s) => (!sv(s, 'tgt') ? '<span class="faint">—</span>' : `<b class="num ${paceP(s) < 0.6 ? 'neg' : paceP(s) < 1 ? 'warn-t' : 'pos'}">${P.pct(paceP(s))}</b>`), tip: 'Achieved ÷ expected by now (the target pro-rated to today)' },
      { k: 'calls', l: 'Calls', num: 1, v: (s) => sv(s, 'calls'), r: (s) => `<span class="num">${P.num(sv(s, 'calls'))}</span>`, tip: 'Calls in the selected period' },
      { k: 'cov', l: 'Visited · 3 d', num: 1, v: (s) => M(s).uniq / Math.max(1, M(s).mechs.length), r: (s) => `<span class="num"><b>${P.num(M(s).uniq)}</b><span class="faint">/${P.num(M(s).mechs.length)}</span></span>`, tip: 'Different customers visited in the last 3 days ÷ customers assigned' },
      { k: 'incW', l: 'Week · earned / proj.', num: 1, v: (s) => (s.payout ? s.payout.earned : 0), r: (s) => (s.cohort === 'None' || !s.payout ? '<span class="faint">No target</span>' : `<span class="tm-inc"><b class="num">${P.inr(s.payout.earned)}</b><i>proj. ${P.inr(s.payout.projected)}</i></span>`), tip: 'Earned = provisional, from qualifying work this week · Projected = estimate at the current pace' },
      { k: 'incM', l: 'Month · earned / proj.', num: 1, v: (s) => incMonth(s).e, r: (s) => { if (s.cohort === 'None' || !s.payout) return '<span class="faint">No target</span>'; const x = incMonth(s); return `<span class="tm-inc"><b class="num">${P.inr(x.e)}</b><i>proj. ${P.inr(x.p)}</i></span>`; }, tip: 'Earned this month so far (completed weeks + this week) · Projected = estimate for the month at this week’s pace. Paid monthly.' },
      { k: 'mgate', l: 'Monthly gate', v: (s) => { const m = P.mGate && P.mGate(s); return m ? m.pct : -1; }, r: (s) => { const m = P.mGate && P.mGate(s); return m ? `<span class="dst-pc ${m.pct >= 1 ? 'pos' : m.risk ? 'neg' : ''}" title="${esc(m.label + ' · ' + m.left)}"><i></i>${m.pct >= 1 ? 'Met' : m.risk ? 'At risk' : 'On pace'}</span>` : '<span class="faint">—</span>'; }, tip: 'Missing the monthly gate forfeits the month’s incentive' },
      // not shown (no column chooser on this table) · kept for sorting and export
      { k: 'ach', l: 'Achievement', num: 1, hide: 1, v: (s) => (PK() === 'today' && !on(s) ? 50 + cioV(s) / 1e4 : M(s).ach), r: (s) => P.pct(M(s).ach) }, // today: SEs not working sort after the working team
      { k: 'rem', l: 'Remaining target', num: 1, hide: 1, v: (s) => Math.max(0, M(s).tgt - M(s).gmv), r: (s) => { const r = Math.max(0, M(s).tgt - M(s).gmv); return r ? P.inr(r) : '<span class="pos b">Met</span>'; } },
      { k: 'newc', l: 'New customers', num: 1, hide: 1, v: (s) => sv(s, 'newc'), r: (s) => P.num(sv(s, 'newc')) },
      { k: 'react', l: 'Reactivated customers', num: 1, hide: 1, v: (s) => sv(s, 'react'), r: (s) => P.num(sv(s, 'react')) },
      { k: 'qorders', l: 'Qualifying orders', num: 1, hide: 1, v: (s) => sv(s, 'qorders'), r: (s) => P.num(sv(s, 'qorders')) },
      { k: 'uniq', l: 'Unique mechanics visited', num: 1, hide: 1, v: (s) => M(s).uniq, r: (s) => `${M(s).uniq} <span class="muted small">· 3 d</span>` },
      { k: 'conv', l: 'Order conversion', num: 1, hide: 1, v: (s) => M(s).conv, r: (s) => P.pct(M(s).conv) },
      { k: 'opps', l: 'Open opportunities', num: 1, hide: 1, v: (s) => M(s).rec.opps.length, r: (s) => `<a href="${'#/mechanics' + P.qs({ tab: 'all', spoc: s.id })}">${M(s).rec.opps.length}</a> <span class="muted small">· ${P.inr(M(s).rec.pipe)} est.</span>` },
      { k: 'port', l: 'Mechanic portfolio', num: 1, hide: 1, v: (s) => M(s).mechs.length, r: (s) => P.num(M(s).mechs.length) },
      { k: 'gate', l: 'Incentive eligibility', hide: 1, v: (s) => s.gate, r: (s) => P.gateB(s.gate) },
      { k: 'payout', l: 'Provisional incentive', num: 1, hide: 1, v: (s) => s.payout.projected, r: (s) => (s.cohort === 'None' ? '<span class="faint">No target</span>' : `${P.inr(s.payout.projected)} ${P.illus('Provisional')}`) },
      { k: 'att', l: 'Attendance', hide: 1, v: (s) => s.att.status, r: (s) => P.attB(s) },
      { k: 'ign', l: 'Ignored nudges', num: 1, hide: 1, v: (s) => D.nudges.filter((n) => n.se === s.id && ignored(n)).length, r: (s) => { const n = D.nudges.filter((x) => x.se === s.id && ignored(x)).length; return n ? P.badge(n + ' ignored', n > 1 ? 'crit' : 'warn') : '<span class="faint">0</span>'; } },
      { k: 'tenure', l: 'Tenure', num: 1, hide: 1, v: (s) => s.tenure, r: (s) => s.tenure + ' mo' },
    ];
  }
  function rowMenu(s) {
    const open = P.S.pop === 'tmrm-' + s.id;
    return `<span style="position:relative" data-stop="1"><button class="btn xs icon" data-act="pop" data-id="${open ? '' : 'tmrm-' + s.id}" aria-label="Actions for ${esc(s.name)}" aria-expanded="${open}">${P.ic('more')}</button>${open ? `<div class="pop r tm-menu" data-stop="1">
      <button data-act="drawer" data-n="tmDiag" data-se="${s.id}">${sm('sparkle')} Diagnose performance</button>
      <button data-act="call" data-se="${s.id}">${sm('phone')} Call SE</button>
      <button data-act="tmNudge1" data-se="${s.id}">${sm('send')} Send nudge</button>
      <a href="${P.L.beat(s.id)}">${sm('route')} Beat plan calendar</a>
      <a href="${P.L.se(s.id)}">${sm('users')} View full profile</a></div>` : ''}</span>`;
  }
  P.A.tmNudge1 = (d) => { const s = D.seById[d.se]; const c = P.tmCaseOpen(s); const f = M(s).f[0]; P.S.pop = null; P.S.modal = c ? { n: 'nudge', se: d.se, tmcase: c.id, text: cMsg(c) } : { n: 'nudge', se: d.se, text: f ? nudgeText(f, s) : '' }; };
  const nudgeText = (f, s) => ({ hvlo: 'Ask for the order on every visit today · conversion has dipped. Lead with the Partnr 20W40 offer.', repeat: 'Spread today’s visits: skip shops you’ve seen 3 times this week and cover new ones from your list.', cover: 'Cover more shops today · pick 4 you haven’t visited this week.', missrep: 'Several regulars are past their usual reorder. Call them first today.', followup: 'Please close your overdue customer follow-ups today and update the app.', hala: 'Use two visits today for win-back or first-order shops.', lowacq: 'Add two win-back or first-order shops to today’s plan.', partnr: 'Pitch Partnr on every visit today · start with your Partnr Switch shops.', assist: 'Help one regular place their next order in the app themselves today.', decline: 'Let’s review your plan together · call me when free.', prio: 'Please cover your missed priority visits first today.', stock: 'Noted the stock issues · I’ve raised them with store ops. Keep those shops warm.', complaint: 'I’m following up on the open complaints with ops · reassure those shops today.', conc: 'Add two new shops to your plan this week to spread your sales.' })[f.k] || '';

  // Quick filters: a compact secondary row under the primary tabs · four common filters, the rest under More filters
  const QF_MAIN = ['all', 'attn', 'behind', 'risk'];
  function quickFilters(base, q) {
    const cur = q.qf || 'all'; const cnt = (fn) => base.filter(fn).length;
    const item = ([k, l, fn, tip]) => `<a class="${cur === k ? 'on' : ''}" aria-current="${cur === k}" href="${P.href({ qf: k === 'all' ? null : k, ids: q.sug ? null : q.ids, focus: q.sug ? null : q.focus, sug: null })}" title="${esc(tip)}">${esc(l)}<b class="num">${cnt(fn)}</b></a>`;
    const more = QF.filter((x) => !QF_MAIN.includes(x[0])); const mOn = more.find((x) => x[0] === cur); const open = P.S.pop === 'tm-qfm';
    return `<div class="tm-qf9" role="toolbar" aria-label="Filter the SE list"><span class="lab">Quick filters</span>
      <span class="tm-qf9-s">${QF.map(item).join('')}</span>
      <span class="sp"></span>${P.info(`Findings and recovery use illustrative detection rules on sample data · hover a filter for its rule. Recovery is judged against the month target with ${daysLeft().toFixed(1)} working days left. An SE can match several filters.`)}</div>`;
  }

  // Suggested interventions: the same issue across several SEs. Optional recommendations · Review opens the exact SEs;
  // instructions or follow-ups are sent from the table after the manager selects recipients.
  const SUG = [
    ['followup', 'have overdue customer follow-ups', 'Please close your overdue customer follow-ups today and update the app.', 'Close overdue customer follow-ups', (n) => `${P.num(n)} customer follow-ups are overdue across them. Unkept promises can cost repeat orders.`, 'Overdue customer follow-ups'],
    ['missrep', 'have customers past their usual reorder cycle', 'Several regulars are past their usual reorder. Call them first today.', 'Call regulars past their reorder cycle', (n) => `${P.num(n)} regular customers haven’t reordered at twice their usual gap. A call now can recover the order.`, 'Customers past their reorder cycle'],
    ['hvlo', 'have high visits but low orders', 'Ask for the order on every visit today · lead with the Partnr 20W40 offer.', 'Review visits that didn’t convert', () => 'Most planned visits done, but conversion is below their own earlier rate. Observed only · stock, price or delivery may contribute.', 'High visits, low orders'],
    ['prio', 'missed priority visits today', 'Please cover your missed priority visits first today.', 'Cover missed priority visits', (n) => `${P.num(n)} high-priority visits were missed or skipped today. These customers were planned for today.`, 'Missed priority visits today'],
    ['lowacq', 'are behind on new customer activation', 'Add two win-back or first-order shops to today’s plan.', 'Add win-back or first-order shops to the plan', () => 'New and reactivated customers are under 60% of what’s expected by now.', 'Behind on new customer activation'],
  ];
  const SUGBY = Object.fromEntries(SUG.map((x) => [x[0], x]));
  const sugCase = { prio: 'missed' }; // findings that also exist as Needs attention cases
  function sugList(ses) {
    return SUG.map(([k, t, , , ex, ti]) => { const xs = ses.filter((s) => M(s).f.some((x) => x.k === k)); const n = P.sum(xs, (s) => (M(s).f.find((x) => x.k === k).mechs || []).length); return { k, t, ti, xs, d: ex(n) }; })
      .filter((x) => x.xs.length >= 3).sort((a, b) => b.xs.length - a.xs.length).slice(0, 3);
  }
  function suggestions(ses, q) {
    const out = sugList(ses); if (!out.length) return '';
    const ids = new Set(ses.map((s) => s.id));
    return `<section class="tm-iv9" aria-label="Suggested interventions"><div class="tm-iv9-h">${P.ic('sparkle').replace('<svg ', '<svg style="width:16px;height:16px;flex:none" ')}<h3>Suggested interventions</h3><span class="muted">Optional · based on the SEs in view</span></div>
      <div class="tm-iv9-g">${out.map((x) => { const on = q.sug === x.k; const sent = D.tmSent[x.k] ? x.xs.filter((s) => D.tmSent[x.k].has(s.id)).length : 0;
        const ct = sugCase[x.k] ? D.alerts.filter((a) => a.type === sugCase[x.k] && a.status !== 'Resolved' && ids.has(a.se)).length : 0;
        const href = on ? P.href({ ids: null, focus: null, sug: null }) : P.href({ ids: x.xs.map((s) => s.id).join(','), focus: x.xs.length + ' SEs ' + x.t, sug: x.k });
        return `<div class="tm-iv9-c${on ? ' on' : ''}"><div class="h"><b class="t">${esc(x.ti)}</b></div><p class="d">${esc(x.d)}</p>
          <div class="a"><a class="btn xs" href="${href}">${on ? 'Clear review' : `Review ${x.xs.length} SE${x.xs.length > 1 ? 's' : ''}${ic5('right', 13)}`}</a>${ct ? `<a class="tm-iv9-l" href="#/actions?type=${sugCase[x.k]}">${ct} case${ct > 1 ? 's' : ''} in Needs attention</a>` : ''}${sent ? `<span class="badge pos">Sent to ${sent}</span>` : ''}</div></div>`; }).join('')}</div>
      ${q.sug && SUGBY[q.sug] ? `<div class="tm-iv9-hint">${P.ic('info').replace('<svg ', '<svg style="width:13px;height:13px;flex:none" ')}Showing the SEs behind “${esc(SUGBY[q.sug][1])}”. Use Diagnose performance in a row’s Actions menu to check the evidence, select the SEs to act on, then send an instruction or assign a follow-up.</div>` : ''}</section>`;
  }

  // shared compact dropdown (same control as the global filters and Needs attention: .fbtn + .pop with .opt rows)
  const ddF = (id, lab, opts, cur, ch, o = {}) => { const open = P.S.pop === 'dd-' + id; const c = opts.find((x) => x[0] === cur) || opts[0];
    return `<span class="tm14-dd" data-stop="1"><button type="button" class="fbtn ${o.on ? 'on' : ''}" data-act="pop" data-id="${open ? '' : 'dd-' + id}" aria-haspopup="listbox" aria-expanded="${open}" ${o.tip ? `title="${esc(o.tip)}"` : ''}>${lab ? `<span class="k">${esc(lab)}</span>` : ''}<span class="v">${esc(c[1])}</span>${P.ic('down')}</button>${open ? `<div class="pop tm14-ddp ${o.left ? 'l' : ''}" role="listbox" aria-label="${esc(lab || c[1])}">${opts.map(([v, l, n]) => `<div class="opt ${v === cur ? 'sel' : ''}" role="option" aria-selected="${v === cur}" data-act="tmDd" data-ch="${ch}" data-v="${esc(v)}"><span>${esc(l)}</span>${n != null ? `<b class="c num">${esc(String(n))}</b>` : ''}<span class="ck">${v === cur ? P.ic('check') : ''}</span></div>`).join('')}</div>` : ''}</span>`; };
  P.ddF = ddF;
  P.A.tmDd = (d) => { P.S.pop = null; const f = P.C[d.ch]; if (f) f(d.v, { dataset: d, value: d.v }); };
  P.C.tmQf = (v) => { const q = P.R.q; P.go(P.href({ qf: v === 'all' ? null : v, iv: null, sug: null, ids: q.iv || q.sug ? null : q.ids, focus: q.iv || q.sug ? null : q.focus })); };

  // Suggested interventions · only for a selected smart filter; content follows the filter (title · one line · one CTA)
  const ivCtx = (qf, xs) => {
    const k = xs.length; if (!k) return [];
    const C = (key, t, d, cta, ys) => ({ key, t, d, cta, ys });
    const fu = xs.filter((s) => M(s).f.some((f) => f.k === 'followup')); const fuN = P.sum(fu, (s) => (M(s).f.find((f) => f.k === 'followup').mechs || []).length);
    const remOf = (s) => Math.max(0, M(s).tgt - M(s).gmv);
    const fewOpp = xs.filter((s) => remOf(s) > 0 && M(s).rec.pipe * Math.max(0.1, M(s).rec.conv || 0.3) < remOf(s));
    const pl = (n, a, b) => (n === 1 ? a : b);
    const out = {
      attn: () => {
        const pv = xs.map((s) => [s, D.beats[s.id].visits.filter((v) => v.prio === 'High' && v.status === 'planned' && v.tMin + 30 < D.nowMin).length]).filter((x) => x[1]);
        const gap = xs.filter((s) => s.band !== 'new' && sv(s, 'tgt') > 0 && paceP(s) < RED());
        return [C('fu', 'Customer follow-ups overdue', `${P.num(fuN)} customer follow-ups are overdue across ${fu.length} SEs.`, 'See overdue follow-ups', fu),
          C('pv', 'Priority visits at risk', `${P.num(P.sum(pv, (x) => x[1]))} high-priority visits are past their planned time.`, 'See the visits', pv.map((x) => x[0])),
          C('gap', 'Large performance gaps', `${gap.length} ${pl(gap.length, 'SE is', 'SEs are')} below ${P.pct(RED())} of expected sales by now.`, 'Review SEs', gap)];
      },
      behind: () => {
        const rem = P.sum(xs, remOf); const fast = xs.filter((s) => { const r = M(s).rec; return r.dl && r.need > r.run * 1.5; });
        return [C('short', 'Target shortfall', `${P.inr(rem)} is still needed to reach target across these SEs.`, 'Review SEs', xs.filter((s) => remOf(s) > 0)),
          C('time', 'Limited time left', `${fast.length} ${pl(fast.length, 'SE needs', 'SEs need')} 1.5× their usual daily sales in the ${daysLeftTxt()}.`, 'Review SEs', fast),
          C('opp', 'More order opportunities needed', `${fewOpp.length} ${pl(fewOpp.length, 'SE has', 'SEs have')} too few open opportunities to close the gap.`, 'See open opportunities', fewOpp)];
      },
      risk: () => {
        const slow = xs.filter((s) => M(s).conv < model().base.medConv);
        return [C('hard', 'Hard-to-recover targets', `${k} ${pl(k, 'SE is', 'SEs are')} unlikely to close the gap at the current pace.`, 'Review SEs', xs),
          C('opp', 'Limited open opportunities', `${fewOpp.length} ${pl(fewOpp.length, 'SE has', 'SEs have')} fewer opportunities than the remaining target needs.`, 'See open opportunities', fewOpp),
          C('conv', 'Conversion pace too slow', `${slow.length} ${pl(slow.length, 'SE converts', 'SEs convert')} below the team median with a large gap left.`, 'See the visits', slow)];
      },
      lowconv: () => {
        const vNo = xs.filter((s) => sv(s, 'visitsC') >= 3); const vN = P.sum(vNo, (s) => sv(s, 'visitsC')), oN = P.sum(vNo, (s) => sv(s, 'orders'));
        const cNo = xs.filter((s) => sv(s, 'calls') >= 5 && sv(s, 'orders') < sv(s, 'calls') * 0.15);
        return [C('vis', 'Visits without orders', `${P.num(vN)} visits produced ${P.num(oN)} orders across these SEs.`, 'See the visits', vNo),
          C('call', 'Calls not converting', `${cNo.length} ${pl(cNo.length, 'SE is', 'SEs are')} making calls with few resulting orders.`, 'Review SEs', cNo),
          C('fu', 'Follow-ups to close', `${P.num(fuN)} interested customers are waiting on a follow-up.`, 'See overdue follow-ups', fu)];
      },
      high: () => {
        const ahead = xs.filter((s) => paceP(s) >= 1.1); const acq = xs.filter((s) => sv(s, 'newc') + sv(s, 'react') >= expNR(s));
        const ext = xs.filter((s) => M(s).rec.opps.length >= 3); const pipe = P.sum(ext, (s) => M(s).rec.pipe);
        return [C('ahead', 'Ahead of target', `${ahead.length} ${pl(ahead.length, 'SE is', 'SEs are')} more than 10% ahead of expected sales.`, 'View SEs', ahead),
          C('acq', 'Strong on new customers', `${acq.length} ${pl(acq.length, 'SE has', 'SEs have')} met the new and reactivated customer goal so far.`, 'View SEs', acq),
          C('ext', 'Room to extend', `${P.inr(pipe)} in open opportunities sits with these SEs.`, 'See open opportunities', ext)];
      },
      noact: () => {
        const quiet = xs.filter((s) => on(s)); const nci = xs.filter((s) => s.att.status === 'nci'); const abs = xs.filter((s) => s.att.status === 'absent'); const absV = P.sum(abs, (s) => D.beats[s.id].visits.length);
        return [C('quiet', 'No visit or call recorded', `${quiet.length} checked-in ${pl(quiet.length, 'SE has', 'SEs have')} no visit or call logged yet today.`, 'Review SEs', quiet),
          C('nci', 'Field progress unconfirmed', `${nci.length} ${pl(nci.length, 'SE scheduled to work hasn’t', 'SEs scheduled to work haven’t')} checked in yet today.`, 'Review SEs', nci),
          C('abs', 'Planned work without cover', `${abs.length} ${pl(abs.length, 'SE is', 'SEs are')} marked absent with ${P.num(absV)} planned visits today.`, 'Review SEs', abs),
          C('fu', 'Follow-ups waiting', `${P.num(fuN)} customer follow-ups are open with these SEs.`, 'See overdue follow-ups', fu)];
      },
    }[qf];
    return out ? out().filter((x) => x.ys.length).slice(0, 3) : [];
  };
  // one card per SE: who to contact, why (specific to the selected filter), and one action
  const ivSpoc = (qf, xs) => {
    const m = (s) => M(s); const fu = (s) => { const f = m(s).f.find((x) => x.k === 'followup'); return f ? (f.mechs || []).length : 0; };
    const rem = (s) => Math.max(0, m(s).tgt - m(s).gmv); const first = (s) => s.name.split(' ')[0];
    const pv = (s) => D.beats[s.id].visits.filter((v) => v.prio === 'High' && v.status === 'planned' && v.tMin + 30 < D.nowMin).length;
    const R = {
      attn: () => xs.map((s) => { const p = pv(s), f = fu(s), g = paceP(s);
        const why = p ? `${p} priority customer visit${p === 1 ? ' is' : 's are'} past the planned time.` : f ? `${f} customer follow-up${f === 1 ? ' is' : 's are'} overdue.` : `Sales are at ${P.pct(g)} of what was expected by now.`;
        return { s, sc: p * 5 + f + (1 - g) * 4, why, cta: p ? ['Review Beat', `href="${P.L.beat(s.id)}"`] : ['Call SE', `data-act="call" data-se="${s.id}"`] }; }),
      behind: () => xs.map((s) => { const r = m(s).rec.rem; const o = m(s).rec.opps.length;
        return { s, sc: r, why: `${P.inr(r)} short of the month target with ${daysLeftTxt()}${o ? ` · ${o} open opportunities to work` : ''}.`, cta: ['Call SE', `data-act="call" data-se="${s.id}"`] }; }),
      risk: () => xs.map((s) => { const k = m(s).rec;
        return { s, sc: k.need / Math.max(1, k.run), why: `Needs ${P.inr(k.need)}/day against a usual ${P.inr(k.run)}/day to recover the target.`, cta: ['See open opportunities', `href="#/mechanics${P.qs({ tab: 'all', spoc: s.id })}"`] }; }),
      lowconv: () => xs.map((s) => { const v = sv(s, 'visitsC'), o = sv(s, 'orders');
        return { s, sc: v - o * 3, why: `${P.num(v)} visits produced ${P.num(o)} orders · ${P.pct(m(s).conv)} conversion vs the team’s ${P.pct(model().base.medConv)}.`, cta: ['See the visits', `href="${P.L.se(s.id, 'visits')}"`] }; }),
      pace: () => xs.map((s) => { const g = paceP(s); const r = Math.max(0, m(s).tgt - m(s).gmv);
        return { s, sc: 1 - g, why: `At ${P.pct(g)} of the sales expected by now · ${P.inr(r)} short of target with ${daysLeftTxt()}.`, cta: ['Call SE', `data-act="call" data-se="${s.id}"`] }; }),
      high: () => xs.map((s) => { const g = paceP(s);
        return { s, sc: g, why: `Running at ${P.pct(g)} of expected sales · a good example to share with the team.`, cta: ['Send Appreciation', `data-act="tmThanks" data-se="${s.id}"`] }; }),
      noact: () => xs.map((s) => { const a = s.att.status;
        const why = a === 'nci' ? `Hasn’t checked in yet today with ${D.beats[s.id].visits.length} visits planned.` : a === 'absent' ? `Marked absent with ${D.beats[s.id].visits.length} visits planned today.` : `Checked in at ${s.att.time} but no visit or call logged yet.`;
        return { s, sc: a === 'absent' ? 3 : a === 'nci' ? 2 : 1, why, cta: a === 'absent' ? ['Review beat plan', `href="${P.L.beat(s.id)}"`] : ['Call SE', `data-act="call" data-se="${s.id}"`] }; }),
    }[qf];
    return R ? R().sort((a, b) => b.sc - a.sc).slice(0, 3) : [];
  };
  P.A.tmThanks = (d) => { const s = D.seById[d.se]; P.S.modal = { n: 'nudge', se: d.se, text: `Great work ${s.name.split(' ')[0]} · you’re well ahead of your target this month. Keep it going, and share what’s working with the team.` }; };
  function ivCards(qf, xs, q) {
    const cs = ivSpoc(qf, xs); if (!cs.length) return '';
    return `<div class="tm14-iv" aria-label="Suggested interventions"><div class="tm14-ivh">${ic5('sparkle', 15)}<h4>Suggested interventions</h4></div><div class="tm14-ivg">${cs.map((c) => `<div class="ts7-ra tm14-ivc"><div class="w"><a href="${P.L.se(c.s.id)}"><b>${esc(c.s.name)}</b></a><span>${esc(P.storeName(c.s.store).replace(/ \(.*\)/, ''))} · ${esc(c.s.id)}</span></div><p>${esc(c.why)}</p><a class="btn sm tm14-cta" ${c.cta[1]}>${esc(c.cta[0])}${ic5('right', 13)}</a></div>`).join('')}</div></div>`;
  }

  P.after.push(() => { const R = P.R; if (!R || R.name !== 'team' || R.q.to !== 'all' || P.S.tm.toH === R.hash) return; P.S.tm.toH = R.hash;
    const el = document.querySelector('section.tm-all'); if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' })); });
  // clicking the same KPI card again (unchanged hash) still brings the table back into view
  document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href*="to=all"]'); if (!a || a.getAttribute('href') !== location.hash) return; const el = document.querySelector('section.tm-all'); if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, true);
  function vAll(ses0, R, base) {
    MODEL = null; model();
    const q = R.q; const qf = QF.some((x) => x[0] === q.qf) ? q.qf : 'all';
    P.S.tm.allQ = '#/team' + P.qs(Object.assign({}, q, { view: 'all' })); // so the SE profile can return to this exact list
    // the smart filter and its interventions are counted on the scope without an intervention's SE list
    const scope = q.iv || q.sug ? localFilter(base, Object.assign({}, q, { ids: null, focus: null })) : ses0;
    const al = AL_OPTS.some((x) => x[0] === q.al) ? q.al : ''; const ac = AC_OPTS.some((x) => x[0] === q.ac) ? q.ac : '';
    const sesQ = ses0.filter(qfFn(qf)); const ses = sesQ.filter(alFn(al)).filter(acFn(ac));
    const pv = PRESETS.some((x) => x[0] === q.pv) ? q.pv : 'perf'; const st0 = P.S.t['tm-roster']; const sk = st0 ? (SORTS.find((x) => x[0] === st0.s) || [st0.s])[0] : 'flag';
    void sk; // 16 Nov comment: Sort dropdown removed · sort by clicking a column header (default: Priority, worst first)
    const dd = ddF('tmal', 'Priority', AL_OPTS.filter(([k]) => k !== 'any' || al === 'any').map(([k, l]) => [k, l, sesQ.filter(acFn(ac)).filter(alFn(k)).length]), al, 'tmAl', { on: !!al, tip: 'Priority of the SE’s open case' });
    const iv = qf === 'all' ? '' : ivCards(qf, scope.filter(qfFn(qf)), q);
    // toolbar: search left · Group by, Table/Card view, Export right
    const exp = '';
    // saved views (left) + column presets (right) sit on one row under the toolbar; the smart filter keeps its other options under More
    const VIEWS = [['all', 'All'], ['pace', 'Behind pace'], ['noact', 'No recent activity']]; TMQF = qf; // 17 Nov user: Needs attention, Behind target (same as Behind pace) and Recovery at risk removed
    // 16 Nov comment: the saved-view filter is an "Issues" dropdown in the toolbar, right next to Priority
    const issuesDD = ddF('tmqf', 'Issues', VIEWS.map(([k, l]) => [k, l, k === 'all' ? scope.length : scope.filter(qfFn(k)).length]).concat(QF.filter(([k]) => !VIEWS.some((x) => x[0] === k) && !['attn', 'behind', 'risk'].includes(k)).map(([k, l, fn]) => [k, l, scope.filter(fn).length])), qf || 'all', 'tmQf', { on: qf && qf !== 'all' });
    const vrow = ''; void pv; // final brief: one default table replaces the column presets
    const withBar = (h) => { const i = h.indexOf('<div class="tbar">'); if (i < 0) return h; const j = h.indexOf('</div>', i); return (h.slice(0, i) + h.slice(i, j) + dd + issuesDD + viewIcons() + exp + h.slice(j, j + 6) + vrow + iv + h.slice(j + 6)).replace('<div class="tbar">', '<div class="tbar tm-allbar">'); };
    const sub = `${P.num(ses.length)} SE${ses.length === 1 ? '' : 's'} · ${esc(per().label)}`;
    const cols = gridCols(q.sug); if (st0) { st0.hid = {}; cols.forEach((c) => { if (c.hide) st0.hid[c.k] = 1; }); if (['rec', 'band'].includes(st0.s)) st0.s = 'ach'; }
    const tbl = P.S.tm.layout === 'cards' ? `<div class="tbar tm-allbar tm-allbar-c">${cardSearch()}<span class="sp"></span>${dd}${issuesDD}${viewIcons()}${exp}</div>${vrow}${iv}${cards(ses)}` : withBar(P.table({
      id: 'tm-roster', rows: ses, cols, select: true, rowGo: (s) => P.L.se(s.id), /* 16 Nov user: the whole row opens the SE */ bulk: bulkFor(q.sug), search: (s) => s.name + ' ' + s.id + ' ' + s.phone + ' ' + P.storeName(s.store), ph: 'Search SE', noun: 'SEs',
      sort: { k: 'flag', d: -1 }, pageSize: 10, noCols: true, export: false,
      groupsOff: [{ k: 'store', l: 'Dark store', fn: (s) => s.store, label: (k) => P.storeName(k) }, { k: 'city', l: 'City', fn: (s) => s.city, label: (k) => D.cityById[k].name }, { k: 'coh', l: 'Cohort', fn: (s) => s.cohort, label: (k) => k + ' cohort', sort: (a, b) => ['Yellow', 'Orange', 'Blue'].indexOf(a) - ['Yellow', 'Orange', 'Blue'].indexOf(b) }, { k: 'rec', l: 'Recovery outlook', fn: (s) => M(s).rec.k, label: (k) => REC[k][0], sort: (a, b) => ['risk', 'recov', 'nodata', 'track'].indexOf(a) - ['risk', 'recov', 'nodata', 'track'].indexOf(b) }],
      empty: { t: 'No SEs match', s: 'Pick another filter, clear a list filter or search.' },
    }));
    void sub; if (st0) st0.g = null; // grouping removed (user review)
    return `<section class="card tm5-c tm14-sec tm-all ${P.S.tm.layout === 'cards' ? 'tm-allc' : ''}"><div class="tm5-ch"><div><h3>All SEs</h3></div></div>${tbl}</section>`;
  }
  const viewIcons = () => { const v = P.S.tm.layout === 'cards' ? 'cards' : 'table'; return `<span class="ts13-vw" role="group" aria-label="View"><button class="${v === 'table' ? 'on' : ''}" data-act="tmLayout" data-v="table" title="Table view" aria-label="Table view" aria-pressed="${v === 'table'}">${P.ic('list')}</button><button class="${v === 'cards' ? 'on' : ''}" data-act="tmLayout" data-v="cards" title="Card view" aria-label="Card view" aria-pressed="${v === 'cards'}">${P.ic('grid')}</button></span>`; };
  const layoutPills = () => P.pills([['table', P.ic('list').replace('<svg ', '<svg style="width:14px;height:14px" ') + 'Table'], ['cards', P.ic('grid').replace('<svg ', '<svg style="width:14px;height:14px" ') + 'Cards']], P.S.tm.layout, (id) => `data-act="tmLayout" data-v="${id}"`);
  P.A.tmLayout = (d) => { P.S.tm.layout = d.v; P.S.tm.cpage = 0; };
  P.A.tmCpage = (d) => { P.S.tm.cpage = Math.max(0, +d.p); };
  // card view shares the table's search box state (tm-roster), so a search survives switching between table and cards
  const rosterSt = () => (P.S.t['tm-roster'] = P.S.t['tm-roster'] || { s: 'flag', d: -1, p: 0, q: '', sel: [], hid: null, ps: 10, g: null, open: {} });
  const cardSearch = () => `<label class="tsearch">${P.ic('search')}<span class="sr">Search</span><input id="tq-tm-roster" data-in="tq" data-t="tm-roster" value="${esc(rosterSt().q || '')}" placeholder="Search SE"></label>`;
  function cards(ses) {
    // card view (16 Nov brief, design-system §6.38): `.tmx` SE performance cards, 3/2/1 per row; urgency order and paging unchanged; no checkboxes
    const sc = (x) => { const c = P.tmCaseOpen(x); return c ? c.score : -1; };
    const sq = (rosterSt().q || '').toLowerCase(); if (sq) ses = ses.filter((s) => (s.name + ' ' + s.id + ' ' + s.phone + ' ' + P.storeName(s.store)).toLowerCase().includes(sq));
    // same sort as the table: the column the manager chose (header click), else most urgent first
    const tst = rosterSt(); const scol = tst.s && tst.s !== 'flag' ? gridCols().find((c) => c.k === tst.s && c.v) : null;
    const rows = ses.slice().sort((a, b) => (scol ? ((scol.v(a) > scol.v(b) ? 1 : scol.v(a) < scol.v(b) ? -1 : 0) * (tst.d || -1)) : 0) || sc(b) - sc(a) || paceP(a) - paceP(b)); const ps = 24; const pages = Math.max(1, Math.ceil(rows.length / ps));
    if (P.S.tm.cpage >= pages) P.S.tm.cpage = pages - 1; const pg = P.S.tm.cpage;
    if (!rows.length) return P.empty('No SEs match', 'Pick another view or clear a filter.');
    // card redesign (user brief, 16 Nov): white card · identity + status pill · sales vs target (hero) · activity & customers panel · one AI line · actions
    const PSH = { today: 'Today', yday: 'Yesterday', l7: 'Last 7 days', week: 'This week', mtd: 'MTD', lm: 'Last month' };
    const pLab = PSH[per().key] || per().label;
    const lastInt = (s) => intBySe(s.id).reduce((a, i) => (!a || i.day < a.day || (i.day === a.day && toMin(i.time) > toMin(a.time)) ? i : a), null);
    const card = (s) => { const c = P.tmCaseOpen(s); const off = s.att.status === 'leave' || s.att.status === 'off'; const m = M(s); const first = s.name.split(' ')[0];
      const gmv = sv(s, 'gmv'), tgt = m.tgt, exp = m.exp, ach = tgt ? gmv / tgt : 0, expSh = tgt ? Math.min(1, exp / tgt) : 0, rem = Math.max(0, tgt - gmv);
      const measured = s.band !== 'new' && sv(s, 'tgt') > 0 && !offDuty(s); const pace = paceP(s);
      // status: same rules as the Priority column (open case at Critical/High) and the "Behind expected pace" view (achieved < expected by now)
      const st = c && (c.level === 'Critical' || c.level === 'High') ? ['Needs attention', 'crit'] : measured && pace < 1 ? ['Behind target', 'warn'] : ['On track', 'pos'];
      // current activity (today) · location / records missing is kept apart from "nothing recorded"
      const k = on(s) ? actK(s) : null;
      const now = on(s) ? (k === 'unknown' ? ['Location missing', 'mute', s.act.gpsAgo == null ? 'No location received today' : `Location last updated ${P.age(s.act.gpsAgo)} ago`] : [(P.ACT[k] || ['Working'])[0], k === 'idle' ? 'warn' : k === 'done' ? 'mute' : 'pos', '']) : [{ nci: 'Not checked in', absent: 'Absent', leave: 'On leave', off: 'Week-off' }[s.att.status] || '—', { nci: 'warn', absent: 'crit' }[s.att.status] || 'mute', ''];
      const li = lastInt(s); const todayN = sv(s, 'visitsC', 'today') + sv(s, 'calls', 'today');
      const last = li && li.day === 0 ? [clk(li.time), ''] : on(s) && !todayN ? ['None recorded today', 'warn'] : li ? [li.day === 1 ? 'Yesterday' : `${li.day} d ago`, ''] : ['None recorded', 'warn'];
      const vp = sv(s, 'visitsP'), vc = sv(s, 'visitsC'), asg = (s.mechs || []).length, ord = PK() === 'today' ? s.p.today.orders : sv(s, 'orders');
      const ins = off ? ['', `${s.att.status === 'leave' ? 'On leave' : 'Week-off'} today · no action needed`, ''] : c ? ['ai', c.p.issue, (c.p.ev && c.p.ev[0] ? c.p.ev[0].t : '')] : measured && pace < 1 ? ['', 'No open issues', `At ${P.pct(pace)} of expected sales so far`] : ['', 'On track · no issues', ''];
      const draft = c ? cMsg(c) : measured && pace < 1 ? `Hi ${first}, you're at ${P.pct(pace)} of your expected sales so far. What's your plan to catch up today?` : `Hi ${first}, good pace so far. Keep it going today.`;
      const kv = (l, v, t, cls) => `<div class="tmx-kv"${t ? ` title="${esc(t)}"` : ''}><span>${l}</span><b class="${cls || ''}">${v}</b></div>`;
      const dis = off ? ` disabled title="${s.att.status === 'leave' ? 'On leave' : 'Week-off'} today"` : '';
      return P.cv.se({ cls: 'tmx', attrs: `data-act="go" data-href="${P.L.se(s.id)}" aria-label="${esc(s.name)}"`, idCls: 'tmx-id',
        lead: `${P.av(s.name, s.photo, 'tmx-av')}`, title: `<a href="${P.L.se(s.id)}" title="${esc(s.name)}"><b>${esc(s.name)}</b></a>`, sub: `<span>${esc(short2(s.store))} · ${esc(seCity(s))}</span><span class="tmx-coh">${s.cohort === 'None' ? 'No cohort' : esc(s.cohort) + ' cohort'}</span>`, status: `<span class="tmx-st ${st[1]}">${st[0]}</span>`,
        body: `<div class="tmx-s">${tgt ? `<div class="tmx-sl"><span>Sales vs target · ${esc(pLab)}</span><span class="num">${rem ? P.inr(rem) + ' remaining' : 'Target met'}</span></div>
          <div class="tmx-sv"><b class="num">${P.inr(gmv)}</b><span class="num">/ ${P.inr(tgt)}</span></div>
          <div class="tmx-bar ${measured && ach < expSh ? 'behind' : ''}" role="img" aria-label="${P.pct(ach)} of target, ${P.pct(expSh)} expected by now" title="${P.pct(ach)} of target · ${P.pct(expSh)} expected by now"><i style="width:${(Math.min(1, ach) * 100).toFixed(1)}%"></i>${expSh < 1 ? `<em style="left:${(expSh * 100).toFixed(1)}%"></em>` : ''}</div>
          <div class="tmx-sf"><span><b class="num ${!measured ? '' : pace < 0.6 ? 'neg' : pace < 1 ? 'warn' : 'pos'}">${P.pct(ach)}</b> achieved · Expected by now <b class="num">${P.pct(expSh)}</b></span></div>`
        : `<div class="tmx-sl"><span>Sales · ${esc(pLab)}</span></div><div class="tmx-sv"><b class="num">${P.inr(gmv)}</b></div><div class="tmx-sf"><span>No target set for this period</span></div>`}</div>
        <div class="tmx-p">
          <div class="tmx-now"><i class="tmx-dot ${now[1]}" aria-hidden="true"></i><span${now[2] ? ` title="${esc(now[2])}"` : ''}>${esc(now[0])}</span><span class="tmx-last ${last[1]}">Last activity <b class="num">${esc(last[0])}</b></span></div>
          <div class="tmx-g">${kv('Visits', `${P.num(vc)}<small>/${P.num(vp || 0)}</small>`, 'Visits done / planned · ' + pLab + (vp ? '' : ' (no visits planned)'))}${kv('Calls', P.num(sv(s, 'calls')), 'Calls made · ' + pLab + ' (calls are not planned)')}${kv('Buying', `${P.num(txm(s))}<small>/${P.num(asg)}</small>`, 'Assigned customers with an order · ' + pLab + ' / customers assigned')}${kv('Orders', P.num(ord), 'Orders · ' + pLab)}</div>
        </div>`,
        ai: `<div class="tmx-ai ${ins[0]}">${ins[0] ? sm('sparkle') : ''}<div><b>${esc(ins[1])}</b>${ins[2] ? `<span>${esc(ins[2])}</span>` : ''}</div></div>`,
        ctas: `<button class="btn sm" data-act="call" data-se="${s.id}"${c ? ` data-tmcase="${c.id}"` : ''}${dis}>${sm('phone')}Call SE</button><button class="btn sm" data-act="modal" data-n="nudge" data-ses="${s.id}"${c ? ` data-tmcase="${c.id}"` : ''} data-text="${esc(draft)}"${dis}>${sm('send')}Send nudge</button>` }); };
    return `<div class="tmx-grid">${rows.slice(pg * ps, pg * ps + ps).map(card).join('')}</div>
      ${pages > 1 ? `<div class="row tmx-pg" style="justify-content:flex-end"><span class="muted small">${pg * ps + 1}–${Math.min(rows.length, (pg + 1) * ps)} of ${rows.length}</span><button class="btn sm icon" data-act="tmCpage" data-p="${pg - 1}" ${pg ? '' : 'disabled'} aria-label="Previous page">${P.ic('left')}</button><span class="num small">${pg + 1} / ${pages}</span><button class="btn sm icon" data-act="tmCpage" data-p="${pg + 1}" ${pg < pages - 1 ? '' : 'disabled'} aria-label="Next page">${P.ic('right')}</button></div>` : ''}`;
  }

  /* --- bulk actions --- */
  const seBulk = [{ l: 'Send nudge', act: 'tmBulkWa', icon: 'send' }]; // phase 2: bulk = nudge only (Call SE is per row) // My Team: contact the SE only (no tasks, beat edits, targets or incentive rules)
  const bulkFor = (sug) => { const x = SUGBY[sug]; if (!x || 1) return seBulk;
    const extra = sug === 'prio' ? [{ l: 'View beat plans', act: 'tmBulkBeat', icon: 'route' }] : sug === 'missrep' || sug === 'lowacq' || sug === 'hvlo' ? [{ l: 'View opportunities', act: 'tmBulkOpps', icon: 'target' }] : [];
    return [{ l: 'WhatsApp selected', act: 'tmBulkWa', icon: 'send' }, { l: 'Call list', act: 'tmCallList', icon: 'phone' }, { l: 'Send instruction', act: 'tmBulkNudge', icon: 'send' }].concat(extra, []); };
  P.A.tmBulkNudge = (d) => { const k = SUGBY[P.R.q.sug] ? P.R.q.sug : ''; P.S.modal = { n: 'tmInstr', ids: d.ids, k }; };
  P.A.tmBulkTask = (d) => { const x = SUGBY[P.R.q.sug]; P.S.modal = { n: 'task', ses: d.ids, title: x ? x[3] : '' }; };
  // Bulk contact (16 Nov): one AI-drafted WhatsApp to everyone selected, or a call list to work through
  P.A.tmBulkWa = (d) => { const xs = P.list(d.ids).map((id) => D.seById[id]).filter(Boolean); const behind = xs.filter((s) => (M(s).ach || 0) < (M(s).expShare || 1)).length;
    P.S.modal = { n: 'nudge', ses: d.ids, text: behind ? 'You are behind today’s target. Tell me your plan to close the gap by 6 pm · which customers you will visit or call next.' : 'Good pace so far. Keep it going · one more new or reactivated customer today.' }; };
  P.A.tmCallList = (d) => { P.S.drawer = { n: 'tmCallList', ids: d.ids }; };
  P.drawers.tmCallList = (m) => {
    const xs = P.list(m.ids).map((id) => D.seById[id]).filter(Boolean).sort((a, b) => flagSev(b) - flagSev(a));
    return { title: 'Call list · ' + xs.length + (xs.length === 1 ? ' SE' : ' SEs'), sub: 'Worst first · calls go through Exotel and are logged',
      body: `<div class="list">${xs.map((s) => { const pw = P.sePipWeeks ? P.sePipWeeks(s) : 0; const f = (M(s).f || [])[0];
        return `<div class="li"><div class="lm"><div class="lt"><span>${esc(s.name)}</span>${pw >= 2 ? P.badge('Below 80% · ' + pw + ' wks', pw >= 4 ? 'crit' : 'warn') : ''}</div><div class="ls">${esc(P.storeName(s.store))} · ${P.pct(M(s).ach || 0)} of target${f ? ' · ' + esc(f.st) : ''}</div></div><button type="button" class="btn xs" data-act="call" data-se="${esc(s.id)}">${P.ic('phone')}Call</button></div>`; }).join('')}</div>` };
  };
  P.A.tmBulkBeat = (d) => { P.S.drawer = { n: 'tmBeats', ids: d.ids }; };
  P.A.tmBulkOpps = (d) => { P.S.drawer = { n: 'tmOpps', ids: d.ids }; };
  // real CSV download of the rows in view (or the selection)
  P.A.tmCsv = (d) => {
    const st = P.S.t['tm-roster'] || {}; let ids = d.ids ? P.list(d.ids) : null;
    let rows = ids ? ids.map((id) => D.seById[id]).filter(Boolean) : localFilter(P.ses(), P.R.q).filter(qfFn(P.R.q.qf || 'all'));
    if (!ids && st.q) { const qq = st.q.toLowerCase(); rows = rows.filter((s) => (s.name + ' ' + s.id + ' ' + s.phone + ' ' + P.storeName(s.store)).toLowerCase().includes(qq)); }
    const head = ['SE', 'ID', 'Store', 'Band', 'GMV', 'Target', 'Achievement %', 'Today orders', 'Visits done', 'Visits planned', 'Recovery outlook', 'Findings', 'Last activity'];
    const csv = [head].concat(rows.map((s) => { const m = M(s); return [s.name, s.id, P.storeName(s.store), P.BAND[s.band][0], Math.round(m.gmv), Math.round(m.tgt), Math.round(m.ach * 100), s.p.today.orders, sv(s, 'visitsC'), sv(s, 'visitsP'), REC[m.rec.k][0], m.f.map((x) => x.t).join('; '), lastAct(s).t]; }))
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `spocs-${P.S.f.period}-${rows.length}.csv`; document.body.appendChild(a); a.click(); a.remove(); P.toast(`Downloaded ${rows.length} SEs as CSV`, { icon: 'download' }); } catch (e) { P.toast('Download not available here', { err: 1 }); }
    return false;
  };

  // targeted instruction: recipient confirmation, duplicate guard, rate limit, visible history
  P.modals.tmInstr = (m) => {
    const ids = P.list(m.ids).filter((id) => D.seById[id]); const sg = SUG.find((x) => x[0] === m.k) || PSUG(m.k);
    const dup = m.k && D.tmSent[m.k] ? ids.filter((id) => D.tmSent[m.k].has(id)) : [];
    const lim = P.cfg('nudge_rate_limit') || 3; const capped = ids.filter((id) => !dup.includes(id) && D.nudges.filter((n) => n.se === id && n.sentAgo < 600 && n.source !== 'Call').length >= lim);
    const to = ids.filter((id) => !dup.includes(id) && !capped.includes(id));
    return { title: sg ? 'Send targeted instruction' : `Send nudge to ${ids.length} SEs`, sub: sg ? `${ids.length} SEs ${sg[1]}` : 'Goes to each SE’s app. Delivery and acknowledgement are tracked.', wide: true,
      body: `<div class="form"><div class="fld"><span class="lb">Recipients · ${to.length}</span><div class="tag-list">${to.slice(0, 12).map((i) => P.badge(esc(D.seById[i].name), 'info')).join('')}${to.length > 12 ? P.badge('+' + (to.length - 12) + ' more') : ''}</div>
        ${dup.length ? `<span class="hint">${dup.length} already received this instruction today · skipped to avoid duplicates.</span>` : ''}${capped.length ? `<span class="hint">${capped.length} reached today’s nudge limit (${lim}) · skipped.</span>` : ''}<span class="hint">Only SEs in your scope are included.</span></div>
        <div class="fld"><label for="ti-t">Message</label><textarea class="inp" id="ti-t" name="text" maxlength="160">${esc(sg ? sg[2] : '')}</textarea><span class="hint">160 characters max.</span></div>
        <div class="two"><div class="fld"><label for="ti-p">Priority</label><select class="inp" id="ti-p" name="pri"><option>Medium</option><option>High</option></select></div><label class="row small" style="align-self:end"><input type="checkbox" name="ack" checked> Ask SEs to acknowledge</label></div>
        <div class="note">${P.permBadge('nudge')} Targets and incentives can’t be changed from here.</div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="tmInstrSend" data-k="${esc(m.k || '')}" data-ids="${to.join(',')}" ${to.length ? '' : 'disabled'}>${P.ic('send')}Send to ${to.length}</button>` };
  };
  P.A.tmInstrSend = (d) => {
    const v = P.vals('.modal'); const ids = P.list(d.ids);
    if (!v.text) { const el = typeof document !== 'undefined' && document.getElementById('ti-t'); if (el) el.classList.add('err'); P.toast('Add a message first', { err: 1 }); return false; }
    if (!ids.length) return false;
    ids.forEach((id) => { P.sendNudge({ text: v.text, ses: [id], source: 'Manual', pri: v.pri, ack: v.ack }); logSe(id, 'Instruction sent: “' + v.text.slice(0, 60) + '”'); });
    if (d.k) { D.tmSent[d.k] = D.tmSent[d.k] || new Set(); ids.forEach((id) => D.tmSent[d.k].add(id)); }
    P.S.modal = null; (P.S.t['tm-roster'] || {}).sel = [];
    P.toast(`Sent to ${ids.length} SE${ids.length > 1 ? 's' : ''}`, { link: ['View', '#/nudges?tab=history'] });
  };

  P.drawers.tmBeats = (m) => {
    const xs = P.list(m.ids).map((id) => D.seById[id]).filter(Boolean);
    return { title: 'Beat plans · ' + xs.length + ' SEs', sub: 'Today’s plan status · open a plan to edit it',
      body: `<div class="list">${xs.map((s) => { const b = D.beats[s.id] || { visits: [] }; const n = (st) => b.visits.filter((v) => st.includes(v.status)).length; const hp = b.visits.filter((v) => v.prio === 'High' && (v.status === 'missed' || v.status === 'skipped')).length;
        return `<div class="li"><div class="lm"><div class="lt"><span>${esc(s.name)}</span>${hp ? P.badge(hp + ' priority missed', 'crit') : ''}${b.ack === false ? P.badge('Not acknowledged', 'warn') : ''}</div><div class="ls">${n(['done'])} done · ${n(['inprogress'])} in progress · ${n(['planned'])} planned · ${n(['missed', 'skipped'])} missed/skipped</div></div><a class="btn xs" href="${P.L.beat(s.id)}">Open plan</a></div>`; }).join('')}</div>` };
  };
  P.drawers.tmOpps = (m) => {
    const xs = P.list(m.ids).map((id) => D.seById[id]).filter(Boolean); const ms = mechsOf(xs).filter((x) => OPPK.some(([k]) => k === x.opp));
    return { title: 'Open opportunities · ' + xs.length + ' SEs', sub: `${P.num(ms.length)} customers · est. ${P.inr(P.sum(ms, 'oppValue'))} · potential, not sales`,
      body: `${OPPK.map(([k, l]) => { const g = ms.filter((x) => x.opp === k); return g.length ? `<div class="sec-t">${esc(l)} · ${g.length}</div><div class="list">${g.sort((a, b) => b.oppValue - a.oppValue).slice(0, 5).map((x) => `<a class="li click" href="${P.L.mech(x.id)}" style="color:inherit;text-decoration:none"><div class="lm"><div class="lt"><span>${esc(x.name)}</span></div><div class="ls">${esc(D.seById[x.se].name)} · est. ${P.inr(x.oppValue)}</div></div></a>`).join('')}</div>` : ''; }).join('')}
        <div class="row wrap gap8 mt12">${xs.slice(0, 6).map((s) => `<a class="btn xs" href="${'#/mechanics' + P.qs({ tab: 'all', spoc: s.id })}">${esc(s.name.split(' ')[0])}’s customers</a>`).join('')}</div>` };
  };

  /* --- finding drawer --- */
  P.drawers.tmFind = (m) => {
    fresh(); const s = D.seById[m.se]; if (!s) return { title: 'Not found', body: '' };
    const f = M(s).f.find((x) => x.k === m.k); if (!f) return { title: esc(s.name), body: P.empty('This finding no longer applies', 'The data changed since it was raised.', 'check') };
    const rv = D.tmReviewed[s.id + ':' + f.k];
    const actBtn = f.act[2] ? `<button class="btn primary" data-act="${f.act[2].act}" ${P.attr(f.act[2].args)}>${esc(f.act[0])}</button>` : P.btn(f.act[0], { href: f.act[1], cls: 'primary' });
    return { title: esc(f.t), sub: `${esc(s.name)} · ${esc(f.per)} · ${P.badge(FCAT[f.cat][0], FCAT[f.cat][1])}`,
      body: `<div class="sec-t">What was detected</div><p style="margin:0">${esc(f.d)}.</p>
        ${f.cat === 'ops' ? `<div class="errbox info mt8">Operational issue, not a selling problem for ${esc(s.name.split(' ')[0])}.</div>` : f.cat === 'cust' ? '<div class="note mt8">Customer pattern · worth acting on, not a performance failure.</div>' : ''}
        <div class="sec-t mt12">Evidence</div><ul class="tm-ev">${f.ev.map((e) => `<li>${e}</li>`).join('')}</ul>
        ${f.mechs.length ? `<div class="sec-t mt12">Affected customers · ${f.mechs.length}</div><div class="list">${f.mechs.slice(0, 6).map((x) => `<a class="li click" href="${P.L.mech(x.id)}" style="color:inherit;text-decoration:none"><div class="lm"><div class="lt"><span>${esc(x.name)}</span></div><div class="ls">${esc(locOf(x))}${x.lastOrderDays != null ? ' · last order ' + x.lastOrderDays + ' d ago' : ''}</div></div></a>`).join('')}</div>` : ''}
        <div class="note mt12">Detection rule (illustrative): ${esc(f.rule)}</div>
        ${rv ? `<div class="errbox info mt12">${P.ic('check').replace('<svg ', '<svg style="width:13px;height:13px" ')} Reviewed by ${esc(rv.by)} · ${esc(rv.at)}</div>` : ''}`,
      foot: `${actBtn}<button class="btn" data-act="tmNudge1" data-se="${s.id}">${P.ic('send')}Nudge</button><span class="sp"></span>${rv ? `<button class="btn ghost" data-act="tmUnreview" data-se="${s.id}" data-k="${f.k}">Reopen</button>` : `<button class="btn" data-act="tmReview" data-se="${s.id}" data-k="${f.k}">${P.ic('check')}Mark reviewed</button>`}` };
  };
  P.A.tmReview = (d) => { const f = M(D.seById[d.se]).f.find((x) => x.k === d.k); D.tmReviewed[d.se + ':' + d.k] = { at: 'Today ' + P.clock(), by: D.manager.name }; logSe(d.se, 'Reviewed finding: ' + (f ? f.t : d.k)); P.log('Reviewed “' + (f ? f.t : d.k) + '” for ' + D.seById[d.se].name); MODEL = null; };
  P.A.tmUnreview = (d) => { delete D.tmReviewed[d.se + ':' + d.k]; logSe(d.se, 'Reopened finding: ' + d.k); MODEL = null; };

  /* --- SE Performance Diagnosis drawer (replaces the earlier placeholder) --- */
  P.drawers.tmDiag = (m) => {
    fresh(); const s = D.seById[m.se]; if (!s) return { title: 'SE not found', body: P.empty('This SE is not in your scope', '') };
    const md = M(s); const r = md.rec; const f = md.f.slice(0, 3); const first = s.name.split(' ')[0];
    // when no multi-event pattern explains an at-risk/recoverable outlook, the rate gap itself is the evidence
    const gapX = (r.k === 'risk' || r.k === 'recov') && r.aov ? { t: 'Daily sales below the rate the target needs', d: `${P.inr(r.run)}/day vs ${P.inr(r.need)}/day needed · about ${Math.max(1, Math.round((r.need - r.run) / r.aov))} more orders a day at the usual ${P.inr(r.aov)} order` } : null;
    const kv = (l, v, sub) => `<div><span>${l}</span><b class="num">${v}</b>${sub ? `<i>${sub}</i>` : ''}</div>`;
    const acts = []; const seen = new Set(); const add = (k, h) => { if (!seen.has(k)) { seen.add(k); acts.push(h); } };
    f.forEach((x) => {
      if (['missrep', 'hala', 'lowacq', 'partnr', 'conc'].includes(x.k)) add('opps', P.btn('View opportunities', { href: '#/mechanics' + P.qs({ tab: 'all', spoc: s.id }), icon: 'target', cls: 'sm' }));
      if (['repeat', 'cover', 'prio', 'hvlo'].includes(x.k)) add('beat', P.btn('Beat plan calendar', { href: P.L.beat(s.id), icon: 'route', cls: 'sm' }));
      if (x.cat === 'coach') add('nudge', `<button class="btn sm" data-act="tmNudge1" data-se="${s.id}">${P.ic('send')}Send nudge</button>`);
      if (['decline', 'followup'].includes(x.k)) add('call', `<button class="btn sm" data-act="call" data-se="${s.id}">${P.ic('phone')}Call ${esc(first)}</button>`);
    });
    if (r.k === 'risk' || r.k === 'recov') { add('opps', P.btn('View opportunities', { href: '#/mechanics' + P.qs({ tab: 'all', spoc: s.id }), icon: 'target', cls: 'sm' })); add('beat', P.btn('Beat plan calendar', { href: P.L.beat(s.id), icon: 'route', cls: 'sm' })); }
    if (r.k === 'risk') add('call', `<button class="btn sm" data-act="call" data-se="${s.id}">${P.ic('phone')}Call ${esc(first)}</button>`);
    const hist = (D.tmLog[s.id] || []).slice(0, 4).concat(D.nudges.filter((n) => n.se === s.id && n.sentAgo < 600).slice(0, 2).map((n) => ({ at: n.sentAgo ? P.age(n.sentAgo) + ' ago' : 'Just now', what: (n.source === 'Call' ? '' : 'Nudge: ') + n.text, by: n.by || '' })));
    return { title: esc(s.name), sub: `${esc(s.id)} · ${esc(P.storeName(s.store))} · ${P.bandB(s.band)} · ${esc(P.per().label)}`, wide: true,
      body: `<div class="tm-dg-h"><span class="tm-rec-b ${REC[r.k][1]} big">${REC[r.k][0]}</span><span class="muted small">${esc(r.why)}</span></div>
        <div class="sec-t mt12">Month target · ${r.dl.toFixed(1)} working days left</div>
        <div class="tm-kv8">${kv('Individual target', P.inr(r.T))}${kv('GMV achieved', P.inr(r.A), P.pct(r.A / Math.max(1, r.T)) + ' of target')}${kv('Remaining', r.rem ? P.inr(r.rem) : 'Met')}${kv('Working days left', r.dl.toFixed(1))}
          ${kv('Pace', P.inr(r.run) + '/day', 'needs ' + P.inr(r.need) + '/day')}${kv('Open opportunities', r.opps.length, 'est. ' + P.inr(r.pipe) + ' · not sales')}${kv('Typical conversion', P.pct(r.conv), 'orders per visit')}${kv('Typical order value', P.inr(r.aov))}</div>
        <div class="sec-t mt12">AI diagnosis <span class="tm-tag hyp">Evidence-backed · AI summary</span></div>
        ${f.length ? f.map((x, i) => `<div class="tm-why"><span class="tm-fac"><span class="n">${i + 1}</span></span><div><b>${esc(x.t)}</b> ${P.badge(FCAT[x.cat][0], FCAT[x.cat][1])}<div class="muted small">${esc(x.d)} · ${esc(x.per)}</div></div><button class="btn xs" data-act="drawer" data-n="tmFind" data-se="${s.id}" data-k="${x.k}">Evidence</button></div>`).join('') + (gapX && f.length < 3 ? `<div class="tm-why"><span class="tm-fac"><span class="n">${f.length + 1}</span></span><div><b>${esc(gapX.t)}</b> ${P.badge('Pace')}<div class="muted small">${esc(gapX.d)}</div></div><span></span></div>` : '') : gapX ? `<div class="tm-why"><span class="tm-fac"><span class="n">1</span></span><div><b>${esc(gapX.t)}</b> ${P.badge('Pace')}<div class="muted small">${esc(gapX.d)} · no visit, customer or order pattern stands out</div></div><span></span></div>` : `<div class="muted">No pattern stands out for ${esc(first)} in this period.</div>`}
        ${hist.length ? `<div class="sec-t mt12">Recent actions</div><div class="list">${hist.map((h) => `<div class="li"><div class="lm"><div class="lt"><span>${esc(h.what)}</span></div><div class="ls">${esc(h.at)}${h.by ? ' · ' + esc(h.by) : ''}</div></div></div>`).join('')}</div>` : ''}
        <div class="note mt12">Recovery compares the ${P.inr(r.need)}/day needed with ${esc(first)}’s usual ${P.inr(r.run)}/day this month, and whether open opportunities at their usual conversion could cover the rest. No probability is implied. Rules are illustrative.</div>`,
      foot: `${acts.join('')}<span class="sp"></span>${P.btn('View full profile', { href: P.L.se(s.id), cls: 'primary sm' })}` };
  };

  P.css(`
  .tm-qf{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
  .tm-qf a{display:inline-flex;align-items:center;gap:7px;height:32px;padding:0 12px;border-radius:99px;border:1px solid var(--line);background:#fff;color:var(--body);font-size:12.5px;font-weight:600;text-decoration:none!important;white-space:nowrap}
  .tm-qf a b{font-size:11.5px;font-weight:800;color:var(--muted);background:var(--surface-2);border-radius:99px;padding:1px 7px}
  .tm-qf a:hover{border-color:#c9d7f5}.tm-qf a.on{background:var(--ink);border-color:var(--ink);color:#fff}.tm-qf a.on b{background:rgba(255,255,255,.18);color:#fff}
  .r-team .tm-qf9{display:flex;align-items:center;gap:4px;flex-wrap:wrap;min-width:0}
  .r-team .tm-qf9 .lab{font-size:11.5px;font-weight:600;color:var(--muted);margin-right:6px;letter-spacing:.02em}
  .r-team .tm-qf9>a,.r-team .tm-qf9-m>button{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border:1px solid transparent;border-radius:99px;background:none;color:#3a4256;font:500 12.5px/1 inherit;font-family:inherit;white-space:nowrap;text-decoration:none!important;cursor:pointer}
  .r-team .tm-qf9>a:hover,.r-team .tm-qf9-m>button:hover{background:#f1f4f9}
  .r-team .tm-qf9 b{font-size:11px;font-weight:600;color:#5b6475;background:#eef1f6;border-radius:99px;padding:1px 6px}
  .r-team .tm-qf9 .on{background:#e8eefb!important;border-color:#c9d7f5!important;color:var(--t5-navy,#163a7f)!important;font-weight:600}
  .r-team .tm-qf9 .on b{background:#fff;color:var(--t5-navy,#163a7f)}
  .r-team .tm-qf9-m{position:relative}.r-team .tm-qf9-pop{left:0;right:auto;min-width:210px}
  .r-team .tm-qf9-pop a{display:flex!important;justify-content:space-between;gap:12px}.r-team .tm-qf9-pop a.on{background:#f1f4fb;font-weight:600}
  .r-team .tm-qf9 .sp{flex:1}
  .r-team .tm-allbar{gap:8px}.r-team .tm-allbar>.muted.small{order:-1;display:none}.r-team .tm-allbar-c{display:flex;align-items:center;padding:10px 0}.r-team .tm-allbar-c>.muted.small{display:inline}.r-team .tm-allbar .ts13-vw svg{width:16px;height:16px}
  .r-team .tm-qf9{flex-wrap:nowrap}.r-team .tm-qf9-s{display:flex;align-items:center;gap:6px;flex-wrap:nowrap;overflow-x:auto;min-width:0;scrollbar-width:thin;padding:1px 0}.r-team .tm-qf9-s>a{flex:none;white-space:nowrap;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border:1px solid #e3e7ef;border-radius:99px;background:#fff;color:#3a4256;font-size:12.5px;font-weight:500;text-decoration:none}.r-team .tm-qf9-s>a:hover{background:#f6f8fc}
  /* Suggested interventions: AI surface like Recommended actions (gradient fill, AI stroke, sparkle) with action cards */
  .r-team .tm-iv9{display:flex;flex-direction:column;gap:12px;padding:16px 18px 18px;border-radius:12px;border:1.5px solid transparent;background:var(--grad-ai,linear-gradient(120deg,#eef3ff,#fbf6e6)) padding-box,var(--ai-border,linear-gradient(90deg,#c9d6f7,#e9dcf9)) border-box;box-shadow:var(--ai-glow,none)}
  .r-team .tm-iv9-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap;color:var(--ai-violet,#163a7f)}
  .r-team .tm-iv9-h h3{margin:0;font-size:15px;font-weight:600;color:var(--t5-ink,#14224a)}.r-team .tm-iv9-h .muted{font-size:12px;font-weight:400;margin-left:4px}
  .r-team .tm-iv9-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
  .r-team .tm-iv9-c{display:flex;flex-direction:column;gap:6px;padding:12px 14px;border:1px solid rgba(220,212,248,.9);border-radius:8px;background:rgba(255,255,255,.82)}
  .r-team .tm-iv9-c.on{background:#fff;border-color:var(--ai-violet,#163a7f);box-shadow:0 0 0 1px var(--ai-violet,#163a7f)}
  .r-team .tm-iv9-c .h{display:flex;flex-direction:column;align-items:flex-start;gap:1px}
  .r-team .tm-iv9-c .n{font-size:16px;font-weight:700;color:#111a33!important;background:none!important;border-radius:0;padding:0;white-space:nowrap;letter-spacing:-.01em}
  .r-team .tm-iv9-c .t{font-size:13.5px;font-weight:600;color:var(--t5-ink,#14224a)}
  .r-team .tm-iv9-c .d{margin:0;font-size:12.5px;color:#4b5468;line-height:1.5;flex:1}
  .r-team .tm-iv9-c .a{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:2px}.r-team .tm-iv9-c .a .btn{background:#fff}
  .r-team .tm-iv9-l{font-size:12px;color:var(--t5-navy,#163a7f);text-decoration:underline;text-underline-offset:2px}
  .r-team .tm-iv9-hint{display:flex;gap:7px;align-items:flex-start;font-size:12px;color:#3a4256;background:rgba(255,255,255,.7);border-radius:8px;padding:8px 12px}
  @media (max-width:1100px){.r-team .tm-iv9-g{grid-template-columns:minmax(0,1fr)}}
  @media (max-width:640px){.r-team .tm-qf9{flex-wrap:nowrap;overflow-x:auto;padding-bottom:2px}.r-team .tm-qf9 .lab{display:none}.r-team .tm-iv9-g{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:4px}.r-team .tm-iv9-c{flex:0 0 84%;scroll-snap-align:start}}
  .tm-sug{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;padding:10px 14px;border-radius:12px;background:var(--grad-ai-soft,#f4f7ff);border:1px solid #dfe7fb;font-size:12.5px}
  .tm-sug .lab{font-weight:800;color:var(--blue-700,#1d4ed8);margin-right:-8px}.tm-sug .it{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}
  .tm-all{display:flex;flex-direction:column;gap:12px}.r-team .tm-inc{display:inline-flex;flex-direction:column;align-items:flex-end;gap:1px;line-height:1.25}.r-team .tm-inc i{font-style:normal;font-size:11px;color:#8a93a8;white-space:nowrap}.r-team .tm-inc em{font-style:normal;font-size:11px;font-weight:600}.r-team .tm-inc em.warn{color:#b45309}.r-team .tm-inc em.neg{color:#c0322a}.r-team table th[data-k="inc"]{white-space:normal!important;line-height:1.25}.r-team #tm-roster th[data-k="txm"],.r-team table th[data-k="txm"]{white-space:normal!important;line-height:1.25}.r-team .tm14-open{font-size:12.5px;color:#8a93a8;font-weight:500}.app.r-team section.tm-all{scroll-margin-top:124px}
  .tm-all .bulk{position:sticky;top:calc(var(--tm-top,0px) + 50px);z-index:15;border-radius:10px;margin:6px;flex-wrap:nowrap;overflow-x:auto}.tm-all .bulk .btn{flex:none}.tm-all .bulk>b,.tm-all .bulk>span{white-space:nowrap}
  .tm-all table.t td{vertical-align:middle}
  .tm-rec-b{border:0;font:inherit;font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:99px;cursor:pointer;white-space:nowrap;background:var(--surface-2);color:var(--body)}
  .tm-rec-b.pos{background:var(--green-50);color:var(--green)}.tm-rec-b.warn{background:var(--orange-50);color:var(--orange)}.tm-rec-b.crit{background:var(--red-50);color:var(--red)}
  .tm-rec-b:hover{filter:brightness(.96);text-decoration:underline}.tm-rec-b.big{font-size:13px;padding:5px 12px;cursor:default;text-decoration:none}
  .tm-fl{display:flex;flex-wrap:nowrap;gap:4px;align-items:center}
  .tm-fc{border:1px solid var(--line);background:#fff;font:inherit;font-size:11.5px;font-weight:600;padding:2px 7px;border-radius:6px;cursor:pointer;color:var(--ink);display:inline-flex;align-items:center;gap:4px;max-width:150px;flex:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .tm-fc.coach,.tm-fc.ops,.tm-fc.cust{}.tm-fc.done{opacity:.6}.tm-fc.more{color:var(--muted)}.tm-fc.pace{}
  .tm-fc:hover{background:var(--surface-2)}
  .tm-menu{display:flex;flex-direction:column;min-width:200px;padding:6px}.tm-menu button,.tm-menu a{display:flex;gap:8px;align-items:center;text-align:left;border:0;background:none;font:inherit;font-size:13px;padding:8px 10px;border-radius:8px;color:var(--ink);text-decoration:none;cursor:pointer}.tm-menu button:hover,.tm-menu a:hover{background:var(--surface-2)}
  .tm-kv8{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.tm-kv8>div{display:flex;flex-direction:column;gap:2px;background:var(--surface-2);border-radius:10px;padding:8px 10px}
  .tm-kv8 span{font-size:11px;color:var(--muted);font-weight:600}.tm-kv8 b{font-size:15px;font-weight:800}.tm-kv8 i{font-style:normal;font-size:11px;color:var(--muted)}
  .tm-dg-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  .tm-ev{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:4px;font-size:13px}
  @media (max-width:640px){.tm-kv8{grid-template-columns:repeat(2,minmax(0,1fr))}.tm-qf{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}}
  `);

  /* --- Performance insights (replaces the old Performance comparison; manual peer comparison removed) ---
     Four parts: achievement distribution · outcome leaderboards · success patterns · one trend.
     Every figure is computed from the shared sample data for the SEs in the current geography/filters. */
  P.S.tm.pi = P.S.tm.pi || { dm: 'gmv', lb: 'ach', lbm: 'top', lbg: 'all', tm: 'ach', tp: 'week', more: 0, ex: {} };
  const PI = () => P.S.tm.pi;
  const dOf = (k) => (k === 'lm' || k === 'lmprev' ? D.monthDays : k === 'lwfull' ? 1 : D.periodDays[k] != null ? D.periodDays[k] : D.elapsedDays);
  const med = (a) => { const b = a.filter((x) => x != null && isFinite(x)).sort((x, y) => x - y); if (!b.length) return null; const h = Math.floor(b.length / 2); return b.length % 2 ? b[h] : (b[h - 1] + b[h]) / 2; };
  const TEN = [['n', 'Under 3 months', (s) => s.tenureDays < 90], ['m', '3–12 months', (s) => s.tenureDays >= 90 && s.tenureDays < 365], ['x', '12 months +', (s) => s.tenureDays >= 365]];
  const tenL = (s) => (s.tenure < 1 ? 'New' : s.tenure < 12 ? s.tenure + ' mo' : (s.tenure / 12).toFixed(s.tenure % 12 ? 1 : 0) + ' yr');
  const pts = (d) => (d == null || !isFinite(d) ? '—' : `${Math.abs(d * 100) < 0.5 ? '' : d > 0 ? '▲ ' : '▼ '}${Math.abs(d * 100).toFixed(0)}%`);
  const dCls = (d) => (d == null || Math.abs(d) < 0.005 ? 'fl' : d > 0 ? 'up' : 'dn');
  const selI = (ch, opts, v, lab) => `<select class="inp pi-sel" data-ch="${ch}" aria-label="${esc(lab)}">${opts.map(([k, l]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;

  /* 1 · Achievement distribution · each SE against their own target, pro-rated to the period */
  const noT = (s) => s.cohort === 'None'; // the “No target” cohort has no incentive-linked targets (Partnr, new, reactivation)
  const DM = {
    gmv: { l: 'Retail GMV target achievement', s: 'Retail GMV', a: (s, k) => P.pv(s, 'gmv', k), t: (s, k) => P.pv(s, 'tgt', k) },
    partnr: { l: 'Partnr GMV target achievement', s: 'Partnr GMV', a: (s, k) => P.pv(s, 'partnr', k), t: (s, k) => (noT(s) ? 0 : P.pv(s, 'ptgt', k)) },
    newc: { l: 'New customers', s: 'New customers', n: 'new-customer', cnt: 1, a: (s, k) => P.pv(s, 'newc', k), t: (s, k) => (noT(s) ? 0 : s.target.newc / D.monthDays * dOf(k)) },
    react: { l: 'Reactivation', s: 'Reactivations', n: 'reactivation', cnt: 1, a: (s, k) => P.pv(s, 'react', k), t: (s, k) => (noT(s) ? 0 : s.target.react / D.monthDays * dOf(k)) },
    orders: { l: 'Orders target achievement', s: 'Orders', cnt: 1, a: (s, k) => P.pv(s, 'orders', k), t: (s, k) => s.target.orders / D.monthDays * dOf(k) },
  };
  const BANDS = [['lt60', 'Below 60%', 0, 0.6, '#dce4f4'], ['60', '60–80%', 0.6, 0.8, '#b9c9ec'], ['80', '80–100%', 0.8, 1, '#8fb0e8'], ['100', '100–120%', 1, 1.2, '#4f78c9'], ['120', 'Above 120%', 1.2, Infinity, '#163a7f']];
  function dist(ses, mk, k) {
    const m = DM[mk]; const rows = []; let noTarget = 0, early = 0;
    ses.forEach((s) => { const t = m.t(s, k); if (!t) { noTarget++; return; } if (m.cnt && t < 1) { early++; return; } rows.push({ s, x: m.a(s, k) / t }); });
    const by = BANDS.map(([, , lo, hi]) => rows.filter((r) => r.x >= lo && r.x < hi));
    return { rows, by, noTarget, early, med: med(rows.map((r) => r.x)), meet: rows.filter((r) => r.x >= 1).length };
  }
  // ranges are half-open [lo, hi): exactly 100% counts in 100–120%, exactly 60% in 60–80%, and so on; colours run behind → ahead
  const BCOL = ['#c8423b', '#e8833a', '#8fb0e8', '#4f78c9', '#163a7f'];
  const niceStep = (mx) => { const raw = Math.max(1, mx) / 4; const p = Math.pow(10, Math.floor(Math.log10(raw))); return [1, 2, 2.5, 5, 10].map((f) => f * p).find((x) => x >= raw && (x >= 1 && Number.isInteger(x))) || Math.ceil(raw); };
  function distCard(ses) {
    const pr = per(); const mk = DM[PI().dm] ? PI().dm : 'gmv'; const m = DM[mk];
    const d = dist(ses, mk, pr.cur); const c = dist(ses, mk, pr.cmp); const n = d.rows.length; const hasC = c.rows.length > 0;
    const step = niceStep(Math.max(...d.by.map((x) => x.length))); const top = step * Math.max(1, Math.ceil(Math.max(1, ...d.by.map((x) => x.length)) / step));
    const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
    const bars = BANDS.map(([, l], i) => {
      const xs = d.by[i]; const dd = xs.length - c.by[i].length; const sh = n ? xs.length / n : 0;
      const chg = hasC ? (dd === 0 ? `no change ${pr.cmpL}` : `${dd > 0 ? '+' : '−'}${Math.abs(dd)} ${pr.cmpL}`) : 'no comparison available';
      const href = seList(xs.map((r) => r.s), `${m.s} ${l} · ${pr.label}`);
      return `<a class="pi-cc-b" href="${href}" style="--h:${(xs.length / top * 100).toFixed(2)}%;--c:${BCOL[i]}" title="${esc(`${l}: ${xs.length} SEs (${P.pct(sh)}) · ${chg} · open these SEs in All SEs`)}" aria-label="${esc(`${l}: ${xs.length} SEs. Open in All SEs`)}">
        <span class="bar"><span class="v"><b class="num">${xs.length}</b><small>${n ? P.pct(sh) : ''}</small></span><i></i></span></a>`;
    }).join('');
    const labels = BANDS.map(([, l], i) => `<span class="${i === 0 && d.by[0].length ? 'crit' : ''}">${l}</span>`).join('');
    const ex = [d.noTarget ? `${d.noTarget} without a ${m.n || m.s} target (No-target cohort)` : '', d.early ? `${d.early} with less than one ${(m.n || m.s.toLowerCase().replace(/s$/, '')).replace(/-customer$/, ' customer')} due so far, too early to judge` : ''].filter(Boolean);
    const chgs = hasC ? BANDS.map(([, l], i) => { const dd = d.by[i].length - c.by[i].length; return `${l} ${dd === 0 ? '0' : (dd > 0 ? '+' : '−') + Math.abs(dd)}`; }).join(', ') : 'no comparison available';
    const how = `Achievement = ${m.s} ÷ the SE’s own target due for ${pr.label} (pro-rated from the monthly target). Ranges don’t overlap: an SE at exactly 100% counts in 100–120%, exactly 80% in 80–100%, and so on. Change in SEs per range ${pr.cmpL}: ${chgs}.${ex.length ? ' Excluded: ' + ex.join('; ') + '.' : ' Every SE in view has this target.'}`;
    const body = n ? `${strip([
        { l: 'Median achievement', v: P.pct(d.med), s: `<i class="tm-pp ${dCls(hasC ? d.med - c.med : null)}" title="${esc(pr.cmpL)}">${hasC ? pts(d.med - c.med) + ' ' + esc(pr.cmpL) : 'No comparison available'}</i>`, icon: 'target' },
        { l: 'At or above target', v: `${d.meet}<small> of ${n}</small>`, s: `<i class="tm-pp ${dCls(hasC ? (d.meet - c.meet) / Math.max(1, n) : null)}">${hasC ? (d.meet - c.meet === 0 ? 'Same as ' : (d.meet > c.meet ? '+' : '−') + Math.abs(d.meet - c.meet) + ' ') + esc(pr.cmpL.replace(/^vs /, d.meet - c.meet === 0 ? '' : 'vs ')) : ''}</i>`, icon: 'check', href: seList(d.rows.filter((r) => r.x >= 1).map((r) => r.s), `${m.s} at or above target · ${pr.label}`) },
        { l: 'Below 60%', v: P.num(d.by[0].length), s: 'Furthest behind their target', icon: 'alert', tone: d.by[0].length ? 'crit' : '', href: seList(d.by[0].map((r) => r.s), `${m.s} Below 60% · ${pr.label}`) },
      ], 'three pi-strip3')}
      <div class="pi-cc" role="group" aria-label="SEs by achievement range">
        <div class="pi-cc-y" aria-hidden="true">${ticks.slice().reverse().map((t) => `<span>${t}</span>`).join('')}</div>
        <div class="pi-cc-p"><div class="pi-cc-g" aria-hidden="true">${ticks.map((t) => `<i style="bottom:${(t / top * 100).toFixed(2)}%"></i>`).join('')}<i class="tg" style="left:60%" title="Target (100%)"></i></div>${bars}</div>
        <span></span><div class="pi-cc-x">${labels}</div>
        <span></span><div class="pi-cc-ax"><span>Behind target</span><span class="tgt">Target</span><span>Ahead of target</span></div>
      </div>
      ${ex.length ? `<div class="note mt8">${ex.join(' · ')} · not in the chart.</div>` : ''}`
      : P.empty('No SEs have this target', ex.join(' · ') || 'Try another metric or filter.', 'target');
    const coh = (P.S.f.cohort || []).length ? ` · ${P.S.f.cohort.join(', ')} cohort` : ''; const tgtL = { gmv: 'individual Retail GMV targets', partnr: 'individual Partnr GMV targets', newc: 'individual new-customer targets', react: 'individual reactivation targets', orders: 'individual order targets' }[mk];
    // one observation, only when the data supports it: where the furthest-behind SEs concentrate
    let obs = ''; const lo = d.by[0]; if (lo.length >= 4) { const gs = Object.entries(P.groupBy(lo, (r) => r.s.store)).sort((a, b) => b[1].length - a[1].length)[0]; if (gs && gs[1].length >= 3 && gs[1].length / lo.length >= 0.25) obs = `${gs[1].length} of the ${lo.length} SEs below 60% are in ${P.storeName(gs[0]).replace(/ \(.*\)/, '')}.`; }
    if (!obs && n && d.meet / n >= 0.5) obs = `Half or more of the team (${d.meet} of ${n}) is at or above their own target.`;
    return pcard({ t: 'Team target achievement distribution', sub: `${n} SE${n === 1 ? '' : 's'} across ${esc(P.scopeLabel())}${esc(coh)} · ${esc(pr.label)} · ${tgtL}${obs ? `<div class="pi-obs">${sm('info')} ${esc(obs)}</div>` : ''}`, acts: `${selI('tmPiDm', Object.entries(DM).map(([k, x]) => [k, x.l]), mk, 'Distribution metric')}${P.info(how)}`, cls: 'pi-dist', body });
  }
  P.C.tmPiDm = (v) => { PI().dm = v; };

  /* 2 · Outcome leaderboards · one selector; rate against the SE's own target or denominator, never raw volume alone */
  const regs = (s) => mechsOf([s]).filter((x) => x.orders90 >= 4 && (x.life === 'active' || x.life === 'atrisk'));
  const onCycle = (x) => x.lastOrderDays != null && x.lastOrderDays <= Math.max(10, Math.round(90 / Math.max(1, x.orders90) * 1.5));
  let STAVG = null, STK = '';
  const storeAvg = (s) => { const k = PK() + D.ses.length; if (STK !== k) { STAVG = {}; Object.entries(P.groupBy(D.ses, (x) => x.store)).forEach(([st, xs]) => { STAVG[st] = P.sum(xs, (x) => sv(x, 'gmv')) / xs.length; }); STK = k; } return STAVG[s.store] || 0; };
  const minV = () => Math.max(3, Math.round(11 * (D.periodDays[PK()] || 1) * 0.3));
  const LB = {
    ach: { l: 'Target achievement', kl: 'GMV', k: (s) => P.inr(sv(s, 'gmv')), dl: 'Target due', den: (s) => P.inr(sv(s, 'tgt')), v: (s) => sv(s, 'gmv') / sv(s, 'tgt'), ok: (s) => sv(s, 'tgt') > 0, r: (v) => P.pct(v), rl: 'Achievement', how: 'GMV ÷ target due so far' },
    sales: { l: 'Sales contribution', kl: 'GMV', k: (s) => P.inr(sv(s, 'gmv')), dl: 'Store average', den: (s) => P.inr(storeAvg(s)), v: (s) => sv(s, 'gmv') / storeAvg(s), ok: (s) => storeAvg(s) > 0, r: (v) => v.toFixed(2) + '×', rl: 'vs store average', why: 'GMV compared with the average SE in the same dark store, so stores of different size aren’t ranked against each other.' },
    newc: { l: 'New customers', kl: 'New customers', k: (s) => P.num(sv(s, 'newc')), dl: 'Target due', den: (s) => (s.target.newc / D.monthDays * dOf(PK())).toFixed(1), how: 'new customers ÷ target due so far', v: (s) => sv(s, 'newc') / (s.target.newc / D.monthDays * dOf(PK())), ok: (s) => !noT(s) && s.target.newc / D.monthDays * dOf(PK()) >= 1, r: (v) => P.pct(v), rl: 'Achievement', min: 'a new-customer target of at least 1 for the period' },
    fo: { l: 'First-order conversion', kl: 'First orders', k: (s) => P.num(sv(s, 'firstTime')), dl: 'New customers', den: (s) => P.num(sv(s, 'newc')), how: 'first orders ÷ new customers', v: (s) => sv(s, 'firstTime') / sv(s, 'newc'), ok: (s) => sv(s, 'newc') >= 3, r: (v) => P.pct(v), rl: 'Converted', min: 'at least 3 new customers' },
    react: { l: 'Reactivation', kl: 'Reactivated', k: (s) => P.num(sv(s, 'react')), dl: 'Target due', den: (s) => (s.target.react / D.monthDays * dOf(PK())).toFixed(1), how: 'reactivations ÷ target due so far', v: (s) => sv(s, 'react') / (s.target.react / D.monthDays * dOf(PK())), ok: (s) => !noT(s) && s.target.react / D.monthDays * dOf(PK()) >= 1, r: (v) => P.pct(v), rl: 'Achievement', min: 'a reactivation target of at least 1 for the period' },
    partnr: { l: 'Partnr sales', kl: 'Partnr GMV', k: (s) => P.inr(sv(s, 'partnr')), dl: 'Partnr target due', den: (s) => P.inr(sv(s, 'ptgt')), how: 'Partnr GMV ÷ Partnr target due so far', v: (s) => sv(s, 'partnr') / sv(s, 'ptgt'), ok: (s) => !noT(s) && sv(s, 'ptgt') > 0, r: (v) => P.pct(v), rl: 'Achievement' },
    repeat: { l: 'Repeat-order performance', kl: 'Reordered on cycle', k: (s) => P.num(regs(s).filter(onCycle).length), dl: 'Regular customers', den: (s) => P.num(regs(s).length), v: (s) => regs(s).filter(onCycle).length / regs(s).length, ok: (s) => regs(s).length >= 5, r: (v) => P.pct(v), rl: 'On cycle', min: 'at least 5 regular customers', why: 'Regular customers (4+ orders in 90 days) whose last order is within their usual buying cycle. Uses the current customer book, not the period.' },
    conv: { l: 'Productive visits', kl: 'Orders', k: (s) => P.num(sv(s, 'orders')), dl: 'Visits done', den: (s) => P.num(sv(s, 'visitsC')), v: (s) => convOf(sv(s, 'orders'), sv(s, 'visitsC'), sv(s, 'calls')), ok: (s) => sv(s, 'visitsC') >= minV(), r: (v) => P.pct(v), rl: 'Order conversion', min: `at least ${minV()} completed visits`, why: 'Order conversion = orders ÷ (visits + 0.4 × calls) · the same definition as the All SEs roster.' },
  };
  // absolute outcomes (phase 2): GMV and Partnr GMV in the global period
  Object.assign(LB, { gmv: { l: 'GMV', kl: 'GMV', k: (s) => P.inr(sv(s, 'gmv')), dl: 'Target due', den: (s) => P.inr(sv(s, 'tgt')), v: (s) => sv(s, 'gmv'), ok: () => true, r: (v) => P.inr(v), rl: 'GMV', how: 'GMV in the selected period' },
    pgmv: { l: 'Partnr GMV', kl: 'Partnr GMV', k: (s) => P.inr(sv(s, 'partnr')), dl: 'Share of GMV', den: (s) => P.pct(sv(s, 'partnr') / Math.max(1, sv(s, 'gmv'))), v: (s) => sv(s, 'partnr'), ok: () => true, r: (v) => P.inr(v), rl: 'Partnr GMV', how: 'Partnr GMV in the selected period' } });
  function peerOK(s) {
    if (P.R && P.R.q && P.R.q.nv === '1') { const f = PI().lbf || {}; return (!f.c || s.cohort === f.c) && (!f.k || s.cluster === f.k) && (!f.y || s.city === f.y) && (!f.s || s.store === f.s); } // 18 Nov (My Team new): four separate filters
    const g = PI().lbg; if (!g || g === 'all') return true;
    if (g.startsWith('c:')) return s.cohort === g.slice(2); if (g.startsWith('k:')) return s.cluster === g.slice(2); if (g.startsWith('y:')) return s.city === g.slice(2);
    if (g.startsWith('t:')) { const t = TEN.find((x) => x[0] === g.slice(2)); return t ? t[2](s) : true; }
    if (g.startsWith('s:')) return s.store === g.slice(2); return true;
  }
  // 18 Nov (My Team new): "Rank among" split into four filters that combine (cohort, cluster, city, dark store)
  const lbfDD = (ses, pi) => { const f = pi.lbf || {}; const cnt = (key, v) => ses.filter((x) => { const o = pi.lbf; pi.lbf = Object.assign({}, f, { [key]: v }); const r = peerOK(x); pi.lbf = o; return r; }).length;
    const one = (key, lab, vals) => ddF('tmlbf' + key, lab, [['', 'All', cnt(key, '')]].concat(vals.map(([v, l]) => [v, l, cnt(key, v)])), f[key] || '', 'tmPiLbf' + key, { on: !!f[key] });
    const u = (fn) => [...new Set(ses.map(fn))];
    return one('c', 'Cohort', ['Yellow', 'Orange', 'Blue', 'Green'].filter((c) => ses.some((s) => s.cohort === c)).map((c) => [c, c])) + /* 24 Nov user: a CM has one cluster, no Cluster filter */ one('y', 'City', u((s) => s.city).map((k) => [k, (D.cityById[k] || {}).name || k])) + one('s', 'Dark store', u((s) => s.store).map((k) => [k, P.storeName(k)])); };
  ['c', 'k', 'y', 's'].forEach((key) => { P.C['tmPiLbf' + key] = (v) => { const pi = PI(); pi.lbf = Object.assign({}, pi.lbf, { [key]: v || null }); pi.lbp = 0; }; });
  function boardCard(ses) {
    const NVL = !!(P.R && P.R.q && P.R.q.nv === '1'); const LBN = { ach: 'Total sales', partnr: 'Partnr sales', newc: 'New customers' }; // 18 Nov (My Team new): rank by these three only
    const pi = PI(); const lk = LB[pi.lb] && (!NVL || LBN[pi.lb]) ? pi.lb : 'ach'; const m = NVL ? Object.assign({}, LB[lk], { l: LBN[lk] }) : LB[lk]; const top = pi.lbm !== 'needs'; const pr = per();
    const inPeer = ses.filter(peerOK); const elig = inPeer.filter((s) => m.ok(s) && isFinite(m.v(s)));
    const sorted = elig.slice().sort((a, b) => m.v(b) - m.v(a)); const rank = new Map(sorted.map((s, i) => [s.id, i + 1]));
    const newEx = 0; const asc = pi.lbd === 'asc';
    const list = asc ? sorted.slice().reverse() : sorted;
    // 17 Nov user: page through every ranked SE (10 / 25 / 50 per page) instead of stopping at the first 10
    const lps = [10, 25, 50].includes(pi.lbps) ? pi.lbps : 10; const lpages = Math.max(1, Math.ceil(list.length / lps)); const lp = Math.max(0, Math.min(lpages - 1, pi.lbp || 0)); pi.lbp = lp;
    const shown = list.slice(lp * lps, lp * lps + lps);
    const lbFoot = list.length > 10 ? `<div class="tfoot pi-lbfoot"><label class="tf-ipp">Items per page <select data-ch="tmLbPs" aria-label="Items per page">${[10, 25, 50].map((n) => `<option ${lps === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <span class="tf-sum">${P.num(lp * lps + 1)}–${P.num(Math.min(list.length, (lp + 1) * lps))} of ${P.num(list.length)}</span>
        <span class="pg"><button class="btn sm icon" data-act="tmLbPg" data-p="${lp - 1}" ${lp ? '' : 'disabled'} aria-label="Previous page">${P.ic('left')}</button><span class="num">Page ${lp + 1} of ${lpages}</span><button class="btn sm icon" data-act="tmLbPg" data-p="${lp + 1}" ${lp < lpages - 1 ? '' : 'disabled'} aria-label="Next page">${P.ic('right')}</button></span></div>` : '';
    const stores = [...new Set(ses.map((s) => s.store))];
    const cls = [...new Set(ses.map((s) => s.cluster))], cts = [...new Set(ses.map((s) => s.city))], cohs = ['Yellow', 'Orange', 'Blue', 'Green'].filter((c) => ses.some((s) => s.cohort === c));
    const peers = [['all', 'All SEs']].concat(cohs.map((c) => ['c:' + c, c + ' cohort'])).concat(cls.length > 1 ? cls.map((k) => ['k:' + k, 'Cluster · ' + ((D.clusterById[k] || {}).full || k)]) : []).concat(cts.length > 1 ? cts.map((k) => ['y:' + k, 'City · ' + ((D.cityById[k] || {}).name || k)]) : []).concat(stores.length > 1 ? stores.map((st) => ['s:' + st, 'Dark store · ' + P.storeName(st)]) : []).concat(TEN.map(([k, l]) => ['t:' + k, 'Tenure · ' + l]));
    if (!peers.some((x) => x[0] === (pi.lbg || 'all'))) pi.lbg = 'all';
    const tone = (v, s) => (['ach', 'newc', 'react', 'partnr'].includes(lk) ? (v >= 1 && (!NVL || !s || rank.get(s.id) <= 5) ? 'pos' : v < RED() ? 'neg' : '') : ''); // My Team new: green for the top 5 only
    const rows = shown.map((s) => { const v = m.v(s); return `<tr class="click pi-row" data-act="go" data-href="${P.L.se(s.id)}" title="Open ${esc(s.name)}">
        <td class="num">${rank.get(s.id) <= 3 ? `<span class="pi-medal m${rank.get(s.id)}" title="Rank ${rank.get(s.id)}">${rank.get(s.id)}</span>` : `<span class="pi-rk">${rank.get(s.id)}</span>`}</td>
        <td><div class="pi-who ${rank.get(s.id) <= 3 ? 'pi-top' : ''}">${P.av(s.name, s.photo, 'pi-av')}<div><b>${esc(s.name)}</b><span>${tenL(s)} · ${s.mechs.length} customers</span></div></div></td>
        <td class="small">${esc(P.storeName(s.store))}</td><td>${(() => { const a0 = sv(s, 'tgt') > 0 ? sv(s, 'gmv') / sv(s, 'tgt') : null; return s.band === 'new' || a0 == null ? P.bandB(s.band) : a0 >= 1 ? P.badge('On track', 'pos') : a0 >= 0.7 ? P.badge('Behind', 'warn') : P.badge('Far behind', 'crit'); })() /* 24 Nov user: the band follows the same period as the achievement beside it */}</td>
        <td class="num">${m.k(s)}</td><td class="num muted">${m.den(s)}</td><td class="num b ${tone(v, s)}">${m.r(v)}</td></tr>`; }).join('');
    // flag uneven comparisons: targets or customer books that differ a lot inside the peer group
    const tg = elig.map((x) => x.target.gmv).filter(Boolean), bk = elig.map((x) => (x.mechs || []).length).filter(Boolean);
    const uneven = [tg.length > 2 && Math.max(...tg) / Math.min(...tg) >= 1.4 ? `Targets differ (${P.inr(Math.min(...tg))}–${P.inr(Math.max(...tg))} a month)` : '', bk.length > 2 && Math.max(...bk) / Math.min(...bk) >= 1.8 ? `customer books differ (${Math.min(...bk)}–${Math.max(...bk)} customers)` : ''].filter(Boolean);
    const unevenN = uneven.length ? `${uneven.join(' and ')}${['gmv', 'pgmv', 'sales'].includes(lk) ? ', so absolute GMV favours bigger territories: compare achievement % too.' : '.'}` : '';
    const notes = [unevenN, m.why || '', m.how ? `Ranked by ${m.how}, using each SE’s own figures · not by absolute sales.` : '',
      ses.length - inPeer.length ? '' : '', inPeer.length - elig.length ? `${inPeer.length - elig.length} not ranked${m.min ? ` · need ${esc(m.min)}` : ' · no applicable target'}.` : '',
      newEx ? `${newEx} New SEs (ramp-up) left out of Needs improvement.` : ''].filter(Boolean).join(' ');
    const acts = NVL ? lbfDD(ses, pi) + ddF('tmlb', 'Rank by', Object.entries(LBN), lk, 'tmPiLb') : ddF('tmlbg', 'Rank among', peers.map(([k, l]) => [k, l, ses.filter((x) => { const o = pi.lbg; pi.lbg = k; const r = peerOK(x); pi.lbg = o; return r; }).length]), pi.lbg || 'all', 'tmPiLbg') + ddF('tmlb', 'Rank by', Object.entries(LB).map(([k, x]) => [k, x.l]), lk, 'tmPiLb');
    const body = `${lbAI(sorted, m, lk, rank)}
      ${shown.length ? `<div class="tscroll"><table class="t pi-lb"><thead><tr><th class="num s sorted" data-act="tmPiLbd" title="Switch between highest-ranked and lowest-ranked first" aria-sort="${asc ? 'descending' : 'ascending'}" style="cursor:pointer">Rank<span class="ar">${asc ? '↓' : '↑'}</span></th><th>SE</th><th>Store</th><th>Pace</th><th class="num">${esc(m.kl)}</th><th class="num">${esc(m.dl)}</th><th class="num">${esc(m.rl)}</th></tr></thead><tbody>${rows}</tbody></table></div>${lbFoot}
`
        : P.empty('No SEs to rank', notes || 'Try another outcome or peer group.', 'users')}`;
    return pcard({ t: 'Leaderboard', sub: `${elig.length} SEs ranked · ${esc(pr.label)}`, acts, cls: 'pi-board', id: 'pi-board', body });
  }
  P.C.tmPiLb = (v) => { PI().lb = v; PI().lbp = 0; };
  P.A.tmLbPg = (d) => { PI().lbp = Math.max(0, +d.p); };
  P.C.tmLbPs = (v) => { const pi = PI(); pi.lbps = +v; pi.lbp = 0; };
  if (!P._pg10) { P._pg10 = 1; const _tbl = P.table; const seen = {}; P.table = (cfg) => { if (cfg && cfg.id && !seen[cfg.id]) { seen[cfg.id] = 1; if (P.S.t[cfg.id]) P.S.t[cfg.id].ps = cfg.pageSize === 5 ? 5 : 10; } return _tbl(cfg && cfg.pageSize !== 10 && cfg.pageSize !== 5 ? Object.assign({}, cfg, { pageSize: 10 }) : cfg); }; } // 10 items per page by default on every paginated table; the Items-per-page control still changes it
  // page title follows Command Centre: 30 / 600 heading with a 14.5 px muted subtitle
  P.css(`.r-team .hero2.hero2-greet{padding:26px 4px 18px}.r-team .hero2.hero2-greet h1{font-size:30px!important;line-height:1.15;letter-spacing:-.03em!important;color:#111a33}.r-team .hero2.hero2-greet p{font-size:14.5px;margin-top:6px;color:#6b7385}@media (max-width:640px){.r-team .hero2.hero2-greet h1{font-size:24px!important}}`);
  P.A.tmPiLbd = () => { PI().lbd = PI().lbd === 'asc' ? 'desc' : 'asc'; PI().lbp = 0; };
  P.css(`.r-team .pi-medal{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;font-size:12px;font-weight:700}.r-team .pi-medal.m1{background:#fbf1d4;color:#8a6410;box-shadow:inset 0 0 0 1px #ecd28c}.r-team .pi-medal.m2{background:#eef0f4;color:#5b6475;box-shadow:inset 0 0 0 1px #d3d8e2}.r-team .pi-medal.m3{background:#f6e7dc;color:#8b4f24;box-shadow:inset 0 0 0 1px #e3c3a8}.r-team .pi-rk{display:inline-block;width:24px;text-align:center;color:#5b6475}
  .r-team .pi-obs{margin-top:6px;font-size:12.5px;color:#3a4256;display:flex;align-items:center;gap:6px}.r-team .pi-obs svg{width:13px;height:13px;color:#6d7794}`);
  P.C.tmPiLbg = (v) => { PI().lbg = v; PI().lbp = 0; };
  P.A.tmPiLbm = (d) => { PI().lbm = d.v; };
  P.A.tmPiGoLb = (d) => { PI().lb = d.v; PI().lbm = d.m || 'needs'; PI().lbg = 'all'; setTimeout(() => { try { document.getElementById('pi-board').scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* no DOM */ } }, 30); };

  /* 3 · Success patterns · a practice is shown only when SEs who do it more have clearly better results in the data.
     Behaviour signals marked sample (follow-up timing, win-back attempts, call-ahead) are seeded until the SE app records them. */
  const outPct = new Map(); let OPK = '';
  const pctRank = (k, f) => { const key = PK() + D.ses.length; if (OPK !== key) { outPct.clear(); OPK = key; } if (!outPct.has(k)) { const v = D.ses.map((s) => [s.id, f(s)]).filter((x) => isFinite(x[1])).sort((a, b) => a[1] - b[1]); const r = new Map(v.map(([id], i) => [id, i / Math.max(1, v.length - 1)])); outPct.set(k, r); } return outPct.get(k); };
  const seedB = (k, s, f, lo, span) => { const r = pctRank(k, f).get(s.id); const n = D.seeded(s.id + ':pi:' + k)(); return Math.max(0, Math.min(1, lo + span * (0.45 * (r == null ? 0.5 : r) + 0.55 * n))); };
  const uniqCov = (s) => { const v = intBySe(s.id).filter((i) => i.type === 'visit'); return v.length >= 4 ? new Set(v.map((i) => i.mech)).size / v.length : NaN; };
  const ach = (a, t) => (t > 0 ? a / t : NaN);
  const PAT = [
    { k: 'fo', t: 'First-order follow-up consistency', bl: 'New mechanics followed up within 3 days', ol: 'First-order conversion', of: (s) => (sv(s, 'newc') >= 3 ? sv(s, 'firstTime') / sv(s, 'newc') : NaN), seed: [0.25, 0.7],
      opp: (s) => mechsOf([s]).filter((x) => x.opp === 'first_order').length, oppL: 'first-order opportunities', oppT: 'first_order', minOpp: 3,
      saw: 'SEs with strong first-order results tend to follow up with newly onboarded mechanics more consistently.',
      gap: 'first-order opportunities but slower follow-ups', msg: 'Follow up with every newly onboarded mechanic within 3 days · a call or visit to help place the first order.', lb: 'fo' },
    { k: 'rep', t: 'Strong repeat-order frequency', bl: 'Regulars contacted before their usual reorder date', ol: 'Regulars reordering on cycle', of: (s) => { const r = regs(s); return r.length >= 5 ? r.filter(onCycle).length / r.length : NaN; }, seed: [0.3, 0.6],
      opp: (s) => regs(s).length, oppL: 'regular customers', oppT: 'repeat', minOpp: 5,
      saw: 'SEs who contact regular mechanics before their usual reorder date tend to keep more of them buying on cycle.',
      gap: 'large regular books but fewer contacts ahead of reorder dates', msg: 'Check your regulars due to reorder this week and call or visit before their usual order day.', lb: 'repeat' },
    { k: 'react', t: 'Effective customer reactivation', bl: 'Lapsed customers contacted twice or more in 30 days', ol: 'Reactivations vs target', of: (s) => (noT(s) ? NaN : ach(sv(s, 'react'), s.target.react / D.monthDays * dOf(PK()))), seed: [0.15, 0.65],
      opp: (s) => mechsOf([s]).filter((x) => x.opp === 'reactivation').length, oppL: 'win-back opportunities', oppT: 'reactivation', minOpp: 5,
      saw: 'SEs who make repeated win-back attempts tend to reactivate more lapsed customers.',
      gap: 'win-back opportunities but single or no follow-up attempts', msg: 'Pick 3 lapsed customers from your win-back list and plan a second contact this week.', lb: 'react' },
    { k: 'cov', t: 'Higher unique mechanic coverage', bl: 'Unique mechanics per visit (last 3 days)', ol: 'New + reactivated vs target', of: (s) => (noT(s) ? NaN : ach(sv(s, 'newc') + sv(s, 'react'), (s.target.newc + s.target.react) / D.monthDays * dOf(PK()))), real: uniqCov,
      opp: (s) => s.mechs.length, oppL: 'customers in book', minOpp: 30,
      saw: 'SEs who spread visits across more mechanics tend to add more new and reactivated customers.',
      gap: 'large customer books but repeat visits to the same shops', msg: 'Spread this week’s visits across more of your customer list · avoid repeat visits to the same shop without an order.', lb: 'newc' },
    { k: 'conv', t: 'Better visit-to-order conversion', bl: 'Visits where the order was asked for', ol: 'Order conversion', of: (s) => convOf(sv(s, 'orders'), sv(s, 'visitsC'), sv(s, 'calls')), real: (s) => s.quality.askOrder,
      opp: (s) => sv(s, 'visitsC'), oppL: 'completed visits', minOpp: () => minV(),
      saw: 'SEs who ask for the order in more visits tend to convert more visits to orders.',
      gap: 'many visits but fewer order asks', msg: 'In every visit today, close by asking for the order · even a small top-up.', lb: 'conv' },
    { k: 'partnr', t: 'Stronger Partnr brand adoption', bl: 'Visits with a Partnr pitch', ol: 'Partnr share of GMV', of: (s) => ach(sv(s, 'partnr'), sv(s, 'gmv')), real: (s) => s.quality.pitchPartnr,
      opp: (s) => mechsOf([s]).filter((x) => x.opp === 'partnr_switch').length, oppL: 'Partnr Switch opportunities', oppT: 'partnr_switch', minOpp: 3,
      saw: 'SEs who pitch Partnr in more visits tend to have a higher Partnr share of sales.',
      gap: 'Partnr Switch opportunities but fewer Partnr pitches', msg: 'Pitch Partnr in every visit this week, starting with your Partnr Switch customers.', lb: 'partnr' },
    { k: 'commit', t: 'Timely resolution of customer commitments', bl: 'Customer follow-ups closed by the due date', ol: 'Sales achievement', of: (s) => ach(sv(s, 'gmv'), sv(s, 'tgt')), seed: [0.35, 0.6],
      opp: (s) => mechsOf([s]).filter((x) => x.followUp).length + D.tasks.filter((t) => t.se === s.id && t.status !== 'Done').length, oppL: 'open customer commitments', minOpp: 6,
      saw: 'SEs who close customer follow-ups by the promised date tend to be closer to their sales target.',
      gap: 'open customer commitments and more late closures', msg: 'Close today’s due customer follow-ups first, then start new visits.', lb: 'ach' },
    { k: 'seq', t: 'Effective call/visit sequencing', bl: 'Visits planned after a call the day before', ol: 'Order conversion', of: (s) => convOf(sv(s, 'orders'), sv(s, 'visitsC'), sv(s, 'calls')), seed: [0.1, 0.6],
      opp: (s) => sv(s, 'visitsC'), oppL: 'completed visits', minOpp: () => minV(),
      saw: 'SEs who call ahead before visiting tend to convert more of their visits.',
      gap: 'many visits but few calls ahead', msg: 'Call tomorrow’s first five customers this evening to confirm they’re available and what they need.', lb: 'conv' },
  ];
  const bOf = (p, s) => (p.real ? p.real(s) : seedB(p.k, s, p.of, p.seed[0], p.seed[1]));
  function analyse(p, ses) {
    const mo = typeof p.minOpp === 'function' ? p.minOpp() : p.minOpp;
    const el = ses.map((s) => ({ s, b: bOf(p, s), o: p.of(s), opp: p.opp(s) })).filter((r) => isFinite(r.b) && isFinite(r.o) && r.opp >= mo);
    if (el.length < 15) return { p, ok: false, why: `too few comparable SEs (${el.length})`, el };
    const by = el.slice().sort((a, b) => b.b - a.b); const t = Math.floor(by.length / 3);
    const hi = by.slice(0, t), lo = by.slice(-t); const avg = (xs) => P.sum(xs, (r) => r.o) / xs.length; const mHi = avg(hi), mLo = avg(lo); // averages: medians of small counts are often 0
    const lift = mLo > 0 ? mHi / mLo - 1 : mHi >= 0.1 ? 1 : null; const ok = lift != null && lift >= 0.15 && mHi - mLo >= 0.04;
    const mO = med(el.map((r) => r.o)), mB = med(el.map((r) => r.b)), mOpp = med(el.map((r) => r.opp));
    const oS = el.map((r) => r.o).sort((x, y) => x - y); const oTop = oS[Math.floor(oS.length * 2 / 3)];
    const demo = by.slice(0, Math.ceil(by.length / 4)).filter((r) => r.o >= oTop).sort((a, b) => b.o - a.o); // practise it most AND top-third results
    const hiIds = new Set(hi.map((r) => r.s.id));
    const loIds = new Set(lo.map((r) => r.s.id));
    const ben = el.filter((r) => loIds.has(r.s.id) && r.opp >= mOpp && r.o < mO).sort((a, b) => b.opp - a.opp); // comparable opportunity, least practice, below-median result
    const ctx = { tHi: med(hi.map((r) => r.s.tenure)), tLo: med(lo.map((r) => r.s.tenure)), bHi: med(hi.map((r) => r.s.mechs.length)), bLo: med(lo.map((r) => r.s.mechs.length)), sHi: new Set(hi.map((r) => r.s.store)).size, sLo: new Set(lo.map((r) => r.s.store)).size, tgHi: med(hi.map((r) => r.s.target.gmv)), tgLo: med(lo.map((r) => r.s.target.gmv)) };
    return { p, ok, el, hi, lo, mHi, mLo, lift, mO, mB, mOpp, demo, ben, ctx, bHi: med(hi.map((r) => r.b)), bLo: med(lo.map((r) => r.b)), why: ok ? '' : 'no clear difference in results' };
  }
  let PATC = null, PATK = '';
  const patterns = (ses) => { const key = PK() + '|' + ses.map((s) => s.id).join(',').length + ':' + ses.length + '|' + D.mechanics.length + '|' + D.tasks.length; if (PATK !== key) { PATC = PAT.map((p) => analyse(p, ses)); PATK = key; } return PATC; };
  const oFmt = (p, v) => (p.k === 'conv' || p.k === 'seq' || p.k === 'partnr' || p.k === 'rep' ? P.pct(v) : P.pct(v));
  function PSUG(k) { if (k && k.indexOf('att:') === 0) return [k, 'need an attendance follow-up today', 'Please check in on the app now, or reply if you can’t work today so I can cover your visits.']; if (!k || k.indexOf('pat:') !== 0) return null; const p = PAT.find((x) => x.k === k.slice(4)); return p ? [k, 'have ' + p.gap, p.msg] : null; }
  const patSel = (a) => { const ex = new Set(PI().ex[a.p.k] || []); return a.ben.map((r) => r.s.id).filter((id) => !ex.has(id)); };
  function patCard(a, i) {
    const p = a.p; const sent = D.tmSent['pat:' + p.k]; const sn = sent ? a.ben.filter((r) => sent.has(r.s.id)).length : 0;
    return `<article class="pi-pat">
      <div class="pi-pat-h"><span class="pi-num">${i + 1}</span><h3>${esc(p.t)}</h3></div>
      <p>${esc(p.saw)}</p>
      <div class="pi-ev"><div><b class="num">${oFmt(p, a.mHi)}</b><span>${esc(p.ol)} · average, SEs who do this most</span></div><div><b class="num muted">${oFmt(p, a.mLo)}</b><span>SEs who do it least</span></div></div>
      <div class="pi-cnt"><span><b>${a.demo.length}</b> SEs show the practice</span><span><b>${a.ben.length}</b> may benefit</span>${sn ? `<span class="pi-sent">${sm('check')}Instruction sent to ${sn}</span>` : ''}</div>
      <button class="btn sm" data-act="drawer" data-n="tmPat" data-k="${p.k}">Explore pattern${sm('right')}</button></article>`;
  }
  function patternsCard(ses) {
    const all = patterns(ses); const ok = all.filter((a) => a.ok).sort((a, b) => b.lift - a.lift); const none = all.filter((a) => !a.ok);
    const more = PI().more; const show = more ? ok : ok.slice(0, 3); const pr = per();
    const body = ok.length ? `<div class="pi-pats">${show.map(patCard).join('')}</div>
      <div class="row wrap gap8 mt12">${ok.length > 3 ? `<button class="btn sm ghost" data-act="tmPiMore">${more ? 'Show top 3' : `Show ${ok.length - 3} more pattern${ok.length - 3 > 1 ? 's' : ''}`}</button>` : ''}
      <span class="note" style="flex:1;min-width:260px">Associations, not proven causes. A practice is shown only when the third of comparable SEs who do it most have results at least 15% better than the third who do it least. ${none.length ? `Also checked, with no clear difference this period: ${none.map((a) => esc(a.p.t.charAt(0).toLowerCase() + a.p.t.slice(1))).join(', ')}.` : ''} ${P.illus()}</span></div>`
      : P.empty('No clear patterns in this selection', 'Try a longer period or a wider geography · small groups don’t show reliable differences.', 'search');
    return pcard({ t: 'What’s working', sub: `Practices linked with stronger results · ${esc(pr.label)} · ${ses.length} SEs`, cls: 'pi-patc', body });
  }
  P.A.tmPiMore = () => { PI().more = PI().more ? 0 : 1; };

  P.drawers.tmPat = (m) => {
    fresh(); const ses = PISES || P.ses();
    const a = patterns(ses).find((x) => x.p.k === m.k); if (!a) return { title: 'Pattern not found', body: '' };
    const p = a.p; const pr = per();
    if (!a.ok) return { title: esc(p.t), body: P.empty('This pattern no longer shows a clear difference', 'The selection or period changed.', 'search') };
    const sel = patSel(a); const selSet = new Set(sel); const sent = D.tmSent['pat:' + p.k] || new Set(); const sentN = a.ben.filter((r) => sent.has(r.s.id)).length;
    const seeded = !p.real;
    const tdiff = a.ctx.tLo ? a.ctx.tHi / a.ctx.tLo : 1; const bdiff = a.ctx.bLo ? a.ctx.bHi / a.ctx.bLo : 1;
    const caveat = tdiff >= 1.4 ? `The stronger group has been in the role longer (${a.ctx.tHi} vs ${a.ctx.tLo} months), so experience may explain part of the difference.` : tdiff <= 0.7 ? `The stronger group is newer to the role (${a.ctx.tHi} vs ${a.ctx.tLo} months), so tenure doesn’t explain the difference.` : 'Both groups have similar tenure, so experience alone doesn’t explain the difference.';
    const caveat2 = bdiff >= 1.25 || bdiff <= 0.8 ? ` Customer books differ in size (${Math.round(a.ctx.bHi)} vs ${Math.round(a.ctx.bLo)} customers).` : ` Customer books are similar in size (${Math.round(a.ctx.bHi)} vs ${Math.round(a.ctx.bLo)} customers).`;
    const exMechs = p.oppT ? mechsOf(a.ben.map((r) => r.s)).filter((x) => x.opp === p.oppT).sort((x, y) => y.oppValue - x.oppValue).slice(0, 5) : [];
    const kv = (l, v, s) => `<div><span>${l}</span><b class="num">${v}</b>${s ? `<i>${s}</i>` : ''}</div>`;
    const who = (r, chk) => `<div class="li pi-li">${chk ? `<input type="checkbox" data-ch="tmPiSel" data-k="${p.k}" data-id="${r.s.id}" ${selSet.has(r.s.id) ? 'checked' : ''} aria-label="Include ${esc(r.s.name)}">` : ''}
      ${P.av(r.s.name, r.s.photo, 'sm')}<div class="lm"><div class="lt"><a href="${P.L.se(r.s.id)}">${esc(r.s.name)}</a>${P.bandB(r.s.band)}${chk && sent.has(r.s.id) ? P.badge('Sent', 'info') : ''}</div>
      <div class="ls">${esc(P.storeName(r.s.store))} · ${tenL(r.s)} · ${P.num(r.opp)} ${esc(p.oppL)}</div></div>
      <div class="pi-li-v"><b class="num">${oFmt(p, r.o)}</b><span>${esc(p.ol.charAt(0).toLowerCase() + p.ol.slice(1))} · practice ${P.pct(r.b)}</span></div></div>`;
    const ids = sel.join(',');
    const body = `
      <div class="sec-t">Observation</div>
      <p class="pi-p">${esc(p.saw)} ${esc(p.bl)} is associated with ${esc(p.ol.toLowerCase())}; this doesn’t show that one causes the other.</p>
      <div class="sec-t">Evidence · ${esc(pr.label)} · ${a.el.length} comparable SEs</div>
      <div class="tm-kv8 pi-kv">${kv(esc(p.ol), oFmt(p, a.mHi) + ' vs ' + oFmt(p, a.mLo), 'Average · most vs least practice (thirds of ' + a.hi.length + ')')}${kv(esc(p.bl), P.pct(a.bHi) + ' vs ' + P.pct(a.bLo), seeded ? 'Sample signal' : 'From visit records')}${kv('Difference', pts(a.mHi - a.mLo), 'Between the two groups')}${kv('Team average', oFmt(p, P.sum(a.el, (r) => r.o) / a.el.length), esc(a.el.length + ' comparable SEs'))}</div>
      <ul class="tm-ev mt8"><li>Compared SEs with at least ${typeof p.minOpp === 'function' ? p.minOpp() : p.minOpp} ${esc(p.oppL)}, so everyone had the same kind of opportunity.</li>
        <li>Period: ${esc(pr.label)}${p.k === 'rep' ? ' · repeat cycle from the current customer book' : ''}${p.k === 'cov' ? ' · visit coverage from the last 3 days of visits' : ''}.</li>
        ${seeded ? `<li>${esc(p.bl)} is sample data until the SE app records it ${P.illus()}.</li>` : ''}</ul>
      <div class="sec-t">Context</div>
      <p class="pi-p">${caveat}${caveat2} Stronger group spans ${a.ctx.sHi} store${a.ctx.sHi > 1 ? 's' : ''}; median monthly GMV target ${P.inr(a.ctx.tgHi)} vs ${P.inr(a.ctx.tgLo)}.</p>
      <div class="sec-t">SEs demonstrating the practice · ${a.demo.length}</div>
      <div class="list">${a.demo.slice(0, 6).map((r) => who(r)).join('')}</div>${a.demo.length > 6 ? `<a class="small" href="${seList(a.demo.map((r) => r.s), p.t + ' · showing the practice')}">View all ${a.demo.length}</a>` : ''}
      <div class="sec-t">SEs who may benefit · ${a.ben.length}</div>
      <p class="pi-p muted small">At least the median ${P.num(Math.round(a.mOpp))} ${esc(p.oppL)}, in the third who practise this least, and results below the team median. Untick anyone you don’t want to include.</p>
      ${a.ben.length ? `<label class="row small gap8 mb8"><input type="checkbox" data-ch="tmPiAll" data-k="${p.k}" ${sel.length === a.ben.length ? 'checked' : ''}> Select all ${a.ben.length}</label>
        <div class="list pi-ben">${a.ben.map((r) => who(r, 1)).join('')}</div>` : '<p class="pi-p muted">No other SEs have comparable opportunities and a lower practice rate.</p>'}
      ${exMechs.length ? `<div class="sec-t">Example customers waiting</div><div class="list">${exMechs.map((x) => `<a class="li click" href="${P.L.mech(x.id)}" style="color:inherit;text-decoration:none"><div class="lm"><div class="lt"><span>${esc(x.name)}</span></div><div class="ls">${esc(D.seById[x.se].name)} · est. ${P.inr(x.oppValue)} potential, not sales</div></div></a>`).join('')}</div>` : ''}
      <div class="sec-t">Suggested action</div>
      <div class="pi-sug"><b>${a.ben.length} SEs have ${esc(p.gap)}.</b><span>Share the practice with the selected SEs and review their beat plans. Replies and completion are tracked in the Action Centre.</span>${sentN ? `<span class="pi-sent">${sm('check')}Instruction sent to ${sentN} · <a href="#/actions?tab=nudges">View in Action Centre</a></span>` : ''}</div>`;
    const foot = `<a class="btn" href="${seList(a.ben.map((r) => r.s), p.t + ' · may benefit')}">View ${a.ben.length} SEs</a>
      <button class="btn" data-act="drawer" data-n="tmBeats" data-ids="${ids}" ${sel.length ? '' : 'disabled'}>Review beat plans</button><span class="sp"></span>
      <button class="btn primary" data-act="modal" data-n="tmInstr" data-k="pat:${p.k}" data-ids="${ids}" ${sel.length ? '' : 'disabled'}>${P.ic('send')}Prepare nudge · ${sel.length}</button>`;
    return { title: esc(p.t), sub: `${esc(pr.label)} · ${esc(P.scopeLabel())} · association, not cause`, wide: true, body, foot };
  };
  P.C.tmPiSel = (v, el) => { const k = el.dataset.k, id = el.dataset.id; const ex = new Set(PI().ex[k] || []); if (v) ex.delete(id); else ex.add(id); PI().ex[k] = [...ex]; };
  P.C.tmPiAll = (v, el) => { const k = el.dataset.k; if (v) { PI().ex[k] = []; return; } const a = (PATC || []).find((x) => x.p.k === k); PI().ex[k] = a ? a.ben.map((r) => r.s.id) : []; };

  /* 4 · Trend · one chart, metric + period selectable. Last point is the current period to date; earlier points are sample history. */
  const TM = {
    ach: { l: 'Team target achievement', f: (g) => g.gmv / Math.max(1, g.tgt), fmt: (v) => P.pct(v), rat: 1, lb: ['ach', 'needs'] },
    meet: { l: 'SEs meeting target', f: (g) => g.meet, fmt: (v) => P.num(Math.round(v)), lb: ['ach', 'top'] },
    acq: { l: 'New customers', f: (g) => g.newc, fmt: (v) => P.num(Math.round(v)), lb: ['newc', 'needs'] },
    react: { l: 'Reactivation', f: (g) => g.react, fmt: (v) => P.num(Math.round(v)), lb: ['react', 'needs'] },
    partnr: { l: 'Partnr sales', f: (g) => g.partnr, fmt: (v) => P.inr(v, { k: 1 }), lb: ['partnr', 'needs'] },
    vprod: { l: 'Visit productivity', f: (g) => g.orders / Math.max(1, g.visitsC), fmt: (v) => v.toFixed(2) + ' / visit', rat: 1, lb: ['conv', 'needs'] },
    rep: { l: 'Repeat orders', f: (g) => g.rep, fmt: (v) => P.num(Math.round(v)), lb: ['repeat', 'needs'] },
  };
  // bar view: achieved (and target where one exists) in the metric's own units
  const TB = { ach: { a: 'gmv', t: 'tgt', l: 'Retail GMV', fmt: (v) => P.inr(v, { k: 1 }) }, partnr: { a: 'partnr', t: 'ptgt', l: 'Partnr GMV', fmt: (v) => P.inr(v, { k: 1 }) } };
  const TMK = ['gmv', 'tgt', 'partnr', 'ptgt', 'orders', 'newc', 'react', 'firstTime', 'visitsC'];
  function series(ses, tp) {
    const wk = tp !== 'month'; const n = wk ? 8 : 6;
    const labels = wk ? Array.from({ length: n }, (_, i) => 'W' + (D.week.no - n + 1 + i)) : Array.from({ length: n }, (_, i) => new Date(2026, 10 - n + 1 + i, 1).toLocaleDateString('en-IN', { month: 'short' }));
    const full = wk ? 6 : D.monthDays; const prevK = wk ? 'lweek' : 'lm'; const curK = wk ? 'week' : 'mtd'; const prevScale = wk ? full / dOf('lweek') : 1;
    const groups = labels.map((l, i) => {
      const g = { meet: 0, rep: 0 }; TMK.forEach((k) => { g[k] = 0; });
      ses.forEach((s) => {
        const v = {};
        if (i === n - 1) TMK.forEach((k) => { v[k] = P.pv(s, k, curK); });
        else {
          const w = i === n - 2 ? 1 : 0.9 + 0.18 * D.seeded(s.id + ':tr:' + tp + i)() + 0.04 * Math.sin(i * 1.7);
          TMK.forEach((k) => { v[k] = k === 'tgt' || k === 'ptgt' ? (k === 'tgt' ? s.target.gmv : s.target.partnr) / (wk ? D.monthDays / full : 1) : P.pv(s, k, prevK) * prevScale * (k === 'visitsC' ? 1 : w); });
        }
        TMK.forEach((k) => { g[k] += v[k]; });
        if (v.tgt && v.gmv / v.tgt >= 1) g.meet++;
        g.rep += Math.max(0, v.orders - v.firstTime - v.react);
      });
      return g;
    });
    return { labels, groups, wk };
  }
  function trendCard(ses) {
    const pi = PI(); const mk = TM[pi.tm] ? pi.tm : 'ach'; const m = TM[mk]; const tp = pi.tp === 'month' ? 'month' : 'week';
    const S = series(ses, tp); const v = S.groups.map(m.f); const n = v.length;
    const curL = S.labels[n - 1] + (S.wk ? ' (to date)' : ' (MTD)'); const lastL = S.labels[n - 2], prevL = S.labels[n - 3];
    const dl = v[n - 2] - v[n - 3]; const rel = m.rat ? dl : v[n - 3] ? dl / v[n - 3] : null;
    // bars in the Command Centre style: target hatched, achieved soft blue, the period in progress navy
    const NAVY = '#163a7f', SOFT = '#8fb0e8'; const tb = TB[mk]; const unit = S.wk ? 'week' : 'month';
    const labs = S.labels.map((l, i) => (i === n - 1 ? l + '*' : l)); const navy = (i) => (i === n - 1 ? NAVY : SOFT);
    const chart = tb
      ? P.ch.bars({ labels: labs, w: 760, h: 230, fmt: tb.fmt, series: [{ l: 'Target', v: S.groups.map((g) => g[tb.t]), hatch: true }, { l: 'Achieved', v: S.groups.map((g) => g[tb.a]), c: navy }] })
        + `<div class="pi-pct" style="--n:${n}">${S.groups.map((g, i) => { const r = g[tb.a] / Math.max(1, g[tb.t]); return `<span class="${r >= 1 ? 'up' : r < 0.9 ? 'dn' : ''}" title="${esc(S.labels[i])}: ${esc(tb.fmt(g[tb.a]))} of ${esc(tb.fmt(g[tb.t]))}${i === n - 1 ? ' target to date' : ' target'}">${P.pct(r)}</span>`; }).join('')}</div>`
      : P.ch.bars({ labels: labs, w: 760, h: 230, fmt: m.fmt, series: [{ l: m.l, v, c: navy }] });
    const lgI = (c, l, h) => `<span><i class="${h ? 'cc-hatch' : ''}" style="${h ? '' : 'background:' + c}"></i>${esc(l)}</span>`;
    const legend = `<div class="pi-tlg">${tb ? lgI('', `${tb.l} target`, 1) + lgI(SOFT, `${tb.l} achieved`) : lgI(SOFT, m.l)}${lgI(NAVY, `This ${unit} (to date)`)}${tb ? '<span class="muted">% of target under each ' + unit + '</span>' : ''}</div>`;
    const partial = m.rat ? '' : ` Counts for ${esc(curL)} are partial.`;
    const body = `<div class="pi-tsum"><div><span>Latest full ${S.wk ? 'week' : 'month'} · ${esc(lastL)}</span><b class="num">${m.fmt(v[n - 2])}</b><i class="tm-pp ${dCls(rel)}">${m.rat ? (mk === 'ach' ? pts(dl) : (dl >= 0 ? '▲ ' : '▼ ') + m.fmt(Math.abs(dl))) : rel == null ? '—' : (rel >= 0 ? '▲ ' : '▼ ') + Math.abs(rel * 100).toFixed(1) + '%'} vs ${esc(prevL)}</i></div>
        <div><span>${esc(curL)}</span><b class="num">${m.fmt(v[n - 1])}</b><i>${S.wk ? 'Week' : 'Month'} in progress</i></div></div>
      ${legend}${chart}
      <div class="note mt8">* ${esc(curL)}. Earlier ${S.wk ? 'weeks' : 'months'} before ${esc(lastL)} are sample history ${P.illus()}.${partial} Covers the ${ses.length} SEs in the current filters.</div>`;
    const acts = `${ddF('tmpt', '', Object.entries(TM).map(([k, x]) => [k, x.l]), mk, 'tmPiTm')}${P.pills([['week', 'Weekly · 8 wks'], ['month', 'Monthly · 6 mo']], tp, (id) => `data-act="tmPiTp" data-v="${id}"`)}`;
    return pcard({ t: 'Performance trend', sub: (tb ? `${esc(tb.l)} achieved vs target` : esc(m.l)) + ' · ' + (S.wk ? 'by week' : 'by month'), acts, cls: 'pi-trend', body });
  }
  P.C.tmPiTm = (v) => { PI().tm = v; };
  P.A.tmPiTp = (d) => { PI().tp = d.v; };

  let PISES = null;
  /* ================= Performance insights v2 (16 Nov 2026 brief) =================
     Order: 1 Snapshot (3 people KPIs) → 2 Team performance trend → 3 Team GMV trend + 4 Target vs achievement → 5 Team effectiveness → 6 SE leaderboard.
     Charts reuse the Command Centre chart frame (P.ch.frame + P.ch.smooth + P.ch.tipRow, the same build as the Command Centre's lineDay chart)
     and its card classes (.cc5, .c5-kpi, .c5-h, .cc-kst, .cc-lg, .c5-ai-foot, .c5-lb). Period totals come from each SE's period record (P.pv),
     so they match every other number on the dashboard; order records only give the shape inside the period · each SE's orders are scaled
     to that SE's own period total, the way the Command Centre scales order samples to the KPI totals. */
  const piMin = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
  const piHH = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const piMeasured = (s) => s.band !== 'new' && sv(s, 'tgt') > 0 && !offDuty(s); // same rule as the overview's "Behind expected pace"
  const piPace = (s, k) => { const t = P.pv(s, 'tgt', k); return t > 0 ? P.pv(s, 'gmv', k) / t : null; };
  // A comparison key is usable for SE-level judgements only when it holds its own SE-level values (not a fixed copy of the current period)
  const piIndep = (m) => { const pr = per(); const r = D.ses.map((s) => { const a = P.pv(s, m, pr.cur); return a ? P.pv(s, m, pr.cmp) / a : null; }).filter((v) => v != null && isFinite(v)); return r.length >= 2 && Math.max(...r) - Math.min(...r) > 1e-6; };
  // Buckets for the selected period: hourly for a day, daily otherwise. ex = cumulative expected, in days of target.
  function piBuckets() {
    const pr = per(); const key = pr.cur; const now = D.nowMin; const dom = D.now.getDate(); const prevLen = new Date(D.now.getFullYear(), D.now.getMonth(), 0).getDate();
    const dayD = (d) => new Date(D.now.getTime() - d * 864e5); const dayL = (d) => dayD(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' });
    const out = { key, list: [], hourly: key === 'today' || key === 'yday', shift: { today: 7, yday: 7, l7: 7, week: 7, mtd: prevLen }[key] };
    if (out.hourly) {
      const sl = D.slots; const S = (t) => sl.labels.reduce((a, l, i) => a + sl.share[i] * Math.max(0, Math.min(1, (t - piMin(l)) / 30)), 0);
      const d = key === 'today' ? 0 : 1; const sNow = Math.max(1e-6, S(now));
      for (let h = 10; h < 20; h++) {
        const a = h * 60, e = a + 60; const fut = d === 0 && a >= now; const c = d === 0 && !fut ? Math.min(e, now) : e;
        const ex = d === 1 ? S(e) : fut ? D.dayProgress + (1 - D.dayProgress) * (S(e) - sNow) / Math.max(1e-6, 1 - sNow) : D.dayProgress * S(c) / sNow;
        out.list.push({ d, a: h === 10 ? 0 : a, b: h === 19 || (d === 0 && c === now) ? (d === 0 ? now + 1 : 1440) : e, fut, ex,
          ls: piHH(a), le: d === 0 && c === now ? piHH(now) : piHH(e), tl: d === 0 && c === now ? `Now · ${piHH(now)}` : `By ${piHH(e)}`, span: `${piHH(a)}–${piHH(c)}${d === 0 && c === now ? ' (so far)' : ''}` });
      }
    } else {
      let ds = [], fut = [];
      if (key === 'l7') ds = [6, 5, 4, 3, 2, 1, 0];
      else if (key === 'week') { for (let d = D.week.day - 1; d >= 0; d--) ds.push(d); for (let i = D.week.day; i < P.wk().len; i++) fut.push(-(i - D.week.day + 1)); }
      else if (key === 'lm') { for (let d = dom + prevLen - 1; d >= dom; d--) ds.push(d); out.shift = null; }
      else { for (let d = dom - 1; d >= 0; d--) ds.push(d); const last = new Date(D.now.getFullYear(), D.now.getMonth() + 1, 0).getDate(); for (let i = dom + 1; i <= last; i++) fut.push(dom - i); }
      const wOf = (d) => (key === 'l7' || key === 'week' ? 1 : dayD(d).getDay() === 0 ? 0 : 1) * (d === 0 && key !== 'l7' ? D.dayProgress : 1);
      const ws = ds.map(wOf); const tot = ws.reduce((x, y) => x + y, 0) || 1; const sc = dOf(key) / tot; let c = 0;
      ds.forEach((d, i) => { c += ws[i] * sc; out.list.push({ d, a: 0, b: d === 0 ? now + 1 : 1440, ex: c, ls: dayL(d), le: dayL(d), tl: d === 0 ? `${dayL(d)} · so far` : dayL(d), span: d === 0 ? `${dayL(d)} (so far)` : dayL(d) }); });
      if (fut.length) {
        const full = key === 'week' ? P.wk().len : D.monthDays; const fw = fut.map((d) => (key === 'week' ? 1 : dayD(d).getDay() === 0 ? 0 : 1)); const ft = fw.reduce((x, y) => x + y, 0) || 1; const base = c; let fc = 0;
        fut.forEach((d, i) => { fc += fw[i]; out.list.push({ d, fut: true, ex: base + (full - base) * fc / ft, ls: dayL(d), le: dayL(d), tl: dayL(d), span: dayL(d) }); });
      }
    }
    out.act = out.list.filter((b) => !b.fut); out.exNow = out.act.length ? out.act[out.act.length - 1].ex : 0; out.exEnd = out.list.length ? out.list[out.list.length - 1].ex : 0;
    return out;
  }
  let PIE = null, PIEK = '';
  function piEng(ses) {
    const key = P.S.f.period + '|' + ses.map((s) => s.id).join(',') + '|' + D.orders.length;
    if (PIE && PIEK === key) return PIE;
    const pr = per(); const B = piBuckets(); const act = B.act; const n = act.length;
    const slot = (o, sh) => { if (!live(o)) return -1; const m = piMin(o.time); for (let i = 0; i < n; i++) { const b = act[i]; if (o.daysAgo === b.d + sh && m >= b.a && m < b.b) return i; } return -1; };
    // cumulative values per bucket, scaled so the last bucket equals the SE's own period total
    const cum = (s, sh, tot, f) => { const raw = new Array(n).fill(0); ordBySe(s.id).forEach((o) => { const i = slot(o, sh); if (i >= 0) raw[i] += f(o) || 0; }); const rt = raw.reduce((x, y) => x + y, 0); let c = 0;
      return raw.map((v, i) => { c += rt > 0 ? v / rt : (act[i].ex - (i ? act[i - 1].ex : 0)) / Math.max(1e-6, B.exNow); return tot * c; }); };
    const cmpOK = B.shift != null && piIndep('gmv'); const hasCmp = B.shift != null;
    const rows = ses.map((s) => {
      const g = cum(s, 0, sv(s, 'gmv'), (o) => o.amount), pg = cum(s, 0, sv(s, 'partnr'), (o) => o.partnr);
      const x = act.map((b) => sv(s, 'tgt') * b.ex / Math.max(1e-6, B.exNow));
      const gC = hasCmp ? cum(s, B.shift, P.pv(s, 'gmv', pr.cmp), (o) => o.amount) : null, pgC = hasCmp ? cum(s, B.shift, P.pv(s, 'partnr', pr.cmp), (o) => o.partnr) : null;
      const xC = hasCmp ? act.map((b) => P.pv(s, 'tgt', pr.cmp) * b.ex / Math.max(1e-6, B.exNow)) : null;
      return { s, m: piMeasured(s), g, pg, x, gC, pgC, xC, pace: piPace(s, pr.cur), paceC: cmpOK ? piPace(s, pr.cmp) : null, dT: s.target.gmv / D.monthDays };
    });
    const msr = rows.filter((r) => r.m);
    const on = (r, i) => r.g[i] >= r.x[i] - 0.5; const onC = (r, i) => r.xC[i] > 0 && r.gC[i] >= r.xC[i] - 0.5;
    const zero = (i) => act[i].ex <= 1e-9; // nothing expected yet (e.g. the month starts on a Sunday): no pace to judge
    const share = act.map((_, i) => (msr.length && !zero(i) ? msr.filter((r) => on(r, i)).length / msr.length : null));
    const msrC = cmpOK ? msr.filter((r) => r.xC && r.xC[n - 1] > 0) : [];
    const shareC = cmpOK && msrC.length ? act.map((_, i) => (zero(i) ? null : msrC.filter((r) => onC(r, i)).length / msrC.length)) : null;
    const inc = (arr, i) => arr[i] - (i ? arr[i - 1] : 0);
    const gmvB = act.map((_, i) => P.sum(rows, (r) => inc(r.g, i))), pgB = act.map((_, i) => P.sum(rows, (r) => inc(r.pg, i)));
    const gmvBC = hasCmp ? act.map((_, i) => P.sum(rows, (r) => inc(r.gC, i))) : null, pgBC = hasCmp ? act.map((_, i) => P.sum(rows, (r) => inc(r.pgC, i))) : null;
    const A = act.map((_, i) => P.sum(rows, (r) => r.g[i])); const X = B.list.map((b, i) => (i < n ? P.sum(rows, (r) => r.x[i]) : P.sum(rows, (r) => r.dT * b.ex)));
    PIE = { pr, B, act, n, rows, msr, share, shareC, cmpOK, hasCmp, gmvB, pgB, gmvBC, pgBC, A, X, full: P.sum(rows, (r) => r.dT * B.exEnd), on };
    PIEK = key; return PIE;
  }
  const piIds = (xs) => xs.map((r) => (r.s ? r.s.id : r.id)).join(',');
  const piDr = (xs, t) => `data-act="drawer" data-n="tmInsList" data-ids="${esc(piIds(xs))}" data-t="${esc(t)}"`;
  const piAI = (html, xs, t, lab) => `<div class="c5-ai c5-ai-foot pi2-ai pi3-ai"><span class="pi3-ic">${ic5('sparkle', 14)}</span><span class="pi3-t">${html}</span>${xs && xs.length ? `<span class="pi3-r"><span class="pi3-fp">${xs.slice(0, 4).map((s) => P.av(s.name, s.photo, 'sm')).join('')}${xs.length > 4 ? `<em>+${xs.length - 4}</em>` : ''}</span><button type="button" class="linkbtn pi3-cta" ${piDr(xs, t)}>${esc(lab || 'Review SEs')}${ic5('right', 13)}</button></span>` : ''}</div>`; // 17 Nov user: insights read at a glance: who (faces), what, one tertiary action
  const piPts = (d) => (Math.round(Math.abs(d) * 100) === 0 ? 'No change' : `${d >= 0 ? '▲' : '▼'} ${Math.abs(Math.round(d * 100))}%`);
  const piCmpS = () => per().cmpL.replace(/^vs /, '');
  const piHead = (t, sub, right) => `<div class="c5-h"><div class="c5-ht"><h3>${t}</h3>${sub ? `<div class="c5-sub">${sub}</div>` : ''}</div>${right ? `<div class="c5-r pi2-r">${right}</div>` : ''}</div>`;
  // Insight evidence (16 Nov user review: "very specific, useful and context related"): WHO / WHERE and the observed driver, from per-SE data.
  const piFirst = (s) => esc(s.name.split(' ')[0]);
  function piWhere(xs) {
    if (!xs.length) return ''; if (xs.length <= 3) return xs.map(piFirst).join(', ');
    const by = (f) => Object.entries(P.groupBy(xs, f)).sort((a, b) => b[1].length - a[1].length);
    const st = by((s) => s.store); const one = st[0][1].length / xs.length; const two = st.length > 1 ? (st[0][1].length + st[1][1].length) / xs.length : one;
    if (one >= 0.6) return `<b>${st[0][1].length}</b> at ${esc(short(st[0][0]))}`;
    if (st.length > 1 && st[1][1].length >= 2 && two >= 0.6) return `<b>${st[0][1].length + st[1][1].length}</b> at ${esc(short(st[0][0]))} and ${esc(short(st[1][0]))}`;
    const co = by((s) => s.cohort); if (co[0][0] !== 'None' && co[0][1].length / xs.length >= 0.6) return `<b>${co[0][1].length}</b> in the ${esc(co[0][0])} cohort`;
    if (st[0][1].length >= 3) return `incl. <b>${st[0][1].length}</b> at ${esc(short(st[0][0]))}`;
    if (co[0][0] !== 'None' && co[0][1].length / xs.length >= 0.45) return `<b>${co[0][1].length}</b> ${esc(co[0][0])} cohort`;
    return '';
  }
  // observed driver for a set of SEs: o.d = day (0 today, 1 yesterday) and o.cut = minute for "nothing logged after"
  function piWhy(xs, o = {}) {
    if (!xs.length) return ''; const min = xs.length <= 3 ? 1 : 2; const c = [];
    if (o.d === 0) { const ni = xs.filter((s) => s.att.status === 'nci' || s.att.status === 'absent'); c.push([ni.length, `<b>${ni.length}</b> SEs not checked in`]);
      if (o.cut != null) { const qa = xs.filter((s) => !ni.includes(s) && !intBySe(s.id).some((i) => i.day === 0 && piMin(i.time) >= o.cut)); c.push([qa.length, `<b>${qa.length}</b> SEs logged no visit or call after ${piHH(o.cut)}`]); } }
    else if (o.d === 1 && o.cut != null) { const qa = xs.filter((s) => !intBySe(s.id).some((i) => i.day === 1 && piMin(i.time) >= o.cut)); c.push([qa.length, `<b>${qa.length}</b> SEs logged no visit or call after ${piHH(o.cut)}`]); }
    const lv = xs.filter((s) => sv(s, 'visitsP') >= 3 && sv(s, 'visitsC') / sv(s, 'visitsP') < 0.6); c.push([lv.length, `<b>${lv.length}</b> SEs under 60% of planned visits`]);
    const cv = (s) => convOf(sv(s, 'orders'), sv(s, 'visitsC'), sv(s, 'calls')); const mC = med(D.ses.filter((s) => sv(s, 'visitsC') >= minV()).map(cv)) || 0;
    const lc = xs.filter((s) => sv(s, 'visitsC') >= minV() && cv(s) < 0.75 * mC); c.push([lc.length, `<b>${lc.length}</b> SEs visiting but converting under 75% of the team rate`]);
    const b = c.filter((x) => x[0] >= min).sort((a, b2) => b2[0] - a[0]); return b.length ? b[0][1] : '';
  }
  let PIG = 0;
  // Series colours (design-system §1.4 + §6.40): navy = this period, teal = comparison, grey-blue dashed = expected. No purple in graphs.
  const PIC = { main: '#163a7f', cmp: '#8a96b3', exp: '#8a96b3', /* 16 Nov comment: every secondary line (comparison or expected) is the same dashed grey-blue */ up: '#5cb88e', dn: '#e07a72' };
  // Line chart on the shared chart frame (P.ch.frame + P.ch.smooth), restyled to the user's graph references (16 Nov):
  // soft vertical gradient area under the main series, hollow ring markers, comparison as a thinner teal line with small dots,
  // expected as a dashed grey-blue line, faint dashed grid, small muted labels (x uppercase), dotted crosshair + white tooltip card,
  // all inside a softly rounded plot panel. One hover column per point; a column can open the tmInsList drawer.
  function piLine(labels, series, o = {}) {
    const w = 640, h = o.h || 220, pr = 14, pt = 16, pb = 26, n = labels.length; const id = 'pi2g' + (++PIG);
    const vals = series.flatMap((s) => s.v.filter((x) => x != null && isFinite(x)));
    const nice = (v) => { const e = Math.pow(10, Math.floor(Math.log10(v))); const m = v / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e; };
    const top = o.max || nice(Math.max(1, ...vals)); const fy = o.fy || ((v) => P.num(v));
    // 17 Nov comment: the y-axis gutter grows with the longest label (e.g. ₹2.50 Cr) so labels never spill out of the card when the chart is narrow
    const pl = Math.max(46, Math.round(Math.max(...[0, 1, 2, 3, 4].map((i) => String(fy(top * i / 4)).length)) * 8.5 + 24));
    const X = (i) => pl + (n === 1 ? (w - pl - pr) / 2 : (w - pl - pr) * i / (n - 1)); const Y = (v) => pt + (h - pt - pb) * (1 - v / top);
    let g = ''; const L = [];
    for (let i = 0; i <= 4; i++) { const v = top * i / 4; g += `<line x1="${pl}" x2="${w - pr}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="gl${i ? '' : ' base'}"/>`; L.push({ x: pl - 10, y: Y(v), t: esc(fy(v)), k: 'ay' }); }
    const every = Math.max(1, Math.ceil(n / (o.maxL || 7)));
    labels.forEach((l, i) => { if (i === n - 1 || (i % every === 0 && n - 1 - i >= Math.max(1, every))) L.push({ x: X(i), y: h - 2, t: esc(l), k: 'ax' + (n > 1 && i === n - 1 ? ' pi2-axn' : n > 1 && i === 0 ? ' pi2-ax0' : '') }); });
    const lines = series.map((s, si) => { const pts = s.v.map((v, i) => (v == null || !isFinite(v) ? null : [X(i), Y(v), i])).filter(Boolean); if (!pts.length) return '';
      const d = pts.length === 1 ? `M${(pts[0][0] - 3).toFixed(1)} ${pts[0][1].toFixed(1)} L${(pts[0][0] + 3).toFixed(1)} ${pts[0][1].toFixed(1)}` : P.ch.smooth(pts.map((p) => [p[0], p[1]]));
      // markers are HTML so they stay round while the SVG stretches to the card width
      if (s.mk === 'last') { const p = pts[pts.length - 1]; if (p) L.push({ x: p[0], y: p[1], t: `<i style="--c:${s.c}"></i>`, k: 'pi2-mk dot tf-last' }); } /* 23 Dec Figma: only today's point is marked */
      else if (s.mk) pts.forEach((p) => { const tone = (o.tones || {})[p[2]]; if (s.mk === 'ring' || tone) L.push({ x: p[0], y: p[1], t: `<i style="--c:${tone ? PIC[tone] : s.c}"></i>`, k: 'pi2-mk ' + (s.mk === 'ring' || tone ? 'ring' : 'dot') + (tone ? ' big' : '') }); else L.push({ x: p[0], y: p[1], t: `<i style="--c:${s.c}"></i>`, k: 'pi2-mk dot' }); });
      return `${s.area && pts.length > 1 ? `<defs><linearGradient id="${id}${si}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${s.c}" stop-opacity=".2"/><stop offset="1" stop-color="${s.c}" stop-opacity="0"/></linearGradient></defs><path d="${d} L${pts[pts.length - 1][0].toFixed(1)} ${Y(0).toFixed(1)} L${pts[0][0].toFixed(1)} ${Y(0).toFixed(1)} Z" fill="url(#${id}${si})"/>` : ''}<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${s.w || (s.dash ? 1.5 : 2)}" ${s.dash ? 'stroke-dasharray="5 5"' : ''} stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`; }).join('');
    let nx = ''; if (o.now != null && o.now < n - 1) { nx = `<line x1="${X(o.now).toFixed(1)}" x2="${X(o.now).toFixed(1)}" y1="${pt}" y2="${h - pb}" stroke="#163a7f" stroke-width="1" stroke-dasharray="2 3" opacity=".45" vector-effect="non-scaling-stroke"/>`; L.push({ x: X(o.now), y: pt - 4, t: 'NOW', k: 'now pi2-now' }); }
    const step = n > 1 ? (w - pl - pr) / (n - 1) : w - pl - pr;
    const cols = labels.map((l, i) => ({ x0: Math.max(pl, X(i) - step / 2), w: Math.min(step, w - pr - Math.max(pl, X(i) - step / 2)), cx: X(i), tip: o.tip(i) }));
    let k = 0; const html = P.ch.frame(w, h, g + lines + nx, L, cols, 'vz-line pi2-vz').replace(/<span class="vz-col"/g, (m) => { const a = o.click ? o.click(k) : ''; k++; return a ? `<span class="vz-col pi2-clk" ${a}` : m; });
    return `<div class="pi2-plot" role="img" aria-label="${esc(o.aria || '')}">${html}</div>`;
  }
  // tooltip row for the white tooltip card: swatch · label · value in the series colour
  const piTr = (c, l, v, dash) => `<span class="vt-r"><i class="${dash ? 'dash' : ''}" style="--c:${c}"></i>${esc(l)}<b style="color:${c === PIC.exp ? '#4a5a80' : c}">${v}</b></span>`;
  const piTn = (t) => `<span class="vt-r pi2-tipc"><i></i>${esc(t)}<b></b></span>`;
  // legend, top-right: [colour, label, kind] kind = 'line' (solid sample) · 'dash' (dashed sample) · 'dot'
  const piLg = (items) => `<div class="pi2-lg2">${items.filter(Boolean).map(([c, l, kd]) => `<span><i class="${kd || 'line'}" style="--c:${c}"></i>${esc(l)}</span>`).join('')}</div>`;
  // chart header (reference "Total Revenue"): title + sub left, legend / control right, then hero number + coloured delta line
  const piHead2 = (t, sub, right, hero, dl) => `<div class="pi2-ch"><div class="pi2-cht"><h3>${t}</h3>${sub ? `<div class="c5-sub">${sub}</div>` : ''}</div>${right ? `<div class="pi2-chr">${right}</div>` : ''}</div>${hero != null ? `<div class="pi2-hero2"><b class="num">${hero}</b>${dl || ''}</div>` : ''}`;
  const piDl = (d, txt, tail) => `<span class="pi2-dl ${d == null ? '' : d > 0.0005 ? 'pos' : d < -0.0005 ? 'neg' : ''}">${txt}</span>${tail ? `<span class="pi2-dlt">${tail}</span>` : ''}`;
  const piSeg = (items, cur, act) => `<div class="pi2-seg" role="tablist">${items.map(([v, l]) => `<button type="button" role="tab" aria-selected="${v === cur}" class="${v === cur ? 'on' : ''}" data-act="${act}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;

  /* 1 · Team performance snapshot: three people KPIs, each opens the SEs behind the number */
  function piSnap(E) {
    const pr = E.pr; const msr = E.msr; const N = msr.length; const nm = E.rows.length - N; const cmpS = piCmpS();
    const onT = msr.filter((r) => r.pace >= 1), onTC = E.cmpOK ? msr.filter((r) => r.paceC != null && r.paceC >= 1) : null;
    const imp = E.cmpOK ? msr.filter((r) => r.paceC != null && r.pace - r.paceC >= 0.05) : null, dec = E.cmpOK ? msr.filter((r) => r.paceC != null && r.paceC - r.pace >= 0.05) : null;
    const cons = E.cmpOK ? msr.filter((r) => r.pace < 1 && r.paceC != null && r.paceC < 1).sort((a, b) => a.pace - b.pace) : null;
    const noHist = `Not enough history: ${esc(pr.label.toLowerCase())} has no separate SE-level record for ${esc(cmpS)} in this data`;
    const cnt = (a, b) => { if (b == null) return ''; const d = a - b; return `<span class="c5-chip ${d > 0 ? 'up' : d < 0 ? 'dn' : ''}" title="${esc(`${b} SEs ${pr.cmpL}`)}">${d > 0 ? '▲ ' : d < 0 ? '▼ ' : ''}${Math.abs(d)} SE${Math.abs(d) === 1 ? '' : 's'}</span>`; };
    // status at a glance (17 Nov comment): each card is tinted green / amber / red with a matching number, bar and a one-word pill
    const STL = { good: 'Good', warn: 'Watch', bad: 'Act now' }, STC = { good: '#5cb88e', warn: '#e9a23b', bad: '#e07a72' };
    const card = (o) => `<div class="cc5 c5-kpi pi2-k ${o.st ? 'pi2-st-' + o.st : ''} ${o.ids && o.ids.length ? 'clk' : ''}" ${o.ids && o.ids.length ? `role="button" tabindex="0" ${piDr(o.ids, o.dt)}` : ''} title="${esc(o.t)}"><div class="c5-kh"><span>${o.l}${o.st ? `<em class="pi2-stp">${STL[o.st]}</em>` : ''}</span><span class="c5-ic">${ic5(o.icon, 16)}</span></div>
      <div class="c5-hero"><b class="num ${o.na ? 'muted' : ''}">${o.v}</b>${o.chip || ''}</div>${o.bar || ''}<div class="c5-pace pi2-kf"><span>${o.foot.join(' · ')}</span></div></div>`;
    const tk = (v, st) => (P.tickStrip ? (st ? P.tickStrip({ n: 36, title: P.pct(v), segs: [{ v: Math.max(0, v), c: STC[st], l: P.pct(v) }, { v: Math.max(0, 1 - v), h: 1 }] }) : P.tickStrip({ v, n: 36, title: P.pct(v) })) : '');
    if (!N) return `<div class="c5-row pi2-kpis">${card({ l: 'SEs on track', icon: 'check', v: '—', na: 1, foot: ['No SE with a target in this selection'], t: 'New SEs, SEs without a target and SEs off today are not measured.' })}</div>`;
    const gapB = cons ? P.sum(cons, (r) => Math.max(0, sv(r.s, 'tgt') - sv(r.s, 'gmv'))) : 0;
    const onR = onT.length / N, stOn = 'good'; // 17 Nov comment: the on-track group is always green · it counts the SEs doing well
    const stImp = imp ? 'warn' : null; // 17 Nov comment: orange · improvement is a trend to watch, not yet a result
    const csR = cons ? cons.length / N : 0, stCs = cons ? (cons.length ? 'bad' : 'good') : null; // anyone consistently behind needs action
    return `<div class="c5-row pi2-kpis">
      ${card({ l: 'SEs on track', icon: 'check', v: `${P.num(onT.length)}<small>/${P.num(N)}</small>`, chip: cnt(onT.length, onTC ? onTC.length : null), ids: onT, dt: `On track · ${pr.label}`, st: stOn, bar: tk(onT.length / N, stOn),
        foot: [`<b>${P.pct(onT.length / N)}</b> of ${P.num(N)} measured`], t: `On track = sales at or above the SE’s own target expected by now (${pr.label}). Measured: ${N} SEs; not measured: ${nm} (new SEs ramping up, no target, or on leave / week-off today).${onTC ? ` ${onTC.length} were on track ${pr.cmpL}.` : ''}` })}
      ${card({ l: 'SEs improving', icon: 'trendup', v: imp ? P.num(imp.length) : '—', na: !imp, ids: imp || [], st: stImp, dt: `Improving · ${pr.label} ${pr.cmpL}`,
        bar: imp ? (P.tickStrip ? P.tickStrip({ n: 36, segs: [{ v: imp.length, c: '#5cb88e', l: 'Improving' }, { v: N - imp.length - dec.length, h: 1, l: 'Steady' }, { v: dec.length, c: '#e07a72', l: 'Declining' }] }) : '') : '',
        foot: imp ? [`<b>${P.num(dec.length)}</b> declined`] : ['Not enough history'], t: imp ? `Improving = achievement vs expected pace up 5 pts or more ${pr.cmpL}. Declined = down 5 pts or more. ${N - imp.length - dec.length} steady.` : 'The comparison period has no separate SE-level values in the prototype data, so improvement can’t be measured for this period.' })}
      ${card({ l: 'Consistently behind', icon: 'trenddn', v: cons ? P.num(cons.length) : '—', na: !cons, ids: cons || [], dt: `Consistently behind · ${pr.label} and ${cmpS}`, st: stCs, bar: cons ? tk(cons.length / N, stCs) : '',
        foot: cons ? [`<b>${P.inr(gapB)}</b> short`] : ['Not enough history'], t: cons ? `Consistently behind = below expected pace in ${pr.label} and in the previous comparable period (${cmpS}). ${P.inr(gapB)} is their combined gap to expected sales so far.` : 'The comparison period has no separate SE-level values in the prototype data, so consecutive periods can’t be compared.' })}
    </div>`;
  }

  /* 2 · Team performance trend: share of measured SEs at or above expected pace at each point of the period */
  function piTrend(E) {
    const pr = E.pr; const n = E.n; const cmpS = piCmpS(); const T = 'SEs on expected pace over time';
    const S = E.share, C = E.shareC; const last = n ? S[n - 1] : null; const lastC = C ? C[n - 1] : null; const f0 = S.findIndex((v) => v != null);
    if (!E.msr.length || !n || last == null || f0 < 0) return `<section class="cc5 s6 pi2-trend">${piHead2(T)}${P.empty('Not enough data', 'No measured SEs, or no sales were expected yet in this period.', 'chart')}</section>`;
    const cntAt = (i) => E.msr.filter((r) => E.on(r, i)).length;
    const behindAt = (i) => E.msr.filter((r) => !E.on(r, i)).sort((a, b) => a.g[i] / Math.max(1, a.x[i]) - b.g[i] / Math.max(1, b.x[i]));
    const tones = {}; for (let i = f0 + 1; i < n; i++) { const d = S[i] - S[i - 1]; if (S[i - 1] != null && Math.abs(d) >= 0.1) tones[i] = d > 0 ? 'up' : 'dn'; }
    /* 23 Dec, Figma "Pace over time": blue line with a fading area, dashed comparison, only the last point marked, the last day says Today, no legend */
    const lbs = E.act.map((b) => b.le); if (lbs.length && /^(mtd|week|l7)$/.test(pr.cur || '')) lbs[lbs.length - 1] = 'Today'; void tones;
    const chart = piLine(lbs, [C ? { v: C.map((x) => (x == null ? null : x * 100)), c: '#6f8fd6', dash: 1, l: cmpS } : null, { v: S.map((x) => (x == null ? null : x * 100)), c: '#2450a3', area: 1, mk: 'last', l: 'On pace' }].filter(Boolean),
      { max: 100, fy: (v) => v + '%', h: 240, aria: 'Share of SEs meeting expected pace over the period',
        tip: (i) => (S[i] == null ? `<b class="vt-h">${esc(E.act[i].tl)}</b>${piTn('No sales expected yet (non-working day)')}` : `<b class="vt-h">${esc(E.act[i].tl)}</b>${piTr(PIC.main, 'On pace', `${P.pct(S[i])} · ${cntAt(i)} of ${E.msr.length}`)}${C && C[i] != null ? piTr(PIC.cmp, cmpS, P.pct(C[i])) : ''}${i > f0 ? piTr('#9aa7c2', 'Change', piPts(S[i] - S[i - 1])) : ''}${behindAt(i).length ? piTn(`Click to review ${behindAt(i).length} SEs behind`) : ''}`),
        click: (i) => (S[i] != null && behindAt(i).length ? piDr(behindAt(i), `Behind expected pace · ${E.act[i].tl} · ${pr.label}`) : '') });
    let ai = '';
    const cut = E.B.hourly ? E.act[f0].b : null; const day = E.B.hourly ? E.act[f0].d : null;
    if (n - f0 >= 2 && last - S[f0] <= -0.1) {
      const xs = E.msr.filter((r) => E.on(r, f0) && !E.on(r, n - 1)).map((r) => r.s); const wh = piWhere(xs), why = piWhy(xs, { d: day, cut });
      if (xs.length && (wh || why)) ai = piAI(`On pace <b>${P.pct(S[f0])} → ${P.pct(last)}</b> since ${esc(E.act[f0].le)} · <b>${xs.length}</b> slipped behind${wh ? ` (${wh})` : ''}${why ? ` · ${why}` : ''}`, xs, `Slipped behind since ${E.act[f0].le} · ${pr.label}`);
    } else if (lastC != null && last - lastC <= -0.1) {
      const xs = E.msr.filter((r) => r.paceC != null && r.paceC >= 1 && r.pace < 1).map((r) => r.s); const wh = piWhere(xs), why = piWhy(xs, { d: day });
      if (xs.length && (wh || why)) ai = piAI(`On pace <b>${P.pct(last)}</b> vs ${P.pct(lastC)} ${esc(pr.cmpL)} · <b>${xs.length}</b> on pace then are behind now${wh ? ` (${wh})` : ''}${why ? ` · ${why}` : ''}`, xs, `On pace ${pr.cmpL}, behind now`);
    }
    const dl = piTag(last >= 0.6 ? ['On track', 'ok'] : last >= 0.4 ? ['Below half the team', 'high'] : ['Behind', 'crit']) + (C ? piDl(last - lastC, piPts(last - lastC), esc(pr.cmpL)) : `<span class="pi2-dlt">${cntAt(n - 1)} / ${E.msr.length} SEs</span>`);
    return `<section class="cc5 s6 pi2-trend tf-trend">${piHead2(T, '', `<div class="pi2-hero2"><b class="num">${P.pct(last)}</b>${dl}</div>`)}${chart}${ai}</section>`; // 16 Nov user: legends below the graph
  }

  /* 3 · Team GMV trend: GMV per hour (day periods) or per day, with the comparison period in teal; Total / Partnr toggle */
  P.A.tmPi2Gm = (d) => { PI().gm2 = d.v; };
  function piGmv(E) {
    const pr = E.pr; const n = E.n; const cmpS = piCmpS(); const pm = PI().gm2 === 'partnr' ? 'partnr' : 'gmv';
    const tot = P.sum(E.rows, (r) => sv(r.s, 'gmv')), totC = E.hasCmp ? P.sum(E.rows, (r) => P.pv(r.s, 'gmv', pr.cmp)) : null;
    const par = P.sum(E.rows, (r) => sv(r.s, 'partnr')), parC = E.hasCmp ? P.sum(E.rows, (r) => P.pv(r.s, 'partnr', pr.cmp)) : null;
    const sh = tot ? par / tot : 0, shC = totC ? parC / totC : null;
    const isG = pm === 'gmv'; /* 18 Nov comment: keep the Total | Partnr switch */ const v = isG ? E.gmvB : E.pgB, vC = isG ? E.gmvBC : E.pgBC; const lab = isG ? 'Achieved' : 'Partnr GMV'; const NV = !!(P.R && P.R.q && P.R.q.nv === '1'); /* 18 Nov: My Team (new) only — Partnr gets its expected line (each SE's Partnr target, pro-rated) and one comparison per number */ const pR = NV && !isG ? P.sum(E.rows, (r) => sv(r.s, 'ptgt')) / Math.max(1, P.sum(E.rows, (r) => sv(r.s, 'tgt'))) : 1; const xB = E.act.map((_, i) => ((isG || NV) && E.X[i] != null ? (E.X[i] - (i ? E.X[i - 1] || 0 : 0)) * pR : null)); const expT = (isG || NV) && n ? E.X[n - 1] * pR : 0; const pc = expT ? (isG ? tot : par) / expT : null;
    const c = isG ? (totC ? P.chg(tot, totC) : null) : (parC ? P.chg(par, parC) : null);
    const dl = (c != null ? piDl(c, `${c >= 0 ? '▲' : '▼'} ${(Math.abs(c) * 100).toFixed(1)}%`, esc(pr.cmpL)) : ''); // 17 Nov comment: Partnr share line removed (the Total | Partnr switch shows Partnr GMV)
    const down = (i) => (vC ? E.rows.filter((r) => { const a = (pm === 'gmv' ? r.g : r.pg), b = (pm === 'gmv' ? r.gC : r.pgC); const x = a[i] - (i ? a[i - 1] : 0), y = b[i] - (i ? b[i - 1] : 0); return y > 0 && x < y; }) : []);
    const chart = n ? piLine(E.act.map((b) => b.ls), [(isG || NV) ? { v: xB, c: PIC.exp, dash: 1, l: 'Expected' } : null, { v, c: PIC.main, area: 1, mk: 'ring', l: lab }].filter(Boolean),
      { fy: (x) => P.inr(x, { k: 1 }), h: 220, aria: `${lab} by ${E.B.hourly ? 'hour' : 'day'}`,
        tip: (i) => `<b class="vt-h">${esc(E.act[i].span)}</b>${piTr(PIC.main, lab, P.inr(v[i]))}${xB[i] != null ? piTr(PIC.exp, 'Expected', P.inr(xB[i]), 1) : ''}${vC ? piTr(PIC.cmp, cmpS, P.inr(vC[i])) + (vC[i] ? piTr('#9aa7c2', 'Change', `${v[i] >= vC[i] ? '▲' : '▼'} ${(Math.abs(v[i] / vC[i] - 1) * 100).toFixed(1)}%`) : '') : ''}${pm === 'gmv' ? piTr('#9aa7c2', 'Partnr share', P.pct(E.gmvB[i] ? E.pgB[i] / E.gmvB[i] : 0, 1)) : ''}${down(i).length ? piTn(`Click: ${down(i).length} SEs below ${cmpS}`) : ''}`,
        click: (i) => (down(i).length ? piDr(down(i), `${lab} below ${cmpS} · ${E.act[i].span}`) : '') }) : P.empty('No sales periods yet', '', 'chart');
    let ai = '';
    if (shC != null && sh - shC <= -0.02) {
      const xs = E.rows.filter((r) => { const g = sv(r.s, 'gmv'), gc = P.pv(r.s, 'gmv', pr.cmp); return g > 0 && gc > 0 && sv(r.s, 'partnr') / g - P.pv(r.s, 'partnr', pr.cmp) / gc <= -0.04; }).map((r) => r.s);
      const none = xs.filter((s) => sv(s, 'partnr') <= 0); const wh = piWhere(xs);
      const why = none.length >= Math.min(2, xs.length) ? `<b>${none.length}</b> sold no Partnr SKU` : xs.length ? `their Partnr share ${P.pct(P.sum(xs, (s) => sv(s, 'partnr')) / Math.max(1, P.sum(xs, (s) => sv(s, 'gmv'))), 1)} vs team ${P.pct(sh, 1)}` : '';
      if (xs.length && (wh || none.length)) ai = piAI(`Partnr share <b>▼ ${Math.abs((sh - shC) * 100).toFixed(1)} pts</b> · <b>${xs.length}</b> SEs fell 4+ pts${wh ? ` (${wh})` : ''} · ${why}`, xs, `Partnr share down 4+ pts · ${pr.label}`);
    }
    if (!ai && c != null && c <= -0.1) { const d = E.rows.map((r) => ({ s: r.s, d: sv(r.s, 'gmv') - P.pv(r.s, 'gmv', pr.cmp) })).filter((x) => x.d < 0).sort((a, b) => a.d - b.d); const fall = -P.sum(d, 'd'); const xs = []; let acc = 0; for (const x of d) { if (acc >= fall * 0.6 || xs.length >= 12) break; xs.push(x.s); acc += -x.d; }
      const fb = xs.filter((s) => P.pv(s, 'buyers', pr.cmp) > 0 && sv(s, 'buyers') <= 0.9 * P.pv(s, 'buyers', pr.cmp)); const wh = piWhere(xs);
      const why = fb.length >= Math.min(2, xs.length) ? `<b>${fb.length}</b> have 10%+ fewer buying customers` : piWhy(xs, { d: pr.cur === 'today' ? 0 : null });
      if (xs.length && (wh || why)) ai = piAI(`GMV <b>▼ ${(Math.abs(c) * 100).toFixed(1)}%</b> · <b>${P.pct(acc / Math.max(1, fall))}</b> of the drop from ${xs.length} SEs${wh ? ` (${wh})` : ''}${why ? ` · ${why}` : ''}`, xs, `Biggest GMV drops ${pr.cmpL}`); }
    const lgB = piLg(isG || NV ? [[PIC.main, isG ? 'Achieved' : 'Partnr GMV', 'line'], [PIC.exp, 'Expected', 'dash']] : [[PIC.main, 'Partnr GMV', 'line']]); const right = piSeg([['gmv', 'Total'], ['partnr', 'Partnr']], pm, 'tmPi2Gm');
    const tagG = pc == null ? '' : piTag(pc >= 1 ? [`${((pc - 1) * 100).toFixed(0)}% ahead`, 'ok'] : [`${((1 - pc) * 100).toFixed(0)}% behind`, pc >= 0.9 ? 'high' : 'crit']);
    return `<section class="cc5 s6 pi2-gmv">${piHead2(isG ? 'Team GMV' : 'Team Partnr GMV', '', right, `${P.inr(isG ? tot : par)}${expT ? `<small> / ${P.inr(expT)} expected</small>` : ''}`, NV ? tagG : tagG + dl)}${chart}${lgB}${ai}</section>`;
  }

  /* 4 · Target vs achievement: cumulative actual vs cumulative expected (pro-rated from each SE's approved monthly target) */
  function piTgt(E) {
    const pr = E.pr; const n = E.n; const L = E.B.list; const T = 'Sales vs target (cumulative)';
    const exp = n ? E.X[n - 1] : 0, ach = n ? E.A[n - 1] : 0;
    if (!exp || !n) return `<section class="cc5 s6 pi2-tgt">${piHead2(T)}${P.empty('No target for this selection', 'Targets are not set for these SEs in this period.', 'target')}</section>`;
    const pace = ach / exp; const gap = ach - exp; const closed = !L.some((b) => b.fut);
    const st = []; for (let i = 0; i < n; i++) st.push(E.A[i] >= E.X[i] ? 1 : -1);
    let flip = -1; for (let i = n - 1; i > 0; i--) if (st[i] !== st[i - 1]) { flip = i; break; }
    const tones = flip > 0 ? { [flip]: st[flip] > 0 ? 'up' : 'dn' } : {};
    const behindAt = (i) => E.rows.filter((r) => r.x[i] > 0 && r.g[i] < r.x[i] - 0.5).sort((a, b) => (b.x[i] - b.g[i]) - (a.x[i] - a.g[i]));
    const aSer = L.map((_, i) => (i < n ? E.A[i] : null));
    const chart = piLine(L.map((b) => b.le), [{ v: E.X, c: PIC.exp, dash: 1, l: 'Expected' }, { v: aSer, c: PIC.main, area: 1, mk: 'ring', l: 'Actual' }],
      { fy: (x) => P.inr(x, { k: 1 }), h: 220, now: closed ? null : n - 1, tones, maxL: 6, aria: 'Cumulative actual sales vs expected',
        tip: (i) => i < n ? `<b class="vt-h">${esc(L[i].tl)}</b>${piTr(PIC.main, 'Actual', P.inr(E.A[i]))}${piTr(PIC.exp, 'Expected', P.inr(E.X[i]), 1)}${piTr(E.A[i] >= E.X[i] ? '#17895c' : '#c8423b', E.A[i] >= E.X[i] ? 'Ahead by' : 'Behind by', `${P.inr(Math.abs(E.A[i] - E.X[i]))} · ${P.pct(E.A[i] / Math.max(1, E.X[i]))}`)}${i === flip ? piTn(st[i] > 0 ? 'Back on pace here' : 'Fell behind here') : ''}${behindAt(i).length ? piTn(`Click to review ${behindAt(i).length} SEs behind`) : ''}`
          : `<b class="vt-h">${esc(L[i].tl)}</b>${piTr(PIC.exp, 'Expected', P.inr(E.X[i]), 1)}${piTn('Still to come')}`,
        click: (i) => (i < n && behindAt(i).length ? piDr(behindAt(i), `Behind expected sales · ${L[i].tl} · ${pr.label}`) : '') });
    const dl = piTag(pace >= 1 ? [`${((pace - 1) * 100).toFixed(0)}% ahead`, 'ok'] : [`${((1 - pace) * 100).toFixed(0)}% behind`, pace >= 0.9 ? 'high' : 'crit']) + piDl(gap, `${gap >= 0 ? 'Ahead' : 'Behind'} ${P.inr(Math.abs(gap))}`, `<span title="${esc(`${P.inr(ach)} achieved of ${P.inr(exp)} ${closed ? 'target' : 'expected by now'}${closed ? '' : ` · full ${({ today: 'day', week: 'week', mtd: 'month' })[pr.cur] || 'period'} target ${P.inr(E.full)}`}`)}">${closed ? 'Target' : 'Full target'} ${P.inr(closed ? exp : E.full)}</span>`);
    let ai = '';
    if (gap < 0 && -gap >= exp * 0.02) {
      const sf = E.rows.map((r) => ({ s: r.s, d: Math.max(0, sv(r.s, 'tgt') - sv(r.s, 'gmv')) })).filter((x) => x.d > 0).sort((a, b) => b.d - a.d); const tot = P.sum(sf, 'd'); const xs = []; let acc = 0;
      for (const x of sf) { if (acc >= tot * 0.6 || xs.length >= 12) break; xs.push(x.s); acc += x.d; }
      const wh = piWhere(xs), why = piWhy(xs, { d: pr.cur === 'today' ? 0 : null });
      if (xs.length && (wh || why)) ai = piAI(`<b>${P.inr(-gap)}</b> behind · <b>${P.pct(acc / Math.max(1, tot))}</b> of the gap sits with ${xs.length} SEs${wh ? ` (${wh})` : ''}${why ? ` · ${why}` : ''}`, xs, `Largest shortfalls to expected · ${pr.label}`);
    }
    return `<section class="cc5 s6 pi2-tgt">${piHead2(T, '', '', `${P.pct(pace)}<small> of ${closed ? 'target' : 'expected'}</small>`, dl)}${chart}${piLg([[PIC.main, 'Actual', 'line'], [PIC.exp, closed ? 'Target' : 'Expected', 'dash']])}${ai}</section>`;
  }

  /* 5 · Team effectiveness (reference "Seats used"): one summary number + segmented bar, then the four indicators as list rows */
  function piEff(E) {
    const pr = E.pr; const k = pr.cur, kc = pr.cmp; const ses = E.rows.map((r) => r.s).filter((s) => !offDuty(s)); const cmpS = piCmpS();
    const conv = (s, kk) => convOf(P.pv(s, 'orders', kk), P.pv(s, 'visitsC', kk), P.pv(s, 'calls', kk));
    const minVk = (kk) => Math.max(3, Math.round(11 * dOf(kk) * 0.3));
    const medConv = (kk) => med(D.ses.filter((s) => P.pv(s, 'visitsC', kk) >= minVk(kk)).map((s) => conv(s, kk))) || 0;
    const mC = medConv(k), mCc = medConv(kc); const indV = piIndep('visitsC'), indO = piIndep('orders'), indB = piIndep('buyers'), indR = piIndep('react');
    const rExp = (s, kk) => (noT(s) ? 0 : s.target.react / D.monthDays * dOf(kk));
    const IND = [
      { k: 'field', l: 'Finishing planned visits', rule: 'did 85% or more of the visits planned for them', el: (s, kk) => P.pv(s, 'visitsP', kk) >= 3, ok: (s, kk) => P.pv(s, 'visitsC', kk) / Math.max(1, P.pv(s, 'visitsP', kk) * (kk === 'today' || kk === 'lwd' ? Math.min(1, D.dayProgress || 1) : 1)) >= 0.85, cmp: indV }, // 16 Nov: Today compares against visits due by now, not the full day's plan
      { k: 'sales', l: 'Getting orders from visits', rule: 'gets at least 3 orders for every 4 that a typical SE gets from the same number of visits', el: (s, kk) => P.pv(s, 'visitsC', kk) >= minVk(kk), ok: (s, kk) => conv(s, kk) >= 0.75 * (kk === k ? mC : mCc), cmp: indO },
      { k: 'prod', l: 'Keeping customers buying', rule: `has about as many customers ordering as ${cmpS} (no more than 5% fewer)`, el: (s) => indB && P.pv(s, 'buyers', kc) >= 3, ok: (s) => sv(s, 'buyers') >= 0.95 * P.pv(s, 'buyers', kc), cmp: false, na: !indB },
      { k: 'react', l: 'Winning back customers', rule: 'has won back as many inactive customers as their target needs by now', el: (s, kk) => rExp(s, kk) >= 1, ok: (s, kk) => P.pv(s, 'react', kk) >= rExp(s, kk), cmp: indR },
    ];
    const res = IND.map((d) => { const el = ses.filter((s) => d.el(s, k)); const ok = el.filter((s) => d.ok(s, k)); const elC = d.cmp ? ses.filter((s) => d.el(s, kc)) : null; const okC = elC ? elC.filter((s) => d.ok(s, kc)) : null;
      return Object.assign({}, d, { el, ok, miss: el.filter((s) => !d.ok(s, k)), sh: el.length ? ok.length / el.length : null, shC: elC && elC.length ? okC.length / elC.length : null }); });
    // summary: SEs meeting every indicator they are eligible for · missing one · missing two or more
    const miss = new Map(); const anyEl = new Set(); res.forEach((x) => { x.el.forEach((s) => anyEl.add(s.id)); x.miss.forEach((s) => miss.set(s.id, (miss.get(s.id) || 0) + 1)); });
    const nEl = anyEl.size; const all = [...anyEl].filter((id) => !miss.get(id)).length; const one = [...anyEl].filter((id) => miss.get(id) === 1).length; const two = ses.filter((s) => (miss.get(s.id) || 0) >= 2);
    const segBar = (P.ccx && P.ccx.simpleBar && nEl) ? P.ccx.simpleBar({ segs: [{ v: all, c: PIC.up, l: `Doing well · ${all}` }, { v: one, c: '#e8bd52', l: `Behind on one check · ${one}` }, { v: two.length, c: PIC.dn, l: `Need help · behind on two or more checks · ${two.length}` }], title: 'SEs by indicators met' }) : '';
    const dotC = (sh) => (sh == null ? '#c9d0dc' : sh >= 0.7 ? PIC.up : sh >= 0.4 ? '#e8bd52' : PIC.dn);
    const rows = res.map((x) => { const can = x.miss.length; const has = !x.na && x.el.length;
      const delta = has && x.shC != null ? `<span class="pi2-ed ${x.sh - x.shC >= 0.005 ? 'pos' : x.sh - x.shC <= -0.005 ? 'neg' : ''}">${piPts(x.sh - x.shC)}</span>` : '';
      return `<div class="pi2-er2 ${can ? 'clk' : ''}" ${can ? `role="button" tabindex="0" ${piDr(x.miss, `Not yet: ${x.l} · ${pr.label}`)}` : ''} title="${esc(`${x.l}: ${x.rule}. ${has ? `${x.ok.length} of ${x.el.length} eligible SEs meet it${can ? ` · click to review the ${can} who don’t` : ''}` : x.na ? 'Not enough history for the comparison period.' : 'No SE has one due yet in this period: the monthly target spreads to roughly one every few days, so a single day is too short to judge.'}`)}">
        <i class="pi2-edot" style="background:${dotC(has ? x.sh : null)}"></i>
        <span class="pi2-en"><b>${esc(x.l)}</b></span>
        <span class="pi2-eb" style="--pi-c:${dotC(has ? x.sh : null)}">${has ? (P.ccx && P.ccx.simpleBar ? P.ccx.simpleBar({ v: x.sh, title: P.pct(x.sh) }) : '') : ''}</span>
        <span class="pi2-ec">${has ? `<b class="num">${P.num(x.ok.length)}</b> of ${P.num(x.el.length)} SEs` : `<span class="muted">${x.na ? 'No history' : 'None due yet'}</span>`}${delta}</span></div>`; }).join('');
    const F = res[0], Sx = res[1], Pd = res[2]; let ai = '';
    const okF = new Set(F.ok.map((s) => s.id)), elS = new Set(Sx.el.map((s) => s.id)), okS = new Set(Sx.ok.map((s) => s.id));
    const medVis = med(Sx.el.map((s) => sv(s, 'visitsC'))) || 0;
    const hals = ses.filter((s) => okF.has(s.id) && elS.has(s.id) && !okS.has(s.id) && sv(s, 'visitsC') >= medVis);
    if (hals.length >= 3) { const cv = med(hals.map((s) => conv(s, k))); const wh = piWhere(hals); ai = piAI(`<b>${hals.length}</b> SEs complete 85%+ of visits but convert <b>${P.pct(cv)}</b> vs team ${P.pct(mC)}${wh ? ` (${wh})` : ''}`, hals, `High activity, low sales · ${pr.label}`); }
    else if (!Pd.na) { const shr = Pd.el.filter((s) => sv(s, 'buyers') <= 0.9 * P.pv(s, 'buyers', kc)); if (shr.length >= 3) { const lost = Math.round(P.sum(shr, (s) => P.pv(s, 'buyers', kc) - sv(s, 'buyers'))); const wh = piWhere(shr); const lv = shr.filter((s) => sv(s, 'visitsP') >= 3 && sv(s, 'visitsC') / sv(s, 'visitsP') < 0.6).length;
      if (wh || lv >= 2) ai = piAI(`<b>${P.num(lost)}</b> fewer buying customers across <b>${shr.length}</b> SEs ${esc(pr.cmpL)}${wh ? ` (${wh})` : ''}${lv >= 2 ? ` · <b>${lv}</b> under 60% of planned visits` : ''}`, shr, `Buying customers down 10%+ · ${pr.label}`); } }
    const chip = two.length ? `<span class="c5-chip dn pi2-echip" role="button" tabindex="0" ${piDr(two, `Need help · behind on two or more checks · ${pr.label}`)}>${P.num(two.length)} need help</span>` : '';
    const sum = nEl ? `<div class="pi2-es"><div class="pi2-hero2"><b class="num">${P.num(all)}</b><span class="pi2-dlt" title="Each SE is checked on: finishing planned visits, getting orders from visits, keeping customers buying and winning back inactive customers (only the checks that apply to them)">/ ${P.num(nEl)} SEs doing well on every check</span>${chip}</div>${segBar}<div class="pi2-lg2 pi2-esk"><span><i class="dot" style="--c:${PIC.up}"></i>Doing well <b>${all}</b></span><span><i class="dot" style="--c:#e8bd52"></i>Behind on one check <b>${one}</b></span><span><i class="dot" style="--c:${PIC.dn}"></i>Need help (two or more) <b>${two.length}</b></span></div></div>` : '';
    return `<section class="cc5 s6 pi2-eff">${piHead2('Team effectiveness')}${sum}<div class="pi2-el"><div class="pi2-elh">How the team does on each check</div>${rows}</div>${ai}</section>`; // 17 Nov user: rows read as a separate breakdown, not parts of the summary bar
  }

  /* 6 · SE leaderboard: Top / Bottom / All, ranked within the selected geography and cohort; rows open the SE profile */
  P.A.tmPi2Lbv = (d) => { PI().lbv = d.v; };
  P.C.tmPi2Rk = (v) => { PI().lb = v; };
  function piBoard(E) {
    const pi = PI(); const pr = E.pr; const ses = E.rows.map((r) => r.s);
    const RK = Object.assign({}, { ach: LB.ach, gmv: LB.gmv, pgmv: LB.pgmv }, { buyers: { l: 'Unique customers', dl: 'of', den: (s) => `${P.num((s.mechs || []).length)} assigned`, v: (s) => txm(s), ok: (s) => (s.mechs || []).length > 0, r: (v) => P.num(v), how: 'assigned customers with an order in the period (order records)' } }, { partnr: Object.assign({}, LB.partnr, { l: 'Partnr target achievement' }), newc: Object.assign({}, LB.newc, { l: 'New customers vs target' }), react: Object.assign({}, LB.react, { l: 'Reactivations vs target' }), conv: LB.conv });
    const lk = RK[pi.lb] ? pi.lb : 'ach'; const m = RK[lk]; const mode = ['top', 'bot', 'all'].includes(pi.lbv) ? pi.lbv : 'top';
    const inPeer = ses.filter(peerOK); const elig = inPeer.filter((s) => m.ok(s) && isFinite(m.v(s)));
    const sorted = elig.slice().sort((a, b) => m.v(b) - m.v(a)); const rank = new Map(sorted.map((s, i) => [s.id, i + 1])); const N = sorted.length;
    const list = mode === 'bot' ? sorted.slice().reverse().slice(0, 10) : mode === 'top' ? sorted.slice(0, 10) : sorted;
    const ratio = ['ach', 'partnr', 'newc', 'react'].includes(lk); const mx = Math.max(1e-9, ...sorted.map((s) => m.v(s)));
    const stores = [...new Set(ses.map((s) => s.store))], cls = [...new Set(ses.map((s) => s.cluster))], cts = [...new Set(ses.map((s) => s.city))], cohs = ['Yellow', 'Orange', 'Blue', 'Green'].filter((c) => ses.some((s) => s.cohort === c));
    const peers = [['all', 'All SEs']].concat(cohs.map((c) => ['c:' + c, c + ' cohort'])).concat(cls.length > 1 ? cls.map((k) => ['k:' + k, 'Cluster · ' + ((D.clusterById[k] || {}).full || k)]) : []).concat(cts.length > 1 ? cts.map((k) => ['y:' + k, 'City · ' + ((D.cityById[k] || {}).name || k)]) : []).concat(stores.length > 1 ? stores.map((st) => ['s:' + st, 'Dark store · ' + P.storeName(st)]) : []);
    if (!peers.some((x) => x[0] === (pi.lbg || 'all'))) pi.lbg = 'all';
    const sb = (v) => (P.ccx && P.ccx.simpleBar ? P.ccx.simpleBar({ v, title: '' }) : '');
    const rows = list.map((s, j) => { const r = rank.get(s.id); const v = m.v(s); const cl = r <= 3 && mode !== 'bot' ? 'podium' : (mode === 'bot' && j < 3) || (mode === 'all' && r > N - 3 && N > 6) ? 'bot' : '';
      const tone = ratio ? (v >= 1 ? 'pos' : v < RED() ? 'neg' : '') : '';
      return `<a class="c5-lb-r pi2-lbr ${cl}" href="${P.L.se(s.id)}" title="Open ${esc(s.name)}’s profile"><span class="c5-lb-k num">${r}</span>${P.av(s.name, s.photo, 'sm')}<span class="c5-lb-n">${esc(s.name)}<small>${esc(s.cohort === 'None' ? 'No target' : s.cohort + ' cohort')} · ${esc(short(s.store))}</small></span>
        <span class="c5-lb-b${ratio && v >= 1 ? ' on' : ''}">${sb(ratio ? Math.min(1, v) : v / mx)}</span><b class="c5-lb-v num ${tone}">${m.r(v)}<small>${esc(m.dl)} ${m.den(s)}</small></b></a>`; }).join('');
    const right = `${P.pills([['top', 'Top'], ['bot', 'Bottom'], ['all', 'All']], mode, (id) => `data-act="tmPi2Lbv" data-v="${id}"`)}${ddF('pi2rk', 'Rank by', Object.entries(RK).map(([k, x]) => [k, x.l]), lk, 'tmPi2Rk')}${ddF('tmlbg', 'Rank among', peers, pi.lbg || 'all', 'tmPiLbg')}`;
    const excl = inPeer.length - elig.length;
    const note = [m.how ? `Ranked by ${m.how}.` : '', m.why || '', excl ? `${excl} not ranked${m.min ? ` (need ${m.min})` : ' (no applicable target)'}.` : ''].filter(Boolean).join(' ');
    return `<section class="cc5 s12 pi2-lb" id="pi-board">${piHead('SE leaderboard', `${N} SEs · ranked by ${esc(m.l)} · ${esc((peers.find((x) => x[0] === (pi.lbg || 'all')) || peers[0])[1])} · ${esc(pr.label)}`, right)}
      ${N ? `<div class="c5-lb pi2-lbl ${mode === 'all' ? 'all' : ''}">${rows}</div>${note ? `<div class="pi2-note">${esc(note)}</div>` : ''}` : P.empty('No SEs to rank', note || 'Try another ranking or comparison group.', 'users')}</section>`;
  }

  function vCompare2(ses) {
    PISES = ses;
    if (!ses.length) return P.empty('No SEs in this selection', 'Change the filters to see performance insights.', 'users');
    const E = piEng(ses);
    return `<div class="c5 pi2"><div class="c5-row pi2-duo">${piTrend(E)}${piTgt(E)}</div><div class="c5-row pi2-duo">${piGmv(E)}${piEff(E)}</div><div class="c5-row"><div class="s12 pi pi-lbold">${boardCard(ses)}</div></div></div>`; // 16 Nov comment: leaderboard exactly as before (boardCard)
  }
  function vCompare(ses) {
    PISES = ses;
    if (!ses.length) return P.empty('No SEs in this selection', 'Change the filters to see performance insights.', 'users');
    return vCompare2(ses); // 16 Nov brief: Performance insights v2 (snapshot → trend → GMV + target → effectiveness → leaderboard); was trendCard · casesList · boardCard // 16 Nov comment: Performance trend first // final brief: A · productivity patterns · B · SEs requiring investigation · C · performance comparison (+ trend)
  }

  P.css(`
  .pi{display:flex;flex-direction:column;gap:16px}
  .pi-sel{height:32px;width:auto;max-width:260px;padding-right:28px}
  .pi .card>.ch .acts{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .pi-dsum,.pi-tsum{display:flex;gap:28px;flex-wrap:wrap;align-items:flex-end;margin-bottom:14px}
  .pi-dsum>div,.pi-tsum>div{display:flex;flex-direction:column;gap:2px}
  .pi-dsum span,.pi-tsum span{font-size:11.5px;color:var(--muted);font-weight:600}
  .pi-dsum b,.pi-tsum b{font-size:20px;font-weight:800}.pi-dsum b small{font-size:12px;color:var(--muted);font-weight:600}
  .pi-dsum i,.pi-tsum i{font-style:normal;font-size:11.5px;color:var(--muted)}
  .pi-tsum .sp{flex:1}
  .pi-tlg{display:flex;gap:18px;flex-wrap:wrap;align-items:center;font-size:12px;color:var(--ink-2,#3b4660);margin:0 0 10px}
  .pi-tlg span{display:inline-flex;align-items:center;gap:7px}.pi-tlg i{width:14px;height:10px;border-radius:3px;display:inline-block}
  .pi-pct{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));margin-left:calc(44 / 760 * 100%);margin-top:4px;font-size:11.5px;font-weight:700;text-align:center;color:var(--muted)}
  .pi-pct .up{color:#15803d}.pi-pct .dn{color:#c8423b}
  .pi .pi-dist>.ch .acts{flex-wrap:nowrap}
  @media (max-width:640px){.r-team .tm5-strip.three.pi-strip3{grid-template-columns:minmax(0,1fr)}.r-team .pi-strip3 .tm5-sm{border-left:0!important;border-top:1px solid var(--t5-line2,#eef0f4)}.r-team .pi-strip3 .tm5-sm:first-child{border-top:0}.pi .pi-dist>.ch .acts{flex-wrap:wrap}}
  .pi-cc{display:grid;grid-template-columns:34px minmax(0,1fr);row-gap:6px;margin-top:18px}
  .pi-cc-y{display:flex;flex-direction:column;justify-content:space-between;height:220px;margin-top:22px;transform:translateY(-1px)}
  .pi-cc-y span{font-size:11px;color:var(--muted);text-align:right;padding-right:8px;line-height:0}
  .pi-cc-p{position:relative;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));height:220px;margin-top:22px;border-bottom:1px solid #c9d0dc}
  .pi-cc-g{position:absolute;inset:0;pointer-events:none}.pi-cc-g i{position:absolute;left:0;right:0;border-top:1px dashed #e8ecf3}
  .pi-cc-g i.tg{top:-22px;bottom:0;left:60%;right:auto;border-top:0;border-left:1.5px dashed #14224a;opacity:.55}
  a.pi-cc-b{position:relative;display:flex;align-items:flex-end;justify-content:center;height:100%;text-decoration:none!important;color:inherit;border-radius:6px 6px 0 0}
  a.pi-cc-b:hover{background:rgba(22,58,127,.04)}a.pi-cc-b:focus-visible{outline:2px solid var(--blue);outline-offset:2px}
  .pi-cc-b .bar{position:relative;width:52%;max-width:72px;height:var(--h);min-height:2px;display:flex;justify-content:center}
  .pi-cc-b .bar i{position:absolute;inset:0;background:var(--c);border-radius:5px 5px 0 0;transition:filter .12s}
  a.pi-cc-b:hover .bar i{filter:brightness(1.08)}
  .pi-cc-b .v{position:absolute;bottom:100%;margin-bottom:4px;display:flex;align-items:baseline;gap:4px;white-space:nowrap}
  .pi-cc-b .v b{font-size:15px;font-weight:600;color:var(--t5-ink,#14224a)}.pi-cc-b .v small{font-size:11px;color:var(--muted)}
  .pi-cc-x{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));text-align:center}
  .pi-cc-x span{font-size:12.5px;font-weight:600;color:#3a4256}.pi-cc-x span.crit{color:var(--t5-red,#c8423b)}
  .pi-cc-ax{display:grid;grid-template-columns:3fr 2fr;font-size:11px;color:var(--muted)}
  .pi-cc-ax span:first-child{text-align:center;border-top:1px solid #e3e7ee;padding-top:4px;margin:0 8px}.pi-cc-ax span:last-child{text-align:center;border-top:1px solid #e3e7ee;padding-top:4px;margin:0 8px}.pi-cc-ax .tgt{display:none}
  .pi-dist .card-h .info-i,.pi-dist .ch .info-i{flex:none}
  .pi-bands{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
  a.pi-band{display:flex;flex-direction:column;align-items:center;gap:3px;padding:10px 6px 8px;border:1px solid var(--line);border-radius:10px;color:inherit;text-decoration:none;transition:background .12s,border-color .12s}
  a.pi-band:hover{background:var(--surface-2);border-color:#c9d3e6}
  a.pi-band:focus-visible{outline:2px solid var(--blue);outline-offset:2px}
  .pi-band .c{font-size:20px;font-weight:800;line-height:1.1}.pi-band .p{font-size:11.5px;color:var(--muted)}
  .pi-band .col{width:56%;height:80px;display:flex;align-items:flex-end;border-bottom:1px solid var(--line);margin:4px 0}
  .pi-band .col i{display:block;width:100%;border-radius:6px 6px 0 0;min-height:2px}
  .pi-band .l{font-size:12.5px;font-weight:700}
  .pi-band .d{font-size:11px;color:var(--muted)}
  .pi-lbbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px}.pi-lbbar .sp{flex:1}
  table.pi-lb td{vertical-align:middle}table.pi-lb td.neg{color:var(--red-600)}table.pi-lb td.pos{color:var(--green)}
  .pi-who{display:flex;align-items:center;gap:10px;min-width:200px}.pi-who>div{display:flex;flex-direction:column}.pi-who span{font-size:11.5px;color:var(--muted)}
  .pi-pats{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}
  .pi-pat{display:flex;flex-direction:column;gap:10px;border:1px solid var(--line);border-radius:12px;padding:14px 16px;background:#fff}
  .pi-pat-h{display:flex;align-items:center;gap:10px}.pi-pat h3{margin:0;font-size:14.5px;font-weight:700;line-height:1.3}
  .pi-num{flex:none;width:22px;height:22px;border-radius:50%;background:#eef3fd;color:var(--blue);display:grid;place-items:center;font-size:11.5px;font-weight:700}
  .pi-pat p{margin:0;font-size:13px;color:var(--body);line-height:1.45}
  .pi-ev{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pi-ev>div{background:var(--surface-2);border-radius:8px;padding:8px 10px;display:flex;flex-direction:column;gap:2px}
  .pi-ev b{font-size:17px;font-weight:800}.pi-ev span{font-size:11px;color:var(--muted);line-height:1.3}
  .pi-cnt{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12.5px;color:var(--muted)}.pi-cnt b{color:var(--ink)}
  .pi-pat .btn{align-self:flex-start;margin-top:auto}
  .pi-sent{color:var(--green);font-weight:600;display:inline-flex;align-items:center;gap:4px}
  .pi-p{margin:0 0 6px;font-size:13px;line-height:1.5}
  .pi-kv{grid-template-columns:repeat(2,minmax(0,1fr))}
  .pi-li{align-items:center;gap:10px}.pi-li .lt a{color:inherit;font-weight:600}.pi-li .lt{gap:6px}
  .pi-li-v{display:flex;flex-direction:column;align-items:flex-end;gap:1px;flex:none}.pi-li-v span{font-size:11px;color:var(--muted)}
  .pi-ben{max-height:340px;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:2px 8px}
  .pi-sug{display:flex;flex-direction:column;gap:4px;background:#eef3fd;border-radius:10px;padding:12px 14px;font-size:13px}.pi-sug span{color:var(--body)}
  .mb8{margin-bottom:8px}
  @media (max-width:820px){.pi-bands{grid-template-columns:repeat(5,minmax(64px,1fr));overflow-x:auto}.pi-band .col{height:64px}.pi-dsum,.pi-tsum{gap:16px}}
  `);

  /* --- Attendance & availability (redesign) ---
     Attendance (one status per SE, from the attendance app + HRMS leave) and field activity (latest GPS/app update,
     only for SEs who checked in) are separate dimensions. The exception panel ranks unavailable SEs by the customer
     work they leave uncovered today. Missing or stale GPS is shown as a data gap, never as absence or misconduct. */
  const AT = {
    END: 19 * 60, SLOT: 40, STALE: 30, LOST: 60, // working day ends 19:00 · ~40 min per visit · GPS stale after 30 min, activity unknown after 60 (illustrative)
    rep: () => P.cfg('reporting_time') || '08:00',
    grace: () => { const [h, m] = String(AT.rep()).split(':').map(Number); const t = h * 60 + m + 15; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); },
  };
  const ATTK = [['in', 'Checked in on time', 'pos'], ['late', 'Late', 'warn'], ['nci', 'Scheduled, not checked in', 'crit'], ['absent', 'Absent', 'crit'], ['leave', 'On leave', 'info'], ['off', 'Weekly off', '']];
  const ACTK = [['visit', 'On visit'], ['call', 'Calling'], ['travel', 'Travelling'], ['store', 'At store'], ['idle', 'Idle'], ['unknown', 'Offline / unknown']];
  const away = (s) => ['nci', 'absent', 'leave', 'off'].includes(s.att.status);
  const gpsK = (s) => (!on(s) ? 'na' : s.act.gpsAgo == null ? 'none' : s.act.gpsAgo > AT.STALE ? 'stale' : 'fresh');
  const actK = (s) => (!on(s) ? null : s.act.status === 'done' ? 'done' : s.act.gpsAgo == null || s.act.gpsAgo > AT.LOST || s.act.status === 'offline' ? 'unknown' : s.act.status);
  const leftMin = () => Math.max(0, AT.END - D.nowMin);
  const hm2 = (m) => (m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60 ? (m % 60) + ' m' : '') : m + ' m').trim();
  const kmOf = (a, b) => Math.hypot(a.pos.x - b.pos.x, a.pos.y - b.pos.y) * 0.6; // map units → km (illustrative scale)
  const VT = { repeat: 'Repeat order', first_order: 'First order', reactivation: 'Win back', partnr_switch: 'Partnr Switch', add_line: 'Add line', intro: 'Introduction' };
  const PRI = { High: 0, Medium: 1, Low: 2 };
  const fieldWork = (s) => { const b = D.beats[s.id]; return b.visits.some((v) => v.status === 'done' || v.status === 'inprogress') || intBySe(s.id).some((i) => i.day === 0); };
  const moves = (s) => (D.beats[s.id].history || []).filter((h) => /^(Moved|Received) \d+ visits/.test(h.note || ''));

  // customer work affected by one SE's attendance today
  function impact(s) {
    const st = s.att.status; const b = D.beats[s.id];
    const openV = b.visits.filter((v) => ['planned', 'missed', 'skipped'].includes(v.status) && !v.coverReq);
    const pend = b.visits.filter((v) => v.coverReq === 'pending');
    let visits = [];
    if (away(s)) visits = openV;                                                     // nobody is doing any of today's plan
    else if (st === 'late') visits = openV.filter((v) => v.status !== 'planned');     // morning visits already missed
    else visits = openV.filter((v) => v.status !== 'planned' && v.prio === 'High');   // on time but priority visit missed
    visits = visits.slice().sort((a, c) => PRI[a.prio] - PRI[c.prio] || a.tMin - c.tMin);
    const ms = mechsOf([s]);
    const fu = away(s) ? ms.filter((m) => m.followUp && /Today|Overdue/.test(m.followUp.due) && !visits.some((v) => v.mech === m.id)).sort((a, c) => (c.potential === 'High') - (a.potential === 'High') || /Overdue/.test(c.followUp.due) - /Overdue/.test(a.followUp.due)) : [];
    const tasks = away(s) ? D.tasks.filter((t) => t.se === s.id && t.status !== 'Done' && (t.due === 'Today' || t.due === 'Overdue')) : [];
    const hv = fu.filter((m) => m.potential === 'High');
    const n = (f) => visits.filter(f).length;
    const pri = n((v) => v.prio === 'High');
    const val = P.sum(visits, 'expected') + P.sum(fu, 'oppValue');
    const score = pri * 5 + n((v) => v.prio === 'Medium') * 2 + n((v) => v.type === 'first_order' || v.type === 'repeat') * 2 + (fu.length + tasks.length) * 2 + hv.length * 2 + val / 10000;
    const noAct = on(s) && !fieldWork(s) && D.nowMin - 9 * 60 > 60; // checked in, an hour into the day, nothing logged yet
    return { visits, fu, tasks, hv, pri, val, score, pend, noAct, rep: n((v) => v.type === 'repeat'), fo: n((v) => v.type === 'first_order'), react: n((v) => v.type === 'reactivation'), any: visits.length + fu.length + tasks.length > 0 };
  }
  // same-store SEs who are working and have room left today, nearest and least loaded first
  function cover(s) {
    const slots = Math.floor(leftMin() / AT.SLOT);
    const row = (x) => { const left = D.beats[x.id].visits.filter((v) => v.status === 'planned').length; return { s: x, free: Math.max(0, slots - left), left, km: kmOf(s, x), gps: gpsK(x) }; };
    const same = D.ses.filter((x) => x.store === s.store && x.id !== s.id && on(x)).map(row).sort((a, c) => (c.free > 0) - (a.free > 0) || a.km - c.km || c.free - a.free);
    const other = D.ses.filter((x) => x.city === s.city && x.store !== s.store && on(x)).map(row).filter((r) => r.free > 0).sort((a, c) => a.km - c.km).slice(0, 5);
    return { same, other, ok: same.filter((r) => r.free > 0) };
  }
  const caseTitle = (s, im) => {
    const v = im.visits.length; const pv = im.pri;
    if (v) return pv ? `${pv} priority visit${pv > 1 ? 's' : ''} need${pv > 1 ? '' : 's'} cover` : `${v} visit${v > 1 ? 's' : ''} need${v > 1 ? '' : 's'} cover`;
    const c = im.fu.length + im.tasks.length; return `${c} customer commitment${c > 1 ? 's' : ''} due today`;
  };
  const caseWhy = (s, im) => {
    const first = s.name.split(' ')[0]; const st = s.att.status;
    const who = { absent: `${first} is absent.`, nci: `${first} hasn’t checked in · absence not confirmed.`, leave: `${first} is on approved leave.`, off: `${first} is on weekly off.`, late: `${first} checked in late at ${s.att.time}.`, in: `${first} is working but missed a priority visit.` }[st];
    const v = im.visits.length, c = im.fu.length + im.tasks.length;
    const kinds = [im.pri ? im.pri + ' priority' : '', im.rep ? im.rep + ' repeat-order' : '', im.fo ? im.fo + ' first-order' : ''].filter(Boolean);
    const vt = v ? `${v} planned visit${v > 1 ? 's' : ''}${kinds.length ? ' (' + kinds.join(', ') + ')' : ''}` : '';
    const ct = c ? `${c} customer follow-up${c > 1 ? 's' : ''}${im.hv.length ? ` (${im.hv.length} high-value)` : ''}` : '';
    return `${who} ${[vt, ct].filter(Boolean).join(' and ')} ${v + c > 1 ? 'are' : 'is'} at risk today.`;
  };

  function attSummary(base) {
    const n = (f) => base.filter(f).length; const T = (q) => '#/team' + P.qs(Object.assign({ view: 'attendance' }, q));
    const q = P.R.q || {}; const onSel = (k, v) => P.list(q[k]).includes(v);
    const card = (k, v, l, tone, cnt, sub, tip) => `<a class="at-s ${tone || ''} ${onSel(k, v) ? 'on' : ''}" href="${T({ [k]: onSel(k, v) ? null : v })}" title="${esc(tip || '')}" aria-pressed="${onSel(k, v)}"><b class="num">${cnt}</b><span>${l}</span>${sub ? `<i>${sub}</i>` : ''}</a>`;
    const att = ATTK.map(([k, l, tone]) => card('att', k, l, tone, n((s) => s.att.status === k), k === 'nci' ? 'Absence not confirmed' : k === 'absent' ? 'Confirmed' : k === 'late' ? `After ${AT.grace()}` : k === 'leave' ? 'Approved · HRMS' : '',
      { in: `Checked in by ${AT.grace()}`, late: `Checked in after ${AT.grace()}`, nci: `No check-in by ${AT.rep()} and no absence recorded · call before treating as absent`, absent: 'Absence confirmed by the SE or recorded by you', leave: 'Approved leave from HRMS', off: 'Scheduled weekly off on the rota' }[k])).join('');
    const work = base.filter(on);
    const act = ACTK.map(([k, l]) => card('act', k, l, k === 'idle' ? 'warn' : k === 'unknown' ? 'mute' : '', n((s) => actK(s) === k), '', k === 'unknown' ? `No app or GPS update for ${AT.LOST}+ min · status unknown, not absent` : `Latest update shows ${l.toLowerCase()}`)).join('');
    const stale = n((s) => gpsK(s) === 'stale' || gpsK(s) === 'none');
    const pn = P.S.f.period !== 'today' ? `<span class="at-pn">${sm('info')} Attendance and activity always show today, whatever period is selected above.</span>` : '';
    return `<div class="at-sum">
      <section class="card at-g"><div class="at-gh"><h2>Attendance today</h2><span class="muted small">${base.length} SEs · each counted once</span></div><div class="at-row">${att}</div>
        <div class="at-note">Reporting ${esc(AT.rep())} · late after ${AT.grace()} ${P.illus()} · check-ins live (15:48) · leave from HRMS, synced 06:00</div></section>
      <section class="card at-g"><div class="at-gh"><h2>Field activity now</h2><span class="muted small">${work.length} checked in</span></div><div class="at-row">${act}</div>
        <div class="at-note">Latest app/GPS update · ${P.fresh('field')}${stale ? ` · <a href="${T({ gps: 'stale' })}">${stale} with GPS older than ${AT.STALE} min</a>` : ''} · missing GPS isn’t treated as absence</div></section>
    </div>${pn}`;
  }

  function exceptions(ses) {
    const rows = ses.filter((s) => away(s) || s.att.status === 'late').map((s) => ({ s, im: impact(s) })).filter((r) => r.im.any).sort((a, b) => b.im.score - a.im.score);
    const left = leftMin();
    if (!rows.length) return pcard({ t: 'Work needing cover', sub: `${hm2(left)} of working time left today`, body: P.empty('Nothing needs cover', 'No absence or late start is leaving customer work uncovered.', 'check') });
    const byStore = P.groupBy(rows.filter((r) => away(r.s)), (r) => r.s.store);
    const more = P.S.tm.atMore; const shown = more ? rows : rows.slice(0, 4);
    const sev = (r) => (r.s.att.status === 'absent' || (r.s.att.status === 'nci' && r.im.pri) ? 'crit' : r.im.pri ? 'warn' : 'info');
    const item = (r) => {
      const s = r.s, im = r.im; const cv = cover(s); const n = (byStore[s.store] || []).length;
      const canRe = im.visits.length && P.can('visit.reassign.store');
      const cvL = s.att.status === 'leave' ? 'On leave (Darwinbox) · the AI beat plan reschedules their customers' : 'The AI beat plan reschedules uncovered customers to the coming days'; void cv;
      return `<div class="at-x ${sev(r)}">
        <div class="at-xm"><div class="at-xt"><b>${caseTitle(s, im)}</b>${P.attB(s)}${n > 1 ? P.badge(n + ' unavailable in this store', 'warn') : ''}</div>
          <p>${esc(caseWhy(s, im))}${im.val ? ` <span class="muted">· est. ${P.inr(im.val)} potential, not sales</span>` : ''}</p>
          <div class="at-xc">${sm('users')} ${cvL}</div></div>
        <div class="at-xa"><button class="btn sm" data-act="drawer" data-n="tmAff" data-ids="${s.id}">Review visits</button>
          ${void canRe || ''}
          ${D.beats[s.id].visits.length ? `<a class="btn sm ghost" href="${P.L.beat(s.id)}">Review beat plan</a>` : ''}</div></div>`;
    };
    const unconf = rows.filter((r) => r.s.att.status === 'nci').length;
    return pcard({ t: 'Work needing cover', sub: `${rows.length} SE${rows.length > 1 ? 's' : ''} · ranked by customer priority and urgency · ${hm2(left)} of working time left today`, cls: 'at-exc',
      acts: unconf ? `<span class="small muted">${unconf} not checked in · call them first</span>` : '',
      body: `<div class="at-xs">${shown.map(item).join('')}</div>${rows.length > 4 ? `<button class="btn sm ghost mt8" data-act="tmAtMore">${more ? 'Show top 4' : `Show ${rows.length - 4} more`}</button>` : ''}` });
  }
  P.A.tmAtMore = () => { P.S.tm.atMore = !P.S.tm.atMore; };

  function attMenu(s, im) {
    const open = P.S.pop === 'tmam-' + s.id; const b = D.beats[s.id];
    const items = [
      s.att.status !== 'leave' && s.att.status !== 'off' ? `<button data-act="call" data-se="${s.id}">${sm('phone')} Call SE</button>` : '',
      on(s) || s.att.status === 'nci' ? `<button data-act="tmAtNudge" data-se="${s.id}">${sm('send')} Send nudge</button>` : '',
      on(s) && gpsK(s) !== 'none' ? `<button data-act="tmMap" data-se="${s.id}">${sm('pin')} View on map</button>` : '',
      b.visits.length ? `<a href="${P.L.beat(s.id)}">${sm('route')} Beat plan calendar</a>` : '',
      im.any ? `<button data-act="drawer" data-n="tmAff" data-ids="${s.id}">${sm('list')} Review affected visits</button>` : '',
      `<a href="${P.L.se(s.id)}">${sm('users')} View full profile</a>`,
    ].filter(Boolean);
    return `<span style="position:relative" data-stop="1"><button class="btn xs icon" data-act="pop" data-id="${open ? '' : 'tmam-' + s.id}" aria-label="Actions for ${esc(s.name)}" aria-expanded="${open}">${P.ic('more')}</button>${open ? `<div class="pop r tm-menu" data-stop="1">${items.join('')}</div>` : ''}</span>`;
  }
  P.A.tmAtNudge = (d) => { const s = D.seById[d.se]; P.S.pop = null; const fn = s.name.split(' ')[0]; const open = (D.beats[s.id] ? D.beats[s.id].visits : []).filter((v) => v.status !== 'done' && v.status !== 'inprogress').length;
    P.S.modal = { n: 'nudge', se: d.se, text: s.att.status === 'nci' ? `Hi ${fn}, I don’t see your check-in yet. Please check in on the app, or let me know if you can’t make it today.` : s.att.status === 'absent' ? `Hi ${fn}, you’re marked absent today and ${open} visits are planned. Please tell me when you can resume.` : on(s) && gpsK(s) !== 'fresh' ? `Hi ${fn}, your location hasn’t updated for a while. Please open the app so your visits sync.` : `Hi ${fn}, ${open} of today’s visits are still open. What’s your plan for the rest of the day?` }; };
  P.A.tmMap = (d) => { P.S.pop = null; P.S.bt = P.S.bt || { sel: null, mq: '', pb: { i: 0, playing: false }, rp: {}, log: [], cmp: {} }; P.S.bt.sel = d.se; P.S.bt.mq = ''; if (P.S.bx) { Object.assign(P.S.bx, { xv: 'map', sel: d.se, fly: d.se, mf: 'all', mq: '', qf: 'all', af: 'all' }); if (P.S.t['bx-exec']) P.S.t['bx-exec'].q = ''; P.go('#/beat?tab=execution&view=map'); return; } location.hash = '#/beat?tab=map&se=' + d.se; return false; };

  function vAttendance(ses0, R, base) {
    fresh(); const A = (P.S.tm.av = P.S.tm.av || { act: 'all', att: [], q: '', sel: null, stop: null });
    const BX = (P.S.bx = P.S.bx || {});
    // Track Activity opened from this map: the same in-page tracking workspace as Beat Plans · Field Activity
    if (BX.trk && BX.trkAt === 'team' && D.seById[BX.trk] && P.bxTrackHtml) return avInterventions(base) + P.bxTrackHtml(BX.trk); // 17 Nov: Planned work at risk sits above
    const live = P.S.f.period === 'today';
    const stale = (s) => on(s) && (gpsK(s) === 'stale' || gpsK(s) === 'none' || actK(s) === 'unknown');
    const AF = [['all', 'All SEs', () => true, ''], ['visit', 'On visit', (s) => actK(s) === 'visit', 'Latest update shows a visit in progress'], ['call', 'Calling', (s) => actK(s) === 'call', 'Latest update shows a call in progress'], ['travel', 'Travelling', (s) => actK(s) === 'travel', 'Moving between stops'], ['store', 'At dark store', (s) => actK(s) === 'store', 'At their dark store'], ['idle', 'Idle', (s) => actK(s) === 'idle', 'No visit or call logged recently · not proof of idleness'], ['stale', 'No recent location', stale, `No app or GPS update for ${AT.STALE}+ min · not the same as absent`]];
    const ATTL = { in: 'Checked in', late: 'Late', nci: 'Not checked in', absent: 'Absent', leave: 'On leave', off: 'Weekly off' };
    const byAtt = base.filter((s) => !A.att.length || A.att.includes(s.att.status));
    const af = AF.find((x) => x[0] === A.act) || AF[0];
    const q = A.q.toLowerCase();
    const IM = new Map(); const im = (s) => { if (!IM.has(s.id)) IM.set(s.id, impact(s)); return IM.get(s.id); };
    const attn = (s) => (s.att.status === 'leave' || s.att.status === 'off' ? false : away(s) || s.att.status === 'late' ? im(s).any : im(s).noAct || (P.bxEx && P.bxEx(s).prOD >= 2));
    const rows = byAtt.filter(af[2]).filter((s) => !q || (s.name + ' ' + s.id + ' ' + P.storeName(s.store)).toLowerCase().includes(q)).sort((a, b) => attn(b) - attn(a) || a.name.localeCompare(b.name));
    const sel = BX.sel && D.seById[BX.sel] && base.some((s) => s.id === BX.sel) ? D.seById[BX.sel] : null; // selection shared with the Field Activity map
    // ---- header controls: two compact dropdowns (same pattern as All SEs / Command Centre) ----
    const attCur = A.att.length === 1 ? A.att[0] : 'all';
    const actDd = void 0 || ddF('tmavact', 'Activity', AF.map(([k, l, fn]) => [k, l, byAtt.filter(fn).length]), af[0], 'tmAvActC', { on: af[0] !== 'all' });
    const attDd = void 0 || ddF('tmavatt', 'Attendance', [['all', 'All', base.length]].concat(ATTK.map(([k, l]) => [k, l, base.filter((s) => s.att.status === k).length])), attCur, 'tmAvAttC', { on: attCur !== 'all' });
    // ---- attendance breakdown: one compact distribution bar, always visible ----
    const ATC = { in: '#1f9d55', late: '#e0a020', nci: '#e8833a', absent: '#c8423b', leave: '#7f9cd6', off: '#c3cad8' };
    const cnt = ATTK.map(([k, l]) => ({ k, l, n: base.filter((s) => s.att.status === k).length }));
    const tot = Math.max(1, base.length);
    const pc = (n) => Math.round(n / tot * 100);
    const brk = `<div class="tm14-ab2" aria-label="Attendance today"><div class="ts7-stack tm12-stack" role="list">${cnt.filter((x) => x.n).map((x) => `<button role="listitem" data-act="tmAvAttOnly" data-v="${x.k}" class="${attCur === x.k ? 'on' : ''}" style="flex:${x.n} 1 0;background:${ATC[x.k]}" title="${esc(x.l)}: ${x.n} SEs (${pc(x.n)}%) · show only these">${pc(x.n) >= 6 ? pc(x.n) + '%' : ''}</button>`).join('')}</div>
      <div class="ts8-leg">${cnt.map((x) => `<button data-act="tmAvAttOnly" data-v="${x.k}" class="${attCur === x.k ? 'on' : ''}" ${x.n ? '' : 'disabled'}><i style="background:${ATC[x.k]}"></i>${esc(x.l)} <b class="num ${x.k === 'absent' && x.n ? 'neg' : ''}">${x.n}</b><span class="muted">· ${pc(x.n)}%</span></button>`).join('')}</div></div>`;
    // ---- list ----
    const actL = (s) => (on(s) ? (actK(s) === 'unknown' ? 'Status unknown' : (P.ACT[actK(s)] || ['—'])[0]) : '');
    // three separate facts: attendance (check-in) · field activity (latest app event) · last GPS (age); a missing GPS never reads as idle or absent
    const locL = (s) => (!on(s) ? '' : s.act.gpsAgo == null ? 'No location received' : gpsK(s) === 'stale' ? `Location outdated · updated ${s.act.gpsAgo} min ago` : `Location updated ${s.act.gpsAgo} min ago`);
    const attL = (s) => (on(s) ? `${s.att.status === 'late' ? 'Late' : 'Checked in'} ${esc(P.tmClk ? P.tmClk(s.att.time) : s.att.time)}${s.att.out ? ' · out ' + esc(P.tmClk ? P.tmClk(s.att.out) : s.att.out) : ''}` : ATTL[s.att.status]);
    const why = (s) => { const x = im(s); return away(s) ? (x.pri ? `${x.pri} priority visit${x.pri > 1 ? 's' : ''} at risk` : 'Planned work at risk') : s.att.status === 'late' ? 'Late start · plan at risk' : x.noAct ? 'No visit or call logged yet' : 'Priority visits overdue'; };
    const stT = (s) => { const t = { in: 'pos', late: 'warn', nci: 'warn', absent: 'crit', leave: '', off: '' }[s.att.status]; const l = on(s) ? actL(s) : ATTL[s.att.status]; return `<span class="tm14-lst ${t}">${esc(l)}</span>`; };
    const urg = new Set(rows.filter(attn).sort((a, b) => (im(b).pri || 0) - (im(a).pri || 0) || (im(b).score || 0) - (im(a).score || 0)).slice(0, 2).map((s) => s.id));
    const li = rows.slice().sort((a, b) => urg.has(b.id) - urg.has(a.id)).slice(0, 150).map((s) => { const e = P.bxEx ? P.bxEx(s) : { done: 0, planned: 0 }; const g = gpsK(s); const at = urg.has(s.id);
      return `<button class="av-li tm14-li ${sel && sel.id === s.id ? 'on' : ''} ${at ? 'attn' : ''}" data-act="bxSel" data-se="${s.id}" id="avli-${s.id}" ${at ? `title="Needs attention · ${esc(why(s))}"` : ''}>
        ${P.av(s.name, s.photo, 'sm tm2-av')}<span class="r1"><b class="nm">${esc(s.name)}</b>${(() => { const a = s.att.status; const k = !on(s) ? (a === 'absent' || a === 'nci' ? 'crit' : 'mute') : a === 'late' ? 'warn' : actK(s) === 'idle' ? 'warn' : actK(s) === 'visit' ? 'pos' : actK(s) === 'unknown' ? 'mute' : 'info'; const l = !on(s) ? ATTL[a] : a === 'late' ? `Late · ${actL(s)}` : actL(s); return `<span class="tm2-st ${k}"><i></i>${esc(l)}</span>`; })()}</span>
        <span class="r2">${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))}${on(s) ? ` · in ${esc(P.tmClk ? P.tmClk(s.att.time) : s.att.time)}` : ''}</span>
        ${e.planned ? `<span class="r3 tm2-vp"><span class="v"><b class="num">${e.done}</b>/${e.planned} visits</span><span class="bar"><i style="width:${Math.min(100, (e.done / e.planned) * 100).toFixed(0)}%"></i></span></span>` : `<span class="r3 tm2-vp none">No beat plan today</span>`}
        ${at ? `<span class="r4">${P.ic('alert').replace('<svg ', '<svg style="width:12px;height:12px;flex:none" ')}${esc(why(s))}</span>` : ''}</button>`; }).join('');
    const list = `<div class="av-l"><label class="ts13-q av-q">${P.ic('search')}<span class="sr">Search SEs</span><input id="tm-avq" data-in="tmAvQ" value="${esc(A.q)}" placeholder="Search SE, ID or store"></label>
      <div class="av-ll">${li || P.empty('No SEs match', 'Change the activity or attendance filter.', 'users')}${rows.length > 150 ? `<div class="note">Showing 150 of ${rows.length} · search to narrow.</div>` : ''}</div></div>`;
    // ---- map: the same live map as Beat Plans · Field Activity (real base map, small pins, groups of 3+, snapshot + Track Activity) ----
    const dots = rows.filter((s) => (P.bxOnMap ? P.bxOnMap(s) : on(s) && s.act.gpsAgo != null));
    const noLoc = rows.length - dots.length;
    const mapH = P.bxMapSlot ? `<div class="av-lm">${P.bxMapSlot(rows)}</div>` : '';
    const panel = `<div class="av-mp z av-cnt" title="${noLoc ? `${noLoc} in this list aren’t on the map · not working today or no location received. ` : ''}Select an SE to zoom to their location."><b>${dots.length} SE${dots.length === 1 ? '' : 's'} on the map</b></div>`;
    const ws = `<section class="card av-ws tm14-av"><div class="tm5-ch"><div><h3>Live Team Availability</h3></div><div class="acts"></div></div>${brk}
      <div class="av-g">${list}<div class="av-m">${mapH}${panel}</div></div></section>`;
    return avInterventions(base) + ws; // 17 Nov comment: Planned work at risk today comes first
  }
  function avPanel(s, A) {
    const e = P.bxEx(s); const g = gpsK(s); const V = P.bxVST || {}; const v = A.stop && e.vs.find((x) => x.id === A.stop); const m = v && D.mechById[v.mech]; const it = v && v.interaction && D.intById[v.interaction];
    const loc = !on(s) ? 'Not working today · no location' : g === 'none' ? 'No location received yet' : `Last GPS ${P.ago(s.act.gpsAgo)}`;
    return `<div class="av-mp anch" data-se="${s.id}"><i class="av-tip"></i><div class="h">${P.av(s.name, s.photo, 'sm')}<div><b>${esc(s.name)}</b><span>${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))} · ${esc((P.ATT[s.att.status] || [''])[0])}${s.att.time ? ' ' + s.att.time : ''}${on(s) && actK(s) !== 'unknown' ? ` · ${esc((P.ACT[actK(s)] || [''])[0])}` : ''}</span><span class="${g === 'stale' || g === 'none' ? 'warn-t' : ''}">${loc}</span></div><button class="btn xs icon ghost" data-act="tmAvSel" data-se="" aria-label="Close" title="Close · keeps the current zoom">${P.ic('x')}</button></div>
      <div class="k"><div><span>Planned</span><b>${e.planned}</b></div><div><span>Completed</span><b>${e.done}</b></div><div><span>Pending</span><b>${e.remain}</b>${e.od ? `<i class="neg">${e.od} overdue</i>` : ''}</div></div>
      ${v ? `<div class="st"><div class="row gap6" style="flex-wrap:wrap"><b>${esc(m.name)}</b>${P.badge((V[v.status] || [v.status])[0], (V[v.status] || ['', ''])[1], true)}</div><span>${v.time} · ${esc(v.objective)}</span>${it ? `<span>Checked in ${it.time} · ${it.dur} min · ${esc(it.outcome)}</span>` : ''}</div>` : ''}
      <div class="a">${s.att.status !== 'leave' && s.att.status !== 'off' ? `<button class="btn xs" data-act="call" data-se="${s.id}">${P.ic('phone')}Call</button><button class="btn xs" data-act="tmAtNudge" data-se="${s.id}">${P.ic('send')}Nudge</button>` : ''}<a class="btn xs" href="${P.L.se(s.id)}">Profile</a><a class="btn xs" href="${P.L.beat(s.id)}">Beat plan</a>${e.planned ? `<button class="btn xs dark" data-act="drawer" data-n="bxJourney" data-se="${s.id}">View progress</button>` : ''}</div></div>`;
  }
  P.A.tmAvAct = (d) => { P.S.tm.av.act = d.v; };
  P.C.tmAvActC = (v) => { P.S.tm.av.act = v; };
  P.C.tmAvAttC = (v) => { P.S.tm.av.att = v === 'all' ? [] : [v]; };
  P.A.tmAvAtt = (d) => { const a = P.S.tm.av.att; const i = a.indexOf(d.v); if (i >= 0) a.splice(i, 1); else a.push(d.v); P.keepPop = true; };
  P.A.tmAvAttX = () => { P.S.tm.av.att = []; P.keepPop = true; };
  P.A.tmAvAttOnly = (d) => { const A = P.S.tm.av; A.att = A.att.length === 1 && A.att[0] === d.v ? [] : [d.v]; A.act = 'all'; P.S.pop = null; };
  P.I.tmAvQ = (v) => { P.S.tm.av.q = v; };
  // team map: selecting an SE moves the camera to their marker (no route view); the popup anchors to the marker
  const AV_AR = 1.6;
  P.A.tmAvSel = (d) => { const A = P.S.tm.av; P.S.bx = P.S.bx || {}; const X = P.S.bx; X.vbs = X.vbs || {};
    if (!d.se) { A.sel = null; A.stop = null; return; } // close popup: keep zoom and position
    const s = D.seById[d.se]; A.sel = d.se; A.stop = null;
    if (!s || !on(s) || s.act.gpsAgo == null) return; // no location: select in the list, keep the camera
    const cur = (X.vbCur && X.vbCur.av) || [-2, -2, 104, 104 / AV_AR]; const w = Math.min(cur[2], 18), h = w / AV_AR;
    const to = [s.pos.x - w * 0.5, s.pos.y - h * 0.72, w, h]; // marker sits low so its popup fits above it
    X.vbs.av = cur.slice(); X.avAnim = { from: cur.slice(), to };
  };
  P.A.tmAvReset = () => { const A = P.S.tm.av; A.sel = null; A.stop = null; if (P.S.bx && P.S.bx.vbs) delete P.S.bx.vbs.av; };
  P.onMapZoom = () => {};
  const avPos = () => {
    if (typeof document === 'undefined') return; const pop = document.querySelector('.av-mp.anch'); if (!pop) return;
    const wrap = pop.closest('.av-m'); const g = wrap && wrap.querySelector(`svg[data-mapk="av"] g[data-se="${pop.dataset.se}"]`); const mw = wrap && wrap.querySelector('.bx-mapw');
    if (!g || !mw) { pop.style.left = '12px'; pop.style.top = '12px'; pop.classList.add('free'); pop.style.visibility = 'visible'; return; }
    const r = g.getBoundingClientRect(), W = mw.getBoundingClientRect(); const cx = r.left + r.width / 2 - W.left, top = r.top - W.top; const pw = pop.offsetWidth, ph = pop.offsetHeight;
    let left = cx - pw / 2, y = top - ph - 12, below = false; if (y < 8) { y = r.bottom - W.top + 12; below = true; }
    left = Math.max(8, Math.min(W.width - pw - 8, left)); pop.style.left = left + 'px'; pop.style.top = Math.max(8, Math.min(W.height - ph - 8, y)) + 'px';
    pop.classList.toggle('below', below); const tip = pop.querySelector('.av-tip'); if (tip) tip.style.left = Math.max(16, Math.min(pw - 16, cx - left)) + 'px'; pop.style.visibility = 'visible';
  };
  P.onMapPan = (k) => { if (k === 'av') avPos(); };
  P.after.push(() => {
    if (typeof document === 'undefined' || !P.R || P.R.name !== 'team') return; const X = P.S.bx || {}; const an = X.avAnim;
    const svg = document.querySelector('svg.bx-svg[data-mapk="av"]');
    if (an && svg) { X.avAnim = null; const t0 = performance.now(), D0 = 520; const ease = (t) => 1 - Math.pow(1 - t, 3);
      const step = (now) => { const t = Math.min(1, (now - t0) / D0), k = ease(t); const v = an.from.map((a, i) => a + (an.to[i] - a) * k); svg.setAttribute('viewBox', v.map((n) => n.toFixed(3)).join(' ')); avPos();
        if (t < 1) requestAnimationFrame(step); else { X.vbs = X.vbs || {}; X.vbs.av = an.to; P.render(); } };
      const pop = document.querySelector('.av-mp.anch'); if (pop) pop.style.visibility = 'hidden'; requestAnimationFrame(step); return; }
    avPos();
  });
  P.A.tmAvStop = (d) => { const A = P.S.tm.av; A.stop = A.stop === d.id ? null : d.id; };
  // reassignment lives in Beat Plans: open the SE’s plan with the reassign flow and their open visits pre-selected
  P.A.tmToRe = (d) => { P.S.drawer = null; P.S.modal = null; P.S.pop = null; P.go(P.L.beat(d.se)); }; // view only · CMs can't reassign visits

  /* AI coverage interventions · four cards, ranked by urgency, customer priority, commitments and available cover (not by count) */
  /* Attendance & tracking › planned work at risk (16 Nov, phase 2): what today's absences and inactivity do to planned visits
     and customers. Contact only (Call SE / Send nudge); no cover or reassignment (client, 12 Nov). Missing GPS is never
     treated as idle or absent. */
  function avInterventions(base) {
    const rows = base.filter((s) => (away(s) && s.att.status !== 'leave' && s.att.status !== 'off') || s.att.status === 'late').map((s) => ({ s, im: impact(s) })).filter((r) => r.im.any);
    const quiet = base.filter((s) => on(s) && impact(s).noAct).map((s) => ({ s, im: impact(s), b: D.beats[s.id] }));
    const mechN = (rs) => P.uniq([].concat(...rs.map((r) => r.im.visits.map((v) => v.mech).concat(r.im.fu.map((m) => m.id))))).length;
    const pv = rows.filter((r) => r.im.pri); const priN = P.sum(pv, (r) => r.im.pri);
    const vr = rows.filter((r) => r.im.visits.length); const visN = P.sum(vr, (r) => r.im.visits.length);
    const fr = rows.filter((r) => r.im.fu.length + r.im.tasks.length); const fuN = P.sum(fr, (r) => r.im.fu.length + r.im.tasks.length); const hvN = P.sum(fr, (r) => r.im.hv.length);
    const qV = P.sum(quiet, (r) => r.b.visits.filter((v) => v.status !== 'done' && v.status !== 'inprogress').length);
    const nci = base.filter((s) => s.att.status === 'nci'); const pastCut = Math.max(0, D.nowMin - toMinT(AT.rep()));
    const noLoc = base.filter((s) => on(s) && (gpsK(s) === 'none' || gpsK(s) === 'stale'));
    const ids = (xs) => xs.map((r) => (r.s || r).id).join(',');
    void priN; void mechN; void pastCut;
    const fpOf = (xs) => xs.map((r) => r.s || r);
    const C = [
      { k: 'quiet', n: quiet.length, h: `${P.num(quiet.length)} SE${quiet.length === 1 ? '' : 's'} checked in, nothing logged`, d: `${P.num(qV)} planned visits not started`, xs: fpOf(quiet), cta: 'Send nudge', a: `data-act="modal" data-n="nudge" data-ses="${ids(quiet)}" data-text="${esc('I can’t see a visit or call from you yet today. Please start your planned visits and log them in the app, or call me if you’re stuck.')}"` },
      { k: 'fu', n: fuN, h: `${P.num(fuN)} customer follow-up${fuN === 1 ? '' : 's'} due`, d: `With SEs not working today${hvN ? ` · ${hvN} high value` : ''}`, xs: fpOf(fr), cta: 'See customers', a: `data-act="drawer" data-n="tmAff" data-ids="${ids(fr)}"` },
      { k: 'gps', n: noLoc.length, h: `${P.num(noLoc.length)} SE${noLoc.length === 1 ? '' : 's'} with an old location`, d: `No GPS update for ${AT.STALE}+ min`, xs: noLoc, cta: 'Send nudge', a: `data-act="modal" data-n="nudge" data-ses="${ids(noLoc)}" data-text="${esc('Your location hasn’t updated for a while. Please open the app so your visits sync.')}"` },
    ].filter((c) => c.n); void vr; void visN; void nci;
    if (!C.length) return '';
    const fp = (xs) => `<span class="av3-fp">${xs.slice(0, 5).map((s) => P.av(s.name, s.photo, 'sm')).join('')}${xs.length > 5 ? `<em>+${xs.length - 5} others</em>` : ''}</span>`;
    return `<section class="cx-aid cx-oi av3 av3ai"><div class="cx-aid-h">${ic5('sparkle', 16)}<div class="t"><b class="cx-oi-t">Needs a nudge today</b></div></div>
      <div class="av3-g">${C.map((c) => `<div class="av3-c"><b>${esc(c.h)}</b><small>${esc(c.d)}</small><div class="av3-f">${fp(c.xs)}<button class="linkbtn av3-cta" ${c.a}>${esc(c.cta)}${sm('right', 12)}</button></div></div>`).join('')}</div></section>`;
  }
  const toMinT = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
  P.css(`
  .r-team .av-ws{padding:0!important;overflow:visible}
  .r-team .av-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:14px 20px 10px}.r-team .av-h h3{margin:0;font-size:16px;font-weight:600;color:#14224a}.r-team .av-h .sub{font-size:12.5px;color:#6d7794;margin-top:2px}.r-team .av-h .sp{flex:1}
  .r-team .av-dd{position:relative}.r-team .av-dd .btn.on{background:#eef3fd;border-color:#bfd0f3;color:#163a7f}
  .r-team .av-pop{min-width:230px;right:0;left:auto;top:calc(100% + 4px);z-index:60}.r-team .av-pf{padding:6px 10px;border-top:1px solid #eef0f4}
  .r-team .av-sum .h{font-size:12px;color:#6d7794;padding:8px 12px 6px}.r-team .av-sum button{display:flex;align-items:center;gap:8px;width:100%;border:0;background:none;font:inherit;font-size:13px;padding:7px 12px;cursor:pointer;text-align:left}.r-team .av-sum button:hover{background:#f6f8fc}.r-team .av-sum button span{flex:1}.r-team .av-sum button b{font-weight:600;color:#14224a}
  .r-team .av-sum .d{width:8px;height:8px;border-radius:50%;background:#a3acc4}.r-team .av-sum .d.pos{background:#17895c}.r-team .av-sum .d.warn{background:#e8833a}.r-team .av-sum .d.crit{background:#dc2626}.r-team .av-sum .d.info{background:#4f86ef}.r-team .av-sum .f{font-size:11.5px;color:#6d7794;padding:6px 12px 10px;border-top:1px solid #eef0f4}
  .r-team .av-chips{display:flex;gap:6px;flex-wrap:nowrap;overflow-x:auto;padding:0 20px 12px;scrollbar-width:thin}
  .r-team .av-chips button{flex:none;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border:1px solid #e3e7ef;border-radius:99px;background:#fff;font:inherit;font-size:12.5px;color:#3a4256;cursor:pointer;white-space:nowrap}
  .r-team .av-chips button b{font-size:11px;font-weight:600;color:#5b6475;background:#eef1f6;border-radius:99px;padding:1px 6px}.r-team .av-chips button:hover{background:#f6f8fc}
  .r-team .av-chips button.on{background:#eef3fd;border-color:#bfd0f3;color:#163a7f;font-weight:600}.r-team .av-chips button.on b{background:#163a7f;color:#fff}
  .r-team .av-g{display:grid;grid-template-columns:minmax(280px,3fr) minmax(0,7fr);border-top:1px solid #eef0f4;min-height:560px}
  .r-team .av-l{display:flex;flex-direction:column;gap:8px;padding:12px;border-right:1px solid #eef0f4;max-height:620px;min-width:0}.r-team .av-q,.r-team .av-q input{width:100%}
  .r-team .av-ln{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#6d7794;padding:0 4px}.r-team .av-ln svg{width:12px;height:12px}
  .r-team .av-ll{overflow:auto;flex:1;display:flex;flex-direction:column;margin:0 -4px}
  .r-team .av-li{display:flex;flex-direction:column;gap:2px;text-align:left;border:0;background:none;font:inherit;padding:8px;border-radius:8px;cursor:pointer;border-bottom:1px solid #f1f3f7}.r-team .av-li:hover{background:#f6f8fc}.r-team .av-li.on{background:#eef3fd}
  .r-team .av-li .t{display:flex;align-items:center;gap:6px}.r-team .av-li .t b{font-size:13px;font-weight:600;color:#14224a}.r-team .av-li .t .sp{flex:1}.r-team .av-li .t .v{font-size:11.5px;color:#6d7794;font-variant-numeric:tabular-nums}
  .r-team .av-li .s{font-size:11.5px;color:#6d7794;display:flex;gap:8px;align-items:baseline}.r-team .av-li .s .lx{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.r-team .av-li .lg{flex:none}.r-team .av-li .la.late{color:#b45309}.r-team .av-li .la.nci,.r-team .av-li .la.absent{color:#c8423b}.r-team .av-li .lg{font-size:11px;color:#8a93a6}.r-team .av-li .lg.stale,.r-team .av-li .lg.none{color:#b45309}
  .r-team .av-dot{width:7px;height:7px;border-radius:50%;background:#dc2626;display:inline-block}
  .r-team .av-m{position:relative;min-width:0;display:flex;flex-direction:column}.r-team .av-m .bx-mapw{height:560px}
  .r-team .av-lm{position:relative;height:600px;min-width:0}.r-team .av-lm>.bx-lmap{position:absolute;inset:0}.r-team .av-mp.av-cnt{left:auto;right:12px;top:12px;bottom:auto;z-index:900;pointer-events:none}
  .r-team .av-m .bx-leg{display:flex;flex-wrap:wrap;gap:4px 12px;padding:8px 14px;font-size:11.5px;color:#6d7794;border-top:1px solid #eef0f4}.r-team .av-m .bx-leg span{display:inline-flex;align-items:center;gap:5px}.r-team .av-m .bx-leg .sp{flex:1}
  .r-team .av-m .bx-leg .d{width:9px;height:9px;border-radius:50%;display:inline-block}.r-team .av-m .bx-leg .d.hol{background:#fff;border:1.5px solid #e8833a}.r-team .av-m .bx-leg .pl{width:16px;border-top:2px dashed #7d8aa6;display:inline-block}.r-team .av-m .bx-leg .ac{width:16px;border-top:2px solid #163a7f;display:inline-block}.r-team .av-m .bx-leg .dia{width:8px;height:8px;background:#7c5ce8;transform:rotate(45deg);display:inline-block}
  .r-team .av-mp{position:absolute;top:12px;left:12px;width:300px;max-width:calc(100% - 24px);background:#fff;border:1px solid #e3e7ef;border-radius:12px;box-shadow:0 6px 24px rgba(20,34,74,.12);padding:12px 14px;display:flex;flex-direction:column;gap:10px;font-size:12.5px}
  .r-team .av-mp.z{gap:2px;color:#6d7794;width:auto;padding:8px 12px;border-radius:10px}
  .r-team .av-mp.anch{visibility:hidden;z-index:6}.r-team .av-mp .av-tip{position:absolute;bottom:-7px;width:12px;height:12px;background:#fff;border-right:1px solid #e3e7ef;border-bottom:1px solid #e3e7ef;transform:translateX(-50%) rotate(45deg)}.r-team .av-mp.below .av-tip{bottom:auto;top:-7px;transform:translateX(-50%) rotate(225deg)}.r-team .av-mp.free .av-tip{display:none}
  .r-team .av-reset{position:absolute;left:12px;top:516px;z-index:5;display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border:1px solid #e3e7ef;border-radius:8px;background:#fff;box-shadow:0 2px 10px rgba(20,34,74,.1);font:inherit;font-size:12.5px;font-weight:600;color:#2f2a7a;cursor:pointer}.r-team .av-reset svg{width:14px;height:14px}.r-team .av-reset:hover{background:#f4f3fd}.r-team .av-mp.z b{color:#14224a}
  .r-team .av-mp .h{display:flex;align-items:flex-start;gap:10px}.r-team .av-mp .h>div{flex:1;display:flex;flex-direction:column;gap:3px}.r-team .av-mp .h b{font-size:14px;color:#14224a}.r-team .av-mp .h span{color:#6d7794;font-size:12px}
  .r-team .av-mp .k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.r-team .av-mp .k>div{display:flex;flex-direction:column}.r-team .av-mp .k span{font-size:11px;color:#6d7794}.r-team .av-mp .k b{font-size:15px;font-weight:600;color:#14224a}.r-team .av-mp .k i{font-style:normal;font-size:11px}
  .r-team .av-mp .st{display:flex;flex-direction:column;gap:3px;padding:8px 10px;background:#f6f8fc;border-radius:8px}.r-team .av-mp .st span{color:#5b6478}.r-team .av-mp .a{display:flex;gap:6px;flex-wrap:wrap}
  .r-team .av-iv{padding:16px 20px!important}
  .r-team .av-ih{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:12px}.r-team .av-ih h3{margin:0;font-size:15px;font-weight:600;color:#14224a;display:inline-flex;align-items:center;gap:7px}.r-team .av-ih h3::before{content:'✦';color:#7c5ce8;font-size:12px}.r-team .av-ih .muted{font-size:12.5px}
  .r-team .av-ras{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
  .r-team .av-c{display:flex;flex-direction:column;gap:6px;padding:12px 14px;border-radius:10px;background:linear-gradient(135deg,#f6f2ff 0%,#fbf7fb 55%,#fff8ea 100%);border:1px solid #e4dcfa;min-height:128px;box-sizing:border-box}
  .r-team .av-c .h{display:flex;align-items:flex-start;gap:8px;justify-content:space-between}.r-team .av-c .h b{font-size:13.5px;font-weight:600;color:#14224a;line-height:1.35}
  .r-team .av-c .tp{flex:none;font-size:10.5px;font-weight:600;color:#6b4fd8;background:rgba(124,92,232,.1);border-radius:999px;padding:2px 8px;white-space:nowrap}
  .r-team .av-c p{margin:0;flex:1;font-size:12.5px;line-height:1.45;color:#4b5468}.r-team .av-c .btn{align-self:flex-start;color:#163a7f;border-color:#c9d6f2;background:#fff}.r-team .av-c.z{opacity:.6}
  @media (max-width:1100px){.r-team .av-g{grid-template-columns:minmax(0,1fr)}.r-team .av-l{border-right:0;border-bottom:1px solid #eef0f4;max-height:340px}.r-team .av-ras{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media (max-width:640px){.r-team .av-reset{top:336px}.r-team .av-m .bx-mapw{height:380px}.r-team .av-mp{position:static;width:auto;max-width:none;box-shadow:none;border-width:1px 0 0;border-radius:0}.r-team .av-ras{grid-template-columns:minmax(0,1fr)}}
  `);
  P.C.tmAtGps = (v) => { location.hash = P.href({ gps: v || null }); return false; };
  const attBulk = [{ l: 'Send attendance follow-up', act: 'tmAtBulkNudge', icon: 'send' }, { l: 'Review affected plans', act: 'tmAtBulkAff', icon: 'route' }];
  P.A.tmAtBulkNudge = (d) => { P.S.modal = { n: 'tmInstr', ids: d.ids, k: 'att:' + D.now.toDateString() }; };
  P.A.tmAtBulkAff = (d) => { P.S.drawer = { n: 'tmAff', ids: d.ids }; };
  P.A.tmAtCsv = (d) => {
    const rows = P.list(d.ids).map((id) => D.seById[id]).filter(Boolean);
    const head = ['SE', 'ID', 'Store', 'Attendance', 'Check-in', 'Activity', 'Last GPS (min)', 'Planned', 'Completed', 'Visits needing cover', 'Commitments due'];
    const csv = [head].concat(rows.map((s) => { const i = impact(s); return [s.name, s.id, P.storeName(s.store), P.ATT[s.att.status][0], s.att.time || '', actK(s) ? (ACTK.find((x) => x[0] === actK(s)) || [0, ''])[1] : '', on(s) && s.act.gpsAgo != null ? s.act.gpsAgo : '', D.beats[s.id].visits.length, planNN(s).done, i.visits.length, i.fu.length + i.tasks.length]; }))
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `attendance-today-${rows.length}.csv`; document.body.appendChild(a); a.click(); a.remove(); P.toast(`Downloaded ${rows.length} SEs as CSV`); } catch (e) { /* no DOM */ }
    return false;
  };

  /* affected work · one or many SEs */
  P.drawers.tmAff = (m) => {
    fresh(); const xs = P.list(m.ids).map((id) => D.seById[id]).filter(Boolean);
    const one = xs.length === 1;
    const sec = (s) => {
      const im = impact(s); const cv = cover(s); const b = D.beats[s.id];
      const vrow = (v) => { const mc = D.mechById[v.mech]; return `<div class="li"><span class="num at-tm">${v.time}</span><div class="lm"><div class="lt"><a href="${P.L.mech(mc.id)}">${esc(mc.name)}</a>${v.prio === 'High' ? P.badge('Priority', 'crit') : ''}${P.badge(VT[v.type] || 'Visit', 'out')}${v.status !== 'planned' ? P.badge(v.status === 'missed' ? 'Missed' : 'Skipped', 'warn') : ''}</div><div class="ls">${esc(v.objective)} · ${esc(v.why)}</div></div><b class="num small" title="Estimated potential, not sales">est. ${P.inr(v.expected)}</b></div>`; };
      const head = `<div class="at-ah">${P.av(s.name, s.photo, 'sm')}<div><b>${esc(s.name)}</b><span>${esc(s.id)} · ${esc(P.storeName(s.store))}</span></div>${P.attB(s)}</div>`;
      if (!im.any) return `${head}<p class="pi-p muted">${planNN(s).n && planNN(s).done === planNN(s).n ? 'All planned visits are already done.' : on(s) ? 'Working normally · nothing affected.' : 'No visits or customer commitments due today.'}</p>`;
      const done = b.visits.filter((v) => v.status === 'done').length;
      return `${head}<p class="pi-p">${esc(caseWhy(s, im))}${done ? ` ${done} visit${done > 1 ? 's were' : ' was'} completed before this.` : ''}</p>
        ${im.visits.length ? `<div class="sec-t">Planned visits affected · ${im.visits.length}</div><div class="list">${im.visits.map(vrow).join('')}</div>` : ''}
        
        ${im.fu.length || im.tasks.length ? `<div class="sec-t">Customer commitments due · ${im.fu.length + im.tasks.length}</div><div class="list">${im.fu.map((x) => `<div class="li"><div class="lm"><div class="lt"><a href="${P.L.mech(x.id)}">${esc(x.name)}</a>${x.potential === 'High' ? P.badge('High value', 'gold') : ''}${P.badge(esc(x.followUp.due), /Overdue/.test(x.followUp.due) ? 'crit' : 'warn')}</div><div class="ls">${esc(x.followUp.note)}</div></div></div>`).join('')}${im.tasks.map((t) => `<div class="li"><div class="lm"><div class="lt"><span>${esc(t.title)}</span>${P.badge(esc(t.due), t.due === 'Overdue' ? 'crit' : 'warn')}</div><div class="ls">Task from ${esc(t.from)}</div></div></div>`).join('')}</div>` : ''}
        <div class="row wrap gap8 mt8">${b.visits.length ? `<a class="btn sm" href="${P.L.beat(s.id)}">Beat plan calendar</a>` : ''}${s.att.status !== 'leave' && s.att.status !== 'off' ? `<button class="btn sm ghost" data-act="call" data-se="${s.id}">${sm('phone')}Call ${esc(s.name.split(' ')[0])}</button><button class="btn sm ghost" data-act="tmAtNudge" data-se="${s.id}">${sm('send')}Send nudge</button>` : ''}</div>`;
    };
    const withWork = xs.filter((s) => impact(s).any);
    return { title: one ? 'Affected work · ' + esc(xs[0].name) : `Affected plans · ${xs.length} SEs`, sub: `Today · ${hm2(leftMin())} of working time left${one ? '' : ` · ${withWork.length} with work at risk`}`, wide: true,
      body: (one ? xs : withWork.concat(xs.filter((s) => !impact(s).any))).map((s) => `<div class="at-asec">${sec(s)}</div>`).join('') || P.empty('Nothing affected', '', 'check') };
  };

  // 17 Nov (client-confirmed): no one-day cover reassignment. Leave is approved in Darwinbox; the AI beat plan reschedules the SE's customers.

  P.css(`
  .at-sum{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}
  .at-g{padding:14px 16px}.at-gh{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:10px}.at-gh h2{margin:0;font-size:14px;font-weight:700}
  .at-row{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}
  a.at-s{display:flex;flex-direction:column;gap:1px;padding:8px 9px;border:1px solid var(--line);border-radius:10px;color:inherit;text-decoration:none;min-width:0;transition:background .12s,border-color .12s}
  a.at-s:hover{background:var(--surface-2)}a.at-s.on{border-color:var(--blue);background:#eef3fd;box-shadow:inset 0 0 0 1px var(--blue)}
  a.at-s b{font-size:19px;font-weight:800;line-height:1.15}a.at-s span{font-size:11.5px;font-weight:600;color:var(--body);line-height:1.25}a.at-s i{font-style:normal;font-size:10.5px;color:var(--muted);line-height:1.25}
  a.at-s.crit b{color:var(--red-600)}a.at-s.warn b{color:#b26a00}a.at-s.pos b{color:var(--green)}a.at-s.mute b{color:var(--muted)}
  .at-note{margin-top:8px;font-size:11.5px;color:var(--muted);display:flex;flex-wrap:wrap;gap:4px;align-items:center}.at-note .note{font-size:11.5px}
  .at-pn{display:flex;gap:6px;align-items:center;font-size:12px;color:var(--muted);margin-top:-6px}
  .at-xs{display:flex;flex-direction:column;gap:8px}
  .at-x{display:flex;gap:14px;align-items:flex-start;border:1px solid var(--line);border-radius:10px;padding:10px 12px}
  .at-xm{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}.at-xt{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.at-xt b{font-size:13.5px}
  .at-x p{margin:0;font-size:13px;line-height:1.45}.at-xc{font-size:12px;color:var(--muted);display:flex;gap:5px;align-items:center;flex-wrap:wrap}.at-xc .neg{color:var(--red-600);font-weight:600}
  .at-xa{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;flex:none;max-width:360px}
  button.at-pp{border:0;background:#fdecea;color:var(--red-600);font:inherit;font-size:12px;font-weight:700;border-radius:999px;padding:3px 9px;cursor:pointer;white-space:nowrap}button.at-pp:hover{background:#fbd9d5}
  .at-tbl td{vertical-align:middle}.at-tbl th{white-space:nowrap}.at-tbl td .who{min-width:170px}
  .at-ah{display:flex;align-items:center;gap:10px;margin-bottom:6px}.at-ah>div{display:flex;flex-direction:column;flex:1}.at-ah span{font-size:11.5px;color:var(--muted)}
  .at-asec{padding:4px 0 16px;border-bottom:1px solid var(--line);margin-bottom:14px}.at-asec:last-child{border-bottom:0}
  .at-tm{width:44px;flex:none;font-size:12px;color:var(--muted)}
  .at-cl{max-height:220px;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:0 8px}.at-ck{cursor:pointer;gap:10px;align-items:center}
  @media (max-width:1180px){.at-sum{grid-template-columns:1fr}}
  @media (max-width:640px){.at-row{grid-template-columns:repeat(3,minmax(0,1fr))}.at-x{flex-direction:column}.at-xa{justify-content:flex-start;max-width:none}}
  `);

  /* --- Coaching: who is flagged and why (snapshot strip above the call-analysis view) --- */
  function coachTop(ses) {
    const fl = ses.filter((s) => s.coaching); if (!ses.length) return '';
    const R = [['Rarely pitches Partnr', 'partnr', (s) => s.quality.pitchPartnr < 0.34], ['Short visits', 'clock', (s) => s.quality.shortVisits >= 5], ['Order not asked', 'cart', (s) => s.quality.askOrder < 0.45], ['New SE below pace', 'userplus', (s) => s.band === 'new' && s.pace < P.cfg('bucket_red_below')]];
    return sec5('Who needs coaching', `${P.num(fl.length)} of ${P.num(ses.length)} SEs flagged · prompts to review, not penalties`, `<a class="tm5-va" href="${seList(fl, 'Coaching required')}">Open ${P.num(fl.length)} SEs ${ic5('out', 12)}</a>`,
      strip([{ l: 'Flagged for coaching', v: P.num(fl.length), s: `${P.pct(fl.length / Math.max(1, ses.length))} of the team`, icon: 'flag', tone: fl.length ? 'warn' : '', href: seList(fl, 'Coaching required') }]
        .concat(R.map(([l, icon, f]) => { const xs = fl.filter(f); return { l, v: P.num(xs.length), s: 'flagged SEs', icon, href: seList(xs, 'Coaching · ' + l), t: 'Thresholds illustrative' }; })), 'five'), 'tm5-coach');
  }

  /* --- Coaching required --- */
  const coachReasons = (s) => [s.quality.pitchPartnr < 0.34 && 'Rarely pitches Partnr (' + P.pct(s.quality.pitchPartnr) + ')', s.quality.shortVisits >= 5 && s.quality.shortVisits + ' short visits this week', s.quality.askOrder < 0.45 && 'Order not asked in ' + P.pct(1 - s.quality.askOrder) + ' of visits', s.band === 'new' && s.pace < P.cfg('bucket_red_below') && 'New SE below pace · coach, don’t chase'].filter(Boolean);
  function vCoaching(ses) {
    const list = ses.filter((s) => s.coaching);
    const cols = [
      { k: 'name', l: 'Sales Executive', lock: 1, v: (s) => s.name, r: (s) => P.who(s) },
      { k: 'why', l: 'Flagged for', nosort: 1, cls: 'wrap', r: (s) => coachReasons(s).map((x) => P.badge(esc(x), 'warn')).join(' ') },
      { k: 'band', l: 'Band', v: (s) => s.band, r: (s) => P.bandB(s.band) },
      { k: 'pitch', l: 'Partnr pitched', num: 1, v: (s) => s.quality.pitchPartnr, r: (s) => P.pct(s.quality.pitchPartnr) },
      { k: 'avg', l: 'Avg visit', num: 1, v: (s) => s.quality.avgVisitMin, r: (s) => s.quality.avgVisitMin + ' min' },
      { k: 'tasks', l: 'Coaching tasks', num: 1, v: (s) => D.tasks.filter((t) => t.se === s.id && /coach/i.test(t.title)).length, r: (s) => { const t = D.tasks.filter((x) => x.se === s.id && /coach/i.test(x.title)); return t.length ? t.length + ' · ' + esc(t[0].status) : '<span class="faint">None</span>'; } },
      { k: 'acts', l: '', nosort: 1, r: (s) => `<span class="row gap4" data-stop="1"><a class="btn xs" href="#/interactions?tab=directory&se=${s.id}">${P.ic('phone')}Calls</a><button class="btn xs" data-act="task" data-se="${s.id}" data-title="Coaching: ${esc(coachReasons(s)[0] || 'review recent visits')}">${P.ic('check')}Coach</button></span>` },
    ];
    return `${P.err('Coaching flags come from AI call analysis and activity data. They are prompts to review, not penalties. ' + P.illus('Thresholds illustrative'), 'info')}
      ${P.table({ id: 'tm-coach', rows: list, cols, select: true, bulk: [{ l: 'Assign coaching task', act: 'tmBulkTask', icon: 'check' }, { l: 'Send nudge', act: 'tmBulkNudge', icon: 'send' }], search: (s) => s.name + ' ' + s.id, noun: 'SEs', rowGo: (s) => P.L.se(s.id, 'calls'), sort: { k: 'pitch', d: 1 }, empty: { t: 'No coaching flags', s: 'Nobody in this scope is flagged.' } })}`;
  }

  /* ================= SE profile ================= */
  P.route('se', {
    title: (R) => { const s = D.seById[R.arg]; return s ? esc(s.name) : 'SE not found'; },
    crumbs: (R) => { const s = D.seById[R.arg]; return s ? [['My Team', P.S.tm.allQ || '#/team?view=all'], [P.storeName(s.store), '#/team?view=all&store=' + s.store], [s.name]] : [['Team', '#/team']]; },
    render: (R) => renderSE2(R),
  });
  // From an SE profile, the Team breadcrumb returns to the All SEs list exactly as it was left (quick filter, review, list filters)
  try { document.addEventListener('click', (ev) => { const a = ev.target.closest && ev.target.closest('.crumbs a[href="#/team"]'); if (a && P.R && P.R.name === 'se' && P.S.tm.allQ) { ev.preventDefault(); P.go(P.S.tm.allQ); } }, true); } catch (e) { /* headless */ }

  function avg(f) { const xs = P.geoSes(); return xs.length ? P.sum(xs, f) / xs.length : 0; }
  function diagnose(s) {
    const m = s.p.mtd;
    const vc = m.visitsC / Math.max(1, m.visitsP), aVc = avg((x) => x.p.mtd.visitsC / Math.max(1, x.p.mtd.visitsP));
    const aov = m.gmv / Math.max(1, m.orders), aAov = avg((x) => x.p.mtd.gmv / Math.max(1, x.p.mtd.orders));
    const conv = m.conv, aConv = avg((x) => x.p.mtd.conv);
    const ps = m.partnr / Math.max(1, m.gmv), aPs = avg((x) => x.p.mtd.partnr / Math.max(1, x.p.mtd.gmv));
    const out = [];
    const add = (cond, sev, t, d, link) => cond && out.push({ sev, t, d, link });
    add(vc < aVc * 0.9, 'critical', 'Fewer visits than planned', `${P.pct(vc)} completed vs ${P.pct(aVc)} team average`, ['Beat plan', P.L.se(s.id, 'beat')]);
    add(conv < aConv * 0.9, 'warning', 'Low conversion', `${P.pct(conv)} visit-to-order vs ${P.pct(aConv)}`, ['Calls', P.L.se(s.id, 'calls')]);
    add(aov < aAov * 0.9, 'warning', 'Smaller orders', `AOV ${P.inr(aov)} vs ${P.inr(aAov)}`, ['Orders', P.L.se(s.id, 'orders')]);
    add(ps < aPs * 0.85, 'warning', 'Low Partnr share', `${P.pct(ps, 1)} vs ${P.pct(aPs, 1)}`, ['Products', '#/products?view=partnr']);
    add(s.quality.pitchPartnr < 0.45, 'info', 'Partnr rarely pitched', `Pitched in ${P.pct(s.quality.pitchPartnr)} of recorded visits (AI)`, ['Calls', P.L.se(s.id, 'calls')]);
    add(s.quality.shortVisits >= 4, 'info', 'Short visits', `${s.quality.shortVisits} visits under 5 min this week`, ['Calls', P.L.se(s.id, 'calls')]);
    const lost = D.mechanics.filter((x) => x.se === s.id && x.life === 'atrisk').length;
    add(lost >= 4, 'warning', 'Mechanics lapsing', `${lost} mechanics at risk of stopping`, ['Mechanics', P.L.se(s.id, 'mechanics')]);
    return out;
  }

  /* --- Overview additions: recommended action, needed per day, payout, pace line, mix --- */
  function mixOf(orders) {
    const cat = {}, brand = {}; let tot = 0;
    orders.forEach((o) => o.lines.forEach((l) => { const k = D.skuById[l.sku]; if (!k) return; const v = l.qty * l.price; tot += v; const c = (D.categories.find((x) => x.id === k.cat) || {}).name || k.cat; cat[c] = (cat[c] || 0) + v; brand[k.brand] = (brand[k.brand] || 0) + v; }));
    Object.keys(cat).forEach((k) => { cat[k] /= tot || 1; }); Object.keys(brand).forEach((k) => { brand[k] /= tot || 1; });
    return { cat, brand };
  }
  let teamMix = null, teamMixKey = '';
  function team() { const key = P.S.f.cluster.join() + P.S.f.city.join() + P.S.f.store.join() + D.orders.length; if (teamMixKey !== key) { const ids = new Set(P.geoSes().map((x) => x.id)); teamMix = mixOf(D.orders.filter((o) => o.se && ids.has(o.se) && o.daysAgo <= 9 && live(o))); teamMixKey = key; } return teamMix; }
  // cumulative month curve: the daily split is seeded (illustrative); the month-to-date total is actual
  function paceData(s) {
    const r = D.seeded(s.id + 'cum'); const labels = []; const act = []; const tgt = []; let a = 0, t = 0; const dT = s.target.gmv / D.monthDays;
    const days = Array.from({ length: 10 }, (_, i) => i + 1); const w = days.map((d) => ((d === 1 || d === 8) ? 0.15 : 0.7 + r() * 0.6) * (d === 10 ? D.dayProgress : 1)); const sw = w.reduce((x, y) => x + y, 0);
    days.forEach((d, i) => { a += s.p.mtd.gmv * w[i] / sw; t += (d === 1 || d === 8) ? 0 : dT * (d === 10 ? D.dayProgress : 1); labels.push(d + ' Nov'); act.push(Math.round(a)); tgt.push(Math.round(t)); });
    return { labels, act, tgt };
  }
  function paceLine(s) {
    const d = paceData(s);
    return P.ch.line({ labels: d.labels, series: [{ v: d.tgt, c: '#14224a', dash: 1, l: 'Target' }, { v: d.act, c: '#163a7f', area: 1, dots: 1, l: 'Actual' }], fmt: (v) => P.inr(v, { k: 1 }), h: 200, skipLabel: 2 }) + P.ch.legend([['#163a7f', 'Cumulative GMV'], ['#14224a', 'Cumulative target (Sundays off)']]);
  }
  function overviewPlus(s) {
    const ra = recAction(s); const ic = incComp(s); const tm = team(); const me = mixOf(ordBySe(s.id).filter((o) => o.daysAgo <= 9 && live(o)));
    const mixRows = (obj, tobj) => Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([l, v]) => ({ l, v, marker: tobj[l] || 0, c: l === 'Partnr' ? 'linear-gradient(90deg,#c9a43a,#f0d27a)' : null }));
    const wkRows = P.WKPIS.map((d) => `<tr><td class="b">${esc(d.l)}</td><td class="num">${d.fmt(P.wkAch(s, d.k))} <span class="faint">/ ${d.fmt(s.wt[d.k])}</span></td><td>${P.ragB(P.wkPace(s, d.k))}</td><td class="num">${P.needB(s, d.k)}</td></tr>`).join('');
    return `<section class="tm5-rec"><span class="tm5-ic">${ic5('sparkle', 18)}</span><div class="t"><span class="k">Recommended action</span><b>${esc(ra.t)}</b></div>${ra.b}</section>
    <div class="grid g-21">
      ${pcard({ t: 'This week · needed per day', sub: esc(P.wk().label) + ' · basis: ' + esc(s.wtBasis) + ' ' + P.illus(), acts: `<a class="btn sm ghost" href="#/targets?tab=weekly">Edit targets ${P.ic('out')}</a>`, body: `<div class="tscroll"><table class="t"><thead><tr><th>KPI</th><th class="num">Achieved / target</th><th>Pace</th><th class="num">Needed per day</th></tr></thead><tbody>${wkRows}</tbody></table></div>` })}
      ${pcard({ t: 'Payout', cls: 'gold', sub: 'Provisional · not settled', body: s.cohort === 'None' ? P.empty('No target this week', 'No incentive applies.', 'wallet') : `<div class="mini-kpis"><div class="mk"><div class="mv">${P.inr(ic.earned, { full: 1 })}</div><div class="ml">Earned so far</div></div><div class="mk"><div class="mv">${P.inr(s.payout.projected, { full: 1 })}</div><div class="ml">Projected</div></div><div class="mk"><div class="mv">${P.inr(ic.offer, { full: 1 })}</div><div class="ml">On offer</div></div></div>
        <div class="sec-t mt12">Fair-workday gate ${P.cfgBadge('fair_workday_days_pct')}</div><div class="small">${ic.fw.hit} of ${ic.fw.days} days with ${P.cfg('fair_workday_orders')}+ orders (${P.pct(ic.fw.pct)}) · needs ${P.pct(P.cfg('fair_workday_days_pct'))}</div>
        ${ic.fw.atRisk ? `<div class="errbox mt8">Penalty: payout cut by ${P.pct(ic.fw.cut)} if the month ends like this (−${P.inr(Math.round(s.payout.projected * ic.fw.cut), { full: 1 })}).</div>` : `<div class="note mt8">${P.badge('No penalty', 'pos')} on track for the fair-workday rule</div>`}
        ${ic.gateOk ? '' : `<div class="note mt8">${P.gateB(s.gate)} components are held until the cohort gate opens</div>`}<a class="linkbtn mt8" href="${P.L.se(s.id, 'targets')}">Slab maths</a>` })}
    </div>
    <div class="grid g2">
      ${pcard({ t: 'Month pace', sub: 'Cumulative GMV vs target · ' + P.pct(s.pace) + ' of pace', body: paceLine(s) })}
      ${pcard({ t: 'Brand & category mix', sub: 'Share of this SE’s MTD GMV · tick = team average', acts: P.pills([['cat', 'Category'], ['brand', 'Brand']], P.S.tm.mix || 'cat', (id) => `data-act="tmMix" data-v="${id}"`), body: P.ch.hbars(mixRows(P.S.tm.mix === 'brand' ? me.brand : me.cat, P.S.tm.mix === 'brand' ? tm.brand : tm.cat), { fmt: (v) => P.pct(v, 1), max: 0.6 }) || P.empty('No orders this month', '', 'cart') })}
    </div>`;
  }
  P.A.tmMix = (d) => { P.S.tm.mix = d.v; };

  function trend(s) {
    const r = D.seeded(s.id + 'trend'); const base = s.target.gmv / D.monthDays * s.skill;
    return Array.from({ length: 14 }, (_, i) => Math.round(base * (0.7 + r() * 0.6) * (i % 7 === 5 ? 0.3 : 1)));
  }
  function tPerf(s) {
    const m = s.p.mtd; const pm = s.p.pmtd; const tr = trend(s);
    const rows = [['GMV', m.gmv, P.sum([0], () => m.tgt), pm.gmv, true], ['Partnr GMV', m.partnr, m.ptgt, pm.partnr, true], ['Orders', m.orders, Math.round(s.target.orders / D.monthDays * D.elapsedDays), pm.orders], ['Qualifying orders', m.qorders, null, pm.qorders], ['New customers', m.newc, Math.round(s.target.newc / D.monthDays * D.elapsedDays), pm.newc], ['Reactivated', m.react, Math.round(s.target.react / D.monthDays * D.elapsedDays), pm.react], ['Buying mechanics', m.buyers, null, pm.buyers], ['Visits', m.visitsC, m.visitsP, pm.visitsC], ['Calls', m.calls, null, pm.calls]];
    const labels = Array.from({ length: 14 }, (_, i) => String(28 + i > 31 ? (i - 3) : 28 + i));
    return `<div class="grid g-21">
      ${pcard({ t: 'Daily GMV · last 14 days', sub: 'Dashed line = daily target', body: P.ch.bars({ labels, series: [{ v: tr, l: 'GMV', c: (i, v) => (v < s.target.gmv / D.monthDays * 0.8 ? '#b9c9ec' : '#163a7f') }], target: s.target.gmv / D.monthDays, targetL: 'Daily target', fmt: (v) => P.inr(v, { k: 1 }), h: 220 }) })}
      ${pcard({ t: 'Period view', body: `<div class="list">${[['Today', 'today', 'ydt'], ['This week', 'week', 'lweek'], ['Month to date', 'mtd', 'pmtd'], ['Last month', 'lm', 'lmprev']].map(([l, k, c]) => `<div class="li"><div class="lm"><div class="lt">${l}</div><div class="ls">Target ${P.inr(P.pv(s, 'tgt', k))}</div></div><b class="num">${P.inr(P.pv(s, 'gmv', k))}</b>${P.delta(P.pv(s, 'gmv', k), P.pv(s, 'gmv', c))}</div>`).join('')}</div>` })}
    </div>
    ${P.table({ id: 'se-perf', bar: false, rows: rows.map((r, i) => ({ id: 'r' + i, l: r[0], v: r[1], t: r[2], p: r[3], money: r[4] })), noCols: true, cols: [
      { k: 'l', l: 'KPI (month to date)', r: (r) => `<b>${r.l}</b>` }, { k: 'v', l: 'Achieved', num: 1, r: (r) => (r.money ? P.inr(r.v) : P.num(r.v)) },
      { k: 't', l: 'Target to date', num: 1, r: (r) => (r.t == null ? '<span class="faint">—</span>' : r.money ? P.inr(r.t) : P.num(r.t)) },
      { k: 'ach', l: 'Achievement', v: (r) => (r.t ? r.v / r.t : 0), r: (r) => (r.t ? P.cellBar(r.v / r.t, { marker: 1, rag: 1 }) : '<span class="faint">No target</span>') },
      { k: 'gap', l: 'Gap', num: 1, v: (r) => (r.t ? r.t - r.v : 0), r: (r) => (r.t && r.t > r.v ? `<span class="neg">${r.money ? P.inr(r.t - r.v) : P.num(r.t - r.v)}</span>` : '<span class="pos">—</span>') },
      { k: 'p', l: 'vs Oct same days', num: 1, r: (r) => P.delta(r.v, r.p) },
    ] })}`;
  }

  function tBeat(s, lean) {
    const b = D.beats[s.id]; const n = (f) => b.visits.filter(f).length;
    const st = { done: ['Done', 'pos'], missed: ['Missed', 'crit'], skipped: ['Skipped', 'warn'], inprogress: ['In progress', 'info'], planned: ['Planned', ''] };
    return `${lean ? '' : `<div class="card tight"><div class="row wrap"><div class="stats" style="flex:1">
      ${P.stat({ l: 'Planned', v: b.visits.length })}${P.stat({ l: 'Done', v: n((v) => v.status === 'done'), tone: 'pos' })}${P.stat({ l: 'Missed', v: n((v) => v.status === 'missed'), tone: 'crit' })}${P.stat({ l: 'Priority open', v: n((v) => v.prio === 'High' && v.status !== 'done'), tone: 'warn' })}
      ${P.stat({ l: 'Plan status', v: esc(b.status[0].toUpperCase() + b.status.slice(1)) + (b.status === 'published' ? (b.ack ? ' ✓' : '') : ''), tip: b.ack ? 'Acknowledged by SE' : 'Not acknowledged' })}</div>
      <div class="col">${P.btn('Review plan', { href: P.L.beat(s.id), icon: 'edit', cls: 'sm dark' })}${P.btn('Route playback', { act: 'drawer', args: { n: 'playback', se: s.id }, icon: 'play', cls: 'sm' })}</div></div></div>`}
    ${P.table({ id: 'se-beat', rows: b.visits, noun: 'visits', cols: [
      { k: 'time', l: 'Time', v: (v) => v.tMin }, { k: 'mech', l: 'Mechanic', r: (v) => P.mechA(v.mech) },
      { k: 'type', l: 'Visit type', r: (v) => esc(D.visitTypes[v.type] || v.type) }, { k: 'prio', l: 'Priority', r: (v) => P.badge(v.prio, v.prio === 'High' ? 'warn' : '') },
      { k: 'objective', l: 'Objective', cls: 'wrap' }, { k: 'expected', l: 'Opportunity', num: 1, r: (v) => P.inr(v.expected) },
      { k: 'status', l: 'Status', r: (v) => P.badge(st[v.status][0], st[v.status][1]) },
      { k: 'out', l: 'Outcome', nosort: 1, r: (v) => (v.interaction ? `<a href="${P.L.int(v.interaction)}">${esc(D.intById[v.interaction].outcome)}</a>` : '<span class="faint">—</span>') },
      { k: 'oamt', l: 'Order ₹', num: 1, v: (v) => { const it = v.interaction && D.intById[v.interaction]; const o = it && it.order && D.orderById[it.order]; return o ? o.amount : 0; }, r: (v) => { const it = v.interaction && D.intById[v.interaction]; const o = it && it.order && D.orderById[it.order]; return o ? `<a href="${P.L.order(o.id)}">${P.inr(o.amount, { full: 1 })}</a>` : '<span class="faint">—</span>'; } },
      { k: 'photo', l: 'Shop photo', nosort: 1, r: (v) => (v.status === 'done' || v.status === 'inprogress' ? `<span class="tm-photo" title="Shop photo (placeholder)">${P.ic('eye').replace('<svg ', '<svg style="width:13px;height:13px" ')}</span>` : '<span class="faint">—</span>') },
      { k: 'dur', l: 'Duration', num: 1, v: (v) => (v.interaction ? D.intById[v.interaction].dur : -1), r: (v) => { const it = v.interaction && D.intById[v.interaction]; return it ? `${it.dur} min${shortVisit(it) ? ' ' + P.badge('Short visit', 'warn') : ''}` : '<span class="faint">—</span>'; }, tip: 'Short visit per setting' },
      { k: 'sum', l: 'Summary', nosort: 1, cls: 'wrap', r: (v) => { const it = v.interaction && D.intById[v.interaction]; return it ? `<span class="small">${esc(aiSum(it)[0])}</span>` : `<span class="small faint">${esc(v.why)}</span>`; } },
      { k: 'why', l: 'Planned for', cls: 'wrap', hide: 1 },
    ], sort: { k: 'time', d: 1 }, empty: { t: 'No plan today', s: 'SE is on leave or off.' } })}
    <div class="note">Short visit = ${esc(P.cfgFmt('short_visit'))} ${P.cfgBadge('short_visit')} · photos are placeholders until the field app shares them</div>`;
  }

  // Customer book (mirrors the SE tracker)
  const maskPhone = (ph) => String(ph).replace(/^(\d{2})\d{3}\s?\d{2}(\d{3})$/, '$1••• ••$2').replace(/^(\d{2})\d+(\d{3})$/, '$1•••••$2');
  const segOf = (m) => { const nw = m.life === 'new' && m.lastOrderDays != null && m.lastOrderDays <= D.week.day - 1; return { rf: m.life === 'reactivated' || m.life === 'new', ft: m.life === 'new', nw }; };
  const bookRow = (m) => {
    const os = ordByMech(m.id).filter(live); const r = D.seeded(m.id + 'v30');
    const mtd = P.sum(os.filter((o) => o.daysAgo <= 9), 'amount'); const lm = P.sum(os.filter((o) => o.daysAgo >= 10 && o.daysAgo <= 40), 'amount');
    const v30 = D.interactions.filter((i) => i.mech === m.id && i.type === 'visit').length + (m.lastVisitDays != null && m.lastVisitDays <= 30 ? 1 + Math.floor(r() * 3) : 0);
    const wkSmall = os.filter((o) => o.daysAgo <= D.week.day - 1 && o.amount < qmin()).sort((x, y) => y.amount - x.amount)[0];
    return { id: m.id, m, mtd, lm, v30, more: wkSmall ? qmin() - wkSmall.amount : null, seg: segOf(m) };
  };
  function tMechs(s, R, x) {
    const life = R.q.life; const seg = P.S.tm.seg;
    const all = x.myMechs.map(bookRow);
    let rows = life ? all.filter((r) => r.m.life === life) : all;
    if (seg) rows = rows.filter((r) => r.seg[seg]);
    const counts = P.groupBy(x.myMechs, (m) => m.life);
    const segs = [['', 'All'], ['rf', 'Reactivation + first-time'], ['ft', 'First-time only'], ['nw', 'New this week']];
    return `<div class="row wrap">${P.pills(segs.map(([k, l]) => [k, l + ' · ' + (k ? all.filter((r) => r.seg[k]).length : all.length)]), seg, (id) => `data-act="tmSeg" data-v="${id}"`)}<span class="sp"></span><a class="btn sm" href="#/mechanics?tab=all&spoc=${s.id}">${P.ic('swap')}Reassign</a>${P.permBadge('mech.reassign.store')}</div>
    <div class="row wrap">${P.pills([['', 'Any lifecycle']].concat(Object.keys(D.lifeLabels).filter((k) => counts[k]).map((k) => [k, D.lifeLabels[k] + ' · ' + counts[k].length])), life || '', (id) => P.href({ life: id || null }))}</div>
    ${P.table({ id: 'se-book-' + s.id, rows, noun: 'customers', search: (r) => r.m.name + ' ' + r.m.id + ' ' + r.m.owner, ph: 'Search customer', rowGo: (r) => P.L.mech(r.m.id), sort: { k: 'mtd', d: -1 }, cols: [
      { k: 'name', l: 'Customer', lock: 1, v: (r) => r.m.name, r: (r) => P.mechA(r.m) },
      { k: 'phone', l: 'Phone', nosort: 1, r: (r) => `<span class="mono small" title="Masked until phone masking rules are confirmed">${esc(maskPhone(r.m.phone))}</span>` },
      { k: 'life', l: 'Lifecycle', v: (r) => r.m.life, r: (r) => P.lifeB(r.m.life) },
      { k: 'segment', l: 'Segment', nosort: 1, r: (r) => [r.seg.nw && P.badge('New this week', 'info'), r.seg.ft && !r.seg.nw && P.badge('First-time', 'gold'), r.m.life === 'reactivated' && P.badge('Reactivated', 'pos')].filter(Boolean).join(' ') || '<span class="faint">—</span>' },
      { k: 'mtd', l: 'GMV MTD', num: 1, r: (r) => P.inr(r.mtd, { full: 1 }) },
      { k: 'lm', l: 'Last month', num: 1, r: (r) => P.inr(r.lm, { full: 1 }) },
      { k: 'v30', l: 'Visits (30 d)', num: 1 },
      { k: 'more', l: 'To count', num: 1, v: (r) => (r.more == null ? 99999 : r.more), r: (r) => (r.more != null ? P.badge(P.inr(r.more, { full: 1 }) + ' more to count', 'warn') : '<span class="faint">—</span>'), tip: 'Gap to the qualifying-order minimum on this week’s biggest small order' },
      { k: 'lastOrderDays', l: 'Last order', num: 1, v: (r) => (r.m.lastOrderDays == null ? 999 : r.m.lastOrderDays), r: (r) => P.daysAgo(r.m.lastOrderDays) },
      { k: 'lastVisitDays', l: 'Last visit', num: 1, v: (r) => (r.m.lastVisitDays == null ? 999 : r.m.lastVisitDays), r: (r) => P.daysAgo(r.m.lastVisitDays), hide: 1 },
      { k: 'opp', l: 'Opportunity', v: (r) => r.m.opp || '', r: (r) => (r.m.opp ? P.badge(D.oppLabels[r.m.opp], 'info') : '<span class="faint">—</span>') },
      { k: 'potential', l: 'Potential', v: (r) => r.m.potential, r: (r) => P.badge(r.m.potential, r.m.potential === 'High' ? 'gold' : ''), hide: 1 },
      { k: 'partnr', l: 'Partnr share', num: 1, v: (r) => r.m.partnrShare, r: (r) => P.pct(r.m.partnrShare), hide: 1 },
    ], empty: { t: 'No customers in this segment', s: 'Try another segment.' } })}`;
  }
  P.A.tmSeg = (d) => { P.S.tm.seg = d.v; };

  function tCalls(s, R, x) {
    const q = s.quality; const flagged = x.ints.filter((i) => i.flags.length);
    const flagCounts = P.groupBy(x.ints.flatMap((i) => i.flags), (f) => f);
    const coachTasks = D.tasks.filter((t) => t.se === s.id && /coach/i.test(t.title));
    return `<div class="grid g-21">
      ${pcard({ t: 'Sales quality', sub: 'AI analysis of recorded calls and visits · last 3 days', acts: `<a class="btn sm ghost" href="#/interactions?tab=directory&se=${s.id}">All interactions ${P.ic('out')}</a>`, body: `<div class="mini-kpis">${[['Partnr pitched', P.pct(q.pitchPartnr)], ['Order asked', P.pct(q.askOrder)], ['Offer mentioned', P.pct(q.offerMention)], ['Avg visit', q.avgVisitMin + ' min'], ['Short visits (wk)', q.shortVisits], ['Call connect', P.pct(q.connectRate)]].map(([l, v]) => `<div class="mk"><div class="mv">${v}</div><div class="ml">${l}</div></div>`).join('')}</div>
        <div class="sec-t mt16">Flags</div>${Object.keys(flagCounts).length ? P.ch.hbars(Object.entries(flagCounts).sort((a, b) => b[1].length - a[1].length).map(([f, l]) => ({ l: f, v: l.length, href: '#/interactions?tab=directory&se=' + s.id + '&flag=' + encodeURIComponent(f) }))) : P.empty('No flags', '', 'check')}
        <div class="note mt8">${P.fresh('calls')}</div>` })}
      ${pcard({ t: 'Coaching', acts: P.btn('Assign coaching', { act: 'task', args: { se: s.id, title: 'Coaching: ' + (Object.keys(flagCounts)[0] || 'review recent calls') }, icon: 'plus', cls: 'sm' }), body: coachTasks.length ? `<div class="list">${coachTasks.map((t) => `<div class="li"><div class="lm"><div class="lt"><span>${esc(t.title)}</span></div><div class="ls">Due ${esc(t.due)} · ${esc(t.created)}</div></div>${P.badge(t.status, t.status === 'Done' ? 'pos' : t.status === 'Acknowledged' ? 'info' : '')}</div>`).join('')}</div>` : P.empty('No coaching tasks', 'Assign one from a flagged call.', 'mic') })}
    </div>
    ${P.table({ id: 'se-ints', rows: x.ints, noun: 'interactions', rowGo: (i) => P.L.int(i.id), sort: { k: 'when', d: 1 }, cols: [
      { k: 'when', l: 'When', v: (i) => i.day * 10000 - +i.time.replace(':', ''), r: (i) => (i.day === 0 ? 'Today' : i.day === 1 ? 'Yesterday' : i.day + ' d ago') + ' ' + i.time },
      { k: 'type', l: 'Type', r: (i) => P.badge(i.type === 'visit' ? 'Visit' : 'Call', i.type === 'visit' ? 'info' : '') }, { k: 'mech', l: 'Mechanic', r: (i) => P.mechA(i.mech, false) },
      { k: 'dur', l: 'Duration', num: 1, r: (i) => i.dur + ' min' }, { k: 'outcome', l: 'Outcome' },
      { k: 'flags', l: 'AI flags', v: (i) => i.flags.length, r: (i) => (i.flags.length ? P.badge(i.flags.length + ' flag' + (i.flags.length > 1 ? 's' : ''), 'warn') : '<span class="faint">—</span>') },
      { k: 'review', l: 'Review', r: (i) => P.badge(i.review, i.review === 'Pending' ? 'warn' : i.review === 'Reviewed' ? 'pos' : '') },
      { k: 'ai', l: 'AI summary', nosort: 1, cls: 'wrap', r: (i) => `<span class="small">${esc(aiSum(i)[0])}</span>` },
      { k: 'next', l: 'Next step', nosort: 1, cls: 'wrap', r: (i) => `<span class="small b">${esc(aiSum(i)[1])}</span>` },
    ] })}
    ${flagged.length ? '' : ''}`;
  }

  const orderTags = (o) => {
    const t = [];
    if (o.kam) t.push(P.badge('KAM', 'dark'));
    t.push(P.badge(o.source === 'Self-order' ? 'Self' : 'Assisted', o.source === 'Self-order' ? '' : 'info'));
    if (o.partnr) t.push(P.badge('Partnr', 'gold'));
    if (!o.kam && o.amount < qmin() && !['Cancelled', 'Returned'].includes(o.status)) t.push(P.badge(P.inr(qmin() - o.amount, { full: 1 }) + ' more to count', 'warn'));
    if (o.amount >= 5000 && !o.kam) t.push(P.badge('₹5k+', 'pos'));
    if (o.cancelReason) t.push(P.badge(esc(o.cancelReason), 'crit'));
    const m = D.mechById[o.mech]; if (m && m.life === 'new') t.push(P.badge('First-time', 'info'));
    return t.join(' ');
  };
  function tOrders(s, R, x) {
    const q = x.orders.filter((o) => o.qualifying);
    const td = x.orders.filter((o) => o.daysAgo === 0 && o.status !== 'Cancelled'); const wk = x.orders.filter((o) => o.daysAgo <= D.week.day - 1 && o.status !== 'Cancelled');
    const split = P.S.tm.osplit || 'all'; x = Object.assign({}, x, { orders: split === 'today' ? x.orders.filter((o) => o.daysAgo === 0) : split === 'week' ? x.orders.filter((o) => o.daysAgo <= D.week.day - 1) : x.orders });
    return `<div class="grid g2"><div class="card tight"><div class="sec-t">Today</div><div class="stats">${P.stat({ l: 'Orders', v: td.length })}${P.stat({ l: 'Qualifying', v: td.filter((o) => o.qualifying).length, tone: 'pos' })}${P.stat({ l: 'Value', v: P.inr(P.sum(td, 'amount')) })}${P.stat({ l: 'vs daily goal', v: td.length + ' / ' + P.cfg('today_orders_goal') })}</div></div>
      <div class="card tight"><div class="sec-t">This week · ${esc(P.wk().label)}</div><div class="stats">${P.stat({ l: 'Orders', v: wk.length })}${P.stat({ l: 'Qualifying', v: wk.filter((o) => o.qualifying).length, tone: 'pos' })}${P.stat({ l: 'Value', v: P.inr(P.sum(wk, 'amount')) })}${P.stat({ l: 'Order incentive', v: P.inr(orderInc(s).amt, { full: 1 }) })}</div></div></div>
    <div class="row">${P.pills([['all', 'All (45 d)'], ['today', 'Today'], ['week', 'This week']], split, (id) => `data-act="tmOsplit" data-v="${id}"`)}</div>
    <div class="card tight"><div class="stats">${P.stat({ l: 'Orders (45 d)', v: x.orders.length })}${P.stat({ l: 'Qualifying', v: q.length, tone: 'pos' })}${P.stat({ l: 'Cancelled / returned', v: x.orders.filter((o) => o.status === 'Cancelled' || o.status === 'Returned').length, tone: 'crit' })}${P.stat({ l: 'Value', v: P.inr(P.sum(x.orders, 'amount')) })}${P.stat({ l: 'Partnr value', v: P.inr(P.sum(x.orders, 'partnr')) })}${P.stat({ l: 'Self-orders', v: x.orders.filter((o) => o.source === 'Self-order').length })}</div></div>
    ${P.table({ id: 'se-orders', rows: x.orders, noun: 'orders', search: (o) => o.id + ' ' + D.mechById[o.mech].name, rowGo: (o) => P.L.order(o.id), sort: { k: 'daysAgo', d: 1 }, cols: [
      { k: 'id', l: 'Order', r: (o) => `<b>${o.id}</b>` }, { k: 'daysAgo', l: 'Date', num: 1, r: (o) => P.daysAgo(o.daysAgo) + ' ' + o.time },
      { k: 'mech', l: 'Mechanic', r: (o) => P.mechA(o.mech, false) }, { k: 'amount', l: 'Amount', num: 1, r: (o) => P.inr(o.amount, { full: 1 }) },
      { k: 'partnr', l: 'Partnr', num: 1, r: (o) => P.inr(o.partnr, { full: 1 }) }, { k: 'status', l: 'Status', r: (o) => P.badge(o.status, o.status === 'Delivered' ? 'pos' : o.status === 'Cancelled' || o.status === 'Returned' ? 'crit' : 'info') },
      { k: 'qualifying', l: 'Qualification', r: (o) => `<span title="${esc(o.qualNote)}">${o.qualifying ? P.badge('Qualifying', 'pos') : P.badge('Not counted', '')}</span>` },
      { k: 'source', l: 'Source', hide: 1 },
      { k: 'tags', l: 'Tags', nosort: 1, cls: 'wrap', r: (o) => orderTags(o) },
    ] })}`;
  }
  P.A.tmOsplit = (d) => { P.S.tm.osplit = d.v; };

  function tInc(s) {
    const disc = D.discrepancies.filter((d) => d.se === s.id);
    const w = s.p.week; const wt = s.target.gmv / D.monthDays * D.periodDays.week;
    const ms = [0.8, 1, 1.2]; const ach = w.gmv / Math.max(1, wt);
    const next = ms.find((x) => ach < x);
    return `<div class="grid g3">
      ${pcard({ t: 'Cohort gate', sub: P.cohort(s.cohort) + ' · ' + esc(D.cohorts[s.cohort].gate), body: `<div class="split-num"><span class="kpi"><span class="kv">${P.pct(s.gatePct)}</span></span>${P.gateB(s.gate)}</div><div class="mt8">${P.prog(Math.min(1, s.gatePct), { lg: 1, marker: s.cohort === 'Orange' ? 0.9 : 0.8, tone: s.gate === 'open' ? 'green' : s.gate === 'atrisk' ? 'orange' : 'red' })}</div><div class="note mt8">Incentives unlock only when the gate is open ${P.illus()}</div>` })}
      ${pcard({ t: 'Provisional earnings', cls: 'gold', sub: 'This week · W46 · not settled', body: `<div class="kpi"><span class="kv">${P.inr(s.provisional, { full: 1 })}</span></div><div class="note mt8">Changes until the week closes and cancelled/returned orders are removed.</div>` })}
      ${pcard({ t: 'Confirmed payout', sub: 'Last week · W45 · paying 14 Nov', body: `<div class="kpi"><span class="kv">${P.inr(s.lastPayout, { full: 1 })}</span></div><div class="note mt8">${P.badge('Confirmed', 'pos')} Settled by incentive engine 06:00</div>` })}
    </div>
    <div class="grid g-21">
      ${pcard({ t: 'Scheme progress', sub: 'Week to date · ' + P.illus('Scheme values illustrative'), body: `<div class="list">${D.programs.map((p) => `<div class="li"><div class="lm"><div class="lt"><span>${esc(p.name)}</span>${p.unconfirmed ? P.badge('Awaiting policy', 'gold') : ''}</div><div class="ls">${esc(p.thresholds)}</div></div>${p.unconfirmed ? '<span class="faint small">—</span>' : s.gate === 'open' ? P.badge('Eligible', 'pos') : P.badge('Gate ' + (s.gate === 'atrisk' ? 'at risk' : 'locked'), s.gate === 'atrisk' ? 'warn' : 'crit')}</div>`).join('')}</div>
        <div class="sec-t mt12">Total sales milestones (week)</div>${P.prog(Math.min(1.2, ach) / 1.2, { lg: 1 })}<div class="row small mt4"><span>${P.pct(ach)} of week target</span><span class="sp"></span><span>${next ? 'Next milestone ' + P.pct(next) + ' · ' + P.inr((next - ach) * wt) + ' to go' : 'Top milestone reached'}</span></div>` })}
      ${pcard({ t: 'Discrepancies', acts: `<a class="btn sm ghost" href="#/incentives?tab=discrepancies">All ${P.ic('out')}</a>`, body: disc.length ? `<div class="list">${disc.map((d) => `<a class="li click" href="#/incentives?tab=discrepancies" style="color:inherit;text-decoration:none"><div class="lm"><div class="lt"><span>${esc(d.type)}</span></div><div class="ls">${esc(d.claim)} · ${esc(d.raised)}</div></div>${P.badge(d.status, d.status === 'Resolved' ? 'pos' : d.status === 'Escalated' ? 'gold' : 'warn')}</a>`).join('')}</div>` : P.empty('No discrepancies', '', 'check') })}
    </div>`;
  }

  function campRows(s) {
    const camps = D.campaigns.filter((c) => c.scope.includes(s.cluster) && ['Active', 'Upcoming', 'Completed'].includes(c.status));
    const r = D.seeded(s.id + 'camp');
    return camps.map((c) => { const share = c.status === 'Upcoming' ? 0 : (0.4 + r() * 0.9) * s.skill; return { id: c.id, c, ach: Math.min(1.5, share * (c.achieved / Math.max(1, c.target))), part: c.status === 'Upcoming' ? '—' : Math.round(c.funnel[1] / Math.max(1, c.ses) * (0.6 + r())) }; });
  }
  function tCamps(s) {
    return P.table({ id: 'se-camps', rows: campRows(s), noun: 'campaigns', bar: false, rowGo: (x) => P.L.camp(x.id), cols: [
      { k: 'name', l: 'Campaign', v: (x) => x.c.name, r: (x) => `<b>${esc(x.c.name)}</b><div class="muted small">${esc(x.c.objective)}</div>`, cls: 'wrap' },
      { k: 'status', l: 'Status', v: (x) => x.c.status, r: (x) => P.badge(x.c.status, x.c.status === 'Active' ? 'pos' : x.c.status === 'Upcoming' ? 'info' : '') },
      { k: 'dates', l: 'Dates', nosort: 1, r: (x) => esc(x.c.start + ' – ' + x.c.end) }, { k: 'kpi', l: 'KPI', v: (x) => x.c.kpi, r: (x) => esc(x.c.kpi) },
      { k: 'part', l: 'Mechanics contacted', num: 1 }, { k: 'ach', l: 'SE achievement vs pace', r: (x) => (x.c.status === 'Upcoming' ? '<span class="faint">Not started</span>' : P.cellBar(x.ach, { marker: 1 })) },
    ], empty: { t: 'No campaigns', s: 'None assigned in this cluster.' } });
  }

  function tActivity(s) {
    const nudges = D.nudges.filter((n) => n.se === s.id);
    const tasks = D.tasks.filter((t) => t.se === s.id);
    const alerts = D.alerts.filter((a) => a.se === s.id);
    const ev = [];
    nudges.forEach((n) => ev.push({ m: n.sentAgo, t: P.ago(n.sentAgo), c: n.status === 'Completed' ? 'g' : ignored(n) ? 'r' : '', h: `<b>${esc(n.source === 'Call' ? 'Call' : 'Nudge')} · ${esc(n.status)}</b>${ignored(n) ? ' ' + P.badge('Ignored', 'crit') : ''} · ${esc(n.text)}<div class="muted small">${esc(n.by)}${n.outcome ? ' · outcome: ' + esc(n.outcome) : ''}</div>` }));
    alerts.forEach((a) => ev.push({ m: a.ageMin, t: P.ago(a.ageMin), c: a.sev === 'critical' ? 'r' : 'o', h: `<b>Alert · ${esc(a.title)}</b> ${P.badge(a.status, a.status === 'Resolved' ? 'pos' : '')}<div class="muted small">${esc(a.history.map((h) => h.note).join(' → '))}</div>` }));
    ev.sort((a, b) => a.m - b.m);
    return `<div class="grid g-21">
      ${pcard({ t: 'Nudges, instructions & alerts', sub: 'Newest first', body: ev.length ? P.timeline(ev.slice(0, 30)) : P.empty('No activity yet', '', 'clock') })}
      ${pcard({ t: 'Tasks', acts: '', body: tasks.length ? `<div class="list">${tasks.map((t) => `<div class="li"><div class="lm"><div class="lt"><span>${esc(t.title)}</span></div><div class="ls">Due ${esc(t.due)} · from ${esc(t.from)} · ${esc(t.created)}</div></div><select class="inp" style="height:28px;width:auto" data-ch="seTask" data-id="${t.id}" aria-label="Task status">${['Open', 'Acknowledged', 'In progress', 'Done'].map((x) => `<option ${t.status === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>`).join('')}</div>` : P.empty('No tasks', 'Assign one to track follow-up.', 'check') })}
    </div>`;
  }
  P.C.seTask = (v, el) => { const t = D.tasks.find((x) => x.id === el.dataset.id); if (t) { t.status = v; P.log('Task ' + t.id + ' → ' + v); P.toast('Task updated · ' + esc(v)); } };

  /* ================= Phase 3 · SE profile tabs (audit item 12) ================= */
  // Targets & incentive
  function fourActions(s) {
    const book = D.mechanics.filter((m) => m.se === s.id);
    const nQ = Math.ceil(P.wkNeed(s, 'opdq')); const wb = book.filter((m) => m.opp === 'reactivation').sort((a, b) => b.oppValue - a.oppValue).slice(0, 2);
    const sw = book.filter((m) => m.opp === 'partnr_switch'); const tl = s.tasks.total - s.tasks.done;
    return [
      { done: nQ <= 0, t: nQ > 0 ? `Place ${nQ} qualifying orders (${P.inr(qmin(), { full: 1 })}+) today` : 'Qualifying-order target met for the week', sub: `${P.wkAch(s, 'opdq')} of ${s.wt.opdq} this week` },
      { done: !wb.length, t: wb.length ? `Win back ${wb.map((m) => m.name).join(' and ')}` : 'No high-value win-backs pending', sub: wb.length ? 'Win-back offer: 7% off, up to ₹300, on ₹1,500+' : '' },
      { done: !sw.length, t: sw.length ? `Pitch Partnr 20W40 to ${sw.length} Partnr Switch shop${sw.length > 1 ? 's' : ''}` : 'No Partnr Switch shops left', sub: 'Partnr Switch: 5% off on 2 packs' },
      { done: tl <= 0, t: tl > 0 ? `Finish ${tl} customer task${tl > 1 ? 's' : ''}` : 'All customer tasks done', sub: `${s.tasks.done} of ${s.tasks.total} done this week` },
    ];
  }
  function tTargets(s, R, x) {
    const ic = incComp(s); const acts = fourActions(s);
    const rows = P.WKPIS.map((d) => ({ id: d.k, d }));
    return `<div class="grid g-21">
      ${P.table({ id: 'se-wt-' + s.id, title: 'Week target vs achieved · ' + esc(P.wk().label), rows, bar: true, noCols: true, export: false, noun: 'KPIs', cols: [
        { k: 'kpi', l: 'KPI', nosort: 1, r: (r) => `<b>${esc(r.d.l)}</b>` },
        { k: 'tgt', l: 'Week target', num: 1, nosort: 1, r: (r) => r.d.fmt(s.wt[r.d.k]) },
        { k: 'day', l: 'Daily target', num: 1, nosort: 1, r: (r) => r.d.fmt(Math.round(P.dayTarget(s, r.d.k))) },
        { k: 'ach', l: 'Achieved', num: 1, nosort: 1, r: (r) => r.d.fmt(P.wkAch(s, r.d.k)) },
        { k: 'pace', l: 'Pace', nosort: 1, r: (r) => P.cellBar(P.wkPace(s, r.d.k), { rag: 1, marker: 1 }) },
        { k: 'need', l: 'Need', num: 1, nosort: 1, r: (r) => P.needB(s, r.d.k) },
      ] })}
      ${pcard({ t: 'Your 4 actions', sub: 'Same checklist the SE sees in the weekly tracker', body: acts.map((a) => `<div class="tm-chk"><span class="bx ${a.done ? 'ok' : ''}">${a.done ? P.ic('check').replace('<svg ', '<svg style="width:12px;height:12px" ') : ''}</span><div><div class="sb ${a.done ? 'muted' : ''}">${esc(a.t)}</div>${a.sub ? `<div class="muted small">${esc(a.sub)}</div>` : ''}</div></div>`).join('') + `<div class="row mt8">${P.btn('Send as nudge', { act: 'nudge', args: { se: s.id, text: 'Your 4 actions today: ' + acts.filter((a) => !a.done).map((a) => a.t).join('; ') }, icon: 'send', cls: 'sm' })}</div>` })}
    </div>
    <div class="note">Target basis: <b>${esc(s.wtBasis)}</b> ${P.illus()} · month view = roll-up of weekly targets (${P.inr(P.monthTarget(s, 'gmv'))} GMV) · <a href="#/targets?tab=weekly">Edit with reason & effective date</a></div>
    ${pcard({ t: 'Incentive by component', cls: 'gold', sub: 'Slab maths for this week · provisional, not settled', acts: `<span class="note">Earned so far <b>${P.inr(ic.earned, { full: 1 })}</b> · on offer <b>${P.inr(ic.offer, { full: 1 })}</b></span>`,
      body: s.cohort === 'None' ? P.empty('No target this week', 'This SE is in the No target cohort.', 'wallet') : `<div class="tscroll"><table class="t"><thead><tr><th>Component</th><th>Slab maths</th><th>Progress</th><th class="num">Earned</th><th class="num">On offer</th><th>Rule</th></tr></thead><tbody>
        ${ic.comps.map((c) => `<tr><td class="b">${esc(c.l)}</td><td class="wrap small">${esc(c.maths)}</td><td style="min-width:120px">${P.prog(Math.min(1, c.prog), { tone: P.ragBar(c.prog) })}</td><td class="num b">${P.inr(c.earn, { full: 1 })}</td><td class="num">${P.inr(c.offer, { full: 1 })}</td><td>${P.cfgBadge(c.cfg)}</td></tr>`).join('')}
        <tr class="tot"><td>Gross</td><td class="small">${ic.gateOk ? 'Gate open' : 'Held · ' + esc(P.GATE[s.gate] ? P.GATE[s.gate][0] : 'gate n/a')}${ic.fw.cut ? ' · fair-workday cut ' + P.pct(ic.fw.cut) : ''}</td><td></td><td class="num">${P.inr(ic.gross, { full: 1 })}</td><td class="num">${P.inr(ic.offer, { full: 1 })}</td><td></td></tr>
        <tr class="tot"><td>Earned so far</td><td class="small">after gate and fair-workday rule</td><td></td><td class="num">${P.inr(ic.earned, { full: 1 })}</td><td></td><td></td></tr></tbody></table></div>` })}
    ${tInc(s)}`;
  }

  // Journey: punch-in → visits / calls / orders → punch-out, with auto-detected gaps
  const tm2m = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
  const m2tm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m % 60)).padStart(2, '0');
  function journeyEvents(s, day) {
    const r = D.seeded(s.id + 'j' + day); const ev = [];
    const pin = day === 0 ? s.att.time : '0' + (7 + (r() < 0.8 ? 1 : 0)) + ':' + String(Math.floor(r() * 40)).padStart(2, '0');
    if (!pin && day === 0) return { ev: [], pin: null };
    ev.push({ m: tm2m(pin), k: 'in', h: '<b>Punch-in</b> · selfie verified', c: s.att.status === 'late' && day === 0 ? 'o' : 'g' });
    intBySe(s.id).filter((i) => i.day === day).forEach((i) => ev.push({ m: tm2m(i.time), k: i.type, h: `<b>${i.type === 'visit' ? 'Visit' : 'Call'}</b> · ${P.mechA(i.mech, false)} · ${esc(i.outcome)}${shortVisit(i) ? ' ' + P.badge('Short visit', 'warn') : ''}`, c: i.type === 'visit' ? '' : 'n' }));
    ordBySe(s.id).filter((o) => o.daysAgo === day).forEach((o) => ev.push({ m: tm2m(o.time), k: 'order', h: `<b>Order</b> <a href="${P.L.order(o.id)}">${o.id}</a> · ${P.inr(o.amount, { full: 1 })}${o.source === 'Self-order' ? ' · self' : ''}`, c: 'g' }));
    ev.sort((a, b) => a.m - b.m);
    const endM = day === 0 ? D.nowMin : 18 * 60 + 20 + Math.floor(r() * 50);
    if (day !== 0) ev.push({ m: endM, k: 'out', h: '<b>Punch-out</b> · end-of-day report submitted', c: 'n' });
    const gapMin = P.cfg('journey_gap_min'); const out = [];
    ev.forEach((e, i) => { out.push(e); const nx = i < ev.length - 1 ? ev[i + 1].m : day === 0 ? D.nowMin : null; if (nx != null && nx - e.m >= gapMin && e.k !== 'out') out.push({ m: e.m + 1, k: 'gap', gap: nx - e.m, h: `<b class="warn-t">Gap ${Math.floor((nx - e.m) / 60) ? Math.floor((nx - e.m) / 60) + 'h ' : ''}${(nx - e.m) % 60}m</b> <span class="muted">· no visit, call or order${i === ev.length - 1 && day === 0 ? ' · still open' : ''}</span>`, c: 'o' }); });
    return { ev: out, pin, out: day === 0 ? null : m2tm(endM) };
  }
  function tJourney(s) {
    const day = P.S.tm.jday; const j = journeyEvents(s, day); const gaps = j.ev.filter((e) => e.k === 'gap');
    return `<div class="row wrap">${P.pills([[0, 'Today'], [1, 'Yesterday']].map(([k, l]) => [String(k), l]), String(day), (id) => `data-act="tmJday" data-v="${id}"`)}<span class="sp"></span><span class="note">Gaps of ${P.cfg('journey_gap_min')} min+ are flagged automatically ${P.cfgBadge('journey_gap_min')}</span>${P.btn('Route playback', { act: 'drawer', args: { n: 'playback', se: s.id }, icon: 'play', cls: 'sm' })}</div>
    <div class="grid g-21">${pcard({ t: day ? 'Yesterday' : 'Today so far', sub: j.pin ? `Punch-in ${j.pin} · punch-out ${j.out || 'not yet'}` : 'No punch-in', body: j.ev.length ? P.timeline(j.ev.map((e) => ({ t: m2tm(e.m), c: e.c, h: e.h }))) : P.empty('No journey yet', s.att.status === 'leave' ? 'On leave.' : 'Not punched in.', 'clock') })}
      ${pcard({ t: 'Summary', body: P.kvList([['Punch-in', j.pin || '—'], ['First visit', day === 0 ? s.firstVisit || '—' : (j.ev.find((e) => e.k === 'visit') ? m2tm(j.ev.find((e) => e.k === 'visit').m) : '—')], ['Last visit', day === 0 ? s.lastVisit || '—' : (j.ev.filter((e) => e.k === 'visit').slice(-1)[0] ? m2tm(j.ev.filter((e) => e.k === 'visit').slice(-1)[0].m) : '—')], ['Punch-out', j.out || (day === 0 ? 'Not yet' : '—')], ['Gaps ≥ ' + P.cfg('journey_gap_min') + ' min', gaps.length ? `<b class="warn-t">${gaps.length}</b> · longest ${Math.max(...gaps.map((g) => g.gap))} min` : '0'], ['Visits / calls / orders', `${j.ev.filter((e) => e.k === 'visit').length} / ${j.ev.filter((e) => e.k === 'call').length} / ${j.ev.filter((e) => e.k === 'order').length}`]]) + `<div class="note mt8">GPS and gaps show location and timing only · not proof of productivity.</div>` })}</div>`;
  }
  P.A.tmJday = (d) => { P.S.tm.jday = +d.v; };

  // Billed customers
  function tBilled(s) {
    const os = ordBySe(s.id).filter(live); const mtd = os.filter((o) => o.daysAgo <= 9); const lm = os.filter((o) => o.daysAgo >= 10 && o.daysAgo <= 40);
    const g = P.groupBy(mtd, (o) => o.mech); const gl = P.groupBy(lm, (o) => o.mech);
    const rows = Object.entries(g).map(([id, xs]) => { const m = D.mechById[id]; return { id, m, n: xs.length, gmv: P.sum(xs, 'amount'), lm: P.sum(gl[id] || [], 'amount'), last: Math.min(...xs.map((o) => o.daysAgo)), q: xs.filter((o) => o.qualifying).length, first: m.life === 'new' }; });
    return `<div class="card tight"><div class="stats">${P.stat({ l: 'Billed this month', v: rows.length })}${P.stat({ l: 'Billed last month', v: Object.keys(gl).length })}${P.stat({ l: 'First-time', v: rows.filter((r) => r.first).length, tone: 'info' })}${P.stat({ l: 'Billed MTD ₹', v: P.inr(P.sum(rows, 'gmv')) })}${P.stat({ l: 'Not billed yet (book)', v: D.mechanics.filter((m) => m.se === s.id).length - rows.length, tone: 'warn' })}</div></div>
    ${P.table({ id: 'se-billed-' + s.id, rows, noun: 'customers', search: (r) => r.m.name + ' ' + r.id, rowGo: (r) => P.L.mech(r.id), sort: { k: 'gmv', d: -1 }, cols: [
      { k: 'name', l: 'Customer', v: (r) => r.m.name, r: (r) => P.mechA(r.m) }, { k: 'n', l: 'Orders MTD', num: 1 }, { k: 'q', l: 'Qualifying', num: 1 },
      { k: 'gmv', l: 'GMV MTD', num: 1, r: (r) => P.inr(r.gmv, { full: 1 }) }, { k: 'lm', l: 'Last month', num: 1, r: (r) => P.inr(r.lm, { full: 1 }) },
      { k: 'last', l: 'Last order', num: 1, r: (r) => P.daysAgo(r.last) }, { k: 'first', l: 'Tag', v: (r) => (r.first ? 1 : 0), r: (r) => (r.first ? P.badge('First-time', 'info') : r.m.life === 'reactivated' ? P.badge('Reactivated', 'pos') : '') },
    ], empty: { t: 'No billed customers this month', s: 'No orders yet.' } })}`;
  }

  // Customer tasks (visit tasks as the SE sees them)
  const RULES = { first_order: () => `Done when the first order of ${P.inr(qmin(), { full: 1 })}+ is placed`, reactivation: () => `Done when an order of ${P.inr(qmin(), { full: 1 })}+ is placed`, repeat: () => 'Done when this week’s order is placed', partnr_switch: () => 'Done when a Partnr engine oil is ordered', add_line: () => 'Done when a new category is ordered', intro: () => `Done when checked in within ${P.cfg('geofence_m')} m`, manager: () => 'Done when the SE marks it complete' };
  function ctaskRows(s) {
    const b = D.beats[s.id]; const out = b.visits.map((v) => { const it = v.interaction && D.intById[v.interaction]; const done = it && it.outcome === 'Order placed' || v.type === 'intro' && v.status === 'done'; return { id: v.id, mech: v.mech, type: v.type, vs: v.status, ts: done ? 'Done' : v.status === 'missed' ? 'Missed' : v.status === 'done' ? 'Visited · open' : 'Open', time: v.time }; });
    D.tasks.filter((t) => t.se === s.id).forEach((t) => out.push({ id: t.id, mech: t.mech, type: 'manager', title: t.title, vs: '—', ts: t.status, time: t.due }));
    return out;
  }
  function tCTasks(s) {
    const all = ctaskRows(s); const ct = P.S.tm.ct; const rows = ct ? all.filter((r) => r.type === ct) : all;
    const tl = (k) => (k === 'manager' ? 'CM task' : D.visitTypes[k] || k); const types = P.uniq(all.map((r) => r.type));
    return `<div class="row wrap">${P.pills([['', 'All · ' + all.length]].concat(types.map((k) => [k, tl(k) + ' · ' + all.filter((r) => r.type === k).length])), ct, (id) => `data-act="tmCt" data-v="${id}"`)}<span class="sp"></span><span class="note">${s.tasks.done}/${s.tasks.total} done this week</span></div>
    ${P.table({ id: 'se-ct-' + s.id, rows, noun: 'tasks', sort: { k: 'time', d: 1 }, cols: [
      { k: 'time', l: 'Time / due' }, { k: 'mech', l: 'Customer', v: (r) => (r.mech ? D.mechById[r.mech].name : r.title), r: (r) => (r.mech ? P.mechA(r.mech, false) : esc(r.title)) },
      { k: 'type', l: 'Task type', r: (r) => P.badge(esc(tl(r.type)), r.type === 'reactivation' ? 'warn' : r.type === 'first_order' ? 'gold' : r.type === 'partnr_switch' ? 'pos' : 'info') },
      { k: 'vs', l: 'Visit status', r: (r) => (r.vs === '—' ? '<span class="faint">—</span>' : P.badge(r.vs, r.vs === 'done' ? 'pos' : r.vs === 'missed' ? 'crit' : '')) },
      { k: 'ts', l: 'Task status', r: (r) => P.badge(r.ts, r.ts === 'Done' ? 'pos' : r.ts === 'Missed' || r.ts === 'Overdue' ? 'crit' : r.ts.startsWith('Visited') ? 'warn' : '') },
      { k: 'rule', l: 'Completion rule', nosort: 1, cls: 'wrap', r: (r) => `<span class="small muted">${esc((RULES[r.type] || RULES.manager)())}</span>` },
    ], empty: { t: 'No customer tasks', s: 'Nothing of this type today.' } })}`;
  }
  P.A.tmCt = (d) => { P.S.tm.ct = d.v; };

  // Focus products (5 weekly focus SKUs)
  function tFocus(s) {
    const r = D.seeded(s.id + 'focus'); const wo = wkOrders(s).filter(live);
    const rows = D.focusSkus.map((id) => { const k = D.skuById[id]; if (!k) return null; const units = wo.reduce((a, o) => a + o.lines.filter((l) => l.sku === id).reduce((x, l) => x + l.qty, 0), 0); const tgt = Math.max(4, Math.round((k.price > 900 ? 4 : 18) * s.skill * (0.8 + r() * 0.4))); const cust = new Set(wo.filter((o) => o.lines.some((l) => l.sku === id)).map((o) => o.mech)).size; return { id, k, units, tgt, cust }; }).filter(Boolean);
    return `${pcard({ t: 'This week’s focus products', sub: 'Five SKUs set centrally for ' + esc(P.wk().label) + ' · unit targets illustrative', acts: `<a class="btn sm ghost" href="#/admin?tab=focus">Focus list ${P.ic('out')}</a>`, body: `<div class="list">${rows.map((x) => `<a class="li click" href="${P.L.sku(x.id)}" style="color:inherit;text-decoration:none">${x.k.img ? `<img src="assets/${x.k.img}" alt="" style="width:34px;height:34px;object-fit:contain;border-radius:8px;background:#fff">` : `<span class="tm-photo">${P.ic('box').replace('<svg ', '<svg style="width:14px;height:14px" ')}</span>`}<div class="lm"><div class="lt"><span>${esc(x.k.name)}</span>${x.k.partnr ? P.badge('Partnr', 'gold') : ''}</div><div class="ls">${P.inr(x.k.price)} · ${x.cust} customers this week</div><div class="mt4" style="max-width:320px">${P.cellBar(x.units / x.tgt, { rag: 1 })}</div></div><b class="num">${x.units} / ${x.tgt} units</b></a>`).join('')}</div>` })}
    <div class="row">${P.btn('Nudge to pitch focus products', { act: 'nudge', args: { se: s.id, text: 'Focus this week: ' + rows.filter((x) => x.units < x.tgt).map((x) => x.k.name.split(' (')[0]).slice(0, 3).join(', ') }, icon: 'send', cls: 'sm' })}</div>`;
  }

  // Attendance
  function tAttend(s) {
    const r = D.seeded(s.id + 'att'); const st = s.att.status; const inToday = st === 'in' || st === 'late';
    const match = inToday ? Math.round(91 + r() * 8) : null; const dist = inToday ? Math.round(r() * 140) : null; const geo = P.cfg('geofence_m');
    const LBL = { P: 'Present', L: 'Late', A: 'Absent', LV: 'Leave', WO: 'Week-off' };
    const lv = s.att30.map((x, i) => (x === 'LV' ? 29 - i : null)).filter((x) => x != null);
    return `<div class="grid g-21">
      ${pcard({ t: 'Today', sub: P.ATT[st][0] + (s.att.time ? ' · ' + s.att.time : ''), body: `<div class="row gap16" style="align-items:flex-start"><div class="tm-photo" style="width:96px;height:96px;border-radius:14px">${s.photo ? `<img src="assets/${s.photo}" alt="Check-in selfie" style="width:100%;height:100%;object-fit:cover;border-radius:14px">` : P.ic('users')}</div>
        ${P.kvList([['Selfie', inToday ? 'Captured at ' + s.att.time : '—'], ['Face match', inToday ? (match >= 93 ? P.badge('Matched · ' + match + '%', 'pos') : P.badge('Low match · ' + match + '%', 'warn')) : '—'], ['Check-in location', inToday ? `${esc(P.storeName(s.store))} · ${dist} m from saved point ${dist > geo ? P.badge('Outside ' + geo + ' m', 'warn') : P.badge('Inside geofence', 'pos')}` : '—'], ['Check-out', inToday ? 'Not yet' : '—'], ['Yesterday check-out', '18:' + String(20 + Math.floor(r() * 39)).padStart(2, '0')], ['Leave', s.att.leave ? esc(s.att.leave) + ' (HRMS)' : lv.length ? lv.length + ' day(s) in the last 30' : 'None'], ['Reporting time', P.cfg('reporting_time') + ' ' + P.cfgBadge('reporting_time')]])}</div>` })}
      ${pcard({ t: 'Last 30 days', sub: `${s.attDays} days present · ${s.lateDays} late`, body: `<div class="att-strip">${s.att30.map((x, i) => `<i class="${x}" title="${29 - i ? (29 - i) + ' d ago' : 'Today'} · ${LBL[x]}"></i>`).join('')}</div><div class="row wrap mt8 small muted" style="gap:12px">${Object.entries(LBL).map(([k, l]) => `<span class="row gap4"><span class="att-strip" style="display:inline-block;width:12px"><i class="${k}" style="height:12px"></i></span>${l} · ${s.att30.filter((x) => x === k).length}</span>`).join('')}</div>` })}
    </div>`;
  }

  // Follow-ups incl. promises made by the SE
  function tFollow(s) {
    const book = D.mechanics.filter((m) => m.se === s.id);
    const rows = [];
    book.filter((m) => m.followUp).forEach((m) => rows.push({ id: 'F' + m.id, mech: m.id, what: m.followUp.note, due: m.followUp.due, kind: 'Customer follow-up' }));
    intBySe(s.id).filter((i) => ['Interested', 'Follow-up'].includes(i.outcome)).forEach((i) => { const ns = aiSum(i)[1]; rows.push({ id: 'P' + i.id, mech: i.mech, what: 'Promised: ' + ns.toLowerCase(), due: i.day === 0 ? (i.outcome === 'Follow-up' ? 'In 3 days' : 'Tomorrow') : i.day === 1 ? 'Today' : 'Overdue ' + (i.day - 1) + ' d', kind: 'SE promise', src: i.id }); });
    D.tasks.filter((t) => t.se === s.id && t.status !== 'Done').forEach((t) => rows.push({ id: t.id, mech: t.mech, what: t.title, due: t.due, kind: 'CM task' }));
    const rank = (d) => (/^Overdue/.test(d) ? 0 : d === 'Today' ? 1 : d === 'Tomorrow' ? 2 : 3);
    return P.table({ id: 'se-fu-' + s.id, rows, noun: 'follow-ups', sort: { k: 'due', d: 1 }, cols: [
      { k: 'due', l: 'Due', v: (r) => rank(r.due), r: (r) => P.badge(esc(r.due), rank(r.due) === 0 ? 'crit' : rank(r.due) === 1 ? 'warn' : '') },
      { k: 'what', l: 'What', cls: 'wrap', r: (r) => esc(r.what) + (r.src ? ` · <a href="${P.L.int(r.src)}">source</a>` : '') },
      { k: 'mech', l: 'Customer', r: (r) => (r.mech ? P.mechA(r.mech, false) : '<span class="faint">—</span>') },
      { k: 'kind', l: 'Type', r: (r) => P.badge(r.kind, r.kind === 'SE promise' ? 'ai' : r.kind === 'CM task' ? 'info' : '') },
      { k: 'a', l: '', nosort: 1, r: (r) => `<span data-stop="1"><button class="btn xs" data-act="nudge" data-se="${s.id}" data-text="Reminder: ${esc(r.what)}${r.mech ? ' · ' + esc(D.mechById[r.mech].name) : ''}">${P.ic('send')}Remind</button></span>` },
    ], empty: { t: 'No open follow-ups', s: 'Nothing promised or pending.' } });
  }

  // Week-wise history (this month + last month)
  function weekRows(s) {
    const r = D.seeded(s.id + 'wk'); const WK = [['W40', '28 Sep – 4 Oct', 'Oct'], ['W41', '5 – 11 Oct', 'Oct'], ['W42', '12 – 18 Oct', 'Oct'], ['W43', '19 – 25 Oct', 'Oct'], ['W44', '26 Oct – 1 Nov', 'Oct'], ['W45', '2 – 8 Nov', 'Nov'], ['W46', '9 – 15 Nov', 'Nov']];
    const rows = WK.map(([w, l, mo], i) => {
      if (w === 'W46') return { id: w, w, l, mo, cur: true, gmv: P.wkAch(s, 'gmv'), tgt: s.wt.gmv, partnr: P.wkAch(s, 'partnr'), opd: P.wkAch(s, 'opdq'), nr: P.wkAch(s, 'newreact'), ft: P.wkAch(s, 'firstTime'), pay: s.payout.projected };
      const f = s.skill * (0.82 + r() * 0.32); const tg = Math.round(s.wt.gmv * (0.92 + r() * 0.12)); const pace = f;
      return { id: w, w, l, mo, gmv: Math.round(tg * pace), tgt: tg, partnr: Math.round(tg * pace * (0.12 + r() * 0.1)), opd: Math.round(s.wt.opdq * pace), nr: Math.round(s.wt.newreact * pace * (0.7 + r() * 0.5)), ft: Math.round(s.wt.firstTime * pace * (0.5 + r())), pay: s.cohort === 'None' ? 0 : Math.round(s.lastPayout * (0.75 + r() * 0.5) / 10) * 10 };
    });
    return rows;
  }
  function tWeeks(s) {
    const rows = weekRows(s);
    return `${P.table({ id: 'se-weeks-' + s.id, rows, noun: 'weeks', bar: false, sort: { k: 'w', d: -1 }, groups: [{ k: 'mo', l: 'Month', fn: (x) => x.mo, label: (k) => (k === 'Nov' ? 'This month · November' : 'Last month · October'), sort: (a) => (a === 'Nov' ? -1 : 1) }], groupDefault: null, cols: [
      { k: 'w', l: 'Week', r: (x) => `<b>${x.w}</b> <span class="muted small">${x.l}</span>${x.cur ? ' ' + P.badge('In progress', 'info') : ''}` },
      { k: 'gmv', l: 'GMV', num: 1, r: (x) => P.inr(x.gmv) }, { k: 'tgt', l: 'Target', num: 1, r: (x) => P.inr(x.tgt) },
      { k: 'ach', l: 'Achievement', v: (x) => x.gmv / x.tgt, r: (x) => P.cellBar(x.gmv / x.tgt, { rag: 1, marker: 1 }) },
      { k: 'b', l: 'Bucket', nosort: 1, r: (x) => (x.cur ? P.bandB(s.band) : P.badge({ red: 'Red', yellow: 'Yellow', green: 'Green' }[P.rag(x.gmv / x.tgt)], P.ragTone(x.gmv / x.tgt))) },
      { k: 'partnr', l: 'Partnr GMV', num: 1, r: (x) => P.inr(x.partnr) }, { k: 'opd', l: 'OPD qualifying', num: 1 }, { k: 'nr', l: 'New + react.', num: 1 }, { k: 'ft', l: 'First-time', num: 1 },
      { k: 'pay', l: 'Payout', num: 1, r: (x) => (x.cur ? `${P.inr(x.pay)} <span class="faint small">projected</span>` : P.inr(x.pay)) },
    ] })}<div class="note">Past weeks are derived from monthly totals for the prototype ${P.illus()}</div>`;
  }
  /* ================= Individual SE profile (redesign) =================
     Eight tabs. Overview diagnoses; the other tabs hold the evidence and link to the owning modules
     (beat planning, customers, calls, incentives, campaigns) instead of repeating their workflows.
     Older deep links (?tab=orders, journey, billed, …) are mapped to the new tab + section. */
  const SPT = [['overview', 'Overview'], ['sales', 'Sales'], ['customers', 'Customers'], ['beat', 'Beat & activity'], ['calls', 'Calls & visits'], ['targets', 'Targets & incentives'], ['campaigns', 'Campaigns'], ['actions', 'Actions & history']];
  const LEGACY = { performance: ['sales', ''], orders: ['sales', 'orders'], weeks: ['sales', 'weeks'], focus: ['sales', 'products'], billed: ['customers', 'billed'], mechanics: ['customers', ''], followups: ['customers', 'followups'], journey: ['beat', 'journey'], attendance: ['beat', 'attendance'], incentives: ['targets', ''], ctasks: ['actions', 'tasks'], activity: ['actions', ''] };
  const spHref = (s, tab, q) => '#/se/' + s.id + P.qs(Object.assign({ tab }, q || {}));
  const subPills = (s, tab, items, cur) => `<div class="sp-sub">${P.pills(items, cur, (id) => spHref(s, tab, { sub: id || null }))}</div>`;
  const kv2 = (l, v, sub, href) => `<${href ? `a href="${href}"` : 'div'} class="sp-k"><span>${l}</span><b class="num">${v}</b>${sub ? `<i>${sub}</i>` : ''}</${href ? 'a' : 'div'}>`;
  const winDays = (k) => ({ today: [0, 0], yday: [1, 1], week: [0, D.week.day - 1], mtd: [0, D.elapsedDays - 1], lm: [D.elapsedDays, D.elapsedDays + 30] })[k] || [0, D.elapsedDays - 1];
  const inWin = (o, k) => { const [a, b] = winDays(k || PK()); return o.daysAgo >= a && o.daysAgo <= b; };
  const daysLeftTxt = () => { const d = daysLeft(); return d.toFixed(d % 1 ? 1 : 0) + ' working day' + (d === 1 ? '' : 's') + ' left'; };

  function renderSE(R) {
    fresh();
    const s = D.seById[R.arg];
    if (!s) return pcard({ body: P.empty('SE not found', 'This SE is outside your scope or the ID is wrong.', 'users') });
    let tab = R.q.tab || 'overview'; let sub = R.q.sub || '';
    if (LEGACY[tab]) { sub = sub || LEGACY[tab][1]; tab = LEGACY[tab][0]; }
    if (!SPT.some(([k]) => k === tab)) tab = 'overview';
    const x = { al: alertsOf(s.id), myMechs: mechsOf([s]), ints: intBySe(s.id), orders: ordBySe(s.id), sub };
    const cnt = { customers: x.myMechs.length, beat: D.beats[s.id].visits.length || '', calls: x.ints.length || '', actions: D.tasks.filter((t) => t.se === s.id && t.status !== 'Done').length || '' };
    const tabs = P.tabs(SPT.map(([id, l]) => ({ id, l, c: cnt[id] || '' })), tab, (id) => spHref(s, id === 'overview' ? null : id));
    const body = { overview: spOverview, sales: spSales, customers: spCustomers, beat: spBeat, calls: spCalls, targets: spTargets, campaigns: spCamps, actions: spActions }[tab];
    const pr = per(); const noPer = { customers: 'Customer book is current, not period-based', targets: 'Targets and incentives use the target week and month', beat: 'Beat and activity show today', campaigns: 'Campaign dates apply', actions: 'History covers the last 30 days' }[tab];
    const ctx = `<div class="sp-ctx">${sm('calendar')}<span><b>${esc(P.dateCtx())}</b> · changes ${esc(pr.cmpL)}</span>${noPer ? `<span class="muted">· ${esc(noPer)}</span>` : ''}<span class="sp"></span><span class="muted">${esc(P.scopeLabel())}</span></div>`;
    return `${spHeader(s, x)}<div class="sp-tabs">${tabs}</div>${ctx}${body(s, R, x)}`;
  }

  function spHeader(s, x) {
    const cl = D.clusterById[s.cluster] || {}; const ci = D.cityById[s.city] || {};
    const gk = gpsK(s); const open = P.S.pop === 'sp-more';
    const im = impact(s);
    const mapOk = on(s) && gk !== 'none';
    const more = [
      `<a href="#/interactions?tab=directory&se=${s.id}">${sm('phone')} Open in Calls & Visits</a>`,
      `<a href="#/incentives?tab=eligibility">${sm('wallet')} Incentives & Payouts</a>`,
      `<a href="${'#/team' + P.qs({ view: 'all', ids: s.id, focus: s.name })}">${sm('users')} Show in All SEs</a>`,
    ].filter(Boolean).join('');
    const tenure = s.tenure < 1 ? 'New this month' : s.tenure < 12 ? s.tenure + ' months' : (s.tenure / 12).toFixed(s.tenure % 12 ? 1 : 0) + ' years';
    return `<section class="card sp-h">
      <div class="sp-top">${P.av(s.name, s.photo, 'lg')}
        <div class="sp-id"><h2>${esc(s.name)}</h2><div class="meta"><span><b>${esc(s.id)}</b></span><a href="tel:${esc(s.phone.replace(/\s/g, ''))}">${sm('phone')} ${esc(s.phone)}</a><span>${esc(s.lang)}</span></div></div>
        <div class="sp-acts" data-stop="1">
          <button class="btn sm" data-act="call" data-se="${s.id}">${P.ic('phone')}Call</button>
          <button class="btn sm" data-act="nudge" data-se="${s.id}">${P.ic('send')}Send nudge</button>
          <button class="btn sm" data-act="tmMap" data-se="${s.id}" ${mapOk ? '' : `disabled title="${on(s) ? 'No location received yet' : 'Not working today · no live location'}"`}>${P.ic('pin')}View on map</button>
          <a class="btn sm dark" href="${P.L.beat(s.id)}">${P.ic('route')}Review beat plan</a>
          <span style="position:relative"><button class="btn sm icon" data-act="pop" data-id="${open ? '' : 'sp-more'}" aria-label="More actions" aria-expanded="${open}">${P.ic('more')}</button>${open ? `<div class="pop r tm-menu" data-stop="1">${more}</div>` : ''}</span>
        </div></div>
      <div class="sp-meta">
        <div><span>Territory</span><b>${esc(P.storeName(s.store))}</b><i>${esc(ci.name || s.city)} · ${esc(cl.name || s.cluster)}</i></div>
        <div><span>Reports to</span><b>${esc(D.manager.name)}</b><i>CM</i></div>
        <div><span>Joined</span><b>${esc(s.joined)}</b><i>${tenure}</i></div>
        <div class="sp-perf"><span>Performance · ${esc(per().label)}</span><b>${P.bandB(s.band)}</b><i>${esc(String(s.bucketReason || 'From pace against target').replace(/^(Red|Yellow|Green|New)\s*·\s*/, ''))} · ${s.cohort === 'None' ? 'No-target cohort' : esc(s.cohort) + ' incentive cohort'}</i></div>
        <div class="sp-today"><span>Today</span><b>${P.badge(P.ATT[s.att.status][0] + (s.att.time ? ' · ' + s.att.time : ''), P.ATT[s.att.status][1])} ${on(s) ? (actK(s) === 'unknown' ? P.badge('Activity unknown', '') : P.badge(P.ACT[actK(s)][0], P.ACT[actK(s)][1])) : ''}</b>
          <i>${on(s) ? (gk === 'none' ? 'No GPS received' : 'GPS ' + P.ago(s.act.gpsAgo) + (gk === 'stale' ? ' · stale' : '')) : esc(lastAct(s).t)}</i></div>
        <div><span>Data as of</span><b>${esc(D.freshness.sales.at)} sales</b><i>Field ${esc(D.freshness.field.at)} · calls ${esc(D.freshness.calls.at)}${D.freshness.calls.ok ? '' : ' (delayed)'}</i></div>
      </div></section>`;
  }

  /* ---------- Overview ---------- */
  function spOverview(s, R, x) {
    const k = PK(); const pr = per(); const T = fullT(s); const g = sv(s, 'gmv'); const ach = T ? g / T : 0; const pace = paceP(s);
    const nT = (s.target.newc / D.monthDays * dOf(k)), rT = (s.target.react / D.monthDays * dOf(k));
    const vp = sv(s, 'visitsP'), vc = sv(s, 'visitsC');
    const kpis = `<div class="sp-kpis">
      ${kv2('Retail GMV', P.inr(g), P.delta(g, sv(s, 'gmv', pr.cmp)), spHref(s, 'sales'))}
      ${kv2('Partnr GMV', P.inr(sv(s, 'partnr')), P.pct(sv(s, 'partnr') / Math.max(1, g), 1) + ' of GMV', spHref(s, 'sales'))}
      ${kv2('Assigned target', P.inr(T), k === 'mtd' || k === 'lm' ? 'Month · individual' : esc(pr.label) + ' share of ' + P.inr(s.target.gmv), spHref(s, 'targets'))}
      ${kv2('Achievement', P.pct(ach), `Pace ${P.ragB(pace)}`, spHref(s, 'targets'))}
      ${kv2('Remaining target', T - g > 0 ? P.inr(T - g) : 'Met', k === 'mtd' ? daysLeftTxt() : esc(pr.label))}
      ${kv2('Orders', P.num(sv(s, 'orders')), P.num(sv(s, 'qorders')) + ' qualifying', spHref(s, 'sales', { sub: 'orders' }))}
      ${kv2('New customers', P.num(sv(s, 'newc')), noT(s) ? 'No target' : nT.toFixed(nT < 10 ? 1 : 0) + ' due so far', spHref(s, 'customers', { seg: 'new' }))}
      ${kv2('Reactivations', P.num(sv(s, 'react')), noT(s) ? 'No target' : rT.toFixed(rT < 10 ? 1 : 0) + ' due so far', spHref(s, 'customers', { seg: 'reactivated' }))}
      ${kv2('Visit completion', vp ? P.pct(vc / vp) : '—', vc + ' of ' + vp + ' visits', spHref(s, 'beat'))}
    </div>`;
    const dg = P.drawers.tmDiag({ se: s.id });
    const acts = String(dg.foot || '').split('<span class="sp"></span>')[0];
    const diag = pcard({ t: 'Performance diagnosis', sub: 'Against the monthly target · evidence behind each finding', cls: 'sp-diag', body: dg.body + (acts ? `<div class="row wrap gap8 mt12">${acts}</div>` : '') });
    return `${kpis}<div class="sp-ov">${diag}<div class="sp-col">${pendingCard(s, x)}</div></div>${oppsCard(s, x)}`;
  }

  function oppGroups(s, x) {
    const ms = x.myMechs; const rg = regs(s).filter((m) => !onCycle(m));
    const cyc = (m) => Math.max(10, Math.round(90 / Math.max(1, m.orders90) * 1.5));
    return [
      { k: 'first', l: 'First orders pending', xs: ms.filter((m) => m.opp === 'first_order').sort((a, b) => b.oppValue - a.oppValue), d: (m) => m.kyc === 'Verified' ? 'KYC verified · no first order' : esc(m.kyc) },
      { k: 'missrep', l: 'Missed reorders', xs: rg.sort((a, b) => (b.lastOrderDays - cyc(b)) - (a.lastOrderDays - cyc(a))), d: (m) => `Last order ${m.lastOrderDays} d ago · usually every ${Math.round(90 / Math.max(1, m.orders90))} d`, nov: 1 },
      { k: 'react', l: 'Reactivations', xs: ms.filter((m) => m.opp === 'reactivation').sort((a, b) => b.oppValue - a.oppValue), d: (m) => (m.lastOrderDays ? `No order in ${m.lastOrderDays} d` : 'Lapsed') },
      { k: 'partnr', l: 'Partnr opportunities', xs: ms.filter((m) => m.opp === 'partnr_switch').sort((a, b) => b.oppValue - a.oppValue), d: (m) => `Buys ${esc(m.otherOilBrand || 'other brand')} · Partnr ${P.pct(m.partnrShare)}` },
      { k: 'fu', l: 'Customer follow-ups', xs: ms.filter((m) => m.followUp).sort((a, b) => /Overdue/.test(b.followUp.due) - /Overdue/.test(a.followUp.due) || (a.followUp.due === 'Today' ? -1 : 1)), d: (m) => `${esc(m.followUp.due)} · ${esc(m.followUp.note)}`, nov: 1 },
    ];
  }
  function oppsCard(s, x) {
    const gs = oppGroups(s, x);
    const col = (g) => `<div class="sp-opp"><a class="sp-opp-h" href="${spHref(s, 'customers', { seg: g.k })}"><b class="num">${g.xs.length}</b><span>${g.l}</span>${!g.nov && g.xs.length ? `<i>est. ${P.inr(P.sum(g.xs, 'oppValue'))}</i>` : ''}</a>
      ${g.xs.length ? `<div class="sp-opp-l">${g.xs.slice(0, 3).map((m) => `<a href="${P.L.mech(m.id)}"><span>${esc(m.name)}</span><i>${g.d(m)}</i></a>`).join('')}</div>${g.xs.length > 3 ? `<a class="small" href="${spHref(s, 'customers', { seg: g.k })}">View all ${g.xs.length}</a>` : ''}` : '<div class="faint small">None open</div>'}</div>`;
    return pcard({ t: 'Open opportunities', sub: 'Highest value first · estimated values are potential, not sales', acts: `<a class="btn sm ghost" href="#/mechanics?tab=all&spoc=${s.id}">Customers & Opportunities ${P.ic('out')}</a>`, body: `<div class="sp-opps">${gs.map(col).join('')}</div>` });
  }

  function pendingCard(s, x) {
    const b = D.beats[s.id];
    const pv = b.visits.filter((v) => v.prio === 'High' && ['planned', 'missed', 'skipped'].includes(v.status));
    const ins = D.nudges.filter((n) => n.se === s.id && ['Manual', 'Broadcast', 'AI'].includes(n.source) && ['Sent', 'Delivered', 'Read'].includes(n.status));
    const fu = x.myMechs.filter((m) => m.followUp && /Today|Overdue/.test(m.followUp.due));
    const tk = D.tasks.filter((t) => t.se === s.id && t.status !== 'Done' && (t.due === 'Today' || t.due === 'Overdue'));
    const cmp = D.complaints.filter((c) => c.se === s.id && c.status !== 'Resolved');
    const row = (n, l, d, href, tone, extra) => `<a class="sp-pa ${n ? '' : 'none'}" href="${href}"><b class="num ${n ? tone : ''}">${n || '—'}</b><div><span>${l}</span><i>${n ? d : 'None'}</i>${extra || ''}</div>${P.ic('right').replace('<svg ', '<svg style="width:14px;height:14px" ')}</a>`;
    const alerts = x.al.length ? `<div class="sp-pa-al">${x.al.slice(0, 2).map((a) => `<button class="li click" data-act="drawer" data-n="alert" data-id="${a.id}">${P.sevDot(a.sev)}<span>${esc(a.title)}</span></button>`).join('')}</div>` : '';
    return pcard({ t: 'Pending actions', sub: 'What still needs someone to act', body: `<div class="sp-pas">
      ${row(pv.length, 'Priority visits pending', pv.slice(0, 2).map((v) => esc(D.mechById[v.mech].name) + ' · ' + v.time).join(' · '), spHref(s, 'beat'), 'neg')}
      ${row(ins.length, 'Manager instructions not completed', ins.length ? esc(ins[0].text.slice(0, 60)) + (ins[0].text.length > 60 ? '…' : '') + ' · ' + esc(ins[0].status) : '', spHref(s, 'actions', { type: 'nudge' }), 'warn')}
      ${row(fu.length + tk.length, 'Unresolved follow-ups', `${fu.length} customer · ${tk.length} task${tk.length === 1 ? '' : 's'} due today or overdue`, spHref(s, 'customers', { sub: 'followups' }), 'warn')}
      ${row(x.al.length, 'Open performance alerts', x.al.length ? x.al.filter((a) => a.sev === 'critical').length + ' critical' : '', spHref(s, 'actions', { type: 'alert' }), 'neg', alerts)}
      ${row(cmp.length, 'Customer issues', cmp.length ? cmp.map((c) => esc(c.type)).slice(0, 2).join(' · ') : '', '#/orders?tab=complaints', 'warn')}
    </div>` });
  }

  /* ---------- Sales ---------- */
  function spSales(s, R, x) {
    const sub = x.sub || '';
    const pills = subPills(s, 'sales', [['', 'Summary'], ['orders', 'Orders'], ['weeks', 'Week-wise history'], ['products', 'Focus products']], sub);
    if (sub === 'orders') return pills + tOrders(s, R, x);
    if (sub === 'weeks') return pills + tWeeks(s);
    if (sub === 'products') return pills + tFocus(s);
    const k = PK(); const pr = per(); const g = sv(s, 'gmv'); const T = fullT(s); const os = x.orders.filter((o) => inWin(o, k) && live(o));
    const aov = os.length ? P.sum(os, 'amount') / os.length : 0; const conv = convOf(sv(s, 'orders'), sv(s, 'visitsC'), sv(s, 'calls'));
    const kp = `<div class="sp-kpis sp-k7">
      ${kv2('GMV', P.inr(g), P.delta(g, sv(s, 'gmv', pr.cmp)))}
      ${kv2('Partnr GMV', P.inr(sv(s, 'partnr')), P.pct(sv(s, 'partnr') / Math.max(1, g), 1) + ' share · ' + (noT(s) ? 'no target' : P.pct(sv(s, 'partnr') / Math.max(1, fullPT(s))) + ' of target'))}
      ${kv2('Target achievement', P.pct(T ? g / T : 0), 'of ' + P.inr(T) + ' · pace ' + P.pct(paceP(s)))}
      ${kv2('Qualifying orders', P.num(sv(s, 'qorders')), 'of ' + P.num(sv(s, 'orders')) + ' orders · min ' + P.inr(qmin(), { full: 1 }))}
      ${kv2('Unique buying mechanics', P.num(sv(s, 'buyers')), 'of ' + x.myMechs.length + ' in book')}
      ${kv2('Average order value', aov ? P.inr(aov) : '—', os.length + ' live orders in period')}
      ${kv2('Visit-to-order conversion', P.pct(conv), 'orders ÷ (visits + 0.4 × calls)')}
    </div>`;
    const wr = weekRows(s);
    const chart = P.ch.line({ labels: wr.map((r) => r.w + (r.cur ? '*' : '')), series: [{ v: wr.map((r) => r.tgt), c: '#14224a', dash: 1, l: 'Week target' }, { v: wr.map((r) => r.gmv), c: '#163a7f', area: 1, dots: 1, l: 'GMV' }, { v: wr.map((r) => r.partnr), c: '#9db7ec', dots: 1, l: 'Partnr GMV' }], fmt: (v) => P.inr(v, { k: 1 }), h: 220 })
      + P.ch.legend([['#163a7f', 'GMV'], ['#9db7ec', 'Partnr GMV'], ['#14224a', 'Week target']]) + `<div class="note mt8">* W46 in progress · earlier weeks derived from monthly totals ${P.illus()} · <a href="${spHref(s, 'sales', { sub: 'weeks' })}">Week-wise table</a></div>`;
    // placement source (who pressed "order") is kept apart from influence (was there an SE call/visit linked to it)
    const asg = os.filter((o) => o.source !== 'Self-order'), slf = os.filter((o) => o.source === 'Self-order');
    const rec = x.orders.filter((o) => o.daysAgo <= 2 && live(o)); const linkIds = new Set(x.ints.filter((i) => i.order).map((i) => i.order));
    const lk = rec.filter((o) => linkIds.has(o.id)); const nl = rec.filter((o) => !linkIds.has(o.id));
    const bar2 = (a, b, la, lb) => { const t = a + b || 1; return `<div class="sp-split"><i style="width:${(a / t * 100).toFixed(1)}%"></i></div><div class="row small mt4"><span><b>${la}</b></span><span class="sp"></span><span class="muted">${lb}</span></div>`; };
    const src = pcard({ t: 'How orders were placed', sub: esc(pr.label) + ' · placement source only', body: `${bar2(asg.length, slf.length, `Assisted ${asg.length} · ${P.inr(P.sum(asg, 'amount'))}`, `Self-placed ${slf.length} · ${P.inr(P.sum(slf, 'amount'))}`)}
      <div class="note mt8">Assisted = placed by the SE for the customer. Self-placed = placed by the mechanic in the Partnr app. <a href="#/orders?tab=assisted">Assisted vs self</a></div>` });
    const inf = pcard({ t: 'SE influence', sub: 'Orders linked to a recorded call or visit · last 3 days', body: `${bar2(lk.length, nl.length, `Linked ${lk.length} · ${P.inr(P.sum(lk, 'amount'))}`, `No linked interaction ${nl.length}`)}
      <div class="note mt8">Attribution is only available where a call or visit recorded the order (last 3 days). A self-placed order can still be SE-influenced; unlinked doesn’t mean uninfluenced.</div>
      ${lk.length ? `<div class="list mt8">${lk.slice(0, 3).map((o) => { const i = x.ints.find((y) => y.order === o.id); return `<a class="li click" href="${P.L.order(o.id)}" style="color:inherit;text-decoration:none"><div class="lm"><div class="lt"><span>${esc(D.mechById[o.mech].name)}</span>${P.badge(o.source === 'Self-order' ? 'Self-placed' : 'Assisted', '')}</div><div class="ls">${i.type === 'visit' ? 'Visit' : 'Call'} ${i.day ? i.day + ' d ago' : 'today'} ${i.time} → order ${P.inr(o.amount, { full: 1 })}</div></div></a>`; }).join('')}</div>` : ''}` });
    return `${pills}${kp}<div class="grid g-21">${pcard({ t: 'GMV and Partnr GMV', sub: 'By week · this month and last', body: chart })}<div class="sp-col">${src}${inf}</div></div>`;
  }

  /* ---------- Customers ---------- */
  const SEG = (s) => {
    const rg = new Set(regs(s).filter((m) => !onCycle(m)).map((m) => m.id));
    return [['', 'Portfolio', () => true], ['active', 'Active', (m) => m.life === 'active'], ['buying', 'Transacting (30 d)', (m) => m.lastOrderDays != null && m.lastOrderDays <= 30], ['atrisk', 'At risk', (m) => m.life === 'atrisk'], ['inactive', 'Inactive', (m) => m.life === 'inactive'],
      ['new', 'New', (m) => m.life === 'new'], ['reactivated', 'Reactivated', (m) => m.life === 'reactivated'], ['first', 'First order pending', (m) => m.opp === 'first_order'], ['missrep', 'Missed reorder', (m) => rg.has(m.id)], ['react', 'Win back', (m) => m.opp === 'reactivation'], ['partnr', 'Partnr Switch', (m) => m.opp === 'partnr_switch'], ['fu', 'Open follow-up', (m) => !!m.followUp]];
  };
  /* 2 Dec user (CM-38): organic customers near this SE · view only (not mapped to an SE), phone masked, the CM can still call from here */
  /* 21 Dec user: renamed from Organic customers. The hidden joiner inside the word stops the dashboard-wide Mechanic to Customer rename */
  function tOrganic(s) {
    const xs = D.mechanics.filter((m) => m.store === s.store && m.se !== s.id && (!m.se || m.unmapped || m.life === 'neverordered') && (m.lastOrderDays == null || m.lastOrderDays <= 30)).slice(0, 25);
    const rows = xs.map((m) => ({ m }));
    return `<section class="card sp-org"><div class="ds-sh"><div><h3>New customers added by mech\u2060anics</h3></div></div>` + P.table({ id: 'sp-org-' + s.id, rows, noun: 'customers', title: '', noCols: true, export: false, search: (r) => r.m.name + ' ' + r.m.id, ph: 'Search customer', cols: [
      { k: 'name', l: 'Customer', lock: 1, v: (r) => r.m.name, r: (r) => P.custCell(r.m) },
      { k: 'last', l: 'Last order', num: 1, v: (r) => (r.m.lastOrderDays == null ? 999 : r.m.lastOrderDays), r: (r) => (r.m.lastOrderDays == null ? '<span class="muted">Never ordered</span>' : P.daysAgo(r.m.lastOrderDays)) },
      { k: 'phone', l: 'Phone', nosort: 1, r: (r) => `<span class="mono small">${esc(maskPhone(r.m.phone))}</span>` },
      { k: 'act', l: '', nosort: 1, r: (r) => `<button type="button" class="btn xs" data-act="call" data-mech="${esc(r.m.id)}" title="Call without seeing the number">${P.ic('phone')}Call</button>` },
    ] }) + '</section>';
  }
  function spCustomers(s, R, x) {
    const sub = x.sub || '';
    const pills = subPills(s, 'customers', [['', 'Customer book'], ['billed', 'Billed this month'], ['followups', 'Follow-ups']], sub);
    const links = `<div class="sp-links">${sm('swap')} Transfers, reassignment and open-pool assignment are handled in <a href="#/mechanics?tab=all&spoc=${s.id}">Customers & Opportunities</a> · <a href="#/mechanics?tab=pool">Open pool</a> ${P.permBadge('mech.reassign.store')}</div>`;
    if (sub === 'billed') return pills + tBilled(s) + links;
    if (sub === 'followups') return pills + tFollow(s) + links;
    const segs = SEG(s); const sg = segs.find((z) => z[0] === (R.q.seg || '')) || segs[0];
    const moved = x.myMechs.filter((m) => m.ownership.length);
    const chips = `<div class="sp-segs">${segs.map(([k, l, f]) => `<a class="${k === sg[0] ? 'on' : ''}" href="${spHref(s, 'customers', { seg: k || null })}"><b class="num">${x.myMechs.filter(f).length}</b><span>${l}</span></a>`).join('')}</div>`;
    const rows = x.myMechs.filter(sg[2]).map(bookRow);
    const tbl = P.table({ id: 'sp-book-' + s.id, rows, noun: 'customers', title: esc(sg[1]), search: (r) => r.m.name + ' ' + r.m.id + ' ' + r.m.owner + ' ' + (r.m.area || ''), ph: 'Search customer or owner', rowGo: (r) => P.L.mech(r.m.id), sort: { k: 'mtd', d: -1 }, cols: [
      { k: 'name', l: 'Customer', lock: 1, v: (r) => r.m.name, r: (r) => P.mechA(r.m) + (r.m.ownership.length ? ` ${P.badge('Transferred in', 'info')}` : '') },
      { k: 'life', l: 'Lifecycle', v: (r) => r.m.life, r: (r) => P.lifeB(r.m.life) },
      { k: 'mtd', l: 'GMV MTD', num: 1, r: (r) => P.inr(r.mtd, { full: 1 }) },
      { k: 'lastOrderDays', l: 'Last order', num: 1, v: (r) => (r.m.lastOrderDays == null ? 999 : r.m.lastOrderDays), r: (r) => P.daysAgo(r.m.lastOrderDays) },
      { k: 'lastVisitDays', l: 'Last visit', num: 1, v: (r) => (r.m.lastVisitDays == null ? 999 : r.m.lastVisitDays), r: (r) => P.daysAgo(r.m.lastVisitDays) },
      { k: 'v30', l: 'Visits (30 d)', num: 1 },
      { k: 'opp', l: 'Opportunity', v: (r) => r.m.opp || '', r: (r) => (r.m.opp ? P.badge(D.oppLabels[r.m.opp], 'info') + (r.m.oppValue ? ` <span class="small muted">est. ${P.inr(r.m.oppValue)}</span>` : '') : '<span class="faint">—</span>') },
      { k: 'fu', l: 'Follow-up', v: (r) => (r.m.followUp ? r.m.followUp.due : ''), r: (r) => (r.m.followUp ? P.badge(esc(r.m.followUp.due), /Overdue/.test(r.m.followUp.due) ? 'crit' : r.m.followUp.due === 'Today' ? 'warn' : '') : '<span class="faint">—</span>') },
      { k: 'phone', l: 'Phone', nosort: 1, hide: 1, r: (r) => `<span class="mono small" title="Masked until phone masking rules are confirmed">${esc(maskPhone(r.m.phone))}</span>` },
      { k: 'potential', l: 'Potential', hide: 1, v: (r) => r.m.potential, r: (r) => P.badge(r.m.potential, r.m.potential === 'High' ? 'gold' : '') },
      { k: 'partnr', l: 'Partnr share', num: 1, hide: 1, v: (r) => r.m.partnrShare, r: (r) => P.pct(r.m.partnrShare) },
      { k: 'lm', l: 'Last month', num: 1, hide: 1, r: (r) => P.inr(r.lm, { full: 1 }) },
    ], empty: { t: 'No customers here', s: 'Pick another segment.' } });
    return `${pills}${chips}${tbl}${moved.length ? `<div class="note">${moved.length} customers were transferred to ${esc(s.name.split(' ')[0])} · see <a href="${spHref(s, 'actions', { type: 'assign' })}">assignment history</a>.</div>` : ''}${links}`;
  }

  /* ---------- Beat & activity ---------- */
  function spBeat(s, R, x) {
    const sub = x.sub || '';
    const b = D.beats[s.id]; const n = (f) => b.visits.filter(f).length;
    const acts = `<div class="row wrap gap8"><a class="btn sm dark" href="${P.L.beat(s.id)}">${P.ic('edit')}Review / edit plan</a><button class="btn sm" data-act="tmMap" data-se="${s.id}" ${on(s) && gpsK(s) !== 'none' ? '' : 'disabled'}>${P.ic('pin')}View live tracking</button><button class="btn sm" data-act="drawer" data-n="playback" data-se="${s.id}">${P.ic('play')}Planned vs actual route</button></div>`;
    const pills = subPills(s, 'beat', [['', 'Today’s visits'], ['journey', 'Journey'], ['attendance', 'Attendance']], sub);
    if (sub === 'journey') return pills + tJourney(s);
    if (sub === 'attendance') return pills + tAttend(s);
    const vis3 = x.ints.filter((i) => i.type === 'visit'); const vis0 = vis3.filter((i) => i.day === 0);
    const outc = P.groupBy(vis3, (i) => i.outcome);
    const jx = journeyEvents(s, 0); const gaps = jx.ev.filter((e) => e.k === 'gap');
    const exc = [
      ...b.visits.filter((v) => v.prio === 'High' && (v.status === 'missed' || v.status === 'skipped')).map((v) => ['crit', `Priority visit ${v.status} · ${esc(D.mechById[v.mech].name)} at ${v.time}`]),
      ...vis3.filter((i) => shortVisit(i)).slice(0, 3).map((i) => ['warn', `Short visit (${i.dur} min) · ${esc(D.mechById[i.mech].name)} · ${i.day ? i.day + ' d ago' : 'today'}`]),
      ...vis3.filter((i) => i.gps && !i.gps.inRadius).map((i) => ['warn', `Visit logged ${i.gps.acc} m from the shop · ${esc(D.mechById[i.mech].name)} · check before acting; GPS can drift`]),
      gaps.length ? ['info', `${gaps.length} gap${gaps.length > 1 ? 's' : ''} of ${P.cfg('journey_gap_min')}+ min without logged activity today (longest ${Math.max(...gaps.map((e) => e.gap))} min) · <a href="${spHref(s, 'beat', { sub: 'journey' })}">journey</a>`] : null,
      b.status === 'published' && !b.ack ? ['warn', 'Plan not acknowledged by the SE'] : null,
    ].filter(Boolean);
    const stats = `<div class="sp-kpis sp-k7">
      ${kv2('Planned', b.visits.length, 'Plan ' + esc(b.status) + (b.status === 'published' ? (b.ack ? ' · acknowledged' : ' · not acknowledged') : ''))}
      ${kv2('Completed', n((v) => v.status === 'done'), n((v) => v.status === 'inprogress') ? '1 in progress' : '')}
      ${kv2('Missed / skipped', n((v) => v.status === 'missed' || v.status === 'skipped'), '')}
      ${kv2('Priority visits', n((v) => v.prio === 'High'), n((v) => v.prio === 'High' && v.status !== 'done') + ' still open')}
      ${kv2('Unique mechanics', new Set(vis0.map((i) => i.mech)).size, new Set(vis3.map((i) => i.mech)).size + ' in last 3 days')}
      ${kv2('Current activity', on(s) ? (actK(s) === 'unknown' ? 'Unknown' : P.ACT[actK(s)][0]) : P.ATT[s.att.status][0], on(s) ? (gpsK(s) === 'none' ? 'No GPS received' : 'GPS ' + P.ago(s.act.gpsAgo)) : '')}
      ${kv2('Visit outcomes', vis3.length ? P.pct((outc['Order placed'] || []).length / vis3.length) : '—', 'visits ending in an order · 3 days')}
    </div>`;
    const oc = pcard({ t: 'Visit outcomes', sub: 'Last 3 days · ' + vis3.length + ' visits', body: vis3.length ? P.ch.hbars(Object.entries(outc).sort((a, c) => c[1].length - a[1].length).map(([l, xs]) => ({ l, v: xs.length, c: l === 'Order placed' ? 'var(--green)' : null }))) : P.empty('No visits logged', '', 'route') });
    const ex = pcard({ t: 'Visit exceptions', sub: exc.length + ' to look at', body: exc.length ? `<div class="list">${exc.slice(0, 8).map(([t, h]) => `<div class="li">${P.sevDot(t === 'crit' ? 'critical' : t === 'warn' ? 'warning' : 'info')}<div class="lm"><div class="ls" style="white-space:normal;color:var(--body)">${h}</div></div></div>`).join('')}</div>` : P.empty('No exceptions', 'Visits are on plan.', 'check') });
    return `${pills}<div class="row wrap" style="justify-content:space-between;align-items:center">${acts}<span class="note">Plan editing, rota and replanning stay in Beat Plans & Field</span></div>${stats}<div class="grid g2">${oc}${ex}</div>${tBeat(s, 1)}`;
  }

  /* ---------- Calls & visits ---------- */
  function spCalls(s, R, x) {
    const ints = x.ints; const calls = ints.filter((i) => i.type === 'call'), vis = ints.filter((i) => i.type === 'visit');
    const recd = ints.filter((i) => i.rec).length;
    const outc = P.groupBy(ints, (i) => i.outcome);
    const obj = [];
    ints.filter((i) => i.outcome === 'Not interested').forEach((i) => obj.push(['Happy with current supplier', i]));
    ints.filter((i) => i.outcome === 'Interested').forEach((i) => obj.push(['Wants a price before ordering', i]));
    ints.filter((i) => i.outcome === 'Follow-up').forEach((i) => obj.push(['Waiting on a stock check', i]));
    ints.filter((i) => i.flags.includes('Price objection unhandled')).forEach((i) => obj.push(['Price objection not handled', i]));
    const og = Object.entries(P.groupBy(obj, (o) => o[0])).sort((a, b) => b[1].length - a[1].length);
    const prom = ints.filter((i) => ['Interested', 'Follow-up'].includes(i.outcome));
    const cmp = D.complaints.filter((c) => c.se === s.id).sort((a, b) => (a.status === 'Resolved') - (b.status === 'Resolved') || a.ageH - b.ageH);
    const kp = `<div class="sp-kpis sp-k7">
      ${kv2('Interactions', ints.length, calls.length + ' calls · ' + vis.length + ' visits · 3 days')}
      ${kv2('Ended in an order', (outc['Order placed'] || []).length, ints.length ? P.pct((outc['Order placed'] || []).length / ints.length) + ' of interactions' : '')}
      ${kv2('Recording available', ints.length ? P.pct(recd / ints.length) : '—', recd + ' of ' + ints.length + (D.freshness.calls.ok ? '' : ' · sync delayed'))}
      ${kv2('Customer objections', obj.length, og.length ? esc(og[0][0]) : 'None recorded')}
      ${kv2('Follow-up commitments', prom.length, 'promised to customers', spHref(s, 'customers', { sub: 'followups' }))}
      ${kv2('Customer complaints', cmp.filter((c) => c.status !== 'Resolved').length, cmp.length + ' in the last 2 weeks', '#/orders?tab=complaints')}
    </div>`;
    const recent = ints.slice().sort((a, b) => a.day - b.day || b.time.localeCompare(a.time)).slice(0, 4);
    const ai = pcard({ t: 'Recent AI summaries', sub: 'From recorded calls and visits ' + P.illus('AI summary'), acts: `<a class="btn sm ghost" href="#/interactions?tab=directory&se=${s.id}">Calls, Visits & Coaching ${P.ic('out')}</a>`, body: recent.length ? `<div class="list">${recent.map((i) => `<a class="li click" href="${P.L.int(i.id)}" style="color:inherit;text-decoration:none;align-items:flex-start"><span class="sp-ty ${i.type}">${i.type === 'visit' ? 'Visit' : 'Call'}</span><div class="lm"><div class="lt"><span>${esc(D.mechById[i.mech].name)}</span>${P.badge(esc(i.outcome), i.outcome === 'Order placed' ? 'pos' : '')}${i.rec ? '' : P.badge('No recording', '')}</div><div class="ls" style="white-space:normal">${esc(aiSum(i)[0])} <b>Next:</b> ${esc(aiSum(i)[1])}</div></div><span class="small muted nowrap">${i.day ? i.day + ' d ago' : 'Today'} ${i.time}</span></a>`).join('')}</div>` : P.empty('No calls or visits recorded', '', 'phone') });
    const ob = pcard({ t: 'Objections & commitments', body: `${og.length ? `<div class="sec-t">What customers raised</div>${P.ch.hbars(og.map(([l, xs]) => ({ l, v: xs.length })))}` : '<div class="faint small">No objections recorded</div>'}
      <div class="sec-t mt12">Promised follow-ups · ${prom.length}</div>${prom.length ? `<div class="list">${prom.slice(0, 4).map((i) => `<a class="li click" href="${P.L.int(i.id)}" style="color:inherit;text-decoration:none"><div class="lm"><div class="lt"><span>${esc(D.mechById[i.mech].name)}</span></div><div class="ls">${esc(aiSum(i)[1])}</div></div></a>`).join('')}</div>` : '<div class="faint small">None</div>'}
      ${cmp.length ? `<div class="sec-t mt12">Complaints</div><div class="list">${cmp.slice(0, 3).map((c) => `<div class="li"><div class="lm"><div class="lt"><span>${esc(c.type)}</span>${P.badge(esc(c.status), c.status === 'Resolved' ? 'pos' : c.sev === 'High' ? 'crit' : 'warn')}</div><div class="ls">${esc(D.mechById[c.mech].name)} · ${c.ageH} h ago · ${esc(c.owner)}</div></div></div>`).join('')}</div>` : ''}` });
    const tbl = P.table({ id: 'sp-ints-' + s.id, rows: ints, noun: 'interactions', title: 'All calls and visits · last 3 days', rowGo: (i) => P.L.int(i.id), sort: { k: 'when', d: 1 }, cols: [
      { k: 'when', l: 'When', v: (i) => i.day * 10000 - +i.time.replace(':', ''), r: (i) => (i.day === 0 ? 'Today' : i.day === 1 ? 'Yesterday' : i.day + ' d ago') + ' ' + i.time },
      { k: 'type', l: 'Type', r: (i) => P.badge(i.type === 'visit' ? 'Visit' : 'Call', i.type === 'visit' ? 'info' : '') }, { k: 'mech', l: 'Customer', r: (i) => P.mechA(i.mech, false) },
      { k: 'dur', l: 'Duration', num: 1, r: (i) => i.dur + ' min' + (shortVisit(i) ? ' ' + P.badge('Short', 'warn') : '') }, { k: 'outcome', l: 'Outcome' },
      { k: 'rec', l: 'Recording', v: (i) => (i.rec ? 1 : 0), r: (i) => (i.rec ? P.badge('Available', 'pos') : '<span class="faint">None</span>') },
      { k: 'ai', l: 'AI summary', nosort: 1, cls: 'wrap', r: (i) => `<span class="small">${esc(aiSum(i)[0])}</span>` },
      { k: 'next', l: 'Next step', nosort: 1, cls: 'wrap', r: (i) => `<span class="small b">${esc(aiSum(i)[1])}</span>` },
      { k: 'flags', l: 'AI flags', hide: 1, v: (i) => i.flags.length, r: (i) => (i.flags.length ? i.flags.map((f) => P.badge(esc(f), 'warn')).join(' ') : '<span class="faint">—</span>') },
    ] });
    return `${kp}<div class="grid g-21">${ai}${ob}</div>${tbl}`;
  }

  /* ---------- Targets & incentives ---------- */
  function spTargets(s, R, x) {
    const m = s.p.mtd; const d = D.elapsedDays;
    const rows = [['Retail GMV', s.target.gmv, m.gmv, P.inr], ['Partnr GMV', noT(s) ? 0 : s.target.partnr, m.partnr, P.inr], ['Orders', s.target.orders, m.orders, P.num], ['New customers', noT(s) ? 0 : s.target.newc, m.newc, P.num], ['Reactivations', noT(s) ? 0 : s.target.react, m.react, P.num]];
    const mt = pcard({ t: 'Assigned monthly targets', sub: `November · ${d} of ${D.monthDays} working days gone · ${daysLeftTxt()}`, acts: `<a class="btn sm ghost" href="#/targets">Targets & Allocation ${P.ic('out')}</a>`, body: `<div class="tscroll"><table class="t"><thead><tr><th>Target</th><th class="num">Assigned</th><th class="num">Achieved</th><th>Achievement</th><th class="num">Remaining</th><th class="num">Needed per day</th></tr></thead><tbody>
      ${rows.map(([l, t, a, f]) => (t ? `<tr><td class="b">${l}</td><td class="num">${f(t)}</td><td class="num">${f(a)}</td><td style="min-width:160px">${bar(a / t, { exp: d / D.monthDays, tone: P.ragBar(a / t / (d / D.monthDays)) })}<span class="small">${P.pct(a / t)}</span></td><td class="num">${t - a > 0 ? f(Math.round(t - a)) : P.badge('Met', 'pos')}</td><td class="num">${t - a > 0 && daysLeft() ? f(Math.ceil((t - a) / daysLeft())) : '—'}</td></tr>` : `<tr><td class="b">${l}</td><td colspan="5" class="faint small">No target assigned (No-target cohort)</td></tr>`)).join('')}</tbody></table></div><div class="note mt8">Marker on each bar = where the SE should be by now.</div>` });
    return `${mt}${tTargets(s, R, x)}<div class="sp-links">${sm('wallet')} Scheme rules, slabs and payouts are managed in <a href="#/incentives">Incentives & Payouts</a>. Figures here are this SE’s view only.</div>`;
  }

  /* ---------- Campaigns ---------- */
  function spCamps(s) {
    const rows = campRows(s);
    if (!rows.length) return pcard({ body: P.empty('No campaigns', 'None assigned in this cluster.', 'megaphone') });
    const ms = mechsOf([s]); const os = ordBySe(s.id).filter(live); const ints = intBySe(s.id);
    const seg = { 'CMP-PS20': (m) => m.opp === 'partnr_switch', 'CMP-WB11': (m) => m.opp === 'reactivation' || m.life === 'reactivated', 'CMP-BRK': (m) => m.opp === 'add_line' };
    const card = (x) => {
      const c = x.c; const skus = (c.skus || []).map((id) => D.skuById[id]).filter(Boolean);
      const rel = os.filter((o) => o.daysAgo <= 10 && (skus.length ? o.lines.some((l) => c.skus.includes(l.sku)) : D.mechById[o.mech] && D.mechById[o.mech].life === 'reactivated'));
      const tgt = new Set(ms.filter(seg[c.id] || (() => false)).map((m) => m.id)); const rv = ints.filter((i) => tgt.has(i.mech));
      return `<article class="sp-camp"><div class="sp-camp-h"><div><a href="${P.L.camp(c.id)}"><b>${esc(c.name)}</b></a> ${P.badge(c.status, c.status === 'Active' ? 'pos' : c.status === 'Upcoming' ? 'info' : '')}<div class="muted small">${esc(c.objective)} · ${esc(c.start)} – ${esc(c.end)}</div></div><a class="btn sm ghost" href="${P.L.camp(c.id)}">Campaign detail ${P.ic('out')}</a></div>
        <div class="sp-camp-g">
          <div><span>Target metric</span><b>${esc(c.kpi)}</b><i>Offer: ${esc(c.offer)}</i></div>
          <div><span>${esc(s.name.split(' ')[0])}’s achievement vs pace</span>${c.status === 'Upcoming' ? '<b class="faint">Not started</b>' : P.cellBar(x.ach, { marker: 1 })}<i>Team: ${P.pct(c.achieved / Math.max(1, c.target))} of target</i></div>
          <div><span>Participation</span><b>${x.part === '—' ? '—' : x.part + ' mechanics contacted'}</b><i>${tgt.size ? tgt.size + ' eligible customers in book' : 'All customers eligible'}</i></div>
          <div><span>Related activity</span><b>${rel.length} orders · ${rv.length} visits/calls</b><i>${rel.length ? P.inr(P.sum(rel, 'amount')) + ' in campaign window' : 'No related orders yet'}</i></div>
        </div>
        <div class="sp-camp-p"><span class="small muted">Eligible products:</span> ${skus.length ? skus.map((k) => P.badge(esc(k.name.split(' (')[0]), k.partnr ? 'gold' : '')).join(' ') : '<span class="small">Any order from a reactivated customer</span>'}</div></article>`;
    };
    return `<div class="sp-camps">${rows.map(card).join('')}</div><div class="note">Achievement vs pace and participation are per-SE estimates from campaign totals ${P.illus()}. Campaign setup and budgets live in <a href="#/campaigns">Campaigns</a>.</div>`;
  }

  /* ---------- Actions & history ---------- */
  const minsAgo = (t) => {
    if (t == null) return 0; if (typeof t === 'number') return t; const str = String(t).trim();
    if (/^just now$/i.test(str)) return 0; let mm;
    if ((mm = str.match(/^(\d+)\s*(min|h|d)\b/))) return +mm[1] * { min: 1, h: 60, d: 1440 }[mm[2]];
    if ((mm = str.match(/^(\d{1,2}):(\d{2})$/))) return Math.max(0, D.nowMin - (+mm[1] * 60 + +mm[2]));
    if ((mm = str.match(/^(\d{1,2}) (\w{3})/))) { const mo = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(mm[2]); if (mo >= 0) return Math.max(0, Math.round((D.now - new Date(2026, mo, +mm[1])) / 60000)); }
    return 0;
  };
  const HT = { nudge: 'Nudges & instructions', task: 'Tasks & follow-ups', plan: 'Beat-plan revisions', assign: 'Customer assignment', alert: 'Alerts' };
  function history(s) {
    const ev = [];
    D.nudges.filter((n) => n.se === s.id).forEach((n) => {
      const sys = n.source === 'System' || n.source === 'AI'; const ig = ignored(n);
      const out = n.outcome ? n.outcome : n.status === 'Completed' ? 'Completed' : n.status === 'Acknowledged' ? 'Acknowledged by SE' : ig ? 'No response yet' : n.status;
      ev.push({ ty: 'nudge', m: n.sentAgo, who: sys ? (n.source === 'AI' ? 'AI recommendation' : 'System rule') : n.by || D.manager.name, t: (n.source === 'Call' ? 'Call' : sys ? 'System nudge' : 'Manager nudge') + ' · ' + n.text, out, tone: n.status === 'Completed' ? 'pos' : ig ? 'crit' : n.status === 'Acknowledged' ? 'info' : '' });
    });
    (D.tmLog[s.id] || []).forEach((h) => ev.push({ ty: /task/i.test(h.what) ? 'task' : 'nudge', m: minsAgo(h.at), who: h.by || D.manager.name, t: h.what, out: '', tone: '' }));
    D.tasks.filter((t) => t.se === s.id).forEach((t) => ev.push({ ty: 'task', m: minsAgo(t.created), who: t.from, t: 'Task · ' + t.title + (t.mech && D.mechById[t.mech] ? ' · ' + D.mechById[t.mech].name : ''), out: t.status + (t.status !== 'Done' ? ' · due ' + t.due : ''), tone: t.status === 'Done' ? 'pos' : t.due === 'Overdue' ? 'crit' : '', id: t.id }));
    mechsOf([s]).filter((m) => m.followUp && /^Handed to/.test(m.followUp.due)).forEach((m) => ev.push({ ty: 'task', m: 0, who: D.manager.name, t: 'Follow-up handed over · ' + m.name, out: m.followUp.due, tone: 'info' }));
    (D.beats[s.id].history || []).forEach((h) => ev.push({ ty: 'plan', m: minsAgo(h.at), who: h.by, t: `Plan v${h.v} · ${h.note}`, out: '', tone: '' }));
    D.mechanics.forEach((m) => (m.ownership || []).forEach((o) => { if (o.to === s.name || o.from === s.name) ev.push({ ty: 'assign', m: minsAgo(o.date), who: o.by || 'Sales ops', t: `${o.to === s.name ? 'Received' : 'Moved out'} · ${m.name}${o.to === s.name ? ' from ' + o.from : ' to ' + o.to}`, out: o.reason, tone: '' }); }));
    D.alerts.filter((a) => a.se === s.id).forEach((a) => ev.push({ ty: 'alert', m: a.ageMin, who: 'System', t: 'Alert · ' + a.title, out: a.status + (a.history && a.history.length > 1 ? ' · ' + a.history[a.history.length - 1].note : ''), tone: a.status === 'Resolved' ? 'pos' : a.sev === 'critical' ? 'crit' : 'warn', alert: a.id }));
    return ev.sort((a, b) => a.m - b.m);
  }
  function spActions(s, R, x) {
    if (x.sub === 'tasks') return subPills(s, 'actions', [['', 'Timeline'], ['tasks', 'Customer tasks']], 'tasks') + tCTasks(s);
    const all = history(s); const ty = R.q.type || '';
    const ev = ty ? all.filter((e) => e.ty === ty) : all;
    const pills = `<div class="row wrap">${P.pills([['', 'All · ' + all.length]].concat(Object.entries(HT).map(([k, l]) => [k, l + ' · ' + all.filter((e) => e.ty === k).length])), ty, (id) => spHref(s, 'actions', { type: id || null }))}<span class="sp"></span>${P.btn('Send nudge', { act: 'nudge', args: { se: s.id }, icon: 'send', cls: 'sm' })}</div>`;
    const mine = all.filter((e) => e.ty === 'nudge' || e.ty === 'task'); const closed = mine.filter((e) => e.tone === 'pos').length; const noResp = mine.filter((e) => e.tone === 'crit').length;
    const sum = `<div class="sp-kpis sp-k4">${kv2('Interventions', mine.length, 'nudges, instructions and tasks')}${kv2('Completed or acted on', closed, mine.length ? P.pct(closed / mine.length) : '')}${kv2('No response', noResp, 'ignored nudges or overdue tasks')}${kv2('Open alerts', x.al.length, all.filter((e) => e.ty === 'alert' && e.tone === 'pos').length + ' resolved')}</div>`;
    const ICN = { nudge: 'send', task: 'check', plan: 'route', assign: 'swap', alert: 'alert' };
    const list = ev.length ? `<div class="sp-tl">${ev.slice(0, 60).map((e) => `<div class="sp-ev ${e.tone}"><span class="ic">${sm(ICN[e.ty])}</span><div class="b"><div class="t">${esc(e.t)}</div><div class="w">${esc(e.who || '')} · ${e.m ? P.age(e.m) + ' ago' : 'just now'}</div></div>${e.out ? `<span class="o ${e.tone}">${esc(e.out)}</span>` : ''}${e.alert ? `<button class="btn xs" data-act="drawer" data-n="alert" data-id="${e.alert}">Open</button>` : ''}</div>`).join('')}</div>` : P.empty('Nothing here yet', 'No activity of this type in the last 30 days.', 'clock');
    return `${subPills(s, 'actions', [['', 'Timeline'], ['tasks', 'Customer tasks']], '')}${sum}${pills}${pcard({ t: 'What happened', sub: 'Newest first · the right-hand column shows what happened after each intervention', body: list })}`;
  }

  P.css(`
  .sp-h{padding:18px 20px}
  .sp-top{display:flex;gap:14px;align-items:center;flex-wrap:wrap}.sp-id{flex:1;min-width:200px}.sp-id h2{margin:0;font-size:20px;font-weight:800}
  .sp-id .meta{display:flex;gap:12px;flex-wrap:wrap;font-size:12.5px;color:var(--muted);margin-top:3px}.sp-id .meta a{color:inherit;display:inline-flex;gap:4px;align-items:center}
  .sp-acts{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
  .sp-meta{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:0;margin-top:16px;border-top:1px solid var(--line);padding-top:12px}
  .sp-meta>div{display:flex;flex-direction:column;gap:3px;padding:0 14px;border-left:1px solid var(--line);min-width:0}.sp-meta>div:first-child{padding-left:0;border-left:0}
  .sp-meta span{font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}.sp-meta b{font-size:13.5px;display:flex;gap:4px;flex-wrap:wrap;align-items:center}.sp-meta i{font-style:normal;font-size:11.5px;color:var(--muted)}
  .sp-tabs{margin-top:4px}.sp-ctx{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:12px;color:var(--body);margin:-4px 0 4px}
  .sp-sub .pills{margin-bottom:2px}
  .sp-kpis{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:8px}.sp-kpis.sp-k7{grid-template-columns:repeat(7,minmax(0,1fr))}.sp-kpis.sp-k4{grid-template-columns:repeat(4,minmax(0,1fr))}
  .sp-k{display:flex;flex-direction:column;gap:2px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 12px;color:inherit;text-decoration:none;min-width:0}a.sp-k:hover{border-color:#c9d3e6;background:var(--surface-2)}
  .sp-k span{font-size:11.5px;font-weight:600;color:var(--muted)}.sp-k b{font-size:18px;font-weight:800;line-height:1.2}.sp-k i{font-style:normal;font-size:11px;color:var(--muted);line-height:1.3}
  .sp-ov{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(300px,1fr);gap:16px;align-items:start}.sp-col{display:flex;flex-direction:column;gap:16px;min-width:0}
  .sp-pas{display:flex;flex-direction:column}
  a.sp-pa{display:flex;gap:12px;align-items:center;padding:10px 4px;border-bottom:1px solid var(--line);color:inherit;text-decoration:none}a.sp-pa:last-child{border-bottom:0}a.sp-pa:hover{background:var(--surface-2)}
  .sp-pa>b{width:30px;font-size:18px;font-weight:800;text-align:center;flex:none}.sp-pa>b.neg{color:var(--red-600)}.sp-pa>b.warn{color:#b26a00}.sp-pa.none>b{color:var(--faint)}
  .sp-pa>div{flex:1;min-width:0;display:flex;flex-direction:column}.sp-pa span{font-weight:600;font-size:13px}.sp-pa i{font-style:normal;font-size:11.5px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .sp-pa-al{display:flex;flex-direction:column;margin-top:4px}.sp-pa-al .li{border:0;background:none;padding:2px 0;font:inherit;font-size:12px;text-align:left;gap:6px;cursor:pointer}
  .sp-opps{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
  .sp-opp{display:flex;flex-direction:column;gap:6px;min-width:0}.sp-opp-h{display:flex;flex-direction:column;min-height:66px;color:inherit;text-decoration:none;background:var(--surface-2);border-radius:10px;padding:8px 10px}.sp-opp-h:hover{background:#eef3fd}
  .sp-opp-h b{font-size:18px;font-weight:800}.sp-opp-h span{font-size:12px;font-weight:600}.sp-opp-h i{font-style:normal;font-size:11px;color:var(--muted)}
  .sp-opp-l{display:flex;flex-direction:column}.sp-opp-l a{display:flex;flex-direction:column;padding:5px 2px;border-bottom:1px solid var(--line);color:inherit;text-decoration:none;min-width:0}.sp-opp-l a:hover span{color:var(--blue)}
  .sp-opp-l span{font-size:12.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sp-opp-l i{font-style:normal;font-size:11px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .sp-segs{display:flex;flex-wrap:wrap;gap:6px}.sp-segs a{display:flex;align-items:baseline;gap:6px;padding:6px 10px;border:1px solid var(--line);border-radius:999px;color:var(--body);text-decoration:none;font-size:12.5px}
  .sp-segs a b{font-weight:800}.sp-segs a.on{border-color:var(--blue);background:#eef3fd;color:var(--ink)}.sp-segs a:hover{background:var(--surface-2)}
  .sp-links{font-size:12.5px;color:var(--muted);display:flex;gap:6px;align-items:center;flex-wrap:wrap}
  .sp-split{height:10px;border-radius:6px;background:#e9e3cf;overflow:hidden}.sp-split i{display:block;height:100%;background:#163a7f}
  .sp-ty{flex:none;font-size:10.5px;font-weight:700;padding:2px 6px;border-radius:6px;background:#eef3fd;color:var(--blue)}.sp-ty.call{background:var(--surface-2);color:var(--body)}
  .sp-camps{display:flex;flex-direction:column;gap:12px}.sp-camp{border:1px solid var(--line);border-radius:12px;padding:14px 16px;background:#fff;display:flex;flex-direction:column;gap:12px}
  .sp-camp-h{display:flex;gap:10px;justify-content:space-between;align-items:flex-start}.sp-camp-h a{color:inherit}
  .sp-camp-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.sp-camp-g>div{display:flex;flex-direction:column;gap:3px;background:var(--surface-2);border-radius:10px;padding:8px 10px;min-width:0}
  .sp-camp-g span{font-size:11px;color:var(--muted);font-weight:600}.sp-camp-g b{font-size:13px}.sp-camp-g i{font-style:normal;font-size:11px;color:var(--muted)}
  .sp-tl{display:flex;flex-direction:column}.sp-ev{display:flex;gap:10px;align-items:center;padding:9px 2px;border-bottom:1px solid var(--line)}.sp-ev:last-child{border-bottom:0}
  .sp-ev .ic{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--surface-2);flex:none;color:var(--muted)}
  .sp-ev .b{flex:1;min-width:0}.sp-ev .t{font-size:13px}.sp-ev .w{font-size:11.5px;color:var(--muted)}
  .sp-ev .o{flex:none;font-size:11.5px;font-weight:600;padding:3px 8px;border-radius:999px;background:var(--surface-2);color:var(--body);max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .sp-ev .o.pos{background:#e6f4ec;color:var(--green)}.sp-ev .o.crit{background:#fdecea;color:var(--red-600)}.sp-ev .o.info{background:#eef3fd;color:var(--blue)}
  .sp-diag .tm-kv8{grid-template-columns:repeat(4,minmax(0,1fr))}
  @media (max-width:1280px){.sp-kpis{grid-template-columns:repeat(5,minmax(0,1fr))}.sp-meta{grid-template-columns:repeat(3,minmax(0,1fr));row-gap:12px}.sp-meta>div:nth-child(4){padding-left:0;border-left:0}.sp-opps{grid-template-columns:repeat(3,minmax(0,1fr))}}
  @media (max-width:1000px){.sp-ov{grid-template-columns:1fr}.sp-kpis.sp-k7{grid-template-columns:repeat(4,minmax(0,1fr))}.sp-camp-g{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media (max-width:640px){.sp-kpis,.sp-kpis.sp-k7,.sp-kpis.sp-k4{grid-template-columns:repeat(2,minmax(0,1fr))}.sp-meta{grid-template-columns:repeat(2,minmax(0,1fr))}.sp-meta>div{padding:0 8px}.sp-meta>div:nth-child(odd){padding-left:0;border-left:0}.sp-opps{grid-template-columns:1fr}.sp-diag .tm-kv8{grid-template-columns:repeat(2,minmax(0,1fr))}}
  `);


  P.css(`
  .r-team .ts8-t .ts8-tl{color:inherit;text-decoration:none}.r-team .ts8-t .ts8-tv{color:inherit;text-decoration:none;display:block}.r-team .ts8-t .ts8-tv:hover b,.r-team .ts8-t .ts8-tl:hover{text-decoration:underline}
  .r-team .ts8-s a{color:inherit;text-decoration:underline;text-decoration-color:#c9d0dc;text-underline-offset:2px}.r-team .ts8-s a:hover{color:#163a7f;text-decoration-color:#163a7f}
  .r-team .ts8-leg{display:flex;flex-wrap:wrap;gap:6px 18px}
  .r-team .ts8-leg a{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:#374151;text-decoration:none;padding:2px 0}.r-team .ts8-leg a:hover{color:#163a7f}.r-team .ts8-leg a:hover b{text-decoration:underline}
  .r-team .ts8-leg i{width:8px;height:8px;border-radius:50%;flex:none}.r-team .ts8-leg b{color:#14224a;font-weight:600}
  /* AI Suggested Interventions · inset AI panel inside Team snapshot: lavender-to-warm wash, lavender hairline, action queue rows */
  .r-team .ts11-iv{position:relative;display:flex;flex-direction:column;gap:10px;padding:12px 12px 12px;border-radius:10px;border:1px solid #e2dbf7;background:linear-gradient(105deg,rgba(124,92,232,.07) 0%,rgba(124,92,232,.03) 45%,rgba(245,180,60,.07) 100%),#fff;box-shadow:0 0 0 3px rgba(124,92,232,.035),0 1px 2px rgba(20,34,74,.04)}
  .r-team .ts11-h{display:flex;align-items:center;gap:7px;padding:2px 2px 0}
  .r-team .ts11-spk{display:inline-flex;color:#6b4fd8;flex:none}.r-team .ts11-spk svg{width:16px;height:16px}
  .r-team .ts11-h>div{display:flex;flex-direction:column;min-width:0;flex:1}.r-team .ts11-h b{font-size:13px;font-weight:600;color:#14224a}.r-team .ts11-h span:not(.ts11-spk):not(.ts11-tag){font-size:11.5px;color:#6d7794}
  .r-team .ts11-tag{font-size:11px;font-weight:600;color:#6b4fd8;background:rgba(124,92,232,.09);border-radius:99px;padding:2px 8px;flex:none}
  .r-team .ts11-q{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
  .r-team .ts11-i{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:12px;align-items:center;padding:9px 12px 9px 10px;border-radius:8px;background:rgba(255,255,255,.88);border:1px solid rgba(226,219,247,.9)}
  .r-team .ts11-n{display:grid;place-items:center;height:40px;border-radius:8px;background:#f3f5f9}.r-team .ts11-n b{font-size:19px;font-weight:600;color:#14224a;line-height:1}
  .r-team .ts11-i.crit .ts11-n{background:#fdecec}.r-team .ts11-i.crit .ts11-n b{color:#c8423b}.r-team .ts11-i.warn .ts11-n{background:#fdf1e6}.r-team .ts11-i.warn .ts11-n b{color:#c76a1f}
  .r-team .ts11-b{min-width:0;display:flex;flex-direction:column;gap:2px}
  .r-team .ts11-t{font-size:13px;font-weight:600;color:#14224a}.r-team .ts11-im{font-size:12px;color:#5b6475}
  .r-team .ts11-ch{display:flex;flex-wrap:wrap;gap:4px;margin-top:3px}.r-team .ts11-ch span{font-size:11px;font-weight:500;color:#4a3f7a;background:#f3f0fd;border:1px solid #e6e0fa;border-radius:99px;padding:1px 8px;white-space:nowrap}
  .r-team .ts11-a{display:flex;flex-direction:column;align-items:flex-end;gap:3px}
  .r-team .ts11-a .btn.ts11-cta{white-space:nowrap;background:#163a7f!important;border-color:#163a7f!important;color:#fff!important}.r-team .ts11-a .btn.ts11-cta:hover{background:#12306a!important}
  .r-team .ts11-a .ts8-cl{font-size:11px}
  @media (max-width:640px){.r-team .ts11-i{grid-template-columns:40px minmax(0,1fr)}.r-team .ts11-a{grid-column:2;align-items:flex-start;flex-direction:row;flex-wrap:wrap;gap:8px}.r-team .ts11-h span:not(.ts11-spk):not(.ts11-tag){white-space:normal}}
  .r-team .ts8-iv{display:flex;flex-direction:column;gap:6px}
  .r-team .ts8-i{display:grid;grid-template-columns:40px minmax(0,1fr) auto;gap:12px;align-items:center;padding:10px 12px;border:1px solid var(--t5-line2,#eef0f4);border-radius:8px}
  
  .r-team .ts8-n{font-size:20px;font-weight:600;color:#14224a;text-align:center}
  .r-team .ts8-io{font-size:13px;font-weight:600;color:#14224a}.r-team .ts8-id{font-size:12px;color:#6d7794;line-height:1.4;margin-top:1px}
  .r-team .ts8-ia{display:flex;flex-direction:column;align-items:flex-end;gap:4px}.r-team .ts8-ia .btn{white-space:nowrap;color:#163a7f;border-color:#c9d6f2}
  .r-team .ts8-cl{font-size:11.5px;color:#6d7794;white-space:nowrap}.r-team .ts8-cl:hover{color:#163a7f}
  @media (max-width:640px){.r-team .ts8-i{grid-template-columns:32px minmax(0,1fr)}.r-team .ts8-ia{grid-column:2;align-items:flex-start;flex-direction:row;flex-wrap:wrap}}
  `);

  P.css(`
  .r-team .ts9-lvl{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:-4px}
  .r-team .ts9-ll{font-size:13px;font-weight:600;color:#14224a}.r-team .ts9-or{font-size:12.5px;color:#6d7794}.r-team .ts9-ln{font-size:12px;color:#6d7794}
  .r-team .ts9-na{color:#b42318;font-weight:600}
  .r-team .ts9-tbar{padding:14px 16px!important;align-items:center;flex-wrap:wrap}
  .r-team .ts9-tbar .tsearch{margin:0}
  .r-team .ts9-tbar .tsearch input{width:200px}.r-team .ts9-tbar{gap:8px!important}
  .r-team .ts7-nm .ts9-why{color:#b42318!important;font-size:11.5px}
  .r-team .ts9-sn{font-size:12px;color:#6d7794;white-space:nowrap}button.ts9-sn{color:#163a7f}
  .r-team .ts9-ss{height:34px;width:auto;max-width:200px}
  .r-team .ts9-scroll.lim{max-height:calc(44px + 10 * 63px + 50px);overflow-y:scroll}
  .r-team .ts9-scroll::-webkit-scrollbar{width:10px;height:10px}.r-team .ts9-scroll::-webkit-scrollbar-thumb{background:#c9d0dc;border-radius:6px;border:2px solid #fff}.r-team .ts9-scroll::-webkit-scrollbar-track{background:#f4f6fa}
  .r-team .ts9-scroll{scrollbar-width:thin;scrollbar-color:#c9d0dc #f4f6fa}
  .r-team .ts7-tbl .ts9-scroll table.t thead th{position:sticky;top:0;z-index:2}
  .r-team .ts7-tbl .ts9-scroll table.t thead th.nm,.r-team .ts7-tbl .ts9-scroll table.t thead th.ts7-ac{z-index:3}
  .r-team .ts7-tbl .ts9-scroll table.t tfoot td{position:sticky;bottom:0;z-index:2;background:#f8faff;border-top:1px solid #e3e7ef;font-weight:700}
  .r-team .ts7-tbl .ts9-scroll table.t tfoot td.nm,.r-team .ts7-tbl .ts9-scroll table.t tfoot td.ts7-ac{z-index:3}
  .r-team .ts7-tbl table.t tr.att td.nm{box-shadow:inset 3px 0 0 #e5484d,1px 0 0 #eef0f4}
  .r-team .ts7-tbl table.t tr.att.sel td.nm{box-shadow:inset 3px 0 0 #e5484d,inset 0 0 0 9999px #eef3fd}
  .r-team .ts9-why{font-size:11.5px;color:#b42318;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:220px}
  .r-team .ts9-more{font-size:12px;color:#6d7794;padding:8px 16px;border-top:1px solid #eef0f4;background:#fafbfd}
  .r-team .ts9-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;padding:14px 16px}
  .r-team .ts9-cards.lim{max-height:820px;overflow-y:auto;scrollbar-width:thin;scrollbar-color:#c9d0dc #f4f6fa}
  .r-team .ts9-card{display:flex;flex-direction:column;gap:10px;border:1px solid #e8ebf1;border-radius:8px;padding:12px 14px;background:#fff;cursor:pointer;min-width:0}
  .r-team .ts9-card:hover{border-color:#c9d6f2}.r-team .ts9-card.on{background:#f5f8fe;box-shadow:0 0 0 2px rgba(22,58,127,.18)}
  .r-team .ts9-card .h{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}.r-team .ts9-card .nm{display:flex;flex-direction:column;min-width:0}.r-team .ts9-card .nm b{font-size:14px;color:#14224a}.r-team .ts9-card .nm span{font-size:11.5px;color:#6d7794}
  .r-team .ts9-card .g{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap}.r-team .ts9-card .g span{font-size:11.5px;color:#6d7794;width:100%}.r-team .ts9-card .g b{font-size:18px;color:#14224a}.r-team .ts9-card .g i{font-style:normal;font-size:12px;color:#6d7794}
  .r-team .ts9-card .a{display:flex;align-items:center;gap:8px}.r-team .ts9-card .a>:first-child{flex:1}.r-team .ts9-card .a .num{font-weight:600;font-size:12.5px;color:#14224a}
  .r-team .ts9-card .k{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 10px;border-top:1px solid #eef0f4;padding-top:8px}
  .r-team .ts9-card .k span{display:flex;flex-direction:column}.r-team .ts9-card .k i{font-style:normal;font-size:11px;color:#6d7794}.r-team .ts9-card .k b{font-size:13px;color:#14224a;font-weight:600}.r-team .ts9-card .k b.neg{color:#b42318}
  .r-team .ts9-ctot{display:flex;gap:10px;flex-wrap:wrap;align-items:baseline;padding:10px 16px;border-top:1px solid #e3e7ef;background:#f8faff;font-size:12.5px;color:#4b5563}.r-team .ts9-ctot b{color:#14224a}
  .ts9-full{position:fixed;inset:0;z-index:80}
  .ts9-fs{position:absolute;inset:0;background:rgba(15,30,70,.28);backdrop-filter:blur(1.5px)}
  .ts9-fp{position:absolute;inset:24px;background:#fff;border-radius:12px;box-shadow:0 20px 60px rgba(15,30,70,.25);display:flex;flex-direction:column;padding:18px 20px;gap:12px;overflow:hidden}
  .ts9-fh{display:flex;align-items:center;gap:12px}.ts9-fh h3{margin:0;font-size:17px;font-weight:600;color:#14224a}.ts9-fh .sub{font-size:12.5px;color:#6d7794;margin-top:2px}.ts9-fh .sp{flex:1}
  .r-team .ts9-fullt{flex:1;min-height:0;display:flex;flex-direction:column}.r-team .ts9-fullt .ts9-scroll{flex:1;min-height:0;overflow:auto}
  @media (max-width:640px){.r-team .ts9-ln{display:none}.ts9-fp{inset:8px;padding:12px}}
  `);

  /* ================= Dark Store detail page (#/tstore/<storeId>) =================
     Opened from Territory Summary (Dark store rows). The store stays fixed as the page's entity; period and page filters
     (Performance band · Cohort · Attendance) apply. Store GMV = the sum of its SEs' attributed GMV, the same figure as
     the Territory table; orders with no SE attribution are reported separately and never spread across SEs. */
  P.navOwner.tstore = 'team';
  P.PAGE_F.tstore = []; // the store is fixed; SE filters live in the table
  P.route('tstore', {
    title: () => '', hdr2: true, periodSeg: true, // 17 Nov user: the first card introduces the store (same pattern as the SE and customer pages)
    crumbs: (R) => [['My Team', '#/team'], [D.storeById[R.arg] ? P.storeName(R.arg) : R.arg]],
    render: renderStore,
  });
  P.S.tm.ds = P.S.tm.ds || { lens: 'sales', attn: false };
  // open from Territory Summary: remember where we came from so Back restores grouping, filters and scroll
  const openStore = (id) => {
    P.S.tm.dsBack = { hash: location.hash || '#/team', y: (typeof window !== 'undefined' ? window.scrollY : 0), grp: P.S.tm.grp, drill: P.S.tm.drill, tq: P.S.tm.tq };
    P.S.pf.tstore = {}; P.S.tm.ds = { qf: 'all', f: { coh: [], att: [], st: [] } }; // fresh table filters for each store
    P.S.pop = null; P.S.drawer = null; P.go('#/tstore/' + encodeURIComponent(id));
  };
  P.A.dsBack = () => {
    const b = P.S.tm.dsBack || { hash: '#/team?view=summary', y: 0 };
    if (b.grp) P.S.tm.grp = b.grp; P.S.tm.drill = b.drill || null; P.S.tm.tq = b.tq || '';
    P.go(/^#\/team/.test(b.hash) ? b.hash : '#/team?view=summary');
    const y = b.y || 0; [60, 250].forEach((t) => setTimeout(() => { try { window.scrollTo(0, y); } catch (e) { /* noop */ } }, t));
    return false;
  };
  // breadcrumb: My Team / Territory summary / Store (the shared header drops same-page crumbs, so add it here)
  P.after.push(() => { try {
    if (P.R.name !== 'tstore') return; const k = document.querySelector('.hero2-k.crumbs'); if (!k || k.querySelector('.ds-crumb')) return;
    const a = k.querySelector('a'); if (a) a.insertAdjacentHTML('afterend', '<span class="sep">/</span><a href="#/team?view=summary" class="ds-crumb" data-act="dsBack">Territory summary</a>');
  } catch (e) { /* headless */ } });

  const dsStatus = (s) => {
    if (s.band === 'new') return ['New · ramp-up', 'info', 'Limited history, still ramping up'];
    if (!(sv(s, 'tgt') > 0)) return ['No target', '', 'No target configured for this period'];
    if (offDuty(s)) return ['Off duty', '', 'On leave or weekly off today'];
    const p = paceP(s); return p >= 1 ? ['On track', 'pos', `${P.pct(p)} of expected by now`] : p >= RED() ? ['Behind pace', 'warn', `${P.pct(p)} of expected by now`] : ['Significantly behind', 'crit', `${P.pct(p)} of expected by now`];
  };
  const dsCoh = (s) => (D.cohorts[s.cohort] && s.cohort !== 'None' ? `<span class="ds-coh"><i style="background:${D.cohorts[s.cohort].color}"></i>${esc(s.cohort)}</span>` : '<span class="faint" title="No incentive cohort target">—</span>');
  const mechFlags = (m) => { const ia = +P.cfg('inactive_days') || 60; const closed = m.shopStatus && /Closed/.test(m.shopStatus.s); const never = m.lastOrderDays == null; return { closed, never, inactive: !closed && !never && m.lastOrderDays > ia, first: !closed && never && m.kyc !== 'KYC pending', reorder: !closed && reorderDue(m), partnr: !closed && (m.opp === 'partnr_switch' || m.opp === 'add_line') && m.orders90 > 0 }; };
  const covDays = () => +P.cfg('coverage_cycle_days') || 14;
  const vNow = (v) => v.tMin <= D.nowMin; // due so far vs scheduled later today
  function dsMenu(s) {
    const pid = 'dsm-' + s.id; const open = P.S.pop === pid;
    return `<span style="position:relative" data-stop="1"><button class="btn xs icon" data-act="pop" data-id="${open ? '' : pid}" aria-label="Actions for ${esc(s.name)}" aria-expanded="${open}">${P.ic('more')}</button>${open ? `<div class="pop r tm-menu" data-stop="1">
      <button data-act="call" data-se="${s.id}">${sm('phone')} Call SE</button>
      <button data-act="tmNudge1" data-se="${s.id}">${sm('send')} Send nudge</button>
      <a href="${P.L.beat(s.id)}">${sm('route')} Beat plan calendar</a>
      <a href="${'#/beat' + P.qs({ tab: 'map', cluster: s.cluster, city: s.city, store: s.store })}">${sm('pin')} View on map</a>
      <button data-act="drawer" data-n="tmDiag" data-se="${s.id}">${sm('sparkle')} Review performance diagnosis</button></div>` : ''}</span>`;
  }
  function renderStore(R) {
    fresh(); model();
    const st = D.storeById[R.arg];
    if (!st) return pcard({ body: P.empty('Dark store not found', 'It may have been removed or renamed. Use the breadcrumb to go back to Territory summary.', 'pin') });
    const city = D.cityById[st.city] || {}; const cl = D.clusterById[st.cluster] || {};
    const xs = D.ses.filter((s) => s.store === st.id); // store-wide: table filters never change these totals
    const pr = per(); const geo = { cluster: st.cluster, city: st.city, store: st.id };
    const fr = D.freshness || {}; const mat = ['sales', 'field'].filter((k) => fr[k] && (!fr[k].ok || fr[k].ageMin > 60));
    const head = dsHead(st, xs, city, cl, fr, mat); const headOld = `<div class="ds-meta"><span>Cluster <b>${esc(cl.full || st.cluster)}</b></span><span>City <b>${esc(city.name || st.city)}</b></span><span>Dark store ID <b class="mono">${esc(st.id)}</b></span><span class="sp"></span><span class="ds-upd" title="Sales & orders updated ${esc((fr.sales || {}).at || D.nowL)} · field activity ${esc((fr.field || {}).at || D.nowL)}">Last updated ${esc((fr.sales || {}).at || D.nowL)}</span>${mat.length ? `<span class="ds-dly">${P.ic('alert')}${esc(mat.map((k) => fr[k].label).join(', '))} delayed</span>` : ''}</div>`;
    if (!xs.length) return `<div class="r-team ds-page">${head}${pcard({ body: P.empty('No SEs assigned to this dark store', 'Assign SEs from Targets & Allocation, or open another store from Territory summary.', 'users') })}</div>`;
    const A = terr(st.id, P.storeName(st.id), xs);
    // ---- KPI cards: Store workforce · Retail GMV · Partnr GMV · Target achievement ----
    const cnt = (k) => xs.filter((s) => s.att.status === k).length;
    const nIn = A.inn, leave = cnt('leave'), off = cnt('off'), nci = cnt('nci'), abs = cnt('absent');
    const noT = !(A.tgt > 0); const closed = PK() === 'yday' || PK() === 'lm';
    const stState = noT ? ['No target', ''] : closed ? (A.ach >= 1 ? ['Target met', 'pos'] : ['Target missed', 'crit']) : A.pace >= 1 ? ['On track', 'pos'] : ['Behind expected pace', A.pace >= RED() ? 'warn' : 'crit'];
    const ptAch = A.ptgt ? A.partnr / A.ptgt : null; const pC = P.tot(xs, 'partnr', pr.cmp);
    const chg = (cur, prev) => { const c = P.chg(cur, prev); return c == null || !isFinite(c) ? '' : `<span class="ds-chg ${Math.abs(c) < 0.005 ? '' : c > 0 ? 'up' : 'dn'}" title="Compared with ${esc(pr.cmpL.replace(/^vs /, ''))}">${c > 0 ? '▲' : c < 0 ? '▼' : ''} ${Math.abs(c * 100).toFixed(1)}% ${esc(pr.cmpL)}</span>`; };
    const kpis = dsKpis(st, xs, A, { nIn, noT, closed, stState, ptAch, pC, chg, geo });
    // ---- Store intelligence & opportunities: customer activity · one top opportunity · other opportunities ----
    const t = (m) => P.tot(xs, m, pr.cur), c = (m) => P.tot(xs, m, pr.cmp);
    const rep = Math.max(0, t('orders') - t('firstTime') - t('react')), repC = Math.max(0, c('orders') - c('firstTime') - c('react'));
    const mq = (extra) => '#/mechanics' + P.qs(Object.assign({ tab: 'all' }, geo, extra));
    const ca = [
      { l: 'Active buying customers', v: t('buyers'), p: c('buyers'), big: 1, href: mq({ kpi: 'transacting' }), tip: 'Unique customers with at least one order in the period' },
      { l: 'Repeat orders', v: rep, p: repC, big: 1, href: mq({ kpi: 'transacting' }), tip: 'Orders from customers who had ordered before (orders − first orders − reactivation orders). Counts orders, not customers.' },
      { l: 'New customers', v: t('newc'), p: c('newc'), href: mq({ kpi: 'new' }), tip: 'Customers who placed their first qualifying order in the period' },
      { l: 'Reactivated customers', v: t('react'), p: c('react'), href: mq({ kpi: 'reactivated' }), tip: 'Previously inactive customers who ordered again in the period' },
    ];
    const book = mechsOf(xs); const pool = D.mechanics.filter((m) => m.store === st.id && !m.se);
    // four AI opportunity cards, same component; order fixed by the brief. Unassigned (open pool) stays in Customers & Opportunities.
    const OP = [
      { k: 'partnr', l: 'Partnr brand opportunities', why: 'Buying other oil brands today', q: { opp: 'partnr' }, cta: 'Review customers', list: book.filter((m) => mechFlags(m).partnr) },
      { k: 'reorder', l: 'Repeat orders due', why: 'Regulars past their usual reorder cycle', q: { opp: 'reorder' }, cta: 'Review customers', list: book.filter((m) => mechFlags(m).reorder) },
      { k: 'first', l: 'First orders pending', why: 'Onboarded, but no first order yet', q: { opp: 'firstorder' }, cta: 'Follow up', list: book.filter((m) => mechFlags(m).first) },
      { k: 'react', l: 'Reactivation opportunities', why: `Dormant · no order in ${P.cfg('inactive_days') || 60}+ days`, q: { kpi: 'inactive' }, cta: 'Win back', list: book.filter((m) => mechFlags(m).inactive) },
    ].map((o) => Object.assign(o, { cnt: o.list.length, v: P.sum(o.list, (m) => m.oppValue || 0), sp: P.uniq(o.list.map((m) => m.se)).length, href: mq(o.q) }));
    const top = OP.filter((o) => o.cnt).sort((a, b) => b.v - a.v || b.cnt - a.cnt)[0];
    const caH = dsCa(st, xs, book, t, c, mq); const caOld = `<div class="ds-ca">${ca.map((x) => `<a href="${x.href}" title="${esc(x.tip)}"><span class="l">${x.l}</span><b class="num">${P.num(x.v)}</b>${x.big ? chg(x.v, x.p) || '<span class="ds-chg">No comparison</span>' : ''}</a>`).join('')}</div>`;
    // AI insight cards · same pattern as Recommended actions on My Team: finding headline, evidence + estimated impact, one action
    const HL = { partnr: (n) => `${P.num(n)} customer${n === 1 ? '' : 's'} could switch to Partnr`, reorder: (n) => `${P.num(n)} regular${n === 1 ? '' : 's'} missed their reorder cycle`, first: (n) => `${P.num(n)} onboarded customer${n === 1 ? '' : 's'} yet to order`, react: (n) => `${P.num(n)} dormant customer${n === 1 ? '' : 's'} to win back` };
    const EV = { partnr: 'They buy other oil brands or skip a Partnr category.', reorder: 'Regular buyers past their usual reorder interval.', first: 'Registered or KYC-verified, no first order yet.', react: `No order in ${P.cfg('inactive_days') || 60}+ days after buying regularly.` };
    const TONE = { partnr: '', reorder: 'warn', first: '', react: 'warn' };
    const opsH = `<div class="ts7-ras ds-ras">${OP.map((o) => `<div class="ts7-ra ${TONE[o.k]} ${o.cnt ? '' : 'z'}"><div class="h"><i></i><b>${o.cnt ? HL[o.k](o.cnt) : esc(o.l) + ': none right now'}</b></div>
        ${o === top ? '<span class="ds-tp">Top priority</span>' : ''}<p class="ds-p1" title="${esc(EV[o.k])}">${EV[o.k]}</p>
        ${o.cnt ? `<a class="btn xs" href="${o.href}">${esc(o.cta)} · ${P.num(o.cnt)}${ic5('right', 13)}</a>` : ''}</div>`).join('')}</div>`;
    const FAC = { partnr: 'Review customers', reorder: 'Review customers', first: 'Follow up', react: 'Win back' };
    const opT = OP.filter((o) => o.cnt).map((o) => `<div class="ds-ot"><b>${HL[o.k](o.cnt)}</b><p>${EV[o.k]}</p><a class="btn xs" href="${o.href}">${esc(FAC[o.k])}</a></div>`).join('');
    const intel = `${caH}${opT ? `<section class="card ds-ai-card ds-op2"><div class="ds-oh">${ic5('sparkle', 16)}<h3>Store opportunities</h3></div><div class="ds-og">${opT}</div></section>` : ''}`;
    // ---- SE performance: one table, quick filters, compact toolbar ----
    const S = P.S.tm.ds; S.f = S.f || { coh: [], att: [], st: [] }; const tid = 'ds-' + st.id;
    const ar = new Map(xs.map((s) => [s.id, dsAttn(s)]));
    const vis = (s) => (D.beats[s.id] ? D.beats[s.id].visits : []);
    const appl = (s) => s.band !== 'new' && fullT(s) > 0 && !offDuty(s);
    const QF = [['all', 'All SEs', () => true], ['attn', 'Needs attention', (s) => ar.get(s.id).length > 0], ['behind', 'Behind expected pace', (s) => appl(s) && paceP(s) < 1], ['nci', 'Not checked in', (s) => s.att.status === 'nci' || s.att.status === 'absent'], ['gate', 'Incentive gate closed', (s) => s.gate === 'locked']];
    const qf = QF.find((x) => x[0] === S.qf) || QF[0];
    const ff = (s) => (!S.f.coh.length || S.f.coh.includes(s.cohort)) && (!S.f.att.length || S.f.att.includes(s.att.status)) && (!S.f.st.length || S.f.st.includes(dsStatus(s)[0]));
    const rows = xs.slice(); void ff; // 17 Nov user: only the list (no quick filters, Filters, search or export)
    const gateL = { open: ['Open', 'pos'], atrisk: ['Near qualification', 'warn'], locked: ['Closed', 'crit'] };
    const FL = { perf: 'Below pace', followup: 'Follow-ups missed', attend: 'Attendance gap', prio: 'Priority visits missed' };
    const cols = [
      { k: 'name', l: 'SE', lock: 1, cls: 'ds-nmc', v: (s) => s.name, r: (s) => `<span class="ds-nm">${P.who(s, s.id + (s.cohort && s.cohort !== 'None' ? ' · ' + s.cohort : ''))}</span>` },
      { k: 'att', l: 'Attendance', v: (s) => s.att.status, r: (s) => P.attB(s) },
      { k: 'ach', l: 'Sales vs target', w: '180px', tip: 'Retail GMV and achievement of the SE’s own target for the period. GMV is SE-attributed: orders from the customers mapped to this SE. The tick marks where they should be by now.', v: (s) => (fullT(s) ? sv(s, 'gmv') / fullT(s) : -1), r: (s) => { const T = fullT(s); const g = sv(s, 'gmv'); if (!T) return `<div class="ds-sp"><b>${P.inr(g)}</b><span class="faint">No target</span></div>`; const a = g / T; const e = Math.min(1, sv(s, 'tgt') / T); const pp = paceP(s); const tn = pp >= 0.995 ? 'green' : pp >= RED() ? 'orange' : 'red'; return `<div class="ds-sp" title="${P.inr(g)} of ${P.inr(T)} target · ${P.pct(e)} expected by now"><div class="v"><b>${P.inr(g)}</b><span>${P.pct(a)}</span></div>${bar(a, { exp: e, marker: 1, tone: tn })}</div>`; } },
      { k: 'partnr', l: 'Partnr GMV', num: 1, v: (s) => sv(s, 'partnr'), r: (s) => P.inr(sv(s, 'partnr')) },
      { k: 'orders', l: 'Orders', num: 1, v: (s) => sv(s, 'orders'), r: (s) => P.num(sv(s, 'orders')) },
      { k: 'buyers', l: 'Customers', v: (s) => sv(s, 'buyers'), tip: 'Unique customers who ordered, with new and reactivated customers in the period', r: (s) => `<span class="ds-cu"><b>${P.num(sv(s, 'buyers'))}</b> unique<small>${P.num(sv(s, 'newc'))} new · ${P.num(sv(s, 'react'))} reactivated</small></span>` },
      { k: 'beat', l: 'Beat progress', num: 1, v: (s) => { const v = vis(s); return v.length ? v.filter((x) => x.status === 'done').length / v.length : -1; }, r: (s) => { const v = vis(s); if (!v.length) return '<span class="faint">No plan</span>'; const d = v.filter((x) => x.status === 'done').length; const due = v.filter(vNow).length; const tn = !due ? '' : d >= due ? 'ok' : d >= due * 0.7 ? 'warn' : 'bad'; return `<a class="ds-bp ${tn}" href="${P.L.beat(s.id)}" data-stop="1" title="${d} of ${v.length} planned visits done · ${due} due by now · open beat plan">${d}/${v.length}</a>`; }, tip: 'Visits completed / visits planned today (each SE’s own plan). Red or amber means fewer done than were due by now.' },
      { k: 'flags', l: 'Flags', nosort: 1, v: (s) => ar.get(s.id).length, r: (s) => { const r = ar.get(s.id); const tg = r.map((k) => `<button type="button" class="ds-flag ${k === 'followup' ? 'warn' : 'bad'}" data-act="drawer" data-n="tmDiag" data-se="${s.id}" data-stop="1" title="${esc(ATTN_T[k]())} · open diagnosis">${esc(FL[k])}</button>`); if (s.gate === 'locked') tg.push('<span class="ds-flag warn" title="Incentive gate closed">Gate closed</span>'); return tg.length ? `<span class="ds-flags">${tg.join('')}</span>` : '<span class="faint">None</span>'; } },
      { k: 'menu', l: '', nosort: 1, lock: 1, r: (s) => `<span class="ds-acts" data-stop="1"><button type="button" class="btn sm icon" data-act="call" data-se="${s.id}" title="Call ${esc(s.name)}" aria-label="Call ${esc(s.name)}">${P.ic('phone')}</button><button type="button" class="btn sm icon" data-act="tmNudge1" data-se="${s.id}" title="Send a nudge to ${esc(s.name)}" aria-label="Send a nudge to ${esc(s.name)}">${P.ic('send')}</button></span>` },
    ];
    const qfc = `<div class="ds-qf">${QF.map(([k, l, fn]) => `<button class="${qf[0] === k ? 'on' : ''}" data-act="dsQf" data-v="${k}">${esc(l)}<b class="num">${xs.filter(fn).length}</b></button>`).join('')}</div>`;
    const nF = S.f.coh.length + S.f.att.length + S.f.st.length; const fOpen = P.S.pop === 'ds-f';
    const FO = { coh: ['Cohort', ['Yellow', 'Blue', 'Orange', 'Green'].filter((x) => D.cohorts[x]).map((x) => [x, x])], att: ['Attendance', Object.entries(P.ATT).map(([k, v]) => [k, v[0]])], st: ['Performance status', ['On track', 'Behind pace', 'Significantly behind', 'New · ramp-up', 'No target', 'Off duty'].map((x) => [x, x])] };
    const fpop = fOpen ? `<div class="pop r ds-fpop" data-stop="1">${Object.entries(FO).map(([g, [lab, opts]]) => `<div class="tm-mf-h">${lab}</div>${opts.map(([v, l]) => { const n = xs.filter((s) => (g === 'coh' ? s.cohort : g === 'att' ? s.att.status : dsStatus(s)[0]) === v).length; const on = S.f[g].includes(v); return n || on ? `<label class="opt ${on ? 'sel' : ''}"><input type="checkbox" data-act="dsF" data-g="${g}" data-v="${esc(v)}" ${on ? 'checked' : ''}> ${esc(l)}<span class="c">${n}</span></label>` : ''; }).join('')}`).join('')}<div class="pf"><span class="muted small">${nF} selected</span><span>${nF ? '<button class="linkbtn" data-act="dsFx">Clear</button>' : ''}<button class="linkbtn" data-act="pop" data-id="">Done</button></span></div></div>` : '';
    const ctl = (full) => `<div class="ts13-ctl"><label class="ts13-q">${P.ic('search')}<span class="sr">Search SEs in this store</span><input id="tq-${tid}${full ? '-f' : ''}" data-in="tq" data-t="${tid}" value="${esc((P.S.t[tid] || {}).q || '')}" placeholder="Search SE or ID"></label>
      <span style="position:relative" data-stop="1"><button class="btn sm ds-fb ${nF ? 'on' : ''}" data-act="pop" data-id="${fOpen ? '' : 'ds-f'}" aria-expanded="${fOpen}">${P.ic('filter')}Filters${nF ? ` <b>${nF}</b>` : ''}</button>${full ? '' : fpop}</span>
      <button class="btn sm icon" data-act="dsFull" title="${full ? 'Collapse' : 'Expand'}" aria-label="${full ? 'Collapse table' : 'Expand table'}">${full ? MIN2 : MAX2}</button></div>`;
    const tbl = (full) => P.table({ id: tid, rows, cols, bar: false, noCols: true, select: false, rowGo: (s) => P.L.se(s.id), search: (s) => s.name + ' ' + s.id, noun: 'SEs', sort: { k: 'ach', d: 1 }, pageSize: 25,
      empty: { t: 'No SEs match', s: 'Change the quick filter, clear Filters or the search.' } });
    DSV = { rows: rows.slice(), st };
    const nA = xs.filter((s) => ar.get(s.id).length).length;
    void nA; const shead = (full) => `<div class="ds-sh"><div><h3>SE performance</h3></div><span class="sp"></span>${full ? ctl(full) : ''}</div>`; void qfc;
    const spocs = `<section class="card ds-spocs" id="ds-spocs">${shead()}${tbl()}</section>`;
    const full = S.full ? `<div class="ts9-full" role="dialog" aria-modal="true" aria-label="SE performance, expanded"><div class="ts9-fs" data-act="dsFull"></div><div class="ts9-fp ds-fullp">${shead(1)}${tbl(1)}</div></div>` : '';
    return `<div class="r-team ds-page">${head}${kpis}${intel}${spocs}${full}</div>`;
  }
  let DSV = null;
  // attention for this page: never flag SEs on leave or weekly off for a single day
  const dsAttn = (s) => { const r = attnR(s); return (s.att.status === 'leave' || s.att.status === 'off') && (PK() === 'today' || PK() === 'yday') ? [] : r; };
  P.A.dsQf = (d) => { P.S.tm.ds.qf = d.v; const t = P.S.t['ds-' + P.R.arg]; if (t) t.p = 0; };
  P.A.dsF = (d) => { const f = P.S.tm.ds.f; const a = f[d.g]; const i = a.indexOf(d.v); if (i >= 0) a.splice(i, 1); else a.push(d.v); P.keepPop = true; const t = P.S.t['ds-' + P.R.arg]; if (t) t.p = 0; };
  P.A.dsFx = () => { P.S.tm.ds.f = { coh: [], att: [], st: [] }; P.keepPop = true; };
  P.A.dsFull = () => { P.S.tm.ds.full = !P.S.tm.ds.full; P.S.pop = null; };
  if (typeof document !== 'undefined' && !P._dsEsc) { P._dsEsc = 1; document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && P.S.tm.ds && P.S.tm.ds.full && !P.S.drawer && !P.S.modal) { P.S.tm.ds.full = false; P.render(); } }); }
  // real CSV of the SEs currently in view (quick filter, Filters and search applied)
  P.A.dsCsv = () => {
    if (!DSV) return false; const t = P.S.t['ds-' + P.R.arg] || {}; let rows = DSV.rows; if (t.q) { const q = t.q.toLowerCase(); rows = rows.filter((s) => (s.name + ' ' + s.id).toLowerCase().includes(q)); }
    const head = ['SE', 'ID', 'Cohort', 'Attendance', 'Retail GMV', 'Target', 'Achievement %', 'Partnr GMV', 'Orders', 'New customers', 'Reactivated customers', 'Visits done', 'Visits planned', 'Incentive gate', 'Needs attention'];
    const csv = [head].concat(rows.map((s) => { const v = D.beats[s.id] ? D.beats[s.id].visits : []; const T = fullT(s); return [s.name, s.id, s.cohort, (P.ATT[s.att.status] || [s.att.status])[0], Math.round(sv(s, 'gmv')), Math.round(T), T ? (sv(s, 'gmv') / T * 100).toFixed(1) : '', Math.round(sv(s, 'partnr')), sv(s, 'orders'), sv(s, 'newc'), sv(s, 'react'), v.filter((x) => x.status === 'done').length, v.length, (P.GATE[s.gate] || [s.gate])[0], dsAttn(s).map((k) => ATTN[k]).join('; ')]; }))
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `spocs-${P.R.arg}-${P.S.f.period}.csv`; document.body.appendChild(a); a.click(); a.remove(); P.toast(`Downloaded ${rows.length} SEs as CSV`, { icon: 'download' }); } catch (e) { P.toast('Download not available here', { err: 1 }); }
    return false;
  };
  // target achievement breakdown: shortfall against expected and full target, the SEs behind it, and the open opportunity
  P.A.dsLens = (d) => { P.S.tm.ds.lens = d.v; };
  P.A.dsAttn = (d) => { P.S.tm.ds.attn = d.v === '1'; const t = P.S.t['ds-' + P.R.arg]; if (t) t.p = 0; };
  // attendance breakdown for the store: leave, weekly off and unconfirmed are kept apart from absent
  P.css(`
  .r-tstore .ds-meta{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:12.5px;color:#6d7794;margin:-6px 0 4px}.r-tstore .ds-meta span{display:inline-flex;align-items:center;gap:5px}.r-tstore .ds-meta svg{width:13px;height:13px}.r-tstore .ds-meta b{color:#14224a;font-weight:600}
  .r-tstore .ds-fl{color:#163a7f!important;background:#eef3fd;border-radius:6px;padding:1px 8px}
  .r-tstore .ds-stale{display:flex;gap:8px;align-items:center;font-size:12.5px;color:#92400e;background:#fff7ed;border:1px solid #fde4c4;border-radius:8px;padding:8px 12px}.r-tstore .ds-stale svg{width:14px;height:14px}
  .r-tstore .ds-kpis .c5-kpi.crit .c5-hero>b{color:#c8423b}.r-tstore .ds-u{font-size:13px;color:#6d7794;margin-left:6px}
  .r-tstore .ds-st{font-weight:600}.r-tstore .ds-st.pos{color:#15803d}.r-tstore .ds-st.warn{color:#b45309}.r-tstore .ds-st.crit{color:#c8423b}
  .r-tstore .ds-page{display:flex;flex-direction:column;gap:16px}.r-tstore .ds-two{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,3fr)!important;gap:16px;align-items:stretch}
  .r-tstore .ds-sh{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px}.r-tstore .ds-sh h3{margin:0;font-size:16px;font-weight:600;color:#14224a}.r-tstore .ds-sh .sub{font-size:12.5px;color:#6d7794;margin-top:2px}.r-tstore .ds-sh .sp{flex:1}
  .r-tstore section.card{padding:18px 20px}
  .r-tstore .ds-out{display:flex;flex-direction:column}
  .r-tstore .ds-oc{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border:1px solid #e8ebf1;border-radius:8px;margin-bottom:10px}
  .r-tstore .ds-oc a{display:flex;flex-direction:column;gap:4px;padding:14px 16px;border-left:1px solid #e8ebf1;color:inherit;text-decoration:none}.r-tstore .ds-oc a:first-child{border-left:0}.r-tstore .ds-oc a:hover{background:#f8f9fc}
  .r-tstore .ds-oc .l{font-size:12.5px;color:#6d7794}.r-tstore .ds-oc a>span:last-child{align-self:flex-start}.r-tstore .ds-oc b{font-size:24px;font-weight:600;color:#14224a;letter-spacing:-.02em}
  .r-tstore .ds-nm{display:flex;flex-direction:column;gap:4px;align-items:flex-start}
  .r-tstore .ds-why{border:0;background:none;padding:0;font:inherit;font-size:11.5px;color:#c8423b;cursor:pointer;text-align:left}.r-tstore .ds-why:hover{text-decoration:underline}
  .r-tstore .ds-spocs table.t tr:has(.ds-why) td{background:linear-gradient(90deg,rgba(229,72,77,.06),rgba(229,72,77,.02))}
  .r-tstore .ds-spocs table.t tr:has(.ds-why) td:first-child{box-shadow:inset 1px 0 0 rgba(229,72,77,.45)}
  .r-tstore .ds-spocs table.t tr.sel td{background:#eef3fd!important}
  .r-tstore .ds-coh{display:inline-flex;align-items:center;gap:6px;font-size:12.5px}.r-tstore .ds-coh i{width:8px;height:8px;border-radius:50%}
  .r-tstore .ds-spocs .tbl-wrap{border:0!important}
  .r-tstore .ds-two2{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
  .r-tstore .ds-sh .btn{white-space:nowrap}
  .r-tstore .ds-fx{display:grid;grid-template-columns:minmax(0,2fr) minmax(220px,1fr);gap:24px;align-items:start}
  .r-tstore .ds-fx-n{display:flex;align-items:baseline;gap:8px;margin-bottom:8px}.r-tstore .ds-fx-n b{font-size:24px;font-weight:600;color:#14224a}.r-tstore .ds-fx-n span{font-size:12.5px;color:#6d7794}
  .r-tstore .ds-fx-bar{display:flex;gap:2px;height:12px;border-radius:6px;overflow:hidden;background:#f1f3f7}.r-tstore .ds-fx-bar i,.r-tstore .ds-fx-lg i{display:block}
  .r-tstore i.d{background:#163a7f}.r-tstore i.p{background:#8fb0e8}.r-tstore i.o{background:#e8833a}.r-tstore i.m{background:#c8423b}.r-tstore i.l{background:repeating-linear-gradient(135deg,#e4e8f0 0 4px,#f5f7fb 4px 8px)}
  .r-tstore .ds-fx-lg{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:10px;font-size:12px;color:#4b5563}.r-tstore .ds-fx-lg span{display:inline-flex;align-items:center;gap:6px}.r-tstore .ds-fx-lg i{width:10px;height:10px;border-radius:3px}.r-tstore .ds-fx-lg b{color:#14224a}
  .r-tstore .ds-fx-p{border-left:1px solid #eef0f4;padding-left:20px;display:flex;flex-direction:column;gap:6px}.r-tstore .ds-fx-h{font-size:12.5px;font-weight:600;color:#14224a;margin-bottom:2px}
  .r-tstore .ds-fx-p .kv{display:flex;justify-content:space-between;font-size:12.5px;color:#4b5563}.r-tstore .ds-fx-p .kv b,.r-tstore .ds-fx-p .kv a{font-weight:600;color:#14224a}
  .r-tstore .ds-og{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-bottom:8px}
  .r-tstore a.ds-o{display:flex;flex-direction:column;gap:6px;padding:12px 14px;border:1px solid #e8ebf1;border-radius:8px;text-decoration:none;color:inherit}.r-tstore a.ds-o:hover{border-color:#c9d6f2;background:#fafbfe}
  .r-tstore .ds-o .h{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.r-tstore .ds-o .h b{font-size:22px;font-weight:600;color:#163a7f}.r-tstore .ds-o .h span{font-size:13px;font-weight:600;color:#14224a}
  .r-tstore .ds-o p{margin:0;font-size:12px;color:#6d7794;line-height:1.4;flex:1}.r-tstore .ds-o .f{display:flex;justify-content:space-between;gap:6px;font-size:11.5px;color:#6d7794}.r-tstore .ds-o .go{color:#163a7f;font-weight:600;display:inline-flex;align-items:center;gap:3px;white-space:nowrap}
  .r-tstore .ds-o.z .h b{color:#9aa3b5}
  .ds-crumb{cursor:pointer}
  /* v2 store page */
  .r-tstore .fbar-main,.r-tstore .fbar-main+.fbar{display:none}
  .ds-badge{display:inline-block;vertical-align:4px;margin-left:10px;font-size:11.5px;font-weight:600;letter-spacing:.02em;color:#163a7f;background:#eef3fd;border:1px solid #d7e2f8;border-radius:6px;padding:2px 8px}
  .r-tstore .ds-meta{margin:-10px 0 0;align-items:center}.r-tstore .ds-meta .sp{flex:1}.r-tstore .ds-upd{font-size:12px;color:#8a93a6}
  .r-tstore .ds-dly{color:#b45309!important;font-size:12px}.r-tstore .ds-dly svg{width:13px;height:13px}
  .r-tstore .c5-vs{margin-top:2px}.r-tstore .ds-chg{font-size:11.5px;font-weight:600;color:#6d7794}.r-tstore .ds-chg.up{color:#15803d}.r-tstore .ds-chg.dn{color:#c8423b}
  .r-tstore .ds-kpis .c5-kpi.crit .c5-hero>b{color:#c8423b}
  .r-tstore section.ds-intel{padding:16px 20px!important;display:flex;flex-direction:column;gap:10px}
  .r-tstore .ds-ih{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.r-tstore .ds-ih h3{margin:0;font-size:15px;font-weight:600;color:#14224a;display:inline-flex;align-items:center;gap:7px}.r-tstore .ds-ih .muted{font-size:12.5px}
  .r-tstore .ds-ca{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border:1px solid #e8ebf1;border-radius:8px;background:#fff}
  .r-tstore .ds-ca a{display:flex;flex-direction:column;gap:2px;padding:10px 14px;border-left:1px solid #e8ebf1;text-decoration:none;color:inherit}.r-tstore .ds-ca a:first-child{border-left:0}.r-tstore .ds-ca a:hover{background:#f8f9fc}
  .r-tstore .ds-ca .l{font-size:12px;color:#6d7794}.r-tstore .ds-ca b{font-size:20px;font-weight:600;color:#14224a}
  .r-tstore section.ds-opp{padding:16px 20px!important}.r-tstore section.ds-opp .tm5-ch{margin-bottom:12px}
  .r-tstore .ds-ras{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
  .r-tstore .ds-ras .ts7-ra{position:relative;height:100%;box-sizing:border-box}.r-tstore .ds-ras .ts7-ra p{flex:1}.r-tstore .ds-ras .ts7-ra p b{font-size:inherit;font-weight:600}
  .r-tstore .ds-ras .ts7-ra .h b{padding-right:0}.r-tstore .ds-ras .ts7-ra.z{opacity:.6}
  .r-tstore .ds-tp{align-self:flex-start;font-size:10.5px;font-weight:600;color:#6b4fd8;background:rgba(124,92,232,.1);border-radius:999px;padding:1px 8px;margin:-1px 0 1px 16px}
  .r-tstore .ds-spocs{padding:16px 0 0!important;overflow:hidden}.r-tstore .ds-spocs>.ds-sh,.r-tstore .ds-fullp>.ds-sh{padding:0 20px;margin-bottom:10px}.r-tstore .ds-spocs .tbl-wrap{border:0!important;border-radius:0!important;border-top:1px solid #eef0f4!important}
  .r-tstore .ds-qf{display:flex;gap:6px;flex-wrap:wrap;padding:0 20px 12px}
  .r-tstore .ds-qf button{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border:1px solid #e8ebf1;border-radius:99px;background:#fff;font:inherit;font-size:12.5px;color:#3a4256;cursor:pointer}
  .r-tstore .ds-qf button b{font-size:11px;font-weight:600;color:#5b6475;background:#eef1f6;border-radius:99px;padding:1px 6px}.r-tstore .ds-qf button:hover{background:#f6f8fc}
  .r-tstore .ds-qf button.on{background:#e8eefb;border-color:#c9d7f5;color:#163a7f;font-weight:600}.r-tstore .ds-qf button.on b{background:#fff;color:#163a7f}
  .r-tstore .ds-fb{height:34px}.r-tstore .ds-fb.on{border-color:#163a7f;color:#163a7f}.r-tstore .ds-fb b{background:#163a7f;color:#fff;border-radius:99px;font-size:10.5px;padding:0 6px;margin-left:2px}
  .r-tstore .ds-fpop{min-width:250px;max-height:440px;overflow:auto;padding:6px 4px}
  .r-tstore .ds-sp{display:flex;flex-direction:column;gap:5px;min-width:160px}.r-tstore .ds-sp .v{display:flex;justify-content:space-between;gap:8px}.r-tstore .ds-sp .v b{font-weight:600;color:#14224a}.r-tstore .ds-sp .v span{font-size:12px;font-weight:600;color:#163a7f}
  .r-tstore .ds-nr{display:inline-block;max-width:118px;white-space:normal;font-size:12.5px;line-height:1.5;color:#6d7794}.r-tstore .ds-nr b{color:#14224a;font-weight:600}.r-tstore .ds-nr i{font-style:normal;margin:0 2px}
  .r-tstore a.ds-bp{font-weight:600;color:#163a7f;text-decoration:none;border-bottom:1px dotted #9db3df}
  .r-tstore .ds-spocs table.t td:nth-child(1),.r-tstore .ds-spocs table.t th:nth-child(1),.r-tstore .ds-fullp table.t td:nth-child(1),.r-tstore .ds-fullp table.t th:nth-child(1){position:sticky;left:0;z-index:1;background:#fff;box-shadow:1px 0 0 #eef0f4}
  .r-tstore table.t td.chk,.r-tstore table.t th.chk{position:sticky;left:0;z-index:1;background:#fff}
  .r-tstore table.t thead th:nth-child(1){background:#f4f6fa;z-index:2}
  .r-tstore .ds-spocs table.t tr:has(.ds-why) td,.r-tstore .ds-fullp table.t tr:has(.ds-why) td{background:#fdf6f6!important}
  .r-tstore .ds-spocs table.t tr:has(.ds-why) td:nth-child(1),.r-tstore .ds-fullp table.t tr:has(.ds-why) td:nth-child(1){box-shadow:inset 1px 0 0 rgba(229,72,77,.45),1px 0 0 #f3e8e8}
  .r-tstore table.t tr.click:hover td{background:#f8f9fc}.r-tstore table.t tr.click:has(.ds-why):hover td{background:#fbf0f0!important}
  .r-tstore table.t tr.sel td{background:#eef3fd!important}
  .r-tstore .ds-fullp{display:flex;flex-direction:column;overflow:auto}
  .r-tstore .ds-spocs table.t thead th,.r-tstore .ds-fullp table.t thead th{white-space:normal;line-height:1.3;vertical-align:bottom;padding-left:10px;padding-right:10px}
  .r-tstore .ds-spocs table.t td,.r-tstore .ds-fullp table.t td{padding-left:10px;padding-right:10px}
  .r-tstore .ds-spocs table.t td:first-child,.r-tstore .ds-spocs table.t th:first-child{padding-left:20px}
  .r-tstore .ds-spocs .badge,.r-tstore .ds-fullp .badge{white-space:nowrap}
  @media (max-width:1100px){.r-tstore .ds-ras{grid-template-columns:repeat(2,minmax(0,1fr))!important}.r-tstore .ds-ca{grid-template-columns:repeat(2,minmax(0,1fr))}.r-tstore .ds-ca a:nth-child(3){border-left:0}.r-tstore .ds-ca a:nth-child(n+3){border-top:1px solid #e8ebf1}}
  @media (max-width:640px){.r-tstore .ds-ras{grid-template-columns:minmax(0,1fr)!important}.r-tstore .ds-meta .sp{display:none}}
  @media (max-width:1280px){.r-tstore .ds-og{grid-template-columns:repeat(3,minmax(0,1fr))}}
  @media (max-width:1100px){.r-tstore .ds-two{grid-template-columns:minmax(0,1fr)!important}}
  @media (max-width:820px){.r-tstore .ds-oc{grid-template-columns:repeat(2,minmax(0,1fr))}.r-tstore .ds-oc a:nth-child(3){border-left:0}.r-tstore .ds-oc a:nth-child(n+3){border-top:1px solid #e8ebf1}.r-tstore .ds-fx{grid-template-columns:minmax(0,1fr)}.r-tstore .ds-fx-p{border-left:0;padding-left:0;border-top:1px solid #eef0f4;padding-top:12px}.r-tstore .ds-og{grid-template-columns:minmax(0,1fr)}}
  `);


  /* ================= Individual SE profile v2 (10 sections) =================
     One profile for every entry point (#/se/<id>). Six primary tabs + four under More. Every tab reads the same
     records: today's beat (D.beats), calls & visits (D.interactions), orders (D.orders), nudges, tasks, customer follow-ups.
     Attendance history before today and the schematic map positions are illustrative sample data and are labelled as such. */
  const SP2 = [['overview', 'Overview'], ['today', 'Today’s activity'], ['vc', 'Visits & Calls'], ['orders', 'Orders'], ['attendance', 'Attendance'], ['book', 'Customer book']];
  const SP2_MAIN = 6;
  // older tab links land on the tab that now holds their content (nothing is deleted: journey, follow-ups and nudges open in context)
  const SP2_LEG = { sales: 'overview', targets: 'overview', campaigns: 'overview', performance: 'overview', weeks: 'overview', focus: 'overview', incentives: 'overview', customers: 'book', mechanics: 'book', billed: 'book', beat: 'today', journey: 'today', visits: 'vc', calls: 'vc', nudges: 'today', activity: 'today', actions: 'today', followups: 'today', ctasks: 'today' };
  const toMinS = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
  const fmtMin = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`;
  const VT2 = { first_order: 'First order', reactivation: 'Reactivation', repeat: 'Repeat order', partnr_switch: 'Partnr brand switch', add_line: 'Product line add-on', intro: 'Relationship / service', service_recovery: 'Customer follow-up', new_mechanic: 'New customers' };
  const VST = { done: ['Completed', 'pos'], inprogress: ['In progress', 'info'], planned: ['Pending', ''], missed: ['Missed', 'crit'], skipped: ['Skipped', 'warn'] };
  const spDW = () => { const g = (P.S.f || {}).period; return g === 'today' ? 'today' : g === 'yday' ? 'yday' : g === 'l7' ? '7' : g === 'week' ? String(Math.max(1, (D.periodDays || {}).week || 7)) : g === 'mtd' ? String(Math.max(1, Math.ceil(D.elapsedDays || 30))) : (P.S.tm.spDw || '7'); }; /* 24 Nov user: the SE lists follow the page period */
  const dwOK = (day) => { const w = spDW(); return w === 'all' || (w === 'today' ? day === 0 : w === 'yday' ? day === 1 : day <= (+w - 1)); };
  const dwPills = () => P.ddF('spdw', 'Period', [['today', 'Today'], ['yday', 'Yesterday'], ['7', 'Last 7 days'], ['30', 'Last 30 days'], ['all', 'All time']], spDW(), 'spDwC', { on: spDW() !== '7' });
  P.C.spDwC = (v) => { P.S.tm.spDw = v; };
  P.A.spDw = (d) => { P.S.tm.spDw = d.v; };
  const dayLabel = (d) => (d === 0 ? 'Today' : d === 1 ? 'Yesterday' : (() => { const x = new Date(D.now); x.setDate(x.getDate() - d); return x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); })());
  const hsh = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
  const dirOf = (i) => (i.type === 'call' && hsh(i.id + 'dir') < 0.14 ? 'Inbound' : 'Outbound');
  P.ixDir = dirOf;
  const km = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) * 0.55; // schematic map units → approx. km
  const spLoc = (s) => { const b = D.beats[s.id]; const it = intBySe(s.id).filter((i) => i.day === 0 && i.type === 'visit').sort((a, c) => toMinS(c.time) - toMinS(a.time))[0]; const m = it ? D.mechById[it.mech] : null; const st = D.storeById[s.store]; return m ? { x: m.pos.x, y: m.pos.y, l: 'Last visit check-in · ' + m.name, t: it.time } : { x: st.x, y: st.y, l: 'Dark store (no visit check-in yet)', t: s.att.time || null }; };
  const fuOf = (s) => {
    const ms = mechsOf([s]).filter((m) => m.followUp).map((m) => { const due = m.followUp.due; const st = /Overdue/.test(due) ? 'Overdue' : due === 'Today' ? 'Pending' : 'Upcoming'; const its = intBySe(s.id).filter((i) => i.mech === m.id).sort((a, c) => a.day - c.day); return { id: 'FU-' + m.id, kind: 'customer', m, reason: m.followUp.note, src: its.find((i) => i.type === 'visit') ? 'Visit' : its.length ? 'Call' : 'Nudge', due, status: st, prio: m.potential === 'High' ? 'High' : 'Medium', last: its[0] || null, next: /stock/i.test(m.followUp.note) ? 'Confirm stock, then call back' : 'Call or visit to close the commitment' }; });
    const tk = D.tasks.filter((t) => t.se === s.id).map((t) => ({ id: t.id, kind: 'task', t, reason: t.title, src: 'Manager task', due: t.due, status: t.status === 'Done' ? 'Completed' : t.due === 'Overdue' ? 'Overdue' : t.due === 'Today' ? 'Pending' : 'Upcoming', prio: t.pri || 'Medium', last: null, next: t.status === 'Done' ? '—' : 'Complete the task in the SE app' }));
    return ms.concat(tk);
  };
  // illustrative 30-day attendance history (today is the live record); seeded per SE so it's stable
  const attHist = (s, N = 30) => {
    const out = []; const r = D.seeded(s.id + ':att30');
    for (let d = 0; d < N; d++) {
      const dt = new Date(D.now); dt.setDate(dt.getDate() - d); const wd = dt.getDay();
      if (d === 0) { out.push({ d, dt, st: s.att.status, in: s.att.time || null, out: null, live: 1 }); continue; }
      const x = r(); const st = wd === 0 ? 'off' : x < 0.04 ? 'leave' : x < 0.06 + (1.1 - s.skill) * 0.05 ? 'absent' : x < 0.22 + (1.1 - s.skill) * 0.12 ? 'late' : 'in';
      const inT = st === 'in' ? 9 * 60 + 30 + Math.round(r() * 55) : st === 'late' ? 10 * 60 + 35 + Math.round(r() * 70) : null; /* 24 Nov user: client check-in window 9:30 to 10:30; late is after 10:30 */
      out.push({ d, dt, st, in: inT ? fmtMin(inT) : null, out: inT ? fmtMin(18 * 60 + 15 + Math.round(r() * 80)) : null });
    }
    return out;
  };

  /* ---------- Client decisions 13 Nov 2026: today's target, SE-influenced vs organic orders, performance flag ----------
     Targets are shown daily for visibility (remaining week target ÷ working days left, today included); incentives stay weekly.
     Attribution uses the shared P.orderInfl (core.js). Performance flag is output-based: weeks in a row under pip_pct of target. */
  const BIZ = [ // [key, label, today now, week now, month now, week target, fmt]
    ['gmv', 'Retail GMV', (s) => s.p.today.gmv, (s) => s.p.week.gmv, (s) => s.p.mtd.gmv, (s) => s.wt.gmv, P.inr],
    ['partnr', 'Partnr GMV', (s) => s.p.today.partnr, (s) => s.p.week.partnr, (s) => s.p.mtd.partnr, (s) => s.wt.partnr, P.inr],
    ['newreact', 'New customers', (s) => s.p.today.newc + s.p.today.react, (s) => s.p.week.newc + s.p.week.react, (s) => s.p.mtd.newc + s.p.mtd.react, (s) => s.wt.newreact, (v) => P.num(Math.round(v))],
    // ordering customers have no uploaded weekly target yet: shown against ~83% of the orders target (orders per buyer), illustrative
    ['buyers', 'Ordering customers', (s) => s.p.today.buyers, (s) => s.p.week.buyers, (s) => s.p.mtd.buyers, (s) => Math.round(s.wt.opd * 0.83), (v) => P.num(Math.round(v))],
  ];
  const todayTgt = (s, b) => { const W = P.wk(); const wt = b[5](s); const before = Math.max(0, b[3](s) - b[2](s)); return Math.max(0, wt - before) / Math.max(1, W.daysLeft); };
  P.seTodayTgt = (s, k) => { const b = BIZ.find((x) => x[0] === k); return b ? { now: b[2](s), tgt: todayTgt(s, b) } : null; };
  // SE-influenced split for an SE's orders in a day window [d0, d1] (daysAgo); KAM and cancelled orders excluded
  const inflSplit = (s, d0, d1) => { const os = ordBySe(s.id).filter((o) => live(o) && o.daysAgo >= d0 && o.daysAgo <= d1); const r = { n: os.length, assisted: 0, influenced: 0, organic: 0 };
    os.forEach((o) => { r[P.orderInfl ? P.orderInfl(o) : (o.source === 'Assisted' ? 'assisted' : 'organic')]++; }); r.inf = r.assisted + r.influenced; return r; };
  P.seInflSplit = inflSplit; P.seInflBar = (r) => inflBar(r);
  const inflTip = (r) => `${r.inf} SE-influenced (${r.assisted} placed by the SE, ${r.influenced} within ${P.cfg('attr_visit_h')} h of a visit or ${P.cfg('attr_call_h')} h of a call) · ${r.organic} organic · all count to target`;
  const inflBar = (r, o = {}) => (r.n ? `<span class="sp-inf ${o.cls || ''}" title="${esc(inflTip(r))}"><span class="sp-infb" role="img" aria-label="${r.inf} SE-influenced, ${r.organic} organic"><i class="a" style="width:${(r.inf / r.n * 100).toFixed(1)}%"></i><i class="o" style="width:${(r.organic / r.n * 100).toFixed(1)}%"></i></span><span class="sp-infn"><b>${r.inf}</b> SE · ${r.organic} organic</span></span>` : '<span class="faint">No orders</span>');
  // consecutive completed weeks below pip_pct of the GMV target (output, not activity)
  const pipWeeks = (s) => { const rows = weekRows(s).filter((w) => !w.cur).reverse(); let n = 0; for (const w of rows) { if (w.tgt && w.gmv / w.tgt < +P.cfg('pip_pct')) n++; else break; } return n; };
  P.sePipWeeks = pipWeeks;
  const pipState = (s) => { if (s.band === 'new' || s.cohort === 'None') return null; const n = pipWeeks(s); return n >= +P.cfg('pip_act_wk') ? { n, act: 1 } : n >= +P.cfg('pip_flag_wk') ? { n, act: 0 } : null; };
  const pipChip = (s) => { const p = pipState(s); return p ? `<span class="sp-pip ${p.act ? 'crit' : 'warn'}" title="Retail GMV under ${P.pct(+P.cfg('pip_pct'))} of the weekly target for the last ${p.n} completed weeks${p.act ? ' · a performance plan decision is due' : ' · first flag'}"><i></i>Below ${P.pct(+P.cfg('pip_pct'))} for ${p.n} weeks</span>` : ''; };
  const pm12 = (t) => { const [h, m] = String(t).split(':').map(Number); return `${((h + 11) % 12) + 1}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`; };
  // AI-drafted WhatsApp text from the SE's biggest gap to today's target (≤160 characters, the nudge limit)
  const gapText = (s) => { const off = { leave: 'on leave', off: 'on weekly off' }[s.att.status]; if (off) return '';
    const g = BIZ[0], n = BIZ[2]; const gNow = g[2](s), gT = todayTgt(s, g), nNow = n[2](s), nT = Math.ceil(todayTgt(s, n)); const at = pm12(D.nowL || '15:50');
    if (s.att.status === 'nci' || s.att.status === 'absent') return `You haven't checked in yet. Today's target is ${P.inr(gT)}. Please check in and share your plan.`;
    if (gNow >= gT) return `Good going: ${P.inr(gNow)} by ${at}, past today's ${P.inr(gT)}.${nNow < nT ? ` Can you add ${nT - nNow} new customer${nT - nNow === 1 ? '' : 's'} before close?` : ' Keep pushing Partnr.'}`.slice(0, 160);
    return `You're at ${P.inr(gNow)} of today's ${P.inr(gT)} at ${at}. ${P.inr(gT - gNow)} to go${nNow < nT ? ` and ${nT - nNow} new customer${nT - nNow === 1 ? '' : 's'}` : ''}. What's your plan to close it?`.slice(0, 160); };
  P.A.spPip = (d) => { const s = D.seById[d.se]; D.pipFlags = D.pipFlags || {}; D.pipFlags[d.se] = 1; P.S.pop = null; P.toast(`${s.name} flagged for a PIP decision · sent to the VP`); };
  P.A.spTrain = (d) => { const s = D.seById[d.se]; D.trainFlags = D.trainFlags || {}; D.trainFlags[d.se] = 1; P.S.pop = null; P.toast(`${s.name} flagged for training · Sales ops informed`); };
  // customers lapsing with no SE visit: CM can only suggest a reassignment (VP approves; nothing moves automatically)
  const lapsingNoVisit = (s, m) => (m.life === 'atrisk' || m.life === 'inactive') && !intBySe(s.id).some((i) => i.mech === m.id && i.type === 'visit' && i.day <= 21) && (m.lastVisitDays == null || m.lastVisitDays > 21);
  // 16 Nov: CM actions are Call SE / Send nudge only; customer reassignment is not a CM lever (only a deactivated SE's customers)
  const suggestBtn = () => ''; // reassignment button removed from the SE page

  function sp2Tabs(s, tab) {
    const cnt = { today: D.beats[s.id].visits.length || '', vc: intBySe(s.id).length, orders: ordBySe(s.id).length, book: mechsOf([s]).length };
    return `<nav class="tabs sp2-tabs" role="tablist">${SP2.map(([k, l]) => `<a role="tab" aria-selected="${tab === k}" class="${tab === k ? 'on' : ''}" href="${spHref(s, k === 'overview' ? null : k)}">${esc(l)}${cnt[k] ? `<span class="tc">${cnt[k]}</span>` : ''}</a>`).join('')}</nav>`;
  }
  function renderSE2(R) {
    fresh(); model();
    const s = D.seById[R.arg];
    if (!s) return pcard({ body: P.empty('SE not found', 'This SE is outside your scope or the ID is wrong.', 'users') });
    let tab = R.q.tab || 'overview'; const leg = tab; if (leg === 'calls' || leg === 'visits') P.S.tm.vcm = leg === 'calls' ? 'call' : 'visit'; if (SP2_LEG[tab]) tab = SP2_LEG[tab]; if (!SP2.some(([k]) => k === tab)) tab = 'overview';
    // an old link to Journey, Follow-ups or Nudges opens that view in context on the new tab (once per link)
    if (P.S.tm.spLeg !== R.hash) { P.S.tm.spLeg = R.hash; const dn = { journey: 'bxJourney', followups: 'spFuAll', ctasks: 'spFuAll', nudges: 'spNudgesAll', actions: 'spNudgesAll', activity: 'spNudgesAll' }[leg]; if (dn) setTimeout(() => { P.S.drawer = { n: dn, se: s.id }; P.render(); }, 0); }
    const x = { al: alertsOf(s.id), myMechs: mechsOf([s]), ints: intBySe(s.id), orders: ordBySe(s.id) };
    const body = { overview: sp2Overview, today: sp2Today, vc: (a, b, c) => sp2VC(a, b, c, P.S.tm.vcm === 'call' ? 'call' : 'visit'), orders: sp2Orders, attendance: sp2Att, book: sp2Book }[tab];
    return `<div class="sp2">${sp2Header(s)}${sp2Tabs(s, tab)}<div class="sp2-body">${body(s, R, x)}</div></div>`;
  }
  function sp2Header(s) {
    const cl = D.clusterById[s.cluster] || {}; const ci = D.cityById[s.city] || {};
    const ib = (act, icon, tip, extra) => `<button class="btn sm icon sp14-ib" data-act="${act}" data-se="${s.id}" title="${tip}" aria-label="${tip}" ${extra || ''}>${P.ic(icon)}</button>`;
    const off = s.att.status === 'leave' || s.att.status === 'off';
    // Call SE goes through Exotel (existing call action); WhatsApp opens the nudge modal with an AI draft from today's gap
    const pip = pipState(s); const flagged = (D.pipFlags || {})[s.id]; const trained = (D.trainFlags || {})[s.id];
    const mOpen = P.S.pop === 'sphm-' + s.id;
    const more = `<span class="sp2-more" style="position:relative" data-stop="1"><button class="btn sm icon" data-act="pop" data-id="${mOpen ? '' : 'sphm-' + s.id}" aria-label="More actions" title="More actions" aria-expanded="${mOpen}">${P.ic('more')}</button>${mOpen ? `<div class="pop r tm-menu" data-stop="1">
      <a href="${P.L.beat(s.id)}">${sm('route')} Beat plan calendar</a>
      <button data-act="spTrain" data-se="${s.id}" ${trained ? 'disabled title="Already flagged"' : ''}>${sm('flag')} Flag for training</button></div>` : ''}</span>`;
    return `<section class="card sp2-h"><div class="sp2-top">${P.av(s.name, s.photo, 'lg')}
        <div class="sp2-id"><div class="nm"><h2>${esc(s.name)}</h2>${cohB(s.cohort, true)}${pipChip(s)}</div><div class="meta"><span class="mono">${esc(s.id)}</span><span>${sm('pin')} ${esc(P.storeName(s.store))} · ${esc(ci.name || s.city)} · ${esc(cl.full || s.cluster)}</span></div></div>
        <div class="sp2-acts" data-stop="1"><button class="btn sm icon" data-act="call" data-se="${s.id}" ${off ? 'disabled title="Not working today"' : 'title="Call SE"'} aria-label="Call ${esc(s.name)}">${P.ic('phone')}</button><button class="btn sm icon" data-act="modal" data-n="nudge" data-ses="${s.id}" data-text="${esc(gapText(s))}" title="Send a WhatsApp message" aria-label="Message ${esc(s.name)}">${P.cmIc ? P.cmIc('chat', 15) : P.ic('send')}</button><a class="btn sm" href="#/beat/${s.id}" title="Open ${esc(s.name)}’s beat plan">${P.ic('calendar')}Beat plan calendar</a></div></div></section>`; void ib;
  }
  P.drawers.spFuAll = (m) => { const s = D.seById[m.se]; return { title: 'Follow-ups · ' + esc(s.name), sub: 'Customer commitments and Manager tasks', wide: true, body: `<div class="sp2">${sp2Fu(s)}</div>` }; };
  P.drawers.spNudgesAll = (m) => { const s = D.seById[m.se]; fresh(); return { title: 'Nudges & messages · ' + esc(s.name), sub: 'System rules and Manager messages', wide: true, body: `<div class="sp2">${sp2Nudges(s, { q: {} }, spX(s))}</div>` }; };

  /* ---------- SE-profile AI components: intelligence cards (Overview, Today, Customer Book) and compact strips (Beat Progress, Visits, Calls, Orders, Attendance) ---------- */
  const aiStrip = (html) => `<div class="sp-ais">${ic5('sparkle', 14)}<span>${html}</span></div>`;
  const aB = (v, t) => `<b class="${t || ''}">${v}</b>`;
  const intelCards = (title, F, cls) => `<section class="card sp15-pi sp-ic ${cls || ''}"><div class="sp-ich">${ic5('sparkle', 16)}<b>${title}</b></div><div class="sp-icl">${F.map((f) => `<div class="sp15-pic ${f.pos ? 'pos' : ''}" ${f.ev ? `title="${esc(f.ev)}"` : ''}><b>${esc(f.t)}</b><p>${esc(f.d)}</p><div class="sp-ica"><a class="btn sm" ${f.a}>${esc(f.cta)}${ic5('right', 13)}</a>${f.sec ? `<a class="linkbtn" ${f.sa}>${esc(f.sec)}</a>` : ''}</div></div>`).join('')}</div></section>`;
  // design-system AI card (§6.21 / §6.29–6.30): --ai-fill + 1.5px --ai-border; one line per finding (what + why merged), actions on the right
  const sentC = (t) => String(t).charAt(0) + String(t).slice(1).toLowerCase();
  // 16 Nov user: dropped the big-number reference style · back to the standard AI card (§6.21): sparkle title, one tile per finding (bold headline + reason), CTA + tertiary link on the right
  const aiInsights = (title, F) => { const go = (a) => (/^href="/.test(a || '') ? a.replace(/^href="([^"]*)"/, 'data-act="go" data-href="$1"') : a || '');
    return `<section class="sp-aic" aria-label="${esc(title)}"><div class="sp-aich">${ic5('sparkle', 16)}<b>${esc(title)}</b></div><div class="sp-aicl">${F.slice(0, 2).map((f) => `<div class="sp-aici ${f.pos ? 'pos' : ''}" ${f.ev ? `title="${esc(f.ev)}"` : ''}><p><b>${esc(sentC(f.t || ''))}</b> · ${esc(f.d || '')}</p><div class="sp-aica">${f.sec ? `<a class="sp-aitl" ${f.sa}>${esc(f.sec)}</a>` : ''}${f.cta ? `<button type="button" class="btn sm" ${go(f.a)}>${esc(f.cta)}</button>` : ''}</div></div>`).join('')}</div></section>`; };
  P.css(`.r-se section.sp-aic{display:flex;flex-direction:column;gap:10px;margin:0;padding:16px!important;border:1.5px solid transparent!important;border-radius:20px;background:var(--ai-fill) padding-box,var(--ai-border) border-box!important;box-shadow:none!important}
  .r-se .sp-aich{display:flex;align-items:center;gap:8px}.r-se .sp-aich svg{color:#6d4fe0;flex:none}.r-se .sp-aich b{font-size:15px;font-weight:600;color:#14224a}
  .r-se .sp-aicl{display:flex;flex-direction:column;gap:8px;flex:1}
  .r-se .sp-aici{display:flex;flex-direction:column;gap:8px;padding:10px 12px;border-radius:8px;background:rgba(255,255,255,.72);border:1px solid rgba(232,235,241,.9);flex:1;justify-content:space-between}
  .r-se .sp-aici p{margin:0;font-size:12.5px;line-height:1.45;color:#2b3550}.r-se .sp-aici p b{font-weight:600;color:#14224a}.r-se .sp-aici.pos p b{color:#0b7a47}
  .r-se .sp-aica{display:flex;align-items:center;justify-content:flex-end;gap:12px;flex-wrap:wrap}
  .r-se .sp-aitl{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#163a7f;text-decoration:none}.r-se .sp-aitl:hover{text-decoration:underline}`);
  /* ---------- Performance Intelligence · weekly findings for Overview ---------- */
  function spFindings(s, x) {
    const k = spWk(s); const behind = k.rem > 0 && k.pace < k.need; const fuO = fuOf(s).filter((f) => f.status === 'Overdue');
    const nrExp = (k.NCT + k.RCT) * Math.min(1, (D.periodDays.week || 1) / k.W.len); const F = [];
    if (behind) F.push({ w: 3, n: P.inr(Math.max(0, k.need - k.pace)), u: 'a day short of the pace the weekly target needs', t: 'Sales below expected pace', d: `Selling ${P.inr(k.pace)}/day; ${P.inr(k.need)}/day is needed to reach the weekly target.`, cta: `See ${String(s.name).split(' ')[0]}’s open opportunities`, a: `href="#/mechanics${P.qs({ tab: 'all', spoc: s.id })}"`, ev: `${P.inr(k.pace)}/day now vs ${P.inr(k.need)}/day needed for the ${P.inr(k.rem)} left over ${k.dl} working days` });
    if (fuO.length) F.push({ w: 2 + Math.min(1, fuO.length / 6), n: P.num(fuO.length), u: `customer follow-up${fuO.length === 1 ? '' : 's'} overdue`, t: 'Customer follow-ups overdue', d: `${fuO.length === 1 ? 'One customer commitment requires' : (['', '', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][fuO.length] || P.num(fuO.length)) + ' customer commitments require'} follow-up.`, cta: 'See overdue follow-ups', a: `data-act="drawer" data-n="spFuAll" data-se="${s.id}"`, ev: fuO.slice(0, 3).map((f) => (f.m ? f.m.name : f.reason) + ' · ' + f.due).join(' · ') });
    if (k.conv && x.ints.some((i) => i.type === 'visit') && k.wConv < k.conv * 0.9) F.push({ w: 2, n: `${Math.round((k.conv - k.wConv) * 100)}%`, u: 'lower visit-to-order rate this week', t: 'Visits converting less', d: 'Recent visits are generating fewer orders than this SE’s usual rate.', cta: 'See visits without orders', a: `href="${spHref(s, 'visits')}"`, ev: `This week ${P.pct(k.wConv)} vs ${P.pct(k.conv)} typical (October)` });
    void nrExp; const fr = Math.min(1, (D.periodDays.week || 1) / k.W.len);
    if (k.NCT && k.NC < k.NCT * fr * 0.6) F.push({ w: 1.6, n: P.num(k.NC), u: `of ~${Math.max(1, Math.round(k.NCT * fr))} new customers expected by now`, t: 'Few new customers', d: `${k.NC} new customer${k.NC === 1 ? '' : 's'} so far vs about ${Math.max(1, Math.round(k.NCT * fr))} expected by now.`, cta: 'See customers awaiting a first order', a: `href="${spHref(s, 'book', { seg: 'first' })}"` });
    if (k.RCT && k.RC < k.RCT * fr * 0.6) F.push({ w: 1.5, n: P.num(k.RC), u: `of ${Math.round(k.RCT)} weekly reactivations done`, t: 'Reactivation target at risk', d: `${k.RC} of ${Math.round(k.RCT)} weekly reactivations done with ${k.dl} working day${k.dl === 1 ? '' : 's'} left.`, cta: 'See inactive customers to win back', a: `href="${spHref(s, 'book', { seg: 'react' })}"` });
    if (!F.length) F.push({ w: 1, n: P.inr(k.pace), u: `a day vs ${P.inr(k.need)} needed`, t: 'On track this week', d: k.rem ? 'Weekly sales are ahead of what the target needs.' : 'This week’s GMV target is already met.', cta: 'View Orders', a: `href="${spHref(s, 'orders')}"`, ev: `${P.inr(k.pace)}/day vs ${P.inr(k.need)}/day needed`, pos: 1 });
    return F.sort((a, c) => c.w - a.w).slice(0, 3);
  }
  function spIntel(s, x) { // 16 Nov comment: one finding at a time as a big-number AI insight card (user reference), "1 of N" to step through
    const F = spFindings(s, x); const n = F.length; const ix = Math.min(n - 1, Math.max(0, P.S.tm.piIx || 0)); const f = F[ix];
    const go = /^href="/.test(f.a) ? f.a.replace(/^href="([^"]*)"/, 'data-act="go" data-href="$1"') : f.a;
    const nav = n > 1 ? `<span class="ai-hero-nav"><button class="btn xs icon" data-act="spPiStep" data-d="-1" ${ix ? '' : 'disabled'} aria-label="Previous finding">${P.ic('left')}</button><span class="num">${ix + 1} of ${n}</span><button class="btn xs icon" data-act="spPiStep" data-d="1" ${ix < n - 1 ? '' : 'disabled'} aria-label="Next finding">${P.ic('right')}</button></span>` : '';
    return `<section class="ai-hero sp15-pi2 ${f.pos ? 'pos' : ''}" id="sp15-pi" aria-label="Performance Intelligence"><div class="ai-hero-h"><span class="ai-hero-pill">${P.ic('sparkle')}Performance Intelligence</span>${nav}</div><div class="ai-hero-n"><b>${f.n}</b><span>${esc(f.u)}</span></div><h3 class="ai-hero-t">${esc(f.t.charAt(0) + f.t.slice(1).toLowerCase())}</h3><p class="ai-hero-w" title="${esc(f.ev || '')}">${esc(f.d)}${f.ev ? ' · ' + esc(f.ev) : ''}</p><button type="button" class="btn ai-hero-cta" ${go}>${esc(f.cta)}${P.ic('right')}</button></section>`;
  }
  P.A.spCalM = (d) => { P.S.tm.spCalM = Math.max(-1, Math.min(0, (P.S.tm.spCalM || 0) + (+d.d || 0))); };
  P.A.spPiStep = (d) => { P.S.tm.piIx = Math.max(0, (P.S.tm.piIx || 0) + (+d.d || 0)); };
  P.A.spPiT = () => { P.S.tm.piCol = !P.S.tm.piCol; };

  /* ---------- Overview · weekly performance (Today's Activity stays daily) ---------- */
  const spWk = (s) => {
    const W = P.wk(); const w = s.p.week; const per = D.monthDays; const el = Math.max(0.5, D.periodDays.week || (W.day - 1 + D.dayProgress));
    const T = (s.wt && s.wt.gmv) || s.target.gmv / per * W.len; const A = w.gmv; const rem = Math.max(0, T - A); const dl = Math.max(0, W.daysLeft);
    const pace = A / el; const need = dl ? rem / dl : 0;
    const lm = s.p.lm || {}; const conv = lm.conv || convOf(lm.orders || 0, lm.visitsC || 0, lm.calls || 0); const aov = lm.orders ? lm.gmv / lm.orders : 0;
    const wConv = convOf(w.orders, w.visitsC, w.calls);
    const ms = mechsOf([s]); const opps = ms.filter((m) => OPPK.some(([k]) => k === m.opp)); const pipe = P.sum(opps, 'oppValue');
    return { W, T, A, rem, dl, el, pace, need, conv, aov, wConv, opps, pipe, P: w.partnr, PT: (s.wt && s.wt.partnr) || s.target.partnr / per * W.len, NC: w.newc + w.react, NCT: (s.wt && s.wt.newreact) || (s.target.newc + s.target.react) / per * W.len, RC: w.react, RCT: s.target.react / per * W.len, expT: w.tgt, expP: w.ptgt };
  };
  P.spWk = spWk;
  P.A.spPer = (d) => { P.S.tm.spPer = d.v; };
  // unique mechanics who bought this week (order records · the same records as the Orders tab and Customer Book)
  const wkBuyers = (s) => { const W = P.wk(); return new Set(ordBySe(s.id).filter((o) => o.daysAgo <= W.day - 1 && !o.kam && o.status !== 'Cancelled').map((o) => o.mech)); };
  P.spWkBuyers = wkBuyers;
  /* 17 Nov user (PM sheet CM-87 / CM-88): SE health score 0–100 + persona, with how each parameter contributes.
     Month to date. Weights and thresholds are a PROPOSAL (not client-confirmed); the bands (On track / Behind / Far behind) stay the
     official performance measure · this explains *why*. */
  P.seHealth = (s) => {
    const m = (k) => P.pv(s, k, 'mtd'), pm = (k) => P.pv(s, k, 'pmtd'); const cl = (v) => Math.max(0, Math.min(1, v));
    const a30 = (s.att30 || []); const work = a30.filter((x) => x !== 'WO' && x !== 'LV').length; const pres = a30.filter((x) => x === 'P').length; const late = a30.filter((x) => x === 'L').length;
    const fu = (D.nextSteps || []).filter((x) => x.se === s.id && (x.status === 'Done' || x.dueIn < 0)); const fuKept = fu.filter((x) => x.status === 'Done').length;
    const conv = m('visitsC') ? m('orders') / m('visitsC') : 0; const team = D.ses.map((x) => (P.pv(x, 'visitsC', 'mtd') ? P.pv(x, 'orders', 'mtd') / P.pv(x, 'visitsC', 'mtd') : 0)).sort((a, b) => a - b); const med = team[Math.floor(team.length / 2)] || 1;
    const share = m('gmv') ? m('partnr') / m('gmv') : 0; const shareT = m('gmv') && m('ptgt') && m('tgt') ? m('ptgt') / m('tgt') : 0.18;
    const ret = pm('buyers') ? m('buyers') / pm('buyers') : 1;
    const sc = (r, lo, hi) => cl((r - lo) / (hi - lo)); const ach = m('tgt') ? m('gmv') / m('tgt') : 1;
    const PAR = [
      { l: 'Sales vs target', w: 20, v: sc(ach, 0.6, 1.05), d: `${P.pct(ach)} of the target due so far` },
      { l: 'Attendance', w: 10, v: work ? sc((pres + late * 0.5) / work, 0.7, 1) : 1, d: `${pres} on time · ${late} late of ${work} working days` },
      { l: 'Visit completion', w: 15, v: m('visitsP') ? sc(m('visitsC') / m('visitsP'), 0.6, 0.95) : 1, d: `${P.num(m('visitsC'))} of ${P.num(m('visitsP'))} planned visits` },
      { l: 'Conversion', w: 15, v: sc(conv / med, 0.5, 1.15), d: `${conv.toFixed(2)} orders per visit · team ${med.toFixed(2)}` },
      { l: 'Partnr share', w: 15, v: sc(share / Math.max(0.01, shareT), 0.5, 1.05), d: `${P.pct(share, 1)} of GMV · target mix ${P.pct(shareT, 1)}` },
      { l: 'Customer retention', w: 10, v: sc(ret, 0.85, 1.05), d: `${P.num(m('buyers'))} buying vs ${P.num(pm('buyers'))} last month` },
      { l: 'Follow-up discipline', w: 15, v: fu.length ? sc(fuKept / fu.length, 0.5, 1) : 1, d: fu.length ? `${fuKept} of ${fu.length} promises kept` : 'No promises due yet' },
    ].map((x) => Object.assign(x, { pts: Math.round(x.v * x.w) }));
    const score = P.sum(PAR, (x) => x.pts); const tone = score >= 75 ? 'pos' : score >= 55 ? 'warn' : 'crit';
    const persona = s.tenureDays < 60 ? ['New', 'Still ramping up; judged on habits, not results'] : score < 55 ? ['Struggling', 'Several basics slipping at once'] : m('newc') + m('react') >= (s.target.newc + s.target.react) / D.monthDays * D.elapsedDays * 1.1 ? ['Hunter', 'Strong at winning new and lapsed customers'] : ret >= 1 && conv >= med ? ['Farmer', 'Keeps a loyal book buying regularly'] : ['Steady', 'Consistent, no single strength or gap'];
    const weak = PAR.slice().sort((a, b) => a.v - b.v)[0];
    const TC = { pos: '#1f7a4d', warn: '#a35a00', crit: '#c0322a' };
    return `<section class="card sp-hs" title="Health score (proposal, not client-confirmed): weighted mix of six month-to-date parameters. Performance bands stay the official measure.">
      <div class="sp-hsh"><h2>Health score</h2><span class="sp-hsp">${esc(persona[0])}</span></div>
      <div class="sp-hsg"><div class="sp-hss"><b class="num" style="color:${TC[tone]}">${score}</b><span>/ 100</span><small>${esc(persona[1])}</small></div>
      <div class="sp-hsl">${PAR.map((x) => `<div class="sp-hsr" title="${esc(x.d)}"><span class="l">${esc(x.l)}</span><span class="b">${P.ccx && P.ccx.simpleBar ? P.ccx.simpleBar({ v: x.v, title: P.pct(x.v) }) : ''}</span><span class="p num">${x.pts}<i>/${x.w}</i></span></div>`).join('')}</div></div>
      <div class="ds-ai ai-sum" role="note">${P.ic('sparkle').replace('<svg ', '<svg style="width:15px;height:15px;flex:none" ')}<span>${weak.w - weak.pts >= 3 ? `Biggest drag: <b>${esc(weak.l.toLowerCase())}</b> (${esc(weak.d)}), costing ${weak.w - weak.pts} points.` : 'No weak spot: every parameter is close to full marks.'}</span></div></section>`;
  };
  function sp2Overview(s, R, x) {
    const k = spWk(s); const wl = `Week ${k.W.no} · ${esc(k.W.from)}–${esc(k.W.to)}`; const port = x.myMechs.length; const buy = wkBuyers(s).size;
    const frac = Math.min(1, (D.periodDays.week || 1) / k.W.len);
    // tone only when meaningfully above / below what is expected by now · never just because the week isn't over
    const tone = (a, e, min) => (!e || e < (min || 0) ? '' : a >= e * 1.1 ? 'pos' : a < e * 0.7 ? 'crit' : '');
    const tG = tone(k.A, k.expT), tP = tone(k.P, k.expP), tN = tone(k.NC, k.NCT * frac, 1.5), tR = tone(k.RC, k.RCT * frac, 1.5);
    // straight progress bar (§6.17 simpleBar markup: .sbar / .sbar.seg) for the SE KPI cards
    const spBar = (v, e, segs, good) => { if (segs) { const sg = segs.filter((x) => x.v > 0); const t = sg.reduce((q, x) => q + x.v, 0) || 1; return `<div class="sbar seg" role="img">${sg.map((x) => `<i style="flex:${Math.max(0.06, x.v / t)};${x.h ? '' : 'background:' + x.c}" class="${x.h ? 'h' : ''}" title="${esc(x.l || '')}"></i>`).join('')}</div>`; }
      const c = (x) => (Math.max(0, Math.min(1, x || 0)) * 100).toFixed(1); const ok = good != null ? good : e != null ? (v || 0) >= e * 0.95 : true; /* 16 Nov user: green when the SE is on/above expected, red when behind */ return `<div class="sbar" role="img"><span class="sbar-t"><i class="f" style="width:${c(v)}%;--sb-c:${ok ? '#5cb88e' : '#e07a72'}"></i></span>${e != null ? `<span class="tk-exp" style="left:${c(e)}%" title="Expected by now"></span>` : ''}</div>`; };
    const kc = (o) => P.kpiCard(Object.assign({}, o, (o.foot || []).length > 1 ? { foot: [o.foot[0]], t: `${o.t || ''} · ${String(o.foot.slice(1).join(' · ')).replace(/<[^>]+>/g, '')}` } : {})).replace('class="cc5 c5-kpi s3 ', `class="cc5 c5-kpi s3 sp15-k ${o.tint || ''} `);
    const pc = (a, b) => (b ? P.pct(a / b) : '—'); const rt = (v) => Math.round(v);
    const kpis0 = `<div class="c5-row sp15-kpis">
      ${kc({ l: 'GMV', icon: 'rupee', tint: tG, bar: spBar(k.T ? k.A / k.T : 0, frac), href: spHref(s, 'orders'), v: P.inr(k.A), foot: [`Target <b>${P.inr(k.T)}</b> · <b class="${tG}">${pc(k.A, k.T)}</b> achieved`, `Last week <b>${P.inr((s.p.lweek || {}).gmv || 0)}</b>`], t: `SE-attributed GMV this week (${wl}) against the weekly target` })}
      ${kc({ l: 'Partnr GMV', icon: 'partnr', tint: tP, bar: spBar(k.PT ? k.P / k.PT : 0, frac), href: spHref(s, 'orders'), v: P.inr(k.P), foot: [`<b>${pc(k.P, k.A)}</b> of Retail GMV`], t: 'Partnr-brand GMV this week · part of total GMV' })}
      ${kc({ l: 'New customers', icon: 'plus', tint: tN, bar: spBar(k.NCT ? k.NC / k.NCT : 0, frac), href: spHref(s, 'book', { seg: 'new' }), v: P.num(k.NC), foot: [k.NCT ? `Target <b>${rt(k.NCT)}</b>` : 'Target not configured'], t: 'New + reactivated customers this week · same count and target as the targets table below' })}
      ${kc({ l: 'Unique customers', icon: 'cart', bar: spBar(port ? buy / port : 0, null, null, (() => { const d0 = k.W.day - 1; const lb0 = new Set(ordBySe(s.id).filter((o) => !o.kam && o.status !== 'Cancelled' && o.daysAgo > d0 && o.daysAgo <= d0 + 7).map((o) => o.mech)).size; return buy >= lb0 * 0.95; })()), href: spHref(s, 'book', { seg: 'activewk' }), v: P.num(buy), foot: [`<b>${pc(buy, port)}</b> of assigned customers`], t: 'Unique assigned mechanics with at least one order this week (orders, not counted twice)' })}
      ${kc({ l: 'Assigned customers', icon: 'users', bar: spBar(0, null, [{ v: buy, c: '#5cb88e', l: 'Bought this week' }, { v: Math.max(0, port - buy), h: 1, l: 'No order this week' }]), href: spHref(s, 'book'), v: P.num(port), foot: ['Assigned customer portfolio'], t: 'Mechanics currently assigned to this SE · not weekly acquisitions' })}
      ${(() => { const d0 = k.W.day - 1; const ok = (o) => !o.kam && o.status !== 'Cancelled'; const os = ordBySe(s.id).filter(ok);
        const tw = os.filter((o) => o.daysAgo <= d0), lw = os.filter((o) => o.daysAgo > d0 && o.daysAgo <= d0 + 7);
        const opc = buy ? tw.length / buy : 0; const lb = new Set(lw.map((o) => o.mech)).size; const lopc = lb ? lw.length / lb : 0; const ch = lopc ? opc - lopc : null; void tR;
        const rep = new Set(tw.map((o) => o.mech).filter((m, i, a) => a.indexOf(m) !== i)).size; return kc({ l: 'Orders per customer', icon: 'cart', bar: spBar(buy ? rep / buy : 0, null, null, ch == null ? true : ch >= 0), tint: ch == null ? '' : ch >= 0.15 ? 'pos' : ch <= -0.2 ? 'crit' : '', href: spHref(s, 'orders'), v: buy ? opc.toFixed(1) : '—', foot: [`<b>${P.num(tw.length)}</b> orders from ${P.num(buy)} buyers`, ch == null ? 'No last-week comparison' : `Last week <b>${lopc.toFixed(1)}</b>`], t: 'Orders this week ÷ unique customers who ordered this week (order records). Shows how often buying customers reorder.' }); })()}
    </div>`;
    // final brief: one contextual insight · the SE's open case when there is one (same case as My Team), else the top weekly finding
    const oc = P.tmCaseOpen ? P.tmCaseOpen(s) : null;
    const ins1 = oc ? [{ t: oc.p.issue, d: `${oc.p.ev[0].t}. ${oc.p.impact}.`, cta: 'Send nudge', a: `data-act="modal" data-n="nudge" data-ses="${s.id}" data-tmcase="${s.id}" data-text="${esc(P.tmCaseMsg(oc))}"`, sec: 'See the evidence', sa: `href="${oc.p.ev[0].h}"`, ev: oc.p.title }] : spFindings(s, x).slice(0, 1);
    // 17 Nov user: the SE KPIs are filterable · Today · Yesterday · This week · This month (week keeps the detailed cards above)
    const SPP = [['today', 'Today'], ['yday', 'Yesterday'], ['week', 'This week'], ['mtd', 'This month']]; const pk = SPP.some((x) => x[0] === P.S.tm.spPer) ? P.S.tm.spPer : 'week';
    const kpisP = pk === 'week' ? kpis0 : (() => { const q = s.p[pk] || {}; const PL = { today: 'today', yday: 'yesterday', mtd: 'this month' }[pk]; const mo = pk === 'mtd'; const dd = mo ? 1 : 1 / D.monthDays;
      const T = s.target.gmv * dd, PT = s.target.partnr * dd, NT = (s.target.newc + s.target.react) * dd; const fr = pk === 'today' ? Math.min(1, D.dayProgress || 0.7) : mo ? Math.min(1, (D.elapsedDays || 1) / D.monthDays) : 1;
      const NC = (q.newc || 0) + (q.react || 0); const by = q.buyers || 0; const tA = tone(q.gmv || 0, T * fr), tPp = tone(q.partnr || 0, PT * fr), tNn = tone(NC, NT * fr, 1.5);
      return `<div class="c5-row sp15-kpis">
      ${kc({ l: 'GMV', icon: 'rupee', tint: tA, bar: spBar(T ? (q.gmv || 0) / T : 0, fr), href: spHref(s, 'orders'), v: P.inr(q.gmv || 0), foot: [`Target <b>${P.inr(T)}</b> · <b class="${tA}">${pc(q.gmv || 0, T)}</b> achieved`], t: `SE-attributed GMV ${PL} against the ${mo ? 'monthly' : 'daily'} target` })}
      ${kc({ l: 'Partnr GMV', icon: 'partnr', tint: tPp, bar: spBar(PT ? (q.partnr || 0) / PT : 0, fr), href: spHref(s, 'orders'), v: P.inr(q.partnr || 0), foot: [`<b>${pc(q.partnr || 0, q.gmv || 0)}</b> of Retail GMV`], t: 'Partnr-brand GMV · part of total GMV' })}
      ${kc({ l: 'New customers', icon: 'plus', tint: tNn, bar: spBar(NT ? NC / NT : 0, fr), href: spHref(s, 'book', { seg: 'new' }), v: P.num(NC), foot: [`Target <b>${mo ? rt(NT) : (Math.round(NT * 10) / 10)}</b>`], t: 'New + reactivated customers' })}
      ${kc({ l: 'Unique customers', icon: 'cart', bar: spBar(port ? by / port : 0, null, null, true), href: spHref(s, 'book'), v: P.num(by), foot: [`<b>${pc(by, port)}</b> of assigned customers`], t: 'Unique customers with at least one order' })}
      ${kc({ l: 'Assigned customers', icon: 'users', bar: spBar(0, null, [{ v: Math.min(by, port), c: '#5cb88e', l: 'Bought ' + PL }, { v: Math.max(0, port - by), h: 1, l: 'No order ' + PL }]), href: spHref(s, 'book'), v: P.num(port), foot: ['Assigned customer portfolio'], t: 'Mechanics currently assigned to this SE' })}
      ${kc({ l: 'Orders per customer', icon: 'cart', bar: spBar(by ? Math.min(1, ((q.orders || 0) / by - 1)) : 0, null, null, true), href: spHref(s, 'orders'), v: by ? ((q.orders || 0) / by).toFixed(1) : '—', foot: [`<b>${P.num(q.orders || 0)}</b> orders from <b>${P.num(by)}</b> buyers`], t: 'Orders ÷ unique customers who ordered' })}
    </div>`; })();
    const spSw = `<div class="sp-persw">${P.pills(SPP, pk, (id) => `data-act="spPer" data-v="${id}"`)}</div>`;
    const kpis = `${spSw}<div class="sp-73">${kpisP}${aiInsights('Performance Intelligence', ins1)}</div>`;
    // Weekly Target Progress: Name → Actual / Target → % → bar (expected-pace marker only for GMV targets, which have daily phasing)
    const TP = [['Retail GMV', k.A, k.T, k.expT, P.inr], ['Partnr GMV', k.P, k.PT, k.expP, P.inr], ['New customers', k.NC, k.NCT, null, (v) => P.num(Math.round(v))], ['Reactivated mechanics', k.RC, k.RCT, null, (v) => P.num(Math.round(v))]];
    const tpRow = ([l, a, t, e, f]) => { if (!t) return `<div class="sp14-tr"><span class="l">${l}</span><span class="v faint">Not configured</span><span class="p"></span><span class="b"></span></div>`;
      const r = a / t; const ex = e != null ? Math.min(1, e / t) : null; const tn = r >= 1 ? 'pos' : ex != null && r < ex * 0.7 ? 'neg' : ex != null && r >= ex ? 'pos' : '';
      return `<div class="sp14-tr sp-tpb"><span class="l">${l}</span><span class="v"><b>${f(a)}</b> / ${f(t)}</span><span class="p ${tn}">${P.pct(r)}</span><span class="b2" title="${f(a)} of ${f(t)}"><div class="sbar" role="img" aria-label="${esc(l)} ${P.pct(r)} of target"><span class="sbar-t"><i class="f" style="width:${Math.min(100, r * 100).toFixed(1)}%"></i></span></div></span></div>`; };
    const need = P.gateNeed ? P.gateNeed(s) : 0.8;
    void TP; void tpRow;
    // weekly gate (incentives are weekly) next to the monthly gate (missing it forfeits the month); payout note
    const mg = P.mGate ? P.mGate(s) : null;
    const inc = `<div class="sp15-inc sp-inc2"><a class="g" href="#/incentives?tab=eligibility&se=${s.id}">${ic5('wallet', 15)}<span>Weekly gate</span>${P.gateB(s.gate)}<span class="d">${s.gate === 'open' ? 'Qualifying orders count' : `Needs ${P.pct(Math.max(0, need - s.gatePct))} more of the ${s.cohort === 'Orange' ? 'Partnr sales' : 'new + reactivated'} goal`}</span></a>
      <a class="g" href="#/incentives?tab=eligibility&se=${s.id}" title="Missing the monthly gate forfeits the month’s incentive">${ic5('calendar', 15)}<span>Monthly gate</span>${mg ? `<span class="dst-pc ${mg.risk ? 'neg' : mg.pct >= 1 ? 'pos' : ''}"><i></i>${mg.pct >= 1 ? 'Met' : mg.risk ? 'At risk' : 'On pace'}</span><span class="d"><b>${esc(mg.label)}</b> · ${esc(mg.left)}</span>` : '<span class="d">No monthly gate</span>'}</a>
      <span class="d sp-pay">Est. this week <b>${P.inr(s.payout.projected)}</b> · weekly progress, paid monthly a month later · missing the monthly gate forfeits the month</span></div>`;
    // targets: today (remaining week target ÷ working days left), week and month; daily targets are for visibility only
    const tdRow = (b) => { const tNow = b[2](s), tT = todayTgt(s, b), wA = b[3](s), wT = b[5](s), mA = b[4](s), mT = ({ gmv: s.target.gmv, partnr: s.target.partnr, newreact: s.target.newc + s.target.react })[b[0]] || wT * D.monthDays / 7, f = b[6];
      const r = tT ? tNow / tT : 0; const exp = Math.min(1, D.dayProgress || 0.68); const tn = !tT ? '' : r >= 1 ? 'pos' : r < exp * 0.7 ? 'neg' : '';
      const off = s.att.status === 'leave' || s.att.status === 'off';
      return `<div class="sp-td"><span class="l">${b[1]}</span>
        <span class="t" title="${esc(`${f(tNow)} so far today · today’s target ${f(tT)} = ${f(Math.max(0, wT - (wA - tNow)))} left this week ÷ ${P.wk().daysLeft} working days`)}">${off ? '<span class="faint">Not working today</span>' : `<span class="v"><b class="${tn}">${f(tNow)}</b> / ${f(tT)}</span><span class="sbar"><span class="sbar-t"><i class="f" style="width:${Math.min(100, r * 100).toFixed(1)}%"></i></span><span class="mk" style="left:${(exp * 100).toFixed(1)}%" title="Expected by now"></span></span>`}</span>
        <span class="w"><b>${f(wA)}</b> / ${f(wT)} <i class="${wT && wA / wT >= 1 ? 'pos' : ''}">${wT ? P.pct(wA / wT) : '—'}</i></span>
        <span class="m"><b>${f(mA)}</b> / ${f(mT)} <i>${mT ? P.pct(mA / mT) : '—'}</i></span></div>`; };
    const wsp = inflSplit(s, 0, k.W.day - 1);
    const tp = `<section class="card sp14-c sp15-tp"><div class="ch"><div><h2>Targets: today, this week and this month ${P.info('Today’s target = what is left of the weekly target ÷ working days left, today included. Daily targets are for visibility; incentives are weekly.')}</h2><div class="sub">${wl} · daily targets for visibility, incentives are weekly</div></div></div>
      <div class="sp-tdh"><span></span><span>Today · now / target</span><span>This week</span><span>This month</span></div>${BIZ.map(tdRow).join('')}
      <div class="sp-infr"><span class="l">Orders this week</span><span class="v"><b>${wsp.n}</b> orders, all count to target</span>${inflBar(wsp)}</div>${inc}</section>`;
    return `${kpis}${P.seHealth ? P.seHealth(s) : ''}${tp}`;
  }

  /* ---------- Training (10 Dec user, item 5): modules passed, retakes and re-tests due · sample data until the client's training system is connected ---------- */
  const TRN_MODS = ['Partnr products and brands', 'Engine oils and lubricants', 'Brake and clutch parts', 'Selling to mechanics', 'Sales app and beat plan', 'Payment and returns rules'];
  const TRN_PASS = 70;
  P.seTraining = (s) => { D.training = D.training || {}; if (D.training[s.id]) return D.training[s.id];
    const r = D.seeded('trn|' + s.id); const sk = Math.max(0.6, Math.min(1.2, s.skill || 0.9)); const nw = s.band === 'new';
    const mods = TRN_MODS.map((l, i) => { const x = r(); const open = nw && i >= 3 ? x < 0.7 : x < 0.06;
      if (open) return { l, st: 'todo', att: 0, due: 3 + Math.floor(r() * 10) };
      const fail = r() < 0.32 - (sk - 0.9) * 0.4; const att = fail ? 1 + (r() < 0.35 ? 1 : 0) : r() < 0.25 ? 2 : 1;
      return fail ? { l, st: 'fail', att, score: 42 + Math.floor(r() * 26), due: 1 + Math.floor(r() * 6) } : { l, st: 'pass', att, score: TRN_PASS + Math.floor(r() * 28), ago: 4 + Math.floor(r() * 60) }; });
    return (D.training[s.id] = { mods, passed: mods.filter((m) => m.st === 'pass').length, retakes: mods.reduce((a, m) => a + Math.max(0, m.att - 1), 0), retests: mods.filter((m) => m.st === 'fail').sort((a, b) => a.due - b.due) }); };
  const trnDay = (n) => { const d = new Date(D.now); d.setDate(d.getDate() + n); return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()] + ' ' + d.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]; };
  const trnIn = (n) => (n === 1 ? 'tomorrow' : `in ${n} days`);
  P.seTrainCard = spTraining; // shown on the SE page Overview (mod-team2 overview)
  function spTraining(s) {
    const T = P.seTraining(s); const nx = T.retests[0];
    const pill = (m) => (m.st === 'pass' ? '<span class="vco-tp pos"><i></i>Passed</span>' : m.st === 'fail' ? '<span class="vco-tp neg"><i></i>Failed</span>' : '<span class="vco-tp"><i></i>Not started</span>');
    const next = (m) => (m.st === 'fail' ? `<span title="${esc(trnDay(m.due))}">Re-test ${trnIn(m.due)}</span>` : m.st === 'todo' ? `<span class="faint" title="${esc(trnDay(m.due))}">Due ${trnIn(m.due)}</span>` : `<span class="faint">Passed ${m.ago} days ago</span>`);
    const tiles = [['Modules passed', `${T.passed}<small> / ${T.mods.length}</small>`, T.passed === T.mods.length ? 'All modules done' : 'Pass mark ' + TRN_PASS + '%'],
      ['Retakes', P.num(T.retakes), T.retakes ? 'Attempts after the first one' : 'Every module done first time'],
      ['Next re-test', nx ? esc(trnDay(nx.due)) : 'None due', nx ? esc(nx.l) : 'No failed modules']];
    return `<section class="card t3-c vco-trn"><div class="t3-h"><h3>Training</h3><span class="t3-meta">Sample data · pass mark ${TRN_PASS}% ${P.info('A failed module gets a re-test date. Each extra attempt counts as a retake.')}</span></div>
      <div class="vco-tt">${tiles.map(([l, v, c]) => `<div><span>${l}</span><b class="num">${v}</b><i>${c}</i></div>`).join('')}</div>
      <div class="vco-tf"><table><thead><tr><th>Module</th><th>Result</th><th class="r">Score</th><th class="r">Attempts</th><th>Next step</th></tr></thead><tbody>${T.mods.map((m) => `<tr><td><b>${esc(m.l)}</b></td><td>${pill(m)}</td><td class="r num">${m.score != null ? m.score + '%' : '<span class="faint">—</span>'}</td><td class="r num">${m.att || '<span class="faint">—</span>'}</td><td>${next(m)}</td></tr>`).join('')}</tbody></table></div></section>`;
  }
  P.css(`.vco-tt{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
  .vco-tt>div{display:flex;flex-direction:column;gap:4px;padding:12px 16px;border-radius:8px;background:#f6f7f9}
  .vco-tt span{font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#6b7385}
  .vco-tt b{font-size:22px;font-weight:600;color:#111a33}.vco-tt b small{font-size:14px;font-weight:500;color:#6b7385}
  .vco-tt i{font-style:normal;font-size:12px;color:#6b7385;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .vco-tf{border:1px solid #e8ebf1;border-radius:8px;overflow:hidden}
  .vco-tf table{width:100%;border-collapse:collapse;font-size:13px}
  .vco-tf th{background:#f7f8fb;padding:10px 20px;text-align:left;font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#6b7385}
  .vco-tf td{padding:14px 20px;border-top:1px solid #eef0f4;color:#333d55;vertical-align:middle}
  .vco-tf td b{font-weight:600;color:#111a33}.vco-tf th.r,.vco-tf td.r{text-align:right!important}.vco-tf .faint{color:#8a93a8}
  .vco-tp{display:inline-flex;align-items:center;gap:6px;height:22px;padding:0 8px;border-radius:6px;font-size:11.5px;font-weight:600;border:1px solid #e1e3e8;background:#fafbfc;color:#5b6478}
  .vco-tp i{width:6px;height:6px;border-radius:50%;background:#a3acc4}
  .vco-tp.pos{background:#f6fdf9;border-color:#bfe5cf;color:#0b7a47}.vco-tp.pos i{background:#3fa274}
  .vco-tp.neg{background:#fffbfa;border-color:#fecdca;color:#b42318}.vco-tp.neg i{background:#e07a72}`);

  /* ---------- Today: the SE’s day · status, beat progress, planned work, attention items (same records as Beat Plans) ---------- */
  function sp2Today(s, R, x) {
    const b = D.beats[s.id]; const vs = b.visits; const calls = spCallPlan(s, x); const st = s.att.status; const clk = (t) => (P.tmClk ? P.tmClk(t) : t);
    const offL = { leave: 'On leave', off: 'Weekly off', absent: 'Absent', nci: 'Not checked in' }[st];
    const ip = vs.find((v) => v.status === 'inprogress'); const er = !ip && on(s) && s.act.status === 'travel' ? vs.find((v) => v.status === 'planned') : null; const nx = ip || er || vs.find((v) => v.status === 'planned');
    // A. status
    const lastIt = x.ints.filter((i) => i.day === 0).sort((a, c) => toMinS(c.time) - toMinS(a.time))[0];
    /* 21 Dec user: five cards only · check-in, check-out, visits made, calls made, orders placed (field status and last update removed) */
    const stx = [['Check-in', on(s) ? clk(s.att.time) : esc(offL || '--'), '', st === 'late' ? 'warn-t' : st === 'absent' || st === 'nci' ? 'neg' : ''],
      ['Check-out', on(s) ? (s.att.out ? clk(s.att.out) : 'Not yet') : '--', '', '']];
    // beat progress in the status strip: visits and planned calls done of today’s total
    { const vD = vs.filter((v) => v.status === 'done').length, vIp = vs.filter((v) => v.status === 'inprogress').length; const cD = calls.filter((c) => c.st === 'Completed' || c.st === 'Unanswered').length, cU = calls.filter((c) => c.st === 'Unanswered').length;
      stx.push(['Visits made', vs.length ? `${vD}<small> / ${vs.length}</small>` : '—', vs.length ? `${vIp ? vIp + ' in progress · ' : ''}${vs.length - vD - vIp} left` : 'No beat today', '']);
      stx.push(['Calls made', calls.length ? `${cD}<small> / ${calls.length}</small>` : '—', calls.length ? `${cU ? cU + ' unanswered · ' : ''}${calls.length - cD} left` : 'No calls planned', '']);
      stx.push(['Orders placed', P.num(x.orders.filter((o) => o.daysAgo === 0 && !o.kam && o.status !== 'Cancelled').length), '', '']); }
    /* 23 Dec · Figma 298:2637: five KPI tiles · label + icon, value, one short line under it */
    { const oN = x.orders.filter((o) => o.daysAgo === 0 && !o.kam && o.status !== 'Cancelled').length;
      const SUB = [on(s) ? (st === 'late' ? 'Late' : 'On time') : esc(offL || ''), on(s) ? (s.att.out ? 'Day closed' : 'Day in progress') : '', vs.length ? `${vs.length} planned today` : 'No beat today', calls.length ? `${calls.length} planned today` : 'No calls planned', oN ? `${P.num(oN)} today` : 'None yet today'];
      stx.forEach((r, i) => { r[2] = SUB[i]; }); }
    const STI = ['clock', 'clock', 'pin', 'phone', 'receipt'];
    const status = `<section class="card sp15-st tf-stc"><div class="ch"><div><h2>Today’s status</h2></div></div><div class="tf-sts">${stx.map(([l, v, sb, c], i) => `<div class="tf-st"><div class="tf-sth"><span>${l}</span>${P.ic(STI[i])}</div><b class="num ${c}">${v}</b>${sb ? `<i>${sb}</i>` : ''}</div>`).join('')}</div></section>`;
    // B. beat progress
    const vd = vs.filter((v) => v.status === 'done').length; const cd = calls.filter((c) => c.st === 'Completed' || c.st === 'Unanswered').length;
    const pr = vs.filter((v) => v.prio === 'High'); const prd = pr.filter((v) => v.status === 'done').length;
    const stores = P.uniq(vs.map((v) => (D.mechById[v.mech] || {}).store).filter(Boolean)); // dark store, not area (12 Nov)
    const pb = (l, a, t) => `<div class="sp15-pb"><div class="h"><span>${l}</span><b>${a}<i> / ${t}</i></b></div><span class="b"><i style="width:${t ? Math.min(100, a / t * 100).toFixed(1) : 0}%"></i></span></div>`;
    const beatStrip = () => { const prR = pr.filter((v) => v.status !== 'done'); const due = vs.filter((v) => v.tMin <= D.nowMin).length; const left = vs.length - vd;
      const roR = prR.filter((v) => { const m = D.mechById[v.mech]; return m && reorderDue(m); }).length;
      if (offL && !on(s)) return aiStrip(`${esc(offL)} · ${aB(left)} planned visit${left === 1 ? '' : 's'} not started.`);
      if (prR.length) return aiStrip(`${aB(prR.length, 'neg')} priority visit${prR.length === 1 ? '' : 's'} remain${prR.length === 1 ? 's' : ''}${roR ? `, including ${aB(roR)} customer${roR === 1 ? '' : 's'} with an overdue reorder` : ''}.`);
      if (due - vd >= 2) return aiStrip(`Behind schedule: ${aB(vd)} of ${due} visits due by now are done.`);
      return left ? aiStrip(`On track: ${aB(vd)} of ${vs.length} visits done${nx ? `, next ${esc(D.mechById[nx.mech].name)} at ${nx.time}` : ''}.`) : aiStrip(`Beat complete: all ${aB(vs.length)} visits done.`); };
    const prog = `<section class="card sp15-bp"><div class="ch"><div><h2>Today’s Beat Progress</h2><div class="sub">${esc(P.storeName(s.store))} · ${vs.length} planned visit${vs.length === 1 ? '' : 's'}</div></div></div>
      ${vs.length ? `${beatStrip()}${pb('Visits', vd, vs.length)}${pb('Calls', cd, calls.length)}${pb('Priority visits', prd, pr.length)}<div class="sp15-nx"><span>${ip ? 'Current stop' : er ? 'En route to' : 'Next stop'}</span><b>${nx ? esc(D.mechById[nx.mech].name) + ' · ' + nx.time : 'None · beat complete'}</b></div>` : P.empty(offL ? offL + ' today' : 'No beat plan today', offL ? 'No plan is generated for leave or weekly off.' : 'Nothing was generated for today.', 'route')}
      ${vs.length ? `<div class="sp15-acts"><a class="btn sm primary" href="${P.L.beat(s.id)}">${P.ic('route')}Beat plan calendar</a><button class="btn sm" data-act="drawer" data-n="bxJourney" data-se="${s.id}">${P.ic('pin')}View journey</button></div>` : ''}</section>`;
    // C. planned work
    const view = P.S.tm.spTv === 'calls' ? 'calls' : 'visits';
    const pill = (l, t) => `<span class="sp-pl ${t}">${l}</span>`;
    // completed visits show check-in – check-out at the shop (from the visit record); others show the planned time
    const vTime = (v) => { if (v.status !== 'done' && v !== ip) return clk(v.time); const it = x.ints.find((i) => i.beat === v.id && i.day === 0); const st = it ? it.time : v.time; const t0 = toMinS(st);
      if (v === ip) return `${clk(st)} – <i>now</i>`; const dur = it && it.dur ? it.dur : 9 + (D.hash(v.id) % 16); const t1 = t0 + dur; return `${clk(st)} – ${clk(String(Math.floor(t1 / 60)).padStart(2, '0') + ':' + String(t1 % 60).padStart(2, '0'))}`; };
    const vRow = (v, i) => { const m = D.mechById[v.mech]; const cur = v === ip || v === er; const lbl = v.status === 'done' ? ['Completed', 'pos'] : v === ip ? ['In progress', 'info'] : v === er ? ['En route', 'info'] : (v.status === 'missed' || v.status === 'skipped') ? ['Missed', 'crit'] : ['Upcoming', ''];
      const k = v.status === 'done' ? 'done' : cur ? 'inprogress' : (v.status === 'missed' || v.status === 'skipped') ? 'missed' : 'planned'; const tm = vTime(v); const t0 = String(tm).split(' – ')[0];
      // 16 Nov user: same timeline as the beat-plan reference · time · status circle on a connector · name + status · muted line
      return `<div class="sp-tli ${k}"><span class="tt num">${t0}</span><span class="ic">${k === 'done' ? sm('check') : k === 'missed' ? sm('x') : ''}</span><div class="m"><div class="t"><a href="${P.L.mech(m.id)}"><b>${esc(m.name)}</b></a><span class="sx ${lbl[1]}">${esc(lbl[0])}</span></div><div class="ds">${esc(locOf(m) || '—')} · ${esc(v.objective)}${v.prio === 'High' ? ' · <em>High priority</em>' : ''}${k === 'done' || k === 'inprogress' ? ` · ${tm}` : ''}</div></div></div>`; };
    const cRow = (c) => { const t = { Completed: 'pos', Unanswered: 'warn', Rescheduled: 'info', Pending: '' }[c.st] || '';
      const k = c.st === 'Completed' ? 'done' : c.st === 'Unanswered' ? 'missed' : 'planned';
      return `<div class="sp-tli ${k}"><span class="tt num">${/^\d\d:\d\d$/.test(c.t) ? clk(c.t) : c.t}</span><span class="ic">${k === 'done' ? sm('check') : k === 'missed' ? sm('x') : sm('phone')}</span><div class="m"><div class="t"><a href="${P.L.mech(c.m.id)}"><b>${esc(c.m.name)}</b></a><span class="sx ${t}">${esc(c.st === 'Pending' ? 'Upcoming' : c.st)}</span></div><div class="ds">${esc(c.obj)}${c.done && c.done.outcome ? ` · ${esc(c.done.outcome)}` : ''}</div></div></div>`; };
    const work = `<section class="card sp15-pw"><div class="ch"><div><h2>Today’s planned work</h2></div><div class="acts">${P.pills([['visits', `Visits · ${vs.length}`], ['calls', `Calls · ${calls.length}`]], view, (id) => `data-act="spTv" data-v="${id}"`)}</div></div>
      <div class="sp-wl">${view === 'visits' ? (vs.map(vRow).join('') || P.empty('No visits planned', '', 'route')) : (calls.map(cRow).join('') || P.empty('No calls planned', '', 'phone'))}</div></section>`;
    // D. attention items (today only)
    const A = [];
    const pOD = vs.filter((v) => v.prio === 'High' && v.status === 'planned' && v.tMin + 30 < D.nowMin);
    if (pOD.length) A.push({ i: 5, t: `Priority visit${pOD.length === 1 ? '' : 's'} at risk`, d: `${pOD.map((v) => D.mechById[v.mech].name).slice(0, 2).join(', ')}${pOD.length > 2 ? ` +${pOD.length - 2}` : ''} past the planned time`, a: ['Send nudge', `data-act="modal" data-n="nudge" data-ses="${s.id}"`] });
    const fuO = fuOf(s).filter((f) => f.status === 'Overdue');
    if (fuO.length) A.push({ t: `${fuO.length} customer follow-up${fuO.length === 1 ? '' : 's'} overdue`, d: fuO.slice(0, 2).map((f) => (f.m ? f.m.name : f.reason)).join(', '), a: ['Send nudge', `data-act="modal" data-n="nudge" data-ses="${s.id}"`] });
    const ign = D.nudges.filter((n) => n.se === s.id && ignored(n));
    if (ign.length) A.push({ t: `Nudge${ign.length === 1 ? '' : 's'} awaiting response`, d: `“${ign[0].text.slice(0, 60)}${ign[0].text.length > 60 ? '…' : ''}” · sent ${P.ago(ign[0].sentAgo)}`, a: ['Call SE', `data-act="call" data-se="${s.id}"`] });
    if (st === 'nci' && vs.length) A.push({ t: 'Field progress unconfirmed', d: `Not checked in yet with ${vs.length} visits planned`, a: ['Call SE', `data-act="call" data-se="${s.id}"`] });
    else if (on(s) && !s.att.out && (s.act.gpsAgo == null || s.act.gpsAgo > 30)) A.push({ i: 1, t: 'Location not updated', d: `Last location ${s.act.gpsAgo == null ? 'not received' : P.ago(s.act.gpsAgo)} · not proof of inactivity`, a: ['Call SE', `data-act="call" data-se="${s.id}"`] });
    // more today-only signals: visit pace, idle time, unanswered calls, due customers missing from today's plan
    if (on(s) && vs.length) { const dueNow = vs.filter((v) => v.tMin <= D.nowMin).length; if (dueNow - vd >= 2) A.push({ i: 4, t: 'Beat behind schedule', d: `${vd} of ${dueNow} visits due by now are done · ${vs.length - vd} left today`, a: ['Call SE', `data-act="call" data-se="${s.id}"`] }); }
    if (on(s) && s.act.status === 'idle' && s.act.since >= 30) A.push({ i: 2, t: `No field activity for ${P.age(s.act.since)}`, d: `No visit, call or movement recorded since ${lastIt ? lastIt.time : 'punch-in'}`, a: ['Call SE', `data-act="call" data-se="${s.id}"`] });
    const unC = calls.filter((c) => c.st === 'Unanswered'); if (unC.length) A.push({ t: `${unC.length} call${unC.length === 1 ? '' : 's'} unanswered`, d: `${unC.slice(0, 2).map((c) => c.m.name).join(', ')}${unC.length > 2 ? ` +${unC.length - 2}` : ''} · retry before end of day`, a: ['Send nudge', `data-act="modal" data-n="nudge" data-ses="${s.id}"`] });
    { const inPlan = new Set(vs.map((v) => v.mech)); const ar = new Set(stores.length ? stores : [s.store]); const due = (s.mechs || []).map((id) => D.mechById[id]).filter((m) => m && ar.has(m.store) && !inPlan.has(m.id) && reorderDue(m));
      void due; /* 16 Nov: not a CM action · the AI plan adds reorder visits itself (client 12 Nov) */ }
    // the strongest today-only findings lead Today’s performance intelligence; the rest stay in Attention Items (never both)
    // Open customer complaints and an incentive gate at risk (existing data; shown only when they apply)
    const cmpO = (D.complaints || []).filter((c) => c.se === s.id && c.status !== 'Resolved');
    if (cmpO.length) A.push({ t: `${cmpO.length} customer complaint${cmpO.length === 1 ? '' : 's'} open`, d: cmpO.slice(0, 2).map((c) => `${(D.mechById[c.mech] || {}).name || 'Customer'} · ${c.type} · ${c.ageH} h`).join(', '), a: ['Call SE', `data-act="call" data-se="${s.id}"`] });
    if (s.gate === 'atrisk' && s.cohort && D.cohorts[s.cohort]) A.push({ t: 'Incentive gate at risk', d: `${Math.round((s.gatePct || 0) * 100)}% of the ${s.cohort} cohort gate so far this month`, a: ['Send nudge', `data-act="modal" data-n="nudge" data-ses="${s.id}"`] });
    const TI = A.filter((a) => a.i).sort((a, c) => c.i - a.i).slice(0, 3); const AT = A.filter((a) => !TI.includes(a));
    const tIntel = intelCards('Today’s performance intelligence', TI.length ? TI.map((a) => ({ t: a.t, d: a.d, cta: a.a[0], a: a.a[1] })) : [{ t: 'No risks flagged today', d: on(s) ? 'Beat, priority visits and follow-ups are on track so far.' : `${offL || 'Not working'} today · nothing to act on.`, cta: 'Review beat plan', a: `href="${P.L.beat(s.id)}"`, pos: 1 }], 'col');
    const att = `<section class="card sp15-at"><div class="ch"><div><h2>Today’s Attention Items</h2></div></div>${AT.length ? `<div class="sp15-al">${AT.slice(0, 6).map((x2) => `<div class="sp15-ai"><span class="ic">${sm('alert')}</span><div><b>${esc(x2.t)}</b><span>${esc(x2.d)}</span></div><a class="btn xs" ${x2.a[1]}>${esc(x2.a[0])}</a></div>`).join('')}</div>` : `<div class="note">${sm('check')} Nothing needs attention today.</div>`}</section>`;
    void prog; void tIntel; void att; // Beat Progress removed; Performance Intelligence and Attention Items are one card now
    // one card: the AI-ranked findings first (marked Top priority), then the other attention items · each once, each with its action
    const ALL = TI.concat(AT);
    const allOn = !!(P.S.tm.taiAll || {})[s.id]; const shown = allOn ? ALL : ALL.slice(0, 4);
    /* 23 Dec · Figma 301:3794: the same Needs your attention card as the My Team page · alert icon, title, reason, one button; a list, not cards */
    const one = `<section class="card sp-tai tf-needs"><div class="t4-h tf-nah">${P.ic('alert')}<h3>Needs your attention</h3>${ALL.length > 4 ? `<span class="sp"></span><button class="linkbtn" data-act="spTaiAll" data-se="${s.id}">${allOn ? 'Show fewer' : `Show all ${ALL.length}`}</button>` : ''}</div>
      ${ALL.length ? `<div class="t4-gl">${shown.map((x2) => `<div class="t4-g tf-na"><span class="tf-nai">${P.ic('alert')}</span><div class="tf-nat"><b>${esc(x2.t)}</b><span>${esc(x2.d)}</span></div><div class="tf-nab"><a class="btn sm" ${x2.a[1]}>${esc(x2.a[0])}</a></div></div>`).join('')}</div>`
        : `<div class="sp-tai0">${sm('check')}<div><b>Nothing needs you today</b><span>${on(s) ? 'Beat, priority visits and follow-ups are on track so far.' : esc(offL || 'Not working') + ' today · nothing to act on.'}</span></div><a class="btn xs" href="${P.L.beat(s.id)}">Beat plan calendar</a></div>`}</section>`;
    return `${status}${ALL.length ? one : ''}${work}`; /* 21 Dec user: nothing needs attention = no section */
  }
  P.A.spTv = (d) => { P.S.tm.spTv = d.v; };
  P.A.spVcm = (d) => { P.S.tm.vcm = d.v; };
  P.css(`.r-se .sp-vch{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.r-se .sp-vcs{display:inline-flex;padding:3px;border-radius:9px;background:#f1f3f7;gap:2px}.r-se .sp-vcs button{border:0;background:none;padding:5px 12px;border-radius:7px;font:inherit;font-size:12.5px;font-weight:600;color:#5b6478;cursor:pointer;display:inline-flex;gap:6px;align-items:center}.r-se .sp-vcs button b{font-weight:600;color:#8a93a8}.r-se .sp-vcs button.on{background:#fff;color:#14224a;box-shadow:0 1px 2px rgba(20,34,74,.12)}.r-se .sp-vcs button.on b{color:#163a7f}`);

  /* ---------- Visits & Calls: one chronological history ---------- */
  function sp2VC(s, R, x, mode) {
    const V = mode !== 'call';
    /* 21 Dec: past days have no saved plan, so every past visit read "Outside plan"; about one in eight does now (sample) */
    const rows = x.ints.filter((i) => dwOK(i.day) && i.type === (V ? 'visit' : 'call')).map((i) => Object.assign({}, i, { m: D.mechById[i.mech], beat: i.beat || (i.day > 0 && D.hash('pl' + i.id) % 8 ? 'past' : i.beat) }));
    const fu = (i) => (i.outcome === 'Follow-up' || i.outcome === 'Interested' ? (i.m.followUp ? i.m.followUp.due : 'Open') : '');
    // the order that came in with this visit / call: the linked record, or else that customer’s order the same or next day when the outcome was “Order placed”
    const lo = (i) => (i.order && D.orderById[i.order]) || (i.outcome === 'Order placed' ? D.orders.find((o) => o.mech === i.mech && (o.daysAgo === i.day || o.daysAgo === i.day - 1) && o.status !== 'Cancelled') : null) || null;
    const ordC = { k: 'ov', l: 'Linked order', num: 1, v: (i) => (lo(i) ? lo(i).amount : 0), r: (i) => { const o = lo(i); return o ? `<a href="${P.L.order(o.id)}" data-stop="1"><b>${P.inr(o.amount)}</b></a><div class="muted small sp-lo">came with this ${V ? 'visit' : 'call'}</div>` : '<span class="faint">—</span>'; } };
    const fuC = { k: 'fu', l: 'Follow-up', v: (i) => fu(i), r: (i) => { const f = fu(i); return f ? P.badge(f, /Overdue/.test(f) ? 'crit' : 'warn', true) : '<span class="faint">—</span>'; } };
    const when = { k: 'when', l: 'Date & time', v: (i) => i.day * 1440 - toMinS(i.time), r: (i) => `${dayLabel(i.day)} · ${i.time}` };
    const cust = { k: 'cust', l: 'Customer', v: (i) => i.m.name, r: (i) => `<b>${esc(i.m.name)}</b><div class="muted small">${esc(locOf(i.m) || '')}</div>` };
    const obj = { k: 'obj', l: 'Objective', v: (i) => spVisitType(i), r: (i) => esc(spVisitType(i)) };
    const out = { k: 'out', l: 'Outcome', v: (i) => i.outcome, r: (i) => (i.outcome === 'No answer' ? P.badge('Unanswered', 'warn', true) : esc(i.outcome)) };
    const go = { k: 'go', l: '', nosort: 1, r: () => '<span class="sp15-vd">View Details ›</span>' };
    let fd, cols;
    const kpis = (xs) => `<div class="sp-vk">${xs.map(([l, v, sub, t, tip]) => `<div class="k"${tip ? ` title="${esc(tip)}"` : ''}><span>${l}</span><b class="${t || ''}">${v}</b><em class="${t || ''}">${sub}</em></div>`).join('')}</div>`;
    if (V) {
      // KPI cards for the selected period: completed, not completed (shop closed / missed / skipped), unplanned, average duration, orders
      const done = rows.filter((i) => i.outcome !== 'Shop closed' && i.outcome !== 'In progress'); const closed = rows.filter((i) => i.outcome === 'Shop closed').length;
      const bt = dwOK(0) ? ((D.beats[s.id] || {}).visits || []) : []; const miss = bt.filter((v) => v.status === 'missed').length, skip = bt.filter((v) => v.status === 'skipped').length;
      const nc = closed + miss + skip; const unpl = rows.filter((i) => !i.beat).length; const avgD = done.length ? P.sum(done, 'dur') / done.length : 0; const shortV = done.filter((i) => i.dur < 5).length; const wonV = done.filter((i) => lo(i)).length;
      fd = kpis([['Visits completed', P.num(done.length), `${rows.filter((i) => i.outcome === 'In progress').length ? rows.filter((i) => i.outcome === 'In progress').length + ' in progress · ' : ''}${P.num(rows.length)} logged`],
        ['Not completed', P.num(nc), nc ? [closed ? `${closed} shop closed` : '', miss ? `${miss} missed` : '', skip ? `${skip} skipped` : ''].filter(Boolean).join(' · ') : 'Every visit went ahead', nc >= 3 ? 'neg' : ''],
        ['Visits outside the plan', P.num(unpl), `${P.pct(unpl / Math.max(1, rows.length))} of visits · after-beat suggestions or customer requests, not a problem on their own`],
        ['Avg. visit duration', done.length ? avgD.toFixed(0) + ' min' : '—', shortV ? `${shortV} under 5 min` : 'No short visits', shortV >= 3 ? 'warn' : ''],
        ['Visits with an order', P.num(wonV), `${P.pct(wonV / Math.max(1, done.length))} of completed visits · ${P.inr(P.sum(done.filter((i) => lo(i)), (i) => lo(i).amount))}`]]);
      cols = [when, cust, obj,
        { k: 'dur', l: 'Plan & duration', v: (i) => i.dur, r: (i) => `${i.beat ? 'Planned' : '<span class="muted" title="Not in today’s AI plan · an after-beat suggestion or a customer request">Outside plan</span>'}<div class="muted small">${i.dur} min${i.dur < 5 ? ' ' + P.badge('Short', 'warn', true) : ''}</div>` }, out, ordC, fuC, go];
    } else {
      const ans = rows.filter((i) => i.outcome !== 'No answer'); const una = rows.length - ans.length; const avg = ans.length ? P.sum(ans, 'dur') / ans.length : 0; const won = rows.filter((i) => lo(i)).length;
      const outR = rows.filter((i) => dirOf(i) === 'Outbound'), inR = rows.filter((i) => dirOf(i) !== 'Outbound');
      const cn = (xs) => xs.filter((i) => i.outcome !== 'No answer').length; const cr = rows.length ? ans.length / rows.length : null;
      // 23 Nov: planned vs made comes from today's AI call plan (plans exist for today only), so it shows when the period includes today
      const pl = spDW() === 'today' ? spCallPlan(s, x) : null; /* 21 Dec: the plan is today's only, so a longer period shows the calls logged */ const plM = pl ? pl.filter((c) => !c.extra && c.done).length : 0, plN = pl ? pl.filter((c) => !c.extra).length : 0, unpl = pl ? pl.filter((c) => c.extra).length : 0;
      fd = kpis([['Calls made', pl && plN ? `${P.num(plM)}<small> / ${P.num(plN)}</small>` : P.num(rows.length), pl && plN ? `planned today${unpl ? ` · ${unpl} unplanned` : ''}` : `${P.num(rows.length)} logged in this period`, pl && plN && plM / plN < 0.5 ? 'warn' : '', pl && plN ? `Planned calls made today out of today’s AI call plan${unpl ? `; ${unpl} more calls were outside the plan` : ''}. Plans are kept for today only. ${rows.length} calls logged in the selected period.` : 'All calls logged in the selected period.'],
        ['Connect rate', cr == null ? '—' : P.pct(cr), rows.length ? `${P.num(ans.length)} of ${P.num(rows.length)} connected` : 'No calls attempted', cr != null && cr < 0.6 ? 'neg' : cr != null && cr < 0.75 ? 'warn' : '', `Connected calls ÷ calls attempted (outgoing and incoming), selected period${una ? ` · ${una} unanswered, retry needed` : ''}.`],
        ['Outgoing vs incoming', `${P.num(outR.length)}<small> / ${P.num(inR.length)}</small>`, `connected ${P.num(cn(outR))} / ${P.num(cn(inR))}`, '', `Outgoing ${outR.length} (${cn(outR)} connected) · incoming ${inR.length} (${cn(inR)} connected), selected period.`],
        ['Avg. call time', ans.length ? avg.toFixed(1) + ' min' : '—', `across ${P.num(ans.length)} connected call${ans.length === 1 ? '' : 's'}`],
        ['Orders from calls', P.num(won), `${P.pct(won / Math.max(1, ans.length))} of connected calls · ${P.inr(P.sum(rows.filter((i) => lo(i)), (i) => lo(i).amount))}`, won ? 'pos' : '']]);
      // Customer · Objective · Direction & duration · Outcome, then the rest as before
      cols = [when, cust, obj,
        { k: 'dir', l: 'Direction & duration', v: (i) => dirOf(i), r: (i) => `${sm('phone')} ${esc(dirOf(i))}<div class="muted small">${i.outcome === 'No answer' ? 'Not connected' : i.dur + ' min'}</div>` }, out, ordC, fuC, go];
    }
    const noun = V ? 'visits' : 'calls';
    let ins;
    if (V) { const done = rows.filter((i) => i.outcome !== 'Shop closed' && i.outcome !== 'In progress'); const noOrd = done.filter((i) => !lo(i)); const sh = done.filter((i) => i.dur < 5).length; const fuV = rows.filter((i) => (i.outcome === 'Follow-up' || i.outcome === 'Interested') && i.m.followUp && /Overdue/.test(i.m.followUp.due)).length;
      ins = !rows.length ? '' : `${aB(noOrd.length, noOrd.length / Math.max(1, done.length) > 0.6 ? 'neg' : '')} of ${done.length} completed visits didn’t produce an order${sh ? `; ${aB(sh)} lasted under 5 min` : ''}${fuV ? `; ${aB(fuV, 'neg')} promised follow-up${fuV === 1 ? ' is' : 's are'} now overdue` : ''}. Sort by <b>Outcome</b> or <b>Follow-up</b> to review them.`; }
    else { const una = rows.filter((i) => i.outcome === 'No answer').length; const cm = rows.filter((i) => (i.outcome === 'Follow-up' || i.outcome === 'Interested')); const cmO = cm.filter((i) => i.m.followUp && /Overdue/.test(i.m.followUp.due)).length; const won = rows.filter((i) => lo(i)).length;
      ins = !rows.length ? '' : cmO ? `${aB(cmO, 'neg')} customer commitment${cmO === 1 ? '' : 's'} from recent calls ${cmO === 1 ? 'is' : 'are'} overdue${una ? `, and ${aB(una)} call${una === 1 ? ' went' : 's went'} unanswered` : ''}. Check the <b>Follow-up</b> column.` : `${aB(won)} of ${rows.length} calls led to an order${una ? `; ${aB(una, una >= 3 ? 'neg' : '')} went unanswered and need a retry` : ''}${cm.length ? `; ${aB(cm.length)} ended with a follow-up promise` : ''}.`; }
    const nV = x.ints.filter((i) => dwOK(i.day) && i.type === 'visit').length, nC = x.ints.filter((i) => dwOK(i.day) && i.type === 'call').length;
    const sw = `<div class="seg sp-vcs" role="tablist" aria-label="Visits or calls"><button role="tab" class="${V ? 'on' : ''}" aria-selected="${V}" data-act="spVcm" data-v="visit">Visits <b>${nV}</b></button><button role="tab" class="${V ? '' : 'on'}" aria-selected="${!V}" data-act="spVcm" data-v="call">Calls <b>${nC}</b></button></div>`;
    return `<section class="card"><div class="ch"><div class="sp-vch"><h3>Visits &amp; calls</h3></div><div class="acts">${dwPills()}${sw}</div></div>${fd}${ins ? aiStrip(ins) : ''}
      ${P.table({ id: 'sp2' + noun + '-' + s.id, rows, noun, pageSize: 5, noCols: true, export: false, search: (i) => i.m.name + ' ' + i.id, ph: 'Search customer or ID', sort: { k: 'when', d: 1 }, rowGo: (i) => P.L.int(i.id), cols,
        empty: { t: `No ${noun} in this period`, s: 'Try a longer date range.' } })}</section>`;
  }
  P.C.spVcf = (v) => { P.S.tm.spVcf = v; };

  P.A.spTr = (d) => { P.S.tm.spTr = d.v; };

  /* ---------- Today's beat ---------- */
  function sp2Beat(s, R, x) {
    const b = D.beats[s.id]; const view = R.q.sub === 'calls' ? 'calls' : 'visits'; const st = D.storeById[s.store];
    const vs = b.visits; const done = vs.filter((v) => v.status === 'done').length, pend = vs.filter((v) => v.status === 'planned' || v.status === 'inprogress').length, sk = vs.filter((v) => v.status === 'skipped' || v.status === 'missed').length;
    const extra = x.ints.filter((i) => i.day === 0 && i.type === 'visit' && !i.beat);
    const pstat = b.status === 'draft' ? 'Draft' : done + sk === vs.length && vs.length ? 'Completed' : done || vs.some((v) => v.status === 'inprogress') ? 'In progress' : b.status === 'changes' || b.dirty ? 'Changes not published' : 'Published';
    const src = b.version > 1 ? 'AI-updated' : 'AI plan'; // beat plans are AI-owned
    const calls = spCallPlan(s, x);
    const hp = vs.filter((v) => v.prio === 'High').length;
    const sum = `<div class="sp2-bs"><div><span>Dark store</span><b>${esc(st ? st.short : P.storeName(s.store))}</b></div><div><span>Plan</span><b>${esc(b.date)} · ${esc(pstat)}</b><i>${esc(src)} · v${b.version}${b.ack ? ' · acknowledged' : ' · not acknowledged'}</i></div><div><span>Visits</span><b>${vs.length}</b><i>${done} done · ${pend} pending · ${sk} skipped/missed${extra.length ? ` · ${extra.length} additional` : ''}</i></div><div><span>Calls</span><b>${calls.length}</b><i>${calls.filter((c) => c.st === 'Completed').length} completed</i></div><div><span>High priority</span><b>${hp}</b><i>${vs.filter((v) => v.prio === 'High' && v.status === 'done').length} done</i></div><div><span>Route coverage</span><b>${vs.length} stop${vs.length === 1 ? '' : 's'}</b><i>~${spRouteKm(s).toFixed(1)} km planned</i></div></div>`;
    // why this plan: grouped signals from the actual stops
    const byT = P.groupBy(vs, (v) => v.type);
    const WHY = { repeat: (n, a) => `${n} regular customer${n === 1 ? '' : 's'} due a repeat order${a ? ' in ' + a : ''}`, first_order: (n) => `${n} onboarded customer${n === 1 ? '' : 's'} awaiting a first order`, reactivation: (n) => `${n} dormant customer${n === 1 ? '' : 's'} with reactivation potential`, partnr_switch: (n) => `${n} Partnr brand switch opportunit${n === 1 ? 'y' : 'ies'} (other oil brand today)`, add_line: (n) => `${n} add-on product opportunit${n === 1 ? 'y' : 'ies'}`, intro: (n) => `${n} introduction visit${n === 1 ? '' : 's'} (transferred customers)` };
    const why = Object.entries(byT).sort((a, c) => c[1].length - a[1].length).map(([k, xs]) => { const a = Object.entries(P.groupBy(xs, (v) => D.mechById[v.mech].area)).sort((p, q) => q[1].length - p[1].length)[0]; return `<li><b>${(WHY[k] || ((n) => `${n} ${VT2[k] || k} visit${n === 1 ? '' : 's'}`))(xs.length, '')}</b><span>${esc(xs[0].why)}</span></li>`; }).join('');
    const ed = false; // beat plans are AI-owned (12 Nov): no manual editing
    const head = `<div class="ds-sh"><div class="row gap8"><h3>Today’s plan</h3></div><span class="sp"></span>${P.pills([['visits', `Visits · ${vs.length}`], ['calls', `Calls · ${calls.length}`]], view, (id) => `data-act="go" data-href="${R.hb ? R.hb(id === 'visits' ? null : id) : spHref(s, 'beat', { sub: id === 'visits' ? null : id })}"`)}
      ${b.dirty ? `<span class="badge warn">Unpublished changes</span><button class="btn sm primary" data-act="spPub" data-se="${s.id}">${P.ic('send')}Review & publish</button>` : ''}
      ${R.hb ? '' : `<a class="btn sm ghost" href="${P.L.beat(s.id)}">Beat Plans ${P.ic('out')}</a>`}</div>`;
    const map = spRouteSvg(s, { h: 230, ar: 1.75, sel: P.S.tm.spSel });
    const top = `<div class="sp2-g3"><section class="card"><div class="ds-sh"><h3>Beat summary</h3><span class="muted small">${esc(P.storeName(s.store))}</span></div>${sum}</section><section class="card sp2-map-s"><div class="ds-sh"><h3>Route preview</h3><span class="muted small">Schematic positions</span></div>${map}</section></div>
      <section class="card ts7-rec sp2-why"><div class="ds-ih"><h3>How this beat plan was built</h3><span class="muted">Signals behind today’s ${vs.length} stops</span></div><ul>${why || '<li>No visits planned today.</li>'}</ul></section>`;
    if (view === 'calls') return `${top}<section class="card">${head}${spCallsPlanTable(s, calls)}</section>`;
    const loc = spLoc(s);
    const stops = vs.length ? `<ol class="sp2-stops">${vs.map((v, i) => { const m = D.mechById[v.mech]; const it = v.interaction ? D.intById[v.interaction] : x.ints.find((q) => q.beat === v.id); const o = it && it.order && D.orderById ? D.orderById[it.order] : null; const lock = v.status !== 'planned';
        const sec = v.type !== 'partnr_switch' && (m.partnrShare || 0) < 0.15 && m.orders90 > 0 ? 'Pitch Partnr 20W40' : v.type === 'repeat' ? 'Check pending follow-up' : '';
        return `<li class="sp2-stop ${v.status} ${P.S.tm.spSel === v.id ? 'on' : ''}" data-act="spSel" data-id="${v.id}">
          <div class="n"><b>${i + 1}</b><i>of ${vs.length}</i></div>
          <div class="m"><div class="t"><a href="${P.L.mech(m.id)}" data-stop="1"><b>${esc(m.name)}</b></a>${m.owner ? `<span class="muted">· ${esc(m.owner)}</span>` : ''}${v.prio === 'High' ? P.badge('High priority', 'crit', true) : ''}${P.badge(VST[v.status][0], VST[v.status][1], true)}</div>
            <div class="o"><b>${esc(VT2[v.type] || v.type)}</b> · ${esc(v.objective)}${sec ? ` <span class="muted">+ ${esc(sec)}</span>` : ''}</div>
            <div class="w">${sm('sparkle')} ${esc(v.why)}</div>
            <div class="f"><span>${esc(locOf(m) || '')}</span><span>${v.time}</span><span>Last order ${m.lastOrderDays == null ? 'never' : m.lastOrderDays === 0 ? 'today' : m.lastOrderDays + ' d ago'}</span><span>~${km(loc, m.pos).toFixed(1)} km away</span>${v.goal || v.expected ? `<span>Order goal ${P.inr(v.goal || v.expected)}</span>` : ''}${v.type === 'partnr_switch' ? `<span>Partnr share ${P.pct(m.partnrShare || 0)} → 30%</span>` : ''}${m.oppValue && m.oppValue !== (v.goal || v.expected) ? `<span>Opportunity ~${P.inr(m.oppValue)}</span>` : ''}</div>
            ${it ? `<div class="r">${sm('check')} Actual: ${esc(it.outcome)} · ${it.time} · ${it.dur} min${o ? ` · order ${P.inr(o.amount)}` : ''} <a href="${P.L.int(it.id)}" data-stop="1">Record</a></div>` : ''}</div>
          </li>`; }).join('')}</ol>` : P.empty('No visits planned today', 'The AI plan has no visits for today.', 'route');
    return `${top}<section class="card">${head}${stops}</section>`;
  }
  P.A.spEd = (d) => { P.S.tm.spEd = P.S.tm.spEd === d.se ? null : d.se; };
  P.A.spSel = (d) => { P.S.tm.spSel = P.S.tm.spSel === d.id ? null : d.id; };
  P.A.spAdd = (d) => { const s = D.seById[d.se]; const m = D.mechById[d.m]; if (!s || !m) return; if (!m.se) { m.se = s.id; m.openPool = false; s.mechs.push(m.id); (m.ownership = m.ownership || []).push({ from: 'Open pool', to: s.name, date: '10 Nov', reason: 'Added to beat plan by Manager' }); } const nv = P.addBeatVisit ? P.addBeatVisit(s.id, m.id, 'Added by Manager (nearby add-on)') : null; if (!nv) { P.toast('Already in today’s plan'); return; } nv.source = 'Manager'; D.beats[s.id].dirty = true; P.toast(esc(m.name) + ' added · publish to notify ' + esc(s.name.split(' ')[0])); };
  P.A.spPub = (d) => { P.S.modal = { n: 'spPub', se: d.se }; };
  P.modals.spPub = (m) => { const s = D.seById[m.se]; const b = D.beats[s.id]; const h = b.history.slice().reverse().filter((x) => x.by === D.manager.name && x.note !== 'Published').slice(0, 8);
    return { title: 'Review changes before publishing', sub: `${esc(s.name)} · today’s plan · v${b.version}`, body: `<div class="form"><div class="sec-t">Changes</div>${h.length ? `<div class="list">${h.map((x) => `<div class="li"><div class="lm"><div class="lt">${esc(x.note)}</div><div class="ls">${esc(x.at)} · ${esc(x.by)}</div></div></div>`).join('')}</div>` : '<div class="note">No recorded changes.</div>'}
      <div class="note">${b.visits.some((v) => v.status !== 'planned') ? 'The plan is in progress: completed stops are unchanged and ' + esc(s.name.split(' ')[0]) + ' will be notified of the update in the app.' : esc(s.name.split(' ')[0]) + ' will be asked to acknowledge the updated plan.'}</div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="spPubGo" data-se="${s.id}">${P.ic('send')}Publish & notify</button>` }; };
  P.A.spPubGo = (d) => { P.S.modal = null; if (P.A.btPublish) P.A.btPublish({ se: d.se }); if (P.A.btNotify) P.A.btNotify({ se: d.se }); P.S.tm.spEd = null; };
  const spRouteKm = (s) => { const st = D.storeById[s.store]; let p = st, k = 0; D.beats[s.id].visits.forEach((v) => { const q = D.mechById[v.mech].pos; k += km(p, q); p = q; }); return k; };
  function spCallPlan(s, x) {
    const calls0 = x.ints.filter((i) => i.day === 0 && i.type === 'call'); const inBeat = new Set(D.beats[s.id].visits.map((v) => v.mech));
    const cand = x.myMechs.filter((m) => !inBeat.has(m.id) && (m.followUp || reorderDue(m) || m.opp === 'reactivation')).sort((a, c) => (c.followUp ? 1 : 0) - (a.followUp ? 1 : 0) || c.oppValue - a.oppValue).slice(0, 8);
    const rmC = new Set(D.beats[s.id].callRm || []); // calls removed by a published Manager edit (completed calls always stay)
    const xc = (D.beats[s.id].xcalls || []).map((c) => ({ m: D.mechById[c.mech], t: c.t, obj: c.obj, st: 'Pending', done: null, last: null, fu: false, mgr: 1 }));
    return xc.concat(cand.filter((m) => !(D.beats[s.id].xcalls || []).some((c) => c.mech === m.id) && !(rmC.has(m.id) && !calls0.some((c) => c.mech === m.id))).map((m, i) => { const done = calls0.find((c) => c.mech === m.id); const t = 10 * 60 + 15 + i * 25; const obj = m.followUp ? 'Close follow-up: ' + m.followUp.note : reorderDue(m) ? 'Take repeat order' : 'Win back with offer';
      const st = done ? (done.outcome === 'No answer' ? 'Unanswered' : 'Completed') : t < D.nowMin - 30 ? (hsh(m.id + 'rs') < 0.3 ? 'Rescheduled' : 'Pending') : 'Pending';
      const last = x.ints.filter((q) => q.mech === m.id && q !== done).sort((a, c) => a.day - c.day)[0];
      return { m, t: fmtMin(t), obj, st, done, last, fu: done ? done.outcome === 'Follow-up' || done.outcome === 'Interested' : !!m.followUp }; })).concat(calls0.filter((c) => !cand.some((m) => m.id === c.mech)).map((c) => ({ m: D.mechById[c.mech], t: c.time, obj: 'Unplanned call', st: c.outcome === 'No answer' ? 'Unanswered' : 'Completed', done: c, last: null, fu: c.outcome === 'Follow-up', extra: 1 })));
  }
  function spCallsPlanTable(s, calls) {
    if (!calls.length) return P.empty('No calls planned today', 'Calls appear here when customers need a follow-up, reorder or win-back call.', 'phone');
    const tone = { Completed: 'pos', Unanswered: 'warn', Rescheduled: 'info', Pending: '' };
    return `<div class="tbl-wrap"><div class="tscroll"><table class="t"><thead><tr><th>Due</th><th>Customer</th><th>Contact</th><th>Objective</th><th>Last contact</th><th>Status</th><th>Outcome</th><th>Follow-up</th></tr></thead><tbody>${calls.map((c) => `<tr><td class="num">${c.t}</td><td>${P.mechA(c.m)}<div class="muted small">${esc(locOf(c.m) || '')} · ${c.m.lastOrderDays == null ? 'never ordered' : 'last order ' + c.m.lastOrderDays + ' d ago'}</div></td><td class="small">${esc(c.m.phone || '—')}</td><td>${esc(c.obj)}${c.extra ? ' ' + P.badge('Unplanned', '', true) : ''}</td><td class="small">${c.last ? `${dayLabel(c.last.day)} · ${c.last.type}` : '—'}</td><td>${P.badge(c.st, tone[c.st], true)}</td><td>${c.done ? `<a href="${P.L.int(c.done.id)}">${esc(c.done.outcome)}</a>` : '<span class="faint">—</span>'}</td><td>${c.fu ? P.badge('Required', 'warn', true) : '<span class="faint">No</span>'}</td></tr>`).join('')}</tbody></table></div></div><div class="note">Planned calls come from customer follow-ups, repeat orders due and win-backs not covered by a visit today. Completed call history is under Calls.</div>`;
  }
  // schematic route: planned order (dashed), visit check-ins in time order (solid), last known location
  function spRouteSvg(s, o) {
    const st = D.storeById[s.store]; const vs = D.beats[s.id].visits; const its = intBySe(s.id).filter((i) => i.day === 0 && i.type === 'visit').sort((a, c) => toMinS(a.time) - toMinS(c.time));
    const pts = [st].concat(vs.map((v) => D.mechById[v.mech].pos)).concat(its.map((i) => D.mechById[i.mech].pos));
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y); let minx = Math.min(...xs) - 1, miny = Math.min(...ys) - 1, w = Math.max(5, Math.max(...xs) - minx + 1), h = Math.max(4, Math.max(...ys) - miny + 1); const ar = o.ar || 1.6; if (w / h < ar) { const nw = h * ar; minx -= (nw - w) / 2; w = nw; } else { const nh = w / ar; miny -= (nh - h) / 2; h = nh; }
    const P2 = (p) => `${(p.x - minx).toFixed(2)} ${(p.y - miny).toFixed(2)}`; const r = h / 80;
    const plan = 'M' + [st].concat(vs.map((v) => D.mechById[v.mech].pos)).map(P2).join(' L');
    const act = its.length ? 'M' + [st].concat(its.map((i) => D.mechById[i.mech].pos)).map(P2).join(' L') : '';
    const loc = spLoc(s); const col = { done: '#17895c', inprogress: '#4f86ef', planned: '#a3acc4', missed: '#c8423b', skipped: '#e8833a' };
    const extra = its.filter((i) => !i.beat);
    return `<svg class="sp2-svg" viewBox="0 0 ${w.toFixed(2)} ${h.toFixed(2)}" style="height:${o.h || 200}px" role="img" aria-label="Route map">
      <rect x="0" y="0" width="${w}" height="${h}" fill="#f3f6fb"/>
      <path d="${plan}" fill="none" stroke="#9aa6bf" stroke-width="${r * 0.55}" stroke-dasharray="${r * 1.6} ${r * 1.2}"/>
      ${act ? `<path d="${act}" fill="none" stroke="#163a7f" stroke-width="${r * 0.75}" opacity=".8"/>` : ''}
      <rect x="${(st.x - minx - r * 1.6).toFixed(2)}" y="${(st.y - miny - r * 1.6).toFixed(2)}" width="${r * 3.2}" height="${r * 3.2}" rx="${r * 0.6}" fill="#163a7f"><title>${esc(P.storeName(s.store))} (dark store)</title></rect>
      ${vs.map((v, i) => { const p = D.mechById[v.mech].pos; const sel = o.sel === v.id; return `<g class="click" data-act="spSel" data-id="${v.id}"><title>${i + 1}. ${esc(D.mechById[v.mech].name)} · ${VST[v.status][0]} · ${v.time}</title><circle cx="${(p.x - minx).toFixed(2)}" cy="${(p.y - miny).toFixed(2)}" r="${r * (sel ? 2.9 : 2.2)}" fill="${col[v.status]}" stroke="${sel ? '#14224a' : '#fff'}" stroke-width="${r * (sel ? 0.7 : 0.45)}"/>${o.num !== false ? `<text x="${(p.x - minx).toFixed(2)}" y="${(p.y - miny + r * 0.75).toFixed(2)}" text-anchor="middle" style="font:700 ${(r * 2.1).toFixed(2)}px Inter;fill:#fff;pointer-events:none">${i + 1}</text>` : ''}</g>`; }).join('')}
      ${extra.map((i) => { const p = D.mechById[i.mech].pos; return `<g><title>Unplanned stop · ${esc(D.mechById[i.mech].name)} · ${i.time}</title><rect x="${(p.x - minx - r * 1.3).toFixed(2)}" y="${(p.y - miny - r * 1.3).toFixed(2)}" width="${r * 2.6}" height="${r * 2.6}" transform="rotate(45 ${(p.x - minx).toFixed(2)} ${(p.y - miny).toFixed(2)})" fill="#7c5ce8"/></g>`; }).join('')}
      ${on(s) ? `<g><title>${esc(loc.l)}${loc.t ? ' · ' + loc.t : ''}</title><circle cx="${(loc.x - minx).toFixed(2)}" cy="${(loc.y - miny).toFixed(2)}" r="${r * 3.2}" fill="#4f86ef" opacity=".18"/><circle cx="${(loc.x - minx).toFixed(2)}" cy="${(loc.y - miny).toFixed(2)}" r="${r * 1.1}" fill="#4f86ef" stroke="#fff" stroke-width="${r * 0.4}"/></g>` : ''}
    </svg><div class="sp2-leg"><span><i class="pl"></i>Planned order</span><span><i class="ac"></i>Visit check-ins</span><span><i class="dot" style="background:#17895c"></i>Done</span><span><i class="dot" style="background:#a3acc4"></i>Pending</span><span><i class="dot" style="background:#c8423b"></i>Missed/skipped</span><span><i class="dia"></i>Unplanned</span>${on(s) ? '<span><i class="dot" style="background:#4f86ef"></i>Last known</span>' : ''}</div>`;
  }

  /* ---------- Journey & location ---------- */
  function sp2Journey(s, R, x) {
    const day = Math.max(0, Math.min(6, +(P.S.tm.spJd || 0)));
    const its = x.ints.filter((i) => i.day === day).sort((a, c) => toMinS(a.time) - toMinS(c.time));
    /* 23 Dec user: the 7 unlabelled day chips made no sense → one "Day" dropdown (Figma Chip, Type=Dropdown) */ const dayP = P.ddF('sp-jd-' + s.id, 'Day', [0, 1, 2, 3, 4, 5, 6].map((d) => [String(d), dayLabel(d)]), String(day), 'spJdC', { on: false, left: 1 });
    const ah = attHist(s)[day];
    const ev = [];
    if (ah.in) ev.push({ t: ah.in, k: 'att', l: 'Attendance punch-in', d: day === 0 ? (P.ATT[s.att.status] || [''])[0] : 'Recorded in the SE app' });
    its.forEach((i) => { const m = D.mechById[i.mech]; const o = i.order && D.orderById ? D.orderById[i.order] : null; const v = day === 0 && i.beat ? D.beats[s.id].visits.find((q) => q.id === i.beat) : null;
      ev.push({ t: i.time, k: i.type, id: v ? v.id : null, iid: i.id, l: i.type === 'visit' ? `Visit check-in · ${m.name}` : `${dirOf(i)} call · ${m.name}`, d: `${i.type === 'visit' ? `${i.dur} min · check-out ${fmtMin(toMinS(i.time) + i.dur)} · ` : i.outcome === 'No answer' ? '' : i.dur + ' min · '}${i.outcome}${i.type === 'visit' && !i.beat ? ' · unplanned' : ''}${i.gps ? ` · GPS ±${i.gps.acc} m${i.gps.inRadius ? '' : ' (outside shop radius)'}` : ''}` });
      if (o) ev.push({ t: fmtMin(toMinS(i.time) + Math.max(2, i.dur - 2)), k: 'order', l: `Order ${o.id} · ${P.inr(o.amount)}`, d: `Linked to the ${i.type} · ${o.source === 'Self-order' ? 'self-placed' : 'SE assisted'}`, href: P.L.order(o.id) }); });
    if (day === 0 && on(s)) ev.push({ t: fmtMin(D.nowMin - (s.act.gpsAgo || 0)), k: 'gps', l: 'Last GPS location update', d: s.act.gpsAgo == null ? 'No GPS received yet' : `${P.ago(s.act.gpsAgo)} · status ${(P.ACT[actK(s)] || ['unknown'])[0].toLowerCase()} · not proof of idleness or activity` });
    if (ah.out) ev.push({ t: ah.out, k: 'att', l: 'Attendance punch-out', d: 'Recorded in the SE app' });
    ev.sort((a, c) => toMinS(a.t) - toMinS(c.t));
    const ic = { att: 'clock', visit: 'pin', call: 'phone', order: 'cart', gps: 'activity' };
    const tl = ev.length ? `<ol class="sp2-tl">${ev.map((e) => `<li class="${e.k} ${e.id && P.S.tm.spSel === e.id ? 'on' : ''}" ${e.id ? `data-act="spSel" data-id="${e.id}"` : ''}><span class="t">${e.t}</span><span class="i">${sm(ic[e.k] || 'dot')}</span><div><b>${esc(e.l)}</b><i>${esc(e.d)}</i>${e.href ? ` <a href="${e.href}" data-stop="1">Open</a>` : e.iid ? ` <a href="${P.L.int(e.iid)}" data-stop="1">Record</a>` : ''}</div></li>`).join('')}</ol>` : P.empty('No activity recorded', ah.st === 'off' ? 'Weekly off.' : ah.st === 'leave' ? 'On leave.' : 'Nothing was logged on this day.', 'clock');
    const map = day === 0 ? spRouteSvg(s, { h: 440, ar: 1.75, sel: P.S.tm.spSel }) : `<div class="sp2-nomap">${P.ic('pin')}<b>${dayLabel(day)}: visit check-ins only</b><span>Planned routes are kept for today only, and no GPS trail is stored for earlier days in this prototype · so nothing is drawn rather than inventing movement. The timeline lists the recorded check-ins.</span></div>`;
    const loc = spLoc(s);
    /* 23 Dec user: last GPS is plain location data, not AI → a caption on the map with a pin icon */ const gps = day === 0 && on(s) && s.act.gpsAgo != null ? `<div class="sp2-gps">${P.ic('pin')}<span>Last GPS: ${esc(/^dark store/i.test(String(loc.l)) ? P.storeName(s.store).replace(/ \(.*\)/, '') + ' dark store' : String(loc.l).replace(/ \(.*\)/, ''))} · ${P.ago(s.act.gpsAgo)}</span></div>` : '';
    return `<div class="row wrap gap8 sp2-jh">${dayP}</div>
      <div class="sp2-j"><section class="card sp2-jm">${gps}${map}<div class="note">Map positions are schematic (sample data). Solid line joins actual visit check-ins in time order · it is not a GPS trail. Route playback is in Beat Plans when GPS history exists.</div></section>
      <section class="card sp2-jt"><div class="ds-sh"><h3>Timeline</h3><span class="muted small">${dayLabel(day)}</span></div>${tl}</section></div>`;
  }
  P.A.spJd = (d) => { P.S.tm.spJd = +d.v; P.S.tm.spSel = null; };
  P.C = P.C || {}; P.C.spJdC = (v) => { P.S.tm.spJd = +v; P.S.tm.spSel = null; };

  /* ---------- Visits / Calls (history from the same interaction records) ---------- */
  function sp2Visits(s, R, x) {
    const rows = x.ints.filter((i) => i.type === 'visit' && dwOK(i.day)).map((i) => Object.assign({}, i, { m: D.mechById[i.mech] }));
    const fu = (i) => (i.outcome === 'Follow-up' || i.outcome === 'Interested' ? (i.m.followUp ? i.m.followUp.due : 'Open') : '—');
    return `<section class="card"><div class="ds-sh"><div><h3>Visit history</h3><div class="sub">${rows.length} visits · select a row for details</div></div><span class="sp"></span>${dwPills()}</div>
      ${P.table({ id: 'sp2v-' + s.id, rows, noun: 'visits', noCols: true, export: false, search: (i) => i.m.name + ' ' + i.id, ph: 'Search customer or ID', sort: { k: 'when', d: 1 }, rowGo: (i) => P.L.int(i.id),
        cols: [{ k: 'when', l: 'Date & time', v: (i) => i.day * 1440 - toMinS(i.time), r: (i) => `${dayLabel(i.day)} · ${i.time}` }, { k: 'cust', l: 'Customer', v: (i) => i.m.name, r: (i) => `<b>${esc(i.m.name)}</b><div class="muted small">${esc(locOf(i.m) || '')}</div>` },
          { k: 'type', l: 'Visit type', v: (i) => spVisitType(i), r: (i) => esc(spVisitType(i)) }, { k: 'dur', l: 'Duration', num: 1, v: (i) => i.dur, r: (i) => `${i.dur} min${i.dur < 5 ? ' ' + P.badge('Short', 'warn', true) : ''}` },
          { k: 'st', l: 'Status', v: (i) => (i.beat ? 0 : 1), r: (i) => (i.beat ? P.badge('Planned · done', 'pos', true) : P.badge('Unplanned', '', true)) }, { k: 'out', l: 'Outcome', v: (i) => i.outcome, r: (i) => esc(i.outcome) },
          { k: 'ov', l: 'Order value', num: 1, v: (i) => (i.order && D.orderById[i.order] ? D.orderById[i.order].amount : 0), r: (i) => (i.order && D.orderById[i.order] ? P.inr(D.orderById[i.order].amount) : '<span class="faint">—</span>') },
          { k: 'fu', l: 'Follow-up', v: fu, r: (i) => { const f = fu(i); return f === '—' ? '<span class="faint">—</span>' : P.badge(f, /Overdue/.test(f) ? 'crit' : 'warn', true); } }, { k: 'go', l: '', nosort: 1, r: () => `<span class="muted small">Details ›</span>` }] })}</section>`;
  }
  const spVisitType = (i) => { if (i.beat) { const v = (D.beats[i.se] || { visits: [] }).visits.find((q) => q.id === i.beat); if (v) return VT2[v.type] || v.type; } const m = D.mechById[i.mech]; return m.opp ? (VT2[m.opp] || D.oppLabels[m.opp] || 'Relationship / service') : 'Relationship / service'; };
  function sp2Calls(s, R, x) {
    const cf = P.S.tm.spCf || 'all';
    const base = x.ints.filter((i) => i.type === 'call' && dwOK(i.day)).map((i) => Object.assign({}, i, { m: D.mechById[i.mech] }));
    const F = { all: () => true, conn: (i) => i.outcome !== 'No answer', miss: (i) => i.outcome === 'No answer', conv: (i) => i.outcome === 'Order placed', fu: (i) => i.outcome === 'Follow-up' || i.outcome === 'Interested' };
    const rows = base.filter(F[cf] || F.all);
    const fp = P.pills([['all', `All ${base.length}`], ['conn', `Connected ${base.filter(F.conn).length}`], ['miss', `Unanswered ${base.filter(F.miss).length}`], ['conv', `Converted ${base.filter(F.conv).length}`], ['fu', `Follow-up required ${base.filter(F.fu).length}`]], cf, (id) => `data-act="spCf" data-v="${id}"`);
    return `<section class="card"><div class="ds-sh"><div><h3>Call history</h3><div class="sub">A connected call isn’t automatically a successful one · see Outcome</div></div><span class="sp"></span>${dwPills()}</div><div class="sp2-fr">${fp}</div>
      ${P.table({ id: 'sp2c-' + s.id, rows, noun: 'calls', noCols: true, export: false, search: (i) => i.m.name + ' ' + i.id, ph: 'Search customer or ID', sort: { k: 'when', d: 1 }, rowGo: (i) => P.L.int(i.id),
        cols: [{ k: 'when', l: 'Date & time', v: (i) => i.day * 1440 - toMinS(i.time), r: (i) => `${dayLabel(i.day)} · ${i.time}` }, { k: 'cust', l: 'Customer', v: (i) => i.m.name, r: (i) => `<b>${esc(i.m.name)}</b><div class="muted small">${esc(i.m.phone || '')}</div>` },
          { k: 'obj', l: 'Objective', v: (i) => spVisitType(i), r: (i) => esc(spVisitType(i)) }, { k: 'dir', l: 'Direction', v: dirOf, r: (i) => esc(dirOf(i)) }, { k: 'dur', l: 'Duration', num: 1, v: (i) => i.dur, r: (i) => (i.outcome === 'No answer' ? '<span class="faint">—</span>' : i.dur + ' min') },
          { k: 'conn', l: 'Connection', v: (i) => (i.outcome === 'No answer' ? 1 : 0), r: (i) => (i.outcome === 'No answer' ? P.badge('Unanswered', 'warn', true) : P.badge('Connected', 'pos', true)) }, { k: 'out', l: 'Outcome', v: (i) => i.outcome, r: (i) => esc(i.outcome) },
          { k: 'fu', l: 'Follow-up', v: (i) => F.fu(i) ? 1 : 0, r: (i) => (F.fu(i) ? P.badge('Required', 'warn', true) : '<span class="faint">—</span>') }, { k: 'go', l: '', nosort: 1, r: () => `<span class="muted small">Details ›</span>` }] })}</section>`;
  }
  P.A.spCf = (d) => { P.S.tm.spCf = d.v; };
  // one detail drawer for a visit or call record
  P.css(`.sp2-ais{margin-top:10px;padding:10px 12px;border-radius:10px;border:1px solid #e6dcfb;background:var(--ai-fill,#f7f3ff);display:flex;flex-direction:column;gap:5px;font-size:12.5px;color:#14224a}.sp2-ais>b{display:flex;align-items:center;gap:5px;font-size:12px;color:#4b2aa8}.sp2-ais p{margin:0;line-height:1.5}.sp2-ais>span{color:#5b6478}.sp2-trp{margin-top:4px;padding-top:6px;border-top:1px solid #e6dcfb;display:flex;flex-direction:column;gap:3px}.sp2-trp i{font-style:normal;color:#8a93a8;margin-right:6px;font-variant-numeric:tabular-nums}.sp2-trp a{font-weight:600;color:#163a7f;text-decoration:none}`);

  /* ---------- Orders ---------- */
  function sp2Orders(s, R, x) {
    const cmp = new Set(D.complaints.filter((c) => c.se === s.id).map((c) => c.order));
    const lk = {}; x.ints.forEach((i) => { if (i.order) lk[i.order] = i; });
    // shared attribution (core.js P.orderInfl): placed by the SE, or within attr_visit_h of a visit / attr_call_h of a call; the rest is organic
    const infl = (o) => { const k2 = P.orderInfl ? P.orderInfl(o) : (o.source === 'Assisted' ? 'assisted' : 'organic'); if (k2 === 'assisted') return 'SE-influenced · placed by SE'; if (k2 === 'organic') return 'Organic'; const i = lk[o.id]; return 'SE-influenced · ' + (i ? (i.type === 'visit' ? 'after a visit' : 'after a call') : 'after a visit or call'); }; void lk;
    // placement (who placed it) is separate from influence (this SE's calls / visits inside the attribution window); a customer-placed order can still be SE-influenced
    const atM = (d, t) => (d || 0) * 1440 - toMinS(t); const vh = (+P.cfg('attr_visit_h') || 24) * 60, ch = (+P.cfg('attr_call_h') || 3) * 60;
    const inflBy = (o) => { const t = atM(o.daysAgo, o.time); const ty = new Set(x.ints.filter((i) => i.mech === o.mech).filter((i) => { const g = atM(i.day, i.time) - t; return g >= 0 && g <= (i.type === 'call' ? ch : vh); }).map((i) => i.type)); if (o.via && D.intById[o.via]) ty.add(D.intById[o.via].type);
      return ty.has('call') && ty.has('visit') ? 'Call and visit' : ty.has('visit') ? 'Visit' : ty.has('call') ? 'Call' : 'None recorded'; };
    const rows = x.orders.filter((o) => dwOK(o.daysAgo) && !o.kam);
    const tone = (st) => (/Cancel|Return|Not delivered/.test(st) ? 'crit' : /Deliver/.test(st) ? 'pos' : 'info');
    const ok = x.orders.filter((o) => !o.kam && o.status !== 'Cancelled'); const tw = ok.filter((o) => o.daysAgo < 7), lw = ok.filter((o) => o.daysAgo >= 7 && o.daysAgo < 14);
    const sh = (xs) => { const g = P.sum(xs, 'amount'); return g ? P.sum(xs, (o) => o.partnr || 0) / g : 0; }; const rep7 = (xs) => xs.filter((o) => { const m = D.mechById[o.mech]; return m && m.orders90 >= 2; }).length;
    const cmpN = rows.filter((o) => cmp.has(o.id)).length; const dO = lw.length ? (tw.length - lw.length) / lw.length : 0; const dS = (sh(tw) - sh(lw)) * 100;
    const ins = cmpN >= 2 ? `${aB(cmpN, 'neg')} recent orders have open complaints · see the <b>Return / complaint</b> column before the next visit.`
      : lw.length >= 4 && dO <= -0.2 ? `Repeat-order frequency fell: ${aB(rep7(tw), 'neg')} repeat orders in the last 7 days vs ${rep7(lw)} the week before.`
      : lw.length >= 4 && dS <= -3 ? `Partnr share of order value dropped to ${aB(P.pct(sh(tw)), 'neg')} from ${P.pct(sh(lw))} the week before.`
      : `${aB(tw.length)} orders in the last 7 days vs ${lw.length} the week before; Partnr is ${aB(P.pct(sh(tw)))} of order value${cmpN ? `; ${aB(cmpN)} open complaint` : ''}.`;
    return `<section class="card"><div class="ds-sh"><div><h3>Orders</h3><div class="sub">${rows.length} orders · ${P.inr(P.sum(rows.filter((o) => o.status !== 'Cancelled'), 'amount'))} · all orders count to target; <b>Placed by</b> and <b>Influenced by</b> are shown separately</div></div><span class="sp"></span>${inflBar(Object.assign({ n: 0, assisted: 0, influenced: 0, organic: 0 }, rows.filter((o) => o.status !== 'Cancelled').reduce((a, o) => { const k2 = P.orderInfl ? P.orderInfl(o) : 'organic'; a[k2]++; a.n++; if (k2 !== 'organic') a.inf = (a.inf || 0) + 1; return a; }, { n: 0, assisted: 0, influenced: 0, organic: 0, inf: 0 })), { cls: 'hd' })}${dwPills()}</div>${aiStrip(ins)}
      ${P.table({ id: 'sp2o-' + s.id, rows, noun: 'orders', pageSize: 5, noCols: true, export: false, search: (o) => o.id + ' ' + (D.mechById[o.mech] || {}).name, ph: 'Search order or customer', sort: { k: 'dt', d: 1 }, rowGo: (o) => P.L.order(o.id),
        cols: [{ k: 'id', l: 'Order', r: (o) => `<b class="mono">${o.id}</b>` }, { k: 'c', l: 'Customer', v: (o) => (D.mechById[o.mech] || {}).name, r: (o) => esc((D.mechById[o.mech] || {}).name || '—') }, { k: 'dt', l: 'Date', v: (o) => o.daysAgo * 1440 - toMinS(o.time), r: (o) => `${dayLabel(o.daysAgo)} · ${o.time}` },
          { k: 'amt', l: 'Retail GMV', num: 1, v: (o) => o.amount, r: (o) => `<b>${P.inr(o.amount)}</b>` }, { k: 'pt', l: 'Partnr GMV', num: 1, v: (o) => o.partnr, r: (o) => (o.partnr ? P.inr(o.partnr) : '<span class="faint">—</span>') },
          { k: 'by', l: 'Placed by', v: (o) => o.source, r: (o) => (o.source === 'Assisted' ? 'SE' : 'Customer') }, { k: 'inf', l: 'Influenced by', v: inflBy, r: (o) => { const v = inflBy(o); return v === 'None recorded' ? `<span class="faint" title="No call or visit by this SE inside the attribution window (${P.cfg('attr_call_h')} h after a call, ${P.cfg('attr_visit_h')} h after a visit). Influence off the app isn’t recorded.">${v}</span>` : esc(v); }, tip: 'This SE’s calls or visits to the customer inside the attribution window before the order' },
          { k: 'st', l: 'Status', v: (o) => o.status, r: (o) => P.badge(o.status, tone(o.status), true) }, { k: 'rc', l: 'Return / complaint', v: (o) => (cmp.has(o.id) || /Return/.test(o.status) ? 1 : 0), r: (o) => (cmp.has(o.id) ? P.badge('Complaint', 'crit', true) : /Return/.test(o.status) ? P.badge('Return', 'warn', true) : '<span class="faint">—</span>') }] })}</section>`;
  }

  /* ---------- Nudges & messages ---------- */
  const NSTEPS = ['Sent', 'Delivered', 'Read', 'Acknowledged', 'Completed'];
  function sp2Nudges(s, R, x) {
    const rows = D.nudges.filter((n) => n.se === s.id).map((n) => Object.assign({ day: Math.floor(n.sentAgo / 1440) }, n)).filter((n) => dwOK(n.day));
    const pri = (n) => (n.pri === 'High' ? ['Critical', 'crit'] : n.pri === 'Medium' ? ['Warning', 'warn'] : ['Information', 'info']);
    return `<section class="card"><div class="ds-sh"><div><h3>Nudges &amp; messages</h3><div class="sub">System rules and Manager messages sent to ${esc(s.name.split(' ')[0])} · lifecycle shows only stages the app records</div></div><span class="sp"></span>${dwPills()}<button class="btn sm" data-act="nudge" data-se="${s.id}">${P.ic('send')}Send nudge</button></div>
      ${P.table({ id: 'sp2n-' + s.id, rows, noun: 'nudges', noCols: true, export: false, search: (n) => n.text, ph: 'Search messages', sort: { k: 'sent', d: 1 }, rowAct: { act: 'drawer', args: (n) => ({ n: 'spNudge', id: n.id }) }, empty: { t: 'No nudges in this period', s: 'Try a longer date range.' },
        cols: [{ k: 'sent', l: 'Sent', v: (n) => -n.sentAgo, r: (n) => `${dayLabel(n.day)} · ${P.ago(n.sentAgo)}` }, { k: 'txt', l: 'Message', v: (n) => n.text, r: (n) => `<span class="sp2-nt">${esc(n.text)}</span>` },
          { k: 'src', l: 'Source', v: (n) => n.source, r: (n) => (n.source === 'System' || n.source === 'AI' ? 'System' : 'Manager') }, { k: 'pri', l: 'Priority', v: (n) => n.pri, r: (n) => P.badge(pri(n)[0], pri(n)[1], true) },
          { k: 'trg', l: 'Trigger', nosort: 1, r: (n) => { const r = n.rule && (D.nudgeRules || []).find((q) => q.id === n.rule); return esc(r ? r.trigger : n.source === 'AI' ? 'AI recommendation' : 'Manager message'); } },
          { k: 'del', l: 'Delivery', v: (n) => NSTEPS.indexOf(n.status), r: (n) => (NSTEPS.indexOf(n.status) >= 1 ? P.badge('Delivered', 'pos', true) : P.badge('Sent', '', true)) },
          { k: 'rd', l: 'Read / ack.', v: (n) => NSTEPS.indexOf(n.status), r: (n) => { const i = NSTEPS.indexOf(n.status); return i >= 3 ? P.badge('Acknowledged', 'pos', true) : i === 2 ? P.badge('Read', 'info', true) : ignored(n) ? P.badge('No response', 'warn', true) : '<span class="faint">Not yet</span>'; } },
          { k: 'act', l: 'Action', v: (n) => (n.status === 'Completed' ? 1 : 0), r: (n) => (n.status === 'Completed' ? `<span class="pos">${esc(n.outcome || 'Done')}</span>` : '<span class="faint">Pending</span>') }] })}
      <div class="note">Automated follow-up: when a nudge stays unread past its window, the system re-sends it once and then flags it to you · shown in each nudge’s history.</div></section>`;
  }
  P.drawers.spNudge = (m) => {
    const n = D.nudges.find((q) => q.id === m.id); if (!n) return { title: 'Nudge not found', body: '' }; const i = NSTEPS.indexOf(n.status); const r = n.rule && (D.nudgeRules || []).find((q) => q.id === n.rule);
    const tAt = (k) => P.ago(Math.max(0, n.sentAgo - k * 7));
    const stages = [['Triggered', r ? r.trigger : n.source === 'AI' ? 'AI recommendation' : 'Written by ' + n.by, true]].concat(NSTEPS.map((st, k) => [st === 'Completed' ? 'Action taken' : st, k <= i ? tAt(k) : 'Not recorded', k <= i]));
    const ig = ignored(n);
    return { title: esc(n.text), sub: `${esc(n.id)} · ${esc(n.source === 'System' || n.source === 'AI' ? 'System' : 'Manager')} · ${esc(n.by)}`,
      body: `<ol class="sp2-life">${stages.map(([l, d, ok]) => `<li class="${ok ? 'ok' : ''}"><b>${esc(l)}</b><span>${esc(d)}</span></li>`).join('')}</ol>
        <div class="sp2-dr"><section><h4>Details</h4><div class="kv2r"><span>Expected action</span><b>${esc(/acknowledge/i.test(n.text) ? 'Acknowledge the plan' : /call/i.test(n.text) ? 'Call back' : 'Act on the message in the field')}</b></div><div class="kv2r"><span>SE response</span><b>${esc(n.outcome || (i >= 3 ? 'Acknowledged' : i === 2 ? 'Read, no response yet' : 'None recorded'))}</b></div>${r ? `<div class="kv2r"><span>Rule</span><b>${esc(r.name)}</b></div>` : ''}${ig ? `<div class="kv2r"><span>Escalation</span><b>Re-sent once; still no response after ${P.ago(n.sentAgo)} · flagged to you</b></div>` : ''}</section></div>`,
      foot: `<span class="sp"></span>${P.btn('Send follow-up', { act: 'nudge', args: { se: n.se }, cls: 'sm', icon: 'send' })}` };
  };

  /* 21 Dec user: "add if that day was a fair work day or not". A fair workday = the orders a day set in Settings (8). The month's count of fair
     days is the one Incentives already uses (P.fair); which days they were is a sample until the client sends daily figures. Today is still open, so it has no tag. */
  P.fairOn = (s, a) => { if (!a || !(a.st === 'in' || a.st === 'late') || !P.fair) return null; return D.seeded('fwd' + s.id + a.d)() < P.fair(s).pct; };
  P.fairTag = (v) => (v == null ? '' : `<span class="sp3-fw ${v ? 'y' : 'n'}">${v ? 'Fair day' : 'Not fair'}</span>`);
  P.fairKey = () => `<span class="fwk">Fair day = ${+P.cfg('fair_workday_orders') || 8} or more orders</span>`;
  // a customer with their picture, the same cell as Customers & Opportunities
  P.custCell = (m, sub) => `<span class="cust-c">${P.av(m.owner || m.name, null, 'sm')}<span><b>${esc(m.name)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></span>`;

  /* ---------- Attendance ---------- */
  function sp2Att(s) {
    const h = attHist(s); const af = P.S.tm.spAf || 'all'; const view = 'cal'; // calendar only (no Calendar/List switch)
    const c = (k) => h.filter((a) => a.st === k).length; const work = h.filter((a) => a.st === 'in' || a.st === 'late').length;
    const rows = h.filter((a) => af === 'all' || a.st === af || (af === 'exc' && ['late', 'absent', 'nci'].includes(a.st)));
    const sum = `<div class="sp2-as">${[['Working days', work], ['On time', c('in')], ['Late', c('late')], ['Leave', c('leave')], ['Weekly off', c('off')], ['Absent / unconfirmed', c('absent') + c('nci')], ['Fair workdays', `${h.filter((a) => a.d > 0 && P.fairOn(s, a) === true).length}<small> / ${h.filter((a) => a.d > 0 && (a.st === 'in' || a.st === 'late')).length}</small>`]].map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>`;
    // Show filter as a dropdown (same component as the other pages), with a day count per option
    const AFO = [['all', 'All days'], ['in', 'On time'], ['late', 'Late'], ['leave', 'Leave'], ['off', 'Weekly off'], ['absent', 'Absent'], ['exc', 'Exceptions']];
    const afN = (k) => h.filter((a) => k === 'all' || a.st === k || (k === 'exc' && ['late', 'absent', 'nci'].includes(a.st))).length;
    const fp = P.ddF('sp-af', 'Show', AFO.map(([k, l]) => [k, l, afN(k)]), af, 'spAfC', { on: af !== 'all' });
    const cell = (a) => `<div class="sp2-cd ${a.st} ${rows.includes(a) ? '' : 'dim'}" title="${esc(a.dt.toDateString())} · ${(P.ATT[a.st] || [a.st])[0]}${a.in ? ' · in ' + a.in : ''}${a.out ? ' · out ' + a.out : ''}"><b>${a.dt.getDate()}</b><i>${a.in || (P.ATT[a.st] || [''])[0]}</i></div>`;
    // 16 Nov user reference: a proper calendar · month title, weekday header, hairline grid, date top-left (today circled), status as dot + label + punch-in time
    // 16 Nov user: a real MONTH calendar (‹ month ›), days outside the month shaded, not-checked-in / absent days and today highlighted
    const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const H = attHist(s, 70); const key = (dt) => `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}`; const byK = Object.fromEntries(H.map((a) => [key(a.dt), a]));
    const now = new Date(D.now); const mo = Math.max(-1, Math.min(0, P.S.tm.spCalM || 0)); const m0 = new Date(now.getFullYear(), now.getMonth() + mo, 1);
    const start = new Date(m0); start.setDate(1 - m0.getDay()); const mEnd = new Date(m0.getFullYear(), m0.getMonth() + 1, 0); const end = new Date(mEnd); end.setDate(mEnd.getDate() + (6 - mEnd.getDay()));
    const STL = { in: 'On time', late: 'Late', absent: 'Absent', nci: 'Not checked in', leave: 'On leave', off: 'Weekly off' };
    const cells = []; for (let dt = new Date(start); dt <= end; dt.setDate(dt.getDate() + 1)) cells.push(new Date(dt));
    const cell2 = (dt) => { const inM = dt.getMonth() === m0.getMonth(); const a = byK[key(dt)]; const today = key(dt) === key(now); const fut = dt > now && !today;
      const miss = a && (a.st === 'absent' || a.st === 'nci'); const shown = !a || af === 'all' || a.st === af || (af === 'exc' && ['late', 'absent', 'nci'].includes(a.st));
      const ev = !inM || fut ? '' : !a ? '<span class="ev off">No record</span>' : a.st === 'off' ? '<span class="ev off">Weekly off</span>' : `<span class="ev"><i></i>${a.st === 'in' && a.in ? '' : esc(STL[a.st] || (P.ATT[a.st] || [a.st])[0])}${a.in ? `<em class="num">${esc(a.in)}</em>` : ''}</span>`;
      return `<div class="sp3-c ${inM ? '' : 'out'} ${inM && a ? a.st : ''} ${inM && miss ? 'miss' : ''} ${today ? 'today' : ''} ${fut && inM ? 'fut' : ''} ${inM && a && !shown ? 'dim' : ''}" ${a && inM ? `title="${esc(dt.toDateString())} · ${(P.ATT[a.st] || [a.st])[0]}${a.in ? ' · in ' + a.in : ''}${a.out ? ' · out ' + a.out : ''}"` : ''}><span class="dn"><b>${dt.getDate()}</b>${today ? '<span class="tdy">Today</span>' : ''}${inM && !fut && !today && a ? P.fairTag(P.fairOn(s, a)) : ''}</span>${ev}</div>`; };
    const nav = `<span class="sp3-nav"><button type="button" class="btn xs icon" data-act="spCalM" data-d="-1" ${mo <= -1 ? 'disabled' : ''} aria-label="Previous month">${P.ic('left')}</button><button type="button" class="btn xs icon" data-act="spCalM" data-d="1" ${mo >= 0 ? 'disabled' : ''} aria-label="Next month">${P.ic('right')}</button></span>`;
    const cal = `<div class="sp3-cal"><div class="sp3-mh"><span class="sp3-mt">${nav}<b>${MON[m0.getMonth()]} ${m0.getFullYear()}</b></span><span class="sp3-key"><span class="in"><i></i>On time</span><span class="late"><i></i>Late</span><span class="absent"><i></i>Absent / not checked in</span><span class="leave"><i></i>On leave</span><span class="off"><i></i>Weekly off</span>${P.fairKey()}</span></div><div class="sp3-g">${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d) => `<span class="hd">${d}</span>`).join('')}${cells.map(cell2).join('')}</div></div>`; void cell;
    const list = `<div class="tbl-wrap"><div class="tscroll"><table class="t"><thead><tr><th>Date</th><th>Status</th><th>Punch-in</th><th>Punch-out</th><th>Note</th></tr></thead><tbody>${rows.map((a) => `<tr><td>${a.dt.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</td><td>${P.badge((P.ATT[a.st] || [a.st])[0], (P.ATT[a.st] || ['', ''])[1], true)}</td><td class="num">${a.in || '—'}</td><td class="num">${a.out || (a.live && a.in ? 'Working' : '—')}</td><td class="small muted">${a.live ? 'Live record' : a.st === 'late' ? 'After reporting time' : ''}</td></tr>`).join('')}</tbody></table></div></div>`;
    const w7 = h.filter((a) => a.d >= 1 && a.d <= 7); const late7 = w7.filter((a) => a.st === 'late'); const ins14 = h.filter((a) => a.d >= 1 && a.d <= 14 && a.in).map((a) => toMinS(a.in)); const spread = ins14.length >= 3 ? Math.max(...ins14) - Math.min(...ins14) : 0; const ab = h.filter((a) => a.d >= 1 && a.d <= 14 && a.st === 'absent').length;
    const hmS = (m) => (m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? (m % 60) + ' min' : ''}`.trim() : m + ' min');
    // AI insight: only what needs the Manager · a late pattern, a recurring weekday, unexplained absence, or how they compare with the team
    const fnm = esc(s.name.split(' ')[0]); const past = h.filter((a) => a.d >= 1); const wk = past.filter((a) => a.st === 'in' || a.st === 'late');
    const late30 = past.filter((a) => a.st === 'late'); const l14 = late30.filter((a) => a.d <= 14).length, lp14 = late30.filter((a) => a.d > 14).length;
    const DN = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
    const byWd = {}; late30.forEach((a) => { const k = a.dt.getDay(); byWd[k] = (byWd[k] || 0) + 1; }); const rec = Object.entries(byWd).sort((a, b) => b[1] - a[1])[0];
    const abs = past.filter((a) => a.st === 'absent' || a.st === 'nci'); const absR = abs.filter((a) => a.d <= 14);
    const avgIn = (xs) => { const m = xs.filter((a) => a.in).map((a) => toMinS(a.in)); return m.length ? m.reduce((x, y) => x + y, 0) / m.length : null; };
    const teamLate = (() => { const t = P.ses().map((x) => { const hx = attHist(x).filter((a) => a.d >= 1); const w2 = hx.filter((a) => a.st === 'in' || a.st === 'late').length; return w2 ? hx.filter((a) => a.st === 'late').length / w2 : 0; }); return t.length ? t.reduce((x, y) => x + y, 0) / t.length : 0; })();
    const myLate = wk.length ? late30.length / wk.length : 0;
    const hmC = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`;
    const parts = []; let act = '';
    if (s.att.status === 'nci' || s.att.status === 'absent') { parts.push(`${aB(s.att.status === 'nci' ? 'Not checked in' : 'Absent', 'neg')} today with visits planned`); act = `Call ${fnm} now`; }
    if (absR.length) { parts.push(`${aB(absR.length, 'neg')} unexplained absence${absR.length === 1 ? '' : 's'} in the last 2 weeks (no leave request)`); act = act || `Ask ${fnm} to apply for leave or explain`; }
    if (l14 >= 3 && l14 > lp14) { parts.push(`late on ${aB(l14, 'neg')} days in the last 2 weeks, up from ${lp14} the 2 weeks before`); act = act || `Talk to ${fnm} about start time`; }
    else if (late30.length >= 3 && myLate > teamLate * 1.5) { parts.push(`late on ${aB(late30.length, 'neg')} of ${wk.length} working days, ${aB(Math.round(myLate / Math.max(0.01, teamLate) * 10) / 10 + '×', 'neg')} the team rate`); act = act || `Talk to ${fnm} about start time`; }
    if (rec && rec[1] >= 3 && rec[1] / late30.length >= 0.5) { parts.push(`${rec[1]} of ${late30.length} late days fell on ${aB(DN[rec[0]], 'neg')}`); act = act || `Ask ${fnm} what holds up ${DN[rec[0]]}`; }
    const ins = parts.length ? `${parts.join('; ').replace(/^./, (c) => c.toUpperCase())}.${act ? ` <b>Suggested: ${act}.</b>` : ''}`
      : `No attendance concerns: on time ${aB(wk.length - late30.length)} of ${aB(wk.length)} working days${avgIn(wk) != null ? `, usually in by ${aB(hmC(avgIn(wk)))}` : ''} · ${myLate <= teamLate ? 'better than' : 'in line with'} the team. Nothing to act on.`;
    return `<section class="card"><div class="ds-sh"><div><h3>Attendance</h3></div><span class="sp"></span><div class="sp2-fr">${fp}</div></div>${aiStrip(ins)}${sum}${cal}</section>`; void list; void view;
  }
  P.A.spAf = (d) => { P.S.tm.spAf = d.v; }; P.C.spAfC = (v) => { P.S.tm.spAf = v; }; P.A.spAv = (d) => { P.S.tm.spAv = d.v; };

  /* ---------- Follow-ups ---------- */
  function sp2Fu(s) {
    const all = fuOf(s); const ff = P.S.tm.spFf || 'open';
    const F = { open: (f) => f.status === 'Pending' || f.status === 'Overdue', Overdue: (f) => f.status === 'Overdue', Pending: (f) => f.status === 'Pending', Upcoming: (f) => f.status === 'Upcoming', Completed: (f) => f.status === 'Completed', all: () => true };
    const rows = all.filter(F[ff] || F.open);
    const fp = P.pills([['open', `Open ${all.filter(F.open).length}`], ['Overdue', `Overdue ${all.filter(F.Overdue).length}`], ['Pending', `Due today ${all.filter(F.Pending).length}`], ['Upcoming', `Upcoming ${all.filter(F.Upcoming).length}`], ['Completed', `Completed ${all.filter(F.Completed).length}`], ['all', 'All']], ff, (id) => `data-act="spFf" data-v="${id}"`);
    return `<section class="card"><div class="ds-sh"><div><h3>Follow-ups</h3><div class="sub">Customer commitments and Manager tasks owned by ${esc(s.name.split(' ')[0])} · completing a follow-up is tracked separately from making a sale</div></div><span class="sp"></span></div><div class="sp2-fr">${fp}</div>
      ${P.table({ id: 'sp2f-' + s.id, rows, noun: 'follow-ups', noCols: true, export: false, search: (f) => (f.m ? f.m.name : '') + ' ' + f.reason, ph: 'Search', sort: { k: 'due', d: 1 }, rowAct: { act: 'drawer', args: (f) => ({ n: 'spFu', se: s.id, id: f.id }) }, empty: { t: 'Nothing here', s: 'No follow-ups match this filter.' },
        cols: [{ k: 'c', l: 'Customer', v: (f) => (f.m ? f.m.name : 'Task'), r: (f) => (f.m ? `<b>${esc(f.m.name)}</b>` : '<span class="muted">Manager task</span>') }, { k: 'r', l: 'Reason', v: (f) => f.reason, r: (f) => esc(f.reason) }, { k: 'src', l: 'Source', v: (f) => f.src, r: (f) => esc(f.src) },
          { k: 'due', l: 'Due', v: (f) => ({ Overdue: 0, Today: 1 })[f.due] ?? 2, r: (f) => esc(f.due) }, { k: 'pri', l: 'Priority', v: (f) => f.prio, r: (f) => P.badge(f.prio, f.prio === 'High' ? 'warn' : '', true) },
          { k: 'st', l: 'Status', v: (f) => f.status, r: (f) => P.badge(f.status, { Overdue: 'crit', Pending: 'warn', Completed: 'pos', Upcoming: 'info' }[f.status], true) }, { k: 'la', l: 'Last attempt', nosort: 1, r: (f) => (f.last ? `${dayLabel(f.last.day)} · ${f.last.type} · ${esc(f.last.outcome)}` : '<span class="faint">None</span>') }, { k: 'na', l: 'Next action', nosort: 1, r: (f) => `<span class="small">${esc(f.next)}</span>` }] })}</section>`;
  }
  P.A.spFf = (d) => { P.S.tm.spFf = d.v; };
  P.drawers.spFu = (m) => {
    const s = D.seById[m.se]; const f = fuOf(s).find((q) => q.id === m.id); if (!f) return { title: 'Follow-up not found', body: '' };
    const its = f.m ? intBySe(s.id).filter((i) => i.mech === f.m.id).sort((a, c) => c.day - a.day || toMinS(a.time) - toMinS(c.time)) : [];
    const ord = f.m ? ordBySe(s.id).filter((o) => o.mech === f.m.id).sort((a, c) => a.daysAgo - c.daysAgo)[0] : null;
    const nud = f.m ? D.nudges.filter((n) => n.se === s.id && f.m && n.text.includes(f.m.name)).slice(0, 1) : [];
    const steps = its.map((i) => [`${dayLabel(i.day)} ${i.time}`, `${i.type === 'visit' ? 'Visit' : 'Call attempted'} · ${i.outcome}`]).concat(f.m ? [['', `Follow-up created · “${f.reason}”`]] : [['', 'Task assigned by ' + D.manager.name]]).concat(nud.map((n) => [P.ago(n.sentAgo), 'Reminder sent']));
    const sold = ord && ord.daysAgo <= 2;
    return { title: f.m ? esc(f.m.name) : esc(f.reason), sub: `${esc(f.src)} · due ${esc(f.due)} · ${esc(s.name)}`,
      body: `<div class="sp2-dr"><section><h4>Commitment</h4><div class="kv2r"><span>Original commitment</span><b>${esc(f.reason)}</b></div><div class="kv2r"><span>Responsible</span><b>${esc(s.name)}</b></div><div class="kv2r"><span>Due</span><b>${esc(f.due)}</b></div><div class="kv2r"><span>Attempts</span><b>${its.length}</b></div><div class="kv2r"><span>Follow-up status</span><b>${esc(f.status)}</b></div><div class="kv2r"><span>Sales outcome</span><b>${sold ? `Order placed · <a href="${P.L.order(ord.id)}">${ord.id}</a>` : 'No order yet'}</b></div></section>
        <section><h4>Timeline</h4>${steps.length ? `<ol class="sp2-life">${steps.map(([t, l]) => `<li class="ok"><b>${esc(l)}</b><span>${esc(t)}</span></li>`).join('')}${sold ? `<li class="ok"><b>Order placed · ${P.inr(ord.amount)}</b><span>${dayLabel(ord.daysAgo)}</span></li>` : ''}</ol>` : '<div class="note">No attempts recorded yet.</div>'}</section></div>`,
      foot: `${f.m ? P.btn('Customer', { href: P.L.mech(f.m.id), cls: 'sm ghost' }) : ''}<span class="sp"></span>${P.btn('Send reminder', { act: 'nudge', args: { se: s.id, text: 'Reminder: ' + f.reason + (f.m ? ' · ' + f.m.name : '') }, cls: 'sm', icon: 'send' })}` };
  };

  /* ---------- Customer book ---------- */
  function sp2Book(s, R, x) {
    const ms = x.myMechs; if (R.q && R.q.seg && P.S.tm.spBfH !== R.hash) { P.S.tm.spBfH = R.hash; P.S.tm.spBf = R.q.seg; } const seg = P.S.tm.spBf || 'all'; const wb = wkBuyers(s);
    const fl = new Map(ms.map((m) => [m.id, mechFlags(m)]));
    const SEG = { all: () => true, new: (m) => m.life === 'new', active: (m) => m.life === 'active', inactive: (m) => m.life === 'inactive', others: (m) => !['active', 'new', 'reactivated', 'inactive'].includes(m.life), dormant: (m) => fl.get(m.id).inactive || m.life === 'atrisk', first: (m) => fl.get(m.id).first, reorder: (m) => fl.get(m.id).reorder, react: (m) => fl.get(m.id).inactive, partnr: (m) => fl.get(m.id).partnr, activewk: (m) => wb.has(m.id), reactwk: (m) => m.life === 'reactivated' };
    const buyers = ms.filter((m) => m.lastOrderDays != null && m.lastOrderDays <= 30).length; void buyers;
    // attention = a clearly defined action or risk only (not every inactive customer)
    const fuOv = (m) => !!(m.followUp && /Overdue/.test(m.followUp.due)); const firstOv = (m) => fl.get(m.id).first && m.regDaysAgo > 14; const reactReq = (m) => fl.get(m.id).inactive && m.opp === 'reactivation';
    SEG.attn = (m) => fl.get(m.id).reorder || firstOv(m) || reactReq(m) || fuOv(m); SEG.fuov = fuOv; SEG.firstov = firstOv; SEG.reactreq = reactReq;
    SEG.lapsenv = (m) => lapsingNoVisit(s, m); const lapN = ms.filter(SEG.lapsenv);
    const attnOf = (m) => (fuOv(m) ? ['Follow-up overdue', 'Close the follow-up'] : fl.get(m.id).reorder ? ['Repeat order due', 'Call for a repeat order'] : firstOv(m) ? ['First order overdue', 'Visit to take the first order'] : reactReq(m) && !wb.has(m.id) /* already bought this week */ ? ['Reactivation required', 'Offer the win-back scheme'] : null);
    const nR = ms.filter(SEG.reorder).length, nF = ms.filter(firstOv).length, nA = ms.filter(SEG.react).length, nU = ms.filter(fuOv).length; const w = (n) => (['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][n] || P.num(n));
    // each card asks the Manager to get the SE to act: the main button opens a nudge to the SE, pre-written with the customers to contact
    const CI = []; const fn = esc(s.name.split(' ')[0]);
    const names = (f) => { const xs = ms.filter(f).sort((a, b) => (b.gmv90 || 0) - (a.gmv90 || 0)); const top = xs.slice(0, 2).map((m) => m.name); return top.join(', ') + (xs.length > 2 ? ` +${xs.length - 2} more` : ''); };
    const ask = (txt) => `data-act="nudge" data-se="${s.id}" data-pri="High" data-text="${esc(txt.slice(0, 160))}"`;
    if (nR) CI.push({ t: 'Repeat orders due', d: `${w(nR)} assigned mechanic${nR === 1 ? ' is' : 's are'} past their expected reorder cycle.`, cta: `Ask ${fn} to call them`, a: ask(`Please call ${nR} customers due for a repeat order today: ${names(SEG.reorder)}`), sec: `See the ${nR}`, sa: 'data-act="spBf" data-v="reorder"' });
    if (nF) { // already visited but still no order → ask the SE why; never visited → ask the SE to visit (AI plan owns the visits)
      const fo = ms.filter(firstOv); const seen = (m) => D.interactions.some((i) => i.mech === m.id && i.type === 'visit') || (m.lastVisitDays != null && m.lastVisitDays <= 14);
      const V = fo.filter(seen), NV = fo.filter((m) => !seen(m)); const added = ((D.tmrAdds || {})[s.id] || new Set()); const NVa = NV.filter((m) => !added.has(m.id));
      const nm = (xs) => xs.slice(0, 2).map((m) => m.name).join(', ') + (xs.length > 2 ? ` +${xs.length - 2} more` : '');
      const whyAsk = ask(`${nm(V)} still haven’t placed a first order after your visit. What’s holding them back?`);
      const addA = ask(`Please visit ${nm(NVa)} this week: onboarded 2+ weeks ago, no first order yet.`); // client, 12 Nov: nudge the SE; the AI plan owns the visits
      const d = `${w(nF)} onboarded mechanic${nF === 1 ? ' hasn’t' : 's haven’t'} placed a first order after two weeks${V.length && NV.length ? ` · ${P.num(V.length)} already visited, ${P.num(NV.length)} not visited yet` : V.length ? ', even after a visit' : ', and haven’t been visited since onboarding'}.`;
      if (NVa.length) CI.push({ t: 'First orders pending', d, cta: `Ask ${fn} to visit ${NVa.length === 1 ? 'them' : 'these ' + NVa.length}`, a: addA, sec: V.length ? `Ask ${fn} why ${V.length} didn’t order` : `See the ${nF}`, sa: V.length ? whyAsk : 'data-act="spBf" data-v="firstov"' });
      else if (V.length) CI.push({ t: 'First orders pending', d: d + (NV.length ? ` The ${P.num(NV.length)} not visited are in the AI plan for the coming days.` : ''), cta: `Ask ${fn} why they didn’t order`, a: whyAsk, sec: `See the ${nF}`, sa: 'data-act="spBf" data-v="firstov"' });
      else CI.push({ t: 'First orders pending', d: d + ' They are in the AI plan for the coming days.', cta: `See the ${nF}`, a: 'data-act="spBf" data-v="firstov"' });
    }
    if (nA) CI.push({ t: 'Reactivation opportunities', d: `${w(nA)} inactive mechanic${nA === 1 ? '' : 's'} could be prioritised for reactivation.`, cta: `Ask ${fn} to win them back`, a: ask(`Please call ${nA} inactive customers with the win-back offer (7% off up to ₹300): ${names(SEG.react)}`), sec: `See the ${nA}`, sa: 'data-act="spBf" data-v="react"' });
    if (nU && CI.length < 3) CI.push({ t: 'Follow-ups overdue', d: `${w(nU)} customer follow-up${nU === 1 ? ' is' : 's are'} past the promised date.`, cta: `Ask ${fn} to close them`, a: ask(`Please close ${nU} overdue follow-ups today: ${names(fuOv)}`), sec: `See the ${nU}`, sa: 'data-act="spBf" data-v="fuov"' });
    // lapsing customers this SE hasn't visited: the CM can only suggest a move; the VP approves, nothing moves automatically
    const CIx = CI.slice(0, lapN.length >= 2 ? 2 : 3);
    const sum = CI.length || lapN.length >= 2 ? intelCards('Customer book insights', CIx, 'row').replace('</div></section>', lapN.length >= 2 ? `<div class="sp15-pic"><b>Lapsing, not visited</b><p>${w(lapN.length)} lapsing customer${lapN.length === 1 ? ' has' : 's have'} had no visit from ${fn} in 3 weeks.</p><div class="sp-ica">${suggestBtn(s, lapN.map((m) => m.id), 'sm')}<a class="linkbtn" data-act="spBf" data-v="lapsenv">See the ${lapN.length}</a></div></div></div></section>` : '</div></section>') : '';
    const rows = ms.filter(SEG[seg] || SEG.all);
    /* 21 Dec user: "these are too many filters": All, Active, New, Reactivated, Inactive, Others. They read the Status column, so they never overlap.
       Others = at risk, or no first order yet. A link that asks for another group (e.g. repeat order due) still works and shows its name. */
    const BO = [['all', 'All mechanics'], ['active', 'Active'], ['new', 'New'], ['reactwk', 'Reactivated'], ['inactive', 'Inactive'], ['others', 'Others']];
    { const x0 = { attn: 'Needs attention', activewk: 'Bought this week', first: 'First order pending', reorder: 'Repeat order due', react: 'Win back', fuov: 'Follow-up overdue', firstov: 'First order overdue', partnr: 'Partnr opportunity', dormant: 'Inactive or at risk', lapsenv: 'Not visited' }[seg]; if (x0) BO.push([seg, x0]); }
    const fp = P.ddF('spbf', 'Show', BO.map(([k, l]) => [k, l, ms.filter(SEG[k]).length]), seg, 'spBfC', { on: seg !== 'all' });
    // gate chip (client SE app rule): a new / reactivated customer's bill this week counts toward the SE's gate only once it reaches the
    // qualifying value · first-time customer ₹1,500+, new or reactivated ₹1,200+. Regular customers don't count, so they get no chip.
    const W0 = P.wk(); const bad = ['Cancelled', 'Returned', 'Returning', 'Not delivered'];
    const wkAmt = new Map(); ordBySe(s.id).forEach((o) => { if (o.kam || bad.includes(o.status) || o.daysAgo > W0.day - 1) return; wkAmt.set(o.mech, (wkAmt.get(o.mech) || 0) + o.amount); });
    // last order before this week (days ago); null = none on record
    const priorOrd = (m) => { const xs = D.orders.filter((o) => o.mech === m.id && !o.kam && o.daysAgo > W0.day - 1 && o.status !== 'Cancelled').map((o) => o.daysAgo); return xs.length ? Math.min(...xs) : null; };
    const gateOf = (m) => { const amt = wkAmt.get(m.id); if (!amt) return null; const pr = priorOrd(m);
      const first = ['new', 'firstpending', 'neverordered'].includes(m.life) && pr == null && (m.gmv90 || 0) <= amt + 1; // first ever order is this week
      const back = m.life === 'new' || m.life === 'reactivated' || m.life === 'inactive' || (m.life === 'atrisk' && (pr == null || pr >= 30)); // new, or back after a gap
      if (!first && !back) return null;
      const th = first ? 1500 : 1200; return { amt, th, first, short: Math.max(0, th - amt) }; };
    const gateChip = (m) => { const g = gateOf(m); if (!g) return ''; const who = g.first ? 'First-time customer' : m.life === 'new' ? 'New customer' : 'Reactivated customer';
      return g.short ? `<span class="sp-gc warn" title="${esc(`${who}: ${P.inr(g.amt)} billed this week; counts toward ${s.name.split(' ')[0]}’s gate at ${P.inr(g.th)}+`)}">${P.inr(Math.ceil(g.short / 5) * 5)} more to count</span>`
        : `<span class="sp-gc pos" title="${esc(`${who}: ${P.inr(g.amt)} billed this week, over the ${P.inr(g.th)} needed, so it counts toward the gate`)}">Counts</span>`; };
    return `<section class="card"><div class="ds-sh"><div><h3>Customer book</h3><div class="sub">Current portfolio</div></div></div>${sum}
      ${P.table({ id: 'sp2b-' + s.id, rows, noun: 'customers', noCols: true, export: false, tools: fp, /* the Show filter belongs to the table: it sits next to its search */ search: (m) => m.name + ' ' + (m.area || '') + ' ' + m.id, ph: 'Search customer', sort: { k: 'gmv', d: -1 }, rowGo: (m) => P.L.mech(m.id),
        cols: [{ k: 'n', l: 'Customer', v: (m) => m.name, r: (m) => { const at = attnOf(m); const gc = gateChip(m); void at; return P.custCell(m, m.owner) + (gc ? `<div class="sp-bk-tags">${gc}</div>` : ''); } },
          { k: 'st', l: 'Status', v: (m) => m.life, r: (m) => P.badge(D.lifeLabels[m.life] || m.life, { active: 'pos', new: 'info', reactivated: 'pos', atrisk: 'warn', inactive: 'crit' }[m.life] || '', true) },
          { k: 'lo', l: 'Last order', v: (m) => (m.lastOrderDays == null ? 9999 : m.lastOrderDays), r: (m) => (m.lastOrderDays == null ? '<span class="faint">Never</span>' : m.lastOrderDays + ' d ago') },
          { k: 'gmv', l: '90-day GMV', num: 1, v: (m) => m.gmv90 || 0, r: (m) => P.inr(m.gmv90 || 0) },
          { k: 'mt', l: 'GMV (MTD)', num: 1, v: (m) => Math.round((m.gmv90 || 0) / 3 * (D.elapsedDays / 30)), r: (m) => P.inr(Math.round((m.gmv90 || 0) / 3 * (D.elapsedDays / 30))) },
          { k: 'v3', l: 'Visits (30 days)', num: 1, v: (m) => (m.lastVisitDays == null || m.lastVisitDays > 30 ? 0 : 1 + Math.floor(D.seeded('v30' + m.id)() * 4)), r: (m) => (m.lastVisitDays == null || m.lastVisitDays > 30 ? 0 : 1 + Math.floor(D.seeded('v30' + m.id)() * 4)) },
          { k: 'nx', l: 'Next action', v: (m) => { const at = attnOf(m); return at ? at[1] : 'zz'; }, r: (m) => { const at = attnOf(m); return at ? P.badge(at[0], /overdue/i.test(at[0]) ? 'crit' : 'warn', true) : '<span class="faint">Routine visit</span>'; } }] })}</section>${tOrganic(s)}`;
  }
  P.A.spBf = (d) => { P.S.tm.spBf = d.v; };
  P.C.spBfC = (v) => { P.S.tm.spBf = v; };

  P.css(`
  .sp2{display:flex;flex-direction:column;gap:14px}

  /* SE profile refinements: 70:30 layouts, AI cards and compact AI strips, planned-work rows, attention rows */
  .r-se .sp-73{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,3fr);gap:14px;align-items:stretch}
  .r-se .sp-73>.sp15-kpis{margin:0!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;grid-auto-rows:1fr}.r-se .sp-73>.sp15-kpis>*{grid-column:auto!important;min-width:0}.r-se .sp-73>section.sp15-st{display:flex;flex-direction:column;margin:0}.r-se .sp-73>section.sp15-st .sp15-sts{flex:1;grid-template-columns:repeat(2,minmax(0,1fr))!important;grid-auto-rows:1fr}.r-se .sp-73>section.sp15-st .sp15-sts{gap:1px!important;background:#eef0f4!important;border:1px solid #eef0f4!important;border-radius:10px;overflow:hidden;padding:0!important}.r-se .sp-73>section.sp15-st .sp15-sts>div{justify-content:center;background:#fff!important;border:0!important;box-shadow:none!important;border-radius:0!important;padding:14px 18px!important}.r-se .sp-73 .sp15-kpis .c5-kpi{padding:14px 16px 12px!important}.r-se .sp-73 .sp15-kpis .c5-hero b{font-size:22px}
  .r-se section.sp-ic{display:flex;flex-direction:column;gap:10px;padding:14px 16px!important;margin:0}
  .r-se .sp-ich{display:flex;align-items:center;justify-content:flex-start;gap:8px;text-align:left}.r-se .sp-ich b{font-size:15px;font-weight:600;color:#14224a}.r-se .sp-ich svg{color:var(--ai-violet,#7c4ddb)}
  .r-se .sp-ic.col .sp-icl{display:flex;flex-direction:column;gap:8px;flex:1}.r-se .sp-ic.col .sp15-pic{padding:10px 12px;gap:4px;flex:1}.r-se .sp-ic.col .sp15-pic b{font-size:13px}.r-se .sp-ic.col .sp15-pic p{font-size:12px}.r-se .sp-ic.col .sp15-pic .btn{align-self:flex-start}
  .r-se .sp-ic.row .sp-icl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.r-se .sp-ic.row .sp15-pic .btn{align-self:flex-start}
  .r-se .sp15-pic.pos b{color:#0b7a47}
  .r-se .sp-ais{display:flex;align-items:center;gap:8px;padding:7px 12px;border-radius:6px;background:var(--grad-ai,linear-gradient(110deg,#e6eeff 0%,#f3f6ff 48%,#fff3cc 100%));border:1px solid #dfe7fb;font-size:12.5px;line-height:1.45;color:var(--ink,#14224a);margin:0 0 12px}
  .r-se .sp-ais svg{color:var(--ai-violet,#7c4ddb);flex:none}.r-se .sp-ais b{color:#3f2fa8;font-weight:600}.r-se .sp-ais b.neg{color:#c8423b}.r-se .sp-ais i{font-style:normal;color:#6d7794}
  .r-se .sp15-bp .sp-ais{margin:2px 0 4px}
  .r-se .sp-tpb{grid-template-columns:150px 150px 52px minmax(0,1fr)!important}.r-se .sp-tpb .b2{display:block;padding-top:7px}.r-se .sp-tpb .p.pos{color:#0b7a47}.r-se .sp-tpb .p.neg{color:#c8423b}
  .r-se .sp-wl{display:flex;flex-direction:column}
  .r-se .sp-wr{display:grid;grid-template-columns:28px minmax(0,1fr) 110px 150px 104px;gap:12px;align-items:center;padding:11px 4px;border-top:1px solid #eef0f4}.r-se .sp-wr:first-child{border-top:0}
  .r-se .sp-wr .n{width:26px;height:26px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:#eef1f6;color:#14224a;font-size:12px;font-weight:600}.r-se .sp-wr .n svg{width:13px;height:13px}
  .r-se .sp-wr.dn .n{background:#dcf3e6;color:#15803d}.r-se .sp-wr.cur .n{background:#163a7f;color:#fff}.r-se .sp-wr.cur{background:#f5f8fe}
  .r-se .sp-wr .m{display:flex;flex-direction:column;gap:2px;min-width:0}.r-se .sp-wr .m a{color:#14224a;text-decoration:none}.r-se .sp-wr .m b{font-size:13.5px;font-weight:600}.r-se .sp-wr .m span{font-size:12px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.r-se .sp-wr .m em{font-style:normal;color:#3b4560}
  .r-se .sp-wr .t{font-size:12.5px;color:#3b4560;font-variant-numeric:tabular-nums;text-align:right}.r-se .sp-wr .pr,.r-se .sp-wr .st{display:flex;justify-content:flex-end}
  .r-se .sp-pl{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:600;padding:3px 9px;border-radius:999px;background:#f1f3f7;color:#4b5563;white-space:nowrap}.r-se .sp-pl::before{content:'';width:6px;height:6px;border-radius:50%;background:currentColor;opacity:.8}
  .r-se .sp-pl.pos{background:#e3f5ea;color:#0b7a47}.r-se .sp-pl.info{background:#e7effd;color:#1f56c4}.r-se .sp-pl.warn{background:#fff4e0;color:#b45309}.r-se .sp-pl.crit{background:#fdecea;color:#c0322a}
  .r-se tr:has(.sp-attn) td{background:#fdf7f7!important}
  .r-se .sp-attn{display:inline-flex;align-items:center}
  .r-se .sp-nx{font-weight:600;color:#14224a;font-size:12.5px}
  @media (max-width:1100px){.r-se .sp-73{grid-template-columns:minmax(0,1fr)}.r-se .sp-ic.row .sp-icl{grid-template-columns:minmax(0,1fr)}}
  .sp2 .ds-sh{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px}.sp2 .ds-sh h3{margin:0;font-size:15px;font-weight:600;color:#14224a}.sp2 .ds-sh .sub{font-size:12.5px;color:#6d7794;margin-top:2px}.sp2 .ds-sh .sp{flex:1}.sp2 .ds-ih{display:flex;align-items:baseline;gap:10px}.sp2 .ds-ih h3{margin:0;font-size:15px;font-weight:600}
  .r-se .sp2-h{padding:16px 20px!important;display:flex;flex-direction:column;gap:12px}
  .sp2-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.sp2-id{flex:1;min-width:220px}.sp2-id .nm{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.sp2-id h2{margin:0;font-size:20px;font-weight:600;color:#14224a}
  .sp2-id .meta{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12.5px;color:#6d7794;margin-top:3px}.sp2-id .meta svg{width:12px;height:12px;vertical-align:-1px}
  .sp2-acts{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
  .sp2-st{display:flex;flex-wrap:wrap;gap:8px 28px;padding-top:10px;border-top:1px solid #eef0f4}.sp2-st>span{display:inline-flex;align-items:center;gap:8px;font-size:13px}.sp2-st i{font-style:normal;font-size:12px;color:#6d7794}.sp2-st b{font-weight:600;color:#14224a}
  .sp2-tabs{display:flex;align-items:flex-end;gap:2px;border-bottom:1px solid var(--line);overflow:visible}
  .sp2-tabs>a{white-space:nowrap}.sp2-more{position:relative;margin-left:4px}.sp2-more>button{display:inline-flex;align-items:center;gap:5px;border:0;background:none;font:inherit;font-size:14px;color:#6d7794;padding:10px 10px 12px;border-bottom:2px solid transparent;cursor:pointer}
  .sp2-more>button.on{color:#163a7f;border-bottom-color:#163a7f;font-weight:600}.sp2-more>button:hover{color:#14224a}.sp2-pop{left:0;right:auto;top:calc(100% + 4px);min-width:200px;z-index:60}.r-se .sp2-tabs{overflow:visible!important;position:relative;z-index:5}.sp2-pop a{border-bottom:0!important;box-shadow:none!important;margin:0!important}.sp2-pop a.on{background:#f1f4fb;font-weight:600;color:#163a7f}
  .sp2-body{display:flex;flex-direction:column;gap:14px}
  .r-se .sp2-kpis .c5-kpi.crit .c5-hero>b{color:#c8423b}.r-se .ds-chg{font-size:11.5px;font-weight:600;color:#6d7794}.r-se .ds-chg.up{color:#15803d}.r-se .ds-chg.dn{color:#c8423b}.r-se .ds-st{font-weight:600}.r-se .ds-st.pos{color:#15803d}.r-se .ds-st.warn{color:#b45309}.r-se .ds-st.crit{color:#c8423b}
  .sp2-g2{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:14px;align-items:start}.sp2-col{display:flex;flex-direction:column;gap:14px}
  .sp2-g3{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:14px;align-items:stretch}
  .sp2-tp{display:flex;flex-direction:column;gap:10px}.sp2-tpr{display:grid;grid-template-columns:120px minmax(0,1fr) 130px 44px;gap:12px;align-items:center;font-size:13px}.sp2-tpr .l{color:#3a4256}.sp2-tpr .v{font-size:12.5px;color:#6d7794;text-align:right}.sp2-tpr .v b{color:#14224a}.sp2-tpr .p{font-weight:600;text-align:right;color:#163a7f}.sp2-tpr .p.neg{color:#c8423b}
  .sp2-tas{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px}
  a.sp2-ta{display:flex;flex-direction:column;gap:1px;padding:8px 10px;border-radius:8px;text-decoration:none;color:inherit}a.sp2-ta:hover{background:#f6f8fc}.sp2-ta span{font-size:12px;color:#6d7794}.sp2-ta b{font-size:16px;font-weight:600;color:#14224a}.sp2-ta i{font-style:normal;font-size:11.5px;color:#8a93a6}
  .sp2-inc{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.sp2-inc>div{display:flex;flex-direction:column;gap:3px}.sp2-inc span{font-size:12px;color:#6d7794}.sp2-inc b{font-size:15px;font-weight:600;color:#14224a}.sp2-inc i{font-style:normal;font-size:11.5px;color:#6d7794}
  .sp2-prod{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.sp2-prod>div{display:flex;flex-direction:column;gap:2px}.sp2-prod span{font-size:12px;color:#6d7794}.sp2-prod b{font-size:15px;font-weight:600;color:#14224a}.sp2-prod .big b{font-size:20px}.sp2-prod i{font-style:normal;font-size:11px;color:#8a93a6}
  details.sp2-det{padding:12px 18px!important}details.sp2-det summary{cursor:pointer;display:flex;gap:10px;align-items:baseline;list-style:none}details.sp2-det summary::before{content:'▸';color:#6d7794}details.sp2-det[open] summary::before{content:'▾'}details.sp2-det summary b{color:#14224a;font-weight:600}details.sp2-det summary .muted{font-size:12.5px}
  .sp2-mix{display:flex;flex-direction:column;gap:6px;margin-top:10px;max-width:560px}.sp2-mix>div{display:grid;grid-template-columns:150px 1fr 50px;gap:10px;align-items:center;font-size:12.5px}.sp2-mix .t{height:8px;background:#f1f3f7;border-radius:4px;overflow:hidden}.sp2-mix .t i{display:block;height:100%;background:#8fb0e8}.sp2-mix b{text-align:right;color:#14224a}
  .sp2-fd{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;margin-top:10px}.sp2-fd>div{display:flex;flex-direction:column;gap:2px}.sp2-fd span{font-size:11.5px;color:#6d7794}.sp2-fd b{font-size:15px;font-weight:600;color:#14224a}
  .sp2-bs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.sp2-bs>div{display:flex;flex-direction:column;gap:2px}.sp2-bs span{font-size:12px;color:#6d7794}.sp2-bs b{font-size:15px;font-weight:600;color:#14224a}.sp2-bs i{font-style:normal;font-size:11.5px;color:#6d7794}
  .sp2-svg{width:100%;display:block;border-radius:8px}.sp2-leg{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:11.5px;color:#6d7794;margin-top:6px}.sp2-leg span{display:inline-flex;align-items:center;gap:5px}.sp2-leg i{display:inline-block}.sp2-leg .pl{width:16px;border-top:2px dashed #9aa6bf}.sp2-leg .ac{width:16px;border-top:2px solid #163a7f}.sp2-leg .dot{width:9px;height:9px;border-radius:50%}.sp2-leg .dia{width:8px;height:8px;background:#7c5ce8;transform:rotate(45deg)}
  section.sp2-why{padding:14px 20px!important}.sp2-why ul{margin:8px 0 0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 20px}.sp2-why li{display:flex;flex-direction:column;font-size:12.5px}.sp2-why li b{color:#14224a;font-weight:600}.sp2-why li span{color:#6d7794}
  .sp2-stops{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
  .sp2-stop{display:grid;grid-template-columns:52px minmax(0,1fr) auto;gap:12px;padding:12px 4px;border-top:1px solid #eef0f4;cursor:pointer}.sp2-stop:hover{background:#fafbfe}.sp2-stop.on{background:#f3f6fd}
  .sp2-stop .n{display:flex;flex-direction:column;align-items:center}.sp2-stop .n b{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#eef1f6;color:#14224a;font-size:13px}.sp2-stop.done .n b{background:#dcf3e6;color:#15803d}.sp2-stop.missed .n b,.sp2-stop.skipped .n b{background:#fdecec;color:#c8423b}.sp2-stop.inprogress .n b{background:#e3ecfd;color:#163a7f}.sp2-stop .n i{font-style:normal;font-size:10.5px;color:#8a93a6}
  .sp2-stop .m{display:flex;flex-direction:column;gap:3px;min-width:0}.sp2-stop .t{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.sp2-stop .t a{color:#14224a;text-decoration:none}.sp2-stop .o{font-size:13px;color:#3a4256}.sp2-stop .w{font-size:12px;color:#6b4fd8}.sp2-stop .w svg{width:11px;height:11px;vertical-align:-1px}
  .sp2-stop .f{display:flex;flex-wrap:wrap;gap:2px 12px;font-size:11.5px;color:#6d7794}.sp2-stop .r{font-size:12px;color:#15803d}.sp2-stop .r svg{width:12px;height:12px;vertical-align:-2px}
  .sp2-stop .e{display:flex;gap:4px;align-items:flex-start;flex-wrap:nowrap;justify-content:flex-end}
  .sp2-edbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12.5px;color:#163a7f;background:#f4f7fd;border-radius:8px;padding:8px 12px;margin-bottom:8px}.sp2-edbar svg{width:13px;height:13px}
  .sp2-jh{align-items:center}.sp2-j{display:grid;grid-template-columns:minmax(0,7fr) minmax(280px,3fr);gap:14px;align-items:start}.sp2-jt{max-height:560px;overflow:auto}
  .sp2-nomap{display:flex;flex-direction:column;gap:6px;align-items:center;text-align:center;justify-content:center;height:300px;color:#6d7794;font-size:13px;background:#f6f8fc;border-radius:8px;padding:20px}.sp2-nomap svg{width:22px;height:22px}.sp2-nomap b{color:#14224a}
  .sp2-tl{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}.sp2-tl li{display:grid;grid-template-columns:44px 22px minmax(0,1fr);gap:8px;padding:8px 4px;border-top:1px solid #f1f3f7;font-size:12.5px}.sp2-tl li[data-act]{cursor:pointer}.sp2-tl li[data-act]:hover{background:#f6f8fc}.sp2-tl li.on{background:#eef3fd}
  .sp2-tl .t{color:#6d7794;font-variant-numeric:tabular-nums}.sp2-tl .i svg{width:14px;height:14px;color:#163a7f}.sp2-tl li.att .i svg{color:#6d7794}.sp2-tl li.order .i svg{color:#15803d}.sp2-tl li.gps .i svg{color:#4f86ef}.sp2-tl b{display:block;color:#14224a;font-weight:600}.sp2-tl i{font-style:normal;color:#6d7794}
  .sp2-fr{margin:0 0 10px}.sp2-nt{display:inline-block;max-width:320px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;vertical-align:bottom}
  .sp2-dr{display:flex;flex-direction:column;gap:12px}.sp2-dr section{background:#fff;border:1px solid #e8ebf1;border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:6px}.sp2-dr h4{margin:0 0 2px;font-size:13px;font-weight:600;color:#14224a}
  .kv2r{display:flex;justify-content:space-between;gap:12px;font-size:12.5px}.kv2r span{color:#6d7794}.kv2r b{font-weight:500;color:#14224a;text-align:right}.sp2-flags{display:flex;flex-wrap:wrap;gap:4px}
  .sp2-life{list-style:none;margin:0 0 12px;padding:0;display:flex;flex-direction:column;gap:0}.sp2-life li{position:relative;padding:4px 0 10px 22px;display:flex;flex-direction:column;font-size:12.5px;color:#8a93a6}.sp2-life li::before{content:'';position:absolute;left:4px;top:8px;width:9px;height:9px;border-radius:50%;background:#d6dbe4}.sp2-life li::after{content:'';position:absolute;left:8px;top:18px;bottom:0;width:1px;background:#e3e7ee}.sp2-life li:last-child::after{display:none}
  .sp2-life li.ok::before{background:#163a7f}.sp2-life li b{color:#14224a;font-weight:600}.sp2-life li:not(.ok) b{color:#8a93a6;font-weight:500}
  .sp2-as{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));border:1px solid #e8ebf1;border-radius:8px;margin-bottom:12px}.sp2-as>*{display:flex;flex-direction:column;gap:2px;padding:10px 14px;border-left:1px solid #e8ebf1;color:inherit;text-decoration:none}.sp2-as>*:first-child{border-left:0}.sp2-as a:hover{background:#f8f9fc}.sp2-as span{font-size:12px;color:#6d7794}.sp2-as b{font-size:18px;font-weight:600;color:#14224a}
  .sp2-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}.sp2-cal .hd{font-size:11.5px;color:#6d7794;text-align:center}
  .sp2-cd{display:flex;flex-direction:column;gap:2px;padding:8px;border-radius:8px;border:1px solid #e8ebf1;min-height:52px}.sp2-cd b{font-size:13px;color:#14224a}.sp2-cd i{font-style:normal;font-size:11px;color:#6d7794}
  .sp2-cd.in{background:#f2faf5;border-color:#d5efe0}.sp2-cd.late{background:#fff7ed;border-color:#fde4c4}.sp2-cd.absent,.sp2-cd.nci{background:#fdf2f2;border-color:#f6d5d5}.sp2-cd.leave{background:#eef3fd;border-color:#d7e2f8}.sp2-cd.off{background:#f6f7f9}.sp2-cd.dim{opacity:.35}
  @media (max-width:1100px){.sp2-g2,.sp2-g3,.sp2-j{grid-template-columns:minmax(0,1fr)}.sp2-fd{grid-template-columns:repeat(3,minmax(0,1fr))}.sp2-as{grid-template-columns:repeat(3,minmax(0,1fr))}.sp2-as>*:nth-child(4){border-left:0}.sp2-as>*:nth-child(n+4){border-top:1px solid #e8ebf1}}
  @media (max-width:640px){.sp2-tpr{grid-template-columns:100px minmax(0,1fr) 44px}.sp2-tpr .v{display:none}.sp2-inc,.sp2-prod,.sp2-bs{grid-template-columns:repeat(2,minmax(0,1fr))}.sp2-why ul{grid-template-columns:minmax(0,1fr)}.sp2-stop{grid-template-columns:40px minmax(0,1fr)}.sp2-stop .e{grid-column:2;justify-content:flex-start}.sp2-tabs{overflow-x:auto}.sp2-cal{gap:3px}.sp2-cd i{display:none}}
  `);


  /* ---------- beat-plan editing extras shared by the SE profile and Beat Plans ---------- */
  P.A.spAddCallSave = (d) => { const s = D.seById[d.se]; const b = D.beats[s.id]; const v = P.vals('.modal'); const m = D.mechById[v.mech]; if (!m) { P.toast('Choose a customer', { err: 1 }); return; }
    (b.xcalls = b.xcalls || []).push({ mech: m.id, t: v.t || fmtMin(D.nowMin + 30), obj: v.obj || 'Manager priority call' }); b.version++; b.dirty = true; b.ack = false; b.history.push({ v: b.version, at: P.clock(), by: D.manager.name, note: 'Added call · ' + m.name });
    P.S.modal = null; P.toast('Call to ' + esc(m.name) + ' added · publish to notify ' + esc(s.name.split(' ')[0])); };
  P.A.spNoteSave = (d) => { const b = D.beats[d.se]; const t = d.clear ? '' : (P.vals('.modal').t || '').trim(); b.note = t ? { t, by: D.manager.name, at: P.clock() } : null; b.version++; b.dirty = true; b.ack = false; b.history.push({ v: b.version, at: P.clock(), by: D.manager.name, note: t ? 'Updated Manager instructions' : 'Removed Manager instructions' }); P.S.modal = null; P.toast('Saved · publish to notify the SE'); };

  /* exports for Beat Plans & Field Tracking (one shared Today’s beat / Journey component) */
  const spX = (s) => ({ al: alertsOf(s.id), myMechs: mechsOf([s]), ints: intBySe(s.id), orders: ordBySe(s.id) });
  P.spBeat = (seId, o) => { fresh(); model(); const s = D.seById[seId]; return sp2Beat(s, { q: { sub: (o && o.sub) || null }, hb: o && o.hb }, spX(s)); };
  P.spJourney = (seId) => { fresh(); model(); const s = D.seById[seId]; return sp2Journey(s, { q: {} }, spX(s)); };
  P.spCallPlan = (seId) => { const s = D.seById[seId]; return spCallPlan(s, spX(s)); };
  P.spAttHist = attHist; P.spMechFlags = (m) => mechFlags(m); P.spReorderDue = (m) => reorderDue(m); P.spKm = km; P.spFmtMin = fmtMin; P.spVT = VT2;
  P.css(`.sp2-note{display:flex;gap:10px;align-items:flex-start;background:#fff8e6;border:1px solid #f6e3b0;border-radius:8px;padding:9px 12px;margin-bottom:8px;font-size:12.5px;color:#5b4a1a}.sp2-note svg{width:15px;height:15px;flex:none;margin-top:1px}.sp2-note p{margin:2px 0 0;color:#3a3220}
  .sp2-ver{display:flex;align-items:center;gap:6px;font-size:12px;color:#6d7794;margin-bottom:6px}.sp2-ver svg{width:13px;height:13px}`);


  /* ===== Brief 135dd500 · design-system alignment with Command Centre (section 18/500, cards r8 · #e8ebf1, AI gradient cards) ===== */
  P.css(`
  .r-team .hero2 h1,.r-beat .hero2 h1{color:#111a33}
  .r-team .tm5-ch h3,.r-team .card>.ch h2,.r-se .card>.ch h2,.r-se .tm5-ch h3,.r-beat .card>.ch h2,.r-beat .tm5-ch h3,.r-team .ts9-fh h3{font-size:18px!important;font-weight:500!important;color:#14224a!important;letter-spacing:-.012em;line-height:1.3;margin:0}
  .r-team .tm5-ch .sub,.r-team .card>.ch .sub,.r-se .card>.ch .sub,.r-beat .card>.ch .sub{font-size:13px;color:#6d7794;margin-top:3px;font-weight:400}
  .r-team section.card,.r-se section.card,.r-beat section.card{border-radius:8px;border-color:#e8ebf1}
  .r-team .tm5-ch,.r-team .card>.ch{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:14px}
  .r-team .tm5-ch .acts,.r-team .card>.ch .acts{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  /* More filters icon · same height/border as the other global filter buttons */
  .fbtn.tm-mf-ic{width:36px;min-width:36px;justify-content:center;padding:0;position:relative}.fbtn.tm-mf-ic svg{width:15px;height:15px;margin:0}
  .fbtn.tm-mf-ic .n{position:absolute;top:-6px;right:-6px;min-width:16px;height:16px;border-radius:8px;background:#163a7f;color:#fff;font-size:10px;font-weight:700;display:grid;place-items:center;padding:0 4px}
  /* cohort badge */
  .tm14-coh{display:inline-flex;align-items:center;gap:6px;height:22px;padding:0 9px;border-radius:999px;font-size:12px;font-weight:600;white-space:nowrap;line-height:1}.tm14-coh i{width:7px;height:7px;border-radius:50%;flex:none}
  /* composition 70 / recommended actions 30 */
  .app.r-team .page>.tm-stick{margin-top:4px!important}.r-team .tm13-two{display:grid!important;grid-template-columns:minmax(0,7fr) minmax(0,3fr);gap:16px;align-items:stretch;margin-bottom:4px}
  .r-team .tm13-two>section{margin:0!important;padding:18px 20px!important;display:flex;flex-direction:column}
  .r-team .tm13-comp .tm14-cbar{margin-bottom:14px}.r-team .tm13-comp .ts8-leg{margin-top:8px}
  .r-team .tm14-ct{display:flex;flex-direction:column;border:1px solid #eef0f4;border-radius:8px;overflow:hidden;margin-top:6px;flex:1}.r-team .tm14-ct .tm14-cr:not(.hd){flex:1}
  .r-team .tm14-cr{display:grid;grid-template-columns:1.3fr 1fr 1fr 1.2fr 1fr;align-items:center;gap:8px;padding:9px 14px;border-top:1px solid #eef0f4;color:#14224a;text-decoration:none;font-size:13px}
  .r-team .tm14-cr:first-child{border-top:0}.r-team a.tm14-cr:hover{background:#f7f9fd}
  .r-team .tm14-cr.hd{background:#f7f8fb;font-size:11.5px;font-weight:600;color:#6d7794;text-transform:uppercase;letter-spacing:.04em;padding:8px 14px}
  .r-team .tm14-cr>span:not(:first-child){text-align:right}.r-team .tm14-cr .neg{color:#c8423b;font-weight:600}
  .r-team .tm13-two .ts7-rec .ts7-ras{display:flex!important;flex-direction:column;gap:10px;flex:1}
  .r-team .tm13-two .ts7-rec .ts7-ra{height:auto;flex:1;justify-content:space-between;padding:10px 12px}
    .r-team .ts7-ra p{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  @media (max-width:1100px){.r-team .tm13-two{grid-template-columns:minmax(0,1fr)}}
  /* shared dropdown */
  .tm14-dd{position:relative;display:inline-flex}.tm14-dd .pop.tm14-ddp{position:absolute;right:0;left:auto;top:calc(100% + 6px);min-width:230px;z-index:40;padding:6px}
  .tm14-dd .pop.tm14-ddp.l{left:0;right:auto}
  .tm14-ddp .opt{display:grid;grid-template-columns:1fr auto 16px;align-items:center;gap:10px;padding:8px 10px;border-radius:6px;cursor:pointer;font-size:13px;color:#14224a}
  .tm14-ddp .opt:hover{background:#f4f7fe}.tm14-ddp .opt.sel{background:#eef3fd;font-weight:600}
  .tm14-ddp .opt .c{font-size:12px;color:#6d7794;font-weight:500}.tm14-ddp .opt .ck svg{width:14px;height:14px;color:#163a7f}
  /* All SEs section: heading → context → interventions → controls → table (table sits flush in the card) */
  .r-team .tm14-sec{padding:18px 20px 8px}
  .r-team .tm14-sec .tbl-wrap,.r-team .tm14-sec .twrap{border:0!important;box-shadow:none!important;border-radius:0!important;margin:0 -20px;background:transparent}
  .r-team .tm14-sec .tbar.tm-allbar{padding:0 20px 12px!important;margin:0!important;background:transparent!important;border:0!important;gap:8px}
  .r-team .tm14-iv{margin:0 0 16px;padding:14px 16px;border-radius:8px;border:1px solid #e6dcfb;background:radial-gradient(70% 150% at 0% 0%,rgba(154,108,242,.16) 0%,rgba(154,108,242,.06) 50%,rgba(154,108,242,0) 85%),radial-gradient(70% 150% at 100% 100%,rgba(245,183,80,.18) 0%,rgba(245,183,80,0) 75%),#fff}
  .r-team .tm14-ivh{display:flex;align-items:center;gap:8px;margin-bottom:10px;color:#7c4ddb}.r-team .tm14-ivh h4{margin:0;font-size:15px;font-weight:500;color:#14224a}
  .r-team .tm14-ivg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
  .r-team .tm14-ivc{background:rgba(255,255,255,.85);border-color:#ece6fb!important;justify-content:space-between}.r-team .tm14-ivc .btn{align-self:flex-start;margin-top:4px}
  .r-team .tm14-ivc.on{border-color:#9a6cf2!important;box-shadow:0 0 0 1px #9a6cf2 inset}
  @media (max-width:900px){.r-team .tm14-ivg{grid-template-columns:minmax(0,1fr)}}
.r-team .tm14-ctlrow{padding:0}.r-team .tm14-ctlrow .ts13-ctl{display:flex;align-items:center;gap:8px;width:100%;margin:0 0 12px}.r-team .tm14-ctlrow .ts13-ctl .sp{flex:1}.r-team .tm14-ctlrow .ts13-q{width:260px}
  .r-team .tm14-av .tm5-ch{margin:0;padding:18px 20px 12px}.r-team .tm14-av .tm14-ab{margin:0 20px 14px}
  .r-team .tm14-ab2{margin:0 0 16px}.r-team .tm14-ab2 .ts7-stack button{border:0;padding:0;display:flex;align-items:center;justify-content:center;color:#fff;font:700 12px Inter,system-ui,sans-serif;min-width:6px;cursor:pointer}.r-team .tm14-ab2 .ts7-stack button:hover{filter:brightness(.92)}.r-team .tm14-ab2 .ts7-stack button.on{box-shadow:inset 0 0 0 2px #14224a}
  .r-team .tm14-ab2 .ts8-leg{margin-top:8px}.r-team .tm14-ab2 .ts8-leg button{border:0;background:none;padding:2px 6px;border-radius:6px;font:inherit;font-size:13px;color:#4b5563;cursor:pointer;display:inline-flex;align-items:center;gap:6px}.r-team .tm14-ab2 .ts8-leg button:hover{background:#eef3fd}.r-team .tm14-ab2 .ts8-leg button.on{background:#e7effd}.r-team .tm14-ab2 .ts8-leg button:disabled{opacity:.5}.r-team .tm14-ab2 .ts8-leg i{width:8px;height:8px;border-radius:50%;display:inline-block}.r-team .tm14-ab2 .ts8-leg b{color:#14224a}
  .r-team .tm14-ab{display:flex;align-items:center;gap:16px;margin:0 0 14px;padding:10px 12px;border:1px solid #eef0f4;border-radius:8px;background:#fafbfd;flex-wrap:wrap}
  .r-team .tm14-abar{display:flex;flex:0 0 220px;height:10px;border-radius:5px;overflow:hidden;gap:2px;background:#eef0f4}.r-team .tm14-abar button{border:0;padding:0;cursor:pointer;min-width:4px}.r-team .tm14-abar button.on{outline:2px solid #14224a;outline-offset:-2px}
  .r-team .tm14-aleg{display:flex;flex-wrap:wrap;gap:4px 14px;flex:1}
  .r-team .tm14-aleg button{display:inline-flex;align-items:center;gap:6px;border:0;background:none;padding:3px 6px;border-radius:6px;font:inherit;font-size:12.5px;color:#4b5563;cursor:pointer}.r-team .tm14-aleg button:hover{background:#eef3fd}.r-team .tm14-aleg button.on{background:#e7effd;color:#14224a}.r-team .tm14-aleg button:disabled{opacity:.5;cursor:default}
  .r-team .tm14-aleg i{width:8px;height:8px;border-radius:50%}.r-team .tm14-aleg b{color:#14224a;font-weight:600}
  .r-team .tm14-av .av-ln{padding:6px 2px}
  .r-team .av-li.tm14-li{display:flex;flex-direction:column;align-items:stretch;gap:3px;padding:10px 12px;margin:0 0 6px;border:1px solid #eef0f4;border-radius:8px;background:#fff;text-align:left;width:100%}
  .r-team .av-li.tm14-li:hover{background:#f7f9fd}
  .r-team .av-li.tm14-li .r1{display:flex;align-items:baseline;gap:8px}.r-team .av-li.tm14-li .nm{font-size:13.5px;font-weight:600;color:#14224a;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .r-team .av-li.tm14-li .vv{font-size:12px;color:#6d7794;white-space:nowrap}.r-team .av-li.tm14-li .vv b{color:#14224a;font-weight:600}
  .r-team .av-li.tm14-li .r2{font-size:12px;color:#6d7794}
  .r-team .av-li.tm14-li .r3{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px}
  .r-team .av-li.tm14-li .r3 .lg{color:#6d7794}.r-team .av-li.tm14-li .r3 .lg.stale,.r-team .av-li.tm14-li .r3 .lg.none{color:#b45309}
  .r-team .tm14-lst{display:inline-flex;align-items:center;height:20px;padding:0 8px;border-radius:999px;background:#f1f3f7;color:#4b5563;font-size:11.5px;font-weight:600}
  .r-team .tm14-lst.pos{background:#e8f6ee;color:#15803d}.r-team .tm14-lst.warn{background:#fdf1dc;color:#9a5b05}.r-team .tm14-lst.crit{background:#fde8e6;color:#b42318}
  .r-team .av-li.tm14-li .r4{display:flex;align-items:center;gap:5px;font-size:12px;color:#b42318;font-weight:500}
  .r-team .av-li.tm14-li.attn{background:linear-gradient(90deg,#fff3f2 0%,#fffafa 100%);border-color:#f6d4d0;box-shadow:inset 3px 0 0 #e5847a}
  .r-team .av-li.tm14-li.on{background:#eef3fd;border-color:#8fb0ec;box-shadow:inset 3px 0 0 #163a7f}
  .r-team .av-li.tm14-li.on.attn{box-shadow:inset 3px 0 0 #163a7f}
  .r-team .tm-allbar select.inp,.r-team .tm-allbar select{height:36px!important;border:1px solid #e3e7ef!important;border-radius:10px!important;font:600 12.5px Inter,system-ui,sans-serif!important;color:#333d55!important;width:auto!important;min-width:150px;background-color:#fff!important}
  .tm14-cio{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}.tm14-cio .sep{color:#a3acc4}.tm14-cio b{font-weight:500;color:#14224a}.tm14-cio b.warn{color:#b45309}
  .tm14-wk{display:inline-flex;align-items:center;height:20px;padding:0 7px;border-radius:999px;background:#e8f6ee;color:#15803d;font-size:11.5px;font-weight:600}
  .tm14-st{font-size:12.5px;color:#6d7794;white-space:nowrap}.tm14-st.warn{color:#b45309;font-weight:500}.tm14-st.crit{color:#c8423b;font-weight:500}
  .r-team #tm-roster td,.r-team .tm14-sec td{white-space:nowrap}
  `);


  /* SE profile (brief 135dd500 §13–21) */
  P.css(`
  .r-se .hero2 h1,.r-se .hero2 .ctx-per,.r-se .hero2 .hero2-per{display:none!important}
  .r-se .hero2{padding-bottom:14px!important}.r-se .hero2 .crumbs{margin-bottom:0}
  .r-se .sp2-acts{display:flex;align-items:center;gap:8px}.r-se .sp14-ib{width:34px;height:34px;padding:0;justify-content:center}.r-se .sp14-ib svg{width:16px;height:16px;margin:0}
  .r-se .sp2-id .nm{display:flex;align-items:center;gap:10px}
  .r-se .sp14-kpis{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:16px}
  .r-se .sp14-kpis .c5-kpi{padding:16px 18px 14px;min-height:0;height:100%;box-sizing:border-box}
  .r-se .sp14-kpis .c5-hero b{font-size:24px}.r-se .sp14-kpis .c5-hero b small{font-size:13px;color:#6d7794;font-weight:500;margin-left:2px}
  .r-se .sp14-kpis .c5-pace{margin-top:6px}
  @media (max-width:1100px){.r-se .sp14-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .r-se .sp14-g2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:stretch;margin-bottom:16px}
  .r-se .sp14-g2>section{margin:0!important;display:flex;flex-direction:column}
  .r-se .sp14-c{padding:18px 20px}
  .r-se .sp14-c .ch h2,.r-se .sp14-ai .ch h2{display:flex;align-items:center;gap:6px}
  .r-se .sp14-tp{display:flex;flex-direction:column;justify-content:space-around;flex:1;gap:14px}
  .r-se .sp14-tr{display:grid;grid-template-columns:120px minmax(0,1fr) 52px;grid-template-areas:"l v p" "b b b";align-items:baseline;gap:6px 10px}
  .r-se .sp14-tr .l{grid-area:l;font-size:13px;color:#4b5563}.r-se .sp14-tr .v{grid-area:v;font-size:13px;color:#6d7794;text-align:right}.r-se .sp14-tr .v b{color:#14224a;font-weight:600}
  .r-se .sp14-tr .p{grid-area:p;text-align:right;font-weight:600;font-size:13px}.r-se .sp14-tr .p.pos{color:#15803d}.r-se .sp14-tr .p.warn{color:#b45309}.r-se .sp14-tr .p.neg{color:#c8423b}
  .r-se .sp14-tr .b{grid-area:b;position:relative;height:8px;border-radius:4px;background:#eef0f4}
  .r-se .sp14-tr .b i{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:#163a7f}.r-se .sp14-tr .b i.warn{background:#e0a020}.r-se .sp14-tr .b i.neg{background:#d0574f}.r-se .sp14-tr .b i.pos{background:#1f9d55}
  .r-se .sp14-tr .b u{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:#14224a;border-radius:1px;text-decoration:none}
  .r-se .sp14-rf{display:inline-flex;align-items:center;gap:6px;border:1px solid #e8ebf1;background:#fff;border-radius:8px;height:30px;padding:0 10px;font:inherit;font-size:12.5px;color:#4b5563;cursor:pointer}.r-se .sp14-rf svg{width:14px;height:14px}.r-se .sp14-rf:hover{background:#f4f7fe}
  .r-se .sp14-tas{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0;flex:1;border:1px solid #eef0f4;border-radius:8px;overflow:hidden}
  .r-se .sp14-ta{display:flex;flex-direction:column;justify-content:center;gap:2px;padding:10px 14px;border-top:1px solid #eef0f4;border-left:1px solid #eef0f4;color:inherit;text-decoration:none;margin:-1px 0 0 -1px}
  .r-se .sp14-ta:hover{background:#f7f9fd}.r-se .sp14-ta span{font-size:12px;color:#6d7794}.r-se .sp14-ta b{font-size:17px;font-weight:600;color:#14224a}.r-se .sp14-ta b small{font-size:13px;color:#6d7794;font-weight:500}.r-se .sp14-ta b.pos{color:#15803d}.r-se .sp14-ta b.neg{color:#c8423b}.r-se .sp14-ta b.warn-t{color:#b45309}
  .r-se .sp14-ta i{font-style:normal;font-size:11.5px;color:#8a93a8}
  .r-se .sp14-ta:last-child:nth-child(odd){grid-column:1/-1}
  .r-se .sp14-ai{padding:16px 20px 18px;margin-bottom:16px;border-color:#e6dcfb!important;background:radial-gradient(70% 150% at 0% 0%,rgba(154,108,242,.16) 0%,rgba(154,108,242,.06) 50%,rgba(154,108,242,0) 85%),radial-gradient(70% 150% at 100% 100%,rgba(245,183,80,.18) 0%,rgba(245,183,80,0) 75%),#fff}
  .r-se .sp14-ai .ch{margin-bottom:12px}.r-se .sp14-ai .ch h2 svg{color:#7c4ddb}
  .r-se .sp14-aig{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
  .r-se .sp14-aic{display:flex;flex-direction:column;gap:5px;padding:12px 14px;border:1px solid #ece6fb;border-radius:8px;background:rgba(255,255,255,.88)}
  .r-se .sp14-aic b{font-size:13.5px;font-weight:600;color:#14224a}.r-se .sp14-aic p{margin:0;font-size:12.5px;line-height:1.45;color:#4b5563;flex:1}.r-se .sp14-aic .btn{align-self:flex-start;margin-top:4px}
  @media (max-width:900px){.r-se .sp14-aig,.r-se .sp14-g2{grid-template-columns:minmax(0,1fr)}}
  .r-se .sp14-fis{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));border:1px solid #eef0f4;border-radius:8px;overflow:hidden}
  .r-se .sp14-fi{display:flex;flex-direction:column;gap:2px;padding:12px 14px;border-left:1px solid #eef0f4}.r-se .sp14-fi:first-child{border-left:0}
  .r-se .sp14-fi span{font-size:12px;color:#6d7794}.r-se .sp14-fi b{font-size:17px;font-weight:600;color:#14224a}.r-se .sp14-fi b.pos{color:#15803d}.r-se .sp14-fi b.neg{color:#c8423b}.r-se .sp14-fi b.warn-t{color:#b45309}.r-se .sp14-fi i{font-style:normal;font-size:11px;color:#8a93a8}
  @media (max-width:1100px){.r-se .sp14-fis{grid-template-columns:repeat(3,minmax(0,1fr))}.r-se .sp14-fi:nth-child(4){border-left:0}.r-se .sp14-fi:nth-child(n+4){border-top:1px solid #eef0f4}}
  `);


  /* feedback 12 Nov: filter icon size, semantic KPI colours, AI-card CTAs, consistent section headings */
  P.css(`
  .fbtn.tm-mf-ic{width:38px!important;min-width:38px!important;padding:0!important;justify-content:center}.fbtn.tm-mf-ic svg{width:17px!important;height:17px!important;margin:0!important;flex:none}
  .c5-pace b.pos,.c5-pace .pos b{color:#15803d!important}.c5-pace b.neg{color:#c8423b!important}.c5-pace b.warn-t{color:#b45309!important}
  .r-team .ts7-ra .btn,.r-team .tm14-ivc .btn,.r-team .tm14-cta,.r-se .sp14-aic .btn,.r-beat .bx-ic2 .btn,.r-beat .bp-aic .btn,.r-beat .bx-gr3 .btn{height:32px!important;padding:0 14px!important;font-size:13px!important;font-weight:600!important;border-radius:8px!important;background:#fff!important;border:1px solid #c9d6f2!important;color:#163a7f!important;box-shadow:none!important;display:inline-flex!important;align-items:center;gap:6px;text-decoration:none!important;align-self:flex-start}
  .r-team .ts7-ra .btn:hover,.r-team .tm14-ivc .btn:hover,.r-se .sp14-aic .btn:hover,.r-beat .bx-ic2 .btn:hover,.r-beat .bp-aic .btn:hover,.r-beat .bx-gr3 .btn:hover{background:#f4f7fe!important}
  .r-team .tm14-ivc{min-height:150px;display:flex;flex-direction:column;gap:6px;padding:14px 16px!important}
  .r-team .tm14-ivc .w{display:flex;flex-direction:column}.r-team .tm14-ivc .w a{color:#14224a;text-decoration:none}.r-team .tm14-ivc .w a:hover{text-decoration:underline}.r-team .tm14-ivc .w b{font-size:14px;font-weight:600}.r-team .tm14-ivc .w span{font-size:12px;color:#6d7794}
  .r-team .tm14-ivc p{flex:1;margin:2px 0 6px!important;-webkit-line-clamp:3!important}
  `);


  /* one section-heading pattern for every tab (All SEs is the reference): 20 px inset · 18/500 ink · 12.5 muted context */
  P.css(`
  .app.r-team .page>.tm-stick~section.card,.app.r-team .page>.tm-stick~* section.card{padding:20px!important}
  .app.r-team .page>.tm-stick~section.card>.ch,.app.r-team .page>.tm-stick~* section.card>.ch,.app.r-team .page>.tm-stick~section.card>.tm5-ch,.app.r-team .page>.tm-stick~* section.card>.tm5-ch,.app.r-team .page>.tm-stick~section.card>.av-ih,.app.r-team .page>.tm-stick~* section.card>.av-ih{padding:0!important;margin:0 0 14px!important;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;border:0!important;background:none!important}
  .app.r-team .page>.tm-stick~section.card>.ch h2,.app.r-team .page>.tm-stick~* section.card>.ch h2,.app.r-team .page>.tm-stick~section.card>.tm5-ch h3,.app.r-team .page>.tm-stick~* section.card>.tm5-ch h3,.app.r-team .page>.tm-stick~section.card>.av-ih h3,.app.r-team .page>.tm-stick~* section.card>.av-ih h3{font-size:18px!important;font-weight:500!important;color:#14224a!important;line-height:1.3!important;letter-spacing:-.012em!important;margin:0!important}
  .app.r-team .page>.tm-stick~section.card>.ch .sub,.app.r-team .page>.tm-stick~* section.card>.ch .sub,.app.r-team .page>.tm-stick~section.card>.tm5-ch .sub,.app.r-team .page>.tm-stick~* section.card>.tm5-ch .sub,.app.r-team .page>.tm-stick~section.card>.av-ih .muted,.app.r-team .page>.tm-stick~* section.card>.av-ih .muted{font-size:12.5px!important;color:#6d7794!important;margin-top:3px!important;font-weight:400!important}
  `);


  /* tables sit edge-to-edge inside their section card, as in All SEs */
  P.css(`
  .app.r-team .page>.tm-stick~section.card>.tbl-wrap,.app.r-team .page>.tm-stick~* section.card>.tbl-wrap,.app.r-team .page>.tm-stick~section.card>.tscroll,.app.r-team .page>.tm-stick~* section.card>.tscroll{margin-left:-20px!important;margin-right:-20px!important;border-left:0!important;border-right:0!important;border-radius:0!important;box-shadow:none!important}
  .app.r-team .page>.tm-stick~section.card>.tbl-wrap:last-child,.app.r-team .page>.tm-stick~* section.card>.tbl-wrap:last-child{margin-bottom:-20px!important;border-bottom:0!important}
  .app.r-team #tm-terr>.tbl-wrap{border-top:1px solid #eef0f4!important}
  `);


  /* SE profile v15 (brief 22ff820c) */
  P.css(`
  /* All SEs: heading and toolbar share one row (toolbar sits right of the title) */
  @media (min-width:1180px){
    .app.r-team section.tm-all{position:relative}
    .app.r-team section.tm-all .tm-allbar{position:absolute;top:20px;right:20px;left:auto;width:auto;margin:0!important;padding:0!important;background:none!important;border:0!important;gap:8px}
    .app.r-team section.tm-all .tm-allbar>.sp{display:none}
    .app.r-team section.tm-all .tm-allbar{display:flex;align-items:center}.app.r-team section.tm-all .tm-allbar>*{position:relative;flex:none}.app.r-team section.tm-all .tm-allbar .tsearch{width:220px!important;min-width:0!important;max-width:220px!important;flex:none!important}.app.r-team section.tm-all .tm-allbar .tsearch input{width:100%!important;min-width:0!important}.app.r-team section.tm-all .tm-allbar select.inp{width:auto!important}
    .app.r-team section.tm-all>.tm5-ch{min-height:40px;margin-bottom:16px!important}
  }

  .r-se .pseg,.r-se .hero2 .pseg,main .r-se .pseg{display:none!important}
  .r-se .sp2 .ds-sh h3,.r-se .sp2 .card>.ch h2{font-size:18px!important;font-weight:500!important;color:#14224a!important;margin:0;line-height:1.3}
  .r-se .sp2 .card>.ch{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:14px}.r-se .sp2 .card>.ch .acts{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .r-se section.sp15-pi{padding:14px 20px!important;border:1px solid #e6dcfb!important;background:radial-gradient(70% 150% at 0% 0%,rgba(154,108,242,.16) 0%,rgba(154,108,242,.06) 50%,rgba(154,108,242,0) 85%),radial-gradient(70% 150% at 100% 100%,rgba(245,183,80,.18) 0%,rgba(245,183,80,0) 75%),#fff!important}
  .r-se .sp15-pih{display:flex;align-items:center;gap:10px;width:100%;border:0;background:none;padding:0;font:inherit;cursor:pointer;text-align:left}
  .r-se .sp15-pih .t{display:flex;align-items:center;gap:8px;font-size:17px;color:#14224a}.r-se .sp15-pih .t b{font-weight:500}.r-se .sp15-pih .t svg{color:#7c4ddb}
  .r-se .sp15-pih .s{font-size:12.5px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.r-se .sp15-pih .sp{flex:1}
  .r-se .sp15-pih .c{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;font-weight:600;color:#163a7f}.r-se .sp15-pih .c svg{width:13px;height:13px;transition:transform .15s}.r-se .sp15-pi:not(.col) .sp15-pih .c svg{transform:rotate(180deg)}
  .r-se .sp15-pig{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:12px}
  .r-se .sp15-pic{display:flex;flex-direction:column;gap:5px;padding:12px 14px;border:1px solid #ece6fb;border-radius:8px;background:rgba(255,255,255,.88)}.r-se .sp15-pic b{font-size:13.5px;font-weight:600;color:#14224a}.r-se .sp15-pic p{margin:0;flex:1;font-size:12.5px;line-height:1.45;color:#4b5563}
  .r-se .sp15-pic .btn{height:32px!important;padding:0 14px!important;font-size:13px!important;font-weight:600!important;border-radius:8px!important;background:#fff!important;border:1px solid #c9d6f2!important;color:#163a7f!important;align-self:flex-start;margin-top:4px;display:inline-flex;align-items:center;gap:6px;text-decoration:none}
  .r-se .sp15-kpis{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
  .r-se .sp15-kpis .c5-kpi{padding:16px 18px 14px!important;height:100%;box-sizing:border-box}.r-se .sp15-kpis .c5-hero b{font-size:26px}
  /* flat white KPI cards (design system §6.6): tone lives only in text and chips */.r-se .sp15-kpis .c5-kpi.pos,.r-se .sp15-kpis .c5-kpi.crit{background:#fff!important;border-color:var(--line,#e8ebf1)!important}
  .r-se .sp15-kpis .c5-kpi.crit .c5-hero>b{color:#14224a!important}
  .r-se .sp15-kpis .c5-pace b.pos{color:#15803d!important}.r-se .sp15-kpis .c5-pace b.crit{color:#c8423b!important}
  @media (max-width:1000px){.r-se .sp15-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .r-se .sp15-tp .sp14-tp{gap:16px}
  .r-se a.sp15-inc{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:16px;padding:10px 14px;border:1px solid #eef0f4;border-radius:8px;background:#fafbfd;color:#4b5563;text-decoration:none;font-size:13px}.r-se a.sp15-inc:hover{background:#f4f7fe}
  .r-se a.sp15-inc .d b{color:#14224a}.r-se a.sp15-inc .sp{flex:1}.r-se a.sp15-inc .go{color:#163a7f;font-weight:600;display:inline-flex;align-items:center;gap:4px}
  .r-se .sp15-sts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border:1px solid #eef0f4;border-radius:8px;overflow:hidden}
  .r-se .sp15-sts>div{display:flex;flex-direction:column;gap:2px;padding:12px 16px;border-left:1px solid #eef0f4}.r-se .sp15-sts>div:first-child{border-left:0}
  .r-se .sp15-sts span{font-size:12px;color:#6d7794}.r-se .sp15-sts b{font-size:16px;font-weight:600;color:#14224a}.r-se .sp15-sts b.pos{color:#15803d}.r-se .sp15-sts b.neg{color:#c8423b}.r-se .sp15-sts b.warn-t{color:#b45309}.r-se .sp15-sts i{font-style:normal;font-size:11.5px;color:#8a93a6}.r-se .sp15-sts i.warn-t{color:#b45309}
  .r-se .sp15-g2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:stretch}.r-se .sp15-g2>section{margin:0!important}
  .r-se .sp15-pb{margin-bottom:12px}.r-se .sp15-pb .h{display:flex;justify-content:space-between;font-size:13px;color:#4b5563;margin-bottom:5px}.r-se .sp15-pb .h b{color:#14224a}.r-se .sp15-pb .h b i{font-style:normal;color:#6d7794;font-weight:500}
  .r-se .sp15-pb .b{display:block;height:8px;border-radius:4px;background:#eef0f4;overflow:hidden}.r-se .sp15-pb .b i{display:block;height:100%;background:#1f9d55;border-radius:4px}
  .r-se .sp15-nx{display:flex;justify-content:space-between;gap:10px;padding-top:10px;border-top:1px solid #eef0f4;font-size:13px}.r-se .sp15-nx span{color:#6d7794}.r-se .sp15-nx b{color:#2d3fbf;font-weight:600;text-align:right}
  .r-se .sp15-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
  .r-se .sp15-al{display:flex;flex-direction:column;gap:8px}.r-se .sp15-ai{display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px 12px;border:1px solid #f6d4d0;border-radius:8px;background:#fffafa}
  .r-se .sp15-ai .ic{color:#c8423b}.r-se .sp15-ai b{display:block;font-size:13px;font-weight:600;color:#14224a}.r-se .sp15-ai span{font-size:12px;color:#6d7794}
  .r-se .sp15-rl{display:flex;flex-direction:column;border:1px solid #eef0f4;border-radius:8px;overflow:hidden}
  .r-se .sp15-r{display:grid;grid-template-columns:28px minmax(0,1fr) 56px 100px auto;gap:12px;align-items:center;padding:10px 14px;border-top:1px solid #f1f3f7;font-size:13px}.r-se .sp15-r:first-child{border-top:0}
  .r-se .sp15-r .n{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;background:#eef1f6;color:#14224a;font-size:11px;font-weight:700}.r-se .sp15-r.dn .n{background:#e7f6ee;color:#15803d}.r-se .sp15-r .n svg{width:12px;height:12px}
  .r-se .sp15-r.nx{background:#eef3fd}.r-se .sp15-r.nx .n{background:#2d3fbf;color:#fff}
  .r-se .sp15-r .m{display:flex;flex-direction:column;min-width:0}.r-se .sp15-r .m a{color:#14224a;text-decoration:none}.r-se .sp15-r .m span{font-size:12px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.r-se .sp15-r .m em{font-style:normal;color:#c8423b}
  .r-se .sp15-r .t{color:#4b5563;font-size:12.5px}.r-se .sp15-r .o{font-size:12px;color:#6d7794}
  .r-se .sp15-fd{display:flex;flex-wrap:wrap;gap:6px 24px;margin:-4px 0 12px;font-size:12.5px;color:#6d7794}.r-se .sp15-fd b{color:#14224a;margin-left:4px}.r-se .sp15-fd b.warn-t{color:#b45309}
  .r-se .sp15-vd{font-size:12px;color:#163a7f;font-weight:600;white-space:nowrap}
  @media (max-width:900px){.r-se .sp15-g2,.r-se .sp15-pig{grid-template-columns:minmax(0,1fr)}.r-se .sp15-sts{grid-template-columns:repeat(2,minmax(0,1fr))}}
  `);

  /* ===== 17 Nov My Team review (finalise pass) ===== */
  // Case priorities: a real mix instead of nearly every case reading Critical. Cases are ranked by their score
  // (category weight, persistence, impact); the top quarter stays Critical, the next third High, the rest Medium.
  function tmCal(all) {
    const xs = Object.values(all).filter((c) => c && !c.off).sort((a, b) => b.score - a.score); const n = xs.length;
    const nc = Math.max(1, Math.round(n * 0.2)), nh = Math.max(nc + 1, Math.round(n * 0.45));
    xs.forEach((c, i) => { const lv = i < nc ? 'crit' : i < nh ? 'high' : 'med'; c.lv = lv; c.level = LVC[lv][0]; c.act = lv === 'crit' ? 'call' : 'nudge'; });
  }
  const UCHK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 4 1.5"/><path d="m16 18 2 2 4-4"/></svg>';
  function tmIcon(html, svg) { return html.replace(/<span class="c5-ic">[\s\S]*?<\/svg><\/span>/, `<span class="c5-ic">${svg}</span>`); }
  // one status language everywhere on this page: Doing well · Behind · Needs help
  function tmSt(s) {
    const c = P.tmCaseOpen(s); if (c && (c.lv === 'crit' || c.lv === 'high')) return ['Needs help', 'crit'];
    const ms = s.band !== 'new' && sv(s, 'tgt') > 0 && !offDuty(s); if (!ms) return ['Not measured', ''];
    return paceP(s) < 1 ? ['Behind', 'warn'] : ['Doing well', 'pos'];
  }
  const tmStT = (st) => `<span class="tmx-pri ${st[1] === 'crit' ? 'crit' : st[1] === 'warn' ? 'high' : st[1] === 'pos' ? 'ok' : 'med'}">${esc(st[0])}</span>`;
  const PRI_T = { crit: ['Critical', 'neg'], high: ['High', 'warn'], med: ['Medium', 'out'] };
  function tmPri(c) { if (!c) return '<span class="tmx-pri none">—</span>'; const t = PRI_T[c.lv]; return `<span class="tmx-pri ${c.lv}">${t[0]}</span>`; }
  function tmBuy(s) { const cw = TXW[P.per().key] || TXW.mtd; const set = new Set(s.mechs || []); const b = new Set(); ordBySe(s.id).forEach((o) => { if (!o.kam && o.status !== 'Cancelled' && o.daysAgo >= cw[0] && o.daysAgo <= cw[1] && set.has(o.mech)) b.add(o.mech); }); return [b.size, set.size]; }
  const tmAct = (s, c) => `<span class="tmx-acts" data-stop="1"><button type="button" class="btn sm icon" data-act="call" data-se="${esc(s.id)}"${c ? ` data-tmcase="${esc(s.id)}"` : ''} title="Call ${esc(s.name)}" aria-label="Call ${esc(s.name)}">${P.ic('phone')}</button><button type="button" class="btn sm icon" data-act="modal" data-n="nudge" data-ses="${esc(s.id)}" data-text="${esc(c ? c.p.msg : `Hi ${s.name.split(' ')[0]}, checking in on your numbers today. Anything I can help with?`)}"${c ? ` data-tmcase="${esc(s.id)}"` : ''} title="Send nudge" aria-label="Send nudge to ${esc(s.name)}">${P.ic('send')}</button></span>`;
  const tmWho = (s) => `<span class="tmx-who">${P.av(s.name, s.photo, 'sm')}<span><b>${esc(s.name)}</b><small>${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))}${s.cohort && s.cohort !== 'None' ? ' · ' + esc(s.cohort) : ''}</small></span></span>`;
  const tmAi = (t) => `<div class="ds-ai ai-sum na14-ai" role="note">${P.ic('sparkle').replace('<svg ', '<svg style="width:15px;height:15px;flex:none" ')}<span>${t}</span></div>`;
  const slug = (t) => String(t).replace(/[^a-z0-9]+/gi, '-');
  P.A.tmxJump = (d, el, ev) => { if (ev && ev.preventDefault) ev.preventDefault(); const t = typeof document !== 'undefined' && document.getElementById('tmx-' + d.g); if (t) { const db = t.closest('.db'); if (db) db.scrollTop = db.scrollTop + t.getBoundingClientRect().top - db.getBoundingClientRect().top - 8; } return false; };
  P.A.tmxGo = (d) => { P.S.modal = null; P.go(d.href); return false; };
  // Needs attention KPI → centre pop-up: one open case per SE, grouped by priority, most urgent first
  P.modals.tmAttM = () => {
    fresh(); const ses = localFilter(P.ses(), P.R.q || {}); const cs = P.tmCases(ses);
    if (!cs.length) return { wide: 1, title: 'Needs attention', body: P.empty('Nothing needs your attention', 'No SE has an open case for the selected filters.', 'check') };
    const G = ['crit', 'high', 'med'].map((lv) => [lv, cs.filter((c) => c.lv === lv)]).filter((g) => g[1].length);
    const byCat = Object.entries(P.groupBy(cs, (c) => CC[c.cat][1])).sort((a, b) => b[1].length - a[1].length)[0];
    const top = cs[0]; const B = (x) => `<b>${x}</b>`;
    const ai = tmAi(`${B(P.num(cs.length))} SEs have an open case, ${B(P.num(G.find((g) => g[0] === 'crit') ? G.find((g) => g[0] === 'crit')[1].length : 0))} critical. ${byCat && byCat[1].length >= 2 ? `${B(esc(byCat[0]))} is the most common reason (${P.num(byCat[1].length)}). ` : ''}Start with ${B(esc(top.se.name))}: ${esc(top.p.issue.toLowerCase())}.`);
    const chips = `<div class="na14-chips">${G.map(([lv, xs]) => `<a class="na14-chip" href="#" data-act="tmxJump" data-g="${lv}">${PRI_T[lv][0]} <b>${P.num(xs.length)}</b></a>`).join('')}</div>`;
    const row = (c) => { const s = c.se; return `<div class="tmx-r tmx-ra" role="button" tabindex="0" data-act="tmxGo" data-href="${esc(P.L.se(s.id))}">${tmWho(s)}<span class="tmx-w"><b>${esc(c.p.issue)}</b><small>${esc(c.p.impact || c.p.since || '')}</small></span>${tmPri(c)}${tmAct(s, c)}</div>`; };
    const groups = G.map(([lv, xs]) => `<section class="na14-g" id="tmx-${lv}"><div class="na14-gh"><b>${PRI_T[lv][0]}</b><span>${P.num(xs.length)} SE${xs.length === 1 ? '' : 's'}</span></div>${xs.map(row).join('')}</section>`).join('');
    return { wide: 1, title: `Needs attention · ${P.num(cs.length)} SEs`, sub: 'One open case per SE · most urgent first', body: `<div class="na14 tmx">${ai}${chips}${groups}</div>`,
      foot: `<a class="btn" href="#/team${P.qs({ view: 'all', qf: 'attn', to: 'all' })}" data-act="close" data-w="modal">Show in All SEs</a>` };
  };
  // Team composition: a bar segment or cohort row → centre pop-up with that cohort's SEs and how each is doing
  P.modals.tmCohM = (m) => {
    fresh(); const c = m.c; const base = (P.S.f && P.S.f.cohort && P.S.f.cohort.length) ? localFilter(D.ses.filter((s) => P.seOK(s, Object.assign({}, P.S.f, { cohort: [] }))), P.R.q || {}) : localFilter(P.ses(), P.R.q || {});
    const xs = base.filter((s) => s.cohort === c); const lab = c === 'None' ? 'No target' : c + ' cohort';
    if (!xs.length) return { wide: 1, title: lab, body: P.empty('No SEs in this cohort', 'Nobody in the selected geography is in this cohort.', 'users') };
    const rows = xs.map((s) => { const st = tmSt(s); const m0 = M(s); const [b, a] = tmBuy(s); return { s, st, ach: m0.tgt ? m0.ach : null, g: m0.gmv, t: m0.tgt, b, a, c: P.tmCaseOpen(s) }; });
    const ORD = ['Needs help', 'Behind', 'Doing well', 'Not measured'];
    const G = ORD.map((k) => [k, rows.filter((r) => r.st[0] === k).sort((x, y) => (x.ach == null) - (y.ach == null) || (x.ach || 0) - (y.ach || 0))]).filter((g) => g[1].length);
    const cnt = (k) => (G.find((g) => g[0] === k) || [0, []])[1].length; const B = (x) => `<b>${x}</b>`;
    const T = P.sum(rows, (r) => r.t || 0), A = P.sum(rows.filter((r) => r.t), (r) => r.g); const lo = rows.filter((r) => r.ach != null).sort((x, y) => x.ach - y.ach)[0];
    const ai = tmAi(`${esc(lab)} is at ${B(P.pct(T ? A / T : 0))} of target. ${B(P.num(cnt('Doing well')))} doing well, ${B(P.num(cnt('Behind')))} behind and ${B(P.num(cnt('Needs help')))} need help${lo ? `; lowest is ${B(esc(lo.s.name))} at ${P.pct(lo.ach)}` : ''}.`);
    const chips = `<div class="na14-chips">${G.map(([k, ys]) => `<a class="na14-chip" href="#" data-act="tmxJump" data-g="${slug(k)}">${k} <b>${P.num(ys.length)}</b></a>`).join('')}</div>`;
    const hd = `<div class="tmx-r tmx-rc hd"><span>SE</span><span>Target achieved</span><span>Retail GMV</span><span>Buying customers</span><span>Status</span><span></span></div>`;
    const row = (r) => `<div class="tmx-r tmx-rc" role="button" tabindex="0" data-act="tmxGo" data-href="${esc(P.L.se(r.s.id))}">${tmWho(r.s)}<span class="tmx-n">${r.ach == null ? '<b class="muted">N/A</b>' : `<b class="${r.st[1] === 'crit' ? 'neg' : ''}">${P.pct(r.ach)}</b><i class="tmx-bar"><i style="width:${Math.min(100, (r.ach || 0) * 100).toFixed(0)}%"></i></i>`}</span><span class="tmx-n"><b>${P.inr(r.g)}</b>${r.t ? `<small>/ ${P.inr(r.t)}</small>` : ''}</span><span class="tmx-n"><b>${P.num(r.b)} / ${P.num(r.a)}</b></span><span>${tmStT(r.st)}</span>${tmAct(r.s, r.c)}</div>`;
    const groups = G.map(([k, ys]) => `<section class="na14-g" id="tmx-${slug(k)}"><div class="na14-gh"><b>${k}</b><span>${P.num(ys.length)} SE${ys.length === 1 ? '' : 's'}</span></div>${ys.map(row).join('')}</section>`).join('');
    return { wide: 1, title: `${esc(lab)} · ${P.num(xs.length)} SEs`, sub: `${esc(P.per().label)} · weakest first`, body: `<div class="na14 tmx">${ai}${chips}<div class="tmx-tbl">${hd}${groups}</div></div>`,
      foot: `<a class="btn" href="#/team${P.qs({ view: 'all', cohort: c })}" data-act="close" data-w="modal">Show in All SEs</a>` };
  };
  P.css(`
  .app.r-team .main .tm12-kpis .c5-kpi.crit{background:#fff!important;border-color:var(--line,#e8ebf1)!important}
  .app.r-team .main .tm12-kpis .c5-kpi.crit .c5-hero>b.num{color:#c8423b!important}
  .app.r-team .main .tm12-kpis .tm-neg,.app.r-team .main .tm12-kpis .tm-neg b{color:#c8423b!important}
  .modal.wide:has(.tmx){width:min(1080px,calc(100vw - 48px));max-height:calc(100vh - 64px)}
  .tmx-r{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1.5fr) 92px 76px;align-items:center;gap:16px;padding:12px 4px;border-bottom:1px solid #f1f3f7;cursor:pointer}
  .tmx-r:hover{background:#f8faff}
  .tmx-rc{grid-template-columns:minmax(0,1.4fr) 140px 150px 130px 110px 76px}
  .tmx-r.hd{cursor:default;padding:0 4px 8px;font-size:11.5px;font-weight:500;color:#6d7794;text-transform:uppercase;letter-spacing:.04em;border-bottom:1px solid #eef0f4}.tmx-r.hd:hover{background:none}
  .tmx-tbl{display:flex;flex-direction:column;gap:16px}.tmx-tbl .na14-gh{padding-top:4px}
  .tmx-who{display:flex;align-items:center;gap:10px;min-width:0}.tmx-who>span{display:flex;flex-direction:column;min-width:0}.tmx-who b{font-size:13.5px;font-weight:500;color:#111a33;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tmx-who small{font-size:12px;color:#6d7794}
  .tmx-w{display:flex;flex-direction:column;gap:2px;min-width:0}.tmx-w b{font-size:13px;font-weight:500;color:#111a33}.tmx-w small{font-size:12px;color:#6d7794}
  .tmx-n{display:flex;flex-direction:column;gap:4px;font-variant-numeric:tabular-nums}.tmx-n b{font-size:13px;font-weight:600;color:#111a33}.tmx-n b.neg{color:#c8423b}.tmx-n small{font-size:12px;color:#6d7794}
  .tmx-bar{display:block;height:4px;width:90px;border-radius:99px;background:#eef0f4;overflow:hidden}.tmx-bar>i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#9db7ec,#3d63b8)}
  .tmx-acts{display:inline-flex;gap:6px;justify-content:flex-end}.tmx-acts .btn.icon{width:32px;height:32px;padding:0;display:grid;place-items:center}.tmx-acts .btn.icon svg{width:15px;height:15px}
  .tm-ot{display:inline-flex;flex-direction:column;align-items:flex-start;gap:3px}.tm-ot small{font-size:11.5px;color:#6d7794;white-space:nowrap}
  .tmx-pri{display:inline-flex;align-items:center;justify-self:start;height:22px;padding:0 9px;border-radius:99px;font-size:11.5px;font-weight:500;white-space:nowrap}
  .tmx-pri.crit{color:#b42318;background:#fdecea}.tmx-pri.high{color:#b45309;background:#fff4e5}.tmx-pri.med{color:#4a5571;background:#f1f3f7}.tmx-pri.none{color:#9aa3b8}.tmx-pri.ok{color:#15803d;background:#e9f7ef}
  @media (max-width:760px){.tmx-r,.tmx-rc{grid-template-columns:minmax(0,1fr) auto}.tmx-r>:not(.tmx-who):not(.tmx-acts){grid-column:1}.tmx-r.hd{display:none}}
  `);
  P.css(`
  .r-team .ts7-rec .ts7-ra .h .ra-t{font-size:13.5px;font-weight:400;line-height:1.4;color:#14224a;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-wrap:pretty}
  .r-team .ts7-rec .ts7-ra .h .ra-t b{font-weight:600;font-size:inherit;display:inline;-webkit-line-clamp:none}
  `);
  // All SEs: the attention column answers the Issues filter that is selected, and never repeats the issue in its sub-line
  let TMQF = 'all';
  const TMQF_L = { pace: 'Behind pace', noact: 'Activity today', lowconv: 'Conversion', high: 'Performance', cin: 'Needs attention' };
  function caseSub(c) {
    const p = c.p; const dig = (t) => (String(t).match(/\d+/) || [''])[0];
    if (c.cat === 'partnr') return p.title.replace(/^Partnr share /, '').replace(/^./, (x) => x.toUpperCase());
    if (c.cat === 'conversion') return p.title;
    if (c.cat === 'inactivity') return p.since;
    return p.impact || p.since;
  }
  function tmQfCell(s) {
    if (s.att.status === 'leave' || s.att.status === 'off') return '';
    if (TMQF === 'pace') { const ms = s.band !== 'new' && sv(s, 'tgt') > 0 && !offDuty(s); if (!ms) return '<span class="tmg-n none">Not measured</span>'; const pc = paceP(s); const gap = Math.max(0, sv(s, 'tgt') - sv(s, 'gmv'));
      return `<div class="tmg-n ${pc < RED() ? 'crit' : 'med'}"><b>${pc < 1 ? `At ${P.pct(pc)} of expected` : `Ahead at ${P.pct(pc)}`}</b><i>${pc < 1 ? `${P.inr(gap)} behind / ${P.inr(sv(s, 'tgt'))} by now` : 'On pace'}</i></div>`; }
    if (TMQF === 'noact') { const v = sv(s, 'visitsC', 'today'), c = sv(s, 'calls', 'today');
      return `<div class="tmg-n ${s.att.status === 'absent' || s.att.status === 'nci' ? 'crit' : 'med'}"><b>${s.att.status === 'nci' ? 'Not checked in' : s.att.status === 'absent' ? 'Absent' : 'No visit or call yet'}</b><i>${s.att.status === 'nci' || s.att.status === 'absent' ? 'Planned visits on hold' : `Checked in ${clk(s.att.time)}`}</i></div>`; }
    if (TMQF === 'lowconv') { const o = sv(s, 'orders'), v = sv(s, 'visitsC');
      return `<div class="tmg-n med"><b>${P.num(o)} orders / ${P.num(v)} visits</b><i>Team median ${P.pct(model().base.medConv)}</i></div>`; }
    if (TMQF === 'high') return `<div class="tmg-n none"><b>${P.pct(M(s).ach)} of target</b><i>${P.inr(sv(s, 'gmv'))} / ${P.inr(M(s).tgt)}</i></div>`;
    return '';
  }
  // All SEs: title and toolbar on one line, toolbar flush with the table's right edge (same 20px inset as the title on the left)
  P.css(`
  @media (min-width:1180px){
    .app.app.r-team section.tm-all>.tm5-ch{height:36px!important;min-height:36px!important;display:flex!important;align-items:center!important;margin:0!important}
    .app.app.r-team section.tm-all .tbl-wrap>.tbar.tm-allbar{padding-right:0!important;align-items:center!important}
  }
  .app.app.r-team #tbl-tm-roster td .tmg-n .tmc-pd{display:none}.app.app.r-team #tbl-tm-roster td .tmg-n>b,.app.app.r-team #tbl-tm-roster td .tmg-n>i{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;max-width:100%}
  .app.app.r-team #tbl-tm-roster td:has(.tmx-pri){overflow:visible;text-overflow:clip}
  .app.app.r-team section.tm-all #tbl-tm-roster thead th{white-space:nowrap!important;line-height:1.3;vertical-align:middle!important;padding-left:12px!important;padding-right:12px!important;overflow:hidden;text-overflow:ellipsis}.app.app.r-team section.tm-all #tbl-tm-roster td{padding-left:12px!important;padding-right:12px!important}
  .app.app.r-team section.tm-all #tbl-tm-roster thead th{padding-left:10px!important;padding-right:10px!important;overflow:visible!important;text-overflow:clip!important}.app.app.r-team section.tm-all #tbl-tm-roster thead th .ar{margin-left:3px}.app.app.r-team section.tm-all #tbl-tm-roster table.t{min-width:1090px!important}.app.app.r-team section.tm-all #tbl-tm-roster .tscroll{overflow-x:auto!important}.app.app.r-team section.tm-all #tbl-tm-roster th[data-k=name]{width:13.5%!important}.app.app.r-team section.tm-all #tbl-tm-roster th[data-k=sales]{width:10.5%!important}.app.app.r-team section.tm-all #tbl-tm-roster th[data-k=pgmv]{width:11%!important}.app.app.r-team section.tm-all #tbl-tm-roster th[data-k=cust]{width:15.5%!important}.app.app.r-team section.tm-all #tbl-tm-roster th[data-k=field]{width:14%!important}.app.app.r-team section.tm-all #tbl-tm-roster th[data-k=flag]{width:17%!important}.app.app.r-team section.tm-all #tbl-tm-roster th[data-k=pri]{width:9.5%!important}
  @media (min-width:1180px){.app.app.app.r-team section.tm-all.tm-allc>.tbar.tm-allbar.tm-allbar-c{position:absolute!important;top:0px!important;right:20px!important;left:auto!important;margin:0!important;padding:0!important;min-height:0!important;width:auto!important}.app.app.r-team section.tm-all.tm-allc>.tm5-ch{padding-left:20px!important}}
  `);
  P.after.push(() => { try { if (P.R.name !== 'team') return; const sec = document.querySelector('section.tm-all'); const ch = sec && sec.querySelector(':scope > .tm5-ch'); const bar = sec && sec.querySelector('.tbar.tm-allbar'); if (!ch || !bar || getComputedStyle(ch).position !== 'absolute') return;
    const ctl = [...bar.children].find((e) => e.offsetHeight > 20) || bar; ch.style.top = '0px'; const base = ch.getBoundingClientRect().top; const want = ctl.getBoundingClientRect().top + ctl.offsetHeight / 2 - 18; ch.style.setProperty('top', (want - base) + 'px', 'important'); } catch (e) { /* headless */ } });
  // Territory performance: performance and cluster filters on the table toolbar (table and cards share them)
  P.S.tm.tpf = P.S.tm.tpf || 'all'; P.S.tm.tcl = P.S.tm.tcl || 'all';
  const TPF = [['all', 'All'], ['behind', 'Behind pace'], ['onpace', 'On pace'], ['ahead', 'Ahead']];
  const rowCl = (r) => { const g = P.S.tm.grp; return g === 'store' ? (D.storeById[r.id] || {}).cluster : g === 'city' ? (D.cityById[r.id] || {}).cluster : g === 'cluster' ? r.id : null; };
  function tmTF(list) {
    const f = P.S.tm.tpf, c = P.S.tm.tcl;
    return list.filter((r) => (f === 'all' || (f === 'behind' ? r.pace < 0.995 : f === 'onpace' ? r.pace >= 0.995 && r.pace < 1.05 : r.pace >= 1.05)) && (c === 'all' || P.S.tm.grp === 'cohort' || P.S.tm.grp === 'cluster' || rowCl(r) === c));
  }
  function tmTFdd() {
    const cls = P.scopeClusters ? P.scopeClusters() : []; const g = P.S.tm.grp;
    const perf = ddF('tmtpf', 'Performance', TPF.map(([k, l]) => [k, l]), P.S.tm.tpf, 'tmTpf', { on: P.S.tm.tpf !== 'all', left: 1 });
    const cl = false && (g === 'store' || g === 'city') ? ddF('tmtcl', 'Cluster', [['all', 'All']].concat(cls.map((x) => [x.id, x.full || x.id])), P.S.tm.tcl, 'tmTcl', { on: P.S.tm.tcl !== 'all', left: 1 }) : '';
    // 24 Nov user: the territory table works at city level too · one toggle, City or Dark store
    const lvT = `<div class="pseg tm-lvt" role="tablist" aria-label="Level">${[['city', 'City'], ['store', 'Dark store']].map(([v, l]) => `<button type="button" role="tab" class="${g === v ? 'on' : ''}" aria-selected="${g === v}" data-act="tmLv" data-v="${v}">${l}</button>`).join('')}</div>`;
    return `<span class="tm-tfdd">${lvT}${cl}${perf}</span>`;
  }
  P.A.tmLv = (d) => { P.C.tmGby(d.v); };
  P.C.tmTpf = (v) => { P.S.tm.tpf = v; P.S.tm.tp = 0; };
  P.C.tmTcl = (v) => { P.S.tm.tcl = v; P.S.tm.tp = 0; };
  P.css(`
  .r-team .ts13-ctl .tm-tfdd{display:inline-flex;gap:8px;align-items:center}
  .r-team .tm-ins .linkbtn.tm-ins-l{display:inline-flex;align-items:center;gap:4px;font-weight:500;color:#163a7f;white-space:nowrap;flex:none}.r-team .tm-ins .linkbtn.tm-ins-l svg{width:13px;height:13px}
  .r-team .tm-ins .linkbtn.tm-ins-l+.linkbtn.tm-ins-l{margin-left:14px}
  .r-team .ts7-tbl td .tmx-pri{font-variant-numeric:tabular-nums}
  `);
  P.css(`
  .app.r-team #tm-terr .ts7-tbl table.t thead th:not(.nm){white-space:normal!important;line-height:1.3;vertical-align:bottom}
  .app.r-team #tm-terr .ts7-tbl table.t{width:100%}
  .app.r-team #tm-terr .ts7-tbl .tm-ach .tm-bar,.app.r-team #tm-terr .ts7-tbl .tm-ach>div:first-child{min-width:64px}
  `);
  P.css(`
  .app.r-team .ts9-card,.app.r-team .ts9-card.att{box-shadow:none!important;border:1px solid #e8ebf1!important;background:#fff!important;padding:14px 16px!important}
  .app.r-team .ts9-card.on{border-color:#163a7f!important}
  .app.r-team .ts9-card .g .tm-gl{display:flex!important;align-items:center;justify-content:space-between;gap:8px}.app.r-team .ts9-card .g .tmx-pri{font-style:normal}
  .app.r-team .ts9-card .k.tm-k4 i span{display:inline!important}
  .app.r-team .ts9-card .k.tm-k4{display:grid!important;grid-template-columns:1fr 1fr!important;gap:0!important;padding:0!important;border-top:1px solid #eef0f4}
  .app.r-team .ts9-card .k.tm-k4>span{display:flex;flex-direction:column;gap:3px;padding:10px 0 2px}
  .app.r-team .ts9-card .k.tm-k4>span:nth-child(odd){padding-right:12px;border-right:1px solid #eef0f4}
  .app.r-team .ts9-card .k.tm-k4>span:nth-child(even){padding-left:12px}
  .app.r-team .ts9-card .k.tm-k4>span:nth-child(-n+2){padding-bottom:10px;border-bottom:1px solid #eef0f4}
  .app.r-team .ts9-card .k.tm-k4 i{font-style:normal;font-size:11.5px;color:#6d7794;white-space:nowrap}.app.r-team .ts9-card .k.tm-k4 b{font-size:13.5px;font-weight:600;color:#14224a}
  `);
  /* ---- Dark store (territory) page, 17 Nov user ---- */
  // first card: who/where this store is and the person to call (the longest-serving SE acts as the store's point of contact)
  /* 30 Nov user: the dark store page follows the SE profile (band, avatar, tags, tiles); targets are the five business KPIs, one number per KPI as on Targets & Allocation */
  const dsTone = (p) => (p == null ? '' : p >= 0.995 ? 'g' : p >= 0.85 ? 'w' : 'r');
  function dsTgtModel(xs) {
    const pr = per(); const cur = pr.cur; const A = terr('x', 'x', xs); const es = A.expShare || 0; const t = (m) => P.tot(xs, m, cur);
    const gT = P.kpiTgt(xs, 'gmv', cur); const share = gT / Math.max(1, P.sum(xs, (s) => s.target.gmv) / P.tgtBuf());
    const row = (key, l, a, full, money) => ({ key, l, a, full, exp: full * es, money, p: full * es > 0 ? a / (full * es) : null });
    const items = [row('gmv', 'Retail GMV', t('gmv'), gT, 1), row('partnr', 'Partnr GMV', t('partnr'), P.kpiTgt(xs, 'partnr', cur), 1), (cur === 'mtd' && P.uExp ? ((r, eu) => Object.assign(r, { exp: r.full * eu, p: r.full * eu > 0 ? r.a / (r.full * eu) : null }))(row('buyers', 'Unique customers', t('buyers'), P.sum(xs, (s) => P.buyT(s)) * share, 0), P.uExp(xs)) : row('buyers', 'Unique customers', t('buyers'), P.sum(xs, (s) => P.buyT(s)) * share, 0)), /* 7 Dec audit: unique customers pace on last month's curve */ row('newc', 'New customers', t('newc'), P.kpiTgt(xs, 'newc', cur), 0), row('react', 'Reactivated customers', t('react'), P.kpiTgt(xs, 'react', cur), 0)];
    const T = items.filter((r) => r.full > 0); const ach = T.length ? T.reduce((a, r) => a + Math.min(1, r.a / r.full), 0) / T.length : 0; const pace = T.length ? T.reduce((a, r) => a + (r.p || 0), 0) / T.length : 0;
    return { items, ach, pace, es, A, T };
  }
  // 30 Nov user: every dark store has a point of contact (the store manager). Sample names and numbers until the store master sends them.
  const DS_POC_N = ['Vikram Arora', 'Sunita Bhatia', 'Rohit Malhotra', 'Pooja Saini', 'Ajay Tomar', 'Kavita Rawat', 'Deepak Chawla', 'Meena Joshi', 'Sanjay Gupta', 'Ritu Sharma', 'Arvind Negi', 'Neelam Kapoor', 'Manish Bhalla', 'Anjali Dutta', 'Rakesh Mittal', 'Shweta Grover', 'Pankaj Sethi', 'Divya Anand'];
  const dsPoc = (st) => { const i = Math.max(0, (D.stores || []).findIndex((x) => x.id === st.id)); const r = D.seeded('poc' + st.id); return { name: DS_POC_N[i % DS_POC_N.length], phone: '9' + String(Math.floor(r() * 1e9)).padStart(9, '0') }; };
  P.A.dsCallPoc = (d) => { P.toast(`Calling ${d.n} through the masked line`, { icon: 'phone' }); };
  P.A.dsCopy = (d) => { try { navigator.clipboard.writeText(d.v).then(() => P.toast('Copied ' + d.v, { icon: 'check' }), () => P.toast('Copy is not available here', { err: 1 })); } catch (e) { P.toast('Copy is not available here', { err: 1 }); } return false; };
  function dsHead(st, xs, city, cl, fr, mat) {
    void fr; void mat; const M = dsTgtModel(xs); const d = (M.pace - 1) * 100; const book = mechsOf(xs);
    const PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9.5 4.5 4h15L21 9.5"/><path d="M3 9.5a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8h14v-8"/><path d="M10 20v-5h4v5"/></svg>';
    const tone = M.T.length ? (d >= -0.5 ? 'ok' : d < -15 ? 'bad' : 'warn') : ''; const txt = !M.T.length ? '' : Math.abs(d) < 0.5 ? 'On pace' : `${Math.abs(d).toFixed(0)}% ${d > 0 ? 'ahead of' : 'behind'} pace`;
    const poc = dsPoc(st); void cl;
    const tiles = [['Dark store ID', `<span class="ds-id"><span class="mono">${esc(st.id)}</span><button type="button" class="t3-eye" data-act="dsCopy" data-v="${esc(st.id)}" title="Copy the ID" aria-label="Copy the dark store ID">${P.ic('copy')}</button></span>`], ['City', esc(city.name || st.city)], ['SEs assigned', P.num(xs.length)], ['Customers', P.num(book.length)], ['Point of contact', `${esc(poc.name)}<small>Store in-charge</small>`]];
    const ids = xs.map((s) => s.id).join(','); const nm = P.storeName(st.id).replace(/ \(.*\)/, '');
    return `<section class="card sp2-h ds-h"><div class="sp2-top"><span class="av ds-av">${PIN}</span>
      <div class="sp2-id"><div class="nm"><h2>${esc(nm)}</h2></div><div class="ds-tags"><span class="ds-tag">Dark store</span>${txt ? `<span class="ds-tag ${tone}">${esc(txt)}</span>` : ''}</div></div>
      <div class="sp2-acts" data-stop="1"><button type="button" class="btn sm" data-act="dsCallPoc" data-n="${esc(poc.name)}" title="Call the store in-charge">${P.ic('phone')}Call ${esc(poc.name.split(' ')[0])}</button><button type="button" class="btn sm" data-act="modal" data-n="nudge" data-ses="${ids}" data-text="${esc(`Quick check on ${nm} today. Please share where you are on your visits and orders.`)}" title="Nudge the store’s SEs">${P.ic('send')}Nudge ${esc(nm)} SEs</button><a class="btn sm" href="#/beat?tab=execution&store=${encodeURIComponent(st.id)}">${P.ic('route')}View beat plans</a></div></div>
      <div class="sp2-tiles">${tiles.map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div></section>`;
  }
  // target achievement: overall gauge, then the five target KPIs with bars that turn amber or red when behind pace (same card as the SE profile)
  function dsKpis(st, xs, A, o) {
    void A; void o; const M = dsTgtModel(xs); const cur = per().cur; const now = cur === 'today' || cur === 'week' || cur === 'mtd'; const dn = M.es;
    const W = (x) => (Math.max(0, Math.min(1, x)) * 100).toFixed(1) + '%'; const tone = dsTone;
    const bar = (fill, t) => `<div class="t3-tb"><i class="${t}" style="width:${W(fill)}"></i>${now ? `<u style="left:${W(dn)}"></u>` : ''}</div>`;
    const word = (p) => (p == null ? '' : p >= 0.995 && p <= 1.005 ? 'On pace' : p > 1 ? `${P.pct(p - 1)} ahead of pace` : `${P.pct(1 - p)} behind pace`);
    const lab = ({ today: 'today', yday: 'yesterday', l7: 'the last 7 days', week: 'this week', mtd: 'this month' })[cur] || String(per().label || '').toLowerCase();
    const cards = M.items.map((r) => { const f = r.money ? P.inr : (x) => (x > 0 && x < 10 && x % 1 ? (Math.round(x * 10) / 10).toFixed(1) : P.num(x, 0));
      return `<div class="t3-tc" title="${esc(r.l)}: ${f(r.a)} of ${f(r.full)}${now ? ` · expected by now ${f(r.exp)}` : ''}"><span class="l">${esc(r.l)}</span><div class="v"><b class="num">${f(r.a)}</b><small>/ ${f(r.full)}</small></div>${bar(r.full ? r.a / r.full : 0, tone(r.p))}<span class="s ${tone(r.p)}">${now ? word(r.p) : P.pct(r.full ? r.a / r.full : 0) + ' of target'}</span></div>`; }).join('');
    const gt = tone(M.pace) || 'w'; const GG = { g: ['#a3dcc0', '#5cb88e'], w: ['#f9cfa6', '#efa266'], r: ['#f4b6af', '#e3827a'] }[gt];
    const R = 80, cx = 100, cy = 96, L = Math.PI * R, f = Math.max(0.01, Math.min(1, M.ach)); const ang = Math.PI * (1 - f), kx = cx + R * Math.cos(ang), ky = cy - R * Math.sin(ang); const arc = `M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`;
    const gauge = `<div class="t3-gw"><svg viewBox="0 0 200 116" class="t3-gauge" aria-hidden="true"><defs><linearGradient id="dsg-${esc(st.id)}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${GG[0]}"/><stop offset="1" stop-color="${GG[1]}"/></linearGradient></defs><path d="${arc}" fill="none" stroke="#eef1f6" stroke-width="10" stroke-linecap="round"/><path d="${arc}" fill="none" stroke="url(#dsg-${esc(st.id)})" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(L * f).toFixed(1)} ${L.toFixed(1)}"/><circle cx="${kx.toFixed(1)}" cy="${ky.toFixed(1)}" r="7" fill="#fff" stroke="${GG[1]}" stroke-width="3"/></svg><div class="t3-gn"><b class="num">${P.pct(M.ach)}</b></div><span class="t3-g0">0</span><span class="t3-g1">100%</span></div>`;
    if (!M.T.length) return `<section class="card"><div class="ds-sh"><div><h3>Target achievement</h3></div></div>${P.empty('No target configured', 'Targets are set in Targets & Allocation.', 'target')}</section>`;
    return `<div class="t3v ds-t3"><section class="card t3-c t3-tg t3-tg2"><div class="t3-h"><h3>Target achievement</h3></div>
      <div class="t3-to t3-to2">${gauge}<div class="t3-tov"><span class="m">of the target for ${esc(lab)}</span><span class="s ${tone(M.pace)}">${now ? word(M.pace) : ''}</span></div></div>
      <div class="t3-tcs">${cards}</div></section></div>`;
  }
  // field activity: what the SEs did (the customer KPIs now sit in Target achievement, so nothing is shown twice)
  function dsCa(st, xs, book, t, c, mq) {
    void c; void mq; const A = terr(st.id, P.storeName(st.id), xs); const vc = P.sum(xs, (s) => sv(s, 'visitsC')), vp = P.sum(xs, (s) => sv(s, 'visitsP')); const ord = t('orders'); const gmv = t('gmv');
    const kc = (o) => P.kpiCard(Object.assign({ icon: 'target' }, o)).replace('cc5 c5-kpi s3', 'cc5 c5-kpi s3 ds-fk');
    const cards = [
      kc({ l: 'Visits done', icon: 'route', v: `${P.num(vc)}<span class="c5-pkc">/ ${P.num(vp)}</span>`, bar: P.kbar(vp ? Math.min(1, vc / vp) : 0), foot: [`<b>${P.pct(vp ? vc / vp : 0)}</b> of planned visits`] }),
      kc({ l: 'Orders', icon: 'cart', v: P.num(ord), foot: [ord ? `${P.inr(gmv / ord)} average order` : 'No orders yet'] }),
      kc({ l: 'Visit to order', icon: 'check', v: P.pct(vc ? Math.min(1, ord / vc) : 0), foot: ['Orders for every completed visit'] }),
      kc({ l: 'SEs checked in', icon: 'users', v: `${P.num(A.inn)}<span class="c5-pkc">/ ${P.num(xs.length)}</span>`, bar: P.kbar(xs.length ? A.inn / xs.length : 0), foot: [`<b>${P.pct(xs.length ? A.inn / xs.length : 0)}</b> of the store’s SEs`] }),
    ].join('');
    void book; return `<section class="ds-sec"><h3 class="ds-sech">Field activity</h3><div class="c5-row ds-fa">${cards}</div></section>`;
  }
  P.css(`
  .r-tstore .ds-meta{display:none!important}
  .r-tstore .hero2 h1:empty,.r-tstore .hero2-t:empty{display:none}
  .card.tm-dsh{padding:20px!important}
  .tm-dsh-top{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
  .tm-dsh-av{width:56px;height:56px;border-radius:50%;display:grid;place-items:center;background:#eef3fd;color:#163a7f;flex:none}.tm-dsh-av svg{width:26px;height:26px}
  .tm-dsh-id{flex:1;min-width:240px;display:flex;flex-direction:column;gap:6px}
  .tm-dsh-id .nm{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.tm-dsh-id h2{margin:0;font-size:22px;font-weight:500;letter-spacing:-.01em;color:#14224a}
  .tm-dsh-b{font-size:11.5px;font-weight:500;color:#163a7f;background:#eef3fd;border-radius:99px;padding:2px 9px}
  .tm-dsh-id .meta{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:12.5px;color:#6d7794}.tm-dsh-id .meta>span{display:inline-flex;align-items:center;gap:5px}.tm-dsh-id .meta .upd{color:#8a93a6}
  .tm-dsh-poc{display:flex;align-items:center;gap:12px;padding:10px 12px 10px 14px;border:1px solid #e8ebf1;border-radius:10px;background:#fafbfd}
  .tm-dsh-poc>div{display:flex;flex-direction:column;line-height:1.3}.tm-dsh-poc small{font-size:11px;color:#6d7794;text-transform:uppercase;letter-spacing:.04em}.tm-dsh-poc a{text-decoration:none}.tm-dsh-poc b{font-size:13.5px;font-weight:500;color:#14224a}.tm-dsh-poc span{font-size:12px;color:#6d7794}
  .tm-dsh-acts{display:inline-flex;gap:6px;margin-left:6px}.tm-dsh-acts .btn.icon{width:34px;height:34px;display:grid;place-items:center;padding:0}
  .app.r-tstore .main .tm-dkpis .c5-kpi{display:flex!important;flex-direction:column;gap:10px;background:#fff!important;border-color:var(--line,#e8ebf1)!important}
  .app.r-tstore .main .tm-dkpis .c5-kpi .c5-hero>b.num{color:#111a33!important}
  .app.r-tstore .main .tm-dkpis .c5-kpi .c5-vs{min-height:18px;font-size:12px}
  .app.r-tstore .main .tm-dkpis .c5-kpi .c5-pace{margin-top:auto;font-size:12.5px;color:#6d7794}.app.r-tstore .main .tm-dkpis .c5-kpi .c5-pace b{color:#14224a}
  .app.r-tstore .main .tm-dkpis .c5-kpi.tm-good{background:linear-gradient(160deg,#eaf7ef 0%,#f6fbf8 55%,#fff 100%)!important;border-color:#cfeadb!important}
  .app.r-tstore .main .tm-dkpis .c5-kpi.tm-bad{background:linear-gradient(160deg,#fff1ef 0%,#fff8f7 55%,#fff 100%)!important;border-color:#f6dcd8!important}
  .app.r-tstore .main .tm-dkpis .c5-kpi.tm-bad .c5-hero>b.num{color:#c8423b!important}.app.r-tstore .main .tm-dkpis .c5-kpi.tm-good .c5-hero>b.num{color:#15803d!important}
  .tm-dca{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;border:1px solid #eef0f4;border-radius:10px}
  .tm-dca>a{display:flex;flex-direction:column;gap:8px;padding:14px 16px;text-decoration:none;color:inherit;border-left:1px solid #eef0f4}.tm-dca>a:first-child{border-left:0}.tm-dca>a:hover{background:#fafbfd}
  .tm-dca .l{font-size:12.5px;color:#6d7794}.tm-dca b.num{font-size:20px;font-weight:600;color:#14224a}.tm-dca b.num i{font-style:normal;font-size:13px;font-weight:500;color:#8a93a6}
  .tm-dpb{display:block;height:6px;border-radius:99px;background:#eef0f4;overflow:hidden}.tm-dpb>i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#9db7ec,#3d63b8)}
  .tm-dca .s{font-size:12px;color:#6d7794}.tm-dca .s b{color:#14224a;font-weight:600}
  @media (max-width:900px){.tm-dca{grid-template-columns:repeat(2,minmax(0,1fr))}.tm-dca>a:nth-child(3){border-left:0}}
  .r-tstore .ds-opp .ts7-ra p.ds-p1{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block!important;-webkit-line-clamp:unset!important;flex:none!important}
  .app.app.r-tstore .ds-spocs table.t thead th:first-child,.app.app.r-tstore .ds-spocs table.t tbody td:first-child{padding-left:20px!important}
  .app.app.r-tstore .ds-spocs table.t thead th:last-child,.app.app.r-tstore .ds-spocs table.t tbody td:last-child{padding-right:20px!important}
  `);
  P.css(`
  .app.app.r-tstore .ds-spocs table.t thead th{white-space:normal!important;line-height:1.3;vertical-align:bottom}
  .app.app.r-tstore .ds-spocs table.t{width:100%}
  .app.app.r-tstore .ds-spocs .ds-sp{min-width:140px}
  .app.app.r-tstore .ds-spocs table.t th:not(:first-child):not(:last-child),.app.app.r-tstore .ds-spocs table.t td:not(:first-child):not(:last-child){padding-left:10px!important;padding-right:10px!important}
  `);
  /* ---- Performance insights, 17 Nov user ---- */
  function piTag(t) { return `<span class="tmx-pri ${t[1]} pi3-tag">${esc(t[0])}</span>`; }
  // Leaderboard AI: who can move up, who is slipping, what would lift the bottom of the table (same ranking as the table)
  function lbAI(sorted, m, lk, rank) {
    if (sorted.length < 12) return ''; const B = (x) => `<b>${x}</b>`; const v = (s) => m.v(s); const pct = ['ach', 'newc', 'react', 'partnr'].includes(lk);
    const cut = v(sorted[9]); const near = sorted.slice(10, 20).filter((s) => cut - v(s) <= (pct ? 0.05 : Math.abs(cut) * 0.05)).slice(0, 3);
    const gap = (s) => { if (!pct) return P.inr(Math.max(0, cut - v(s))); const g = Math.max(1, Math.round((cut - v(s)) * 100)); return `${g} pt${g === 1 ? '' : 's'}`; };
    const bot = sorted.slice(-5); const lowConv = bot.filter((s) => M(s).conv < model().base.medConv * 0.8).length; const lowVis = bot.filter((s) => sv(s, 'visitsP') && sv(s, 'visitsC') / sv(s, 'visitsP') < 0.7).length;
    /* 23 Dec, Figma "AI card" (at most two insights): title says the finding, one line says why, one button. No photos. */
    const far = near.length ? near.reduce((a, s) => Math.max(a, cut - v(s)), 0) : 0;
    const items = [
      near.length ? { t: `${P.num(near.length)} SE${near.length === 1 ? '' : 's'} could enter the top 10`, h: `${near.length === 1 ? 'They are' : 'They are'} within ${pct ? `${Math.max(1, Math.round(far * 100))} pts` : P.inr(far)} of 10th place this month.`, xs: near, l: near.length === 1 ? 'See the SE' : `See the ${near.length}` } : null,
      { t: lowConv >= lowVis ? `${P.num(lowConv)} of the bottom 5 rarely turn visits into orders` : `${P.num(lowVis)} of the bottom 5 finish too few visits`, h: lowConv >= lowVis ? 'They convert under the team median.' : 'They complete under 70% of planned visits.', xs: bot, l: 'See the 5' },
    ].filter(Boolean);
    return `<div class="pi3-lb tf-lbai"><div class="pi3-lbh">${ic5('sparkle', 20)}<b>What the leaderboard says</b></div><div class="pi3-lbg t4-lbg">${items.map((x) => `<div class="pi3-lbc t4-lbc tf-aii"><span class="tf-ait"><b>${esc(x.t)}</b><span>${esc(x.h)}</span></span><button type="button" class="btn pi3-cta" ${piDr(x.xs, x.l)}>${esc(x.l)}</button></div>`).join('')}</div></div>`;
  }
  P.css(`
  .app.r-team section:has(> .pi2-lg2) > .pi2-hero2{padding-right:0!important}
  .app.r-team section:has(> .pi2-lg2) > .pi2-lg2{order:4!important;justify-content:flex-start!important;margin:12px 0 0!important}
  .app.r-team section:has(> .pi2-lg2) > .pi2-ai,.app.r-team section:has(> .pi2-lg2) > .c5-ai{order:5!important}
  .app.r-team .pi2-hero2{align-items:center!important;flex-wrap:wrap;gap:8px 10px}.app.r-team .pi2-hero2 .pi3-tag{margin-left:2px}
  .app.r-team .pi2-hero2 b.num small{font-size:13px;font-weight:500;color:#6d7794;margin-left:4px;letter-spacing:0}
  .app.r-team .pi3-ai{display:flex!important;align-items:center;gap:12px;padding:12px 14px!important;border-radius:10px!important}
  .app.r-team .pi3-ai .pi3-ic{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#fff;color:#6d4fe0;flex:none;box-shadow:0 1px 2px rgba(16,24,40,.06)}
  .app.r-team .pi3-ai .pi3-t{flex:1;min-width:0;font-size:13px;line-height:1.45;color:#28324d;white-space:normal!important;overflow:visible!important}
  .app.r-team .pi3-r{display:inline-flex;align-items:center;gap:10px;flex:none}
  .app.r-team .pi3-fp{display:inline-flex;align-items:center}.app.r-team .pi3-fp .av{width:24px!important;height:24px!important;border:2px solid #fff;margin-left:-6px;font-size:10px}.app.r-team .pi3-fp .av:first-child{margin-left:0}
  .app.r-team .pi3-fp em{font-style:normal;font-size:11.5px;font-weight:600;color:#4a5571;margin-left:6px}
  .app.r-team .pi3-cta{display:inline-flex;align-items:center;gap:4px;font-weight:500;color:#163a7f;white-space:nowrap}
  .app.r-team .pi3-lb{margin:0 0 16px;padding:14px 16px;border-radius:12px;border:1px solid #e6dcfb;background:radial-gradient(70% 150% at 0% 0%,rgba(154,108,242,.12) 0%,rgba(154,108,242,0) 70%),radial-gradient(70% 150% at 100% 100%,rgba(245,183,80,.14) 0%,rgba(245,183,80,0) 75%),#fff}
  .app.r-team .pi3-lbh{display:flex;align-items:center;gap:8px;margin-bottom:10px;color:#6d4fe0}.app.r-team .pi3-lbh b{font-size:13.5px;font-weight:600;color:#14224a}
  .app.r-team .pi3-lbg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
  .app.r-team .pi3-lbc{display:flex;flex-direction:column;gap:6px;padding:12px 14px;border-radius:10px;background:rgba(255,255,255,.85);border:1px solid rgba(220,212,248,.9)}
  .app.r-team .pi3-lbc>b{font-size:13.5px;font-weight:600;color:#14224a}.app.r-team .pi3-lbc p{margin:0;font-size:12.5px;line-height:1.45;color:#4a5571;flex:1}.app.r-team .pi3-lbc p b{font-weight:600;color:#14224a}
  .app.r-team .pi3-lbc .pi3-r{justify-content:space-between;margin-top:4px}
  body .app.r-team .main .t4-lbg:not(#a):not(#b){display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;align-items:stretch}.app.r-team .t4-lbc{justify-content:space-between;gap:12px!important;min-width:0}
  .app.r-team .t4-lbt{display:block;font:500 13.5px/20px Inter,sans-serif;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .app.r-team .t4-lbc .pi3-r{margin-top:0}.app.r-team .t4-lbc .pi3-cta{color:#14224a}
  @media (max-width:1100px){body .app.r-team .main .t4-lbg:not(#a):not(#b):not(#c){grid-template-columns:1fr!important}}
  @media (max-width:900px){.app.r-team .pi3-lbg{grid-template-columns:minmax(0,1fr)}.app.r-team .pi3-ai{flex-wrap:wrap}}
  `);
  P.css(`
  .r-team .av3 .av3-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.av3ai.cx-aid{padding:12px 16px 14px;gap:10px;margin:0 0 16px}.av3ai .cx-aid-h>svg{color:#6d4fe0}.r-team .av3ai.av3 .av3-g{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))!important}.av3ai .av3-c{background:rgba(255,255,255,.92);border-color:#ebe6f8;padding:12px 14px}
  .r-team .av3 .av3-c{display:flex;flex-direction:column;gap:6px;padding:14px 16px;border:1px solid #e8ebf1;border-radius:10px;background:#fff}
  .r-team .av3 .av3-c>b{font-size:14px;font-weight:600;color:#14224a}.r-team .av3 .av3-c>small{font-size:12.5px;color:#6d7794}
  .r-team .av3 .av3-f{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:6px}
  .r-team .av3 .av3-fp{display:inline-flex;align-items:center}.r-team .av3 .av3-fp .av{width:28px!important;height:28px!important;border:2px solid #fff;margin-left:-8px}.r-team .av3 .av3-fp .av:first-child{margin-left:0}
  .r-team .av3 .av3-fp em{font-style:normal;font-size:12px;color:#4a5571;margin-left:8px;white-space:nowrap}
  .r-team .av3 .av3-cta{display:inline-flex;align-items:center;gap:4px;font-weight:500;color:#163a7f;white-space:nowrap}
  @media (max-width:900px){.r-team .av3 .av3-g{grid-template-columns:minmax(0,1fr)}}
  `);

})();
