/* Shared form controls (20 Nov 2026, user: "the dropdowns should everywhere match our system, not the Apple ones").
   Every native <select> in the app is shown as our own dropdown: a field-style button and a white list with group
   headings and a tick on the chosen option. The native select stays in the page (hidden), so forms, P.vals() and the
   data-ch change handlers keep working: choosing an option sets select.value and fires a normal "change" event. */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined') return;
  const esc = P.esc || ((s) => String(s));
  const CHEV = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  const TICK = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  let open = null; // { sel, btn, pop }
  const label = (sel) => { const o = sel.options[sel.selectedIndex]; return o ? o.text : ''; };
  function close() { if (!open) return; open.pop.remove(); if (open.pad) open.pad.el.style.paddingBottom = open.pad.v; open.btn.setAttribute('aria-expanded', 'false'); open = null; }

  function enhance(sel) {
    if (sel.dataset.cdd || sel.multiple || sel.size > 1) return;
    const cs = getComputedStyle(sel); if (cs.display === 'none') return;
    sel.dataset.cdd = '1';
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'cdd';
    btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
    if (sel.getAttribute('aria-label')) btn.setAttribute('aria-label', sel.getAttribute('aria-label'));
    if (sel.id) { btn.id = sel.id + '-cdd'; const lb = document.querySelector(`label[for="${sel.id}"]`); if (lb) lb.setAttribute('for', btn.id); }
    const full = sel.offsetWidth >= ((sel.parentElement && sel.parentElement.clientWidth) || 0) - 2 || /width:\s*100%/.test(sel.getAttribute('style') || '');
    if (full) btn.style.width = '100%'; else btn.style.minWidth = Math.max(80, sel.offsetWidth) + 'px';
    const h = sel.offsetHeight; if (h && h < 34) btn.classList.add('sm');
    btn.disabled = sel.disabled;
    /* 3 Dec user: one filter component. A toolbar select whose first option is "All …" reads like every other filter: "Label  All" */
    const isF = !sel.closest('.modal, .drawer, .fld, form, td') && sel.options.length && /^All\b/i.test(sel.options[0].text) && (sel.getAttribute('aria-label') || (sel.closest('label') && sel.closest('label').querySelector('.sr')));
    const fLab = isF ? (sel.getAttribute('aria-label') || sel.closest('label').querySelector('.sr').textContent).trim().replace(/^(Filter( by)?|Show)\s+/i, '') : '';
    const fVal = () => { const t = label(sel); return /^All\b/i.test(t) ? 'All' : t; };
    if (isF) { btn.className = 'fbtn cdd-f'; btn.style.minWidth = ''; btn.innerHTML = `<span class="k">${esc(fLab.charAt(0).toUpperCase() + fLab.slice(1))}</span><span class="v">${esc(fVal())}</span>${CHEV}`; }
    else btn.innerHTML = `<span>${esc(label(sel))}</span>${CHEV}`;
    sel.classList.add('cdd-src'); sel.after(btn);
    /* 23 Dec user: a filter chip carries its own label, so an old wrapper ("Show" box around the select) is dropped: no border, no second label */
    if (isF) { const w = sel.parentElement; if (w && w !== document.body && w.children.length <= 4 && [...w.children].every((c) => c === sel || c === btn || (c.tagName === 'SPAN' && !c.querySelector('select, button'))) && [...w.children].some((c) => c.tagName === 'SPAN' && !c.classList.contains('sr'))) { w.classList.add('cdd-fw'); [...w.children].forEach((c) => { if (c.tagName === 'SPAN' && !c.classList.contains('sr')) c.classList.add('cdd-fwl'); }); } }
    btn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); if (open && open.sel === sel) { close(); return; } close(); show(sel, btn); });
    sel.addEventListener('change', () => { if (isF) { const v = btn.querySelector('.v'); if (v) v.textContent = fVal(); btn.classList.toggle('on', sel.selectedIndex > 0); return; } const sp = btn.querySelector('span'); if (sp) sp.textContent = label(sel); });
    if (isF && sel.selectedIndex > 0) btn.classList.add('on');
  }

  function show(sel, btn) {
    const pop = document.createElement('div'); pop.className = 'cdd-pop'; pop.setAttribute('role', 'listbox');
    let html = ''; let i = 0;
    const opt = (o) => { const k = i++; if (o.disabled && o.value === '') return ''; return `<div class="cdd-opt ${k === sel.selectedIndex ? 'on' : ''} ${o.disabled ? 'dis' : ''}" role="option" aria-selected="${k === sel.selectedIndex}" data-i="${k}"><span class="ck">${k === sel.selectedIndex ? TICK : ''}</span><span>${esc(o.text)}</span></div>`; };
    [...sel.children].forEach((c) => { if (c.tagName === 'OPTGROUP') { html += `<div class="cdd-gh">${esc(c.label)}</div>`; [...c.children].forEach((o) => { html += opt(o); }); } else html += opt(c); });
    pop.innerHTML = html; document.body.appendChild(pop);
    // 20 Nov user: the list opens below its field. Scroll the page to make room; shrink the list; open above only as a last resort.
    const ph = Math.min(pop.scrollHeight, 320); let r = btn.getBoundingClientRect(); let below = window.innerHeight - r.bottom - 8;
    let sc = btn.parentElement; while (sc && sc !== document.body && !(sc.scrollHeight > sc.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement; if (!sc || sc === document.body) sc = document.scrollingElement || document.documentElement;
    const padEl = sc === document.scrollingElement || sc === document.documentElement ? (btn.closest('.main') || document.body) : sc; let pad = null;
    if (below < ph && sc.scrollHeight - sc.clientHeight - sc.scrollTop < ph - below + 8) { pad = { el: padEl, v: padEl.style.paddingBottom }; padEl.style.paddingBottom = (ph + 24) + 'px'; }
    if (below < ph) { try { sc.scrollTo({ top: sc.scrollTop + ph - below + 8, behavior: 'instant' }); } catch (e) { /* headless */ } r = btn.getBoundingClientRect(); below = window.innerHeight - r.bottom - 8; }
    if (below < ph && below >= 160) pop.style.maxHeight = below + "px";
    pop.style.minWidth = r.width + 'px'; pop.style.left = Math.min(r.left, window.innerWidth - Math.max(r.width, pop.offsetWidth) - 8) + 'px';
    pop.style.top = (below < 160 && r.top > below ? Math.max(8, r.top - ph - 4) : r.bottom + 4) + 'px';
    btn.setAttribute('aria-expanded', 'true'); open = { sel, btn, pop, t: Date.now(), pad };
    const on = pop.querySelector('.cdd-opt.on'); if (on) on.scrollIntoView({ block: 'nearest' });
    pop.addEventListener('click', (e) => { e.stopPropagation(); const o = e.target.closest('.cdd-opt'); if (!o || o.classList.contains('dis')) return;
      const k = +o.dataset.i; const changed = k !== sel.selectedIndex; sel.selectedIndex = k; close(); btn.focus();
      if (changed) sel.dispatchEvent(new Event('change', { bubbles: true })); });
  }

  document.addEventListener('click', (e) => { if (open && !open.pop.contains(e.target)) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { const b = open.btn; close(); b.focus(); } });
  window.addEventListener('scroll', (e) => { if (open && !open.pop.contains(e.target) && Date.now() - (open.t || 0) > 400) close(); }, true);
  window.addEventListener('resize', close);
  // enhance after every render and after any partial update
  let q = 0; const run = () => { q = 0; document.querySelectorAll('select:not([data-cdd])').forEach(enhance); };
  const sched = () => { if (q) return; q = requestAnimationFrame(run); setTimeout(() => { if (q) { cancelAnimationFrame(q); run(); } }, 60); }; // timer covers hidden tabs, where frames pause
  if (P.after) P.after.push(() => { close(); sched(); });
  if (P.late) P.late.push({ o: 10, f: () => { if (q) { cancelAnimationFrame(q); } run(); } }); // 23 Dec: same frame as the redraw
  try { new MutationObserver(sched).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* old browsers: P.after covers renders */ }
})();

