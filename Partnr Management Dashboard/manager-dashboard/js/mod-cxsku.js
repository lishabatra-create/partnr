/* 17 Nov user: "need a top SKUs bought section in mechanic detail page".
   Kept in its own file so mod-mechanics.js (owned by the other environment) is not edited: it wraps the customer
   detail route and adds a "Top SKUs bought" card under the Overview tab, built from this customer's order lines. */
(function () {
  'use strict';
  const P = window.P, D = window.PD, esc = P.esc;
  const rc = P.routes && P.routes.mechanic; if (!rc || rc._sku) return; rc._sku = 1;
  const orig = rc.render;
  const ago = (d) => (d === 0 ? 'Today' : d === 1 ? 'Yesterday' : d + ' days ago');
  function card(m) {
    const os = (D.orders || []).filter((o) => o.mech === m.id && o.status !== 'Cancelled');
    const by = {};
    os.forEach((o) => (o.lines || []).forEach((l) => { const x = (by[l.sku] = by[l.sku] || { sku: l.sku, qty: 0, val: 0, ord: new Set(), last: 1e9 }); x.qty += l.qty; x.val += l.qty * l.price; x.ord.add(o.id); x.last = Math.min(x.last, o.daysAgo); }));
    const rows = Object.values(by).sort((a, b) => b.val - a.val); const tot = P.sum(rows, 'val') || 1; const top = rows.slice(0, 5);
    const pShare = P.sum(rows.filter((r) => (D.skuById[r.sku] || {}).partnr), 'val') / tot;
    const body = top.length ? `<div class="tscroll"><table class="t cx-sku"><thead><tr><th>SKU</th><th class="r">Units</th><th class="r">Value</th><th>Share of spend</th><th class="r">Orders</th><th>Last bought</th></tr></thead><tbody>${top.map((r) => { const k = D.skuById[r.sku] || { name: r.sku }; const sh = r.val / tot;
      return `<tr><td><div class="cx-skun"><b>${esc(k.name)}</b>${k.partnr ? '<span class="vc-pt">Partnr</span>' : ''}</div><small class="muted">${esc(k.sub || k.brand || '')}</small></td><td class="r num">${P.num(r.qty)}</td><td class="r num">${P.inr(r.val)}</td><td><div class="cx-skus"><span class="sbar"><span class="sbar-t"><i class="f" style="width:${(sh * 100).toFixed(1)}%"></i></span></span><span class="num">${P.pct(sh)}</span></div></td><td class="r num">${P.num(r.ord.size)}</td><td>${ago(r.last)}</td></tr>`; }).join('')}</tbody></table></div>`
      : P.empty('No orders in the last 45 days', 'Top SKUs appear once this customer orders.', 'cart');
    const sub = top.length ? `${P.num(rows.length)} SKUs · ${P.inr(tot)} · Partnr ${P.pct(pShare)} of spend` : '';
    return `<section class="card cx-skuc"><div class="ch"><div><h3>Top SKUs bought</h3></div><span class="sp"></span><span class="muted small">Last 45 days${sub ? ' · ' + sub : ''}</span></div>${body}</section>`;
  }
  rc.render = function (R) {
    const html = orig.apply(this, arguments);
    const tab = (R && R.q && R.q.tab) || 'overview'; const m = D.mechById[R && R.arg];
    if (tab !== 'overview' || !m) return html;
    return html + card(m);
  };
})();

/* 17 Nov user: "customers in open pool do not follow the design system" — the Open Pool drawer (built in mod-mechanics.js, owned by the
   other environment) is adjusted here: no area in the sub-title (geography is dark store → city → cluster), and the footer follows §6.41 —
   actions right-aligned, one primary ("View customer"), no redundant Close (the header ✕ closes). */
