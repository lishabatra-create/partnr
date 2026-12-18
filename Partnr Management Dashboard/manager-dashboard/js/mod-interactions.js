/* Module 6 — Calls & Visits (the Coaching view is mounted on My Team › Coaching) */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc;
  P.S.ix = P.S.ix || { day: '0', type: '', outcome: '', rec: '', flag: '', review: '', play: null, pos: 0, timer: null, notes: {} };
  const FLAGS = ['No Partnr product pitched', 'Offer not mentioned', 'Order not asked', 'Short visit (< 5 min)', 'Price objection unhandled', 'GPS outside shop radius'];
  const dayL = (d) => (d === 0 ? 'Today' : d === 1 ? 'Yesterday' : d + ' d ago');
  const sm = (n) => P.ic(n).replace('<svg ', '<svg style="width:13px;height:13px;vertical-align:-2px" ');
  const scoped = () => { const ok = new Set(P.ses().map((s) => s.id)); return D.interactions.filter((i) => ok.has(i.se)); };
  const revB = (r) => P.badge(r, r === 'Pending' ? 'warn' : r === 'Reviewed' ? 'pos' : r === 'Coaching' ? 'gold' : '');
  const outTone = (o) => (o === 'Order placed' ? 'pos' : o === 'Interested' || o === 'Follow-up' ? 'info' : o === 'In progress' ? 'info' : o === 'Not interested' ? 'crit' : '');

  /* ---------- Phase 4 · calls: issue tags, consent, next steps (deterministic) ---------- */
  const ISSUE = { price: ['Price', 'warn'], inventory: ['Inventory', 'info'], delivery: ['Delivery', 'info'], credit: ['Credit', 'gold'], other: ['Other', ''] };
  const CONSENT = { consented: ['Consent given', 'pos'], declined: ['Recording declined', 'crit'], not_asked: ['Consent not asked', 'warn'] };
  const ISS_ST = { Open: 'warn', 'In progress': 'info', Resolved: 'pos' };
  if (!P.isShortVisit) { P.ixDurSec = (i) => i.dur * 60; P.isShortVisit = (i) => i.type === 'visit' && i.dur * 60 < (P.cfg('short_visit') === 'lt60s' ? 60 : 300); P.shortVisitLabel = () => (P.cfg('short_visit') === 'lt60s' ? 'Short visit (< 60 s)' : 'Short visit (< 5 min)'); P.fmtDur = (s) => Math.round(s / 60) + ' min'; }
  const flagsOf = (i) => i.flags.filter((f) => !f.startsWith('Short visit') && f !== 'GPS outside shop radius').concat(P.isShortVisit(i) ? [P.shortVisitLabel()] : []);
  const FLAGL = () => FLAGS.filter((f) => !f.startsWith('GPS')).map((f, k) => (k === 3 ? P.shortVisitLabel() : f));
  /* What a visit records today (client, 13 Nov): start and end time always; the short form, notes and photo are optional and SEs mostly skip them.
     There is no photo or GPS proof. Issues / complaints come only from what the SE logged (call-centre complaints aren't logged in v1). */
  const formOf = (i) => { if (i.form == null) { const r = D.seeded('frm' + i.id); i.form = i.type !== 'visit' || (i.issues || []).length > 0 || r() < 0.28; i.photo = i.type === 'visit' && i.form && r() < 0.3; } return i.form; };
  const hasFlag = (i, f) => (f.startsWith('Short visit') ? P.isShortVisit(i) : i.flags.includes(f));
  const dueL = (n) => (n < 0 ? (n === -1 ? 'Yesterday' : -n + ' d overdue') : n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : 'In ' + n + ' days');
  const ownerName = (st) => (st.owner === 'SE' ? D.seById[st.se].name : st.owner === 'CM' ? D.manager.name + ' (CM)' : st.owner === 'Support' ? 'Support desk' : st.owner);
  const mask = (ph) => String(ph).replace(/\s/g, '').replace(/^(\d{2})\d{5}(\d{3})$/, '$1••• ••$2');
  function seedIx() {
    if (D.nextSteps) return; D.nextSteps = []; let n = 1;
    const NS = { 'Follow-up': ['Call back after stock check', 'Share Partnr 20W40 sample', 'Confirm credit terms with CM'], Interested: ['Send price list on WhatsApp', 'Revisit with win-back offer', 'Bring brake-parts catalogue'], 'Not interested': ['Retry in 2 weeks with offer', 'Ask what would make him switch'], 'Order placed': ['Confirm delivery today', 'Check delivery and ask for repeat order'] };
    D.interactions.forEach((i) => {
      if (i.issues) return;
      const r = D.seeded('iss' + i.id); const x = r();
      i.issues = ['No answer', 'Shop closed', 'In progress'].includes(i.outcome) ? [] : x < 0.18 ? ['price'] : x < 0.27 ? ['credit'] : x < 0.35 ? ['delivery'] : x < 0.42 ? ['inventory'] : x < 0.47 ? ['price', 'credit'] : x < 0.5 ? ['inventory', 'delivery'] : x < 0.53 ? ['other'] : [];
      i.consent = i.rec ? (r() < 0.09 ? 'declined' : r() < 0.13 ? 'not_asked' : 'consented') : null;
      if (i.issues.length) { const owner = i.issues.includes('delivery') || i.issues.includes('inventory') ? 'Support' : i.issues.includes('credit') ? 'CM' : 'SE'; i.iss = { status: i.day >= 2 && r() < 0.6 ? 'Resolved' : r() < 0.3 ? 'In progress' : 'Open', owner, note: '', history: [{ at: dayL(i.day) + ' ' + i.time, by: D.seById[i.se] ? D.seById[i.se].name : 'SE', note: 'Logged by the SE · ' + i.issues.map((t) => ISSUE[t][0]).join(', ') }] }; if (i.iss.status === 'Resolved') i.iss.history.push({ at: dayL(Math.max(0, i.day - 1)), by: owner === 'SE' ? D.seById[i.se].name : owner, note: 'Resolved' }); }
      const pool = NS[i.outcome];
      if (pool && r() < (i.outcome === 'Follow-up' ? 0.55 : 0.22)) {
        const dueIn = i.day === 0 ? Math.floor(r() * 3) : i.day === 1 ? Math.floor(r() * 3) - 1 : Math.floor(r() * 3) - 2;
        const owner = i.iss && i.iss.owner !== 'SE' && r() < 0.5 ? i.iss.owner : 'SE';
        D.nextSteps.push({ id: 'NS-' + (4000 + n++), int: i.id, se: i.se, mech: i.mech, store: i.store, city: i.city, cluster: i.cluster, text: pool[Math.floor(r() * pool.length)], owner, dueIn, status: (dueIn < 0 && r() < 0.8) || (dueIn === 0 && i.day > 0 && r() < 0.4) ? 'Done' : 'Open', source: r() < 0.55 ? 'AI' : 'SE', history: [] });
      }
    });
  }
  seedIx();
  const stepsOf = (id) => D.nextSteps.filter((x) => x.int === id);
  const isOverdue = (x) => x.status === 'Open' && x.dueIn < 0;

  /* ---------- AI visit review (client call 12 Nov 2026) ----------
     Each visit / SE↔mechanic call is checked against 5 expected actions for the customer type.
     The action lists and the reactivation minimum (10 min) are a PROPOSAL until the client sends its induction material.
     Confirmed: minimum visit time never ordered 20 min · fewer than 4 orders 10 min · regular 5 min;
     good = Partnr / more spare parts pitched; bad = complaint logged by the SE in the visit (late delivery, out of stock, pricing) or actions missed.
     Call-centre complaints are not logged in v1, so they never appear here (client, 13 Nov). */
  const VR_A = {
    app: ['Introduced the app and first-order offer', 'introduce the app and first-order offer', 'introduce the app and offer'],
    terms: ['Explained delivery and returns', 'explain delivery and returns'],
    pitch: ['Pitched Partnr products', 'pitch Partnr'],
    cats: ['Pitched more spare-part categories', 'pitch more spare-part categories'],
    offer: ['Mentioned the current offer', 'mention the current offer'],
    first: ['Asked for the first order', 'ask for the first order'],
    ask: ['Asked for the order', 'ask for the order'],
    follow: ['Set a follow-up date', 'set a follow-up date'],
    why: ['Asked why they stopped ordering', 'ask why they stopped ordering'],
    fix: ['Addressed their reason for stopping', 'address their reason for stopping', 'address why they stopped'],
    exp: ['Checked how the last order went', 'check how the last order went'],
    stock: ['Checked stock and reorder needs', 'check stock and reorder needs'],
  };
  const VR_T = {
    new: { l: 'New · never ordered', s: 'New', min: 20, a: ['app', 'terms', 'pitch', 'first', 'follow'] },
    react: { l: 'Reactivation · inactive', s: 'Inactive', min: 10, a: ['why', 'fix', 'offer', 'pitch', 'ask'] },
    few: { l: 'Few orders (< 4)', s: 'Low-order', min: 10, a: ['exp', 'pitch', 'cats', 'offer', 'ask'] },
    reg: { l: 'Regular buyer', s: 'Regular', min: 5, a: ['stock', 'pitch', 'cats', 'offer', 'ask'] },
  };
  const VR_C = { delivery: 'Late delivery', inventory: 'Out of stock', price: 'Pricing' };
  const custType = (m) => {
    if (!m) return 'reg';
    if (m.life === 'neverordered' || m.life === 'firstpending' || (!m.orders90 && m.lastOrderDays == null)) return 'new';
    if (m.life === 'inactive' || (m.lastOrderDays != null && m.lastOrderDays >= 45)) return 'react';
    return (m.orders90 || 0) < 4 ? 'few' : 'reg';
  };
  const orList = (xs) => (xs.length <= 1 ? xs.join('') : xs.length > 2 ? xs.slice(0, 2).join(', ') + ' or ' + (xs.length - 2) + ' more step' + (xs.length > 3 ? 's' : '') : xs.slice(0, -1).join(', ') + ' or ' + xs[xs.length - 1]);
  function vReview(i) {
    if (!i || i.outcome === 'No answer' || i.outcome === 'Shop closed') return null;
    const r = D.seeded('vr' + i.id); const tk = custType(D.mechById[i.mech]); const T = VR_T[tk];
    // pitch / offer / ask follow the AI flags so the review matches the transcript; the rest are seeded (~70% done)
    const asked = i.outcome === 'Order placed' || !i.flags.includes(FLAGS[2]);
    const fixed = { pitch: !i.flags.includes(FLAGS[0]), offer: !i.flags.includes(FLAGS[1]), ask: asked, first: asked };
    const acts = T.a.map((k) => { const x = r(); return { k, l: VR_A[k][0], p: VR_A[k][2] || VR_A[k][1], ok: k in fixed ? fixed[k] : x < 0.78 }; });
    const missed = acts.filter((a) => !a.ok);
    const sec = P.ixDurSec ? P.ixDurSec(i) : (i.dur || 0) * 60; const dur = Math.floor(sec / 60);
    const short = i.type === 'visit' && sec < T.min * 60;
    const complaints = (i.issues || []).filter((k) => VR_C[k]).map((k) => VR_C[k]);
    const good = acts.filter((a) => a.ok && (a.k === 'pitch' || a.k === 'cats')).map((a) => (a.k === 'pitch' ? 'Pitched Partnr' : 'Pitched more spare parts'));
    const openC = complaints.length > 0 && !(i.iss && i.iss.status === 'Resolved'); // a resolved complaint no longer needs the CM
    // exception-first threshold (13 Nov, target ~15–20% of reviewed interactions): 3+ of 5 missed · short visit only for New / Few-orders
    // customers (a short regular visit is fine) · a complaint raised today that nobody has picked up yet (issue status Open).
    // Older or in-progress complaints still show on the chip and in the Issues tab; they just don't add to "Needs review".
    const needs = missed.length >= 3 || (short && (tk === 'new' || tk === 'few')) || (openC && i.day === 0 && !!i.iss && i.iss.status === 'Open');
    const nm = (D.mechById[i.mech] || {}).name || 'the shop';
    let text = '';
    if (missed.length && short) text = `On your visit to ${nm} you didn't ${orList(missed.map((a) => a.p))}, and stayed ${dur} of ${T.min} min. Please cover that next time.`;
    else if (missed.length) text = `On your ${i.type} to ${nm} you didn't ${orList(missed.map((a) => a.p))}. Please cover that next time.`;
    else if (short) text = `Your visit to ${nm} was ${dur} min; ${T.s.toLowerCase()} customers need at least ${T.min}. Please spend longer next time.`;
    else if (openC) text = `You logged a ${complaints[0].toLowerCase()} complaint from ${nm}. I'm following up; please reassure them on your next visit.`;
    if (text.length > 160 && missed.length > 1) text = text.replace(/ didn't .+?(, and stayed|\. Please)/, (x, tail) => " didn't " + missed[0].p + ' or ' + (missed.length - 1) + ' more step' + (missed.length > 2 ? 's' : '') + tail); // nudge limit is 160 characters
    return { type: tk, T, acts, missed, openC, done: acts.length - missed.length, tot: acts.length, short, dur, complaints, good, needs, text };
  }
  P.ixVisitReview = vReview;
  const vrChip = (i) => {
    const v = vReview(i); if (!v) return '<span class="faint">—</span>';
    const lab = v.done + ' of ' + v.tot + (v.short ? ' · short' : '') + (v.complaints.length ? ' · complaint logged' : '');
    const tip = v.T.l + (v.missed.length ? ' · missed: ' + v.missed.map((a) => a.p).join(', ') : ' · all expected actions done') + (v.short ? ' · ' + v.dur + ' of ' + v.T.min + ' min' : '') + (v.complaints.length ? ' · complaint logged by the SE: ' + v.complaints.join(', ') : '');
    return `<span title="${esc(tip)}">${P.badge(esc(lab), v.missed.length >= 2 || v.complaints.length ? 'crit' : v.needs || v.missed.length ? 'warn' : 'pos')}</span>`;
  };

  P.css(`.ix-hl{display:flex;gap:8px;align-items:flex-start;padding:6px 0;font-size:12.5px;border-bottom:1px solid var(--line-2)}.ix-hl:last-child{border-bottom:0}.ix-hl .ts{font-variant-numeric:tabular-nums;color:var(--blue-600);font-weight:700;cursor:pointer;min-width:40px}
  .ix-sum{display:grid;grid-template-columns:1fr 1fr;gap:16px}@media(max-width:900px){.ix-sum{grid-template-columns:1fr}}.ix-photo{height:120px;border-radius:12px;background:repeating-linear-gradient(45deg,#eef2f8,#eef2f8 8px,#f6f8fc 8px,#f6f8fc 16px);display:grid;place-items:center;color:var(--muted);font-size:12px;font-weight:600;border:1px dashed var(--line-input)}`);

  /* ================= List route ================= */
  P.route('interactions', { title: 'Calls & Visits', crumbs: () => [['Field Operations'], ['Calls & Visits']], render: renderList });
  P.ixCoachingView = (R) => tCoaching(scoped(), R);

  function renderList(R) {
    const tab = R.q.tab || 'overview';
    if (tab === 'coaching') { setTimeout(() => P.go('#/team' + P.qs({ view: 'coaching', se: R.q.se })), 0); return ''; } // moved to Team › Coaching
    const all = scoped();
    const pend = all.filter((i) => i.review === 'Pending').length;
    const seOk = new Set(P.ses().map((s) => s.id));
    const od = D.nextSteps.filter((x) => seOk.has(x.se) && isOverdue(x)).length;
    const openIss = all.filter((i) => i.iss && i.iss.status !== 'Resolved').length;
    const tabs = P.tabs([{ id: 'overview', l: 'Overview' }, { id: 'directory', l: 'Interaction directory', c: all.length }, { id: 'nextsteps', l: 'Next steps', c: od || '', tone: 'crit' }, { id: 'issues', l: 'Issues', c: openIss || '' }], tab, (id) => '#/interactions' + P.qs({ tab: id, se: R.q.se }));
    const fr = D.freshness.calls;
    const banner = fr.ok ? '' : P.err(`Call recordings last synced ${fr.at} (${fr.ageMin} min ago). AI flags for the latest calls may be missing. ${pend} reviews pending.`, '');
    return `${banner}${tabs}${({ overview: tOverview, directory: tDirectory, nextsteps: tSteps, issues: tIssues, coaching: tCoaching }[tab] || tOverview)(all, R)}`;
  }

  function tOverview(all) {
    const day = P.S.ix.day;
    const xs = day === 'all' ? all : all.filter((i) => i.day === +day);
    const n = (f) => xs.filter(f).length; const L = (q) => '#/interactions?tab=directory&' + q;
    const calls = n((i) => i.type === 'call'), visits = n((i) => i.type === 'visit');
    const ok = n((i) => i.outcome === 'Order placed' || i.outcome === 'Interested');
    const outcomes = P.groupBy(xs, (i) => i.outcome);
    const flags = P.groupBy(xs.flatMap(flagsOf), (f) => f);
    const pending = xs.filter((i) => i.review === 'Pending').sort((a, b) => flagsOf(b).length - flagsOf(a).length).slice(0, 6);
    return `<div class="row">${P.pills([['0', 'Today'], ['1', 'Yesterday'], ['2', '2 days ago'], ['all', 'Last 3 days']], day, (id) => `data-act="ixDay" data-v="${id}"`)}<span class="sp"></span>${P.fresh('calls')}</div>
    <div class="card tight"><div class="stats">
      ${P.stat({ l: 'Total interactions', v: P.num(xs.length), href: L('') })}
      ${P.stat({ l: 'Visits', v: P.num(visits), href: L('type=visit') })}
      ${P.stat({ l: 'Calls', v: P.num(calls), href: L('type=call') })}
      ${P.stat({ l: 'Successful outcomes', v: P.num(ok), href: L('outcome=Order placed'), tone: 'pos', tip: 'Order placed or interested' })}
      ${P.stat({ l: 'Orders generated', v: P.num(n((i) => i.outcome === 'Order placed')), href: L('outcome=Order placed'), tone: 'pos' })}
      ${P.stat({ l: 'Follow-ups', v: P.num(n((i) => i.outcome === 'Follow-up')), href: L('outcome=Follow-up') })}
      ${P.stat({ l: 'Quality flags', v: P.num(n((i) => flagsOf(i).length)), href: L('flag=any'), tone: 'warn' })}
      ${P.stat({ l: 'Open issues', v: P.num(n((i) => i.iss && i.iss.status !== 'Resolved')), href: '#/interactions?tab=issues', tone: 'warn' })}
      ${P.stat({ l: 'Pending reviews', v: P.num(n((i) => i.review === 'Pending')), href: L('review=Pending'), tone: 'crit' })}
      ${P.stat({ l: 'Needs review (AI)', v: P.num(n((i) => { const v = vReview(i); return v && v.needs; })), href: L('vr=needs'), tone: 'warn', tip: 'Missed 3+ expected actions, short visit to a new or low-order customer, or a complaint the SE logged today not yet picked up' })}
    </div></div>
    <div class="grid g3">
      ${P.card({ t: 'Outcomes', body: P.ch.hbars(Object.entries(outcomes).sort((a, b) => b[1].length - a[1].length).map(([o, l]) => ({ l: o, v: l.length, href: L('outcome=' + encodeURIComponent(o)), c: o === 'Order placed' ? 'var(--green)' : o === 'Not interested' ? 'var(--red-600)' : '' }))) })}
      ${P.card({ t: 'AI quality flags', sub: 'Prompts to review — not penalties · ' + esc(P.shortVisitLabel()) + ' ' + P.cfgBadge('short_visit'), body: Object.keys(flags).length ? P.ch.hbars(Object.entries(flags).sort((a, b) => b[1].length - a[1].length).map(([f, l]) => ({ l: f, v: l.length, href: L('flag=' + encodeURIComponent(f)), c: '#e8833a' }))) : P.empty('No flags', '', 'check') })}
      ${P.card({ t: 'Review first', sub: 'Most flags, unreviewed', acts: `<a class="btn sm ghost" href="${L('review=Pending')}">All</a>`, body: pending.length ? `<div class="list">${pending.map((i) => `<a class="li click" href="${P.L.int(i.id)}" style="color:inherit;text-decoration:none">${P.ic(i.type === 'visit' ? 'pin' : 'phone').replace('<svg ', '<svg style="width:15px;height:15px;color:var(--muted)" ')}<div class="lm"><div class="lt"><span>${esc(D.seById[i.se].name)}</span></div><div class="ls">${esc(D.mechById[i.mech].name)} · ${esc(flagsOf(i).join(', '))}</div></div>${P.badge(flagsOf(i).length, 'warn')}</a>`).join('')}</div>` : P.empty('Nothing to review', '', 'check') })}
    </div>`;
  }
  P.A.ixDay = (d) => { P.S.ix.day = d.v; };

  function tDirectory(all, R) {
    const st = P.S.ix; const q = R.q;
    const f = { day: q.day != null ? q.day : st.dday || '', type: q.type || st.type, outcome: q.outcome || st.outcome, rec: st.rec, flag: q.flag || st.flag, review: q.review || st.review, se: q.se || '', issue: q.issue || st.issue || '', consent: st.consent || '', vr: q.vr || st.vr || '' };
    let rows = all;
    if (f.day !== '') rows = rows.filter((i) => i.day === +f.day);
    if (f.type) rows = rows.filter((i) => i.type === f.type);
    if (f.outcome) rows = rows.filter((i) => i.outcome === f.outcome);
    if (f.rec) rows = rows.filter((i) => (f.rec === 'yes' ? i.rec : !i.rec));
    if (f.flag) rows = rows.filter((i) => (f.flag === 'any' ? flagsOf(i).length : f.flag === 'none' ? !flagsOf(i).length : hasFlag(i, f.flag)));
    if (f.issue) rows = rows.filter((i) => (f.issue === 'any' ? i.issues.length : i.issues.includes(f.issue)));
    if (f.consent) rows = rows.filter((i) => i.consent === f.consent);
    if (f.review) rows = rows.filter((i) => i.review === f.review);
    if (f.se) rows = rows.filter((i) => i.se === f.se);
    if (f.vr) rows = rows.filter((i) => { const v = vReview(i); return f.vr === 'needs' ? v && v.needs : f.vr === 'short' ? v && v.short : f.vr === 'complaint' ? v && v.complaints.length : v && !v.needs; });
    const sel = (k, opts, lab) => `<select class="inp" style="height:32px;width:auto;border-radius:99px" data-ch="ixF" data-k="${k}" aria-label="${lab}"><option value="">${lab}: all</option>${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(f[k]) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    const tools = sel('vr', [['needs', 'Needs review'], ['short', 'Short visit'], ['complaint', 'Complaint logged by SE'], ['ok', 'No review needed']], 'AI review') + sel('day', [['0', 'Today'], ['1', 'Yesterday'], ['2', '2 days ago']], 'Day') + sel('type', [['visit', 'Visits'], ['call', 'Calls']], 'Type') + sel('outcome', P.uniq(D.interactions.map((i) => i.outcome)).map((o) => [o, o]), 'Outcome') + sel('rec', [['yes', 'Has recording'], ['no', 'No recording']], 'Recording') + sel('flag', [['any', 'Any flag'], ['none', 'No flags']].concat(FLAGL().map((x) => [x, x])), 'AI flag') + sel('review', [['Pending', 'Pending'], ['Reviewed', 'Reviewed'], ['Coaching', 'Flagged for coaching'], ['Not needed', 'Not needed']], 'Review') + sel('issue', [['any', 'Any issue']].concat(Object.entries(ISSUE).map(([k, v]) => [k, v[0]])), 'Issue') + sel('consent', Object.entries(CONSENT).map(([k, v]) => [k, v[0]]), 'Consent');
    const urlF = ['type', 'outcome', 'flag', 'review', 'se', 'day', 'issue', 'vr'].filter((k) => q[k]);
    const vrL = { needs: 'Needs review', short: 'Short visit', complaint: 'Complaint logged by SE', ok: 'No review needed' };
    return `${f.se ? `<div class="row"><span class="chip">SE: ${esc(D.seById[f.se] ? D.seById[f.se].name : f.se)}<a href="${P.href({ se: null })}" aria-label="Remove" style="display:grid;place-items:center;width:18px;height:18px;color:var(--blue-600)">${P.ic('x').replace('<svg ', '<svg style="width:12px;height:12px" ')}</a></span></div>` : ''}
    ${urlF.filter((k) => k !== 'se').length ? `<div class="row wrap">${urlF.filter((k) => k !== 'se').map((k) => `<span class="chip">${k === 'vr' ? 'AI review: ' + esc(vrL[q[k]] || q[k]) : esc(k) + ': ' + esc(q[k])}<a href="${P.href({ [k]: null })}" aria-label="Remove" style="display:grid;place-items:center;width:18px;height:18px;color:var(--blue-600)">${P.ic('x').replace('<svg ', '<svg style="width:12px;height:12px" ')}</a></span>`).join('')}</div>` : ''}
    ${P.table({ id: 'ix-dir', rows, noun: 'interactions', select: true, bulk: [{ l: 'Mark reviewed', act: 'ixBulkReview', icon: 'check' }], search: (i) => i.id + ' ' + D.seById[i.se].name + ' ' + D.mechById[i.mech].name, ph: 'Search ID, SE or mechanic', tools, rowGo: (i) => P.L.int(i.id), sort: { k: 'when', d: 1 }, cols: [
      { k: 'id', l: 'ID', r: (i) => `<b>${i.id}</b>` },
      { k: 'when', l: 'When', v: (i) => i.day * 10000 - +i.time.replace(':', ''), r: (i) => dayL(i.day) + ' ' + i.time },
      { k: 'type', l: 'Type', r: (i) => P.badge(i.type === 'visit' ? 'Visit' : 'Call', i.type === 'visit' ? 'info' : '') },
      { k: 'se', l: 'SE', v: (i) => D.seById[i.se].name, r: (i) => P.who(i.se, false) },
      { k: 'mech', l: 'Customer', v: (i) => D.mechById[i.mech].name, r: (i) => P.mechA(i.mech, false) },
      { k: 'dur', l: 'Duration', num: 1, v: (i) => P.ixDurSec(i), r: (i) => { const v = vReview(i); return P.fmtDur(P.ixDurSec(i)) + (v && v.short ? ` <span class="vr-sd" title="${esc(v.T.l)} minimum ${v.T.min} min">of ${v.T.min}</span>` : ''); } },
      { k: 'outcome', l: 'Outcome', r: (i) => P.badge(i.outcome, outTone(i.outcome)) },
      { k: 'vr', l: 'AI review', v: (i) => { const v = vReview(i); return v ? (v.needs ? 100 : 0) + v.missed.length * 10 + (v.short ? 5 : 0) + v.complaints.length : -1; }, r: vrChip },
      { k: 'rec', l: 'Recording', v: (i) => (i.rec ? 1 : 0), r: (i) => (i.rec && i.consent === 'declined' ? '<span class="faint">Hidden · declined</span>' : i.rec ? sm('mic') + ' Yes' : '<span class="faint">No</span>') },
      { k: 'flags', l: 'AI flags', hide: 1, v: (i) => flagsOf(i).length, r: (i) => { const fl = flagsOf(i); return fl.length ? `<span title="${esc(fl.join(', '))}">${P.badge(fl.length + ' flag' + (fl.length > 1 ? 's' : ''), 'warn')}</span>` : '<span class="faint">—</span>'; } },
      { k: 'issues', l: 'Issues', v: (i) => i.issues.length, r: (i) => (i.issues.length ? i.issues.map((t) => P.badge(ISSUE[t][0], ISSUE[t][1])).join(' ') : '<span class="faint">—</span>') },
      { k: 'consent', l: 'Consent', v: (i) => i.consent || '', r: (i) => (i.consent ? P.badge(CONSENT[i.consent][0], CONSENT[i.consent][1]) : '<span class="faint">—</span>'), hide: 1 },
      { k: 'steps', l: 'Open next steps', num: 1, v: (i) => stepsOf(i.id).filter((x) => x.status === 'Open').length, r: (i) => { const o = stepsOf(i.id).filter((x) => x.status === 'Open'); return o.length ? (o.some(isOverdue) ? `<b class="neg">${o.length}</b>` : o.length) : '<span class="faint">0</span>'; }, hide: 1 },
      { k: 'review', l: 'Review', r: (i) => revB(i.review) },
      { k: 'store', l: 'Store', r: (i) => esc(P.storeName(i.store)), hide: 1 },
      { k: 'conf', l: 'AI confidence', num: 1, r: (i) => P.pct(i.conf), hide: 1 },
      { k: 'order', l: 'Order', r: (i) => (i.order ? `<a href="${P.L.order(i.order)}">${i.order}</a>` : '<span class="faint">—</span>'), hide: 1 },
    ], empty: { t: 'No interactions match', s: 'Change the filters above.' } })}`;
  }
  P.C.ixF = (v, el) => { const k = el.dataset.k; const R = P.R; if (R.q[k] != null) { delete R.q[k]; P.S.ix[k === 'day' ? 'dday' : k] = v; P.go(P.href({ [k]: null })); return false; } P.S.ix[k === 'day' ? 'dday' : k] = v; if (P.S.t['ix-dir']) P.S.t['ix-dir'].p = 0; };
  P.A.ixBulkReview = (d) => { const ids = P.list(d.ids); ids.forEach((id) => setReview(id, 'Reviewed', 'Bulk reviewed')); if (P.S.t[d.t]) P.S.t[d.t].sel = []; P.toast(ids.length + ' interactions marked reviewed'); };

  function setReview(id, status, note) {
    const i = D.intById[id]; if (!i) return;
    i.review = status; i.audit = i.audit || [];
    i.audit.push({ at: 'Today ' + P.clock(), by: D.manager.name, note });
    P.log(note + ' · ' + id);
  }

  /* --- Next steps tab (open, overdue marked) --- */
  function tSteps(all, R) {
    const ok = new Set(P.ses().map((s) => s.id)); const st = P.S.ix; const view = st.sview || 'open'; const ow = st.sowner || '';
    let xs = D.nextSteps.filter((x) => ok.has(x.se) && (!R.q.se || x.se === R.q.se));
    const c = (f) => xs.filter(f).length;
    const stats = `<div class="card tight"><div class="stats">
      ${P.stat({ l: 'Open next steps', v: c((x) => x.status === 'Open'), act: 'ixSview', args: { v: 'open' } })}
      ${P.stat({ l: 'Overdue', v: c(isOverdue), act: 'ixSview', args: { v: 'overdue' }, tone: 'crit' })}
      ${P.stat({ l: 'Due today', v: c((x) => x.status === 'Open' && x.dueIn === 0), act: 'ixSview', args: { v: 'today' }, tone: 'warn' })}
      ${P.stat({ l: 'Owned by you (CM)', v: c((x) => x.status === 'Open' && x.owner === 'CM'), act: 'ixSowner', args: { v: 'CM' }, tone: 'info' })}
      ${P.stat({ l: 'Done', v: c((x) => x.status === 'Done'), act: 'ixSview', args: { v: 'done' }, tone: 'pos' })}
    </div></div>`;
    xs = xs.filter((x) => (view === 'open' ? x.status === 'Open' : view === 'overdue' ? isOverdue(x) : view === 'today' ? x.status === 'Open' && x.dueIn === 0 : view === 'done' ? x.status === 'Done' : true) && (!ow || x.owner === ow));
    const tools = P.pills([['open', 'Open'], ['overdue', 'Overdue'], ['today', 'Due today'], ['done', 'Done'], ['all', 'All']], view, (id) => `data-act="ixSview" data-v="${id}"`) + `<select class="inp" style="height:32px;width:auto;border-radius:99px" data-ch="ixSown" aria-label="Owner"><option value="">Owner: all</option>${['SE', 'CM', 'Support'].map((o) => `<option ${ow === o ? 'selected' : ''}>${o}</option>`).join('')}</select>`;
    return stats + P.table({ id: 'ix-steps', title: 'Next steps', rows: xs, noun: 'steps', select: true, bulk: [{ l: 'Mark done', act: 'ixStepsDone', icon: 'check' }], search: (x) => x.text + ' ' + D.seById[x.se].name + ' ' + D.mechById[x.mech].name, ph: 'Search step, SE or customer', tools, sort: { k: 'dueIn', d: 1 },
      cols: [{ k: 'text', l: 'Next step', cls: 'wrap', r: (x) => `<b>${esc(x.text)}</b><div class="muted xs">${x.source === 'AI' ? 'From AI summary' : 'Logged by SE'} · <a href="${P.L.int(x.int)}">${x.int}</a></div>` },
        { k: 'mech', l: 'Customer', v: (x) => D.mechById[x.mech].name, r: (x) => P.mechA(x.mech, false) }, { k: 'se', l: 'SE', v: (x) => D.seById[x.se].name, r: (x) => P.who(x.se, false) },
        { k: 'owner', l: 'Owner', r: (x) => `${P.badge(x.owner, x.owner === 'CM' ? 'dark' : x.owner === 'Support' ? 'info' : '')} <span class="muted small">${esc(ownerName(x))}</span>` },
        { k: 'dueIn', l: 'Due', r: (x) => (isOverdue(x) ? P.badge(dueL(x.dueIn), 'crit') : x.status === 'Done' ? `<span class="muted">${dueL(x.dueIn)}</span>` : dueL(x.dueIn)) },
        { k: 'status', l: 'Status', r: (x) => P.badge(x.status === 'Done' ? 'Done' : isOverdue(x) ? 'Overdue' : 'Open', x.status === 'Done' ? 'pos' : isOverdue(x) ? 'crit' : 'warn') },
        { k: 'a', l: '', nosort: 1, r: (x) => (x.status === 'Open' ? `<button class="btn xs" data-act="ixStepDone" data-id="${x.id}">${sm('check')}Done</button> <button class="btn xs icon" data-act="modal" data-n="ixExotel" data-id="${x.int}" title="Call" aria-label="Call">${sm('phone')}</button>` : '') }],
      empty: { t: 'No next steps here', s: 'Try another view.' } });
  }
  P.A.ixSview = (d) => { P.S.ix.sview = d.v; if (P.S.t['ix-steps']) P.S.t['ix-steps'].p = 0; };
  P.A.ixSowner = (d) => { P.S.ix.sowner = P.S.ix.sowner === d.v ? '' : d.v; P.S.ix.sview = 'open'; };
  P.C.ixSown = (v) => { P.S.ix.sowner = v; };
  const stepDone = (id) => { const x = D.nextSteps.find((y) => y.id === id); if (!x || x.status === 'Done') return 0; x.status = 'Done'; x.history.push({ at: 'Today ' + P.clock(), by: D.manager.name, note: 'Marked done' }); return 1; };
  P.A.ixStepDone = (d) => { stepDone(d.id); P.log('Next step done · ' + d.id); P.toast('Next step marked done', { undo: 'ixStepUndo', args: { id: d.id } }); };
  P.A.ixStepUndo = (d) => { const x = D.nextSteps.find((y) => y.id === d.id); if (x) x.status = 'Open'; };
  P.A.ixStepsDone = (d) => { const n = P.list(d.ids).reduce((a, id) => a + stepDone(id), 0); if (P.S.t[d.t]) P.S.t[d.t].sel = []; P.toast(n + ' next steps marked done'); };
  P.modals.ixStep = (m) => {
    const i = D.intById[m.id]; const s = D.seById[i.se];
    return { title: 'Add next step', sub: esc(D.mechById[i.mech].name) + ' · ' + i.id, body: `<div class="form"><div class="fld"><label for="ixs-t">Next step</label><input class="inp" id="ixs-t" name="text" placeholder="e.g. Call back with 20W40 price after stock check"></div>
      <div class="two"><div class="fld"><label for="ixs-o">Owner</label><select class="inp" id="ixs-o" name="owner"><option value="SE">${esc(s.name)} (SE)</option><option value="CM">${esc(D.manager.name)} (CM)</option><option value="Support">Support desk</option></select></div>
      <div class="fld"><label for="ixs-d">Due</label><select class="inp" id="ixs-d" name="due"><option value="0">Today</option><option value="1" selected>Tomorrow</option><option value="3">In 3 days</option><option value="7">In a week</option></select></div></div>
      <label class="row small"><input type="checkbox" name="nudge" checked> Tell the SE in the app</label></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="ixStepSave" data-id="${i.id}">${P.ic('plus')}Add</button>` };
  };
  P.A.ixStepSave = (d) => {
    const i = D.intById[d.id]; const v = P.vals('.modal'); const text = (v.text || '').trim() || 'Follow up with ' + D.mechById[i.mech].name;
    const x = { id: 'NS-' + (6000 + D.nextSteps.length), int: i.id, se: i.se, mech: i.mech, store: i.store, city: i.city, cluster: i.cluster, text, owner: v.owner || 'SE', dueIn: v.due != null ? +v.due : 1, status: 'Open', source: 'CM', history: [{ at: 'Today ' + P.clock(), by: D.manager.name, note: 'Added' }] };
    D.nextSteps.unshift(x); if (v.nudge !== false && x.owner === 'SE') P.sendNudge({ text: 'Next step: ' + text + ' (' + dueL(x.dueIn) + ')', ses: [i.se], pri: 'Medium' });
    P.log('Added next step for ' + D.mechById[i.mech].name); P.S.modal = null; P.toast('Next step added · owner ' + esc(ownerName(x)) + ' · due ' + dueL(x.dueIn).toLowerCase());
  };

  /* --- Issues tab (tags from calls/visits + resolution flow) --- */
  function tIssues(all, R) {
    const tag = P.S.ix.itag || ''; const stf = P.S.ix.ist || 'unresolved';
    const xs0 = all.filter((i) => i.iss && (!R.q.se || i.se === R.q.se));
    const xs = xs0.filter((i) => (!tag || i.issues.includes(tag)) && (stf === 'all' ? true : stf === 'unresolved' ? i.iss.status !== 'Resolved' : i.iss.status === stf));
    const open = xs0.filter((i) => i.iss.status !== 'Resolved');
    const stats = `<div class="card tight"><div class="stats">${Object.entries(ISSUE).map(([k, v]) => P.stat({ l: v[0] + ' · open', v: open.filter((i) => i.issues.includes(k)).length, act: 'ixItag', args: { v: k }, tone: tag === k ? 'info' : '' })).join('')}
      ${P.stat({ l: 'Resolved', v: xs0.length - open.length, act: 'ixIst', args: { v: 'Resolved' }, tone: 'pos' })}</div><div class="note mt8">Tags come only from what the SE logged on the visit or call (call-centre complaints aren’t logged in v1); several can apply to one interaction. Owners: Support for delivery and inventory, CM for credit, SE otherwise ${P.illus()}</div></div>`;
    const tools = P.pills([['unresolved', 'Unresolved'], ['Open', 'Open'], ['In progress', 'In progress'], ['Resolved', 'Resolved'], ['all', 'All']], stf, (id) => `data-act="ixIst" data-v="${id}"`) + (tag ? `<span class="chip">${esc(ISSUE[tag][0])}<button data-act="ixItag" data-v="${tag}" aria-label="Clear">${sm('x')}</button></span>` : '');
    return stats + P.table({ id: 'ix-issues', title: 'Issues from calls & visits', rows: xs, noun: 'issues', search: (i) => i.id + ' ' + D.seById[i.se].name + ' ' + D.mechById[i.mech].name, ph: 'Search', tools, rowGo: (i) => P.L.int(i.id), sort: { k: 'age', d: -1 },
      cols: [{ k: 'id', l: 'From', r: (i) => `<b>${i.id}</b><div class="muted xs">${dayL(i.day)} ${i.time}</div>` }, { k: 'tags', l: 'Issue tags', nosort: 1, r: (i) => i.issues.map((t) => P.badge(ISSUE[t][0], ISSUE[t][1])).join(' ') },
        { k: 'mech', l: 'Customer', v: (i) => D.mechById[i.mech].name, r: (i) => P.mechA(i.mech, false) }, { k: 'se', l: 'SE', v: (i) => D.seById[i.se].name, r: (i) => P.who(i.se, false) },
        { k: 'owner', l: 'Owner', v: (i) => i.iss.owner, r: (i) => P.badge(i.iss.owner, i.iss.owner === 'CM' ? 'dark' : i.iss.owner === 'Support' ? 'info' : '') },
        { k: 'status', l: 'Status', v: (i) => i.iss.status, r: (i) => P.badge(i.iss.status, ISS_ST[i.iss.status]) }, { k: 'age', l: 'Age', v: (i) => i.day, r: (i) => (i.iss.status === 'Resolved' ? '<span class="muted">—</span>' : dayL(i.day)) },
        { k: 'a', l: '', nosort: 1, r: (i) => (i.iss.status !== 'Resolved' ? `<button class="btn xs" data-act="modal" data-n="ixResolve" data-id="${i.id}">Update</button>` : '') }],
      empty: { t: 'No issues here', s: 'Try another status or tag.' } });
  }
  P.A.ixItag = (d) => { P.S.ix.itag = P.S.ix.itag === d.v ? '' : d.v; };
  P.A.ixIst = (d) => { P.S.ix.ist = d.v; };
  P.modals.ixTags = (m) => { const i = D.intById[m.id]; return { title: 'Issue tags', sub: i.id + ' · several can apply', body: `<div class="radio-cards">${Object.entries(ISSUE).map(([k, v]) => `<label><input type="checkbox" name="tags" value="${k}" data-multi="1" ${i.issues.includes(k) ? 'checked' : ''}><span><b>${v[0]}</b></span></label>`).join('')}</div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="ixTagsSave" data-id="${i.id}">Save tags</button>` }; };
  P.A.ixTagsSave = (d) => {
    const i = D.intById[d.id]; const v = P.vals('.modal'); const tags = Array.isArray(v.tags) ? v.tags : i.issues;
    i.issues = tags; if (tags.length && !i.iss) i.iss = { status: 'Open', owner: tags.includes('delivery') || tags.includes('inventory') ? 'Support' : tags.includes('credit') ? 'CM' : 'SE', note: '', history: [] };
    if (i.iss) i.iss.history.push({ at: 'Today ' + P.clock(), by: D.manager.name, note: tags.length ? 'Tags: ' + tags.map((t) => ISSUE[t][0]).join(', ') : 'Tags cleared' });
    if (!tags.length && i.iss) i.iss.status = 'Resolved';
    P.S.modal = null; P.toast('Issue tags updated');
  };
  P.modals.ixResolve = (m) => {
    const i = D.intById[m.id]; const st = i.iss || { status: 'Open', owner: 'SE' };
    return { title: 'Update issue', sub: i.issues.map((t) => ISSUE[t][0]).join(' · ') + ' · ' + esc(D.mechById[i.mech].name),
      body: `<div class="form"><div class="fld"><span class="lb">Status</span><div class="radio-cards">${['Open', 'In progress', 'Resolved'].map((x) => `<label><input type="radio" name="status" value="${x}" ${x === (st.status === 'Open' ? 'In progress' : st.status) ? 'checked' : ''}><span><b>${x}</b></span></label>`).join('')}</div></div>
        <div class="fld"><label for="ixr-o">Owner</label><select class="inp" id="ixr-o" name="owner">${['SE', 'CM', 'Support'].map((o) => `<option ${o === st.owner ? 'selected' : ''}>${o}</option>`).join('')}</select></div>
        <div class="fld"><label for="ixr-n">Resolution note</label><textarea class="inp" id="ixr-n" name="note" placeholder="Required to resolve — what was done?"></textarea></div>
        <label class="row small"><input type="checkbox" name="step"> Also add a next step for the SE</label>
        ${st.history && st.history.length ? P.timeline(st.history.map((h) => ({ t: h.at.replace('Today ', ''), h: `<b>${esc(h.by)}</b> · ${esc(h.note)}` }))) : ''}</div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="ixResolveSave" data-id="${i.id}">Save</button>` };
  };
  P.A.ixResolveSave = (d) => {
    const i = D.intById[d.id]; const v = P.vals('.modal'); const status = v.status || 'In progress'; const note = (v.note || '').trim();
    if (status === 'Resolved' && !note && typeof document !== 'undefined' && document.getElementById('ixr-n')) { document.getElementById('ixr-n').classList.add('err'); P.toast('Add a resolution note to resolve', { err: 1 }); return false; }
    i.iss = i.iss || { history: [] }; i.iss.status = status; i.iss.owner = v.owner || i.iss.owner || 'SE'; i.iss.note = note;
    i.iss.history.push({ at: 'Today ' + P.clock(), by: D.manager.name, note: status + (note ? ' — ' + note : '') + ' · owner ' + i.iss.owner });
    if (v.step) D.nextSteps.unshift({ id: 'NS-' + (6000 + D.nextSteps.length), int: i.id, se: i.se, mech: i.mech, store: i.store, city: i.city, cluster: i.cluster, text: 'Follow up on ' + i.issues.map((t) => ISSUE[t][0].toLowerCase()).join(' / ') + ' issue', owner: 'SE', dueIn: 1, status: 'Open', source: 'CM', history: [] });
    P.log('Issue on ' + i.id + ' → ' + status); P.S.modal = null; P.toast('Issue ' + status.toLowerCase());
  };
  P.modals.ixExotel = (m) => {
    const i = D.intById[m.id]; const s = D.seById[i.se], mm = D.mechById[i.mech];
    return { title: 'Click-to-call', sub: 'Exotel bridge · masks both numbers', body: `${P.err('Exotel is not connected yet. Calls can’t be placed from the dashboard until the integration is live.', 'info')}
      <div class="list"><div class="li">${P.av(s.name, s.photo)}<div class="lm"><div class="lt"><span>${esc(s.name)}</span>${P.badge('SE', 'info')}</div><div class="ls">${esc(mask(s.phone))}</div></div><button class="btn sm" disabled title="Exotel not connected">${sm('phone')}Call</button></div>
      <div class="li">${P.mechA(mm, mm.owner)}<span class="sp"></span><span class="muted small">${esc(mask(mm.phone))}</span><button class="btn sm" disabled title="Exotel not connected">${sm('phone')}Call</button></div></div>
      <div class="row"><span class="badge out"><span class="d"></span>Not connected</span><span class="note">Recordings from Exotel will attach to this interaction automatically ${P.illus('Placeholder')}</span></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Close</button>${P.btn('Log call manually', { act: 'call', args: { se: s.id }, icon: 'edit' })}` };
  };

  /* --- Coaching tab --- */
  function tCoaching(all, R) {
    const ses = P.ses().filter((s) => !R.q.se || s.id === R.q.se);
    const xs = all.filter((i) => !R.q.se || i.se === R.q.se);
    const byFlag = FLAGL().map((f) => ({ f, n: xs.filter((i) => hasFlag(i, f)).length, ses: P.uniq(xs.filter((i) => hasFlag(i, f)).map((i) => i.se)) }));
    // repeated patterns: same flag 3+ times in 3 days for one SE
    const pats = [];
    Object.entries(P.groupBy(xs.filter((i) => flagsOf(i).length), (i) => i.se)).forEach(([se, list]) => {
      const c = P.groupBy(list.flatMap(flagsOf), (f) => f);
      Object.entries(c).forEach(([f, l]) => { if (l.length >= 3) pats.push({ id: se + f, se, f, n: l.length }); });
    });
    pats.sort((a, b) => b.n - a.n);
    const coachTasks = D.tasks.filter((t) => /coach/i.test(t.title) && ses.some((s) => s.id === t.se));
    const r = D.seeded('coach-trend');
    const weeks = ['W41', 'W42', 'W43', 'W44', 'W45', 'W46'];
    const rate = weeks.map((w, i) => +(0.34 - i * 0.025 + (r() - 0.5) * 0.03).toFixed(3));
    const pitch = weeks.map((w, i) => +(0.48 + i * 0.03 + (r() - 0.5) * 0.03).toFixed(3));
    return `${R.q.se ? `<div class="row"><span class="chip">SE: ${esc(D.seById[R.q.se].name)}<a href="${P.href({ se: null })}" aria-label="Remove" style="display:grid;place-items:center;width:18px;height:18px;color:var(--blue-600)">${P.ic('x').replace('<svg ', '<svg style="width:12px;height:12px" ')}</a></span></div>` : ''}
    ${P.err('AI observations need your review before any action. They never change incentives or ratings on their own.', 'info')}
    <div class="grid g-21">
      ${P.card({ t: 'Coaching flags by behaviour', sub: 'Last 3 days · click to see interactions', body: P.table({ id: 'ix-flags', bar: false, noCols: true, rows: byFlag.map((x) => Object.assign({ id: x.f }, x)), rowGo: (x) => '#/interactions?tab=directory&flag=' + encodeURIComponent(x.f), sort: { k: 'n', d: -1 }, cols: [
        { k: 'f', l: 'Behaviour', r: (x) => `<b>${esc(x.f)}</b>` }, { k: 'n', l: 'Interactions', num: 1 }, { k: 'ses', l: 'SEs', num: 1, v: (x) => x.ses.length, r: (x) => x.ses.length },
        { k: 'bar', l: 'Share', nosort: 1, r: (x) => P.cellBar(x.n / Math.max(1, xs.length)) }] }) })}
      ${P.card({ t: 'Improvement over time', sub: 'Territory · illustrative trend', body: P.ch.line({ labels: weeks, series: [{ v: pitch, c: '#2450a3', l: 'Partnr pitched', dots: 1 }, { v: rate, c: '#e2a400', l: 'Flag rate', dots: 1 }], fmt: (v) => P.pct(v), h: 190 }) + P.ch.legend([['#2450a3', 'Partnr pitched'], ['#e8833a', 'Interactions with a flag']]) })}
    </div>
    <div class="grid g2">
      ${P.card({ t: 'Repeated patterns', sub: 'Same flag 3+ times in 3 days', body: pats.length ? `<div class="list">${pats.slice(0, 8).map((p) => `<div class="li"><div class="lm"><div class="lt"><a href="${P.L.se(p.se, 'calls')}">${esc(D.seById[p.se].name)}</a></div><div class="ls">${esc(p.f)} · ${p.n} times</div></div><button class="btn xs" data-act="task" data-se="${p.se}" data-title="Coaching: ${esc(p.f)}">${P.ic('check')}Coach</button></div>`).join('')}</div>` : P.empty('No repeated patterns', '', 'check') })}
      ${P.card({ t: 'Coaching tasks', sub: 'Acknowledgement tracked in SE app', body: coachTasks.length ? `<div class="list">${coachTasks.slice(0, 10).map((t) => `<div class="li"><div class="lm"><div class="lt"><span>${esc(t.title)}</span></div><div class="ls">${esc(D.seById[t.se].name)} · due ${esc(t.due)}</div></div>${P.badge(t.status, t.status === 'Done' ? 'pos' : t.status === 'Acknowledged' || t.status === 'In progress' ? 'info' : 'warn')}</div>`).join('')}</div>` : P.empty('No coaching tasks yet', 'Assign from a flagged call or pattern.', 'mic') })}
    </div>
    ${P.table({ id: 'ix-coach-ses', title: 'SEs needing coaching', rows: ses.filter((s) => s.coaching), noun: 'SEs', select: true, bulk: [{ l: 'Assign coaching task', act: 'ixBulkCoach', icon: 'check' }], rowGo: (s) => P.L.se(s.id, 'calls'), sort: { k: 'pitch', d: 1 }, cols: [
      { k: 'name', l: 'SE', v: (s) => s.name, r: (s) => P.who(s) }, { k: 'pitch', l: 'Partnr pitched', num: 1, v: (s) => s.quality.pitchPartnr, r: (s) => P.pct(s.quality.pitchPartnr) },
      { k: 'ask', l: 'Order asked', num: 1, v: (s) => s.quality.askOrder, r: (s) => P.pct(s.quality.askOrder) }, { k: 'short', l: 'Short visits', num: 1, v: (s) => s.quality.shortVisits, r: (s) => s.quality.shortVisits },
      { k: 'band', l: 'Band', v: (s) => s.band, r: (s) => P.bandB(s.band) },
      { k: 'notes', l: 'Manager notes', nosort: 1, r: (s) => { const n = Object.values(P.S.ix.notes).filter((x) => x.se === s.id); return n.length ? esc(n[n.length - 1].text) : '<span class="faint">—</span>'; }, cls: 'wrap' },
    ], empty: { t: 'No SEs flagged for coaching', s: '' } })}`;
  }
  P.A.ixBulkCoach = (d) => { P.S.modal = { n: 'task', ses: d.ids, title: 'Coaching: review recent calls together' }; };

  /* ================= Detail route ================= */
  P.route('interaction', {
    title: (R) => { const i = D.intById[R.arg]; return i ? (i.type === 'visit' ? 'Visit details' : 'Call details') : 'Interaction not found'; },
    // used only when the page is opened directly (a link from outside); otherwise the breadcrumbs follow the Manager’s own path
    crumbs: (R) => { const i = D.intById[R.arg]; return i ? [['Calls & Visits', '#/interactions?tab=directory'], [D.seById[i.se].name, P.L.se(i.se, 'vc')], [(i.type === 'visit' ? 'Visit · ' : 'Call · ') + ((D.mechById[i.mech] || {}).name || i.id)]] : [['Calls, Visits & Coaching', '#/interactions']]; },
    render: renderDetail,
  });

  const OBJ = [
    ['Price', 'Castrol wala ₹40 sasta milta hai mujhe.', 'Bhai, 2 pack pe 5% off hai — net price same aa jayega, aur margin zyada.'],
    ['Credit', 'Udhaar 7 din ka chahiye, abhi cash tight hai.', 'Credit terms main Manager se confirm karke bataunga, aaj chhota order le lo.'],
    ['Trust', 'Partnr oil pehle use nahi kiya, customer complain karega toh?', 'Same warranty as OEM. Customer wapas aaye toh hum replace karenge.'],
    ['Stock', 'Pichli baar delivery late thi.', 'Ab same-day delivery hai Sector 14 store se. Main track karke dunga.'],
  ];
  function detail(i) {
    if (i._d) return i._d;
    const r = D.seeded(i.id); const pick = (a) => a[Math.floor(r() * a.length)];
    const m = D.mechById[i.mech]; const s = D.seById[i.se];
    const len = Math.max(60, i.dur * 60);
    const tagObj = { price: OBJ[0], credit: OBJ[1], other: OBJ[2], delivery: OBJ[3], inventory: OBJ[3] };
    const obj = i.issues && i.issues.length ? tagObj[i.issues[0]] : null; const hasPitch = !i.flags.includes(FLAGS[0]); const hasOffer = !i.flags.includes(FLAGS[1]); const asked = !i.flags.includes(FLAGS[2]);
    const owner = m.owner.split(' ')[0];
    const lines = [
      ['SE', `Namaste ${owner} ji, ${s.name.split(' ')[0]} from Partnr. Kaisa chal raha hai kaam?`],
      ['Customer', pick(['Theek hai, aaj 6-7 bike service mein hain.', 'Busy hai, jaldi batao.', 'Sab badhiya, Splendor zyada aa rahi hain.'])],
      ['SE', `Pichla order ${m.lastOrderDays == null ? 'abhi tak nahi hua' : m.lastOrderDays + ' din pehle tha'}. Engine oil stock kitna bacha hai?`],
      ['Customer', pick(['10-12 litre bacha hai.', 'Khatam hone wala hai.', `Abhi ${m.otherOilBrand || 'Castrol'} le raha hoon.`]), 'req'],
    ];
    if (hasPitch) lines.push(['SE', 'Partnr Synthetic 20W40 try karo — same grade, better margin. Splendor/Passion ke liye perfect.', 'pitch']);
    if (obj) { lines.push(['Customer', obj[1], 'obj']); lines.push(['SE', obj[2]]); }
    if (hasOffer) lines.push(['SE', pick(['Partnr Switch: 5% off on 2 packs, aaj tak valid.', 'Win-back offer: 7% off, up to ₹300 on ₹1,500+.', 'Brake parts pe ₹150 off on ₹1,500+.']), 'offer']);
    lines.push(['Customer', pick(['Brake shoe bhi chahiye Activa ke liye, 10 piece.', 'Oil filter Splendor wala 20 chahiye.', 'Chain kit ka rate batao.']), 'req']);
    if (asked) lines.push(['SE', 'Toh aaj ka order laga dun? Sham tak delivery ho jayegi.']);
    if (i.outcome === 'Order placed') lines.push(['Customer', 'Haan laga do, 2 pack 20W40 aur filters.', 'commit']);
    else if (i.outcome === 'Follow-up' || i.outcome === 'Interested') lines.push(['Customer', 'Kal call karo, stock dekh ke bataunga. Sample ho toh chhod do.', 'commit']);
    else if (i.outcome === 'Not interested') lines.push(['Customer', 'Abhi nahi, purana supplier theek hai.']);
    else lines.push(['Customer', 'Theek hai, dekhte hain.']);
    lines.push(['SE', 'Dhanyavaad ji, main follow-up karta hoon.']);
    const step = len / (lines.length + 1);
    const tr = lines.map((l, k) => ({ t: Math.round(step * (k + 0.5) + r() * step * 0.4), sp: l[0], tx: l[1], tag: l[2] || null }));
    const products = hasPitch ? P.uniq(['P-OIL-SN5', 'P-OIL-SL', pick(['P-OF', 'ASK-BS', 'HERO-CK', 'P-BS'])]) : P.uniq([pick(['CAS-ACT', 'MOT-3000', 'SRV-PRO']), pick(['ASK-BS', 'HERO-CK', 'CH-SPB'])]);
    const d = {
      len, tr, products, objection: obj ? obj[0] : 'None raised',
      summary: `${owner} ${i.outcome === 'Order placed' ? 'placed an order' : i.outcome === 'Not interested' ? 'declined for now' : 'showed interest'}. ${hasPitch ? 'Partnr 20W40 was pitched.' : 'No Partnr product was pitched.'} ${obj ? 'Main objection: ' + obj[0].toLowerCase() + '.' : 'No objection raised.'} ${hasOffer ? 'Offer explained.' : 'Current offer not mentioned.'}`,
      spoc: `${i.type === 'visit' ? 'Met' : 'Spoke to'} ${owner}. ${i.outcome === 'Order placed' ? 'Order taken' : i.outcome === 'Not interested' ? 'Not ordering this week' : i.outcome === 'No answer' ? 'No answer, will retry' : 'Interested, will confirm'}.${obj ? ' Said ' + { Price: 'price is higher than Castrol', Credit: 'he needs 7-day credit', Trust: 'he is unsure about Partnr quality', Stock: 'last delivery was late' }[obj[0]] + '.' : ''}${hasOffer ? ' Told him about the offer.' : ''}`,
      reqs: tr.filter((x) => x.tag === 'req').map((x) => x.tx),
      offers: tr.filter((x) => x.tag === 'offer').map((x) => x.tx),
      commits: tr.filter((x) => x.tag === 'commit').map((x) => x.tx),
      next: i.outcome === 'Order placed' ? 'Confirm delivery today; pitch brake parts next visit' : i.outcome === 'Not interested' ? 'Retry with win-back offer in 2 weeks' : 'Call back tomorrow with stock check',
    };
    i._d = d; return d;
  }
  P.ixDetail = detail; // shared with the SE profile's interaction drawer (same records, no duplicate data)
  const mmss = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

  function renderDetail(R) {
    const i = D.intById[R.arg];
    if (!i) return P.card({ body: P.empty('Interaction not found', 'It may be outside your scope.', 'phone') });
    const s = D.seById[i.se], m = D.mechById[i.mech], d = detail(i), st = P.S.ix;
    if (st.play && st.play !== i.id) stop();
    const pos = st.cur === i.id ? st.pos : 0;
    const bars = 64; const r = D.seeded(i.id + 'w');
    const hlBars = new Set(d.tr.filter((x) => x.tag).map((x) => Math.floor(x.t / d.len * bars)));
    const wave = Array.from({ length: bars }, (_, k) => `<i class="${k / bars <= pos / d.len && pos > 0 ? 'on' : ''} ${hlBars.has(k) ? 'hl' : ''}" style="height:${(20 + r() * 80).toFixed(0)}%" data-act="ixSeek" data-id="${i.id}" data-t="${Math.round(k / bars * d.len)}"></i>`).join('');
    const curLine = d.tr.reduce((a, x, k) => (x.t <= pos ? k : a), -1);
    const tagL = { req: ['Requirement', 'info'], pitch: ['Partnr pitch', 'pos'], obj: ['Objection', 'warn'], offer: ['Offer', 'gold'], commit: ['Commitment', 'pos'] };
    const audit = [{ at: dayL(i.day) + ' ' + i.time, by: s.name, note: (i.type === 'visit' ? 'Visit' : 'Call') + ' logged · ' + i.outcome }, { at: dayL(i.day), by: 'AI analysis', note: i.flags.length ? i.flags.length + ' flags raised' : 'No flags' }].concat(i.audit || []);
    const notes = Object.values(st.notes).filter((n) => n.int === i.id);
    const declined = i.rec && i.consent === 'declined';
    const consentB = i.consent ? P.badge(CONSENT[i.consent][0], CONSENT[i.consent][1]) : '';
    const player = declined ? P.err('The customer declined recording. Audio and transcript are hidden — use the SE’s logged summary.', 'crit') : i.rec ? (i.consent === 'not_asked' ? P.err('Recording consent was not asked on this ' + i.type + '. Check the SE follows the consent script.', '') : '') + `<div class="player"><button class="play" data-act="ixPlay" data-id="${i.id}" aria-label="${st.play === i.id ? 'Pause' : 'Play'}">${P.ic(st.play === i.id ? 'pause' : 'play').replace('<svg ', '<svg style="width:16px;height:16px" ')}</button><div class="wave" title="Click to seek · yellow = highlight">${wave}</div><span class="num small b">${mmss(pos)} / ${mmss(d.len)}</span></div>` : P.err('No recording for this ' + i.type + (i.type === 'call' && i.outcome === 'No answer' ? ' (not answered).' : '. Summary is from SE notes.'), 'info');
    const steps = stepsOf(i.id);
    const stepsCard = P.card({ t: 'Next steps', sub: steps.filter((x) => x.status === 'Open').length + ' open · owner and due date', acts: P.btn('Add', { act: 'modal', args: { n: 'ixStep', id: i.id }, icon: 'plus', cls: 'sm' }), body: steps.length ? `<div class="list">${steps.map((x) => `<div class="li"><span class="sev ${x.status === 'Done' ? 'positive' : isOverdue(x) ? 'critical' : 'warning'}"></span><div class="lm"><div class="lt"><span class="ell">${esc(x.text)}</span></div><div class="ls">${esc(ownerName(x))} · ${x.status === 'Done' ? 'Done' : isOverdue(x) ? '<b class="neg">' + dueL(x.dueIn) + '</b>' : 'due ' + dueL(x.dueIn).toLowerCase()} · ${x.source === 'AI' ? 'from AI' : x.source === 'CM' ? 'added by CM' : 'logged by SE'}</div></div>${x.status === 'Open' ? `<button class="btn xs" data-act="ixStepDone" data-id="${x.id}">${sm('check')}Done</button>` : ''}</div>`).join('')}</div>` : P.empty('No next steps', 'Add one so it doesn’t get lost.', 'check') });
    const issueCard = P.card({ t: 'Issues raised', sub: i.iss ? 'Owner ' + i.iss.owner + ' · ' + i.iss.status : 'Tag price, inventory, delivery, credit or other', acts: `${P.btn('Tags', { act: 'modal', args: { n: 'ixTags', id: i.id }, icon: 'edit', cls: 'sm' })}${i.iss && i.iss.status !== 'Resolved' ? P.btn('Update', { act: 'modal', args: { n: 'ixResolve', id: i.id }, cls: 'sm primary' }) : ''}`, body: i.issues.length ? `<div class="tag-list">${i.issues.map((t) => P.badge(ISSUE[t][0], ISSUE[t][1])).join('')}${P.badge(i.iss.status, ISS_ST[i.iss.status])}</div>${i.iss.note ? `<div class="note mt8">${esc(i.iss.note)}</div>` : ''}<div class="mt8">${P.timeline(i.iss.history.map((h) => ({ t: h.at.replace('Today ', ''), h: `<b>${esc(h.by)}</b> · ${esc(h.note)}`, c: /Resolved/.test(h.note) ? 'g' : '' })))}</div>` : P.empty('No issues', 'Nothing flagged on this ' + i.type + '.', 'check') });
    // ---- header: shop name with date · time · duration on the right; status chips on one line; the SE responsible; three actions ----
    const V = i.type === 'visit'; const dir = !V && P.ixDir ? P.ixDir(i) : ''; const na = !V && i.outcome === 'No answer';
    const endT = (() => { const [h, mi] = i.time.split(':').map(Number); const t = h * 60 + mi + (i.dur || 0); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); })();
    const chips = [P.badge(i.outcome, outTone(i.outcome)), ...flagsOf(i).map((f) => P.badge(esc(f), 'warn')), consentB, i.review && i.review !== 'Not needed' ? P.badge('Review: ' + i.review.toLowerCase(), i.review === 'Pending' ? 'warn' : i.review === 'Reviewed' ? 'pos' : 'gold') : '', ...i.issues.map((t) => P.badge(ISSUE[t][0] + ' issue', ISSUE[t][1])), i.offPlan ? P.badge('Off-plan', 'gold') : ''].filter(Boolean).join('');
    const ord = i.order && D.orderById[i.order];
    // ---- AI visit review: expected actions for the customer type, minimum time, complaints, one pre-written nudge ----
    const vr = vReview(i);
    const vrMine = vr ? scoped().filter((x) => x.se === i.se && (vReview(x) || {}).needs).length : 0;
    const vIc = (ok) => P.ic(ok ? 'check' : 'x').replace('<svg ', '<svg style="width:13px;height:13px" ');
    const vrCard = !vr ? '' : `<section class="card vr-card" aria-label="AI ${V ? 'visit' : 'call'} review"><div class="vr-h">${P.ic('sparkle').replace('<svg ', '<svg style="width:16px;height:16px" ')}<b>AI ${V ? 'visit' : 'call'} review</b><span class="vr-ty">${esc(vr.T.l)}</span>${P.badge(vr.done + ' of ' + vr.tot + ' expected actions', vr.missed.length >= 2 ? 'crit' : vr.missed.length ? 'warn' : 'pos')}<span class="vr-prop">Expected actions are a proposal until the induction material arrives ${P.illus('Proposed')}</span></div>
      <div class="vr-g"><ul class="vr-list">${vr.acts.map((a) => `<li class="${a.ok ? 'ok' : 'no'}"><span class="vr-i">${vIc(a.ok)}</span><span>${esc(a.l)}</span><em>${a.ok ? 'Done' : 'Missed'}</em></li>`).join('')}</ul>
      <div class="vr-side">
        ${V ? `<div class="vr-kv"><span>Time at the shop</span><b class="${vr.short ? 'neg' : ''}">${vr.short ? 'Short visit · ' + vr.dur + ' min of ' + vr.T.min : vr.dur + ' min · minimum ' + vr.T.min}</b></div>` : `<div class="vr-kv"><span>Call length</span><b>${vr.dur} min · no minimum for calls</b></div>`}
        <div class="vr-kv" title="Only what the SE logged in the visit; call-centre complaints aren’t logged in v1"><span>Complaint logged by the SE</span><b>${vr.complaints.length ? vr.complaints.map((c) => P.badge(esc(c), 'crit', 1)).join(' ') + (i.iss && i.iss.status !== 'Resolved' ? ` <button class="btn xs" data-act="modal" data-n="ixResolve" data-id="${i.id}">Update issue</button>` : '') : '<span class="muted">None</span>'}</b></div>
        <div class="vr-kv"><span>Good</span><b>${vr.good.length ? vr.good.map(esc).join(' · ') : '<span class="muted">No Partnr or extra spare parts pitched</span>'}</b></div>
      </div></div>
      ${vr.text ? `<div class="vr-foot"><span class="vr-sug"><em>Suggested nudge</em>“${esc(vr.text)}”</span><button class="btn sm" data-act="nudge" data-ses="${i.se}" data-text="${esc(vr.text)}">${sm('send')}Nudge ${esc(s.name.split(' ')[0])}</button></div>` : `<div class="vr-foot"><span class="vr-sug muted">Nothing to act on for this ${V ? 'visit' : 'call'}.</span></div>`}
      ${vrMine ? `<div class="vr-se"><a href="#/interactions?tab=directory&se=${s.id}&vr=needs">${esc(s.name.split(' ')[0])}: <b>${vrMine}</b> ${vrMine === 1 ? 'interaction needs' : 'interactions need'} review in the last 3 days</a></div>` : ''}</section>`;
    const head = `<section class="card ix-hd"><div class="ix-h1"><h2>${esc(m.name)}</h2><span class="ix-when">${!V ? `${sm('phone')} ${esc(dir)} call · ` : ''}${dayL(i.day)} · ${i.time}${V ? ` – ${endT}` : ''} · ${na ? 'not connected' : P.fmtDur(P.ixDurSec(i))}</span></div>
      <div class="ix-chips">${chips}</div>
      <div class="ix-h3"><div class="ix-who"><a href="${P.L.se(s.id)}">${P.av(s.name, s.photo, 'ix-av')}</a><div><span>Sales executive responsible</span><a class="nm" href="${P.L.se(s.id)}">${esc(s.name)}</a></div></div>
        <div class="ix-meta"><span>Owner <b>${esc(m.owner)}</b></span><span>${esc(m.area || '')} · ${esc(P.storeName(i.store).replace(/ \(.*\)/, ''))}</span>${ord ? `<span>Order <a href="${P.L.order(ord.id)}"><b>${P.inr(ord.amount)}</b></a></span>` : ''}</div>
        <span class="sp"></span><div class="ix-acts">${P.btn('Call SE', { act: 'call', args: { se: s.id }, icon: 'phone', cls: 'sm primary' })}${P.btn('Message SE', { act: 'message', args: { se: s.id }, icon: 'msg', cls: 'sm' })}${P.btn('Call mechanic', { act: 'modal', args: { n: 'ixCallMech', id: i.id }, icon: 'phone', cls: 'sm' })}</div></div></section>`;
    // ---- AI summary, full width ----
    const ai = `<section class="card ix-ai"><div class="h">${P.ic('sparkle').replace('<svg ', '<svg style="width:16px;height:16px" ')}<b>AI summary</b><span>Confidence ${P.pct(i.conf)} · suggestions only</span></div>
      <p>${declined ? 'Summary limited — recording declined. ' : ''}${esc(d.summary)}</p>
      <div class="ix-aig"><div><span>Requirements</span><b>${d.reqs.map(esc).join('<br>') || '—'}</b></div><div><span>Products discussed</span><b>${d.products.map((k) => `<a href="${P.L.sku(k)}">${esc(D.skuById[k].name)}</a>`).join('<br>')}</b></div><div><span>Offers pitched</span><b>${d.offers.map(esc).join('<br>') || '<span class="warn-t">None</span>'}</b></div><div><span>Objection</span><b>${esc(d.objection)}</b></div><div><span>Commitments</span><b>${d.commits.map(esc).join('<br>') || '—'}</b></div><div><span>Suggested next step</span><b>${esc(d.next)}</b></div></div></section>`;
    // ---- what the SE logged: check-in/out (visit) or direction/duration (call), any issue and their note ----
    const kv = (l, v) => `<div><span>${l}</span><b>${v}</b></div>`;
    const logged = P.card({ t: 'SE’s logged summary', sub: `Logged by ${esc(s.name.split(' ')[0])} · ${dayL(i.day)}`, body: `<div class="ix-kv">${V ? kv('Checked in', i.time) + kv('Checked out', endT) + kv('Time at the shop', P.fmtDur(P.ixDurSec(i))) : kv('Direction', esc(dir) + ' call') + kv('Started', i.time) + kv('Call duration', na ? 'Not connected' : P.fmtDur(P.ixDurSec(i)))}${kv('Outcome', P.badge(i.outcome, outTone(i.outcome)))}${kv('Issue noted', i.issues.length ? i.issues.map((t) => P.badge(ISSUE[t][0], ISSUE[t][1])).join(' ') : '<span class="muted">None</span>')}</div>
      ${formOf(i) ? `<div class="ix-note"><span>SE’s note</span><p>“${esc(d.spoc)}”</p></div>` : `<div class="ix-note ix-nf"><span>Visit form not filled</span><p>${esc(s.name.split(' ')[0])} didn’t fill the optional form or add a note, which is common today. Only the start and end time were recorded.</p></div>`}` });
    // ---- recording: the player stays visible, the transcript opens on demand ----
    const trOpen = !!(st.tr || {})[i.id];
    const recCard = P.card({ t: 'Recording & transcript', sub: i.rec && !declined ? 'Hindi–English · auto-transcribed' : '', body: player + (i.rec && !declined ? `<button class="ix-trt" data-act="ixTr" data-id="${i.id}" aria-expanded="${trOpen}">${trOpen ? 'Hide' : 'Show'} transcript <span>${d.tr.length} lines</span>${P.ic(trOpen ? 'up' : 'down').replace('<svg ', '<svg style="width:14px;height:14px" ')}</button>${trOpen ? `<div class="transcript mt8">${d.tr.map((x, k) => `<div class="tl ${k === curLine ? 'cur' : ''} ${x.tag ? 'hl' : ''}" data-act="ixSeek" data-id="${i.id}" data-t="${x.t}"><span class="ts">${mmss(x.t)}</span><span class="sp">${x.sp === 'SE' ? esc(s.name.split(' ')[0]) : 'Mechanic'}</span><span>${esc(x.tx)}${x.tag ? ' ' + P.badge(tagL[x.tag][0], tagL[x.tag][1]) : ''}</span></div>`).join('')}</div>` : ''}` : '') });
    // ---- what the visit recorded (client, 13 Nov): start and end time always; the form, notes and photo are optional and mostly skipped. No photo / GPS proof. ----
    const fq = (on, yes, no) => (on ? `<span>${yes}</span>` : `<span class="muted">${no}</span>`);
    const ev = V ? P.card({ t: 'What the visit recorded', sub: 'Start and end time are recorded on every visit · the form, notes and photo are optional', body: `<div class="ix-kv">${kv('Visit form', fq(formOf(i), 'Filled', 'Not filled'))}${kv('Notes', fq(formOf(i), 'Added', 'None'))}${kv('Photo', fq(i.photo, 'Attached by the SE', 'Not attached'))}</div>
      <div class="note mt8">Start and end time are not proof of presence; there is no photo or GPS check on visits today.</div>` }) : '';
    const hl = P.card({ t: 'Highlights', body: d.tr.filter((x) => x.tag).map((x) => `<div class="ix-hl"><span class="ts" data-act="ixSeek" data-id="${i.id}" data-t="${x.t}">${mmss(x.t)}</span><span>${P.badge(tagL[x.tag][0], tagL[x.tag][1])} ${esc(x.tx)}</span></div>`).join('') || P.empty('No highlights', '', 'sparkle') });
    return `${head}${ai}${vrCard}<div class="grid g-21 ix-g"><div class="grid" style="gap:16px;align-content:start">${logged}${recCard}${ev}</div><div class="grid" style="gap:16px;align-content:start">${stepsCard}${issueCard}${hl}</div></div>`;
  }
  P.A.ixTr = (d) => { const st = P.S.ix; st.tr = st.tr || {}; st.tr[d.id] = !st.tr[d.id]; };
  P.modals.ixCallMech = (m) => { const i = D.intById[m.id]; const mm = D.mechById[i.mech];
    return { title: `Call ${esc(mm.owner)}`, sub: `${esc(mm.name)} · ${esc(mm.area || '')}`, body: `<div class="list"><div class="li">${P.mechA(mm, mm.owner)}<span class="sp"></span><span class="num">${esc(mm.phone)}</span></div></div><div class="note mt8">Calls go through the masked calling bridge, so neither number is shown to the other side.</div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="ixCallMechGo" data-id="${i.id}">${P.ic('phone')}Start call</button>` }; };
  P.A.ixCallMechGo = (d) => { const i = D.intById[d.id]; P.S.modal = null; P.toast('Calling ' + esc(D.mechById[i.mech].owner) + ' (prototype — no real call is placed)'); };
  P.css(`.ix-hd{display:flex;flex-direction:column;gap:10px}.ix-h1{display:flex;align-items:baseline;gap:16px;justify-content:space-between;flex-wrap:wrap}.ix-h1 h2{margin:0;font-size:20px;font-weight:600;color:#14224a}.ix-when{display:inline-flex;align-items:center;gap:4px;font-size:13px;color:#4a536a;font-variant-numeric:tabular-nums;white-space:nowrap}
  .ix-chips{display:flex;align-items:center;gap:6px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.ix-chips::-webkit-scrollbar{display:none}.ix-chips .badge{flex:none;white-space:nowrap}
  .ix-h3{display:flex;align-items:center;gap:18px;flex-wrap:wrap;padding-top:12px;border-top:1px solid #eef0f4}.ix-who{display:flex;align-items:center;gap:10px}.ix-who img.ix-av{width:36px;height:36px;border-radius:50%}.ix-who>div{display:flex;flex-direction:column}.ix-who span{font-size:11.5px;color:#6d7794}.ix-who .nm{font-size:14px;font-weight:600;color:#14224a;text-decoration:none}.ix-who .nm:hover{text-decoration:underline}
  .ix-meta{display:flex;gap:14px;flex-wrap:wrap;font-size:12.5px;color:#6d7794}.ix-meta b{color:#14224a;font-weight:600}.ix-acts{display:flex;gap:8px;flex-wrap:wrap}
  .ix-ai{border:1.5px solid transparent!important;background:var(--ai-fill) padding-box,var(--ai-border,linear-gradient(110deg,#d9cdf7,#f3dfb0)) border-box!important}.ix-ai .h{display:flex;align-items:center;gap:8px;margin-bottom:8px}.ix-ai .h svg{color:#7c4ddb}.ix-ai .h b{font-size:15px;font-weight:600;color:#3f2fa8}.ix-ai .h span{margin-left:auto;font-size:11.5px;color:#8a7fb3}.ix-ai p{margin:0 0 12px;font-size:14px;line-height:1.55;color:#14224a}
  .ix-aig{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.ix-aig>div{display:flex;flex-direction:column;gap:3px;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.75);border:1px solid #ece6fb}.ix-aig span{font-size:11.5px;color:#6d7794}.ix-aig b{font-size:13px;font-weight:500;color:#14224a;line-height:1.45}
  .ix-kv{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}.ix-kv>div{display:flex;flex-direction:column;gap:3px}.ix-kv span{font-size:11.5px;color:#6d7794}.ix-kv b{font-size:13.5px;font-weight:600;color:#14224a}.ix-kv.one{grid-template-columns:1fr}
  .ix-note{margin-top:12px;padding:10px 12px;border-radius:10px;background:#f7f8fb}.ix-note span{font-size:11.5px;color:#6d7794}.ix-note p{margin:4px 0 0;font-size:13px;color:#14224a;line-height:1.5}
  .ix-trt{display:flex;align-items:center;gap:8px;width:100%;margin-top:12px;padding:9px 12px;border:1px solid #e3e7ef;border-radius:10px;background:#fff;font:inherit;font-size:13px;font-weight:600;color:#14224a;cursor:pointer;text-align:left}.ix-trt span{font-weight:400;color:#6d7794;margin-right:auto}.ix-trt:hover{background:#f7f8fb}
  .ix-ev{display:grid;grid-template-columns:200px minmax(0,1fr);gap:14px;align-items:start}.ix-ph{height:150px;border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;padding:10px;background:repeating-linear-gradient(135deg,#eef1f7 0 10px,#f6f8fb 10px 20px);border:1px solid #e3e7ef;color:#6d7794}.ix-ph b{font-size:13px;color:#14224a}.ix-ph em{font-style:normal;font-size:11px}
  @media (max-width:900px){.ix-aig{grid-template-columns:1fr}.ix-ev{grid-template-columns:1fr}}`);
  function stop() { const st = P.S.ix; if (st.timer && typeof clearInterval !== 'undefined') clearInterval(st.timer); st.timer = null; st.play = null; }
  P.A.ixPlay = (d) => {
    const st = P.S.ix; const i = D.intById[d.id]; const len = detail(i).len;
    if (st.play === d.id) { stop(); return; }
    stop(); st.play = d.id; if (st.cur !== d.id) { st.cur = d.id; st.pos = 0; }
    if (st.pos >= len) st.pos = 0;
    st.timer = setInterval(() => {
      if (!P.R || P.R.name !== 'interaction' || P.R.arg !== d.id) { stop(); return; }
      st.pos = Math.min(len, st.pos + 2); if (st.pos >= len) stop();
      if (!P.S.modal && !P.S.drawer) P.render();
    }, 500);
  };
  P.A.ixSeek = (d) => { const st = P.S.ix; st.cur = d.id; st.pos = +d.t; };
  P.A.ixReview = (d) => { setReview(d.id, 'Reviewed', 'Marked reviewed'); P.toast('Marked reviewed'); };
  P.A.ixCoach = (d) => { setReview(d.id, 'Coaching', 'Flagged for coaching'); const i = D.intById[d.id]; P.toast('Flagged for coaching · ' + esc(D.seById[i.se].name), { link: ['Assign task', '#/team?view=coaching&se=' + i.se] }); };
  P.A.ixNoteSave = (d) => {
    const v = P.vals('.modal'); const i = D.intById[d.id]; if (!i) return;
    const id = 'N' + Object.keys(P.S.ix.notes).length;
    P.S.ix.notes[id] = { int: i.id, se: i.se, text: v.text || 'Reviewed together', at: P.clock() };
    if (v.share) P.sendNudge({ text: 'Feedback on ' + i.id + ': ' + (v.text || 'Reviewed together'), ses: [i.se], pri: 'Low' });
    i.audit = i.audit || []; i.audit.push({ at: 'Today ' + P.clock(), by: D.manager.name, note: 'Coaching note added' });
    P.S.modal = null; P.toast('Note saved' + (v.share ? ' and shared with SE' : ''));
  };
})();
