/* Chart components (4 Dec 2026, user: "every infographic is a component or a variation of one").
   One palette, three components. Every bar chart, share bar and ranked bar list in the app is built from these.

   Palette (blue only; cohorts are the one multi-colour exception and keep P.COHORT colours):
     P.PAL.hi #163a7f  current / selected / own bar (navy)
     P.PAL.mid #9db7ec  every other bar of a one-measure chart
     P.PAL.ramp         parts of a stacked or share bar, largest first: #2f55a8 #4f78c9 #7d9de0 #a9c0ee #c5d4f3 #dde6f8
     P.PAL.other #d9dee7  "Other" / remainder part
     P.PAL.track #eef1f6  empty track of a ranked bar

   C1  P.vbars(o)     vertical capsule bars (the Beat plan results style): one measure, or stacked parts
       o.items  [{ l, v, on?, chg?, tl?, tt?: [[label, value]], parts?: [number per series], act? }]
       o.series [{ l, c? }]   only for stacked bars; series[0] sits at the bottom
       o.fmt    value → text (axis and tooltip)   o.label  aria label   o.x  axis title   o.h  plot height (220)
   C2  P.shareBar(o)  one 100% bar split into parts, 8px corners, 2px gaps; o.parts [{ l, v, c? }], o.key
   C3  P.rankRows(o)  ranked list: name · bar · value · share · change; o.rows [{ l, v, c?, share?, chg?, attr? }], o.fmt
   P.chartKey(list)   the key under a chart: [{ l, c }] → swatch + name, never a number */
