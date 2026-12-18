/* VP Command Centre · CC-02 AI insight drawer + CC-03 risk / opportunity detail (24 Nov 2026).
   Every figure comes from P.vpData() (the same rows the Command Centre shows), so drawer, detail page and
   page never disagree. Actions reuse the existing records: corrective actions (S.acts), explanation
   requests (S.reqs), escalations (S.esc) and the campaign wizard. Status and history per insight live in S.ins. */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc; if (!P || !P.vpH || !P.VPS) return;
  const H = P.vpH, S = H.S, sum = H.sum;
  const ic = (n, s) => P.ic(n).replace('<svg ', `<svg style="width:${s || 16}px;height:${s || 16}px" `);
  const inr = P.inr, pct = P.pct;
  const mon = () => D.now.toLocaleString('en-GB', { month: 'long' });
  const stamp = () => 'Today ' + (P.clock ? P.clock() : '');
  const SRC = 'North Cluster 1 is live CM data; the other six clusters are prototype sample data.';
  const scopeOf = (rows) => (rows.length === 7 ? 'All India' : rows.length === 1 ? rows[0].name : `${rows.length} clusters`);
  const rk = (rows, f) => rows.slice().sort((a, b) => f(a) - f(b));
  const cmLink = (r) => `<a class="vp-inl" href="#/vpcm/${r.id}">${esc(r.cm)}</a>`;
  const terLink = (r) => `<a class="vp-inl" href="#/vpanalytics?tab=territory&cl=${r.id}">${esc(r.name)}</a>`;

  /* ================= CC-02 · insights behind KPI and briefing cards ================= */
  function insight(k) {
    const V = P.vpData(); const { rows, T } = V; const el = V.el, md = V.md; const scope = scopeOf(rows); const per = T.per.label;
    const behind = rk(rows.filter((r) => !P.vpOnPace(r.pace)), (r) => r.pace); const worst = behind[0];
    const top = rk(rows, (r) => -r.pg)[0], fall = rk(rows, (r) => (r.pgr == null ? 0 : r.pgr))[0], grow = rk(rows, (r) => -(r.pgr || 0))[0];
    const lowP = rk(rows, (r) => r.pace)[0], hiP = rk(rows, (r) => -r.pace)[0], topRisk = rk(rows, (r) => -r.risk)[0];
    const hr = rk(rows, (r) => -(r.health.red / Math.max(1, r.ses)))[0], lo = rk(rows, (r) => r.partnr / Math.max(1, r.gmv))[0], hiS = rk(rows, (r) => -(r.partnr / Math.max(1, r.gmv)))[0];
    const needDay = T.short / Math.max(1, md - el); const grw = T.pg - T.pp; const cmpL = String(T.per.cmpL || '').replace(/^vs /, '');
    const chg = (v) => `${v >= 0 ? '+' : '−'}${(Math.abs(v) * 100).toFixed(1)}%`;
    const I = {
      gmv: { h: `${scope} has sold ${inr(T.pg)}, ${chg(T.pgr || 0)} on ${cmpL}.`, src: ['Revenue & forecasting', '#/vpanalytics'],
        m: [['GMV', inr(T.pg)], ['Same point last period', inr(T.pp)], ['From Partnr brands', inr(T.ppt)], ['Largest cluster', `${top.name} · ${inr(top.pg)}`]],
        ev: [`${top.name} contributes ${pct(top.pg / Math.max(1, T.pg))} of the total.`, rows.length > 1 ? `${fall.name} changed the least (${chg(fall.pgr || 0)}); ${grow.name} grew the most (${chg(grow.pgr || 0)}).` : ''],
        conf: ['High', 'Sums of recorded order value; no modelling involved.'], r: rows.length > 1 ? fall : top },
      ach: { h: `${pct(T.ach)} of the ${mon()} target is done, against ${pct(T.expShare)} expected by today.`, src: ['Revenue & forecasting', '#/vpanalytics'],
        m: [['Achieved', inr(T.gmv)], ['Expected by today', inr(T.exp)], [T.gmv >= T.exp ? 'Ahead by' : 'Behind by', inr(Math.abs(T.gmv - T.exp))], ['Clusters behind pace', `${behind.length} of ${rows.length}`]],
        ev: [`${lowP.name} is lowest at ${pct(lowP.pace)} of pace.`, rows.length > 1 ? `${hiP.name} is highest at ${pct(hiP.pace)} of pace.` : ''],
        conf: ['Medium', '“Expected by today” assumes sales spread evenly across the month.'], r: lowP },
      proj: { h: `At the current run rate, ${scope} closes ${mon()} at ${inr(T.proj)}, ${pct(T.projPct)} of target.`, src: ['Revenue & forecasting', '#/vpanalytics'],
        m: [['Projection', inr(T.proj)], ['Month target', inr(T.month)], ['Run rate a day', inr(T.proj / Math.max(1, md))], ['Extra needed a day', T.short ? inr(needDay) : 'None']],
        ev: behind.slice(0, 3).map((r) => `${r.name} is projected ${inr(r.short)} short (${pct(r.projPct)} of target).`),
        conf: ['Medium', 'Straight-line projection from month-to-date sales; month-end order bursts are not modelled.'], r: worst || lowP },
      short: { h: `${scope} is projected ${inr(T.short)} short of the ${mon()} target.`, src: ['Territory performance', '#/vpanalytics?tab=territory'],
        m: [['Projected shortfall', inr(T.short)], ['Clusters behind pace', `${behind.length} of ${rows.length}`], ['Largest gap', worst ? `${worst.name} · ${inr(worst.short)}` : 'None'], ['Extra needed a day', inr(needDay)]],
        ev: behind.map((r) => `${r.name}: ${pct(r.pace)} of pace, ${inr(r.short)} short.`),
        conf: ['Medium', 'Uses the same straight-line projection as the November projection card.'], r: worst || lowP },
      growth: { h: `GMV is ${grw >= 0 ? 'up' : 'down'} ${inr(Math.abs(grw))} (${chg(T.pgr || 0)}) on ${cmpL}.`, src: ['Territory performance', '#/vpanalytics?tab=territory'],
        m: [['Change', `${grw >= 0 ? '+' : '−'}${inr(Math.abs(grw))}`], ['Clusters growing', `${rows.filter((r) => (r.pgr || 0) > 0).length} of ${rows.length}`], ['Grew most', `${grow.name} · ${chg(grow.pgr || 0)}`], ['Grew least', `${fall.name} · ${chg(fall.pgr || 0)}`]],
        ev: rows.filter((r) => (r.pgr || 0) < 0).map((r) => `${r.name} is down ${pct(Math.abs(r.pgr))}.`),
        conf: ['High', 'Compares recorded sales for the same days. Last period’s added growth on the card is sample data.'], r: fall },
      risk: { h: `${inr(T.risk)} a month comes from ${P.num(T.atrisk)} customers who have stopped ordering.`, src: ['Customer intelligence', '#/vpcustomers?tab=lifecycle'],
        m: [['Revenue at risk', inr(T.risk)], ['Customers', P.num(T.atrisk)], ['Most in', `${topRisk.name} · ${inr(topRisk.risk)}`], ['Share of month target', pct(T.risk / Math.max(1, T.month))]],
        ev: rk(rows, (r) => -r.risk).slice(0, 3).map((r) => `${r.name}: ${P.num(r.atrisk)} customers, ${inr(r.risk)} a month.`),
        conf: ['Low', 'Lifecycle definitions are not final (decision D-05); “stopped ordering” uses the CM data’s at-risk flag.'], r: topRisk },
      best: { h: rows.length === 1 ? `${hiP.name} is at ${pct(hiP.pace)} of pace.` : `${hiP.name} is at ${pct(hiP.pace)} of pace, the best of ${rows.length} clusters.`, src: ['CM profile', `#/vpcm/${hiP.id}`],
        m: [['Pace', pct(hiP.pace)], ['Growth', chg(hiP.growth || 0)], ['New customers', P.num(hiP.newc)], ['GMV', inr(hiP.gmv)]],
        ev: [`${P.num(hiP.newc)} new customers this month across ${hiP.ses} SEs.`, `${hiP.health.green} of ${hiP.ses - hiP.health.new} SEs are healthy.`],
        conf: ['Medium', 'Shows what goes with high pace, not what caused it.'], r: hiP },
      health: { h: `${T.health.red} of ${T.ses} SEs are at risk on health; ${hr.name} has the highest share.`, src: ['National SE health', '#/vpteam?tab=health'],
        m: [['At risk', P.num(T.health.red)], ['Watch', P.num(T.health.yellow)], ['Healthy', P.num(T.health.green)], [`${hr.name} at risk`, pct(hr.health.red / Math.max(1, hr.ses))]],
        ev: rk(rows, (r) => -(r.health.red / Math.max(1, r.ses))).slice(0, 3).map((r) => `${r.name}: ${r.health.red} of ${r.ses} SEs at risk.`),
        conf: ['Medium', 'SE health uses the 13 documented parameters; band thresholds may change (SG-07).'], r: hr },
      partnr: { h: `Partnr brands make ${pct(T.partnr / Math.max(1, T.gmv))} of sales; ${lo.name} is lowest at ${pct(lo.partnr / Math.max(1, lo.gmv))}.`, src: ['Products & brands', '#/vpproducts?tab=brands'],
        m: [['Partnr GMV', inr(T.partnr)], ['Share of sales', pct(T.partnr / Math.max(1, T.gmv))], ['Lowest', `${lo.name} · ${pct(lo.partnr / Math.max(1, lo.gmv))}`], ['Highest', `${hiS.name} · ${pct(hiS.partnr / Math.max(1, hiS.gmv))}`]],
        ev: [`The gap between highest and lowest cluster is ${pct(hiS.partnr / Math.max(1, hiS.gmv) - lo.partnr / Math.max(1, lo.gmv))} of sales.`],
        conf: ['Low', 'Partnr share for the six sample clusters is prototype data.'], r: lo },
    };
    const x = I[k] || I.gmv; x.ev = x.ev.filter(Boolean); x.scope = scope; x.per = per; x.k = k; return x;
  }
  const confTone = { High: 'ok', Medium: 'high', Low: 'crit' };
  const evidence = (ev, conf) => `<div class="vp-evb">${ev.length ? `<ul class="vp-evl">${ev.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>` : '<p class="vp-mu">No supporting rows for this selection.</p>'}
    <div class="vp-evc"><span class="tmx-pri ${confTone[conf[0]]}">${conf[0]} confidence</span><span>${esc(conf[1])}</span></div>
    <div class="vp-evf">${ic('clock', 13)}<span>Data as of ${esc(D.nowL)} · ${esc(SRC)}</span></div></div>`;

  // Explanation history: requests already sent to the linked CM (live records), plus one earlier sample reply for the prototype
  const XS = { gmv: 'Two large garage accounts paused orders after Diwali; both are back on beat plans this week.', ach: 'Pace dipped in week 2 while two stores were shut; SEs re-routed to nearby beats.', proj: 'Month-end bursts usually add 4–6% in the last five days; we expect to close nearer target.', short: 'Shortfall is mostly in two stores; recovery plan shared with the team on Monday.', growth: 'Growth slowed because of stock-outs on brake pads; replenishment confirmed.', risk: 'Most of these customers are seasonal; we have started win-back calls for the top 40.', best: 'First-order offer plus same-day delivery for new garages has driven most of the gain.', health: 'Three new joiners are still ramping; coaching plan in place for the rest.', partnr: 'Competing oil brand is running a margin scheme; we have asked for a counter-offer.' };
  const xhist = (x, r) => { const live = r ? (S.reqs || []).filter((q) => q.cl === r.id) : [];
    const rows = live.map((q) => `<div class="vp-xh"><span class="vp-mu">${esc(q.at || 'Today')} · to ${esc(r.cm)} · ${esc(q.status)}</span><b>${esc(q.t)}</b>${q.reply ? `<p>${esc(q.reply)}</p>` : ''}</div>`)
      .concat(r ? [`<div class="vp-xh"><span class="vp-mu">17 Nov · ${esc(r.cm)} replied · prototype sample</span><b>Weekly review: ${esc(r.name)}</b><p>${esc(XS[x.k] || XS.gmv)}</p></div>`] : []);
    return rows.length ? `<div class="vp-xhl">${rows.join('')}</div>` : '<p class="vp-mu vp-nil">No explanations requested on this yet.</p>'; };
  P.A.vpEvidence = (d) => { P.S.pop = null; P.S.drawer = { n: 'vpEvD', k: d.k || 'gmv' }; };
  /* Drawer opened from each Executive briefing CTA. Built like the CM dashboard's recommendation drawer (Home):
     AI "why" strip · mini KPIs · suggested next step · the clusters involved as a list with row actions · evidence note ·
     explanation history · footer with the source link on the left and one primary action on the right. */
  function plan(k, x) { const { rows, T } = P.vpData(); const behind = rk(rows.filter((r) => !P.vpOnPace(r.pace)), (r) => r.pace); const worst = behind[0] || rk(rows, (r) => r.pace)[0];
    const share = (r) => r.partnr / Math.max(1, r.gmv); const red = (r) => r.health.red / Math.max(1, r.ses); const rate = (r) => r.newc / Math.max(1, r.ses);
    const ask = (r, t) => `data-act="vpExplain" data-cl="${r.id}" data-t="${esc(t)}"`;
    const P1 = {
      proj: { sug: behind.length ? `Close the ${inr(T.short)} gap before month end: ask the ${behind.length} ${behind.length === 1 ? 'CM' : 'CMs'} behind pace for a recovery plan with a weekly number.` : 'Every cluster is on pace. Keep the weekly review rhythm.',
        head: 'Clusters behind pace', list: (behind.length ? behind : rk(rows, (r) => r.pace).slice(0, 3)).map((r) => [r, `${pct(r.projPct)} projected · ${inr(r.short)} short`, ask(r, `Recovery plan to close ${inr(r.short)} by month end`)]),
        primary: worst ? ['Request recovery plans', ask(worst, `Recovery plan to close ${inr(worst.short)} by month end`)] : null },
      short: { sug: worst ? `${worst.name} is furthest back. Ask ${worst.cm} what is causing the ${inr(worst.short)} gap and the plan to close it; follow up in the weekly review.` : 'No cluster is behind pace.',
        head: 'Where the shortfall sits', list: behind.map((r) => [r, `${pct(r.pace)} of pace · ${inr(r.short)} short`, ask(r, `Why ${r.name} is at ${pct(r.pace)} of pace, and the plan to recover`)]),
        primary: worst ? ['Request explanation', ask(worst, `Why ${worst.name} is at ${pct(worst.pace)} of pace, and the plan to recover`)] : null },
      best: { sug: `Ask ${x.r.cm} to write up what is working in ${x.r.name} and run it as a campaign in the clusters behind pace.`,
        head: 'Where the playbook could help', list: behind.map((r) => [r, `${rate(r).toFixed(1)} new customers per SE vs ${rate(x.r).toFixed(1)} in ${x.r.name}`, ask(r, `Plan to adopt the ${x.r.name} first-order playbook`)]),
        primary: ['Create campaign', 'data-act="vpCampNew"'], second: ['Ask for the playbook', ask(x.r, 'Share your first-order playbook with the other CMs')] },
      health: { sug: `Ask ${x.r.cm} for a two-week coaching plan for the ${x.r.health.red} SEs at risk, and track whether visits and orders recover.`,
        head: 'SEs at risk by cluster', list: rk(rows, (r) => -red(r)).slice(0, 4).map((r) => [r, `${r.health.red} of ${r.ses} SEs at risk (${pct(red(r))})`, `data-act="vpAct" data-cl="${r.id}" data-m=""`, 'Assign']),
        primary: ['Assign action plan', `data-act="vpAct" data-cl="${x.r.id}" data-m=""`] },
      partnr: { sug: `Run a Partnr switch campaign in the two lowest clusters and ask their CMs to target the top garages first.`,
        head: 'Partnr share by cluster', list: rk(rows, share).slice(0, 4).map((r) => [r, `${pct(share(r))} of sales · ${inr(r.partnr)} Partnr GMV`, ask(r, `Plan to lift Partnr share in ${r.name}`)]),
        primary: ['Create campaign', 'data-act="vpCampNew"'] },
    };
    return P1[k] || { sug: '', head: '', list: [], primary: null }; }
  P.A.vpEvidence = (d) => { P.S.pop = null; P.S.drawer = { n: 'vpEvD', k: d.k || 'proj' }; };
  P.drawers.vpEvD = (d) => { const x = insight(d.k); const pl = plan(d.k, x);
    const kp = `<div class="mini-kpis vp-mkp">${x.m.map(([l, v]) => { const i = String(v).lastIndexOf(' · '); const vv = i > 0 ? String(v).slice(i + 3) : v; const ll = i > 0 ? `${l} · ${String(v).slice(0, i)}` : l; return `<div class="mk"><div class="mv">${esc(vv)}</div><div class="ml">${esc(ll)}</div></div>`; }).join('')}</div>`;
    const rows = pl.list.map(([r, sub, a, lab]) => `<div class="li">${H.cmAv(r.cm)}<div class="lm"><div class="lt"><b>${esc(r.name)}</b></div><div class="ls">${esc(r.cm)} · ${esc(sub)}</div></div><button type="button" class="btn xs" ${a}>${lab || 'Ask'}</button><button type="button" class="btn xs ghost" data-act="go" data-href="#/vpcm/${r.id}">Profile</button></div>`).join('');
    return { title: esc(x.h.replace(/\.$/, '')), sub: `${esc(x.per)} · ${esc(x.scope)}`, wide: true,
      body: `<div class="hm-dw-ai">${ic('sparkle', 14)}<span><b>Suggested next step.</b> ${esc(pl.sug)}</span></div>
        ${kp}
        ${rows ? `<div class="hm-dw-h vp-dwh">${esc(pl.head)} <span>${pl.list.length}</span></div><div class="list vp-dwl">${rows}</div>` : ''}
        <div class="hm-dw-h vp-dwh">Evidence</div>${evidence(x.ev, x.conf)}
        <div class="hm-dw-h vp-dwh">Explanation history</div>${xhist(x, x.r)}`,
      foot: `<button type="button" class="btn" data-act="go" data-href="${x.src[1]}">Open ${esc(x.src[0])}</button>${pl.second ? `<button type="button" class="btn" ${pl.second[1]}>${esc(pl.second[0])}</button>` : ''}<span class="sp"></span>${pl.primary ? `<button type="button" class="btn primary" ${pl.primary[1]}>${esc(pl.primary[0])}</button>` : ''}` }; };

  /* ================= CC-03 · risks and opportunities ================= */
  const st = (id) => ((S.ins = S.ins || {})[id] = S.ins[id] || { status: 'Open', hist: [{ at: 'Today 09:00', what: 'Flagged on the Command Centre' }] });
  P.vpInsState = (id) => st(id).status;
  const ESCS = () => S.esc || [];
  function items() {
    const { rows, T } = P.vpData({ all: true }); const by = (id) => rows.find((r) => r.id === id);
    const behind = rk(rows.filter((r) => !P.vpOnPace(r.pace)), (r) => r.pace); const sumShort = Math.max(0, T.month - T.proj); /* 8 Dec (N1): the net month-end gap, as on Territories and Targets; clusters ahead offset those behind */ const VR = P.vpM ? P.vpM('month').risk : { n: T.atrisk, val: T.risk }; const rB = (r) => (P.vpRiskBy ? P.vpRiskBy(r.id) : { n: r.atrisk, val: r.risk }); /* 8 Dec (N6): at-risk customers and their value from the customer book */
    const cen = by('CEN'), est = by('EST'), sth = by('STH1');
    const avgSh = T.partnr / Math.max(1, T.gmv); const lowPs = rk(rows, (r) => r.partnr / r.gmv).slice(0, 2);
    const pGain = sum(lowPs, (r) => Math.max(0, avgSh * r.gmv - r.partnr) / Math.max(0.01, r.expShare));
    const rate = (r) => r.newc / Math.max(1, r.ses); const aov = T.gmv / Math.max(1, T.buyers);
    const pbGain = sum(behind, (r) => Math.max(0, rate(cen) - rate(r)) * r.ses * aov);
    const riskBy = rk(rows, (r) => -rB(r).val);
    return [
      { id: 'o1', kind: 'Opportunity', icon: 'refresh', t: `Win back ${P.num(VR.n)} slipping customers`, sum: `${P.num(VR.n)} customers across ${rows.length} clusters have gone 15 to 59 days without an order. Together they bought ${inr(VR.val)} a month.`,
        imp: `~${inr(VR.val)} a month`, basis: 'Ceiling, not a forecast: the average monthly sales of these customers over the last 90 days, if every one of them came back.',
        aff: riskBy.slice(0, 3), owner: riskBy[0], trend: { l: 'Customers who stopped ordering', u: 'n', worse: 'up', end: VR.n, f: [0.82, 0.86, 0.9, 0.93, 0.97, 1] },
        ev: riskBy.slice(0, 3).map((r) => `${r.name}: ${P.num(rB(r).n)} customers, ${inr(rB(r).val)} a month.`), conf: ['Low', 'Lifecycle definitions are not final (decision D-05).'] },
      cen && { id: 'o2', kind: 'Opportunity', icon: 'trendup', t: `Take ${cen.name}’s first-order playbook national`, sum: `${cen.name} is at ${pct(cen.pace)} of pace with ${P.num(cen.newc)} new customers this month, the highest rate per SE of any cluster.`,
        imp: `~${inr(pbGain)} this month`, basis: `If each cluster behind pace added new customers at ${cen.name}’s rate per SE (${rate(cen).toFixed(1)}), at the national average spend per buying customer this month (${inr(aov)}).`,
        aff: behind, owner: cen, trend: { l: `${cen.name} new customers a week`, u: 'n', worse: 'down', end: Math.round(cen.newc / 3), f: [0.7, 0.76, 0.85, 0.9, 0.96, 1] },
        ev: [`${cen.name}: ${rate(cen).toFixed(1)} new customers per SE.`].concat(behind.map((r) => `${r.name}: ${rate(r).toFixed(1)} per SE.`)), conf: ['Medium', 'High pace goes with the playbook; it is not proven to cause it.'] },
      lowPs.length > 1 && { id: 'o3', kind: 'Opportunity', icon: 'partnr', t: 'Lift Partnr share to the national average', sum: `${lowPs.map((r) => `${r.name} (${pct(r.partnr / r.gmv)})`).join(' and ')} sit below the national Partnr share of ${pct(avgSh)}.`,
        imp: `~${inr(pGain)} this month`, basis: 'If the two lowest clusters reached the national Partnr share for the full month at their current sales.',
        aff: lowPs, owner: lowPs[0], trend: { l: `${lowPs[0].name} Partnr share`, u: 'p', worse: 'down', end: lowPs[0].partnr / lowPs[0].gmv, f: [1.06, 1.04, 1.03, 1.01, 1, 1] },
        ev: lowPs.map((r) => `${r.name}: ${inr(r.partnr)} of ${inr(r.gmv)} is Partnr.`), conf: ['Low', 'Partnr share for the six sample clusters is prototype data.'] },
      sumShort > 0 && { id: 'r1', kind: 'Risk', pri: ['high', 'High'], icon: 'target', t: `${inr(sumShort)} short of target at month end`, sum: `${behind.length} clusters are behind pace and the month is projected to close at ${pct(T.projPct)} of target.`,
        imp: inr(sumShort), basis: 'Month target minus the straight-line month-end projection, for the whole country. Clusters ahead of target offset those behind.',
        aff: behind, owner: behind[0] || rows[0], trend: { l: 'Projected shortfall by week', u: 'r', worse: 'up', end: sumShort, f: [0.62, 0.7, 0.78, 0.85, 0.92, 1] },
        ev: behind.map((r) => `${r.name}: ${pct(r.pace)} of pace, ${inr(r.short)} short.`), conf: ['Medium', 'Month-end order bursts are not modelled.'] },
      est && { id: 'r2', kind: 'Risk', pri: ['high', 'High'], icon: 'trenddn', t: `${est.name} heading for ${pct(est.projPct)} of target`, sum: `${est.name} is at ${pct(est.pace)} of pace. Two dark stores have been shut for repairs since 4 Nov and staffing gaps were escalated.`,
        imp: inr(est.short), basis: 'Straight-line month-end shortfall for this cluster.', aff: [est], owner: est, esc: ['VE-1'], trend: { l: `${est.name} pace by week`, u: 'p', worse: 'down', end: est.pace, f: [1.12, 1.08, 1.03, 0.98, 0.95, 1] },
        ev: [`${est.name}: ${pct(est.pace)} of pace, ${inr(est.short)} short.`, `${est.health.red} of ${est.ses} SEs at risk on health.`], conf: ['Medium', 'Store closures are reported by the CM; reopening date unconfirmed.'] },
      sth && { id: 'r3', kind: 'Risk', pri: ['med', 'Medium'], icon: 'cart', t: `Cancellations doubled in ${sth.name}`, sum: 'Order cancellations are 2.1× last week, mostly on brake pads and chain kits out of stock in 4 stores.',
        imp: '2.1× last week’s cancellation rate', basis: 'Value of cancelled orders is not in the prototype data, so no rupee figure is given.', aff: [sth], owner: sth, esc: ['VE-3'], trend: { l: 'Cancellation rate by week', u: 'p', worse: 'up', end: 0.084, f: [0.5, 0.48, 0.52, 0.5, 0.55, 1] },
        ev: ['Escalated by Arjun Nair 6 h ago.', 'CM reply on 20 Nov: replenishment confirmed for 25 Nov.'], conf: ['Medium', 'Cause is the CM’s report; stock data is not connected yet.'] },
    ].filter(Boolean);
  }
  P.vpInsItems = items;

  const fmtT = (u, v) => (u === 'p' ? pct(v) : u === 'n' ? P.num(Math.round(v)) : inr(v));
  const trendSvg = (tr, risk) => { const vals = tr.f.map((f) => tr.end * f / tr.f[tr.f.length - 1]); const mx = Math.max(...vals) * 1.1 || 1; const W = 420, Hh = 120, bw = 40, gap = (W - 6 * bw) / 5;
    const first = vals[0], last = vals.at(-1); const up = last > first; const bad = tr.worse === 'up' ? up : !up;
    return `<div class="vp-tr"><svg viewBox="0 0 ${W} ${Hh + 24}" role="img" aria-label="${esc(tr.l)}">${vals.map((v, i) => { const h = Math.max(2, v / mx * Hh); const x = i * (bw + gap); return `<rect x="${x}" y="${Hh - h}" width="${bw}" height="${h}" rx="4" fill="${i === 5 ? '#163a7f' : '#c9d6f0'}"><title>Week ${i + 1}: ${fmtT(tr.u, v)}</title></rect><text x="${x + bw / 2}" y="${Hh + 16}" text-anchor="middle" font-size="11" fill="#6d7794">${i === 5 ? 'This wk' : 'W' + (i + 1)}</text>`; }).join('')}</svg>
      <div class="vp-trs"><b>${fmtT(tr.u, last)}</b><span class="${bad ? 'neg' : 'pos'}">${up ? '▲' : '▼'} ${pct(Math.abs(last / Math.max(1e-9, first) - 1))} in 6 weeks</span><small>${esc(tr.l)} · prototype sample trend</small></div></div>`; };

  function detail(R) {
    const x = items().find((i) => i.id === R.arg); if (!x) return `<div class="vp">${P.vpPlanned('CC-03', R.arg)}</div>`;
    const s = st(x.id); const affIds = x.aff.map((r) => r.id);
    const acts = (S.acts || []).filter((a) => a.ins === x.id || affIds.includes(a.cl));
    const reqs = (S.reqs || []).filter((q) => q.ins === x.id || affIds.includes(q.cl));
    const escs = ESCS().filter((e) => (x.esc || []).includes(e.id));
    const replies = reqs.filter((q) => q.reply).concat(x.id === 'r3' ? [{ cl: 'STH1', t: 'Why cancellations doubled last week', reply: 'Stock-outs on brake pads in 4 stores; replenishment confirmed for 25 Nov and SEs switched to chain kits.', at: '20 Nov' }] : []);
    const iv = (tag, t, meta, href) => `<a class="vp-ivr" href="${href}"><span class="vp-ivt">${tag}<span class="vp-mu">${esc(meta)}</span></span><b>${esc(t)}</b></a>`;
    const card = (t, body, cls) => `<section class="cc5 vp-dc ${cls || ''}"><div class="c5-h"><div class="c5-ht"><h3>${t}</h3></div></div>${body}</section>`;
    const seg = ['Open', 'Monitoring', 'Resolved'].map((v) => `<button type="button" class="${s.status === v ? 'on' : ''}" aria-pressed="${s.status === v}" data-act="vpInsSt" data-id="${x.id}" data-v="${v}">${v}</button>`).join('');
    const ctx = `data-ins="${x.id}"`;
    const head = `<section class="cc5 vp-dh2"><div class="vp-dh2t"><span class="vp-ori2 n">${ic(x.icon, 16)}</span><div><span class="vp-qk"><span class="vp-tag ${x.kind === 'Risk' ? 'crit' : 'pos'}">${x.kind}</span>${x.pri ? `<span class="tmx-pri ${x.pri[0]}">${x.pri[1]}</span>` : ''}</span><h2>${esc(x.t)}</h2></div>
        <div class="pseg vp-sts" role="group" aria-label="Status">${seg}</div></div>
      <p class="vp-p">${esc(x.sum)}</p>
      <div class="vp-ab"><button type="button" class="btn" data-act="vpInsAct" data-a="act" data-cl="${x.owner.id}" ${ctx}>${ic('userplus', 14)}Assign action</button><button type="button" class="btn" data-act="vpInsAct" data-a="plan" data-cl="${x.owner.id}" data-t="${esc('Plan for: ' + x.t)}" ${ctx}>${ic('msg', 14)}Request plan</button><button type="button" class="btn" data-act="vpInsAct" data-a="camp" ${ctx}>${ic('plus', 14)}Create campaign</button><span class="sp"></span><button type="button" class="btn" data-act="vpInsDis" ${ctx}>${ic('x', 14)}Dismiss</button></div></section>`;
    const left = card('Impact', `<div class="vp-imp"><b>${esc(x.imp)}</b><p>${esc(x.basis)}</p></div>`)
      + card('Trend', trendSvg(x.trend, x.kind === 'Risk'))
      + card('Evidence', evidence(x.ev, x.conf))
      + card('CM replies', replies.length ? `<div class="vp-ll">${replies.map((q) => { const r = H.rowById(q.cl) || {}; return `<div class="vp-rp"><span class="vp-mu">${esc(r.cm || '')} · ${esc(q.at || '')}</span><b>${esc(q.t)}</b><p>${esc(q.reply)}</p></div>`; }).join('')}</div>` : '<p class="vp-mu vp-nil">No CM has replied on this yet. Use Request plan to ask.</p>');
    const right = card('Action owner', `<div class="vp-insl">${H.cmAv(x.owner.cm)}<span>${cmLink(x.owner)}<small>CM · ${terLink(x.owner)}</small></span></div>`)
      + card('Affected CMs', `<div class="vp-afl">${x.aff.map((r) => `<a class="vp-afr" href="#/vpcm/${r.id}">${H.cmAv(r.cm)}<span><b>${esc(r.cm)}</b><small>${esc(r.name)} · ${pct(r.pace)} of pace</small></span>${ic('right', 14)}</a>`).join('')}</div>`)
      + card('Existing interventions', (escs.length + acts.length + reqs.length) ? `<div class="vp-ivl">${escs.map((e) => iv(`<span class="vp-tag ${e.status === 'Resolved' ? '' : 'crit'}">Escalation</span>`, e.t, `${e.status} · raised by ${e.from}`, '#/vpactions?tab=escalations')).join('')}${acts.map((a) => iv('<span class="vp-tag info">Action</span>', a.t, `${a.status} · review ${String(a.due).toLowerCase()}`, '#/vpactions?tab=interventions')).join('')}${reqs.map((q) => iv('<span class="vp-tag">Plan request</span>', q.t, `${q.status} · reply by ${q.due}`, '#/vpactions?tab=requests')).join('')}</div>` : '<p class="vp-mu vp-nil">Nothing in progress yet.</p>')
      + card('History', `<ol class="vp-hist">${s.hist.slice().reverse().map((h) => `<li><span class="vp-mu">${esc(h.at)}</span><span>${esc(h.what)}</span></li>`).join('')}</ol>`);
    return `<div class="vp vp-insd">${head}<div class="vp-dgrid"><div class="vp-dcol">${left}</div><div class="vp-dcol">${right}</div></div>
      <div class="vp-note">${ic('info', 13)}<span>${esc(SRC)} Trends are prototype sample data.</span></div></div>`;
  }
  P.route('vpinsight', { title: (R) => { const x = items().find((i) => i.id === R.arg); return x ? x.kind === 'Risk' ? 'Risk detail' : 'Opportunity detail' : 'Risk / opportunity detail'; }, hdr2: true, noPeriod: true, filters: [], render: detail,
    crumbs: (R) => [['Command Centre', '#/vpcommand'], [((items().find((i) => i.id === R.arg) || {}).t) || 'Detail']] });

  /* ---------- actions on an insight: reuse the existing modals and records ---------- */
  const log = (id, what) => { st(id).hist.push({ at: stamp(), what }); };
  P.A.vpInsSt = (d) => { const s = st(d.id); if (s.status === d.v) return; s.status = d.v; log(d.id, `Status set to ${d.v}`); P.toast(`Marked ${d.v.toLowerCase()}`, { icon: 'check' }); };
  P.A.vpInsAct = (d) => { S.insCtx = d.ins; if (d.a === 'act') P.A.vpAct({ cl: d.cl, m: '' }); else if (d.a === 'plan') P.A.vpExplain({ cl: d.cl, t: d.t }); else { log(d.ins, 'Campaign creation started'); P.A.vpCampNew(); } };
  P.A.vpInsDis = (d) => { P.S.modal = { n: 'vpInsDisM', id: d.ins }; };
  P.modals.vpInsDisM = (m) => ({ title: 'Dismiss this item', sub: 'It leaves the Command Centre and is kept in history',
    body: `<div class="form"><div class="fld"><label for="vd-r">Reason</label><select class="inp" id="vd-r" name="r"><option value="">Choose a reason</option><option>Already handled by the CM</option><option>Not a real issue</option><option>Expected seasonal change</option><option>Data problem</option></select></div><div class="fld"><label for="vd-n">Note (optional)</label><input class="inp" id="vd-n" name="n" placeholder="Anything the team should know"></div></div>`,
    foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="vpInsDisGo" data-id="${m.id}">Dismiss</button>` });
  P.A.vpInsDisGo = (d) => { const v = P.vals('.modal'); if (!v.r) { P.toast('Choose a reason', { err: 1 }); return false; } const s = st(d.id); s.status = 'Resolved'; log(d.id, `Dismissed: ${v.r}${v.n ? ' · ' + v.n : ''}`); P.S.modal = null; P.toast('Dismissed · removed from the Command Centre', { icon: 'check' }); };
  // link records created from an insight back to it (same records the Action Centre shows)
  const wrap = (name, label, list) => { const f0 = P.A[name]; P.A[name] = (d) => { const n0 = (S[list] || []).length; const r = f0(d); const id = S.insCtx; const L = S[list] || [];
    if (id && r !== false && L.length > n0) { const rec = list === 'reqs' ? L[L.length - 1] : L[0]; rec.ins = id; log(id, `${label}: ${rec.t}`); } if (r !== false) S.insCtx = null; return r; }; };
  wrap('vpActGo', 'Action assigned', 'acts'); wrap('vpExplainSend', 'Plan requested', 'reqs');
  const close0 = P.A.close; P.A.close = (d) => { if (d && d.w === 'modal') S.insCtx = null; return close0(d); };

  // registry: CC-02 and CC-03 are now built
  P.VPS.forEach((x) => { if (x.id === 'CC-02' || x.id === 'CC-03') x.status = 'Built'; });

  P.css && P.css(`
  .vp-ins{gap:20px}.vp-insh{margin:0;font-size:15px;line-height:1.5;font-weight:500;color:#14224a}
  .vp-evb{display:flex;flex-direction:column;gap:12px}.vp-evl{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:13px;line-height:1.5;color:#33405e}
  .vp-evc{display:flex;align-items:flex-start;gap:10px;font-size:12.5px;line-height:1.5;color:#4a5571}.vp-evc .tmx-pri{flex:none}
  .vp-evf{display:flex;align-items:flex-start;gap:6px;font-size:12px;line-height:1.5;color:#6d7794}.vp-evf svg{flex:none;margin-top:2px}
  .vp-insl{display:flex;align-items:center;gap:12px}.vp-insl>span{display:flex;flex-direction:column;gap:2px}.vp-insl small{font-size:12px;color:#6d7794}
  .vp-inl{color:#163a7f;font-weight:500;text-decoration:none}.vp-inl:hover{text-decoration:underline}
  .vp-aii[data-act]{cursor:pointer}
  .vp-insd{gap:24px}
  .vp .vp-dh2{padding:24px!important;display:flex;flex-direction:column;gap:16px}
  .vp-dh2t{display:flex;align-items:flex-start;gap:14px}.vp-dh2t>div{flex:1;min-width:0}.vp-dh2t h2{margin:8px 0 0;font-size:22px;font-weight:500;color:#14224a;letter-spacing:-.01em}
  .vp-dh2 .vp-p{margin:0;font-size:14px;line-height:1.55;color:#33405e;max-width:760px}
  .vp .vp-sts{flex:none;display:inline-flex;width:auto}.vp .vp-dc .c5-h{min-height:0}
  .vp-ab{display:flex;flex-wrap:wrap;gap:8px;padding-top:16px;border-top:1px solid #f0f2f6}.vp-ab .sp{flex:1}.vp-ab .btn svg{margin-right:6px}
  .vp-dgrid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:24px;align-items:start}.vp-dcol{display:flex;flex-direction:column;gap:24px}
  .vp .vp-dc{padding:24px!important}.vp .vp-dc>.c5-h{margin:0 0 20px!important;padding:0!important}
  .vp-imp b{display:block;font:600 26px Geist,Inter,sans-serif;color:#14224a}.vp-imp p{margin:8px 0 0;font-size:13px;line-height:1.55;color:#4a5571}
  .vp-tr{display:flex;align-items:flex-end;gap:24px;flex-wrap:wrap}.vp-tr svg{width:100%;max-width:420px;height:auto;flex:1 1 300px}
  .vp-trs{display:flex;flex-direction:column;gap:4px;min-width:150px}.vp-trs b{font:600 20px Geist,Inter,sans-serif;color:#14224a}.vp-trs span{font-size:13px;font-weight:500}.vp-trs small{font-size:12px;color:#6d7794;line-height:1.4}
  .vp-rp{display:flex;flex-direction:column;gap:4px;padding:12px 0;border-top:1px solid #f0f2f6}.vp-rp:first-child{border-top:0;padding-top:0}.vp-rp b{font-size:13.5px;font-weight:500;color:#111a33}.vp-rp p{margin:0;font-size:13px;line-height:1.5;color:#33405e}
  .vp-afl{display:flex;flex-direction:column}.vp-afr{display:flex;align-items:center;gap:12px;padding:12px 0;border-top:1px solid #f0f2f6;text-decoration:none;color:#9aa3b8}.vp-afr:first-child{border-top:0;padding-top:0}.vp-afr>span{flex:1;display:flex;flex-direction:column;gap:2px}.vp-afr b{font-size:13.5px;font-weight:500;color:#111a33}.vp-afr small{font-size:12px;color:#6d7794}.vp-afr:hover b{color:#163a7f}
  .vp-hist{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}.vp-hist li{display:flex;flex-direction:column;gap:2px;font-size:13px;color:#33405e}.vp-hist .vp-mu{font-size:12px}
  .drawer .vp-mkp{margin-bottom:20px}.drawer .vp-dwh{margin:20px 0 8px!important}.drawer .vp-dwl .li{gap:10px}.drawer .vp-dwl .li .lm{flex:1;min-width:0}.drawer .hm-dw-ai b{font-weight:600}
  .vp-xhl{display:flex;flex-direction:column}.vp-xh{display:flex;flex-direction:column;gap:4px;padding:12px 0;border-top:1px solid #f0f2f6}.vp-xh:first-child{border-top:0;padding-top:0}.vp-xh:last-child{padding-bottom:0}.vp-xh .vp-mu{font-size:12px}.vp-xh b{font-size:13.5px;font-weight:500;color:#111a33}.vp-xh p{margin:0;font-size:13px;line-height:1.5;color:#33405e}
  .vp-ivl{display:flex;flex-direction:column}.vp-ivr{display:flex;flex-direction:column;gap:6px;padding:14px 0;border-top:1px solid #f0f2f6;text-decoration:none;color:inherit}.vp-ivr:first-child{border-top:0;padding-top:0}.vp-ivr:last-child{padding-bottom:0}.vp-ivt{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px}.vp-ivr b{font-size:13.5px;font-weight:500;line-height:1.45;color:#111a33}.vp-ivr:hover b{color:#163a7f}
  .vp-nil{margin:0;font-size:13px}
  @media (max-width:1100px){.vp-dgrid{grid-template-columns:1fr}.vp-dh2t{flex-wrap:wrap}}
  `);
})();
