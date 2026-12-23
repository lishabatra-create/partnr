/* One type scale (4 Dec 2026, user: "why are there 30 font sizes? this is exactly why the design system was built").
   Every piece of text on a page is one of these sizes. Anything else, from older modules, is snapped to the nearest step.
   Text:    11 · 11.5 · 12 · 12.5 · 13 · 13.5 · 14 · 14.5 · 15 · 16 · 18
   Numbers: stat tile 20 · KPI 26 · hero 30 (Geist 600). Smaller figures follow the text steps.
   The scale itself is documented in design-system.md §2 (Typography) and §12.2. */
(function () {
  'use strict';
  const P = window.P; if (!P) return;
  const SCALE = [11, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 15, 16, 18, 20, 26, 30];
  const OK = new Set(SCALE);
  const SNAP = { 17: 16, 18.6: 16, 19: 18, 21: 20, 22: 20, 23: 20, 24: 26, 28: 26, 32: 30, 34: 30, 36: 30, 40: 30, 48: 30 };
  const snap = (s) => { if (OK.has(s)) return s; const r = Math.round(s * 10) / 10; if (OK.has(r)) return r; if (SNAP[Math.round(s)] != null && s >= 17) return SNAP[Math.round(s)]; if (s >= 17) return SCALE.reduce((a, b) => (Math.abs(b - s) < Math.abs(a - s) ? b : a)); if (s < 11) return 11; return SCALE.reduce((a, b) => (Math.abs(b - s) < Math.abs(a - s) ? b : a)); };
  const SKIP = new Set(['SCRIPT', 'STYLE', 'SVG', 'PATH', 'OPTION', 'OPTGROUP']);
  let busy = false, timer = 0;
  function pass() {
    if (busy) return; busy = true;
    try {
      document.querySelectorAll('.app .main, .app .modal, .modal, .drawer, .app .side, .app .top').forEach((root) => {
        const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
        while ((n = w.nextNode())) {
          if (!n.nodeValue.trim()) continue; const e = n.parentElement; if (!e || SKIP.has(e.tagName.toUpperCase()) || e.closest('svg, .leaflet-container, [data-ts="1"]')) continue;
          const fs = parseFloat(getComputedStyle(e).fontSize); if (!fs || OK.has(fs)) continue; if (document.body.classList.contains('pt-on') && fs % 2 === 0) continue; /* 22 Dec: CM uses the Figma even-size scale (css/finals.css) */ const to = snap(fs); if (to !== fs) { e.style.setProperty('font-size', to + 'px', 'important'); e.dataset.ts = '1'; }
        }
      });
    } finally { busy = false; }
  }
  const later = () => { clearTimeout(timer); timer = setTimeout(pass, 140); };
  if (P.late) P.late.push({ o: 20, f: pass }); // 23 Dec: sizes are snapped before the first paint of a redraw
  new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('hashchange', later); setTimeout(pass, 400);
  P.typeScale = SCALE;
})();
