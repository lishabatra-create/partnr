/* VP · CM & Team Performance (25 Nov 2026 v2): TP-01 CM performance, TP-02 CM profile, TP-03..06 dimension detail.
   No overall CM health score (decision 25 Nov): the four agreed dimensions are shown as actual metrics with the
   India average and the best CM beside them. CM status (On track / Watch / Needs intervention) follows written
   rules (RULES). SE health keeps its own 13-parameter score. Commitments, SLA timings and stand-up history are
   prototype sample data. */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc; if (!P || !P.vpH || !P.vpNat) return;
  const H = P.vpH, S = H.S, sum = H.sum, clamp = H.clamp;
  const ic = (n, s) => P.ic(n).replace('<svg ', `<svg style="width:${s || 16}px;height:${s || 16}px" `);
  const hsh = (s) => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
  const rnd = (seed, a, b) => a + (hsh(seed) % 10000) / 10000 * (b - a);
  const pct0 = (v) => `${Math.round(v * 100)}%`;
  const dec = (v) => (Math.round(v * 10) / 10).toFixed(1);

  // 25 Nov: every CM gets a real portrait (three-word names such as Ravi Teja Reddy fell back to an illustration)
  const CMN = new Set((H.CL || []).map((x) => x[1])); const avS0 = P.avSrc;
  if (avS0) P.avSrc = (n, ph) => (!ph && CMN.has(n) && n !== D.manager.name && !/^[A-Za-z]+ [A-Za-z]+$/.test(n) ? `assets/people/m${(hsh(n) % 7) + 23}.jpg` : avS0(n, ph));

  const DIMS = [
    ['bd', 'Business Delivery', 'delivery', 'target'],
    ['fe', 'Field Execution', 'field', 'route'],
    ['md', 'Management Discipline', 'discipline', 'clock'],
    ['pr', 'Problem Resolution', 'resolution', 'shield'],
  ];
  const band = (s) => (s >= 70 ? ['ok', 'Strong'] : s >= 50 ? ['high', 'Watch'] : ['crit', 'Weak']);


  /* 25 Nov (v2): no overall CM score. Every number below is an actual metric (or labelled sample data);
     the CM status follows written rules (RULES) instead of a composite score. */
  const signed = (v) => `${v >= 0 ? '+' : '−'}${pct0(Math.abs(v))}`;
  const of10 = (v) => `${String(Math.round(v * 100) / 10).replace(/\.0$/, '')} of 10`;
  // management commitments: what each CM agreed to do, with due dates (prototype sample data, last 30 days)
  const COMMIT0 = [
    { id: 'MC-1', cl: 'EST', t: 'Re-route the 9 SEs from the two shut dark stores', due: '4 Nov', st: 'Overdue', days: 6 },
    { id: 'MC-2', cl: 'EST', t: 'Hold the morning stand-up before 9:30 every day', due: '6 Nov', st: 'Overdue', days: 4 },
    { id: 'MC-3', cl: 'EST', t: 'Call every at-risk SE this week', due: '13 Nov', st: 'Open' },
    { id: 'MC-4', cl: 'STH1', t: 'Fix late starts in Bangalore', due: '2 Nov', st: 'Done late' },
    { id: 'MC-5', cl: 'STH1', t: 'Share a restock plan for 4 Bangalore stores', due: '8 Nov', st: 'Overdue', days: 2 },
    { id: 'MC-6', cl: 'NC1', t: 'Get more Gurgaon SEs back on target pace', due: '14 Nov', st: 'Open' },
    { id: 'MC-7', cl: 'NC1', t: 'Coach the at-risk SEs one to one', due: '31 Oct', st: 'Done on time' },
    { id: 'MC-8', cl: 'NC2', t: 'Publish beat plans by 8 PM the day before', due: '29 Oct', st: 'Done on time' },
    { id: 'MC-9', cl: 'NC2', t: 'Bring Ludhiana drive-by visits under 20%', due: '7 Nov', st: 'Done late' },
    { id: 'MC-10', cl: 'STH2', t: 'Close the October payout dispute with Ops', due: '12 Nov', st: 'Open' },
    { id: 'MC-11', cl: 'STH2', t: 'Recover reactivations in Coimbatore', due: '20 Oct', st: 'Done on time' },
    { id: 'MC-12', cl: 'WST', t: 'Run the KAM order review with Finance', due: '5 Nov', st: 'Done on time' },
    { id: 'MC-13', cl: 'WST', t: 'Onboard 6 new joiners in Pune', due: '7 Nov', st: 'Done on time' },
    { id: 'MC-14', cl: 'CEN', t: 'Share the first-order playbook with Surat', due: '1 Nov', st: 'Done on time' },
    { id: 'MC-15', cl: 'CEN', t: 'Weekly coaching for every watch-band SE', due: '7 Nov', st: 'Done on time' },
  ];
  const commits = () => (S.commit = S.commit || COMMIT0.map((x) => Object.assign({}, x)));
  // per-CM metrics straight from the shared SE records, escalations and commitments
  const met = (c) => { const L = c.list; const n = L.length; const on = L.filter((s) => s.pace >= 1).length;
    const vP = sum(L, (s) => s.vP), vC = sum(L, (s) => s.vC), ord = sum(L, (s) => s.orders);
    const esc0 = (S.esc || []).filter((e) => e.cl === c.id && e.status !== 'Resolved'); const over = esc0.filter((e) => e.age > e.due);
    const cm = commits().filter((k) => k.cl === c.id); const dueN = cm.filter((k) => k.st !== 'Open').length; const onT = cm.filter((k) => k.st === 'Done on time').length; const odue = cm.filter((k) => k.st === 'Overdue');
    const el = (P.vpNat().V || {}).el || 20;
    return { n, on, onP: on / Math.max(1, n), visits: vC / Math.max(1, vP), conv: ord / Math.max(1, vC), calls: sum(L, (s) => s.calls || 0) / Math.max(1, n) / Math.max(1, el),
      field: (c.duty.on + c.duty.brk) / Math.max(1, n), lapse: sum(L, (s) => s.lapsing || 0) / Math.max(1, n), acted: c.acted, flagged: c.flagged, follow: c.acted / Math.max(1, c.flagged),
      esc: esc0, over, cm, onT, dueN, odue, commitP: dueN ? onT / dueN : 1 };
  };
  // CM status: written rules, shown on the column header
  const RULES = 'Needs intervention: projected below 85% of target, or below 90% together with another issue. Watch: projected below 100%, an issue past its SLA, an overdue commitment, fewer than 60% of flags acted on, or fewer than 25% of SEs on target pace. On track: none of these.';
  const statusOf = (c, m) => { const why = [];
    if (c.projPct < 1) why.push(c.projPct < 0.9 ? `Heading for ${pct0(c.projPct)} of target` : `${pct0(c.projPct)} projected, ${P.inr(c.short)} short`);
    if (m.over.length) why.push(`${m.over.length} ${m.over.length === 1 ? 'issue' : 'issues'} past SLA`);
    if (m.odue.length) why.push(`${m.odue.length} overdue ${m.odue.length === 1 ? 'commitment' : 'commitments'}`);
    if (m.follow < 0.6) why.push(`Only ${m.acted} of ${m.flagged} flags acted on`);
    if (m.onP < 0.25) why.push(`${pct0(m.onP)} of SEs on target pace`);
    const lvl = c.projPct < 0.85 || (c.projPct < 0.9 && why.length >= 2) ? 'int' : why.length ? 'watch' : 'ok';
    const good = [`${pct0(c.projPct)} projected`]; if (c.growth > 0.03) good.push(`${signed(c.growth)} on last month`); if (m.follow >= 0.75) good.push(`${pct0(m.follow)} of flags acted on`);
    return { lvl, why: lvl === 'ok' ? good : why, label: { ok: 'On track', watch: 'Watch', int: 'Needs intervention' }[lvl], tone: { ok: 'ok', watch: 'high', int: 'crit' }[lvl], rank: { ok: 2, watch: 1, int: 0 }[lvl] };
  };
  const stPill = (s) => `<span class="tmx-pri ${s.tone}">${s.label}</span>`;

  // indicators per dimension: [key, label, value(c), CM text(v, c), national-average text(v), direction (+1 higher is better)]
  const IND = {
    bd: [
      ['ach', 'Target achieved so far', (c) => c.ach, pct0, pct0, 1],
      ['pace', 'Sales vs expected by today', (c) => c.pace, pct0, pct0, 1],
      ['proj', 'Projected month-end vs target', (c) => c.projPct, pct0, pct0, 1],
      ['growth', 'Growth vs same days last month', (c) => c.growth, signed, signed, 1],
      ['newc', 'New customers per SE this month', (c) => c.newc / Math.max(1, c.ses), dec, dec, 1],
      ['react', 'Customers won back per SE this month', (c) => c.react / Math.max(1, c.ses), dec, dec, 1],
      ['risk', 'Revenue at risk vs month target', (c) => c.risk / Math.max(1, c.month), pct0, pct0, -1],
    ],
    fe: [
      ['seon', 'SEs on target pace', (c) => c.m.onP, (v, c) => `${c.m.on} of ${c.m.n}`, pct0, 1],
      ['field', 'SEs on the field now', (c) => c.m.field, pct0, pct0, 1],
      ['visits', 'Planned visits completed', (c) => c.m.visits, pct0, pct0, 1],
      ['calls', 'Calls per SE per day', (c) => c.m.calls, dec, dec, 1],
      ['conv', 'Visit-to-order conversion', (c) => c.m.conv, pct0, pct0, 1],
      ['beat', 'Beat adherence', (c) => c.beatCov, pct0, pct0, 1],
      ['lapse', 'Key customers lapsing per SE', (c) => c.m.lapse, dec, dec, -1],
    ],
    md: [
      ['standup', 'Stand-ups held on time (last 10 days)', (c) => (c.id === 'EST' ? 0.3 : c.id === 'STH1' ? 0.6 : Math.round(rnd(c.id + 'su', 8, 10)) / 10), of10, of10, 1],
      ['reds', 'At-risk SEs followed up this week', (c) => c.reds[0] / Math.max(1, c.reds[1]), (v, c) => `${c.reds[0]} of ${c.reds[1]}`, pct0, 1],
      ['coach', 'SEs coached this month', (c) => c.coaching / Math.max(1, c.ses), (v, c) => `${c.coaching} of ${c.ses}`, pct0, 1],
      ['flag', 'Flags and nudges acted on', (c) => c.m.follow, (v, c) => `${c.m.acted} of ${c.m.flagged}`, pct0, 1],
      ['commit', 'Commitments completed on time (30 days)', (c) => c.m.commitP, (v, c) => `${c.m.onT} of ${c.m.dueN}`, pct0, 1],
      ['exc', 'Exceptions actioned the same day', (c) => c.excActioned, pct0, pct0, 1],
    ],
    pr: [
      ['open', 'Critical issues open', (c) => c.pr.open, (v) => String(v), dec, -1],
      ['overdue', 'Issues past their SLA', (c) => c.pr.overdue, (v) => String(v), dec, -1],
      ['sla', 'Closed within SLA (30 days)', (c) => c.pr.sla, pct0, pct0, 1],
      ['resp', 'Median first response', (c) => c.pr.resp, (v) => `${dec(v)} h`, (v) => `${dec(v)} h`, -1],
      ['repeat', 'Repeat issues (30 days)', (c) => c.pr.repeat, (v) => String(v), dec, -1],
      ['escN', 'Escalated to you (30 days)', (c) => c.pr.escN, (v) => String(v), dec, -1],
      ['effect', 'Assigned actions that moved their metric', (c) => c.pr.effect, pct0, pct0, 1],
    ],
  };

  let cache = null, cacheKey = '';
  P.vpCmHealth = () => { // kept name for the hooks; returns metrics, status and national averages (no score)
    const N = P.vpNat(); const key = N.cl.map((c) => c.id + Math.round(c.gmv) + (c.standIn || '')).join('|') + (S.esc || []).map((e) => e.status).join('') + commits().map((k) => k.st).join('') + (S.acts || []).length;
    if (cache && cacheKey === key) return cache;
    const ESC = S.esc || [];
    const cl = N.cl.map((c0) => {
      const e = ESC.filter((x) => x.cl === c0.id); const open = e.filter((x) => x.status !== 'Resolved');
      const weak = c0.id === 'EST' ? 1 : c0.id === 'STH1' ? 0.7 : 0;
      const pr = { open: open.length, overdue: open.filter((x) => x.age > x.due).length, escN: e.length, // the shared escalation records, so it matches the issue table
        resp: rnd(c0.id + 'rs', 3, 9) + weak * 12, sla: clamp(rnd(c0.id + 'sl', 0.72, 0.94) - weak * 0.22, 0, 1), repeat: Math.round(rnd(c0.id + 'rp', 0, 2) + weak * 3), effect: clamp(rnd(c0.id + 'ef', 0.5, 0.82) - weak * 0.2, 0, 1) };
      const m = met(c0); const rk = c0.list.filter((s) => s.band === 'risk').length; // at-risk count from the same SE records as the SE health tab
      const c = Object.assign({}, c0, { pr, m, reds: [Math.round(rk * (c0.id === 'EST' ? 0.35 : c0.id === 'STH1' ? 0.55 : 0.85)), rk] });
      const dims = {}; DIMS.forEach(([k]) => { dims[k] = { ind: IND[k].map(([ik, l, f, fmt, fa, dir]) => { const v = f(c); return { k: ik, l, v, txt: fmt(v, c), dir }; }) }; });
      return { c, m, s: statusOf(c, m), dims };
    });
    const avg = {}, best = {}; DIMS.forEach(([k]) => { avg[k] = { ind: IND[k].map((_, i) => sum(cl, (x) => x.dims[k].ind[i].v) / cl.length) };
      best[k] = IND[k].map((d, i) => cl.slice().sort((a, b) => (b.dims[k].ind[i].v - a.dims[k].ind[i].v) * d[5])[0]); });
    cache = { N, cl, avg, best }; cacheKey = key; return cache;
  };
  const hById = (id) => P.vpCmHealth().cl.find((x) => x.c.id === id);
  // tone of a value against the national average (direction-aware): worse by 10% or more = neg, worse = warn
  const vsN = (v, a, dir) => { const d = (v - a) * dir; const rel = Math.abs(a) > 0.0001 ? d / Math.abs(a) : d; return rel <= -0.1 ? 'neg' : rel < 0 ? 'warn' : 'pos'; };

  /* ================= shared section pieces (24 Nov redesign) ================= */
  // 25 Nov: no subtitle lines anywhere in the module (o.sub is ignored)
  const sect = (t, body, o = {}) => `<section class="cc5 vp-dc ${o.cls || ''}"><div class="c5-h"><div class="c5-ht"><h3>${t}</h3></div>${o.right ? `<div class="c5-r">${o.right}</div>` : ''}</div>${body}</section>`;
  // unboxed section: heading and content sit on the page
  const plain = (t, body, o = {}) => `<section class="vp-ps ${o.cls || ''}"><div class="vp-psh"><h3>${t}</h3>${o.right ? `<div class="vp-psr">${o.right}</div>` : ''}</div>${body}</section>`;
  // gradient legend (green → amber → pink)
  const gleg = (l, r) => `<span class="vp-gleg"><small>${l}</small><i></i><small>${r}</small></span>`;
  const aiStrip = (html, acts) => `<section class="vp-ais"><span class="vp-aiic">${ic('sparkle', 15)}</span><div class="vp-aist">${html}</div>${acts ? `<div class="vp-aisa">${acts}</div>` : ''}</section>`;
  const first = (n) => esc(String(n).split(' ')[0]);

  /* ================= TP-01 · CM performance tab (25 Nov v2: actual metrics, written status rules) ================= */
  P.vpTBoard = (N) => {
    const M = P.vpCmHealth(); const T = N.V.T; const rows = M.cl;
    const byProj = rows.slice().sort((a, b) => b.c.projPct - a.c.projPct);
    const ahead = byProj.filter((x) => x.c.projPct >= 1); const behind = rows.filter((x) => x.c.short > 0).sort((a, b) => b.c.short - a.c.short);
    const best = ahead.slice().sort((a, b) => b.m.follow - a.m.follow)[0] || byProj[0]; const worst = behind[0];
    const btn = (l, a, cls) => `<button type="button" class="btn sm ${cls || ''}" ${a}>${l}</button>`;
    // A · leadership briefing: what is working, what is slipping
    const ai = aiStrip(`<b>${ahead.length} of ${rows.length} CMs are on course for target${ahead.length ? `, led by ${esc(byProj[0].c.cm)} at ${pct0(byProj[0].c.projPct)}` : ''}.</b> ${ahead.length ? `${first(best.c.cm)}’s team acts on ${pct0(best.m.follow)} of flags the same day and ${pct0(best.m.onP)} of SEs are on target pace; that rhythm is worth sharing. ` : ''}${worst ? `${esc(worst.c.name)} is slipping: ${first(worst.c.cm)} is heading for ${pct0(worst.c.projPct)}${worst.m.over.length ? ` with ${worst.m.over.length === 1 ? 'an issue' : worst.m.over.length + ' issues'} past SLA` : ''}${behind[1] ? `, and ${esc(behind[1].c.name)} is at ${pct0(behind[1].c.projPct)}` : ''}; together ${P.inr(sum(behind.slice(0, 2), (x) => x.c.short))} short.` : 'No cluster is heading below target.'}`,
      (ahead.length ? btn(`See what ${first(best.c.cm)} does`, `data-act="go" data-href="#/vpcm/${best.c.id}?tab=discipline"`) : '') + (worst ? btn(`View ${first(worst.c.cm)}`, `data-act="go" data-href="#/vpcm/${worst.c.id}"`) + btn(`Message ${first(worst.c.cm)}`, `data-act="vpText" data-cl="${worst.c.id}"`) : ''));
    // B · management overview (no national GMV here; that lives on the Command Centre)
    const seOn = sum(rows, (x) => x.m.on), seN = sum(rows, (x) => x.m.n); const attn = rows.filter((x) => x.s.lvl === 'int'); const watch = rows.filter((x) => x.s.lvl === 'watch');
    const od = commits().filter((k) => k.st === 'Overdue' && rows.some((x) => x.c.id === k.cl));
    const kc = (l, v, sub, act, tone) => `<button type="button" class="cc5 c5-kpi vp-mk vp-kb ${tone || ''}" ${act}><div class="c5-kh"><span>${l}</span>${ic('right', 14)}</div><div class="c5-hero"><b class="num">${v}</b></div><div class="vp-mks">${sub}</div></button>`;
    const kpis = `<div class="vp-k4">${kc('On course for target', `${ahead.length} of ${rows.length}`, ahead.length ? ahead.map((x) => first(x.c.cm)).join(', ') : 'None yet', `data-act="vpCmQ" data-k="pace" data-v="on"`)}${kc('SEs on pace', `${seOn} of ${seN}`, `${pct0(seOn / Math.max(1, seN))} of the field team`, `data-act="vpSeL" data-k="offpace"`)}${kc('Need attention', attn.length, attn.length ? attn.map((x) => first(x.c.cm)).join(', ') + (watch.length ? ` · ${watch.length} on watch` : '') : `${watch.length} on watch`, `data-act="vpCmQ" data-k="st" data-v="${attn.length ? 'int' : 'watch'}"`, attn.length ? 'crit' : '')}${kc('Overdue commitments', od.length, od.length ? `${P.uniq(od.map((k) => k.cl)).length} CMs · oldest ${Math.max(...od.map((k) => k.days || 1))} days overdue` : 'Every commitment on time', `data-act="vpCommit"`, od.length ? 'crit' : '')}</div>`;
    // D · comparison table: business indicators, status with reasons
    const fp = S.cmPace || '', fs = S.cmSt || '';
    const trows = rows.filter((x) => (!fp || (fp === 'behind' ? x.c.projPct < 1 : x.c.projPct >= 1)) && (!fs || x.s.lvl === fs));
    const tools = `${P.ddF('vp-cmp', 'Target', [['', 'All CMs'], ['behind', 'Heading below target'], ['on', 'On track for target']], fp, 'vpCmPace', { on: !!fp })}${P.ddF('vp-cms', 'Status', [['', 'All'], ['int', 'Needs intervention'], ['watch', 'Watch'], ['ok', 'On track']], fs, 'vpCmSt', { on: !!fs })}`;
    // 25 Nov: one value per cell, CM and cluster in their own columns, status as a tag (reasons on hover)
    const cols = [
      { k: 'cm', l: 'CM', v: (x) => x.c.cm, r: (x) => `<span class="vp-who">${H.cmAv(x.c.cm)}<b>${esc(x.c.cm)}</b></span>` },
      { k: 'cl', l: 'Cluster', v: (x) => x.c.name, r: (x) => `${esc(x.c.name)}${x.c.standIn ? ` <span class="vp-si">Stand-in</span>` : ''}` },
      { k: 'proj', l: 'Projected', num: 1, tip: 'Projected month-end sales vs month target', v: (x) => x.c.projPct, r: (x) => `<span class="${x.c.projPct < 0.9 ? 'neg' : x.c.projPct >= 1 ? 'pos' : ''}">${pct0(x.c.projPct)}</span>` },
      { k: 'growth', l: 'Growth', num: 1, tip: 'GMV vs the same days last month', v: (x) => x.c.growth, r: (x) => `<span class="${x.c.growth < 0 ? 'neg' : ''}">${signed(x.c.growth)}</span>` },
      { k: 'seon', l: 'SEs on pace', num: 1, tip: 'SEs at or above their expected sales by today', v: (x) => x.m.onP, r: (x) => `${x.m.on} of ${x.m.n}` },
      { k: 'conv', l: 'Conversion', num: 1, tip: 'Share of completed visits that led to an order', v: (x) => x.m.conv, r: (x) => pct0(x.m.conv) },
      { k: 'follow', l: 'Flags acted on', num: 1, tip: 'Flagged SEs the CM has acted on', v: (x) => x.m.follow, r: (x) => `<span class="${x.m.follow < 0.6 ? 'neg' : ''}">${x.m.acted} of ${x.m.flagged}</span>` },
      { k: 'crit', l: 'Open issues', num: 1, tip: 'Open escalations; red when one is past its SLA', v: (x) => x.m.esc.length * 10 + x.m.over.length, r: (x) => (x.m.esc.length ? `<span class="${x.m.over.length ? 'neg' : ''}">${x.m.esc.length}</span>` : '<span class="vp-mu">0</span>') },
      { k: 'st', l: 'Status', tip: RULES, v: (x) => x.s.rank * 10 + x.c.projPct, r: (x) => `<span title="${esc(x.s.why.join(' · '))}">${stPill(x.s)}</span>` },
    ];
    const tbl = P.table({ id: 'vp-cmcmp', title: '<h3 class="vp-tth">CM comparison</h3>', rows: trows, cols, noun: 'CMs', rowGo: (x) => '#/vpcm/' + x.c.id, sort: { k: 'st', d: 1 }, export: true, exportIcon: true, noCols: true, tools, maxH: 9999 });
    const tableSec = `<section class="vp-ps vp-cmt vp-ttl">${tbl}</section>`; // 25 Nov: heading, filters and download on one line
    // E · leadership insights (compact, positive and negative weighted the same)
    // activity without results: visits at about the India level or better, but the fewest SEs on target pace
    const nat = { visits: sum(rows, (x) => x.m.visits) / rows.length, onP: seOn / Math.max(1, seN) }; const natL = N.V.filtered ? 'selection' : 'India';
    const busy = rows.filter((x) => x.m.visits >= nat.visits - 0.02).sort((a, b) => a.m.onP - b.m.onP)[0] || rows.slice().sort((a, b) => a.m.onP - b.m.onP)[0];
    const issues = rows.filter((x) => x.m.over.length || x.m.odue.length).sort((a, b) => (b.m.over.length + b.m.odue.length) - (a.m.over.length + a.m.odue.length));
    const prac = ahead.slice().sort((a, b) => b.m.follow - a.m.follow)[0];
    const pracTxt = prac ? `Stand-up by ${prac.c.standup || '9:30'}, ${pct0(prac.m.follow)} of flags acted on the same day, and ${prac.c.coaching} of ${prac.c.ses} SEs coached this month.` : '';
    const tile = (icn, tone, h, body, act) => `<div class="vp-lit"><b>${h}</b><p>${body}</p>${act}</div>`; // 25 Nov: plain cards, no icon
    const ins = `<div class="vp-li4">${tile('trend', 'n', 'Strong business results', ahead.length ? ahead.map((x) => `${esc(x.c.cm)} ${pct0(x.c.projPct)}${x.c.growth > 0 ? ` (${signed(x.c.growth)})` : ''}`).join(', ') + '.' : 'No CM is on course for target yet.', ahead.length ? `<button type="button" class="btn sm" data-act="go" data-href="#/vpcm/${byProj[0].c.id}?tab=delivery">View ${first(byProj[0].c.cm)}</button>` : '')}
      ${tile('route', 'n', 'Busy, but not converting to sales', `${esc(busy.c.name)}: ${pct0(busy.m.visits)} of planned visits done (${natL} ${pct0(nat.visits)}), yet only ${busy.m.on} of ${busy.m.n} SEs are on target pace (${natL} ${pct0(nat.onP)}).`, `<button type="button" class="btn sm" data-act="go" data-href="#/vpcm/${busy.c.id}?tab=field">View analysis</button>`)}
      ${tile('alert', 'r', 'Unresolved priority issues', issues.length ? issues.slice(0, 3).map((x) => `${first(x.c.cm)}: ${[x.m.over.length ? `${x.m.over.length} past SLA` : '', x.m.odue.length ? `${x.m.odue.length} overdue ${x.m.odue.length === 1 ? 'commitment' : 'commitments'}` : ''].filter(Boolean).join(', ')}`).join('; ') + '.' : 'Nothing is past its SLA or overdue.', issues.length ? `<button type="button" class="btn sm" data-act="vpCommit">View all</button>` : '')}
      ${tile('star', 'n', 'Worth replicating', prac ? `${esc(prac.c.cm)} (${pct0(prac.c.projPct)}): ${pracTxt}` : `No CM ${N.V.filtered ? 'in this selection ' : ''}is on course for target yet, so there is no practice to point to.`, prac ? `<button type="button" class="btn sm" data-act="vpShare" data-cl="${prac.c.id}">Share with CMs</button>` : '')}</div>`;
    const insSec = `<section class="vp-aib"><div class="vp-aibh"><span class="vp-aiic">${ic('sparkle', 15)}</span><h3>Leadership insights</h3></div>${ins}</section>`;
    return `${kpis}${insSec}${tableSec}`; // 25 Nov comment: briefing strip removed (Leadership insights carries it)
  };
  P.C.vpCmPace = (v) => { S.cmPace = v; }; P.C.vpCmSt = (v) => { S.cmSt = v; };
  P.A.vpCmQ = (d) => { if (d.k === 'pace') { S.cmPace = d.v; S.cmSt = ''; } else { S.cmSt = d.v; S.cmPace = ''; } setTimeout(() => { const el = document.querySelector('.vp-cmt'); el && el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); };
  P.A.vpShare = (d) => { const x = hById(d.cl); if (!x) return; S.bcf = null; P.S.modal = { n: 'vpBcM', pre: { to: 'CMs', msg: `What’s working in ${x.c.name}: stand-up by ${x.c.standup || '9:30'}, flags acted on the same day (${pct0(x.m.follow)}), and one-to-one coaching for ${x.c.coaching} SEs this month. ${first(x.c.cm)} is heading for ${pct0(x.c.projPct)} of target. Try one of these with your team this week.` } }; };
  // overdue and open commitments (all CMs, or one)
  P.A.vpCommit = (d) => { P.S.drawer = { n: 'vpCommitD', cl: (d && d.cl) || '' }; };
  // 25 Nov: drawers follow the CM Home drawer pattern (AI line, mini KPIs, section heads with counts, list rows)
  const dwH = (t, n) => `<div class="hm-dw-h vp-dwh">${t}${n != null ? ` <span>${n}</span>` : ''}</div>`;
  const dwKp = (xs) => `<div class="mini-kpis vp-mkp">${xs.map(([l, v, cls]) => `<div class="mk"><div class="mv ${cls || ''}">${v}</div><div class="ml">${l}</div></div>`).join('')}</div>`;
  const dwAi = (t) => `<div class="hm-dw-ai">${ic('sparkle', 14)}<span>${t}</span></div>`;
  const seLi = (s, right) => `<div class="li" data-act="vpSe" data-id="${s.id}">${P.av(s.name, s.photo || null, 'sm')}<div class="lm"><div class="lt"><b>${esc(s.name)}</b></div><div class="ls">${esc(s.store)}</div></div>${right}</div>`;
  P.drawers.vpCommitD = (d) => { const cls = P.vpNat().cl; const xs = commits().filter((k) => (!d.cl || k.cl === d.cl) && cls.some((c) => c.id === k.cl)); const ord = { Overdue: 0, Open: 1, 'Done late': 2, 'Done on time': 3 };
    const tone = { Overdue: 'crit', Open: 'med', 'Done late': 'high', 'Done on time': 'ok' };
    const over = (S.esc || []).filter((e) => e.status !== 'Resolved' && e.age > e.due && (!d.cl || e.cl === d.cl) && cls.some((c) => c.id === e.cl));
    const od = xs.filter((k) => k.st === 'Overdue'); const oldest = od.slice().sort((a, b) => (b.days || 0) - (a.days || 0))[0];
    const cmOf = (id) => cls.find((z) => z.id === id) || {};
    const li = (cm, t, sub, tag, href) => `<a class="li" href="${href}">${H.cmAv(cm)}<div class="lm"><div class="lt"><b>${esc(t)}</b></div><div class="ls">${esc(sub)}</div></div>${tag}</a>`;
    const open = xs.filter((k) => k.st === 'Overdue' || k.st === 'Open').sort((a, b) => ord[a.st] - ord[b.st]); const done = xs.filter((k) => k.st.startsWith('Done'));
    return { title: d.cl ? `Commitments · ${esc(cmOf(d.cl).cm || '')}` : 'Overdue commitments and issues', sub: 'Last 30 days · commitments are prototype sample data', wide: true,
      body: `${dwAi(od.length ? `<b>${od.length} ${od.length === 1 ? 'commitment is' : 'commitments are'} overdue</b> across ${P.uniq(od.map((k) => k.cl)).length} ${P.uniq(od.map((k) => k.cl)).length === 1 ? 'CM' : 'CMs'}. The oldest is ${esc(cmOf(oldest.cl).cm)}’s “${esc(oldest.t)}”, ${oldest.days} days late.` : 'Every commitment is on time.')}
        ${dwKp([['Overdue', od.length, od.length ? 'neg' : ''], ['Open, not yet due', xs.filter((k) => k.st === 'Open').length], ['Done on time', `${done.filter((k) => k.st === 'Done on time').length} of ${done.length}`], ['Issues past SLA', over.length, over.length ? 'neg' : '']])}
        ${over.length ? dwH('Issues past their SLA', over.length) + `<div class="list vp-dwl">${over.map((e) => li(cmOf(e.cl).cm || e.from, e.t, `${cmOf(e.cl).cm || e.from} · ${e.age} h old · SLA ${e.due} h`, `<span class="vp-tag crit">${esc(e.k)}</span>`, '#/vpactions?tab=escalations')).join('')}</div>` : ''}
        ${dwH('Open commitments', open.length)}<div class="list vp-dwl">${open.map((k) => li(cmOf(k.cl).cm, k.t, `${cmOf(k.cl).cm} · due ${k.due}`, `<span class="tmx-pri ${tone[k.st]}">${k.st}${k.days ? ` · ${k.days} d` : ''}</span>`, `#/vpcm/${k.cl}?tab=actions`)).join('') || '<p class="vp-mu">None.</p>'}</div>
        ${done.length ? dwH('Completed', done.length) + `<div class="list vp-dwl">${done.map((k) => li(cmOf(k.cl).cm, k.t, `${cmOf(k.cl).cm} · due ${k.due}`, `<span class="tmx-pri ${tone[k.st]}">${k.st}</span>`, `#/vpcm/${k.cl}?tab=actions`)).join('')}</div>` : ''}`,
      foot: `<button type="button" class="btn" data-act="go" data-href="#/vpactions?tab=escalations">Action Centre</button><span class="sp"></span><button class="btn" data-act="close" data-w="drawer">Close</button>` }; };
  // read-only SE lists behind KPIs and capacity cards
  P.A.vpSeL = (d) => { P.S.drawer = { n: 'vpSeLD', k: d.k, cl: d.cl || '' }; };
  P.drawers.vpSeLD = (d) => { const N = P.vpNat(); const L = N.ses.filter((s) => !d.cl || s.cl === d.cl); const one = d.cl ? N.cl.find((c) => c.id === d.cl) : null;
    const K = { offpace: ['SEs below target pace', (s) => s.pace < 1, (s) => `${pct0(s.pace)} of pace`], onpace: ['SEs on target pace', (s) => s.pace >= 1, (s) => `${pct0(s.pace)} of pace`], leave: ['SEs on leave today', (s) => s.duty === 'leave', () => 'On leave'], notin: ['SEs not checked in', (s) => s.duty === 'notin', (s) => (s.late ? 'Late start' : 'Not on field')] }[d.k] || ['SEs', () => true, () => ''];
    const xs = L.filter(K[1]).sort((a, b) => a.pace - b.pace); const by = {}; xs.forEach((s) => { (by[s.cl] = by[s.cl] || []).push(s); });
    const ids = Object.keys(by).sort((a, b) => by[b].length - by[a].length); const top = ids[0] ? N.cl.find((c) => c.id === ids[0]) : null;
    return { title: K[0] + (one ? ` · ${esc(one.cm)}` : ''), sub: 'Read-only · open an SE for their profile', wide: true,
      body: `${xs.length && !one && top ? dwAi(`<b>${xs.length} of ${L.length} SEs.</b> ${esc(top.cm)}’s team has the most (${by[top.id].length}).`) : ''}
        ${!one ? dwKp([['SEs in this list', xs.length], ['Of all SEs', pct0(xs.length / Math.max(1, L.length))], ['CMs affected', ids.length]]) : ''}
        ${ids.map((id) => { const c = N.cl.find((z) => z.id === id); return `${dwH(`${esc(c.cm)} · ${esc(c.name)}`, by[id].length)}<div class="list vp-dwl">${by[id].slice(0, 12).map((s) => seLi(s, `<span class="vp-mu vp-nw">${esc(K[2](s))}</span>`)).join('')}</div>${by[id].length > 12 ? `<a class="cc-va" href="#/vpcm/${id}?tab=ses">All ${by[id].length} SEs</a>` : ''}`; }).join('') || '<p class="vp-mu">No SEs in this list.</p>'}`,
      foot: `${one ? `<button class="btn" data-act="go" data-href="#/vpcm/${one.id}">View ${first(one.cm)}</button>` : ''}<span class="sp"></span>${one ? `<button class="btn primary" data-act="vpText" data-cl="${one.id}">Message ${first(one.cm)}</button>` : `<button class="btn" data-act="close" data-w="drawer">Close</button>`}` }; };

  /* ================= TP-07 · SE health tab (heatmap + weakest pockets + execs needing attention) ================= */
  P.vpTHealth = (N, R) => {
    const PR = N.PARAMS; const cl = N.cl;
    const tot = { healthy: 0, watch: 0, risk: 0, new: 0 }; N.ses.forEach((s) => { tot[s.band] = (tot[s.band] || 0) + 1; }); const meas = tot.healthy + tot.watch + tot.risk;
    const dist = cl.map((c) => { const h = { healthy: 0, watch: 0, risk: 0, new: 0 }; c.list.forEach((s) => { h[s.band]++; }); return { c, h, t: Math.max(1, h.healthy + h.watch + h.risk) }; }).sort((a, b) => b.h.risk / b.t - a.h.risk / a.t);
    const avgP = PR.map((p, i) => Math.round(sum(cl, (c) => c.pv[i]) / cl.length));
    const pockets = []; cl.forEach((c) => c.pv.forEach((v, i) => { if (v < 50) pockets.push({ c, i, v }); })); pockets.sort((a, b) => a.v - b.v);
    const openF = N.ses.filter((s) => s.flags.length && !s.cmActed); const both = openF.filter((s) => s.band === 'risk').length;
    const worstC = dist[0], bestC = dist[dist.length - 1];
    // at risk (score) and needing attention (live flag) are different populations; the strip says so
    // 25 Nov v4: AI insight sits beside the distribution (70 / 30), as "Reach out today" does on the CM Team page
    // 25 Nov v5: "Needs attention", built like "Reach out today" on the CM dashboard's My Team page (light red gradient)
    const faces = (xs) => `<span class="vp-fp">${xs.slice(0, 4).map((s) => P.av(s.name, s.photo || null, 'sm')).join('')}${xs.length > 4 ? `<em>+${xs.length - 4}</em>` : ''}</span>`;
    const riskW = worstC.c.list.filter((s) => s.band === 'risk'); const pk0 = pockets[0];
    const nItem = (t, why, xs, btn, act) => `<div class="vp-ng" role="button" tabindex="0" ${act}><div class="vp-ngt"><b>${t}</b>${ic('right', 14)}</div><div class="vp-ngw">${why}</div><div class="vp-ngf">${xs ? faces(xs) : '<span></span>'}${btn}</div></div>`;
    const aiCard = `<section class="cc5 vp-needs"><div class="vp-needh"><h3>Needs attention</h3></div>
      ${nItem(`${worstC.h.risk} at-risk SEs in ${esc(worstC.c.name)}`, `The most of any cluster. Health score below 50 for four weeks.`, riskW, `<button type="button" class="btn sm" data-act="vpText" data-cl="${worstC.c.id}">${ic('msg', 14)}Message ${first(worstC.c.cm)}</button>`, `data-act="vpSeg" data-cl="${worstC.c.id}" data-b="risk"`)}
      ${nItem(`${openF.length} flags not acted on by CMs`, `SEs flagged today whose CM hasn’t acted yet; ${both} of them are also at risk.`, openF, `<button type="button" class="btn sm" data-act="vpSeg" data-cl="" data-b="flag">View SEs</button>`, `data-act="vpSeg" data-cl="" data-b="flag"`)}
      ${pk0 ? nItem(`${esc(PR[pk0.i])} is weak in ${esc(pk0.c.name)}`, `Scores ${pk0.v} against ${avgP[pk0.i]} for India, the lowest parameter of any team.`, pk0.c.list.filter((s) => s.params[pk0.i] != null && s.params[pk0.i] < 50), `<button type="button" class="btn sm" data-act="vpText" data-cl="${pk0.c.id}">${ic('msg', 14)}Message ${first(pk0.c.cm)}</button>`, `data-act="vpHeat" data-cl="${pk0.c.id}" data-i="${pk0.i}"`) : ''}</section>`;
    const bar = (h, t, id) => `<span class="vp-dbar vp-dbar2">${['healthy', 'watch', 'risk'].map((b) => (h[b] ? `<button type="button" class="${b}" style="flex:${h[b] / t}" data-act="vpSeg" data-cl="${id}" data-b="${b}" title="${h[b]} ${b === 'risk' ? 'at-risk' : b} SEs">${h[b] / t >= 0.08 ? pct0(h[b] / t) : ''}</button>` : '')).join('')}</span>`;
    const chipH = (b, l) => `<span class="vp-bch ${b}"><i></i>${l}</span>`;
    // 25 Nov: All India bar on top, clusters in a table (like the cohort table on the CM dashboard's Team page)
    const cnt = (x, b) => (x.h[b] ? `<button type="button" class="vp-lnum vp-lnum0" data-act="vpSeg" data-cl="${x.c.id || ''}" data-b="${b}" title="Show these SEs">${x.h[b]}</button>` : '<span class="vp-mu">0</span>');
    const dcols = [
      { k: 'cm', l: 'CM', v: (x) => x.c.cm, r: (x) => (x.nat ? '<b>All India</b>' : `<span class="vp-who">${H.cmAv(x.c.cm)}<b>${esc(x.c.cm)}</b></span>`) },
      { k: 'cl', l: 'Cluster', v: (x) => x.c.name, r: (x) => (x.nat ? '' : esc(x.c.name)) },
      { k: 'meas', l: 'SEs scored', num: 1, v: (x) => x.t, r: (x) => x.t },
      { k: 'healthy', l: chipH('healthy', 'Healthy'), num: 1, tip: 'Health score 70 or more', v: (x) => x.h.healthy / x.t, r: (x) => cnt(x, 'healthy') },
      { k: 'watch', l: chipH('watch', 'Watch'), num: 1, tip: 'Health score 50 to 69', v: (x) => x.h.watch / x.t, r: (x) => cnt(x, 'watch') },
      { k: 'risk', l: chipH('risk', 'At risk'), num: 1, tip: 'Health score below 50', v: (x) => x.h.risk / x.t, r: (x) => cnt(x, 'risk') },
      { k: 'new', l: chipH('new', 'New'), num: 1, tip: 'Not scored in their first four weeks', v: (x) => x.h.new, r: (x) => cnt(x, 'new') },
      { k: 'avg', l: 'Avg score', num: 1, v: (x) => x.c.score, r: (x) => x.c.score },
    ];
    const natRow = { nat: 1, c: { cm: '', name: '', id: '', score: Math.round(sum(cl, (c) => c.score * c.list.length) / Math.max(1, N.ses.length)) }, h: tot, t: meas };
    const dtbl = `<div class="vp-tw"><table class="c5-t vp-t vp-hdt"><thead><tr><th>CM</th><th class="num" title="SEs with a health score (new joiners are not scored yet)">Scored</th><th class="num">${chipH('healthy', 'Healthy')}</th><th class="num">${chipH('watch', 'Watch')}</th><th class="num">${chipH('risk', 'At risk')}</th><th class="num">${chipH('new', 'New')}</th><th class="num" title="Average SE health score">Avg</th></tr></thead><tbody>${dist.map((x) => `<tr class="vp-row" data-act="go" data-href="#/vpcm/${x.c.id}"><td title="${esc(x.c.name)}"><span class="vp-who">${H.cmAv(x.c.cm)}<b>${esc(x.c.cm)}</b></span></td><td class="num">${x.t}</td><td class="num">${cnt(x, 'healthy')}</td><td class="num">${cnt(x, 'watch')}</td><td class="num">${cnt(x, 'risk')}</td><td class="num">${cnt(x, 'new')}</td><td class="num">${x.c.score}</td></tr>`).join('')}</tbody></table></div>`;
    const distCard = sect('Health distribution', `${bar(tot, Math.max(1, meas), '')}${dtbl}<p class="vp-mu vp-mdn">Health score: 13 parameters over the last four weeks. Healthy 70 and above, watch 50 to 69, at risk below 50. New joiners are scored after four weeks.</p>`, { cls: 'vp-hdc' });
    // 25 Nov: matrix in the style of the CM dashboard's Sales by location table: value on top, gap to the India
    // average below, the whole cell tinted (strong pink 6+ below, light pink below, white level, light green above)
    const natAvg = Math.round(sum(avgP, (v) => v) / Math.max(1, avgP.length));
    const tone = (d) => (d <= -6 ? 'lo2' : d <= -2 ? 'lo' : d >= 2 ? 'hi' : '');
    const dl = (d) => `<small class="${d <= -2 ? 'neg' : d >= 2 ? 'pos' : ''}">${d < 0 ? '▼' : '▲'} ${Math.abs(d)}</small>`;
    const cell = (c, i) => { const v = c.pv[i], d = v - avgP[i]; return `<td class="vp-mx ${tone(d)}" data-act="vpHeat" data-cl="${c.id}" data-i="${i}" title="${esc(c.cm)} · ${esc(PR[i])}: ${v} against India ${avgP[i]} · open the SE breakdown"><b>${v}</b>${dl(d)}</td>`; };
    const heat = `<div class="vp-mxw"><table class="vp-mxt"><thead><tr><th>Parameter</th><th class="num">India</th>${cl.map((c) => `<th class="num" title="${esc(c.cm)} · ${esc(c.name)}"><a href="#/vpcm/${c.id}">${first(c.cm)}</a></th>`).join('')}</tr></thead><tbody>
      <tr class="vp-mxtot"><td>Average</td><td class="vp-mx"><b>${natAvg}</b><small>&nbsp;</small></td>${cl.map((c) => { const d = c.score - natAvg; return `<td class="vp-mx ${tone(d)}"><b>${c.score}</b>${dl(d)}</td>`; }).join('')}</tr>
      ${PR.map((p, i) => `<tr><td class="vp-mxp">${esc(p)}</td><td class="vp-mx"><b>${avgP[i]}</b><small>&nbsp;</small></td>${cl.map((c) => cell(c, i)).join('')}</tr>`).join('')}</tbody></table></div>`;
    const heatCard = plain('Health parameters', heat, { right: gleg('Above India', '6+ below India'), cls: 'vp-hmc' });
    const pk = pockets.slice(0, 4);
    const pockCard = `<section class="vp-aib vp-pkc2"><div class="vp-aibh"><span class="vp-aiic">${ic('sparkle', 15)}</span><h3>Weakest pockets</h3></div>${pk.length ? `<div class="vp-pkl2">${pk.map((x) => `<div class="vp-pk2"><div class="vp-pk2h"><div><b>${esc(PR[x.i])}</b><small>${esc(x.c.cm)} · ${esc(x.c.name)}</small></div></div><div class="vp-pk2v"><b>${x.v}</b><span>against ${avgP[x.i]} for India</span><button type="button" class="btn xs" data-act="vpHeat" data-cl="${x.c.id}" data-i="${x.i}">View details</button></div></div>`).join('')}</div>` : '<p class="vp-aip">No parameter is below 50 for any CM.</p>'}</section>`;
    // SE list: needing attention (live flag) by default; a health segment switches it to that band
    const show = S.seShow || 'flag'; const f = S.attnF || 'open'; const cf = S.attnCl || ''; const ord = {}; dist.forEach((x, i) => { ord[x.c.id] = i; });
    const inCl = N.ses.filter((s) => !cf || s.cl === cf);
    const base = inCl.filter((s) => (show === 'flag' ? s.flags.length : show === 'all' ? true : s.band === show));
    const rows = show === 'flag' ? base.filter((s) => (f === 'open' ? !s.cmActed : f === 'acted' ? s.cmActed : true)) : base;
    const days = (s) => 1 + (hsh(s.id + 'dna') % 4);
    const SH = [['flag', 'Needing attention today'], ['risk', 'At risk (below 50)'], ['watch', 'Watch (50 to 69)'], ['healthy', 'Healthy (70+)'], ['new', 'New joiners'], ['all', 'All SEs']];
    const tools = `${P.ddF('vp-ash', 'Show', SH, show, 'vpSeShow', { on: show !== 'flag' })}${P.ddF('vp-ac', 'CM', [['', 'All CMs']].concat(cl.map((c) => [c.id, c.cm])), cf, 'vpAttnCl', { on: !!cf })}${show === 'flag' ? P.ddF('vp-af', 'CM action', [['open', 'Not acted on yet'], ['acted', 'Acted on'], ['all', 'All']], f, 'vpAttnF', { on: f !== 'open' }) : ''}`;
    const BT = { healthy: ['Healthy', 'ok'], watch: ['Watch', 'high'], risk: ['At risk', 'crit'], new: ['New joiner', 'med'] };
    const cols = [
      { k: 'name', l: 'SE', v: (s) => s.name, r: (s) => `<span class="vp-who">${P.av(s.name, s.photo || null, 'sm')}<span><b>${esc(s.name)}</b><small>${esc(s.store)}</small></span></span>` },
      { k: 'cm', l: 'CM', v: (s) => (ord[s.cl] != null ? ord[s.cl] : 9) * 1000 - s.sev, r: (s) => esc(s.cm) },
      { k: 'score', l: 'Health', num: 1, tip: 'SE health score: 13 parameters, last four weeks', v: (s) => (s.score == null ? -1 : s.score), r: (s) => `<span class="vp-bd ${s.band}" title="${s.score == null ? 'Not scored yet' : 'Health score ' + s.score}"><i></i>${BT[s.band][0]}</span>` },
      { k: 'pace', l: 'Pace', num: 1, v: (s) => s.pace, r: (s) => pct0(s.pace) },
      { k: 'flags', l: 'Flags today', nosort: 1, r: (s) => (s.flags.length ? `<span class="vp-fl">${s.flags.slice(0, 2).map((x) => `<span class="vp-ftag">${esc(x)}</span>`).join('')}${s.flags.length > 2 ? `<span class="vp-mu">+${s.flags.length - 2}</span>` : ''}</span>` : '<span class="vp-mu">None</span>') },
    ];
    const tbl = P.table({ id: 'vp-attn2', rows, cols, noun: 'SEs', sort: show === 'flag' ? { k: 'cm', d: 1 } : { k: 'score', d: 1 }, search: (s) => s.name + ' ' + s.store + ' ' + s.cm, ph: 'Search SE, store or CM', tools, rowAct: { act: 'vpSe', args: (s) => ({ id: s.id }) }, pageSize: 10, noCols: true });
    const cmN = cf ? ` · ${esc((cl.find((c) => c.id === cf) || {}).name || '')}` : '';
    const attnCard = `<div class="vp-srl">${plain({ flag: 'Execs needing attention', risk: 'At-risk SEs', watch: 'SEs on watch', healthy: 'Healthy SEs', new: 'New joiners', all: 'All SEs' }[show] + cmN, tbl, { cls: 'vp-att2' })}</div>`;
    return `<div class="vp-g73">${distCard}${aiCard}</div>${heatCard}${pockCard}${attnCard}`; // 25 Nov v4: distribution 70 / AI 30
  };
  P.A.vpSeg = (d) => { S.attnCl = d.cl || ''; S.seShow = d.b || 'flag'; S.attnF = 'all'; if (P.R && P.R.name !== 'vpteam') P.go('#/vpteam?tab=health'); setTimeout(() => { const el = document.querySelector('.vp-att2'); el && el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80); };
  P.C.vpSeShow = (v) => { S.seShow = v; if (v === 'flag') S.attnF = 'open'; };

  /* ================= TP-09 · Capacity & coverage tab ================= */
  // CM availability: who is away and needs a stand-in CM (prototype sample data)
  const AWAY = { STH2: 'On leave 12 to 13 Nov' };
  const capOf = (c) => { const by = {}; c.list.forEach((s) => { (by[s.store] = by[s.store] || { store: s.store, city: s.city, ses: [] }).ses.push(s); }); const st = Object.values(by); return { st, thin: st.filter((x) => x.ses.length < 2), stores: st.length, ses: c.list.length }; };
  P.vpTCap = (N) => {
    // 25 Nov v4: one table for the seven CMs (coverage + today's attendance); no single-SE-store or CM-cover columns
    const cl = N.cl; const X = cl.map((c) => Object.assign({ c }, capOf(c), { nw: c.list.filter((s) => s.band === 'new').length }));
    const tSes = sum(X, (x) => x.ses), tSt = sum(X, (x) => x.stores), tLeave = sum(cl, (c) => c.duty.leave), tNot = sum(cl, (c) => c.duty.notin), tOn = sum(cl, (c) => c.duty.on + c.duty.brk), tNw = sum(X, (x) => x.nw);
    const away = cl.filter((c) => AWAY[c.id] && !c.standIn);
    const most = (k) => first(cl.slice().sort((a, b) => b.duty[k] - a.duty[k])[0].cm);
    const kc = (l, v, sub, act, tone) => `<button type="button" class="cc5 c5-kpi vp-mk vp-kb ${tone || ''}" ${act}><div class="c5-kh"><span>${l}</span>${ic('right', 14)}</div><div class="c5-hero"><b class="num">${v}</b></div><div class="vp-mks">${sub}</div></button>`;
    const kpis = `<div class="vp-k4">${kc('On the field now', `${tOn} of ${tSes}`, `${pct0(tOn / Math.max(1, tSes))} of SEs, breaks included`, 'data-act="vpSeL" data-k="notin"')}${kc('Not checked in', `${tNot}`, `Most in ${most('notin')}’s team`, 'data-act="vpSeL" data-k="notin"', tNot > 20 ? 'crit' : '')}${kc('On leave today', `${tLeave}`, `Most in ${most('leave')}’s team`, 'data-act="vpSeL" data-k="leave"')}${kc('New joiners', `${tNw}`, 'In their first four weeks', 'data-act="vpSeg" data-cl="" data-b="new"')}</div>`;
    const lnum = (v, k, id, tone) => (v ? `<button type="button" class="vp-lnum vp-lnum0 ${tone || ''}" data-act="vpSeL" data-k="${k}" data-cl="${id}">${v}</button>` : '<span class="vp-mu">0</span>'); // red = needs you now: under 75% on the field, 15%+ not checked in; amber = 8%+ on leave (thresholds not validated)
    const det = `<div class="vp-tw"><table class="c5-t vp-t vp-rost"><thead><tr><th>CM</th><th>Cluster</th><th class="num">Dark stores</th><th class="num">SEs</th><th class="num">SEs per store</th><th class="num">On field now</th><th class="num">Not checked in</th><th class="num">On leave</th><th class="num">New joiners</th></tr></thead><tbody>${X.map((x) => { const c = x.c; return `<tr class="vp-row" data-act="go" data-href="#/vpcm/${c.id}?tab=ses"><td><span class="vp-who">${H.cmAv(c.cm)}<b>${esc(c.cm)}</b></span></td><td>${esc(c.name)}</td><td class="num">${x.stores}</td><td class="num">${x.ses}</td><td class="num">${(x.ses / Math.max(1, x.stores)).toFixed(1)}</td><td class="num"><span class="${(c.duty.on + c.duty.brk) / Math.max(1, x.ses) < 0.75 ? 'neg' : ''}">${c.duty.on + c.duty.brk}</span></td><td class="num">${lnum(c.duty.notin, 'notin', c.id, c.duty.notin / Math.max(1, x.ses) >= 0.15 ? 'neg' : '')}</td><td class="num">${lnum(c.duty.leave, 'leave', c.id, c.duty.leave / Math.max(1, x.ses) >= 0.08 ? 'warn' : '')}</td><td class="num">${x.nw}</td></tr>`; }).join('')}
      <tr class="vp-tot"><td><b>All India</b></td><td></td><td class="num">${tSt}</td><td class="num">${tSes}</td><td class="num">${(tSes / Math.max(1, tSt)).toFixed(1)}</td><td class="num">${tOn}</td><td class="num">${tNot}</td><td class="num">${tLeave}</td><td class="num">${tNw}</td></tr></tbody></table></div>`;
    const ai = aiStrip(`<b>${tSes} SEs cover ${tSt} dark stores, ${(tSes / Math.max(1, tSt)).toFixed(1)} per store.</b> ${tOn} are on the field now; ${tNot} have not checked in and ${tLeave} are on leave.${away.length ? ` ${away.map((c) => `${esc(c.cm)} is ${AWAY[c.id].replace(/^On/, 'on')}`).join('; ')}, so ${esc(away[0].name)} needs a stand-in CM.` : ''}`,
      away.length ? `<button type="button" class="btn sm" data-act="vpStand" data-cl="${away[0].id}">Assign stand-in for ${first(away[0].cm)}</button>` : '');
    return `${ai}${kpis}${plain('Capacity and attendance by CM', det)}`;
  };
  P.A.vpCapD = (d) => { P.S.drawer = { n: 'vpCapDD', k: d.k, cl: d.cl || '' }; };
  P.drawers.vpCapDD = (d) => { const N = P.vpNat(); const cls = N.cl.filter((c) => !d.cl || c.id === d.cl); const one = d.cl ? cls[0] : null;
    if (d.k === 'stand') { const aw = N.cl.filter((c) => AWAY[c.id] && !c.standIn);
      return { title: 'CM cover', sub: 'Leave dates are prototype sample data', wide: true,
        body: `${dwAi(aw.length ? `<b>${aw.map((c) => esc(c.cm)).join(', ')} ${aw.length === 1 ? 'is' : 'are'} away without a stand-in.</b> A stand-in CM covers a cluster while its CM is away; SE gaps stay with the CM.` : 'Every CM is covering their own cluster.')}
          ${dwKp([['CMs in', N.cl.filter((c) => !AWAY[c.id] && !c.standIn).length], ['Stand-ins active', N.cl.filter((c) => c.standIn).length], ['Away, no stand-in', aw.length, aw.length ? 'neg' : '']])}
          ${dwH('CMs', N.cl.length)}<div class="list vp-dwl">${N.cl.map((c) => `<div class="li">${H.cmAv(c.cm)}<div class="lm"><div class="lt"><b>${esc(c.cm)}</b></div><div class="ls">${esc(c.name)}${c.standIn ? ` · covered by ${esc(c.standIn)}` : AWAY[c.id] ? ` · ${esc(AWAY[c.id])}` : ''}</div></div>${AWAY[c.id] && !c.standIn ? `<button type="button" class="btn xs" data-act="vpStand" data-cl="${c.id}">Assign stand-in CM</button>` : c.standIn ? `<button type="button" class="btn xs ghost" data-act="vpStandOff" data-cl="${c.id}">Revert</button>` : '<span class="tmx-pri med">In</span>'}</div>`).join('')}</div>`,
        foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="drawer">Close</button>` }; }
    const parts = cls.map((c) => { const x = capOf(c); const nots = c.list.filter((s) => s.duty === 'notin' || s.duty === 'leave'); let h = '';
      if (x.thin.length) h += `${dwH(`${one ? 'Single-SE stores' : `${esc(c.cm)} · ${esc(c.name)}`}`, `${x.thin.length} of ${x.stores} stores`)}<div class="list vp-dwl">${x.thin.map((t) => seLi(t.ses[0], '<span class="tmx-pri high">Only SE</span>')).join('')}</div>`;
      else if (one) h += `${dwH('Single-SE stores', `0 of ${x.stores} stores`)}<p class="vp-mu">Every store has two or more SEs.</p>`;
      if (d.k === 'gaps' && nots.length) h += `${dwH('Not on the field today', `${nots.length} of ${x.ses} SEs`)}<div class="list vp-dwl">${nots.map((s) => seLi(s, `<span class="tmx-pri ${s.duty === 'leave' ? 'med' : 'high'}">${s.duty === 'leave' ? 'On leave' : 'Not checked in'}</span>`)).join('')}</div>`;
      return h; }).join('');
    const tThin = sum(cls, (c) => capOf(c).thin.length), tSt = sum(cls, (c) => capOf(c).stores);
    return { title: d.k === 'gaps' ? `Coverage gaps · ${esc(one.cm)}` : `Single-SE dark stores${one ? ' · ' + esc(one.cm) : ''}`, sub: 'Read-only · open an SE for their profile', wide: true,
      body: `${dwKp([['Single-SE stores', `${tThin} of ${tSt}`, tThin ? 'neg' : ''], ['SEs', sum(cls, (c) => c.list.length)], ['Not on the field', sum(cls, (c) => c.duty.notin + c.duty.leave)]])}${parts || '<p class="vp-mu">Every dark store has two or more SEs.</p>'}`,
      foot: `${one ? `<button class="btn" data-act="go" data-href="#/vpcm/${one.id}">View ${first(one.cm)}</button>` : ''}<span class="sp"></span>${one ? `<button class="btn primary" data-act="vpText" data-cl="${one.id}">Message ${first(one.cm)}</button>` : '<button class="btn" data-act="close" data-w="drawer">Close</button>'}` }; };

  /* ================= TP-02 · CM profile overview (25 Nov v2: metrics, no score) ================= */
  const card = (t, body, right, cls) => `<section class="cc5 vp-dc ${cls || ''}"><div class="c5-h"><div class="c5-ht"><h3>${t}</h3></div>${right ? `<div class="c5-r">${right}</div>` : ''}</div>${body}</section>`;
  const row = (tag, t, meta, href) => `<a class="vp-ivr" href="${href}"><span class="vp-ivt">${tag}<span class="vp-mu">${esc(meta)}</span></span><b>${esc(t)}</b></a>`;
  const CTONE = { Overdue: 'crit', Open: 'med', 'Done late': 'high', 'Done on time': 'ok' };
  const openList = (c) => { const reqs = (S.reqs || []).filter((q) => q.cl === c.id && q.status !== 'Replied'); const acts = (S.acts || []).filter((a) => a.cl === c.id && a.status !== 'Done'); const items = H.Q.filter((q) => q.cl === c.id && !q.done); const escs = (S.esc || []).filter((e) => e.cl === c.id && e.status !== 'Resolved');
    const cm = commits().filter((k) => k.cl === c.id && (k.st === 'Overdue' || k.st === 'Open'));
    return cm.map((k) => row(`<span class="tmx-pri ${CTONE[k.st]}">${k.st === 'Overdue' ? `Overdue · ${k.days} d` : 'Commitment'}</span>`, k.t, `Due ${k.due}`, `#/vpcm/${c.id}?tab=actions`)).concat(
      escs.map((e) => row(`<span class="vp-tag ${e.age > e.due ? 'crit' : 'warn'}">${esc(e.k)}</span>`, e.t, `${e.status} · ${e.age} h old${e.age > e.due ? ' · past SLA' : ''}`, '#/vpactions?tab=escalations')),
      acts.map((a) => row('<span class="vp-tag info">Action you assigned</span>', a.t, `${a.status} · review ${String(a.due).toLowerCase()}`, '#/vpactions?tab=interventions')),
      items.map((q) => row(`<span class="vp-tag ${H.KT[q.k] || ''}">${esc(q.k)}</span>`, q.t, `Waiting on you · ${q.age}`, '#/vpactions')),
      reqs.map((q) => row('<span class="vp-tag">Request</span>', q.t, `${q.status} · reply by ${q.due}`, '#/vpactions?tab=requests'))); };
  const doneList = (c) => commits().filter((k) => k.cl === c.id && k.st.startsWith('Done')).map((k) => row(`<span class="tmx-pri ${CTONE[k.st]}">${k.st}</span>`, k.t, `Due ${k.due}`, `#/vpcm/${c.id}?tab=actions`));
  // history: audit entries, then commitments and escalations by date, then the monthly milestones (25 Nov: fuller list)
  const dnum = (t) => { const m = /^(\d+) (Oct|Nov)/.exec(t || ''); return m ? (m[2] === 'Nov' ? 100 : 0) + +m[1] : 0; };
  const histList = (c) => { const ev = [].concat(commits().filter((k) => k.cl === c.id && k.st !== 'Open').map((k) => [k.due, `${k.st === 'Overdue' ? 'Missed' : k.st}: ${k.t}`]),
      (S.esc || []).filter((e) => e.cl === c.id).map((e) => [`${Math.max(1, 10 - Math.round(e.age / 24))} Nov`, `Escalated to you: ${e.t}`]),
      [['6 Nov', 'Weekly pace discussed on a call'], ['3 Nov', `Monthly review with ${c.cm.split(' ')[0]} · targets confirmed`], ['2 Nov', 'Beat plans for November approved'], ['1 Nov', 'November targets published'], ['31 Oct', `October closed at ${pct0(clamp(c.pace * 0.97 + 0.02, 0.6, 1.2))} of target`]]).sort((a, b) => dnum(b[0]) - dnum(a[0]));
    return [].concat((S.audit || []).filter((a) => a.what.includes(c.cm) || a.what.includes(c.id)).map((a) => [a.at, a.what]), c.standIn ? [['Today', `Stand-in active: ${c.standIn}`]] : [], ev); };
  // the 2 headline metrics per dimension (used on the overview tiles and the Performance switcher)
  const head2 = (x, dk) => { const c = x.c, m = x.m;
    return { bd: [[`${pct0(c.projPct)} projected`, c.projPct < 0.9 ? 'neg' : c.projPct >= 1 ? 'pos' : ''], [`${signed(c.growth)} on last month`, c.growth < 0 ? 'neg' : '']],
      fe: [[`${m.on} of ${m.n} SEs on pace`, m.onP < 0.25 ? 'neg' : ''], [`${pct0(m.conv)} of visits convert`, '']],
      md: [[`${m.acted} of ${m.flagged} flags acted on`, m.follow < 0.6 ? 'neg' : ''], [`${m.onT} of ${m.dueN} commitments on time`, m.odue.length ? 'neg' : '']],
      pr: [[`${m.esc.length} open ${m.esc.length === 1 ? 'issue' : 'issues'}`, ''], [m.over.length ? `${m.over.length} past SLA` : 'None past SLA', m.over.length ? 'neg' : 'pos']] }[dk]; };
  P.vpCmOverview = (c0) => {
    const x = hById(c0.id); if (!x) return ''; const c = x.c;
    // 25 Nov (option A): one scorecard card, a row per dimension: key metric, India average, second metric
    const KEYI = { bd: 'proj', fe: 'seon', md: 'flag', pr: 'open' }; const M = P.vpCmHealth();
    const glance = card('Performance by dimension', `<div class="vp-tw"><table class="c5-t vp-sct"><thead><tr><th>Dimension</th><th>Key metric</th><th class="num">India</th><th>Second metric</th><th></th></tr></thead><tbody>${DIMS.map(([dk, dl, tab]) => { const h = head2(x, dk); const n = h.filter((z) => z[1] === 'neg').length; const tone = n >= 2 ? 'crit' : n === 1 ? 'high' : 'ok';
      const ki = IND[dk].findIndex((d) => d[0] === KEYI[dk]); const fa = IND[dk][ki][4];
      return `<tr class="vp-row" data-act="go" data-href="#/vpcm/${c.id}?tab=${tab}"><td><span class="vp-scd ${tone}"></span>${dl}</td><td class="${h[0][1]}">${esc(h[0][0])}</td><td class="num vp-mu">${esc(fa(M.avg[dk].ind[ki]))}</td><td class="${h[1][1]}">${esc(h[1][0])}</td><td class="num vp-mu">${ic('right', 14)}</td></tr>`; }).join('')}</tbody></table></div>`, `<a class="cc-va" href="#/vpcm/${c.id}?tab=delivery">Performance</a>`, 'vp-scc');
    const kk = (l, v, s, tone) => `<div class="cc5 c5-kpi vp-mk ${tone || ''}"><div class="c5-kh"><span>${l}</span></div><div class="c5-hero"><b class="num">${v}</b></div><div class="vp-mks">${s}</div></div>`;
    const snap = `<div class="vp-k4">${kk('MTD GMV', P.inr(c.gmv), `${signed(c.growth)} vs same days last month`)}${kk('Target achieved', pct0(c.ach), H.ot(c))}${kk('Projected month-end', pct0(c.projPct), c.short ? `<span class="neg">${P.inr(c.short)} short</span>` : '<span class="pos">Target covered</span>', c.projPct < 0.9 ? 'crit' : '')}${kk('Revenue at risk', P.inr(c.risk), 'From customers who stopped ordering')}</div>`;
    const hb = ['healthy', 'watch', 'risk', 'new'].reduce((a, b) => (a[b] = c.list.filter((s) => s.band === b).length, a), {}); // same SE records as the SE health tab
    const team = card('Team health', `<div class="vp-hwl">${H.hbar({ green: hb.healthy, yellow: hb.watch, red: hb.risk, new: hb.new })}<span class="vp-mu">${hb.healthy} healthy · ${hb.watch} watch · ${hb.risk} at risk · ${hb.new} new joiners</span></div>
      <div class="vp-kv">${[['Average SE health score', `${c.score}`], ['Weakest SE parameter', `${esc(P.vpNat().PARAMS[c.weakest[1]])} (${c.weakest[0]})`], ['SEs with a flag not yet acted on', `${c.flagged - c.acted}`]].map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>`, `<a class="cc-va" href="#/vpcm/${c.id}?tab=ses">All SEs</a>`);
    const o = openList(c);
    const openC = card('Ongoing actions and commitments', o.length ? `<div class="vp-ivl">${o.slice(0, 5).join('')}</div>` : '<p class="vp-mu vp-nil">Nothing open with this CM.</p>', `<a class="cc-va" href="#/vpcm/${c.id}?tab=actions">View all</a>`);
    const camps = (S.camps || []).filter((m) => m.scope === 'National' ? m.status === 'Live' : (m.cls || []).includes(c.id));
    const campC = card('Campaigns in this cluster', camps.length ? `<div class="vp-ivl">${camps.map((m) => row(`<span class="tmx-pri ${m.status === 'Live' ? 'ok' : 'med'}">${esc(m.status)}</span>`, m.name, `${m.scope === 'National' ? 'National' : 'Local'} · ${m.start} – ${m.end} · ${m.owner}`, `#/vpcampaign/${m.id}`)).join('')}</div>` : '<p class="vp-mu vp-nil">No campaigns running here.</p>', '<a class="cc-va" href="#/vpcampaigns">All campaigns</a>');
    const histC = card('History', `<ol class="vp-hist">${histList(c).slice(0, 9).map(([at, w]) => `<li><span class="vp-mu">${esc(at)}</span><span>${esc(w)}</span></li>`).join('')}</ol>`);
    const ai = aiStrip(`<b>${esc(x.s.label)}.</b> ${esc(x.s.why.join(' · '))}.`);
    return `${ai}${snap}${glance}<div class="vp-dgrid vp-dgeq"><div class="vp-dcol">${openC}${team}</div><div class="vp-dcol">${campC}${histC}</div></div>`; // 25 Nov: money KPIs first, history stretches to match
  };

  /* ================= 25 Nov v6 · dark-store map for one CM's area ================= */
  const CITY = { Delhi: [28.61, 77.21], Noida: [28.54, 77.39], Ghaziabad: [28.67, 77.45], Gurgaon: [28.46, 77.03], Faridabad: [28.41, 77.32], Sonipat: [28.99, 77.02], Manesar: [28.36, 76.94],
    Chandigarh: [30.73, 76.78], Ludhiana: [30.9, 75.85], Jaipur: [26.91, 75.79], Dehradun: [30.32, 78.03], Lucknow: [26.85, 80.95], Kanpur: [26.45, 80.33],
    Mumbai: [19.08, 72.88], Thane: [19.22, 72.98], 'Navi Mumbai': [19.03, 73.03], Pune: [18.52, 73.86], Nashik: [20.0, 73.79], Nagpur: [21.15, 79.09], Aurangabad: [19.88, 75.34], Kolhapur: [16.7, 74.24], Solapur: [17.66, 75.91],
    Bangalore: [12.97, 77.59], Mysore: [12.3, 76.64], Mangalore: [12.91, 74.86], Hubli: [15.36, 75.12], Kochi: [9.93, 76.27], Thiruvananthapuram: [8.52, 76.94], Kozhikode: [11.26, 75.78], Thrissur: [10.53, 76.21],
    Chennai: [13.08, 80.27], Coimbatore: [11.02, 76.96], Madurai: [9.93, 78.12], Trichy: [10.79, 78.7], Salem: [11.66, 78.15], Vellore: [12.92, 79.13],
    Hyderabad: [17.39, 78.49], Secunderabad: [17.44, 78.5], Warangal: [17.97, 79.59], Vijayawada: [16.51, 80.65], Visakhapatnam: [17.69, 83.22], Guntur: [16.31, 80.44], Nellore: [14.44, 79.99],
    Ahmedabad: [23.02, 72.57], Surat: [21.17, 72.83], Vadodara: [22.31, 73.18], Rajkot: [22.3, 70.8], Gandhinagar: [23.22, 72.65] };
  const SCOL = { Ahead: '#1f9d5c', 'On track': '#6cc08b', 'Slightly behind': '#e2b714', Behind: '#ef8a3c', 'Far behind': '#d9443a' };
  function stMap(c, rows, st) {
    const G = window.PGEO || {}; const near = c.id === 'NC1';
    const pts = rows.map((b) => { const cc = CITY[b.city] || CITY[String(b.city).split(' ')[0]]; if (!cc) return null; const j = near ? 0.05 : 0.09;
      return { b, lat: cc[0] + rnd(b.id + 'la', -j, j), lng: cc[1] + rnd(b.id + 'ln', -j, j) }; }).filter(Boolean);
    if (!pts.length) return '<p class="vp-mu vp-nil">No store locations for this cluster.</p>';
    const lats = pts.map((p) => p.lat), lngs = pts.map((p) => p.lng); const pad = near ? 0.12 : 0.6;
    let minLa = Math.min(...lats) - pad, maxLa = Math.max(...lats) + pad, minLn = Math.min(...lngs) - pad, maxLn = Math.max(...lngs) + pad; const k = Math.cos(((minLa + maxLa) / 2) * Math.PI / 180);
    const W = 720; let wDeg = (maxLn - minLn) * k, hDeg = maxLa - minLa; const Hh = Math.max(300, Math.min(520, W * hDeg / wDeg)); const r = Math.min(W / wDeg, Hh / hDeg);
    const ox = (W - wDeg * r) / 2, oy = (Hh - hDeg * r) / 2; const X = (ln) => ox + (ln - minLn) * k * r, Y = (la) => oy + (maxLa - la) * r;
    const polys = near && G.ncr ? G.ncr.map((d) => ({ n: d.n, p: d.p })) : ((G.india || {}).states || []).map((d) => ({ n: d.n, p: d.p }));
    const path = (ring) => ring.map((q, i) => `${i ? 'L' : 'M'}${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(1)}`).join(' ') + 'Z';
    const shapes = polys.map((d) => `<path d="${(d.p || []).map((ring) => (Array.isArray(ring[0][0]) ? ring.map(path).join(' ') : path(ring))).join(' ')}" fill="#f4f6fa" stroke="#d5dbe6" stroke-width="1"><title>${esc(d.n || '')}</title></path>`).join('');
    const cities = [...new Set(pts.map((p) => p.b.city))].map((n) => { const cc = CITY[n] || CITY[String(n).split(' ')[0]]; return cc ? `<text x="${X(cc[1]).toFixed(1)}" y="${(Y(cc[0]) - 14).toFixed(1)}" text-anchor="middle" font-size="11.5" fill="#4a5571" font-weight="500" stroke="#fff" stroke-width="3" paint-order="stroke">${esc(n)}</text>` : ''; }).join('');
    const dots = pts.sort((a, b) => b.b.pace - a.b.pace).map((p) => { const s0 = st(p.b.pace)[0]; return `<circle cx="${X(p.lng).toFixed(1)}" cy="${Y(p.lat).toFixed(1)}" r="${(5 + Math.min(5, p.b.n)).toFixed(1)}" fill="${SCOL[s0]}" fill-opacity=".88" stroke="#fff" stroke-width="2"><title>${esc(p.b.store)} · ${s0} · ${pct0(p.b.pace)} of pace · ${P.inr(p.b.gmv)} · ${p.b.n} SEs</title></circle>`; }).join('');
    const cnt = {}; rows.forEach((b) => { const s0 = st(b.pace)[0]; cnt[s0] = (cnt[s0] || 0) + 1; });
    return `<div class="vp-mapb"><svg viewBox="0 0 ${W} ${Hh.toFixed(0)}" role="img" aria-label="Dark stores of ${esc(c.name)} coloured by pace"><rect width="${W}" height="${Hh.toFixed(0)}" fill="#e9eef6"/><g clip-path="url(#vpclip-${c.id})">${shapes}</g>${dots}${cities}<defs><clipPath id="vpclip-${c.id}"><rect width="${W}" height="${Hh.toFixed(0)}"/></clipPath></defs></svg></div>
      <div class="vp-mapk">${Object.keys(SCOL).map((k2) => `<span><i style="background:${SCOL[k2]}"></i>${k2}${cnt[k2] ? ` · ${cnt[k2]}` : ''}</span>`).join('')}<span class="vp-mu">Bigger dot, more SEs · ${near ? 'store positions are approximate' : 'mock-up layout: store locations for this cluster are not in the data yet'}</span></div>`;
  }
  P.A.vpStView = (d) => { (S.stView = S.stView || {})[d.cl] = d.v; };
  P.vpStMap = stMap; P.vpSCOL = SCOL;
  /* ================= TP-03..06 · dimension detail: actual metrics, evidence, trend ================= */
  const KEYM = { bd: 'pace', fe: 'seon', md: 'flag', pr: 'sla' };
  // 25 Nov: line chart, six weeks, with the India average as a dashed reference and every point labelled
  const trend = (x, dk) => { const M = P.vpCmHealth(); const i = IND[dk].findIndex((d) => d[0] === KEYM[dk]); const it = x.dims[dk].ind[i]; const end = it.v; const av = M.avg[dk].ind[i];
    const ser = (v0, seed) => [0.9, 0.94, 0.97, 1.02, 1, 1].map((f, n) => (n === 5 ? v0 : clamp(v0 * (f + rnd(seed + n, -0.04, 0.04)), 0, 1.4)));
    const a = ser(end, x.c.id + dk), b = ser(av, 'nat' + dk); const all = a.concat(b); const lo = Math.max(0, Math.floor((Math.min(...all) - 0.1) * 10) / 10), hi = Math.min(1.5, Math.ceil((Math.max(...all) + 0.08) * 10) / 10);
    const W = 440, Hh = 230, pl = 40, pr = 30, pt = 22, pb = 30; const X = (n) => pl + n * (W - pl - pr) / 5, Y = (v) => pt + (1 - (v - lo) / Math.max(0.01, hi - lo)) * (Hh - pt - pb);
    const wk = ['W1', 'W2', 'W3', 'W4', 'W5', 'This wk']; const ticks = [lo, (lo + hi) / 2, hi];
    const line = (s) => s.map((v, n) => `${n ? 'L' : 'M'}${X(n).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ');
    const svg = `<svg class="vp-trc" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(it.l)}, six weeks, against the India average">
      ${ticks.map((t) => `<line x1="${pl}" x2="${W - pr}" y1="${Y(t)}" y2="${Y(t)}" stroke="#eef1f6"/><text x="${pl - 8}" y="${Y(t) + 4}" text-anchor="end" font-size="11" fill="#8a93ab">${pct0(t)}</text>`).join('')}
      ${wk.map((w, n) => `<text x="${X(n)}" y="${Hh - 8}" text-anchor="middle" font-size="11" fill="#6d7794">${w}</text>`).join('')}
      <path d="${line(b)}" fill="none" stroke="#9aa3b8" stroke-width="1.5" stroke-dasharray="4 4"/>
      <path d="${line(a)} L${X(5)} ${Y(lo)} L${X(0)} ${Y(lo)} Z" fill="#163a7f" opacity=".06"/><path d="${line(a)}" fill="none" stroke="#163a7f" stroke-width="2.2" stroke-linejoin="round"/>
      ${a.map((v, n) => `<circle cx="${X(n)}" cy="${Y(v)}" r="${n === 5 ? 4.5 : 3}" fill="${n === 5 ? '#163a7f' : '#fff'}" stroke="#163a7f" stroke-width="1.8"><title>${wk[n]}: ${pct0(v)}</title></circle><text x="${X(n)}" y="${Y(v) - 10}" text-anchor="middle" font-size="11" font-weight="${n === 5 ? 600 : 400}" fill="#14224a">${pct0(v)}</text>`).join('')}</svg>`;
    const d6 = Math.round((a[5] - a[0]) * 100), gap = Math.round((end - av) * 100);
    return `<div class="vp-trh"><div><span class="vp-dl">${esc(it.l)}</span><b>${pct0(end)}</b></div><span class="tmx-pri ${d6 >= 0 ? 'ok' : 'crit'}">${d6 >= 0 ? '▲' : '▼'} ${Math.abs(d6)} pts in 6 weeks</span><span class="vp-mu">${Math.abs(gap)} pts ${gap >= 0 ? 'above' : 'below'} India</span></div>${svg}
      <div class="vp-trk"><span><i class="cm"></i>${first(x.c.cm)}</span><span><i class="na"></i>India average</span><span class="vp-mu">Earlier weeks are prototype sample data</span></div>`; };
  const seRow = (s, extra) => `<button type="button" class="vp-ser" data-act="vpSe" data-id="${s.id}"><span class="vp-who">${P.av(s.name, s.photo || null, 'sm')}<span><b>${esc(s.name)}</b><small>${esc(s.store)}</small></span></span><span class="vp-sex">${extra}</span>${ic('right', 14)}</button>`;
  function evidence(x, dk) { const c = x.c; const L = c.list;
    if (dk === 'bd') { // 25 Nov v5: graded status per store (not just "Behind"); export sits on the table
      const by = {}; L.forEach((s) => { const b = (by[s.store] = by[s.store] || { id: s.store, store: s.store, city: s.city, gmv: 0, tgt: 0, n: 0 }); b.gmv += s.gmv; b.tgt += s.tgt; b.n++; });
      const st = (p) => (p >= 1.05 ? ['Ahead', 'ok'] : p >= 0.97 ? ['On track', 'ok'] : p >= 0.9 ? ['Slightly behind', 'med'] : p >= 0.75 ? ['Behind', 'high'] : ['Far behind', 'crit']);
      const rows = Object.values(by).map((b) => Object.assign(b, { pace: b.gmv / Math.max(1, b.tgt) }));
      // 25 Nov v6: Table / Map switch (map: real store areas for North Cluster 1, a mock-up layout elsewhere)
      const view = (S.stView || {})[c.id] || 'table';
      const sw = `<div class="pseg vp-vsw" role="tablist"><button type="button" class="${view === 'table' ? 'on' : ''}" data-act="vpStView" data-cl="${c.id}" data-v="table">${ic('list', 14)}Table</button><button type="button" class="${view === 'map' ? 'on' : ''}" data-act="vpStView" data-cl="${c.id}" data-v="map">${ic('pin', 14)}Map</button></div>`;
      if (view === 'map') return `<section class="cc5 vp-dc vp-stc"><div class="vp-sth"><h3 class="vp-tth">Dark stores by pace</h3>${sw}</div>${stMap(c, rows, st)}</section>`;
      return `<section class="cc5 vp-dc vp-ttl vp-stc">${P.table({ id: 'vp-stp-' + c.id, title: '<h3 class="vp-tth">Dark stores by pace</h3>', tools: sw, rows, noun: 'dark stores', sort: { k: 'gmv', d: -1 }, pageSize: 10, noCols: true, export: true, exportIcon: true, cols: [
        { k: 'store', l: 'Dark store', r: (b) => `<b>${esc(b.store)}</b>` }, { k: 'n', l: 'SEs', num: 1 }, { k: 'gmv', l: 'MTD GMV', num: 1, r: (b) => P.inr(b.gmv) }, { k: 'pace', l: 'Pace', num: 1, tip: 'Sales against what was expected by today', r: (b) => pct0(b.pace) }, { k: 'st', l: 'Status', v: (b) => b.pace, r: (b) => `<span class="tmx-pri ${st(b.pace)[1]}">${st(b.pace)[0]}</span>` }] })}</section>`; }
    if (dk === 'fe') { const xs = L.filter((s) => s.vP).slice().sort((a, b) => a.vC / a.vP - b.vC / b.vP).slice(0, 6);
      return card('SEs pulling field execution down', `<div class="vp-serl">${xs.map((s) => seRow(s, `${s.vC} of ${s.vP} visits · ${pct0(s.conv)} conversion${s.late ? ' · late start' : ''}`)).join('')}</div>`, `<a class="cc-va" href="#/vpcm/${c.id}?tab=ses">All SEs</a>`); }
    if (dk === 'md') { const reds = L.filter((s) => s.band === 'risk'); const notC = reds.slice((c.reds || c.redsContacted)[0]); const fl = L.filter((s) => s.flags.length && !s.cmActed).slice(0, 5);
      return card('Flags not yet acted on', `<div class="vp-serl">${fl.map((s) => seRow(s, s.flags.slice(0, 2).map((f) => `<span class="vp-tag warn">${esc(f)}</span>`).join(' '))).join('') || '<p class="vp-mu vp-nil">All flagged SEs have been acted on.</p>'}</div>${notC.length ? `<p class="vp-mu vp-mdn">${notC.length} at-risk ${notC.length === 1 ? 'SE has' : 'SEs have'} not been followed up this week. Today’s stand-up: ${c.standup ? `held at ${c.standup}` : 'not held'}.</p>` : ''}`, `<a class="cc-va" href="#/vpteam?tab=health">SE health</a>`); }
    return ''; } // 25 Nov: problem resolution evidence is the issue table in extra()
  /* ================= 25 Nov · enhancements on the dimension tabs ================= */
  // working days back from today (Sundays off)
  const DAYS = (() => { const out = []; const d = new Date(D.now || new Date(2026, 10, 10)); while (out.length < 10) { if (d.getDay() !== 0) out.push(new Date(d)); d.setDate(d.getDate() - 1); } return out; })();
  const dLbl = (d) => `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]} ${d.getDate()}`;
  // stand-up log for the last 10 working days: on-time count matches the stand-up indicator (prototype sample data)
  const standLog = (c) => { const on = Math.round(IND.md[0][2](c) * 10); const order = DAYS.map((d, i) => ({ d, i, r: hsh(c.id + 'sd' + i) % 100 })).sort((a, b) => a.r - b.r);
    const todayOn = c.standup && stamp(c.standup) <= 570 ? 1 : 0; const onSet = new Set(order.filter((z) => z.i > 0).slice(0, Math.max(0, on - todayOn)).map((z) => z.i));
    return DAYS.map((d, i) => { if (i === 0) return { d, st: c.standup ? (stamp(c.standup) <= 570 ? 'on' : 'late') : 'miss', t: c.standup || '' };
      if (onSet.has(i)) return { d, st: 'on', t: `09:${String(5 + (hsh(c.id + 't' + i) % 25)).padStart(2, '0')}` };
      const late = hsh(c.id + 'lt' + i) % 2; return { d, st: late ? 'late' : 'miss', t: late ? `10:${String(hsh(c.id + 'lm' + i) % 50 + 5).padStart(2, '0')}` : '' }; }); };
  const stamp = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
  // at-risk SEs named at stand-ups this week and whether the CM followed up (count from the same SE records)
  const follow = (c) => { const reds = c.list.filter((s) => s.band === 'risk'); const k = (c.reds || [0])[0];
    return reds.map((s, i) => ({ s, done: i < k, how: i < k ? ['Called', 'Visited with SE', 'One-to-one at stand-up'][hsh(s.id + 'fh') % 3] : '', flagged: DAYS[1 + (hsh(s.id + 'fd') % 4)] })); };
  P.A.vpFollow = (d) => { P.S.drawer = { n: 'vpFollowD', cl: d.cl }; };
  P.drawers.vpFollowD = (d) => { const x = hById(d.cl); if (!x) return { title: 'Follow-ups', body: '' }; const c = x.c; const F = follow(c); const pend = F.filter((f) => !f.done), done = F.filter((f) => f.done);
    return { title: `At-risk follow-ups · ${esc(c.cm)}`, sub: 'SEs named as at risk at this week’s stand-ups · read-only', wide: true,
      body: `${dwAi(pend.length ? `<b>${pend.length} of ${F.length} at-risk SEs have not been followed up.</b> The longest wait is ${esc(pend.map((f) => f.s.name)[0])}, named on ${dLbl(pend.slice().sort((a, b) => a.flagged - b.flagged)[0].flagged)}.` : 'Every at-risk SE named this week has been followed up.')}
        ${dwKp([['Named at stand-ups', F.length], ['Followed up', done.length], ['Pending', pend.length, pend.length ? 'neg' : '']])}
        ${dwH('Pending', pend.length)}<div class="list vp-dwl">${pend.map((f) => seLi(f.s, `<span class="tmx-pri high">Named ${dLbl(f.flagged)}</span>`)).join('') || '<p class="vp-mu">None.</p>'}</div>
        ${done.length ? dwH('Followed up', done.length) + `<div class="list vp-dwl">${done.map((f) => seLi(f.s, `<span class="tmx-pri ok">${esc(f.how)}</span>`)).join('')}</div>` : ''}`,
      foot: `<span class="sp"></span><button class="btn primary" data-act="vpText" data-cl="${c.id}">Message ${first(c.cm)}</button>` }; };
  // issue records: shared escalations plus response timings (timings are prototype sample data)
  const issues = (c) => (S.esc || []).filter((e) => e.cl === c.id).map((e) => { const resp = Math.max(0.5, Math.round(rnd(e.id + 'rsp', 0.4, 1.4) * (c.id === 'EST' ? 14 : 5) * 10) / 10);
    return Object.assign({}, e, { resp, slaOk: e.status === 'Resolved' ? e.age <= e.due : e.age <= e.due, open: e.status !== 'Resolved' }); });
  const RECUR = ['Stock-outs at the same dark store', 'Beat plans published late', 'Payout queries from the same SEs', 'Late starts at one store', 'Cancelled orders from one customer group'];
  P.A.vpIssue = (d) => { P.S.drawer = { n: 'vpIssueD', id: d.id }; };
  P.drawers.vpIssueD = (d) => { const e0 = (S.esc || []).find((z) => z.id === d.id); if (!e0) return { title: 'Issue', body: '' }; const c = P.vpNat({ all: true }).cl.find((z) => z.id === e0.cl) || {}; const e = issues(c).find((z) => z.id === d.id) || e0;
    const raisedH = e.age; const hist = [[`${raisedH} h ago`, `Raised by ${e.from}`], [`${Math.max(0, Math.round(raisedH - e.resp))} h ago`, `First response from ${c.cm || 'the CM'} after ${dec(e.resp)} h`]].concat(e.age > e.due ? [[`${Math.max(0, raisedH - e.due)} h ago`, `Passed its ${e.due} h SLA`]] : [], e.status === 'Resolved' ? [['Closed', e.outcome || 'Resolved']] : [['Now', `${e.status} · ${e.age} h old`]]);
    return { title: esc(e.t), sub: `${esc(e.k)} · ${esc(c.name || '')} · read-only`, wide: true,
      body: `${dwAi(e.open ? (e.age > e.due ? `<b>Past its SLA by ${e.age - e.due} h.</b> ${esc(e.d)}` : `<b>Within SLA.</b> ${esc(e.d)}`) : `<b>Resolved.</b> ${esc(e.outcome || '')}`)}
        ${dwKp([['First response', `${dec(e.resp)} h`, e.resp > 12 ? 'neg' : ''], ['Age', `${e.age} h`], ['SLA', `${e.due} h`], ['Status', esc(e.status), e.open && e.age > e.due ? 'neg' : '']])}
        ${dwH('History')}<ol class="vp-hist vp-hist2">${hist.map(([at, w]) => `<li><span class="vp-mu">${esc(at)}</span><span>${esc(w)}</span></li>`).join('')}</ol>
        <p class="vp-mu vp-mdn">Response times are prototype sample data until the escalation feed records first-response time.</p>`,
      foot: `<button class="btn" data-act="go" data-href="#/vpactions?tab=escalations">Action Centre</button><span class="sp"></span>${c.id ? `<button class="btn primary" data-act="vpText" data-cl="${c.id}">Message ${first(c.cm)}</button>` : ''}` }; };
  function extra(x, dk) { const c = x.c; const M = P.vpCmHealth();
    if (dk === 'bd' && P.vpIncCl) { // 3 · incentive cost against business improvement, this cluster vs India
      const r = P.vpIncCl(c.id); if (!r) return ''; const tone = { 'Paying without growth': 'crit', Declining: 'high', 'Growth to show for it': 'ok', Flat: 'med' }[r.read];
      const row = (l, a, b) => `<tr><td>${l}</td><td class="num"><b>${a}</b></td><td class="num vp-mu">${b}</td></tr>`;
      return card('Incentive spend against results', `<div class="vp-tw"><table class="c5-t vp-indt"><thead><tr><th>Measure</th><th class="num">${first(c.cm)}</th><th class="num">India</th></tr></thead><tbody>
        ${row('Incentive cost this month', P.inr(r.cost), '—')}${row('Cost as % of GMV', `${(r.share * 100).toFixed(1)}%`, `${(r.nat.share * 100).toFixed(1)}%`)}${row('GMV growth vs same days last month', `<span class="${r.c.growth < 0 ? 'neg' : ''}">${signed(r.c.growth)}</span>`, signed(r.nat.growth))}${row('GMV per SE', P.inr(r.gpse), P.inr(r.nat.gpse))}${row('Orders per SE', dec(r.opse), dec(r.nat.opse))}</tbody></table></div>
        <div class="vp-incr"><span class="tmx-pri ${tone}">${r.read}</span><a class="cc-va" href="#/vpincentives?tab=programs">All clusters and programs</a></div>`); }
    if (dk === 'md') { // 1 + 5 · stand-ups and at-risk follow-up
      const log = standLog(c); const on = log.filter((z) => z.st === 'on').length, late = log.filter((z) => z.st === 'late').length, miss = log.filter((z) => z.st === 'miss').length;
      const F = follow(c); const done = F.filter((f) => f.done).length; const pend = F.filter((f) => !f.done);
      return card('Stand-ups and at-risk follow-up', `<div class="vp-sul">${log.slice().reverse().map((z) => `<span class="vp-sud ${z.st}" title="${dLbl(z.d)} · ${z.st === 'miss' ? 'not held' : z.st === 'late' ? 'held late at ' + z.t : 'held at ' + z.t}"><i></i><small>${dLbl(z.d)}</small></span>`).join('')}</div>
        <div class="vp-suk"><span><i class="on"></i>On time ${on}</span><span><i class="late"></i>Late ${late}</span><span><i class="miss"></i>Not held ${miss}</span><span class="vp-mu">Last 10 working days · sample data</span></div>
        <div class="vp-fu"><div><span class="vp-dl">At-risk SEs followed up this week</span><b class="${F.length && done / F.length < 0.6 ? 'neg' : ''}">${done} of ${F.length}</b></div>${pend.length ? `<div class="vp-ful">${pend.slice(0, 3).map((f) => `<button type="button" class="vp-fup" data-act="vpSe" data-id="${f.s.id}">${P.av(f.s.name, f.s.photo || null, 'sm')}<span>${esc(f.s.name)}<small>Named ${dLbl(f.flagged)}</small></span></button>`).join('')}</div>` : '<span class="vp-mu">Nothing pending.</span>'}</div>`,
        `<button type="button" class="linkbtn" data-act="vpFollow" data-cl="${c.id}">${pend.length ? `View ${pend.length} pending` : 'View all'}</button>`); }
    if (dk === 'pr') { // 2 · issue response and resolution
      const I = issues(c); const rec = RECUR.slice(0, c.pr.repeat);
      const rows = I.map((e) => `<tr class="vp-row" data-act="vpIssue" data-id="${e.id}"><td><b>${esc(e.t)}</b></td><td class="num ${e.resp > 12 ? 'neg' : ''}">${dec(e.resp)} h</td><td class="num">${e.age} h</td><td class="num">${e.due} h</td><td><span class="tmx-pri ${!e.open ? 'ok' : e.age > e.due ? 'crit' : 'med'}">${!e.open ? 'Resolved' : e.age > e.due ? 'Past SLA' : 'Within SLA'}</span></td></tr>`).join('');
      return card('Issue response and resolution', `${I.length ? `<div class="vp-tw"><table class="c5-t vp-indt vp-iss"><thead><tr><th>Issue</th><th class="num">First response</th><th class="num">Age</th><th class="num">SLA</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<p class="vp-mu vp-nil">No escalations from this CM in the last 30 days.</p>'}
        <div class="vp-rec"><span class="vp-dl">Recurring problems · 30 days</span>${rec.length ? `<ul>${rec.map((r, i) => `<li>${esc(r)} <span class="vp-mu">· ${2 + (hsh(c.id + r) % 3)} times</span></li>`).join('')}</ul>` : '<p class="vp-mu">None repeated.</p>'}</div>
        <p class="vp-mu vp-mdn">Issues are the shared escalation records. First-response times and recurring problems are prototype sample data.</p>`, '<a class="cc-va" href="#/vpactions?tab=escalations">Action Centre</a>'); }
    if (dk === 'fe') { // 4 · SE app adoption, this CM against the others
      const ad = (z) => { const n = z.list.length; const act = z.list.filter((s) => s.duty === 'on' || s.duty === 'break').length; return { z, act, n, actP: act / Math.max(1, n), ai: z.pv[5], vis: sum(z.list, (s) => s.vC) / Math.max(1, sum(z.list, (s) => s.vP)), onP: z.list.filter((s) => s.pace >= 1).length / Math.max(1, n) }; };
      const all = M.N.cl.map(ad).sort((a, b) => b.actP - a.actP); const me = all.find((a) => a.z.id === c.id); const low = all[all.length - 1];
      const rows = all.map((a) => `<tr class="${a.z.id === c.id ? 'vp-me' : 'vp-row'}" ${a.z.id === c.id ? '' : `data-act="go" data-href="#/vpcm/${a.z.id}?tab=field"`}><td>${a.z.id === c.id ? `<b>${esc(a.z.cm)}</b>` : esc(a.z.cm)}</td><td class="num ${a.actP < 0.8 ? 'neg' : ''}">${a.act} of ${a.n}</td><td class="num ${a.ai < 55 ? 'neg' : ''}">${a.ai}</td><td class="num">${pct0(a.vis)}</td><td class="num">${pct0(a.onP)}</td></tr>`).join('');
      const note = me.z.id === low.z.id ? `<b>${first(c.cm)}’s team has the lowest app activity today</b> (${pct0(me.actP)}), and ${pct0(me.onP)} of its SEs are on target pace. SEs not in the app miss their beat and AI suggestions.` : me.actP < 0.85 ? `<b>App activity is below 85% today.</b> Lower adoption usually shows up as missed planned visits.` : `<b>Adoption is healthy.</b> ${pct0(me.actP)} of SEs are active in the app today.`;
      return card('SE app adoption', `<div class="vp-adn">${ic('sparkle', 14)}<span>${note}</span></div><div class="vp-tw"><table class="c5-t vp-indt vp-adt"><thead><tr><th>CM</th><th class="num" title="SEs who checked in through the app today">Active today</th><th class="num" title="SE health parameter, 0 to 100">AI adoption</th><th class="num" title="Planned priority visits completed this month">Priority visits</th><th class="num">On pace</th></tr></thead><tbody>${rows}</tbody></table></div>
        <p class="vp-mu vp-mdn">Active today = SEs who checked in through the app. AI suggestion adoption is the SE health parameter (0 to 100). Weekly active use is not in the prototype data yet.</p>`); }
    return ''; }
  P.vpCmDim = (c0, tab) => {
    const x = hById(c0.id); const M = P.vpCmHealth(); const dd = DIMS.find((d) => d[2] === tab); if (!x || !dd) return ''; const [dk, dl] = dd; const d = x.dims[dk];
    const tbl = `<div class="vp-tw"><table class="c5-t vp-indt"><thead><tr><th>Indicator</th><th class="num">${first(x.c.cm)}</th><th class="num">India avg</th><th>Best CM</th></tr></thead><tbody>${d.ind.map((it, n) => { const a = M.avg[dk].ind[n]; const fa = IND[dk][n][4]; const b = M.best[dk][n]; const tone = vsN(it.v, a, it.dir);
      return `<tr><td>${esc(it.l)}</td><td class="num vp-nw"><b class="${tone === 'neg' ? 'neg' : ''}">${esc(it.txt)}</b></td><td class="num vp-mu">${esc(fa(a))}</td><td>${b.c.id === x.c.id ? '<span class="pos">This CM</span>' : `<a href="#/vpcm/${b.c.id}?tab=${tab}">${first(b.c.cm)}</a> <span class="vp-mu">${esc(b.dims[dk].ind[n].txt)}</span>`}</td></tr>`; }).join('')}</tbody></table></div>`;
    const focus = d.ind.map((it, n) => ({ it, a: M.avg[dk].ind[n], fa: IND[dk][n][4] })).filter((z) => vsN(z.it.v, z.a, z.it.dir) === 'neg');
    // 25 Nov: where to focus reads as an AI section
    const focusC = `<section class="vp-aib vp-aif"><div class="vp-aibh"><span class="vp-aiic">${ic('sparkle', 15)}</span><h3>Where to focus</h3></div>${focus.length ? `<ul class="vp-evl">${focus.slice(0, 3).map((z) => `<li><b>${esc(z.it.l)}:</b> ${esc(z.it.txt)} against ${esc(z.fa(z.a))} for India.</li>`).join('')}</ul><div class="vp-aifa"><button type="button" class="btn sm" data-act="vpAct" data-cl="${x.c.id}" data-m="${esc(focus[0].it.l)}">Assign action</button><button type="button" class="btn sm" data-act="vpText" data-cl="${x.c.id}">Message ${first(x.c.cm)}</button></div>` : `<p class="vp-aip">Every indicator is at or above the India average. Worth asking ${first(x.c.cm)} what is working.</p>`}</section>`;
    return `<div class="vp-dgrid"><div class="vp-dcol">${card('Indicators', tbl)}${evidence(x, dk)}${extra(x, dk)}</div><div class="vp-dcol">${card('Trend', trend(x, dk))}${focusC}</div></div>`;
  };

  /* ================= CM profile header, Call / Message, four tabs ================= */
  const phoneOf = (c) => (c.real && D.manager.phone) ? D.manager.phone : `+91 98${String(hsh(c.id + 'ph') % 100000000).padStart(8, '0').replace(/^(\d{3})(\d{5})$/, '$1 $2')}`;
  const mailOf = (c) => `${c.cm.toLowerCase().replace(/[^a-z ]/g, '').trim().replace(/\s+/g, '.')}@partnr.in`;
  const logCm = (what) => { (S.audit = S.audit || []).unshift({ at: 'Today ' + (P.clock ? P.clock() : ''), what }); P.log && P.log(what); };
  P.vpCmHead = (c) => { const x = hById(c.id); const tile = (l, v, num) => `<div class="st-bt"><span>${l}</span><b class="${num ? 'num' : ''}">${v}</b></div>`;
    return `<section class="cc5 vp-cph"><div class="vp-cpb"></div><div class="vp-cpn">${H.cmAv(c.cm, 'vp-cpa')}<div class="vp-cpt"><b>${esc(c.cm)}</b><span>Cluster Man&#8288;ager (CM) · ${esc(c.name)}</span>${c.standIn ? `<span class="vp-sib">${ic('users', 13)}Stand-in active: ${esc(c.standIn)} <button type="button" class="linkbtn" data-act="vpStandOff" data-cl="${c.id}">Revert</button></span>` : ''}</div>
      <div class="vp-cpc"><button type="button" class="btn" data-act="vpCall" data-cl="${c.id}">${ic('phone', 14)}Call</button><button type="button" class="btn primary" data-act="vpText" data-cl="${c.id}">${ic('msg', 14)}Message ${first(c.cm)}</button></div></div>
      <div class="st-btg vp-cpg">${tile('Cities', c.cities, 1)}${tile('Dark stores', c.stores, 1)}${tile('SEs', `${c.ses}`, 1)}${tile('Phone', esc(phoneOf(c)), 1)}${tile('Email', esc(mailOf(c)))}</div></section>`; };
  const clOf = (id) => P.vpNat().cl.find((z) => z.id === id) || P.vpNat({ all: true }).cl.find((z) => z.id === id);
  P.A.vpCall = (d) => { P.S.modal = { n: 'vpCallM', cl: d.cl }; };
  P.A.vpText = (d) => { S.txtDraft = ''; P.S.drawer = null; P.S.modal = { n: 'vpTextM', cl: d.cl }; };
  P.modals.vpCallM = (m) => { const c = clOf(m.cl); if (!c) return { title: 'Call', body: '' }; const ph = phoneOf(c);
    return { title: 'Call ' + esc(c.cm), sub: `${esc(ph)} · ${esc(c.name)}`, body: `<div class="row gap12" style="padding:6px 0">${H.cmAv(c.cm, 'lg')}<div><b style="font-size:16px">${esc(ph)}</b><div class="muted small">Calls are placed from your phone. Log the outcome so it shows in ${first(c.cm)}’s history.</div></div></div>
      <div class="fld"><span class="lb">Outcome</span><div class="radio-cards">${['Reached · agreed next steps', 'Reached · follow-up needed', 'No answer', 'Will call back'].map((o, i) => `<label><input type="radio" name="out" value="${o}" ${i ? '' : 'checked'}><span>${o}</span></label>`).join('')}</div></div>
      <div class="fld"><label for="vc-n">Note</label><input class="inp" id="vc-n" name="note" placeholder="Agreed to share a plan by Friday"></div>`,
      foot: `<a class="btn" href="tel:${ph.replace(/\s/g, '')}">${P.ic('phone')}Dial</a><span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="vpCallLog" data-cl="${c.id}">Log call</button>` }; };
  P.A.vpCallLog = (d) => { const v = P.vals('.modal'); const c = clOf(d.cl); logCm(`Called ${c.cm} · ${v.out || 'Reached'}${v.note ? ' · ' + v.note : ''}`); P.S.modal = null; P.toast('Call logged', { icon: 'check' }); };
  P.modals.vpTextM = (m) => { const c = clOf(m.cl); if (!c) return { title: 'Message', body: '' }; const x = hById(c.id);
    const sug = [c.short ? `Hi ${first(c.cm)}, ${c.name} is heading for ${pct0(c.projPct)} of target. Can we talk today about the ${P.inr(c.short)} gap and what you need from me?` : `Hi ${first(c.cm)}, ${c.name} is on course for target. Good work. What is making the difference this month?`];
    if (x && x.m.over.length) sug.push(`Hi ${first(c.cm)}, “${x.m.over[0].t}” is past its SLA. What is blocking it, and can I help unblock it?`);
    else if (x && x.s.lvl === 'ok') sug.push(`Hi ${first(c.cm)}, would you share how you run your stand-ups with the other CMs on Friday’s call?`);
    return { title: 'Message ' + esc(c.cm), sub: 'Sent to the CM’s Partnr inbox and WhatsApp (where enabled)', body: `<div class="form"><div class="fld"><span class="lb">Suggested</span><div class="vp-sgl">${sug.map((t) => `<button type="button" class="vp-sg" data-act="vpTextPick" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>
      <div class="fld"><label for="vt-t">Message</label><textarea class="inp" id="vt-t" name="text" rows="4">${esc(S.txtDraft || '')}</textarea></div><div class="note">A normal message, not a formal request. It is logged in ${first(c.cm)}’s history.</div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="vpTextSend" data-cl="${c.id}">${P.ic('msg')}Send</button>` }; };
  P.A.vpTextPick = (d) => { S.txtDraft = d.t; };
  P.A.vpTextSend = (d) => { const v = P.vals('.modal'); if (!String(v.text || '').trim()) { P.toast('Write a message first', { err: 1 }); return false; } const c = clOf(d.cl); logCm(`Messaged ${c.cm} · “${String(v.text).slice(0, 70)}${String(v.text).length > 70 ? '…' : ''}”`); S.txtDraft = ''; P.S.modal = null; P.toast(`Message sent to ${first(c.cm)}`, { icon: 'check' }); };
  // Performance tab: four-dimension switcher (headline metric, no score) above the dimension detail
  P.vpCmPerf = (c0, tab) => { const x = hById(c0.id); if (!x) return P.vpCmDim(c0, tab); // 25 Nov v5: plain segmented switcher, as the CM dashboard uses for sub-views
    return `<div class="vp-dpsw"><div class="pseg vp-dpseg" role="tablist">${DIMS.map(([dk, dl, t]) => `<button type="button" role="tab" aria-selected="${t === tab}" class="${t === tab ? 'on' : ''}" data-act="go" data-href="#/vpcm/${c0.id}?tab=${t}">${dl}</button>`).join('')}</div></div>${P.vpCmDim(c0, tab)}`; };
  // Actions & history tab: ongoing actions, previous commitments, history
  P.vpCmActs = (c0) => { const c = c0; const o = openList(c); const dn = doneList(c); const h = histList(c);
    return `<div class="vp-dgrid"><div class="vp-dcol">${card('Ongoing actions and commitments', o.length ? `<div class="vp-ivl">${o.join('')}</div>` : '<p class="vp-mu vp-nil">Nothing open with this CM.</p>')}${card('Previous commitments', dn.length ? `<div class="vp-ivl">${dn.join('')}</div>` : '<p class="vp-mu vp-nil">No completed commitments in the last 30 days.</p>')}</div><div class="vp-dcol">${card('History', `<ol class="vp-hist">${h.map(([at, w]) => `<li><span class="vp-mu">${esc(at)}</span><span>${esc(w)}</span></li>`).join('')}</ol>`)}</div></div>`; };

  // registry: TP-01..06 are now functional
  P.VPS && P.VPS.forEach((s) => { if (['TP-01', 'TP-02', 'TP-03', 'TP-04', 'TP-05', 'TP-06'].includes(s.id)) s.status = 'Built'; });

  P.css && P.css(`
  .vp-dsc{display:inline-grid;place-items:center;min-width:38px;height:26px;padding:0 8px;border-radius:7px;font:600 13px Geist,Inter,sans-serif;border:0;cursor:default}
  button.vp-dsc{cursor:pointer}button.vp-dsc:hover{outline:2px solid #c9d3ea}
  .vp-dsc.ok{background:#e7f6ee;color:#0b7a47}.vp-dsc.high{background:#fff4e2;color:#a65f00}.vp-dsc.crit{background:#fdecea;color:#b42318}
  .vp-hc{display:inline-flex;align-items:center;gap:8px}.vp-hc small{font-size:12px}
  .vp-rk{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:99px;background:#f1f3f7;font:600 12px Geist,Inter,sans-serif;color:#33405e}
  .vp-cmleg{display:flex;flex-wrap:wrap;align-items:center;gap:16px;font-size:12px;color:#4a5571}.vp-cmleg span{display:inline-flex;align-items:center;gap:6px}.vp-cmleg i.vp-dsc{min-width:14px;width:14px;height:14px;padding:0;border-radius:4px}
  .vp-cmfoot{display:flex;flex-wrap:wrap;align-items:center;gap:8px 20px;padding:14px 16px;border:1px solid #e8ebf1;border-radius:10px;background:#fafbfd;font-size:13px;color:#4a5571}.vp-cmfoot>b{color:#14224a;font-weight:600}.vp-cmfoot span b{color:#14224a}
  .vp .vp-chc{display:flex;flex-direction:column;gap:20px}
  .vp-chs{display:flex;align-items:center;gap:10px;margin:6px 0 4px}.vp-chs>b{font:600 32px Geist,Inter,sans-serif;color:#14224a}.vp-chs>span{font-size:14px;color:#6d7794}.vp-chs small{font-size:12px}
  .vp-dtg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
  .vp-dt2{display:flex;flex-direction:column;gap:10px;padding:16px;border:1px solid #e8ebf1;border-radius:10px;text-decoration:none;color:inherit;background:#fff}.vp-dt2:hover{border-color:#c9d3ea;background:#fafbfd}
  .vp-dth{display:flex;align-items:center;gap:10px}.vp-dth b{font-size:14px;font-weight:600;color:#14224a}.vp-dth .vp-ori2{width:30px;height:30px}
  .vp-dts{display:flex;align-items:center;gap:8px}.vp-dts small{font-size:12px}.vp-dt2>small{font-size:12px;line-height:1.45;color:#6d7794}
  .vp .vp-dmh{padding:24px!important}.vp-dmt{display:flex;align-items:flex-start;gap:14px}.vp-dmt>div{flex:1;min-width:0}.vp-dmt .btn svg{margin-right:6px}
  .app.app #main table.vp-indt{border:0!important}.vp .vp-indt th,.vp .vp-indt td{background:none!important;border-left:0!important;border-radius:0!important}
  .vp .vp-indt td{padding:10px 8px!important;font-size:13px;vertical-align:middle}.vp .vp-indt th{padding:0 8px 10px!important}
  .vp-isc{display:inline-flex;align-items:center;gap:8px;font:600 12px Geist,Inter,sans-serif;color:#33405e}.vp-isc i{width:70px;height:6px;border-radius:99px;background:#eef1f6;overflow:hidden;display:block}.vp-isc i b{display:block;height:100%;border-radius:99px}.vp-isc b.ok{background:#1f9d5c}.vp-isc b.high{background:#e8a33a}.vp-isc b.crit{background:#d9443a}
  .vp .vp-nw{white-space:nowrap}.vp .vp-indt td:first-child{min-width:180px}
  #tbl-vp-cmcmp th,#tbl-vp-cmcmp td{padding-left:10px!important;padding-right:10px!important}
  .vp-mdn{margin:14px 0 0;font-size:12px;line-height:1.5}
  .vp-serl{display:flex;flex-direction:column}.vp-ser{display:flex;align-items:center;gap:12px;padding:12px 0;border:0;border-top:1px solid #f0f2f6;background:none;font:inherit;text-align:left;cursor:pointer;color:#9aa3b8;width:100%}.vp-ser:first-child{border-top:0;padding-top:0}.vp-ser>.vp-who{flex:1;min-width:0}.vp-sex{font-size:12px;color:#4a5571;text-align:right;display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end}.vp-ser:hover b{color:#163a7f}

  .vp-ais{display:flex;align-items:center;gap:14px;padding:16px 20px;border:1.5px solid transparent;border-radius:8px;background:var(--ai-fill,linear-gradient(110deg,#f3edff,#fdf1e6)) padding-box,linear-gradient(110deg,#d9cdf7,#f3dfb0) border-box}
  .vp-ais .vp-aist{flex:1;min-width:0;font-size:13.5px;line-height:1.55;color:#33405e}.vp-ais .vp-aist b{color:#14224a;font-weight:600}.vp-aisa{display:flex;gap:8px;flex-wrap:wrap;flex:none}
  .vp-hsub{display:block;font-size:12.5px;margin-top:4px}.vp .vp-dc .c5-ht{display:flex;flex-direction:column;align-items:flex-start}
  .vp-g2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:24px;align-items:stretch}.vp-g3{display:grid;grid-template-columns:minmax(0,1.9fr) minmax(0,1fr);gap:24px;align-items:start}
  .vp-thc{display:flex;flex-direction:column;gap:2px;margin-bottom:18px}.vp-thc .vp-chs{margin:0}
  .vp-bst{display:flex;gap:4px;height:34px;border-radius:8px;overflow:hidden}.vp-bss{display:flex;align-items:center;justify-content:center;gap:6px;font-size:12.5px;min-width:56px}.vp-bss b{font:600 15px Geist,Inter,sans-serif}
  .vp-bss.ok{background:#e7f6ee;color:#0b7a47}.vp-bss.high{background:#fff4e2;color:#a65f00}.vp-bss.crit{background:#fdecea;color:#b42318}
  .vp-bsn{display:flex;flex-wrap:wrap;gap:6px 16px;margin:10px 0 20px;font-size:12px;color:#4a5571}.vp-bsn span{display:inline-flex;align-items:center;gap:6px}.vp-bsn i.vp-dsc{min-width:10px;width:10px;height:10px;padding:0;border-radius:3px}
  .vp-dal{display:flex;flex-direction:column;gap:14px;padding-top:16px;border-top:1px solid #f0f2f6}
  .vp-dar{display:grid;grid-template-columns:160px minmax(0,1fr) 34px;align-items:center;gap:4px 12px}.vp-darl{font-size:13px;color:#14224a}.vp-darv{font:600 14px Geist,Inter,sans-serif;color:#14224a;text-align:right}.vp-dar small{grid-column:2/4;font-size:12px;color:#6d7794}.vp-dar small a{color:#163a7f;text-decoration:none}
  .vp-darb{height:8px;border-radius:99px;background:#eef1f6;overflow:hidden}.vp-darb i{display:block;height:100%;border-radius:99px}.vp-darb i.ok{background:#1f9d5c}.vp-darb i.high{background:#e8a33a}.vp-darb i.crit{background:#d9443a}
  .vp-quad{width:100%;height:auto;display:block}.vp-qd{cursor:pointer}.vp-qd:hover circle{r:9}
  .vp-spk{width:64px;height:22px;flex:none}
  .vp-cmt .c5-r .vp-cmleg{gap:12px}
  .vp-dsw{display:inline-block;width:10px;height:10px;border-radius:3px}.vp-dsw.healthy,.vp-dbar i.healthy{background:#1f9d5c}.vp-dsw.watch,.vp-dbar i.watch{background:#f0b44c}.vp-dsw.risk,.vp-dbar i.risk{background:#e0645a}
  .vp-dbar{display:flex;gap:2px;height:22px;border-radius:6px;overflow:hidden;flex:1;min-width:0}.vp-dbar i{display:flex;align-items:center;justify-content:center;font:600 11.5px Geist,Inter,sans-serif;color:#fff;font-style:normal}
  .vp-dnat{display:grid;grid-template-columns:220px minmax(0,1fr);gap:16px;align-items:center;padding-bottom:16px;margin-bottom:8px;border-bottom:1px solid #f0f2f6}.vp-dlab{display:flex;flex-direction:column;gap:2px}.vp-dlab b{font-size:14px;font-weight:600;color:#14224a}.vp-dlab small{font-size:12px;color:#6d7794}
  .vp-dlist{display:flex;flex-direction:column}.vp-drow{display:grid;grid-template-columns:220px minmax(0,1fr) 80px;gap:16px;align-items:center;padding:10px 0;text-decoration:none;color:inherit;border-top:1px solid #f6f7fa}.vp-drow:first-child{border-top:0}.vp-drow:hover b{color:#163a7f}.vp-drk{font-size:12.5px;color:#b42318;text-align:right}
  .vp-hmw{overflow-x:auto}.app.app #main table.vp-hmt{border:0!important;background:none!important;border-spacing:4px!important;border-collapse:separate!important;width:100%}
  .app.app #main table.vp-hmt>thead>tr>th{background:none!important;border:0!important;padding:0 2px 6px!important;font-size:11.5px!important;text-transform:none!important;letter-spacing:0!important;text-align:center!important;color:#6d7794!important;font-weight:500!important}
  .app.app #main table.vp-hmt>thead>tr>th:first-child,.app.app #main table.vp-hmt>tbody>tr>td.vp-hmp{text-align:left!important}.app.app #main table.vp-hmt>tbody>tr>td{padding:0!important;border:0!important;background:none!important}
  .vp .vp-hmt th{background:none!important;border:0!important;padding:0 2px 6px!important;font-size:11.5px!important;text-transform:none!important;letter-spacing:0!important;text-align:center!important;color:#6d7794!important;font-weight:500!important}
  .vp .vp-hmt th:first-child,.vp .vp-hmt td.vp-hmp{text-align:left!important}.vp .vp-hmt td{padding:0!important;border:0!important;background:none!important}
  .vp-hmp{font-size:12.5px;color:#14224a;white-space:nowrap;padding-right:8px!important}.vp-hma{text-align:center!important;font:600 12px Geist,Inter,sans-serif;color:#6d7794}
  .vp-hm{display:block;width:100%;min-width:34px;height:28px;border:0;border-radius:6px;font:600 12px Geist,Inter,sans-serif;cursor:pointer}.vp-hm:hover{outline:2px solid #c9d3ea}
  .vp-hm.lo{background:#fbe1de;color:#b42318}.vp-hm.mid{background:#fff3df;color:#9a5800}.vp-hm.hi{background:#e9f5ee;color:#0b7a47}
  .vp-hmk{display:flex;flex-wrap:wrap;gap:8px 16px;margin-top:14px;font-size:12px;color:#4a5571}.vp-hmk span{display:inline-flex;align-items:center;gap:6px}.vp-hmk i.vp-hm{width:14px;height:14px;border-radius:4px;cursor:default}
  .vp-pkl{display:flex;flex-direction:column}.vp-pk{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 12px;align-items:center;padding:14px 0;border-top:1px solid #f0f2f6}.vp-pk:first-child{border-top:0;padding-top:0}
  .vp-pkt{display:flex;flex-direction:column;gap:2px}.vp-pkt b{font-size:13.5px;font-weight:500;color:#14224a}.vp-pkt small{font-size:12px;color:#6d7794}.vp-pk .btn{grid-row:1/3;grid-column:2}
  .vp-pkv{display:flex;align-items:center;gap:10px;font-size:12px;color:#6d7794}.vp-pkv b{color:#b42318;font:600 13px Geist,Inter,sans-serif}
  .vp-pkb{position:relative;flex:1;height:6px;border-radius:99px;background:#eef1f6;max-width:160px}.vp-pkb i{display:block;height:100%;border-radius:99px;background:#e0645a}.vp-pkb u{position:absolute;top:-3px;width:2px;height:12px;background:#14224a;margin-left:-1px}
  .vp-gaps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}.vp .vp-gap{display:flex;gap:12px;align-items:flex-start;padding:20px!important}.vp-gap>div{display:flex;flex-direction:column;gap:4px;min-width:0}
  .vp-gapl{font-size:12px;font-weight:500;letter-spacing:.04em;text-transform:uppercase;color:#6d7794}.vp-gap b{font:600 26px Geist,Inter,sans-serif;color:#14224a}.vp-gap.crit b{color:#b42318}.vp-gap small{font-size:12px;line-height:1.45;color:#6d7794}
  .vp-capl2{display:flex;flex-direction:column}.vp-capr{display:grid;grid-template-columns:240px minmax(0,1fr) minmax(0,1fr) 130px 170px;gap:20px;align-items:center;padding:14px 0;border-top:1px solid #f0f2f6}.vp-capr:first-child{border-top:0;padding-top:0}
  .vp-capr>a.vp-who{text-decoration:none;color:inherit}.vp-capm{display:grid;grid-template-columns:auto;gap:6px}.vp-capm .vp-capl{font-size:12px;color:#6d7794}.vp-capm b{font:600 12.5px Geist,Inter,sans-serif;color:#14224a}
  .vp-cbar{height:8px;border-radius:99px;background:#eef1f6;overflow:hidden;display:block}.vp-cbar i{display:block;height:100%;border-radius:99px}.vp-cbar i.ok{background:#1f9d5c}.vp-cbar i.high{background:#e8a33a}
  .vp-capn{display:flex;flex-direction:column;gap:2px;font-size:12.5px;color:#4a5571}.vp-capr>.btn,.vp-capr>.tmx-pri,.vp-capr>.vp-capok{justify-self:end}.vp-capok{font-size:12.5px}

  /* 25 Nov */
  .vp-ps{display:flex;flex-direction:column;gap:14px;min-width:0}.vp-psh{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}.vp-psh h3{margin:0;font-size:16px;font-weight:600;color:#14224a;letter-spacing:-.01em}
  .vp-gleg{display:inline-flex;align-items:center;gap:8px;font-size:12px;color:#6d7794}.vp-gleg i{display:block;width:120px;height:8px;border-radius:99px;background:linear-gradient(90deg,#1f9d5c 0%,#9fcf6a 30%,#f0b44c 58%,#f08a8a 80%,#f4a7c0 100%)}.vp-gleg small{font-size:12px;white-space:nowrap}
  .vp .tbl-wrap .tbar>.muted.small{display:none}
  .vp:has(>.vp-cmh,>.vp-cph) .vp-sh>.vp-mu{display:none}
  .vp-svh{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;padding-bottom:18px;margin-bottom:6px;border-bottom:1px solid #f0f2f6}.vp-svh>div{display:flex;flex-direction:column;gap:2px}.vp-svh b{font:600 22px/28px Geist,Inter,sans-serif;color:#14224a}.vp-svh b.neg{color:#b42318}.vp-svh small{font-size:12px;color:#6d7794}
  .vp-svl{display:flex;flex-direction:column}.vp-svr{display:grid;grid-template-columns:112px minmax(0,1fr) 96px;gap:14px;align-items:center;padding:9px 0;border-top:1px solid #f6f7fa;cursor:pointer}.vp-svr:first-child{border-top:0}.vp-svr:hover .vp-svn b{color:#163a7f}
  .vp-svn{display:flex;flex-direction:column;min-width:0}.vp-svn b{font-size:13.5px;font-weight:500;color:#14224a}.vp-svn small{font-size:11.5px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .vp-svb{position:relative;height:14px;border-radius:4px;background:#f1f3f7}.vp-svb i{position:absolute;left:0;top:0;bottom:0;border-radius:4px}.vp-svb i.pj{opacity:.28}.vp-svb i.ok{background:#1f9d5c}.vp-svb i.high{background:#e8a33a}.vp-svb i.crit{background:#d9443a}
  .vp-svb u{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:#14224a}.vp-svb s{position:absolute;top:-3px;bottom:-3px;width:0;margin-left:-1px;border-left:2px dashed #8a93ab}
  .vp-svv{display:flex;flex-direction:column;align-items:flex-end}.vp-svv b{font:600 14px Geist,Inter,sans-serif;color:#14224a}.vp-svv b.neg{color:#b42318}.vp-svv b.pos{color:#0b7a47}.vp-svv small{font-size:11.5px;color:#6d7794;white-space:nowrap}
  .vp-svk{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:14px;font-size:12px;color:#4a5571}.vp-svk span{display:inline-flex;align-items:center;gap:6px}.vp-svk i{width:14px;height:8px;border-radius:2px;background:#1f9d5c}.vp-svk i.pj{opacity:.28}.vp-svk u{width:2px;height:12px;background:#14224a}.vp-svk s{width:0;height:12px;border-left:2px dashed #8a93ab}
  .vp-g3{align-items:stretch}.vp-g3>.vp-ps{height:100%}
  .vp-cph{padding:0!important;overflow:hidden}.vp-cpb{height:72px;background:#eef3fd;border-bottom:1px solid #e8ebf1}
  .vp-cpn{display:flex;align-items:flex-end;gap:20px;padding:0 24px;margin-top:-40px}.vp .vp-cpa{width:88px;height:88px;border-radius:50%;border:4px solid #fff;box-shadow:0 0 0 1px #e3e7ef;flex:none;font-size:28px}
  .vp-cpt{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;padding-bottom:4px}.vp-cpt>b{font-size:18px;font-weight:500;letter-spacing:-.012em;color:#14224a}.vp-cpt>span{font-size:14px;color:#6d7794}.vp-cpt .vp-sib{margin-top:4px}
  .vp-cpc{display:flex;gap:8px;padding-bottom:6px}.vp-cpc .btn svg{width:14px;height:14px;margin-right:6px}
  .vp-cpg.st-btg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;padding:20px 24px 24px}.vp-cpg .st-bt{display:flex;flex-direction:column;gap:4px;min-width:0;padding:12px 14px;border-radius:8px;background:#f7f8fb}.vp-cpg .st-bt>span{font-size:12.5px;color:#6d7794}.vp-cpg .st-bt b{font-size:14px;font-weight:500;color:#111a33;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.vp-cpg .st-bt b.num{font-family:Geist,Inter,sans-serif;font-weight:600}.vp-cpg .st-bt em{font-style:normal;font-weight:400;color:#8a93ab;font-family:Inter,sans-serif}
  .vp-dsw4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.vp-dsg{display:flex;align-items:center;gap:10px;padding:12px 14px;border:1px solid #e3e7ef;border-radius:8px;background:#fff;text-decoration:none;color:#33405e}.vp-dsg:hover{border-color:#c9d3ea}.vp-dsg.on{border-color:#163a7f;box-shadow:inset 0 0 0 1px #163a7f;color:#14224a}.vp-dsgl{flex:1;min-width:0;font-size:13.5px;font-weight:500}
  .vp-sgl{display:flex;flex-direction:column;gap:8px}.vp-sg{border:1px solid #e3e7ef;background:#f7f8fb;border-radius:8px;padding:10px 12px;text-align:left;font:inherit;font-size:13px;line-height:1.45;color:#33405e;cursor:pointer}.vp-sg:hover{border-color:#c9d3ea;background:#eef3fd}
  @media (max-width:1100px){.vp-dsw4,.vp-cpg.st-btg{grid-template-columns:repeat(2,minmax(0,1fr))}.vp-cpn{flex-wrap:wrap}}

  /* 25 Nov v2 */
  .vp button.vp-kb{text-align:left;font:inherit;cursor:pointer;width:100%}.vp button.vp-kb:hover{border-color:#c9d3ea}.vp-kb .c5-kh{display:flex;justify-content:space-between;align-items:center}.vp-kb .c5-kh svg{color:#9aa3b8}
  .vp-cbh,.vp-cbr{display:grid;grid-template-columns:150px minmax(0,1.6fr) repeat(3,minmax(0,1fr));gap:20px;align-items:center}
  .vp-cbh{font-size:12px;color:#6d7794;padding-bottom:10px;border-bottom:1px solid #f0f2f6}.vp-cbr{padding:10px 0;border-top:1px solid #f6f7fa;cursor:pointer}.vp-cbl .vp-cbr:first-child{border-top:0}.vp-cbr:hover .vp-svn b{color:#163a7f}
  .vp-cbs{display:grid;grid-template-columns:minmax(0,1fr) 44px;gap:10px;align-items:center}.vp-cbs>b{font:600 13.5px Geist,Inter,sans-serif;text-align:right;color:#14224a}.vp-cbs>b.neg{color:#b42318}.vp-cbs>b.pos{color:#0b7a47}
  .vp-tbb{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center}.vp-tbb>b{font:600 12.5px Geist,Inter,sans-serif;color:#14224a;white-space:nowrap}
  .vp-tbt{height:8px;border-radius:99px;background:#eef1f6;overflow:hidden;display:block}.vp-tbt i{display:block;height:100%;border-radius:99px}.vp-tbt i.ok{background:#1f9d5c}.vp-tbt i.high{background:#e8a33a}.vp-tbt i.crit{background:#d9443a}
  .vp-why{display:block;max-width:230px;white-space:normal;line-height:1.4;margin-top:4px}
  #tbl-vp-cmcmp td small{display:block}
  .vp-li4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}.vp-lit{display:flex;gap:12px;align-items:flex-start;padding:16px;border:1px solid #e8ebf1;border-radius:10px;background:#fff}.vp-lit>div{display:flex;flex-direction:column;gap:6px;min-width:0}
  .vp-lit b{font-size:13.5px;font-weight:600;color:#14224a}.vp-lit p{margin:0;font-size:12.5px;line-height:1.5;color:#4a5571}.vp-lit .linkbtn{align-self:flex-start;font-size:12.5px}.vp-lit .vp-ori2{flex:none;width:30px;height:30px}
  .vp-dtm{font-size:13px;color:#33405e}.vp-dtm.neg{color:#b42318}.vp-dtm.pos{color:#0b7a47}
  .vp-dsgl{display:flex;flex-direction:column;gap:2px}.vp-dsgl small{font-size:12px;font-weight:400;color:#6d7794}.vp-dsgl small.neg{color:#b42318}.vp-dsgl small.pos{color:#0b7a47}
  .vp-drow{cursor:default}.vp-drow>a.vp-who{text-decoration:none;color:inherit}.vp-drow>a.vp-who:hover b{color:#163a7f}
  button.vp-drk{border:0;background:none;font:inherit;font-size:12.5px;color:#b42318;cursor:pointer;text-align:right;padding:0}button.vp-drk:hover{text-decoration:underline}
  .vp-dbar button{display:flex;align-items:center;justify-content:center;font:600 11.5px Geist,Inter,sans-serif;color:#fff;border:0;padding:0;cursor:pointer;min-width:6px}.vp-dbar button:hover{filter:brightness(.92)}
  .vp-dbar button.healthy{background:#1f9d5c}.vp-dbar button.watch{background:#f0b44c}.vp-dbar button.risk{background:#e0645a}
  .vp-hmt th a{color:inherit;text-decoration:none}.vp-hmt th a:hover{color:#163a7f;text-decoration:underline}
  .vp-pkt small a{color:inherit;text-decoration:none}.vp-pkt small a:hover{color:#163a7f}
  .vp button.vp-gap{text-align:left;font:inherit;cursor:pointer;width:100%}.vp button.vp-gap:hover{border-color:#c9d3ea}
  button.vp-capm{border:0;background:none;font:inherit;text-align:left;padding:4px 6px;margin:-4px -6px;border-radius:6px;cursor:pointer}button.vp-capm:hover{background:#f5f7fb}
  .vp-capn .linkbtn{font-size:12.5px;text-align:left;padding:0}
  .vp-t tr.vp-tot td{background:#f7f8fb!important;font-weight:600}
  .vp-dh4{margin:16px 0 4px;font-size:13.5px;font-weight:600;color:#14224a}.vp-dh4:first-child{margin-top:0}.vp-dh4 a{color:inherit;text-decoration:none}
  .vp-trs .vp-dl{display:block;margin-bottom:2px}
  @media (max-width:1200px){.vp-li4{grid-template-columns:repeat(2,minmax(0,1fr))}.vp-cbh{display:none}.vp-cbr{grid-template-columns:1fr 1fr}}

  /* 25 Nov v3 */
  .vp-aib{padding:20px 24px 24px;border:1.5px solid transparent;border-radius:10px;background:var(--ai-fill,linear-gradient(110deg,#f3edff,#fdf1e6)) padding-box,linear-gradient(110deg,#d9cdf7,#f3dfb0) border-box}
  .vp-aibh{display:flex;align-items:center;gap:10px;margin-bottom:16px}.vp-aibh h3{margin:0;font-size:16px;font-weight:600;color:#14224a}
  .vp-aib .vp-li4{gap:12px}.vp-aib .vp-lit{display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:16px;border:0;border-radius:8px;background:rgba(255,255,255,.78)}
  .vp-aib .vp-lit b{font-size:13.5px;font-weight:600;color:#14224a}.vp-aib .vp-lit p{flex:1}.vp-aib .vp-lit .linkbtn{margin-top:4px;padding:0;border:0;background:none;color:#163a7f;font-weight:500;box-shadow:none}
  .vp-aif ul.vp-evl{margin:0 0 16px;padding-left:18px;display:flex;flex-direction:column;gap:8px;font-size:13.5px;line-height:1.5;color:#33405e}.vp-aif ul.vp-evl b{color:#14224a;font-weight:600}.vp-aip{margin:0;font-size:13.5px;color:#33405e}
  #tbl-vp-cmcmp td,#tbl-vp-hdist td,#tbl-vp-capcm td{vertical-align:middle}
  .vp .vp-kb .c5-hero b{font-size:26px!important;line-height:32px!important}.vp .vp-kb .vp-mks{font-size:12.5px;color:#6d7794}
  .vp .vp-indt td:last-child{width:1%;white-space:nowrap}.vp .vp-indt td:first-child{min-width:150px!important}
  .vp-hcb{display:inline-flex;align-items:center;gap:6px;border:0;background:none;padding:2px 4px;margin:-2px -4px;border-radius:6px;font:600 13px Geist,Inter,sans-serif;color:#14224a;cursor:pointer}.vp-hcb:hover{background:#eef3fd}.vp-hcb i{width:8px;height:8px;border-radius:50%;display:block}
  .vp-hcb.healthy i{background:#1f9d5c}.vp-hcb.watch i{background:#f0b44c}.vp-hcb.risk i{background:#e0645a}.vp-hcb.new i{background:#9aa3b8}
  .vp-hdc .vp-dnat{margin-bottom:20px}
  .vp-lnum{border:0;background:none;padding:2px 6px;margin:-2px -6px;border-radius:6px;font:600 13px Geist,Inter,sans-serif;color:#163a7f;cursor:pointer;text-decoration:underline;text-decoration-color:#c9d3ea;text-underline-offset:3px}.vp-lnum:hover{background:#eef3fd}.vp-lnum.neg{color:#b42318}
  .vp-trh{display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:8px}.vp-trh>div{display:flex;flex-direction:column;gap:2px;margin-right:auto}.vp-trh b{font:600 24px/30px Geist,Inter,sans-serif;color:#14224a}.vp-trh .vp-mu{font-size:12.5px}
  .vp-trc{width:100%;height:auto;display:block}.vp-trk{display:flex;gap:16px;flex-wrap:wrap;font-size:12px;color:#4a5571;margin-top:6px}.vp-trk span{display:inline-flex;align-items:center;gap:6px}.vp-trk i{width:16px;height:0;border-top:2px solid #163a7f;display:block}.vp-trk i.na{border-top:2px dashed #9aa3b8}
  .vp-dgeq{align-items:stretch}.vp-dgeq .vp-dcol>section:last-child{flex:1}
  .drawer .hm-dw-ai{margin-bottom:20px;padding:14px 16px;line-height:1.55}.drawer .vp-mkp{margin-bottom:24px}.drawer .vp-mkp .mk{padding:14px 16px}.drawer .vp-dwh{margin:24px 0 4px!important}
  .drawer .vp-dwl .li{padding:14px 0!important;gap:12px;align-items:center;cursor:pointer;text-decoration:none;color:inherit;border-top:1px solid #eef0f4}.drawer .vp-dwl .li:first-child{border-top:0}.drawer .vp-dwl .li .lm{flex:1;min-width:0}.drawer .vp-dwl .li .ls{margin-top:2px}.drawer .vp-dwl .li:hover .lt b{color:#163a7f}
  .drawer .mv.neg{color:#b42318}
  .app.app #main #tbl-vp-cmcmp table{table-layout:fixed}#tbl-vp-cmcmp th:nth-child(1){width:19%}#tbl-vp-cmcmp th:nth-child(2){width:14%}#tbl-vp-cmcmp th:nth-child(9){width:15%}#tbl-vp-cmcmp td:nth-child(9){white-space:nowrap}
  .vp-aib .vp-lit .btn{margin-top:6px}
  #tbl-vp-hdist .tbar,#tbl-vp-capcm .tbar{display:none!important}
  .app.app #main table.vp-sct{border:0!important}.vp .vp-sct th,.vp .vp-sct td{background:none!important;border-left:0!important;border-radius:0!important}.vp .vp-sct td{padding:14px 10px!important;font-size:13.5px;vertical-align:middle}.vp .vp-sct th{padding:0 10px 10px!important}
  .vp .vp-sct td.neg{color:#b42318}.vp .vp-sct td.pos{color:#0b7a47}.vp .vp-sct td:last-child{width:1%}.vp-scd{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:10px;vertical-align:1px}.vp-scd.ok{background:#1f9d5c}.vp-scd.high{background:#e8a33a}.vp-scd.crit{background:#d9443a}
  .vp-mxw{border:1px solid #e6e9f1;border-radius:10px;overflow:auto;background:#fff}
  .app.app #main table.vp-mxt{width:100%;border:0!important;border-collapse:collapse!important;border-spacing:0!important;background:#fff!important;margin:0}
  .app.app #main table.vp-mxt>thead>tr>th{background:#f7f8fb!important;border:0!important;border-bottom:1px solid #eef0f4!important;padding:12px 14px!important;font-size:11.5px!important;font-weight:500!important;letter-spacing:.06em!important;text-transform:uppercase!important;color:#6d7794!important;text-align:left!important;white-space:nowrap;border-radius:0!important}
  .app.app #main table.vp-mxt>thead>tr>th a{color:inherit;text-decoration:none}.app.app #main table.vp-mxt>thead>tr>th a:hover{color:#163a7f}
  .app.app #main table.vp-mxt>tbody>tr>td{border:0!important;border-top:1px solid #eef0f4!important;padding:10px 14px!important;background:#fff!important;border-radius:0!important;vertical-align:middle;font-size:13px}
  .app.app #main table.vp-mxt>tbody>tr>td.vp-mxp{color:#14224a;white-space:nowrap}
  .vp-mx{cursor:pointer;line-height:1.25}.vp-mx b{display:block;font:600 13.5px Geist,Inter,sans-serif;color:#14224a}.vp-mx small{display:block;font:500 11.5px Geist,Inter,sans-serif;color:#8a93ab;margin-top:2px}.vp-mx small.neg{color:#b42318}.vp-mx small.pos{color:#0b7a47}
  .app.app #main table.vp-mxt>tbody>tr>td.vp-mx.lo2{background:#f8e3df!important}.app.app #main table.vp-mxt>tbody>tr>td.vp-mx.lo{background:#fcf2f0!important}.app.app #main table.vp-mxt>tbody>tr>td.vp-mx.hi{background:#eef7f1!important}
  .app.app #main table.vp-mxt>tbody>tr>td.vp-mx:hover{box-shadow:inset 0 0 0 2px #c9d3ea}
  .app.app #main table.vp-mxt>tbody>tr.vp-mxtot>td{background:#f7f8fb!important;font-weight:600}.app.app #main table.vp-mxt>tbody>tr.vp-mxtot>td:first-child{color:#14224a}.app.app #main table.vp-mxt>tbody>tr.vp-mxtot>td.vp-mx{cursor:default}
  .app.app #main table.vp-mxt>tbody>tr>td:nth-child(2){border-right:1px solid #eef0f4!important;cursor:default}
  .vp-gleg i{background:linear-gradient(90deg,#eef7f1 0%,#ffffff 40%,#fcf2f0 70%,#f8e3df 100%)!important;border:1px solid #e6e9f1}
  .vp-pkc .vp-pkl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}.vp-pkc .vp-pk{border:1px solid #eef0f4;border-radius:8px;padding:14px!important;grid-template-columns:minmax(0,1fr);gap:10px}.vp-pkc .vp-pk:first-child{padding-top:14px!important;border-top:1px solid #eef0f4}.vp-pkc .vp-pk .btn{grid-row:auto;grid-column:auto;justify-self:start}
  @media (max-width:1100px){.vp-pkc .vp-pkl{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .vp-sul{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:6px}.vp-sud{display:flex;flex-direction:column;align-items:center;gap:6px}.vp-sud i{display:block;width:100%;height:28px;border-radius:6px}.vp-sud small{font-size:11px;color:#6d7794;white-space:nowrap}
  .vp-sud.on i,.vp-suk i.on{background:#cfead9}.vp-sud.late i,.vp-suk i.late{background:#fbe3b8}.vp-sud.miss i,.vp-suk i.miss{background:#f6cdc7}
  .vp-suk{display:flex;flex-wrap:wrap;gap:6px 16px;margin:12px 0 0;font-size:12px;color:#4a5571}.vp-suk span{display:inline-flex;align-items:center;gap:6px}.vp-suk i{width:12px;height:12px;border-radius:3px;display:block}
  .vp-fu{display:flex;align-items:center;gap:20px;flex-wrap:wrap;margin-top:18px;padding-top:16px;border-top:1px solid #f0f2f6}.vp-fu>div:first-child{display:flex;flex-direction:column;gap:2px;margin-right:auto}.vp-fu b{font:600 22px/28px Geist,Inter,sans-serif;color:#14224a}.vp-fu b.neg{color:#b42318}
  .vp-ful{display:flex;gap:8px;flex-wrap:wrap}.vp-fup{display:flex;align-items:center;gap:8px;border:1px solid #e8ebf1;background:#fff;border-radius:8px;padding:6px 10px;font:inherit;font-size:12.5px;color:#14224a;cursor:pointer;text-align:left}.vp-fup:hover{border-color:#c9d3ea}.vp-fup span{display:flex;flex-direction:column}.vp-fup small{font-size:11.5px;color:#6d7794}
  .vp-rec{margin-top:18px}.vp-rec ul{margin:6px 0 0;padding-left:18px;font-size:13px;line-height:1.7;color:#33405e}
  .vp .vp-iss td:first-child b{font-weight:500;color:#14224a}.vp .vp-iss tr.vp-row{cursor:pointer}
  .vp-adn{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;margin-bottom:14px;border-radius:8px;background:linear-gradient(110deg,#f3edff,#fdf1e6);font-size:13px;line-height:1.5;color:#33405e}.vp-adn b{color:#14224a;font-weight:600}.vp-adn svg{flex:none;margin-top:2px;color:#7a5af5}
  .vp .vp-adt td,.vp .vp-adt th{white-space:nowrap}.vp .vp-adt td:first-child{min-width:0!important}
  .vp .vp-adt tr.vp-me td{background:#eef3fd!important}.vp .vp-adt tr.vp-row{cursor:pointer}
  .vp-hist2{margin:0}
  .vp-incr{display:flex;align-items:center;justify-content:space-between;margin-top:14px}
  /* 25 Nov v4: headings follow the CM dashboard (18 / 500); tables: title left, search, then filters and download on the right */
  .vp .vp-psh h3,.vp .vp-aibh h3,.vp .vp-tth{font-size:18px!important;font-weight:500!important;color:#14224a!important;letter-spacing:-.01em;margin:0}
  .vp .vp-ttl .tbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.vp .vp-ttl .tbar>.tt{order:0;margin-right:auto}.vp .vp-ttl .tbar>.sp{display:none}
  .vp .vp-ttl .tbar>*{order:2}.vp .vp-ttl .tbar>.tsearch{order:1}.vp .vp-ttl .tbar>[data-act=export],.vp .vp-ttl .tbar>.texp{order:4}
  .vp .vp-srl .tbar>*{order:3}.vp .vp-srl .tbar>.tsearch{order:1}.vp .vp-srl .tbar>.sp{order:2;display:block;flex:1}.vp .vp-srl .tbar>[data-act=export]{order:5}
  .vp .vp-rost td,.vp .vp-hdt td{white-space:nowrap}
  .app.app #main table.vp-hdt{table-layout:fixed!important;width:100%!important;min-width:0!important}.app.app #main table.vp-hdt th:first-child{width:30%}.app.app #main table.vp-hdt th,.app.app #main table.vp-hdt td{padding-left:12px!important;padding-right:8px!important;overflow:hidden;text-overflow:ellipsis}
  .app.app #main table.vp-rost{min-width:0!important}
  .vp-g73{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,3fr);gap:24px;align-items:stretch}
  .vp-aiside{display:flex;flex-direction:column;gap:14px}.vp-aiside .vp-aibh{margin-bottom:2px}.vp-ain{display:flex;flex-direction:column;gap:6px;padding:16px;border-radius:8px;background:rgba(255,255,255,.78)}.vp-ain b{font-size:14px;font-weight:600;color:#14224a;line-height:1.4}.vp-ain p{margin:0;font-size:13px;line-height:1.5;color:#4a5571}.vp-ain .btn{align-self:flex-start;margin-top:6px}
  .vp-dbar2{height:30px;border-radius:6px;margin-bottom:20px;display:flex}.vp-dbar2 button{font:600 12.5px Geist,Inter,sans-serif!important}
  .vp-dbar2 button.healthy,.vp-dbar button.healthy{background:#22a05a}.vp-dbar2 button.watch,.vp-dbar button.watch{background:#e2b714}.vp-dbar2 button.risk,.vp-dbar button.risk{background:#e0645a}
  .vp-bch{display:inline-flex;align-items:center;gap:6px;padding:3px 9px;border-radius:99px;font:500 12px Inter,sans-serif;text-transform:none;letter-spacing:0}.vp-bch i{width:7px;height:7px;border-radius:50%;display:block}
  .vp-bch.healthy{background:#e1f3e7;color:#1f6b3a}.vp-bch.healthy i{background:#22a05a}.vp-bch.watch{background:#fbf3d2;color:#8a6a00}.vp-bch.watch i{background:#e2b714}.vp-bch.risk{background:#fde7e4;color:#a8322a}.vp-bch.risk i{background:#e0645a}.vp-bch.new{background:#eef1f6;color:#4a5571}.vp-bch.new i{background:#9aa3b8}
  .vp .vp-hdt th .vp-bch{text-transform:none;letter-spacing:0}.vp .vp-hdt td{vertical-align:middle}
  .vp-lnum0{color:#14224a!important;text-decoration:none!important}.vp-lnum0:hover{text-decoration:underline!important}
  .vp-pkc2 .vp-pkl2{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.vp-pk2{display:flex;flex-direction:column;gap:14px;padding:16px;border-radius:8px;background:rgba(255,255,255,.8)}
  .vp-pk2h{display:flex;align-items:flex-start;gap:10px}.vp-pk2h>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.vp-pk2h b{font-size:14px;font-weight:600;color:#14224a}.vp-pk2h small{font-size:12px;color:#6d7794}.vp-pk2h .btn{flex:none}
  .vp-pk2v{display:flex;align-items:center;gap:8px;margin-top:auto}.vp-pk2v .btn{margin-left:auto}.vp-pk2{justify-content:space-between;min-height:118px}.vp-pk2v b{font:600 22px Geist,Inter,sans-serif;color:#b42318}.vp-pk2v span{font-size:12.5px;color:#6d7794}
  .vp-bd{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:#33405e}.vp-bd i{width:7px;height:7px;border-radius:50%;display:block;background:#9aa3b8}.vp-bd.healthy i{background:#22a05a}.vp-bd.watch i{background:#e2b714}.vp-bd.risk i{background:#e0645a}
  .vp-ftag{display:inline-block;padding:2px 8px;border-radius:6px;background:#f1f3f7;color:#33405e;font-size:12px;margin:2px 4px 2px 0}
  @media (max-width:1200px){.vp-g73{grid-template-columns:1fr}.vp-pkc2 .vp-pkl2{grid-template-columns:repeat(2,minmax(0,1fr))}}
  /* 25 Nov v5 */
  .vp-needs{display:flex;flex-direction:column;padding:20px 24px!important;background:radial-gradient(60% 120% at 0% 0%,rgba(245,118,98,.10) 0%,rgba(245,118,98,.035) 50%,transparent 80%),radial-gradient(60% 120% at 100% 100%,rgba(245,118,98,.08) 0%,rgba(245,118,98,.03) 50%,transparent 80%),#fff!important}
  .vp-needh{margin-bottom:8px}.vp-needh h3{margin:0;font-size:18px;font-weight:500;color:#14224a}
  .vp-ng{display:flex;flex-direction:column;gap:4px;padding:12px 8px;margin:0 -8px;border-top:1px solid #f1e6e3;border-radius:8px;cursor:pointer}.vp-ng:first-of-type{border-top:0}.vp-ng:hover{background:rgba(255,255,255,.7)}
  .vp-ngt{display:flex;align-items:center;justify-content:space-between;gap:8px;color:#14224a}.vp-ngt b{font-size:14px;font-weight:600;line-height:1.35}.vp-ngt svg{color:#9aa3b8;flex:none}
  .vp-ngw{font-size:12px;line-height:1.4;color:#6d7794}.vp-ngf{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px}.vp-ngf .btn.sm{height:30px;flex:none;background:#fff}.vp-ngf .btn svg{width:14px;height:14px;margin-right:6px}
  .vp-fp{display:inline-flex;align-items:center;flex:none}.vp-fp .av{width:24px!important;height:24px!important;border:2px solid #fff;margin-left:-6px}.vp-fp .av:first-child{margin-left:0}.vp-fp em{font-style:normal;font-size:12px;font-weight:600;color:#4a5571;margin-left:4px}
  .vp-cpg.st-btg{grid-template-columns:repeat(3,minmax(0,.6fr)) minmax(0,1fr) minmax(0,1.3fr)}
  .vp-dpsw{display:flex}.vp-dpseg button{white-space:nowrap}
  .vp-aifa{display:flex;gap:8px;flex-wrap:wrap}
  .vp-stc .tbar .tt:empty{display:none}
  .app.app #main table.vp-rost{table-layout:fixed!important;width:100%!important}.app.app #main table.vp-rost th:nth-child(1){width:19%}.app.app #main table.vp-rost th:nth-child(2){width:14%}.app.app #main .vp table.vp-rost>thead>tr>th{white-space:normal!important;line-height:1.3!important;vertical-align:bottom!important}.app.app #main table.vp-rost th:nth-child(n+3){width:9.5%}
  .app.app #main table.vp-rost th,.app.app #main table.vp-rost td,.app.app #main table.vp-hdt th,.app.app #main table.vp-hdt td{text-align:left!important}
  .vp-rost .neg,.vp-rost .vp-lnum.neg{color:#b42318!important;font-weight:600}.vp-rost .warn,.vp-rost .vp-lnum.warn{color:#a65f00!important;font-weight:600}
  .vp-sth{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}.vp-vsw button{display:inline-flex;align-items:center;gap:6px}.vp-vsw button svg{width:14px;height:14px}
  .vp-mapb{border:1px solid #e6e9f1;border-radius:10px;overflow:hidden}.vp-mapb svg{display:block;width:100%;height:auto}.vp-mapb circle{cursor:pointer}.vp-mapb circle:hover{stroke:#14224a}
  .vp-mapk{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:12px;font-size:12px;color:#4a5571}.vp-mapk span{display:inline-flex;align-items:center;gap:6px}.vp-mapk i{width:10px;height:10px;border-radius:50%;display:block}
  @media (max-width:1200px){.vp-g2,.vp-g3{grid-template-columns:1fr}.vp-gaps{grid-template-columns:repeat(2,minmax(0,1fr))}.vp-capr{grid-template-columns:1fr 1fr}}
  @media (max-width:1100px){.vp-dtg{grid-template-columns:repeat(2,minmax(0,1fr))}}
  `);
})();
