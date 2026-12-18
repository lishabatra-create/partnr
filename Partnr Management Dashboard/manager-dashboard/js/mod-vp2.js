/* VP Sales dashboard · Phase 2 (23 Nov 2026): Team & Performance, Action Centre, Sales Analytics.
   Feature list (16 Nov): VP-03 hierarchy drill, VP-04 CM discipline, VP-05 CM card, VP-06 SE read-only drill, VP-17 escalations,
   VP-18 stand-in, VP-20 retail GMV, VP-21 brand/category, VP-22 lifecycle book, VP-27 territory table, VP-28 projection,
   VP-29 order health, VP-38 disputes, VP-41 execs needing attention, VP-42 SE health distribution, VP-43 parameter heatmap.
   3-role rule: the VP never nudges SEs directly; actions go through the CM (or a broadcast, Phase 3).
   Data: NC1 SEs are the real CM data; the other 339 − 48 SEs are generated so each cluster's SEs add up to its totals. */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc; if (!P || !P.vpH) return;
  const H = P.vpH, ic = H.ic, S = H.S, Q = H.Q, sum = H.sum, clamp = H.clamp;
  const hsh = (s) => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
  const rnd = (seed, a, b) => a + (hsh(seed) % 10000) / 10000 * (b - a);
  const pick = (seed, xs) => xs[hsh(seed) % xs.length];

  /* ================= territory + SE data ================= */
  const CITIES = { NC2: ['Chandigarh', 'Ludhiana', 'Jaipur', 'Dehradun', 'Lucknow', 'Kanpur'], WST: ['Mumbai', 'Thane', 'Navi Mumbai', 'Pune', 'Nashik', 'Nagpur', 'Aurangabad', 'Kolhapur', 'Solapur'], STH1: ['Bangalore', 'Mysore', 'Mangalore', 'Hubli', 'Kochi', 'Thiruvananthapuram', 'Kozhikode', 'Thrissur'], STH2: ['Chennai', 'Coimbatore', 'Madurai', 'Trichy', 'Salem', 'Vellore'], EST: ['Hyderabad', 'Secunderabad', 'Warangal', 'Vijayawada', 'Visakhapatnam', 'Guntur', 'Nellore'], CEN: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Gandhinagar'] };
  const AREAS = ['Central', 'Ring Road', 'Industrial Area', 'Old City', 'Bypass', 'North', 'East', 'West', 'South', 'Station Road', 'MIDC', 'Highway'];
  const FN = { NC2: ['Harpreet', 'Gurpreet', 'Ankit', 'Rohit', 'Neha', 'Saurabh', 'Manpreet', 'Deepak', 'Pooja', 'Vivek', 'Aman', 'Kirti'], WST: ['Sachin', 'Prasad', 'Omkar', 'Swapnil', 'Rutuja', 'Nikhil', 'Mayur', 'Sneha', 'Tushar', 'Amol', 'Pratik', 'Kavita'], STH1: ['Kiran', 'Naveen', 'Suresh', 'Anoop', 'Deepa', 'Vinay', 'Rahul', 'Shreya', 'Manju', 'Arun', 'Bindu', 'Girish'], STH2: ['Karthik', 'Senthil', 'Priya', 'Vignesh', 'Divya', 'Mani', 'Gokul', 'Lakshmi', 'Arvind', 'Saravanan', 'Keerthi', 'Bala'], EST: ['Srinivas', 'Ravi', 'Lavanya', 'Mahesh', 'Sai', 'Praveen', 'Swathi', 'Naresh', 'Harika', 'Kiran', 'Anil', 'Sandeep'], CEN: ['Jignesh', 'Hardik', 'Dhruv', 'Krupa', 'Bhavin', 'Nirav', 'Hetal', 'Parth', 'Riya', 'Chirag', 'Mitesh', 'Foram'] };
  const LN = { NC2: ['Singh', 'Sharma', 'Gill', 'Verma', 'Bansal', 'Arora', 'Mehra', 'Saini'], WST: ['Patil', 'Jadhav', 'Pawar', 'Shinde', 'Deshmukh', 'More', 'Kale', 'Gaikwad'], STH1: ['Gowda', 'Nair', 'Menon', 'Shetty', 'Rao', 'Pillai', 'Hegde', 'Kumar'], STH2: ['Kumar', 'Raman', 'Murugan', 'Subramani', 'Krishnan', 'Selvam', 'Natarajan', 'Iyer'], EST: ['Reddy', 'Rao', 'Naidu', 'Goud', 'Varma', 'Chowdary', 'Yadav', 'Prasad'], CEN: ['Patel', 'Shah', 'Desai', 'Mehta', 'Joshi', 'Parmar', 'Trivedi', 'Chauhan'] };
  // 13 health parameters (locked set, 16 Nov)
  const PARAMS = ['Visits', 'Orders', 'Calls', 'Beat plan adherence', 'Partner pay rules', 'AI suggestion adoption', 'Coaching follow-through', 'Attendance / punctuality', 'Visit note quality', 'Lead response time', 'Conversion rate', 'Customer feedback', 'Training completion'];
  const WEAK = { NC1: [0, 10], NC2: [8], WST: [5], STH1: [10, 1], STH2: [12], EST: [7, 3, 0], CEN: [] }; // parameters pulling each cluster down
  const bandOf = (score) => (score == null ? 'new' : score >= 72 ? 'healthy' : score >= 52 ? 'watch' : 'risk'); // 9 Dec UX review: the SE health bands every legend states (72 and up, 52 to 71, under 52)
  const BL = { healthy: 'Healthy', watch: 'Watch', risk: 'At risk', new: 'New joiner' };
  const BT = { healthy: 'ok', watch: 'high', risk: 'crit', new: 'med' };

  let cache = null, cacheKey = '';
  P.vpNat = () => {
    const V = P.vpData(); const key = V.rows.map((r) => Math.round(r.gmv)).join(',') + (V.fci || []).join('') + (V.fst || []).join('') + '|' + Math.round(V.T.pg || 0); // period in the key so the day switcher refreshes
    if (cache && cacheKey === key) return cache;
    const el = V.el; const ses = [];
    V.rows.forEach((c) => {
      if (c.real) {
        D.ses.filter((s) => (!(V.fci || []).length || V.fci.includes(s.city)) && (!(V.fst || []).length || V.fst.includes(s.store))).forEach((s) => { const m = s.p.mtd; let h13 = null; if (s.band !== 'new' && P.seHealth13) { try { h13 = P.seHealth13(s); } catch (e) { h13 = null; } } /* 7 Dec audit: the CM page's 13-parameter score */ const sc = s.band === 'new' ? null : h13 ? h13.score : s.band === 'green' ? Math.round(rnd(s.id + 'h', 72, 90)) : s.band === 'yellow' ? Math.round(rnd(s.id + 'h', 52, 72)) : Math.round(rnd(s.id + 'h', 30, 52));
          ses.push({ id: s.id, name: s.name, photo: s.photo, real: true, cl: 'NC1', city: (D.cities.find((x) => x.id === s.city) || {}).name || s.city, store: P.storeName ? P.storeName(s.store) : s.store, gmv: m.gmv, tgt: m.tgt, month: s.target.gmv, pace: m.tgt ? m.gmv / m.tgt : 0, orders: m.orders, vP: m.visitsP, vC: m.visitsC, calls: m.calls,
            duty: s.att.status === 'in' ? (s.act && s.act.status === 'break' ? 'break' : 'on') : s.att.status === 'late' ? 'on' : s.att.status === 'leave' || s.att.status === 'off' ? 'leave' : 'notin', late: s.att.status === 'late', score: sc, prev: s.p.pmtd.gmv, h13: h13 ? h13.PAR.map((x) => Math.round(x.v * 100)) : null }); });
        return;
      }
      const cities = CITIES[c.id] || ['City']; const stores = [];
      const used = {}; for (let i = 0; i < c.stores; i++) { const city = cities[i % cities.length]; let k = (i + hsh(c.id)) % AREAS.length, name = `${city} ${AREAS[k]}`, g = 0; while (used[name] && g < AREAS.length) { k = (k + 1) % AREAS.length; name = `${city} ${AREAS[k]}`; g++; } if (used[name]) name += ` ${i + 1}`; used[name] = 1; stores.push({ city, name }); } // unique store names so store counts match
      const bands = []; ['green', 'yellow', 'red', 'new'].forEach((b) => { for (let i = 0; i < c.health[b]; i++) bands.push(b); });
      bands.sort((a, b) => hsh(c.id + a + bands.indexOf(a)) - hsh(c.id + b + bands.lastIndexOf(b)));
      const raw = bands.map((b, i) => { const id = `${c.id}-SE${String(i + 1).padStart(3, '0')}`; const pace = b === 'green' ? rnd(id + 'p', 1.0, 1.25) : b === 'yellow' ? rnd(id + 'p', 0.8, 0.99) : b === 'red' ? rnd(id + 'p', 0.45, 0.79) : rnd(id + 'p', 0.5, 1.0); const w = rnd(id + 'w', 0.7, 1.3); return { id, b, pace, w }; });
      const tw = sum(raw, (x) => x.w), gw = sum(raw, (x) => x.w * x.pace);
      raw.forEach((x, i) => { const st = stores[i % stores.length]; const bf = P.tgtBuf ? P.tgtBuf() : 1; const tgt = c.exp * bf * x.w / tw; /* SE targets carry the buffer over the cluster target, like NC1's real SEs */ const gmv = c.gmv * x.w * x.pace / gw; const sc = x.b === 'new' ? null : x.b === 'green' ? Math.round(rnd(x.id + 'h', 72, 90)) : x.b === 'yellow' ? Math.round(rnd(x.id + 'h', 52, 72)) : Math.round(rnd(x.id + 'h', 30, 52));
        const vP = Math.round(15 * el * rnd(x.id + 'v', 0.9, 1.1)); const dv = hsh(x.id + 'd') % 20;
        ses.push({ id: x.id, name: `${pick(x.id + 'f', FN[c.id])} ${pick(x.id + 'l', LN[c.id])}`, real: false, cl: c.id, city: st.city, store: st.name, gmv, tgt, month: c.month * bf * x.w / tw, pace: gmv / Math.max(1, tgt), orders: Math.round(gmv / 2350), vP, vC: Math.round(vP * clamp(c.visitComp + rnd(x.id + 'c', -0.1, 0.08), 0.4, 1)), calls: Math.round(el * rnd(x.id + 'k', 6, 14)),
          duty: x.b === 'new' && dv < 2 ? 'notin' : dv < 1 ? 'leave' : dv < 2 + (c.id === 'EST' ? 3 : 0) ? 'notin' : dv < 4 ? 'break' : 'on', late: hsh(x.id + 'lt') % 100 < (c.id === 'EST' ? 22 : c.id === 'STH1' ? 18 : 9), score: sc, prev: gmv / (1 + c.growth + rnd(x.id + 'g', -0.08, 0.08)) }); });
    });
    // unique names within each generated cluster
    const seen = {}; ses.forEach((s) => { if (s.real) return; let n = s.name, i = 0; const [f] = n.split(' '); while (seen[s.cl + n] && i < 40) { i++; n = `${f} ${LN[s.cl][(hsh(s.id) + i) % LN[s.cl].length]}`; if (i > 8) n = `${FN[s.cl][(hsh(s.id + 'x') + i) % FN[s.cl].length]} ${LN[s.cl][(hsh(s.id) + i) % LN[s.cl].length]}`; } seen[s.cl + n] = 1; s.name = n; });
    // shared per-SE signals (flags as in the CM Act-now cards)
    ses.forEach((s) => {
      s.band = bandOf(s.score); s.cm = (H.CL.find((x) => x[0] === s.cl) || [])[1];
      s.idle = s.duty === 'on' && hsh(s.id + 'i') % 100 < (s.cl === 'EST' ? 16 : 7);
      s.lapsing = s.band === 'risk' ? 1 + (hsh(s.id + 'lp') % 4) : hsh(s.id + 'lp') % 100 < 20 ? 1 : 0;
      s.returnsPct = rnd(s.id + 'r', 0.01, s.cl === 'STH1' ? 0.09 : 0.06); s.dormantPct = rnd(s.id + 'dm', 0.12, s.band === 'risk' ? 0.48 : 0.34);
      s.driveby = rnd(s.id + 'db', 0.04, s.cl === 'NC2' ? 0.3 : 0.22); s.fairRisk = s.band === 'risk' || (s.band === 'watch' && hsh(s.id + 'fr') % 3 === 0);
      s.conv = s.vC ? s.orders / s.vC : 0;
      s.flags = []; if (s.duty === 'notin') s.flags.push('Not on field'); if (s.late) s.flags.push('Late start'); if (s.idle) s.flags.push('Idle 2 h+'); if (s.lapsing >= 2) s.flags.push(`${s.lapsing} key customers lapsing`); if (s.pace < 0.6) s.flags.push(`${Math.round(s.pace * 100)}% of target pace`); if (s.returnsPct > 0.07) s.flags.push(`Returns ${Math.round(s.returnsPct * 100)}%`); if (s.dormantPct > 0.4) s.flags.push(`Dormant book ${Math.round(s.dormantPct * 100)}%`);
      s.sev = s.flags.length + (s.duty === 'notin' ? 1 : 0) + (s.pace < 0.6 ? 1 : 0); s.cmActed = s.flags.length && (P.vpfCmQueued ? !P.vpfCmQueued(s.id) : hsh(s.id + 'ca') % 100 < (s.cl === 'EST' ? 30 : s.cl === 'CEN' ? 80 : 58)); /* 8 Dec field session: acted = not waiting in the CM's Needs your nudge queue (sample SEs through their twin), the same rule as Field */
      s.params = s.h13 && s.score != null ? s.h13 : PARAMS.map((p, i) => (s.score == null ? null : Math.round(clamp(s.score + rnd(s.id + 'pm' + i, -12, 12) - ((WEAK[s.cl] || []).includes(i) ? 14 : 0), 10, 99))));
    });
    // cluster roll-ups that need SE detail
    const cl = V.rows.map((c) => { const xs = ses.filter((s) => s.cl === c.id); const measured = xs.filter((s) => s.score != null);
      const pv = PARAMS.map((p, i) => Math.round(sum(measured, (s) => s.params[i]) / Math.max(1, measured.length)));
      const ds = { on: xs.filter((s) => s.duty === 'on').length, brk: xs.filter((s) => s.duty === 'break').length, notin: xs.filter((s) => s.duty === 'notin').length, leave: xs.filter((s) => s.duty === 'leave').length };
      const seed = c.id + 'disc';
      return Object.assign({}, c, { list: xs, duty: ds, idle: xs.filter((s) => s.idle).length, fair: xs.filter((s) => s.fairRisk).length, driveby: sum(xs, (s) => s.driveby) / Math.max(1, xs.length), flagged: xs.filter((s) => s.flags.length).length, acted: xs.filter((s) => s.flags.length && s.cmActed).length,
        score: Math.round(sum(measured, (s) => s.score) / Math.max(1, measured.length)), scoreWoW: Math.round(rnd(c.id + 'wow', -4, 4) + (c.pace - 0.95) * 10), pv, weakest: pv.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0])[0],
        pushes: Math.round(xs.length * rnd(c.id + 'push', 0.4, 1.3) * (c.id === 'EST' ? 0.4 : 1)), pushed: Math.round(xs.length * rnd(c.id + 'pd', 0.3, 0.7) * (c.id === 'EST' ? 0.5 : 1)),
        standup: c.id === 'EST' ? null : c.id === 'STH1' ? '10:42' : ['09:20', '09:35', '09:10', '09:45', '09:05', '09:30'][hsh(seed) % 6], redsContacted: [Math.round(c.health.red * (c.id === 'EST' ? 0.35 : c.id === 'STH1' ? 0.55 : 0.85)), c.health.red],
        excActioned: clamp(c.id === 'EST' ? 0.48 : c.id === 'STH1' ? 0.66 : rnd(seed + 'x', 0.78, 0.96), 0, 1), beatCov: clamp(c.visitComp + rnd(seed + 'b', -0.03, 0.05), 0.5, 0.99),
        prevAtt: clamp(c.pace * rnd(c.id + 'pa', 0.9, 1.05), 0.6, 1.2), ordersToday: Math.round(sum(xs, (s) => s.orders) / Math.max(1, V.el) * rnd(c.id + 'ot', 0.8, 1.15)),
        coaching: Math.round(xs.length * rnd(c.id + 'co', 0.15, 0.45) * (c.id === 'EST' ? 0.4 : 1)), standIn: (S.standIn || {})[c.id] || null }); });
    cache = { V, ses, cl, PARAMS }; cacheKey = key; return cache;
  };
  const clById = (id) => P.vpNat().cl.find((c) => c.id === id);
  const seAv = (s) => P.av(s.name, s.photo || null, 'sm');
  const pct0 = (v) => `${Math.round(v * 100)}%`;
  const chip = (t, tone) => `<span class="tmx-pri ${tone}">${t}</span>`;
  const sec = (t, sub, body, right) => `<section class="vp-sec"><div class="vp-sh"><h3>${t}</h3>${sub ? `<span class="vp-mu">${sub}</span>` : ''}${right ? `<span class="vp-shr">${right}</span>` : ''}</div>${body}</section>`;
  const card = (body, cls) => `<div class="vp-card ${cls || ''}">${body}</div>`;
  const audit = (what) => { (S.audit = S.audit || []).unshift({ at: 'Today ' + (P.clock ? P.clock() : ''), what }); P.log && P.log(what); };

  /* ================= Team & Performance ================= */
  // 24 Nov: three tabs. Field productivity is inside the CM scores and profile; execs needing attention sit under SE health
  const TTABS = [['board', 'CM performance'], ['health', 'SE health'], ['capacity', 'Capacity & coverage']];
  function team(R) {
    const q = { attn: 'health', field: 'board' }[R.q.tab] || R.q.tab; const tab = TTABS.some((t) => t[0] === q) ? q : 'board'; const N = P.vpNat();
    const tabs = P.tabs(TTABS.map(([id, l]) => ({ id, l, c: id === 'health' ? N.ses.filter((s) => s.flags.length && !s.cmActed).length : '' })), tab, (id) => '#/vpteam' + (id === 'board' ? '' : '?tab=' + id));
    const pt = P.vpPT && P.vpPT('vpteam', tab); if (pt) return `<div class="vp">${tabs}${pt}</div>`; // planned screen (mod-vp4)
    const body = { board: (n, r) => (P.vpTBoard ? P.vpTBoard(n, r) : tBoard(n)), health: (n, r) => (P.vpTHealth ? P.vpTHealth(n, r) : tHealth(n)), attn: tAttn, field: tField, capacity: (n) => (P.vpTCap ? P.vpTCap(n) : tCap(n)) }[tab](N, R);
    return `<div class="vp">${tabs}${body}</div>`;
  }
  // VP-27 territory table + VP-05 CM card
  function tBoard(N) {
    const T = N.V.T;
    const rows = N.cl.map((c) => Object.assign({}, c, { idx: c.id }));
    const cols = [
      { k: 'cm', l: 'CM & cluster', v: (c) => c.cm, r: (c) => `<span class="vp-who">${H.cmAv(c.cm)}<span><b>${esc(c.cm)}</b><small>${esc(c.name)}${c.standIn ? ` · <span class="vp-si">Stand-in: ${esc(c.standIn)}</span>` : ''}</small></span></span>` },
      { k: 'ses', l: 'SEs', num: 1, r: (c) => P.num(c.ses) },
      { k: 'gmv', l: 'MTD GMV', num: 1, v: (c) => c.gmv, r: (c) => `<b>${P.inr(c.gmv)}</b><small class="${c.growth >= 0 ? 'pos' : 'neg'}">${c.growth >= 0 ? '+' : '−'}${P.pct(Math.abs(c.growth))} vs Oct</small>` },
      { k: 'pace', l: 'On track?', v: (c) => c.pace, r: (c) => H.ot(c) },
      { k: 'prevAtt', l: 'Oct attainment', num: 1, v: (c) => c.prevAtt, r: (c) => `<span class="${c.prevAtt < 0.9 ? 'neg' : ''}">${pct0(c.prevAtt)}</span>` },
      { k: 'duty', l: 'On duty now', v: (c) => c.duty.on / c.ses, r: (c) => `<span class="vp-dt"><b>${c.duty.on}</b> on duty · ${c.duty.brk} break<small>${c.duty.notin ? `<span class="neg">${c.duty.notin} not punched in</span>` : 'All punched in'}${c.duty.leave ? ` · ${c.duty.leave} leave` : ''}</small></span>` },
      { k: 'idle', l: 'Idle', num: 1, r: (c) => (c.idle ? `<b class="neg">${c.idle}</b>` : '<span class="vp-mu">0</span>') },
      { k: 'fair', l: 'Fair-day risk', num: 1, tip: 'SEs at risk of missing the fair-workday gate (8 orders on 80% of field days)', r: (c) => `${c.fair}<small>of ${c.ses}</small>` },
      { k: 'driveby', l: 'Drive-by', num: 1, v: (c) => c.driveby, r: (c) => `<span class="${c.driveby > 0.18 ? 'neg' : ''}">${pct0(c.driveby)}</span>` },
      { k: 'flagged', l: 'Flagged now', num: 1, tip: 'SEs with an Act-now flag · how many the CM has already acted on', r: (c) => `<b class="${c.flagged - c.acted > 5 ? 'neg' : ''}">${c.flagged}</b><small>${c.acted} acted on</small>` },
      { k: 'pushes', l: 'Pushes today', num: 1, tip: 'WhatsApp pushes the CM sent today · SEs reached', r: (c) => `${c.pushes}<small>${c.pushed} SEs</small>` },
      { k: 'go', l: '', nosort: 1, r: () => `<span class="vp-chev">${ic('right', 15)}</span>` },
    ];
    const tbl = P.table({ id: 'vp-board', rows, cols, noun: 'CMs', rowGo: (c) => '#/vpcm/' + c.id, sort: { k: 'pace', d: 1 }, export: true, exportIcon: true, noCols: false, maxH: 9999 });
    const best = N.cl.slice().sort((a, b) => b.pace - a.pace)[0], low = N.cl.slice().sort((a, b) => a.excActioned - b.excActioned)[0];
    const strip = `<div class="vp-k4">${[
      ['All-India MTD GMV', P.inr(T.gmv), `${P.pct(T.pace)} of pace · projected ${P.pct(T.projPct)}`],
      ['SEs on duty now', `${sum(N.cl, (c) => c.duty.on)}<small> / ${T.ses}</small>`, `${sum(N.cl, (c) => c.duty.notin)} not punched in · ${sum(N.cl, (c) => c.idle)} idle`],
      ['Orders today', P.num(sum(N.cl, (c) => c.ordersToday)), `${P.num(sum(N.cl, (c) => c.flagged))} SEs flagged · ${P.num(sum(N.cl, (c) => c.acted))} acted on`],
      ['Best and weakest CM', esc(best.cm.split(' ')[0]), `Lowest follow-through on exceptions: ${esc(low.cm)} (${pct0(low.excActioned)})`],
    ].map(([l, v, s]) => `<div class="cc5 c5-kpi vp-mk"><div class="c5-kh"><span>${l}</span></div><div class="c5-hero"><b class="num">${v}</b></div><div class="vp-mks">${s}</div></div>`).join('')}</div>`;
    return strip + sec('CM leaderboard', 'All 7 territories · month to date · click a CM for the full view', tbl);
  }
  // VP-42 distribution + VP-43 heatmap
  function tHealth(N) {
    const dist = N.cl.map((c) => { const x = c.list; const h = { healthy: x.filter((s) => s.band === 'healthy').length, watch: x.filter((s) => s.band === 'watch').length, risk: x.filter((s) => s.band === 'risk').length, new: x.filter((s) => s.band === 'new').length };
      const t = Math.max(1, h.healthy + h.watch + h.risk);
      return `<tr class="vp-row" data-act="go" data-href="#/vpcm/${c.id}?tab=ses"><td><span class="vp-who">${H.cmAv(c.cm)}<span><b>${esc(c.cm)}</b><small>${esc(c.name)}</small></span></span></td>
        <td><span class="vp-hb vp-hb2"><i class="g" style="flex:${h.healthy / t}"></i><i class="y" style="flex:${h.watch / t}"></i><i class="r" style="flex:${h.risk / t}"></i></span></td>
        <td class="num">${h.healthy}</td><td class="num">${h.watch}</td><td class="num"><b class="${h.risk / t > 0.25 ? 'neg' : ''}">${h.risk}</b></td><td class="num vp-mu">${h.new}</td>
        <td class="num"><b>${c.score}</b><small class="${c.scoreWoW >= 0 ? 'pos' : 'neg'}">${c.scoreWoW >= 0 ? '▲' : '▼'} ${Math.abs(c.scoreWoW)} vs last week</small></td><td>${esc(PARAMS[c.weakest[1]])}<small>${c.weakest[0]} avg</small></td></tr>`; }).join('');
    const distT = `<div class="vp-tw"><table class="c5-t vp-t"><thead><tr><th>CM & cluster</th><th>Distribution</th><th class="num">Healthy</th><th class="num">Watch</th><th class="num">At risk</th><th class="num">New joiners</th><th class="num">Avg health score</th><th>Weakest parameter</th></tr></thead><tbody>${dist}</tbody></table></div>`;
    const tone = (v) => (v >= 70 ? 'g' : v >= 55 ? 'y' : 'r');
    const heat = `<div class="vp-tw"><table class="c5-t vp-t vp-heat"><thead><tr><th>CM</th>${PARAMS.map((p) => `<th title="${esc(p)}"><span>${esc(p)}</span></th>`).join('')}</tr></thead><tbody>${N.cl.map((c) => `<tr><td><b>${esc(c.cm.split(' ')[0])}</b><small>${esc(c.name)}</small></td>${c.pv.map((v, i) => `<td><button type="button" class="vp-hc ${tone(v)}" data-act="vpHeat" data-cl="${c.id}" data-i="${i}" title="${esc(c.cm)} · ${esc(PARAMS[i])}: ${v}. Click for this CM's SEs ranked on it">${v}</button></td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <div class="vp-legend"><span><i class="g"></i>70 and above</span><span><i class="y"></i>55–69</span><span><i class="r"></i>Below 55</span><span class="vp-mu">Weights are read-only here. The VP can't nudge SEs directly; act through the CM.</span></div>`;
    return sec('SE health by CM', 'Healthy 70+, watch 50–69, at risk below 50 · new joiners excluded · click a row for that CM’s SEs', distT)
      + sec('Health parameters', 'Average score on each of the 13 locked parameters · click a cell to rank that CM’s SEs on it', heat);
  }
  P.A.vpHeat = (d) => { P.S.drawer = { n: 'vpHeatD', cl: d.cl, i: +d.i }; };
  P.drawers.vpHeatD = (d) => { const c = clById(d.cl); const i = d.i; const xs = c.list.filter((s) => s.params[i] != null).sort((a, b) => a.params[i] - b.params[i]);
    return { title: `${esc(PARAMS[i])} · ${esc(c.cm)}`, sub: `${esc(c.name)} · cluster average ${c.pv[i]} · lowest first`,
      body: `<div class="vp-dw"><div class="vp-dk">${[['Cluster average', c.pv[i]], ['India average', Math.round(sum(P.vpNat().cl, (z) => z.pv[i]) / P.vpNat().cl.length)], ['SEs below 55', `${xs.filter((s) => s.params[i] < 55).length} of ${xs.length}`]].map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div><div class="vp-dn">${ic('sparkle', 13)}<span>${c.pv[i] < 60 ? `Health in ${esc(c.name)} is pulled down by ${esc(PARAMS[i].toLowerCase())}: ${xs.filter((s) => s.params[i] < 55).length} SEs score below 55.` : `${esc(PARAMS[i])} is not a weak spot for ${esc(c.name)}.`}</span></div>
        <div class="vp-sl">${xs.slice(0, 20).map((s) => `<button type="button" class="vp-sr" data-act="vpSe" data-id="${s.id}">${seAv(s)}<span><b>${esc(s.name)}</b><small>${esc(s.store)}</small></span><b class="num ${s.params[i] < 55 ? 'neg' : ''}">${s.params[i]}</b></button>`).join('')}</div></div>`,
      foot: `<button class="btn" data-act="go" data-href="#/vpcm/${c.id}">View ${esc(c.cm.split(' ')[0])}</button><span class="sp"></span><button class="btn primary" data-act="vpText" data-cl="${c.id}">Message ${esc(c.cm.split(' ')[0])}</button>` }; };
  // VP-41 execs needing attention (read-only for VP)
  function tAttn(N, R) {
    const f = S.attnF || 'all'; const cf = S.attnCl || '';
    const all = N.ses.filter((s) => s.flags.length).filter((s) => !cf || s.cl === cf);
    const rows = all.filter((s) => (f === 'open' ? !s.cmActed : f === 'acted' ? s.cmActed : true));
    const tools = `${P.ddF('vp-ac', 'Territory', [['', 'All India']].concat(N.cl.map((c) => [c.id, c.name])), cf, 'vpAttnCl', { on: !!cf })}${P.ddF('vp-af', 'CM action', [['all', 'All'], ['open', 'Not acted on yet'], ['acted', 'CM acted']], f, 'vpAttnF', { on: f !== 'all' })}`;
    const cols = [
      { k: 'name', l: 'SE', v: (s) => s.name, r: (s) => `<span class="vp-who">${seAv(s)}<span><b>${esc(s.name)}</b><small>${esc(s.store)}</small></span></span>` },
      { k: 'cm', l: 'Territory / CM', v: (s) => s.cm, r: (s) => `${esc((clById(s.cl) || {}).name)}<small>${esc(s.cm)}</small>` },
      { k: 'prev', l: 'Last month GMV', num: 1, v: (s) => s.prev, r: (s) => P.inr(s.prev) },
      { k: 'pace', l: 'Target pace', num: 1, v: (s) => s.pace, r: (s) => `<b class="${s.pace < 0.8 ? 'neg' : ''}">${pct0(s.pace)}</b>` },
      { k: 'flags', l: 'Flags', nosort: 1, r: (s) => `<span class="vp-fl">${s.flags.map((x) => `<span class="vp-tag ${/Not on field|Idle|% of target/.test(x) ? 'crit' : 'warn'}">${esc(x)}</span>`).join('')}</span>` },
      { k: 'sev', l: 'CM action', v: (s) => (s.cmActed ? 0 : 100) + s.sev * 10 + (1 - s.pace), r: (s) => (s.cmActed ? chip('CM acted', 'ok') : chip('Not yet', 'high')) },
    ];
    const tbl = P.table({ id: 'vp-attn', rows, cols, noun: 'SEs', sort: { k: 'sev', d: -1 }, search: (s) => s.name + ' ' + s.store + ' ' + s.cm, ph: 'Search SE, store or CM', tools, rowAct: { act: 'vpSe', args: (s) => ({ id: s.id }) }, pageSize: 25 });
    return sec('Execs needing attention now', 'Same flags as the CM’s Act-now cards · read-only: the VP follows up through the CM', `<div class="vp-dn">${ic('info', 13)}<span>${all.filter((s) => !s.cmActed).length} of ${all.length} flagged SEs have not been acted on by their CM yet. Use “Request explanation” on the CM if a territory is slow to respond.</span></div>${tbl}`);
  }
  P.C.vpAttnF = (v) => { S.attnF = v; }; P.C.vpAttnCl = (v) => { S.attnCl = v; };
  // VP-04 discipline + field productivity
  function tField(N) {
    const rows = N.cl.map((c) => `<tr class="vp-row" data-act="go" data-href="#/vpcm/${c.id}"><td><span class="vp-who">${H.cmAv(c.cm)}<span><b>${esc(c.cm)}</b><small>${esc(c.name)}</small></span></span></td>
      <td>${c.standup ? `${chip('Done', 'ok')}<small>${c.standup}</small>` : chip('Not done', 'crit')}</td><td class="num"><b class="${c.redsContacted[0] / Math.max(1, c.redsContacted[1]) < 0.6 ? 'neg' : ''}">${c.redsContacted[0]}</b><small>of ${c.redsContacted[1]}</small></td>
      <td class="num"><span class="${c.excActioned < 0.7 ? 'neg' : ''}">${pct0(c.excActioned)}</span></td><td class="num">${pct0(c.beatCov)}</td>
      <td class="num">${(sum(c.list, (s) => s.vC) / Math.max(1, c.ses) / N.V.el).toFixed(1)}</td><td class="num">${(sum(c.list, (s) => s.calls) / Math.max(1, c.ses) / N.V.el).toFixed(1)}</td><td class="num">${pct0(c.visitComp)}</td>
      <td class="num">${pct0(sum(c.list, (s) => s.orders) / Math.max(1, sum(c.list, (s) => s.vC)))}</td><td class="num">${c.coaching}<small>SEs coached</small></td></tr>`).join('');
    return sec('CM discipline and field productivity', 'Today’s discipline · productivity month to date per SE per day', `<div class="vp-tw"><table class="c5-t vp-t"><thead><tr><th>CM & cluster</th><th>Stand-up</th><th class="num">At-risk SEs contacted</th><th class="num">Exceptions actioned</th><th class="num">Beat coverage</th><th class="num">Visits / SE / day</th><th class="num">Calls / SE / day</th><th class="num">Visits completed</th><th class="num">Visit → order</th><th class="num">Coaching</th></tr></thead><tbody>${rows}</tbody></table></div>`);
  }
  // capacity: roster, attendance, idle, staffing, coverage
  function tCap(N) {
    const rows = N.cl.map((c) => { const perStore = c.ses / Math.max(1, c.stores); const thin = c.list.reduce((a, s) => (a[s.store] = (a[s.store] || 0) + 1, a), {}); const thinN = Object.values(thin).filter((n) => n < 2).length;
      return `<tr class="vp-row" data-act="go" data-href="#/vpcm/${c.id}"><td><span class="vp-who">${H.cmAv(c.cm)}<span><b>${esc(c.cm)}</b><small>${esc(c.name)}</small></span></span></td><td class="num">${c.cities}</td><td class="num">${c.stores}</td><td class="num">${c.ses}</td><td class="num">${perStore.toFixed(1)}</td>
        <td class="num"><span class="${thinN > 3 ? 'neg' : ''}">${thinN}</span><small>stores with 1 SE</small></td><td class="num">${pct0(c.checkIn)}</td><td class="num">${c.duty.leave}</td><td class="num">${c.idle ? `<b class="neg">${c.idle}</b>` : '0'}</td><td class="num">${c.health.new}</td></tr>`; }).join('');
    return sec('Workforce capacity and coverage', 'Roster, attendance today and dark-store coverage', `<div class="vp-tw"><table class="c5-t vp-t"><thead><tr><th>CM & cluster</th><th class="num">Cities</th><th class="num">Dark stores</th><th class="num">SEs</th><th class="num">SEs / store</th><th class="num">Thin coverage</th><th class="num">Checked in</th><th class="num">On leave</th><th class="num">Idle now</th><th class="num">New joiners</th></tr></thead><tbody>${rows}</tbody></table></div>`);
  }

  /* ---------- CM detail page (VP-05) ---------- */
  // 25 Nov: seven tabs merged into four; the four health dimensions live under Performance (old ?tab=delivery links still work)
  const CTABS = [['overview', 'Overview'], ['performance', 'Performance'], ['ses', 'SEs'], ['actions', 'Actions & history']];
  const DTABS = ['delivery', 'field', 'discipline', 'resolution'];
  function cmPage(R) {
    const c = clById(R.arg); if (!c) return `<div class="vp">${card(P.empty('CM not found', 'Go back to the CM leaderboard.', 'users'))}</div>`;
    let tab = CTABS.some((t) => t[0] === R.q.tab) || DTABS.includes(R.q.tab) ? R.q.tab : 'overview'; if (tab === 'performance') tab = 'delivery';
    const tabSel = DTABS.includes(tab) ? 'performance' : tab;
    const head = P.vpCmHead ? P.vpCmHead(c) : `<section class="cc5 vp-cmh"><div class="vp-cmhl">${H.cmAv(c.cm, 'vp-cmav')}<div><span class="vp-cmr">CM · ${esc(c.name)} · ${c.cities} cities · ${c.stores} dark stores · ${c.ses} SEs</span>${c.standIn ? `<span class="vp-sib">${ic('users', 13)}Stand-in active: ${esc(c.standIn)} <button type="button" class="linkbtn" data-act="vpStandOff" data-cl="${c.id}">Revert</button></span>` : ''}</div></div>
      <div class="vp-cmha"><button type="button" class="btn sm" data-act="vpStand" data-cl="${c.id}">Assign stand-in</button><button type="button" class="btn sm" data-act="vpAct" data-cl="${c.id}" data-m="">Assign corrective action</button><button type="button" class="btn sm primary" data-act="vpExplain" data-cl="${c.id}" data-t="">Request explanation</button></div></section>`;
    const tabs = P.tabs(CTABS.map(([id, l]) => ({ id, l, c: id === 'ses' ? c.ses : '' })), tabSel, (id) => `#/vpcm/${c.id}` + (id === 'overview' ? '' : '?tab=' + id));
    const pt = P.vpPT && P.vpPT('vpcm', tab); if (pt) return `<div class="vp">${head}${tabs}${pt}</div>`; // planned screen (mod-vp4)
    if (P.vpCmDim && DTABS.includes(tab)) return `<div class="vp">${head}${tabs}${P.vpCmPerf ? P.vpCmPerf(c, tab) : P.vpCmDim(c, tab)}</div>`; // TP-03..06 (mod-vp6)
    if (P.vpCmOverview && tab === 'overview') return `<div class="vp">${head}${tabs}${P.vpCmOverview(c)}</div>`; // TP-02 overview (mod-vp6)
    let body;
    if (tab === 'ses') {
      const cols = [
        { k: 'name', l: 'SE', v: (s) => s.name, r: (s) => `<span class="vp-who">${seAv(s)}<span><b>${esc(s.name)}</b><small>${esc(s.store)}</small></span></span>` },
        { k: 'gmv', l: 'MTD GMV', num: 1, v: (s) => s.gmv, r: (s) => P.inr(s.gmv) },
        { k: 'pace', l: 'On track?', v: (s) => s.pace, r: (s) => H.ot({ pace: s.pace, gap: s.gmv - s.tgt }) },
        { k: 'score', l: 'Health', v: (s) => (s.score == null ? -1 : s.score), r: (s) => (s.score == null ? chip('New joiner', 'med') : `${chip(BL[s.band], BT[s.band])}<small>${s.score}</small>`) },
        { k: 'vC', l: 'Visits', num: 1, r: (s) => `${s.vC}<small>of ${s.vP}</small>` },
        { k: 'orders', l: 'Orders', num: 1, r: (s) => P.num(s.orders) },
        { k: 'flags', l: 'Flags', v: (s) => s.flags.length, r: (s) => (s.flags.length ? `<span class="vp-fl">${s.flags.slice(0, 2).map((x) => `<span class="vp-tag warn">${esc(x)}</span>`).join('')}${s.flags.length > 2 ? `<span class="vp-mu">+${s.flags.length - 2}</span>` : ''}</span>` : '<span class="vp-mu">None</span>') },
      ];
      body = P.table({ id: 'vp-cmses-' + c.id, rows: c.list, cols, noun: 'SEs', sort: { k: 'pace', d: 1 }, search: (s) => s.name + ' ' + s.store, ph: 'Search SE or store', rowAct: { act: 'vpSe', args: (s) => ({ id: s.id }) }, pageSize: 25 })
        + `<div class="vp-note">${ic('eye', 13)}<span>Read-only. Opening an SE is recorded in the audit log.</span></div>`;
    } else if (tab === 'actions' && P.vpCmActs) { body = P.vpCmActs(c);
    } else if (tab === 'actions') {
      const reqs = (S.reqs || []).filter((q) => q.cl === c.id); const acts = (S.acts || []).filter((a) => a.cl === c.id); const items = Q.filter((x) => x.cl === c.id);
      body = card(`<div class="vp-ll">${items.map((x) => `<div class="vp-li"><span class="vp-tag ${H.KT[x.k] || ''}">${esc(x.k)}</span><b>${esc(x.t)}</b><span class="vp-mu">${x.done ? esc(x.done) : 'Waiting on you'}</span></div>`).join('')}
        ${reqs.map((q) => `<div class="vp-li"><span class="vp-tag">Explanation</span><b>${esc(q.t)}</b><span class="vp-mu">${esc(q.status)} · reply by ${esc(q.due)}</span></div>`).join('')}
        ${acts.map((a) => `<div class="vp-li"><span class="vp-tag info">Corrective action</span><b>${esc(a.t)}</b><span class="vp-mu">${esc(a.status)} · due ${esc(a.due)}</span></div>`).join('')}
        ${!items.length && !reqs.length && !acts.length ? P.empty('Nothing open with this CM', 'Requests and actions you send will show here.', 'check') : ''}</div>`);
    } else {
      const k = (l, v, s, tone) => `<div class="cc5 c5-kpi vp-mk ${tone || ''}"><div class="c5-kh"><span>${l}</span></div><div class="c5-hero"><b class="num">${v}</b></div><div class="vp-mks">${s}</div></div>`;
      body = `<div class="vp-k4">${k('MTD GMV', P.inr(c.gmv), `${c.growth >= 0 ? '+' : '−'}${P.pct(Math.abs(c.growth))} vs same days last month`)}${k('Target achieved', P.pct(c.ach), H.ot(c))}${k('Projected month-end', P.pct(c.projPct), c.short ? `<span class="neg">${P.inr(c.short)} short</span>` : '<span class="pos">Target covered</span>', c.projPct < 0.9 ? 'crit' : '')}${k('Revenue at risk', P.inr(c.risk), 'From customers who stopped ordering')}</div>
        <div class="vp-two">${card(`<h4>Team health</h4><div class="vp-hwl">${H.hbar(c.health)}<span class="vp-mu">${c.health.green} healthy · ${c.health.yellow} watch · ${c.health.red} at risk · ${c.health.new} new joiners</span></div>
          <div class="vp-kv">${[['Average health score', `${c.score} <small class="${c.scoreWoW >= 0 ? 'pos' : 'neg'}">${c.scoreWoW >= 0 ? '▲' : '▼'} ${Math.abs(c.scoreWoW)}</small>`], ['Weakest parameter', `${esc(PARAMS[c.weakest[1]])} (${c.weakest[0]})`], ['Checked in today', pct0(c.checkIn)], ['Idle now', c.idle], ['Fair-day risk', `${c.fair} SEs`]].map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>`)}
          ${card(`<h4>Management effectiveness</h4><div class="vp-kv">${[['Stand-up today', c.standup ? `Done at ${c.standup}` : '<span class="neg">Not done</span>'], ['At-risk SEs contacted', `${c.redsContacted[0]} of ${c.redsContacted[1]}`], ['Exceptions actioned', pct0(c.excActioned)], ['Flagged SEs acted on', `${c.acted} of ${c.flagged}`], ['Pushes today', `${c.pushes} to ${c.pushed} SEs`], ['Beat coverage', pct0(c.beatCov)], ['SEs coached this month', c.coaching]].map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>`)}</div>
        ${sec('Dark stores', `${c.stores} stores · lowest pace first`, storeTable(c))}`;
    }
    return `<div class="vp">${head}${tabs}${body}</div>`;
  }
  P.vpStoreTable = (c) => storeTable(c);
  const storeTable = (c) => { const by = {}; c.list.forEach((s) => { const b = (by[s.store] = by[s.store] || { store: s.store, city: s.city, gmv: 0, tgt: 0, n: 0 }); b.gmv += s.gmv; b.tgt += s.tgt; b.n++; });
    const rows = Object.values(by).map((b) => Object.assign(b, { id: b.store, pace: b.gmv / Math.max(1, b.tgt) }));
    return P.table({ id: 'vp-st-' + c.id, rows, noun: 'dark stores', sort: { k: 'pace', d: 1 }, pageSize: 10, noCols: true, cols: [
      { k: 'store', l: 'Dark store', r: (b) => `<b>${esc(b.store)}</b><small>${esc(b.city)}</small>` }, { k: 'n', l: 'SEs', num: 1 }, { k: 'gmv', l: 'MTD GMV', num: 1, r: (b) => P.inr(b.gmv) }, { k: 'pace', l: 'On track?', r: (b) => H.ot({ pace: b.pace, gap: b.gmv - b.tgt }) }] }); };
  // SE read-only drill (VP-06): NC1 opens the CM's SE page; others open a read-only panel. Every drill is audited.
  P.A.vpSe = (d) => { const s = P.vpNat().ses.find((x) => x.id === d.id); if (!s) return; audit(`VP viewed SE ${s.name} (${s.id}) · read-only`);
    if (s.real) { P.go(P.L.se(s.id)); return; } P.S.drawer = { n: 'vpSeD', id: s.id }; };
  P.drawers.vpSeD = (d) => { const s = P.vpNat().ses.find((x) => x.id === d.id); if (!s) return { title: 'SE', body: '' };
    return { title: esc(s.name), sub: `${esc(s.store)} · ${esc(s.city)} · CM ${esc(s.cm)} · <span class="vp-ro">${ic('eye', 12)}Read-only</span>`,
      body: `<div class="vp-dw"><div class="vp-dk">${[['MTD GMV', P.inr(s.gmv)], ['On track?', H.ot({ pace: s.pace, gap: s.gmv - s.tgt })], ['Health', s.score == null ? 'New joiner' : `${BL[s.band]} · ${s.score}`], ['Visits', `${s.vC} of ${s.vP}`], ['Orders', P.num(s.orders)], ['Calls', P.num(s.calls)]].map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>
        <div class="vp-ds"><span class="vp-dl">Flags now</span>${s.flags.length ? `<span class="vp-fl">${s.flags.map((x) => `<span class="vp-tag warn">${esc(x)}</span>`).join('')}</span><span class="vp-mu">${s.cmActed ? 'The CM has acted on these.' : 'The CM has not acted on these yet.'}</span>` : '<span class="vp-mu">No flags.</span>'}</div>
        ${s.score != null ? `<div class="vp-ds"><span class="vp-dl">Health parameters</span><div class="vp-pl">${PARAMS.map((p, i) => `<div><span>${esc(p)}</span><i><b class="${s.params[i] >= 70 ? 'g' : s.params[i] >= 55 ? 'y' : 'r'}" style="width:${s.params[i]}%"></b></i><em class="num">${s.params[i]}</em></div>`).join('')}</div></div>` : ''}
        <div class="vp-dn">${ic('info', 13)}<span>The VP doesn’t contact SEs directly. To act, ask ${esc(s.cm)} or send a broadcast. Journey, calls and customer book open in the full SE view once this cluster’s data is live.</span></div></div>`,
      foot: `<span class="sp"></span><button class="btn primary" data-act="vpExplain" data-cl="${s.cl}" data-t="${esc(`Plan for ${s.name}: ${s.flags.join(', ') || 'performance'}`)}">Ask ${esc(s.cm.split(' ')[0])} about this SE</button>` }; };
  // read-only marker on the CM SE page when the VP opens it
  P.after.push(() => { try { if (P.role() !== 'vp' || !P.R || P.R.name !== 'se') return; const m = document.querySelector('#main .page'); if (!m || m.querySelector('.vp-robar')) return;
    const b = document.createElement('div'); b.className = 'vp-robar'; b.innerHTML = `${ic('eye', 14)}<span><b>Read-only VP view.</b> You can see everything the CM sees; actions stay with ${esc(D.manager.name)}. This visit is recorded in the audit log.</span>`; m.prepend(b); } catch (e) { /* ignore */ } });
  // stand-in CM (VP-18)
  P.A.vpStand = (d) => { P.S.modal = { n: 'vpStandM', cl: d.cl }; };
  P.modals.vpStandM = (m) => { const c = clById(m.cl); const others = P.vpNat().cl.filter((x) => x.id !== c.id);
    return { title: 'Assign stand-in CM', sub: `${esc(c.cm)} · ${esc(c.name)}`, body: `<div class="form"><div class="fld"><label for="vs-cm">Stand-in</label><select class="inp" id="vs-cm" name="cm">${others.map((x) => `<option>${esc(x.cm)}</option>`).join('')}</select></div><div class="fld"><label for="vs-u">Until</label><select class="inp" id="vs-u" name="until"><option>End of today</option><option>End of this week</option><option>Until I revert it</option></select></div><p class="vp-mu">The stand-in sees ${esc(c.name)}’s alerts and approvals; a banner shows on both dashboards until you revert it.</p></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="vpStandGo" data-cl="${c.id}">Assign</button>` }; };
  P.A.vpStandGo = (d) => { const v = P.vals('.modal'); (S.standIn = S.standIn || {})[d.cl] = `${v.cm} · ${String(v.until).toLowerCase()}`; cache = null; P.S.modal = null; audit(`Stand-in ${v.cm} assigned for ${d.cl}`); P.toast(`${v.cm} is standing in`, { icon: 'check' }); };
  P.A.vpStandOff = (d) => { if (S.standIn) delete S.standIn[d.cl]; cache = null; P.toast('Stand-in reverted', { icon: 'check' }); };
  // corrective action with a metric to track (intervention tracking)
  const METRICS = [['pace', 'Target pace', (c) => c.pace, pct0], ['visitComp', 'Visits completed', (c) => c.visitComp, pct0], ['checkIn', 'Checked in on time', (c) => c.checkIn, pct0], ['driveby', 'Drive-by share', (c) => c.driveby, pct0], ['excActioned', 'Exceptions actioned', (c) => c.excActioned, pct0]];
  P.A.vpAct = (d) => { P.S.drawer = null; P.S.modal = { n: 'vpActM', cl: d.cl, m: d.m || '' }; };
  P.modals.vpActM = (m) => { const cls = P.vpNat().cl; const c = cls.find((x) => x.id === m.cl) || cls[0];
    return { title: 'Assign corrective action', sub: 'The CM gets the action; you track whether the metric moves', body: `<div class="form"><div class="fld"><label for="va-cm">CM</label><select class="inp" id="va-cm" name="cl">${cls.map((x) => `<option value="${x.id}" ${x.id === c.id ? 'selected' : ''}>${esc(x.cm)} · ${esc(x.name)}</option>`).join('')}</select></div>
      <div class="fld"><label for="va-t">Action</label><input class="inp" id="va-t" name="t" value="${esc(m.m ? `Lift ${m.m.toLowerCase()} for the SEs scoring below 55` : 'Daily check-in with at-risk SEs for two weeks')}"></div>
      <div class="two"><div class="fld"><label for="va-m">Metric to track</label><select class="inp" id="va-m" name="metric">${METRICS.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></div><div class="fld"><label for="va-d">Review on</label><select class="inp" id="va-d" name="due"><option>In 1 week</option><option selected>In 2 weeks</option><option>Month end</option></select></div></div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="vpActGo">Assign</button>` }; };
  P.A.vpActGo = () => { const v = P.vals('.modal'); const c = clById(v.cl); const M = METRICS.find((x) => x[0] === v.metric) || METRICS[0]; if (!String(v.t || '').trim()) { P.toast('Describe the action', { err: 1 }); return false; }
    (S.acts = S.acts || []).unshift({ id: 'VA-' + Date.now(), cl: c.id, t: v.t, metric: M[0], ml: M[1], base: M[2](c), due: v.due, status: 'In progress', at: 'Today' }); P.S.modal = null; audit(`Corrective action for ${c.cm}: ${v.t}`); P.toast(`Action assigned to ${c.cm}`, { icon: 'check' }); };

  /* ================= Action Centre ================= */
  const ESC0 = [
    { id: 'VE-1', cl: 'EST', t: '6 SEs with no visits for 2 days', k: 'Escalation', from: 'Ravi Teja Reddy', age: 3, due: 24, d: 'Staffing gap in Secunderabad and Kukatpally; the 2 shut stores are a separate target-change request.', status: 'Open' }, // 8 Dec (N12): the Command Centre's open escalations, one list
    { id: 'VE-2', cl: 'STH2', t: 'October payout dispute: 3 SEs', k: 'Incentive dispute', from: 'Karthik Subramanian', age: 30, due: 48, d: 'SEs say 41 orders were missed in the gate count. CM reviewed and could not resolve. ₹38,400 in question.', status: 'Open', dispute: 1 },
    { id: 'VE-3', cl: 'STH1', t: 'Stock-outs driving cancellations', k: 'Escalation', from: 'Arjun Nair', age: 6, due: 24, d: 'Brake pads and chain kits out of stock in 4 Bangalore stores; cancellations 2.1× last week.', status: 'Open' },
    { id: 'VE-4', cl: 'WST', t: 'KAM order of ₹1.2 L flagged', k: 'Escalation', from: 'Snehal Kulkarni', age: 50, due: 48, d: 'Single order above ₹50k from a KAM account; asks whether it counts towards the SE target.', status: 'Open' },
    { id: 'VE-5', cl: 'NC2', t: 'Beat plans not published on time', k: 'Escalation', from: 'System (CM → VP timer)', age: 74, due: 48, d: 'Beat plans for 12 SEs were published after 10:00 on 3 of the last 5 days.', status: 'Resolved', outcome: 'CM moved plan publishing to 8 PM the day before.' },
  ];
  const ESC = (S.esc = S.esc || ESC0.map((x) => Object.assign({}, x)));
  const PAST = [
    { cl: 'STH2', t: 'Recover reactivations in Coimbatore', ml: 'Target pace', from: 0.92, to: 1.01, when: '20 Oct', ok: true },
    { cl: 'NC2', t: 'Cut drive-by visits in Ludhiana', ml: 'Drive-by share', from: 0.24, to: 0.18, when: '27 Oct', ok: true, lower: true },
    { cl: 'STH1', t: 'Fix late starts in Bangalore', ml: 'Checked in on time', from: 0.69, to: 0.67, when: '2 Nov', ok: false, why: 'two dark stores open late' }, /* 8 Dec: why it did not move, for the Interventions verdict */
  ]; P.vpPast = () => PAST;
  const ATABS = [['approvals', 'Approvals'], ['escalations', 'Escalations'], ['requests', 'Requests to CMs'], ['interventions', 'Interventions'], ['discipline', 'CM discipline'], ['standin', 'CM stand-in'], ['history', 'History']];
  function actions(R) {
    const tab = ATABS.some((t) => t[0] === R.q.tab) ? R.q.tab : 'approvals';
    const appr = Q.filter((x) => ['Campaign request', 'Target change', 'Incentive scheme'].includes(x.k)); const openA = appr.filter((x) => !x.done);
    const escs = ESC.filter((x) => x.status !== 'Resolved'); const reqs = S.reqs || []; const acts = S.acts || [];
    const tabs = P.tabs(ATABS.map(([id, l]) => ({ id, l, c: id === 'approvals' ? openA.length : id === 'escalations' ? escs.length : id === 'requests' ? reqs.filter((q) => q.status !== 'Replied').length : id === 'interventions' ? acts.length + PAST.length : '' , tone: id === 'escalations' && escs.some((x) => x.age > x.due) ? 'crit' : '' })), tab, (id) => '#/vpactions' + (id === 'approvals' ? '' : '?tab=' + id));
    const pt = P.vpPT && P.vpPT('vpactions', tab); if (pt) return `<div class="vp">${tabs}${pt}</div>`; // planned screen (mod-vp4)
    const k = (l, v, s, tone, m) => `<div class="cc5 c5-kpi vp-mk ${tone || ''}"${m ? ` title="${esc(String(s).replace(/<[^>]+>/g, ''))}"` : ''}><div class="c5-kh"><span>${l}</span></div><div class="c5-hero"><b class="num">${v}</b></div>${m ? P.kFoot(m) : `<div class="vp-mks">${s}</div>`}</div>`; const ky = (key, cur, inv) => Object.assign(P.kCmp(cur, P.kPrev(key, cur, { int: 1, sp: 0.35 }), 'today', { abs: 1, inv }), { l: 'vs yesterday' }); // 8 Dec user: foot = change against yesterday
    const over = escs.filter((x) => x.age > x.due);
    const strip = `<div class="vp-k4">${k('Approvals waiting', openA.length, openA.length ? `Oldest ${esc(openA[openA.length - 1].age)} · 24 h reminder on` : 'All decided', '', ky('ac-ap', openA.length, 1))}${k('Open escalations', escs.length, over.length ? `<span class="neg">${over.length} past their timer</span>` : 'All within timer', over.length ? 'crit' : '', ky('ac-es', escs.length, 1))}${k('Waiting on CMs', reqs.filter((q) => q.status !== 'Replied').length, 'Explanations you requested', '', ky('ac-wc', reqs.filter((q) => q.status !== 'Replied').length, 1))}${k('Interventions working', `${PAST.filter((x) => x.ok).length}<small> / ${PAST.length}</small>`, 'Reviewed actions that moved their metric', '', Object.assign(P.kCmp(PAST.filter((x) => x.ok).length, P.kPrev('ac-iw', PAST.filter((x) => x.ok).length, { int: 1, per: 'month', sp: 0.3 }), 'month', { abs: 1 })))}</div>`;
    let body;
    if (tab === 'approvals') {
      body = appr.length ? `<div class="vp-cl">${appr.map((x) => { const r = H.rowById(x.cl); const meta = x.k === 'Incentive scheme' ? `<div class="vp-meta"><span>Cost estimate <b>₹1.8 L</b></span><span>Cap for ${esc(r.name)} <b>₹2.5 L</b></span><span class="pos">${ic('check', 12)} Within cap</span></div>` : x.k === 'Target change' ? `<div class="vp-meta"><span>Requested change <b>−8%</b></span><span class="vp-mu">Below the ±20% line, so normally the CM’s call; sent up because 2 stores are shut</span></div>` : `<div class="vp-meta"><span>Budget <b>₹2.4 L</b></span><span>Duration <b>3 weeks</b></span><span>Audience <b>${r.ses} SEs · ${r.stores} stores</b></span></div>`;
        return `<div class="vp-ac ${x.done ? 'done' : ''}"><div class="vp-acm"><span class="vp-qk"><span class="vp-tag ${H.KT[x.k] || ''}">${esc(x.k)}</span><span class="vp-mu">${esc(r.cm)} · ${esc(r.name)} · ${esc(x.age)} ago</span></span><b>${esc(x.t)}</b><span class="vp-qd">${esc(x.d)}</span>${meta}</div>
          <div class="vp-qa">${x.done ? chip(x.done, x.done === 'Approved' ? 'ok' : x.done === 'Rejected' ? 'crit' : 'med') : `<button type="button" class="btn sm" data-act="vpExplain" data-cl="${x.cl}" data-t="${esc('Changes needed: ' + x.t)}" data-q="${x.id}">Request changes</button><button type="button" class="btn sm" data-act="vpRej" data-id="${x.id}">Reject</button><button type="button" class="btn sm primary" data-act="vpQ" data-id="${x.id}" data-v="approve">Approve</button>`}</div></div>`; }).join('')}</div>` : card(P.empty('No approvals waiting', 'Campaign requests, target changes and incentive schemes from CMs appear here.', 'check'));
    } else if (tab === 'escalations') {
      body = `<div class="vp-cl">${ESC.map((x) => { const r = H.rowById(x.cl); const overdue = x.status !== 'Resolved' && x.age > x.due; const left = x.due - x.age;
        return `<div class="vp-ac ${x.status === 'Resolved' ? 'done' : ''}"><div class="vp-acm"><span class="vp-qk"><span class="vp-tag ${x.dispute ? 'warn' : 'crit'}">${esc(x.k)}</span><span class="vp-mu">${esc(x.from)} · ${esc(r.name)}</span>${x.status === 'Resolved' ? chip('Resolved', 'ok') : overdue ? chip(`Overdue by ${x.age - x.due} h`, 'crit') : chip(`${left} h left`, 'high')}</span><b>${esc(x.t)}</b><span class="vp-qd">${esc(x.d)}</span>${x.outcome ? `<span class="vp-out2">${ic('check', 12)} ${esc(x.outcome)}</span>` : ''}</div>
          <div class="vp-qa">${x.status === 'Resolved' ? '' : x.dispute ? `<button type="button" class="btn sm" data-act="vpEsc" data-id="${x.id}" data-v="reject">Reject claim</button><button type="button" class="btn sm primary" data-act="vpEsc" data-id="${x.id}" data-v="accept">Accept claim</button>` : `<button type="button" class="btn sm" data-act="vpAct" data-cl="${x.cl}" data-m="">Assign action</button><button type="button" class="btn sm primary" data-act="vpEsc" data-id="${x.id}" data-v="resolve">Resolve</button>`}</div></div>`; }).join('')}</div>`;
    } else if (tab === 'requests') {
      const rows = reqs.concat([{ cl: 'STH1', t: 'Why cancellations doubled last week', due: '21 Nov', at: '20 Nov', status: 'Replied', reply: 'Stock-outs on brake pads in 4 stores; replenishment confirmed for 25 Nov and SEs switched to chain kits.' }]);
      body = `<div class="vp-cl">${rows.map((q) => { const r = H.rowById(q.cl); return `<div class="vp-ac"><div class="vp-acm"><span class="vp-qk"><span class="vp-tag">Explanation</span><span class="vp-mu">${esc(r.cm)} · sent ${esc(q.at)} · reply by ${esc(q.due)}</span>${q.status === 'Replied' ? chip('Replied', 'ok') : chip('Awaiting reply', 'high')}</span><b>${esc(q.t)}</b>${q.reply ? `<span class="vp-rep">“${esc(q.reply)}”</span>` : ''}</div><div class="vp-qa">${q.status === 'Replied' ? `<button type="button" class="btn sm" data-act="vpAct" data-cl="${q.cl}" data-m="">Follow up with an action</button>` : `<button type="button" class="btn sm" data-act="toast" data-msg="Reminder sent to ${esc(r.cm)}">Remind</button>`}</div></div>`; }).join('')}</div>`;
    } else if (tab === 'interventions') {
      const live = acts.map((a) => { const c = clById(a.cl); const M = METRICS.find((x) => x[0] === a.metric); return { cl: a.cl, t: a.t, ml: a.ml, from: a.base, to: M[2](c), when: a.at, live: 1, due: a.due }; });
      const all = live.concat(PAST);
      body = all.length ? `<div class="vp-tw"><table class="c5-t vp-t"><thead><tr><th>Action</th><th>CM</th><th>Metric</th><th class="num">When assigned</th><th class="num">Now</th><th>Result</th></tr></thead><tbody>${all.map((a) => { const r = H.rowById(a.cl); const better = a.lower ? a.to < a.from : a.to > a.from;
        return `<tr><td><b>${esc(a.t)}</b><small>Assigned ${esc(a.when)}${a.due ? ' · review ' + esc(a.due.toLowerCase()) : ''}</small></td><td>${esc(r.cm)}<small>${esc(r.name)}</small></td><td>${esc(a.ml)}</td><td class="num">${pct0(a.from)}</td><td class="num"><b>${pct0(a.to)}</b></td><td>${a.live ? chip('Tracking', 'med') : better ? chip('Improved', 'ok') : chip(a.to < a.from ? 'Got worse' : 'No improvement', 'crit')}${!a.live && !better && a.why ? `<small>${esc(a.why[0].toUpperCase() + a.why.slice(1))}</small>` : ''}</td></tr>`; }).join('')}</tbody></table></div>
        <div class="vp-note">${ic('info', 13)}<span>Each action records its metric when assigned and compares it at review. Past results are sample data.</span></div>` : card(P.empty('No interventions yet', 'Assign a corrective action to a CM to start tracking.', 'activity'));
    } else if (P.vpAcTab && P.vpAcTab(tab)) {
      body = P.vpAcTab(tab);
    } else {
      const h = Q.filter((x) => x.done).map((x) => [x.done, x.k, x.t, H.rowById(x.cl).cm]).concat(ESC.filter((x) => x.status === 'Resolved').map((x) => ['Resolved', x.k, x.t, H.rowById(x.cl).cm])).concat((S.audit || []).map((a) => ['Logged', 'Audit', a.what, a.at]));
      body = h.length ? card(`<div class="vp-ll">${h.map(([s, k, t, w]) => `<div class="vp-li"><span class="vp-tag">${esc(k)}</span><b>${esc(t)}</b><span class="vp-mu">${esc(s)} · ${esc(w)}</span></div>`).join('')}</div>`) : card(P.empty('No history yet', 'Decisions, resolved escalations and SE drills are recorded here.', 'clock'));
    }
    return `<div class="vp">${strip}${tabs}${body}</div>`;
  }
  P.A.vpRej = (d) => { P.S.modal = { n: 'vpRejM', id: d.id }; };
  P.modals.vpRejM = (m) => { const x = Q.find((y) => y.id === m.id); return { title: 'Reject request', sub: esc(x.t), body: `<div class="form"><div class="fld"><label for="vr-r">Reason</label><input class="inp" id="vr-r" name="r" placeholder="Shared with the CM"></div></div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="vpRejGo" data-id="${x.id}">Reject</button>` }; };
  P.A.vpRejGo = (d) => { const v = P.vals('.modal'); if (!String(v.r || '').trim()) { P.toast('Add a reason for the CM', { err: 1 }); return false; } P.S.modal = null; P.A.vpQ({ id: d.id, v: 'reject' }); };
  P.A.vpEsc = (d) => { const x = ESC.find((y) => y.id === d.id); if (!x) return; x.status = 'Resolved'; x.outcome = d.v === 'accept' ? 'Claim accepted · payout correction sent to the CM and SEs.' : d.v === 'reject' ? 'Claim rejected · reason shared with the CM and SEs.' : 'Resolved by the VP.'; audit(`${x.t}: ${x.outcome}`); P.toast(x.outcome, { icon: 'check' }); };

  /* ================= Sales Analytics ================= */
  const ATAB = [['overview', 'Overview'], ['drivers', 'Sales drivers']]; /* 9 Dec user (approved): Overview and Territories are one tab */ // 4 Dec user: products and campaigns live in their own modules, opportunities on the Overview, no Trends // 4 Dec user: customers, brands and orders have their own modules
  const MOVED = { customers: '#/vpcustomers?tab=lifecycle', brands: '#/vpproducts?tab=brands', pitch: '#/vpproducts?tab=brands', orders: '#/vporders', products: '#/vpproducts', campaigns: '#/vpcampaigns?tab=sales', opps: '#/vpanalytics', trends: '#/vpanalytics' };
  function analytics(R) {
    if (MOVED[R.q.tab]) { const to = MOVED[R.q.tab]; setTimeout(() => P.go(to), 0); return '<div class="vp"></div>'; } // old links keep working
    const q = R.q.tab === 'pitch' ? 'brands' : R.q.tab === 'territory' ? 'overview' : R.q.tab; const tab = ATAB.some((t) => t[0] === q) ? q : 'overview'; const N = P.vpNat();
    const tabs = P.tabs(ATAB.map(([id, l]) => ({ id, l })), tab, (id) => '#/vpanalytics' + (id === 'overview' ? '' : '?tab=' + id));
    const pt = P.vpPT && P.vpPT('vpanalytics', tab); if (pt) return `<div class="vp">${tabs}${pt}</div>`; // planned screen (mod-vp4)
    const own = P.vpA && P.vpA[tab]; return `<div class="vp">${tabs}${own ? own(N, R) : ({ overview: aOver, territory: aTerr, customers: aCust, brands: aBrand, orders: aOrd })[tab](N, R)}</div>`;
  }
  function aOver(N, R, noStrip) {
    const T = N.V.T, el = N.V.el, md = N.V.md; const days = Math.ceil(el);
    const w = Array.from({ length: days }, (_, i) => (i === days - 1 ? el - Math.floor(el) || 1 : 1) * (0.85 + (hsh('d' + i) % 30) / 100)); const tw = sum(w, (x) => x);
    let acc = 0; const act = w.map((x) => (acc += T.gmv * x / tw));
    const W = 760, Hh = 240, L = 56, B = 28, top = 14; const maxV = Math.max(T.month, T.proj) * 1.05;
    const X = (d) => L + (W - L - 16) * d / md, Y = (v) => top + (Hh - top - B) * (1 - v / maxV);
    const path = act.map((v, i) => `${i ? 'L' : 'M'}${X(i + 1).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
    const grid = [0, 0.25, 0.5, 0.75, 1].map((f) => `<line x1="${L}" x2="${W - 16}" y1="${Y(maxV * f)}" y2="${Y(maxV * f)}" class="gl"/><text x="${L - 8}" y="${Y(maxV * f) + 4}" text-anchor="end">${P.inr(maxV * f)}</text>`).join('');
    const svg = `<svg class="vp-ch" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Cumulative GMV vs target this month">${grid}
      <line x1="${X(0)}" y1="${Y(0)}" x2="${X(md)}" y2="${Y(T.month)}" class="tg"/><line x1="${X(el)}" y1="${Y(T.gmv)}" x2="${X(md)}" y2="${Y(T.proj)}" class="pj"/>
      <path d="${path}" class="ac"/><circle cx="${X(el)}" cy="${Y(T.gmv)}" r="4" class="dot"/>
      <text x="${X(md) - 4}" y="${Y(T.month) - 8}" text-anchor="end" class="lb">Target ${P.inr(T.month)}</text><text x="${X(md) - 4}" y="${Y(T.proj) + 16}" text-anchor="end" class="lb pjt">Forecast ${P.inr(T.proj)}</text>
      ${[1, Math.round(md / 2), md].map((d) => `<text x="${X(d)}" y="${Hh - 8}" text-anchor="middle">Day ${d}</text>`).join('')}</svg>`;
    const k = (l, v, s, tone) => `<div class="cc5 c5-kpi vp-mk ${tone || ''}"><div class="c5-kh"><span>${l}</span></div><div class="c5-hero"><b class="num">${v}</b></div><div class="vp-mks">${s}</div></div>`;
    const retail = T.gmv * 0.93;
    const strip = `<div class="vp-k4">${k('MTD GMV', P.inr(T.gmv), `${T.growth >= 0 ? '+' : '−'}${P.pct(Math.abs(T.growth))} vs same days last month`)}${k('Retail GMV', P.inr(retail), 'Orders up to ₹50k per parent order, KAM excluded · estimated split')}${k('Month-end forecast', P.inr(T.proj), `${P.pct(T.projPct)} of target · same pace formula as the CM view`, T.projPct < 0.95 ? 'crit' : '')}${k('Gap to target', P.inr(T.short), `Needs ${P.inr(T.short / Math.max(1, md - el))} a day more than today’s run rate`)}</div>`;
    const drivers = N.cl.slice().sort((a, b) => (a.gmv - a.prev) - (b.gmv - b.prev));
    const drv = card(`<h4>GMV change by cluster</h4><div class="vp-drv">${drivers.map((c) => { const d = c.gmv - c.prev; const mx = Math.max(...drivers.map((x) => Math.abs(x.gmv - x.prev))); return `<div><span>${esc(c.name)}</span><i><b class="${d >= 0 ? 'up' : 'dn'}" style="width:${(Math.abs(d) / mx * 100).toFixed(0)}%"></b></i><em class="num ${d >= 0 ? 'pos' : 'neg'}">${d >= 0 ? '+' : '−'}${P.inr(Math.abs(d))}</em></div>`; }).join('')}</div>`);
    return (noStrip ? '' : strip) + `<div class="vp-two vp-two2">${card(`<h4>Cumulative GMV this month</h4>${svg}<div class="vp-legend"><span><i class="ln ac"></i>Actual</span><span><i class="ln tg"></i>Target path</span><span><i class="ln pj"></i>Forecast at today’s run rate</span></div>`)}${drv}</div>`;
  }
  P.vpOver = aOver;
  // VP-03 drill: All India → cluster → city → dark store
  function aTerr(N, R) {
    const cl = R.q.cl, city = R.q.city;
    const crumbs = [['All India', '#/vpanalytics?tab=territory']]; if (cl) crumbs.push([clById(cl).name, `#/vpanalytics?tab=territory&cl=${cl}`]); if (city) crumbs.push([city, '']);
    const bc = `<div class="vp-bc">${crumbs.map(([l, h], i) => (i < crumbs.length - 1 ? `<a href="${h}">${esc(l)}</a><span>/</span>` : `<b>${esc(l)}</b>`)).join('')}</div>`;
    let rows, label, next;
    const agg = (xs, key) => { const by = {}; xs.forEach((s) => { const k2 = s[key]; const b = (by[k2] = by[k2] || { id: k2, name: k2, gmv: 0, tgt: 0, prev: 0, n: 0, orders: 0 }); b.gmv += s.gmv; b.tgt += s.tgt; b.prev += s.prev; b.n++; b.orders += s.orders; }); return Object.values(by).map((b) => Object.assign(b, { pace: b.gmv / Math.max(1, b.tgt), growth: b.gmv / Math.max(1, b.prev) - 1 })); };
    if (!cl) { rows = N.cl.map((c) => ({ id: c.id, name: c.name, sub: c.cm, gmv: c.gmv, tgt: c.exp, prev: c.prev, n: c.ses, orders: sum(c.list, (s) => s.orders), pace: c.pace, growth: c.growth })); label = 'Cluster'; next = (r) => `#/vpanalytics?tab=territory&cl=${r.id}`; }
    else if (!city) { rows = agg(clById(cl).list, 'city'); label = 'City'; next = (r) => `#/vpanalytics?tab=territory&cl=${cl}&city=${encodeURIComponent(r.id)}`; }
    else { rows = agg(clById(cl).list.filter((s) => s.city === city), 'store'); label = 'Dark store'; next = null; }
    const cols = [
      { k: 'name', l: label, r: (r) => `<b>${esc(r.name)}</b>${r.sub ? `<small>${esc(r.sub)}</small>` : ''}` },
      { k: 'n', l: 'SEs', num: 1 }, { k: 'gmv', l: 'MTD GMV', num: 1, r: (r) => `<b>${P.inr(r.gmv)}</b>` },
      { k: 'growth', l: 'Growth', num: 1, r: (r) => `<span class="${r.growth >= 0 ? 'pos' : 'neg'}">${r.growth >= 0 ? '+' : '−'}${P.pct(Math.abs(r.growth))}</span>` },
      { k: 'pace', l: 'On track?', r: (r) => H.ot({ pace: r.pace, gap: r.gmv - r.tgt }) }, { k: 'orders', l: 'Orders', num: 1, r: (r) => P.num(r.orders) },
      { k: 'aov', l: 'Avg order', num: 1, v: (r) => r.gmv / Math.max(1, r.orders), r: (r) => P.inr(r.gmv / Math.max(1, r.orders)) },
    ];
    if (next) cols.push({ k: 'go', l: '', nosort: 1, r: () => `<span class="vp-chev">${ic('right', 15)}</span>` });
    const tbl = P.table({ id: `vp-terr-${cl || 'in'}-${city || ''}`, rows, cols, noun: label.toLowerCase() + (rows.length === 1 ? '' : 's'), sort: { k: 'pace', d: 1 }, rowGo: next || undefined, pageSize: 25 });
    return bc + sec(`${label} performance`, next ? `Click a ${label.toLowerCase()} to drill down` : 'Lowest pace first', tbl);
  }
  // VP-22 lifecycle book by territory
  const LIFE = [['active', 'Active'], ['new', 'New'], ['reactivated', 'Reactivated'], ['firstpending', 'First order pending'], ['atrisk', 'At risk'], ['inactive', 'Dormant'], ['neverordered', 'Never ordered']];
  function aCust(N) {
    const base = {}; LIFE.forEach(([k]) => { const xs = D.mechanics.filter((m) => m.life === k); base[k] = { n: xs.length, v: sum(xs, (m) => (m.gmv90 || 0) / 3) }; });
    const rows = N.cl.map((c) => { const k2 = c.ses / D.ses.length; const o = { c }; LIFE.forEach(([k]) => { const tilt = k === 'atrisk' || k === 'inactive' ? clamp(1.5 - c.pace * 0.5, 0.8, 1.3) : k === 'new' || k === 'reactivated' ? clamp(c.pace, 0.7, 1.3) : 1; o[k] = c.real ? base[k] : { n: Math.round(base[k].n * k2 * tilt), v: base[k].v * k2 * tilt }; }); return o; });
    const tot = {}; LIFE.forEach(([k]) => { tot[k] = { n: sum(rows, (r) => r[k].n), v: sum(rows, (r) => r[k].v) }; });
    const k = (l, v, s, tone) => `<div class="cc5 c5-kpi vp-mk ${tone || ''}"><div class="c5-kh"><span>${l}</span></div><div class="c5-hero"><b class="num">${v}</b></div><div class="vp-mks">${s}</div></div>`;
    const strip = `<div class="vp-k4">${k('Active customers', P.num(tot.active.n), `${P.inr(tot.active.v)} a month`)}${k('New + reactivated', P.num(tot.new.n + tot.reactivated.n), 'This month, all clusters')}${k('At risk', P.num(tot.atrisk.n), `${P.inr(tot.atrisk.v)} a month in sales at stake`, 'crit')}${k('Dormant + never ordered', P.num(tot.inactive.n + tot.neverordered.n), 'Win-back and first-order opportunity')}</div>`;
    const tbl = `<div class="vp-tw"><table class="c5-t vp-t"><thead><tr><th>Territory</th>${LIFE.map(([, l]) => `<th class="num">${l}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr><td><b>${esc(r.c.name)}</b><small>${esc(r.c.cm)}</small></td>${LIFE.map(([kk]) => `<td class="num ${kk === 'atrisk' ? 'neg' : ''}">${P.num(r[kk].n)}<small>${P.inr(r[kk].v)}/mo</small></td>`).join('')}</tr>`).join('')}</tbody>
      <tfoot><tr><td><b>All India</b></td>${LIFE.map(([kk]) => `<td class="num"><b>${P.num(tot[kk].n)}</b></td>`).join('')}</tr></tfoot></table></div>`;
    return strip + sec('Customer lifecycle by territory', 'Customers and their monthly sales (last 90 days ÷ 3) · North (NC1) is live data', tbl + `<div class="vp-note">${ic('info', 13)}<span>Lifecycle labels follow the CM customer book; final labels are still being agreed.</span></div>`);
  }
  // VP-21 brand and category mix
  const BRANDS = [['Partnr', 0.18], ['Castrol', 0.2], ['Motul', 0.12], ['Gulf', 0.09], ['Bosch', 0.11], ['Minda', 0.08], ['Others', 0.22]];
  const CATS = [['Engine oil', 0.34], ['Brake pads & shoes', 0.16], ['Chain kits', 0.13], ['Filters', 0.1], ['Spark plugs', 0.07], ['Batteries', 0.12], ['Lighting', 0.08]];
  function aBrand(N) {
    const mix = (c, list, seed) => { const raw = list.map(([n, s]) => [n, s * rnd(c.id + seed + n, 0.8, 1.2)]); const t = sum(raw, (x) => x[1]); return raw.map(([n, v]) => [n, v / t]); };
    const nc1P = sum(D.ses, (s) => s.p.mtd.partnr) / Math.max(1, sum(D.ses, (s) => s.p.mtd.gmv));
    const grid = (list, seed, title, sub, partnr) => { const rows = N.cl.map((c) => { let m = mix(c, list, seed); if (partnr && c.real) { const rest = 1 - nc1P; const o = m.filter((x) => x[0] !== 'Partnr'); const ot = sum(o, (x) => x[1]); m = [['Partnr', nc1P]].concat(o.map(([n, v]) => [n, v / ot * rest])); m.sort((a, b) => list.findIndex((x) => x[0] === a[0]) - list.findIndex((x) => x[0] === b[0])); } return { c, m }; });
      const nat = list.map(([n], i) => [n, sum(rows, (r) => r.m[i][1] * r.c.gmv) / Math.max(1, sum(rows, (r) => r.c.gmv))]);
      return sec(title, sub, `<div class="vp-tw"><table class="c5-t vp-t vp-mix"><thead><tr><th>Territory</th>${list.map(([n]) => `<th class="num">${esc(n)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr><td><b>${esc(r.c.name)}</b></td>${r.m.map(([, v], i) => { const d = v - nat[i][1]; return `<td class="num"><span class="vp-mixc" style="--a:${clamp(v * 1.3, 0.05, 0.42)}">${P.pct(v)}</span>${Math.abs(d) > 0.02 ? `<small class="${d > 0 ? 'pos' : 'neg'}">${d > 0 ? '+' : '−'}${(Math.abs(d) * 100).toFixed(0)} pp</small>` : ''}</td>`; }).join('')}</tr>`).join('')}</tbody><tfoot><tr><td><b>All India</b></td>${nat.map(([, v]) => `<td class="num"><b>${P.pct(v)}</b></td>`).join('')}</tr></tfoot></table></div>`); };
    return grid(BRANDS, 'b', 'Brand share of GMV', 'Share by territory · pp = difference from the national share · North’s Partnr share is live data', true) + grid(CATS, 'c', 'Category share of GMV', 'Level-3 categories by territory');
  }
  // VP-29 order health
  function aOrd(N) {
    const ord = D.orders || []; const nc1C = ord.length ? ord.filter((o) => o.status === 'Cancelled').length / ord.length : 0.05;
    const rows = N.cl.map((c) => { const o = sum(c.list, (s) => s.orders); const canc = c.real ? nc1C : clamp(nc1C * rnd(c.id + 'cn', 0.8, 1.2) * (c.id === 'STH1' ? 2.1 : 1), 0.01, 0.2); const ret = sum(c.list, (s) => s.returnsPct) / Math.max(1, c.list.length);
      return { c, o, canc, ret, bursts: Math.round(rnd(c.id + 'bu', 0, 4) + (c.id === 'WST' ? 2 : 0)), wa: Math.round(o * 0.006), wr: Math.round(o * 0.0018 * rnd(c.id + 'wr', 0.6, 1.4)), pick: Math.round(o * ret * 0.18), parts: Math.round(o * 0.01 * rnd(c.id + 'pr', 0.7, 1.3)) }; });
    const tbl = `<div class="vp-tw"><table class="c5-t vp-t"><thead><tr><th>Territory</th><th class="num">Orders</th><th class="num">Cancelled</th><th class="num">Returns</th><th class="num" title="10–20 orders in 5 minutes from one SE">Order bursts</th><th class="num">Warranty claims</th><th class="num">Return pickups pending</th><th class="num">Parts requests</th></tr></thead><tbody>
      ${rows.map((r) => `<tr><td><b>${esc(r.c.name)}</b><small>${esc(r.c.cm)}</small></td><td class="num">${P.num(r.o)}</td><td class="num"><b class="${r.canc > 0.08 ? 'neg' : ''}">${P.pct(r.canc)}</b><small>${P.num(Math.round(r.o * r.canc))} orders</small></td><td class="num"><span class="${r.ret > 0.05 ? 'neg' : ''}">${P.pct(r.ret)}</span></td><td class="num">${r.bursts ? `<b class="neg">${r.bursts}</b>` : '0'}</td><td class="num">${r.wa}<small>${r.wr} rejected</small></td><td class="num">${r.pick}</td><td class="num">${r.parts}</td></tr>`).join('')}</tbody></table></div>`;
    const worst = rows.slice().sort((a, b) => b.canc - a.canc)[0];
    return `<div class="vp-dn">${ic('sparkle', 13)}<span>${esc(worst.c.name)} has the highest cancellation rate at ${P.pct(worst.canc)}, ${(worst.canc / Math.max(0.001, sum(rows, (r) => r.canc) / rows.length)).toFixed(1)}× the national average. <button type="button" class="linkbtn" data-act="vpExplain" data-cl="${worst.c.id}" data-t="Why cancellations are high and the fix">Request explanation</button></span></div>`
      + sec('Order health by territory', 'Month to date · North (NC1) cancellations are live data', tbl);
  }

  /* ================= routes ================= */
  const vpRoute = (name, title, render, o = {}) => P.route(name, Object.assign({ title, hdr2: true, noPeriod: true, filters: [], render }, o));
  vpRoute('vpteam', 'CM & Team Performance', team, { filters: ['cluster'] }); // geography: cluster filter (MTD figures)
  vpRoute('vpactions', 'Action Centre', actions);
  vpRoute('vpanalytics', 'Sales & Business Analytics', analytics, { filters: ['cluster', 'city', 'store'], actions: () => `<span class="vp-mu">Month to date · 1–${D.now.getDate()} ${D.now.toLocaleString('en-GB', { month: 'short' })}</span>` });
  vpRoute('vpcm', 'CM profile', cmPage, { crumbs: (R) => [['CM & Team Performance', '#/vpteam'], [(clById(R.arg) || {}).cm || 'CM']] });
  P.navOwner.vpcm = 'vpteam';

  P.css(`
  .vp .tabs{margin-bottom:-8px}
  .vp .t td small,.vp .c5-t td small{display:block;font-size:11.5px;color:#6d7794;margin-top:3px;font-weight:400}.vp .t td small.pos{color:#0b7a47}.vp .t td small.neg{color:#c0322a}.vp .t td .vp-ot small{margin-top:0}
  .vp-card{background:#fff;border:1px solid #e8ebf1;border-radius:8px;padding:20px;box-shadow:0 1px 2px rgba(16,24,40,.04),0 6px 16px -8px rgba(16,24,40,.1);display:flex;flex-direction:column;gap:14px;min-width:0}.vp-card h4{margin:0;font-size:15px;font-weight:600;color:#14224a}
  .vp-shr{margin-left:auto}
  .vp-mk{display:flex;flex-direction:column;gap:10px;padding:16px!important}.vp-mk .c5-hero b{font-size:24px}.vp-mk .c5-hero small{font-size:14px;color:#6d7794;font-weight:500}.vp-mks{font-size:12.5px;color:#6d7794;line-height:1.45}
  .vp-si{color:#b45309;font-weight:500}.vp-dt small{display:block}
  .vp-fl{display:flex;flex-wrap:wrap;gap:4px}
  .vp-hb2{width:160px;height:10px}
  .vp-heat th{writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;height:150px;vertical-align:bottom!important;font-size:11.5px!important;letter-spacing:0!important;text-transform:none!important;padding:8px 4px!important}.vp-heat th:first-child{writing-mode:horizontal-tb;transform:none;height:auto}
  .vp-heat td{padding:4px!important;text-align:center}.vp-heat td:first-child{text-align:left;padding:8px 12px!important;white-space:nowrap}
  .vp-hc{all:unset;box-sizing:border-box;display:grid;place-items:center;width:44px;height:32px;border-radius:6px;font:600 12.5px Geist,Inter,sans-serif;cursor:pointer}.vp-hc:focus-visible{outline:2px solid #4f86ef}
  .vp-hc.g{background:#e3f4ea;color:#15803d}.vp-hc.y{background:#fdf1dc;color:#a35a00}.vp-hc.r{background:#fbe2df;color:#b42318}.vp-hc:hover{filter:brightness(.96)}
  .vp-legend{display:flex;flex-wrap:wrap;gap:16px;align-items:center;font-size:12.5px;color:#4a5571}.vp-legend>span{display:inline-flex;align-items:center;gap:6px}.vp-legend i{width:12px;height:12px;border-radius:3px}.vp-legend i.g{background:#e3f4ea}.vp-legend i.y{background:#fdf1dc}.vp-legend i.r{background:#fbe2df}
  .vp-legend i.ln{width:18px;height:0;border-radius:0;border-top:2px solid}.vp-legend i.ln.ac{border-color:#163a7f}.vp-legend i.ln.tg{border-color:#9aa3b8;border-top-style:dashed}.vp-legend i.ln.pj{border-color:#e2a400;border-top-style:dashed}
  .vp-sl{display:flex;flex-direction:column}.vp-sr{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:10px;padding:9px 6px;border-top:1px solid #f0f2f6;cursor:pointer;border-radius:6px}.vp-sr:hover{background:#f8f9fc}.vp-sr>span{flex:1;display:flex;flex-direction:column}.vp-sr small{font-size:12px;color:#6d7794}.vp-sr .av{width:28px;height:28px}
  .vp .vp-cmh{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:space-between!important;gap:16px;flex-wrap:wrap;padding:20px!important;text-align:left}.vp-cmhl{display:flex;align-items:center;gap:16px}.vp-cmhl h2{margin:0;font-size:20px;font-weight:600;color:#14224a}.vp-cmhl>div{display:flex;flex-direction:column;gap:4px}.vp-cmhl>div>span{font-size:13px;color:#6d7794}.vp-cmhl .vp-cmr{font-size:14px;color:#33405e}
  .vp-cmav{width:56px!important;height:56px!important}.vp-cmha{display:flex;gap:8px;flex-wrap:wrap}
  .vp-sib{display:inline-flex;align-items:center;gap:6px;font-size:12.5px!important;color:#b45309!important;font-weight:500}
  .vp-kv{display:flex;flex-direction:column}.vp-kv>div{display:flex;justify-content:space-between;gap:16px;padding:10px 0;border-top:1px solid #f0f2f6;font-size:13.5px}.vp-kv>div:first-child{border-top:0}.vp-kv span{color:#6d7794}.vp-kv b{font-weight:500;color:#111a33;text-align:right}.vp-kv small{font-size:11.5px}
  .vp-ll{display:flex;flex-direction:column}.vp-li{display:flex;align-items:center;gap:10px;padding:12px 0;border-top:1px solid #f0f2f6;font-size:13.5px}.vp-li:first-child{border-top:0}.vp-li b{flex:1;font-weight:500;color:#111a33}
  .vp-pl{display:flex;flex-direction:column;gap:6px}.vp-pl>div{display:grid;grid-template-columns:150px 1fr 28px;gap:10px;align-items:center;font-size:12.5px;color:#4a5571}.vp-pl i{height:6px;border-radius:99px;background:#f1f3f7;overflow:hidden}.vp-pl i b{display:block;height:100%}.vp-pl b.g{background:#3fb37f}.vp-pl b.y{background:#f1b44c}.vp-pl b.r{background:#e3827a}.vp-pl em{font-style:normal;text-align:right;color:#111a33}
  .vp-ro{display:inline-flex;align-items:center;gap:4px;padding:1px 8px;border-radius:99px;background:#f1f3f7;color:#4a5571;font-size:11.5px;font-weight:600;vertical-align:1px}
  .vp-robar{display:flex;align-items:center;gap:10px;margin-bottom:16px;padding:10px 14px;border-radius:8px;background:#eef3fd;border:1px solid #d6e1f7;color:#163a7f;font-size:13px}.vp-robar b{font-weight:600}
  .vp-cl{display:flex;flex-direction:column;gap:12px}
  .vp-ac{display:flex;align-items:flex-start;gap:20px;padding:18px 20px;background:#fff;border:1px solid #e8ebf1;border-radius:8px;box-shadow:0 1px 2px rgba(16,24,40,.04)}.vp-ac.done{background:#fafbfd}
  .vp-acm{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}.vp-acm>b{font-size:14.5px;font-weight:500;color:#111a33}
  .vp-meta{display:flex;flex-wrap:wrap;gap:16px;margin-top:4px;font-size:12.5px;color:#6d7794}.vp-meta b{color:#111a33;font-weight:600}.vp-meta>span{display:inline-flex;align-items:center;gap:4px}
  .vp-out2{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:#0b7a47}
  .vp-rep{font-size:13px;color:#33405e;line-height:1.5;padding:8px 12px;border-radius:8px;background:#f6f8fc}
  .vp-bc{display:flex;align-items:center;gap:8px;font-size:13.5px}.vp-bc a{color:#163a7f;text-decoration:none;font-weight:500}.vp-bc a:hover{text-decoration:underline}.vp-bc span{color:#9aa3b8}.vp-bc b{font-weight:600;color:#14224a}
  .vp-two2{grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)}
  .vp-ch{width:100%;height:auto}.vp-ch text{font:11px Inter,sans-serif;fill:#6d7794}.vp-ch .gl{stroke:#eef0f4}.vp-ch .ac{fill:none;stroke:#163a7f;stroke-width:2.5}.vp-ch .tg{stroke:#9aa3b8;stroke-width:1.5;stroke-dasharray:5 4}.vp-ch .pj{stroke:#e2a400;stroke-width:2;stroke-dasharray:5 4}.vp-ch .dot{fill:#163a7f;stroke:#fff;stroke-width:2}.vp-ch .lb{font-weight:600;fill:#4a5571}.vp-ch .pjt{fill:#a35a00}
  .vp-drv{display:flex;flex-direction:column;gap:10px}.vp-drv>div{display:grid;grid-template-columns:150px 1fr 76px;gap:10px;align-items:center;font-size:12.5px;color:#4a5571}.vp-drv i{height:10px;border-radius:99px;background:#f1f3f7;overflow:hidden}.vp-drv i b{display:block;height:100%;border-radius:99px}.vp-drv b.up{background:#3fb37f}.vp-drv b.dn{background:#e3827a}.vp-drv em{font-style:normal;text-align:right}
  .vp-mixc{display:inline-block;min-width:46px;padding:3px 6px;border-radius:5px;background:rgba(22,58,127,var(--a));color:#14224a;font-weight:600}
  .vp-mix td{white-space:nowrap}
  @media (max-width:1100px){.vp-two2{grid-template-columns:1fr}.vp-ac{flex-direction:column}}
  `);
})();
