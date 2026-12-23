/* Module 1 — Command Centre (Manager landing page)
   Show less upfront; every insight is easy to understand, investigate and act on (Monitor → Diagnose → Act → Track).
   Sections, top to bottom (v3): 1 Morning / midday / evening briefing · 2 Today's agenda (stand-up priorities, publish, acks)
   3 Business performance (six KPIs) · 4 Needs attention (counts by business area, shared worklist P.NA)
   5 Sales execution pulse (adapts to the time of day) · 6 Business intelligence (why GMV changed + ranked insights).
   Every section follows the page filters and the global period. */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc;
  P.S.cc = P.S.cc || { why: {} };
  P.S.cc.lists = P.S.cc.lists || {};
  const ic = (n, s = 14) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px;vertical-align:-2px" `);
  const hmin = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };

  /* ---------- legacy routes: P.parse aliases (no core edit). Other modules push into P.legacy. ---------- */
  P.legacy = P.legacy || [];
  if (!P._parseWrapped) { P._parseWrapped = true; const parse0 = P.parse; P.parse = (h) => { let R = parse0(h); P.legacy.forEach((fn) => { const x = fn(R); if (x) R = x; }); return R; }; }
  // The standalone Evening review page is retired: #/evening opens the Command Centre briefing in its Evening view.
  P.legacy.push((R) => (R.name === 'evening' ? Object.assign({}, R, { name: 'command', arg: null, q: Object.assign({}, R.q, { brief: 'evening' }) }) : null));

  /* ---------- settings (illustrative until confirmed) ---------- */
  const addCfg = (id, group, label, value, type, o = {}) => { if (P.CFG[id]) return; P.CFG[id] = Object.assign({ id, group, label, value, type, owner: 'Sales ops (central)', illustrative: true, effective: 'W46', history: [{ value, week: 'W46', reason: 'Initial value (illustrative)', by: 'System', at: '1 Nov' }] }, o); };
  addCfg('cc_behind_cut', 'Command Centre', 'Geographic deviation: flag a city or store more than this far from target', 0.05, 'pct', { unconfirmed: true, note: 'Cut-off not confirmed by client' });
  addCfg('cc_midday_from', 'Command Centre', 'Daily briefing: midday view from', '12:00', 'time');
  addCfg('cc_evening_from', 'Command Centre', 'Daily briefing: evening view from', '17:00', 'time');
  addCfg('cc_standup_at', 'Command Centre', 'Team stand-up at', '08:30', 'time', { note: 'Client, 12 Nov: CM stand-up happens 8:30–9:00' });
  addCfg('cc_eod_at', 'Command Centre', 'Today’s agenda: SE end-of-day reports due by', '20:00', 'time', { unconfirmed: true, note: 'EOD cut-off not confirmed by client' });
  addCfg('cc_bi_sig', 'Command Centre', 'Business intelligence: show a development only when its main change is at least', 0.03, 'pct', { note: 'Significance cut-off not confirmed by client' });
  addCfg('cc_camp_risk', 'Command Centre', 'Campaign at risk when progress trails the share of campaign time elapsed by more than', 0.1, 'pct', { note: 'Illustrative' });
  addCfg('cc_pattern_q', 'Command Centre', 'Pattern “high visits, low orders”: top / bottom share of SEs compared', 0.25, 'pct');

  /* ---------- filters: geography only on this page ---------- */
  P.PAGE_F.evening = []; // Command Centre keeps its quick filters (Performance band, Cohort, Attendance) from core P.PAGE_F
  const NONGEO = ['cohort', 'att', 'band', 'gate', 'life', 'cat', 'brand', 'asev', 'astatus', 'atype'];
  ['actions', 'evening'].forEach((n) => { if (P.S.pf[n]) NONGEO.forEach((k) => { delete P.S.pf[n][k]; }); });
  // Pages without SE-attribute filters must not keep hidden selections from older sessions.
  P.clearNonGeo = () => NONGEO.forEach((k) => { if ((P.S.f[k] || []).length) P.S.f[k] = []; });


  const geoQ = () => (P.NA ? P.NA.geoQS() : '');
  const withGeo = (h) => (geoQ() ? h + (h.includes('?') ? '&' : '?') + geoQ() : h);
  const wl = (q) => P.NA.href(q);


  // Lists behind a briefing number open in a drawer, so the number always equals the list.
  const listLink = (key, label, ses, title) => { P.S.cc.lists[key] = { ids: ses.map((s) => s.id), t: title || label }; return `<button type="button" class="linkbtn cc-ln" data-act="drawer" data-n="ccList" data-key="${key}">${label}</button>`; };
  P.drawers.ccList = (o) => {
    const L = P.S.cc.lists[o.key] || { ids: [], t: 'SEs' }; const ses = L.ids.map((id) => D.seById[id]).filter(Boolean);
    return { title: esc(L.t), sub: `${ses.length} SEs · ${esc(P.scopeLabel())}`, body: ses.length ? `<div class="list">${ses.map((s) => `<div class="li">${P.who(s)}<span class="sp"></span>${P.bandB(s.band)}<button class="btn xs icon" data-act="call" data-se="${s.id}" title="Call">${P.ic('phone')}</button></div>`).join('')}</div>` : P.empty('Nobody in this list', ''),
      foot: ses.length ? `<span class="sp"></span><button class="btn primary" data-act="nudge" data-ses="${ses.map((s) => s.id).join(',')}">${P.ic('send')}Nudge all ${ses.length}</button>` : '' };
  };

  /* ---------- 1 · Daily briefing ---------- */
  const MODES = [['morning', 'Morning'], ['evening', 'Evening']]; // no Midday briefing: the Morning briefing runs until the evening review
  const clockMode = () => (D.nowMin >= hmin(P.cfg('cc_evening_from')) ? 'evening' : 'morning');
  P.A.ccBrief = (d) => { P.S.cc.brief = d.v; };
  // Briefing and execution pulse share one time-of-day mode: the clock, or ?brief=morning|midday|evening.
  const briefMode = () => (MODES.some((m) => m[0] === P.S.cc.brief) ? P.S.cc.brief : clockMode());
  /* ---------- Morning briefing = today's stand-up (content per the CM reference; numbers lead).
     1) Yesterday in one sentence + 3 big numbers. 2) Today's stand-up priorities: 3 numbered rows, each led by its number.
     3) Footer: what stays in Needs attention + "Review agenda" (the 3 priorities, who they involve, send to the team). ---------- */
  const standupItems = (ses, na) => {
    const open = na.filter((i) => i.resp !== 'sug' && !P.NA.fin(i.out)); const nk = (k) => open.filter((i) => i.k === k).length;
    const red = ses.filter((s) => s.band === 'red'); const green = ses.filter((s) => s.band === 'green');
    const conv = (xs) => P.tot(xs, 'orders', 'mtd') / Math.max(1, P.tot(xs, 'visitsC', 'mtd')), vc = (xs) => P.tot(xs, 'visitsC', 'mtd') / Math.max(1, P.tot(xs, 'visitsP', 'mtd'));
    const sellGap = red.length && conv(red) < conv(green) * 0.9, covGap = red.length && vc(red) < vc(green) - 0.05;
    const ro = P.NA.reorders ? P.NA.reorders() : { due: [], unplanned: [] }; const cmp = nk('complaint');
    return [
      red.length ? { n: red.length, u: red.length === 1 ? 'SE' : 'SEs', t: 'Recover sales momentum from SEs falling behind', href: withGeo('#/team?view=all&band=red'), ses: red.map((s) => s.id),
        s: `${sellGap ? 'It’s mostly a selling gap, not coverage' : covGap ? 'It’s mostly a coverage gap: planned visits aren’t being done' : 'They are behind target this month'}. Confirm the reasons before giving instructions.`,
        msg: 'You are behind target this month. Focus on reorders and the current offer at every visit today.' } : null,
      ro.due.length ? { n: ro.due.length, u: 'customers', t: 'Focus on customers due for repeat purchases', href: withGeo('#/mechanics?tab=all&opp=reorder'),
        s: 'Prioritise those without a visit planned.', ses: P.uniq(ro.unplanned.map((m) => m.se).filter(Boolean)), msg: 'Customers on your beat are due to reorder. Ask for the reorder at every visit today.' } : null,
      cmp ? { n: cmp, u: cmp === 1 ? 'complaint' : 'complaints', t: 'Make sure pending customer issues have a clear owner', href: P.NA.href({ kind: 'complaint' }),
        s: `Some have been open beyond ${P.cfg('na_complaint_h')} hours. Assign an owner and a date before the stand-up ends.`, ses: P.uniq(open.filter((i) => i.k === 'complaint').map((i) => i.se).filter(Boolean)), msg: 'You have a customer complaint open past 48 hours. Update the customer and close it today.' } : null,
    ].filter(Boolean).slice(0, 3);
  };
  // Review agenda: the stand-up priorities with who they involve, sent to the team as one message
  P.drawers.ccStandup = () => { const items = standupItems(P.ses(), P.NA.items());
    const ids = P.uniq(items.flatMap((x) => x.ses || [])).filter((id) => D.seById[id]);
    return { title: 'Today’s stand-up agenda', sub: `${items.length} priorities · ${P.num(ids.length)} SEs involved`, body: `<div class="list">${items.map((x, i) => `<div class="li" style="align-items:flex-start"><span class="badge dark">${i + 1}</span><div class="lm"><div class="lt"><b>${esc(x.t)}</b> · ${P.num(x.n)} ${esc(x.u)}</div><div class="ls">${x.s}</div><div class="ls">${P.num((x.ses || []).length)} SEs involved · <a href="${x.href}">Open list</a></div></div></div>`).join('')}</div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="drawer">Close</button><button class="btn primary" data-act="ccStandupSend" ${ids.length ? '' : 'disabled'}>${P.ic('send')}Send to ${P.num(ids.length)} SEs</button>` }; };
  P.A.ccStandupSend = () => { const items = standupItems(P.ses(), P.NA.items()); const ids = P.uniq(items.flatMap((x) => x.ses || [])).filter((id) => D.seById[id]); if (!ids.length) return;
    P.sendNudge({ text: 'Today’s stand-up: ' + items.map((x, i) => `${i + 1}) ${x.t} (${P.num(x.n)} ${x.u})`).join(' '), ses: ids, source: 'Broadcast', audience: 'Stand-up · ' + ids.length + ' SEs', pri: 'High', ack: true });
    P.S.drawer = null; P.toast('Stand-up agenda sent to ' + ids.length + ' SEs', { link: ['Nudges & Follow-ups', '#/nudges?tab=history'] }); };
  // View option: with or without the Morning briefing. Remembered on this device; when hidden, a slim bar brings it back.
  const _ccBriefMode = P.A.ccBrief;
  P.A.ccBrief = (d) => { if (d && (d.v === 'hide' || d.v === 'show')) { P.S.cc.noBrief = d.v === 'hide'; try { localStorage.setItem('pmd.noBrief', P.S.cc.noBrief ? '1' : '0'); } catch (e) { /* storage off */ } return; } return _ccBriefMode(d); };
 // 16 Nov user: the header itself toggles the section (no Hide / Show buttons)
  function briefing(ses, na, pr) {
    const mode = briefMode();
    const open = na.filter((i) => i.resp !== 'sug' && !P.NA.fin(i.out));
    const cnt = (f) => open.filter(f).length;
    const nk = (k) => cnt((i) => i.k === k);
    const A = (href, t) => `<a href="${href}">${t}</a>`;
    const pl = (n, w) => P.num(n) + ' ' + w + (n === 1 ? '' : 's');
    let cols;
    if (mode !== 'evening') {
      // Morning briefing (as before): What happened yesterday | Focus today. Good results in green, misses in red.
      const yd = P.tot(ses, 'gmv', 'yday'), ydt = P.tot(ses, 'tgt', 'yday'), today = P.tot(ses, 'gmv', 'today'), ydSame = P.tot(ses, 'gmv', 'lwd');
      const nr = ses.reduce((s, x) => s + x.p.yday.newc + x.p.yday.react, 0);
      const pend = ses.filter((s) => ['pending', 'generated', 'changes'].includes(D.beats[s.id].status)).length;
      const ids = new Set(ses.map((s) => s.id)); const disc = D.discrepancies.filter((x) => x.status === 'Open' && (!x.se || ids.has(x.se))).length;
      const tv = D.targetVersions[D.targetVersions.length - 1];
      // Two short lists to scan before the stand-up: what happened yesterday, and what to act on today. A red line flags a miss.
      const LP = P.loop || {}; const yd0 = (x) => (LP.yday ? LP.yday(x) : {});
      const noShow = ses.filter((x) => { const y = yd0(x); return !y.off && y.noShow; }).length;
      const noEod = ses.filter((x) => { const y = yd0(x); return !y.off && !y.noShow && y.eod === false; }).length;
      const green = ses.filter((x) => x.band === 'green').length, red = ses.filter((x) => x.band === 'red');
      const appr = open.filter((i) => i.appr && P.NA.isMine(i)).length, cmp = nk('complaint');
      const ro = P.NA.reorders ? P.NA.reorders().due.length : 0;
      const pace = ydt ? yd / ydt : 0;
      cols = [['What happened yesterday', '', [
          { pos: pace >= 1, neg: pace < 1, t: `Closed at ${A(withGeo('#/analytics?view=hourly&day=yday'), P.inr(yd))} · ${P.pct(pace)} of day target` },
          { pos: nr >= P.sum(ses, (x) => x.target.newc + x.target.react) / D.monthDays, t: `${A(withGeo('#/mechanics?tab=all&kpi=new'), P.num(nr))} new & reactivated customers` },
          { pos: 1, t: `${A(withGeo('#/team?view=all&band=green'), P.num(green))} SEs on pace` },
          noShow ? { neg: 1, t: `${A(withGeo('#/team?view=attendance'), P.num(noShow) + ' SEs')} didn’t check in` } : null,
          noEod ? { neg: 1, t: `${A(withGeo('#/team?view=attendance'), P.num(noEod))} EOD reports missing` } : null]],
        ['Focus today', '', [
          `${A(wl({ view: 'category', area: 'approvals', resp: 'mine' }), P.num(appr))} approvals waiting on you`,
          cmp > 0 ? { neg: true, t: `${A(wl({ kind: 'complaint' }), P.num(cmp))} complaints open > ${P.cfg('na_complaint_h')} h` } : null,
          `${A(withGeo('#/beat?status=review'), P.num(pend))} beat plans to publish`,
          { neg: red.length > 0, t: `${A(withGeo('#/team?view=all&band=red'), P.num(red.length))} SEs behind — call them` },
          ro ? `${A(withGeo('#/mechanics?tab=all&opp=reorder'), P.num(ro))} customers due to reorder` : null,
          disc ? `${A('#/incentives?tab=discrepancies', P.num(disc))} incentive disputes open` : null]]];
    } else if (mode === 'midday') {
    } else {
      const E = P.eveningSummary(ses); const g = P.tot(ses, 'gmv', 'today'), gt = P.tot(ses, 'tgt', 'today');
      const nr = ses.reduce((s, x) => s + x.p.today.newc + x.p.today.react, 0);
      const fuOpen = open.filter((i) => i.k === 'followup').length;
      cols = [['How today closed', 'So far today', [`Today at ${A(withGeo('#/analytics?view=hourly'), P.inr(g))}, ${P.pct(g / Math.max(1, gt))} of the target expected by now.`, `${A(withGeo('#/beat?tab=execution'), P.num(E.actioned.length) + ' of ' + P.num(E.vis.length))} planned visits actioned (${P.pct(E.actioned.length / Math.max(1, E.vis.length))}).`, `${A(withGeo('#/mechanics?tab=all&kpi=new'), P.num(nr) + ' new and reactivated')} customers ordered today.`]],
        ['Rolls to tomorrow', 'Set up the next day', [E.roll.length ? `<button type="button" class="linkbtn cc-ln" data-act="evRoll">Roll ${P.num(E.roll.length)} unactioned visits</button> into tomorrow’s plans (${E.rollHigh.length} high priority).` : `All unactioned visits are rolled to tomorrow${E.rolled ? ' — done' : ''}.`, `${A(wl({ kind: 'followup' }), fuOpen + ' follow-up tasks')} are still open with SEs.`, `${A(wl({ kind: 'cancel' }), nk('cancel') + ' cancellations')} not won back yet.`]],
        ['Still missing', 'Before the day ends', [`${listLink('eod', pl(E.noEod.length, 'SE'), E.noEod, 'No EOD report yet (sample flags)')} have not sent an EOD report (sample flags).`, `${A(wl({ kind: 'cci' }), nk('cci') + ' can’t-check-in requests')} still need a decision.`, `${A(wl({ kind: 'nci' }), pl(nk('nci'), 'SE'))} never checked in today.`]]];
    }
    // Briefing as an AI section: four columns (what changed, focus today, wins, pending), up to 3 short points each, numbers as links
    const ttl = (MODES.find((m) => m[0] === mode) || MODES[0])[1] + ' briefing';
    const sub = { morning: 'For your stand-up meeting today', midday: 'For your midday check-in', evening: 'For your end-of-day review' }[mode] || '';
    const col = ([h, , items]) => `<div class="c5-bc"><span class="c5-bc-h">${h}</span><ul>${items.filter(Boolean).slice(0, mode === 'evening' ? 3 : 6).map((t) => (typeof t === 'object' ? `<li class="${t.neg ? 'neg' : t.pos ? 'pos' : ''}">${t.t}</li>` : `<li>${t}</li>`)).join('')}</ul></div>`;
    return `<section class="cc5 c5-brief"><div class="c5-glh c5-gtog" role="button" tabindex="0" data-act="ccBrief" data-v="hide" title="Collapse the briefing" aria-expanded="true"><h3>${ic('sparkle', 16)} ${ttl}</h3><span class="c5-sub">${sub}</span><span class="c5-gchev">${P.ic('up')}</span></div>
      <div class="c5-bcs n${cols.length} ${mode === 'evening' ? 'evening' : 'morning'}">${cols.map(col).join('')}</div></section>`;
  }

  /* ---------- 2 · Today's agenda (stand-up priorities → publish → acknowledgements) ---------- */
  const working = (s) => s.att.status === 'in' || s.att.status === 'late';
  const agNorm = () => {
    const a = D.agenda; if (!a) return null;
    if (a.items.length && typeof a.items[0] === 'string') a.items = a.items.map((t) => ({ t, obj: '', kind: 'custom' }));
    if (!a.ses) a.ses = D.ses.map((s) => s.id);
    a.acks = a.acks || [];
    return a;
  };
  // Suggested priorities from live data in the current scope, ranked by value at stake. Objectives only where a campaign defines one.
  const agSuggest = () => {
    const ses = P.ses(); const ids = new Set(ses.map((s) => s.id)); const out = [];
    const camp = D.campaigns.filter((c) => c.status === 'Active');
    const campObj = (kpi) => { const c = camp.find((x) => x.kpi === kpi); return c ? `${c.name}: ${/GMV/.test(c.kpi) ? P.inr(c.achieved) + ' of ' + P.inr(c.target) : P.num(c.achieved) + ' of ' + P.num(c.target)} ${c.kpi.toLowerCase()} so far` : ''; };
    const wb = D.mechanics.filter((m) => m.winback && m.se && ids.has(m.se) && P.geoOK(m));
    if (wb.length) out.push({ k: 'react', l: 'Reactivation', t: `Win back inactive high-value customers (${P.num(wb.length)} in your books)`, obj: campObj('Reactivations'), v: P.sum(wb, 'oppValue') });
    const fo = D.mechanics.filter((m) => m.se && ids.has(m.se) && P.geoOK(m) && m.lastOrderDays == null && m.kyc !== 'KYC pending');
    if (fo.length) out.push({ k: 'first', l: 'First order', t: `Convert verified shops to their first order (${P.num(fo.length)} shops)`, obj: campObj('First-time customers'), v: P.sum(fo, 'aov') });
    const ro = P.NA.reorders();
    if (ro.due.length) out.push({ k: 'repeat', l: 'Repeat purchase', t: `Close reorders past their usual cycle (${P.num(ro.due.length)} customers)`, obj: '', v: P.sum(ro.due, 'aov') });
    const pt = P.tot(ses, 'partnr', 'mtd'), ptt = P.tot(ses, 'ptgt', 'mtd');
    if (ptt) out.push({ k: 'partnr', l: 'Partnr brand', t: `Pitch the Partnr Switch offer at every engine-oil shop (Partnr at ${P.pct(pt / Math.max(1, ptt))} of MTD target)`, obj: campObj('Partnr GMV'), v: Math.max(0, ptt - pt) });
    camp.filter((c) => !['Reactivations', 'First-time customers', 'Partnr GMV'].includes(c.kpi)).forEach((c) => out.push({ k: 'camp-' + c.id, l: 'Campaign', t: `${c.name}: ${c.offer || c.objective}`, obj: `${/GMV/.test(c.kpi) ? P.inr(c.achieved) + ' of ' + P.inr(c.target) : P.num(c.achieved) + ' of ' + P.num(c.target)} ${c.kpi.toLowerCase()} so far`, v: Math.max(0, c.target - c.achieved) }));
    return out.sort((a, b) => b.v - a.v);
  };
  const agAud = (dr) => { const w = P.ses(); // weekly focus goes to every SE in view, not only those checked in today
    return dr.aud === 'focus' ? w.filter((s) => s.band === 'red' || s.band === 'yellow') : dr.aud === 'stores' ? w.filter((s) => dr.stores.includes(s.store)) : w; };
  const wkRange = () => { const a = D.week.start, b = new Date(a.getTime() + 6 * 864e5); const M = (d) => d.toLocaleString('en-GB', { month: 'short' }); return a.getMonth() === b.getMonth() ? `${a.getDate()}–${b.getDate()} ${M(b)}` : `${a.getDate()} ${M(a)} – ${b.getDate()} ${M(b)}`; };
  const AUD_L = { all: 'All SEs in view', focus: 'Behind and far-behind SEs only', stores: 'Selected dark stores' };
  // Agenda item → product with a picture, when the text names one (brand plus a distinctive word such as "20W40").
  const agSku = (text) => {
    const t = String(text || '').toLowerCase(); let best = null, bs = 1;
    (D.skus || []).filter((k) => k.img).forEach((k) => {
      const words = k.name.replace(/\(.*?\)/g, '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 4 || /\d/.test(w));
      const sc = (t.includes(String(k.brand).toLowerCase()) ? 1 : 0) + words.filter((w) => w !== String(k.brand).toLowerCase() && t.includes(w)).length;
      if (sc > bs) { bs = sc; best = k; }
    });
    return best;
  };
  // The Manager's whole day, not only what SEs were told: fixed moments, targets, live campaigns and decisions waiting.
  function agenda() {
    // Compact stand-up companion rendered inside the Morning briefing card (no KPIs here).
    const a = agNorm(); const inScope = new Set(P.ses().map((s) => s.id));
    const items = (a && a.items) || [];
    const head = `<div class="cc-ag-h"><b>Team priorities</b>`;
    if (!items.length) {
      const sg = agSuggest().slice(0, 3);
      return `<div class="cc-ag">${head}<span class="sp"></span><button type="button" class="btn sm dark" data-act="ccAgOpen" data-fresh="1">${P.ic('plus')}Create agenda</button></div><div class="cc-ag-empty muted small">${sg.length ? 'No agenda yet. Suggested from your data: ' + sg.map((x) => esc(x.l.toLowerCase())).join(', ') + ' — review before publishing.' : 'No agenda yet. Add the priorities you will cover in the stand-up.'}</div></div>`;
    }
    const rec = (a.ses || []).filter((id) => inScope.has(id)); const ack = rec.filter((id) => a.acks.includes(id)); const pend = rec.length - ack.length;
    const status = a.published && !a.dirty
      ? `<span class="badge pos">Published ${esc(a.published)} · v${a.version}</span><span class="small">${P.num(ack.length)} of ${P.num(rec.length)} acknowledged</span>${pend ? `<button type="button" class="linkbtn cc-ln" data-act="drawer" data-n="ccAgPending">${P.num(pend)} pending</button>` : '<span class="pos small b">All acknowledged</span>'}`
      : `<span class="badge warn">${a.published ? 'Edited · not republished' : 'Draft · not published'}</span><span class="small muted">${P.num(agAud({ aud: a.aud || 'all', stores: a.stores || [] }).length)} SEs selected</span>`;
    return `<div class="cc-ag">${head}<span class="sp"></span><span class="cc-ag-st">${status}</span><button type="button" class="btn sm" data-act="ccAgOpen">${P.ic('edit')}Edit</button>${a.published && !a.dirty ? '' : `<button type="button" class="btn sm dark" data-act="ccAgPublish">${P.ic('send')}Publish</button>`}</div>
      <ol class="cc-ag-list">${items.slice(0, 3).map((x) => { const sku = agSku(x.t + ' ' + (x.obj || '')); return `<li class="${sku ? 'has-img' : ''}"><span class="cc-ag-t">${esc(x.t)}</span>${x.obj ? `<span class="cc-ag-o">${ic('target', 12)} ${esc(x.obj)}</span>` : ''}${sku ? `<img class="cc-ag-img" src="assets/${esc(sku.img)}" alt="${esc(sku.name)}" title="${esc(sku.name)}" loading="lazy">` : ''}</li>`; }).join('')}</ol></div>`;
  }
  P.drawers.ccAgPending = () => {
    const a = agNorm(); const inScope = new Set(P.ses().map((s) => s.id)); const ses = (a.ses || []).filter((id) => inScope.has(id) && !a.acks.includes(id)).map((id) => D.seById[id]).filter(Boolean);
    return { title: 'Agenda not acknowledged', sub: `${ses.length} SEs · published ${esc(a.published || '')} · v${a.version}`, body: ses.length ? `<div class="list">${ses.map((s) => `<div class="li">${P.who(s)}<span class="sp"></span><button class="btn xs icon" data-act="call" data-se="${s.id}" title="Call">${P.ic('phone')}</button></div>`).join('')}</div>` : P.empty('Everyone has acknowledged', '', 'check'),
      foot: ses.length ? `<span class="sp"></span><button class="btn primary" data-act="ccAgRemind">${P.ic('send')}Remind ${ses.length}</button>` : '' };
  };
  P.A.ccAgOpen = (d) => {
    const a = agNorm() || { items: [] };
    const items = (a.items || []).map((x) => Object.assign({}, x));
    P.S.cc.agDraft = { items: d.fresh && !items.length ? agSuggest().slice(0, 3).map((x) => ({ t: x.t, obj: x.obj, kind: x.k })) : items, aud: a.aud || 'all', stores: (a.stores || []).slice() };
    P.S.modal = { n: 'ccAgenda' };
  };
  P.modals.ccAgenda = () => {
    const dr = P.S.cc.agDraft || (P.S.cc.agDraft = { items: [], aud: 'all', stores: [] });
    const sg = agSuggest(); const used = new Set(dr.items.map((x) => x.kind)); const full = dr.items.length >= 4; const rcp = agAud(dr);
    const stores = P.uniq(P.ses().map((s) => s.store));
    return { title: 'This week’s focus', sub: `Week ${D.week.no} · ${wkRange()}. Up to four priorities for the week. Sending delivers one message to the selected SEs and tracks who has read it.`, wide: true,
      body: `<div class="form">
        ${dr.items.map((x, i) => `<div class="cc-ag-row"><span class="badge dark">${i + 1}</span><div class="cc-ag-in"><input class="inp" id="ag-t${i}" data-in="ccAgT" data-i="${i}" value="${esc(x.t)}" placeholder="Priority for this week" aria-label="Priority ${i + 1}"><input class="inp" id="ag-o${i}" data-in="ccAgO" data-i="${i}" value="${esc(x.obj || '')}" placeholder="Measurable objective (optional)" aria-label="Objective ${i + 1}"></div><button type="button" class="btn sm icon ghost" data-act="ccAgRm" data-i="${i}" aria-label="Remove priority" title="Remove">${P.ic('x')}</button></div>`).join('') || '<div class="muted small">No priorities yet. Add a suggestion or write your own.</div>'}
        <div><button type="button" class="btn sm" data-act="ccAgAdd" ${full ? 'disabled title="Maximum four priorities"' : ''}>${P.ic('plus')}Add priority</button></div>
        <div class="fld"><span class="lb">Suggested from your data</span><div class="list">${sg.map((x) => `<div class="li"><span class="badge out">${esc(x.l)}</span><div class="lm"><div class="lt"><span>${esc(x.t)}</span></div><div class="ls">${x.obj ? esc(x.obj) + ' · ' : ''}${P.inr(x.v)} at stake</div></div><button type="button" class="btn xs" data-act="ccAgAdd" data-k="${esc(x.k)}" ${full || used.has(x.k) ? 'disabled' : ''}>${used.has(x.k) ? 'Added' : 'Add'}</button></div>`).join('') || '<div class="muted small">No data-backed suggestions in this scope.</div>'}</div></div>
        <div class="fld"><span class="lb">Send to</span><div class="radio-cards">${Object.entries(AUD_L).map(([k, l]) => `<label><input type="radio" name="ag-aud" value="${k}" data-ch="ccAgAud" ${dr.aud === k ? 'checked' : ''}><span><b>${l}</b><span class="muted small">${P.num(agAud(Object.assign({}, dr, { aud: k })).length)} SEs</span></span></label>`).join('')}</div>
          ${dr.aud === 'stores' ? `<div class="cc-ag-stores">${stores.map((id) => `<label class="row small"><input type="checkbox" data-ch="ccAgStore" data-v="${id}" ${dr.stores.includes(id) ? 'checked' : ''}> ${esc(P.storeName(id))}</label>`).join('')}</div>` : ''}
          <span class="hint">All SEs inside the current filters (${esc(P.scopeLabel())}).</span></div></div>`,
      foot: `<span class="muted small">${P.num(rcp.length)} recipients</span><span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn" data-act="ccAgSave">Save draft</button><button class="btn primary" data-act="ccAgSave" data-pub="1" ${dr.items.length && rcp.length ? '' : 'disabled'}>${P.ic('send')}Send to ${P.num(rcp.length)} SEs</button>` };
  };
  P.I.ccAgT = (v, el) => { const x = P.S.cc.agDraft.items[+el.dataset.i]; if (x) x.t = v; return false; };
  P.I.ccAgO = (v, el) => { const x = P.S.cc.agDraft.items[+el.dataset.i]; if (x) x.obj = v; return false; };
  P.A.ccAgRm = (d) => { P.S.cc.agDraft.items.splice(+d.i, 1); };
  P.A.ccAgAdd = (d) => { const dr = P.S.cc.agDraft; if (dr.items.length >= 4) return; if (d.k) { const x = agSuggest().find((s) => s.k === d.k); if (x && !dr.items.some((i) => i.kind === x.k)) dr.items.push({ t: x.t, obj: x.obj, kind: x.k }); } else dr.items.push({ t: '', obj: '', kind: 'custom' }); };
  P.C.ccAgAud = (v) => { P.S.cc.agDraft.aud = v; };
  P.C.ccAgStore = (v, el) => { const st = P.S.cc.agDraft.stores; const id = el.dataset.v; const i = st.indexOf(id); if (v && i < 0) st.push(id); if (!v && i >= 0) st.splice(i, 1); };
  P.A.ccAgSave = (d) => {
    const dr = P.S.cc.agDraft; if (!dr) return; const items = dr.items.map((x) => ({ t: String(x.t || '').trim(), obj: String(x.obj || '').trim(), kind: x.kind })).filter((x) => x.t).slice(0, 4);
    const a = agNorm() || (D.agenda = { items: [], published: null, version: 0, acks: [] });
    a.items = items; a.aud = dr.aud; a.stores = dr.stores.slice(); P.S.modal = null;
    if (!items.length) { a.published = null; a.dirty = false; P.log('Cleared this week’s focus'); P.toast('Weekly focus cleared'); return; }
    if (d.pub) { P.A.ccAgPublish(); return; }
    if (a.published) a.dirty = true; P.log('Saved weekly focus draft'); P.toast('Weekly focus saved · send it when ready');
  };
  P.A.ccAgPublish = () => {
    const a = agNorm(); if (!a || !a.items.length) return; const ses = agAud({ aud: a.aud || 'all', stores: a.stores || [] });
    if (!ses.length) { P.toast('No SEs match the selected audience', { err: 1 }); return; }
    const text = 'This week’s focus (week ' + D.week.no + '): ' + a.items.map((x, i) => `${i + 1}) ${x.t}${x.obj ? ' — ' + x.obj : ''}`).join(' ');
    const n = P.sendNudge({ text, ses: ses.map((s) => s.id), source: 'Broadcast', audience: 'This week’s focus · ' + ses.length + ' SEs', pri: 'High', ack: true });
    a.published = P.clock(); a.version = (a.version || 0) + 1; a.ses = ses.map((s) => s.id); a.acks = []; a.dirty = false; a.nudge = n.id;
    P.toast('This week’s focus sent to ' + ses.length + ' SEs · tracking who has read it', { link: ['Nudges & Follow-ups', '#/nudges?tab=history'] });
  };
  P.A.ccAgRemind = () => {
    const a = agNorm(); const inScope = new Set(P.ses().map((s) => s.id)); const ids = (a.ses || []).filter((id) => inScope.has(id) && !a.acks.includes(id));
    if (!ids.length) return; P.sendNudge({ text: 'Please acknowledge this week’s focus', ses: ids, source: 'Manual', audience: 'Weekly focus not acknowledged (' + ids.length + ')', pri: 'High', ack: true });
    a.reminded = (a.reminded || 0) + 1; P.S.drawer = null; P.toast('Reminder sent to ' + ids.length + ' SEs');
  };

  /* ---------- shared small visuals (HTML bars, inline SVG line chart; no libraries) ---------- */
  const W = (v) => Math.max(0, Math.min(100, v * 100)).toFixed(1) + '%';
  // Target bar: solid = achieved, hatched = remainder, tick = expected by now
  /* Tick strip — the one progress language for every card (reference: "Success Rate"): ~40 thin rounded ticks.
     Filled ticks run a light→navy blue ramp; the rest are pale. Optional: dark pill marker on the value, small triangle at "expected by now",
     and a pale-red run for the shortfall up to the target. Segment mode colours ticks by share (bands, mixes). */
  const hexRGB = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mixC = (a, b, t) => { const A = hexRGB(a), Bc = hexRGB(b); return `rgb(${A.map((x, i) => Math.round(x + (Bc[i] - x) * t)).join(',')})`; };
  const SOFTC = { '#16a34a': '#5cb88e', '#17895c': '#5cb88e', '#e2a400': '#e8bd52', '#e8a33a': '#e8bd52', '#dc2626': '#e07a72', '#c8423b': '#e07a72', '#5aa9e6': '#9db6ea', '#8fb0e8': '#c9d6f2', '#163a7f': '#9db7ec' };
  const tickStrip = (o) => { const n = o.n || 40; const ticks = [];
    if (o.segs) { const segs = o.segs.filter((x) => x.v > 0); const t = segs.reduce((a, x) => a + x.v, 0) || 1; let acc = 0; const edges = segs.map((x) => (acc += x.v / t));
      for (let i = 0; i < n; i++) { const pos = (i + 0.5) / n; const k = edges.findIndex((e) => pos <= e + 1e-9); const sg = segs[k < 0 ? segs.length - 1 : k]; ticks.push(!sg || sg.h ? ['e', ''] : ['f', P.stKind(sg.c) ? P.stDot(sg.c) : SOFTC[sg.c] || sg.c, sg.l]); } }
    else { const v = Math.max(0, Math.min(1, o.v || 0)); for (let i = 0; i < n; i++) { const pos = (i + 0.5) / n; ticks.push(pos <= v ? ['f', mixC('#9db7ec', '#3d63b8', v ? Math.min(1, Math.pow(pos / v, 1.4)) : 1)] : o.exp != null && pos <= o.exp && o.short ? ['s', ''] : ['e', '']); } }
    const pill = o.pill != null ? `<span class="tk-pill" style="left:${(Math.max(0, Math.min(1, o.v || 0)) * 100).toFixed(1)}%">${o.pill}</span>` : '';
    const ex = o.exp != null ? `<span class="tk-exp" style="left:${(Math.max(0, Math.min(1, o.exp)) * 100).toFixed(1)}%" title="Expected by now ${P.pct(o.exp)}"></span>` : '';
    return `<div class="tk ${o.sm ? 'sm' : ''} ${o.pill != null ? 'has-pill' : ''}" role="img" aria-label="${esc(o.title || '')}">${simpleTk(o)}${pill}${ex}</div>`; };
  // 24 Nov user ("make these progress bars simpler, the current bars look complex"): one continuous bar instead of 36 ticks ·
  // value bars = the app's blue progress gradient on a light track; segment bars = solid segments with 2px gaps; the grey line marks "expected by now"
  const simpleTk = (o) => {
    if (o.segs) { const segs = o.segs.filter((x) => x.v > 0); return `<span class="tk-s seg">${segs.map((x) => `<i style="flex:${x.v} 1 0;background:${x.h ? '#eef1f6' : P.stKind(x.c) ? P.stDot(x.c) : SOFTC[x.c] || x.c}"${x.l ? ` title="${esc(x.l)}"` : ''}></i>`).join('')}</span>`; }
    const v = Math.max(0, Math.min(1, o.v || 0)); return `<span class="tk-s"><i style="width:${(v * 100).toFixed(1)}%"></i></span>`;
  };
  const tBar = (ach, exp, title, pill) => tickStrip({ v: ach, exp, title, pill, n: 36 });
  // Share the tick strip with every page (Needs attention, Team): KPI bars use the same language as the Command Centre
  P.tickStrip = tickStrip; P.kbar = (v, exp, segs) => (segs ? tickStrip({ segs, n: 36 }) : tickStrip({ v, exp, n: 36 }));
  // Simple bar — used by every section below the KPI cards: one rounded track, a navy fill (or soft segments with 2px gaps),
  // optional pale-red shortfall up to the target and a small triangle at "expected by now".
  const simpleBar = (o) => { let inner = '';
    if (o.segs) { const segs = o.segs.filter((x) => x.v > 0); const t = segs.reduce((a, x) => a + x.v, 0) || 1; const fl = (v) => Math.max(0.06, v / t);
      inner = segs.map((x) => `<i style="flex:${fl(x.v)};${x.h ? '' : 'background:' + P.fill(P.stKind(x.c) ? x.c : SOFTC[x.c] || x.c)}" class="${x.h ? 'h' : ''}" title="${esc(x.l || '')}"></i>`).join(''); return `<div class="sbar seg" role="img" aria-label="${esc(o.title || '')}">${inner}</div>`; }
    const v = Math.max(0, Math.min(1, o.v || 0)); const e = o.exp != null ? Math.max(0, Math.min(1, o.exp)) : null;
    inner = `<i class="f" style="width:${(v * 100).toFixed(1)}%"></i>${e != null && o.short && e > v ? `<i class="s" style="left:${(v * 100).toFixed(1)}%;width:${((e - v) * 100).toFixed(1)}%"></i>` : ''}`;
    return `<div class="sbar" role="img" aria-label="${esc(o.title || '')}"><span class="sbar-t">${inner}</span>${e != null ? `<span class="tk-exp" style="left:${(e * 100).toFixed(1)}%"></span>` : ''}</div>`; };
  // Hover detail for a card's progress bar: keeps the visible card text to one short line
  const tip = (txt, inner) => `<div class="cc-tip" tabindex="0" aria-label="${esc(txt)}" data-tip="${esc(txt)}">${inner}</div>`;
  // Segmented bar: [{v, c, l, h(atched)}]
  const sBar = (segs) => tickStrip({ segs });
  const legend = (segs) => `<div class="cc-lg">${segs.map((s) => `<span><i class="${s.h ? 'cc-hatch' : ''}" style="${s.h ? '' : 'background:' + s.c}"></i>${esc(s.l)} <b class="num">${s.f ? s.f(s.v) : P.num(s.v)}</b></span>`).join('')}</div>`;
  // Paired comparison bars: current (solid) vs comparison (hatched)
  const pair = (cur, prev, l1, l2) => { const m = Math.max(cur, prev, 1); return `<div class="cc-pr"><div><span>${esc(l1)}</span><i style="width:${W(cur / m)}"></i><b class="num">${P.num(cur)}</b></div><div><span>${esc(l2)}</span><i class="cc-hatch" style="width:${W(prev / m)}"></i><b class="num">${P.num(prev)}</b></div></div>`; };
  // Cumulative line chart through the working day. series: [{v:[...], c, dash, area, l}], x = minutes
  const lineDay = (xs, series, o = {}) => {
    // Cumulative day chart on the shared chart frame (smooth lines, HTML labels, hover tooltip per hour)
    const w = 640, h = o.h || 220, pl = 40, pr = 12, pt = 14, pb = 24;
    const max = Math.max(1, ...series.flatMap((s) => s.v.filter((x) => x != null)));
    const nice = (v) => { const e = Math.pow(10, Math.floor(Math.log10(v))); const m = v / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * e; }; const top = nice(max);
    const X = (t) => pl + (w - pl - pr) * (t - xs[0]) / (xs[xs.length - 1] - xs[0]); const Y = (v) => pt + (h - pt - pb) * (1 - v / top);
    let g = ''; const L = [];
    for (let i = 0; i <= 4; i++) { const v = top * i / 4; g += `<line x1="${pl}" x2="${w - pr}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="gl${i ? '' : ' base'}"/>`; L.push({ x: pl - 8, y: Y(v), t: P.num(v), k: 'ay' }); }
    xs.forEach((t) => { if (t % 120 === 0) L.push({ x: X(t), y: h - 2, t: String(t / 60).padStart(2, '0') + ':00', k: 'ax' }); });
    const lines = series.map((s, si) => { const pts = s.v.map((v, i) => (v == null ? null : [X(xs[i]), Y(v)])).filter(Boolean); if (!pts.length) return ''; const d = P.ch.smooth(pts);
      return `${s.area ? `<defs><linearGradient id="ccg${si}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${s.c}" stop-opacity=".1"/><stop offset="1" stop-color="${s.c}" stop-opacity=".1"/></linearGradient></defs><path d="${d} L${pts[pts.length - 1][0].toFixed(1)} ${Y(0)} L${pts[0][0].toFixed(1)} ${Y(0)} Z" fill="url(#ccg${si})"/>` : ''}<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${s.dash ? 1.6 : 2.25}" ${s.dash ? 'stroke-dasharray="5 5"' : ''} stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`; }).join('');
    let nx = '';
    if (o.now != null) { nx = `<line x1="${X(o.now).toFixed(1)}" x2="${X(o.now).toFixed(1)}" y1="${pt}" y2="${h - pb}" stroke="#163a7f" stroke-width="1" opacity=".3" vector-effect="non-scaling-stroke"/>`; L.push({ x: X(o.now), y: pt - 2, t: 'Now ' + esc(o.nowL || ''), k: 'now' }); }
    const hrs = xs.filter((t) => t % 60 === 0), step = (w - pl - pr) / Math.max(1, (xs[xs.length - 1] - xs[0]) / 60);
    const cols = hrs.map((t) => { const i = xs.indexOf(t); return { x0: Math.max(pl, X(t) - step / 2), w: step, cx: X(t), tip: `<b class="vt-h">${String(t / 60).padStart(2, '0')}:00</b>${series.filter((s) => s.v[i] != null).map((s) => P.ch.tipRow(s.c, s.l, P.num(s.v[i]))).join('')}` }; });
    return `<div role="img" aria-label="${esc(o.aria || 'Cumulative progress through the day')}">${P.ch.frame(w, h, g + lines + nx, L, cols, 'vz-line cc-line2')}</div>`;
  };
  // AI insight: one short line the Manager can read at a glance; evidence, reason and next step sit in the hover title.
  const HL = (v, cls) => `<b class="cc-hl${cls ? ' ' + cls : ''}">${v}</b>`;
  const plain = (h) => String(h || '').replace(/<[^>]+>/g, '').replace(/"/g, '&quot;');
  const aiLine = (what, ev, why, next, cta) => `<div class="cc-ai cc-ai1" title="${plain([ev && 'Evidence: ' + ev, why && 'Why it matters: ' + why, next && 'Next: ' + next].filter(Boolean).join(' · '))}">${ic('sparkle', 15)}<div class="cc-ai-b">${what}</div>${cta || ''}</div>`;

  /* ---------- 2 · Business performance (six KPIs with compact visuals) ---------- */
  const fullTarget = (ses, m, pr) => {
    // full-period target for the progress bar; expected-by-now is the pro-rated target the KPI already uses
    const per = pr.cur; const day = (s) => (m === 'ptgt' ? s.target.partnr : s.target.gmv) / D.monthDays;
    if (per === 'today') return { full: P.sum(ses, day), l: 'today’s' };
    if (per === 'week') return { full: P.sum(ses, (s) => day(s) * P.wk().len), l: 'this week’s' };
    if (per === 'mtd' && pr.key !== 'custom') return { full: P.sum(ses, (s) => (m === 'ptgt' ? s.target.partnr : s.target.gmv)), l: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][D.now.getMonth()] };
    return null; // completed periods: the period target is the full target
  };
  function kpis(ses, a, pr) {
    const c = a.cur, p = a.cmp;
    const vs = `<span class="kvs">${esc(pr.cmpL)}</span>`;
    const card = (o) => P.kpi({ l: o.l, icon: o.icon, v: `<span class="kvc">${o.v}</span>`, d: `<div class="cc-kv">${o.vis}</div><span class="kd">${P.delta(o.cur, o.prev)}${vs}</span>`, href: o.href, cls: 'kpi6' });
    const tgtVis = (val, m, extra) => {
      const done = c[m === 'ptgt' ? 'partnr' : 'gmv'], exp = c[m]; const F = fullTarget(ses, m, pr);
      if (!exp) return '<div class="cc-kl muted">No target set for this scope</div>';
      const pace = done / exp, cls = done >= exp ? 'pos' : 'neg';
      if (!F) return `${tip(`${P.inr(done)} of ${P.inr(exp)} target · ${P.pct(pace)} achieved${extra ? ' · ' + extra : ''}`, tBar(pace, null, 'Achievement'))}<div class="cc-kl"><b>${P.pct(pace)}</b> of target</div>`;
      const t = `${P.inr(done)} of ${P.inr(F.full)} ${F.l} target · Expected by now ${P.pct(exp / F.full)} (${P.inr(exp)}) · ${P.pct(pace)} of expected pace${extra ? ' · ' + extra : ''}`;
      return `${tip(t, tBar(done / F.full, exp / F.full, 'Achievement vs expected'))}<div class="cc-kl"><b>${P.pct(done / F.full)}</b> of target · <span class="${cls}">${done >= exp ? 'on pace' : 'behind pace'}</span></div>`;
    };
    const share = c.partnr / Math.max(1, c.gmv);
    const q = c.qorders / Math.max(1, c.orders);
    const cmpL = pr.cmpL.replace(/^vs /, '');
    return `<div class="grid g3 kpi-grid">
      ${card({ l: 'Retail GMV', icon: 'rupee', v: P.inr(c.gmv), cur: c.gmv, prev: p.gmv, href: withGeo('#/analytics'), vis: tgtVis(c.gmv, 'tgt') })}
      ${card({ l: 'Partnr GMV', icon: 'box', v: P.inr(c.partnr), cur: c.partnr, prev: p.partnr, href: withGeo('#/products?view=partnr'), vis: tgtVis(c.partnr, 'ptgt', `${P.pct(share, 1)} of retail GMV`) })}
      ${card({ l: 'Total orders', icon: 'cart', v: P.num(c.orders), cur: c.orders, prev: p.orders, href: withGeo('#/orders'), vis: `${tip(`${P.num(c.qorders)} of ${P.num(c.orders)} orders are ₹${P.num(P.cfg('qualifying_min'))} or more · ${P.num(c.orders - c.qorders)} below`, sBar([{ v: c.qorders, c: '#163a7f', l: 'Qualifying' }, { v: c.orders - c.qorders, h: 1, l: 'Below ₹' + P.num(P.cfg('qualifying_min')) }]))}<div class="cc-kl"><b>${P.pct(q)}</b> qualifying (₹${P.num(P.cfg('qualifying_min'))}+)</div>` })}
      ${card({ l: 'Buying customers', icon: 'users', v: P.num(c.buyers), cur: c.buyers, prev: p.buyers, href: withGeo('#/mechanics?tab=all&kpi=transacting'), vis: pair(c.buyers, p.buyers, pr.label, cmpL) })}
      ${card({ l: 'New customers', icon: 'userplus', v: P.num(c.newc), cur: c.newc, prev: p.newc, href: withGeo('#/mechanics?tab=all&kpi=new'), vis: pair(c.newc, p.newc, pr.label, cmpL) })}
      ${card({ l: 'Reactivated customers', icon: 'refresh', v: P.num(c.react), cur: c.react, prev: p.react, href: withGeo('#/mechanics?tab=all&kpi=reactivated'), vis: pair(c.react, p.react, pr.label, cmpL) })}
    </div>${bpInsight(ses, c, p, pr)}`;
  }
  // One evidence-based line for the section: target pace first (measured), then which KPI moved most.
  function bpInsight(ses, c, p, pr) {
    if (!c.tgt) return '';
    const g = c.gmv / c.tgt, pt = c.ptgt ? c.partnr / c.ptgt : null;
    const moves = [['buying customers', c.buyers, p.buyers], ['new customers', c.newc, p.newc], ['reactivated customers', c.react, p.react], ['orders', c.orders, p.orders]].map(([l, a, b]) => ({ l, ch: P.chg(a, b) })).filter((x) => x.ch != null && isFinite(x.ch)).sort((a, b) => Math.abs(b.ch) - Math.abs(a.ch));
    const m = moves[0];
    // One short line with the numbers highlighted; the full evidence sits in the hover title.
    const H = (v, cls) => `<b class="cc-hl${cls ? ' ' + cls : ''}">${v}</b>`;
    const pc = (v) => H(P.pct(v), v >= 1 ? 'pos' : 'neg');
    const what = pt != null && pt < g - 0.05 ? `Partnr GMV is at ${pc(pt)} of expected pace, behind Retail at ${pc(g)}` : `Retail GMV is at ${pc(g)} of expected pace${pt != null ? `, Partnr at ${pc(pt)}` : ''}`;
    const mv = m ? ` · ${esc(m.l[0].toUpperCase() + m.l.slice(1))} ${H((m.ch >= 0 ? '▲ ' : '▼ ') + P.pct(Math.abs(m.ch), 1), m.ch >= 0 ? 'pos' : 'neg')}` : '';
    const ev = `${P.inr(c.gmv)} against ${P.inr(c.tgt)} pro-rated target (${pr.label})${m ? `; biggest move: ${m.l} ${m.ch >= 0 ? 'up' : 'down'} ${P.pct(Math.abs(m.ch), 1)} ${pr.cmpL}` : ''}`;
    const gap = pt != null && pt < g ? `<a class="btn sm" href="${withGeo('#/products?view=partnr')}">Partnr products</a>` : g < 1 ? `<a class="btn sm" href="${withGeo('#/analytics?view=city')}">Sales Analytics</a>` : '';
    return `<div class="cc-ai cc-ai1" title="${esc(ev)}">${ic('sparkle', 15)}<div class="cc-ai-b">${what}${mv}</div>${gap}</div>`;
  }

  /* =====================================================================
     Overview cards (v6): headline numbers + a top-3 exception list + a previous-period comparison + one VIEW ALL.
     Nothing here grows with the number of SEs.
     ===================================================================== */
  const VA = (href, label) => `<a class="cc-va" href="${href}" aria-label="View all: ${esc(label)}">View all ${ic('right', 11)}</a>`;
  const card6 = (cls, title, sub, va, body) => `<section class="card cc-ov ${cls}"><div class="ch"><div><h2>${title}</h2><div class="sub">${sub}</div></div><div class="acts">${va}</div></div>${body}</section>`;
  const exList = (rows, empty) => (rows.length ? `<ol class="cc-ex">${rows.map((r) => `<li><a href="${r.href}"><b>${r.t}</b><span>${r.s}</span></a>${r.r ? `<span class="cc-ex-r">${r.r}</span>` : ''}</li>`).join('')}</ol>` : `<div class="cc-ex-empty muted small">${empty}</div>`);

  /* ---------- Since last week strip (biggest week-on-week moves) ---------- */

  /* ---------- Team health: bands now vs last week ---------- */
  // Band a week ago, derived from data: month-to-date pace excluding this week's days (MTD minus week-to-date). Illustrative.

  /* ---------- Customer opportunities ---------- */

  /* ---------- Money at stake: campaigns and incentives ---------- */
  const MON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
  const dOf = (t) => { const m = /(\d+)\s+([A-Za-z]{3})/.exec(t || ''); return m ? new Date(D.now.getFullYear(), MON[m[2]], +m[1]) : null; };
  function money(ses) {
    const cl = new Set(ses.map((s) => s.cluster)); const now = D.now;
    const camps = (D.campaigns || []).filter((c) => c.status === 'Active' && (c.scope || []).some((x) => cl.has(x))).map((c) => { const a = dOf(c.start), b = dOf(c.end); const span = a && b ? Math.max(1, (b - a) / 864e5 + 1) : 1; const el = a ? Math.min(span, Math.max(0, (now - a) / 864e5 + 1)) : span; const prog = c.achieved / Math.max(1, c.target); const exp = el / span; return { c, prog, exp, left: b ? Math.max(0, Math.ceil((b - now) / 864e5)) : 0, gap: prog - exp }; }).sort((x, y) => x.gap - y.gap);
    const cut = +P.cfg('cc_camp_risk'); const risk = camps.filter((x) => x.gap < -cut);
    const fmtV = (c, v) => (/GMV/.test(c.kpi) ? P.inr(v) : P.num(v));
    const cRows = camps.map((x) => `<a class="cc-cp" href="${P.L.camp(x.c.id)}"><span class="cc-cp-n"><b>${esc(x.c.name)}</b>${x.gap < -cut ? '<span class="cc-risk">At risk</span>' : ''}</span>${tBar(x.prog, x.exp, 'Progress vs time elapsed')}<span class="cc-cp-s">${fmtV(x.c, x.c.achieved)} of ${fmtV(x.c, x.c.target)} ${esc(x.c.kpi.toLowerCase())} · ${P.pct(x.prog)} done vs ${P.pct(x.exp)} of time · ${P.num(x.left)} days left</span></a>`).join('');
    const ids = new Set(ses.map((s) => s.id));
    const push = ses.filter((s) => s.payout && s.payout.push); const disc = (D.discrepancies || []).filter((x) => x.status === 'Open' && (!x.se || ids.has(x.se)));
    const wk = (D.weeks || []).find((w) => /paying/.test(w.status)); const payOn = wk ? (/paying (.+)$/.exec(wk.status) || [])[1] : null; const payAmt = P.sum(ses, 'lastPayout');
    const inc = `<div class="cc-mi">
        <a class="cc-co-t" href="#/incentives?tab=eligibility&push=1"><span>Close to a threshold</span><b class="num">${P.num(push.length)}</b><small>SEs one push from a gate or slab</small></a>
        <a class="cc-co-t" href="#/incentives?tab=discrepancies"><span>Open discrepancies</span><b class="num">${P.num(disc.length)}</b><small>incentive disputes to settle</small></a>
        <a class="cc-co-t" href="#/incentives?tab=payouts"><span>Next payout</span><b class="num">${payOn ? esc(payOn) : '—'}</b><small>${wk ? `${esc(wk.label)} · ${P.inr(payAmt)} confirmed` : 'no confirmed run'}</small></a></div>
      ${exList(push.slice().sort((a, b) => (b.payout.onOffer - b.payout.earned) - (a.payout.onOffer - a.payout.earned)).slice(0, 3).map((s) => ({ t: esc(s.name), s: esc(s.payout.push), href: P.L.se(s.id, 'incentives') })), 'Nobody is one push from a threshold.')}`;
    return card6('cc-money', 'Money at stake', `Live campaigns and this week’s incentives · ${risk.length ? `<span class="neg b">${risk.length} campaign${risk.length > 1 ? 's' : ''} at risk</span>` : 'no campaign at risk'} <span title="At risk = progress more than ${P.pct(cut)} behind the share of campaign time elapsed (setting)">${P.cfgBadge('cc_camp_risk')}</span>`, '',
      `<div class="cc-mg"><div><div class="cc-ov-h"><b>Campaigns</b>${VA(withGeo('#/campaigns'), 'Campaigns')}</div>${cRows || '<div class="muted small">No live campaigns in this scope.</div>'}<div class="muted xs mt8">Campaign progress is reported for the whole campaign, not by geography.</div></div>
        <div><div class="cc-ov-h"><b>Incentives</b>${VA('#/incentives', 'Incentives & Payouts')}</div>${inc}</div></div>`);
  }

  /* ---------- 3 · Needs attention (carousel of prioritised issue categories) ---------- */
  function needs(na) {
    const un = na.filter((i) => !P.NA.fin(i.out)); const open = un.filter((i) => i.resp !== 'sug'); const cats = P.NA.cats(un); const NA_TOP = 9; // the nine most urgent categories; the rest are one click away in View all
    const crit = open.filter((i) => i.pri === 'critical').length, high = open.filter((i) => i.pri === 'high').length, mine = open.filter(P.NA.isMine).length;
    const href = (c) => (c.id === 'suggest' ? wl({ resp: 'sug' }) : wl({ view: 'category', area: c.area, cat: c.id }));
    const AREA = { spocs: 'SEs & Field', team: 'SEs & Team', field: 'Beat Plans & Field', customers: 'Customers', cust: 'Customers', orders: 'Orders & Service', all: 'Optional' };
    // The whole card opens its category; no separate button
    const card = (c, i) => `<a class="cc-cc ${c.crit ? 'crit' : c.high ? 'high' : ''}" href="${href(c)}" aria-label="${esc(c.l)}: ${esc(c.cta)}">
        <div class="cc-cc-h"><span class="cc-cc-r">${i + 1}</span><span class="cc-cc-a">${esc(AREA[c.area] || '')}</span>${c.id === 'suggest' ? '<span class="badge ai">AI</span>' : ''}</div>
        <h3>${esc(c.l)}</h3>
        <div class="cc-cc-n"><b class="num">${P.num(c.n)}</b> ${c.id === 'suggest' ? 'to review' : 'open'}${c.crit ? ` · <span class="cc-cc-c">${P.num(c.crit)} critical</span>` : ''}${c.high ? ` · <span class="cc-cc-hi">${P.num(c.high)} high</span>` : ''}${c.id === 'suggest' ? '' : ` · ${P.num(c.mine)} need you`}</div>
        <p>${esc(c.ex)}</p></a>`;
    return `<section class="card cc-na"><div class="ch"><div><h2>Needs attention</h2><div class="sub">${P.num(open.length)} open cases · ${P.num(mine)} need your action · ${P.num(crit)} critical · ${P.num(high)} high · ${cats.length > NA_TOP ? `top ${NA_TOP} of ${cats.length} categories` : 'most urgent category first'}</div></div>
      <div class="acts"><button type="button" class="btn sm icon" data-act="ccCar" data-dir="-1" aria-label="Previous categories">${P.ic('left')}</button><button type="button" class="btn sm icon" data-act="ccCar" data-dir="1" aria-label="Next categories">${P.ic('right')}</button><a class="cc-va" href="${wl({})}" aria-label="View all cases">VIEW ALL ${ic('out', 11)}</a></div></div>
      ${cats.length ? `<div class="cc-car"><div class="cc-car-t" id="cc-car-t" tabindex="0" aria-label="Issue categories">${cats.slice(0, NA_TOP).map(card).join('')}</div></div>` : P.empty('All clear', 'Nothing needs you in this scope.', 'check')}</section>`;
  }
  P.A.ccCar = (d) => { try { const t = document.getElementById('cc-car-t'); if (t) t.scrollLeft += (+d.dir) * Math.max(260, t.clientWidth * 0.8); } catch (e) { /* no DOM */ } return false; };

  /* ---------- 4 · Sales execution pulse (actual vs expected through the day) ---------- */
  const patternSes = (ses, pr) => {
    const q = +P.cfg('cc_pattern_q');
    const w = ses.map((s) => ({ s, v: (s.p[pr.cur] || {}).visitsC || 0, o: (s.p[pr.cur] || {}).orders || 0 })).filter((x) => x.v > 0);
    if (w.length < 8) return { list: [], hiV: 0, loC: 0 };
    w.forEach((x) => { x.c = x.o / x.v; });
    const qt = (arr, p) => { const a = arr.slice().sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.max(0, Math.floor(p * (a.length - 1))))]; };
    const hiV = qt(w.map((x) => x.v), 1 - q), loC = qt(w.map((x) => x.c), q);
    return { list: w.filter((x) => x.v >= hiV && x.c <= loC), hiV, loC };
  };
  P.drawers.ccPattern = () => {
    const pr = P.per(); const p = patternSes(P.ses(), pr);
    return { title: 'High visits, low orders', sub: `${p.list.length} SEs · top ${P.pct(P.cfg('cc_pattern_q'))} by visits and bottom ${P.pct(P.cfg('cc_pattern_q'))} by orders per visit · ${esc(pr.label)}`, pre: '<div class="row gap4 mb8"><span class="badge ai">AI pattern</span><span class="illus">Association — check pitch quality before acting</span></div>',
      body: `<div class="list">${p.list.sort((a, b) => a.c - b.c).map((x) => `<div class="li">${P.who(x.s)}<span class="sp"></span><span class="small muted nowrap">${P.num(x.v)} visits · ${P.num(x.o)} orders · ${P.num(x.c, 2)}/visit</span></div>`).join('') || P.empty('No SEs match', '')}</div>
        <div class="note">Evidence: ${P.num(p.hiV)}+ visits and at most ${P.num(p.loC, 2)} orders per visit in the period. Visits alone are not proof of poor work.</div>`,
      foot: p.list.length ? `<a class="btn" href="${withGeo('#/team?view=coaching')}">Coaching view</a><span class="sp"></span><button class="btn primary" data-act="nudge" data-ses="${p.list.map((x) => x.s.id).join(',')}" data-text="Lots of visits but few orders — ask for the order on every visit and open with the Partnr Switch offer.">${P.ic('send')}Coaching nudge to ${p.list.length}</button>` : '' };
  };
  const PM = [['visits', 'Visits'], ['calls', 'Calls'], ['orders', 'Field orders']];
  P.A.ccPm = (d) => { P.S.cc.pm = d.v; };
  function pulse(ses, pr, mode) {
    const ids = new Set(ses.map((s) => s.id)); const now = D.nowMin; const T0 = 8 * 60, T1 = 20 * 60;
    const xs = []; for (let t = T0; t <= T1; t += 30) xs.push(t);
    const cum = (times, upto) => xs.map((t) => (upto != null && t > upto + 29 ? null : times.filter((x) => x <= Math.min(t, upto != null ? upto : t)).length));
    const roster = ses.filter((s) => s.att.status !== 'leave' && s.att.status !== 'off'); const active = ses.filter(working);
    const vis = ses.flatMap((s) => D.beats[s.id].visits.map((v) => Object.assign({ se: s.id, store: s.store }, v)));
    const actT = (v) => { const i = v.interaction && D.intById[v.interaction]; return hmin(i ? i.time : v.time); };
    const doneV = vis.filter((v) => v.status === 'done' || v.status === 'inprogress'); const dueV = vis.filter((v) => v.tMin <= now);
    const hi = vis.filter((v) => v.prio === 'High'); const hiDone = hi.filter((v) => v.status === 'done' || v.status === 'inprogress'); const hiDue = hi.filter((v) => v.tMin <= now);
    const calls = D.interactions.filter((i) => i.type === 'call' && ids.has(i.se)); const c0 = calls.filter((i) => i.day === 0 && hmin(i.time) <= now), c1 = calls.filter((i) => i.day === 1);
    const ords = D.orders.filter((o) => o.se && ids.has(o.se) && !o.kam); const o0 = ords.filter((o) => o.daysAgo === 0 && hmin(o.time) <= now), o7 = ords.filter((o) => o.daysAgo === 7);
    const as0 = o0.filter((o) => o.source === 'Assisted'), as7 = o7.filter((o) => o.source === 'Assisted');
    const pm = PM.some((x) => x[0] === P.S.cc.pm) ? P.S.cc.pm : 'visits';
    let chart, status, note;
    if (pm === 'visits') {
      const exp = cum(vis.map((v) => v.tMin)), act = cum(doneV.map(actT), now); const r = doneV.length / Math.max(1, dueV.length);
      chart = lineDay(xs, [{ v: exp, c: 'rgba(22, 58, 127, .45)', dash: 1, l: 'Expected (beat-plan schedule)' }, { v: act, c: '#163a7f', area: 1, l: 'Completed' }], { now, nowL: D.nowL, aria: 'Visits completed vs scheduled' });
      status = { t: r >= 1.05 ? 'Ahead of schedule' : r >= 0.9 ? 'On track' : 'Behind schedule', tone: r >= 0.9 ? 'pos' : 'neg', s: `${P.num(doneV.length)} done vs ${P.num(dueV.length)} scheduled by ${D.nowL} (${P.pct(r)})`, k: [['Completed', P.num(doneV.length), '#163a7f'], ['Expected by now', P.num(dueV.length), 'dash'], ['Of schedule', P.pct(r), '']] };
      note = 'Expected line = cumulative visits by scheduled time in today’s beat plans.';
    } else if (pm === 'calls') {
      chart = lineDay(xs, [{ v: cum(c1.map((i) => hmin(i.time))), c: 'rgba(22, 58, 127, .45)', dash: 1, l: 'Yesterday' }, { v: cum(c0.map((i) => hmin(i.time)), now), c: '#163a7f', area: 1, l: 'Today' }], { now, nowL: D.nowL, aria: 'Calls today vs yesterday' });
      const y = c1.filter((i) => hmin(i.time) <= now).length;
      status = { t: c0.length >= y ? 'Ahead of yesterday' : 'Behind yesterday', tone: c0.length >= y ? 'pos' : 'neg', s: `${P.num(c0.length)} calls by ${D.nowL} vs ${P.num(y)} yesterday at the same time`, k: [['Today', P.num(c0.length), '#163a7f'], ['Yesterday, same time', P.num(y), 'dash']] };
      note = 'No call schedule or call target is assigned, so today is compared with yesterday (not an expectation).';
    } else {
      chart = lineDay(xs, [{ v: cum(as7.map((o) => hmin(o.time))), c: 'rgba(22, 58, 127, .45)', dash: 1, l: 'Same weekday last week' }, { v: cum(as0.map((o) => hmin(o.time)), now), c: '#163a7f', area: 1, l: 'Today' }], { now, nowL: D.nowL, aria: 'SE-assisted orders today vs last week' });
      const y = as7.filter((o) => hmin(o.time) <= now).length;
      status = { t: as0.length >= y ? 'Ahead of last week' : 'Behind last week', tone: as0.length >= y ? 'pos' : 'neg', s: `${P.num(as0.length)} SE-assisted orders by ${D.nowL} vs ${P.num(y)} last week`, k: [['Today', P.num(as0.length), '#163a7f'], ['Same day last week', P.num(y), 'dash']] };
      note = 'Field orders = orders with source “Assisted” (existing definition). No field-order target exists, so the comparison is the same weekday last week.';
    }
    const ans = calls.filter((i) => i.day === 0 && hmin(i.time) <= now && i.outcome === 'No answer').length;
    const bars = `<div class="cc-gp"><div class="cc-gph"><b>Visits</b><span class="muted small">${P.num(doneV.length)} done · ${P.num(dueV.length)} due so far · ${P.num(vis.length)} planned</span></div>${sBar([{ v: doneV.length, c: '#163a7f', l: 'Done' }, { v: Math.max(0, dueV.length - doneV.filter((v) => v.tMin <= now).length), c: '#e8833a', l: 'Due, not done' }, { v: Math.max(0, vis.length - Math.max(dueV.length, doneV.length)), h: 1, l: 'Later today' }])}
        <div class="cc-gph mt8"><b>High priority</b><span class="muted small">${P.num(hiDone.length)} done · ${P.num(hiDue.length)} due · ${P.num(hi.length)} planned</span></div>${sBar([{ v: hiDone.length, c: '#163a7f', l: 'Done' }, { v: Math.max(0, hiDue.length - hiDone.filter((v) => v.tMin <= now).length), c: '#e8833a', l: 'Due, not done' }, { v: Math.max(0, hi.length - Math.max(hiDue.length, hiDone.length)), h: 1, l: 'Later today' }])}
        <div class="cc-gph mt8"><b>Calls</b><span class="muted small">${P.num(c0.length)} completed · no call target assigned</span></div>${sBar([{ v: c0.length - ans, c: '#163a7f', l: 'Connected' }, { v: ans, h: 1, l: 'No answer' }])}
        <div class="cc-gph mt8"><b>Field orders</b><span class="muted small">${P.num(as0.length)} SE-assisted of ${P.num(o0.length)} orders · no target</span></div>${sBar([{ v: as0.length, c: '#163a7f', l: 'SE-assisted' }, { v: o0.length - as0.length, h: 1, l: 'Self-order' }])}
        ${legend([{ c: '#163a7f', l: 'Done / connected / assisted', v: '', f: () => '' }, { c: '#e8833a', l: 'Due, not done', v: '', f: () => '' }, { h: 1, l: 'Later / other', v: '', f: () => '' }])}</div>`;
    const nci = na0().filter((i) => i.cat === 'attendance' && i.resp !== 'sug' && !P.NA.fin(i.out)).length;
    const ready = ses.filter((s) => D.beats[s.id].status === 'published').length, withPlan = ses.filter((s) => D.beats[s.id].visits.length || D.beats[s.id].status !== 'unplanned').length;
    const readiness = `<div class="cc-rd"><span class="small b">SE readiness</span>${tBar(active.length / Math.max(1, roster.length), null, 'Checked in of rostered')}<span class="small"><b class="num">${P.num(active.length)}</b> of ${P.num(roster.length)} rostered checked in</span>${roster.length - active.length ? `<a class="small" href="${wl({ view: 'category', area: 'spocs', cat: 'attendance' })}">${P.num(roster.length - active.length)} not working · ${P.num(nci)} attendance cases</a>` : ''}</div>`;
    const beatLine = mode === 'morning' ? `<div class="cc-fl">${ic('route', 14)}<span>Beat plans ready for <b>${P.num(ready)} of ${P.num(withPlan)}</b> SEs</span><a class="cc-va" href="${withGeo('#/beat')}" aria-label="View all beat plans">VIEW ALL ${ic('out', 11)}</a></div>` : '';
    return `<section class="card cc-pulse"><div class="ch"><div><h2>Sales execution pulse</h2><div class="sub">Today · ${{ morning: 'readiness and early progress', midday: 'actual vs expected and emerging gaps', evening: 'completed vs planned and outcomes' }[mode]} · ${esc(P.scopeLabel())}</div></div>
      <div class="acts"><a class="btn sm ghost" href="${withGeo('#/team?view=all')}">Team ${ic('out', 12)}</a><a class="btn sm ghost" href="${withGeo('#/interactions')}">Calls &amp; Visits ${ic('out', 12)}</a><a class="btn sm ghost" href="${withGeo('#/beat')}">Beat Plans ${ic('out', 12)}</a></div></div>
      <div class="cc-pg"><div class="cc-pc"><div class="cc-pch">${P.pills(PM, pm, (id) => `data-act="ccPm" data-v="${id}"`)}<span class="cc-st ${status.tone}">${status.t}</span></div><div class="cc-kst" title="${esc(status.s)}">${(status.k || []).map(([l, v, c]) => `<div><span>${c === 'dash' ? '<i class="cc-dash"></i>' : c ? `<i style="background:${c}"></i>` : ''}${esc(l)}</span><b>${v}</b></div>`).join('')}</div>${chart}<div class="cc-lg"><span><i style="background:#163a7f"></i>${pm === 'visits' ? 'Completed' : 'Today'}</span><span><i class="cc-dash"></i>${pm === 'visits' ? 'Expected from schedule' : pm === 'calls' ? 'Yesterday' : 'Same weekday last week'}</span></div><div class="muted xs">${note}</div></div>${bars}</div>
      ${readiness}${beatLine}${pulseInsight(ses, pr, mode, { vis, doneV, dueV, now })}</section>`;
  }
  const na0 = () => P.NA.items();
  function pulseInsight(ses, pr, mode, X) {
    const cand = [];
    const absent = ses.filter((s) => s.att.status === 'nci' || s.att.status === 'absent'); const absHi = absent.flatMap((s) => D.beats[s.id].visits.filter((v) => v.prio === 'High' && v.status !== 'done'));
    if (absHi.length) cand.push({ m: ['morning', 'midday'], h: () => aiLine(`${HL(P.num(absHi.length), 'neg')} high-priority visits at risk · ${HL(P.num(absent.length))} SEs not checked in`, `beat plans of ${absent.map((s) => esc(s.name)).slice(0, 3).join(', ')}${absent.length > 3 ? '…' : ''}; attendance status at ${D.nowL}`, 'these customers will not be visited today unless someone covers them', 'check the affected plans and decide who can cover (no plan is changed until you confirm)', `<a class="btn sm dark" href="${withGeo('#/beat?tab=replan')}">Review plans</a>`) });
    const st = Object.entries(P.groupBy(X.dueV, (v) => v.store)).map(([id, l]) => ({ id, due: l.length, done: X.doneV.filter((v) => v.store === id).length })).filter((x) => x.due >= 5).map((x) => Object.assign(x, { r: x.done / x.due })).filter((x) => x.r < 0.75).sort((a, b) => a.r - b.r);
    if (st.length) cand.push({ m: ['morning', 'midday', 'evening'], h: () => aiLine(`${HL(P.num(st.length), 'neg')} dark store${st.length > 1 ? 's' : ''} behind on visits · ${st.slice(0, 2).map((x) => `${esc(P.storeName(x.id))} ${HL(x.done + '/' + x.due)}`).join(', ')}`, st.slice(0, 2).map((x) => `${esc(P.storeName(x.id))} ${x.done} of ${x.due} scheduled visits done`).join(' · '), 'priority visits may slip into the afternoon or roll over', 'check with these stores’ SEs before reassigning visits', `<a class="btn sm dark" href="${'#/beat?tab=execution&store=' + st[0].id}">Review beat execution</a>`) });
    const vT = P.tot(ses, 'visitsC', 'today'), vL = P.tot(ses, 'visitsC', 'lwd'), oT = P.tot(ses, 'orders', 'today'), oL = P.tot(ses, 'orders', 'lwd');
    const dv = P.chg(vT, vL), dc = P.chg(oT / Math.max(1, vT), oL / Math.max(1, vL));
    if (dv != null && dc != null && isFinite(dv) && isFinite(dc) && (Math.abs(dv) >= 0.1 || Math.abs(dc) >= 0.1)) cand.push({ m: ['evening', 'midday', 'morning'], h: () => aiLine(`Visits ${HL((dv >= 0 ? '▲ ' : '▼ ') + P.pct(Math.abs(dv)), dv >= 0 ? 'pos' : 'neg')} · orders per visit ${HL((dc >= 0 ? '▲ ' : '▼ ') + P.pct(Math.abs(dc)), dc >= 0 ? 'pos' : 'neg')} vs last week`, `visits ${dv >= 0 ? '+' : '−'}${P.pct(Math.abs(dv))} and orders per visit ${dc >= 0 ? '+' : '−'}${P.pct(Math.abs(dc))} vs the same weekday last week (${P.num(oT / Math.max(1, vT), 2)} vs ${P.num(oL / Math.max(1, vL), 2)})`, 'more visits only help if they convert; possibly associated with pitch quality or visit mix', 'compare SEs with high visits and low orders before coaching', '<button type="button" class="btn sm dark" data-act="drawer" data-n="ccPattern">Investigate conversion</button>') });
    const r = X.doneV.length / Math.max(1, X.dueV.length);
    if (r >= 1.05) cand.push({ m: ['midday', 'evening', 'morning'], h: () => aiLine(`Visits ahead of schedule · ${HL(P.num(X.doneV.length), 'pos')} done vs ${HL(P.num(X.dueV.length))} due`, `${P.num(X.doneV.length)} done vs ${P.num(X.dueV.length)} scheduled by ${D.nowL}`, '', 'keep priority customers first in the afternoon', `<a class="btn sm" href="${withGeo('#/beat?tab=execution')}">Review coverage</a>`) });
    const c = cand.find((x) => x.m[0] === mode) || cand.find((x) => x.m.includes(mode)) || cand[0];
    return c ? c.h() : '';
  }

  /* ---------- 5 · Business intelligence (graphs; 2–3 developments chosen by size of change) ---------- */
  // Order-record windows for the selected period (category and order-status analysis); null when the data does not cover it.
  const winOf = (pr) => {
    const dom = D.now.getDate(); const prevLen = new Date(D.now.getFullYear(), D.now.getMonth(), 0).getDate(); const now = D.nowMin;
    const t = (o) => hmin(o.time) <= now;
    if (pr.key === 'today') return { cur: (o) => o.daysAgo === 0 && t(o), cmp: (o) => o.daysAgo === 7 && t(o) };
    if (pr.key === 'yday') return { cur: (o) => o.daysAgo === 1, cmp: (o) => o.daysAgo === 8 };
    if (pr.key === 'week') { const d = D.week.day; return { cur: (o) => o.daysAgo < d, cmp: (o) => o.daysAgo >= 7 && o.daysAgo < 7 + d }; }
    if (pr.key === 'mtd') return prevLen + dom - 1 <= 45 ? { cur: (o) => o.daysAgo < dom, cmp: (o) => o.daysAgo >= prevLen && o.daysAgo <= prevLen + dom - 1 } : null;
    return null;
  };

  /* =====================================================================
     Command Centre v7 — one card system (.cc5): title → hero number + delta chip → one visual → ≤3–5 rows.
     Numbers and graphs first; explanations live in hover tooltips. Navy = the measure; hatched = comparison; ink tick = target.
     ===================================================================== */
  const NAVY = '#163a7f', SOFT = '#8fb0e8', RED = '#c8423b', AMBER = '#e8833a';

  /* ---------- Why-analysis helpers: turn "this is high/low" into "because …" for the CM ---------- */
  const W$ = {
    pc: (x) => (x == null || !isFinite(x) ? '—' : (x >= 0 ? '▲ ' : '▼ ') + Math.abs(x * 100).toFixed(0) + '%'),
    // Split a sales change into its drivers: buying customers × orders per customer × order value
    drivers: (cur, prev) => { if (!prev || !prev.gmv || !prev.orders || !prev.buyers || !cur.orders || !cur.buyers) return null;
      const r = (a, b) => (b ? a / b - 1 : null);
      return [['buying customers', r(cur.buyers, prev.buyers)], ['orders per customer', r(cur.orders / cur.buyers, prev.orders / prev.buyers)], ['order value', r(cur.gmv / cur.orders, prev.gmv / prev.orders)]].filter((x) => x[1] != null); },
    // Where a shortfall sits: groups ranked by their share of the gap
    gapBy: (ses, key, m, t, k, nameOf) => { const G = Object.entries(P.groupBy(ses, (s) => s[key])).map(([id, x]) => ({ id, name: nameOf(id), gap: Math.max(0, P.tot(x, t, k) - P.tot(x, m, k)) })).filter((x) => x.gap > 0).sort((a, b) => b.gap - a.gap);
      const tot = P.sum(G, 'gap'); return { G, tot }; },
    cityName: (id) => (D.cityById[id] || {}).name || id,
    names: (xs, n) => { const a = xs.slice(0, n || 2).map((x) => x.name); return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || ''; },
  };
  const chip = (cur, prev, o = {}) => { const c = P.chg(cur, prev); if (c == null || !isFinite(c)) return ''; const up = o.inv ? c < 0 : c > 0; const flat = Math.abs(c) < 0.005; return `<span class="c5-chip ${flat ? '' : up ? 'up' : 'dn'}" title="${esc(o.t || '')}">${flat ? '' : c > 0 ? '▲ ' : '▼ '}${(Math.abs(c) * 100).toFixed(1)}%</span>`; };
  const tag = (t, tone) => `<span class="c5-chip ${tone || ''}">${t}</span>`;
  // No "View all" buttons: a card whose header would have one gets a linked title (hover shows ↗) instead.
  const ARR = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const vaLink = (href, lab, text) => `<a class="cc-va" href="${href}" aria-label="${esc(lab || 'View all')}">${text || 'View all'} ${ARR}</a>`;
  const head = (t, sub, right, ai) => { if (right && right.startsWith('\u0001')) { const [, href, lab] = right.split('\u0001'); right = vaLink(href, lab); }
    const ab = CUR ? askBtn(CUR) : ''; return `<div class="c5-h"><div class="c5-ht"><h3>${t}</h3>${sub ? `<div class="c5-sub">${sub}</div>` : ''}</div>${right || ab ? `<div class="c5-r">${ab}${right || ''}</div>` : ''}</div>${ai || ''}`; };
  const va = (href, label) => `\u0001${href}\u0001Open ${label || ''}`;
  const aiChip = (html, title) => `<div class="c5-ai" title="${esc(title || '')}">${ic('sparkle', 14)}<span>${html}</span></div>`;
  const B = (v) => `<b>${v}</b>`;
  const mini = (l, v, ch, href, cls) => `<${href ? `a href="${href}"` : 'div'} class="c5-mini ${cls || ''}"><span>${l}</span><span class="c5-mv"><b class="num">${v}</b>${ch || ''}</span></${href ? 'a' : 'div'}>`;
  const row = (o) => `<a class="c5-li" href="${o.href}">${o.av || `<span class="c5-ic">${ic(o.icon || 'users', 15)}</span>`}<span class="c5-li-m"><b>${o.t}</b><span>${o.s}</span></span><span class="c5-li-r">${o.r || ''}</span></a>`;
  const card = (span, cls, inner) => `<section class="cc5 s${span} ${cls || ''}">${inner}</section>`;
  /* ---------- Ask AI: the ✦ on a card opens a docked panel with what the card says, WHY, and a breakdown (reference: assistant side panel).
     Each card registers its answer while it renders (ASKS[key]); no insight boxes inside the cards any more. ---------- */
  let ASKS = {}, CUR = null; const RW = {};
  const askBtn = (k) => `<span role="button" tabindex="0" class="c5-askb ${P.S.cc.ask === k ? 'on' : ''}" data-act="ccAsk" data-k="${k}" aria-label="Ask AI about this card" title="Ask AI: why?">${ic('sparkle', 14)}</span>`;
  // Typed questions → the closest card answer (most specific topics first)
  const ASK_KW = [[/partnr/i, 'kpi-partnr'], [/campaign|win-back|switch drive/i, 'camp'], [/incentive|payout|gate/i, 'inc'], [/city|cities|dark store|store|region/i, 'lag'], [/categor|brake|lubricant|selling|product|brand/i, 'selling'],
    [/visit|beat|field|absent|check.?in|call/i, 'field'], [/reorder|overdue|customers? to win|win back/i, 'cust'], [/\bses?\b|team|coach|behind|pace/i, 'ses'], [/buying|buyer|new customer|reactivat/i, 'kpi-buyers'], [/order/i, 'kpi-orders'], [/retail|gmv|sales|revenue|target/i, 'kpi-gmv']];
  const askGo = (k, q, src) => { if (!P.S.cc.ask) { P.S.cc.askSide = !!P.S.ui.collapsed; P.S.ui.collapsed = true; } // the sidebar folds to icons while the panel is open
    P.S.cc.ask = k || P.S.cc.ask || 'ask'; P.S.cc.askLog = (P.S.cc.askLog || []).concat([{ k, q: q || (ASKS[k] || {}).q, src: src || (ASKS[k] || {}).src }]).slice(-6); P.S.cc.askAt = Date.now(); setTimeout(() => { if (P.R && P.R.name === 'command') P.render(); }, 950); };
  // ✦ on a card: the card lifts out of the page (flip-up), the page blurs, and an "Ask about <card>" menu opens under it.
  // Picking a question (or typing one) opens the docked panel with the answer.
  P.A.ccAsk = (d, el) => { const c = el && el.closest('.c5-kpi, .cc5'); if (!c) { askGo(d.k); return; } const r = c.getBoundingClientRect();
    const h = c.querySelector('h3, .c5-kh > span'); const cl = c.cloneNode(true); cl.querySelectorAll('[data-act],[id]').forEach((x) => { x.removeAttribute('data-act'); x.removeAttribute('id'); });
    P.S.cc.spot = { k: d.k, t: h ? h.textContent.trim() : 'this card', html: cl.outerHTML, r: { x: r.left, y: r.top, w: r.width, h: r.height }, at: Date.now() }; P.S.cc.spotQ = ''; };
  P.A.ccAskGo = (d) => askGo(d.k, d.q);
  P.A.ccSpotClose = () => { P.S.cc.spot = null; };
  P.after.push(() => { if (P.S.cc && P.S.cc.spot && (P.S.modal || P.S.drawer)) { P.S.cc.spot = null; P.render(); } }); // an action from the insight (e.g. Nudge) closes it
  // keep the insight fully on screen: measure it, then place it below the card, else above, else pinned to the bottom edge
  P.after.push(() => { const pop = document.querySelector('.c5-ins-pop'), sp = P.S.cc && P.S.cc.spot; if (!pop || !sp) return; const h = pop.offsetHeight, vh = window.innerHeight, g = 12;
    const below = sp.r.y + sp.r.h + g, above = sp.r.y - g - h; const top = below + h <= vh - g ? below : above >= g ? above : Math.max(g, vh - h - g); pop.style.top = top + 'px'; pop.classList.toggle('up', top < sp.r.y); });
  P.A.ccNoop = () => false;
  P.A.ccSpotPick = (d) => { P.S.cc.spot = null; askGo(d.k, d.q); };
  P.I.ccSpotQ = (v) => { P.S.cc.spotQ = v; return false; };
  P.A.ccSpotSend = () => { const q = String(P.S.cc.spotQ || '').trim(); const sp = P.S.cc.spot; if (!sp) return; const own = q && ASK_KW.some(([re, k]) => k === sp.k && re.test(q)); const hit = q && !own ? ASK_KW.find(([re]) => re.test(q)) : null; P.S.cc.spot = null; P.S.cc.spotQ = ''; askGo(hit ? hit[1] : sp.k, q || (ASKS[sp.k] || {}).q); }; // a question asked on a card stays on that card unless it is clearly about another topic
  P.A.ccAskClose = () => { P.S.cc.ask = null; P.S.cc.askLog = []; P.S.ui.collapsed = !!P.S.cc.askSide; };
  P.A.ccAskClear = () => { P.S.cc.askLog = []; };
  P.I.ccAskQ = (v) => { P.S.cc.askQ = v; return false; };
  P.A.ccAskSend = () => { const q = String(P.S.cc.askQ || '').trim(); if (!q) return; const hit = ASK_KW.find(([re]) => re.test(q)); P.S.cc.askQ = ''; askGo(hit ? hit[1] : null, q); };
  P.after.push(() => { const onCC = !!(P.R && P.R.name === 'command'); document.body.classList.toggle('c5-spot-open', onCC && !!P.S.cc.spot);
    const sq = document.getElementById('c5-spotq'); if (sq && !sq.dataset.kb) { sq.dataset.kb = 1; if (document.querySelector('.c5-spot.anim')) setTimeout(() => sq.focus(), 260); sq.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); P.S.cc.spotQ = sq.value; P.A.ccSpotSend(); P.render(); } }); }
    if (!window.__c5esc) { window.__c5esc = 1; document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && P.S.cc && P.S.cc.spot) { P.S.cc.spot = null; P.render(); } }); }
    document.body.classList.toggle('c5-ask-open', !!(P.R && P.R.name === 'command' && P.S.cc.ask)); const el = document.getElementById('c5-askq'); if (el && !el.dataset.kb) { el.dataset.kb = 1; el.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); P.S.cc.askQ = el.value; P.A.ccAskSend(); P.render(); } }); }
    const b = document.querySelector('.c5-askp-b'); if (b) b.scrollTop = b.scrollHeight; });
  // Gauge: semicircle arc, value in navy on a light track; number and label are HTML (never stretched)
  // Segmented arc (reference: "Automation Health"): radial ticks, light→navy ramp up to the value, pale after; triangle at "expected by now"; value in a navy callout pill
  const gauge = (pct, big, sub, tone, exp) => P.gauge(pct, big, sub, tone, exp); /* 4 Dec: the shared tick gauge component (mod-charts.js) */
  // Donut with hatched "rest"
  // L'AZURDE-style legend: short coloured dash + uppercase label above a big number

  /* ---------- 1 · Morning / midday / evening briefing (AI section with stat tiles) ---------- */
  function glance(ses, na) {
    const mine = na.filter(P.NA.isMine); const od = mine.filter((i) => i.overdue).length;
    const roster = ses.filter((s) => s.att.status !== 'leave' && s.att.status !== 'off'), act = ses.filter(working);
    const ready = ses.filter((s) => D.beats[s.id].status === 'published').length, withPlan = ses.filter((s) => D.beats[s.id].visits.length || D.beats[s.id].status !== 'unplanned').length;
    const vis = ses.flatMap((s) => D.beats[s.id].visits); const done = vis.filter((v) => v.status === 'done' || v.status === 'inprogress').length, due = vis.filter((v) => v.tMin <= D.nowMin).length; const vr = done / Math.max(1, due);
    const T = [
      { icon: 'check', v: P.num(mine.length), l: 'Decisions waiting', c: od ? tag(`${P.num(od)} overdue`, 'dn') : tag('none overdue', 'up'), href: wl({}) },
      { icon: 'users', v: `${P.num(act.length)}<small>/${P.num(roster.length)}</small>`, l: 'SEs checked in', c: roster.length - act.length ? tag(`${P.num(roster.length - act.length)} not in`, 'dn') : tag('all in', 'up'), href: withGeo('#/team?view=attendance') },
      { icon: 'route', v: `${P.num(ready)}<small>/${P.num(withPlan)}</small>`, l: 'Plans published', c: withPlan - ready ? tag(`${P.num(withPlan - ready)} to publish`, '') : tag('all live', 'up'), href: withGeo('#/beat?status=review') },
      { icon: 'pin', v: P.pct(vr), l: 'Visits vs expected', c: tag(vr >= 1 ? 'ahead' : vr >= 0.9 ? 'on track' : 'behind', vr >= 0.9 ? 'up' : 'dn'), href: withGeo('#/beat?tab=execution'), t: `${P.num(done)} of ${P.num(due)} visits scheduled by ${D.nowL}` },
    ];
    // Briefing as an AI section: one summary line with the numbers that matter, then the four stat tiles
    const mode = briefMode(); const ttl = (MODES.find((m) => m[0] === mode) || MODES[0])[1] + ' briefing';
    const sub = { morning: 'For your stand-up meeting today', midday: 'For your midday check-in', evening: 'For your end-of-day review' }[mode] || 'For your stand-up meeting today';
    const gap = roster.length - act.length;
    const sum = [od ? `${HL(P.num(od), 'neg')} decisions overdue` : `${HL(P.num(mine.length))} decisions waiting`, gap ? `${HL(P.num(gap), 'neg')} SEs not checked in` : 'everyone checked in', `visits at ${HL(P.pct(vr), vr >= 0.9 ? 'pos' : 'neg')} of plan`, withPlan - ready ? `${HL(P.num(withPlan - ready))} plans to publish` : ''].filter(Boolean).join(' · ');
    return `<section class="cc5 c5-brief"><div class="c5-glh c5-gtog" role="button" tabindex="0" data-act="ccBrief" data-v="hide" title="Collapse the briefing" aria-expanded="true"><h3>${ic('sparkle', 16)} ${ttl}</h3><span class="c5-sub">${sub}</span><span class="c5-gchev">${P.ic('up')}</span></div>
      <p class="c5-bsum">${sum}</p>
      <div class="c5-gl">${T.map((x) => `<a class="cc5 c5-tile" href="${x.href}" title="${esc(x.t || '')}"><span class="c5-ic">${ic(x.icon, 16)}</span><span class="c5-tl"><span class="c5-tv"><b class="num">${x.v}</b>${x.c}</span><span>${x.l}</span></span></a>`).join('')}</div></section>`;
  }

  /* ---------- 2 · Needs your attention (table of the top issue types) + Today's plan ---------- */
  function attention(na) {
    const mine = na.filter(P.NA.isMine); const crit = mine.filter((i) => i.pri === 'critical').length;
    const AREA = Object.assign({ spocs: 'SEs', customers: 'Customers', orders: 'Orders', all: '' }, Object.fromEntries(((P.NA && P.NA.AREAS) || [['team', 'SEs & Team'], ['field', 'Beat Plans & Field'], ['cust', 'Customers'], ['orders', 'Orders & Service']]).map((x) => [x[0], x[1]])));
    // SEs behind pace in 3 of the last 4 weeks: a grouped suggestion in Needs attention (Team owns coaching), but it always gets a row here
    const bhIt = na.find((i) => i.k === 'behindgrp'); const bhN = bhIt ? +(String(bhIt.title).match(/^\d+/) || [0])[0] : 0;
    // 19 Nov user: key customers (top 20% by GMV) lapsing always get a row here
    const hvL = keyLapsing(P.ses()); const hvIn = false;
    const g = P.NA.groups(mine).filter((gr) => gr.k !== 'hvrisk' || hvIn).slice(0, (bhN ? 4 : 5) - (hvL.length && !hvIn ? 1 : 0));
    const pri = (gr) => { const p = gr.list.some((i) => i.pri === 'critical') ? 'critical' : gr.list.some((i) => i.pri === 'high') ? 'high' : gr.list.some((i) => i.pri === 'medium') ? 'medium' : 'low'; return `<span class="na-p ${p}">${P.NA.PRI[p][0]}</span>`; };
    const why = (gr) => { const o = gr.list.filter((i) => i.overdue).length, c = gr.list.filter((i) => i.pri === 'critical').length; return c ? `${B(P.num(c))} critical` : o ? `${B(P.num(o))} past due` : `oldest ${B(P.age(gr.age || 0))}`; };
    // Field incidents: name what was reported (type breakdown from the item titles, e.g. "2 safety · 2 suspicious activity") instead of the area
    // Complaints: the complaint types (from "Shop · Type complaint"), e.g. "2 return not picked · 1 damaged item"
    const cmpType = (i) => (String(i.title).split(' · ')[1] || 'Other').replace(/ complaint$/i, '').trim().toLowerCase();
    const sublbl = (gr) => { if (gr.k === 'complaint') { const c = {}; gr.list.forEach((i) => { const t = cmpType(i); c[t] = (c[t] || 0) + 1; }); return Object.entries(c).sort((x, y) => y[1] - x[1]).map(([t, n]) => `${n} ${t}`).join(' · '); }
      if (gr.k !== 'issue') return AREA[gr.first.area] || ''; const c = {}; gr.list.forEach((i) => { const t = (String(i.title).split(' · ')[0] || 'Other').trim(); c[t] = (c[t] || 0) + 1; });
      return Object.entries(c).sort((x, y) => y[1] - x[1]).map(([t, n]) => `${n} ${t.toLowerCase() === 'suspicious' ? 'suspicious activity' : t.toLowerCase()}`).join(' · '); };
    const rows = g.map((gr) => `<tr class="c5-tr" data-act="go" data-href="${wl({ kind: gr.k, resp: 'mine' })}" title="Open ${esc(gr.meta.l)}"><td><b>${esc(gr.meta.l)}</b><span class="c5-muted" ${gr.k === 'issue' || gr.k === 'complaint' ? `title="${esc(gr.list.map((i) => i.title).join(' · '))}"` : ''}>${esc(sublbl(gr))}</span></td><td class="num"><b class="c5-n">${P.num(gr.n)}</b></td><td>${pri(gr)}</td><td class="c5-why" title="${esc(gr.first.why || '')}">${why(gr)}</td></tr>`).join('');
    const hvRow = hvL.length && !hvIn ? `<tr class="c5-tr" data-act="go" data-href="${withGeo('#/mechanics?tab=all&opp=reorder')}" title="Open the customers due to reorder"><td><b>Key customers lapsing</b><span class="c5-muted">Top 20% by GMV · Customers</span></td><td class="num"><b class="c5-n">${P.num(hvL.length)}</b></td><td><span class="na-p high">${P.NA.PRI.high[0]}</span></td><td class="c5-why">${B(P.inr(P.sum(hvL, (m) => m.aov || 0)))} usual orders</td></tr>` : '';
    const bhRow = bhN ? `<tr class="c5-tr" data-act="go" data-href="${withGeo('#/team?view=all&band=red')}" title="Open My Team"><td><b>Behind pace 3 of 4 weeks</b><span class="c5-muted">SE &amp; Team</span></td><td class="num"><b class="c5-n">${P.num(bhN)}</b></td><td><span class="na-p high">${P.NA.PRI.high[0]}</span></td><td class="c5-why">${B('Repeatedly')} behind · coach</td></tr>` : '';
    return card(8, 'c5-na', `${head(`<span class="c5-alert">${ic('alert', 14)}</span>Needs your attention<span class="c5-nacount">${P.num(mine.length)}</span>${crit ? `<span class="c5-nacrit">${P.num(crit)} critical</span>` : ''}`, '', `${vaLink(wl({}), 'View all: Needs attention')}`)}
      ${g.length || bhN ? `<table class="c5-t"><thead><tr><th>Issue</th><th class="num">Need you</th><th>Priority</th><th>Why</th></tr></thead><tbody>${rows}${hvRow}${bhRow}</tbody></table>` : '<div class="c5-empty">Nothing needs you right now.</div>'}`);
  }
  function plan() {
    const a = agNorm(); const inScope = new Set(P.ses().map((s) => s.id)); const items = (a && a.items) || [];
    const fmt = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    const ev = [[hmin(P.cfg('cc_standup_at')), 'Team stand-up'], [hmin(P.cfg('cc_midday_from')), 'Midday check-in'], [hmin(P.cfg('cc_evening_from')), 'Evening review'], [hmin(P.cfg('cc_eod_at')), 'SE EOD reports due']].find(([t]) => t > D.nowMin);
    const right = `<button type="button" class="cc-va" data-act="ccAgOpen" ${items.length ? '' : 'data-fresh="1"'}>${items.length ? 'Edit' : 'Create'} ${ARR}</button>`;
    if (!items.length) return card(4, 'c5-plan', `${head('This week’s focus', `Week ${D.week.no} · ${wkRange()} · what the team should push this week`, right)}<div class="c5-empty">No focus set for this week. <button type="button" class="linkbtn" data-act="ccAgOpen" data-fresh="1">Create from suggestions</button></div>`);
    const rec = (a.ses || []).filter((id) => inScope.has(id)); const ack = rec.filter((id) => a.acks.includes(id)); const pend = rec.length - ack.length;
    const pub = a.published && !a.dirty; const aud = agAud({ aud: a.aud || 'all', stores: a.stores || [] }).length;
    // Before the stand-up the agenda is a draft the Manager sends; once sent, one slim line tracks who has read it
    const foot = pub
      ? `<div class="c5-agsent">${ic('check', 14)}<span>Sent ${esc(a.published)} · <b>${P.num(ack.length)}/${P.num(rec.length)}</b> read</span>${pend ? `<button type="button" class="linkbtn" data-act="drawer" data-n="ccAgPending">${P.num(pend)} pending</button>` : ''}</div>`
      : `<button type="button" class="c5-cta" data-act="ccAgPublish" title="Sends this week’s focus to ${P.num(aud)} SEs and tracks who has read it" ${aud ? '' : 'disabled'}>${P.ic('send')}Send to team</button>`;
    return card(4, 'c5-plan', `${head('This week’s focus', `Week ${D.week.no} · ${wkRange()} · what the team should push this week`, right)}
      <ol class="c5-ag">${items.slice(0, 4).map((x, i) => { const sku = agSku(x.t + ' ' + (x.obj || '')); const offer = x.kind === 'offer' || /\d+% off|₹[\d,]+ on ₹|\boffer\b/i.test(x.t + ' ' + (x.obj || '')); const gap = P.S.cc.gapK && x.kind === P.S.cc.gapK; return `<li><div class="c5-ag-b">${offer || sku || gap ? `<span class="c5-ag-tags">${gap ? '<em class="c5-ag-tag c6-gap">Today’s biggest gap</em>' : ''}${offer ? '<em class="c5-ag-tag">Offer to promote</em>' : ''}${sku ? '<em class="c5-ag-tag">Product to promote</em>' : ''}</span>` : ''}<b>${esc(x.t)}</b>${x.obj ? `<span>${ic('target', 12)} ${esc(x.obj)}</span>` : ''}</div>${sku ? `<img src="assets/${esc(sku.img)}" alt="${esc(sku.name)}" loading="lazy">` : ''}</li>`; }).join('')}</ol>
      ${foot}`);
  }

  /* ---------- 3 · Sales performance (period tabs bound to the global period) ---------- */
  function perf(ses, a, pr) {
    const c = a.cur, p = a.cmp; const key = P.S.f.period;
    const tabs = ''; // period is chosen with the segmented control in the page header
    const g = c.tgt ? c.gmv / c.tgt : null, pt = c.ptgt ? c.partnr / c.ptgt : null;
    const ai = g != null && pt != null ? aiChip(pt < g - 0.05 ? `Partnr GMV ${B(P.pct(pt))} of pace, behind Retail ${B(P.pct(g))}` : `Retail GMV ${B(P.pct(g))} of pace, Partnr ${B(P.pct(pt))}`, `${P.inr(c.gmv)} against ${P.inr(c.tgt)} pro-rated target · ${pr.label}`) : '';
    // Today's target sits next to every business KPI (client, 13 Nov): daily targets are for visibility so SEs don't leave it to the last day
    const sIds = new Set(ses.map((s) => s.id)); const tOrd = D.orders.filter((o) => o.daysAgo === 0 && hmin(o.time) <= D.nowMin && !o.kam && o.status !== 'Cancelled' && sIds.has(o.se) && P.geoOK(o));
    const todayL = (have, tgt, fmt) => (tgt ? `<span class="c5-td" title="Today so far vs today’s target (monthly target ÷ days in the month)">Today ${B(fmt(have))}<i>/${fmt(tgt)}</i></span>` : '');
    const tdGmv = todayL(P.sum(tOrd, 'amount'), P.sum(ses, (s) => s.target.gmv / D.monthDays), P.inr), tdPar = todayL(P.sum(tOrd, (o) => o.partnr || 0), P.sum(ses, (s) => (s.target.partnr || 0) / D.monthDays), P.inr);
    const paceBar = (done, exp, m, extra, td) => { if (!exp) return '<div class="c5-pace muted">No target for this scope</div>'; const F = fullTarget(ses, m, pr); const full = F ? F.full : exp; const pace = done / exp;
      return `${tip(`${P.inr(done)} sold of ${P.inr(full)} target`, tBar(done / full, F ? exp / full : null, '', null))}<div class="c5-pace"><span>${B(P.pct(done / full))} of target</span>${td || ''}</div>`; };
    // SE-influenced vs organic orders (all count to target; the split shows what the field actually moved)
    const inflL = (() => { const w = winOf(pr); if (!w) return ''; const os = D.orders.filter((o) => !o.kam && o.status !== 'Cancelled' && sIds.has(o.se) && P.geoOK(o) && w.cur(o)); if (!os.length) return '';
      const n = os.filter((o) => P.isInfl(o)).length; return `<div class="c5-infl" title="Influenced = placed by the SE, or within ${P.cfg('attr_visit_h')} h of a visit / ${P.cfg('attr_call_h')} h of an SE call. Every order counts to target.">${B(P.pct(n / os.length))} of orders SE-influenced · ${P.pct(1 - n / os.length)} organic</div>`; })();
    const otgt = P.sum(ses, (s) => s.target.orders / D.monthDays) * (D.periodDays[pr.cur] || 1);
    const k = (o) => `<a class="cc5 c5-kpi ${o.hi ? 'hi' : ''}" href="${o.href}"><div class="c5-kh"><span>${o.l}</span>${o.ak ? askBtn(o.ak) : ''}<span class="c5-ic">${ic(o.icon, 15)}</span></div><div class="c5-hero"><b class="num">${o.v}</b>${chip(o.cur, o.prev, { t: `Change ${pr.cmpL}: ${(/GMV/.test(o.l) ? P.inr : P.num)(o.prev || 0)} then, ${o.v.replace(/<[^>]+>/g, '')} now` })}${P.chg(o.cur, o.prev) != null ? `<span class="c5-vsl">${esc(pr.cmpL)}</span>` : ''}</div>${o.vis}</a>`;
    // One-line AI summary across the four cards, so the Manager doesn't have to read each card
    const summary = (() => { if (g == null) return ''; const ch = (cur, prev) => P.chg(cur, prev);
      const tone = (x) => (x >= 0.98 ? 'pos' : x >= 0.9 ? '' : 'neg');
      const parts = [`Retail ${B(P.inr(c.gmv))} at <span class="${tone(g)}">${B(P.pct(g))}</span> of pace`];
      if (pt != null) parts.push(pt < g - 0.05 ? `Partnr is the gap at <span class="neg">${B(P.pct(pt))}</span>` : `Partnr at ${B(P.pct(pt))}`);
      const oc = ch(c.orders, p.orders); if (oc != null) parts.push(`orders <span class="${oc >= 0 ? 'pos' : 'neg'}">${oc >= 0 ? '▲' : '▼'} ${B((Math.abs(oc) * 100).toFixed(1) + '%')}</span>`);
      parts.push(`${B(P.num(c.newc + c.react))} new &amp; reactivated buyers`);
      const verdict = g >= 1 ? 'Ahead of plan' : g >= 0.95 ? 'Broadly on track' : 'Behind plan';
      // Why: if Partnr is the gap, say how its share moved and where the shortfall sits; otherwise name the sales driver that moved most
      const why = (() => {
        if (pt != null && pt < g - 0.05) {
          const shN = c.gmv ? c.partnr / c.gmv : 0, shP = p.gmv ? p.partnr / p.gmv : null;
          const gb = W$.gapBy(ses, 'city', 'partnr', 'ptgt', pr.cur, W$.cityName); const top = gb.G.slice(0, 2); const topSh = gb.tot ? P.sum(top, 'gap') / gb.tot : 0;
          const half = ses.filter((s) => { const t = P.pv(s, 'ptgt', pr.cur); return t > 0 && P.pv(s, 'partnr', pr.cur) / t < 0.5; }).length;
          const shT = c.tgt ? c.ptgt / c.tgt : null; const flat = shP != null && Math.abs(shN - shP) < 0.01;
          const lead = shT != null && shN < shT - 0.005 ? `Partnr is ${B(P.pct(shN, 1))} of retail sales${shP != null ? (flat ? `, flat ${esc(pr.cmpL)}` : ` vs ${P.pct(shP, 1)} ${esc(pr.cmpL)}`) : ''}, but the target needs ${B(P.pct(shT, 1))}: SEs are selling Partnr at the old rate` : `Partnr is ${B(P.pct(shN, 1))} of retail sales${shP != null ? ` (${P.pct(shP, 1)} ${esc(pr.cmpL)})` : ''}`;
          return `${lead}. ${top.length ? `${B(esc(W$.names(top)))} account for ${B(P.pct(topSh))} of the ${P.inr(gb.tot)} Partnr shortfall in cities behind target` : ''}${half ? `; <a href="${withGeo('#/team?view=all')}">${B(P.num(half) + ' SEs')}</a> are under half their Partnr target` : ''}.`; }
        const dv = W$.drivers(c, p); if (!dv) return '';
        const gc = P.chg(c.gmv, p.gmv) || 0; const s2 = dv.slice().sort((a, b) => (gc >= 0 ? b[1] - a[1] : a[1] - b[1])); const [l1, v1] = s2[0], [l2, v2] = s2[1] || [];
        return `Sales ${W$.pc(gc)} ${esc(pr.cmpL)} mainly from ${l1} (${W$.pc(v1)})${l2 ? `; ${l2} ${Math.abs(v2) < 0.02 ? 'held steady' : W$.pc(v2)}` : ''}.`; })();
      // Ask-AI answers for the four KPI cards (what · why · breakdown)
      const dv = W$.drivers(c, p) || []; const dRows = dv.map(([l, v]) => [l[0].toUpperCase() + l.slice(1), W$.pc(v), v < -0.01 ? 'neg' : v > 0.01 ? 'pos' : '']);
      const gbR = W$.gapBy(ses, 'city', 'gmv', 'tgt', pr.cur, W$.cityName), gbP = W$.gapBy(ses, 'city', 'partnr', 'ptgt', pr.cur, W$.cityName); const cmpL = esc(pr.cmpL);
      const gc = P.chg(c.gmv, p.gmv); const s2 = dv.slice().sort((a, b) => ((gc || 0) >= 0 ? b[1] - a[1] : a[1] - b[1]));
      ASKS['kpi-gmv'] = { q: `Why is Retail GMV ${W$.pc(gc)} ${pr.cmpL}?`, src: `${P.num(ses.length)} SEs’ sales`, what: `Retail GMV is ${B(P.inr(c.gmv))}, ${B(P.pct(g))} of the target so far and ${B(W$.pc(gc))} ${cmpL}.`,
        why: s2[0] ? `The change comes mainly from ${s2[0][0]} (${W$.pc(s2[0][1])})${s2[1] ? `, while ${s2[1][0]} ${Math.abs(s2[1][1]) < 0.02 ? 'held steady' : 'moved ' + W$.pc(s2[1][1])}` : ''}.${gbR.G.length ? ` The shortfall to target sits mostly in ${B(esc(W$.names(gbR.G)))}.` : ''}` : '',
        rowsT: `What moved ${cmpL}`, rows: dRows.concat(gbR.G.slice(0, 3).map((x) => [`Short of target: ${esc(x.name)}`, '−' + P.inr(x.gap), 'neg'])), follow: ['kpi-partnr', 'lag'] };
      const shN = c.gmv ? c.partnr / c.gmv : 0, shP = p.gmv ? p.partnr / p.gmv : null, shT = c.tgt ? c.ptgt / c.tgt : null;
      const half = ses.filter((s) => { const t = P.pv(s, 'ptgt', pr.cur); return t > 0 && P.pv(s, 'partnr', pr.cur) / t < 0.5; }).length;
      ASKS['kpi-partnr'] = { q: `Why is Partnr at ${P.pct(pt)} of target?`, src: 'Partnr sales by city and SE', what: `Partnr GMV is ${B(P.inr(c.partnr))}, ${B(P.pct(pt))} of the target so far${g != null ? `, while retail is at ${P.pct(g)}` : ''}.`,
        why: shT != null && shN < shT - 0.005 ? `Partnr makes up ${B(P.pct(shN, 1))} of retail sales${shP != null ? ` (${P.pct(shP, 1)} ${cmpL})` : ''}, but the target needs ${B(P.pct(shT, 1))}, so SEs are selling Partnr at the old rate. ${gbP.G.length ? `${B(esc(W$.names(gbP.G)))} account for ${B(P.pct(P.sum(gbP.G.slice(0, 2), 'gap') / Math.max(1, gbP.tot)))} of the ${P.inr(gbP.tot)} shortfall.` : ''}` : `Partnr share is ${P.pct(shN, 1)} of retail, in line with the target mix.`,
        rowsT: 'Partnr share and where the gap is', rows: [['Share of retail now', P.pct(shN, 1), shT != null && shN < shT ? 'neg' : 'pos'], ['Share the target needs', shT != null ? P.pct(shT, 1) : '—', ''], ['Share ' + cmpL, shP != null ? P.pct(shP, 1) : '—', '']].concat(gbP.G.slice(0, 3).map((x) => [`Shortfall: ${esc(x.name)}`, '−' + P.inr(x.gap), 'neg'])).concat(half ? [['SEs under half their Partnr target', P.num(half), 'neg']] : []),
        attrs: half ? `data-act="modal" data-n="nudge" data-ses="${esc(ses.filter((s) => { const t = P.pv(s, 'ptgt', pr.cur); return t > 0 && P.pv(s, 'partnr', pr.cur) / t < 0.5; }).map((s) => s.id).join(','))}" data-text="${esc('Partnr is behind target. Pitch the Partnr Switch offer at every engine-oil shop today.')}"` : '', label: 'Nudge', follow: ['camp', 'kpi-gmv'] };
      const oc2 = P.chg(c.orders, p.orders), bc = P.chg(c.buyers, p.buyers), fq = c.buyers && p.buyers && p.orders ? (c.orders / c.buyers) / (p.orders / p.buyers) - 1 : null;
      ASKS['kpi-orders'] = { q: `Why are orders ${W$.pc(oc2)}?`, src: 'orders and buyers', what: `${B(P.num(c.orders))} orders, ${B(W$.pc(oc2))} ${cmpL}; ${P.pct(c.qorders / Math.max(1, c.orders))} are qualifying (₹${P.num(P.cfg('qualifying_min'))}+).`,
        why: bc != null && fq != null ? (Math.abs(bc) >= Math.abs(fq) ? `More of it comes from the number of buying customers (${W$.pc(bc)}) than from how often each orders (${W$.pc(fq)}).` : `More of it comes from how often each customer orders (${W$.pc(fq)}) than from the number of buyers (${W$.pc(bc)}).`) : '',
        rowsT: `Orders ${cmpL}`, rows: [['Orders', `${P.num(c.orders)} vs ${P.num(p.orders)}`, (oc2 || 0) < 0 ? 'neg' : 'pos'], ['Buying customers', W$.pc(bc), (bc || 0) < 0 ? 'neg' : 'pos'], ['Orders per customer', W$.pc(fq), (fq || 0) < 0 ? 'neg' : 'pos'], ['Qualifying orders', `${P.num(c.qorders)} · ${P.pct(c.qorders / Math.max(1, c.orders))}`, '']], follow: ['kpi-buyers', 'selling'] };
      { const nN = c.newc + c.react, nP = p.newc + p.react, nT = P.sum(ses, (x) => (x.target.newc + x.target.react) / D.monthDays) * (D.periodDays[pr.cur] || 1);
        const lagS = ses.map((x) => ({ x, g: P.pv(x, 'newc', pr.cur) + P.pv(x, 'react', pr.cur), t: (x.target.newc + x.target.react) / D.monthDays * (D.periodDays[pr.cur] || 1) })).filter((y) => y.t && y.g / y.t < 0.6).sort((a2, b2) => a2.g / a2.t - b2.g / b2.t);
        ASKS['kpi-newc'] = { q: `Are we on track for new customers?`, src: 'new and reactivated customers by SE', what: `${B(P.num(nN))} new + reactivated customers, ${B(P.pct(nN / Math.max(1, nT)))} of the target so far and ${B(W$.pc(P.chg(nN, nP)))} ${cmpL}.`,
          why: lagS.length ? `${B(P.num(lagS.length) + ' SEs')} are under 60% of their new-customer target, so the gap sits with them, not the whole team.` : 'Every SE is above 60% of their new-customer target.',
          rowsT: 'Furthest behind on new customers', rows: [['New', `${P.num(c.newc)} vs ${P.num(p.newc)}`, c.newc < p.newc ? 'neg' : 'pos'], ['Reactivated', `${P.num(c.react)} vs ${P.num(p.react)}`, c.react < p.react ? 'neg' : 'pos']].concat(lagS.slice(0, 3).map((y) => [esc(y.x.name), `${P.num(y.g)} of ${P.num(Math.round(y.t))}`, 'neg'])),
          attrs: lagS.length ? `data-act="modal" data-n="nudge" data-ses="${esc(lagS.map((y) => y.x.id).join(','))}" data-text="${esc('You are behind on new customers. Focus today on first orders from onboarded shops and win-backs.')}"` : '', label: 'Nudge', follow: ['cust', 'kpi-buyers'] }; }
      const ret = Math.max(0, c.buyers - c.newc - c.react), retP = Math.max(0, p.buyers - p.newc - p.react);
      ASKS['kpi-buyers'] = { q: `Why are buying customers ${W$.pc(bc)}?`, src: 'buyers by type', what: `${B(P.num(c.buyers))} customers bought, ${B(W$.pc(bc))} ${cmpL}.`,
        why: `${P.num(c.newc)} were new and ${P.num(c.react)} reactivated (${P.num(p.newc + p.react)} ${cmpL}); returning buyers ${W$.pc(P.chg(ret, retP))}. ${(P.chg(ret, retP) || 0) < (P.chg(c.newc + c.react, p.newc + p.react) || 0) ? 'Growth is coming from new and reactivated customers, so watch repeat orders.' : 'Returning customers are carrying the growth.'}`,
        rowsT: `Buyers ${cmpL}`, rows: [['Returning', `${P.num(ret)} vs ${P.num(retP)}`, ret < retP ? 'neg' : 'pos'], ['New', `${P.num(c.newc)} vs ${P.num(p.newc)}`, c.newc < p.newc ? 'neg' : 'pos'], ['Reactivated', `${P.num(c.react)} vs ${P.num(p.react)}`, c.react < p.react ? 'neg' : 'pos']], follow: ['cust', 'kpi-orders'] };
      // 16 Nov: the page's one hero AI insight (§6.43) replaces the one-line summary bar; Command Centre only (Home reuses perf() and hides AI here)
      if (!(P.R && P.R.name === 'command')) return '';
      const pGap = pt != null && pt < g - 0.05;
      const gapV = pGap ? c.ptgt - c.partnr : c.tgt - c.gmv;
      return P.aiHero({ pill: g >= 1 && !pGap ? 'Ahead of plan' : 'Biggest gap',
        num: P.inr(Math.abs(gapV)), unit: pGap ? 'Partnr GMV short of target so far' : gapV > 0 ? 'retail GMV short of target so far' : 'retail GMV ahead of target so far',
        title: pGap ? `Partnr is at ${P.pct(pt)} of target while retail is at ${P.pct(g)}` : `${verdict}: retail is at ${P.pct(g)} of target${pt != null ? `, Partnr at ${P.pct(pt)}` : ''}`,
        why: why || parts.join(' · '),
        cta: pGap ? { label: 'Open Partnr products', attr: `data-act="go" data-href="${withGeo('#/products?view=partnr')}"` } : { label: 'Open sales by city', attr: `data-act="go" data-href="${withGeo('#/analytics?view=city')}"` } }); })();
    return `${summary}
      <div class="c5-row">
      ${k({ ak: 'kpi-gmv', l: 'Retail GMV', icon: 'rupee', v: P.inr(c.gmv), cur: c.gmv, prev: p.gmv, href: withGeo('#/analytics'), vis: paceBar(c.gmv, c.tgt, 'tgt', '', tdGmv) })}
      ${k({ ak: 'kpi-partnr', l: 'Partnr GMV', icon: 'box', v: P.inr(c.partnr), cur: c.partnr, prev: p.partnr, href: withGeo('#/products?view=partnr'), vis: paceBar(c.partnr, c.ptgt, 'ptgt', `${P.pct(c.partnr / Math.max(1, c.gmv), 1)} of retail`, tdPar) })}
      ${(() => { // Client, 12 Nov: the CM is accountable for new customers (with Partnr GMV, retail GMV, unique buyers); orders are hygiene and live in Team / Beat
        const nT = P.sum(ses, (x) => (x.target.newc + x.target.react) / D.monthDays) * (D.periodDays[pr.cur] || 1); const nN = c.newc + c.react, nP = p.newc + p.react;
        return k({ ak: 'kpi-newc', l: 'New customers', icon: 'userplus', v: P.num(nN), cur: nN, prev: nP, href: withGeo('#/mechanics?tab=all&kpi=new'),
          vis: `${tip(`${P.num(c.newc)} new · ${P.num(c.react)} reactivated · target so far ${P.num(Math.round(nT))}`, sBar([{ v: c.newc, c: NAVY, l: 'New' }, { v: c.react, c: '#7aa2ea', l: 'Reactivated' }, { v: Math.max(0, nT - nN), h: 1, l: 'To target' }]))}<div class="c5-pace"><span>${B(P.pct(nN / Math.max(1, nT)))} of target</span>${(() => { const t = Math.round(P.sum(ses, (s) => (s.target.newc + s.target.react) / D.monthDays)); return t ? `<span class="c5-td" title="Today’s new + reactivated target (monthly target ÷ days in the month)">Today’s target ${B(P.num(t))}</span>` : ''; })()}</div>` }); })()}
      ${k({ ak: 'kpi-buyers', l: 'Buying customers', icon: 'users', v: P.num(c.buyers), cur: c.buyers, prev: p.buyers, href: withGeo('#/mechanics?tab=all&kpi=transacting'), vis: `${tip(`${P.num(c.newc)} new · ${P.num(c.react)} reactivated · ${P.num(Math.max(0, c.buyers - c.newc - c.react))} returning`, sBar([{ v: c.newc, c: NAVY, l: 'New' }, { v: c.react, c: '#8fb0e8', l: 'Reactivated' }, { v: Math.max(0, c.buyers - c.newc - c.react), h: 1, l: 'Returning' }]))}<div class="c5-pace"><span>${B(P.num(c.newc))} new</span><span>${B(P.num(c.react))} reactivated</span></div>` })}
      </div>`;
  }

  /* ---------- 4 · Sales trend (GMV by day this month) + Field today ---------- */
  /* ---------- 4 · Sales trend: what's selling, shaped by the selected period ----------
     Today = hourly, cumulative vs expected pace and the same weekday last week · Yesterday = the full day vs day target
     Last 7 days / Week = daily bars vs day target, last week hatched · MTD = cumulative vs target pace and last month.
     Product tabs: All retail · Partnr products · Campaign products · Top categories. Order samples are scaled so "All retail" equals the KPI totals. */
  P.A.ccTp = (d) => { P.S.cc.tp = d.v; };
  function trend(ses) {
    CUR = 'selling';
    // What's selling: x-axis = product categories (largest first); each bar split into Partnr / Campaign / Other brands
    // in three shades of blue. The % under each category compares with the previous period.
    const key = ['today', 'yday', 'l7', 'week'].includes(P.S.f.period) ? P.S.f.period : 'mtd';
    const ids = new Set(ses.map((s) => s.id)); const now = D.nowMin, dom = D.now.getDate();
    const base = D.orders.filter((o) => !o.kam && o.status !== 'Cancelled' && o.se && ids.has(o.se));
    const skuOf = (id) => D.skuById[id] || {};
    const campSku = new Set((D.campaigns || []).filter((c) => c.status === 'Active').flatMap((c) => c.skus || []));
    const lineV = (o, f) => (o.lines || []).reduce((a, l) => a + (f(l) ? l.qty * l.price : 0), 0);
    const ALL = () => true;
    const mAgo = (D.now.getDay() + 6) % 7, prevLen = new Date(D.now.getFullYear(), D.now.getMonth(), 0).getDate();
    // current and comparison windows for the selected period
    const W = {
      today: [(o) => o.daysAgo === 0 && hmin(o.time) <= now, (o) => o.daysAgo === 1 && hmin(o.time) <= now, 'today', 'vs same time yesterday'], // 24 Nov user: one comparison per period across the page (Today vs same time yesterday)
      yday: [(o) => o.daysAgo === 1, (o) => o.daysAgo === 8, 'yday', 'vs same day last week'],
      l7: [(o) => o.daysAgo <= 6, (o) => o.daysAgo >= 7 && o.daysAgo <= 13, 'l7', 'vs previous 7 days'],
      week: [(o) => o.daysAgo <= mAgo, (o) => o.daysAgo >= 7 && o.daysAgo <= mAgo + 7, 'week', 'vs last week'],
      mtd: [(o) => o.daysAgo < dom, (o) => o.daysAgo >= prevLen && o.daysAgo < prevLen + dom, 'mtd', 'vs same days last month'],
    }[key];
    const cur = base.filter(W[0]), prv = base.filter(W[1]);
    const fac = P.tot(ses, 'gmv', W[2]) / (P.sum(cur, (o) => lineV(o, ALL)) || 1);
    const cmpK = { today: 'ydt', l7: 'l7prev', week: 'lweek', mtd: 'pmtd' }[key]; const rawP = P.sum(prv, (o) => lineV(o, ALL)) || 1;
    const facP = cmpK ? P.tot(ses, 'gmv', cmpK) / rawP : fac; // previous period scaled to its own total
    const G = [
      { l: 'Partnr products', c: '#163a7f', f: (l) => !!skuOf(l.sku).partnr },
      { l: 'Other products', c: '#9db7ec', f: (l) => !skuOf(l.sku).partnr },
    ];
    const PCx = P.prodCat; const catOfL = (l, c) => (PCx ? PCx.of(skuOf(l.sku)) === c.id : skuOf(l.sku).cat === c.id); // 7 Dec audit: the Products page's categories
    const cats = (PCx ? PCx.list().map((n) => ({ id: n, name: n })) : (D.categories || [])).map((c) => { const inCat = (f) => (l) => catOfL(l, c) && f(l);
      const parts = G.map((g) => P.sum(cur, (o) => lineV(o, inCat(g.f))) * fac); const tot = parts.reduce((x, y) => x + y, 0);
      const prev = P.sum(prv, (o) => lineV(o, inCat(ALL))) * facP; return { c, parts, tot, prev, chg: prev ? tot / prev - 1 : null }; })
      .filter((x) => x.tot > 0).sort((a, b) => b.tot - a.tot);
    const show = cats.slice(0, 6); if (cats.length > 6) { const rest = cats.slice(6); show.push({ c: { name: 'Others' }, parts: G.map((_, i) => P.sum(rest, (x) => x.parts[i])), tot: P.sum(rest, 'tot'), prev: P.sum(rest, 'prev'), chg: null }); }
    const short = (n) => n.replace(' & accessories', '').replace(' parts', '');
    // Capsules (reference: "Active Workflows"): one rounded capsule per category, stacked in three blues and fading towards the base;
    // a pale ghost capsule behind shows the previous period; the change sits in a small pill above.
    const mx = Math.max(1, ...show.map((x) => x.tot));
    const hp = (v) => (v / mx * 100).toFixed(1) + '%';
    /* 4 Dec user: the shared bar component (C1): Partnr navy-blue at the base, other products light blue, change pill above */
    const chart = P.vbars({ h: 250, fmt: (v) => P.inr(v), label: 'Sales by category', series: [{ l: G[0].l, c: P.PAL.ramp[0] }, { l: G[1].l, c: P.PAL.ramp[3] }],
      items: show.map((x) => ({ l: short(x.c.name), tl: x.c.name, parts: x.parts, chg: x.chg })) });
    const total = P.sum(show, 'tot'); const gT = (i) => P.sum(show, (x) => x.parts[i]); const sh = (v) => P.pct(v / (total || 1));
    const nums = [[NAVY, 'Total', P.inr(total)], ['#163a7f', 'Partnr', `${P.inr(gT(0))} <small>${sh(gT(0))}</small>`], ['#9db7ec', 'Other', `${P.inr(gT(1))} <small>${sh(gT(1))}</small>`]];
    const worst = cats.filter((x) => x.chg != null).sort((a, b) => a.chg - b.chg)[0];
    const ai = worst && worst.chg < -0.03 ? (() => { // why the weakest category fell: fewer workshops buying it, or smaller baskets, and where
      const inCat = (l) => catOfL(l, worst.c); const has = (o) => (o.lines || []).some(inCat);
      const cb = new Set(cur.filter(has).map((o) => o.mech)).size, pb = new Set(prv.filter(has).map((o) => o.mech)).size;
      const cv = P.sum(cur, (o) => lineV(o, inCat)) * fac, pv = P.sum(prv, (o) => lineV(o, inCat)) * facP; const vpb = cb && pb ? (cv / cb) / (pv / pb) - 1 : null;
      const byC = (xs) => { const m = {}; xs.forEach((o) => { m[o.city] = (m[o.city] || 0) + lineV(o, inCat); }); return m; }; const mc = byC(cur), mp = byC(prv);
      const drop = Object.keys(Object.assign({}, mc, mp)).map((id) => ({ id, name: W$.cityName(id), d: (mc[id] || 0) * fac - (mp[id] || 0) * facP })).sort((a, b) => a.d - b.d)[0];
      const buyersLed = pb && (cb / pb - 1) < (vpb == null ? 0 : vpb);
      // Buyer counts are only comparable when both windows hold a similar volume of order records; otherwise explain with brand and city (scaled values)
      const rawC = P.sum(cur, (o) => lineV(o, ALL)), rawP2 = P.sum(prv, (o) => lineV(o, ALL)); const comparable = rawC && rawP2 / rawC > 0.6 && rawP2 / rawC < 1.6;
      const isP = (l) => inCat(l) && !!skuOf(l.sku).partnr, isO = (l) => inCat(l) && !skuOf(l.sku).partnr;
      const dP = P.sum(cur, (o) => lineV(o, isP)) * fac - P.sum(prv, (o) => lineV(o, isP)) * facP, dO = P.sum(cur, (o) => lineV(o, isO)) * fac - P.sum(prv, (o) => lineV(o, isO)) * facP;
      const fall = Math.max(1, -(dP + dO)); const brandTxt = dO < 0 && dP >= 0 ? `Other brands fell ${B(P.inr(-dO))} while Partnr grew ${P.inr(dP)}` : dP < 0 && dO >= 0 ? `Partnr fell ${B(P.inr(-dP))} while other brands grew ${P.inr(dO)}` : `Partnr ${dP < 0 ? '−' : '+'}${P.inr(Math.abs(dP))}, other brands ${dO < 0 ? '−' : '+'}${P.inr(Math.abs(dO))}`;
      const buyTxt = comparable ? (buyersLed ? `${B(P.num(Math.max(0, pb - cb)))} fewer workshops bought it (${P.num(cb)} vs ${P.num(pb)})${vpb != null ? `, spend per buyer ${Math.abs(vpb) < 0.03 ? 'held steady' : W$.pc(vpb)}` : ''}. ` : `As many workshops bought it, but each spent less (${B(W$.pc(vpb))} per buyer). `) : '';
      const why = `${buyTxt}${brandTxt}${drop && drop.d < 0 ? (-drop.d >= fall * 0.95 ? `; the whole fall is in ${B(esc(drop.name))} (−${P.inr(-drop.d)}), other cities held up` : `; ${B(esc(drop.name))} accounts for ${B(P.pct(-drop.d / fall))} of the fall (−${P.inr(-drop.d)})`) : ''}.`;
      const sg$ = (v) => (v < 0 ? '−' : '+') + P.inr(Math.abs(v)); const cityRows = Object.keys(Object.assign({}, mc, mp)).map((id) => ({ name: W$.cityName(id), d: (mc[id] || 0) * fac - (mp[id] || 0) * facP })).sort((a, b) => a.d - b.d).slice(0, 4);
      RW.selling = { q: `Why is ${worst.c.name} down ${Math.abs(worst.chg * 100).toFixed(0)}%?`, src: 'orders by category, brand and city', rowsT: `${esc(worst.c.name)}: change ${esc(W[3])}`, follow: ['kpi-gmv', 'lag'],
        rows: cityRows.map((c) => [esc(c.name), sg$(c.d), c.d < 0 ? 'neg' : 'pos']).concat([['Partnr products', sg$(dP), dP < 0 ? 'neg' : 'pos'], ['Other brands', sg$(dO), dO < 0 ? 'neg' : 'pos']]) };
      return aiFoot(`${B(esc(worst.c.name))} is ${B('▼ ' + Math.abs(worst.chg * 100).toFixed(0) + '%')} ${esc(W[3])}.`, '', '', why); })() : '';
    if (!ASKS.selling && cats.length) { const best = cats.filter((x) => x.chg != null).sort((a, b) => b.chg - a.chg)[0];
      ASKS.selling = { q: 'What’s selling best?', src: 'orders by category', what: best ? `${B(esc(best.c.name))} is growing fastest at ${B(W$.pc(best.chg))} ${esc(W[3])}; no category is down more than 3%.` : 'Sales by category are steady.', rowsT: `Change ${esc(W[3])}`, follow: ['kpi-gmv', 'lag'],
        rows: cats.filter((x) => x.chg != null).slice(0, 6).map((x) => [esc(x.c.name), W$.pc(x.chg), x.chg < 0 ? 'neg' : 'pos']) }; }
    const lgKey = `<div class="c5-key c5-tkey">${G.map((g) => `<span><i style="background:${g.c}"></i>${esc(g.l)}</span>`).join('')}</div>`;
    return card(8, 'c5-trend', `${head('What’s selling', `Sales by category · ${esc(P.per().label)} · % ${esc(W[3])}`)}
      ${chart}${ai}`); void lgKey; void hp;
  }
  function field(ses, pr, mode) {
    CUR = 'field';
    // Beat visits today: in-person beat-plan visits only (calls and orders are separate tiles). % = done ÷ due by now, so 100% = on schedule.
    const ids = new Set(ses.map((s) => s.id)); const now = D.nowMin;
    const isDone = (v) => v.status === 'done' || v.status === 'inprogress';
    const plan = ses.filter((s) => D.beats[s.id] && D.beats[s.id].visits.length);
    const vis = plan.flatMap((s) => D.beats[s.id].visits.map((v) => Object.assign({ store: s.store, se: s.id }, v)));
    const doneV = vis.filter(isDone), dueV = vis.filter((v) => v.tMin <= now); const doneDue = dueV.filter(isDone).length;
    const r = dueV.length ? Math.min(doneV.length, dueV.length) / dueV.length : 1; const dayShare = dueV.length / Math.max(1, vis.length);
    const calls = D.interactions.filter((i) => i.type === 'call' && i.day === 0 && ids.has(i.se) && hmin(i.time) <= now).length;
    const fo = D.orders.filter((o) => o.daysAgo === 0 && o.se && ids.has(o.se) && !o.kam && o.source === 'Assisted' && hmin(o.time) <= now).length;
    // Expected by now: visits = visits scheduled before now; calls and SE-assisted orders = the average of the last 2 days up to the same time
    const callsAt = (d) => D.interactions.filter((i) => i.type === 'call' && i.day === d && ids.has(i.se) && hmin(i.time) <= now).length;
    const ordAt = (d) => D.orders.filter((o) => o.daysAgo === d && o.se && ids.has(o.se) && !o.kam && o.source === 'Assisted' && hmin(o.time) <= now).length;
    const callsExp = (callsAt(1) + callsAt(2)) / 2, ordExp = (ordAt(1) + ordAt(2)) / 2;
    const pmini = (l, done, exp, href, basis) => { const r2 = exp ? done / exp : null; const gap = Math.max(0, Math.round(exp - done)); const tone = r2 == null ? '' : r2 >= 0.95 ? 'up' : r2 >= 0.85 ? 'wn' : 'dn';
      return `<a href="${href}" class="c5-mini c5-pmini" title="${esc(`${l}: ${P.num(done)} done, ${P.num(Math.round(exp))} expected by ${hhmm} (${basis})`)}"><span>${l}</span><span class="c5-mv"><b class="num">${r2 == null ? '—' : P.pct(r2)}</b></span><small class="c5-mp">${P.num(done)} / ${P.num(Math.round(exp))}</small><small class="c5-mb ${tone}">${r2 == null ? '' : r2 >= 0.95 ? 'On pace' : `${P.num(gap)} behind`}</small></a>`; };
    const absent = plan.filter((s) => s.att.status === 'nci' || s.att.status === 'absent');
    const notStarted = plan.filter((s) => !absent.includes(s) && D.beats[s.id].visits.some((v) => v.tMin <= now) && !D.beats[s.id].visits.some(isDone));
    const hiRisk = absent.flatMap((s) => D.beats[s.id].visits.filter((v) => v.prio === 'High' && !isDone(v))).length;
    const hhmm = `${String(Math.floor(now / 60)).padStart(2, '0')}:${String(now % 60).padStart(2, '0')}`;
    const ex = [notStarted.length ? `<a href="${withGeo('#/beat?tab=execution&st=notstarted')}">${B(P.num(notStarted.length))} SEs haven’t started</a>` : '', absent.length ? `<a href="${withGeo('#/team?view=all&att=absent')}">${B(P.num(absent.length))} absent</a>` : '', hiRisk ? `${B(P.num(hiRisk))} priority visits at risk` : ''].filter(Boolean);
    const ai = (() => { // why visits are at risk: absence vs late starts, where it is concentrated, and who could cover
      { const tn = (x) => (x == null ? '' : x < 0.85 ? 'neg' : x < 0.95 ? 'warn' : 'pos'); const nci0 = absent.filter((s) => s.att.status === 'nci').length;
        RW.field = { q: 'Why are visits behind today?', src: `today’s beat plans for ${P.num(plan.length)} SEs`, rowsT: `Done vs expected by ${hhmm}`, follow: ['ses', 'cust'],
          rows: [['Visits', `${P.num(doneDue)} / ${P.num(dueV.length)} · ${P.pct(r)}`, tn(r)], ['Calls', `${P.num(calls)} / ${P.num(Math.round(callsExp))} · ${callsExp ? P.pct(calls / callsExp) : '—'}`, tn(callsExp ? calls / callsExp : null)], ['SE-assisted orders', `${P.num(fo)} / ${P.num(Math.round(ordExp))} · ${ordExp ? P.pct(fo / ordExp) : '—'}`, tn(ordExp ? fo / ordExp : null)],
            ['Not checked in', P.num(nci0), nci0 ? 'neg' : ''], ['Absent', P.num(absent.length - nci0), absent.length - nci0 ? 'neg' : ''], ['Checked in, no visit yet', P.num(notStarted.length), notStarted.length ? 'warn' : ''], ['Priority visits at risk', P.num(hiRisk), hiRisk ? 'neg' : '']] }; }
      if (!ex.length) { const stB = Object.entries(P.groupBy(dueV, (v) => v.store)).map(([id, l]) => ({ id, r: l.filter(isDone).length / Math.max(1, l.length) })).sort((a, b) => a.r - b.r)[0];
        return aiFoot(`Every SE with a plan has started · ${B(P.pct(r))} of due visits done`, '', '', stB && stB.r < 0.85 ? `${B(esc(P.storeName(stB.id)))} is furthest behind at ${P.pct(stB.r)} of its due visits.` : 'No dark store is more than 15% behind its schedule.'); }
      const nci = absent.filter((s) => s.att.status === 'nci').length, abs = absent.length - nci;
      const byStore = Object.entries(P.groupBy(absent.concat(notStarted), (s) => s.store)).sort((a, b) => b[1].length - a[1].length)[0];
      const cover = byStore ? plan.filter((s) => s.store === byStore[0] && !absent.includes(s) && !notStarted.includes(s) && (s.att.status === 'in' || s.att.status === 'late')).filter((s) => { const v = D.beats[s.id].visits; const d = v.filter((x) => x.tMin <= now).length; return !d || v.filter(isDone).length >= d; }).length : 0;
      const why = `${[nci ? `${B(P.num(nci))} SEs haven’t checked in` : '', abs ? `${B(P.num(abs))} are marked absent` : '', notStarted.length ? `${B(P.num(notStarted.length))} checked in but have no visit yet` : ''].filter(Boolean).join(', ')}.${byStore && byStore[1].length > 1 ? ` ${B(esc(P.storeName(byStore[0])))} has ${P.num(byStore[1].length)} of them${cover ? `; ${B(P.num(cover) + ' SEs')} there are on schedule and could take their priority visits` : ''}.` : ''}`;
      return aiFoot(hiRisk ? `${B(P.num(hiRisk))} priority visits at risk today` : `${B(P.num(absent.length + notStarted.length))} SEs not visiting yet`, `data-act="go" data-href="${withGeo('#/beat?tab=execution&st=notstarted')}"`, 'Open', why); })();
    return card(4, 'c5-field', `${head('Beat visits today', `In-person visits on today’s beat plans · ${P.num(plan.length)} SEs`, va(withGeo('#/beat?tab=execution'), 'Beat execution'))}
      ${gauge(r, P.pct(r), 'on schedule', NAVY, null)}
      <div class="c5-g-cap muted small" style="text-align:center;margin-top:4px"><b>${P.num(doneDue)}</b> of ${P.num(dueV.length)} due by ${hhmm} · ${P.num(vis.length)} today</div>
      <div class="c5-minis three">${pmini('Visits', doneDue, dueV.length, withGeo('#/beat?tab=execution'), 'visits scheduled before now')}${pmini('Calls', calls, callsExp, withGeo('#/interactions?tab=directory'), 'average of the last 2 days at this time')}${pmini('Orders', fo, ordExp, withGeo('#/orders?tab=assisted'), 'SE-assisted orders, average of the last 2 days at this time')}</div>${ai}`);
  }

  /* ---------- 5 · Your SEs · Customers to win · Sales by city — three equal cards, one anatomy:
     header → hero number + chip → one visual + compact key → list (same row height) → one black CTA ---------- */
  const key = (items) => `<div class="c5-key">${items.map(([c, l, v, h, href, title]) => `<${href ? `a href="${href}"` : 'span'} title="${esc(title || l)}"><i class="${h ? 'cc-hatch' : ''}" style="${h ? '' : 'background:' + P.dot(P.stKind(c) ? c : SOFTC[c] || c)}"></i>${l} <b class="num">${v}</b></${href ? 'a' : 'span'}>`).join('')}</div>`;
  const segBar = (items) => simpleBar({ segs: items });
  // One-line AI insight at the foot of a card, with a small inline action (replaces a primary CTA)
  // AI insight = what is happening + WHY (the driver behind it, from the data) + one action. The why line is the useful part for the CM.
  const aiFoot = (html, attrs, label, why) => { if (CUR) ASKS[CUR] = Object.assign({ what: html, why, attrs, label }, RW[CUR] || {}); return ''; };
  const cta = (attrs, label, icon) => `<button type="button" class="c5-cta" ${attrs}>${P.ic(icon || 'send')}${label}</button>`;
  function spocs(ses) {
    CUR = 'ses';
    // Your SEs follows the period filter. Today: visit pace (done ÷ due by now). Other periods: sales vs target for the period so far, against the comparison period.
    const pr = P.per(); const today = pr.cur === 'today';
    const BC = [['green', 'On track', '#16a34a'], ['yellow', 'Slightly behind', '#e2a400'], ['red', 'Behind', '#dc2626']];
    const isDone = (v) => v.status === 'done' || v.status === 'inprogress'; const nowM = D.nowMin;
    const rows = ses.filter((s) => s.band !== 'new').map((s) => {
      if (today) { const v = (D.beats[s.id] || { visits: [] }).visits; const due = v.filter((x) => x.tMin <= nowM).length, done = v.filter(isDone).length;
        const ab = s.att.status === 'nci' || s.att.status === 'absent'; const pace = due ? Math.min(done, due) / due : 1;
        return { s, pace, band: P.rag(pace), why: ab ? 'Not checked in' : due && !done ? 'No visits started' : `${done} of ${due} visits due done`, r: `${P.pct(pace)}`, rs: 'of visits due' }; }
      const g = P.pv(s, 'gmv', pr.cur), t = P.pv(s, 'tgt', pr.cur), gp = P.pv(s, 'gmv', pr.cmp), tp = P.pv(s, 'tgt', pr.cmp);
      const pace = t ? g / t : 1, pp = tp ? gp / tp : null;
      return { s, pace, prev: pp, band: P.rag(pace), why: `${P.inr(Math.max(0, t - g))} short of target`, r: P.pct(pace), rs: 'of target' }; });
    const n = (b) => rows.filter((x) => x.band === b).length; const tot = rows.length;
    const wasG = today ? null : rows.filter((x) => x.prev != null && P.rag(x.prev) === 'green').length; const d = wasG == null ? 0 : n('green') - wasG;
    const chipG = d ? `<span class="c5-chip ${d > 0 ? 'up' : 'dn'}" title="${esc(pr.cmpL)}">${d > 0 ? '▲' : '▼'} ${Math.abs(d)}</span>` : '';
    const worst = rows.filter((x) => x.band === 'red').sort((a, b) => a.pace - b.pace).slice(0, 4);
    // Fill the card with slightly-behind SEs after the clearly-behind ones, so the left column matches the right stack
    const watch = rows.filter((x) => x.band === 'yellow').sort((a, b) => a.pace - b.pace).slice(0, Math.max(0, 8 - worst.length));
    const perL = today ? 'today' : esc(pr.label.toLowerCase());
    // Why they are behind: compare SEs behind with SEs on track on coverage (visits done of planned), conversion (orders per visit) and order value
    const seWhy = () => { const R = rows.filter((x) => x.band === 'red').map((x) => x.s), G = rows.filter((x) => x.band === 'green').map((x) => x.s); if (!R.length) return '';
      if (today) { const nci = R.filter((s) => s.att.status === 'nci' || s.att.status === 'absent').length, ns = R.length - nci;
        RW.ses = { q: `Why are ${R.length} SEs behind today?`, src: 'attendance and today’s beats', rowsT: 'SEs behind today', follow: ['field', 'cust'], rows: [['Not checked in or absent', P.num(nci), nci ? 'neg' : ''], ['Checked in, behind on visits', P.num(ns), ns ? 'warn' : ''], ['Late 3+ days this month', P.num(R.filter((s) => (s.lateDays || 0) >= 3).length), '']].concat(R.slice(0, 4).map((s) => [esc(s.name), esc(rows.find((x) => x.s === s).why), 'neg'])) };
        return `${nci ? `${B(P.num(nci))} of them haven’t checked in or are absent` : ''}${nci && ns ? '; ' : ''}${ns ? `${B(P.num(ns))} are checked in but behind on their visits` : ''}. ${R.filter((s) => (s.lateDays || 0) >= 3).length ? `${P.num(R.filter((s) => (s.lateDays || 0) >= 3).length)} were also late 3+ days this month.` : ''}`; }
      const k2 = pr.cur; const agg = (xs) => { const t = (m) => P.tot(xs, m, k2); return { vc: t('visitsC') / Math.max(1, t('visitsP')), cv: t('orders') / Math.max(1, t('visitsC')), aov: t('gmv') / Math.max(1, t('orders')) }; };
      const a = agg(R), b = agg(G); const gaps = [['cover', a.vc / Math.max(0.01, b.vc) - 1], ['convert', a.cv / Math.max(0.01, b.cv) - 1], ['aov', a.aov / Math.max(1, b.aov) - 1]].sort((x, y) => x[1] - y[1]);
      const late = R.filter((s) => (s.lateDays || 0) >= 3).length; const tc = (x, y) => (x < y * 0.9 ? 'neg' : '');
      RW.ses = { q: `Why are ${R.length} SEs behind ${perL}?`, src: `${P.num(R.length + G.length)} SEs’ visits and orders`, rowsT: `SEs behind (${P.num(R.length)}) vs SEs on track (${P.num(G.length)})`, follow: ['field', 'inc'],
        rows: [['Visits done of plan', `${P.pct(a.vc)} vs ${P.pct(b.vc)}`, tc(a.vc, b.vc)], ['Orders per visit', `${a.cv.toFixed(2)} vs ${b.cv.toFixed(2)}`, tc(a.cv, b.cv)], ['Average order', `${P.inr(a.aov)} vs ${P.inr(b.aov)}`, tc(a.aov, b.aov)], ['Late 3+ days this month', `${P.num(late)} of ${P.num(R.length)}`, late ? 'warn' : '']] };
      const main = gaps[0][0] === 'cover' ? `They complete ${B(P.pct(a.vc))} of planned visits vs ${P.pct(b.vc)} for SEs on track, so it’s a coverage gap: check attendance and beat plans`
        : gaps[0][0] === 'convert' ? `They get ${B(a.cv.toFixed(2))} orders per visit vs ${b.cv.toFixed(2)} for SEs on track, so it’s a selling gap: coach on the pitch and current offers`
        : `Their average order is ${B(P.inr(a.aov))} vs ${P.inr(b.aov)} for SEs on track, so baskets are small: push add-on lines and Partnr packs`;
      return `${main}.${late ? ` ${P.num(late)} of them were late 3+ days this month.` : ''}`; };
    return card(4, 'c5-std c5-spocs', `${head('Your SEs', today ? 'Visits done vs due by now' : `Sales vs target · ${esc(pr.label)}`, va(withGeo('#/team?view=all'), 'My Team'))}
      <div class="c5-top"><div class="c5-hero"><b class="num">${P.num(n('green'))}<small>/${P.num(tot)}</small></b>${chipG}</div><div class="c5-vs">SEs on track ${perL}</div></div>
      <div class="c5-viz">${segBar(BC.map(([k, l, c]) => ({ v: n(k), c, l, href: withGeo('#/team?view=all&band=' + k) })))}
      ${key(BC.map(([k, l, c]) => [c, l, P.num(n(k)), 0, withGeo('#/team?view=all&band=' + k), `${l}: ${n(k)} SEs`]))}</div>
      <div class="c5-lh">Furthest behind <a class="c5-lhn" href="${withGeo('#/team?view=all&band=red')}">${P.num(n('red'))}</a></div>
      <div class="c5-list">${worst.map((x) => row({ href: P.L.se(x.s.id), av: P.av(x.s.name, x.s.photo, 'sm'), t: esc(x.s.name), s: esc(x.why), r: `<span class="c5-lr"><b class="num neg">${x.r}</b><small>${x.rs}</small></span>` })).join('') || `<div class="c5-empty">No SE is behind ${perL}.</div>`}</div>
      ${watch.length ? `<div class="c5-lh">Slightly behind <a class="c5-lhn" href="${withGeo('#/team?view=all&band=yellow')}">${P.num(n('yellow'))}</a></div>
      <div class="c5-list">${watch.map((x) => row({ href: P.L.se(x.s.id), av: P.av(x.s.name, x.s.photo, 'sm'), t: esc(x.s.name), s: esc(x.why), r: `<span class="c5-lr"><b class="num warn">${x.r}</b><small>${x.rs}</small></span>` })).join('')}</div>` : ''}
      ${worst.length ? aiFoot(`${B(P.num(n('red')) + ' SEs')} behind ${perL}`, `data-act="modal" data-n="nudge" data-ses="${esc(worst.map((x) => x.s.id).join(','))}" data-text="${esc(today ? 'You are behind on today’s beat. Please start your planned visits now.' : 'You are behind target. Focus on reorders and the current offer at every visit.')}"`, 'Nudge', seWhy()) : ''}`);
  }
  function customers() {
    CUR = 'cust';
    const rf = +(P.cfg('reorder_factor') || 1.2), df = +(P.cfg('decline_factor') || 2.5), minO = +(P.cfg('reorder_min_orders') || 2), ia = +P.cfg('inactive_days'), cyc = +(P.cfg('coverage_cycle_days') || 14);
    const ms = D.mechanics.filter((m) => P.geoOK(m)); const closed = (m) => !!(m.shopStatus && /Closed/.test(m.shopStatus.s));
    const cyO = (m) => (m.orders90 >= minO ? Math.max(3, Math.round(90 / m.orders90)) : null);
    const fl = (m) => { const c = cyO(m), g = m.lastOrderDays; if (closed(m) || c == null || g == null || g > ia) return ''; return g > c * df ? 'decl' : g > c * rf ? 'due' : ''; };
    const F = ms.map(fl); const due = F.filter((x) => x === 'due').length, decl = F.filter((x) => x === 'decl').length; const rep = ms.filter((m) => !closed(m) && cyO(m) != null && m.lastOrderDays != null && m.lastOrderDays <= ia).length;
    const X = (() => { const bv = {}; Object.values(D.beats).forEach((b) => b.visits.forEach((v) => { if (!bv[v.mech] || v.status !== 'missed') bv[v.mech] = v; })); const tk = {}; D.tasks.forEach((t) => { if (t.mech && t.status !== 'Done') (tk[t.mech] = tk[t.mech] || []).push(t); }); const cmp = new Set(D.complaints.filter((c) => c.status !== 'Resolved').map((c) => c.mech)); const its = new Set(D.interactions.map((i) => i.mech)); return { bv, tk, cmp, its }; })();
    const cov = (m) => { const bv = X.bv[m.id]; const tk = X.tk[m.id] || []; if (!m.se) return 'notplanned'; if (X.cmp.has(m.id)) return 'blocked'; if ((bv && bv.status === 'missed') || (m.followUp && /Overdue/.test(m.followUp.due)) || tk.some((t) => /Overdue/.test(t.due))) return 'overdue'; if (bv && (bv.status === 'planned' || bv.status === 'inprogress')) return 'planned'; if (tk.length || m.followUp) return 'planned'; if ((bv && bv.status === 'done') || X.its.has(m.id)) return 'actioned'; return 'notplanned'; };
    const notCov = ms.filter((m) => !closed(m) && (m.potential === 'High' || m.winback) && m.se && (m.lastVisitDays == null || m.lastVisitDays > cyc) && ['notplanned', 'overdue'].includes(cov(m)));
    // Visits are always planned by AI in the beat plan, so the list shows the highest-value buyers who are overdue to reorder (declining first)
    const late = ms.map((m, i) => ({ m, f: F[i] })).filter((x) => x.f).sort((a, b) => (a.f === 'decl' ? 0 : 1) - (b.f === 'decl' ? 0 : 1) || b.m.gmvLife - a.m.gmvLife);
    const top = late.slice(0, 6).map((x) => Object.assign({}, x.m, { _f: x.f }));
    const onc = Math.max(0, rep - due - decl); const owners = P.uniq(notCov.map((m) => m.se));
    return card(4, 'c5-std c5-cust', `${head('Customers to win', '', va(withGeo('#/mechanics?tab=all&opp=reorder'), 'Customers & Opportunities'))}
      <div class="c5-top"><div class="c5-hero"><b class="num">${P.num(due + decl)}</b>${decl ? tag(`${P.num(decl)} declining`, 'dn') : ''}</div><div class="c5-vs">repeat buyers past their reorder gap</div></div>
      <div class="c5-viz">${segBar([{ v: due, c: NAVY, l: 'Due to reorder', href: withGeo('#/mechanics?tab=all&opp=reorder') }, { v: decl, c: RED, l: 'Declining', href: withGeo('#/mechanics?tab=all&opp=declining') }, { v: onc, h: 1, l: 'On cycle' }])}
      ${key([[NAVY, 'Due', P.num(due), 0, withGeo('#/mechanics?tab=all&opp=reorder'), 'Due to reorder'], [RED, 'Declining', P.num(decl), 0, withGeo('#/mechanics?tab=all&opp=declining'), 'Ordering far less often than usual'], ['', 'On cycle', P.num(onc), 1, '', 'Ordering on their usual cycle']])}</div>
      <div class="c5-lh">High-value buyers overdue</div>
      <div class="c5-list">${top.map((m) => row({ href: P.L.mech(m.id), icon: 'wrench', t: esc(m.name), s: `${esc(m.se && D.seById[m.se] ? D.seById[m.se].name : 'Unassigned')} · <span class="${m._f === 'decl' ? 'neg' : ''}" title="${m._f === 'decl' ? 'Declining: well past their usual reorder gap' : 'Due: past their usual reorder gap'}">ordered ${P.num(m.lastOrderDays)} d ago</span>`, r: `<span class="c5-lr" title="${esc('Lifetime value ' + P.inr(m.gmvLife))}"><b class="num">${P.inr(m.aov)}</b><small>usual order</small></span>` })).join('') || '<div class="c5-empty">Every repeat buyer is on cycle.</div>'}</div>
      ${(() => { if (!top.length) return ''; const tops = P.uniq(top.map((m) => m.se).filter(Boolean)); const val = P.sum(top, 'aov');
        // Why they are overdue: not visited in a cycle, an open complaint, or owned by an SE who is behind or not out today
        const L2 = late.map((x) => x.m); const nv = L2.filter((m) => m.lastVisitDays == null || m.lastVisitDays > cyc).length; const cp = L2.filter((m) => X.cmp.has(m.id)).length;
        const own = Object.entries(P.groupBy(L2.filter((m) => m.se), (m) => m.se)).sort((a, b) => b[1].length - a[1].length)[0];
        const owners = Object.entries(P.groupBy(L2.filter((m) => m.se), (m) => m.se)).sort((a, b) => b[1].length - a[1].length).slice(0, 3);
        RW.cust = { q: 'Why are these customers overdue to reorder?', src: `${P.num(L2.length)} overdue repeat buyers`, rowsT: 'Overdue repeat buyers', follow: ['ses', 'camp'],
          rows: [['Overdue to reorder', P.num(L2.length), ''], ['Declining (well past their gap)', P.num(decl), decl ? 'neg' : ''], [`No visit in ${cyc}+ days`, P.num(nv), nv ? 'neg' : ''], ['Open complaint', P.num(cp), cp ? 'neg' : '']].concat(owners.map(([se, l]) => [`Owned by ${esc((D.seById[se] || {}).name || se)}`, P.num(l.length), ''])) };
        const why = `${B(P.num(nv))} of the ${P.num(L2.length)} overdue buyers haven’t had a visit in ${cyc}+ days${cp ? ` and ${B(P.num(cp))} have an open complaint, so fix those first` : ''}.${own && own[1].length > 2 ? ` ${B(esc((D.seById[own[0]] || {}).name || ''))} owns the most (${P.num(own[1].length)}).` : ''}`;
        return aiFoot(`${B(P.inr(val))} in usual orders at risk`, `data-act="modal" data-n="nudge" data-ses="${esc(tops.join(','))}" data-text="${esc('These customers are overdue to reorder: ' + top.map((m) => m.name).join(', ') + '. Ask for the reorder on your next visit.')}"`, 'Nudge', why); })()}`);
  }

  /* ---------- 6 · Campaigns · Incentives ---------- */
  function campaigns(ses) {
    CUR = 'camp';
    const cl = new Set(ses.map((s) => s.cluster)); const now = D.now; const cut = +P.cfg('cc_camp_risk');
    const L = (D.campaigns || []).filter((c) => c.status === 'Active' && (c.scope || []).some((x) => cl.has(x))).map((c) => { const a = dOf(c.start), b = dOf(c.end); const span = a && b ? Math.max(1, (b - a) / 864e5 + 1) : 1; const el = a ? Math.min(span, Math.max(0, (now - a) / 864e5 + 1)) : span; const prog = c.achieved / Math.max(1, c.target); return { c, prog, exp: el / span, left: b ? Math.max(0, Math.ceil((b - now) / 864e5)) : 0 }; }).sort((x, y) => (x.prog - x.exp) - (y.prog - y.exp));
    const risk = L.filter((x) => x.prog - x.exp < -cut).length;
    const fv = (c, v) => (/GMV/.test(c.kpi) ? P.inr(v) : P.num(v));
    return card(6, 'c5-camp', `${head('Campaigns running now', L.length ? `Progress so far vs time used · ${risk ? `<span class="neg">${P.num(risk)} behind</span>` : 'all on track'}` : '', va(withGeo('#/campaigns'), 'Campaigns'))}
      <div class="c5-cps">${L.map((x) => { const risk = x.prog - x.exp < -cut; const icn = /Reactiv/.test(x.c.kpi) ? 'users' : /Partnr/.test(x.c.kpi) ? 'partnr' : /First/.test(x.c.kpi) ? 'plus' : 'cart';
        // Each campaign as its own tile: what it is (offer + goal), then progress against time
        return `<a class="c5-cpt" href="${P.L.camp(x.c.id)}" title="${esc(`${x.c.objective || ''} · ${P.pct(x.exp)} of the campaign time has passed`)}">
          <div class="c5-cpt-h"><span class="c5-ic">${ic(icn, 15)}</span><div class="c5-cpt-t"><b>${esc(x.c.name)}</b>${x.c.offer ? `<span>${esc(x.c.offer)}</span>` : ''}</div>${x.prog < x.exp - 0.02 ? '<span class="c5-pill red">Behind</span>' : '<span class="c5-pill green">On track</span>'}</div>
          <div class="c5-cpt-p"><span><b class="num">${fv(x.c, x.c.achieved)}</b> of ${fv(x.c, x.c.target)} ${esc(/GMV/.test(x.c.kpi) ? x.c.kpi : x.c.kpi.toLowerCase())}</span><span><b class="num">${P.pct(x.prog)}</b> · ${P.num(x.left)} d left</span></div>
          ${simpleBar({ v: x.prog, exp: x.exp, title: 'Progress vs time elapsed' })}
        </a>`; }).join('') || '<div class="c5-empty">No live campaigns here.</div>'}</div>
      ${(() => { // one-line AI insight on the campaign furthest behind schedule, with a nudge carrying its offer
        const worst = L.slice().sort((a, b) => (a.prog - a.exp) - (b.prog - b.exp))[0]; if (!worst || worst.prog >= worst.exp - 0.02) { if (L.length) RW.camp = { q: 'Are the campaigns on track?', src: 'live campaigns', rowsT: 'Progress vs time used', rows: L.map((x) => [esc(x.c.name), `${P.pct(x.prog)} vs ${P.pct(x.exp)}`, x.prog < x.exp - 0.02 ? 'neg' : 'pos']) }; return L.length ? aiFoot(`All ${P.num(L.length)} campaigns on schedule`, '', '') : ''; }
        const ids = ses.filter((x) => x.att && (x.att.status === 'in' || x.att.status === 'late')).map((x) => x.id);
        const f = worst.c.funnel || []; const reach = f[0] ? f[1] / f[0] : null, conv = f[1] ? f[3] / f[1] : null;
        RW.camp = { q: `Why is ${worst.c.name} behind?`, src: 'the campaign funnel', rowsT: `${esc(worst.c.name)} funnel`, follow: ['cust', 'kpi-partnr'],
          rows: f.length ? [['Targeted', P.num(f[0]), ''], ['Contacted', `${P.num(f[1])} · ${P.pct(reach)}`, reach < worst.exp ? 'neg' : ''], ['Visited', `${P.num(f[2])} · ${P.pct(f[2] / Math.max(1, f[1]))} of contacted`, ''], ['Ordered', `${P.num(f[3])} · ${P.pct(conv)} of contacted`, conv < 0.25 ? 'neg' : ''], ['Time used', P.pct(worst.exp), ''], ['Target reached', P.pct(worst.prog), 'neg']] : [] };
        const why = f.length ? (reach != null && reach < worst.exp ? `Reach is the problem: only ${B(P.num(f[1]) + ' of ' + P.num(f[0]))} targeted customers have been contacted (${P.pct(reach)}) with ${P.pct(worst.exp)} of the time gone. Those contacted convert at ${P.pct(conv)}, so more contacts will move it.`
          : `Conversion is the problem: ${P.pct(reach)} of targeted customers are already contacted, but only ${B(P.pct(conv))} of them ordered (${P.num(f[3])}). Check the offer pitch with SEs.`) : '';
        return aiFoot(`${B(esc(worst.c.name))} is ${B(P.pct(worst.exp - worst.prog))} behind schedule`, `data-act="modal" data-n="nudge" data-ses="${esc(ids.join(','))}" data-text="${esc(`${worst.c.name} is behind. Pitch the offer at every visit today: ${worst.c.offer || worst.c.objective || ''}`)}"`, 'Nudge', why); })()}`);
  }
  function incentives(ses) {
    CUR = 'inc';
    const ids = new Set(ses.map((s) => s.id)); const push = ses.filter((s) => s.payout && s.payout.push).sort((a, b) => (b.payout.onOffer - b.payout.earned) - (a.payout.onOffer - a.payout.earned));
    const disc = (D.discrepancies || []).filter((x) => x.status === 'Open' && (!x.se || ids.has(x.se))).length; const wk = (D.weeks || []).find((w) => /paying/.test(w.status)); const payOn = wk ? (/paying (.+)$/.exec(wk.status) || [])[1] : '—';
    // Money first: what is confirmed for the next payout, then who is close to earning more, then disputes
    const conf = P.sum(ses, 'lastPayout');
    // AI suggestion: one nudge to everyone who is one push away from their next payout gate
    const pushIds = push.map((x) => x.id).join(',');
    // Same pattern as the other cards: list first, then a one-line AI insight at the foot with the nudge as its action
    const incWhy = (() => { if (!push.length) return ''; const og = push.filter((s) => s.cohort === 'Orange'), ng = push.filter((s) => s.cohort !== 'Orange');
      const need = ng.map((s) => { const t = (s.target.newc + s.target.react) / D.monthDays * D.elapsedDays; return Math.max(1, Math.ceil((P.gateNeed ? P.gateNeed(s) : 0.8) * t - (s.p.mtd.newc + s.p.mtd.react))); });
      const one = need.filter((x) => x <= 1).length; const pn = P.sum(og, (s) => Math.max(0, (P.gateNeed ? P.gateNeed(s) : 0.9) * (s.p.mtd.ptgt || 0) - (s.p.mtd.partnr || 0)));
      const more = need.filter((x) => x > 1);
      RW.inc = { q: 'Who can qualify for this week’s payout?', src: 'incentive gates', rowsT: 'Closest to their payout gate', follow: ['ses', 'cust'],
        rows: [['Need just 1 more customer', P.num(need.filter((x) => x <= 1).length), 'pos'], ['Need 2 or more', P.num(more.length), ''], og.length ? ['Orange: Partnr still needed', P.inr(pn), 'warn'] : null].filter(Boolean).concat(push.slice(0, 4).map((s) => [esc(s.name), esc(s.payout.push || ''), ''])) };
      return `Their gate counts new + reactivated customers${og.length ? ' (Partnr sales for the Orange cohort)' : ''}. ${ng.length ? (more.length ? `${B(P.num(one))} need just one more customer, the other ${P.num(more.length)} about ${Math.round(P.sum(more, (x) => x) / more.length)} each` : `All ${B(P.num(one))} need just one more new or reactivated customer`) : ''}${og.length ? `${ng.length ? '; ' : ''}${P.num(og.length)} Orange SEs need ${P.inr(pn)} more Partnr in total` : ''}.`; })();
    const nudgeAi = push.length ? aiFoot(`${B(P.num(push.length) + ' SEs')} can qualify for this week’s payout today`, `data-act="modal" data-n="nudge" data-ses="${esc(pushIds)}" data-text="${esc('You are one push away from your next incentive gate. A few more qualifying orders today will unlock it.')}"`, 'Nudge', incWhy) : '';
    // Leaderboard (13 Nov call): rank everyone on this week's incentive progress, then contact by tier —
    // top 3 get a shout-out, the middle a WhatsApp, the bottom a call (how CMs already work, now personal)
    const elig = ses.filter((x) => x.cohort && x.cohort !== 'None');
    const gN = (s) => (P.gateNeed ? P.gateNeed(s) : 1) || 1;
    const score = (s) => (s.gate === 'open' ? 1 + ((s.payout || {}).earned || 0) / Math.max(1, (s.payout || {}).onOffer || 1) : Math.min(0.999, (s.gatePct || 0) / gN(s)));
    const rk = elig.slice().sort((a, b) => score(b) - score(a) || ((b.payout || {}).earned || 0) - ((a.payout || {}).earned || 0));
    const openN = rk.filter((s) => s.gate === 'open').length, closeN = rk.filter((s) => s.gate === 'atrisk').length;
    const nTop = Math.min(3, rk.length), nBot = Math.min(3, Math.max(0, rk.length - nTop));
    const top = rk.slice(0, nTop), bot = rk.slice(rk.length - nBot), mid = rk.slice(nTop, rk.length - nBot);
    const midBehind = mid.filter((s) => s.gate !== 'open');
    const toGo = (s) => { if (s.cohort === 'Orange') { const n = Math.max(0, gN(s) * (s.p.mtd.ptgt || 0) - (s.p.mtd.partnr || 0)); return `${P.inr(n)} Partnr to go`; }
      const tgt = (s.target.newc + s.target.react) / D.monthDays * D.elapsedDays; const n = Math.max(1, Math.ceil(gN(s) * tgt - (s.p.mtd.newc + s.p.mtd.react))); return `${n} customer${n > 1 ? 's' : ''} to go`; };
    const lbRow = (s, i, tier) => { const po = s.payout || {}; const on = s.gate === 'open'; const prog = on ? 1 : Math.min(1, (s.gatePct || 0) / gN(s));
      const val = on ? `${P.inr(po.earned || 0)}<small>earned</small>` : `${toGo(s)}<small>${s.gate === 'atrisk' ? 'close to unlocking' : 'locked'}</small>`;
      return `<div class="c5-lb-r ${tier}${i < 3 ? ' podium' : ''}"><span class="c5-lb-k num">${i + 1}</span>${P.av(s.name, s.photo, 'sm')}<a class="c5-lb-n" href="${P.L.se(s.id, 'incentives')}">${esc(s.name)}<small>${esc(s.cohort)} cohort</small></a>
        <span class="c5-lb-b${on ? ' on' : ''}" title="${on ? esc(`Gate unlocked · ${P.inr(po.earned || 0)} of ${P.inr(po.onOffer || 0)} on offer earned`) : esc(P.pct(prog) + ' of the way to the gate')}">${simpleBar({ v: prog, title: on ? 'Gate unlocked' : 'Progress to the gate' })}</span><b class="c5-lb-v num ${on ? 'pos' : ''}">${val}</b>
        ${tier === 'bot' ? `<button type="button" class="btn xs" data-act="call" data-se="${esc(s.id)}">Call</button>` : '<span></span>'}</div>`; };
    const first = (s) => esc(String(s.name).split(' ')[0]);
    const shout = top.slice(0, 3);
    return card(6, 'c5-inc c5-lb', `${head('This week’s incentives', `Leaderboard · week ${D.week.no} · tracked weekly, paid monthly`, va('#/incentives', 'Incentives & Payouts'))}
      <div class="c5-hero"><b class="num">${P.num(openN)}<small>/${P.num(elig.length)}</small></b>${closeN ? tag(`${P.num(closeN)} close`, 'wn') : ''}</div><div class="c5-vs">SEs who have unlocked this week’s payout · ranked by progress to their gate</div>
      <div class="c5-lb-h"><span>Top ${P.num(top.length)}</span>${shout.length ? `<button type="button" class="btn xs" data-act="modal" data-n="nudge" data-ses="${esc(elig.map((s) => s.id).join(','))}" data-text="${esc(`Shout-out to ${shout.map((s) => String(s.name).split(' ')[0]).join(', ')} for leading this week’s incentives. Who’s next?`)}">Send shout-out</button>` : ''}</div>
      <div class="c5-lb">${top.map((s, i) => lbRow(s, i, 'top')).join('') || '<div class="c5-empty">No SEs in an incentive cohort.</div>'}</div>
      ${mid.length ? `<div class="c5-lb-mid"><span><b>Ranks ${nTop + 1}–${nTop + mid.length}</b> · ${P.num(midBehind.length)} not unlocked yet</span>${midBehind.length ? `<button type="button" class="btn xs" data-act="modal" data-n="nudge" data-ses="${esc(midBehind.map((s) => s.id).join(','))}" data-text="${esc('You’re close to this week’s incentive gate. A few more new or reactivated customers today will unlock it.')}">WhatsApp ${P.num(midBehind.length)}</button>` : ''}</div>` : ''}
      ${bot.length ? `<div class="c5-lb-h bot"><span>Bottom ${P.num(bot.length)} · call them</span></div><div class="c5-lb">${bot.map((s, j) => lbRow(s, rk.length - nBot + j, 'bot')).join('')}</div>` : ''}
      ${nudgeAi}`); }

  /* ---------- 7 · Category sales · Orders & returns ---------- */
  function categories(ses, pr) {
    const win = winOf(pr); if (!win) return card(6, 'c5-catg', `${head('Category sales', 'Change vs comparison period', va(withGeo('#/products'), 'Products & Brands'))}<div class="c5-empty">Not available for this period.</div>`);
    const ords = D.orders.filter((o) => !o.kam && o.status !== 'Cancelled' && P.geoOK(o));
    const acc = (f) => { const m = {}; ords.filter(f).forEach((o) => o.lines.forEach((l) => { const k = (D.skuById[l.sku] || {}).cat; if (k) m[k] = (m[k] || 0) + l.qty * l.price; })); return m; };
    const A = acc(win.cur), Bm = acc(win.cmp);
    const rows = D.categories.map((k) => ({ l: k.name, d: (A[k.id] || 0) - (Bm[k.id] || 0), a: A[k.id] || 0, b: Bm[k.id] || 0 })).sort((a, b) => b.d - a.d); const top = rows[0]; const m = Math.max(1, ...rows.map((x) => Math.abs(x.d)));
    return card(6, 'c5-catg', `${head('Category sales', `${esc(pr.label)} ${esc(pr.cmpL)}`, va(withGeo('#/products'), 'Products & Brands'))}
      <div class="c5-hero"><b>${esc(top.l)}</b>${chip(top.a, top.b)}</div><div class="c5-vs">${top.d >= 0 ? 'biggest gain' : 'smallest decline'} · ${top.d >= 0 ? '+' : '−'}${P.inr(Math.abs(top.d))}</div>
      <div class="c5-dv">${rows.map((x) => `<div class="c5-dv-r" title="${esc(x.l)}: ${P.inr(x.a)} vs ${P.inr(x.b)}"><span class="c5-dv-l">${esc(x.l)}</span><span class="c5-dv-t"><i class="${x.d >= 0 ? 'p' : 'n'}" style="${x.d >= 0 ? 'left:50%' : 'right:50%'};width:${(Math.abs(x.d) / m * 50).toFixed(1)}%"></i></span><span class="c5-dv-v ${x.d >= 0 ? 'pos' : 'neg'}">${x.d >= 0 ? '+' : '−'}${P.inr(Math.abs(x.d))}</span></div>`).join('')}</div>`);
  }

  /* =====================================================================
     Item 7 · Today stand-up (CM daily loop) — sits on top of the Command Centre.
     Derived figures that the data model lacks (EOD reports, app adoption, acks,
     fair-workday day counts) are seeded per SE so they stay stable.
     ===================================================================== */
  const sm = (n, px) => P.ic(n).replace('<svg ', `<svg style="width:${px || 13}px;height:${px || 13}px;vertical-align:-2px" `);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hm = (t) => { if (!t) return null; const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
  const dur = (min) => (min >= 60 ? Math.floor(min / 60) + 'h' + String(Math.round(min % 60)).padStart(2, '0') + 'm' : Math.round(min) + 'm');
  D.contacts = D.contacts || [];
  P.S.su = P.S.su || { list: 'red', fb: 'all', fbPage: 0, fbGroup: '' };

  const LOOP = (P.loop = P.loop || {});
  const cache = {};
  const memo = (k, f) => (k in cache ? cache[k] : (cache[k] = f()));
  LOOP.working = (s) => s.att.status === 'in' || s.att.status === 'late';
  LOOP.yday = (s) => memo('yd' + s.id, () => {
    const r = D.seeded('yd' + s.id); const st = s.att30[28];
    const off = st === 'LV' || st === 'WO'; const noShow = st === 'A';
    const planned = off ? 0 : 9 + Math.floor(r() * 5);
    const actioned = noShow ? 0 : Math.round(planned * clamp(0.5 + s.skill * 0.35 + (r() - 0.5) * 0.2, 0, 1));
    const gap = planned - actioned; const missed = Math.round(gap * 0.5), notReached = Math.round(gap * 0.3), skipped = gap - missed - notReached;
    const eod = !off && !noShow && r() < 0.72 + (s.skill - 1) * 0.4;
    return { off, noShow, offLabel: st === 'LV' ? 'Leave' : st === 'WO' ? 'Week-off' : '', planned, actioned, missed, notReached, skipped, eod, missedTasks: missed + (r() < 0.3 ? 1 : 0) };
  });
  LOOP.fwd = (s) => memo('fw' + s.id, () => {
    const r = D.seeded('fw' + s.id); const avg = s.p.mtd.orders / Math.max(1, D.elapsedDays); const days = 8; let hit = 0;
    for (let i = 0; i < days; i++) if (avg * (0.55 + r() * 0.9) >= P.cfg('fair_workday_orders')) hit++;
    return { days, hit, share: hit / days };
  });
  LOOP.fwdRisk = (s) => s.cohort !== 'None' && LOOP.fwd(s).share < P.cfg('fair_workday_days_pct');
  LOOP.app = (s) => memo('ap' + s.id, () => { const r = D.seeded('ap' + s.id); const on = LOOP.working(s) && r() < 0.93; return { on, actions: on ? 3 + Math.floor(r() * 18 * s.skill) : 0 }; });
  LOOP.status = (s) => {
    const a = s.att.status;
    if (a === 'nci') return ['Not punched in', 'crit']; if (a === 'absent') return ['Absent', 'crit']; if (a === 'leave') return ['On leave', 'info']; if (a === 'off') return ['Week-off', ''];
    const x = s.act; const since = dur(x.since || 0);
    return { visit: ['On visit ' + since, 'pos'], call: ['Calling ' + since, 'info'], travel: ['Travelling ' + since, 'info'], idle: ['Idle ' + since, x.since >= 90 ? 'crit' : 'warn'], store: ['At store ' + since, ''], offline: ['Offline', ''] }[x.status] || ['—', ''];
  };
  LOOP.flags = (s) => {
    const f = D.alerts.filter((a) => a.se === s.id && (a.status === 'New' || a.status === 'In progress')).map((a) => a.title.replace(/^\d+ /, ''));
    if (LOOP.fwdRisk(s)) f.push('Fair workday at risk');
    if (LOOP.working(s) && hm(s.firstVisit) > hm(P.cfg('late_first_visit'))) f.push('Late first visit');
    if (LOOP.working(s) && !s.firstVisit && D.nowMin > hm(P.cfg('late_first_visit'))) f.push('No visit after punch-in');
    return P.uniq(f);
  };
  LOOP.contacted = (id) => D.contacts.some((c) => c.se === id && c.day === 0);
  LOOP.score = (s) => (s.band === 'red' ? 100 : s.band === 'yellow' ? 40 : s.band === 'new' ? 20 : 0) + LOOP.flags(s).length * 12 + (s.att.status === 'nci' ? 30 : 0) + (s.act.status === 'idle' ? Math.min(30, s.act.since / 6) : 0) + (1 - clamp(s.pace, 0, 1.2)) * 20;
  LOOP.why = (s) => {
    const fl = LOOP.flags(s); const bits = [];
    if (s.band === 'red') bits.push(`Far behind at ${P.pct(s.pace)} of month pace`); else if (s.band === 'new') bits.push('New SE — coach, don’t chase'); else bits.push(`${P.BAND[s.band][0]} at ${P.pct(s.pace)} pace`);
    if (s.att.status === 'nci') bits.push('not punched in'); else if (s.act.status === 'idle' && s.act.since > 45) bits.push('idle ' + dur(s.act.since));
    if (fl.length) bits.push(fl.slice(0, 2).join(', ').toLowerCase());
    bits.push(`needs ${P.inr(P.wkNeed(s, 'gmv'), { k: 1 })}/day this week`);
    return bits.join(' · ');
  };
  P.A.cmCall = (d) => { if (!LOOP.contacted(d.se)) D.contacts.unshift({ se: d.se, day: 0, at: P.clock(), why: d.why || 'Stand-up call', by: D.manager.name, dur: null }); P.S.modal = { n: 'call', se: d.se }; };
  P.A.cmUncontact = (d) => { D.contacts = D.contacts.filter((c) => !(c.se === d.se && c.day === 0)); };

  P.standup = (ses) => {
    const work = ses.filter((s) => s.att.status !== 'leave' && s.att.status !== 'off');
    const ranked = work.slice().sort((a, b) => LOOP.score(b) - LOOP.score(a));
    const first = ranked.find((s) => !LOOP.contacted(s.id)) || ranked[0];
    return `${startHere(first)}${tiles(ses)}
      <div class="grid g-21">${workList(work)}${misses(ses)}</div>
      ${fieldBoard(ses)}
      <div class="grid g3">${agenda(ses)}${adoption(ses)}${decomp(ses)}</div>`;
  };

  function startHere(s) {
    if (!s) return '';
    const st = LOOP.status(s);
    return `<section class="card su-start"><div class="row gap16 wrap">
      <span class="su-kick">${sm('star', 15)} Start here</span>
      ${P.av(s.name, s.photo)}<div style="min-width:0;flex:1"><div class="row wrap"><a class="b" href="${P.L.se(s.id)}" style="font-size:15px;color:var(--ink)">${esc(s.name)}</a>${P.bandB(s.band)}${P.badge(st[0], st[1])}<span class="muted small">${esc(P.storeName(s.store))} · ${esc(s.phone)}</span></div>
      <div class="small mt4">${esc(LOOP.why(s))}</div></div>
      <div class="row gap4">${LOOP.contacted(s.id) ? P.badge('Contacted today', 'pos') : ''}<button class="btn primary" data-act="cmCall" data-se="${s.id}" data-why="Start here">${P.ic('phone')}Call ${esc(s.name.split(' ')[0])}</button><a class="btn" href="${P.L.se(s.id)}">View SE</a></div>
    </div></section>`;
  }

  function tiles(ses) {
    const ids = new Set(ses.map((s) => s.id));
    const fw = ses.filter(LOOP.fwdRisk);
    const esc8 = D.nudges.filter((n) => (!n.se || ids.has(n.se)) && ['Sent', 'Delivered', 'Read'].includes(n.status) && n.pri === 'High' && n.sentAgo > 60);
    const plans = ses.map((s) => D.beats[s.id]).filter((b) => b.visits.length || b.status !== 'unplanned');
    const pub = plans.filter((b) => b.status === 'published');
    const canc = D.orders.filter((o) => o.status === 'Cancelled' && o.daysAgo <= 2 && o.se && ids.has(o.se) && !(o.wb && o.wb.status));
    const ev = D.interactions.filter((i) => ids.has(i.se) && i.day <= 1 && i.review === 'Pending' && i.flags.some((f) => /Short visit|GPS/.test(f))).length + D.approvals.filter((a) => a.status === 'Pending' && /Location|Short visit/.test(a.kind)).length;
    const unmC = D.mechanics.filter((m) => m.unmapped).length, unmO = D.orders.filter((o) => o.unmapped && o.daysAgo <= 9).length, kamO = D.orders.filter((o) => o.kam && o.daysAgo <= 9).length;
    const health = unmC + unmO;
    const tile = (l, v, sub, href, tone, act) => `<${href ? 'a' : 'button'} class="card tight su-tile ${tone || ''}" ${href ? `href="${href}"` : `type="button" data-act="${act}"`}><span class="sl">${l}</span><span class="sv num">${v}</span><span class="small muted">${sub}</span></${href ? 'a' : 'button'}>`;
    return `<div class="grid g6 su-tiles">
      ${tile('Fair-workday risk', fw.length, `under ${P.pct(P.cfg('fair_workday_days_pct'))} of days with ${P.cfg('fair_workday_orders')}+ orders`, '#/incentives?tab=gates', fw.length ? 'warn' : '')}
      ${tile('Nudge escalations', esc8.length, 'high priority, no ack after 60 min', '#/admin?tab=nudgelog', esc8.length ? 'crit' : '')}
      ${tile('Plans published', `${pub.length}/${plans.length}`, `${plans.length - pub.length} still to publish`, '#/beat?status=review', pub.length < plans.length ? 'warn' : 'pos')}
      ${tile('Cancellations not followed up', canc.length, 'last 48 h · no win-back call', '#/orders?status=Cancelled', canc.length ? 'crit' : '')}
      ${tile('Evidence to review', ev, 'short visits, GPS, location fixes', '#/interactions?tab=directory&review=Pending', ev ? 'warn' : '')}
      ${tile('Data health', health, `${unmC} unmapped customers · ${unmO} unmapped orders · ${kamO} KAM excluded`, null, health ? 'warn' : 'pos', 'cmHealth')}
    </div>`;
  }
  P.A.cmHealth = () => { P.S.drawer = { n: 'cmHealth' }; };
  P.drawers.cmHealth = () => {
    const unm = D.mechanics.filter((m) => m.unmapped); const unmO = D.orders.filter((o) => o.unmapped && o.daysAgo <= 9); const kam = D.orders.filter((o) => o.kam && o.daysAgo <= 9); const x = P.extKpis(P.ses());
    return { title: 'Data health', sub: 'Records that are excluded or can’t be attributed. Numbers elsewhere leave these out.', body: `<div class="mini-kpis">
      <div class="mk"><div class="mv">${unm.length}</div><div class="ml">Unmapped customers</div></div><div class="mk"><div class="mv">${unmO.length}</div><div class="ml">Unmapped orders (MTD) · ${P.inr(P.sum(unmO, 'amount'))}</div></div>
      <div class="mk"><div class="mv">${kam.length}</div><div class="ml">KAM orders excluded from retail · ${P.inr(P.sum(kam, 'amount'))}</div></div><div class="mk"><div class="mv">${x.unattributed.n}</div><div class="ml">Orders with a dark store but no POC</div></div></div>
      ${P.card({ t: 'Unmapped customers', cls: 'flat', body: `<div class="list">${unm.slice(0, 12).map((m) => `<div class="li">${P.mechA(m)}<span class="sp"></span><span class="muted small">${esc(m.area)}</span></div>`).join('')}</div>` })}
      ${P.err('Fix mappings in the client’s mapping sheets (CM/cluster, DS level). They sync daily.', 'info')}<a class="btn" href="#/admin?tab=data">${P.ic('settings')}Mapping sync status</a>` };
  };

  function workList(work) {
    const grp = { red: work.filter((s) => s.band === 'red'), yellow: work.filter((s) => s.band === 'yellow'), new: work.filter((s) => s.band === 'new') };
    Object.values(grp).forEach((g) => g.sort((a, b) => LOOP.score(b) - LOOP.score(a)));
    const cur = P.S.su.list; const list = grp[cur] || [];
    const redsDone = grp.red.filter((s) => LOOP.contacted(s.id)).length;
    const row = (s) => { const fl = LOOP.flags(s); const c = LOOP.contacted(s.id); return `<div class="li ${c ? 'su-done' : ''}">${P.av(s.name, s.photo, 'sm')}<div class="lm"><div class="lt"><a class="ell" href="${P.L.se(s.id)}" style="color:var(--ink)">${esc(s.name)}</a>${P.badge(P.pct(s.pace), P.ragTone(s.pace))}${P.needB(s, 'gmv')}</div><div class="ls">${esc(s.bucketReason || '')}${fl.length ? ' · ' + esc(fl.slice(0, 3).join(' · ')) : ''}</div></div>
      ${c ? `<button class="btn sm ghost" data-act="cmUncontact" data-se="${s.id}" title="Undo">${sm('check')} Contacted</button>` : `<button class="btn sm" data-act="cmCall" data-se="${s.id}" data-why="Work the list · ${P.BAND[s.band][0]}">${P.ic('phone')}Call</button>`}</div>`; };
    return P.card({ t: 'Work the list', sub: `Reds → Yellows → New · Reds contacted today <b>${redsDone}/${grp.red.length}</b>`,
      acts: P.pills([['red', `Red · ${grp.red.length}`], ['yellow', `Yellow · ${grp.yellow.length}`], ['new', `New · ${grp.new.length}`]], cur, (id) => `data-act="cmList" data-v="${id}"`),
      body: `${cur === 'red' ? P.prog(redsDone / Math.max(1, grp.red.length), { tone: 'green' }) : ''}${cur === 'new' ? `<div class="note mb8">${sm('info')} New SEs are coached, not chased — they never show as Red. ${P.cfgBadge('new_spoc_days')}</div>` : ''}
        <div class="list">${list.slice(0, 8).map(row).join('') || P.empty('Nobody in this bucket', 'Good news.', 'check')}</div>
        ${list.length > 8 ? `<a class="btn sm ghost mt8" href="#/team?view=all&band=${cur}">See all ${list.length} ${P.BAND[cur][0]} SEs ${sm('out')}</a>` : ''}` });
  }
  P.A.cmList = (d) => { P.S.su.list = d.v; };

  function misses(ses) {
    const rows = ses.map((s) => ({ s, y: LOOP.yday(s) })).filter(({ y }) => !y.off && (y.noShow || !y.eod || y.missedTasks)).sort((a, b) => (b.y.noShow - a.y.noShow) || ((!b.y.eod) - (!a.y.eod)) || b.y.missedTasks - a.y.missedTasks);
    const off = ses.filter((s) => LOOP.yday(s).off).length;
    const noShow = rows.filter((r) => r.y.noShow).length, noEod = rows.filter((r) => !r.y.eod).length, mt = P.sum(rows, (r) => r.y.missedTasks);
    return P.card({ t: 'Yesterday’s misses', sub: `${off} on leave or week-off excluded`, acts: `<a class="btn sm ghost" href="#/command?brief=evening">Evening briefing ${sm('out')}</a>`,
      body: `<div class="stats" style="grid-template-columns:repeat(3,1fr)">${P.stat({ l: 'No-show', v: noShow, tone: noShow ? 'crit' : '' })}${P.stat({ l: 'No EOD report', v: noEod, tone: noEod ? 'warn' : '' })}${P.stat({ l: 'Missed tasks', v: mt, tone: mt ? 'warn' : '' })}</div>
        <div class="list mt8">${rows.slice(0, 6).map(({ s, y }) => `<div class="li"><div class="lm"><div class="lt"><a class="ell" href="${P.L.se(s.id)}" style="color:var(--ink)">${esc(s.name)}</a></div><div class="ls">${[y.noShow ? 'No-show' : null, !y.eod && !y.noShow ? 'No EOD report' : null, y.missedTasks ? y.missedTasks + ' missed tasks' : null].filter(Boolean).join(' · ')}</div></div><button class="btn sm icon" data-act="cmCall" data-se="${s.id}" data-why="Yesterday’s misses" title="Call">${P.ic('phone')}</button></div>`).join('') || P.empty('No misses yesterday', '', 'check')}</div>
        ${rows.length ? `<button class="btn sm mt8" data-act="nudge" data-ses="${rows.filter((r) => !r.y.eod).map((r) => r.s.id).join(',')}" data-text="Please submit yesterday’s end-of-day report">${P.ic('send')}Nudge for EOD reports</button>` : ''}` });
  }

  /* ---------- Live field board ---------- */
  let IDX = null;
  function idx() {
    if (IDX) return IDX; IDX = { calls: {}, orders: {} };
    D.interactions.forEach((i) => { if (i.day === 0 && i.type === 'call') (IDX.calls[i.se] = IDX.calls[i.se] || []).push(i.time); });
    D.orders.forEach((o) => { if (o.daysAgo === 0 && o.se && hm(o.time) <= D.nowMin) (IDX.orders[o.se] = IDX.orders[o.se] || []).push(o.time); });
    return IDX;
  }
  function fieldBoard(ses) {
    const T0 = 8 * 60, T1 = 20 * 60, pos = (t) => clamp((hm(t) - T0) / (T1 - T0) * 100, 0, 100).toFixed(2);
    const fb = P.S.su.fb;
    let rows = ses.filter((s) => s.att.status !== 'off');
    const cnt = { all: rows.length, idle: rows.filter((s) => s.act.status === 'idle').length, nci: rows.filter((s) => s.att.status === 'nci' || s.att.status === 'absent').length, visit: rows.filter((s) => s.act.status === 'visit').length, leave: rows.filter((s) => s.att.status === 'leave').length };
    if (fb === 'idle') rows = rows.filter((s) => s.act.status === 'idle'); if (fb === 'nci') rows = rows.filter((s) => s.att.status === 'nci' || s.att.status === 'absent'); if (fb === 'visit') rows = rows.filter((s) => s.act.status === 'visit'); if (fb === 'leave') rows = rows.filter((s) => s.att.status === 'leave');
    const pri = (s) => (s.att.status === 'nci' || s.att.status === 'absent' ? 0 : s.act.status === 'idle' ? 1 : s.att.status === 'leave' ? 9 : 2);
    rows.sort((a, b) => pri(a) - pri(b) || (b.act.since || 0) - (a.act.since || 0));
    const PS = 15; const pages = Math.max(1, Math.ceil(rows.length / PS)); const pg = Math.min(P.S.su.fbPage, pages - 1);
    const I = idx(); const nowP = ((D.nowMin - T0) / (T1 - T0) * 100).toFixed(2);
    const ticks = [8, 10, 12, 14, 16, 18, 20].map((h) => `<span style="left:${((h * 60 - T0) / (T1 - T0) * 100).toFixed(2)}%">${String(h).padStart(2, '0')}:00</span>`).join('');
    const line = (s) => {
      const st = LOOP.status(s); const b = D.beats[s.id];
      const dots = [];
      if (s.att.time) dots.push(`<i class="fb-d fb-in" style="left:${pos(s.att.time)}%" title="Punch-in ${s.att.time}"></i>`);
      b.visits.forEach((v) => { if (v.status === 'done' || v.status === 'inprogress') dots.push(`<i class="fb-d fb-v" style="left:${pos(v.time)}%" title="Visit ${v.time} · ${esc((D.mechById[v.mech] || {}).name || '')}"></i>`); else if (v.status === 'missed') dots.push(`<i class="fb-d fb-m" style="left:${pos(v.time)}%" title="Missed visit ${v.time}"></i>`); });
      (I.calls[s.id] || []).forEach((t) => dots.push(`<i class="fb-d fb-c" style="left:${pos(t)}%" title="Call ${t}"></i>`));
      (I.orders[s.id] || []).forEach((t) => dots.push(`<i class="fb-d fb-o" style="left:${pos(t)}%" title="Order ${t}"></i>`));
      if (s.act.status === 'idle' && s.act.since) dots.push(`<i class="fb-idle" style="left:${clamp((D.nowMin - s.act.since - T0) / (T1 - T0) * 100, 0, 100).toFixed(2)}%;width:${(s.act.since / (T1 - T0) * 100).toFixed(2)}%" title="Idle ${dur(s.act.since)}"></i>`);
      return `<div class="fb-row"><a class="fb-n" href="${P.L.se(s.id)}"><b>${esc(s.name)}</b><span>${esc(P.storeName(s.store))}</span></a><div class="fb-t"><i class="fb-now" style="left:${nowP}%"></i>${dots.join('')}</div><span class="fb-s">${P.badge(st[0], st[1])}</span><button class="btn xs icon" data-act="cmCall" data-se="${s.id}" data-why="Live field board" title="Call">${P.ic('phone')}</button></div>`;
    };
    return P.card({ t: 'Live field board', sub: `08:00–20:00 · now ${D.nowL} · ${P.fresh('field')}`,
      acts: `${P.pills([['all', 'All · ' + cnt.all], ['nci', 'Not punched in · ' + cnt.nci], ['idle', 'Idle · ' + cnt.idle], ['visit', 'On visit · ' + cnt.visit], ['leave', 'Leave · ' + cnt.leave]], fb, (id) => `data-act="cmFb" data-v="${id}"`)}<a class="btn sm ghost" href="#/live">${P.ic('pin')}Map</a>`,
      body: `<div class="legend mb8"><span><i class="fb-key fb-in"></i>Punch-in</span><span><i class="fb-key fb-v"></i>Visit</span><span><i class="fb-key fb-m"></i>Missed visit</span><span><i class="fb-key fb-c"></i>Call</span><span><i class="fb-key fb-o"></i>Order</span><span><i class="fb-key fb-idlek"></i>Idle stretch</span></div>
        <div class="fb"><div class="fb-row fb-head"><span class="fb-n"></span><div class="fb-t fb-ticks">${ticks}</div><span class="fb-s"></span><span style="width:28px"></span></div>${rows.slice(pg * PS, pg * PS + PS).map(line).join('') || P.empty('No SEs in this view', '')}</div>
        ${pages > 1 ? `<div class="tfoot" style="padding:10px 0 0;border:0"><span>${pg * PS + 1}–${Math.min(rows.length, (pg + 1) * PS)} of ${rows.length} SEs · sorted by who needs you first</span><span class="pg"><button class="btn sm icon" data-act="cmFbPg" data-p="${pg - 1}" ${pg ? '' : 'disabled'} aria-label="Previous">${P.ic('left')}</button><span class="num">${pg + 1} / ${pages}</span><button class="btn sm icon" data-act="cmFbPg" data-p="${pg + 1}" ${pg < pages - 1 ? '' : 'disabled'} aria-label="Next">${P.ic('right')}</button></span></div>` : ''}` });
  }
  P.A.cmFb = (d) => { P.S.su.fb = d.v; P.S.su.fbPage = 0; };
  P.A.cmFbPg = (d) => { P.S.su.fbPage = Math.max(0, +d.p); };

  /* ---------- This week's focus (seeded for week 46; the CM edits and sends it) ---------- */
  D.agenda = D.agenda || (() => {
    const r = D.seeded('agenda'); const acks = D.ses.filter((s) => LOOP.working(s) && r() < 0.8).map((s) => s.id);
    return { items: ['Win back 2 inactive customers each this week with 7% off, up to ₹300 on ₹1,500+', 'Pitch Partnr 20W40 Switch at every engine-oil shop on your beats', 'Get a first order from every verified shop that has never ordered'], published: null, version: 0, acks: [] };
  })();
  // (Old stand-up agenda card and its cmAg* actions replaced by Today's agenda in section 2 above.)

  /* ---------- Adoption ---------- */
  function adoption(ses) {
    const work = ses.filter(LOOP.working); const on = work.filter((s) => LOOP.app(s).on); const acts = P.sum(work, (s) => LOOP.app(s).actions);
    const ids = new Set(ses.map((s) => s.id)); const today = D.orders.filter((o) => o.daysAgo === 0 && o.se && ids.has(o.se) && !o.kam);
    const infl = today.filter((o) => o.source === 'Assisted');
    return P.card({ t: 'Adoption', sub: 'SE app usage today', body: `<div class="stats" style="grid-template-columns:repeat(3,1fr)">
      ${P.stat({ l: 'Active in app', v: `${on.length}/${work.length}`, tone: on.length / Math.max(1, work.length) < 0.85 ? 'warn' : 'pos' })}
      ${P.stat({ l: 'In-app actions', v: P.num(acts) })}
      ${P.stat({ l: 'Orders influenced', v: `${infl.length}/${today.length}`, href: '#/orders?status=assisted', tip: 'Assisted orders today' })}</div>
      <div class="note mt12">${P.illus('Sample usage data')} Inactive in app: ${work.filter((s) => !LOOP.app(s).on).slice(0, 3).map((s) => `<a href="${P.L.se(s.id)}">${esc(s.name)}</a>`).join(', ') || 'none'}</div>` });
  }

  /* ---------- Outcome decomposition ---------- */
  function decomp(ses) {
    const c = (k) => P.tot(ses, k, 'mtd'), p = (k) => P.tot(ses, k, 'pmtd');
    const cb = c('buyers'), co = c('orders'), cg = c('gmv'), pb = p('buyers'), po = p('orders'), pg = p('gmv');
    const f = (l, cv, pv, fmt) => `<div class="su-dc"><span class="ml">${l}</span><b class="num">${fmt(cv)}</b>${P.delta(cv, pv, { title: 'vs October, same days' })}</div>`;
    return P.card({ t: 'Why GMV moved', sub: 'MTD vs October, same days', body: `<div class="su-dcs">${f('Transacting customers', cb, pb, P.num)}<span class="su-x">×</span>${f('Orders / customer', co / Math.max(1, cb), po / Math.max(1, pb), (v) => P.num(v, 2))}<span class="su-x">×</span>${f('Avg order value', cg / Math.max(1, co), pg / Math.max(1, po), (v) => P.inr(v, { full: 1 }))}<span class="su-x">=</span>${f('Retail GMV', cg, pg, P.inr)}</div>
      <div class="note mt12">${P.ic('info').replace('<svg ', '<svg style="width:13px;height:13px" ')} The factor with the largest drop is where to dig first.</div>` });
  }

  P.css(`
    .su-start{background:var(--grad-gold-soft);border-color:var(--line-gold)}
    .su-kick{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--gold-700);background:var(--tint-yellow);border:1px solid var(--line-gold);padding:4px 10px;border-radius:99px}
    .su-tiles{gap:12px}
    .su-tile{display:flex;flex-direction:column;gap:2px;text-decoration:none!important;color:var(--ink);text-align:left;font:inherit;cursor:pointer}
    .su-tile:hover{border-color:#d6e1f8}
    .su-tile .sl{font-size:12px;font-weight:600;color:var(--muted)} .su-tile .sv{font-size:22px;font-weight:800;letter-spacing:-.02em}
    .su-tile.crit .sv{color:var(--red)} .su-tile.warn .sv{color:var(--orange)} .su-tile.pos .sv{color:var(--green)}
    .su-done{opacity:.6}
    .su-ag{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:12.5px}
    .su-dcs{display:flex;align-items:center;gap:6px;flex-wrap:wrap} .su-dc{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border-radius:10px;background:var(--surface-2);min-width:0}
    .su-dc .ml{font-size:11px;color:var(--muted);font-weight:600} .su-dc b{font-size:16px} .su-x{color:var(--faint);font-weight:800}
    .fb{display:flex;flex-direction:column;overflow-x:auto}
    .fb-row{display:grid;grid-template-columns:170px minmax(420px,1fr) 150px 28px;gap:10px;align-items:center;padding:5px 0;border-bottom:1px solid var(--line-2);min-width:780px}
    .fb-n{display:flex;flex-direction:column;min-width:0;color:var(--ink);text-decoration:none!important;font-size:12.5px} .fb-n span{font-size:11px;color:var(--muted)} .fb-n b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .fb-t{position:relative;height:22px;background:linear-gradient(90deg,var(--surface-2),var(--surface-2));border-radius:6px}
    .fb-head .fb-t{background:none;height:16px} .fb-ticks span{position:absolute;transform:translateX(-50%);font-size:10.5px;color:var(--muted)}
    .fb-now{position:absolute;top:-3px;bottom:-3px;width:2px;background:var(--blue-500);border-radius:2px}
    .fb-d{position:absolute;top:50%;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;border-radius:50%}
    .fb-in,.fb-key.fb-in{background:var(--blue);border-radius:2px} .fb-v,.fb-key.fb-v{background:var(--green)} .fb-m,.fb-key.fb-m{background:transparent;border:2px solid var(--red-600)} .fb-c,.fb-key.fb-c{background:var(--blue-400);width:7px;height:7px;margin:-3.5px 0 0 -3.5px}
    .fb-o,.fb-key.fb-o{background:var(--yellow-500);transform:rotate(45deg);border-radius:2px}
    .fb-idle{position:absolute;top:7px;height:8px;background:repeating-linear-gradient(45deg,rgba(232,131,58,.35) 0 4px,rgba(232,131,58,.12) 4px 8px);border-radius:4px}
    .fb-key{display:inline-block;width:10px;height:10px;margin-right:5px;vertical-align:-1px;border-radius:50%} .fb-key.fb-idlek{border-radius:3px;background:rgba(232,131,58,.4)}
    @media (max-width:820px){.su-tiles{grid-template-columns:1fr 1fr}}
  `);

  // Read-only exports so the Home page can reuse Command Centre cards as they are (Command Centre itself does not use these)
  /* ================= 19 Nov user: Command Centre restructure (one landing page; Home merged in) =================
     Briefing: fully open until 11:00, then one summary line that expands · Needs your attention + This week's focus (the push and
     campaign progress) · Act now: one card per SE who needs the Manager (CM-14), the ranked Your SEs list below it · incentives
     leaderboard · Team / Sales / Targets pulse. Targets are measured on the cluster target, as on Targets & Allocation. */
  P.S.cc.anf = P.S.cc.anf || 'all'; P.S.cc.anDone = P.S.cc.anDone || {};
  const BRIEF_OPEN_TILL = 11 * 60;
  const _ccB2 = P.A.ccBrief;
  P.A.ccBrief = (d) => { if (d && (d.v === 'hide' || d.v === 'show')) { P.S.cc.noBrief2 = d.v === 'hide'; return; } return _ccB2(d); };

  /* This week's focus: the push, then progress of the campaigns running this week */

  /* Act now (CM-14): one card per SE who needs the Manager, with the recommended action. Rule-based, never auto-sent. */
  P.A.ccAnF = (d) => { P.S.cc.anf = d.v; };
  P.A.ccAnDone = (d) => { P.S.cc.anDone[d.id] = 1; P.log('Act now: marked done for ' + ((D.seById[d.id] || {}).name || d.id)); P.toast('Marked as done for today'); };
  // Key customer (19 Nov user): top 20% of customers by lifetime GMV. Lapsing = past its usual reorder gap with no SE visit planned.
  let KC = null, KCK = '';
  const keyCut = () => { const k = D.mechanics.length; if (k !== KCK) { const v = D.mechanics.filter((m) => m.se && (m.gmvLife || 0) > 0).map((m) => m.gmvLife).sort((a2, b2) => b2 - a2); KC = v.length ? v[Math.max(0, Math.ceil(v.length * 0.2) - 1)] : Infinity; KCK = k; } return KC; };
  const keyLapsing = (ses) => { const ids = new Set(ses.map((s) => s.id)); const c = keyCut(); return (P.NA.reorders ? P.NA.reorders().unplanned : []).filter((m) => m.se && ids.has(m.se) && (m.gmvLife || 0) >= c); };


  /* This week's incentives as a leaderboard (Home's design): rank by projected payout, OPD, Partnr GMV, total GMV or new customers; podium for the top 3, then 4–7; ▲▼ vs last week */
  P.C.ccLbB = (v) => { P.S.cc.lbB = v; };
  function leaderboard(ses) {
    incentives(ses); const inc = ASKS.inc;
    const BASIS = [['payout', 'Projected payout'], ['opd', 'Orders per day (OPD)'], ['partnr', 'Partnr GMV'], ['gmv', 'Retail GMV'], ['newc', 'New customers']];
    const bk = BASIS.some((b) => b[0] === P.S.cc.lbB) ? P.S.cc.lbB : 'payout'; const wd = Math.max(1, D.week.day || 1);
    const val = (s) => (bk === 'payout' ? (s.payout && s.payout.comps ? ['order', 'partnr', 'ft'].reduce((a2, k) => a2 + ((s.payout.comps[k] || {}).p || 0), 0) : 0) : bk === 'opd' ? P.pv(s, 'orders', 'week') / wd : bk === 'newc' ? P.pv(s, 'newc', 'week') + P.pv(s, 'react', 'week') : P.pv(s, bk, 'week'));
    const lastV = (s) => { const w = s.lastWeek || {}; return bk === 'payout' ? s.lastPayout : bk === 'opd' ? w.opd : bk === 'newc' ? w.newreact : w[bk]; };
    const fmtV = (v) => (bk === 'payout' || bk === 'partnr' || bk === 'gmv' ? P.inr(v) : bk === 'opd' ? v.toFixed(1) : P.num(v));
    const unit = { payout: 'projected', opd: 'orders / day', partnr: 'Partnr GMV', gmv: 'total GMV', newc: 'new + reactivated' }[bk];
    const LB = ses.map((s) => ({ s, v: val(s) })).filter((x) => x.v > 0).sort((a2, b2) => b2.v - a2.v);
    const lastRk = {}; ses.filter((s) => lastV(s) != null).slice().sort((a2, b2) => (lastV(b2) || 0) - (lastV(a2) || 0)).forEach((s, i) => { lastRk[s.id] = i + 1; });
    const mv = (x, i) => { const r0 = lastRk[x.s.id]; if (!r0) return ''; const d = r0 - (i + 1); return d > 0 ? `<span class="mv up" title="Up ${d} from last week">▲${d}</span>` : d < 0 ? `<span class="mv dn" title="Down ${-d} from last week">▼${-d}</span>` : '<span class="mv" title="Same as last week">–</span>'; };
    const pod = (x, i) => (x ? `<a class="pd p${i + 1}" href="${P.L.se(x.s.id, 'incentives')}">${i === 0 ? '<span class="cr"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5L3 7z"/></svg></span>' : ''}<span class="ph">${P.av(x.s.name, x.s.photo, '')}<em>${i + 1}</em></span><b class="nm">${esc(x.s.name.split(' ')[0])} ${esc((x.s.name.split(' ')[1] || '')[0] || '')}.${mv(x, i)}</b><b class="am num">${fmtV(x.v)}</b><span class="bs"></span></a>` : '');
    const ais = inc && inc.what ? `<div class="hm-ais">${ic('sparkle', 14)}<div><b>${inc.what}</b></div>${inc.attrs ? `<button class="btn xs" ${inc.attrs}>${P.ic('send')}${esc(inc.label || 'Nudge')}</button>` : ''}</div>` : '';
    const dd = P.ddF ? P.ddF('cc-lbb', 'Rank by', BASIS, bk, 'ccLbB', { on: bk !== 'payout' }) : '';
    return `<section class="cc5 s6 hm-lb c5-lb"><div class="hm-ch2"><h3>This week’s incentives</h3><span class="sp"></span>${dd}<a class="cc-va" href="#/incentives">View all ${ARR}</a></div>
      ${LB.length ? `<div class="hm-pod">${pod(LB[1], 1)}${pod(LB[0], 0)}${pod(LB[2], 2)}</div>
      <ol class="hm-lbr" start="4">${LB.slice(3, 8).map((x, k) => `<li><a href="${P.L.se(x.s.id, 'incentives')}"><span class="rk">${k + 4}</span>${P.av(x.s.name, x.s.photo, 'sm')}<b class="nm">${esc(x.s.name)}</b>${mv(x, k + 3)}<b class="num pv">${fmtV(x.v)}</b></a></li>`).join('')}</ol>` : '<div class="c5-empty">No results for this week yet.</div>'}
      ${ais}</section>`;
  }

  /* Pulse: Team (today) · Sales (selected period) · Targets (month, cluster target). Same card as the KPI cards on other pages; click for the AI read-out. */

  /* ================= 19 Nov user (round 2): the Command Centre by time of day =================
     A prototype switch shows three states of the same page:
     · Morning (before the stand-up): the stand-up agenda — what the Manager has to cover with the team — plus what is waiting on him.
       No live "today" numbers yet: most SEs haven't started.
     · Midday: today's pulse (team, sales, targets — all for today) on top, then needs-attention cards, this week's focus, campaign progress,
       Act now, SEs today and the leaderboard.
     · End of day: the evening stand-up — how today closed, what the AI found in the team's work, what to raise, what rolls to tomorrow. */
  const STAGES = [['morning', 'Morning', 'Before the stand-up'], ['midday', 'Midday', 'During the day'], ['evening', 'End of day', 'Evening stand-up']];
  const clockStage = () => (D.nowMin < BRIEF_OPEN_TILL ? 'morning' : D.nowMin >= hmin(P.cfg('cc_evening_from')) ? 'evening' : 'midday');
  const stage = () => (STAGES.some((x) => x[0] === P.S.cc.stage) ? P.S.cc.stage : clockStage());
  P.A.ccStage = (d) => { P.S.cc.stage = d.v; };
  P.S.cc.covered = P.S.cc.covered || {};
  P.A.ccCover = (d) => { P.S.cc.covered[d.id] = !P.S.cc.covered[d.id]; };

  /* ---------- Morning: the stand-up agenda. Each item = something the Manager does in the meeting, with who it involves and one action. ---------- */

  /* ---------- End of day: the evening stand-up. How today closed, what the AI found, what to raise, what rolls to tomorrow. ---------- */

  /* ---------- Needs your attention as cards (same data as the Needs attention page) ---------- */

  /* ---------- Campaign progress: its own section ---------- */

  /* ---------- SEs today: progress on today's beat and orders, furthest behind first; fills the card ---------- */


  /* ================= 19 Nov · UX assessment round =================
     1 · One definition per number: Team, SEs today and the stand-ups share teamState(); Sales = plan day target, Targets = catch-up pace.
     2 · Needs your decision (only what the CM must decide) is separate from Act now (SEs to coach) and from sales opportunities.
     3 · Stand-ups are compact checklists, most urgent first, expandable.
     4 · Campaigns are one compact row in every state; incentives lead with who can still qualify today.
     5 · Three separate states everywhere: Discussed (in the meeting) · Sent / Called (action taken) · Resolved (the issue cleared). */
  P.S.cc.sent = P.S.cc.sent || {}; P.S.cc.suX = P.S.cc.suX || {}; P.S.cc.anDone = P.S.cc.anDone || {};
  // Track which Command Centre item an action came from, so the item can show "Sent 09:12" once the message actually goes out
  if (!P.ccTrk && typeof document !== 'undefined') {
    P.ccTrk = 1;
    document.addEventListener('click', (e) => { const t = e.target && e.target.closest ? e.target.closest('[data-act]') : null; if (!t) return;
      const k = t.getAttribute('data-trk'); const a = t.getAttribute('data-act');
      if (k) { if (a === 'call') P.S.cc.sent[k] = { at: P.clock(), how: 'Called' }; else P.S.cc.trk = k; }
      else if (['modal', 'drawer', 'call', 'ccAgOpen'].includes(a)) P.S.cc.trk = null; }, true);
    const _sn = P.sendNudge; P.sendNudge = (o) => { const r = _sn(o); const k = P.S.cc.trk; if (k) { P.S.cc.sent[k] = { at: P.clock(), how: 'Sent', n: ((o && o.ses) || []).length }; P.S.cc.trk = null; } return r; };
  }
  const isDoneV = (v) => v.status === 'done' || v.status === 'inprogress';
  // The one reading of "on schedule" used on this page: share of the visits due by now that are done (on schedule ≥ 80%, slow 50–79%, behind < 50%)
  function teamState(ses) {
    const work = ses.filter((s) => !['leave', 'off'].includes(s.att.status));
    const R = work.map((s) => { const v = (D.beats[s.id] || { visits: [] }).visits; const dueL = v.filter((x) => x.tMin <= D.nowMin); const due = dueL.length, done = dueL.filter(isDoneV).length;
      const nf = s.att.status === 'nci' || s.att.status === 'absent'; const pace = due ? done / due : 1;
      return { s, nf, pace, due, done, od: s.p.today.orders || 0, st: nf ? 'off' : pace >= 0.8 ? 'ok' : pace >= 0.5 ? 'slow' : 'bad' }; });
    const n = { ok: 0, slow: 0, bad: 0, off: 0 }; R.forEach((x) => { n[x.st]++; });
    const due = P.sum(R, (x) => x.due), done = P.sum(R, (x) => x.done);
    return { R, n, work: R.length, due, done, vr: due ? done / due : 1 };
  }
  const tm = (k) => P.S.cc.sent[k];
  const trk = (html, k) => String(html || '').replace(/<(button|a) /, `<$1 data-trk="${k}" `);

  /* ---------- Targets: what today needs (shared by the Targets card and Today's read) ---------- */
  const GAPK = { 'Partnr GMV': 'partnr', 'New customers': 'first', 'Reactivated customers': 'react', Orders: 'repeat', 'Buying customers': 'repeat', 'Retail GMV': 'repeat' };
  function needRows(ses) {
    const b = 1 + ((+P.cfg('tgt_buffer') > 0) ? +P.cfg('tgt_buffer') : 0.15); const left = Math.max(1, D.monthDays - Math.floor(D.elapsedDays)); const dp = Math.max(0.05, D.dayProgress || 0.5);
    const M = [['Retail GMV', (s) => s.target.gmv, (s) => s.p.mtd.gmv, (s) => s.p.today.gmv, 1], ['Partnr GMV', (s) => s.target.partnr, (s) => s.p.mtd.partnr, (s) => s.p.today.partnr, 1], ['Orders', (s) => s.target.orders, (s) => s.p.mtd.orders, (s) => s.p.today.orders], ['Buying customers', (s) => Math.round(((s.p.lm || {}).buyers || s.target.orders * 0.6) * 1.08), (s) => s.p.mtd.buyers || 0, (s) => s.p.today.buyers || 0, 0, 1], ['New customers', (s) => s.target.newc, (s) => s.p.mtd.newc, (s) => s.p.today.newc], ['Reactivated customers', (s) => s.target.react, (s) => s.p.mtd.react, (s) => s.p.today.react]];
    const R = M.map((m) => { const t = P.sum(ses, m[1]) / (m[5] ? 1 : b), mtd = P.sum(ses, m[2]), td = P.sum(ses, m[3]); const n = Math.max(0, t - (mtd - td)) / left; return { m, l: m[0], t, mtd, td, n, r: td / Math.max(1, n), x: td / Math.max(1, n) / dp }; });
    return { R, left, dp, worst: R.slice().sort((x, y) => x.x - y.x)[0] };
  }
  const fmtM = (row, v) => (row.m[4] ? P.inr(v) : P.num(Math.round(v)));

  /* ---------- Pulse: Team · Sales · Targets, each with one stated definition ---------- */

  /* ---------- Today's read: the one conclusion from the pulse, tied to this week's focus ---------- */
  P.A.ccFocusAdd = (d) => { P.A.ccAgOpen({}); P.A.ccAgAdd({ k: d.k }); };
  function todayRead(ses, sg) {
    const N = needRows(ses); const w = N.worst; const G0 = N.R[0]; const k = GAPK[w.l]; P.S.cc.gapK = k;
    const a = agNorm(); const inF = a && (a.items || []).some((x) => x.kind === k); const pub = inF && a.published && !a.dirty;
    const inScope = new Set(ses.map((s) => s.id)); const rec = pub ? (a.ses || []).filter((id) => inScope.has(id)) : []; const ack = rec.filter((id) => a.acks.includes(id)).length;
    const ev = sg === 'evening';
    const msg = ev ? `Today closed with ${B(esc(w.l))} furthest behind: ${B(fmtM(w, w.td))} of the ${fmtM(w, w.n)} it needed (${P.pct(w.r)}). Retail GMV reached ${P.pct(G0.r)} of today’s need.`
      : `Biggest gap today: ${B(esc(w.l))} is at ${B(P.pct(w.r))} of what today needs (${fmtM(w, w.td)} of ${fmtM(w, w.n)}) with ${P.pct(N.dp)} of the day gone. Retail GMV is at ${P.pct(G0.r)}.`;
    const act = pub ? `<span class="c6-rd-s">${ic('check', 12)}Already in this week’s focus · ${P.num(ack)}/${P.num(rec.length)} read</span><button type="button" class="btn xs" data-trk="read-${k}" data-act="modal" data-n="nudge" data-ses="${esc(rec.join(','))}" data-text="${esc(`Reminder: ${w.l} is our biggest gap today. Push it on every remaining visit.`)}">${P.ic('send')}Remind team</button>`
      : inF ? `<span class="c6-rd-s">In this week’s focus · not sent yet</span><button type="button" class="btn xs" data-act="ccAgPublish">${P.ic('send')}Send focus</button>`
      : `<button type="button" class="btn xs" data-act="ccFocusAdd" data-k="${k}">${P.ic('plus')}Add to ${ev ? 'tomorrow’s' : 'this week’s'} focus</button>`;
    return `<div class="c6-rd">${ic('sparkle', 15)}<span class="t">${msg}</span><span class="a">${act}</span></div>`;
  }

  /* ---------- Morning and evening stand-ups: one compact checklist, most urgent first ---------- */
  const TONE_RK = { neg: 0, warn: 1, info: 2, none: 3, '': 3, pos: 4 };
  P.A.ccSuX = (d) => { P.S.cc.suX[d.id] = !P.S.cc.suX[d.id]; };
  // Evening: each point says what happens next, and shows when it has happened
  P.drawers.ccCarry = () => { const ses = P.ses();
    const by = ses.map((s) => { const v = (D.beats[s.id] || { visits: [] }).visits; const m = v.filter((x) => x.prio === 'High' && x.tMin <= D.nowMin && !isDoneV(x)).length; return { s, m, base: v.length }; }).filter((x) => x.m).sort((p2, q) => q.m - p2.m);
    const tot = P.sum(by, (x) => x.m); const cap = +P.cfg('cc_visit_cap') || 18; const over = by.filter((x) => x.base + x.m > cap);
    return { title: 'Move missed high-priority visits to tomorrow', sub: `${P.num(tot)} visits across ${P.num(by.length)} SEs · they go to the top of tomorrow’s beat`,
      body: `<div class="c6-cp"><div class="c6-cps"><span><b class="num">${P.num(tot)}</b> visits move</span><span><b class="num">+${(tot / Math.max(1, by.length)).toFixed(1)}</b> per SE on average</span><span class="${over.length ? 'neg' : ''}"><b class="num">${P.num(over.length)}</b> SEs go over ${P.num(cap)} visits</span></div>
        <div class="list">${by.map((x) => `<div class="li">${P.who(x.s)}<span class="sp"></span><span class="small">${P.num(x.base)} planned <b>+${P.num(x.m)}</b> = <b class="${x.base + x.m > cap ? 'neg' : ''}">${P.num(x.base + x.m)}</b></span></div>`).join('')}</div>
        <p class="muted small">Only missed <b>high-priority</b> visits move. Other unvisited stops are re-planned by the AI overnight as usual.</p></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="drawer">Cancel</button><button class="btn primary" data-act="ccCarryGo" data-n="${tot}">${P.ic('route')}Move ${P.num(tot)} to tomorrow</button>` }; };
  P.A.ccCarryGo = (d) => { P.S.cc.sent['su-ev-miss'] = { at: P.clock(), how: 'Moved to tomorrow', n: 0 }; P.S.drawer = null; P.log(`Moved ${d.n} missed high-priority visits to tomorrow`); P.toast(`${d.n} high-priority visits added to tomorrow’s beats`); };
  function eveningPoints(ses) {
    const g = P.tot(ses, 'gmv', 'today'), gt = P.tot(ses, 'tgt', 'today'); const E = P.eveningSummary ? P.eveningSummary(ses) : { noEod: [] };
    const work = ses.filter((s) => !['leave', 'off'].includes(s.att.status));
    const zero = work.filter((s) => (s.p.today.visitsC || 0) >= 3 && !(s.p.today.orders || 0));
    const best = work.map((s) => ({ s, r: (s.p.today.gmv || 0) / Math.max(1, s.p.today.tgt || 0) })).filter((x) => x.s.p.today.tgt > 0).sort((p2, q) => q.r - p2.r).slice(0, 2);
    const prMiss = ses.flatMap((s) => (D.beats[s.id] || { visits: [] }).visits.filter((v) => v.prio === 'High' && v.tMin <= D.nowMin && !isDoneV(v)).map((v) => ({ s, v })));
    const sh = g ? P.tot(ses, 'partnr', 'today') / g : 0; const shT = gt ? P.tot(ses, 'ptgt', 'today') / gt : 0;
    const a = agNorm(); const pF = a && (a.items || []).some((x) => x.kind === 'partnr');
    const F = [];
    if (zero.length) F.push({ id: 'ev-zero', tone: 'neg', h: `${P.num(zero.length)} SEs visited but got no order`, s: `Ask what customers said and which offer they pitched · ${esc(zero.map((s) => s.name.split(' ')[0]).join(', '))}`, who: zero, after: 'waiting for replies',
      btn: `<button type="button" class="btn xs" data-act="modal" data-n="nudge" data-ses="${zero.map((s) => s.id).join(',')}" data-text="${esc('You visited today but no order came in. Reply with what the customers said so we can plan tomorrow.')}">${P.ic('send')}Ask for reasons</button>` });
    if (prMiss.length) { const by = P.uniq(prMiss.map((x) => x.s)); F.push({ id: 'ev-miss', tone: 'warn', h: `${P.num(prMiss.length)} high-priority visits missed`, s: `${P.num(by.length)} SEs · preview the extra load before moving them to tomorrow`, who: by,
      btn: tm('su-ev-miss') ? '' : `<button type="button" class="btn xs" data-act="drawer" data-n="ccCarry">${P.ic('route')}Move ${P.num(prMiss.length)} to tomorrow</button>` }); }
    if (shT && sh < shT - 0.01) F.push({ id: 'ev-partnr', tone: 'warn', h: `Partnr was ${P.pct(sh, 1)} of today’s sales`, s: `Target mix is ${P.pct(shT, 0)} · make Partnr a named push for tomorrow`,
      btn: pF ? `<button type="button" class="btn xs" data-act="modal" data-n="nudge" data-ses="${ses.map((s) => s.id).join(',')}" data-text="${esc('Tomorrow: pitch Partnr at every engine-oil shop before anything else.')}">${P.ic('send')}Remind the Partnr push</button>` : `<button type="button" class="btn xs" data-act="ccFocusAdd" data-k="partnr">${P.ic('plus')}Add Partnr to focus</button>` });
    if (E.noEod.length) F.push({ id: 'ev-eod', tone: 'info', h: `${P.num(E.noEod.length)} EOD reports not sent yet`, s: `Due by ${esc(P.cfg('cc_eod_at'))} · reports submitted after a reminder clear from this list`, who: E.noEod, after: `${P.num(E.noEod.length)} still not submitted`,
      btn: `<button type="button" class="btn xs" data-act="modal" data-n="nudge" data-ses="${E.noEod.map((s) => s.id).join(',')}" data-text="${esc('Please send your EOD report before you sign off.')}">${P.ic('send')}Remind</button>` });
    if (best.length) F.push({ id: 'ev-best', tone: 'pos', h: 'Call out today’s best', s: `${best.map((x) => `${esc(x.s.name.split(' ')[0])} ${P.pct(x.r)} of plan day target`).join(' · ')} · ask them what worked`, who: best.map((x) => x.s),
      btn: `<button type="button" class="btn xs" data-act="modal" data-n="nudge" data-ses="${best.map((x) => x.s.id).join(',')}" data-text="${esc('Brilliant day — you beat your day target. Share what worked at tomorrow’s stand-up!')}">${P.ic('send')}Send shout-out</button>` });
    return { F: F.sort((p2, q) => TONE_RK[p2.tone] - TONE_RK[q.tone]), zero, prMiss, E, g, gt };
  }
  // Tomorrow: what carries forward, each with its state
  P.A.ccTmrw = () => { P.S.cc.sent.tmrw = { at: P.clock(), how: 'Added to tomorrow’s stand-up' }; P.toast('Carry-forward added to tomorrow’s stand-up'); };
  function tomorrow(ses, dec) {
    const { zero, prMiss, E } = eveningPoints(ses); const kl = keyLapsing(ses); const a = agNorm(); const f0 = ((a && a.items) || [])[0]; const mv = tm('su-ev-miss');
    const rows = [
      prMiss.length ? [mv ? 'pos' : 'warn', `${P.num(prMiss.length)} high-priority visits to make up`, mv ? `Moved ${esc(mv.at)} · top of tomorrow’s beats` : 'Not moved yet', mv ? '' : '<button type="button" class="linkbtn" data-act="drawer" data-n="ccCarry">Preview and move</button>'] : null,
      zero.length ? ['warn', `Talk to ${P.num(zero.length)} SEs with no orders today`, esc(zero.slice(0, 3).map((s) => s.name.split(' ')[0]).join(', ')) + (zero.length > 3 ? ` +${zero.length - 3}` : ''), ''] : null,
      kl.length ? ['warn', `Cover ${P.num(kl.length)} key customers past reorder`, `${P.inr(P.sum(kl, (m) => m.aov || 0))} of usual orders`, `<a class="linkbtn" href="${withGeo('#/mechanics?tab=all&opp=reorder')}">Add to beats</a>`] : null,
      dec.n ? [dec.od ? 'neg' : 'info', `${P.num(dec.n)} decisions still open`, dec.od ? `${P.num(dec.od)} past due` : 'none past due', `<a class="linkbtn" href="${wl({ resp: 'mine' })}">Review</a>`] : null,
      E.noEod.length ? ['info', `${P.num(E.noEod.length)} EOD reports outstanding`, `Due by ${esc(P.cfg('cc_eod_at'))}`, ''] : null,
      f0 ? ['', 'This week’s focus continues', esc(f0.t), ''] : null,
    ].filter(Boolean);
    const done = tm('tmrw');
    return card(4, 'c6-tm', `${head('Tomorrow', 'What carries forward from today')}
      <ul class="c6-tml">${rows.map(([t, h, s, a2]) => `<li class="t-${t || 'none'}"><span class="dot"></span><div><b>${h}</b><span>${s}</span></div>${a2}</li>`).join('')}</ul>
      ${done ? `<div class="c6-st ok">${ic('check', 12)}${done.how} ${esc(done.at)}</div>` : `<button type="button" class="c5-cta" data-act="ccTmrw">${P.ic('plus')}Add to tomorrow’s stand-up</button>`}`);
  }

  /* ---------- Morning: team readiness ---------- */
  function readiness(ses) {
    const c = (k) => ses.filter((s) => s.att.status === k).length; const work = ses.filter((s) => !['leave', 'off'].includes(s.att.status));
    const inN = c('in') + c('late'), nci = c('nci') + c('absent'), away = c('leave') + c('off');
    const pub = work.filter((s) => (D.beats[s.id] || {}).status === 'published').length; const vis = work.flatMap((s) => (D.beats[s.id] || { visits: [] }).visits); const hp = vis.filter((v) => v.prio === 'High').length;
    const nj = ses.filter((s) => s.band === 'new').length;
    const R = [['Checked in', `${P.num(inN)}<small>/${P.num(work.length)}</small>`, inN / Math.max(1, work.length), c('late') ? `${P.num(c('late'))} late` : ''], ['Beat plans published', `${P.num(pub)}<small>/${P.num(work.length)}</small>`, pub / Math.max(1, work.length), work.length - pub ? `${P.num(work.length - pub)} missing` : '']];
    return card(4, 'c6-rdy', `${head('Team readiness', 'Who is set up for today', va(withGeo('#/beat'), 'Beat Plans'))}
      ${R.map(([l, v, p, n]) => `<div class="c6-rdr"><div class="h"><span>${l}</span><b class="num">${v}</b></div>${simpleBar({ v: p, exp: 1 })}${n ? `<span class="n neg">${n}</span>` : ''}</div>`).join('')}
      <ul class="c6-rdk"><li><span>Not checked in yet</span><b class="num ${nci ? 'neg' : ''}">${P.num(nci)}</b></li><li><span>On leave or weekly off</span><b class="num">${P.num(away)}</b></li><li><span>New SEs (first weeks)</span><b class="num">${P.num(nj)}</b></li><li><span>Visits planned · high-priority</span><b class="num">${P.num(vis.length)} · ${P.num(hp)}</b></li></ul>`);
  }

  /* ---------- Needs your decision: only what the CM has to decide; SE coaching sits in Act now, sales recovery below ---------- */
  const COACH = new Set(['nci', 'late', 'idle', 'idle4', 'behind', 'behind15', 'behindgrp', 'missed', 'tcall', 'twa', 'tgrp', 'lowvisits', 'short', 'gps', 'noack']);
  const OPP = new Set(['cancel', 'cancels', 'lapse', 'hvrisk']);
  function decisions(na, sg, span) {
    const mine = na.filter(P.NA.isMine); const dec = mine.filter((i) => !COACH.has(i.k) && !OPP.has(i.k)); const coach = mine.filter((i) => COACH.has(i.k)).length;
    const lv = (gr) => (gr.list.some((i) => i.pri === 'critical') ? 0 : gr.list.some((i) => i.overdue) ? 1 : gr.list.some((i) => i.pri === 'high') ? 2 : 3);
    const G = P.NA.groups(dec).sort((x, y) => lv(x) - lv(y) || y.n - x.n); const crit = dec.filter((i) => i.pri === 'critical').length; const od = dec.filter((i) => i.overdue).length;
    const shown = G.slice(0, 5); const rest = G.slice(5);
    const rowH = (gr) => { const f = gr.first; const pts = String(f.title).split(' · '); const who = gr.k === 'issue' && pts[1] ? pts[1] : pts[0]; const cr = gr.list.filter((i) => i.pri === 'critical').length, o = gr.list.filter((i) => i.overdue).length; const L = lv(gr);
      return `<a class="c6-dr lv-${L}" href="${P.NA.href({ kind: gr.k, resp: 'mine' })}"><span class="n num">${P.num(gr.n)}</span><span class="m"><b>${esc(gr.n === 1 ? gr.meta.l : (gr.meta.many || gr.meta.l).replace(/^./, (c) => c.toUpperCase()))}</b><em>${esc(who)}${gr.n > 1 ? ` +${P.num(gr.n - 1)} more` : ''}</em></span><span class="tg">${cr ? `${P.num(cr)} critical` : o ? `${P.num(o)} past due` : esc(f.due || '')}</span><span class="go">Review ${ARR}</span></a>`; };
    const kl = keyLapsing(P.ses()); const oppG = P.NA.groups(mine.filter((i) => OPP.has(i.k)));
    const opps = [kl.length ? { n: kl.length, l: 'Key customers past their reorder', s: `${P.inr(P.sum(kl, (m) => m.aov || 0))} of usual orders · top 20% by GMV`, href: withGeo('#/mechanics?tab=all&opp=reorder') } : null]
      .concat(oppG.map((gr) => ({ n: gr.n, l: gr.n === 1 ? gr.meta.l : (gr.meta.many || gr.meta.l).replace(/^./, (c) => c.toUpperCase()), s: String(gr.first.title).split(' · ')[0], href: P.NA.href({ kind: gr.k, resp: 'mine' }) }))).filter(Boolean).slice(0, 3);
    const ttl = sg === 'evening' ? 'Still open for your decision' : 'Needs your decision';
    return { n: dec.length, od, html: card(span || 8, 'c6-dec', `${head(`<span class="c5-alert">${ic('alert', 14)}</span>${ttl}<span class="c5-nacount">${P.num(dec.length)}</span>${crit ? `<span class="c5-nacrit">${P.num(crit)} critical</span>` : ''}`, `Approvals, escalations and blockers only you can clear · critical and past due first`, vaLink(wl({ resp: 'mine' }), 'View all: Needs attention'))}
      <div class="c6-drl">${shown.map(rowH).join('') || '<div class="c5-empty">Nothing waiting on your decision.</div>'}${rest.length ? `<a class="c6-drm" href="${wl({ resp: 'mine' })}">+${P.num(P.sum(rest, (g2) => g2.n))} more in ${P.num(rest.length)} other types ${ARR}</a>` : ''}</div>
      ${opps.length ? `<div class="c6-op"><div class="c6-oph">Sales opportunities <span>to recover, not to decide</span></div><div class="c6-opl">${opps.map((o) => `<a href="${o.href}"><b class="num">${P.num(o.n)}</b><span><b>${esc(o.l)}</b><em>${esc(o.s)}</em></span>${ARR}</a>`).join('')}</div></div>` : ''}
      ${coach ? `<div class="c6-dn">${ic('info', 12)}${P.num(coach)} SE attendance and pace alerts are handled in <a href="#cc-actnow" data-act="ccJump" data-k="cc-actnow">Act now</a>, not here.</div>` : ''}`) };
  }
  P.A.ccJump = (d) => { try { const el = document.getElementById(d.k); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* headless */ } return false; };

  /* ---------- Act now: SE + one problem + one fact + one action; contacting is not resolving ---------- */
  P.A.ccAnRes = (d) => { P.S.cc.anDone[d.id] = 1; P.log('Act now: marked resolved for ' + ((D.seById[d.id] || {}).name || d.id)); P.toast('Marked resolved'); };
  P.A.ccAnReopen = (d) => { delete P.S.cc.anDone[d.id]; };

  /* ---------- SEs today: one compact summary (same definition as the Team card) ---------- */

  /* ---------- Incentives: who can still qualify today leads; the leaderboard shrinks to a strip ---------- */

  /* ---------- Campaigns: one compact row in every state, paced against time ---------- */

  P.css(`
  .c6-of{font-size:.55em;font-weight:500;color:#8a93a8;margin-left:2px}
  .c6-st{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:600;color:#2450a3;background:#eef3fd;border-radius:999px;padding:2px 8px;width:max-content;max-width:100%}.c6-st.ok{color:#0b7a47;background:#e5f5ec}
  .c6-rd{grid-column:1/-1;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 14px;border-radius:12px;background:linear-gradient(135deg,#f6f3ff,#f3f7ff);border:1px solid #e3dcf8;font-size:13px;color:#2b3550}.c6-rd>svg{color:#7c4ddb;flex:none}.c6-rd .t{flex:1;min-width:240px}.c6-rd .a{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.c6-rd-s{font-size:12px;color:#5b6478;display:inline-flex;align-items:center;gap:4px}
  .c6-su{border-radius:16px!important;padding:16px 18px!important;border:1.5px solid transparent!important;background:linear-gradient(135deg,#f8f6ff,#f5f8ff 60%,#fffaf2) padding-box,linear-gradient(110deg,#d9cdf7,#f3dfb0) border-box!important;display:flex;flex-direction:column;gap:10px}
  .c6-su-h{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.c6-su-h h3{margin:0;display:flex;align-items:center;gap:8px;font-size:16px;font-weight:600;color:#14224a}.c6-su-h h3 svg{color:#7c4ddb}.c6-su-h p{margin:3px 0 0;font-size:12.5px;color:#6d7794}.c6-su-h .sp{flex:1}
  .c6-y{display:flex;align-items:center;gap:6px 14px;flex-wrap:wrap;font-size:12.5px;color:#5b6478}.c6-y .l{font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#8a7fc0}.c6-y b{color:#14224a}.c6-y .pos b{color:#0b7a47}.c6-y .neg b{color:#c0322a}
  .c6-lgd{margin-left:auto;font-size:11.5px;color:#8a93a8;border-bottom:1px dotted #b8bfd0;cursor:help}
  .c6-su-l{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
  .c6-su-r{display:grid;grid-template-columns:10px minmax(0,1fr) auto;gap:4px 12px;align-items:center;background:#fff;border:1px solid #ebe7fa;border-radius:10px;padding:9px 12px}
  .c6-su-r .dot{width:8px;height:8px;border-radius:50%;background:#c9c1ec;align-self:start;margin-top:6px}.c6-su-r.t-neg .dot{background:#dc2626}.c6-su-r.t-warn .dot{background:#e2a400}.c6-su-r.t-pos .dot{background:#16a34a}.c6-su-r.t-info .dot{background:#2f6fe0}
  .c6-su-r.t-neg{border-color:#f6d3cf}
  .c6-su-r .tx{display:flex;flex-direction:column;gap:2px;min-width:0}.c6-su-r .tx b{font-size:13.5px;font-weight:600;color:#14224a}.c6-su-r .tx>span:not(.c6-st){font-size:12.5px;color:#5b6478;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.c6-su-r .tx .c6-st{margin-top:3px}
  .c6-su-r .ac{display:flex;align-items:center;gap:10px;justify-content:flex-end;flex-wrap:wrap}
  .c6-ck{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:#5b6478;cursor:pointer;white-space:nowrap}.c6-ck input{accent-color:#5b43c8;margin:0}
  .c6-x{border:0;background:transparent;color:#8a93a8;cursor:pointer;padding:2px;border-radius:6px;display:grid;place-items:center}.c6-x:hover{background:#f1edfd;color:#5b43c8}.c6-x svg{width:15px;height:15px}
  .c6-su-r .mo{grid-column:2/-1;display:flex;flex-direction:column;gap:6px;font-size:12.5px;color:#5b6478;padding-top:4px;border-top:1px dashed #ebe7fa;margin-top:4px}
  .c6-su-r .who{display:flex;align-items:center}.c6-su-r .who img{width:22px;height:22px;border-radius:50%;border:2px solid #fff;margin-left:-6px}.c6-su-r .who>:first-child{margin-left:0}.c6-su-r .who em{font-style:normal;font-size:11.5px;margin-left:6px;color:#6d7794}
  .c6-su-r.dn{opacity:.62}.c6-su-r.dn .tx b{text-decoration:line-through}
  @media (max-width:640px){.c6-su-r{grid-template-columns:10px minmax(0,1fr)}.c6-su-r .ac{grid-column:2;justify-content:flex-start}.c6-lgd{margin-left:0}}
  .c6-tm .c6-tml{list-style:none;margin:0 0 12px;padding:0;display:flex;flex-direction:column}.c6-tml li{display:grid;grid-template-columns:10px minmax(0,1fr) auto;gap:10px;align-items:start;padding:9px 0;border-bottom:1px solid #f0f2f6}.c6-tml li:last-child{border-bottom:0}
  .c6-tml .dot{width:8px;height:8px;border-radius:50%;background:#c9d2e4;margin-top:6px}.c6-tml .t-neg .dot{background:#dc2626}.c6-tml .t-warn .dot{background:#e2a400}.c6-tml .t-pos .dot{background:#16a34a}.c6-tml .t-info .dot{background:#2f6fe0}
  .c6-tml li>div{display:flex;flex-direction:column;gap:2px;min-width:0}.c6-tml b{font-size:13px;color:#14224a;font-weight:600}.c6-tml span{font-size:12px;color:#6d7794}.c6-tml .linkbtn,.c6-tml a{font-size:12px;white-space:nowrap}
  .c6-rdy .c6-rdr{display:flex;flex-direction:column;gap:6px;margin-bottom:12px}.c6-rdr .h{display:flex;justify-content:space-between;align-items:baseline;font-size:13px;color:#3b4560}.c6-rdr .h b{font-size:18px;color:#14224a}.c6-rdr .h small{font-size:12px;color:#8a93a8;font-weight:500}.c6-rdr .n{font-size:12px;font-weight:600}
  .c6-rdk{list-style:none;margin:4px 0 0;padding:0}.c6-rdk li{display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-top:1px solid #f0f2f6;font-size:12.5px;color:#5b6478}.c6-rdk b{color:#14224a}
  .c6-drl{display:flex;flex-direction:column;gap:6px}
  .c6-dr{display:grid;grid-template-columns:40px minmax(0,1fr) auto auto;gap:12px;align-items:center;padding:9px 12px;border:1px solid #e8ebf1;border-left:3px solid #c9d2e4;border-radius:10px;text-decoration:none;color:inherit;background:#fff}
  .c6-dr.lv-0{border-left-color:#dc2626;background:#fffafa}.c6-dr.lv-1{border-left-color:#e8833a}.c6-dr.lv-2{border-left-color:#e2a400}
  .c6-dr .n{font:600 18px Geist,Inter,system-ui,sans-serif;color:#14224a;text-align:center}.c6-dr .m{display:flex;flex-direction:column;min-width:0}.c6-dr .m b{font-size:13px;color:#14224a}.c6-dr .m em{font-style:normal;font-size:12px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .c6-dr .tg{font-size:11.5px;font-weight:600;color:#6d7794;white-space:nowrap}.c6-dr.lv-0 .tg{color:#c0322a}.c6-dr.lv-1 .tg{color:#b45309}.c6-dr .go{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:600;color:#163a7f;white-space:nowrap}.c6-dr:hover{box-shadow:0 4px 14px -8px rgba(20,34,74,.25)}
  @media (max-width:640px){.c6-dr{grid-template-columns:34px minmax(0,1fr)}.c6-dr .tg,.c6-dr .go{grid-column:2}}
  .c6-drm{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;font-weight:600;color:#163a7f;text-decoration:none;padding:4px 2px}
  .c6-op{margin-top:14px;padding-top:12px;border-top:1px solid #eef0f5}.c6-oph{font-size:12.5px;font-weight:600;color:#14224a;margin-bottom:8px}.c6-oph span{font-weight:500;color:#8a93a8;margin-left:6px}
  .c6-opl{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px}.c6-opl a{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 12px;border-radius:10px;background:#f7f9fc;text-decoration:none;color:inherit}.c6-opl a>b{font-size:16px;color:#14224a}.c6-opl a>span{display:flex;flex-direction:column;min-width:0}.c6-opl a>span>b{font-size:12.5px;color:#14224a}.c6-opl em{font-style:normal;font-size:11.5px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.c6-opl a:hover{background:#eef2f9}
  .c6-dn{margin-top:12px;font-size:12px;color:#6d7794;display:flex;align-items:center;gap:6px}.c6-dn a{color:#163a7f;font-weight:600}
  .c6-ang{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}@media (max-width:1100px){.c6-ang{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (max-width:640px){.c6-ang{grid-template-columns:1fr}}
  .c6-an{border:1px solid #e8ebf1;border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:6px;background:#fff;border-top:3px solid #c9d2e4}.c6-an.k-field{border-top-color:#dc2626}.c6-an.k-cust{border-top-color:#e2a400}.c6-an.k-sales{border-top-color:#2f6fe0}.c6-an.ct{background:#fafbfd}
  .c6-an .h{display:flex;align-items:center;gap:10px}.c6-an .m{display:flex;flex-direction:column;min-width:0;text-decoration:none;color:inherit}.c6-an .m b{font-size:13.5px;color:#14224a}.c6-an .m span{font-size:12px;color:#6d7794}
  .c6-an .pb{font-size:13px;color:#14224a;margin-top:4px;display:flex;align-items:center;gap:6px}.c6-an .pb em{font-style:normal;font-size:11px;font-weight:600;color:#6d7794;background:#f1f3f7;border-radius:999px;padding:1px 7px;cursor:help}.c6-an .why{margin:0;font-size:12.5px;color:#5b6478}
  .c6-an .ft{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:auto;padding-top:4px}
  .c6-def{font-size:12px;color:#6d7794;margin:8px 0 4px}
  .c6-lead{display:flex;flex-direction:column;gap:6px}.c6-lead a{display:flex;align-items:center;gap:10px;text-decoration:none;color:inherit;padding:4px 0}.c6-lead span{display:flex;flex-direction:column}.c6-lead b{font-size:13px;color:#14224a}.c6-lead em{font-style:normal;font-size:12px;color:#6d7794}
  .c6-ses .c5-sth span{font-weight:500;color:#8a93a8;margin-left:6px}
  .c6-ph{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 14px;border-radius:12px;background:#f2f8f4;margin-bottom:8px}.c6-ph>b{font:600 28px Geist,Inter,system-ui,sans-serif;color:#0b7a47}.c6-ph span{flex:1;min-width:180px;font-size:13px;color:#2b3550;font-weight:500}
  .c6-pl{display:flex;flex-direction:column;gap:6px;margin-top:8px}.c6-pl .r{display:grid;grid-template-columns:auto minmax(0,1fr) 90px auto;gap:10px;align-items:center}.c6-pl a{display:flex;flex-direction:column;min-width:0;text-decoration:none;color:inherit}.c6-pl a b{font-size:13px;color:#14224a}.c6-pl a em{font-style:normal;font-size:12px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .c6-lbs{display:flex;align-items:center;gap:6px 14px;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px solid #eef0f5;font-size:12.5px}.c6-lbs .l{font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#8a93a8}.c6-lbs a:not(.cc-va){display:inline-flex;align-items:center;gap:6px;text-decoration:none;color:#3b4560}.c6-lbs a em{font-style:normal;font-weight:700;color:#b08a10}.c6-lbs a img{width:20px;height:20px;border-radius:50%}.c6-lbs .cc-va{margin-left:auto}
  .c6-cmr{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}@media (max-width:1100px){.c6-cmr{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (max-width:640px){.c6-cmr{grid-template-columns:1fr}}
  .c6-cmr a{display:flex;flex-direction:column;gap:8px;padding:10px 12px;border:1px solid #e8ebf1;border-radius:12px;text-decoration:none;color:inherit;background:#fff}.c6-cmr .h{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}.c6-cmr .h b{font-size:13px;color:#14224a}.c6-cmr .f{font-size:12px;color:#6d7794}.c6-cmr .f b{color:#14224a}.c6-cmr .f b.neg{color:#c0322a}
  .c6-mk{font-size:10px;color:#14224a}
  .c5-ag-tag.c6-gap{background:#fde4e1!important;color:#c0322a!important}
  .c6-cp .c6-cps{display:flex;gap:8px 16px;flex-wrap:wrap;padding:10px 12px;border-radius:10px;background:#f7f9fc;margin-bottom:12px;font-size:12.5px;color:#5b6478}.c6-cps b{color:#14224a;font-size:15px}.c6-cps .neg b{color:#c0322a}
  `);


  /* ================= 19 Nov user: two bands at the top — Business (all six targets) and Team (field execution), kept apart =================
     Same six targets, order and cluster basis as Targets & Allocation. Status = projected month finish: 100%+ On pace · 85–99% Slightly behind · under 85% Behind. */
  P.css(`
  .c6-band{display:flex;flex-direction:column;gap:10px}
  .c6-bh{display:flex;align-items:baseline;gap:6px 12px;flex-wrap:wrap}.c6-bh h3{margin:0;display:inline-flex;align-items:center;gap:7px;font-size:15px;font-weight:600;color:#14224a}.c6-bh h3 svg{color:#2450a3}.c6-band-t .c6-bh h3 svg{color:#0b7a47}.c6-bh>span{font-size:12.5px;color:#6d7794}.c6-bh .sp{flex:1}
  .c6-kpis{display:grid;gap:12px}.c6-kpis.n6{grid-template-columns:repeat(3,minmax(0,1fr))}.c6-kpis.n5{grid-template-columns:repeat(5,minmax(0,1fr))}
  @media (max-width:1280px){.c6-kpis.n6{grid-template-columns:repeat(3,minmax(0,1fr))}.c6-kpis.n5{grid-template-columns:repeat(3,minmax(0,1fr))}}
  @media (max-width:640px){.c6-kpis.n6,.c6-kpis.n5{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .c6-kpis .c6-bt{min-width:0;padding:14px 14px 12px!important}.c6-kpis .c6-bt .c5-hero{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 6px}.c6-kpis .c6-bt .c5-hero>b{font-size:22px}
  .c6-kpis .c6-bt .c5-pkc{font-size:12px;font-weight:500;color:#7a8296}.c6-kpis .c6-bt .c5-pace{display:flex;flex-direction:column;gap:2px;font-size:12px}.c6-kpis .c6-bt .c5-pace span{white-space:normal}.c6-kpis .c6-bt .c5-pace b.neg{color:#c0322a}.c6-kpis .c6-bt .c5-pace b.warn{color:#b45309!important}.c6-kpis .c6-bt .c5-pace b.pos{color:#0b7a47}
  .c6-kpis .c6-bt .c5-hero span.neg{color:#c0322a}.c6-kpis .c6-bt .c5-hero span.warn{color:#b45309}
  `);

  P.css(`
  .hm .hm-empty{font-size:12.5px;color:#6d7794;padding:6px 0;display:flex;align-items:center;gap:6px;list-style:none}
  .hm-ch2{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.hm-ch2 h3{margin:0;font-size:15px;font-weight:600;color:#14224a}.hm-ch2 .sub{font-size:12px;color:#6d7794}
  .hm-pod{display:grid;grid-template-columns:1fr 1.1fr 1fr;align-items:end;gap:10px;padding-top:6px}
  .hm-pod .pd{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;text-decoration:none;color:inherit;text-align:center}
  .hm-pod .ph{position:relative;margin-bottom:4px}.hm-pod .ph img{width:48px;height:48px;border-radius:50%;border:3px solid #d5dae4;box-sizing:border-box}.hm-pod .p1 .ph img{width:62px;height:62px;border-color:#f5c542}.hm-pod .p3 .ph img{border-color:#e7b48a}
  .hm-pod .ph em{position:absolute;right:-4px;bottom:-4px;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:11px;font-weight:700;background:#d5dae4;color:#3b4560;border:2px solid #fff}.hm-pod .p1 .ph em{background:#f5c542;color:#5c4100}.hm-pod .p3 .ph em{background:#e7b48a;color:#5c3214}
  .hm-pod .cr{color:#e2a400;margin-bottom:-2px}
  .hm-pod .nm{font-size:13px;font-weight:600;color:#14224a}.hm-pod .am{font-size:17px;font-weight:700;color:#14224a}.hm-pod .p1 .am{font-size:20px}.hm-pod .cr2{font-size:11px;color:#6d7794}
  .hm-pod .mv{position:absolute;top:0;right:8px}
  .hm-pod .bs{display:block;width:100%;margin-top:8px;border-radius:10px 10px 0 0;background:linear-gradient(180deg,#eef1f7,#f8f9fb)}.hm-pod .p1 .bs{height:46px;background:linear-gradient(180deg,#fdf0c8,#fffaf0)}.hm-pod .p2 .bs{height:30px}.hm-pod .p3 .bs{height:18px;background:linear-gradient(180deg,#f8e3d3,#fdf7f2)}
  .hm-pod .pd:hover .nm{text-decoration:underline}
  .hm-lbr{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;border-top:1px solid #eef0f4}
  .hm-lbr a{display:grid;grid-template-columns:22px 28px minmax(0,1fr) 36px 84px;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #f1f2f6;text-decoration:none;color:inherit}.hm-lbr li:last-child a{border-bottom:0}
  .hm-lbr .rk{font-size:12.5px;font-weight:700;color:#8a93a8;text-align:center}.hm-lbr img.av{width:28px;height:28px;border-radius:50%}.hm-lbr .nm{font-size:13px;font-weight:600;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hm-lbr a:hover .nm{text-decoration:underline}
  .hm-lbr .br{display:block;height:6px;border-radius:99px;background:#f1f2f6;overflow:hidden}.hm-lbr .br>span{display:flex;gap:2px;height:100%}.hm-lbr .br i{display:block;height:100%}.hm-lbr .pv{text-align:right;font-size:13px;font-weight:600;color:#14224a}
  .hm-lbk{display:flex;align-items:center;gap:14px;font-size:11.5px;color:#6d7794}.hm-lbk span{display:inline-flex;align-items:center;gap:5px}.hm-lbk i{width:8px;height:8px;border-radius:2px}
  .hm-ais{display:flex;align-items:flex-start;gap:10px;margin-top:auto;padding:10px 12px;border-radius:10px;border:1px solid #ebe3fb;background:var(--ai-fill,#f7f3ff)}.hm-ais>svg{color:#7c4ddb;margin-top:2px;flex:none}.hm-ais>div{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}.hm-ais>div>b{font-size:13px;font-weight:500;color:#14224a}.hm-ais>div>b b{font-weight:600}.hm-ais>div>span{font-size:12px;line-height:1.45;color:#5b6478}.hm-ais .btn{flex:none;display:inline-flex;align-items:center;gap:4px}
  .hm-ci>section{display:flex;flex-direction:column}.hm-ci .c5-cps{flex:none!important;display:flex!important;flex-direction:column;justify-content:flex-start!important;gap:10px!important}.hm-ci .c5-cps>*{flex:none!important}.hm-ci .hm-ais{margin-top:auto}.hm-ci .c5-cps,.hm-ci .hm-lbr{margin-bottom:14px}
  .hm-lb{padding:18px 20px!important;display:flex;flex-direction:column;gap:10px}
  .hm-lbk{display:flex;gap:14px;font-size:11.5px;color:#5b6478}.hm-lbk span{display:inline-flex;align-items:center;gap:5px}.hm-lbk i{width:8px;height:8px;border-radius:2px}
  .hm-lbl{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}.hm-lbl a{display:grid;grid-template-columns:24px 32px minmax(0,1.2fr) minmax(0,1fr) 72px;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid #f1f2f6;text-decoration:none;color:inherit}.hm-lbl li:last-child a{border-bottom:0}.hm-lbl a:hover .nm b{text-decoration:underline}
  .hm-lbl .rk{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:11.5px;font-weight:700;color:#5b6478;background:#f1f2f6}.hm-lbl .rk.r1{background:#f5c542;color:#5c4100}.hm-lbl .rk.r2{background:#d5dae4;color:#3b4560}.hm-lbl .rk.r3{background:#e7b48a;color:#5c3214}
  .hm-lbl img.av{width:32px;height:32px;border-radius:50%}.hm-lbl .nm{display:flex;flex-direction:column;min-width:0}.hm-lbl .nm b{font-size:13px;font-weight:600;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hm-lbl .nm em{font-style:normal;font-size:11.5px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .hm-lbl .br{display:block;height:8px;border-radius:99px;background:#f1f2f6;overflow:hidden}.hm-lbl .br>span{display:flex;gap:2px;height:100%}.hm-lbl .br i{display:block;height:100%}
  .hm-lbl .pv{text-align:right;font-size:13.5px;font-weight:600;color:#14224a}
  .hm-lbn{margin:0;font-size:11.5px;color:#8a93a8;line-height:1.45}

  /* 19 Nov user (round 2) */
  .c5-stg{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 14px;padding:8px 12px;border:1px dashed #c9d2e4;border-radius:12px;background:#f8faff}
  .c5-stg-l{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#6d7794}
  .c5-stg-s{display:inline-flex;padding:3px;border-radius:999px;background:#fff;border:1px solid #e3e7ef}.c5-stg-s button{border:0;background:none;font:500 12.5px Inter,system-ui,sans-serif;color:#4a5470;height:28px;padding:0 14px;border-radius:999px;cursor:pointer}.c5-stg-s button.on{background:#14224a;color:#fff;font-weight:600}
  .c5-stg-n{font-size:12px;color:#8a93a8}
  .c5-su{border-radius:16px!important;padding:18px 20px!important;border:1.5px solid transparent!important;background:var(--ai-fill,linear-gradient(135deg,#f6f3ff,#f3f7ff 60%,#fff8ef)) padding-box,linear-gradient(110deg,#d9cdf7,#f3dfb0) border-box!important;display:flex;flex-direction:column;gap:14px}
  .c5-su-h{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.c5-su-h h3{margin:0;display:flex;align-items:center;gap:8px;font-size:17px;font-weight:600;color:#14224a}.c5-su-h h3 svg{color:#7c4ddb}.c5-su-h p{margin:4px 0 0;font-size:12.5px;color:#6d7794}.c5-su-h .sp{flex:1}
  .c5-su-y{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.c5-su-y .l{font-size:11.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#8a7fb3;margin-right:2px}
  .c5-sh-c{display:inline-flex;align-items:baseline;gap:5px;height:28px;padding:0 10px;border-radius:999px;background:rgba(255,255,255,.85);border:1px solid #e6e1fb;font-size:12px;color:#5b6478;line-height:26px}.c5-sh-c b{font-size:13px;color:#14224a;font-weight:600}.c5-sh-c.pos b{color:#0b7a47}.c5-sh-c.neg b{color:#c0322a}
  .c5-cta.sm{height:34px;padding:0 14px;font-size:13px;width:auto}
  .c5-su-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}@media (max-width:1100px){.c5-su-g{grid-template-columns:1fr}}
  .c5-su-i{display:grid;grid-template-columns:22px 34px minmax(0,1fr);grid-template-areas:"n i t" "n i a";gap:6px 12px;align-items:start;background:#fff;border:1px solid #ebe7fa;border-radius:12px;padding:12px 14px}
  .c5-su-i .n{grid-area:n;font-size:12px;font-weight:700;color:#a99be0;padding-top:8px}.c5-su-i .ic{grid-area:i;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:#f1edfd;color:#5b43c8}
  .c5-su-i.t-neg .ic{background:#fde4e1;color:#c0322a}.c5-su-i.t-warn .ic{background:#fff4e0;color:#b45309}.c5-su-i.t-pos .ic{background:#e3f4ea;color:#0b7a47}.c5-su-i.t-info .ic{background:#e8effd;color:#2450a3}
  .c5-su-i .tx{grid-area:t;display:flex;flex-direction:column;gap:3px;min-width:0}.c5-su-i .tx b{font-size:14px;font-weight:600;color:#14224a}.c5-su-i .tx>span{font-size:12.5px;color:#5b6478;line-height:1.4}.c5-su-i .tx>span b{font-size:12.5px}
  .c5-su-i .who{display:flex;margin-top:2px}.c5-su-i .who img,.c5-su-i .who .av{width:22px;height:22px;border-radius:50%;border:2px solid #fff;margin-left:-6px}.c5-su-i .who>:first-child{margin-left:0}
  .c5-su-i .ac{grid-area:a;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  .c5-su-ck{border:0;background:none;font:600 12px Inter,system-ui,sans-serif;color:#6d7794;cursor:pointer;display:inline-flex;align-items:center;gap:4px;padding:0}.c5-su-ck:hover{color:#14224a}
  .c5-su-i.done{opacity:.6}.c5-su-i.done .tx b{text-decoration:line-through}.c5-su-i.done .c5-su-ck{color:#0b7a47}
  .c5-nag{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:4px}@media (max-width:1100px){.c5-nag{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .c5-nc{display:flex;flex-direction:column;gap:4px;padding:12px 14px;border:1px solid #e8ebf1;border-radius:12px;background:#fff;text-decoration:none;color:inherit;border-left:3px solid #c9d2e4}
  .c5-nc.lv-crit{border-left-color:#dc2626}.c5-nc.lv-warn{border-left-color:#e2a400}.c5-nc .n{font:600 22px Geist,Inter,system-ui,sans-serif;color:#14224a}.c5-nc .l{font-size:13px;font-weight:600;color:#14224a}.c5-nc .it{font-size:12px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .c5-nc .f{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto;padding-top:6px}.c5-nc .tg{font-size:11.5px;font-weight:600;color:#c0322a}.c5-nc.lv-warn .tg{color:#b45309}.c5-nc .go{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:600;color:#163a7f}.c5-nc:hover{box-shadow:0 4px 14px -8px rgba(20,34,74,.25)}
  .c5-cpg{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}.c5-cps2.half .c5-cpg{grid-template-columns:1fr}.c5-cps2.half .c5-cpc{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 12px}.c5-cps2.half .c5-cpc .h,.c5-cps2.half .c5-cpc .o{grid-column:1/-1}.c5-cps2.half .c5-cpc .o{min-height:0}
  .c5-cpc{display:flex;flex-direction:column;gap:8px;padding:12px 14px;border:1px solid #e8ebf1;border-radius:12px;text-decoration:none;color:inherit;background:#fff}.c5-cpc .h{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}.c5-cpc .h b{font-size:13px;color:#14224a}.c5-cpc .o{font-size:12px;color:#6d7794;min-height:32px}.c5-cpc .f{display:flex;justify-content:space-between;gap:12px;white-space:nowrap;font-size:12px;color:#5b6478}.c5-cpc .f b{color:#14224a}.c5-cpc .f b.neg{color:#c0322a}.c5-cpc:hover .h b{text-decoration:underline}
  .c5-stk{display:flex;align-items:center;gap:14px;flex-wrap:wrap;font-size:12px;color:#5b6478;margin-bottom:8px}.c5-stk span{display:inline-flex;align-items:center;gap:5px}.c5-stk i{width:8px;height:8px;border-radius:50%}.c5-stk b{color:#14224a}.c5-stk .sp{flex:1}.c5-stk .t{color:#8a93a8}
  .c5-sth{display:flex;align-items:center;gap:8px;margin:14px 0 4px;font-size:11.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#6d7794}.c5-sth span{font-size:11px;background:#eef2fb;color:#2b4f9e;border-radius:999px;padding:1px 7px;letter-spacing:0}
  .c5-stl{display:flex;flex-direction:column}.c5-str{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(70px,1fr) 46px 30px;gap:12px;align-items:center;padding:8px 0;border-bottom:1px solid #f1f2f6}
  .c5-str .m{display:flex;align-items:center;gap:10px;min-width:0;text-decoration:none;color:inherit}.c5-str .m span{display:flex;flex-direction:column;min-width:0}.c5-str .m b{font-size:13px;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.c5-str .m em{font-style:normal;font-size:11.5px;color:#7a8296;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .c5-str .o{font-size:13px;font-weight:600;color:#14224a;text-align:right}.c5-str .o small{font-weight:400;color:#8a93a8}.c5-str .o.neg{color:#c0322a}.c5-str .m:hover b{text-decoration:underline}
  .c5-lb .hm-pod .nm{display:inline-flex;align-items:center;gap:5px}.c5-lb .hm-pod .nm .mv{position:static!important;font-size:11px}
  .c5-bbar2{gap:10px}.c5-bbar2 .c5-bline{font-size:13px;color:#4a5470;font-weight:400;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.c5-bbar2 .c5-bline b{color:#14224a;font-weight:600}.c5-bbar2 .c5-bline .neg b{color:#c0322a}.c5-bbar2 .c5-bline .pos b{color:#0b7a47}.c5-bbar2 .c5-bx{font-size:12.5px;font-weight:600;color:#163a7f}
  .c5-agc{margin-top:12px;padding-top:12px;border-top:1px solid #eef0f4;display:flex;flex-direction:column;gap:8px}
  .c5-agc-h{display:flex;align-items:center;gap:8px;font-size:12.5px}.c5-agc-h b{font-weight:600;color:#14224a}.c5-agc-h .neg{color:#c0322a;font-weight:600}.c5-agc-h .pos{color:#0b7a47;font-weight:600}.c5-agc-h .sp{flex:1}
  .c5-agc-r{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;align-items:center;text-decoration:none;color:inherit}.c5-agc-r .n{font-size:12.5px;color:#333d55;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.c5-agc-r .p{font-size:12.5px;font-weight:600;color:#14224a}.c5-agc-r .p.neg{color:#c0322a}.c5-agc-r>:last-child{grid-column:1/-1}
  .c5-agc-r:hover .n{text-decoration:underline}
  .c5-an .ch,.c5-an .c5-h{flex-wrap:wrap}
  .c5-anch{display:inline-flex;gap:6px;flex-wrap:wrap}.c5-anch button{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:999px;border:1px solid #e3e7ef;background:#fff;font:500 12.5px Inter,system-ui,sans-serif;color:#4a5470;cursor:pointer}.c5-anch button em{font-style:normal;font-size:11.5px;font-weight:600;color:#7a8296}.c5-anch button.on{background:#14224a;border-color:#14224a;color:#fff}.c5-anch button.on em{color:#c9d2e4}
  .c5-ang{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:14px}@media (max-width:1100px){.c5-ang{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (max-width:640px){.c5-ang{grid-template-columns:1fr}}
  .c5-anc{border:1px solid #e8ebf1;border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;background:#fff;min-width:0}
  .c5-anc .h{display:flex;align-items:center;gap:10px}.c5-anc .h .m{flex:1;min-width:0;display:flex;flex-direction:column;text-decoration:none;color:inherit}.c5-anc .h .m b{font-size:13.5px;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.c5-anc .h .m span{font-size:12px;color:#6d7794}.c5-anc .h .m:hover b{text-decoration:underline}
  .c5-anc .fl{display:flex;flex-wrap:wrap;gap:6px}.c5-anf{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:6px;font-size:11.5px;font-weight:600}.c5-anf.k-field{background:#fde4e1;color:#c0322a}.c5-anf.k-sales{background:#fff4e0;color:#9a6400}.c5-anf.k-cust{background:#efeafd;color:#5b43c8}
  .c5-anc .kv{display:flex;gap:14px;flex-wrap:wrap;font-size:12.5px;color:#5b6478}.c5-anc .kv b{color:#14224a;font-weight:600}.c5-anc .kv b.neg{color:#c0322a}
  .c5-anc .why{margin:0;font-size:12.5px;color:#4a5470;line-height:1.4}
  .c5-anc .ft{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto;padding-top:4px}
  .c5-anmore{margin-top:12px;display:flex;justify-content:flex-end}
  .app .main .c5-pul3>.c5-kpi{grid-column:span 4!important}@media (max-width:1100px){.app .main .c5-pul3>.c5-kpi{grid-column:span 12!important}}.c5-pul3 .c5-pk .c5-pace{white-space:normal!important}.c5-pul3 .c5-pk .c5-pace span{white-space:nowrap}
  .c5-pul3 .c5-pk .c5-pkc{font-size:12.5px;font-weight:500;color:#7a8296;margin-left:6px;align-self:flex-end;padding-bottom:4px}.c5-pul3 .c5-pk .c5-hero{display:flex;align-items:baseline}.c5-pul3 .c5-pk .c5-hero .neg{color:#c0322a}.c5-pul3 .c5-pk .c5-hero .warn{color:#b45309}
  .c5-pul3 .c5-pk .c5-pace{display:flex;flex-wrap:wrap;gap:4px 12px}.c5-pul3 .c5-pk .c5-pace b.neg{color:#c0322a}.c5-pul3 .c5-pk .c5-pace b.warn{color:#b45309}
  `);
  P.ccx = { reset: () => { P.S.cc.lists = P.S.cc.lists || {}; ASKS = {}; CUR = null; Object.keys(RW).forEach((k) => delete RW[k]); }, perf, trend, campaigns, incentives, simpleBar, tickStrip, gauge, asks: () => ASKS };
  // 19 Nov: shared with the new Overview page (read-only reuse; nothing on this page changes)
  Object.assign(P.ccx, { todayRead, stage: () => stage() });
})();
