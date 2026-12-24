/* Partnr Sales — Manager Dashboard · core framework
   String-template rendering + delegated events + in-memory state.
   Modules register with P.route(), P.A (click actions), P.I (input), P.C (change), P.drawers, P.modals. */
(function () {
  'use strict';
  const D = window.PD;
  const P = (window.P = { D });
  P.A = {}; P.I = {}; P.C = {}; P.drawers = {}; P.modals = {}; P.routes = {}; P.after = []; P.late = []; // 23 Dec: passes that used to run a moment after a redraw; run in the same frame so the page never jumps (see P.render)
  // 25 Nov user ("spr" showed as a category name): engine-part SKUs use category 'spr', which the category list did not name
  P.catFix = () => { try { if (D && D.categories && !D.categories.some((c) => c.id === 'spr') && (D.skus || []).some((x) => x.cat === 'spr')) D.categories.push({ id: 'spr', name: 'Engine parts', sub: [...new Set(D.skus.filter((x) => x.cat === 'spr').map((x) => x.sub))] }); } catch (e) { /* data not ready */ } };
  // module-scoped CSS: P.css(`...`) — injected once into <head> (no-op headless)
  P.css = (txt) => { try { if (typeof document !== 'undefined' && document.head) document.head.insertAdjacentHTML('beforeend', '<style>' + txt + '</style>'); } catch (e) { /* headless */ } };

  /* ================= State ================= */
  const DEF_F = () => ({ period: 'mtd', cmp: 'prev', from: '2026-11-01', to: '2026-11-10', cmpDate: '2026-10-13', cluster: [], city: [], store: [], dstype: [], maturity: [], cohort: [], att: [], band: [], gate: [], life: [], cat: [], brand: [], campaign: [], asev: [], astatus: [], atype: [] });
  let saved = null;
  try { saved = JSON.parse(sessionStorage.getItem('pmd.f') || 'null'); } catch (e) { /* storage blocked */ }
  P.S = {
    f: Object.assign(DEF_F(), saved || {}),
    ui: { collapsed: false, mnav: false },
    t: {}, pop: null, drawer: null, modal: null, toasts: [], search: { q: '', open: false, k: 0 }, trail: [],
    views: [
      { id: 'v1', name: 'My Red & Yellow SEs', href: '#/team?view=all&band=red,yellow', sys: true },
      { id: 'v2', name: 'Stores behind target', href: '#/analytics?view=store&behind=1', sys: true },
      { id: 'v3', name: 'Not checked in today', href: '#/team?view=attendance&att=nci,absent', sys: true }, // 22 Dec user: Coaching required removed
      { id: 'v5', name: 'High-value win-backs', href: '#/mechanics?tab=opportunities&opp=reactivation', sys: true },
    ],
    lastFilters: null,
  };
  try { const v = JSON.parse(localStorage.getItem('pmd.views') || 'null'); if (v) P.S.views = P.S.views.concat(v); } catch (e) { /* ignore */ }
  P.persist = () => { try { sessionStorage.setItem('pmd.f', JSON.stringify(P.S.f)); sessionStorage.setItem('pmd.pf', JSON.stringify({ pf: P.S.pf, page: P.S.fPage })); localStorage.setItem('pmd.views', JSON.stringify(P.S.views.filter((v) => !v.sys))); } catch (e) { /* ignore */ } };

  /* ================= Utils ================= */
  // 23 Nov user: one chart palette for every page. P.stFill / P.stDot turn any status colour into the shared status style.
  P.CHART = {
    primary: '#163a7f', secondary: '#9db7ec', track: '#eef1f6', shortfall: '#d9dfe8', target: '#14224a', targetLine: '#8a96b3', other: '#c4ccd9',
    grad: 'linear-gradient(90deg, #9db7ec 0%, #7d9de0 45%, #5b80d0 80%, #3d63b8 100%)',
    cat: ['#2f6ed8', '#e69f00', '#12a08a', '#cc79a7', '#56b4e9', '#d55e00'],
    good: '#17895c', warn: '#e8833a', bad: '#d2564b',
    st: { good: { grad: 'linear-gradient(180deg, #a3dcc0 0%, #5cb88e 100%)', dot: '#5cb88e' }, warn: { grad: 'linear-gradient(180deg, #f9cfa6 0%, #efa266 100%)', dot: '#efa266' }, bad: { grad: 'linear-gradient(180deg, #f4b6af 0%, #e3827a 100%)', dot: '#e3827a' } }, // 23 Nov user: lighter
  };
  const ST_OF = {}; [['good', ['#16a34a', '#17895c', '#5cb88e', '#0b7a47', '#1f9d55', '#3a9b5c', '#47c08b', '#6fbf8e']], ['warn', ['#e2a400', '#e8a33a', '#e8bd52', '#b45309', '#a35a00', '#f59e0b', '#f6b27a', '#efa266']], ['bad', ['#dc2626', '#c8423b', '#e07a72', '#e0573f', '#d4483e', '#d6453d', '#c0322a', '#d2564b', '#ea8b81', '#e3827a']]].forEach(([k, cs]) => cs.forEach((c) => { ST_OF[c] = k; }));
  P.stKind = (c) => ST_OF[String(c || '').trim().toLowerCase()] || null;
  P.stFill = (c) => { const k = P.stKind(c); return k ? P.CHART.st[k].grad : c; };
  P.stDot = (c) => { const k = P.stKind(c); return k ? P.CHART.st[k].dot : c; };
  const BLUE_STD = { '#4f86ef': '#3d63b8', '#3b6fd6': '#3d63b8', '#3b6fe0': '#3d63b8', '#2450a3': '#3d63b8', '#9db7ec': '#3d63b8', '#8fb0e8': '#9db7ec', '#9db7ec': '#9db7ec', '#9db7ec': '#9db7ec', '#c9d6f2': '#9db7ec', '#cfd5e1': '#c4ccd9', '#c3cad8': '#c4ccd9', '#d4dbe7': '#c4ccd9', '#d5dae4': '#c4ccd9', '#b8bfcc': '#c4ccd9' };
  const lift = (h, t) => { const n = parseInt(h.slice(1), 16); return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map((x) => Math.round(x + (255 - x) * t).toString(16).padStart(2, '0')).join(''); };
  P.fill = (c) => { const h = String(c || '').trim().toLowerCase(); if (!/^#[0-9a-f]{6}$/.test(h)) return c; if (P.stKind(h)) return P.stDot(h); return BLUE_STD[h] || h; }; // 23 Nov user: solid colours for every chart; gradients only on progress bars
  P.grad = (c) => { const h = String(c || '').trim().toLowerCase(); if (!/^#[0-9a-f]{6}$/.test(h)) return c; if (P.stKind(h)) return P.stFill(h); const b = BLUE_STD[h] || h; return 'linear-gradient(180deg, ' + lift(b, 0.55) + ' 0%, ' + lift(b, 0.22) + ' 100%)'; };
  P.dot = (c) => { const h = String(c || '').trim().toLowerCase(); return P.stKind(h) ? P.stDot(h) : BLUE_STD[h] || c; };
  const esc = (P.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  P.attr = (o) => Object.entries(o || {}).filter(([, v]) => v != null && v !== false).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('');
  P.inr = (n, o = {}) => {
    if (n == null || isNaN(n)) return '—';
    const neg = n < 0; let a = Math.abs(n), s;
    if (o.full || a < 1e5) s = '₹' + Math.round(a).toLocaleString('en-IN');
    else if (a >= 1e7) s = '₹' + (a / 1e7).toFixed(a >= 1e8 ? 1 : 2) + ' Cr';
    else s = '₹' + (a / 1e5).toFixed(a >= 1e6 ? 1 : 2) + ' L';
    if (!o.full && a >= 1e3 && a < 1e5 && o.k) s = '₹' + (a / 1e3).toFixed(1) + 'k';
    return (neg ? '−' : '') + s;
  };
  P.num = (n, d = 0) => (n == null || isNaN(n) ? '—' : Number(n).toLocaleString('en-IN', { maximumFractionDigits: d, minimumFractionDigits: d }));
  P.pct = (x, d = 0) => (x == null || !isFinite(x) ? '—' : (x * 100).toFixed(d) + '%');
  P.ago = (min) => (min == null ? '—' : min < 1 ? 'just now' : min < 60 ? Math.round(min) + ' min ago' : min < 1440 ? Math.floor(min / 60) + ' h ago' : (Math.floor(min / 1440) === 1 ? '1 day ago' : Math.floor(min / 1440) + ' days ago'));
  P.age = (min) => (min < 60 ? Math.round(min) + 'm' : min < 1440 ? Math.floor(min / 60) + 'h' : Math.floor(min / 1440) + 'd');
  P.daysAgo = (d) => (d == null ? 'Never' : d === 0 ? 'Today' : d === 1 ? '1 day ago' : d + ' days ago'); // 30 Nov user rule: "N days ago" only
  P.uniq = (a) => [...new Set(a)];
  P.by = (k, dir = 1) => (a, b) => (typeof k === 'function' ? (k(a) > k(b) ? 1 : k(a) < k(b) ? -1 : 0) : (a[k] > b[k] ? 1 : a[k] < b[k] ? -1 : 0)) * dir;
  P.sum = (arr, f) => arr.reduce((a, x) => a + (typeof f === 'function' ? f(x) : x[f]) || 0, 0);
  P.groupBy = (arr, f) => arr.reduce((m, x) => { const k = f(x); (m[k] = m[k] || []).push(x); return m; }, {});
  P.initials = (n) => String(n || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  P.qs = (o) => { const s = Object.entries(o).filter(([, v]) => v != null && v !== '' && !(Array.isArray(v) && !v.length)).map(([k, v]) => k + '=' + encodeURIComponent(Array.isArray(v) ? v.join(',') : v)).join('&'); return s ? '?' + s : ''; };
  P.list = (v) => (v ? String(v).split(',').filter(Boolean) : []);

  /* ================= Icons ================= */
  const IC = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
    usercheck: '<circle cx="9" cy="8" r="4"/><path d="M2 21v-1a6 6 0 0 1 6-6h2"/><path d="m16 17 2 2 4-4"/>',
    contact: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="11" r="2.5"/><path d="M5 17a4 4 0 0 1 8 0M15 9h3M15 13h3"/>',
    route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    wallet: '<path d="M20 12V8H6a2 2 0 0 1 0-4h12v4"/><path d="M4 6v12a2 2 0 0 0 2 2h14v-4"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/>',
    receipt: '<path d="M4 2v20l3-2 3 2 2-2 2 2 3-2 3 2V2l-3 2-3-2-2 2-2-2-3 2z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    down: '<path d="m6 9 6 6 6-6"/>', right: '<path d="m9 6 6 6-6 6"/>', left: '<path d="m15 6-6 6 6 6"/>', up: '<path d="m6 15 6-6 6 6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>', check: '<path d="M20 6 9 17l-5-5"/>', plus: '<path d="M12 5v14M5 12h14"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>', calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>', partnr: '<path d="M12 2.2 20.6 7.1v9.8L12 21.8 3.4 16.9V7.1z"/><rect x="7.4" y="7.4" width="9.2" height="9.2" rx="2.2"/><path d="m10.2 13.8 3.6-3.6"/><circle cx="9.6" cy="14.4" r="1.3"/><circle cx="14.4" cy="9.6" r="1.3"/>', star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>', msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    play: '<path d="m6 4 14 8-14 8z"/>', pause: '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>', download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>', columns: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>', save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    out: '<path d="M7 17 17 7M7 7h10v10"/>', userplus: '<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><path d="M20 8v6M23 11h-6"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>', more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>', shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    pin: '<path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>', store: '<path d="M3 9 4.5 4h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/>',
    trendup: '<path d="m23 6-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/>', trenddn: '<path d="m23 18-9.5-9.5-5 5L1 6"/><path d="M17 18h6v-6"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
    undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>', bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>', sidebar: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>', mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>', copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    rupee: '<path d="M6 3h12M6 8h12M6 13l8.5 8M6 13h3a5 5 0 0 0 0-10"/>', cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>', link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    swap: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>', lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  };
  P.ic = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || IC.info}</svg>`;

  /* ================= Period & comparison ================= */
  P.PERIODS = { today: 'Today', yday: 'Yesterday', l7: 'Last 7 days', week: 'This week', mtd: 'Month to date', lm: 'Last month (Oct)', custom: 'Custom range' };
  // "Last 7 days" (sample data): each SE's month-to-date daily average × 7; the comparison is the 7 days before that.
  (() => { const days = Math.max(1, D.elapsedDays || 1); const isT = (k) => /^(tgt|ptgt|target)/.test(k);
    D.ses.forEach((s) => { if (!s.p || !s.p.mtd || s.p.l7) return; const a = {}, b = {}; Object.entries(s.p.mtd).forEach(([k, v]) => { if (typeof v !== 'number') { a[k] = v; b[k] = v; return; } a[k] = v / days * 7; b[k] = isT(k) ? a[k] : a[k] * (0.93 + (D.hash ? D.hash(s.id + k) % 8 : 3) / 100); }); s.p.l7 = a; s.p.l7prev = b; });
    if (D.periodDays) { D.periodDays.l7 = 7; D.periodDays.l7prev = 7; } })();
  // Shared KPI card (Command Centre "Sales performance" style): UPPERCASE label + icon chip, big number + tinted chip,
  // muted comparison line, one bar, one footer line. o = { l, icon, href, v, chip, vs, bar, foot:[left,right], t, on, tone }
  P.kchip = (cur, prev, o = {}) => { const c = P.chg(cur, prev); if (c == null || !isFinite(c)) return ''; const up = o.inv ? c < 0 : c > 0; const flat = Math.abs(c) < 0.005; return `<span class="c5-chip ${flat ? '' : up ? 'up' : 'dn'}" title="${esc(o.t || P.per().cmpL)}">${flat ? '' : c > 0 ? '▲ ' : '▼ '}${o.pp ? (Math.abs(cur - prev) * 100).toFixed(1) + ' pp' : (Math.abs(c) * 100).toFixed(1) + '%'}</span>`; };
  P.ktag = (t, tone) => `<span class="c5-chip ${tone || ''}">${t}</span>`;
  P.kbar = (v, exp, segs) => { const W = (x) => Math.max(0, Math.min(100, x * 100)).toFixed(1) + '%'; if (segs) { const t = segs.reduce((a, x) => a + x.v, 0) || 1; return `<div class="cc-sb">${segs.filter((x) => x.v > 0).map((x) => `<i class="${x.h ? 'cc-hatch' : ''}" style="flex:${x.v / t};${x.h ? '' : 'background:' + x.c}" title="${esc(x.l)}: ${P.num(x.v)}"></i>`).join('')}</div>`; } return `<div class="cc-tb"><i style="width:${W(v)}"></i>${exp != null ? `<b style="left:${W(exp)}" title="Expected by now"></b>` : ''}</div>`; };
  P.kpiCard = (o) => `${o.ai && P.kaiKey ? `<div role="button" tabindex="0" class="cc5 c5-kpi s3 kpi-ai ${o.on ? 'on' : ''} ${o.tone || ''}" data-act="kaiOpen" data-k="${P.kaiKey(o.ai, o.aiMore === false ? '' : (o.aiMore || o.href))}" ${o.t ? `title="${esc(o.t)}"` : ''}>` : (o.href ? `<a class="cc5 c5-kpi s3 ${o.on ? 'on' : ''} ${o.tone || ''}" href="${o.href}" ${o.t ? `title="${esc(o.t)}"` : ''}>` : `<div class="cc5 c5-kpi s3 c5-kpi-static ${o.tone || ''}" ${o.t ? `title="${esc(o.t)}"` : ''}>`)}<div class="c5-kh"><span>${o.l}</span><span class="c5-ic">${P.ic(o.icon || 'activity')}</span></div><div class="c5-hero"><b class="num">${o.v}</b>${o.chip || ''}</div>${o.vs ? `<div class="c5-vs">${o.vs}</div>` : ''}${o.bar || ''}${o.cmp ? P.kFoot(o.cmp) : `<div class="c5-pace">${(o.foot || []).map((x) => `<span>${x}</span>`).join('')}</div>`}${o.ai && P.kaiKey ? '</div>' : o.href ? '</a>' : '</div>'}`;
  /* 8 Dec user (reference screenshot): the KPI foot is the change against the last period, "▲ +3.1%" in colour then "vs last week" in grey regular.
     cmp = { c: relative change, d: absolute change (counts shown as ▲ 4), l: label, inv: true when down is good }. Status lines move into the card's tooltip. */
  { const kc0 = P.kpiCard; P.kpiCard = (o) => { if (o.cmp && o.foot && o.foot.length) { const ft = o.foot.map((x) => String(x || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/ ([,.])/g, '$1').trim()).filter(Boolean).join('. '); if (ft) o = Object.assign({}, o, { t: [o.t, ft].filter(Boolean).join('. ') }); } return kc0(o); }; }
  // Last period's value where the data has none: a fixed, seeded step around today's value (sample data only; same key, same answer on every page)
  P.kPrev = (key, cur, o) => { o = o || {}; const sp = o.sp == null ? 0.08 : o.sp; const pn = { mtd: 'month', MTD: 'month' }[o.per] || o.per || ''; const h = (D.hash(String(key) + '|' + pn) % 1000) / 1000; const dl = (h * 2 - 1) * sp; if (o.int) return Math.max(0, Math.round(cur - cur * dl)); return cur / (1 + dl); };
  P.CMPL = { today: 'vs yesterday', yday: 'vs day before', yesterday: 'vs day before', l7: 'vs prior week', week: 'vs last week', mtd: 'vs last month', month: 'vs last month', lm: 'vs month before', custom: 'vs previous period' };
  P.kCmp = (cur, prev, per, o) => { o = o || {}; const c = prev ? (cur - prev) / prev : null; return { c, d: o.abs ? cur - prev : null, l: P.CMPL[per] || P.CMPL[(P.per && P.per().key) || 'mtd'] || 'vs last period', inv: !!o.inv, pt: !!o.pt, dec: o.dec }; };
  P.kFoot = (m) => { const v = m.d != null ? m.d : m.c; if (v == null || !isFinite(v)) return `<div class="c5-pace c5-cmp"><span class="c5-cl">No comparison yet</span></div>`;
    const flat = m.d != null ? Math.abs(v) < (m.pt ? 0.0005 : m.dec ? 0.05 : 0.5) : Math.abs(v) < 0.0005; const up = v > 0; const tone = flat ? 'fl' : (m.inv ? !up : up) ? 'up' : 'dn';
    const txt = m.d != null ? `${flat ? '' : up ? '+' : '−'}${m.pt ? (Math.abs(v) * 100).toFixed(1) + ' pts' : m.dec ? Math.abs(v).toFixed(1) : Math.round(Math.abs(v)).toLocaleString('en-IN')}` : `${flat ? '' : up ? '+' : '−'}${(Math.abs(v) * 100).toFixed(1)}%`;
    return `<div class="c5-pace c5-cmp"><span class="c5-cd ${tone}">${flat ? '' : `<i aria-hidden="true">${up ? '▲' : '▼'}</i>`}${flat ? 'No change' : `<b class="num">${txt}</b>`}</span><span class="c5-cl">${m.l}</span></div>`; }; // 17 Nov user: with AI, clicking the card opens the insight; its "See full breakdown" goes to the old link
  // Segmented period control (Today · Yesterday · Last 7 days · Week · MTD); writes the same global period filter
  P.periodSeg = () => `<div class="pseg" role="tablist" aria-label="Time period">${[['today', 'Today'], ['yday', 'Yesterday'], ['l7', 'Last 7 days'], ['week', 'Week'], ['mtd', 'MTD']].map(([k, l]) => `<button type="button" role="tab" aria-selected="${P.S.f.period === k}" class="${P.S.f.period === k ? 'on' : ''}" data-act="fset" data-k="period" data-v="${k}">${l}</button>`).join('')}</div>`;
  /* Compare-with options are like-for-like: a single day compares with a single day, a week with a week, a month with a month. */
  P.CMP_OPTS = (p) => {
    // Labels are built from the data's current date/time (D.now), so they update as the day, week and month move on.
    const n = D.now; const mon = (d) => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]; const wd = (d) => d.toLocaleString('en-GB', { weekday: 'short' });
    const add = (d, k) => { const x = new Date(d); x.setDate(x.getDate() + k); return x; };
    const day = (d) => `${wd(d)}, ${d.getDate()} ${mon(d)}`;
    const yd = add(n, -1), lwT = add(n, -7), dbf = add(n, -2), lwY = add(n, -8);
    const pm = new Date(n.getFullYear(), n.getMonth() - 1, 1), lmM = new Date(n.getFullYear(), n.getMonth() - 1, 1), lm2 = new Date(n.getFullYear(), n.getMonth() - 2, 1);
    const ly = n.getFullYear() - 1;
    // One fixed comparison per period: the same point in the previous cycle (days compare with the same weekday last week).
    return ({
      today: [['prev', '', 'lwd', `vs ${day(lwT)} till now`]],
      l7: [['prev', '', 'l7prev', 'vs previous 7 days']],
      yday: [['prev', '', 'lwfull', `vs ${day(lwY)}`]],
      week: [['prev', '', 'lweek', 'vs last week, same point']],
      mtd: [['prev', '', 'pmtd', `vs ${mon(pm)}, same days`]],
      lm: [['prev', '', 'lmprev', `vs ${mon(lm2)}`]],
      custom: [['prev', '', 'pmtd', (() => { const pd = (x) => { const [y, m, dd] = String(x || '').split('-').map(Number); return y ? new Date(y, m - 1, dd) : null; }; const a = pd(P.S.f.from), b = pd(P.S.f.to); if (!a || !b) return 'vs previous period'; const len = Math.round((b - a) / 864e5) + 1; const pb = add(a, -1), pa = add(a, -len); return `vs ${+pa === +pb ? `${pa.getDate()} ${mon(pa)}` : mon(pa) === mon(pb) ? `${pa.getDate()}–${pb.getDate()} ${mon(pb)}` : `${pa.getDate()} ${mon(pa)} – ${pb.getDate()} ${mon(pb)}`}`; })()]],
    })[p] || [];
  };
  P.per = () => {
    const f = P.S.f; const p = f.period;
    const o = P.CMP_OPTS(p)[0] || ['prev', '', 'pmtd', 'vs previous period'];
    const cur = { today: 'today', yday: 'yday', l7: 'l7', week: 'week', mtd: 'mtd', lm: 'lm', custom: 'mtd' }[p] || 'mtd';
    const map = { cur, cmp: o[2], cmpL: o[3] };
    return Object.assign({ key: p, label: p === 'custom' ? fmtRange(f.from, f.to) : P.PERIODS[p] }, map);
  };
  function fmtRange(a, b) { const o = { day: 'numeric', month: 'short' }; try { return new Date(a).toLocaleDateString('en-IN', o) + ' – ' + new Date(b).toLocaleDateString('en-IN', o); } catch (e) { return 'Custom'; } }
  // value of a metric for one SE in a period key (derived keys handled here)
  P.pv = (se, m, key) => {
    const p = se.p;
    switch (key) {
      case 'ydt': return (p.yday[m] || 0) * (m === 'tgt' || m === 'ptgt' ? D.dayProgress : D.dayProgress);
      case 'lwfull': return (p.yday[m] || 0) * 0.97;
      case 'lmavg': return (p.lm[m] || 0) / 25;
      case 'lmprev': return (p.lm[m] || 0) / 1.04;
      default:
        if (key && key.startsWith('x:')) { // derived comparisons: daily average of a window × days in the current period
          const [, kind, cur] = key.split(':'); const days = D.periodDays[cur] || 1; const daily = (p.lm[m] || 0) / 25;
          const f = { l7: 0.98, l3m: 0.95, dbf: 0.96, w4: 0.93, l4w: 0.97, ly: 0.81, lm2: 0.9 }[kind] || 0.82 + (D.hash(P.S.f.cmpDate + se.id) % 30) / 100;
          return daily * f * days;
        }
        return (p[key] && p[key][m]) || 0;
    }
  };
  P.tot = (ses, m, key) => ses.reduce((a, s) => a + P.pv(s, m, key || P.per().cur), 0);
  P.METRICS = ['gmv', 'tgt', 'partnr', 'ptgt', 'orders', 'qorders', 'buyers', 'newc', 'react', 'firstTime', 'visitsP', 'visitsC', 'calls'];
  P.agg = (ses) => { const pr = P.per(); const cur = {}, cmp = {}; P.METRICS.forEach((m) => { cur[m] = P.tot(ses, m, pr.cur); cmp[m] = P.tot(ses, m, pr.cmp); }); return { cur, cmp, n: ses.length }; };
  P.chg = (a, b) => (b ? (a - b) / b : null);
  /* 3 Dec user: one change style on every KPI: arrow, sign, value (↗ +7.3% green, ↘ −5.0% red). P.dl takes the change as a ratio. */
  const ARU = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  const ARD = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7l10 10M17 8v9H8"/></svg>';
  P.dl = (c, title, inv) => { if (c == null || !isFinite(c)) return ''; const t = title ? ` title="${esc(title)}"` : ''; if (Math.abs(c) < 0.005) return `<span class="ds-dl fl"${t}>0%</span>`; const up = c > 0; const good = inv ? !up : up; return `<span class="ds-dl ${good ? 'up' : 'dn'}"${t}>${up ? ARU : ARD}<b class="num">${up ? '+' : '−'}${(Math.abs(c) * 100).toFixed(1)}%</b></span>`; };
  /* change between two counts; when the earlier count is 0 it shows the plain increase instead of a percentage */
  P.dc = (cur, prev, title, inv) => { if (prev > 0) return P.dl((cur - prev) / prev, title, inv); if (cur > 0) return `<span class="ds-dl ${inv ? 'dn' : 'up'}" title="${esc(title || '')}">${ARU}<b class="num">+${P.num(cur)}</b></span>`; return '<span class="ds-dl fl">0%</span>'; };
  P.delta = (a, b, o = {}) => { const c = typeof b === 'undefined' ? a : P.chg(a, b); return P.dl(c, o.title || P.per().cmpL, o.inv) || '<span class="ds-dl fl">—</span>'; };


  /* ================= Scope & filters ================= */
  P.scopeClusters = () => D.clusters.filter((c) => c.inScope);
  P.geoOK = (e, f = P.S.f) => {
    const st = D.storeById[e.store];
    return (!f.cluster.length || f.cluster.includes(e.cluster) || (e.unmapped && f.cluster.includes('UNM'))) && (!f.city.length || f.city.includes(e.city)) &&
      (!f.store.length || f.store.includes(e.store) || (e.unmapped && f.store.includes('UNM'))) &&
      (!(f.dstype || []).length || (st && f.dstype.includes(st.dstype))) && (!(f.maturity || []).length || (st && f.maturity.includes(st.maturity)));
  };
  P.seOK = (s, f = P.S.f) => P.geoOK(s, f) && (!f.cohort.length || f.cohort.includes(s.cohort)) && (!f.att.length || f.att.includes(s.att.status)) && (!f.band.length || f.band.includes(s.band)) && (!f.gate.length || f.gate.includes(s.gate));
  P.ses = (extra) => D.ses.filter((s) => P.seOK(s) && (!extra || extra(s)));
  P.geoSes = () => D.ses.filter((s) => P.geoOK(s)); // geography only (ignores SE attribute filters)
  P.mechs = (extra) => { const f = P.S.f; return D.mechanics.filter((m) => P.geoOK(m) && (!f.life.length || f.life.includes(m.life)) && (!extra || extra(m))); };
  /* Filters: territory (cluster/city/store + DS type/maturity) and period apply on every page.
     Everything else is page-specific: each page lists only the filters its data responds to, and keeps its own selections. */
  P.GEO_F = ['cluster', 'city', 'store', 'dstype', 'maturity'];
  P.PAGE_F_ALL = ['cluster', 'city', 'store', 'dstype', 'maturity', 'cohort', 'att', 'band', 'gate', 'life', 'cat', 'brand', 'asev', 'astatus', 'atype'];
  P.PAGE_F = {
    command: ['band', 'cohort', 'att'], evening: ['band', 'cohort', 'att'],
    actions: ['asev', 'astatus', 'atype', 'cohort'],
    team: ['band', 'cohort', 'att', 'gate'], beat: ['att', 'band', 'cohort'],
    mechanics: ['life'], interactions: ['cohort', 'band'],
    analytics: ['cohort', 'band'], products: ['cat', 'brand'],
    targets: ['band', 'cohort', 'gate'], incentives: ['gate', 'cohort', 'band'],
  };
  P.pageF = (name) => P.PAGE_F[name || (P.R && P.R.name)] || [];
  // Only the time period is global. Territory (cluster / city / dark store) is a page filter like the rest, kept per page.
  P.rowF = (name) => { const n = name || (P.R && P.R.name); const rc = P.routes[n] || {}; if (rc.noFilters || (P.R && P.R.name === n && P.R.arg)) return P.pageF(n); const geo = (rc.filters || ['city', 'store']).filter((k) => ['city', 'store'].includes(k)); /* 19 Nov: one cluster per CM, so no Cluster filter */ return geo.concat(P.FORDER(P.pageF(n))); };
  // 24 Nov user: one filter order on every page · City, Dark store, Performance band, Cohort, Attendance, then the page's own filters
  P.F_ORDER = ['cluster', 'city', 'store', 'band', 'cohort', 'att', 'gate', 'life', 'cat', 'brand', 'asev', 'astatus', 'atype', 'dstype', 'maturity'];
  P.FORDER = (ks) => ks.slice().sort((a, b) => { const i = P.F_ORDER.indexOf(a), j = P.F_ORDER.indexOf(b); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); });
  P.S.pf = {}; P.S.fPage = null;
  try { const sp = JSON.parse(sessionStorage.getItem('pmd.pf') || 'null'); if (sp && sp.pf) { P.S.pf = sp.pf; P.S.fPage = sp.page || null; } } catch (e) { /* storage blocked */ }
  P.savePageF = () => { if (!P.S.fPage) return; const o = {}; P.PAGE_F_ALL.forEach((k) => { if ((P.S.f[k] || []).length) o[k] = P.S.f[k].slice(); }); P.S.pf[P.S.fPage] = o; };
  P.loadPageF = (name) => { const o = P.S.pf[name] || {}; P.PAGE_F_ALL.forEach((k) => { P.S.f[k] = (o[k] || []).slice(); }); P.S.fPage = name; };
  P.filterCount = () => { const f = P.S.f; return ['dstype', 'maturity'].concat(P.pageF()).reduce((a, k) => a + ((f[k] || []).length ? 1 : 0), 0); };
  P.FOPTS = {
    cluster: { l: 'Cluster', opts: () => P.scopeClusters().map((c) => [c.id, c.full, D.ses.filter((s) => s.cluster === c.id).length + ' SEs']).concat([['UNM', 'Unmapped', D.mechanics.filter((m) => m.unmapped).length + ' customers']]) },
    city: { l: 'City', opts: () => D.cities.filter((c) => !P.S.f.cluster.length || P.S.f.cluster.includes(c.cluster)).map((c) => [c.id, c.name, c.cluster]) },
    store: { l: 'Dark store', opts: () => D.stores.filter((s) => (!P.S.f.cluster.length || P.S.f.cluster.includes(s.cluster)) && (!P.S.f.city.length || P.S.f.city.includes(s.city))).map((s) => [s.id, s.name, D.cityById[s.city].name]).concat([['UNM', 'Unmapped', 'not in DS mapping']]) },
    dstype: { l: 'DS type', opts: () => ['Franchisee', 'Partnr 8L plan', 'Other'].map((x) => [x, x, D.stores.filter((s) => s.dstype === x).length + ' stores']) },
    maturity: { l: 'DS maturity', opts: () => ['Emerging', 'Mature'].map((x) => [x, x, D.stores.filter((s) => s.maturity === x).length + ' stores']) },
    cohort: { l: 'Cohort', opts: () => Object.keys(D.cohorts).map((c) => [c, c, D.ses.filter((s) => s.cohort === c).length + '']) },
    att: { l: 'Attendance', opts: () => Object.entries(P.ATT).map(([k, v]) => [k, v[0]]) },
    band: { l: 'Performance band', opts: () => Object.entries(P.BAND).map(([k, v]) => [k, v[0]]) },
    gate: { l: 'Incentive gate', opts: () => Object.entries(P.GATE).map(([k, v]) => [k, v[0]]) },
    life: { l: 'Customer lifecycle', opts: () => Object.entries(D.lifeLabels) },
    cat: { l: 'Category', opts: () => D.categories.map((c) => [c.id, c.name]) },
    brand: { l: 'Brand', opts: () => D.brands.map((b) => [b, b]) },
    campaign: { l: 'Campaign', opts: () => D.campaigns.map((c) => [c.id, c.name, c.status]) },
    asev: { l: 'Alert severity', opts: () => [['critical', 'Critical'], ['warning', 'Warning'], ['info', 'Info']] },
    astatus: { l: 'Alert status', opts: () => ['New', 'Acknowledged', 'In progress', 'Snoozed', 'Escalated', 'Resolved'].map((x) => [x, x]) },
    atype: { l: 'Alert type', opts: () => P.uniq(D.alerts.map((a) => a.cat)).map((x) => [x, x]) },
  };
  // drop child selections no longer valid after parent change
  P.cascade = () => {
    const f = P.S.f;
    if (f.cluster.length) { f.city = f.city.filter((c) => f.cluster.includes(D.cityById[c].cluster)); f.store = f.store.filter((s) => s === 'UNM' || f.cluster.includes(D.storeById[s].cluster)); }
    if (f.city.length) f.store = f.store.filter((s) => s === 'UNM' || f.city.includes(D.storeById[s].city));
  };
  P.scopeLabel = () => {
    const f = P.S.f;
    if (f.store.length === 1) return f.store[0] === 'UNM' ? 'Unmapped dark stores' : D.storeById[f.store[0]].name;
    if (f.store.length) return f.store.length + ' dark stores';
    if (f.city.length === 1) return D.cityById[f.city[0]].name;
    if (f.city.length) return f.city.length + ' cities';
    if (f.cluster.length === 1) return f.cluster[0] === 'UNM' ? 'Unmapped' : D.clusterById[f.cluster[0]].full;
    return D.clusterById.NC1.full;
  };

  /* ================= Labels ================= */
  P.ATT = { in: ['Checked in', 'pos'], late: ['Late', 'warn'], nci: ['Not checked in', 'crit'], absent: ['Absent', 'crit'], leave: ['On leave', 'info'], off: ['Weekly off', ''] };
  P.ACT = { visit: ['On visit', 'pos'], call: ['Calling', 'info'], travel: ['Travelling', 'info'], idle: ['Idle', 'warn'], store: ['At store', ''], offline: ['Offline', ''], done: ['Day complete', ''] };
  P.BAND = { red: ['Far behind', 'crit'], yellow: ['Behind', 'warn'], green: ['On track', 'pos'], new: ['New', 'info'] }; // 16 Nov: renamed so bands never clash with the Yellow/Green cohorts
  P.GATE = { open: ['Gate open', 'pos'], atrisk: ['Gate at risk', 'warn'], locked: ['Gate locked', 'crit'], na: ['No target', ''] };
  P.LIFE_TONE = { active: 'pos', atrisk: 'warn', inactive: 'crit', new: 'info', firstpending: 'gold', reactivated: 'pos', neverordered: '' };
  P.SEV = { critical: 'crit', warning: 'warn', info: 'info', positive: 'pos' };

  /* ================= Permission model (ASSUMED — awaiting client confirmation) ================= */
  P.PERM = {
    nudge: ['direct', 'Manager'], task: ['direct', 'Manager'], message: ['direct', 'Manager'], call: ['direct', 'Manager'],
    'beat.edit': ['direct', 'Manager'], 'beat.publish': ['direct', 'Manager'], 'visit.reassign.store': ['direct', 'Manager · within a dark store'],
    'visit.reassign.cross': ['unc', 'Cross-store moves — owner not confirmed'], 'mech.reassign.store': ['direct', 'Manager · within a dark store (assumed)'],
    'mech.reassign.cross': ['nh', 'VP approval (assumed)'], 'alert.resolve': ['direct', 'Manager'], 'alert.escalate': ['nh', 'Escalates to VP'],
    'target.adjust': ['nh', 'VP approval'], 'target.total': ['vp', 'VP of Sales'], 'scheme.change': ['nh', 'VP of Sales'],
    'discrepancy.decide': ['direct', 'Manager up to ₹500 (illustrative); above → VP'], 'campaign.create': ['nh', 'Draft by Manager; budget & discount by VP'],
    'campaign.assign': ['direct', 'Manager can choose SEs'], 'order.cancel': ['unc', 'Owner not confirmed'], 'cohort.change': ['unc', 'Automatic vs manual not confirmed'],
    'rule.edit': ['direct', 'Manager · own territory rules'], 'rule.global': ['nh', 'VP'], 'admin.users': ['nh', 'VP'],
  };
  P.permBadge = (k) => { const p = P.PERM[k] || ['unc', 'Not confirmed']; const lab = { direct: 'You can do this', nh: 'Needs VP', vp: 'Needs VP of Sales', unc: 'Rule not confirmed' }[p[0]]; return `<span class="perm ${p[0]}" title="${esc(p[1])}">${P.ic(p[0] === 'direct' ? 'check' : p[0] === 'unc' ? 'info' : 'lock')}${lab}</span>`.replace('<svg ', '<svg style="width:12px;height:12px" '); };
  P.can = (k) => (P.PERM[k] || [])[0] === 'direct';

  /* ================= Components ================= */
  // 22 Dec user: a table cell shows one tag, with "+x more" as a second line; hovering (or tabbing to) it opens a tooltip with the other tags (tooltip: mod-controls.js). tags = [html, ...], most important first
  P.tagsMore = (tags) => (tags.length < 2 ? tags.join('') : `${tags[0]}<div class="tg-sub"><span class="tg-more" tabindex="0" aria-describedby="tg-tip">+${tags.length - 1} more<span class="tg-all">${tags.slice(1).join('')}</span></span></div>`);
  P.badge = (t, tone = '', dot) => `<span class="badge ${tone}">${dot ? '<span class="d"></span>' : ''}${t}</span>`;
  // 25 Nov user: internal notes ("Illustrative", "awaiting client confirmation") are not shown to the CM
  P.illus = () => '';
  P.info = (tip) => `<span class="info-i" title="${esc(tip)}">i</span>`;
  // Big-number AI insight card (design-system §6.43): the one hero insight of a section. num / unit / title / why are trusted HTML; cta.attr is a data-act attribute string.
  // 16 Nov user: "undo the AI style, let's not follow that reference" — the section insight is the standard one-line AI strip (§6.21 .ds-ai): sparkle · bold number + unit · headline, reason in the tooltip, one secondary CTA on the right
  P.aiHero = (o) => { const strip = (h) => String(h || '').replace(/<[^>]+>/g, ''); return `<div class="ds-ai ai-sum" role="note" title="${esc([o.pill, strip(o.why)].filter(Boolean).join(' · '))}">${P.ic('sparkle')}<span><b>${o.num}</b>${o.unit ? ` ${o.unit}` : ''} · ${o.title}</span>${o.step ? `<i class="ai-sum-st">${esc(o.step)}</i>` : ''}${o.cta ? `<button type="button" class="btn xs" ${o.cta.attr || ''}>${esc(o.cta.label)}</button>` : ''}</div>`; };
  P.prog = (pct, o = {}) => `<div class="prog ${o.lg ? 'lg' : ''}" title="${o.title ? esc(o.title) : P.pct(pct)}"><i class="${o.tone || ''}" style="width:${Math.max(0, Math.min(100, pct * 100)).toFixed(1)}%"></i>${o.marker != null ? `<b style="left:${Math.min(100, o.marker * 100)}%"></b>` : ''}</div>`;
  // RAG-coloured progress cell. Pass {tone} only to override the single RAG scale (P.rag)
  P.cellBar = (pct, o = {}) => `<div class="cell-bar">${P.prog(pct, Object.assign({}, o, { tone: o.tone && !o.rag ? o.tone : P.ragBar(pct) }))}<span class="num b" style="min-width:40px;text-align:right;${P.rag(pct) === 'red' ? 'color:var(--red)' : ''}">${P.pct(pct)}</span></div>`;
  /* Profile pictures: a real photo when the record has one (the Manager); otherwise an illustrated portrait generated from the name
     (sample data — the same face every time for the same person; nobody real is depicted). Cached as blob URLs so lists stay light. */
  const AVC = {};
  const FEM = /^(aarti|kavita|neha|pooja|priya|ritu|shalini|sonia|anjali|sunita|rekha|meena|divya|swati|nisha|komal|preeti|sneha|deepa|seema|asha|jyoti|simran|tanya|payal|ruchi|megha|shweta|meera|anita|geeta|kiran|isha|riya|nidhi|sakshi|kajal|monika|rashmi|sapna|usha|vandana)$/i;
  P.avSvg = (name) => {
    let h = 2166136261; const str = String(name || '?'); for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    const r = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; const pick = (a) => a[Math.floor(r() * a.length)];
    const fem = FEM.test(str.split(' ')[0]);
    const bg = pick(['#dfe8f8', '#e7e1f7', '#f5e7d6', '#dcefe5', '#f6e0e4', '#dfeef3', '#ece8df', '#e4e9f2']);
    const sk = pick(['#f1c9a5', '#e6b48d', '#d9a07a', '#c98e64', '#b67a52', '#9c6644']); const skD = pick(['rgba(120,60,30,.18)']);
    const hair = pick(['#1d1714', '#241a15', '#2e211a', '#3a281e', '#1a1a1a']); const grey = !fem && r() < 0.12;
    const hc = grey ? '#5d5953' : hair;
    const shirt = pick(['#163a7f', '#2f5d8a', '#1f6f68', '#7a2e3b', '#4b5563', '#8a6a2f', '#355e3b', '#5b3f8c', '#c2533a', '#2a4365']);
    const col = pick(['#ffffff', '#e8edf5', shirt]);
    let back = '', top = '', face = '';
    if (fem) {
      back = `<path d="M17 30c0-10 6.5-17 15-17s15 7 15 17v14c0 4-3 6-6 6H23c-3 0-6-2-6-6z" fill="${hc}"/>`;
      top = pick([`<path d="M19 29c1-9 6.5-14.5 13-14.5S44 20 45 29c-4-5-9-7.5-13-7.5-3 0-6 1.5-8 4-1.5 1.5-3 3-5 3.5z" fill="${hc}"/>`, `<path d="M19.5 30c0-9.5 5.5-15.5 12.5-15.5S44.5 20.5 44.5 30c-3-3-6.5-6-12.5-6s-9.5 3-12.5 6z" fill="${hc}"/>`]);
      face = r() < 0.6 ? `<circle cx="32" cy="22.3" r="1" fill="#b3263a"/>` : '';
    } else {
      top = pick([
        `<path d="M20.5 29c-1-9 4.5-14.5 11.5-14.5S44 19 43.5 29c-1.5-4.5-4-6.5-7-7-3.5 1.5-9 1.5-12.5.5-2 1.5-3 4-3.5 6.5z" fill="${hc}"/>`,
        `<path d="M20.5 28.5c0-8.5 5-13.5 11.5-13.5 7 0 12 5 11.5 13.5-1-3-2.5-5-4.5-6-4 1-10 1-14 0-2 1-3.5 3-4.5 6z" fill="${hc}"/>`,
        `<path d="M21 27.5c0-7.5 4.5-12 11-12s11 4.5 11 12c-2-3.5-5.5-5-11-5s-9 1.5-11 5z" fill="${hc}"/>`,
        `<path d="M20.5 30c-.5-9 5-15 11.5-15 5 0 9 2.5 10.5 6.5 1 2.5 1.5 5.5 1 8.5-1-4-3-6.5-6-7.5-1.5 1.5-4 2-6.5 2-4 0-7 1-9 4.5z" fill="${hc}"/>`]);
      const fh = r(); if (fh < 0.3) face = `<path d="M22.5 33c1 7.5 4.5 11 9.5 11s8.5-3.5 9.5-11c-1.5 2.5-3.5 4-5 4.5-1.5-1-3-1.3-4.5-1.3s-3 .3-4.5 1.3c-1.5-.5-3.5-2-5-4.5z" fill="${hc}" opacity=".92"/>`;
      else if (fh < 0.55) face = `<path d="M27.5 37.2c1.4-1.1 3-1.4 4.5-1.4s3.1.3 4.5 1.4c-1.5.2-3 .3-4.5.3s-3-.1-4.5-.3z" fill="${hc}"/>`;
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><clipPath id="c"><circle cx="32" cy="32" r="32"/></clipPath></defs><g clip-path="url(#c)"><rect width="64" height="64" fill="${bg}"/><g transform="translate(-4.8 -3.5) scale(1.15)">${back}
      <path d="M8 66c1-11 9-17.5 24-17.5S55 55 56 66z" fill="${shirt}"/><path d="M26 48.5l6 7 6-7c-2-.6-4-1-6-1s-4 .4-6 1z" fill="${col}"/>
      <path d="M27.5 40h9v9c-1.5 1.5-3 2.2-4.5 2.2s-3-.7-4.5-2.2z" fill="${sk}"/><path d="M27.5 43c3 1.5 6 1.5 9 0v-3h-9z" fill="${skD}"/>
      <ellipse cx="20.6" cy="31" rx="2" ry="3" fill="${sk}"/><ellipse cx="43.4" cy="31" rx="2" ry="3" fill="${sk}"/>
      <path d="M21 28c0-8 5-12.5 11-12.5S43 20 43 28v4c0 6.5-5 12-11 12s-11-5.5-11-12z" fill="${sk}"/>
      ${top}${face}
      <path d="M25.6 27.6c1.3-.8 2.8-.9 4.2-.4M34.2 27.2c1.4-.5 2.9-.4 4.2.4" stroke="${hc}" stroke-width="1.2" stroke-linecap="round" fill="none"/>
      <circle cx="27.8" cy="30.6" r="1.15" fill="#2a1d17"/><circle cx="36.2" cy="30.6" r="1.15" fill="#2a1d17"/>
      <path d="M32 31.5c-.4 1.6-.9 2.8-1.6 3.6.9.4 1.9.4 2.8.2" stroke="rgba(110,55,30,.35)" stroke-width="1" fill="none" stroke-linecap="round"/>
      <path d="M29 38.2c1.9 1.2 4.1 1.2 6 0" stroke="${fem ? '#a5424a' : 'rgba(100,45,30,.55)'}" stroke-width="1.2" fill="none" stroke-linecap="round"/></g></g></svg>`;
    return svg.replace(/\s{2,}/g, ' ');
  };
  // 16 Nov user: real portraits instead of illustrations everywhere (assets/people: 30 men m0–m29, 20 women f0–f19, randomuser.me); same name → same photo on every page
  const PPL = (() => { const SE = (D.ses || []).map((x) => x.name); const used = { m: 0, f: 0 }; const map = {}; SE.forEach((n) => { if (map[n]) return; const g = FEM.test(String(n).split(' ')[0].toLowerCase()) ? 'f' : 'm'; const max = g === 'f' ? 20 : 30; map[n] = `assets/people/${g}${used[g]++ % max}.jpg`; }); return map; })();
  P.avSrc = (name, photo) => { if (photo) return 'assets/' + photo; const k = String(name || '?'); if (PPL[k]) return PPL[k];
    if (k !== '?' && /^[A-Za-z]+ [A-Za-z]+$/.test(k)) { let h = 0; for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const g = FEM.test(k.split(' ')[0].toLowerCase()) ? 'f' : 'm'; return (PPL[k] = `assets/people/${g}${h % (g === 'f' ? 20 : 30)}.jpg`); }
    if (AVC[k]) return AVC[k]; const svg = P.avSvg(k);
    let u; try { u = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); } catch (e) { u = 'data:image/svg+xml,' + encodeURIComponent(svg); } return (AVC[k] = u); };
  P.av = (name, photo, cls = '') => `<img class="av ${cls}" src="${esc(P.avSrc(name, photo))}" alt="" draggable="false">`;
  P.css('img.av{object-fit:cover;background:#eef2fa}.who img.av.sm{width:28px;height:28px}');
  P.cohort = (c) => `<span class="cohort"><i style="background:${(D.cohorts[c] || {}).color || '#999'}"></i>${esc((D.cohorts[c] || {}).label || c)}</span>`;
  P.bandB = (b) => P.badge(P.BAND[b][0], P.BAND[b][1]);
  P.attB = (s) => P.badge(P.ATT[s.att.status][0] + (s.att.time ? ' · ' + s.att.time : ''), P.ATT[s.att.status][1], true);
  P.actB = (s) => (s.act.status === 'offline' || !P.ACT[s.act.status] /* not checked in, on leave: nothing to show */ ? '<span class="muted">—</span>' : P.badge(P.ACT[s.act.status][0] + (s.act.since ? ' · ' + P.age(s.act.since) : ''), P.ACT[s.act.status][1]));
  P.gateB = (g) => P.badge(P.GATE[g][0], P.GATE[g][1]);
  P.lifeB = (l) => P.badge(D.lifeLabels[l] || l, P.LIFE_TONE[l] || '');
  P.sevDot = (s) => `<span class="sev ${s}" title="${s}"></span>`;
  P.sevB = (s) => P.badge(s[0].toUpperCase() + s.slice(1), P.SEV[s], true);
  P.storeName = (id) => (D.storeById[id] || {}).short || id;
  P.geoLine = (e) => [P.storeName(e.store), (D.cityById[e.city] || {}).name, e.cluster].filter(Boolean).join(' · ');
  P.L = {
    se: (id, tab) => '#/se/' + id + (tab ? '?tab=' + tab : ''), mech: (id) => '#/mechanic/' + id, order: (id) => '#/order/' + id, int: (id) => '#/interaction/' + id,
    camp: (id) => '#/campaign/' + id, sku: (id) => '#/products2/' + id, /* 24 Nov user: one product page (the Products & Brands one) */ beat: (id) => '#/beat/' + id,
  };
  P.who = (se, sub) => { if (!se) return '<span class="muted">Unassigned</span>'; if (typeof se === 'string') se = D.seById[se]; return `<a class="who" href="${P.L.se(se.id)}">${P.av(se.name, se.photo, 'sm')}<span style="min-width:0"><span class="wn">${esc(se.name)}</span>${sub !== false ? `<span class="ws">${esc(sub || se.id + ' · ' + P.storeName(se.store))}</span>` : ''}</span></a>`; };
  P.mechA = (m, sub) => { if (typeof m === 'string') m = D.mechById[m]; if (!m) return '—'; return `<a class="who" href="${P.L.mech(m.id)}"><span class="av sm" style="background:var(--tint-yellow);color:var(--gold-700)">${P.ic('wrench').replace('<svg ', '<svg style="width:12px;height:12px" ')}</span><span style="min-width:0"><span class="wn">${esc(m.name)}</span>${sub !== false ? `<span class="ws">${esc(sub || m.id + ' · ' + m.area)}</span>` : ''}</span></a>`; };
  P.card = (o) => `<section class="card ${o.cls || ''}" ${o.id ? 'id="' + o.id + '"' : ''}>${o.t ? `<div class="ch"><div><h2>${o.t}</h2>${o.sub ? `<div class="sub">${o.sub}</div>` : ''}</div>${o.acts ? `<div class="acts">${o.acts}</div>` : ''}</div>` : ''}${o.body || ''}</section>`;
  P.kpi = (o) => {
    const tag = o.href ? 'a' : 'div';
    return `<${tag} class="card kpi ${o.cls || ''}" ${o.title ? `title="${P.esc(o.title)}"` : ''} ${o.href ? `href="${o.href}"` : ''} ${o.act ? P.attr(Object.assign({ act: o.act }, o.args || {})) : ''}>
      <div class="kl" ${o.info ? `title="${P.esc(String(o.info).replace(/<[^>]+>/g, ''))}"` : ''}>${o.l}${o.icon ? `<span class="ic">${P.ic(o.icon)}</span>` : ''}</div>
      <div class="kv-row"><div class="kv num">${o.v}${o.unit ? `<small>${o.unit}</small>` : ''}</div>${o.d || ''}</div>
      ${o.prog != null ? P.prog(o.prog, { marker: o.marker, tone: o.tone }) : ''}
      <div class="kf">${o.sub ? `<span>${o.sub}</span>` : ''}${o.href ? `<span class="kpi-view row gap4" style="margin-left:auto">View ${P.ic('out').replace('<svg ', '<svg style="width:12px;height:12px" ')}</span>` : ''}</div></${tag}>`;
  };
  P.stat = (o) => { const tag = o.href ? 'a' : o.act ? 'button' : 'div'; return `<${tag} class="stat ${o.tone || ''} ${!o.href && !o.act ? 'static' : ''}" ${o.href ? `href="${o.href}"` : ''} ${o.act ? P.attr(Object.assign({ act: o.act }, o.args || {})) : ''} ${tag === 'button' ? 'type="button" style="border:0;font:inherit"' : ''} title="${esc(o.tip || '')}"><span class="sv num">${o.v}</span><span class="sl">${o.l}</span></${tag}>`; };
  P.tabs = (items, active, hrefFn) => `<nav class="tabs" role="tablist">${items.map((t) => `<a role="tab" class="${t.id === active ? 'on' : ''}" href="${hrefFn(t.id)}" aria-selected="${t.id === active}">${t.l}${t.c != null && t.c !== '' ? `<span class="tc ${t.tone || ''}">${t.c}</span>` : ''}</a>`).join('')}</nav>`;
  P.pills = (items, active, fn) => `<div class="pills">${items.map((t) => { const id = Array.isArray(t) ? t[0] : t.id; const l = Array.isArray(t) ? t[1] : t.l; const r = fn(id); return r.startsWith('#') ? `<a class="${id === active ? 'on' : ''}" href="${r}">${l}</a>` : `<button type="button" class="${id === active ? 'on' : ''}" ${r}>${l}</button>`; }).join('')}</div>`;
  P.empty = (t = 'Nothing here', s = 'Try another filter.', icon = 'search') => `<div class="empty"><span class="ei">${P.ic(icon)}</span><b>${t}</b><span>${s}</span></div>`;
  P.err = (msg, tone = '') => `<div class="errbox ${tone}">${P.ic(tone === 'info' ? 'info' : 'alert').replace('<svg ', '<svg style="width:16px;height:16px;flex:none;margin-top:1px" ')}<div>${msg}</div></div>`;
  P.btn = (label, o = {}) => { const a = o.href ? `href="${o.href}"` : P.attr(Object.assign({ act: o.act }, o.args || {})); const tag = o.href ? 'a' : 'button'; return `<${tag} ${tag === 'button' ? 'type="button"' : ''} class="btn ${o.cls || ''}" ${a} ${o.dis ? 'disabled' : ''} title="${esc(o.title || '')}">${o.icon ? P.ic(o.icon) : ''}${label}</${tag}>`; };
  P.fresh = (k) => { const f = D.freshness[k]; return `<span class="note" title="${esc(f.cadence)}"><span class="sev ${f.ok ? 'positive' : 'warning'}" style="width:6px;height:6px"></span>${esc(f.label)} · updated ${esc(f.at)}${f.ok ? '' : ' · <b class="warn-t">' + esc(f.note || 'Delayed') + '</b>'}</span>`; };
  P.kvList = (pairs) => `<dl class="kv">${pairs.filter(Boolean).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
  P.timeline = (items) => `<div class="tline">${items.map((e) => `<div class="te"><span class="tt">${esc(e.t || '')}</span><span class="tdot"><i class="${e.c || ''}"></i></span><div class="tb">${e.h}</div></div>`).join('')}</div>`;

  /* ================= Charts (SVG) ================= */
  const ch = (P.ch = {});
  const LINE_STD = { 'var(--blue-500)': '#163a7f', 'var(--blue)': '#163a7f', '#3b6fd6': '#163a7f', '#2450a3': '#163a7f', '#1d4590': '#163a7f', '#2f6fe4': '#163a7f', '#3d63b8': '#163a7f',
    '#14224a': '#8a96b3', '#0f1d3a': '#8a96b3', '#6d7794': '#8a96b3',
    'rgba(22, 58, 127, .45)': '#9db7ec', 'rgba(22,58,127,.45)': '#9db7ec', '#8fb0e8': '#9db7ec', '#9db7ec': '#9db7ec', '#9db7ec': '#9db7ec', '#9db3e3': '#9db7ec', '#c9d6f2': '#9db7ec', '#a3acc4': '#9db7ec' };
  P.lineC = (c) => LINE_STD[String(c || '').trim().toLowerCase()] || LINE_STD[String(c || '').trim()] || c;
  const niceMax = (v) => { if (v <= 0) return 1; const e = Math.pow(10, Math.floor(Math.log10(v))); const m = v / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e; };
  /* Chart frame: SVG draws only geometry (stretched to the card width); every label is HTML so text never distorts.
     Hover: invisible columns carry data-vt (tooltip HTML) + data-vx (x in %); one global handler shows a crosshair + dark tooltip. */
  const vzX = (x, W) => (x / W * 100).toFixed(2) + '%', vzY = (y, H) => (y / H * 100).toFixed(2) + '%';
  ch.frame = (W, H, svg, labels, cols, cls) => `<div class="vz ${cls || ''}" style="height:${H}px">
      <svg class="vz-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${svg}</svg>
      ${labels.map((l) => `<span class="vz-l ${l.k || ''}" style="left:${vzX(l.x, W)};top:${vzY(l.y, H)}">${l.t}</span>`).join('')}
      <i class="vz-cross"></i><div class="vz-tip" role="tooltip"></div>
      ${(cols || []).map((c) => { const a0 = Math.max(0, c.x0), a1 = Math.min(W, c.x0 + c.w); return Object.assign({}, c, { x0: a0, w: Math.max(0, a1 - a0) }); }).map((c) => `<span class="vz-col" style="left:${vzX(c.x0, W)};width:${vzX(c.w, W)}" data-vx="${vzX(c.cx, W)}" data-vt="${esc(c.tip)}"></span>`).join('')}</div>`;
  ch.tipRow = (c, l, v) => `<span class="vt-r"><i style="background:${P.lineC ? P.lineC(c) : c}"></i>${esc(l)}<b>${v}</b></span>`;
  // Monotone cubic (Fritsch–Carlson): smooth, never overshoots the data
  ch.smooth = (pts) => {
    if (pts.length < 3) return pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const n = pts.length, dx = [], dy = [], m = [], t = [];
    for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1][0] - pts[i][0]; dy[i] = pts[i + 1][1] - pts[i][1]; m[i] = dx[i] ? dy[i] / dx[i] : 0; }
    t[0] = m[0]; t[n - 1] = m[n - 2];
    for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) { const h = dx[i] / 3; d += ` C${(pts[i][0] + h).toFixed(1)} ${(pts[i][1] + h * t[i]).toFixed(1)} ${(pts[i + 1][0] - h).toFixed(1)} ${(pts[i + 1][1] - h * t[i + 1]).toFixed(1)} ${pts[i + 1][0].toFixed(1)} ${pts[i + 1][1].toFixed(1)}`; }
    return d;
  };
  let VZN = 0;
  ch.bars = (o) => {
    const W = o.w || 640, H = o.h || 200, padL = 44, padB = 24, padT = 12, n = o.labels.length, ser = o.series;
    const max = niceMax(Math.max(1, ...(o.stack ? o.labels.map((_, i) => ser.reduce((a, s) => a + (s.v[i] || 0), 0)) : ser.flatMap((s) => s.v)), o.target || 0));
    const bw = (W - padL) / n, gw = bw * Math.min(o.gap || 0.56, 0.56), sw = gw / (o.stack ? 1 : ser.length);
    const y = (v) => padT + (H - padT - padB) * (1 - v / max); const fm = (v) => (o.fmt ? o.fmt(v) : P.num(v));
    let g = ''; const L = [];
    for (let i = 0; i <= 4; i++) { const v = (max / 4) * i; g += `<line class="gl${i ? '' : ' base'}" x1="${padL}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/>`; L.push({ x: padL - 8, y: y(v), t: esc(fm(v)), k: 'ay' }); }
    let bars = ''; const cols = [];
    o.labels.forEach((l, i) => {
      const x0 = padL + i * bw + (bw - gw) / 2; let acc = 0; const tip = []; let topJ = -1; ser.forEach((s2, j2) => { if ((s2.v[i] || 0) > 0) topJ = j2; }); /* 24 Nov user: the visible top segment is always the rounded one */
      ser.forEach((s, j) => {
        const v = s.v[i] || 0; const x = o.stack ? x0 : x0 + j * sw; const top = o.stack ? y(acc + v) : y(v); const bot = o.stack ? y(acc) : y(0); const hh = Math.max(0, bot - top);
        const col = P.lineC(typeof s.c === 'function' ? s.c(i, v) : s.c); // same colours as the legend
        const w = Math.max(1, sw - (ser.length > 1 && !o.stack ? 3 : 0)); const r = Math.min(4, w / 2, hh);
        const last = !o.stack || j === topJ;
        const BLU = /^#(163a7f|1d4590|2f55a4|3d63b8|4e74c9|5b80d0|5b7fd0|6380cc|6b8ad4|7d9de0|9db7ec|bfd1f5|c9d6f2)$/i; const nBlue = ser.filter((q) => BLU.test(String(P.lineC(typeof q.c === 'function' ? q.c(i, 0) : q.c)))).length;
        const blue = !s.hatch && nBlue === 1 && BLU.test(String(col)); /* 24 Nov user: one blue series uses the same blue gradient as every other bar; several blues keep their distinct shades */ /* 24 Nov user: the main blue series uses the same blue gradient as every other bar */
        // rounded top corners only, anchored flat on the baseline
        bars += hh > 0 ? `<path d="M${x.toFixed(1)} ${bot.toFixed(1)} V${(top + (last ? r : 0)).toFixed(1)} ${last ? `Q${x.toFixed(1)} ${top.toFixed(1)} ${(x + r).toFixed(1)} ${top.toFixed(1)} H${(x + w - r).toFixed(1)} Q${(x + w).toFixed(1)} ${top.toFixed(1)} ${(x + w).toFixed(1)} ${(top + r).toFixed(1)}` : `H${(x + w).toFixed(1)}`} V${bot.toFixed(1)} Z" fill="${s.hatch ? 'url(#hatch)' : blue ? 'url(#dsbg)' : col}" ${o.click ? `class="click" data-act="${o.click}" data-i="${i}"` : ''}/>` : '';
        tip.push(ch.tipRow(s.hatch ? '#c9d0dc' : col, s.l || '', esc(fm(v))));
        acc += v;
      });
      if (!o.skipLabel || i % o.skipLabel === 0 || i === n - 1) L.push({ x: padL + i * bw + bw / 2, y: H - 2, t: esc(l), k: 'ax' });
      cols.push({ x0: padL + i * bw, w: bw, cx: padL + i * bw + bw / 2, tip: `<b class="vt-h">${esc(l)}</b>${tip.join('')}${o.target ? ch.tipRow('#14224a', o.targetL || 'Target', esc(fm(o.target))) : ''}` });
    });
    let tgt = '';
    if (o.target) { tgt = `<line x1="${padL}" x2="${W}" y1="${y(o.target)}" y2="${y(o.target)}" class="vz-tgt"/>`; L.push({ x: W, y: y(o.target) - 4, t: esc(o.targetL || 'Target'), k: 'tg' }); }
    return ch.frame(W, H, `<defs><linearGradient id="dsbg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#9db7ec"/><stop offset="1" stop-color="#3d63b8"/></linearGradient><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#eef1f6"/><line x1="0" y1="0" x2="0" y2="6" stroke="#dde3ec" stroke-width="3"/></pattern></defs>${g}${bars}${tgt}`, L, cols, 'vz-bars');
  };
  ch.line = (o) => {
    const W = o.w || 640, H = o.h || 200, padL = 44, padB = 24, padT = 12, n = o.labels.length, id = 'vzl' + (++VZN);
    const all = o.series.flatMap((s) => s.v.filter((v) => v != null));
    const max = o.max != null ? o.max : niceMax(Math.max(1, ...all, o.target || 0)); const min = o.min != null ? o.min : 0; // o.max: fixed top (4 Dec, Territories pace chart)
    const x = (i) => padL + (n === 1 ? 0 : (W - padL - 8) * i / (n - 1)); const y = (v) => padT + (H - padT - padB) * (1 - (v - min) / (max - min)); const fm = (v) => (o.fmt ? o.fmt(v) : P.num(v));
    let g = ''; const L = [];
    for (let i = 0; i <= 4; i++) { const v = min + ((max - min) / 4) * i; g += `<line class="gl${i ? '' : ' base'}" x1="${padL}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/>`; L.push({ x: padL - 8, y: y(v), t: esc(fm(v)), k: 'ay' }); }
    o.labels.forEach((l, i) => { if (!o.skipLabel || i % o.skipLabel === 0 || i === n - 1) L.push({ x: x(i), y: H - 2, t: esc(l), k: 'ax' }); });
    o = Object.assign({}, o, { series: o.series.map((s) => Object.assign({}, s, { c: P.lineC(s.c) })) });
    const lines = o.series.map((s, si) => {
      const pts = s.v.map((v, i) => (v == null ? null : [x(i), y(v)])).filter(Boolean);
      if (!pts.length) return '';
      const d = ch.smooth(pts);
      const area = s.area ? `<path d="${d} L${pts[pts.length - 1][0].toFixed(1)} ${y(min).toFixed(1)} L${pts[0][0].toFixed(1)} ${y(min).toFixed(1)} Z" fill="url(#${id}g${si})"/>` : '';
      // s.fade: the area fades from a light tint to nothing (23 Nov user reference); s.dots: a marker every n points
      const fade = s.fade ? [s.fade, 0] : [0.1, 0.1];
      const dots = s.dots ? pts.filter((p, i) => i % s.dots === 0 || i === pts.length - 1).map((p) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="${s.c}" stroke="#fff" stroke-width="1.5"/>`).join('') : '';
      return `<defs><linearGradient id="${id}g${si}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${s.c}" stop-opacity="${fade[0]}"/><stop offset="1" stop-color="${s.c}" stop-opacity="${fade[1]}"/></linearGradient></defs>${area}<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${s.dash ? 1.6 : s.w || 2.25}" ${s.dash ? 'stroke-dasharray="5 5"' : ''} stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>${dots}`;
    }).join('');
    const tgt = o.target ? `<line x1="${padL}" x2="${W}" y1="${y(o.target)}" y2="${y(o.target)}" class="vz-tgt"/>` : '';
    const step = n > 1 ? (W - padL - 8) / (n - 1) : W - padL;
    const cols = o.labels.map((l, i) => ({ x0: Math.max(padL, x(i) - step / 2), w: step, cx: x(i), tip: `<b class="vt-h">${esc(l)}</b>${o.series.filter((s) => s.v[i] != null).map((s) => ch.tipRow(s.c, s.l || '', esc(fm(s.v[i])))).join('')}` }));
    return ch.frame(W, H, `${g}${tgt}${lines}`, L, cols, 'vz-line');
  };
  ch.spark = (v, o = {}) => { const W = o.w || 90, H = o.h || 26; const max = Math.max(...v), min = Math.min(...v); const d = v.map((x, i) => (i ? 'L' : 'M') + (W * i / (v.length - 1)).toFixed(1) + ' ' + (H - 2 - (H - 4) * (x - min) / ((max - min) || 1)).toFixed(1)).join(' '); return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block"><path d="${d}" fill="none" stroke="${o.c || 'var(--blue-500)'}" stroke-width="1.8" stroke-linecap="round"/></svg>`; };
  ch.donut = (parts, o = {}) => {
    const S = o.size || 112, sw = Math.round(S * 0.125), r = S / 2 - sw / 2 - 1, /* 3 Dec user: one donut size and ring width everywhere (112px, ring 1/8 of the width) */ C = 2 * Math.PI * r; const tot = parts.reduce((a, p) => a + p.v, 0) || 1; let off = 0;
    const gap = parts.filter((p) => p.v > 0).length > 1 ? 2 : 0; /* 24 Nov user: every segment the same shape · square ends and a 2px gap, like the split bars */ const segs = parts.map((p) => { const len = C * p.v / tot; const s = `<circle cx="${S / 2}" cy="${S / 2}" r="${r}" fill="none" stroke="${p.c}" stroke-width="${sw}" stroke-linecap="butt" stroke-dasharray="${Math.max(0, len - gap).toFixed(2)} ${(C - Math.max(0, len - gap)).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 ${S / 2} ${S / 2})"><title>${esc(p.l)}: ${P.num(p.v)}</title></circle>`; off += len; return s; }).join('');
    return `<svg width="${S}" height="${S}" viewBox="0 0 ${S} ${S}"><circle cx="${S / 2}" cy="${S / 2}" r="${r}" fill="none" stroke="var(--line-2)" stroke-width="${sw}"/>${segs}${o.center ? `<text x="50%" y="48%" text-anchor="middle" style="font:600 ${Math.round(S * 0.17)}px Geist, sans-serif;fill:var(--ink)">${esc(o.center)}</text><text x="50%" y="62%" text-anchor="middle" style="font:500 ${Math.max(10, Math.round(S * 0.098))}px Inter, sans-serif;fill:var(--muted)">${esc(o.sub || '')}</text>` : ''}</svg>`;
  };
  ch.funnel = (steps, o = {}) => { const max = Math.max(1, steps[0].v); return `<div class="funnel">${steps.map((s, i) => `<div class="fs"><span class="sb">${esc(s.l)}</span><div><div class="fb" style="width:${(100 * s.v / max).toFixed(1)}%;opacity:${1 - i * 0.14}"></div></div><span class="num"><b>${P.num(s.v)}</b> ${i ? `<span class="muted small">${P.pct(s.v / Math.max(1, steps[i - 1].v))}</span>` : ''}</span></div>`).join('')}</div>`; };
  ch.hbars = (rows, o = {}) => { const max = o.max || Math.max(1, ...rows.map((r) => r.v)); return rows.map((r) => `<div class="hb ${r.href || r.act ? 'click' : ''}" ${r.href ? `data-act="go" data-href="${r.href}"` : ''}><span class="nowrap" style="overflow:hidden;text-overflow:ellipsis" title="${esc(r.l)}">${r.lh || esc(r.l)}</span><span class="hbt"><i style="width:${Math.min(100, 100 * r.v / max).toFixed(1)}%;${r.c ? 'background:' + r.c : ''}"></i>${r.marker != null ? `<b style="left:${Math.min(100, 100 * r.marker / max)}%"></b>` : ''}</span><span class="num right b">${o.fmt ? o.fmt(r.v, r) : P.num(r.v)}</span></div>`).join(''); };
  ch.legend = (items) => `<div class="legend">${items.map(([c, l]) => `<span><i style="background:${P.lineC(c)}"></i>${esc(l)}</span>`).join('')}</div>`;

  /* ================= Data table ================= */
  P.table = (cfg) => {
    cfg = Object.assign({}, cfg, { select: false }); // 16 Nov user: no row checkboxes in any table
    const st = (P.S.t[cfg.id] = P.S.t[cfg.id] || { s: (cfg.sort || {}).k || null, d: (cfg.sort || {}).d || -1, p: 0, q: '', sel: [], hid: null, ps: cfg.pageSize || 25, g: cfg.groupDefault || null, open: {} });
    if (!st.hid) { st.hid = {}; cfg.cols.forEach((c) => { if (c.hide) st.hid[c.k] = 1; }); }
    let rows = cfg.rows;
    if (st.q && cfg.search) { const q = st.q.toLowerCase(); rows = rows.filter((r) => cfg.search(r).toLowerCase().includes(q)); }
    const sc = cfg.cols.find((c) => c.k === st.s);
    if (sc) { const v = sc.v || ((r) => r[sc.k]); rows = rows.slice().sort((a, b) => { const x = v(a), y = v(b); return (x > y ? 1 : x < y ? -1 : 0) * st.d; }); }
    const cols = cfg.cols.filter((c) => !st.hid[c.k]);
    const total = rows.length; const pages = Math.max(1, Math.ceil(total / st.ps)); if (st.p >= pages) st.p = pages - 1;
    const sel = new Set(st.sel.filter((id) => cfg.rows.some((r) => r.id === id)));
    st.sel = [...sel];
    const rowHtml = (r, cls = '') => {
      const go = cfg.rowGo ? cfg.rowGo(r) : null;
      return `<tr class="${go || cfg.rowAct ? 'click' : ''} ${sel.has(r.id) ? 'sel' : ''} ${cls}" ${go ? `data-act="go" data-href="${go}"` : cfg.rowAct ? P.attr(Object.assign({ act: cfg.rowAct.act }, cfg.rowAct.args(r))) : ''}>
        ${cfg.select ? `<td class="chk" data-stop="1"><input type="checkbox" aria-label="Select row" data-act="tsel" data-t="${cfg.id}" data-id="${esc(r.id)}" ${sel.has(r.id) ? 'checked' : ''}></td>` : ''}
        ${cols.map((c) => `<td class="${c.num ? 'num' : ''} ${c.cls || ''}">${c.r ? c.r(r) : esc(r[c.k])}</td>`).join('')}</tr>`;
    };
    if (P.colCand) P.colCand(cfg, cols, rowHtml); // 22 Dec user: column widths never change with search, filters, sort or page (mod-colwidth.js)
    let body = '';
    if (!total) body = `<tr><td colspan="${cols.length + (cfg.select ? 1 : 0)}">${P.empty((cfg.empty || {}).t || 'No matching records', (cfg.empty || {}).s || 'Try changing filters or search.')}</td></tr>`;
    else if (st.g && cfg.groups) {
      const gd = cfg.groups.find((g) => g.k === st.g);
      const grouped = P.groupBy(rows, gd.fn);
      const keys = Object.keys(grouped).sort((a, b) => (gd.sort ? gd.sort(a, b, grouped) : grouped[b].length - grouped[a].length));
      body = keys.map((k) => { const open = st.open[k]; const rs = grouped[k]; return `<tr class="grp" data-act="tgrp" data-t="${cfg.id}" data-k="${esc(k)}">${cfg.select ? '<td class="chk"></td>' : ''}${gd.row ? gd.row(k, rs, cols) : `<td colspan="${cols.length}">${P.ic(open ? 'down' : 'right').replace('<svg ', '<svg style="width:14px;height:14px;vertical-align:-2px" ')} ${esc(gd.label ? gd.label(k) : k)} <span class="muted">· ${rs.length}</span></td>`}</tr>${open ? rs.slice(0, 200).map((r) => rowHtml(r, 'sub')).join('') : ''}`; }).join('');
    } else body = rows.slice(st.p * st.ps, st.p * st.ps + st.ps).map((r) => rowHtml(r)).join('');
    const pageIds = (st.g ? rows : rows.slice(st.p * st.ps, st.p * st.ps + st.ps)).map((r) => r.id);
    const allSel = pageIds.length && pageIds.every((id) => sel.has(id));
    const colPop = P.S.pop === 'cols-' + cfg.id ? `<div class="pop r"><div class="ph">Columns</div><div class="opts">${cfg.cols.map((c) => `<label class="opt"><input type="checkbox" data-act="tcol" data-t="${cfg.id}" data-k="${c.k}" ${st.hid[c.k] ? '' : 'checked'} ${c.lock ? 'disabled' : ''}> ${esc(c.l)}</label>`).join('')}</div><div class="pf"><button class="linkbtn" data-act="tcolreset" data-t="${cfg.id}">Reset</button><button class="linkbtn" data-act="pop" data-id="">Done</button></div></div>` : '';
    return `<div class="tbl-wrap" id="tbl-${cfg.id}">
      ${cfg.bar === false ? '' : `<div class="tbar">${cfg.title ? `<span class="tt">${cfg.title}</span>` : ''}
        ${cfg.search ? `<label class="tsearch">${P.ic('search')}<span class="sr">Search</span><input id="tq-${cfg.id}" data-in="tq" data-t="${cfg.id}" value="${esc(st.q)}" placeholder="${esc(cfg.ph || 'Search')}"></label>` : ''}
        ${cfg.tools || ''}<span class="sp"></span>
        <!-- 3 Dec: no row count in the toolbar; the footer already says "1 to 10 of N" (design system C3) -->
        ${cfg.groups ? `<select class="inp" style="height:32px;width:auto;border-radius:99px" data-ch="tgroup" data-t="${cfg.id}" aria-label="Group rows"><option value="">No grouping</option>${cfg.groups.map((g) => `<option value="${g.k}" ${st.g === g.k ? 'selected' : ''}>Group by ${esc(g.l)}</option>`).join('')}</select>` : ''}
        ${cfg.noCols ? '' : `<span style="position:relative"><button class="btn sm" data-act="pop" data-id="cols-${cfg.id}" title="Choose columns">${P.ic('columns')}Columns</button>${colPop}</span>`}
        ${cfg.tail || ''}<!-- 21 Dec user: no export button on any table -->
      </div>`}
      <div class="tscroll" style="${cfg.maxH ? '--tmax:' + cfg.maxH + 'px' : ''}"><table class="t"><thead><tr class="${cfg.select && sel.size ? 'th-cols' : ''}">
        ${cfg.select ? `<th class="chk"><input type="checkbox" aria-label="Select page" data-act="tselall" data-t="${cfg.id}" data-ids="${esc(pageIds.join(','))}" ${allSel ? 'checked' : ''}></th>` : ''}
        ${cols.map((c) => `<th class="${c.num ? 'num' : ''} ${c.nosort ? '' : 's'} ${st.s === c.k ? 'sorted' : ''}" ${c.nosort ? '' : `data-act="tsort" data-t="${cfg.id}" data-k="${c.k}"`} ${c.w ? `style="width:${c.w}"` : ''} title="${esc(c.tip || '')}">${esc(c.l)}${c.nosort ? '' : `<span class="ar">${st.s === c.k ? (st.d > 0 ? '↑' : '↓') : '⇅'}</span>`}</th>`).join('')}
      </tr>${cfg.select && sel.size ? `<tr class="tsel-on"><th class="chk"><input type="checkbox" aria-label="Select page" data-act="tselall" data-t="${cfg.id}" data-ids="${esc(pageIds.join(','))}" checked></th><th class="tsel" colspan="${cols.length}"><span class="tsel-b"><b>${sel.size} selected</b>${(cfg.bulk || []).map((b) => `<button type="button" class="btn xs" data-act="${b.act}" data-t="${cfg.id}" data-ids="${esc([...sel].join(','))}">${b.icon ? P.ic(b.icon) : ''}${esc(b.l)}</button>`).join('')}<button type="button" class="linkbtn" data-act="tclear" data-t="${cfg.id}">Clear</button></span></th></tr>` : ''}</thead><tbody>${body}${cfg.foot && total ? cfg.foot(rows, cols) : ''}</tbody></table></div>
      ${!st.g && total > 10 ? `<div class="tfoot"><label class="tf-ipp">Items per page <select data-ch="tps" data-t="${cfg.id}" aria-label="Items per page">${P.uniq([10, 25, 50, 100, st.ps]).sort((a, b) => a - b).map((n) => `<option ${st.ps === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <span class="tf-sum">${P.num(st.p * st.ps + 1)} to ${P.num(Math.min(total, (st.p + 1) * st.ps))} of ${P.num(total)}</span>
        <span class="pg"><button class="btn sm icon" data-act="tpage" data-t="${cfg.id}" data-p="${st.p - 1}" ${st.p ? '' : 'disabled'} aria-label="Previous page">${P.ic('left')}</button><span class="num">Page ${st.p + 1} of ${pages}</span><button class="btn sm icon" data-act="tpage" data-t="${cfg.id}" data-p="${st.p + 1}" ${st.p < pages - 1 ? '' : 'disabled'} aria-label="Next page">${P.ic('right')}</button></span></div>` : ''}
    </div>`;
  };
  const T = (d) => P.S.t[d.t];
  P.A.tsort = (d) => { const t = T(d); if (t.s === d.k) t.d = -t.d; else { t.s = d.k; t.d = -1; } t.p = 0; };
  P.A.tpage = (d) => { T(d).p = Math.max(0, +d.p); };
  P.A.tsel = (d) => { const t = T(d); const i = t.sel.indexOf(d.id); if (i >= 0) t.sel.splice(i, 1); else t.sel.push(d.id); };
  P.A.tselall = (d) => { const t = T(d); const ids = P.list(d.ids); const all = ids.every((id) => t.sel.includes(id)); t.sel = all ? t.sel.filter((x) => !ids.includes(x)) : P.uniq(t.sel.concat(ids)); };
  P.A.tclear = (d) => { T(d).sel = []; };
  P.A.tcol = (d) => { const t = T(d); if (t.hid[d.k]) delete t.hid[d.k]; else t.hid[d.k] = 1; P.keepPop = true; };
  P.A.tcolreset = (d) => { T(d).hid = null; P.keepPop = true; };
  P.A.tgrp = (d) => { const t = T(d); t.open[d.k] = !t.open[d.k]; };
  P.I.tq = (v, el) => { const t = P.S.t[el.dataset.t]; t.q = v; t.p = 0; };
  P.C.tgroup = (v, el) => { const t = P.S.t[el.dataset.t]; t.g = v || null; t.open = {}; };
  P.C.tps = (v, el) => { const t = P.S.t[el.dataset.t]; t.ps = +v; t.p = 0; };
  P.A.export = (d) => P.toast(`Export queued · ${P.num(+d.n || 0)} rows · CSV will be emailed`, { icon: 'download' });

  /* ================= Router ================= */
  P.route = (name, cfg) => { P.routes[name] = cfg; };
  P.parse = (h) => {
    h = (h || '').replace(/^#\/?/, '');
    const [path, qstr] = h.split('?'); const parts = path.split('/').filter(Boolean);
    const q = {}; (qstr || '').split('&').filter(Boolean).forEach((kv) => { const [k, v] = kv.split('='); q[decodeURIComponent(k)] = decodeURIComponent(v || ''); });
    // 25 Nov user ("old pages should not be reachable"): the old Products page and old SKU page open the Products & Brands page,
    // and the old Action Centre opens Nudges (the exceptions that need the CM)
    const OLD = { products: 'products2', sku: 'products2' }; /* 3 Dec user: the Action Centre is back, #/actions is no longer redirected to Nudges */ let nm = parts[0] || 'command'; const arg0 = parts[1] ? decodeURIComponent(parts[1]) : null;
    if (OLD[nm]) { const to = OLD[nm]; const keep = to === 'products2' && arg0; nm = to; const hh = to + (keep ? '/' + parts[1] : ''); return { name: nm, arg: keep ? arg0 : null, q: to === 'products2' ? q : {}, hash: '#/' + hh }; }
    return { name: nm, arg: arg0, q, hash: '#/' + h };
  };
  // Hash routing on localhost (browser back works); in-memory routing elsewhere (e.g. inside the artifact viewer, which only carries plain #name hashes)
  P.useHash = (() => { try { return /^(localhost|127\.0\.0\.1)$/.test(location.hostname); } catch (e) { return false; } })();
  P.cur = null;
  // 22 Dec user: an order opens in its pop-up on top of the current page, never by leaving it (VP keeps its own order page; an #/order/<id> address typed or shared still opens the Order log with the pop-up)
  const ordHref = (h) => { const m = /^#\/order\/([^/?]+)$/.exec(h || ''); return m && P.R && !(P.role && P.role() === 'vp') && P.modals.or2Ord && D.orderById[m[1]] ? m[1] : null; };
  P.openOrder = (id) => { P.A.modal({ n: 'or2Ord', id }); P.render(); };
  try { document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href^="#/order/"]'); if (!a || a.dataset.act || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; const id = ordHref(a.getAttribute('href')); if (!id) return; e.preventDefault(); e.stopPropagation(); P.openOrder(id); }, true); } catch (e) { /* no DOM */ }
  /* 24 Dec: the address of the page that is open. On the live site the address bar never changes (useHash is off), so nothing may read location.hash to know the page */
  P.curHash = () => (P.useHash ? location.hash : P.cur || location.hash) || '';
  P.go = (h) => { const oid = ordHref(h); if (oid) { P.openOrder(oid); return; } if (P.useHash) { if (location.hash === h) P.render(); else location.hash = h; return; } P.cur = h; P.onRoute(); };
  P.href = (patch) => { const R = P.R; const q = Object.assign({}, R.q, patch); return '#/' + R.name + (R.arg ? '/' + R.arg : '') + P.qs(q); };

  /* ================= Navigation ================= */
  /* 23 Dec user: side nav and header counts are for the whole cluster; a page's City / Dark store / other filters don't change them */
  P.noPageF = (fn) => { const f0 = P.S.f; const f = Object.assign({}, f0); P.PAGE_F_ALL.forEach((k) => { f[k] = []; }); P.S.f = f; try { return fn(); } catch (e) { return 0; } finally { P.S.f = f0; } };
  P.NAV = [
    ['Overview', [['command', 'Command Centre', 'home'], ['actions', 'Action Centre', 'zap', () => (P.naCount ? P.naCount() : 0)], ['nudges', 'Nudges', 'send', () => (P.navNudges ? P.navNudges() : 0)]]],
    ['Field Operations', [['team', 'My Team', 'users'], ['beat', 'Beat Plans & Field', 'route', () => Object.values(D.beats).filter((b) => b.status === 'pending' || b.status === 'changes' || b.status === 'generated').length], ['live', 'Live Tracking', 'pin'], ['mechanics', 'Mechanics & Opportunities', 'wrench'], ['interactions', 'Calls & Visits', 'phone', () => D.interactions.filter((i) => i.review === 'Pending' && i.day === 0 && i.flags.length >= 2).length]]],
    ['Business Intelligence', [['analytics', 'Sales Analytics', 'chart'], ['reports', 'Reports & MIS', 'list'], ['products', 'Products & Brands', 'box'], ['campaigns', 'Campaigns', 'megaphone']]],
    ['Performance & Rewards', [['targets', 'Targets & Allocation', 'target'], ['incentives', 'Incentives & Payouts', 'wallet', () => D.discrepancies.filter((x) => x.status === 'Open').length]]],
    ['Operations', [['orders', 'Orders & Service', 'receipt']]],
    ['Administration', [['admin', 'Settings', 'settings']]],
  ];
  // Pages kept (reachable from contextual links, breadcrumbs and the header) but no longer listed in the sidebar
  P.NAV_HIDE = new Set(['interactions', 'reports', 'vpreports']); /* 21 Dec user: Reports & MIS hidden for now, both roles; to bring it back remove the two ids here, REPORTS_OFF in mod-vp.js and restore the links noted in the changelog */ // 3 Dec user: Action Centre is back in the side nav // 2 Dec user (CM-29): Live Tracking is back in the side nav
  // header entry to Needs attention (replaces the notification bell): same icon and count as the old sidebar item, opens the same page
  const naHdr = () => { const it = P.NAV.flatMap(([, items]) => items).find((x) => x[0] === 'actions') || []; let n = 0; try { n = it[3] ? P.noPageF(it[3]) : 0; /* 3 Dec: the bell counts the Action Centre cases that need the CM */ } catch (e) { n = 0; } /* 25 Nov: the same count as Nudges and My Team */
    return `<a class="icon-btn na-hbtn ${P.R && P.R.name === 'actions' ? 'on' : ''}" href="#/actions" aria-label="${esc(it[1] || 'Needs attention')}${n ? ', ' + n : ''}" title="${esc(it[1] || 'Needs attention')}">${P.ic(it[2] || 'alert')}${n ? `<span class="cm-hc">${n > 99 ? '99+' : n}</span>` : ''}</a>`; };
  P.css && P.css('.na-hbtn{position:relative;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;color:inherit}');
  P.navOwner = { se: 'team', beat: 'beat', mechanic: 'mechanics', interaction: 'interactions', sku: 'products', campaign: 'campaigns', order: 'orders' };

  /* ================= Shell rendering ================= */
  function sidebar(active) {
    const nav = P.NAV.filter(([g]) => g !== 'Administration').map(([g, items]) => `<div class="nav-g">${g}</div><nav class="nav">${items.filter((it) => !P.NAV_HIDE.has(it[0])).map(([id, l, ic, cnt]) => { const c = cnt ? P.noPageF(cnt) : 0; return `<a href="#/${id}" class="${active === id ? 'on' : ''}" aria-label="${esc(l)}" data-tip="${esc(l)}" data-tipc="${c || ''}">${P.ic(ic)}<span>${esc(l)}</span>${c ? `<span class="cnt">${c}</span><span class="dot mob-hide"></span>` : ''}</a>`; }).join('')}</nav>`).join('');
    return `<aside class="side" aria-label="Main navigation">
      <div class="brand"><img class="mark" src="assets/partnr-mark.png" alt=""><span class="bt"><b>Partnr Sales</b><span>MANAGER</span></span><span class="brand2"><img class="wordmark" src="assets/partnr-wordmark.png" alt="Partnr"><span>CM DASHBOARD</span></span><button class="collapse-btn" data-act="collapse" title="Collapse sidebar" style="margin-left:auto">${P.ic('sidebar')}</button></div>
      ${nav}
      <nav class="nav nav-settings"><a href="#/admin" class="${active === 'admin' ? 'on' : ''}" aria-label="Settings" data-tip="Settings">${P.ic('settings')}<span>Settings</span></a></nav>
      <div class="side-bottom">
        <div class="side-foot">${P.ic('info').replace('<svg ', '<svg style="width:16px;height:16px;flex:none" ')}<span class="sf-t"><span class="ill">Sample data.</span> Values and rules are illustrative.</span></div>
        <div class="me-wrap" data-stop="1"><button class="me-card ${P.S.pop === 'me' ? 'open' : ''}" data-act="pop" data-id="me" aria-haspopup="true" title="${esc(D.manager.name)}"><span class="av">${D.manager.photo ? `<img src="assets/${esc(D.manager.photo)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block">` : esc(D.manager.name.split(' ').map((w) => w[0]).join(''))}</span><span class="mt"><b>${esc(D.manager.name)}</b><span>Manager · NC1 (North)</span></span><svg class="ud" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 9 4-4 4 4M8 15l4 4 4-4"/></svg></button>${P.S.pop === 'me' ? mePop() : ''}</div>
      </div>
    </aside>`;
  }
  function multiPop(k) {
    const def = P.FOPTS[k]; const sel = P.S.f[k]; const q = (P.S.popq || '').toLowerCase();
    const opts = def.opts().filter((o) => !q || (o[1] + ' ' + (o[2] || '')).toLowerCase().includes(q));
    return `<div class="pop" data-stop="1"><input class="ps" id="popq" data-in="popq" placeholder="Search ${esc(def.l.toLowerCase())}" value="${esc(P.S.popq || '')}">
      <div class="opts">${opts.length ? opts.map(([v, l, c]) => `<label class="opt ${sel.includes(v) ? 'sel' : ''}"><input type="checkbox" data-act="ftoggle" data-k="${k}" data-v="${esc(v)}" ${sel.includes(v) ? 'checked' : ''}> ${esc(l)}${c ? `<span class="c">${esc(c)}</span>` : ''}</label>`).join('') : '<div class="muted small" style="padding:8px">No matches</div>'}</div>
      <div class="pf"><span class="muted small">${sel.length} selected</span><span><button class="linkbtn" data-act="fclear" data-k="${k}">Clear</button><button class="linkbtn" data-act="pop" data-id="">Done</button></span></div></div>`;
  }
  P.fbtn = (k, o = {}) => {
    const def = P.FOPTS[k]; const sel = P.S.f[k];
    const v = sel.length === 0 ? (o.all || 'All') : `${(def.opts().find((x) => x[0] === sel[0]) || [0, sel[0]])[1]}${sel.length > 1 ? ` +${sel.length - 1}` : ''}`; /* 24 Nov user: several picks read "Delhi +1", not a bare count */
    return `<span style="position:relative"><button class="fbtn ${sel.length ? 'on' : ''}" data-act="pop" data-id="f-${k}" aria-haspopup="true"><span class="k">${esc(o.l || def.l)}</span><span class="v">${typeof v === 'string' && v.startsWith('<') ? v : esc(v)}</span>${P.ic('down')}</button>${P.S.pop === 'f-' + k ? multiPop(k) : ''}</span>`;
  };
  P.CMP_RULE = { today: 'the same day last week, up to the same time', yday: 'the same day last week', week: 'last week, up to the same day', mtd: 'the same days of last month', lm: 'the month before', custom: 'the previous period of the same length' };
  function periodPop() {
    const f = P.S.f;
    return `<div class="pop per-pop" data-stop="1" style="min-width:320px"><div class="ph">Time period · all pages</div>${Object.entries(P.PERIODS).map(([k, l]) => { const c = (P.CMP_OPTS(k)[0] || [])[3] || ''; return `<div class="opt ${f.period === k ? 'sel' : ''}" data-act="fset" data-k="period" data-v="${k}"><span>${esc(l)}</span>${k === 'custom' && f.period !== 'custom' ? '' : `<span class="c">${esc(c)}</span>`}</div>`; }).join('')}
      ${f.period === 'custom' ? `<div class="row" style="padding:6px 8px"><input type="date" class="inp" style="height:30px" data-ch="fdate" data-k="from" value="${f.from}" aria-label="From"><span class="muted">to</span><input type="date" class="inp" style="height:30px" data-ch="fdate" data-k="to" value="${f.to}" aria-label="To"></div>` : ''}
      <div class="per-cmp">${P.ic('swap')}<span>Changes are compared with <b>${esc(P.CMP_RULE[f.period] || 'the previous period')}</b></span></div></div>`;
  }


  /* Title row under the clean header: small kicker (greeting or breadcrumbs) + page title; page actions and the period picker on the right. */
  P.hero = (withPeriod) => {
    const R = P.R; const rc = P.routes[R.name] || {}; const h = P._hdr || { title: '', crumbs: [] };
    const kick = h.crumbs.length ? h.crumbs.map(([l, hr], i) => (hr ? `<a href="${hr}">${esc(l)}</a>` : `<span>${esc(l)}</span>`) + (i < h.crumbs.length - 1 ? '<span class="sep">/</span>' : '')).join('') : esc(rc.kicker ? rc.kicker() : D.manager.name + ' · Manager');
    const greet = !h.crumbs.length && rc.kicker; // Command Centre: large greeting with the page line under it
    return `<div class="hero2 ${greet ? 'hero2-greet' : ''}">
      ${greet ? `<div class="hero2-t"><h1>${esc(rc.kicker())}</h1>${h.title ? `<p>${h.title}</p>` : ''}</div>` : `<div class="hero2-t"><div class="hero2-k crumbs">${kick}</div><h1>${h.title}</h1></div>`}
      ${rc.actions ? `<div class="hero2-acts">${rc.actions(R)}</div>` : ''}
      ${withPeriod && rc.periodSeg !== false && ['today', 'yday', 'l7', 'week', 'mtd'].includes(P.S.f.period) ? P.periodSeg() : withPeriod ? `<span class="ctx-per hero2-per" data-stop="1"><button type="button" class="per2 ${P.S.pop === 'period' ? 'on' : ''}" data-act="pop" data-id="period" aria-haspopup="true" title="Change the time period (applies on every page)">${P.ic('calendar')}<b>${esc(P.dateCtx())}</b>${P.ic('down')}</button>${P.S.pop === 'period' ? periodPop() : ''}</span>` : ''}
    </div>`;
  };
  P.filterBar = () => {
    const f = P.S.f; const pr = P.per(); const R = P.R; const rc = P.routes[R.name] || {};
    const pk = P.rowF(R.name);
    const chips = [];
    pk.forEach((k) => (f[k] || []).forEach((v) => { const o = P.FOPTS[k].opts().find((x) => x[0] === v); chips.push(`<span class="chip">${esc(P.FOPTS[k].l)}: ${esc(o ? o[1] : v)}<button data-act="fremove" data-k="${k}" data-v="${esc(v)}" aria-label="Remove filter">${P.ic('x').replace('<svg ', '<svg style="width:12px;height:12px" ')}</button></span>`); }));
    const stale = Object.values(D.freshness).some((x) => !x.ok);
    if (rc.hdr2 !== false) {
      return `${P.hero(!rc.noPeriod)}
    <div class="fbar fbar-main" role="group" aria-label="Page filters">
      ${rc.fbarStart ? `<div class="fbar-st">${rc.fbarStart(R)}</div>` : ''/* 1 Dec user: the page's primary action sits just left of the filters */}<div class="fbar-fw"><div class="fbar-f">${pk.map((k) => P.fbtn(k)).join('')}${chips.length ? '<button class="linkbtn fbar-clr" data-act="pclear">Clear all</button>' : ''}</div></div>${rc.fbarEnd ? `<div class="fbar-end">${rc.fbarEnd(R)}</div>` : ''}
    </div>
    ${''/* 24 Nov user: no row of applied-filter chips · the filter buttons already show the choice; "Clear all" sits at the end of the filter row */}`;
    }
    return `<div class="ctxbar" role="group" aria-label="Current context">
      <span class="ctx-i ctx-per" data-stop="1"><button type="button" class="ctx-click ${P.S.pop === 'period' ? 'on' : ''}" data-act="pop" data-id="period" aria-haspopup="true" title="Change the time period (applies on every page)">${P.ic('calendar')}<b>${esc(P.dateCtx())}</b>${P.ic('down')}</button>${P.S.pop === 'period' ? periodPop() : ''}</span>
      <span class="fresh ctx-i fresh-ro"><span class="d ${stale ? 'w' : ''}"></span>Updated ${D.nowL}${stale ? ' · <b class="fresh-warn">1 source delayed</b>' : ''}</span>
      <button class="ctx-link" data-act="drawer" data-n="kpidefs" title="Every KPI definition in one place">${P.ic('info')}KPI Definitions</button>
    </div>
    <div class="fbar fbar-main" role="group" aria-label="Page filters">
      <div class="fbar-fw"><div class="fbar-f">${pk.map((k) => P.fbtn(k)).join('')}</div></div>
      ${rc.actions ? `<div class="fbar-acts">${rc.actions(R)}</div>` : ''}
    </div>
    ${chips.length ? `<div class="fbar" style="margin-top:-4px">${chips.join('')}<button class="linkbtn" data-act="pclear">Clear all</button>${P.S.lastFilters ? '' : ''}</div>` : P.S.lastFilters ? `<div class="fbar" style="margin-top:-4px"><button class="linkbtn" data-act="frestore">${P.ic('undo').replace('<svg ', '<svg style="width:13px;height:13px;vertical-align:-2px" ')} Restore last-used filters</button></div>` : ''}${P.geoCrumb()}`;
  };
  function viewsPop() {
    return `<div class="pop r" data-stop="1" style="min-width:280px"><div class="ph">Saved views</div>${P.S.views.map((v) => `<div class="opt" data-act="view" data-id="${v.id}">${P.ic(v.sys ? 'star' : 'save').replace('<svg ', '<svg style="width:14px;height:14px;color:var(--muted)" ')} ${esc(v.name)}${v.sys ? '' : `<button class="linkbtn" style="margin-left:auto" data-act="viewdel" data-id="${v.id}" aria-label="Delete view">${P.ic('trash').replace('<svg ', '<svg style="width:13px;height:13px" ')}</button>`}</div>`).join('')}
      <div class="pf"><button class="btn sm" data-act="modal" data-n="${P.modals.newView ? 'newView' : 'saveView'}">${P.ic('plus')}New view</button></div></div>`;
  }
  P.A.dataRefresh = () => { P.toast('Data refreshed · sample data is fixed at ' + D.nowL); };
  function topbar() {
    const R = P.R; const rc = P.routes[R.name] || {};
    const title = rc.heading || (typeof rc.title === 'function' ? rc.title(R) : rc.title || 'Not found');
    const crumbs = rc.crumbs ? rc.crumbs(R) : [];
    // Breadcrumbs: every sidebar page is its own root, so a sidebar page shows none; a detail page shows
    // "Sidebar page / … / record". Tabs and views inside a page are never breadcrumb entries.
    const own = P.navOwner[R.name] || R.name; const navIt = P.NAV.flatMap(([, items]) => items).find((x) => x[0] === own);
    // label of one page in the trail: the sidebar name for a sidebar page, else the record name its own crumbs end with
    const navL = (nm) => { const o = P.navOwner[nm] || nm; const it = P.NAV.flatMap(([, items]) => items).find((x) => x[0] === o); return it ? it[1] : null; };
    const crumbL = (e) => { if (!e.arg) return navL(e.name) || e.title; const rc2 = P.routes[e.name] || {}; try { const c = rc2.crumbs ? rc2.crumbs(P.parse(e.hash)) : []; const l = c.length ? c[c.length - 1][0] : ''; return l || e.title; } catch (err) { return e.title; } };
    const trail = (P.S.trail || []); const ti = trail.length - 1; let root = -1;
    if (R.arg && ti >= 0 && trail[ti].hash === R.hash) for (let k = ti - 1; k >= 0; k--) { if (!trail[k].arg) { root = k; break; } }
    if (!R.arg) crumbs.length = 0;
    else if (root >= 0) {
      // Breadcrumbs follow the path the Manager actually took: the sidebar page they started from, each page on the way, then this record
      const path = trail.slice(root, ti + 1).filter((e, k, xs) => xs.findIndex((y) => y.name === e.name && y.arg === e.arg) === k);
      crumbs.length = 0; path.forEach((e, k) => crumbs.push(k < path.length - 1 ? [crumbL(e), e.hash] : [crumbL(e)]));
    } else {
      const i = crumbs.findIndex((c) => c[1] && c[1].split('?')[0] === '#/' + own);
      const rest = i >= 0 ? crumbs.slice(i + 1) : crumbs.filter((c, k) => k > 0 || c[1]);
      crumbs.length = 0; if (navIt) { const rb = (P.routes[R.name] || {}).back; crumbs.push([navIt[1], (rb && rb(R)) || '#/' + own]); } rest.filter((c) => !(c[1] && c[1].split('?')[0] === '#/' + own)).forEach((c) => crumbs.push(c));
    }
    const s = P.S.search;
    const crit = D.alerts.filter((a) => a.status === 'New' && a.sev === 'critical').length;
    P._hdr = { title, crumbs: crumbs.slice() };
    if (rc.hdr2 !== false) {
      // Clean header (Command Centre): search left; quiet freshness, saved views, broadcast and alerts right.
      const stale = Object.values(D.freshness).some((x) => !x.ok);
      return `<header class="top top2">
      <button class="icon-btn mob-only" data-act="mnav" aria-label="Open menu">${P.ic('menu')}</button>
      <div class="search" data-stop="1"><label>${P.ic('search')}<span class="sr">Global search</span><input id="gsearch" data-in="gsearch" autocomplete="off" role="combobox" aria-autocomplete="list" aria-controls="gsearch-pop" aria-expanded="${!!(s.open && s.q)}" placeholder="Search SEs, customers, phone, stores, orders…" value="${esc(s.q)}"></label>${s.q ? `<button type="button" class="search-x" data-act="sclear" aria-label="Clear search" title="Clear search">${P.ic('x')}</button>` : '<kbd>/</kbd>'}${s.open && s.q.trim() ? searchResults() : ''}</div>
      <span class="sp"></span>
      <span class="brsw" role="group" aria-label="Open the daily briefing (demo)" title="Demo: open the daily briefing"><button type="button" data-act="modal" data-n="brMorning">Morning</button><button type="button" data-act="modal" data-n="brEvening">Evening</button></span>
      <span class="fresh2"><span class="fresh2-t">Updated ${D.nowL}</span><button type="button" class="fresh2-r" data-act="dataRefresh" aria-label="Refresh data" title="Refresh data">${P.ic('refresh')}</button></span>
      ${P.briefBtn ? P.briefBtn() : ''}
      ${rc.noFilters ? '' : `<span style="position:relative"><button class="icon-btn ${P.S.pop === 'views' ? 'on' : ''}" data-act="pop" data-id="views" aria-label="Saved views" title="Saved views">${P.ic('layers')}</button>${P.S.pop === 'views' ? viewsPop() : ''}</span>`}
      <button class="icon-btn" data-act="modal" data-n="broadcast" aria-label="Broadcast" title="Broadcast to SEs">${P.ic('megaphone')}</button>
      ${naHdr()}
    </header>`;
    }
    return `<header class="top">
      <button class="icon-btn mob-only" data-act="mnav" aria-label="Open menu">${P.ic('menu')}</button>
      <div class="ttl">
        <div class="crumbs">${crumbs.map(([l, h], i) => (h ? `<a href="${h}">${esc(l)}</a>` : `<span>${esc(l)}</span>`) + (i < crumbs.length - 1 ? '<span class="sep">/</span>' : '')).join('')}${!crumbs.length ? `<span>${rc.kicker ? esc(rc.kicker()) : esc(D.manager.name) + ' · Manager'}</span>` : ''}</div>
        <h1>${title}</h1>
      </div>
      <div class="search" data-stop="1"><label>${P.ic('search')}<span class="sr">Global search</span><input id="gsearch" data-in="gsearch" autocomplete="off" role="combobox" aria-autocomplete="list" aria-controls="gsearch-pop" aria-expanded="${!!(s.open && s.q)}" placeholder="Search SEs, mechanics, phone, stores, orders…" value="${esc(s.q)}"></label>${s.q ? `<button type="button" class="search-x" data-act="sclear" aria-label="Clear search" title="Clear search">${P.ic('x')}</button>` : '<kbd>/</kbd>'}${s.open && s.q.trim() ? searchResults() : ''}</div>
      ${rc.noFilters ? '' : `<span style="position:relative"><button class="icon-btn ${P.S.pop === 'views' ? 'on' : ''}" data-act="pop" data-id="views" aria-label="Saved views" title="Saved views">${P.ic('layers')}</button>${P.S.pop === 'views' ? viewsPop() : ''}</span>`}
      ${naHdr()}
    </header>`;
  }
  function createPop() {
    const items = [['nudge', 'Send nudge', 'send', 'modal'], ['broadcast', 'Broadcast to SEs', 'megaphone', 'modal'], ['task', 'Assign task', 'check', 'modal'], ['campaignNew', 'New campaign draft', 'sparkle', 'modal'], ['changeRequest', 'Scheme change request', 'wallet', 'modal'], ['discrepancyNew', 'Log incentive discrepancy', 'flag', 'modal'], ['nudgeRule', 'New nudge rule', 'zap', 'modal']];
    return `<div class="pop r" data-stop="1" style="min-width:250px"><div class="ph">Quick actions</div>${items.map(([n, l, ic, k]) => `<div class="opt" data-act="${k}" data-n="${n}">${P.ic(ic).replace('<svg ', '<svg style="width:15px;height:15px;color:var(--blue)" ')} ${l}</div>`).join('')}</div>`;
  }
  function notifPop() {
    const crit = D.alerts.filter((a) => a.status === 'New' && a.sev === 'critical').slice(0, 5);
    const appr = D.approvals.filter((a) => a.status === 'Pending').slice(0, 3);
    return `<div class="pop r" data-stop="1" style="min-width:340px"><div class="ph">Critical · unacknowledged</div>${crit.map((a) => `<div class="opt" data-act="drawer" data-n="alert" data-id="${a.id}">${P.sevDot(a.sev)}<span style="min-width:0"><b>${esc(a.title)}</b><br><span class="muted small">${esc(a.se ? D.seById[a.se].name : '')} · ${P.age(a.ageMin)}</span></span></div>`).join('') || '<div class="muted small" style="padding:8px">All clear</div>'}
      <div class="ph">Pending approvals</div>${appr.map((a) => `<a class="opt" href="#/actions?tab=approvals" style="text-decoration:none">${P.ic('check').replace('<svg ', '<svg style="width:14px;height:14px;color:var(--gold-700)" ')}<span><b>${esc(a.kind)}</b><br><span class="muted small">${esc(D.seById[a.se].name)} · ${esc(a.at)}</span></span></a>`).join('')}
      <div class="pf"><a class="linkbtn" href="#/actions">Open Needs attention</a></div></div>`;
  }
  function mePop() {
    return `<div class="pop up" data-stop="1"><div style="padding:8px"><b>${esc(D.manager.name)}</b><div class="muted small">${D.manager.id} · Level 3 · Manager</div></div>
      <div class="ph">Scope</div><div class="opt" style="cursor:default">Cluster NC1 · North · ${D.cities.length} cities · ${D.stores.length} dark stores · ${D.ses.length} SEs</div>
      <div class="ph">Reporting line</div><div class="opt" style="cursor:default;flex-wrap:wrap">SE → <b>Manager</b> → VP (${esc(D.manager.reportsTo.name)}) → VP of Sales</div>
      <div class="ph">Other views</div><div class="opt" style="cursor:default;color:var(--muted)">${P.ic('lock').replace('<svg ', '<svg style="width:14px;height:14px" ')} VP views — planned</div>
      <div class="pf"><a class="linkbtn" href="#/admin">Settings</a><button class="linkbtn" data-act="toast" data-msg="Signed out (prototype)">Sign out</button></div></div>`;
  }
  /* ---------- Global search ---------- */
  function searchResults() {
    const q = P.S.search.q.toLowerCase().trim(); const qd = q.replace(/\s/g, '');
    if (q.length < 2) return `<div class="search-pop" id="gsearch-pop" role="listbox"><div class="search-hint">Type at least 2 characters to search SEs, customers, phone numbers, dark stores, orders and campaigns.</div></div>`;
    // 23 Nov brief: results respect the CM's geography (cluster → city → dark store filters), the same scope as every page
    const f = P.S.f; const geoOn = !!(f.cluster.length || f.city.length || f.store.length || (f.dstype || []).length || (f.maturity || []).length);
    const inG = (e) => !e || P.geoOK(e);
    const campOK = (c) => { const g = c.geo || {}; const hit = (xs, fs) => !fs.length || !xs || xs.some((x) => fs.includes(x)); return hit(g.clusters, f.cluster) && hit(g.cities, f.city) && hit(g.stores, f.store); };
    const cityOK = (c) => (!f.cluster.length || f.cluster.includes(c.cluster)) && (!f.city.length || f.city.includes(c.id)) && (!f.store.length || D.stores.some((st) => st.city === c.id && f.store.includes(st.id)));
    const G = (label, all, n, map) => [label, all.length, all.slice(0, n).map(map)];
    const groups = [
      G('Sales Executives', D.ses.filter((s) => inG(s) && ((s.name + ' ' + s.id).toLowerCase().includes(q) || (qd.length > 3 && (s.phone || '').replace(/\s/g, '').includes(qd)))), 5, (s) => [P.L.se(s.id), s.name, s.id + ' · ' + P.storeName(s.store), 'users']),
      G('Customers', D.mechanics.filter((m) => inG(m) && ((m.name + ' ' + m.id + ' ' + (m.owner || '')).toLowerCase().includes(q) || (qd.length > 3 && (m.phone || '').replace(/\s/g, '').includes(qd)))), 6, (m) => [P.L.mech(m.id), m.name, m.id + ' · ' + (m.owner || '') + ' · ' + (m.phone || ''), 'wrench']),
      G('Dark stores & cities', D.stores.filter((st) => inG({ cluster: st.cluster, city: st.city, store: st.id }) && st.name.toLowerCase().includes(q)).map((st) => ['#/analytics?view=store&focus=' + st.id, st.name, D.cityById[st.city].name + ' · ' + st.cluster, 'store']).concat(D.cities.filter((c) => cityOK(c) && c.name.toLowerCase().includes(q)).map((c) => ['#/analytics?view=city&focus=' + c.id, c.name, 'City · ' + c.cluster, 'pin'])), 5, (x) => x),
      // orders match the order ID, or the customer / shop owner / SE name, newest first (23 Nov user: "should have the order also")
      G('Orders', D.orders.filter((o) => { if (!inG(o)) return false; if (o.id.toLowerCase().includes(q)) return true; const m = D.mechById[o.mech] || {}; const se = D.seById[o.se] || {}; return ((m.name || '') + ' ' + (m.owner || '') + ' ' + (se.name || '')).toLowerCase().includes(q); }).sort((a, b) => (a.daysAgo || 0) - (b.daysAgo || 0)), 4, (o) => { const se = D.seById[o.se]; const d = o.daysAgo == null ? '' : o.daysAgo === 0 ? 'Today' : o.daysAgo === 1 ? 'Yesterday' : o.daysAgo + ' d ago'; return [P.L.order(o.id), o.id + ' · ' + P.inr(o.amount, { full: 1 }), [D.mechById[o.mech].name, se ? se.name : '', d].filter(Boolean).join(' · '), 'receipt']; }),
      G('Campaigns', D.campaigns.filter((c) => campOK(c) && c.name.toLowerCase().includes(q)), 3, (c) => [P.L.camp(c.id), c.name, c.status, 'megaphone']),
      G('Calls & visits', D.interactions.filter((i) => inG(i) && i.id.toLowerCase().includes(q)), 3, (i) => [P.L.int(i.id), i.id, D.seById[i.se].name + ' · ' + D.mechById[i.mech].name, 'phone']),
    ].filter(([, n]) => n);
    let k = 0; const total = P.sum(groups, (g) => g[2].length); P.S.search.k = Math.min(P.S.search.k, Math.max(0, total - 1));
    const scope = geoOn ? `<div class="search-foot">${P.ic('filter')}Within your current geography filter</div>` : '';
    return `<div class="search-pop" id="gsearch-pop" role="listbox" aria-label="Search results">${groups.length ? groups.map(([g, n, rs]) => `<div class="sg">${g}<span>${n > rs.length ? `${rs.length} of ${P.num(n)}` : n}</span></div>${rs.map(([h, t, sub, ic]) => { const on = k++ === P.S.search.k; return `<a href="${h}" role="option" aria-selected="${on}" class="${on ? 'kb' : ''}" data-act="sgo" data-href="${h}"><span class="av sm">${P.ic(ic).replace('<svg ', '<svg style="width:12px;height:12px" ')}</span><span style="min-width:0"><b>${esc(t)}</b><div class="muted small">${esc(sub)}</div></span></a>`; }).join('')}`).join('') : P.empty('No results in your scope', geoOn ? 'Nothing matches within your current geography filter. Clear the filter to search the whole cluster.' : 'Try a name, ID, phone number, dark store or order number.')}${scope}</div>`;
  }
  P.I.gsearch = (v) => { P.S.search.q = v; P.S.search.open = true; P.S.search.k = 0; };
  P.A.sgo = (d) => { P.S.search = { q: '', open: false, k: 0 }; P.go(d.href); return false; };
  P.A.sclear = () => { P.S.search = { q: '', open: false, k: 0 }; setTimeout(() => { const el = document.getElementById('gsearch'); if (el) el.focus(); }, 0); };
  P.after.push(() => { if (typeof document === 'undefined' || !P.S.search.open) return; const a = document.querySelector('.search-pop a.kb'); if (a && a.scrollIntoView) a.scrollIntoView({ block: 'nearest' }); });

  /* ---------- overlays ---------- */
  const seenOv = { d: null, m: null, t: new Set() };
  function overlays() {
    let h = '';
    const dk = P.S.drawer ? JSON.stringify(P.S.drawer) : null, mk = P.S.modal ? JSON.stringify(P.S.modal) : null;
    const dStill = dk && seenOv.d === P.S.drawer.n ? ' still' : ''; const mStill = mk && seenOv.m === mk ? ' still' : '';
    seenOv.d = P.S.drawer ? P.S.drawer.n : null; seenOv.m = mk;
    if (P.S.drawer) {
      const fn = P.drawers[P.S.drawer.n]; let o;
      try { o = fn ? fn(P.S.drawer) : { title: 'Not available', body: P.empty('This panel is not available', '') }; } catch (e) { console.error(e); o = { title: 'Something went wrong', body: P.err('Could not load this panel. ' + esc(e.message), 'crit') }; }
      h += `<div class="scrim${dStill}" data-act="close" data-w="drawer"></div><aside class="drawer ${o.wide ? 'wide' : ''}${dStill}" role="dialog" aria-modal="true" aria-label="${esc(String(o.title).replace(/<[^>]+>/g, ''))}"><div class="dh"><div style="min-width:0;flex:1">${o.pre || ''}<h2>${o.title}</h2>${o.sub ? `<div class="muted small mt4">${o.sub}</div>` : ''}</div>${o.hact || ''}<button class="x" data-act="close" data-w="drawer" aria-label="Close">${P.ic('x').replace('<svg ', '<svg style="width:16px;height:16px" ')}</button></div><div class="db${o.flush ? ' flush' : ''}">${o.body}</div>${o.foot ? `<div class="df">${o.foot}</div>` : ''}</aside>`;
    }
    if (P.S.modal) {
      const fn = P.modals[P.S.modal.n]; let o;
      try { o = fn ? fn(P.S.modal) : { title: 'Not available', body: P.empty('This action is not available here', '') }; } catch (e) { console.error(e); o = { title: 'Something went wrong', body: P.err(esc(e.message), 'crit') }; }
      h += `<div class="scrim modal-scrim${mStill}" data-act="close" data-w="modal"></div><div class="modal ${o.wide ? 'wide' : ''}${mStill}" role="dialog" aria-modal="true"><div class="dh"><div style="flex:1;min-width:0"><h2>${o.title}</h2>${o.sub ? `<div class="muted small mt4">${o.sub}</div>` : ''}</div><button class="x" data-act="close" data-w="modal" aria-label="Close">${P.ic('x').replace('<svg ', '<svg style="width:16px;height:16px" ')}</button></div><div class="db" id="modal-body">${o.body}</div>${o.foot ? `<div class="df">${o.foot}</div>` : ''}</div>`;
    }
    h += `<div class="toasts" aria-live="polite">${P.S.toasts.map((t) => { const st = t._r ? ' still' : ''; t._r = 1; return `<div class="toast ${t.err ? 'err' : ''}${st}"><span class="ti">${P.ic(t.err ? 'x' : 'check').replace('<svg ', '<svg style="width:13px;height:13px" ')}</span><span>${t.msg}</span>${t.undo ? `<button data-act="${t.undo}" data-tid="${t.id}" ${P.attr(t.args || {})}>Undo</button>` : ''}${t.link ? `<button data-act="go" data-href="${t.link[1]}">${esc(t.link[0])}</button>` : ''}</div>`; }).join('')}</div>`;
    return h;
  }

  P.html = () => {
    const R = P.R; const rc = P.routes[R.name];
    // a record page highlights the sidebar page the Manager came from (the start of the breadcrumb trail), not a fixed owner
    const trl = P.S.trail || []; let trRoot = null; if (R.arg && trl.length && trl[trl.length - 1].hash === R.hash) for (let k = trl.length - 2; k >= 0; k--) { if (!trl[k].arg) { trRoot = trl[k].name; break; } }
    const owner = (trRoot && (P.navOwner[trRoot] || trRoot)) || P.navOwner[R.name] || R.name;
    let content;
    try { content = rc ? rc.render(R) : `<div class="card">${P.empty('Page not found', 'Use the sidebar to continue.', 'alert')}</div>`; }
    catch (e) { console.error(e); content = `<div class="card">${P.err('This page failed to load: ' + esc(e.message) + '. Other modules still work.', 'crit')}</div>`; }
    // "r-command" is now the shared design scope: the Command Centre look applies on every page.
    return P.term(`<div class="app r-${esc(R.name)} r-command ${P.S.ui.collapsed ? 'collapsed' : ''} ${P.S.ui.mnav ? 'mnav' : ''}">${sidebar(owner)}<main class="main" id="main">${topbar()}${rc && rc.noFilters ? (rc.hdr2 !== false ? P.hero(false) : '') : P.filterBar()}<div class="page">${content}</div></main></div>${overlays()}`);
  };

  /* ================= Render loop ================= */
  P.render = () => {
    const root = document.getElementById('app'); if (!root) return;
    // 22 Dec: opening or closing a pop-up or side panel leaves the page behind it exactly where it was
    const ov = [P.R && P.R.hash, (P.S.modal || {}).n, (P.S.drawer || {}).n]; const was = P._ov; P._ov = ov; const keepY = was && was[0] === ov[0] && (was[1] !== ov[1] || was[2] !== ov[2]) ? window.scrollY : null;
    const ae = document.activeElement; const fid = ae && ae.id; let ss = null, se = null;
    try { if (fid && ae.selectionStart != null) { ss = ae.selectionStart; se = ae.selectionEnd; } } catch (e) { /* not text */ }
    const scrollers = {}; root.querySelectorAll && root.querySelectorAll('.side,.db,.tscroll,.pop .opts,.transcript').forEach((el, i) => { scrollers[i] = el.scrollTop; }); const fsl = root.querySelector && root.querySelector('.fbar-f'); const fsx = fsl ? fsl.scrollLeft : 0;
    root.innerHTML = P.html();
    root.querySelectorAll && root.querySelectorAll('.side,.db,.tscroll,.pop .opts,.transcript').forEach((el, i) => { if (scrollers[i]) el.scrollTop = scrollers[i]; });
    if (fid) { const el = document.getElementById(fid); if (el) { el.focus(); try { if (ss != null) el.setSelectionRange(ss, se); } catch (e) { /* ignore */ } } }
    P.after.forEach((f) => { try { f(); } catch (e) { console.error(e); } });
    // 23 Dec user ("why are these glitches happening? fix it everywhere"): the table card, select menus, type sizes and spacing used to be fixed 60–150 ms after each redraw,
    // so every click showed the page for a moment with other paddings and column widths. They now run here, before the browser paints.
    P.late.slice().sort((a, b) => a.o - b.o).forEach((x) => { try { x.f(); } catch (e) { console.error(e); } });
    P.stickCheck();
    P.fstrip(fsx);
    P.scrollLock(!!(P.S.modal || P.S.drawer || (P.S.ui && P.S.ui.mnav)));
    if (keepY != null && Math.abs(window.scrollY - keepY) > 1) window.scrollTo(0, keepY);
    P.persist();
  };
  /* Lock page scroll behind modals, drawers and the mobile nav sheet */
  /* Sticky header divider: the info row's divider scrolls up; once it reaches the header's bottom edge the header takes it over, so it reads as one stroke that sticks. */
  /* Page-filter strip: scrolls horizontally when chips overflow, with fade gradients on the side(s) that have more.
     Open dropdowns are positioned as fixed so the scroller doesn't clip them. */
  P.fstrip = (restore) => {
    try {
      const sc = document.querySelector('.fbar-f'); if (!sc) return; const w = sc.parentElement;
      if (restore) sc.scrollLeft = restore;
      const upd = () => { const max = sc.scrollWidth - sc.clientWidth; w.classList.toggle('fl', sc.scrollLeft > 2); w.classList.toggle('fr', sc.scrollLeft < max - 2); };
      const placePop = () => { const pop = sc.querySelector('.pop'); if (!pop) return; const r = pop.parentElement.getBoundingClientRect(); pop.style.position = 'fixed'; pop.style.top = (r.bottom + 6) + 'px'; const pw = pop.offsetWidth; pop.style.left = Math.max(8, Math.min(r.left, window.innerWidth - pw - 8)) + 'px'; };
      sc.onscroll = () => { upd(); placePop(); };
      sc.onwheel = (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && sc.scrollWidth > sc.clientWidth && !e.target.closest('.pop')) { sc.scrollLeft += e.deltaY; e.preventDefault(); } };
      upd(); placePop();
      if (!P.fstripBound) { P.fstripBound = true; /* 21 Dec: the pinned page header gets shorter once the page scrolls */ window.addEventListener('scroll', () => { const h = document.querySelector('.main > .hero2'); if (h) h.classList.toggle('stuck', window.scrollY > 24); }, { passive: true }); window.addEventListener('resize', () => P.fstrip()); window.addEventListener('scroll', () => { const s2 = document.querySelector('.fbar-f'); if (s2 && s2.querySelector('.pop')) P.fstrip(); }, { passive: true }); }
      // keep an opened chip fully in view
      const open = sc.querySelector('.pop'); if (open) { const r = open.parentElement.getBoundingClientRect(), sr = sc.getBoundingClientRect(); if (r.right > sr.right) sc.scrollLeft += r.right - sr.right + 24; else if (r.left < sr.left) sc.scrollLeft -= sr.left - r.left + 24; upd(); placePop(); }
    } catch (e) { /* ignore */ }
  };
  P.stickCheck = () => { try { const t = document.querySelector('.top'), c = document.querySelector('.ctxbar'); const on = !!(t && (!c || c.getBoundingClientRect().bottom <= t.getBoundingClientRect().bottom)) && window.scrollY > 0; document.documentElement.classList.toggle('stuck', on); } catch (e) { /* ignore */ } };
  try { window.addEventListener('scroll', P.stickCheck, { passive: true }); window.addEventListener('resize', P.stickCheck); } catch (e) { /* no window */ }
  P.scrollLock = (on) => {
    const de = document.documentElement; const locked = de.classList.contains('scroll-lock');
    if (on === locked) return;
    if (on) {
      const sbw = window.innerWidth - de.clientWidth;
      de.style.setProperty('--sbw', Math.max(0, sbw) + 'px');
      de.classList.add('scroll-lock');
    } else {
      de.classList.remove('scroll-lock');
      de.style.removeProperty('--sbw');
    }
  };
  P.onRoute = () => {
    const lh = (typeof location !== 'undefined' && location.hash) || '';
    if (P.useHash || !P.cur) P.cur = lh.startsWith('#/') ? lh : lh.length > 1 ? '#/' + lh.slice(1) : '#/command';
    const R = P.parse(P.cur);
    const prevName = P.R && P.R.name;
    P.R = R; P.S.pop = null; P.S.search.open = false; P.S.ui.mnav = false;
    if (P.S.drawer && !P.S.drawer.keep) P.S.drawer = null; P.S.modal = null;
    const rc = P.routes[R.name] || {};
    const title = String(typeof rc.title === 'function' ? rc.title(R) : rc.title || '').replace(/<[^>]+>/g, '');
    const tr = P.S.trail; const last = tr[tr.length - 1];
    if (last && last.name === R.name && last.arg === R.arg) last.hash = R.hash; else if (tr.length > 1 && tr[tr.length - 2].hash === R.hash) tr.pop(); else tr.push({ name: R.name, arg: R.arg, hash: R.hash, title });
    if (tr.length > 12) tr.shift();
    // page-specific filters: park the previous page's selections, bring back this page's own
    if (P.S.fPage !== R.name) { P.savePageF(); P.loadPageF(R.name); }
    // apply geography from query (?cluster=&city=&store=) so drill-downs carry context
    ['cluster', 'city', 'store', 'cohort'].forEach((k) => { if (R.q[k] != null && R.q.apply !== '0' && (k !== 'cohort' || P.pageF(R.name).includes('cohort'))) { P.S.f[k] = P.list(R.q[k]); } });
    P.cascade();
    P.render();
    // 25 Nov user: a view switcher (map/table, segmented control, tabs) on the same page keeps the scroll position; only the view changes
    const ky = P.S.keepY; P.S.keepY = null;
    if (ky != null && prevName === R.name) { try { window.scrollTo(0, ky); requestAnimationFrame(() => window.scrollTo(0, ky)); } catch (e) { /* noop */ } }
    else { try { window.scrollTo(0, 0); } catch (e) { /* noop */ } }
  };
  try { document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a) return; if (a.closest('.cx-vsw, .in2-seg, .b2-seg, .seg, .sa-seg, [role="tablist"], [role="group"], .ts13-vw')) P.S.keepY = window.scrollY; else P.S.keepY = null; }, true); } catch (e) { /* noop */ }

  /* ================= Global actions ================= */
  P.A.go = (d) => { P.go(d.href); };
  P.A.collapse = () => { P.S.ui.collapsed = !P.S.ui.collapsed; };
  P.A.mnav = () => { P.S.ui.mnav = !P.S.ui.mnav; };
  P.A.pop = (d) => { P.S.pop = P.S.pop === d.id || !d.id ? null : d.id; P.S.popq = ''; P.keepPop = true; };
  P.I.popq = (v) => { P.S.popq = v; P.keepPop = true; };
  P.A.fset = (d) => { P.S.f[d.k] = d.v; if (d.k === 'period') P.S.f.cmp = 'prev'; if ((d.k === 'period' && d.v === 'custom') || (d.k === 'cmp' && d.v === 'date')) P.keepPop = true; else P.S.pop = null; };
  P.C.fdate = (v, el) => { P.S.f[el.dataset.k] = v; P.keepPop = true; };
  P.A.ftoggle = (d) => { const a = P.S.f[d.k]; const i = a.indexOf(d.v); if (i >= 0) a.splice(i, 1); else a.push(d.v); P.cascade(); P.resetPages(); P.keepPop = true; };
  P.A.fremove = (d) => { P.S.f[d.k] = P.S.f[d.k].filter((x) => x !== d.v); P.cascade(); P.resetPages(); };
  P.A.fclear = (d) => { P.S.f[d.k] = []; P.cascade(); P.resetPages(); P.keepPop = true; };
  P.A.fclearall = () => { P.S.lastFilters = JSON.parse(JSON.stringify(P.S.f)); const p = P.S.f.period, c = P.S.f.cmp; P.S.f = Object.assign(DEF_F(), { period: p, cmp: c }); P.S.pf[P.S.fPage] = {}; P.resetPages(); };
  P.A.pclearK = (d) => { const ks = String(d.k || '').split(',').filter(Boolean); ks.forEach((k) => { P.S.f[k] = []; const o = P.S.pf[P.S.fPage]; if (o) delete o[k]; }); P.cascade && P.cascade(); P.resetPages(); }; // 23 Dec user: Clear all clears only the filters next to it
  P.A.pclear = () => { P.rowF().forEach((k) => { P.S.f[k] = []; }); P.S.pf[P.S.fPage] = {}; P.resetPages(); };
  P.A.gclear = () => { P.S.f.period = 'mtd'; P.S.f.cmp = 'prev'; P.cascade(); P.resetPages(); };
  P.gCount = () => (P.S.f.period !== 'mtd' ? 1 : 0);
  P.A.frestore = () => { if (P.S.lastFilters) P.S.f = P.S.lastFilters; P.S.lastFilters = null; };
  P.resetPages = () => Object.values(P.S.t).forEach((t) => { t.p = 0; t.sel = []; });
  P.A.view = (d) => { const v = P.S.views.find((x) => x.id === d.id); if (!v) return; if (v.f) { P.savePageF(); P.S.f = Object.assign(DEF_F(), JSON.parse(JSON.stringify(v.f))); const vn = P.parse(v.href).name; const o = {}; P.PAGE_F_ALL.forEach((k) => { if ((v.f[k] || []).length) o[k] = v.f[k].slice(); }); P.S.pf[vn] = o; P.S.fPage = null; } P.S.pop = null; P.go(v.href); return false; };
  P.A.viewdel = (d) => { P.S.views = P.S.views.filter((v) => v.id !== d.id); P.keepPop = true; P.toast('View deleted'); };
  P.A.drawer = (d) => { P.S.drawer = Object.assign({}, d); P.S.pop = null; };
  // an order opened from another pop-up remembers it (back), so closing the order returns there
  const isOrd = (m) => !!m && (m.n === 'or2Ord' || m.n === 't3ord');
  P.A.modal = (d) => { const was = P.S.modal; P.S.modal = Object.assign({}, d); P.S.pop = null; if (isOrd(d) && was) { const b = isOrd(was) ? was.back : was; if (b) P.S.modal.back = b; } };
  P.modalBack = () => { P.S.modal = (P.S.modal && P.S.modal.back) || null; };
  P.A.close = (d) => { if (d.w === 'modal') P.modalBack(); else P.S.drawer = null; };
  P.A.toast = (d) => P.toast(d.msg);
  P.openDrawer = (n, args) => { P.S.drawer = Object.assign({ n }, args || {}); P.render(); };
  P.openModal = (n, args) => { P.S.modal = Object.assign({ n }, args || {}); P.render(); };
  P.closeModal = () => { P.S.modal = null; };
  P.closeDrawer = () => { P.S.drawer = null; };
  let tid = 1;
  P.toast = (msg, o = {}) => { const t = Object.assign({ id: tid++, msg }, o); P.S.toasts.push(t); if (P.S.toasts.length > 3) P.S.toasts.shift(); if (typeof setTimeout !== 'undefined') setTimeout(() => { P.S.toasts = P.S.toasts.filter((x) => x.id !== t.id); P.render(); }, o.ms || 4200); };
  // read form fields inside the open modal/drawer (or a selector)
  P.vals = (sel) => {
    const out = {}; if (typeof document === 'undefined' || !document.querySelectorAll) return out;
    const root = document.querySelector(sel || (P.S.modal ? '.modal' : '.drawer')) || document;
    root.querySelectorAll('[name]').forEach((el) => { if (el.type === 'checkbox') { if (el.dataset.multi) { out[el.name] = out[el.name] || []; if (el.checked) out[el.name].push(el.value); } else out[el.name] = el.checked; } else if (el.type === 'radio') { if (el.checked) out[el.name] = el.value; } else out[el.name] = el.value; });
    return out;
  };
  P.log = (what, by) => { D.audit.unshift({ at: 'Today ' + P.clock(), by: by || D.manager.name, what }); };
  let mins = 0; P.clock = () => { mins++; const t = D.nowMin + Math.floor(mins / 3); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };

  /* ================= Shared domain operations ================= */
  P.setAlert = (id, status, note) => {
    const a = D.alerts.find((x) => x.id === id); if (!a) return;
    const prev = a.status; a.status = status; a.history.push({ at: 'Today ' + P.clock(), by: D.manager.name, note: status + (note ? ' — ' + note : '') });
    if (status === 'Escalated') a.owner = D.manager.reportsTo.name + ' (VP)';
    P.log(status + ' alert ' + id + ' · ' + a.title);
    return prev;
  };
  P.sendNudge = (o) => {
    const n = { id: 'NU-' + (5401 + D.nudges.length + 100), text: o.text, source: o.source || 'Manual', se: o.ses && o.ses.length === 1 ? o.ses[0] : null, audience: o.audience || (o.ses && o.ses.length === 1 ? D.seById[o.ses[0]].name : (o.ses || []).length + ' SEs'), count: (o.ses || []).length || o.count || 1, sentAgo: 0, pri: o.pri || 'Medium', status: 'Sent', outcome: null, rule: null, by: D.manager.name, ack: !!o.ack, alert: o.alert || null, schedule: o.schedule || null };
    D.nudges.unshift(n); P.log('Sent nudge “' + o.text.slice(0, 40) + '” to ' + n.audience);
    return n;
  };
  P.addTask = (o) => { const t = { id: 'TK-' + (2201 + D.tasks.length + 50), title: o.title, se: o.se, due: o.due || 'Today', status: 'Open', from: D.manager.name, created: 'just now', outcome: null, mech: o.mech || null, alert: o.alert || null }; D.tasks.unshift(t); P.log('Assigned task “' + o.title + '” to ' + D.seById[o.se].name); return t; };

  /* ---------- Shared modals: nudge, broadcast, task, message, call, confirm, saveView ---------- */
  const seOptions = (sel) => P.ses().slice().sort(P.by('name')).map((s) => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${esc(s.name)} · ${s.id} · ${esc(P.storeName(s.store))}</option>`).join('');
  const phonePreview = (txt, pri) => `<div class="phone"><div class="scr"><div class="xs" style="opacity:.8;text-align:center;margin-bottom:10px">15:51 · Tue 10 Nov</div><div class="ntf"><img src="assets/partnr-mark.png" alt=""><div><b>Partnr Sales${pri === 'High' ? ' · Important' : ''}</b><div id="nprev">${esc(txt || 'Your message appears here')}</div><div class="faint xs mt4">From ${esc(D.manager.name)} · Tap to respond</div></div></div></div></div>`;
  P.modals.nudge = (m) => {
    const ids = P.list(m.ses || m.ids || m.se);
    const many = ids.length > 1;
    const s0 = ids.length === 1 ? D.seById[ids[0]] : null;
    const sug = m.text || (s0 ? (D.beats[s0.id] && D.beats[s0.id].visits.length ? `Will you finish all ${D.beats[s0.id].visits.length} visits today?` : 'Please check in and share your plan for today') : '');
    return {
      title: many ? `Send nudge to ${ids.length} SEs` : 'Send nudge', sub: 'Sent on WhatsApp in one click. The AI drafts the message; every send is logged.', wide: true,
      body: `<div class="grid g-32" style="gap:20px"><div class="form">
        ${many ? `<div class="fld"><span class="lb">Recipients</span><div class="tag-list">${ids.slice(0, 8).map((i) => P.badge(esc(D.seById[i].name), 'info')).join('')}${ids.length > 8 ? P.badge('+' + (ids.length - 8) + ' more') : ''}</div><span class="hint">Only SEs in your scope are included.</span></div>` : `<div class="fld"><label for="n-se">Sales Executive</label><select class="inp" id="n-se" name="se">${seOptions(s0 && s0.id)}</select></div>`}
        <div class="fld"><label for="n-t">Message</label><textarea class="inp" id="n-t" name="text" data-in="nprev" maxlength="160">${esc(sug)}</textarea><span class="hint">Keep it short and actionable. 160 characters max.</span></div>
        <div class="fld"><span class="lb">Quick templates</span><div class="tag-list">${['Please acknowledge today’s beat plan', 'Call me when free', 'Push Partnr 20W40 switch today', 'Win-back offer live: 7% off up to ₹300 on ₹1,500+'].map((t) => `<button type="button" class="btn xs" data-act="ntpl" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>
        <div class="two"><div class="fld"><label for="n-p">Priority</label><select class="inp" id="n-p" name="pri"><option>Medium</option><option ${m.pri === 'High' ? 'selected' : ''}>High</option><option>Low</option></select></div>
        <div class="fld"><label for="n-w">When</label><select class="inp" id="n-w" name="when"><option value="">Send now</option><option>Today 13:00</option><option>Tomorrow 08:30</option></select></div></div>
        <label class="row small"><input type="checkbox" name="ack" checked> Ask SE to acknowledge</label>
        ${m.alert ? `<div class="note">${P.ic('link').replace('<svg ', '<svg style="width:13px;height:13px" ')} Linked to alert ${esc(m.alert)} — outcome will be tracked there</div>` : ''}
        <div class="note">${P.permBadge('nudge')} Max ${NCAP} nudges per SE per day · same-topic repeats within ${NDEDUP_H} h are skipped</div>
      </div><div>${phonePreview(sug, m.pri)}</div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="nudgeSend" data-ids="${esc(ids.join(','))}" data-alert="${esc(m.alert || '')}">${P.ic('send')}Send nudge</button>`,
    };
  };
  // 17 Nov audit — dedup + frequency cap, enforced on every nudge / broadcast send
  const NDEDUP_H = 24, NCAP = 3;
  const nTopic = (t) => String(t || '').toLowerCase().replace(/^(reminder|follow-up overdue|about):\s*/, '').replace(/[^a-z0-9]/g, '').slice(0, 40);
  const nTo = (n, id) => n.se === id || (n.ses || []).includes(id);
  P.nudgeGate = (ids, text) => { const tp = nTopic(text); const ok = [], dup = [], cap = [];
    ids.forEach((id) => { const mine = D.nudges.filter((n) => nTo(n, id) && n.source !== 'Call' && !(n.schedule && n.sentAgo <= 0));
      if (mine.some((n) => n.sentAgo <= NDEDUP_H * 60 && nTopic(n.text) === tp)) dup.push(id);
      else if (mine.filter((n) => (n.source === 'Manual' || n.source === 'Broadcast') && n.sentAgo <= D.nowMin).length >= NCAP) cap.push(id);
      else ok.push(id); });
    return { ok, dup, cap }; };
  const gateL = (g) => [g.dup.length ? g.dup.length + ' skipped (already nudged)' : '', g.cap.length ? g.cap.length + ' skipped (daily cap of ' + NCAP + ')' : ''].filter(Boolean).join(' · ');
  /* 22 Dec user: Broadcast. Pick who it goes to (all SEs, a city, a dark store, a cohort, behind pace, gate at risk); no phone mockup; one plain note */
  const BC_DEF = 'Win-back offer live: 7% off, up to ₹300, on ₹1,500+. Valid till 30 Nov.';
  /* 22 Dec user: Broadcast. Pick any mix of cities, dark stores and SEs (multi-select menus, each narrowing the next; every SE ticked, untick any).
     When: Send now, or Schedule with a date and a time. */
  const bcIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const bcB = (m) => { m.city = m.city || []; m.store = m.store || []; m.off = m.off || {}; return m; };
  const bcOpts = (m) => { const all = P.ses(); bcB(m);
    const inC = all.filter((s) => !m.city.length || m.city.includes(s.city));
    const city = [...new Set(all.map((s) => s.city).filter(Boolean))].map((id) => [id, (D.cityById[id] || {}).name || id, all.filter((s) => s.city === id).length]).sort((x, y) => x[1].localeCompare(y[1]));
    const store = [...new Set(inC.map((s) => s.store).filter(Boolean))].map((id) => [id, (P.storeName ? P.storeName(id) : id).replace(/ \(.*\)$/, ''), inC.filter((s) => s.store === id).length]).sort((x, y) => x[1].localeCompare(y[1]));
    const pool = inC.filter((s) => !m.store.length || m.store.includes(s.store)).sort((x, y) => x.name.localeCompare(y.name));
    return { all, city, store, pool, list: pool.filter((s) => !m.off[s.id]) }; };
  const bcSes = (m) => bcOpts(m).list;
  P.A.bcDd = (d) => { const m = P.S.modal; if (m) m.dd = m.dd === d.k ? null : d.k; };
  P.C.bcTog = (v, el) => { const m = P.S.modal; if (!m) return; bcB(m); const k = el.dataset.k, id = el.dataset.id;
    if (k === 'se') { if (v) delete m.off[id]; else m.off[id] = 1; return; }
    m[k] = v ? [...new Set(m[k].concat(id))] : m[k].filter((x) => x !== id);
    if (k === 'city') { const ok = new Set(bcOpts(m).store.map((x) => x[0])); m.store = m.store.filter((x) => ok.has(x)); } };
  P.A.bcClr = (d) => { const m = P.S.modal; if (!m) return; bcB(m); if (d.k === 'se') { const O = bcOpts(m); if (d.v === 'all') m.off = {}; else O.pool.forEach((s) => { m.off[s.id] = 1; }); } else { m[d.k] = []; if (d.k === 'city') m.store = []; } };
  P.I.bcQ = (v, el) => { const q = String(v || '').toLowerCase().trim(); const box = el.closest('.bc-menu'); if (box) box.querySelectorAll('.bc-opt').forEach((l) => { l.style.display = !q || l.textContent.toLowerCase().includes(q) ? '' : 'none'; }); return false; };
  P.A.bcWhen = (d) => { const m = P.S.modal; if (m) { m.when = d.v; m.dd = null; } };
  P.C.bcAt = (v, el) => { const m = P.S.modal; if (m) m[el.dataset.k] = v; return false; };
  P.I.bcText = (v) => { if (P.S.modal) P.S.modal.text = v; return false; };
  P.modals.broadcast = (m) => {
    bcB(m); const O = bcOpts(m); const dd = m.dd || null; const today = bcIso(D.now || new Date());
    const val = (k, opts) => { const sel = m[k]; if (!sel.length) return k === 'city' ? 'All cities' : 'All dark stores'; const nm = (opts.find((o) => o[0] === sel[0]) || [0, sel[0]])[1]; return sel.length > 1 ? `${nm} +${sel.length - 1}` : nm; };
    const seVal = O.list.length === O.pool.length ? `All ${O.pool.length} SEs` : `${O.list.length} of ${O.pool.length} SEs`;
    const opt = (k, id, label, sub, on, photo) => `<label class="bc-opt${on ? ' on' : ''}"><input type="checkbox" ${on ? 'checked' : ''} data-ch="bcTog" data-k="${k}" data-id="${esc(id)}">${photo != null ? P.av(label, photo, 'xs') : ''}<span>${esc(label)}</span><small>${esc(sub)}</small></label>`;
    const menu = (k, items, foot) => `<div class="bc-menu" role="listbox" aria-multiselectable="true">${items.length >= 8 ? `<label class="bc-q">${P.ic('search')}<input type="search" placeholder="Search" data-in="bcQ" autocomplete="off" aria-label="Search"></label>` : ''}<div class="bc-opts">${items.join('') || '<div class="bc-none">Nothing to pick in this selection</div>'}</div><div class="bc-mf">${foot}<span class="sp"></span><button type="button" class="btn sm" data-act="bcDd" data-k="${k}">Done</button></div></div>`;
    const field = (k, label, value, items, foot) => `<div class="fld bc-f${dd === k ? ' open' : ''}"><label>${label}</label><button type="button" class="inp bc-dd" data-act="bcDd" data-k="${k}" aria-haspopup="listbox" aria-expanded="${dd === k}"><span>${esc(value)}</span>${P.ic('down')}</button>${dd === k ? menu(k, items, foot) : ''}</div>`;
    const cityF = field('city', 'Cities', val('city', O.city), O.city.map(([id, l, n]) => opt('city', id, l, `${n} SE${n === 1 ? '' : 's'}`, m.city.includes(id))), `<button type="button" class="linkbtn" data-act="bcClr" data-k="city">Clear</button>`);
    const storeF = field('store', 'Dark stores', val('store', O.store), O.store.map(([id, l, n]) => opt('store', id, l, `${n} SE${n === 1 ? '' : 's'}`, m.store.includes(id))), `<button type="button" class="linkbtn" data-act="bcClr" data-k="store">Clear</button>`);
    const seF = field('se', 'SEs', seVal, O.pool.map((s) => opt('se', s.id, s.name, s.att && s.att.status === 'leave' ? 'On leave' : (P.storeName ? P.storeName(s.store) : s.store).replace(/ \(.*\)$/, ''), !m.off[s.id], s.photo)), O.list.length === O.pool.length ? `<button type="button" class="linkbtn" data-act="bcClr" data-k="se" data-v="none">Clear all</button>` : `<button type="button" class="linkbtn" data-act="bcClr" data-k="se" data-v="all">Select all</button>`);
    const sch = m.when === 'later';
    const seg = `<div class="pseg bc-seg" role="tablist" aria-label="When">${[['now', 'Send now'], ['later', 'Schedule']].map(([k, l]) => `<button type="button" role="tab" aria-selected="${(k === 'later') === sch}" class="${(k === 'later') === sch ? 'on' : ''}" data-act="bcWhen" data-v="${k}">${l}</button>`).join('')}</div>`;
    const at = sch ? `<div class="two bc-at"><div class="fld"><label for="b-d">Date</label><input type="date" class="inp" id="b-d" name="date" data-ch="bcAt" data-k="date" min="${today}" value="${esc(m.date || today)}"></div><div class="fld"><label for="b-h">Time</label><input type="time" class="inp" id="b-h" name="time" data-ch="bcAt" data-k="time" value="${esc(m.time || '17:00')}"></div></div>` : '';
    return {
      title: 'Broadcast to SEs', sub: 'One message to many SEs, sent to their Partnr Sales app.',
      body: `<div class="form bc-form">
        <div class="bc-to">${cityF}${storeF}${seF}</div>
        <div class="fld"><label for="b-t">Message</label><textarea class="inp" id="b-t" name="text" data-in="bcText" maxlength="160">${esc(m.text != null ? m.text : BC_DEF)}</textarea><span class="hint">Goes to ${O.list.length} SE${O.list.length === 1 ? '' : 's'}. SEs already nudged on the same topic today are skipped.</span></div>
        <div class="fld"><label>When</label>${seg}</div>${at}
      </div>`,
      foot: `<span class="sp"></span><button class="btn primary" data-act="broadcastSend" ${O.list.length ? '' : 'disabled'}>${P.ic('megaphone')}${sch ? 'Schedule broadcast' : 'Send broadcast'}</button>`,
    };
  };
  P.I.nprev = (v) => { const el = typeof document !== 'undefined' && document.getElementById('nprev'); if (el) el.textContent = v || 'Your message appears here'; return false; };
  P.A.ntpl = (d) => { const el = document.getElementById('n-t'); if (el) { el.value = d.v; P.I.nprev(d.v); } return false; };
  P.A.nudgeSend = (d) => {
    const v = P.vals('.modal'); const ids = P.list(d.ids).length > 1 ? P.list(d.ids) : [v.se || P.list(d.ids)[0]].filter(Boolean);
    if (!v.text && typeof document !== 'undefined' && document.querySelector) { const el = document.getElementById('n-t'); if (el) { el.classList.add('err'); P.toast('Add a message first', { err: 1 }); return false; } }
    const g = P.nudgeGate(ids, v.text || 'Please check today’s plan'); const sk = gateL(g);
    if (!g.ok.length) { P.toast('Nothing sent · ' + sk, { err: 1 }); return false; }
    const n = P.sendNudge({ text: v.text || 'Please check today’s plan', ses: g.ok, pri: v.pri, ack: v.ack, alert: d.alert || null, schedule: v.when || null }); if (g.ok.length > 1) n.ses = g.ok;
    if (d.alert) { const a = D.alerts.find((x) => x.id === d.alert); if (a && a.status === 'New') P.setAlert(a.id, 'In progress', 'Nudge sent'); }
    P.S.modal = null; P.toast((v.when ? 'Nudge scheduled · ' + v.when : 'Nudge sent to ' + n.audience) + (sk ? ' · ' + sk : ''), { link: ['View', '#/nudges?tab=history'] });
  };
  P.A.broadcastSend = () => {
    const m = bcB(P.S.modal || {}); const v = P.vals('.modal'); const ses = bcSes(m); const text = v.text || m.text || BC_DEF;
    if (!ses.length) { P.toast('Pick at least one SE', { err: 1 }); return false; }
    const g = P.nudgeGate(ses.map((s) => s.id), text); const sk = gateL(g);
    if (!g.ok.length) { P.toast('Nothing sent · ' + sk, { err: 1 }); return false; }
    const O = bcOpts(m); const nm = (k, opts) => m[k].map((id) => (opts.find((o) => o[0] === id) || [0, id])[1]).join(', ');
    const aud = O.list.length < O.pool.length ? 'Selected SEs' : m.store.length ? nm('store', O.store) : m.city.length ? nm('city', O.city) : 'All SEs';
    let when = null; if (m.when === 'later') { const d = m.date || bcIso(D.now || new Date()); const t = m.time || '17:00'; const dt = new Date(d + 'T00:00'); when = `${dt.getDate()} ${dt.toLocaleString('en-GB', { month: 'short' })}, ${t}`; }
    const n = P.sendNudge({ text, ses: g.ok, source: 'Broadcast', audience: aud + ' (' + g.ok.length + ')', pri: 'Medium', schedule: when }); n.ses = g.ok; n.ack = false;
    P.S.modal = null; P.toast((when ? `Broadcast scheduled for ${when} · ` : 'Broadcast sent to ') + g.ok.length + ' SEs' + (sk ? ' · ' + sk : ''), { link: ['View', '#/nudges?tab=history'] });
  };
  P.modals.task = (m) => {
    const ids = P.list(m.ses || m.ids || m.se);
    return {
      title: ids.length > 1 ? `Assign task to ${ids.length} SEs` : 'Assign task', sub: 'The SE sees this in their app and can acknowledge and complete it.',
      body: `<div class="form">${ids.length > 1 ? `<div class="tag-list">${ids.slice(0, 10).map((i) => P.badge(esc(D.seById[i].name), 'info')).join('')}</div>` : `<div class="fld"><label for="t-se">Sales Executive</label><select class="inp" id="t-se" name="se">${seOptions(ids[0])}</select></div>`}
        <div class="fld"><label for="t-t">Task</label><input class="inp" id="t-t" name="title" value="${esc(m.title || (m.mech ? 'Visit ' + D.mechById[m.mech].name + ' today' : ''))}" placeholder="e.g. Visit Krishna Motors with the win-back offer"></div>
        ${m.mech ? `<div class="note">${P.ic('wrench').replace('<svg ', '<svg style="width:13px;height:13px" ')} Linked mechanic: ${esc(D.mechById[m.mech].name)}</div>` : ''}
        <div class="two"><div class="fld"><label for="t-d">Due</label><select class="inp" id="t-d" name="due"><option>Today</option><option>Tomorrow</option><option>This week</option></select></div><div class="fld"><label for="t-p">Priority</label><select class="inp" id="t-p" name="pri"><option>Medium</option><option>High</option><option>Low</option></select></div></div>
</div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="taskSave" data-ids="${esc(ids.join(','))}" data-mech="${esc(m.mech || '')}" data-alert="${esc(m.alert || '')}">${P.ic('check')}Assign task</button>`,
    };
  };
  P.A.taskSave = (d) => {
    const v = P.vals('.modal'); const ids = P.list(d.ids).length > 1 ? P.list(d.ids) : [v.se || P.list(d.ids)[0]].filter(Boolean);
    if (!ids.length) { P.toast('Choose an SE', { err: 1 }); return; }
    const title = v.title || (d.mech ? 'Visit ' + D.mechById[d.mech].name : 'Follow up');
    ids.forEach((id) => P.addTask({ title, se: id, due: v.due, mech: d.mech || null, alert: d.alert || null }));
    if (d.alert) { const a = D.alerts.find((x) => x.id === d.alert); if (a && a.status === 'New') P.setAlert(a.id, 'In progress', 'Task assigned'); }
    P.S.modal = null; P.toast(ids.length > 1 ? `Task assigned to ${ids.length} SEs` : 'Task assigned to ' + D.seById[ids[0]].name, { link: ['View', '#/actions?tab=tasks'] });
  };
  P.addBeatVisit = (seId, mechId, why) => {
    const b = D.beats[seId]; const m = D.mechById[mechId]; if (!b || !m) return null;
    if (b.visits.some((v) => v.mech === mechId && v.status !== 'missed')) return null;
    const last = b.visits[b.visits.length - 1]; const t = last ? last.tMin + 40 : 11 * 60;
    const v = { id: 'BV-' + seId.slice(3) + '-M' + (b.visits.length + 1), mech: mechId, type: m.opp || 'repeat', prio: 'High', time: String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'), tMin: t, objective: D.oppLabels[m.opp] || 'Manager priority', products: ['P-OIL-SN5', 'P-OF'], expected: m.oppValue || m.aov, status: 'planned', why: why || 'Added by Manager', source: 'Manager', rec: 'accepted' };
    b.visits.push(v); b.version++; b.history.push({ v: b.version, at: P.clock(), by: D.manager.name, note: 'Added ' + m.name });
    if (b.status === 'published') b.ack = false;
    return v;
  };
  P.modals.message = (m) => {
    const s = D.seById[m.se];
    return { title: 'Message ' + esc(s.name), sub: 'Sent to the SE app inbox and WhatsApp (where enabled).', body: `<div class="form"><div class="fld"><label for="m-t">Message</label><textarea class="inp" id="m-t" name="text">${esc(m.text || '')}</textarea></div><div class="note">Messages are logged in the SE's activity history.</div></div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="msgSend" data-se="${s.id}" data-alert="${esc(m.alert || '')}">${P.ic('msg')}Send</button>` };
  };
  P.A.msgSend = (d) => { const v = P.vals('.modal'); P.sendNudge({ text: v.text || 'Message from Manager', ses: [d.se], source: 'Manual', pri: 'Medium', alert: d.alert || null }); if (d.alert) { const a = D.alerts.find((x) => x.id === d.alert); if (a && a.status === 'New') P.setAlert(a.id, 'In progress', 'Messaged SE'); } P.S.modal = null; P.toast('Message sent to ' + D.seById[d.se].name); };
  P.modals.call = (m) => {
    const s = D.seById[m.se];
    return { title: 'Call ' + esc(s.name), sub: s.phone + ' · ' + P.ATT[s.att.status][0] + ' · ' + P.ACT[s.act.status][0], body: `<div class="row gap12" style="padding:6px 0">${P.av(s.name, s.photo, 'lg')}<div><b style="font-size:16px">${esc(s.phone)}</b><div class="muted small">Calls are placed from your phone. Log the outcome below.</div></div></div>
      <div class="fld"><span class="lb">Outcome</span><div class="radio-cards">${['Reached — on track', 'Reached — needs help', 'No answer', 'Will call back'].map((o, i) => `<label><input type="radio" name="out" value="${o}" ${i ? '' : 'checked'}><span>${o}</span></label>`).join('')}</div></div>
      <div class="fld"><label for="c-n">Note</label><input class="inp" id="c-n" name="note" placeholder="Optional"></div>`, foot: `<a class="btn" href="tel:${s.phone.replace(/\s/g, '')}">${P.ic('phone')}Dial</a><span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="callLog" data-se="${s.id}" data-alert="${esc(m.alert || '')}">Log call</button>` };
  };
  P.A.callLog = (d) => { const v = P.vals('.modal'); P.log('Called ' + D.seById[d.se].name + ' · ' + (v.out || 'Reached')); D.nudges.unshift({ id: 'NU-C' + D.nudges.length, text: 'Manager call · ' + (v.out || 'Reached') + (v.note ? ' — ' + v.note : ''), source: 'Call', se: d.se, audience: D.seById[d.se].name, count: 1, sentAgo: 0, pri: 'Medium', status: 'Completed', outcome: v.out || 'Reached', by: D.manager.name }); if (d.alert) { const a = D.alerts.find((x) => x.id === d.alert); if (a && a.status === 'New') P.setAlert(a.id, 'Acknowledged', 'Called SE · ' + (v.out || '')); } P.S.modal = null; P.toast('Call logged'); };
  P.modals.confirm = (m) => ({ title: esc(m.title || 'Are you sure?'), body: `<p style="margin:0">${esc(m.msg || '')}</p>${m.note ? `<div class="note mt8">${esc(m.note)}</div>` : ''}${m.reason ? `<div class="fld mt12"><label for="cf-r">Reason</label><input class="inp" id="cf-r" name="reason" placeholder="Required"></div>` : ''}`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn ${m.danger ? 'danger fill' : 'primary'}" data-act="${esc(m.ok)}" ${P.attr(JSON.parse(m.okargs || '{}'))}>${esc(m.okl || 'Confirm')}</button>` });
  P.modals.saveView = () => ({ title: 'Save current view', sub: 'Saves this page with its filters so you can return to it.', body: `<div class="form"><div class="fld"><label for="sv-n">Name</label><input class="inp" id="sv-n" name="name" placeholder="e.g. Gurgaon — behind target"></div><div class="note">${esc(P.R.hash)} · ${P.filterCount()} filters · ${esc(P.per().label)}</div></div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="viewSave">${P.ic('save')}Save view</button>` });
  P.A.viewSave = () => { const v = P.vals('.modal'); P.S.views.push({ id: 'u' + Date.now(), name: v.name || 'My view ' + (P.S.views.length + 1), href: P.R.hash, f: JSON.parse(JSON.stringify(P.S.f)) }); P.S.modal = null; P.toast('View saved'); };
  P.A.nudge = (d) => { P.S.modal = Object.assign({ n: 'nudge' }, d); };
  P.A.task = (d) => { P.S.modal = Object.assign({ n: 'task' }, d); };
  P.A.message = (d) => { P.S.modal = Object.assign({ n: 'message' }, d); };
  P.A.call = (d) => { P.S.modal = Object.assign({ n: 'call' }, d); };

  /* ---------- Shared drawers: advanced filters (22 Dec user: the Data freshness drawer is removed; "Updated 15:50" is plain text) ---------- */

  /* ================= Phase 1 · Config registry (every unconfirmed value is a setting) ================= */
  const cfgItem = (id, group, label, value, type, o = {}) => Object.assign({ id, group, label, value, type, owner: 'Central', illustrative: true, effective: 'W46', history: [{ value, week: 'W46', reason: 'Initial value (illustrative)', by: 'System', at: '1 Nov' }] }, o);
  P.CFG = {};
  [
    cfgItem('bucket_red_below', 'Performance buckets', 'Far behind below (% of pace)', 0.70, 'pct'),
    cfgItem('bucket_green_from', 'Performance buckets', 'On track from (% of pace)', 1.00, 'pct'),
    cfgItem('new_spoc_days', 'Performance buckets', 'New SE: tenure under (days)', 60, 'num', { unit: 'days' }),
    cfgItem('new_book_below', 'Performance buckets', 'New SE: book under (customers)', 40, 'num', { unit: 'customers' }),
    cfgItem('leaderboard_rule', 'Performance buckets', 'Leaderboard rule', 'pace', 'select', { options: [['pace', 'Month pace'], ['gmv', 'GMV'], ['partnr', 'Partnr GMV']] }),
    cfgItem('week_len', 'Targets', 'Week length', 7, 'select', { unconfirmed: true, options: [[7, '7 days'], [8, '8 days']], note: 'Client to confirm 7 or 8' }),
    cfgItem('derived_target_formula', 'Targets', 'Derived target formula', '110% of best recent month; floor = last month; new-SE ramp', 'text'),
    cfgItem('kam_threshold', 'Orders', 'KAM order above (₹)', 50000, 'num', { unit: '₹' }),
    cfgItem('qualifying_min', 'Orders', 'Qualifying order (OPD) from (₹)', 1500, 'num', { unit: '₹' }),
    cfgItem('today_orders_goal', 'Orders', 'Daily orders goal per SE', 8, 'num'),
    cfgItem('sell_next_pct', 'Customers', '"What to sell next": bought by at least (% of store customers)', 0.3, 'pct'),
    cfgItem('yellow_gate_pct', 'Incentives', 'Yellow gate: new + reactivated customers', 0.8, 'select', { unconfirmed: true, options: [[0.8, '80% (October tracker)'], [0.9, '90% (November PULSE)']] }),
    cfgItem('ft_incentive', 'Incentives', 'First-time customer incentive', 'tracker', 'select', { unconfirmed: true, options: [['tracker', '₹3,500 on reaching the new-customer target (tracker)'], ['per', '₹150 each']] }),
    cfgItem('partnr_slabs', 'Incentives', 'Partnr component slabs', 'tracker', 'select', { unconfirmed: true, options: [['tracker', '₹3,200 / ₹4,800 (tracker)'], ['milestones', '100% / 120% milestones']] }),
    cfgItem('order_slabs', 'Incentives', 'Order incentive slabs', '₹20/₹50/₹100 at ₹1.5k/₹3k/₹5k', 'text'),
    cfgItem('fair_workday_orders', 'Incentives', 'Fair workday: orders per day', 8, 'num'),
    cfgItem('fair_workday_days_pct', 'Incentives', 'Fair workday: share of days needed', 0.6, 'pct'),
    cfgItem('fair_workday_cut_pct', 'Incentives', 'Fair workday: payout cut if missed', 0.25, 'pct'),
    cfgItem('complaints_edit', 'Permissions', 'CM can edit complaints', false, 'bool', { unconfirmed: true, note: 'Complaints are handled centrally' }),
    cfgItem('system_nudges', 'Nudges', 'System nudges', 'auto', 'select', { note: 'Client, 12 Nov: rule nudges go to the SE automatically; the CM sees a digest', options: [['suggest', 'Suggest — CM reviews before sending'], ['auto', 'Send automatically']] }),
    cfgItem('esc_absent_days', 'Escalations', 'Absent without informing, escalate after (days)', 3, 'num', { unit: 'd', note: 'Client, 12 Nov: 3–4 days' }),
    cfgItem('esc_mid_pct', 'Escalations', 'Expected share of month target by the 15th', 0.5, 'pct', { note: 'Client, 12 Nov: escalate when far below (e.g. 10% vs 50%)' }),
    cfgItem('esc_burst_orders', 'Escalations', 'Order burst: orders', 10, 'num', { note: 'Client, 12 Nov: 10–20 orders in 5 min' }),
    cfgItem('esc_burst_min', 'Escalations', 'Order burst: within (minutes)', 5, 'num', { unit: 'min' }),
    cfgItem('esc_cancel_pct', 'Escalations', 'Escalate an SE when their cancellation rate (7 days) is above', 0.1, 'pct', { unconfirmed: true, note: 'Client, 13 Nov: a rate per SE, like returns; exact % not given' }),
    cfgItem('esc_cancel_n', 'Escalations', 'Repeated cancellations in 7 days', 5, 'num', { unconfirmed: true, note: '5, not 3: at 3 about a quarter of the sample team is flagged' }),
    cfgItem('min_visits_day', 'Field rules', 'Minimum visits per day', 15, 'num', { note: 'Client, 12 Nov: 15 minimum, 20 decent, 30 capacity' }),
    cfgItem('min_visit_new', 'Field rules', 'Minimum visit · never ordered (min)', 20, 'num', { unit: 'min' }),
    cfgItem('min_visit_early', 'Field rules', 'Minimum visit · under 4 orders (min)', 10, 'num', { unit: 'min' }),
    cfgItem('min_visit_regular', 'Field rules', 'Minimum visit · regular (min)', 5, 'num', { unit: 'min' }),
    cfgItem('asm_edit_templates', 'Permissions', 'CM can edit templates & nudge rules', false, 'bool', { unconfirmed: true }),
    cfgItem('nudge_rate_limit', 'Nudges', 'Manual nudges per SE per day', 3, 'num'),
    cfgItem('alert_expiry_h', 'Nudges', 'Alert expiry (hours)', 24, 'num', { unit: 'h' }),
    cfgItem('approval_sla_h', 'Approvals', 'Approval SLA (hours)', 4, 'num', { unit: 'h' }),
    cfgItem('reporting_time', 'Field rules', 'Reporting time', '10:30', 'time', { note: 'Client, 12 Nov: SE check-ins happen 9:30 to 10:30; late after 10:30 (24 Nov: shown as 10:30 everywhere, no grace)' }),
    cfgItem('late_first_visit', 'Field rules', 'Late first visit after', '12:00', 'time'),
    cfgItem('short_visit', 'Field rules', 'Short visit', 'lt5m', 'select', { unconfirmed: true, options: [['lt60s', 'Under 60 seconds'], ['lt5m', 'Under 5 minutes']] }),
    cfgItem('journey_gap_min', 'Field rules', 'Journey gap (minutes)', 45, 'num', { unit: 'min' }),
    cfgItem('no_work_escalate_h', 'Field rules', 'No work escalates after (hours)', 4, 'num', { unit: 'h' }),
    cfgItem('no_call_h', 'Field rules', 'No call for (hours)', 3, 'num', { unit: 'h' }),
    cfgItem('zero_orders_after', 'Field rules', 'Zero orders after', '14:00', 'time'),
    cfgItem('driveby_pct', 'Field rules', 'Drive-by visits share', 0.2, 'pct'),
    cfgItem('geofence_m', 'Field rules', 'Geofence (metres)', 100, 'num', { unit: 'm' }),
    cfgItem('dormant_book_pct', 'Customer rules', 'Dormant book share', 0.3, 'pct'),
    cfgItem('high_returns_pct', 'Customer rules', 'High returns (% of GMV)', 0.05, 'pct'),
    cfgItem('inactive_days', 'Customer rules', 'Inactive after (days without order)', 60, 'num', { unit: 'days', note: 'Client-confirmed 13 Nov 2026: no order in 60 days' }),
    cfgItem('new_max_orders', 'Customer rules', 'Counts as a new customer up to (orders)', 4, 'num', { unit: 'orders', note: 'Client-confirmed 13 Nov 2026' }),
    cfgItem('attr_visit_h', 'Order attribution', 'Order counts as SE-influenced within (hours) of a visit', 24, 'num', { unit: 'h', note: 'Client-confirmed 13 Nov 2026' }),
    cfgItem('attr_call_h', 'Order attribution', 'Order counts as SE-influenced within (hours) of an SE call', 3, 'num', { unit: 'h', note: 'Client-confirmed 13 Nov 2026 (2–3 h)' }),
    cfgItem('high_returns_se', 'Escalation rules', 'Escalate an SE when their return rate is above', 0.1, 'pct', { note: 'Client-confirmed 13 Nov 2026' }),
    cfgItem('idle_sys_h', 'Escalation rules', 'System nudges the SE after no visit for (hours)', 2, 'num', { unit: 'h', note: 'Client-confirmed 13 Nov 2026' }),
    cfgItem('idle_cm_h', 'Escalation rules', 'Escalate to the CM after no visit for (hours, after the system nudge)', 4, 'num', { unit: 'h', note: 'Client-confirmed 13 Nov 2026 (3–4 h)' }),
    cfgItem('pip_pct', 'Escalation rules', 'Below target line for performance flags', 0.8, 'pct', { note: 'Client-confirmed 13 Nov 2026' }),
    cfgItem('pip_flag_wk', 'Escalation rules', 'First flag after weeks below the line', 2, 'num', { unit: 'weeks', note: 'Client-confirmed 13 Nov 2026' }),
    cfgItem('pip_act_wk', 'Escalation rules', 'Performance plan decision after weeks below the line', 4, 'num', { unit: 'weeks', note: 'Client-confirmed 13 Nov 2026 (over a month)' }),
    cfgItem('tgt_buffer', 'Targets', 'SE targets add up to the store target plus', 0.15, 'pct', { note: 'Client-confirmed 13 Nov 2026 (15–20%)' }),
  ].forEach((c) => { P.CFG[c.id] = c; });
  P.cfg = (id) => (P.CFG[id] ? P.CFG[id].value : undefined);
  P.setCfg = (id, value, o = {}) => {
    const c = P.CFG[id]; if (!c) return false;
    if (!o.reason || !String(o.reason).trim()) { P.toast('Add a reason before changing a setting', { err: 1 }); return false; }
    if (c.type === 'num' || c.type === 'pct' || (c.type === 'select' && typeof c.value === 'number')) value = +value;
    if (c.type === 'bool') value = value === true || value === 'true';
    c.history.push({ value, week: o.week || 'W47', reason: o.reason, by: D.manager.name, at: 'Today ' + P.clock() });
    c.value = value; c.effective = o.week || 'W47';
    P.log('Changed setting “' + c.label + '” to ' + P.cfgFmt(id) + ' · ' + o.reason);
    P.recompute(); return true;
  };
  P.cfgFmt = (id, v) => { const c = P.CFG[id]; v = v === undefined ? c.value : v; if (c.type === 'pct') return P.pct(v); if (c.type === 'bool') return v ? 'Yes' : 'No'; if (c.options) { const o = c.options.find((x) => String(x[0]) === String(v)); if (o) return o[1]; } return (c.unit === '₹' ? '₹' + P.num(v) : v + (c.unit && c.unit !== '₹' ? ' ' + c.unit : '')); };
  P.cfgBadge = (id) => { const c = P.CFG[id]; if (!c) return ''; return c.unconfirmed ? `<span class="illus unc" title="${esc(c.label + ': ' + P.cfgFmt(id) + ' — awaiting client decision' + (c.note ? ' · ' + c.note : ''))}">Unconfirmed</span>` : P.illus(); };

  /* ================= Phase 1 · RAG scale (one scale everywhere) ================= */
  P.rag = (pct) => (pct == null || !isFinite(pct) ? 'yellow' : pct < P.cfg('bucket_red_below') ? 'red' : pct >= P.cfg('bucket_green_from') ? 'green' : 'yellow');
  P.ragTone = (pct) => ({ red: 'crit', yellow: 'warn', green: 'pos' }[P.rag(pct)]);
  P.ragBar = (pct) => ({ red: 'red', yellow: 'orange', green: 'green' }[P.rag(pct)]);
  P.ragColor = (pct) => ({ red: 'var(--red-600)', yellow: '#e8833a', green: 'var(--green)' }[P.rag(pct)]);
  P.ragB = (pct, label) => P.badge(label || P.pct(pct), P.ragTone(pct));

  /* ================= Phase 1 · Performance buckets ================= */
  P.bucketRule = (b) => ({ red: `Below ${P.pct(P.cfg('bucket_red_below'))} of month pace`, yellow: `${P.pct(P.cfg('bucket_red_below'))}–${P.pct(P.cfg('bucket_green_from'))} of pace`, green: `${P.pct(P.cfg('bucket_green_from'))} of pace or more`, new: `Tenure under ${P.cfg('new_spoc_days')} days or book under ${P.cfg('new_book_below')} customers — coach, don’t chase` }[b]);
  P.bucket = (s) => {
    const isNew = s.tenureDays < P.cfg('new_spoc_days') || (s.mechs || []).length < P.cfg('new_book_below');
    if (isNew) return { b: 'new', why: s.tenureDays < P.cfg('new_spoc_days') ? `New · ${s.tenureDays} days in role` : `New · book of ${(s.mechs || []).length} customers` };
    const r = P.rag(s.pace);
    return { b: r, why: `${{ red: 'Red', yellow: 'Yellow', green: 'Green' }[r]} · ${P.pct(s.pace)} of month pace` };
  };
  P.recompute = () => {
    const kam = P.cfg('kam_threshold'), qmin = P.cfg('qualifying_min');
    D.ses.forEach((s) => {
      const b = P.bucket(s); s.band = b.b; s.bucketReason = b.why;
      if (s.cohort === 'None') { s.gate = 'na'; return; }
      const need = s.cohort === 'Orange' ? 0.9 : P.cfg('yellow_gate_pct');
      s.gate = s.gatePct >= need ? 'open' : s.gatePct >= 0.55 ? 'atrisk' : 'locked';
    });
    D.orders.forEach((o) => { if (!o.kam && o.amount > kam) o.kam = true; if (o.kam) { o.qualifying = false; o.qualNote = 'KAM order — excluded from retail'; } else o.qualifying = o.amount >= qmin && !['Cancelled', 'Returned', 'Returning', 'Not delivered'].includes(o.status); });
    // no Red alerts for New SEs
    D.alerts.forEach((a) => { if (a.type === 'behind' && a.se && D.seById[a.se].band === 'new' && a.status === 'New') { a.status = 'Resolved'; a.history.push({ at: 'Today', by: 'System', note: 'Closed — New SE (coach, don’t chase)' }); } });
  };

  /* ================= Phase 1 · Terminology (one place; rename later here) ================= */
  P.LABELS = [
    ['Sales Executive (SE)', 'SE / Sales Executive'], ['SE / SE', 'SE'], ['SE / POC', 'SE'], ['SE/POC', 'SE'],
    ["SE's", "SE's"], ['SEs', 'SEs'], ['SE', 'SE'],
    ["Mechanic's", "Customer's"], ["mechanic's", "customer's"], ['Mechanics', 'Customers'], ['mechanics', 'customers'], ['Mechanic', 'Customer'], ['mechanic', 'customer'], ['MECHANICS', 'CUSTOMERS'], ['MECHANIC', 'CUSTOMER'],
    ['Managers', 'CMs'], ['managers', 'CMs'], ['Manager', 'CM'], ['manager', 'CM'], ['MANAGER', 'CM'],
    ['Visit tasks', 'Customer tasks'], ['visit tasks', 'customer tasks'],
  ];
  const termRx = P.LABELS.map(([a, b]) => [new RegExp('(^|[^A-Za-z0-9_-])' + a.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '(?![A-Za-z0-9_]|-\\d)', 'g'), b]);
  P.t = (txt) => { let t = String(txt); termRx.forEach(([rx, b]) => { t = t.replace(rx, (m, pre) => pre + b); }); return t; };
  // Plural "SEs": the "s" keeps its case so uppercase labels read "SEs", not "SES" (skipped inside <textarea>, which shows raw text)
  let inTa = false;
  P.term = (html) => html.replace(/(<[^>]+>)|([^<]+)/g, (m, tag, text) => {
    if (tag && /^<textarea\b/i.test(tag)) inTa = true; else if (tag && /^<\/textarea/i.test(tag)) inTa = false;
    if (text) { const t = P.t(text); return inTa ? t : t.replace(/(\s?)\bSEs\b(\s?)/g, (m, a, b) => `<span class="pl-w">${a ? '&nbsp;' : ''}SE<span class="pl-s">s</span>${b ? '&nbsp;' : ''}</span>`) /* 4 Dec: keep the spaces round SEs when the parent is a flex row (labels read TOTALSEs) */; }
    return tag.replace(/\s(title|placeholder|aria-label)="([^"]*)"/g, (x, k, v) => ' ' + k + '="' + P.t(v) + '"');
  });

  /* ================= Phase 1 · Weekly targets ================= */
  P.WKPIS = [
    { k: 'gmv', l: 'GMV', fmt: (v) => P.inr(v), short: (v) => P.inr(v, { k: 1 }) },
    { k: 'partnr', l: 'Partnr GMV', fmt: (v) => P.inr(v), short: (v) => P.inr(v, { k: 1 }) },
    { k: 'opd', l: 'OPD (orders)', fmt: (v) => P.num(v) },
    { k: 'opdq', l: 'OPD qualifying (₹1,500+)', fmt: (v) => P.num(v) },
    { k: 'newreact', l: 'New + reactivated customers', fmt: (v) => P.num(v) },
    { k: 'firstTime', l: 'First-time customers', fmt: (v) => P.num(v) },
  ];
  P.dateCtx = () => {
    const f = P.S.f; const st = D.week.start; const mon = (d) => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()];
    const today = new Date(st); today.setDate(st.getDate() + D.week.day - 1);
    const day = (d) => `${d.toLocaleString('en-GB', { weekday: 'short' })}, ${d.getDate()} ${mon(d)}`;
    const span = (a, b) => (+a === +b ? `${a.getDate()} ${mon(a)}` : mon(a) === mon(b) && a.getFullYear() === b.getFullYear() ? `${a.getDate()}–${b.getDate()} ${mon(b)}` : `${a.getDate()} ${mon(a)} – ${b.getDate()} ${mon(b)}`);
    const yd = new Date(today); yd.setDate(today.getDate() - 1);
    const m1 = new Date(today.getFullYear(), today.getMonth(), 1);
    const lm1 = new Date(today.getFullYear(), today.getMonth() - 1, 1); const lmEnd = new Date(today.getFullYear(), today.getMonth(), 0);
    const pd = (s) => { const [y, m, d] = String(s || '').split('-').map(Number); return y ? new Date(y, m - 1, d) : null; };
    switch (f.period) {
      case 'today': return `Today (${day(today)})`;
      case 'yday': return `Yesterday (${day(yd)})`;
      case 'week': return P.wkCtx().replace(/ · Day .*$/, '');
      case 'lm': return `Last month (${mon(lm1)})`;
      case 'custom': { const a = pd(f.from), b = pd(f.to); return a && b ? span(a, b) : 'Custom range'; }
      default: return `MTD (${span(m1, today)})`;
    }
  };
  P.wkCtx = () => {
    const w = P.wk(); const st = D.week.start; const mon = (d) => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()];
    const end = new Date(st); end.setDate(st.getDate() + w.len - 1);
    const today = new Date(st); today.setDate(st.getDate() + w.day - 1);
    const range = mon(st) === mon(end) ? `${st.getDate()}–${end.getDate()} ${mon(end)}` : `${st.getDate()} ${mon(st)} – ${end.getDate()} ${mon(end)}`;
    return `Week ${w.no} (${range}) · Day ${w.day} (${today.toLocaleString('en-GB', { weekday: 'short' })}, ${today.getDate()} ${mon(today)})`;
  };
  P.wk = () => { const len = +P.cfg('week_len'); return { no: D.week.no, day: D.week.day, len, from: D.week.from, to: len === 8 ? '16 Nov' : '15 Nov', daysLeft: len - D.week.day + 1, label: `Week ${D.week.no} · Day ${D.week.day} of ${len}` }; };
  P.wkAch = (s, k) => { const w = s.p.week; return { gmv: w.gmv, partnr: w.partnr, opd: w.orders, opdq: w.qorders, newreact: w.newc + w.react, firstTime: w.firstTime }[k] || 0; };
  P.dayTarget = (s, k) => (s.wt[k] || 0) / P.wk().len;
  // Order attribution (client, 13 Nov 2026): every order counts to target, but show how many the SE influenced.
  // Influenced = placed by the SE (assisted), or within attr_visit_h of a visit / attr_call_h of an SE call to that customer. Rest = organic.
  P.orderInfl = (o) => { if (!o) return 'organic'; if (o.source === 'Assisted') return 'assisted';
    const D = P.D; const ix = P._inflIx || (P._inflIx = (D.interactions || []).reduce((m, i) => { (m[i.mech] = m[i.mech] || []).push(i); return m; }, {}));
    const at = (d, t) => { const [h, mm] = String(t || '0:0').split(':').map(Number); return (d || 0) * 1440 - (h * 60 + (mm || 0)); };
    const t = at(o.daysAgo, o.time); const vh = (+P.cfg('attr_visit_h') || 24) * 60, ch = (+P.cfg('attr_call_h') || 3) * 60;
    return (ix[o.mech] || []).some((i) => { const g = at(i.day, i.time) - t; return g >= 0 && g <= (i.type === 'call' ? ch : vh); }) ? 'influenced' : 'organic'; };
  P.isInfl = (o) => P.orderInfl(o) !== 'organic';
  P.wkNeed = (s, k) => Math.max(0, (s.wt[k] || 0) - P.wkAch(s, k)) / Math.max(1, P.wk().daysLeft);
  P.wkPace = (s, k) => P.wkAch(s, k) / Math.max(1, P.dayTarget(s, k) * (D.week.day - 1 + D.dayProgress)); // achieved vs expected by now this week
  // 25 Nov user (one number per KPI): SE targets carry a buffer over the cluster target; every cluster, city or store target divides it out (as Overview and Targets do)
  P.tgtBuf = () => 1 + ((+P.cfg('tgt_buffer') > 0) ? +P.cfg('tgt_buffer') : 0.15);
  // the period target of a team KPI (Today: what today needs to stay on the month target; other periods pro rata), as Overview reads it
  P.kpiTgt = (ses, key, cur) => { const tm = P.sum(ses, (s) => (s.target && s.target[key]) || 0) / P.tgtBuf(); const left = Math.max(1, D.monthDays - Math.floor(D.elapsedDays));
    if (cur === 'mtd') return tm; // month to date reads against the month target, as on Overview
    return cur === 'today' ? Math.max(0, tm - (P.tot(ses, key, 'mtd') - P.tot(ses, key, 'today'))) / left : tm * ((D.periodDays && D.periodDays[cur]) || D.elapsedDays) / D.monthDays; };
  // first names for a list of SEs; two people with the same first name get their surname initial ("Shalini S, Shalini C")
  P.firstNames = (xs, among) => { const pool = among || xs; const fn = (n) => String(n || '').split(' ')[0]; return xs.map((x) => { const f = fn(x.name); return pool.filter((y) => fn(y.name) === f).length > 1 ? f + ' ' + (String(x.name).split(' ')[1] || '').charAt(0) : f; }).join(', '); };
  // share of the period target that should be done by now (MTD: days elapsed ÷ days in month; other periods: the whole period target)
  P.expShare = (cur) => (cur === 'mtd' ? Math.min(1, (D.elapsedDays || 0) / (D.monthDays || 25)) : 1);
  /* 7 Dec audit: unique customers do not build up in a straight line (most of a month's buyers have ordered by mid-month), so 'expected by now'
     for unique customers is the share of last month's unique customers that had ordered by the same day (Oct, same days ÷ all of Oct) */
  P.uExp = (ses) => { const a = P.sum(ses || [], (s) => ((s.p || {}).pmtd || {}).buyers || 0), b = P.sum(ses || [], (s) => ((s.p || {}).lm || {}).buyers || 0); return b ? Math.max(0.15, Math.min(1, a / b)) : Math.min(1, (D.elapsedDays || 0) / (D.monthDays || 25)); };
  P.buyT = (s) => Math.round(((s.p.lm || {}).buyers || s.target.orders * 0.6) * 1.08);
  P.monthTarget = (s, k) => (s.wt[k] || 0) * 30 / 7; // monthly view = roll-up of weekly targets
  P.wkSum = (ses, k) => ses.reduce((a, s) => a + (s.wt[k] || 0), 0);
  P.needB = (s, k) => { const d = P.WKPIS.find((x) => x.k === k); const n = P.wkNeed(s, k); return n > 0 ? `<span class="need" title="Needed per remaining day this week">need ${d.short ? d.short(n) : P.num(Math.ceil(n))}/day</span>` : '<span class="need ok">Week target met</span>'; };
  P.setWeekTarget = (id, k, val, o = {}) => {
    const s = D.seById[id]; if (!s) return false;
    if (!o.reason || !o.effective) { P.toast('A reason and an effective date are required', { err: 1 }); return false; }
    const prev = s.wt[k]; s.wt[k] = +val;
    s.wtHistory.unshift({ week: 'W' + D.week.no, kpi: k, from: prev, to: +val, by: D.manager.name, at: 'Today ' + P.clock(), reason: o.reason, effective: o.effective });
    if (k === 'gmv') { const r = (+val) / Math.max(1, prev); s.target.gmv = Math.round(s.target.gmv * r); Object.values(s.p).forEach((q) => { q.tgt = Math.round(q.tgt * r); }); s.pace = s.p.mtd.gmv / Math.max(1, s.p.mtd.tgt); }
    P.log(`Changed ${s.name}'s week target (${k}) ${prev} → ${val} · ${o.reason}`);
    P.recompute(); return true;
  };
  D.asmWeekTarget = D.asmWeekTarget || Object.fromEntries(['gmv', 'partnr', 'opd', 'opdq', 'newreact', 'firstTime'].map((k) => [k, Math.round(D.ses.reduce((a, s) => a + s.wt[k], 0) * (k === 'gmv' || k === 'partnr' ? 1.03 : 1.02))]));

  /* ================= Phase 1 · KAM vs Retail ================= */
  P.kamTot = (ses, pk) => ses.reduce((a, s) => a + ((s.p[pk || P.per().cur] || {}).kam || 0), 0);
  P.isKam = (o) => !!o.kam;

  /* ================= Phase 1 · Extended KPIs ================= */
  P.isEngineOil = (skuId) => ((D.skuById[skuId] || {}).sub === 'Engine oil');
  P.oilGroup = (skuId) => (P.isEngineOil(skuId) ? 'Engine oil' : 'Spares');
  P.periodDaysAgo = () => ({ today: 0, yday: 1, week: 1, mtd: 9, lm: 40, custom: 9 }[P.S.f.period] ?? 9);
  P.extKpis = (ses) => {
    const ids = new Set(ses.map((s) => s.id)); const maxD = P.periodDaysAgo(); const minD = P.S.f.period === 'yday' ? 1 : P.S.f.period === 'lm' ? 10 : 0;
    const inP = (o) => o.daysAgo <= maxD && o.daysAgo >= minD && !o.kam;
    const os = D.orders.filter((o) => inP(o) && o.se && ids.has(o.se));
    const live = os.filter((o) => !['Cancelled'].includes(o.status));
    const gmv = live.reduce((a, o) => a + o.amount, 0) || 1;
    const ret = os.filter((o) => o.status === 'Returned' || o.status === 'Returning');
    const can = os.filter((o) => o.status === 'Cancelled');
    const reasons = {}; can.forEach((o) => { reasons[o.cancelReason || 'Other'] = (reasons[o.cancelReason || 'Other'] || 0) + 1; });
    const byCust = {}; live.forEach((o) => { byCust[o.mech] = byCust[o.mech] || { n: 0, amt: 0, oil: false }; byCust[o.mech].n++; byCust[o.mech].amt += o.amount; if (o.lines.some((l) => P.isEngineOil(l.sku))) byCust[o.mech].oil = true; });
    const cust = Object.values(byCust); const top5 = cust.map((c) => c.amt).sort((a, b) => b - a).slice(0, 5).reduce((a, b) => a + b, 0);
    const book = D.mechanics.filter((m) => m.se && ids.has(m.se));
    const prevBuyers = book.filter((m) => m.orders90 > 0);
    const churned = prevBuyers.filter((m) => m.life === 'atrisk' && m.lastOrderDays > 30 || m.life === 'inactive' && m.lastOrderDays <= 90);
    const geoStores = new Set(ses.map((s) => s.store));
    const unat = D.orders.filter((o) => inP(o) && !o.se && geoStores.has(o.store));
    return {
      returnsAmt: ret.reduce((a, o) => a + o.amount, 0), returnsPct: ret.reduce((a, o) => a + o.amount, 0) / gmv,
      cancelAmt: can.reduce((a, o) => a + o.amount, 0), cancelN: can.length, cancelReasons: Object.entries(reasons).sort((a, b) => b[1] - a[1]),
      churn: churned.length / Math.max(1, prevBuyers.length), repeatConv: cust.filter((c) => c.n >= 2).length / Math.max(1, cust.length),
      ordersPerCust: live.length / Math.max(1, cust.length), top5Share: top5 / gmv, engineOilPen: cust.filter((c) => c.oil).length / Math.max(1, cust.length),
      unattributed: { n: unat.length, amt: unat.reduce((a, o) => a + o.amount, 0) }, buyers: cust.length, orders: live.length, gmv,
    };
  };
  P.movers = (dim) => {
    const key = { cat: (s) => s.cat, brand: (s) => s.brand, sku: (s) => s.id, oil: (s) => P.oilGroup(s.id) }[dim] || ((s) => s.cat);
    const lab = (k) => (dim === 'cat' ? (D.categories.find((c) => c.id === k) || {}).name || k : dim === 'sku' ? (D.skuById[k] || {}).name || k : k);
    const g = {}; D.skus.forEach((s) => { const k = key(s); g[k] = g[k] || { k, label: lab(k), cur: 0, prev: 0 }; g[k].cur += s.gmv; g[k].prev += s.prevGmv; });
    const rows = Object.values(g).map((r) => Object.assign(r, { delta: r.cur - r.prev, pct: P.chg(r.cur, r.prev) }));
    return { drops: rows.filter((r) => r.delta < 0).sort((a, b) => a.delta - b.delta), gains: rows.filter((r) => r.delta > 0).sort((a, b) => b.delta - a.delta), all: rows };
  };
  P.slotNow = () => Math.max(0, D.slots.labels.findIndex((l, i) => { const [h, m] = l.split(':').map(Number); const t = h * 60 + m; return D.nowMin >= t && D.nowMin < t + 30; }));
  P.extPanel = (ses, o = {}) => {
    const x = P.extKpis(ses); const kam = P.kamTot(ses); const mv = P.movers(o.dim || 'cat');
    const t = (l, v, sub, tip) => `<div class="mk" title="${esc(tip || '')}"><div class="mv num">${v}</div><div class="ml">${l}${sub ? ` · <span class="faint">${sub}</span>` : ''}</div></div>`;
    const mvl = (list, sign) => list.slice(0, 4).map((r) => `<div class="row small" style="justify-content:space-between;padding:3px 0"><span class="nowrap" style="overflow:hidden;text-overflow:ellipsis">${esc(r.label)}</span><b class="num ${sign > 0 ? 'pos' : 'neg'}">${sign > 0 ? '+' : '−'}${P.inr(Math.abs(r.delta))}</b></div>`).join('') || '<span class="muted small">None</span>';
    return P.card({ t: 'Extended KPIs', sub: esc(P.per().label) + ' · retail only (KAM excluded) · definitions in “KPI Definitions”', acts: `${P.pills([['cat', 'Category'], ['brand', 'Brand'], ['sku', 'SKU'], ['oil', 'Engine oil vs Spares']], o.dim || 'cat', (id) => `data-act="extDim" data-v="${id}"`)}`,
      body: `<div class="mini-kpis" style="grid-template-columns:repeat(auto-fit,minmax(112px,1fr))">
        ${o.noKam ? '' : t('KAM GMV', P.inr(kam), 'orders over ' + P.inr(P.cfg('kam_threshold')), 'Shown apart from retail GMV')}
        ${t('Returns', P.inr(x.returnsAmt), P.pct(x.returnsPct, 1) + ' of GMV')}
        ${t('Cancellations', P.inr(x.cancelAmt), x.cancelN + ' orders')}
        ${t('Churn', P.pct(x.churn, 1), 'buyers who stopped')}
        ${t('Repeat conversion', P.pct(x.repeatConv), '2+ orders')}
        ${t('Orders per customer', P.num(x.ordersPerCust, 2))}
        ${t('Top-5 customer share', P.pct(x.top5Share, 1))}
        ${t('Engine-oil penetration', P.pct(x.engineOilPen), 'of buyers')}
        ${t('Unattributed orders', P.num(x.unattributed.n), P.inr(x.unattributed.amt) + ' · DS but no POC')}
      </div>
      <div class="grid g3 mt12" style="gap:16px"><div><div class="sec-t">Biggest ₹ drops</div>${mvl(mv.drops, -1)}</div><div><div class="sec-t">Biggest ₹ gains</div>${mvl(mv.gains, 1)}</div><div><div class="sec-t">Cancellation reasons</div>${x.cancelReasons.slice(0, 4).map(([r, n]) => `<div class="row small" style="justify-content:space-between;padding:3px 0"><span>${esc(r)}</span><b class="num">${n}</b></div>`).join('') || '<span class="muted small">None</span>'}</div></div>` });
  };
  P.S.extDim = 'cat';
  P.A.extDim = (d) => { P.S.extDim = d.v; };

  /* ================= Phase 1 · KPI definitions ("KPI Definitions") ================= */
  P.refreshCycle = (src, fr) => {
    const f = { '30 min': 'Every 30 min', Daily: 'Daily', Live: 'Live', 'On publish': 'On publish' }[fr];
    return (src === 'Derived' ? 'Calculated' : 'From ' + src) + (f ? ' · ' + f : '');
  };
  P.KPI_DEFS = [
    ['Retail GMV', 'Sum of order value for orders ≤ KAM threshold, excluding cancelled', 'Orders (OMS)', '30 min', false],
    ['KAM GMV', 'Orders above the KAM threshold (setting: {kam}), incl. parent orders; never counted in retail', 'Orders (OMS)', '30 min', true],
    ['Partnr GMV', 'Retail GMV from Partnr-brand SKUs', 'Orders (OMS)', '30 min', false],
    ['OPD (orders)', 'Count of retail orders in the period', 'Orders (OMS)', '30 min', false],
    ['OPD qualifying', 'Retail orders ≥ qualifying minimum (setting) that are not cancelled, returned, returning or not delivered', 'Orders (OMS)', '30 min', true],
    ['New + reactivated customers', 'Customers whose first order, or first order after the inactivity window (setting), falls in the period', 'Orders + customer master', 'Daily', true],
    ['First-time customers', 'Customers placing their first ever order in the period', 'Orders + KYC', 'Daily', false],
    ['Target achievement', 'Achieved ÷ target for the period; month = roll-up of weekly targets', 'Target upload', 'On publish', false],
    ['Pace', 'Month-to-date achieved ÷ target expected by today', 'Derived', '30 min', false],
    ['Needed per day', '(Week target − achieved) ÷ days left in the week (week length is a setting)', 'Derived', '30 min', true],
    ['Performance bucket', 'Red below / Green from pace thresholds (settings); New = tenure or book below settings — never Red', 'Derived', '30 min', true],
    ['RAG', 'One scale everywhere: Red below {red}, Green at {green} of target or pace (settings)', 'Derived', '—', true],
    ['Returns', 'Value of orders returned or returning; % of retail GMV', 'Orders (OMS)', '30 min', false],
    ['Cancellations', 'Value, count and reasons of cancelled orders', 'Orders (OMS)', '30 min', false],
    ['Churn', 'Customers who bought in the last 90 days and are now at risk or inactive ÷ those buyers', 'Derived', 'Daily', true],
    ['Repeat conversion', 'Buying customers with 2+ orders in the period ÷ buying customers', 'Derived', '30 min', false],
    ['Orders per customer', 'Retail orders ÷ buying customers', 'Derived', '30 min', false],
    ['Top-5 customer share', 'GMV of the 5 largest customers ÷ retail GMV', 'Derived', '30 min', false],
    ['Engine-oil penetration', 'Buying customers with an engine-oil line ÷ buying customers', 'Derived', '30 min', false],
    ['Unattributed orders', 'Orders mapped to a dark store but with no POC/SE', 'Orders + mapping sheets', '30 min', false],
    ['Attendance days / late days', 'Days with punch-in in the last 30; late = after reporting time (setting)', 'Attendance app', 'Live', true],
    ['First / last visit', 'Time of first and latest visit check-in today', 'Field app', 'Live', false],
    ['Tasks done / total', 'Customer tasks completed ÷ assigned this week', 'Field app', 'Live', false],
    ['Projected payout / on offer', 'Earned so far scaled to week end at current pace; on offer = maximum achievable this week. Provisional, not settled', 'Incentive engine', 'Daily', true],
    ['Fair-workday gate', 'If fewer than X% of days have Y+ orders, payout is cut by Z% (settings)', 'Incentive engine', 'Daily', true],
  ];
  P.drawers.kpidefs = () => ({ flush: true, title: 'KPI Definitions', sub: 'Every KPI definition in one place.', wide: true,
    body: `<div class="tbl-wrap"><div class="tscroll"><table class="t"><thead><tr><th>KPI</th><th>Definition</th><th>Refresh cycle</th></tr></thead><tbody>${P.KPI_DEFS.map(([n, f, src, fr, il]) => `<tr><td class="b">${esc(n)}</td><td class="wrap">${esc(f.replace('{kam}', P.inr(P.cfg('kam_threshold'), { full: 1 })).replace('{red}', P.pct(P.cfg('bucket_red_below'))).replace('{green}', P.pct(P.cfg('bucket_green_from')) + '+'))}</td><td>${esc(P.refreshCycle(src, fr))}</td></tr>`).join('')}</tbody></table></div></div>
      ` });

  /* ================= Phase 1 · Geographic breadcrumb ================= */
  P.geoCrumb = () => {
    const f = P.S.f; const R = P.R || {}; const parts = [];
    let se = R.name === 'se' ? D.seById[R.arg] : null; const m = R.name === 'mechanic' ? D.mechById[R.arg] : null;
    if (m && m.se) se = D.seById[m.se];
    const ent = m || se;
    const cl = ent ? ent.cluster : f.cluster.length === 1 ? f.cluster[0] : null;
    const ci = ent ? ent.city : f.city.length === 1 ? f.city[0] : null;
    const st = ent ? ent.store : f.store.length === 1 ? f.store[0] : null;
    const lnk = (lvl, id, label) => `<button class="crumb" data-act="geoGo" data-lvl="${lvl}" data-id="${esc(id || '')}">${esc(label)}</button>`;
    parts.push(lnk('all', '', 'All clusters'));
    if (cl) parts.push(lnk('cluster', cl, cl === 'UNM' ? 'Unmapped' : (D.clusterById[cl] || {}).name || cl));
    if (ci) parts.push(lnk('city', ci, (D.cityById[ci] || {}).name || ci));
    if (st) parts.push(lnk('store', st, st === 'UNM' ? 'Unmapped' : P.storeName(st)));
    if (se) parts.push(`<a class="crumb" href="${P.L.se(se.id)}">${esc(se.name)}</a>`);
    if (m) parts.push(`<a class="crumb" href="${P.L.mech(m.id)}">${esc(m.name)}</a>`);
    if (parts.length === 1) return '';
    return `<nav class="geocrumb" aria-label="Geography">${P.ic('pin')}${parts.join('<span class="sep">›</span>')}</nav>`;
  };
  P.A.geoGo = (d) => {
    const f = P.S.f; f.dstype = f.dstype || []; f.maturity = f.maturity || [];
    if (d.lvl === 'all') { f.cluster = []; f.city = []; f.store = []; }
    if (d.lvl === 'cluster') { f.cluster = [d.id]; f.city = []; f.store = []; }
    if (d.lvl === 'city') { const c = D.cityById[d.id]; f.cluster = c ? [c.cluster] : []; f.city = [d.id]; f.store = []; }
    if (d.lvl === 'store') { const s = D.storeById[d.id]; if (s) { f.cluster = [s.cluster]; f.city = [s.city]; } f.store = [d.id]; }
    P.resetPages(); P.go('#/team?view=summary');
  };

  P.recompute();

  /* ================= Events ================= */
  P.handle = (name, d, el, ev) => {
    const fn = P.A[name]; if (!fn) { console.warn('No action', name); return; }
    const r = fn(d, el, ev);
    if (!P.keepPop && name !== 'pop') P.S.pop = null;
    P.keepPop = false;
    if (r !== false) P.render();
  };
  P.init = () => {
    // Chart hover: crosshair + tooltip for any .vz chart (columns carry data-vt / data-vx)
    document.addEventListener('mouseover', (ev) => {
      const c = ev.target.closest && ev.target.closest('.vz-col'); if (!c) return; const vz = c.closest('.vz'); if (!vz) return;
      const tip = vz.querySelector('.vz-tip'), cr = vz.querySelector('.vz-cross'); tip.innerHTML = c.dataset.vt; const x = parseFloat(c.dataset.vx);
      tip.style.left = c.dataset.vx; tip.classList.toggle('flip', x > 62); cr.style.left = c.dataset.vx; vz.classList.add('hov');
    });
    document.addEventListener('mouseout', (ev) => { const c = ev.target.closest && ev.target.closest('.vz-col'); if (!c) return; const to = ev.relatedTarget; const vz = c.closest('.vz'); if (vz && !(to && to.closest && to.closest('.vz-col') && to.closest('.vz') === vz)) vz.classList.remove('hov'); });
    document.addEventListener('click', (ev) => {
      if (!P.useHash) { const a = ev.target.closest('a[href^="#/"]'); const inner = ev.target.closest('[data-act]'); if (a && !a.dataset.act && !(inner && a.contains(inner))) { ev.preventDefault(); P.go(a.getAttribute('href')); return; } } // an action button inside a link (e.g. ✦ on a KPI card) wins over the link
      const el = ev.target.closest('[data-act]');
      const inPop = ev.target.closest('.pop, .search, [data-stop]');
      if (!el) {
        let changed = false;
        if (P.S.pop && !inPop) { P.S.pop = null; changed = true; }
        if (P.S.search.open && !ev.target.closest('.search')) { P.S.search.open = false; changed = true; }
        if (changed) P.render();
        return;
      }
      if (el.tagName === 'A' && el.getAttribute('href') && el.dataset.act === 'sgo') { ev.preventDefault(); }
      if (el.tagName === 'TR' && ev.target.closest('a,button,input,select,label')) return;
      if (el.type !== 'checkbox' && el.type !== 'radio') ev.preventDefault();
      P.handle(el.dataset.act, Object.assign({}, el.dataset), el, ev);
    });
    document.addEventListener('input', (ev) => { const el = ev.target; const n = el.dataset && el.dataset.in; if (n && P.I[n]) { const r = P.I[n](el.value, el); if (r !== false) P.render(); } });
    document.addEventListener('change', (ev) => { const el = ev.target; const n = el.dataset && el.dataset.ch; if (n && P.C[n]) { const r = P.C[n](el.type === 'checkbox' ? el.checked : el.value, el); if (r !== false) P.render(); } });
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') { if (P.S.modal) P.modalBack(); else if (P.S.pop) P.S.pop = null; else if (P.S.search.open) P.S.search.open = false; else if (P.S.drawer) P.S.drawer = null; P.render(); }
      if (ev.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { ev.preventDefault(); const s = document.getElementById('gsearch'); if (s) s.focus(); }
      if (document.activeElement && document.activeElement.id === 'gsearch' && P.S.search.open) {
        const links = [...document.querySelectorAll('.search-pop a')];
        if (ev.key === 'ArrowDown') { ev.preventDefault(); P.S.search.k = Math.min(links.length - 1, P.S.search.k + 1); P.render(); }
        if (ev.key === 'ArrowUp') { ev.preventDefault(); P.S.search.k = Math.max(0, P.S.search.k - 1); P.render(); }
        if (ev.key === 'Enter' && links[P.S.search.k]) { ev.preventDefault(); P.A.sgo({ href: links[P.S.search.k].getAttribute('href') }); }
      }
    });
    window.addEventListener('hashchange', () => { if (P.useHash) P.onRoute(); });
    P.onRoute();
  };
})();
