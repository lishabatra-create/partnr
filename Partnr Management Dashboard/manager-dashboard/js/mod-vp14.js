/* VP Sales · Business module: AI insights with a reason on every page, and the infographics from the chart components (4 Dec 2026, user:
   "extensive work on the VP dashboard, starting with the complete business module ... suggestions / insights with proper reason").
   Layer on top of the existing Business pages: each page's render is wrapped; the strip and charts are added under the tabs (or at the top).
   Every insight says what is happening, WHY (the weakest driver against the India average) and offers the action (Ask the CM / open the cluster).
   Data: P.vpNat() (7 clusters, 339 SEs), P.vpBook() (22,192 customers). Read-only except the Ask CM nudge, which already exists (vpNudgeCm). */
(function () {
  'use strict';
  const P = window.P; if (!P || typeof document === 'undefined' || !P.vpNat || !P.routes) return;
  const esc = P.esc; const ic = (n, s) => P.ic(n).replace('<svg ', `<svg style="width:${s || 15}px;height:${s || 15}px" `);
  const N = () => P.vpNat(); const sum = (xs, f) => xs.reduce((a, x) => a + (f ? f(x) : x), 0); const pc = (v, d) => P.pct(v, d || 0);
  const K = (v) => P.inr(v, { k: 1 }); const L = (v) => P.inr(v);
  const strip = (html, acts) => `<section class="vp-ais"><span class="vp-aiic">${ic('sparkle', 15)}</span><div class="vp-aist">${html}</div>${acts ? `<div class="vp-aisa">${acts}</div>` : ''}</section>`;
  const ask = (cl, txt, label) => `<button type="button" class="btn sm" data-act="modal" data-n="vpNudgeCm" data-cl="${esc(cl)}" data-text="${esc(txt)}">${esc(label || 'Ask the CM')}</button>`;
  const open = (href, label) => `<a class="btn sm" href="${href}">${esc(label)}</a>`;
  const card = (title, sub, body, cls) => `<section class="cc5 vp-bcc ${cls || ''}"><div class="c5-h"><div><h3>${esc(title)}</h3>${sub ? `<p class="sub">${esc(sub)}</p>` : ''}</div></div>${body}</section>`;
  const row2 = (a, b) => `<div class="vp-bc-row">${a}${b}</div>`;

  /* ---- the reason: the driver where a cluster is furthest below the India average ---- */
  const indiaAvg = () => { const c = N().cl; const w = (f) => sum(c, (x) => f(x) * x.ses) / Math.max(1, sum(c, (x) => x.ses));
    return { checkIn: w((x) => x.checkIn || 0), visit: w((x) => x.visitComp || 0), ordPerSe: sum(c, (x) => x.orders) / Math.max(1, sum(c, (x) => x.ses)), newPerSe: sum(c, (x) => x.newc) / Math.max(1, sum(c, (x) => x.ses)), green: sum(c, (x) => (x.health || {}).green || 0) / Math.max(1, sum(c, (x) => x.ses)) }; };
  /* the reason is topic-specific: only drivers where the cluster is at least 5% worse than India count; otherwise a fact about its target load */
  const wavg = (f) => { const c = N().cl; return sum(c, (x) => f(x) * x.ses) / Math.max(1, sum(c, (x) => x.ses)); };
  const why = (cl, topic) => { const n = Math.max(1, cl.ses); const A = indiaAvg(); const rel = (v, a2) => (v - a2) / Math.max(0.0001, Math.abs(a2));
    const pitch = (x) => (x.pushes ? x.pushed / x.pushes : 0); const flagAct = (x) => (x.flagged ? x.acted / x.flagged : 0); const riskSh = (x) => (x.buyers ? x.atrisk / x.buyers : 0);
    const D = {
      sales: [[rel(cl.visitComp || 0, A.visit), `only ${pc(cl.visitComp || 0)} of planned visits are done, against ${pc(A.visit)} for India`], [rel(cl.checkIn || 0, A.checkIn), `only ${pc(cl.checkIn || 0)} of SEs checked in, against ${pc(A.checkIn)} for India`], [rel(cl.orders / n, A.ordPerSe), `each SE places ${(cl.orders / n).toFixed(1)} orders, against ${A.ordPerSe.toFixed(1)} for India`], [rel(cl.newc / n, A.newPerSe), `each SE wins ${(cl.newc / n).toFixed(1)} new customers, against ${A.newPerSe.toFixed(1)} for India`]],
      cust: [[-rel(riskSh(cl), wavg(riskSh)), `${pc(riskSh(cl))} of its buying customers are at risk, against ${pc(wavg(riskSh))} for India`], [rel(cl.visitComp || 0, A.visit), `only ${pc(cl.visitComp || 0)} of planned visits are done, against ${pc(A.visit)} for India`], [rel(cl.newc / n, A.newPerSe), `each SE wins ${(cl.newc / n).toFixed(1)} new customers, against ${A.newPerSe.toFixed(1)} for India`]],
      brand: [[rel(pitch(cl), wavg(pitch)), `SEs pitched Partnr products on ${pc(pitch(cl))} of pushes, against ${pc(wavg(pitch))} for India`], [rel(cl.pgr || 0, 0.05) * 0 + (cl.pgr || 0) / 0.1, `Partnr sales are ${(cl.pgr || 0) < 0 ? 'down' : 'up'} ${pc(Math.abs(cl.pgr || 0))} on the previous period`], [rel(cl.visitComp || 0, A.visit), `only ${pc(cl.visitComp || 0)} of planned visits are done, so fewer shops hear the pitch`]],
      team: [[rel(((cl.health || {}).green || 0) / n, A.green), `only ${pc(((cl.health || {}).green || 0) / n)} of SEs are on track, against ${pc(A.green)} for India`], [rel(flagAct(cl), wavg(flagAct)), `the CM acted on ${pc(flagAct(cl))} of SE flags, against ${pc(wavg(flagAct))} for India`], [rel(cl.beatCov || 0, wavg((x) => x.beatCov || 0)), `only ${pc(cl.beatCov || 0)} of beat plans are covered`]],
      idle: [[rel(cl.checkIn || 0, A.checkIn), `only ${pc(cl.checkIn || 0)} of SEs checked in, against ${pc(A.checkIn)} for India`], [rel(cl.visitComp || 0, A.visit), `only ${pc(cl.visitComp || 0)} of planned visits are done, against ${pc(A.visit)} for India`], [rel(cl.beatCov || 0, wavg((x) => x.beatCov || 0)), `only ${pc(cl.beatCov || 0)} of beat plans are covered`]],
    }[topic || 'sales'].filter((d) => d[0] <= -0.05).sort((x, y) => x[0] - y[0]);
    if (D.length) return D[0][1];
    if (topic === 'cust') { const B = P.vpBook(); const cnt = (id) => B.filter((m) => m.cl === id).length; const mine = cnt(cl.id) / n; const all = B.length / Math.max(1, sum(N().cl, (x) => x.ses)); return mine > all * 1.03 ? `each SE looks after ${P.num(Math.round(mine))} customers, against ${P.num(Math.round(all))} for India, so follow-ups are spread thin` : `its team works at the India average, so this is the natural churn of its customer base`; }
    if (topic === 'brand' || topic === 'team' || topic === 'idle') return `no single driver stands out against India; the biggest lever is the daily routine of its SEs`;
    const per = cl.month / n, avg = sum(N().cl, (x) => x.month) / Math.max(1, sum(N().cl, (x) => x.ses)); return per > avg * 1.05 ? `its drivers are in line with India, but each SE carries a target of ${K(per)} against ${K(avg)} for India` : `its drivers are in line with India, so the gap is in the size of the target, not in how the team works`; };

  /* ---------- Sales & Business Analytics: Territories / Customers / Brands / Opportunities ---------- */
  const terr = () => { const c = N().cl.slice().sort((a, b) => b.short - a.short); const w = c[0], b2 = c[1]; if (!w) return '';
    const behind = c.filter((x) => x.short > 0); const ranked = P.rankRows({ fmt: K, rows: behind.map((x, i) => ({ l: x.name, v: Math.max(0, x.short), c: i < 2 ? P.PAL.ramp[0] : P.PAL.ramp[3], share: x.short / Math.max(1, sum(behind, (y) => y.short)) })) });
    const stm = {}; N().cl.forEach((cx) => (cx.list || []).forEach((se) => { const k = cx.id + '|' + se.store; const o = (stm[k] = stm[k] || { n: se.store, cl: cx, g: 0, t: 0 }); o.g += se.gmv || 0; o.t += se.tgt || 0; }));
    const stB = Object.values(stm).map((o) => Object.assign(o, { gap: o.t - o.g })).filter((o) => o.gap > 0).sort((x, y) => y.gap - x.gap).slice(0, 6);
    const stRank = stB.length ? P.rankRows({ fmt: K, rows: stB.map((o, i) => ({ l: `${o.n} · ${o.cl.name}`, v: o.gap, c: i < 2 ? P.PAL.ramp[0] : P.PAL.ramp[3], share: o.gap / Math.max(1, sum(stB, (y) => y.gap)) })) }) : '<p class="sub">Every dark store is on pace.</p>';
    const mapC = P.vpIndiaCard ? P.vpIndiaCard(N().cl, N().V.T, { map: 1, title: 'Pace by cluster', sub: 'Darker means closer to target; click a state to open its cluster' }) : '';
    const bars = P.vbars({ h: 200, fmt: (v) => pc(v), label: 'Forecast against target by cluster', items: c.slice().sort((x, y) => x.projPct - y.projPct).map((x) => ({ l: x.name.replace(' & Kerala', ''), tl: x.name + ' · ' + x.cm, v: x.projPct, on: x === w })), vl: 'Forecast of target' });
    return strip(`<b>${esc(w.name)}</b> will close <b>${K(w.short)}</b> short of target${b2 ? `, and <b>${esc(b2.name)}</b> <b>${K(b2.short)}</b>` : ''}, mostly because ${why(w, 'sales')}.`, ask(w.id, `${w.name} is forecast ${K(w.short)} short of target. Mostly because ${why(w, 'sales')}. What is the plan to close the gap this week?`, 'Ask ' + w.cm.split(' ')[0]) + open('#/vpcm/' + w.id, 'Open ' + w.name))
      + row2(mapC, card('Forecast against target', 'Share of the month target each cluster will reach at today’s rate', bars)) + row2(card('Where the shortfall sits', 'Clusters forecast to miss target, shortfall in rupees', ranked), card('Dark stores furthest behind', 'Sales behind the pace each store should be at today', stRank)); };
  const cust = () => { const B = P.vpBook(); const cl = N().cl; const by = {}; B.forEach((m) => { const k = m.cl; (by[k] = by[k] || { n: 0, risk: 0, lapsed: 0, act: 0 }); const o = by[k]; o.n++; if (m.life === 'atrisk') o.risk++; else if (m.life === 'inactive') o.lapsed++; else o.act++; });
    const rows = cl.map((c) => { const o = by[c.id] || { n: 1, risk: 0, lapsed: 0 }; return { c, share: (o.risk + o.lapsed) / Math.max(1, o.n), n: o.risk + o.lapsed }; }).sort((a, b) => b.share - a.share); const w = rows[0]; if (!w) return '';
    const total = {}; B.forEach((m) => { total[m.life] = (total[m.life] || 0) + 1; });
    const parts = [['active', 'Active'], ['new', 'New'], ['reactivated', 'Reactivated'], ['atrisk', 'At risk'], ['inactive', 'Lapsed'], ['firstpending', 'First order pending'], ['neverordered', 'Never ordered']].map(([k, l]) => ({ l, v: total[k] || 0 })).filter((p) => p.v > 0);
    const share = P.shareBar({ key: true, label: 'Customers by lifecycle', parts });
    const ranked = P.rankRows({ fmt: (v) => pc(v), rows: rows.map((r, i) => ({ l: r.c.name, v: r.share, c: i === 0 ? P.PAL.ramp[0] : P.PAL.ramp[3] })) });
    return strip(`<b>${esc(w.c.name)}</b> has the most customers slipping: <b>${pc(w.share)}</b> are at risk or lapsed (<b>${P.num(w.n)}</b>), mostly because ${why(w.c, 'cust')}.`, ask(w.c.id, `${P.num(w.n)} customers in ${w.c.name} are at risk or lapsed. Mostly because ${why(w.c, 'cust')}. Which SEs will win them back this week?`, 'Ask ' + w.c.cm.split(' ')[0]) + open('#/vpcustomers', 'Open customers'))
      + row2(card('Customers by lifecycle', 'All India, every customer', share), card('Share slipping by cluster', 'At risk or lapsed, as a share of the cluster’s customers', ranked)); };
  const brands = () => { const c = N().cl.map((x) => ({ x, s: x.gmv ? x.partnr / x.gmv : 0 })).sort((a, b) => a.s - b.s); const w = c[0], best = c[c.length - 1]; if (!w) return '';
    const avg = sum(N().cl, (x) => x.partnr) / Math.max(1, sum(N().cl, (x) => x.gmv));
    const ranked = P.rankRows({ fmt: (v) => pc(v, 1), rows: c.slice().reverse().map((r, i) => ({ l: r.x.name, v: r.s, c: r === w ? P.PAL.ramp[0] : P.PAL.ramp[3], chg: r.x.pgr })) });
    const sb = P.shareBar({ key: true, label: 'India GMV by brand', parts: [{ l: 'Partnr', v: sum(N().cl, (x) => x.partnr), c: P.PAL.ramp[0] }, { l: 'Other brands', v: sum(N().cl, (x) => x.gmv - x.partnr), c: P.PAL.ramp[3] }] });
    return strip(`Partnr is <b>${pc(avg, 1)}</b> of India GMV. <b>${esc(w.x.name)}</b> is lowest at <b>${pc(w.s, 1)}</b>${best && best !== w ? `, against <b>${pc(best.s, 1)}</b> in ${esc(best.x.name)}` : ''}, mostly because ${why(w.x, 'brand')}.`, ask(w.x.id, `Partnr is only ${pc(w.s, 1)} of GMV in ${w.x.name}, against ${pc(avg, 1)} for India. Mostly because ${why(w.x, 'brand')}. Which Partnr products will you push this week?`, 'Ask ' + w.x.cm.split(' ')[0]) + open('#/vpproducts?tab=brands', 'See categories'))
      + row2(card('Partnr share of GMV', 'All India', sb), card('Partnr share by cluster', 'Partnr GMV as a share of the cluster’s GMV; arrow = change on the previous period', ranked)); };
  const opps = () => { const c = N().cl.slice().sort((a, b) => b.risk - a.risk); const w = c[0]; if (!w) return '';
    const ranked = P.rankRows({ fmt: K, rows: c.map((x, i) => ({ l: x.name, v: x.risk, c: i === 0 ? P.PAL.ramp[0] : P.PAL.ramp[3], share: x.risk / Math.max(1, sum(c, (y) => y.risk)) })) });
    const bars = P.vbars({ h: 200, fmt: (v) => P.num(Math.round(v)), label: 'Customers at risk by cluster', items: c.slice().sort((a, b) => b.atrisk - a.atrisk).map((x, i) => ({ l: x.name.replace(' & Kerala', ''), tl: x.name, v: x.atrisk, on: i === 0 })), vl: 'At-risk customers' });
    return strip(`<b>${K(sum(c, (x) => x.risk))}</b> of revenue is at risk. <b>${esc(w.name)}</b> holds <b>${K(w.risk)}</b> (<b>${P.num(w.atrisk)}</b> customers), mostly because ${why(w, 'cust')}.`, ask(w.id, `${w.name} has ${K(w.risk)} of revenue at risk across ${P.num(w.atrisk)} customers. Mostly because ${why(w, 'cust')}. Which accounts come first?`, 'Ask ' + w.cm.split(' ')[0]) + open('#/vpcm/' + w.id, 'Open ' + w.name))
      + row2(card('Revenue at risk by cluster', 'Monthly GMV of customers at risk of lapsing', ranked), card('Customers at risk', 'Count by cluster', bars)); };

  /* ---------- CM & Team Performance: how each CM's SEs are doing ---------- */
  const team = () => { const c = N().cl.slice().sort((a, b) => ((b.health || {}).green || 0) / b.ses - ((a.health || {}).green || 0) / a.ses);
    const bars = P.vbars({ h: 220, fmt: (v) => P.num(Math.round(v)), label: 'SE health by CM', series: [{ l: 'On track', c: P.PAL.ramp[0] }, { l: 'Watch', c: P.PAL.ramp[2] }, { l: 'At risk', c: P.PAL.ramp[4] }, { l: 'New', c: P.PAL.other }],
      items: c.map((x) => ({ l: x.cm.split(' ')[0], tl: x.cm + ' · ' + x.name, parts: [(x.health || {}).green || 0, (x.health || {}).yellow || 0, (x.health || {}).red || 0, (x.health || {}).new || 0] })) });
    const worst = c[c.length - 1]; const wShare = ((worst.health || {}).red || 0) / Math.max(1, worst.ses);
    const rows = P.rankRows({ fmt: (v) => pc(v), rows: c.slice().sort((a, b) => b.acted - a.acted).map((x, i) => ({ l: x.cm, v: x.flagged ? x.acted / x.flagged : 0, c: P.PAL.ramp[i < 2 ? 0 : 3] })) });
    return strip(`<b>${esc(worst.cm)}</b> has the weakest team: <b>${pc(wShare)}</b> of SEs are at risk, mostly because ${why(worst, 'team')}.`, ask(worst.id, `${pc(wShare)} of your SEs are at risk. Mostly because ${why(worst, 'team')}. What is your coaching plan this week?`, 'Ask ' + worst.cm.split(' ')[0]) + open('#/vpteam?tab=health', 'See SE health'))
      + row2(card('SE health by CM', 'Number of SEs in each health band', bars), card('Flags the CM acted on', 'Share of the CM’s SE flags with an action taken', rows)); };

  /* ---------- SEs directory ---------- */
  const seDir = () => { const ses = N().ses; const cl = N().cl; const by = cl.map((c) => ({ c, idle: ses.filter((s) => s.cl === c.id && s.idle).length, duty: ses.filter((s) => s.cl === c.id && s.duty === 'on').length })).sort((a, b) => b.idle - a.idle); const w = by[0]; if (!w) return '';
    const bands = ['healthy', 'watch', 'risk', 'new'].map((b, i) => ({ l: ['Healthy', 'Watch', 'At risk', 'New'][i], v: ses.filter((s) => s.band === b).length })).filter((x) => x.v > 0);
    const donut = P.donut({ parts: bands.map((b, i) => ({ l: b.l, v: b.v, c: P.palAt(i === 3 ? 5 : i * 2) })), center: P.num(ses.length), sub: 'SEs', label: 'SEs by health band', fmt: (v) => P.num(v) });
    const key = P.chartKey(bands.map((b, i) => ({ l: b.l, c: P.palAt(i === 3 ? 5 : i * 2) })));
    const bars = P.vbars({ h: 200, fmt: (v) => P.num(Math.round(v)), label: 'SEs idle 2 h or more by cluster', items: by.map((x, i) => ({ l: x.c.name.replace(' & Kerala', ''), tl: x.c.name, v: x.idle, on: i === 0 })), vl: 'Idle SEs' });
    return strip(`<b>${P.num(sum(by, (x) => x.idle))}</b> SEs on duty have no activity for 2 hours or more. <b>${esc(w.c.name)}</b> has the most (<b>${w.idle}</b>), mostly because ${why(w.c, 'idle')}.`, ask(w.c.id, `${w.idle} SEs in ${w.c.name} are on duty with no activity for 2 hours or more. Mostly because ${why(w.c, 'idle')}. Please check on them.`, 'Ask ' + w.c.cm.split(' ')[0]) + open('#/sedir?st=idle', 'See the idle SEs'))
      + row2(card('SEs by health band', 'All India', `<div class="vp-bc-dn">${donut}${key}</div>`), card('SEs idle 2 hours or more', 'On duty, no activity, by cluster', bars)); };

  /* ---------- Customers (the all-India book) ---------- */
  const custBook = () => { const B = P.vpBook(); const cl = N().cl; const kam = B.filter((m) => m.kam).length; const noOrder = B.filter((m) => m.life === 'neverordered' || m.life === 'firstpending').length; const by = cl.map((c) => ({ c, n: B.filter((m) => m.cl === c.id && (m.life === 'neverordered' || m.life === 'firstpending')).length })).sort((a, b) => b.n - a.n); const w = by[0]; if (!w) return '';
    const bars = P.vbars({ h: 200, fmt: (v) => P.num(Math.round(v)), label: 'Customers who never ordered by cluster', items: by.map((x, i) => ({ l: x.c.name.replace(' & Kerala', ''), tl: x.c.name, v: x.n, on: i === 0 })), vl: 'No order yet' });
    return strip(`<b>${P.num(noOrder)}</b> customers have not placed a first order. <b>${esc(w.c.name)}</b> has the most (<b>${P.num(w.n)}</b>), mostly because ${why(w.c, 'cust')}. <b>${P.num(kam)}</b> key accounts are kept out of the CM and SE figures.`, ask(w.c.id, `${P.num(w.n)} customers in ${w.c.name} have not placed a first order. Mostly because ${why(w.c, 'cust')}. Which SEs will take them this week?`, 'Ask ' + w.c.cm.split(' ')[0]) + open('#/reassign', 'Reassign customers'))
      + card('Customers with no first order', 'Never ordered or first order pending, by cluster', bars); };

  /* ---------- Orders ---------- */
  const orders = () => { const cl = N().cl; const rows = cl.map((c) => ({ c, v: c.orders / Math.max(1, c.ses) })).sort((a, b) => a.v - b.v); const w = rows[0]; if (!w) return '';
    const avg = sum(cl, (x) => x.orders) / Math.max(1, sum(cl, (x) => x.ses));
    const bars = P.vbars({ h: 200, fmt: (v) => v.toFixed(1), label: 'Orders per SE by cluster', items: rows.slice().reverse().map((r, i) => ({ l: r.c.name.replace(' & Kerala', ''), tl: r.c.name + ' · ' + r.c.cm, v: r.v, on: r === w })), vl: 'Orders per SE' });
    return strip(`Order flow is lowest in <b>${esc(w.c.name)}</b>: <b>${w.v.toFixed(1)}</b> orders per SE against <b>${avg.toFixed(1)}</b> for India, mostly because ${why(w.c)}.`, ask(w.c.id, `Orders per SE in ${w.c.name} are ${w.v.toFixed(1)}, against ${avg.toFixed(1)} for India. Mostly because ${why(w.c)}. What is blocking orders?`, 'Ask ' + w.c.cm.split(' ')[0]) + open('#/vporders', 'See order health'))
      + card('Orders per SE', 'Orders in the period divided by the cluster’s SEs', bars); };

  /* ---------- wrap the routes: add the layer under the tabs (or at the top) ---------- */
  /* 4 Dec user: the KPI row is the first section. The layer (AI strip, charts) goes straight after the KPI row; with no KPI row it goes under the tabs, as before. */
  const put = (html, layer) => { if (!layer) return html; const t = document.createElement('template'); t.innerHTML = html; const kp = t.content.querySelector('.c5-kpi');
    if (kp) { let row = kp; while (row.parentElement && [...row.parentElement.children].every((c) => c.matches('.c5-kpi'))) row = row.parentElement; if (row.parentElement && row.parentElement.matches('.vp-pulse')) row = row.parentElement; row.insertAdjacentHTML('afterend', layer); return t.innerHTML; }
    const m = html.search(/<\/nav>/); if (m > -1 && /class="tabs|pseg|vp-tabs/.test(html.slice(0, m))) return html.slice(0, m + 6) + layer + html.slice(m + 6); return layer + html; };
  const wrap = (name, pick) => { const rt = P.routes[name]; if (!rt || rt.__b14) return; rt.__b14 = 1; const orig = rt.render; rt.render = function (R) { const html = orig.apply(this, arguments); let layer = ''; try { layer = pick(R) || ''; } catch (e) { console.error('vp14', name, e); } return put(html, layer); }; };
  const init = () => {
    wrap('vpanalytics', (R) => ((R.q || {}).tab === 'opps' ? opps() : '')); // 4 Dec: Overview, Territories, Products and Campaigns carry their own AI strips (mod-vp17.js)
    wrap('vpteam', (R) => ((R.q || {}).tab ? '' : team()));
    wrap('sedir', () => seDir()); wrap('vpcustomers', () => custBook()); /* 9 Dec Orders review O5: Orders per SE (field output) left the Orders page; its AI linked to the page itself */
  };
  init();
  P.vpB = { put, why, strip, terr, cust, brands, opps, team, seDir, custBook, orders };
  const css = `.vp-bc-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:16px}@media(max-width:1100px){.vp-bc-row{grid-template-columns:1fr}}
  .vp-bcc{margin-top:16px}.vp-bc-row .vp-bcc{margin-top:0}.vp-bc-dn{display:flex;align-items:center;gap:28px;flex-wrap:wrap}.vp-bc-dn .dsc-key{flex-direction:column;align-items:flex-start}
  .vp-bcc .c5-h{justify-content:flex-start!important;text-align:left!important;margin-bottom:16px}.vp-bcc .c5-h h3{margin:0;text-align:left}.vp-bcc .c5-h .sub{margin:4px 0 0;font:400 12.5px Inter,sans-serif;color:#6b7385;text-align:left}
  .vp-ais + .vp-bc-row, .vp-ais + .vp-bcc{margin-top:16px}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();