(function () {
  'use strict';
  const P = window.P; if (!P) return;
  const esc = P.esc;

  const PAL = (P.PAL = { hi: '#163a7f', primary: '#3d63b8', mid: '#9db7ec', other: '#d9dee7', track: '#eef1f6', target: '#8a96b3',
    ramp: ['#2f55a8', '#4f78c9', '#7d9de0', '#a9c0ee', '#c5d4f3', '#dde6f8'] });
  // the older chart palette points at the same blues, so every chart that still reads P.CHART follows the decided colours
  if (P.CHART) { P.CHART.cat = PAL.ramp.slice(); P.CHART.other = PAL.other; }
  P.palAt = (i) => PAL.ramp[i] || PAL.other;

  const nice = (v) => { if (!(v > 0)) return 1; const e = Math.pow(10, Math.floor(Math.log10(v))); const m = v / e; return ([1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((c) => m <= c) || 10) * e; };
  const fmt0 = (v) => P.num(Math.round(v));

  P.chartKey = (list) => (list && list.length ? `<div class="dsc-key">${list.map((k) => `<span><i style="background:${k.c}"></i>${esc(k.l)}</span>`).join('')}</div>` : '');

  /* C1 · vertical capsule bars */
  P.vbars = (o) => {
    const items = o.items || []; const fmt = o.fmt || fmt0; const ser = o.series || null;
    const cols = ser ? ser.map((s, i) => s.c || P.palAt(i)) : null;
    const grp = !!(o.grouped && ser); const HATCH = 'repeating-linear-gradient(45deg, #eef1f6 0 3px, #d4dbe7 3px 6px)'; const colAt = (i) => (ser[i].hatch ? HATCH : cols[i]);
    const tot = (x) => (grp ? Math.max(0, ...(x.parts || []).map((v) => +v || 0)) : ser ? P.sum(x.parts || [], (v) => +v || 0) : +x.v || 0);
    const peak = Math.max(1, ...items.map(tot), o.target ? +o.target.v || 0 : 0);
    const stp = (v) => { const e = Math.pow(10, Math.floor(Math.log10(v))); return ([1, 2, 2.5, 5, 10].find((c) => v / e <= c) || 10) * e; }; const mx = stp((peak * 1.04) / 4) * 4; /* round ticks: 0, ¼, ½, ¾, top */ const pc = (v) => ((v / mx) * 100).toFixed(2) + '%';
    const hasChg = items.some((x) => x.chg != null);
    const bar = (x) => {
      const t = tot(x);
      const cs = x.cols || cols; const segs = grp ? '' : ser ? (x.parts || []).map((v, i) => ({ v: +v || 0, c: cs[i] })).reverse().filter((p) => p.v > 0).map((p) => `<i style="flex:${p.v.toFixed(3)} 1 0;background:${p.c}"></i>`).join('')
        : `<i style="flex:1;background:${x.c || (x.on ? PAL.hi : PAL.mid)}"></i>`;
      const tt = x.tt || (grp ? (x.parts || []).map((v, i) => [ser[i].l, fmt(+v || 0), ser[i].hatch ? '#dfe4ec' : cols[i]]) : ser ? (x.parts || []).map((v, i) => [ser[i].l, fmt(+v || 0), cs[i]]).reverse().concat([['Total', fmt(t)]]) : [[o.vl || 'Value', fmt(t)]]);
      const chg = x.chg != null && Math.round(x.chg * 100) ? `<span class="cap-p ${x.chg >= 0 ? 'up' : 'dn'}" style="bottom:calc(${pc(t)} + 8px)">${x.chg >= 0 ? '▲' : '▼'} ${Math.abs(Math.round(x.chg * 100))}%</span>` : '';
      return `<div class="cap-c dsc-c${x.on ? ' on' : ''}" tabindex="0"${x.act ? ' ' + x.act : ''}><div class="cap-a">${chg}
        <div class="cap-tt" role="tooltip" style="bottom:calc(${Math.min((t / mx) * 100, 55).toFixed(1)}% + 38px)"><b>${esc(x.tl || x.l)}</b>${tt.map((r) => `<span>${r[2] ? `<i style="background:${r[2]}"></i>` : ''}${esc(r[0])}<em>${r[1]}</em></span>`).join('')}</div>
        ${grp ? `<span class="dsc-gp">${(x.parts || []).map((v, i) => `<span class="cap-s" style="height:${pc(+v || 0)}"><i style="flex:1;background:${colAt(i)}"></i></span>`).join('')}</span>` : `<span class="cap-s" style="height:${pc(t)}">${segs}</span>`}</div><span class="cap-l">${esc(x.l)}</span></div>`;
    };
    const ticks = [0, 0.25, 0.5, 0.75, 1];
    const key = o.key === false ? '' : ser ? P.chartKey(ser.map((s, i) => ({ l: s.l, c: s.hatch ? '#dfe4ec' : cols[i] })).concat(o.target ? [{ l: o.target.l || 'Target', c: PAL.target }] : [])) : o.key ? P.chartKey(o.key) : '';
    return `<div class="dsc${hasChg ? ' dsc-chg' : ''}${items.length > 12 ? ' dsc-many' : ''}"><div class="dsc-ch"><div class="dsc-ya">${ticks.map((t) => `<span style="bottom:${t * 100}%">${fmt(mx * t)}</span>`).join('')}</div>
      ${o.target ? `<div class="dsc-tgl" style="height:${o.h || 220}px"><span><i style="bottom:${((+o.target.v / mx) * 100).toFixed(2)}%"></i></span></div>` : ''}<div class="cap dsc-cap" role="img" aria-label="${esc(o.label || 'Bar chart')}" style="height:${o.h || 220}px">${items.map(bar).join('')}</div></div>${o.x ? `<p class="dsc-x">${esc(o.x)}</p>` : ''}${key}</div>`;
  };

  /* Every older bar chart (P.ch.bars, SVG) now draws with C1, so all bar charts share one look and one palette.
     One series: navy for the bar its caller marked (current week, own SE), light blue for the rest.
     Several series: stacked or side by side; blues by order, a hatched series stays hatched (targets), greys stay grey. */
  if (P.ch && P.ch.bars) {
    const NAVY = /^#(163a7f|1d4590|14224a|0e2557)$/i; const GREY = /^#(c4ccd9|c9d0dc|e6e9ef|d9dee7|d9dfe8|cfd5e1|b8bfcc|d4dbe7|c3cad8|dde3ec|e8edf5)$/i;
    const BLUE = /^#(2f55a8|2f55a4|3d63b8|4e74c9|4f78c9|5b80d0|5b7fd0|6380cc|6b8ad4|7d9de0|8fb0e8|9db7ec|a9c0ee|b9c9ec|bfd1f5|c5d4f3|c9d6f2|2f6ed8|2f6fe4|4f86ef)$/i;
    const pick = (c, j) => { const h = String(P.lineC ? P.lineC(c) : c || ''); if (NAVY.test(h)) return PAL.ramp[0]; if (GREY.test(h)) return PAL.other; if (BLUE.test(h)) return j ? PAL.ramp[3] : PAL.ramp[1]; return PAL.ramp[Math.min(5, j * 2)]; };
    P.ch.bars = (o) => {
      const ser = o.series || []; const labels = o.labels || []; const fm = o.fmt || ((v) => P.num(v));
      const colOf = (q, i, v) => (typeof q.c === 'function' ? q.c(i, v) : q.c);
      const lab = (l, i) => (!o.skipLabel || i % o.skipLabel === 0 || i === labels.length - 1 ? l : '');
      const act = (i) => (o.click ? `data-act="${o.click}" data-i="${i}"` : '');
      const h = Math.max(160, (o.h || 200) - 10); const target = o.target ? { v: o.target, l: o.targetL || 'Target' } : null;
      if (ser.length === 1 && !ser[0].hatch) {
        return P.vbars({ h, fmt: fm, target, vl: ser[0].l || 'Value', label: o.label || ser[0].l || 'Bar chart',
          items: labels.map((l, i) => { const v = ser[0].v[i] || 0; return { l: lab(l, i), tl: l, v, on: NAVY.test(String(colOf(ser[0], i, v) || '')), act: act(i) }; }) });
      }
      const series = ser.map((q, j) => ({ l: q.l || '', hatch: !!q.hatch, c: q.hatch ? null : pick(colOf(q, 0, 0), j) }));
      return P.vbars({ h, fmt: fm, target, grouped: !o.stack, series, label: o.label || 'Bar chart', items: labels.map((l, i) => ({ l: lab(l, i), tl: l, parts: ser.map((q) => q.v[i] || 0), act: act(i) })) });
    };
  }

  /* C4 · donut and ring (P.donut). One size (112px, ring 1/8 of it), square ends, 2px gap between parts, track #eef1f6.
     o.parts [{ l, v, c?, href? }]  parts use the blue ramp by order; o.center (Geist 600)  o.sub (Inter 500 muted)
     Ring variant: o.ring = 0..1 → a single navy arc on the track (visits that became orders, plan done). */
  P.donut = (o) => {
    const S = o.size || 112, sw = Math.round(S * 0.125), r = S / 2 - sw / 2 - 1, C = 2 * Math.PI * r, mid = S / 2;
    const parts = o.ring != null ? [{ l: o.label || '', v: Math.max(0, Math.min(1, o.ring)), c: PAL.primary }, { l: '', v: 1 - Math.max(0, Math.min(1, o.ring)), c: 'none' }] : (o.parts || []).filter((p) => p.v > 0);
    const tot = P.sum(parts, 'v') || 1; const gap = parts.length > 1 ? 2 : 0; let off = 0;
    const arcs = parts.map((p, i) => { const len = (C * p.v) / tot; const col = p.c || P.palAt(i); const el = p.c === 'none' ? '' : `<circle cx="${mid}" cy="${mid}" r="${r}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="butt" stroke-dasharray="${Math.max(0, len - gap).toFixed(2)} ${(C - Math.max(0, len - gap)).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 ${mid} ${mid})"><title>${esc(p.l)}: ${o.fmt ? o.fmt(p.v) : P.pct(p.v / tot, 0)}</title></circle>`; off += len; return p.href ? `<a href="${p.href}">${el}</a>` : el; }).join('');
    return `<svg class="dsc-dn" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" role="img" aria-label="${esc(o.label || 'Share')}"><circle cx="${mid}" cy="${mid}" r="${r}" fill="none" stroke="${PAL.track}" stroke-width="${sw}"/>${arcs}${o.center != null ? `<text x="50%" y="${o.sub ? '47%' : '55%'}" text-anchor="middle" style="font:600 ${Math.min(22, Math.round(S * 0.17))}px Geist, sans-serif;fill:#14224a">${esc(o.center)}</text>` : ''}${o.sub ? `<text x="50%" y="63%" text-anchor="middle" style="font:500 ${S >= 150 ? 12 : 11}px Inter, sans-serif;fill:#6b7385">${esc(o.sub)}</text>` : ''}</svg>`;
  };
  P.line = P.ch && P.ch.line; /* L1 · line charts (P.ch.line, P.line): navy actual, grey dashed target, navy dotted forecast; the campaign and Command Centre lines are variants on the same frame */
  if (P.ch) P.ch.donut = (parts, o = {}) => P.donut({ parts: parts.map((p) => ({ l: p.l, v: p.v, c: p.c, href: p.href })), size: o.size, center: o.center, sub: o.sub, label: o.label });

  /* C1 variant · cohort bars (P.cohortBars): the one multi-colour bar chart, for cohorts only. Each column is in its cohort colour;
     the three states are tints of it (on track full, behind pace lighter, at risk lightest). The key shows the three tints in grey. */
  const COH = { Yellow: '#e8bf1c', Orange: '#e8833a', Blue: '2f6fe4'.replace(/^/, '#'), Green: '#2fa36b', None: '#a3acc4' };
  const lift = (h, t) => { const n = parseInt(h.slice(1), 16); return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map((x) => Math.round(x + (255 - x) * t).toString(16).padStart(2, '0')).join(''); };
  P.cohortBars = (o) => {
    const tints = [0, 0.45, 0.75]; const labels = o.labels || ['On track', 'Behind pace', 'At risk'];
    const items = (o.items || []).map((x) => { const base = (P.D.cohorts && P.D.cohorts[x.k] && P.D.cohorts[x.k].color) || COH[x.k] || '#a3acc4'; return { l: x.k, tl: x.tl || x.k + ' cohort', parts: x.parts, act: x.act, cols: tints.map((t) => lift(base, t)) }; });
    const html = P.vbars({ h: o.h || 220, fmt: o.fmt, label: o.label || 'SEs by state, per cohort', series: labels.map((l, i) => ({ l, c: ['#5b6478', '#9aa3b8', '#d0d5e0'][i] })), items });
    return html;
  };

  /* G2 · tick gauge (P.gauge): the Overview "Field activity" gauge, now the one gauge everywhere (SE health score, SE targets, Overview).
     44 ticks, light to dark blue up to the value, grey after; navy dot = expected by now. big = the centre number, sub = the line under it. */
  const mixC = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join(''); };
  P.gauge = (pct, big, sub, tone, exp) => { const p = Math.max(0, Math.min(1, pct || 0)); const N = 44, cx = 110, cy = 104, r0 = 70, r1 = 92; let ln = '';
    for (let i = 0; i < N; i++) { const f = i / (N - 1); const a = Math.PI * (1 - f); const on = f <= p + 1e-9 && p > 0; const col = on ? mixC('#9db7ec', '#3d63b8', p ? Math.pow(f / p, 1.4) : 1) : '#e6ebf4';
      ln += `<line x1="${(cx + r0 * Math.cos(a)).toFixed(1)}" y1="${(cy - r0 * Math.sin(a)).toFixed(1)}" x2="${(cx + r1 * Math.cos(a)).toFixed(1)}" y2="${(cy - r1 * Math.sin(a)).toFixed(1)}" stroke="${col}" stroke-width="3.2" stroke-linecap="round"/>`; }
    let mk = ''; if (exp != null) { const a = Math.PI * (1 - Math.max(0, Math.min(1, exp))); const rx = cx + (r1 + 7) * Math.cos(a), ry = cy - (r1 + 7) * Math.sin(a); mk = `<circle cx="${rx.toFixed(1)}" cy="${ry.toFixed(1)}" r="3.2" fill="#14224a"><title>Expected by now ${P.pct(exp)}</title></circle>`; }
    return `<div class="c5-g c5-ga dsc-g"><svg viewBox="0 0 220 112" role="img" aria-label="${esc(String(big).replace(/<[^>]+>/g, ''))} ${esc(sub)}">${ln}${mk}</svg><div class="c5-gv"><b class="num tk-call">${big}</b><span>${sub}</span></div></div>`; };

  /* C2 · share bar */
  P.shareBar = (o) => {
    const parts = (o.parts || []).filter((p) => p.v > 0); const tot = P.sum(parts, 'v') || 1;
    const col = (p, i) => p.c || P.palAt(i);
    const bar = `<div class="dsc-sb" role="img" aria-label="${esc(o.label || 'Share')}">${parts.map((p, i) => `<i style="flex:${Math.max(0.004, p.v / tot).toFixed(4)};background:${col(p, i)}" data-vh="${esc(`<b>${esc(p.l)}</b><span>${o.fmt ? esc(o.fmt(p.v)) + ' · ' : ''}${P.pct(p.v / tot, 0)}</span>`)}"></i>`).join('')}</div>`; /* 9 Dec user: every bar hovers as the light hover card, not the browser's dark tooltip */
    return bar + (o.key ? P.chartKey(parts.map((p, i) => ({ l: p.l, c: col(p, i) }))) : '');
  };

  /* C3 · ranked rows */
  P.rankRows = (o) => {
    const rows = o.rows || []; const fmt = o.fmt || fmt0; const mx = Math.max(1, ...rows.map((r) => r.v));
    const chg = (c) => (c != null && isFinite(c) && Math.abs(c) >= 0.005 ? `<span class="dsc-d ${c > 0 ? 'up' : 'dn'}">${c > 0 ? '▲' : '▼'} ${Math.round(Math.abs(c) * 100)}%</span>` : '');
    const row = (r, i) => { const c = r.c || P.palAt(i);
      const inner = `<span class="n"><i style="background:${c}"></i>${esc(r.l)}</span><span class="b"><i style="width:${Math.max(1, (r.v / mx) * 100).toFixed(1)}%;background:${c}"></i></span><span class="v num">${fmt(r.v)}</span>${r.share != null ? `<span class="s num">${P.pct(r.share, 0)}</span>` : ''}<span class="c">${chg(r.chg)}</span>`;
      return r.attr ? `<button type="button" class="dsc-rr" ${r.attr}>${inner}</button>` : `<div class="dsc-rr">${inner}</div>`; };
    return `<div class="dsc-rl${o.scroll ? ' dsc-scroll' : ''}">${rows.map(row).join('')}</div>`;
  };

  /* 9 Dec user: "we record the SE's whole day, so show time spent on visits, calls, breaks…" (VP and CM SE pages).
     P.seDay(id, {name, ci:'09:40'|null, idleH, off}) → a card: the day as one strip from check-in to now, a tile per activity, one AI line.
     Sample split until the SE app's activity log is wired: travel and visits alternate, a call block or two, lunch around 13:30. */
  function dayReal(id, ci, now) {
    const D = P.D || window.PD; const mn = (t) => { const [a, b] = String(t).split(':').map(Number); return a * 60 + (b || 0); };
    const is = D.interactions.filter((i) => i.se === id && i.day === 0 && i.outcome !== 'In progress' && mn(i.time) < now).map((i) => ({ k: i.type === 'visit' ? 'visit' : 'call', a: mn(i.time), d: Math.max(1, +i.dur || 1), x: i.type === 'visit' && !i.beat })).sort((p, q) => p.a - q.a);
    const seg = []; const act = (D.seById[id] || {}).act || {}; const t0 = Math.min(ci, is.length ? is[0].a : ci); let t = t0, lunch = false;
    const gap = (to) => { let g = to - t; if (g <= 0) return;
      if (t < ci) { const d = Math.min(to, ci) - t; seg.push(['pre', t, d]); t += d; g = to - t; if (g <= 0) return; }
      if (!lunch && t < 14 * 60 + 15 && to > 13 * 60 && g >= 25) { lunch = true; const d = Math.min(35, g - 8); const tr = Math.min(g - d, 20); seg.push(['travel', t, tr]); t += tr; seg.push(['brk', t, d]); t += d; g = to - t; }
      const tr = Math.min(g, 45); if (tr > 0) { seg.push(['travel', t, tr]); t += tr; } if (to > t) { seg.push(['idle', t, to - t]); t = to; } };
    is.forEach((e) => { gap(e.a); const a = Math.max(t, e.a), d = Math.min(Math.max(1, e.a + e.d - a), now - a); if (d > 0) { seg.push([e.k, a, d]); t = a + d; } });
    const since = Math.min(+act.since || 0, now - t); const last = { idle: 'idle', store: 'store', visit: 'visit', call: 'call', travel: 'travel' }[act.status];
    let live = null; if (since > 0 && last) { gap(now - since); if (now > t) { seg.push([last, t, now - t]); if (last === 'visit' || last === 'call') live = last; } } else gap(now);
    return { seg, t0, ci, nV: is.filter((e) => e.k === 'visit').length, nX: is.filter((e) => e.x).length, nC: is.filter((e) => e.k === 'call').length, live };
  }
  function dayHtml(seg, t0, end, K0, x) {
    const esc = P.esc; const K = Object.assign({}, K0, { store: ['At the dark store', '#8a93a8'], pre: ['Before check-in', '#eef1f6'] }); const span = Math.max(1, end - t0);
    const hm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`; const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)} h ${Math.round(m % 60)} m` : `${Math.round(m)} m`);
    const tot = {}; seg.forEach(([k, , d]) => { tot[k] = (tot[k] || 0) + d; }); const pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
    const strip = `<div class="sd-strip" role="img" aria-label="The day from ${hm(t0)} to ${hm(end)}">${seg.map(([k, a, d]) => `<i style="flex:${d};background:${K[k][1]}" data-vh="${esc(`<b>${K[k][0].replace(/s$/, '')}</b><span>${hm(a)} to ${hm(a + d)} · ${dur(d)}</span>`)}"></i>`).join('')}</div>`;
    const tk = []; for (let m = Math.ceil(t0 / 60) * 60; m <= end; m += 120) tk.push(m);
    const axis = `<div class="sd-ax">${tk.map((m) => `<span style="left:${((m - t0) / span * 100).toFixed(1)}%">${m === 720 ? '12 PM' : m > 720 ? `${m / 60 - 12} PM` : `${m / 60} AM`}</span>`).join('')}</div>`;
    const wk = Math.max(1, end - x.ci); const sm = (k) => (k === 'visit' ? pl(x.nV, 'visit') + (x.live === 'visit' ? ' + 1 now' : '') + (x.nX ? ` · ${x.nX} not in the plan` : '') : k === 'call' ? pl(x.nC, 'call') + (x.live === 'call' ? ' + 1 now' : '') : `${Math.round(tot[k] / wk * 100)}% of the day`);
    const tiles = ['visit', 'call', 'travel', 'store', 'brk', 'idle'].filter((k) => tot[k]).map((k) => `<div class="sd-t"><span><i style="background:${K[k][1]}"></i>${K[k][0]}</span><b class="num">${dur(tot[k])}</b><small>${sm(k)}</small></div>`).join('');
    const sell = (tot.visit || 0) + (tot.call || 0);
    const top = !sell ? `No visit or call logged since check-in at ${hm(x.ci)}.` : (tot.idle || 0) >= 90 ? `Nothing was logged for ${dur(tot.idle)}; visits and calls took ${dur(sell)}.` : (tot.travel || 0) > (tot.visit || 0) ? `Travel took longer than visits. ${dur(sell)} of ${dur(wk)} went on visits and calls.` : `${Math.round(sell / wk * 100)}% of the day went on visits and calls.`;
    return `${strip}${axis}<div class="sd-ts">${tiles}</div><div class="ds-ai ds-ai-strip sd-ai" role="note">${P.ic ? P.ic('sparkle').replace('<svg ', '<svg style="width:15px;height:15px" ') : ''}<span>${esc(top)}</span></div>`;
  }
  P.seDay = (id, o) => { o = o || {}; const esc = P.esc; const h = (t) => { let x = 7; t = String(t); for (let i = 0; i < t.length; i++) x = (x * 31 + t.charCodeAt(i)) >>> 0; return x; };
    const r = (k, a, b) => a + (h(id + k) % 1000) / 1000 * (b - a);
    const nowD = P.D && P.D.now ? P.D.now : new Date(); const now = Math.min(19 * 60, nowD.getHours() * 60 + nowD.getMinutes());
    const card = (body) => `<section class="card t3-c sp-card sd-card"><div class="t3-h"><h3>Where the day went</h3></div>${body}</section>`;
    if (o.off || !o.ci) return card(`<p class="vp-mu sd-none">${esc(o.name || 'The SE')} has not checked in today, so there is no activity to show.</p>`);
    const [ch, cm] = String(o.ci).split(':').map(Number); const t0 = ch * 60 + (cm || 0); if (now <= t0 + 10) return card('<p class="vp-mu sd-none">Checked in a few minutes ago; the day fills in as visits and calls are logged.</p>');
    const K = { visit: ['Visits', '#1f3a7a'], call: ['Calls', '#5b7fd0'], travel: ['Travel', '#a9bde9'], brk: ['Breaks', '#dfe5f1'], idle: ['No activity', '#f3bcb6'] };
    /* 21 Dec user: on the CM's SE page the strip follows the visits and calls the SE logged today, so its counts match Today's status */
    if (o.real) { const x = dayReal(id, t0, now); return card(dayHtml(x.seg, x.t0, now, K, x)); }
    const seg = []; let t = t0, n = 0; const idleFrom = o.idleH ? now - o.idleH * 60 : 1e9; let lunch = false;
    while (t < Math.min(now, idleFrom) && n < 60) { n++; const k = n % 6 === 0 ? 'call' : n % 2 ? 'travel' : 'visit';
      if (!lunch && t >= 13 * 60 + 10) { lunch = true; seg.push(['brk', t, Math.round(r('lu', 30, 45))]); t += seg[seg.length - 1][2]; continue; }
      const d = Math.round(k === 'travel' ? r('t' + n, 10, 28) : k === 'visit' ? r('v' + n, 14, 34) : r('c' + n, 12, 30)); seg.push([k, t, d]); t += d;
      if (n % 9 === 0) { seg.push(['brk', t, 10]); t += 10; } }
    if (o.idleH && idleFrom < now) seg.push(['idle', Math.max(t, idleFrom), now - Math.max(t, idleFrom)]);
    const end = now; const span = Math.max(1, end - t0); const clip = seg.map(([k, a, d]) => [k, a, Math.max(0, Math.min(d, end - a))]).filter((x) => x[2] > 0);
    const hm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`; const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)} h ${Math.round(m % 60)} m` : `${Math.round(m)} m`);
    const tot = {}; clip.forEach(([k, , d]) => { tot[k] = (tot[k] || 0) + d; }); const nV = clip.filter((x) => x[0] === 'visit').length, nC = clip.filter((x) => x[0] === 'call').length;
    const strip = `<div class="sd-strip" role="img" aria-label="The day from ${hm(t0)} to ${hm(end)}">${clip.map(([k, a, d]) => `<i style="flex:${d};background:${K[k][1]}" data-vh="${esc(`<b>${K[k][0].replace(/s$/, '')}</b><span>${hm(a)} to ${hm(a + d)} · ${dur(d)}</span>`)}"></i>`).join('')}</div>`;
    const tk = []; for (let m = Math.ceil(t0 / 60) * 60; m <= end; m += 120) tk.push(m);
    const axis = `<div class="sd-ax">${tk.map((m) => `<span style="left:${((m - t0) / span * 100).toFixed(1)}%">${m === 12 * 60 ? '12 PM' : m > 12 * 60 ? `${m / 60 - 12} PM` : `${m / 60} AM`}</span>`).join('')}</div>`;
    const tiles = Object.keys(K).filter((k) => tot[k]).map((k) => `<div class="sd-t"><span><i style="background:${K[k][1]}"></i>${K[k][0]}</span><b class="num">${dur(tot[k])}</b><small>${k === 'visit' ? `${nV} visit${nV === 1 ? '' : 's'}` : k === 'call' ? `${nC} call${nC === 1 ? '' : 's'}` : `${Math.round(tot[k] / span * 100)}% of the day`}</small></div>`).join('');
    const sell = (tot.visit || 0) + (tot.call || 0); const top = o.idleH ? `Nothing logged for the last ${o.idleH} hours, so only ${dur(sell)} of the day went on visits and calls.` : (tot.travel || 0) > (tot.visit || 0) ? `Travel took longer than visits, so the beat is spread out; ${dur(sell)} of ${dur(span)} went on selling.` : `${Math.round(sell / span * 100)}% of the day went on visits and calls; breaks stayed short.`;
    return card(`${strip}${axis}<div class="sd-ts">${tiles}</div><div class="ds-ai ds-ai-strip sd-ai" role="note">${P.ic ? P.ic('sparkle').replace('<svg ', '<svg style="width:15px;height:15px" ') : ''}<span>${esc(top)}</span></div>`); };
})();
