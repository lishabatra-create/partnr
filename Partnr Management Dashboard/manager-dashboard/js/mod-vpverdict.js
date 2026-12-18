/* VP "Is it working?" verdicts (7 Dec 2026, user: the VP dashboard must show whether their plan, SEs and campaigns are
   working, with the reason and an action; not text heavy, no "Why" labels, responsive).
   One verdict per lever the VP pulls: Targets, AI beat plans, Campaigns, Focus days, Incentives, Cohorts, Nudges,
   CM interventions. Each verdict = status pill · one evidence number against a fair comparison · one short driver line ·
   one action. Two shapes (design-system.md §6.71): V1 tile (Command Centre "Impact by lever" AI card, auto-fill grid)
   and V2 strip (one AI strip at the top of the lever's own page, wraps instead of truncating).
   Everything is computed from the shared VP data (P.vpNat, P.vpData, P.vpCampAll, P.vpProgs, P.vpPast, nudge log),
   so the same number shows on the Command Centre and on the module page. */
(function () {
  'use strict';
  const P = window.P; if (!P || typeof document === 'undefined' || !P.vpNat || !P.vpData) return;
  const esc = P.esc; const ic = (n, s = 14) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px" `);
  const sum = (xs, f) => xs.reduce((a, x) => a + (f ? (+f(x) || 0) : x), 0);
  const pc = (v) => P.pct(v, 0); const first = (n) => String(n || '').split(' ')[0];
  const L = (v) => (P.inr ? P.inr(v) : '₹' + Math.round(v));
  const ST = { ok: ['Working', 'ok'], mid: ['Partly working', 'high'], bad: ['Not working', 'crit'], early: ['Too early', ''] };
  const nudgeBtn = (cls, text, label) => ({ l: label, attrs: `data-act="modal" data-n="vpNudgeCm" data-cls="${esc([].concat(cls).join(','))}" data-text="${esc(text)}"` });
  const goBtn = (href, label) => ({ l: label, attrs: `data-act="go" data-href="${esc(href)}"` });
  const toastBtn = (msg, label) => ({ l: label, attrs: `data-act="toast" data-msg="${esc(msg)}"` });

  /* ---------- the eight levers ---------- */
  function compute() {
    const N = P.vpNat(); const V = P.vpData({ all: true }); const rows = V.rows; const T = V.T;
    const cls = N.cl; const clN = (id) => (rows.find((r) => r.id === id) || {}).name || id; const cmOf = (id) => (rows.find((r) => r.id === id) || {}).cm || '';
    const ses = []; cls.forEach((c) => (c.list || []).forEach((s) => { if (s.month > 0) ses.push(Object.assign({ clId: c.id }, s)); }));
    const out = [];

    // 1. Targets: are they reachable and fairly split? Share of SEs on pace against clusters on pace and the projection
    {
      const bf = P.tgtBuf ? P.tgtBuf() : 1; const on = ses.filter((s) => s.pace >= 0.995).length; const sh = on / Math.max(1, ses.length);
      const clOn = rows.filter((r) => P.vpOnPace(r.pace)).length; const proj = T.projPct;
      const st = sh < 0.35 && proj >= 0.9 ? 'bad' : sh >= 0.5 ? 'ok' : 'mid';
      out.push({ k: 'targets', l: 'Targets', st, n: pc(sh), u: 'of SEs on pace', d: bf > 1.001 ? `SE targets add up to ${pc(bf)} of cluster targets` : `${clOn} of ${rows.length} clusters on pace`,
        tip: `${on} of ${ses.length} SEs are on pace for their own target, while ${clOn} of ${rows.length} clusters are on pace and India heads for ${pc(proj)} of target.`,
        page: '#/vptargets', a: goBtn('#/vptargets?to=vt-cov', 'Review SE split') });
    }

    // 2. AI beat plans: do SEs who follow the plan sell more than those who don't?
    {
      /* 8 Dec UX fix (user "all", B3): the same beat model and bands as Beat plans (P.vpfBeat): average sales from beats of SEs at 90%+ of the plan against SEs under 70%, over the Beat plans period */
      const B = P.vpfBeat ? P.vpfBeat() : null; const inSc = (r) => ses.some((s) => s.id === r.s.id);
      const RB = B ? B.R.filter((r) => r.x && inSc(r)) : []; const perL = B ? ({ today: 'today', yday: 'yesterday', week: 'this week', l7: 'in the last 7 days', month: 'this month', mtd: 'this month' }[B.per] || 'this month') : 'this month';
      const adh = (s) => { const r = RB.find((z) => z.s.id === s.id); return r ? r.x.adh : (s.vP ? s.vC / s.vP : null); }; const hi = ses.filter((s) => adh(s) != null && adh(s) >= 0.9); const lo = ses.filter((s) => adh(s) != null && adh(s) < 0.7);
      const gOf = (s) => { const r = RB.find((z) => z.s.id === s.id); return r ? r.gmv : s.pace; };
      const avg = (xs) => sum(xs, gOf) / Math.max(1, xs.length);
      if (hi.length < 5 || lo.length < 5) out.push({ k: 'beat', l: 'AI beat plans', st: 'early', n: `${hi.length}`, u: 'SEs follow 90% of the plan', d: 'Too few SEs to compare yet', page: '#/vpbeat', a: goBtn('#/vpbeat', 'Open beat plans') });
      else {
        const ratio = avg(hi) / Math.max(0.01, avg(lo)); const st = ratio >= 1.15 ? 'ok' : ratio >= 1.02 ? 'mid' : 'bad';
        const byCl = {}; lo.forEach((s) => { byCl[s.clId] = (byCl[s.clId] || 0) + 1; }); const top = Object.keys(byCl).sort((a, b) => byCl[b] - byCl[a]).slice(0, 2);
        out.push({ k: 'beat', l: 'AI beat plans', st, n: `${ratio.toFixed(1)}×`, u: 'sales from beats when SEs follow it', d: `${lo.length} SEs follow under 70% of it, ${perL}`,
          tip: `${perL[0].toUpperCase() + perL.slice(1)}, SEs who completed 90% or more of their planned visits sold ${ratio.toFixed(1)}× what SEs under 70% sold from beats. Most low followers: ${top.map(clN).join(', ')}.`,
          page: '#/vpbeat', a: nudgeBtn(top, `${lo.length} SEs are completing under 70% of their AI beat plan, and SEs who follow it sell ${ratio.toFixed(1)}× more. Please get them back on plan this week.`, `Nudge ${top.length > 1 ? '2 CMs' : first(cmOf(top[0]))}`) });
      }
    }

    // 3. Campaigns: sales on top of what targeted shops would have bought anyway (similar shops not targeted)
    {
      const OBJK = { 'Reactivate dormant customers': 'reactivate', 'First orders from never-ordered shops': 'first', 'First orders': 'first', 'Grow Partnr brand share': 'brand', 'Grow chain-kit sales': 'basket', 'Grow engine-oil GMV': 'basket', 'Bigger baskets': 'basket' };
      const BASE = { reactivate: 0.06, first: 0.04, brand: 0.07, basket: 0.12 }; // share of similar, untargeted shops that ordered anyway over the same days (sample)
      const CA = (P.vpCampAll ? P.vpCampAll() : []).filter((x) => x.inMonth && x.T.spent > 0 && x.T.el > 0);
      const aov = T.gmv / Math.max(1, sum(rows, (r) => r.orders)) * 1.35;
      const units = []; CA.forEach((x) => x.cls.forEach((id) => { const f = x.fun(id); const base = f.t * (BASE[OBJK[x.c.obj] || 'basket']) * x.T.el; const inc = f.o - base; units.push({ x, id, t: f.t, inc, g: f.inc != null ? f.inc : inc * aov, /* 8 Dec (B10): the campaign's own extra sales, as on Campaigns */ sp: x.T.spent / Math.max(1, x.cls.length) }); }));
      const incG = sum(units, (u) => u.g); const spent = sum(CA, (x) => x.T.spent); const roi = incG / Math.max(1, spent);
      const st = !CA.length ? 'early' : roi >= 2 ? 'ok' : roi >= 1 ? 'mid' : 'bad';
      const worst = units.filter((u) => u.t > 0).sort((a, b) => a.inc / a.t - b.inc / b.t)[0];
      const camps = CA.map((x) => ({ x, r: sum(units.filter((u) => u.x === x), (u) => u.g) / Math.max(1, x.T.spent) })).sort((a, b) => b.r - a.r);
      const short = (nm) => String(nm).split(' ').slice(0, 3).join(' ');
      const lw = camps[camps.length - 1]; /* 8 Dec UX re-review: weakest by return per ₹1, the measure the tile shows */ const d = !lw ? 'No live campaigns' : lw.r <= 0 ? `${short(lw.x.c.name)} adds nothing yet` : `Weakest: ${short(lw.x.c.name)}, ₹${lw.r.toFixed(1)} per ₹1`;
      out.push({ k: 'camp', l: 'Campaigns', st, n: CA.length ? `₹${roi.toFixed(1)}` : '—', u: 'extra sales per ₹1 spent', d,
        tip: `Live campaigns added ${L(incG)} of sales beyond what similar shops that were not targeted bought over the same days, on ${L(spent)} spent.${camps[0] ? ` Best: ${camps[0].x.c.name} (₹${camps[0].r.toFixed(1)} per ₹1).` : ''}`,
        page: '#/vpcampaigns', a: worst ? nudgeBtn([worst.id], worst.inc <= 0 ? `${worst.x.c.name} is not adding orders in ${clN(worst.id)} beyond what similar shops buy anyway. Please pause it there or change the offer.` : `${worst.x.c.name} adds the fewest extra orders per targeted shop in ${clN(worst.id)}. What will you change in the offer or the shop list?`, `Ask ${first(cmOf(worst.id))}`) : goBtn('#/vpcampaigns', 'Open campaigns') });
    }

    // 4. Focus days: focus stores' orders on the day against the same weekday over the previous 4 weeks (sample)
    {
      const FD = [['CEN', 0.17, 3], ['WST', 0.12, 4], ['NC1', 0.1, 3], ['STH2', 0.08, 2], ['NC2', 0.06, 2], ['STH1', 0.05, 3], ['EST', 0.01, 3]].filter(([id]) => rows.some((r) => r.id === id));
      const days = sum(FD, (f) => f[2]); const lift = sum(FD, (f) => f[1] * f[2]) / Math.max(1, days); const lo = FD.slice().sort((a, b) => a[1] - b[1])[0];
      const st = days < 3 ? 'early' : lift >= 0.08 ? 'ok' : lift >= 0.03 ? 'mid' : 'bad';
      out.push({ k: 'focus', l: 'Focus days', st, n: `+${Math.round(lift * 100)}%`, u: 'orders vs a normal day', d: lo ? `${clN(lo[0])} adds only ${Math.round(lo[1] * 100)}%` : '',
        tip: `${days} focus days this month. Focus stores' orders on the day against the same weekday over the previous 4 weeks.`,
        page: '#/vpcampaigns', a: lo ? nudgeBtn([lo[0]], `Focus days in ${clN(lo[0])} add only ${Math.round(lo[1] * 100)}% orders against a normal day, against ${Math.round(lift * 100)}% across India. Please pick stores with open demand for the next one.`, `Ask ${first(cmOf(lo[0]))}`) : goBtn('#/vpcampaigns', 'Open campaigns') });
    }

    // 5. Incentives: extra sales per ₹1 paid, live programs (earning SEs' growth against SEs not earning)
    {
      const progs = (P.vpProgs ? P.vpProgs() : []).filter((p) => p.status === 'Live' && p.mtd);
      const byG = ses.filter((s) => s.prev > 0).map((s) => ({ s, g: s.gmv / s.prev - 1 })).sort((a, b) => b.g - a.g);
      const gOf = (xs) => sum(xs, (x) => x.s.gmv) / Math.max(1, sum(xs, (x) => x.s.prev)) - 1;
      const res = progs.map((p, i) => { const n = Math.min(byG.length - 5, Math.round(byG.length * (p.earning ? p.earning[0] / p.earning[1] : 0.5))); const earn = byG.slice(0, n), rest = byG.slice(n);
        const lift = Math.max(0, gOf(earn) - gOf(rest)) * (i ? 0.18 : 0.42); /* share of the gap the payout itself explains: order slabs pull orders forward, brand milestones mostly reward who was already selling Partnr (sample) */
        return { p, r: lift * sum(earn, (x) => x.s.prev) / p.mtd }; });
      const paid = sum(progs, (p) => p.mtd); const roi = sum(res, (x) => x.r * x.p.mtd) / Math.max(1, paid); const lo = res.slice().sort((a, b) => a.r - b.r)[0];
      const st = !progs.length ? 'early' : roi >= 3 ? 'ok' : roi >= 1.5 ? 'mid' : 'bad';
      out.push({ k: 'incent', l: 'Incentives', st, n: progs.length ? `₹${roi.toFixed(1)}` : '—', u: 'extra sales per ₹1 paid', d: lo ? `${lo.p.name.replace(/ brand GMV/, '')} return ₹${lo.r.toFixed(1)}` : 'No live programs',
        tip: `${L(paid)} paid so far this month across ${progs.length} live programs. Extra sales = growth of SEs earning against SEs not earning, over the same days last month.`,
        page: '#/vpincentives?tab=programs', lo: lo ? { id: lo.p.id, name: lo.p.name, metric: lo.p.metric, r: lo.r } : null, a: lo && lo.r < 2 ? goBtn('#/vpincentives?tab=programs', `Review ${first(lo.p.name) === 'Partnr' ? 'Partnr slabs' : 'program'}`) : goBtn('#/vpincentives?tab=programs', 'Open programs') });
    }

    // 6. Cohorts: SEs moving up against SEs dropping, this month against the same days last month
    {
      const lp = (s) => s.prev / Math.max(1, s.tgt); const up = ses.filter((s) => s.pace >= 1 && lp(s) < 1); const dn = ses.filter((s) => s.pace < 1 && lp(s) >= 1);
      const byCl = {}; dn.forEach((s) => { byCl[s.clId] = (byCl[s.clId] || 0) + 1; }); const topDn = Object.keys(byCl).sort((a, b) => byCl[b] - byCl[a])[0];
      const net = up.length - dn.length; const st = up.length >= dn.length * 1.5 ? 'ok' : up.length >= dn.length ? 'mid' : 'bad';
      out.push({ k: 'cohort', l: 'Cohorts', st, n: net ? `${net > 0 ? '+' : '−'}${Math.abs(net)}` : '0', u: 'SEs moved up, net', d: dn.length ? `${dn.length} dropped, most in ${clN(topDn)}` : 'None dropped',
        tip: `${up.length} SEs are on pace now after being behind at the same point last month; ${dn.length} fell behind after being on pace.`,
        page: '#/vptargets?tab=cohorts', a: topDn ? nudgeBtn([topDn], `${byCl[topDn]} SEs in ${clN(topDn)} were on pace at this point last month and are behind now. What changed for them?`, `Ask ${first(cmOf(topDn))}`) : goBtn('#/vptargets?tab=cohorts', 'Open cohorts') });
    }

    // 7. Nudges: SEs who fixed the issue after a nudge, against SEs with the same issue and no nudge
    {
      let lg = (P.S.vpf && P.S.vpf.log && P.S.vpf.log.rows) || null;
      if (!lg && P.routes.vpnudges && !compute.busy) { compute.busy = 1; try { P.routes.vpnudges.render({ name: 'vpnudges', q: {}, hash: '#/vpnudges' }); } catch (e) { /* the log fills on first visit */ } compute.busy = 0; lg = (P.S.vpf && P.S.vpf.log && P.S.vpf.log.rows) || []; }
      const toSe = (lg || []).filter((r) => r.toK === 'se'); const fx = toSe.filter((r) => r.resp === 'fixed').length; const rate = fx / Math.max(1, toSe.length); const base = 0.21; /* self-fix rate of the same issues without a nudge (sample) */
      const ty = {}; toSe.forEach((r) => { const o = (ty[r.type] = ty[r.type] || { n: 0, f: 0 }); o.n++; if (r.resp === 'fixed') o.f++; });
      const lo = Object.keys(ty).filter((k) => ty[k].n >= 5).sort((a, b) => ty[a].f / ty[a].n - ty[b].f / ty[b].n)[0];
      const ratio = rate / base; const st = toSe.length < 20 ? 'early' : ratio >= 1.6 ? 'ok' : ratio >= 1.15 ? 'mid' : 'bad';
      out.push({ k: 'nudge', l: 'Nudges', st, n: `${ratio.toFixed(1)}×`, u: 'issues fixed vs no nudge', d: lo ? `“${lo}” fixes only ${pc(ty[lo].f / ty[lo].n)}` : '',
        tip: `${fx} of ${toSe.length} nudges to SEs this month ended with the issue fixed (${pc(rate)}); SEs with the same issues and no nudge fixed ${pc(base)}.`,
        page: '#/vpnudges', a: goBtn('#/vpnudges?tab=rules', 'Change nudge rules') });
    }

    // 8. CM interventions: did the metric the VP asked a CM to fix move?
    {
      const past = P.vpPast ? P.vpPast() : []; const better = (a) => (a.lower ? a.to < a.from : a.to > a.from); const ok = past.filter(better); const bad = past.filter((a) => !better(a));
      const live = ((P.S.vp && P.S.vp.acts) || []).length; const sh = ok.length / Math.max(1, past.length);
      const st = past.length < 2 ? 'early' : sh >= 0.75 ? 'ok' : sh >= 0.5 ? 'mid' : 'bad'; const b = bad[0];
      out.push({ k: 'interv', l: 'Interventions', st, n: `${ok.length} of ${past.length}`, u: 'moved the metric', d: b ? `${b.t.replace(/^(Fix|Cut|Recover|Improve)\s+(\w)/i, (m, v, c) => c.toUpperCase())} ${b.to < b.from ? 'got worse' : 'did not move'}${b.why ? ` because ${b.why}` : ''}` : live ? `${live} still tracking` : '',
        tip: `Each action records its metric when assigned and compares it at review, 7 days later.${live ? ` ${live} more are still tracking.` : ''}`,
        page: '#/vpactions?tab=interventions', a: b ? nudgeBtn([b.cl], `"${b.t}" has not moved ${b.ml.toLowerCase()} since ${b.when}. What will you change this week?`, `Follow up with ${first(cmOf(b.cl))}`) : goBtn('#/vpactions?tab=interventions', 'Open interventions') });
    }
    return out;
  }
  P.vpVerdicts = compute;

  /* ---------- V1 tile and V2 strip ---------- */
  const pill = (st) => `<span class="tmx-pri ${ST[st][1]} vd-p">${ST[st][0]}</span>`;
  const btn = (a) => (a ? `<button type="button" class="btn sm" ${a.attrs}>${esc(a.l)}</button>` : '');
  const tile = (v) => `<div class="vd-t" data-act="go" data-href="${esc(v.page)}" title="${esc(v.tip || '')}">
      <div class="vd-h"><span class="vd-l">${esc(v.l)}</span>${pill(v.st)}</div>
      <div class="vd-n"><b class="ds-num">${esc(v.n)}</b><span>${esc(v.u)}</span></div>
      <p class="vd-d">${esc(v.d)}</p>
      <div class="vd-a" data-stop="1">${btn(v.a)}</div></div>`;
  const strip = (v) => `<section class="vp-ais vd-s" data-vd="${v.k}"><span class="vp-aiic">${ic('sparkle', 15)}</span><div class="vp-aist vd-sx" title="${esc(v.tip || '')}"><b class="vd-sl">${esc(v.l)}</b>${pill(v.st)}<span class="vd-sn"><b class="ds-num">${esc(v.n)}</b> ${esc(v.u)}</span><span class="vd-sd">${esc(v.d)}</span></div><div class="vp-aisa">${btn(v.a)}</div></section>`;
  P.vdTile = tile; P.vdStrip = strip;
  /* 9 Dec user ("what is this impact by lever? why is it like this"): eight equal tiles with mixed units hid the answer. Now: the levers
     that are not working come first as rows (lever, status, what is happening, one action at the right end); the working ones
     collapse into one line of chips with their number, the reason on hover, a click opens the lever's page */
  const card = (vs) => { const RK = { bad: 0, mid: 1, early: 2, ok: 3 }; const need = vs.filter((v) => v.st === 'bad' || v.st === 'mid').sort((a, b) => RK[a.st] - RK[b.st]); const fine = vs.filter((v) => !(v.st === 'bad' || v.st === 'mid'));
    const row = (v) => `<div class="vd-r" role="button" tabindex="0" data-act="go" data-href="${esc(v.page)}"><span class="vd-rl"><b>${esc(v.l)}</b>${pill(v.st)}</span><span class="vd-rm"><span class="vd-rn"><b class="num">${esc(v.n)}</b> ${esc(v.u)}</span><span class="vd-rd">${esc(v.d)}</span></span><span class="vd-ra" data-stop="1">${btn(v.a)}</span></div>`;
    const chip = (v) => `<a class="vd-c" href="${esc(v.page)}" data-vh="${esc(`<b>${esc(v.l)} · ${ST[v.st][0].toLowerCase()}</b><span>${esc(v.n)} ${esc(v.u)}${v.d ? `. ${esc(v.d)}` : ''}</span>`)}"><i class="${v.st === 'ok' ? 'ok' : 'early'}"></i><span>${esc(v.l)}</span><b class="num">${esc(v.n)}</b></a>`;
    return `<section class="cc5 vp-ai ds-ai-card sp-card vd-card vd-card2"><div class="vp-aih"><span class="vp-aiic">${ic('sparkle', 15)}</span><h3>Impact by lever</h3></div>${need.length ? `<div class="vd-rs">${need.map(row).join('')}</div>` : ''}${fine.length ? `<div class="vd-cs"><span class="vd-csl">${need.length ? 'Working' : 'All levers working'}</span>${fine.map(chip).join('')}</div>` : ''}</section>`; };

  /* ---------- where they show ---------- */
  // page → levers (Targets & Incentives shows the lever of the open tab)
  const PAGES = {
    vpcampaigns: (q) => (!q.tab ? ['camp', 'focus'] : []),
    vpbeat: () => [], // 8 Dec user comment on Beat plans: no verdict strip here; the page's own AI line gives the insight (mod-vpfield.js)
    vptargets: () => [], // 8 Dec user: Targets & Allocation has no verdict strip; Achievement carries one AI insight (mod-vp3.js)
    vpincentives: () => [], // 8 Dec user: no verdict strip; the Programs tab has one AI insight (mod-vp3.js)
    vpnudges: () => [], // 8 Dec user: no verdict strip on Nudges either; the page's own AI line gives the insight (mod-vpfield.js)
    vpactions: (q) => (q.tab === 'interventions' ? ['interv'] : []),
  };
  function apply() {
    try {
      if (!P.role || P.role() !== 'vp' || !P.R) return; const R = P.R; const page = document.querySelector('#main .page'); if (!page || R.arg) return;
      if (R.name === 'vpcommand') {
        if (page.querySelector('.vd-card')) return; const vs = compute();
        const brief = [...page.querySelectorAll('section.vp-ai')].find((s) => /Executive briefing/.test((s.querySelector('h3') || {}).textContent || ''));
        const html = card(vs); if (brief) brief.outerHTML = html; else { const k = page.querySelector('.vp-pulse'); if (k) k.insertAdjacentHTML('afterend', html); }
        return;
      }
      if (R.name === 'vpvisits') { // 7 Dec: the same KPI row and AI line repeated on all four tabs; they stay on the first tab only
        const host0 = page.firstElementChild && page.firstElementChild.tagName === 'DIV' ? page.firstElementChild : page; const nav = [...host0.children].find((e) => e.matches && e.matches('nav.tabs'));
        const items = nav ? [...nav.querySelectorAll(':scope > a[role="tab"]')] : []; const onI = items.findIndex((e) => e.classList.contains('on') || e.classList.contains('active') || e.getAttribute('aria-selected') === 'true');
        if (onI > 0) [...host0.children].filter((e) => e.matches && e.matches('section.vp-pulse, section.vp-ais')).forEach((e) => e.remove());
        return;
      }
      const f = PAGES[R.name]; if (!f) return; const ks = f(R.q || {}); if (!ks.length || page.querySelector('.vd-s')) return;
      const vs = compute().filter((v) => ks.includes(v.k)); if (!vs.length) return;
      const host = page.firstElementChild && page.firstElementChild.tagName === 'DIV' ? page.firstElementChild : page;
      // the page's own one-line AI strip said who is behind; the verdict replaces it (proposal, 7 Dec)
      [...host.children].filter((e) => e.matches && e.matches('section.vp-ais:not(.vd-s)')).forEach((e) => e.remove());
      const html = vs.length > 1 ? `<div class="vd-sg">${vs.map(strip).join('')}</div>` : strip(vs[0]);
      const tabs = [...host.children].find((e) => e.matches && e.matches('nav, .tabs, .ptabs, .vp-tabs, [role="tablist"]'));
      if (tabs) tabs.insertAdjacentHTML('afterend', html); else host.insertAdjacentHTML('afterbegin', html);
    } catch (e) { console.error(e); }
  }
  P.after = P.after || []; P.after.push(apply);

  P.css && P.css(`
  .vd-card .vd-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(232px,1fr));gap:12px;margin-top:16px}
  .vd-t{display:flex;flex-direction:column;gap:6px;min-width:0;padding:16px;border:1px solid #e8ebf1;border-radius:8px;background:rgba(255,255,255,.72);cursor:pointer}
  .vd-t:hover{background:#fff}
  .vd-h{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}
  .vd-l{font:600 14px/1.3 Inter,sans-serif;color:#14224a;min-width:0;overflow-wrap:anywhere}
  .vd-p{flex:none;white-space:nowrap}
  .vd-n{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 8px;margin-top:4px}
  .vd-n b{font:600 26px/1.1 Geist,Inter,sans-serif;font-variant-numeric:tabular-nums;color:#14224a}
  .vd-n span{font-size:12.5px;color:#5b6478}
  .vd-d{margin:0;font-size:13px;line-height:1.45;color:#33405e;flex:1}
  .vd-a{margin-top:6px}
  .vd-sx{display:flex;align-items:center;flex-wrap:wrap;gap:6px 12px}
  .vd-sl{font-weight:600;color:#14224a}
  .vd-sn{white-space:nowrap}.vd-sn b{font:600 15px Geist,Inter,sans-serif;font-variant-numeric:tabular-nums;color:#14224a}
  .vd-sd{color:#5b6478}
  .vd-s{flex-wrap:wrap;row-gap:10px}
  .vd-sg{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr));gap:16px;margin:16px 0 0}
  .vd-sg > .vd-s{margin:0 !important}
  .page > div > .vd-s, .page > .vd-s{margin:16px 0 0}
  @media (max-width:640px){.vd-s .vp-aisa{width:100%}}
  `);
})();
