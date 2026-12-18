/* Customers & Opportunities · mechanic coverage map (Leaflet, no tiles: tiles cannot load inside the published artifact).
   Full-width map with the detail card inside it (right side, only the card scrolls).
   Drill-down: All clusters → cluster → cities → dark stores → customers (client, 12 Nov 2026: no "area" level). No SEs: customers only.
   Real data only (PD.mechanics in the current geo scope, period-aware), so map totals equal the Overview KPIs. Base map: Census 2011 state boundaries (DataMeet) simplified in js/geo.js. */
(function () {
  const P = window.P, D = window.PD;
  if (!P) return;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 16; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967295; };
  const kfmt = (n) => (n >= 100000 ? (n / 100000).toFixed(1).replace(/\.0$/, '') + ' L' : n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : String(n));

  const CITY_LL = { DEL: [28.6139, 77.209], NOI: [28.5355, 77.391], GZB: [28.6692, 77.4538], GGN: [28.4595, 77.0266], FBD: [28.4089, 77.3178], SNP: [28.9931, 77.0151], MNS: [28.3592, 76.9375] };
  const STORE_LL = {
    'DEL-OKH': [28.5311, 77.2762], 'DEL-ROH': [28.7366, 77.1132], 'DEL-DWK': [28.5823, 77.05], 'DEL-MYP': [28.6304, 77.129], 'DEL-SHD': [28.6735, 77.2894],
    'NOI-63': [28.627, 77.379], 'NOI-18': [28.57, 77.326], GNO: [28.4744, 77.504], 'GZB-SBD': [28.674, 77.356], 'GZB-RJN': [28.685, 77.435],
    GGN: [28.472, 77.045], 'GGN-UV': [28.502, 77.085], 'GGN-SR': [28.41, 77.042], 'GGN-PV': [28.505, 77.03],
    'FBD-NIT': [28.39, 77.3], 'FBD-BLB': [28.34, 77.32], SNP: [28.9931, 77.0151], MNS: [28.355, 76.938],
  };
  // Mechanic status (design-system soft status colours)
  // 23 Nov user: the shared status colours (Incentives › Gate status); bars use the shared fill
  const ST = [['tx', 'Transacting', '#5cb88e'], ['lapsed', 'At risk', '#efa266'], ['inactive', 'Inactive 60+ d', '#e3827a'], ['never', 'Never ordered', '#c4ccd9']];
  // 25 Nov user: the four statuses follow the page period and add up to 100% · the second one is "not ordered <period>" (ordered in the last 60 days, not in this period)
  const perW = () => ({ today: 'today', yday: 'yesterday', l7: 'in 7 days', week: 'this week', mtd: 'this month', lm: 'last month' })[P.S.f.period] || 'this period';
  const stLbl = () => { ST[0][1] = 'Ordered ' + perW(); ST[1][1] = 'Not ordered ' + perW(); STL.tx = ST[0][1]; STL.lapsed = ST[1][1]; };
  const STC = Object.fromEntries(ST.map(([k, , c]) => [k, c])); const STL = Object.fromEntries(ST.map(([k, l]) => [k, l]));
  const LEVEL = ['All clusters', 'Cluster', 'City', 'Dark store'];
  const CHILD = ['clusters', 'cities', 'dark stores', 'customers'];
  const CL_STATES = { NC1: ['Delhi', 'Uttar Pradesh'], NC2: ['Haryana'] };

  /* ---------- Zones (client, 16 Nov): shaded areas on the map. Cluster outlines at the overview; zoom in (or open a cluster) for the area breakdown.
     Approximate shapes for orientation only (no official boundaries in the prototype). Delhi is split into Delhi, New Delhi and Delhi Cantonment by where each customer sits. */
  // Real district boundaries (Census 2011, DataMeet — the same source as the base map) for Delhi, Noida (Gautam Buddha Nagar),
  // Ghaziabad, Faridabad, Gurugram and Sonipat. New Delhi, Delhi Cantonment and Manesar are sub-district areas with no boundary in that
  // data set, so they follow their mapped extents (NDMC area, Cantonment Board area, Manesar tehsil) and are cut out of their parent district.
  const DIST = (nm, fb) => { const d = ((window.PGEO || {}).ncr ? Object.values(window.PGEO.ncr) : []).find((x) => x.n === nm); if (!d) return fb; let best = null, ar = 0;
    d.p.forEach((r) => { const a = Math.abs(r.reduce((acc, p, i) => { const q2 = r[(i + 1) % r.length]; return acc + p[0] * q2[1] - q2[0] * p[1]; }, 0)); if (a > ar) { ar = a; best = r; } });
    return best ? best.map(([x, y]) => [y, x]) : fb; };
  const ZONES = [
    { k: 'ND', name: 'New Delhi', city: 'DEL', at: [28.612, 77.212], poly: [[28.648, 77.198], [28.643, 77.214], [28.638, 77.231], [28.628, 77.244], [28.612, 77.249], [28.598, 77.251], [28.588, 77.247], [28.584, 77.232], [28.579, 77.214], [28.575, 77.198], [28.571, 77.182], [28.572, 77.168], [28.585, 77.161], [28.6, 77.166], [28.615, 77.172], [28.628, 77.18], [28.64, 77.186]] },
    { k: 'CANT', name: 'Delhi Cantonment', city: 'DEL', at: [28.59, 77.122], poly: [[28.628, 77.133], [28.62, 77.146], [28.608, 77.157], [28.592, 77.164], [28.578, 77.162], [28.566, 77.156], [28.556, 77.142], [28.551, 77.126], [28.555, 77.108], [28.565, 77.094], [28.582, 77.083], [28.598, 77.086], [28.61, 77.097], [28.62, 77.112]] },
    { k: 'DEL', name: 'Delhi', city: 'DEL', at: [28.7, 77.13], holes: ['ND', 'CANT'], poly: DIST('Delhi') },
    { k: 'NOI', name: 'Noida', city: 'NOI', poly: DIST('Gautam Buddha Nagar') },
    { k: 'GZB', name: 'Ghaziabad', city: 'GZB', poly: DIST('Ghaziabad') },
    { k: 'FBD', name: 'Faridabad', city: 'FBD', poly: DIST('Faridabad') },
    { k: 'GGN', name: 'Gurgaon', city: 'GGN', holes: ['MNS'], poly: DIST('Gurugram') },
    { k: 'MNS', name: 'Manesar', city: 'MNS', poly: [[28.402, 76.892], [28.398, 76.925], [28.391, 76.955], [28.376, 76.978], [28.355, 76.986], [28.335, 76.974], [28.318, 76.948], [28.31, 76.918], [28.316, 76.888], [28.334, 76.866], [28.358, 76.858], [28.383, 76.866]] },
    { k: 'SNP', name: 'Sonipat', city: 'SNP', poly: DIST('Sonipat') },
  ];
  const ZN = new Set(['Delhi', 'New Delhi', 'Delhi Cantonment', 'Noida', 'Ghaziabad', 'Faridabad', 'Gurugram', 'Gurgaon', 'Manesar', 'Sonipat']);
  const ZBY = Object.fromEntries(ZONES.map((z) => [z.k, z]));
  const CL_COL = { NC1: '#2f55a8', NC2: '#b7791f' };
  const inPoly = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [yi, xi] = poly[i], [yj, xj] = poly[j]; if (((yi > pt[0]) !== (yj > pt[0])) && (pt[1] < (xj - xi) * (pt[0] - yi) / (yj - yi) + xi)) c = !c; } return c; };
  const zoneOf = (city, ll) => { if (city !== 'DEL') return ZBY[city] ? city : null; return inPoly(ll, ZBY.ND.poly) ? 'ND' : inPoly(ll, ZBY.CANT.poly) ? 'CANT' : 'DEL'; };
  const hull = (pts) => { const p = pts.map(([a, b]) => [b, a]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = [];
    p.forEach((q) => { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }); p.slice().reverse().forEach((q) => { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); });
    const h = lo.slice(0, -1).concat(up.slice(0, -1)); const c = h.reduce((a, q) => [a[0] + q[0] / h.length, a[1] + q[1] / h.length], [0, 0]); return h.map((q) => [c[1] + (q[1] - c[1]) * 1.05, c[0] + (q[0] - c[0]) * 1.05]); };
  // per-zone customer stats from the same tree the bubbles use (so zone counts add up to the city and cluster totals)
  function zoneData() {
    const out = {};
    (tree.children || []).forEach((cl) => cl.children.forEach((ci) => ci.children.forEach((st) => st.mechs.forEach((m) => {
      const zk = zoneOf(ci.k, m.ll); if (!zk) return; const z = (out[zk] = out[zk] || { k: zk, cl: cl.k, city: ci.k, mechs: [] }); z.mechs.push(m);
    }))));
    Object.values(out).forEach((z) => { z.s = stats(z.mechs); const zz = ZBY[z.k]; z.name = zz.name; z.ll = zz.at || (() => { const ms = z.mechs; return ms.length ? [ms.reduce((a, m) => a + m.ll[0], 0) / ms.length, ms.reduce((a, m) => a + m.ll[1], 0) / ms.length] : ctr(zz.poly); })(); });
    return out;
  }

  /* ---------- Tree: root → clusters → cities → dark stores (→ customers) ---------- */
  const stats = (ms) => { const s = { total: ms.length, tx: 0, lapsed: 0, inactive: 0, never: 0 }; ms.forEach((m) => { s[m.st]++; }); s.pen = s.total ? s.tx / s.total : 0; return s; };
  const sumS = (xs) => { const s = { total: 0, tx: 0, lapsed: 0, inactive: 0, never: 0 }; xs.forEach((x) => ['total', 'tx', 'lapsed', 'inactive', 'never'].forEach((k) => { s[k] += x.s[k]; })); s.pen = s.total ? s.tx / s.total : 0; return s; };
  const ctr = (lls) => [lls.reduce((a, x) => a + x[0], 0) / lls.length, lls.reduce((a, x) => a + x[1], 0) / lls.length];
  let tree = null, treeSig = '';
  function realCluster(cl, cms) {
    const X = P.cxGeo; const fx = X.facts();
    const byCity = {}; cms.forEach((m) => { (byCity[m.city] = byCity[m.city] || []).push(m); });
    const cities = Object.entries(byCity).map(([cid, ms]) => {
      // Client (12 Nov 2026): geography is dark store → city → cluster; "area" is not a management level. A city opens into its dark stores.
      const byStore = P.groupBy(ms, (m) => m.store || 'NONE');
      const snames = Object.keys(byStore).sort(); const big = ['DEL', 'GGN', 'NOI'].includes(cid);
      const stores = Object.entries(byStore).map(([sid, sms]) => {
        // Real dark-store location when known; otherwise spread stores evenly around the city centre so no two sit on top of each other
        const j = snames.indexOf(sid), nA = snames.length, ring = big && j % 2 ? 1 : 0;
        const a = (j / nA) * Math.PI * 2 + hash(cid + sid) * 0.5, r = (big ? (ring ? 0.075 : 0.045) : 0.035) + hash(sid) * 0.012; const base = CITY_LL[cid] || [28.6, 77.2];
        const all = STORE_LL[sid] || [base[0] + Math.sin(a) * r * 0.86, base[1] + Math.cos(a) * r];
        const mechs = sms.map((m) => {
          const f = fx.get(m.id) || {}; const st = f.tx ? 'tx' : f.never ? 'never' : f.inactive ? 'inactive' : 'lapsed';
          // Pin geometry only: the customer's street (locality from the address, OpenStreetMap points) when available
          const RA = OSM.areas && OSM.areas[cid + '|' + m.area];
          if (RA && RA.p.length) { const q = RA.p[Math.floor(hash(m.id) * RA.p.length) % RA.p.length]; const j1 = (hash(m.id + 'j') - 0.5) * 0.00016, j2 = (hash(m.id + 'k') - 0.5) * 0.00016;
            return { id: m.id, name: m.name, owner: m.owner, phone: m.phone, st, last: m.lastOrderDays, aov: m.aov || 0, ll: [q[0] + j1, q[1] + j2], real: true }; }
          const b = hash(m.id) * Math.PI * 2, sh = 0.62 + 0.38 * Math.sin(3 * b + hash(sid) * 6) * Math.cos(2 * b + hash(sid + 'x') * 6), rr = Math.sqrt(hash(m.id + 'r')) * 0.016 * (0.55 + Math.abs(sh));
          return { id: m.id, name: m.name, owner: m.owner, phone: m.phone, st, last: m.lastOrderDays, aov: m.aov || 0, ll: [all[0] + Math.sin(b) * rr * 0.86, all[1] + Math.cos(b) * rr], real: true };
        });
        return { kind: 2, k: sid, key: sid, name: sid === 'NONE' ? 'No dark store' : P.storeName(sid), ll: all, mechs, s: stats(mechs) };
      });
      return { kind: 1, k: cid, name: (D.cityById[cid] || {}).name || cid, ll: CITY_LL[cid] || ctr(stores.map((a) => a.ll)), children: stores.sort((a, b) => b.s.total - a.s.total), s: sumS(stores) };
    });
    return { kind: 0, id: cl.id, k: cl.id, name: cl.name, sub: cl.sub, states: cl.states, ll: cl.ll, children: cities.sort((a, b) => b.s.total - a.s.total), s: sumS(cities), real: true };
  }
  function buildTree() {
    const sig = JSON.stringify([P.S.f, P.cxGeo.S.spoc, P.cxGeo.S.ver, !!OSM.areas]);
    if (tree && sig === treeSig) return tree;
    treeSig = sig;
    // Real data only: the clusters in the current geo scope, built from PD.mechanics (totals = Overview KPIs)
    const by = P.groupBy(P.cxGeo.scopeMechs(), (m) => m.cluster);
    const cls = Object.entries(by).map(([id, cms]) => {
      const cityIds = P.uniq(cms.map((m) => m.city)); const lls = cityIds.map((c) => CITY_LL[c]).filter(Boolean);
      const meta = { id, name: ((D.clusters || []).find((c) => c.id === id) || {}).name || id, sub: cityIds.map((c) => (D.cityById[c] || {}).name || c).join(' · '), states: CL_STATES[id] || ['Delhi', 'Haryana', 'Uttar Pradesh'], ll: lls.length ? ctr(lls) : [28.6, 77.2] };
      return realCluster(meta, cms);
    }).sort((a, b) => b.s.total - a.s.total);
    tree = { kind: -1, name: 'All clusters', children: cls, s: sumS(cls) };
    return tree;
  }

  /* ---------- Map ---------- */
  let host = null, map = null, panel = null, layers = {}, path = [], fitted = false, filt = 'all', q = '', selM = null; // selM: the customer shown in the side card (25 Nov)
  const node = () => path[path.length - 1];
  const fOK = (m) => filt === 'all' || (filt === 'exc' ? (m.st === 'inactive' || m.st === 'never') : m.st === filt);
  const tipFmt = (t) => `<div class="gm-tt">${t}</div>`;
  const segBar = (s) => `<div class="gm-seg">${ST.map(([k, , c]) => (s[k] ? `<i style="flex:${s[k]};background:${P.fill ? P.fill(c) : c}"></i>` : '')).join('')}</div>`;
  const tipStats = (n) => `${segBar(n.s)}${ST.map(([k, l, c]) => `<span><i style="background:${c}"></i>${l}<em>${P.num(n.s[k])}</em></span>`).join('')}<span class="t">Customers<em>${P.num(n.s.total)}</em></span><span class="t2">Transacting share<em>${P.pct(n.s.pen)}</em></span>`;
  // Donut of the customer mix (Transacting / At risk / Inactive 60+ d / Never ordered); hover a slice for its details
  const donut = (s) => {
    const R = 34, C = 2 * Math.PI * R, tot = Math.max(1, s.total); let off = 0;
    const arcs = ST.map(([k, l, c]) => { const v = s[k]; if (!v) return ''; const len = C * v / tot, gap = Math.min(2, len / 3);
      const el = `<circle class="gm-ds" cx="44" cy="44" r="${R}" fill="none" stroke="${c}" stroke-width="14" stroke-dasharray="${(len - gap).toFixed(2)} ${(C - len + gap).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 44 44)" data-seg="${esc(l)}|${P.num(v)}|${P.pct(v / tot)}" data-c="${c}"><title>${esc(l)}: ${P.num(v)} · ${P.pct(v / tot)}</title></circle>`; off += len; return el; }).join('');
    return `<div class="gm-donut"><svg viewBox="0 0 88 88" role="img" aria-label="Customer mix">${arcs}</svg><div class="gm-dtip" hidden></div></div>`;
  };
  const ramp = (t) => { const a = [0xbf, 0xd1, 0xf5], b = [0x2f, 0x55, 0xa8]; t = Math.max(0, Math.min(1, t)); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

  /* ---------- Google-Maps-style base, drawn as vectors (tile images cannot load in the published artifact) ----------
     Approximate real geometry for Delhi NCR: rivers, green ridges, airport, national highways, expressways, ring roads, place names. */
  const LAND = '#f5f3ee', LAND2 = '#efede7', URBAN = '#eeebe4', WATER = '#aadaff', PARK = '#cbe6c5', AIR = '#e4e2dc';
  const RIVERS = [
    ['Yamuna', 9, [[29.08, 77.21], [28.95, 77.22], [28.85, 77.21], [28.78, 77.225], [28.72, 77.235], [28.68, 77.245], [28.645, 77.255], [28.615, 77.262], [28.585, 77.27], [28.56, 77.29], [28.535, 77.31], [28.5, 77.33], [28.46, 77.355], [28.42, 77.39], [28.37, 77.42], [28.31, 77.46], [28.24, 77.5]]],
    ['Hindon', 5, [[28.9, 77.39], [28.8, 77.405], [28.72, 77.42], [28.67, 77.44], [28.62, 77.43], [28.57, 77.45], [28.52, 77.47], [28.47, 77.48], [28.41, 77.47]]],
    ['Agra Canal', 3, [[28.56, 77.3], [28.5, 77.31], [28.44, 77.33], [28.37, 77.35], [28.29, 77.37]]],
  ];
  const LAKES = [[[28.43, 77.15], [28.44, 77.17], [28.425, 77.18], [28.415, 77.16]], [[28.35, 77.21], [28.36, 77.23], [28.345, 77.24], [28.335, 77.22]]];
  const PARKS = [
    ['Delhi Ridge', [[28.71, 77.2], [28.69, 77.215], [28.66, 77.205], [28.63, 77.19], [28.6, 77.17], [28.58, 77.16], [28.59, 77.145], [28.62, 77.165], [28.65, 77.18], [28.69, 77.195]]],
    ['Asola Bhatti', [[28.51, 77.2], [28.5, 77.26], [28.46, 77.27], [28.43, 77.24], [28.44, 77.19], [28.48, 77.18]]],
    ['Aravalli', [[28.47, 77.08], [28.45, 77.13], [28.4, 77.14], [28.36, 77.1], [28.38, 77.06], [28.43, 77.05]]],
    ['Okhla Sanctuary', [[28.57, 77.3], [28.565, 77.315], [28.55, 77.31], [28.555, 77.297]]],
    ['City Forest', [[28.69, 77.39], [28.685, 77.405], [28.675, 77.4], [28.68, 77.388]]],
  ];
  const AIRPORT = [[28.578, 77.068], [28.58, 77.12], [28.552, 77.125], [28.548, 77.07]];
  // [name, shield, class, points]  class: hw = national highway/expressway (yellow), mj = major road (white)
  const ROADS = [
    ['NH 48', '48', 'hw', [[28.6, 77.19], [28.57, 77.15], [28.54, 77.12], [28.5, 77.09], [28.47, 77.065], [28.44, 77.04], [28.41, 77.0], [28.37, 76.95], [28.33, 76.9], [28.28, 76.84]]],
    ['NH 44', '44', 'hw', [[28.69, 77.18], [28.74, 77.155], [28.8, 77.135], [28.87, 77.105], [28.94, 77.07], [29.0, 77.04], [29.08, 77.0]]],
    ['NH 19', '19', 'hw', [[28.59, 77.25], [28.55, 77.27], [28.51, 77.295], [28.47, 77.305], [28.42, 77.315], [28.37, 77.318], [28.32, 77.325], [28.24, 77.33]]],
    ['NH 9', '9', 'hw', [[28.63, 77.28], [28.635, 77.32], [28.645, 77.36], [28.66, 77.41], [28.675, 77.45], [28.7, 77.5], [28.74, 77.57]]],
    ['Noida–Greater Noida Expy', '', 'hw', [[28.57, 77.32], [28.54, 77.35], [28.51, 77.385], [28.48, 77.42], [28.46, 77.46], [28.44, 77.5]]],
    ['DND Flyway', '', 'hw', [[28.585, 77.27], [28.578, 77.29], [28.57, 77.315]]],
    ['Eastern Peripheral Expy', '', 'hw', [[28.97, 77.08], [28.9, 77.19], [28.82, 77.31], [28.73, 77.43], [28.6, 77.49], [28.46, 77.5], [28.33, 77.42], [28.24, 77.34]]],
    ['KMP Expy', '', 'hw', [[28.97, 77.08], [28.86, 76.98], [28.72, 76.91], [28.58, 76.88], [28.45, 76.87], [28.34, 76.9]]],
    ['Dwarka Expy', '', 'hw', [[28.58, 77.06], [28.54, 77.03], [28.5, 77.01], [28.45, 77.0], [28.41, 77.0]]],
    ['Ring Road', '', 'mj', [[28.7, 77.17], [28.705, 77.21], [28.69, 77.24], [28.66, 77.26], [28.62, 77.262], [28.59, 77.25], [28.57, 77.22], [28.565, 77.19], [28.575, 77.16], [28.61, 77.13], [28.65, 77.13], [28.68, 77.15], [28.7, 77.17]]],
    ['Outer Ring Road', '', 'mj', [[28.74, 77.1], [28.745, 77.16], [28.735, 77.22], [28.71, 77.27], [28.67, 77.29], [28.62, 77.295], [28.56, 77.27], [28.525, 77.22], [28.53, 77.15], [28.56, 77.09], [28.62, 77.06], [28.69, 77.06], [28.74, 77.1]]],
    ['Golf Course Rd', '', 'mj', [[28.48, 77.1], [28.45, 77.1], [28.42, 77.1]]],
    ['Sohna Rd', '', 'mj', [[28.43, 77.04], [28.4, 77.05], [28.36, 77.06], [28.3, 77.07]]],
    ['GT Road', '', 'mj', [[28.67, 77.25], [28.68, 77.31], [28.67, 77.36], [28.665, 77.41]]],
    ['Faridabad–Gurgaon Rd', '', 'mj', [[28.42, 77.31], [28.43, 77.24], [28.45, 77.17], [28.46, 77.1]]],
  ];
  const PLACES = [['Delhi', 28.6139, 77.209, 1], ['Gurgaon', 28.4595, 77.0266, 1], ['Noida', 28.5355, 77.391, 1], ['Ghaziabad', 28.6692, 77.4538, 1], ['Faridabad', 28.4089, 77.3178, 1], ['Sonipat', 28.9931, 77.0151, 1], ['Manesar', 28.3592, 76.9375, 1], ['Greater Noida', 28.4744, 77.504, 2], ['Bahadurgarh', 28.6928, 76.9373, 2], ['Ballabgarh', 28.3412, 77.3207, 2], ['Loni', 28.7514, 77.2884, 2], ['Dwarka', 28.5921, 77.046, 2], ['Rohini', 28.7366, 77.1132, 2], ['Saket', 28.5245, 77.2066, 2], ['Connaught Place', 28.6315, 77.2167, 2], ['Indirapuram', 28.6415, 77.3712, 2], ['Sohna', 28.2472, 77.0645, 2], ['IGI Airport', 28.5562, 77.1, 3]];
  function buildBase() {
    const L = window.L; const ll = (pts) => pts.map(([a, b]) => [a, b]);
    layers.green = L.layerGroup(); layers.water = L.layerGroup(); layers.roadsHw = L.layerGroup(); layers.roadsMj = L.layerGroup(); layers.places = L.layerGroup(); layers.places2 = L.layerGroup(); layers.shields = L.layerGroup();
    PARKS.forEach(([nm, pts]) => L.polygon(ll(pts), { pane: 'green', stroke: false, fillColor: PARK, fillOpacity: 1, smoothFactor: 1.5, interactive: false }).addTo(layers.green));
    L.polygon(ll(AIRPORT), { pane: 'green', stroke: false, fillColor: AIR, fillOpacity: 1, interactive: false }).addTo(layers.green);
    LAKES.forEach((pts) => L.polygon(ll(pts), { pane: 'water', stroke: false, fillColor: WATER, fillOpacity: 1, interactive: false }).addTo(layers.water));
    RIVERS.forEach(([nm, w, pts]) => L.polyline(ll(pts), { pane: 'water', color: WATER, weight: w, lineCap: 'round', lineJoin: 'round', smoothFactor: 1.2, interactive: false, className: 'gm-river' }).addTo(layers.water));
    ROADS.forEach(([nm, sh, k, pts]) => {
      const g = k === 'hw' ? layers.roadsHw : layers.roadsMj;
      L.polyline(ll(pts), { pane: 'roads', color: k === 'hw' ? '#e9bc62' : '#d9d6cf', weight: k === 'hw' ? 6 : 5, lineCap: 'round', lineJoin: 'round', interactive: false, className: 'gm-rc' }).addTo(g);
      L.polyline(ll(pts), { pane: 'roads', color: k === 'hw' ? '#fde293' : '#ffffff', weight: k === 'hw' ? 4 : 3, lineCap: 'round', lineJoin: 'round', interactive: false, className: 'gm-rf' }).addTo(g);
      if (sh) { const m = pts[Math.floor(pts.length / 2)]; L.marker(m, { pane: 'plbl', interactive: false, icon: L.divIcon({ className: 'gm-shield', html: `<span>${sh}</span>`, iconSize: [26, 16], iconAnchor: [13, 8] }) }).addTo(layers.shields); }
    });
    PLACES.forEach(([nm, a, b, rank]) => L.marker([a, b], { pane: 'plbl', interactive: false, icon: L.divIcon({ className: 'gm-place r' + rank + (ZN.has(nm) ? ' zn' : ''), html: `<span>${esc(nm)}</span>`, iconSize: [140, 16], iconAnchor: [70, -6] }) }).addTo(rank === 1 ? layers.places : layers.places2));
    RIVERS.slice(0, 2).forEach(([nm, w, pts]) => { const m = pts[Math.floor(pts.length * 0.6)]; L.marker(m, { pane: 'plbl', interactive: false, icon: L.divIcon({ className: 'gm-water-l', html: `<span>${nm}</span>`, iconSize: [80, 14], iconAnchor: [-6, 7] }) }).addTo(layers.places2); });
    ['green', 'water', 'roadsHw'].forEach((k) => layers[k].addTo(map));
    map.on('zoomend', () => { baseDetail(); if (node() && node().kind === 2) drawPins(); }); baseDetail();
  }
  // Detail by zoom, like a real map: more roads and names as you zoom in; road widths grow with zoom
  function baseDetail() {
    const z = map.getZoom(); const show = (k, on) => { const l = layers[k]; if (!l) return; if (on && !map.hasLayer(l)) l.addTo(map); if (!on && map.hasLayer(l)) map.removeLayer(l); };
    if (OSM.on) { const th = [8.5, 10.5, 12.5, 14.5]; (layers.osmPl || []).forEach((g, i) => { const on = z >= th[i]; if (on && !map.hasLayer(g)) g.addTo(map); if (!on && map.hasLayer(g)) map.removeLayer(g); }); if (host) host.dataset.z = z >= 11.5 ? 'hi' : z >= 9.5 ? 'mid' : 'lo'; return; }
    show('roadsMj', z >= 9.5); show('shields', z >= 9); show('places', z >= 8.5 && node() && node().kind < 2); show('places2', z >= 10.5);
    const k = Math.max(0.6, Math.min(2.2, (z - 8) / 3));
    if (layers.roadsHw) layers.roadsHw.eachLayer((l) => l.setStyle({ weight: (l.options.className === 'gm-rc' ? 6 : 4) * k }));
    if (layers.roadsMj) layers.roadsMj.eachLayer((l) => l.setStyle({ weight: (l.options.className === 'gm-rc' ? 5 : 3) * k }));
    if (layers.water) layers.water.eachLayer((l) => { if (l.options.className === 'gm-river') l.setStyle({ weight: Math.max(2, (l._baseW = l._baseW || l.options.weight) * k) }); });
    if (host) host.dataset.z = z >= 11.5 ? 'hi' : z >= 9.5 ? 'mid' : 'lo';
  }
  // Dark-store level: a local street grid around the customers (sample geometry; disabled), so customer pins sit on streets like a real map
  function drawStreets(n) {
    const L = window.L; if (layers.streets) layers.streets.remove(); layers.streets = L.layerGroup().addTo(map);
    if (true || !n || n.kind !== 2 || !n.mechs.length) return;
    const lats = n.mechs.map((m) => m.ll[0]), lngs = n.mechs.map((m) => m.ll[1]);
    const a0 = Math.min(...lats) - 0.006, a1 = Math.max(...lats) + 0.006, b0 = Math.min(...lngs) - 0.006, b1 = Math.max(...lngs) + 0.006;
    const rot = hash(n.name) * 0.5 - 0.25; const cA = (a0 + a1) / 2, cB = (b0 + b1) / 2;
    const R = ([a, b]) => { const da = a - cA, db = b - cB; return [cA + da * Math.cos(rot) - db * Math.sin(rot) * 0.86, cB + db * Math.cos(rot) + da * Math.sin(rot) / 0.86]; };
    const step = 0.0032; let i = 0;
    for (let a = a0; a <= a1; a += step * (0.8 + hash(n.name + 'a' + i++) * 0.6)) { const main = i % 4 === 0; L.polyline([R([a, b0]), R([a + (hash(n.name + i) - 0.5) * 0.002, b1])], { pane: 'streets', color: main ? '#ffffff' : '#fbfaf8', weight: main ? 5 : 2.5, interactive: false }).addTo(layers.streets); }
    i = 0;
    for (let b = b0; b <= b1; b += step * (0.8 + hash(n.name + 'b' + i++) * 0.6)) { const main = i % 4 === 0; L.polyline([R([a0, b]), R([a1, b + (hash(n.name + 'x' + i) - 0.5) * 0.002])], { pane: 'streets', color: main ? '#ffffff' : '#fbfaf8', weight: main ? 5 : 2.5, interactive: false }).addTo(layers.streets); }
    // a couple of small parks between streets
    for (let k = 0; k < 3; k++) { const pa = a0 + hash(n.name + 'p' + k) * (a1 - a0), pb = b0 + hash(n.name + 'q' + k) * (b1 - b0), d = 0.0012 + hash(n.name + 'r' + k) * 0.0015; L.polygon([R([pa, pb]), R([pa + d, pb]), R([pa + d, pb + d * 1.4]), R([pa, pb + d * 1.4])], { pane: 'green', stroke: false, fillColor: PARK, fillOpacity: 1, interactive: false }).addTo(layers.streets); }
  }

  /* ---------- Real map: pre-rendered OpenStreetMap tiles (Google-like style), packed into a few files under tiles/ ----------
     index.json maps z/x/y → [pack, offset, length]; packs are fetched once and sliced into WebP blobs. Missing tiles (outside the
     rendered area) are drawn by scaling up the nearest rendered parent. If tiles/ is missing the hand-drawn vector base stays. */
  const OSM = { idx: null, packs: {}, areas: null, places: null, on: false };
  const LAND_T = '#efeee9';
  // Tiles and map data load as plain <script> files (no fetch: the published viewer may block fetch, scripts always load)
  const loadJS = (src) => new Promise((ok, no) => { const el = document.createElement('script'); el.src = src; el.async = true; el.onload = () => ok(); el.onerror = () => no(new Error(src)); document.head.appendChild(el); });
  const PACKW = {}; window.PGEO_T = (nm, b64) => { const bin = atob(b64); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); (PACKW[nm] || []).forEach((f) => f(u.buffer)); PACKW[nm] = null; OSM.raw[nm] = u.buffer; };
  OSM.raw = {};
  const packBuf = (nm) => OSM.packs[nm] || (OSM.packs[nm] = new Promise((ok, no) => { if (OSM.raw[nm]) return ok(OSM.raw[nm]); (PACKW[nm] = PACKW[nm] || []).push(ok); loadJS('tiles/' + nm + '.js').catch(no); }));
  const tileBmp = (z, x, y) => { const e = OSM.idx.tiles[z + '/' + x + '/' + y]; if (!e) return null; return packBuf(e[0]).then((buf) => createImageBitmap(new Blob([buf.slice(e[1], e[1] + e[2])], { type: 'image/webp' }))); };
  function osmLayer() {
    const L = window.L;
    const Layer = L.GridLayer.extend({
      createTile(c, done) {
        const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); g.fillStyle = LAND_T; g.fillRect(0, 0, 256, 256);
        let z = c.z, x = c.x, y = c.y, k = 1; let p = null;
        while (z >= 9 && !(p = tileBmp(z, x, y))) { z--; x = Math.floor(x / 2); y = Math.floor(y / 2); k *= 2; }
        if (!p) { setTimeout(() => done(null, cv), 0); return cv; }
        p.then((bm) => { const sx = ((c.x % k) + k) % k * (256 / k), sy = ((c.y % k) + k) % k * (256 / k); g.imageSmoothingQuality = 'high'; g.drawImage(bm, sx, sy, 256 / k, 256 / k, 0, 0, 256, 256); done(null, cv); }).catch((e) => done(e, cv));
        return cv;
      },
    });
    return new Layer({ pane: 'osm', minZoom: 4, maxZoom: 18, keepBuffer: 3, updateWhenZooming: false });
  }
  // one shared load of the tile index / place names (the Customer Coverage Map and the Field Activity map both use it)
  const osmData = () => OSM.p || (OSM.p = (window.PGEO_META ? Promise.resolve() : loadJS('tiles/meta.js')).then(() => { const M = window.PGEO_META; if (!M) throw new Error('no map data'); OSM.idx = OSM.idx || M.idx; return M; }));
  /* Same real base map (tiles + place names that appear by zoom) on another Leaflet map — used by Beat Plans & Field → Field Activity.
     Resolves true once the tiles are on; rejects if the tiles are not bundled (the caller keeps its own outline base). */
  P.osmBase = (m) => osmData().then((M) => {
    const L = window.L; if (!m.getPane('osm')) m.createPane('osm').style.zIndex = 205;
    if (!m.getPane('plbl')) { m.createPane('plbl').style.zIndex = 250; m.getPane('plbl').style.pointerEvents = 'none'; }
    osmLayer().addTo(m);
    const pl = [1, 2, 3, 4].map(() => L.layerGroup());
    (M.places || []).forEach(([nm, a, b, r]) => { L.marker([a, b], { pane: 'plbl', interactive: false, icon: L.divIcon({ className: 'gm-place r' + Math.min(r, 3) + (ZN.has(nm) ? ' zn' : ''), html: `<span>${esc(nm)}</span>`, iconSize: [160, 16], iconAnchor: [80, 8] }) }).addTo(pl[Math.min(r, 4) - 1]); });
    const th = [8.5, 10.5, 12.5, 14.5]; const upd = () => { const z = m.getZoom(); pl.forEach((g, i) => { const on = z >= th[i]; if (on && !m.hasLayer(g)) g.addTo(m); if (!on && m.hasLayer(g)) m.removeLayer(g); }); };
    m.on('zoomend', upd); upd(); return true;
  });
  /* v885 (7 Dec user: real streets for every city, not only Delhi NCR): one city's tiles outside NCR (tiles/c-<city>-m.js holds
     its tile index, dark-store anchors on real roads, customer points on real streets and place names). Resolves the city's data. */
  const CITY = {}; window.PGEO_CM = (nm, d) => { const c = CITY[nm] || (CITY[nm] = {}); c.d = d; (c.w || []).forEach((f) => f(d)); c.w = null; };
  const citySlug = (nm) => String(nm).toLowerCase().replace(/\s+/g, '-');
  P.osmCityData = (nm) => { const c = CITY[nm] || (CITY[nm] = {}); return c.p || (c.p = osmData().then(() => new Promise((ok, no) => { if (c.d) return ok(c.d); (c.w = c.w || []).push(ok); loadJS('tiles/c-' + citySlug(nm) + '-m.js').catch(no); })).then((d) => { Object.assign(OSM.idx.tiles, d.tiles); return d; })); };
  P.osmCityAdd = (m, nm) => P.osmCityData(nm).then((d) => {
    const L = window.L; m._vzCity = m._vzCity || {}; if (m._vzCity[nm]) return d;
    m.eachLayer((l) => { if (l.options && l.options.pane === 'osm' && l.redraw) l.redraw(); });
    const pl = [1, 2, 3, 4].map(() => L.layerGroup());
    (d.places || []).forEach(([pn, a, b, r]) => { L.marker([a, b], { pane: 'plbl', interactive: false, icon: L.divIcon({ className: 'gm-place r' + Math.min(r, 3), html: `<span>${esc(pn)}</span>`, iconSize: [160, 16], iconAnchor: [80, 8] }) }).addTo(pl[Math.min(r, 4) - 1]); });
    const th = [8.5, 10.5, 12.5, 14.5]; const upd = () => { const z = m.getZoom(); pl.forEach((g, i) => { const on = z >= th[i]; if (on && !m.hasLayer(g)) g.addTo(m); if (!on && m.hasLayer(g)) m.removeLayer(g); }); };
    m.on('zoomend', upd); upd(); m._vzCity[nm] = 1; return d;
  });
  function loadOSM() {
    osmData().then(() => { const M = window.PGEO_META; if (!M) throw new Error('no map data'); const idx = M.idx, areas = M.areas, places = M.places;
      OSM.idx = idx; OSM.areas = areas; OSM.places = places; OSM.on = true;
      const L = window.L; map.createPane('osm').style.zIndex = 205; osmLayer().addTo(map);
      // the hand-drawn base is replaced by the real map
      ['green', 'water', 'roadsHw', 'roadsMj', 'places', 'places2', 'shields', 'streets', 'ncr'].forEach((k) => { if (layers[k] && map.hasLayer(layers[k])) map.removeLayer(layers[k]); });
      layers.osmPl = [1, 2, 3, 4].map(() => L.layerGroup());
      places.forEach(([nm, a, b, r]) => { const g = layers.osmPl[Math.min(r, 4) - 1]; L.marker([a, b], { pane: 'plbl', interactive: false, icon: L.divIcon({ className: 'gm-place r' + Math.min(r, 3) + (ZN.has(nm) ? ' zn' : ''), html: `<span>${esc(nm)}</span>`, iconSize: [160, 16], iconAnchor: [80, 8] }) }).addTo(g); });
      map.setMaxZoom(17);
      host.querySelector('.gm-src').innerHTML = 'Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';
      treeSig = ''; buildTree(); setPath(path.slice(1).map((p) => p.k));
      draw(true);
    }).catch(() => { /* no tiles bundled: keep the vector base */ });
  }

  function ensureMap() {
    if (map) return;
    const L = window.L;
    host = document.createElement('div'); host.className = 'gm-host';
    host.innerHTML = `<div class="gm-map" id="gm-map"></div>
      <div class="gm-zoom"><button type="button" class="btn sm icon" data-gm="in" aria-label="Zoom in" title="Zoom in">+</button><button type="button" class="btn sm icon" data-gm="out" aria-label="Zoom out" title="Zoom out">−</button><button type="button" class="btn sm icon" data-gm="fit" aria-label="Fit to view" title="Fit to view">⤢</button></div>
      <div class="gm-key"></div>
      <aside class="gm-panel" aria-label="Selected geography details"></aside>
      <div class="gm-src"></div>`;
    panel = host.querySelector('.gm-panel');
    map = L.map(host.querySelector('#gm-map'), { zoomControl: false, attributionControl: false, minZoom: 4, maxZoom: 15, zoomSnap: 0.25, wheelPxPerZoomLevel: 90 });
    map.setView([22.5, 80], 5);
    [['land', 200], ['dist', 210], ['green', 220], ['water', 230], ['streets', 235], ['roads', 240], ['plbl', 250], ['lbl', 260], ['pins', 600], ['bub', 610]].forEach(([p, z]) => { map.createPane(p).style.zIndex = z; });
    map.getPane('streets').style.pointerEvents = 'none'; map.getPane('roads').style.pointerEvents = 'none'; map.getPane('plbl').style.pointerEvents = 'none';
    L.DomEvent.disableScrollPropagation(panel); L.DomEvent.disableClickPropagation(panel);
    host.addEventListener('click', (e) => {
      if (e.target.closest('.gm-mech-a')) return; // call / WhatsApp keep their own behaviour inside a clickable customer card
      const b = e.target.closest('[data-gm]'); if (!b) return; e.preventDefault(); e.stopPropagation();
      const v = b.dataset.gm;
      if (v === 'in') map.zoomIn(); else if (v === 'out') map.zoomOut(); else if (v === 'fit') fit();
      else if (v === 'up') { path = path.slice(0, +b.dataset.i + 1); filt = 'all'; q = ''; selM = null; draw(); }
      else if (v === 'go') { const n = node().children[+b.dataset.i]; if (n) { path.push(n); filt = 'all'; q = ''; selM = null; draw(); } }
      else if (v === 'f') { filt = b.dataset.k; drawPanel(); if (node().kind === 2) drawPins(); }
      else if (v === 'mech' && b.dataset.id) { selM = b.dataset.id; drawPanel(); }
      else if (v === 'back') { selM = null; drawPanel(); }
    });
    host.addEventListener('mouseover', (e) => { const g = e.target.closest('[data-seg]'); const tip = host.querySelector('.gm-dtip'); if (!tip) return;
      if (!g) { tip.hidden = true; return; } const [l, v, p] = g.dataset.seg.split('|'); tip.innerHTML = `<i style="background:${g.dataset.c}"></i><b>${l}</b><span>${v} · ${p}</span>`; tip.hidden = false; });
    host.addEventListener('mouseover', (e) => { const r = e.target.closest('[data-rk]'); let t = host.querySelector('.gm-rtip');
      if (!r) { if (t) t.hidden = true; return; } const c = node().children && node().children[+r.dataset.rk]; if (!c) return;
      if (!t) { t = document.createElement('div'); t.className = 'gm-rtip gm-tt'; host.appendChild(t); }
      const s2 = c.s; t.innerHTML = `<b>${esc(c.name)}</b><small>${P.num(s2.total)} customers</small>${segBar(s2)}${ST.map(([k, l, col]) => `<span><i style="background:${col}"></i>${l}<em>${P.num(s2[k])} · ${P.pct(s2[k] / Math.max(1, s2.total))}</em></span>`).join('')}`;
      const hb = host.getBoundingClientRect(), rb = r.getBoundingClientRect(); t.hidden = false; t.style.top = (rb.bottom - hb.top + 6) + 'px'; t.style.left = Math.max(8, rb.left - hb.left - 8) + 'px'; });
    host.addEventListener('mouseout', (e) => { if (e.target.closest && e.target.closest('[data-rk]')) { const t = host.querySelector('.gm-rtip'); if (t) t.hidden = true; } });
    host.addEventListener('mouseout', (e) => { if (e.target.closest && e.target.closest('[data-seg]')) { const tip = host.querySelector('.gm-dtip'); if (tip) tip.hidden = true; } });
    host.addEventListener('input', (e) => { if (e.target.matches('[data-gm-q]')) { q = e.target.value.toLowerCase(); drawList(); } });
    host.addEventListener('keydown', (e) => { const r = e.target.closest && e.target.closest('.gm-mech-go'); if (r && e.target === r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selM = r.dataset.id; drawPanel(); } });
    host.addEventListener('change', (e) => { if (e.target.matches('[data-gm-f]')) { e.stopPropagation(); filt = e.target.value; drawPanel(); if (node().kind === 2) drawPins(); } });
    // Base: sea + land + state borders (a real map look without tiles)
    const G = window.PGEO;
    layers.land = L.layerGroup().addTo(map); layers.states = {};
    G.india.states.forEach((s) => {
      const ll = s.p.map((r) => [r.map(([x, y]) => [y, x])]);
      layers.states[s.n] = L.polygon(ll, { pane: 'land', fillRule: 'nonzero', stroke: false, fillColor: LAND, fillOpacity: 1, interactive: false }).addTo(layers.land);
    });
    L.polyline(G.india.lines.map((l) => l.map(([x, y]) => [y, x])), { pane: 'land', color: '#c3ccda', weight: 0.9, interactive: false }).addTo(layers.land);
    // State names (larger states only, shown in the all-clusters view)
    layers.stLbl = L.layerGroup(); const COVSET = new Set(['Delhi', 'Haryana', 'Uttar Pradesh']);
    G.india.states.forEach((s) => {
      let best = null, area = 0; s.p.forEach((r) => { const a = Math.abs(r.reduce((acc, p, i) => { const q2 = r[(i + 1) % r.length]; return acc + p[0] * q2[1] - q2[0] * p[1]; }, 0)); if (a > area) { area = a; best = r; } });
      if (!best || area < 6 || COVSET.has(s.n)) return; const c = ctr(best.map(([x, y]) => [y, x]));
      L.marker(c, { pane: 'lbl', interactive: false, icon: L.divIcon({ className: 'gm-st', html: `<span>${esc(s.n)}</span>`, iconSize: [120, 14], iconAnchor: [60, 7] }) }).addTo(layers.stLbl);
    });
    layers.ncr = L.layerGroup();
    (G.ncr || []).forEach((d) => { const ll = d.p.map((r) => [r.map(([x, y]) => [y, x])]); L.polygon(ll, { pane: 'dist', fillRule: 'nonzero', color: '#c5c3bd', weight: 1, dashArray: '4 4', fillColor: d.c ? URBAN : LAND, fillOpacity: 1, interactive: false }).addTo(layers.ncr); });
    layers.canvas = L.canvas({ pane: 'pins', padding: 0.3 });
    let zmWas = null; map.on('zoomend', () => { if (!tree || !path.length || !layers.bub || node().kind !== -1) { zmWas = null; return; } const zm = zoneMode(); if (zm !== zmWas) { zmWas = zm; drawBubbles(); drawZones(); const k = host.querySelector('.gm-key'); if (k) k.innerHTML = `<span><i class="bb"></i>Bubble size = customers</span><span><i class="gr"></i>Darker = higher transacting share</span>${zm ? '<span><i class="zc"></i>Outlined areas · blue NC1, amber NC2 (district boundaries)</span>' : '<span><i class="zc"></i>Outlined areas · blue NC1, amber NC2 (district boundaries)</span>'}`; } });
    buildBase(); loadOSM();
  }

  function fit(quick) {
    const n = node(); const L = window.L; let pts = [];
    if (n.kind === 2) pts = n.mechs.map((m) => m.ll);
    else if (n.kind === -1) pts = n.children.flatMap((c) => c.children.map((x) => x.ll));
    else pts = n.children.map((c) => c.ll).concat(n.kind === 0 && n.children.length < 3 ? [n.ll] : []);
    if (!pts.length) return;
    const b = L.latLngBounds(pts); const pad = n.kind === -1 ? 0 : 0.012;
    const bb = b.pad(n.kind === 2 ? 0.15 : n.kind === -1 ? 0.12 : 0.25 + pad); const opt = { paddingTopLeft: [24, 24], paddingBottomRight: [404, 56], maxZoom: n.kind === 2 ? (OSM.on ? 16 : 14.5) : 12.5 };
    const z = map.getBoundsZoom(bb, false, L.point(428, 80)); if (n.kind === -1) rootZ = Math.min(z, opt.maxZoom); // big jumps (e.g. dark store → India) are not animated: markers would land mid-animation
    map.fitBounds(bb, Object.assign(opt, { animate: !quick && Math.abs(z - map.getZoom()) <= 2.5 }));
  }

  function setPath(keys) { path = [tree]; if (tree.children.length === 1) path.push(tree.children[0]); (keys || []).forEach((k) => { if (path[path.length - 1].k === k) return; const c = (node().children || []).find((x) => x.k === k); if (c) path.push(c); }); }
  function draw(quick) {
    const L = window.L; const n = node(); P.S.cxCov = path.slice(1).map((p) => p.k);
    fit(quick || true);
    ['bub', 'pins'].forEach((k) => { if (layers[k]) layers[k].remove(); layers[k] = L.layerGroup().addTo(map); });
    // State tint: covered states light blue; the selected cluster's states stronger
    const cl = path[1]; const cov = new Set(tree.children.flatMap((c) => c.states));
    Object.entries(layers.states).forEach(([nm, poly]) => poly.setStyle({ fillColor: cov.has(nm) ? LAND : LAND2 }));
    drawStreets(n);
    if (n.kind === -1) { if (!map.hasLayer(layers.stLbl)) layers.stLbl.addTo(map); } else if (map.hasLayer(layers.stLbl)) map.removeLayer(layers.stLbl);
    const inNorth = !OSM.on; if (inNorth && !map.hasLayer(layers.ncr)) layers.ncr.addTo(map); if (!inNorth && map.hasLayer(layers.ncr)) map.removeLayer(layers.ncr);
    if (n.kind < 2) drawBubbles(); else drawPins();
    drawZones();
    host.querySelector('.gm-key').innerHTML = n.kind < 2
      ? `<span><i class="bb"></i>Bubble size = customers</span><span><i class="gr"></i>Darker = higher transacting share</span>`
      : ST.map(([, l, c]) => `<span><i style="background:${c}"></i>${l}</span>`).join('');
    drawPanel(); baseDetail();
  }
  let rootZ = 0;
  const zoneMode = () => { const n = node(); return n.kind === 0 || (n.kind === -1 && map.getZoom() >= rootZ + 0.75); };
  function drawZones() {
    const L = window.L; const n = node(); if (layers.zones) layers.zones.remove(); layers.zones = L.layerGroup().addTo(map);
    const zd = zoneData(); const zm = zoneMode(); map.getContainer().classList.toggle('gm-zm', zm); const cls = n.kind === -1 ? tree.children : [path[1]].filter(Boolean);
    // cluster area: its zones filled in the cluster colour with no inner borders, so the cluster reads as one shaded region (overview); inside a cluster it stays as a faint backdrop
    cls.forEach((cl) => { const zs = ZONES.filter((z) => Object.values(zd).some((d) => d.k === z.k && d.cl === cl.k)); if (!zs.length) return; const col = CL_COL[cl.k] || '#2f55a8';
      if (zm) return;
      // fill each area with no stroke, then outline only the cluster's outer border (edges shared by two of its areas cancel out), so NC1 and NC2 read as two regions
      zs.forEach((z) => { const rings = [z.poly].concat((z.holes || []).map((hk) => ZBY[hk].poly)); L.polygon(rings, { pane: 'dist', stroke: false, fillColor: col, fillOpacity: n.kind > 0 ? 0.04 : 0.1, interactive: false }).addTo(layers.zones); });
      const key = (p) => p[0].toFixed(3) + ',' + p[1].toFixed(3); const edges = new Map();
      zs.forEach((z) => [z.poly].concat((z.holes || []).map((hk) => ZBY[hk].poly)).forEach((r) => r.forEach((p, i) => { const q = r[(i + 1) % r.length]; const a = key(p), b = key(q); if (a === b) return; const k = a < b ? a + '|' + b : b + '|' + a; const e = edges.get(k); if (e) e.n++; else edges.set(k, { n: 1, seg: [p, q] }); })));
      const segs = []; edges.forEach((e) => { if (e.n === 1) segs.push(e.seg); });
      L.polyline(segs, { pane: 'dist', color: col, weight: 2, opacity: n.kind > 0 ? 0.35 : 0.9, interactive: false }).addTo(layers.zones);
    });
    if (!zm && n.kind < 1) return;
    // zone shapes: every zone in the cluster (overview zoomed in: all), or just the open city's zones
    const show = Object.values(zd).filter((d) => (n.kind <= 0 ? (n.kind === -1 || d.cl === n.k) : d.city === (path[2] || {}).k));
    show.forEach((d) => { const z = ZBY[d.k]; const col = CL_COL[d.cl] || '#2f55a8'; const rings = [z.poly].concat((z.holes || []).map((hk) => ZBY[hk].poly));
      L.polygon(rings, { pane: 'dist', color: col, weight: 1.8, opacity: 0.9, fillColor: col, fillOpacity: n.kind >= 1 ? 0.06 : 0.12, interactive: false }).addTo(layers.zones); });
  }
  function drawBubbles() {
    const L = window.L; const n = node(); layers.bub.clearLayers();
    if (zoneMode()) {
      // Zone bubbles: count of customers in each shaded area; click opens its city (Delhi, New Delhi and Delhi Cantonment open Delhi)
      const zs = Object.values(zoneData()).filter((d) => n.kind === -1 || d.cl === n.k); const mx = Math.max(1, ...zs.map((d) => d.s.total)); const pens = zs.map((d) => d.s.pen); const lo = Math.min(...pens), hi = Math.max(...pens);
      zs.forEach((d) => { const sz = Math.round(28 + Math.sqrt(d.s.total / mx) * 22); const t = hi > lo ? (d.s.pen - lo) / (hi - lo) : 0.6;
        const mk = L.marker(d.ll, { pane: 'bub', riseOnHover: true, icon: L.divIcon({ className: 'gm-node', html: `<span class="b" style="width:${sz}px;height:${sz}px;background:${ramp(t)}"><b>${kfmt(d.s.total)}</b></span><em>${esc(d.name)}</em>`, iconSize: [sz, sz], iconAnchor: [sz / 2, sz / 2] }) }).addTo(layers.bub);
        mk.bindTooltip(tipFmt(`<b>${esc(d.name)}</b><small>Zone · ${esc(d.cl)} · ${P.num(d.s.total)} customers · click to open ${esc((D.cityById[d.city] || {}).name || d.city)}</small>${tipStats(d)}`), { direction: 'top', offset: [0, -sz / 2], className: 'gm-tip', opacity: 1 });
        mk.on('click', () => { const cl = tree.children.find((c) => c.k === d.cl); const ci = cl && cl.children.find((c) => c.k === d.city); if (!ci) return; path = [tree, cl, ci]; filt = 'all'; q = ''; draw(); }); });
      return;
    }
    {
      // Children as bubbles: size = mechanics, colour = active share, label = name under the bubble
      const mx = Math.max(...n.children.map((c) => c.s.total), 1); const pens = n.children.map((c) => c.s.pen); const lo = Math.min(...pens), hi = Math.max(...pens);
      n.children.forEach((c, i) => {
        const sz = Math.round(30 + Math.sqrt(c.s.total / mx) * (n.kind === -1 ? 20 : 24)); const t = hi > lo ? (c.s.pen - lo) / (hi - lo) : 0.6;
        const lbl = n.kind === -1 ? `${esc(c.name)}<small>${esc(c.sub)}</small>` : esc(c.name);
        const ic = L.divIcon({ className: 'gm-node', html: `<span class="b" style="width:${sz}px;height:${sz}px;background:${ramp(t)}"><b>${kfmt(c.s.total)}</b></span><em>${lbl}</em>`, iconSize: [sz, sz], iconAnchor: [sz / 2, sz / 2] });
        const mk = L.marker(c.ll, { icon: ic, pane: 'bub', riseOnHover: true }).addTo(layers.bub);
        mk.bindTooltip(tipFmt(`<b>${esc(c.name)}</b><small>${LEVEL[n.kind + 2]} · ${n.kind < 1 ? P.num(c.children.length) + ' ' + CHILD[n.kind + 2] : P.num(c.s.total) + ' customers'} · click to open</small>${tipStats(c)}`), { direction: 'top', offset: [0, -sz / 2], className: 'gm-tip', opacity: 1 });
        mk.on('click', () => { path.push(c); filt = c.kind === 2 ? 'exc' : 'all'; q = ''; draw(); });
      });
    }
  }

  // Dark-store pins: only customers matching the filter (default: needs attention); nearby pins merge into count bubbles below z16
  function drawPins() {
    const L = window.L; const n = node(); if (!n || n.kind !== 2) return;
    if (layers.pins) layers.pins.remove(); layers.pins = L.layerGroup().addTo(map);
    const ms = n.mechs.filter(fOK); const z = map.getZoom(); const ORD = { inactive: 0, never: 1, lapsed: 2, tx: 3 };
    const WR = '<i class="gm-pdot"></i>'; // 25 Nov user: a plain location pin, no tool icon
    const pin = (m) => { const c = L.marker(m.ll, { pane: 'pins', icon: L.divIcon({ className: 'gm-shop', html: `<span style="background:${STC[m.st]}">${WR}</span>`, iconSize: [26, 32], iconAnchor: [13, 31], tooltipAnchor: [0, -28] }) }).addTo(layers.pins);
      c.bindTooltip(tipFmt(`<b>${esc(m.name)}</b><small>${esc(m.owner)}</small><span><i style="background:${STC[m.st]}"></i>${STL[m.st]}</span><span class="t">${m.last == null ? 'Never ordered' : 'Last order ' + (m.last === 0 ? 'today' : m.last + ' d ago')}</span>${m.aov ? `<span class="t2">Usual order<em>${P.inr(m.aov)}</em></span>` : ''}<span class="t2">Click for details</span>`), { direction: 'top', className: 'gm-tip', opacity: 1 });
      c.on('click', () => { selM = m.id; drawPanel(); }); };
    if (z >= 16) { ms.forEach(pin); return; }
    const cell = 44, groups = {};
    ms.forEach((m) => { const pt = map.project(m.ll, z); const k = Math.floor(pt.x / cell) + ':' + Math.floor(pt.y / cell); (groups[k] = groups[k] || []).push(m); });
    Object.values(groups).forEach((g) => {
      if (g.length === 1) { pin(g[0]); return; }
      const worst = g.slice().sort((a, b) => ORD[a.st] - ORD[b.st])[0].st; const ll = [g.reduce((a, m) => a + m.ll[0], 0) / g.length, g.reduce((a, m) => a + m.ll[1], 0) / g.length];
      const sz = g.length > 30 ? 40 : g.length > 10 ? 34 : 28; const cnt = {}; g.forEach((m) => { cnt[m.st] = (cnt[m.st] || 0) + 1; });
      const mk = L.marker(ll, { pane: 'bub', icon: L.divIcon({ className: 'gm-cl', html: `<span style="width:${sz}px;height:${sz}px;background:${STC[worst]}">${g.length}</span>`, iconSize: [sz, sz], iconAnchor: [sz / 2, sz / 2] }) }).addTo(layers.pins);
      mk.bindTooltip(tipFmt(`<b>${g.length} customers here</b><small>Click to zoom in</small>${ST.filter(([k]) => cnt[k]).map(([k, l, c]) => `<span><i style="background:${c}"></i>${l}<em>${cnt[k]}</em></span>`).join('')}`), { direction: 'top', className: 'gm-tip', opacity: 1 });
      mk.on('click', () => map.setView(ll, Math.min(17, z + 2)));
    });
  }

  // 25 Nov user: clicking a customer (pin or list row) swaps the side card to that customer, without leaving the map
  const WA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>'; // 25 Nov user: the message icon used elsewhere
  function mechCard(n) {
    const pm = (n.mechs || []).find((x) => x.id === selM); if (!pm) { selM = null; return null; }
    const m = D.mechById[selM] || {}; const se = m.se && D.seById[m.se]; const dA = (d) => (d == null ? 'Never' : d === 0 ? 'Today' : d === 1 ? 'Yesterday' : d + ' days ago');
    // 25 Nov user: clearer card · who, status, four facts in a grid, the SE, one AI next step, actions at the foot
    const ini = String(pm.name || '?').split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
    const f = (l, v, cls) => `<div class="gm-mf"><span>${l}</span><b class="${cls || ''}">${v}</b></div>`;
    const lo = pm.last == null ? null : pm.last; const ord = D.orders.filter((o) => o.mech === pm.id && o.status !== 'Cancelled' && o.daysAgo < (D.elapsedDays || 25)).length;
    const next = pm.st === 'new' ? 'New customer: get the first order on the next visit.' : lo != null && lo >= 60 ? `No order in ${lo} days; usual order ${pm.aov ? P.inr(pm.aov) : 'unknown'}. ${se ? `Ask ${esc(se.name.split(' ')[0])} to visit.` : 'Win-back needs an SE first.'}` : lo != null && lo >= 30 ? `Due for a reorder (${lo} days). ${se ? `Nudge ${esc(se.name.split(' ')[0])}.` : 'No SE assigned.'}` : 'Ordering regularly. No action needed.';
    const seRow = se ? `<div class="gm-mse">${P.av ? P.av(se.name, se.photo, 'sm') : ''}<span><b>${esc(se.name)}</b><small>Assigned SE</small></span>${`<button type="button" class="gm-ic" data-act="nudge" data-se="${se.id}" data-text="${esc(`Please follow up with ${pm.name} (${pm.id}) on your next visit.`)}" title="Nudge ${esc(se.name)}" aria-label="Nudge ${esc(se.name)}">${P.ic('send')}</button>`}</div>` : `<div class="gm-mse none"><span><b>No SE assigned</b><small>Reassign from Open pool</small></span><a class="btn xs" href="#/mechanics?tab=pool">Open pool</a></div>`;
    return `<div class="gm-p-h"><button type="button" class="gm-back" data-gm="back">${P.ic('left')} ${esc(n.name)}</button></div>
      <div class="gm-mc2"><div class="gm-mh"><span class="gm-mav">${esc(ini)}</span><span class="gm-mn"><b>${esc(pm.name)}</b><small>${esc(pm.owner || m.owner || '')}${m.area ? ' · ' + esc(m.area) : ''}</small></span><span class="gm-mech-a"><button type="button" class="gm-ic" data-act="cxCallMech" data-mech="${pm.id}" title="Call" aria-label="Call ${esc(pm.name)}">${P.ic('phone')}</button><button type="button" class="gm-ic" data-act="cxMsgMech" data-mech="${pm.id}" title="WhatsApp" aria-label="Message ${esc(pm.name)}">${WA}</button></span></div>
        <span class="gm-mst"><i style="background:${STC[pm.st]}"></i>${esc(STL[pm.st])}</span>
        <div class="gm-mg">${f('Last order', dA(pm.last), lo != null && lo >= 60 ? 'neg' : '')}${f('Usual order', pm.aov ? P.inr(pm.aov) : '–')}${f('Last visit', dA(m.lastVisitDays))}${f('Orders this month', ord ? P.num(ord) : '0')}</div>
        ${seRow}
        <div class="gm-mai">${P.ic('sparkle')}<span>${next}</span></div>
        ${pm.real ? `<div class="gm-ma"><a class="btn sm primary" href="#/mechanic/${pm.id}">View customer</a></div>` : ''}</div>`;
  }
  function drawPanel() {
    stLbl(); const n = node(); const s = n.s;
    if (selM && n.kind === 2) { const h = mechCard(n); if (h) { panel.innerHTML = h; return; } }
    const one = tree.children.length === 1; const off = one ? 1 : 0; const vis = path.slice(off);
    const crumb = vis.map((p, j) => { const i = j + off; return i < path.length - 1 ? `<button type="button" data-gm="up" data-i="${i}">${esc(i === 0 ? 'All clusters' : p.name)}</button><span>›</span>` : `<b>${esc(i === 0 ? 'All clusters' : p.name)}</b>`; }).join('');
    const kids = n.kind < 2 ? n.children.length : s.total;
    const kpi = (l, v, sub, tone, tip) => `<div class="gm-k ${tone || ''}" ${tip ? `title="${esc(tip)}"` : ''}><span>${l}</span><b>${v}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
    const atTop = one && path.length === 2; // 25 Nov user: one cluster → no cluster card, the page above already says which cluster
    panel.innerHTML = `${atTop ? '' : `<div class="gm-p-h">
        ${vis.length > 1 ? `<nav class="gm-p-crumb">${crumb}</nav>` : ''}
        <div class="gm-p-eb">${n.kind === -1 ? 'Your coverage' : LEVEL[n.kind + 1]}</div>
        <h3>${esc(n.kind === -1 ? P.num(n.children.length) + ' clusters' : n.name)}</h3>${n.sub ? `<div class="gm-p-sub">${esc(n.sub)}</div>` : ''}
      </div>`}
      <div class="gm-mix">
        <div class="gm-mix-h"><span>Customers</span><b>${P.num(s.total)}</b></div>
        ${segBar(s)}
        <div class="gm-mix-g">${ST.map(([k, l, c]) => `<div class="gm-mk" title="${esc({ tx: 'Ordered in the selected period', lapsed: 'Ordered in the last 60 days, but not in the selected period', inactive: 'No order for 60+ days', never: 'Mapped, but has never ordered' }[k])}"><span><i style="background:${c}"></i>${l}</span><b>${P.num(s[k])}</b><small>${P.pct(s[k] / Math.max(1, s.total))}</small></div>`).join('')}</div>
      </div>
      ${n.kind >= 0 && P.cxGeo && P.cxGeo.areaOpps ? P.cxGeo.areaOpps(['cluster', 'city', 'store'][n.kind], n.kind === 2 ? n.key : n.k) : ''}
      <div class="gm-list-h"><b>${n.kind < 2 ? CHILD[n.kind + 1][0].toUpperCase() + CHILD[n.kind + 1].slice(1) : 'Customers'}</b>${n.kind === 2 ? `<div class="gm-fr"><label class="cx-tsel gm-fs"><span class="sr">Customer status</span><select class="inp" data-gm-f aria-label="Customer status">${[['all', 'All customers'], ['exc', 'Needs attention']].concat(ST.map(([k, l]) => [k, l])).map(([k, l]) => `<option value="${k}" ${filt === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>        <label class="gm-q ${q ? 'on' : ''}" title="Search customers">${P.ic('search')}<input type="search" data-gm-q placeholder="Search customer or owner" value="${esc(q)}" aria-label="Search customers"></label></div>` : ''}</div>
      <div class="gm-list"></div>`;
    drawList();
  }
  function drawList() {
    const n = node(); const box = panel.querySelector('.gm-list'); if (!box) return;
    if (n.kind < 2) {
      box.innerHTML = n.children.map((c, i) => `<button type="button" class="gm-row" data-gm="go" data-i="${i}">
          <span class="gm-row-t"><b>${esc(c.name)}</b>${n.kind === -1 ? `<small>${esc(c.sub)}</small>` : ''}</span>
          <span class="gm-row-n">${P.num(c.s.total)}</span><span class="gm-row-b" data-rk="${i}">${segBar(c.s)}</span></button>`).join('');
      return;
    }
    // Mechanics: exceptions first (inactive 60+, not this period, never ordered, then active)
    const ord = { inactive: 0, lapsed: 1, never: 2, tx: 3 };
    const ms = n.mechs.filter((m) => fOK(m) && (!q || (m.name + ' ' + m.owner).toLowerCase().includes(q))).sort((a, b) => ord[a.st] - ord[b.st] || (b.aov - a.aov));
    const tel = (p) => String(p || '').replace(/\D/g, '');
    const acts = (m) => { const t = tel(m.phone);
      return t ? `<span class="gm-mech-a"><button type="button" class="gm-ic" data-act="cxCallMech" data-mech="${m.id}" title="Call ${esc(m.name)}" aria-label="Call ${esc(m.name)}">${P.ic('phone')}</button><button type="button" class="gm-ic" data-act="cxMsgMech" data-mech="${m.id}" title="Message ${esc(m.name)}" aria-label="Message ${esc(m.name)}">${WA}</button></span>`
        : `<span class="gm-mech-a"><span class="gm-ic dis" title="No phone number on file">${P.ic('phone')}</span><span class="gm-ic dis" title="No phone number on file">${WA}</span></span>`; };
    box.innerHTML = ms.length ? ms.map((m) => `<div class="gm-mech gm-mech-go" data-gm="mech" data-id="${m.id}" role="button" tabindex="0" title="Show ${esc(m.name)}" aria-label="Show ${esc(m.name)}"><span class="gm-mav sm">${esc(String(m.name || '?').split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase())}</span><span class="gm-mech-t">
        <b>${esc(m.name)}</b><small>${esc(m.owner)} · ${m.last == null ? 'never ordered' : 'last order ' + (m.last === 0 ? 'today' : m.last + ' d ago')}</small></span>${acts(m)}</div>`).join('') : '<div class="gm-empty">No customers match</div>';
  }

  P.after.push(() => {
    const slot = document.getElementById('cx-lmap-slot'); if (!slot || !window.L || !window.PGEO || !P.cxGeo) return;
    ensureMap();
    if (host.parentNode !== slot) slot.appendChild(host);
    map.invalidateSize();
    const before = treeSig; buildTree();
    if (!path.length) path = tree.children.length === 1 ? [tree, tree.children[0]] : [tree]; // 25 Nov user: one cluster → open on it, no cluster level
    else if (before !== treeSig) { // filters changed: rebuild the same path on the new tree
      setPath(path.slice(1).map((p) => p.k));
      draw(true); return;
    }
    const want = (P.S.cxCov || []).join('>'); // shared with the Coverage list view
    if (want !== path.slice(1).map((p) => p.k).join('>')) { setPath(P.S.cxCov); filt = 'all'; q = ''; selM = null; fitted = true; draw(true); return; }
    if (!fitted && slot.offsetWidth) { fitted = true; draw(true); }
  });
  P.css(`
.gm-shop .gm-pdot{display:block;width:8px;height:8px;border-radius:50%;background:#fff;transform:rotate(45deg)}
.gm-back{display:inline-flex;align-items:center;gap:4px;border:0;background:none;padding:0;margin-bottom:6px;font:500 12.5px Inter,sans-serif;color:#1d4590;cursor:pointer}.gm-back svg{width:14px;height:14px}
.gm-mc{display:grid;gap:8px;margin-top:12px;padding:12px;border:1px solid #e8ebf1;border-radius:8px}.gm-mc-st{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:#14224a}.gm-mc-st i{width:8px;height:8px;border-radius:50%}
.gm-mc-r{display:flex;justify-content:space-between;gap:8px;font-size:13px}.gm-mc-r span{color:#6b7385}.gm-mc-r b{font-weight:600;color:#14224a}
.gm-mc-a{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.gm-mc2{display:flex;flex-direction:column;gap:14px;margin-top:6px}.gm-mh{display:flex;align-items:center;gap:10px}.gm-mav{width:40px;height:40px;border-radius:8px;background:#eef3fc;color:#163a7f;display:flex;align-items:center;justify-content:center;font-weight:600;font-size:14px;flex:none}.gm-mn{display:flex;flex-direction:column;min-width:0}.gm-mn b{font-size:16px;font-weight:600;color:#14224a}.gm-mn small{font-size:12.5px;color:#6b7385}
.gm-mst{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:999px;background:#f4f6fa;font-size:12.5px;font-weight:500;color:#14224a}.gm-mst i{width:7px;height:7px;border-radius:50%}
.gm-mg{display:grid;grid-template-columns:1fr 1fr;border:1px solid #e8ebf1;border-radius:8px}.gm-mf{display:flex;flex-direction:column;gap:2px;padding:10px 12px}.gm-mf:nth-child(odd){border-right:1px solid #e8ebf1}.gm-mf:nth-child(-n+2){border-bottom:1px solid #e8ebf1}.gm-mf span{font-size:12px;color:#6b7385}.gm-mf b{font-family:Geist,Inter,sans-serif;font-size:15px;font-weight:600;color:#14224a;font-variant-numeric:tabular-nums}.gm-mf b.neg{color:#c0322a}
.gm-mse{display:flex;align-items:center;gap:10px}.gm-mse>span{display:flex;flex-direction:column;flex:1;min-width:0}.gm-mse b{font-size:13px;font-weight:600;color:#14224a}.gm-mse small{font-size:12px;color:#6b7385}.gm-mse .av{width:28px;height:28px;border-radius:50%}
.gm-mai{display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border-radius:8px;background:linear-gradient(135deg,#f3effd,#fdf3ea);font-size:13px;color:#14224a;line-height:1.45}.gm-mai svg{width:14px;height:14px;flex:none;margin-top:2px;color:#7a5cd6}
.gm-ma{display:flex;align-items:center;gap:8px;padding-top:12px;border-top:1px solid #eef0f4}.gm-ma .btn{margin-left:auto}
.gm-q{position:relative;display:inline-flex;align-items:center;flex:0 0 auto!important;width:34px;height:34px;border:1px solid #e8ebf1;border-radius:8px;background:#fff;cursor:pointer;transition:width .15s}
.gm-q svg{position:absolute;left:9px;width:15px;height:15px;color:#3a4256;pointer-events:none}.gm-q input{width:100%;height:100%;border:0;background:transparent;padding:0 8px 0 30px;font:13px Inter,sans-serif;opacity:0;outline:0}
.gm-q:focus-within,.gm-q.on{width:100%;flex:1 1 auto!important}.gm-q:focus-within input,.gm-q.on input{opacity:1}
.gm-ic{color:#14224a!important;background:none;border:0;cursor:pointer}.gm-ic svg{color:#14224a}
`);
  P.css(`
.gm-zm .gm-place.zn{display:none}
.gm-mech-go{cursor:pointer}.gm-mech-go:focus-visible{outline:2px solid #2f6bff;outline-offset:-2px}
.gm-fr{display:flex;gap:8px;align-items:center}.gm-fr .gm-fs{flex:0 1 auto;min-width:0}.gm-fr .gm-fs select.inp{max-width:190px}.gm-fr .gm-q{flex:1 1 0;min-width:0}
  .gm-mix{border:1px solid #e6eaf1;border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:10px}
  .gm-mix-h{display:flex;align-items:baseline;justify-content:space-between}.gm-mix-h span{font-size:11.5px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;color:#5b6478}.gm-mix-h b{font-size:24px;font-weight:600;color:#111a33}
  .gm-mix .gm-seg{height:8px}
  .gm-mix-g{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .gm-mk{display:flex;flex-direction:column;gap:1px;padding:8px 10px;border-radius:8px;background:#f7f8fb}.gm-mk span{display:flex;align-items:center;gap:6px;font-size:12px;color:#5b6478}.gm-mk span i{width:8px;height:8px;border-radius:2px;flex:none}.gm-mk b{font-size:16px;font-weight:600;color:#111a33}.gm-mk small{font-size:11.5px;color:#8a93a8}
  .gm-cln span{display:inline-flex;flex-direction:column;align-items:center;font:700 13px Inter,sans-serif;letter-spacing:.06em;color:var(--c);text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 3px #fff;white-space:nowrap;width:220px}.gm-cln small{font-size:10.5px;font-weight:500;letter-spacing:0;color:#5b6478}
  .gm-key i.zn{width:14px;height:10px;border-radius:2px;background:rgba(47,85,168,.18);border:1px solid #fff}.gm-key i.zc{width:14px;height:10px;border-radius:2px;border:1.5px solid #2f55a8;background:rgba(47,85,168,.1)}
  `);
})();