(function () {
  'use strict';
  const P = window.P, D = window.PD, esc = P.esc;
  const wrap = () => { const f = P.drawers && P.drawers.cxPoolC; if (!f || f._ds) return; const g = function (d) {
      const o = f.apply(this, arguments); const m = D.mechById[d && d.id]; if (!o || !m) return o;
      const ci = (D.cityById && D.cityById[m.city]) || {};
      o.sub = `${esc(m.id)} · ${esc(P.storeName(m.store))}${ci.name ? ' · ' + esc(ci.name) : ''}`;
      const href = P.L.mech(m.id);
      if (/cxPoolEsc/.test(o.foot || '')) o.foot = `<span class="sp"></span><a class="btn" href="${href}">View customer</a><button class="btn" data-act="cxPoolEsc" data-id="${m.id}">Escalate to VP</button>`;
      else o.foot = `<span class="sp"></span><a class="btn primary" href="${href}">View customer</a>`;
      return o; }; g._ds = 1; P.drawers.cxPoolC = g; };
  wrap();
})();

/* 17 Nov field-ops audit (Customers rows 6–10, colour/KPI/AI items) — CM scope only, applied here so mod-mechanics.js (owned by the
   other environment) is never edited. The CM may reassign only a deactivated SE's customers; no transfers, mapping, record editing,
   KYC decisions or manual beat inserts; actions are Call SE / Send nudge / View. Works by data clean-up at load, wrapping the
   routes / drawers / modals and post-processing their HTML, and turning out-of-scope actions into no-ops. Every step is defensive:
   if a name or markup does not exist (older mod-mechanics.js) it does nothing. */
