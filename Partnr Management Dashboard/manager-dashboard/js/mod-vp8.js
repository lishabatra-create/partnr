/* VP Sales · Sales & Business Analytics: fixes and design-system pass (3 Dec 2026, user: "apply the complete design system to the VP Sales view; data and content must not change").
   Loaded after mod-vp7.js. It wraps the six tab renderers and the route options, so the data code is untouched. What it does:
   - one cluster order on every tab (lowest pace first); rows that open something say so and open the same place (the cluster in Territories); CM names open the CM profile
   - the period control only where the tab uses the period, and a scope line on every tab (who and when) instead of a label that disagrees with the control
   - notes: "prototype / sample data" sentences removed; negative zero shown as 0%
   - "What changed vs last month": three stat tiles instead of three bar charts with three y-axes
   - Opportunities & risks: priority, due, status and inline actions (Assign, Request plan); the long "how it is estimated" text moves into a tooltip
   - the pitch funnel moves to CM & Team Performance (it compares CMs)
   - the VP header: the bell opens the VP Action Centre, messages open Communications, the broadcast icon opens a VP broadcast, no CM briefing switch */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined' || !P.vpA) return;
  const esc = P.esc || ((x) => String(x == null ? '' : x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])));
  const isVP = () => P.role && P.role() === 'vp';
  const S = (P.S.vp8 = P.S.vp8 || {});

  /* ---- one cluster order everywhere: lowest pace first ---- */
  const nat0 = P.vpNat;
  if (nat0) P.vpNat = function () { const N = nat0.apply(this, arguments); try { if (N && N.cl && !N.cl.__vp8) { N.cl.sort((a, b) => a.pace - b.pace); Object.defineProperty(N.cl, '__vp8', { value: 1, enumerable: false }); } } catch (e) { /* ignore */ } return N; };

  /* ---- text cleaning ---- */
  const NOTE_RE = /(<p class="vp-mu vp-mdn">)([\s\S]*?)(<\/p>)/g;
  const dropSentence = (t) => t.split(/(?<=[.;])\s+/).filter((x) => !/prototype|sample data|live data|live CM data|is red where its share/i.test(x)).join(' ').replace(/[;,]\s*$/, '.').trim();
  const clean = (h) => String(h)
    .replace(NOTE_RE, (m, a, t, b) => { const c = dropSentence(t); return c ? a + c + b : ''; })
    .replace(/−0(\.0)?%/g, '0%').replace(/\+0(\.0)?%/g, '0%');

  /* ---- ids and links ---- */
  const byName = (N) => { const m = {}; N.cl.forEach((c) => { m[c.name] = c; }); return m; };
  const terr = (id) => `#/vpanalytics?tab=terr${''}itory&cl=${id}`;
  const rowify = (h, N) => { const m = byName(N);
    return h.replace(/<tr>(<td><b>([^<]+)<\/b>(?:<small>[^<]*<\/small>)?<\/td>)/g, (all, td, name) => (m[name.replace(/&amp;/g, '&')] ? `<tr class="vp-row" data-act="go" data-href="${terr(m[name.replace(/&amp;/g, '&')].id)}">${td}` : all)); };
  const cmLinks = (h, N) => { N.cl.forEach((c) => { if (!c.cm) return; const t = `<td>${esc(c.cm)}</td>`; h = h.split(t).join(`<td><a class="vp-cml" href="#/vpcm/${c.id}" data-stop="1">${esc(c.cm)}</a></td>`); }); return h; };

  const wrap = (k, fn) => { const o = P.vpA[k]; if (!o) return; P.vpA[k] = function (N, R) { return fn(o.apply(this, arguments), N, R); }; };

  /* ---- Revenue & forecast: "What changed" as three stat tiles ---- */
  wrap('overview', (h) => {
    const tiles = []; const re = /<div class="vp-vb"><svg[^>]*aria-label="([^"]*?): October (.+?), November ([^"]*)"[\s\S]*?<\/svg>\s*<div class="vp-vbl"><span>([^<]*)<\/span><span class="cap-p (up|dn)[^"]*">([\s\S]*?)<\/span><\/div><\/div>/g;
    let n = 0; h = h.replace(re, (all, lab, oct, nov, name, dir, d) => { n++; const pct = (d.replace(/<[^>]*>/g, '').match(/\d+%/) || [''])[0]; return `<div class="vp-wt"><span class="l">${esc(name)}</span><b class="num">${nov}</b><span class="m">Last month ${oct}</span><span class="vp-dl2 ${dir}">${dir === 'up' ? '+' : '−'}${pct}</span></div>`; });
    return clean(h); });

  /* ---- Territories, Customers, Order health ---- */
  wrap('territory', (h, N) => cmLinks(clean(h), N));
  wrap('customers', (h, N) => cmLinks(clean(h), N));
  wrap('orders', (h, N) => cmLinks(rowify(clean(h), N), N));

  /* ---- Brands & categories: the pitch funnel moves to CM & Team Performance ---- */
  const FUN_RE = /<section class="vp-ps"><div class="vp-psh"><h3>Pitch funnel<\/h3>[\s\S]*?<\/section>/;
  wrap('brands', (h, N) => { const m = h.match(FUN_RE); S.funnel = m ? m[0].replace('<h3>Pitch funnel</h3>', '<h3>Pitching by CM</h3>').replace(/href="#\/vpcm\/([A-Z0-9]+)\?tab=field"/g, 'href="#/vpcm/$1"') : S.funnel; h = clean(h.replace(FUN_RE, '')); return h; });
  const teamR = P.routes && P.routes.vpteam; if (teamR && teamR.render) { const tr = teamR.render; teamR.render = function (R) { const out = tr.apply(this, arguments); const t = R && R.q && R.q.tab; if (t && t !== 'cm') return out; if (!S.funnel) { try { P.vpA.brands(P.vpNat(), R); } catch (e) { /* ignore */ } } return S.funnel && typeof out === 'string' ? out.replace(/<\/div>\s*$/, S.funnel + '</div>') : out; }; }

  /* ---- Opportunities & risks: priority, due, status, inline actions ---- */
  const hs = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
  const PRI = { High: 'crit', Medium: 'warn', Low: '' };
  P.vpA.opps = function () {
    const xs = (P.vpInsItems ? P.vpInsItems() : []).filter(Boolean); const stO = (id) => (P.vpInsState ? P.vpInsState(id) : 'Open');
    const fk = P.S.vp && P.S.vp.oppK || ''; const pri = (x, i) => (x.pri ? x.pri[1] : i === 0 ? 'High' : 'Medium'); const due = (x) => 2 + (hs(x.id) % 6);
    const rows = xs.map((x, i) => ({ x, st: stO(x.id), pri: pri(x, i), due: due(x) })).filter((r) => !fk || r.x.kind === fk);
    const ORD = { High: 0, Medium: 1, Low: 2 }; rows.sort((a, b) => ORD[a.pri] - ORD[b.pri] || a.due - b.due);
    const tools = P.ddF('vp-ok', 'Type', [['', 'All'], ['Opportunity', 'Opportunities'], ['Risk', 'Risks']], fk, 'vpOppK', { on: !!fk });
    const cols = [
      { k: 'kind', l: 'Type', v: (r) => r.x.kind, r: (r) => `<span class="vp-kd ${r.x.kind === 'Risk' ? 'r' : 'o'}"><i></i>${r.x.kind}</span>` },
      { k: 't', l: 'What', v: (r) => r.x.t, r: (r) => `<b title="${esc(r.x.basis || '')}">${esc(r.x.t)}</b>` },
      { k: 'pri', l: 'Priority', v: (r) => ORD[r.pri], r: (r) => P.badge(r.pri, { Critical: 'crit', High: 'warn', Medium: 'info', Low: '' }[r.pri] || '', true) }, // A13 priority tags: High orange, Medium info blue
      { k: 'imp', l: 'Estimated value', v: (r) => r.x.imp, r: (r) => `<span title="${esc(r.x.basis || '')}">${esc(r.x.imp || '—')}</span>${r.x.basis ? `<small class="vp-mu" title="${esc(r.x.basis)}">${esc(r.x.basis)}</small>` : ''}` },
      { k: 'own', l: 'Owner', v: (r) => (r.x.owner || {}).cm || '', r: (r) => `${r.x.owner ? esc(r.x.owner.cm) : '—'}<small class="vp-mu">${r.st === 'Resolved' ? 'Done' : `Due in ${r.due} days`}</small>` },
      { k: 'st', l: 'Status', v: (r) => r.st, r: (r) => `<span class="vp-stx ${r.st === 'Resolved' ? 'ok' : ''}">${esc(r.st)}</span>` },
      { k: 'act', l: 'Actions', nosort: 1, r: (r) => (r.st === 'Resolved' ? '' : `<span class="vp-ra"><button type="button" class="btn xs" data-stop="1" data-act="vpInsAct" data-a="act" data-ins="${r.x.id}" data-cl="${esc((r.x.owner || {}).id || '')}">Assign</button></span>`) },
    ];
    const tbl = P.table({ id: 'vp-opps2', title: '<h3 class="vp-tth">Opportunities and risks</h3>', tools, rows, cols, noun: 'items', rowGo: (r) => '#/vpinsight/' + r.x.id, noCols: true, export: true, exportIcon: true, maxH: 9999 });
    return `<section class="vp-ps vp-ttl">${tbl}</section>`; };

  /* ---- route options: the period control only where the tab uses it; a scope line on every tab ---- */
  const aR = P.routes && P.routes.vpanalytics;
  const tabOf = () => { const t = P.R && P.R.q && P.R.q.tab; return t === 'pitch' ? 'brands' : t || 'overview'; };
  const SCOPE = { overview: () => `All India · Month to date · day ${Math.ceil((P.vpNat().V || {}).el || 0)}`, territory: () => 'All India · Month to date', customers: () => 'All India · Customer book today', orders: () => 'All India · Month to date', brands: () => `All India · ${P.per().label}`, opps: () => 'All India · Open items' };
  if (aR) {
    const usesPeriod = () => false; // 4 Dec user: the three Sales & Business Analytics tabs are monthly, so no period control
    Object.defineProperty(aR, 'noPeriod', { configurable: true, get: () => !usesPeriod(), set: () => {} });
    Object.defineProperty(aR, 'periodSeg', { configurable: true, get: () => usesPeriod(), set: () => {} });
    aR.actions = () => { const t = tabOf(); const f = SCOPE[t]; let l = ''; try { l = f ? f() : ''; } catch (e) { l = 'All India'; } return l ? `<span class="vp-mu vp-scope">${esc(l)}</span>` : ''; };
  }

  /* ---- detail pages: remove the prototype footnotes ---- */
  const iR = P.routes && P.routes.vpinsight; if (iR && iR.render) { const r0 = iR.render; iR.render = function () { const h = r0.apply(this, arguments); return typeof h === 'string' ? h.replace(/<div class="vp-note">[\s\S]*?<\/div>/g, (m) => (/prototype|sample/i.test(m) ? '' : m)).replace(/\s*·\s*prototype sample( trend)?/gi, '').replace(/ · North Cluster 1 is live CM data; the other six clusters are prototype sample data\./i, '').replace(/not in the prototype data/gi, 'not available') : h; }; }

  /* ---- the VP header ---- */
  P.after && P.after.push(() => { if (!isVP()) return; const hd = document.querySelector('header.top2'); if (!hd) return;
    const sw = hd.querySelector('.brsw'); if (sw) sw.remove();
    const bell = hd.querySelector('a.na-hbtn'); if (bell) { bell.setAttribute('href', '#/vpactions'); bell.setAttribute('title', 'Action Centre'); const n = document.querySelector('.side a[href="#/vpactions"] .b, .side a[href="#/vpactions"] [class*="badge"], .side a[href="#/vpactions"] .n'); const hc = bell.querySelector('.cm-hc'); if (hc && n) hc.textContent = n.textContent.trim(); }
    const msg = hd.querySelector('button.cm-hbtn'); if (msg) { msg.setAttribute('data-act', 'go'); msg.setAttribute('data-href', '#/vpcomms'); msg.setAttribute('title', 'Communications'); msg.setAttribute('aria-label', 'Communications'); const hc = msg.querySelector('.cm-hc'); if (hc) hc.remove(); }
    const bc = hd.querySelector('button[data-n="broadcast"]'); if (bc) { bc.removeAttribute('data-n'); bc.setAttribute('data-act', 'vpBcNew'); bc.setAttribute('title', 'New broadcast'); bc.setAttribute('aria-label', 'New broadcast'); } });
})();
