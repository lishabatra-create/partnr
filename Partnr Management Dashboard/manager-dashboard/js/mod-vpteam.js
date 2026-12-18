/* VP · CM & Team Performance (rebuilt 7 Dec 2026, reworked v873 after the user's second review).
   v873 user asks: 4 KPIs (Team health KPI removed, the health score card covers it), each KPI opens its AI insight; the attention summary is two
   red-gradient cards (CMs, SEs) with no header and rows that read as links; Top CMs / Lowest CMs / Top SEs / Lowest SEs as four sections;
   the health score bigger with clickable bands (centre pop-up), no by-CM list; SEs by pace in the A11 status words; absence as a compact list;
   Today / Week / Month at the right end of the page title row (mod-vp17.js mvF); CMs tab: no tab counts, CM pace as a bar chart,
   Team health by cluster (team = cluster) opening a pop-up with the parameters and health by city and dark store, "How CMs run their teams" removed;
   SEs tab: targets as donuts, pace by cohort, new SEs as a table, All SEs only. Field activity moved to Beat plans (Live and Table views).
   Builds on P.vp18 (the CM model) and P.vpSes (the SE model). Loaded after mod-vpcust.js (city coordinates). */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined' || !P.routes || !P.routes.vpteam || !P.vp18 || !P.vpSes || !P.vpNat) return;
  const esc = P.esc; const ic = P.ic; const D = P.D; const S = (P.S.vpteam = P.S.vpteam || {});
  const sum = (xs, f) => xs.reduce((a, x) => a + (f ? (+f(x) || 0) : x), 0);
  const pc = (v) => P.pct(v, 0); const n0 = (v) => P.num(Math.round(v || 0)); const L = (v) => P.inr(v); const first = (n) => String(n || '').split(' ')[0];
  const hs = (s) => { let h = 0; s = String(s); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
  const G = 'linear-gradient(90deg, #9db7ec 0%, #7d9de0 45%, #5b80d0 80%, #3d63b8 100%)';

  /* ---------- building blocks (the ones the other VP pages use) ---------- */
  const strip = (html, acts) => `<section class="vp-ais"><span class="vp-aiic">${ic('sparkle')}</span><div class="vp-aist">${html}</div>${acts ? `<div class="vp-aisa">${acts}</div>` : ''}</section>`;
  const nudgeCm = (cl, txt, label, cls) => `<button type="button" class="btn ${cls || 'sm'}" data-act="modal" data-n="vpNudgeCm" data-cl="${esc(cl)}" data-text="${esc(txt)}">${esc(label)}</button>`;
  const kp = (o) => P.kpiCard(Object.assign({ chip: '' }, o)).replace('cc5 c5-kpi s3', 'cc5 c5-kpi ov-k');
  const kw = (t, tone) => `<span class="ov-kw ${tone === 'crit' ? 'neg' : tone === 'warn' ? 'warn' : tone === 'mu' ? 'mu' : ''}">${t}</span>`;
  const card = (t, sub, body, right, cls) => `<section class="cc5 vs-c ${cls || ''}"><div class="c5-h"><div class="c5-ht"><h3>${esc(t)}</h3></div>${right ? `<div class="c5-r">${right}</div>` : ''}</div>${body}</section>`;
  const tcard = (title, tb) => `<section class="vp-ps vp-ttl vs-tc">${tb.replace('<div class="tbar">', `<div class="tbar"><span class="tt"><h3 class="vp-tth">${esc(title)}</h3></span>`)}</section>`;
  const row = (...xs) => `<div class="vs-row vs-r${xs.length}">${xs.join('')}</div>`;
  const seg = (k, cur, opts, act) => `<div class="pseg" role="tablist">${opts.map(([v, l]) => `<button type="button" role="tab" aria-selected="${cur === v}" class="${cur === v ? 'on' : ''}" data-act="${act || 'vpt'}" data-k="${k}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;
  const aiM = (html) => `<p class="vq-ai">${ic('sparkle')}<span>${html}</span></p>`; // the AI line, kept only inside pop-ups
  const aiL = () => ''; // 7 Dec user: "ALL THE CARDS IN THE TEAM PERFORMANCE HAVE AI INSIGHTS WHY" - no AI line on the page's cards
  P.A.vpt = (d) => { S[d.k] = d.v; };
  const cmAv = (n) => P.av(n, n === (D.manager || {}).name ? D.manager.photo : null, 'sm');
  const BAND = { healthy: ['Healthy', 'pos', '#17895c', '72 and up'], watch: ['Watch', 'warn', '#e8833a', '52 to 71'], risk: ['At risk', 'crit', '#d2564b', 'under 52'], new: ['New joiner', '', '#8a96b3', 'not scored yet'] };
  const bandOf = (v) => (v >= 72 ? 'healthy' : v >= 52 ? 'watch' : 'risk'); // the same cut-offs as the SE health bands
  const bPill = (b) => P.badge(BAND[b][0], BAND[b][1], true);
  const PARAMS = ['Visits', 'Orders', 'Calls', 'Beat plan adherence', 'Partner pay rules', 'AI suggestion adoption', 'Coaching follow-through', 'Attendance and punctuality', 'Visit-note quality', 'Lead response time', 'Conversion rate', 'Customer feedback', 'Training completion'];
  // the A11 status scale, used for every pace on the dashboard
  const A11 = [['Ahead', 'pos', (p) => p >= 1.1, '110% of target or more'], ['On pace', 'pos', (p) => P.vpOnPace(p) && p < 1.1, '100 to 109% of target'], ['Slightly behind', 'warn', (p) => p >= 0.85 && !P.vpOnPace(p), '85 to 99% of target'], ['Behind', 'crit', (p) => p >= 0.5 && p < 0.85, '50 to 84% of target'], ['Far behind', 'crit', (p) => p < 0.5, 'under 50% of target']];
  const aTag = (p) => A11.find((a) => a[2](p)) || A11[4];
  const aPill = (p) => { const t = aTag(p); return P.badge(t[0], t[1], true); };
  const chev = `<span class="vq-chev">${ic('right')}</span>`;

  /* ---------- the period: Today / Week / Month, page-wide (sits at the right of the page title, see mod-vp17.js mvF) ---------- */
  const per = () => (['today', 'week', 'month'].includes(S.per) ? S.per : 'month');
  const PERL = { today: 'today', week: 'this week', month: 'this month' };
  // pace in the chosen period: month = the month-to-date figure; today and this week vary around it (prototype sample, seeded per person)
  const pf = (id) => (per() === 'month' ? 1 : 0.86 + (hs(id + per()) % 29) / 100);
  const cmPace = (x) => x.c.pace * pf(x.c.id); const sePace = (x) => x.s.pace * pf(x.s.id);

  /* ---------- the two models ---------- */
  const scopeSes = () => { const f = P.S.f || {}; const cf = [].concat(f.cluster || []).filter(Boolean); return P.vpSes.model().filter((x) => !cf.length || cf.includes(x.s.cl)); };
  const scopeCms = (N) => { const f = P.S.f || {}; const cf = [].concat(f.cluster || []).filter(Boolean); return P.vp18.model(N).filter((x) => !cf.length || cf.includes(x.c.id)); };
  const avgScore = (xs) => { const sc = xs.filter((x) => x.score != null); return sc.length ? sum(sc, (x) => x.score) / sc.length : 0; };
  /* 8 Dec UX re-review (4): working and off field come from the Field state (P.vpfLx), so the two pages agree; off field = not checked in or idle 2 h+ */
  /* 8 Dec UX re-review (7): the pre-filled nudge is about the same problem the card names */
  const cmMsg = (x, p) => (p < 0.9 ? `Your team is at ${pc(p)} of plan. Send me your plan to close the gap this week.` : !P.vpOnPace(p) && x.h && x.h.risk ? `${n0(x.h.risk)} ${x.h.risk === 1 ? 'SE in your team is' : 'SEs in your team are'} at risk. What is your plan for them this week?` : x.unf ? `${n0(x.unf)} flagged ${x.unf === 1 ? 'SE in your team has' : 'SEs in your team have'} no follow-up yet. Please act on them today.` : 'Your team is on pace. Anything you need from me this week?');
  const offF = (x) => (P.vpfLx ? (P.vpfLx(x.s).out === 'notin' || P.vpfLx(x.s).idle) : x.status[1] === 'idle' || x.status[1] === 'notin');
  const working = (x) => (P.vpfLx ? !P.vpfLx(x.s).out && !P.vpfLx(x.s).idle : x.status[1] === 'on' || x.status[1] === 'brk');
  const seHref = (x) => `#/vpse/${encodeURIComponent(x.s.id)}`;
  const ramp = (w) => Math.min(1, 0.35 + 0.06 * w); // a new SE's starting target rises each week until full target in week 12
  const newOf = (xs) => xs.filter((x) => x.band === 'new').map((x) => { const w = 1 + (hs(x.s.id) % 12); return { x, w, r: ramp(w), p: sePace(x) / ramp(w), behind: sePace(x) < ramp(w) }; });
  const topCl = (xs) => { const by = {}; xs.forEach((x) => { by[x.c.name] = (by[x.c.name] || 0) + 1; }); const t = Object.entries(by).sort((a, b) => b[1] - a[1])[0]; return t ? { n: t[1], name: t[0] } : null; };
  const cmWhy = (x, up) => (up ? (x.unf === 0 ? 'every flag followed up' : x.h.risk <= 1 ? 'few SEs at risk' : 'steady team sales') : (x.h.risk >= 3 ? `${x.h.risk} SEs at risk` : x.unf ? `${x.unf} flags waiting` : x.d.lapses.length ? 'discipline lapses' : 'a big target for its size'));

  /* ================= KPIs (the same on every tab; each opens its AI insight) ================= */
  const kpiRow = (N, X, CX) => {
    const byP = CX.slice().sort((a, b) => cmPace(a) - cmPace(b)); const onP = CX.filter((x) => P.vpOnPace(cmPace(x))).length; const worst = byP[0]; const best = byP[byP.length - 1];
    const meas = X; /* 8 Dec (N7, N8): one SE base everywhere, every SE with a month target (new joiners included), and one on-pace rule (P.vpOnPace) */ const seOn = meas.filter((x) => P.vpOnPace(sePace(x))).length; const farX = X.filter((x) => x.band !== 'new' && sePace(x) < 0.5); const farCl = topCl(farX);
    const duty = X.filter((x) => x.status[1] !== 'leave'); const work = X.filter(working); const notW = X.filter(offF); const long = X.filter((x) => x.outDays >= 2); /* 8 Dec (N10): the same 2+ days cut as Needs your attention */ const longCl = topCl(long);
    const flg = sum(CX, (x) => x.flagged), unf = sum(CX, (x) => x.unf); const mostUnf = CX.slice().sort((a, b) => b.unf - a.unf)[0];
    return `<section class="vp-pulse ov"><div class="vp-k4">${[
      kp({ l: 'CMs on pace', icon: 'users', v: `${n0(onP)}<small class="ov-kt">/ ${n0(CX.length)}</small>`, cmp: P.kCmp(onP, Math.min(CX.length, P.kPrev('vpt-cmon', onP, { per: per(), int: 1, sp: 0.3 })), per(), { abs: 1 }), foot: [kw(CX.length - onP && worst ? `Lowest pace · ${esc(first(worst.c.cm))}, ${esc(worst.c.name)}` : 'All on pace', CX.length - onP ? 'crit' : ''), ''], /* 8 Dec checker I1: feet lead with a word, as on Command Centre */
        ai: `<b>${n0(onP)} of ${n0(CX.length)} CMs</b> are on pace ${PERL[per()]}. A CM's pace is their whole cluster team's retail GMV against the target expected by today: CMs work from the office, so it measures the team they run, not their own activity. ${worst ? `<b>${esc(worst.c.cm)}</b> (${esc(worst.c.name)}) is lowest at <b>${pc(cmPace(worst))}</b>, mostly because ${esc(P.vp18.whyOf(worst))}.` : ''}${best && best !== worst ? ` <b>${esc(best.c.cm)}</b> leads at ${pc(cmPace(best))}.` : ''}`, href: '#/vpteam?tab=cms' }),
      kp({ l: 'SEs on pace', icon: 'target', v: `${n0(seOn)}<small class="ov-kt">/ ${n0(meas.length)}</small>`, cmp: P.kCmp(seOn, P.kPrev('vpt-seon', seOn, { per: per(), int: 1 }), per(), { abs: 1 }), foot: [kw(farX.length ? `Far behind · ${n0(farX.length)}` : 'None far behind', farX.length ? 'crit' : '')],
        ai: `<b>${n0(seOn)} of ${n0(meas.length)} SEs</b> are at or above their retail GMV target for ${PERL[per()]} (every SE with a target, new joiners included). <b>${n0(farX.length)}</b> are far behind, under half of their expected sales by today${farCl ? `; <b>${n0(farCl.n)}</b> of them are in <b>${esc(farCl.name)}</b>` : ''}, mostly because they miss planned visits.`, href: '#/vpteam?tab=ses&cat=far' }),
      kp({ l: 'SEs working now', icon: 'usercheck', v: `${n0(work.length)}<small class="ov-kt">/ ${n0(duty.length)}</small>`, cmp: Object.assign(P.kCmp(work.length, P.kPrev('vpt-work', work.length, { int: 1, sp: 0.06 }), 'today', { abs: 1 }), { l: 'vs this time yesterday' }), foot: [kw(`Not working · ${n0(notW.length)}`, notW.length / Math.max(1, duty.length) > 0.1 ? 'crit' : ''), `<span class="ov-kchg">Out 2+ days · ${n0(long.length)}</span>`],
        ai: `<b>${n0(work.length)}</b> of the ${n0(duty.length)} SEs not on leave are checked in and on the field now. <b>${n0(notW.length)}</b> are idle or not checked in, and <b>${n0(long.length)}</b> have been out 2 days or more with no leave in Darwinbox${longCl ? `, most in <b>${esc(longCl.name)}</b>` : ''}.`, href: '#/vpteam?tab=ses&cat=out' }),
      kp({ l: 'Flags followed up', icon: 'check', v: `${n0(flg - unf)}<small class="ov-kt">/ ${n0(flg)}</small>`, cmp: P.kCmp(flg - unf, P.kPrev('vpt-flg', flg - unf, { per: per(), int: 1, sp: 0.12 }), per(), { abs: 1 }), foot: [kw(`Not followed up · ${n0(unf)}`, unf / Math.max(1, flg) > 0.35 ? 'crit' : ''), ''],
        ai: `CMs have acted on <b>${n0(flg - unf)} of ${n0(flg)}</b> flagged SEs. ${mostUnf && mostUnf.unf ? `<b>${esc(mostUnf.c.cm)}</b> has the most still waiting (${n0(mostUnf.unf)}), so those SEs have had no coaching or nudge yet.` : 'Every flag has been followed up.'}`, href: '#/vpteam?tab=cms' }),
    ].join('')}</div></section>`;
  };

  /* ================= Overview ================= */
  function overview(N, X, CX) {
    // 1 · what needs the VP, as two red-gradient cards (CMs, SEs) with no header; each row opens the list behind it
    const behind = CX.filter((x) => cmPace(x) < 1); const unf = sum(CX, (x) => x.unf); const mostUnf = CX.slice().sort((a, b) => b.unf - a.unf)[0];
    const disc = CX.filter((x) => x.d.lapses.length >= 2);
    const out = X.filter((x) => x.outDays >= 2); const risk = X.filter((x) => x.band === 'risk'); const far = X.filter((x) => x.band !== 'new' && sePace(x) < 0.5);
    const tc = (xs) => { const t = topCl(xs); return t ? `${n0(t.n)} in ${esc(t.name)}` : ''; };
    const rowC = (n, l, sub, href) => `<a class="vq-cat" href="${href}"><b class="num ${n ? '' : 'z'}">${n0(n)}</b><span class="vq-catt"><b>${esc(l)}</b><small>${sub}</small></span>${chev}</a>`;
    const attCm = `<section class="cc5 vs-c vs-att vq-att" aria-label="CMs needing attention">
        ${rowC(behind.length, behind.length === 1 ? 'CM behind target pace' : 'CMs behind target pace', behind.length ? esc(behind.map((x) => first(x.c.cm)).slice(0, 3).join(', ')) + (behind.length > 3 ? ` and ${behind.length - 3} more` : '') : 'Every CM is on pace', '#/vpteam?tab=cms')}
        ${rowC(unf, unf === 1 ? 'Flagged SE not followed up by the CM' : 'Flagged SEs not followed up by their CM', mostUnf && mostUnf.unf ? `Most with ${esc(mostUnf.c.cm)}, ${n0(mostUnf.unf)}` : 'All followed up', '#/vpteam?tab=cms')}
        ${rowC(disc.length, disc.length === 1 ? 'CM with discipline gaps' : 'CMs with discipline gaps', disc.length ? esc(disc.map((x) => `${first(x.c.cm)}: ${x.d.lapses.map((l) => l[0].toLowerCase()).slice(0, 2).join(', ')}`).slice(0, 2).join(' · ')) : 'Stand-ups held, nudges acted on', '#/vpteam?tab=cms')}</section>`;
    const attSe = `<section class="cc5 vs-c vs-att vq-att" aria-label="SEs needing attention">
        ${rowC(out.length, 'SEs not checked in for 2+ days', out.length ? `${tc(out)} · no leave in Darwinbox` : 'Everyone checked in recently', '#/vpteam?tab=ses&cat=out')}
        ${rowC(far.length, 'SEs under half of their target', far.length ? tc(far) : 'No SE is far behind', '#/vpteam?tab=ses&cat=far')}
        ${rowC(risk.length, 'SEs at risk on health', risk.length ? `${n0(risk.filter((x) => !x.sent).length)} not nudged by their CM yet` : 'No SE at risk', '#/vpteam?tab=ses&cat=risk')}</section>`;

    // 2 · target pace by CM (G1 bar, tick = expected) and SEs by target pace (A11 words, the same as every pace pill)
    const rC = CX.slice().sort((a, b) => cmPace(a) - cmPace(b));
    const cmBars = card('Target pace by CM', 'Team retail GMV against the target expected by today', `<div class="vq-rl vq-even">${rC.map((x) => `<a class="vq-rr" href="#/vpcm/${esc(x.c.id)}"><span class="vq-who">${cmAv(x.c.cm)}<span class="vp18-n"><b>${esc(x.c.cm)}</b><small class="vp-mu">${esc(x.c.name)} · ${n0(x.size)} SEs</small></span></span><span class="vq-bar"><i style="width:${Math.min(100, cmPace(x) / 1.3 * 100).toFixed(1)}%"></i><u style="left:${(100 / 1.3).toFixed(1)}%"></u></span><b class="num">${pc(cmPace(x))}</b>${aPill(cmPace(x))}</a>`).join('')}</div>
      ${aiL(rC[0] && cmPace(rC[0]) < 1 ? `<b>${esc(rC[0].c.cm)}</b> is furthest behind at <b>${pc(cmPace(rC[0]))}</b>, mostly because ${esc(P.vp18.whyOf(rC[0]))}.` : 'Every CM is at or above where they should be.')}`, '', 'vq-fill');
    const meas = X.filter((x) => x.band !== 'new'); const dist = A11.map((a) => ({ a, n: meas.filter((x) => a[2](sePace(x))).length })); const mxD = Math.max(1, ...dist.map((d) => d.n));
    const bh = dist[3].n + dist[4].n; const bhCl = topCl(meas.filter((x) => sePace(x) < 0.85));
    const seBars = card('SEs by target pace', 'Retail GMV against the target expected by today; new joiners left out', `<div class="vq-rl vq-even">${dist.map((d) => `<a class="vq-pr" href="#/vpteam?tab=ses"><span>${P.badge(d.a[0], d.a[1], true)}</span><small class="vp-mu">${esc(d.a[3])}</small><span class="vq-bar"><i style="width:${(d.n / mxD * 100).toFixed(1)}%"></i></span><b class="num">${n0(d.n)}</b><small class="vp-mu">${pc(d.n / Math.max(1, meas.length))}</small></a>`).join('')}</div>
      ${aiL(`<b>${n0(bh)}</b> of ${n0(meas.length)} SEs are behind or far behind${bhCl ? `, <b>${n0(bhCl.n)}</b> of them in ${esc(bhCl.name)}` : ''}, mostly because they miss planned visits.`)}`, '', 'vq-fill');

    // 3 · one health score: bands open a centre pop-up of those SEs; the ring opens the 13 parameters
    const avg = Math.round(avgScore(X)); const H = { healthy: 0, watch: 0, risk: 0, new: 0 }; X.forEach((x) => { H[x.band]++; }); const wp = weakParam(X);
    const wCl = CX.map((x) => ({ x, sc: avgScore(X.filter((y) => y.s.cl === x.c.id)) })).sort((a, b) => a.sc - b.sc)[0];
    const health = card('Team health score', 'Average SE health, from 13 parameters', `<div class="vq-hs"><button type="button" class="vq-ring" data-act="modal" data-n="vptParams" title="See the 13 parameters">${P.donut({ ring: avg / 100, size: 208, label: 'Team health score' })}<span class="vq-rc"><b class="num">${n0(avg)}</b><small>of 100</small></span></button>
        <div class="vq-bands">${['healthy', 'watch', 'risk', 'new'].map((b) => `<button type="button" class="vq-bt" data-act="modal" data-n="vptBand" data-b="${b}"><span class="vq-btl"><i style="background:${BAND[b][2]}"></i>${BAND[b][0]}</span><b class="num">${n0(H[b])}</b><small>${b === 'new' ? 'Not scored yet' : BAND[b][3].replace(/^u/, 'U')}</small></button>`).join('')}</div></div>
      ${aiL(`<b>${esc(wp.p)}</b> is the weakest of the 13 parameters (${n0(wp.v)}); it pulls the score down most in <b>${esc(wCl ? wCl.x.c.name : '')}</b>.`)}`, '', 'vq-fill');
    const absC = absence(X);

    // 4 · top and lowest CMs, top and lowest SEs (four sections), each with what explains it
    const cmLine = (x, r, up) => `<a class="vs-lbr vq-lb" href="#/vpcm/${esc(x.c.id)}"><em class="rk-m ${up && r <= 3 ? 'rk-' + r : ''}">${r}</em><span class="vq-who">${cmAv(x.c.cm)}<span class="vp18-n"><b>${esc(x.c.cm)}</b><small class="vp-mu">${esc(x.c.name)} · ${esc(cmWhy(x, up))}</small></span></span><span class="vs-lbb"><i style="width:${Math.min(100, cmPace(x) / 1.3 * 100).toFixed(1)}%"></i><u style="left:${(100 / 1.3).toFixed(1)}%"></u></span><b class="num vs-lbv">${pc(cmPace(x))}</b></a>`;
    const nC = Math.min(3, Math.floor(rC.length / 2)) || 1; const cTop = rC.slice().reverse().slice(0, nC); const cLow = rC.slice(0, nC);
    const topCm = card('Top CMs by pace', 'Team retail GMV against the target expected by today', `<div class="vq-lbl">${cTop.map((x, i) => cmLine(x, i + 1, true)).join('')}</div>${aiL(cTop[0] ? `<b>${esc(cTop[0].c.cm)}</b>'s team leads with ${esc(cmWhy(cTop[0], true))}; ask them to share how they run the stand-up.` : '')}`, '', 'vq-fill');
    const lowCm = card('Lowest CMs by pace', 'Team retail GMV against the target expected by today', `<div class="vq-lbl">${cLow.map((x, i) => cmLine(x, rC.length - i, false)).join('')}</div>${aiL(cLow[0] ? `<b>${esc(cLow[0].c.cm)}</b> is lowest, mostly because ${esc(P.vp18.whyOf(cLow[0]))}.` : '')}`, '', 'vq-fill');
    const ranked = meas.slice().sort((a, b) => sePace(b) - sePace(a)); const top = ranked.slice(0, 5), bot = ranked.slice(-5).reverse();
    const why = (x, up) => (up ? (x.s.conv > 0.7 ? 'more orders per visit' : x.s.vC / Math.max(1, x.s.vP) > 0.85 ? 'finishes the beat plan' : 'steady repeat orders') : (x.status[1] === 'notin' ? 'not checked in' : x.s.vC / Math.max(1, x.s.vP) < 0.7 ? 'misses planned visits' : x.s.lapsing >= 2 ? 'key customers lapsing' : 'few orders per visit'));
    const line = (x, r, up) => `<a class="vs-lbr vq-lb" href="${seHref(x)}"><em class="rk-m ${up && r <= 3 ? 'rk-' + r : ''}">${r}</em><span class="vs-lbn"><b>${esc(x.s.name)}</b><small>${esc(x.c.name)} · ${esc(why(x, up))}</small></span><span class="vs-lbb"><i style="width:${Math.min(100, sePace(x) / 1.3 * 100).toFixed(1)}%"></i><u style="left:${(100 / 1.3).toFixed(1)}%"></u></span><b class="num vs-lbv ${sePace(x) < 0.85 ? 'neg' : ''}">${pc(sePace(x))}</b></a>`;
    const common = (xs, up) => { const by = {}; xs.forEach((x) => { const w = why(x, up); by[w] = (by[w] || 0) + 1; }); return Object.entries(by).sort((a, b) => b[1] - a[1])[0] || ['', 0]; };
    const [tw, tn] = common(top, true); const [bw, bn] = common(bot, false); const bCl = tc(bot);
    const topC = card('Top SEs by pace', 'Retail GMV against the target expected by today', `<div class="vq-lbl">${top.map((x, i) => line(x, i + 1, true)).join('')}</div>${aiL(`<b>${n0(tn)} of the top 5</b> ${tw === 'more orders per visit' ? 'turn more visits into orders' : tw === 'finishes the beat plan' ? 'finish their whole beat plan' : 'keep customers reordering'}; their CMs could have them coach the SEs behind.`)}`, '', 'vq-fill');
    const botC = card('Lowest SEs by pace', 'Retail GMV against the target expected by today', `<div class="vq-lbl">${bot.map((x, i) => line(x, ranked.length - i, false)).join('')}</div>${aiL(`<b>${n0(bn)} of these 5</b> ${esc(bw)}${bCl ? `, and ${bCl}` : ''}; their CMs should review the beat plans first.`)}`, '', 'vq-fill');
    return `${row(attCm, attSe)}${row(cmBars, health)}${row(seBars, absC)}${row(topCm, lowCm)}${row(topC, botC)}`;
  }
  const weakParam = (X) => { const xs = X.filter((x) => x.params.length); const v = PARAMS.map((_, i) => (xs.length ? sum(xs, (x) => x.params[i]) / xs.length : 999)); const m = Math.min(...v); return { p: PARAMS[v.indexOf(m)], v: m, i: v.indexOf(m) }; };
  // absence and idle time: how long SEs have been off the field
  const absence = (X) => {
    const R = [['Idle 2 to 3 hours', (x) => x.status[1] === 'idle' && x.idleH <= 3, 'Checked in, no visit, call or order', 'idle'], ['Idle 4 hours or more', (x) => x.status[1] === 'idle' && x.idleH >= 4, 'Checked in, no visit, call or order', 'idle'], ['Out 1 day', (x) => x.status[1] === 'notin' && x.outDays <= 1, 'No check-in today, no leave in Darwinbox', 'out'], ['Out 2 to 3 days', (x) => x.outDays >= 2 && x.outDays <= 3, 'No check-in, no leave in Darwinbox', 'out'], ['Out 4 days or more', (x) => x.outDays >= 4, 'Likely unrecorded leave or stopped working', 'out']]
      .map(([l, f, d, c]) => { const xs = X.filter(f); const by = {}; xs.forEach((x) => { by[x.c.cm] = (by[x.c.cm] || 0) + 1; }); const t = Object.entries(by).sort((a, b) => b[1] - a[1])[0]; return { l, d, c, n: xs.length, top: t }; });
    const long = R[3].n + R[4].n;
    return card('Absence and idle time', 'SEs off the field now, by how long', `<div class="vq-rl vq-even">${R.map((r) => `<a class="vq-ab" href="#/vpteam?tab=ses&cat=${r.c}"><span class="vp18-n"><b>${esc(r.l)}</b><small class="vp-mu">${esc(r.d)}</small></span><b class="num">${n0(r.n)}</b><small class="vp-mu">${r.top ? `Most: ${esc(first(r.top[0]))}'s team, ${r.top[1]}` : 'None'}</small>${chev}</a>`).join('')}</div>
      ${aiL(`<b>${n0(long)}</b> SEs have been out for 2 days or more with no leave recorded${R[4].top ? `; <b>${esc(R[4].top[0])}</b>'s team has the most out for 4+ days` : ''}.`)}`, '', 'vq-fill');
  };

  /* ---------- pop-ups: the 13 parameters, one health band, one cluster team ---------- */
  const paramRows = (xs, cmp) => { const v = PARAMS.map((_, i) => sum(xs, (x) => x.params[i]) / Math.max(1, xs.length)); return PARAMS.map((p, i) => ({ p, i, v: v[i], c: cmp ? cmp[i] : null })).sort((a, b) => a.v - b.v); };
  P.modals.vptParams = (m) => {
    const X = scopeSes().filter((x) => !(m && m.cl) || x.s.cl === m.cl); const xs = X.filter((x) => x.params.length); const N = P.vpNat(); const cls = N.cl.filter((c) => xs.some((x) => x.s.cl === c.id));
    const byC = cls.map((c) => { const ys = xs.filter((x) => x.s.cl === c.id); return { c, v: PARAMS.map((_, i) => sum(ys, (x) => x.params[i]) / Math.max(1, ys.length)) }; });
    const rows = paramRows(xs).map((r) => Object.assign(r, { w: byC.slice().sort((a, b) => a.v[r.i] - b.v[r.i])[0] }));
    return { title: 'Team health score parameters', sub: 'Each parameter is the average of every scored SE, lowest first', wide: true,
      body: `<div class="vq-pm"><div class="vq-pmh"><span>Parameter</span><span>Score</span><span></span><span>Weakest cluster</span></div>${rows.map((r) => `<div class="vq-pmr"><b>${esc(r.p)}</b><span class="vq-bar"><i style="width:${Math.max(2, r.v).toFixed(1)}%"></i></span><b class="num vq-pv ${bandOf(r.v)}">${n0(r.v)}</b><span>${r.w ? `${esc(r.w.c.name)} <b class="num">${n0(r.w.v[r.i])}</b>` : ''}</span></div>`).join('')}</div>
        ${aiM(`<b>${esc(rows[0].p)}</b> is lowest across India (${n0(rows[0].v)}) and weakest in <b>${esc(rows[0].w ? rows[0].w.c.name : '')}</b>; it moves the score most.`)}`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Close</button>` };
  };
  P.modals.vptBand = (m) => {
    const b = BAND[m.b] ? m.b : 'risk'; const X = scopeSes().filter((x) => x.band === b && (!m.cl || x.s.cl === m.cl));
    const cols = [
      { k: 'se', l: 'SE', v: (x) => x.s.name, r: (x) => `<b>${esc(x.s.name)}</b><small>${esc(x.s.store)}</small>` },
      { k: 'cm', l: 'CM', v: (x) => x.c.cm, r: (x) => `${esc(x.c.cm)}<small>${esc(x.c.name)}</small>` },
      { k: 'sc', l: 'Health', num: 1, v: (x) => (x.score == null ? -1 : x.score), r: (x) => (x.score == null ? '<span class="vp-mu">Not scored</span>' : `${n0(x.score)}<small>of 100</small>`) },
      { k: 'wk', l: 'Weakest parameter', v: (x) => (x.params.length ? Math.min(...x.params) : 999), r: (x) => { if (!x.params.length) return '<span class="vp-mu">None yet</span>'; const m0 = Math.min(...x.params); return `${esc(PARAMS[x.params.indexOf(m0)])}<small>${n0(m0)}</small>`; } },
      { k: 'p', l: 'Pace', num: 1, v: (x) => sePace(x), r: (x) => `${aPill(sePace(x))}<small>${pc(sePace(x))}</small>` },
    ];
    return { title: `${BAND[b][0]} SEs`, sub: b === 'new' ? 'Joined in the last 12 weeks; scored from week 13' : `Health score ${BAND[b][3]}`, wide: true,
      body: P.table({ id: 'vq-band-' + b, rows: X, cols, rowGo: seHref, sort: { k: 'sc', d: 1 }, search: (x) => `${x.s.name} ${x.c.cm} ${x.c.name}`, ph: 'Search SE, CM or cluster', noCols: true, pageSize: 10 }),
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Close</button>` };
  };
  P.modals.vptTeam = (m) => {
    const N = P.vpNat(); const c = N.cl.find((z) => z.id === m.cl) || N.cl[0]; const X = scopeSes().filter((x) => x.s.cl === c.id); const xs = X.filter((x) => x.params.length);
    const sc = avgScore(X); const H = { healthy: 0, watch: 0, risk: 0, new: 0 }; X.forEach((x) => { H[x.band]++; });
    const all = P.vpSes.model().filter((x) => x.params.length); const ind = PARAMS.map((_, i) => sum(all, (x) => x.params[i]) / Math.max(1, all.length));
    const pr = paramRows(xs, ind);
    const lv = S.tlv === 'store' ? 'store' : 'city'; const by = {}; X.forEach((x) => { const k = lv === 'city' ? x.s.city : x.s.store; (by[k] = by[k] || { k, sub: lv === 'store' ? x.s.city : '', xs: [] }).xs.push(x); });
    const units = Object.values(by).map((o) => ({ k: o.k, sub: o.sub, n: o.xs.length, sc: avgScore(o.xs), risk: o.xs.filter((x) => x.band === 'risk').length })).sort((a, b) => a.sc - b.sc);
    return { title: `${c.name} team health`, sub: `CM ${c.cm} · ${n0(X.length)} SEs`, wide: true,
      body: `<div class="vq-tm"><div class="vq-tmh"><span class="vq-tms"><b class="num">${n0(sc)}</b><small>of 100</small></span>${bPill(bandOf(sc))}<span class="vq-tmb">${['healthy', 'watch', 'risk', 'new'].map((b) => `<span><i style="background:${BAND[b][2]}"></i>${BAND[b][0]} <b class="num">${n0(H[b])}</b></span>`).join('')}</span></div>
        <div class="vq-tm2"><div><p class="vx-sh">Parameters, lowest first</p><div class="vq-tml">${pr.map((r) => `<div class="vq-tmr"><span>${esc(r.p)}</span><b class="num vq-pv ${bandOf(r.v)}">${n0(r.v)}</b><small class="vp-mu">India ${n0(r.c)}</small></div>`).join('')}</div></div>
        <div><div class="vq-tmt"><p class="vx-sh">Health by ${lv === 'city' ? 'city' : 'dark store'}</p>${seg('tlv', lv, [['city', 'Cities'], ['store', 'Dark stores']])}</div><div class="vq-tml">${units.map((u) => `<div class="vq-tmr vq-tmu"><span class="vp18-n"><b>${esc(u.k)}</b><small class="vp-mu">${u.sub ? esc(u.sub) + ' · ' : ''}${n0(u.n)} SEs${u.risk ? ` · ${n0(u.risk)} at risk` : ''}</small></span><b class="num vq-pv ${bandOf(u.sc)}">${n0(u.sc)}</b>${bPill(bandOf(u.sc))}</div>`).join('')}</div></div></div>
        ${pr[0] ? aiM(`<b>${esc(pr[0].p)}</b> is this team's weakest parameter (${n0(pr[0].v)} against ${n0(pr[0].c)} for India)${units[0] ? `; <b>${esc(units[0].k)}</b> scores lowest` : ''}.`) : ''}</div>`,
      foot: `<a class="btn" href="#/vpcm/${esc(c.id)}">Open ${esc(first(c.cm))}'s page</a><span class="sp"></span><button class="btn" data-act="close" data-w="modal">Close</button>` };
  };

  /* ================= CMs tab ================= */
  function cmsTab(N, CX, X) {
    const items = (P.vp18.cmItems(N) || []).filter((i) => CX.some((x) => x.c.id === i.x.c.id));
    const att = card('Needs your attention', 'CMs whose team needs a nudge from you', `<div class="list vt-na">${items.map((i) => `<div class="li"><span class="vp-who">${cmAv(i.x.c.cm)}</span><div class="lm"><div class="lt"><b>${esc(i.x.c.cm)}</b></div><div class="ls">${esc(i.x.c.name)} · ${esc(i.t)}</div></div>${i.a}</div>`).join('') || '<p class="vp-mu">No CM needs you today.</p>'}</div>`, '', 'vs-att');
    // team health by cluster (a team = a cluster): each row opens the team pop-up
    const hb = CX.map((x) => { const xs = X.filter((y) => y.s.cl === x.c.id); return { x, n: xs.length, sc: avgScore(xs), risk: xs.filter((y) => y.band === 'risk').length, wp: weakParam(xs) }; }).sort((a, b) => a.sc - b.sc);
    const hC = card('Team health by cluster', 'Average SE health score of each cluster team', `<div class="vq-rl vq-even">${hb.map((o) => `<button type="button" class="vq-th" data-act="modal" data-n="vptTeam" data-cl="${esc(o.x.c.id)}"><span class="vp18-n"><b>${esc(o.x.c.name)}</b><small class="vp-mu">${esc(o.x.c.cm)} · ${n0(o.n)} SEs</small></span><b class="num">${n0(o.sc)}</b>${bPill(bandOf(o.sc))}<small class="vp-mu">${o.risk ? `${n0(o.risk)} at risk` : 'None at risk'}</small>${chev}</button>`).join('')}</div>
      ${hb[0] ? aiL(`<b>${esc(hb[0].x.c.name)}</b> scores lowest (${n0(hb[0].sc)}), mostly on ${esc(hb[0].wp.p.toLowerCase())}.`) : ''}`, '', 'vq-fill');
    // target pace by CM: one bar per CM against the 100% plan line (compares 7 people at a glance)
    const sorted = CX.slice().sort((a, b) => cmPace(b) - cmPace(a));
    const chart = P.vbars({ h: 260, fmt: (v) => `${Math.round(v * 100)}%`, label: 'Target pace by CM', vl: 'Pace', target: { v: 1, l: 'Plan (100%)' }, key: false,
      items: sorted.map((x) => ({ l: first(x.c.cm), tl: `${x.c.cm} · ${x.c.name}`, v: cmPace(x), c: '#7d9de0', tt: [['Pace', pc(cmPace(x))], ['Status', aTag(cmPace(x))[0]], ['SEs', n0(x.size)]] })) });
    const lo = sorted[sorted.length - 1];
    const paceC = card('Target pace by CM', 'Team retail GMV against the target expected by today', `<div class="vs-ch vs-chc">${chart}</div>${lo ? aiL(`<b>${esc(lo.c.cm)}</b> (${esc(lo.c.name)}) is lowest at <b>${pc(cmPace(lo))}</b>${cmPace(lo) < 1 ? `, mostly because ${esc(P.vp18.whyOf(lo))}` : ''}.`) : ''}`, `<span class="vq-kt"><i></i>Plan (100%)</span>`, 'vq-fill');
    // All CMs (DS table: two items a cell at most, plain text, room for every column)
    const rP = (() => { const g = sum(D.ses || [], (s) => (s.target || {}).gmv || 0); return g ? sum(D.ses || [], (s) => (s.target || {}).partnr || 0) / g : 0; })();
    const rN = (() => { const g = sum(D.ses || [], (s) => (s.target || {}).gmv || 0); return g ? sum(D.ses || [], (s) => (s.target || {}).newc || 0) / g : 0; })();
    const cols = [
      { k: 'cm', l: 'CM', v: (x) => x.c.cm, r: (x) => `<span class="vp-who">${cmAv(x.c.cm)}<span class="vp18-n"><b>${esc(x.c.cm)}</b><small class="vp-mu">${esc(x.c.name)}${x.c.standIn ? ' · Stand-in' : ''}</small></span></span>` },
      { k: 'ses', l: 'SEs', num: 1, v: (x) => x.size, r: (x) => `${n0(x.size)}<small>${n0(x.active)} working today</small>` },
      { k: 'pace', l: 'Pace', v: (x) => cmPace(x), r: (x) => `${aPill(cmPace(x))}<small>${pc(cmPace(x))} of pace</small>` },
      { k: 'ach', l: 'Month target', num: 1, v: (x) => x.c.ach, r: (x) => `${pc(x.c.ach)}<small>expected ${pc(x.c.expShare)}</small>` },
      { k: 'partnr', l: 'Partnr GMV', num: 1, v: (x) => x.c.partnr / Math.max(1, x.c.month * rP), r: (x) => `${L(x.c.partnr)}<small>of ${L(x.c.month * rP)}</small>` },
      { k: 'newc', l: 'New customers', num: 1, v: (x) => x.c.newc / Math.max(1, x.c.month * rN), r: (x) => `${n0(x.c.newc)}<small>of ${n0(x.c.month * rN)}</small>` },
      { k: 'hl', l: 'Team health', num: 1, v: (x) => avgScore(X.filter((y) => y.s.cl === x.c.id)), r: (x) => { const xs = X.filter((y) => y.s.cl === x.c.id); return `${n0(avgScore(xs))}<small>${n0(xs.filter((y) => y.band === 'risk').length)} at risk</small>`; } },
      { k: 'unf', l: 'Flags waiting', num: 1, tip: 'Flagged SEs with no CM action yet', v: (x) => x.unf, r: (x) => `<span class="${x.unf > x.flagged * 0.45 ? 'neg' : ''}">${n0(x.unf)}</span><small>of ${n0(x.flagged)} flagged</small>` },
    ];
    const tbl = tcard('All CMs', P.table({ id: 'vq-cms', rows: CX, cols, noun: 'CMs', rowGo: (x) => '#/vpcm/' + x.c.id, sort: { k: 'pace', d: 1 }, search: (x) => `${x.c.cm} ${x.c.name}`, ph: 'Search CM or cluster', exportIcon: true, noCols: true, maxH: 9999 }));
    return `${att}${row(paceC, hC)}${tbl}`;
  }

  /* ================= SEs tab ================= */
  function sesTab(N, X, CX, R) {
    const q = (R && R.q) || {}; if (q.cat) S.cat = q.cat;
    const CAT = { out: ['Not checked in for 2+ days', (x) => x.outDays >= 2], far: ['Under half of target', (x) => x.band !== 'new' && sePace(x) < 0.5], risk: ['At risk on health', (x) => x.band === 'risk'], idle: ['Idle now', (x) => x.status[1] === 'idle'] };
    const cat = CAT[S.cat] ? S.cat : '';
    const need = X.filter((x) => x.main && x.status[1] !== 'leave').filter((x) => !cat || CAT[cat][1](x)).sort((a, b) => b.sev - a.sev);
    const cmAct = (x) => (!x.sent ? P.badge('Not nudged', 'crit', true) : x.nAct >= x.sent ? P.badge('Nudged · acted', 'pos', true) : P.badge('Nudged · not acted', 'warn', true));
    const chips = `<div class="vq-chips">${[['', 'All'], ...Object.entries(CAT).map(([k, v]) => [k, v[0]])].map(([k, l]) => `<button type="button" class="${cat === k ? 'on' : ''}" data-act="vpt" data-k="cat" data-v="${k}">${esc(l)}<span class="num">${n0(X.filter((x) => x.main && x.status[1] !== 'leave').filter((x) => !k || CAT[k][1](x)).length)}</span></button>`).join('')}</div>`;
    const att = card('Needs your attention', 'SEs whose CM has an open issue to act on', `${chips}<div class="list vt-na">${need.slice(0, 6).map((x) => `<div class="li" data-act="go" data-href="${seHref(x)}" role="link" tabindex="0"><div class="lm"><div class="lt"><b>${esc(x.s.name)}</b></div><div class="ls">${esc(x.s.store)} · ${esc(x.c.cm)} · ${esc(x.main)}, open ${x.openDays === 1 ? 'since today' : `${x.openDays} days`}</div></div>${cmAct(x)}${nudgeCm(x.c.id, `${x.s.name} (${x.s.store}): ${x.main}. Please check in with them today and tell me the plan.`, 'Nudge CM')}</div>`).join('') || '<p class="vp-mu">No SE in this category needs you.</p>'}</div>`, '', 'vs-att vx-att2');
    // SEs on pace for each of the four targets (KPI definitions: retail GMV, Partnr GMV, new customers, unique ordering customers)
    const meas = X.filter((x) => x.band !== 'new'); const e = Math.max(0.05, (N.V.el || 1) / Math.max(1, N.V.md || 30));
    const T = [['Retail GMV', (x) => sePace(x)], ['Partnr GMV', (x) => x.partnr / Math.max(1, x.partnrT * e) * pf(x.s.id + 'p')], ['New customers', (x) => x.newc / Math.max(0.05, x.newcT * e) * pf(x.s.id + 'n')], ['Unique ordering customers', (x) => x.custActive / Math.max(1, x.cust.length * 0.6) * pf(x.s.id + 'u')]]
      .map(([l, f]) => { const on = meas.filter((x) => f(x) >= 1); const t = topCl(meas.filter((x) => f(x) < 1)); return { l, n: on.length, N: meas.length, top: t }; });
    const tw = T.slice().sort((a, b) => a.n - b.n)[0];
    const tC = card('SEs on pace by target', 'Share of SEs at or above the target expected by today', `<div class="vq-tg4">${T.map((t) => `<div class="vq-tgt">${P.donut({ ring: t.n / Math.max(1, t.N), size: 84, center: pc(t.n / Math.max(1, t.N)), label: t.l })}<span class="vp18-n"><b>${esc(t.l)}</b><small class="vp-mu">${n0(t.n)} of ${n0(t.N)} SEs on pace</small><small class="vp-mu">${t.top ? `Most behind: ${esc(t.top.name)}` : ''}</small></span></div>`).join('')}</div>
      ${aiL(`<b>${esc(tw.l)}</b> is the target fewest SEs are on pace for (${n0(tw.n)} of ${n0(tw.N)})${tw.top ? `, weakest in ${esc(tw.top.name)}` : ''}.`)}`, '', 'vq-fill');
    // pace by cohort (Blue, Yellow, Orange, Green: each with its own gate and priority targets)
    const COH = { Yellow: '#e8bf1c', Orange: '#e8833a', Blue: '#2f6fe4', Green: '#2fa36b' };
    const co = Object.keys(COH).map((k) => { const xs = meas.filter((x) => x.cohort === k); return { k, n: xs.length, p: xs.length ? sum(xs, sePace) / xs.length : 0, gate: xs.filter((x) => sePace(x) >= 1).length, risk: X.filter((x) => x.cohort === k && x.band === 'risk').length }; }).filter((o) => o.n);
    const cw = co.slice().sort((a, b) => a.p - b.p)[0];
    const cC = card('Pace by cohort', 'Average retail GMV pace of the SEs in each cohort', `<div class="vq-rl vq-even"><div class="vq-coh vq-cohh"><span>Cohort</span><span>Average pace</span><span>On pace</span><span>At risk</span></div>${co.map((o) => `<div class="vq-coh"><span class="vx-coh"><i style="background:${COH[o.k]}"></i>${esc(o.k)}</span><span>${aPill(o.p)}<b class="num">${pc(o.p)}</b></span><span class="num">${n0(o.gate)} of ${n0(o.n)}</span><span class="num ${o.risk ? 'neg' : 'vp-mu'}">${n0(o.risk)}</span></div>`).join('')}</div>
      ${aiL(cw ? `The <b>${esc(cw.k)}</b> cohort is furthest behind at <b>${pc(cw.p)}</b>; ${n0(cw.n - cw.gate)} of its ${n0(cw.n)} SEs are behind.` : 'No cohort data yet.')}`, '', 'vq-fill');
    // new SEs getting up to speed: their starting target, what they sold, and whether they keep up (red when behind)
    const nw = newOf(X).sort((a, b) => a.p - b.p); const e2 = per() === 'month' ? e : per() === 'week' ? 6 / 26 : 1 / 26;
    const ncols = [
      { k: 'se', l: 'SE', v: (o) => o.x.s.name, r: (o) => `<b class="${o.behind ? 'neg' : ''}">${esc(o.x.s.name)}</b><small>${esc(o.x.c.cm)} · ${esc(o.x.c.name)}</small>` },
      { k: 'w', l: 'Week', num: 1, v: (o) => o.w, r: (o) => `Week ${o.w}<small>of 12</small>` },
      { k: 'r', l: 'Starting target', num: 1, v: (o) => o.r, r: (o) => `${L(o.x.s.month * o.r)}<small>${pc(o.r)} of a full target</small>` },
      { k: 'sold', l: 'Sold', num: 1, v: (o) => o.x.s.gmv, r: (o) => `${L(o.x.s.gmv * pf(o.x.s.id))}<small>expected ${L(o.x.s.month * o.r * e2)}</small>` },
      { k: 'p', l: 'Against starting target', num: 1, v: (o) => o.p, r: (o) => `<span class="${o.behind ? 'neg' : ''}">${pc(o.p)}</span><small>${o.behind ? 'Behind' : 'Keeping up'}</small>` },
    ];
    const nwT = tcard('New SEs getting up to speed', P.table({ id: 'vq-new', rows: nw, cols: ncols, rowGo: (o) => seHref(o.x), sort: { k: 'p', d: 1 }, search: (o) => `${o.x.s.name} ${o.x.c.cm} ${o.x.c.name}`, ph: 'Search SE or CM', noCols: true, exportIcon: true, pageSize: 10 }));
    return `${att}${row(tC, cC)}${nwT}${P.vpSes.allSes(X, R)}`;
  }

  /* ================= 7 Dec rebuild, v2 (user: "incomplete, not coherent"; agreed plan): one page, CMs first then SEs =================
     Team size · 4 KPIs · AI strip · CM scorecard (all CMs, their cluster targets) · SEs on pace by target (CM × target grid) | SEs by pace status
     · Team health | Absence and idle time · Needs your attention (grouped by reason, with what the CM did). All SEs is a link (#/vpteam?tab=ses). */
  const elap = (N) => Math.max(0.05, (N.V.el || 1) / Math.max(1, N.V.md || 30));
  const uT = (x) => (x.uniqT != null ? x.uniqT : Math.max(4, Math.round(x.cust.length * 0.7))); // unique ordering customers target: a real SE's CM-dashboard target; otherwise 70% of the SE's book (prototype rule)
  const uE = (x, e) => (P.uExp ? P.uExp(x.real ? [x.real] : P.D.ses) : e); // 7 Dec audit: share of a month's unique customers expected by today (last month's curve; generated SEs follow NC1's)
  const uAct = (x, e) => (x.uniqA != null ? x.uniqA : Math.round(uT(x) * uE(x, e) * clamp01(sePace(x) * (0.8 + (hs(x.s.id + 'u') % 36) / 100), 0.2, 1.6))); // MTD unique ordering customers (real SE: from the records; else a sample tied to sales pace)
  function clamp01(v, a, b) { return Math.max(a, Math.min(b, v)); }
  const TGT = (e) => [
    ['gmv', 'Retail GMV', (x) => sePace(x)],
    ['partnr', 'Partnr GMV', (x) => x.partnr / Math.max(1, x.partnrT * e) * pf(x.s.id + 'p')], /* 7 Dec audit: no random factor on top of the data; the spread is in each SE's own figures */
    ['newc', 'New customers', (x) => { const r = P.vpSeTargets(x).rows.find((z) => z.k === 'newc'); return r ? r.p : 0; }], // 9 Dec UX review: whole customers, the same pace Targets and Incentives use
    ['uniq', 'Unique customers', (x) => uAct(x, e) / Math.max(1, uT(x) * uE(x, e))],
  ];
  // 7 Dec: the SE profile (#/vpse) shows the same four month targets as the scorecard and grid: achieved, full-month target, pace (1 = on plan)
  P.vpSeTargets = (x) => { const e = elap(P.vpNat()); const nT = Math.max(1, Math.round(x.newcT)); const nA = Math.round(x.newc); const pN = nA / Math.max(0.05, nT * e); const pP = x.partnr / Math.max(1, x.partnrT * e);
    return { e, rows: [
      { k: 'gmv', l: 'Retail GMV', money: 1, a: x.s.gmv, t: x.s.month, p: x.s.pace },
      { k: 'partnr', l: 'Partnr GMV', money: 1, a: x.partnr, t: x.partnrT, p: pP },
      { k: 'newc', l: 'New customers', a: nA, t: nT, p: pN },
      { k: 'uniq', l: 'Unique customers', a: uAct(x, e), t: uT(x), p: uAct(x, e) / Math.max(1, uT(x) * uE(x, e)) }] }; };
  // 7 Dec: the CM profile (#/vpcm) shows the cluster's four month targets, added up exactly as the CM scorecard does
  P.vpCmTargets = (cl) => { const N = P.vpNat(); const e = elap(N); const c = N.cl.find((z) => z.id === cl) || {}; const xs = P.vpSes.model().filter((y) => y.s.cl === cl);
    const bf = P.tgtBuf ? P.tgtBuf() : 1; /* 7 Dec audit: a cluster target is the SE targets without their 15% buffer, as on the CM Targets page */
    const cc = ccT(c); const pT = cc.pT, pA = cc.pA, nT = cc.nT, nA = cc.nA, /* 8 Dec UX fix (B1): same source as the Command Centre */ ua = sum(xs, (y) => uAct(y, e)), ut = sum(xs, uT);
    const r = (k, l, a, t, money) => ({ k, l, a, t, money, p: a / Math.max(0.01, t * e) });
    return { e, rows: [r('gmv', 'Retail GMV', c.gmv || 0, c.month || 1, 1), r('partnr', 'Partnr GMV', pA, pT, 1), r('newc', 'New customers', nA, Math.max(1, Math.round(nT))), Object.assign(r('uniq', 'Unique customers', ua, ut), { p: ua / Math.max(0.01, sum(xs, (y) => uT(y) * uE(y, e))) })] }; };
  // the Team health score card for one CM's team (donut centred, band cards below); the pop-ups open on that team
  P.vpHealthCard = (cl) => { const X = P.vpSes.model().filter((y) => y.s.cl === cl); const avg = Math.round(avgScore(X)); const H = { healthy: 0, watch: 0, risk: 0, new: 0 }; X.forEach((x) => { H[x.band]++; });
    return card('Team health score', 'Average SE health, from 13 parameters', `<div class="vq-hs"><button type="button" class="vq-ring" data-act="modal" data-n="vptParams" data-cl="${esc(cl)}" title="See the 13 parameters">${P.donut({ ring: avg / 100, size: 180, label: 'Team health score' })}<span class="vq-rc"><b class="num">${n0(avg)}</b><small>of 100</small></span></button>
        <div class="vq-bands">${['healthy', 'watch', 'risk', 'new'].map((b) => `<button type="button" class="vq-bt" data-act="modal" data-n="vptBand" data-b="${b}" data-cl="${esc(cl)}"><span class="vq-btl"><i style="background:${BAND[b][2]}"></i>${BAND[b][0]}</span><b class="num">${n0(H[b])}</b><small>${b === 'new' ? 'Not scored yet' : BAND[b][3].replace(/^u/, 'U')}</small></button>`).join('')}</div></div>`, '', 'vq-fill vq2 vq-cmh'); };
 // SE-level spread around the team's ratio (prototype: the SE model splits team Partnr GMV and new customers by sales share)
  const A11C = ['#0b7a47', '#5cb88e', '#efa266', '#e3827a', '#c0322a']; // A11 fills: Ahead, On pace, Slightly behind, Behind, Far behind
  const shTone = (v) => (v >= 0.6 ? 'g' : v >= 0.4 ? 'n' : v >= 0.25 ? 'o' : 'r'); // share of SEs on pace: green / grey / orange / red tint (Claude's cut-offs)

  const teamScope = () => { const X = scopeSes(); const CX = scopeCms(P.vpNat()); const cities = new Set(X.map((x) => x.c.id + '|' + x.s.city)).size; const stores = new Set(X.map((x) => x.c.id + '|' + x.s.store)).size;
    // 8 Dec: headers carry no data (Figma type rules: subtexts never start with a number); the counts live in the KPI row
    void CX; void cities; void stores; return ''; };
  const totals = (X, CX) => {
    const cities = new Set(X.map((x) => x.c.id + '|' + x.s.city)).size; const stores = new Set(X.map((x) => x.c.id + '|' + x.s.store)).size;
    const leave = X.filter((x) => x.status[1] === 'leave').length; const nj = X.filter((x) => x.band === 'new').length;
    const cell = (l, v, s) => `<div class="vq-tc"><span>${esc(l)}</span><b class="num">${v}</b>${s ? `<small>${s}</small>` : ''}</div>`;
    return `<section class="cc5 vq-tot" aria-label="Team size">${cell('CMs', n0(CX.length), `${n0(CX.filter((x) => x.c.standIn).length) || 'No'} stand-in`)}${cell('Clusters', n0(new Set(X.map((x) => x.c.id)).size), '')}${cell('Cities', n0(cities), '')}${cell('Dark stores', n0(stores), '')}${cell('SEs', n0(X.length), `${n0(nj)} new joiners`)}${cell('On leave today', n0(leave), 'Approved in Darwinbox')}</section>`;
  };

  // the Command Centre's cluster targets: the month target times the national share of each KPI in the SE targets (mod-vp17 ratio)
  const ccRat = (k) => { const g = sum(P.D.ses || [], (s) => (s.target || {}).gmv || 0); return g ? sum(P.D.ses || [], (s) => (s.target || {})[k] || 0) / g : 0; };
  const ccT = (c) => ({ pT: (c.month || 0) * ccRat('partnr'), pA: c.partnr || 0, nT: Math.max(1, Math.round((c.month || 0) * ccRat('newc'))), nA: Math.round(c.newc || 0) });
  function scorecard(N, CX, X) {
    const e = elap(N);
    const agg = (x) => { const xs = X.filter((y) => y.s.cl === x.c.id); const ua = sum(xs, (y) => uAct(y, e)), ut = sum(xs, uT);
      const lx0 = (y) => (P.vpfLx ? P.vpfLx(y.s) : {}); const notin = xs.filter((y) => lx0(y).out === 'notin').length, idle = xs.filter((y) => lx0(y).idle).length;
      const ryg = [xs.filter((y) => y.s.band !== 'new' && y.s.pace < 0.6).length, xs.filter((y) => y.s.band !== 'new' && y.s.pace >= 0.6 && y.s.pace < 0.9).length, xs.filter((y) => y.s.band !== 'new' && y.s.pace >= 0.9).length, xs.filter((y) => y.s.band === 'new').length];
      const fairD = Math.max(0.05, Math.min(0.95, 0.9 - (x.c.fair / Math.max(1, xs.length)) * 0.9 + ((hs(x.c.id + 'fd') % 9) - 4) / 100)); /* sample: share of last month's workdays that met the fair-workday gate */
      const cc = ccT(x.c); return { xs, pT: cc.pT, pA: cc.pA, nT: cc.nT, nA: cc.nA, ua, ut, /* 8 Dec UX fix (user "all", B1): Partnr GMV and new customers from the Command Centre's cluster figures, not SE sums with their 15% buffer */ nw: xs.filter(offF).length, dut: xs.filter((y) => y.status[1] !== 'leave').length, hl: avgScore(xs), notin, idle, ryg, fairD }; };
    const A = {}; CX.forEach((x) => { A[x.c.id] = agg(x); });
    const vt = (a, t, fm, c, kk) => { const kr = c && kk && P.vp3T ? P.vp3T.kRow(c, kk) : null; const p = kr ? kr.p : a / Math.max(1, t * e); return `<span class="${p < 0.85 ? 'neg' : ''}">${fm(a)}</span><small>of ${fm(t)}</small>`; };
    const cols = [
      { k: 'cm', l: 'CM', v: (x) => x.c.cm, r: (x) => `<b>${esc(x.c.cm)}</b><small>${esc(x.c.name)}</small>` },
      { k: 'ses', l: 'SEs', num: 1, set: 'sales', tip: 'SEs in the team, and how many are working now (checked in, on the field or on a break)', v: (x) => x.size, r: (x) => `${n0(x.size)}<small>${n0(X.filter((y) => y.s.cl === x.c.id && working(y)).length)} working</small>` }, // 8 Dec user: "All CMs table should have a column for how many SEs are under them"
      { k: 'pace', l: 'Pace', v: (x) => cmPace(x), r: (x) => `${aPill(cmPace(x))}<small>${pc(cmPace(x))} of pace</small>` },
      { k: 'gmv', l: 'Retail GMV', num: 1, set: 'sales', v: (x) => x.c.gmv / Math.max(1, x.c.month), r: (x) => vt(x.c.gmv, x.c.month, L, x.c, 'gmv') },
      { k: 'partnr', l: 'Partnr GMV', num: 1, set: 'sales', v: (x) => A[x.c.id].pA / Math.max(1, A[x.c.id].pT), r: (x) => vt(A[x.c.id].pA, A[x.c.id].pT, L, x.c, 'partnr') },
      { k: 'newc', l: 'New cust.', num: 1, set: 'sales', tip: 'New customers this month', v: (x) => A[x.c.id].nA / Math.max(1, A[x.c.id].nT), r: (x) => vt(A[x.c.id].nA, A[x.c.id].nT, n0, x.c, 'newc') },
      { k: 'uniq', l: 'Unique cust.', num: 1, set: 'sales', tip: 'Unique ordering customers this month', v: (x) => A[x.c.id].ua / Math.max(1, A[x.c.id].ut), r: (x) => vt(A[x.c.id].ua, A[x.c.id].ut, n0, x.c, 'uniq') },
      { k: 'lm', l: 'Last month', num: 1, set: 'sales', tip: 'Retail GMV last month, and its share of the month target', v: (x) => (x.c.lm || 0) / Math.max(1, x.c.month), r: (x) => { const p = (x.c.lm || 0) / Math.max(1, x.c.month); return `<span class="${p < 0.85 ? 'neg' : ''}">${L(x.c.lm || 0)}</span><small>${pc(p)} of target</small>`; } },
      { k: 'wk', l: 'Working now', num: 1, set: 'today', tip: 'SEs checked in and active now, of the SEs on duty today', v: (x) => A[x.c.id].dut ? (A[x.c.id].dut - A[x.c.id].nw) / A[x.c.id].dut : 0, r: (x) => `${n0(A[x.c.id].dut - A[x.c.id].nw)}<small>of ${n0(A[x.c.id].dut)} on duty</small>` },
      { k: 'ni', l: 'Not checked in', num: 1, set: 'today', tip: 'SEs on duty who have not checked in today', v: (x) => A[x.c.id].notin, r: (x) => `<span class="${A[x.c.id].notin / Math.max(1, A[x.c.id].dut) > 0.12 ? 'neg' : ''}">${n0(A[x.c.id].notin)}</span>` },
      { k: 'id', l: 'Idle 2 h+', num: 1, set: 'today', tip: 'Checked in, but no visit, call or order for 2 hours or more', v: (x) => A[x.c.id].idle, r: (x) => `<span class="${A[x.c.id].idle / Math.max(1, A[x.c.id].dut) > 0.12 ? 'neg' : ''}">${n0(A[x.c.id].idle)}</span>` },
      { k: 'ot', l: 'Orders today', num: 1, set: 'today', tip: 'Orders the team has placed so far today', v: (x) => x.c.ordersToday || 0, r: (x) => n0(x.c.ordersToday || 0) },
      { k: 'ryg', l: 'Performance band', set: 'today', tip: 'SEs by pace to their target: Red under 60%, Yellow 60 to 90%, Green 90% or more, New = under 30 days in the role', v: (x) => A[x.c.id].ryg[0] / Math.max(1, A[x.c.id].xs.length), r: (x) => `<span class="vq-ryg">${A[x.c.id].ryg.map((n, i) => `<span class="vq-ryg${i}"><i></i>${n0(n)}</span>`).join('')}</span>` },
      { k: 'fr', l: 'Fair-day risk', num: 1, set: 'disc', tip: 'SEs at risk of missing the fair-workday gate this month', v: (x) => x.c.fair || 0, r: (x) => `<span class="${(x.c.fair || 0) / Math.max(1, x.size) > 0.3 ? 'neg' : ''}">${n0(x.c.fair || 0)}</span><small>of ${n0(x.size)} SEs</small>` },
      { k: 'db', l: 'Drive-by visits', num: 1, set: 'disc', tip: 'Share of visits flagged as drive-bys (too short, or away from the shop)', v: (x) => x.c.driveby || 0, r: (x) => `<span class="${(x.c.driveby || 0) > 0.15 ? 'neg' : ''}">${pc(x.c.driveby || 0)}</span>` },
      { k: 'fd', l: 'Fair workdays', num: 1, set: 'disc', tip: 'Share of last month’s workdays that met the fair-workday gate', v: (x) => A[x.c.id].fairD, r: (x) => `<span class="${A[x.c.id].fairD < 0.4 ? 'neg' : ''}">${pc(A[x.c.id].fairD)}</span><small>last month</small>` },
      { k: 'hl', l: 'Health', num: 1, set: 'today', tip: 'Average SE health score of the team; opens the team pop-up', v: (x) => A[x.c.id].hl, r: (x) => `<button type="button" class="vq-hlb" data-act="modal" data-n="vptTeam" data-cl="${esc(x.c.id)}" data-stop="1">${n0(A[x.c.id].hl)}</button><small>of 100</small>` }, /* 8 Dec UX fix (B19): health has its unit */
      { k: 'unf', l: 'Flags acted', num: 1, set: 'disc', tip: 'Flagged SEs the CM has acted on', v: (x) => (x.flagged ? (x.flagged - x.unf) / x.flagged : 1), r: (x) => `<span class="${x.unf > x.flagged * 0.45 ? 'neg' : ''}">${n0(x.flagged - x.unf)}</span><small>of ${n0(x.flagged)}</small>` },
      { k: 'nw', l: 'Off field', num: 1, set: 'none', tip: 'SEs idle or not checked in now, of the SEs on duty today (SEs on leave left out)', v: (x) => A[x.c.id].nw, r: (x) => `<span class="${A[x.c.id].nw / Math.max(1, A[x.c.id].dut) > 0.12 ? 'neg' : ''}">${n0(A[x.c.id].nw)}</span><small>of ${n0(A[x.c.id].dut)} on duty</small>` }, /* 8 Dec UX review: working + off field + on leave add up to the team */
      { k: 'act', l: '', nosort: 1, v: () => 0, r: (x) => { const behind = cmPace(x) < 0.9; const txt = cmMsg(x, cmPace(x)); const lbl = behind ? `Ask ${first(x.c.cm)} for a plan` : `Nudge ${first(x.c.cm)}`; return `<button type="button" class="vs-cta" data-stop="1" data-act="modal" data-n="vpNudgeCm" data-cl="${esc(x.c.id)}" data-text="${esc(txt)}" aria-label="${esc(lbl)}" title="${esc(lbl)}">${ic('send')}</button>`; } },
    ];
    /* 8 Dec user: the client's Sales-managers columns, grouped in three sets so the table stays clean (no side-scrolling): Sales · Team today · Discipline */
    const cset = ['sales', 'today', 'disc'].includes(S.cset) ? S.cset : 'sales'; const cols2 = cols.filter((c) => !c.set || c.set === cset);
    const setSeg = `<span class="pseg vq-cset" role="tablist" aria-label="Columns">${[['sales', 'Sales'], ['today', 'Team today'], ['disc', 'Discipline']].map(([k, l]) => `<button type="button" role="tab" aria-selected="${cset === k}" class="${cset === k ? 'on' : ''}" data-act="vptCset" data-v="${k}">${l}</button>`).join('')}</span>`;
    return tcard('CM scorecard', P.table({ id: 'vq-score', rows: CX, cols: cols2, tools: (S.cmv === 'cards' ? '' : setSeg) + cmView(), search: (x) => `${x.c.cm} ${x.c.name}`, ph: 'Search CM or cluster', rowGo: (x) => '#/vpcm/' + x.c.id, sort: { k: 'pace', d: 1 }, noCols: true, exportIcon: true, maxH: 9999, pageSize: 50 }));
  }
  /* 8 Dec user: "Need a card view for All CMs as well, like we have for All SEs in the CM dashboard". Same toggle and card shell (P.cv.se, .tmx) as the CM's All SEs */
  const cmView = () => { const v = S.cmv === 'cards' ? 'cards' : 'table'; return `<span class="ts13-vw" role="group" aria-label="View"><button class="${v === 'table' ? 'on' : ''}" data-act="vptCmv" data-v="table" title="Table view" aria-label="Table view" aria-pressed="${v === 'table'}">${ic('list')}</button><button class="${v === 'cards' ? 'on' : ''}" data-act="vptCmv" data-v="cards" title="Card view" aria-label="Card view" aria-pressed="${v === 'cards'}">${ic('grid')}</button></span>`; };
  P.A.vptCmv = (d) => { S.cmv = d.v; };
  P.A.vptCset = (d) => { S.cset = d.v; };
  function cmCards(N, CX, X) {
    const q = ((P.S.t['vq-score'] || {}).q || '').toLowerCase(); /* 8 Dec UI review #4: cards share the table's search, so switching views keeps the query */
    const rows = CX.filter((x) => !q || `${x.c.cm} ${x.c.name}`.toLowerCase().includes(q)).sort((a, b) => cmPace(a) - cmPace(b));
    /* UX review 8 Dec: the same pace pill and "% of plan" as the table (A11 scale), and the reason as plain text: VP CM & Team cards carry no AI boxes (7 Dec user) */
    const card = (x) => { const p = cmPace(x); const fn = first(x.c.cm);
      const why = !P.vpOnPace(p) && x.h && x.h.risk ? `${n0(x.h.risk)} SEs at risk` : x.unf ? `${n0(x.unf)} flagged ${x.unf === 1 ? 'SE' : 'SEs'} not followed up` : 'No open flags';
      const txt = cmMsg(x, p);
      return P.cv.se({ cls: 'tmx vq-cmc', attrs: `data-act="go" data-href="#/vpcm/${esc(x.c.id)}" aria-label="${esc(x.c.cm)}"`, idCls: 'tmx-id',
        lead: P.av(x.c.cm, x.c.cm === (D.manager || {}).name ? D.manager.photo : null, 'tmx-av'), title: `<a href="#/vpcm/${esc(x.c.id)}"><b>${esc(x.c.cm)}</b></a>`, sub: `<span title="${esc(x.c.name)} · ${n0(x.size)} SEs">${esc(x.c.name)} · ${n0(x.size)} SEs${x.c.standIn ? ' · Stand-in' : ''}</span>`, status: aPill(p),
        body: `<div class="vq-cmf"><span class="vq-cmp"><b class="num">${pc(p)}</b> of plan</span><span class="vq-cmw">${esc(why)}</span></div>`,
        ctas: `<button type="button" class="btn sm" data-stop="1" data-act="modal" data-n="vpNudgeCm" data-cl="${esc(x.c.id)}" data-text="${esc(txt)}">${ic('send', 14)}${p < 0.9 ? `Ask ${esc(fn)} for a plan` : `Nudge ${esc(fn)}`}</button>` }); }; /* 8 Dec UX review: the table's label */
    /* 8 Dec UI review #4: the same table-card header (title, search, view switch, download) in both views; the table body is hidden in card view */
    const grid = rows.length ? `<div class="r-team"><div class="tmx-grid">${rows.map(card).join('')}</div></div>` : `<div class="r-team">${P.empty('No CMs match', 'Try another name or cluster.')}</div>`;
    const sc = scorecard(N, CX, X).replace('<section class="vp-ps vp-ttl vs-tc">', '<section class="vp-ps vp-ttl vs-tc vq-cmcards">'); return sc.slice(0, sc.lastIndexOf('</section>')) + grid + '</section>';
  }

  // Pace by cohort: average retail GMV pace of each cohort's scored SEs; also planned for Targets & Incentives next to cohort setup (7 Dec user: keep it here too for now)
  function cohortCard(X) {
    const COH = { Blue: '#2f6fe4', Yellow: '#e8bf1c', Orange: '#e8833a', Green: '#2fa36b' }; const meas = X; /* 8 Dec (N11): every SE in the cohort; Green is the new joiners */
    const co = Object.keys(COH).map((k) => { const xs = meas.filter((x) => x.cohort === k); return { k, n: xs.length, p: xs.length ? sum(xs, sePace) / xs.length : 0, on: xs.filter((x) => P.vpOnPace(sePace(x))).length }; }).filter((o) => o.n);
    return card('Pace by cohort', '', `<div class="vq-sbs">${co.map((o) => `<div class="vq-sb"><span class="vq-sbl"><span class="vx-coh"><i style="background:${COH[o.k]}"></i>${esc(o.k)}</span></span><span class="vq-sbb vq-sb1"><i style="width:${(o.on / Math.max(1, o.n) * 100).toFixed(1)}%;background:#3d63b8"></i></span><span class="vq-sbv"><b class="num">${n0(o.on)} of ${n0(o.n)}</b><small>on pace</small></span></div>`).join('')}</div>`, '', 'vq-cohc'); // 8 Dec user: average pace, a tag and a count side by side said the same thing three times; one bar of SEs on pace
  }
  function paceGrid(N, CX, X) {
    const e = elap(N); const T = TGT(e); const meas = X; /* 8 Dec (N7): all SEs, the same base as the CM scorecard and Targets */
    const rowOf = (lbl, sub, xs, href) => `<tr${href ? ` class="click" data-act="go" data-href="${href}"` : ' class="vq-gtot"'}><td><b>${esc(lbl)}</b><small>${esc(sub)}</small></td>${T.map(([k, , f]) => { const on = xs.filter((x) => P.vpOnPace(f(x))).length; const v = on / Math.max(1, xs.length); return `<td class="num"><span class="vq-cnt${v < 0.25 ? ' neg' : ''}" data-vh="${esc(`${pc(v)} of these SEs are on pace`)}"><b>${n0(on)}</b><small>of ${n0(xs.length)}</small></span></td>`; }).join('')}</tr>`; /* 7 Dec user: "where have we used numbers this way" - counts like the scorecard, not tinted %s */
    const rows = CX.slice().sort((a, b) => cmPace(a) - cmPace(b)).map((x) => rowOf(x.c.cm, x.c.name, meas.filter((y) => y.s.cl === x.c.id), '#/vpcm/' + x.c.id)).join('') + rowOf('All India', `${n0(meas.length)} SEs`, meas, '');
    const grid = card('SEs on pace by target', '', `<div class="vq-gw"><table class="vq-grid"><thead><tr><th>CM</th>${T.map(([, l]) => `<th class="num">${esc(l)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`, '', 'vq-fill');
    const bars = T.map(([k, l, f]) => { const c = A11.map((a) => meas.filter((x) => a[2](f(x))).length); const tot = Math.max(1, sum(c));
      return `<div class="vq-sb"><span class="vq-sbl">${esc(l)}</span><span class="vq-sbb">${c.map((n, i) => (n ? `<i style="width:${(n / tot * 100).toFixed(2)}%;background:${A11C[i]}" data-vh="${esc(`${A11[i][0]}: ${n} SEs (${pc(n / tot)})`)}"></i>` : '')).join('')}</span><span class="vq-sbv"><b class="num">${pc((c[0] + c[1]) / tot)}</b><small>on pace</small></span></div>`; }).join('');
    const dist = card('SEs by pace status', 'How far SEs are from the target expected by today, per target', `<div class="vq-sbs">${bars}</div><div class="vq-sk">${A11.map((a, i) => `<span style="--kc:${A11C[i]}">${esc(a[0])}</span>`).join('')}</div>`, '', 'vq-fill');
    return `<div class="vs-row vq-r64">${grid}<div class="vq-stk">${dist}${cohortCard(X)}</div></div>`;
  }

  function attention(X) {
    const G = [['out', 'Not checked in for 2+ days', (x) => x.outDays >= 2], ['far', 'Under half of target', (x) => x.band !== 'new' && sePace(x) < 0.5], ['risk', 'At risk on health', (x) => x.band === 'risk'], ['idle', 'Idle now', (x) => x.status[1] === 'idle']];
    const used = new Set();
    const groups = G.map(([k, l, f]) => { const xs = X.filter((x) => x.status[1] !== 'leave' && f(x)) /* 8 Dec (N10): each card counts every SE with that reason, so the counts match the Absence list and the KPIs */.sort((a, b) => (a.sent ? 1 : 0) - (b.sent ? 1 : 0) || b.sev - a.sev); xs.forEach((x) => used.add(x.s.id)); return { k, l, xs }; }).filter((g) => g.xs.length);
    /* 7 Dec user (2nd): "these should be in cards scrollable, right side CTA like in my team in CM dashboard".
       One card per reason (CM My Team › Needs your attention): reason + count, one plain line, faces of the SEs still waiting on their CM, Nudge CMs on the right */
    const DESC = { out: 'No check-in and no leave in Darwinbox', far: 'Under 50% of the sales expected by today; new joiners and SEs on leave left out', risk: 'Health score under 52; SEs on leave left out', idle: 'Checked in, but no visit, call or order' };
    const open = (x) => !x.sent || x.nAct < x.sent;
    const body = groups.map((g) => { const op = g.xs.filter(open); const cls = [...new Set(op.map((x) => x.c.id))]; const fp = op.slice(0, 4);
      return `<div class="vq-ni" data-act="go" data-href="#/vpteam?tab=ses&cat=${g.k}" role="link" tabindex="0">
        <div class="vq-nim"><div class="vq-nit"><b>${esc(g.l)}</b><span class="num">${n0(g.xs.length)}</span>${ic('right')}</div><div class="vq-niw">${esc(DESC[g.k] || '')}</div>
        <div class="vq-nif">${fp.length ? `<span class="vq-faces">${fp.map((x) => P.av(x.s.name, (x.real && x.real.photo) || null, 'sm')).join('')}</span>${op.length > fp.length ? `<span class="vp-mu">+${n0(op.length - fp.length)}</span>` : ''}` : ''}<span class="vp-mu">${op.length ? `${n0(op.length)} waiting on ${cls.length > 1 ? 'CMs' : 'their CM'}` : 'All handled by CMs'}</span></div></div>
        ${op.length ? `<button type="button" class="btn sm" data-stop="1" data-act="modal" data-n="vpNudgeCm" data-cls="${esc(cls.join(','))}" data-text="${esc(`${n0(op.length)} of your SEs are flagged for "${g.l.toLowerCase()}". Please act on them today and tell me the plan.`)}">${ic('send')}Nudge ${cls.length > 1 ? `${cls.length} CMs` : 'CM'}</button>` : ''}</div>`; }).join('');
    return card('Needs your attention', '', `<div class="vq-nl">${body || '<p class="vp-mu">No SE needs you right now.</p>'}</div>`, `<a class="vq-va" href="#/vpteam?tab=ses">View All</a>`, 'vq-attn');
  }

  function healthCard(X) {
    const avg = Math.round(avgScore(X)); const H = { healthy: 0, watch: 0, risk: 0, new: 0 }; X.forEach((x) => { H[x.band]++; });
    return card('Team health score', 'Average SE health, from 13 parameters', `<div class="vq-hs"><button type="button" class="vq-ring" data-act="modal" data-n="vptParams" title="See the 13 parameters">${P.donut({ ring: avg / 100, size: 208, label: 'Team health score' })}<span class="vq-rc"><b class="num">${n0(avg)}</b><small>of 100</small></span></button>
        <div class="vq-bands">${['healthy', 'watch', 'risk', 'new'].map((b) => `<button type="button" class="vq-bt" data-act="modal" data-n="vptBand" data-b="${b}"><span class="vq-btl"><i style="background:${BAND[b][2]}"></i>${BAND[b][0]}</span><b class="num">${n0(H[b])}</b><small>${b === 'new' ? 'Not scored yet' : BAND[b][3].replace(/^u/, 'U')}</small></button>`).join('')}</div></div>`, '', 'vq-fill');
  }

  /* ================= 8 Dec rework (user: "how are my CMs doing, when are they checking in, logging in, logging out, how many hours a day …
     which cluster's team is always late … clusters by pace status"). Two new sections for the one-page Team view. ================= */
  // CM working day: the CM web app's session log. Sample until that log is connected: login after 8:30 (stand-up starts 8:30) counts as late.
  const hm = (m) => `${Math.floor(m / 60)}:${String(Math.round(m % 60)).padStart(2, '0')}`;
  const cmDayOf = (x) => { const id = x.c.id; const slow = x.c.pace < 0.85 ? 1 : 0; const li = 8 * 60 + 2 + (hs(id + 'li') % 22) + slow * (24 + hs(id + 'lz') % 20); const lo = 18 * 60 + 25 + (hs(id + 'lo') % 70) - slow * 35;
    const hrs = Math.max(6.5, (lo - li) / 60 - 0.2 + ((hs(id + 'hv') % 10) - 5) / 20); const late = slow ? 5 + hs(id + 'lt') % 4 : hs(id + 'lt') % 3; const ci = x.c.checkIn != null ? x.c.checkIn : 0.8 + (hs(id + 'ci') % 15) / 100;
    const fl = x.flagged || 0, fu = Math.max(0, fl - (x.unf || 0)); return { li, lo, hrs, late, ci, fl, fu }; };
  function cmDay(N, CX) {
    const rows = CX.map((x) => Object.assign({ id: x.c.id, x }, cmDayOf(x)));
    const cols = [{ k: 'cm', l: 'CM', v: (r) => r.x.c.cm, r: (r) => `<span class="vp-who">${P.av(r.x.c.cm, null, 'sm')}<span><b>${esc(r.x.c.cm)}</b><small>${esc(r.x.c.name)}</small></span></span>` },
      { k: 'li', l: 'Logged in today', num: 1, v: (r) => r.li, r: (r) => `<b class="${r.li > 8 * 60 + 30 ? 'neg' : ''}">${hm(r.li)}</b><small>${r.li > 8 * 60 + 30 ? 'After stand-up began' : 'Before stand-up'}</small>` },
      { k: 'lo', l: 'Logged out yesterday', num: 1, v: (r) => r.lo, r: (r) => hm(r.lo) },
      { k: 'hrs', l: 'Hours a day', num: 1, v: (r) => r.hrs, r: (r) => `${r.hrs.toFixed(1)} h<small>last 7 working days</small>` },
      { k: 'late', l: 'Late logins', num: 1, v: (r) => r.late, r: (r) => `<b class="${r.late >= 4 ? 'neg' : ''}">${r.late}</b><small>this month</small>` },
      { k: 'ci', l: 'Team in by 10:30', num: 1, v: (r) => r.ci, r: (r) => `<b class="${r.ci < 0.8 ? 'neg' : ''}">${pc(r.ci)}</b><small>of SEs checked in</small>` },
      { k: 'fu', l: 'Flags followed up', num: 1, v: (r) => r.fu / Math.max(1, r.fl), r: (r) => `${n0(r.fu)}<small>of ${n0(r.fl)}</small>` }];
    const t = P.table({ id: 'vq-cmday', title: '<h3 class="vp-tth">CM working day</h3>', rows, cols, noun: 'CMs', rowGo: (r) => '#/vpcm/' + r.id, sort: { k: 'late', d: -1 }, noCols: true, export: true, exportIcon: true, pageSize: 25 });
    return `<section class="vp-ps vp-ttl vq-cmday" id="vq-cmday">${t}<p class="vp-mu vp-mdn">Stand-up runs 8:30 to 9:00 and SE check-ins 9:30 to 10:30. Login and logout times are illustrative until the CM app’s session log is connected.</p></section>`;
  }
  // Clusters by pace status: each cluster's SEs by how far they are from the Retail GMV expected by today (the same five bands as SEs by pace status)
  function clPace(N, CX, X) {
    const rows = CX.slice().sort((a, b) => cmPace(a) - cmPace(b)).map((x) => { const xs = X.filter((y) => y.s.cl === x.c.id); const c = A11.map((a) => xs.filter((y) => a[2](sePace(y))).length); const tot = Math.max(1, sum(c));
      return `<a class="vq-sb vq-sbc" href="#/vpcm/${esc(x.c.id)}"><span class="vq-sbl"><b>${esc(x.c.name)}</b><small>${esc(x.c.cm)}</small></span><span class="vq-sbb">${c.map((n, i) => (n ? `<i style="width:${(n / tot * 100).toFixed(2)}%;background:${A11C[i]}" data-vh="${esc(`${A11[i][0]}: ${n} SEs (${pc(n / tot)})`)}"></i>` : '')).join('')}</span><span class="vq-sbv"><b class="num">${pc((c[0] + c[1]) / tot)}</b><small>on pace</small></span></a>`; }).join('');
    return card('Clusters by pace status', '', `<div class="vq-sbs">${rows}</div><div class="vq-sk">${A11.map((a, i) => `<span style="--kc:${A11C[i]}">${esc(a[0])}</span>`).join('')}</div>`, '', 'vq-fill');
  }
  P.css && P.css(`.vq-sbc{color:inherit;text-decoration:none}.vq-sbl b{display:block;font-weight:500;color:#14224a}.vq-sbl small{display:block;font:500 12px/16px Inter,sans-serif;color:#6b7489}.vq-sb1{background:#eef1f6}#vq-cms,#vq-ses,#vq-cmday{scroll-margin-top:80px}.vq .vq-cmday b.neg,.vq .vq-cmday .neg{color:#c0322a}`);
  /* ================= 9 Dec user (approved): two tabs, Overview and Entire team ================= */
  // SEs on pace by target: one row per target, the SEs split ahead / on pace / behind; a row opens Entire team filtered to the SEs behind on it
  const PC3 = [['ahead', 'Ahead', '#0b7a47', (p) => p >= 1.1], ['on', 'On pace', '#5cb88e', (p) => P.vpOnPace(p) && p < 1.1], ['behind', 'Behind', '#e3827a', (p) => !P.vpOnPace(p)]];
  function onPaceCard(N, X) {
    const T = TGT(elap(N));
    const rows = T.map(([k, l, f]) => { const c = PC3.map((b) => X.filter((x) => b[3](f(x))).length); const tot = Math.max(1, X.length); const on = c[0] + c[1];
      return `<a class="vq-op" href="#/vpteam?tab=team&pk=${k}&pc=behind" title="See the ${n0(c[2])} SEs behind on ${esc(l.toLowerCase())}"><span class="vq-opl">${esc(l)}</span><span class="vq-sbb">${c.map((n, i) => (n ? `<i style="width:${(n / tot * 100).toFixed(2)}%;background:${PC3[i][2]}" data-vh="${esc(`${PC3[i][1]}: ${n0(n)} SEs`)}"></i>` : '')).join('')}</span><span class="vq-opv"><b class="num">${n0(on)}</b> of ${n0(X.length)} SEs on pace</span>${ic('right')}</a>`; }).join('');
    return card('SEs on pace by target', '', `<div class="vq-ops">${rows}</div><div class="vq-sk">${PC3.map((b) => `<span style="--kc:${b[2]}">${esc(b[1])}</span>`).join('')}</div>`, '', 'vq-fill vq-opc');
  }
  // Team health: the full row, donut on the left, the four bands in a 2 × 2 grid
  function healthWide(X) { return healthCard(X).replace('class="cc5 vs-c vq-fill"', 'class="cc5 vs-c vq-fill vq-hw"'); }
  // CM working day, the CM's management routine today (CMs work from the office): stand-up done, SEs checked in by 10:30, nudges sent, flags acted on
  function cmDay2(N, CX, X) {
    const rows = CX.map((x) => { const d = cmDayOf(x); const xs = X.filter((y) => y.s.cl === x.c.id); const duty = xs.filter((y) => y.status[1] !== 'leave').length;
      const su = d.li > 8 * 60 + 30 ? null : 8 * 60 + 52 + (hs(x.c.id + 'su') % 14); const inN = Math.round(duty * Math.min(1, d.ci)); const sent = sum(xs, (y) => y.sent || 0); const acted = sum(xs, (y) => y.nAct || 0);
      return { id: x.c.id, x, su, inN, duty, sent, acted, fl: d.fl, fu: d.fu }; });
    const cols = [{ k: 'cm', l: 'CM', v: (r) => r.x.c.cm, r: (r) => `<span class="vp-who">${P.av(r.x.c.cm, null, 'sm')}<span><b>${esc(r.x.c.cm)}</b><small>${esc(r.x.c.name)}</small></span></span>` },
      { k: 'su', l: 'Stand-up done', num: 1, v: (r) => (r.su == null ? 9999 : r.su), r: (r) => (r.su == null ? '<span class="neg">Not held</span><small>Logged in after 8:30</small>' : `${hm(r.su)}<small>8:30 to 9:00 slot</small>`) },
      { k: 'in', l: 'SEs in by 10:30', num: 1, v: (r) => r.inN / Math.max(1, r.duty), r: (r) => `<span class="${r.inN / Math.max(1, r.duty) < 0.8 ? 'neg' : ''}">${n0(r.inN)}</span><small>of ${n0(r.duty)} on duty</small>` },
      { k: 'sent', l: 'Nudges sent', num: 1, v: (r) => r.sent, r: (r) => `${n0(r.sent)}<small>${n0(r.acted)} acted on</small>` },
      { k: 'fu', l: 'Flags acted on', num: 1, v: (r) => r.fu / Math.max(1, r.fl), r: (r) => `<span class="${r.fl && r.fu / r.fl < 0.55 ? 'neg' : ''}">${n0(r.fu)}</span><small>of ${n0(r.fl)}</small>` }];
    const t = P.table({ id: 'vq-cmday2', title: '<h3 class="vp-tth">CM working day</h3>', rows, cols, noun: 'CMs', rowGo: (r) => '#/vpcm/' + r.id, sort: { k: 'su', d: -1 }, noCols: true, exportIcon: true, pageSize: 25 });
    return `<section class="vp-ps vp-ttl vq-cmday vq-strk" id="vq-cmday">${t}<p class="vp-mu vp-mdn">Stand-up runs 8:30 to 9:00 and SE check-ins 9:30 to 10:30. Times are illustrative until the CM app’s session log is connected.</p></section>`;
  }
  // Entire team: every CM, each row opens to their SEs; Nudge and Call on every CM and SE
  const ET = () => (S.et = S.et || { open: {} });
  const seCo = { Yellow: '#e8bf1c', Orange: '#e8833a', Blue: '#2f6fe4', Green: '#2fa36b' };
  function teamTab(N, CX, X, R) {
    const q = (R && R.q) || {}; const F = ET(); if (q.pk) { F.pk = q.pk; F.pc = q.pc || ''; }
    const T = TGT(elap(N)); const pk = T.find((t) => t[0] === F.pk) ? F.pk : 'gmv'; const pf0 = T.find((t) => t[0] === pk)[2]; const pcB = PC3.find((b) => b[0] === F.pc);
    const qq = String(F.q || '').trim().toLowerCase();
    const pf = P.S.f || {}; const fCi = new Set([].concat(pf.city || []).map((id) => ((D.cities || []).find((c) => c.id === id) || {}).name).filter(Boolean)); const fSt = new Set([].concat(pf.store || []).map((id) => ((D.stores || []).find((c) => c.id === id) || {}).short).filter(Boolean)); /* 9 Dec: cluster, city and dark store come from the page filters */
    const seOk = (x) => (!fCi.size || fCi.has(x.s.city)) && (!fSt.size || fSt.has(x.s.store)) && (!F.co || x.cohort === F.co) && (!pcB || pcB[3](pf0(x)));
    const xsF = X.filter(seOk); const hit = (x) => !qq || `${x.s.name} ${x.s.store} ${x.s.city}`.toLowerCase().includes(qq);
    const rows = CX.map((c) => { const all = xsF.filter((y) => y.s.cl === c.c.id); const cmHit = !qq || `${c.c.cm} ${c.c.name}`.toLowerCase().includes(qq); const ses = cmHit ? all : all.filter(hit); return { c, ses, cmHit, n: X.filter((y) => y.s.cl === c.c.id).length }; })
      .filter((r) => (r.cmHit && (r.ses.length || (!fCi.size && !fSt.size && !F.co && !pcB))) || r.ses.length).sort((a, b) => cmPace(a.c) - cmPace(b.c));
    const tgtC = (a, t, p, money) => `<span class="${p < 0.85 ? 'neg' : ''}">${money ? L(a) : n0(a)}</span><small>of ${money ? L(t) : n0(t)}</small>`;
    const acts = (nud, call) => `<span class="vq-acts" data-stop="1">${nud}${call}</span>`;
    const cmRow = (r) => { const x = r.c; const tg = P.vpCmTargets(x.c.id).rows; const open = !!F.open[x.c.id] || (!!qq && !r.cmHit); const shown = r.ses.length;
      return `<tr class="vq-cmr${open ? ' open' : ''}" data-act="vqEtTog" data-id="${esc(x.c.id)}" aria-expanded="${open}"><td><span class="vp-who"><span class="vq-tog">${ic('right')}</span>${P.av(x.c.cm, null, 'sm')}<span><b>${esc(x.c.cm)}</b><small>${esc(x.c.name)} · ${shown === r.n ? `${n0(r.n)} SEs` : `${n0(shown)} of ${n0(r.n)} SEs`}</small></span></span></td>
        <td>${aPill(cmPace(x))}<small>${pc(cmPace(x))} of pace</small></td>${tg.map((t) => `<td class="num">${tgtC(t.a, t.t, t.p, t.money)}</td>`).join('')}<td class="num">${n0(avgScore(X.filter((y) => y.s.cl === x.c.id)))}<small>of 100</small></td>
        <td class="vq-ac">${acts(`<button type="button" class="btn xs" data-act="modal" data-n="vpNudgeCm" data-cl="${esc(x.c.id)}" data-text="${esc(cmMsg(x, cmPace(x)))}">${ic('send')}Nudge</button>`, `<button type="button" class="btn xs" data-act="vpCall" data-cl="${esc(x.c.id)}">${ic('phone')}Call</button>`)}</td></tr>
        ${open ? r.ses.slice().sort((a, b) => pf0(a) - pf0(b)).map(seRow).join('') || `<tr class="vq-ser"><td colspan="9"><span class="vp-mu">No SEs match these filters.</span></td></tr>` : ''}`; };
    const seRow = (x) => { const tg = P.vpSeTargets(x).rows;
      return `<tr class="vq-ser click" data-act="go" data-href="${seHref(x)}"><td><span class="vp-who">${P.av(x.s.name, (x.real && x.real.photo) || null, 'sm')}<span><b>${esc(x.s.name)}</b><small><i class="vq-cod" style="background:${seCo[x.cohort] || '#c4ccd9'}"></i>${esc(x.s.store)}</small></span></span></td>
        <td>${aPill(pf0(x))}<small>${pc(pf0(x))} of pace</small></td>${tg.map((t) => `<td class="num">${tgtC(t.a, t.t, t.p, t.money)}</td>`).join('')}<td class="num">${x.score == null ? '<span class="vp-mu">New</span>' : `${n0(x.score)}<small>of 100</small>`}</td>
        <td class="vq-ac">${acts(`<button type="button" class="btn xs" data-act="modal" data-n="vpNudgeSes" data-ses="${esc(x.s.id)}" data-text="${esc(`Hi ${first(x.s.name)}, you are at ${pc(pf0(x))} of pace. What do you need to close the gap this week?`)}">${ic('send')}Nudge</button>`, `<button type="button" class="btn xs" data-act="modal" data-n="vqSeCall" data-se="${esc(x.s.id)}">${ic('phone')}Call</button>`)}</td></tr>`; };
    const dd = P.ddF;
    const tools = `<label class="tsearch"><span>${ic('search')}</span><span class="sr">Search</span><input id="vq-etq" data-in="vqEtQ" value="${esc(F.q || '')}" placeholder="Search CM, SE or dark store"></label>
      ${dd('vq-et-co', 'Cohort', [['', 'All'], ['Yellow', 'Yellow'], ['Orange', 'Orange'], ['Blue', 'Blue'], ['Green', 'Green']], F.co || '', 'vqEtCo', { on: !!F.co })}${dd('vq-et-pc', `Pace${pk !== 'gmv' ? ' · ' + T.find((t) => t[0] === pk)[1] : ''}`, [['', 'All'], ['ahead', 'Ahead'], ['on', 'On pace'], ['behind', 'Behind']], F.pc || '', 'vqEtPc', { on: !!F.pc })}
      ${F.co || F.pc || F.q ? '<button type="button" class="btn xs" data-act="vqEtClr">Clear</button>' : ''}`;
    const nSe = sum(rows, (r) => r.ses.length);
    const head = `<tr><th>CM · SE</th><th>Pace</th>${T.map(([, l]) => `<th class="num">${esc(l)}</th>`).join('')}<th class="num">Health</th><th></th></tr>`;
    const tbl = `<section class="vp-ps vp-ttl vs-tc vq-et vq-strk" id="vq-cms"><div class="tbar"><span class="tt"><h3 class="vp-tth">All CMs</h3></span><span class="sp"></span><button type="button" class="btn xs" data-act="vqEtAll">${rows.every((r) => F.open[r.c.c.id]) ? 'Collapse all' : 'Expand all'}</button></div><div class="tbar vq-etb">${tools}</div>
      <div class="ds-tframe vq-etf"><table class="c5-t vq-ett"><thead>${head}</thead><tbody>${rows.map(cmRow).join('') || '<tr><td colspan="9"><span class="vp-mu">No CM or SE matches these filters.</span></td></tr>'}</tbody></table></div><p class="vp-mu vp-mdn">${n0(rows.length)} ${rows.length === 1 ? 'CM' : 'CMs'} · ${n0(nSe)} ${nSe === 1 ? 'SE' : 'SEs'}${pcB ? ` ${pcB[0] === 'on' ? 'on pace' : pcB[1].toLowerCase()} on ${T.find((t) => t[0] === pk)[1].replace(/^New|^Unique/, (w) => w.toLowerCase())}` : ''}. Pace is against the target expected by today.</p></section>`;
    return `${tbl}<div id="vq-ses">${P.vpSes.allSes(X, R)}</div>`;
  }
  P.A.vqEtTog = (d) => { const F = ET(); F.open[d.id] = !F.open[d.id]; };
  P.A.vqEtAll = () => { const F = ET(); const ids = P.vpNat().cl.map((c) => c.id); const all = ids.every((id) => F.open[id]); F.open = {}; if (!all) ids.forEach((id) => { F.open[id] = 1; }); };
  P.A.vqEtClr = () => { const F = ET(); S.et = { open: F.open }; };
  P.I.vqEtQ = (v) => { ET().q = v; };
  P.C.vqEtCl = (v) => { const F = ET(); F.cl = v; F.city = ''; F.store = ''; }; P.C.vqEtCi = (v) => { const F = ET(); F.city = v; F.store = ''; }; P.C.vqEtSt = (v) => { ET().store = v; };
  P.C.vqEtCo = (v) => { ET().co = v; }; P.C.vqEtPc = (v) => { ET().pc = v; };
  P.modals.vqSeCall = (m) => { const x = P.vpSes.model().find((y) => y.s.id === m.se); if (!x) return { title: 'Call', body: '' }; const ph = (x.real && x.real.phone) || `+91 9${String(hs(x.s.id + 'ph')).padStart(9, '0').slice(0, 4)} ${String(hs(x.s.id + 'p2')).padStart(5, '0').slice(0, 5)}`;
    return { title: 'Call ' + esc(x.s.name), sub: `${esc(ph)} · ${esc(x.s.store)}`, body: `<div class="row gap12" style="padding:6px 0">${P.av(x.s.name, (x.real && x.real.photo) || null, 'lg')}<div><b style="font-size:16px">${esc(ph)}</b><div class="muted small">Calls are placed from your phone. ${esc(first(x.c.cm))}, their CM, sees the call in the SE’s history.</div></div></div>
      <div class="fld"><span class="lb">Outcome</span><div class="radio-cards">${['Reached · agreed next steps', 'Reached · follow-up needed', 'No answer', 'Will call back'].map((o, i) => `<label><input type="radio" name="out" value="${o}" ${i ? '' : 'checked'}><span>${o}</span></label>`).join('')}</div></div>`,
      foot: `<a class="btn" href="tel:${ph.replace(/\s/g, '')}">${ic('phone')}Dial</a><span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="vqSeCallLog">Log call</button>` }; };
  P.A.vqSeCallLog = () => { P.S.modal = null; P.toast('Call logged', { icon: 'check' }); };

  /* ================= the route ================= */
  // 7 Dec user: "WHERE DID ALL CMS AND ALL SES PAGE GO" - the tabs are back; the CM list lives on its own tab (it left the Overview)
  const tTabs = (on) => P.tabs([{ id: 'overview', l: 'Overview' }, { id: 'team', l: 'Entire team' }], on, (id) => '#/vpteam' + (id === 'overview' ? '' : '?tab=' + id)); /* 9 Dec user (approved): two tabs */
  P.after && P.after.push(() => { const to = P._vqTo; if (!to || !/^#\/vpteam/.test(location.hash || '')) return; if (P._vqDone === location.hash) return; P._vqDone = location.hash; P._vqTo = ''; setTimeout(() => { const el = document.getElementById(to); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 120); });
  const rt = P.routes.vpteam; rt.noPeriod = true; rt.actions = (R) => (((R && R.q) || {}).tab === 'ses' ? '' : teamScope()); /* 7 Dec user: team size as a context line, not KPI tiles */ // the old SEs-tab "Compare to" switch (mod-vp18.js) compares nothing on this page
  rt.render = function (R) {
    const q = (R && R.q) || {}; const N = P.vpNat();
    if (q.tab === 'field') { setTimeout(() => P.go('#/vpbeat?tab=field'), 0); return ''; } // 7 Dec user: Field activity lives in Beat plans now
    if (q.sestore) { const m0 = P.vpSes.model().find((x) => x.s.store === q.sestore); (P.S.vpses = P.S.vpses || {}).all = { store: q.sestore, cl: m0 ? m0.s.cl : '', fromTer: 1 }; setTimeout(() => P.go('#/vpteam?tab=ses'), 0); }
    const X = scopeSes(); const CX = scopeCms(N);
    if (q.tab === 'ses' || q.st) { // the full SE list, opened from "All SEs" / "View all" (no tabs any more)
      if (!q.cat && P.S.vpses && P.S.vpses.all && P.S.vpses.all.ids) P.S.vpses.all = {};
      if (q.cat) { /* 8 Dec UX review: far and out open exactly the SEs the tile counts, with a chip naming the filter */
        const CAT = { far: ['SEs far behind: under half of their expected sales by today', (x) => x.band !== 'new' && sePace(x) < 0.5], out: ['SEs not checked in for 2+ days', (x) => x.outDays >= 2] }[q.cat];
        (P.S.vpses = P.S.vpses || {}).all = CAT ? { ids: X.filter(CAT[1]).map((x) => x.s.id), catL: CAT[0].replace(/^SEs/, X.filter(CAT[1]).length + ' SEs') } : Object.assign({}, (P.S.vpses || {}).all, { st: '', hb: q.cat === 'risk' ? 'risk' : '' }); }
      P._vqTo = 'vq-ses'; // 8 Dec user: All SEs is the last section of the one Team page
    }
    if (q.tab === 'cms') P._vqTo = 'vq-cms'; // 8 Dec user: All CMs is the CM performance section of the one Team page
    const w = CX.length ? P.vp18.worstOf(CX) : null;
    const ai = w ? strip(`<b>${esc(w.c.cm)}</b> (${esc(w.c.name)}) needs you most, mostly because ${esc(P.vp18.whyOf(w))}.`, nudgeCm(w.c.id, `${w.h.risk} of your SEs are at risk and ${w.unf} flagged SEs have not been followed up. What is your plan this week?`, `Nudge ${first(w.c.cm)}`) + `<a class="btn sm" href="#/vpcm/${esc(w.c.id)}">Open ${esc(first(w.c.cm))}</a>`) : '';
    const per0 = `<div class="vq-perr"><div class="vs-gctl">${seg('per', per(), [['today', 'Today'], ['week', 'Week'], ['month', 'Month']])}</div></div>`;
    // 8 Dec user: one page, no tabs. Needs your attention straight under the KPIs, then how the CMs do on their targets and their working day,
    // then SE pace (Pace changes by CM lands before it), clusters by pace status, health and absence, and every SE at the end.
    const cmS = scorecard(N, CX, X).replace(/<h3 class="vp-tth">(CM scorecard|All CMs)<\/h3>/, '<h3 class="vp-tth">CM performance</h3>');
    const tab = q.tab === 'team' || q.tab === 'ses' || q.tab === 'cms' || q.st || q.pk ? 'team' : 'overview';
    if (tab === 'team') return `<div class="vp vp18 vx vt vq vq2">${tTabs('team')}${teamTab(N, CX, X, R)}</div>`;
    void paceGrid; void clPace; void cmDay; P._vqTo = ''; /* 9 Dec user (approved): SEs on pace by target is one row per target; Clusters by pace status is gone; Team health takes the full row */
    return `<div class="vp vp18 vx vt vq vq2">${tTabs('overview')}${per0}${kpiRow(N, X, CX)}${attention(X)}${ai}<div id="vq-cmp">${cmS}</div>${cmDay2(N, CX, X)}${onPaceCard(N, X)}${healthWide(X)}${absence(X)}</div>`;
  };

  /* ================= Field activity, now a tab of Beat plans: a zoomable map of every SE now (Leaflet, no tiles), or the table ================= */
  const LIVE = [['visit', 'On a visit', '#2f9e6e'], ['moving', 'Moving', '#2f5fc4'], ['idle', 'Idle 2 h+', '#e0a21a'], ['break', 'On break', '#8fb0ec'], ['notin', 'Not checked in', '#d2564b'], ['leave', 'On leave', '#9aa5b8']];
  const liveOf = (s) => (s.duty === 'leave' ? 'leave' : s.duty === 'notin' ? 'notin' : s.duty === 'brk' || s.duty === 'break' ? 'break' : s.idle ? 'idle' : hs(s.id + 'mv') % 3 ? 'visit' : 'moving'); // same rule as mod-vp18.js
  const LC = Object.fromEntries(LIVE.map(([k, , c]) => [k, c])); const LLb = Object.fromEntries(LIVE.map(([k, l]) => [k, l]));
  let CLC = null; const clCentre = (id) => { if (!CLC) { CLC = {}; const Gx = window.PGEO && window.PGEO.india; const st2 = (P.vpGeo || {}).st2cl || {}; if (Gx) Gx.states.forEach((st) => { const cl = st2[st.n]; if (!cl) return; const ring = st.p.slice().sort((a, b) => b.length - a.length)[0] || []; const o = (CLC[cl] = CLC[cl] || { x: 0, y: 0, n: 0 }); ring.forEach((p) => { o.x += p[0]; o.y += p[1]; o.n++; }); }); }
    const o = CLC[id]; return o && o.n ? [o.y / o.n, o.x / o.n] : [22.5, 79]; };
  const posOf = (s) => { const LLc = P.vpLL || {}; const b = LLc[s.city] || clCentre(s.cl); const j = (k, r) => ((hs(k) % 1000) / 1000 - 0.5) * r; return [b[0] + j(s.store + 'a', 0.16) + j(s.id + 'a', 0.05), b[1] + j(s.store + 'b', 0.2) + j(s.id + 'b', 0.06)]; };
  const FM = { map: null, host: null, base: null, dots: null, sig: '', sel: '' };
  const PADR = 360; // room for the cluster panel on the right
  const ensureFM = () => { if (FM.map || !window.L) return; const Lf = window.L;
    FM.host = document.createElement('div'); FM.host.className = 'vq-fm';
    FM.host.innerHTML = `<div class="vq-fmap"></div><div class="vq-fz"><button type="button" class="btn sm icon" data-fm="in" aria-label="Zoom in">+</button><button type="button" class="btn sm icon" data-fm="out" aria-label="Zoom out">−</button><button type="button" class="btn sm icon" data-fm="fit" aria-label="Fit to view">⤢</button></div><aside class="vq-fp" aria-label="Clusters"></aside><div class="vq-fk">${LIVE.map(([, l, c]) => `<span><i style="background:${c}"></i>${esc(l)}</span>`).join('')}</div>`;
    FM.map = Lf.map(FM.host.querySelector('.vq-fmap'), { zoomControl: false, attributionControl: false, minZoom: 4, maxZoom: 13, zoomSnap: 0.25, wheelPxPerZoomLevel: 90 }); FM.map.setView([22.5, 80], 5);
    const Gx = window.PGEO && window.PGEO.india; const st2 = (P.vpGeo || {}).st2cl || {};
    FM.base = Lf.layerGroup().addTo(FM.map); if (Gx) Gx.states.forEach((st) => { const on = !!st2[st.n]; Lf.polygon(st.p.map((r) => r.map(([x, y]) => [y, x])), { color: '#9fb0cc', weight: 1, fillColor: on ? '#c9d8f4' : '#e6eaf1', fillOpacity: 1, interactive: false }).addTo(FM.base); });
    FM.dots = Lf.layerGroup().addTo(FM.map);
    Lf.DomEvent.disableScrollPropagation(FM.host.querySelector('.vq-fp')); Lf.DomEvent.disableClickPropagation(FM.host.querySelector('.vq-fp'));
    FM.host.addEventListener('click', (e) => { const b = e.target.closest('[data-fm]'); if (!b) return; e.preventDefault(); e.stopPropagation(); const v = b.dataset.fm;
      if (v === 'in') FM.map.zoomIn(); else if (v === 'out') FM.map.zoomOut(); else if (v === 'fit') fitFM(); else if (v === 'cl') { FM.sel = b.dataset.v; drawFM(true); } else if (v === 'all') { FM.sel = ''; drawFM(true); } else if (v === 'city') { const pts = fmSes().filter((s) => s.city === b.dataset.v).map(posOf); if (pts.length) FM.map.fitBounds(pts, { paddingTopLeft: [60, 60], paddingBottomRight: [PADR + 40, 60], maxZoom: 11 }); } });
  };
  const fmSes = () => { const N = P.vpNat(); return N.ses.filter((s) => !FM.sel || s.cl === FM.sel); };
  const fitFM = () => { const pts = fmSes().map(posOf); if (pts.length) FM.map.fitBounds(pts, { paddingTopLeft: [56, 40], paddingBottomRight: [PADR + 24, 56], maxZoom: FM.sel ? 10 : 7 }); };
  const drawFM = (fit) => { const Lf = window.L; const N = P.vpNat(); const ses = fmSes(); FM.dots.clearLayers();
    ses.forEach((s) => { const st = liveOf(s); const m = Lf.circleMarker(posOf(s), { radius: 6, color: '#fff', weight: 1.5, fillColor: LC[st], fillOpacity: 1 }); m.bindTooltip(`<b>${esc(s.name)}</b><br>${esc(s.store)} · ${esc(s.city)}<br>${esc(LLb[st])}`, { direction: 'top', offset: [0, -4], className: 'vq-tt' }); m.on('click', () => P.go('#/vpse/' + encodeURIComponent(s.id))); m.addTo(FM.dots); });
    const c0 = FM.sel ? N.cl.find((c) => c.id === FM.sel) : null;
    const groups = {}; ses.forEach((s) => { const k = c0 ? s.city : s.cl; const o = (groups[k] = groups[k] || { k, name: c0 ? s.city : (N.cl.find((c) => c.id === s.cl) || {}).name, sub: c0 ? '' : (N.cl.find((c) => c.id === s.cl) || {}).cm, n: 0, w: 0, idle: 0, out: 0 }); o.n++; const st = liveOf(s); if (st === 'visit' || st === 'moving') o.w++; if (st === 'idle') o.idle++; if (st === 'notin') o.out++; });
    const gs = Object.values(groups).sort((a, b) => (b.idle + b.out) / b.n - (a.idle + a.out) / a.n);
    FM.host.querySelector('.vq-fp').innerHTML = `${c0 ? `<button type="button" class="vq-fbk" data-fm="all">${ic('left')}All clusters</button><h4>${esc(c0.name)}</h4>` : '<h4>All clusters</h4>'}
      <div class="vq-fcs">${gs.map((o) => `<button type="button" class="vq-fcd" data-fm="${c0 ? 'city' : 'cl'}" data-v="${esc(o.k)}"><span class="vq-fct"><b>${esc(o.name)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</span><span class="vq-fcn"><b class="num">${n0(o.w)}</b><small>/ ${n0(o.n)} SEs</small></span><span class="vq-fcx">${o.idle ? `<span><i style="background:${LC.idle}"></i>${n0(o.idle)} idle</span>` : ''}${o.out ? `<span><i style="background:${LC.notin}"></i>${n0(o.out)} not checked in</span>` : ''}${!o.idle && !o.out ? '<span>Everyone on the field</span>' : ''}</span></button>`).join('')}</div>`;
    if (fit) fitFM(); };
  P.after.push(() => { const slot = document.getElementById('vq-fmap-slot'); if (!slot || !window.L) return; ensureFM(); if (!FM.map) return; if (FM.host.parentNode !== slot) { slot.appendChild(FM.host); FM.sig = ''; } FM.map.invalidateSize();
    const sig = 'x|' + FM.sel; if (sig !== FM.sig) { FM.sig = sig; drawFM(true); setTimeout(() => { FM.map.invalidateSize(); fitFM(); }, 80); } });
  const br = P.routes.vpbeat;
  if (br) {
    const bOrig = br.render; const aOrig = br.actions;
    const btab = (R) => (((R && R.q) || {}).tab === 'field' ? 'field' : 'plans');
    br.actions = (R) => (btab(R) === 'field' ? '<span class="vp-scope">Live now</span>' : aOrig ? aOrig(R) : '');
    br.render = function (R) {
      const tab = btab(R); const tabs = P.tabs([{ id: 'plans', l: 'Beat plans' }, { id: 'field', l: 'Field activity' }], tab, (id) => '#/vpbeat' + (id === 'plans' ? '' : '?tab=field'));
      if (tab === 'plans') return String(bOrig(R)).replace('<div class="vp">', `<div class="vp">${tabs}`);
      const N = P.vpNat(); const V = P.S.vp18 || {}; const fv = V.fv === 'table' ? 'table' : 'live';
      const sw = `<div class="pseg" role="tablist">${[['live', 'Live'], ['table', 'Table']].map(([v, l]) => `<button type="button" role="tab" aria-selected="${fv === v}" class="${fv === v ? 'on' : ''}" data-act="vp18" data-k="fv" data-v="${v}">${l}</button>`).join('')}</div>`;
      let body;
      if (fv === 'table') body = `<div class="vq-fsw">${sw}</div>${P.vp18.fieldTab(N)}`;
      else { const X = P.vpSes.model(); const CX = P.vp18.model(N); const idleTop = CX.slice().sort((a, b) => b.c.list.filter((s) => s.idle).length / b.size - a.c.list.filter((s) => s.idle).length / a.size)[0]; const work = X.filter(working).length;
        body = card('SE locations', 'Every SE right now, by what they are doing', `<div id="vq-fmap-slot" class="vq-slot"></div>${aiL(`<b>${n0(work)}</b> SEs are working now; <b>${esc(idleTop ? idleTop.c.name : '')}</b> has the most idle SEs, mostly because their afternoon beats have no visits planned.`)}`, sw, 'vq-fld'); }
      return `<div class="vp vq">${tabs}${body}</div>`;
    };
  }

  P.css && P.css(`
  .vq-nl{display:flex;flex-direction:column;gap:12px;max-height:452px;overflow-y:auto;margin-top:16px;padding-right:2px}
  .vq-ni{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px 16px;padding:14px 16px;border:1px solid #e8ebf1;border-radius:8px;background:#fff;cursor:pointer}.vq-ni:hover{background:#fbfcfe}
  .vq-nim{display:flex;flex-direction:column;gap:4px;min-width:0}.vq-nit{display:flex;align-items:center;gap:8px;color:#14224a}.vq-nit b{font:600 14px Inter,sans-serif}.vq-nit .num{font:600 14px Geist,Inter,sans-serif;color:#c0322a}.vq-nit svg{width:14px;height:14px;color:#9aa3b8}
  .vq-niw{font-size:12.5px;color:#6d7794}.vq-nif{display:flex;align-items:center;gap:8px;margin-top:4px;font-size:12.5px}
  .vq-faces{display:inline-flex}.vq-faces img.av[class],.vq-faces .av{box-shadow:none!important}.vq-faces .av{width:24px!important;height:24px!important;border:2px solid #fff!important;box-shadow:none!important;outline:0!important;margin-left:-6px}.vq-faces .av:first-child{margin-left:0}
  .vq-ni .btn svg{width:14px;height:14px}.vq-va{font:600 13px Inter,sans-serif;color:#163a7f}
  .vq-cnt{display:inline-flex;flex-direction:column;align-items:flex-end;line-height:1.25}.vq-cnt b{font:600 14px Geist,Inter,sans-serif;color:#14224a}.vq-cnt small{font-size:12px;color:#6d7794}.vq-cnt.neg b{color:#c0322a}
  @media (max-width:640px){.vq-ni{grid-template-columns:1fr}.vq-ni > .btn{justify-self:start}}
  .vq > .vp-pulse{margin-top:4px}.vq > .vp-ais{margin:16px 0}.vq > nav.tabs{margin-top:8px}
  .vq .vs-row{align-items:stretch}.vq-fill{height:100%;display:flex;flex-direction:column}.vq-fill > .vq-rl,.vq-fill > .vq-lbl,.vq-fill > .vq-hs,.vq-fill > .list,.vq-fill > .vq-tg4{flex:1}.vq-fill > .vq-ai{margin-top:auto}
  .vq-rl.vq-even{justify-content:space-between}
  .vq-ai{display:flex;align-items:flex-start;gap:8px;margin:16px 0 0;padding:10px 12px;border-radius:8px;border:1px solid transparent;background:var(--ai-fill,linear-gradient(110deg,#f3edff,#fdf1e6)) padding-box,var(--ai-border,linear-gradient(110deg,#d9cdf7,#f3dfb0)) border-box;font:400 13px/1.45 Inter,sans-serif;color:#44506c}.vq-ai svg{flex:none;width:14px;height:14px;color:#6d4fe0;margin-top:2px}.vq-ai b{font-weight:600;color:#14224a}
  .vq-kt{display:inline-flex;align-items:center;gap:6px;font:500 12px Inter,sans-serif;color:#6b7385;white-space:nowrap}.vq-kt i{width:16px;height:0;border-top:2px dashed #8a96b3}
  body .app .main #tbl-vq-cms table.t td:first-child{min-width:230px}.vq-fill > .vs-ch{flex:1;display:flex;flex-direction:column;justify-content:center}
  .vq-chev{display:inline-flex;color:#9aa3b5}.vq-chev svg{width:16px;height:16px}
  /* attention cards: no header, every row a link */
  .vq-att{display:flex;flex-direction:column;padding-top:8px!important;padding-bottom:8px!important}
  .vq-cat{display:grid;grid-template-columns:48px minmax(0,1fr) 16px;align-items:center;gap:16px;padding:14px 0;border-bottom:1px solid rgba(20,34,74,.08);text-decoration:none;color:inherit}.vq-cat:last-child{border-bottom:0}
  .vq-cat > b.num{font:600 24px/1 Geist,Inter,sans-serif;color:#b42318;text-align:left}.vq-cat > b.num.z{color:#17713f}
  .vq-catt{display:flex;flex-direction:column;gap:3px;min-width:0}.vq-catt b{font:500 14px Inter,sans-serif;color:#14224a}.vq-catt small{font:400 12.5px Inter,sans-serif;color:#5b6478;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .vq-cat:hover .vq-catt b{color:#2f5fc4}.vq-cat:hover .vq-chev{color:#2f5fc4}
  .vq-rl{display:flex;flex-direction:column}
  .vq-rr{display:grid;grid-template-columns:minmax(210px,1.4fr) minmax(70px,1fr) 46px 118px;align-items:center;gap:14px;padding:9px 0;border-bottom:1px solid #eef0f4;text-decoration:none;color:inherit}.vq-rr:last-child{border-bottom:0}a.vq-rr:hover .vp18-n b{color:#2f5fc4}
  .vq-rr > b.num{text-align:right;font:600 13.5px Geist,Inter,sans-serif;color:#14224a}.vq-rr > .badge{justify-self:start}
  .vq-who{display:flex;align-items:center;gap:10px;min-width:0;overflow:hidden}.vq-who > :first-child{flex:none}.vq .vp18-n{display:flex;flex-direction:column;gap:2px;min-width:0}.vq .vp18-n b{font:500 13.5px Inter,sans-serif;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vq .vp18-n small{font:400 12.5px Inter,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .vq-bar{position:relative;height:8px;border-radius:4px;background:#eef1f6}.vq-bar > i{display:block;height:100%;border-radius:4px;background:${G}}.vq-bar > u{position:absolute;top:-4px;bottom:-4px;width:2px;background:#8a96b3;border-radius:1px}
  .vq-pr{display:grid;grid-template-columns:128px 150px minmax(60px,1fr) 40px 40px;align-items:center;gap:14px;padding:10px 0;border-bottom:1px solid #eef0f4;text-decoration:none;color:inherit}.vq-pr:last-child{border-bottom:0}.vq-pr > small{font:400 12.5px Inter,sans-serif;white-space:nowrap}.vq-pr > small:last-child{text-align:right}.vq-pr > b.num{text-align:right;font:600 14px Geist,Inter,sans-serif;color:#14224a}
  .vq-hs{display:flex;flex-direction:column;align-items:center;gap:24px} /* 7 Dec user: the donut always in the middle, the cards below */ .vq-hs > .vq-bands{width:100%}
  .vq-ring{position:relative;border:0;background:none;padding:0;cursor:pointer;border-radius:50%;width:208px;height:208px}.vq-ring:focus-visible{outline:2px solid #2f5fc4;outline-offset:4px}.vq-rc{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}.vq-rc b{font:600 48px/1 Geist,Inter,sans-serif;color:#14224a}.vq-rc small{font:500 13px Inter,sans-serif;color:#6b7385}
  .vq-bands{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}@media (max-width:1400px){.vq-bands{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .vq-bt{display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:12px 14px;border:1px solid #e4e7ec;border-radius:8px;background:#fff;text-align:left;cursor:pointer;font:inherit}.vq-bt:hover{border-color:#a9c0ee;background:#f7faff}
  .vq-btl{display:inline-flex;align-items:center;gap:6px;font:500 13px Inter,sans-serif;color:#44506c}.vq-btl i{width:8px;height:8px;border-radius:50%}.vq-bt > b.num{font:600 22px/1.1 Geist,Inter,sans-serif;color:#14224a}.vq-bt > small{font:400 12px Inter,sans-serif;color:#8a93a8}
  
  .vq-ab{display:grid;grid-template-columns:minmax(0,1fr) 44px 170px 16px;align-items:center;gap:14px;padding:10px 0;border-bottom:1px solid #eef0f4;text-decoration:none;color:inherit}.vq-ab:last-child{border-bottom:0}.vq-ab > b.num{text-align:right;font:600 16px Geist,Inter,sans-serif;color:#14224a}.vq-ab > small{font:400 12.5px Inter,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vq-ab:hover .vp18-n b{color:#2f5fc4}
  .vq-lbl{display:flex;flex-direction:column}.vq .vq-lb{grid-template-columns:28px minmax(0,2.2fr) minmax(60px,1fr) 52px!important;text-decoration:none}.vq .vq-lb:last-child{border-bottom:0}.vq .vq-lb .vs-lbb i{background:${G}!important}
  .vq-th{display:grid;grid-template-columns:minmax(0,1fr) 36px 96px 86px 16px;align-items:center;gap:14px;width:100%;padding:10px 0;border:0;border-bottom:1px solid #eef0f4;background:none;text-align:left;cursor:pointer;font:inherit}.vq-th:last-child{border-bottom:0}.vq-th > b.num{text-align:right;font:600 16px Geist,Inter,sans-serif;color:#14224a}.vq-th > small{font:400 12.5px Inter,sans-serif;white-space:nowrap}.vq-th:hover .vp18-n b{color:#2f5fc4}
  .vq-tg4{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-content:space-between}.vq-tgt{display:flex;align-items:center;gap:14px;padding:12px;border:1px solid #eef0f4;border-radius:8px}
  .vq-coh .vx-coh{justify-self:start}.vq-tgt .vp18-n{flex:1;min-width:0;overflow:hidden}.vq .vq-tgt .vp18-n b,.vq .vq-tgt .vp18-n small{white-space:normal}
  .vq-coh{display:grid;grid-template-columns:110px minmax(0,1fr) 80px 56px;align-items:center;gap:14px;padding:11px 0;border-bottom:1px solid #eef0f4;font:400 13.5px Inter,sans-serif;color:#14224a}.vq-coh:last-child{border-bottom:0}.vq-coh > span:nth-child(2){display:flex;align-items:center;gap:10px}.vq-coh b.num,.vq-coh span.num{font:600 13.5px Geist,Inter,sans-serif}.vq-coh > span:nth-child(n+3){text-align:right}
  .vq-cohh{padding:0 0 8px;font:500 12px Inter,sans-serif!important;color:#5b6478!important}
  .vq-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 8px}.vq-chips button{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border:1px solid #e4e7ec;border-radius:8px;background:#fff;font:500 13px Inter,sans-serif;color:#344054;cursor:pointer}.vq-chips button .num{font:600 12.5px Geist,Inter,sans-serif;color:#6b7385}.vq-chips button.on{background:#eaf1ff;border-color:#a9c0ee;color:#163a7f}
  .vq-pm{display:flex;flex-direction:column}.vq-pmh,.vq-pmr{display:grid;grid-template-columns:minmax(170px,1.2fr) minmax(0,1fr) 44px minmax(170px,1fr);align-items:center;gap:12px}.vq-pmh{padding:8px 12px;border-radius:8px;background:#f7f8fb;font:500 12px Inter,sans-serif;color:#5b6478}.vq-pmr{padding:10px 12px;border-bottom:1px solid #eef0f4}.vq-pmr:last-child{border-bottom:0}.vq-pmr > b{font:500 13.5px Inter,sans-serif;color:#14224a}.vq-pmr > span:last-child{font:400 13px Inter,sans-serif;color:#44506c}.vq-pmr > span:last-child b{font:600 13px Geist,Inter,sans-serif;color:#14224a;margin-left:4px}
  .vq-pv{text-align:right;font:600 13.5px Geist,Inter,sans-serif}.vq-pv.healthy{color:#17713f}.vq-pv.watch{color:#a35a00}.vq-pv.risk{color:#b42318}
  .vq-tm{display:flex;flex-direction:column;gap:16px}.vq-tmh{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.vq-tms{display:inline-flex;align-items:baseline;gap:6px}.vq-tms b{font:600 40px/1 Geist,Inter,sans-serif;color:#14224a}.vq-tms small{font:500 13px Inter,sans-serif;color:#6b7385}
  .vq-tmb{display:flex;gap:16px;margin-left:auto;font:500 13px Inter,sans-serif;color:#44506c}.vq-tmb span{display:inline-flex;align-items:center;gap:6px}.vq-tmb i{width:8px;height:8px;border-radius:50%}.vq-tmb b{font:600 13.5px Geist,Inter,sans-serif;color:#14224a}
  .vq-tm2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}.vq-tm2 .vx-sh{margin:0 0 8px}.vq-tmt{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 8px}.vq-tmt .vx-sh{margin:0}
  .vq-tml{max-height:420px;overflow:auto;padding-right:4px}.vq-tmr{display:grid;grid-template-columns:minmax(0,1fr) 40px 72px;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid #eef0f4;font:400 13.5px Inter,sans-serif;color:#14224a}.vq-tmr:last-child{border-bottom:0}.vq-tmr > small{text-align:right;font:400 12.5px Inter,sans-serif}.vq-tmu{grid-template-columns:minmax(0,1fr) 40px 104px}
  @media (max-width:1000px){.vq-tm2{grid-template-columns:1fr}}
  /* Field activity (Beat plans tab) */
  .vq-fsw{display:flex;justify-content:flex-end;margin:0 0 12px}
  .vq-fld .vq-slot{position:relative}
  .vq-fm{position:relative;height:620px;border-radius:8px;overflow:hidden;border:1px solid #e4e7ec;background:#f4f7fb}.vq-fmap{position:absolute!important;inset:0;height:100%;background:#f4f7fb} /* Leaflet writes position:relative when the map is built off-page, which collapsed it to 0 px (the blank map) */
  .vq-fz{position:absolute;top:12px;left:12px;z-index:700;display:flex;flex-direction:column;gap:6px}.vq-fz .btn{width:32px;height:32px;padding:0;justify-content:center;background:#fff}
  .vq-fk{position:absolute;left:12px;bottom:12px;z-index:700;display:flex;flex-wrap:wrap;gap:6px 14px;max-width:calc(100% - ${PADR + 40}px);padding:8px 12px;border:1px solid #e4e7ec;border-radius:8px;background:#fff;font:500 12px Inter,sans-serif;color:#44506c}.vq-fk span{display:inline-flex;align-items:center;gap:6px}.vq-fk i{width:9px;height:9px;border-radius:50%}
  .vq-fp{position:absolute;top:12px;right:12px;bottom:12px;z-index:700;width:${PADR - 24}px;overflow:auto;padding:16px;border:1px solid #e4e7ec;border-radius:8px;background:#fff}
  .vq-fp h4{margin:0 0 12px;font:500 16px Inter,sans-serif;color:#14224a}
  .vq-fbk{display:inline-flex;align-items:center;gap:4px;margin:0 0 8px;padding:0;border:0;background:none;font:500 13px Inter,sans-serif;color:#2f5fc4;cursor:pointer}.vq-fbk svg{width:14px;height:14px}
  .vq-fcs{display:flex;flex-direction:column;gap:8px}
  .vq-fcd{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 12px;width:100%;padding:12px;border:1px solid #e4e7ec;border-radius:8px;background:#fff;text-align:left;cursor:pointer;font:inherit}.vq-fcd:hover{border-color:#a9c0ee;background:#f7faff}
  .vq-fct{display:flex;flex-direction:column;gap:2px;min-width:0}.vq-fct b{font:500 14px Inter,sans-serif;color:#14224a}.vq-fct small{font:400 12.5px Inter,sans-serif;color:#687083}
  .vq-fcn{display:flex;flex-direction:column;align-items:flex-end;gap:2px}.vq-fcn b{font:600 16px/1.1 Geist,Inter,sans-serif;color:#14224a}.vq-fcn small{font:400 12px Inter,sans-serif;color:#687083;white-space:nowrap}
  .vq-fcx{grid-column:1 / -1;display:flex;flex-wrap:wrap;gap:4px 12px;font:400 12.5px Inter,sans-serif;color:#44506c}.vq-fcx span{display:inline-flex;align-items:center;gap:6px}.vq-fcx i{width:8px;height:8px;border-radius:50%}
  .vq-tt{font:400 12.5px Inter,sans-serif}.vq-tt b{font-weight:600}
  @media (max-width:900px){.vq-fm{height:420px}.vq-fp{display:none}.vq-fk{max-width:calc(100% - 24px)}}
  
  .vq2 > .vq-tot{margin-top:16px}body .app .main .vq2 .vq-tot:not(#a):not(#b){display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr));padding:0!important;flex-direction:initial}.vq-tc{display:flex;flex-direction:column;gap:4px;padding:16px 20px;border-left:1px solid #eef0f4}.vq-tc:first-child{border-left:0}.vq-tc > span{font:500 12px Inter,sans-serif;color:#687083}.vq-tc > b{font:600 24px/1.1 Geist,Inter,sans-serif;color:#14224a}.vq-tc > small{font:400 12px Inter,sans-serif;color:#8a93a8}
  .vq2 > .vs-tc,.vq2 > .vs-row,.vq2 > .vs-c,.vq2 > .vp-ais,.vq2 > .vp-pulse{margin-top:16px}.vq-perr{display:none}
  .vq-actc{white-space:nowrap;text-align:right}.vq-hlb{border:0;background:none;padding:0;font:inherit;color:#163a7f;cursor:pointer;text-decoration:underline;text-decoration-color:#c9d6f2;text-underline-offset:3px}
  .vq-gw{flex:1}.vq-grid{width:100%;border-collapse:collapse}.vq-grid th{font:600 11.5px Inter,sans-serif;color:#687083;text-align:left;padding:8px 10px;border-bottom:1px solid #eef0f4;white-space:normal}.vq-grid th.num,.vq-grid td.num{text-align:center}
  .vq-grid td{padding:7px 10px;border-bottom:1px solid #eef0f4;font:500 13.5px Inter,sans-serif;color:#14224a}.vq-grid tr:last-child td{border-bottom:0}.vq-grid td small{display:block;font:400 12px Inter,sans-serif;color:#687083}.vq-grid tr.click{cursor:pointer}.vq-grid tr > td:last-child::after,.vq-grid tr > td:last-child::before{display:none!important;content:none!important}.vq-grid tr.click:hover b{color:#2f5fc4}.vq-grid tr.vq-gtot td{background:#f7f9fc}
  .vq-hc{display:inline-block;min-width:56px;padding:5px 8px;border-radius:6px;font:600 13px Geist,Inter,sans-serif}.vq-hc.g{background:#e1f3e7;color:#0b7a47}.vq-hc.n{background:#f1f3f7;color:#44506c}.vq-hc.o{background:#fdf1e3;color:#a35a00}.vq-hc.r{background:#fdecea;color:#c0322a}
  .vq-gk,.vq-sk{display:flex;flex-wrap:wrap;justify-content:center;gap:16px;margin-top:14px;font:500 12px Inter,sans-serif;color:#44506c}.vq-gk span::before{content:'';display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px}.vq-gk .g::before{background:#e1f3e7;border:1px solid #a3dcc0}.vq-gk .n::before{background:#f1f3f7;border:1px solid #d9dee7}.vq-gk .o::before{background:#fdf1e3;border:1px solid #efa266}.vq-gk .r::before{background:#fdecea;border:1px solid #e3827a}
  .vq-sk span::before{content:'';display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;background:var(--kc)}
  .vq-r64{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)}@media (max-width:1100px){.vq-r64{grid-template-columns:1fr}}.vq-sbs{display:flex;flex-direction:column;justify-content:space-evenly;flex:1;gap:24px}.vq-sb{grid-template-columns:120px minmax(0,1fr) 64px!important}.vq-sbb{height:16px!important}.vq-grid td b{white-space:nowrap}.vq-sb{display:grid;grid-template-columns:150px minmax(0,1fr) 74px;align-items:center;gap:14px}.vq-sbl{font:500 13.5px Inter,sans-serif;color:#14224a}.vq-sbb{display:flex;gap:2px;height:12px}.vq-sbb i{display:block;height:100%;border-radius:2px;cursor:default}.vq-sbv{text-align:right}.vq-sbv b{display:block;font:600 14px Geist,Inter,sans-serif;color:#14224a}.vq-sbv small{font:400 12px Inter,sans-serif;color:#8a93a8}
  .vq-ags{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px 32px}@media (max-width:1100px){.vq-ags{grid-template-columns:1fr}}.vq-agh{display:flex;align-items:baseline;gap:8px;padding:0 0 6px;border-bottom:1px solid #eef0f4}.vq-agh > b{font:600 14px Inter,sans-serif;color:#14224a}.vq-agh > .num{font:600 14px Geist,Inter,sans-serif;color:#c0322a}.vq-agh > small{flex:1}.vq-agm{font:500 12.5px Inter,sans-serif;color:#163a7f;text-decoration:none}.vq-ag .list .li:last-child{border-bottom:0}.vq-agl .li{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0}.vq-agn{font:500 14px Inter,sans-serif;color:#14224a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.vq-agf{padding-top:8px}
  body .app .main #tbl-vq-score table tr > :last-child:not(#a){width:44px;padding-left:4px!important;padding-right:12px!important}body .app .main #tbl-vq-score td:first-child .vp18-n small:not(#a){white-space:nowrap}
  .vq-stk{display:flex;flex-direction:column;gap:16px;min-width:0}.vq-stk > .vs-c{margin:0!important}.vq-stk .vq-sbs{justify-content:flex-start;gap:16px}.vq-cohc .vq-coh{grid-template-columns:minmax(0,1fr) minmax(0,1.2fr) 70px}.vq-scope{font:400 13px Inter,sans-serif;color:#687083;white-space:nowrap}
`);
})();

