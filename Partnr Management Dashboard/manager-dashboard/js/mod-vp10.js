/* VP Sales · what the VP keeps from the CM dashboard (3 Dec 2026, user):
   - Daily briefing (morning / evening): yesterday's order problems, low order flow, SEs not working, struggling dark stores,
     clusters missing target. AI says what happened and why; each block has its action.
   - Reassignment: the VP can move any customer to any SE and any SE to another CM / dark store; open pool first.
   - SE directory: every SE in India, read only, opens the SE profile.
   - CM modules the VP keeps (Products & Brands, Beat Plans & Field, Nudges, Communications) sit in the VP navigation with a
     cluster scope line. Beat Plans gets "CM visits" (customers each CM will visit in the cluster); Nudges gets "Nudge CMs".
   Route names do not start with "vp" so every CM design-system rule applies to these pages too.
   Numbers come from P.vpNat() (clusters and all SEs) and P.vpBook() (the national customer book), the same rows the other
   VP pages use, so figures agree across the dashboard. */
(function () {
  const P = window.P; if (!P || !P.vpNat || typeof document === 'undefined') return;
  const D = P.D, esc = P.esc;
  const S = (P.S.vp10 = P.S.vp10 || { moves: [], cmNudges: [] });
  const ic = (n, s) => P.ic(n).replace('<svg ', `<svg style="width:${s || 16}px;height:${s || 16}px;flex:none" `);
  const isVP = () => document.body.classList.contains('role-vp');
  const hs = (s) => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
  const pct = (v) => `${Math.round(v * 100)}%`;
  const N = () => P.vpNat();
  const clOf = (id) => N().cl.find((c) => c.id === id) || {};
  const head = (t, sub, right) => `<div class="c5-h"><div class="c5-ht"><h3>${t}</h3>${sub ? `<div class="c5-sub">${sub}</div>` : ''}</div>${right ? `<div class="c5-r">${right}</div>` : ''}</div>`;
  const card = (span, cls, inner) => `<section class="cc5 ${span ? 's' + span : ''} ${cls || ''}">${inner}</section>`;
  const ai = (txt, btn) => `<div class="ds-ai ds-ai-strip nb-ai" role="note">${ic('sparkle', 15)}<span>${txt}</span>${btn || ''}</div>`;
  const pill = (t, tone) => `<span class="ds-pill ds-t-${tone}">${esc(t)}</span>`;
  const seLink = (s) => `#/vpse/${s.id}`;
  const seCell = (s) => `<span class="nb-who">${P.av(s.name, s.photo, 'sm')}<span><b>${esc(s.name)}</b></span></span>`;
  const btnNudgeCm = (cl, txt, label) => `<button type="button" class="btn sm" data-act="modal" data-n="vpNudgeCm" data-cl="${esc(cl)}" data-text="${esc(txt)}">${label || 'Nudge CM'}</button>`;

  /* ===================== Daily briefing ===================== */
  const brief = (R) => {
    const mode = R.q.b === 'evening' ? 'evening' : 'morning'; const n = N(); const cls = n.cl; const ses = n.ses;
    const day = mode === 'morning' ? 'yesterday' : 'today';
    // order flow: orders per SE per working day against the India average
    const flow = cls.map((c) => ({ c, perSe: c.orders / Math.max(1, c.ses) / Math.max(1, D.elapsedDays) }));
    const avgFlow = flow.reduce((a, x) => a + x.perSe, 0) / Math.max(1, flow.length);
    const lowFlow = flow.filter((x) => x.perSe < avgFlow * 0.9).sort((a, b) => a.perSe - b.perSe);
    // order problems: North Cluster 1 from its order records; other clusters at their own problem rate
    const real = (D.orders || []).filter((o) => o.daysAgo === (mode === 'morning' ? 1 : 0));
    const bad = (o) => ['Cancelled', 'Returned', 'Returning', 'Not delivered'].includes(o.status);
    const realBad = real.filter(bad); const realRate = real.length ? realBad.length / real.length : 0.03;
    const issues = cls.map((c) => { const perDay = c.orders / Math.max(1, D.elapsedDays); const rate = c.real ? realRate : realRate * (0.7 + (hs(c.id + mode) % 90) / 100);
      const nBad = c.real ? realBad.length : Math.round(perDay * rate); const cancel = c.real ? realBad.filter((o) => o.status === 'Cancelled').length : Math.round(nBad * 0.45);
      const notDel = c.real ? realBad.filter((o) => o.status === 'Not delivered').length : Math.round(nBad * 0.2); return { c, perDay, nBad, rate: nBad / Math.max(1, perDay), cancel, notDel, ret: nBad - cancel - notDel }; })
      .sort((a, b) => b.rate - a.rate);
    const totBad = issues.reduce((a, x) => a + x.nBad, 0); const worstI = issues[0];
    // SEs not working: not checked in (leave is approved in Darwinbox and not counted) or idle all day
    const idle = ses.filter((s) => s.duty === 'notin' || s.idle).sort((a, b) => (b.duty === 'notin') - (a.duty === 'notin') || a.pace - b.pace);
    const idleBy = cls.map((c) => ({ c, n: idle.filter((s) => s.cl === c.id).length })).sort((a, b) => b.n - a.n);
    // struggling dark stores: average pace of the SEs in the store
    const stM = {}; ses.forEach((s) => { const k = s.cl + '|' + s.store; (stM[k] = stM[k] || { cl: s.cl, store: s.store, city: s.city, xs: [] }).xs.push(s); });
    const stores = Object.values(stM).map((x) => Object.assign(x, { pace: x.xs.reduce((a, s) => a + s.pace, 0) / x.xs.length, risk: x.xs.filter((s) => s.band === 'risk').length })).filter((x) => x.xs.length >= 2).sort((a, b) => a.pace - b.pace).slice(0, 6);
    // targets: clusters behind pace and below last month (missing for a second month running)
    const miss = cls.filter((c) => !P.vpOnPace(c.pace)) /* 8 Dec (N15): the one on-pace rule, so this matches CMs on pace on CM & Team Performance */.sort((a, b) => a.pace - b.pace);
    const twice = miss.filter((c) => c.growth < 0);

    const top = [
      lowFlow.length ? `order flow is low in <b>${lowFlow.length}</b> clusters` : 'order flow is normal everywhere',
      `<b>${P.num(idle.length)}</b> SEs did not work ${day}`,
      twice.length ? `<b>${twice.length}</b> clusters are missing target for a second month` : `${miss.length} clusters are behind target`,
    ];
    const verdict = ai(`${mode === 'morning' ? 'Yesterday' : 'Today so far'}: ${top.join(', ')}. The biggest gap is <b>${esc((miss[0] || cls[0]).name)}</b> at <b>${pct((miss[0] || cls[0]).pace)}</b> of pace, mostly because ${idleBy[0] && idleBy[0].c.id === (miss[0] || {}).id ? `${idleBy[0].n} of its SEs did not work` : 'fewer customers ordered than last month'}.`);

    const nbL = mode === 'morning' ? 'vs day before' : 'vs this time yesterday'; const nbC = (k, v, inv, sp) => Object.assign(P.kCmp(v, P.kPrev('nb-' + k + mode, v, { int: 1, sp: sp || 0.2 }), 'today', { abs: 1, inv }), { l: nbL }); const nbO = Math.round(issues.reduce((a, x) => a + x.perDay, 0) * (mode === 'morning' ? 1 : D.dayProgress || 0.7)); /* 8 Dec user: the KPI foot is the change against the day before */
    const kp = `<div class="c5-row nb-kp">${[
      P.kpiCard({ l: mode === 'morning' ? 'Orders yesterday' : 'Orders today', icon: 'receipt', v: P.num(nbO), cmp: nbC('o', nbO, 0, 0.06), foot: [`Problem orders · ${P.num(totBad)}`], href: '#/vporders' }),
      P.kpiCard({ cmp: nbC('nw', idle.length, 1), l: 'Not working', icon: 'users', v: `${P.num(idle.length)}<span class="c5-pkc">/ ${P.num(ses.filter((s) => s.duty !== 'leave').length)}</span>` /* 8 Dec (N9): SEs not on leave, the same base as SEs working now */, foot: [`Not checked in · ${P.num(idle.filter((s) => s.duty === 'notin').length)}`], href: '#/sedir?st=idle' }),
      P.kpiCard({ cmp: nbC('ds', stores.filter((x) => x.pace < 0.85).length, 1, 0.3), l: 'Dark stores struggling', icon: 'box', v: P.num(stores.filter((x) => x.pace < 0.85).length), foot: ['Under 85% of pace'], href: '#/nbrief#nb-st' }),
      P.kpiCard({ cmp: ((v) => Object.assign(P.kCmp(v, Math.min(cls.length, P.kPrev('nb-cb' + mode, v, { int: 1, sp: 0.4 })), 'today', { abs: 1, inv: 1 }), { l: nbL }))(miss.length), l: 'Clusters behind pace', icon: 'target', v: `${P.num(miss.length)}<span class="c5-pkc">/ ${P.num(cls.length)}</span>`, foot: [`Second month running · ${P.num(twice.length)}`], href: '#/vpteam' }),
    ].join('')}</div>`;

    const tFrame = (rows, cols, id) => P.table({ id, rows, cols, bar: false, noCols: true, pageSize: 10 });
    const oCard = card(6, 'nb-c', `${head('Order problems', `Cancelled, returned or not delivered ${day}`)}${ai(worstI ? `<b>${esc(worstI.c.name)}</b> had the most problems (${pct(worstI.rate)} of orders), mostly because ${worstI.cancel >= worstI.notDel ? 'customers cancelled before delivery' : 'orders were not delivered'}.` : 'No order problems.')}
      ${tFrame(issues.map((x) => Object.assign({ id: x.c.id }, x)), [
        { k: 'c', l: 'Cluster', v: (r) => r.c.name, r: (r) => `<b>${esc(r.c.name)}</b>` },
        { k: 'nBad', l: 'Problems', num: 1, r: (r) => P.num(r.nBad) },
        { k: 'rate', l: 'Of orders', num: 1, r: (r) => `<span class="${r.rate > 0.05 ? 'st-r' : ''}">${pct(r.rate)}</span>` },
        { k: 'a', l: '', nosort: 1, r: (r) => btnNudgeCm(r.c.id, `Please review ${r.nBad} problem orders from ${day} and call the customers today.`, 'Ask CM') },
      ], 'nb-ord')}`);
    const fCard = card(6, 'nb-c', `${head('Order flow', 'Orders per SE a day against the India average')}${ai(lowFlow.length ? `<b>${esc(lowFlow[0].c.name)}</b> is lowest at <b>${P.num(lowFlow[0].perSe, 1)}</b> orders per SE a day against <b>${P.num(avgFlow, 1)}</b>, mostly because ${lowFlow[0].c.visitComp < 0.75 ? 'SEs are completing fewer visits' : 'fewer customers are reordering'}.` : 'Order flow is close to the India average in every cluster.')}
      ${tFrame(flow.slice().sort((a, b) => a.perSe - b.perSe).map((x) => Object.assign({ id: x.c.id }, x)), [
        { k: 'c', l: 'Cluster', v: (r) => r.c.name, r: (r) => `<b>${esc(r.c.name)}</b>` },
        { k: 'perSe', l: 'Orders per SE a day', num: 1, r: (r) => P.num(r.perSe, 1) },
        { k: 'vs', l: 'Vs India', num: 1, v: (r) => r.perSe / avgFlow, r: (r) => P.dl(r.perSe / avgFlow - 1, 'Vs the India average') },
        { k: 'a', l: '', nosort: 1, r: (r) => (r.perSe < avgFlow * 0.9 ? btnNudgeCm(r.c.id, 'Order flow in your cluster is below the India average. Please share what is blocking reorders today.', 'Ask CM') : '') },
      ], 'nb-flow')}`);
    const iCard = card(6, 'nb-c', `${head('Not working', `Not checked in or idle ${day}`, `<a class="btn sm" href="#/sedir?st=idle">See all ${P.num(idle.length)}</a>`)}${ai(idleBy[0] && idleBy[0].n ? `<b>${idleBy[0].n}</b> of them are in <b>${esc(idleBy[0].c.name)}</b>, so ${esc(idleBy[0].c.cm)} should call them before the 9:30 check-in window closes.` : 'Every SE worked.')}
      ${tFrame(idle.slice(0, 6), [
        { k: 'name', l: 'SE', r: seCell },
        { k: 'store', l: 'Dark store' },
        { k: 'duty', l: 'Status', r: (r) => (r.duty === 'notin' ? pill('Not checked in', 'crit') : pill('No activity', 'warn')) },
      ], 'nb-idle')}`);
    const sCard = card(6, 'nb-c', `${head('Dark stores struggling', 'Lowest average pace of their SEs')}${ai(stores[0] ? `<b>${esc(stores[0].store)}</b> is at <b>${pct(stores[0].pace)}</b> of pace, mostly because ${stores[0].risk ? `${stores[0].risk} of its ${stores[0].xs.length} SEs are at risk` : 'its SEs are all slightly behind'}.` : 'No dark store is struggling.')}
      ${tFrame(stores.map((x) => Object.assign({ id: x.cl + x.store }, x)), [
        { k: 'store', l: 'Dark store', r: (r) => `<b>${esc(r.store)}</b>` },
        { k: 'n', l: 'SEs', num: 1, v: (r) => r.xs.length, r: (r) => P.num(r.xs.length) },
        { k: 'pace', l: 'Pace', num: 1, r: (r) => `<span class="${r.pace < 0.85 ? 'st-r' : ''}">${pct(r.pace)}</span>` },
        { k: 'a', l: '', nosort: 1, r: (r) => btnNudgeCm(r.cl, `${r.store} is at ${pct(r.pace)} of pace. Please share a recovery plan for this dark store.`, 'Ask CM') },
      ], 'nb-st')}`);
    const mCard = card(12, 'nb-c', `${head('Clusters behind pace', '')}${ai(twice.length ? `<b>${twice.map((c) => esc(c.name)).join(', ')}</b> ${twice.length === 1 ? 'is' : 'are'} behind for a second month, mostly because ${twice[0].checkIn < 0.85 ? 'fewer SEs check in on time' : 'fewer customers reorder'}; ask for a written plan.` : miss.length ? `${miss.length} clusters are behind this month but ahead of last month, so the gap is recoverable.` : 'Every cluster is on pace.')}
      ${tFrame(miss.map((c) => Object.assign({}, c)), [
        { k: 'name', l: 'Cluster', r: (r) => `<b>${esc(r.name)}</b>` },
        { k: 'cm', l: 'CM' },
        { k: 'pace', l: 'Pace', num: 1, r: (r) => `<span class="${r.pace < 0.9 ? 'st-r' : ''}">${pct(r.pace)}</span>` },
        { k: 'growth', l: 'Vs last month', num: 1, r: (r) => P.dl(r.growth, 'Vs last month') },
        { k: 'st', l: 'Status', v: (r) => r.growth < 0, r: (r) => (r.growth < 0 ? pill('Second month', 'crit') : pill('This month', 'warn')) },
        { k: 'a', l: '', nosort: 1, r: (r) => `<a class="btn sm" href="#/vpcm/${esc(r.id)}">Open CM</a>` },
      ], 'nb-miss')}`);
    // 8 Dec user ("Merge into one"): the month cards from the old Executive briefing pop-up; Clusters behind is left out because the table below covers it
    const MB = P.vpBriefLines ? P.vpBriefLines().lines.filter((l) => l[0] !== 'Clusters behind') : [];
    const mRow = MB.length ? `<div class="c5-row nb-mo">${MB.map(([h, t, a, f]) => card(12 / MB.length, 'nb-c nb-moc', `${head(h, '', a.replace('btn xs', 'btn sm'))}${f ? `<p class="nb-fact"><span>${f[0]}</span><b class="num">${f[1]}</b>${f[2] ? `<span>${f[2]}</span>` : ''}</p>` : ''}${ai(t)}`)).join('')}</div>` : '';
    return `<div class="c5 nb">${verdict}${kp}<div class="c5-row">${oCard}${fCard}</div><div class="c5-row">${iCard}${sCard}</div>${mRow}<div class="c5-row">${mCard}</div></div>`;
  };
  const bTabs = (R) => { const mode = R.q.b === 'evening' ? 'evening' : 'morning'; return `<div class="pseg" role="tablist" aria-label="Briefing">${[['morning', 'Morning'], ['evening', 'Evening']].map(([k, l]) => `<a role="tab" aria-selected="${mode === k}" class="${mode === k ? 'on' : ''}" href="#/nbrief${k === 'morning' ? '' : '?b=evening'}">${l}</a>`).join('')}</div>`; };
  P.route('nbrief', { title: 'Daily briefing', hdr2: true, noPeriod: true, filters: [], render: brief, actions: bTabs, crumbs: () => [['Overview', '#/vpcommand'], ['Daily briefing']] });

  /* ===================== Nudge a CM ===================== */
  P.modals.vpNudgeCm = (m) => {
    const cls = N().cl; const f = (S.ncf = S.ncf && S.ncf.k === (m.cls || m.cl || '') + (m.text || '') ? S.ncf : { k: (m.cls || m.cl || '') + (m.text || ''), ids: m.cls ? String(m.cls).split(',').filter(Boolean) : m.cl ? [m.cl] : [], text: m.text || '' });
    const ok = f.ids.length && f.text.trim();
    return { title: 'Nudge CMs', sub: 'The CM gets it in the app and on WhatsApp',
      body: `<div class="form nb-ncm"><div class="fld"><label>CMs</label><div class="nb-cms">${cls.map((c) => `<label class="cq5-ck ${f.ids.includes(c.id) ? 'on' : ''}"><input type="checkbox" data-ch="vpNcmT" value="${c.id}" ${f.ids.includes(c.id) ? 'checked' : ''}><span class="nb-cmn"><b>${esc(c.cm)}</b><em>${esc(c.name)}</em></span></label>`).join('')}</div></div>
        <div class="fld"><label for="nb-ncm-t">Message</label><textarea class="inp" id="nb-ncm-t" rows="3" data-in="vpNcmX" placeholder="Write what you need from the CM">${esc(f.text)}</textarea></div></div>`,
      foot: `<button type="button" class="btn primary" data-act="vpNcmSend" ${ok ? '' : 'disabled'}>Send to ${f.ids.length ? f.ids.length + ' CM' + (f.ids.length > 1 ? 's' : '') : 'CMs'}</button>` };
  };
  P.C.vpNcmT = (v, el) => { const f = S.ncf; if (!f) return; const id = el.value; f.ids = el.checked ? f.ids.concat(id) : f.ids.filter((x) => x !== id); };
  P.I.vpNcmX = (v) => { if (!S.ncf) return false; const was = !!S.ncf.text.trim(); S.ncf.text = v; return was === !!v.trim() ? false : undefined; };
  P.A.vpNcmSend = () => { const f = S.ncf; if (!f || !f.ids.length || !f.text.trim()) return; f.ids.forEach((id) => S.cmNudges.unshift({ at: P.clock ? P.clock() : '', cl: id, cm: clOf(id).cm, text: f.text })); P.toast(`Nudge sent to ${f.ids.map((id) => clOf(id).cm).join(', ')}`, { icon: 'check' }); S.ncf = null; P.S.modal = null; };

  /* ===================== Reassignment (customers and SEs) ===================== */
  const opt = (v, l, cur) => `<option value="${esc(v)}" ${String(cur) === String(v) ? 'selected' : ''}>${esc(l)}</option>`;
  const ph = (t) => `<option value="" disabled selected hidden>${esc(t)}</option>`;
  const reassign = (R) => {
    const rt = R.q.rt || (R.q.tab !== 'reassign' ? R.q.tab : ''); const tab = rt === 'ses' ? 'ses' : rt === 'log' ? 'log' : 'cust'; const n = N(); const RB = '#/vpcustomers?tab=reassign'; // 4 Dec user: reassignment sits in the Customers module
    const tabs = `<div class="vs-rsw"><div class="pseg" role="tablist">${[['cust', 'Customers'], ['ses', 'SEs'], ['log', 'History']].map(([k, l]) => `<a role="tab" class="${tab === k ? 'on' : ''}" href="${RB}${k === 'cust' ? '' : '&rt=' + k}">${l}${k === 'log' && S.moves.length ? ` <span class="tc">${S.moves.length}</span>` : ''}</a>`).join('')}</div></div>`;
    let body = '';
    if (tab === 'cust') {
      const book = P.vpBook(); const moved = {}; S.moves.filter((x) => x.kind === 'cust').forEach((x) => { moved[x.id] = x; });
      const pool = book.filter((r) => r.life === 'firstpending' || r.life === 'neverordered' || (r.last != null && r.last > 60)).length;
      const show = R.q.f === 'all' ? book : book.filter((r) => r.life === 'firstpending' || r.life === 'neverordered' || (r.last != null && r.last > 60));
      const fl = P.ddF('rs-f', 'Show', [['pool', 'Open pool'], ['all', 'All customers']], R.q.f === 'all' ? 'all' : 'pool', 'rsF');
      body = card(12, 'rs-c', `${head('Customers', 'The open pool first: new, never ordered and lapsed customers that need an owner', fl)}
        ${ai(`<b>${P.num(pool)}</b> customers are in the open pool, mostly because ${P.num(book.filter((r) => r.life === 'firstpending').length)} new customers have not had a first order yet. Reassign them to an SE with room in the same dark store.`)}
        ${P.table({ id: 'rs-cust', rows: show, noCols: true, pageSize: 10, sort: { k: 'gmv', d: -1 }, search: (r) => `${r.name} ${r.se} ${r.store} ${r.city}`, ph: 'Search customer, SE or dark store', cols: [
          { k: 'name', l: 'Customer', r: (r) => `<b>${esc(r.name)}</b>` },
          { k: 'cl', l: 'Cluster', v: (r) => clOf(r.cl).name, r: (r) => esc(clOf(r.cl).name) },
          { k: 'store', l: 'Dark store' },
          { k: 'se', l: 'Current SE', r: (r) => (moved[r.id] ? `<b>${esc(moved[r.id].to)}</b>` : esc(r.se)) },
          { k: 'last', l: 'Last order', v: (r) => (r.last == null ? 9999 : r.last), r: (r) => (r.last == null ? 'Never' : r.last === 0 ? 'Today' : `${r.last} days ago`) },
          { k: 'gmv', l: 'GMV a month', num: 1, r: (r) => (r.gmv ? P.inr(r.gmv) : '—') },
          { k: 'a', l: '', nosort: 1, r: (r) => `<button type="button" class="btn sm" data-act="modal" data-n="vpReCu" data-id="${esc(r.id)}">Reassign</button>` },
        ] })}`);
    } else if (tab === 'ses') {
      const movedS = {}; S.moves.filter((x) => x.kind === 'se').forEach((x) => { movedS[x.id] = x; });
      body = card(12, 'rs-c', `${head('SEs', 'Move an SE to another CM or dark store; their customers move with them or go to the open pool')}
        ${P.table({ id: 'rs-ses', rows: n.ses, noCols: true, pageSize: 10, sort: { k: 'pace', d: 1 }, search: (s) => `${s.name} ${s.store} ${s.city} ${s.cm}`, ph: 'Search SE, dark store or CM', cols: [
          { k: 'name', l: 'SE', r: seCell },
          { k: 'cm', l: 'CM', r: (s) => (movedS[s.id] ? `<b>${esc(movedS[s.id].toCm)}</b>` : esc(s.cm)) },
          { k: 'store', l: 'Dark store', r: (s) => (movedS[s.id] ? `<b>${esc(movedS[s.id].toStore)}</b>` : esc(s.store)) },
          { k: 'pace', l: 'Pace', num: 1, r: (s) => pct(s.pace) },
          { k: 'a', l: '', nosort: 1, r: (s) => `<button type="button" class="btn sm" data-act="modal" data-n="vpReSe" data-id="${esc(s.id)}">Move SE</button>` },
        ] })}`);
    } else {
      body = card(12, 'rs-c', `${head('History', 'Every reassignment made from this dashboard')}${S.moves.length ? P.table({ id: 'rs-log', rows: S.moves, noCols: true, pageSize: 10, cols: [
        { k: 'at', l: 'When' }, { k: 'kindL', l: 'Type', v: (r) => r.kind, r: (r) => (r.kind === 'se' ? 'SE moved' : 'Customer reassigned') },
        { k: 'name', l: 'Who', r: (r) => `<b>${esc(r.name)}</b>` }, { k: 'from', l: 'From' }, { k: 'to', l: 'To' }, { k: 'note', l: 'Customers', r: (r) => esc(r.note || '—') },
      ] }) : P.empty('Nothing reassigned yet', 'Reassign a customer or move an SE and it shows here.', 'swap')}`);
    }
    return `<div class="c5 rs">${tabs}<div class="c5-row">${body}</div></div>`;
  };
  P.C.rsF = (v) => { P.go(v === 'all' ? '#/vpcustomers?tab=reassign&f=all' : '#/vpcustomers?tab=reassign'); };
  P.route('reassign', { title: 'Reassignment', hdr2: true, noPeriod: true, filters: [], render: reassign, crumbs: () => [['Field', '#/beat'], ['Reassignment']] });

  const reForm = (k) => (S[k] = S[k] || {});
  P.modals.vpReCu = (m) => {
    const r = P.vpBook().find((x) => x.id === m.id); if (!r) return { title: 'Reassign customer', body: P.empty('Customer not found', '', 'info') };
    const f = reForm('rcf'); if (f.id !== r.id) { Object.keys(f).forEach((k) => delete f[k]); f.id = r.id; }
    const n = N(); const sesIn = n.ses.filter((s) => (!f.cl || s.cl === f.cl) && (!f.store || s.store === f.store) && s.name !== r.se);
    const stores = [...new Set(n.ses.filter((s) => !f.cl || s.cl === f.cl).map((s) => s.store))].sort();
    const ok = f.cl && f.store && f.se;
    return { title: `${r.se ? 'Reassign' : 'Assign an SE to'} ${esc(r.name)}`, sub: r.se ? `Now with ${esc(r.se)} · ${esc(r.store)}` : `No SE yet · ${esc(r.store)}`,
      body: `<div class="form"><div class="two"><div class="fld"><label>Cluster</label><select class="inp" data-ch="vpReF" data-f="rcf" data-k="cl">${f.cl ? '' : ph('Select a cluster')}${n.cl.map((c) => opt(c.id, c.name, f.cl)).join('')}</select></div>
        <div class="fld"><label>Dark store</label><select class="inp" data-ch="vpReF" data-f="rcf" data-k="store" ${f.cl ? '' : 'disabled'}>${f.store ? '' : ph(f.cl ? 'Select a dark store' : 'Select a cluster first')}${stores.map((s) => opt(s, s, f.store)).join('')}</select></div></div>
        <div class="fld"><label>New SE</label><select class="inp" data-ch="vpReF" data-f="rcf" data-k="se" ${f.store ? '' : 'disabled'}>${f.se ? '' : ph(f.store ? 'Select an SE' : 'Select a dark store first')}${sesIn.sort((a, b) => a.pace - b.pace).map((s) => opt(s.id, `${s.name} · ${pct(s.pace)} of pace`, f.se)).join('')}</select></div></div>`,
      foot: `<button type="button" class="btn primary" data-act="vpReCuGo" ${ok ? '' : 'disabled'}>Reassign</button>` };
  };
  P.modals.vpReSe = (m) => {
    const n = N(); const s = n.ses.find((x) => x.id === m.id); if (!s) return { title: 'Move SE', body: P.empty('SE not found', '', 'info') };
    const f = reForm('rsf'); if (f.id !== s.id) { Object.keys(f).forEach((k) => delete f[k]); f.id = s.id; }
    const stores = [...new Set(n.ses.filter((x) => !f.cl || x.cl === f.cl).map((x) => x.store))].sort();
    const ok = f.cl && f.store && f.cust;
    return { title: `Move ${esc(s.name)}`, sub: `Now with ${esc(s.cm)} · ${esc(s.store)}`,
      body: `<div class="form"><div class="two"><div class="fld"><label>New CM</label><select class="inp" data-ch="vpReF" data-f="rsf" data-k="cl">${f.cl ? '' : ph('Select a CM')}${n.cl.map((c) => opt(c.id, `${c.cm} · ${c.name}`, f.cl)).join('')}</select></div>
        <div class="fld"><label>Dark store</label><select class="inp" data-ch="vpReF" data-f="rsf" data-k="store" ${f.cl ? '' : 'disabled'}>${f.store ? '' : ph(f.cl ? 'Select a dark store' : 'Select a CM first')}${stores.map((x) => opt(x, x, f.store)).join('')}</select></div></div>
        <div class="fld"><label>Their customers</label><select class="inp" data-ch="vpReF" data-f="rsf" data-k="cust">${f.cust ? '' : ph('Select what happens to their customers')}${opt('move', 'Move with the SE', f.cust)}${opt('pool', 'Stay in the dark store, open pool', f.cust)}</select></div></div>`,
      foot: `<button type="button" class="btn primary" data-act="vpReSeGo" ${ok ? '' : 'disabled'}>Move SE</button>` };
  };
  P.C.vpReF = (v, el) => { const f = reForm(el.dataset.f); f[el.dataset.k] = v; if (el.dataset.k === 'cl') { delete f.store; delete f.se; } if (el.dataset.k === 'store') delete f.se; };
  P.A.vpReCuGo = () => { const f = S.rcf; const r = P.vpBook().find((x) => x.id === f.id); const se = N().ses.find((x) => x.id === f.se); if (!r || !se) return;
    S.moves.unshift({ id: r.id, kind: 'cust', name: r.name, from: r.se ? `${r.se} · ${r.store}` : `No SE · ${r.store}`, to: `${se.name} · ${se.store}`, at: P.clock ? 'Today ' + P.clock() : 'Today', note: '' });
    P.toast(`${r.name} ${r.se ? 'reassigned' : 'assigned'} to ${se.name}`, { icon: 'check' }); r.se = se.name; r.seId = se.id; r.noSe = 0; S.rcf = {}; P.S.modal = null; };
  P.A.vpReSeGo = () => { const f = S.rsf; const s = N().ses.find((x) => x.id === f.id); if (!s) return; const c = clOf(f.cl);
    S.moves.unshift({ id: s.id, kind: 'se', name: s.name, from: `${s.cm} · ${s.store}`, to: `${c.cm} · ${f.store}`, toCm: c.cm, toStore: f.store, at: P.clock ? 'Today ' + P.clock() : 'Today', note: f.cust === 'move' ? 'Moved with the SE' : 'Open pool' });
    P.toast(`${s.name} moves to ${c.cm} · ${f.store}`, { icon: 'check' }); S.rsf = {}; P.S.modal = null; };

  /* ===================== SE directory (read only, all India) ===================== */
  const sedir = (R) => {
    const n = N(); const st = R.q.st || 'all'; const cl = R.q.cl || '';
    const BAND = { risk: ['At risk', 'crit'], watch: ['Watch', 'warn'], healthy: ['Healthy', 'pos'], new: ['New', 'info'] };
    const rows = n.ses.filter((s) => (!cl || s.cl === cl) && (st === 'all' || (st === 'idle' ? s.duty === 'notin' || s.idle : s.band === st)));
    const tools = `${P.ddF('sd-cl', 'Cluster', [['', 'All']].concat(n.cl.map((c) => [c.id, c.name])), cl, 'sdCl')}${P.ddF('sd-st', 'Status', [['all', 'All'], ['idle', 'Not working today'], ['risk', 'At risk'], ['watch', 'Watch'], ['healthy', 'Healthy'], ['new', 'New']], st, 'sdSt')}`;
    const kp = `<div class="c5-row">${[
      P.kpiCard({ l: 'SEs', icon: 'users', v: P.num(n.ses.length), foot: [`On leave today · ${P.num(n.ses.filter((s) => s.duty === 'leave').length)}`] }),
      P.kpiCard({ l: 'Not working today', icon: 'alert', v: P.num(n.ses.filter((s) => s.duty === 'notin' || s.idle).length), foot: ['Not checked in or idle'], href: '#/sedir?st=idle' }),
      P.kpiCard({ l: 'At risk', icon: 'target', v: P.num(n.ses.filter((s) => s.band === 'risk').length), foot: ['Under 70% of pace'], href: '#/sedir?st=risk' }),
      P.kpiCard({ l: 'Healthy', icon: 'check', v: P.num(n.ses.filter((s) => s.band === 'healthy').length), foot: ['On or ahead of pace'], href: '#/sedir?st=healthy' }),
    ].join('')}</div>`;
    return `<div class="c5 sd">${kp}<div class="c5-row">${card(12, 'sd-c', `${head('All SEs', 'Read only · open an SE for their profile', tools)}${P.table({ id: 'sd-all', rows, noCols: true, pageSize: 15, sort: { k: 'pace', d: 1 }, search: (s) => `${s.name} ${s.store} ${s.city} ${s.cm}`, ph: 'Search SE, dark store, city or CM',
      rowGo: (s) => seLink(s) || null, rowAct: { act: 'drawer', args: (s) => ({ n: 'vpSeD', id: s.id }) },
      cols: [
        { k: 'name', l: 'SE', r: seCell },
        { k: 'cm', l: 'CM' },
        { k: 'store', l: 'Dark store' },
        { k: 'pace', l: 'Pace', num: 1, r: (s) => `<span class="${s.pace < 0.7 ? 'st-r' : ''}">${pct(s.pace)}</span>` },
        { k: 'orders', l: 'Orders', num: 1, r: (s) => P.num(s.orders) },
        { k: 'band', l: 'Status', r: (s) => pill((BAND[s.band] || ['—'])[0], (BAND[s.band] || [0, 'neu'])[1]) },
        { k: 'duty', l: 'Today', r: (s) => (s.duty === 'notin' ? pill('Not checked in', 'crit') : s.duty === 'leave' ? pill('On leave', 'neu') : s.idle ? pill('No activity', 'warn') : pill('Working', 'pos')) },
      ] })}`)}</div></div>`;
  };
  P.C.sdCl = (v) => { P.go(P.href({ cl: v || null })); };
  P.C.sdSt = (v) => { P.go(P.href({ st: v === 'all' ? null : v })); };
  P.route('sedir', { title: 'SEs', hdr2: true, noPeriod: true, filters: [], render: sedir, crumbs: () => [['Business', '#/vpteam'], ['SEs']] });

  /* ===================== CM modules in the VP view ===================== */
  const CMV = ['products2', 'beat', 'nudges', 'comms', 'live', 'se', 'mechanics', 'mechanic', 'products2'];
  const scope = () => { const c = N().cl.find((x) => x.real) || {}; return `<span class="vp-scope">${esc(c.name || 'North Cluster 1')} · ${esc(c.cm || D.manager.name)}</span>`; };
  [...new Set(CMV)].forEach((k) => { const rc = P.routes[k]; if (!rc || rc.__vp10) return; rc.__vp10 = 1; const a0 = rc.actions;
    rc.actions = function (R) { const a = a0 ? a0.apply(this, arguments) : ''; if (!isVP()) return a; return scope() + (k === 'nudges' ? `<button type="button" class="btn sm" data-act="modal" data-n="vpNudgeCm">${ic('send', 14)}Nudge CMs</button>` : '') + a; }; });

  // Beat Plans & Field (VP): the customers each CM will visit in their cluster this week
  const cmVisits = () => {
    const n = N(); const book = P.vpBook(); const days = ['Today', 'Tomorrow', 'Thursday', 'Friday', 'Saturday'];
    const why = { atrisk: 'At risk of lapsing', inactive: 'Win back a lapsed customer', active: 'Key account review', new: 'New customer, first month', firstpending: 'First order not placed', reactivated: 'Keep a reactivated customer' };
    const rows = []; n.cl.forEach((c) => { const xs = book.filter((r) => r.cl === c.id && (r.kam || r.life === 'atrisk' || r.life === 'inactive')).sort((a, b) => b.gmv - a.gmv || hs(a.id) - hs(b.id)).slice(0, 3);
      xs.forEach((r, i) => rows.push({ id: c.id + r.id, c, r, day: days[(hs(r.id) + i) % days.length], why: r.kam ? 'Key account review' : why[r.life] || 'Relationship visit' })); });
    const dayIx = (d) => days.indexOf(d);
    return card(12, 'bx-cmv', `${head('CM visits this week', 'Customers each CM will visit in their own cluster')}${ai(`<b>${P.num(rows.filter((x) => x.day === 'Today').length)}</b> CM visits are planned today, mostly to customers at risk of lapsing, so the CM can win them back before month end.`)}
      ${P.table({ id: 'vp-cmv', rows, bar: false, noCols: true, pageSize: 7, sort: { k: 'day', d: 1 }, cols: [
        { k: 'day', l: 'When', v: (x) => dayIx(x.day) },
        { k: 'cm', l: 'CM', v: (x) => x.c.cm, r: (x) => `<b>${esc(x.c.cm)}</b>` },
        { k: 'cust', l: 'Customer', v: (x) => x.r.name, r: (x) => esc(x.r.name) },
        { k: 'store', l: 'Dark store', v: (x) => x.r.store, r: (x) => esc(x.r.store) },
        { k: 'why', l: 'Purpose' },
      ] })}`);
  };
  const bR = P.routes.beat; if (bR && bR.render && !bR.__vp10r) { bR.__vp10r = 1; const r0 = bR.render; bR.render = function (R) { const h = r0.apply(this, arguments); if (!isVP() || (R.q && R.q.tab && R.q.tab !== 'plans')) return h; return `<div class="c5-row vp-cmv-row">${cmVisits()}</div>` + h; }; }
})();
/* VP Customers: the reassignment page is one click away (open pool first) */
(function () { const P = window.P; if (!P || !P.routes) return; const rc = P.routes.vpcustomers; if (!rc || rc.__vp10a) return; rc.__vp10a = 1; const a0 = rc.actions;
  rc.actions = function () { return a0 ? a0.apply(this, arguments) : ''; }; })(); // 4 Dec: Reassignment is a tab of Customers now
