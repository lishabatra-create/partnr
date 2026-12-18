/* Module 12 — Orders & Service (sales-management visibility; the fulfilment system remains the source of truth) */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc;
  const S = (P.S.or = P.S.or || { cst: 'open' });
  const ic = (n, s = 14) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px;vertical-align:-2px" `);
  const odate = (o) => { const d = new Date(2026, 10, 10 - o.daysAgo); return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + ', ' + o.time; };
  const stB = (s) => P.badge(s, { Delivered: 'pos', Placed: 'info', 'Out for delivery': 'info', Cancelled: 'crit', Returned: 'warn', Returning: 'warn', 'Not delivered': 'crit' }[s] || '');
  const inPeriod = (o) => { const p = P.S.f.period; return p === 'today' ? o.daysAgo === 0 : p === 'yday' ? o.daysAgo === 1 : p === 'week' ? o.daysAgo <= 1 : p === 'mtd' || p === 'custom' ? o.daysAgo <= 9 : p === 'lm' ? o.daysAgo >= 10 && o.daysAgo <= 40 : true; };
  const cStB = (s) => P.badge(s, { Open: 'crit', 'In progress': 'info', 'Awaiting mechanic': 'warn', Resolved: 'pos' }[s] || '');
  const sevB = (s) => P.badge(s, s === 'High' ? 'crit' : s === 'Medium' ? 'warn' : '');
  const visNote = `<div class="note">${ic('info', 13)} Visibility only — the fulfilment system is the source of truth for order status.</div>`;

  P.route('orders', {
    title: 'Orders & Service', filters: ['cluster', 'city', 'store'],
    crumbs: (R) => [['Orders & Service', '#/orders'], [OTABS[R.q.tab || 'orders'] || 'Orders']],
    render(R) {
      const tab = R.q.tab || 'orders';
      const openC = D.complaints.filter((c) => c.status !== 'Resolved' && P.geoOK(c)).length;
      const items = [{ id: 'orders', l: 'Orders' }, { id: 'attention', l: 'Needs attention', c: attnRows().length, tone: 'crit' }, { id: 'cancels', l: 'Cancellations & win-back', c: cancelRows().filter((o) => wb(o).stage === 'Not called').length }, { id: 'assisted', l: 'Assisted vs self' }, { id: 'complaints', l: 'Returns & complaints', c: openC, tone: 'crit' }, { id: 'stock', l: 'Not in stock', c: stockSkus().length }, { id: 'retappr', l: 'Return approval', c: retAppr().filter((a) => a.status === 'Pending').length }, { id: 'warranty', l: 'Warranty claims', c: warr().filter((w) => w.status === 'Pending').length, tone: 'crit' }, { id: 'escal', l: 'Escalations', c: escRows().filter((e) => e.st === 'Overdue' || e.st === 'Due soon').length, tone: 'crit' }, { id: 'disputes', l: 'Incentive disputes', c: disp().filter((x) => x.status === 'Open').length }];
      const body = { orders, attention, cancels, assisted, complaints, stock, retappr, warranty, escal, disputes }[tab] || orders;
      return `${P.tabs(items, tab, (id) => '#/orders?tab=' + id)}${body(R)}`;
    },
  });

  function orders(R) {
    const se = R.q.se, mech = R.q.mech, st = R.q.status;
    const base = D.orders.filter((o) => P.geoOK(o) && inPeriod(o) && (!se || o.se === se) && (!mech || o.mech === mech));
    const rows = base.filter((o) => (st === 'kam' ? o.kam : st ? !o.kam : true) && (!st || st === 'kam' || (st === 'qualifying' ? o.qualifying : st === 'self' ? o.source === 'Self-order' : o.status === st)));
    const c = (f) => base.filter(f).length; const gmv = P.sum(base.filter((o) => o.status !== 'Cancelled' && !o.kam), 'amount'); const kamGmv = P.sum(base.filter((o) => o.kam && o.status !== 'Cancelled'), 'amount');
    const H = (q) => P.href({ status: q });
    const chips = [];
    if (se && D.seById[se]) chips.push(`<span class="chip">SE: ${esc(D.seById[se].name)}<button data-act="go" data-href="${P.href({ se: null })}" aria-label="Remove">${ic('x', 12)}</button></span>`);
    if (mech && D.mechById[mech]) chips.push(`<span class="chip">Mechanic: ${esc(D.mechById[mech].name)}<button data-act="go" data-href="${P.href({ mech: null })}" aria-label="Remove">${ic('x', 12)}</button></span>`);
    if (st) chips.push(`<span class="chip">Status: ${esc(st)}<button data-act="go" data-href="${P.href({ status: null })}" aria-label="Remove">${ic('x', 12)}</button></span>`);
    const cols = [
      { k: 'id', l: 'Order ID', r: (o) => `<a href="${P.L.order(o.id)}" class="b">${o.id}</a>`, lock: 1 },
      { k: 'mech', l: 'Mechanic', v: (o) => D.mechById[o.mech].name, r: (o) => P.mechA(o.mech) },
      { k: 'se', l: 'SE', v: (o) => (o.se ? D.seById[o.se].name : ''), r: (o) => (o.se ? P.who(o.se, false) : '<span class="muted">—</span>') },
      { k: 'store', l: 'Store', r: (o) => esc(P.storeName(o.store)) },
      { k: 'daysAgo', l: 'Date', v: (o) => -o.daysAgo * 10000 + parseInt(o.time.replace(':', ''), 10), r: (o) => `<span class="small">${odate(o)}</span>` },
      { k: 'amount', l: 'Amount', num: 1, r: (o) => `<b>${P.inr(o.amount, { full: 1 })}</b>${o.kam ? ' ' + P.badge(o.parent ? 'KAM · parent of ' + o.children : 'KAM', 'dark') : ''}` },
      { k: 'size', l: 'Order size', v: (o) => o.amount, r: (o) => (o.kam ? 'KAM (> ' + P.inr(P.cfg('kam_threshold')) + ')' : o.amount >= 5000 ? '₹5k–50k' : o.amount >= 3000 ? '₹3k–5k' : o.amount >= P.cfg('qualifying_min') ? '₹1.5k–3k' : 'Under ₹1.5k'), hide: 1 },
      { k: 'partnr', l: 'Partnr', num: 1, r: (o) => (o.partnr ? P.inr(o.partnr, { full: 1 }) : '<span class="faint">—</span>') },
      { k: 'status', l: 'Status', r: (o) => stB(o.status) },
      { k: 'qualifying', l: 'Qualification', v: (o) => (o.qualifying ? 1 : 0), r: (o) => (o.qualifying ? P.badge('Qualifying', 'pos') : `<span class="small muted" title="${esc(o.qualNote)}">${esc(o.qualNote.split(' — ')[0])}</span>`) },
      { k: 'source', l: 'Source', r: (o) => P.badge(o.source, o.source === 'Assisted' ? 'info' : 'out'), hide: 1 },
    ];
    return `<div class="card tight"><div class="stats">
        ${P.stat({ l: 'Orders', v: P.num(base.length), href: H('') })}
        ${P.stat({ l: 'Retail GMV', v: P.inr(gmv), tip: 'Orders up to the KAM threshold' })}
        ${P.stat({ l: 'KAM GMV · over ' + P.inr(P.cfg('kam_threshold')), v: P.inr(kamGmv), href: H('kam'), tone: 'info' })}
        ${P.stat({ l: 'Qualifying (₹1,500+)', v: P.num(c((o) => o.qualifying)), href: H('qualifying'), tone: 'pos' })}
        ${P.stat({ l: 'Pending delivery', v: c((o) => o.status === 'Placed' || o.status === 'Out for delivery'), href: H('Placed'), tone: 'info' })}
        ${P.stat({ l: 'Cancelled', v: c((o) => o.status === 'Cancelled'), href: H('Cancelled'), tone: 'crit' })}
        ${P.stat({ l: 'Returned', v: c((o) => o.status === 'Returned'), href: H('Returned'), tone: 'warn' })}
        ${P.stat({ l: 'Returning', v: c((o) => o.status === 'Returning'), href: H('Returning'), tone: 'warn' })}
        ${P.stat({ l: 'Not delivered', v: c((o) => o.status === 'Not delivered'), href: H('Not delivered'), tone: 'crit' })}
        ${P.stat({ l: 'Self-orders', v: P.pct(c((o) => o.source === 'Self-order') / Math.max(1, base.length)), href: H('self') })}
      </div><div class="row wrap mt8">${chips.join('')}<span class="sp"></span>${visNote}</div></div>
      ${trendCard()}
      ${P.table({ id: 'or-orders', rows, cols, noun: 'orders', search: (o) => o.id + ' ' + D.mechById[o.mech].name + ' ' + (o.se ? D.seById[o.se].name : ''), ph: 'Search order ID, mechanic or SE', sort: { k: 'daysAgo', d: -1 }, rowGo: (o) => P.L.order(o.id),
        groups: [{ k: 'size', l: 'Order size', fn: (o) => (o.kam ? 'KAM' : o.amount >= 5000 ? '₹5k–50k' : o.amount >= 3000 ? '₹3k–5k' : o.amount >= P.cfg('qualifying_min') ? '₹1.5k–3k' : 'Under ₹1.5k') }, { k: 'status', l: 'Status', fn: (o) => o.status }, { k: 'store', l: 'Dark store', fn: (o) => o.store, label: (k) => P.storeName(k) }, { k: 'se', l: 'SE', fn: (o) => o.se || '—', label: (k) => (D.seById[k] ? D.seById[k].name : 'Unassigned') }],
        empty: { t: 'No orders in this view', s: 'Change the period or clear filters.' } })}`;
  }

  /* ---------- Order detail ---------- */
  P.route('order', {
    title: (R) => 'Order ' + esc(R.arg || ''), filters: [], noPeriod: true,
    crumbs: (R) => [['Orders & Service', '#/orders'], [R.arg || '']],
    render(R) {
      const o = D.orderById[R.arg];
      if (!o) return `<div class="card">${P.empty('Order not found', 'It may be outside your scope or archived.', 'receipt')}</div>`;
      const m = D.mechById[o.mech]; const se = o.se ? D.seById[o.se] : null;
      const ints = D.interactions.filter((i) => i.order === o.id);
      const cmp = D.complaints.filter((c) => c.order === o.id);
      const alerts = D.alerts.filter((a) => a.order === o.id);
      const t0 = o.time;
      const tl = [{ t: odate(o), h: `<b>Order placed</b> · ${esc(o.source)}${se && o.source === 'Assisted' ? ' by ' + esc(se.name) : ''}`, c: '' }];
      if (o.status === 'Cancelled') { tl.push({ t: '+25m', h: `<b>Cancelled</b> · ${esc(o.cancelReason || 'mechanic cancelled it on the Partnr app')}`, c: 'r' }); const w = wb(o); if (w.stage !== 'Not called') tl.push({ t: w.at || 'Today', h: `<b>Win-back</b> · call made · ${esc(w.result)}`, c: w.result === 'Reordered' ? 'g' : w.result === 'Lost' ? 'r' : 'o' }); }
      else if (o.status === 'Not delivered') tl.push({ t: '+20m', h: '<b>Confirmed</b>', c: 'g' }, { t: '+4h', h: '<b>Not delivered</b> · rider could not complete', c: 'r' });
      else if (o.status === 'Returning') tl.push({ t: '+20m', h: '<b>Confirmed</b>', c: 'g' }, { t: '+3h', h: '<b>Delivered</b>', c: 'g' }, { t: '+1d', h: '<b>Return requested</b> · pickup pending', c: 'o' });
      else {
        tl.push({ t: '+20m', h: `<b>Confirmed</b> · packed at ${esc(P.storeName(o.store))}`, c: 'g' });
        if (o.status !== 'Placed') tl.push({ t: '+1h 40m', h: '<b>Out for delivery</b>', c: '' });
        if (o.status === 'Delivered' || o.status === 'Returned') tl.push({ t: '+3h 10m', h: '<b>Delivered</b>', c: 'g' });
        if (o.status === 'Returned') tl.push({ t: '+2d', h: '<b>Returned</b> · removed from qualifying orders at week close', c: 'o' });
      }
      const exceptions = [];
      if (o.status === 'Cancelled') exceptions.push('Cancelled before dispatch');
      if (o.status === 'Returned') exceptions.push('Return picked up');
      cmp.forEach((c) => exceptions.push(c.type + ' · ' + c.status));
      return `<div class="card"><div class="hero"><span class="or-ic">${P.ic('receipt').replace('<svg ', '<svg style="width:20px;height:20px" ')}</span>
          <div style="flex:1;min-width:0"><div class="row wrap"><h2 class="or-h">${o.id}</h2>${stB(o.status)}${o.qualifying ? P.badge('Qualifying order', 'pos') : P.badge(o.qualNote.split(' — ')[0], 'out')}</div>
          <div class="meta mt4"><span>Placed <b>${odate(o)}</b></span><span>Amount <b>${P.inr(o.amount, { full: 1 })}</b></span><span>Partnr <b>${P.inr(o.partnr, { full: 1 })}</b> (${P.pct(o.partnr / Math.max(1, o.amount))})</span><span>Store <b>${esc(P.storeName(o.store))}</b></span></div></div>
          <div class="row wrap or-acts">${se ? `<button class="btn sm icon" data-act="call" data-se="${se.id}" title="Call ${esc(se.name)}" aria-label="Call ${esc(se.name)}">${P.ic('phone')}</button><button class="btn sm icon" data-act="modal" data-n="nudge" data-ses="${se.id}" title="Send nudge to ${esc(se.name)}" aria-label="Send nudge">${P.ic('send')}</button>` : ''}</div></div>
        <div class="row wrap gap16 mt12">${P.mechA(m)}${se ? P.who(se) : '<span class="muted">No SE assigned</span>'}</div></div>
        <div class="grid g-21">
          ${P.card({ t: 'Line items', sub: o.lines.length + ' products', body: `<table class="t"><thead><tr><th>Product</th><th>Brand</th><th class="num">Qty</th><th class="num">Price</th><th class="num">Total</th></tr></thead><tbody>${o.lines.map((l) => { const s = D.skuById[l.sku]; return `<tr><td><a href="${P.L.sku(s.id)}" class="b">${esc(s.name)}</a><div class="small muted">${s.id}</div></td><td>${s.partnr ? P.badge('Partnr', 'gold') : esc(s.brand)}</td><td class="num">${l.qty}</td><td class="num">${P.inr(l.price, { full: 1 })}</td><td class="num b">${P.inr(l.qty * l.price, { full: 1 })}</td></tr>`; }).join('')}<tr class="tot"><td colspan="4">Total</td><td class="num">${P.inr(o.amount, { full: 1 })}</td></tr></tbody></table>` })}
          ${P.card({ t: 'Order timeline', sub: 'Fulfilment events', body: P.timeline(tl) + visNote })}
        </div>
        ${(() => { const prev = D.orders.filter((x) => x.mech === o.mech && x.id !== o.id).sort((a, b) => a.daysAgo - b.daysAgo).slice(0, 5); return P.card({ t: 'This customer\'s recent orders', sub: prev.length ? prev.length + ' most recent' : '', body: prev.length ? `<table class="t"><thead><tr><th>Order</th><th>Date</th><th class="num">Amount</th><th>Status</th></tr></thead><tbody>${prev.map((x) => `<tr class="click" data-act="go" data-href="${P.L.order(x.id)}"><td class="b">${x.id}</td><td class="small">${odate(x)}</td><td class="num">${P.inr(x.amount, { full: 1 })}</td><td>${stB(x.status)}</td></tr>`).join('')}</tbody></table>` : P.empty('First order', 'No earlier orders from this customer.', 'receipt') }); })()}
        <div class="grid g3">
          ${P.card({ t: 'Incentive eligibility', sub: 'Order incentive (OPD)', body: `${P.kvList([['Qualifying', o.qualifying ? '<b class="pos">Yes</b>' : '<b class="neg">No</b>'], ['Reason', esc(o.qualNote)], ['Bonus tier', o.bonus ? `₹${o.bonus} (₹1.5k / ₹3k / ₹5k → ₹20 / ₹50 / ₹100)` : '—'], ['Status', o.daysAgo <= 6 ? 'Provisional until week close' : 'Settled in weekly payout']])}<div class="mt8">${P.illus('Scheme values pending')}</div>${se ? `<a class="btn sm mt12" href="#/incentives?tab=discrepancies">${P.ic('flag')}Raise discrepancy</a>` : ''}` })}
          ${P.card({ t: 'Related visit / call', body: ints.length ? `<div class="list">${ints.map((i) => `<a class="li click" href="${P.L.int(i.id)}" style="color:inherit;text-decoration:none">${P.ic(i.type === 'visit' ? 'pin' : 'phone').replace('<svg ', '<svg style="width:15px;height:15px;color:var(--blue)" ')}<div class="lm"><div class="lt"><span>${i.type === 'visit' ? 'Visit' : 'Call'} · ${esc(i.outcome)}</span></div><div class="ls">${i.id} · ${i.dur} min · ${esc(D.seById[i.se].name)}</div></div></a>`).join('')}</div>` : P.empty('No linked visit or call', o.source === 'Self-order' ? 'Mechanic ordered directly on the Partnr app.' : 'Assisted order without a recorded interaction.', 'phone') })}
          ${P.card({ t: 'Service exceptions', body: exceptions.length || alerts.length ? `<div class="list">${exceptions.map((e) => `<div class="li">${P.sevDot('warning')}<div class="lm"><div class="lt"><span>${esc(e)}</span></div></div></div>`).join('')}${cmp.map((c) => `<div class="li click" data-act="drawer" data-n="complaint" data-id="${c.id}">${P.sevDot(c.sev === 'High' ? 'critical' : 'warning')}<div class="lm"><div class="lt"><span>${esc(c.type)}</span>${cStB(c.status)}</div><div class="ls">${c.id} · ${c.ageH} h · ${esc(c.owner)}</div></div></div>`).join('')}${alerts.map((a) => `<div class="li click" data-act="drawer" data-n="alert" data-id="${a.id}">${P.sevDot(a.sev)}<div class="lm"><div class="lt"><span>${esc(a.title)}</span></div><div class="ls">${a.id} · ${esc(a.status)}</div></div></div>`).join('')}</div>` : P.empty('No exceptions', 'Order flowed normally.', 'check') })}
        </div>`;
    },
  });

  /* ---------- Complaints ---------- */
  function complaints(R) {
    const all = D.complaints.filter((c) => P.geoOK(c) && (!R.q.se || c.se === R.q.se) && (!R.q.mech || c.mech === R.q.mech));
    const f = S.cst;
    const rows = all.filter((c) => (f === 'open' ? c.status !== 'Resolved' : f === 'resolved' ? c.status === 'Resolved' : f === 'aged' ? c.status !== 'Resolved' && c.ageH > 48 : true));
    const n = (fn) => all.filter(fn).length;
    const cols = [
      { k: 'id', l: 'ID', r: (c) => `<b>${c.id}</b>`, lock: 1 },
      { k: 'type', l: 'Complaint', r: (c) => `<b>${esc(c.type)}</b>` },
      { k: 'mech', l: 'Mechanic', v: (c) => D.mechById[c.mech].name, r: (c) => P.mechA(c.mech) },
      { k: 'order', l: 'Order', r: (c) => `<a href="${P.L.order(c.order)}" data-stop="1">${c.order}</a>` },
      { k: 'sev', l: 'Severity', v: (c) => ({ High: 0, Medium: 1, Low: 2 }[c.sev]), r: (c) => sevB(c.sev) },
      { k: 'owner', l: 'Owner', r: (c) => `<span class="small">${esc(c.owner)}</span>` },
      { k: 'ageH', l: 'Age', num: 1, r: (c) => `<span class="${c.ageH > 48 && c.status !== 'Resolved' ? 'neg b' : ''}">${c.ageH} h</span>` },
      { k: 'followUp', l: 'Follow-up', r: (c) => `<span class="small">${esc(c.followUp)}</span>` },
      { k: 'status', l: 'Status', r: (c) => cStB(c.status) },
      { k: 'se', l: 'SE', v: (c) => (c.se ? D.seById[c.se].name : ''), r: (c) => (c.se ? P.who(c.se, false) : '—'), hide: 1 },
    ];
    return `${returnsSection()}<div class="card tight"><div class="row wrap mb8"><b>Complaints</b>${P.cfg('complaints_edit') ? P.badge('CM can edit', 'pos') : P.badge('Read-only · Support owns complaints', 'out')}${P.cfgBadge('complaints_edit')}</div><div class="stats">
        ${P.stat({ l: 'Open', v: n((c) => c.status !== 'Resolved'), act: 'orCF', args: { v: 'open' }, tone: 'crit' })}
        ${P.stat({ l: 'Open over 48 h', v: n((c) => c.status !== 'Resolved' && c.ageH > 48), act: 'orCF', args: { v: 'aged' }, tone: 'warn' })}
        ${P.stat({ l: 'High severity', v: n((c) => c.status !== 'Resolved' && c.sev === 'High'), act: 'orCF', args: { v: 'open' } })}
        ${P.stat({ l: 'Resolved', v: n((c) => c.status === 'Resolved'), act: 'orCF', args: { v: 'resolved' }, tone: 'pos' })}
      </div><div class="mt8">${visNote}</div></div>
      ${P.table({ id: 'or-cmp', rows, cols, noun: 'complaints', search: (c) => c.id + ' ' + c.type + ' ' + D.mechById[c.mech].name + ' ' + c.order, ph: 'Search complaints', sort: { k: 'ageH', d: -1 }, rowAct: { act: 'drawer', args: (c) => ({ n: 'complaint', id: c.id }) },
        tools: P.pills([['open', 'Open'], ['aged', '> 48 h'], ['resolved', 'Resolved'], ['all', 'All']], f, (id) => `data-act="orCF" data-v="${id}"`),
        empty: { t: 'No complaints here', s: 'Nothing matches this view.' } })}`;
  }
  P.A.orCF = (d) => { S.cst = d.v; if (P.S.t['or-cmp']) P.S.t['or-cmp'].p = 0; };

  P.drawers.complaint = (o) => {
    const c = D.complaints.find((x) => x.id === o.id); if (!c) return { title: 'Complaint not found', body: '' };
    const ord = D.orderById[c.order]; const m = D.mechById[c.mech];
    const ints = D.interactions.filter((i) => i.mech === c.mech).slice(0, 4);
    const owners = ['Fulfilment desk', 'Store ops — ' + P.storeName(c.store), D.manager.name].concat(c.se ? [D.seById[c.se].name] : []);
    const ro = !P.cfg('complaints_edit');
    const done = c.status === 'Resolved' || ro;
    return {
      pre: `<div class="row gap4 mb8">${sevB(c.sev)}${cStB(c.status)}<span class="muted small">${c.id} · ${c.ageH} h old</span>${ro ? P.badge('Read-only · Support owns this', 'out') : ''}${P.cfgBadge('complaints_edit')}</div>`,
      title: esc(c.type), sub: `${esc(m.name)} · ${esc(P.geoLine(c))}`,
      body: `${c.ageH > 48 && !done ? P.err('Open over 48 hours — the mechanic may stop ordering.', 'crit') : ''}
        ${P.kvList([['Mechanic', P.mechA(m)], ['Order', ord ? `<a href="${P.L.order(ord.id)}">${ord.id}</a> · ${P.inr(ord.amount, { full: 1 })} · ${esc(ord.status)}` : '—'], ['SE', c.se ? P.who(c.se) : 'Unassigned'], ['Owner', esc(c.owner)], ['Follow-up', esc(c.followUp)]])}
        ${done ? '' : `<div class="form"><div class="two"><div class="fld"><label for="or-ow">Assign owner</label><select class="inp" id="or-ow" name="owner">${owners.map((x) => `<option ${x === c.owner ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div><div class="fld"><label for="or-fu">Next follow-up</label><select class="inp" id="or-fu" name="follow">${['SE to visit today', 'Call scheduled', 'Replacement dispatched', 'Refund initiated'].map((x) => `<option ${x === c.followUp ? 'selected' : ''}>${x}</option>`).join('')}</select></div></div><div class="row"><button class="btn sm" data-act="orCmpSave" data-id="${c.id}">${P.ic('save')}Save owner & follow-up</button>${c.se ? `<button class="btn sm" data-act="task" data-se="${c.se}" data-mech="${c.mech}" data-title="Visit ${esc(m.name)} about ${esc(c.type.toLowerCase())}">${P.ic('check')}Assign follow-up task</button>` : ''}</div></div>`}
        <div><div class="sec-t">Call / visit evidence</div>${ints.length ? `<div class="list">${ints.map((i) => `<a class="li click" href="${P.L.int(i.id)}" style="color:inherit;text-decoration:none">${P.ic(i.type === 'visit' ? 'pin' : 'phone').replace('<svg ', '<svg style="width:14px;height:14px;color:var(--blue)" ')}<div class="lm"><div class="lt"><span>${i.type === 'visit' ? 'Visit' : 'Call'} · ${esc(i.outcome)}</span></div><div class="ls">${i.day === 0 ? 'Today' : i.day + ' d ago'} ${i.time} · ${esc(D.seById[i.se].name)}</div></div></a>`).join('')}</div>` : '<span class="muted small">No recent interactions</span>'}</div>
        <div><div class="sec-t">History</div>${P.timeline(c.history.slice().reverse().map((h) => ({ t: h.at, h: `<b>${esc(h.by)}</b> · ${esc(h.note)}`, c: /Resolved/.test(h.note) ? 'g' : '' })))}</div>`,
      foot: ro ? `<span class="muted small">Support owns complaints. You can follow up but not edit.</span><span class="sp"></span>${c.se ? `<button class="btn" data-act="task" data-se="${c.se}" data-mech="${c.mech}" data-title="Visit ${esc(m.name)} about ${esc(c.type.toLowerCase())}">${P.ic('check')}Assign SE follow-up</button>` : ''}<button class="btn primary" data-act="orAskSupport" data-id="${c.id}">${P.ic('msg')}Ask Support for update</button>`
        : c.status === 'Resolved' ? `<span class="sp"></span><button class="btn" data-act="orCmpReopen" data-id="${c.id}">${P.ic('undo')}Reopen</button>` : `<span class="sp"></span><button class="btn primary" data-act="modal" data-n="orResolve" data-id="${c.id}">${P.ic('check')}Resolve</button>`,
    };
  };
  P.A.orAskSupport = (d) => { const c = cmpById(d.id); if (!c) return; c.history.push({ at: 'Today ' + P.clock(), by: D.manager.name, note: 'Asked Support for an update' }); P.log('Asked Support about ' + c.id); P.toast('Support asked for an update on ' + c.id); };
  const cmpById = (id) => D.complaints.find((x) => x.id === id);
  const syncAlert = (c, status, note) => D.alerts.filter((a) => a.complaint === c.id && a.status !== status).forEach((a) => P.setAlert(a.id, status, note));
  P.A.orCmpSave = (d) => { const c = cmpById(d.id); if (!c) return; const v = P.vals('.drawer'); if (v.owner) c.owner = v.owner; if (v.follow) c.followUp = v.follow; if (c.status === 'Open') c.status = 'In progress'; c.history.push({ at: 'Today ' + P.clock(), by: D.manager.name, note: 'Owner ' + c.owner + ' · ' + c.followUp }); syncAlert(c, 'In progress', 'Complaint assigned'); P.log('Updated complaint ' + c.id); P.toast('Complaint updated'); };
  P.modals.orResolve = (o) => ({ title: 'Resolve complaint', sub: esc(o.id), body: `<div class="radio-cards">${['Replacement delivered', 'Refund issued', 'Explained — no action', 'Mechanic withdrew'].map((x, i) => `<label><input type="radio" name="out" value="${x}" ${i ? '' : 'checked'}><span>${x}</span></label>`).join('')}</div><div class="fld mt12"><label for="or-rn">Note</label><input class="inp" id="or-rn" name="note" placeholder="Optional"></div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="orResolveDo" data-id="${esc(o.id)}">Resolve</button>` });
  P.A.orResolveDo = (d) => { const c = cmpById(d.id); if (!c) return; const v = P.vals('.modal'); c.status = 'Resolved'; c.followUp = v.out || 'Replacement delivered'; c.history.push({ at: 'Today ' + P.clock(), by: D.manager.name, note: 'Resolved · ' + c.followUp + (v.note ? ' · ' + v.note : '') }); syncAlert(c, 'Resolved', 'Complaint resolved'); P.log('Resolved complaint ' + c.id); P.S.modal = null; P.toast('Complaint resolved · linked alert closed'); };
  P.A.orCmpReopen = (d) => { const c = cmpById(d.id); if (!c) return; c.status = 'Open'; c.history.push({ at: 'Today ' + P.clock(), by: D.manager.name, note: 'Reopened' }); P.toast('Complaint reopened'); };
  P.A.orComplaintAdd = (d) => {
    const ord = D.orderById[d.id]; if (!ord) return; const v = P.vals('.modal');
    const c = { id: 'CMP-' + (3101 + D.complaints.length), type: v.type || 'Late delivery', order: ord.id, mech: ord.mech, se: ord.se, store: ord.store, city: ord.city, cluster: ord.cluster, sev: v.sev || 'Medium', ageH: 0, owner: D.manager.name, status: 'Open', followUp: '—', history: [{ at: 'Today ' + P.clock(), by: D.manager.name, note: 'Logged by Manager' }] };
    D.complaints.unshift(c); D.mechById[ord.mech].complaints++; P.log('Logged complaint ' + c.id); P.S.modal = null; P.S.drawer = { n: 'complaint', id: c.id }; P.toast('Complaint ' + c.id + ' logged');
  };

  /* ================= Audit item 16 · new order tabs ================= */
  const OTABS = { orders: 'Orders', attention: 'Needs attention', cancels: 'Cancellations & win-back', assisted: 'Assisted vs self', complaints: 'Returns & complaints', stock: 'Not in stock', retappr: 'Return approval', warranty: 'Warranty claims', escal: 'Escalations', disputes: 'Incentive disputes' };
  P.css(`.or-flow{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:12px;color:var(--muted)}.or-flow b{color:var(--ink)}`);
  // win-back tracking: Not called → Call made → Open / Will order / Reordered / Lost
  if (!D.winback) {
    D.winback = {}; const r = D.seeded('or-winback'); const pick = (a) => a[Math.floor(r() * a.length)];
    D.orders.filter((o) => o.status === 'Cancelled' && o.daysAgo <= 14).forEach((o) => { if (r() < 0.55) { const res = pick(['Open', 'Will order', 'Reordered', 'Lost', 'Open']); D.winback[o.id] = { stage: 'Call made', result: res, at: o.daysAgo ? o.daysAgo + ' d ago' : 'Today', by: o.se ? D.seById[o.se].name : D.manager.name }; } });
  }
  const wb = (o) => D.winback[o.id] || { stage: 'Not called', result: '—' };
  const scoped = (o) => P.geoOK(o);
  const cancelRows = () => D.orders.filter((o) => o.status === 'Cancelled' && o.daysAgo <= 14 && scoped(o));
  const stockSkus = () => D.skus.filter((s) => !s.stockOk);
  const retAppr = () => D.approvals.filter((a) => a.kind === 'Return approval' && (!a.se || !D.seById[a.se] || P.geoOK(D.seById[a.se])));
  const placedAgoMin = (o) => (o.daysAgo ? o.daysAgo * 1440 : 0) + Math.max(0, D.nowMin - (parseInt(o.time.slice(0, 2), 10) * 60 + parseInt(o.time.slice(3), 10)));
  function attnRows() {
    const oos = new Set(stockSkus().map((s) => s.id));
    return D.orders.filter((o) => scoped(o) && o.daysAgo <= 2).map((o) => {
      const why = [];
      if (o.status === 'Not delivered') why.push(['Not delivered', 'crit']);
      if (o.status === 'Returning') why.push(['Return pickup pending', 'warn']);
      if (o.status === 'Cancelled' && wb(o).stage === 'Not called') why.push(['Cancelled · no win-back call', 'crit']);
      if (o.status === 'Placed' && placedAgoMin(o) > 240) why.push(['Placed over 4 h, not dispatched', 'warn']);
      if (o.kam && o.status !== 'Delivered' && o.status !== 'Cancelled') why.push(['KAM order in flight', 'info']);
      if ((o.status === 'Placed' || o.status === 'Out for delivery') && o.lines.some((l) => oos.has(l.sku))) why.push(['Has out-of-stock item', 'warn']);
      return why.length ? Object.assign({}, o, { why }) : null;
    }).filter(Boolean);
  }
  const orderCols = (extra) => [
    { k: 'id', l: 'Order', r: (o) => `<a href="${P.L.order(o.id)}" class="b" data-stop="1">${o.id}</a>`, lock: 1 },
    { k: 'mech', l: 'Customer', v: (o) => D.mechById[o.mech].name, r: (o) => P.mechA(o.mech) },
    { k: 'se', l: 'SE', v: (o) => (o.se ? D.seById[o.se].name : ''), r: (o) => (o.se ? P.who(o.se, false) : '<span class="muted">No POC</span>') },
    { k: 'amount', l: 'Amount', num: 1, r: (o) => `<b>${P.inr(o.amount, { full: 1 })}</b>${o.kam ? ' ' + P.badge('KAM', 'dark') : ''}` },
    { k: 'daysAgo', l: 'When', v: (o) => -placedAgoMin(o), r: (o) => `<span class="small">${odate(o)}</span>` },
  ].concat(extra);

  function attention() {
    const rows = attnRows();
    const n = (t) => rows.filter((o) => o.why.some((w) => w[0].startsWith(t))).length;
    // 23 Nov (Orders analysis): one queue, grouped by issue type, oldest first; each tile filters the queue; bulk nudge to the SEs involved
    const T = S.at || ''; const shown = T ? rows.filter((o) => o.why.some((w) => w[0].startsWith(T))) : rows;
    const tile = (l, t, tone) => P.stat({ l, v: t ? n(t) : rows.length, tone, act: 'orAt', args: { v: t }, on: T === t });
    return `<div class="card tight"><div class="stats">${tile('Need action', '', 'crit')}${tile('Not delivered', 'Not delivered', 'crit')}${tile('Cancelled · no call', 'Cancelled', 'crit')}${tile('Return pickup pending', 'Return', 'warn')}${tile('Stuck over 4 h', 'Placed', 'warn')}${tile('Out-of-stock items', 'Has out', '')}</div><div class="row wrap mt8">${T ? `<span class="chip">Issue: ${esc(T)}<button data-act="orAt" data-v="" aria-label="Remove">${ic('x', 12)}</button></span>` : ''}<span class="sp"></span>${visNote}</div></div>
      ${P.table({ id: 'or-attn', rows: shown, noun: 'orders', select: true, bulk: [{ l: 'Nudge their SEs', act: 'orAtNudge', icon: 'send' }], sort: { k: 'age', d: -1 }, search: (o) => o.id + ' ' + D.mechById[o.mech].name, ph: 'Search orders', rowGo: (o) => P.L.order(o.id),
        cols: orderCols([{ k: 'age', l: 'Age', num: 1, v: (o) => placedAgoMin(o), r: (o) => `<span class="${placedAgoMin(o) > 1440 ? 'neg b' : ''}">${P.age(placedAgoMin(o))}</span>` }, { k: 'status', l: 'Status', r: (o) => stB(o.status) }, { k: 'why', l: 'Why it needs you', v: (o) => o.why.length, cls: 'wrap', r: (o) => o.why.map(([w, t]) => P.badge(w, t)).join(' ') }, { k: 'act', l: 'Actions', nosort: 1, r: (o) => `<span class="row gap4">${o.se ? `<button class="btn xs" data-act="call" data-se="${o.se}" title="Call SE">${ic('phone', 12)}</button><button class="btn xs" data-act="task" data-se="${o.se}" data-mech="${o.mech}" data-title="Follow up on ${o.id}">Assign</button>` : ''}${o.status === 'Cancelled' ? `<button class="btn xs primary" data-act="orWbCall" data-id="${o.id}">Log call</button>` : ''}</span>` }]),
        groups: [{ k: 'issue', l: 'Issue type', fn: (o) => o.why[0][0].replace(/ · .*/, '') }, { k: 'se', l: 'SE', fn: (o) => o.se || '—', label: (k) => (D.seById[k] ? D.seById[k].name : 'No POC') }, { k: 'store', l: 'Dark store', fn: (o) => o.store, label: (k) => P.storeName(k) }],
        empty: { t: 'Nothing needs you', s: 'All recent orders are flowing normally.' } })}`;
  }

  function cancels() {
    const rows = cancelRows();
    const called = rows.filter((o) => wb(o).stage === 'Call made'); const res = (r) => rows.filter((o) => wb(o).result === r);
    const reasons = Object.entries(P.groupBy(rows, (o) => o.cancelReason || 'Not given')).map(([l, os]) => ({ l, v: os.length })).sort((a, b) => b.v - a.v);
    const recovered = P.sum(res('Reordered'), 'amount');
    const RES = ['Open', 'Will order', 'Reordered', 'Lost'];
    return `<div class="grid g-21"><div class="card"><div class="ch"><div><h2>Win-back tracking</h2><div class="sub">Cancelled in the last 14 days · call made → open / will order / reordered / lost</div></div></div>
        <div class="stats">${P.stat({ l: 'Cancelled', v: rows.length, tone: 'crit' })}${P.stat({ l: 'Cancelled ₹', v: P.inr(P.sum(rows, 'amount')) })}${P.stat({ l: 'Call made', v: called.length, tone: 'info' })}${P.stat({ l: 'Will order', v: res('Will order').length, tone: 'warn' })}${P.stat({ l: 'Reordered', v: res('Reordered').length, tone: 'pos' })}${P.stat({ l: 'Lost', v: res('Lost').length })}${P.stat({ l: 'Recovered ₹', v: P.inr(recovered), tone: 'pos' })}</div>
        <div class="or-flow mt12"><b>${rows.length}</b> cancelled → <b>${called.length}</b> called (${P.pct(called.length / Math.max(1, rows.length))}) → <b>${res('Will order').length + res('Reordered').length}</b> positive → <b>${res('Reordered').length}</b> reordered</div></div>
      ${P.card({ t: 'Cancellation reasons', sub: rows.length + ' orders', body: P.ch.hbars(reasons, { fmt: (v) => P.num(v) }) })}</div>
      ${P.table({ id: 'or-cancels', rows, noun: 'cancellations', search: (o) => o.id + ' ' + D.mechById[o.mech].name + ' ' + (o.cancelReason || ''), ph: 'Search cancellations', select: true, bulk: [{ l: 'Ask SEs to call', act: 'orWbBulk', icon: 'phone' }],
        cols: orderCols([{ k: 'reason', l: 'Reason', v: (o) => o.cancelReason || '', r: (o) => `<span class="small">${esc(o.cancelReason || 'Not given')}</span>` },
          { k: 'stage', l: 'Win-back', v: (o) => ({ 'Not called': 0, 'Call made': 1 }[wb(o).stage]), r: (o) => (wb(o).stage === 'Not called' ? P.badge('Not called', 'crit') : P.badge('Call made · ' + wb(o).at, 'info')) },
          { k: 'result', l: 'Result', nosort: 1, r: (o) => (wb(o).stage === 'Not called' ? `<span class="row gap4" data-stop="1">${o.se ? `<button class="btn xs" data-act="task" data-se="${o.se}" data-mech="${o.mech}" data-title="Win-back call: ${esc(D.mechById[o.mech].name)} (${o.id})">Assign SE</button>` : ''}<button class="btn xs primary" data-act="orWbCall" data-id="${o.id}">${ic('phone', 12)} Log call</button></span>` : `<select class="inp" style="height:28px;width:auto" data-ch="orWbRes" data-id="${o.id}" aria-label="Win-back result">${RES.map((x) => `<option ${x === wb(o).result ? 'selected' : ''}>${x}</option>`).join('')}</select>`) }]),
        groups: [{ k: 'res', l: 'Result', fn: (o) => (wb(o).stage === 'Not called' ? 'Not called' : wb(o).result) }, { k: 'se', l: 'SE', fn: (o) => o.se || '—', label: (k) => (D.seById[k] ? D.seById[k].name : 'No POC') }],
        empty: { t: 'No cancellations', s: 'Nothing cancelled in the last 14 days.' } })}`;
  }
  P.A.orWbCall = (d) => { const o = D.orderById[d.id]; if (!o) return; D.winback[o.id] = { stage: 'Call made', result: 'Open', at: 'Today ' + P.clock(), by: D.manager.name }; P.log('Win-back call logged for ' + o.id); P.toast('Call logged · set the result when known'); };
  P.C.orWbRes = (v, el) => { const o = D.orderById[el.dataset.id]; if (!o) return; const w = wb(o); D.winback[o.id] = Object.assign({}, w, { stage: 'Call made', result: v, at: w.at || 'Today' }); P.log('Win-back ' + o.id + ' → ' + v); P.toast('Win-back: ' + v); };
  P.A.orWbBulk = (d) => { const os = P.list(d.ids).map((id) => D.orderById[id]).filter((o) => o && o.se); const ses = P.uniq(os.map((o) => o.se)); os.forEach((o) => P.addTask({ title: 'Win-back call: ' + D.mechById[o.mech].name + ' (' + o.id + ')', se: o.se, due: 'Today', mech: o.mech })); P.S.t[d.t].sel = []; P.toast(os.length + ' win-back calls assigned to ' + ses.length + ' SEs', { link: ['View', '#/actions?tab=spocs&kind=followup&status=progress'] }); };

  function assisted() {
    const base = D.orders.filter((o) => scoped(o) && inPeriod(o) && o.status !== 'Cancelled' && !o.kam);
    const A = base.filter((o) => o.source === 'Assisted'), Sf = base.filter((o) => o.source !== 'Assisted');
    const bySe = Object.entries(P.groupBy(base.filter((o) => o.se), (o) => o.se)).map(([se, os]) => { const a = os.filter((o) => o.source === 'Assisted'); return { id: se, n: os.length, a: a.length, s: os.length - a.length, share: a.length / os.length, gA: P.sum(a, 'amount'), gS: P.sum(os, 'amount') - P.sum(a, 'amount') }; });
    const byStore = Object.entries(P.groupBy(base, (o) => o.store)).map(([st, os]) => ({ l: P.storeName(st), v: os.filter((o) => o.source === 'Assisted').length / os.length })).sort((a, b) => b.v - a.v);
    return `<div class="grid g-21"><div class="card"><div class="ch"><div><h2>Assisted vs self-orders</h2><div class="sub">${esc(P.per().label)} · retail orders only (KAM excluded)</div></div></div>
        <div class="stats">${P.stat({ l: 'Assisted orders', v: P.num(A.length), tone: 'info' })}${P.stat({ l: 'Assisted GMV', v: P.inr(P.sum(A, 'amount')) })}${P.stat({ l: 'Self-orders', v: P.num(Sf.length) })}${P.stat({ l: 'Self-order GMV', v: P.inr(P.sum(Sf, 'amount')) })}${P.stat({ l: 'Assisted share', v: P.pct(A.length / Math.max(1, base.length)) })}${P.stat({ l: 'Assisted AOV', v: P.inr(P.sum(A, 'amount') / Math.max(1, A.length)) })}${P.stat({ l: 'Self AOV', v: P.inr(P.sum(Sf, 'amount') / Math.max(1, Sf.length)) })}</div>
        <div class="note mt8">${ic('info', 13)} Whether self-orders from an SE's book count for incentives is under review (change request CR-39). ${P.illus()}</div></div>
      ${P.card({ t: 'Assisted share by dark store', body: P.ch.hbars(byStore, { max: 1, fmt: (v) => P.pct(v) }) })}</div>
      ${attribution(base)}
      ${P.table({ id: 'or-assist', rows: bySe, noun: 'SEs', search: (r) => D.seById[r.id].name, ph: 'Search SEs', sort: { k: 'share', d: 1 }, rowGo: (r) => P.L.se(r.id, 'orders'),
        cols: [{ k: 'id', l: 'SE', v: (r) => D.seById[r.id].name, r: (r) => P.who(r.id), lock: 1 }, { k: 'n', l: 'Orders', num: 1 }, { k: 'a', l: 'Assisted', num: 1 }, { k: 's', l: 'Self', num: 1 }, { k: 'share', l: 'Assisted share', r: (r) => P.cellBar(r.share, {}) }, { k: 'gA', l: 'Assisted ₹', num: 1, r: (r) => P.inr(r.gA) }, { k: 'gS', l: 'Self ₹', num: 1, r: (r) => P.inr(r.gS) }] })}`;
  }

  function returnsSection() {
    const base = D.orders.filter((o) => scoped(o) && o.daysAgo <= 14);
    const rets = base.filter((o) => o.status === 'Returned' || o.status === 'Returning');
    const gmv = P.sum(base.filter((o) => !o.kam && o.status !== 'Cancelled'), 'amount'); const amt = P.sum(rets, 'amount');
    const pct = amt / Math.max(1, gmv); const hi = pct > P.cfg('high_returns_pct');
    return `<div class="card tight"><div class="row wrap mb8"><b>Returns · last 14 days</b><span class="sp"></span><span class="note">High-returns flag above ${P.pct(P.cfg('high_returns_pct'))} of GMV ${P.cfgBadge('high_returns_pct')}</span></div>
      <div class="stats">${P.stat({ l: 'Returns ₹', v: P.inr(amt), tone: hi ? 'crit' : 'warn' })}${P.stat({ l: '% of GMV', v: P.pct(pct, 1), tone: hi ? 'crit' : '' })}${P.stat({ l: 'Returned', v: rets.filter((o) => o.status === 'Returned').length })}${P.stat({ l: 'Pickup pending', v: rets.filter((o) => o.status === 'Returning').length, tone: 'warn' })}${P.stat({ l: 'Awaiting your approval', v: retAppr().filter((a) => a.status === 'Pending').length, href: '#/orders?tab=retappr', tone: 'info' })}</div></div>
      ${P.table({ id: 'or-returns', rows: rets, noun: 'returns', search: (o) => o.id + ' ' + D.mechById[o.mech].name, ph: 'Search returns', rowGo: (o) => P.L.order(o.id), pageSize: 10, sort: { k: 'pick', d: -1 }, cols: orderCols([{ k: 'status', l: 'Status', r: (o) => stB(o.status) }, { k: 'pick', l: 'Pickup', v: (o) => (o.status === 'Returning' ? o.daysAgo : -1), r: (o) => (o.status === 'Returning' ? P.badge(o.daysAgo > 2 ? `Not collected · ${o.daysAgo} d` : `Waiting · ${o.daysAgo || 0} d`, o.daysAgo > 2 ? 'crit' : 'warn') : P.badge('Collected', 'pos')) }]), empty: { t: 'No returns', s: 'Nothing returned in the last 14 days.' } })}`;
  }

  function stock() {
    const oos = stockSkus(); const recent = D.orders.filter((o) => scoped(o) && o.daysAgo <= 7);
    const rows = oos.map((s) => { const os = recent.filter((o) => o.lines.some((l) => l.sku === s.id)); const ses = P.uniq(os.map((o) => o.se).filter(Boolean)); return { id: s.id, sku: s, orders: os.length, units: P.sum(os, (o) => P.sum(o.lines.filter((l) => l.sku === s.id), 'qty')), amt: P.sum(os, (o) => P.sum(o.lines.filter((l) => l.sku === s.id), (l) => l.qty * l.price)), cust: P.uniq(os.map((o) => o.mech)).length, ses, alt: D.skus.find((x) => x.partnr && x.sub === s.sub && x.stockOk && x.id !== s.id) }; });
    const feed = (D.integrations || []).find((x) => /Catalogue/.test(x.name));
    return `<div class="card tight"><div class="stats">${P.stat({ l: 'SKUs out of stock', v: rows.length, tone: 'crit' })}${P.stat({ l: 'Orders affected · 7 d', v: P.sum(rows, 'orders'), tone: 'warn' })}${P.stat({ l: 'Demand at risk', v: P.inr(P.sum(rows, 'amt')) })}${P.stat({ l: 'Customers affected', v: P.sum(rows, 'cust') })}</div>
      ${feed && feed.status !== 'Healthy' ? `<div class="mt8">${P.err('Stock comes from the catalogue feed, which last synced ' + esc(feed.last) + ' (' + esc(feed.status.toLowerCase()) + '). Figures may be stale.', '')}</div>` : ''}</div>
      ${P.table({ id: 'or-stock', rows, noun: 'SKUs', search: (r) => r.sku.name + ' ' + r.sku.brand, ph: 'Search SKUs', sort: { k: 'amt', d: -1 },
        cols: [{ k: 'sku', l: 'SKU', v: (r) => r.sku.name, r: (r) => `<a href="${P.L.sku(r.id)}" class="b">${esc(r.sku.name)}</a><div class="small muted">${r.id} · ${esc(r.sku.brand)}</div>`, lock: 1 }, { k: 'orders', l: 'Orders · 7 d', num: 1 }, { k: 'units', l: 'Units', num: 1 }, { k: 'amt', l: 'Demand ₹', num: 1, r: (r) => P.inr(r.amt) }, { k: 'cust', l: 'Customers', num: 1 }, { k: 'alt', l: 'Suggested alternative', v: (r) => (r.alt ? r.alt.name : ''), r: (r) => (r.alt ? `<a href="${P.L.sku(r.alt.id)}">${esc(r.alt.name)}</a>` : '<span class="faint">—</span>') },
          { k: 'act', l: '', nosort: 1, r: (r) => (r.ses.length ? `<button class="btn xs" data-act="nudge" data-ses="${r.ses.join(',')}" data-text="${esc(r.sku.name + ' is out of stock.' + (r.alt ? ' Offer ' + r.alt.name + ' instead.' : ' Tell customers we will update them.'))}">${ic('send', 12)} Nudge ${r.ses.length} SEs</button>` : '') }],
        empty: { t: 'Everything is in stock', s: 'No out-of-stock SKUs right now.' } })}
      ${partReqs()}`;
  }

  /* 17 Nov user (PM sheet SE-68 → CM-85): battery warranty replacement claims raised by SEs for a mechanic's customer battery.
     The CM approves or rejects; AI pre-checks warranty period and whether the serial matches a Partnr order. Warranty term (24 months)
     and evidence rules are illustrative until the client confirms the battery warranty policy. */
  let WAR = null;
  function warr() {
    if (WAR) return WAR.filter((w) => P.geoOK(w));
    const r = D.seeded('warranty'); const BAT = ['Exide Xplore 12V 5Ah', 'Amaron Pro Bike 12V 7Ah', 'Exide Xplore 12V 9Ah', 'Amaron Pro Bike 12V 5Ah'];
    const FAULT = [['Not holding charge', 'Voltage 9.8 V after full charge'], ['Swollen case', 'Photo shows bulging casing'], ['Dead cell', 'Voltage 6.1 V, one cell dead'], ['Fails to crank', 'Load test failed at 7.2 V']];
    const ses = D.ses.filter((s) => s.att && s.att.status !== 'leave'); WAR = [];
    for (let k = 0; k < 9; k++) { const s = ses[Math.floor(r() * ses.length)]; const ms = (s.mechs || []).map((id) => D.mechById[id]).filter(Boolean); const m = ms[Math.floor(r() * ms.length)] || D.mechanics[k];
      const age = Math.floor(r() * 30) + 1; const f = FAULT[Math.floor(r() * FAULT.length)]; const serialOk = r() > 0.15;
      WAR.push({ id: 'WAR-' + (5201 + k), se: s.id, mech: m.id, store: s.store, city: s.city, cluster: s.cluster, bat: BAT[Math.floor(r() * BAT.length)], serial: 'EX' + String(Math.floor(r() * 9e7) + 1e7), months: age, fault: f[0], ev: f[1], serialOk, ageMin: Math.floor(r() * 30 * 60) + 20, status: k < 7 ? 'Pending' : r() < 0.6 ? 'Approved' : 'Rejected' }); }
    return WAR.filter((w) => P.geoOK(w));
  }
  const warCheck = (w) => (!w.serialOk ? ['Serial not found in Partnr orders', 'crit'] : w.months > 24 ? [`Out of warranty · ${w.months} months old`, 'crit'] : w.months > 21 ? [`In warranty · ${24 - w.months} months left`, 'warn'] : ['In warranty · serial matches an order', 'pos']);
  P.A.orWarSet = (d) => { const w = (WAR || []).find((x) => x.id === d.id); if (!w) return; w.status = d.v; P.toast(`${w.id} ${d.v === 'Approved' ? 'approved · replacement raised with the dark store' : d.v === 'Rejected' ? 'rejected · SE notified' : 'reopened'}`); };
  function warranty() {
    const all = warr(); const pend = all.filter((w) => w.status === 'Pending'); const sla = P.cfg('approval_sla_h') * 60;
    const elig = pend.filter((w) => warCheck(w)[1] !== 'crit').length;
    const cols = [
      { k: 'se', l: 'SE · customer', v: (w) => D.seById[w.se].name, r: (w) => `${P.who(w.se)}<div class="muted small">${esc((D.mechById[w.mech] || {}).name || '')}</div>` },
      { k: 'bat', l: 'Battery', v: (w) => w.bat, r: (w) => `<b>${esc(w.bat)}</b><div class="muted small">Serial ${esc(w.serial.slice(0, 4))}••••${esc(w.serial.slice(-2))} · ${w.months} months old</div>` },
      { k: 'fault', l: 'Fault & evidence', v: (w) => w.fault, r: (w) => `${esc(w.fault)}<div class="muted small">${esc(w.ev)}</div>` },
      { k: 'chk', l: 'AI check', v: (w) => warCheck(w)[0], r: (w) => P.badge(warCheck(w)[0], warCheck(w)[1]) },
      { k: 'sla', l: 'Time left', v: (w) => sla - w.ageMin, r: (w) => (w.status !== 'Pending' ? '<span class="faint">—</span>' : sla - w.ageMin >= 0 ? P.badge(P.age(sla - w.ageMin) + ' left', 'pos') : P.badge('Overdue ' + P.age(w.ageMin - sla), 'crit')) },
      { k: 'st', l: 'Status', v: (w) => w.status, r: (w) => P.badge(w.status, w.status === 'Approved' ? 'pos' : w.status === 'Rejected' ? 'crit' : 'info') },
      { k: 'act', l: '', nosort: 1, r: (w) => (w.status === 'Pending' ? `<span class="row gap4" data-stop="1"><button class="btn xs" data-act="orWarSet" data-id="${w.id}" data-v="Rejected">Reject</button><button class="btn xs primary" data-act="orWarSet" data-id="${w.id}" data-v="Approved">Approve</button></span>` : `<button class="btn xs" data-act="orWarSet" data-id="${w.id}" data-v="Pending" data-stop="1">Undo</button>`) },
    ];
    const ai = pend.length ? `<div class="ds-ai ai-sum" role="note">${P.ic('sparkle').replace('<svg ', '<svg style="width:15px;height:15px;flex:none" ')}<span><b>${P.num(elig)}</b> of ${P.num(pend.length)} pending claims pass the warranty check${pend.length - elig ? ` · <b>${P.num(pend.length - elig)}</b> need a closer look (out of warranty or serial not found)` : ''}.</span></div>` : '';
    return `${ai}<div class="card tight"><div class="stats">${P.stat({ l: 'Waiting on you', v: pend.length, tone: 'warn' })}${P.stat({ l: 'Overdue', v: pend.filter((w) => w.ageMin > sla).length, tone: 'crit' })}${P.stat({ l: 'Decided', v: all.length - pend.length, tone: 'pos' })}</div></div>
      ${P.table({ id: 'or-warranty', rows: all, cols, noun: 'claims', search: (w) => [w.bat, w.fault, w.serial, D.seById[w.se].name, (D.mechById[w.mech] || {}).name].join(' '), ph: 'Search claims', sort: { k: 'sla', d: 1 }, empty: { t: 'No warranty claims', s: 'Battery warranty claims from SEs appear here.' } })}`;
  }
  /* ===== 23 Nov · Orders & Service analysis fixes (CM-52, 56, 58, 79, 80) ===== */
  P.A.orAt = (d) => { S.at = d.v || ''; if (P.S.t['or-attn']) P.S.t['or-attn'].p = 0; };
  P.A.orAtNudge = (d) => { const os = P.list(d.ids).map((id) => D.orderById[id]).filter((o) => o && o.se); const ses = P.uniq(os.map((o) => o.se)); if (!ses.length) { P.toast('No SE on the selected orders'); return; } if (P.S.t[d.t]) P.S.t[d.t].sel = []; P.S.modal = { n: 'nudge', ses: ses.join(','), text: 'Please follow up on your orders that need attention today (' + os.map((o) => o.id).slice(0, 5).join(', ') + (os.length > 5 ? ' and others' : '') + ').' }; };

  // 14-day trend: orders and the ones that went wrong (one axis: counts)
  function trendCard() {
    const days = Array.from({ length: 14 }, (_, i) => 13 - i); const os = D.orders.filter((o) => scoped(o) && o.daysAgo <= 13 && !o.kam);
    const cnt = (d, f) => os.filter((o) => o.daysAgo === d && f(o)).length;
    const lab = days.map((d) => (d === 0 ? 'Today' : String(new Date(2026, 10, 10 - d).getDate())));
    const bad = days.map((d) => cnt(d, (o) => ['Cancelled', 'Not delivered', 'Returned', 'Returning'].includes(o.status)));
    const ok = days.map((d) => cnt(d, () => true)).map((v, i) => v - bad[i]);
    const b7 = bad.slice(7).reduce((a, x) => a + x, 0), b0 = bad.slice(0, 7).reduce((a, x) => a + x, 0); const t7 = ok.slice(7).reduce((a, x) => a + x, 0) + b7;
    return P.card({ t: 'Orders · last 14 days', sub: `${P.pct(b7 / Math.max(1, t7))} went wrong this week · ${b7 >= b0 ? '▲' : '▼'} ${Math.abs(b7 - b0)} vs the week before`,
      body: (P.ch.bars ? P.ch.bars({ labels: lab, series: [{ v: ok, c: (P.CHART || {}).primary || '#163a7f', l: 'Went through' }, { v: bad, c: '#d2564b', l: 'Cancelled, not delivered or returned' }], stack: 1, h: 170, fmt: (v) => P.num(v) }) : '') + (P.ch.legend ? P.ch.legend([[(P.CHART || {}).primary || '#163a7f', 'Went through'], ['#d2564b', 'Cancelled, not delivered or returned']]) : '') });
  }

  // CM-79 · an order is credited to the SE when the same customer was visited or reached by call within the credit window before it
  const tAbs = (day, t) => day * 1440 - (parseInt(String(t).slice(0, 2), 10) * 60 + parseInt(String(t).slice(3, 5), 10));
  function srcOf(o) {
    const win = (P.cfg('credit_window_h') || 24) * 60; const at = tAbs(o.daysAgo, o.time);
    const prev = D.interactions.filter((i) => i.mech === o.mech && i.se === o.se && (i.type === 'visit' || i.rec)).map((i) => ({ i, gap: tAbs(i.day, i.time) - at })).filter((x) => x.gap >= 0 && x.gap <= win).sort((a, b) => a.gap - b.gap)[0];
    return prev ? { k: prev.i.type === 'visit' ? 'Visit-led' : 'Call-led', i: prev.i } : { k: 'Natural' };
  }
  function attribution(base) {
    const rows = Object.entries(P.groupBy(base.filter((o) => o.se), (o) => o.se)).map(([se, os]) => { const g = (k) => os.filter((o) => srcOf(o).k === k); const v = g('Visit-led'), c = g('Call-led'), n = g('Natural');
      return { id: se, v: v.length, c: c.length, n: n.length, eff: (v.length + c.length) / os.length, gE: P.sum(v.concat(c), 'amount'), gN: P.sum(n, 'amount') }; });
    const E = P.sum(rows, (r) => r.v + r.c), N = P.sum(rows, 'n');
    return `<div class="card"><div class="ch"><div><h2>Where orders came from</h2><div class="sub">${esc(P.per().label)} · an order counts as the SE's effort when the same customer had a visit or a connected call from them in the ${P.cfg('credit_window_h') || 24} h before it</div></div></div>
      <div class="stats">${P.stat({ l: 'From SE effort', v: P.num(E), tone: 'pos' })}${P.stat({ l: 'Natural (no visit or call)', v: P.num(N) })}${P.stat({ l: 'Effort share', v: P.pct(E / Math.max(1, E + N)) })}${P.stat({ l: 'Effort GMV', v: P.inr(P.sum(rows, 'gE')) })}</div></div>
      ${P.table({ id: 'or-attr', rows, noun: 'SEs', search: (r) => D.seById[r.id].name, ph: 'Search SEs', sort: { k: 'eff', d: 1 }, rowGo: (r) => P.L.se(r.id, 'orders'),
        cols: [{ k: 'id', l: 'SE', v: (r) => D.seById[r.id].name, r: (r) => P.who(r.id), lock: 1 }, { k: 'v', l: 'Visit-led', num: 1 }, { k: 'c', l: 'Call-led', num: 1 }, { k: 'n', l: 'Natural', num: 1 }, { k: 'eff', l: 'Effort share', r: (r) => P.cellBar(r.eff, {}) }, { k: 'gE', l: 'Effort ₹', num: 1, r: (r) => P.inr(r.gE) }, { k: 'gN', l: 'Natural ₹', num: 1, r: (r) => P.inr(r.gN) }] })}`;
  }

  // CM-56 · part requests from SEs (SE-17): review and reply; the reply shows in the SE app
  let PR = null;
  function preqs() {
    if (!PR) { const r = D.seeded('partreq'); const ses = D.ses.filter((x) => x.att); const ITEMS = ['Clutch plate · Pulsar 150', 'Brake shoe · Activa 6G', 'CDI unit · Splendor', 'Chain kit · Apache 160', 'Engine oil 10W-30 · 1 L', 'Spark plug · KTM Duke'];
      PR = Array.from({ length: 7 }, (_, k) => { const s = ses[Math.floor(r() * ses.length)]; const ms = (s.mechs || []).map((id) => D.mechById[id]).filter(Boolean); const m = ms[Math.floor(r() * ms.length)] || D.mechanics[k];
        return { id: 'PRQ-' + (4101 + k), se: s.id, mech: m.id, store: s.store, city: s.city, cluster: s.cluster, item: ITEMS[Math.floor(r() * ITEMS.length)], qty: 1 + Math.floor(r() * 6), ageMin: 30 + Math.floor(r() * 2800), status: k < 5 ? 'New' : r() < 0.5 ? 'Approved' : 'In review', reply: '' }; }); }
    return PR.filter((x) => P.geoOK(x));
  }
  function partReqs() {
    const all = preqs(); const B = (s) => P.badge(s, s === 'Approved' ? 'pos' : s === 'Rejected' ? 'crit' : s === 'In review' ? 'info' : 'warn');
    return `<div class="card tight mt12"><div class="row wrap"><b>Part requests from SEs</b><span class="muted small">Your reply shows in the SE app</span></div></div>
      ${P.table({ id: 'or-preq', rows: all, noun: 'requests', search: (x) => x.item + ' ' + D.seById[x.se].name, ph: 'Search part requests', sort: { k: 'ageMin', d: -1 },
        cols: [{ k: 'item', l: 'Part', r: (x) => `<b>${esc(x.item)}</b><div class="small muted">Qty ${x.qty} · ${esc((D.mechById[x.mech] || {}).name || '')}</div>` }, { k: 'se', l: 'SE', v: (x) => D.seById[x.se].name, r: (x) => P.who(x.se, false) }, { k: 'store', l: 'Dark store', r: (x) => esc(P.storeName(x.store)) }, { k: 'ageMin', l: 'Age', num: 1, r: (x) => P.age(x.ageMin) }, { k: 'status', l: 'Status', r: (x) => B(x.status) + (x.reply ? `<div class="small muted">${esc(x.reply)}</div>` : '') },
          { k: 'act', l: '', nosort: 1, r: (x) => (x.status === 'New' || x.status === 'In review' ? `<span class="row gap4" data-stop="1">${x.status === 'New' ? `<button class="btn xs" data-act="orPrSet" data-id="${x.id}" data-v="In review">In review</button>` : ''}<button class="btn xs" data-act="modal" data-n="orPrReply" data-id="${x.id}" data-v="Rejected">Reject</button><button class="btn xs primary" data-act="modal" data-n="orPrReply" data-id="${x.id}" data-v="Approved">Approve</button></span>` : '') }],
        empty: { t: 'No part requests', s: 'Requests from SEs for parts not in stock appear here.' } })}`;
  }
  P.A.orPrSet = (d) => { const x = (PR || []).find((y) => y.id === d.id); if (!x) return; x.status = d.v; P.toast(x.id + ' · ' + d.v + ' · SE sees it in the app'); };
  P.modals.orPrReply = (o) => ({ title: (o.v === 'Approved' ? 'Approve' : 'Reject') + ' part request', sub: esc(o.id), body: `<div class="fld"><label for="or-prr">Reply to the SE</label><input class="inp" id="or-prr" name="reply" placeholder="${o.v === 'Approved' ? 'e.g. Raised with the dark store, arriving Thursday' : 'e.g. Not stocked; offer the Partnr alternative'}"></div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="orPrDo" data-id="${esc(o.id)}" data-v="${esc(o.v)}">${o.v === 'Approved' ? 'Approve' : 'Reject'} and reply</button>` });
  P.A.orPrDo = (d) => { const x = (PR || []).find((y) => y.id === d.id); if (!x) return; const v = P.vals('.modal'); x.status = d.v; x.reply = v.reply || ''; P.S.modal = null; P.log('Part request ' + x.id + ' ' + d.v); P.toast(x.id + ' ' + d.v.toLowerCase() + ' · reply sent to the SE app'); };

  // CM-80 · incentive disputes raised by SEs
  let DSP = null;
  function disp() {
    if (!DSP) { const r = D.seeded('disputes'); const ses = D.ses.filter((x) => x.att); const LINES = [['Order incentive · week 45', 'Two qualifying orders not counted'], ['New-customer bonus', 'Customer onboarded on 3 Nov not credited'], ['Weekly gate', 'Gate shown locked; met 85% of visits'], ['Partnr milestone', 'Partnr sale counted under another SE'], ['Order incentive · week 46', 'Returned order deducted twice']];
      DSP = Array.from({ length: 6 }, (_, k) => { const s = ses[Math.floor(r() * ses.length)]; const L = LINES[Math.floor(r() * LINES.length)]; return { id: 'DSP-' + (6101 + k), se: s.id, store: s.store, city: s.city, cluster: s.cluster, line: L[0], reason: L[1], amt: [50, 100, 200, 300, 500][Math.floor(r() * 5)], ageMin: 60 + Math.floor(r() * 4000), status: k < 4 ? 'Open' : r() < 0.5 ? 'Accepted' : 'Rejected', note: '' }; }); }
    return DSP.filter((x) => P.geoOK(x));
  }
  function disputes() {
    const all = disp(); const sla = (P.cfg('approval_sla_h') || 4) * 60 * 6; const open = all.filter((x) => x.status === 'Open');
    const B = (s) => P.badge(s, s === 'Accepted' ? 'pos' : s === 'Rejected' ? 'crit' : s === 'Escalated to VP' ? 'dark' : 'info');
    return `<div class="card tight"><div class="stats">${P.stat({ l: 'Open', v: open.length, tone: 'warn' })}${P.stat({ l: 'Over the time limit', v: open.filter((x) => x.ageMin > sla).length, tone: 'crit' })}${P.stat({ l: '₹ disputed', v: P.inr(P.sum(open, 'amt'), { full: 1 }) })}${P.stat({ l: 'Decided', v: all.length - open.length, tone: 'pos' })}</div><div class="note mt8">${ic('info', 13)} Accepting adjusts the SE's payout (audited). The SE is told the decision in the app.</div></div>
      ${P.table({ id: 'or-disp', rows: all, noun: 'disputes', search: (x) => x.line + ' ' + x.reason + ' ' + D.seById[x.se].name, ph: 'Search disputes', sort: { k: 'ageMin', d: -1 },
        cols: [{ k: 'se', l: 'SE', v: (x) => D.seById[x.se].name, r: (x) => P.who(x.se), lock: 1 }, { k: 'line', l: 'Line item', r: (x) => `<b>${esc(x.line)}</b><div class="small muted">${esc(x.reason)}</div>` }, { k: 'amt', l: 'Amount', num: 1, r: (x) => P.inr(x.amt, { full: 1 }) }, { k: 'ageMin', l: 'Age', num: 1, r: (x) => `<span class="${x.status === 'Open' && x.ageMin > sla ? 'neg b' : ''}">${P.age(x.ageMin)}</span>` }, { k: 'status', l: 'Status', r: (x) => B(x.status) + (x.note ? `<div class="small muted">${esc(x.note)}</div>` : '') },
          { k: 'act', l: '', nosort: 1, r: (x) => (x.status === 'Open' ? `<span class="row gap4" data-stop="1"><button class="btn xs" data-act="modal" data-n="orDsp" data-id="${x.id}" data-v="Escalated to VP">Escalate</button><button class="btn xs" data-act="modal" data-n="orDsp" data-id="${x.id}" data-v="Rejected">Reject</button><button class="btn xs primary" data-act="orDspSet" data-id="${x.id}" data-v="Accepted">Accept</button></span>` : `<button class="btn xs" data-act="orDspSet" data-id="${x.id}" data-v="Open" data-stop="1">Undo</button>`) }],
        empty: { t: 'No disputes', s: 'Incentive disputes your SEs raise appear here.' } })}`;
  }
  P.A.orDspSet = (d) => { const x = (DSP || []).find((y) => y.id === d.id); if (!x) return; x.status = d.v; if (d.v === 'Open') x.note = ''; P.log('Dispute ' + x.id + ' ' + d.v); P.toast(d.v === 'Accepted' ? x.id + ' accepted · payout adjusted by ' + P.inr(x.amt, { full: 1 }) : x.id + ' reopened'); };
  P.modals.orDsp = (o) => ({ title: o.v === 'Rejected' ? 'Reject dispute' : 'Escalate to VP', sub: esc(o.id), body: `<div class="fld"><label for="or-dn">${o.v === 'Rejected' ? 'Reason the SE will see' : 'Note for the VP'}</label><input class="inp" id="or-dn" name="note" placeholder="Required"></div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="orDspDo" data-id="${esc(o.id)}" data-v="${esc(o.v)}">${o.v === 'Rejected' ? 'Reject' : 'Escalate'}</button>` });
  P.A.orDspDo = (d) => { const x = (DSP || []).find((y) => y.id === d.id); if (!x) return; const v = P.vals('.modal'); if (!v.note) { P.toast('Add a note first'); return false; } x.status = d.v; x.note = v.note; P.S.modal = null; P.log('Dispute ' + x.id + ' ' + d.v); P.toast(x.id + ' · ' + d.v.toLowerCase()); };

  // CM-58 · one escalations view: everything past or near its time limit, with a timer, escalate to VP, resolve
  S.esc = S.esc || {};
  function escRows() {
    const sla = (P.cfg('approval_sla_h') || 4) * 60; const out = [];
    D.complaints.filter((c) => P.geoOK(c) && c.status !== 'Resolved').forEach((c) => out.push({ id: c.id, kind: 'Complaint', title: c.type, se: c.se, amt: (D.orderById[c.order] || {}).amount || 0, age: c.ageH * 60, lim: 48 * 60, go: ['drawer', { n: 'complaint', id: c.id }] }));
    warr().filter((w) => w.status === 'Pending').forEach((w) => out.push({ id: w.id, kind: 'Warranty claim', title: w.bat + ' · ' + w.fault, se: w.se, amt: 0, age: w.ageMin, lim: sla, go: ['go', '#/orders?tab=warranty'] }));
    retAppr().filter((a) => a.status === 'Pending').forEach((a) => out.push({ id: a.id, kind: 'Return approval', title: a.detail, se: a.se, amt: a.order && D.orderById[a.order] ? D.orderById[a.order].amount : 0, age: a.ageMin || 0, lim: sla, go: ['go', '#/orders?tab=retappr'] }));
    attnRows().filter((o) => o.status === 'Not delivered' || (o.status === 'Placed' && placedAgoMin(o) > 240)).forEach((o) => out.push({ id: o.id, kind: 'Order stuck', title: o.why[0][0], se: o.se, amt: o.amount, age: placedAgoMin(o), lim: 24 * 60, go: ['go', P.L.order(o.id)] }));
    disp().filter((x) => x.status === 'Open').forEach((x) => out.push({ id: x.id, kind: 'Incentive dispute', title: x.line, se: x.se, amt: x.amt, age: x.ageMin, lim: sla * 6, go: ['go', '#/orders?tab=disputes'] }));
    return out.map((e) => { const st0 = S.esc[e.id]; const left = e.lim - e.age; return Object.assign(e, { left, st: st0 ? st0.st : left < 0 ? 'Overdue' : left < e.lim * 0.25 ? 'Due soon' : 'Open', note: st0 ? st0.note : '' }); });
  }
  function escal() {
    const all = escRows(); const f = S.ef || 'live'; const rows = all.filter((e) => (f === 'live' ? e.st !== 'Resolved' && e.st !== 'Escalated to VP' : f === 'vp' ? e.st === 'Escalated to VP' : f === 'done' ? e.st === 'Resolved' : true));
    const n = (s) => all.filter((e) => e.st === s).length;
    const B = (s) => P.badge(s, s === 'Overdue' ? 'crit' : s === 'Due soon' ? 'warn' : s === 'Resolved' ? 'pos' : s === 'Escalated to VP' ? 'dark' : 'info');
    return `<div class="card tight"><div class="stats">${P.stat({ l: 'Overdue', v: n('Overdue'), tone: 'crit', act: 'orEf', args: { v: 'live' } })}${P.stat({ l: 'Due soon', v: n('Due soon'), tone: 'warn', act: 'orEf', args: { v: 'live' } })}${P.stat({ l: 'Open', v: n('Open'), act: 'orEf', args: { v: 'live' } })}${P.stat({ l: 'With the VP', v: n('Escalated to VP'), act: 'orEf', args: { v: 'vp' } })}${P.stat({ l: 'Resolved', v: n('Resolved'), tone: 'pos', act: 'orEf', args: { v: 'done' } })}</div><div class="note mt8">${ic('info', 13)} Time limits: complaints 48 h · approvals and warranty ${P.cfg('approval_sla_h') || 4} h · stuck orders 24 h · disputes ${(P.cfg('approval_sla_h') || 4) * 6} h. Escalating sends it to the VP with your note.</div></div>
      ${P.table({ id: 'or-esc', rows, noun: 'items', search: (e) => e.id + ' ' + e.kind + ' ' + e.title + ' ' + (e.se && D.seById[e.se] ? D.seById[e.se].name : ''), ph: 'Search escalations', sort: { k: 'left', d: 1 },
        tools: P.pills([['live', 'Needs you'], ['vp', 'With the VP'], ['done', 'Resolved'], ['all', 'All']], f, (id) => `data-act="orEf" data-v="${id}"`),
        cols: [{ k: 'kind', l: 'Type', r: (e) => `<b>${esc(e.kind)}</b><div class="small muted">${esc(e.id)}</div>` }, { k: 'title', l: 'What', cls: 'wrap', r: (e) => esc(e.title) + (e.note ? `<div class="small muted">${esc(e.note)}</div>` : '') }, { k: 'se', l: 'SE', v: (e) => (e.se && D.seById[e.se] ? D.seById[e.se].name : ''), r: (e) => (e.se && D.seById[e.se] ? P.who(e.se, false) : '<span class="muted">—</span>') }, { k: 'amt', l: '₹', num: 1, r: (e) => (e.amt ? P.inr(e.amt, { full: 1 }) : '<span class="faint">—</span>') },
          { k: 'left', l: 'Time left', num: 1, r: (e) => (e.st === 'Resolved' || e.st === 'Escalated to VP' ? '<span class="faint">—</span>' : e.left >= 0 ? `<span class="${e.st === 'Due soon' ? 'b' : ''}">${P.age(e.left)}</span>` : `<span class="neg b">${P.age(-e.left)} over</span>`) }, { k: 'st', l: 'Status', r: (e) => B(e.st) },
          { k: 'act', l: '', nosort: 1, r: (e) => (e.st === 'Resolved' || e.st === 'Escalated to VP' ? `<button class="btn xs" data-act="orEsc" data-id="${e.id}" data-v="" data-stop="1">Undo</button>` : `<span class="row gap4" data-stop="1"><button class="btn xs" data-act="${e.go[0] === 'drawer' ? 'drawer' : 'go'}" ${e.go[0] === 'drawer' ? `data-n="${e.go[1].n}" data-id="${e.go[1].id}"` : `data-href="${e.go[1]}"`}>Open</button><button class="btn xs" data-act="modal" data-n="orEscVp" data-id="${e.id}">Escalate to VP</button><button class="btn xs primary" data-act="orEsc" data-id="${e.id}" data-v="Resolved">Resolve</button></span>`) }],
        empty: { t: 'Nothing waiting', s: 'No item is past or near its time limit.' } })}`;
  }
  P.A.orEf = (d) => { S.ef = d.v; if (P.S.t['or-esc']) P.S.t['or-esc'].p = 0; };
  P.A.orEsc = (d) => { if (d.v) { S.esc[d.id] = { st: d.v, note: '' }; P.log(d.id + ' ' + d.v.toLowerCase()); P.toast(d.id + ' resolved'); } else { delete S.esc[d.id]; P.toast(d.id + ' back in your queue'); } };
  P.modals.orEscVp = (o) => ({ title: 'Escalate to VP', sub: esc(o.id), body: `<div class="fld"><label for="or-en">Note for the VP</label><input class="inp" id="or-en" name="note" placeholder="What you tried and what you need"></div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="orEscVpDo" data-id="${esc(o.id)}">Escalate</button>` });
  P.A.orEscVpDo = (d) => { const v = P.vals('.modal'); if (!v.note) { P.toast('Add a note for the VP'); return false; } S.esc[d.id] = { st: 'Escalated to VP', note: 'To VP: ' + v.note }; P.S.modal = null; P.log(d.id + ' escalated to VP'); P.toast(d.id + ' escalated to the VP'); };

  function retappr() {
    const all = retAppr(); const pend = all.filter((a) => a.status === 'Pending');
    const sla = P.cfg('approval_sla_h') * 60;
    const cols = [
      { k: 'se', l: 'Who', v: (a) => D.seById[a.se].name, r: (a) => P.who(a.se), lock: 1 },
      { k: 'order', l: 'Order', r: (a) => (a.order ? `<a href="${P.L.order(a.order)}" class="b" data-stop="1">${esc(a.order)}</a>` : '—') },
      { k: 'detail', l: 'Evidence', cls: 'wrap', r: (a) => `<span class="small">${esc(a.detail)}</span>` },
      { k: 'ageMin', l: 'Age', num: 1, r: (a) => P.age(a.ageMin || 0) },
      { k: 'sla', l: 'SLA', v: (a) => sla - (a.ageMin || 0), r: (a) => (a.status !== 'Pending' ? '<span class="faint">—</span>' : sla - a.ageMin >= 0 ? P.badge(P.age(sla - a.ageMin) + ' left', 'pos') : P.badge('Breached ' + P.age(a.ageMin - sla), 'crit')) },
      { k: 'status', l: 'Status', r: (a) => P.badge(a.status, a.status === 'Approved' ? 'pos' : a.status === 'Rejected' ? 'crit' : 'info') },
      { k: 'act', l: 'Actions', nosort: 1, r: (a) => (a.status === 'Pending' ? `<span class="row gap4"><button class="btn xs" data-act="modal" data-n="acReject" data-id="${a.id}">Reject</button><button class="btn xs primary" data-act="acApprove" data-id="${a.id}">Approve</button></span>` : `<button class="btn xs" data-act="acUndoAppr" data-id="${a.id}">Undo</button>`) },
    ];
    return `<div class="card tight"><div class="stats">${P.stat({ l: 'Waiting on you', v: pend.length, tone: 'warn' })}${P.stat({ l: 'SLA breached', v: pend.filter((a) => a.ageMin > sla).length, tone: 'crit' })}${P.stat({ l: 'Decided', v: all.length - pend.length, tone: 'pos' })}</div>
      <div class="note mt8">Approved returns move to pickup. Return approver ${P.illus('not confirmed by client')} · SLA ${P.cfg('approval_sla_h')} h ${P.cfgBadge('approval_sla_h')} · also listed in Needs attention › Approvals &amp; requests.</div></div>
      ${P.table({ id: 'or-retappr', rows: all, cols, noun: 'requests', search: (a) => a.detail + ' ' + (a.order || ''), ph: 'Search return requests', sort: { k: 'sla', d: 1 }, empty: { t: 'No return requests', s: 'Requests from SEs appear here.' } })}`;
  }
  // 23 Nov (Orders & Service redesign): the existing workflows stay; mod-orders2.js shows them inside Overview › Needs Your Attention, the Order Log and Analysis
  P.orx = { attention, cancels, assisted, complaints, stock, retappr, warranty, escal, disputes, partReqs, attnRows, cancelRows, retAppr, warr, warCheck, escRows, disp, preqs, wb, srcOf, stockSkus, stB, odate, placedAgoMin, inPeriod };
})();
