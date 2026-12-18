/* ✦ AI on every KPI card (17 Nov user: "do this everywhere, only for KPIs").
   Same interaction as the Command Centre: ✦ on a card → the card lifts, the page blurs, and a one-paragraph AI insight
   (what is happening + why, with evidence) opens under it, with an optional "See full breakdown" link.
   Usage: P.kpiCard({ ..., ai: 'html', aiMore: '#/route' }) or P.kai(key, html, more) for custom cards. */
(function () {
  'use strict';
  const P = window.P, esc = P.esc;
  P.KAI = P.KAI || {};
  let n = 0;
  P.kaiKey = (html, more) => { const k = 'kai' + (++n % 5000); P.KAI[k] = { html, more }; return k; };
  P.kai = (html, more) => { const k = P.kaiKey(html, more); return `<span role="button" tabindex="0" class="c5-askb kai-b" data-act="kaiOpen" data-k="${k}" title="AI: why?" aria-label="Ask AI about this card">${P.ic('sparkle').replace('<svg ', '<svg style="width:14px;height:14px" ')}</span>`; };
  const close = () => { if (typeof document === 'undefined') return; const o = document.getElementById('kai-layer'); if (o) o.remove(); document.body.classList.remove('c5-spot-open'); };
  P.A.kaiClose = () => { close(); return false; };
  P.A.kaiNoop = () => false;
  P.A.kaiGo = (d) => { close(); if (d.href) P.go(d.href); return false; };
  P.A.kaiOpen = (d, el) => {
    const a = P.KAI[d.k]; if (!a || typeof document === 'undefined' || !el || !el.closest) return false;
    const card = el.closest('.c5-kpi, .vc-k, .cc5'); if (!card) return false; close();
    const r = card.getBoundingClientRect(); const vw = window.innerWidth || 1440, vh = window.innerHeight || 900, gap = 12;
    const W = Math.min(440, Math.max(340, r.width)); const estH = 170; const below = r.bottom + gap + estH < vh - 8;
    const left = Math.max(12, Math.min(vw - W - 12, r.left + r.width / 2 - W / 2)); const top = below ? r.bottom + gap : Math.max(12, r.top - gap - estH);
    const lay = document.createElement('div'); lay.id = 'kai-layer'; lay.className = 'c5-spot anim'; lay.setAttribute('data-act', 'kaiClose'); lay.setAttribute('role', 'dialog'); lay.setAttribute('aria-modal', 'true');
    lay.innerHTML = `<div class="c5-spot-card" style="left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px" aria-hidden="true"><div class="${(card.closest('.app') || {}).className || 'app'}" style="display:block;padding:0;margin:0;min-height:0;height:100%;width:100%;background:none;grid-template-columns:none"><div class="main" style="padding:0;margin:0;height:100%"><div class="${esc(((card.parentElement && card.parentElement.closest('.c5, .ov, [class*="r-"]')) || {}).className || '')}" style="display:block;padding:0;margin:0;height:100%;min-height:0;gap:0;background:none;box-shadow:none;border:0">${card.outerHTML}</div></div></div></div>
      <div class="c5-spot-pop kai-pop ${below ? '' : 'up'}" data-act="kaiNoop" style="left:${left}px;top:${top}px;width:${W}px">
        <div class="kai-h">${P.ic('sparkle').replace('<svg ', '<svg style="width:14px;height:14px" ')}</div>
        <p class="kai-p">${a.html}</p>
        ${a.more ? `<div class="kai-ft"><button type="button" class="kai-more" data-act="kaiGo" data-href="${esc(a.more)}">See full breakdown ${P.ic('right').replace('<svg ', '<svg style="width:13px;height:13px" ')}</button></div>` : ''}
      </div>`;
    document.body.appendChild(lay); document.body.classList.add('c5-spot-open');
    return false;
  };
  if (typeof document !== 'undefined') document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  // route change closes any open insight
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('hashchange', close);
})();
