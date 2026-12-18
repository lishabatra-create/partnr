/* 8 Dec user (approved): insights lists in AI cards. One ranked list per module, 3–5 lines, each with its key number
   highlighted, a grey reason line, and View all. Only where no single AI line already says the same thing, never on tables,
   never repeating a KPI or Needs your attention. New pattern: not in the Figma file yet (edit access denied), logged in the changelog. */
(function () {
  'use strict';
  const P = window.P; if (!P || !P.routes) return; const D = P.D, esc = P.esc;
  const ic = (n, s = 14) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px" `);
  const ARR = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const pc = (x, d = 0) => `${(x * 100).toFixed(d)}%`;
  const sg = (x, f) => `${x >= 0 ? '+' : '−'}${f(Math.abs(x))}`;
  const L = (v) => P.inr(v);
  const plural = (n, a, b) => `${P.num(n)} ${n === 1 ? a : b}`;

  // items: [{ k: key number, tone: 'pos' | 'neg' | '', pre: text before the number, post: text after it, why: reason, href }]
  P.vpIns = (o) => {
    const xs = (o.items || []).filter(Boolean).slice(0, o.max || 4); if (!xs.length) return '';
    return `<section class="cc5 vi-card ds-ai-card-x" aria-label="${esc(o.title)}"><div class="vi-h"><span class="vi-sp">${ic('sparkle', 15)}</span><h3>${esc(o.title)}</h3>${o.va ? `<a class="vi-va" href="${o.va}">View all ${ARR}</a>` : ''}</div>
      <ol class="vi-l vi-l${xs.length}">${xs.map((x, i) => `<li><a href="${x.href || o.va || '#'}"><span class="vi-rk">${i + 1}</span><span class="vi-tx"><span class="vi-t">${x.pre || ''}<b class="vi-k ${x.tone || ''}">${x.k}</b>${x.post || ''}</span><small>${x.why}</small></span><span class="vi-ch">${ic('right', 14)}</span></a></li>`).join('')}</ol></section>`;
  };

  const N = () => P.vpNat();
  const wrap = (route, fn) => { const r = P.routes[route]; if (!r || r.__vi) return; const r0 = r.render; r.render = function (R) { const h = r0.apply(this, arguments); try { return fn(h, R || {}); } catch (e) { console.warn('vpIns', route, e); return h; } }; r.__vi = 1; };
  const tabOf = (R) => (R.q && R.q.tab) || '';
  // put the card before the first element that matches one of the markers, else after the AI strip, else at the end
  const put = (h, card, marks) => { for (const m of marks) { const i = h.indexOf(m); if (i > 0) { const j = h.lastIndexOf('<', i); return h.slice(0, j) + card + h.slice(j); } } return h.replace(/(<\/div>\s*)$/, (m) => card + m); };

  /* 1 · Command Centre: what changed since yesterday, same time of day */
  const UPW = ['Repeat customers ordered earlier in the day', 'Bigger baskets on the Partnr 20W40 offer', 'Focus-day stores ordered more than usual', 'More first orders from new mechanics']; /* sample reasons */
  /* 8 Dec UX fix (user "all"): clusters with an open escalation or critical issue are left out, because Needs your attention already shows them */
  const openCrit = () => new Set(((P.S.vp && P.S.vp.queue) || []).filter((x) => !x.done && /^(Escalation|Critical issue|Payout dispute)$/.test(x.k)).map((x) => x.cl));
  const daily = () => { const oc = openCrit(); const C = N().cl.filter((c) => !oc.has(c.id)); const out = [];
    C.forEach((c) => { /* direction follows the cluster's pace, size is sample: 3–20% */
      const hz = (D.hash('vi-dc|' + c.id) % 1000) / 1000; const sgn = c.pace < 0.95 ? -1 : 1; const d = sgn * (0.03 + hz * 0.17);
      const notin = (c.duty && c.duty.notin) || 0; const dc = c.checkIn - (c.prevAtt || c.checkIn);
      const why = d < 0 ? (notin >= 4 ? `${plural(notin, 'SE has', 'SEs have')} not checked in today` : `${plural(c.idle || 0, 'SE', 'SEs')} idle for 2 hours or more`)
        : dc > 0 ? `More SEs checked in than yesterday, ${pc(c.checkIn)} of the team` : UPW[D.hash('vi-up|' + c.id) % UPW.length];
      out.push({ s: Math.abs(d), k: sg(d, (x) => pc(x)), tone: d < 0 ? 'neg' : 'pos', pre: `Orders in ${esc(c.name)} `, post: ' vs this time yesterday', why, href: `#/vpcm/${c.id}` }); });
    const dn = out.filter((x) => x.tone === 'neg').sort((a, b) => b.s - a.s), up = out.filter((x) => x.tone !== 'neg').sort((a, b) => b.s - a.s);
    const pick = dn.slice(0, 2).concat(up.slice(0, 4 - Math.min(2, dn.length))); const seen = new Set(); return pick.filter((x) => (seen.has(x.why) ? false : seen.add(x.why))).slice(0, 4); };
  wrap('vpcommand', (h) => put(h, P.vpIns({ title: 'Daily changes', va: '#/nbrief', items: daily() }), ['class="cc5 vp-ip']));

  /* 2 · Sales & Business Analytics: what drove the change in retail GMV against last month, same days */
  const drivers = () => { const C = N().cl; const out = [];
    C.forEach((c) => { const dg = c.gmv - c.prev; const pb = P.kPrev('vi-buy-' + c.id, c.buyers, { per: 'month', int: 1, sp: 0.1 }); const db = c.buyers / Math.max(1, pb) - 1;
      const aov = c.gmv / Math.max(1, c.orders); const paov = c.prev / Math.max(1, P.kPrev('vi-ord2-' + c.id, c.orders, { per: 'month', int: 1, sp: 0.1 })); const da = aov / Math.max(1, paov) - 1;
      const same = [['b', db], ['a', da]].filter((x) => Math.sign(x[1]) === Math.sign(dg) || dg === 0).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])); const byB = same.length ? same[0][0] === 'b' : Math.abs(db) >= Math.abs(da); /* the reason moves the same way as the change */
      const why = !same.length ? `${dg >= 0 ? 'More' : 'Fewer'} orders per customer; customers and order size both ${dg >= 0 ? 'dipped' : 'rose'} slightly` : byB ? `${db >= 0 ? 'More' : 'Fewer'} customers ordered, ${sg(db, (x) => pc(x))} against last month` : `Order size ${da >= 0 ? 'up' : 'down'} ${pc(Math.abs(da))}, with about as many customers ordering`;
      out.push({ s: Math.abs(dg), k: sg(dg, L), tone: dg < 0 ? 'neg' : 'pos', pre: `Retail GMV in ${esc(c.name)} `, post: ' vs last month', why, href: `#/vpcm/${c.id}` }); });
    return out.sort((a, b) => b.s - a.s).slice(0, 4); };
  P.vpDriversCard = () => { try { return P.vpIns({ title: 'Sales change by cluster', va: '#/vpanalytics?tab=drivers', items: drivers() }); } catch (e) { console.warn('vpIns drivers', e); return ''; } }; // 8 Dec UX fix (B22): placed by the Analytics overview under Progress to target

  /* 3 · CM & Team Performance: which CMs moved on pace since last week */
  /* 8 Dec UX fix: flags come from the CM model the AI line uses (P.vp18), visits done from the Beat plans model (P.vpfBeat);
     the CM the AI line already names is left out; the reason always moves the same way as the change */
  const movers = () => { const n0 = N(); const X = P.vp18 ? P.vp18.model(n0) : []; const w = P.vp18 && X.length ? P.vp18.worstOf(X) : null;
    const B = P.vpfBeat ? P.vpfBeat() : null; const perL = B ? ({ today: 'today', week: 'this week', month: 'this month' }[B.per] || 'this week') : 'this week'; /* same period words as the Command Centre lever */ const adhOf = (id) => { const o = B && B.cls.find((z) => z.cl === id); return o ? o.adh : null; };
    const out = [];
    n0.cl.filter((c) => !w || c.id !== w.c.id).forEach((c) => { const x = X.find((z) => z.c.id === c.id); const hz = (D.hash('vi-pw|' + c.id) % 1000) / 1000; const d = (c.pace >= 0.95 ? 1 : -1) * (0.01 + hz * 0.09); /* sample: 1–10 pts, direction follows pace */
      const unf = x ? x.unf : 0; const notin = (c.duty && c.duty.notin) || 0; const adh = adhOf(c.id);
      const why = d < 0 ? (unf ? `${plural(unf, 'flagged SE', 'flagged SEs')} not followed up` : notin ? `${plural(notin, 'SE', 'SEs')} not checked in today` : adh != null ? `Only ${pc(adh)} of planned visits done ${perL}` : 'Fewer orders per visit than last week')
        : adh != null && adh >= 0.8 ? `${pc(adh)} of planned visits done ${perL}` : `${plural(c.newc || 0, 'new customer', 'new customers')} this month`;
      out.push({ s: Math.abs(d), k: `${d >= 0 ? '+' : '−'}${Math.round(Math.abs(d) * 100)} pts`, tone: d < 0 ? 'neg' : 'pos', pre: `${esc(c.cm)}’s pace `, post: ' since last week', why, href: `#/vpcm/${c.id}` }); });
    return out.sort((a, b) => b.s - a.s).slice(0, 4); };
  wrap('vpteam', (h, R) => (tabOf(R) && tabOf(R) !== 'overview' ? h : put(h, P.vpIns({ title: 'Pace changes by CM', va: '#/vpteam?tab=cms', items: movers() }), ['vq-opc', 'class="vs-row vq-r64', 'class="vs-row'])));

  /* 4 · Customers: churn and comeback signals by cluster */
  const signals = () => { const B = P.vpBook ? P.vpBook() : []; const C = N().cl; const by = {}; B.forEach((r) => { const o = (by[r.cl] = by[r.cl] || { risk: 0, rv: 0, back: 0, all: 0 }); o.all++; if (r.life === 'atrisk') { o.risk++; o.rv += r.gmv || 0; } if (r.life === 'reactivated') o.back++; });
    const cs = C.filter((c) => by[c.id]); const camp = (P.vpCampAll ? P.vpCampAll() : []).find((x) => /dormant|win/i.test(x.c.name) && x.c.status === 'Live');
    const churn = cs.map((c) => ({ c, o: by[c.id], s: by[c.id].risk / Math.max(1, by[c.id].all) })).sort((a, b) => b.s - a.s).slice(0, 2)
      .map(({ c, o, s }) => ({ k: P.num(o.risk), tone: 'neg', pre: `Customers at risk in ${esc(c.name)}: `, post: '', why: `No order in 15 to 59 days; ${pc(s)} of the cluster’s customers, worth ${L(o.rv)} a month`, href: '#/vpcustomers?tab=book' }));
    const back = cs.map((c) => ({ c, o: by[c.id] })).sort((a, b) => b.o.back - a.o.back).slice(0, 2)
      .map(({ c, o }) => ({ k: P.num(o.back), tone: 'pos', pre: `Customers back in ${esc(c.name)}: `, post: '', why: 'Ordered again after 30 days or more without an order' /* 8 Dec UX fix: the definition, not a campaign guess */, href: '#/vpcustomers?tab=book' }));
    return [churn[0], back[0], churn[1], back[1]].filter(Boolean); };
  wrap('vpcustomers', (h, R) => (tabOf(R) && tabOf(R) !== 'overview' ? h : put(h, P.vpIns({ title: 'Customer signals', va: '#/vpcustomers?tab=book', items: signals() }), ['<!--vz-sig-->', 'class="cc5 vs-c sp-card', 'class="cc5 vs-c'])));  /* 9 Dec user: signals sit below Customer lifecycle */

  /* 6 · Campaigns: which campaigns are working, on pace to their goal and return per ₹ spent */
  const camps = () => (P.vpCampAll ? P.vpCampAll() : []).filter((x) => x.c.status === 'Live' || x.c.status === 'Ended').map((x) => { const T = x.T; const live = x.c.status === 'Live';
    const steps = [['reached', T.r / Math.max(1, T.t)], ['opened', T.a / Math.max(1, T.r)], ['ordered', T.o / Math.max(1, T.a)]]; const weak = steps.slice().sort((a, b) => a[1] - b[1])[0];
    /* 8 Dec UX fix (user "all", B10): each line leads with the reason (the weakest step, or orders against the goal), not the table's figure */
    const WK = { reached: ' of the customers it targets were reached', opened: ' of the customers reached opened the offer', ordered: ' of the customers who opened the offer ordered' };
    const s0 = live ? Math.abs(T.pace - 1) + 0.01 : 0; const tone = live ? (T.pace >= 1 ? 'pos' : 'neg') : T.ret >= 2 ? 'pos' : 'neg'; const pre = `${esc(x.c.name)}: `;
    if (live && T.pace < 1) return { s: s0, k: pc(weak[1]), tone, pre, post: WK[weak[0]], why: `${pc(T.pace)} of pace to its goal, ${plural(T.left, 'day', 'days')} left`, href: '#/vpcampaign/' + encodeURIComponent(x.c.id) };
    if (live) return { s: s0, k: P.num(T.o), tone, pre, post: ' orders so far, ahead of its goal', why: `${pc(T.pace)} of pace with ${plural(T.left, 'day', 'days')} left`, href: '#/vpcampaign/' + encodeURIComponent(x.c.id) };
    return { s: s0, k: `₹${T.ret.toFixed(1)}`, tone, pre, post: ' extra sales per ₹1 spent', why: `Ended at ${pc(T.o / Math.max(1, T.goal))} of its goal`, href: '#/vpcampaign/' + encodeURIComponent(x.c.id) }; })
    .sort((a, b) => b.s - a.s).slice(0, 4);
  wrap('vpcampaigns', (h, R) => (tabOf(R) && !/^(campaigns|overview)$/.test(tabOf(R)) ? h : put(h, P.vpIns({ title: 'Campaign results', va: '#/vpcampaigns?tab=sales', items: camps() }), ['class="vp-ps vp-ttl'])));

  /* Week strip (8 Dec user, approved: "how I want the calendar in the beat plans to look when a day beat plan list is opened in both
     dashboards"): month with ‹ ›, Mon–Sat, the chosen day with a navy outline and tint, a dot on days with items. Same classes as the
     Command Centre "Your week" card. State per key in P.S.vtd; dayOf(key) gives the chosen day (today by default). */
  const MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const d0 = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  P.vtDayOf = (key) => { const v = (P.S.vtd || {})[key]; return v ? new Date(v) : d0(D.now); };
  P.vtOff = (key) => Math.round((P.vtDayOf(key) - d0(D.now)) / 864e5); // days from today: negative = past
  P.vtStrip = (key, count) => { const sel = P.vtDayOf(key); const T0 = d0(D.now); const wk0 = new Date(sel.getFullYear(), sel.getMonth(), sel.getDate() - ((sel.getDay() + 6) % 7));
    const days = [0, 1, 2, 3, 4, 5].map((i) => new Date(wk0.getFullYear(), wk0.getMonth(), wk0.getDate() + i)); const dk = (d) => d.toDateString();
    return `<div class="vt-wk vt-wk2"><div class="vt-mh"><b>${MONL[sel.getMonth()]} ${sel.getFullYear()}</b><span class="vt-nav"><button type="button" class="btn sm icon ghost" data-act="vtW" data-k="${key}" data-v="-7" aria-label="Previous week">${ic('left', 14)}</button><button type="button" class="btn sm icon ghost" data-act="vtW" data-k="${key}" data-v="7" aria-label="Next week">${ic('right', 14)}</button></span></div>
      <div class="vt-days" role="tablist" aria-label="Day">${days.map((d) => { const on = dk(d) === dk(sel); const n = count ? count(Math.round((d - T0) / 864e5)) : 0; return `<button type="button" role="tab" aria-selected="${on}" class="vt-d${on ? ' on' : ''}${dk(d) === dk(T0) ? ' tdy' : ''}" data-act="vtD" data-k="${key}" data-v="${d.getTime()}" title="${dk(d) === dk(T0) ? 'Today' : d < T0 ? 'Done' : 'Planned by the AI'}"><small>${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]}</small><span class="vt-dn">${d.getDate()}</span><span class="vt-dot${n ? '' : ' z'}"></span></button>`; }).join('')}</div></div>`; };
  P.A.vtD = (d) => { P.S.vtd = P.S.vtd || {}; P.S.vtd[d.k] = +d.v; };
  P.A.vtW = (d) => { P.S.vtd = P.S.vtd || {}; const b = P.vtDayOf(d.k); P.S.vtd[d.k] = new Date(b.getFullYear(), b.getMonth(), b.getDate() + +d.v).getTime(); };

  /* CM side of the week strip: another day's visits for a CM SE, from the SE's own customers (D.mechanics). Past = done or missed,
     ahead = the AI's rolling plan, Sunday = day off. Sample split, as on the VP side. */
  P.cmDayStops = (s, off) => { const dd = new Date(D.now.getFullYear(), D.now.getMonth(), D.now.getDate() + off); if (dd.getDay() === 0) return [];
    const hs = (x) => Math.abs([...String(x)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 0)); const mine = (D.mechanics || []).filter((m) => m.se === s.id).sort((a, b) => hs(a.id + 'd' + off) - hs(b.id + 'd' + off));
    const n = Math.min(mine.length, 8 + (hs(s.id + off) % 4)); const out = [];
    for (let i = 0; i < n; i++) { const m = mine[i]; const t = 600 + i * 50 + (hs(m.id + off) % 20); const lapsed = (m.lastOrderDays || 0) > 30;
      out.push({ t, who: m.name, obj: lapsed ? 'Win back' : m.life === 'new' || !m.orders90 ? 'First order' : 'Reorder', why: lapsed ? `No order in ${m.lastOrderDays} days` : !m.orders90 ? 'Signed up, no first order yet' : `Usually reorders every ${8 + (hs(m.id) % 10)} days`, prio: lapsed || (m.potVal || 0) > 40000 ? 'High' : 'Normal', status: off > 0 ? 'planned' : hs(m.id + 's' + off) % 6 ? 'done' : 'missed' }); }
    return out; };
  P.cmDayCard = (s, off) => { const st = P.cmDayStops(s, off); const ck = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    const cols = [{ k: 't', l: 'Time', v: (v) => v.t, r: (v) => ck(v.t) }, { k: 'who', l: 'Customer', v: (v) => v.who, r: (v) => `<b>${esc(v.who)}</b><small>${esc(v.obj)}</small>` }, { k: 'why', l: 'Why the AI planned it', v: (v) => v.why, r: (v) => esc(v.why) },
      { k: 'prio', l: 'Priority', v: (v) => (v.prio === 'High' ? 1 : 0), r: (v) => (v.prio === 'High' ? P.badge('Priority', 'warn', true) : P.badge('Normal', '', true)) },
      { k: 'st', l: 'Status', v: (v) => v.status, r: (v) => P.badge({ done: 'Done', missed: 'Missed', planned: 'Planned' }[v.status], { done: 'pos', missed: 'crit', planned: '' }[v.status], true) }];
    const tb = P.table({ id: 'cm-dayb', rows: st, cols, sort: { k: 't', d: 1 }, noCols: true, pageSize: 25, empty: 'Sunday is the day off: no beat planned.' });
    return `<section class="vp-ps vp-ttl vs-tc">${tb.replace('<div class="tbar">', `<div class="tbar"><span class="tt"><h3 class="vp-tth">${off < 0 ? 'Beat done' : 'Beat planned by the AI'}</h3></span>`)}</section>`; };
  P.cmStrip = (s) => (P.vtStrip ? `<section class="card bp-wkc">${P.vtStrip('cmbp-' + s.id, (o) => (new Date(D.now.getFullYear(), D.now.getMonth(), D.now.getDate() + o).getDay() === 0 ? 0 : 1))}</section>` : '');

  /* 7 · Beat plans: the Beat plan results list sits beside the Plan followed vs pace chart (mod-vpbeatx.js) */

  /* 5 · Products & Brands: lost demand, built inside the Products overview (P.vpProdLost) */
  P.vpLostIns = (skus) => P.vpIns({ title: 'Lost demand', va: '#/vpproducts?tab=pitch', items: (skus || []).filter((z) => z.lost > 0).sort((a, b) => b.lost - a.lost).slice(0, 4)
    .map((z) => ({ k: L(z.lost), tone: 'neg', pre: `${esc(z.x.name)}: `, post: ' lost to stock-outs', why: `Out of stock at ${plural(z.stores, 'dark store', 'dark stores')} for up to ${plural(z.days, 'day', 'days')}`, href: `#/vpproducts/${encodeURIComponent(z.id)}` })) });
})();