/* 24 Nov 2026 user: "follow the design system of the My Team module and make it the new system" (design-system.md §6.69).
   After every render this pass keeps every page on that system, whatever module drew it:
   numbers in Geist · no dashes in text · headers in sentence case · one "View All" link · one black button per view ·
   card corners 8px, one border shade, no shadows on page elements · AI blocks in their three shapes · one attention card style. */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined' || !P.after) return;
  const NUM = /^[▲▼+−]?\s?₹?\s?\d[\d.,]*\s?(%|L|K|Cr|×|x|d|h|m|pts?|pp)?(\s?\/\s?₹?\s?\d[\d.,]*\s?(%|L|K|Cr)?)?$/;
  const FIXED = 'January February March April May June July August September October November December Jan Feb Mar Apr Jun Jul Aug Sep Sept Oct Nov Dec Monday Tuesday Wednesday Thursday Friday Saturday Sunday India Partnr Diwali Yellow Orange Blue Green North South East West NCR Splendor Pulsar Apache'.split(' ');
  let PROPER = null;
  const proper = () => { if (PROPER) return PROPER; PROPER = new Set(FIXED); const D = window.D || P.D || {}; if (!(D.ses || []).length) { PROPER = null; return new Set(FIXED); } /* 24 Nov: the data lives on P.D, so names were never protected ("Shalini sehrawat") */
    const addW = (s) => String(s || '').split(/[\s,·()/&]+/).forEach((w) => { if (/^[A-Z][a-z]/.test(w)) PROPER.add(w.replace(/[^A-Za-z]/g, '')); });
    try { (D.stores || []).forEach((x) => { addW(x.name); addW(x.city); }); (D.cities || []).forEach((x) => addW(x && (x.name || x))); (D.ses || []).forEach((x) => addW(x.name));
      (D.products || []).forEach((x) => addW(x.brand)); (P.vpProper ? P.vpProper() : []).forEach(addW); (D.mechanics || []).slice(0, 400).forEach((x) => addW(x.name)); } catch (e) { /* data not ready */ }
    return PROPER; };
  // Title Case → sentence case; keeps acronyms (SE, GMV), words with digits and names (cities, stores, SEs, brands, months)
  const lowerPart = (p) => (p === 'All' ? p : /^[A-Z][a-z’']+$/.test(p) && !proper().has(p.replace(/[’'].*$/, '')) ? p.toLowerCase() : p);
  const sentence = (t) => { let first = true; return t.split(' ').map((w) => { if (!/[A-Za-z]/.test(w)) return w; if (first) { first = false; return w; }
    return w.replace(/[A-Za-z’']+/g, (core) => core.split('-').map(lowerPart).join('-')); }).join(' '); };
  // dashes never appear in UI text: ranges read "to", separators become "·"
  const DT = '(?:\\d{1,2} [A-Z][a-z]{2}|W\\d{1,2}|[A-Z][a-z]{2} \\d{1,2}|\\d{1,2}:\\d{2}|\\d[\\d.,]*)';
  const RNG = new RegExp('(' + DT + ')\\s*[–—]\\s*(?=' + DT + ')', 'g'); const RNG2 = new RegExp('(' + DT + ')\\s+-\\s+(?=' + DT + ')', 'g');
  const fixDash = (s) => s.replace(RNG, '$1 to ').replace(RNG2, '$1 to ').replace(/\s+-\s+(?=[IVX]+\b)/g, ' ').replace(/\s+[—–]\s+|\s+-\s+/g, ' · ')
    .replace(/^\s*[—–]\s*/, '').replace(/\s*[—–]\s*$/, '').replace(/[—–]/g, ' to ');
  const ROOTS = () => [...document.querySelectorAll('.app .main, .drawer, .modal')];
  const SKIP_T = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CODE']);
  const isAIbg = (bg) => /154, 108, 242|240, 169, 59/.test(bg); const isCoral = (bg) => /245, 118, 98/.test(bg);
  const rgba = (c) => { const m = String(c).match(/[\d.]+/g); return m ? m.map(Number) : null; };
  const lightBorder = (c) => { const v = rgba(c); if (!v) return false; const a = v.length > 3 ? v[3] : 1; if (a === 0) return false; if (a < 0.45) return true; return v[0] >= 205 && v[1] >= 205 && v[2] >= 205 && !(v[0] === 232 && v[1] === 235 && v[2] === 241) && !(v[0] === 255 && v[1] === 255 && v[2] === 255); };
  const CTRL = '.in2-pol,.pseg,.pills,.in2-seg,.b2-seg,.ts13-vw,.cm-chips,.fbar,.hero2,.leaflet-container,.cdd-pop,.pop,.cap-tt,.vz-tip,.side,.top';
  function pass() {
    const roots = ROOTS(); if (!roots.length) return;
    roots.forEach((root) => {
      // text: dashes out, numbers in Geist
      const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
      while ((n = tw.nextNode())) { const pe = n.parentElement; if (!pe || SKIP_T.has(pe.tagName) || pe.isContentEditable) continue;
        const t = n.nodeValue; if (/^\s*[—–-]\s*$/.test(t)) { const td = n.parentElement && n.parentElement.closest('td'); if (td && td.textContent.trim() === t.trim()) { n.nodeValue = '--'; continue; } } /* 21 Dec user: an empty table cell shows -- */ if (/[—–]|\s-\s/.test(t) && !pe.closest('[data-dash="keep"]')) { const f = fixDash(t); if (f !== t) n.nodeValue = f; } /* 22 Dec user: a text the designer wrote with a dash keeps it (data-dash="keep") */
        const tt = n.nodeValue.trim(); if (tt && NUM.test(tt) && pe.textContent.trim() === tt) { if (pe instanceof SVGElement) pe.style.fontFamily = 'Geist, Inter, sans-serif'; else pe.classList.add('ds-num'); } }
      root.querySelectorAll('[title]').forEach((e) => { const t = e.getAttribute('title'); if (/[—–]|\s-\s/.test(t)) e.setAttribute('title', fixDash(t)); });
      // View All: one label
      root.querySelectorAll('a, button, [data-act]').forEach((e) => { if (e.classList.contains('btn') || e.closest('.side,.top,.pop,.fbar')) return; const t = e.textContent.trim();
        if (/^(view|see|show)\s+(all|more|the\s+\d+|top\s+\d+|\d[\d,]*)\b/i.test(t) && t.length < 40) { if (t !== 'View All') e.textContent = 'View All'; e.classList.add('ds-va'); } });
    });
    const main = document.querySelector('.app .main'); if (!main) return;
    // 24 Nov user ("the spacing for the filters is not consistent across modules"): on every page the filter row sits inside the header,
    // right under the period control (or the page button), 8px apart, whatever the height of the title block
    { const h = main.querySelector(':scope > .hero2'); const fb = main.querySelector(':scope > .fbar-main'); if (h && fb && !h.contains(fb)) h.appendChild(fb); if (h) { h.classList.add('ds-hrow'); h.classList.toggle('stuck', window.scrollY > 24); } }
    // 24 Nov user ("only keep legends below the graph, nowhere should I see numbers"): any legend (a group of 2+ colour swatches with labels)
    // keeps the swatch and the name; counts, shares and values beside the name are hidden
    { const NUM = /^[\s(·:+\u2212\-\u2013\u25b2\u25bc\u2191\u2193]*\u20b9?\s*\d[\d.,]*\s*(%|L|K|Cr|pts|x|\u00d7)?\s*\)?$/;
      const isSw = (e) => e && !e.textContent.trim() && !e.children.length && (/background/.test(e.getAttribute('style') || '') || (e.tagName === 'I' && e.offsetWidth > 0 && e.offsetWidth <= 16 && e.offsetHeight <= 16 && getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)'));
      main.querySelectorAll('i, span[style*="background"]').forEach((sw) => { if (!isSw(sw)) return; const item = sw.parentElement; const grp = item && item.parentElement; if (!grp || item.matches('td, th, tr, .c5-pill, .pill, button.pseg') || grp.closest('.cap-tt, .vz-tip, [role="tooltip"], [class*="-tip"], [class*="tt2"], table, .ds-fig')) return;
        if ([...grp.children].some((c) => c.children.length > 4 || /(^|\s)(h|hd|head)(\s|$)/.test(c.className))) return; // a list or table built from divs, not a legend
        let n = 0; for (const c of grp.children) if ([...c.children].some(isSw)) n++; if (n < 2) return;
        item.querySelectorAll('b, strong, em, small, span, .num').forEach((x) => { if (x === sw || x.children.length) return; if (NUM.test(x.textContent.trim())) x.classList.add('ds-lgn'); });
        for (const t of item.childNodes) if (t.nodeType === 3 && NUM.test(t.textContent.trim()) && t.textContent.trim()) t.textContent = ' '; }); }
    // 24 Nov user: change markers use the Overview arrow (↗ / ↘), not ▲ ▼ triangles, on every page (heatmap cells keep theirs)
    { const AR = { '\u25b2': '<svg class="ds-ar" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>', '\u25bc': '<svg class="ds-ar" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7l10 10M17 8v9H8"/></svg>' };
      const w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (/[\u25b2\u25bc]/.test(n.nodeValue) && !(n.parentElement && n.parentElement.closest('svg, [class*="heatmap"], .heat-cell, [class*="hm-c"], option, textarea, script, style')) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
      const xs = []; let n; while ((n = w.nextNode())) xs.push(n);
      xs.forEach((t) => { const sp = document.createElement('span'); sp.className = 'ds-arw'; sp.innerHTML = t.nodeValue.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]).replace(/([\u25b2\u25bc])\s?/g, (m, c) => AR[c]); t.parentNode.replaceChild(sp, t); }); }
    // 24 Nov user: every Export button is the download icon alone (title and label say Export)
    main.querySelectorAll('button, a.btn').forEach((b) => { if (b.dataset.dsx || !/^export(\s|$)/i.test((b.textContent || '').trim()) || (b.textContent || '').trim().length > 14) return; if (!b.querySelector('svg')) return; b.dataset.dsx = '1';
      [...b.childNodes].forEach((n) => { if (n.nodeType === 3) n.textContent = ''; }); b.classList.add('icon', 'ds-exp'); if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', 'Export'); if (!b.title) b.title = 'Export'; });
    // 24 Nov user: a change reads as the arrow and the % only; what it compares with stays in the hover title
    main.querySelectorAll('.ds-chg').forEach((c) => { const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) { const v = t.nodeValue.replace(/\s+vs\s.*$/i, ''); if (v !== t.nodeValue) t.nodeValue = v; } });
    // 24 Nov user (filter model): the page header keeps only geography (City, Dark store) and the period; every other filter
    // moves next to the table it filters (its toolbar, or the heading row of the card that holds the page's first table).
    // A page without a table keeps its filters in the header, so nothing is lost.
    // 25 Nov user ("use a logical base: filters only where they are needed"): SE filters (performance band, cohort, attendance,
    // incentive gate) sit only on a list whose rows are SEs. Pages or views without one (cities, clusters, customers, SKUs) do not show them.
    // Other non-geography filters keep the old rule: next to the page's first table.
    { const GEO = new Set(['f-city', 'f-store', 'f-cluster']); const SEF = new Set(['f-band', 'f-cohort', 'f-att', 'f-gate']); const row = main.querySelector('.fbar-main .fbar-f');
      const fm = main.querySelector('.fbar-main');
      const unit = (b) => { let x = b; while (x.parentElement && x.parentElement !== row && x.parentElement !== fm && !/fbar-(fw|end|e)\b/.test(x.parentElement.className || '')) x = x.parentElement; return x; };
      const outside = (x) => !x.closest('.fbar-main, .hero2, .modal, .drawer, .t2-co'); /* 23 Dec user: no filter on the Coaching list */
      // a list of SEs: a table whose first column is the SE, or a card listing 3+ SEs as its rows
      // 30 Nov user (Visits & Calls): a table with an SE column anywhere counts too, so the filters go in its toolbar, never inside the table
      const seList = () => { const isSE = (x) => /^(SE|SEs|Sales executive)\b/i.test((x.textContent || '').trim()); const t = [...main.querySelectorAll('table')].find((x) => outside(x) && x.offsetParent !== null && isSE(x.querySelector('th') || {})) || [...main.querySelectorAll('table')].find((x) => outside(x) && x.offsetParent !== null && [...x.querySelectorAll('thead th')].some((th) => /^SE(?![a-z])/i.test((th.textContent || '').trim()))); // a "SEs" count column is not a list of SEs
        if (t) { const card = t.closest('.card, .cc5, section'); return card ? { t, card } : { t, card: null, before: t.closest('[id^="tbl-"]') || t }; }
        const ids = (x) => new Set([...x.querySelectorAll('a[href^="#/se/"], [data-se]')].map((e) => e.getAttribute('data-se') || (e.getAttribute('href') || '').split('/')[2]).filter(Boolean)).size;
        let best = null, bn = 0; main.querySelectorAll('.card, .cc5, section').forEach((x) => { if (!outside(x) || x.offsetParent === null || x.querySelector('table') || x.classList.contains('ds-att') || x.closest('.ds-att')) return; const n = ids(x); if (n >= 3 && (n > bn || (n === bn && best && best.contains(x)))) { best = x; bn = n; } });
        /* 4 Dec user: a half-width SE card cannot carry three filters on its title row (they wrapped under the title); the filters then stay in the page header */ if (best && best.getBoundingClientRect().width < main.getBoundingClientRect().width * 0.7) best = null;
        if (best) return { t: null, card: best };
        // SE cards laid out in a grid of their own (no card around them): the filters go right above that grid
        const xs = [...main.querySelectorAll('a[href^="#/se/"], [data-se]')].filter((e) => outside(e) && !e.closest('.ds-att') && e.offsetParent !== null);
        if (new Set(xs.map((e) => e.getAttribute('data-se') || (e.getAttribute('href') || '').split('/')[2])).size < 3) return null;
        let lca = xs[0].parentElement; while (lca && lca !== main && !xs.every((e) => lca.contains(e))) lca = lca.parentElement;
        return lca && lca !== main ? { t: null, card: null, before: lca } : null; };
      const place = (els, target) => { let host = null; const card = target.card; const tb = card && [...card.querySelectorAll('.tbar')].find(outside);
        if (tb) { host = tb.querySelector(':scope > .ds-tf') || document.createElement('span'); host.className = 'ds-tf'; if (!host.parentElement) { const q = tb.querySelector('.tsearch, label:has(input)'); if (q && q.nextSibling) tb.insertBefore(host, q.nextSibling); else tb.insertBefore(host, tb.firstChild); } }
        else if (card) { host = card.querySelector('.ds-tf'); if (!host) { const hd = [...card.querySelectorAll(':scope > *')].find((x) => x.querySelector('h2, h3') || /^(H2|H3)$/.test(x.tagName)); host = document.createElement('div'); host.className = 'ds-tf ds-tf-row';
            if (hd && hd.tagName !== 'H2' && hd.tagName !== 'H3') { host.classList.remove('ds-tf-row'); hd.appendChild(host); } else if (hd) hd.insertAdjacentElement('afterend', host); else card.insertBefore(host, card.firstChild); } }
        if (!host && target.before) { const tb2 = target.before.querySelector && [...target.before.querySelectorAll('.tbar')].find(outside); if (tb2) { host = document.createElement('span'); host.className = 'ds-tf'; const q = tb2.querySelector('.tsearch, label:has(input)'); if (q && q.nextSibling) tb2.insertBefore(host, q.nextSibling); else tb2.insertBefore(host, tb2.firstChild); } }
        if (!host && target.before) { host = target.before.previousElementSibling && target.before.previousElementSibling.classList.contains('ds-tf') ? target.before.previousElementSibling : null;
          if (!host) { host = document.createElement('div'); host.className = 'ds-tf ds-tf-row ds-tf-solo'; target.before.insertAdjacentElement('beforebegin', host); } }
        if (host) els.forEach((sp) => host.appendChild(sp)); return !!host; };
      const all = fm ? [...fm.querySelectorAll('.fbtn')].filter((b) => !GEO.has(b.dataset.id || '') && !b.closest('.pop')) : [];
      const seU = [...new Set(all.filter((b) => SEF.has(b.dataset.id || '')).map(unit))]; const otU = [...new Set(all.filter((b) => !SEF.has(b.dataset.id || '')).map(unit))];
      if (seU.length) { const L = seList(); if (L) place(seU, L); else seU.forEach((u) => u.classList.add('ds-fnone')); }
      // SE filters already moved onto a non-SE table by an earlier render (the view changed): take them off
      main.querySelectorAll('.ds-tf .fbtn').forEach((b) => { if (!SEF.has(b.dataset.id || '')) return; const host = b.closest('.ds-tf'); const L = seList(); const ok = L && ((L.card && L.card.contains(host)) || (L.before && (L.before.previousElementSibling === host || L.before.contains(host)))); unit(b).classList.toggle('ds-fnone', !ok); });
      if (otU.length) { const t = [...main.querySelectorAll('table')].find((x) => outside(x) && x.offsetParent !== null); const lst = !t && [...main.querySelectorAll('.card, .cc5, section')].find((c) => outside(c) && c.querySelector('input[placeholder*="earch"], [data-act="pop"][data-id^="dd-"], .pseg + * input'));
        const card = t ? t.closest('.card, .cc5, section') : lst; if (card) place(otU, { t, card }); } }
    // 23 Dec user: "Clear all" sits with the filters that are set · the page header one clears City and Dark store only;
    // a table that carries its own filters gets its own "Clear all" that clears just those
    { const fm2 = main.querySelector('.fbar-main'); const key = (b) => (b.dataset.id || '').replace(/^f-/, ''); const on = (k) => ((P.S.f[k] || []).length > 0);
      const clr = (keys) => `<button type="button" class="linkbtn fbar-clr ds-clr" data-act="pclearK" data-k="${keys.join(',')}">Clear all</button>`;
      const groups = []; if (fm2) groups.push(fm2.querySelector('.fbar-f') || fm2); main.querySelectorAll('.ds-tf').forEach((h) => groups.push(h));
      groups.forEach((g) => { g.querySelectorAll(':scope > .fbar-clr').forEach((x) => x.remove()); const keys = [...new Set([...g.querySelectorAll('.fbtn')].filter((b) => !b.closest('.pop')).map(key).filter(Boolean))];
        if (keys.some(on)) g.insertAdjacentHTML('beforeend', clr(keys)); }); }
    // 24 Nov user (global KPI rule): label, number, and at most ONE short line under it · no change deltas, no bars
    // (Overview keeps its "% of target + change" line; its heading says what the change compares with)
    main.querySelectorAll('.c5-kpi').forEach((k) => { if (k.closest('.ov')) return; const hero = k.querySelector('.c5-hero'); if (!hero) return; let kept = false;
      [...k.children].forEach((c) => { if (c === hero || c.classList.contains('c5-kh') || c.contains(hero)) return; if (c.matches('.c5-vs, .tk, .prog, [class*="bar"], [class*="pbar"]') || (c.querySelector('.ds-chg') && !(c.textContent || '').replace(/[\s\u2190-\u21ff↗↘]/g, '').replace(/^[+−-]?[\d.,]+%?$/, '').length)) { c.classList.add('ds-kx'); return; }
        const t = (c.textContent || '').trim(); if (!t) return; if (kept) { c.classList.add('ds-kx'); return; } kept = true; c.querySelectorAll('.ds-chg').forEach((x) => x.classList.add('ds-kx')); }); });
    // headers in sentence case (My Team), AI block titles too
    main.querySelectorAll('h2, h3, .cx-aid-h .t > b:first-child, .cq3-aih > b, .tabs > a, .tabs > button, [role="tab"]').forEach((h) => { if (h.closest('.hero2') && !h.closest('.tabs, [role="tablist"]')) return; if (h.hasAttribute('data-name')) return; /* 7 Dec: a person's or shop's name keeps its capitals */ const w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); let x; while ((x = w.nextNode())) { const s = sentence(x.nodeValue); if (s !== x.nodeValue) x.nodeValue = s; } });
    // one black button per view: the first one keeps it
    const prim = [...main.querySelectorAll('.btn.primary')].filter((b) => b.offsetParent); prim.forEach((b, i) => b.classList.toggle('ds-p2', i > 0));
    // attention cards: one style
    main.querySelectorAll('h2, h3').forEach((h) => { if (/^needs your attention$/i.test(h.textContent.trim())) { const c = h.closest('section, .card, .cc5'); if (c) c.classList.add('ds-att'); } });
    // AI shapes, corners, borders, shadows
    for (const e of main.querySelectorAll('*')) {
      const w = e.offsetWidth, ht = e.offsetHeight; if (w < 80 || ht < 36) continue;
      if (/^(BUTTON|A|INPUT|SELECT|TEXTAREA|TABLE|THEAD|TBODY|TR|TD|TH|IMG|CANVAS)$/.test(e.tagName) || e instanceof SVGElement) continue;
      if (e.closest(CTRL)) continue;
      const c = getComputedStyle(e); const bg = c.backgroundImage;
      if (isAIbg(bg) && !e.classList.contains('ds-att')) {
        const inAI = e.parentElement && e.parentElement.closest('.ds-ai-card, .ds-ai-side, .ds-ai-strip, .ds-att');
        e.classList.remove('ds-ai-card', 'ds-ai-side', 'ds-ai-strip', 'ds-ai-tile');
        e.classList.add(inAI ? 'ds-ai-tile' : w >= 600 ? (ht < 90 ? 'ds-ai-strip' : 'ds-ai-card') : 'ds-ai-side'); continue; }
      if (/ds-(ai|att)/.test(e.className)) continue;
      const bw = Math.max(parseFloat(c.borderTopWidth), parseFloat(c.borderRightWidth), parseFloat(c.borderBottomWidth), parseFloat(c.borderLeftWidth)) || 0;
      const full = parseFloat(c.borderTopWidth) >= 1 && parseFloat(c.borderLeftWidth) >= 1; // a boxed element, not a divider
      if (bw >= 1 && lightBorder(c.borderTopColor || c.borderBottomColor)) e.style.setProperty('border-color', '#e8ebf1', 'important');
      else if (bw >= 1 && lightBorder(c.borderBottomColor)) e.style.setProperty('border-color', '#e8ebf1', 'important');
      const rad = parseFloat(c.borderTopLeftRadius) || 0;
      if ((full || isCoral(bg)) && rad >= 2 && rad <= 20 && rad !== 8) e.style.setProperty('border-radius', '8px', 'important');
      if (c.boxShadow !== 'none' && !/inset/.test(c.boxShadow) && (full || e.classList.contains('cc5') || e.classList.contains('card')) && !e.closest('.av, [class*="tip"], .ng-stk')) e.style.setProperty('box-shadow', 'none', 'important');
    }
  }
  P.after.push(() => { try { pass(); } catch (err) { /* never block a render */ } });
})();

/* 24 Nov user ("please don't write Why directly anywhere"): a "Why" label becomes "Reason" and a "Why:" prefix is dropped,
   on every page, pop-up, drawer and AI overlay (also those that open without a page render) */
(function () {
  'use strict';
  if (typeof document === 'undefined' || window.__dsNoWhy) return; window.__dsNoWhy = 1;
  // 24 Nov user: city / dark store drawers follow the system · no numbered section titles ("1 · Performance gap"), arrows not triangles
  const tidy = (root) => { if (!root || root.nodeType !== 1 || !root.querySelectorAll) return; root.querySelectorAll('.drawer h4, .drawer .ts7-dh h4').forEach((h) => { if (/^\d+\s·\s/.test(h.textContent)) h.textContent = h.textContent.replace(/^\d+\s·\s/, ''); });
    root.querySelectorAll('.drawer .ts7-gap').forEach((g) => { const w = document.createTreeWalker(g, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) { if (/[\u25b2\u25bc]/.test(t.nodeValue)) t.nodeValue = t.nodeValue.replace(/[\u25b2\u25bc]\s?/g, ''); } }); };
  // 24 Nov user (global): no divider line between a card's heading and its first row; no text-heavy subtitles under titles
  const quiet = (root) => { if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('h2, h3, .modal .mh b, .drawer .dh b').forEach((h) => { const hd = h.parentElement; if (!hd) return;
      [...hd.children].forEach((x) => { if (x === h || x.querySelector('button, input, select, a, svg, .pseg, .fbtn') || /^(BUTTON|A|INPUT)$/.test(x.tagName)) return; const t = (x.textContent || '').trim(); if (t.length > 45 && !x.classList.contains('ds-keep') && !x.querySelector('img, .av, .badge, .c5-pill, [class*="pri"], [class*="tag"], b + small') && x.children.length <= 2 && !/flex|grid/.test(getComputedStyle(x).display) && !x.closest('.ds-ai-card, .ds-ai-side, .ds-ai-strip, .ds-ai-tile, [class*="-ai"], .cx-oi')) { x.classList.add('ds-hsub'); if (!x.title) x.title = t; } });
      const box = hd.closest('.cc5, .card, section'); if (!box || hd === box) return; const nx = hd.nextElementSibling; const fr = nx && (getComputedStyle(nx).borderTopWidth !== '0px' ? nx : nx.firstElementChild);
      if (fr && fr.tagName !== 'TABLE' && !fr.closest('table') && getComputedStyle(fr).borderTopWidth !== '0px' && getComputedStyle(fr).borderLeftWidth === '0px') fr.style.borderTop = '0'; }); }; // 25 Nov: a divider only, never the top edge of a boxed element
  const fix0 = (root) => { tidy(root && root.closest ? (root.closest('.drawer') || root) : root); quiet(root && root.closest ? (root.closest('.main, .modal, .drawer') || root) : root); };
  // 25 Nov user (small text rules, every page): no "pts" (a change in a % reads as %), no "≈", "₹53k" reads "₹53 K", one city name (Gurgaon),
  // singular after 1, and a dark store named like its city is not repeated ("Sonipat · Sonipat" → "Sonipat")
  const ARW = { '▲': '<svg class="ds-ar" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>', '▼': '<svg class="ds-ar" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7l10 10M17 8v9H8"/></svg>' };
  const SING = { clusters: 'cluster', cities: 'city', 'dark stores': 'dark store', stores: 'store', SEs: 'SE', customers: 'customer', orders: 'order', days: 'day', visits: 'visit', calls: 'call' };
  const txt = (v) => v.replace(/(\d[\d.,]*)\s?(?:pts|pt|pp)\b/g, '$1%').replace(/\bpts\b/g, '%').replace(/≈\s?/g, '').replace(/₹\s?(\d[\d.,]*)k\b/g, '₹$1 K').replace(/Gurugram/g, 'Gurgaon').replace(/\s?\((?:illustrative|prototype|sample)[^)]*\)/gi, '').replace(/\s·\s(?:illustrative sample values|illustrative)(?=\s|$|\.)/gi, '')
    .replace(/(^|[^\d.,])1 (clusters|cities|dark stores|stores|SEs|customers|orders|days|visits|calls)\b/g, (m, p0, w) => p0 + '1 ' + SING[w])
    .replace(/\b([A-Z][A-Za-z]+(?: [A-Z][A-Za-z]+)?) · \1\b/g, '$1');
  const words = (root) => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement && n.parentElement.closest('script, style, textarea, input, option, .leaflet-container') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    const xs = []; let n; while ((n = w.nextNode())) xs.push(n);
    xs.forEach((t) => { const v = t.nodeValue; if (!v || !/pts?\b|pp\b|≈|\dk\b|Gurugram|\b1 [a-zA-Z]|·|[▲▼]|llustrative|prototype|\(sample/i.test(v)) return; const nv = txt(v); if (nv !== v) t.nodeValue = nv;
      if (/[▲▼]/.test(t.nodeValue) && !t.parentElement.closest('svg, [class*="heatmap"], .heat-cell, [class*="hm-c"]')) { const sp = document.createElement('span'); sp.className = 'ds-arw'; sp.innerHTML = t.nodeValue.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]).replace(/([▲▼])\s?/g, (m, c) => ARW[c]); t.parentNode.replaceChild(sp, t); } });
    root.querySelectorAll && root.querySelectorAll('[title], [data-tip]').forEach((e) => { ['title', 'data-tip'].forEach((k) => { const v = e.getAttribute(k); if (v) { const nv = txt(v); if (nv !== v) e.setAttribute(k, nv); } }); }); };
  const fix = (root) => { fix0(root); if (!root || root.nodeType !== 1) return; try { words(root); } catch (e) { /* never block */ } const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (/\bwhy\b/i.test(n.nodeValue) && !(n.parentElement && n.parentElement.closest('script, style, textarea, input')) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
    const xs = []; let n; while ((n = w.nextNode())) xs.push(n);
    xs.forEach((t) => { const v = t.nodeValue; const tr = v.trim();
      if (/^(why|reason):?$/i.test(tr) && t.parentElement && /^(B|STRONG|EM|SPAN|I|SMALL)$/.test(t.parentElement.tagName) && t.parentElement.textContent.trim() === tr) { t.parentElement.remove(); return; } /* 3 Dec user: no Why / Reason label on AI text */
      if (/^why:?$/i.test(tr)) { t.nodeValue = v.replace(/why:?/i, ''); return; }
      const nv = v.replace(/(^|[\s>])why:\s*/gi, '$1'); if (nv !== v) t.nodeValue = nv.replace(/^\s*([a-z])/, (m, c) => m.replace(c, c.toUpperCase())); }); };
  const start = () => { fix(document.body); try { new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((x) => fix(x.nodeType === 1 ? x : x.parentElement)))).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* old browser */ } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* 1 Dec user: every pop-up and drawer follows one size set and one button height, with no uppercase labels.
   Pop-ups: small 560 · medium 800 · large 1040. Drawers: 640 · 880. The size is picked once per pop-up from its natural width. */
(function () {
  const SZ = {};
  const pick = (el, isDrawer) => { const key = (isDrawer ? 'd:' : 'm:') + ((isDrawer ? (P.S.drawer || {}).n : (P.S.modal || {}).n) || '');
    if (!SZ[key]) { el.classList.remove('ps-s', 'ps-m', 'ps-l', 'pd-s', 'pd-l'); const w = el.getBoundingClientRect().width;
      SZ[key] = isDrawer ? (w <= 700 ? 'pd-s' : 'pd-l') : (w <= 640 ? 'ps-s' : w <= 900 ? 'ps-m' : 'ps-l'); }
    if (!el.classList.contains(SZ[key])) { el.classList.remove('ps-s', 'ps-m', 'ps-l', 'pd-s', 'pd-l'); el.classList.add(SZ[key]); } };
  const run = () => {
    document.querySelectorAll('.modal:not(.sys-static)').forEach((m) => pick(m, false));
    document.querySelectorAll('.drawer:not(.sys-static)').forEach((d) => pick(d, true));
    document.querySelectorAll('.modal .db *, .drawer .db *').forEach((e) => { if (e.closest('th, thead, .ds-nouc') || ![...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())) return;
      if (getComputedStyle(e).textTransform === 'uppercase') e.classList.add('ds-nouc'); });
  };
  (P.after = P.after || []).push(() => { try { run(); } catch (e) { /* never block a render */ } });
})();

/* 1 Dec user ("I don't think you used the same blue everywhere"): every flat blue in charts and bars snaps to one 3-step scale ·
   navy #163a7f · mid #3d63b8 · light #9db7ec (design system §1.4). Progress gradients, cohort colours, buttons, pills and text keep theirs. */
(function () {
  const STEP = ['#163a7f', '#3d63b8', '#9db7ec'];
  const rgb = (c) => { if (!c) return null; let m = String(c).match(/^#([0-9a-f]{6})$/i); if (m) { const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; } m = String(c).match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/); return m && (m[4] == null || +m[4] > 0.5) ? [+m[1], +m[2], +m[3]] : null; };
  const isBlue = (v) => v && v[2] > v[0] + 40 && v[2] > v[1] + 15 && v[2] > 120 && v[1] >= v[0] - 5; // blue, not purple
  const snap = (v) => { const l = (0.299 * v[0] + 0.587 * v[1] + 0.114 * v[2]) / 255; return l < 0.38 ? STEP[0] : l < 0.62 ? STEP[1] : STEP[2]; };
  const ALLOWED = new Set(STEP.map((h) => rgb(h).join(',')));
  const SKIP = 'button, .btn, .pseg, .tabs, .badge, .c5-pill, .pill, .side, .top, [class*="coh"], .cohort, input, select, .av, img, .leaflet-container, .ds-ai, .ai-sum, .ds-ai-card, a.on, [role="tab"], .sys, .ds-fig'; // 22 Dec: charts rebuilt from the newer Figma file keep their own colours
  const run = () => {
    /* 22 Dec user: the CM view follows the approved Figma infographics (js/mod-infographics.js), which use their own five blues */
    if (!(document.body.classList.contains('role-vp') || (P.role && P.role() === 'vp'))) return;
    document.querySelectorAll('.app .main *, .modal .db *, .drawer .db *').forEach((e) => {
      if (e.namespaceURI === 'http://www.w3.org/2000/svg') {
        if (!/^(rect|path|circle|line|polyline|polygon)$/i.test(e.tagName) || e.closest(SKIP)) return;
        ['fill', 'stroke'].forEach((a) => { const v = rgb(e.getAttribute(a)); if (isBlue(v) && !ALLOWED.has(v.join(','))) e.setAttribute(a, snap(v)); });
        return;
      }
      if (e.children.length > 2 || (e.textContent || '').trim().length > 3 || e.closest(SKIP)) return;
      const r = e.getBoundingClientRect(); if (r.height > 60 || r.width < 2) return;
      const cs = getComputedStyle(e); if (cs.backgroundImage && cs.backgroundImage !== 'none') return; // gradients stay (progress bars)
      const v = rgb(cs.backgroundColor); if (isBlue(v) && !ALLOWED.has(v.join(','))) e.style.setProperty('background-color', snap(v), 'important');
    });
  };
  (P.after = P.after || []).push(() => { try { run(); } catch (err) { /* never block a render */ } });
})();

/* 1 Dec user: collapsed sidebar · light tooltip with the item name (and its count) beside the icon */
(function () {
  if (typeof document === 'undefined' || !document.addEventListener) return;
  let tip = null;
  const hide = () => { if (tip) { tip.remove(); tip = null; } };
  document.addEventListener('mouseover', (ev) => {
    const a = ev.target && ev.target.closest ? ev.target.closest('.app.collapsed .side [data-tip]') : null;
    if (!a) { hide(); return; }
    const r = a.getBoundingClientRect(); hide(); tip = document.createElement('div'); tip.className = 'side-tip';
    tip.textContent = a.dataset.tip; if (a.dataset.tipc) { const e = document.createElement('em'); e.textContent = a.dataset.tipc; tip.appendChild(e); }
    tip.style.left = (r.right + 10) + 'px'; tip.style.top = (r.top + r.height / 2) + 'px'; document.body.appendChild(tip);
  });
  document.addEventListener('click', hide, true);
  window.addEventListener('hashchange', hide);
})();

/* 3 Dec user: the native title tooltip opened at the top-left of the window (over headings). Replace it with one tooltip placed above the element. */
(function () {
  let tip = null, cur = null;
  const hide = () => { if (tip) tip.style.display = 'none'; if (cur && cur.getAttribute('data-ttl') != null) { cur.setAttribute('title', cur.getAttribute('data-ttl')); cur.removeAttribute('data-ttl'); } cur = null; };
  document.addEventListener('mouseover', (ev) => {
    const el = ev.target && ev.target.closest ? ev.target.closest('[title],[data-ttl]') : null;
    if (!el || el instanceof SVGElement || el === cur) return; if (cur) hide();
    const t = el.getAttribute('title') || el.getAttribute('data-ttl'); if (!t || !t.trim()) return;
    el.setAttribute('data-ttl', t); el.removeAttribute('title'); cur = el;
    if (!tip) { tip = document.createElement('div'); tip.className = 'ds-ttip'; document.body.appendChild(tip); }
    tip.textContent = t; tip.style.display = 'block';
    const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    let x = r.left + r.width / 2 - w / 2; x = Math.max(8, Math.min(window.innerWidth - w - 8, x));
    let y = r.top - h - 8; if (y < 8) y = r.bottom + 8;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  });
  document.addEventListener('mouseout', (ev) => { if (cur && !(ev.relatedTarget && cur.contains(ev.relatedTarget))) hide(); });
  document.addEventListener('click', hide, true); window.addEventListener('scroll', hide, true);
})();

/* 3 Dec user: pop-ups and drawers already have the cross, so no Close / Cancel / Back button in their footer */
(function () {
  const sweep = (root) => {
    (root.querySelectorAll ? root.querySelectorAll('.modal, .drawer') : []).forEach((m) => {
      m.querySelectorAll('button, a.btn').forEach((b) => { if (b.closest('.sys-static')) return; const t = (b.textContent || '').trim(); if (/^(close|cancel|back|dismiss)$/i.test(t) && !b.closest('.dh, header')) b.remove(); });
      m.querySelectorAll('.mf, .foot, footer, .df').forEach((f) => { if (!f.children.length || ![...f.children].some((c) => c.matches('button, a, .btn, div, label'))) { if (!f.textContent.trim()) f.remove(); } });
    });
  };
  const start = () => { sweep(document.body); try { new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) sweep(n.matches && n.matches('.modal, .drawer') ? n.parentElement || document.body : n); }))).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* old browser */ } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* 3 Dec user: pills built with other classes join the one pill. Tone comes from the label colour the element already has (red / green / amber / blue / grey), then the element takes the design-system pill. */
(function () {
  const SEL = '.na-p, .pb3-tag, .pb3-shc, .c5-chip, .t2-tg, .bx-st, .vc-pill, .na11-p, .ng-pri, .pb3-of, .sa-ac-t, .tg3-gain, .cq9-more, .cq8-tgt, .in2-cat2, .tn-afk, .tg3-tag, .cx-tag, .cd-tag, .rq-tag, .rq-pill, .in2-dt, .gm-tag';
  const COUNT = '.ng-n, .cq4-shn, .c5-nacount, .tabs .tc';
  const tone = (rgb) => { const m = String(rgb).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/); if (!m) return 'neu'; const r = +m[1], g = +m[2], b = +m[3];
    if (r > 150 && r > g + 45 && r > b + 45) return 'crit'; if (g > r + 15 && g > b + 5) return 'pos'; if (r > 140 && g > 70 && r > b + 50 && g > b + 15) return 'warn'; if (b > r + 25 && b > g + 5) return 'info'; return 'neu'; };
  const fix = (root) => { if (!root || !root.querySelectorAll) return;
    root.querySelectorAll(SEL).forEach((e) => { if (e.dataset.dsp || e.closest('.sys, svg, th, button.btn')) return; e.dataset.dsp = tone(getComputedStyle(e).color); e.classList.add('ds-pill', 'ds-t-' + e.dataset.dsp); });
    root.querySelectorAll(COUNT).forEach((e) => { if (e.dataset.dsc || e.closest('.sys')) return; e.dataset.dsc = '1'; e.classList.add('ds-count'); }); };
  const start = () => { fix(document.body); try { new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) fix(n); }))).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* old browser */ } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* 3 Dec user: no table is ever edge to edge. A table inside a card whose wrapper has no hairline frame gets one (1px, 8px corners). */
