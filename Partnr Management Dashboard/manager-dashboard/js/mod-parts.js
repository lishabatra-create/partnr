/* 21 Dec user: "put the tags, chips and tables in the dashboard on all screens".
   The Figma components from "Final · Tags and chips" and "Final · Tables and AI cards" (file SwB1ooWuOqMmuA2KBj6XiK) on every CM screen. VP is paused and keeps its own look.
     pt-tag     Tag: Small 24 outlined (tables, lists) or pt-n Normal 30 filled (page headers). Five colours; a dot for a status, none for a name.
     pt-cohort  Cohort tag (cohort colours only)
     pt-chg     Change: arrow and value, no background
     pt-num     a table cell that holds a number (Geist)
   Pages keep building their markup as before; after each render the old pills are read and given one of these looks (css/parts.css). Chips, counts, switches and tables are CSS only.
   The same word always gets the same colour: WORDS below = the Figma guide "Which word, which colour". */
(function () {
  'use strict';
  const P = window.P; if (!P || typeof document === 'undefined') return;
  const isVP = () => document.body.classList.contains('role-vp') || (P.role && P.role() === 'vp');
  const WORDS = {}; const put = (c, s) => s.split('|').forEach((w) => { WORDS[w] = c; });
  put('green', 'on pace|active|completed|delivered|on schedule|reactivated|passed|confirmed|on track|on visit|live|done|acknowledged|approved|verified|started visit|resolved|fixed|paid');
  put('yellow', 'at risk|high|high priority|top priority|slightly behind|idle|goal not met|provisional|requested|suspicious|needs attention|nothing logged|due today|pending approval');
  put('red', 'out of stock|cancelled|not delivered|critical|behind|behind schedule|not checked in|escalation|missed|complaint|overdue|not interested|not on track|failed|rejected');
  put('blue', 'in progress|order placed|calling|follow-up|out for delivery|travelling|en route|new');
  put('blue', 'platinum'); put('yellow', 'gold'); put('grey', 'silver'); // 21 Dec user: "tier should be shown by tag"
  put('grey', 'not started|upcoming|on leave|weekly off|week off|placed|medium|normal|low|at store|not used|draft|interested|pending');
  const NAMES = /^(key customer|regular|dark store|repeat order|first order|reactivation|partnr|partnr brand switch|new product line|relationship ?\/ ?service|qualifying order|mandate)$/i;
  const TAGS = ['badge', 'ds-pill', 't4-tag', 't2-tag', 'tm-tag', 'tm12-tag', 'vc-tag', 'vc-pill', 'tmx-pri', 'ng-st', 'ng-pri', 'na-p', 'na-st', 'na11-st', 'na9-sev', 'bx-st', 'bx-pill', 'b2-s', 'sx', 't3-lab', 'vco-tp', 'cq3-pill', 'pb2-pill', 'pb3-tag', 'c5-pill', 'sev', 'st-chip', 'pill', 'tag', 'sa-tag', 'in2-chip', 'tmc-st', 'tmc-pri', 'tmc-chip', 'tm2-st', 'tm14-st', 'ra-st', 'st-tag', 'or3-pill', 'or3-chip', 't3-gate', 't3-v', 't3-hw', 't3-psn', 'ds-tag', 'bp-pl', 'ds > em', 'cx-tier'].map((c) => '.' + c).join(',');
  const CHG = '.c5-chip, .cap-p, .tg3-gain, td .heat-up, td .heat-dn';
  const ARW = { up: '<svg class="pt-ar" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9l6-6M4.2 3H9v4.8"/></svg>', dn: '<svg class="pt-ar" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 4.2V9H4.2"/></svg>' };
  const txt = (e) => e.textContent.replace(/[\s\u00a0\u2060\u200b]+/g, ' ').trim();
  /* a word that is not in the guide keeps the colour family it had */
  const hue = (el) => { const m = getComputedStyle(el).color.match(/[\d.]+/g); if (!m) return 'grey'; const [r, g, b] = m.map(Number); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx - mn < 60) return 'grey'; const d = mx - mn; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; return h < 18 || h > 330 ? 'red' : h < 70 ? 'yellow' : h < 175 ? 'green' : 'blue'; };
  const COH = /^(yellow|blue|orange|green)( cohort)?$/i;

  const tag = (el) => {
    const t = txt(el); if (el.dataset.pt === t) return; if (el.dataset.pt != null) { el.classList.remove('pt-tag', 'pt-n', 'pt-dot', 'pt-cohort', 'pt-green', 'pt-yellow', 'pt-red', 'pt-blue', 'pt-grey', 'pt-orange'); }
    if (!t || t.length > 40 || /^[+−\-▲▼]?\s?[₹\d.,]+\s?(L|K|Cr|%)?$/.test(t) || el.closest('.kx, .leaflet-container, .ds-ai, svg') || el.matches('.ai, input, select') || el.querySelector('button, input, img, svg, p, div, .pills')) { el.dataset.pt = t; return; }
    const s = getComputedStyle(el); const bare = /rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor) && s.backgroundImage === 'none' && !(parseFloat(s.borderTopWidth) > 0); if (bare && !el.matches('.t > .sx, .ds > em, .cx-tier')) { el.dataset.pt = t; return; }
    const c = t.match(COH); if (c && el.matches('.ds-tag, .badge')) { el.classList.add('pt-cohort', 'pt-' + c[1].toLowerCase()); el.dataset.pt = t; return; }
    const w = t.toLowerCase(), last = w.replace(/^.*· /, ''); const name = NAMES.test(t);
    const col = name ? 'grey' : WORDS[w] || (/^beat ·/.test(w) && WORDS[last]) || (el.matches('.t3-lab') && !el.matches('.ok') ? 'grey' : hue(el));
    /* Normal on page headers (cohort, beat and weekly gate next to the SE's name), Small everywhere else */
    const big = el.matches('.t3-gate, .ds-tag') || !!el.closest('.ds-tags');
    el.classList.add('pt-tag', 'pt-' + col); el.classList.toggle('pt-n', big); el.classList.toggle('pt-dot', !(name || el.matches('.t4-tag, .cx-tier') || (el.matches('.t3-lab') && !WORDS[w])));
    el.dataset.pt = t;
  };
  const chg = (el) => {
    const t = txt(el); if (el.dataset.pt === t) return; el.dataset.pt = t; if (!/[₹\d]/.test(t) || t.length > 16 || el.closest('.kx')) return;
    const dn = el.matches('.dn, .heat-dn, .neg'), up = el.matches('.up, .heat-up, .pos, .tg3-gain'); if (!dn && !up) return;
    el.classList.add('pt-chg', dn ? 'pt-red' : 'pt-green'); if (!el.querySelector('svg')) el.insertAdjacentHTML('afterbegin', dn ? ARW.dn : ARW.up);
  };
  const NUM = /^[+−-]?\s?₹?[\d][\d.,]*\s?(L|K|Cr|%)?(\s?\/\s?₹?[\d.,]+\s?(L|K|Cr)?)?$/;
  const nums = (root) => root.querySelectorAll('table td:not([data-ptn])').forEach((td) => { td.dataset.ptn = '1'; const f = [...td.childNodes].find((n) => n.nodeType === 1 || n.textContent.trim()); if (f && f.nodeType === 3 && NUM.test(f.textContent.trim())) td.classList.add('pt-num'); });

  const run = () => { const cm = !isVP(); document.body.classList.toggle('pt-on', cm); if (!cm) return;
    document.querySelectorAll('.app .main, .drawer, .modal').forEach((r) => { r.querySelectorAll(TAGS).forEach((e) => { try { tag(e); } catch (x) { /* never block a render */ } }); r.querySelectorAll(CHG).forEach((e) => { try { chg(e); } catch (x) { /* same */ } }); nums(r); r.querySelectorAll('.t4-pc > small').forEach((e) => { const t = txt(e); e.classList.remove('pt-bad', 'pt-warn', 'pt-good'); e.classList.add(/^slightly/i.test(t) ? 'pt-warn' : /^behind/i.test(t) ? 'pt-bad' : 'pt-good'); }); }); };
  P.partsFigma = run; (P.after = P.after || []).push(run);
  try { new MutationObserver((ms) => { if (ms.some((m) => m.addedNodes.length)) run(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* P.after covers renders */ }
})();
