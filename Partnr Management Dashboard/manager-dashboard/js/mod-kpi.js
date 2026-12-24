/* 21 Dec user: "KPIs done, I want these to be replaced in the dashboard on all screens."
   One KPI component for every CM screen, drawn exactly like the Figma page "Final · KPIs" (file SwB1ooWuOqMmuA2KBj6XiK). VP is paused and keeps its own cards.
     kx-m  Main KPI     the target KPIs on Overview and Targets: number 26, target beside it, progress bar, status + change
     kx-s  Small KPI    every other KPI card: number 24, one bottom line (a change or a note)
     kx-n  Number card  counts that need no explanation: label and number
   The pages keep building their cards as before; after each render the inside of the card is read and redrawn, so links, pop-ups and tooltips still work. */
(function () {
  'use strict';
  const P = window.P; if (!P || typeof document === 'undefined') return; const esc = P.esc;
  const isVP = () => document.body.classList.contains('role-vp') || (P.role && P.role() === 'vp');
  const txt = (e) => (e ? e.textContent.replace(/[\s\u00a0]+/g, ' ').trim() : '');
  const val = (s) => { const m = String(s).replace(/,/g, '').match(/-?[\d.]+/); if (!m) return null; return parseFloat(m[0]) * (/Cr/.test(s) ? 1e7 : /\bL\b/.test(s) ? 1e5 : /\bK\b/.test(s) ? 1e3 : 1); };
  const ARW = { up: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9l6-6M4.2 3H9v4.8"/></svg>', dn: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 4.2V9H4.2"/></svg>' };
  const ICON = { 'visits done': 'route', 'priority visits done': 'alert', 'first orders won': 'users', 'orders from beats': 'cart' };
  /* the same metric has the same icon on every page */
  const SAME = { 'new customers': 'userplus', 'partnr gmv': 'box', 'orders': 'cart', 'gmv': 'rupee', 'retail gmv': 'rupee' };
  const TONE = [['bad', '.neg, .st-r, .ng-sr, [style*="c0322a"], .b2d-ts.r'], ['warn', '.warn, .st-a, .b2d-p.a, .b2d-ts.a'], ['good', '.pos, .st-g, .ng-sg, .b2d-ts.g']];
  const toneOf = (e) => { const t = TONE.find(([, s]) => e.matches(s) || e.querySelector(s)); return t ? t[0] : ''; };
  /* "vs Oct, same days: ₹68.5 L" → "vs Oct" */
  const cmpOf = (t) => { t = String(t || '').trim(); if (/^against where/i.test(t)) return 'vs expected'; const m = t.match(/(?:^|[\s(·])(vs [^,:(·]+)/i); if (!m) return ''; const l = m[1].trim().replace(/^vs the (\d)/, 'vs $1'); return !document.body.classList.contains('role-vp') && /^vs (the )?same time yesterday$/i.test(l) ? 'vs yesterday' : l; }; /* 23 Dec user (CM): "vs same time yesterday" was too long; the card says "vs yesterday", the hover still says same time */
  /* +1 up, −1 down: from the sign, the triangle, or the arrow drawing that replaced it */
  const dirOf = (e) => { const t = txt(e); if (/[+▲]/.test(t)) return 1; if (/^[−\-▼]/.test(t)) return -1; const p = e.querySelector('svg path, svg polyline'); const d = p ? p.getAttribute('d') || p.getAttribute('points') || '' : ''; return /^M7 17/.test(d) ? 1 : /^M7 7/.test(d) ? -1 : 0; };
  const chg = (v, dir, tone, lab) => `<span class="kx-c ${tone}"><span class="kx-cv">${dir < 0 ? ARW.dn : ARW.up}<b data-ts="1">${dir < 0 ? '−' : '+'}${esc(v.replace(/^[+−\-▲▼\s]+/, ''))}</b></span>${lab ? `<span class="kx-cl">${esc(lab)}</span>` : ''}</span>`;

  const change = (dl, card, lab0) => {
    const t = txt(dl); const m = t.match(/^(.*?)\s*(vs .*)$/i); const v = m ? m[1] : t; const n = val(v);
    const lab = lab0 || (m && cmpOf(m[2])) || cmpOf(txt(card.querySelector('.ds-vs'))) || cmpOf(dl.title || dl.dataset.tip) || cmpOf((dl.closest('.ov-kchg') || {}).title) || cmpOf(card.title) || '';
    if (!n) return `<span class="kx-c"><span class="kx-cv">No change</span>${lab ? `<span class="kx-cl">${esc(lab)}</span>` : ''}</span>`;
    const dir = dirOf(dl) || (dl.classList.contains('up') ? 1 : -1);
    const tone = dl.matches('.up, .pos, .pb2-g') ? 'good' : dl.matches('.dn, .neg, .down, .pb2-r') ? 'bad' : '';
    return chg(v, dir, tone, lab);
  };

  /* Read what a card says, whatever module drew it */
  const read = (el) => {
    const o = {}; const q = (s) => el.querySelector(s);
    const L = q('.c5-kh > span, .kl, .b2d-tl, .vc-gl, .sl, .ml, :scope > .l') || q(':scope > span');
    const V = q('.c5-hero b.num, .kv, .b2d-tv > b, .vc-gb b, .sv, .mv, :scope > .v > b') || q(':scope > b');
    if (!L || !V) return null;
    const ic = q('.c5-ic svg, .kl .ic svg, .vc-gi svg, :scope > .ch svg'); o.icon = ic ? ic.outerHTML : '';
    const lc = L.cloneNode(true); lc.querySelectorAll('svg, .ic').forEach((x) => x.remove()); const dot = lc.querySelector(':scope > i'); o.dot = dot ? dot.style.backgroundColor : ''; if (dot) dot.remove();
    o.lt = txt(lc); o.l = lc.innerHTML.trim().replace(/\bSKUs\b/, 'SKU<span class="pl-s">s</span>'); if (o.icon && SAME[o.lt.toLowerCase()]) o.icon = P.ic(SAME[o.lt.toLowerCase()]);
    if (!o.icon && el.matches('.b2d-t')) o.icon = P.ic(ICON[o.lt.toLowerCase()] || 'activity');
    const vc = V.cloneNode(true); const sm = vc.querySelector('small, .c5-pkc'); const of = sm || q('.c5-hero > .c5-pkc, .tg3-of, .b2d-tv > small, :scope > .v > em'); if (sm) sm.remove(); vc.querySelectorAll('svg').forEach((x) => x.remove());
    o.v = txt(vc); o.of = txt(of).replace(/^\/\s*/, '/ ');
    const st = q('.ov-kw, .tg3-pace'); if (st) { o.st = txt(st); o.stt = /^slightly/i.test(o.st) ? 'warn' : /^behind|^off/i.test(o.st) ? 'bad' : 'good'; if (o.st === 'Behind') o.st = 'Behind pace'; }
    const av = q('.t4-avg'); if (av) o.note = txt(av); /* 24 Dec: My Team, longer periods: say that the number is a daily average */
    const F = q('.c5-pace, .cx-k6-l, .in2-kcf, .b2d-ts, .kf, .c5-vs, :scope > .m, :scope > em, :scope > small, :scope > i'); const ft = txt(F);
    let dl = q('.ds-dl, .delta'); if (!dl) { const x = q('.pb2-r, .pb2-g'); if (x && dirOf(x.querySelector('b') || x)) dl = x; }
    if (dl && /\d/.test(txt(dl))) o.ch = change(dl, el, el.matches('.kpi') && /^vs /i.test(ft) ? ft : '');
    if (ft) { if (o.ch || o.st) o.more = F.contains(dl) || /^vs /i.test(ft) ? '' : ft; else { o.note = ft; o.nt = toneOf(F); } }
    if (/^marker/i.test(o.note || '')) { const g = q('.prog'); o.note = g && g.title ? g.title + ' done so far' : ''; o.nt = ''; }
    const bi = q('.tg2-cb i, .tk-s i'); const w = bi && parseFloat(bi.style.width); const a = val(o.v), b = val(o.of);
    o.done = w != null && !isNaN(w) ? w : a != null && b ? a / b * 100 : null;
    /* "Buying customers (qualifying)", "KAM GMV · orders over ₹50 K": the extra words go under the number */
    if (el.matches('.stat, .mk')) { const m = o.lt.match(/^(.*?)\s*(?:·\s*|\()(.*?)\)?$/); if (m && m[1]) { o.l = esc(m[1]); o.note = m[2].charAt(0).toUpperCase() + m[2].slice(1); } }
    if (el.matches('.stat') && q('.sv svg') && a) o.v = (dirOf(q('.sv')) < 0 ? '−' : '+') + o.v.replace(/^[+−-]/, '');
    return o;
  };

  const MAIN = '.ov-kpis > *, .tg3-krow > *, .t4-kpis > *, .b2d-g > .b2d-t'; /* 23 Dec: Beat Plans · Today's beats KPIs are Main KPIs in Figma (bar + coloured note) */ /* 23 Dec: My Team KPIs are Main KPIs in Figma (bar + pace line) */
  const SMALL = '.c5-kpi, .card.kpi, .b2d-t, .vc-gt, .fw-tiles > .fw-t, .in2-gt';
  const NUM = '.stat, .mini-kpis > .mk, .sd-ts > .sd-t, .sp2-as > *, .sp-vk > .k, .or7-ts > *, .or7-se2 > *, .vco-tt > div';
  const sel = (s) => s.split(',').map((x) => ['.main', '.modal', '.drawer'].map((r) => `.app ${r} ${x.trim()}`).join(',')).join(',');
  const S_MAIN = sel(MAIN), S_NUM = sel(NUM), ALL = [S_MAIN, sel(SMALL), S_NUM].join(',');

  const draw = (el) => {
    const kind = el.matches(S_MAIN) ? 'm' : el.matches(S_NUM) ? 'n' : 's'; const o = read(el); el.dataset.kx = kind; if (!o) return;
    const num = `<span class="kx-v"><b class="kx-num" data-ts="1">${esc(o.v)}</b>${o.of ? `<span class="kx-of" data-ts="1">${esc(o.of)}</span>` : ''}</span>`;
    const lab = `<span class="kx-l">${o.dot ? `<i class="kx-dot" style="background:${o.dot}"></i>` : ''}<span>${o.l}</span></span>`;
    const note = o.note ? `<span class="kx-note ${o.nt || ''}">${esc(o.note)}</span>` : '';
    const line = [o.st ? `<span class="kx-st ${o.stt}">${esc(o.st)}</span>` : '', o.ch || '', note].join('');
    const bar = kind === 'm' && o.done != null ? `<span class="kx-bar ${o.st ? o.stt : el.matches('.b2d-t') ? o.nt || '' : ''}" role="img" aria-label="${Math.round(o.done)}% of target"><i style="width:${Math.max(0, Math.min(100, o.done)).toFixed(1)}%"></i></span>` : '';
    el.innerHTML = kind === 'n' ? `${lab}<span class="kx-b">${num}${note ? `<span class="kx-f">${note}</span>` : ''}</span>`
      : `<span class="kx-h">${lab}${o.icon ? `<span class="kx-ic">${o.icon}</span>` : ''}</span><span class="kx-b">${num}${bar}${line ? `<span class="kx-f">${line}</span>` : ''}</span>`;
    if (o.more) el.title = [el.title, o.more].filter(Boolean).join('. ');
    /* red corner only when the CM has to step in: escalations waiting for them */
    el.classList.add('kx', 'kx-' + kind); if (/^escalated to you$/i.test(o.lt) && val(o.v) > 0) el.classList.add('kx-na');
    if (el.parentElement) el.parentElement.classList.add('kx-row', 'kx-row-' + kind);
  };
  const run = () => { if (isVP()) return; document.querySelectorAll(ALL).forEach((el) => { if (el.dataset.kx && el.querySelector('.kx-v')) return; try { draw(el); } catch (e) { /* never block a render */ } });
    /* number cards in one row: when one has a line under the number, the others keep that space, so the numbers line up */
    document.querySelectorAll('.kx-row-n').forEach((r) => { if (!r.querySelector('.kx-n .kx-note')) return; r.querySelectorAll('.kx-n .kx-b').forEach((b) => { if (!b.querySelector('.kx-f')) b.insertAdjacentHTML('beforeend', '<span class="kx-f" aria-hidden="true"></span>'); }); }); };
  P.kpiFigma = run;
  (P.after = P.after || []).push(run);
  try { new MutationObserver((ms) => { if (ms.some((m) => m.addedNodes.length)) run(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* P.after covers renders */ }
})();