(function () {
  let fix = (root) => { if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('.app .main table').forEach((tb) => {
      if (tb.dataset.dsf || tb.closest('.modal, .drawer, .sys, .sys-static')) return; const card = tb.closest('.cc5, .card'); if (!card) return;
      let x = tb.parentElement; while (x && x !== card) { const st = getComputedStyle(x); if (parseFloat(st.borderTopWidth) > 0 && parseFloat(st.borderTopLeftRadius) >= 6) { tb.dataset.dsf = '1'; return; } x = x.parentElement; }
      let w = tb.parentElement; if (!w) return; if (w === card || w.children.length > 1) { const d = document.createElement('div'); tb.parentNode.insertBefore(d, tb); d.appendChild(tb); w = d; } tb.dataset.dsf = '1'; w.classList.add('ds-tframe'); }); };
  /* 4 Dec user ("tables: card or not, still inconsistent, choose one"): every table sits in one white card (title and toolbar inside, hairline-framed table in it). Bare table sections get the card style. */
  const alpha0 = (c) => /rgba\(.*,\s*0\)$/.test(c) || c === 'transparent';
  const cardify = (root) => { if (!root || !root.querySelectorAll) return; root.querySelectorAll('.app .main table').forEach((tb) => {
    if (tb.closest('.modal, .drawer, .sys, .sys-static, .ds-tcard')) return; if (tb.getBoundingClientRect().width < 40) return;
    let host = tb.closest('.cc5, .card, section');
    if (host) { const cs = getComputedStyle(host); if (!alpha0(cs.backgroundColor) || parseFloat(cs.borderTopWidth) > 0) return; const up = host.parentElement && host.parentElement.closest('.cc5, .card, section'); if (up && parseFloat(getComputedStyle(up).borderTopWidth) > 0) return; }
    else { host = tb.closest('.tbl-wrap'); if (!host) return; const cs = getComputedStyle(host); if (!alpha0(cs.backgroundColor) || parseFloat(cs.borderTopWidth) > 0) return; }
    host.classList.add('ds-tcard'); }); };
  const origFix = fix; fix = (root) => { origFix(root); cardify(root); };
  let q = 0; const run = () => { if (q) return; q = setTimeout(() => { q = 0; fix(document.body); }, 60); };
  const start = () => { fix(document.body); try { new MutationObserver(run).observe(document.body, { childList: true, subtree: true }); } catch (e) {} };
  if (window.P && window.P.late) window.P.late.push({ o: 10, f: () => fix(document.body) }); // 23 Dec: table cards are drawn in the same frame as the redraw, not 60 ms later
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* 22 Dec 2026 user: "+x more" under the first tag of a table cell opens a light tooltip with the other tags (P.tagsMore in core.js). It sits on the page, not in the table, so the table's scroll area never cuts it. */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined') return;
  let tip = null; let at = null;
  const hide = () => { if (tip) tip.style.display = 'none'; at = null; };
  const show = (m) => {
    if (at === m) return; const all = m.querySelector('.tg-all'); if (!all) return;
    if (!tip) { tip = document.createElement('div'); tip.className = 'tg-tip'; tip.id = 'tg-tip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); }
    at = m; tip.innerHTML = all.innerHTML; tip.style.display = 'flex';
    const r = m.getBoundingClientRect(), t = tip.getBoundingClientRect();
    tip.style.left = Math.max(8, Math.min(r.left, document.documentElement.clientWidth - t.width - 8)) + 'px';
    tip.style.top = (r.bottom + 6 + t.height < innerHeight - 8 ? r.bottom + 6 : r.top - t.height - 6) + 'px'; // below, so the tag above the line stays visible; above only at the bottom of the window
  };
  const of = (e) => (e.target && e.target.closest ? e.target.closest('.tg-more') : null);
  document.addEventListener('mouseover', (e) => { const m = of(e); if (m) show(m); else hide(); });
  document.addEventListener('focusin', (e) => { const m = of(e); if (m) show(m); else hide(); });
  document.addEventListener('focusout', hide); document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
  window.addEventListener('scroll', hide, true); window.addEventListener('resize', hide);
  (P.after = P.after || []).push(hide);
})();