(function () {
  'use strict';
  const P = window.P, D = window.PD || P.D, esc = P.esc;
  if (!P || !D || P._cxAudit) return; P._cxAudit = 1;
  const NA = (what) => () => { P.S.modal = null; P.toast((what || 'This') + ' is not done by the Cluster Manager · it is handled centrally or in the SE app'); };
  const S = () => P.S.cx || {};

  /* ---------- 1 · data: only deactivated-SE customers are the CM's to reassign; no SE transfer requests; no mapping cases ---------- */
  const dep = (m) => m && !m.se && m.poolOrigin === 'prev' && m.poolReason === 'SE departure';
  (D.mechanics || []).forEach((m) => {
    if (!m.se && m.poolOrigin === 'prev' && m.poolReason !== 'SE departure') m.poolOrigin = 'sys'; // Sales ops queue, not the CM's
    if (m.unmapped) m.unmapped = false;
  });
  if (Array.isArray(D.transfers)) {
    const drop = D.transfers.filter((t) => t.status === 'Pending' && t.decision === 'Manager' && t.raisedBy === 'SE');
    drop.forEach((t) => (t.mechs || []).forEach((id) => { const m = D.mechById[id]; if (!m) return; if (m.pendingTransfer === t.id) delete m.pendingTransfer; m.ownership = (m.ownership || []).filter((o) => o.req !== t.id); }));
    D.transfers = D.transfers.filter((t) => !drop.includes(t));
  }
  const depIds = (owner) => (D.mechanics || []).filter((m) => dep(m) && m.prevOwner === owner && (!P.geoOK || P.geoOK(m))).map((m) => m.id);

  /* ---------- helpers ---------- */
  const endOf = (h, i, tag) => { const re = new RegExp('<' + tag + '\\b|</' + tag + '>', 'g'); re.lastIndex = i; let n = 0, x; while ((x = re.exec(h))) { if (x[0][1] === '/') { n--; if (!n) return x.index + x[0].length; } else n++; } return -1; };
  const cutBlock = (h, i, tag, rep) => { const e = i < 0 ? -1 : endOf(h, i, tag); return e < 0 ? h : h.slice(0, i) + (rep || '') + h.slice(e); };
  const cutEnclosing = (h, needle, opener, tag, rep) => { let k = h.indexOf(needle), guard = 0; while (k >= 0 && guard++ < 50) { const i = h.lastIndexOf(opener, k); if (i < 0) break; const nh = cutBlock(h, i, tag, rep); if (nh === h) break; h = nh; k = h.indexOf(needle); } return h; };
  const txt = (s) => String(s).replace(/<[^>]*>/g, '').trim();
  const BLOCK_ACT = new Set(['cxWizOpen', 'cxBulkAssign', 'cxWizGo', 'cxTr', 'cxDup', 'cxKycCorr', 'cxBeat', 'cxBeatD', 'cxBulkBeat', 'cxBulkTask', 'cxCaseTask', 'cxB', 'cxEditSave', 'cxReportSave', 'task']);
  const BLOCK_N = new Set(['cxTransfers', 'cxEdit', 'cxReport', 'cxWiz']);
  const BLOCK_TXT = /^(Add to beat plans?|Add to Beat Plans|Ask SEs? to visit|Assign follow-up|Assign Follow-up|Approve|Reject|Request correction|Transfer requests?|Transfer pending — view|Edit details|Flag possible duplicate|Clear duplicate flag|Confirm closed|Reject report|Request verification|Mark for follow-up|Revise beat priority|Report incorrect data)$/i;
  function blocked(open, inner) {
    const a = (open.match(/data-act="([^"]+)"/) || [])[1], n = (open.match(/data-n="([^"]+)"/) || [])[1];
    if (a && BLOCK_ACT.has(a)) return true;
    if ((a === 'drawer' || a === 'modal') && BLOCK_N.has(n)) return true;
    if (a === 'cxBulk' && /data-k="(task|beat)"/.test(open)) return true;
    if (a === 'cxE' && /data-v="beat"/.test(open)) return true;
    return BLOCK_TXT.test(txt(inner));
  }
  function reassign(open, inner, tag) { // keep one flow: "Reassign customers of <deactivated SE>"
    const ids = ((open.match(/data-ids="([^"]*)"/) || [])[1] || '').split(',').filter(Boolean);
    const owners = P.uniq ? P.uniq(ids.map((id) => D.mechById[id]).filter(dep).map((m) => m.prevOwner)) : [];
    if (owners.length !== 1) return '';
    const all = depIds(owners[0]); if (!all.length) return '';
    const ic = (inner.match(/^\s*(<svg[\s\S]*?<\/svg>)/) || [])[1] || '';
    const small = /\bbtn xs\b/.test(open); // 25 Nov user: inside a table row the button stays short (the full SE name is in its title)
    const op = open.replace(/data-ids="[^"]*"/, `data-ids="${all.join(',')}"`).replace(/\bbtn xs\b/, small ? 'btn xs' : 'btn sm').replace(/^<(\w+)/, `<$1 title="Reassign all ${all.length} customers of ${esc(owners[0])}"`);
    return `${op}${ic}${tag === 'div' ? ' ' : ''}${small ? 'Reassign' : `Reassign customers of ${esc(owners[0])}`}</${tag}>`;
  }
  let AREAS = null;
  const areaRe = () => {
    if (AREAS) return AREAS;
    const bad = new Set([].concat((D.cities || []).map((c) => c.name), (D.stores || []).map((s) => P.storeName ? P.storeName(s.id) : s.name), (D.clusters || []).map((c) => c.id)));
    const ns = (P.uniq ? P.uniq((D.mechanics || []).map((m) => m.area)) : []).filter((a) => a && !bad.has(a)).map((a) => esc(a).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length);
    AREAS = ns.length ? '(?:' + ns.join('|') + ')' : null; return AREAS;
  };
  function noArea(h) {
    const cn = (D.cities || []).map((c) => esc(c.name).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    if (cn) h = h.replace(new RegExp('(<div class="muted xs">)[^<,]{1,40}, (' + cn + ')(?=<| ·)', 'g'), '$1$2'); // table rows: "area, city" → city
    const A = areaRe(); if (!A) return h;
    return h.replace(new RegExp('(<div class="muted xs">)' + A + ',\\s', 'g'), '$1')
      .replace(new RegExp('(>)' + A + ' · ', 'g'), '$1')
      .replace(new RegExp(' · ' + A + '(?= · |<|$)', 'g'), '');
  }
  function clean(h) {
    if (typeof h !== 'string' || !h) return h;
    // out-of-scope buttons, links and menu options
    h = h.replace(/<(button|a)\b([^>]*)>([\s\S]*?)<\/\1>/g, (all, tag, attrs, inner) => {
      const open = '<' + tag + attrs + '>';
      if (/data-act="cxReOpen"/.test(open)) return reassign(open, inner, tag);
      return blocked(open, inner) ? '' : all;
    });
    h = h.replace(/<div class="opt"([^>]*)>([\s\S]*?)<\/div>/g, (all, attrs, inner) => {
      const open = '<div class="opt"' + attrs + '>';
      if (/data-act="cxReOpen"/.test(open)) return reassign(open, inner, 'div');
      return blocked(open, inner) ? '' : all;
    });
    // row menus: Call SE next to Send nudge; tidy separators
    h = h.replace(/<div class="opt" data-act="nudge" data-se="([^"]+)"([^>]*)>([\s\S]*?)Nudge SE<\/div>/g, (all, se, rest, ic) => `<div class="opt" data-act="call" data-se="${se}">${P.ic('phone').replace('<svg ', '<svg style="width:13px;height:13px;vertical-align:-2px" ')} Call SE</div><div class="opt" data-act="nudge" data-se="${se}"${rest}>${ic}Send nudge</div>`);
    h = h.replace(/(<div class="opt-sep" role="separator"><\/div>\s*){2,}/g, '$1').replace(/(<div class="pop[^"]*"[^>]*>)\s*<div class="opt-sep" role="separator"><\/div>/g, '$1').replace(/<div class="opt-sep" role="separator"><\/div>(\s*<\/div>)/g, '$1');
    // KYC is read-only: drop the "approver not confirmed" chip left after the buttons go
    h = h.replace(/<span class="perm unc"[^>]*>(?:<svg[\s\S]*?<\/svg>)?\s*Approver not confirmed<\/span>/g, '');
    // reassign / picker lists: no sub-text, no per-row or multi-select reassign
    h = h.replace(/(<span class="cx-reo-t"><b>[\s\S]*?<\/b>)<small>[\s\S]*?<\/small>/g, '$1')
      .replace(/(<a class="cx-rer-t"[^>]*><b>[\s\S]*?<\/b>)<small>[\s\S]*?<\/small>/g, '$1')
      .replace(/(<div class="cx-regt"><b>[\s\S]*?<\/b>)<small>[\s\S]*?<\/small>/g, '$1')
      .replace(/<label class="cx-chk"[^>]*>[\s\S]*?<\/label>/g, '');
    // naming: Mechanics → Customers (labels only; routes and ids are lower-case and untouched)
    h = h.replace(/\bMechanics\b/g, 'Customers').replace(/\bMechanic\b/g, 'Customer').replace(/ mechanics(?=[ ,.;)])/g, ' customers').replace(/ mechanic(?=[ ,.;)])/g, ' customer');
    return noArea(h);
  }
  const wrapObj = (o) => { if (!o || typeof o !== 'object') return clean(o); ['title', 'sub', 'body', 'foot'].forEach((k) => { if (typeof o[k] === 'string') o[k] = clean(o[k]); }); return o; };

  /* ---------- 4 · accountable KPIs (overview) in the Customers KPI card style ---------- */
  const WIN = { today: [0, 0, 7, 7], yday: [1, 1, 8, 8], week: [0, 1, 7, 8], mtd: [0, 9, 30, 39], lm: [10, 40, 41, 71], custom: [0, 9, 30, 39] };
  function kpiStrip() {
    const w = WIN[P.S.f.period] || WIN.mtd; const hasPrev = w[3] <= 45; const sp = S().spoc || [];
    const inS = (m) => (!P.geoOK || P.geoOK(m)) && (!sp.length || sp.includes(m.se || 'NONE'));
    const ids = new Set((D.mechanics || []).filter(inS).map((m) => m.id));
    const live = (D.orders || []).filter((o) => ids.has(o.mech) && !o.kam && !['Cancelled', 'Not delivered'].includes(o.status));
    const first = {}; live.forEach((o) => { if (first[o.mech] == null || o.daysAgo > first[o.mech]) first[o.mech] = o.daysAgo; });
    const calc = (a, b) => { const os = live.filter((o) => o.daysAgo >= a && o.daysAgo <= b); const buy = new Set(os.map((o) => o.mech));
      const nw = [...buy].filter((id) => first[id] <= b && (D.mechById[id].regDaysAgo == null || D.mechById[id].regDaysAgo <= 45) && first[id] >= a).length;
      const amt = P.sum(os, 'amount'), pt = P.sum(os, (o) => o.partnr || 0); return { os, buy, nw, share: amt ? pt / amt : null }; };
    const C = calc(w[0], w[1]), Pv = hasPrev ? calc(w[2], w[3]) : null;
    const lapse = Pv ? [...Pv.buy].filter((id) => !C.buy.has(id)) : [];
    const atRisk = Pv ? P.sum(Pv.os.filter((o) => lapse.includes(o.mech)), 'amount') : 0;
    const chip = (c, p, upGood, pts) => { if (p == null) return '<span class="c5-chip" title="Order data covers 45 days">No comparison</span>';
      const d = pts ? (c - p) * 100 : p ? (c - p) / p * 100 : null; if (d == null) return `<span class="c5-chip">${c ? '▲ up from 0' : 'No change'}</span>`;
      const flat = Math.abs(d) < 0.5; const good = d > 0 === !!upGood; return `<span class="c5-chip ${flat ? '' : good ? 'up' : 'dn'}">${flat ? '' : d > 0 ? '▲ ' : '▼ '}${Math.abs(d).toFixed(1)}%</span>`; };
    const card = (l, ic, v, ch, line, href, tip) => `<${href ? 'a' : 'div'} class="cc5 c5-kpi cx-k6 ${href ? '' : 'cx-kstatic'} ${/ dn"/.test(ch) ? 'cx-kbad' : ''}" ${href ? `href="${href}"` : ''} title="${esc(tip)}"><div class="c5-kh"><span>${l}</span><span class="c5-ic">${P.ic(ic)}</span></div><div class="c5-hero"><b class="num">${v}</b></div><div class="cx-k6-f"><span class="cx-k6-pc">${ch}</span><span class="cx-k6-l" title="${esc(line)}">${line}</span></div></${href ? 'a' : 'div'}>`;
    const cmp = 'previous comparable period';
    return `<div class="cx-kpis cx-kpis4 cx-k6s cx-k1 cx-kacc">${[
      card('New customers', 'plus', P.num(C.nw), chip(C.nw, Pv && Pv.nw, true), Pv ? `${P.num(Pv.nw)} in the ${cmp}` : 'Order history covers 45 days', '#/mechanics?tab=all&kpi=first&reset=1', 'Customers whose first order fell in the period'),
      card('Unique ordering customers', 'cart', P.num(C.buy.size), chip(C.buy.size, Pv && Pv.buy.size, true), Pv ? `${P.num(Pv.buy.size)} in the ${cmp}` : 'Order history covers 45 days', '#/mechanics?tab=all&kpi=transacting&reset=1', 'Distinct customers with at least one delivered or open order in the period'),
      card('Partnr share of spend', 'star', C.share == null ? '—' : P.pct(C.share), C.share == null ? '<span class="c5-chip">No orders</span>' : chip(C.share, Pv && Pv.share, true, 1), Pv && Pv.share != null ? `${P.pct(Pv.share)} in the ${cmp}` : 'Partnr GMV ÷ all GMV', '#/mechanics?tab=all&opp=partnr_switch&reset=1', 'Partnr GMV ÷ total GMV of these customers in the period'),
      card('GMV at risk (lapsing)', 'alert', Pv ? P.inr(atRisk) : '—', Pv ? `<span class="c5-chip ${lapse.length ? 'dn' : ''}">${P.num(lapse.length)} lapsing</span>` : '<span class="c5-chip">No comparison</span>', Pv ? 'Bought last period, not yet this period' : 'Order history covers 45 days', '#/mechanics?tab=all&opp=declining&reset=1', 'GMV in the previous comparable period from customers who have not ordered in this period'),
    ].join('')}</div>`;
  }

  /* ---------- 3 · one colour per status; blue map ramps; Inter map labels ---------- */
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const hsl = (h) => { const [r, g, b] = hex(h).map((v) => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); const l = (mx + mn) / 2; let hu = 0; const d = mx - mn;
    if (d) { hu = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hu *= 60; if (hu < 0) hu += 360; } return { h: hu, l }; };
  const BLUE = (t) => mix('#eef3fd', '#3d63b8', Math.max(0, Math.min(1, t)));
  function toBlue(c, met) {
    const x = hsl(c);
    if (met === 'pen') return BLUE(x.h <= 45 ? (x.h - 4) / 82 : 0.5 + (Math.min(x.h, 156) - 45) / 222);
    const l0 = hsl('#eee9fb').l, l1 = hsl('#55369f').l; return BLUE((l0 - x.l) / (l0 - l1));
  }
  function colours(h) {
    h = h.replace(/px Manrope;/g, 'px Inter;');
    h = h.replace(/#4fae84/gi, '#5cb88e').replace(/#e3b24a/gi, '#e8bd52').replace(/#d9776f/gi, '#e07a72').replace(/#8796b0/gi, '#a7adba');
    const i = h.indexOf('Activity breakdown');
    if (i >= 0) { let k = h.indexOf('Never ', h.indexOf('Never ', i) + 1); k = k < 0 ? h.indexOf('Never ', i) : k; k = k < 0 ? i : h.indexOf('</', k); if (k > i) h = h.slice(0, i) + h.slice(i, k).replace(/#c9d6f2/gi, '#e8bd52').replace(/#d9dfe8/gi, '#a7adba') + h.slice(k); }
    const met = (S().map || {}).metric;
    if (met === 'never' || met === 'pen') {
      h = h.replace(/(<circle\b[^>]*?) fill="(#[0-9a-f]{6})"(\s+(?:fill-opacity="[^"]*"\s+)?stroke="(?:#fff|#0f2b61)")/gi, (a, pre, c, post) => (c.toLowerCase() === '#dfe3ec' ? a : `${pre} fill="${toBlue(c, met)}"${post}`));
      h = h.replace(/(<span class="cx-lg-bar" style="background:)linear-gradient\(90deg,[^)]*\)/g, `$1linear-gradient(90deg,${BLUE(0)},${BLUE(0.5)},${BLUE(1)})`);
    }
    return h;
  }

  /* ---------- 6 · AI lines ---------- */
  function ai(h) {
    h = cutEnclosing(h, 'auto-assigning — no action needed', '<section class="cx-aid', 'section');
    h = h.replace(/([\d.]+%) have never ordered; ([\d,]+) of them are KYC-verified or registered and can be taken for a first order\./,
      (a, pc, n) => `${pc} have never ordered, and ${n} of them are already KYC-verified or registered, so the blocker is the first visit, not paperwork. <a class="linkbtn" href="#/mechanics?tab=all&opp=firstorder&cov=notplanned&reset=1">Nudge their SEs</a>`);
    h = h.replace(/Reassignment is automatic\. Only customers flagged as a reassignment exception need you; everyone else just needs watching\./, 'These customers are assigned centrally and automatically. The only reassignment you make is for customers of a deactivated SE, under Reassign.');
    h = h.replace(/These customers lost their SE \(departure, restructuring or a removed mapping\)\.[^<]*/, 'These customers belonged to SEs who have been deactivated. Reassigning them is the only ownership change you make; transfers between active SEs and new-customer mapping are handled centrally.');
    return h;
  }

  /* ---------- routes ---------- */
  const R1 = P.routes && P.routes.mechanics;
  if (R1 && typeof R1.render === 'function') {
    const o = R1.render;
    R1.render = function () {
      let h = o.apply(this, arguments); if (typeof h !== 'string') return h;
      /* 18 Nov user: KPIs kept as they were before the audit (overview and Pool KPI rows are not replaced) */
      h = cutEnclosing(h, 'data-t="C"', '<div class="li cx-dec">', 'div'); // KYC / duplicate verification is Sales ops' work
      const n = (h.match(/<div class="li cx-dec">/g) || []).length; h = h.replace(/(<span class="cx-cnt[^"]*">)\d+(<\/span>)/, `$1${n}$2`);
      h = clean(ai(colours(h)));
      // reassign tab: groups that lost their only action (not a deactivated SE) are dropped
      let i = h.indexOf('<section class="card cx-reg">'), g = 0;
      while (i >= 0 && g++ < 200) { const e = endOf(h, i, 'section'); if (e < 0) break; const blk = h.slice(i, e); if (!/data-act="cxReOpen"/.test(blk)) { h = h.slice(0, i) + h.slice(e); i = h.indexOf('<section class="card cx-reg">', i); } else i = h.indexOf('<section class="card cx-reg">', e); }
      return h;
    };
  }
  const R2 = P.routes && P.routes.mechanic;
  if (R2 && typeof R2.render === 'function') {
    const o = R2.render;
    R2.render = function (R) {
      let h = o.apply(this, arguments); if (typeof h !== 'string') return h;
      const m = D.mechById[R && R.arg];
      if (m) { const ci = (D.cityById[m.city] || {}).name || m.city; h = h.split(`${esc(m.area)} · ${esc(ci)}`).join(`${esc(P.storeName(m.store))} · ${esc(ci)}`); }
      const mi = h.indexOf('<span class="cx-rm" data-stop="1"><button class="btn icon" id="b-cdmore-'); if (mi >= 0) h = cutBlock(h, mi, 'span'); // ⋯ menu held only edit / duplicate / transfer
      h = h.replace(/(<div class="cd-ha">[\s\S]*?)<button type="button" class="btn" data-act="nudge"/, '$1<button type="button" class="btn primary" data-act="nudge"');
      return clean(colours(h));
    };
  }

  /* ---------- drawers, modals, actions ---------- */
  Object.keys(P.drawers || {}).filter((k) => /^(cx|cd)/.test(k)).forEach((k) => { const f = P.drawers[k]; if (f._aud) return; const g = function () { return wrapObj(f.apply(this, arguments)); }; g._aud = 1; P.drawers[k] = g; });
  Object.keys(P.modals || {}).filter((k) => /^(cx|cd)/.test(k)).forEach((k) => { const f = P.modals[k]; if (f._aud) return; const g = function () { return wrapObj(f.apply(this, arguments)); }; g._aud = 1; P.modals[k] = g; });
  ['cxWiz', 'cxEdit', 'cxReport'].forEach((k) => { if (P.modals[k]) P.modals[k] = () => ({ title: 'Not available', body: '<div class="note">Transfers, record edits and data reports are handled centrally and in the SE app. You can reassign only a deactivated SE’s customers (Customers › Reassign).</div>', foot: '<span class="sp"></span><button class="btn primary" data-act="close" data-w="modal">OK</button>' }); });
  [['cxWizOpen', 'Assigning or transferring customers'], ['cxBulkAssign', 'Assigning or transferring customers'], ['cxWizGo', 'Transferring customers'], ['cxTr', 'Approving SE transfer requests'], ['cxDup', 'Flagging duplicates'], ['cxKycCorr', 'KYC review'],
    ['cxBeat', 'Adding visits to beat plans'], ['cxBeatD', 'Adding visits to beat plans'], ['cxBulkBeat', 'Adding visits to beat plans'], ['cxBulkTask', 'Assigning follow-ups'], ['cxCaseTask', 'Assigning follow-ups'], ['cxB', 'Confirming shop closures'], ['cxEditSave', 'Editing customer records'], ['cxReportSave', 'Data correction']]
    .forEach(([k, l]) => { if (P.A[k]) P.A[k] = NA(l); });
  if (P.A.cxBulk) { const o = P.A.cxBulk; P.A.cxBulk = function (d) { if (d && (d.k === 'beat' || d.k === 'task')) return NA(d.k === 'beat' ? 'Adding visits to beat plans' : 'Assigning follow-ups')(); return o.apply(this, arguments); }; }
  if (P.A.cxE) { const o = P.A.cxE; P.A.cxE = function (d) { if (d && d.v === 'beat') return NA('Changing beat priority')(); return o.apply(this, arguments); }; }
  if (P.A.cxReOpen) { const o = P.A.cxReOpen; P.A.cxReOpen = function (d) { const ids = String((d && d.ids) || '').split(',').filter((id) => dep(D.mechById[id])); if (!ids.length) { P.toast('Only customers of a deactivated SE can be reassigned by you'); return; } return o.call(this, Object.assign({}, d, { ids: ids.join(',') })); }; }
})();
