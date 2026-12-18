/* VP Sales · India performance map zoom (4 Dec 2026, user: "the map should work, zoom in on a particular state").
   Wheel or the + / − buttons zoom, drag pans, click a state to zoom to it and read its cluster; Reset returns to India. Loaded after mod-vp13.js. */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined') return;
  const esc = P.esc; const S = (P.S.vp15 = P.S.vp14 || {}); const FULL = [0, 0, 280, 316]; const AR = 280 / 316;
  const CLST = { NC1: ['Delhi', 'Haryana', 'Chandigarh', 'Punjab', 'Himachal Pradesh', 'Jammu and Kashmir', 'Ladakh', 'Rajasthan'] };
  const svgOf = () => document.querySelector('.app svg.vp-map');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const setVB = (vb) => { const w = clamp(vb[2], 12, 280); const h = w / AR; const x = clamp(vb[0], -20, 300 - w); const y = clamp(vb[1], -20, 336 - h); S.vb = [x, y, w, h]; const s = svgOf(); if (s) s.setAttribute('viewBox', S.vb.join(' ')); };
  const info = () => { const box = document.querySelector('.app .vp-mapinfo'); if (!box) return; const rows = P.vpMapRows || {};
    if (!S.st) { box.hidden = true; box.innerHTML = ''; return; } const p = svgOf() && [...svgOf().querySelectorAll('path[data-st]')].find((x) => x.getAttribute('data-st') === S.st); const cl = p && p.parentNode.getAttribute('data-cl'); const r = rows[cl];
    box.hidden = false; box.innerHTML = `<b>${esc(S.st)}</b><span>${r ? `${esc(r.name)} · ${esc(r.cm || '')}` : 'Not in a cluster'}</span>${r ? `<span>Pace ${Math.round(r.pace * 100)}% · GMV ${P.inr(r.pg)}</span><a class="btn sm" href="#/vpanalytics?tab=territory&cl=${r.id}">Open ${esc(r.name)}</a>` : ''}`; };
  const mark = () => { const s = svgOf(); if (!s) return; s.querySelectorAll('path.sel').forEach((x) => x.classList.remove('sel')); if (S.st) { const p = [...s.querySelectorAll('path[data-st]')].find((x) => x.getAttribute('data-st') === S.st); if (p) { p.classList.add('sel'); p.parentNode.appendChild(p); } } };
  const apply = () => { const s = svgOf(); if (!s) return; s.setAttribute('viewBox', (S.vb || FULL).join(' ')); mark(); info(); const pc = s.closest('.vp-pcm'); if (pc) { const id = pc.getAttribute('data-sel'); s.querySelectorAll('g[data-cl]').forEach((g) => { g.classList.toggle('pcsel', !!id && g.getAttribute('data-cl') === id); g.classList.toggle('pcdim', !!id && g.getAttribute('data-cl') !== id); }); } };
  P.after = P.after || []; P.after.push(apply);
  const zoomTo = (path) => { const b = path.getBBox(); let w = Math.max(b.width * 1.6, 40); let h = w / AR; if (h < b.height * 1.6) { h = b.height * 1.6; w = h * AR; } setVB([b.x + b.width / 2 - w / 2, b.y + b.height / 2 - h / 2, w, h]); };
  const zoomBy = (f, cx, cy) => { const v = S.vb || FULL; const w = v[2] / f; const h = w / AR; const px = cx == null ? v[0] + v[2] / 2 : cx; const py = cy == null ? v[1] + v[3] / 2 : cy; setVB([px - (px - v[0]) / f, py - (py - v[1]) / f, w, h]); };
  P.A.vpMapZ = (d) => { if (d.v === 'reset') { S.vb = null; S.st = null; } else zoomBy(d.v === 'in' ? 1.6 : 1 / 1.6); };
  let drag = null; let moved = false;
  document.addEventListener('wheel', (e) => { const s = e.target.closest && e.target.closest('svg.vp-map'); if (!s) return; e.preventDefault(); const r = s.getBoundingClientRect(); const v = S.vb || FULL; zoomBy(e.deltaY < 0 ? 1.25 : 0.8, v[0] + (e.clientX - r.left) / r.width * v[2], v[1] + (e.clientY - r.top) / r.height * v[3]); }, { passive: false });
  document.addEventListener('pointerdown', (e) => { const s = e.target.closest && e.target.closest('svg.vp-map'); if (!s) return; drag = { x: e.clientX, y: e.clientY, vb: (S.vb || FULL).slice(), w: s.getBoundingClientRect().width }; moved = false; });
  document.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x; const dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) moved = true; if (!moved) return; const k = drag.vb[2] / drag.w; setVB([drag.vb[0] - dx * k, drag.vb[1] - dy * k, drag.vb[2], drag.vb[3]]); });
  document.addEventListener('pointerup', () => { drag = null; });
  document.addEventListener('click', (e) => { const p = e.target.closest && e.target.closest('svg.vp-map path[data-st]'); if (!p || moved) { moved = false; return; } if (p.closest('.vp-pcm') && P.vpPcPick) { const cl = p.parentNode.getAttribute('data-cl'); if (cl && cl !== '_') { S.st = null; P.vpPcPick(cl); } return; } /* 9 Dec: Performance by cluster map opens the cluster card */ S.st = p.getAttribute('data-st'); zoomTo(p); mark(); info(); }, true);
})();
