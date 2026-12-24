/* 23 Dec user: every Action Centre case opens as ONE side sheet, built on the Figma "Side sheet" component (page "Final · Side sheets").
   Header: case ID | title, then "Raised … | Due …". Body: titled sections, each a bordered card (Side sheet/Section).
   Footer: Escalate to VP on the left, the decision on the right. No pop-ups for cases, no duplicate action rows. */
(() => {
  const D = P.D; const NA = P.NA; const esc = P.esc;
  const find = (id) => NA.items().find((i) => i.id === id);
  const st = (id) => String(P.storeName(id) || id || '').replace(/ \(.*\)/, '');
  const ago = (m) => { if (m == null) return ''; if (m < 60) return `${Math.max(1, Math.round(m))} min ago`; if (m < 1440) return `${Math.round(m / 60)} h ago`; const d = Math.round(m / 1440); return `${d} ${d === 1 ? 'day' : 'days'} ago`; };
  const cap = (t) => String(t || '').replace(/^./, (c) => c.toUpperCase());
  const first = (n) => String(n || '').split(' ')[0];
  const PRI = { critical: ['Critical', 'crit'], high: ['High', 'warn'], medium: ['Medium', 'info'], low: ['Low', 'mute'] };

  /* 23 Dec copy pass (ux-writing + design-ux-copy skills): titles say who and what happened, no case codes;
     "What happened" in plain sentences; no repeated rows; buttons are verb + object; Escalate to VP only where it fits. */
  const unit = (x) => String(x || '').replace(/^(\d+)h$/, '$1 h').replace(/^(\d+)m$/, '$1 min').replace(/^1d$/, '1 day').replace(/^(\d+)d$/, '$1 days');
  const fmtDue = (d) => { const o = String(d || '').trim(); const s = o.toLowerCase(); let m;
    if (!s) return '';
    if ((m = s.match(/^win-back overdue (\S+)$/))) return `Win-back call ${unit(m[1])} overdue`;
    if ((m = s.match(/^overdue (\S+)$/))) return `${unit(m[1])} overdue`;
    if (s === 'overdue') return 'Overdue';
    if ((m = s.match(/^due in (\S+)$/))) return `Due in ${unit(m[1])}`;
    if (s === 'today' || s === 'due today') return 'Due today';
    if (s === 'before the 15th') return 'Due by the 15th';
    if ((m = o.match(/^due (.+)$/i))) return `Due ${/^(now|tomorrow)$/i.test(m[1]) ? m[1].toLowerCase() : m[1]}`;
    return cap(s); };
  const ctx = (it) => { const se = it.se && D.seById[it.se]; const m = it.mech && D.mechById[it.mech]; return { se, m, nm: se ? se.name : '', f: se ? first(se.name) : '' }; };
  const num = (t, re, d) => { const x = String(t || '').match(re); return x ? x[1] : d; };

  const TITLE = {
    nci: (it, c) => `${c.nm} hasn’t checked in`,
    absent3: (it, c) => `${c.nm} absent 3 days without leave`,
    behind15: (it, c) => `${c.nm} at ${num(it.title, /(\d+)%/, '?')}% of target so far`,
    cancels: (it, c) => `${c.nm}’s cancellations at ${num(it.title, /(\d+)%/, '?')}%`,
    lowvisits: (it) => `Team visits down to ${num(it.title, /\(([\d.]+) a day\)/, '10.5')} a day`,
    idle4: (it, c) => `${c.nm} hasn’t visited in ${num(it.title, /(\d+) h/, '4')} h`,
    retse: (it, c) => `${c.nm}’s returns at ${num(it.title, /(\d+)%/, '?')}% of sales`,
    pipact: (it, c) => `${c.nm} under 80% for ${num(it.title, /(\d+) weeks/, '6')} weeks`,
    pipflag: (it, c) => `${c.nm} under 80% for ${num(it.title, /(\d+) weeks/, '2')} weeks`,
    tcall: (it, c) => `${c.nm} at ${num(it.title, /(\d+)%/, '0')}% of today’s target`,
    twa: (it, c) => `${c.nm} at ${num(it.title, /(\d+)%/, '0')}% of today’s target`,
    tgrp: (it) => `${num(it.title, /(\d+)/, '12')} more SEs behind today’s target`,
    disc: (it, c) => { const x = (D.discrepancies || []).find((d) => d.id === it.id) || {};
      if (x.kind === 'PAY') { const n = String(x.claim || '').match(/₹\s?([\d,]+)/g) || []; const g = n.length > 1 ? Number(n[0].replace(/\D/g, '')) - Number(n[1].replace(/\D/g, '')) : x.amount; return `${c.nm}’s pay is ${P.inr(g, { full: 1 })} short`; }
      if (x.kind === 'GATE') return `${c.nm}’s incentive gate didn’t open`;
      return `${c.nm}’s visit wasn’t counted`; },
    pool: (it) => `${num(it.title, /(\d+) customers/, '6')} ${String(it.title).split(' · ')[0]} customers have no SE`,
    commit: (it) => cap(it.title),
    followup: (it) => cap(it.title),
    custfu: (it) => `Follow-up with ${num(it.title, /with (.+?) is overdue/, 'the customer')} is ${unit(num(it.title, /overdue (\S+ ?d?)$/, '2 d').replace(/ /g, ''))} late`,
    nudgeesc: (it, c) => `${c.nm} hasn’t replied to your nudge`,
    sysnudge: (it, c) => `Check a nudge before it goes to ${c.f}`,
    cancel: (it, c) => `${c.m ? c.m.name : String(it.title).split(' · ')[0]} cancelled ${P.inr(it.amount || 0, { full: 1 })}`,
    closed: (it, c) => `${c.m ? c.m.name : 'Shop'} shut on ${num(it.title, /on (\d+) visits/, '2')} visits`,
    visitreq: (it, c) => (/Location fix/i.test(it.title) ? `${c.nm}’s location fix` : `${c.nm}’s short visit`),
    reassign: (it) => `Move ${num(it.sub, /(\d+) mechanics/, '6')} customers to ${num(it.sub, /→ (.+?) \(/, 'another store')}`,
    return: (it) => { const ap = (D.approvals || []).find((x) => x.id === it.id) || {}; return `${String(ap.detail || it.sub || '').split(' · ')[0] || 'Customer'} wants to return 2 items`; },
    cci: (it, c) => `${c.nm} can’t check in`,
    leave: (it, c) => { const lv = (D.leaveReqs || []).find((x) => x.id === it.id) || {}; return `${c.nm} wants leave on ${lv.date || 'the requested day'}`; },
    achk: (it, c) => (/t-shirt/i.test(it.title) ? `${c.nm}’s selfie shows no T-shirt` : /liveness/i.test(it.title) ? `${c.nm}’s selfie failed the liveness check` : `${c.nm} missed a selfie check`),
    loc: (it, c) => { const f = (D.locFixes || []).find((x) => x.id === it.id) || {}; return `${c.m ? c.m.name : 'Shop'} moved ${f.distM || num(it.sub, /(\d+) m from/, '?')} m`; },
    kyc: (it, c) => `${c.m ? c.m.name : String(it.title).split(' · ')[0]}’s KYC is waiting`,
    issue: () => 'Safety: SE threatened at a shop',
    war: (it, c) => `${c.nm}’s battery warranty claim`,
    preq: (it) => `Part request: ${num(it.why, /× (.+?) · /, 'part')} for ${num(it.why, /× .+? · (.+?) asked/, 'a bike')}`,
    stuck: (it) => `${num(it.title, /(\d+) orders/, '7')} orders stuck in ${String(it.title).split(' · ')[0]}`,
    stock: (it) => `${String(it.title).split(' · ')[0].replace(/ \(.*\)/, '')} out of stock`,
    sent: (it) => { const r = (D.changeRequests || []).find((x) => x.id === (it.open && it.open.id)) || {}; return `Your request: ${String(r.title || it.title).replace(/^Sent · /, '').split(' · ')[0]}`; },
    intent: (it, c) => `${c.nm}’s ${num(it.title, /(\d+) interested/, '7')} interested customers haven’t ordered`,
    firstord: (it, c) => `${num(it.title, /(\d+) verified/, '?')} of ${c.f}’s customers have no first order`,
    campgap: (it) => `${String(it.title).split(' · ')[0]} is behind`,
    driveby: (it, c) => `${c.nm} made ${num(it.title, /(\d+) visits/, '4')} very short visits`,
    evidgrp: (it) => `${num(it.title, /(\d+)/, '49')} calls and visits need a check`,
  };
  ['ai-r-replan', 'ai-r-wb', 'ai-r-pitch', 'ai-r-gate', 'ai-r-pool', 'ai-r-missed', 'ai-r-reorder'].forEach((k) => { TITLE[k] = (it) => cap(it.title); });

  const WHAT = {
    nci: (it) => `No check-in by the 10:30 reporting time. ${num(it.sub, /(\d+) visits planned/, 'Priority')} visits are planned today.`,
    absent3: () => 'No check-in for 3 days in a row, and no leave was applied for.',
    behind15: (it) => `At ${num(it.why, /(\d+)%/, '?')}% of where they should be by now. At this pace they’ll finish well under half the target by the 15th.`,
    cancels: (it) => { const m = String(it.why).match(/\((\d+) of (\d+)\) · e\.g\. (.+)$/); return m ? `${m[1]} of ${m[2]} orders were cancelled in the last 7 days. Main reason: ${m[3]}.` : it.why; },
    idle4: (it) => { const m = String(it.why).match(/since (\d\d:\d\d); nothing in the (\d+)h/); return m ? `No visit since ${m[1]}, and nothing in the ${m[2]} h since Partnr’s reminder.` : it.why; },
    retse: (it) => { const m = String(it.why).match(/(\d+) of (\d+) orders returned \(\d+%\), (₹[\d.]+ ?K) of (₹[\d.]+ ?K) GMV \((\d+)%\).*line is (\d+)%/); return m ? `${m[1]} of ${m[2]} orders were returned in the last 7 days. They were worth ${m[3]} of ${m[4]} in sales, which is ${m[5]}%. The limit is ${m[6]}%.` : it.why; },
    pipact: (it) => `Below 80% of the weekly target for ${num(it.why, /for (\d+) completed/, '6')} weeks in a row. Last week: ${num(it.why, /last week (\d+)%/, '?')}%. Decide whether to start an improvement plan.`,
    pipflag: (it) => `Below 80% of the weekly target for ${num(it.why, /for (\d+) completed/, '2')} weeks in a row. Last week: ${num(it.why, /last week (\d+)%/, '?')}%. This is the first flag; the plan decision comes after 4 weeks.`,
    tcall: (it) => { const m = String(it.why).match(/^(₹[\d.]+ ?K?) of (₹[\d.]+ ?K) expected by (\S+);/); return m ? `${m[1]} of the ${m[2]} expected by ${m[3]}. Lowest on the team today.` : it.why; },
    twa: (it) => { const m = String(it.why).match(/^(₹[\d.]+ ?K) short of the pace for (\S+)$/); return m ? `${m[1]} short of where they should be by ${m[2]}.` : it.why; },
    tgrp: (it) => `${num(it.title, /(\d+)/, '12')} more SEs are behind today’s target. They aren’t on the call or WhatsApp lists, so one group message reaches them all.`,
    pool: (it) => { const m = String(it.why).match(/(\d+) customers unassigned for (\d+)\+ days · (\d+) after their SE left · (\d+) high potential/); return m ? `${m[1]} customers have had no SE for ${m[2]} days or more. ${m[3]} lost their SE when the SE left, and ${m[4]} has high potential.` : it.why; },
    commit: (it, c) => `${c.f || 'The SE'} hasn’t finished this task, and it’s overdue.`,
    followup: (it, c) => `${c.f || 'The SE'} is working on this task. It’s due tomorrow.`,
    custfu: (it, c) => `${c.f} promised to follow up with ${num(it.title, /with (.+?) is overdue/, 'this customer')} and is late. If it slips again, assign a task.`,
    nudgeesc: (it, c) => `${c.f} read your high-priority nudge ${num(it.sub, /sent (.+? ago)/, 'a while ago')} but hasn’t replied. You asked: ${num(it.title, /(“.+”)/, '')}`,
    sysnudge: (it, c) => `A nudge rule wants to tell ${c.f}: ${num(it.title, /· (.+)$/, '')}. Check it before it’s sent.`,
    cancel: (it, c) => `Cancelled because: ${String(it.sub).split(' · ')[0].toLowerCase()}. The win-back call is late and ${c.f || 'the SE'} hasn’t made it yet.`,
    visitreq: (it, c) => { let m = String(it.why).match(/^(\d+)-min visit at (.+?) — “(.+)”/); if (m) return `${c.f} spent ${m[1]} minutes at ${m[2]} and says: “${m[3]}.” Should the visit count?`;
      m = String(it.why).match(/Visit at (.+?) marked ineligible · GPS ±(\d+) m/); return m ? `The visit at ${m[1]} wasn’t counted because the location was off by ${m[2]} m. ${c.f} sent a location fix.` : it.why; },
    reassign: (it, c) => `${c.f} wants to move ${num(it.sub, /(\d+) mechanics/, '6')} customers from ${num(it.sub, /from (.+?) →/, 'one store')} to ${num(it.sub, /→ (.+?) \(/, 'another')}. Moves between stores need the VP’s decision.`,
    achk: (it) => (/t-shirt/i.test(it.title) ? 'There’s no Partnr T-shirt in the check-in selfie, so the day can’t start.' : /liveness/i.test(it.title) ? 'The check-in selfie failed the blink and head-turn check.' : 'No selfie was sent within 10 minutes of the random check.'),
    kyc: (it) => `The KYC is waiting for review. ${String(it.sub).split(' · ')[0]}.`.replace('Address mismatch with map pin', 'The address doesn’t match the map pin'),
    issue: (it, c) => `${c.nm || String(it.why).replace(/^.*reported by /, '')} reported being threatened at a shop over unpaid dues.`,
    war: (it) => { const p = String(it.sub).split(' · '); return `${p[0]}: ${String(p[2] || p[1] || '').replace(/^Voltage/, 'voltage')}. It’s ${num(it.why, /(\d+ months) old/, 'over 24 months')} old and out of warranty.`; },
    preq: (it) => { const m = String(it.why).match(/^(\d+) × (.+?) · (.+?) asked for by (.+?);/); return m ? `${m[4]} asked for ${m[1]} × ${m[2]} (${m[3]}). It’s out of stock or not in the catalogue.` : it.why; },
    stuck: (it) => `${num(it.why, /^(₹[\d.]+ ?K)/, 'Orders')} of orders weren’t dispatched within 4 h. Store Ops handles delivery, so there’s nothing for the SE to do.`,
    stock: (it) => `${num(it.why, /(\d+) open orders/, 'Some')} open orders are waiting on this item. This is a stock problem, not an SE one.`,
    intent: (it) => `${num(it.title, /(\d+) interested/, '?')} customers said they were interested 1 to 2 days ago but haven’t ordered. About ${num(it.why, /about (₹[\d.]+ ?K)/, 'money')} is at stake.`,
    firstord: (it) => `${num(it.title, /(\d+) verified/, '?')} customers are verified but haven’t placed a first order. That’s more than most SEs, and it counts toward the new-customer target.`,
    campgap: (it) => `${num(it.title, /· (\d+)% of target/, '?')}% of the target is done with ${num(it.title, /(\d+)% of the time/, '?')}% of the time gone. Push the offer on today’s visits.`,
    driveby: (it) => `${num(it.why, /^(\d+) visits/, '4')} visits in 2 days lasted under 5 minutes. Check they really happened.`,
    evidgrp: (it) => `${num(it.title, /(\d+)/, '49')} calls and visits have 2 or more warning signs. Review them together in Calls & Visits.`,
  };
  ['ai-r-replan', 'ai-r-wb', 'ai-r-pitch', 'ai-r-gate', 'ai-r-pool', 'ai-r-missed', 'ai-r-reorder'].forEach((k) => { WHAT[k] = (it) => String(it.sub || '').replace(/Medium\/High/, 'Medium and high').replace(/High-priority/g, 'high-priority').replace(/; (\w)/, (x, c) => '. ' + c.toUpperCase()); });

  // Details rows: only facts the header and "What happened" don't already say
  const ROWS = {
    nci: (it, c) => [['Store', esc(st(c.se && c.se.store))]],
    commit: (it) => [['Status', esc(String(it.sub).split(' · ').pop())]],
    followup: (it) => [['Status', esc(String(it.sub).split(' · ').pop())]],
    custfu: (it) => [['Customer said', esc(String(it.sub).split(' · ')[0])]],
    achk: (it) => [['Time', esc(num(it.sub, /· (\d\d:\d\d)$/, ''))]],
    war: (it) => [['Battery', esc(String(it.sub).split(' · ')[0])]],
    stuck: () => [['Handled by', 'Store Ops']],
    stock: (it) => [['Stores', esc(it.sub)]],
    intent: (it) => [['Customers', esc(it.sub)]],
    firstord: (it) => [['Customers', esc(it.sub)]],
    driveby: (it) => [['Shops', esc(it.sub)]],
    campgap: (it) => [['Measured on', esc(String(it.sub).split(' · ')[0])], ['Ends', esc(num(it.sub, /ends (.+)$/, ''))]],
    nudgeesc: (it) => [['Sent', esc(num(it.sub, /sent (.+? ago)/, ''))], ['Status', 'Read, no reply']],
    cancel: () => [],
  };

  // Figma parts
  const sec = (t, inner, action) => `<div class="cp-s"><div class="cp-st">${esc(t)}</div>${inner}${action || ''}</div>`;
  const card = (inner) => `<div class="cp-c">${inner}</div>`;
  const rows = (R) => card(R.filter((r) => r && r[1]).map(([l, v]) => `<div class="cp-r"><span>${esc(l)}</span><b>${v}</b></div>`).join(''));
  const person = (s, right, line) => card(`<div class="cs-pr">${P.av(s.name, s.photo, 'sm')}<span><b>${esc(s.name)}</b><small>${esc(st(s.store))}</small></span>${right ? `<span class="cs-prr">${right}</span>` : ''}</div>${line ? `<p class="cp-q">${line}</p>` : ''}`);
  const hist = (L) => card(L.map((h) => `<div class="cs-h"><i class="${h.c || ''}"></i><span><b>${esc(h.t)}</b>${h.n ? `<small>${esc(h.n)}</small>` : ''}</span><em>${esc(h.at || '')}</em></div>`).join(''));

  const ASSIGNED = { commit: 1, followup: 1 };
  function history(it) {
    const se = it.se && D.seById[it.se];
    const t = it.k === 'sent' ? 'You sent this' : ASSIGNED[it.k] ? 'You assigned this' : se && /claim|request|return|leave|cci|loc|disc|war/.test(it.k + ' ' + it.cat) ? `Raised by ${se.name}` : 'Flagged by Partnr';
    const L = [{ t, at: ago(it.ageMin), c: 'o' }];
    if (it.sys) L.push({ t: 'Partnr tried', n: cap(String(it.sys).replace(/^System /, '').replace(/ \(rule [A-Z]+-\d+\)/g, '')), at: '', c: 'n' });
    NA.hist(it.id).slice().reverse().forEach((h) => L.push({ t: h.by === D.manager.name ? 'You' : h.by, n: h.note, at: String(h.at || '').replace('Today ', ''), c: /reject/i.test(h.note) ? 'r' : /approv|resolv/i.test(h.note) ? 'g' : /escalat/i.test(h.note) ? 'e' : 'n' }));
    const e = D.naEscs && D.naEscs[it.id]; if (e) L.push({ t: `Escalated to ${e.to}`, n: e.reason, at: e.at, c: 'e' });
    return L;
  }

  function generic(it) {
    const c = ctx(it); const se = c.se; const m = c.m;
    const pr = PRI[it.pri] || PRI.medium;
    const what = WHAT[it.k] ? WHAT[it.k](it, c) : cap(it.why);
    const issue = card(`<div class="cs-is">${it.amount ? `<b class="cs-amt">${P.inr(it.amount, { full: 1 })}</b>` : ''}${P.badge(pr[0], pr[1], true)}${it.sst ? P.badge(esc(it.sst), 'mute', true) : ''}</div><p class="cp-q">${esc(what)}</p>`);
    const rec = it.open ? `<button type="button" class="btn cs-rec" data-act="drawer" data-n="${esc(it.open.n)}" data-id="${esc(it.open.id || '')}">Open full record</button>` : it.href ? `<a class="btn cs-rec" href="${it.href}">Open full record</a>` : '';
    const own = it.owner && !/^(You|System)$/.test(it.owner) && !(se && it.owner === se.name) ? ['Owner', esc(it.owner)] : null;
    const R = (ROWS[it.k] ? ROWS[it.k](it, c) : []).concat([m ? ['Customer', `${esc(m.name)} · ${esc(st(m.store || (se && se.store)))}`] : null, it.k === 'stuck' ? null : own]).filter((r) => r && r[1]);
    return sec('What happened', issue) + (se ? sec('Who', person(se, se.cohort ? P.cohort(se.cohort) : '')) : '') + (R.length || rec ? sec('Details', R.length ? rows(R) : '', rec) : '');
  }

  // buttons: verb + object
  function relabel(b, it) { const c = ctx(it); const l = String(b.l || ''); const a = String(b.act || '');
    if (/^Call( SE)?$/.test(l)) return c.f ? `Call ${c.f}` : 'Call SE';
    if (l === 'WhatsApp') return 'Message on WhatsApp';
    if (a === 'acRecAccept') return l === 'Review' ? 'See suggestion' : 'Apply suggestion';
    const MAP = { 'Review orders': 'See cancelled orders', 'Nudge all': 'Nudge all SEs', Resend: 'Send nudge again', 'Flag for PIP': 'Start improvement plan', 'Assign SEs': 'Assign an SE', 'Assign task': 'Assign a task', Escalate: 'Escalate to VP', Review: 'Open record' };
    if (l === 'Send to group') return `Message all ${num(it.title, /(\d+)/, '')} SEs`.replace('  ', ' ');
    if (l === 'Approve' && a === 'acKyc') return 'Approve KYC';
    if (l === 'Nudge SE') return c.f ? `Nudge ${c.f}` : 'Nudge SE';
    return MAP[l] || l; }
  const DEC = (it) => (it.k === 'reassign' ? ['Reject move', 'Forward to VP'] : it.k === 'war' ? ['Reject claim', 'Approve claim'] : it.k === 'visitreq' ? (/Location fix/i.test(it.title) ? ['Reject fix', 'Accept fix'] : ['Don’t count visit', 'Count visit']) : ['Reject', 'Approve']);
  const DONE = /^(Mark done|Record outcome)$/;

  function foot(it) {
    const open = !NA.fin(it.out); const mine = NA.isMine(it);
    if (!open) return `<span class="sp"></span><button type="button" class="btn" data-act="close" data-w="drawer">Close</button>`;
    const B = []; const btn = (b, cls) => NA.btn(Object.assign({}, b, { cls, l: relabel(b, it) }), '').replace(/(class="[^"]*?)\b(xs|sm)\b/g, '$1').replace(/\s{2,}/g, ' '); /* 24 Dec user: every footer button is the normal size */
    const escB = showEsc(it) && !(it.btn && /Esc/i.test(it.btn.act + it.btn.l)) ? `<button type="button" class="btn" data-act="naEsc" data-id="${esc(it.id)}">Escalate to VP</button>` : '';
    const res = (l, cls) => `<button type="button" class="btn ${cls || ''}" data-act="naRes" data-id="${esc(it.id)}" data-v="resolved">${esc(l)}</button>`;
    if (it.dec && mine) { const [r, a] = DEC(it); B.push(`<button type="button" class="btn danger fill" data-act="naDecide" data-id="${esc(it.id)}" data-v="reject">${esc(r)}</button>`); B.push(`<button type="button" class="btn primary" data-act="naDecide" data-id="${esc(it.id)}" data-v="approve">${esc(it.role === 'Forward' ? 'Forward to VP' : a)}</button>`); }
    else if (it.btn && it.btn.l) {
      if (it.btn2 && it.btn2.l && !/Esc/i.test(it.btn2.act + it.btn2.l)) B.push(btn(it.btn2, ''));
      else if (!DONE.test(it.btn.l)) B.push(res(it.resp === 'sug' || /^(AI|SUG)-/.test(it.id) ? 'Dismiss' : 'Already handled'));
      B.push(btn(it.btn, 'primary'));
    } else if (it.k === 'sent' && it.open) B.push(`<button type="button" class="btn primary" data-act="drawer" data-n="${esc(it.open.n)}" data-id="${esc(it.open.id || '')}">Track request</button>`);
    else if (it.k === 'sysnudge' && (it.open || it.href)) { B.push(res('Don’t send')); B.push(it.open ? `<button type="button" class="btn primary" data-act="drawer" data-n="${esc(it.open.n)}" data-id="${esc(it.open.id || '')}">Check nudge</button>` : `<a class="btn primary" href="${it.href}">Check nudge</a>`); }
    else B.push(res(it.k === 'driveby' || it.k === 'evidgrp' ? 'Mark as checked' : 'Mark as handled', 'primary'));
    return `${escB}<span class="sp"></span>${B.join('')}`;
  }

  const canEsc = (it) => !NA.fin(it.out) && it.k !== 'sent' && it.resp !== 'sug' && it.role !== 'Forward' && !/^(AI|SUG)-/.test(it.id) && !(D.naEscs && D.naEscs[it.id]);
  // Escalate to VP only for money decisions, safety and cases past their time
  const showEsc = (it) => canEsc(it) && (it.pri === 'critical' || /^(return|war|disc)$/.test(it.k) || (it.overdue && (it.dec || /^(nci|absent3|cci|loc)$/.test(it.k))));
  P.drawers.naCase = (o) => {
    const it = find(o.id); if (!it) return { title: 'Case not found', body: P.empty('This case is no longer open', '') };
    const c = ctx(it);
    const it2 = WHAT[it.k] ? Object.assign({}, it, { why: WHAT[it.k](it, c) }) : it;
    const cp = P.cpB && P.cpB[it.k] ? P.cpB[it.k](it2) : null;
    const title = TITLE[it.k] ? TITLE[it.k](it, c) : cp ? cp.title : it.title;
    const dueTxt = fmtDue(it.due); const red = it.overdue || /overdue|today|now/i.test(dueTxt);
    const raised = it.k === 'sent' ? 'You sent this' : ASSIGNED[it.k] ? 'You assigned this' : 'Raised';
    const sub = `<span class="cs-id">${esc(it.id)}</span><span class="cs-sep"></span>${raised} ${esc(ago(it.ageMin) || 'today')}${dueTxt ? `<span class="cs-sep"></span><span class="${red ? 'cs-due' : ''}">${esc(dueTxt)}</span>` : ''}`;
    const body = `<div class="cp cs">${cp ? cp.body : generic(it)}${sec('History', hist(history(it)), `<button type="button" class="btn cs-note" data-act="naNote" data-id="${esc(it.id)}">${P.ic('plus')}Add note</button>`)}</div>`;
    let ft = cp && cp.foot ? cp.foot : foot(it);
    if (cp && !/naEsc|cpEsc|Escalate|Forward/.test(ft) && showEsc(it)) ft = `<button type="button" class="btn" data-act="naEsc" data-id="${esc(it.id)}">Escalate to VP</button>` + ft;
    return { title: `<span class="cs-t">${esc(title)}</span>`, sub, body, foot: ft };
  };

  // every way into a case opens the side sheet
  P.A.naOpen = (d) => { const it = find(d.id); if (!it) return; P.S.pop = null; P.S.modal = null; P.S.drawer = { n: 'naCase', id: it.id }; };
  P.A.naNote = (d) => { P.S.modal = { n: 'naNoteM', id: d.id }; };
  P.modals.naNoteM = (m) => ({ title: 'Add note', sub: '', body: `<div class="fld"><label for="cs-n">Note</label><textarea class="inp" id="cs-n" name="note" rows="4" placeholder="What happened, or what you decided"></textarea></div>`,
    foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="naNoteDo" data-id="${esc(m.id)}">Add note</button>` });
  P.A.naNoteDo = (d) => { const v = P.vals('.modal'); const n = String(v.note || '').trim(); if (!n) { P.toast('Write a note first', { err: 1 }); return false; }
    (D.naHist[d.id] = D.naHist[d.id] || []).unshift({ at: 'Today ' + P.clock(), by: D.manager.name, note: n }); P.S.modal = null; P.toast('Note added'); };

  P.css(`
  body .drawer:has(> .db > .cp.cs):not(#a):not(#b):not(#c) { width: min(640px, calc(100vw - 20px)) !important; }
  body .drawer:has(> .db > .cp.cs) > .df:not(#a):not(#b):not(#c):not(#d) { justify-content: flex-start !important; }
  body .drawer:has(> .db > .cp.cs) > .df > .sp:not(#a):not(#b):not(#c):not(#d) { flex: 1 1 auto !important; display: block !important; }
  body .drawer:has(> .db > .cp.cs) > .df > [data-act="naEsc"]:not(#a):not(#b):not(#c):not(#d):not(#e) { order: 1 !important; margin: 0 !important; }
  body .drawer:has(> .db > .cp.cs) > .df > .sp:not(#a):not(#b):not(#c):not(#d):not(#e) { order: 2 !important; }
  body .drawer .cs-t { display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  body .drawer .cs-sep { display: inline-block; width: 1px; height: 14px; background: #d1d5db; margin: 0 8px; vertical-align: middle; }
  body .drawer .cs-t .cs-sep { height: 18px; margin: 0; }
  body .drawer .cs-due { color: #c0322a; }
  body .cp.cs:not(#a):not(#b):not(#c) { gap: 20px; }
  body .cp.cs .cs-is { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
  body .cp.cs .cs-amt { font: 500 20px/28px Poppins, Inter, sans-serif; color: #111318; }
  body .cp.cs .cs-pr { display: flex; align-items: center; gap: 12px; }
  body .cp.cs .cs-pr > span:not(.cs-prr) { display: flex; flex-direction: column; min-width: 0; }
  body .cp.cs .cs-pr b { font: 500 14px/20px Poppins, Inter, sans-serif; color: #111318; }
  body .cp.cs .cs-pr small { font: 400 12px/18px Poppins, Inter, sans-serif; color: #4b5563; }
  body .cp.cs .cs-prr { margin-left: auto; }
  body .cp.cs .cs-h { display: grid; grid-template-columns: 8px minmax(0, 1fr) auto; gap: 8px; align-items: baseline; }
  body .cp.cs .cs-h > i { width: 6px; height: 6px; border-radius: 50%; background: #9ca3af; transform: translateY(-2px); }
  body .cp.cs .cs-h > i.o { background: #e0a526; } body .cp.cs .cs-h > i.e { background: #2450a3; } body .cp.cs .cs-h > i.g { background: #3daf78; } body .cp.cs .cs-h > i.r { background: #e5554a; }
  body .cp.cs .cs-h > span { display: flex; flex-direction: column; min-width: 0; }
  body .cp.cs .cs-h b { font: 500 12px/18px Poppins, Inter, sans-serif; color: #111318; }
  body .cp.cs .cs-h small { font: 400 12px/18px Poppins, Inter, sans-serif; color: #4b5563; }
  body .cp.cs .cs-h em { font: 400 12px/18px Poppins, Inter, sans-serif; font-style: normal; color: #4b5563; white-space: nowrap; }
  body .cp.cs .cs-note, body .cp.cs .cs-rec { align-self: flex-start; margin-top: 4px; }
  body .cp.cs .cs-note svg { width: 16px; height: 16px; }
  `);
})();
