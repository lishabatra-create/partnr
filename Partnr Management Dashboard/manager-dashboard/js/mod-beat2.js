/* Beat Plans & Field · 18 Nov 2026 review (think.md §7). Changes are made in place on #/beat (user: "edit in place"),
   as a wrapper around the route's render so the shared mod-beat.js stays untouched. Phase 1:
     · four SE-based KPIs for Today, agreed with the user (§7.7): SEs on schedule · Priority visits done ·
       New customers won · Orders from beats. "x / total" with the total grey and smaller, one subtext each; every card opens its list.
     · tabs and CTAs in Title Case.
     · "Needs Your Intervention" → "Priority Visits Overdue" → "Needs your attention" (24 Nov user): one AI sentence as body text (no card in a card),
       the three SEs with the most priority visits overdue, two lines each, the action on the right, "View All". */
(function () {
  'use strict';
  const P = window.P, D = window.PD; if (!P || !D) return;
  const rc = P.routes && P.routes.beat; if (!rc || rc._b2) return; rc._b2 = 1;
  const esc = P.esc; const ic = (n, s = 14) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px" `);
  const LIVE = () => P.per().key === 'today';
  /* 19 Nov user: "Today only, drop periods". Beat Plans is a daily execution page: no period control, and every period lookup made
     while Beat Plans is open reads Today (past days live in View All Beat Plans; trends in Beat Plan Results). The global period
     other pages use is left untouched. */
  rc.noPeriod = true; rc.periodSeg = false;
  rc.title = () => '';
  rc.actions = (R) => (R && R.arg ? '' : `<button type="button" class="btn sm" data-act="bxCalOpen">${ic('calendar', 14)}Beat plan calendar</button>`); // 19 Nov user: the CTA sits top right on every Beat Plans tab // 19 Nov comment: no "Today’s field execution across 48 SEs" line under the page title
  if (!P._b2per) { P._b2per = 1;
    const onBeat = () => /^#\/beat(\?|\/|$)/.test((P.useHash ? location.hash : P.cur || location.hash) || ''); /* 24 Dec: on the live site the address does not follow a click, so read the page from P.cur; without this Beat Plans opened as month history after My Team was set to MTD */
    const asToday = (fn) => function () { if (onBeat() && P.S && P.S.f && P.S.f.period !== 'today') { const s0 = P.S.f.period; P.S.f.period = 'today'; try { return fn.apply(this, arguments); } finally { P.S.f.period = s0; } } return fn.apply(this, arguments); };
    P.per = asToday(P.per); // shared period helper
    if (P.render) P.render = asToday(P.render); // the whole page (route, pop-ups, drawers) renders as Today; mod-beat.js reads the period directly
  }
  const away = (s) => s.att.status === 'leave' || s.att.status === 'off';
  const vis = (s) => ((D.beats[s.id] || {}).visits || []);
  const withPlan = (s) => !away(s) && vis(s).length > 0;
  const prOD = (s) => vis(s).filter((v) => v.prio === 'High' && (v.status === 'missed' || (v.status === 'planned' && v.tMin + 30 < (D.nowMin || 0))));
  const intsToday = (s) => (D.interactions || []).filter((i) => i.day === 0 && i.se === s.id);
  const ordOf = (i) => (i.order ? (D.orderById ? D.orderById[i.order] : (D.orders || []).find((o) => o.id === i.order)) : null);
  const st = (s) => (P.bxXSt ? P.bxXSt(s) : ['', '', '']);
  const who = (s, sub) => `<a class="who t2-who" href="#/se/${s.id}">${P.av(s.name, s.photo, 'sm')}<span><b>${esc(s.name)}</b>${sub ? `<small>${sub}</small>` : ''}</span></a>`;
  const xy = (a, b) => `${P.num(a)}<small> / ${P.num(b)}</small>`;
  const first = (s) => s.name.split(' ')[0];

  function data() {
    const ses = P.ses(); const pl = ses.filter(withPlan);
    const ns = pl.filter((s) => st(s)[0] === 'Not started');
    const onS = pl.filter((s) => st(s)[0] === 'On schedule' || st(s)[0] === 'Completed');
    const pr = pl.flatMap((s) => vis(s).filter((v) => v.prio === 'High')); const prD = pr.filter((v) => v.status === 'done');
    const od = pl.map((s) => ({ s, xs: prOD(s) })).filter((x) => x.xs.length).sort((a, b) => b.xs.length - a.xs.length || a.s.name.localeCompare(b.s.name));
    const fo = pl.flatMap((s) => vis(s).filter((v) => v.type === 'first_order').map((v) => ({ s, v })));
    const won = fo.filter((x) => x.v.status === 'done' && x.v.interaction && ordOf((D.intById || {})[x.v.interaction] || {}));
    const ords = ses.flatMap((s) => intsToday(s).map((i) => ({ s, i, o: ordOf(i) })).filter((x) => x.o && x.o.status !== 'Cancelled'));
    const val = P.sum(ords, (x) => x.o.amount || 0);
    return { ses, pl, ns, onS, pr, prD, od, fo, won, ords, val };
  }

  // the KPI card markup used across the app (c5-kpi), opening a list
  const kpi = (o) => `<div role="button" tabindex="0" class="cc5 c5-kpi s3 ${o.tone || ''}" data-act="${o.act}" ${o.attr || ''} title="${esc(o.t || '')}"><div class="c5-kh"><span>${o.l}</span><span class="c5-ic">${P.ic(o.icon)}</span></div><div class="c5-hero"><b class="num">${o.v}</b></div><div class="c5-pace"><span class="${o.neg ? 'tm-neg' : ''}">${o.foot}</span></div></div>`;
  // 18 Nov user (second Beat review): colour back on the KPIs (green / amber / red bars, the soft red card when it needs action),
  // the AI insight opens on click, their earlier height; "See full breakdown" opens each card's list
  // 19 Nov user (review 3): who is off schedule and what they are doing right now
  const actL = (s) => (P.ACT[s.act.status] || ['—'])[0];
  function offAi(d, beh) {
    const off = d.pl.filter((s) => { const x = st(s)[0]; return x === 'Behind schedule' || x === 'Not started'; });
    if (!off.length) return `All <b>${P.num(d.pl.length)}</b> SEs with a plan are on schedule or done.`;
    const by = Object.entries(P.groupBy(off, actL)).sort((a, b) => b[1].length - a[1].length);
    const names = (xs) => xs.slice(0, 3).map(first).join(', ') + (xs.length > 3 ? ` +${xs.length - 3}` : '');
    return `<b>${P.num(off.length)}</b> SEs are off schedule (${P.num(beh)} behind, ${P.num(d.ns.length)} not started). Right now: ${by.slice(0, 3).map(([k, xs]) => `<b>${P.num(xs.length)}</b> ${esc(k.toLowerCase())} (${esc(names(xs))})`).join('; ')}.`;
  }
  function kpis(d) {
    const odN = P.sum(d.od, (x) => x.xs.length); const beh = d.pl.filter((s) => st(s)[0] === 'Behind schedule').length;
    const seg = (xs) => (P.kbar ? P.kbar(0, null, xs) : '');
    const open = (n) => '#/beat?tab=execution&open=' + n;
    const fDone = d.fo.filter((x) => x.v.status === 'done').length;
    // 19 Nov user: bars show what should be done by now (tick + grey shortfall), so a behind KPI looks behind
    const now = D.nowMin || 0; const dueS = d.pl.filter((s) => vis(s).some((v) => v.tMin <= now)).length; const dueP = d.pr.filter((v) => v.tMin <= now || v.status === 'done').length;
    const tk = (v, e) => (P.tickStrip ? P.tickStrip({ v, exp: e, n: 36, short: 1, title: 'Done vs due by now' }) : P.kbar ? P.kbar(v) : '');
    const vDone = P.sum(d.pl, (s) => vis(s).filter((v) => v.status === 'done').length);
    return `<div class="c5-row tm-kpis6 bx-kpis b2-kpis">
      ${P.kpiCard({ l: 'SEs on schedule', icon: 'clock', v: xy(d.onS.length, d.pl.length), aiMore: open('b2Sched'),
        bar: tk(d.pl.length ? d.onS.length / d.pl.length : 0, d.pl.length ? dueS / d.pl.length : null), /* 19 Nov user: progress bars are blue only */ foot: [`<span class="${d.ns.length + beh ? 'st-r' : 'st-g'}">Behind · <b>${P.num(beh)}</b> · Not started · <b>${P.num(d.ns.length)}</b></span>`] /* 19 Nov user (review 3): say who is off schedule, not just "not started" */,
        ai: offAi(d, beh) })}
      ${P.kpiCard({ l: 'Priority visits done', icon: 'flag', v: xy(d.prD.length, d.pr.length), aiMore: open('bxPrio'),
        bar: tk(d.pr.length ? d.prD.length / d.pr.length : 0, d.pr.length ? dueP / d.pr.length : null), foot: [`<span class="${odN ? 'st-r' : 'st-g'}">Overdue · <b>${P.num(odN)}</b></span>`], t: 'Overdue = a priority visit not done 30+ minutes after its planned time, or marked missed',
        ai: `<b>${P.num(d.prD.length)}</b> of ${P.num(d.pr.length)} high-priority visits (follow-ups, reorders, first orders) are done. A visit counts as overdue when it is still not done 30+ minutes after its planned time, or the SE marked it missed: <b>${P.num(odN)}</b> today, across ${P.num(d.od.length)} SEs.` })}
      ${P.kpiCard({ l: 'New customers won', icon: 'users', v: xy(d.won.length, d.fo.length), aiMore: open('b2New'),
        bar: P.kbar ? P.kbar(d.fo.length ? d.won.length / d.fo.length : 0) : '', foot: [`<span class="${!fDone ? '' : d.won.length / fDone >= 0.4 ? 'st-g' : d.won.length / fDone >= 0.25 ? 'st-a' : 'st-r'}">Shops that ordered · <b>${P.num(d.won.length)}</b> of ${P.num(fDone)}</span>`],
        ai: `<b>${P.num(d.won.length)}</b> shops ordered for the first time on today's first-order visits. ${P.num(fDone)} of the ${P.num(d.fo.length)} first-order visits planned are done so far.` })}
      ${P.kpiCard({ l: 'Orders from beats', icon: 'cart', v: P.num(d.ords.length), aiMore: open('b2Ord'),
        bar: P.kbar ? P.kbar(vDone ? Math.min(1, d.ords.length / vDone) : 0) : '', foot: [`avg <b>${P.inr(d.ords.length ? d.val / d.ords.length : 0)}</b> an order`],
        ai: `<b>${P.num(d.ords.length)}</b> orders came from today's visits and calls, worth ${P.inr(d.val)} (avg ${P.inr(d.ords.length ? d.val / d.ords.length : 0)} an order). That is one order for every ${vDone && d.ords.length ? (vDone / d.ords.length).toFixed(1) : '—'} visits done.` })}
    </div>`;
  }

  /* 11 Dec user: "a different layout, the progress above the KPIs, more easily explained". One card for the day:
     1. Plan progress on top: how the 45 plans stand right now, as one bar with the counts written out in words.
     2. The four KPIs below it as tiles in one row, each with done / planned, a bar with a mark for what should be done by now,
        and one plain sentence saying what the number means. Every tile opens its list. */
  function dayBlock(d) {
    const now = D.nowMin || 0; const cnt = (k) => d.pl.filter((s) => st(s)[0] === k).length;
    const onN = cnt('On schedule'), behN = cnt('Behind schedule'), doneN = cnt('Completed'), nsN = d.ns.length; const offN = Math.max(0, d.ses.length - d.pl.length);
    const G = { g: '#3daf78', b: '#9db7ec', a: '#e0a526', r: '#e5554a', n: '#9ca3af' }; /* 22 Dec: Figma Split bar, flat colours */
    const parts = [['done', 'finished their plan', doneN, '#0b7a47'], ['on', 'on schedule', onN, G.g], ['beh', 'behind schedule', behN, G.a], ['ns', 'not started', nsN, G.r], ['off', 'off today', offN, G.n]].filter((x) => x[2] > 0);
    const tot = parts.reduce((a, x) => a + x[2], 0) || 1;
    const bar = `<span class="b2d-bar" role="img" aria-label="${parts.map((x) => `${x[2]} ${x[1]}`).join(', ')}">${parts.map(([, l, n, g]) => `<i style="flex:${n / tot};background:${g}" title="${P.num(n)} ${l}"></i>`).join('')}</span>`;
    const keys = `<div class="b2d-keys">${parts.map(([, l, n, g]) => `<span class="b2d-k" style="--c:${g}">${l.charAt(0).toUpperCase() + l.slice(1)} <b class="num">${P.num(n)}</b></span>`).join('')}</div>`;
    const vAll = P.sum(d.pl, (s) => vis(s).length), vDone = P.sum(d.pl, (s) => vis(s).filter((v) => v.status === 'done').length), vDue = P.sum(d.pl, (s) => vis(s).filter((v) => v.tMin <= now || v.status === 'done').length);
    const odN = P.sum(d.od, (x) => x.xs.length); const fDone = d.fo.filter((x) => x.v.status === 'done').length;
    const tile = (o) => `<a class="b2d-t" href="#/beat?tab=execution&open=${o.open}" title="${esc(o.tip)}"><span class="b2d-tl">${o.l}</span>
      <span class="b2d-tv"><b class="num">${o.v}</b>${o.of != null ? `<small class="num">/ ${P.num(o.of)}</small>` : ''}</span><span class="b2d-ts ${o.k || ''}">${o.s}</span></a>`; /* 23 Dec, Figma Beat Plans · Today's beats: Main KPI with a progress bar; bar and note in the status colour */
    const pct = vDue ? vDone / vDue : 1; const pk = pct < 0.6 ? 'r' : pct < 0.9 ? 'a' : 'g';
    const prk = odN >= 10 ? 'r' : odN ? 'a' : 'g'; const fr = fDone ? d.won.length / fDone : 1; const fk = fr < 0.4 ? 'r' : fr < 0.6 ? 'a' : 'g';
    /* 21 Dec user: "this should be cleaner". Every number is said once: the bar holds the SEs, the four tiles hold the work.
       No sentence repeating the tiles, no small bars (two of the four tiles had none, which left holes), icons and tick marks gone. */
    /* 23 Dec user: Figma approved. No title on the card; the four KPIs, then a "Today's beat so far" box with the SE split bar */
    return `<section class="card b2d">
      <div class="b2d-g">
        ${tile({ l: 'Visits done', v: P.num(vDone), of: vAll, bar: vAll ? vDone / vAll : 0, k: pk, open: 'b2Sched', s: `${P.pct(pct)} of visits due by now`, tip: 'Visits done today out of all planned visits. The share compares visits done with the visits due by now.' })}
        ${tile({ l: 'Priority visits done', v: P.num(d.prD.length), of: d.pr.length, bar: d.pr.length ? d.prD.length / d.pr.length : 0, k: prk, open: 'bxPrio', s: odN ? `Overdue by 30+ min: <b class="num">${P.num(odN)}</b>` : 'None overdue', tip: 'High-priority visits: follow-ups, reorders and first orders. Overdue = still not done 30+ minutes after the planned time, or marked missed.' })}
        ${tile({ l: 'First orders won', v: P.num(d.won.length), of: d.fo.length, bar: d.fo.length ? d.won.length / d.fo.length : 0, k: fk, open: 'b2New', s: `From <b class="num">${P.num(fDone)}</b> shops visited so far`, tip: 'First-order visits planned today that ended in the shop’s first order.' })}
        ${tile({ l: 'Orders from beats', v: P.num(d.ords.length), of: null, open: 'b2Ord', s: `Worth <b class="num">${P.inr(d.val)}</b>`, tip: `Orders the SEs placed on today’s visits and calls (not cancelled). Average ${P.inr(d.ords.length ? d.val / d.ords.length : 0)} an order.` })}
      </div>
      <a class="b2d-se" href="#/beat?tab=execution&open=b2Sched" title="See where each SE stands"><span class="b2d-h"><span class="b2d-cap">Today’s beat so far</span><span class="b2d-at">At ${esc(D.nowL || '')}</span></span>${bar}${keys}</a></section>`; /* 22 Dec user: KPIs above, the bar below */
  }
  P.css(`
  /* 23 Dec · calendar month as Figma */
  body .modal .bx-cal-m.b6-cal .wk:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f) { background: none !important; border: 0 !important; gap: 8px !important; margin-bottom: 8px !important; }
  body .modal .bx-cal-m.b6-cal .wk span:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f) { text-align: left !important; font-size: 12px !important; font-weight: 400 !important; color: #6d7794 !important; padding: 0 !important; background: none !important; }
  body .modal .bx-cal-m.b6-cal:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f) { border: 0 !important; background: none !important; }
  body .modal .bx-cal-m.b6-cal .gr:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f) { background: none !important; gap: 8px !important; border: 0 !important; }
  body .modal .bx-cal-m.b6-cal .cd:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f) { min-height: 84px !important; padding: 12px !important; border: 1px solid #e7e9ef !important; border-radius: 8px !important; background: #fff !important; display: flex !important; flex-direction: column !important; align-items: flex-start !important; justify-content: flex-start !important; gap: 12px !important; opacity: 1 !important; }
  body .modal .bx-cal-m.b6-cal .cd.pad:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f) { border: 0 !important; background: none !important; }
  body .modal .bx-cal-m.b6-cal .cd.pl:hover:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f) { border-color: #c9d6f2 !important; }
  body .modal .bx-cal-m.b6-cal .cd.td:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f) { background: #eef3fd !important; border-color: #2450a3 !important; }
  body .modal .bx-cal-m.b6-cal .cd .dn:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f) { align-self: flex-start !important; justify-content: flex-start !important; text-align: left !important; width: auto !important; order: 0 !important; font-size: 14px !important; font-weight: 500 !important; color: #111a33 !important; margin: 0 !important; }
  body .modal .bx-cal-m.b6-cal .cd.td .dn:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f) { color: #2450a3 !important; }
  body .modal .bx-cal-m.b6-cal .cd.fut .dn:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f) { color: #8a93a8 !important; }
  body .modal .bx-cal-m.b6-cal .cd .vc-tag:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f) { margin: 0 !important; align-self: flex-start !important; }
  body .modal .bx-cal-m.b6-cal .b6-np { font-size: 12px; color: #6d7794; }

  body .app.r-beat .b2d{display:flex;flex-direction:column;gap:16px;padding:20px!important}body .app.r-beat .b2d > *{margin:0!important}
  .r-beat .b2d-h{display:flex;align-items:center;justify-content:space-between;gap:16px}.r-beat .b2d-h h3{margin:0;font:500 18px/26px Inter,sans-serif;letter-spacing:-.012em;color:#14224a}
  .r-beat .b2d-at{flex:none;font:400 12.5px/18px Inter,sans-serif;color:#687083}
  .r-beat .b2d-se{display:flex;flex-direction:column;gap:16px;padding:20px;border:1px solid #e3e7ef;border-radius:8px;background:#fff;color:inherit;text-decoration:none}.r-beat .b2d-se:hover{border-color:#c3cad6}
  body .app.r-beat .main .b2d-se:not(#a):not(#b):not(#c){padding:16px 16px 20px!important;border:1px solid #e3e7ef!important;border-radius:8px!important}
  .r-beat .b2d-cap{font:500 12px/18px Poppins,Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#4b5563}
  .r-beat .b2d-pb{display:block;height:8px;border-radius:999px;background:#e9edf3;overflow:hidden}.r-beat .b2d-pb i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg, rgb(159, 184, 238), rgb(36, 80, 163))}
  .r-beat .b2d-pb i.g{background:linear-gradient(90deg, rgb(163, 223, 192), rgb(61, 175, 120))}.r-beat .b2d-pb i.a{background:linear-gradient(90deg, rgb(253, 217, 138), rgb(224, 165, 38))}.r-beat .b2d-pb i.r{background:linear-gradient(90deg, rgb(245, 171, 164), rgb(229, 85, 74))}
  body .app.r-beat .main .b2d-ts.g:not(#a){color:#0b7a47!important}body .app.r-beat .main .b2d-ts.a:not(#a){color:#7a5a00!important}body .app.r-beat .main .b2d-ts.r:not(#a){color:#bc271d!important}body .app.r-beat .main .b2d-ts:is(.g,.a,.r) b{color:inherit!important}
  .r-beat .b2d-bar{display:flex;gap:2px;height:20px;border-radius:6px;overflow:hidden}.r-beat .b2d-bar i{display:block;height:100%}
  .r-beat .b2d-keys{display:flex;flex-wrap:wrap;gap:8px 20px}.r-beat .b2d-k{display:inline-flex;align-items:center;gap:6px;font:400 13px/20px Inter,sans-serif;color:#687083}.r-beat .b2d-k b{font-weight:600;color:#14224a}.r-beat .b2d-k::before{content:'';width:8px;height:8px;border-radius:2px;background:var(--c);flex:none}
  .r-beat .b2d-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
  .r-beat .b2d-t{display:flex;flex-direction:column;gap:12px;padding:20px;border:1px solid #e3e7ef;border-radius:8px;background:#fff;text-decoration:none;color:inherit;min-width:0}.r-beat .b2d-t:hover{border-color:#c3cad6}
  body .app.r-beat .main .b2d-t:not(#a):not(#b):not(#c){padding:20px!important} /* beats the general 12px tile rule in spacing.css */
  .r-beat .b2d-tl{font:500 14px/20px Inter,sans-serif;color:#687083}
  .r-beat .b2d-tv{display:flex;align-items:baseline;gap:4px}.r-beat .b2d-tv b{font:600 30px/36px Geist,Inter,sans-serif;color:#14224a}.r-beat .b2d-tv small{font:500 16px/24px Geist,Inter,sans-serif;color:#687083}
  .r-beat .b2d-ts{font:400 14px/20px Inter,sans-serif;color:#687083}.r-beat .b2d-ts b{font-weight:600;color:#14224a}.r-beat .b2d-p{font-weight:600}.r-beat .b2d-p.g{color:#0b7a47}.r-beat .b2d-p.a{color:#a35a00}.r-beat .b2d-p.r{color:#c0322a}
  body .app.r-beat .main .b2-iss:not(#a):not(#b){display:flex;flex-direction:column;gap:16px;padding:16px!important;border-radius:12px!important}
  .r-beat .b2-iss .t4-h{display:flex;align-items:center;gap:8px;margin:0}.r-beat .b2-iss .t4-h h3{margin:0;font:500 16px/20px Poppins,Inter,sans-serif;letter-spacing:-.01em;color:#111318}.r-beat .b2-iss .t4-h .sp{flex:1}
  .r-beat .b2-iss .b2-va{font:500 12px/18px Poppins,Inter,sans-serif;color:#2450a3;background:none;border:0;cursor:pointer}
  @media (max-width:1100px){.r-beat .b2d-g{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media (max-width:420px){.r-beat .b2d-g{grid-template-columns:1fr}}
  `);
  // KPI 1: who started, when they checked in (On time / Late), and where they stand
  P.modals.b2Sched = () => { const d = data();
    /* 23 Dec, Figma pop-up "SEs on schedule": check-in time with a small grey line under it, the status as a tag, Right now as plain text */
    const tag = (s) => (s.att.status === 'in' ? 'On time' : s.att.status === 'late' ? 'Late' : s.att.status === 'absent' ? 'Absent' : 'Not checked in');
    const stT = (s) => { const l = st(s)[0]; const t = /^(On schedule|Completed)/.test(l) ? 'pos' : /^Behind/.test(l) ? 'crit' : ''; return P.badge(esc(l), t, true); };
    const now = (s) => (s.act.status === 'offline' || !P.ACT[s.act.status] ? '--' : esc(P.ACT[s.act.status][0] + (s.act.since ? ' · ' + P.age(s.act.since) : '')));
    const ord = { 'Not started': 0, 'Behind schedule': 1, 'On schedule': 2, Completed: 3 };
    const rows = d.pl.slice().sort((a, b) => (ord[st(a)[0]] ?? 4) - (ord[st(b)[0]] ?? 4) || a.name.localeCompare(b.name));
    return { title: 'SEs on schedule', sub: `${P.num(d.onS.length)} of ${P.num(d.pl.length)} SEs with a plan are on schedule · off-schedule SEs first, with what they are doing now`, wide: true,
      body: `<div class="t2-mt"><table class="t2-tbl"><thead><tr><th>SE</th><th>Check-in</th><th>Status</th><th>Right now</th><th>Visits</th><th>Calls</th></tr></thead><tbody>${rows.map((s) => { const vs = vis(s); return `<tr><td>${who(s, esc(P.storeName(s.store).replace(/ \(.*\)/, '')))}</td><td><span class="b2-ci2"><b class="num">${esc(s.att.time || '--')}</b><small>${tag(s)}</small></span></td><td>${stT(s)}</td><td>${now(s)}</td><td><span class="t2-vt"><b>${P.num(vs.filter((v) => v.status === 'done').length)}</b><small>/ ${P.num(vs.length)}</small></span></td><td><span class="t2-n">${P.num(intsToday(s).filter((i) => i.type === 'call').length)}</span></td></tr>`; }).join('')}</tbody></table></div>` }; };
  // KPI 3: the new customers won today
  P.modals.b2New = () => { const d = data();
    return { title: 'New customers won', sub: `${P.num(d.won.length)} of ${P.num(d.fo.length)} first-order visits planned today ended in an order`, wide: true,
      body: d.won.length ? `<div class="t2-mt"><table class="t2-tbl"><thead><tr><th>Customer</th><th>SE</th><th>Visit</th><th>Order value</th></tr></thead><tbody>${d.won.map((x) => { const m = D.mechById[x.v.mech] || {}; const o = ordOf(D.intById[x.v.interaction]) || {}; return `<tr><td><b>${esc(m.name || x.v.mech)}</b></td><td>${who(x.s, '')}</td><td class="num">${esc(x.v.time)}</td><td class="num"><b>${P.inr(o.amount || 0)}</b></td></tr>`; }).join('')}</tbody></table></div>` : P.empty('No new customer yet today', 'First-order visits that end in an order show here.', 'users') }; };
  // KPI 4: orders from today's visits and calls, by SE
  P.modals.b2Ord = () => { const d = data(); const by = Object.entries(P.groupBy(d.ords, (x) => x.s.id)).map(([id, xs]) => ({ s: D.seById[id], n: xs.length, v: P.sum(xs, (x) => x.o.amount || 0), vn: xs.filter((x) => x.i.type === 'visit').length })).sort((a, b) => b.v - a.v);
    return { title: 'Orders from beats', sub: `${P.num(d.ords.length)} orders · ${P.inr(d.val)} · avg ${P.inr(d.ords.length ? d.val / d.ords.length : 0)} an order`, wide: true,
      body: `<div class="t2-mt"><table class="t2-tbl"><thead><tr><th>SE</th><th>Orders</th><th>From visits</th><th>From calls</th><th>Value</th><th>Avg order</th></tr></thead><tbody>${by.map((r) => `<tr><td>${who(r.s, esc(P.storeName(r.s.store).replace(/ \(.*\)/, '')))}</td><td><span class="t2-n">${P.num(r.n)}</span></td><td>${P.num(r.vn)}</td><td>${P.num(r.n - r.vn)}</td><td><b>${P.inr(r.v)}</b></td><td>${P.inr(r.v / r.n)}</td></tr>`).join('')}</tbody></table></div>` }; };

  // Needs your attention (was Priority Visits Overdue, Needs Your Intervention)
  /* 23 Dec user: Figma approved (Beat Plans · Today's beats). The Needs attention card used on My Team: alert icon, title, one line of
     why, one button ("Call Aarti"). No AI sentence and no photos. View all stays when more than three SEs are overdue, for the full list. */
  function overdue(d) {
    const head = (more) => `<div class="t4-h tf-nah">${ic('alert', 24)}<h3>Needs your attention</h3>${more ? `<span class="sp"></span><button type="button" class="linkbtn b2-va" data-act="drawer" data-n="bxIss">View all ${P.num(d.od.length)}</button>` : ''}</div>`;
    if (!d.od.length) return `<section class="card t4-needs tf-needs b2-iss">${head(false)}<div class="t4-gl">${P.empty('No priority visit is overdue', 'Every SE is on their priority stops so far.', 'check')}</div></section>`;
    const lastDone = (s) => vis(s).filter((v) => v.status === 'done').map((v) => v.time).sort().pop();
    const item = (x) => { const s = x.s; const n = x.xs.length; const notIn = s.att.status === 'nci' || s.att.status === 'absent';
      const txt = `Hi ${first(s)}, ${n} priority visit${n === 1 ? ' is' : 's are'} overdue, starting with ${(D.mechById[x.xs[0].mech] || {}).name || 'your first stop'} (${x.xs[0].time}). Please go there next.`;
      const lt = lastDone(s);
      const why = notIn ? `Not checked in yet. The first priority visit was due at ${esc(x.xs[0].time)}.` : lt ? `Checked in at ${esc(s.att.time || '')}; no visit logged since ${esc(lt)}.` : `Checked in at ${esc(s.att.time || '')}; no visit or call logged yet.`;
      const btn = n >= 2 || notIn ? `<button type="button" class="btn sm" data-act="call" data-se="${s.id}">Call ${esc(first(s))}</button>` : `<button type="button" class="btn sm" data-act="modal" data-n="nudge" data-ses="${s.id}" data-pri="High" data-text="${esc(txt)}">Send nudge</button>`;
      return `<div class="t4-g tf-na" role="button" tabindex="0" data-act="go" data-href="#/se/${s.id}"><span class="tf-nai">${ic('alert', 18)}</span><span class="tf-nat"><b>${esc(s.name)} · ${P.num(n)} priority visit${n === 1 ? '' : 's'} overdue</b><span>${why}</span></span><span class="tf-nab" data-stop="1">${btn}</span></div>`; };
    return `<section class="card t4-needs tf-needs b2-iss">${head(d.od.length > 3)}<div class="t4-gl">${d.od.slice(0, 3).map(item).join('')}</div></section>`;
  }


  // cut one <section …> or <div …> (with nested ones of the same tag) out of an html string, starting at index a
  const blockEnd = (h, a, tag) => { let depth = 0; const re = new RegExp(`<${tag}\\b|</${tag}>`, 'g'); re.lastIndex = a; let m;
    while ((m = re.exec(h))) { depth += m[0] === `</${tag}>` ? -1 : 1; if (!depth) return m.index + tag.length + 3; } return -1; };
  const swap = (h, marker, tag, repl) => { const a = h.indexOf(marker); if (a < 0) return h; const b = blockEnd(h, a, tag); return b < 0 ? h : h.slice(0, a) + repl + h.slice(b); };

  /* ===== Phase 2: one "Today's Beats" tab (Today's Execution + Beat Plans merged, 18 Nov user) =====
     The plan directory's own columns (planned calls, why this plan) are captured from mod-beat when it builds them,
     so the merged table uses exactly the same numbers. */
  let PLC = null; const tblOrig = P.table;
  const sv = (s, k, cols) => { const c = (cols || []).find((x) => x.k === k); return c ? c : null; };
  const B2ST = (s) => { const x = st(s); const a = s.att.status;
    if (x[0] === 'Not scheduled') return ['Off today', 'off', 4];
    if (x[0] === 'Completed') return ['Done', 'done', 3];
    if (x[0] === 'Not started') return x[1] === 'crit' ? ['Not started', 'ns', 0] : ['Not started', 'wait', 2];
    if (x[0] === 'Behind schedule') return ['Behind', 'beh', 1];
    return ['On schedule', 'on', 2]; };
  const callsDone = (s) => intsToday(s).filter((i) => i.type === 'call').length;
  const ordersToday = (s) => intsToday(s).filter((i) => { const o = ordOf(i); return o && o.status !== 'Cancelled'; }).length;
  const whyTxt = (s) => { const c = sv(s, 'why', PLC); if (!c) return ''; const h = c.r(s) || ''; const m = h.match(/title="([^"]*)"/); return m ? m[1] : ''; };
  const plCalls = (s) => { const c = sv(s, 'pc', PLC); if (!c) return 0; return +c.v(s) || 0; };
  const fr = (a, b) => (b ? `<span class="t2-vt"><b>${P.num(a)}</b><small>/ ${P.num(b)}</small></span>` : '<span class="t2-dim">—</span>');
  /* 11 Dec user: check-in, check-out and break time in today's execution table. Check-in / check-out come from attendance;
     break time is sample data (one lunch break per SE, seeded from the SE id) until the SE app's break records are wired in */
  const tMin = (t) => { const m = /^(\d+):(\d+)/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const clk2 = (t) => (P.tmClk ? P.tmClk(t) : t || '—');
  const onDuty = (s) => s.att && ['in', 'late'].includes(s.att.status);
  const hsh = (id) => { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const brk = (s) => { if (!onDuty(s)) return null; const st = 13 * 60 + (hsh(s.id) % 60); const len = 15 + (hsh(s.id + 'b') % 36); const now = D.nowMin || 0; const ci = tMin(s.att.time) || 0;
    if (now < st || ci > st) return { min: 0, on: false }; const end = Math.min(now, tMin(s.att.out) || now, st + len); return { min: Math.max(0, end - st), on: now < st + len && !s.att.out }; };
  const offTxt = (s) => ({ nci: 'Not checked in', absent: 'Absent', leave: 'On leave', off: 'Weekly off' }[(s.att || {}).status] || '');
  const dash = '<span class="b2-dash">–</span>';
  /* 24 Dec user: "more informational: visits done, calls done, orders placed and the KPI number targets, how they are doing; headers should be
     understandable and specific to the beat plan". Every number reads done / planned (or so far / today's target), one header per number.
     Order: how the beat is going, the work, what it brought in, then the attendance. Check-out and break now sit under the check-in time. */
  const orderT = (s) => (s.target && s.target.gmv ? Math.max(1, Math.round((s.target.orders || 0) * P.pv(s, 'tgt', P.per().cur) / s.target.gmv)) : 0);
  const inrT = (s, m, t) => { const a = P.pv(s, m, P.per().cur), b = P.pv(s, t, P.per().cur); return b ? `<span class="t2-vt"><b>${P.inr(a)}</b><small>/ ${P.inr(b)}</small></span>` : dash; };
  const foOf = (s) => { const xs = vis(s).filter((v) => v.type === 'first_order'); return { n: xs.length, won: xs.filter((v) => v.status === 'done' && v.interaction && ordOf((D.intById || {})[v.interaction] || {})).length }; };
  const inCell = (s) => { if (!onDuty(s)) return `<span class="b2-tm b2-noin">${offTxt(s) || 'Not checked in'}</span>`; const b = brk(s);
    const sub = s.att.out ? `Checked out ${esc(clk2(s.att.out))}` : b && b.on ? `On break, ${P.num(b.min)} min` : b && b.min ? `Break ${P.num(b.min)} min` : 'No break yet';
    return `<span class="b2-in"><span class="b2-tm${s.att.status === 'late' ? ' late' : ''}" title="${s.att.status === 'late' ? 'Checked in late' : 'Checked in on time'}">${esc(clk2(s.att.time))}</span><small>${sub}</small></span>`; };
  const pace = (s) => (away(s) || !P.t4pace ? null : P.t4pace.sePace(s));
  function execCols() {
    return [
      { k: 'name', l: 'SE', v: (s) => s.name, r: (s) => { const w = whyTxt(s); return `${who(s, esc(P.storeName(s.store).replace(/ \(.*\)/, '')))}${w ? `<span class="b2-why" hidden>${w}</span>` : ''}`; } },
      { k: 'st', l: 'Beat status', v: (s) => B2ST(s)[2], r: (s) => { const x = B2ST(s); return `<span class="b2-s ${x[1]}" title="${esc(st(s)[2] || '')}">${x[0]}</span>`; }, tip: 'Behind: fewer visits done than planned by now. Not started: visits are due but there is no check-in. Off today: leave, weekly off or no plan.' },
      { k: 'vi', l: 'Visits done', v: (s) => vis(s).filter((v) => v.status === 'done').length, r: (s) => fr(vis(s).filter((v) => v.status === 'done').length, vis(s).length), tip: 'Visits done / visits in today’s beat plan' },
      { k: 'ca', l: 'Calls done', v: callsDone, r: (s) => fr(callsDone(s), plCalls(s)), tip: 'Calls done / calls in today’s beat plan' },
      { k: 'pr', l: 'Priority visits', v: (s) => vis(s).filter((v) => v.prio === 'High' && v.status === 'done').length, r: (s) => { const pr = vis(s).filter((v) => v.prio === 'High'); return fr(pr.filter((v) => v.status === 'done').length, pr.length); }, tip: 'Priority visits done / planned today: follow-ups, reorders and first orders the AI marked as high priority' },
      { k: 'or', l: 'Orders placed', v: ordersToday, r: (s) => (away(s) ? dash : fr(ordersToday(s), orderT(s))), tip: 'Orders placed on today’s visits and calls / today’s order target' },
      { k: 'fo', l: 'First orders', v: (s) => foOf(s).won, r: (s) => { const f = foOf(s); return fr(f.won, f.n); }, tip: 'New shops that placed their first order / first-order visits planned today' },
      { k: 'gm', l: 'GMV', v: (s) => P.pv(s, 'gmv', P.per().cur), r: (s) => (away(s) ? dash : inrT(s, 'gmv', 'tgt')), tip: 'GMV so far today / today’s GMV target. Includes orders customers placed on their own.' },
      { k: 'pg', l: 'Partnr GMV', v: (s) => P.pv(s, 'partnr', P.per().cur), r: (s) => (away(s) ? dash : inrT(s, 'partnr', 'ptgt')), tip: 'Partnr GMV so far today / today’s Partnr GMV target' },
      { k: 'pc', l: 'Target pace', v: (s) => { const p = pace(s); return p == null ? -1 : p; }, r: (s) => { const p = pace(s); return p == null ? dash : P.t4pace.cell(p); }, tip: P.t4pace ? P.t4pace.tip : '' },
      { k: 'ci', l: 'Check‑in', v: (s) => (onDuty(s) ? tMin(s.att.time) : 9999), r: inCell, tip: 'Check-in time today, with break time or check-out under it' },
      { k: 'menu', l: 'Action', nosort: 1, r: (s) => (away(s) || !vis(s).length ? '' : `<span class="t2-acts" data-stop="1"><button type="button" class="t2-ib" data-act="call" data-se="${s.id}" title="Call ${esc(first(s))}" aria-label="Call ${esc(s.name)}">${ic('phone', 15)}</button><button type="button" class="t2-ib" data-act="modal" data-n="nudge" data-ses="${s.id}" title="Send ${esc(first(s))} a nudge" aria-label="Send ${esc(s.name)} a nudge">${ic('send', 15)}</button></span>`) },
    ];
  }
  P.table = function (cfg) {
    if (cfg && cfg.id === 'bx-plans') PLC = cfg.cols;
    if (cfg && cfg.id === 'bx-exec' && LIVE() && P.R && P.R.name === 'beat' && !P.R.arg) {
      // 18 Nov user: no default priority sort; open on a mixed first page (not started, behind, on schedule, done)
      const B = { ns: [], beh: [], on: [], done: [], wait: [], off: [] }; cfg.rows.forEach((s) => B[B2ST(s)[1]].push(s));
      B.on.sort((a, b) => vis(b).filter((v) => v.status === 'done').length - vis(a).filter((v) => v.status === 'done').length);
      B.beh.sort((a, b) => vis(b).filter((v) => v.status === 'done').length - vis(a).filter((v) => v.status === 'done').length); // behind with some progress first
      const PAT = ['ns', 'beh', 'on', 'on', 'done', 'beh', 'on', 'wait']; const rows = []; while (PAT.some((k) => B[k].length)) PAT.forEach((k) => { const x = B[k].shift(); if (x) rows.push(x); }); rows.push(...B.off);
      cfg = Object.assign({}, cfg, { rows, cols: execCols(), sort: { k: null, d: 1 } }); const t = P.S.t['bx-exec'];
      if (t && !P.S.__b2sort) { P.S.__b2sort = 1; t.s = null; } if (t && t.s && !execCols().some((c) => c.k === t.s)) t.s = null; }
    return tblOrig.apply(this, [cfg].concat([].slice.call(arguments, 1)));
  };
  // "Why this plan" opens on hover over the SE's row (18 Nov user)
  if (typeof document !== 'undefined') {
    let pop = null; const hide = () => { if (pop) { pop.remove(); pop = null; } };
    document.addEventListener('mouseover', (e) => { const tr = e.target.closest && e.target.closest('#tbl-bx-exec tbody tr'); if (!tr) { hide(); return; }
      const w = tr.querySelector('.b2-why'); if (!w) { hide(); return; } if (pop && pop._tr === tr) return; hide();
      const r = tr.getBoundingClientRect(); pop = document.createElement('div'); pop._tr = tr; pop.className = 'b2-whyp';
      pop.innerHTML = `${ic('sparkle', 14)}<div><span>${w.innerHTML}</span></div>`; document.body.appendChild(pop);
      const ph = pop.offsetHeight; const top = r.bottom + 6 + ph > window.innerHeight ? r.top - ph - 6 : r.bottom + 6;
      pop.style.top = top + 'px'; pop.style.left = Math.max(12, r.left + 24) + 'px'; }, true);
    window.addEventListener('scroll', hide, true); window.addEventListener('hashchange', hide);
  }
  // 18 Nov user: "keep the 45 / 45 plans generated section exactly as it was" (the original strip, read from the plan directory);
  // "Changed by AI today" removed; View All Beat Plans moves to the tab row
  function plansStrip(h) {
    const a0 = h.indexOf('<div class="bx-gen bxk-gen">'); if (a0 < 0) return ''; const e0 = blockEnd(h, a0, 'div'); if (e0 < 0) return '';
    return `<section class="bx-tbl b2-gen">${h.slice(a0, e0)}</section>`; /* 19 Nov user: same look as in the plan directory (white card, full bar, legend) — section.bx-tbl carries its original styles */
  }
  /* ===== Phase 3: Territory Summary (was Dark Store Coverage), 18 Nov user =====
     Same pattern as My Team › Territory summary. Rows by cluster (default), city or dark store, chosen with a switch
     (a filter, not a drill-down). Today's plans only. Coverage Opportunities is parked until the client confirms who sends that nudge. */
  const S2 = (P.S.b2 = P.S.b2 || { lv: 'cluster' });
  P.A.b2Lv = (d) => { S2.lv = d.v; };
  const lvName = (lv, k) => (lv === 'cluster' ? ((D.clusterById || {})[k] || {}).full || ((D.clusterById || {})[k] || {}).name || k : lv === 'city' ? ((D.cityById || {})[k] || {}).name || k : P.storeName(k).replace(/ \(.*\)/, ''));
  const lvKey = (lv, s) => (lv === 'cluster' ? s.cluster : lv === 'city' ? s.city : s.store);
  const lvSub = (lv, s) => (lv === 'city' ? lvName('cluster', s.cluster) : lv === 'store' ? lvName('city', s.city) : '');
  function terrRows(lv) {
    const now = D.nowMin || 0; const by = P.groupBy(P.ses(), (s) => lvKey(lv, s));
    return Object.entries(by).map(([k, xs]) => { const pl = xs.filter(withPlan); const vs = pl.flatMap(vis); const pr = vs.filter((v) => v.prio === 'High');
      const fo = vs.filter((v) => v.type === 'first_order'); const won = fo.filter((v) => v.status === 'done' && v.interaction && ordOf((D.intById || {})[v.interaction] || {}));
      const due = vs.filter((v) => v.tMin <= now).length; const done = vs.filter((v) => v.status === 'done').length;
      return { k, name: lvName(lv, k), sub: lvSub(lv, xs[0]), ses: xs, pl, n: xs.length, onS: pl.filter((s) => B2ST(s)[1] === 'on' || B2ST(s)[1] === 'done').length, ns: pl.filter((s) => B2ST(s)[1] === 'ns').length,
        vP: vs.length, vD: done, due, cP: P.sum(pl, plCalls), cD: P.sum(pl, callsDone), prP: pr.length, prD: pr.filter((v) => v.status === 'done').length, ord: P.sum(xs, ordersToday), foP: fo.length, won: won.length };
    }).sort((a, b) => (a.due ? a.vD / a.due : 1) - (b.due ? b.vD / b.due : 1));
  }
  function territory() {
    const lv = ['city', 'store'].includes(S2.lv) ? S2.lv : 'city'; /* 19 Nov: one cluster per CM, so rows start at City */ const rows = terrRows(lv);
    const behind = (r) => r.due > 0 && r.vD < 0.9 * r.due;
    const w = rows.find(behind);
    const ai = w ? `<p class="b2-ai b2-tai">${ic('sparkle', 15)}<span><b>${esc(w.name)}</b> is furthest behind: <b>${P.num(w.vD)} of ${P.num(w.due)}</b> visits due by now are done${w.ns ? `, and <b>${P.num(w.ns)}</b> SE${w.ns === 1 ? ' hasn’t' : 's haven’t'} started` : ''}.</span><button type="button" class="btn sm" data-act="modal" data-n="nudge" data-ses="${w.pl.filter((s) => ['ns', 'beh'].includes(B2ST(s)[1])).map((s) => s.id).join(',')}" data-text="${esc('Your beat is behind today. Please finish the visits due so far, priority customers first.')}">Take action</button></p>` : `<p class="b2-ai b2-tai">${ic('sparkle', 15)}<span>Every ${lv === 'store' ? 'dark store' : lv} is on pace with its visits due by now.</span></p>`;
    const bar = (r) => { const p = r.vP ? r.vD / r.vP : 0; const e = r.vP ? r.due / r.vP : 0; return `<div class="b2-bar" title="${P.pct(p)} of today’s visits done · ${P.pct(e)} due by now"><i style="width:${(p * 100).toFixed(1)}%"></i><u style="left:${(e * 100).toFixed(1)}%"></u></div>`; };
    const fr2 = (a, b) => `<span class="t2-vt"><b>${P.num(a)}</b><small>/ ${P.num(b)}</small></span>`;
    const L = { cluster: 'Cluster', city: 'City', store: 'Dark store' };
    const sw = `<span class="b2-seg" role="group" aria-label="Show rows by">${[['city', 'City'], ['store', 'Dark store']].map(([k, l]) => `<button type="button" class="${lv === k ? 'on' : ''}" data-act="b2Lv" data-v="${k}" aria-pressed="${lv === k}">${l}</button>`).join('')}</span>`;
    const body = rows.map((r) => `<tr class="${behind(r) ? 'b2-att' : ''}"><td><span class="b2-tn"><b>${esc(r.name)}</b>${r.sub ? `<small>${esc(r.sub)}</small>` : ''}</span></td>
      <td>${fr2(r.onS, r.pl.length)}</td><td><div class="b2-vc">${fr2(r.vD, r.vP)}${bar(r)}</div></td><td>${fr2(r.cD, r.cP)}</td><td>${fr2(r.prD, r.prP)}</td><td><span class="t2-n">${P.num(r.won)}</span></td><td><span class="t2-n">${P.num(r.ord)}</span></td></tr>`).join('');
    return `<section class="card b2-ts"><div class="b2-tsh"><h3>Today by Territory</h3><span class="sp"></span>${sw}</div>${ai}
      <div class="tscroll"><table class="t"><thead><tr><th>${L[lv]}</th><th title="SEs on schedule or done / SEs with a plan today">SEs on schedule</th><th title="Visits done / planned today · the mark shows what is due by now">Visits</th><th>Calls</th><th>Priority visits</th><th title="First-order visits that ended in an order">New customers</th><th title="Orders from today’s visits and calls">Orders</th></tr></thead><tbody>${body}</tbody></table></div></section>`;
  }
  /* ===== 19 Nov user: "Is the beat plan working?" (think.md §9.9) =====
     Outcome first: orders and sales that came from beats, whether following the plan pays off, the weekly trend,
     territories and SEs ranked. Charts show who; the AI line says why. "From beats" = orders the SE placed (assisted);
     the client hasn't agreed an attribution window. Daily "plan followed" history is seeded sample data (visits are kept 3 days). */
  const S6 = (P.S.b6 = P.S.b6 || { win: 7, lv: 'city', m: 'gmv' });
  P.A.b6Win = (d) => { S6.win = +d.v === 30 ? 30 : 7; };
  P.A.b6Lv = (d) => { S6.lv = d.v; };
  P.A.b6M = (d) => { S6.m = d.v; };
  P.A.b6Open = (d) => { const f = P.S.f; if (S6.lv === 'store') { f.store = [d.k]; } else { f.city = [d.k]; f.store = []; } }; /* "Open Delhi": the page filtered to that territory */
  P.modals.b6Ses = (m) => { const ses = String(m.ses || '').split(',').map((id) => D.seById[id]).filter(Boolean);
    return { title: 'SEs who followed less than 70% of their plan', sub: `${P.num(ses.length)} SE${ses.length === 1 ? '' : 's'} · call or nudge them`, wide: true,
      body: `<div class="t2-mt"><table class="t2-tbl"><thead><tr><th>SE</th><th>Dark store</th><th>Action</th></tr></thead><tbody>${ses.map((s) => `<tr><td>${who(s, esc(s.cohort ? s.cohort.charAt(0).toUpperCase() + s.cohort.slice(1) + ' cohort' : ''))}</td><td>${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))}</td><td class="act"><span class="t2-acts"><button type="button" class="t2-ib" data-act="call" data-se="${s.id}" aria-label="Call ${esc(first(s))}">${ic('phone', 15)}</button><button type="button" class="t2-ib" data-act="modal" data-n="nudge" data-ses="${s.id}" aria-label="Nudge ${esc(first(s))}">${ic('send', 15)}</button></span></td></tr>`).join('')}</tbody></table></div>`,
      foot: ses.length > 1 ? `<button type="button" class="btn primary" data-act="modal" data-n="nudge" data-ses="${ses.map((s) => s.id).join(',')}">Nudge all ${P.num(ses.length)}</button>` : '' }; };
  P.css(`
  .r-beat .b6-bul.g i{background:linear-gradient(90deg, rgb(163, 223, 192), rgb(61, 175, 120))}.r-beat .b6-bul.a i{background:linear-gradient(90deg, rgb(253, 217, 138), rgb(224, 165, 38))}.r-beat .b6-bul.r i{background:linear-gradient(90deg, rgb(245, 171, 164), rgb(229, 85, 74))}
  .r-beat .b6-pc{font:500 12px/18px Poppins,Inter,sans-serif;text-align:right}.r-beat .b6-pc.g{color:#0b7a47}.r-beat .b6-pc.a{color:#7a5a00}.r-beat .b6-pc.r{color:#bc271d}
  body .app.r-beat .main .b6-row:not(#a){grid-template-columns:minmax(110px,160px) minmax(0,1fr) 150px 48px!important}
  .r-beat .b6-rk{display:flex;flex-direction:column;gap:24px;padding-top:8px}.r-beat .b6-rkr{display:grid;grid-template-columns:96px minmax(0,1fr) auto;align-items:center;gap:12px}
  .r-beat .b6-rkl{font:400 12px/18px Poppins,Inter,sans-serif;color:#111318}.r-beat .b6-rkr > b{font:500 12px/18px Poppins,Inter,sans-serif;color:#111318;white-space:nowrap}
  .r-beat .b6-rkb{height:8px;border-radius:2px;background:#e9ecf1;overflow:hidden}.r-beat .b6-rkb i{display:block;height:100%;border-radius:2px;background:#9fb8ee}.r-beat .b6-rkb i.on{background:linear-gradient(90deg, rgb(159, 184, 238), rgb(36, 80, 163))}
  body .app.r-beat .main .b6-se2:not(#a):not(#b){grid-template-columns:minmax(0,1fr) auto auto!important;gap:16px!important}
  body .app.r-beat .main .b6-se2 .b6-why:not(#a):not(#b){font:400 12px/18px Poppins,Inter,sans-serif!important;color:#4b5563!important;text-align:right}
  body .app.r-beat .main .b6-tr > .b6-ai2:not(#a):not(#b){margin:0!important}
.modal .bx-pvg{display:flex;flex-direction:column;gap:8px;margin:0 0 20px}.modal .bx-pvg:last-child{margin:0}
  body .modal .bx-pvgh:not(#a):not(#b){font:500 12px/18px Poppins,Inter,sans-serif!important;letter-spacing:.06em!important;text-transform:uppercase!important;color:#4b5563!important}
  .modal .bx-pvgh{display:flex;align-items:center;gap:6px;margin:0 0 4px;font:500 12px/18px Poppins,Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#4b5563}
  .modal .bx-pvn{display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:18px;padding:0 6px;border-radius:999px;background:#eef1f6;font:500 12px/18px Poppins,Inter,sans-serif;letter-spacing:0;color:#4b5563}
  .modal .bx-pv2{display:flex;flex-direction:column;gap:8px;padding:16px;border:1px solid #e3e7ef;border-radius:8px;background:#fff}
  .modal .bx-pvh{display:flex;align-items:flex-start;gap:12px}.modal .bx-pvt{display:flex;flex-direction:column;gap:2px;min-width:0}
  .modal .bx-pvt a{color:#111318;text-decoration:none}.modal .bx-pvt b{font:500 14px/20px Poppins,Inter,sans-serif;color:#111318}.modal .bx-pvt small{font:400 12px/18px Poppins,Inter,sans-serif;color:#6b7280}
  .modal .bx-pvr{margin:0;font:400 14px/20px Poppins,Inter,sans-serif;color:#111318}.modal .bx-pva2{display:flex;gap:8px;flex-wrap:wrap}
  .drawer .bx-irtabs{display:flex;gap:0;border-bottom:1px solid #e3e7ef;margin:0 0 8px}.drawer .bx-irtabs button{display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 12px;border:0;border-bottom:2px solid transparent;margin-bottom:-1px;background:none;font:500 14px/20px Poppins,Inter,sans-serif;color:#4b5563;cursor:pointer}
  .drawer .bx-irtabs button.on{color:#2450a3;border-bottom-color:#2450a3}.drawer .bx-irtabs button span{display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:18px;padding:0 6px;border-radius:999px;background:#eef1f6;font:500 12px/18px Poppins,Inter,sans-serif;color:#4b5563}.drawer .bx-irtabs button.on span{background:#2450a3;color:#fff}
  body .drawer .bx-irl .bx-irow.bx-irow2:not(#a):not(#b):not(#c){display:grid!important;grid-template-columns:minmax(0,1fr) auto auto!important;align-items:center;gap:16px;padding:12px 0!important}
  .drawer .bx-irow2 .bx-irn{display:flex;align-items:center;gap:12px;min-width:0;color:inherit;text-decoration:none}.drawer .bx-irow2 .bx-irn > span{display:flex;flex-direction:column;gap:2px;min-width:0}
  .drawer .bx-irt{display:flex;align-items:baseline;gap:6px;min-width:0}.drawer .bx-irt b{font:500 14px/20px Poppins,Inter,sans-serif;color:#111318;white-space:nowrap}.drawer .bx-irt i{font:400 12px/18px Poppins,Inter,sans-serif;font-style:normal;color:#6b7280;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .drawer .bx-irow2 em{font:400 14px/20px Poppins,Inter,sans-serif;font-style:normal;color:#111318}.drawer .bx-irow2 .bx-ira{display:flex;gap:8px}
  body .drawer .bx-irow2 .bx-irn:not(#a):not(#b){width:auto!important;max-width:none!important;flex:1 1 auto!important;display:flex!important;align-items:center!important}
  body .drawer .bx-irow2 .bx-irn > span:not(#a):not(#b){display:flex!important;flex-direction:column!important;align-items:flex-start!important;width:auto!important;max-width:none!important;flex:1;min-width:0}
  body .drawer .bx-irow2 .bx-irt:not(#a):not(#b){display:flex!important;flex-direction:row!important;width:auto!important}body .drawer .bx-irow2 .bx-irt b:not(#a){overflow:visible!important;text-overflow:clip!important;max-width:none!important}
  body .drawer .bx-irow2 em:not(#a):not(#b){display:block!important;white-space:normal!important}
    .b2-ci2{display:flex;flex-direction:column;gap:2px}.b2-ci2 b{font:500 14px/20px Poppins,Inter,sans-serif;color:#111318}.b2-ci2 small{font:400 12px/18px Poppins,Inter,sans-serif;color:#6b7280}
  body .app.r-beat .main .bp-tools:not(#a){display:flex;justify-content:flex-end;gap:12px;margin:0!important}body .app.r-beat .main .bp-tools .btn:not(#a){height:40px!important;padding:0 16px!important}
  body .app .main .bp .sp2-id .ds-tags:not(#a){display:flex;flex-wrap:wrap;gap:8px}
  body .app .main .bp .sp2-id .ds-tags > *:not(#a):not(#b):not(#c){display:inline-flex!important;align-items:center;gap:4px;height:24px!important;padding:2px 8px!important;border-radius:4px!important;background:#fff!important;border:1px solid #cdeedc!important;font:500 12px/18px Poppins,Inter,sans-serif!important;color:#126e4a!important}
  body .app .main .bp .sp2-id .ds-tags > :is(.warn,.amber):not(#a):not(#b):not(#c){border-color:#ffebc2!important;color:#7a5a00!important}body .app .main .bp .sp2-id .ds-tags > :is(.bad,.red,.crit):not(#a):not(#b):not(#c){border-color:#fad4d0!important;color:#bc271d!important}
  body .app .main .bp .sp2-id .ds-tags > .ds-tag:not(#a):not(#b):not(#c)::before{content:'';width:6px;height:6px;border-radius:50%;background:currentColor;flex:none}
  body .app .main .bp .bp-tli .t .bp-hp:not(#a){margin-left:4px}
  body .app .main .bp .bp-tli > .ic:not(#a):not(#b):not(#c){width:20px!important;height:20px!important;min-width:20px;margin:0 6px!important;border-radius:50%!important;display:inline-flex!important;align-items:center;justify-content:center;position:relative;z-index:1;background:#fff!important;border:1.5px solid #c3cad6!important;color:#fff!important;align-self:start}
  body .app .main .bp .bp-tli > .ic svg:not(#a){width:12px!important;height:12px!important;stroke-width:2.6!important}
  body .app .main .bp .bp-tli:is(.missed,.skipped) > .ic:not(#a):not(#b):not(#c){background:#e5554a!important;border-color:#e5554a!important}
  body .app .main .bp .bp-tli.done > .ic:not(#a):not(#b):not(#c){background:#3daf78!important;border-color:#3daf78!important}
  body .app .main .bp .bp-tli.inprogress > .ic:not(#a):not(#b):not(#c){border-color:#2450a3!important;box-shadow:inset 0 0 0 4px #fff,inset 0 0 0 10px #2450a3}
  body .app.r-beat .main .b6-terr .b6-rows:not(#a):not(#b){max-height:none!important;overflow:visible!important}
  `);
  const OFF = { WO: 1, L: 1, LV: 1 };
  const ADH = {};
  const adhOf = (s) => { if (ADH[s.id]) return ADH[s.id]; const r = D.seeded('b6-adh-' + s.id); const a = []; const base = Math.max(0.5, Math.min(0.97, 0.79 + (s.skill - 0.97) * 0.9));
    for (let d = 0; d < 61; d++) { const code = (s.att30 || [])[29 - d]; if (d < 30 && OFF[code]) { a.push(null); continue; } if (d >= 30 && d % 7 === 6) { a.push(null); continue; }
      a.push(Math.max(0.3, Math.min(1, base - Math.floor(d / 7) * 0.012 + (r() - 0.5) * 0.16))); }
    return (ADH[s.id] = a); };
  const okO = (o) => !['Cancelled', 'Not delivered', 'Returned', 'Returning'].includes(o.status);
  const beatOrd = (s, a, b) => (D.orders || []).filter((o) => o.se === s.id && o.source === 'Assisted' && okO(o) && o.daysAgo >= a && o.daysAgo <= b);
  const plDay = (s) => Math.max(8, Math.round(((s.target || {}).visits || 275) / 25));
  const firstOrd = (() => { let m = null; return () => { if (m) return m; m = {}; (D.orders || []).forEach((o) => { if (okO(o) && (m[o.mech] == null || o.daysAgo > m[o.mech].daysAgo)) m[o.mech] = o; }); return m; }; })();
  /* Each SE's beat results are modelled from their real recent rate (assisted orders, last 14 days ÷ days worked → orders per visit done,
     and their own average order value), so older weeks don't thin out the way the sample order list does. Earlier weeks convert slightly less. */
  const BASE = {};
  const baseOf = (s) => { if (BASE[s.id]) return BASE[s.id]; const os = beatOrd(s, 1, 14); const ad = adhOf(s).slice(1, 15).filter((x) => x != null); const fo = firstOrd();
    const vd = Math.max(1, P.sum(ad, (x) => x) * plDay(s)); const conv = Math.max(0.08, Math.min(0.6, os.length / vd)); const aov = os.length ? P.sum(os, 'amount') / os.length : 3200;
    const nShare = os.length ? os.filter((o) => fo[o.mech] && fo[o.mech].id === o.id).length / os.length : 0.04;
    const pShare = os.length ? P.sum(os, (o) => o.partnr || 0) / Math.max(1, P.sum(os, 'amount')) : 0.18;
    return (BASE[s.id] = { conv, aov, pShare, nShare: Math.max(0.02, nShare) }); };
  // Partnr GMV from beats: the SE's target Partnr mix, nudged by how Partnr-heavy their own assisted orders are vs the team
  let PAVG = null; const pRatio = (s) => { if (PAVG == null) { const os = (D.orders || []).filter((o) => o.source === 'Assisted' && okO(o)); PAVG = P.sum(os, (o) => o.partnr || 0) / Math.max(1, P.sum(os, 'amount')) || 0.5; }
    const t = s.target || {}; return (t.gmv ? (t.partnr || 0) / t.gmv : 0.18) * Math.max(0.75, Math.min(1.25, baseOf(s).pShare / PAVG)); };
  function seRes(s, a, b) { const ad = adhOf(s); const B0 = baseOf(s); let days = 0, sumA = 0, onDays = 0, vd = 0, ord = 0, nc = 0;
    for (let d = a; d <= b; d++) { const x = ad[d]; if (x == null) continue; days++; sumA += x; if (x >= 0.9) onDays++; const v = x * plDay(s); vd += v; ord += v * B0.conv * (1 - 0.025 * Math.floor((d - 1) / 7)); nc += ((s.target || {}).newc || 0) / 25 * (x / 0.8) * (0.7 + 0.3 * Math.min(1.3, s.skill || 1)); }
    return { s, days, adh: days ? sumA / days : null, onDays, pv: days * plDay(s), vd: Math.round(vd), ord: Math.round(ord), gmv: Math.round(ord * B0.aov), pg: Math.round(ord * B0.aov * pRatio(s)), newc: Math.round(nc) }; }
  /* 19 Nov user (Beat review 3): plain titles (no questions), useful KPI subtexts, Last 7 / Last 30 days, short AI beside Territories,
     territory metrics Sales · Orders · New customers · Partnr GMV, charts in the Command Centre capsule style with axes,
     SE lists as names only (medals for the top, a reason for the push list) */
  const niceMax = (v) => { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); const f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; };
  // capsule chart with a y-axis and gridlines (Command Centre "What's selling" style)
  function capChart(items, o) { /* 4 Dec user: the shared bar component (C1) */ return P.vbars({ items, fmt: o.fmt, label: o.label, x: o.x }); }
  function results() {
    const W = S6.win === 30 ? 30 : 7; const A = 1, B = W, A0 = W + 1, B0 = 2 * W; const ses = P.ses();
    const cur = ses.map((s) => seRes(s, A, B)), prev = ses.map((s) => seRes(s, A0, B0));
    const tot = (xs) => ({ ord: P.sum(xs, 'ord'), gmv: P.sum(xs, 'gmv'), vd: P.sum(xs, 'vd'), pv: P.sum(xs, 'pv'), newc: P.sum(xs, 'newc'), pg: P.sum(xs, 'pg') });
    const T = tot(cur), T0 = tot(prev); const conv = T.vd ? T.ord / T.vd : 0, conv0 = T0.vd ? T0.ord / T0.vd : 0; const adh = T.pv ? T.vd / T.pv : 0, adh0 = T0.pv ? T0.vd / T0.pv : 0;
    const perL = W === 7 ? 'last 7 days' : 'last 30 days'; const vsL = W === 7 ? 'vs the 7 days before' : 'vs the 30 days before';
    // beat share of each SE's monthly target, for the days they worked in the window
    const allO = (D.orders || []).filter((o) => okO(o) && o.daysAgo >= 1 && o.daysAgo <= 28); const shareG = P.sum(allO.filter((o) => o.source === 'Assisted'), 'amount') / Math.max(1, P.sum(allO, 'amount'));
    const tgt = (r) => { const t = r.s.target || {}; const f = r.days / 25; return { gmv: (t.gmv || 0) * shareG * f, ord: (t.gmv || 0) * shareG * f / Math.max(1, baseOf(r.s).aov), newc: (t.newc || 0) * f, pg: (t.partnr || 0) * shareG * f }; };
    const TT = { gmv: P.sum(cur, (r) => tgt(r).gmv), ord: P.sum(cur, (r) => tgt(r).ord) };
    const stc = (a) => (a >= 1 ? 'st-g' : a >= 0.9 ? 'st-a' : 'st-r');
    const ofT = (v, t) => `<span class="${stc(t ? v / t : 0)}">Of target · <b>${Math.round(t ? v / t * 100 : 0)}%</b></span>`;
    const pts = (a, b) => { const d = Math.round((a - b) * 100); return d ? `<span class="delta ${d > 0 ? 'up' : 'dn'}" title="${vsL}">${d > 0 ? '▲' : '▼'} ${Math.abs(d)}%</span>` : ''; };
    const dl = (a, b) => (Math.round((a / Math.max(1, b) - 1) * 100) ? P.delta(a, b, { title: vsL }) : '');
    const kpis = `<div class="c5-row tm-kpis6 b6-kpis">
      ${P.kpiCard({ l: 'Orders from beats', icon: 'cart', v: P.num(T.ord), chip: dl(T.ord, T0.ord), foot: [ofT(T.ord, TT.ord)], ai: `SEs placed <b>${P.num(T.ord)}</b> orders on their beats in the ${perL}, <b>${Math.round(T.ord / Math.max(1, TT.ord) * 100)}%</b> of the beat share of their order target (${P.num(Math.round(TT.ord))}). ${P.num(T0.ord)} in the period before.` })}
      ${P.kpiCard({ l: 'Sales from beats', icon: 'rupee', v: P.inr(T.gmv), chip: dl(T.gmv, T0.gmv), foot: [ofT(T.gmv, TT.gmv)], ai: `Beat orders were worth <b>${P.inr(T.gmv)}</b> in the ${perL}, <b>${Math.round(T.gmv / Math.max(1, TT.gmv) * 100)}%</b> of the beat share of the sales target (${P.inr(TT.gmv)}). ${P.inr(T0.gmv)} in the period before.` })}
      ${P.kpiCard({ l: 'Visits that became orders', t: 'Orders ÷ beat visits done', icon: 'activity', v: `${Math.round(conv * 100)}%`, chip: pts(conv, conv0), foot: [`Visits done · <b>${P.num(T.vd)}</b>`], ai: `Out of every 10 beat visits, <b>${(conv * 10).toFixed(1)}</b> ended in an order (${(conv0 * 10).toFixed(1)} in the period before).` })}
      ${P.kpiCard({ l: 'Plan followed', t: 'Plan followed = beat visits done ÷ visits the plans asked for (days off and leave not counted)', icon: 'route', v: `${Math.round(adh * 100)}%`, chip: pts(adh, adh0), foot: [`<span class="${adh >= 0.9 ? 'st-g' : adh >= 0.75 ? 'st-a' : 'st-r'}">Stops done · <b>${P.num(T.vd)}</b> of <b>${P.num(T.pv)}</b></span>`], ai: `Plan followed = beat visits done ÷ visits the AI beat plans asked for, on days the SE worked (days off and leave aren't counted). SEs did <b>${P.num(T.vd)}</b> of <b>${P.num(T.pv)}</b> planned visits in the ${perL}.` })}</div>`;
    // territories ranked against their own target
    const key = (s) => (S6.lv === 'store' ? s.store : s.city); const nm = (k) => (S6.lv === 'store' ? P.storeName(k).replace(/ \(.*\)/, '') : ((D.cityById || {})[k] || {}).name || k);
    const M = ['gmv', 'ord', 'newc', 'pg'].includes(S6.m) ? S6.m : 'gmv'; const ML = { gmv: 'Sales', ord: 'Orders', newc: 'New customers', pg: 'Partnr GMV' };
    const fmt = (v) => (M === 'gmv' || M === 'pg' ? P.inr(v) : P.num(Math.round(v)));
    const terr = Object.entries(P.groupBy(cur, (r) => key(r.s))).map(([k, rs]) => { const t = P.sum(rs, (r) => tgt(r)[M]); const v = P.sum(rs, M); const pv = P.sum(rs, 'pv'), vd = P.sum(rs, 'vd');
      return { k, name: nm(k), v, t, a: t ? v / t : 0, adh: pv ? vd / pv : 0, conv: vd ? P.sum(rs, 'ord') / vd : 0, aov: P.sum(rs, 'gmv') / Math.max(1, P.sum(rs, 'ord')), rs }; }).sort((x, y) => y.a - x.a);
    const MX = 1.25; const tick = (1 / MX * 100).toFixed(1);
    const terrC = `<section class="card b6-c b6-terr"><div class="b6-h"><h3>Territories</h3><span class="sp"></span><span class="b2-seg">${[['gmv', 'Sales'], ['ord', 'Orders'], ['newc', 'New customers'], ['pg', 'Partnr GMV']].map(([k, l]) => `<button type="button" class="${M === k ? 'on' : ''}" data-act="b6M" data-v="${k}">${l}</button>`).join('')}</span><span class="b2-seg">${[['city', 'City'], ['store', 'Dark store']].map(([k, l]) => `<button type="button" class="${S6.lv === k ? 'on' : ''}" data-act="b6Lv" data-v="${k}">${l}</button>`).join('')}</span></div>
      <div class="b6-rows">${terr.slice().reverse().map((x) => `<div class="b6-row" title=""${esc(x.name)}: ${Math.round(x.a * 100)}% of the ${M === 'pg' ? 'Partnr GMV' : ML[M].toLowerCase()} target"><b class="b6-rn">${esc(x.name)}</b>
        <div class="b6-bul ${x.a >= 1 ? 'g' : x.a >= 0.88 ? 'a' : 'r'}"><i style="width:${(Math.min(x.a, MX) / MX * 100).toFixed(1)}%"></i><u style="left:${tick}%"></u></div>
        <span class="b6-rv"><b class="num">${fmt(x.v)}</b><small> / ${fmt(x.t)}</small></span><span class="b6-pc ${x.a >= 1 ? 'g' : x.a >= 0.88 ? 'a' : 'r'}">${Math.round(x.a * 100)}%</span></div>`).join('')}</div></section>`; /* 23 Dec, Figma: Progress rows in the status colour with the % of target, lowest first */
    // short AI: does following the plan pay, and the weakest territory's reason
    const act = cur.filter((r) => r.days > 0 && r.adh != null);
    const bands = [['Under 70%', (r) => r.adh < 0.7], ['70–90%', (r) => r.adh >= 0.7 && r.adh < 0.9], ['90% and over', (r) => r.adh >= 0.9]].map(([l, f]) => { const xs = act.filter(f); return { l, n: xs.length, v: xs.length ? P.sum(xs, 'gmv') / xs.length : 0, xs }; });
    const lo = bands[0], hi = bands[2]; const ratio = lo.v ? hi.v / lo.v : 0; const w = terr[terr.length - 1]; const cAvg = T.vd ? T.ord / T.vd : 0, cAov = T.ord ? T.gmv / T.ord : 0;
    /* 23 Dec user: Figma approved. The AI card "What beat plans are doing": two insights, each a title, one line of why and one button */
    const wSes = w ? w.rs.filter((r) => r.adh != null).sort((a, b) => a.adh - b.adh).slice(0, 6).map((r) => r.s.id) : [];
    const lvL = S6.lv === 'store' ? 'dark store' : 'city';
    let i2 = null;
    if (w && w.a >= 0.9) i2 = { t: `Every ${lvL} is at 90%+ of its target`, w: `${w.name} is lowest at ${Math.round(w.a * 100)}%.`, b: `<button type="button" class="btn" data-act="b6Open" data-k="${esc(w.k)}">Open ${esc(w.name)}</button>` };
    else if (w) { const aGap = adh ? (adh - w.adh) / adh : 0, cGap = cAvg ? (cAvg - w.conv) / cAvg : 0;
      const why = Math.max(aGap, cGap) < 0.06 ? (w.aov < cAov * 0.95 ? `Its orders are smaller: ${P.inr(w.aov)} against ${P.inr(cAov)} for the team.` : 'It needs more sold on each visit.') : cGap >= aGap ? `Fewer visits turn into orders there: ${P.pct(w.conv)} against ${P.pct(cAvg)} for the team.` : `SEs skip planned visits there: ${P.pct(w.adh)} of the plan followed against ${P.pct(adh)} for the team.`;
      i2 = { t: `${w.name} is lowest at ${Math.round(w.a * 100)}% of target`, w: why, b: `<button type="button" class="btn" data-act="b6Open" data-k="${esc(w.k)}">Open ${esc(w.name)}</button>` }; }
    const i1 = hi.n && lo.n ? { t: `SEs who follow 90%+ of their plan sell ${ratio.toFixed(1)}× more`, w: `than SEs under 70%. ${P.num(lo.n)} SE${lo.n === 1 ? '' : 's'} followed less than 70% ${W === 7 ? 'this week' : 'in the last 30 days'}.`, b: `<button type="button" class="btn" data-act="modal" data-n="b6Ses" data-ses="${lo.xs.map((r) => r.s.id).join(',')}">See the ${P.num(lo.n)} SE${lo.n === 1 ? '' : 's'}</button>` } : null;
    void wSes;
    const aiC = `<section class="cc5 t2-sum t2-sum3 ds-ai-card tf-ai b6-ai2"><div class="t2-s3h"><h3>${ic('sparkle', 20)}What beat plans are doing</h3></div><div class="t2-s3l">${[i1, i2].filter(Boolean).map((x) => `<div class="t2-s3i tf-aii"><span class="tf-ait"><b>${esc(x.t)}</b><span>${esc(x.w)}</span></span>${x.b}</div>`).join('')}</div></section>`;
    // charts
    const kfmt = (v) => (v >= 1000 ? P.inr(v) : '₹' + Math.round(v));
    const c1 = `<section class="card b6-c"><div class="b6-h"><h3>Avg sales per SE by plan followed</h3></div>
      <div class="b6-rk">${bands.slice().reverse().map((b, i) => { const mx = Math.max(1, ...bands.map((x) => x.v)); return `<div class="b6-rkr" title="Plan followed ${esc(b.l.toLowerCase())}: ${P.num(b.n)} SEs, ${P.inr(b.v)} average sales from beats"><span class="b6-rkl">${esc(b.l.replace('70–90%', '70 to 90%'))}</span><span class="b6-rkb"><i class="${i ? '' : 'on'}" style="width:${(b.v / mx * 100).toFixed(1)}%"></i></span><b class="num">${kfmt(b.v)} · ${P.num(b.n)} SEs</b></div>`; }).join('')}</div></section>`; /* 23 Dec, Figma: Ranked rows, not a column chart */
    const wk = []; for (let k = 5; k >= 0; k--) { const a = 1 + k * 7, b = 7 + k * 7; const xs = ses.map((s) => seRes(s, a, b)); const d1 = new Date(D.now); d1.setDate(d1.getDate() - b); const d2 = new Date(D.now); d2.setDate(d2.getDate() - a);
      const f = (d) => `${d.getDate()} ${'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[d.getMonth()]}`; wk.push({ l: f(d1), tl: `${f(d1)} – ${f(d2)}`, v: P.sum(xs, 'ord'), gmv: P.sum(xs, 'gmv'), vd: P.sum(xs, 'vd') }); }
    wk.forEach((x, i) => { x.chg = i ? x.v / Math.max(1, wk[i - 1].v) - 1 : null; x.on = i === wk.length - 1; x.tt = [['Orders', P.num(x.v)], ['Sales', P.inr(x.gmv)], ['Visits that became orders', (x.vd ? Math.round(x.v / x.vd * 100) : 0) + '%']]; });
    const c2 = `<section class="card b6-c"><div class="b6-h"><h3>Weekly orders from beats</h3></div>${document.body.classList.contains('role-vp') ? '' : `<div class="legend b6-leg"><span><i style="background:#2450a3"></i>Latest week</span><span><i style="background:#9fb8ee"></i>Earlier weeks</span></div>`/* 23 Dec user: need a legend here */}${capChart(wk, { fmt: (v) => P.num(Math.round(v)), label: 'Orders from beats per week, last 6 weeks', x: 'Week starting' })}</section>`;
    // SEs: names only; a reason for the push list
    const ranked = act.slice().sort((a, b) => b.gmv - a.gmv); const top = ranked.slice(0, 5); const low = ranked.slice(-5).reverse();
    const reason = (r) => { const c = r.vd ? r.ord / r.vd : 0; const aov = r.ord ? r.gmv / r.ord : 0;
      if (r.adh < 0.75) return 'Skips planned visits'; if (c < cAvg * 0.85) return 'Few visits turn into orders'; if (aov < cAov * 0.85) return 'Small orders'; return 'Low sales from beats'; };
    const acts = (s) => `<span class="t2-acts" data-stop="1"><button type="button" class="t2-ib" data-act="call" data-se="${s.id}" title="Call ${esc(first(s))}" aria-label="Call ${esc(first(s))}">${ic('phone', 15)}</button><button type="button" class="t2-ib" data-act="modal" data-n="nudge" data-ses="${s.id}" title="Nudge ${esc(first(s))}" aria-label="Nudge ${esc(first(s))}">${ic('send', 15)}</button></span>`;
    const c4 = `<div class="c5-row b6-two"><section class="card b6-c"><div class="b6-h"><h3>Top SEs on beats</h3></div><div class="b6-sel">${top.map((r) => `<div class="b6-se b6-se2">${who(r.s, esc(P.storeName(r.s.store).replace(/ \(.*\)/, '')))}<span class="b6-why">Sales from beats · ${P.inr(r.gmv)}</span><span class="t2-acts" data-stop="1"><button type="button" class="t2-ib" data-act="call" data-se="${r.s.id}" title="Call ${esc(first(r.s))}" aria-label="Call ${esc(first(r.s))}">${ic('phone', 15)}</button><button type="button" class="t2-ib" data-act="tmThanks" data-se="${r.s.id}" title="Send appreciation to ${esc(first(r.s))}" aria-label="Send appreciation">${ic('send', 15)}</button></span></div>`).join('')}</div></section>
      <section class="card b6-c"><div class="b6-h"><h3>SEs who need a push</h3></div><div class="b6-sel">${low.map((r) => `<div class="b6-se b6-se2">${who(r.s, esc(P.storeName(r.s.store).replace(/ \(.*\)/, '')))}<span class="b6-why">${reason(r)}</span>${acts(r.s)}</div>`).join('')}</div></section></div>`;
    const winSw = `<span class="b2-seg b6-win">${[[7, 'Last 7 days'], [30, 'Last 30 days']].map(([k, l]) => `<button type="button" class="${W === k ? 'on' : ''}" data-act="b6Win" data-v="${k}">${l}</button>`).join('')}</span>`;
    return `<div class="b6"><div class="b6-top"><span class="sp"></span>${winSw}</div>
      ${kpis}<div class="b6-tr">${aiC}${terrC}</div><div class="c5-row b6-two">${c1}${c2}</div>${c4}</div>`;
  }
  function xtraVisits(sid) {
    const xs = intsToday({ id: sid }).filter((i) => i.type === 'visit' && !i.beat).sort((a, b) => (a.time < b.time ? -1 : 1));
    const loc = (m) => (m && m.store ? P.storeName(m.store).replace(/ \(.*\)/, '') : '');
    const tone = (o) => (o === 'Order placed' ? 'pos' : o === 'Shop closed' || o === 'Not interested' ? 'warn' : o === 'In progress' ? 'info' : '');
    const rows = xs.map((i) => { const m = D.mechById[i.mech] || { name: i.mech }; const o = ordOf(i);
      return `<div class="bp-st done b2-xv" data-act="go" data-href="${P.L.int(i.id)}"><span class="n">${ic('pin', 13)}</span><div class="m"><div class="t"><a href="${P.L.mech(i.mech)}" data-stop="1"><b>${esc(m.name)}</b></a></div>
        <div class="d"><span>${esc(loc(m))}</span><span class="num">${esc(i.time)}</span><span class="num">${i.dur} min</span>${o ? `<span>Order <b class="num">${P.inr(o.amount)}</b></span>` : ''}</div><div class="o"><a href="${P.L.int(i.id)}" data-stop="1">Visit record</a></div></div>
        <div class="r"><span class="bx-pill ${tone(i.outcome)}">${esc(i.outcome)}</span></div></div>`; }).join('');
    const nO = xs.filter((i) => ordOf(i)).length;
    return `<section class="card bp-list b2-xvc"><div class="bx-th bp-lh"><div><h3 title="Visits outside today’s beat plan. They do not count in plan adherence.">Additional visits</h3></div><span class="sp"></span>${xs.length ? `<span class="muted small"><b class="num">${xs.length}</b> visit${xs.length === 1 ? '' : 's'} · <b class="num">${nO}</b> with an order</span>` : ''}</div>
      <div class="bp-stl">${rows || '<div class="bp-none">No visits outside the plan today</div>'}</div></section>`;
  }
  P.css('.bp section.b2-xvc .bp-lh>div{display:flex;flex-direction:column;gap:2px}.bp .b2-xv{cursor:pointer}.bp .b2-xv:hover{background:#f4f7fe}.bp .b2-xv .n{background:#eef3fd;color:#163a7f}.bp .b2-xvc .bp-none{padding:14px 20px;font-size:12.5px;color:#6b7385}');
  const orig = rc.render;
  rc.render = function (R) {
    let h = orig.apply(this, arguments);
    if (R && R.q && R.q.open && (P.modals[R.q.open] || (P.drawers || {})[R.q.open]) && P.S.__b2open !== R.hash) { P.S.__b2open = R.hash; const n = R.q.open; setTimeout(() => { P.S.modal = { n }; P.render(); }, 0); }
    if (R && R.arg) { // the SE's plan page: Back at the top left, beside the name (18 Nov user: "everywhere it should be at the top left")
      h = h.replace('<div class="bp-idl">', `<div class="bp-idl"><a class="b4-back" href="#/beat?tab=execution" aria-label="Back to Beat Plans" title="Back to Beat Plans">${ic('left', 16)}</a>`);
      // 21 Dec user: "remove this completely" · the warning strip and the four number cards are gone (Activity on the SE page has them);
      // the reasons behind the plan sit at the end of the SE's Activity tab (P.bpWhy)
      h = h.replace(/<div class="bp-bhl[^"]*"[^>]*><i><\/i><b>[^<]*<\/b><span>[^<]*<\/span><\/div>/, '');
      // 23 Nov brief: Additional Visits · visits the SE logged today outside the assigned beat (no beat id), listed apart from the
      // planned stops. Read from the same visit records; plan adherence and planned-vs-actual are unchanged.
      { const l0 = h.indexOf('<section class="card bp-list'); const l1 = l0 > 0 ? blockEnd(h, l0, 'section') : -1; if (l1 > l0) h = h.slice(0, l1) + xtraVisits(R.arg) + h.slice(l1); }
      // the visit sequence repeats Today's visits and calls: removed, so the map gets the full width
      { const vi = h.indexOf('<div class="bp-vs'); if (vi > 0) { const ve = blockEnd(h, vi, 'div'); if (ve > vi) h = h.slice(0, vi) + h.slice(ve); } }
      return h; }
    try {
      // tabs and CTAs in Title Case (18 Nov user)
      h = h.replace(/>Today’s execution</g, '>Today’s Execution<').replace(/>Beat plans</g, '>Beat Plans<').replace(/>Dark store coverage</g, '>Beat Plan Results<').replace(/View all beat plans/g, 'View All Beat Plans');
      const tab = (R && R.q && R.q.tab) || 'execution';
      if (LIVE() && (tab === 'execution' || tab === 'plans')) {
        // Today's Beats: the plans tab renders the same merged view; the directory is read once to share its columns and counts
        if (tab === 'plans') h = orig.call(this, Object.assign({}, R, { q: Object.assign({}, R.q, { tab: 'execution' }) }));
        const ph = orig.call(this, Object.assign({}, R, { q: Object.assign({}, R.q, { tab: 'plans', cal: null }) }));
        if (tab === 'execution') h = orig.apply(this, arguments); // re-render so the execution table uses the captured plan columns
        h = h.replace(/<a role="tab" class="[^"]*" aria-selected="[^"]*" href="#\/beat\?tab=plans">[^<]*<\/a>/, '').replace(/(<a role="tab" class=")([^"]*)(" aria-selected="[^"]*" href="#\/beat\?tab=execution">)[^<]*<\/a>/, '$1on$3Today’s Beats</a>');
        void plansStrip; void ph; /* 11 Dec user: plan progress now sits on top of the day card */
        h = h.replace(/<h3>Field Activity<\/h3>/g, '<h3>Today’s Beat Execution</h3>');
        /* View All Beat Plans moved to the page header (rc.actions) */
        h = h.replace('<div class="r-team bx">', '<div class="r-team bx b2v">');
      }
      if (tab === 'coverage') { // 19 Nov: Beat Plan Results has its own period; today's table only on Today
        if (LIVE() && !PLC) orig.call(this, Object.assign({}, R, { q: Object.assign({}, R.q, { tab: 'plans', cal: null }) })); // planned calls come from the plan directory's columns
        h = h.replace(/<a role="tab" class="[^"]*" aria-selected="[^"]*" href="#\/beat\?tab=plans">[^<]*<\/a>/, '').replace(/(<a role="tab" class="[^"]*" aria-selected="[^"]*" href="#\/beat\?tab=execution">)[^<]*<\/a>/, '$1Today’s Beats</a>');
        const ba = h.indexOf('<div class="bx-body">'); const be = ba > 0 ? blockEnd(h, ba, 'div') : -1;
        if (be > ba) h = h.slice(0, ba) + `<div class="bx-body">${results()}${LIVE() ? territory() : ''}</div>` + h.slice(be); /* 19 Nov user: results first, today's table below */
        h = h.replace(/(href="#\/beat\?tab=coverage">)[^<]*</, '$1Beat Plan Results<').replace('<div class="r-team bx">', '<div class="r-team bx b2v">');
      }
      if (tab === 'coverage') { h = swap(h, '<div class="c5-row tm-kpis6 bx-kpis">', 'div', ''); h = swap(h, '<section class="card bx-iss">', 'section', ''); }
      // 24 Nov user: the Last 7 / Last 30 days toggle sits on the tab line
      if (tab === 'coverage') { const m = h.match(/<div class="b6-top"><span class="sp"><\/span>(<span class="b2-seg b6-win">[\s\S]*?<\/span>)<\/div>/); if (m) { const i = h.indexOf('</nav>'); if (i > 0) { h = h.replace(m[0], ''); const j = h.indexOf('</nav>'); h = h.slice(0, j) + `<span class="tabs-end">${m[1]}</span>` + h.slice(j); } } } // 19 Nov user: Results shows only its own KPIs
      else if (LIVE()) {
        const d = data();
        h = swap(h, '<div class="c5-row tm-kpis6 bx-kpis">', 'div', dayBlock(d)); void kpis; /* 11 Dec user: one day card replaces the KPI row and the plans strip */
        h = swap(h, '<section class="card bx-iss">', 'section', overdue(d));
      }
      h = h.replace(/>Today’s execution</g, '>Today’s Execution<').replace(/>Beat plans</g, '>Beat Plans<').replace(/>Dark store coverage</g, '>Beat Plan Results<').replace(/View all beat plans/g, 'View All Beat Plans');
    } catch (e) { console.error(e); }
    return h;
  };
})();

/* ===== Phase 4 (18 Nov user): View All Beat Plans calendar, the SE's day plan, Set Focus =====
   · calendar: the status sits on the right of each day, a chevron shows a day opens its plans, Day / Week / Month switch,
     past days open too (what was done that day, from the visit and call records)
   · Back sits at the top left beside the title; the date is shown once (the day switcher, on the right)
   · SE / Visits / Calls / Key targets evenly spaced
   · the SE's day: one vertical timeline (green line) with the distance between stops, and per stop: time · place · goal tag ·
     target order · last visited. Calls: time · purpose tag · place · last called · typical order. Explanations removed.
   · plans not rolled out yet carry "Set Focus": a campaign goes straight to the plan; a product / offer goes to SEP / VP for approval */
(function () {
  'use strict';
  const P = window.P, D = window.PD; if (!P || !D || !P.modals || !P.modals.bxCal || P.modals.bxCal._b4) return;
  const esc = P.esc; const ic = (n, s = 14) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px" `);
  const X4 = (P.S.b4 = P.S.b4 || { cv: 'month', focus: {} });
  const calOrig = P.modals.bxCal;
  const cal = () => P.S.modal && P.S.modal.n === 'bxCal' ? (window.__bxCal || null) : null; void cal;
  const dname = (k) => { const d = new Date(D.now); d.setDate(d.getDate() + k); return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); };
  const sw = (cv) => `<span class="b2-seg b4-cv" role="group" aria-label="Calendar view">${[['day', 'Day'], ['week', 'Week'], ['month', 'Month']].map(([k, l]) => `<button type="button" class="${cv === k ? 'on' : ''}" data-act="b4Cv" data-v="${k}">${l}</button>`).join('')}</span>`;
  P.A.b4Cv = (d) => { X4.cv = d.v; if (d.v === 'day') P.A.bxCalDate({ k: 0 }); else P.A.bxCalHome(); };
  const back = (act, extra) => `<button type="button" class="b4-back" data-act="${act}" ${extra || ''} aria-label="Back">${ic('left', 16)}</button>`;
  const mechByName = (s, name) => (s.mechs || []).map((id) => D.mechById[id]).find((m) => m && m.name === name) || Object.values(D.mechById).find((m) => m.name === name) || {};
  const seeded = (k) => (D.seeded ? D.seeded(k) : Math.random);
  // distance between two stops, from the customers' map positions (sample geometry: ~0.12 km per map unit, 0.3 km minimum)
  const km = (a, b) => { const pa = a && (a.pos || a.ll), pb = b && (b.pos || b.ll); if (!pa || !pb) return null; return Math.max(0.3, Math.hypot((pa.x || 0) - (pb.x || 0), (pa.y || 0) - (pb.y || 0)) * 0.12); };
  const GOAL = (k) => ({ Reactivation: 'react', 'First order': 'first', 'Repeat order': 'repeat', 'Partnr brand switch': 'partnr', 'New product line': 'line', Introduction: 'intro' })[k] || 'other';
  const ago = (d) => (d == null ? '—' : d === 0 ? 'Today' : d === 1 ? 'Yesterday' : d + ' days ago');

  // past days: what was actually done, from the visit and call records
  function pastDay(k) { const day = -k; const ses = P.ses();
    const rows = ses.map((s) => { const its = (D.interactions || []).filter((i) => i.se === s.id && i.day === day); return { s, v: its.filter((i) => i.type === 'visit'), c: its.filter((i) => i.type === 'call'), o: its.filter((i) => i.order).length }; }).filter((r) => r.v.length + r.c.length).sort((a, b) => b.v.length - a.v.length);
    return rows; }
  function pastSe(s, k) { const its = (D.interactions || []).filter((i) => i.se === s.id && i.day === -k).sort((a, b) => a.time.localeCompare(b.time));
    return its.map((i) => { const m = D.mechById[i.mech] || {}; return `<div class="b4-st done"><span class="b4-tt">${esc(i.time)}</span><div class="b4-sb"><div class="b4-sl"><b>${esc(m.name || i.mech)}</b><span class="b4-tag ${i.type === 'call' ? 'call' : 'other'}">${i.type === 'call' ? 'Call' : 'Visit'}</span><span class="b4-tag ${i.order ? 'ok' : 'mute'}">${esc(i.outcome || '—')}</span></div></div></div>`; }).join(''); }

  // SE day: rebuild the stop list from the plan's rows as a timeline with distances
  function timeline(s, html, calls, k) {
    const items = []; const re = /<div class="bx-cal-v"><span class="tt">([^<]*)<\/span><div class="m"><div class="t"><b>([^<]*)<\/b>([\s\S]*?)<\/div><div class="w">([\s\S]*?)<\/div><\/div><\/div>/g; let m;
    while ((m = re.exec(html))) items.push({ t: m[1], name: P.esc ? m[2] : m[2], prio: /Priority/.test(m[3]), w: m[4] });
    if (!items.length) return null; const r = seeded('b4' + s.id + k);
    // 18 Nov user: the planned-visits style (subtle grey line, primary-colour circles), no distances,
    // and a table-style row of stacked cells: label above, value below
    const cell = (l, v) => `<div class="b4-cl"><span>${l}</span><b>${v}</b></div>`;
    const out = items.map((it) => { const mm = mechByName(s, it.name.replace(/&amp;/g, '&'));
      if (calls) { const why = it.w.replace(/<[^>]+>/g, ''); const tag = /order is due|reorder/i.test(why) ? ['Reorder', 'repeat'] : /lapsed|win-back/i.test(why) ? ['Win-back', 'react'] : ['Check-in', 'other'];
        return `<div class="b4-st"><span class="b4-tt">${esc(it.t)}</span><div class="b4-row">${cell('Place', it.name)}${cell('Purpose', `<span class="b4-tag ${tag[1]}">${tag[0]}</span>`)}${cell('Last called', ago(Math.floor(r() * 20) + 2))}${cell('Typical order', P.inr(mm.aov || 0))}</div></div>`; }
      const goal = (it.w.match(/<span class="k">([^<]*)<\/span>/) || [])[1] || 'Visit';
      const tgt = Math.round(((mm.aov || 2400) * (goal === 'Reactivation' ? 1.4 : goal === 'First order' ? 0.8 : 1)) / 10) * 10;
      return `<div class="b4-st ${it.prio ? 'pr' : ''}"><span class="b4-tt">${esc(it.t)}</span><div class="b4-row">${cell('Place', it.name + (it.prio ? ' <span class="b4-tag pri">Priority</span>' : ''))}${cell('Target order', P.inr(tgt))}${cell('Goal', `<span class="b4-tag ${GOAL(goal)}">${esc(goal)}</span>`)}${cell('Last visited', ago(mm.lastVisitDays))}</div></div>`; }).join('');
    return `<div class="b4-tl ${calls ? 'calls' : ''}">${out}</div>`;
  }

  P.modals.bxCal = function () {
    const c = (window.PDX_CAL = null, P.S.b4c) || null; void c;
    const st = (P.S.__bxCal = P.S.__bxCal || {}); void st;
    const o = calOrig.apply(this, arguments) || {}; const cv = X4.cv || 'month';
    const isMonth = /bx-cal-m/.test(o.body || ''), isDate = /bx-cal-s2/.test(o.body || ''), isSe = /bx-cal-d/.test(o.body || '');
    try {
      if (isMonth) {
        // month: past days open too; status on the right with a chevron; Day / Week / Month
        let b = o.body.replace(/<span class="cd past"><span class="dn">(\d+)<\/span><\/span>/g, (m0, dd) => { const k = +dd - new Date(D.now).getDate(); return `<button type="button" class="cd pl past" data-act="bxCalDate" data-k="${k}" title="See what was done"><span class="dn">${dd}</span><span class="vc-tag mute">Done</span></button>`; });
        b = b.replace(/(<button type="button" class="cd pl[^"]*"[^>]*>[\s\S]*?<\/span>)(<\/button>)/g, `$1<span class="b4-chev">${ic('right', 13)}</span>$2`);
        if (cv === 'week') { // this week, Monday to Sunday, from the month cells
          const cells = []; const re = /<button type="button" class="cd pl( td| past)?[^"]*" data-act="bxCalDate" data-k="(-?\d+)"(?: title="([^"]*)")?>/g; let m; while ((m = re.exec(b))) cells.push({ k: +m[2], t: m[3] || '', past: m[1] === ' past' });
          const now = new Date(D.now); const dow = (now.getDay() + 6) % 7; const wk = Array.from({ length: 7 }, (_, i) => i - dow);
          const wd0 = new Date(D.now); wd0.setDate(wd0.getDate() + wk[0]); const wd6 = new Date(D.now); wd6.setDate(wd6.getDate() + wk[6]); const isoW = (() => { const t = new Date(Date.UTC(wd0.getFullYear(), wd0.getMonth(), wd0.getDate())); const dn = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dn); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y0) / 864e5 + 1) / 7); })();
          const wkHead = `<div class="b4-wkh"><b>Week ${isoW}</b><span>${wd0.getDate()} ${wd0.toLocaleDateString('en-GB', { month: 'short' })} to ${wd6.getDate()} ${wd6.toLocaleDateString('en-GB', { month: 'short' })}</span></div>`;
          b = wkHead + `<div class="b4-wk">${wk.map((k) => { const cl = cells.find((x) => x.k === k); const d = new Date(D.now); d.setDate(d.getDate() + k);
            const lab = `<span class="b4-wd"><b>${d.toLocaleDateString('en-GB', { weekday: 'short' })}, ${d.getDate()} ${d.toLocaleDateString('en-GB', { month: 'short' })}</b></span>`;
            if (!cl) return `<div class="b4-wc off">${lab}<span class="b4-ws">Weekly off</span></div>`;
            return `<button type="button" class="b4-wc ${k === 0 ? 'td' : ''}" data-act="bxCalDate" data-k="${k}">${lab}<span class="b4-ws">${esc(k < 0 ? 'Completed plan' : cl.t || 'Planned')}</span><span class="vc-tag ${k < 0 ? 'mute' : 'pos'}">${k < 0 ? 'Done' : 'Planned'}</span>${ic('right', 13)}</button>`; }).join('')}</div>`;
        }
        if (cv !== 'week') { // 23 Dec · Figma "Beat · Calendar month": card per day, number then tag, Done green, Planned grey, Today blue, no chevrons or hatching
          b = b.replace(/<span class="b4-chev">[\s\S]*?<\/span>(<\/button>)/g, '$1')
            .replace(/<span class="vc-tag mute">Not planned yet<\/span>/g, '<span class="b6-np">Not planned yet</span>')
            .replace(/<span class="vc-tag mute">Done<\/span>/g, '<span class="vc-tag pos">Done</span>')
            .replace(/<span class="dn"><em>Today<\/em>(\d+)<\/span><span class="vc-tag pos">Planned<\/span>/, '<span class="dn">$1</span><span class="vc-tag info">Today</span>')
            .replace(/<span class="vc-tag pos">Planned<\/span>/g, '<span class="vc-tag mute">Planned</span>')
            .replace('class="bx-cal bx-cal-m"', 'class="bx-cal bx-cal-m b6-cal"');
          o.sub = 'Done days, today, and the next 14 days the AI has planned. Open a day to see each SE’s plan.';
        }
        o.title = `<span class="b4-ttl">${o.title}${sw(cv)}</span>`; o.body = b;
      }
      if (isDate) {
        const km = (o.body.match(/data-act="bxCalDate"[^>]*data-k="(-?\d+)"[^>]*aria-label="Next day"/) || [])[1]; const k = km != null ? +km - 1 : 0;
        o.body = o.body.replace(/<button type="button" class="btn sm" data-act="bxCalHome">[\s\S]*?Back<\/button>/, '');
        o.title = `<span class="b4-ttl">${back('bxCalHome')}${o.title}${sw(cv === 'month' || cv === 'week' ? 'day' : cv)}</span>`;
        if (k >= 1) { const f = (X4.dayFocus || {})[k]; // a focus day for chosen dark stores or cohorts, a day ahead (client, 12 Nov)
          o.body = o.body.replace('<div class="bx-cal-top">', `<div class="bx-cal-top"><span class="b4-tr"><button type="button" class="btn sm primary b4-focus" data-act="modal" data-n="b4Focus" data-k="${k}" data-day="1">${ic('flag', 14)}${f ? 'Edit focus' : 'Set focus for this day'}</button></span>${f ? `<span class="b4-fset" title="${esc(f)}">${esc(f)}</span>` : ''}`); }
      }
      if (isSe) {
        const kk = (o.body.match(/data-act="bxCalDay" data-se="(SE-\d+)" data-k="(-?\d+)"[^>]*aria-label="Next day"/) || []); const se = kk[1]; const k = kk[2] != null ? +kk[2] - 1 : 0; const s = D.seById[se];
        o.body = o.body.replace(/<button type="button" class="btn sm" data-act="bxCalBack">[\s\S]*?Back<\/button>/, '').replace(/<p class="note">[\s\S]*?<\/p>/, '');
        o.title = `<span class="b4-ttl">${back('bxCalBack')}${o.title}</span>`;
        if (s) {
          const calls = /data-act="bxCalVw" data-v="calls"[^>]*class="[^"]*on|class="on"[^>]*data-act="bxCalVw" data-v="calls"/.test(o.body) || (P.S && X4 && false);
          const lm = o.body.match(/<div class="bx-cal-l">([\s\S]*)<\/div>\s*<\/div>\s*$/);
          const lst = o.body.slice(Math.max(0, o.body.indexOf('<div class="bx-cal-l">'))); const isCalls = /bx-cal-v/.test(lst) && !/<span class="k">/.test(lst); // call rows carry no goal label
          void calls; void lm;
          const li = o.body.indexOf('<div class="bx-cal-l">');
          if (li > 0) { const tail = o.body.slice(li); const t = timeline(s, tail, isCalls, k); if (t) { const end = tail.lastIndexOf('</div></div>'); o.body = o.body.slice(0, li) + t + (end > 0 ? '' : ''); o.body += '</div>'; } }
          // plans not rolled out yet (tomorrow onwards): Set Focus
          if (k >= 1) { const f = (X4.focus || {})[s.id + ':' + k];
            o.body = o.body.replace('<div class="bx-cal bx-cal-d"><div class="bx-cal-top">', `<div class="bx-cal bx-cal-d"><div class="bx-cal-top"><span class="b4-tr"><button type="button" class="btn sm primary b4-focus" data-act="modal" data-n="b4Focus" data-se="${s.id}" data-k="${k}">${ic('flag', 14)}${f ? 'Edit focus' : 'Set focus'}</button></span>${f ? `<span class="b4-fset" title="${esc(f)}">${esc(f)}</span>` : ''}`); }
        }
      }
    } catch (e) { console.error(e); }
    /* 3 Dec user: standard dates (Wed, 11 Nov); the day view has no back button, no date in the title and no sub text */
    const std = (t) => String(t || '').replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun) (\d{1,2} [A-Z][a-z]{2,8})\b/g, '$1, $2');
    if (isDate) { o.title = String(o.title).replace(/<button type="button" class="b4-back"[^>]*>[\s\S]*?<\/button>/, '').replace(/ · (Mon|Tue|Wed|Thu|Fri|Sat|Sun)[^<]*/, ''); o.sub = ''; }
    o.title = std(o.title); o.body = std(o.body);
    return o;
  };
  P.modals.bxCal._b4 = 1;
  // past days: the month's past dates open a list of SEs with what they did; an SE opens their visits and calls of that day
  const calDate0 = P.A.bxCalDate; const calDay0 = P.A.bxCalDay;
  P.A.bxCalDate = (d) => { if (+d.k < 0) { P.S.modal = { n: 'b4Past', k: +d.k }; return; } return calDate0(d); };
  P.A.bxCalDay = (d) => { if (+d.k < 0) { P.S.modal = { n: 'b4Past', k: +d.k, se: d.se }; return; } return calDay0(d); };
  P.A.b4PastBack = (d) => { if (d.se) P.S.modal = { n: 'b4Past', k: +d.k }; else { P.S.modal = { n: 'bxCal' }; P.A.bxCalHome(); } };
  P.modals.b4Past = (m) => { const k = +m.k;
    if (m.se && D.seById[m.se]) { const s = D.seById[m.se];
      return { wide: 1, title: `<span class="b4-ttl">${back('b4PastBack', `data-k="${k}"`)}${esc(s.name)} · ${esc(dname(k))}<span class="b4-dnav"><button type="button" class="btn sm icon" data-act="bxCalDay" data-se="${s.id}" data-k="${k - 1}" ${k <= -7 ? 'disabled' : ''} aria-label="Previous day">${ic('left', 14)}</button><button type="button" class="btn sm icon" data-act="bxCalDay" data-se="${s.id}" data-k="${k + 1}" aria-label="Next day">${ic('right', 14)}</button></span></span>`, /* 24 Nov user: step through past and coming days for this SE */ sub: esc(P.storeName(s.store).replace(/ \(.*\)/, '')), body: `<div class="b4-tl">${pastSe(s, k) || P.empty('Nothing recorded that day', '', 'calendar')}</div>` }; }
    const rows = pastDay(k);
    // 1 Dec user: a day nobody worked (Sunday off) says so instead of an empty table
    if (!rows.length) return { title: `<span class="b4-ttl">${back('b4PastBack')}Beat plans · ${esc(dname(k))}</span>`, sub: '', body: P.empty(/^Sun/.test(dname(k)) ? 'Sunday is the weekly off' : 'No beats on this day', /^Sun/.test(dname(k)) ? 'No beats were planned, so there is nothing to review.' : 'No SE had a beat plan this day.', 'calendar') };
    return { wide: 1, title: `<span class="b4-ttl">${back('b4PastBack')}Beat plans · ${esc(dname(k))}</span>`, sub: `${P.num(rows.length)} SEs worked · completed plan, read only`,
      body: `<div class="bx-cal bx-cal-s2"><div class="sl"><div class="sh"><span>SE</span><span>Visits</span><span>Calls</span><span>Orders</span></div>${rows.map((r) => `<button type="button" class="bx-cal-sr" data-act="bxCalDay" data-se="${r.s.id}" data-k="${k}"><span class="se">${P.av(r.s.name, r.s.photo, 'sm')}<span><b>${esc(r.s.name)}</b><i>${esc(P.storeName(r.s.store).replace(/ \(.*\)/, ''))}</i></span></span><span class="n"><b>${P.num(r.v.length)}</b></span><span class="n"><b>${P.num(r.c.length)}</b></span><span class="tg"><span>${P.num(r.o)} orders</span></span>${ic('right', 14)}</button>`).join('')}</div></div>` }; };

  // Set Focus for a plan not rolled out yet
  P.modals.b4Focus = (m) => { const s = D.seById[m.se]; const k = +m.k; const f = (P.S.b4f = P.S.b4f || { t: 'camp' });
    const camps = (D.campaigns || []).filter((c) => c.status === 'Active' || c.status === 'Upcoming');
    const all = (D.skus || []).slice().sort((x, y) => String(x.name).localeCompare(String(y.name)));
    const day = m.day === '1' || m.day === 1;
    const stores = [...new Set(P.ses().map((x) => x.store))]; const cohs = ['Yellow', 'Orange', 'Blue', 'Green'];
    const dlab = (j) => { const d = new Date(D.now); d.setDate(d.getDate() + j); return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^(\w+) /, '$1, '); };
    const dayPick = `<label class="b4-fl"><span>Day</span><select id="b4-day" class="inp">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((j) => `<option value="${j}" ${j === k ? 'selected' : ''}>${esc(dlab(j))}</option>`).join('')}</select></label>`;
    const scope = day ? `<label class="b4-fl"><span>For</span><select id="b4-scope" class="inp"><option value="all">All SEs with a plan</option><optgroup label="Dark store">${stores.map((x) => `<option value="s:${esc(x)}">${esc(P.storeName(x).replace(/ \(.*\)/, ''))}</option>`).join('')}</optgroup><optgroup label="Cohort">${cohs.map((x) => `<option value="c:${x}">${x} cohort</option>`).join('')}</optgroup></select></label>` : '';
    const seg = `<span class="b2-seg b4-cv" role="group" aria-label="Focus type">${[['camp', 'Campaign'], ['offer', 'Product / offer'], ['custom', 'Custom']].map(([id, l]) => `<button type="button" class="${f.t === id ? 'on' : ''}" data-act="b4Ft" data-v="${id}">${l}</button>`).join('')}</span>`;
    const letters = [...new Set(all.map((x) => String(x.name)[0].toUpperCase()))];
    const body = f.t === 'camp' ? `<label class="b4-fl"><span>Campaign</span><select id="b4-camp" class="inp">${camps.map((c) => `<option value="${esc(c.id)}">${esc(c.name)} · ${esc(c.status)}</option>`).join('')}</select></label><p class="b4-fn">${ic('check', 13)}Goes straight to the plan, no approval needed.</p>`
      : f.t === 'offer' ? `<label class="b4-fl"><span>Product</span><select id="b4-sku" class="inp">${letters.map((L) => `<optgroup label="${L}">${all.filter((x) => String(x.name)[0].toUpperCase() === L).map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</optgroup>`).join('')}</select></label><label class="b4-fl"><span>Offer</span><input id="b4-offer" class="inp" placeholder="For example: 5% off on 6+ units"></label><p class="b4-fn">${ic('send', 13)}Needs SEP / VP approval before the plan changes.</p>`
      : `<label class="b4-fl"><span>Focus</span><input id="b4-custom" class="inp" placeholder="For example: Pitch the display kit at every Gold shop"></label><p class="b4-fn">${ic('check', 13)}Goes straight to the plan, no approval needed.</p>`;
    return { title: day ? 'Set focus' : `Set focus · ${esc(s ? s.name : '')}`, sub: 'The AI rebuilds the chosen plans around it.',
      body: `<div class="b4-fo">${seg}${day ? dayPick : `<label class="b4-fl"><span>Day</span><span class="b4-dl">${esc(dlab(k))}</span></label>`}${scope}${body}</div>`,
      foot: `<div class="t2-mf"><button type="button" class="btn primary" data-act="b4FocusGo" data-se="${esc(m.se || '')}" data-k="${k}" data-day="${day ? 1 : ''}">${f.t === 'offer' ? 'Send for approval' : 'Apply to plan'}</button></div>` }; };
  P.A.b4Ft = (d) => { (P.S.b4f = P.S.b4f || {}).t = d.v; };
  P.A.b4FocusGo = (d) => { const f = P.S.b4f || { t: 'camp' }; const s = D.seById[d.se]; let k = +d.k; try { const dv = document.getElementById('b4-day'); if (dv) k = +dv.value; } catch (e0) { /* headless */ } let label = '';
    try { if (f.t === 'custom') { const tx = (document.getElementById('b4-custom').value || '').trim(); label = 'Custom focus · ' + (tx || 'set by you'); } else if (f.t === 'camp') { const id = document.getElementById('b4-camp').value; const c = (D.campaigns || []).find((x) => x.id === id); label = 'Campaign focus · ' + (c ? c.name : id); }
      else { const id = document.getElementById('b4-sku').value; const x = (D.skus || []).find((y) => y.id === id); const of = (document.getElementById('b4-offer').value || '').trim(); label = 'Product focus · ' + (x ? x.name : id) + (of ? ' · ' + of : '') + ' · awaiting SEP / VP approval'; } } catch (e) { label = f.t === 'camp' ? 'Campaign focus' : 'Product focus · awaiting approval'; }
    if (d.day) { let who = 'All SEs'; try { const v = document.getElementById('b4-scope').value; who = v === 'all' ? 'All SEs' : v.startsWith('s:') ? P.storeName(v.slice(2)).replace(/ \(.*\)/, '') : v.slice(2) + ' cohort'; } catch (er) { /* headless */ }
      (X4.dayFocus = X4.dayFocus || {})[k] = who + ' · ' + label;
      P.toast(f.t !== 'offer' ? `Focus day set for ${who} on ${dname(k)}. The AI rebuilds those plans.` : 'Sent to SEP / VP for approval. You’ll be notified when it’s decided.', { icon: f.t !== 'offer' ? 'check' : 'send' });
      P.S.modal = { n: 'bxCal' }; P.A.bxCalDate({ k: String(k) }); return; }
    (X4.focus = X4.focus || {})[d.se + ':' + k] = label;
    P.toast(f.t === 'camp' ? `Focus set for ${s ? s.name.split(' ')[0] : 'the SE'} on ${dname(k)}. The AI adds it to the plan.` : 'Sent to SEP / VP for approval. You’ll be notified when it’s decided.', { icon: f.t === 'camp' ? 'check' : 'send' });
    P.S.modal = { n: 'bxCal' }; P.A.bxCalDay({ se: d.se, k: String(k) }); };
  P.C.b4Sc = (v) => { (P.S.b4f = P.S.b4f || {}).sc = v; };
  /* 11 Dec user: plan-status bar as thick as the other stacked bars (20px, 2px corners); time columns */
  P.css(`body .app.app.r-beat #main .bx-gbar:not(#a):not(#b):not(#c){height:16px!important;border-radius:2px!important}
  body .app.app.r-beat #main .bx-gbar > span[style*="9db7ec"]:not(#a){background:linear-gradient(90deg,#d3defa,#9db7ec)!important}
  body .app.app.r-beat #main .bx-gbar > span[style*="efa266"]:not(#a){background:linear-gradient(90deg,#f9cfa6,#efa266)!important}
  body .app.app.r-beat #main .bx-gbar > span[style*="e07a72"]:not(#a){background:linear-gradient(90deg,#f3bcb6,#e3827a)!important}
  body .app.app.r-beat #main .bx-gbar > span[style*="c4ccd9"]:not(#a){background:linear-gradient(90deg,#e3e7ef,#c3cad6)!important}
  body .app.app.r-beat #main .bx-gbar > span[style*="5cb88e"]:not(#a),body .app.app.r-beat #main .bx-gbar > span[style*="2fa36b"]:not(#a),body .app.app.r-beat #main .bx-gbar > span[style*="17895c"]:not(#a){background:linear-gradient(90deg,#a3dcc0,#5cb88e)!important}
  body .app.r-beat .b2-tm{font:500 13px/18px Geist,Inter,sans-serif;color:#14224a;white-space:nowrap}body .app.r-beat .b2-tm.late{color:#a35a00}
  body .app.r-beat .b2-open{font:500 12.5px/18px Inter,sans-serif;color:#17895c;white-space:nowrap}body .app.r-beat .b2-onb{display:block;font:400 12px/16px Inter,sans-serif;color:#a35a00;white-space:nowrap}
  body .app.r-beat .main .b2-s{margin-right:12px}
  body .app.r-beat .b2-dash{color:#8a93a8;white-space:nowrap}
  body .app.app.r-beat #main #tbl-bx-exec table.t:not(#a):not(#b){width:100%!important;min-width:1040px!important}
  body .app.app.r-beat #main #tbl-bx-exec table.t :is(th,td):not(#a):not(#b){padding-left:14px!important;padding-right:14px!important}
  body .app.app.r-beat #main #tbl-bx-exec table.t thead th:not(#a):not(#b):not(#c){white-space:nowrap!important;line-height:16px!important;vertical-align:middle}`);
})();
