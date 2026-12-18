/* VP Sales · management discipline (VP-04, VP-10), CM stand-in flow (VP-18), follow-up roll-up (VP-25),
   call-assist and pitch infographics (VP-40, VP-26), KAM line on Revenue (VP-39) (3 Dec 2026, user). Loaded after mod-vp11.js.
   VP actions only: request an explanation, assign an action, assign / revert a stand-in, nudge a CM. Everything else is read-only. */
(function () {
  const P = window.P; if (!P || typeof document === 'undefined' || !P.vpNat || !P.vpA) return;
  const esc = P.esc; const D = P.D; const V = (P.S.vp = P.S.vp || {}); const S = (P.S.vp12 = P.S.vp12 || {});
  const sum = (xs, f) => xs.reduce((a, x) => a + f(x), 0); const pct0 = (v) => `${Math.round(v * 100)}%`;
  const hs = (str) => { let h = 7; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h; };
  const rn = (k, a, b) => a + (hs(k) % 1000) / 1000 * (b - a);
  const T = (l, v, sub, m) => `<div class="cc5 c5-kpi vp-mk"${m ? ` title="${P.esc(String(sub).replace(/<[^>]+>/g, ''))}"` : ''}><div class="c5-kh"><span>${l}</span></div><div class="c5-hero"><b class="num">${v}</b></div>${m ? P.kFoot(m) : `<div class="vp-mks">${sub}</div>`}</div>`; /* 8 Dec user: m = change against last period, the line moves to the tooltip */
  const kc = (key, cur, per, o) => { o = o || {}; return P.kCmp(cur, P.kPrev(key, cur, { per, int: o.int, sp: o.sp || 0.1 }), per, { abs: o.int || o.pt, inv: o.inv, pt: o.pt }); };
  const chip = (t, c) => `<span class="tmx-pri ${c}">${t}</span>`;
  const log = (what) => { (V.audit = V.audit || []).unshift({ at: 'Today ' + (P.clock ? P.clock() : ''), what }); P.log && P.log(what); };

  /* ---------- discipline metrics per CM ---------- */
  const disc = (N) => N.cl.map((c) => {
    const nud = c.pushes ? c.pushed / c.pushes : 1; const exc = c.excActioned == null ? 1 : c.excActioned; const rd = c.redsContacted && c.redsContacted[1] ? c.redsContacted[0] / c.redsContacted[1] : 1;
    const unans = (V.reqs || []).filter((q) => q.cl === c.id && q.status !== 'Replied').length; const adopt = Math.min(0.97, Math.max(0.2, 0.45 + (c.pace - 0.9) * 0.8 + rn(c.id + 'ca', -0.1, 0.12)));
    const lapses = []; if (nud < 0.6) lapses.push(['Nudges', `Only ${c.pushed} of ${c.pushes} nudges were acted on (${pct0(nud)}).`, 'nud']); if (exc < 0.6) lapses.push(['Exceptions', `${pct0(exc)} of exceptions were actioned.`, 'exc']);
    if (rd < 0.5) lapses.push(['Red SEs', `${c.redsContacted[0]} of ${c.redsContacted[1]} red-cohort SEs contacted.`, 'red']); if (unans) lapses.push(['Explanations', `${unans} explanation request${unans > 1 ? 's' : ''} unanswered.`, 'req']);
    return { c, nud, exc, rd, unans, adopt, lapses, sev: lapses.length >= 2 ? 'high' : lapses.length ? 'med' : 'ok' };
  });
  P.vpDisc = disc; // 4 Dec: shared with the CM & Team module
  P.A.vpDiscDone = (d) => { (S.done = S.done || {})[d.k] = 1; log(`Reviewed ${d.t}`); };
  const lapseCard = (r, l) => { const k = r.c.id + l[2]; const done = (S.done || {})[k];
    return `<div class="vp-ac ${done ? 'done' : ''}"><div class="vp-acm"><span class="vp-qk"><span class="vp-tag ${r.sev === 'high' ? 'crit' : 'warn'}">${esc(l[0])}</span><span class="vp-mu">${esc(r.c.cm)} · ${esc(r.c.name)}</span></span><b>${esc(l[1])}</b></div>
      <div class="vp-qa">${done ? chip('Reviewed', 'ok') : `<button type="button" class="btn sm" data-act="vpDiscDone" data-k="${k}" data-t="${esc(r.c.cm)}: ${esc(l[0])}">Mark reviewed</button><button type="button" class="btn sm" data-act="vpAct" data-cl="${r.c.id}" data-m="">Assign action</button><button type="button" class="btn sm primary" data-act="vpExplain" data-cl="${r.c.id}" data-t="${esc(l[1])}">Request explanation</button>`}</div></div>`; };
  const adoption = (rows) => `<section class="vp-ps"><div class="vp-psh"><h3>Call-assist adoption</h3><div class="vp-psr"><span class="vp-mu">Share of SE calls run with AI call-assist</span></div></div><div class="vp-bars">${rows.slice().sort((a, b) => b.adopt - a.adopt).map((r) => `<div class="vp-bar"><span>${esc(r.c.name)}</span><i style="--w:${Math.round(r.adopt * 100)}%"></i><b>${pct0(r.adopt)}</b></div>`).join('')}</div></section>`;
  const disciplineTab = () => {
    const N = P.vpNat(); const rows = disc(N); const all = rows.flatMap((r) => r.lapses.map((l) => [r, l])).sort((a, b) => (b[0].sev === 'high') - (a[0].sev === 'high'));
    const tiles = `<div class="vp-k4">${T('CMs with lapses', rows.filter((r) => r.lapses.length).length, `of ${rows.length} CMs`, kc('vd-lap', rows.filter((r) => r.lapses.length).length, 'month', { int: 1, inv: 1, sp: 0.4 }))}${T('High severity', rows.filter((r) => r.sev === 'high').length, 'Two or more lapses', kc('vd-hs', rows.filter((r) => r.sev === 'high').length, 'month', { int: 1, inv: 1, sp: 0.5 }))}${T('Nudges acted on', pct0(sum(rows, (r) => r.c.pushed) / Math.max(1, sum(rows, (r) => r.c.pushes))), 'All India', kc('vd-na', sum(rows, (r) => r.c.pushed) / Math.max(1, sum(rows, (r) => r.c.pushes)), 'month', { pt: 1, sp: 0.08 }))}${T('Explanations waiting', sum(rows, (r) => r.unans), 'Unanswered requests', kc('vd-ex', sum(rows, (r) => r.unans), 'month', { int: 1, inv: 1, sp: 0.4 }))}</div>`;
    const tbl = P.table({ id: 'vp-disc', title: '<h3 class="vp-tth">CM discipline</h3>', rows: rows.map((r) => Object.assign({ id: r.c.id, name: r.c.cm, cluster: r.c.name }, r)), noun: 'CMs', noCols: true, sort: { k: 'lc', d: -1 }, rowGo: (r) => `#/vpdisc/${r.id}`, pageSize: 10,
      cols: [{ k: 'name', l: 'CM', r: (r) => `<b>${esc(r.name)}</b>` }, { k: 'cluster', l: 'Cluster' }, { k: 'nud', l: 'Nudges acted', num: 1, r: (r) => `<span class="${r.nud < 0.6 ? 'neg' : ''}">${pct0(r.nud)}</span>` }, { k: 'exc', l: 'Exceptions actioned', num: 1, r: (r) => `<span class="${r.exc < 0.6 ? 'neg' : ''}">${pct0(r.exc)}</span>` },
        { k: 'rd', l: 'Red SEs contacted', num: 1, r: (r) => pct0(r.rd) }, { k: 'unans', l: 'Explanations waiting', num: 1 }, { k: 'lc', l: 'Severity', v: (r) => r.lapses.length, r: (r) => chip(r.sev === 'high' ? 'High' : r.sev === 'med' ? 'Medium' : 'OK', r.sev === 'high' ? 'crit' : r.sev === 'med' ? 'high' : 'ok') }] });
    return `${tiles}<section class="vp-ps vp-ttl">${tbl}</section><section class="vp-ps"><div class="vp-psh"><h3>Needs your attention</h3></div>${all.length ? `<div class="vp-cl">${all.map(([r, l]) => lapseCard(r, l)).join('')}</div>` : '<p class="vp-mu">No management lapses right now.</p>'}</section>${adoption(rows)}<p class="vp-mu vp-mdn">VP actions: ask a CM to explain, assign a corrective action, or mark an item reviewed. Everything else here is read-only. Call-assist adoption is prototype sample data.</p>`;
  };
  P.route('vpdisc', { title: (R) => { const c = N0().cl.find((z) => z.id === R.arg); return c ? `${esc(c.cm)} · discipline` : 'CM discipline'; }, hdr2: true, noPeriod: true, filters: [], crumbs: (R) => [['Action Centre', '#/vpactions?tab=discipline'], [(N0().cl.find((z) => z.id === R.arg) || {}).cm || 'CM']],
    render: (R) => { const r = disc(P.vpNat()).find((x) => x.c.id === R.arg); if (!r) return '<div class="vp"></div>'; const c = r.c; const si = V.standIn && V.standIn[c.id];
      return `<div class="vp"><section class="vp-ps"><div class="vp-psh"><h3>${esc(c.cm)} · ${esc(c.name)}</h3><div class="vp-psr">${chip(r.sev === 'high' ? 'High' : r.sev === 'med' ? 'Medium' : 'No lapses', r.sev === 'high' ? 'crit' : r.sev === 'med' ? 'high' : 'ok')}${si ? ` ${chip('Stand-in: ' + esc(si), 'info')}` : ''}</div></div>
        <div class="vp-k6">${T('Nudges acted', pct0(r.nud), `${c.pushed} of ${c.pushes}`, kc('vd1-n' + c.id, r.nud, 'month', { pt: 1 }))}${T('Exceptions actioned', pct0(r.exc), 'Of exceptions raised', kc('vd1-e' + c.id, r.exc, 'month', { pt: 1 }))}${T('Red SEs contacted', `${c.redsContacted ? c.redsContacted[0] : 0} of ${c.redsContacted ? c.redsContacted[1] : 0}`, 'Today', kc('vd1-r' + c.id, c.redsContacted ? c.redsContacted[0] : 0, 'today', { int: 1, sp: 0.4 }))}${T('Coaching sessions', c.coaching, 'This month', kc('vd1-c' + c.id, c.coaching, 'month', { int: 1, sp: 0.4 }))}${T('Explanations waiting', r.unans, 'Unanswered', kc('vd1-x' + c.id, r.unans, 'month', { int: 1, inv: 1, sp: 0.5 }))}${T('Call-assist', pct0(r.adopt), 'Calls with AI assist', kc('vd1-a' + c.id, r.adopt, 'month', { pt: 1 }))}</div></section>
        <section class="vp-ps"><div class="vp-psh"><h3>Lapses</h3></div>${r.lapses.length ? `<div class="vp-cl">${r.lapses.map((l) => lapseCard(r, l)).join('')}</div>` : '<p class="vp-mu">No management lapses for this CM.</p>'}</section>
        <p class="vp-mu vp-mdn">VP actions: request an explanation, assign an action, assign a stand-in. The rest is read-only.</p></div>`; } });
  const N0 = () => P.vpNat();

  /* ---------- CM stand-in flow (VP-18) ---------- */
  P.A.vpSiF = (d) => { S.si = S.si || {}; S.si[d.k] = d.v; };
  P.C.vpSiF = (v, el) => { S.si = S.si || {}; S.si[el.dataset.k] = v; return true; };
  const days = (a, b) => Math.max(1, Math.round((new Date(b) - new Date(a)) / 864e5) + 1);
  P.A.vpSiGo = () => { const N = P.vpNat(); const f = S.si || {}; const c = N.cl.find((z) => z.id === f.cl); const st = N.cl.find((z) => z.id === f.st); if (!c || !st || c.id === st.id) { P.toast('Choose the absent CM and a different stand-in', { err: 1 }); return; }
    const from = f.from || new Date().toISOString().slice(0, 10); const to = f.to || from; const reason = f.why || 'Leave'; const n = c.ses;
    (V.standIn = V.standIn || {})[c.id] = `${st.cm} · until ${to}`; (S.log = S.log || []).unshift({ cl: c.id, st: st.id, from, to, reason, n, at: 'Today ' + (P.clock ? P.clock() : '') }); S.si = {}; log(`Stand-in ${st.cm} for ${c.cm}, ${n} SEs, ${from} to ${to}`); P.toast(`${st.cm} stands in for ${c.cm}. ${n} SEs moved`, { icon: 'check' }); };
  P.A.vpSiRevert = (d) => { const N = P.vpNat(); if (V.standIn) delete V.standIn[d.cl]; (S.log = S.log || []).unshift({ cl: d.cl, rev: 1, at: 'Today ' + (P.clock ? P.clock() : '') }); log(`Stand-in reverted for ${d.cl}`); P.toast('Stand-in reverted. SEs are back with their CM', { icon: 'check' }); };
  const standinTab = () => {
    const N = P.vpNat(); const f = S.si || {}; const c = N.cl.find((z) => z.id === f.cl); const st = N.cl.find((z) => z.id === f.st); const today = new Date().toISOString().slice(0, 10);
    const sel = (k, list, cur, ph) => `<select class="inp" data-ch="vpSiF" data-k="${k}"><option value="">${ph}</option>${list.map(([v, l]) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    const carry = c && st ? st.ses + c.ses : 0;
    const prev = c && st ? `<div class="vp-note"><span>${esc(st.cm)} will carry <b>${carry} SEs</b> (${st.ses} own + ${c.ses} from ${esc(c.cm)}) for ${days(f.from || today, f.to || f.from || today)} day(s).${carry > 50 ? ` <b class="neg">Above the 50 SE limit for one CM.</b> This is temporary.` : ''} Targets, approvals and alerts for ${esc(c.name)} go to ${esc(st.cm)}; every SE keeps their customers.</span></div>` : '<p class="vp-mu">Choose the absent CM and the stand-in to see who moves.</p>';
    const form = `<section class="vp-ps"><div class="vp-psh"><h3>Assign a stand-in</h3><div class="vp-psr"><span class="vp-mu">One level up picks a person; one click moves all SEs</span></div></div>
      <div class="vp-sif"><label>Absent CM${sel('cl', N.cl.map((x) => [x.id, `${x.cm} · ${x.name}`]), f.cl, 'Choose a CM')}</label><label>Stand-in${sel('st', N.cl.filter((x) => !c || x.id !== c.id).map((x) => [x.id, `${x.cm} · ${x.name}`]), f.st, 'Choose a CM')}</label>
        <label>From<input type="date" class="inp" data-ch="vpSiF" data-k="from" value="${f.from || today}"></label><label>To<input type="date" class="inp" data-ch="vpSiF" data-k="to" value="${f.to || f.from || today}"></label>
        <label>Reason${sel('why', [['Leave', 'Leave'], ['Sick', 'Sick'], ['Travel', 'Travel'], ['Other', 'Other']], f.why, 'Leave')}</label></div>${prev}
      <div class="vp-sia"><button type="button" class="btn primary" data-act="vpSiGo" ${c && st ? '' : 'disabled'}>Move ${c ? c.ses : ''} SEs to ${st ? esc(st.cm) : 'the stand-in'}</button></div></section>`;
    const act = Object.keys(V.standIn || {}).map((id) => { const x = N.cl.find((z) => z.id === id); return x ? `<tr><td><b>${esc(x.cm)}</b><small>${esc(x.name)}</small></td><td>${esc(V.standIn[id])}</td><td class="num">${x.ses}</td><td><button type="button" class="btn sm" data-act="vpSiRevert" data-cl="${id}">Revert</button></td></tr>` : ''; }).join('');
    const active = `<section class="vp-ps"><div class="vp-psh"><h3>Active stand-ins</h3></div>${act ? `<div class="vp-tw"><table class="c5-t vp-t"><thead><tr><th>Absent CM</th><th>Stand-in and until</th><th class="num">SEs moved</th><th></th></tr></thead><tbody>${act}</tbody></table></div>` : '<p class="vp-mu">No stand-ins right now.</p>'}</section>`;
    const lg = (S.log || []).map((l) => { const x = N.cl.find((z) => z.id === l.cl) || {}; const y = N.cl.find((z) => z.id === l.st) || {}; return `<tr><td>${esc(l.at)}</td><td>${l.rev ? 'Reverted' : 'Assigned'}</td><td>${esc(x.cm || l.cl)}${l.rev ? '' : ` → ${esc(y.cm || '')}`}</td><td>${l.rev ? '' : `${l.n} SEs · ${esc(l.from)} to ${esc(l.to)} · ${esc(l.reason)}`}</td></tr>`; }).join('');
    return `${form}${active}<section class="vp-ps"><div class="vp-psh"><h3>Log</h3></div>${lg ? `<div class="vp-tw"><table class="c5-t vp-t"><thead><tr><th>When</th><th>Action</th><th>CM</th><th>Detail</th></tr></thead><tbody>${lg}</tbody></table></div>` : '<p class="vp-mu">Nothing logged yet.</p>'}</section>`;
  };
  const pt0 = P.vpPT; P.vpPT = function (route, tab) { if (route === 'vpactions' && (tab === 'standin' || tab === 'discipline')) return null; return pt0 ? pt0.apply(this, arguments) : null; };
  P.vpAcTab = (tab) => (tab === 'discipline' ? disciplineTab() : tab === 'standin' ? standinTab() : null);

  /* ---------- SE–mechanic follow-ups roll-up (VP-25) ---------- */
  P.vpFU = (c) => { const open = Math.round(c.ses * rn(c.id + 'fo', 4, 7)); const od = Math.round(open * rn(c.id + 'fv', 0.22, 0.46)); return { open, od }; };
  P.vpFollow = () => { const N = P.vpNat(); const rows = N.cl.map((c) => Object.assign({ id: c.id, name: c.name, cm: c.cm }, P.vpFU(c)));
    const tbl = P.table({ id: 'vp-fu', title: '<h3 class="vp-tth">Follow-ups by CM</h3>', rows, noun: 'CMs', noCols: true, pageSize: 10, sort: { k: 'od', d: -1 },
      cols: [{ k: 'name', l: 'Cluster', r: (r) => `<b>${esc(r.name)}</b>` }, { k: 'cm', l: 'CM' }, { k: 'open', l: 'Open', num: 1 }, { k: 'od', l: 'Overdue', num: 1, r: (r) => `<span class="${r.od / r.open > 0.38 ? 'neg' : ''}">${r.od}</span>` }, { k: 'sh', l: 'Overdue share', num: 1, v: (r) => r.od / r.open, r: (r) => pct0(r.od / r.open) },
        { k: 'a', l: '', r: (r) => `<button type="button" class="btn sm" data-act="vpText" data-cl="${r.id}">Nudge ${esc(r.cm.split(' ')[0])}</button>` }] });
    return `<section class="vp-ps vp-ttl">${tbl}<p class="vp-mu vp-mdn">SE next steps on customers, rolled up by CM. Read-only for the VP; the nudge goes to the CM. Counts are prototype sample data.</p></section>`; };

  /* ---------- pitch effectiveness infographic (VP-26) and KAM line on Revenue (VP-39) ---------- */
  const b0 = P.vpA.brands;
  if (b0) P.vpA.brands = function (N) { const out = b0.apply(this, arguments); if (typeof out !== 'string') return out;
    const F = N.cl.map((c) => { const rec = Math.round(c.ses * 22 * (N.V.el / 10)); const pit = Math.round(rec * Math.min(0.8, Math.max(0.3, 0.45 + (c.pace - 0.9) * 0.9))); const ord = Math.round(pit * Math.min(0.5, Math.max(0.15, 0.28 + (c.pace - 0.9) * 0.6))); return { c, rec, pit, ord }; });
    const mx = Math.max(1, ...F.map((x) => x.rec));
    const ig = `<section class="vp-ps"><div class="vp-psh"><h3>Pitch effectiveness by cluster</h3><div class="vp-psr"><span class="vp-mu">Recommended → pitched → ordered</span></div></div><div class="vp-fun">${F.map((x) => `<div class="vp-fr"><span>${esc(x.c.name)}</span><div class="vp-ft"><i class="a" style="--w:${Math.round(x.rec / mx * 100)}%"></i><i class="b" style="--w:${Math.round(x.pit / mx * 100)}%"></i><i class="c" style="--w:${Math.round(x.ord / mx * 100)}%"></i></div><b>${pct0(x.ord / Math.max(1, x.rec))}</b></div>`).join('')}</div><p class="vp-mu vp-mdn">Bars: recommended, pitched on a visit, ordered within 7 days. The figure is ordered as a share of recommended. Prototype sample data.</p></section>`;
    return out + ig; };
  const r0 = P.vpA.overview;
  if (r0) P.vpA.overview = function () { const out = r0.apply(this, arguments); if (typeof out !== 'string') return out; const kam = (D.orders || []).filter((o) => o.kam);
    return out + `<p class="vp-mu vp-mdn">KAM line: orders above ₹50k are key-account orders and are kept out of retail GMV and out of SE and CM figures. North Cluster 1 has ${P.num(kam.length)} such orders worth ${P.inr(sum(kam, (o) => o.amount))} (live). Key-account names need a roster from the client.</p>`; };
})();
