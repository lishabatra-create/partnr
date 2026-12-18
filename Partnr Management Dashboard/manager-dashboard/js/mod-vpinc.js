/* Partnr VP · Incentives & Payouts, reworked 8 Dec 2026 (user: "a push to people whose gate is not unlocked … AI insight, most of
   them are in Bangalore, nudge them … a list of people whose gate is still locked … programs and schemes under Overview … 4 to 6
   KPIs … which target helped get the most incentives … schemes as cards: the scheme, who earned, gate locked / unlocked, who
   earned the most … New incentive program on every tab").
   Two tabs. Overview: KPIs → AI insights → decisions → monthly gate by cluster + earned by target → SEs at risk of losing their
   incentives (nudge one or all) → every scheme as a card. Payouts: the payout cycle, earnings by CM, every SE, disputes.
   All money comes from the one per-SE payout model (P.vpEarn / P.vpEarnAgg), the same as the CM's Incentives page. */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined' || !P.routes || !P.routes.vpincentives || !P.vpEarn || !P.vpEarnAgg || !P.vp3T) return;
  const esc = P.esc, D = P.D, S = P.vpH.S, ic = P.vpH.ic, sum = P.vpH.sum, T = P.vp3T;
  const agg = P.vpEarnAgg, earn = P.vpEarn;
  const pc = (v) => `${Math.round(v * 100)}%`;
  const first = (n) => String(n || '').split(' ')[0];
  const GLW = { open: 'Gate open', atrisk: 'Gate at risk', locked: 'Gate locked' }, GLM = { open: 'On track', atrisk: 'Behind', locked: 'At risk' };
  const TONEM = { open: 'ok', atrisk: 'high', locked: 'crit' };
  const ST3 = ['linear-gradient(90deg,#a3dcc0,#5cb88e)', 'linear-gradient(90deg,#f9cfa6,#efa266)', 'linear-gradient(90deg,#f3bcb6,#e3827a)']; // success, warning, danger (Figma Progress bar 41:24)
  const ST3K = ['#5cb88e', '#efa266', '#e3827a'];
  const COL = (nm) => (T.COHD.find((z) => z[0] === nm) || [0, '#c9ced8'])[1];
  const V = (S.vi = S.vi || { st: 'all', ty: 'all', ss: 'live' });
  const MON = () => (D && D.now ? D.now.toLocaleString('en-IN', { month: 'long' }) : 'November');
  const clAgg = (c) => agg(c.list || [], 'cl:' + c.id + ':' + (c.list || []).length);
  // 9 Dec user ("KPI sub text doesn't follow yesterday's change"): the line under the number is the change vs last period, as on every VP page; the old status line moves to the tooltip
  const kch = (key, cur, per, o) => { o = o || {}; return Object.assign(P.kCmp(cur, P.kPrev('vi-' + key, cur, { per: per === 'week' ? 'week' : 'month', int: o.int, sp: o.sp || 0.12 }), per, { abs: o.int, inv: o.inv }), { l: per === 'week' ? 'vs last week' : 'vs last month' }); };
  const kpi = (l, icon, v, foot, t, m) => P.kpiCard({ l, icon, v, chip: '', foot: [m ? P.kFoot(m) : `<span class="ov-kw mu">${foot}</span>`], t: m ? `${String(foot).replace(/<[^>]+>/g, '')}. ${t || ''}` : t }).replace('cc5 c5-kpi s3', 'cc5 c5-kpi ov-k');
  const section = (id, title, body, right) => `<section class="vp-sec"${id ? ` id="${id}"` : ''}><div class="vp-sh"><h3>${title}</h3>${right ? `<span class="vp-shr">${right}</span>` : ''}</div>${body}</section>`;

  /* ---------- schemes: every central program, local scheme and product campaign, with who it reaches and who earns ---------- */
  const TGT = { gmv: 'Retail GMV', partnr: 'Partnr GMV', newc: 'New customers', uniq: 'Unique customers' };
  const tgtOf = (x) => { if (x.id === 'INC-PBM' || x.cat === 'prod' || x.metric === 'share') return 'partnr'; if (x.id === 'INC-NCB' || x.metric === 'acq') return 'newc'; if (x.metric === 'react') return 'uniq'; return 'gmv'; };
  const TY = { core: 'Central', drive: 'Local', prod: 'Product' };
  const ST = { Active: ['Live', 'pos'], Scheduled: ['Scheduled', 'out'], Completed: ['Ended', 'out'], 'Pending approval': ['Waiting for you', 'warn'] };
  const eligOf = (x, N) => { const el = x.elig || {}; if (el.t === 'Cluster') return N.ses.filter((s) => s.cl === el.v); if (el.t === 'City') return N.ses.filter((s) => s.city === el.l); return N.ses; };
  const WEEKLY = ['INC-OPD', 'INC-PBM', 'INC-TSM']; // weekly central programs: confirmed weeks are shared across them, as in P.vpEarnAgg
  const val = (e, id) => (P.vpSchV ? P.vpSchV(e, id) : e.sch[id] || 0); // one rule with P.vpEarnAgg (mod-vp7)
  const schemes = (N, A) => { const Y = P.vpSes.model(); const tp = {}; Y.forEach((y) => { const r = P.vpSeTargets(y).rows.find((z) => z.k === 'newc'); tp[y.s.id] = r ? r.p : 0; });
    return (D.incSchemes || []).map((x) => { const el = eligOf(x, N); const E = el.map(earn).filter((e) => e && e.coh !== 'None');
      const local = x.cat !== 'core' && (x.elig || {}).t !== 'All'; const mEnd = x.cat === 'core' && x.dur === 'Monthly'; // a month-end bonus pays nothing until the month closes
      const earns = (e) => (mEnd ? (tp[e.s.id] || 0) >= 1 : val(e, x.id) > 0);
      const paid = local ? sum(E, (e) => val(e, x.id)) : (A.sch[x.id] || 0); const n = E.filter(earns).length;
      const top = mEnd ? null : E.filter((e) => val(e, x.id) > 0).sort((a, b) => val(b, x.id) - val(a, x.id))[0];
      const lock = E.filter((e) => !earns(e) && e.gate === 'locked'); const blk = lock.length, yet = E.filter((e) => !earns(e) && e.gate !== 'locked').length; // 9 Dec UX review: bar and Nudge button count the same SEs
      return { x, ty: x.cat, el: E.length, paid, n, mEnd, top, yet, blk, lock, tgt: tgtOf(x), st: ST[x.status] || [x.status, 'out'] }; }); };

  /* ---------- Overview ---------- */
  const overview = (R) => { const q = (R && R.q) || {};
    const N = P.vpNat(); const A = agg(N.ses); const SC = schemes(N, A);
    const live = SC.filter((s) => s.x.status === 'Active'); const wait = (P.vpH.Q || []).filter((x) => x.k === 'Incentive scheme' && !x.done).length; // 9 Dec: the same list as Needs your decision
    const wkN = A.wk.open + A.wk.atrisk + A.wk.locked;
    // 9 Dec user ("4 or 6 KPIs"): Due in December left Overview; it is on Payouts
    const kp = `<section class="vp-pulse ov"><div class="vp-k4">${kpi(`Earned in ${MON()}`, 'wallet', P.inr(A.earned), `${P.inr(A.earned / Math.max(1, A.elig))} per SE`, 'Central programs, local schemes and product campaigns earned by SEs this month.', kch('earn', A.earned, 'month'))}
      ${kpi('Weekly gate open', 'check', `${P.num(A.wk.open)}<small class="ov-kt"> of ${P.num(wkN)}</small>`, 'Others behind or locked', 'SEs whose weekly gate is open, so this week’s incentives count.', kch('wk', A.wk.open, 'week', { int: 1 }))}
      ${kpi('Earnings at risk', 'alert', P.inr(A.riskM), 'Held at the monthly gate', `November earnings of SEs pacing below 70% of their monthly gate. Missing the monthly gate loses the month’s incentives, weekly ones included.`, kch('risk', A.riskM, 'month', { inv: 1 }))}
      ${kpi('Live schemes', 'target', P.num(live.length), wait ? `${wait} waiting for you` : 'None waiting for you', 'Central programs, local schemes and product campaigns live today.', kch('live', live.length, 'month', { int: 1, sp: 0.3 }))}</div></section>`;

    // AI insights
    const items = []; const cr = N.cl.map((c) => ({ c, r: clAgg(c) })).sort((a, b) => b.r.riskMn - a.r.riskMn);
    if (cr[0] && cr[0].r.riskMn) { const c = cr[0].c; const by = {}; (c.list || []).map(earn).filter((e) => e && e.riskM).forEach((e) => { by[e.coh] = (by[e.coh] || 0) + 1; }); const tc = Object.entries(by).sort((a, b) => b[1] - a[1])[0] || ['', 0];
      items.push({ k: `${cr[0].r.riskMn} SEs`, tone: 'neg', pre: '', post: ` in ${esc(c.name)} may lose ${MON()}’s incentives`, why: `${tc[1]} are ${esc(tc[0])} SEs behind on ${tc[0] === 'Orange' ? 'their Partnr GMV' : 'new and reactivated customers'}; ${esc(first(c.cm))} can push them at check-ins`, href: `#/vpincentives?cl=${c.id}&to=vi-lock` }); }
    const coh = T.COHD.map(([nm]) => { const xs = N.ses.filter((s) => { const e = earn(s); return e && e.coh === nm; }); const r = agg(xs, 'vicoh:' + nm + ':' + xs.length); return { nm, r, sh: r.mo.locked / Math.max(1, r.elig) }; }).sort((a, b) => b.sh - a.sh)[0];
    if (coh && coh.sh > 0) items.push({ k: pc(coh.sh), tone: 'neg', pre: `${coh.nm} cohort: `, post: ' of its SEs are at risk on the monthly gate', why: coh.nm === 'Orange' ? 'Their monthly gate is their own Partnr GMV target' : 'Their monthly gate is their own new and reactivated customer target', href: `#/vpincentives?co=${coh.nm}&to=vi-lock` });
    const byT = Object.keys(TGT).map((k) => ({ k, v: sum(SC.filter((s) => s.tgt === k), (s) => s.paid) })).sort((a, b) => b.v - a.v);
    if (byT[0] && byT[0].v) items.push({ k: P.inr(byT[0].v), tone: '', pre: `${TGT[byT[0].k]} schemes paid `, post: ', the most of any target', why: `${pc(byT[0].v / Math.max(1, A.earned))} of everything earned this month`, href: '#/vpincentives?to=vi-tgt' });
    const lowR = live.filter((s) => s.el >= 20 && !s.mEnd).map((s) => Object.assign(s, { rr: s.n / Math.max(1, s.el) })).sort((a, b) => a.rr - b.rr)[0];
    if (lowR && lowR.rr < 0.5) items.push({ k: `${lowR.n} of ${lowR.el}`, tone: 'neg', pre: `${esc(lowR.x.name)}: `, post: ' SEs earning', why: `${lowR.yet} haven’t earned yet and ${lowR.blk} more have their weekly gate locked`, href: '#/vpincentives?to=vi-sch' });
    const ai = P.vpIns ? P.vpIns({ title: 'Incentive insights', items, max: 4 }) : '';

    const dec = T.tSch('att') || '';

    // Monthly gate by cluster + earned by target, side by side
    const C3 = ST3; // 9 Dec user ("what are the colours… not in the design system"): the design system's state fills, as on the Progress bar component
    const gi = N.cl.map((c) => { const r = clAgg(c); return { c, r, sh: r.mo.locked / Math.max(1, r.elig) }; }).sort((a, b) => b.sh - a.sh);
    const gate = `<section class="vp-ps vp-ovc"><div class="vp-psh"><h3>Monthly gate by cluster</h3></div><div class="vp-gbl vi-gbl">${gi.map(({ c, r }) => `<button type="button" class="vp-gbr vi-gbr" data-act="modal" data-n="viGateAI" data-id="${c.id}"><span class="n">${esc(c.name)}</span>${P.shareBar({ label: c.name + ' monthly gate', fmt: (v) => `${v} SE${v === 1 ? '' : 's'}`, parts: ['open', 'atrisk', 'locked'].map((g, i) => ({ l: GLM[g], v: r.mo[g], c: C3[i] })) })}<span class="v num">${r.mo.locked} of ${r.elig} at risk</span></button>`).join('')}</div></section>`; /* 9 Dec user: no legend (hover names each part); a click opens the AI read of the cluster */
    const Y = P.vpSes.model(); const ids = new Set(N.ses.map((s) => s.id)); const TR = Y.filter((y) => ids.has(y.s.id)).map((y) => P.vpSeTargets(y));
    const oth = Math.max(0, A.earned - sum(byT, (x) => x.v)); const mx = Math.max(1, oth, ...byT.map((x) => x.v));
    const tg = `<section class="vp-ps vp-ovc" id="vi-tgt"><div class="vp-psh"><h3>Earned by target</h3></div><div class="vi-tl2">${['gmv', 'partnr', 'newc', 'uniq'].map((k) => { const v = (byT.find((x) => x.k === k) || {}).v || 0; const sc = SC.filter((s) => s.tgt === k && s.x.status === 'Active'); const on = TR.filter((t) => { const r = t.rows.find((z) => z.k === k); return r && (P.vpOnPace ? P.vpOnPace(r.p) : r.p >= 1); }).length;
      return `<div class="vi-tr2" data-vh="${esc(`<b>${TGT[k]}</b><span>${P.inr(v)} earned · ${pc(v / Math.max(1, A.earned))} of all</span><span>${pc(on / Math.max(1, TR.length))} of SEs on pace</span>`)}"><span class="vi-tn2"><b>${TGT[k]}</b><small>${sc.length ? `${sc.length} live scheme${sc.length === 1 ? '' : 's'}` : 'No live scheme'}</small></span><span class="vi-tb2"><i style="width:${Math.max(1.5, v / mx * 100).toFixed(1)}%"></i></span><span class="vi-tv2"><b class="num">${P.inr(v)}</b><small>${pc(v / Math.max(1, A.earned))} of all</small></span></div>`; }).join('')}${oth >= 1000 ? `<div class="vi-tr2"><span class="vi-tn2"><b>Other local schemes</b><small>No scheme card yet</small></span><span class="vi-tb2"><i class="o" style="width:${(oth / mx * 100).toFixed(1)}%"></i></span><span class="vi-tv2"><b class="num">${P.inr(oth)}</b><small>${pc(oth / Math.max(1, A.earned))} of all</small></span></div>` : ''}</div></section>`; /* 9 Dec user: rows as list rows, the same bar treatment as the gate bars, no footnote */
    const row = `<div class="vp-ovg">${gate}${tg}</div>`;

    // SEs at risk of losing incentives
    const lock = lockList(N, q);

    // schemes as cards
    const cards = schemeCards(N, SC);
    return `${kp}${ai}${dec}${row}${lock}${cards}`; };

  /* ---------- SEs at risk of losing their incentives: what each needs, one-tap nudge ---------- */
  const LS = [['all', 'All at risk'], ['month', 'Monthly gate at risk'], ['behind', 'Behind on the monthly gate'], ['week', 'Weekly gate locked']];
  const lockList = (N, q) => { const st = LS.some((x) => x[0] === V.st) ? V.st : 'all'; const cl = V.cl != null ? V.cl : q.cl || ''; const co = V.co != null ? V.co : q.co || '';
    const L = N.ses.map(earn).filter((e) => e && e.coh !== 'None').filter((e) => (st === 'month' ? e.ms === 'locked' : st === 'behind' ? e.ms === 'atrisk' : st === 'week' ? e.gate === 'locked' : e.ms === 'locked' || e.gate === 'locked'))
      .filter((e) => (!cl || e.s.cl === cl) && (!co || e.coh === co)).map((e) => { const m = P.mGate ? P.mGate(e.d) : null; const o = e.coh === 'Orange';
        const need = m ? (o ? `${P.inr(Math.max(0, m.need - m.have) * (e.k || 1))} more Partnr GMV` : `${Math.max(0, m.need - m.have)} more new or reactivated customers`) : '';
        return { id: e.s.id, e, need, stake: e.mon.total, gp: m && m.need ? m.have / m.need : 1, c: N.cl.find((z) => z.id === e.s.cl) || {} }; }).sort((a, b) => a.gp - b.gp || b.stake - a.stake); /* 9 Dec user ("why are all the cohorts yellow"): furthest from the gate first, so every cohort shows, not the biggest earners */
    const pill = (t, tone) => `<span class="tmx-pri ${tone}">${t}</span>`;
    const cols = [
      { k: 'name', l: 'SE', v: (r) => r.e.s.name, r: (r) => `<span class="vp-who">${P.av(r.e.s.name, r.e.s.photo || null, 'sm')}<span><b>${esc(r.e.s.name)}</b><small>${esc(r.e.s.store)}</small></span></span>` },
      { k: 'cl', l: 'Cluster', v: (r) => r.c.name || '', r: (r) => `${esc(r.c.name || '')}<small>${esc(r.c.cm || '')}</small>` },
      { k: 'coh', l: 'Cohort', v: (r) => r.e.coh, r: (r) => `<span class="vi-coht"><i style="background:${COL(r.e.coh)}"></i>${esc(r.e.coh)}</span>` },
      { k: 'gate', l: 'Gate', tip: 'At risk: below 70% of the monthly gate pace, so the month’s incentives may be lost.', v: (r) => ({ locked: 0, atrisk: 1, open: 2 })[r.e.ms] || 0, r: (r) => `${r.e.ms ? pill(GLM[r.e.ms], TONEM[r.e.ms]) : ''}${r.e.gate === 'locked' ? '<small>Weekly gate locked</small>' : ''}` },
      { k: 'need', l: 'Needs by 30 Nov', nosort: 1, cls: 'wrap', r: (r) => esc(r.need || '—') },
      { k: 'stake', l: 'At stake', num: 1, v: (r) => r.stake, r: (r) => `<b>${P.inr(r.stake)}</b>` },
      { k: 'act', l: '', nosort: 1, r: (r) => `<span class="vp-ra" data-stop="1"><button type="button" class="btn xs" data-act="modal" data-n="vpNudgeSes" data-ses="${r.id}" data-text="${esc(`${first(r.e.s.name)}, your ${MON()} incentives of ${P.inr(r.stake)} depend on the monthly gate. You need ${r.need || 'a little more'} by 30 Nov to keep them. Plan your visits around it this week.`)}">Nudge</button></span>` }];
    const sel = (id, opts, cur, act) => P.ddF(id, '', opts, cur, act, { on: !!cur && cur !== 'all' });
    const ids = L.map((r) => r.id).join(',');
    const tools = `<div class="vt-tools">${sel('vi-st', LS, st, 'viSt')}${sel('vi-cl', [['', 'All clusters']].concat(N.cl.map((c) => [c.id, c.name])), cl, 'viCl')}${sel('vi-co', [['', 'All cohorts']].concat(T.COHD.map(([nm]) => [nm, nm + ' cohort'])), co, 'viCo')}${L.length ? `<button type="button" class="btn sm" data-act="modal" data-n="vpNudgeSes" data-ses="${ids}" data-text="${esc(`Your ${MON()} incentives depend on the monthly gate, and you are behind it. Focus this week on what your gate needs so you keep what you have earned.`)}">${ic('send', 14)}Nudge all ${L.length}</button>` : ''}</div>`;
    const t = P.table({ id: 'vi-lock-t', title: '<h3 class="vp-tth">SEs at risk of losing incentives</h3>', tools, rows: L, cols, noun: 'SEs', noCols: true, export: true, exportIcon: true, pageSize: 10, rowAct: { act: 'vpSe', args: (r) => ({ id: r.id }) }, search: (r) => `${r.e.s.name} ${r.e.s.store} ${r.c.name || ''} ${r.c.cm || ''}`, ph: 'Search SE, store or CM' });
    return `<section class="vp-ps vp-ttl" id="vi-lock">${t}</section>`; };

  /* 9 Dec user: a cluster's monthly gate, read by AI on click: who is at risk, why, what it costs, one action */
  P.modals.viGateAI = (m) => { const N = P.vpNat(); const c = N.cl.find((z) => z.id === m.id); if (!c) return { title: 'Monthly gate', body: '' }; const r = clAgg(c);
    const E = (c.list || []).map(earn).filter((e) => e && e.coh !== 'None'); const risk = E.filter((e) => e.ms === 'locked'); const by = {}; risk.forEach((e) => { by[e.coh] = (by[e.coh] || 0) + 1; });
    const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0] || ['', 0]; const stake = sum(risk, (e) => e.mon.total); const o = top[0] === 'Orange';
    const tile = (l, v, cls) => `<div class="vi-sdt"><small>${l}</small><b class="num ${cls || ''}">${v}</b></div>`;
    const why = risk.length ? `Mostly ${esc(top[0])} SEs (${top[1]} of ${risk.length}): they are short on ${o ? 'Partnr orders' : 'first orders from new shops'}, which is their gate, so ${P.inr(stake)} is held.` : 'No SE here is at risk on the monthly gate.';
    const act = risk.length ? `Ask ${first(c.cm)} for ${o ? 'Partnr kits on every repeat visit' : 'two new-shop visits a day'} until the 25th.` : '';
    return { title: `${esc(c.name)}: monthly gate`, sub: `${esc(c.cm)} · ${r.elig} SEs`,
      body: `<div class="vi-sd"><div class="vi-sdg">${tile('On track', P.num(r.mo.open), 'pos')}${tile('Behind', P.num(r.mo.atrisk), 'warn')}${tile('At risk', P.num(r.mo.locked), 'neg')}</div>
        <div class="vi-gai ds-ai-card"><span class="vi-gaih">${ic('sparkle', 14)}What is happening</span><p>${why}</p>${act ? `<p>${act}</p>` : ''}</div></div>`,
      foot: `<a class="btn ghost" href="#/vpincentives?cl=${c.id}&to=vi-lock" data-act="close" data-w="modal">View SEs</a><span class="sp"></span>${risk.length ? `<button type="button" class="btn primary" data-act="modal" data-n="vpNudgeCm" data-cl="${c.id}" data-text="${esc(`${risk.length} SEs in ${c.name} are at risk on the monthly gate, mostly ${top[0]}. Can you push them at check-ins this week?`)}">Nudge ${esc(first(c.cm))}</button>` : ''}` }; };

  /* ---------- schemes as cards ---------- */
  let VSC = null;
  /* 9 Dec: the scheme pop-up the card opens: who is earning, who is locked out, the money, and one action */
  P.modals.viSchD = (m) => { if (!VSC) return { title: 'Scheme', body: '<p class="vp-mu">Open it from Incentives.</p>' }; const s = VSC.SC.find((z) => String(z.x.id) === String(m.id)); if (!s) return { title: 'Scheme', body: '<p class="vp-mu">Not found.</p>' };
    const x = s.x; const where = x.cat === 'drive' || x.cat === 'prod' ? (x.elig || {}).l : 'All SEs';
    const tile = (l, v) => `<div class="vi-sdt"><small>${l}</small><b class="num">${v}</b></div>`;
    const bar = s.el ? P.shareBar({ label: `${x.name}: eligible SEs`, parts: [{ l: s.mEnd ? 'On course' : 'Earning', v: s.n, c: '#3d63b8' }, { l: 'Not earning yet', v: s.yet, c: '#c9d6f2' }, { l: 'Weekly gate locked', v: s.blk, c: '#e3827a' }] }) + P.chartKey([{ l: s.mEnd ? 'On course' : 'Earning', c: '#3d63b8' }, { l: 'Not earning yet', c: '#c9d6f2' }, { l: 'Weekly gate locked', c: '#e3827a' }]) : '';
    const top = s.top ? `<div class="vi-sdr"><span>Top earner</span><b>${esc(s.top.s.name)}</b><span class="num">${P.inr(val(s.top, x.id))}</span></div>` : '';
    const nud = s.lock.length && x.status === 'Active' ? `<button type="button" class="btn primary" data-act="modal" data-n="vpNudgeSes" data-ses="${s.lock.map((e) => e.s.id).join(',')}" data-text="${esc(`${x.name} is live and you can earn ${x.reward}. Your weekly gate is locked, so open it first: focus on your gate target today.`)}">Nudge ${s.lock.length} locked SEs</button>` : '';
    return { title: esc(x.name), sub: `${TY[x.cat] || ''} · ${esc(where || '')} · ${/^Every /.test(String(x.from)) ? `Weekly, ${esc(String(x.from).replace(/^Every /, ''))} to ${esc(x.to)}` : `${esc(x.from)} to ${esc(x.to)}`}`,
      body: `<div class="vi-sd"><p class="vi-sdx">Pays <b>${esc(x.reward || 'not set')}</b> and counts toward <b>${TGT[s.tgt]}</b>.</p>
        <div class="vi-sdg">${tile('Eligible SEs', P.num(s.el))}${tile(s.mEnd ? 'On course' : 'Earning', P.num(s.n))}${tile(s.mEnd ? 'Paid' : 'Paid this month', s.mEnd ? 'At month end' : P.inr(s.paid))}</div>
        ${bar ? `<div class="vi-sdb"><h4>Eligible SEs</h4>${bar}</div>` : ''}${top}</div>`,
      foot: `<span class="sp"></span><button type="button" class="btn" data-act="close" data-w="modal">Close</button>${nud}` }; };
  const schemeCards = (N, SC) => {
    const ty = ['all', 'core', 'drive', 'prod'].includes(V.ty) ? V.ty : 'all'; const ss = ['live', 'other'].includes(V.ss) ? V.ss : 'live';
    const isLive = (s) => s.x.status === 'Active';
    const drafts = (T.progs ? T.progs() : []).filter((p) => p.status !== 'Live');
    const pool = SC.filter((s) => (ty === 'all' || s.ty === ty) && (ss === 'live' ? isLive(s) : !isLive(s)));
    const AA = agg(N.ses); const amt = (k) => P.inr(k === 'all' ? AA.earned : k === 'core' ? AA.core : k === 'drive' ? AA.drive : AA.prod);
    const tySeg = `<div class="pseg" role="tablist" aria-label="Scheme type">${[['all', 'All'], ['core', 'Central'], ['drive', 'Local'], ['prod', 'Product']].map(([v, l]) => `<button type="button" role="tab" aria-selected="${ty === v}" class="${ty === v ? 'on' : ''}" data-act="viTy" data-v="${v}">${l}</button>`).join('')}</div>`;
    const ssSeg = `<div class="pseg" role="tablist" aria-label="Status">${[['live', 'Published'], ['other', 'Draft']].map(([v, l]) => `<button type="button" role="tab" aria-selected="${ss === v}" class="${ss === v ? 'on' : ''}" data-act="viSs" data-v="${v}">${l}</button>`).join('')}</div>`;
    const C3 = ['#3d63b8', '#e8a33a', '#d9534f'];
    /* 9 Dec user: scheme cards rebuilt on the design system's Item card (the Campaign card build, cqa-*): header with type and who, the SEs earning against everyone eligible on one plain bar,
       two money facts, one foot line with one action on the right. The whole card opens the scheme pop-up */
    const card = (s) => { const x = s.x; const where = x.cat === 'drive' || x.cat === 'prod' ? (x.elig || {}).l : 'All SEs';
      const ended = x.status === 'Completed', pend = x.status === 'Pending approval';
      const pill = pend ? P.badge('Pending approval', 'warn', true) : ended ? P.badge('Ended', '', true) : P.badge(s.st[0], s.st[1], true);
      const W = (v) => (Math.max(0, Math.min(1, v)) * 100).toFixed(1) + '%';
      const mid = pend ? `<div class="cqa-v"><b class="num">${P.num(s.el || 0)}</b><small>SEs eligible</small></div><div class="cqa-bar e"></div><div class="cqa-s"><span>Waiting for your approval</span></div>`
        : `<div class="cqa-v"><b class="num">${P.num(s.n)}</b><small>/ ${P.num(s.el)} SEs ${s.mEnd ? 'on course' : 'earning'}</small></div><div class="cqa-bar" title="${pc(s.n / Math.max(1, s.el))} of eligible SEs"><i style="width:${W(s.n / Math.max(1, s.el))}"></i></div>
        <div class="cqa-s"><span>${ended ? 'Ended' : s.blk ? `Weekly gate locked for ${P.num(s.blk)} of them` : s.yet ? `${P.num(s.yet)} eligible SEs not earning yet` : 'Every eligible SE is earning'}</span></div>`;
      const facts = `<div class="cqa-f cqa-f2"><div><em>Reward</em><b title="${esc(x.reward || '')}">${esc(x.reward || 'Not set')}</b></div><div><em>${s.mEnd ? 'Paid' : 'Paid this month'}</em><b class="num">${s.mEnd ? 'At month end' : P.inr(s.paid)}</b></div></div>`;
      const go = `<a class="cqa-go" href="#" data-act="modal" data-n="viSchD" data-id="${esc(x.id)}">View scheme${ic('right', 14)}</a>`;
      const foot = pend ? `<span>Sent by ${esc((x.by || 'the CM'))}</span><button type="button" class="btn xs" data-act="modal" data-n="vpSchM" data-id="VQ-${esc(x.id)}">Review</button>`
        : !ended && s.lock.length ? `<span class="st-r">${P.num(s.lock.length)} locked out</span><button type="button" class="btn xs" data-act="modal" data-n="vpNudgeSes" data-ses="${s.lock.map((e) => e.s.id).join(',')}" data-text="${esc(`${x.name} is live and you can earn ${x.reward}. Your weekly gate is locked, so open it first: focus on your gate target today.`)}">${ic('send', 13)}Nudge</button>`
        : `<span>${/^Every /.test(String(x.from)) ? `Weekly, ${esc(String(x.from).replace(/^Every /, ''))} to ${esc(x.to)}` : `${esc(x.from)} to ${esc(x.to)}`}</span>${go}`;
      return `<article class="cc5 cqa-card vi-sc2" data-act="modal" data-n="viSchD" data-id="${esc(x.id)}">
        <div class="cqa-hd"><div class="cqa-tt"><h4 title="${esc(x.name)}">${esc(x.name)}</h4><span>${TY[x.cat] || ''} · ${esc(where || '')}</span></div>${pill}</div>
        <div class="cqa-m"><em>Counts toward ${TGT[s.tgt]}</em>${mid}</div>${facts}
        <div class="cqa-ft" data-stop="1">${foot}</div></article>`; };
    VSC = { N, SC }; /* for the scheme pop-up */
    const dcard = (p) => `<article class="cc5 cqa-card vi-sc2" data-act="vpProgEdit" data-id="${p.id}">
        <div class="cqa-hd"><div class="cqa-tt"><h4 title="${esc(p.name)}">${esc(p.name)}</h4><span>Central · ${esc(p.scope)}</span></div>${P.badge(p.status === 'Paused' ? 'Paused' : 'Draft', '', true)}</div>
        <div class="cqa-m"><em>Measured on ${esc(p.metric)}</em><div class="cqa-v"><b class="num">Not live</b></div><div class="cqa-bar e"></div><div class="cqa-s"><span>${esc(p.period)}</span></div></div>
        <div class="cqa-f cqa-f2"><div><em>Reward</em><b title="${esc(p.rule)}">${esc(p.rule)}</b></div><div><em>Paid this month</em><b class="num">₹0</b></div></div>
        <div class="cqa-ft" data-stop="1"><span>${p.status === 'Paused' ? 'Paused' : 'Not published yet'}</span><button type="button" class="btn xs" data-act="vpProgEdit" data-id="${p.id}">${ic('edit', 13)}Edit</button></div></article>`;
    const list = pool.map(card).concat(ss === 'other' && (ty === 'all' || ty === 'core') ? drafts.map(dcard) : []);
    return `<section class="vp-sec" id="vi-sch"><div class="vp-sh"><h3>Schemes</h3></div><div class="vt-tools vi-sctools">${tySeg}${ssSeg}</div>${list.length ? `<div class="vi-scg3 vi-scg4">${list.join('')}</div>` : `<p class="vp-mu">No schemes here.</p>`}${ty === 'drive' || ty === 'all' ? `<p class="vp-mu vp-mdn">Local scheme cards are North Cluster 1’s for now. Other clusters’ local schemes count in the totals above but have no cards yet.</p>` : ''}</section>`; };

  /* ---------- Payouts: the cycle, earnings by CM, every SE, disputes ---------- */
  const payouts = (R) => { const p = P.vpI2Pay ? P.vpI2Pay({ split: 1 }) : { kpis: '', cyc: '', dsp: '' }; const N = P.vpNat();
    const rows = N.cl.map((c) => { const r = clAgg(c); return { id: c.id, c, r }; }).sort((a, b) => b.r.riskM - a.r.riskM);
    const nOf = (n, m) => `${P.num(n)}<small>of ${P.num(m)}</small>`;
    const cm = P.table({ id: 'vi-cm', title: '<h3 class="vp-tth">Earnings by CM</h3>', rows, noun: 'CMs', noCols: true, export: true, exportIcon: true, pageSize: 25, rowGo: (x) => `#/vpcm/${x.c.id}`,
      cols: [{ k: 'cm', l: 'CM', v: (x) => x.c.cm, r: (x) => `<b>${esc(x.c.cm)}</b><small>${esc(x.c.name)}</small>` },
        { k: 'earned', l: `Earned in ${MON()}`, num: 1, v: (x) => x.r.earned, r: (x) => `${P.inr(x.r.earned)}<small>${P.inr(x.r.earned / Math.max(1, x.r.elig))} per SE</small>` },
        { k: 'wk', l: 'Weekly gate open', num: 1, v: (x) => x.r.wk.open, r: (x) => nOf(x.r.wk.open, x.r.elig) },
        { k: 'risk', l: 'Earnings at risk', num: 1, v: (x) => x.r.riskM, r: (x) => (x.r.riskM ? `<b class="neg">${P.inr(x.r.riskM)}</b><small>${x.r.riskMn} SEs</small>` : '<span class="vp-mu">₹0</span>') },
        { k: 'fw', l: 'Below fair-workday', num: 1, v: (x) => x.r.fwN, r: (x) => nOf(x.r.fwN, x.r.elig) }] });
    let seT = ''; if (P.vpI2Earn) { const b = P.vpI2Earn(R, { split: 1 }).body || ''; const i = b.indexOf('<section class="vp-ps vp-ttl">'); const j = i >= 0 ? b.indexOf('</section>', i) : -1; if (i >= 0 && j > i) seT = b.slice(i, j + 10); }
    // 9 Dec user: KPI change lines; AI on SEs whose gate is locked and what it costs them; Earnings by CM and by SE above the schedule; schedule as a calendar; disputes in the attention card
    const A = agg(N.ses); const DSo = (P.vpDisp ? P.vpDisp() : []).filter((x) => x.st === 'Open');
    const kp = `<section class="vp-pulse ov"><div class="vp-k4">${kpi('Confirmed so far', 'wallet', P.inr(A.conf), 'Closed weeks of November', 'Weeks that have closed and are confirmed; they are paid with December payroll.', kch('conf', A.conf, 'month'))}
      ${kpi('Due in December', 'calendar', P.inr(A.earned - A.riskM), `${P.inr(A.riskM)} may be held at the gate`, 'Paid with December payroll: November earnings minus those at risk on the monthly gate.', kch('due', A.earned - A.riskM, 'month'))}
      ${kpi('Fair-workday cuts', 'alert', P.inr(A.ded), `${P.num(A.fwN)} SEs below it, last 8 field days`, 'Weekly core incentive removed by the fair-workday rule, judged on the last 8 field days.', kch('fw', A.ded, 'month', { inv: 1 }))}
      ${kpi('Open payout disputes', 'flag', P.num(DSo.length), `${P.inr(sum(DSo, (x) => x.amt))} in question`, 'Disputes CMs escalated to you.', kch('dsp', DSo.length, 'month', { int: 1, inv: 1, sp: 0.4 }))}</div></section>`;
    const lockE = N.ses.map(earn).filter((e) => e && e.coh !== 'None' && e.ms === 'locked'); const lockAmt = sum(lockE, (e) => e.riskM || 0);
    const byCl = {}; lockE.forEach((e) => { byCl[e.s.cl] = (byCl[e.s.cl] || 0) + 1; }); const topCl = Object.entries(byCl).sort((a2, b2) => b2[1] - a2[1])[0]; const tc = topCl ? N.cl.find((c) => c.id === topCl[0]) : null;
    const ai = lockE.length ? `<section class="vp-ais"><span class="vp-aiic">${ic('sparkle')}</span><div class="vp-aist"><b>${P.num(lockE.length)} SEs</b> are at risk on the monthly gate, so <b>${P.inr(lockAmt)}</b> of their ${MON()} earnings won’t be paid unless they reach it by month end${tc && N.cl.length > 1 ? `; most are in ${esc(tc.name)}` : ''}.</div><div class="vp-aisa"><button type="button" class="btn sm" data-act="modal" data-n="vpNudgeSes" data-ses="${lockE.map((e) => e.s.id).join(',')}" data-text="${esc(`Your monthly gate is at risk, and your ${MON()} incentives are held until you reach it. Focus on your gate target this week.`)}">Nudge ${P.num(lockE.length)} SEs</button></div></section>` : '';
    const dsp = String(p.dsp).replace(/^<section class="vp-ps/, '<section class="vp-ps ds-att vi-dsp');
    return `${kp}${ai}${dsp}${calendar(N, A)}<section class="vp-ps vp-ttl">${cm}</section>${seT}`; }; /* 9 Dec user: disputes higher up, then the schedule, then the earnings tables */

  /* ---------- Payout schedule (9 Dec user: "not this calendar"): how much of the month is confirmed, then one tile per week with its dates ---------- */
  const calendar = (N, A) => { const now = D && D.now ? new Date(D.now) : new Date(2026, 10, 10); const y = now.getFullYear(), m = now.getMonth(); const w = P.wk ? P.wk() : { no: 46 };
    const mon0 = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)); const first = new Date(y, m, 1), last = new Date(y, m + 1, 0);
    const startOf = (n) => { const d = new Date(mon0); d.setDate(d.getDate() + (n - w.no) * 7); return d; };
    const nFirst = w.no + Math.floor((new Date(first.getFullYear(), first.getMonth(), first.getDate() - ((first.getDay() + 6) % 7)) - mon0) / 6048e5);
    const nLast = w.no + Math.floor((new Date(last.getFullYear(), last.getMonth(), last.getDate() - ((last.getDay() + 6) % 7)) - mon0) / 6048e5);
    const fd = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    const amtOf = { [w.no - 2]: A.w44, [w.no - 1]: A.w45, [w.no]: A.wkcore };
    const conf = sum(Object.keys(amtOf).filter((n) => +n < w.no), (n) => amtOf[n] || 0), prov = amtOf[w.no] || 0; const monthly = Math.max(0, A.earned - conf - prov);
    const tiles = []; for (let n = nFirst; n <= nLast; n++) { const a = startOf(n), b = new Date(a); b.setDate(a.getDate() + 6); const st = n < w.no ? ['Confirmed', 'pos', 'c'] : n === w.no ? ['Provisional', 'warn', 'p'] : ['Upcoming', 'neu', 'u'];
      tiles.push(`<div class="vi-wk ${st[2]}${n === w.no ? ' now' : ''}"><span class="vi-wkh"><b>Week ${n}</b>${P.badge(st[0], st[1], true)}</span><small>${fd(a)} to ${fd(b)}</small><b class="num vi-wka">${amtOf[n] != null ? P.inr(amtOf[n]) : '—'}</b></div>`); }
    tiles.push(`<div class="vi-wk m"><span class="vi-wkh"><b>Monthly schemes</b>${P.badge('Month end', 'neu', true)}</span><small>Close on ${fd(last)}</small><b class="num vi-wka">${P.inr(monthly)}</b></div>`);
    const nextPay = new Date(y, m + 1, 7);
    const bar = `<div class="vi-psb">${P.shareBar({ label: `${MON()} payout so far`, fmt: (v) => P.inr(v), parts: [{ l: 'Confirmed', v: conf, c: '#3d63b8' }, { l: 'Provisional (this week)', v: prov, c: '#9db7ec' }, { l: 'Monthly schemes, at month end', v: monthly, c: '#dfe5f1' }] })}</div>`;
    return `<section class="vp-sec vi-cal2"><div class="vp-sh"><h3>Payout schedule</h3></div>
      <div class="vi-pst"><span><b class="num">${P.inr(conf)}</b> of <b class="num">${P.inr(A.earned)}</b> confirmed</span><span class="vp-mu">Paid on ${fd(nextPay)} with December payroll</span></div>${bar}
      <div class="vi-wkg">${tiles.join('')}</div></section>`; };

  /* ---------- Nudge SEs anywhere in India (9 Dec UX review, blocker 4: the CM's nudge pop-up only knows the CM's own SEs, so
     "Nudge all 140" showed 13). Many SEs are summarised by cluster, not listed one by one. ---------- */
  P.modals.vpNudgeSes = (m) => { const A = P.vpNatAll ? P.vpNatAll() : P.vpNat({ all: true }); const byId = {}; A.ses.forEach((s) => { byId[s.id] = s; });
    const k = String(m.ses || '') + '|' + (m.text || ''); const f = (S.vns = S.vns && S.vns.k === k ? S.vns : { k, ids: String(m.ses || '').split(',').filter((id) => byId[id]), text: m.text || '' });
    const n = f.ids.length; const one = n === 1 ? byId[f.ids[0]] : null; const clN = (id) => (A.cl.find((c) => c.id === id) || {});
    const by = {}; f.ids.forEach((id) => { const c = byId[id].cl; by[c] = (by[c] || 0) + 1; });
    const who = one ? `<div class="vns-one">${P.av(one.name, one.photo || null, 'sm')}<span><b>${esc(one.name)}</b><small>${esc(one.store)} · ${esc(clN(one.cl).name || '')}</small></span></div>`
      : `<div class="vns-cl">${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<span><b>${esc(clN(c).name || c)}</b><em>${P.num(v)} SE${v === 1 ? '' : 's'} · ${esc(clN(c).cm || '')}</em></span>`).join('')}</div>`;
    return { title: one ? `Nudge ${esc(first(one.name))}` : `Nudge ${P.num(n)} SEs`, sub: 'Each SE gets it in the SE app; their CM sees it too',
      body: `<div class="form"><div class="fld"><div class="lb">Sending to</div>${who}</div><div class="fld"><label for="vns-t">Message</label><textarea class="inp" id="vns-t" rows="4" data-in="vnsX">${esc(f.text)}</textarea></div></div>`,
      foot: `<span class="sp"></span><button type="button" class="btn" data-act="close" data-w="modal">Cancel</button><button type="button" class="btn primary" data-act="vnsGo" ${n && f.text.trim() ? '' : 'disabled'}>${ic('send', 14)}Send to ${one ? esc(first(one.name)) : P.num(n) + ' SEs'}</button>` }; };
  P.I.vnsX = (v) => { if (!S.vns) return false; const was = !!S.vns.text.trim(); S.vns.text = v; return was === !!v.trim() ? false : undefined; };
  P.A.vnsGo = () => { const f = S.vns; if (!f || !f.ids.length || !f.text.trim()) return; if (P.sendNudge) { try { P.sendNudge({ text: f.text, ses: f.ids, pri: 'Medium' }); } catch (e) { /* VP SEs outside the CM data */ } }
    P.toast(`Sent in the SE app to ${P.num(f.ids.length)} SE${f.ids.length === 1 ? '' : 's'}`, { icon: 'check' }); S.vns = null; P.S.modal = null; };

  /* ---------- page ---------- */
  const IT = [['overview', 'Overview'], ['payouts', 'Payouts']];
  const rt = P.routes.vpincentives;
  rt.render = (R) => { R = R || { q: {} }; const q = R.q || {}; const tab = ['payouts', 'earnings'].includes(q.tab) ? 'payouts' : 'overview';
    const dN = (P.vpDisp ? P.vpDisp().filter((x) => x.st === 'Open').length : 0);
    const tabs = P.tabs(IT.map(([id, l]) => ({ id, l, c: id === 'payouts' && dN ? dN : '' })), tab, (id) => '#/vpincentives' + (id === 'overview' ? '' : '?tab=' + id));
    try { return `<div class="vp vt vi">${tabs}${tab === 'payouts' ? payouts(R) : overview(R)}</div>`; } catch (e) { console.warn('vpincentives', e); return `<div class="vp">${tabs}<p class="vp-mu">Incentives failed to load.</p></div>`; } };
  rt.actions = () => `<button type="button" class="btn sm primary" data-act="vpProgEdit" data-id="">${ic('plus', 14)}New incentive program</button>`;
  rt.noPeriod = true; rt.periodSeg = false;

  P.C.viSt = (v) => { V.st = v || 'all'; }; P.C.viCl = (v) => { V.cl = v || ''; }; P.C.viCo = (v) => { V.co = v || ''; };
  P.A.viTy = (d) => { V.ty = d.v; }; P.A.viSs = (d) => { V.ss = d.v; };
  // links from Targets, the insights and the gate chart: ?cl= / ?co= set the at-risk list's filters, ?to= scrolls to a section; ?tab=programs opens Schemes
  P.after && P.after.push(() => { if (!/^#\/vpincentives/.test(location.hash || '')) return; const key = location.hash; if (P._viTo === key) return; P._viTo = key; const q = new URLSearchParams(location.hash.split('?')[1] || '');
    let re = false; if (q.has('cl')) { V.cl = q.get('cl'); re = true; } if (q.has('co')) { V.co = q.get('co'); re = true; } if (q.has('cl') || q.has('co')) { if (!q.has('cl')) V.cl = ''; if (!q.has('co')) V.co = ''; }
    const to = q.get('to') || (q.get('tab') === 'programs' ? 'vi-sch' : ''); if (re && P.render) setTimeout(() => P.render(), 0);
    if (to) setTimeout(() => { const el = document.getElementById(to); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 120); });

  P.css && P.css(`
  .vi .vp-k4.vpf-k5{grid-template-columns:repeat(5,minmax(0,1fr))}
  @media (max-width:1280px){.vi .vp-k4.vpf-k5{grid-template-columns:repeat(3,minmax(0,1fr))}}
  @media (max-width:900px){.vi .vp-k4.vpf-k5{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media (max-width:560px){.vi .vp-k4.vpf-k5{grid-template-columns:1fr}}
  .vi-tl{display:flex;flex-direction:column;gap:16px;margin:4px 0 8px}
  .vi-tr{display:grid;grid-template-columns:minmax(0,150px) minmax(60px,1fr) 150px;gap:12px;align-items:center}
  .vi-tn,.vi-tv{display:flex;flex-direction:column;gap:2px;min-width:0}.vi-tn b{font:500 14px/20px Inter,sans-serif;color:#14224a}.vi-tn small,.vi-tv small{font:500 12px/16px Inter,sans-serif;color:#6b7489}
  .vi-tv{text-align:right}.vi-tv b{font:600 14px/20px Geist,Inter,sans-serif;color:#14224a}
  .vi-tb{height:10px;border-radius:5px;background:#eef1f6;overflow:hidden;display:block}.vi-tb i{display:block;height:100%;background:#3d63b8;border-radius:5px}
  .vi-sctools{margin:0 0 16px}.vi-sa{font:500 12px Geist,Inter,sans-serif;color:#6b7489;margin-left:4px}
  .vi-scg3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
  .vi-sc{display:flex;flex-direction:column;gap:12px;padding:16px;border:1px solid #e8ebf1;border-radius:8px;background:#fff;min-width:0}
  .vi-sch{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.vi-scn{display:flex;flex-direction:column;gap:2px;min-width:0}.vi-scn b{font:600 15px/20px Inter,sans-serif;color:#14224a}.vi-scn small{font:500 12.5px/18px Inter,sans-serif;color:#6b7489}
  .vi-scr{margin:0;font:500 13px/18px Inter,sans-serif;color:#33405e}.vi-sct{font:500 12.5px/18px Inter,sans-serif;color:#6b7489}.vi-sct b{color:#14224a;font-weight:500}
  .vi-scm{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;padding-top:12px;border-top:1px solid #f0f2f6}
  .vi-sm{display:flex;flex-direction:column;gap:2px;min-width:0}.vi-sm small{font:500 12px/16px Inter,sans-serif;color:#6b7489}.vi-sm b{font:600 14px/20px Geist,Inter,sans-serif;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vi-sm .vp-mu{font-size:12px}
  .vi-scg{display:flex;flex-direction:column;gap:8px}.vi-sca{display:flex;gap:8px;margin-top:auto}
  @media (max-width:1100px){.vi-scg3{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media (max-width:640px){.vi-scg3{grid-template-columns:1fr}.vi-tr{grid-template-columns:minmax(0,1fr) auto}.vi-tb{grid-column:1/-1;order:3}}
  #vi-lock,#vi-sch,#vi-tgt{scroll-margin-top:80px}
  .vns-one{display:flex;align-items:center;gap:10px}.vns-one span{display:flex;flex-direction:column}.vns-one b{font:600 14px/20px Inter,sans-serif;color:#14224a}.vns-one small{font:500 12.5px/18px Inter,sans-serif;color:#6b7489}
  .vns-cl{display:flex;flex-direction:column;border:1px solid #e8ebf1;border-radius:8px;max-height:220px;overflow:auto}.vns-cl span{display:flex;justify-content:space-between;gap:12px;padding:8px 12px;border-bottom:1px solid #f0f2f6;font:500 13px/18px Inter,sans-serif;color:#14224a}.vns-cl span:last-child{border-bottom:0}.vns-cl em{font-style:normal;color:#6b7489}
  `);
})();
