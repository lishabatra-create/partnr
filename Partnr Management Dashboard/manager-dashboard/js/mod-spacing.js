/* One spacing system for every page (1 Dec 2026, user: "fix spacing, padding rules across sections, cards, everything").
   Rules (design system A8, same numbers tools/check.js tests):
     sections in the page column 24px apart · cards side by side 16px apart · card padding 20px · card title to content 16px ·
     tiles inside cards 12 × 14 · table rows 18px top and bottom, 20px between columns (as My Team · All SEs, which is left as is).
   Paddings come from css/spacing.css through classes set here; gaps are measured after each render and set exactly,
   so any markup ends up on the same numbers. Pop-ups and drawers are not touched here (H blocks, next step). */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined') return;
  const px = (v) => parseFloat(v) || 0;
  const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const SKIP = '.in2-pol, .modal, .drawer, .pop, .tt, .cap-tt, .nav, .leaflet-container, .dd-pop, .toast';
  const isCard = (el) => {
    if (el.closest(SKIP) || el.closest('table')) return false;
    const r = el.getBoundingClientRect(); if (r.width < 240 || r.height < 90) return false;
    const s = getComputedStyle(el);
    if (!(px(s.borderTopWidth) > 0 || /gradient/.test(s.backgroundImage)) || px(s.borderTopLeftRadius) < 6) return false;
    return el.matches('.cc5, .card') || !el.parentElement.closest('.cc5, .card, [class*="ai"]');
  };
  const isTile = (el, cards) => {
    if (cards.has(el) || el.closest(SKIP) || el.closest('table, .btn, .badge, .fbtn, .pseg, .tabs, svg, .tsearch')) return false;
    if (el.querySelector('table, svg, canvas, .tbl-wrap, .tscroll')) return false;
    const s = getComputedStyle(el); const r = el.getBoundingClientRect();
    if (r.width < 90 || r.height < 44 || px(s.borderTopWidth) === 0 || px(s.borderTopLeftRadius) < 6) return false;
    if (px(s.paddingTop) === 0 && px(s.paddingLeft) === 0) return false; // a wrapper, not a tile
    return /\S/.test(el.textContent);
  };
  const setGapAbove = (el, prevBottom, target, prev) => { if (el.matches('.c5-kpi, .kpi, [class*="kpi"] > *') || (el.parentElement && /grid/.test(getComputedStyle(el.parentElement).display))) return; /* 3 Dec: cards in a grid row are never nudged one by one (the first KPI looked bigger) */ if (prev && px(getComputedStyle(prev).marginBottom)) { prev.style.setProperty('margin-bottom', '0px', 'important'); prevBottom = prev.getBoundingClientRect().bottom; } const g = el.getBoundingClientRect().top - prevBottom; if (Math.abs(g - target) < 0.5) return; el.style.setProperty('margin-top', (px(getComputedStyle(el).marginTop) + target - g) + 'px', 'important'); };

  function run() {
    const main = document.querySelector('.app .main'); if (!main) return;
    const all = [...main.querySelectorAll('div, section, article, a, aside, li')].filter(vis);
    // 1. paddings by class
    const cards = new Set(all.filter(isCard));
    cards.forEach((c) => c.classList.add('sp-card'));
    all.forEach((t) => { if (t.closest('.cc5, .card') && isTile(t, cards)) t.classList.add('sp-tile'); });
    main.querySelectorAll('table').forEach((tb) => { if (tb.closest(SKIP) || tb.closest('#tbl-tm-roster')) return; tb.classList.add('sp-tbl'); });
    // 2. section gaps in the page column: 24
    const page = main.querySelector('.page');
    const column = (el) => { const kids = [...el.children].filter((k) => vis(k) && k.getBoundingClientRect().height > 8 && getComputedStyle(k).position !== 'absolute' && getComputedStyle(k).position !== 'fixed'); for (let i = 1; i < kids.length; i++) { const a = kids[i - 1].getBoundingClientRect(), b = kids[i].getBoundingClientRect(); if (b.top >= a.bottom - 1 && Math.abs(a.left - b.left) < 4 && b.top - a.bottom < 80) setGapAbove(kids[i], a.bottom, 24, kids[i - 1]); } };
    if (page) { let c = page; for (let d = 0; d < 3 && c; d++) { if (cards.has(c)) break; column(c); c = [...c.children].find((k) => vis(k) && k.children.length > 2 && k.getBoundingClientRect().height > 600 && !cards.has(k)) || null; } }
    // 3. cards side by side: 16
    const rows = new Map(); cards.forEach((c) => { const p = c.parentElement; if (!rows.has(p)) rows.set(p, []); rows.get(p).push(c); });
    rows.forEach((cs, p) => { if (cs.length < 2) return; const s = getComputedStyle(p); if (!/flex|grid/.test(s.display)) return; const sorted = cs.slice().sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left); const side = sorted.some((c, i) => i && Math.abs(c.getBoundingClientRect().top - sorted[i - 1].getBoundingClientRect().top) < 4); if (!side) return; p.style.setProperty('column-gap', '16px', 'important'); sorted.forEach((c) => { c.style.setProperty('margin-left', '0px', 'important'); c.style.setProperty('margin-right', '0px', 'important'); }); if (/grid/.test(s.display) || s.flexWrap === 'wrap') p.style.setProperty('row-gap', '16px', 'important'); });
    // 4. card title to content: 16
    cards.forEach((c) => {
      const h = [...c.querySelectorAll('h2, h3')].find((x) => vis(x) && x.closest('.sp-card') === c); if (!h) return;
      let blk = h; while (blk.parentElement && blk.parentElement !== c) blk = blk.parentElement;
      const kids = [...c.children]; const nx = kids.slice(kids.indexOf(blk) + 1).find((k) => vis(k) && k.getBoundingClientRect().height > 4 && getComputedStyle(k).position !== 'absolute');
      if (!nx) return; const g = nx.getBoundingClientRect().top - blk.getBoundingClientRect().bottom; if (g < 0 || g > 60) return;
      setGapAbove(nx, blk.getBoundingClientRect().bottom, 16, blk);
    });
  }
  let t = 0; const sched = () => { try { run(); } catch (e) { /* never block a render */ } /* 3 Dec user: spacing is applied in the same frame as the render (it used to run 120ms later and the page visibly jumped) */ clearTimeout(t); t = setTimeout(() => { try { run(); } catch (e) { /* never block a render */ } }, 150); };
  (P.after = P.after || []).push(sched);
  if (P.late) P.late.push({ o: 50, f: () => { try { run(); } catch (e) { /* never block a render */ } } }); // 23 Dec: once more after the table cards and type sizes are in place
  try { new MutationObserver((ms) => { if (ms.some((m) => [...m.addedNodes, ...m.removedNodes].some((n) => n.nodeType === 1 && !(n.closest && n.closest(SKIP))))) sched(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* P.after covers renders */ }
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', sched);
})();
