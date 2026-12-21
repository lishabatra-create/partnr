/* Home (#/home) — AI-led Manager dashboard (design exploration). Command Centre is untouched; this page reuses its header, filters,
   card language and the existing records/drawers: Needs attention (P.NA), beat execution (P.bxEx), nudges (P.sendNudge / nudge modal),
   This week's focus (D.agenda + the Command Centre editor), campaigns, incentives. Everything responds to the global period and geo filters. */
(function () {
  const P = window.P, D = window.PD; if (!P) return;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n, s = 14) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px;flex:none" `);
  const B = (v, t) => `<b class="${t || ''}">${v}</b>`;
  const S = (P.S.hm = P.S.hm || { mode: null, disc: {}, done: {}, ctx: {} });
  const hm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const first = (s) => s.name.split(' ')[0];
  const geoQ = () => (P.NA ? P.NA.geoQS() : '');
  const G = (h) => { const q = geoQ().split('&').filter((x) => x && !/=$/.test(x)).join('&'); return q ? h + (h.includes('?') ? '&' : '?') + q : h; };
  const on = (s) => s.att.status === 'in' || s.att.status === 'late';
  const sesNames = (xs, n = 2) => xs.slice(0, n).map((s) => esc(s.name)).join(', ') + (xs.length > n ? ` +${xs.length - n}` : '');
  const pctT = (x) => (x >= 0.98 ? 'pos' : x >= 0.9 ? '' : 'neg');

  /* ---------- navigation: Home sits directly below Command Centre and is the landing page ---------- */
  const ov = P.NAV.find(([g]) => g === 'Overview'); if (ov && !ov[1].some((x) => x[0] === 'home')) { const i = ov[1].findIndex((x) => x[0] === 'command'); ov[1].splice(i + 1, 0, ['home', 'Home', 'sparkle']); }
  P.PAGE_F.home = (P.PAGE_F.command || []).slice(); // same quick filters as Command Centre (Performance band, Cohort, Attendance)
  P.route('home', { title: 'Home', heading: 'Issues to act on first, then your team in the field, then sales', kicker: () => 'What needs you today', hdr2: true, periodSeg: true, filters: ['cluster', 'city', 'store'], render });
  try { if (!location.hash || location.hash === '#' || location.hash === '#/') { history.replaceState(null, '', '#/home'); } } catch (e) { /* headless */ }

  /* ---------- facts shared by the sections (one computation per render) ---------- */
  function facts() {
    const ses = P.ses(); const ids = new Set(ses.map((s) => s.id)); const pr = P.per(); const a = P.agg(ses);
    const T = (m, k) => P.tot(ses, m, k);
    const y = { gmv: T('gmv', 'yday'), tgt: T('tgt', 'yday'), partnr: T('partnr', 'yday'), ptgt: T('ptgt', 'yday'), orders: T('orders', 'yday'), newc: T('newc', 'yday'), react: T('react', 'yday'), vP: T('visitsP', 'yday'), vC: T('visitsC', 'yday') };
    const na = P.NA.items(); const mine = na.filter(P.NA.isMine);
    const ex = (s) => (P.bxEx ? P.bxEx(s) : { planned: 0, done: 0, due: 0, prOD: 0, st: ['', ''] });
    const work = ses.filter((s) => !['leave', 'off'].includes(s.att.status));
    const E = work.map((s) => ({ s, e: ex(s) }));
    const behind = E.filter((x) => x.e.st[0] === 'Behind schedule' || (x.e.st[0] === 'Not started' && x.e.st[1] === 'crit'));
    const ptMtdShort = ses.filter((s) => { const t = P.pv(s, 'ptgt', pr.cur); return t > 0 && P.pv(s, 'partnr', pr.cur) / t < 0.6; });
    const ro = P.NA.reorders ? P.NA.reorders() : { due: [], unplanned: [] };
    const mechs = D.mechanics.filter((m) => m.se && ids.has(m.se) && P.geoOK(m));
    const firstP = mechs.filter((m) => m.lastOrderDays == null && m.kyc !== 'KYC pending' && (m.regDaysAgo == null || m.regDaysAgo > 14));
    const react = mechs.filter((m) => m.winback);
    if (P.cmSeed) P.cmSeed();
    const commit = (D.cmTasks || []).filter((t) => t.st !== 'Done' && ids.has(t.se));
    const fuOver = mechs.filter((m) => m.followUp && /Overdue/.test(m.followUp.due));
    const cmp = mine.filter((i) => i.k === 'complaint');
    const focus = ((D.agenda || {}).items || []).map((x) => (typeof x === 'string' ? { t: x } : x));
    return { ses, ids, pr, a, y, na, mine, E, work, behind, ptMtdShort, ro, mechs, firstP, react, commit, fuOver, cmp, focus };
  }
  const focusHas = (F, k) => F.focus.some((x) => x.kind === k || new RegExp(k, 'i').test(x.t || ''));

  /* ---------- AI recommendations: each one is a record-backed action with a drawer workflow ---------- */
  // key → { title, why, ses, msg, href, hrefL } ; actions taken are remembered in S.done[key] = { at, what, n }
  const REC = {};
  const doneTag = (k) => (S.done[k] ? `<span class="hm-done">${ic('check', 12)}${esc(S.done[k].what)} · ${esc(S.done[k].at)}</span>` : '');
  function recs(F) {
    const R = {}; const pr = F.pr;
    if (F.ptMtdShort.length) R.partnr = { title: 'Nudge SEs with weak Partnr contribution', why: `${P.num(F.ptMtdShort.length)} SEs are under 60% of their Partnr target ${esc(pr.label.toLowerCase())}.`, ses: F.ptMtdShort, msg: 'Partnr is behind target. Pitch the Partnr Switch offer (Partnr 20W40) at every engine-oil shop today and tell me which objections you hear.', href: G('#/products?view=partnr'), hrefL: 'Partnr Brand' };
    const roSes = P.uniq(F.ro.due.map((m) => m.se).filter((id) => F.ids.has(id))).map((id) => D.seById[id]).sort((a, b) => F.ro.due.filter((m) => m.se === b.id).length - F.ro.due.filter((m) => m.se === a.id).length);
    if (roSes.length) R.reorder = { title: 'Review SEs with overdue repeat orders', why: `${P.num(F.ro.due.length)} repeat buyers are past their usual reorder gap${F.ro.unplanned.length ? `; ${P.num(F.ro.unplanned.length)} have no visit planned` : ''}.`, ses: roSes, cnt: (s) => `${F.ro.due.filter((m) => m.se === s.id).length} overdue`, msg: 'Some of your customers are past their usual reorder. Call or visit them today and ask for the reorder.', href: G('#/mechanics?tab=all&opp=reorder'), hrefL: 'Customers due to reorder' };
    const prRisk = F.E.filter((x) => x.e.prOD > 0).map((x) => x.s);
    if (prRisk.length) R.prio = { title: 'Review priority visits at risk', why: `${P.num(P.sum(F.E, (x) => x.e.prOD))} priority customer visits are past their planned time across ${P.num(prRisk.length)} SEs.`, ses: prRisk, cnt: (s) => `${(F.E.find((x) => x.s === s) || { e: {} }).e.prOD} overdue`, msg: 'Your priority customer visits are past their planned time. Cover them next, or tell me if one should move to tomorrow.', href: G('#/beat?tab=execution&qf=prio'), hrefL: 'Beat Plans · priority at risk' };
    const cmSes = P.uniq(F.commit.map((t) => t.se)).map((id) => D.seById[id]).filter(Boolean);
    if (cmSes.length) R.commit = { title: 'Follow up on unresolved commitments', why: `${P.num(F.commit.length)} follow-ups agreed on calls are still open${F.fuOver.length ? `; ${P.num(F.fuOver.length)} customer follow-ups are overdue` : ''}.`, ses: cmSes, cnt: (s) => `${F.commit.filter((t) => t.se === s.id).length} open`, msg: 'Please update me on the follow-ups we agreed on our last call, and close the ones that are done.', href: '#/comms', hrefL: 'Communications' };
    const appr = F.mine.filter((i) => i.appr || i.k === 'complaint' || i.pri === 'critical');
    if (appr.length) R.appr = { title: 'Clear approvals and urgent escalations', why: `${P.num(appr.length)} decisions are waiting on you${appr.some((i) => i.pri === 'critical') ? `, ${P.num(appr.filter((i) => i.pri === 'critical').length)} critical` : ''}.`, items: appr, href: P.NA.href({ resp: 'mine' }), hrefL: 'Needs attention' };
    const bh = F.behind.map((x) => x.s);
    if (bh.length) R.behind = { title: 'Check in with SEs behind schedule', why: `${P.num(bh.length)} SEs have fallen behind today’s beat plan.`, ses: bh, cnt: (s) => { const e = (F.E.find((x) => x.s === s) || { e: {} }).e; return e.st ? e.st[2] || e.st[0] : ''; }, msg: 'You are behind today’s plan. Tell me what is holding you up and which visits you can still cover.', href: G('#/beat?tab=execution&qf=behind'), hrefL: 'Beat Plans · behind schedule' };
    Object.keys(REC).forEach((k) => delete REC[k]); Object.assign(REC, R); return R;
  }
  P.drawers.hmAct = (o) => {
    const r = REC[o.k]; if (!r) return { title: 'Nothing to do here', body: P.empty('This recommendation no longer applies', 'The data has changed since it was suggested.', 'check') };
    if (r.items) return { title: esc(r.title), sub: r.why, wide: true,
      body: `<div class="hm-dw-ai">${ic('sparkle', 14)}<span>Suggested because ${esc(r.why.charAt(0).toLowerCase() + r.why.slice(1))} Decide them from Needs attention so the status updates everywhere.</span></div><div class="list">${r.items.slice(0, 12).map((i) => `<div class="li"><span class="na-p ${i.pri}">${(P.NA.PRI[i.pri] || [i.pri])[0]}</span><div class="lm"><div class="lt"><b>${esc(i.title)}</b></div><div class="ls">${esc(i.sub || i.why || '')}</div></div>${P.NA.btn(i.btn, 'xs') || ''}</div>`).join('')}</div>`,
      foot: `<a class="btn" href="${r.href}">Open ${esc(r.hrefL)}</a><span class="sp"></span><button class="btn primary" data-act="hmDone" data-k="${o.k}" data-what="Reviewed">${ic('check')}Mark reviewed</button>` };
    const sel = (S.ctx[o.k] = S.ctx[o.k] || { off: {}, msg: r.msg });
    const ses = r.ses.filter(Boolean); const n = ses.filter((s) => !sel.off[s.id]).length;
    return { title: esc(r.title), sub: `${P.num(ses.length)} SEs · ${esc(P.scopeLabel())}`, wide: true,
      body: `<div class="hm-dw-ai">${ic('sparkle', 14)}<span>${esc(r.why)} <a href="${r.href}">${esc(r.hrefL)} ${ic('right', 11)}</a></span></div>
        <div class="hm-dw-h">SEs this goes to <span>${P.num(n)} of ${P.num(ses.length)} selected</span></div>
        <div class="list hm-dw-l">${ses.map((s) => `<label class="li"><input type="checkbox" data-ch="hmSel" data-k="${o.k}" data-se="${s.id}" ${sel.off[s.id] ? '' : 'checked'}>${P.av(s.name, s.photo, 'sm')}<div class="lm"><div class="lt"><b>${esc(s.name)}</b></div><div class="ls">${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))}${r.cnt ? ' · ' + esc(r.cnt(s)) : ''}</div></div><a class="btn xs ghost" href="${P.L.se(s.id)}" data-act="close" data-w="drawer">Profile</a><button class="btn xs icon" data-act="call" data-se="${s.id}" title="Call ${esc(s.name)}">${P.ic('phone')}</button></label>`).join('')}</div>
        <div class="fld"><label for="hm-msg">Message (edit before sending)</label><textarea class="inp" id="hm-msg" rows="3" maxlength="160" data-in="hmMsg" data-k="${o.k}">${esc(sel.msg)}</textarea><span class="hint">Goes to the SE app as a high-priority nudge; delivery, read and acknowledgement are tracked in Nudges.</span></div>`,
      foot: `${S.done[o.k] ? doneTag(o.k) : ''}<span class="sp"></span><button class="btn" data-act="close" data-w="drawer">Cancel</button><button class="btn primary" data-act="hmSend" data-k="${o.k}" ${n ? '' : 'disabled'}>${P.ic('send')}Send nudge to ${P.num(n)}</button>` };
  };
  P.C.hmSel = (v, el) => { const d = el && el.dataset ? el.dataset : {}; const c = S.ctx[d.k]; if (!c) return; if (el.checked) delete c.off[d.se]; else c.off[d.se] = 1; };
  P.I.hmMsg = (v, el) => { const d = el && el.dataset ? el.dataset : {}; if (S.ctx[d.k]) S.ctx[d.k].msg = v; };
  P.A.hmSend = (d) => { const r = REC[d.k]; const c = S.ctx[d.k]; if (!r || !c) return; const ids = r.ses.filter((s) => s && !c.off[s.id]).map((s) => s.id); if (!ids.length) return;
    P.sendNudge({ text: (c.msg || r.msg).slice(0, 160), ses: ids, pri: 'High', source: 'Manager', audience: r.title + ' · ' + ids.length + ' SEs', ack: true });
    S.done[d.k] = { at: P.clock ? P.clock() : D.nowL, what: `Nudge sent to ${ids.length}`, n: ids.length }; P.S.drawer = null; P.toast(`Nudge sent to ${ids.length} SEs`, { link: ['Track in Nudges', '#/nudges?tab=history'] }); };
  P.A.hmDone = (d) => { S.done[d.k] = { at: P.clock ? P.clock() : D.nowL, what: d.what || 'Done' }; P.S.drawer = null; };
  P.A.hmDisc = (d) => { if (S.disc[d.k]) delete S.disc[d.k]; else S.disc[d.k] = P.clock ? P.clock() : D.nowL; };
  P.A.hmMode = (d) => { S.mode = d.v; };

  /* ---------- 1 · Partnr AI Briefing ---------- */
  function talking(F) {
    const pr = F.pr; const c = F.a.cur; const g = c.tgt ? c.gmv / c.tgt : null, pt = c.ptgt ? c.partnr / c.ptgt : null; const out = [];
    const boost = (k) => (focusHas(F, k) ? 1.3 : 1);
    if (pt != null && g != null && pt < g - 0.05 && F.ptMtdShort.length) {
      const gap = Math.max(0, c.ptgt - c.partnr); const byCity = Object.entries(P.groupBy(F.ptMtdShort, (s) => s.city)).sort((a, b) => b[1].length - a[1].length)[0];
      out.push({ k: 'tp-partnr', v: gap * boost('partnr'), t: 'Partnr-brand contribution is lagging', what: `Partnr is at ${B(P.pct(pt), 'neg')} of target vs ${P.pct(g)} for total sales; ${B(P.num(F.ptMtdShort.length))} SEs are under 60% of their Partnr target.`,
        ask: 'Ask which objections they hear when pitching Partnr, and agree the alternative to lead with (Partnr 20W40, oil filters).', who: F.ptMtdShort, where: byCity ? (D.cityById[byCity[0]] || {}).name : '', out: 'Every SE knows which Partnr products to pitch today and how to answer the price objection.', rec: 'partnr' });
    }
    const red = F.ses.filter((s) => s.band === 'red');
    if (red.length) {
      const conv = (xs) => P.tot(xs, 'orders', 'mtd') / Math.max(1, P.tot(xs, 'visitsC', 'mtd')); const vc = (xs) => P.tot(xs, 'visitsC', 'mtd') / Math.max(1, P.tot(xs, 'visitsP', 'mtd'));
      const green = F.ses.filter((s) => s.band === 'green'); const sell = green.length && conv(red) < conv(green) * 0.9; const cov = green.length && vc(red) < vc(green) - 0.05;
      out.push({ k: 'tp-behind', v: Math.max(0, P.tot(red, 'tgt', pr.cur) - P.tot(red, 'gmv', pr.cur)), t: `${P.num(red.length)} SEs are behind on sales this month`, what: sell ? `It is mostly a selling gap: they convert ${B(conv(red).toFixed(2))} orders per visit vs ${conv(green).toFixed(2)} for SEs on track.` : cov ? `It is mostly a coverage gap: they complete ${B(P.pct(vc(red)), 'neg')} of planned visits vs ${P.pct(vc(green))} for SEs on track.` : 'They are short of their target this month.',
        ask: sell ? 'Ask what stops the order at the shop — price, stock or delivery — and share how the top SEs close.' : 'Ask which planned visits they are missing and why; agree a realistic beat for today.', who: red, out: 'Each SE leaves with one concrete change for today’s visits.', rec: 'behind' });
    }
    if (F.ro.due.length) out.push({ k: 'tp-reorder', v: P.sum(F.ro.due, 'aov') * boost('repeat'), t: `${P.num(F.ro.due.length)} repeat customers are overdue to reorder`, what: `Worth about ${B(P.inr(P.sum(F.ro.due, 'aov')))} in usual orders${F.ro.unplanned.length ? `; ${B(P.num(F.ro.unplanned.length))} have no visit planned` : ''}.`,
      ask: 'Ask SEs to call these customers before their first visit and ask for the reorder directly.', who: P.uniq(F.ro.due.map((m) => m.se)).map((id) => D.seById[id]).filter((s) => s && F.ids.has(s.id)), out: 'Overdue customers get a call today; the unplanned ones are added to beats.', rec: 'reorder' });
    if (F.cmp.length) out.push({ k: 'tp-cmp', v: F.cmp.length * 6000, t: `${P.num(F.cmp.length)} customer complaints are still open`, what: `Some have been open beyond ${P.cfg('na_complaint_h')} hours, which risks repeat orders from those shops.`,
      ask: 'Confirm who owns each complaint and the date the customer will hear back.', who: P.uniq(F.cmp.map((i) => i.se).filter(Boolean)).map((id) => D.seById[id]).filter(Boolean), out: 'Every open complaint has an owner and a promised date.', rec: 'appr' });
    return out.sort((a, b) => b.v - a.v).slice(0, 3);
  }
  function takeaways(F) {
    const y = F.y; const pace = y.tgt ? y.gmv / y.tgt : 0; const ps = y.gmv ? y.partnr / y.gmv : 0; const pst = y.tgt ? y.ptgt / y.tgt : 0;
    const best = F.ses.map((s) => ({ s, r: P.pv(s, 'gmv', 'yday') / Math.max(1, P.pv(s, 'tgt', 'yday')) })).filter((x) => x.r >= 1.15).sort((a, b) => b.r - a.r).map((x) => x.s);
    const vc = y.vP ? y.vC / y.vP : 1; const out = [];
    out.push({ tone: pace >= 1 ? 'pos' : 'neg', h: pace >= 1 ? 'Beat the day target' : `Missed the day target by ${P.inr(y.tgt - y.gmv)}`, d: `${P.inr(y.gmv)} sold · ${P.pct(pace)} of target` });
    if (pst && ps < pst - 0.01) out.push({ tone: 'neg', h: 'Partnr left out of baskets', d: `${P.pct(ps, 1)} of sales vs the ${P.pct(pst, 1)} the target needs` });
    if (best.length) out.push({ tone: 'pos', h: `${P.num(best.length)} SEs beat their target by 15%+`, d: `${sesNames(best)} — ask what worked` });
    if (vc < 0.9) out.push({ tone: 'neg', h: `${P.num(y.vP - y.vC)} planned visits missed`, d: `${P.pct(vc)} of the beat plan done` });
    if (F.commit.length) out.push({ tone: '', h: `${P.num(F.commit.length)} follow-ups still open`, d: 'Agreed on calls with SEs' });
    return out.slice(0, 3);
  }
  const TQ = { 'tp-partnr': 'Which objections stop the Partnr pitch?', 'tp-behind': 'What stops the order at the shop?', 'tp-reorder': 'Call overdue buyers before the first visit', 'tp-cmp': 'Who owns each complaint, and by when?' };
  function prepItem(F) { // a scheme starting soon (or just started) that SEs must be briefed on
    const cl = new Set(F.ses.map((s) => s.cluster));
    const c = (D.campaigns || []).filter((x) => ['Upcoming', 'Active'].includes(x.status) && (x.scope || []).some((k) => cl.has(k))).map((x) => ({ x, d: dOf(x.start) })).filter((o) => o.d && (o.d - D.now) / 864e5 > -2 && (o.d - D.now) / 864e5 <= 7).sort((a, b) => a.d - b.d)[0];
    if (!c) return null; const ids = F.work.map((s) => s.id).join(',');
    return { k: 'prep', t: `${c.x.status === 'Upcoming' ? 'New scheme from ' + c.x.start : 'Scheme just started'}: ${c.x.name}`, d: c.x.offer || c.x.objective || '',
      btn: `<button class="btn xs" data-act="modal" data-n="nudge" data-ses="${esc(ids)}" data-pri="High" data-text="${esc(`From ${c.x.start}: ${c.x.name} — ${c.x.offer || ''}. Pitch it at every relevant shop.`)}">Brief SEs</button>` };
  }
  function briefing(F) {
    const now = D.nowMin; const evFrom = P.cfg('cc_evening_from').split(':').reduce((h, m) => +h * 60 + +m); const clk = now < 11 * 60 ? 'morning' : now >= evFrom ? 'evening' : 'day';
    const mode = S.mode || (clk === 'morning' ? 'morning' : 'latest');
    const R = recs(F); const tps = talking(F);
    const c = F.a.cur; const g = c.tgt ? c.gmv / c.tgt : 0; const pt = c.ptgt ? c.partnr / c.ptgt : null;
    const y = F.y; const yp = y.tgt ? y.gmv / y.tgt : 0;
    const concl = `${yp >= 1 ? 'Yesterday closed above target' : `Yesterday closed at ${B(P.pct(yp), 'neg')} of target`}${pt != null && pt < g - 0.05 ? `; ${B('Partnr', 'neg')} is the gap to close this month` : g < 0.95 ? `; the month is at ${B(P.pct(g), 'neg')} of plan` : '; the month is on plan'}. ${(() => { const bh = F.E.filter((x) => x.e.st[0] === 'Behind schedule').length, ni = F.E.filter((x) => x.e.st[0] === 'Not started').length; return bh || ni ? `Right now ${bh ? `${B(P.num(bh))} SEs are behind schedule` : ''}${bh && ni ? ' and ' : ''}${ni ? `${B(P.num(ni))} haven’t checked in` : ''}` : 'The field is on schedule'; })()}.`;
    const sw = `<div class="hm-sw" role="tablist"><button role="tab" class="${mode === 'morning' ? 'on' : ''}" data-act="hmMode" data-v="morning">Morning brief</button><button role="tab" class="${mode !== 'morning' ? 'on' : ''}" data-act="hmMode" data-v="latest">Latest update</button></div>`;
    const CTA = { partnr: 'Nudge SEs', reorder: 'Review SEs', prio: 'Review visits', commit: 'Follow up', appr: 'Review', behind: 'Check in' };
    const doRow = (k) => { const r = R[k]; return `<li class="${S.done[k] ? 'dn' : ''}"><div><b>${esc(r.title)}</b>${S.done[k] ? doneTag(k) : `<span>${esc(r.why)}</span>`}</div>${S.done[k] ? `<button class="linkbtn" data-act="drawer" data-n="hmAct" data-k="${k}">View</button>` : `<button class="btn xs" data-act="drawer" data-n="hmAct" data-k="${k}">${CTA[k]}</button>`}</li>`; };
    const line = (x) => `<li class="${x.tone}"><i></i><div><b>${x.h}</b><span>${x.d}</span></div></li>`;
    let c1, c2, c3;
    if (mode === 'morning') {
      const nd = tps.filter((x) => S.disc[x.k]).length;
      c1 = `<h4>Since yesterday</h4><ul class="hm-ln">${takeaways(F).map(line).join('')}</ul>`;
      c2 = `<h4>Talk to your SEs about<span class="cnt">${nd}/${tps.length} discussed</span></h4><ol class="hm-tl">${tps.map((x, i) => { const d = S.disc[x.k]; return `<li class="${d ? 'dn' : ''}"><span class="n">${i + 1}</span><div><b>${esc(x.t)}</b><span>${esc(TQ[x.k] || x.ask)}</span><em>${x.who.slice(0, 3).map((s) => P.av(s.name, s.photo, 'xs')).join('')}<span>${P.num(x.who.length)} SE${x.who.length === 1 ? '' : 's'}${x.where ? ' · ' + esc(x.where) : ''}</span></em></div><button class="hm-dc ${d ? 'on' : ''}" data-act="hmDisc" data-k="${x.k}" title="${d ? 'Discussed at ' + d + ' — the issue itself stays open' : 'Mark as discussed'}" aria-label="Mark discussed">${ic('check', 13)}</button></li>`; }).join('') || '<li class="hm-empty">Nothing stands out today.</li>'}</ol><button class="linkbtn hm-more" data-act="drawer" data-n="hmTalk">View talking points ${ic('right', 11)}</button>`;
      const prep = prepItem(F); const acts = Object.keys(R).filter((k) => k !== 'behind' && k !== 'appr').slice(0, prep ? 2 : 3);
      c3 = `<h4>Before you start<span class="tag">Suggested</span></h4><ul class="hm-do">${prep ? `<li class="prep"><div><b>${esc(prep.t)}</b><span>${esc(prep.d)}</span></div>${prep.btn}</li>` : ''}${acts.map(doRow).join('') || '<li class="hm-empty">No actions suggested.</li>'}</ul>`;
    } else {
      const done = Object.keys(S.done); const VS = visitStats(F); const tv = VS.doneDue, tdue = VS.due; const nAct = Object.keys(R).length + done.filter((k) => !R[k]).length;
      c1 = `<h4>${clk === 'evening' ? 'How today went' : 'Progress since the morning'}</h4><ul class="hm-ln">${[{ tone: tdue && tv / tdue >= 0.9 ? 'pos' : 'neg', h: `${P.num(tv)} of ${P.num(tdue)} due visits done`, d: `${P.inr(P.tot(F.ses, 'gmv', 'today'))} sold so far today` }, { tone: done.length ? 'pos' : '', h: `${P.num(done.length)} of ${P.num(nAct)} suggested actions taken`, d: done.length ? esc(done.map((k) => S.done[k].what).join(' · ')) : 'None taken yet' }, { tone: '', h: `${P.num(tps.filter((x) => S.disc[x.k]).length)} of ${P.num(tps.length)} stand-up points discussed`, d: 'From this morning’s brief' }].map(line).join('')}</ul>`;
      const ns = F.mine.filter((i) => i.hiToday && !i.overdue).slice(0, 2);
      const em = [F.behind.length ? { tone: 'neg', h: `${P.num(F.behind.length)} SEs behind schedule`, d: sesNames(F.behind.map((x) => x.s), 2) } : null].concat(ns.map((i) => ({ tone: i.pri === 'critical' || i.pri === 'high' ? 'neg' : '', h: esc(i.title), d: esc(i.sub || '') }))).filter(Boolean);
      c2 = `<h4>${clk === 'evening' ? 'Carry forward to tomorrow' : 'New since the morning'}</h4><ul class="hm-ln">${em.slice(0, 3).map(line).join('') || '<li class="hm-empty">Nothing new since the morning.</li>'}</ul>`;
      c3 = `<h4>Do now<span class="tag">Suggested</span></h4><ul class="hm-do">${['prio', 'appr', 'commit', 'partnr'].filter((k) => R[k]).slice(0, 3).map(doRow).join('') || '<li class="hm-empty">Nothing needs an intervention.</li>'}</ul>`;
    }
    return `<section class="hm-brief"><div class="hm-bh"><h3>${ic('sparkle', 17)}Partnr AI Briefing</h3><span class="hm-upd">${mode === 'morning' ? `For the ${esc(P.cfg('cc_standup_at'))} stand-up · ` : ''}Updated ${esc(D.nowL)}</span><span class="sp"></span>${sw}</div>
      <p class="hm-concl">${concl}</p>
      <div class="hm-g3"><div class="hm-gc">${c1}</div><div class="hm-gc">${c2}</div><div class="hm-gc">${c3}</div></div></section>`;
  }
  P.drawers.hmTalk = () => { const F = facts(); const tps = talking(F);
    return { title: 'Stand-up talking points', sub: `Today · ${tps.length} points · ${esc(P.scopeLabel())}`, wide: true,
      body: tps.map((x, i) => `<div class="hm-tpd"><div class="h"><span class="n">${i + 1}</span><b>${esc(x.t)}</b>${S.disc[x.k] ? `<span class="badge pos">Discussed ${esc(S.disc[x.k])}</span>` : ''}</div><p>${x.what}</p><dl><div><dt>Discuss</dt><dd>${esc(x.ask)}</dd></div><div><dt>Expected outcome</dt><dd>${esc(x.out)}</dd></div><div><dt>SEs involved</dt><dd>${x.who.map((s) => `<a href="${P.L.se(s.id)}">${esc(s.name)}</a>`).join(', ')}</dd></div></dl>${REC[x.rec] ? `<button class="btn sm" data-act="drawer" data-n="hmAct" data-k="${x.rec}">${esc(REC[x.rec].title)}</button>` : ''}</div>`).join('') || P.empty('No talking points today', '', 'check'),
      foot: `<span class="note">Marking a point discussed doesn’t resolve the underlying issue.</span><span class="sp"></span><button class="btn primary" data-act="close" data-w="drawer">Done</button>` }; };

  /* ---------- 2 · Four business KPI cards: the Command Centre cards themselves ---------- */
  function kpis(F) { return `<div class="hm-kpis">${P.ccx ? P.ccx.perf(F.ses, F.a, F.pr) : ''}</div>`; }

  /* ---------- 3 · Field pulse: two bars read against one 80% line, plus who to contact ---------- */
  const TH = 0.8;
  const meter = (segs, mark, markL) => { const t = segs.reduce((a, x) => a + x.v, 0) || 1;
    return `<div class="hm-mt"><div class="hm-mt-t">${segs.filter((x) => x.v > 0).map((x) => `<i class="${x.cls || ''}" style="flex:${x.v / t}" title="${esc(x.l + ': ' + P.num(x.v))}"></i>`).join('')}</div>${mark != null ? `<span class="hm-mk" style="left:${(mark * 100).toFixed(1)}%"><em>${esc(markL)}</em></span>` : ''}</div>`; };
  function visitStats(F) { const now = D.nowMin; const isDone = (v) => v.status === 'done' || v.status === 'inprogress';
    const vis = F.ses.filter((s) => D.beats[s.id] && D.beats[s.id].visits.length).flatMap((s) => D.beats[s.id].visits); const dueV = vis.filter((v) => v.tMin <= now);
    return { vis, done: vis.filter(isDone).length, dueV, due: dueV.length, doneDue: dueV.filter(isDone).length }; }
  function pulse(F) {
    const now = D.nowMin; const VS = visitStats(F); const vis = VS.vis, dueV = VS.dueV, doneDue = VS.doneDue, done = VS.done;
    const miss = dueV.length - doneDue, later = Math.max(0, vis.length - done - miss);
    const vr = dueV.length ? doneDue / dueV.length : 1;
    const st = (x) => x.e.st[0]; const onT = F.E.filter((x) => ['On schedule', 'Beat completed'].includes(st(x))), bh = F.E.filter((x) => st(x) === 'Behind schedule'), nin = F.E.filter((x) => st(x) === 'Not started');
    const exp = onT.length + bh.length + nin.length; const sr = exp ? onT.length / exp : 1;
    const pill = (r) => `<span class="hm-st ${r >= TH ? 'pos' : 'neg'}">${r >= TH ? 'On track' : 'Needs intervention'}</span>`;
    const hh = hm(now);
    // who to contact: not checked in first (whole beat at risk), then behind SEs with overdue priority visits, then the rest behind
    const who = nin.map((x) => ({ s: x.s, w: 3 + (x.e.prRem || 0), r: `Not checked in · ${x.e.planned} visits planned${x.e.prRem ? `, ${x.e.prRem} priority` : ''}`, m: 'You haven’t checked in yet and your beat has priority visits today. Check in now or tell me if someone needs to cover.' }))
      .concat(bh.map((x) => ({ s: x.s, w: 1 + (x.e.prOD || 0), r: `${x.e.done} of ${x.e.planned} visits done${x.e.prOD ? ` · ${x.e.prOD} priority overdue` : ` · ${esc(x.e.st[2] || '')}`}`, m: 'You are behind today’s plan. Cover your priority customers next and tell me which visits should move.' })))
      .sort((a, b) => b.w - a.w).slice(0, 3);
    const prOD = P.sum(bh, (x) => x.e.prOD || 0);
    const ai = sr >= TH && vr >= TH ? `${B(P.pct(sr))} of SEs and ${B(P.pct(vr))} of due visits are above the 80% line — no intervention needed.`
      : `${sr < TH ? `Only ${B(P.pct(sr), 'neg')} of SEs are on schedule, under the 80% line` : `${B(P.pct(sr))} of SEs are on schedule`}${nin.length ? `; ${B(P.num(nin.length))} haven’t checked in` : ''}${prOD ? `, and ${B(P.num(prOD))} priority visits are overdue` : ''}. Contact these SEs first.`;
    return `<section class="cc5 hm-card hm-pulse"><div class="hm-ch2"><h3>Field pulse</h3><span class="sub">Today, live from beat plans · as of ${hh}</span><span class="sp"></span><a class="cc-va" href="${G('#/beat?tab=execution')}">Beat Plans &amp; Field ${ic('right', 12)}</a></div>
      <div class="hm-pg">
        <div class="hm-pv">
          <a class="hm-pr" href="${G('#/beat?tab=execution')}"><div class="g"><b class="num ${sr >= TH ? '' : 'neg'}">${P.pct(sr)}</b><span>on schedule</span></div><div class="t"><div class="h"><b>SEs on schedule</b>${pill(sr)}</div>
            <ul class="st"><li><i class="ok"></i>On schedule<b class="num">${P.num(onT.length)}</b></li><li><i class="bad"></i>Behind<b class="num">${P.num(bh.length)}</b></li><li><i class="off"></i>Not checked in<b class="num">${P.num(nin.length)}</b></li></ul><span class="ft">Healthy at 80%+ · ${P.num(exp)} working today</span></div></a>
          <a class="hm-pr" href="${G('#/beat?tab=execution')}"><div class="g"><b class="num ${vr >= TH ? '' : 'neg'}">${P.pct(vr)}</b><span>of due visits done</span></div><div class="t"><div class="h"><b>Visits due by ${hh}</b>${pill(vr)}</div>
            <ul class="st"><li><i class="ok"></i>Done<b class="num">${P.num(doneDue)}</b></li><li><i class="bad"></i>Due, not done<b class="num">${P.num(miss)}</b></li><li><i class="off"></i>Later today<b class="num">${P.num(later)}</b></li></ul><span class="ft">Healthy at 80%+ · ${P.num(vis.length)} planned today</span></div></a>
        </div>
        <div class="hm-aip"><div class="hm-aip-h">${ic('sparkle', 14)}<b>Who to contact now</b></div><p>${ai}</p>
          <div class="hm-wl">${who.map((x) => `<div class="hm-w">${P.av(x.s.name, x.s.photo, 'sm')}<a class="m" href="${P.L.se(x.s.id, 'today')}"><b>${esc(x.s.name)}</b><span>${x.r}</span></a><button class="btn xs icon" data-act="call" data-se="${x.s.id}" title="Call ${esc(x.s.name)}" aria-label="Call">${P.ic('phone')}</button><button class="btn xs" data-act="modal" data-n="nudge" data-ses="${x.s.id}" data-pri="High" data-text="${esc(x.m)}">${P.ic('send')}Message</button></div>`).join('') || `<div class="hm-empty">${ic('check', 13)} Everyone is on schedule.</div>`}</div></div>
      </div></section>`;
  }

  /* ---------- 4 · Needs your attention: action cards (same data as the Needs attention page) ---------- */
  function attention(F) {
    const g = P.NA.groups(F.mine).slice(0, 4); const crit = F.mine.filter((i) => i.pri === 'critical').length;
    const lv = (gr) => (gr.list.some((i) => i.pri === 'critical') ? 'crit' : gr.list.some((i) => i.pri === 'high') ? 'warn' : 'info');
    const card = (gr) => { const f = gr.first; const od = gr.list.filter((i) => i.overdue).length; const cr = gr.list.filter((i) => i.pri === 'critical').length;
      const pts = String(f.title).split(' · '); const who = gr.k === 'issue' && pts[1] ? pts[1] : pts[0]; const href = P.NA.href({ kind: gr.k, resp: 'mine' });
      return `<div class="hm-nac"><b class="n num">${P.num(gr.n)}</b><b class="l">${esc(gr.n === 1 ? gr.meta.l : (gr.meta.many || gr.meta.l).replace(/^./, (c) => c.toUpperCase()))}</b><span class="it">${esc(who)}${gr.n > 1 ? ` +${P.num(gr.n - 1)} more` : ''}</span>
        <div class="f">${cr ? `<span class="od">${P.num(cr)} critical</span>` : od ? `<span class="od">${P.num(od)} past due</span>` : f.due ? `<span class="du">${esc(f.due)}</span>` : '<span></span>'}<a class="go" href="${href}">Review ${ic('right', 12)}</a></div></div>`; };
    return `<section class="hm-na"><div class="hm-ch2"><span class="hm-nai">${ic('alert', 14)}</span><h3>Needs your attention</h3><span class="hm-cnt">${P.num(F.mine.length)}</span>${crit ? `<span class="hm-crit">${P.num(crit)} critical</span>` : ''}<span class="sp"></span><a class="cc-va" href="${P.NA.href({ resp: 'mine' })}">View all ${ic('right', 12)}</a></div>
      <div class="hm-nag">${g.map(card).join('') || `<div class="hm-empty">${ic('check', 13)} Nothing needs you right now.</div>`}</div></section>`;
  }

  /* ---------- 5 · Sales performance drivers — one dense ranked table: what moved, by how much in ₹, and the Partnr share behind it ---------- */
  P.A.hmDv = (d) => { S.dv = d.v; };
  P.C.hmLbB = (v) => { S.lbB = v; };
  function catWin(ses) { // same windows and scaling as Command Centre "What's selling", so totals equal the KPI cards
    const key = ['today', 'yday', 'l7', 'week'].includes(P.S.f.period) ? P.S.f.period : 'mtd'; const now = D.nowMin, dom = D.now.getDate();
    const hmin = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
    const ids = new Set(ses.map((s) => s.id)); const base = D.orders.filter((o) => !o.kam && o.status !== 'Cancelled' && o.se && ids.has(o.se));
    const mAgo = (D.now.getDay() + 6) % 7, prevLen = new Date(D.now.getFullYear(), D.now.getMonth(), 0).getDate();
    const W = { today: [(o) => o.daysAgo === 0 && hmin(o.time) <= now, (o) => o.daysAgo === 7 && hmin(o.time) <= now, 'today', 'lwd'], yday: [(o) => o.daysAgo === 1, (o) => o.daysAgo === 8, 'yday', null], l7: [(o) => o.daysAgo <= 6, (o) => o.daysAgo >= 7 && o.daysAgo <= 13, 'l7', 'l7prev'], week: [(o) => o.daysAgo <= mAgo, (o) => o.daysAgo >= 7 && o.daysAgo <= mAgo + 7, 'week', 'lweek'], mtd: [(o) => o.daysAgo < dom, (o) => o.daysAgo >= prevLen && o.daysAgo < prevLen + dom, 'mtd', 'pmtd'] }[key];
    const cur = base.filter(W[0]), prv = base.filter(W[1]); const val = (xs, f) => P.sum(xs, (o) => (o.lines || []).reduce((a, l) => a + (f(l) ? l.qty * l.price : 0), 0));
    const fac = P.tot(ses, 'gmv', W[2]) / (val(cur, () => true) || 1); const facP = W[3] ? P.tot(ses, 'gmv', W[3]) / (val(prv, () => true) || 1) : fac;
    const sk = (l) => D.skuById[l.sku] || {};
    const PCx = P.prodCat; /* 7 Dec audit: the Products page's categories */ return (PCx ? PCx.list().map((n) => ({ id: n, name: n })) : D.categories).map((c) => { const inC = (l) => (PCx ? PCx.of(sk(l)) === c.id : sk(l).cat === c.id); const a = val(cur, inC) * fac, b = val(prv, inC) * facP, pa = val(cur, (l) => inC(l) && sk(l).partnr) * fac, pb = val(prv, (l) => inC(l) && sk(l).partnr) * facP;
      return { id: c.id, l: c.name, a, b, d: a - b, ch: b ? a / b - 1 : null, sh: a ? pa / a : 0, shP: b ? pb / b : 0, pa }; }).filter((x) => x.a > 0 || x.b > 0);
  }
  function drivers(F) {
    const pr = F.pr; const ses = F.ses; const v = 'cat'; /* header with the Categories / Dark stores switch removed (13 Nov) */ const ag = F.a.cur, ap = F.a.cmp; const shT = ag.tgt ? ag.ptgt / ag.tgt : 0;
    const pc = (x) => (x == null ? '—' : `${x >= 0 ? '▲' : '▼'} ${Math.abs(x * 100).toFixed(0)}%`); const sg = (x) => `${x < 0 ? '−' : '+'}${P.inr(Math.abs(x))}`;
    const shCell = (sh, t) => `<span class="sh"><span class="tr"><i style="width:${Math.min(100, sh * 100 / Math.max(0.3, t * 1.6)).toFixed(1)}%" class="${sh >= t ? 'ok' : 'lo'}"></i>${t ? `<u style="left:${(t * 100 / Math.max(0.3, t * 1.6)).toFixed(1)}%"></u>` : ''}</span><b class="${sh >= t ? '' : 'neg'}">${P.pct(sh, 0)}</b></span>`;
    let head, rows, sum;
    if (v === 'cat') {
      const C = catWin(ses).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)); const mx = Math.max(1, ...C.map((x) => Math.max(x.a, x.b)));
      const drag = C.filter((x) => x.d < 0).sort((a, b) => a.d - b.d)[0], lift = C.filter((x) => x.d > 0).sort((a, b) => b.d - a.d)[0];
      sum = [[`Sales ${esc(pr.cmpL)}`, `${P.inr(ag.gmv)} <em class="${ag.gmv >= ap.gmv ? 'pos' : 'neg'}">${pc(P.chg(ag.gmv, ap.gmv))}</em>`], ['Partnr share', `${P.pct(ag.gmv ? ag.partnr / ag.gmv : 0, 1)} <em>target ${P.pct(shT, 0)}</em>`], ['Biggest lift', lift ? `${esc(lift.l)} <em class="pos">${sg(lift.d)}</em>` : '—'], ['Biggest drag', drag ? `${esc(drag.l)} <em class="neg">${sg(drag.d)}</em>` : '—']];
      head = '<span>Category</span><span>Sales · Partnr / other brands</span><span class="r">Sales</span><span class="r">Change</span><span>Partnr share</span><span class="r">₹ impact</span>';
      rows = C.map((x) => `<a class="dr" href="${G('#/products?view=subcategory&cat=' + x.id)}"><span class="nm">${esc(x.l)}</span><span class="mb"><span class="bar" style="width:${(x.a / mx * 100).toFixed(1)}%"><i class="p" style="flex:${x.pa}"></i><i class="o" style="flex:${Math.max(0, x.a - x.pa)}"></i></span><u style="left:${(x.b / mx * 100).toFixed(1)}%" title="${esc(pr.cmpL)}: ${P.inr(x.b)}"></u></span><b class="r num">${P.inr(x.a)}</b><span class="r ch ${x.ch == null ? '' : x.ch >= 0 ? 'pos' : 'neg'}">${pc(x.ch)}</span>${shCell(x.sh, shT)}<b class="r num ${x.d >= 0 ? 'pos' : 'neg'}">${sg(x.d)}</b></a>`).join('');
    } else {
      const S0 = Object.entries(P.groupBy(ses, (s) => s.store)).map(([id, xs]) => { const g = P.tot(xs, 'gmv', pr.cur), t = P.tot(xs, 'tgt', pr.cur), p = P.tot(xs, 'partnr', pr.cur), b = P.tot(xs, 'gmv', pr.cmp); return { id, n: xs.length, g, t, p, b, sh: g ? p / g : 0, gap: g - t, pace: t ? g / t : null }; }).sort((a, b) => a.gap - b.gap);
      const behind = S0.filter((x) => x.gap < 0); const mx = Math.max(1, ...S0.map((x) => Math.max(x.g, x.t)));
      sum = [['Dark stores behind', `${P.num(behind.length)} <em>of ${P.num(S0.length)}</em>`], ['Total shortfall', `<em class="neg">${sg(P.sum(behind, 'gap'))}</em>`], ['Furthest behind', behind[0] ? `${esc(P.storeName(behind[0].id).replace(/ \(.*\)/, ''))} <em class="neg">${P.pct(behind[0].pace)}</em>` : '—'], ['Partnr share', `${P.pct(ag.gmv ? ag.partnr / ag.gmv : 0, 1)} <em>target ${P.pct(shT, 0)}</em>`]];
      head = '<span>Dark store</span><span>Sales vs target due by now</span><span class="r">Sales</span><span class="r">Of target</span><span>Partnr share</span><span class="r">Gap</span>';
      rows = S0.slice(0, 8).map((x) => `<a class="dr" href="${G('#/analytics?view=store&focus=' + x.id)}"><span class="nm">${esc(P.storeName(x.id).replace(/ \(.*\)/, ''))}<em>${P.num(x.n)} SE${x.n === 1 ? '' : 's'}</em></span><span class="mb"><span class="bar t" style="width:${(x.g / mx * 100).toFixed(1)}%"><i class="${x.pace >= 0.98 ? 'ok' : x.pace >= 0.9 ? 'wn' : 'lo'}" style="flex:1"></i></span><u style="left:${(x.t / mx * 100).toFixed(1)}%" title="Target due by now ${P.inr(x.t)}"></u></span><b class="r num">${P.inr(x.g)}</b><span class="r ch ${x.pace >= 0.98 ? 'pos' : 'neg'}">${P.pct(x.pace)}</span>${shCell(x.sh, shT)}<b class="r num ${x.gap >= 0 ? 'pos' : 'neg'}">${sg(x.gap)}</b></a>`).join('');
    }
    const seg = `<div class="hm-seg" role="tablist"><button class="${v === 'cat' ? 'on' : ''}" data-act="hmDv" data-v="cat">Categories</button><button class="${v === 'store' ? 'on' : ''}" data-act="hmDv" data-v="store">Dark stores</button></div>`;
    return `<section class="cc5 hm-card hm-drv">
      <div class="hm-dsum">${sum.map(([l, x]) => `<div><span>${l}</span><b>${x}</b></div>`).join('')}</div>
      <div class="hm-dt"><div class="dh">${head}</div>${rows || '<div class="hm-empty">No sales in this period.</div>'}</div>
      <div class="hm-dk">${v === 'cat' ? `<span><i class="p"></i>Partnr</span><span><i class="o"></i>Other brands</span><span><u></u>${esc(pr.cmpL.replace(/^vs /, ''))}</span><span><u class="t"></u>Partnr target mix ${P.pct(shT, 0)}</span>` : `<span><u></u>Target due by now</span><span><u class="t"></u>Partnr target mix ${P.pct(shT, 0)}</span>`}</div></section>`;
  }
  /* ---------- 6 · Customer opportunities — framed for the Manager: where the ₹ is, who holds it, and the lever only a Manager can pull ---------- */
  const MECH = 'mec\u200bhanics'; // the app-wide label maps “mechanics” to “customers”; the Manager asked for “mechanics” here
  function customers(F) {
    const grp = (ms) => Object.entries(P.groupBy(ms.filter((m) => m.se && D.seById[m.se]), (m) => m.se)).map(([id, l]) => ({ s: D.seById[id], n: l.length })).sort((a, b) => b.n - a.n);
    const conc = (g, tot) => (tot ? P.sum(g.slice(0, 5), 'n') / tot : 0);
    const topCity = (ms) => { const c = Object.entries(P.groupBy(ms, (m) => (D.seById[m.se] || {}).city || m.city)).sort((a, b) => b[1].length - a[1].length)[0]; return c ? { n: c[1].length, name: (D.cityById[c[0]] || {}).name || c[0] } : null; };
    const cl = new Set(F.ses.map((s) => s.cluster));
    const draft = (D.campaigns || []).find((c) => c.status === 'Draft' && /first/i.test(c.name + ' ' + (c.offer || '')) && (c.scope || []).some((k) => cl.has(k)));
    const O = [];
    if (F.ro.due.length) { const g = grp(F.ro.due); const ms = F.ro.due; O.push({ k: 'reorder', t: 'Repeat orders overdue', ms, v: P.sum(ms, 'aov'), vl: 'usual orders at risk', g,
      ai: `${B(P.num(F.ro.unplanned.length))} have no visit planned — add them as priority stops`,
      btn: `<button class="btn xs" data-act="drawer" data-n="hmAct" data-k="cu-reorder">${S.done['cu-reorder'] ? `${ic('check', 12)}Added to beats` : 'Add to SE beats'}</button>`,
      rec: { title: 'Add overdue repeat buyers to tomorrow’s beats', msg: 'Your customers below are past their usual reorder. They are now priority stops on tomorrow’s beat: call them first thing and ask for the reorder.' } }); }
    if (F.firstP.length) { const g = grp(F.firstP); const ms = F.firstP; const tc = topCity(ms); O.push({ k: 'first', t: 'First orders pending', ms, v: P.sum(ms, 'aov'), vl: 'expected first orders', g,
      ai: draft ? `${B(esc(draft.name))} is drafted${draft.offer ? ` (${esc(String(draft.offer).replace(/ \(proposed\)/, ''))})` : ''} — submit it` : `${tc ? `Most in ${B(esc(tc.name))} (${P.num(tc.n)})` : ''} · no first-order offer is live`,
      btn: `<button class="btn xs" data-act="modal" data-n="campaignNew" ${draft ? `data-id="${draft.id}"` : ''}>${draft ? 'Review campaign' : 'Launch campaign'}</button>` }); }
    if (F.react.length) { const g = grp(F.react); const ms = F.react; const tc = topCity(ms); O.push({ k: 'react', t: 'Lapsed ' + MECH + ' to win back', ms, v: P.sum(ms, 'oppValue'), vl: 'win-back value', g,
      ai: (() => { const rr = P.sum(F.ses, (s) => s.p.mtd.react) / Math.max(1, P.sum(F.ses, (s) => s.target.react / D.monthDays * D.elapsedDays)); return `${tc ? `Most in ${B(esc(tc.name))} (${P.num(tc.n)})` : ''} · reactivations at ${B(P.pct(rr), rr < 0.9 ? 'neg' : '')} of target`; })(),
      btn: `<button class="btn xs" data-act="raOpen" data-k="react">Plan reactivation drive</button>` }); }
    O.forEach((o) => { if (o.rec) REC['cu-' + o.k] = { title: o.rec.title, why: `${P.num(o.ms.length)} ${MECH} · ${P.inr(o.v)} ${o.vl}.`, ses: o.g.map((x) => x.s), cnt: (s) => `${(o.g.find((x) => x.s === s) || {}).n || 0} ${MECH}`, msg: o.rec.msg, href: G('#/mechanics?tab=all&opp=' + o.k), hrefL: 'Customers & Opportunities' }; });
    const top = O.slice().sort((a, b) => b.v - a.v)[0];
    const HREF = { reorder: 'reorder', first: 'first', react: 'reactivation' };
    return `<section class="hm-ai-sec hm-cust"><div class="hm-ch2"><h3 class="hm-ai-h">${ic('sparkle', 16)}Customer opportunities</h3><span class="hm-ai-tag">AI ranked by ₹</span><span class="sp"></span><b class="hm-cv num">${P.inr(P.sum(O, 'v'))}<small> open</small></b></div>
      <div class="hm-co3">${O.map((o) => `<div class="hm-co"><div class="hd"><span class="t">${o.t}</span>${top && o.k === top.k ? `<span class="pick">${ic('sparkle', 11)}Biggest</span>` : ''}</div>
        <div class="kv"><b class="num">${P.num(o.ms.length)}</b><span>${MECH}</span><span class="rv"><b class="num">${P.inr(o.v)}</b><em>${esc(o.vl)}</em></span></div>
        <div class="ow" title="${esc(o.g.slice(0, 5).map((x) => x.s.name + ' (' + x.n + ')').join(', '))}">${o.g.slice(0, 4).map((x) => P.av(x.s.name, x.s.photo, 'xs')).join('')}<span>${P.num(o.g.length)} SEs responsible</span></div>
        <p class="ai">${ic('sparkle', 12)}<span>${o.ai}</span></p>
        <div class="b">${o.btn}<a class="linkbtn" href="${G('#/mechanics?tab=all&opp=' + HREF[o.k])}">See ${MECH}</a></div></div>`).join('') || '<div class="hm-empty">No open customer opportunities.</div>'}</div></section>`;
  }

  /* ---------- 7 · Campaigns (Command Centre card + AI) · Incentives leaderboard ---------- */
  const dOf = (t) => { const m = /(\d+)\s+([A-Za-z]{3})/.exec(t || ''); if (!m) return null; const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(m[2]); return M < 0 ? null : new Date(D.now.getFullYear(), M, +m[1]); };
  const aiStrip = (a) => (a && a.what ? `<div class="hm-ais">${ic('sparkle', 14)}<div><b>${a.what}</b></div>${a.attrs ? `<button class="btn xs" ${a.attrs}>${P.ic(a.label === 'Open' ? 'out' : 'send')}${esc(a.label === 'Open' ? 'Open' : a.label || 'Nudge')}</button>` : ''}</div>` : '');
  const addAI = (html, a) => { const i = html.lastIndexOf('</section>'); return i < 0 ? html : html.slice(0, i) + aiStrip(a) + html.slice(i); };
  function campInc(F) {
    const camp = addAI(P.ccx.campaigns(F.ses), P.ccx.asks().camp);
    P.ccx.incentives(F.ses); const inc = P.ccx.asks().inc;
    // Leaderboard: pick the basis (projected payout, OPD, Partnr GMV, total GMV, new customers); podium for the top 3, then ranks 4–7; ▲▼ vs last week on the same basis
    const BASIS = [['payout', 'Projected payout'], ['opd', 'Orders per day (OPD)'], ['partnr', 'Partnr GMV'], ['gmv', 'Retail GMV'], ['newc', 'New customers']];
    const bk = BASIS.some((b) => b[0] === S.lbB) ? S.lbB : 'payout'; const wd = Math.max(1, D.week.day || 1);
    const val = (s) => (bk === 'payout' ? (s.payout && s.payout.comps ? ['order', 'partnr', 'ft'].reduce((a, k) => a + ((s.payout.comps[k] || {}).p || 0), 0) : 0) : bk === 'opd' ? P.pv(s, 'orders', 'week') / wd : bk === 'newc' ? P.pv(s, 'newc', 'week') + P.pv(s, 'react', 'week') : P.pv(s, bk, 'week'));
    const lastV = (s) => { const w = s.lastWeek || {}; return bk === 'payout' ? s.lastPayout : bk === 'opd' ? w.opd : bk === 'newc' ? w.newreact : w[bk]; };
    const fmtV = (v) => (bk === 'payout' || bk === 'partnr' || bk === 'gmv' ? P.inr(v) : bk === 'opd' ? v.toFixed(1) : P.num(v));
    const unit = { payout: 'projected', opd: 'orders / day', partnr: 'Partnr GMV', gmv: 'total GMV', newc: 'new + reactivated' }[bk];
    const LB = F.ses.map((s) => ({ s, v: val(s) })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v);
    const lastRk = {}; F.ses.filter((s) => lastV(s) != null).slice().sort((a, b) => (lastV(b) || 0) - (lastV(a) || 0)).forEach((s, i) => { lastRk[s.id] = i + 1; });
    const mv = (x, i) => { const r0 = lastRk[x.s.id]; if (!r0) return ''; const d = r0 - (i + 1); return d > 0 ? `<span class="mv up" title="Up ${d} from last week">▲${d}</span>` : d < 0 ? `<span class="mv dn" title="Down ${-d} from last week">▼${-d}</span>` : '<span class="mv" title="Same as last week">–</span>'; };
    const pod = (x, i) => x ? `<a class="pd p${i + 1}" href="${P.L.se(x.s.id, 'incentives')}">${i === 0 ? '<span class="cr"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5L3 7z"/></svg></span>' : ''}<span class="ph">${P.av(x.s.name, x.s.photo, '')}<em>${i + 1}</em></span><b class="nm">${esc(x.s.name.split(' ')[0])} ${esc((x.s.name.split(' ')[1] || '')[0] || '')}.</b><b class="am num">${fmtV(x.v)}</b><span class="cr2">${esc(unit)}</span>${mv(x, i)}<span class="bs"></span></a>` : '';
    const lb = `<section class="cc5 s6 hm-lb"><div class="hm-ch2"><h3>This week’s incentives</h3><span class="sp"></span>${P.ddF('hm-lbb', 'Rank by', BASIS, bk, 'hmLbB', { on: bk !== 'payout' })}<a class="cc-va" href="#/incentives">View all ${ic('right', 12)}</a></div>
      ${LB.length ? `<div class="hm-pod">${pod(LB[1], 1)}${pod(LB[0], 0)}${pod(LB[2], 2)}</div>
      <ol class="hm-lbr" start="4">${LB.slice(3, 7).map((x, k) => `<li><a href="${P.L.se(x.s.id, 'incentives')}"><span class="rk">${k + 4}</span>${P.av(x.s.name, x.s.photo, 'sm')}<b class="nm">${esc(x.s.name)}</b>${mv(x, k + 3)}<b class="num pv">${fmtV(x.v)}</b></a></li>`).join('')}</ol>` : '<div class="hm-empty">No results for this week yet.</div>'}
      ${aiStrip(inc)}</section>`;
    return `<div class="c5-row hm-ci">${camp}${lb}</div>`;
  }

  function render() {
    if (P.ccx) P.ccx.reset(); const F = facts();
    return `<div class="hm">${attention(F)}${kpis(F)}${pulse(F)}${drivers(F)}${customers(F)}${campInc(F)}</div>`;
  }
  P.css(`
  .hm{display:flex;flex-direction:column;gap:20px}
  .hm .hm-empty{font-size:12.5px;color:#6d7794;padding:6px 0;display:flex;align-items:center;gap:6px;list-style:none}
  .hm a:hover,.hm a:hover *{text-decoration:none!important}.hm .hm-w .m:hover b{text-decoration:underline!important}
  .hm .c5-askb{display:none!important}.hm .hm-kpis .c5-ai-sum{display:none!important}
  .hm-ch2{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.hm-ch2 h3{margin:0;font-size:15px;font-weight:600;color:#14224a}.hm-ch2 .sub{font-size:12px;color:#6d7794}
  .hm-card{padding:18px 20px!important;display:flex;flex-direction:column;gap:14px}
  .hm-st{display:inline-flex;align-items:center;height:20px;padding:0 8px;border-radius:999px;font-size:11px;font-weight:600;background:#fdf1dc;color:#b45309}.hm-st.pos{background:#e3f4ea;color:#0b7a47}.hm-st.neg{background:#fde4e1;color:#c0322a}
  .hm-done{display:inline-flex!important;align-items:center;gap:4px;font-size:11.5px!important;font-weight:600;color:#0b7a47!important}
  /* AI briefing: one gradient surface, three columns split by hairlines — no boxes inside */
  .hm-brief{border-radius:14px;padding:16px 20px 18px;border:1.5px solid transparent;background:var(--ai-fill) padding-box,var(--ai-border,linear-gradient(110deg,#d9cdf7,#f3dfb0)) border-box;display:flex;flex-direction:column;gap:10px}
  .hm-bh{display:flex;align-items:center;gap:10px}.hm-bh h3{margin:0;display:flex;align-items:center;gap:8px;font-size:16px;font-weight:600;color:#14224a}.hm-bh h3 svg{color:#7c4ddb}.hm-upd{font-size:12px;color:#8a7fb3}
  .hm-sw{display:inline-flex;padding:3px;border-radius:999px;background:rgba(255,255,255,.75);border:1px solid #e3dbf7}.hm-sw button{border:0;background:none;font:inherit;font-size:12.5px;font-weight:500;color:#5b6478;height:26px;padding:0 12px;border-radius:999px;cursor:pointer}.hm-sw button.on{background:#fff;color:#3f2fa8;font-weight:600;box-shadow:0 1px 3px rgba(20,34,74,.12)}
  .hm-concl{margin:0;font-size:15px;line-height:1.5;color:#14224a}.hm-concl b{font-weight:600}.hm-concl b.neg{color:#c0322a}
  .hm-g3{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr) minmax(0,1.1fr);margin-top:4px;padding-top:12px;border-top:1px solid rgba(124,77,219,.14)}
  .hm-gc{min-width:0;padding:0 20px;display:flex;flex-direction:column;gap:8px}.hm-gc:first-child{padding-left:0}.hm-gc:last-child{padding-right:0}.hm-gc+.hm-gc{border-left:1px solid rgba(124,77,219,.14)}
  .hm-gc h4{margin:0;display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#6a4fd0}.hm-gc h4 .cnt{margin-left:auto;font-size:11.5px;font-weight:500;letter-spacing:0;text-transform:none;color:#8a93a8}.hm-gc h4 .tag{font-size:10.5px;font-weight:600;letter-spacing:0;text-transform:none;color:#6a4fd0;background:rgba(255,255,255,.8);border:1px solid #e3dbf7;border-radius:999px;padding:1px 7px}
  .hm-ln,.hm-tl,.hm-do{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
  .hm-ln li{display:flex;gap:10px;align-items:flex-start}.hm-ln li>i{flex:none;width:7px;height:7px;border-radius:50%;background:#aab2c5;margin-top:6px}.hm-ln li.pos>i{background:#17895c}.hm-ln li.neg>i{background:#d4483f}
  .hm-ln li>div,.hm-tl li>div,.hm-do li>div{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1}
  .hm-g3 b{font-size:13px;font-weight:600;color:#14224a;line-height:1.4}.hm-g3 li>div>span{font-size:12.5px;color:#5b6478;line-height:1.4}
  .hm-tl li{display:flex;gap:10px;align-items:flex-start}.hm-tl .n{flex:none;width:20px;height:20px;border-radius:50%;background:#3f2fa8;color:#fff;font-size:11px;font-weight:700;display:grid;place-items:center;margin-top:1px}.hm-tl li.dn .n{background:#17895c}.hm-tl li.dn b{color:#5b6478}
  .hm-tl em{display:flex;align-items:center;font-style:normal;font-size:11.5px;color:#8a93a8;margin-top:3px}.hm-tl em img{width:18px;height:18px;border-radius:50%;border:1.5px solid #fff;margin-right:-5px}.hm-tl em img:last-of-type{margin-right:6px}
  .hm-dc{flex:none;width:26px;height:26px;border-radius:50%;border:1px solid #dcd6ee;background:rgba(255,255,255,.9);color:#a49bc4;display:grid;place-items:center;cursor:pointer;padding:0}.hm-dc:hover{border-color:#b9acec;color:#6a4fd0}.hm-dc.on{background:#17895c;border-color:#17895c;color:#fff}
  .hm-more{align-self:flex-start;display:inline-flex;align-items:center;gap:3px;font-size:12.5px;font-weight:600;color:#3f2fa8}
  .hm-do li{display:flex;gap:12px;align-items:center;padding-bottom:10px;border-bottom:1px dashed rgba(124,77,219,.16)}.hm-do li:last-child{border-bottom:0;padding-bottom:0}.hm-do .btn{flex:none;min-width:96px;justify-content:center}.hm-do li.dn b{color:#5b6478}
  .hm-do li.prep b{color:#3f2fa8}
  /* drawers */
  .hm-dw-ai{display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border-radius:10px;background:var(--ai-fill,#f7f3ff);border:1px solid #e6dcfb;font-size:13px;color:#14224a;margin-bottom:12px}.hm-dw-ai svg{color:#7c4ddb;margin-top:2px}
  .hm-dw-h{display:flex;justify-content:space-between;font-size:12.5px;font-weight:600;color:#3b4560;margin:4px 0 6px}.hm-dw-h>span{font-weight:400;color:#6d7794}.hm-dw-l .li{cursor:pointer}.hm-dw-l input{margin-right:4px}
  .hm-tpd{padding:12px 0;border-bottom:1px solid #eef0f4}.hm-tpd .h{display:flex;align-items:center;gap:8px}.hm-tpd .n{width:22px;height:22px;border-radius:50%;background:#3f2fa8;color:#fff;font-size:11.5px;font-weight:700;display:grid;place-items:center}.hm-tpd p{margin:6px 0;font-size:13px;color:#3b4560}.hm-tpd dl{margin:0 0 8px;display:grid;gap:6px}.hm-tpd dl>div{display:grid;grid-template-columns:130px 1fr;gap:8px}.hm-tpd dt{font-size:12px;color:#6d7794}.hm-tpd dd{margin:0;font-size:13px;color:#14224a}
  /* KPI cards come from Command Centre */
  .hm-kpis{display:flex;flex-direction:column;gap:16px}
  .hm .c5-ai-sum{align-items:center!important;flex-wrap:nowrap!important}.hm .c5-ai-sum>span:first-of-type{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hm .c5-ai-sum>span:first-of-type *{white-space:nowrap}.hm .c5-ai-sum .c5-sum-ask{display:none!important}.hm .c5-ai-sum>span:first-of-type{max-width:none!important}
  /* field pulse */
  .hm-pg{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:20px;align-items:stretch}
  .hm-pv{display:flex;flex-direction:column;gap:10px}
  .hm-pr{flex:1;display:grid;grid-template-columns:150px minmax(0,1fr);gap:20px;align-items:center;padding:12px 18px;border:1px solid #eef0f4;border-radius:12px;background:#fff;text-decoration:none!important;color:inherit}.hm-pr:hover{border-color:#d6deee}
  .hm-pr .g{display:flex;flex-direction:column;gap:2px;padding-right:20px;border-right:1px solid #eef0f4}.hm-pr .g b{font-size:34px;font-weight:600;color:#14224a;line-height:1.1;letter-spacing:-.02em}.hm-pr .g b.neg{color:#c0322a}.hm-pr .g span{font-size:12.5px;color:#6d7794}
  .hm-pr .t{display:flex;flex-direction:column;gap:8px;min-width:0}.hm-pr .h{display:flex;align-items:center;justify-content:space-between;gap:8px}.hm-pr .h b{font-size:14px;font-weight:600;color:#14224a}
  .hm-pr .st{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.hm-pr .st li{display:flex;flex-direction:column;gap:2px;font-size:12px;color:#6d7794;padding-left:12px;position:relative}.hm-pr .st li i{position:absolute;left:0;top:4px;width:7px;height:7px;border-radius:2px}.hm-pr .st li i.ok{background:#3d63b8}.hm-pr .st li i.bad{background:#e07a72}.hm-pr .st li i.off{background:#c9cfdb}.hm-pr .st b{font-size:18px;font-weight:600;color:#14224a}
  .hm-pr .ft{display:flex;align-items:center;gap:6px;font-size:11.5px;color:#8a93a8}.hm-pr .ft i{width:7px;height:7px;border-radius:50%;background:#14224a}
  .hm-aip{display:flex;flex-direction:column;gap:8px;padding:14px 16px;border-radius:12px;border:1.5px solid transparent;background:var(--ai-fill) padding-box,var(--ai-border,linear-gradient(110deg,#d9cdf7,#f3dfb0)) border-box}
  .hm-aip-h{display:flex;align-items:center;gap:7px}.hm-aip-h svg{color:#7c4ddb}.hm-aip-h b{font-size:13.5px;font-weight:600;color:#14224a}
  .hm-aip>p{margin:0;font-size:12.5px;line-height:1.5;color:#3b4560}.hm-aip>p b{color:#14224a;font-weight:600}.hm-aip>p b.neg{color:#c0322a}
  .hm-aip{gap:10px!important;padding:16px 18px!important}.hm-wl{flex:1;display:flex;flex-direction:column;justify-content:space-between;margin-top:4px}.hm-w{flex:1;display:flex;align-items:center;gap:12px;padding:12px 0;border-top:1px solid rgba(124,77,219,.12)}.hm-w .m{gap:2px}.hm-w img.av{width:30px;height:30px;border-radius:50%;flex:none}
  .hm-w .m{flex:1;min-width:0;display:flex;flex-direction:column;text-decoration:none;color:inherit}.hm-w .m b{font-size:13px;font-weight:600;color:#14224a}.hm-w .m:hover b{text-decoration:underline}.hm-w .m span{font-size:12px;color:#5b6478;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hm-w .btn{flex:none;display:inline-flex;align-items:center;gap:4px}
  /* needs your attention — Recommended-actions cards on a red wash */
  .hm-na{border-radius:14px;padding:16px 18px 18px;border:1px solid #f3d6d2;background:radial-gradient(60% 120% at 0% 0%,rgba(229,83,75,.11) 0%,rgba(229,83,75,.03) 55%,rgba(229,83,75,0) 85%),radial-gradient(55% 120% at 100% 100%,rgba(240,128,100,.12) 0%,rgba(240,128,100,0) 75%),#fff;display:flex;flex-direction:column;gap:14px}
  .hm-nai{width:28px;height:28px;border-radius:8px;background:#fde4e1;color:#c0322a;display:grid;place-items:center}
  .hm-cnt{min-width:20px;height:20px;padding:0 7px;border-radius:10px;background:#14224a;color:#fff;font-size:11.5px;font-weight:700;display:inline-grid;place-items:center}.hm-crit{font-size:11.5px;font-weight:600;color:#c0322a;background:#fde4e1;border-radius:999px;padding:2px 8px}
  .hm-nag{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
  .hm-nac{display:flex;flex-direction:column;gap:2px;padding:2px 20px;min-width:0}.hm-nac:first-child{padding-left:0}.hm-nac:last-child{padding-right:0}.hm-nac+.hm-nac{border-left:1px solid rgba(220,120,110,.22)}
  .hm-nac .n{font-size:26px;font-weight:600;color:#14224a;line-height:1.15}.hm-nac .l{font-size:13.5px;font-weight:600;color:#14224a;line-height:1.35}
  .hm-nac .it{font-size:12.5px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .hm-nac .f{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px}.hm-nac .od{font-size:12px;font-weight:600;color:#c0322a}.hm-nac .du{font-size:12px;color:#6d7794}
  .hm-nac .go{display:inline-flex;align-items:center;gap:3px;font-size:12.5px;font-weight:600;color:#163a7f;text-decoration:none}.hm-nac .go:hover{text-decoration:underline}
  /* sales drivers */
  .hm-chips{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 6px}.hm-chips button{height:28px;padding:0 12px;border-radius:999px;border:1px solid #dfe3ec;background:#fff;font:inherit;font-size:12.5px;color:#3b4560;cursor:pointer}.hm-chips button.on{background:#14224a;border-color:#14224a;color:#fff;font-weight:600}
  .hm-aic{padding:18px 20px!important;display:flex;flex-direction:column;gap:12px;border:1.5px solid transparent!important;background:var(--ai-fill) padding-box,var(--ai-border,linear-gradient(110deg,#d9cdf7,#f3dfb0)) border-box!important}
  .hm-f{display:flex;flex-direction:column;gap:3px;padding-top:12px;border-top:1px solid rgba(124,77,219,.14)}.hm-f .t{margin:0;font-size:13.5px;line-height:1.4;color:#14224a}.hm-f .t b{font-weight:600}.hm-f .t b.neg,.hm-f .d b.neg{color:#c0322a}.hm-f .d{margin:0;font-size:12.5px;line-height:1.45;color:#5b6478}.hm-f .d b{color:#14224a;font-weight:600}.hm-f a{align-self:flex-start;display:inline-flex;align-items:center;gap:3px;font-size:12px;font-weight:600;color:#3f2fa8;text-decoration:none;margin-top:2px}
  .hm-aic{gap:10px!important}.hm-tile{display:flex;flex-direction:column;gap:7px;padding:12px 14px;border-radius:10px;background:rgba(255,255,255,.85);border:1px solid #ece6fb;text-decoration:none;color:inherit}.hm-tile:hover{border-color:#cdbff3}
  .hm-tile .lb{font-size:10.5px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:#8a7fb3}
  .hm-tile .hd{display:flex;align-items:baseline;justify-content:space-between;gap:8px}.hm-tile .hd b{font-size:14px;font-weight:600;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hm-tile .hd em{font-style:normal;font-size:18px;font-weight:600;white-space:nowrap}.hm-tile .hd em small{font-size:11px;font-weight:500;color:#8a93a8;margin-left:1px}.hm-tile .neg{color:#c0322a}.hm-tile .pos{color:#0b7a47}
  .hm-hb{display:grid;grid-template-columns:78px minmax(0,1fr) 64px;gap:8px;align-items:center;font-size:11.5px;color:#5b6478}.hm-hb .tr{height:6px;border-radius:99px;background:#f1f2f6;overflow:hidden}.hm-hb .tr i{display:block;height:100%;border-radius:99px}.hm-hb .tr i.n{background:#e07a72}.hm-hb .tr i.p{background:#5cb88e}.hm-hb b{text-align:right;font-size:12px;font-weight:600}.hm-hb>span:first-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .hm-tile .sep{height:1px;background:#f1f2f6;margin:1px 0}
  .hm-sh .tr{position:relative;display:block;height:8px;border-radius:99px;background:#f1f2f6}.hm-sh .tr i{display:block;height:100%;border-radius:99px;background:linear-gradient(180deg,#f9cfa6 0%,#efa266 100%)}.hm-sh .tr i.nv{background:#3d63b8}.hm-sh .tr u{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:#14224a;border-radius:2px}
  .hm-sh .ax{display:flex;justify-content:space-between;margin-top:5px;font-size:11.5px;color:#6d7794}.hm-sh .ax b{font-weight:600;color:#14224a}.hm-sh .ax b.neg{color:#c0322a}
  .hm-cv{font-size:18px;font-weight:600;color:#14224a;margin-right:14px}.hm-cv small{font-size:12px;font-weight:500;color:#6d7794}
  .hm-cs{display:flex;gap:3px;height:8px;border-radius:99px;overflow:hidden}.hm-cs i{display:block;height:100%}
  .hm-co .hd i{width:8px;height:8px;border-radius:2px;flex:none}.hm-co .kv{display:flex;align-items:baseline;gap:6px}.hm-co .kv span{font-size:12px;color:#8a93a8}.hm-co .kv .rv{margin-left:auto;font-size:18px}
  .hm-co .ow{display:flex;align-items:center}.hm-co .ow img{width:22px;height:22px;border-radius:50%;border:2px solid #fff;margin-right:-6px}.hm-co .ow>span{margin-left:12px;font-size:12px;color:#6d7794}
  .hm-co .b .btn{display:inline-flex;align-items:center;gap:4px}
  .hm-pod{display:grid;grid-template-columns:1fr 1.1fr 1fr;align-items:end;gap:10px;padding-top:6px}
  .hm-pod .pd{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;text-decoration:none;color:inherit;text-align:center}
  .hm-pod .ph{position:relative;margin-bottom:4px}.hm-pod .ph img{width:48px;height:48px;border-radius:50%;border:3px solid #d5dae4;box-sizing:border-box}.hm-pod .p1 .ph img{width:62px;height:62px;border-color:#f5c542}.hm-pod .p3 .ph img{border-color:#e7b48a}
  .hm-pod .ph em{position:absolute;right:-4px;bottom:-4px;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:11px;font-weight:700;background:#d5dae4;color:#3b4560;border:2px solid #fff}.hm-pod .p1 .ph em{background:#f5c542;color:#5c4100}.hm-pod .p3 .ph em{background:#e7b48a;color:#5c3214}
  .hm-pod .cr{color:#e2a400;margin-bottom:-2px}
  .hm-pod .nm{font-size:13px;font-weight:600;color:#14224a}.hm-pod .am{font-size:17px;font-weight:700;color:#14224a}.hm-pod .p1 .am{font-size:20px}.hm-pod .cr2{font-size:11px;color:#6d7794}
  .hm-pod .mv{position:absolute;top:0;right:8px}
  .hm-pod .bs{display:block;width:100%;margin-top:8px;border-radius:10px 10px 0 0;background:linear-gradient(180deg,#eef1f7,#f8f9fb)}.hm-pod .p1 .bs{height:46px;background:linear-gradient(180deg,#fdf0c8,#fffaf0)}.hm-pod .p2 .bs{height:30px}.hm-pod .p3 .bs{height:18px;background:linear-gradient(180deg,#f8e3d3,#fdf7f2)}
  .hm-pod .pd:hover .nm{text-decoration:underline}
  .mv{font-size:11px;font-weight:700;color:#8a93a8}.mv.up{color:#0b7a47}.mv.dn{color:#c0322a}
  .hm-lbr{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;border-top:1px solid #eef0f4}
  .hm-lbr a{display:grid;grid-template-columns:22px 28px minmax(0,1fr) 36px 84px;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #f1f2f6;text-decoration:none;color:inherit}.hm-lbr li:last-child a{border-bottom:0}
  .hm-lbr .rk{font-size:12.5px;font-weight:700;color:#8a93a8;text-align:center}.hm-lbr img.av{width:28px;height:28px;border-radius:50%}.hm-lbr .nm{font-size:13px;font-weight:600;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hm-lbr a:hover .nm{text-decoration:underline}
  .hm-lbr .br{display:block;height:6px;border-radius:99px;background:#f1f2f6;overflow:hidden}.hm-lbr .br>span{display:flex;gap:2px;height:100%}.hm-lbr .br i{display:block;height:100%}.hm-lbr .pv{text-align:right;font-size:13px;font-weight:600;color:#14224a}
  .hm-lbk{display:flex;align-items:center;gap:14px;font-size:11.5px;color:#6d7794}.hm-lbk span{display:inline-flex;align-items:center;gap:5px}.hm-lbk i{width:8px;height:8px;border-radius:2px}
  .hm-seg{display:inline-flex;padding:3px;border-radius:10px;background:#f1f2f6;margin-right:12px}.hm-seg button{border:0;background:none;font:inherit;font-size:12.5px;font-weight:500;color:#5b6478;height:28px;padding:0 12px;border-radius:8px;cursor:pointer}.hm-seg button.on{background:#fff;color:#14224a;font-weight:600;box-shadow:0 1px 2px rgba(20,34,74,.12)}
  .hm-dsum{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border:1px solid #eef0f4;border-radius:10px;background:#fafbfd}.hm-dsum>div{display:flex;flex-direction:column;gap:2px;padding:10px 14px}.hm-dsum>div+div{border-left:1px solid #eef0f4}.hm-dsum span{font-size:11.5px;color:#6d7794}.hm-dsum b{font-size:15px;font-weight:600;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hm-dsum em{font-style:normal;font-size:12.5px;font-weight:600;color:#6d7794;margin-left:4px}.hm-dsum em.pos{color:#0b7a47}.hm-dsum em.neg{color:#c0322a}
  .hm-dt{display:flex;flex-direction:column}.hm-dt .dh,.hm-dt .dr{display:grid;grid-template-columns:minmax(120px,1.1fr) minmax(0,2.4fr) 84px 70px minmax(120px,1fr) 92px;gap:16px;align-items:center}
  .hm-dt .dh{padding:0 0 8px;border-bottom:1px solid #eef0f4;font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#8a93a8}.hm-dt .r{text-align:right}
  .hm-dt .dr{padding:9px 0;border-bottom:1px solid #f3f4f7;text-decoration:none;color:inherit}.hm-dt .dr:last-child{border-bottom:0}.hm-dt .dr:hover{background:#fafbfd}
  .hm-dt .nm{display:flex;flex-direction:column;font-size:13px;font-weight:600;color:#14224a;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hm-dt .nm em{font-style:normal;font-size:11.5px;font-weight:400;color:#8a93a8}
  .hm-dt .mb{position:relative;display:block;height:14px}.hm-dt .bar{display:flex;gap:2px;height:100%;border-radius:4px;overflow:hidden;min-width:2px}.hm-dt .bar i{display:block;height:100%}.hm-dt .bar i.p{background:#163a7f}.hm-dt .bar i.o{background:#9db7ec}.hm-dt .bar i.ok{background:#3d63b8}.hm-dt .bar i.wn{background:#e8bd52}.hm-dt .bar i.lo{background:linear-gradient(180deg,#f4b6af 0%,#e3827a 100%)}
  .hm-dt .mb u{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:#14224a;border-radius:2px;opacity:.7}
  .hm-dt b.num{font-size:13px;font-weight:600;color:#14224a}.hm-dt .pos{color:#0b7a47!important}.hm-dt .neg{color:#c0322a!important}.hm-dt .ch{font-size:12.5px;font-weight:600;color:#6d7794}
  .hm-dt .sh{display:flex;align-items:center;gap:8px}.hm-dt .sh .tr{position:relative;flex:1;height:6px;border-radius:99px;background:#f1f2f6}.hm-dt .sh .tr i{position:absolute;left:0;top:0;bottom:0;border-radius:99px}.hm-dt .sh .tr i.ok{background:#163a7f}.hm-dt .sh .tr i.lo{background:linear-gradient(180deg,#f9cfa6 0%,#efa266 100%)}.hm-dt .sh .tr u{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:#14224a;border-radius:2px}.hm-dt .sh b{width:34px;text-align:right;font-size:12.5px;font-weight:600;color:#14224a}
  .hm-dk{display:flex;gap:16px;font-size:11.5px;color:#6d7794}.hm-dk span{display:inline-flex;align-items:center;gap:6px}.hm-dk i{width:10px;height:10px;border-radius:2px}.hm-dk i.p{background:#163a7f}.hm-dk i.o{background:#9db7ec}.hm-dk u{width:2px;height:12px;background:#14224a;opacity:.7}.hm-dk u.t{opacity:1}
  .hm-co .kv .rv{margin-left:auto;display:flex;flex-direction:column;align-items:flex-end}.hm-co .kv .rv b{font-size:18px;font-weight:600;color:#14224a}.hm-co .ai b.neg{color:#c0322a}.hm-co .kv .rv em{font-style:normal;font-size:11px;color:#8a93a8}
  .hm-co .ai{display:flex;align-items:flex-start;gap:6px;margin:2px 0 0;padding:8px 10px;border-radius:8px;background:#f4f6fb;border:0;font-size:12px;line-height:1.45;color:#3b4560}.hm-co .ai svg{color:#7c4ddb;flex:none;margin-top:2px}.hm-co .ai b{font-weight:600;color:#14224a}
  /* AI strip at the foot of a Command Centre card */
  .hm-ais{display:flex;align-items:flex-start;gap:10px;margin-top:auto;padding:10px 12px;border-radius:10px;border:1px solid #ebe3fb;background:var(--ai-fill,#f7f3ff)}.hm-ais>svg{color:#7c4ddb;margin-top:2px;flex:none}.hm-ais>div{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}.hm-ais>div>b{font-size:13px;font-weight:500;color:#14224a}.hm-ais>div>b b{font-weight:600}.hm-ais>div>span{font-size:12px;line-height:1.45;color:#5b6478}.hm-ais .btn{flex:none;display:inline-flex;align-items:center;gap:4px}
  .hm-ci>section{display:flex;flex-direction:column}.hm-ci .c5-cps{flex:none!important;display:flex!important;flex-direction:column;justify-content:flex-start!important;gap:10px!important}.hm-ci .c5-cps>*{flex:none!important}.hm-ci .hm-ais{margin-top:auto}.hm-ci .c5-cps,.hm-ci .hm-lbr{margin-bottom:14px}
  /* incentives leaderboard */
  .hm-lb{padding:18px 20px!important;display:flex;flex-direction:column;gap:10px}
  .hm-lbk{display:flex;gap:14px;font-size:11.5px;color:#5b6478}.hm-lbk span{display:inline-flex;align-items:center;gap:5px}.hm-lbk i{width:8px;height:8px;border-radius:2px}
  .hm-lbl{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}.hm-lbl a{display:grid;grid-template-columns:24px 32px minmax(0,1.2fr) minmax(0,1fr) 72px;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid #f1f2f6;text-decoration:none;color:inherit}.hm-lbl li:last-child a{border-bottom:0}.hm-lbl a:hover .nm b{text-decoration:underline}
  .hm-lbl .rk{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:11.5px;font-weight:700;color:#5b6478;background:#f1f2f6}.hm-lbl .rk.r1{background:#f5c542;color:#5c4100}.hm-lbl .rk.r2{background:#d5dae4;color:#3b4560}.hm-lbl .rk.r3{background:#e7b48a;color:#5c3214}
  .hm-lbl img.av{width:32px;height:32px;border-radius:50%}.hm-lbl .nm{display:flex;flex-direction:column;min-width:0}.hm-lbl .nm b{font-size:13px;font-weight:600;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hm-lbl .nm em{font-style:normal;font-size:11.5px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .hm-lbl .br{display:block;height:8px;border-radius:99px;background:#f1f2f6;overflow:hidden}.hm-lbl .br>span{display:flex;gap:2px;height:100%}.hm-lbl .br i{display:block;height:100%}
  .hm-lbl .pv{text-align:right;font-size:13.5px;font-weight:600;color:#14224a}
  .hm-lbn{margin:0;font-size:11.5px;color:#8a93a8;line-height:1.45}
  /* customer opportunities (AI section) */
  .hm-ai-sec{border-radius:14px;padding:16px 18px;border:1.5px solid transparent;background:var(--ai-fill) padding-box,var(--ai-border,linear-gradient(110deg,#d9cdf7,#f3dfb0)) border-box;display:flex;flex-direction:column;gap:12px}
  .hm-ai-h{display:flex;align-items:center;gap:8px}.hm-ai-h svg{color:#7c4ddb}.hm-ai-tag{font-size:11px;font-weight:600;color:#6a4fd0;background:rgba(255,255,255,.8);border:1px solid #e3dbf7;border-radius:999px;padding:2px 8px}
  .hm-ai-lead{margin:0;font-size:14px;line-height:1.55;color:#14224a;max-width:1000px}.hm-ai-lead b{font-weight:600}
  .hm-co3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:stretch}.hm-co{display:flex;flex-direction:column;gap:6px;padding:14px 16px;border:1px solid #ebe6f8;border-radius:12px;background:#fff;box-shadow:0 1px 2px rgba(20,34,74,.04)}.hm-co.hm-top{border-color:#c9b8f3;box-shadow:0 0 0 1px #e4dafb,0 2px 8px rgba(124,77,219,.08)}
  .hm-co .hd{display:flex;align-items:center;gap:8px}.hm-co .t{flex:1;font-size:12.5px;font-weight:600;color:#3b4560}.hm-co .pick{display:inline-flex;align-items:center;gap:3px;font-size:11px;font-weight:600;color:#6a4fd0;background:#f1ecfd;border-radius:999px;padding:2px 8px}
  .hm-co .kv>b{font-size:22px;font-weight:600;color:#14224a}.hm-co b small{font-size:12px;font-weight:500;color:#8a93a8}.hm-co .v{font-size:13px;font-weight:500;color:#14224a}.hm-co .o{font-size:12px;color:#6d7794}
  .hm-share{height:4px;border-radius:99px;background:#f1eefb}.hm-share i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#9b82e0,#e8bd52)}
  .hm-co .rec{display:flex;flex-direction:column;gap:3px;padding:9px 11px;border-radius:10px;background:var(--ai-fill,#f7f3ff);border:1px solid #efe9fc;margin-top:2px}.hm-co .rh{display:flex;align-items:center;gap:5px;font-size:12.5px;font-weight:600;color:#3f2fa8}.hm-co .rh svg{color:#7c4ddb}.hm-co .rw{font-size:12px;line-height:1.45;color:#5b6478}
  .hm-co .b{display:flex;align-items:center;gap:12px;margin-top:auto;padding-top:4px}.hm-co .b .linkbtn{font-size:12.5px;font-weight:600}
  @media (max-width:1200px){.hm-g3{grid-template-columns:1fr;gap:14px}.hm-gc{padding:0!important;border-left:0!important}.hm-pg,.hm-co3{grid-template-columns:1fr}.hm-nag{grid-template-columns:repeat(2,minmax(0,1fr))}}
  `);
})();
