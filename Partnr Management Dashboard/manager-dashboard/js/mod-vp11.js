/* VP Sales · hierarchy drill (VP-03) and read-only SE page (VP-06) (3 Dec 2026, user).
   Territories drills All India → cluster → city → dark store → SE, one renderer driven by ?cl=&dcity=&dstore=.
   The SE page is the VP's own: no nudge, call or coach actions, and a "viewed by" audit line. Loaded after mod-vp10.js. */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined' || !P.vpA || !P.vpNat) return;
  const esc = P.esc; const D = P.D; const S = (P.S.vp11 = P.S.vp11 || {});
  const sum = (xs, f) => xs.reduce((a, x) => a + f(x), 0);
  const pct0 = (v) => `${Math.round(v * 100)}%`;
  const cr = (v, mx) => (mx >= 1e7 ? `₹${(v / 1e7).toFixed(2)} Cr` : `₹${(v / 1e5).toFixed(mx >= 1e6 ? 2 : 1)} L`);
  const stTag = (p) => (p >= 1.05 ? ['Ahead', 'ok'] : p >= 0.97 ? ['On track', 'ok'] : p >= 0.9 ? ['Slightly behind', 'med'] : p >= 0.75 ? ['Behind', 'high'] : ['Far behind', 'crit']);
  const tag = (p) => `<span class="tmx-pri ${stTag(p)[1]}">${stTag(p)[0]}</span>`;
  const BAND = { healthy: ['Green', 'ok'], watch: ['Yellow', 'med'], risk: ['Red', 'crit'], new: ['New', 'info'] };
  const q = (o) => Object.keys(o).filter((k) => o[k]).map((k) => `${k}=${encodeURIComponent(o[k])}`).join('&');
  const T = (l, v, sub) => `<div class="cc5 c5-kpi vp-mk"><div class="c5-kh"><span>${l}</span></div><div class="c5-hero"><b class="num">${v}</b></div><div class="vp-mks">${sub}</div></div>`;

  /* ---------- hierarchy drill ---------- */
  P.A.vpDrillV = (d) => { S.dv = d.v; };
  const agg = (xs) => ({ n: xs.length, mtd: sum(xs, (s) => s.gmv), exp: sum(xs, (s) => s.tgt), prev: sum(xs, (s) => s.prev), on: xs.filter((s) => s.duty === 'on').length, idle: xs.filter((s) => s.idle).length,
    h: { green: xs.filter((s) => s.band === 'healthy').length, yellow: xs.filter((s) => s.band === 'watch').length, red: xs.filter((s) => s.band === 'risk').length, new: xs.filter((s) => s.band === 'new').length },
    fair: xs.filter((s) => s.fairRisk).length, db: xs.length ? sum(xs, (s) => s.driveby) / xs.length : 0, flagged: xs.filter((s) => s.flags.length).length, ord: sum(xs, (s) => s.orders) });
  const drill = (N, R) => {
    const view = S.dv === 'field' ? 'field' : 'biz'; const qc = R.q.cl || ''; const qcity = R.q.dcity || ''; const qst = R.q.dstore || '';
    const c = N.cl.find((z) => z.id === qc); if (!c) return null;
    const all = c.list; const inCity = qcity ? all.filter((s) => s.city === qcity) : all; const inSt = qst ? inCity.filter((s) => s.store === qst) : inCity;
    const level = qst ? 'se' : qcity ? 'store' : 'city';
    const groupKey = level === 'city' ? 'city' : 'store';
    let rows;
    if (level === 'se') rows = inSt.map((s) => Object.assign(agg([s]), { id: s.id, name: s.name, cohort: s.band, pace: s.gmv / Math.max(1, s.tgt), cm: c.cm, s }));
    else { const keys = [...new Set(inCity.map((s) => s[groupKey]))]; rows = keys.map((k) => { const xs = inCity.filter((s) => s[groupKey] === k); const a = agg(xs); return Object.assign(a, { id: k, name: k, pace: a.mtd / Math.max(1, a.exp) }); }); }
    const A = agg(inSt); A.pace = A.mtd / Math.max(1, A.exp);
    const mx = Math.max(1, ...rows.map((r) => Math.max(r.mtd, r.exp, r.prev)));
    const href = (r) => (level === 'se' ? `#/vpse/${r.id}` : `#/vpanalytics?tab=territory&${q({ cl: qc, dcity: level === 'city' ? r.id : qcity, dstore: level === 'store' ? r.id : '' })}`);
    const coh = (r) => `<span class="vp-coh"><b class="g">${r.h.green}</b><b class="y">${r.h.yellow}</b><b class="r">${r.h.red}</b><b class="n">${r.h.new}</b></span>`;
    const first = { k: 'name', l: level === 'city' ? 'City' : level === 'store' ? 'Dark store' : 'SE', r: (r) => `<b>${esc(r.name)}</b>` };
    const second = level === 'se' ? { k: 'cohort', l: 'Cohort', r: (r) => `<span class="tmx-pri ${(BAND[r.cohort] || ['', 'med'])[1]}">${(BAND[r.cohort] || ['—'])[0]}</span>` } : { k: 'n', l: 'SEs', num: 1 };
    const cols = [first, second].concat(view === 'biz' ? [
      { k: 'mtd', l: 'GMV · MTD', num: 1, r: (r) => cr(r.mtd, mx) },
      { k: 'prev', l: 'Last month · same days', num: 1, r: (r) => cr(r.prev, mx) },
      { k: 'gap', l: 'Gap', num: 1, v: (r) => r.mtd - r.exp, r: (r) => `${r.mtd < r.exp ? '−' : '+'}${cr(Math.abs(r.mtd - r.exp), mx)}` },
      { k: 'pace', l: 'Pace', num: 1, r: (r) => pct0(r.pace) }, { k: 'st', l: 'Status', v: (r) => r.pace, r: (r) => tag(r.pace) },
    ] : [
      { k: 'on', l: 'On duty', num: 1, r: (r) => (level === 'se' ? (r.s.duty === 'on' ? 'Yes' : r.s.duty === 'leave' ? 'On leave' : 'Not in') : `${r.on}<small> of ${r.n}</small>`) },
      { k: 'idle', l: 'Idle 2 h+', num: 1, r: (r) => (level === 'se' ? (r.s.idle ? 'Yes' : '—') : r.idle) },
      level === 'se' ? { k: 'flagsT', l: 'Flags', v: (r) => r.s.flags.length, r: (r) => esc(r.s.flags.slice(0, 2).join(', ') || '—') } : { k: 'coh', l: 'Cohorts', v: (r) => r.h.red, r: coh },
      { k: 'fair', l: 'Fair-day risk', num: 1, r: (r) => (level === 'se' ? (r.s.fairRisk ? 'At risk' : '—') : r.fair) },
      { k: 'db', l: 'Drive-by', num: 1, r: (r) => `<span class="${r.db > 0.18 ? 'neg' : ''}">${pct0(r.db)}</span>` },
      { k: 'flagged', l: level === 'se' ? 'Orders · MTD' : 'With flags', num: 1, r: (r) => (level === 'se' ? P.num(r.ord) : r.flagged) },
    ]);
    const tools = `<div class="pseg vp-vsw" role="tablist"><button type="button" class="${view === 'biz' ? 'on' : ''}" data-act="vpDrillV" data-v="biz">Business</button><button type="button" class="${view === 'field' ? 'on' : ''}" data-act="vpDrillV" data-v="field">Field health</button></div>`;
    const crumbs = [['All India', '#/vpanalytics?tab=territory'], [c.name, qcity || qst ? `#/vpanalytics?tab=territory&cl=${qc}` : '']];
    if (qcity) crumbs.push([qcity, qst ? `#/vpanalytics?tab=territory&cl=${qc}&dcity=${encodeURIComponent(qcity)}` : '']); if (qst) crumbs.push([qst, '']);
    const bc = `<nav class="vp-bc" aria-label="Territory path">${crumbs.map(([l, h], i) => (h ? `<a href="${h}">${esc(l)}</a>` : `<b>${esc(l)}</b>`) + (i < crumbs.length - 1 ? '<span>›</span>' : '')).join('')}</nav>`;
    const tiles = `<div class="vp-k6">${T('SEs', P.num(A.n), qst ? 'In this dark store' : qcity ? 'In this city' : 'In this cluster')}${T('GMV · MTD', cr(A.mtd, A.mtd), `Pace ${pct0(A.pace)}`)}${T('On duty', `${A.on} of ${A.n}`, `${A.idle} idle 2 h+`)}${T('Fair-day risk', A.fair, 'SEs at risk')}${T('Drive-by share', pct0(A.db), 'Pass-by, no check-in')}${T('With flags', A.flagged, 'SEs with a flag')}</div>`;
    const noun = level === 'city' ? 'cities' : level === 'store' ? 'dark stores' : 'SEs';
    const tbl = P.table({ id: `vp-drill-${level}-${view}`, title: `<h3 class="vp-tth">${level === 'city' ? 'Cities' : level === 'store' ? 'Dark stores' : 'SEs'}</h3>`, tools, rows, cols, noun, search: level === 'se' ? (r) => r.name : null, ph: 'Search SE', sort: { k: view === 'biz' ? 'pace' : 'idle', d: view === 'biz' ? 1 : -1 }, rowGo: href, noCols: true, export: true, exportIcon: true, pageSize: 25 });
    return `<div class="vp-drill">${bc}${tiles}<section class="vp-ps vp-ttl">${tbl}<p class="vp-mu vp-mdn">Same numbers as CM & Team Performance, down to each SE. ${level === 'se' ? 'Open an SE for their read-only page.' : 'Open a row to go one level down.'}</p></section></div>`;
  };
  const t9 = P.vpA.territory;
  P.vpA.territory = function (N, R) { if (R && R.q && R.q.cl) { const h = drill(N, R); if (h) return h; } return t9.apply(this, arguments); };

  /* ---------- read-only SE page (VP-06) ---------- */
  const SEC = { calls: 'Calls', visits: 'Visits' };
  const seTabs = (id, tab) => P.tabs([{ id: 'overview', l: 'Overview' }, { id: 'visits', l: 'Visits' }, { id: 'calls', l: 'Calls' }], tab, (t) => `#/vpse/${id}${t === 'overview' ? '' : '?tab=' + t}`);
  const when = (i) => `${i.day === 0 ? 'Today' : i.day === 1 ? 'Yesterday' : `${i.day} days ago`} ${esc(i.time)}`;
  const ixTable = (list, type) => {
    if (!list.length) return `<p class="vp-mu">${type} records are available for North Cluster 1 in the prototype. This SE has none to show.</p>`;
    const mn = (id) => ((D.mechanics || []).find((m) => m.id === id) || {}).name || id;
    return P.table({ id: `vp-se-${type}`, title: `<h3 class="vp-tth">${type === 'call' ? 'Calls' : 'Visits'}</h3>`, rows: list.slice(0, 60), noun: type === 'call' ? 'calls' : 'visits', noCols: true, pageSize: 10, rowAct: { act: 'vpIx', args: (i) => ({ id: i.id }) }, sort: { k: 'day', d: 1 },
      cols: [{ k: 'day', l: 'When', r: when }, { k: 'mech', l: 'Customer', r: (i) => esc(mn(i.mech)) }, { k: 'dur', l: 'Duration', num: 1, r: (i) => `${i.dur} min` }, { k: 'outcome', l: 'Outcome' },
        { k: 'flags', l: 'AI review', v: (i) => i.flags.length, r: (i) => (i.flags.length ? esc(i.flags.slice(0, 2).join(', ')) : '<span class="tmx-pri ok">Good</span>') }, { k: 'review', l: 'CM review', r: (i) => esc(i.review || '—') }] });
  };
  P.route('vpse', { title: (R) => { const s = P.vpNat().ses.find((x) => x.id === R.arg); return s ? esc(s.name) : 'SE not found'; }, hdr2: true, noPeriod: true, filters: [],
    crumbs: (R) => { const s = P.vpNat().ses.find((x) => x.id === R.arg); return s ? [['Territories', '#/vpanalytics?tab=territory'], [s.cl, `#/vpanalytics?tab=territory&cl=${s.cl}`], [s.name]] : [['Territories', '#/vpanalytics?tab=territory']]; },
    render: (R) => {
      const N = P.vpNat(); const s = N.ses.find((x) => x.id === R.arg);
      if (!s) return `<div class="vp">${P.empty ? P.empty('SE not found', 'Open an SE from Territories.', 'info') : ''}</div>`;
      const c = N.cl.find((z) => z.id === s.cl) || {}; const tab = (R.q && R.q.tab) || 'overview'; const ix = (D.interactions || []).filter((i) => i.se === s.id);
      const b = BAND[s.band] || ['—', 'med']; const now = new Date(); const hh = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const head = `<section class="vp-ps"><div class="vp-psh"><h3>${esc(s.name)}</h3><div class="vp-psr"><span class="tmx-pri ${b[1]}">${b[0]} cohort</span></div></div>
        <div class="vp-k6">${T('Pace', pct0(s.gmv / Math.max(1, s.tgt)), 'Sales vs expected today')}${T('GMV · MTD', P.inr(s.gmv), `Expected ${P.inr(s.tgt)}`)}${T('Orders · MTD', P.num(s.orders), `Conversion ${pct0(s.conv || 0)}`)}${T('Visits completed', `${s.vC} of ${s.vP}`, 'Planned this month')}${T('Calls', P.num(s.calls), 'This month')}${T('Drive-by share', pct0(s.driveby), s.fairRisk ? 'Fair-day risk' : 'No fair-day risk')}</div></section>`;
      let body;
      if (tab === 'visits') body = `<section class="vp-ps">${ixTable(ix.filter((i) => i.type === 'visit'), 'visit')}</section>`;
      else if (tab === 'calls') body = `<section class="vp-ps">${ixTable(ix.filter((i) => i.type === 'call'), 'call')}</section>`;
      else body = `<section class="vp-ps"><div class="vp-psh"><h3>Owner and place</h3></div><div class="vp-k4">${T('Cluster', `<a class="vp-cml" href="#/vpanalytics?tab=territory&cl=${s.cl}">${esc(c.name || s.cl)}</a>`, '')}${T('CM', c.cm ? `<a class="vp-cml" href="#/vpcm/${s.cl}">${esc(c.cm)}</a>` : '—', '')}${T('City', esc(s.city), '')}${T('Dark store', esc(s.store), '')}</div></section>
        <section class="vp-ps"><div class="vp-psh"><h3>Flags</h3></div>${s.flags.length ? `<ul class="vp-fl">${s.flags.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : '<p class="vp-mu">No flags today.</p>'}</section>`;
      return `<div class="vp">${seTabs(s.id, tab)}${head}${body}<p class="vp-mu vp-mdn">Read-only. The CM acts on this SE; the VP can see everything and cannot nudge, call or coach from here. Viewed by Meera Kapoor, VP of Sales, today ${hh}.</p></div>`;
    } });
})();
