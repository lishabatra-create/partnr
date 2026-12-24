/* 23 Dec 2026 user: "Apply the tags, chips, type styles, colours, finalised components, input fields, KPIs, pop-ups, toasts,
   infographics to all the modules, to ensure consistency."  CM view only; the VP view is untouched.
   Every module drew its own tag. This pass finds them all and marks each one with its Figma Tag colour
   (data-tg = green / yellow / red / blue / grey) and kind (data-tv = fill, or line for the outlined Small tag),
   read from the colour the module gave it, so css/components.css can draw the one Figma Tag everywhere.
   It also snaps any odd font size left in a module to the even scale (12 / 14 / 16 …, never 13 or 15). */
(function () {
  'use strict';
  const P = window.P; if (!P) return;
  const on = () => typeof document !== 'undefined' && document.body && !document.body.classList.contains('role-vp');

  /* the tags each module drew for itself (cohort tags, count badges and rank badges have their own Figma components) */
  const TAGS = ['.badge', '.pt-tag', '.t4-tag', '.na-p', '.na11-p', '.ng-st', '.ng-pri', '.b2-s', '.bx-st', '.cx-tier', '.pb2-pill', '.pb3-tag',
    '.cq3-pill', '.tmx-pri', '.t2-cst', '.t2-hpt', '.tag', '.st-tag', '.ds-tag', '.vc-tag', '.in2-tag', '.or-tag', '.cx-tag', '.cp-tag', '.tm-tag', '.na-tag'].join(',');
  const SKIP = '.side, .tabs, [role="tablist"], .pseg, .cdd, .fbtn, svg, [class*="coh"], .cnt, .tc, .ds-count, .cm-hc, [class*="rank"]';
  const NOT_TAG = 'button, a.btn, [role="button"], .fbtn, .cdd'; // a tag inside a clickable card is still a tag; a button is not

  const rgb = (s) => { const m = String(s).match(/[\d.]+/g); return m ? m.slice(0, 4).map(Number) : [0, 0, 0, 0]; };
  const hue = (c) => { const [r, g, b] = c; const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx - mn < 28) return 'grey';
    if (r >= g && r >= b) return g > b + 30 && g > r * 0.55 ? 'yellow' : 'red';
    if (g >= r && g >= b) return r > b + 40 ? 'yellow' : 'green';
    return 'blue'; };

  const tags = (root) => root.querySelectorAll(TAGS).forEach((t) => {
    if (t.dataset.tg || t.closest(SKIP) || t.matches(NOT_TAG)) return;
    const r = t.getBoundingClientRect(); if (!r.width || r.height > 44 || r.width > 280 || !(t.textContent || '').trim()) return;
    if (t.querySelector(TAGS)) return; // a wrapper of tags, not a tag
    const cs = getComputedStyle(t); const bg = rgb(cs.backgroundColor); const bw = parseFloat(cs.borderTopWidth) || 0;
    const filled = bg[3] !== 0 && !(bg[0] > 250 && bg[1] > 250 && bg[2] > 250);
    if (!filled && !bw) return; // plain text, not a tag
    t.dataset.tg = hue(rgb(cs.color)); t.dataset.tv = filled ? 'fill' : 'line';
  });

  /* even font sizes only: 13 → 14, 12.5 / 11 / 10.5 → 12, 15 → 16 … (12 is the smallest) */
  const even = (root) => root.querySelectorAll('*').forEach((e) => {
    if (e.dataset.fz || e.closest('svg') || e.matches('.sr, kbd, script, style')) return;
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())) return;
    const s = parseFloat(getComputedStyle(e).fontSize); if (!s || s % 2 === 0) return;
    e.dataset.fz = '1'; e.style.setProperty('font-size', Math.max(12, Math.round(s / 2) * 2) + 'px', 'important');
  });

  /* 23 Dec user: "the gradient should be exactly the same as figma". Each module wrote its own copy of the gradients;
     this swaps every one for the Figma paint style (Gradient/AI card, Needs attention, Bar blue / green / yellow / red).
     Buttons are left to css/components.css so their hover still works. */
  const FG = {
    ai: 'linear-gradient(107.85deg, rgba(191, 211, 254, 0.8) 10.94%, rgba(222, 230, 255, 0.8) 42.49%, rgba(249, 232, 174, 0.8) 89.06%)',
    att: 'radial-gradient(120% 90% at 0% 0%, rgba(248, 205, 200, 0.5) 0%, rgba(249, 213, 208, 0.4) 17%, rgba(251, 225, 222, 0.3) 35%, rgba(251, 225, 222, 0) 65%), radial-gradient(120% 90% at 100% 100%, rgba(248, 205, 200, 0.5) 0%, rgba(249, 213, 208, 0.4) 17%, rgba(251, 225, 222, 0.4) 35%, rgba(251, 225, 222, 0) 65%)',
    blue: 'linear-gradient(90deg, rgb(159, 184, 238), rgb(36, 80, 163))',
    green: 'linear-gradient(90deg, rgb(163, 223, 192), rgb(61, 175, 120))',
    yellow: 'linear-gradient(90deg, rgb(253, 217, 138), rgb(224, 165, 38))',
    red: 'linear-gradient(90deg, rgb(245, 171, 164), rgb(229, 85, 74))' };
  const ONE = /(?:linear|radial)-gradient\((?:[^()]|\([^()]*\))*\)/g; // one gradient layer
  const swap = (layer) => {
    if (/rgba?\(191, 211, 254/.test(layer) && /249, 232, 174/.test(layer)) return FG.ai;
    if (/^linear-gradient\(90deg, rgb\((157, 183, 236|159, 184, 238)\)/.test(layer)) return FG.blue;
    if (/^linear-gradient\(90deg, rgb\(163, 22[03], 192\)/.test(layer)) return FG.green;
    if (/^linear-gradient\(90deg, rgb\((253, 217, 138|249, 207, 166)\)/.test(layer)) return FG.yellow;
    if (/^linear-gradient\(90deg, rgb\((245, 171, 164|244, 182, 175)\)/.test(layer)) return FG.red;
    return null; };
  const grad = (root) => root.querySelectorAll('*').forEach((e) => {
    if (e.dataset.fg || e.closest('svg') || e.matches('.btn, .pd-btn, button.linkbtn.cx-oi2-a')) return;
    const bi = getComputedStyle(e).backgroundImage; if (!bi || bi.indexOf('gradient') < 0) return;
    if (/rgba?\(248, 205, 200/.test(bi)) { // Needs attention card: two soft red glows on #faf1f1
      e.dataset.fg = '1'; e.style.setProperty('background', FG.att + ', #faf1f1', 'important'); return; }
    let hit = false; const out = bi.replace(ONE, (l) => { const n = swap(l); if (n && n !== l) { hit = true; return n; } return l; });
    if (hit) { e.dataset.fg = '1'; e.style.setProperty('background-image', out, 'important'); }
  });

  /* 23 Dec user: "Need breadcrumbs components as well". Figma Breadcrumb (Final · Components): earlier pages are links,
     Body S 12/18 #4b5563 (underlined on hover), a "/" between steps in #6b7280, gap 8, the current page last in Body S strong #2450a3. */
  const crumbs = () => document.querySelectorAll('.app .crumbs').forEach((k) => {
    const set = (e, css) => Object.entries(css).forEach(([a, v]) => e.style.setProperty(a, v, 'important'));
    /* 24 Dec user: "Remove this Amit Joshi · CM from everywhere". A kicker with no earlier page (plain "name · role" text) is not a breadcrumb: hide it */
    if (!k.querySelector('a')) return set(k, { display: 'none' });
    set(k, { display: 'flex', 'align-items': 'center', gap: '8px', 'flex-wrap': 'wrap', font: '400 12px/18px Poppins, sans-serif', 'letter-spacing': '0' });
    const kids = [...k.children]; const last = kids.filter((e) => !e.classList.contains('sep')).pop();
    kids.forEach((e) => {
      if (e.classList.contains('sep')) return set(e, { color: '#6b7280', font: '400 12px/18px Poppins, sans-serif', margin: '0' });
      if (e === last && kids.length > 1) return set(e, { color: '#2450a3', font: '500 12px/18px Poppins, sans-serif', 'text-decoration': 'none' });
      set(e, { color: '#4b5563', font: '400 12px/18px Poppins, sans-serif' }); e.classList.add('ds-bc-link');
    });
  });

  let busy = false;
  const run = () => { if (busy || !on()) return; busy = true;
    requestAnimationFrame(() => { try { document.querySelectorAll('.app .main, .modal, .drawer, .toast-wrap').forEach((r) => { tags(r); even(r); grad(r); }); crumbs(); } catch (e) { /* never break a page */ } busy = false; }); };
  (P.after = P.after || []).push(run);
  try { new MutationObserver((ms) => { if (ms.some((m) => m.addedNodes.length)) run(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* P.after covers renders */ }
  P.componentsPass = run;
})();
