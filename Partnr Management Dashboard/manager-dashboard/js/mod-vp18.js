/* VP · CM & Team Performance, rebuilt (4 Dec 2026, agreed layout).
   Four tabs: CM scorecard · SE health · Field activity · Territories (capacity and coverage).
   Scorecard: AI strip, four people KPIs (CMs and SEs, not targets), the All CMs table, AI insights, month trend.
   SE health: AI strip, distribution by CM, top reasons, weakest pockets, the All SEs table (all of them, names visible, read-only).
   Field activity: the day-to-day hygiene (visits, orders per visit, beat coverage, adoption). Territories: capacity and coverage.
   The VP acts only on CMs (nudge, review, stand-in), never on an SE. Filters (cluster, city, dark store, period) are the page bar (mod-vp7.js).
   Loaded after mod-vp17.js; replaces the render of the vpteam route. */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined' || !P.routes || !P.routes.vpteam || !P.vpNat || !P.vpDisc || !P.vpCmHealth) return;
  const esc = P.esc; const ic = P.ic; const S = (P.S.vp18 = P.S.vp18 || {});
  const sum = (xs, f) => xs.reduce((a, x) => a + (f ? (+f(x) || 0) : x), 0);
  const pc = (v) => P.pct(v, 0); const n0 = (v) => P.num(Math.round(v || 0)); const first = (n) => String(n || '').split(' ')[0];
  const cmAv = (n) => P.av(n, n === P.D.manager.name ? P.D.manager.photo : null, 'sm');
  /* compare-to: Plan (where it should be by today) or Last month (same days). Applies to the retail GMV columns. */
  const lastOn = () => P.S.vp18.cmp === 'last';
  const rel = (cur, plan, prev) => (lastOn() ? (prev ? cur / prev - 1 : 0) : cur / Math.max(1, plan));
  const relTxt = (v) => (lastOn() ? `${v >= 0 ? '+' : '−'}${pc(Math.abs(v))}` : pc(v));
  const relBad = (v) => (lastOn() ? v < -0.03 : v < 0.9);
  const cmpSeg = () => `<div class="vp18-cmp"><span>Compare to</span><div class="pseg" role="tablist">${[['plan', 'Plan'], ['last', 'Last month']].map(([v, l]) => `<button type="button" role="tab" aria-selected="${(lastOn() ? 'last' : 'plan') === v}" class="${(lastOn() ? 'last' : 'plan') === v ? 'on' : ''}" data-act="vp18" data-k="cmp" data-v="${v}">${l}</button>`).join('')}</div></div>`;
  const hs = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };

  /* ---------- building blocks (the design-system ones the other VP pages use) ---------- */
  const strip = (html, acts) => `<section class="vp-ais"><span class="vp-aiic">${ic('sparkle', 15)}</span><div class="vp-aist">${html}</div>${acts ? `<div class="vp-aisa">${acts}</div>` : ''}</section>`;
  const nudge = (cl, txt, label) => `<button type="button" class="btn sm" data-act="modal" data-n="vpNudgeCm" data-cl="${esc(cl)}" data-text="${esc(txt)}">${esc(label)}</button>`;
  const open = (href, label) => `<a class="btn sm" href="${href}">${esc(label)}</a>`;
  const kp = (l, icon, v, foot) => P.kpiCard({ l, icon, v, chip: '', foot }).replace('cc5 c5-kpi s3', 'cc5 c5-kpi ov-k');
  const kpis = (...cards) => `<section class="vp-pulse ov"><div class="vp-k4">${cards.join('')}</div></section>`;
  const kw = (t, bad) => `<span class="ov-kw ${bad ? 'neg' : ''}">${t}</span>`;
  const card = (t, sub, body, right) => `<section class="cc5 vp-dc"><div class="c5-h"><div class="c5-ht"><h3>${esc(t)}</h3>${sub ? `<p class="sub ds-hsub">${esc(sub)}</p>` : ''}</div>${right ? `<div class="c5-r">${right}</div>` : ''}</div>${body}</section>`;
  const tcard = (tb) => `<section class="vp-ps vp-ttl vp18-tc">${tb}</section>`;
  const pill = (t, tone) => `<span class="tmx-pri ${tone}">${esc(t)}</span>`;
  const hbar = (h) => { const t = Math.max(1, h.healthy + h.watch + h.risk); return `<span class="vp-hb" title="${h.healthy} healthy · ${h.watch} watch · ${h.risk} at risk${h.new ? ' · ' + h.new + ' new' : ''}"><i class="g" style="flex:${h.healthy / t}"></i><i class="y" style="flex:${h.watch / t}"></i><i class="r" style="flex:${h.risk / t}"></i></span>`; };
  const scrollTo = (sel) => setTimeout(() => { const el = document.querySelector(sel); el && el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);

  /* ---------- the per-CM model ---------- */
  const model = (N) => {
    const M = P.vpCmHealth().cl; const Dd = P.vpDisc(N);
    return N.cl.map((c) => {
      const d = Dd.find((x) => x.c.id === c.id) || { lapses: [], sev: 'ok', adopt: 0 }; const m = (M.find((x) => x.c.id === c.id) || {}).m || {};
      const h = { healthy: 0, watch: 0, risk: 0, new: 0 }; c.list.forEach((s) => { h[s.band]++; });
      const meas = Math.max(1, h.healthy + h.watch + h.risk); const fx = P.vpfLx ? c.list.filter((s) => s.duty !== 'leave' && P.vpfLx(s).attn) : c.list.filter((s) => s.flags.length); const flagged = fx.length; const unf = fx.filter((s) => !(P.vpfLx ? P.vpfLx(s).acted : s.cmActed)).length; /* 8 Dec UX re-review (2): flagged = the Field set (on duty, needs attention today); acted = nudged by the CM */
      const size = Math.max(1, c.list.length); const notin = c.duty.notin; const active = c.duty.on + c.duty.brk;
      const verdict = c.projPct >= 1 ? ['On pace', 'ok', 0] : c.projPct >= 0.92 ? ['Watch', 'med', 1] : ['Behind', 'high', 2];
      const drags = [['At-risk SEs', (h.risk / meas) / 0.22], ['Flags not followed up', flagged ? (unf / flagged) / 0.45 : 0], ['SEs not checked in', (notin / size) / 0.1], ['Discipline lapses', d.lapses.length / 2]].sort((a, b) => b[1] - a[1]);
      return { id: c.id, c, d, m, h, meas, flagged, unf, size, notin, active, verdict, drag: drags[0][1] >= 0.75 ? drags[0][0] : 'None standing out', riskShare: h.risk / meas };
    });
  };
  const worstOf = (X) => X.slice().sort((a, b) => (b.verdict[2] - a.verdict[2]) || (b.riskShare - a.riskShare) || (b.unf - a.unf))[0];
  const whyOf = (x) => { const bits = []; if (x.h.risk) bits.push(`${x.h.risk} of its ${x.meas} scored SEs ${x.h.risk === 1 ? 'is' : 'are'} at risk`); if (x.unf) bits.push(`${x.unf} flagged SEs have not been followed up`); if (x.d.lapses.length) bits.push(`${x.d.lapses.length === 1 ? 'one discipline lapse' : x.d.lapses.length + ' discipline lapses'}`); return bits.length ? bits.slice(0, 2).join(' and ') : 'its team looks steady'; };

  /* ================= Tab 1 · CM scorecard ================= */
  const board = (N) => {
    const X = model(N); const w = worstOf(X); const tot = sum(X, (x) => x.size);
    const active = sum(X, (x) => x.active), risk = sum(X, (x) => x.h.risk), meas = sum(X, (x) => x.meas), unf = sum(X, (x) => x.unf), flagged = sum(X, (x) => x.flagged), lapses = sum(X, (x) => x.d.lapses.length);
    const topUnf = X.slice().sort((a, b) => b.unf - a.unf)[0]; const lapCms = X.filter((x) => x.d.lapses.length).length;
    const ai = strip(`<b>${esc(w.c.cm)}</b> in ${esc(w.c.name)} needs you most, mostly because ${esc(whyOf(w))}.`, nudge(w.c.id, `${w.h.risk} of your SEs are at risk and ${w.unf} flagged SEs have not been followed up. What is your plan this week?`, 'Nudge ' + first(w.c.cm)) + open('#/vpcm/' + w.c.id, 'Open ' + first(w.c.cm)));
    const k = kpis(
      kp('SEs active today', 'users', `${n0(active)}<small class="ov-kt">/ ${n0(tot)}</small>`, [kw(`On the field, ${n0(sum(X, (x) => x.notin))} yet to check in`, active / tot < 0.8)]),
      kp('SEs at risk', 'activity', n0(risk), [kw(`Of the SEs with a health score`, risk / meas > 0.2)]),
      kp('Flags not followed up', 'alert', `${n0(unf)}<small class="ov-kt">/ ${n0(flagged)}</small>`, [kw(unf ? `Most with ${esc(first(topUnf.c.cm))}` : 'All followed up', unf > flagged * 0.4)]),
      kp('CM discipline gaps', 'target', n0(lapses), [kw(lapses ? `Seen in ${lapCms} of ${X.length} CMs` : 'No gaps', lapses > 3)]));
    // All CMs table
    const cols = [
      { k: 'cm', l: 'CM', v: (x) => x.c.cm, r: (x) => `<span class="vp-who">${cmAv(x.c.cm)}<span class="vp18-n"><b>${esc(x.c.cm)}</b><small class="vp-mu">${esc(x.c.name)}${x.c.standIn ? ' · Stand-in' : ''}</small></span></span>` },
      { k: 'ver', l: 'Verdict', tip: 'Month-end projection against plan, hover for the biggest drag', v: (x) => x.verdict[2], r: (x) => `<span title="${x.drag === 'None standing out' ? 'No single drag stands out' : 'Biggest drag: ' + esc(x.drag.toLowerCase())}">${pill(x.verdict[0], x.verdict[1])}</span>` },
      { k: 'hb', l: 'Team health', tip: 'Healthy, watch and at-risk SEs', v: (x) => x.riskShare, r: (x) => `${hbar(x.h)}` },
      { k: 'unf', l: 'Unfollowed', num: 1, tip: 'Flagged SEs with no CM action yet', v: (x) => x.unf, r: (x) => (x.unf ? `<span class="${x.unf > x.flagged * 0.45 ? 'neg' : ''}">${x.unf}</span>` : '<span class="vp-mu">0</span>') },
      { k: 'disc', l: 'Discipline', tip: 'Nudges, exceptions, red SEs and explanations', v: (x) => x.d.lapses.length, r: (x) => (x.d.lapses.length ? pill(`${x.d.lapses.length} ${x.d.lapses.length === 1 ? 'lapse' : 'lapses'}`, x.d.sev === 'high' ? 'high' : 'med') : pill('No gaps', 'ok')) },
      { k: 'gmv', l: 'Retail GMV', num: 1, tip: lastOn() ? 'Retail GMV against the same days last month' : 'Retail GMV against where it should be by today', v: (x) => rel(x.c.gmv, x.c.exp, x.c.prev), r: (x) => { const v = rel(x.c.gmv, x.c.exp, x.c.prev); return `<span class="${relBad(v) ? 'neg' : ''}">${relTxt(v)}</span>`; } },
      { k: 'partnr', l: 'Partnr GMV', num: 1, v: (x) => x.c.partnr, r: (x) => P.inr(x.c.partnr) },
      { k: 'newc', l: 'New customers', num: 1, tip: 'Per SE', v: (x) => x.c.newc / x.size, r: (x) => n0(x.c.newc) },
      { k: 'buy', l: 'Ordering customers', num: 1, tip: 'Unique customers who ordered', v: (x) => x.c.buyers, r: (x) => n0(x.c.buyers) },
    ];
    const tbl = P.table({ id: 'vp18-cms', title: '<h3 class="vp-tth">All CMs</h3>', rows: X, cols, noun: 'CMs', rowGo: (x) => '#/vpcm/' + x.c.id, sort: { k: 'ver', d: -1 }, search: (x) => `${x.c.cm} ${x.c.name}`, export: true, exportIcon: true, noCols: true, maxH: 9999 });
    // AI insights
    const lapKinds = {}; X.forEach((x) => x.d.lapses.forEach((l) => { (lapKinds[l[0]] = lapKinds[l[0]] || []).push(x); })); const topKind = Object.entries(lapKinds).sort((a, b) => b[1].length - a[1].length)[0];
    const bestFollow = X.filter((x) => x.flagged).sort((a, b) => (b.flagged - b.unf) / b.flagged - (a.flagged - a.unf) / a.flagged)[0];
    const tile = (h, body, act) => `<div class="vp-lit"><b>${h}</b><p>${body}</p>${act || ''}</div>`;
    const ins = `<section class="vp-aib"><div class="vp-aibh"><span class="vp-aiic">${ic('sparkle', 15)}</span><h3>Insights</h3></div><div class="vp-li4">
      ${tile('Weakest team', `${esc(w.c.cm)}: ${esc(whyOf(w))}.`, `<a class="btn sm" href="#/vpcm/${w.c.id}">Open ${esc(first(w.c.cm))}</a>`)}
      ${tile('Flags waiting for a CM', unf ? `${n0(unf)} flagged SEs have no CM action yet, most under ${esc(topUnf.c.cm)} (${topUnf.unf}).` : 'Every flagged SE has been followed up.', unf ? nudge(topUnf.c.id, `${topUnf.unf} of your flagged SEs have no action yet. Please work through them today.`, 'Nudge ' + first(topUnf.c.cm)) : '')}
      ${tile('Most common lapse', topKind ? `${esc(topKind[0])}: ${topKind[1].length} of ${X.length} CMs, led by ${esc(topKind[1][0].c.cm)}.` : 'No CM has a discipline lapse.', topKind ? `<a class="btn sm" href="#/vpactions?tab=discipline">Open CM discipline</a>` : '')}
      ${tile('Worth sharing', bestFollow ? `${esc(bestFollow.c.cm)} has acted on ${bestFollow.flagged - bestFollow.unf} of ${bestFollow.flagged} flagged SEs. That follow-up habit is worth copying.` : 'No flagged SEs to compare yet.', bestFollow ? `<a class="btn sm" href="#/vpcm/${bestFollow.c.id}">Open ${esc(first(bestFollow.c.cm))}</a>` : '')}
    </div></section>`;
    return `${ai}${k}${tcard(tbl)}${ins}${trend(N, X)}`;
  };

  /* month trend: retail GMV against plan, day by day (sample curve built from each cluster's pace so far) */
  const TM = { gmv: ['Retail GMV', 'Retail GMV against where it should be, day by day', (x) => x.c.pace], visits: ['Visits completed', 'Share of planned visits completed, day by day', (x) => { const v = sum(x.c.list, (s) => s.vC), p = sum(x.c.list, (s) => s.vP); return p ? v / p : 0; }], ci: ['SEs checked in', 'Share of SEs on the field, day by day', (x) => x.active / x.size] };
  const trend = (N, X) => {
    const tm = TM[S.tm] ? S.tm : 'gmv'; const val = TM[tm][2];
    const days = Math.max(3, Math.round(N.V.el || 4)); const W = 760, H = 250, L = 40, R = 160, T = 12, B = 26; const iw = W - L - R, ih = H - T - B;
    const line = (c, fin) => { const pts = []; for (let d = 1; d <= days; d++) { const t = d / days; const noise = ((hs(c.id + d) % 100) / 100 - 0.5) * 0.07 * (1 - t * 0.6); pts.push(1 + (fin - 1) * Math.pow(t, 0.85) + noise); } pts[days - 1] = fin; return pts; };
    const lines = X.map((x) => ({ x, p: line(x.c, val(x)) })); const all = lines.flatMap((l) => l.p); const lo = Math.min(0.7, Math.min(...all) - 0.03), hi = Math.max(1.12, Math.max(...all) + 0.03);
    const xo = (i) => L + (days === 1 ? 0 : (i / (days - 1)) * iw), yo = (v) => T + (1 - (v - lo) / (hi - lo)) * ih;
    const hot = X.slice().sort((a, b) => val(a) - val(b)).slice(0, 3).map((x) => x.id); const COL = ['#d64545', '#e08a1e', '#3d63b8'];
    const grid = [0.8, 0.9, 1, 1.1].filter((g) => g > lo && g < hi).map((g) => `<line x1="${L}" x2="${W - R}" y1="${yo(g)}" y2="${yo(g)}" stroke="${g === 1 ? '#9aa6bd' : '#e6eaf1'}" ${g === 1 ? 'stroke-dasharray="4 4"' : ''}/><text x="${L - 6}" y="${yo(g) + 4}" text-anchor="end" font-size="11" fill="#6d7794">${Math.round(g * 100)}%</text>`).join('');
    const paths = lines.slice().sort((a, b) => hot.includes(a.x.id) - hot.includes(b.x.id)).map((l) => { const k = hot.indexOf(l.x.id); const col = k > -1 ? COL[k] : '#c4ccda'; const d = l.p.map((v, i) => `${i ? 'L' : 'M'}${xo(i).toFixed(1)} ${yo(v).toFixed(1)}`).join(' ');
      return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${k > -1 ? 2 : 1.5}" stroke-linejoin="round" stroke-linecap="round"/>${k > -1 ? `<circle cx="${xo(days - 1)}" cy="${yo(l.p[days - 1])}" r="3.5" fill="${col}"/><text x="${W - R + 10}" y="${yo(l.p[days - 1]) + 4}" font-size="12" fill="#1a2140">${esc(l.x.c.name)} ${pc(l.p[days - 1])}</text>` : ''}`; }).join('');
    const xl = [1, Math.ceil(days / 2), days].map((d) => `<text x="${xo(d - 1)}" y="${H - 6}" text-anchor="middle" font-size="11" fill="#6d7794">Day ${d}</text>`).join('');
    const body = `<svg class="vp18-tr" viewBox="0 0 ${W} ${H}" role="img" aria-label="Retail GMV against plan by day, per cluster">${grid}${paths}${xl}</svg><p class="vp-mu vp18-trn">The three clusters furthest behind are coloured; the dashed line is plan (100%). Daily curve is prototype sample data built from each cluster's pace so far.</p>`;
    const sw = `<div class="pseg" role="tablist">${Object.entries(TM).map(([k, v]) => `<button type="button" role="tab" aria-selected="${tm === k}" class="${tm === k ? 'on' : ''}" data-act="vp18" data-k="tm" data-v="${k}">${v[0]}</button>`).join('')}</div>`;
    return card('Month so far', TM[tm][1], body, sw);
  };

  /* ================= Tab 2 · SE health ================= */
  const cat = (f) => (/not on field/i.test(f) ? 'Not on the field' : /late start/i.test(f) ? 'Late start' : /idle/i.test(f) ? 'Idle for 2 hours or more' : /lapsing/i.test(f) ? 'Key customers lapsing' : /target pace/i.test(f) ? 'Well below target pace' : /returns/i.test(f) ? 'High returns' : /dormant/i.test(f) ? 'Dormant customer book' : f);
  const BAND = { healthy: ['Healthy', 'ok'], watch: ['Watch', 'med'], risk: ['At risk', 'high'], new: ['New', 'info'] };
  const reasonOf = (s) => (s.flags.length ? cat(s.flags[0]) : s.band === 'risk' ? 'Low health score' : '');
  const health = (N) => {
    const X = model(N); const all = N.ses; const risk = all.filter((s) => s.band === 'risk');
    const reasons = {}; all.forEach((s) => { s.flags.forEach((f) => { const r = cat(f); (reasons[r] = reasons[r] || { n: 0, by: {} }); reasons[r].n++; reasons[r].by[s.cl] = (reasons[r].by[s.cl] || 0) + 1; }); });
    const rs = Object.entries(reasons).sort((a, b) => b[1].n - a[1].n); const top = rs[0];
    const topCl = top ? N.cl.find((c) => c.id === Object.entries(top[1].by).sort((a, b) => b[1] - a[1])[0][0]) : null;
    const stores = {}; all.forEach((s) => { const k = s.cl + '|' + s.store; (stores[k] = stores[k] || { s: s.store, city: s.city, cl: s.cl, n: 0, r: 0 }); stores[k].n++; if (s.band === 'risk') stores[k].r++; });
    const pockets = Object.values(stores).filter((x) => x.n >= 2 && x.r > 0).sort((a, b) => b.r / b.n - a.r / a.n || b.r - a.r).slice(0, 6);
    const w = X.slice().sort((a, b) => b.riskShare - a.riskShare)[0];
    const ai = strip(top ? `<b>${esc(top[0])}</b> is the most common flag, mostly in ${esc(topCl.cm)}'s team (${top[1].n} SEs). ${esc(w.c.cm)} has the largest share at risk, ${pc(w.riskShare)}.` : 'No SE is flagged right now.', top ? nudge(topCl.id, `${top[1].by[topCl.id]} of your SEs are flagged for "${top[0].toLowerCase()}". What is the plan?`, 'Nudge ' + first(topCl.cm)) : '');
    const seg = (x) => ['healthy', 'watch', 'risk'].map((b) => (x.h[b] ? `<button type="button" class="${b}" style="flex:${x.h[b] / x.meas}" data-act="vp18" data-k="seg" data-cl="${x.id}" data-v="${b}" title="${x.h[b]} ${BAND[b][0].toLowerCase()} SEs">${x.h[b] / x.meas >= 0.08 ? pc(x.h[b] / x.meas) : ''}</button>` : '')).join('');
    const dist = X.slice().sort((a, b) => b.riskShare - a.riskShare).map((x) => `<div class="vp18-dr"><span class="vp-who">${cmAv(x.c.cm)}<b>${esc(x.c.cm)}</b><small class="vp-mu">${esc(x.c.name)}</small></span><span class="vp-dbar vp-dbar2">${seg(x)}</span></div>`).join('');
    const legend = `<div class="vp18-lg">${['healthy', 'watch', 'risk'].map((b) => `<span class="vp-bch ${b}"><i></i>${BAND[b][0]}</span>`).join('')}</div>`;
    const li = (t, sub, right, act) => `<div class="li" ${act || ''}><div class="lm"><div class="lt"><b>${esc(t)}</b></div><div class="ls">${esc(sub)}</div></div>${right}</div>`;
    const rl = `<div class="list vp-dwl">${rs.slice(0, 7).map(([r, o]) => li(r, `Most under ${(N.cl.find((c) => c.id === Object.entries(o.by).sort((a, b) => b[1] - a[1])[0][0]) || {}).cm}`, `<span class="vp-mu vp-nw">${o.n} SEs</span>`, `data-act="vp18" data-k="reason" data-v="${esc(r)}"`)).join('') || '<p class="vp-mu">No flags.</p>'}</div>`;
    const pl = `<div class="list vp-dwl">${pockets.map((x) => li(x.s, `${x.city} · ${(N.cl.find((c) => c.id === x.cl) || {}).cm}`, `<span class="vp-mu vp-nw">${x.r} of ${x.n} at risk</span>`, `data-act="vp18" data-k="store" data-v="${esc(x.s)}"`)).join('') || '<p class="vp-mu">No pockets stand out.</p>'}</div>`;
    return `${ai}<div class="vp18-g2">${card('Team health by CM', 'Share of scored SEs; click a segment to list them', dist + legend)}${card('Top flag reasons', 'Click a reason to list those SEs', rl)}</div>${card('Weakest pockets', 'Dark stores with the highest share of at-risk SEs; click to list them', pl)}${seTable(N)}`;
  };
  P.A.vp18 = (d) => { if (d.k !== 'store') S.fromTer = 0; if (d.k === 'seg') { S.cm = d.cl; S.hb = d.v; S.reason = ''; S.store = ''; } else if (d.k === 'reason') { S.reason = d.v; S.cm = ''; S.hb = ''; S.store = ''; } else if (d.k === 'store') { S.store = d.v; S.cm = ''; S.hb = ''; S.reason = ''; } else if (d.k === 'clear') { S.cm = ''; S.hb = ''; S.reason = ''; S.store = ''; S.fu = ''; S.city = ''; S.coh = ''; S.vcur = ''; }
    else if (d.k === 'cclear') { S.c = {}; S.vcur = ''; } else if (d.k === 'vsave') { const f = d.one === '1' || d.one === 1 ? Object.assign({}, S.c) : { hb: S.hb, fu: S.fu, cm: S.cm, reason: S.reason, store: S.store, city: S.city, coh: S.coh }; const bits = [f.hb && BAND[f.hb][0], f.fu === 'open' ? 'Not followed up' : f.fu === 'done' ? 'Followed up' : '', f.reason, f.store, f.city, f.coh === 'new' ? 'New joiners' : f.coh === 'est' ? 'Established' : '', f.cm && ((P.vpNat().cl.find((c) => c.id === f.cm) || {}).cm)].filter(Boolean); (S.views = S.views || []).push({ n: bits.join(' · ') || 'My view', f }); S.vcur = 'u:' + (S.views.length - 1); P.toast('View saved', { icon: 'check' }); return; } else if (d.k === 'vdel') { const i = +String(d.v).slice(2); (S.views = S.views || []).splice(i, 1); S.vcur = ''; return; } else if (d.k === 'lvl') { S.lvl = d.v; return; } else if (d.k === 'cmp') { S.cmp = d.v; return; } else if (d.k === 'tm') { S.tm = d.v; return; } else if (d.k === 'fv' || d.k === 'flv' || d.k === 'hlv') { S[d.k] = d.v; return; } /* 7 Dec user: the Field activity Live / Table switch did nothing (the key was never stored) */
    else if (d.k === 'cseg') { S.c = { hb: d.v }; P.go('#/vpcm/' + d.cl + '?tab=ses'); return; } else if (d.k === 'cgo') { S.c = d.lv === 'city' ? { city: d.v } : { store: d.v }; P.go('#/vpcm/' + d.cl + '?tab=ses'); return; }
    scrollTo('.vp18-se'); };
  P.C.vp18chb = (v) => { (S.c = S.c || {}).hb = v; }; P.C.vp18cfu = (v) => { (S.c = S.c || {}).fu = v; };
  P.C.vp18hb = (v) => { S.hb = v; }; P.C.vp18fu = (v) => { S.fu = v; }; P.C.vp18cm = (v) => { S.cm = v; };

  /* saved views for the SE tables: built-in views plus any the VP saves (kept for the session) */
  const VIEWS = { 'v:risk': ['At risk, not followed up', { hb: 'risk', fu: 'open' }], 'v:new': ['New joiners', { coh: 'new' }], 'v:notin': ['Not on the field', { reason: 'Not on the field' }], 'v:late': ['Late starts', { reason: 'Late start' }], 'v:lapse': ['Key customers lapsing', { reason: 'Key customers lapsing' }] };
  const views = (one, f) => {
    const saved = S.views || []; const opts = [['', 'Views']].concat(Object.entries(VIEWS).map(([k, v]) => [k, v[0]])).concat(saved.map((v, i) => ['u:' + i, v.n]));
    const act = Object.values(f).some(Boolean); const cur = S.vcur || '';
    return `${P.ddF('vp18-vw' + (one ? 'c' : ''), 'Views', opts, cur, one ? 'vp18cvw' : 'vp18vw', { on: !!cur })}${act ? `<button type="button" class="btn sm" data-act="vp18" data-k="vsave" data-one="${one ? 1 : 0}">Save view</button>` : ''}${cur.startsWith('u:') ? `<button type="button" class="btn sm" data-act="vp18" data-k="vdel" data-v="${cur}">Delete view</button>` : ''}`;
  };
  const applyView = (one, key) => { S.vcur = key; if (!key) return; const f = key.startsWith('u:') ? (S.views || [])[+key.slice(2)] : null; const flt = key.startsWith('u:') ? (f && f.f) : VIEWS[key][1]; if (!flt) return; const t = one ? (S.c = { hb: flt.hb, fu: flt.fu, reason: flt.reason, store: flt.store, city: flt.city, coh: flt.coh }) : Object.assign(S, { hb: '', fu: '', cm: '', reason: '', store: '', city: '', coh: '' }, flt); return t; };
  P.C.vp18vw = (v) => { applyView(false, v); }; P.C.vp18cvw = (v) => { applyView(true, v); };
  P.C.vp18co = (v) => { S.coh = v; S.vcur = ''; }; P.C.vp18cco = (v) => { (S.c = S.c || {}).coh = v; S.vcur = ''; };
  // bulk nudge: one nudge to the CM(s) whose SEs are in the filtered list
  const bulk = (rows, desc) => {
    if (!rows.length || rows.length === (P.vpNat().ses || []).length) return '';
    const by = {}; rows.forEach((s) => { by[s.cl] = (by[s.cl] || 0) + 1; }); const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0]; const cms = Object.keys(by).length; const cm = (P.vpNat().cl.find((c) => c.id === top[0]) || {}).cm || '';
    const txt = `Please look at the ${rows.length} SEs in your team${desc ? ' (' + desc + ')' : ''}. What is the plan?`;
    return `<button type="button" class="btn sm primary" data-act="modal" data-n="vpNudgeCm" data-cl="${esc(top[0])}" data-text="${esc(txt)}">${cms === 1 ? 'Nudge ' + esc(first(cm)) : 'Nudge CMs'} about these ${rows.length}</button>`;
  };
  const seTable = (N, one) => {
    const F = one ? (S.c = S.c || {}) : S; const hb = F.hb || '', fu = F.fu || '', cm = one ? '' : (S.cm || ''), rs = F.reason || '', st = F.store || '', ci = F.city || '', co = F.coh || '';
    const rows = N.ses.filter((s) => (!hb || s.band === hb) && (!cm || s.cl === cm) && (!rs || s.flags.some((f) => cat(f) === rs)) && (!st || s.store === st) && (!ci || s.city === ci) && (!co || (co === 'new' ? s.band === 'new' : s.band !== 'new')) && (!fu || (fu === 'open' ? s.flags.length && !s.cmActed : s.flags.length && s.cmActed)));
    const tools = `${one ? '' : P.ddF('vp18-cm', 'CM', [['', 'All CMs']].concat(N.cl.map((c) => [c.id, c.cm])), cm, 'vp18cm', { on: !!cm })}${P.ddF('vp18-hb', 'Health', [['', 'All'], ['risk', 'At risk'], ['watch', 'Watch'], ['healthy', 'Healthy'], ['new', 'New']], hb, one ? 'vp18chb' : 'vp18hb', { on: !!hb })}${P.ddF('vp18-co' + (one ? 'c' : ''), 'Cohort', [['', 'All'], ['new', 'New joiners'], ['est', 'Established']], co, one ? 'vp18cco' : 'vp18co', { on: !!co })}${P.ddF('vp18-fu', 'Follow-up', [['', 'All'], ['open', 'Not followed up'], ['done', 'Followed up']], fu, one ? 'vp18cfu' : 'vp18fu', { on: !!fu })}${hb || fu || cm || rs || st || ci || co ? `<button type="button" class="btn sm" data-act="vp18" data-k="${one ? 'cclear' : 'clear'}">Clear${rs ? ': ' + esc(rs) : st ? ': ' + esc(st) : ci ? ': ' + esc(ci) : ''}</button>` : ''}${views(one, { hb, fu, cm, reason: rs, store: st, city: ci, coh: co })}${bulk(rows, [hb && BAND[hb][0], fu === 'open' ? 'not followed up' : fu === 'done' ? 'followed up' : '', rs, st, ci, co === 'new' ? 'new joiners' : co === 'est' ? 'established' : ''].filter(Boolean).join(', '))}`;
    // each SE against their targets, like the CM dashboard's All SEs (value / target); Partnr, new and reactivated are the SE's share of the cluster's figures
    const CLS = P.vpNat().cl; const rP = tgR('partnr'), rN = tgR('newc'), rR = tgR('react');
    const sh = (s) => { const c = CLS.find((z) => z.id === s.cl) || {}; return { c, k: s.gmv / Math.max(1, c.gmv || 1) }; };
    const vt = (v, t, fm, bad) => `<span class="${bad ? 'neg' : ''}">${fm(v)}</span><small class="vp-mu">/ ${fm(t)}</small>`;
    const n1 = (v) => (v < 10 ? (Math.round(v * 10) / 10).toString() : n0(v));
    const cols = [
      { k: 'se', l: 'SE', v: (s) => s.name, r: (s) => `<span class="vp-who">${P.av(s.name, s.photo || null, 'sm')}<span class="vp18-n"><b>${esc(s.name)}</b><small class="vp-mu">${s.band === 'new' ? 'New joiner' : 'Established'} · ${esc(s.store)}</small></span></span>` },
      { k: 'cm', l: 'CM', v: (s) => s.cm || s.cl, r: (s) => esc(s.cm || '') },
      { k: 'why', l: 'Needs attention', v: (s) => ({ risk: 3, watch: 2, healthy: 1, new: 0 }[s.band] * 10 + (s.flags.length && !s.cmActed ? 5 : 0) + (s.sev || 0)), r: (s) => (reasonOf(s) ? `${esc(reasonOf(s))}${s.flags.length > 1 ? `<small class="vp-mu">+${s.flags.length - 1} more</small>` : ''}` : '<span class="vp-mu">None</span>') },
      { k: 'gmv', l: 'Retail GMV', num: 1, tip: 'Sold so far / month target', v: (s) => s.gmv / Math.max(1, s.month), r: (s) => vt(s.gmv, s.month, (v) => P.inr(v), s.pace < 0.85) },
      { k: 'partnr', l: 'Partnr GMV', num: 1, v: (s) => { const o = sh(s); return (o.c.partnr || 0) * o.k / Math.max(1, s.month * rP); }, r: (s) => { const o = sh(s); return vt((o.c.partnr || 0) * o.k, s.month * rP, (v) => P.inr(v)); } },
      { k: 'newc', l: 'New customers', num: 1, v: (s) => { const o = sh(s); return (o.c.newc || 0) * o.k / Math.max(0.1, s.month * rN); }, r: (s) => { const o = sh(s); return vt((o.c.newc || 0) * o.k, s.month * rN, n1); } },
      { k: 'react', l: 'Reactivated', num: 1, v: (s) => { const o = sh(s); return (o.c.react || 0) * o.k / Math.max(0.1, s.month * rR); }, r: (s) => { const o = sh(s); return vt((o.c.react || 0) * o.k, s.month * rR, n1); } },
      { k: 'band', l: 'Health', v: (s) => ({ risk: 3, watch: 2, healthy: 1, new: 0 }[s.band]), r: (s) => pill(BAND[s.band][0], BAND[s.band][1]) },
    ];
    const tbl = P.table({ id: one ? 'vp18-ses1' : 'vp18-ses', title: `<h3 class="vp-tth">${one ? 'SEs' : 'All SEs'}</h3>`, rows, cols: one ? cols.filter((c) => c.k !== 'cm') : cols, noun: 'SEs', rowGo: (s) => '#/vpse/' + s.id, sort: { k: 'why', d: -1 }, search: (s) => `${s.name} ${s.cm || ''} ${s.store} ${s.city}`, export: true, exportIcon: true, noCols: true, pageSize: 25, tools, maxH: 9999 });
    return `<div class="vp18-se">${tcard(tbl)}</div>`;
  };

  /* ================= Tab 3 · Field activity ================= */
  const field = (N) => {
    const X = model(N); const el = Math.max(1, N.V.el || 1); const tot = sum(X, (x) => x.size);
    const vP = sum(N.ses, (s) => s.vP), vC = sum(N.ses, (s) => s.vC), orders = sum(N.ses, (s) => s.orders), active = sum(X, (x) => x.active);
    const rows = X.map((x) => { const v = sum(x.c.list, (s) => s.vC), p = sum(x.c.list, (s) => s.vP), o = sum(x.c.list, (s) => s.orders); return Object.assign({ v, p, o, vSe: v / x.size / el, conv: v ? o / v : 0, comp: p ? v / p : 0 }, x); });
    const low = rows.slice().sort((a, b) => a.comp - b.comp)[0]; const lowA = rows.slice().sort((a, b) => a.d.adopt - b.d.adopt)[0];
    const ai = strip(`<b>${esc(low.c.cm)}</b>'s team is furthest behind on planned visits, at ${pc(low.comp)}, while ${esc(lowA.c.cm)}'s team uses call-assist least.`, nudge(low.c.id, `Your team has completed ${pc(low.comp)} of planned visits this month. What is holding them back?`, 'Nudge ' + first(low.c.cm)));
    const k = kpis(
      kp('SEs checked in', 'users', `${n0(active)}<small class="ov-kt">/ ${n0(tot)}</small>`, [kw('Check-ins run 9:30 to 10:30', active / tot < 0.8)]),
      kp('Visits completed', 'route', pc(vP ? vC / vP : 0), [kw('Of the visits planned this month', vC / Math.max(1, vP) < 0.8)]),
      kp('Orders per visit', 'activity', (vC ? orders / vC : 0).toFixed(2), [kw('Conversion of completed visits', false)]),
      kp('Call-assist adoption', 'target', pc(sum(rows, (r) => r.d.adopt) / rows.length), [kw('Calls run with AI call-assist', false)]));
    const cols = [
      { k: 'cm', l: 'CM', v: (x) => x.c.cm, r: (x) => `<span class="vp-who">${cmAv(x.c.cm)}<b>${esc(x.c.cm)}</b></span>` },
      { k: 'cl', l: 'Cluster', v: (x) => x.c.name, r: (x) => esc(x.c.name) },
      { k: 'ci', l: 'Checked in', num: 1, v: (x) => x.active / x.size, r: (x) => `${x.active} of ${x.size}` },
      { k: 'comp', l: 'Visits done', num: 1, tip: 'Completed against planned visits this month', v: (x) => x.comp, r: (x) => `<span class="${x.comp < 0.8 ? 'neg' : ''}">${pc(x.comp)}</span>` },
      { k: 'vse', l: 'Visits per SE', num: 1, tip: 'Completed visits per SE per day', v: (x) => x.vSe, r: (x) => x.vSe.toFixed(1) },
      { k: 'conv', l: 'Orders per visit', num: 1, v: (x) => x.conv, r: (x) => x.conv.toFixed(2) },
      { k: 'beat', l: 'Beat followed', num: 1, tip: 'Share of the AI beat plan actually visited', v: (x) => x.c.beatCov, r: (x) => pc(x.c.beatCov) },
      { k: 'ad', l: 'Call-assist', num: 1, v: (x) => x.d.adopt, r: (x) => `<span class="${x.d.adopt < 0.5 ? 'neg' : ''}">${pc(x.d.adopt)}</span>` },
    ];
    const tbl = P.table({ id: 'vp18-field', title: '<h3 class="vp-tth">Field activity by CM</h3>', rows, cols, noun: 'CMs', rowGo: (x) => '#/vpcm/' + x.c.id, sort: { k: 'comp', d: 1 }, export: true, exportIcon: true, noCols: true, maxH: 9999 });
    return `${ai}${k}${tcard(tbl)}`;
  };

  /* ================= Tab 4 · Territories (capacity and coverage) ================= */
  // new-hire ramp and reassignment backlog: shown in Customers → Reassignment since 4 Dec (user: they belong there, not in CM & Team)
  const terr = (N) => {
    const by = {}; N.ses.forEach((s) => { const k = s.cl + '|' + s.store; (by[k] = by[k] || { store: s.store, city: s.city, cl: s.cl, ses: [] }).ses.push(s); });
    const thin = Object.values(by).filter((x) => x.ses.length < 2).map((x) => ({ id: x.cl + x.store, store: x.store, city: x.city, cm: (N.cl.find((c) => c.id === x.cl) || {}).cm || x.cl, se: x.ses[0] }));
    const cols = [
      { k: 'store', l: 'Dark store', v: (x) => x.store, r: (x) => esc(x.store) }, { k: 'city', l: 'City', v: (x) => x.city, r: (x) => esc(x.city) }, { k: 'cm', l: 'CM', v: (x) => x.cm, r: (x) => esc(x.cm) },
      { k: 'se', l: 'Only SE', v: (x) => x.se.name, r: (x) => `<span class="vp-who">${P.av(x.se.name, x.se.photo || null, 'sm')}<b>${esc(x.se.name)}</b></span>` }, { k: 'duty', l: 'Today', v: (x) => x.se.duty, r: (x) => (x.se.duty === 'leave' ? pill('On leave', 'med') : x.se.duty === 'notin' ? pill('Not checked in', 'high') : pill('On the field', 'ok')) },
    ];
    const tbl = thin.length ? P.table({ id: 'vp18-thin', title: '<h3 class="vp-tth">Dark stores with a single SE</h3>', rows: thin, cols, noun: 'stores', rowGo: (x) => '#/vpse/' + x.se.id, sort: { k: 'store', d: 1 }, export: true, exportIcon: true, noCols: true, pageSize: 10, maxH: 9999 }) : '';

    // new-hire ramp (sample curve: week 1 to 12 of the first 90 days) and the reassignment backlog (sample)
    const exp = (w) => Math.min(1, 0.35 + 0.06 * w);
    const ramp = N.cl.map((c) => { const nw = c.list.filter((s) => s.band === 'new').map((s) => Object.assign({ s }, { w: 1 + (hs(s.id) % 12) })); const beh = nw.filter((o) => o.s.pace < exp(o.w)).length; return { id: c.id, c, n: nw.length, wk: nw.length ? nw.reduce((a, o) => a + o.w, 0) / nw.length : 0, beh, ahead: nw.length - beh }; });
    const rcols = [
      { k: 'cm', l: 'CM', v: (x) => x.c.cm, r: (x) => `<span class="vp-who">${cmAv(x.c.cm)}<span class="vp18-n"><b>${esc(x.c.cm)}</b><small class="vp-mu">${esc(x.c.name)}</small></span></span>` },
      { k: 'n', l: 'New joiners', num: 1, v: (x) => x.n, r: (x) => x.n },
      { k: 'wk', l: 'Average week', num: 1, tip: 'Average week of the first 12 weeks', v: (x) => x.wk, r: (x) => (x.n ? x.wk.toFixed(1) : '<span class="vp-mu">None</span>') },
      { k: 'ahead', l: 'On or ahead of ramp', num: 1, v: (x) => x.ahead, r: (x) => x.ahead },
      { k: 'beh', l: 'Behind ramp', num: 1, v: (x) => x.beh, r: (x) => (x.beh ? `<span class="${x.beh > x.n / 2 ? 'neg' : ''}">${x.beh}</span>` : '<span class="vp-mu">0</span>') },
      { k: 'st', l: 'Status', v: (x) => (x.n ? x.beh / x.n : -1), r: (x) => (!x.n ? pill('No new joiners', 'info') : x.beh / x.n > 0.5 ? pill('Behind ramp', 'high') : x.beh ? pill('Watch', 'med') : pill('On ramp', 'ok')) },
    ];
    const rtbl = P.table({ id: 'vp18-ramp', title: '<h3 class="vp-tth">New-hire ramp</h3>', rows: ramp, cols: rcols, noun: 'CMs', rowAct: { act: 'vp18', args: (x) => ({ k: 'cseg', v: 'new', cl: x.id }) }, sort: { k: 'st', d: -1 }, export: true, exportIcon: true, noCols: true, maxH: 9999 });
    const back = N.cl.map((c) => { const dx = hs(c.id + 'dx') % 4; const cust = dx ? dx * (20 + (hs(c.id + 'dc') % 30)) : 0; const days = dx ? 2 + (hs(c.id + 'dd') % 12) : 0; return { id: c.id, c, dx, cust, days }; });
    const bcols = [
      { k: 'cm', l: 'CM', v: (x) => x.c.cm, r: (x) => `<span class="vp-who">${cmAv(x.c.cm)}<span class="vp18-n"><b>${esc(x.c.cm)}</b><small class="vp-mu">${esc(x.c.name)}</small></span></span>` },
      { k: 'dx', l: 'Deactivated SEs', num: 1, v: (x) => x.dx, r: (x) => x.dx },
      { k: 'cust', l: 'Customers waiting', num: 1, tip: 'Customers of a deactivated SE not yet reassigned by the CM', v: (x) => x.cust, r: (x) => n0(x.cust) },
      { k: 'days', l: 'Longest wait', num: 1, v: (x) => x.days, r: (x) => (x.days ? `<span class="${x.days > 7 ? 'neg' : ''}">${x.days} days</span>` : '<span class="vp-mu">None</span>') },
      { k: 'st', l: 'Status', v: (x) => x.days, r: (x) => (!x.dx ? pill('Clear', 'ok') : x.days > 7 ? pill('Overdue', 'high') : pill('Waiting', 'med')) },
      { k: 'a', l: '', r: (x) => (x.dx ? nudge(x.id, `${x.cust} customers of ${x.dx} deactivated SE${x.dx > 1 ? 's' : ''} are still waiting for a new SE. Please reassign them.`, 'Nudge ' + first(x.c.cm)) : '') },
    ];
    const btbl = P.table({ id: 'vp18-back', title: '<h3 class="vp-tth">Reassignment backlog</h3>', rows: back, cols: bcols, noun: 'CMs', sort: { k: 'days', d: -1 }, export: true, exportIcon: true, noCols: true, maxH: 9999 });
    const note = '<p class="vp-mu vp18-trn">The new-hire ramp and the reassignment backlog are prototype sample data. The CM reassigns a deactivated SE’s customers; the VP only sees the backlog.</p>';
    void tbl; void note; return { rtbl, btbl };
  };
  const rampT = (N) => tcard(terr(N).rtbl); const backT = (N) => tcard(terr(N).btbl);


  /* ================= 4 Dec rebuild (agreed proposal): the CM dashboard's My Team, for the VP =================
     KPIs → AI strip → tabs: CMs · Team health · Field activity · All SEs. The VP acts on CMs only. */
  const PALB = { hi: '#163a7f', p: '#3d63b8', mid: '#9db7ec', soft: '#dbe5f8' };
  const HC = { healthy: '#17895c', watch: '#e8833a', risk: '#d2564b', new: '#a7adba' }; // DS status colours (§1.4 Status row), always with a label
  const tgR = (k) => { const g = sum(P.D.ses || [], (s) => (s.target || {}).gmv || 0); return g ? sum(P.D.ses || [], (s) => (s.target || {})[k] || 0) / g : 0; };
  const aTag = (p) => (p >= 1.1 ? ['Ahead', 'pos'] : p >= 1 ? ['On pace', 'pos'] : p >= 0.85 ? ['Slightly behind', 'warn'] : p >= 0.5 ? ['Behind', 'crit'] : ['Far behind', 'crit']);
  const aPill = (p) => { const t = aTag(p); return P.badge(t[0], t[1], true); };
  const card2 = (t, body, right, cls) => `<section class="cc5 vp-dc vt-c ${cls || ''}"><div class="c5-h"><div class="c5-ht"><h3>${esc(t)}</h3></div>${right ? `<div class="c5-r">${right}</div>` : ''}</div>${body}</section>`;
  const kai = (html, more) => (P.kai ? P.kai(html, more) : '');
  const seg2 = (k, cur, opts) => `<div class="pseg" role="tablist">${opts.map(([v, l]) => `<button type="button" role="tab" aria-selected="${cur === v}" class="${cur === v ? 'on' : ''}" data-act="vp18" data-k="${k}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;
  const hShare = (h) => { const t = Math.max(1, h.healthy + h.watch + h.risk + (h.new || 0)); return `<span class="vt-hb" title="${h.healthy} healthy · ${h.watch} watch · ${h.risk} at risk${h.new ? ' · ' + h.new + ' new' : ''}">${['healthy', 'watch', 'risk', 'new'].map((b) => (h[b] ? `<i style="flex:${h[b] / t};background:${P.fill ? P.fill(HC[b]) : HC[b]}"></i>` : '')).join('')}</span>`; };
  const score = (h) => Math.round((h.healthy * 100 + h.watch * 60 + h.risk * 20) / Math.max(1, h.healthy + h.watch + h.risk));
  const working = (s) => s.duty === 'on' || s.duty === 'brk' || s.duty === 'break';
  // the four health factors the CM dashboard scores SEs on, as the share of SEs failing each
  const FACT = [['Attendance', 'Not checked in or a late start', (s) => s.duty === 'notin' || s.late], ['Pace to target', 'Under 85% of where they should be', (s) => s.band !== 'new' && s.pace < 0.85], ['Activity', 'Idle for 2 hours or more', (s) => s.idle], ['Customer upkeep', 'Key customers lapsing', (s) => s.lapsing >= 2], ['Visit quality', 'Drive-by on over 20% of visits', (s) => s.driveby > 0.2], ['Fair-day risk', 'At risk of missing fair workdays', (s) => s.fairRisk]];

  const headKpis = (N) => {
    const X = model(N); const ses = N.ses; const tot = ses.length; const act = ses.filter(working).length; const notin = ses.filter((s) => s.duty === 'notin').length; const leave = ses.filter((s) => s.duty === 'leave').length;
    const onP = X.filter((x) => P.vpOnPace(x.c.pace)).length; const worst = X.slice().sort((a, b) => a.c.pace - b.c.pace)[0];
    const beh = ses.filter((s) => s.band !== 'new' && s.pace < 1).length; const far = ses.filter((s) => s.band !== 'new' && s.pace < 0.75).length;
    const H = { healthy: 0, watch: 0, risk: 0, new: 0 }; ses.forEach((s) => { H[s.band]++; }); const sc = score(H);
    return kpis(
      kp('CMs on pace', 'users', `${n0(onP)}<small class="ov-kt">/ ${n0(X.length)}</small>`, [kw(onP * 2 >= X.length ? 'Most on pace' : 'Most behind', onP * 2 < X.length), `<span class="ov-kchg">Furthest behind: ${esc(worst.c.name)}</span>`]),
      kp('SEs checked in today', 'usercheck', `${n0(act)}<small class="ov-kt">/ ${n0(tot)}</small>`, [kw(act / tot >= 0.85 ? 'On the field' : 'Low turnout', act / tot < 0.85), `<span class="ov-kchg">${n0(notin)} not in · ${n0(leave)} on leave</span>`]),
      kp('SEs behind pace', 'trenddn', `${n0(beh)}<small class="ov-kt">/ ${n0(ses.filter((s) => s.band !== 'new').length)}</small>`, [kw(`${n0(far)} far behind`, far > 0), '']),
      kp('Team health', 'activity', `${sc}<small class="ov-kt">/ 100</small>`, [kw(sc >= 75 ? 'Healthy' : sc >= 60 ? 'Watch' : 'At risk', sc < 75), `<span class="ov-kchg">${n0(H.risk)} SEs at risk</span>`]));
  };

  /* ---------- Tab 1 · CMs ---------- */
  const cmsTab = (N, opt) => {
    const X = model(N); const rP = tgR('partnr'), rN = tgR('newc');
    // needs your attention: one item per CM, the issue that needs the VP, most severe first (max 3)
    const items = X.map((x) => { const c = x.c; const o = [];
      if (x.unf >= 8) o.push([3 + x.unf / 10, `${x.unf} flagged SEs not followed up`, 'Flags have waited a day or more with no CM action.', nudge(c.id, `${x.unf} of your flagged SEs have no action yet. Please work through them today.`, 'Nudge ' + first(c.cm))]);
      if (c.projPct < 0.9) o.push([2 + (1 - c.projPct) * 10, `Heading for ${pc(c.projPct)} of target`, `${P.inr(Math.max(0, c.month - c.proj))} short at month end at today's pace.`, `<button type="button" class="btn sm" data-act="vpExplain" data-cl="${c.id}" data-t="">Ask for a plan</button>`]);
      if (x.riskShare > 0.22) o.push([2 + x.riskShare * 5, `${pc(x.riskShare)} of SEs at risk`, `${x.h.risk} of ${x.meas} scored SEs, the highest share in India.`, `<a class="btn sm" href="#/vpcm/${c.id}?tab=ses">Review SEs</a>`]);
      if (x.d.lapses.length >= 2) o.push([1.5 + x.d.lapses.length, `${x.d.lapses.length} discipline lapses`, x.d.lapses.map((l) => l[0]).slice(0, 2).join(' · '), `<a class="btn sm" href="#/vpdisc/${c.id}">Open discipline</a>`]);
      const b = o.sort((a, z) => z[0] - a[0])[0]; return b ? { x, w: b[0], t: b[1], s: b[2], a: b[3] } : null; }).filter(Boolean).sort((a, b) => b.w - a.w);
    if (opt && opt.items) return items;
    const att = card2('Needs your attention', `<div class="list vt-na">${items.slice(0, 3).map((i) => `<div class="li"><span class="vp-who">${cmAv(i.x.c.cm)}</span><div class="lm"><div class="lt"><b>${esc(i.x.c.cm)}</b><span class="vp-mu"> · ${esc(i.x.c.name)}</span></div><div class="ls"><b>${esc(i.t)}</b> · ${esc(i.s)}</div></div>${i.a}</div>`).join('') || '<p class="vp-mu">Nothing needs you today.</p>'}</div>`, items.length > 3 ? `<a class="cc-va" href="#/vpactions">View All</a>` : '', 'ds-att');
    const cols = [
      { k: 'cm', l: 'CM', v: (x) => x.c.cm, r: (x) => `<span class="vp-who">${cmAv(x.c.cm)}<span class="vp18-n"><b>${esc(x.c.cm)}</b><small class="vp-mu">${esc(x.c.name)}${x.c.standIn ? ' · Stand-in' : ''}</small></span></span>` },
      { k: 'lead', l: 'Leads', v: (x) => x.c.stores, r: (x) => `${n0(x.c.cities)} cities<small class="vp-mu">${n0(x.c.stores)} dark stores</small>` },
      { k: 'ses', l: 'SEs', num: 1, v: (x) => x.size, r: (x) => `${n0(x.size)}<small class="vp-mu">${n0(x.active)} working today</small>` },
      { k: 'ach', l: 'Target achieved', v: (x) => x.c.ach, r: (x) => `<span class="vt-ach">${P.prog(x.c.ach, { marker: x.c.expShare, title: `Expected by today: ${pc(x.c.expShare)}` })}<b class="num">${pc(x.c.ach)}</b></span>` },
      { k: 'pace', l: 'Pace', v: (x) => x.c.pace, r: (x) => aPill(x.c.pace) },
      { k: 'partnr', l: 'Partnr GMV', num: 1, v: (x) => x.c.partnr / Math.max(1, x.c.month * rP), r: (x) => `${P.inr(x.c.partnr)}<small class="vp-mu">of ${P.inr(x.c.month * rP)}</small>` },
      { k: 'newc', l: 'New customers', num: 1, v: (x) => x.c.newc / Math.max(1, x.c.month * rN), r: (x) => `${n0(x.c.newc)}<small class="vp-mu">of ${n0(x.c.month * rN)}</small>` },
      { k: 'hb', l: 'Team health', v: (x) => score(x.h), r: (x) => `<span class="vt-hc">${hShare(x.h)}<b class="num">${score(x.h)}</b></span>` },
      { k: 'unf', l: 'Not followed up', num: 1, tip: 'Flagged SEs with no CM action yet', v: (x) => x.unf, r: (x) => `<span class="${x.unf > x.flagged * 0.45 ? 'neg' : ''}">${n0(x.unf)}</span><small class="vp-mu">of ${n0(x.flagged)} flagged</small>` },
    ];
    const tbl = tcard(P.table({ id: 'vt-cms', title: '<h3 class="vp-tth">All CMs</h3>', rows: X, cols, noun: 'CMs', rowGo: (x) => '#/vpcm/' + x.c.id, sort: { k: 'pace', d: 1 }, search: (x) => `${x.c.cm} ${x.c.name}`, export: true, exportIcon: true, noCols: true, maxH: 9999 }));
    return `${opt && opt.noAtt ? '' : att}${tbl}${monthSoFar(N, X)}`;
  };
  // month so far: the DS line chart (L1), one line per CM, the three furthest behind coloured in blues, plan dashed (sample curve ending at today's value)
  const TM2 = { gmv: ['Retail GMV pace', (x) => x.c.pace], visits: ['Visits completed', (x) => { const v = sum(x.c.list, (s) => s.vC || 0), p = sum(x.c.list, (s) => s.vP || 0); return p ? v / p : 0; }], ci: ['SEs checked in', (x) => x.active / Math.max(1, x.size)] };
  const monthSoFar = (N, X) => {
    const tm = TM2[S.tm] ? S.tm : 'gmv'; const val = TM2[tm][1]; const days = Math.max(3, Math.ceil(N.V.el || 4)); const mon = P.D.now.toLocaleString('en-GB', { month: 'short' });
    const curve = (x) => { const fin = val(x) * 100; const st = tm === 'gmv' ? 100 : fin * 1.04; const out = []; for (let d = 1; d <= days; d++) { const t = d / days; const nz = ((hs(x.id + tm + d) % 100) / 100 - 0.5) * 6 * (1 - t * 0.6); out.push(Math.round(st + (fin - st) * Math.pow(t, 0.8) + nz)); } out[days - 1] = Math.round(fin); return out; };
    const hot = X.slice().sort((a, b) => val(a) - val(b)).slice(0, 3); const HCL = [PALB.hi, PALB.p, PALB.mid];
    const ser = X.filter((x) => !hot.includes(x)).map((x) => ({ l: x.c.cm, v: curve(x), c: '#d9dee7', w: 1.5 })).concat(hot.map((x, i) => ({ l: x.c.cm, v: curve(x), c: HCL[i], w: 2.5 })));
    const all = ser.flatMap((s) => s.v); const lo = Math.floor(Math.min(...all) / 10) * 10 - 10, hi = Math.ceil(Math.max(...all, 100) / 10) * 10 + 10;
    const chart = P.ch && P.ch.line ? P.ch.line({ w: 1200, h: 260, labels: Array.from({ length: days }, (_, i) => `${i + 1} ${mon}`), series: ser, target: tm === 'gmv' ? 100 : null, min: lo, max: hi, fmt: (v) => `${Math.round(v)}%` }) : '';
    return card2('Month so far', `<div class="vs-ch">${chart}</div>${P.chartKey(hot.map((x, i) => ({ l: x.c.cm, c: HCL[i] })).concat([{ l: 'Other CMs', c: '#d9dee7' }]).concat(tm === 'gmv' ? [{ l: 'Plan (100%)', c: '#14224a' }] : []))}`,
      `${kai(`<b>${esc(hot[0].c.cm)}</b> (${esc(hot[0].c.name)}) has the weakest ${esc(TM2[tm][0].toLowerCase())}, now <b>${pc(val(hot[0]))}</b>, mostly because ${esc(whyOf(hot[0]))}.`, '#/vpcm/' + hot[0].c.id)}${seg2('tm', tm, Object.entries(TM2).map(([k, v]) => [k, v[0]]))}`, 'vt-msf');
  };

  /* ---------- Tab 2 · Team health (health, flags, attendance and capacity) ---------- */
  const healthTab = (N) => {
    const X = model(N); const ses = N.ses; const H = { healthy: 0, watch: 0, risk: 0, new: 0 }; ses.forEach((s) => { H[s.band]++; }); const sc = score(H); const tot = ses.length;
    const donut = P.donut({ size: 168, parts: ['healthy', 'watch', 'risk', 'new'].map((b) => ({ l: BAND[b][0], v: H[b], c: HC[b] })), center: `${sc}`, sub: 'health score', label: 'Team health', fmt: n0 });
    const fac = FACT.map(([l, d, f]) => { const xs = ses.filter(f); const by = {}; xs.forEach((s) => { by[s.cl] = (by[s.cl] || 0) + 1; }); const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0]; return { l, d, n: xs.length, sh: xs.length / Math.max(1, tot), top: top ? N.cl.find((c) => c.id === top[0]) : null }; }).sort((a, b) => b.sh - a.sh);
    const fmx = Math.max(0.01, ...fac.map((x) => x.sh));
    const hcard = card2('Overall team health', `<div class="vt-hg"><div class="vt-hd">${donut}${P.chartKey(['healthy', 'watch', 'risk', 'new'].map((b) => ({ l: `${BAND[b][0]} ${H[b]}`, c: HC[b] })))}</div>
      <div class="vt-fl"><p class="vt-flh">What pulls the score down</p>${fac.map((x) => `<div class="vt-fr" title="${esc(x.d)}"><span class="vt-frn"><b>${esc(x.l)}</b><small>${esc(x.d)}</small></span><span class="vt-frb"><i style="width:${(x.sh / fmx * 100).toFixed(1)}%"></i></span><b class="num">${pc(x.sh)}</b></div>`).join('')}</div></div>`,
      kai(`The team scores <b>${sc}</b>; <b>${esc(fac[0].l.toLowerCase())}</b> pulls it down most (${pc(fac[0].sh)} of SEs), mostly in ${esc(fac[0].top ? fac[0].top.cm + "'s team" : 'one team')}.`, ''));
    // top flag reasons as one AI card: the three biggest, each with where and why
    const reasons = {}; ses.forEach((s) => s.flags.forEach((f) => { const r = cat(f); (reasons[r] = reasons[r] || { n: 0, by: {} }); reasons[r].n++; reasons[r].by[s.cl] = (reasons[r].by[s.cl] || 0) + 1; }));
    const WHY = { 'Late start': 'check-ins land after 10:30, so the first visits slip', 'Key customers lapsing': 'top customers have gone past their usual reorder day', 'Idle for 2 hours or more': 'no visit, call or order for two hours in the day', 'Well below target pace': 'sales are under 60% of where they should be', 'Not on the field': 'no check-in today and no leave in Darwinbox', 'Dormant customer book': 'a large share of their customers have stopped ordering', 'High returns': 'returns run above 6% of their orders' };
    const rs = Object.entries(reasons).sort((a, b) => b[1].n - a[1].n).slice(0, 3);
    const flagAi = `<section class="cc5 vt-c vt-ai"><div class="c5-h"><div class="c5-ht"><h3><span class="vs-oaic">${ic('sparkle', 15)}</span>Top flag reasons</h3></div></div><div class="vt-air">${rs.map(([r, o]) => { const cl = N.cl.find((c) => c.id === Object.entries(o.by).sort((a, b) => b[1] - a[1])[0][0]); return `<div class="vt-ai1"><b>${esc(r)} · ${o.n} SEs</b><p>Mostly in ${esc(cl.cm)}'s team (${o.by[cl.id]}), because ${esc(WHY[r] || 'the same flag keeps repeating')}.</p>${nudge(cl.id, `${o.by[cl.id]} of your SEs are flagged for "${r.toLowerCase()}". What is the plan?`, 'Nudge ' + first(cl.cm))}</div>`; }).join('')}</div></section>`;
    // attendance and capacity by cluster (moved from the old Territories tab)
    const ccols = [
      { k: 'cm', l: 'CM', v: (x) => x.c.cm, r: (x) => `<span class="vp18-n"><b>${esc(x.c.cm)}</b><small class="vp-mu">${esc(x.c.name)}</small></span>` },
      { k: 'st', l: 'Dark stores', num: 1, v: (x) => x.c.stores, r: (x) => n0(x.c.stores) },
      { k: 'ses', l: 'SEs', num: 1, v: (x) => x.size, r: (x) => `${n0(x.size)}<small class="vp-mu">${(x.size / Math.max(1, x.c.stores)).toFixed(1)} per store</small>` },
      { k: 'on', l: 'Checked in', num: 1, v: (x) => x.active / x.size, r: (x) => `${n0(x.active)}<small class="vp-mu">${pc(x.active / x.size)}</small>` },
      { k: 'notin', l: 'Not checked in', num: 1, v: (x) => x.c.duty.notin, r: (x) => `<span class="${x.c.duty.notin / x.size > 0.15 ? 'neg' : ''}">${n0(x.c.duty.notin)}</span>` },
      { k: 'leave', l: 'On leave', num: 1, tip: 'Approved in Darwinbox', v: (x) => x.c.duty.leave, r: (x) => n0(x.c.duty.leave) },
      { k: 'nw', l: 'New joiners', num: 1, v: (x) => x.h.new, r: (x) => n0(x.h.new) },
    ];
    const cap = tcard(P.table({ id: 'vt-cap', title: '<h3 class="vp-tth">Attendance and capacity</h3>', rows: X, cols: ccols, noun: 'CMs', rowGo: (x) => '#/vpcm/' + x.c.id, sort: { k: 'on', d: 1 }, export: true, exportIcon: true, noCols: true, maxH: 9999 }));
    // health by territory (replaces "weakest pockets")
    const lv = ['cluster', 'city', 'store'].includes(S.hlv) ? S.hlv : 'cluster';
    const by = {}; ses.forEach((s) => { const k = lv === 'cluster' ? s.cl : lv === 'city' ? s.cl + '|' + s.city : s.cl + '|' + s.store; const c = N.cl.find((z) => z.id === s.cl) || {}; const o = (by[k] = by[k] || { id: k, name: lv === 'cluster' ? c.name : lv === 'city' ? s.city : s.store, sub: lv === 'cluster' ? c.cm : lv === 'city' ? c.cm : `${s.city} · ${c.cm}`, cl: s.cl, h: { healthy: 0, watch: 0, risk: 0, new: 0 }, n: 0, unf: 0, rs: {} }); o.n++; o.h[s.band]++; if (s.flags.length && !s.cmActed) o.unf++; s.flags.forEach((f) => { const r = cat(f); o.rs[r] = (o.rs[r] || 0) + 1; }); });
    const trows = Object.values(by).map((o) => Object.assign(o, { sc: score(o.h), main: (Object.entries(o.rs).sort((a, b) => b[1] - a[1])[0] || [''])[0] }));
    const tcols = [
      { k: 'name', l: lv === 'cluster' ? 'Cluster' : lv === 'city' ? 'City' : 'Dark store', v: (o) => o.name, r: (o) => `<span class="vp18-n"><b>${esc(o.name)}</b><small class="vp-mu">${esc(o.sub)}</small></span>` },
      { k: 'n', l: 'SEs', num: 1, v: (o) => o.n, r: (o) => n0(o.n) },
      { k: 'sc', l: 'Health', v: (o) => o.sc, r: (o) => `<span class="vt-hc">${hShare(o.h)}<b class="num">${o.sc}</b></span>` },
      { k: 'risk', l: 'At risk', num: 1, v: (o) => o.h.risk, r: (o) => `<span class="${o.h.risk / o.n > 0.3 ? 'neg' : ''}">${n0(o.h.risk)}</span>` },
      { k: 'main', l: 'Main reason', v: (o) => o.main, r: (o) => (o.main ? esc(o.main) : '<span class="vp-mu">None</span>') },
      { k: 'unf', l: 'Not followed up', num: 1, v: (o) => o.unf, r: (o) => n0(o.unf) },
    ];
    const ht = tcard(P.table({ id: 'vt-ht-' + lv, title: '<h3 class="vp-tth">Health by territory</h3>', rows: trows, cols: tcols, noun: lv === 'cluster' ? 'clusters' : lv === 'city' ? 'cities' : 'dark stores', rowGo: (o) => '#/vpcm/' + o.cl, sort: { k: 'sc', d: 1 }, search: (o) => `${o.name} ${o.sub}`, export: true, exportIcon: true, noCols: true, pageSize: 10, maxH: 9999, tools: seg2('hlv', lv, [['cluster', 'Clusters'], ['city', 'Cities'], ['store', 'Dark stores']]) }));
    return `<div class="vt-g2">${hcard}${flagAi}</div>${ht}${cap}`;
  };

  /* ---------- Tab 3 · Field activity (territory-wise, live or table) ---------- */
  const LIVE = [['visit', 'On a visit', '#17895c'], ['moving', 'Moving', '#163a7f'], ['idle', 'Idle 2 h+', '#e8833a'], ['break', 'On break', '#a9c0ee'], ['notin', 'Not checked in', '#d2564b'], ['leave', 'On leave', '#c4ccd9']]; // DS status + standard blues
  const liveOf = (s) => (s.duty === 'leave' ? 'leave' : s.duty === 'notin' ? 'notin' : s.duty === 'brk' || s.duty === 'break' ? 'break' : s.idle ? 'idle' : hs(s.id + 'mv') % 3 ? 'visit' : 'moving');
  let CEN = null;
  const centres = () => { if (CEN) return CEN; const G = window.PGEO && window.PGEO.india; CEN = {}; if (!G || !P.vpGeo) return CEN;
    G.states.forEach((st) => { const ring = st.p.slice().sort((a, b) => b.length - a.length)[0] || []; const cx = sum(ring, (p) => p[0]) / Math.max(1, ring.length), cy = sum(ring, (p) => p[1]) / Math.max(1, ring.length); const cl = P.vpGeo.st2cl[st.n]; if (cl) (CEN[cl] = CEN[cl] || []).push([(cx - 68) * 9.3, (37.4 - cy) * 10]); }); return CEN; };
  const liveMap = (N) => { const G = P.vpGeo; if (!G) return ''; const C = centres(); const cityPos = {};
    const dots = N.ses.map((s) => { const cs = C[s.cl] || [[140, 160]]; const key = s.cl + s.city; if (!cityPos[key]) { const b = cs[hs(key) % cs.length]; cityPos[key] = [b[0] + ((hs(key + 'x') % 100) / 100 - 0.5) * 14, b[1] + ((hs(key + 'y') % 100) / 100 - 0.5) * 14]; }
      const p = cityPos[key]; const st = liveOf(s); const col = (LIVE.find((l) => l[0] === st) || LIVE[0])[2]; return `<circle cx="${(p[0] + ((hs(s.id + 'a') % 100) / 100 - 0.5) * 7).toFixed(1)}" cy="${(p[1] + ((hs(s.id + 'b') % 100) / 100 - 0.5) * 7).toFixed(1)}" r="2.6" fill="${col}" stroke="#fff" stroke-width=".5"><title>${esc(s.name)} · ${esc(s.store)} · ${(LIVE.find((l) => l[0] === st) || LIVE[0])[1]}</title></circle>`; }).join('');
    return `<svg class="vt-live" viewBox="0 0 280 316" role="img" aria-label="Where every SE is now">${G.paths().map((x) => `<path d="${x.d}" fill="#eef1f6" stroke="#fff" stroke-width=".6"/>`).join('')}${dots}</svg>`; };
  const fieldTab = (N) => {
    const X = model(N); const vw = S.fv === 'table' ? 'table' : 'live'; const lv = ['cluster', 'city', 'store'].includes(S.flv) ? S.flv : 'cluster'; const el = Math.max(1, N.V.el || 1);
    const sw = seg2('fv', vw, [['live', 'Live'], ['table', 'Table']]);
    const cnt = LIVE.map(([k, l, c]) => [k, l, c, N.ses.filter((s) => liveOf(s) === k).length]);
    const idleTop = X.slice().sort((a, b) => b.c.list.filter((s) => s.idle).length / b.size - a.c.list.filter((s) => s.idle).length / a.size)[0];
    if (vw === 'live') {
      const per = X.map((x) => { const t = {}; LIVE.forEach(([k]) => { t[k] = x.c.list.filter((s) => liveOf(s) === k).length; }); return { x, t }; });
      const bars = per.map(({ x, t }) => `<a class="vt-lr" href="#/vpcm/${x.c.id}"><span class="vp18-n"><b>${esc(x.c.name)}</b><small class="vp-mu">${esc(x.c.cm)}</small></span><span class="vt-ls">${LIVE.map(([k, l, c]) => (t[k] ? `<i style="flex:${t[k]};background:${P.fill ? P.fill(c) : c}" title="${t[k]} ${l.toLowerCase()}"></i>` : '')).join('')}</span><b class="num">${n0(t.visit + t.moving)}<small> / ${n0(x.size)}</small></b></a>`).join('');
      return card2('Field right now', `<div class="vt-lv"><div class="vt-lm">${liveMap(N)}</div><div class="vt-lst"><div class="vt-lc">${cnt.map(([, l, c, n]) => `<div><i style="background:${c}"></i><span>${esc(l)}</span><b class="num">${n0(n)}</b></div>`).join('')}</div><p class="vt-flh">Working now by cluster</p>${bars}</div></div>`,
        `${kai(`<b>${n0(cnt[0][3] + cnt[1][3])}</b> SEs are working now; <b>${esc(idleTop.c.name)}</b> has the most idle SEs, mostly because their afternoon beats have no visits planned.`, '#/vpteam?tab=field')}${sw}`);
    }
    const by = {}; N.ses.forEach((s) => { const k = lv === 'cluster' ? s.cl : lv === 'city' ? s.cl + '|' + s.city : s.cl + '|' + s.store; const c = N.cl.find((z) => z.id === s.cl) || {}; const o = (by[k] = by[k] || { id: k, cl: s.cl, c, name: lv === 'cluster' ? c.name : lv === 'city' ? s.city : s.store, sub: lv === 'store' ? `${s.city} · ${c.cm}` : c.cm, xs: [] }); o.xs.push(s); });
    const rows = Object.values(by).map((o) => { const xs = o.xs; const vP = sum(xs, (s) => s.vP || 0), vC = sum(xs, (s) => s.vC || 0); const oShare = sum(xs, (s) => s.orders) / Math.max(1, sum(o.c.list || [], (s) => s.orders));
      return Object.assign(o, { n: xs.length, on: xs.filter(working).length, idle: xs.filter((s) => s.idle).length, vis: vP ? vC / vP : 0, vday: vC / xs.length / el, ot: Math.round((o.c.ordersToday || 0) * oShare), db: sum(xs, (s) => s.driveby) / xs.length, fair: xs.filter((s) => s.fairRisk).length, pushes: lv === 'cluster' ? o.c.pushes : null, pushed: lv === 'cluster' ? o.c.pushed : null }); });
    const cols = [
      { k: 'name', l: lv === 'cluster' ? 'Cluster' : lv === 'city' ? 'City' : 'Dark store', v: (o) => o.name, r: (o) => `<span class="vp18-n"><b>${esc(o.name)}</b><small class="vp-mu">${esc(o.sub)}</small></span>` },
      { k: 'on', l: 'On duty', num: 1, v: (o) => o.on / o.n, r: (o) => `${n0(o.on)}<small class="vp-mu">of ${n0(o.n)}</small>` },
      { k: 'idle', l: 'Idle 2 h+', num: 1, v: (o) => o.idle, r: (o) => `<span class="${o.idle / o.n > 0.12 ? 'neg' : ''}">${n0(o.idle)}</span>` },
      { k: 'vis', l: 'Visits done', num: 1, tip: 'Completed against planned visits this month', v: (o) => o.vis, r: (o) => `<span class="${o.vis < 0.8 ? 'neg' : ''}">${pc(o.vis)}</span><small class="vp-mu">${o.vday.toFixed(1)} a day per SE</small>` },
      { k: 'ot', l: 'Orders today', num: 1, v: (o) => o.ot, r: (o) => n0(o.ot) },
      { k: 'db', l: 'Drive-by', num: 1, tip: 'Visits where GPS shows a pass-by with no real stop', v: (o) => o.db, r: (o) => `<span class="${o.db > 0.2 ? 'neg' : ''}">${pc(o.db)}</span>` },
      { k: 'fair', l: 'Fair-day risk', num: 1, v: (o) => o.fair, r: (o) => `${n0(o.fair)}<small class="vp-mu">${pc(o.fair / o.n)} of SEs</small>` },
    ].concat(lv === 'cluster' ? [{ k: 'push', l: 'Pushes today', num: 1, v: (o) => o.pushes || 0, r: (o) => `${n0(o.pushes)}<small class="vp-mu">${n0(o.pushed)} SEs acted</small>` }] : []);
    const tbl = P.table({ id: 'vt-fld-' + lv, title: '<h3 class="vp-tth">Field activity by territory</h3>', rows, cols, noun: lv === 'cluster' ? 'clusters' : lv === 'city' ? 'cities' : 'dark stores', rowGo: (o) => '#/vpcm/' + o.cl, sort: { k: 'vis', d: 1 }, search: (o) => `${o.name} ${o.sub}`, export: true, exportIcon: true, noCols: true, pageSize: 10, maxH: 9999, tools: `${seg2('flv', lv, [['cluster', 'Clusters'], ['city', 'Cities'], ['store', 'Dark stores']])}${sw}` });
    return tcard(tbl);
  };

  /* ---------- Tab 4 · All SEs: each SE against their targets (the CM dashboard's All SEs, read-only) ---------- */
  // VP-03 "no data" at the SE level: a dark store opened from Territories with no SEs or no sales yet (the Prototype control's No data yet / Empty preview it too)
  const sesTab = (N) => { const pv = (P.R && P.R.q && P.R.q.state) || (P.S.vp9 || {}).pv || ''; const st = S.fromTer && S.store;
    if (st && (pv === 'none' || pv === 'empty' || !N.ses.some((x) => x.store === st))) return `<div class="vp-state vs-state"><b>${pv === 'empty' ? `No SEs in ${esc(st)} match these filters` : `No SE data yet for ${esc(st)}`}</b><span>${pv === 'empty' ? 'Try another health, cohort or follow-up filter.' : 'Its SEs show here once they check in and their first orders sync.'}</span></div>`;
    return seTable(N); };

  /* ================= CM profile (Overview and SEs tabs rebuilt; Performance and Actions & history keep the existing pages) ================= */
  const cmOverview = (N, c) => {
    const x = model(N).find((m) => m.id === c.id); const f1 = first(c.cm);
    const bits = whyOf(x); const steady = !x.h.risk && !x.unf && !x.d.lapses.length;
    const ai = strip(steady ? `<b>${esc(c.cm)}</b> is ${x.verdict[0] === 'On pace' ? 'on pace' : 'close to plan'} while the team looks steady, so nothing needs you today.` : (x.verdict[0] === 'On pace' ? `<b>${esc(c.cm)}</b>'s team is on pace; ${esc(bits)}.` : `<b>${esc(c.cm)}</b>'s team is behind plan, mostly because ${esc(bits)}.`) /* 8 Dec UX re-review (10): an on-pace team is not on pace because of a problem */,
      nudge(c.id, `${x.h.risk} of your SEs are at risk and ${x.unf} flagged SEs have not been followed up. What is your plan this week?`, 'Nudge ' + f1) + `<a class="btn sm" href="#/vpdisc/${c.id}">Open discipline</a>`);
    const k = kpis(
      kp('SEs active today', 'users', `${n0(x.active)}<small class="ov-kt">/ ${n0(x.size)}</small>`, [kw(`On the field, ${n0(x.notin)} yet to check in`, x.active / x.size < 0.8)]),
      kp('SEs at risk', 'activity', n0(x.h.risk), [kw('Of the SEs with a health score', x.riskShare > 0.2)]),
      kp('Flags not followed up', 'alert', `${n0(x.unf)}<small class="ov-kt">/ ${n0(x.flagged)}</small>`, [kw(x.unf ? 'Waiting on this CM' : 'All followed up', x.unf > x.flagged * 0.4)]),
      kp('CM discipline gaps', 'target', n0(x.d.lapses.length), [kw(x.d.lapses.length ? x.d.lapses.map((l) => l[0]).slice(0, 2).join(', ') : 'No gaps', x.d.lapses.length > 1)]));
    // team health + discipline summary
    const seg = ['healthy', 'watch', 'risk'].map((b) => (x.h[b] ? `<button type="button" class="${b}" style="flex:${x.h[b] / x.meas}" data-act="vp18" data-k="cseg" data-cl="${c.id}" data-v="${b}" title="${x.h[b]} ${BAND[b][0].toLowerCase()} SEs">${x.h[b] / x.meas >= 0.08 ? pc(x.h[b] / x.meas) : ''}</button>` : '')).join('');
    const cnt = ['healthy', 'watch', 'risk', 'new'].map((b) => `<div><span>${BAND[b][0]}</span><b class="num">${x.h[b]}</b></div>`).join('');
    const hcard = card('Team health', 'Share of scored SEs; click a segment to list them', `<span class="vp-dbar vp-dbar2">${seg}</span><div class="vp-s4 vp18-cnt">${cnt}</div>`);
    const li = (l, v, bad) => `<div class="li"><div class="lm"><div class="lt"><b>${esc(l)}</b></div></div><span class="${bad ? 'neg' : 'vp-mu'} vp-nw">${v}</span></div>`;
    const d = x.d;
    const dcard = card('Management discipline', 'This month, as the CM runs the team', `<div class="list vp-dwl">${li('Stand-up', c.standup ? 'Held at ' + c.standup : 'Not held', !c.standup)}${li('Nudges acted on', `${c.pushed} of ${c.pushes}`, d.nud < 0.6)}${li('Exceptions actioned', pc(d.exc), d.exc < 0.6)}${li('Red SEs contacted', `${c.redsContacted[0]} of ${c.redsContacted[1]}`, d.rd < 0.5)}${li('Explanations waiting', String(d.unans), d.unans > 0)}${li('Call-assist adoption', pc(d.adopt), d.adopt < 0.5)}</div>`, `<a class="cc-va" href="#/vpdisc/${c.id}">Full discipline ${ic('right', 13)}</a>`);
    // where it breaks down
    const lv = S.lvl === 'store' ? 'store' : 'city';
    const by = {}; c.list.forEach((s) => { const key = lv === 'city' ? s.city : s.store; const o = (by[key] = by[key] || { id: key, name: key, city: s.city, ses: 0, risk: 0, unf: 0, gmv: 0, tgt: 0, prev: 0 }); o.ses++; if (s.band === 'risk') o.risk++; if (s.flags.length && !s.cmActed) o.unf++; o.gmv += s.gmv; o.tgt += s.tgt; o.prev += s.prev || 0; });
    const rows = Object.values(by).map((o) => Object.assign(o, { pace: rel(o.gmv, o.tgt, o.prev), gap: lastOn() ? o.gmv - o.prev : o.gmv - o.tgt }));
    const sw = `<div class="pseg" role="tablist">${[['city', 'Cities'], ['store', 'Dark stores']].map(([v, l]) => `<button type="button" role="tab" aria-selected="${lv === v}" class="${lv === v ? 'on' : ''}" data-act="vp18" data-k="lvl" data-v="${v}">${l}</button>`).join('')}</div>`;
    const cols = [
      { k: 'name', l: lv === 'city' ? 'City' : 'Dark store', v: (o) => o.name, r: (o) => (lv === 'store' ? `<span class="vp18-n"><b>${esc(o.name)}</b><small class="vp-mu">${esc(o.city)}</small></span>` : `<b>${esc(o.name)}</b>`) },
      { k: 'ses', l: 'SEs', num: 1, v: (o) => o.ses, r: (o) => o.ses },
      { k: 'risk', l: 'At risk', num: 1, v: (o) => o.risk / o.ses, r: (o) => (o.risk ? `<span class="${o.risk / o.ses > 0.3 ? 'neg' : ''}">${o.risk}</span>` : '<span class="vp-mu">0</span>') },
      { k: 'unf', l: 'Unfollowed', num: 1, v: (o) => o.unf, r: (o) => (o.unf ? `<span class="${o.unf > 2 ? 'neg' : ''}">${o.unf}</span>` : '<span class="vp-mu">0</span>') },
      { k: 'pace', l: 'Retail GMV', num: 1, tip: lastOn() ? 'Retail GMV against the same days last month' : 'Retail GMV against where it should be by today', v: (o) => o.pace, r: (o) => `<span class="${relBad(o.pace) ? 'neg' : ''}">${relTxt(o.pace)}</span>` },
      { k: 'gap', l: lastOn() ? 'Change' : 'Gap to plan', num: 1, tip: lastOn() ? 'Sales minus the same days last month; the most negative is first' : 'Sales minus where they should be by today; the most negative is first', v: (o) => o.gap, r: (o) => `<span class="${o.gap < 0 ? 'neg' : 'pos'}">${o.gap < 0 ? '−' : '+'}${P.inr(Math.abs(o.gap))}</span>` },
    ];
    const tbl = P.table({ id: 'vp18-cmb-' + lv, title: '<h3 class="vp-tth">Where it breaks down</h3>', rows, cols, noun: lv === 'city' ? 'cities' : 'dark stores', rowAct: { act: 'vp18', args: (o) => ({ k: 'cgo', lv, v: o.name, cl: c.id }) }, sort: { k: 'gap', d: 1 }, search: (o) => o.name, export: true, exportIcon: true, noCols: true, pageSize: 10, tools: sw, maxH: 9999 });
    // 7 Dec user ("taking reference from the CM dashboard"): the SE profile's pattern: health (donut centred, bands below) beside the cluster's four targets; discipline as tiles
    const tg = P.vpTgtCard && P.vpCmTargets ? P.vpTgtCard(P.vpCmTargets(c.id)) : ''; const hc2 = P.vpHealthCard ? P.vpHealthCard(c.id) : hcard;
    const dt = (l, v, bad) => `<div class="sp-tile vp-dtl"><span>${esc(l)}</span><b class="${bad ? 'neg' : ''}">${v}</b></div>`;
    const dcard2 = card('Management discipline', 'This month, as the CM runs the team', `<div class="vp-dtg">${dt('Stand-up', c.standup ? 'Held at ' + c.standup : 'Not held', !c.standup)}${dt('Nudges acted on', `${c.pushed} of ${c.pushes}`, d.nud < 0.6)}${dt('Exceptions actioned', pc(d.exc), d.exc < 0.6)}${dt('Red SEs contacted', `${c.redsContacted[0]} of ${c.redsContacted[1]}`, d.rd < 0.5)}${dt('Explanations waiting', String(d.unans), d.unans > 0)}${dt('Call-assist adoption', pc(d.adopt), d.adopt < 0.5)}</div>`);
    void dcard;
    return `${ai}${k}<div class="t3v vp-cmt"><div class="t3-r1 t3-r1b">${hc2}${tg}</div></div>${dcard2}${tcard(tbl)}`;
  };

  /* ================= the route ================= */
  const rt = P.routes.vpteam; rt.actions = (R) => ((((R && R.q) || {}).tab === 'ses') ? cmpSeg() : '');
  rt.render = function (R) {
    // a dark store opened from Sales → Territories (VP-03 drill; 'sestore', not 'store', which is the page's Dark store filter): its SEs, filtered, with the territory path above the table
    // 7 Dec user: one SE directory, in the SEs module; CM & Team no longer has an All SEs tab (old links and the Territories drill land there)
    if (R && R.q && (R.q.tab === 'ses' || R.q.sestore)) { const st = R.q.sestore; setTimeout(() => P.go('#/sedir?tab=all' + (st ? '&sestore=' + encodeURIComponent(st) : '')), 0); return '<div class="vp"></div>'; }
    const N = P.vpNat(); const q = (R && R.q) || {}; const map = { board: 'cms', attn: 'health', capacity: 'health', terr: 'health' }; let tab = map[q.tab] || q.tab; if (!['cms', 'health', 'field', 'ses'].includes(tab)) tab = 'cms';
    const X = model(N); const w = worstOf(X);
    const ai = strip(`<b>${esc(w.c.cm)}</b> (${esc(w.c.name)}) needs you most, mostly because ${esc(whyOf(w))}.`, nudge(w.c.id, `${w.h.risk} of your SEs are at risk and ${w.unf} flagged SEs have not been followed up. What is your plan this week?`, 'Nudge ' + first(w.c.cm)) + open('#/vpcm/' + w.c.id, 'Open ' + first(w.c.cm)));
    const tabs = P.tabs([{ id: 'cms', l: 'CMs' }, { id: 'health', l: 'Team health' }, { id: 'field', l: 'Field activity' }], tab, (id) => '#/vpteam' + (id === 'cms' ? '' : '?tab=' + id));
    const body = { cms: cmsTab, health: healthTab, field: fieldTab }[tab](N);
    const s0 = tab === 'ses' && S.store && S.fromTer ? N.ses.find((x) => x.store === S.store) : null; const c0 = s0 ? N.cl.find((c) => c.id === s0.cl) : null;
    const crumb = s0 && c0 ? `<nav class="vs-crumbs vt-crumb" aria-label="Territory path"><a href="#/vpanalytics?tab=territory">All India</a><span>›</span><a href="#/vpanalytics?tab=territory&cl=${encodeURIComponent(c0.id)}">${esc(c0.name)}</a><span>›</span><a href="#/vpanalytics?tab=territory&cl=${encodeURIComponent(c0.id)}&dcity=${encodeURIComponent(s0.city)}">${esc(s0.city)}</a><span>›</span><b>${esc(S.store)}</b></nav>` : '';
    return `<div class="vp vp18 vt">${headKpis(N)}${ai}${tabs}${crumb}${body}</div>`;
  };

  const prt = P.routes.vpcm; const orig = prt && prt.render; if (prt) prt.actions = (R) => (['performance', 'actions'].includes(((R && R.q) || {}).tab) || /^(delivery|field|discipline|resolution)$/.test(((R && R.q) || {}).tab || '') ? '' : cmpSeg());
  if (prt && orig) prt.render = function (R) {
    const N = P.vpNat(); const c = N.cl.find((z) => z.id === (R && R.arg)); const tab = ((R && R.q) || {}).tab;
    if (!c || !(!tab || tab === 'overview' || tab === 'ses')) return orig.apply(this, arguments);
    const head = P.vpCmHead ? P.vpCmHead(c) : '';
    const tabs = P.tabs([['overview', 'Overview'], ['performance', 'Performance'], ['ses', 'SEs'], ['actions', 'Actions & history']].map(([id, l]) => ({ id, l, c: id === 'ses' ? c.ses : '' })), tab === 'ses' ? 'ses' : 'overview', (id) => `#/vpcm/${c.id}` + (id === 'overview' ? '' : '?tab=' + id));
    return `<div class="vp vp18">${head}${tabs}${tab === 'ses' ? seTable({ ses: c.list, cl: [c] }, true) : cmOverview(N, c)}</div>`;
  };
  P.vp18 = { model, rampTable: (N) => rampT(N), backTable: (N) => backT(N), cmsTab, fieldTab, cmItems: (N) => cmsTab(N, { items: 1 }), worstOf, whyOf, headKpis }; // 7 Dec: the merged CM & Team module (mod-vpses.js) builds on these

  /* 4 Dec rebuild styles (CM & Team = the CM dashboard's My Team, for the VP) */
  P.css && P.css(`
  .vt > .vp-ais{margin:16px 0}.vt .vt-c,.vt > section.vp-ps{margin-top:16px}.vt .vt-g2{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:16px}.vt .vt-g2 > .vt-c{margin-top:16px}@media (max-width:1200px){.vt .vt-g2{grid-template-columns:1fr}}
  .vt-c{display:flex;flex-direction:column;min-width:0}.vt-c > .c5-h{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin:0 0 16px}.vt-c > .dsc-key{justify-content:center;margin-top:12px}
  .vt-na .li{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #eef0f4}.vt-na .li:last-child{border-bottom:0}.vt-na .lm{flex:1;min-width:0}.vt-na .lt b{font:600 14px Inter,sans-serif;color:#14224a}.vt-na .ls{font:400 13px Inter,sans-serif;color:#687083;margin-top:2px}.vt-na .ls b{font-weight:500;color:#14224a}
  .vt-ach{display:grid;grid-template-columns:minmax(56px,1fr) 38px;align-items:center;gap:8px;min-width:104px}.vt-ach b.num{text-align:right;font:600 13.5px Geist,Inter,sans-serif;color:#14224a}
  body .app .main .vt-ach .prog:not(#a):not(#b){overflow:visible;height:8px}body .app .main .vt-ach .prog > b:not(#a):not(#b){display:block!important;top:-4px;bottom:-4px;width:2px;background:#8a96b3;opacity:1}
  .vt-hb{display:flex;gap:2px;height:8px;width:100%;min-width:56px;border-radius:4px;overflow:hidden}.vt-hb i{display:block;height:100%}
  .vt-hc{display:grid;grid-template-columns:minmax(56px,1fr) 26px;align-items:center;gap:8px;min-width:92px}.vt-hc b.num{text-align:right;font:600 13.5px Geist,Inter,sans-serif;color:#14224a}
  .vt-hg{display:grid;grid-template-columns:200px minmax(0,1fr);gap:28px;align-items:center;flex:1}.vt-hd{display:flex;flex-direction:column;align-items:center;gap:12px}.vt-hd .dsc-key{justify-content:center;flex-wrap:wrap}
  .vt-flh{margin:0 0 8px;font:600 11.5px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#6b7385}
  .vt-fr{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) 44px;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid #eef0f4}.vt-fr:last-child{border-bottom:0}
  .vt-frn{display:flex;flex-direction:column;gap:2px;min-width:0}.vt-frn b{font:600 13.5px Inter,sans-serif;color:#14224a}.vt-frn small{font:400 12px Inter,sans-serif;color:#687083;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .vt-frb{height:8px;border-radius:4px;background:#eef1f6;overflow:hidden}.vt-frb i{display:block;height:100%;border-radius:4px;background:#3d63b8}.vt-fr > b.num{text-align:right;font:600 13.5px Geist,Inter,sans-serif;color:#14224a}
  @media (max-width:1300px){.vt-hg{grid-template-columns:1fr}}
  .vt-ai{border:1.5px solid transparent!important;background:var(--ai-fill,linear-gradient(110deg,#f3edff,#fdf1e6)) padding-box,var(--ai-border,linear-gradient(110deg,#d9cdf7,#f3dfb0)) border-box!important}.vt-ai h3{display:flex;align-items:center;gap:8px}
  .vt-air{display:flex;flex-direction:column;gap:12px}.vt-ai1{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;align-items:center;padding:12px 16px;border-radius:8px;background:rgba(255,255,255,.72)}.vt-ai1 b{font:600 14px Inter,sans-serif;color:#14224a}.vt-ai1 p{grid-column:1;margin:0;font:400 13px/1.45 Inter,sans-serif;color:#44506c}.vt-ai1 .btn{grid-column:2;grid-row:1 / span 2}
  .vt-lv{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:28px;align-items:start}.vt-lm{display:flex;justify-content:center}.vt-live{width:100%;max-width:420px}
  .vt-lc{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 16px}.vt-lc > div{display:grid;grid-template-columns:10px minmax(0,1fr) auto;align-items:center;gap:8px;padding:10px 12px;border:1px solid #e8ebf1;border-radius:8px}.vt-lc i{width:10px;height:10px;border-radius:50%}.vt-lc span{font:500 12.5px Inter,sans-serif;color:#44506c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vt-lc b{font:600 15px Geist,Inter,sans-serif;color:#14224a}
  .vt-lr{display:grid;grid-template-columns:minmax(120px,1fr) minmax(0,1.6fr) 72px;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #eef0f4;text-decoration:none;color:inherit}.vt-lr:last-child{border-bottom:0}.vt-lr:hover b{color:#2f5fc4}
  .vt-ls{display:flex;gap:2px;height:10px;border-radius:4px;overflow:hidden}.vt-ls i{display:block;height:100%}.vt-lr > b.num{text-align:right;font:600 13.5px Geist,Inter,sans-serif;color:#14224a}.vt-lr > b.num small{font-weight:500;color:#8a93a8}
  @media (max-width:1200px){.vt-lv{grid-template-columns:1fr}}
  .vt .vp18-tc{margin-top:16px}.vt > .vt-crumb{margin:16px 0 0}.vs-rx{margin-top:16px}.vs-rx > section{margin-top:16px}
  /* 7 Dec DS audit: progress bars in the DS blue gradient; sub-headings inside a chart 14/600 sentence case; AI tiles hairline + 14px; tables framed */
  .vt-frb i{background:linear-gradient(90deg, #9db7ec 0%, #7d9de0 45%, #5b80d0 80%, #3d63b8 100%)!important}
  .vt .vt-flh{font:600 14px Inter,sans-serif!important;letter-spacing:0!important;text-transform:none!important;color:#14224a!important;margin:0 0 8px}
  .vt .vt-ai1{border:1px solid #e8ebf1;padding:14px}
  body .app .main .vt .vp18-tc .tscroll:not(#a):not(#b):not(#c):not(#d){border:1px solid #e8ebf1!important;border-radius:8px!important}
  
  /* 7 Dec: CM profile in the SE profile's pattern */
  .app.r-vpcm .hero2-t h1,.app.r-vpcm .hero2 > .fbar-main{display:none!important}
  .vp-cmt{margin-top:16px}.vp-cmt .t3-r1b > .vs-c{margin:0!important}.vp-cmt .vq-bands{grid-template-columns:repeat(2,minmax(0,1fr))!important}.vp-cmt .t3-tg2{display:flex;flex-direction:column}.vp-cmt .t3-tg2 > .t3-to{flex:1;display:flex;flex-direction:column;justify-content:center}
  .vp-dtg{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}@media (max-width:1300px){.vp-dtg{grid-template-columns:repeat(3,minmax(0,1fr))}}
  .vp-dtl{display:flex;flex-direction:column;gap:6px;padding:12px 14px;border:1px solid #e8ebf1;border-radius:8px}.vp-dtl > span{font:400 12.5px Inter,sans-serif;color:#687083}.vp-dtl > b{font:600 16px Geist,Inter,sans-serif;color:#14224a}.vp-dtl > b.neg{color:#b42318}
`);
})();
