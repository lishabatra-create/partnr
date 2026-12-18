/* 8 Dec user (approved): VP Beat plans, "is the plan working?" sections. Kept out of mod-vpfield.js (the field session's file):
   it reads the page's own beat model through P.vpfBeat() and adds, on the Beat plans tab only:
   1 · Plan followed vs pace: one dot per cluster, four quadrants, a dot opens the cluster's SEs; beside it the Beat plan results insights list
   2 · Planned-visit funnel by visit type: planned → visited → ordered → value
   3 · Weekly plan trend: plan followed % on top, sales against target pace below, sharing the weeks; shaded weeks are the weeks the AI
       changed plans (hover says what changed). Two charts, never a dual axis.
   4 · Needs your attention: a row for SEs who keep missing planned visits (a third or more, this week and last).
   New patterns: not in the Figma file yet (edit access denied), logged in the changelog. */
(function () {
  'use strict';
  const P = window.P; if (!P || !P.routes) return; const D = P.D, esc = P.esc;
  const ic = (n, s = 14) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px" `);
  const pc = (x) => `${Math.round(x * 100)}%`; const n0 = (v) => P.num(Math.round(v)); const sum = (a, f) => a.reduce((m, x) => m + (f(x) || 0), 0);
  const hs = (s) => { let h = 0; s = String(s); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
  const rn = (k, a, b) => a + (hs(k) % 1000) / 1000 * (b - a);
  const GOAL = 0.9; // plan adherence goal, as in Needs your attention ("goal 90%")
  const card = (t, sub, body, cls) => `<section class="cc5 vs-c ${cls || ''}"><div class="c5-h"><div class="c5-ht"><h3>${esc(t)}</h3>${sub ? `<p class="sub ds-hsub">${esc(sub)}</p>` : ''}</div></div>${body}</section>`;
  const S0 = (P.vpH && P.vpH.S) ? (P.vpH.S.vbx = P.vpH.S.vbx || {}) : {};
  P.A.vbFnT = (d) => { S0.fnT = d.v; }; P.A.vbTrK = (d) => { S0.trK = d.v; };
  const short = (n) => String(n || '').replace('North Cluster ', 'N. Cluster ').replace('Bangalore & Kerala', 'Bangalore & K.');

  /* 1 · Plan followed vs pace (scatter, one dot per cluster) */
  /* 9 Dec user ("what is this design… change it for the better"): the scatter is gone. One row per cluster, worst first:
     planned visits done against the 90% goal, and month pace against 100%, as two bars with a goal tick each */
  const grid = (B) => {
    const cls = B.cls.filter((o) => o.n); if (!cls.length) return '';
    const tn = (v, g) => (v >= g ? 'g' : v >= g * 0.9 ? 'w' : 'r');
    const bar = (v, g, max, lbl) => `<span class="vb-cb" data-vh="${esc(`<b>${lbl}</b><span>${pc(v)} · goal ${pc(g)}</span>`)}"><span class="vb-cbt"><i class="${tn(v, g)}" style="width:${(Math.min(max, v) / max * 100).toFixed(1)}%"></i><em style="left:${(g / max * 100).toFixed(1)}%"></em></span><b class="num">${pc(v)}</b></span>`;
    const rows = cls.slice().sort((a, b) => (a.adh - GOAL) + ((a.c.pace || 0) - 1) - ((b.adh - GOAL) + ((b.c.pace || 0) - 1))).map((o) => `<a class="vb-cr" href="#/vpfield/${encodeURIComponent(o.cl)}"><span class="vb-cn"><b>${esc(o.name)}</b><small>${o.n} SEs</small></span>${bar(o.adh, GOAL, 1, `${o.name} · planned visits done`)}${bar(o.c.pace || 0, 1, 1.25, `${o.name} · month pace`)}</a>`).join('');
    return card('Plan followed and pace by cluster', '', `<div class="vb-ch"><span></span><span>Planned visits done</span><span>Month pace</span></div><div class="vb-cl">${rows}</div><div class="vb-ck"><span><em></em>Goal: 90% of visits, 100% of pace</span></div>`, 'vb-grid');
  };

  /* the insights list beside it: why each cluster sits where it does */
  const results = (B) => { const out = B.cls.filter((o) => o.n).map((o) => { const p = o.c.pace || 0; const ok = o.adh >= GOAL, on = p >= 1;
      const rs = B.R.filter((r) => r.s.cl === o.cl); const ord = sum(rs, (r) => r.ord) || 1; const callSh = sum(rs, (r) => r.oC) / ord; const conv = sum(rs, (r) => r.oV) / Math.max(1, sum(rs, (r) => r.vd)); const miss = sum(rs, (r) => r.pv - r.vd);
      const why = ok && on ? `Plan followed and on pace; ${pc(conv)} of visits end in an order` : ok ? `Plan followed but ${pc(conv)} of visits end in an order` : on ? `On pace despite ${n0(miss)} missed visits; calls bring ${pc(callSh)} of orders` : `${n0(miss)} planned visits missed and sales behind; calls bring ${pc(callSh)} of orders`;
      return { s: (!ok && !on ? 3 : ok !== on ? 2 : 0) + Math.abs(o.adh - GOAL) + Math.abs(p - 1), k: pc(o.adh), tone: ok ? 'pos' : 'neg', pre: `${esc(o.name)} did `, post: ` of planned visits, ${pc(p)} of month pace`, /* 8 Dec UX fix: both missed ranks first */ why, href: `#/vpfield/${encodeURIComponent(o.cl)}` }; });
    return P.vpIns ? P.vpIns({ title: 'Beat plan insights', va: '#/vpbeat?tab=plans&to=vpf-ter', items: out.sort((a, b) => b.s - a.s).slice(0, 4) }).replace('class="vi-l vi-l', 'class="vi-l vi-one vi-l') : ''; };

  /* 2 · Planned-visit funnel by visit type */
  const funnel = (B) => {
    const TY = [['First order', 'first'], ['Reactivation', 'react'], ['Partnr switch', 'partnr'], ['Repeat order', 'repeat']];
    /* orders and value by type are the same as "Orders from beats by type"; planned and visited visits by type are sample splits:
       first-order and reactivation visits are planned more often than they convert, repeat visits less (F), and are skipped a little more (G) */
    const F = { first: 1.6, react: 1.25, partnr: 1, repeat: 0.75 }, G = { first: 0.9, react: 0.95, partnr: 1, repeat: 1.06 };
    const PV = sum(B.R, (r) => r.pv), VD = sum(B.R, (r) => r.vd);
    const raw = TY.map(([l, k]) => ({ l, k, w: sum(B.R, (r) => r.pv * r.mix[k]) * F[k] })); const wT = sum(raw, (x) => x.w) || 1; raw.forEach((x) => { x.pv = PV * x.w / wT; x.v0 = x.pv * G[x.k]; }); const vT = sum(raw, (x) => x.v0) || 1;
    const rows = raw.map((x) => { const vd = VD * x.v0 / vT; const od = sum(B.R, (r) => r.oV * r.mix[x.k]); const gv = sum(B.R, (r) => (r.ord ? r.gmv * (r.oV * r.mix[x.k]) / r.ord : 0)); return { l: x.l, pv: x.pv, vd, od, gv }; });
    /* 9 Dec user ("does not follow the design system, does not represent the concept"): a real funnel. Pick a visit type (or all);
       three centred steps narrow from planned to visited to ordered, with the drop between steps, then the value it brought */
    const all = { l: 'All visits', pv: sum(rows, (r) => r.pv), vd: sum(rows, (r) => r.vd), od: sum(rows, (r) => r.od), gv: sum(rows, (r) => r.gv) };
    const L2 = [all].concat(rows); const cur = L2.find((r) => r.l === S0.fnT) || all;
    const sw = `<div class="pseg vb-fsw" role="tablist" aria-label="Visit type">${L2.map((r) => `<button type="button" role="tab" aria-selected="${r === cur}" class="${r === cur ? 'on' : ''}" data-act="vbFnT" data-v="${esc(r.l)}">${esc(r.l)}</button>`).join('')}</div>`;
    const stp = [['Planned', cur.pv, 'a'], ['Visited', cur.vd, 'b'], ['Ordered', cur.od, 'c']];
    const fz = stp.map(([l, v, c], i) => `${i ? `<div class="vb-fd"><span>${pc(v / Math.max(1, stp[i - 1][1]))} ${i === 1 ? 'of planned visits done' : 'of visits ended in an order'}</span></div>` : ''}<div class="vb-fz"><span class="vb-fzb ${c}" style="width:${Math.max(18, v / Math.max(1, cur.pv) * 100).toFixed(1)}%" data-vh="${esc(`<b>${l}</b><span>${n0(v)} ${l === 'Ordered' ? 'orders' : 'visits'}</span>`)}"><b class="num">${n0(v)}</b></span><small>${l}</small></div>`).join('');
    const body = `${sw}<div class="vb-fun">${fz}</div><div class="vb-fval"><span>Sales from these orders</span><b class="num">${P.inr(cur.gv)}</b></div>`;
    return card('Planned-visit funnel', '', body, 'vb-funnel');
  };

  /* 3 · Weekly plan trend: two small charts sharing the weeks; shaded weeks are AI plan changes */
  const trend = (B) => {
    const nw = D.now; const mAgo = (nw.getDay() + 6) % 7; const adh = sum(B.xs, (x) => x.adh) / Math.max(1, B.xs.length); const pace = sum(B.cls, (o) => (o.c.pace || 0) * o.n) / Math.max(1, sum(B.cls, (o) => o.n));
    const sk = B.cls.map((o) => o.cl).sort().join('');
    const W = []; for (let i = 5; i >= 0; i--) /* 8 Dec UX fix: the same 6 weeks as Weekly orders from beats */ { const d = new Date(nw.getFullYear(), nw.getMonth(), nw.getDate() - mAgo - 7 * i); W.push({ d, l: `${d.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]}`, a: i ? Math.min(0.98, adh + rn(sk + 'wa' + i, -0.07, 0.04) - i * 0.004) : adh, p: i ? pace + rn(sk + 'wp' + i, -0.08, 0.05) - i * 0.003 : pace, now: !i }); }
    // sample AI plan changes (the AI rebuilds the rolling plan on its own; the CM only sees what changed)
    const CH = [[5, 'AI moved 410 visits from slow repeat customers to lapsing ones across 3 clusters'], [2, 'AI added Partnr-switch visits for the 20W40 campaign in every cluster'], [0, 'AI shifted 96 Hyderabad visits to the 15 dark stores still open']];
    CH.forEach(([i, t]) => { const w = W[W.length - 1 - i]; if (w) w.ch = t; });
    /* 9 Dec user ("I asked for the line chart showing trend, like the reference"): one line chart in the reference style, navy line with
       points and a fading area, dashed goal line, legend below; a switch picks the measure. AI plan changes are in the point hover */
    const mk = S0.trK === 'p' ? 'p' : 'a'; const lbl = mk === 'a' ? 'Planned visits done' : 'Month pace to target'; const goal = mk === 'a' ? GOAL : 1;
    const ln = P.line ? P.line({ w: 600, h: 240, labels: W.map((w) => (w.now ? 'Now' : w.l)), series: [{ l: lbl, v: W.map((w) => w[mk]), c: '#1f3a7a', area: 1, fade: 0.22, dots: 1 }, { l: mk === 'a' ? 'Goal 90%' : 'On pace', v: W.map(() => goal), c: '#5b7fd0', dash: 1 }], fmt: pc, min: mk === 'a' ? 0.6 : 0.6, max: mk === 'a' ? 1 : 1.4 }) : '';
    const sw = `<div class="pseg vb-fsw" role="tablist" aria-label="Measure">${[['a', 'Planned visits done'], ['p', 'Month pace']].map(([k, l]) => `<button type="button" role="tab" aria-selected="${k === mk}" class="${k === mk ? 'on' : ''}" data-act="vbTrK" data-v="${k}">${l}</button>`).join('')}</div>`;
    const chg = W.filter((w) => w.ch); const cl = chg.length ? `<div class="vb-tch">${chg.map((w) => `<span data-vh="${esc(`<b>Week of ${w.l}</b><span>${esc(w.ch)}</span>`)}">${ic('sparkle', 13)}AI changed plans · ${w.now ? 'this week' : `week of ${w.l}`}</span>`).join('')}</div>` : '';
    const body = `${sw}${ln}<div class="vt-lk"><span><i class="d"></i>${lbl}</span><span><i class="ds"></i>${mk === 'a' ? 'Goal 90%' : 'On pace'}</span></div>${cl}`;
    return card('Weekly plan trend', '', body, 'vb-trend');
  };

  /* 4 · Needs your attention: SEs who keep missing planned visits */
  const missSet = (B) => B.xs.map((x, i) => ({ x, r: B.R[i], r0: B.R0[i] })).filter((o) => o.x.s.duty !== 'leave' && o.x.adh < 0.67 && o.r0 && o.r0.pv && (o.r0.pv - o.r0.vd) / o.r0.pv >= 1 / 3) /* 8 Dec UX fix: missed a third this week AND last week */.sort((a, b) => a.x.adh - b.x.adh);
  const missRow = (B) => { B = P.vpfBeat({ per: 'week' }); const M = missSet(B); /* 8 Dec UX re-review: pinned to this week and last week, whatever the page period */ if (!M.length) return ''; const gap = sum(M, (o) => Math.max(0, o.r.tgt - o.r.gmv));
    const by = {}; M.forEach((o) => { by[o.x.s.cl] = (by[o.x.s.cl] || 0) + 1; }); const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0]; const c = B.N.cl.find((z) => z.id === top[0]) || {};
    const acted = M.filter((o) => o.x.s.cl === top[0] && P.vpfLx && P.vpfLx(o.x.s).acted).length;
    return `<tr class="c5-tr" data-act="modal" data-n="vpbMiss"><td><b>${n0(M.length)} SE${M.length === 1 ? '' : 's'} missing a third of planned visits</b><span class="c5-muted">${Object.keys(by).length === 1 ? 'All' : 'Most'} in ${esc(c.name || '')} · this week and last week</span></td><td><span class="na-p high">High</span></td><td class="vpf-gap"><b class="num">${P.inr(gap)}</b><span class="c5-muted">At ${pc(sum(M, (o) => o.r.gmv) / Math.max(1, sum(M, (o) => o.r.tgt)))} of target</span></td><td class="vpf-cmf"><b>${esc(String(c.cm || '').split(' ')[0])} acted on ${acted} of ${top[1]} SE${top[1] === 1 ? '' : 's'}</b><span class="c5-muted">${acted ? 'Last action today' : 'No action yet'}</span></td><td class="ov-act"><button type="button" class="btn xs" data-act="modal" data-n="vpbMiss">Review</button></td></tr>`; };
  P.modals.vpbMiss = () => { const B = P.vpfBeat({ per: 'week' }); const M = missSet(B); const chev = ic('right', 14);
    const list = M.slice(0, 40).map((o) => `<a class="li vpf-li" href="#/vpse/${encodeURIComponent(o.x.s.id)}" data-act="close" data-w="modal"><div class="lm"><div class="lt"><b>${esc(o.x.s.name)}</b></div><div class="ls">${esc(o.x.s.store)} · ${esc(o.x.s.cm)}</div></div><span class="vp-mu">${n0(o.r.pv - o.r.vd)} of ${n0(o.r.pv)} missed · last week ${n0(o.r0.pv - o.r0.vd)}</span>${chev}</a>`).join('');
    return { title: 'SEs missing a third of planned visits', sub: 'This week and last; an SE opens their profile, read-only', body: `<div class="list vpf-list">${list || '<p class="vp-mu">None right now.</p>'}</div>` }; };

  const r = P.routes.vpbeat; if (!r || r.__vb) return; const r0 = r.render;
  r.render = function (R) { let h = r0.apply(this, arguments); const tab = (R && R.q && R.q.tab) || ''; if (tab && tab !== 'plans') return h;
    try { if (!P.vpfBeat) return h; const B = P.vpfBeat();
      // the missed-visits row: in Needs your attention when All or SEs is shown, before the first High row (after the Critical ones)
      const sel = (/aria-selected="true"[^>]*data-k="attT" data-v="(\w+)"/.exec(h) || [])[1] || 'all'; const row = missRow(B);
      if (row && (sel === 'all' || sel === 'se')) { const tb = h.indexOf('<tbody>', h.indexOf('vp-attn')); if (tb > 0) { const end = h.indexOf('</tbody>', tb); const seg = h.slice(tb, end); const hi = seg.search(/<tr[^>]*>(?:(?!<\/tr>)[\s\S])*na-p (high|medium)/); const at = hi >= 0 ? tb + hi : end; h = h.slice(0, at) + row + h.slice(at);
        h = h.replace(/(data-k="attT" data-v="all">All<span class="n num">)(\d+)/, (m, a, n) => a + (+n + 1)).replace(/(data-k="attT" data-v="se">[\s\S]*?<span class="n num">)(\d+)/, (m, a, n) => a + (+n + 1)); } }
      const add = `<div class="vs-row vs-r2 vb-r1">${grid(B)}${results(B)}</div><div class="vs-row vs-r2 vb-r2">${funnel(B)}${trend(B)}</div>`;
      const i = h.indexOf('class="vs-row vs-r2 vpf-r32'); if (i > 0) { const j = h.lastIndexOf('<', i); h = h.slice(0, j) + add + h.slice(j); } else h += add;
    } catch (e) { console.warn('vpbeatx', e); }
    return h; };
  r.__vb = 1;
  P.after && P.after.push(() => { if (typeof document === 'undefined') return; const m = /[?&]to=([\w-]+)/.exec(location.hash || ''); if (!m || !/^#\/vpbeat/.test(location.hash)) return; const el = document.getElementById('tbl-' + m[1]) || document.getElementById(m[1]); if (el && el.scrollIntoView) setTimeout(() => el.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60); });
})();
