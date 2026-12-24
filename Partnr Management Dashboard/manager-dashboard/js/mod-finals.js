/* 22 Dec user: "apply the final components from Figma … typography, padding, tables, colours … everything that is final in Figma. Wait for infographics."
   Works with css/finals.css, CM only (body.pt-on from js/mod-parts.js). After every render it reads what each page drew and moves it onto the Figma system:
     words      Inter → Poppins. Numbers already in Geist stay in Geist.
     sizes      even sizes only (designer's rule: 12 and 14, never 13 or 15). 12.5 → 12, 13 and 13.5 → 14, 15 → 16 …
     colours    the old navy text colours → Figma greys (#111318 text, #4b5563 secondary, #6b7280 muted, #9ca3af faint); old violet AI → brand blue #2450a3
     cards      20 inside a card → 16 (padding/card)
     tables     the table runs to the card's edges (Table, end to end) and number columns sit on the right
   Charts, maps and SVG drawings are left as they are (infographics come later). */
(function () {
  'use strict';
  const P = window.P; if (!P || typeof document === 'undefined') return;
  const on = () => document.body.classList.contains('pt-on');
  const SKIP = 'svg, canvas, .leaflet-container, .chart, [class*="chart"], [class*="donut"], [class*="ring"], [class*="spark"], [class*="heat"], .kx, .pt-tag, .pt-chg, .pt-cohort';
  const LH = { 10: 14, 12: 18, 14: 20, 16: 24, 18: 24, 20: 28, 22: 28, 24: 32, 26: 36, 28: 36, 30: 36, 32: 40 };
  const even = (fs) => { if (fs < 12) return 12; if (fs < 13) return 12; if (fs < 15) return 14; return Math.round(fs / 2) * 2; };
  const rgb = (s) => { const m = s.match(/[\d.]+/g); return m ? m.map(Number) : null; };
  const hsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; if (mx === mn) return [0, 0, l]; const d = mx - mn; const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); let h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
  /* old navy greys and violet → Figma colours; anything else (status colours, white, brand blue) is kept */
  const colour = (c) => {
    const v = rgb(c); if (!v || (v[3] != null && v[3] < 0.5)) return null; const [h, s, l] = hsl(v);
    if (h >= 245 && h <= 275 && s > 0.45 && l > 0.3 && l < 0.7) return '#2450a3';
    if (h < 200 || h > 245 || l > 0.7) return null;
    if (s > 0.55 && l >= 0.2 && l < 0.45) return '#2450a3';
    if (s > 0.6) return null;
    if (l < 0.2) return '#111318'; if (l < 0.4) return '#4b5563'; if (l < 0.55) return '#6b7280'; return '#9ca3af';
  };
  const STATEFUL = 'button, a, [role="tab"], [role="button"], [aria-pressed], [aria-selected], label, .pseg, .pills, .tabs, .fbtn, .cdd, .side, input, select, textarea';
  /* styled fully by css/finals.css or css/parts.css: leave their type alone */
  const OWNED = '.btn, .fbtn, .cdd, nav.tabs, .pseg, .pills, .in2-seg, .b2-seg, .ts13-vw, .cm-chips, .ds-va, .b2-va, .pb3-lnk, .cc-va, .tsearch, .top .search, h1, .dh h2';
  /* 22 Dec user: the reason text under a card title is Body S (12/18) */
  /* 22 Dec user: AI insight reasons follow the Figma AI insight (14/22, css/finals.css), so they're no longer forced to Body S here */
  const AIR = '.cx-aid .cx-aic > p, .cx-oi2 .cx-oi2-b, .cq4-todo .cq4-tc p';
  const DESC = '.cx-oi2-b, .mo3-q, .ng-vtx, .sa-ac-i, .or3-gw, .cx-aic p, .cq4-tc > b + p';
  const ownText = (el) => { for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) return true; return false; };
  const CARD = '.cc5, .card, .sp-card, .pd-card, .cq4-tc, .or3-g, section.ng-log, .ds-tcard';

  const words = (root) => {
    const all = root.querySelectorAll('*');
    for (const el of all) {
      if (el.dataset.fx === '1') continue;
      const isSvg = el.tagName === 'svg';
      if (!isSvg && (el.closest(SKIP) || el.closest(OWNED))) continue;
      if (isSvg && el.closest('.chart, [class*="chart"], .leaflet-container, .kx')) continue;
      const text = !isSvg && ownText(el);
      if (!text && !isSvg && !/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(el.tagName)) continue;
      el.dataset.fx = '1';
      const s = getComputedStyle(el);
      const nc = el.closest(STATEFUL) ? null : colour(s.color); if (nc) el.style.setProperty('color', nc, 'important');
      if (isSvg) continue;
      if (/^Inter\b|^"Inter"|system-ui/.test(s.fontFamily)) el.style.setProperty('font-family', 'Poppins, Inter, sans-serif', 'important');
      const fs = parseFloat(s.fontSize);
      if (el.matches(DESC) && !el.matches(AIR)) { el.style.setProperty('font-size', '12px', 'important'); el.style.setProperty('line-height', '18px', 'important'); el.style.setProperty('font-weight', '400', 'important'); }
      else if (fs && (fs % 2 || fs !== Math.round(fs))) {
        const n = even(fs); el.style.setProperty('font-size', n + 'px', 'important');
        const lh = s.textTransform === 'uppercase' && n === 12 ? 16 : LH[n] || Math.round(n * 1.4);
        if (s.lineHeight !== 'normal' || el.tagName !== 'BUTTON') el.style.setProperty('line-height', lh + 'px', 'important');
      }
      if (/^(600|700|800)$/.test(s.fontWeight) && fs <= 15 && !el.closest('h1, h2, h3, .num, .ds-num, [class*="num"]')) el.style.setProperty('font-weight', '500', 'important');
    }
  };

  const cards = (root) => root.querySelectorAll(CARD).forEach((c) => {
    if (c.closest('.kx') || c.matches('.kx')) return; /* checked on every run: a card's own spacing can arrive after the first look */
    const s = getComputedStyle(c);
    for (const side of ['top', 'right', 'bottom', 'left']) if (parseFloat(s['padding-' + side] || s.getPropertyValue('padding-' + side)) === 20) c.style.setProperty('padding-' + side, '16px', 'important');
  });

  /* Table, end to end: stretch the table box to the card's inside edges */
  /* 22 Dec user: pop-up and side sheet tables too (Figma table "In a pop-up" is end to end): they run to the edges of the pop-up's body */
  const e2e = (root) => root.querySelectorAll('.app .main table, .modal table, .drawer table').forEach((t) => {
    if (!t.tHead) return;
    let box = t.closest('.tscroll, .cq-tscroll, .ov-tw, .ds-tframe') || t;
    /* a table in its own scrolling frame (common in pop-ups, e.g. .t2-mt): the frame stretches, or it would clip the table */
    const pe = t.parentElement;
    if (box === t && pe && !pe.matches(CARD + ', .db') && /auto|hidden|scroll/.test(getComputedStyle(pe).overflowX)) box = pe;
    /* the table was stretched before a wrapper appeared: undo it, the wrapper stretches instead */
    if (box !== t && t.classList.contains('fx-e2e')) { t.classList.remove('fx-e2e', 'fx-last'); ['margin-left', 'margin-right', 'margin-bottom', 'width', 'max-width'].forEach((p) => t.style.removeProperty(p)); }
    const card = box.parentElement && (box.parentElement.closest(CARD + ', .cc5, .card') || box.parentElement.closest('.modal > .db, .drawer > .db, .modal .db, .drawer .db'));
    if (!card) return;
    if (box.classList.contains('fx-e2e')) {
      /* measured before the card's spacing arrived: if it no longer meets the card's edges, measure again */
      const c0 = card.getBoundingClientRect(), b0 = box.getBoundingClientRect(), k0 = getComputedStyle(card);
      if (!b0.width || (Math.abs(b0.left - c0.left - parseFloat(k0.borderLeftWidth)) <= 1 && Math.abs(c0.right - parseFloat(k0.borderRightWidth) - b0.right) <= 1)) return;
      box.classList.remove('fx-e2e', 'fx-last'); ['margin-left', 'margin-right', 'margin-bottom', 'width', 'max-width'].forEach((p) => box.style.removeProperty(p));
    }
    const cs = getComputedStyle(card), bs = getComputedStyle(box);
    const cr = card.getBoundingClientRect(), br = box.getBoundingClientRect(); if (!br.width || !cr.width) return;
    const ml0 = parseFloat(bs.marginLeft) || 0, mr0 = parseFloat(bs.marginRight) || 0;
    const left = br.left - ml0 - (cr.left + parseFloat(cs.borderLeftWidth));
    const right = (cr.right - parseFloat(cs.borderRightWidth)) - (br.right + mr0);
    if (left < 0 || right < 0 || left > 40 || right > 40) return;
    box.classList.add('fx-e2e');
    box.style.setProperty('margin-left', -left + 'px', 'important'); box.style.setProperty('margin-right', -right + 'px', 'important');
    box.style.setProperty('width', `calc(100% + ${left + right}px)`, 'important'); box.style.setProperty('max-width', 'none', 'important');
    /* last thing in the card: run to the bottom edge too */
    let next = box.nextElementSibling; while (next && !next.getBoundingClientRect().height) next = next.nextElementSibling;
    const bottom = (cr.bottom - parseFloat(cs.borderBottomWidth)) - br.bottom - (parseFloat(bs.marginBottom) || 0);
    if (!next && box.parentElement === card && bottom >= 0 && bottom <= 40) { box.classList.add('fx-last'); box.style.setProperty('margin-bottom', -bottom + 'px', 'important'); }
  });

  /* number columns on the right */
  const NUM = /^[+−\-]?\s?₹?\s?[\d][\d.,]*\s?(L|K|Cr|%|min|hrs?|d)?(\s?\/\s?₹?\s?[\d.,]+\s?(L|K|Cr|%)?)?(\s?(of|·)\s?₹?[\d.,]+\s?(L|K|Cr)?)?$|^[—–-]{1,2}$/;
  /* 22 Dec user: everything in a table is left aligned: headers, text, numbers, tags and buttons */
  const LEFTJ = /^(center|flex-end|end|right|safe center)$/;
  const cols = (root) => root.querySelectorAll('.app .main table th, .app .main table td').forEach((c) => {
    if (c.dataset.fxl === '1' && !c.querySelector(':scope [data-fxl-new]')) { /* already done; re-check only new content */ }
    c.dataset.fxl = '1';
    const fix = (el, d) => {
      /* 23 Dec user: an icon-only button keeps its icon in the middle (Figma Icon button) */
      if (el.matches('button, a.btn, [role="button"]') && el.querySelector('svg') && !(el.textContent || '').trim()) return;
      const st = getComputedStyle(el);
      /* 24 Dec user: a round badge (rank 1, 2, 3, step number, initials) keeps its number in the middle */
      if (el !== c && el.offsetWidth && el.offsetWidth <= 48 && Math.abs(el.offsetWidth - el.offsetHeight) <= 2 && (st.borderTopLeftRadius === '50%' || parseFloat(st.borderTopLeftRadius) >= el.offsetWidth / 2 - 1)) return;
      if (/right|center|end/.test(st.textAlign)) el.style.setProperty('text-align', 'left', 'important');
      if (/flex|grid/.test(st.display) && LEFTJ.test(st.justifyContent)) el.style.setProperty('justify-content', 'flex-start', 'important');
      if (/flex|grid/.test(st.display) && /center|end/.test(st.justifyItems)) el.style.setProperty('justify-items', 'start', 'important');
      if (d > 0 && st.marginLeft !== '0px' && el.parentElement && /flex|grid/.test(getComputedStyle(el.parentElement).display) && el === el.parentElement.firstElementChild) el.style.setProperty('margin-left', '0', 'important');
      if (d < 2) for (const k of el.children) if (!k.closest('svg, [class*="bar"], [class*="spark"], .pt-tag')) fix(k, d + 1);
    };
    fix(c, 0);
  });

  /* 24 Dec user: "SEs" inside a title or button that already spaces its parts had a double space ("SEs  on expected pace") */
  const seGap = (r) => r.querySelectorAll('.pl-w').forEach((w) => {
    if (w.dataset.sg || !w.parentElement) return; const st = getComputedStyle(w.parentElement); if (!/flex/.test(st.display) || /column/.test(st.flexDirection)) return;
    const g = parseFloat(st.columnGap) || 0; if (!g) return; w.dataset.sg = 1; const t = w.textContent;
    if (w.previousSibling) w.style.setProperty('margin-left', t[0] === '\u00a0' ? -g + 'px' : '0px', 'important');
    if (w.nextSibling && t[t.length - 1] === '\u00a0') w.style.setProperty('margin-right', -g + 'px', 'important');
  });

  let busy = false;
  /* 22 Dec user: Cohort tag (Figma Final · Tags and chips): the colour comes from the cohort's name */
  const coh = (r) => r.querySelectorAll('.tm14-coh, .tmx-coh, .tmg-coh, .t2-coh, .ds-coh').forEach((el) => { const m = (el.textContent || '').match(/\b(yellow|blue|orange|green)\b/i); if (m && el.dataset.coh !== m[1].toLowerCase()) el.dataset.coh = m[1].toLowerCase(); });
  /* 22 Dec user: one Pop-up template in Figma (Final · Pop-ups) with three types. Every pop-up is sorted into one:
     table (a table, or a wide reading pop-up) 1040 · confirm (a yes/no or one short field) 400 · form (fields to fill) 560.
     The type is kept per title so a re-render never flips it. The look of each type lives in finals.css only. */
  const PU = {};
  const pu = () => document.querySelectorAll('.modal').forEach((m) => {
    const db = m.querySelector(':scope > .db'); if (!db) return;
    const key = ((m.querySelector(':scope > .dh h2') || {}).textContent || '').trim();
    let t = m.dataset.pu && m.dataset.puk === key ? m.dataset.pu : PU[key];
    if (!t) {
      const wide = m.classList.contains('ps-m') || m.classList.contains('ps-l') || m.classList.contains('wide') || m.getBoundingClientRect().width > 700;
      const table = !!db.querySelector('table, .ds-tframe, [role="table"], .t2-mt');
      const fields = db.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), select, textarea').length;
      t = table || (wide && fields < 2) ? 'table' : (!wide && fields <= 1 && db.scrollHeight < 170 ? 'confirm' : 'form');
      if (key) PU[key] = t;
    }
    if (m.dataset.pu !== t) m.dataset.pu = t; m.dataset.puk = key;
  });
  /* 22 Dec user: toasts redesigned (Figma "Final · Toasts", Toast: Success / Error). White card, tinted status icon, one line, action link, close. */
  const TI = { ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 12.5l3.6 3.5L17 9.5"/></svg>', err: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 7.5v5M12 16.4h.01"/></svg>' };
  const toasts = () => document.querySelectorAll('.toasts > .toast').forEach((el, i) => {
    if (el.dataset.tf) return; el.dataset.tf = 1;
    const ti = el.querySelector(':scope > .ti'); if (ti) ti.innerHTML = el.classList.contains('err') ? TI.err : TI.ok;
    const msg = ti && ti.nextElementSibling; if (msg && msg.tagName === 'SPAN') msg.classList.add('tm');
    el.querySelectorAll(':scope > button').forEach((b) => b.classList.add('ta'));
    const t = (P.S.toasts || [])[i]; if (!t) return;
    el.insertAdjacentHTML('beforeend', (el.querySelector(':scope > .ta') ? '<span class="tsep"></span>' : '') + `<button class="tx" data-act="toastClose" data-tid="${t.id}" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button>`);
  });
  P.A.toastClose = (d) => { P.S.toasts = (P.S.toasts || []).filter((x) => String(x.id) !== String(d.tid)); };
  /* 22 Dec user: tag rows in table cells (My Team › Needs attention) scroll sideways instead of being cut; fade shows there is more */
  const tagScroll = () => document.querySelectorAll('td .t4-tags').forEach((el) => {
    const o = el.scrollWidth > el.clientWidth + 1; el.classList.toggle('fx-ovf', o);
    el.classList.toggle('fx-end', o && el.scrollLeft + el.clientWidth >= el.scrollWidth - 1);
    if (o && !el.dataset.fxs) { el.dataset.fxs = 1; el.addEventListener('scroll', () => el.classList.toggle('fx-end', el.scrollLeft + el.clientWidth >= el.scrollWidth - 1), { passive: true }); }
  });
  const run = () => { if (busy || !on()) return; busy = true; requestAnimationFrame(() => { try { pu(); toasts(); tagScroll(); document.querySelectorAll('.app, .modal, .drawer').forEach((r) => { words(r); cards(r); cols(r); seGap(r); coh(r); }); e2e(document); } catch (e) { /* never block a render */ } busy = false; }); };
  P.finalsFigma = run; (P.after = P.after || []).push(run);
  try { new MutationObserver((ms) => { if (ms.some((m) => m.addedNodes.length)) run(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* P.after covers renders */ }
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { document.querySelectorAll('.fx-e2e').forEach((b) => { b.classList.remove('fx-e2e', 'fx-last'); ['margin-left', 'margin-right', 'margin-bottom', 'width', 'max-width'].forEach((p) => b.style.removeProperty(p)); }); run(); }, 150); });
})();
