/* 17 Nov user: "build the 4 SE profile sections" (from the reference SE screens). Kept in its own file so mod-team.js
   (edited by another session) is not touched: it wraps the SE profile route and adds, under the Overview tab:
   1 GMV vs target pace (Daily / Weekly / Monthly) · 2 Brand mix + Category mix vs team · 3 Field discipline (30 days)
   · 4 Last call & next steps (CM ↔ SE call, AI summary, dated action items — sample). */
(function () {
  'use strict';
  const P = window.P, D = window.PD, esc = P.esc;
  const rc = P.routes && P.routes.se; if (!rc || rc._plus) return; rc._plus = 1;
  const orig = rc.render;
  const S = (P.S.sep = P.S.sep || { gv: 'daily', done: {} });
  const GRAD = 'url(#sep-g)';
  const ok = (o) => !o.kam && o.status !== 'Cancelled';
  const ordOf = (sid) => (D.orders || []).filter((o) => o.se === sid && ok(o));
  const dayLbl = (d) => { const x = new Date(+D.now - d * 864e5); return x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
  const kfmt = (v) => (v >= 1e5 ? (v / 1e5).toFixed(1) + ' L' : v >= 1e3 ? Math.round(v / 1e3) + 'k' : String(Math.round(v)));
  const defs = '<defs><linearGradient id="sep-g" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#9db7ec"/><stop offset=".55" stop-color="#3d63b8"/><stop offset="1" stop-color="#3d63b8"/></linearGradient></defs>';
  const head = (t, right) => `<div class="sep-h"><h3>${t}</h3><span class="sp"></span>${right || ''}</div>`;

  /* ---------- 1 · GMV vs target pace ---------- */
  function pace(s) {
    const os = ordOf(s.id); const dT = s.target.gmv / D.monthDays; const v = S.gv;
    const W = 720, H = 200, L = 46, R = 10, T = 12, B = 26, iw = W - L - R, ih = H - T - B;
    let bars = [], tgtLine = null, line = null, xl = [], top = 0, sum = '';
    if (v === 'daily' || v === 'weekly') {
      if (v === 'daily') { for (let d = 29; d >= 0; d--) bars.push({ l: dayLbl(d), v: P.sum(os.filter((o) => o.daysAgo === d), 'amount'), t: dT, off: false }); }
      else { for (let w = 5; w >= 0; w--) bars.push({ l: w ? `${w} wk ago` : 'This week', v: P.sum(os.filter((o) => o.daysAgo >= w * 7 && o.daysAgo < w * 7 + 7), 'amount'), t: dT * 6 }); }
      top = Math.max(1, ...bars.map((b) => Math.max(b.v, b.t))) * 1.12;
      const avg = P.sum(bars.filter((b) => !b.off), 'v') / Math.max(1, bars.filter((b) => !b.off).length); const tg = bars[0].t;
      sum = `<b class="num">${P.inr(avg)}</b><span>${v === 'daily' ? 'a day' : 'a week'} on average · target ${P.inr(tg)}</span><span class="${avg >= tg ? 'pos' : 'neg'}">${avg >= tg ? '▲' : '▼'} ${P.pct(Math.abs(avg / tg - 1))}</span>`;
    } else {
      const md = D.monthDays, el = Math.max(1, Math.floor(D.elapsedDays || 1)); let c = 0; const pts = [];
      for (let i = 0; i < el; i++) { const d = el - 1 - i; c += P.sum(os.filter((o) => o.daysAgo === d), 'amount'); pts.push(c); }
      top = Math.max(s.target.gmv, c) * 1.08; line = pts; tgtLine = s.target.gmv;
      sum = `<b class="num">${P.inr(c)}</b><span>so far this month · expected ${P.inr(dT * el)} · month target ${P.inr(s.target.gmv)}</span><span class="${c >= dT * el ? 'pos' : 'neg'}">${c >= dT * el ? '▲' : '▼'} ${P.pct(Math.abs(c / (dT * el) - 1))}</span>`;
      xl = [[0, 'Day 1'], [el - 1, 'Today'], [md - 1, 'Day ' + md]];
    }
    const y = (val) => T + ih - (val / top) * ih;
    const grid = [0, 0.25, 0.5, 0.75, 1].map((f) => `<line x1="${L}" x2="${W - R}" y1="${y(top * f).toFixed(1)}" y2="${y(top * f).toFixed(1)}" class="sep-gl"/><text x="${L - 6}" y="${(y(top * f) + 4).toFixed(1)}" class="sep-ax" text-anchor="end">₹${kfmt(top * f)}</text>`).join('');
    let plot = '';
    if (bars.length) {
      const bw = iw / bars.length;
      plot = bars.map((b, i) => { const x = L + i * bw + bw * 0.18, w = bw * 0.64; const h = Math.max(b.v ? 2 : 0, (b.v / top) * ih);
        return `<g><title>${esc(b.l)}: ${P.inr(b.v)} · target ${P.inr(b.t)}</title><rect x="${x.toFixed(1)}" y="${(T + ih - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${b.off ? '#e6e9f0' : GRAD}"/></g>`; }).join('')
        + `<line x1="${L}" x2="${W - R}" y1="${y(bars[0].t).toFixed(1)}" y2="${y(bars[0].t).toFixed(1)}" class="sep-tl"/>`
        + bars.map((b, i) => (i % (bars.length > 10 ? 5 : 1) === 0 || i === bars.length - 1 ? `<text x="${(L + i * bw + bw / 2).toFixed(1)}" y="${H - 6}" class="sep-ax" text-anchor="middle">${esc(b.l)}</text>` : '')).join('');
    } else {
      const md = D.monthDays, xs = (i) => L + (i / (md - 1)) * iw;
      plot = `<line x1="${xs(0)}" y1="${y(0)}" x2="${xs(md - 1)}" y2="${y(tgtLine)}" class="sep-tl"/>`
        + `<path d="${line.map((v, i) => (i ? 'L' : 'M') + xs(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ')}" fill="none" stroke="#3d63b8" stroke-width="2"/>`
        + `<circle cx="${xs(line.length - 1)}" cy="${y(line[line.length - 1])}" r="4" fill="#3d63b8" stroke="#fff" stroke-width="2"/>`
        + xl.map(([i, l]) => `<text x="${xs(i).toFixed(1)}" y="${H - 6}" class="sep-ax" text-anchor="${i ? (i === md - 1 ? 'end' : 'middle') : 'start'}">${l}</text>`).join('');
    }
    const lg = `<span class="sep-lg"><span><i class="sw"></i>GMV</span><span><i class="dash"></i>Target pace</span></span>`;
    const sw = P.pills([['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly']], v, (id) => `data-act="sepGv" data-v="${id}"`);
    return `<section class="card sep-c sep-pace">${head('GMV vs target pace', lg + sw)}<div class="sep-sum">${sum}</div>
      <svg class="sep-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="GMV vs target pace">${defs}${grid}${plot}</svg></section>`;
  }
  P.A.sepGv = (d) => { S.gv = d.v; };

  /* ---------- 2 · Brand mix + Category mix vs team (last 30 days) ---------- */
  function mix(s) {
    const win = (o) => o.daysAgo < 30;
    const lines = (os) => os.filter(win).flatMap((o) => o.lines || []);
    const mine = lines(ordOf(s.id)); const team = lines((D.orders || []).filter((o) => ok(o) && o.se && P.ses((x) => x.id === o.se).length));
    const agg = (ls, key) => { const m = {}; let t = 0; ls.forEach((l) => { const k = D.skuById[l.sku] || {}; const id = key(k); if (!id) return; const v = l.qty * l.price; m[id] = (m[id] || 0) + v; t += v; }); return { m, t: t || 1 }; };
    const card = (title, key, nameOf, n) => {
      const a = agg(mine, key), b = agg(team, key); const rows = Object.entries(a.m).sort((x, y) => y[1] - x[1]).slice(0, n);
      const mx = Math.max(0.0001, ...rows.map(([id, v]) => Math.max(v / a.t, (b.m[id] || 0) / b.t)));
      const body = rows.length ? rows.map(([id, v]) => { const sh = v / a.t, tsh = (b.m[id] || 0) / b.t; const nm = nameOf(id);
        return `<div class="sep-mr" title="${esc(`${nm}: ${P.inr(v)} · ${P.pct(sh)} of this SE's sales · team ${P.pct(tsh)}`)}"><span class="l">${esc(nm)}${nm === 'Partnr' ? ' <span class="vc-pt">Partnr</span>' : ''}</span><span class="b"><i style="width:${(sh / mx * 100).toFixed(1)}%"></i><em style="left:${(tsh / mx * 100).toFixed(1)}%"></em></span><span class="v num">${P.inr(v)} · ${P.pct(sh)}</span></div>`; }).join('')
        : P.empty('No orders in the last 30 days', '', 'cart');
      return `<section class="card sep-c sep-mix">${head(title, '<span class="sep-lg"><span><i class="sw"></i>This SE</span><span><i class="tick"></i>Team</span></span>')}${body}</section>`;
    };
    const catName = (id) => ((D.categories || []).find((c) => c.id === id) || {}).name || id;
    return `<div class="sep-two">${card('Brand mix · last 30 days', (k) => k.brand, (id) => (id === 'Partnr' ? 'Partnr' : id), 8)}${card('Category mix · last 30 days', (k) => k.cat, catName, 6)}</div>`;
  }

  /* ---------- 3 · Field discipline: first visit time each day, coloured by orders that day ---------- */
  function discipline(s) {
    const hist = P.spAttHist ? P.spAttHist(s) : []; const os = ordOf(s.id);
    const tm = (t) => { if (!t) return null; const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
    const days = []; for (let d = 29; d >= 0; d--) { const a = hist[d] || {}; const r = D.seeded('sepfv' + s.id + d); const cin = tm(a.in);
      const fv = cin == null ? null : cin + 15 + Math.floor(r() * 50); const n = os.filter((o) => o.daysAgo === d).length; days.push({ d, st: a.st, fv, n }); }
    const W = 720, H = 190, L = 46, R = 10, T = 10, B = 26, iw = W - L - R, ih = H - T - B, lo = 8 * 60, hi = 13 * 60;
    const y = (m) => T + ih - ((Math.min(hi, Math.max(lo, m)) - lo) / (hi - lo)) * ih; const bw = iw / days.length;
    const tgO = Math.max(4, Math.round((s.target.orders || 100) / D.monthDays)), half = Math.ceil(tgO / 2); /* each SE's own daily orders target, not a fixed 8 */
    const col = (n) => (n >= tgO ? '#2f9e6a' : n >= half ? '#9db7ec' : '#e07a72');
    const grid = [8, 9, 10, 11, 12, 13].map((h) => `<line x1="${L}" x2="${W - R}" y1="${y(h * 60)}" y2="${y(h * 60)}" class="sep-gl"/><text x="${L - 6}" y="${y(h * 60) + 4}" class="sep-ax" text-anchor="end">${String(h).padStart(2, '0')}:00</text>`).join('');
    const bars = days.map((x, i) => { const cx = L + i * bw + bw / 2, w = bw * 0.6; const lbl = dayLbl(x.d);
      if (x.st === 'off' || x.st === 'leave') return `<g><title>${lbl}: ${x.st === 'off' ? 'weekly off' : 'on leave'}</title><text x="${cx}" y="${T + ih - 2}" class="sep-ax" text-anchor="middle">–</text></g>`;
      if (x.fv == null) return `<g><title>${lbl}: absent / not checked in</title><circle cx="${cx}" cy="${T + ih - 4}" r="3" fill="#c0322a"/></g>`;
      const top = y(x.fv); const hm = String(Math.floor(x.fv / 60)).padStart(2, '0') + ':' + String(x.fv % 60).padStart(2, '0');
      return `<g><title>${lbl}: first visit ${hm} · ${x.n} order${x.n === 1 ? '' : 's'}</title><rect x="${(cx - w / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${(T + ih - top).toFixed(1)}" rx="3" fill="${col(x.n)}"/></g>`; }).join('')
      + days.map((x, i) => (i % 5 === 0 || i === days.length - 1 ? `<text x="${(L + i * bw + bw / 2).toFixed(1)}" y="${H - 6}" class="sep-ax" text-anchor="middle">${dayLbl(x.d)}</text>` : '')).join('');
    const worked = days.filter((x) => x.fv != null); const late = worked.filter((x) => x.fv > 10 * 60 + 30).length; const low = worked.filter((x) => x.n < half).length;
    const lg = `<span class="sep-lg"><span><i class="sq" style="background:#2f9e6a"></i>${tgO}+ orders (target)</span><span><i class="sq" style="background:#9db7ec"></i>${half}–${tgO - 1}</span><span><i class="sq" style="background:#e07a72"></i>under ${half}</span><span><i class="dot"></i>absent</span></span>`;
    return `<section class="card sep-c sep-disc">${head('Field discipline · last 30 days', lg)}<div class="sep-sum"><b class="num">${late}</b><span>days with first visit after 10:30</span><b class="num">${low}</b><span>days with under ${half} orders</span></div>
      <svg class="sep-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="First visit time each day, coloured by orders that day">${grid}${bars}</svg></section>`;
  }

  /* ---------- 4 · Last call & next steps (CM ↔ SE; sample until call logs are connected) ---------- */
  function lastCall(s) {
    const r = D.seeded('sepcall' + s.id); const fst = s.name.split(' ')[0]; const ach = s.target.gmv ? s.p.mtd.gmv / s.target.gmv : 0;
    const os = ordOf(s.id).filter((o) => o.daysAgo < 30); const lines = os.flatMap((o) => o.lines || []);
    const pv = P.sum(lines.filter((l) => (D.skuById[l.sku] || {}).partnr), (l) => l.qty * l.price), tv = P.sum(lines, (l) => l.qty * l.price) || 1;
    const store = P.storeName(s.store).replace(/ \(.*\)/, ''); const tgO = Math.max(4, Math.round((s.target.orders || 100) / D.monthDays)); const lowDays = (() => { let n = 0; for (let d = 1; d < 30; d++) if (os.filter((o) => o.daysAgo === d).length < tgO) n++; return n; })();
    const ago = 1 + Math.floor(r() * 3); const when = new Date(+D.now - ago * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ', 18:' + String(10 + Math.floor(r() * 40)).padStart(2, '0');
    const sum = `${esc(fst)} is at ${P.pct(ach)} of the month target with Partnr at ${P.pct(pv / tv)} of sales. Agreed to push Partnr engine oil at the top shops in ${esc(store)} and to reactivate lapsed customers this week. Reminded about the ${tgO}-orders-a-day target, missed on ${lowDays} of the last 29 days.`;
    const due = (k) => { const d = new Date(+D.now + k * 864e5); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
    const items = [{ id: 'a', who: 'You', t: `Confirm whether the current Partnr offer can run till month end for ${esc(store)}`, k: -1 }, { id: 'b', who: fst, t: `Reactivate ${3 + Math.floor(r() * 5)} lapsed customers`, k: 3 }, { id: 'c', who: fst, t: 'First order from 2 shops that have never ordered', k: 5 }];
    const key = (it) => s.id + ':' + it.id;
    const list = items.map((it) => { const dn = !!S.done[key(it)]; const od = !dn && it.k < 0;
      return `<label class="sep-ai ${dn ? 'dn' : ''}"><input type="checkbox" data-act="sepDone" data-k="${key(it)}" ${dn ? 'checked' : ''}><span class="t"><b>${esc(it.who)}</b> · ${it.t}</span><span class="d num ${od ? 'neg' : ''}">${od ? 'Overdue · ' : ''}${due(it.k)}</span></label>`; }).join('');
    return `<section class="card sep-c sep-call">${head('Last call & next steps', '<span class="muted small">1 call logged</span>')}
      <div class="sep-cm"><span>${when}</span><span>·</span><span>AI summary</span><span class="sep-smp">Sample</span></div>
      <p class="sep-cs">${sum}</p><div class="sep-al">${list}</div></section>`;
  }
  P.A.sepDone = (d) => { S.done[d.k] = !S.done[d.k]; };

  // 17 Nov user: the Today / Yesterday / This week / This month switcher moves up onto the profile tab row, on the right
  const moveSw = (html) => { const a = html.indexOf('<div class="sp-persw">'); if (a < 0) return html; const b = html.indexOf('</div></div>', a); if (b < 0) return html;
    const sw = html.slice(a, b + 12); let h = html.slice(0, a) + html.slice(b + 12);
    const n0 = h.indexOf('<nav class="tabs sp2-tabs"'); const n1 = n0 < 0 ? -1 : h.indexOf('</nav>', n0); if (n1 < 0) return html;
    return h.slice(0, n0) + '<div class="sp2-tabrow">' + h.slice(n0, n1 + 6) + sw + '</div>' + h.slice(n1 + 6); };
  rc.render = function (R) {
    const html = moveSw(orig.apply(this, arguments));
    const s = D.seById[R && R.arg]; const tab = (R && R.q && R.q.tab) || 'overview';
    if (!s || tab !== 'overview' || !s.target) return html;
    let extra = '';
    try { extra = `<div class="sep-wrap">${pace(s)}${mix(s)}<div class="sep-two sep-two-b">${discipline(s)}${lastCall(s)}</div></div>`; } catch (e) { extra = ''; }
    const i = html.lastIndexOf('</div></div>');
    return i > 0 ? html.slice(0, i) + extra + html.slice(i) : html + extra;
  };
})();
