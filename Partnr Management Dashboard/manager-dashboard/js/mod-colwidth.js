/* Steady column widths on every table (22 Dec 2026, user: "do not change the column lengths based on search, filters or sorts. Make this platform wide").
   A table's columns are sized once, from the widest content of its full list, and then kept: searching, filtering, sorting and paging only change the rows.
     - P.table: colCand() keeps the rows with the longest content per column (from cfg.sizeRows, else cfg.rows before the table's own search). They are put in the table for the
       measurement only, in the same frame, so they are never seen. A page that filters its rows before P.table can pass sizeRows: () => all rows.
     - Hand-made tables: sized from what they show the first time.
   Widths are kept per page, record, table, column set and available width; a new window size or a collapsed sidebar measures again. Pop-ups start fresh each time they open.
   A later value that is wider than its column wraps instead of running into the next one. Tables that already have fixed columns in CSS are left alone. */
(function () {
  'use strict';
  const P = window.P; if (!P) return;
  const cand = {}; const widths = {}; const settled = {}; const last = {}; // last: the available width a table ended up with, per window size and sidebar state
  const env = () => window.innerWidth + (document.querySelector('.app.collapsed') ? 'c' : '');
  const where = () => { const R = P.R || {}; return [R.name, R.arg || '', (R.q && R.q.tab) || ''].join('/'); };
  const len = (h) => { const t = String(h == null ? '' : h); return t.replace(/<[^>]*>/g, '').replace(/&[a-z#\d]+;/gi, ' ').replace(/\s+/g, ' ').trim().length + 3 * (t.match(/class="badge/g) || []).length; };
  const latest = {}; // table id -> key of the column set it shows now

  P.colCand = (cfg, cols, rowHtml) => {
    const k = where() + '|' + cfg.id + '|' + cols.map((c) => c.k + c.l).join(','); latest[cfg.id] = k; if (cand[k]) return;
    try {
      const rows = (cfg.sizeRows ? cfg.sizeRows() : cfg.rows) || []; if (!rows.length) return;
      const top = cols.map(() => []); // the 3 longest rows of each column
      rows.forEach((r) => cols.forEach((c, i) => { const n = len(c.r ? c.r(r) : r[c.k]); const t = top[i]; if (t.length < 3) t.push([n, r]); else { let m = 0; if (t[1][0] < t[m][0]) m = 1; if (t[2][0] < t[m][0]) m = 2; if (n > t[m][0]) t[m] = [n, r]; } }));
      const html = [...new Set(top.flat().map((x) => x[1]))].map((r) => rowHtml(r)).join('');
      cand[k] = P.term ? P.term(html) : html;
    } catch (e) { /* the table is then sized from the rows it shows */ }
  };
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;

  const ARW = /[⇅↑↓▲▼]/g;
  const headRow = (t) => { const rows = t.tHead ? [...t.tHead.rows] : []; return rows.find((r) => r.cells.length && [...r.cells].every((c) => c.colSpan === 1)) || (rows.length ? null : [...t.rows].find((r) => r.cells.length && [...r.cells].every((c) => c.colSpan === 1))); };
  const keyOf = (t, hr, seen) => {
    const wrap = t.closest('.tbl-wrap[id^="tbl-"]'); const id = wrap && wrap.id.slice(4); const over = t.closest('.modal, .drawer') ? 'ov:' : '';
    let k; if (id && latest[id]) k = over + latest[id];
    else k = over + where() + '|' + t.className.replace(/\bsp-tbl\b/g, '').trim() + '|' + (t.tHead ? hr.textContent.replace(ARW, '').replace(/[\d\s]+/g, ' ').trim() : 'nohead' + hr.cells.length);
    seen[k] = (seen[k] || 0) + 1; return { k: k + '#' + seen[k], cand: id && latest[id] ? cand[latest[id]] : '' };
  };
  const free = (t) => { const g = t.querySelector(':scope > colgroup[data-cw]'); if (g) g.remove(); t.style.removeProperty('table-layout'); t.style.removeProperty('width'); t.querySelectorAll('.cw-wrap').forEach((c) => c.classList.remove('cw-wrap')); };
  const measure = (t, hr, c) => {
    const body = t.tBodies[0]; const add = []; const ars = [...hr.querySelectorAll('.ar')].map((a) => [a, a.textContent]);
    ars.forEach(([a]) => { a.textContent = '⇅'; }); // the widest arrow, so a change of sort fits too
    const box = t.parentElement.clientWidth; const fits = t.getBoundingClientRect().width <= box + 1;
    if (c && body) { const tmp = document.createElement('tbody'); tmp.innerHTML = c; [...tmp.rows].forEach((r) => { if (r.cells.length === hr.cells.length) { body.appendChild(r); add.push(r); } }); if (add.length && P.partsFigma) { try { P.partsFigma(); } catch (e) { /* tags keep their first look */ } } }
    if (fits && add.length && t.getBoundingClientRect().width > box + 1) add.forEach((r) => [...r.cells].forEach((x) => x.classList.add('cw-wrap'))); // a table that fits its card keeps fitting: the longest values wrap
    /* 24 Dec: a pop-up zooms open, and measuring during the zoom made its table 2% too narrow (a white strip on the right): take the zoom out */
    const sc = !document.body.classList.contains('role-vp') && t.offsetWidth ? t.getBoundingClientRect().width / t.offsetWidth : 1;
    const w = [...hr.cells].map((x) => x.getBoundingClientRect().width / sc); const tw = t.getBoundingClientRect().width / sc;
    add.forEach((r) => r.remove()); ars.forEach(([a, x]) => { a.textContent = x; });
    return w.every((x) => x > 0) ? { w, tw } : null;
  };
  const wrapWide = (t) => { const cs = t.querySelectorAll('tbody td:not(.cw-wrap)'); if (cs.length > 4000) return; const hit = []; cs.forEach((c) => { if (c.scrollWidth > c.clientWidth + 1) hit.push(c); }); hit.forEach((c) => { if (getComputedStyle(c).textOverflow !== 'ellipsis') c.classList.add('cw-wrap'); }); };
  const lock = (t, seen, again) => {
    const hr = headRow(t); if (!hr || t.closest('.leaflet-container')) return; const box = t.parentElement; let bw = box && box.clientWidth; if (!bw) { watch(t); return; }
    const ko = keyOf(t, hr, seen); if (again) free(t);
    const cs = getComputedStyle(t); if (cs.display !== 'table' || getComputedStyle(hr.cells[0]).display !== 'table-cell') { watch(t); return; }
    if (!again && (cs.tableLayout === 'fixed' || t.querySelector(':scope > colgroup'))) { t.dataset.cw = 'css'; return; }
    const lk = ko.k + '~' + env();
    if (!again && last[lk] && widths[ko.k + '@' + last[lk]]) bw = last[lk]; else last[lk] = bw; // some cards get their padding just after a redraw: go straight to the final width
    const k = ko.k + '@' + bw; let m = widths[k];
    if (!m || again === 'measure') {
      const some = [...(t.tBodies[0] || { rows: [] }).rows].some((r) => r.cells.length === hr.cells.length);
      if (!some && !ko.cand) return; // an empty table says nothing about its columns yet
      m = measure(t, hr, ko.cand) || m; if (!m) return; widths[k] = m;
    }
    const g = document.createElement('colgroup'); g.dataset.cw = '1'; g.innerHTML = m.w.map((x) => `<col style="width:${x.toFixed(2)}px">`).join('');
    t.insertBefore(g, t.firstChild); t.style.setProperty('table-layout', 'fixed', 'important'); t.style.setProperty('width', m.tw.toFixed(2) + 'px', 'important');
    t.dataset.cw = String(bw); wrapWide(t); watch(t);
    if (!settled[k]) { settled[k] = 1; settle(); }
  };
  /* fonts and type sizes finish a moment after the first paint: measure once more then, and only then */
  let st = 0;
  const settle = () => { clearTimeout(st); st = setTimeout(() => { const go = () => { const seen = {}; tables().forEach((t) => { if (t.dataset.cw === 'css') { const hr = headRow(t); if (hr) keyOf(t, hr, seen); return; } const hr = headRow(t); if (!hr) return; const probe = Object.assign({}, seen); const k = keyOf(t, hr, probe).k + '@' + (t.parentElement || {}).clientWidth; const first = settled[k] === 1; if (first) settled[k] = 2; lock(t, seen, first ? 'measure' : 'keep'); }); }; (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go); }, 220); };
  const tables = () => [...document.querySelectorAll('.app .main table, .modal table, .drawer table')];
  const pass = () => {
    if (!document.querySelector('.modal, .drawer')) [widths, settled, last].forEach((o) => Object.keys(o).forEach((k) => { if (k.startsWith('ov:')) delete o[k]; }));
    const seen = {}; tables().forEach((t) => { try {
      const hr = headRow(t); if (!hr) return; const g = t.querySelector(':scope > colgroup[data-cw]');
      if (t.dataset.cw === 'css' || (g && g.children.length === hr.cells.length)) { keyOf(t, hr, seen); return; }
      lock(t, seen, g ? 'keep' : '');
    } catch (e) { /* never block a render */ } });
  };
  /* window size, sidebar, a tab that was hidden */
  let rt = 0; const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { const seen = {}; tables().forEach((t) => { try { if (t.dataset.cw === 'css') { const hr = headRow(t); if (hr) keyOf(t, hr, seen); return; } const bw = (t.parentElement || {}).clientWidth; if (bw && t.dataset.cw !== String(bw)) lock(t, seen, 'keep'); else { const hr = headRow(t); if (hr) keyOf(t, hr, seen); } } catch (e) { /* same */ } }); }, 60); });
  const watch = (t) => { if (ro && t.parentElement) ro.observe(t.parentElement); };
  new MutationObserver((ms) => {
    if (!ms.some((m) => m.addedNodes.length)) return; pass();
    const re = new Set(); ms.forEach((m) => { const t = m.target.closest && m.target.closest('tbody') && m.target.closest('table[data-cw]'); if (t && t.isConnected && t.dataset.cw !== 'css') re.add(t); }); re.forEach(wrapWide);
  }).observe(document.body, { childList: true, subtree: true });
  P.colWidths = widths;
})();
