/* 22 Dec user: Action Centre cases open as pop-ups (Figma "Final · Overview" › Case pop-ups). Return is the one side sheet.
   Each pop-up says the issue in its title, shows only what the decision needs, and has the decision in the footer.
   "Check-in looks unusual" is gone: the app does not let an SE check in that far away, so there is nothing to decide. */
(() => {
  const D = P.D; const esc = P.esc || ((s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]));
  const items = () => (P.NA && P.NA.items ? P.NA.items() : []);
  const find = (id) => items().find((i) => i.id === id);
  const st = (id) => String(P.storeName(id) || id).replace(/ \(.*\)/, '');
  const first = (n) => String(n || '').split(' ')[0];
  const hsh = (s) => { let h = 0; String(s).split('').forEach((c) => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return h; };
  const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const ago = (m) => (m < 60 ? `${Math.max(1, m)} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`);
  const at = (m) => { const t = (D.nowMin || 600) - (m || 0); const h = Math.floor(((t % 1440) + 1440) % 1440 / 60), mm = ((t % 60) + 60) % 60; return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`; };

  // building blocks, one per Figma part
  const sec = (t, inner) => `<div class="cp-s"><div class="cp-st">${esc(t)}</div>${inner}</div>`;
  const card = (inner) => `<div class="cp-c">${inner}</div>`;
  const rows = (R) => card(R.map(([l, v]) => `<div class="cp-r"><span>${esc(l)}</span><b>${esc(v)}</b></div>`).join(''));
  const quote = (t) => card(`<p class="cp-q">${esc(t)}</p>`);
  const note = (t) => `<div class="cp-n">${P.ic('info')}<span>${esc(t)}</span></div>`;
  const imgs = (L) => `<div class="cp-im">${L.map((c) => `<div class="cp-ph">${esc(c)}</div>`).join('')}</div>`;
  const btn = (l, act, cls, extra) => `<button type="button" class="btn ${cls || ''}" data-act="${act}" ${extra || ''}>${esc(l)}</button>`;
  const doB = (l, id, v, cls) => btn(l, 'cpDo', cls, `data-id="${esc(id)}" data-v="${v}"`);
  const foot = (left, sec2, prim) => `${left || ''}<span class="sp"></span>${sec2}${prim}`;

  const B = {};
  B.leave = (it) => { const lv = (D.leaveReqs || []).find((x) => x.id === it.id) || {}; const se = D.seById[it.se] || {};
    const mates = Object.values(D.seById).filter((s) => s.store === se.store && s.id !== se.id).slice(0, 2).map((s) => s.name);
    return { title: `Leave on ${lv.date || 'the requested day'}`, sub: `${se.name} · ${st(se.store)} · asked ${ago(lv.ageMin || it.ageMin || 60)}`,
      body: sec('Reason', quote(`“${lv.reason || 'Personal work'}.”`)) + sec('Details', rows([['Dates', `${lv.date} · 1 day`], ['Type', `${lv.kind || 'Casual'} leave`], ['Leave left', `${6 + (hsh(it.id) % 5)} of 12 days`]]))
        + (mates.length ? note(`If you approve, ${first(se.name)}’s ${10 + (hsh(it.id) % 9)} visits move to ${mates.join(' and ')} in the same store.`) : ''),
      foot: foot('', doB('Reject leave', it.id, 'reject', 'danger fill'), doB('Approve leave', it.id, 'approve', 'primary')) }; };

  B.cci = (it) => { const c = (D.cciCases || []).find((x) => x.id === it.id) || {}; const se = D.seById[it.se] || {}; const h = hsh(it.id);
    return { title: `Can’t check in: ${String(c.reason || 'GPS failing').replace(/^./, (x) => x.toLowerCase())}`, sub: `${se.name} · ${st(se.store)} · asked ${at(c.ageMin || it.ageMin)}`,
      body: sec('Reason', quote(`“${c.reason || 'Phone GPS not working since this morning'}.”`))
        + sec('Check-in attempts', rows([['Tried', `${2 + (h % 3)} times, ${at((c.ageMin || 60) + 11)} to ${at((c.ageMin || 60) + 2)}`], ['App said', 'Location not available'], ['Phone network', `About ${100 + (h % 5) * 50} m from ${st(se.store)} dark store`], ['Past GPS issues', h % 3 ? 'None this month' : '1 this month']]))
        + (c.photo !== false ? sec('Selfie', imgs([`Selfie at ${at((c.ageMin || 60) + 2)}`])) : ''),
      foot: foot('', doB('Mark absent', it.id, 'reject'), doB('Count as present', it.id, 'approve', 'primary')) }; };

  B.loc = (it) => { const f = (D.locFixes || []).find((x) => x.id === it.id) || {}; const m = D.mechById[it.mech] || {}; const se = D.seById[it.se] || {}; const a = m.area || st(m.store); const h = hsh(it.id);
    return { title: `Shop moved ${f.distM || 320} m`, sub: `${m.name} · ${st(m.store)} · reported by ${se.name}`,
      body: sec('Shop photo', imgs([`Taken today, ${at(f.ageMin || it.ageMin)}`])) + sec('Check', rows([['Saved location', `Shop ${4 + (h % 30)}, ${a} Market`], ['New location', `Plot ${1 + (h % 12)}, Block ${'ABCDEFGH'[h % 8]}, ${a}`], ['Distance', `${f.distM || 320} m apart`]])),
      foot: foot('', doB('Keep old location', it.id, 'reject'), doB('Use new location', it.id, 'approve', 'primary')) }; };

  B.closed = (it) => { const m = D.mechById[it.mech] || {}; const se = D.seById[it.se] || {}; const n = Number((String(it.title).match(/on (\d+) visits/) || [0, 3])[1]);
    const days = Array.from({ length: n }, (_, k) => `${19 + k - (n - 3)} Dec`);
    return { title: `Shop shut on ${n} visits`, sub: `${m.name} · ${st(m.store)} · since ${days[0]}`,
      body: sec('Visit photos', imgs(days)) + sec('Shop activity', rows([['Last visit', `${days[days.length - 1]} · found shut (${first(se.name)})`], ['Last order', m.lastOrderDays != null ? `${m.lastOrderDays} days ago` : '—'], ['Orders in 90 days', String(m.orders90 != null ? m.orders90 : '—')]])),
      foot: foot('', btn('Keep shop active', 'naRes', '', `data-id="${esc(it.id)}" data-v="noeffect"`), btn('Mark shop closed', 'naRes', 'primary', `data-id="${esc(it.id)}" data-v="resolved"`)) }; };

  B.sent = (it) => { const r = (D.changeRequests || []).find((x) => x.id === (it.open && it.open.id)) || {}; const vp = (D.manager.reportsTo || {}).name || 'the VP';
    return { title: r.title || String(it.title).replace(/^Sent · /, ''), sub: `Sent to ${vp} (VP) · ${r.at || ''}`,
      body: sec('Request', rows([['Change', r.impact || it.sub], ['Sent', `${r.at} · ${ago(it.ageMin || 1440)}`], ['Status', `Waiting for ${vp} (VP)`]])) + sec('Your reason', quote(r.reason || it.why)),
      foot: foot('', '', btn('Withdraw request', 'cpWithdraw', '', `data-id="${esc(it.id)}"`)) }; };

  B.idle4 = (it) => { const se = D.seById[it.se] || {}; const h = hsh(it.id); const last = (String(it.sub).match(/last visit (\d\d:\d\d)/) || [0, '11:25'])[1];
    const plan = 12 + (h % 5), done = 3 + (h % 4), tg = 12000, sold = 2000 + (h % 5) * 600;
    const msg = `${first(se.name)}, no visit since ${last}. Please start your next visit now and update the app.`;
    return { title: `No work for ${String(it.title).match(/(\d+) h/) ? String(it.title).match(/(\d+) h/)[1] + ' hours' : 'hours'}`, sub: `${se.name} · ${st(se.store)} · handed to you ${at(60)}`,
      body: sec('What happened', quote(String(it.why))) + sec('Today', rows([['Visits', `${done} of ${plan}`], ['Sales', `${inr(sold)} of ${inr(tg)}`]]))
        + `<div class="cp-s"><label class="cp-st" for="cp-msg">Message</label><textarea class="inp cp-ta" id="cp-msg" name="text">${esc(msg)}</textarea><div class="cp-h">AI-written · edit before sending</div></div>`,
      foot: foot('', btn('Not today', 'naRes', '', `data-id="${esc(it.id)}" data-v="noeffect"`), btn('Send nudge', 'cpNudge', 'primary', `data-id="${esc(it.id)}"`)) }; };

  B.lowvisits = (it) => { const now = Number((String(it.title).match(/\(([\d.]+) a day\)/) || [0, 10.5])[1]);
    const ses = Object.values(D.seById).filter((s) => (s.act || {}).status === 'idle' || s.lowActivity).slice(0, 3);
    return { title: `Visits down to ${now} a day`, sub: `Your team · flagged today ${at(it.ageMin || 120)}`,
      body: sec('What changed', card(`<div class="cp-t"><span></span><span>Earlier</span><span>Now</span><span>Visits a day</span><span>${(now * 1.38).toFixed(1)}</span><b>${now}</b><span>Orders a day</span><span>${(now * 0.62).toFixed(1)}</span><b>${(now * 0.42).toFixed(1)}</b></div><hr class="cp-hr"><div class="cp-r"><span>Daily norm</span><b>15 visits a SE</b></div>`))
        + (ses.length ? sec('Biggest drop', card(ses.map((s, k) => `<div class="cp-p">${P.av(s.name, s.photo, 'sm')}<span>${esc(s.name)}</span><b>−${9 - k * 2} visits</b></div>`).join(''))) : '')
        + note('Suggested: set a focus day for the stores with the biggest drop tomorrow.'),
      foot: foot('', btn(`Nudge ${ses.length} SEs`, 'modal', '', `data-n="nudge" data-ses="${esc(ses.map((s) => s.id).join(','))}"`), btn('Set focus day', 'cpFocus', 'primary', `data-id="${esc(it.id)}"`)) }; };

  B.disc = (it) => { const x = (D.discrepancies || []).find((d) => d.id === it.id) || {}; const se = D.seById[it.se] || {};
    const nums = String(x.claim || '').match(/₹\s?([\d,]+)/g) || []; const gap = nums.length > 1 ? Number(nums[0].replace(/\D/g, '')) - Number(nums[1].replace(/\D/g, '')) : x.amount;
    return { title: `${x.type ? String(x.type).replace(/ differ.*/, '') : 'Pay claim'}: ${inr(gap || x.amount || 0)} short`, sub: `${se.name} · ${st(se.store)} · raised ${x.raised || ''}${x.due ? ' · due ' + x.due : ''}`,
      body: sec(`${first(se.name)}’s claim`, quote(`“${x.claim || ''}.”`)) + sec('Check', rows([['Checked against', x.evidence || '—'], x.kind === 'PAY' ? ['Why the gap', 'Two orders were cancelled after the week closed'] : null, ['At stake', inr(x.kind === 'PAY' ? gap : (x.amount || 0))]].filter(Boolean))),
      foot: foot(btn('Escalate to VP', 'naEsc', 'cp-left', `data-id="${esc(it.id)}"`), doB('Reject claim', it.id, 'reject', 'danger fill'), doB('Approve claim', it.id, 'approve', 'primary')) }; };

  // Return: the one side sheet
  B.return = (it) => { const ap = (D.approvals || []).find((x) => x.id === it.id) || {}; const se = D.seById[it.se] || {}; const p = String(ap.detail || it.sub || '').split(' · ');
    const cust = p[0] || 'Customer'; const total = Number(String(p[1] || '').replace(/\D/g, '')) || 3240; const reason = p[2] || 'Damaged on delivery';
    const m = Object.values(D.mechById).find((x) => x.name === cust) || {}; const a = Math.round(total * 0.58);
    const its = [['Castrol Activ 4T 20W-40', 'Scooter · 1 L × 2', a], ['Bosch brake pads, front', 'Hero Splendor · 1 set', total - a]];
    return { side: true, title: `Return of ${its.length} items · ${inr(total)}`, sub: `${cust} · ${se.name} · asked ${ago(ap.ageMin || it.ageMin || 60)}`,
      body: `<div class="cp">${sec(`Items to return (${its.length} of ${its.length + 3})`, card(its.map(([n, d, v]) => `<div class="cp-it"><span><b>${esc(n)}</b><small>${esc(d)}</small></span><b>${inr(v)}</b></div>`).join('') + `<hr class="cp-hr"><div class="cp-it cp-tot"><small>Order ${esc(ap.order || '')} · delivered 2 days ago</small><b>${inr(total)}</b></div>`))
        + sec('Who', card(`<div class="cp-2"><div><small>Customer</small><b>${esc(cust)}</b><small>${esc([m.owner, m.store && st(m.store)].filter(Boolean).join(' · '))}</small></div><div><small>SE</small><b>${esc(se.name || '')}</b><small>${esc([se.id, se.store && st(se.store) + ' dark store'].filter(Boolean).join(' · '))}</small></div></div>`))
        + sec('Reason', quote(reason))
        + sec('Notes', card(`<div class="cp-nt"><div><b>Customer</b><small>Yesterday, 6:10 pm</small></div><p>“${esc(reason)}. Please take the items back.”</p></div><div class="cp-nt"><div><b>${esc(first(se.name))} (SE)</b><small>Today, 11:20</small></div><p>“Checked the items at today’s visit. Boxes unopened. Photos uploaded.”</p></div>`))
        + sec('Photos (2)', imgs(['Item 1', 'Item 2']))}</div>`,
      foot: foot('', doB('Reject return', it.id, 'reject', 'danger fill'), doB('Approve return', it.id, 'approve', 'primary')) }; };

  const KINDS = new Set(Object.keys(B));
  P.modals.cpCase = (m) => { const it = find(m.id); if (!it || !B[it.k]) return { title: 'Case not found', body: P.empty('This case is no longer open', '') }; const o = B[it.k](it); return { title: esc(o.title), sub: esc(o.sub), body: `<div class="cp">${o.body}</div>`, foot: o.foot }; };
  P.drawers.cpCase = (d) => { const it = find(d.id); if (!it) return { title: 'Case not found', body: P.empty('This case is no longer open', '') }; const o = B[it.k](it); return { title: esc(o.title), sub: esc(o.sub), body: o.body, foot: o.foot, wide: false }; };
  // 23 Dec user: every case is a side sheet (Figma "Final · Side sheets"); the sheet itself is built in mod-casesheet.js
  P.cpB = B;
  const open = (it) => { P.S.pop = null; P.S.modal = null; P.S.drawer = { n: 'naCase', id: it.id }; };

  const naOpen0 = P.A.naOpen; P.A.naOpen = (d) => { const it = find(d.id); if (it && KINDS.has(it.k)) return open(it); return naOpen0(d); };
  // the old record drawers for these cases open the pop-up instead
  const MAP = { discrepancy: (id) => id, acCci: (id) => id, acLoc: (id) => id, cxCase: (id) => String(id).replace(/^B-/, 'CL-'), in2Req: (id) => (items().find((i) => i.k === 'sent' && i.open && i.open.id === id) || {}).id };
  const drawer0 = P.A.drawer; P.A.drawer = (d) => { /* 23 Dec user: on Incentives & Payouts a payout dispute opens its side sheet (Figma Final · Side sheets); the Action Centre keeps the pop-up */ if ((d.n === 'discrepancy' || d.n === 'in2Req') && P.R && P.R.name === 'incentives') return drawer0(d); /* 24 Dec user: requests too */ const f = MAP[d.n]; const it = f && find(f(d.id)); if (it && KINDS.has(it.k)) return open(it); return drawer0(d); };
  const call0 = P.A.acApprove; if (call0) P.A.acApprove = (d) => { const it = find(d.id); if (it && it.k === 'return' && !d.cp) return open(it); return call0(d); };

  P.A.cpDo = (d) => { P.S.modal = null; P.S.drawer = null; P.S.drawer = null; P.A.naDecide({ id: d.id, v: d.v }); };
  P.A.cpNudge = (d) => { const it = find(d.id); const v = P.vals('.drawer'); const text = String(v.text || '').trim(); if (!text) { P.toast('Write a message first', { err: 1 }); return false; }
    P.sendNudge({ text, ses: [it.se], source: 'Manual', pri: 'High' }); D.naState[it.id] = { out: 'acted', at: P.clock() }; P.S.modal = null; P.S.drawer = null; P.toast(`Nudge sent to ${esc((D.seById[it.se] || {}).name)}`); };
  P.A.cpWithdraw = (d) => { const it = find(d.id); const r = it && (D.changeRequests || []).find((x) => x.id === (it.open && it.open.id)); if (r) { r.status = 'Withdrawn'; (r.history = r.history || []).push({ at: 'Today ' + P.clock(), by: D.manager.name, note: 'Withdrawn' }); }
    D.naState[d.id] = { out: 'resolved', at: P.clock() }; P.S.modal = null; P.S.drawer = null; P.toast('Request withdrawn'); };
  P.A.cpClose = () => { P.S.modal = null; P.S.drawer = null; };
  P.A.cpFocus = (d) => { D.naState[d.id] = { out: 'acted', at: P.clock() }; P.S.modal = null; P.S.drawer = null; P.toast('Focus day set for tomorrow · the plan updates tonight'); };

  // no case for a visit logged outside the shop radius: the app blocks it, so nothing reaches the CM
  const items0 = P.NA.items; P.NA.items = function () { return items0.apply(this, arguments).filter((i) => i.k !== 'vver'); };
})();
