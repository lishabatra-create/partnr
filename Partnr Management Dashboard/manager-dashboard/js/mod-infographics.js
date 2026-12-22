/* 22 Dec user: "Infographics are approved from my side." Figma: Final · Infographics (file SwB1ooWuOqMmuA2KBj6XiK, page 68:83).
   CM only (body.pt-on). The VP view keeps the older charts. Shapes and type are in css/finals.css; this file changes what the shared
   chart builders (js/mod-charts.js, js/core.js) draw:
     colours     parts by order #163a7f #2450a3 #5b8be0 #9fb8ee #c7d6f6, Others #9ca3af; one value: past #9fb8ee, now #2450a3;
                 two parts: #2450a3 + #9fb8ee; track #e9ecf1; target #111318 dashed 4 6
     line chart  #2450a3 2px, area #2450a3 18% → 0, last period #9fb8ee dashed, one dot on the latest point (10, white ring 2)
     gauge       a half ring (14 thick on 200) in the state colour: on pace #3daf78, slightly behind #e0a526, behind #e5554a
     rings       cohort ring in solid cohort colours with 2px white gaps; the number 24/32 SemiBold, the label 12/18 */
(function () {
  'use strict';
  const P = window.P; if (!P || !P.PAL) return;
  /* the CM view (same test as js/mod-parts.js, which sets body.pt-on only after the first render) */
  const on = () => !(document.body.classList.contains('role-vp') || (P.role && P.role() === 'vp'));
  const esc = P.esc || ((s) => String(s));
  const PAL = P.PAL;
  const FIG = { hi: '#2450a3', primary: '#2450a3', mid: '#9fb8ee', other: '#9ca3af', track: '#e9ecf1', target: '#111318',
    ramp: ['#163a7f', '#2450a3', '#5b8be0', '#9fb8ee', '#c7d6f6', '#9ca3af'] };
  const ST = { g: '#3daf78', w: '#e0a526', r: '#e5554a' };

  /* run a builder with the Figma palette, then put the old one back (the VP view reads the same object) */
  const withFig = (fn) => function () {
    if (!on()) return fn.apply(this, arguments);
    const keep = Object.assign({}, PAL); Object.assign(PAL, FIG, { ramp: FIG.ramp.slice() });
    try { return fn.apply(this, arguments); } finally { Object.keys(FIG).forEach((k) => { PAL[k] = keep[k]; }); }
  };

  const palAt0 = P.palAt; P.palAt = (i) => (on() ? FIG.ramp[i] || FIG.other : palAt0(i));

  /* Column chart: two parts are Partnr #2450a3 under the rest #9fb8ee; a hatched target stays hatched, in the Figma greys */
  if (P.vbars) {
    const V0 = withFig(P.vbars);
    P.vbars = function (o) {
      if (!on() || !o) return V0.apply(this, arguments);
      const ser = o.series;
      if (ser && ser.length === 2 && !ser.some((s) => s.hatch) && !(o.items || []).some((x) => x.cols)) o = Object.assign({}, o, { series: ser.map((s, i) => Object.assign({}, s, { c: i ? '#9fb8ee' : '#2450a3' })) });
      return String(V0.call(this, o)).replace(/repeating-linear-gradient\(45deg, #eef1f6 0 3px, #d4dbe7 3px 6px\)/g, 'repeating-linear-gradient(45deg, #f4f8ff 0 3px, #e1e3e8 3px 6px)').replace(/#dfe4ec/g, '#e1e3e8');
    };
  }
  if (P.ch && P.ch.bars) P.ch.bars = withFig(P.ch.bars);
  ['donut', 'shareBar', 'rankRows', 'cohortBars'].forEach((k) => { if (P[k]) P[k] = withFig(P[k]); });
  if (P.ch && P.ch.donut) P.ch.donut = withFig(P.ch.donut);

  /* Line chart */
  const LC = { '#163a7f': '#2450a3', '#8a96b3': '#111318', '#9db7ec': '#9fb8ee' };
  const recolour = (h) => h.replace(/#(163a7f|8a96b3|9db7ec)\b/gi, (m) => LC[m.toLowerCase()] || m);
  /* one dot, on the latest point: of each run of markers keep the last one, 10 across with a white ring of 2 */
  const lastDot = (h) => h.replace(/(?:<circle cx="[\d.]+" cy="[\d.]+" r="3\.5" fill="[^"]+" stroke="#fff" stroke-width="1\.5"\/>)+/g, (run) => { const all = run.match(/<circle[^>]+\/>/g); return all[all.length - 1].replace('r="3.5"', 'r="5"').replace('stroke-width="1.5"', 'stroke-width="2"'); });
  if (P.ch && P.ch.line) {
    const L0 = P.ch.line;
    const L1 = function (o) {
      if (!on() || !o || !o.series) return L0.apply(this, arguments);
      o = Object.assign({}, o, { series: o.series.map((s) => Object.assign({}, s, s.area ? { fade: 0.18 } : {}, s.dash ? {} : { w: 2 })) });
      let h = String(L0.call(this, o));
      h = recolour(h).replace(/stroke-width="1\.6" stroke-dasharray="5 5"/g, 'stroke-width="1.5" stroke-dasharray="4 6"');
      h = h.replace(/(<stop offset="1" stop-color="[^"]+" stop-opacity=")0\.1(")/g, '$10$2');
      return lastDot(h);
    };
    P.ch.line = L1; if (P.line) P.line = L1;
  }

  /* Gauge: a half ring in the state colour, with a thin dark tick where it should be by now */
  if (P.gauge) {
    const G0 = P.gauge;
    P.gauge = function (pct, big, sub, tone, exp) {
      if (!on()) return G0.apply(this, arguments);
      const p = Math.max(0, Math.min(1, pct || 0));
      const t = ST[tone] ? tone : exp != null ? (p / Math.max(0.01, exp) >= 0.9 ? 'g' : p / Math.max(0.01, exp) >= 0.6 ? 'w' : 'r') : p >= 0.75 ? 'g' : p >= 0.55 ? 'w' : 'r';
      const R = 93, cx = 100, cy = 100; const pt = (f) => [cx - R * Math.cos(Math.PI * f), cy - R * Math.sin(Math.PI * f)];
      const arc = (f) => { const [x, y] = pt(f); return `M${cx - R} ${cy}A${R} ${R} 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)}`; };
      let tick = '';
      if (exp != null) { const f = Math.max(0, Math.min(1, exp)); const a = Math.PI * f; const r0 = 84, r1 = 102; tick = `<line x1="${(cx - r0 * Math.cos(a)).toFixed(1)}" y1="${(cy - r0 * Math.sin(a)).toFixed(1)}" x2="${(cx - r1 * Math.cos(a)).toFixed(1)}" y2="${(cy - r1 * Math.sin(a)).toFixed(1)}" stroke="#111318" stroke-width="1.5"><title>Expected by now ${P.pct ? P.pct(exp) : ''}</title></line>`; }
      return `<div class="c5-g c5-ga dsc-g fg-gauge fg-${t}"><svg viewBox="-4 -4 208 106" role="img" aria-label="${esc(String(big).replace(/<[^>]+>/g, ''))} ${esc(sub)}"><path d="${arc(1)}" fill="none" stroke="#e9ecf1" stroke-width="14"/>${p > 0 ? `<path d="${arc(p)}" fill="none" stroke="${ST[t]}" stroke-width="14"/>` : ''}${tick}</svg><div class="c5-gv"><b class="num tk-call">${big}</b><span>${sub}</span></div></div>`;
    };
  }

  /* Day strip (Figma 186:376): at the dark store #c7d6f6, visits #163a7f, calls #2450a3, travel #9fb8ee, breaks #9ca3af;
     before check-in is the track #e9ecf1; no activity stays a light red (#f5aba4) */
  const DAY = { '#1f3a7a': '#163a7f', '#5b7fd0': '#2450a3', '#a9bde9': '#9fb8ee', '#dfe5f1': '#9ca3af', '#f3bcb6': '#f5aba4', '#8a93a8': '#c7d6f6', '#eef1f6': '#e9ecf1' };
  if (P.seDay) { const S0 = P.seDay; P.seDay = function () { const h = S0.apply(this, arguments); return on() ? String(h).replace(/#(1f3a7a|5b7fd0|a9bde9|dfe5f1|f3bcb6|8a93a8|eef1f6)\b/gi, (m) => DAY[m.toLowerCase()] || m) : h; }; }

  /* after each render: the pieces drawn by single pages */
  const COH = { yellow: '#e8bf1c', orange: '#e8833a', blue: '#2f6fe4', green: '#2e9e6a', none: '#9ca3af' };
  let gid = 0;
  const fix = () => {
    if (!on()) return;
    /* My Team cohort ring: solid cohort colours, white gaps */
    document.querySelectorAll('.app .t4-dsvg .t4-sl').forEach((p) => { const c = COH[String(p.dataset.c || '').toLowerCase()] || '#9ca3af'; if (p.style.fill !== c) { p.style.setProperty('fill', c, 'important'); } });
    /* Sales Analytics month outlook: the actual-so-far area fades from #2450a3 18% to nothing */
    document.querySelectorAll('.app svg.sa-oc').forEach((s) => {
      if (s.querySelector('linearGradient.fg-ar')) return; const id = 'fgar' + (++gid);
      s.insertAdjacentHTML('afterbegin', `<defs><linearGradient class="fg-ar" id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2450a3" stop-opacity=".18"/><stop offset="1" stop-color="#2450a3" stop-opacity="0"/></linearGradient></defs>`);
      s.querySelectorAll('path.ar').forEach((a) => a.style.setProperty('fill', `url(#${id})`, 'important'));
    });
  };
  (P.after = P.after || []).push(fix);
  try { let q = 0; new MutationObserver(() => { if (q) return; q = requestAnimationFrame(() => { q = 0; fix(); }); }).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* P.after covers renders */ }
})();
