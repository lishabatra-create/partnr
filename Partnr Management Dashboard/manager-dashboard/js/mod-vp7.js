/* VP · enhancements from the older VP dashboard (25 Nov 2026), placed inside existing modules:
   TI-05 Incentive performance (cost vs business improvement) · TI-08 Payout overview (weekly eligibility and forecast)
   RM-06 Executive review: before-and-after tracking · RM-10 Data health tab + header data-status indicator.
   Rules: actual metrics from the shared records; any amount, baseline or threshold that the prototype data does not
   hold is labelled as sample or shown as "not available" instead of being invented. */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc; if (!P || !P.vpH || !P.vpNat) return;
  const H = P.vpH, S = H.S, sum = H.sum, clamp = H.clamp;
  const ic = (n, s) => P.ic(n).replace('<svg ', `<svg style="width:${s || 16}px;height:${s || 16}px" `);
  const hsh = (s) => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
  const rnd = (seed, a, b) => a + (hsh(seed) % 10000) / 10000 * (b - a);
  const pct0 = (v) => `${Math.round(v * 100)}%`;
  const signed = (v) => `${v >= 0 ? '+' : '−'}${pct0(Math.abs(v))}`;
  const dec = (v) => (Math.round(v * 10) / 10).toFixed(1);
  const first = (n) => esc(String(n).split(' ')[0]);
  const plain = (t, body, right) => `<section class="vp-ps"><div class="vp-psh"><h3>${t}</h3>${right ? `<div class="vp-psr">${right}</div>` : ''}</div>${body}</section>`;
  const aiStrip = (html, acts) => `<section class="vp-ais"><span class="vp-aiic">${ic('sparkle', 15)}</span><div class="vp-aist">${html}</div>${acts ? `<div class="vp-aisa">${acts}</div>` : ''}</section>`;
  const note = (t) => `<p class="vp-mu vp-mdn">${t}</p>`;
  const NA = (why) => `<span class="vp-na" title="${esc(why)}">Not available</span>`;
  const tbl = (head, rows, foot, cls) => `<div class="vp-tw"><table class="c5-t vp-t ${cls || ''}"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody>${foot ? `<tfoot><tr>${foot}</tr></tfoot>` : ''}</table></div>`;

  /* ================= TI-05 · Incentive performance: cost against business improvement ================= */
  // same payout formula as Schemes & payouts → Payout oversight, so the two tabs agree
  // 8 Dec (Incentives review): one payout figure everywhere. Each cluster's share comes from its SEs and pace; the total is what the
  // incentive programs have paid this month (Incentive programs → MTD payout), so Schemes, Performance and Programs agree.
  const payRaw = (c) => c.ses * rnd(c.id + 'pay', 2600, 4200) * clamp(c.pace, 0.7, 1.2);
  const payK = () => { const A = P.vpNatAll ? P.vpNatAll() : P.vpNat({ all: true }); const tot = sum(A.cl, payRaw); const m = sum((P.vpProgs ? P.vpProgs() : []).filter((p) => p.mtd), (p) => p.mtd); return m > 0 && tot > 0 ? m / tot : 1; };
  const payOf = (c) => (P.vpEarnCl ? P.vpEarnCl(c) : payRaw(c) * payK()); P.vpPayOf = payOf; // 8 Dec user: the cluster payout is the sum of its SEs in the shared per-SE model (below)
  // per-cluster view of the same numbers, used on each CM profile (Business delivery)
  P.vpIncCl = (id) => { const N = P.vpNat({ all: true }); const rows = N.cl.map((c) => ({ c, cost: payOf(c), share: payOf(c) / Math.max(1, c.gmv), opse: sum(c.list, (s) => s.orders) / Math.max(1, c.list.length), gpse: c.gmv / Math.max(1, c.ses) }));
    const med = rows.map((r) => r.share).sort((a, b) => a - b)[3]; const r = rows.find((x) => x.c.id === id); if (!r) return null; const T = N.V.T;
    r.read = r.c.growth < 0 && r.share >= med ? 'Paying without growth' : r.c.growth < 0 ? 'Declining' : r.c.growth >= 0.05 ? 'Growth to show for it' : 'Flat';
    r.nat = { share: sum(rows, (x) => x.cost) / Math.max(1, T.gmv), growth: T.growth, opse: sum(N.ses, (s) => s.orders) / Math.max(1, N.ses.length), gpse: T.gmv / Math.max(1, T.ses) }; return r; };
  // baselines: the 4 weeks before each program launched (prototype sample data where marked); shared by Results and Return by program
  const PB = { 'VPP-5': { base: 3.1, now: 3.6, unit: 'qualifying orders per SE a day', fmt: dec, launch: '5 Oct', basis: '4 weeks before launch (7 Sep to 4 Oct) · sample' }, 'VPP-6': { base: null, why: 'Partnr GMV by SE before 12 Oct is not in the prototype data, so there is no baseline to compare against.', unit: 'Partnr GMV share', launch: '12 Oct' } };
  P.vpTInc = (o) => { o = o || {}; // 8 Dec user: Incentive performance clubbed into Incentive programs; split = AI line and results tables returned apart
    const N = P.vpNat(); const T = N.V.T; const el = N.V.el || 20; const n = N.ses.length;
    const progs = (P.vpProgs ? P.vpProgs() : []).filter((p) => p.status === 'Live');
    // baselines: the 4 weeks before each program launched (prototype sample data where marked)
    const B = PB;
    // 8 Dec (charts UX review): one verdict per program everywhere: the read comes from extra sales per ₹1 paid (P.vpProgRoi, as on Programs and Command Centre)
    const roiOf = (p) => { const x = (P.vpProgRoi ? P.vpProgRoi() : []).find((y) => y.p.id === p.id); return x ? x.r : null; };
    const readOf = (r) => (r == null ? 'Too early' : r >= 3 ? 'Working' : r >= 1.5 ? 'Marginal' : 'Not working');
    P.vpProgRes = (p) => { const b = B[p.id] || { base: null, why: 'No baseline recorded for this program.' }; const roi = roiOf(p); if (b.base == null) return { read: readOf(roi), roi, why: b.why, unit: b.unit || p.metric };
      const change = b.now / b.base - 1; const extra = (b.now - b.base) * n * el; return { base: b.fmt(b.base), now: b.fmt(b.now), unit: b.unit, change, per: extra > 0 ? (p.mtd || 0) / extra : null, read: readOf(roi), roi, basis: b.basis }; };
    const prow = progs.map((p) => { const b = B[p.id] || { base: null, why: 'No baseline recorded for this program.' }; const cost = p.mtd || 0; const earn = p.earning || [0, n];
      let change = null, per = null, read = 'No baseline';
      if (b.base != null) { change = b.now / b.base - 1; const extra = (b.now - b.base) * n * el; per = extra > 0 ? cost / extra : null; }
      const roi = roiOf(p); read = readOf(roi);
      return `<tr><td><b>${esc(p.name.replace(/ \(live\)/, ''))}</b><small>${esc(p.rule)}</small></td><td class="num">${!cost && p.period === 'Monthly' ? '<span class="vp-mu">Month end</span>' : P.inr(cost)}</td><td class="num">${earn[0]} of ${earn[1]}</td><td>${esc(b.unit || p.metric)}</td>${b.base != null ? `<td class="num">${b.fmt(b.base)}</td><td class="num">${b.fmt(b.now)}</td><td class="num">${change != null ? `<span class="${change >= 0 ? 'pos' : 'neg'}">${signed(change)}</span>` : '—'}</td><td class="num">${per != null ? P.inr(per) : '—'}</td>` : `<td colspan="4" class="vp-mu" title="${esc(b.why)}">Too early to measure: no baseline from before launch</td>`}</tr>`; }).join('');
    const progT = tbl('<th>Program</th><th class="num">Cost MTD</th><th class="num">SEs earning</th><th>Measured on</th><th class="num">Before</th><th class="num">Now</th><th class="num">Change</th><th class="num">Cost per extra unit</th>', prow || '<tr><td colspan="8" class="vp-mu">No live programs.</td></tr>', '', 'vp-pbt vp-tnum');
    // by cluster: what the incentive spend bought, against the same days last month
    const rows = N.cl.map((c) => { const cost = payOf(c); const opse = sum(c.list, (s) => s.orders) / Math.max(1, c.list.length); const share = cost / Math.max(1, c.gmv); return { c, cost, share, opse, gpse: c.gmv / Math.max(1, c.ses) }; });
    const medShare = rows.map((r) => r.share).sort((a, b) => a - b)[3];
    const read = (r) => (r.c.growth < 0 && r.share >= medShare ? ['Paying without growth', 'crit'] : r.c.growth < 0 ? ['Declining', 'high'] : r.c.growth >= 0.05 ? ['Growth to show for it', 'ok'] : ['Flat', 'med']);
    const crow = rows.map((r) => `<tr class="vp-row" data-act="go" data-href="#/vpcm/${r.c.id}?tab=delivery"><td>${esc(r.c.name)}</td><td>${esc(r.c.cm)}</td><td class="num">${P.inr(r.cost)}</td><td class="num">${(r.share * 100).toFixed(1)}%</td><td class="num"><span class="${r.c.growth >= 0 ? 'pos' : 'neg'}">${signed(r.c.growth)}</span></td><td class="num">${P.inr(r.gpse)}</td><td class="num">${dec(r.opse)}</td><td><span class="tmx-pri ${read(r)[1]}">${read(r)[0]}</span></td></tr>`).join('');
    const tc = sum(rows, (r) => r.cost);
    const cluT = tbl('<th>Cluster</th><th>CM</th><th class="num">Incentive cost MTD</th><th class="num">Cost as % of GMV</th><th class="num">GMV growth</th><th class="num">GMV per SE</th><th class="num">Orders per SE</th><th>Read</th>', crow,
      `<td><b>All India</b></td><td></td><td class="num"><b>${P.inr(tc)}</b></td><td class="num">${(tc / Math.max(1, T.gmv) * 100).toFixed(1)}%</td><td class="num">${signed(T.growth)}</td><td class="num">${P.inr(T.gmv / Math.max(1, T.ses))}</td><td class="num">${dec(sum(N.ses, (s) => s.orders) / Math.max(1, n))}</td><td></td>`);
    // 8 Dec (Incentives review): one insight that says where the spend is not working and why, with one action (was a 4-sentence summary)
    const bad = rows.filter((r) => read(r)[0] === 'Paying without growth'); const RO = (P.vpProgRoi ? P.vpProgRoi() : []).filter((x) => x.r != null).sort((a, b) => a.r - b.r); const lo = RO[0], hi = RO[RO.length - 1];
    const ai = bad.length ? aiStrip(`<b>${bad.map((r) => esc(r.c.name)).join(' and ')}</b> ${bad.length === 1 ? 'has' : 'have'} sales below last month while paying at least the median share of sales in incentives, so the spend is not buying growth there.`, `<button type="button" class="btn sm" data-act="modal" data-n="vpNudgeCm" data-cls="${bad.map((r) => r.c.id).join(',')}" data-text="${esc('Incentive spend in your cluster is above most clusters while sales are below last month. Which SEs are earning without growing, and what will you change?')}">${bad.length === 1 ? `Nudge ${first(bad[0].c.cm)}` : `Nudge ${bad.length} CMs`}</button>`)
      : lo && hi && lo !== hi && lo.r < 3 ? aiStrip(`<b>${esc(lo.p.name)}</b> returns <b>₹${lo.r.toFixed(1)}</b> in extra sales per ₹1 paid, against ₹${hi.r.toFixed(1)} for ${esc(hi.p.name)}, ${lo.p.id === 'VPP-6' ? 'because its slabs mostly pay SEs who were already selling Partnr' : 'so each rupee it pays buys less extra sales'}.`, `<button type="button" class="btn sm" data-act="vpProgEdit" data-id="${esc(lo.p.id)}">Review program</button>`) : '';
    const res = `${plain('Results by program', progT + note('Change compares the program’s own metric with the 4 weeks before it launched. It shows association, not proof: campaigns and seasonality also move these numbers.'))}${plain('Results by cluster', cluT + note('Cost is the program payout estimate for each cluster. Growth is GMV against the same days last month. “Paying without growth” = cost share at or above the median and GMV below last month; this threshold is not validated.'))}`;
    const aiC = bad.length ? ai : ''; // the cluster line (spend not buying growth) sits on Earnings; Programs keeps only the program line
    return o.split ? { ai: bad.length ? '' : ai, aiC, res, resP: res.slice(0, res.indexOf('</section>') + 10) } : ai + res; // resP = Results by program only (by cluster now sits in Earnings by CM)
  };

  /* ================= TI-08 · Payout overview: weekly eligibility and forecast ================= */
  const COH = [['Blue', '#4f86ef', 1500, 0.22], ['Green', '#3fb37f', 1200, 0.28], ['Yellow', '#e2a400', 1000, 0.32], ['Orange', '#ef8a3c', 800, 0.18]];
  // 8 Dec UX review (blocker 3): one cohort assignment everywhere: the SE model's cohort, as CM & Team shows it (Green = new SEs); national, whatever the filters
  let cohM = null, cohT = 0; const cohMap = () => { if (cohM && Date.now() - cohT < 400) return cohM; cohM = {}; try { const X = P.vpNoF ? P.vpNoF(() => P.vpSes.model()) : P.vpSes.model(); X.forEach((x) => { cohM[x.s.id] = x.cohort; }); } catch (e) { cohM = {}; } cohT = Date.now(); return cohM; };
  const cohOf0 = (s) => { if (s.real) { const r = (D.seById || {})[s.id]; if (r && /^(Blue|Green|Yellow|Orange)$/.test(r.cohort)) return r.cohort; } const v = (hsh(s.id + 'coh') % 100) / 100; let a = 0; for (const [nm, , , sh] of COH) { a += sh; if (v < a) return nm; } return 'Orange'; };
  const cohOf = (s) => { const m = P.vpSes && P.vpSes.model ? cohMap()[s.id] : null; return /^(Blue|Green|Yellow|Orange)$/.test(m || '') ? m : cohOf0(s); };
  P.vpCohOf = cohOf; P.vpCOH = COH; // 8 Dec: Targets → Cohorts uses the same November cohorts as Payouts → By cohort
  const offerOf = (nm) => (COH.find((x) => x[0] === nm) || COH[3])[2];
  const stOf = (s) => (s.pace >= 1 ? 'met' : s.pace >= 0.9 ? 'pace' : 'risk');
  const roll = (xs) => { if (P.vpEarnAgg) { const g = P.vpEarnAgg(xs); return { n: g.n, met: g.wk.open, pace: g.wk.atrisk, risk: g.wk.locked, offered: g.earned + g.riskW, earned: g.earned, proj: g.week / Math.max(0.15, ((P.wk ? P.wk() : {}).day || 1) / ((P.wk ? P.wk() : {}).len || 7)), paid: g.conf }; } /* proj = this week's earnings if it closes at today's pace (Reports → This week); 8 Dec user: same per-SE model as the CM page */
    const r = { n: xs.length, met: 0, pace: 0, risk: 0, offered: 0, earned: 0, proj: 0, paid: 0 };
    xs.forEach((s) => { const o = offerOf(cohOf(s)); const st = stOf(s); r[st]++; r.offered += o; if (st === 'met') r.earned += o; if (st !== 'risk') r.proj += o; r.paid += (hsh(s.id + 'pw') % 100 < 58 ? o : 0); }); return r; };
  P.vpPaySum = () => roll(P.vpNat().ses); // shared with the Executive review KPI
  /* 8 Dec user: "the entire incentives module has no infographics … only tables". Overview tab: what the month costs, where it goes,
     whether it buys sales, and who clears the weekly gate, drawn with the shared chart components (donut, capsule bars, cohort bars, ranked rows).
     Two payout streams, labelled everywhere: incentive programs (monthly MTD) and weekly cohort rewards (paid + earned this month). */
  // 8 Dec UX review: one month-to-date payout, split into its streams, shown on Overview and Payouts alike
  const monthPay = () => { const N = P.vpNat(); const A = P.vpNatAll ? P.vpNatAll() : N; const r = roll(N.ses); const progs = (P.vpProgs ? P.vpProgs() : []).filter((p) => p.status === 'Live' && p.mtd);
    const shareN = sum(N.cl, (c) => payOf(c)) / Math.max(1, sum(A.cl, (c) => payOf(c))); const pr = sum(progs, (p) => p.mtd) * shareN; return { pr, paid: r.paid, earned: r.earned, tot: pr + r.paid + r.earned }; };
  P.vpTOv = (o) => { o = o || {}; // 8 Dec user: Schemes & payouts clubbed in; mid = scheme approvals (decisions, after the AI line), tail = gate cuts and payout oversight
    const N = P.vpNat(); const A = P.vpNatAll ? P.vpNatAll() : N; const r = roll(N.ses); const rA = roll(A.ses); const sc = rA.offered ? r.offered / rA.offered : 1;
    const progs = (P.vpProgs ? P.vpProgs() : []).filter((p) => p.status === 'Live' && p.mtd); const shareN = sum(N.cl, (c) => payOf(c)) / Math.max(1, sum(A.cl, (c) => payOf(c)));
    const parts = progs.map((p, i) => ({ l: p.name, v: p.mtd * shareN, c: ['#1d4590', '#5b86d6'][i] || P.palAt(i) })).concat([{ l: 'Weekly cohort rewards', v: r.paid + r.earned, c: '#a9c1ee' }]);
    const tot = sum(parts, (x) => x.v); const gmv = sum(N.cl, (c) => c.gmv || 0); const earn = Math.max(0, ...progs.map((p) => (p.earning || [0])[0] || 0));
    const kp = (l, icon, v, foot, cmp) => P.kpiCard({ l, icon, v, chip: '', foot, cmp }).replace('cc5 c5-kpi s3', 'cc5 c5-kpi ov-k'); const kq = (key, cur, per, o) => { o = o || {}; return P.kCmp(cur, P.kPrev(key, cur, { per, int: o.int, sp: o.sp || 0.1 }), per, { abs: o.int }); }; // 8 Dec user: foot = change against the last period
    const kpis = `<section class="vp-pulse ov"><div class="vp-k4">${kp('Payout this month', 'wallet', P.inr(tot), [`<span class="ov-kw mu">${(tot / Math.max(1, gmv) * 100).toFixed(1)}% of retail GMV</span>`], kq('in-pay', tot, 'month', { sp: 0.08 }))}${kp('SEs earning', 'users', `${P.num(Math.round(earn * N.ses.length / Math.max(1, A.ses.length)))}<small class="ov-kt">/ ${P.num(N.ses.length)}</small>`, ['<span class="ov-kw mu">At least one program payout</span>'], kq('in-earn', Math.round(earn * N.ses.length / Math.max(1, A.ses.length)), 'month', { int: 1, sp: 0.06 }))}${kp('Cleared the weekly gate', 'check', `${P.num(r.met)}<small class="ov-kt">/ ${P.num(r.n)}</small>`, [`<span class="ov-kw ${r.risk / Math.max(1, r.n) > 0.4 ? 'neg' : ''}">${P.num(r.risk)} at risk of the weekly reward</span>`], kq('in-gate', r.met, 'week', { int: 1, sp: 0.1 }))}${kp('Weekly rewards projected', 'trendup', `${P.inr(r.proj)}<small class="ov-kt">/ ${P.inr(r.offered)}</small>`, ['<span class="ov-kw mu">Offered this week</span>'], kq('in-proj', r.proj, 'week', { sp: 0.08 }))}</div></section>`;
    // where the money goes: donut centred, one card per part below it
    const dn = P.donut({ size: 184, parts, center: P.inr(tot), sub: 'this month', label: 'Payout this month by stream', fmt: (v) => P.inr(v) });
    // 8 Dec UX review: shares rounded by largest remainder so they add to 100%
    const raw = parts.map((x) => (x.v / Math.max(1, tot)) * 100); const flo = raw.map(Math.floor); let left = 100 - flo.reduce((a, b) => a + b, 0); raw.map((v, i) => [v - flo[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { flo[i]++; left--; } }); parts.forEach((x, i) => { x.sh = flo[i]; });
    const dcards = `<div class="vp-ovdc">${parts.map((x) => `<div class="vp-ovd"><span><i style="background:${x.c}"></i>${esc(x.l)}</span><b class="num">${P.inr(x.v)}</b><small>${x.sh}% of payout</small></div>`).join('')}</div>`;
    const donutC = plain('Where the payout goes', `<div class="vp-ovdn">${dn}</div>${dcards}`);
    // weekly reward runs: offered against paid (projected for the open week)
    const W = [['W43', 'Week 43 · 19 to 25 Oct', 358000, 291000], ['W44', 'Week 44 · 26 Oct to 1 Nov', 361000, 305000], ['W45', 'Week 45 · 2 to 8 Nov', 366000 * sc, r.paid], ['W46', 'Week 46 · 9 to 15 Nov (open)', r.offered, r.proj]];
    const wk = P.vbars({ h: 200, grouped: true, fmt: (v) => P.inr(v), label: 'Weekly cohort rewards: offered and paid', series: [{ l: 'Offered', c: '#c9d6f2' }, { l: 'Paid (projected for the open week)', c: '#1d4590' }], items: W.map(([l, tl, o, pd], i) => ({ l, tl, parts: [i < 2 ? o * sc : o, i < 2 ? pd * sc : pd], on: i === 3 })) });
    const wkC = plain('Weekly cohort rewards', wk);
    // weekly gate by cohort and programs ranked by payout
    // 8 Dec UX review: state colours (at risk is the strong red), legend matches the bars
    const cohB = P.vbars({ h: 200, fmt: (v) => P.num(v), label: 'SEs by weekly gate state in each cohort', series: [{ l: 'Cleared the gate', c: '#5cb88e' }, { l: 'Near the gate', c: '#efa266' }, { l: 'At risk', c: '#d9534f' }], items: COH.map(([nm]) => { const rr = roll(N.ses.filter((x) => cohOf(x) === nm)); return { l: nm, tl: `${nm} cohort · ${rr.n} SEs`, parts: [rr.met, rr.pace, rr.risk], act: `data-act="vpSeL" data-k="payrisk" data-coh="${nm}"` }; }) });
    const cohC = plain('Weekly gate by cohort', cohB);
    // 8 Dec (charts UX review): ranked by ₹ of the weekly reward at risk, the one at-risk measure used on Payouts too; the SE count sits in the label
    const rkR = N.cl.map((c) => { const rr = roll(c.list); return { l: c.name, risk: rr.risk, n: rr.n, v: Math.max(0, rr.offered - rr.proj), c: '#d9534f', attr: `data-act="vpSeL" data-k="payrisk" data-cl="${c.id}"` }; }).sort((x, y) => y.v - x.v); let rkI = 0;
    const rk = P.rankRows({ fmt: (v) => { const x = rkR[rkI++] || {}; return `${P.inr(v)} · ${x.risk} of ${x.n} SEs`; }, rows: rkR });
    const rkC = plain('Weekly reward at risk by cluster', `<div class="vp-prr">${rk}</div>`);
    // 8 Dec (merge UX review): the cluster payout-against-sales answer lives on Incentive programs (Results by cluster), so Overview names the cohort most at risk of the weekly gate and why
    const GATEW = { Blue: '3 new customers a week', Green: '₹25k of Partnr GMV a week', Yellow: '4 reactivations a week', Orange: 'a weekly share of 80% of their monthly GMV target' };
    const cw = COH.map(([nm]) => ({ nm, r: roll(N.ses.filter((x) => cohOf(x) === nm)) })).filter((x) => x.r.n).sort((a, b) => b.r.risk / b.r.n - a.r.risk / a.r.n)[0];
    const ai = cw && cw.r.risk ? aiStrip(`<b>${cw.nm}</b> SEs are the most at risk of missing the weekly reward, ${cw.r.risk} of ${cw.r.n}, because their gate asks for ${GATEW[cw.nm]}.`, `<button type="button" class="btn sm" data-act="vpSeL" data-k="payrisk" data-coh="${cw.nm}">View ${cw.nm} SEs</button>`) : '';
    return `${kpis}${ai}${o.mid || ''}<div class="vp-ovg">${donutC}${wkC}</div><div class="vp-ovg">${cohC}${rkC}</div>`.replace(/<section class="vp-ps"/g, '<section class="vp-ps vp-ovc"') + (o.tail || '');
  };
  // 8 Dec user: a chart on the Incentive programs tab. UX review: weekly bars were invented and the reach list repeated the table,
  // so the tab shows what each live program returns: extra sales per ₹1 paid, the same formula as the Command Centre verdict
  // 8 Dec UX review: return per ₹1 = extra units since launch (Results by program: now − before, × SEs × days) × average order value ÷ payout so far.
  // No baseline → null ("Too early to measure"), never an estimate.
  P.vpProgRoi = () => { const progs = (P.vpProgs ? P.vpProgs() : []).filter((p) => p.status === 'Live' && p.mtd); const N = P.vpNat(); const n = N.ses.length, el = N.V.el || 20;
    const aov = sum(N.ses, (s) => s.gmv || 0) / Math.max(1, sum(N.ses, (s) => s.orders || 0));
    return progs.map((p) => { const b = PB[p.id]; if (!b || b.base == null) return { p, r: null }; const extra = (b.now - b.base) * n * el; return { p, r: extra > 0 ? extra * aov / p.mtd : 0 }; }); };
  P.vpTProgC = () => { const all = P.vpProgRoi(); const res = all.filter((x) => x.r != null); if (!all.length) return ''; const late = all.filter((x) => !res.includes(x)).map(({ p }) => esc(p.name)); // 8 Dec UX review: a return only where a before-launch baseline exists
    const rows = res.map(({ p, r }) => ({ l: p.name, v: r, paid: p.mtd, c: '#3d63b8', attr: `data-act="go" data-href="#/vpprogram/${p.id}"` })).sort((a, b) => b.v - a.v); let ri = 0;
    const rk = P.rankRows({ fmt: (v) => { const x = rows[ri++] || {}; return `₹${v.toFixed(1)} per ₹1 · ${v >= 3 ? 'Working' : v >= 1.5 ? 'Marginal' : 'Not working'}`; }, rows });
    return plain('Return by program', (res.length ? `<div class="vp-prr">${rk}</div>` : '') + note(`${res.length ? 'Extra sales: the extra units since launch in Results by program, at the average order value. ' : ''}${late.length ? `Too early to measure: ${late.join(', ')} (no sales baseline from before launch).` : ''}`)).replace('<section class="vp-ps"', '<section class="vp-ps vp-ovc"');
  };
  P.vpTPay = () => {
    const N = P.vpNat(); const all = roll(N.ses);
    const cnt = (v, k, id, tone) => (v ? `<button type="button" class="vp-lnum ${tone || ''}" data-act="vpSeL" data-k="${k}" data-cl="${id}">${v}</button>` : '<span class="vp-mu">0</span>');
    const cols = '<th class="num">SEs</th><th class="num" title="At or above weekly target: gate cleared">Met gate</th><th class="num" title="90 to 99% of weekly pace: likely to clear the gate">Near gate</th><th class="num" title="Below 90% of weekly pace">At risk</th><th class="num" title="Maximum this week if every SE clears the gate">Offered</th><th class="num" title="If the week closes at today’s pace: met + near gate">Projected</th><th class="num" title="Already earned: SEs who have cleared the gate">Earned</th><th class="num" title="Paid for last week (week 45), after the fair-workday gate">Paid last week</th>';
    const line = (r, id) => `<td class="num">${r.n}</td><td class="num">${cnt(r.met, 'met', id)}</td><td class="num">${cnt(r.pace, 'onpace9', id)}</td><td class="num">${cnt(r.risk, 'payrisk', id, 'neg')}</td><td class="num">${P.inr(r.offered)}</td><td class="num">${P.inr(r.proj)}</td><td class="num"><b>${P.inr(r.earned)}</b></td><td class="num">${P.inr(r.paid)}</td>`;
    const byCm = N.cl.map((c) => `<tr><td>${esc(c.cm)}</td><td>${esc(c.name)}</td>${line(roll(c.list), c.id)}</tr>`).join('');
    const tot = `<td><b>All India</b></td><td></td>${line(all, '').replace(/data-cl=""/g, 'data-cl=""')}`;
    const byCoh = COH.map(([nm, col, off]) => { const xs = N.ses.filter((s) => cohOf(s) === nm); return `<tr><td><span class="vp-cohp"><i style="background:${col}"></i>${nm}</span></td><td class="num">${P.inr(off)}</td>${line(roll(xs), '').replace(/data-act="vpSeL" data-k="(\w+)" data-cl=""/g, `data-act="vpSeL" data-k="$1" data-coh="${nm}"`)}</tr>`; }).join('');
    // 8 Dec (Incentives review): one insight naming where the week's gate misses sit, with one action
    // 8 Dec (charts): name the cluster with the most reward at risk in rupees, the same order as the cluster chart below
    const wc = N.cl.map((c) => ({ c, r: roll(c.list) })).sort((a, b) => (b.r.offered - b.r.proj) - (a.r.offered - a.r.proj))[0];
    const ai = wc && wc.r.risk ? aiStrip(`<b>${esc(wc.c.name)}</b> has the most of this week’s reward at risk, <b>${P.inr(wc.r.offered - wc.r.proj)}</b>, because ${wc.r.risk} of its ${wc.r.n} SEs are below 90% of their weekly pace.`, `<button type="button" class="btn sm" data-act="modal" data-n="vpNudgeCm" data-cls="${wc.c.id}" data-text="${esc(`${wc.r.risk} of your ${wc.r.n} SEs are at risk of missing this week’s gate. Who can still clear it by Sunday, and what help do they need?`)}">Nudge ${first(wc.c.cm)}</button>`) : '';
    const mp = monthPay(); const mrow = (l, v, sub, b) => `<div class="vp-rvt"><span>${l}</span><b class="num">${P.inr(v)}</b><small>${sub}</small></div>`;
    const month = plain('Payout this month', `<div class="vp-rvg">${mrow('Total', mp.tot, 'Programs plus weekly rewards')}${mrow('Incentive programs', mp.pr, 'Month to date, live programs')}${mrow('Weekly rewards paid', mp.paid, 'Week 45, after the fair-workday gate')}${mrow('Weekly rewards earned', mp.earned, 'Week 46 so far, paid on Monday')}</div>`);
    // 8 Dec user: "add charts to the Payouts and Programs tabs". UX review: one chart, this week's reward per cluster in the Overview's gate states
    // (cleared / near / at risk, same names and colours), at risk at the base so the bars compare on it, sorted by ₹ at risk like the AI line
    const lik = (r) => Math.max(0, r.proj - r.earned); const rsk = (r) => Math.max(0, r.offered - r.proj);
    const WS = [['Cleared the gate', '#5cb88e'], ['Near the gate', '#efa266'], ['At risk', '#d9534f']];
    const clW = N.cl.map((c) => ({ c, r: roll(c.list) })).sort((a, b) => rsk(b.r) - rsk(a.r));
    const clB = P.vbars({ h: 220, fmt: (v) => P.inr(v), label: 'Weekly reward by cluster: at risk, near the gate and cleared the gate', series: WS.map(([l, c]) => ({ l, c })), items: clW.map(({ c, r }) => ({ l: c.name.replace(/ (\S+)$/, '\u00a0$1'), tl: `${c.name} · ${r.risk} of ${r.n} SEs at risk`, parts: [r.earned, lik(r), rsk(r)], act: `data-act="vpSeL" data-k="payrisk" data-cl="${c.id}"` })) });
    const charts = plain('Weekly reward by cluster', `<div class="vp-ovsc">${clB}</div>`).replace('<section class="vp-ps"', '<section class="vp-ps vp-ovc"');
    return `${ai}${charts}${month}${plain('By CM', tbl('<th>CM</th><th>Cluster</th>' + cols, byCm, tot))}${plain('By cohort', tbl('<th>Cohort</th><th class="num">Offered per SE</th>' + cols, byCoh))}${note('Week 46 (9 to 15 Nov), open. Gate state uses each SE’s pace against their weekly target. Weekly amounts per cohort and last week’s paid figures are prototype sample data; cohorts outside North Cluster 1 are sample assignments.')}`;
  };
  // extra SE lists for the payout counts (read-only drawer from the CM & Team module)
  const seL0 = P.A.vpSeL; P.A.vpSeL = (d) => { if (d.coh) { P.S.drawer = { n: 'vpPaySeD', k: d.k, coh: d.coh }; return; } if (['met', 'onpace9', 'payrisk'].includes(d.k)) { P.S.drawer = { n: 'vpPaySeD', k: d.k, cl: d.cl || '' }; return; } return seL0 && seL0(d); };
  P.drawers.vpPaySeD = (d) => { const N = P.vpNat(); const K = { met: ['Cleared this week’s gate', 'met'], onpace9: ['Near the gate this week', 'pace'], payrisk: ['At risk this week', 'risk'] }[d.k] || ['SEs', 'risk'];
    const xs = N.ses.filter((s) => stOf(s) === K[1] && (!d.cl || s.cl === d.cl) && (!d.coh || cohOf(s) === d.coh)).sort((a, b) => a.pace - b.pace); const c = d.cl ? N.cl.find((z) => z.id === d.cl) : null;
    return { title: `${K[0]}${c ? ' · ' + esc(c.cm) : d.coh ? ' · ' + esc(d.coh) : ''}`, sub: `${xs.length} SEs · read-only`, wide: true,
      body: `<div class="list vp-dwl">${xs.slice(0, 40).map((s) => `<div class="li" data-act="vpSe" data-id="${s.id}">${P.av(s.name, s.photo || null, 'sm')}<div class="lm"><div class="lt"><b>${esc(s.name)}</b></div><div class="ls">${esc(s.cm)} · ${esc(cohOf(s))} cohort</div></div><span class="vp-mu vp-nw">${pct0(s.pace)} of pace · ${P.inr(offerOf(cohOf(s)))}</span></div>`).join('') || '<p class="vp-mu">No SEs.</p>'}</div>${xs.length > 40 ? note(`Showing 40 of ${xs.length}.`) : ''}`,
      foot: `<span class="sp"></span>${c ? `<button class="btn primary" data-act="vpText" data-cl="${c.id}">Message ${first(c.cm)}</button>` : '<button class="btn" data-act="close" data-w="drawer">Close</button>'}` }; };

  /* ================= RM-06 · Executive review: before and after ================= */
  P.vpEbr = () => {
    const N = P.vpNat(); const T = N.V.T; const n = N.ses.length;
    const camps = (S.camps || []).filter((m) => m.status === 'Live' || m.status === 'Ended');
    const past = P.vpPast ? P.vpPast() : []; const acts = S.acts || [];
    const fmt = (v, u) => (v == null ? null : u === '%' ? pct0(v) : u === '₹' ? P.inr(v) : u === 'c' ? P.num(v) : dec(v));
    const R = [];
    camps.slice(0, 2).forEach((m, i) => R.push({ t: m.name, k: 'Campaign', scope: m.scope === 'National' ? 'All India' : (m.cls || []).join(', '), start: m.start, ml: i ? 'Active customers' : 'Partnr GMV per SE', u: i ? 'c' : '₹', b: i ? 1840 : 3150, a: i ? 1985 : 3620, s: 1 }));
    (P.vpProgs ? P.vpProgs() : []).filter((p) => p.status === 'Live').forEach((p) => R.push(p.id === 'VPP-5' ? { t: 'Order incentive', k: 'Incentive', scope: 'All India', start: '5 Oct', ml: 'Orders per SE a day', u: 'n', b: 3.1, a: 3.6, s: 1 } : { t: 'Partnr brand GMV milestones', k: 'Incentive', scope: 'All India', start: '12 Oct', ml: 'Partnr GMV share', u: '%', b: null, a: T.partnr / Math.max(1, T.gmv), why: 'No Partnr GMV history before launch in the prototype data.' }));
    past.forEach((x) => R.push({ t: x.t, k: 'Intervention', scope: (H.rowById(x.cl) || {}).name || x.cl, start: x.when, ml: x.ml, u: '%', b: x.from, a: x.to, lower: x.lower }));
    acts.forEach((x) => R.push({ t: x.t, k: 'Intervention', scope: (H.rowById(x.cl) || {}).name || x.cl, start: 'Today', ml: x.ml || 'Metric', u: '%', b: x.base, a: null, why: `Too early: review ${String(x.due || '').toLowerCase()}.` }));
    const rows = R.map((r) => { const ch = r.b != null && r.a != null ? r.a / r.b - 1 : null; const good = ch == null ? null : r.lower ? ch < 0 : ch > 0;
      return `<tr><td><b>${esc(r.t)}</b></td><td><span class="vp-tag ${r.k === 'Campaign' ? 'info' : r.k === 'Incentive' ? 'pos' : ''}">${r.k}</span></td><td>${esc(r.scope)}</td><td>${esc(r.start)}</td><td>${esc(r.ml)}</td><td class="num">${r.b != null ? fmt(r.b, r.u) : NA(r.why || '')}</td><td class="num">${r.a != null ? fmt(r.a, r.u) : NA(r.why || '')}</td><td class="num">${ch != null ? `<span class="${good ? 'pos' : 'neg'}">${signed(ch)}</span>` : '—'}</td></tr>`; }).join('');
    // weekly trend: GMV per SE, orders per SE and active customers, 8 weeks, with start markers (earlier weeks are sample data)
    const wk = ['W39', 'W40', 'W41', 'W42', 'W43', 'W44', 'W45', 'W46'];
    const gpse = T.gmv / Math.max(1, n) / Math.max(1, (N.V.el || 20) / 7); const ser = (end, seed, k) => wk.map((w, i) => (i === 7 ? end : end * (0.86 + i * 0.018 + rnd(seed + i, -0.03, 0.03)) * (k || 1)));
    const S1 = ser(gpse, 'gp'), S2 = ser(sum(N.ses, (s) => s.orders) / Math.max(1, n) / Math.max(1, (N.V.el || 20) / 7), 'op');
    const W = 1100, Hh = 240, pl = 24, pr = 24, pt = 26, pb = 28; const X = (i) => pl + i * (W - pl - pr) / 7; const Yn = (s) => (v) => { const lo = Math.min(...s) * 0.95, hi = Math.max(...s) * 1.03; return pt + (1 - (v - lo) / (hi - lo)) * (Hh - pt - pb); };
    const line = (s, col, dash) => { const Y = Yn(s); return `<path d="${s.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ')}" fill="none" stroke="${col}" stroke-width="2.2"${dash ? ' stroke-dasharray="5 4"' : ''}/>${s.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="3" fill="#fff" stroke="${col}" stroke-width="1.6"><title>${wk[i]}: ${col === '#163a7f' ? P.inr(v) : dec(v)}</title></circle>`).join('')}`; };
    const marks = [[2, 'Order incentive'], [3, 'Partnr milestones'], [6, 'Win-back campaign']];
    const chart = `<div class="cc5 vp-dc vp-ebc"><svg viewBox="0 0 ${W} ${Hh}" class="vp-trc" role="img" aria-label="GMV per SE and orders per SE by week, with program start markers">${marks.map(([i, l]) => `<line x1="${X(i)}" x2="${X(i)}" y1="${pt - 8}" y2="${Hh - pb}" stroke="#c9d3ea" stroke-dasharray="3 3"/><text x="${X(i) + 4}" y="${pt - 10}" font-size="11" fill="#6d7794">${l}</text>`).join('')}${line(S1, '#163a7f')}${line(S2, '#e8a33a', 1)}${wk.map((w, i) => `<text x="${X(i)}" y="${Hh - 8}" text-anchor="middle" font-size="11" fill="#6d7794">${w}</text>`).join('')}</svg>
      <div class="vp-trk"><span><i class="cm"></i>GMV per SE a week</span><span><i class="or"></i>Orders per SE a week</span><span class="vp-mu">Weeks before W46 are prototype sample data</span></div></div>`;
    return plain('Before and after', tbl('<th>What changed</th><th>Type</th><th>Scope</th><th>Started</th><th>Measured on</th><th class="num">Before</th><th class="num">After</th><th class="num">Change</th>', rows, '', 'vp-bat')) + note('Before = the 4 weeks before the start; after = since the start. Campaign figures are prototype sample data; intervention figures are the recorded metric at assignment and review. Changes show association only.') + plain('Weekly trend', chart);
  };

  /* ================= RM-10 · Data health + header indicator ================= */
  P.vpDH = () => { const N = P.vpNat({ all: true }); const C = [];
    Object.entries(D.freshness || {}).forEach(([k, f]) => { if (!f.ok) C.push({ g: 'Missing or delayed feeds', t: `${f.label}: last sync ${f.at}`, d: f.note || 'Delayed', aff: k === 'calls' ? 'Call counts, call summaries, coaching follow-through' : 'Metrics fed by this source', sev: 'high' }); });
    const oNo = (D.orders || []).filter((o) => !o.se); if (oNo.length) C.push({ g: 'Unmapped records', t: `${P.num(oNo.length)} of ${P.num(D.orders.length)} orders have no SE`, d: `${P.inr(sum(oNo, (o) => o.amount || 0))} of order value is not credited to any SE (North Cluster 1)`, aff: 'SE GMV and pace, incentive earned, SEs on target pace', sev: 'high' });
    const mNo = (D.mechanics || []).filter((m) => !m.se); if (mNo.length) C.push({ g: 'Unmapped records', t: `${P.num(mNo.length)} of ${P.num(D.mechanics.length)} customers have no SE`, d: 'Customers in the book with no assigned SE (North Cluster 1)', aff: 'Active customers per SE, lapsing customers, follow-ups', sev: 'med' });
    const roster = sum(N.cl, (c) => new Set(c.list.map((s) => s.store)).size), cc = N.V.T.stores; const newSt = 6;
    C.push(roster === cc ? { g: 'Dark-store counts', t: `Roster and Command Centre agree: ${roster} dark stores`, d: 'SE roster, capacity and Command Centre use the same count', aff: '—', sev: 'ok' } : { g: 'Dark-store counts', t: `Roster ${roster} vs Command Centre ${cc}`, d: 'Counts differ', aff: 'SEs per store, coverage', sev: 'high' });
    C.push({ g: 'Dark-store counts', t: `December target sheet lists ${newSt} dark stores not on the roster yet`, d: 'New stores in North Cluster 2 (3), Maharashtra (2) and Ahmedabad (1)', aff: 'December target allocation, SEs per store from 1 Dec', sev: 'med' });
    [['Partnr GMV history before 12 Oct', 'Partnr milestone program baseline'], ['Weekly app usage per SE', 'SE app adoption (only check-ins are counted)'], ['First-response time on escalations', 'Issue response time (sample values shown)']].forEach(([t, aff]) => C.push({ g: 'Missing baselines', t, d: 'Not captured in the current data', aff, sev: 'med' }));
    return C; };
  P.vpDataHealth = () => { const C = P.vpDH(); const issues = C.filter((x) => x.sev !== 'ok'); const groups = [...new Set(C.map((x) => x.g))];
    const ai = aiStrip(`<b>${issues.length} data ${issues.length === 1 ? 'issue' : 'issues'}.</b> ${issues.filter((x) => x.sev === 'high').length} affect numbers on this dashboard today (${issues.filter((x) => x.sev === 'high').map((x) => esc(x.t.split(':')[0])).join('; ')}), so read those figures as partial. The metrics each one touches are listed beside it.`);
    return ai + groups.map((g) => plain(g, tbl('<th>Check</th><th>Detail</th><th>Metrics affected</th><th>Status</th>', C.filter((x) => x.g === g).map((x) => `<tr><td><b>${esc(x.t)}</b></td><td>${esc(x.d)}</td><td>${esc(x.aff)}</td><td><span class="tmx-pri ${x.sev === 'ok' ? 'ok' : x.sev === 'high' ? 'crit' : 'high'}">${x.sev === 'ok' ? 'OK' : x.sev === 'high' ? 'Affects numbers' : 'Watch'}</span></td></tr>`).join('')))).join('') + note('Order and customer mapping checks run on North Cluster 1 live data. Other clusters are prototype sample data and are not checked.');
  };
  P.A.vpDataD = () => { P.S.drawer = { n: 'vpDataDD' }; };
  P.drawers.vpDataDD = () => { const C = P.vpDH(); const is = C.filter((x) => x.sev !== 'ok');
    return { title: 'Data status', sub: `Updated ${esc(D.nowL || '')}`, wide: true,
      body: `<div class="hm-dw-ai">${ic('sparkle', 14)}<span><b>${is.length} ${is.length === 1 ? 'issue' : 'issues'}.</b> ${is.filter((x) => x.sev === 'high').length} affect numbers you see today.</span></div>
        <div class="list vp-dwl">${is.map((x) => `<div class="li"><div class="lm"><div class="lt"><b>${esc(x.t)}</b></div><div class="ls">Affects: ${esc(x.aff)}</div></div><span class="tmx-pri ${x.sev === 'high' ? 'crit' : 'high'}">${x.sev === 'high' ? 'Affects numbers' : 'Watch'}</span></div>`).join('')}</div>`,
      foot: `<button class="btn" data-act="drawer" data-n="freshness">Feed freshness</button><span class="sp"></span><button class="btn primary" data-act="go" data-href="#/vpreports?tab=health">Open data health</button>` }; };
  P.after && P.after.push(() => { if (!(P.role && P.role() === 'vp')) return; const f = document.querySelector('header.top2 .fresh2'); if (!f || f.parentNode.querySelector('.vp-dsi')) return;
    const is = P.vpDH().filter((x) => x.sev !== 'ok'); const hi = is.filter((x) => x.sev === 'high').length;
    const b = document.createElement('button'); b.type = 'button'; b.className = `vp-dsi ${hi ? 'w' : 'ok'}`; b.setAttribute('data-act', 'vpDataD'); b.title = 'Data status: missing feeds, unmapped records, store counts';
    b.innerHTML = `<i></i>${is.length ? `${is.length} data ${is.length === 1 ? 'issue' : 'issues'}` : 'Data OK'}`; f.parentNode.insertBefore(b, f); });

  /* ================= Sales & Business Analytics (25 Nov rework) =================
     Six tabs: Revenue & forecast · Territories · Customers · Brands & categories (with the pitch funnel) · Order health ·
     Opportunities & risks. One value per cell, headings without subtitles, period-aware where the data allows. */
  const kc = (l, v, sub, tone) => `<div class="cc5 c5-kpi vp-mk ${tone || ''}"><div class="c5-kh"><span>${l}</span></div><div class="c5-hero"><b class="num">${v}</b></div><div class="vp-mks">${sub}</div></div>`;
  const tt = (t) => `<h3 class="vp-tth">${t}</h3>`;
  const perL = () => { const p = P.per(); return { cur: p.cur, label: p.cur === 'mtd' ? 'MTD' : p.label, cmpL: p.cur === 'today' ? 'vs same time yesterday' : p.cmpL || 'vs previous period' }; };
  const stTag = (p) => (p >= 1.05 ? ['Ahead', 'ok'] : p >= 0.97 ? ['On track', 'ok'] : p >= 0.9 ? ['Slightly behind', 'med'] : p >= 0.75 ? ['Behind', 'high'] : ['Far behind', 'crit']);
  const tag = (p) => `<span class="tmx-pri ${stTag(p)[1]}">${stTag(p)[0]}</span>`;
  const sgn = (v) => `<span class="${v < 0 ? 'neg' : ''}">${signed(v)}</span>`;

  // ---- shared: plan for every sales metric (NC1 targets per SE, scaled to the selection through its GMV plan) ----
  const planOf = (N) => { const T = N.V.T, el = N.V.el, md = N.V.md; const real = D.ses || []; const tg = (k) => sum(real, (s) => (s.target || {})[k] || 0);
    const r = (k) => tg(k) / Math.max(1, tg('gmv')); const xs = T.exp / Math.max(1, T.month); const rows = N.V.rows;
    const orders = sum(rows, (x) => x.orders), nr = sum(rows, (x) => x.newc + x.react);
    const mk = (k, l, act, monthT, fmt, why) => { const exp = monthT * xs; const pace = act / Math.max(1e-9, exp); return { k, l, act, exp, month: monthT, pace, fc: act / Math.max(0.5, el) * md, fmt, why }; };
    const M = [
      mk('gmv', 'GMV', T.gmv, T.month, P.inr),
      mk('partnr', 'Partnr GMV', T.partnr, T.month * r('partnr'), P.inr),
      mk('orders', 'Orders', orders, T.month * r('orders'), (v) => P.num(Math.round(v))),
      mk('nr', 'New + reactivated customers', nr, T.month * (r('newc') + r('react')), (v) => P.num(Math.round(v))),
    ];
    const aovT = T.month / Math.max(1, T.month * r('orders')); const aov = T.gmv / Math.max(1, orders);
    M.push({ k: 'aov', l: 'Average order value', act: aov, exp: aovT, month: aovT, pace: aov / aovT, fc: aov, fmt: P.inr, flat: 1 });
    return { M, orders, nr, aov }; };
  // shared: category and brand matrix values, so Revenue & forecast and Brands & categories agree
  const BR = [['Partnr', 0.18], ['Castrol', 0.2], ['Motul', 0.12], ['Gulf', 0.09], ['Bosch', 0.11], ['Minda', 0.08], ['Others', 0.22]];
  const CT = [['Engine oil', 0.34], ['Brake pads & shoes', 0.16], ['Chain kits', 0.13], ['Filters', 0.1], ['Spark plugs', 0.07], ['Batteries', 0.12], ['Lighting', 0.08]];
  const mxData = (N, mode) => { const list = mode === 'brand' ? BR : CT; const nc1P = sum(D.ses, (s) => s.p.mtd.partnr) / Math.max(1, sum(D.ses, (s) => s.p.mtd.gmv));
    const mix = (c) => { let m = list.map(([n, sh]) => [n, sh * rnd(c.id + mode + n, 0.8, 1.2)]); const t = sum(m, (x) => x[1]); m = m.map(([n, v]) => [n, v / t]);
      if (mode === 'brand') { const ps = c.partnr / Math.max(1, c.gmv); const o = m.filter((x) => x[0] !== 'Partnr'); const ot = sum(o, (x) => x[1]); m = [['Partnr', ps]].concat(o.map(([n, v]) => [n, v / ot * (1 - ps)])); m.sort((a, b) => list.findIndex((x) => x[0] === a[0]) - list.findIndex((x) => x[0] === b[0])); } return m; };
    const g0 = (c) => (c.pp ? c.pg / c.pp - 1 : c.growth);
    const cl = N.cl; const M = cl.map((c) => ({ c, m: mix(c) }));
    const rows = list.map(([n], i) => { const vals = M.map((x) => ({ v: x.m[i][1] * x.c.pg, d: g0(x.c) + rnd(x.c.id + mode + n + 'g', -0.07, 0.07) })); const tv = sum(vals, (z) => z.v); const td = sum(vals, (z) => z.v * z.d) / Math.max(1, tv); return { n, vals, tv, td, dv: tv - tv / (1 + td) }; });
    const tot = { v: sum(cl, (c) => c.pg), d: sum(cl, (c) => c.pg * g0(c)) / Math.max(1, sum(cl, (c) => c.pg)), cl: cl.map((c) => ({ v: c.pg, d: g0(c) })) };
    return { list, rows, tot, cl }; };

  // ---- Revenue & forecast: verdict → plan vs actual → where → why → trajectory ----
  const MON = 'November';
  const aRev = (N) => { const T = N.V.T, el = N.V.el, md = N.V.md; const pr = perL(); const PL = planOf(N);
    const left = md - el, runNow = T.gmv / Math.max(0.5, el), need = (T.month - T.gmv) / Math.max(0.5, left), fgap = T.proj - T.month, sgap = T.gmv - T.exp;
    const dayN = Math.ceil(el);
    // 1 · verdict
    const per = pr.cur !== 'mtd' && T.pp ? `<span class="vp-vpc">${esc(pr.label)}: <b>${P.inr(T.pg)}</b> <span class="${T.pg < T.pp ? 'neg' : ''}">${signed(T.pg / T.pp - 1)}</span> ${esc(pr.cmpL)}</span>` : '';
    const st = stTag(T.pace); const fst = stTag(T.projPct);
    const pctW = (v) => `${clamp(v / Math.max(1, T.month) * 100, 0, 100).toFixed(2)}%`;
    const track = `<div class="vp-vtr" role="img" aria-label="Month progress: ${P.inr(T.gmv)} sold, ${P.inr(T.exp)} expected by today, forecast ${P.inr(T.proj)} of ${P.inr(T.month)}">
      <div class="vp-vtb"><i class="fc" style="width:${pctW(T.proj)}"></i><i class="ac" style="width:${pctW(T.gmv)}"></i><u style="left:${pctW(T.exp)}"></u></div>
      <div class="vp-vtl"><span style="left:${pctW(T.gmv)}" class="a">Sold ${P.inr(T.gmv)}</span><span style="left:${pctW(T.exp)}" class="e">Expected by today ${P.inr(T.exp)}</span><span style="left:${pctW(T.proj)}" class="f">Forecast ${P.inr(T.proj)}</span><span class="t">Target ${P.inr(T.month)}</span></div></div>`;
    const by = N.cl.map((c) => ({ c, g: c.proj - c.month })); const neg = by.filter((x) => x.g < 0).sort((a, b) => a.g - b.g), pos = by.filter((x) => x.g > 0).sort((a, b) => b.g - a.g);
    const names = (xs) => xs.slice(0, 2).map((x) => esc(x.c.name)).join(' and ');
    const verdict = fgap < 0
      ? `<b>At today’s rate ${MON} closes ${P.inr(-fgap)} (${pct0(-fgap / T.month)}) short of target.</b> ${neg.length ? `${names(neg)} make up ${P.inr(-sum(neg.slice(0, 2), (x) => x.g))} of the ${P.inr(-sum(neg, (x) => x.g))} shortfall across clusters behind target` : ''}${pos.length ? `; ${names(pos)} are ${P.inr(sum(pos.slice(0, 2), (x) => x.g))} ahead.` : '.'}`
      : `<b>At today’s rate ${MON} closes ${P.inr(fgap)} above target.</b> ${pos.length ? `${names(pos)} are carrying it.` : ''}`;
    // 4 Dec user: Revenue head follows the design system: DS KPI cards (icon chip, number, one chip, one footer line), a progress card and a one-line AI strip
    const short = fgap < 0 ? `<b>At today’s rate ${MON} closes ${P.inr(-fgap)} (${pct0(-fgap / T.month)}) short of target.</b>${neg.length ? ` ${names(neg)} are furthest behind pace and carry most of the gap.` : ''}` : `<b>At today’s rate ${MON} closes ${P.inr(fgap)} above target.</b>${pos.length ? ` ${names(pos)} lead.` : ''}`;
    // 4 Dec user: the four KPI cards of the agreed Revenue tab, in the CM Overview card style (number / target, pace word, change in plain colour)
    const kk = (o) => P.kpiCard(Object.assign({ chip: '' }, o)).replace('cc5 c5-kpi s3', 'cc5 c5-kpi ov-k');
    const kw = (bad, t) => `<span class="ov-kw ${bad ? 'neg' : ''}">${t}</span>`; const kc = (cur, prev, t, inv) => `<span class="ov-kchg" title="${esc(t)}">${P.dl(P.chg(cur, prev), '', inv)}</span>`; const kt = (v) => `<small class="ov-kt">/ ${v}</small>`;
    const netG = T.gmv - T.prev;
    const kpis = `<section class="vp-pulse ov"><div class="vp-k4">
      ${kk({ l: 'Revenue earned', icon: 'rupee', v: `${P.inr(T.gmv)}${kt(P.inr(T.month))}`, foot: [kw(T.pace < 0.97, T.pace < 0.97 ? 'Behind pace' : 'On pace'), kc(T.gmv, T.exp, `Expected by today: ${P.inr(T.exp)}`)] })}
      ${kk({ l: 'Month-end forecast', icon: 'trendup', v: `${P.inr(T.proj)}${kt(P.inr(T.month))}`, foot: [kw(T.projPct < 0.95, T.projPct >= 1 ? 'Above target' : T.projPct >= 0.95 ? 'Slightly short' : 'Short of target'), kc(T.proj, T.month, `Target: ${P.inr(T.month)}`)] })}
      ${kk({ l: 'Needed a day', icon: 'activity', v: `${P.inr(need)}${kt('day')}`, foot: [kw(need > runNow * 1.03, need > runNow * 1.03 ? 'Faster than now' : 'Within reach'), kc(need, runNow, `Today’s run rate: ${P.inr(runNow)} a day`, true)] })}
      ${kk({ l: 'Growth on last month', icon: 'chart', v: `${netG >= 0 ? '+' : '−'}${P.inr(Math.abs(netG))}`, foot: [kw(netG < 0, netG >= 0 ? 'Up on last month' : 'Down on last month'), kc(T.gmv, T.prev, `Same days last month: ${P.inr(T.prev)}`)] })}
    </div></section>`;
    const hero = `${aiStrip(short, `<button type="button" class="btn sm" data-act="go" data-href="#/vpanalytics?tab=territory">See territories</button>`)}${kpis}<section class="cc5 vp-vh vp-vtc"><div class="vp-vhh"><h3>Month progress</h3></div>${track}</section>`;
    // 2 · plan vs actual by metric
    const sc = `<div class="vp-tw"><table class="c5-t vp-t vp-pva"><thead><tr><th>Metric</th><th class="num">Expected by today</th><th class="num">Actual</th><th class="num">Pace</th><th class="num">Month target</th><th class="num">Forecast</th><th>Status</th></tr></thead><tbody>
      ${PL.M.map((m) => `<tr><td><b>${m.l}</b></td><td class="num">${m.fmt(m.exp)}</td><td class="num"><b>${m.fmt(m.act)}</b></td><td class="num">${pct0(m.pace)}</td><td class="num">${m.flat ? `${m.fmt(m.month)} plan` : m.fmt(m.month)}</td><td class="num">${m.flat ? '—' : m.fmt(m.fc)}</td><td>${m.flat ? `<span class="tmx-pri ${m.pace >= 0.97 ? 'ok' : 'med'}">${m.pace >= 1 ? 'Above plan' : 'Below plan'}</span>` : tag(m.pace)}</td></tr>`).join('')}</tbody></table></div>`;
    const plan = plain('Plan vs actual', sc + note('Expected by today = month target × share of selling days gone. Targets outside North Cluster 1 are scaled from its plan; prototype data.'));
    // 3 · where the gap comes from: each cluster's month-end forecast against its own target
    const mxB = Math.max(1, ...N.cl.map((c) => Math.max(c.month, c.proj))) * 1.04; const pw = (v) => `${(v / mxB * 100).toFixed(2)}%`;
    const where = `<section class="cc5 vp-dc vp-wh"><div class="c5-h"><div class="c5-ht"><h3>Where the gap comes from</h3></div></div>
      <div class="vp-bl-lg"><span><i class="f"></i>Month-end forecast</span><span><i class="t"></i>Target</span><span><i class="s"></i>Shortfall</span></div>
      <div class="vp-blh"><span>Cluster</span><span>Forecast against month target</span><span class="num">Forecast / target</span><span class="num">Gap</span></div>
      ${by.slice().sort((a, b) => a.g - b.g).map((x) => { const c = x.c; return `<a class="vp-blr" href="#/vpanalytics?tab=territory&cl=${c.id}" title="${esc(c.name)}: pace ${pct0(c.pace)}; forecast ${P.inr(c.proj)} = ${P.inr(c.gmv)} so far ÷ ${dec(el)} days × ${md}">
        <span><b>${esc(c.name)}</b></span>
        <span class="vp-blb"><i class="f" style="width:${pw(Math.min(c.proj, c.month))}"></i>${c.proj < c.month ? `<i class="s" style="left:${pw(c.proj)};width:${pw(c.month - c.proj)}"></i>` : `<i class="x" style="left:${pw(c.month)};width:${pw(c.proj - c.month)}"></i>`}<u style="left:${pw(c.month)}"></u></span>
        <span class="num">${P.inr(c.proj)} <em>/ ${P.inr(c.month)}</em></span><span class="num ${x.g < 0 ? 'neg' : ''}">${x.g < 0 ? '−' : '+'}${P.inr(Math.abs(x.g))}</span></a>`; }).join('')}
      <p class="vp-blt">All India: ${fgap < 0 ? `<b>${P.inr(-fgap)} short</b> of the ${P.inr(T.month)} target` : `<b>${P.inr(fgap)} above</b> the ${P.inr(T.month)} target`} (forecast ${P.inr(T.proj)}). Clusters behind add up to −${P.inr(-sum(neg, (x) => x.g))}; clusters ahead make up +${P.inr(sum(pos, (x) => x.g))}.</p>
      ${note('Forecast = sales so far ÷ selling days gone × selling days in the month, so it assumes today’s pace holds.')}</section>`;
    // 4 · why: what changed against the same days last month
    const real = D.ses || []; const nO = sum(real, (s) => s.p.mtd.orders || 0), nG = sum(real, (s) => s.p.mtd.gmv || 0), pO = sum(real, (s) => (s.p.pmtd || {}).orders || 0), pG = sum(real, (s) => (s.p.pmtd || {}).gmv || 0);
    const aovRatio = nO && pO && pG ? (nG / nO) / (pG / pO) : 1; const aovPrev = PL.aov / aovRatio; const ordPrev = T.prev / Math.max(1, aovPrev);
    const effO = (PL.orders - ordPrev) * aovPrev, effA = (PL.aov - aovPrev) * PL.orders, net = T.gmv - T.prev;
    // small multiples: each metric gets its own y-axis (rupees and counts can't share one), bars in the CM dashboard style
    const nice = (v) => { const e = Math.pow(10, Math.floor(Math.log10(v))); const f = v / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; };
    const tkF = (v) => P.inr(v).replace(/\.0+(?=\s|$)/, '').replace(/(\.\d)0(?=\s|$)/, '$1');
    const ocP = (l, o, n, fmt, tf) => { const d = n / Math.max(1e-9, o) - 1; const top = nice(Math.max(o, n) * 1.12); const W = 166, H = 330, pl = 44, pb = 26, pt = 24, ch = H - pb - pt; const Y = (v) => pt + ch * (1 - v / top); const bw = 32, gx = pl + (W - pl - 2 * bw) / 3;
      const bar = (v, x, cls) => `<path d="M${x},${Y(0)} V${Y(v) + 8} Q${x},${Y(v)} ${x + 8},${Y(v)} H${x + bw - 8} Q${x + bw},${Y(v)} ${x + bw},${Y(v) + 8} V${Y(0)} Z" fill="url(#vg-${cls})"/><text x="${x + bw / 2}" y="${Y(v) - 7}" text-anchor="middle" class="vv ${cls}">${fmt(v)}</text>`;
      return `<div class="vp-vb"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(l)}: October ${fmt(o)}, November ${fmt(n)}">
        ${[0, 0.5, 1].map((t) => `<line x1="${pl}" x2="${W - 4}" y1="${Y(top * t)}" y2="${Y(top * t)}" class="${t ? 'gl' : 'bl'}"/><text x="${pl - 6}" y="${Y(top * t) + 4}" text-anchor="end" class="ax">${(tf || fmt)(top * t)}</text>`).join('')}
        <line x1="${pl}" x2="${pl}" y1="${pt - 6}" y2="${Y(0)}" class="bl"/>
        ${bar(o, gx, 'o')}${bar(n, gx * 2 - pl + bw, 'n')}
        <text x="${gx + bw / 2}" y="${H - 8}" text-anchor="middle" class="ax">Oct</text><text x="${gx * 2 - pl + bw + bw / 2}" y="${H - 8}" text-anchor="middle" class="ax">Nov</text></svg>
        <div class="vp-vbl"><span>${l}</span><span class="cap-p ${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? '▲' : '▼'} ${pct0(Math.abs(d))}</span></div></div>`; };
    const pairs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="vg-n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d63b8"/><stop offset="1" stop-color="#3d63b8" stop-opacity=".55"/></linearGradient><linearGradient id="vg-o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9c0ee"/><stop offset="1" stop-color="#a9c0ee" stop-opacity=".5"/></linearGradient></defs></svg><div class="vp-vbw">${ocP('GMV', T.prev, T.gmv, P.inr, tkF)}${ocP('Orders', ordPrev, PL.orders, (v) => P.num(Math.round(v)), (v) => (v >= 1000 ? `${String(+(v / 1000).toFixed(1))}K` : P.num(Math.round(v))))}${ocP('Average order value', aovPrev, PL.aov, P.inr, tkF)}</div><div class="vp-vlg"><span><i class="o"></i>October, same days</span><span><i class="n"></i>November</span></div>`;
    const why = `<section class="cc5 vp-dc vp-wh"><div class="c5-h"><div class="c5-ht"><h3>What changed vs last month</h3></div></div>
      <p class="vp-whl">GMV is ${net >= 0 ? 'up' : 'down'} <b>${P.inr(Math.abs(net))}</b> on the same days in October. ${effO >= 0 && effA < 0 ? 'More orders, but each one is smaller.' : effO < 0 && effA >= 0 ? 'Fewer orders, but each one is bigger.' : effO >= 0 ? 'More orders and bigger ones.' : 'Fewer orders and smaller ones.'}</p>
      ${pairs}<div class="vp-whk"><a class="btn sm" href="#/vporders">See orders</a><a class="btn sm" href="#/vpcustomers?tab=lifecycle">See customers</a><a class="btn sm" href="#/vpproducts?tab=brands">See Partnr share</a></div>${note('Same days in each month. Order value change uses North Cluster 1 live data; other clusters are prototype sample data.')}</section>`;
    // 5 · trajectory: one chart, cumulative or daily
    const view = S.revV || 'cum'; const w = Array.from({ length: dayN }, (_, i) => (i === dayN - 1 ? el - Math.floor(el) || 1 : 1) * (0.85 + (hsh('d' + i) % 30) / 100)); const tw = sum(w, (x) => x); const daily = w.map((x) => T.gmv * x / tw);
    const Wc = 1000, Hc = 280, pl = 64, pr2 = 120, top = 18, bot = 34; const X = (d) => pl + (Wc - pl - pr2) * d / md;
    let svg;
    if (view === 'cum') { let acc = 0; const act = daily.map((v) => (acc += v)); const mxV = Math.max(T.month, T.proj) * 1.06; const Y = (v) => top + (Hc - top - bot) * (1 - v / mxV);
      const pts = [[0, 0]].concat(act.map((v, i) => [Math.min(el, i + 1), v])); const path = pts.map(([d, v], i) => `${i ? 'L' : 'M'}${X(d).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
      svg = `${[0, 0.25, 0.5, 0.75, 1].map((f) => `<line x1="${pl}" x2="${Wc - pr2}" y1="${Y(mxV * f)}" y2="${Y(mxV * f)}" stroke="#eef1f6"/><text x="${pl - 10}" y="${Y(mxV * f) + 4}" text-anchor="end" class="ax">${P.inr(mxV * f)}</text>`).join('')}
        <path d="${path} L${X(el)},${Y(0)} L${X(0)},${Y(0)} Z" fill="#163a7f" opacity=".07"/>
        <line x1="${X(0)}" y1="${Y(0)}" x2="${X(md)}" y2="${Y(T.month)}" stroke="#9aa3b8" stroke-dasharray="5 5" stroke-width="1.5"/>
        <line x1="${X(el)}" y1="${Y(T.gmv)}" x2="${X(md)}" y2="${Y(T.proj)}" stroke="#e8a33a" stroke-dasharray="6 5" stroke-width="2"/>
        <path d="${[[0, 0]].concat(act.map((v, i) => [Math.min(el, i + 1), v * T.prev / Math.max(1, T.gmv)])).map(([d, v], i) => `${i ? 'L' : 'M'}${X(d).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')}" fill="none" stroke="#a9c0ee" stroke-width="2" stroke-linejoin="round"/>
        <path d="${path}" fill="none" stroke="#163a7f" stroke-width="2.6" stroke-linejoin="round"/>
        <line x1="${X(el)}" x2="${X(el)}" y1="${top}" y2="${Y(0)}" stroke="#c9d3ea" stroke-dasharray="2 3"/><text x="${X(el)}" y="${top - 4}" text-anchor="middle" class="ax">Today</text>
        <circle cx="${X(el)}" cy="${Y(T.gmv)}" r="5" fill="#163a7f" stroke="#fff" stroke-width="2"/><circle cx="${X(el)}" cy="${Y(T.exp)}" r="4" fill="#fff" stroke="#9aa3b8" stroke-width="2"/>
        <text x="${X(md) + 10}" y="${Y(T.month) + 4}" class="lb">Target ${P.inr(T.month)}</text><text x="${X(md) + 10}" y="${Y(T.proj) + (Math.abs(Y(T.proj) - Y(T.month)) < 16 ? 16 : 4)}" class="lb fc">Forecast ${P.inr(T.proj)}</text>
        ${[1, 5, 10, 15, 20, 25, md].filter((d, i, a) => d <= md && a.indexOf(d) === i).map((d) => `<text x="${X(d)}" y="${Hc - 10}" text-anchor="middle" class="ax">${d} Nov</text>`).join('')}`;
    } else { const planD = T.month / md; const mxV = Math.max(...daily, need, planD) * 1.18; const Y = (v) => top + (Hc - top - bot) * (1 - v / mxV); const bw = (Wc - pl - pr2) / md - 6;
      svg = `${[0, 0.5, 1].map((f) => `<line x1="${pl}" x2="${Wc - pr2}" y1="${Y(mxV * f)}" y2="${Y(mxV * f)}" stroke="#eef1f6"/><text x="${pl - 10}" y="${Y(mxV * f) + 4}" text-anchor="end" class="ax">${P.inr(mxV * f)}</text>`).join('')}
        ${daily.map((v, i) => { const part = i === dayN - 1 && el % 1; return `<rect x="${X(i) + 3}" y="${Y(v)}" width="${bw}" height="${Y(0) - Y(v)}" rx="3" fill="${part ? '#c9d3ea' : '#163a7f'}"><title>${i + 1} Nov: ${P.inr(v)}${part ? ' so far today' : ''}</title></rect>`; }).join('')}
        <line x1="${X(0)}" x2="${X(dayN)}" y1="${Y(planD)}" y2="${Y(planD)}" stroke="#9aa3b8" stroke-dasharray="5 5" stroke-width="1.5"/>
        <rect x="${X(dayN)}" y="${top}" width="${X(md) - X(dayN)}" height="${Y(0) - top}" fill="#f7f8fb"/><line x1="${X(dayN)}" x2="${X(md)}" y1="${Y(need)}" y2="${Y(need)}" stroke="#d9443a" stroke-dasharray="6 5" stroke-width="2"/>
        <text x="${X(md) + 10}" y="${Y(need) + 4}" class="lb ng">Needed ${P.inr(need)}</text><text x="${X(md) + 10}" y="${Y(planD) + (Math.abs(Y(planD) - Y(need)) < 16 ? 18 : 4)}" class="lb">Plan ${P.inr(planD)}</text>
        <text x="${(X(dayN) + X(md)) / 2}" y="${Y(0) - 12}" text-anchor="middle" class="ax">Days left</text>
        ${[1, 5, 10, 15, 20, 25, md].filter((d, i, a) => d <= md && a.indexOf(d) === i).map((d) => `<text x="${X(d - 1) + bw / 2 + 3}" y="${Hc - 10}" text-anchor="middle" class="ax">${d} Nov</text>`).join('')}`; }
    const sw = `<div class="pseg" role="tablist"><button type="button" class="${view === 'cum' ? 'on' : ''}" data-act="vpRevV" data-v="cum">Cumulative</button><button type="button" class="${view === 'day' ? 'on' : ''}" data-act="vpRevV" data-v="day">Daily</button></div>`;
    const lg = view === 'cum' ? `<span><i class="ln" style="background:#163a7f"></i>Actual</span><span><i class="ln d" style="border-color:#9aa3b8"></i>Target path</span><span><i class="ln d" style="border-color:#e8a33a"></i>Forecast at today’s rate</span><span><i class="dt"></i>Expected by today</span><span><i class="ln" style="background:#a9c0ee"></i>Same days last month</span>`
      : `<span><i class="sq" style="background:#163a7f"></i>Daily GMV</span><span><i class="sq" style="background:#c9d3ea"></i>Today so far</span><span><i class="ln d" style="border-color:#9aa3b8"></i>Plan a day</span><span><i class="ln d" style="border-color:#d9443a"></i>Needed a day from here</span>`;
    const traj = `<section class="cc5 vp-dc"><div class="vp-sth"><h3 class="vp-tth">Sales through the month</h3>${sw}</div><svg class="vp-trj" viewBox="0 0 ${Wc} ${Hc}" role="img" aria-label="${view === 'cum' ? 'Cumulative GMV against the target path and forecast' : 'Daily GMV against plan and the rate needed'}">${svg}</svg><div class="vp-lg2">${lg}</div></section>`;
    return `${hero}${traj}${plan}<div class="vp-g2e">${where}${why}</div>`; };
  P.A.vpRevV = (d) => { S.revV = d.v; };

  // ---- Territories: All India → cluster → city → dark store → SE, table or map ----
  const aTerr = (N, R) => { const cl = R.q.cl, city = R.q.ct, store = R.q.ds; const pr = perL(); const c0 = cl ? N.cl.find((c) => c.id === cl) : null;
    if (cl && !c0) return `<p class="vp-mu">This cluster is outside the current filter.</p>`;
    const fOf = (c) => c.pg / Math.max(1, c.gmv); const gOf = (c) => (c.pp ? c.pg / c.pp - 1 : c.growth);
    const agg = (xs, key) => { const by = {}; xs.forEach((s) => { const c = N.cl.find((z) => z.id === s.cl); const f = fOf(c); const k2 = s[key]; const b = (by[k2] = by[k2] || { id: k2, name: k2, city: s.city, mtd: 0, exp: 0, pg: 0, prev: 0, n: 0, g: gOf(c) }); b.mtd += s.gmv; b.exp += s.tgt; b.pg += s.gmv * f; b.prev += s.prev; b.n++; });
      return Object.values(by).map((b) => Object.assign(b, { pace: b.mtd / Math.max(1, b.exp), growth: pr.cur === 'mtd' ? (b.prev ? b.mtd / b.prev - 1 : b.g) : b.g })); };
    let rows, label, next, mapRows;
    if (!cl) { rows = N.cl.map((c) => ({ id: c.id, name: c.name, cm: c.cm, mtd: c.gmv, exp: c.exp, pg: c.pg, n: c.ses, pace: c.pace, growth: gOf(c) })); label = 'Cluster'; next = (r) => `#/vpanalytics?tab=territory&cl=${r.id}`; }
    else if (!city) { rows = agg(c0.list, 'city'); label = 'City'; next = (r) => `#/vpanalytics?tab=territory&cl=${cl}&ct=${encodeURIComponent(r.id)}`; }
    else if (!store) { rows = agg(c0.list.filter((s) => s.city === city), 'store'); label = 'Dark store'; next = (r) => `#/vpanalytics?tab=territory&cl=${cl}&ct=${encodeURIComponent(city)}&ds=${encodeURIComponent(r.id)}`; }
    else { rows = c0.list.filter((s) => s.store === store).map((s) => ({ id: s.id, name: s.name, se: s, mtd: s.gmv, exp: s.tgt, pg: s.gmv * fOf(c0), n: 1, pace: s.pace, growth: s.prev ? s.gmv / s.prev - 1 : 0 })); label = 'SE'; next = null; }
    const bc = [['All India', '#/vpanalytics?tab=territory']]; if (c0) bc.push([c0.name, `#/vpanalytics?tab=territory&cl=${cl}`]); if (city) bc.push([city, `#/vpanalytics?tab=territory&cl=${cl}&ct=${encodeURIComponent(city)}`]); if (store) bc.push([store, '']);
    const crumbs = '';
    const view = (S.terrView || 'table'); const canMap = label !== 'SE';
    const sw = canMap ? `<div class="pseg vp-vsw" role="tablist"><button type="button" class="${view === 'table' ? 'on' : ''}" data-act="vpTerrV" data-v="table">${ic('list', 14)}Table</button><button type="button" class="${view === 'map' ? 'on' : ''}" data-act="vpTerrV" data-v="map">${ic('pin', 14)}Map</button></div>` : '';
    const ttl = `<span class="vp-bc2">${bc.length > 1 ? bc.slice(0, -1).map(([l, h]) => `<a href="${h}">${esc(l)}</a><i>›</i>`).join('') : ''}<span>${label === 'Cluster' ? 'Clusters' : label === 'City' ? `Cities in ${esc(c0.name)}` : label === 'Dark store' ? `Dark stores in ${esc(city)}` : `SEs at ${esc(store)}`}</span></span>`;
    if (canMap && view === 'map' && P.vpStMap) {
      const base = !cl ? N.cl : [c0]; const sx = []; base.forEach((c) => { const by = {}; c.list.filter((s) => !city || s.city === city).forEach((s) => { const b = (by[s.store] = by[s.store] || { id: s.store, store: s.store, city: s.city, gmv: 0, tgt: 0, n: 0 }); b.gmv += s.gmv; b.tgt += s.tgt; b.n++; }); Object.values(by).forEach((b) => sx.push(Object.assign(b, { pace: b.gmv / Math.max(1, b.tgt) }))); });
      const pseudo = { id: !cl ? 'IN' : c0.id, name: !cl ? 'All India' : c0.name };
      return `${crumbs}<section class="cc5 vp-dc vp-stc"><div class="vp-sth">${tt(ttl)}${sw}</div>${P.vpStMap(pseudo, sx, stTag)}</section>`; }
    const uMax = Math.max(1, ...rows.map((r) => Math.max(r.mtd, r.exp))); const uf = (v) => (uMax >= 1e7 ? `₹${(v / 1e7).toFixed(2)} Cr` : `₹${(v / 1e5).toFixed(uMax >= 1e6 ? 2 : 1)} L`); // 3 Dec user: one unit per column
    const cols = [
      { k: 'name', l: label, r: (r) => (r.se ? `<span class="vp-who">${P.av(r.se.name, r.se.photo || null, 'sm')}<b>${esc(r.name)}</b></span>` : `<b>${esc(r.name)}</b>`) },
    ].concat(!cl ? [{ k: 'cm', l: 'CM', r: (r) => esc(r.cm) }] : [], label === 'SE' ? [] : [{ k: 'n', l: 'SEs', num: 1 }], [
      { k: 'mtd', l: 'GMV · MTD', num: 1, r: (r) => uf(r.mtd) },
      { k: 'exp', l: 'Expected by today', num: 1, r: (r) => uf(r.exp) },
      { k: 'gap', l: 'Gap', num: 1, v: (r) => r.mtd - r.exp, r: (r) => `${r.mtd < r.exp ? '−' : '+'}${uf(Math.abs(r.mtd - r.exp))}` },
      { k: 'pace', l: 'Pace', num: 1, tip: 'Month-to-date sales against what was expected by today', v: (r) => r.pace, r: (r) => pct0(r.pace) },
    ], pr.cur === 'mtd' ? [] : [{ k: 'pg', l: `GMV · ${pr.label}`, num: 1, r: (r) => P.inr(r.pg) }], [
      { k: 'growth', l: 'Growth', num: 1, tip: pr.cmpL, r: (r) => sgn(r.growth) },
      { k: 'st', l: 'Status', v: (r) => r.pace, r: (r) => tag(r.pace) },
    ]);
    const tbl = P.table({ id: `vp-terr3-${cl || 'in'}-${city || ''}-${store || ''}`, title: tt(ttl), tools: sw, rows, cols, noun: label.toLowerCase() + (rows.length === 1 ? '' : 's'), sort: { k: 'pace', d: 1 }, rowGo: next || undefined, rowAct: label === 'SE' ? { act: 'vpSe', args: (r) => ({ id: r.id }) } : undefined, noCols: true, export: true, exportIcon: true, pageSize: 25 });
    return `${crumbs}<section class="vp-ps vp-ttl">${tbl}${note('Expected by today = target × share of selling days gone. Status: Ahead 105%+, On track 97%+, Slightly behind 90%+, Behind 75%+, Far behind below 75%.')}</section>`; };
  P.A.vpTerrV = (d) => { S.terrView = d.v; };

  // ---- Customers: counts only; red only where the at-risk share is above India ----
  const LDEF = { active: 'Ordered in the last 30 days', new: 'First order this month', reactivated: 'Ordered this month after 60+ days without an order', firstpending: 'Signed up or visited, no order yet', atrisk: 'Ordering less often than usual; past their usual reorder gap', inactive: 'No order in 60+ days', neverordered: 'In the customer book, never ordered' };
  const LIFE = [['active', 'Active'], ['new', 'New'], ['reactivated', 'Reactivated'], ['firstpending', 'First order pending'], ['atrisk', 'At risk'], ['inactive', 'Dormant'], ['neverordered', 'Never ordered']];
  // one source for lifecycle counts by cluster: the Customers tab and campaign audiences both use it
  const lifeRows = (N) => { const base = {}; LIFE.forEach(([k]) => { const xs = (D.mechanics || []).filter((m) => m.life === k); base[k] = { n: xs.length, v: sum(xs, (m) => (m.gmv90 || 0) / 3) }; });
    return N.cl.map((c) => { const k2 = c.ses / Math.max(1, D.ses.length); const o = { c }; LIFE.forEach(([k]) => { const tilt = k === 'atrisk' || k === 'inactive' ? clamp(1.5 - c.pace * 0.5, 0.8, 1.3) : k === 'new' || k === 'reactivated' ? clamp(c.pace, 0.7, 1.3) : 1; o[k] = k === 'atrisk' && c.atrisk != null ? { n: c.atrisk, v: c.risk } : k === 'new' ? { n: c.newc, v: 0 } : k === 'reactivated' ? { n: c.react, v: 0 } : c.real ? base[k] : { n: Math.round(base[k].n * k2 * tilt), v: base[k].v * k2 * tilt }; }); o.tot = sum(LIFE, ([k]) => o[k].n); return o; }); };
  P.vpLife = () => { const out = {}; lifeRows(P.vpNat()).forEach((r) => { out[r.c.id] = r; }); return out; };
  const aCust = (N) => {
    const rows = lifeRows(N);
    const tot = {}; LIFE.forEach(([k]) => { tot[k] = { n: sum(rows, (r) => r[k].n), v: sum(rows, (r) => r[k].v) }; }); const all = sum(LIFE, ([k]) => tot[k].n); const natRisk = tot.atrisk.n / Math.max(1, all);
    const nrM = planOf(N).M.find((m) => m.k === 'nr'); const nrX = (c) => nrM.exp * c.exp / Math.max(1, N.V.T.exp);
    const kpis = `<div class="vp-k4">${kc('Active customers', P.num(tot.active.n), `${P.inr(tot.active.v)} a month`)}${kc('New + reactivated · MTD', P.num(tot.new.n + tot.reactivated.n), `${P.num(Math.round(nrM.exp))} expected by today · ${pct0(nrM.pace)} of pace`)}${kc('At risk', P.num(tot.atrisk.n), `${P.inr(tot.atrisk.v)} a month at stake`)}${kc('Dormant + never ordered', P.num(tot.inactive.n + tot.neverordered.n), 'Win-back and first-order pool')}</div>`;
    const tbl = `<div class="vp-tw"><table class="c5-t vp-t vp-eqt"><thead><tr><th>Cluster</th><th>CM</th>${LIFE.map(([k, l]) => `<th class="num" title="${esc(LDEF[k])}">${l}</th>`).join('')}<th>Acquisition</th></tr></thead><tbody>${rows.map((r) => `<tr class="vp-row" data-act="go" data-href="#/vpanalytics?tab=territory&cl=${r.c.id}"><td><b>${esc(r.c.name)}</b></td><td>${esc(r.c.cm)}</td>${LIFE.map(([kk]) => `<td class="num ${kk === 'atrisk' && r.atrisk.n / Math.max(1, r.tot) > natRisk + 0.02 ? 'neg' : ''}">${P.num(r[kk].n)}</td>`).join('')}<td title="${P.num(r.new.n + r.reactivated.n)} of ${P.num(Math.round(nrX(r.c)))} expected by today">${tag((r.new.n + r.reactivated.n) / Math.max(1, nrX(r.c)))}</td></tr>`).join('')}
      <tr class="vp-tot"><td><b>All India</b></td><td></td>${LIFE.map(([kk]) => `<td class="num">${P.num(tot[kk].n)}</td>`).join('')}<td>${tag(nrM.pace)}</td></tr></tbody></table></div>`;
    return `${kpis}${plain('Customer lifecycle by cluster', tbl + note('Acquisition = new + reactivated customers against what was expected by today. At risk is red where its share of the cluster’s customers is more than 2 points above India. Hover a column for its definition. Lifecycle labels follow the CM customer book and are not final; North Cluster 1 is live data.'))}`; };

  // ---- Brands & categories: one matrix (Sales by location style) + the pitch funnel ----
  const aBrand = (N) => { const mode = S.bxMode || 'category'; const pr = perL(); const X = mxData(N, mode); const cl = X.cl;
    const tone = (d) => (d <= -0.1 ? 'lo2' : d <= -0.05 ? 'lo' : d >= 0.05 ? 'hi' : '');
    const cellV = (v, d) => `<td class="vp-mx ${tone(d)}"><b>${P.inr(v)}</b><small class="${d <= -0.05 ? 'neg' : d >= 0.05 ? 'pos' : ''}">${d < 0 ? '▼' : '▲'} ${Math.round(Math.abs(d) * 100)}%</small></td>`;
    const rowsH = X.rows.map((r) => `<tr><td class="vp-mxp">${esc(r.n)}</td>${cellV(r.tv, r.td)}${r.vals.map((z) => cellV(z.v, z.d)).join('')}</tr>`).join('');
    const totRow = `<tr class="vp-mxtot"><td>Total</td>${cellV(X.tot.v, X.tot.d)}${X.tot.cl.map((z) => cellV(z.v, z.d)).join('')}</tr>`;
    const T = N.V.T; const PL = planOf(N); const pm = PL.M.find((m) => m.k === 'partnr'); const gm = PL.M[0]; const cats = mxData(N, 'category').rows.slice().sort((a, b) => b.td - a.td);
    const kpis = `<div class="vp-k4 vp-k3">${kc('Partnr share of GMV · MTD', pct0(T.partnr / Math.max(1, T.gmv)), `Plan ${pct0(pm.month / Math.max(1, gm.month))} · ${P.inr(T.partnr)} Partnr GMV`)}${kc('Fastest growing category', esc(cats[0].n), `<span class="pos">${signed(cats[0].td)}</span> ${esc(pr.cmpL)} · ${P.inr(cats[0].tv)}`)}${kc(cats[cats.length - 1].td < 0 ? 'Biggest decline' : 'Slowest growing category', esc(cats[cats.length - 1].n), `<span class="${cats[cats.length - 1].td < 0 ? 'neg' : ''}">${signed(cats[cats.length - 1].td)}</span> ${esc(pr.cmpL)} · ${P.inr(cats[cats.length - 1].tv)}`)}</div>`;
    const sw = `<div class="pseg" role="tablist"><button type="button" class="${mode === 'category' ? 'on' : ''}" data-act="vpBxM" data-v="category">Category</button><button type="button" class="${mode === 'brand' ? 'on' : ''}" data-act="vpBxM" data-v="brand">Brand</button></div>`;
    const mtx = `<div class="vp-mxw"><table class="vp-mxt"><thead><tr><th>${mode === 'brand' ? 'Brand' : 'Category'}</th><th>All</th>${cl.map((c) => `<th title="${esc(c.cm)}">${esc(c.name)}</th>`).join('')}</tr></thead><tbody>${totRow}${rowsH}</tbody></table></div>`;
    // pitch funnel: recommended → pitched → ordered, by CM (prototype sample data)
    const F = cl.map((c) => { const rec = Math.round(c.ses * 22 * (N.V.el / 10)); const pit = Math.round(rec * clamp(0.45 + (c.pace - 0.9) * 0.9 + rnd(c.id + 'pi', -0.05, 0.05), 0.3, 0.8)); const ord = Math.round(pit * clamp(0.28 + (c.pace - 0.9) * 0.6 + rnd(c.id + 'po', -0.04, 0.04), 0.15, 0.5)); return { c, rec, pit, ord }; });
    const FT = { rec: sum(F, (x) => x.rec), pit: sum(F, (x) => x.pit), ord: sum(F, (x) => x.ord) }; const pR = FT.pit / FT.rec, oR = FT.ord / Math.max(1, FT.pit);
    const fs = `<div class="vp-fun"><div><span class="vp-dl">Recommended to SEs</span><b>${P.num(FT.rec)}</b></div><i>${ic('right', 16)}<small>${pct0(pR)} pitched</small></i><div><span class="vp-dl">Pitched</span><b>${P.num(FT.pit)}</b></div><i>${ic('right', 16)}<small>${pct0(oR)} ordered</small></i><div><span class="vp-dl">Ordered</span><b>${P.num(FT.ord)}</b></div></div>`;
    const ft = `<div class="vp-tw"><table class="c5-t vp-t vp-eqt"><thead><tr><th>CM</th><th>Cluster</th><th class="num">Recommended</th><th class="num">Pitched</th><th class="num">Pitch rate</th><th class="num">Ordered</th><th class="num">Order rate</th></tr></thead><tbody>${F.sort((a, b) => a.ord / a.rec - b.ord / b.rec).map((x) => `<tr class="vp-row" data-act="go" data-href="#/vpcm/${x.c.id}?tab=field"><td>${esc(x.c.cm)}</td><td>${esc(x.c.name)}</td><td class="num">${P.num(x.rec)}</td><td class="num">${P.num(x.pit)}</td><td class="num ${x.pit / x.rec < pR - 0.08 ? 'neg' : ''}">${pct0(x.pit / x.rec)}</td><td class="num">${P.num(x.ord)}</td><td class="num ${x.ord / Math.max(1, x.pit) < oR - 0.06 ? 'neg' : ''}">${pct0(x.ord / Math.max(1, x.pit))}</td></tr>`).join('')}</tbody></table></div>`;
    return `${kpis}${plain(`Sales by ${mode} · ${pr.label}`, mtx + note(`Change is ${esc(pr.cmpL)}. Cells are tinted only for moves of 5% or more. Partnr share is from the shared records; other brand and category splits are prototype sample data.`), sw)}${plain('Pitch funnel', fs + ft + note('Recommended = AI product suggestions shown to SEs; pitched = marked as pitched on a visit; ordered = an order containing the product within 7 days. Prototype sample data.'))}`; };
  P.A.vpBxM = (d) => { S.bxMode = d.v; };

  // ---- Order health: fewer columns, red only well above India ----
  const aOrd = (N) => { const ord = D.orders || []; const nc1C = ord.length ? ord.filter((o) => o.status === 'Cancelled').length / ord.length : 0.05; const f0 = (c) => c.pg / Math.max(1, c.gmv);
    const rows = N.cl.map((c) => { const o = c.orders * f0(c); const canc = c.real ? nc1C : clamp(nc1C * rnd(c.id + 'cn', 0.8, 1.2) * (c.id === 'STH1' ? 2.1 : 1), 0.01, 0.2); const ret = sum(c.list, (s) => s.returnsPct) / Math.max(1, c.list.length);
      return { c, o, canc, ret, bursts: Math.round(rnd(c.id + 'bu', 0, 4) + (c.id === 'WST' ? 2 : 0)), wa: Math.round(o * 0.006), pick: Math.round(o * ret * 0.18) }; });
    const av = { canc: sum(rows, (r) => r.canc * r.o) / Math.max(1, sum(rows, (r) => r.o)), ret: sum(rows, (r) => r.ret) / rows.length, bursts: sum(rows, (r) => r.bursts) / rows.length };
    const hi = (v, a, min) => (v > a * 1.3 && (min == null || v >= min) ? 'neg' : '');
    const tbl = `<div class="vp-tw"><table class="c5-t vp-t vp-eqt"><thead><tr><th>Cluster</th><th>CM</th><th class="num">Orders</th><th class="num">Cancelled</th><th class="num">Returns</th><th class="num" title="10 to 20 orders in 5 minutes from one SE">Order bursts</th><th class="num" title="Claims per 1,000 orders">Warranty claims / 1,000</th><th class="num">Pickups pending</th></tr></thead><tbody>
      ${rows.map((r) => `<tr><td><b>${esc(r.c.name)}</b></td><td>${esc(r.c.cm)}</td><td class="num">${P.num(Math.round(r.o))}</td><td class="num ${hi(r.canc, av.canc)}">${P.pct(r.canc)}</td><td class="num ${hi(r.ret, av.ret)}">${P.pct(r.ret)}</td><td class="num ${hi(r.bursts, av.bursts, 5)}">${r.bursts}</td><td class="num">${(r.wa / Math.max(1, r.o) * 1000).toFixed(1)}</td><td class="num">${r.pick}</td></tr>`).join('')}
      <tr class="vp-tot"><td><b>All India</b></td><td></td><td class="num">${P.num(Math.round(sum(rows, (r) => r.o)))}</td><td class="num">${P.pct(av.canc)}</td><td class="num">${P.pct(av.ret)}</td><td class="num">${sum(rows, (r) => r.bursts)}</td><td class="num">${(sum(rows, (r) => r.wa) / Math.max(1, sum(rows, (r) => r.o)) * 1000).toFixed(1)}</td><td class="num">${sum(rows, (r) => r.pick)}</td></tr></tbody></table></div>`;
    const worst = rows.slice().sort((a, b) => b.canc - a.canc)[0];
    const ai = aiStrip(`<b>${esc(worst.c.name)} has the highest cancellation rate at ${P.pct(worst.canc)}</b>, ${(worst.canc / Math.max(0.001, av.canc)).toFixed(1)} times the India rate, mostly because the CM reports stock-outs on brake pads and chain kits in four Bangalore stores; stock data is not connected yet.`, `<button type="button" class="btn sm" data-act="vpText" data-cl="${worst.c.id}">Message ${first(worst.c.cm)}</button><button type="button" class="btn sm" data-act="go" data-href="#/vpinsight/r3">View risk</button>`);
    return `${ai}${plain('Order health by cluster', tbl + note('Red = more than 30% above India (order bursts only from 5 a month). North Cluster 1 cancellations are live data; other clusters are prototype sample data.'))}`; };

  // ---- Opportunities & risks: everything from the Command Centre in one list ----
  const aOpps = () => { const xs = (P.vpInsItems ? P.vpInsItems() : []).filter(Boolean); const stO = (id) => (P.vpInsState ? P.vpInsState(id) : 'Open');
    const fk = S.oppK || ''; const rows = xs.filter((x) => !fk || x.kind === fk).map((x) => ({ x, st: stO(x.id) }));
    const tools = P.ddF('vp-ok', 'Type', [['', 'All'], ['Opportunity', 'Opportunities'], ['Risk', 'Risks']], fk, 'vpOppK', { on: !!fk });
    const cols = [
      { k: 'kind', l: 'Type', v: (r) => r.x.kind, r: (r) => `<span class="vp-kd ${r.x.kind === 'Risk' ? 'r' : 'o'}"><i></i>${r.x.kind}</span>` },
      { k: 't', l: 'What', v: (r) => r.x.t, r: (r) => `<b>${esc(r.x.t)}</b>` },
      { k: 'imp', l: 'Estimated value', v: (r) => r.x.imp, r: (r) => esc(r.x.imp || '—') },
      { k: 'basis', l: 'How it’s estimated', nosort: 1, r: (r) => `<span class="vp-bas">${esc(r.x.basis || '—')}</span>` },
      { k: 'own', l: 'Owner', v: (r) => (r.x.owner || {}).cm || '', r: (r) => (r.x.owner ? esc(r.x.owner.cm) : '—') },
      { k: 'st', l: 'Status', v: (r) => r.st, r: (r) => `<span class="vp-stx ${r.st === 'Resolved' ? 'ok' : ''}">${esc(r.st)}</span>` },
    ];
    const tbl = P.table({ id: 'vp-opps', title: tt('Opportunities and risks'), tools, rows, cols, noun: 'items', rowGo: (r) => '#/vpinsight/' + r.x.id, noCols: true, export: true, exportIcon: true, maxH: 9999 });
    return `<section class="vp-ps vp-ttl">${tbl}${note('Each row opens its detail page with evidence, trend, interventions and history.')}</section>`; };
  P.C.vpOppK = (v) => { S.oppK = v; };
  P.vpProper = () => { try { const N = P.vpNat(); return N.cl.map((c) => c.name).concat(N.ses.map((x) => x.city), N.ses.map((x) => x.store), N.ses.map((x) => x.name)); } catch (e) { return []; } };
  P.vpA = { overview: aRev, territory: aTerr, customers: aCust, brands: aBrand, orders: aOrd, opps: aOpps };

  // 25 Nov: global filters and the day switcher on every VP page, exactly as on the Command Centre
  Object.keys(P.routes || {}).filter((n) => /^vp/.test(n) && n !== 'vpcommand').forEach((n) => { Object.assign(P.routes[n], { noPeriod: false, periodSeg: true, filters: ['cluster', 'city', 'store'] }); });
  if (P.routes.vptargets) Object.assign(P.routes.vptargets, { noPeriod: true, periodSeg: false }); // 8 Dec UX review: Targets shows month targets; the period switch changed nothing
  if (P.routes.vpincentives) Object.assign(P.routes.vpincentives, { noPeriod: true, periodSeg: false }); // 8 Dec UX review: figures are November to date; a period switch here changed nothing
  if (P.routes.vptargetset) Object.assign(P.routes.vptargetset, { noPeriod: true, periodSeg: false, filters: [] }); // 8 Dec: the target-setting form is a national plan; no filters or period
  // registry: these screens are now functional
  P.VPS && P.VPS.forEach((s) => { if (['TI-05', 'TI-08', 'SA-09', 'SA-10'].includes(s.id)) s.status = 'Built'; if (s.id === 'SA-09') { s.route = '#/vpproducts?tab=brands'; s.type = 'Section'; } if (s.id === 'CP-07') { s.route = '#/vptargets?tab=programs'; s.purpose = 'Incentive programs for SEs (moved from Campaigns): status, scope, payout MTD.'; } if (s.id === 'RM-06') s.purpose = 'Weekly leadership summary, before-and-after tracking and systemic issues.'; });
  if (P.VPS && !P.VPS.some((s) => s.id === 'RM-10')) P.VPS.push(Object.assign({}, P.VPS.find((s) => s.id === 'RM-06'), { id: 'RM-10', name: 'Data health', type: 'Tab', route: '#/vpreports?tab=health', status: 'Built', feats: 'New', purpose: 'Missing feeds, unmapped records, dark-store count checks and the metrics each affects; header indicator.', from: 'Header data status' }));

  P.css && P.css(`
  /* 8 Dec: Incentives overview infographics */
  /* 8 Dec: 7 grouped cluster bars need room; below ~640px the chart scrolls sideways instead of squeezing the names */.vp-ovsc{overflow-x:auto;overflow-y:hidden}body .app .main .vp-ovc .dsc-rr .v:not(#a):not(#b){white-space:nowrap!important;width:auto!important;min-width:max-content!important}body .app .main .vp-ovsc .cap-l:not(#a):not(#b){white-space:normal!important;overflow:visible!important;text-overflow:clip!important;line-height:1.3;text-align:center;max-width:none}body .app .main .vp-ovsc>.dsc:not(#a):not(#b){min-width:660px!important}body .app .main .vp-ovc:not(#a){overflow-x:clip}.vp-ovg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;align-items:stretch}.vp-ovg>.vp-ps{margin:0}body .app .main .vp-ovc:not(#a):not(#b){background:#fff;border:1px solid #e8ebf1;border-radius:8px;padding:20px;box-shadow:none}.vp-ovg{margin-bottom:20px}body .app .main .vp > .vp-ovc:not(#a){margin-bottom:20px}@media (max-width:1100px){.vp-ovg{grid-template-columns:minmax(0,1fr)}}
  @media (max-width:640px){body .app .main .vp-prr .dsc-rr:not(#a):not(#b):not(#c){grid-template-columns:minmax(0,1fr) 186px!important;row-gap:6px}body .app .main .vp-prr .dsc-rr>.n:not(#a){grid-column:1/-1;white-space:normal}body .app .main .vp-prr .dsc-rr>.c:not(#a){display:none}}body .app .main .vp-prr .dsc-rr>.n>i:not(#a){display:none}body .app .main .vp-pbt tbody td:first-child:not(#a){min-width:160px!important;white-space:normal!important}body .app .main table.vp-pbt thead th:not(#a):not(#b):not(#c){white-space:normal!important;min-width:0!important;vertical-align:bottom}body .app .main .vp-pbt td.num:not(#a){min-width:0!important}body .app .main .vp-pbt .vp-na:not(#a){white-space:nowrap}body .app .main .vp-prr .dsc-rr:not(#a):not(#b){grid-template-columns:minmax(0,200px) minmax(80px,1fr) 210px!important}body .app .main .vp-prr .dsc-rr>.v:not(#a):not(#b){text-align:right;justify-self:end}body .app .main .vp-prr .dsc-rr>.c:not(#a){display:none}body .app .main .vp-prr+.vp-mdn:not(#a):not(#b){margin-top:0!important}.vp-ovdn{display:flex;justify-content:center;padding:4px 0 16px}.vp-ovdc{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}.vp-ovd{display:flex;flex-direction:column;gap:4px;padding:12px 14px;border:1px solid #e3e7ef;border-radius:8px;background:#fff;min-width:0}.vp-ovd span{display:flex;align-items:center;gap:6px;font:500 12px/16px Inter,sans-serif;color:#4a5571}.vp-ovd span i{width:8px;height:8px;border-radius:2px;flex:none}.vp-ovd b{font:600 18px/24px Geist,Inter,sans-serif;color:#14224a}.vp-ovd small{font:400 12px/16px Inter,sans-serif;color:#6d7794}

  .vp-g2e{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px}.vp-g2e>section{margin:0!important}.vp-trc{width:100%;height:auto;display:block;margin-top:8px}
  @media(max-width:1100px){.vp-g2e{grid-template-columns:1fr}}
  .vp-bc2{display:inline-flex;align-items:baseline;gap:8px;flex-wrap:wrap}.vp-bc2 a{color:#6d7794;font-weight:500;text-decoration:none}.vp-bc2 a:hover{color:#163a7f;text-decoration:underline}.vp-bc2 i{font-style:normal;color:#b6bdcc}
  .app.app #main .vp-fun{display:flex!important;flex-direction:row!important;align-items:stretch;gap:12px;margin-bottom:16px}.app.app #main .vp-fun>div{flex:1;border:1px solid #e6e9f1;border-radius:12px;padding:14px 18px;background:#fff}.vp-fun>div b{display:block;font:600 24px Geist,Inter,sans-serif;color:#14224a;margin-top:6px}
  .app.app #main .vp-fun>i{display:flex!important;background:none!important;height:auto!important;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-style:normal;color:#8a93ab;min-width:84px}.vp-fun>i small{font-size:12px;color:#33405e;white-space:nowrap}
  .vp-ell{display:block;max-width:210px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#6d7794}
  .vp-vh{padding:24px 28px!important;margin-bottom:20px}
  .vp-vhh{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:18px}.vp-vhh h3{margin:0;font-size:18px;font-weight:500;color:#14224a}.vp-vhh .vp-mu{font-size:12.5px}
  .vp-vpc{margin-left:auto;font-size:12.5px;color:#4a5571;background:#f4f6fb;border:1px solid #e6e9f1;border-radius:99px;padding:4px 12px}.vp-vpc b{color:#14224a;font-weight:600}
  .vp-vg{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border:1px solid #eef0f4;border-radius:12px;overflow:hidden}
  .vp-vg>div{padding:18px 20px;display:flex;flex-direction:column;align-items:flex-start;gap:6px;min-width:0}.vp-vg>div+div{border-left:1px solid #eef0f4}
  .vp-vg .vp-dl{font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:#6d7794;font-weight:500}
  .vp-vg b.num{font:600 30px/1.15 Geist,Inter,sans-serif;color:#14224a;letter-spacing:-.01em}.vp-vg b.num small{font-size:14px;font-weight:500;color:#6d7794;margin-left:4px}
  .vp-vg p{margin:0;font-size:13px;color:#4a5571;line-height:1.45}.vp-vg .tmx-pri{margin-top:4px}
  .vp-vtr{margin:22px 4px 6px}.vp-vtb{position:relative;height:12px;border-radius:99px;background:#eef1f6}
  .vp-vtb i{position:absolute;left:0;top:0;bottom:0;border-radius:99px}.vp-vtb i.ac{background:#163a7f}.vp-vtb i.fc{background:repeating-linear-gradient(135deg,#f3d9a8 0 6px,#fbecd0 6px 12px)}
  .vp-vtb u{position:absolute;top:-5px;bottom:-5px;width:2px;margin-left:-1px;background:#14224a;border-radius:2px}
  .vp-vtl{position:relative;height:38px;margin-top:8px;font-size:12px;color:#4a5571}.vp-vtl span{position:absolute;top:0;white-space:nowrap;transform:translateX(-50%)}
  .vp-vtl span.a{transform:translateX(-100%);padding-right:10px;color:#163a7f;font-weight:500}.vp-vtl span.e{transform:translateX(-2px);top:20px}.vp-vtl span.f{top:20px;transform:translateX(-100%);color:#8a5200}.vp-vtl span.t{top:0}.vp-vtl span.t{right:0;transform:none;color:#14224a;font-weight:500}
  .vp-vai{display:flex;align-items:center;gap:14px;margin-top:16px;padding:14px 16px;border-radius:12px;background:linear-gradient(90deg,rgba(154,108,242,.08),rgba(240,169,59,.08));border:1px solid rgba(154,108,242,.18)}
  .vp-vai p{margin:0;flex:1;font-size:13.5px;line-height:1.5;color:#33405e}.vp-vai p b{color:#14224a;font-weight:600}.vp-vai .btn{flex:none}
  .app.app #main table.vp-pva td,.app.app #main table.vp-pva th{white-space:nowrap}
  .vp-wh{display:flex;flex-direction:column}.vp-wh .c5-h{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:8px}.vp-whs{font-size:12.5px;color:#4a5571}
  .vp-dvh,.vp-dvr{display:grid;grid-template-columns:minmax(120px,1.3fr) 56px 2fr 84px;align-items:center;gap:12px;padding:9px 4px}
  .vp-dvh{font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:#6d7794;border-bottom:1px solid #eef0f4}.vp-dvh .c{grid-column:3/5}
  .vp-dvr{border-bottom:1px solid #f2f4f8;color:#33405e;font-size:13px;text-decoration:none}.vp-dvr b{font-weight:500;color:#14224a}a.vp-dvr:hover{background:#f7f8fb}
  .vp-dvr .num{text-align:right;font-family:Geist,Inter,sans-serif}.vp-dvt{border-bottom:0;border-top:1px solid #eef0f4;margin-top:2px}
  .vp-dvb{position:relative;height:10px}.vp-dvb::before{content:'';position:absolute;left:50%;top:-4px;bottom:-4px;width:1px;background:#d5dbe7}
  .vp-dvb i{position:absolute;top:0;bottom:0;border-radius:3px}.vp-dvb i.n{background:#e5826f}.vp-dvb i.p{background:#5b7fc7}
  .vp-wyr{grid-template-columns:minmax(150px,1.4fr) 2fr 84px}.vp-wyr span:first-child{display:flex;flex-direction:column;gap:1px}.vp-wyr em{font-style:normal;font-size:12px;color:#6d7794}
  .vp-whg{font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:#6d7794;padding:14px 4px 4px;border-bottom:1px solid #eef0f4}
  .vp-trj{width:100%;height:auto;display:block}.vp-trj .ax{font:11.5px Inter,sans-serif;fill:#8a93ab}.vp-trj .lb{font:500 12px Inter,sans-serif;fill:#4a5571}.vp-trj .lb.fc{fill:#8a5200}.vp-trj .lb.ng{fill:#b42318}
  .vp-lg2{display:flex;flex-wrap:wrap;gap:18px;margin-top:10px;font-size:12.5px;color:#4a5571}.vp-lg2 span{display:inline-flex;align-items:center;gap:8px}
  .vp-lg2 .ln{width:18px;height:3px;border-radius:2px;display:block}.vp-lg2 .ln.d{height:0;border-top:2px dashed;background:none!important}.vp-lg2 .sq{width:10px;height:10px;border-radius:2px;display:block}.vp-lg2 .dt{width:9px;height:9px;border-radius:50%;border:2px solid #9aa3b8;display:block}
  .vp-g2e>.vp-wh{height:100%}
  .vp-cpg{display:grid;grid-template-columns:minmax(110px,1fr) auto;align-items:center;gap:10px;min-width:200px}.vp-cpg .sbar{margin:0}.vp-cpg .num{font:12.5px Geist,Inter,sans-serif;color:#33405e;white-space:nowrap}
  .vp-cdk{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:14px}.vp-cdk>div{display:flex;flex-direction:column;gap:4px;padding:12px 14px;border:1px solid #e6e9f1;border-radius:10px;background:#fff}.vp-cdk span{font-size:11.5px;color:#6d7794}.vp-cdk b{font:600 17px Geist,Inter,sans-serif;color:#14224a}
  .vp-cdp{margin:8px 0 0;font-size:12.5px}
  .vp-cdt{display:flex;align-items:flex-end;gap:5px;height:84px;padding-top:6px;border-bottom:1px solid #dfe4ee}.vp-cdt i{flex:1;min-height:3px;border-radius:4px 4px 0 0;background:linear-gradient(180deg,#3d63b8 0%,rgba(61,99,184,.55) 100%)}
  .app.app table.vp-cdtb{table-layout:fixed;width:100%}.app.app table.vp-cdtb td,.app.app table.vp-cdtb th{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.app.app table.vp-cdtb th:first-child,.app.app table.vp-cdtb td:first-child{width:34%}
  .vp-rq{display:flex;align-items:flex-start;gap:20px;padding:18px 20px;border:1px solid #e6e9f1;border-radius:14px;background:#fff}.vp-rq+.vp-rq{margin-top:12px}.vp-rq.done{opacity:.7}
  .vp-rqm{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}.vp-rqh{display:flex;align-items:center;gap:10px}.vp-rqh b{font-size:15px;font-weight:600;color:#14224a}.vp-rqs{font-size:12.5px;color:#6d7794}
  .vp-rqf{display:flex;flex-wrap:wrap;gap:8px 28px;margin-top:8px}.vp-rqf>div{display:flex;flex-direction:column;gap:2px}.vp-rqf>div>span{font-size:11.5px;color:#6d7794}.vp-rqf b{font-size:13.5px;font-weight:500;color:#14224a}
  .vp-rqa{display:flex;align-items:flex-start;gap:10px;margin-top:10px;padding:10px 12px;border-radius:10px;background:linear-gradient(90deg,rgba(154,108,242,.07),rgba(240,169,59,.07));font-size:13px;color:#33405e;line-height:1.45}.vp-rqa b{color:#14224a}
  .vp-rqb{display:flex;gap:8px;flex:none;align-self:center}
  .vp-cgr{border:1px solid #eef0f4;border-radius:10px;overflow:hidden}.vp-cgr>div{display:grid;grid-template-columns:1.6fr 1fr 1fr .9fr 1fr;gap:8px;padding:9px 12px;font-size:13px;color:#33405e;border-top:1px solid #f2f4f8}.vp-cgr>div>span:not(:first-child){text-align:right;font-family:Geist,Inter,sans-serif}
  .vp-cgr>div.h{border-top:0;background:#f7f8fb;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#6d7794}.vp-cgr>div.h>span{font-family:Inter,sans-serif!important}
  .vp-dnw{background:#fff5f4!important;border-color:#f6d1cc!important;color:#a1281f!important}.vp-cfg{margin-top:14px}
  @media(max-width:900px){.vp-rq{flex-direction:column}.vp-cdk{grid-template-columns:1fr 1fr}}
  .vp-bl-lg{display:flex;gap:16px;font-size:12px;color:#4a5571;margin:-2px 0 10px}.vp-bl-lg span{display:inline-flex;align-items:center;gap:6px}.vp-bl-lg i{width:12px;height:8px;border-radius:2px;display:block}
  .vp-bl-lg i.f,.vp-blb i.f{background:#7d9ad6}.vp-bl-lg i.t{width:2px;height:12px;background:#14224a}.vp-bl-lg i.s,.vp-blb i.s{background:repeating-linear-gradient(135deg,#f2b4a8 0 4px,#fbe3de 4px 8px)}.vp-blb i.x{background:#163a7f}
  .vp-blh,.vp-blr{display:grid;grid-template-columns:minmax(100px,.9fr) 2.4fr 140px 64px;align-items:center;gap:12px;padding:9px 4px}
  .vp-blh{font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:#6d7794;border-bottom:1px solid #eef0f4}.vp-blh .num,.vp-blr .num{text-align:right}
  .vp-blr{border-bottom:1px solid #f2f4f8;font-size:13px;color:#33405e;text-decoration:none}.vp-blr:hover{background:#f7f8fb}.vp-blr b{font-weight:500;color:#14224a}.vp-blr .num{font-family:Geist,Inter,sans-serif;white-space:nowrap}.vp-blr em{font-style:normal;color:#8a93ab}
  .vp-blb{position:relative;height:12px;background:#f2f4f8;border-radius:3px}.app.app #main .vp-blb i{position:absolute!important;display:block!important;top:0!important;height:12px!important;margin:0!important;border-radius:3px}.vp-blb i.s,.vp-blb i.x{border-radius:0 3px 3px 0}
  .app.app #main .vp-blb u{position:absolute!important;display:block!important;top:-4px!important;height:20px!important;width:2px;margin-left:-1px;background:#14224a;border-radius:2px}
  .vp-blt{margin:12px 4px 0;font-size:13px;color:#33405e;line-height:1.5}.vp-blt b{color:#14224a;font-weight:600}
  .vp-whl{margin:0 0 6px;font-size:13.5px;color:#33405e;line-height:1.5}.vp-whl b{color:#14224a}
  .vp-dvx{display:grid;grid-template-columns:minmax(150px,1.4fr) 2fr 84px;gap:12px;padding:8px 4px 2px}.vp-dvax{display:flex;justify-content:space-between;font-size:11.5px;color:#8a93ab}.vp-dvax em{font-style:normal}
  .vp-eq{display:grid;grid-template-columns:1fr 18px 1fr 18px 1fr 18px 1fr;align-items:stretch;gap:6px;margin-top:10px}
  .vp-eq>div{border:1px solid #eef0f4;border-radius:10px;padding:12px 10px;white-space:nowrap;display:flex;flex-direction:column;gap:4px;min-width:0}.vp-eq>div.r{background:#f4f6fb;border-color:#e2e8f4}
  .vp-eq span{font-size:12px;color:#6d7794}.vp-eq b{font:600 18px/1.2 Geist,Inter,sans-serif;color:#14224a;white-space:nowrap}.vp-eq em{font-style:normal;font-size:12px;color:#6d7794;line-height:1.35}
  .app.app #main .vp-eq>i{display:flex!important;align-items:center;justify-content:center;font-style:normal;font-size:18px;color:#8a93ab}
  @media(max-width:1200px){.vp-eq{grid-template-columns:1fr 1fr}.app.app #main .vp-eq>i{display:none!important}}
  .vp-ocw{display:flex;flex-direction:column;gap:18px;margin-top:14px}.vp-ocl{display:block;font-size:13px;font-weight:500;color:#14224a;margin-bottom:6px}
  .vp-ocb{display:grid;grid-template-columns:34px 1fr 88px 48px;align-items:center;gap:10px;padding:3px 0;font-size:12.5px;color:#6d7794}.vp-ocb .num{text-align:right;font-family:Geist,Inter,sans-serif;color:#33405e}.vp-ocb b{color:#14224a;font-weight:600}
  .vp-oct{position:relative;height:12px;background:#f2f4f8;border-radius:3px}.app.app #main .vp-oct i{position:absolute!important;display:block!important;left:0;top:0!important;height:12px!important;border-radius:3px}.vp-oct i.o{background:#c9d3ea}.vp-oct i.n{background:#163a7f}
  .vp-vbw{flex:1;display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px;align-items:end}.vp-vb{display:flex;flex-direction:column;align-items:stretch;min-width:0}.vp-vb svg{width:100%;height:auto;display:block}
  .vp-vb .ax{font:11px Inter,sans-serif;fill:#8a93ab}.vp-vb .gl{stroke:#eef1f6}.vp-vb .bl{stroke:#dfe4ee}.vp-vb .vv{font:600 11px Geist,Inter,sans-serif;fill:#4a5571}.vp-vb .vv.n{fill:#14224a}
  .vp-vbl{display:flex;flex-direction:column;align-items:center;gap:6px;padding-top:8px;font-size:13px;font-weight:500;color:#14224a;text-align:center}.vp-vbl .cap-p{position:static;transform:none;font-size:11px;font-weight:600;padding:3px 8px;border-radius:99px}
  .vp-vlg{display:flex;justify-content:center;flex-wrap:wrap;gap:8px 18px;margin:14px 0 4px;font-size:12.5px;color:#4a5571}.vp-vlg span{display:inline-flex;align-items:center;gap:6px}.vp-vlg i{width:10px;height:10px;border-radius:2px;display:block}.vp-vlg i.o{background:#a9c0ee}.vp-vlg i.n{background:#3d63b8}
  .vp-cmt{margin-top:18px;border:1px solid #eef0f4;border-radius:10px;overflow:hidden}.vp-cmr{display:grid;grid-template-columns:1.4fr 1fr 1fr .8fr;gap:10px;padding:10px 14px;font-size:13px;color:#33405e;border-top:1px solid #f2f4f8}.vp-cmr .num{text-align:right;font-family:Geist,Inter,sans-serif}.vp-cmr b{color:#14224a;font-weight:600}
  .vp-cmr.h{border-top:0;background:#f7f8fb;font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:#6d7794}.vp-cmr.h .num{font-family:Inter,sans-serif}

  .vp-k3{grid-template-columns:repeat(3,1fr)!important}
  .vp-kd{display:inline-flex;align-items:center;gap:7px;font-size:13px;color:#33405e}.vp-kd i{width:8px;height:8px;border-radius:50%;display:block}.vp-kd.r i{background:#d9443a}.vp-kd.o i{background:#1f9d5c}
  .vp-bas{display:block;min-width:200px;max-width:280px;white-space:normal;font-size:12.5px;line-height:1.45;color:#6d7794}
  .vp-stx{display:inline-block;font-size:12px;color:#4a5571;background:#f2f4f8;border-radius:99px;padding:3px 10px}.vp-stx.ok{color:#14733f;background:#e8f6ee}
  @media(max-width:900px){.vp-vg{grid-template-columns:1fr}.vp-vg>div+div{border-left:0;border-top:1px solid #eef0f4}.vp-vtl{display:none}}

  .vp-na{display:inline-block;font-size:12px;color:#8a93ab;border-bottom:1px dotted #b6bdcc;cursor:help}
  .vp-cohp{display:inline-flex;align-items:center;gap:8px}.vp-cohp i{width:10px;height:10px;border-radius:50%;display:block}
  .vp .vp-t td small{display:block}
  .vp-ebc{padding:20px 24px!important}.vp-trk i.or{width:16px;height:0;border-top:2px dashed #e8a33a;display:block}
  .vp-dsi{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 10px;margin-right:6px;border:1px solid #e6e9f1;border-radius:99px;background:#fff;font:500 12.5px Inter,sans-serif;color:#33405e;cursor:pointer;white-space:nowrap}.vp-dsi:hover{border-color:#c9d3ea}
  .vp-dsi i{width:8px;height:8px;border-radius:50%;background:#1f9d5c;display:block}.vp-dsi.w i{background:#e8a33a}.vp-dsi.w{color:#8a5200;background:#fff8ec;border-color:#f3dfb0}
  `);
  /* ================= 8 Dec user: "Unify the CM and VP data" =================
     ONE per-SE payout model for both roles. Each North Cluster 1 SE uses the CM Incentives page's own earn() (P.in2Earn), so NC1 shows
     the same figures on both dashboards. An SE in another cluster (synthetic in the prototype) takes the figures of the NC1 SE in the
     same cohort with the nearest pace, scaled by their GMV. Weekly gate, monthly gate, held earnings, the fair-workday rule (P.cfg,
     through s.payout.fwd) and the payout schedule (weeks confirmed, paid monthly with payroll) are the CM's. */
  let ERN = new Map(), ernT = null, POOL = null, AGC = new Map();
  const ernReset = () => { if (ernT !== P._in2tick) { ERN = new Map(); AGC = new Map(); POOL = null; ernT = P._in2tick; } };
  const pool = () => { if (POOL) return POOL; POOL = {}; const A = P.vpNatAll ? P.vpNatAll() : P.vpNat({ all: true });
    A.ses.filter((x) => x.real && D.seById[x.id] && D.seById[x.id].cohort !== 'None').forEach((x) => { const c = D.seById[x.id].cohort; (POOL[c] = POOL[c] || []).push(x); }); return POOL; };
  const twin = (coh, pace) => { const pl = pool(); const L = pl[coh] && pl[coh].length ? pl[coh] : [].concat(...Object.values(pl));
    return L.reduce((b, x) => (!b || Math.abs(x.pace - pace) < Math.abs(b.pace - pace) ? x : b), null); };
  const vpEarn = (s) => {
    if (!P.in2Earn || !s) return null; ernReset(); const hit = ERN.get(s.id); if (hit) return hit;
    let d = s.real ? D.seById[s.id] : null, k = 1;
    if (!d) { const tw = twin(cohOf(s), s.pace); d = tw ? D.seById[tw.id] : null; k = tw ? clamp(s.gmv / Math.max(1, tw.gmv), 0.6, 1.6) : 1; }
    if (!d) return null;
    const e = P.in2Earn(d); const q = (v) => (v || 0) * k; const fw = (d.payout && d.payout.fwd) || {};
    const sch = {}; e.rows.forEach((r) => { sch[r.sc.id] = q(r.c.e); });
    const mon = { conf: q(e.mon.conf), core: q(e.mon.core), drive: q(e.mon.drive), prod: q(e.mon.prod) }; mon.total = mon.core + mon.drive + mon.prod;
    const w44 = q(Math.round((d.lastPayout || 0) * 0.96 / 7 / 10) * 10), w45 = q(d.lastPayout || 0);
    const o = { s, d, k, coh: d.cohort, gate: d.cohort === 'None' ? null : d.gate, ms: P.in2MState ? P.in2MState(d) : null, mon, sch, w44, w45,
      week: { core: q(e.week.core), total: q(e.week.total) }, riskW: q(e.riskW), riskM: e.riskM ? mon.total : 0, paid: q(e.paid),
      fw: { fails: !!fw.fails, good: fw.good || 0, n: fw.n || 0, share: fw.share || 0, cut: fw.cut || 0, ded: fw.cut ? q(e.week.core * fw.cut / (1 - fw.cut)) : 0 } };
    o.earning = o.coh !== 'None' && mon.total > 0 && !o.riskM;
    if (P.vpSes && P.vpSes.model) ERN.set(s.id, o); return o; };
  P.vpEarn = vpEarn;
  const WEEKLY = ['INC-OPD', 'INC-PBM', 'INC-TSM'];
  // 9 Dec UX review (blocker 3): one SE's month on one scheme. Confirmed weeks are shared over the weekly programs by what each paid;
  // when the open week has paid nothing yet, by each program's own reach (Total sales milestones only from 80% of pace; Partnr brand
  // milestones only for SEs who sell Partnr), so the three programs no longer show identical figures.
  const schV = (e, id) => { const v = e.sch[id] || 0; if (!WEEKLY.includes(id)) return v; const ws = sum(WEEKLY, (w) => e.sch[w] || 0); if (ws) return v + e.mon.conf * v / ws;
    const pc = (e.s && e.s.pace) || 0; const W = { 'INC-OPD': 0.45, 'INC-PBM': hsh(e.s.id + 'pbm') % 100 < 55 ? 0.25 : 0, 'INC-TSM': pc >= 0.8 ? 0.3 : 0 }; const tw = W['INC-OPD'] + W['INC-PBM'] + W['INC-TSM'];
    return e.mon.conf * W[id] / tw; };
  P.vpSchV = schV;
  // roll-up of any set of SEs; every figure is a sum of the per-SE model above, so cluster, CM, cohort and India totals reconcile
  const agg = (xs, key) => { ernReset(); if (key && AGC.has(key)) return AGC.get(key);
    const r = { n: 0, elig: 0, earned: 0, conf: 0, core: 0, drive: 0, prod: 0, riskM: 0, riskMn: 0, riskW: 0, riskWn: 0, earnN: 0, fwN: 0, ded: 0, paid: 0, week: 0, w44: 0, w45: 0, wkcore: 0,
      wk: { open: 0, atrisk: 0, locked: 0 }, mo: { open: 0, atrisk: 0, locked: 0 }, sch: {}, schN: {} };
    xs.forEach((s) => { const e = vpEarn(s); if (!e) return; r.n++; r.earned += e.mon.total; r.conf += e.mon.conf; r.core += e.mon.core; r.drive += e.mon.drive; r.prod += e.mon.prod; r.paid += e.paid;
      r.week += e.week.total; r.wkcore += e.week.core; r.w44 += e.w44; r.w45 += e.w45; r.ded += e.fw.ded;
      if (e.coh === 'None') return; r.elig++; if (e.earning) r.earnN++; if (e.riskM) { r.riskM += e.riskM; r.riskMn++; } if (e.riskW) { r.riskW += e.riskW; r.riskWn++; } if (e.fw.fails) r.fwN++;
      if (e.gate && r.wk[e.gate] != null) r.wk[e.gate]++; if (e.ms && r.mo[e.ms] != null) r.mo[e.ms]++;
      [...new Set(Object.keys(e.sch).concat(WEEKLY))].forEach((id) => { const v = schV(e, id); r.sch[id] = (r.sch[id] || 0) + v; if (v > 0) r.schN[id] = (r.schN[id] || 0) + 1; }); });
    r.proj = r.earned / Math.max(0.1, (D.elapsedDays || 10) / (D.monthDays || 30));
    if (key && P.vpSes && P.vpSes.model) AGC.set(key, r); return r; };
  P.vpEarnAgg = agg;
  P.vpEarnCl = (c) => agg(c.list || [], 'cl:' + c.id + ':' + (c.list || []).length).earned;
  // a central program's month to date and earners are its CM scheme's figures, summed over every SE in India
  P.vpProgPay = (id) => { const A = P.vpNatAll ? P.vpNatAll() : P.vpNat({ all: true }); const r = agg(A.ses, 'all:' + A.ses.length); return { mtd: r.sch[id] || 0, n: r.schN[id] || 0, of: r.elig }; };

  const GLW = { open: 'Gate open', atrisk: 'Gate at risk', locked: 'Gate locked' }, GLM = { open: 'On track', atrisk: 'Behind', locked: 'At risk' }; // 9 Dec: one middle-band word everywhere
  const G3 = () => ['#3d63b8', '#c9d6f2', '#d9534f'];
  const i2h = (q) => '#/vpincentives?tab=earnings' + Object.entries(q || {}).filter(([, v]) => v).map(([k2, v]) => `&${k2}=${encodeURIComponent(v)}`).join('');
  const kpI2 = (l, icon, v, foot, t) => P.kpiCard({ l, icon, v, chip: '', foot, t }).replace('cc5 c5-kpi s3', 'cc5 c5-kpi ov-k');
  const readCl = (rows) => { const med = rows.map((r) => r.share).sort((a, b) => a - b)[Math.floor(rows.length / 2)] || 0;
    return (r) => (r.c.growth < 0 && r.share >= med ? ['Paying without growth', 'crit'] : r.c.growth < 0 ? ['Declining', 'high'] : r.c.growth >= 0.05 ? ['Growth to show for it', 'ok'] : ['Flat', 'med']); };

  /* ---- Overview: the month's earnings, what needs the VP, where the monthly gate is slipping and what the money is spent on ---- */
  P.vpI2Ov = (o) => { o = o || {};
    const N = P.vpNat(); const a = agg(N.ses); const gmv = sum(N.cl, (c) => c.gmv || 0); const share = a.earned / Math.max(1, gmv);
    const kpis = `<section class="vp-pulse ov"><div class="vp-k4">${kpI2('Earned in November', 'wallet', P.inr(a.earned), [`<span class="ov-kw mu">${P.inr(a.earned / Math.max(1, a.elig))} per SE</span>`], 'Central programs, local schemes and product campaigns accrued by SEs this month; weeks are confirmed as they close and the month is paid with December payroll.')}
      ${kpI2('SEs not at risk', 'users', `${P.num(a.earnN)}<small class="ov-kt"> of ${P.num(a.elig)}</small>`, ['<span class="ov-kw mu">On the monthly gate</span>'], 'SEs whose monthly gate is not at risk, so they keep this month’s earnings.')}
      ${kpI2('Earnings at risk', 'alert', P.inr(a.riskM), [`<span class="ov-kw mu">${P.num(a.riskMn)} SEs at risk on the monthly gate</span>`], 'November earnings of SEs pacing below 70% of their monthly gate: they lose the month’s incentives, weekly ones included, if the gate is missed.')}
      ${kpI2('Payout share of GMV', 'chart', `${(share * 100).toFixed(1)}%`, ['<span class="ov-kw mu">Of retail GMV month to date</span>'], 'Earned in November against retail GMV month to date, the cost of the incentives against the sales they sit on.')}</div></section>`;
    // AI: the cluster with the most November earnings at risk, and the driver (the cohort and the gate its SEs are behind on)
    const cr = N.cl.map((c) => ({ c, r: agg(c.list || [], 'cl:' + c.id + ':' + (c.list || []).length) })).filter((x) => x.r.riskM > 0).sort((x, y) => y.r.riskM - x.r.riskM)[0];
    let ai = '';
    if (cr) { const L = (cr.c.list || []).map(vpEarn).filter((e) => e && e.riskM); const by = {}; L.forEach((e) => { by[e.coh] = (by[e.coh] || 0) + 1; }); const top = Object.entries(by).sort((x, y) => y[1] - x[1])[0] || ['', 0];
      const what = top[0] === 'Orange' ? 'their monthly Partnr GMV target' : 'their new and reactivated customer target';
      ai = aiStrip(`<b>${esc(cr.c.cm)}</b> has the most November earnings at risk, <b>${P.inr(cr.r.riskM)}</b> across ${cr.r.riskMn} SEs, because ${top[1]} of them are ${esc(top[0])} SEs behind on ${what}.`,
        `<button type="button" class="btn sm" data-act="modal" data-n="vpNudgeCm" data-cls="${cr.c.id}" data-text="${esc(`${cr.r.riskMn} of your SEs may lose November earnings: they are behind on the monthly gate. Please review them at today’s check-ins.`)}">Nudge ${first(cr.c.cm)}</button>`); }
    // monthly gate by cluster (SEs), the CM page's three gate words; click a cluster to see its SEs
    const C3 = G3(); const items = N.cl.map((c) => { const r = agg(c.list || [], 'cl:' + c.id + ':' + (c.list || []).length); return { c, r, risk: r.mo.locked / Math.max(1, r.elig) }; }).sort((x, y) => y.risk - x.risk);
    const gate = plain('Monthly gate by cluster', `<div class="vp-gbl">${items.map(({ c, r }) => `<a class="vp-gbr" href="${i2h({ cl: c.id, v: 'mnot' })}" title="${esc(c.name)}: ${r.mo.open} on track, ${r.mo.atrisk} behind pace, ${r.mo.locked} at risk"><span class="n">${esc(c.name)}</span>${P.shareBar({ label: c.name + ' monthly gate', parts: ['open', 'atrisk', 'locked'].map((g, i) => ({ l: GLM[g], v: r.mo[g], c: C3[i] })) })}<span class="v num">${r.mo.locked} of ${r.elig} at risk</span></a>`).join('')}</div>${P.chartKey ? P.chartKey(['open', 'atrisk', 'locked'].map((g, i) => ({ l: GLM[g], c: C3[i] }))) : ''}`);
    // where the money goes: the CM page's three streams, donut centred with one card per stream below
    const parts = [{ l: 'Central programs', v: a.core, c: '#163a7f' }, { l: 'Local schemes', v: a.drive, c: '#3d63b8' }, { l: 'Product campaigns', v: a.prod, c: '#9db7ec' }].filter((x) => x.v > 0);
    const raw = parts.map((x) => (x.v / Math.max(1, a.earned)) * 100); const flo = raw.map(Math.floor); let left = 100 - flo.reduce((x, y) => x + y, 0); raw.map((v, i) => [v - flo[i], i]).sort((x, y) => y[0] - x[0]).forEach(([, i]) => { if (left > 0) { flo[i]++; left--; } });
    const dn = P.donut({ size: 184, parts, center: P.inr(a.earned), sub: 'November', label: 'Earned in November by stream', fmt: (v) => P.inr(v) });
    const comp = plain('Earnings by stream', `<div class="vp-ovdn">${dn}</div><div class="vp-ovdc">${parts.map((x, i) => `<div class="vp-ovd"><span><i style="background:${x.c}"></i>${esc(x.l)}</span><b class="num">${P.inr(x.v)}</b><small>${flo[i]}% of earnings</small></div>`).join('')}</div>`);
    return `${kpis}${ai}${o.att || ''}<div class="vp-ovg">${gate.replace('<section class="vp-ps"', '<section class="vp-ps vp-ovc"')}${comp.replace('<section class="vp-ps"', '<section class="vp-ps vp-ovc"')}</div>`;
  };

  /* ---- Earnings: CMs first (one row per CM), then the gate split by cohort, then every SE with filters ---- */
  S.i2 = S.i2 || {};
  P.C.vpI2F = (v, el) => { const q = Object.fromEntries(new URLSearchParams(location.hash.split('?')[1] || '')); delete q.tab; q[el.dataset.k] = v; P.go(i2h(q)); return false; };
  P.vpI2Earn = (R, o) => { const q = (R && R.q) || {};
    const N = P.vpNat(); const A = agg(N.ses);
    const rows = N.cl.map((c) => { const r = agg(c.list || [], 'cl:' + c.id + ':' + (c.list || []).length); return { c, r, share: r.earned / Math.max(1, c.gmv || 0) }; }).sort((x, y) => y.r.riskM - x.r.riskM);
    const rd = readCl(rows); const nOf = (n, m) => `${P.num(n)} <span class="vp-mu">of ${P.num(m)}</span>`;
    const crow = rows.map((x) => `<tr class="vp-row" data-act="go" data-href="${i2h({ cl: x.c.id })}"><td><b>${esc(x.c.cm)}</b><small>${esc(x.c.name)}</small></td><td class="num">${P.inr(x.r.earned)}</td><td class="num">${nOf(x.r.earnN, x.r.elig)}</td><td class="num">${x.r.riskM ? `<span class="neg">${P.inr(x.r.riskM)}</span><small>${x.r.riskMn} SEs</small>` : '<span class="vp-mu">₹0</span>'}</td><td class="num">${nOf(x.r.fwN, x.r.elig)}</td><td class="num">${(x.share * 100).toFixed(1)}%</td><td><span class="tmx-pri ${rd(x)[1]}">${rd(x)[0]}</span></td></tr>`).join('');
    const tg = sum(N.cl, (c) => c.gmv || 0);
    const cmT = plain('Earnings by CM', tbl('<th>CM</th><th class="num">Earned in November</th><th class="num">SEs not at risk</th><th class="num">Earnings at risk</th><th class="num">Below fair&#8209;workday</th><th class="num">Payout share</th><th>Read</th>', crow,
      `<td><b>All India</b></td><td class="num"><b>${P.inr(A.earned)}</b></td><td class="num">${nOf(A.earnN, A.elig)}</td><td class="num">${P.inr(A.riskM)}<small>${A.riskMn} SEs</small></td><td class="num">${nOf(A.fwN, A.elig)}</td><td class="num">${(A.earned / Math.max(1, tg) * 100).toFixed(1)}%</td><td></td>`, 'vp-i2cm vp-tnum')
      + note(`Fair-workday gate: SEs with ${P.cfg('fair_workday_orders')}+ orders on fewer than ${Math.round(P.cfg('fair_workday_days_pct') * 100)}% of field days lose ${Math.round(P.cfg('fair_workday_cut_pct') * 100)}% of their weekly core incentive. “Paying without growth” = payout share at or above the median and GMV below last month.`));
    // gate split by cohort (moved here from Overview): monthly gate, the CM page's words and colours
    const C3 = G3(); const cohs = ['Blue', 'Green', 'Yellow', 'Orange'];
    const cb = P.vbars({ h: 200, fmt: (v) => P.num(Math.round(v)), label: 'SEs by monthly gate state in each cohort', series: ['open', 'atrisk', 'locked'].map((g, i) => ({ l: GLM[g], c: C3[i] })),
      items: cohs.map((nm) => { const r = agg(N.ses.filter((s) => { const e = vpEarn(s); return e && e.coh === nm; }), 'coh:' + nm + ':' + N.ses.length); return { l: nm, tl: `${nm} cohort · ${r.elig} SEs`, parts: [r.mo.open, r.mo.atrisk, r.mo.locked], act: `data-act="go" data-href="${i2h({ co: nm, v: 'mnot' })}"` }; }) });
    const cohC = plain('Monthly gate by cohort', cb + note(`Gate: Blue, Green and Yellow SEs need their new and reactivated customer target; Orange SEs need their Partnr GMV target. Below 70% of the gate pace = at risk.`));
    // every SE, filtered from the CM rows, the charts or the selects
    const V = [['all', 'All SEs'], ['mrisk', 'Earnings at risk'], ['mnot', 'Monthly gate not on track'], ['hold', 'Earnings on hold'], ['fw', 'Below fair-workday gate'], ['none', 'Not earning']];
    const v = V.some((x) => x[0] === q.v) ? q.v : 'all';
    const L = N.ses.map(vpEarn).filter((e) => e && e.coh !== 'None').filter((e) => (!q.cl || e.s.cl === q.cl) && (!q.co || e.coh === q.co))
      .filter((e) => (v === 'mrisk' ? e.riskM > 0 : v === 'mnot' ? e.ms && e.ms !== 'open' : v === 'hold' ? e.riskW > 0 : v === 'fw' ? e.fw.fails : v === 'none' ? !e.earning : true)).map((e) => Object.assign({ id: e.s.id }, e));
    const sel = (k2, opts, cur, lab) => `<select class="inp sm" aria-label="${lab}" data-ch="vpI2F" data-k="${k2}">${opts.map(([x, l]) => `<option value="${x}" ${cur === x ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    const tools = `<div class="vp-i2f">${sel('v', V, v, 'Show')}${sel('cl', [['', 'All clusters']].concat(N.cl.map((c) => [c.id, c.name])), q.cl || '', 'Cluster')}${sel('co', [['', 'All cohorts']].concat(cohs.map((x) => [x, x + ' cohort'])), q.co || '', 'Cohort')}</div>`;
    const gw = (g, W) => (g ? `<span class="tmx-pri ${g === 'open' ? 'ok' : W === GLW ? 'crit' : g === 'atrisk' ? 'high' : 'crit'}">${W[g]}</span>` : '<span class="vp-mu">—</span>');
    const cols = [
      { k: 'name', l: 'SE', v: (e) => e.s.name, r: (e) => `<b>${esc(e.s.name)}</b><small>${esc(e.s.cm)}</small>` },
      { k: 'coh', l: 'Cohort', v: (e) => e.coh, r: (e) => esc(e.coh) },
      { k: 'earned', l: 'Earned in November', num: 1, v: (e) => e.mon.total, r: (e) => P.inr(e.mon.total) },
      { k: 'riskW', l: 'Held at weekly gate', num: 1, v: (e) => e.riskW, r: (e) => (e.riskW ? P.inr(e.riskW) : '<span class="vp-mu">₹0</span>') },
      { k: 'wk', l: 'Weekly gate', v: (e) => ({ open: 0, atrisk: 1, locked: 2 })[e.gate] || 0, r: (e) => gw(e.gate, GLW) },
      { k: 'mo', l: 'Monthly gate', v: (e) => ({ open: 0, atrisk: 1, locked: 2 })[e.ms] || 0, r: (e) => gw(e.ms, GLM) },
      { k: 'fw', l: 'Fair workday', v: (e) => e.fw.share, r: (e) => (e.fw.fails ? `<span class="neg num">${e.fw.good}/${e.fw.n}</span>` : `<span class="num">${e.fw.good}/${e.fw.n}</span>`) } /* 9 Dec user: 6/8, not 6 of 8 days */,
    ];
    const seT = `<section class="vp-ps vp-ttl">${P.table({ id: 'vp-i2se', title: '<h3 class="vp-tth">Earnings by SE</h3>', tools, rows: L, cols, search: (e) => e.s.name + ' ' + e.s.cm, ph: 'Search SEs or CMs', rowAct: { act: 'vpSe', args: (e) => ({ id: e.s.id }) }, sort: { k: 'mo', d: -1 }, noun: 'SEs', noCols: true, export: true, exportIcon: true, pageSize: 25 })}</section>`;
    const inc = P.vpTInc ? P.vpTInc({ split: 1 }) : { aiC: '' };
    return o && o.split ? { ai: inc.aiC || '', body: `${cmT}${seT}${cohC}` } : `${inc.aiC || ''}${cmT}${seT}${cohC}`; // 8 Dec user: SE earnings straight under CM earnings
  };

  /* ---- Payouts: the month's payout cycle (weeks confirmed, paid monthly with payroll), past months and disputes ---- */
  P.vpI2Pay = (o) => { const N = P.vpNat(); const a = agg(N.ses); const w = P.wk ? P.wk() : { no: 46, from: '9 Nov', to: '15 Nov', day: 2, len: 7 };
    const DS = P.vpDisp ? P.vpDisp() : []; const open = DS.filter((x) => x.st === 'Open');
    const kpis = `<section class="vp-pulse ov"><div class="vp-k4">${kpI2('Confirmed so far', 'wallet', P.inr(a.conf), [`<span class="ov-kw mu">Closed weeks of November</span>`], 'Weeks that have closed and are confirmed; they are paid with December payroll.')}
      ${kpI2('Expected payable', 'check', P.inr(a.earned - a.riskM), [`<span class="ov-kw mu">${P.inr(a.riskM)} may be held at the gate</span>`], 'Total earnings minus the earnings of SEs pacing below 70% of their monthly gate.')}
      ${kpI2('Fair-workday cuts', 'alert', P.inr(a.ded), [`<span class="ov-kw mu">${P.num(a.fwN)} SEs below it, last 8 field days</span>`], 'Weekly core incentive removed by the fair-workday rule, judged on the last 8 field days.')}
      ${kpI2('Open payout disputes', 'flag', P.num(open.length), [`<span class="ov-kw mu">${P.inr(sum(open, (x) => x.amt))} in question</span>`], 'Disputes CMs escalated to you.')}</div></section>`;
    const per = [['October 2026', 'Paid 7 Nov with payroll', a.paid, 'Paid', 'pos'], [`Week ${w.no - 2}`, '26 Oct to 1 Nov, November share', a.w44, 'Confirmed', 'info'], [`Week ${w.no - 1}`, '2 to 8 Nov', a.w45, 'Confirmed', 'info'], [`Week ${w.no}`, `${String(w.from).replace(/ \w+$/, '')} to ${w.to}, day ${w.day} of ${w.len}`, a.wkcore, 'Provisional', 'warn'], [`Weeks ${w.no + 1} to ${w.no + 3}`, '16 to 30 Nov', null, 'Upcoming', 'out'], ['Monthly schemes', 'New customer bonus, local schemes, product campaigns', Math.max(0, a.earned - a.w44 - a.w45 - a.wkcore), 'Provisional', 'warn']]; const bdg = (t, tone) => (P.badge ? P.badge(t, tone) : chip(t, 'med')); // 8 Dec UI review: the CM payouts table's status badges
    const cyc = plain('Payout schedule', tbl('<th>Period</th><th>Dates</th><th class="num">Amount</th><th>Status</th>', per.map(([l, dd, vv, st, tone]) => `<tr><td><b>${esc(l)}</b></td><td>${esc(dd)}</td><td class="num">${vv == null ? '<span class="vp-mu">—</span>' : P.inr(vv)}</td><td>${bdg(st, tone)}</td></tr>`).join(''), `<td><b>November to date</b></td><td>Paid with December payroll</td><td class="num"><b>${P.inr(a.earned)}</b></td><td></td>`, 'vp-tnum'));
    const cmOf = (x) => ((N.cl.find((c) => c.id === x.cl) || {}).cm || '');
    const dsp = plain('Payout disputes', DS.length ? tbl('<th>SE</th><th>CM</th><th>Issue</th><th class="num">Amount</th><th>Raised</th><th>Status</th>', DS.slice().sort((x, y) => (y.st === 'Open' && y.age >= 3) - (x.st === 'Open' && x.age >= 3) || (y.st === 'Open') - (x.st === 'Open') || y.amt - x.amt).map((x) => `<tr class="click" data-act="go" data-href="#/vpdispute/${x.id}"><td><b>${esc(x.se)}</b></td><td>${esc(cmOf(x))}</td><td>${esc(x.why)}</td><td class="num">${P.inr(x.amt)}</td><td>${x.age} days ago</td><td>${x.st === 'Open' && x.age >= 3 ? chip('Overdue', 'crit') : chip(x.st, x.st === 'Open' ? 'high' : x.st === 'Accepted' ? 'ok' : 'crit')}</td></tr>`).join(''), '', 'vp-tnum') : `<p class="vp-mu">No disputes.</p>`);
    return o && o.split ? { kpis, cyc, dsp } : `${kpis}${cyc}${dsp}`;
  };
  // 8 Dec user ("earnings and payout should be combined"): one tab, money first (KPIs, the month's payout weeks), then who earns it (CMs, cohorts, SEs), then disputes
  P.vpI2EP = (R) => { const p = P.vpI2Pay({ split: 1 }); const e = P.vpI2Earn(R, { split: 1 }); return `${p.kpis}${e.ai}${p.cyc}${e.body}${p.dsp}`; };
  const chip = (t, tone) => `<span class="tmx-pri ${tone}">${t}</span>`;
  P.css && P.css(`body .app[class*="r-vp"] .main table.vp-i2cm .tmx-pri.med:not(#a):not(#b):not(#c):not(#d){color:#4a5571!important;background:#f6f7f9!important;border-color:#e3e6ec!important}body .app[class*="r-vp"] .main table.vp-i2cm tr > td:last-child:not(#a):not(#b):not(#c):not(#d)::after{display:none!important;content:none!important}body .app[class*="r-vp"] .main table.vp-i2cm tr > td:last-child:not(#a):not(#b):not(#c):not(#d){padding-right:20px!important}.vp-i2f{display:flex;gap:8px;flex-wrap:wrap}.vp-gbl{display:flex;flex-direction:column;gap:16px;margin:4px 0 16px}.vp-gbr{display:grid;grid-template-columns:minmax(0,150px) minmax(80px,1fr) 104px;gap:12px;align-items:center;min-height:28px;color:inherit;text-decoration:none}@media (max-width:640px){.vp-gbr{grid-template-columns:minmax(0,1fr) auto;row-gap:6px}.vp-gbr .n{white-space:normal}.vp-gbr .dsc-sb{grid-column:1/-1;order:3}}body .app .main table.vp-i2cm:not(#a):not(#b) td.num{white-space:nowrap}body .app .main table.vp-i2cm:not(#a){min-width:860px}body .app .main table.vp-pbt:not(#a):not(#b) td.num{white-space:nowrap}body .app .main table.vp-tnum:not(#a):not(#b):not(#c) th.num{text-align:right!important}body .app .main table.vp-tnum:has(tbody tr[data-href]):not(#a):not(#b):not(#c):not(#d):not(#e):not(#f):not(#g) th.num:last-child{padding-right:40px!important}.vp-gbr .n{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vp-gbr .v{font-size:12.5px;color:#6b7489;text-align:right;white-space:nowrap}.vp-gbr:hover .n{text-decoration:underline}.vp-i2f .inp{height:32px;width:auto;min-width:150px}
  body .app .main table.vp-i2cm:not(#a):not(#b) thead th{white-space:normal!important;vertical-align:bottom}body .app .main table.vp-i2cm:not(#a):not(#b) td,body .app .main table.vp-i2cm:not(#a):not(#b) th{min-width:0!important;padding-left:10px;padding-right:10px}
  table.vp-i2cm td small,table.vp-i2cm td.num small{display:block;color:#6b7489;font-size:12px}
  `);
})();
